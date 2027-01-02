// ==== hld.metrics ====
{
// Why an average hides the slow ones: every wait becomes a bead in a tube (a histogram), beads can be counted from the left (percentiles), and the tubes of two gates can be added up.
(() => {
  const UPTO = [1, 2, 5, 10, 30, 60], TYPICAL = [1, 2, 3, 8, 20, 45], PROMISE = 5, SLOW = 45, QUICK = [1, 2, 1, 2, 1], ROOM = 25, KEYS = ["L", "R", "B"];
  const co = t => `<code>${t}</code>`, sum = a => a.reduce((p, q) => p + q, 0), near = v => Math.round(v * 10 + 1e-9) / 10, one = v => String(near(v)), dec = v => near(v).toFixed(1), mins = n => n === 1 ? "1 minute" : n + " minutes";
  const SHARE = { 50: ["half of the guests", "half"], 90: ["9 of 10 guests", "9 of 10"], 95: ["19 of 20 guests", "19 of 20"], 99: ["99 of 100 guests", "99 of 100"] }, cap = t => t[0].toUpperCase() + t.slice(1);
  const nth = n => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th"), rank = (n, p) => Math.ceil(n * p / 100 - 1e-9);
  // the waits at the left gate: 20 guests, and the last ones are slow. At the right gate nobody waits long
  const QUICKLY = [1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 2, 1, 3, 3, 1, 2], rep = (...a) => a.flatMap(([n, w]) => Array(n).fill(w));
  const left = inp => QUICKLY.slice(0, 20 - inp.slow).concat(Array(+inp.slow).fill(SLOW)), RIGHT = { 10: rep([3, 1], [4, 2], [3, 3]), 20: rep([8, 1], [9, 2], [2, 3], [1, 8]), 40: rep([14, 1], [17, 2], [8, 3], [1, 8]) };

  const CODE = R`from bisect import bisect_left

# top of each bucket in ms (no request here takes over 60)
UPTO = [1, 2, 5, 10, 30, 60]

class Histogram:
    def __init__(self):
        self.counts = [0] * len(UPTO)
        self.total = 0
    def observe(self, ms):
        self.counts[bisect_left(UPTO, ms)] += 1
        self.total += ms
    def average(self):
        return self.total / sum(self.counts)
    def percentile(self, p):
        target, seen = sum(self.counts) * p / 100, 0
        for top, count in zip(UPTO, self.counts):
            seen += count
            if seen >= target:
                return top
    def within(self, top):
        good = self.counts[:UPTO.index(top) + 1]
        return sum(good) / sum(self.counts)

def merge(a, b):
    both = Histogram()
    both.total = a.total + b.total
    both.counts = [x + y for x, y in zip(a.counts, b.counts)]
    return both`;
  const at = (...T) => T.map(t => CODE.split("\n").findIndex(l => l.includes(t)) + 1);
  const OBS = at("self.counts[bisect", "self.total += ms"), AVG = at("return self.total /"), PCT = at("target, seen =", "for top, count", "seen += count", "if seen >= target", "return top"), SLI = at("good = self.counts", "return sum(good)"), ADD = at("both = Histogram()", "both.total =", "both.counts =", "return both");

  const bucket = w => UPTO.findIndex(t => w <= t), average = h => h.total / sum(h.counts), within = h => sum(h.counts.slice(0, UPTO.indexOf(PROMISE) + 1)), running = c => c.map((_, i) => sum(c.slice(0, i + 1)));
  const pct = (h, p) => { const n = sum(h.counts), i = running(h.counts).findIndex(v => v >= n * p / 100); return UPTO[i]; };
  const drop = (h, w) => { h.counts[bucket(w)]++; h.total += w; };
  const both = s => ({ counts: s.L.counts.map((c, i) => c + s.R.counts[i]), total: s.L.total + s.R.total });
  // everything that is worked out for one gate (or for both), as the program does it
  const note = (s, k, p) => { s.avg[k] = average(s[k]); s.pct[k] = pct(s[k], p); s.out.push(s.avg[k], s.pct[k]); }, together = (s, p) => { s.B = both(s); note(s, "B", p); s.sli = within(s.B) / sum(s.B.counts); s.out.push(s.sli); };
  const look = (s, cur, mode = "") => { s.cur = cur; s.mode = mode; s.too = null; };   // too: a second row that has just changed

  PLAY({
    id: "hld.metrics",
    name: { e: "The sign looks fine. Why is Sami angry?", c: "Average or percentile? What a histogram can tell" },
    aim: { e: "See why an average hides the slow ones, and which number shows them.", c: "See why an average hides slow requests, and how a percentile shows them." },
    link: { e: "The guests are requests, their waits are the latency. The sign is the average. The tubes are a histogram. Counting to the 19th of 20 beads gives the 95th percentile, p95.", c: "Each server counts requests per time range: a histogram. From the counts you can read p95, and counts of several servers can be added. Averages and percentiles can't do that." },
    story: { e: "Rosa's roller coaster has two gates, each with a sign for the wait. After the ride, guests show their real wait: a bead in a tube.", c: "Two servers answer requests. For each time range, they count how many requests took that long." },
    task: { e: "Find out what the sign hides, and which number shows the slow guests.", c: "Find out what the average hides, and which number shows the slow requests." },
    press: { e: "Press a tube: one more guest comes who waited that long. The buttons send 5 quick guests at once.", c: "Press a bucket: one more request takes that long. The buttons send 5 quick requests at once." },
    watch: { e: "Which number shows the slow guests, and which one hides them.", c: "Which number shows the slow requests, and which one hides them." },
    got: { e: "An average mixes quick and slow guests into a time that may fit nobody. Beads in tubes keep them apart: you can see how long the slow ones waited, and you can add up the tubes of both gates.", c: "An average hides the slow tail. A histogram keeps counts, so p50, p95 or p99 can be read from it, and the counts of many servers can be added. Percentiles themselves can't be averaged." },
    quiz: { q: { e: "At a bakery, 9 customers wait 1 minute and one waits 41 minutes. The average is 5 minutes. What does it tell you about them?", c: "9 requests take 1 ms and one takes 41 ms. The average is 5 ms. What does it tell you about these requests?" },
      opts: [{ e: "Most of them waited about 5 minutes", c: "Most of them took about 5 ms" }, { e: "Nobody waited much longer than 5 minutes", c: "None took much longer than 5 ms" }, { e: "Neither how most waited nor how long the slow one did", c: "Neither how long most took nor how slow the worst was" }], a: 2,
      why: { e: "Most waited 1 minute and one waited 41. The 5 lies between them and fits nobody. Counting how many waited how long shows both.", c: "Nine took 1 ms and one took 41 ms, so 5 ms describes none of them. A histogram or a high percentile shows the slow one." } },
    start: { slow: 2, n: 20, p: 95 },
    turn: { inp: { slow: 1, n: 40, p: 95 }, e: "Only one guest on the left is slow now, and more come through on the right. Does the alarm still ring?", c: "Server a has only one slow request now, and b gets 40. Is the promise still broken?" },
    inputs: [
      { k: "n", n: { e: "Guests at the right gate", c: "Requests on server b" }, t: "pick", num: true, opts: [[10, "10"], [20, "20"], [40, "40"]] },
      { k: "slow", n: { e: "Slow guests at the left gate", c: "Slow requests on server a" }, t: "range", min: 1, max: 5 },
      { k: "p", n: { e: "Rosa counts up to", c: "Percentile" }, t: "pick", num: true, opts: [50, 90, 95, 99].map(p => [p, { e: SHARE[p][1], c: "p" + p }]) },
    ],
    keep: true,
    tries: [
      { n: { e: "Only 10 guests on the right", c: "Only 10 requests on b" }, inp: { slow: 2, n: 10, p: 95 } },
      { n: { e: "Count only to the middle guest", c: "Look only at p50" }, inp: { slow: 4, n: 20, p: 50 } },
      { n: { e: "Just one slow guest", c: "Just one slow request" }, inp: { slow: 1, n: 20, p: 99 } },
    ],
    random: r => ({ slow: 1 + Math.floor(r() * 5), n: [10, 20, 40][Math.floor(r() * 3)], p: [50, 90, 95, 95, 99][Math.floor(r() * 5)] }),
    hint: { e: "With 10, 20 or 40 guests, the right gate has the same average and the same number for 19 of 20. What happens to the number for both gates?", c: "With 10, 20 or 40 requests, server b has the same average and the same p95. What happens to p95 of both?" },
    code: CODE,
    run(inp, add) {
      const p = +inp.p, A = left(inp), B = RIGHT[inp.n], slow = +inp.slow, [who, ofAll] = SHARE[p], new0 = () => ({ counts: UPTO.map(() => 0), total: 0 }), s = { L: new0(), R: new0(), B: null, avg: {}, pct: {}, sli: null, cur: null, mode: "", out: [], more: 0 };
      A.forEach(w => drop(s.L, w)); look(s, "L");
      add(OBS, s, "Every guest drops a bead into the first tube that fits: a wait of 3 minutes goes into \"up to 5\". 20 guests have come through the left gate.", `${co("observe")} adds 1 to the first bucket a request fits into, and its time to ${co("total")}. The 20 single times on server a aren't stored, only these six counts and one sum.`);

      // the average
      note(s, "L", p); look(s, "L", "avg"); const m = s.avg.L, t = s.pct.L, fast = 20 - slow; s.pct.L = undefined;   // the second number appears once it has been counted
      add(AVG, s, `Nobody waited ${one(m)} minutes: ${fast} guests waited 3 or less, and ${slow} waited ${SLOW}. ${slow === 1 ? "That's" : "One of them is"} Sami, and the sign doesn't show it.`, `${co("average()")} returns ${dec(m)}, but not one request took ${one(m)} ms: ${fast} took 3 ms or less, and ${slow} took ${SLOW} ms. The average describes none of them.`,
        { q: { e: `Rosa adds up all 20 waits, divides by 20 and writes the average on a sign: ${one(m)} minutes. How long did most guests wait?`, c: `${co("average()")} of the 20 requests is ${dec(m)} ms. How long did most of them take?` }, opts: [{ e: "About as long as the sign says", c: "About as long as the average" }, { e: "Longer than that", c: "Longer than that" }, { e: "Shorter than that", c: "Shorter than that" }], a: 2,
          why: { e: `${fast} of 20 waited 3 minutes or less. ${slow === 1 ? "One very long wait pulls" : "A few very long waits pull"} the average up.`, c: `${fast} of 20 took 3 ms or less. ${slow === 1 ? "One very slow request pulls" : "A few very slow requests pull"} the average up.` } });

      // counting from the left
      s.pct.L = t; const r = rank(20, p), run = running(s.L.counts), pool = [t, UPTO[bucket(m)], 2, 5, 60].filter((v, i, a) => a.indexOf(v) === i).slice(0, 3).sort((x, y) => x - y); look(s, "L", "count");
      add(PCT, s, r === 20 ? `With only 20 guests, "99 of 100" means all of them. So the last bead counts, and it lies in the tube "${t} min".` : `Counted from the left, the ${nth(r)} of 20 beads lies in the tube "${t} min". ${t === 60 ? `So an honest sign says: ${who} waited up to ${t} minutes.` : `The slow ${slow === 1 ? "guest comes" : "guests come"} after it, so this number hides ${slow === 1 ? "that wait" : "them"} as well.`}`,
        `${co(`percentile(${p})`)} looks for request ${r} of 20${r === 20 ? ` (${p}% of 20 is ${20 * p / 100})` : ""}, and ${co("seen")} grows: ${run.slice(0, UPTO.indexOf(t) + 1).join(", ")}. So p${p} is at most ${t} ms${t === 60 ? "" : `, and the slow ${slow === 1 ? "request stays" : "requests stay"} hidden`}.`,
        { q: { e: `How long did ${who} wait at most? ${r === 20 ? "With only 20 guests, that means all of them: in which tube is the last bead?" : `Count the beads from the left to the ${nth(r)}: in which tube is it?`}`, c: `p${p} is the time that ${p}% of the requests stay within. Add up the counts from the left: which bucket holds request ${r} of 20?` }, opts: pool.map(v => ({ e: `Up to ${mins(v)}`, c: `Up to ${v} ms` })), a: pool.indexOf(t),
          why: { e: `The tubes hold ${s.L.counts.slice(0, UPTO.indexOf(t) + 1).join(", ")} beads. Added up from the left, that's ${run.slice(0, UPTO.indexOf(t) + 1).join(", ")}: there you reach the ${nth(r)}.`, c: `The counts are ${s.L.counts.slice(0, UPTO.indexOf(t) + 1).join(", ")}. Added up from the left, that's ${run.slice(0, UPTO.indexOf(t) + 1).join(", ")}: there you reach request ${r}.` } });

      // the other gate
      B.forEach(w => drop(s.R, w)); look(s, "R"); const N = B.length, top = Math.max(...B);
      add(OBS, s, `${N} guests come through the right gate, and none of them waits longer than ${top} minutes. The tubes there are marked with the same minutes as on the left.`, `Server b has a histogram of its own, with the same buckets. None of its ${N} requests takes longer than ${top} ms.`);
      note(s, "R", p); look(s, "R", "count"); const u = s.pct.R;
      add([...AVG, ...PCT], s, `The right sign says ${mins(+one(s.avg.R))}, and ${who} waited up to ${u} minutes. At this gate, nobody has a reason to be angry.`, `On server b, ${co("average()")} returns ${dec(s.avg.R)} and ${co(`percentile(${p})`)} returns ${u}. There is no slow tail.`);

      // one number for both
      const T = 20 + N, mid = one((t + u) / 2), same = t === u; together(s, p); const hold = { avg: s.avg.B, pct: s.pct.B, sli: s.sli }; s.avg.B = s.pct.B = undefined; s.sli = null; look(s, "B");
      add(ADD, s, `Both gates have the same tubes, so Rosa can add the beads tube by tube: ${s.L.counts[0]} and ${s.R.counts[0]} make ${s.B.counts[0]}, and so on. Now one row of numbers stands for all ${T} guests.`, `${co("merge")} adds the counts bucket by bucket: ${s.L.counts[0]} + ${s.R.counts[0]} = ${s.B.counts[0]}, and so on. That works only because both servers use the same buckets.`,
        same ? { q: { e: `${cap(who)} waited up to ${t} minutes, on the left and on the right. What is it for both gates together?`, c: `p${p} is ${t} ms on both servers. What is it for all requests together?` }, opts: [{ e: `${t * 2} minutes: ${t} and ${t}`, c: `${t * 2} ms: ${t} + ${t}` }, { e: mins(t) + ", like at each gate", c: `${t} ms, like on each server` }, { e: "These two numbers can't tell", c: "These two numbers can't tell" }], a: 1, why: { e: "The number for both is never below the smaller one or above the larger one. When the two are equal, only one answer is left.", c: "The percentile of all requests is never below the smaller one or above the larger one. When the two are equal, only one answer is left." } }
          : { q: { e: `${cap(who)} waited up to ${t} minutes on the left, and up to ${u} on the right. If you know only these two numbers: what is it for both gates together?`, c: `p${p} is ${t} ms on server a and ${u} ms on server b. If you know only these two numbers: what is it for all requests together?` }, opts: [{ e: `${mid} minutes, the middle of both`, c: `${mid} ms, the average of the two values` }, { e: `${t} minutes, the longer of the two times`, c: `${t} ms, the larger of the two values` }, { e: `Anything from ${u} to ${t} is possible`, c: `Anything from ${u} to ${t} is possible` }], a: 2, why: { e: "It depends on how many guests came through each gate, and on their waits. So you need the beads, not two finished numbers.", c: "It depends on how many requests each server had, and how slow they were. So you need the counts, not two finished percentiles." } });
      s.avg.B = hold.avg; s.pct.B = hold.pct; look(s, "B", "count"); const v = s.pct.B, q = rank(T, p);
      add([...AVG, ...PCT], s, `For both gates, Rosa looks for the ${nth(q)} of ${T} beads, and it lies in the tube "${v} min". ${same ? "That's the same as at each gate." : v === t ? "Here that's the longer of the two times, but with many more guests on the right it would be shorter." : `The middle of ${t} and ${u} would have been ${mid}, and that's wrong.`}`, `${co(`percentile(${p})`)} of the merged histogram looks for request ${q} of ${T} and returns ${v}. ${same ? "That's the same as on each server." : v === t ? "Here that's the larger of the two values, but with many more requests on server b it would be smaller." : `The average of the two p${p} values would have been ${mid}, and that's wrong.`}`);

      // the promise
      s.sli = hold.sli; look(s, "B", "promise"); const over = T - within(s.B), may = T - q, broken = over > may, avgB = one(s.avg.B);
      add(SLI, s, `Rosa promised 5 minutes at most for ${ofAll}, so ${may ? `${may} of ${T}` : `nobody of ${T}`} may wait longer. ${broken ? `But ${over} did: the promise is broken, and the alarm rings.` : `${over === may ? "Exactly" : "Only"} ${over} did: the promise is kept, and no alarm rings.`}`,
        `The SLO is ${p}% within 5 ms, so the error budget is ${may} of ${T} requests. The SLI ${co("within(5)")} is ${+s.sli.toFixed(3)}: ${over} ${over === 1 ? "was" : "were"} slower, so ${broken ? "the budget is overspent and an alert goes out" : "the SLO is kept and nobody gets an alert"}.`,
        { q: { e: `Rosa promises that ${who} wait 5 minutes at most. ${over} of ${T} waited longer. Should an alarm ring?`, c: `The SLO: ${p}% of the requests within 5 ms. ${over} of ${T} ${over === 1 ? "was" : "were"} slower. Should an alert go out?` }, opts: [may ? { e: "Yes, every slow guest is a reason", c: "Yes, every slow request is a reason" } : { e: `No, that's only ${over} of ${T}`, c: `No, that's only ${over} of ${T}` }, !may ? { e: "Yes, nobody may wait longer", c: `Yes, 0 of ${T} may be slower` } : broken ? { e: `Yes, only ${may} of ${T} may wait longer`, c: `Yes, only ${may} of ${T} may be slower` } : { e: `No, ${may} of ${T} may wait longer`, c: `No, ${may} of ${T} may be slower` }, { e: `No, the average is only ${mins(+avgB)}`, c: `No, the average is only ${avgB} ms` }], a: 1,
          why: !may ? { e: `99 of 100 is a hard promise: with only ${T} guests, a single slow one breaks it. The average can't tell whether a promise is kept.`, c: `An SLO of 99% is strict: with only ${T} requests, a single slow one breaks it. The average can't tell whether the SLO is kept.` } : { e: "The alarm belongs to the promise. One slow guest is normal, and the average can't tell whether the promise is kept.", c: "Alert on the SLO. One slow request is normal, and the average can't tell whether the SLO is kept." } });
      return s.out;
    },
    acts: s => [["qL", "L", "Left: 5 quick", "a: 5 quick"], ["qR", "R", "Right: 5 quick", "b: 5 quick"]].map(([k, g, e, c]) => ({ k, n: { e, c }, ic: "plus", off: s[g].counts[0] + 3 > ROOM || s[g].counts[1] + 2 > ROOM })),
    act(s, key, add, inp) {
      const p = +inp.p, [who] = SHARE[p], quick = key[0] === "q", g = quick ? key[1] : key[0], w = quick ? QUICK : [TYPICAL[+key[1]]], E = g === "L" ? "left" : "right", C = g === "L" ? "a" : "b";
      if (w.some(x => s[g].counts[bucket(x)] >= ROOM)) { look(s, g); return add(null, s, "This tube is full. Press another one, or start again.", "This picture has no room for more in that bucket. Press another one, or start again."); }
      const m0 = s.avg[g], p0 = s.pct[g], b0 = s.pct.B; w.forEach(x => drop(s[g], x)); s.more += w.length; note(s, "L", p); note(s, "R", p); together(s, p); look(s, g, "count");
      const m = s.avg[g], p1 = s.pct[g], b1 = s.pct.B; if (b1 !== b0) s.too = "B"; const first = quick ? [`${w.length} quick guests come through the ${E} gate.`, `${w.length} quick requests go to server ${C}.`] : [`One more guest at the ${E} gate waits ${mins(w[0])}.`, `One more request on server ${C} takes ${w[0]} ms.`], still = b1 === b0 ? "still " : "";
      const signE = one(m) === one(m0) ? `The sign there stays at ${mins(+one(m))}` : `The sign there goes from ${one(m0)} to ${mins(+one(m))}`, signC = dec(m) === dec(m0) ? `The average there stays at ${dec(m)}` : `The average there goes from ${dec(m0)} to ${dec(m)}`;
      return add([...OBS, ...AVG, ...PCT], s, `${first[0]} ${p1 !== p0 ? `Now ${who} there waited up to ${mins(p1)} instead of ${p0}, and for both gates it's ${still}up to ${b1}.` : b1 !== b0 ? `There, it's still up to ${mins(p1)} for ${who}, but for both gates it goes from ${b0} to ${b1}.` : quick && s[g].counts[5] ? `${signE}, although nobody's wait got shorter.` : `${signE}, and ${who} still waited up to ${p1}.`}`,
        `${first[1]} ${p1 !== p0 ? `p${p} there goes from ${p0} to ${p1}, and for both servers it's ${still}${b1}.` : b1 !== b0 ? `p${p} there is still ${p1}, but for both servers it goes from ${b0} to ${b1}.` : quick && s[g].counts[5] ? `${signC}, although no earlier request got any faster.` : `${signC}, and p${p} is still ${p1}.`}`);
    },
    tap: k => ({ act: k }),
    draw(s, { inp, code: C }) {
      const S = [], p = +inp.p, unit = C ? "ms" : "min", X = i => 60 + i * 49 + 23, W = 46, TOP = { L: 14, R: 84, B: 154 }, TH = 48, r = 4.1, rect = (x, y, w, h) => [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h]];
      // many round beads in one shape: round each one, and back the same way, so that nothing between them is filled
      const beads = L => { const ring = ([x, y]) => Array.from({ length: 11 }, (_, i) => [x + r * Math.cos(i * Math.PI / 5), y + r * Math.sin(i * Math.PI / 5)]); return L.flatMap(ring).concat(L.slice(0, -1).reverse().map(([x, y]) => [x + r, y])); };
      const spot = (g, i, k) => [X(i) + (k % 5 - 2) * 9, TOP[g] + TH - 6.5 - Math.floor(k / 5) * 9];
      const row = (g, a, b, c) => { S.push({ s: "text", k: "g" + g, x: 24, y: TOP[g] + a, v: b }, { s: "text", k: "n" + g, x: 24, y: TOP[g] + a + 15, v: c }); };
      S.push({ s: "text", k: "h", x: 24, y: 4, v: "up to" }); UPTO.forEach((t, i) => S.push({ s: "text", k: "h" + i, x: X(i), y: 4, v: `${t} ${unit}` }));
      for (const g of ["L", "R"]) {
        const h = s[g], n = sum(h.counts), run = running(h.counts), count = s.cur === g && s.mode === "count", goal = n ? rank(n, p) : 0, hit = run.findIndex(v => v >= goal), mean = s.cur === g && s.mode === "avg" ? bucket(average(h)) : -1;
        row(g, 14, C ? (g === "L" ? "server a" : "server b") : g === "L" ? "Left gate" : "Right gate", C ? "n = " + n : n + " guests");
        h.counts.forEach((c, i) => {
          S.push({ s: "poly", k: g + i, pts: rect(X(i), TOP[g], W, TH), cls: count && i === hit || i === mean ? "on" : "", tap: g + i, lbl: C ? `Server ${g === "L" ? "a" : "b"}, up to ${UPTO[i]} ms: ${c} requests. One more` : `${g === "L" ? "Left" : "Right"} gate, up to ${mins(UPTO[i])}: ${c} ${c === 1 ? "guest" : "guests"}. One more` });
          const L = Array.from({ length: c }, (_, k) => k), before = i ? run[i - 1] : 0, part = (k, list, fill) => { if (list.length) S.push({ s: "poly", k: `${k}${g}${i}`, pts: beads(list.map(q => spot(g, i, q))), fill, line: "transparent" }); };
          if (count) { part("c", L.filter(k => before + k + 1 <= goal), "var(--ac)"); part("z", L.filter(k => before + k + 1 > goal), "var(--inbd)");   // those after the one with the ring don't count: pale. Red is only for a broken promise
            if (i === hit) { const [x, y] = spot(g, i, goal - before - 1); S.push({ s: "circle", k: "ring" + g, x, y, r: 6.6, cls: "on", fill: "transparent" }); } }
          else if (s.mode === "promise") part("p", L, UPTO[i] > PROMISE ? "var(--bad)" : "var(--ok)"); else part("b", L, "var(--ac)");
          if (n) S.push({ s: "text", k: `num${g}${i}`, x: X(i), y: TOP[g] + TH + 8, v: c });
        });
        if (mean >= 0 && h.counts[mean] <= 10) S.push(C ? { s: "text", k: "mean", x: X(mean), y: TOP[g] + 14, v: "avg" } : { s: "pic", k: "mean", pic: "sign", x: X(mean), y: TOP[g] + 15, r: 26 });
      }
      const h = s.B, n = h ? sum(h.counts) : 0, run = h ? running(h.counts) : [], goal = rank(n, p), hit = run.findIndex(v => v >= goal), count = s.cur === "B" && s.mode === "count", vow = s.mode === "promise";
      S.push({ s: "line", k: "sum", a: [-6, 148], b: [352, 148] }); row("B", 6, C ? "merged" : "Both", h ? (C ? "n = " + n : n + " guests") : "");
      UPTO.forEach((t, i) => { S.push({ s: "poly", k: "B" + i, pts: rect(X(i), TOP.B, W, 26), cls: !h ? "dim" : vow ? (t > PROMISE ? "bad" : "ok") : count ? (i === hit ? "on" : i < hit ? "seen" : "dim") : s.cur === "B" ? "on" : "", fill: h && vow ? (t > PROMISE ? "var(--badbg)" : "var(--okbg)") : undefined }); if (h) S.push({ s: "text", k: "s" + i, x: X(i), y: TOP.B + 13, v: h.counts[i] }); });
      if (vow) S.push({ s: "line", k: "vow", a: [X(3) - 24.5, -4], b: [X(3) - 24.5, 184], cls: "on" });
      const NAME = C ? { L: "a", R: "b", B: "both" } : { L: "Left", R: "Right", B: "Both" }, num = v => v === undefined ? "…" : C ? dec(v) : one(v) + " min";
      return [
        { t: "scene", k: "tubes", x: [0, 346], y: [0, 182], h: 196, down: true, mw: 560, can: C ? "Press a bucket: one more request" : "Press a tube: one more guest", alt: C ? "Counts per bucket for two servers, and their sum" : "Tubes with beads for two gates, and the beads of both added up", shapes: S.filter(q => q.v !== "") },
        { t: "table", k: "t", cols: ["", C ? "average" : "Average (sign)", C ? "p" + p : `${cap(SHARE[p][1])} waited`], rows: KEYS.map(k => ({ k, cells: [NAME[k], num(s.avg[k]), s.pct[k] === undefined ? "…" : C ? "≤ " + s.pct[k] : `up to ${s.pct[k]} min`], cls: s.cur === k && s.mode || s.too === k ? "on" : "" })) },
        s.sli !== null && { t: "vars", k: "sli", more: true, cap: C ? `within(5), the SLI. The SLO is ${p / 100}` : `Waited 5 minutes or less. Rosa promises ${SHARE[p][1]}`, items: KEYS.map(k => { const good = within(s[k]), all = sum(s[k].counts); return [NAME[k], C ? +(good / all).toFixed(3) : `${good} of ${all}`, good >= rank(all, p) ? "ok" : "bad"]; }) },
      ];
    },
    goals: [
      { n: { e: "Get the left sign down to 4 minutes or less, although 2 or more guests there waited 45", c: "Get the average of a down to 4.0 or less, although 2 or more of its requests took 45 ms" }, hint: { e: "The sign shows the average. Which guests pull it down?", c: "Which requests pull an average down?" }, how: { e: "It sends 15 quick guests through the left gate. The two long waits are still there, but they are shared out over 35 guests, so the average sinks to 4.", c: "It adds 15 quick requests to a. The two slow ones are still there, but the sum is divided by 35 now, so the average sinks to 4.0." }, ok: x => x.s.L.counts[5] >= 2 && x.s.avg.L !== undefined && near(x.s.avg.L) <= 4, by: { acts: ["qL", "qL", "qL"] } },
      { n: { e: "Get the number for both gates down to \"up to 5\", while the left gate still has \"up to 60\"", c: "Get the percentile of both down to 5, while the one of a is still 60" }, hint: { e: "19 of 20 may be slow at one gate only if there are many others. Where can quick guests help?", c: "More quick requests make the slow ones a smaller share. On which server may you add them?" }, how: { e: "It sends 20 quick guests through the right gate. Now 3 of 60 waited longer than 5 minutes, which is 1 in 20. On the left nothing changes.", c: "It adds 20 quick requests to b. Now 3 of all 60 took longer than 5 ms, which is 5%, so p95 drops to 5. Server a doesn't change." }, ok: x => x.s.pct.L === 60 && x.s.pct.B === 5, by: { acts: ["qR", "qR", "qR", "qR"] } },
      { n: { e: "Bring the right gate to \"up to 60\" with only 2 more guests", c: "Bring the percentile of b to 60 with only 2 more requests" }, hint: { e: "With 20 guests, one slow one is allowed. How many are needed to go over that?", c: "With 20 requests, 1 may be slow. How many are needed to go over that?" }, how: { e: "It sends two guests who wait 45 minutes. Of 22 beads the 21st counts, and it is one of the two slow ones.", c: "It adds two requests of 45 ms. Of 22 requests the 21st counts, and it is one of the two slow ones." }, ok: x => x.s.pct.R === 60 && x.s.more > 0 && x.s.more <= 2, by: { acts: ["R5", "R5"] } },
    ],
    think: ["Ask how long the slow ones wait, not only what the average is. <b>\"19 of 20 waited up to …\" is honest, an average can fit nobody.</b>", "Keep counts, not finished numbers. Counts can be added up later, for two gates or for a whole week. Averages and percentiles can't.", "Let an alarm watch the promise, not every slow guest. One slow guest is normal, too many are not.", "Nobody writes a name on a bead. A set of tubes for every single guest would fill the whole park, and that's what a user id as a label does to a metrics database."],
    life: ["\"The average income went up\" can mean that one rich family moved in, and everybody else earns the same as before.", "\"9 of 10 parcels arrive the next day\" tells you more than \"parcels take 1.3 days on average\".", "In a group walk, the last one decides when you all arrive, not the average speed."],
    map: [["A guest and the wait", "A request and its latency"], ["A bead in a tube", "<code>observe</code>: 1 more in that bucket"], ["A set of tubes", "A histogram: <code>counts</code>"], ["The sign at the gate", "The average: <code>total / sum(counts)</code>"], ["Counting beads from the left to the 19th of 20", "<code>percentile(95)</code>, called p95"], ["Adding the beads tube by tube", "<code>merge</code>: the counts of two servers, same buckets"], ["Rosa's promise: 19 of 20 within 5 minutes", "The SLO. The real share, <code>within(5)</code>, is the SLI"], ["The alarm rings when the promise is broken", "Alert on the SLO, not on every slow request"]],
    limit: "The waits here are made up, and 20 guests are few: one more slow guest can make the number jump. Real servers count far more requests, so their percentiles are calmer. A tube only says \"up to 60\": the real wait can be anything from more than 30 up to 60 minutes. So people choose narrow tubes around the time they have promised, and add a last one for everything above. And a real alarm doesn't wait until the promise is broken: it rings when the slow requests come so fast that the error budget will soon be used up (the burn rate).",
    py: (inp, acts) => `a, b, out = Histogram(), Histogram(), []
def note(h): out.extend([h.average(), h.percentile(${inp.p})])
def together():
    both = merge(a, b); note(both); out.append(both.within(${PROMISE}))
    return both
for ms in ${JSON.stringify(left(inp))}: a.observe(ms)
note(a)
for ms in ${JSON.stringify(RIGHT[inp.n])}: b.observe(ms)
note(b)
both = together()
for key in ${JSON.stringify(acts)}:
    quick = key[0] == "q"
    h = {"L": a, "R": b}[key[1] if quick else key[0]]
    waits = ${JSON.stringify(QUICK)} if quick else [${JSON.stringify(TYPICAL)}[int(key[1])]]
    if any(h.counts[bisect_left(UPTO, ms)] >= ${ROOM} for ms in waits): continue
    for ms in waits: h.observe(ms)
    note(a); note(b); both = together()
RESULT = [out, a.counts, b.counts, both.counts]`,
    out: R => { const s = R.steps[R.steps.length - 1].s; return [s.out, s.L.counts, s.R.counts, s.B.counts]; },
  });
})();
}
// ==== hld.kvstore ====
// A Dynamo-style store: a copy that missed a write is put right by a hint from a stand-in, or by a read that compares two versions. In a zoo, three of five keepers hold the elephant's food card.
(() => {
  const P = ["Ada", "Ben", "Cem", "Dia", "Eva"], K = "ABCDE", FACE = ["woman", "worker", "man", "person", "oldwoman"], FOOD = ["hay", "apples", "bread", "leaves", "melon", "corn", "plums", "grass"];
  const AT = [[298, 92], [318, 182], [180, 232], [42, 182], [62, 92]];   // the five huts, clockwise after the elephant's house
  const co = t => `<code>${t}</code>`, food = v => FOOD[(v - 1) % FOOD.length], num = v => `number ${v}, ${food(v)}`, tup = v => co(`(${v}, "${food(v)}")`), opt = (...L) => L.map(([e, c]) => ({ e, c }));
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], sort = L => [...L].sort((a, b) => a - b), names = L => and(sort(L).map(i => P[i])), nodes = L => and(sort(L).map(i => K[i])), cards = L => L.length > 1 ? `${and(sort(L).map(i => P[i] + "'s"))} cards` : `${P[L[0]]}'s card`, many = (L, one, more) => L.length === 1 ? one : more;
  const READ = R`def get():
    asked = [n for n in home
             if n in up][:R]
    if len(asked) < R:
        return None
    found = [data[n] for n in asked]
    newest = max(found)
    for n in asked:  # read repair
        data[n] = newest
    return newest`;
  const SRC = {
    yes: R`N, W, R = 3, 2, R_
home = "ABC"  # the next on the ring
others = "DE"  # the ones after
data = {n: (1, "hay") for n in home}
up, hints = set(home + others), {}

def put(copy):  # (version, food)
    helpers = [n for n in others
               if n in up]
    acks = 0
    for n in home:
        if n in up:
            data[n] = copy
            acks += 1
        elif helpers:
            h = helpers.pop(0)
            hints[h, n] = copy
            acks += 1
    return acks >= W

${READ}

def come_back(node):
    up.add(node)
    for h, n in list(hints):
        if h in up and n in up:
            late = hints.pop((h, n))
            if late > data[n]:
                data[n] = late`,
    no: R`N, W, R = 3, 2, R_
home = "ABC"  # the next on the ring
data = {n: (1, "hay") for n in home}
up = set("ABCDE")

def put(copy):  # (version, food)
    acks = 0
    for n in home:
        if n in up:
            data[n] = copy
            acks += 1
    return acks >= W

${READ}

def come_back(node):
    up.add(node)  # and nothing else`,
  };
  // line numbers, looked up in the code itself
  const LN = Object.fromEntries(Object.keys(SRC).map(k => { const T = SRC[k].split("\n"), f = t => T.findIndex(l => l.includes(t)) + 1; return [k, { helpers: f("helpers = ["), zero: f("acks = 0"), each: f("for n in home:"), up: f("if n in up:"), store: f("data[n] = copy"), elif: f("elif helpers"), hint: f("h = helpers.pop"), ret: f("return acks"), asked: f("asked = ["), few: f("if len(asked)"), none: f("return None"), found: f("found = ["), newest: f("newest = max"), loop: f("for n in asked:"), repair: f("data[n] = newest"), give: f("return newest"), add: f("up.add(node)"), scan: f("for h, n in"), both: f("if h in up"), pop: f("late = "), newer: f("if late >"), keep: f("data[n] = late") }]; }));
  const slipsOf = (s, f) => Object.keys(s.slips).filter(k => f(+k[0], +k[2]));   // "3-1": Dia keeps a note for Ben
  const once = (s, k, q) => s.your || s.did[k] ? null : (s.did[k] = 1, q);
  const send = (s, a, b, e, c, cls, stop) => s.msgs.push({ k: "m" + s.n++, a, b, e, c, cls, stop });
  const quiet = s => { s.me = null; s.hear = null; s.cls = ""; s.msgs = []; s.ev = ""; };

  const after = (add, t) => (l, s, e, c, q) => { add(l, s, t + e, t + c, q); t = ""; };   // they pressed before the end: say first that it was played to its end

  // the vet brings a new card
  function put(s, add, inp) {
    const L = LN[inp.slips], keep = inp.slips === "yes", v = s.sure + 1, f = food(v), free = [3, 4].filter(i => s.up[i]), first = !s.did.put && !s.your, start = `The vet ${s.tried === v ? "tries again with" : "changes the food to"} ${f}`;
    s.did.put = 1; quiet(s); s.me = "vet"; s.hear = v; s.cls = "on";
    const to = [0, 1, 2].map(i => [s.up[i] ? i : keep && free.length ? free.shift() : null, i]), acks = to.filter(x => x[0] !== null).length, ok = acks >= 2, head = keep ? [L.helpers, L.helpers + 1, L.zero] : [L.zero];
    if (acks) s.v = v; s.tried = ok ? 0 : v;
    const lines = ([h, i]) => [L.each, L.up].concat(h === i ? [L.store, L.store + 1] : keep ? h === null ? [L.elif] : [L.elif, L.hint, L.hint + 1, L.hint + 2] : []);
    const give = ([h, i]) => { if (h === null) return; if (h === i) s.card[i] = v; else s.slips[h + "-" + i] = v; send(s, "me", "n" + h, h === i ? `${v}: ${f}` : `note: ${v}`, h === i ? `v${v}` : `hint: v${v}`, "", h === i ? .75 : h === 3 ? .8 : .7); };
    const done = () => { if (ok) s.sure = v; s.out.push(ok); };
    if (first) {   // told slowly the first time: Ada, then Ben's closed hut, then Cem
      give(to[0]); add(head.concat(lines(to[0])), s, `The vet has a new card, number ${v}: ${f}. Ada writes it down. But one card alone can get lost, so the vet wants two keepers to know it.`, `${co(`put((${v}, "${f}"))`)} starts, and A stores the copy. The write only counts with ${co("W = 2")} acks, because one copy alone can get lost.`);
      s.msgs = []; give(to[1]);
      add(lines(to[1]), s, keep ? `Ben's hut is closed. So Dia, the next keeper after the three, keeps a note for Ben. That makes two, and the vet doesn't have to wait for Ben.` : `Ben's hut is closed, and nobody keeps a note for Ben. So nobody will remember that Ben has missed something.`,
        keep ? `B is down, so the next node after the three home nodes keeps the copy as a hint: ${co('hints["D", "B"]')}. It counts as an ack, so the write doesn't have to wait for B.` : `B is down, and this store keeps no hints. So nothing remembers that B has missed version ${v}.`,
        keep ? once(s, "q1", { q: { e: "Ben's hut is closed. What happens to Ben's copy of the new card?", c: "B is down. What happens to B's copy of this write?" }, opts: opt(["The vet waits until Ben is back", "put waits until B is back"], ["Nothing, Ben is left out", "Nothing, B is skipped"], ["Another hut keeps it for Ben", "Another node keeps it for B"]), a: 2, why: { e: "Waiting would stop everything each time somebody is away. A note in another hut costs little, and Ben gets it later.", c: "Waiting would block writes whenever a node is down. A hint on another node costs little, and B gets it later." } }) : null);
      s.msgs = []; give(to[2]); done();
      return add(lines(to[2]).concat(L.ret), s, keep ? "Cem writes it down too. Three places know the new food now, although one keeper is away." : "Cem writes it down too. That makes two, so the vet leaves, and Ben's card is the only old one.",
        keep ? `C stores it as well: ${co("acks = 3")}, so ${co("put")} returns True. A node that is down didn't stop the write.` : `C stores it: ${co("acks = 2")}, so ${co("put")} returns True. Only B still has version ${v - 1}.`);
    }
    to.forEach(give); done();
    const W = to.filter(([h, i]) => h === i).map(x => x[1]), S = to.filter(([h, i]) => h !== null && h !== i), H = S.map(x => x[0]), O = S.map(x => x[1]), miss = to.filter(x => x[0] === null).map(x => x[1]), N = miss.filter(i => s.card[i] < v), has = miss.filter(i => s.card[i] === v), wide = S.length ? `, and ${names(H)} ${many(H, "keeps a note", "keep notes")} for ${names(O)}` : "";
    const wrote = `${names(W)} ${many(W, "writes", "write")} down number ${v}${wide}`;
    if (!ok) s.cls = "bad";
    add(head.concat(...to.map(lines), L.ret), s,
      !ok ? !acks ? `The vet wants to change the food to ${f}, but nobody is there to write it down. So nothing changes, and the vet has to come back.` : `The vet wants two to know the new food, ${f}, but only ${W.length ? names(W) + " can write it down" : names(H) + " can keep a note"}. One alone can lose it, so the vet has to come back.`
        : W.length === 3 ? `${start}. All three write down number ${v}, so any of them can give the right answer.`
          : !W.length ? `${start}, but all three huts are closed. So number ${v} waits on the notes that ${names(H)} keep.`
            : N.length ? `${start}: ${wrote}. ${keep ? "Nobody is left who could keep a note" : "Nobody keeps a note"} for ${names(N)}, so that card is old now.`
              : has.length ? `${start}: ${wrote}. ${names(has)} is away, but the card there has number ${v} already, from the try before.`
                : `${start}. ${wrote}, because ${names(O)} can't hear of it now.`,
      !ok ? !acks ? `No node can take ${tup(v)}, so ${co("acks")} stays 0 and ${co("put")} returns False.` : `Only ${acks} of ${co("W = 2")} acks, so ${co("put")} returns False. What was stored isn't taken back, and the next try uses version ${v} again.`
        : `${co(`put((${v}, "${f}"))`)}: ${[W.length ? `${nodes(W)} ${many(W, "stores", "store")} the copy` : "", S.length ? `${nodes(H)} ${many(H, "keeps a hint", "keep hints")} for ${nodes(O)}` : ""].filter(Boolean).join(", and ")}. That is ${co(`acks = ${acks}`)}, so it returns True${N.length ? `, although ${nodes(N)} missed it` : has.length ? `, and ${nodes(has)} has it already from the failed try` : ""}.`);
  }

  // Lou walks along the path and asks the first keepers who are there
  function get(s, add, inp) {
    const L = LN[inp.slips], r = inp.r, who = [0, 1, 2].filter(i => s.up[i]).slice(0, r), first = !s.did.get && !s.your, told = i => send(s, "n" + i, "me", `${s.card[i]}: ${food(s.card[i])}`, `v${s.card[i]}`, "", .65);
    s.did.get = 1; quiet(s); s.me = "lou"; s.cls = "on";
    if (who.length < r) {
      s.out.push(null); s.cls = "bad"; const away = [0, 1, 2].filter(i => !s.up[i]);
      return add([L.asked, L.asked + 1, L.few, L.none], s, `Lou wants ${r === 3 ? "all three answers" : r === 2 ? "two answers" : "one answer"}, but ${who.length ? `${names(away)} ${many(away, "is", "are")} away` : "all three huts are closed"}. So Lou can't be sure, and the elephant has to wait.`, `Only ${who.length} of ${co(`R = ${r}`)} answers can come, so ${co("get")} returns None. The more answers a read needs, the fewer nodes may be down.`,
        once(s, "q6", { q: { e: "Cem is away. Lou wants three answers, and Ada and Ben both know the right food. What happens?", c: "C is down, R = 3, and A and B both hold the newest version. What does get() return?" }, opts: opt(["Two answers that agree are enough", "The newest version"], ["Lou can't be sure and has to wait", "None"], ["Dia answers for Cem", "A copy from D"]), a: 1, why: { e: "Lou's rule is three answers, so one closed hut is enough to stop everything. That is the price of asking everybody.", c: "len(asked) is 2, which is less than R = 3. If a read needs every copy, a single home node that is down is enough to stop it." } }));
    }
    const ans = who.map(i => s.card[i]), top = Math.max(...ans), old = who.filter((i, k) => ans[k] < top), start = [L.asked, L.asked + 1, L.few];
    if (first) who.forEach((i, k) => {   // the first time, one answer after the other
      s.msgs = []; told(i); const v = ans[k], diff = k && ans.slice(0, k).some(x => x !== v);
      add(k ? [L.found] : start, s,
        !k ? r === 1 ? `Lou feeds the elephant today and asks one keeper, the first on the path. ${P[i]} says: ${num(v)}.` : `Lou feeds the elephant today and asks ${r === 2 ? "two" : "all three"} keepers, because one alone could have an old card. ${P[i]} says: ${num(v)}.`
          : diff && v < top ? `${P[i]} says: ${num(v)}. The two answers don't agree, and only now does somebody notice that a card is old.` : `${P[i]} says: ${num(v)}. ${k === 2 ? "Now Lou has all three answers, and they still don't agree." : "The answers agree so far."}`,
        !k ? r === 1 ? `${co("get")} asks only ${co("R = 1")} home node, the first one that is up. ${K[i]} answers ${tup(v)}.` : `${co("get")} asks ${co(`R = ${r}`)} home nodes, because one copy alone may be stale. ${K[i]} answers ${tup(v)}.` : diff && v < top ? `${K[i]} answers ${tup(v)}. Two different versions: only the comparison shows that a copy is stale.` : `${K[i]} answers ${tup(v)}. ${k === 2 ? "Now all three versions are here, and they still differ." : "So far the versions are equal."}`);
    });
    else if (old.length) { who.forEach(told); add(start.concat(L.found), s, `${who.map((i, k) => `${P[i]} says number ${ans[k]}`).join(", ")}. The numbers differ, so Lou can see that a card is old.`, `${who.map((i, k) => `${K[i]} answers version ${ans[k]}`).join(", ")}. The versions differ, so ${co("get")} can see that a copy is stale.`); }
    s.msgs = []; if (!first && !old.length) who.forEach(told);
    for (const i of old) { s.card[i] = top; send(s, "me", "n" + i, `${top}: ${food(top)}`, `v${top}`, "ok", .75); }
    s.hear = top; s.cls = top < s.sure ? "bad" : "ok"; s.out.push([top, food(top)]);
    const left = [0, 1, 2].filter(i => !who.includes(i) && s.card[i] < s.sure), L2 = (first ? r > 1 ? [] : [L.found] : old.length ? [] : start.concat(L.found)).concat(L.newest, L.loop, L.repair, L.give), both = `${names(who)}${r === 2 ? " both say" : r === 3 ? " all say" : " says"}`, bothC = `${nodes(who)} ${r > 1 ? "answer" : "answers"}`;
    if (top < s.sure) {   // an old answer, though the vet heard "done" for a newer card
      s.ev = r > 1 && !old.length ? "fooled" : ""; const inHut = [0, 1, 2].filter(i => s.card[i] >= s.sure), on = sort(new Set(slipsOf(s, (h, o) => s.slips[h + "-" + o] >= s.sure).map(k => +k[0])));
      const where = and([...inHut.map(i => `in ${P[i]}'s hut`), ...on.map(i => `on ${P[i]}'s note`)]), whereC = and([...inHut.map(i => "on " + K[i]), ...on.map(i => `in a hint on ${K[i]}`)]);
      return add(L2, s, r === 1 ? `${both} ${num(top)}, and Lou believes it: one answer alone can't show that it's old. The elephant gets the wrong food.` : old.length ? `Lou trusts the higher number and corrects ${cards(old)}. But number ${top} is old too, so the elephant gets the wrong food: number ${s.sure} is only ${where}.` : `${both} ${num(top)}. They agree, so Lou believes them and the elephant gets the wrong food: number ${s.sure} is only ${where}.`,
        r === 1 ? `A <b>stale read</b>: version ${top}, although version ${s.sure} was confirmed. With ${co("R = 1")} there is nothing to compare it with.` : `${old.length ? `${co("max")} picks version ${top} and repairs ${nodes(old)} with it, but that is a <b>stale read</b> too` : "A <b>stale read</b>"}, although W + R &gt; N: version ${s.sure} is only ${whereC}. The write counted hints as acks, but ${co("get")} never asks the nodes that keep them.`,
        r === 1 ? once(s, "q5", { q: { e: "Ada is away now, so Lou asks one keeper: Ben. What does Lou hear?", c: "A is down now, so get() asks one node: B. What does it return?" }, opts: opt(["The old food, and nobody notices", "The old version, without an error"], ["The new food", "The newest version"], ["The old food, with a warning", "The old version, with an error"]), a: 0, why: { e: "Ben doesn't know that the card is old, and Lou has no second answer to compare it with.", c: "B can't tell that it's stale, and with R = 1 there is no second version to compare." } }) : null);
    }
    if (!old.length && left.length && s.up[0] && s.up[1] && s.up[2]) s.ev = "missed";
    const maybe = top > s.sure, unseen = [`${names(left)} ${many(left, "wasn't", "weren't")} asked, so nobody notices the old ${many(left, "card", "cards")} there.`, `${nodes(left)} ${many(left, "wasn't", "weren't")} asked, so ${many(left, "its stale copy isn't", "their stale copies aren't")} repaired.`];
    add(L2, s,
      maybe ? old.length ? `Number ${top} is the highest, so Lou corrects ${cards(old)} with it. The vet's try had failed, but what was written down isn't taken back, so it can still spread.` : `${both} ${num(top)}. The vet's try had failed, but what was written down isn't taken back, so Lou can still meet it.`
        : old.length ? `Lou trusts the higher number, so the elephant gets ${food(top)}. Lou also corrects ${cards(old)}, so that ${old.length > 1 ? "both give" : `${names(old)} gives`} the right answer next time.`
          : left.length ? `${first ? `That is right, so the elephant gets ${food(top)}.` : `${both} ${num(top)}, and that's right.`} But ${unseen[0]}`
            : s.v > s.sure ? `${both} ${num(top)}, and nobody tells Lou that the vet has tried number ${s.v} since then. That try failed, so it doesn't count yet.`
              : r === 1 ? `${both} ${num(top)}, and that's right. One answer is enough as long as every card is up to date.` : `${both} ${num(top)}. The numbers agree, so there is nothing to correct.`,
      maybe ? old.length ? `${co("max")} picks version ${top} and read repair copies it, although that ${co("put")} returned False. A failed write isn't undone, so a read can still find it and spread it.` : `${co("get")} returns version ${top}, although that ${co("put")} returned False. A failed write isn't undone, so a read can still find it.`
        : old.length ? `${co("max")} picks version ${top}. <b>Read repair</b>: the newest copy is written back to the asked nodes, so ${nodes(old)} ${many(old, "is", "are")} up to date without any hint.`
          : left.length ? `${bothC} version ${top}, which is the newest. But ${unseen[1]}`
            : s.v > s.sure ? `${bothC} version ${top}, the last one that was confirmed. The write of version ${s.v} failed, so it doesn't count yet.`
              : r === 1 ? `${bothC} version ${top}, which is the newest. One answer is enough as long as every copy is up to date.` : `${bothC} version ${top}. The versions are equal, so there is nothing to repair.`,
      old.length ? once(s, "q3", { q: { e: `One keeper says number ${top}, another says number ${Math.min(...ans)}. What should Lou do?`, c: `One node answers version ${top}, another version ${Math.min(...ans)}. What should get() do?` }, opts: opt(["Take the higher number and correct the old card", "Return the higher version and fix the stale copy"], ["Go with what most keepers say", "Return what most nodes hold"], ["Take the higher number: the old card changes by itself", "Return the higher version: the stale copy repairs itself"]), a: 0, why: { e: "The number says which card is newer, so no vote is needed. But an old card stays old until somebody corrects it, and one word from Lou is enough for that.", c: "The version says which copy is newer, so no vote is needed. But a stale copy doesn't repair itself. Writing the newest one back costs little, because it is already here." } })
        : left.length && r === 2 && left[0] === 2 ? once(s, "q4", { q: { e: "Cem is back with an old card. Lou asks two keepers. Does that put Cem's card right?", c: "C is up again, but stale. A read asks R = 2 nodes. Does it repair C?" }, opts: opt(["Yes, asking puts every card right", "Yes, a read repairs every copy"], ["Yes, Cem notices it without help", "Yes, C notices it by itself"], ["No, Lou only asks Ada and Ben", "No, it only asks A and B"]), a: 2, why: { e: "A question only puts right the cards it compares. The others stay old until somebody asks for them, or until the food changes again.", c: "Read repair only touches the nodes that were asked. The others stay stale until a read or a new write reaches them, or a background job compares all copies." } }) : null);
  }

  // a keeper goes home, or comes back
  function toggle(s, i, add, inp) {
    const L = LN[inp.slips], keep = inp.slips === "yes", n = P[i], k = K[i], home = i < 3, v = s.card[i], mine = slipsOf(s, h => h === i).map(x => +x[2]), old = home && v < s.v; quiet(s);
    if (s.up[i]) {
      s.up[i] = false; const again = !s.your && home && s.did["away" + i]; s.did["away" + i] = 1;
      const slip = `the ${many(mine, "note", "notes")} for ${names(mine)}`, hint = `the ${many(mine, "hint", "hints")} for ${nodes(mine)}`;
      return add(null, s, home ? old ? `${n} goes home, and the card there is still old. Nobody can put it right while the hut is closed.` : again ? `Some days later, ${n} is away again. The card in the closed hut is right for the moment, but it can't change by itself.` : s.your ? `${n} goes home. The card stays in the closed hut, so it will be old if the food changes now.` : i === 1 ? `Ben goes home with a cold. The card stays in the closed hut, so it will be old if the food changes now.` : `Later, ${n} is away for a while. The card in the closed hut is right for the moment, but it can't change by itself.`
        : mine.length ? `${s.your ? "" : "Now "}${n} goes home${s.your ? "" : " too"}. ${slip[0].toUpperCase() + slip.slice(1)} ${many(mine, "stays", "stay")} in the closed hut, where nobody can get at ${many(mine, "it", "them")}.` : keep ? `${n} goes home. The elephant's card doesn't hang there, but now one hut less can keep notes.` : `${n} goes home. The elephant's card doesn't hang there, so nothing changes for the elephant.`,
        home ? old ? `${k} goes down while it is stale. Nothing can repair it before it's up again.` : again ? `Node ${k} goes down again. The copy on its disk is the newest for the moment, but no write can reach it now.` : `Node ${k} goes down. Its copy stays on its disk, so it will be stale if a write comes now.`
          : mine.length ? `${k} goes down, together with ${hint}. A hint can't be delivered while the node that keeps it is down.` : keep ? `${k} goes down. It isn't a home node of this key, but now one node less can keep hints.` : `${k} goes down. It isn't a home node of this key, so nothing changes for it.`);
    }
    s.up[i] = true; const due = slipsOf(s, (h, o) => s.up[h] && s.up[o]), wait = home ? slipsOf(s, (h, o) => o === i && !s.up[h] && s.slips[h + "-" + o] > v).map(x => +x[0]) : [], useless = home && slipsOf(s, (h, o) => o === i).length > 0, to = due.map(x => +x[2]), part = due.length < mine.length, call = co(`come_back("${k}")`);
    add([L.add], s,
      home ? !old ? `${n} is back. The card says ${num(v)}, and that is still the newest.` : due.length ? `${n} is back. The card says ${num(v)}, and nothing on it tells ${n} that it is old.` : wait.length ? `${n} is back and trusts the card, but it is old. ${wait.length > 1 ? `The notes for ${n} are still in the closed huts of ${names(wait)}` : `The note for ${n} is still in ${names(wait)}'s closed hut`}.` : `${n} is back. The card says ${num(v)}, and nobody tells ${n} that it is old.`
        : due.length ? `${n} is back and still has the ${many(mine, "note", "notes")} for ${names(mine)}. Now ${part ? `the ${many(due, "one", "ones")} for ${names(to)}` : many(due, "it", "they")} can be passed on.` : mine.length ? `${n} is back with the ${many(mine, "note", "notes")} for ${names(mine)}. But ${names(mine)} ${many(mine, "is", "are")} away, so the ${many(mine, "note has", "notes have")} to wait.` : keep ? `${n} is back, so there is one more hut that can keep a note.` : `${n} is back. The elephant's card doesn't hang here, so nothing changes for the elephant.`,
      home ? !old ? `${call}: ${k} is up again with version ${v}, and that is still the newest.` : due.length ? `${call}: ${k} is up again with version ${v}. Nothing in its own data tells ${k} that it is stale.` : wait.length ? `${call}: ${k} is up again with version ${v}, but the ${many(wait, "hint", "hints")} for it ${many(wait, "is", "are")} on ${nodes(wait)}, which ${many(wait, "is", "are")} down. So ${k} stays stale.` : `${call}: ${k} is up again with version ${v}. ${useless ? "No hint holds anything newer for it" : "There is no hint for it"}, so it stays stale and doesn't know it.`
        : due.length ? `${call}: ${k} is up again and still keeps ${many(mine, "a hint", "hints")} for ${nodes(mine)}. Now ${part ? `the ${many(due, "one", "ones")} for ${nodes(to)}` : many(due, "it", "they")} can be delivered.` : mine.length ? `${call}: ${k} is up again, but ${nodes(mine)} ${many(mine, "is", "are")} down. The ${many(mine, "hint stays", "hints stay")} in ${co("hints")}.` : keep ? `${call}: ${k} is up again and can keep hints.` : `${call}: ${k} is up again. It isn't a home node of this key.`,
      home && old ? once(s, "q2", { q: { e: `${n} comes back. What does the card in ${n}'s hut say now?`, c: `${k} is up again. Which version does it hold at this moment?` }, opts: opt([`Number ${s.v}, the new food`, `Version ${s.v}`], [`Number ${v}, the old food`, `Version ${v}`], ["Nothing, it's empty", "None"]), a: 1, why: { e: `Nobody was in the hut to change the card, and a card doesn't change by itself.`, c: `No write could reach the node while it was down, and a copy doesn't change by itself.` } }) : null);
    for (const d of due) {
      const h = +d[0], o = +d[2], x = s.slips[d], was = s.card[o]; delete s.slips[d]; s.card[o] = Math.max(was, x); s.msgs = []; send(s, "n" + h, "n" + o, `note: ${x}`, `hint: v${x}`, "", .88); if (x < was) s.ev = "late";
      add([L.scan, L.both, L.pop, L.newer].concat(x > was ? [L.keep] : []), s, x > was ? `${P[h]} passes on the note: ${num(x)}. That is higher than ${was}, so ${P[o]} changes the card${x < s.sure ? ", but even this isn't the newest" : x > s.sure ? ", although the vet's try had failed" : " and can give the right answer again"}.` : x === was ? `${P[h]} passes on the note, number ${x}. ${P[o]}'s card already says ${was}, so nothing changes and the note can go.` : `${P[h]} passes on the note, number ${x}, but ${P[o]}'s card already says ${was}. The higher number wins, so a late note does no harm.`,
        x > was ? `<b>Hinted handoff</b>: ${K[h]} delivers ${tup(x)}, and the hint is deleted. That is newer than version ${was}, so ${K[o]} stores it${x < s.sure ? ", but even this isn't the newest" : x > s.sure ? `, although that ${co("put")} returned False` : ""}.` : x === was ? `${K[h]} delivers version ${x}. ${K[o]} has it already, so nothing changes and the hint is gone.` : `${K[h]} delivers version ${x}, but ${K[o]} already has version ${was}. So ${co("late &gt; data[n]")} is False, and a late hint does no harm.`);
    }
  }
  const press = (s, k, add, inp) => k === "put" ? put(s, add, inp) : k === "get" ? get(s, add, inp) : toggle(s, +k[1], add, inp);
  // the demonstration: each choice ends with what it can't do
  const script = ({ slips, r }) => (slips === "yes" ? ["x1", "put", "x1", "x1", "put", "x3", "x1", "get"] : ["x1", "put", "x1", "get"]).concat(r === 1 ? ["x0", "get"] : r === 3 ? ["x2", "get"] : slips === "no" ? ["x2", "put", "x2", "get"] : []);
  const LAST = ({ slips, r }) => r === 1 ? [`Lou did nothing wrong: whoever asks only one can't see that a card is old. The card stays old until a note comes, two cards are compared or the food changes.`, `R = 1 is fast, but it can't detect a stale copy. B stays stale until a hint arrives, a read compares two copies or a new write comes.`]
    : r === 3 ? ["Asking all three finds every old card, but then none of the three may be away.", "R = 3 finds every stale copy, but one home node that is down stops the read."]
      : slips === "no" ? ["Cem's card is still old, and asking Ada and Ben again won't change that. Without notes, a card that nobody compares stays old.", "C is still stale, and reading A and B again won't change that. Without hints, a copy that no read compares stays stale."]
        : ["Twice Ben had an old card, and twice somebody else put it right: first Dia with a note, then Lou with a question. Nobody can notice alone that a card is old.", "B was stale twice: a hint repaired it once, a read the other time. A node can't notice alone that its copy is stale."];
  const outOf = s => [s.out, Object.fromEntries([0, 1, 2].map(i => [K[i], [s.card[i], food(s.card[i])]])), Object.fromEntries(Object.keys(s.slips).map(k => [K[k[0]] + K[k[2]], s.slips[k]])), [0, 1, 2, 3, 4].filter(i => s.up[i]).map(i => K[i])];

  PLAY({
    id: "hld.kvstore",
    name: { e: "The food changed while Ben was away. Who tells Ben?", c: "Hinted handoff and read repair in a key-value store" },
    aim: { e: "Find out how an old copy is put right after somebody was away.", c: "Find out how a stale copy is repaired after a node was down." },
    link: { e: "The huts are the nodes, each card is a copy with a version number. Dia's note is a hint: hinted handoff. When Lou compares cards and corrects the old one, that's read repair.", c: "Each key has copies on N = 3 nodes. A write waits for W acks, a read asks R nodes. Hints and read repair bring a node that was down up to date." },
    story: { e: "Ada, Ben and Cem each keep the elephant's food card. The vet brings a new card while Ben is away.", c: "The key <code>elephant</code> is stored on 3 nodes: A, B and C. B is down while a new version is written." },
    task: { e: "Find out who puts an old card right, and when nobody does.", c: "Find out what repairs a stale copy, and when nothing does." },
    press: { e: "Press a keeper to send them home or to call them back.", c: "Press a node to take it down or to bring it back." },
    watch: { e: "Whose card is old, and who notices it.", c: "Which copy is stale, and which line of the code repairs it." },
    got: { e: "Whoever was away can't know that a card is old. Somebody else has to notice: another hut with a note, or a question that compares two cards. A card that nobody compares stays old until the food changes again.", c: "A node that was down can't know that it is stale. A hint repairs it, or a read that compares two versions and writes back the higher one. A copy that nothing compares stays stale until the next write." },
    quiz: { q: { e: "The owl's food changed while one of its three keepers was away. The notes are lost, and nobody ever asks about the owl. What does this keeper's card say?", c: "A key was written while one of its nodes was down. The hints are gone, and nobody ever reads that key. What does the node hold for it?" },
      opts: [{ e: "The new food, somebody will have noticed", c: "The newest version, it caught up" }, { e: "Still the old food", c: "Still the old version" }, { e: "Nothing, the card was thrown away", c: "Nothing, the copy was deleted" }], a: 1,
      why: { e: "Without a note and without a question, nobody compares the cards. That's why somebody should also compare all the cards from time to time.", c: "Hints and read repair both miss it. That's why such stores also compare whole copies in the background, with Merkle trees." } },
    start: { slips: "yes", r: 2 },
    turn: { inp: { slips: "no", r: 2 }, e: "This time nobody keeps a note for the one who is away. Who finds the old cards now, and which one stays old?", c: "This time there are no hints. Which stale copies does a read repair, and which one does it miss?" },
    inputs: [
      { k: "slips", n: { e: "Other huts keep notes", c: "Hinted handoff" }, t: "pick", opts: [["yes", { e: "Yes", c: "On" }], ["no", { e: "No", c: "Off" }]] },
      { k: "r", n: { e: "Keepers that Lou asks", c: "R: nodes a read asks" }, t: "pick", num: true, opts: [[1, "1"], [2, "2"], [3, "3"]] },
    ],
    restart: true,
    tries: [
      { n: { e: "No notes, but Lou asks all three", c: "No hints, R = 3" }, inp: { slips: "no", r: 3 } },
      { n: { e: "Lou asks only one", c: "R = 1" }, inp: { slips: "no", r: 1 } },
      { n: { e: "Lou asks all three", c: "R = 3" }, inp: { slips: "yes", r: 3 } },
    ],
    random: r => ({ slips: r() < .6 ? "yes" : "no", r: 1 + Math.floor(r() * 3) }),
    hint: { e: "Press a keeper to send them home or to call them back. A new choice here plays the story from the start.", c: "Press a node to take it down or to bring it back. A new setting here plays the story from the start." },
    code: ({ slips, r }) => SRC[slips].replace("R_", r),
    run(inp, add) {
      const s = { card: [1, 1, 1], slips: {}, up: [true, true, true, true, true], v: 1, sure: 1, tried: 0, me: null, hear: null, cls: "", msgs: [], n: 0, out: [], did: {}, your: false, ev: "" };
      add(null, s, "The next three huts along the path keep the elephant's food card: Ada, Ben and Cem. If one of them is away, two others can still say what it eats.", `The key ${co("elephant")} belongs to the next ${co("N = 3")} nodes on the ring, its <b>preference list</b>: A, B and C. If one is down, two others still have a copy.`);
      for (const k of script(inp)) press(s, k, add, inp);
      quiet(s); s.your = true; const [e, c] = LAST(inp); add(null, s, e, c);
      return outOf(s);
    },
    acts: () => [{ k: "put", n: { e: "Vet: new food", c: "put" }, ic: "write" }, { k: "get", n: { e: "Lou asks", c: "get" }, ic: "speak" }],
    act: (s, k, add, inp, { skipped } = {}) => { const t = s.own ? "The steps before were finished first. " : "The example was played to its end first. "; s.your = s.own = true; press(s, k, skipped ? after(add, t) : add, inp); },
    tap: k => ({ act: k }),
    draw(s, { code: C }) {
      const card = v => C ? `v${v}: ${food(v)}` : `${v}: ${food(v)}`, V = s.me === "vet";
      const nodes = [{ k: "key", x: 180, y: 28, pic: "elephant", pw: 44, v: C ? '"elephant"' : "elephant", sub: `newest ${card(s.v)}` }];
      AT.forEach(([x, y], i) => {
        const home = i < 3, up = s.up[i], old = home && s.card[i] < s.v, mine = slipsOf(s, h => h === i), sub = home ? card(s.card[i]) + (old ? C ? ", stale" : " (old)" : "") : !mine.length ? "" : mine.length > 1 ? mine.length + (C ? " hints" : " notes") : C ? `hint for ${K[mine[0][2]]}: v${s.slips[mine[0]]}` : `note for ${P[mine[0][2]]}: ${s.slips[mine[0]]}`;
        nodes.push({ k: "n" + i, x, y, pw: 44, pic: C ? "server" : FACE[i], v: (C ? K[i] : P[i]) + (up ? "" : C ? ": down" : ": away"), sub, cls: !up ? "dim" : old ? "bad" : home ? "ok" : mine.length ? "wait" : "", tap: "x" + i, lbl: `${C ? "Node " + K[i] : P[i]}${up ? "" : C ? ", down" : ", away"}${sub ? ", " + sub : ""}. Press to ${up ? C ? "take it down" : "send them home" : C ? "bring it back" : "call them back"}` });
      });
      if (s.me) nodes.push({ k: "me", x: 180, y: 140, pw: 44, lab: "left", pic: C ? "laptop" : V ? "doctor" : "person", v: C ? V ? "put" : "get" : V ? "vet" : "Lou", sub: s.hear ? card(s.hear) : s.cls === "bad" ? C ? "None" : "not sure" : "", cls: s.cls });
      const ring = ["key", "n0", "n1", "n2", "n3", "n4", "key"], edges = ring.slice(1).map((b, i) => ({ a: ring[i], b, k: "way" + i, bend: i === 1 || i === 4 ? -58 : -12, cls: i < 3 ? "seen" : "" }));
      return [
        { t: "graph", k: "zoo", h: 290, mw: 480, can: C ? "Press a node to take it down" : "Press a keeper to send them home", alt: C ? "The ring with the key and five nodes" : "The path round the zoo with the elephant's house and five huts", nodes, edges, msgs: s.msgs.map(m => ({ k: m.k, a: m.a, b: m.b, v: C ? m.c : m.e, cls: m.cls, stop: m.stop })) },
        { t: "table", k: "all", more: true, cap: C ? "What each node stores" : "What hangs in each hut", cols: C ? ["node", "data", "hints"] : ["Hut", "Card", "Notes"], rows: P.map((p, i) => { const mine = slipsOf(s, h => h === i); return { k: i, cells: [(C ? K[i] : p) + (s.up[i] ? "" : C ? " (down)" : " (away)"), i < 3 ? C ? `(${s.card[i]}, "${food(s.card[i])}")` : card(s.card[i]) : "-", mine.map(k => C ? `${K[k[2]]}: v${s.slips[k]}` : `for ${P[k[2]]}: ${s.slips[k]}`).join(", ") || "-"] }; }) },
      ];
    },
    goals: [
      { n: { e: "Let a note arrive too late: the card it's meant for already has a higher number", c: "Deliver a hint that is older than the copy it is meant for" }, hint: { e: "Dia's hut is closed, with a note for number 3. What makes Ben's card newer than that?", c: "D is down with a hint for version 3. What gives B a newer version than that?" }, how: { e: "The vet brings food number 4 while Ben is in. Then Dia comes back with the note for number 3. 4 is higher, so Ben keeps the new card.", c: "It writes version 4 while B is up. Then D comes back and delivers its hint for version 3. 4 is higher, so B ignores it." }, ok: x => x.s.ev === "late", by: { inp: { slips: "yes", r: 2 }, acts: ["put", "x3"] } },
      { n: { e: "Other huts keep notes. Ada, Ben and Cem are all in, one card is old, and asking two doesn't show it", c: "Hints on, R = 2: A, B and C are all up, one is stale, and a read doesn't notice it" }, hint: { e: "Lou asks the first two on the path. Whose card does Lou never see?", c: "A read with R = 2 asks the first two nodes. Which one does it never see?" }, how: { e: "Cem misses a change, and Eva, who has the note, goes home. Cem's card is old, but Lou only compares Ada's and Ben's.", c: "C misses a write, and E goes down with the hint for it. C is stale, but the read only compares A and B." }, ok: x => x.inp.slips === "yes" && x.inp.r === 2 && x.s.ev === "missed", by: { inp: { slips: "yes", r: 2 }, acts: ["x2", "put", "x4", "x2", "get"] } },
      { n: { e: "Other huts keep notes. Lou asks two or more, they all agree, and they are all wrong", c: "Hints on: read 2 or more nodes that agree on a stale version, after a put that returned True" }, hint: { e: "Lou asks Ada and Ben. What if both of them missed the same change?", c: "The read asks A and B. What if both of them missed the same write?" }, how: { e: "Ada and Ben are both away when the food changes, and the note is shut in too. Both show the same old number, so comparing them shows nothing.", c: "A and B are both down during a write, and the hint can't be delivered. Both return the same old version, so comparing them shows nothing." }, ok: x => x.s.ev === "fooled", by: { inp: { slips: "yes", r: 2 }, acts: ["x0", "x1", "put", "x4", "x0", "x1", "get"] } },
    ],
    think: ["Ask of every copy: <b>how would it find out that it is old?</b> If the answer is \"it wouldn't\", something else has to tell it.", "Why doesn't the node just ask? It holds many thousands of keys and can't know which of them changed. Comparing them all is slow, so keep notes first.", "Give every value a version number. Then news may arrive late, or twice, and nothing breaks.", "One repair is never enough. For each one, look for the case that it misses, and see if another one catches it."],
    life: ["You miss a day at school. A friend keeps the worksheet for you, or you find the gap when you compare your notes with somebody else's.", "Messages for a phone that is switched off wait on a server, and they arrive when the phone is on again.", "Databases such as Cassandra keep hints only for a limited time. If a server was away for longer, a repair job has to compare the copies."],
    map: [["The next three huts along the path", "The key's preference list: <code>home</code>"], ["The number on a card", "The version, first in <code>(version, food)</code>"], ["A keeper is away", "A node that isn't in <code>up</code>"], ["The vet wants two keepers to know the new food", "<code>W = 2</code>"], ["Dia keeps a note for Ben", "A hint: <code>hints[\"D\", \"B\"]</code>"], ["Dia passes the note on", "Hinted handoff, in <code>come_back</code>"], ["How many keepers Lou asks", "<code>R</code>"], ["Lou corrects the old card", "Read repair, in <code>get</code>"]],
    limit: "One number for each card is enough here, because a single vet makes one change after the other. When two people change the same key at the same moment, one number isn't enough: a store that just keeps the higher one loses a change. Here everybody knows at once who is away, but real nodes first have to find out, for example because no answer comes. Many real stores ask several copies at once and use the first answers. In some, the node that keeps a hint may answer a read too, and not every store counts a hint as an ack. They often have a third repair too, which compares whole copies in the background.",
    py: (inp, acts) => `FOOD = ${JSON.stringify(FOOD)}
v, out = 1, []
for k in ${JSON.stringify(script(inp).concat(acts))}:
    if k == "put":
        ok = put((v + 1, FOOD[v % ${FOOD.length}]))
        v += ok
        out.append(ok)
    elif k == "get":
        out.append(get())
    else:
        n = "ABCDE"[int(k[1])]
        if n in up: up.remove(n)
        else: come_back(n)
notes = globals().get("hints", {})
RESULT = [out, data, {h + o: c[0] for (h, o), c in notes.items()}, sorted(up)]`,
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
// ==== hld.idgen ====
// Snowflake IDs as stamps on cheeses from three islands: time, machine and counter each rule out one kind of clash, a wrong clock only spoils the order, and a clock that goes back makes duplicates.
(() => {
  const I = ["A", "B", "C"], V = ["a", "b", "c"], X = [38, 160, 282], ROOM = 15, DAYS = [12, 13, 12];
  const co = t => `<code>${t.replace(/ /g, "\u00a0")}</code>`, b = t => `<b>${t}</b>`, opt = (...L) => L.map(([e, c]) => ({ e, c }));
  const idOf = w => w.d * 16 + w.m * 4 + w.q, two = n => n.toString(2).padStart(2, "0"), bits = w => `${w.d.toString(2)} ${two(w.m)} ${two(w.q)}`, stamp = w => `${w.d}\u00a0${I[w.m]}\u00a0${w.q + 1}`, S = w => b(stamp(w));
  const HEAD = R`class Snowflake:
    def __init__(self, machine, clock):
        self.machine = machine
        self.clock = clock
        self.last, self.seq = -1, 0
`, TAIL = R`        self.last = now
        # packed: time, machine, seq
        return (now << 4
                | self.machine << 2
                | self.seq)`;
  const SRC = {
    stamp: R`${HEAD}
    def next_id(self):
        now = self.clock
        if now == self.last:
            self.seq += 1
            self.seq %= 4  # 2 bits
        else:
            self.seq = 0
${TAIL}`,
    wait: R`${HEAD}
    def next_id(self):
        now = self.clock
        if now < self.last:
            return None  # went back
        if now > self.last:
            self.seq = 0  # a new time
        elif self.seq < 3:
            self.seq += 1  # same time
        else:
            return None  # no bits left
${TAIL}`,
  };
  const LN = Object.fromEntries(Object.keys(SRC).map(k => { const T = SRC[k].split("\n"), f = (t, from = 0) => T.findIndex((l, i) => i >= from && l.includes(t)) + 1; return [k, { now: f("now = self.clock"), same: f("if now == self.last"), up: f("self.seq += 1"), mod: f("self.seq %= 4"), zero: f("self.seq = 0", 5), less: f("if now < self.last"), no: f("return None"), more: f("if now > self.last"), room: f("elif self.seq < 3"), full: f("return None", f("else:", 5)), keep: f("self.last = now"), give: f("return (now") }]; }));
  const machines = L => L === "ABB" ? [0, 1, 1] : [0, 1, 2];
  const once = (s, k, q) => s.your || s.did[k] ? null : (s.did[k] = 1, q);
  const clean = s => { s.now = s.back = s.fresh = null; s.wait = false; s.ev = ""; };

  // an island makes a cheese and stamps it: the generator of the code
  function make(s, i, add, inp) {
    const L = LN[inp.rule], n = `Island ${I[i]}`, d = s.clock[i], last = s.last[i], m = s.m[i], Lt = I[m], o = [0, 1, 2].find(j => j !== i && s.m[j] === m), share = o !== undefined;
    clean(s); s.now = i;
    if (s.made.length >= ROOM) return add(null, s, `The shelf has room for ${ROOM} cheeses, and it is full. Press Again to start from the beginning.`, `This page keeps ${ROOM} IDs at most. Press Again to start from the beginning.`);
    if (inp.rule === "wait" && d < last) {   // the calendar went back: no stamp today
      s.out.push(null); s.wait = s.held[i] = true;
      return add([L.now, L.less, L.no], s, `The calendar says ${d}, but the last stamp is for day ${last}. The island no longer knows which numbers of day ${d} are used, so it makes no cheese until the calendar has caught up.`, `${co(`now = ${d}`)} is less than ${co(`last = ${last}`)}, so ${co("next_id")} returns None. The machine no longer knows which ${co("seq")} values of time ${d} are used, so it has to wait.`,
        once(s, "q4", { q: { e: `The last stamp on island ${I[i]} is for day ${last}, and now the calendar says ${d}. What should the island do?`, c: `last is ${last}, and now the clock says ${d}. What should next_id() do?` }, opts: opt([`Stamp day ${d}, the calendar is right`, `Use time ${d}, the clock is right`], ["Wait until the calendar has caught up", "Wait until the clock has caught up"], ["Take number 4, to be safe", "Take seq 3, to be safe"]), a: 1, why: { e: `The island only knows its last stamp. It can't tell which numbers of day ${d} are used, so every guess could be a stamp that exists.`, c: `The machine only keeps last and seq. It can't tell which seq values of time ${d} are used, so every guess could be a duplicate.` } }));
    }
    if (inp.rule === "wait" && d === last && s.seq[i] === 3) {
      s.out.push(null); s.wait = true;
      return add([L.now, L.less, L.more, L.room, L.full], s, `All four numbers for day ${d} are used on island ${I[i]}. It waits for the next day, because a number used twice would mean a stamp used twice.`, `${co("seq")} is already 3, the highest value that fits into 2 bits. So ${co("next_id")} returns None, and the machine waits for the next time.`);
    }
    const same = d === last, full = same && s.seq[i] === 3, q = same ? (s.seq[i] + 1) % 4 : 0, w = { k: s.made.length, i, d, m, q }, id = idOf(w), twin = s.made.find(x => idOf(x) === id), first = last < 0, earlier = !first && d < last, held = s.held[i];
    const lines = inp.rule === "wait" ? [L.now, L.less, L.more].concat(same ? [L.room, L.up] : [L.zero]) : [L.now, L.same].concat(same ? [L.up, L.mod] : [L.zero]); lines.push(L.keep, L.give, L.give + 1, L.give + 2);
    const alone = !s.made.length, near = s.made.find(x => x.i !== i && x.d === d && x.m !== m && x.q === q), theirs = share && s.made.filter(x => x.i === o), front = s.your && s.made.length && s.made.every(x => idOf(x) > id), end = s.made.every(x => idOf(x) < id);
    s.last[i] = d; s.seq[i] = q; s.held[i] = false; s.round[i] = same && (full || s.round[i]); w.bad = !!twin; if (twin) twin.bad = true; s.made.push(w); s.fresh = w.k; s.out.push(id);
    s.ev = twin ? twin.i !== i ? "letter" : s.round[i] ? "full" : "back" : front ? "front" : "";
    const T = `Time ${d}, machine ${m}, seq ${q}`, it = `the bits ${bits(w)} are the number ${id}`;
    let Q = null;
    if (s.ev === "back") Q = once(s, "q3", { q: { e: `Now the calendar on island ${I[i]} says ${d}. Which stamp comes next?`, c: `Now the clock of machine ${m} says ${d}, and last is ${last}. Which ID comes next?` }, opts: opt([`${last} ${Lt} 2: it goes on from the last stamp`, `(${last}, ${m}, 1): it counts on`], [`${d} ${Lt} 1: a stamp that exists already`, `(${d}, ${m}, 0): an ID that exists already`], [`${d} ${Lt} 3: the next free number`, `(${d}, ${m}, 2): the next free value`]), a: 1, why: { e: "The island looks at the calendar and sees another day than on its last stamp. So it starts at 1 again, as on every new day.", c: "now isn't equal to last, so the else branch sets seq to 0. The code can't see that this time was used before." } });
    else if (s.ev === "letter") Q = once(s, "q5", { q: { e: `${n} makes a cheese on day ${d}, and its letter is ${Lt}, like on island ${I[o]}. What happens?`, c: `b and c both have machine number ${m}. What does ${V[i]}.next_id() do at time ${d}?` }, opts: opt(["The island notices that the stamp exists", "It raises an error, because the ID exists"], ["The number goes up by one", "It takes the next free seq"], ["The same stamp comes a second time", "It returns an ID that exists already"]), a: 2, why: { e: "An island only knows its own stamps. That two islands use one letter shows only when the cheeses stand on one shelf.", c: "Each object only knows its own last and seq. Nothing in the code can see what the other machine has made." } });
    else if (!twin && share && first) Q = once(s, "q6", { q: { e: `Islands B and C have the same letter, ${Lt}. When do they make the same stamp?`, c: `b and c both have machine number ${m}. When do they return the same ID?` }, opts: opt(["Every time, because the letter is the same", "With every call"], ["When day and number are the same too", "When now and seq are equal too"], ["Never, because each one counts for itself", "Never, because each one keeps its own seq"]), a: 1, why: { e: "Two stamps are the same only if all three parts are. With one letter for two islands, only day and number are left to keep them apart.", c: "Two IDs are equal only if all three parts are. With the same machine bits, only now and seq are left to keep them apart." } });
    else if (!twin && !share && first && near) Q = once(s, "q1", { q: { e: `${n} makes its first cheese of day ${d} too, like island ${I[near.i]}. Can the two stamps be the same?`, c: `Machine ${m} also makes its first ID at time ${d}, like machine ${near.m}. Can the two IDs be equal?` }, opts: opt(["No, the letters differ", "No, the machine bits differ"], ["Yes, day and number are the same", "Yes, time and seq are equal"], ["Only if both are made in the same minute", "Only if both run at the same moment"]), a: 0, why: { e: "Two stamps are the same only if all three parts are. The letters never are, because each one belongs to one island.", c: "Two IDs are equal only if all three parts are. The machine bits never are, because each machine has its own number." } });
    else if (!twin && !share && first && !alone) Q = once(s, "q2", { q: { e: `The calendar on island ${I[i]} says ${d}, the one on island A says ${s.clock[0]}. Can a stamp come twice because of that?`, c: `The clock of machine ${m} says ${d}, the one of machine 0 says ${s.clock[0]}. Can that lead to duplicate IDs?` }, opts: opt(["Yes, all calendars must agree", "Yes, all clocks must agree"], ["Yes, if it makes more than one cheese", "Yes, if it makes more than one ID"], ["No, nobody else has its letter", "No, nobody else has its machine number"]), a: 2, why: { e: "A stamp from this island can only clash with another one from this island. So its calendar doesn't have to agree with the others.", c: "An ID from this machine can only clash with another one from this machine. So its clock doesn't have to agree with the others." } });
    add(lines, s,
      s.ev === "back" ? same ? `${n} stamps ${S(w)}, and that stamp exists already, too. The calendar went back, so the numbers of day ${d} come a second time.` : `${n} stamps ${S(w)}, and that stamp exists already. The calendar went back, so a day came twice, and the numbers started at 1 again.`
        : s.ev === "full" ? `${n} stamps ${S(w)}, and that stamp exists already. There are only four numbers for a day, and after 4 comes 1 again.`
          : s.ev === "letter" ? `${n} stamps ${S(w)}, and that stamp exists already, from island ${I[twin.i]}. Both have the letter ${Lt}, so nothing keeps their stamps apart on the same day.`
            : s.ev === "front" ? `${n} stamps ${S(w)}, and the newest cheese goes to the very front of the shelf. The order follows the stamps, not the moment when a cheese was really made.`
              : earlier ? `${n} stamps ${S(w)}. The calendar shows an earlier day than the last stamp, so it was only luck that this stamp is still new.`
                : share ? same ? `${n} stamps ${S(w)}: the same day again, so the number goes up. But island ${I[o]} has the letter ${Lt} too, and may use the same number.` : `${n} stamps ${S(w)}, with the letter ${Lt} that island ${I[o]} has too. It is still a new stamp, because ${theirs.length ? `the ${theirs.some(x => x.d === d) ? "numbers" : "days"} happen to differ` : `island ${I[o]} hasn't made any cheese yet`}.`
                  : same ? held ? `The last stamp was ${b(`${d}\u00a0${Lt}\u00a0${q}`)}, so island ${I[i]} goes on with ${S(w)}. The wait cost it some time, but no stamp comes twice.` : q === 3 ? `${n} stamps ${S(w)}. Only the number keeps it apart from the cheese before, and 4 is the last number that a day has.` : `${n} stamps ${S(w)}. Day and letter are the same as before, so only the number can keep the two cheeses apart.`
                    : !first ? `${n} stamps ${S(w)}: a new day, so the number can start at 1 again.${end ? " The cheese goes to the end of the shelf, because the day stands first on the stamp." : " No cheese of this island has this day yet."}`
                      : alone ? `${n} stamps ${S(w)}: the day from its own calendar, its letter, and 1 for the first cheese of the day. It doesn't have to ask anybody.`
                        : near ? `${n} stamps ${S(w)}. Day and number are the same as on the cheese from island ${I[near.i]}, but the letter isn't, and each letter belongs to one island.`
                          : `${n} stamps ${S(w)}. The calendars don't agree, but the stamp is still new: only this island has the letter ${Lt}.`,
      s.ev === "back" ? same ? `${co("now == last")}, so ${co("seq")} goes up to ${q}. But ${id} was made before the clock went back: a <b>duplicate ID</b> again, and no error.` : `${co(`now = ${d}`)} isn't equal to ${co(`last = ${last}`)}, so ${co("seq")} starts at 0 again. That gives ${id} a second time: a <b>duplicate ID</b>, and no error.`
        : s.ev === "full" ? `${co("seq")} has only 2 bits, so after 3 it starts at 0 again. That gives ${id} a second time at time ${d}: a <b>duplicate ID</b>, and no error.`
          : s.ev === "letter" ? `${T} gives ${id}, and ${co(V[twin.i])} has made that ID already. Each object did its job right, but the machine numbers must be unique.`
            : s.ev === "front" ? `${T}: ${it}, the smallest one so far. The order follows the machines' clocks, not the moments when the IDs were really made.`
              : earlier ? `${co(`now = ${d}`)} is less than ${co(`last = ${last}`)}, and ${co("seq")} starts at 0 again. ${id} happens to be new, but nothing in the code made sure of that.`
                : share ? same ? `${co("now == last")}, so ${co("seq")} goes up to ${q}: ${it}. But ${co(V[o])} has the same machine number, and may reach the same ${co("now")} and ${co("seq")}.` : `${T}: ${it}. ${theirs.length ? `${co(V[o])} has the same machine number, so this ID is only new because ${theirs.some(x => x.d === d) ? "the two seq values happen to" : "their times"} differ.` : `${co(V[o])} has the same machine number, so only ${co("now")} and ${co("seq")} can keep their IDs apart.`}`
                  : same ? held ? `${co("now")} is equal to ${co("last")} again, so ${co("seq")} goes on to ${q}: ${it}. The wait cost some time, but no ID comes twice.` : `${co("now == last")}, so ${co("seq")} goes up to ${q}: ${it}.${q === 3 ? " Now the 2 bits are full." : " Only seq keeps this ID apart from the last one."}`
                    : !first ? `${co(`now = ${d}`)} is a new time, so ${co("seq")} can start at 0 again: ${it}. The time stands in the highest bits, so a later time gives a larger ID.`
                      : alone ? `Time ${d}, machine ${m} and seq ${q}, put side by side: ${it}. No other machine was asked.`
                        : near ? `${T}: ${it}. Time and seq are those of machine ${near.m}, but the two machine bits differ.`
                          : `${T}: ${it}. The clocks don't agree, but the ID is still unique: no other machine has the number ${m}.`, Q);
  }
  function nextDay(s, add) {
    clean(s); s.clock = s.clock.map(d => d + 1);
    const had = s.made.find(w => s.clock[w.i] === w.d && s.last[w.i] < w.d), j = had ? had.i : [0, 1, 2].find(i => s.clock[i] <= s.last[i]), d = s.clock[j], hit = d === s.last[j];
    add(null, s, `The next day: every island turns one page of its calendar. ${j === undefined ? "So each of them can start with number 1 again." : had ? `Island ${I[j]} had a day ${d} once before, but its last stamp doesn't show that.` : hit ? `Island ${I[j]} is back at day ${d}, the day of its last stamp.` : `Island ${I[j]} is still behind the day of its last stamp.`}`,
      `Time goes on, and every ${co("clock")} goes up by 1. ${j === undefined ? `So each machine can start with ${co("seq = 0")} again.` : had ? `${co(V[j])} has made IDs at time ${d} before, but ${co(V[j] + ".last")} is only ${s.last[j]} now.` : `${co(V[j] + ".clock")} is ${d} now, ${hit ? "equal to" : "still less than"} ${co(V[j] + ".last")}.`}`);
  }
  function turnBack(s, i, add) {
    const d = s.clock[i], t = d - 1, last = s.last[i];
    clean(s); s.now = i;
    if (t < 1) return add(null, s, `The calendar on island ${I[i]} shows day 1, its first page. It can't go back any further.`, `${co(V[i] + ".clock")} is 1, the lowest value here. It can't go back any further.`);
    s.clock[i] = t; s.back = i;
    const used = s.made.some(w => w.i === i && w.d === t), o = [0, 1, 2].find(j => j !== i && s.m[j] === s.m[i] && s.made.some(w => w.i === j && w.d === t));
    add(null, s, `${s.your ? `The calendar on island ${I[i]} goes back to day ${t}` : `Somebody on island ${I[i]} is sure that the calendar is a day ahead, and turns it back to day ${t}`}. ${last === t ? "That is the day of its last stamp, so its numbers go on from there." : used ? `But this island has stamped cheeses for day ${t} already.` : last > t ? `Its last stamp is for day ${last}, so the calendar is behind now.` : o !== undefined ? `It has no stamp for that day yet, but island ${I[o]} has, and with the same letter.` : "It has no stamp for that day yet, so this does no harm."}`,
      `${co(V[i] + ".clock")} is set back from ${d} to ${t}${s.your ? "" : ", for example by a time service that corrects it"}. ${last === t ? `${co("last")} is ${t} too, so ${co("seq")} goes on from there.` : used ? `But this machine has made IDs at time ${t} already.` : last > t ? `Now it is less than ${co("last")}, which is ${last}.` : o !== undefined ? `This machine has no ID for that time yet, but ${co(V[o])} has, and with the same machine number.` : "This machine has no ID for that time yet, so this does no harm."}`);
  }
  const press = (s, k, add, inp) => k === "day" ? nextDay(s, add) : k[0] === "b" ? turnBack(s, +k[1], add) : make(s, +k[1], add, inp);
  const script = ({ rule, letters }) => ["i0", "i2", "i1", "i1", "day"].concat(letters === "ABB" ? ["i2"] : rule === "wait" ? ["i1", "b1", "i1", "day", "i1"] : ["i1", "b1", "i1"]);
  const outOf = s => [s.out, s.clock.map((c, i) => [c, s.last[i], s.seq[i]])];

  PLAY({
    id: "hld.idgen",
    name: { e: "Three islands, no phone. Can a stamp come twice?", c: "Snowflake IDs: time, machine and sequence" },
    aim: { e: "See how three islands that never talk can make stamps that are never the same.", c: "See how machines that never talk can make IDs that are never the same." },
    link: { e: "The islands are machines, each stamp is an ID: time, machine and running number side by side. That's a Snowflake ID. The time stands first, so the shelf is roughly in order.", c: "A Snowflake ID puts the time in the highest bits, then the machine number, then seq. So no two machines can clash, and later IDs are usually larger." },
    story: { e: "Three islands make cheese and can't phone each other. All cheeses go to one shelf in town. No two may have the same stamp.", c: "Three machines make IDs and never talk to each other. All IDs end up in one table. No two may be equal." },
    task: { e: "Find out what keeps the stamps apart, and what could make one come twice.", c: "Find out what keeps the IDs apart, and what could make one come twice." },
    press: { e: "Press an island to make a cheese there. Press a calendar to turn it back one day.", c: "Press a machine to make an ID there. Press a clock to set it back by 1." },
    watch: { e: "Which part keeps two stamps apart: the day, the letter or the number?", c: "Which part keeps two IDs apart: the time, the machine or seq?" },
    got: { e: "Day, letter and number together keep the stamps apart, and nobody has to ask anybody. A wrong calendar only spoils the order. It gets dangerous when a calendar goes back, or when two islands share a letter.", c: "Time, machine and seq together keep the IDs apart, and no machine has to ask another. A wrong clock only spoils the order. It gets dangerous when a clock goes back, or when two machines share a number." },
    quiz: { q: { e: "Which of these can make a stamp come twice, or force an island to wait?", c: "Which of these can lead to duplicate IDs, or force a generator to wait?" },
      opts: [{ e: "A calendar that is always one week behind", c: "A clock that is always one minute behind" }, { e: "A calendar that goes back by one day", c: "A clock that is set back by one second" }, { e: "Islands A and B stamp at the same moment", c: "Machines 0 and 1 make an ID at the same moment" }], a: 1,
      why: { e: "Then a day comes a second time, and the island doesn't know which numbers are used. A calendar that is always behind shows every day only once, and A and B have different letters.", c: "Then a time comes again, and the generator doesn't know which seq values are used. A clock that is always behind shows no time twice, and 0 and 1 differ in the machine bits." } },
    start: { rule: "wait", letters: "ABC", days: DAYS },
    turn: { inp: { rule: "stamp", letters: "ABC", days: [20, 18, 18] }, e: "Other calendars, and now no island ever waits. What happens when a calendar goes back?", c: "Other clocks, and now no machine ever waits. What happens when a clock goes back?" },
    inputs: [
      { k: "rule", n: { e: "Calendar went back, or numbers used up", c: "Clock went back, or seq is full" }, t: "pick", opts: [["stamp", { e: "Stamp anyway", c: "Carry on" }], ["wait", { e: "Wait", c: "Wait" }]] },
      { k: "letters", n: { e: "Letters of the three islands", c: "Machine numbers" }, t: "pick", opts: [["ABC", { e: "A, B, C", c: "0, 1, 2" }], ["ABB", { e: "A, B, B", c: "0, 1, 1" }]] },
      { k: "days", n: { e: "Calendars at the start", c: "Clocks at the start" }, t: "list" },
    ],
    restart: true,
    check: ({ days }) => days.length !== 3 || days.some(d => !Number.isInteger(d) || d < 1 || d > 28) ? "Write three whole numbers from 1 to 28, one for each calendar." : "",
    tries: [
      { n: { e: "The islands wait if they must", c: "Wait instead of carrying on" }, inp: { rule: "wait", letters: "ABC", days: DAYS } },
      { n: { e: "Two islands with the letter B", c: "Two machines with number 1" }, inp: { rule: "stamp", letters: "ABB", days: DAYS } },
      { n: { e: "Calendars that are far apart", c: "Clocks that are far apart" }, inp: { rule: "wait", letters: "ABC", days: [3, 28, 15] } },
    ],
    random(r) { const d = () => 5 + Math.floor(r() * 21), x = d(), near = r() < .6; return { rule: r() < .5 ? "stamp" : "wait", letters: r() < .7 ? "ABC" : "ABB", days: near ? [x, x + 1, x] : [x, d(), d()] }; },
    hint: { e: "Press an island to make a cheese, or a calendar to turn it back. A new choice here plays the story from the start.", c: "Press a machine to make an ID, or a clock to set it back. A new setting here plays the story from the start." },
    code: ({ rule, letters, days }) => `${SRC[rule]}\n\n${machines(letters).map((m, i) => `${V[i]} = Snowflake(machine=${m}, clock=${days[i]})`).join("\n")}`,
    run(inp, add) {
      const s = { clock: inp.days.slice(), last: [-1, -1, -1], seq: [0, 0, 0], held: [false, false, false], round: [false, false, false], m: machines(inp.letters), made: [], out: [], now: null, fresh: null, back: null, wait: false, ev: "", did: {}, your: false }, agree = new Set(inp.days).size === 1, two = inp.letters === "ABB";
      add(null, s, `Each cheese gets a day from the island's own calendar, the island's letter, and a number from 1 to 4. ${two ? "By mistake, islands B and C have got the same letter." : `The islands can't ask each other, and ${agree ? "nobody checks that their calendars agree" : "their calendars don't even agree"}.`}`, `Each ID has three parts: the machine's own ${co("clock")}, its ${co("machine")} number (2 bits), and ${co("seq")} (2 bits, so 0 to 3). ${two ? `By mistake, ${co("b")} and ${co("c")} have got the same machine number.` : `The machines never talk to each other, and ${agree ? "nobody checks that their clocks agree" : "their clocks don't even agree"}.`}`);
      for (const k of script(inp)) press(s, k, add, inp);
      const twice = s.made.some(w => w.bad), F = s.made.find(w => w.i && w.d >= s.clock[3 - w.i]), wait = inp.rule === "wait";
      s.your = true; clean(s);
      const [e, c, Q] = two ? twice ? wait ? ["Waiting didn't help, because no calendar went back: two islands have the same letter.", `Waiting didn't help, because no clock went back: ${co("b")} and ${co("c")} have the same machine number.`]
            : ["Every island did its work well, and still a stamp came twice, because two of them have the same letter.", "Every object did its job right, and still an ID came twice, because two of them have the same machine number."]
          : ["No stamp came twice so far, but that was luck: islands B and C have the same letter.", `No ID came twice so far, but that was luck: ${co("b")} and ${co("c")} have the same machine number.`,
            { q: { e: "No stamp came twice so far. Are islands B and C safe from each other?", c: "No ID came twice so far. Are b and c safe from each other?" }, opts: opt(["No, one of them reaches the other's days later", "No, one of them reaches the other's times later"], ["Yes, because their calendars don't agree", "Yes, because their clocks don't agree"], ["Yes, because each one counts for itself", "Yes, because each one keeps its own seq"]), a: 0, why: { e: `Island ${I[F.i]} has the stamp ${stamp(F)}. When island ${I[3 - F.i]} makes its first cheese of day ${F.d}, it gets the same stamp.`, c: `${V[F.i]} has made the ID ${idOf(F)} at time ${F.d}. When ${V[3 - F.i]} makes its first ID at time ${F.d}, it gets the same number.` } }]
        : twice ? ["One calendar went back by one day, and a stamp came twice without anybody noticing. If the island had waited for a day, that wouldn't have happened.", "One clock was set back by 1, and an ID came twice without any error. If the machine had waited for its clock, that wouldn't have happened."]
          : ["Every stamp is different, and no island had to ask another. The letter keeps the islands apart, the number keeps cheeses of one day apart, and waiting helps when a calendar goes back.", "Every ID is unique, and no machine had to ask another. The machine number keeps machines apart, seq keeps IDs of one time apart, and waiting helps when a clock goes back."];
      add(null, s, e, c, Q || null);
      return outOf(s);
    },
    acts: s => [{ k: "day", n: { e: "Next day", c: "Next time" }, ic: "sun", off: Math.max(...s.clock) >= 31 }],
    act: (s, k, add, inp, { skipped } = {}) => { const t = skipped ? "The example was played to its end first. " : ""; s.your = true; press(s, k, (l, x, e, c, q) => add(l, x, t + e, t + c, q), inp); },
    tap: k => ({ act: k }),
    draw(s, { code: C }) {
      const nodes = [], edges = [], w = s.fresh === null ? null : s.made[s.fresh], shelf = s.made.slice().sort((x, y) => idOf(x) - idOf(y) || x.k - y.k);
      I.forEach((n, i) => {
        const own = s.last[i] < 0 ? null : { d: s.last[i], m: s.m[i], q: s.seq[i] }, name = C ? `${V[i]}: machine ${s.m[i]}` : `Island ${n}`, here = s.now === i && s.back === null;
        nodes.push({ k: "c" + i, x: X[i], y: 26, pic: C ? "clock" : "calendar", pw: 40, lab: "right", v: (C ? "time " : "day ") + s.clock[i], cls: s.back === i ? "on" : "", tap: "b" + i, lbl: `${name}, ${C ? "clock" : "calendar"}: ${s.clock[i]}. Press to ${C ? "set it back by 1" : "turn it back one day"}` },
          { k: "n" + i, x: X[i], y: 98, pic: C ? "server" : "island", pw: 50, v: name, sub: own ? C ? `last ${own.d}, seq ${own.q}` : `last: ${stamp(own)}` : C ? "last -1" : "letter " + I[s.m[i]], cls: here ? s.wait ? "wait" : "on" : "", tap: "i" + i, lbl: `${name}. Press to make ${C ? "an ID" : "a cheese"} here` });
        edges.push({ a: "c" + i, b: "n" + i, k: "e" + i, cls: here ? "on" : "" });
      });
      if (w) nodes.push({ k: "w" + w.k, x: X[w.i] + 53, y: 85, pic: C ? "tag" : "cheese", pw: 36, v: C ? String(idOf(w)) : stamp(w), cls: w.bad ? "bad" : "ok" });
      if (s.wait) nodes.push({ k: "hold", x: X[s.now] + 53, y: 85, pic: "hourglass", pw: 36, v: C ? "None" : "waits", cls: "wait" });
      const z = s.made[s.made.length - 1], cell = x => ({ k: "s" + x.k, v: C ? idOf(x) : stamp(x), sub: C ? `${x.d}, ${x.m}, ${x.q}` : undefined, cls: x.bad ? "bad" : w && x.k === w.k ? "on" : "" });
      return [
        { t: "graph", k: "sea", h: 160, mw: 500, can: C ? "Press a machine or a clock" : "Press an island or a calendar", alt: C ? "Three machines, each with its own clock" : "Three islands, each with its own calendar", nodes, edges },
        { t: "cells", k: "shelf", cap: C ? "All IDs in the table, sorted" : "The shelf in town, in the order of the stamps", items: shelf.map(cell), empty: "still empty" },
        { t: "cells", k: "bits", more: true, join: true, cap: z && C ? `The newest ID, ${idOf(z)}, in bits` : C ? "The newest ID, in bits" : "The newest stamp, part by part", empty: "nothing yet", items: z ? C ? [{ k: "d", v: z.d.toString(2), sub: `time ${z.d}` }, { k: "m", v: two(z.m), sub: `machine ${z.m}` }, { k: "q", v: two(z.q), sub: `seq ${z.q}` }] : [{ k: "d", v: z.d, sub: "day" }, { k: "m", v: I[z.m], sub: "letter" }, { k: "q", v: z.q + 1, sub: "number" }] : [] },
      ];
    },
    goals: [
      { n: { e: "Keep three different letters, never turn a calendar back, and still get a stamp twice", c: "Keep three different machine numbers, never set a clock back, and still get a duplicate" }, hint: { e: "How many different numbers does one island have for one day?", c: "How many values can seq have within one time?" }, how: { e: "It makes 5 cheeses on island A on one day. There are only the numbers 1 to 4, so the fifth gets number 1 again.", c: "It makes 5 IDs on machine 0 within one time. seq has only 2 bits, so after 3 it starts at 0 again." }, ok: x => x.inp.letters === "ABC" && x.s.ev === "full", by: { inp: { rule: "stamp", letters: "ABC", days: DAYS }, acts: ["i0", "i0", "i0", "i0", "i0"] } },
      { n: { e: "Make a new cheese that goes to the very front of the shelf, before all older ones", c: "Make a new ID that is smaller than all the IDs before it" }, hint: { e: "The day stands first on the stamp, so it decides the place on the shelf.", c: "The time stands in the highest bits, so it decides which ID is smaller." }, how: { e: "It turns the calendar on island A back to day 11 and makes a cheese. 11 is earlier than every day on the shelf, so the new cheese goes first.", c: "It sets the clock of machine 0 back to 11 and makes an ID. 11 is lower than every time used so far, so this ID is the smallest." }, ok: x => x.s.ev === "front", by: { inp: { rule: "stamp", letters: "ABC", days: DAYS }, acts: ["b0", "b0", "i0"] } },
      { n: { e: "Every island waits when it must, and still a stamp comes twice", c: "Every machine waits when it must, and still an ID comes twice" }, hint: { e: "Waiting helps against a calendar that goes back. Which other part of the stamp can be the same?", c: "Waiting helps against a clock that goes back. Which other part of the ID can be the same?" }, how: { e: "It gives the letter B to two islands. Each one counts on its own, so both make the same stamp for the same day. No calendar went back, so nobody waits.", c: "It gives two machines the number 1. Each one counts on its own, so both make the same ID at the same time. No clock went back, so none waits." }, ok: x => x.inp.rule === "wait" && x.s.ev === "letter", by: { inp: { rule: "wait", letters: "ABB", days: DAYS }, at: 6 } },
    ],
    think: ["Ask of every ID: <b>what exactly makes it different from all others?</b> Each part should rule out one kind of clash: another time, another machine, or the same moment on the same machine.", "Then attack each part. What if the clock goes back? What if two machines get the same number? What if the counter is full?", "Unique IDs don't need clocks that agree. What matters is that a machine never uses a time again once it has moved on.", "Put the time first. Then newer IDs are larger, apart from small clock errors, and they land near the end of a sorted index instead of all over it."],
    life: ["Many till receipts carry the date, the number of the till and a running number. So every till can print receipts without asking the others.", "In some countries a car's number plate starts with letters for the region. Each office can give out numbers without phoning the other offices.", "Two phones can both have a photo with the name IMG_0001. In one shared folder you also need the date, or the name of the phone."],
    map: [["An island", "A machine with its own <code>Snowflake</code> object"], ["The calendar on the wall", "<code>clock</code>, read into <code>now</code>"], ["The letter A, B or C", "<code>machine</code>: 0, 1 or 2"], ["The number 1 to 4", "<code>seq</code>: 0 to 3"], ["The stamp 12 A 1", "One whole number: time, machine and seq side by side"], ["The last stamp on the island", "<code>last</code> and <code>seq</code>"], ["A calendar is turned back", "A clock is corrected backwards"], ["The shelf in town", "A table with a sorted index on the ID"]],
    limit: "Real Snowflake IDs count milliseconds instead of days and have more room: 10 bits for the machine and 12 for the counter, so each machine can make 4,096 IDs in a millisecond. A real generator waits by itself or raises an error, instead of returning <code>None</code>. And a machine that restarts forgets <code>last</code>. If its clock went back in the meantime, it can't notice that, unless it has saved <code>last</code> somewhere.",
    py: (inp, acts) => `m = [a, b, c]
ids = []
for k in ${JSON.stringify(script(inp).concat(acts))}:
    if k == "day":
        for x in m: x.clock += 1
    elif k[0] == "b":
        if m[int(k[1])].clock > 1: m[int(k[1])].clock -= 1
    elif sum(i is not None for i in ids) < ${ROOM}:
        ids.append(m[int(k[1])].next_id())
RESULT = [ids, [[x.clock, x.last, x.seq] for x in m]]`,
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
// ==== hld.chat ====
{
// One conversation as a numbered log: the number shows the order and what is missing, the times on the notes can do neither.
(() => {
  const co = t => `<code>${t}</code>`, q = t => `"${t}"`;
  // who writes, minutes after 16:00 by a watch that is right, what the note says. The last one is only written when the learner asks for it
  const NOTES = [["Ann", 0, "Sell your bike?"], ["Bo", 15, "No, never!"], ["Ann", 30, "Soup tonight?"], ["Bo", 45, "Yes, please!"], ["Bo", 55, "But no onions!"]];
  const CAN = [2, 4];   // the notes the dog can lose: Bo's
  const X = { ann: 72, water: 117, kimAnn: 162, kimBo: 256 };   // where the dog stands: at Ann's, in the stream, at Kim's (coming from Ann, coming from Bo)
  const clock = m => `${16 + Math.floor(m / 60)}:${String((m % 60 + 60) % 60).padStart(2, "0")}`, timeOf = (n, slow) => clock(NOTES[n - 1][1] - (NOTES[n - 1][0] === "Bo" ? slow : 0));
  const said = (s, n) => s.log[n - 1].v, missing = s => s.log.map(x => x.n).filter(n => !s.page.includes(n));
  // what Ann takes for the answer about the bike: the first note of Bo's below her question
  const reply = s => s.page.slice(s.page.indexOf(1) + 1).find(n => s.log[n - 1].who === "Bo") || 0, sold = s => reply(s) === 4;
  const go = (s, x, v, cls) => { s.dog = { x: X[x], v, cls: cls || "" }; }, arrow = (s, a, b, v, stop) => { s.seq.push({ k: s.seq.length, a, b, v, ...(stop ? { stop, cls: "bad" } : {}) }); };

  // a note is written, numbered and copied: Chat.send
  function send(s, n, slow) {
    const [who, , v] = NOTES[n - 1], own = who === "Ann";
    s.log.push({ n, who, v, time: timeOf(n, slow) }); s.now = n; s.hole = 0; s.fresh = []; s.read = false; s.pend = own ? n : 0; arrow(s, own ? 0 : 2, 1, v); go(s, own ? "kimAnn" : "kimBo", "no. " + n);
  }
  // Ann's phone gets it: Phone.receive, one branch for each case
  function place(s, n, byTime) {
    if (byTime) { s.page.push(n); const t = x => s.log[x - 1].time; s.page.sort((a, b) => t(a) < t(b) ? -1 : t(a) > t(b) ? 1 : 0); }
    else if (n === s.last + 1) { s.page.push(n); s.last = n; }
  }
  function sync(s) {
    const from = s.last, L = s.log.filter(x => x.n > from).map(x => x.n); s.asks.push(from); arrow(s, 0, 1, `after ${from}?`); arrow(s, 1, 0, L.length ? L.join(" and ") : "nothing new");
    for (const n of L) place(s, n, false); s.hole = 0; s.pend = 0; s.fresh = L; go(s, "ann", L.length ? L.join(" and ") : "nothing"); return L;
  }

  // note n reaches Ann, or gets lost
  function deliver(s, n, inp, add, lost) {
    const m = s.log[n - 1], own = m.who === "Ann", byTime = inp.order === "time", have = s.page.length;
    if (lost) {
      arrow(s, 1, 0, n + ": lost", .5); go(s, "water", "lost no. " + n, "bad"); s.now = 0; s.gone.push(n);
      return add(null, s, `On the way to Ann the note falls into the stream, and the dog turns back. ${byTime ? "Ann only goes by the times, and times can't show her that a note is missing." : n === 2 ? "It can't tell anybody, so to Ann it looks as if Bo hadn't answered yet." : `Ann's page ends with number ${s.last}, and nothing on it looks wrong.`}`,
        byTime ? `The push to Ann's phone is lost. ${co("page")} still has ${have === 1 ? "1 message" : have + " messages"}, and no time on it can tell her that one is missing.` : `The push is lost: it went to a gateway that Ann's phone had already left. ${co("last")} is still ${s.last}, and her phone sees no error.`);
    }
    arrow(s, 1, 0, "no. " + n); go(s, "ann", "no. " + n); s.now = n;
    if (byTime) {
      place(s, n, true); s.pend = 0;
      const p = s.page.indexOf(n), down = s.page[p + 1], bike = n === 4 && s.page[p - 1] === 1;
      const ask = n === 4 && down ? { q: { e: `${q(m.v)} says ${m.time}, Ann's soup question says 16:30. She goes by the times. Which question will it seem to answer?`, c: `The message has the time ${m.time}, "Soup tonight?" has 16:30. Which question does it stand under after ${co("sort")}?` },
        opts: [{ e: "The one about the soup", c: "Soup tonight?" }, { e: "The one about the bike", c: "Sell your bike?" }, { e: "Neither: it stands above both", c: "Neither: it comes before both" }], a: bike ? 1 : 2,
        why: bike ? { e: `${m.time} is earlier than 16:30, so it goes above the soup question. The next note up there is the one about the bike.`, c: `${m.time} sorts before 16:30, so the message lands between the two questions.` } : { e: `${m.time} is even earlier than 16:00, when Ann asked about the bike. So it goes above both of her questions.`, c: `${m.time} sorts before 16:00, the time of the first question, so both questions come after it.` } } : own && n === 3 && missing(s).length ? { q: { e: "Bo's answer, number 2, got lost. Now Ann puts her soup question on the page and only looks at its time. Does she notice that a note is missing?", c: `Number 2 was lost. Now the phone adds number 3 and only looks at its time. Does it notice that a message is missing?` },
        opts: [{ e: "Yes, the time shows a hole", c: "Yes, there is a gap in the times" }, { e: "No, times don't follow one after the other", c: "No, times have gaps anyway" }, { e: "Yes, Kim tells her", c: "Yes, the server returns an error" }], a: 1, why: { e: "Between two times there can be any gap, so a gap means nothing. Only Kim's numbers go up one by one.", c: "Any gap between two times is normal. Only seq goes up one by one, so only there does a jump mean something." } } : null;
      return add([17, 18, 19, 20], s, bike && down ? `So now "Yes, please!" stands right under "Sell your bike?". Nobody lied and nobody was careless. Two watches just don't agree.` : down ? `It says ${m.time}. That's earlier than ${s.log[down - 1].time}, so Ann puts it above ${q(said(s, down))}.` : n === 1 ? `The dog comes back with Kim's number, but Ann doesn't look at it. Her note says ${m.time}, and that's all she goes by.` : own ? `Her note says ${m.time}. That's the latest time on her page, so it goes to the bottom.${missing(s).length ? " The dog brings Kim's number 3 too, but she doesn't look at it." : ""}` : `It says ${m.time}, the latest time on Ann's page. So she puts it at the bottom.`,
        down ? `${co("sort")} puts ${m.time} before ${s.log[down - 1].time}. That's Bo's clock against Ann's clock, and nobody checks if they agree.` : `${m.time} is the latest time in ${co("page")}, so ${co("sort")} leaves the message at the end.`, ask);
    }
    if (n === s.last + 1) {
      const from = s.last, early = n === 4 && m.time < "16:30", bike = early && m.time > "16:00";
      place(s, n, false); s.pend = 0;
      const ask = early ? { q: { e: `Bo's note says ${m.time}, but Ann asked about the soup at 16:30. Where does ${q(m.v)} go on her page?`, c: `This message has ${co("seq")} 4 and the time ${m.time}. "Soup tonight?" has ${co("seq")} 3 and the time 16:30. Which one comes first?` },
        opts: [{ e: "Below the soup question: 4 comes after 3", c: "The question: 3 comes before 4" }, { e: `Above the soup question: ${m.time} is earlier`, c: `This one: ${m.time} is earlier` }], a: 0, why: { e: "Two watches can disagree. Kim's numbers can't: there's only one Kim, and each note gets the next number.", c: "Two phone clocks can disagree. One counter can't: the server gave out 3 first, then 4." } } : null;
      return add([17, 18, 21, 22, 23], s, n === 1 ? `The dog brings Ann the number. Now she knows that Kim has a copy, and that this note can't get lost any more.` : early ? `Number 4 comes after 3, so it goes under the soup question. ${bike ? `Sorted by time, it would stand right under "Sell your bike?", and Ann would sell it!` : "Sorted by time, it would stand above both questions, and answer neither."}` : own ? `The dog brings her the number. 3 is the next one after 2, so she knows that nothing is missing.` : `The note is number ${n}. Ann's last one was ${from}, so this is exactly the next one, and she adds it at the bottom.`,
        n === 1 ? `Ann's phone gets the confirmation (the ack): the first tick, "sent". It means that the server has the message, not that Bo has it. ${co("last")} is 1.` : early ? `${co("seq")} 4 is ${co("last + 1")}, so it goes to the end. The time ${m.time} plays no part, it's only shown.` : own ? `The confirmation carries ${co("seq")} 3, and ${co("last + 1")} is 3. No gap, so the phone knows that it has everything before it.` : `${co("seq")} ${n} equals ${co("last + 1")}: append it, and ${co("last")} becomes ${n}.`, ask);
    }
    const from = s.last, hole = from + 1, first = !s.asks.length; s.hole = hole; s.pend = 0;
    add([17, 18, 21, 24], s, own ? `Kim never leaves a number out. So when 3 comes right after 1, there must be a number 2 that never reached Ann.` : `It's number ${n}, but Ann's last one was ${from}. Kim never leaves a number out, so ${hole} must have got lost on the way.`,
      `${co("seq")} is ${n}, but ${co("last + 1")} is ${hole}. That's a gap, so the phone doesn't add the message yet.`,
      first ? { q: own ? { e: "Ann's last number was 1. Now the dog brings her the number of her own note: it's 3. What does she know?", c: `Ann's phone has ${co("last")} = 1. The server confirms her own message with ${co("seq")} 3. What does the phone know?` } : { e: `Ann's last number was ${from}. Now a note with number ${n} arrives. What does she know?`, c: `Ann's phone has ${co("last")} = ${from}, and ${co("seq")} ${n} arrives. What does the phone know?` },
        opts: [{ e: "That Kim can't count", c: "That the server made a mistake" }, own ? { e: "Only that Kim has her note", c: "Only that the message is stored" } : { e: "That Bo left out a number", c: "That Bo's phone skipped a number" }, { e: "That a note never reached her", c: "That a message never arrived" }], a: 2, why: { e: "Only Kim gives out numbers, one after the other, without holes. So a jump means that something is missing.", c: "Only the server hands out numbers, and it leaves no holes. So a jump means that a message was stored but never arrived." } } : null);
    const t = s.log[hole - 1].time, ref = s.page.map(x => s.log[x - 1].time).sort().pop(), L = sync(s); s.now = 0;
    add([25, 27, 11, 28, 21, 22, 23], s, `"What came after number ${from}?" is all she has to ask. Kim sends copies of ${L.join(" and ")}, and Ann adds them in that order.`, `${co("sync")} asks for ${co(`chat.after(${from})`)} and gets ${L.join(" and ")}. Each goes through ${co("receive")}, and now each one is exactly the next.`,
      first ? { q: { e: "Ann wants what she's missing, but not the whole pile again. Which question always works, even if a watch is wrong?", c: "Ann's phone wants what it's missing, but not the whole chat again. What can it send that always works, even if a clock is wrong?" },
        opts: [{ e: `"What did Bo write after ${ref}?"`, c: `The latest time on its page: ${ref}` }, { e: `"What came after number ${from}?"`, c: `The last number it has: ${from}` }, { e: `"Can you send me everything?"`, c: "Nothing: it loads the whole chat" }], a: 1,
        why: t > ref ? { e: `Bo's lost note says ${t}, so this time the question about ${ref} would find it. But Ann can't know if his watch is right. And "everything" gets longer every day.`, c: `The lost message has the time ${t}, so this time a search after ${ref} would find it. But no phone knows if another clock is right. And loading everything grows with the chat.` } : { e: `Bo's lost note says ${t}, so the question about ${ref} would miss it. "Everything" works, but it gets longer every day.`, c: `The lost message has the time ${t}, so a search after ${ref} would miss it. Loading everything works, but it grows with the chat.` } } : null);
  }

  // Ann reads her page from top to bottom, and does what it says
  function finish(s, inp, add) {
    const L = missing(s), a = reply(s), late = `Bo's watch is ${inp.slow} minutes slow`; s.now = 0; s.hole = 0; s.pend = 0; s.fresh = []; s.read = true; go(s, "ann", "");
    if (inp.order === "seq") return add(null, s, L.length ? `Ann's page ends with her own question, and it has no hole. So she thinks that Bo hasn't answered yet, and cooks soup for one. She only finds out when a later number comes, or when she asks Kim.` : `Ann reads her page from top to bottom: the bike stays, and there's soup for two.${s.asks.length ? " One note got lost, and Kim's numbers were enough to notice it and to put it in its place." : " Kim's numbers put every note in its place."}`,
      L.length ? `${co("ann.page")} ends at 3, but the server has 4. A gap only shows when a later message arrives. That's why a phone also calls ${co("sync")} each time it connects again.` : `${co("ann.page")} is the same as ${co("chat.log")}: 1 to 4, in order${s.asks.length ? ", although a push was lost" : ""}. One number, ${co("last")}, was all the phone had to remember.`);
    const under = s.page[s.page.indexOf(1) + 1] === 4;
    add(null, s, a === 4 ? (under ? `Ann reads: "Sell your bike?" and right under it "Yes, please!" So she sells Bo's bike! ${L.length ? "His real answer was lost, and nothing on her page shows it." : `${late}, and nothing on her page shows it.`}` : `Ann reads two questions and then "Yes, please!" She takes that for both, and sells Bo's bike! Nothing on her page shows that a note is missing.`)
      : a === 2 ? `Ann reads "Sell your bike?" and under it "No, never!", so the bike stays. ${L.length ? "But a note is missing, and nothing on her page shows it." : `${inp.slow ? `${late}, and this time that did no harm.` : "Bo's watch is right, so the times are good enough."}`}`
      : `There's nothing from Bo below "Sell your bike?", so Ann waits. ${L.includes(2) ? "She has no idea that his answer was lost." : `His answer stands above her question, where she doesn't look: his watch is ${inp.slow} minutes slow.`}`,
      `${co("ann.page")} has ${L.length ? `${s.page.length} of ${s.log.length} messages. Nothing here looks at ${co("seq")}, so nobody notices` : "all messages"}. ${s.page.every(n => s.log[n - 1].who === "Ann") ? "Only her own are there, so all the times come from one clock." : s.page.every((n, i) => !i || s.page[i - 1] < n) ? "The order is right, but only because the clocks were close enough." : `The order is ${s.page.join(", ")}, because Bo's clock is ${inp.slow} minutes behind.`}`);
  }
  const outOf = s => [s.page, s.last, s.asks];

  PLAY({
    id: "hld.chat",
    name: { e: "Bo says yes. But yes to what?", c: "Sequence numbers: order and gaps in one chat" },
    aim: { e: "Find out how one number shows that a note is missing, and in which order they belong.", c: "Find out how one number per message gives the order and shows a gap." },
    link: { e: "Ann and Bo hold the phones, Kim is the server. Her numbers are sequence numbers, her copies the stored chat. First store, then deliver: so a lost note can be sent again.", c: "The server stores a message and gives it the next seq, then pushes it. The phone keeps the last seq it has: after a gap it asks for everything after that." },
    story: { e: "Phones don't work in this valley, so a dog carries Ann's and Bo's notes. Halfway, Kim numbers and copies each one.", c: "Two phones and one server. The server gives every message of a chat the next number, <code>seq</code>, and stores it." },
    task: { e: "Find out how Ann notices that a note got lost, and in which order her notes belong.", c: "Find out how Ann's phone notices a lost message, and how it orders its page." },
    press: { e: "Press one of Bo's notes at Kim's: the dog loses it on the way to Ann, or brings it after all.", c: "Press a message from Bo in <code>chat.log</code>: its push to Ann gets lost, or arrives after all." },
    watch: { e: "What the number on a note can tell Ann, and what the time on it can't.", c: "What <code>seq</code> can tell the phone, and what <code>time</code> can't." },
    got: ({ order }) => order === "time" ? { e: "You can't be sure that two watches agree, and between two times nobody can see a hole. So a page sorted by time can look fine and still say something that Bo never meant.", c: "Clocks differ, and there's no \"next\" time, so nobody can see a hole. A page sorted by <code>time</code> can look fine and still be wrong." } : { e: "Kim gives each note the next number. So the last number Ann has is all she needs: it tells her what comes next, if something is missing, and what to ask for.", c: "The server gives each message the next <code>seq</code>. So the phone only has to remember <code>last</code>: it gives the order, shows a gap, and says where to continue." },
    quiz: { q: { e: "The newest note of all gets lost on its way to you. What shows you that something is missing?", c: "The newest message in a chat is lost on its way to your phone. What shows the phone that it's missing?" },
      opts: [{ e: "The numbers: there's a hole where it should be", c: "The numbers: there's a gap where it should be" }, { e: "The time on the note before it", c: "The time of the message before it" }, { e: "Nothing, until a later note comes or you ask", c: "Nothing, until a later one arrives or it asks" }], a: 2,
      why: { e: "A hole needs a number on both sides. After the newest note there's nothing yet, so it's good to ask now and then: is there anything after my last number?", c: "A gap needs a later number. So a phone asks for everything after its last number each time it connects again, even if nothing looks wrong." } },
    start: { order: "seq", slow: 20, lost: [2] },
    turn: { inp: { order: "time", slow: 30, lost: [2] }, e: "The same notes, but now Ann sorts by the times and doesn't look at Kim's numbers. What goes wrong?", c: "The same messages, but now Ann's phone sorts by time and ignores seq. What goes wrong?" },
    keep: true,
    inputs: [
      { k: "order", n: { e: "Ann sorts her page by", c: "ORDER_BY" }, t: "pick", opts: [["seq", { e: "Kim's numbers", c: "seq" }], ["time", { e: "The times on the notes", c: "time" }]] },
      { k: "slow", n: { e: "Bo's watch", c: "Bo's clock" }, t: "range", min: 0, max: 60, step: 10, fmt: v => v ? v + " min slow" : "is right" },
      { k: "lost", n: { e: "Bo's notes that the dog loses", c: "Pushes to Ann that get lost" }, t: "many", num: true, opts: CAN.map(n => [n, `${n}: ${NOTES[n - 1][2]}`]) },
    ],
    fix(n) { n.lost = CAN.filter(x => n.lost.map(Number).includes(x)); return n; },
    tries: [
      { n: { e: "Both of Bo's notes get lost", c: "Both pushes are lost" }, inp: { order: "seq", slow: 20, lost: [2, 4] } },
      { n: { e: "The very last note gets lost", c: "The last push is lost" }, inp: { order: "seq", slow: 20, lost: [4] } },
    ],
    random(r) {
      const order = r() < .6 ? "seq" : "time", slow = 10 * Math.floor(r() * 7); let lost = CAN.filter(() => r() < .5);
      if (order === "seq" && !lost.length) lost = [r() < .5 ? 4 : 2]; if (order === "time" && !lost.length && slow < 20) lost = [2];
      return { order, slow, lost };
    },
    hint: { e: "Press a note of Bo's at Kim's to lose it. Open <b>Details</b> to see every trip of the dog, from top to bottom.", c: "Press a message from Bo to lose its push. Open <b>Details</b> for the sequence diagram." },
    code: ({ order }) => `ORDER_BY = "${order}"${order === "seq" ? "  # or time" : "  # or seq"}

class Chat:  # the server, one chat
    def __init__(self):
        self.log = []
    def send(self, who, time, text):
        seq = len(self.log) + 1
        self.log.append((seq, time, who, text))
        return self.log[-1]  # = "sent"
    def after(self, seq):
        return self.log[seq:]

class Phone:
    def __init__(self):
        self.page, self.last = [], 0
    def receive(self, message, chat):
        seq, time, who, text = message
        if ORDER_BY == "time":
            self.page.append(message)
            self.page.sort(key=lambda m: m[1])
        elif seq == self.last + 1:
            self.page.append(message)
            self.last = seq
        elif seq > self.last + 1:  # a gap
            self.sync(chat)
    def sync(self, chat):
        for message in chat.after(self.last):
            self.receive(message, chat)`,
    run(inp, add) {
      const s = { log: [], page: [], last: 0, asks: [], gone: [], hole: 0, pend: 0, now: 0, fresh: [], seq: [], dog: null, read: false }, byTime = inp.order === "time", slow = inp.slow;
      go(s, "ann", "");
      add([5, 15], s, byTime ? "The dog stops at Kim's, halfway, and Kim keeps a copy of every note. Ann doesn't care about Kim's numbers. She sorts her page by the times on the notes." : "The dog stops at Kim's, halfway. Kim gives every note the next number and keeps a copy. Only then does the dog run on, because on the way a note can get lost.",
        byTime ? `${co("chat.log")} and ${co("ann.page")} are empty. ${co("ORDER_BY")} is "time", so Ann's phone will sort by what each phone's own clock said.` : `${co("chat.log")} is empty, and ${co("ann.last")} is 0. The server stores a message before anybody is told about it, because every delivery can fail.`);
      send(s, 1, slow);
      add([7, 8, 9], s, "Somebody wants to buy Bo's bike, so Ann asks him first. Kim copies her note as number 1. Bo will get it the same way.", `Ann's phone calls ${co("chat.send")}. The message gets ${co("seq")} 1 and is stored. Only then does the server answer.`);
      deliver(s, 1, inp, add, false);
      send(s, 2, slow);
      add([7, 8, 9], s, `Bo's answer is clear: never! ${slow ? `His watch is ${slow} minutes slow, so the note says ${timeOf(2, slow)}.` : `His watch is right, so the note says ${timeOf(2, slow)}.`} Kim copies it as number 2.`, `Bo's phone sends its own clock time, ${timeOf(2, slow)}${slow ? `, which is ${slow} minutes behind` : ""}. The server only stores it and gives the message ${co("seq")} 2.`);
      deliver(s, 2, inp, add, inp.lost.includes(2));
      send(s, 3, slow);
      add([7, 8, 9], s, "Ann has another question: soup tonight? Kim copies it as number 3, and the dog takes the number back to her.", `Ann sends the next question. It's stored as ${co("seq")} 3, and the confirmation with that number goes back to her phone.`);
      deliver(s, 3, inp, add, false);
      send(s, 4, slow);
      add([7, 8, 9], s, `Bo would love some. ${slow ? `By his slow watch it's ${timeOf(4, slow)}.` : `His note says ${timeOf(4, slow)}.`} Kim copies the note as number 4.`, `Bo's phone sends "Yes, please!" with the time ${timeOf(4, slow)}. It's stored as ${co("seq")} 4.`);
      deliver(s, 4, inp, add, inp.lost.includes(4));
      finish(s, inp, add);
      return outOf(s);
    },
    acts: (s, { inp }) => [
      { k: "bo", n: { e: "Bo writes again", c: "Bo sends more" }, ic: "write", off: s.log.length > 4 },
      { k: "ask", n: { e: "Ann asks Kim", c: "ann.sync(chat)" }, ic: "sync", off: inp.order === "time" },
    ],
    act(s, k, add, inp) {
      if (k === "ask") {
        const from = s.last; s.now = 0; s.read = false; const L = sync(s);
        return add(L.length ? [27, 11, 28, 21, 22, 23] : [27, 11], s, L.length ? `"What came after number ${from}?" Kim sends number ${L[0]}. Ann's page had looked fine: without asking she wouldn't have known that one was missing.` : `"What came after number ${from}?" Nothing. It's a short question, and now Ann knows for sure that her page is complete.`,
          L.length ? `${co(`chat.after(${from})`)} returns ${L[0]}. The phone couldn't see that it was missing. That's why it asks each time it connects again.` : `${co(`chat.after(${from})`)} is empty: the phone has everything. The question is one small request, so a phone can send it on every connect.`);
      }
      const gap = inp.order === "seq" && missing(s).length; send(s, 5, inp.slow);
      add([7, 8, 9], s, `Bo has forgotten something: he can't eat onions. Kim copies the note as number 5.${gap ? " Number 4 still hasn't reached Ann." : ""}`, `Bo sends "But no onions!". It's stored as ${co("seq")} 5${gap ? `, while ${co("ann.last")} is still 3` : ""}.`);
      deliver(s, 5, inp, add, false);
    },
    tap(k, s, inp) { const n = +k.slice(1); inp.lost = CAN.filter(x => x === n ? !inp.lost.includes(x) : inp.lost.includes(x)); return { inp }; },
    draw(s, { inp, code }) {
      const D = s.dog, byTime = inp.order === "time", sub = m => `${m.n} · ${m.who} ${m.time}`, lost = n => inp.lost.includes(n), at = (...x) => x.some(k => D.x === X[k]);
      // who only goes by the times doesn't write Kim's numbers down. In the code they are in each message, unused
      const mine = s.page.map(n => { const m = s.log[n - 1]; return { k: "a" + n, v: m.v, sub: byTime && !code ? `${m.who} ${m.time}` : sub(m), cls: n === s.now || s.fresh.includes(n) ? "on" : s.read && inp.order === "time" && n === 4 && sold(s) ? "bad" : "" }; });
      if (s.hole) mine.push({ k: "hole", v: "?", sub: `${s.hole} is missing`, cls: "bad" }, { k: "a" + s.now, v: said(s, s.now), ...(code ? { sub: s.now + " · not added yet", cls: "wait" } : { sub: sub(s.log[s.now - 1]), cls: "on" }) });
      if (s.pend) mine.push({ k: "a" + s.pend, v: said(s, s.pend), sub: code ? "no seq yet" : byTime ? "on its way" : "no number yet", cls: "wait" });
      return [
        { t: "graph", k: "way", h: 88, mw: 480, alt: code ? "Ann's phone, the server and Bo's phone, with the message that is on its way" : "Ann, Kim and Bo along the path, and the dog with a note", edges: [{ a: "ann", b: "kim", k: "w1", v: at("water") ? undefined : code ? "push" : "stream" }, { a: "kim", b: "bo", k: "w2" }],
          nodes: [{ k: "ann", x: 26, y: 30, pic: code ? "phone" : "woman", pw: 44, v: code ? "ann" : "Ann", cls: at("ann") && D.v ? "on" : "" }, { k: "kim", x: 208, y: 30, pic: code ? "server" : "person", pw: 44, v: code ? "chat" : "Kim", cls: at("kimAnn", "kimBo") ? "on" : "" }, { k: "bo", x: 334, y: 30, pic: code ? "phone" : "man", pw: 44, v: code ? "bo" : "Bo" },
            { k: "dog", x: D.x, y: 30, pic: code ? "letter" : "dog", pw: 36, v: code ? D.v.replace("no. ", "seq ") || "message" : D.v || "dog", cls: D.cls }] },
        { t: "buckets", k: "two", can: code ? "Press a message from Bo to lose its push" : "Press a note of Bo's to lose it", cols: [
          { n: code ? "chat.log" : "Kim's copies", empty: code ? "[]" : "nothing yet", items: s.log.map(m => ({ k: "k" + m.n, v: m.v, sub: sub(m) + (!lost(m.n) ? "" : s.gone.includes(m.n) ? ", lost" : ", gets lost"), cls: m.n === s.now && !s.page.includes(m.n) ? "on" : lost(m.n) ? "wait" : "", ...(CAN.includes(m.n) ? { tap: "n" + m.n, lbl: `Number ${m.n}, ${m.v} ${lost(m.n) ? "The dog loses it. Press to let it arrive" : "It arrives. Press to lose it on the way"}` } : {}) })) },
          { n: code ? "ann.page" : "Ann's page", empty: code ? "[]" : "nothing yet", items: mine }] },
        { t: "vars", k: "know", more: true, items: inp.order === "time" ? [[code ? "ORDER_BY" : "Ann looks at", code ? "time" : "the times"]] : [[code ? "ann.last" : "Ann's last number", s.last], [code ? "calls of sync" : "Questions to Kim", s.asks.length]] },
        { t: "seq", k: "trips", more: true, rh: 27, cap: code ? "Every message, from top to bottom" : "Every trip of the dog, from top to bottom", who: code ? ["ann", "chat", "bo"] : ["Ann", "Kim", "Bo"], msgs: s.seq.map(m => ({ ...m, v: code ? m.v.replace("no. ", "seq ").replace(/^after (\d+)\?$/, "after($1)") : m.v })) },
      ];
    },
    goals: [
      { n: { e: "Lose a note that Ann doesn't miss. Then let her find out, without pressing \"Ann asks Kim\"", c: "Lose a push that leaves no gap. Then get the message back without calling sync yourself" }, hint: { e: "The last note leaves no hole when it's lost. What makes the hole visible later?", c: "The last push leaves no gap when it's lost. What makes the gap visible later?" }, how: { e: "The dog loses number 4, the last one. Then Bo writes again. Number 5 comes right after 3, so Ann sees the hole and asks for the rest.", c: "The push of seq 4 is lost. Then Bo sends seq 5. It doesn't equal last + 1, so the phone sees the gap and calls sync." }, ok: x => x.end && x.inp.order === "seq" && x.inp.lost.includes(4) && x.acts.length > 0 && !x.acts.includes("ask") && !missing(x.s).length, by: { inp: { order: "seq", slow: 20, lost: [4] }, acts: ["bo"] } },
      { n: { e: "Lose no note at all, and still get Bo's bike sold", c: "Lose no push at all, and still make \"Yes, please!\" answer \"Sell your bike?\"" }, hint: { e: "Bo's watch is slow. Which way of sorting puts his \"yes\" in the wrong place?", c: "Bo's clock is slow. Which way of sorting puts his \"yes\" in the wrong place?" }, how: { e: "Ann sorts by the times, and Bo's watch is 20 minutes slow. So \"Yes, please!\" lands right under the question about the bike.", c: "The page is sorted by time, and Bo's clock is 20 minutes behind. So \"Yes, please!\" lands right after the question about the bike." }, ok: x => x.end && !x.inp.lost.length && sold(x.s), by: { inp: { order: "time", slow: 20, lost: [] } } },
      { n: { e: "Now Bo's watch is right. Get his bike sold all the same", c: "Bo's clock is right. Make \"Yes, please!\" answer \"Sell your bike?\" all the same" }, hint: { e: "With a right watch the order is right. What could still be missing on the page?", c: "With a right clock the order is right. What could still be missing on the page?" }, how: { e: "Ann goes by the times, and \"No, never!\" gets lost. Times show no hole, so \"Yes, please!\" looks like the answer to both of her questions.", c: "The page is sorted by time, and \"No, never!\" is lost. Times show no gap, so \"Yes, please!\" seems to answer both questions." }, ok: x => x.end && !x.inp.slow && sold(x.s), by: { inp: { order: "time", slow: 0, lost: [2] } } },
    ],
    think: ["For everything that travels, ask: <b>how would the receiver know that a piece is missing?</b> Numbers without holes can show it. Times can't, and IDs that only get bigger can't either.", "Let one place give out the numbers. Two clocks can disagree, one counter can't.", "Keep it first, then say \"I have it\". After that, everything that gets lost on the way can be sent again.", "Whoever comes back after a while needs only one question: \"What came after my last number?\" And a number that's already there shows that a piece came twice."],
    life: ["The pages of a printout: if page 4 lies right behind page 2, you go back and look for page 3.", "You see episode 7 of a series, and the last one you watched was 5. You know at once that you skipped one.", "Put the party photos of two cameras in order of time. If one clock is wrong, the cake is eaten before the candles are lit."],
    map: [["Kim's pile of copies", "The stored messages of one chat, <code>chat.log</code>"], ["The number Kim gives a note", "The sequence number <code>seq</code>"], ["The dog brings the number back", "The confirmation: \"sent\", the first tick"], ["The dog on its way to Ann", "A push over the WebSocket"], ["A note falls into the stream", "A lost push, for example because the connection just broke"], ["The last number on Ann's page", "<code>ann.last</code>"], ["\"What came after number 1?\"", "<code>chat.after(1)</code>, called by <code>sync</code>"], ["The time by Bo's watch", "<code>time</code>, from the clock of a phone"]],
    limit: "Real clocks are mostly off by much less, but real answers also come much faster. As long as nothing gets lost, Ann could also go by the order in which the notes arrive. But a note that's sent again comes late, and in a group messages can overtake each other. A WebSocket that works doesn't lose single messages: they get lost when it breaks, or when the server sends to a gateway that the phone has left. Ann's own notes always arrive here. In a real app they can get lost too, so the phone sends them again with the same ID, and the server keeps only one.",
    pre: "import json",
    py: ({ order, slow, lost }, acts) => `chat, ann, asks = Chat(), Phone(), []
plain = Phone.sync
def counted(self, chat):
    asks.append(self.last)
    plain(self, chat)
Phone.sync = counted
def note(n, who, time, text):
    message = chat.send(who, time, text)
    if n not in ${JSON.stringify(lost)}: ann.receive(message, chat)
NOTES = json.loads('''${JSON.stringify(NOTES.map((x, i) => [i + 1, x[0], timeOf(i + 1, slow), x[2]]))}''')
for x in NOTES[:4]: note(*x)
for k in ${JSON.stringify(acts)}:
    if k == "ask": ann.sync(chat)
    else: note(*NOTES[4])
RESULT = [[m[0] for m in ann.page], ann.last, asks]`,
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
}
// ==== hld.feed ====
// Fan-out on write, on read, and the mix: who does the work of bringing a post to its readers, and why one star's copies make everybody else's late.
(() => {
  const KIDS = ["ana", "ben", "dia", "zoe"], NAME = { ana: "Ana", ben: "Ben", dia: "Dia", zoe: "Zoe" }, FANS = { ana: 2, ben: 3, dia: 5, zoe: 40 }, X = { ana: 34, ben: 118, dia: 202, zoe: 306 }, HER = { ana: "her", ben: "his", dia: "her", zoe: "her" };
  const co = t => `<code>${t}</code>`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], own = L => and(L.map(a => NAME[a] + "'s")), many = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const clock = t => `${(15 + Math.floor(t / 60)) % 24}:${String(t % 60).padStart(2, "0")}`, left = s => s.bag.reduce((n, g) => n + g.left, 0), set = L => L.length ? `{${L.map(a => `"${a}"`).join(", ")}}` : "set()", by = (s, id) => s.posts[id - 1];
  const inOrder = L => KIDS.filter(a => L.includes(a)), others = L => KIDS.filter(a => !L.includes(a));

  const newDay = (s, day, pull, name) => Object.assign(s, { day, name, pull, t: 0, last: {}, posts: [], gate: { ana: [], ben: [], dia: [], zoe: [] }, box: [], bag: [], copies: 0, look: null, seen: [], on: [], msgs: [], take: false });
  // Max brings one copy a minute, from the front of the bag. Cy is the first on every list. Returns whose comics reached Cy
  function work(s, minutes) {
    const got = []; let n = minutes, done = 0; s.t += minutes;
    while (n > 0 && s.bag.length) { const g = s.bag[0], k = Math.min(n, g.left); if (g.left === FANS[by(s, g.id)]) { s.box.push(g.id); got.push(by(s, g.id)); } g.left -= k; n -= k; done += k; if (!g.left) s.bag.shift(); }
    return { got, done, lines: done ? [10, 11, 12] : [10] };
  }
  // somebody draws a comic: onto their own gate, or as copies into the bag. Returns how many copies are in front of it
  function post(s, a) {
    const ahead = left(s), id = s.posts.push(a), pulled = s.pull.includes(a); s.gate[a].push(id); s.on.push(a); s.last[a] = { id, pulled, t: s.t, from: s.t + ahead, to: s.t + ahead + FANS[a] };
    if (!pulled) { s.bag.push({ id, left: FANS[a] }); s.copies += FANS[a]; s.msgs.push({ k: "p" + s.n++, a, b: "max", v: String(FANS[a]), stop: .5 }); }
    return { ahead, id, pulled, lines: pulled ? [4, 5] : [4, 5, 6, 7] };
  }
  // Cy looks: one stop at the letterbox, and one at every gate where comics hang
  function read(s) {
    const found = [...s.box, ...KIDS.filter(a => s.pull.includes(a)).flatMap(a => s.gate[a])].sort((a, b) => b - a), fresh = found.filter(id => !s.seen.includes(id));
    s.seen = found; s.look = { stops: 1 + s.pull.length, found, fresh, missing: inOrder(s.posts.filter((a, i) => !found.includes(i + 1))), t: s.t, all: s.posts.length }; s.reads.push([found, s.look.stops]); return s.look;
  }
  const still = s => { s.on = []; s.msgs = []; s.take = false; };

  // one afternoon: Zoe draws, then Ana, then Ben and Dia, and at 15:20 Cy looks for something new
  function afternoon(s, add, first) {
    const P = s.pull; let w, r;
    still(s); r = post(s, "zoe");
    add(r.lines, s, r.pulled ? `At 15:00 Zoe hangs a new comic on her gate, and that's all. It makes no difference if she has 40 fans or 4,000: Max has nothing to carry.` : `At 15:00 Zoe has a new comic. 40 fans want it, so 40 copies go into Max's bag. He brings the copies out in the order in which he got them.`,
      r.pulled ? `${co('post("zoe", 1)')} is one write, to her own timeline. She's in ${co("PULL")}, so there's no loop over her 40 followers.` : `${co('post("zoe", 1)')} puts 40 writes on the queue: one for each follower. The worker takes them from the front.`,
      r.pulled && first ? { q: { e: "Zoe's new comics hang on her gate now, so Max has nothing to carry for her. Who has more to do instead?", c: `Zoe is in ${co("PULL")}, so ${co("post")} no longer writes into the feeds. What has more to do instead?` }, opts: [{ e: "Nobody: all that work is saved", c: "Nothing: all that work is saved" }, { e: "Her fans: one more stop at every look", c: "read: one more list, every time" }, { e: "Zoe: now she has 40 visitors to serve", c: "work: it writes her posts a bit later" }], a: 1, why: { e: "The comic no longer comes to them. So every fan makes one more stop, and makes it each time they look.", c: "The post still has to get into the feed. Now that happens when a follower reads, and again at every read." } } : null);
    still(s); w = work(s, 5); r = post(s, "ana");
    add([...w.lines, ...r.lines], s, r.pulled ? `At 15:05 Ana hangs her comic on her own gate. She has only 2 fans${r.ahead ? ", but with Max they would have to wait behind Zoe's pile" : ": Max would have been done in two minutes"}.` : r.ahead ? `At 15:05 Ana draws one. She has only 2 fans, but her copies go to the back of the bag, behind ${r.ahead} of Zoe's. So it takes ${r.ahead + 2} minutes until both have theirs.` : `At 15:05 Ana draws one. Her 2 copies go into an empty bag, so two minutes later both of her fans have it.`,
      r.pulled ? `Ana's post goes only to her own timeline. A push would have been 2 writes${r.ahead ? `, but behind ${r.ahead} others` : ""}.` : r.ahead ? `Ana's 2 writes go to the end of the queue, behind ${r.ahead} of Zoe's. One queue serves everybody, so a small account waits for a big one.` : `Ana's 2 writes find an empty queue. The worker needs 2 ticks for them.`,
      !r.pulled && r.ahead ? { q: { e: "Five minutes later Ana draws a comic too. She has only 2 fans. When will both of them have it?", c: "Ana posts 5 ticks later. She has 2 followers, and the worker does one write per tick. When do both have her post?" }, opts: [{ e: "In 2 minutes: it's only 2 copies", c: "After 2 ticks: it's only 2 writes" }, { e: "In 4 minutes: Max takes turns", c: "After 4 ticks: the worker takes turns" }, { e: `In ${r.ahead + 2} minutes: first the rest of Zoe's`, c: `After ${r.ahead + 2} ticks: first the rest of Zoe's` }], a: 2, why: { e: "The bag is one long queue. What went in first comes out first, no matter whose it is.", c: "The queue is first in, first out, no matter whose writes they are." } } : null);
    still(s); w = work(s, 5); const b = post(s, "ben"), d = post(s, "dia"), g = [b, d].filter(x => x.pulled).length;
    add([...w.lines, ...b.lines, ...d.lines], s, g === 2 ? `At 15:10 Ben and Dia hang their comics on their own gates${P.length > 2 ? " as well" : ""}. Max doesn't have to carry them.` : g ? `At 15:10 Ben and Dia draw too. ${b.pulled ? "Ben hangs his" : "Dia hangs her"} comic on the gate, and ${b.pulled ? "Dia's 5" : "Ben's 3"} copies go into the bag${b.ahead ? ", behind Zoe's" : ""}.` : b.ahead ? "At 15:10 Ben and Dia draw too: only 3 and 5 copies, but they have to wait behind Zoe's as well." : "At 15:10 Ben and Dia draw too: 3 and 5 copies. That's only 8 minutes for Max, so nobody waits for long.",
      g === 2 ? `Two more posts, two more writes: each only goes to the author's own timeline.` : g ? `${b.pulled ? "Ben" : "Dia"} is in ${co("PULL")}, ${b.pulled ? "Dia" : "Ben"} isn't: ${b.pulled ? 5 : 3} more writes go on the queue${b.ahead ? ", behind Zoe's" : ""}.` : b.ahead ? `8 more writes go on the queue. It now has ${left(s)}, and most of them are still Zoe's.` : "8 more writes go on the queue. The worker needs 8 ticks for them.");
    still(s); w = work(s, 10); const L = read(s), B = inOrder(s.box.map(id => by(s, id))), pushed = others(P); s.on = ["box", "cy"]; const M = L.missing;
    if (P.length) s.look = null;   // the gates come next
    add([...w.lines, 15, ...(P.length ? [] : [16, 17, 20])], s, `At 15:20 Cy looks into the letterbox. ${!pushed.length ? "It's empty: today nobody uses it." : M.length ? `${P.length ? "That's the first stop" : "One stop, that's quick"}. But ${B.length ? `only ${own(B)} comic is there: ` : "there's nothing in it yet: "}${M.length > 2 ? "the other three are" : `${own(M)} ${M.length > 1 ? "are" : "is"}`} still in Max's bag.` : `${own(B)} ${B.length > 2 ? "comics are all" : B.length > 1 ? "comics are both" : "comic is"} there. That was one stop.`}`,
      !pushed.length ? `${co('read("cy")')} starts with ${co('feeds["cy"]')}. It's empty, because every author is in ${co("PULL")}.` : M.length ? `${co('read("cy")')} ${P.length ? "starts with one lookup" : "is one lookup, so it's fast"}. But ${co('feeds["cy"]')} is only ${co(`[${s.box.join(", ")}]`)}: ${many(left(s), "write")} are still in the queue.` : `${co('read("cy")')} starts with one lookup: ${co('feeds["cy"]')} already has ${own(B)} ${B.length > 1 ? "posts" : "post"}.`,
      !P.length && M.length > 2 ? { q: { e: "All four have drawn a comic today. At 15:20 Cy looks into the letterbox. What is in there?", c: "All four have posted. At tick 20 cy reads the feed. What does it hold?" }, opts: [{ e: "All four comics", c: "All four posts" }, { e: "Only Zoe's comic", c: "Only Zoe's post" }, { e: "The three from the children with few fans", c: "The three from authors with few followers" }], a: 1, why: { e: "Zoe drew first, so her copies were first in the bag. After 20 minutes Max is still busy with them.", c: "Zoe posted first, so her writes were first in the queue. After 20 ticks the worker is still busy with them." } } : null);
    if (P.length) {
      s.look = L; s.take = true; s.on = ["cy", ...P]; s.n++;
      add([16, 17, 18, 20], s, `Then Cy passes ${P.length === 1 ? own(P) + " gate and reads the comic" : P.length + " gates and reads the comics"} there. That's ${L.stops} stops in all, and ${M.length ? `${own(M)} ${M.length > 1 ? "comics are" : "comic is"} still missing` : "nothing is missing"}.`,
        `For everyone in ${co("PULL")}, ${co("read")} fetches one more list. It merges ${many(L.stops, "list")}, newest first: ${co(`[${L.found.join(", ")}]`)}.${M.length ? ` ${and(M.map(a => NAME[a]))} ${M.length > 1 ? "are" : "is"} missing.` : ""}`);
    }
  }
  // what this choice costs, and what to try next
  function sumUp(s, add, second) {
    const P = s.pull, z = P.includes("zoe"), O = P.filter(a => a !== "zoe"), n = s.copies, L = s.look, M = L.missing; still(s);
    const e = z && !O.length ? `${second ? "On Tuesday Max" : "Max"} had 10 copies to carry, not 50. The price: Cy makes 2 stops each time, new comic or not. So a comic for very many fans stays on the gate, and one for few fans goes into the letterboxes.`
      : !P.length ? "Cy has the shortest round there is: one stop. But three comics are stuck behind Zoe's 40 copies. If hers hung on the gate, nobody would have to wait for them."
      : P.length === 4 ? "Max has nothing to carry. But Cy looks into an empty letterbox and passes 4 gates, each time, new comic or not. For the children with few fans, Max would be quick."
      : z ? `Max had ${n} copies to carry, and Cy makes ${L.stops} stops each time. With Max, ${own(O)} ${O.length > 1 ? "comics" : "comic"} would be only ${O.reduce((k, a) => k + FANS[a], 0)} more copies, and Cy would save ${O.length > 1 ? "two stops" : "a stop"}.`
      : M.length ? `${own(O)} ${O.length > 1 ? "comics are" : "comic is"} out of the bag now, but Zoe's pile is still in it. So ${own(M)} fans still have to wait.`
      : "Cy has everything, but it's the wrong way round: Max rides 40 minutes for Zoe alone, and Cy makes 4 stops each time.";
    const c = z && !O.length ? `${n} writes into feeds instead of 50, and 2 lists for each read. The price of the mix: ${co("read")} fetches Zoe's timeline each time, even when it has nothing new.`
      : !P.length ? `Reading is as cheap as it gets: 1 list. But the posts of everybody else wait behind Zoe's 40 writes. What if her posts were pulled?`
      : P.length === 4 ? `No writes into feeds at all, but every read fetches 4 timelines and an empty feed. Someone who follows 300 authors would need 300 timelines, every time.`
      : z ? `${n} writes into feeds, and ${L.stops} lists for each read. ${and(O.map(a => NAME[a]))} ${O.length > 1 ? "have" : "has"} few followers: a push would be cheap, and save ${O.length > 1 ? "two lists" : "a list"} at every read.`
      : M.length ? `${and(O.map(a => NAME[a]))} ${O.length > 1 ? "are" : "is"} pulled, but Zoe's 40 writes still go through the queue that everybody else uses.`
      : `Everything arrives, but the choice is the wrong way round: 40 writes for each post of Zoe's, and 4 lists for each read.`;
    add(null, s, e, c, P.length ? { q: { e: "The next day nobody draws anything new. Cy doesn't know that and goes to look. How many stops is that?", c: `Cy opens the app again, and there's no new post. How many lists does ${co('read("cy")')} fetch?` }, opts: [{ e: "None: there's nothing new", c: "None: nothing is new" }, { e: "1: only the letterbox", c: "1: only the feed" }, { e: `${L.stops}: the letterbox and ${P.length > 2 ? `all ${P.length} gates` : P.length > 1 ? "both gates" : own(P) + " gate"}`, c: `${L.stops}: the feed and ${P.length > 1 ? P.length + " timelines" : own(P) + " timeline"}` }], a: 2, why: { e: "Cy can't know that a gate has nothing new before passing it. So gates are for the few who have very many fans, not for everybody.", c: `${co("read")} can't know that a list has nothing new before it has fetched it. So pull is for the few authors with very many followers, not for everybody.` } } : null);
  }
  const outOf = s => [s.reads, left(s), s.copies];

  PLAY({
    id: "hld.feed",
    name: { e: "Into every letterbox, or on your own gate?", c: "Fan-out on write, on read, and a mix of both" },
    aim: { e: "Find out when to bring news to every fan, and when the fans should fetch it.", c: "Find out when to push a post into every feed, and when to pull it on reading." },
    link: { e: "The comics are posts, the letterboxes are the feeds. Bringing a copy to every fan is push (fan-out on write). Looking at a child's gate is pull (fan-out on read).", c: "Push does the work once per follower when somebody posts. Pull does it again at every read. Real feeds mix both: push for most authors, pull for the stars." },
    story: { e: "Four children draw comics, and Cy is a fan of all four. Max has a bike and brings one copy a minute to a letterbox.", c: "A new post is written into every follower's feed (push), or it's fetched when a follower reads (pull)." },
    task: { e: "Find out who has the work for each comic: Max, or the fans who come and look.", c: "Find out where the work for each post is done: in post, or in every read." },
    press: { e: "Press a child: their comics hang on their own gate, or go into the letterboxes again.", c: "Press an author to put them into <code>PULL</code>, or to take them out again." },
    watch: { e: "Who has the work: Max after somebody draws, or Cy at every look.", c: "Where the work is done: once after <code>post</code>, or again in every <code>read</code>." },
    got: { e: "Somebody has to do the work: Max brings a copy to every fan, or every fan makes one more stop at each look. Few fans: Max is quick. Very many: everybody else waits behind their copies, so that comic stays on the gate.", c: "Push costs one write per follower, pull costs one more list per read. Few followers: push is cheap. Very many: everybody else's posts wait behind those writes, so that author is pulled." },
    quiz: { q: { e: "You like the comics of 302 people. The 300 with few fans use the letterboxes, the 2 stars use their gates. How many stops do you make for one look?", c: "You follow 300 small accounts, which are pushed, and 2 stars, which are pulled. How many lists does one read of your feed fetch?" },
      opts: ["1", "3", "302"], a: 1,
      why: { e: "One look into the letterbox covers all 300. Only the stars cost a stop each. So your round grows with the number of stars, not with everybody you like.", c: "Your own feed already has the posts of all 300. Only each star costs one more list. So a read grows with the stars you follow, not with all accounts." } },
    start: { pull: ["zoe"], monday: false },
    turn: { inp: { pull: [], monday: false }, e: "Now Zoe's comics go into the letterboxes too. How long do the other children's fans wait?", c: "Now Zoe's posts are pushed too. How long do the other authors' followers wait?" },
    keep: true,
    inputs: [{ k: "pull", n: { e: "Who hangs comics on their own gate?", c: "PULL: whose posts are fetched at read time?" }, t: "many", opts: KIDS.map(a => [a, NAME[a]]) }],
    fix(n) { n.pull = inOrder(n.pull); n.monday = false; return n; },
    tries: [
      { n: { e: "First all letterboxes, then Zoe's gate", c: "First push only, then the mix" }, inp: { pull: ["zoe"], monday: true } },
      { n: { e: "Everyone uses their own gate", c: "Pull only" }, inp: { pull: KIDS.slice(), monday: false } },
    ],
    random(r) { let p; do p = KIDS.filter(() => r() < .5); while (p.join() === "zoe"); return { pull: p, monday: false }; },
    hint: { e: "Press a child in the picture to change where the comics go. Then use the buttons: let somebody draw, wait, and look again.", c: "Press an author to change <code>PULL</code>. Then use the buttons: post, let the worker run, and read again." },
    code: R`PULL = set()  # whose posts are pulled

def post(author, post_id):
    timelines[author].append(post_id)
    if author not in PULL:  # push
        for user in followers[author]:
            queue.append((user, post_id))

def work(writes):
    for _ in range(min(writes, len(queue))):
        user, post_id = queue.popleft()
        feeds[user].append(post_id)

def read(user):
    ids = list(feeds[user])
    for author in following[user]:
        if author in PULL:  # pull
            ids += timelines[author]
    # newest first: IDs only go up
    return sorted(ids, reverse=True)`,
    run({ pull, monday }, add) {
      const s = { n: 1, reads: [] }, P = inOrder(pull), rest = others(P);
      if (monday) {
        newDay(s, 1, [], "Monday");
        add(null, s, "On Monday every new comic goes into the letterbox of every fan. That's lovely for the fans: whatever they like is waiting at their own door.", `Cy follows all four. ${co("PULL")} is empty, so every post is written into the feed of every follower. The worker does one write per tick.`);
        afternoon(s, add, false);
      }
      newDay(s, 2, P, monday ? "Tuesday" : "");
      add(null, s, monday ? "On Tuesday they try something else. Zoe hangs her comics on her own garden gate, and whoever wants to see them comes by. The other three still use Max." : !P.length ? "Today every new comic goes into the letterbox of every fan. Max needs a minute for each copy." : !rest.length ? "Today nobody uses Max. All four hang their comics on their own garden gates, and the fans come by." : `Today ${own(P)} comics hang on ${P.length > 1 ? "their own garden gates" : HER[P[0]] + " own garden gate"}, and the fans come by. Max brings ${own(rest)} comics to the letterboxes.`,
        `${co("PULL")} is ${monday ? "now " : ""}${co(set(P))}. ${!P.length ? "Every post is pushed into the feed of every follower, one write per tick." : !rest.length ? "Nothing is pushed: every reader has to fetch all posts." : `Posts by ${and(P.map(a => NAME[a]))} aren't pushed: whoever follows ${P.length > 1 ? "them" : HER[P[0]] === "his" ? "him" : "her"} has to fetch them when reading.`}`);
      afternoon(s, add, monday);
      sumUp(s, add, monday);
      return outOf(s);
    },
    acts: () => [
      { k: "zoe", n: { e: "Zoe draws", c: "Zoe posts" }, ic: "write" }, { k: "wait", n: { e: "10 min later", c: "work(10)" }, ic: "clock" }, { k: "look", n: { e: "Cy looks", c: 'read("cy")' }, ic: "eye" },
      ...["ana", "ben", "dia"].map(a => ({ k: a, more: true, n: { e: NAME[a] + " draws", c: NAME[a] + " posts" }, ic: "write" })),
    ],
    act(s, k, add) {
      still(s);
      if (k === "look") {
        const L = read(s), P = s.pull, F = inOrder(L.fresh.map(id => by(s, id))), M = L.missing; s.take = P.length > 0; s.on = ["box", "cy", ...P]; s.n++;
        return add([15, 16, 17, ...(P.length ? [18] : []), 20], s, `Cy looks again: ${many(L.stops, "stop")}, and ${F.length ? `there's something new from ${and(F.map(a => NAME[a]))}` : "nothing new"}. ${M.length ? L.all > 4 ? `There's more on the way from ${and(M.map(a => NAME[a]))}.` : `${own(M)} ${M.length > 1 ? "comics are" : "comic is"} still on the way.` : F.length ? "Now nothing is missing." : P.length ? "At a gate you only know that when you're there." : "One look was enough to know that."}`,
          `${co('read("cy")')} fetches ${many(L.stops, "list")} and returns ${co(`[${L.found.join(", ")}]`)}. ${M.length ? `${many(left(s), "write")} are still in the queue.` : F.length ? "Every post is there." : `Nothing new, and it still cost ${many(L.stops, "list")}.`}`);
      }
      if (k === "wait") {
        const w = work(s, 10), n = left(s); s.on = w.done ? ["max"] : []; if (w.got.length) s.msgs.push({ k: "b" + s.n++, a: "max", b: "box", v: w.got.map(a => NAME[a]).join(", "), stop: .5 });
        return add(w.lines, s, `Now it's ${clock(s.t)}. ${w.done ? `Max has brought ${many(w.done, "more copy").replace("copys", "copies")}, ${n ? `and ${n} ${n > 1 ? "are" : "is"} left` : "and the bag is empty"}.${w.got.length ? ` Cy's letterbox has got ${own(inOrder(w.got))} ${w.got.length > 1 ? "comics" : "comic"}.` : ""}` : "Max's bag was empty, so nothing has changed."}`,
          w.done ? `The worker has done ${many(w.done, "write")}${w.got.length ? "" : ", none of them for Cy"}. ${n ? `${n} ${n === 1 ? "is" : "are"} left.` : "Now the queue is empty."}${w.got.length ? ` ${co('feeds["cy"]')} is ${co(`[${s.box.join(", ")}]`)}.` : ""}` : `The queue was empty, so ${co("work")} had nothing to do.`);
      }
      const w = work(s, 5), r = post(s, k), n = FANS[k];
      add([...w.lines, ...r.lines], s, `At ${clock(s.t)} ${NAME[k]} ${r.pulled ? `hangs a new comic on ${HER[k]} gate. Max has nothing to carry for ${HER[k] === "his" ? "him" : "her"}, but nobody tells the fans either.` : r.ahead ? `has a new comic. The ${n} copies go to the back of the bag, behind ${many(r.ahead, "other")}. So ${HER[k]} last fan waits ${r.ahead + n} minutes.` : `has a new comic. The ${n} copies go into an empty bag, so ${HER[k]} last fan has it in ${n} minutes.`}`,
        r.pulled ? `Post ${r.id} is one write, to ${NAME[k]}'s own timeline. The followers only see it when they read.` : `Post ${r.id} puts ${n} writes on the queue${r.ahead ? `, behind ${many(r.ahead, "other")}` : ". It was empty"}. The last follower has it after ${r.ahead + n} ticks.`);
    },
    // on Monday nobody uses a gate yet: there a press puts one child on the gate
    tap(k, s, inp) { const mon = k.startsWith("mon:"), who = k.replace("mon:", ""), P = mon ? [] : inp.pull; return { inp: { pull: KIDS.filter(a => a === who ? !P.includes(a) : P.includes(a)), monday: false } }; },
    draw(s, { code }) {
      const wide = "\u00a0".repeat(9);   // moves the longer word out from under the small hand
      const n = left(s), P = s.pull, on = k => s.on.includes(k) ? "on" : "", Y = 58, D = 160, cy = 318, names = L => L.map(id => NAME[by(s, id)]).join(", "), end = Math.max(50, s.t + 1, ...KIDS.map(a => s.last[a] && !s.last[a].pulled ? s.last[a].to : 0));
      const edges = [...others(P).map(a => ({ a, b: "max", k: "e" + a, cls: on(a) ? "on" : "dim" })), ...P.map(a => ({ a, b: "cy", k: "g" + a, cls: s.take ? "on" : "dim" })), { a: "max", b: "box", k: "mb", dir: true }, { a: "box", b: "cy", k: "bc", cls: on("box") }];
      const hang = P.filter(a => s.gate[a].length).map((a, j, L) => s.take ? { k: `t${a}${s.n}`, a, b: "cy", v: code ? "[" + s.gate[a].join(", ") + "]" : NAME[a], cls: "ok", stop: j < L.length - 1 ? 1 - .17 * (L.length - 1 - j) : undefined } : { k: `h${a}${s.gate[a].length}`, a, b: "u" + a, v: code ? "[" + s.gate[a].join(", ") + "]" : s.gate[a].length > 1 ? s.gate[a].length + " comics" : "comic" });
      return [
        { t: "graph", k: "way", h: 216, mw: 480, alt: code ? "Four authors, the worker with its queue, and Cy's feed" : "Four children who draw, Max with his bag, and Cy with a letterbox", edges, msgs: [...hang, ...s.msgs],
          nodes: [...KIDS.map(a => ({ k: a, x: X[a], y: Y, pw: 48, pic: P.includes(a) ? "gate" : "child", v: NAME[a], sub: code ? wide + FANS[a] + " followers" : FANS[a] + " fans", lab: "top", cls: on(a), tap: (s.day === 1 ? "mon:" : "") + a, lbl: `${NAME[a]}, ${FANS[a]} ${code ? "followers" : "fans"}: ${P.includes(a) ? code ? "pulled. Press to push" : "comics hang on the gate. Press to use the letterboxes" : code ? "pushed. Press to pull" : "comics go into the letterboxes. Press to use the gate"}` })),
            ...KIDS.map(a => ({ k: "u" + a, x: X[a], y: Y + 50, hide: true })),   // the place under a gate where a comic hangs
            { k: "max", x: 58, y: D, pw: 46, pic: code ? "gear" : "bike", v: code ? "worker" : "Max", sub: n ? `${n} ${code ? "writes" : "copies"} to go` : code ? "queue is empty" : "bag is empty", cls: on("max") },
            { k: "box", x: 196, y: D, pw: 46, pic: code ? "memory" : "post", v: code ? 'feeds["cy"]' : "Cy's letterbox", sub: s.box.length ? code ? "[" + s.box.join(", ") + "]" : names(s.box) : "empty", cls: on("box") },
            { k: "cy", x: cy, y: D, pw: 46, pic: code ? "phone" : "person", v: code ? "cy" : "Cy", sub: s.look ? many(s.look.stops, code ? "list" : "stop") : "", cls: on("cy") }] },
        { t: "list", k: "bag", kind: "queue", cap: [code ? "queue" : "Max's bag", s.name, code ? `tick ${s.t}` : clock(s.t)].filter(Boolean).join(", "), items: s.bag.map(g => ({ k: "g" + g.id, v: code ? "post " + g.id : NAME[by(s, g.id)], sub: many(g.left, code ? "write" : "copy").replace("copys", "copies") })), empty: "empty" },
        { t: "time", k: "wait", more: true, cap: code ? "Newest post of each: waits, then is written (ticks)" : "Newest comic of each: waits, then goes out (minutes after 15:00)", left: 40, max: end, tick: 10 * Math.ceil(end / 60), now: s.t, lanes: KIDS.map(a => { const l = s.last[a]; return { n: NAME[a], bars: !l ? [] : l.pulled ? [{ k: "g" + l.id, a: l.t, b: l.t + 1, cls: "ok" }] : [...(l.from > l.t ? [{ k: "w" + l.id, a: l.t, b: l.from, v: "waits", cls: "wait" }] : []), { k: "c" + l.id, a: l.from, b: l.to, v: many(FANS[a], code ? "write" : "copy").replace("copys", "copies"), cls: "on" }] }; }) },
        { t: "vars", k: "cost", more: true, items: [[code ? "feed writes" : "Copies for Max today", s.copies], [code ? "lists per read" : "Stops for Cy", 1 + P.length], [code ? "missing" : "Cy is still missing", s.look ? s.look.missing.map(a => NAME[a]).join(", ") || "nothing" : "?"]] },
      ];
    },
    goals: [
      { n: { e: "All comics go into the letterboxes. Let Cy find everything there all the same", c: "Push only. Let read(\"cy\") return all posts all the same" }, hint: { e: "The copies aren't lost, they are only late. How long does Max need for all 50?", c: "The writes aren't lost, they are only late. How long does the worker need for all 50?" }, how: { e: "It waits 30 minutes until Max has brought all 50 copies. Then Cy looks again, and all four comics are in the letterbox.", c: "It runs the worker for 30 more ticks, until the queue is empty. Then cy reads again, and the feed has all four posts." }, ok: x => x.end && x.s.day === 2 && !x.inp.pull.length && !!x.s.look && x.s.look.all > 3 && !x.s.look.missing.length, by: { inp: { pull: [], monday: false }, acts: ["wait", "wait", "wait", "look"] } },
      { n: { e: "Give Max 5 copies at most, and let Cy find everything with 3 stops at most", c: "Everything arrives with 5 writes into feeds at most, and 3 lists per read at most" }, hint: { e: "Three stops are the letterbox and two gates. Which two children have the most fans?", c: "Three lists are the feed and two timelines. Which two authors have the most followers?" }, how: { e: "Zoe and Dia use their gates. Max only carries Ana's 2 and Ben's 3 copies. Cy stops at the letterbox and at two gates.", c: "Zoe and Dia are in PULL. Only Ana's 2 and Ben's 3 writes are left, and a read fetches the feed and two timelines." }, ok: x => x.end && x.s.day === 2 && x.s.copies <= 5 && !!x.s.look && x.s.look.stops <= 3 && !x.s.look.missing.length, by: { inp: { pull: ["dia", "zoe"], monday: false } } },
      { n: { e: "Zoe's comics go into the letterboxes. Still, let Cy have all four at 15:20", c: "Zoe is pushed. Still, let read(\"cy\") return all 4 posts at tick 20" }, hint: { e: "Whoever uses Max waits behind Zoe's copies. What can the others do instead?", c: "Whoever is pushed waits behind Zoe's writes. What can you do with the others?" }, how: { e: "Ana, Ben and Dia use their gates, so their comics don't wait in the bag. Zoe's copy for Cy is there in time, but Cy makes 4 stops.", c: "Ana, Ben and Dia are in PULL, so their posts don't wait in the queue. Zoe's post is in cy's feed in time, but each read fetches 4 lists." }, ok: x => x.end && x.s.day === 2 && !x.inp.pull.includes("zoe") && !!x.s.look && x.s.look.t === 20 && !x.s.look.missing.length, by: { inp: { pull: ["ana", "ben", "dia"], monday: false } } },
    ],
    think: ["Ask <b>when the work is done, and how often</b>: once when something new appears, or again every time somebody looks?", "Look at what waits in the same line. One huge job makes all the small ones behind it late.", "You don't need one rule for everybody. Decide for each sender: few receivers, bring it. Very many, let them come.", "Don't work for people who never look. If somebody hasn't been here for months, fill the letterbox when they come back."],
    life: ["The invitation to your birthday goes to each guest. The date of the summer fair hangs on one poster at the station.", "A teacher hands out 25 sheets in class. The timetable of the whole school hangs once, next to the entrance.", "A letter comes to you. For the news on the club's notice board you have to walk past, and sometimes there's nothing new."],
    map: [["A child, and the fans", "An author, and <code>followers[author]</code>"], ["A letterbox", "The feed that's ready to read, <code>feeds[user]</code>"], ["Somebody's own gate", "The author's own list, <code>timelines[author]</code>"], ["Max with his bag", "The worker with its <code>queue</code>"], ["A copy for every fan", "Fan-out on write (push)"], ["One more stop for every fan", "Fan-out on read (pull)"], ["Who uses the gate", "<code>PULL</code>: in real apps, accounts above a follower limit"], ["Cy's round", "<code>read</code>: one feed, and one list for each star"]],
    limit: "The numbers are small and invented. Real apps have many workers, but also stars with millions of followers, so the pile is there all the same. A second queue only for stars would save the others the wait, but all those writes would still have to be done. A gate where millions come by gets crowded too, so real apps keep a star's list in a cache, in several copies. Cy is the first on every list, so a copy reaches Cy before the other fans. And a letterbox gets the whole comic here: a real feed only stores the ID of a post. Text and pictures are fetched when it's shown.",
    pre: `from collections import defaultdict, deque
followers = {a: ["cy"] + [f"{a}{i}" for i in range(2, n + 1)] for a, n in ${JSON.stringify(FANS)}.items()}
following = {"cy": ${JSON.stringify(KIDS)}}
timelines, feeds, queue = defaultdict(list), defaultdict(list), deque()`,
    py: ({ pull, monday }, acts) => `reads, count = [], {"posts": 0, "writes": 0}
def draw(who):
    before = len(queue)
    count["posts"] += 1
    post(who, count["posts"])
    count["writes"] += len(queue) - before
def look():
    reads.append([read("cy"), 1 + len(PULL)])
def day(pull):
    timelines.clear(); feeds.clear(); queue.clear(); PULL.clear(); PULL.update(pull)
    count.update(posts=0, writes=0)
    draw("zoe"); work(5); draw("ana"); work(5); draw("ben"); draw("dia"); work(10); look()
for pull in ${JSON.stringify(monday ? [[], pull] : [pull])}: day(pull)
for k in ${JSON.stringify(acts)}:
    if k == "wait": work(10)
    elif k == "look": look()
    else: work(5); draw(k)
RESULT = [reads, len(queue), count["writes"]]`,
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
// ==== hld.notification ====
// Why a login code needs its own workers, not only its own queue: first in line doesn't help while every worker waits for a slow provider.
(() => {
  const POSTERS = 8, COMES = 5, TRAIN = 12, WHO = ["Amir", "Bea", "Cem", "Dora", "Eli", "Fay"], HE = ["he", "she", "he", "she", "he", "she"], HIS = ["his", "her", "his", "her", "his", "her"], NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight"];
  const co = t => `<code>${t}</code>`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], cap = t => t[0].toUpperCase() + t.slice(1), many = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const clock = t => `${9 + Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`, names = L => and(L.map(i => WHO[i])), nums = L => `worker${L.length > 1 ? "s" : ""} ${and(L)}`, range = n => [...Array(n).keys()];

  // the shop at one moment. line: first come the urgent jobs, then the others. hold: the job each helper has in hand, till: when it's done
  const open = ({ helpers, own }) => ({ now: 0, own, line: [], hold: Array(helpers).fill(null), till: Array(helpers).fill(0), log: [], fresh: [], gone: false });
  const add = (s, k, takes, urgent) => { const n = s.line.filter(j => j.urgent).length; s.line.splice(urgent ? n : s.line.length, 0, { k, takes, urgent }); };
  // who is done puts the job away. Then everybody who is free takes the next job: urgent ones first, and nothing else for the reserved helpers
  const done = (s, t) => { s.now = t; s.fresh = []; s.hold = s.hold.map((k, i) => s.till[i] <= t ? null : k); };
  const take = s => s.hold.forEach((k, i) => { const j = s.line[0]; if (k || !j || !j.urgent && s.own.includes(i)) return; s.line.shift(); s.hold[i] = j.k; s.till[i] = s.now + j.takes; s.log.push([j.k, i, s.now, s.till[i]]); s.fresh.push(i); });
  const order = (s, { takes, urgent }) => range(POSTERS).forEach(i => add(s, "p" + (i + 1), takes, urgent === "yes"));
  const ofIda = s => s.log.find(l => l[0] === "ida"), posters = s => s.log.filter(l => l[0] !== "ida"), ready = s => posters(s).filter(l => l[3] <= s.now).length, last = s => Math.max(...posters(s).map(l => l[3]));
  // the whole morning without a picture: needed to compare two ways of working
  const whole = inp => { const s = open(inp); order(s, inp); take(s); for (let t = 1; s.line.length || t <= COMES; t++) { done(s, t); if (t === COMES) add(s, "ida", 1, true); take(s); } return s; };

  const L_ADD = [5, 6], L_BUSY = [15, 16, 17], L_FREE = [15, 16, 18], L_MAIL = [15, 16, 18, 9, 11, 12, 19, 20, 21, 22], L_CODE = [15, 16, 18, 9, 10, 19, 20, 21, 22];

  PLAY({
    id: "hld.notification",
    name: { e: "Eight big posters. Does Ida get her ticket in time?", c: "Own queue and own workers for urgent messages" },
    aim: { e: "See why urgent jobs need helpers of their own, not only the first place in line.", c: "See why urgent messages need workers of their own, not only a queue of their own." },
    link: { e: "The jobs are messages, the line is the queue, the helpers are the workers. Ida's ticket is a login code, the posters are an advert sent to very many people.", c: "Critical messages have their own queue. Only a worker in RESERVED, which never takes a slow marketing mail, is sure to be free when one comes." },
    story: { e: "In a copy shop, urgent jobs go to the front of the line. A circus wants 8 big posters, then Ida wants her train ticket printed.", c: "Workers send 8 marketing mails through a slow provider. Then one login code has to get out, fast." },
    task: { e: "Find out when Ida gets her ticket, and who has free hands when she comes.", c: "Find out when Ida's code is out, and which worker is free when it comes." },
    press: { e: "Press a helper: from then on they only take urgent jobs. Press again, and they take everything.", c: "Press a worker to put it into <code>RESERVED</code>, or to take it out again." },
    watch: { e: "A good place in the line is one thing. Who has free hands when Ida comes?", c: "A good place in the queue is one thing. Which worker is free when the code comes?" },
    got: { e: "The front of the line only helps when somebody is free. When other jobs take long, urgent ones need helpers of their own. The price: these helpers are often idle, and the big job can take longer.", c: "The priority only decides which message is next. It doesn't free a worker. When other calls can be slow, critical messages need workers of their own. The price: these are often idle, and the campaign can take longer." },
    quiz: { q: { e: "A café has its own line for coffee to go, but the same two people serve both lines. Both are busy with a big order. You're first in your line. What now?", c: "Login codes have their own queue, but the same workers also send the marketing mails. The mail provider gets very slow. What happens to the codes?" },
      opts: [{ e: "You get your coffee at once", c: "Nothing: they have their own queue" }, { e: "You wait until one of the two is free", c: "They wait: every worker is stuck in a mail call" }, { e: "You'd be quicker in the other line", c: "They go first: a worker stops its mail for them" }], a: 1,
      why: { e: "Your own line only saves you the people in front of you. You also need somebody behind the counter who serves only your line.", c: "The queue is their own, but the workers aren't. When all of them wait for the slow provider, nobody takes a code out of its queue. And no worker breaks off a call because something critical has arrived." } },
    start: { helpers: 3, own: [2], takes: 15, urgent: "no" },
    turn: { inp: { helpers: 3, own: [], takes: 15, urgent: "no" }, e: "The same morning, but now all three helpers take posters. When does Ida get her ticket?", c: "The same campaign, but now no worker is reserved. When does the code get out?" },
    keep: true,
    inputs: [
      { k: "helpers", n: { e: "Helpers in the shop", c: "Workers" }, t: "range", min: 2, max: 6 },
      { k: "takes", n: { e: "Minutes for one poster", c: "Seconds for one mail call" }, t: "range", min: 2, max: 20 },
      { k: "urgent", n: { e: "What the circus writes on its order", c: "Priority of the campaign" }, t: "pick", opts: [["no", { e: "no hurry", c: "marketing" }], ["yes", { e: "urgent!", c: "critical" }]] },
    ],
    fix(n) { n.own = n.own.filter(i => i < n.helpers).slice(0, n.helpers - 1); return n; },
    check: ({ helpers, own }) => own.length >= helpers ? "Somebody has to do the big job too: leave at least one who takes everything." : "",
    tries: [
      { n: { e: "Six helpers instead of three", c: "Six workers instead of three" }, inp: { helpers: 6, own: [], takes: 15, urgent: "no" } },
      { n: { e: "Two helpers only for urgent jobs", c: "Two reserved workers" }, inp: { helpers: 3, own: [1, 2], takes: 15, urgent: "no" } },
    ],
    random(r) { const helpers = 2 + Math.floor(r() * 5), n = Math.floor(r() * Math.min(3, helpers)); return { helpers, own: range(helpers).slice(helpers - n), takes: [3, 4, 5, 6, 8, 10, 12, 15, 20][Math.floor(r() * 9)], urgent: r() < .3 ? "yes" : "no" }; },
    hint: { e: "Press a helper in the picture. Or try more helpers, faster posters, and a circus that calls everything urgent.", c: "Press a worker in the picture. Or try more workers, a faster provider, and a campaign that is sent as critical." },
    code: R`critical, marketing = deque(), deque()
RESERVED = set()  # workers for critical only

def add(name, seconds, urgent):
    queue = critical if urgent else marketing
    queue.append((name, seconds))

def take(worker):
    if critical:
        return critical.popleft()
    if marketing and worker not in RESERVED:
        return marketing.popleft()

def tick(now):
    for worker in range(len(busy_until)):
        if busy_until[worker] > now:
            continue  # no answer yet
        message = take(worker)
        if message:
            name, seconds = message
            busy_until[worker] = now + seconds
            log.append((name, worker, now))`,
    run(inp, add_) {
      const { helpers: N, own, takes: T, urgent } = inp, U = urgent === "yes", s = open(inp), both = N === 2 ? "both" : `all ${NUM[N]}`, R1 = own.length === 1, rest = N - own.length;
      const step = (lines, e, c, q) => add_(lines, s, e, c, q || null), ownE = names(own), ownC = nums(own);
      step(null, own.length ? `${cap(NUM[N])} helpers work here, and urgent jobs go to the front of the line. ${ownE} only take${R1 ? "s" : ""} urgent jobs. The other${rest > 1 ? "s take" : " one takes"} whatever is first.` : `${cap(NUM[N])} helpers work here. Whoever is free takes the first job in the line, and urgent jobs go to the front.`,
        `There are ${N} workers. A free one calls ${co("take()")}, which looks into ${co("critical")} first. ${co("RESERVED")} is ${own.length ? `${co(`{${own.join(", ")}}`)}: ${ownC} never take${R1 ? "s" : ""} from ${co("marketing")}` : "empty, so every worker takes everything"}.`);

      order(s, inp);
      step(L_ADD, `At 9:00 a circus orders 8 big posters. Each one keeps a helper at the machine for ${T} minutes, and stopping halfway would spoil it.${U ? " The circus has written \"urgent!\" on all of them." : ""}`, `Second 0: a campaign adds 8 mails${U ? ` with ${co("urgent=True")}` : ""}. Their provider is slow: a worker waits ${T} seconds for each answer, and does nothing else meanwhile.`);
      take(s); const M = s.fresh, idle = !U && own.length;
      step(U ? L_CODE : L_MAIL, `${names(M)} take${M.length > 1 ? "" : "s"} one${M.length > 1 ? " each" : ""}, and the other ${NUM[s.line.length]} wait.${idle ? ` ${ownE} take${R1 ? "s" : ""} none: nothing is urgent yet.` : ""}`,
        `${cap(nums(M))} take${M.length > 1 ? "" : "s"} one mail${M.length > 1 ? " each" : ""}, and ${s.line.length} are left.${idle ? ` For ${ownC}, ${co("take()")} returns ${co("None")}: ${co("critical")} is empty.` : ""}`,
        idle && T > COMES ? { q: { e: `${ownE} only take${R1 ? "s" : ""} urgent jobs, and there are none yet. Should ${R1 ? HE[own[0]] : "they"} take ${R1 ? "a poster" : "posters"} meanwhile?`, c: `${cap(ownC)} ${R1 ? "is" : "are"} reserved, and ${co("critical")} is empty. Should ${R1 ? "it take a mail" : "they take mails"} meanwhile?` },
          opts: [{ e: "Yes: standing around helps nobody", c: "Yes: an idle worker is wasted" }, { e: "It doesn't matter: urgent jobs go first", c: "It doesn't matter: critical goes first" }, { e: `No: then ${R1 ? HE[own[0]] + "'s" : "they're"} busy when it counts`, c: `No: then ${R1 ? "it's" : "they're"} busy when it counts` }], a: 2,
          why: { e: `Nobody knows when the next urgent job comes. In the middle of a poster, ${R1 ? HE[own[0]] : "they"} can't help.`, c: `Nobody knows when the next code comes. In the middle of a call, ${R1 ? "this worker" : "these workers"} can't send it.` } } : null);
      if (T < COMES) {
        let t = 1; for (; t < COMES; t++) { done(s, t); take(s); }
        s.fresh = []; const r = ready(s), next = s.hold.filter(Boolean).length;
        step(U ? L_CODE : L_MAIL, `One poster takes only ${T} minutes. So by 9:04 ${NUM[r]} of them ${r > 1 ? "are" : "is"} ready${next > 1 ? ", and the next ones are in the machines" : next ? ", and the next one is in the machine" : ""}.`, `One answer takes only ${T} seconds. So by second 4, ${NUM[r]} ${r > 1 ? "mails are" : "mail is"} out${next > 1 ? ", and the next ones are on their way" : next ? ", and the next one is on its way" : ""}.`);
      }

      done(s, COMES);
      // posters of 5 minutes are ready in the very minute in which Ida comes: the next urgent ones are taken before her
      if (U && T === COMES) { take(s); step(L_CODE, `At 9:05 the first ${NUM[ready(s)]} posters are ready. The next ones are urgent too, so ${names(s.fresh)} take them straight away.`, `Second 5: the first ${ready(s)} mails are out. ${co("take()")} finds the next ones in ${co("critical")}, so ${nums(s.fresh)} are busy again.`); s.fresh = []; }
      const queued = s.line.length; add(s, "ida", 1, true); const at = s.line.findIndex(j => j.k === "ida");
      step(L_ADD, `At 9:05 Ida comes in. A train ticket takes 1 minute to print, and her train leaves at 9:12. ${at ? `That's urgent, but so ${at > 1 ? `are the ${NUM[at]} posters` : "is the poster"} in front of her.` : queued ? "That's urgent, so she goes to the front of the line." : "Nobody else is in the line."}`,
        `Second 5: ${co('add("code", 1, True)')}. Ida needs this login code before second 12. ${at ? `But ${many(at, "mail")} ${at > 1 ? "are" : "is"} in ${co("critical")} already, and first in is first out.` : queued ? `In ${co("critical")} it's first, and no mail can be taken before it.` : "No other message is waiting."}`);
      const W = whole(inp), [, h, from, to] = ofIda(W), late = to >= TRAIN, free = Math.min(...s.till), end = last(W), lead = WHO[h];
      if (from > COMES) {
        done(s, COMES);
        // at: so many urgent jobs are in front of hers. All helpers get free in the same minute, so she only has to wait for another round when there are too many of them
        const front = { e: at > 1 ? NUM[at] + " urgent posters" : "urgent poster", c: at > 1 ? at + " mails" : "mail" };
        step(L_BUSY, at ? `Before ${clock(free)} nobody is free. ${from > free ? `And after that it's the turn of the ${front.e} in front of her.` : `Then ${both} are done at once: enough for the ${front.e} in front of her, and for her.`}` : `But nobody is free: ${both} are at a machine until ${clock(free)}. The first place in the line doesn't help her now.`,
          at ? `All workers wait for an answer until second ${free}. ${from > free ? `And then the ${front.c} in front of the code ${at > 1 ? "are" : "is"} taken first.` : `Then ${both} are free at once: enough for the ${front.c} in front of the code, and for the code.`}` : `But no worker calls ${co("take()")}: ${both} wait for an answer until second ${free}. The priority only decides what is next. It doesn't free a worker.`,
          { q: { e: at ? "Ida's ticket is urgent. When does a helper start on it?" : "Ida is first in the line. When does a helper start on her ticket?", c: at ? "The code is critical. When does a worker take it?" : `The code is first in ${co("critical")}. When does a worker take it?` },
            opts: [{ e: at ? "At once: it's urgent" : "At once: she's first", c: at ? "At once: it's critical" : "At once: it's first" }, { e: `At ${clock(free)}: when the first one is free`, c: `At second ${free}: when the first one is free` }, ...(from > free ? [{ e: `At ${clock(from)}: after the posters in front of her`, c: `At second ${from}: after the mails in front of it` }] : end > free ? [{ e: `At ${clock(end)}: when all posters are ready`, c: `At second ${end}: when all mails are out` }] : [{ e: "Not before her train leaves", c: "Not before Ida gives up" }])], a: from > free ? 2 : 1,
            why: from > free ? { e: "Everything in front of her is called urgent as well. So urgent only means: wait for your turn.", c: "Everything in front of it is critical as well. So the priority is gone, and it's an ordinary queue again." } : { e: "The line only says who is next. A helper in the middle of a poster can't take the next job, no matter how urgent it is.", c: "The queue only says what is next. A worker in the middle of a call can't take the next message, no matter how critical it is." } });
        // the minutes until it's her turn. The train doesn't wait
        const before = end => { for (let t = s.now + 1; t < end; t++) { done(s, t); take(s); } };
        if (from >= TRAIN) {
          before(TRAIN); done(s, TRAIN); if (from > TRAIN) take(s); s.gone = true; s.fresh = []; const p = s.line.findIndex(j => j.k === "ida");
          step(L_BUSY, `At 9:12 the train leaves. Ida is still in the line, ${p ? `with ${p > 1 ? NUM[p] + " posters" : "one poster"} in front of her` : "in first place"}.`, `Second 12: Ida gives up and closes the page. Her code is still in ${co("critical")}${p ? `, behind ${many(p, "mail")}` : ", in first place"}.`);
        }
        before(from); done(s, from); take(s);
        step(L_CODE, at ? `At ${clock(from)} it's her turn at last: ${lead} takes her ticket.` : `At ${clock(from)} ${lead} is done with a poster and takes the first job in the line: Ida's ticket.`,
          at ? `Second ${from}: the mails before it are taken. Now ${co(`take(${h})`)} returns the code.` : `Second ${from}: ${nums([h])} has its answer. ${co(`take(${h})`)} finds the code in ${co("critical")}, before any mail.`);
      } else {
        take(s); const kept = own.includes(h), just = s.log.some(l => l[1] === h && l[3] === COMES);
        step(L_CODE, kept ? `${lead} has free hands and takes her ticket at once. ${end > COMES ? "The posters go on, nobody has to stop." : "The posters are all ready, so the others are free too."}` : just ? `${lead} has just finished a poster, so ${HE[h]} takes her ticket at once.` : `${lead} has nothing to do any more, so ${HE[h]} takes her ticket at once.`,
          kept ? `Second 5: ${nums([h])} is free, and ${co(`take(${h})`)} returns the code at once. ${end > COMES ? "No mail had to be stopped for it." : "All mails are out already, so every worker is free."}` : `Second 5: ${nums([h])} ${just ? "has just got its answer" : "is idle"}, and ${co(`take(${h})`)} returns the code at once.`);
      }
      done(s, to); if (to >= TRAIN) s.gone = true; take(s);
      step(L_FREE, late ? to === TRAIN ? "At 9:12 she has her ticket, just when the train leaves. Too late." : `At ${clock(to)} she has her ticket, ${many(to - TRAIN, "minute")} too late. Printing took 1 minute, waiting took ${from - COMES}.` : `At ${clock(to)} she has her ticket, ${many(TRAIN - to, "minute")} before her train leaves.`,
        late ? to === TRAIN ? "Second 12: the code is out, in the very second in which Ida gives up. Too late." : `Second ${to}: the code is out, ${many(to - TRAIN, "second")} too late. Sending took 1 second, waiting for a worker took ${from - COMES}.` : `Second ${to}: the code is out, ${many(TRAIN - to, "second")} before Ida gives up.`);

      // the same morning with nobody reserved: what did the reserved helpers really change?
      const W0 = own.length && !U ? whole({ ...inp, own: [] }) : W, D0 = last(W0), slow = end > D0, to0 = ofIda(W0)[3], rounds = Math.ceil(POSTERS / rest), extra = end > rounds * T;
      if (end > to) {
        const goesOn = posters(W).some(l => l[2] >= to);
        for (let t = to + 1; t <= end; t++) { done(s, t); take(s); }
        step(goesOn ? L_MAIL : L_FREE, `The circus gets its posters too: at ${clock(end)} the last of the 8 is ready.`, `The campaign goes on, and at second ${end} the last of the 8 mails is out.`,
          slow ? { q: { e: `${cap(NUM[rest])} helper${rest > 1 ? "s print" : " prints"} the posters now, not ${NUM[N]}. With ${NUM[N]}, the last one would be ready at ${clock(D0)}. When is it ready now?`, c: `Only ${rest} of the ${N} workers send${rest > 1 ? "" : "s"} mails now. With ${N === 2 ? "both" : `all ${N}`}, the last mail would be out at second ${D0}. And now?` },
            opts: [{ e: `Still at ${clock(D0)}`, c: `Still at second ${D0}` }, { e: `At ${clock(end)}`, c: `At second ${end}` }, { e: `At ${clock(end + T)}`, c: `At second ${end + T}` }], a: 1,
            why: { e: `8 posters, ${NUM[rest]} at a time: that's ${NUM[rounds]} rounds of ${T} minutes${extra ? ", and one minute for Ida's ticket" : ""}. That's the price for free hands.`, c: `8 mails, ${rest} at a time: that's ${rounds} rounds of ${T} seconds${extra ? ", and one second for the code" : ""}. That's the price for a free worker.` } } : null);
      }
      s.fresh = [];
      // the closing question. more: so many helpers would still all have a poster in the machine. Which of these remedies really help was worked out for every input
      const more = N <= 4 ? 2 * N : N + 1, k = own.length, ONE = w => `${cap(NUM[k + 1])} ${w}${k ? "s" : ""}`, not = k ? `, not ${NUM[k]}` : "";
      const KEEP = { e: `${ONE("helper")} only for urgent jobs${not}`, c: `${ONE("reserved worker")}${not}` }, RULE = { e: "The shop decides what's urgent, not the circus", c: "The service sets the priority, not the campaign" }, helped = { e: "What would have helped Ida?", c: "What would have got the code out in time?" };
      const why = !late || k && !U ? null
        : !U ? { q: helped, opts: [{ e: "One helper who never takes posters", c: "One worker that never takes mails" }, { e: N <= 4 ? "Twice as many helpers" : "One more helper for everything", c: N <= 4 ? "Twice as many workers" : "One more worker for everything" }, { e: "Nothing: somebody always has to wait", c: "Nothing: a queue always means waiting" }], a: 0,
          why: { e: `With ${NUM[more]} helpers, ${NUM[more]} posters are in the machines when she comes. Only somebody who doesn't take posters has free hands.`, c: `With ${more} workers, ${more} mails are on their way when the code comes. Only a worker that doesn't take mails is free.` } }
        : !k && T >= TRAIN - 1 ? { q: helped, opts: [KEEP, RULE, "Both, but only together"], a: 2,
          why: { e: `A helper only for urgent jobs would take a poster too, because it's called urgent. And with the shop's own rule alone, Ida would be first, but her ticket couldn't be ready before ${clock(T + 1)}.`, c: `A reserved worker alone would take mails too, because they're critical. And the right priority alone would put the code first, but it couldn't be out before second ${T + 1}.` } }
        : { q: { e: "How can the shop keep this from happening again?", c: "How can the service keep this from happening again?" }, opts: [RULE, KEEP, { e: "Everybody may write one more word: very urgent!", c: "One more level for senders to pick: very critical" }], a: 0,
          why: { e: "While posters count as urgent, every helper takes them, no matter how many are kept for urgent jobs. And soon the circus would write \"very urgent\" as well. So the shop needs its own rule.", c: "While mails count as critical, every worker takes them, no matter how many are reserved. And soon a campaign would be \"very critical\" as well. So the service has to decide, by the kind of message." } };
      step(null, U ? late ? `When everything is called urgent, nothing is. ${own.length ? `${ownE} took posters as well, because "urgent" was written on them.` : "The posters stood in front of Ida, with the same word on them."}` : `Everything was called urgent, so the word didn't help Ida. She was only in time because the line moved quickly today.`
          : late ? `First in line, and still too late: there was a poster for each of the ${NUM[N]} helpers. Only somebody who takes no posters would have had free hands.`
          : own.length ? `Ida caught her train${!own.includes(h) ? `. ${lead} was free just when she came, so ${ownE} ${R1 ? "wasn't" : "weren't"} even needed` : to0 >= TRAIN ? `, because ${ownE} had kept ${R1 ? HIS[own[0]] : "their"} hands free` : `. If ${ownE} had taken posters too, Ida would have ${to0 > to ? `waited ${many(to0 - to, "minute")} longer and still caught it` : `had her ticket at the same time: one poster takes only ${T} minutes`}`}. ${slow ? `The price: the last poster was ready at ${clock(end)}, not at ${clock(D0)}.` : `And the last poster was ready at ${clock(end)}, no later than it would have been anyway.`}`
          : `Nobody was kept free, and still Ida caught her train: one poster took only ${T} minutes, so somebody was free again in time.`,
        U ? late ? `If a campaign may call itself critical, the priority is worth nothing. ${own.length ? `${cap(ownC)} sent mails as well, because they were in ${co("critical")}.` : `The mails were in ${co("critical")} too, in front of the code.`}` : `Everything was critical, so the priority didn't help. The code was only in time because the queue moved quickly.`
          : late ? `First in its queue, and still too late: ${N} workers, ${N} slow calls. A queue of its own isn't enough without a worker that never takes a mail.`
          : own.length ? `The code was out in time${!own.includes(h) ? `. Worker ${h} was free just then, so ${ownC} ${R1 ? "wasn't" : "weren't"} even needed` : to0 >= TRAIN ? `, because ${ownC} ${R1 ? "was" : "were"} reserved` : `. If ${ownC} had taken mails too, the code would have ${to0 > to ? `waited ${many(to0 - to, "second")} longer and still been in time` : `been out at the same time: one answer takes only ${T} seconds`}`}. ${slow ? `The price: the campaign ended at second ${end}, not ${D0}.` : `And the campaign ended at second ${end}, no later than it would have anyway.`}`
          : `No worker was reserved, and the code was still in time: one call took only ${T} seconds, so a worker was free again in time.`, why);
      return s.log.map(([k, i, a]) => [k === "ida" ? "code" : "mail " + k.slice(1), i, a]);
    },
    tap(k, s, inp) { const i = +k; return { inp: { ...inp, own: range(inp.helpers).filter(j => j === i ? !inp.own.includes(j) : inp.own.includes(j)) } }; },
    draw(s, { inp, code }) {
      const N = s.hold.length, gap = [0, 0, 120, 110, 88, 70, 59][N], X = i => 180 + (i - (N - 1) / 2) * gap, A = 34, B = 106, C = 152, ida = ofIda(s), out = ida && ida[3] <= s.now, late = out && ida[3] >= TRAIN, H = 60;
      const mark = inp.urgent === "yes" ? "seen" : "";   // urgent jobs have a colour
      const when = t => code ? String(t) : clock(t), job = (k, x, y, hand) => k === "ida" ? { k, x, y, cls: "seen", pw: 34, pic: code ? "key" : "woman", v: hand && code && x > 325 ? "" : code ? "code" : "Ida", ...(hand ? { lab: x > 300 ? "left" : "right" } : {}) } : { k, x, y, cls: mark, pw: 30, pic: code ? "letter" : "photo", v: "" };
      const nodes = [
        { k: "train", x: 328, y: A, pw: 42, pic: code ? "phone" : "station", v: code ? "Ida" : "Train", sub: code ? s.gone ? "gave up" : s.now < TRAIN ? "until 12" : "logged in" : s.gone ? "gone" : s.now < TRAIN ? "9:12" : "left 9:12", cls: s.gone ? "dim" : "" },
        ...s.line.map((j, i) => job(j.k, 24 + i * 34, A)), ...s.hold.flatMap((k, i) => k ? [job(k, X(i), B, true)] : []),
        ...(out ? [{ ...job("ida", 280, A), sub: when(ida[3]), cls: late ? "bad" : "ok" }] : []),
        ...s.hold.map((k, i) => { const r = s.own.includes(i); return { k: "h" + i, x: X(i), y: C, pw: 44, pic: code ? r ? "shield" : "gear" : r ? "runner" : "worker", v: code ? "worker " + i : WHO[i], sub: k ? `until ${when(s.till[i])}` : r ? code ? "RESERVED" : "only urgent" : "free", cls: s.fresh.includes(i) ? "on" : k ? "seen" : "", tap: String(i), lbl: `${code ? "worker " + i : WHO[i]}, ${k ? "busy until " + when(s.till[i]) : "free"}. ${r ? "Takes only urgent jobs. Press to take everything" : "Takes everything. Press to take only urgent jobs"}` }; }),
      ];
      const bar = l => ({ k: l[0], a: l[2], b: Math.min(H, l[3]), v: code ? "mail" : "poster", cls: l[3] > s.now ? "on" : "" });
      const wait = [], from = ida ? ida[2] : s.now, here = ida || s.line.some(j => j.k === "ida");
      if (here && from > COMES) { wait.push({ k: "w", a: COMES, b: Math.min(from, TRAIN), v: "waits", cls: "wait" }); if (from > TRAIN) wait.push({ k: "x", a: TRAIN, b: Math.min(from, H), v: "too late", cls: "bad" }); }
      if (ida && ida[2] < H) wait.push({ k: "t", a: ida[2], b: ida[3], cls: ida[3] >= TRAIN ? "bad" : "ok" });
      return [
        { t: "graph", k: "shop", h: 210, mw: 480, cap: `${code ? `now = ${s.now}. ` : `${clock(s.now)}. `}${s.line.length ? code ? "First critical (coloured), then marketing" : "The first in line is on the left" : code ? "Both queues are empty" : "Nobody is in the line"}`, alt: code ? "The waiting messages, the workers, and Ida who waits for her code" : "The line in the copy shop, the helpers, and the train", nodes, edges: [] },
        { t: "time", k: "hour", cap: code ? "The first 60 seconds" : "The first hour, in minutes after 9:00", left: code ? 58 : 42, rh: 24, max: H, tick: 10, now: s.now > H ? null : s.now, lanes: [...s.hold.map((k, i) => ({ n: code ? "worker " + i : WHO[i], bars: s.log.filter(l => l[1] === i && l[0] !== "ida" && l[2] < H).map(bar) })), { n: code ? "code" : "Ida", bars: wait }] },
        { t: "vars", k: "sum", more: true, items: [[code ? "mails out" : "Posters ready", `${ready(s)} of ${POSTERS}`], [code ? "code out at" : "Ida's ticket", out ? when(ida[3]) : "?"], [code ? "RESERVED" : "Only for urgent jobs", code ? s.own.length ? `{${s.own.join(", ")}}` : "set()" : names(s.own) || "nobody"]] },
      ];
    },
    goals: [
      { n: { e: "Nobody is kept free for urgent jobs, and still Ida catches her train", c: "RESERVED is empty, and still the code is out before second 12" }, hint: { e: "Ida comes at 9:05 and needs 1 minute. By when must somebody be done with a poster?", c: "The code comes at second 5 and takes 1 second. By when must some worker be free?" }, how: { e: "A poster takes only 8 minutes now. So at 9:08 somebody is done, prints Ida's ticket, and it's ready at 9:09.", c: "A mail takes only 8 seconds now. So at second 8 a worker is free, sends the code, and it's out at second 9." }, ok: x => x.end && !x.inp.own.length && ofIda(x.s)[3] < TRAIN, by: { inp: { helpers: 3, own: [], takes: 8, urgent: "no" } } },
      { n: { e: "Somebody only takes urgent jobs, and Ida misses her train all the same", c: "A worker is reserved, and the code is too late all the same" }, hint: { e: "What does the circus have to do so that even this helper takes its posters?", c: "What does the campaign have to do so that even this worker takes its mails?" }, how: { e: "The circus writes \"urgent\" on its order. So Cem may take posters as well, and his hands aren't free when Ida comes.", c: "The campaign is sent as critical. So the reserved worker takes its mails as well, and it's busy when the code comes." }, ok: x => x.end && x.inp.own.length > 0 && ofIda(x.s)[3] >= TRAIN, by: { inp: { helpers: 3, own: [2], takes: 15, urgent: "yes" } } },
      { n: { e: "Posters take 15 minutes. Ida catches her train, and the last poster is ready by 9:45", c: "The provider needs 15 seconds. The code is in time, and all mails are out by second 45" }, hint: { e: "One helper must stay free. How many others do you need for 8 posters in three rounds?", c: "One worker must stay free. How many others do you need for 8 mails in three rounds?" }, how: { e: "It adds a fourth helper, and Dora only takes urgent jobs. She prints the ticket, and the other three need 3 rounds of 15 minutes, as before.", c: "It adds a fourth worker and reserves it. It sends the code, and the other three need 3 rounds of 15 seconds, as before." }, ok: x => x.end && x.inp.takes === 15 && ofIda(x.s)[3] < TRAIN && last(x.s) <= 45, by: { inp: { helpers: 4, own: [3], takes: 15, urgent: "no" } } },
    ],
    think: ["Ask two questions about something urgent: <b>who is next, and who has free hands?</b> A better place in the line only answers the first one.", "How long can the first in line wait? As long as the longest job that can't be stopped. So shorter jobs help too.", "Free hands cost something: they're idle on quiet days. Decide for which jobs that's worth it.", "Don't let the sender decide what's urgent. If everybody may write it on their job, soon it's on every job."],
    life: ["The fire brigade doesn't lend out its last fire engine for a parade, even when nothing is burning.", "In a big shop, one checkout only takes people with a few things. The rule there: no full trolleys, even when nobody is waiting.", "If every e-mail in a team says \"urgent\", nobody hurries any more."],
    map: [["A poster: many minutes at the machine", "A marketing mail: the worker waits for a slow provider"], ["Ida's ticket", "A login code (an OTP): critical, and quickly sent"], ["The train at 9:12", "The moment when the user gives up"], ["Urgent jobs go to the front", "<code>take()</code> looks into <code>critical</code> first"], ["A helper who takes everything", "A shared worker"], ["A helper who only takes urgent jobs", "A worker in <code>RESERVED</code>"], ["The circus writes \"urgent!\" on its order", "A campaign that is sent with the wrong priority"]],
    limit: "All times are invented. A real campaign can have millions of mails, so even a hundred shared workers would all be busy with it. Well-built workers don't wait for ever: after a few seconds they give up on a call (timeout), and they stop calling a provider that is down (circuit breaker). A program can also wait for many answers at once, but the number of open calls has a limit too, and a slow provider fills it in the same way.",
    pre: `from collections import deque
busy_until, log = [], []`,
    py: ({ helpers, own, takes, urgent }) => `RESERVED.update(${JSON.stringify(own)}); busy_until.extend([0] * ${helpers})
for now in range(200):
    if now == 0:
        for i in range(${POSTERS}): add(f"mail {i + 1}", ${takes}, ${urgent === "yes" ? "True" : "False"})
    if now == ${COMES}: add("code", 1, True)
    tick(now)
RESULT = log`,
  });
})();
// ==== hld.bloom ====
{
// A Bloom filter as a dusty piano: one dusty key proves that a tune was never played, clean keys only say maybe, and putting dust back spoils even the certain answer.
(() => {
  const TUNES = ["moon", "wave", "rose", "wind", "boat", "snow", "sea", "swan"], POOL = TUNES.concat("rain star frog bird sun river hill bell fox lion bear duck fire lamp leaf cloud night dream dawn storm tree ship kite train clock".split(" ")), OTHERS = 1000;
  const co = t => `<code>${t.replace(/ /g, "\u00a0")}</code>`, q = t => `"${t}"`, uniq = L => [...new Set(L)], opt = (...L) => L.map(([e, c]) => ({ e, c })), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], up = t => t[0].toUpperCase() + t.slice(1), num = n => n.toLocaleString("en-GB");
  const keys = L => `key${L.length > 1 ? "s" : ""} ${and(L.map(p => p + 1))}`, bitsOf = L => `bit${L.length > 1 ? "s" : ""} ${and(L)}`, are = L => L.length > 1 ? "are" : "is", allK = (L, still = "") => L.length > 1 ? `All its keys are ${still}clean` : `Its only key is ${still}clean`, allB = (L, still = "") => L.length > 1 ? `All its bits are ${still}1` : `Its only bit is ${still}1`;

  // SHA-256 of a short text (letters, digits and spaces, 55 at most): its first 8 bytes
  const KK = [], H0 = []; for (let n = 2; KK.length < 64; n++) { let i = 2; while (i * i <= n && n % i) i++; if (i * i <= n) continue; const f = x => (x % 1) * 4294967296 | 0; if (H0.length < 8) H0.push(f(Math.sqrt(n))); KK.push(f(Math.cbrt(n))); }
  const sha = t => {
    const w = new Int32Array(64), r = (x, n) => x >>> n | x << 32 - n; for (let i = 0; i < t.length; i++) w[i >> 2] |= t.charCodeAt(i) << 24 - i % 4 * 8; w[t.length >> 2] |= 128 << 24 - t.length % 4 * 8; w[15] = t.length * 8;
    for (let i = 16; i < 64; i++) w[i] = w[i - 16] + (r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ w[i - 15] >>> 3) + w[i - 7] + (r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ w[i - 2] >>> 10) | 0;
    let [a, b, c, d, e, f, g, h] = H0;
    for (let i = 0; i < 64; i++) { const x = h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + (e & f ^ ~e & g) + KK[i] + w[i] | 0, y = (r(a, 2) ^ r(a, 13) ^ r(a, 22)) + (a & b ^ a & c ^ b & c) | 0; h = g; g = f; f = e; e = d + x | 0; d = c; c = b; b = a; a = x + y | 0; }
    const o = [a + H0[0], b + H0[1]]; return [0, 1, 2, 3, 4, 5, 6, 7].map(i => o[i >> 2] >>> 24 - i % 4 * 8 & 255);
  };
  const seen = {}, places = (t, { m, k }) => (seen[t] = seen[t] || sha(t)).slice(0, k).map(x => x % m);
  const wrongOf = (s, inp) => { let n = 0; for (let i = 0; i < OTHERS; i++) if (places("tune " + i, inp).every(p => s.bits[p])) n++; return n; };

  const CODE = R`from hashlib import sha256

class Bloom:
    def __init__(self, m, k):
        self.bits = [0] * m
        self.k = k

    def positions(self, item):
        text = item.encode()
        d = sha256(text).digest()
        return [n % len(self.bits)
                for n in d[:self.k]]

    def add(self, item):
        for p in self.positions(item):
            self.bits[p] = 1

    def might_contain(self, item):
        for p in self.positions(item):
            if self.bits[p] == 0:
                return False  # sure
        return True  # only maybe

    def remove(self, item):  # a bug
        for p in self.positions(item):
            self.bits[p] = 0`;
  const T = CODE.split("\n"), at = (t, from = 0) => T.findIndex((l, i) => i >= from && l.includes(t)) + 1, A = at("def add"), M = at("def might"), X = at("def remove"), HASH = [at("text = item"), at("d = sha256"), at("return [n %"), at("for n in d")];
  const LN = { add: [A + 1, ...HASH, A + 2], no: [M + 1, ...HASH, M + 2, M + 3], maybe: [M + 1, ...HASH, M + 2, M + 4], hide: [X + 1, ...HASH, X + 2] };
  const once = (s, k, make) => s.your || s.did[k] ? null : (s.did[k] = 1, make());

  function play(s, t, add, inp) {
    const P = uniq(places(t, inp)), dusty = P.filter(p => !s.bits[p]), clean = P.filter(p => s.bits[p]), again = s.played.includes(t), first = !s.bits.some(Boolean);
    P.forEach(p => { s.bits[p] = 1; s.dust[p] = null; if (!s.who[p].includes(t)) s.who[p].push(t); });
    if (!again) s.played.push(t); s.hidden = s.hidden.filter(x => x !== t); s.asked = t; s.mode = "play"; s.res = null;
    const n = s.bits.filter(Boolean).length, all = n === inp.m && dusty.length, two = P.length < inp.k && first, N = `Nia plays ${q(t)}${again ? " again" : ""}`, call = co(`add(${q(t)})`);
    add(LN.add, s,
      !dusty.length ? `${N}, but ${P.length > 1 ? "all its keys are" : "its only key is"} clean already. The piano looks exactly as before.`
        : all ? `${N} and cleans ${keys(dusty)}. Now all ${inp.m} keys are clean, so every tune in the world gets a maybe.`
          : first ? `${N} and wipes the dust off ${keys(dusty)}${two ? " (a tune can use a key twice)" : ""}. The piano doesn't write down the name of the tune: only the clean keys are left.`
            : again ? `${N} and cleans ${keys(dusty)}. Now ${P.length > 1 ? "all its keys are" : "its only key is"} clean again, as it should be for a tune that was played.`
              : clean.length ? `${N} and cleans ${keys(dusty)}. ${up(keys(clean))} ${clean.length > 1 ? "were" : "was"} clean already, so nobody can see that more than one tune needs ${clean.length > 1 ? "them" : "it"}.`
                : `${N} and cleans ${keys(dusty)}. ${P.length > 1 ? "All of them were" : "It was"} dusty before, so ${n} of the ${inp.m} keys are clean now.`,
      !dusty.length ? `${call} changes nothing, because ${P.length > 1 ? "all its bits are" : "its only bit is"} 1 already.`
        : all ? `${call} sets ${bitsOf(dusty)} to 1. Now all ${inp.m} bits are 1, so ${co("might_contain")} returns True for every item in the world.`
          : first ? `${call} sets ${bitsOf(dusty)} to 1${two ? " (two positions can be the same)" : ""}. The item itself isn't stored, so a long name takes no more room than a short one.`
            : again ? `${call} sets ${bitsOf(dusty)} back to 1. Now ${P.length > 1 ? "all its bits are" : "its only bit is"} 1 again, as it should be for an item that was added.`
              : clean.length ? `${call} sets ${bitsOf(dusty)} to 1. ${up(bitsOf(clean))} ${clean.length > 1 ? "were" : "was"} 1 already, and nothing in the filter shows that more than one item needs ${clean.length > 1 ? "them" : "it"}.`
                : `${call} sets ${bitsOf(dusty)} to 1. ${P.length > 1 ? "All of them were" : "It was"} 0 before, so ${n} of the ${inp.m} bits are 1 now.`);
  }
  function ask(s, t, add, inp) {
    const P = uniq(places(t, inp)), stop = P.find(p => !s.bits[p]), res = stop === undefined, real = s.played.includes(t), hid = s.hidden.includes(t), dust = res ? null : s.dust[stop], before = s.last[t], same = before === res;
    s.asked = t; s.mode = "ask"; s.res = res; s.stop = res ? null : stop; s.last[t] = res; s.out.push(res);
    if (res && !real && !hid && !s.fooled.includes(t)) s.fooled.push(t);
    if (!res && real && !s.lied.includes(t)) s.lied.push(t);
    const cl = P.filter(p => s.bits[p]), du = P.filter(p => !s.bits[p]), by = []; if (res) P.forEach(p => { const w = s.who[p][0], g = by.find(x => x[0] === w); g ? g[1].push(p) : by.push([w, [p]]); });
    const call = co(`might_contain(${q(t)})`), look = co(`bits[${stop}]`);
    let Q = null;
    if (s.hides && real) Q = once(s, "hid", () => { const w = s.hidden[s.hidden.length - 1], both = P.filter(p => places(w, inp).includes(p)); return { q: { e: `Nia played ${q(t)} as well, and she hasn't hidden it. What do its keys tell you now?`, c: `${q(t)} was added as well, and nobody has removed it. What does the filter say now?` }, opts: res ? opt(["Surely yes, because it was played", "An error, because a bit is missing"], ["Surely not, although it was played", "False, although it was added"], ["Maybe, as before", "True, as before"]) : opt(["Maybe, because all its keys are clean", "True, because it was added"], ["Surely not, although it was played", "False, although it was added"], ["Maybe, because most of its keys are clean", "True, because most of its bits are 1"]), a: res ? 2 : 1, why: res ? { e: `${q(t)} and ${q(w)} have no key in common, so the new dust changes nothing for ${q(t)}. That is only luck.`, c: `${q(t)} and ${q(w)} have no bit in common, so remove(${q(w)}) changes nothing for ${q(t)}. That is only luck.` } : { e: `${q(t)} needs ${keys(both)} too, and there is dust again since Nia hid ${q(w)}. So now the keys tell you something wrong.`, c: `remove(${q(w)}) has cleared ${bitsOf(both)}, and ${q(t)} needs ${both.length > 1 ? "them" : "it"} too. A single 0 is enough for False.` } }; });
    else if (!real && res) Q = once(s, "maybe", () => ({ q: { e: up(`${before === false ? "now " : ""}${P.length > 1 ? "all keys" : "the only key"} of ${q(t)} ${are(P)} clean. What ${P.length > 1 ? "do the keys alone" : "does the key alone"} tell you?`), c: up(`${before === false ? "now " : ""}${P.length > 1 ? "all bits" : "the only bit"} of ${q(t)} ${are(P)} 1. What ${P.length > 1 ? "do the bits alone" : "does the bit alone"} tell you?`) }, opts: opt(["Maybe it was played, maybe not", "Maybe it was added, maybe not"], ["It was played, clean keys prove it", "It was added, every 1 proves it"], ["It was surely not played", "It was surely not added"]), a: 0, why: P.length > 1 ? { e: "Clean keys don't say which tune cleaned them. One tune can have cleaned all of them, or several tunes a few each.", c: "A 1 doesn't say which item has set it. One item can have set all of these bits, or several items a few each." } : { e: "A clean key doesn't say which tune cleaned it. Another tune can have the same note.", c: "A 1 doesn't say which item has set it. Another item can have the same position." } }));
    else if (!real && !res) Q = once(s, "no", () => ({ q: { e: `Did Nia play ${q(t)}? ${cl.length ? `${up(keys(cl))} ${are(cl)} clean, but ${keys(du)} ${are(du)} dusty` : `${up(keys(du))} ${are(du)} dusty`}. What do the keys alone tell you?`, c: `Was ${q(t)} added? ${cl.length ? `${up(bitsOf(cl))} ${are(cl)} 1, but ${bitsOf(du)} ${are(du)} 0` : `${up(bitsOf(du))} ${are(du)} 0`}. What do the bits alone tell you?` }, opts: opt(["Probably not, but it isn't certain", "Probably not, but it isn't certain"], ["Nothing, it could be either", "Nothing, it could be either"], ["Surely not", "Surely not"]), a: 2, why: { e: `Whoever plays ${q(t)} cleans all of its keys. One dusty key proves that this hasn't happened, however clean the others are.`, c: `add(${q(t)}) sets all of its bits to 1. One 0 proves that this hasn't happened, whatever the other bits are.` } }));
    add(res ? LN.maybe : LN.no, s,
      res ? real ? `${allK(P)}, so you say maybe. Nia really played ${q(t)}, but other tunes could have cleaned ${P.length > 1 ? "these keys" : "this key"} too, so you can't be sure.`
        : hid ? `${allK(P)} again, because of other tunes. So you say maybe, although Nia hid ${q(t)}.`
          : same ? `${allK(P, "still ")}, so you still have to say maybe. Nothing on the piano tells you that nobody has played ${q(t)}.`
            : `${allK(P)}, so you have to say maybe. But nobody has played ${q(t)}: ${and(by.map(([w, L], i) => `${q(w)} ${i ? "" : "cleaned "}${keys(L)}`))}.`
        : real ? `${up(keys([stop]))} is dusty, so you say: surely not. That is wrong: Nia played ${q(t)}, but she put dust back on this key when she hid ${q(dust)}.`
          : hid ? `${up(keys([stop]))} is dusty, so it looks as if ${q(t)} had never been played. That is just what Nia wanted.`
            : dust ? `${up(keys([stop]))} is dusty, so you say: surely not. That is right, but this dust proves nothing: Nia put it there when she hid ${q(dust)}.`
              : s.hides ? `${up(keys([stop]))} is dusty, and nobody has ever cleaned it. So ${q(t)} was surely never played: whoever plays it cleans this key too.`
              : same ? `${up(keys([stop]))} is still dusty, so ${q(t)} was surely never played. One dusty key is enough, however many others are clean.`
                : `${up(keys([stop]))} is dusty, so ${q(t)} was surely never played: whoever plays it cleans this key too. One dusty key is enough as proof.`,
      res ? real ? `${allB(P)}, so ${call} returns True. The item really was added, but True only means maybe.`
        : hid ? `${allB(P)} again, set by other items. So ${call} returns True, although the item was removed.`
          : same ? `${allB(P, "still ")}, so ${call} still returns True. Nothing in the filter tells you that ${q(t)} was never added.`
            : `${allB(P)}, so ${call} returns True. That is a <b>false positive</b>: ${and(by.map(([w, L], i) => `${q(w)} ${i ? "" : "has set "}${bitsOf(L)}`))}, but ${q(t)} was never added.`
        : real ? `${look} is 0, so ${call} returns False for an item that was added: a <b>false negative</b>. ${co(`remove(${q(dust)})`)} has cleared this bit, which both items need.`
          : hid ? `${look} is 0, so ${call} returns False. That fits, because ${q(t)} was removed.`
            : dust ? `${look} is 0, so ${call} returns False. That is right, but this 0 proves nothing: ${co(`remove(${q(dust)})`)} has cleared the bit.`
              : s.hides ? `${look} is 0 and has never been 1, so ${call} returns False. That is certain, because ${co(`add(${q(t)})`)} would have set this bit.`
              : same ? `${look} is still 0, so ${call} returns False again. One 0 is enough, however many other bits are 1.`
                : `${look} is 0, so ${call} returns False. That is certain, because ${co(`add(${q(t)})`)} would have set this bit to 1.`, Q);
  }
  function rate(s, add, inp) {
    const n = s.bits.filter(Boolean).length, w = wrongOf(s, inp), some = w === OTHERS ? "all" : w || "none"; s.mode = "rate"; s.res = null; s.wrong = w; s.out.push(w);
    add(null, s, `If you asked about ${num(OTHERS)} tunes that nobody has played, ${some} of them would get a wrong maybe, because ${w ? "" : "only "}${n} of the ${inp.m} keys are clean. With every new tune this number grows or stays the same.`,
      `${co("might_contain")} returns True for ${some} of ${num(OTHERS)} made-up items that were never added, because ${w ? "" : "only "}${n} of the ${inp.m} bits are 1. With every new item this number grows or stays the same.`);
  }
  function hide(s, t, add, inp) {
    if (!s.played.includes(t)) return;
    const P = uniq(places(t, inp)); s.played = s.played.filter(x => x !== t); s.hidden.push(t); s.asked = t; s.mode = "hide"; s.res = null; s.hides = true;
    P.forEach(p => { s.bits[p] = 0; s.dust[p] = t; s.who[p] = []; });
    const hit = s.played.filter(x => places(x, inp).some(p => P.includes(p))), both = hit.length === 1 ? P.filter(p => places(hit[0], inp).includes(p)) : [];
    add(LN.hide, s, `Nia wants to hide ${q(t)}, so she puts dust back on ${keys(P)}. ${!hit.length ? `No other tune that she played needs ${P.length > 1 ? "these keys" : "this key"}, so this does no harm.` : hit.length === 1 ? `But ${q(hit[0])} needs ${keys(both)} too, and it was played as well.` : `But ${and(hit.map(q))} need ${P.length > 1 ? "some of these keys" : "this key"} too, and they were played as well.`}`,
      `${co(`remove(${q(t)})`)} sets ${bitsOf(P)} back to 0. ${!hit.length ? `No other item in the filter needs ${P.length > 1 ? "these bits" : "this bit"}, so this time it does no harm.` : hit.length === 1 ? `But ${q(hit[0])} is in the filter as well, and it needs ${bitsOf(both)} too.` : `But ${and(hit.map(q))} are in the filter as well, and they need ${P.length > 1 ? "some of these bits" : "this bit"} too.`}`);
  }
  const press = (s, k, add, inp) => { const [what, t] = k.split(":"); what === "play" ? play(s, t, add, inp) : what === "ask" ? ask(s, t, add, inp) : what === "hide" ? hide(s, t, add, inp) : rate(s, add, inp); };
  const script = inp => { const [a, b, c, x] = inp.tunes, meet = (s, t) => places(s, inp).some(p => places(t, inp).includes(p)), v = !meet(a, b) && meet(a, c) ? c : b; return ["play:" + a, "play:" + b, "ask:" + x, "play:" + c, "ask:" + x, "rate", "hide:" + a, "ask:" + v]; };

  PLAY({
    id: "hld.bloom",
    name: { e: "What can dust on a piano prove?", c: "Bloom filter: a certain no, or a maybe" },
    aim: { e: "Find out when a few clean or dusty keys prove something, and when they only say maybe.", c: "Find out when a few bits prove that an item is new, and when they only say maybe." },
    link: { e: "The keys are the bits, a tune is an item, its notes are the places that a hash function gives it. So the piano is a Bloom filter: its \"no\" is certain, its \"yes\" is only a maybe.", c: "A hash function gives each item k positions. add sets these bits to 1. If one of them is 0, the item was never added. If all are 1, it's only a maybe." },
    story: { e: "Nia plays tunes on a dusty old piano while you are out. Later you look at the keys: which tunes did she play?", c: "A Bloom filter keeps no items, only a few bits. Ask it whether an item was added, and it says no or maybe." },
    task: { e: "Look at the keys of a tune and find out when you can be sure.", c: "Look at the bits of an item and find out when the answer is certain." },
    press: { e: "Press a tune to look at its keys. Then use the buttons: Nia plays this tune, or she hides it with dust.", c: "Press an item to check it. Then use the buttons to add this item or to remove it." },
    watch: { e: "Which answer can you trust, surely not or maybe? And what makes even that one wrong?", c: "Which answer can you trust, False or True? And what makes even that one wrong?" },
    got: { e: "One dusty key proves that a tune was never played. Clean keys only say maybe, because several tunes together can have cleaned them. And once somebody puts dust back, even a dusty key can mislead you.", c: "One 0 proves that an item was never added. If all its bits are 1, that only means maybe, because several items together can have set them. And once somebody clears bits, even a 0 can mislead you." },
    quiz: { q: { e: "Every key of the piano is clean. What can you still find out about a new tune?", c: "Every bit of a Bloom filter is 1. What does it return for an item that was never added?" },
      opts: [{ e: "That it was surely not played", c: "False, because it was never added" }, { e: "Nothing, because every tune gets a maybe", c: "True, as for every other item" }, { e: "Which tune has cleaned its keys", c: "An error, because the filter is full" }], a: 1,
      why: { e: "No dusty key is left that could prove anything. A longer piano, or fewer tunes on it, keeps the answers useful.", c: "No 0 is left that could prove anything. So plan the size for the number of items, before you start." } },
    start: { m: 16, k: 3, tunes: TUNES },
    turn: { inp: { m: 16, k: 3, tunes: ["sea", "boat", "moon", "swan", "rose", "wave", "wind", "snow"] }, e: "Nia plays three other tunes. What do the keys tell you about \"swan\", and about \"boat\" at the end?", c: "Three other items are added. What does the filter say about \"swan\", and about \"boat\" at the end?" },
    inputs: [
      { k: "m", n: { e: "Keys on the piano", c: "m, the number of bits" }, t: "range", min: 8, max: 20 },
      { k: "k", n: { e: "Notes in each tune", c: "k, the positions of each item" }, t: "range", min: 1, max: 5 },
      { k: "tunes", n: { e: "Tunes: Nia plays the first three", c: "Items: the first three are added" }, t: "list", raw: true },
    ],
    restart: true,
    fix: (inp, key) => { if (key === "tunes") inp.tunes = inp.tunes.map(t => String(t).toLowerCase()); return inp; },
    check: ({ tunes }) => tunes.length < 4 || tunes.length > 8 || new Set(tunes).size < tunes.length || tunes.some(t => !/^[a-z0-9]{1,8}$/.test(t)) ? "Write 4 to 8 different names. Each has at most 8 letters from a to z, or digits." : "",
    tries: [
      { n: { e: "A small piano with 8 keys", c: "Only 8 bits" }, inp: { m: 8, k: 3, tunes: TUNES } },
      { n: { e: "A longer piano with 20 keys", c: "20 bits" }, inp: { m: 20, k: 3, tunes: TUNES } },
      { n: { e: "Tunes with only one note", c: "Only one position for each item" }, inp: { m: 16, k: 1, tunes: TUNES } },
    ],
    random(r) {
      let inp; for (let n = 0; n < 80; n++) {
        const L = POOL.slice(), tunes = []; while (tunes.length < 8) tunes.push(L.splice(Math.floor(r() * L.length), 1)[0]);
        inp = { m: 12 + Math.floor(r() * 7), k: 2 + Math.floor(r() * 3), tunes }; const [a, b, c, x] = tunes.map(t => places(t, inp)), on = (p, ...S) => S.some(s => s.includes(p));
        if (!x.every(p => on(p, a, b)) && x.every(p => on(p, a, b, c)) && a.some(p => on(p, b, c))) break;
      }
      return inp;
    },
    hint: { e: "With fewer keys or more notes, the dust is gone sooner. A new choice here plays the story from the start.", c: "With fewer bits, or more positions for each item, the filter fills up sooner. A new choice here plays the story from the start." },
    code: CODE,
    run(inp, add) {
      const { m, k } = inp, s = { bits: Array(m).fill(0), who: Array.from({ length: m }, () => []), dust: Array(m).fill(null), played: [], hidden: [], asked: null, mode: "", res: null, stop: null, last: {}, out: [], fooled: [], lied: [], hides: false, wrong: null, did: {}, your: false };
      add(null, s, `Nobody has touched the old piano for years, so all ${m} keys are dusty. Every tune here has ${k > 1 ? `${k} notes` : "only one note"}, always the same, and playing it cleans the ${k > 1 ? "keys" : "key"} for ${k > 1 ? "those notes" : "this note"}.`, `${co("bits")} is a list of ${m} zeros. ${co("positions(item)")} uses a hash function to turn an item into ${k > 1 ? `${k} positions` : "one position"}, and the same item always gives the same ${k > 1 ? "positions" : "position"}.`);
      for (const a of script(inp)) press(s, a, add, inp);
      s.your = true; s.mode = "end"; s.res = null; s.stop = null;
      add(null, s, "A dusty key proves that a tune was never played, as long as nobody puts dust back. Clean keys only say maybe.", "A 0 proves that an item was never added, as long as nobody clears bits. If all its bits are 1, that only says maybe.");
      return [s.out, s.bits];
    },
    acts: s => s.asked ? [
      { k: "play:" + s.asked, n: { e: `Play ${q(s.asked)}`, c: `add(${q(s.asked)})` }, ic: "plus" },
      { k: "hide:" + s.asked, n: { e: `Hide ${q(s.asked)}`, c: `remove(${q(s.asked)})` }, ic: "minus", off: !s.played.includes(s.asked) },
    ] : [],
    act: (s, k, add, inp, { skipped } = {}) => { const t = skipped ? "The example was played to its end first. " : ""; s.your = true; press(s, k, (l, x, e, c, q) => add(l, x, t + e, t + c, q), inp); },
    tap: k => ({ act: k }),
    draw(s, { inp, code: C }) {
      const { m } = inp, W = 346 / m, n = s.bits.filter(Boolean).length, on = ["play", "ask", "hide"].includes(s.mode), P = on ? uniq(places(s.asked, inp)) : [], cut = s.mode === "ask" && !s.res ? P.indexOf(s.stop) : P.length;
      const mark = p => { const i = P.indexOf(p); return i < 0 ? "" : s.mode === "play" ? "on" : s.mode === "hide" ? "wait" : i > cut ? "dim" : s.bits[p] ? "ok" : "bad"; };
      const real = s.played.includes(s.asked), off = s.mode === "ask" && (s.res ? !real : real), title = C ? { "": `Bloom(${m}, ${inp.k})`, play: `add(${q(s.asked)})`, ask: `might_contain(${q(s.asked)}): ${s.res ? "True" : "False"}${off ? ", wrong" : ""}`, hide: `remove(${q(s.asked)})`, rate: `${num(OTHERS)} other items: ${num(s.wrong || 0)} ${s.wrong === 1 ? "time" : "times"} True`, end: "Which item is next?" }[s.mode]
        : { "": "Nobody has played yet", play: `Nia plays ${q(s.asked)}`, ask: `${q(s.asked)}: ${s.res ? "maybe" : "surely not"}${!off ? "" : s.res ? s.hidden.includes(s.asked) ? " (but hidden)" : " (but never played)" : " (but it was played)"}`, hide: `Nia hides ${q(s.asked)}`, rate: `${num(OTHERS)} other tunes: ${num(s.wrong || 0)} wrong ${s.wrong === 1 ? "maybe" : "maybes"}`, end: "Which tune is next?" }[s.mode];
      const top = 56, low = C ? top + 28 : top + 68, sh = [], rows = Array.from({ length: m }, (_, i) => i), box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], order = rows.filter(i => !["ok", "bad", "on", "wait"].includes(mark(i))).concat(rows.filter(i => ["ok", "bad", "on", "wait"].includes(mark(i))));
      if (on && !C) sh.push({ s: "pic", k: "tune", pic: "music", x: 173 - title.length * 3.5 - 16, y: 12, r: 24 });
      sh.push({ s: "text", k: "title", x: 173, y: 12, v: title });
      for (const i of order) sh.push({ s: "poly", k: "key" + i, pts: C ? box(i * W + 1, top, W - 2, 28) : box(i * W, top, W, 68), cls: mark(i) === "dim" ? "" : mark(i), fill: C ? s.bits[i] ? "var(--acsoft)" : "var(--card)" : s.bits[i] ? "#ffffff" : "#b5a98f" });
      for (const i of rows) {
        const x = i * W, c = x + W / 2;
        if (C) sh.push({ s: "text", k: "bit" + i, x: c, y: top + 14, v: s.bits[i] });
        else {
          if ([0, 1, 3, 4, 5].includes(i % 7) && i + 1 < m) sh.push({ s: "poly", k: "black" + i, pts: box(x + W * .71, top, W * .58, 38), fill: "#000000", line: "#000000" });
          if (!s.bits[i]) sh.push({ s: "poly", k: "dust" + i, pts: [[.1, 4], [.14, 7], [.24, 8.5], [.33, 8], [.42, 11], [.55, 12], [.65, 10], [.7, 8], [.8, 9], [.88, 7], [.9, 4]].map(([a, h]) => [x + W * a, low - h]), fill: "#6a5f48", line: "#6a5f48" });
        }
        const v = C ? i : i + 1; sh.push(mark(i) ? { s: "text", k: "no" + i, x: c, y: low + 13, v } : { s: "line", k: "nr" + i, a: [c, low + 20], b: [c, low + 20], v });
      }
      P.forEach(p => sh.push({ s: s.mode === "hide" ? "line" : "arrow", k: "to" + p, a: [173, 24], b: [p * W + W / 2, top - 4], cls: mark(p) }));
      return [
        { t: "scene", k: "piano", x: [0, 346], y: [0, low + 26], down: true, h: low + 40, mw: 560, shapes: sh, cap: C ? `bits: ${n} of ${m} are 1` : `The piano: ${n} of ${m} keys are clean`, alt: C ? `Positions with a 1: ${s.bits.map((x, i) => x ? i : -1).filter(i => i >= 0).join(", ") || "none"}` : `Clean keys: ${s.bits.map((x, i) => x ? i + 1 : 0).filter(Boolean).join(", ") || "none"}` },
        { t: "cells", k: "tunes", can: C ? "Press an item to check it" : "Press a tune to look at its keys", cap: C ? "Items and their positions. A tick: added" : "Tunes and their keys. A tick: Nia played it", items: inp.tunes.map(t => ({ k: t, v: t, sub: uniq(places(t, inp)).map(p => C ? p : p + 1).join(", "), cls: s.played.includes(t) ? "ok" : t === s.asked && s.mode ? "on" : "", tap: "ask:" + t, lbl: C ? `Check ${t}` : `Look at the keys of ${t}` })) },
        { t: "vars", k: "sum", more: true, items: [[C ? "sum(bits)" : "Clean keys", `${n} of ${m}`], [C ? "True for 1,000 other items" : "Maybe for 1,000 other tunes", wrongOf(s, inp), "on"]] },
      ];
    },
    goals: [
      { n: { e: "Get a maybe for a second tune that was never played", c: "Get True for a second item that was never added" }, hint: { e: "More clean keys mean more wrong maybes. Which tunes clean keys that are still dusty?", c: "More ones mean more false positives. Which items set bits that are still 0?" }, how: { e: "Nia plays \"moon\" again and then \"sea\". Now all three keys of \"swan\" are clean, each from another tune, although she never played it.", c: "It adds \"moon\" again and then \"sea\". Now all three bits of \"swan\" are 1, each set by another item, although it was never added." }, ok: x => x.s.fooled.length > 1, by: { inp: { m: 16, k: 3, tunes: TUNES }, acts: ["ask:moon", "play:moon", "ask:sea", "play:sea", "ask:swan"] } },
      { n: { e: "Get a wrong \"surely not\" for a second tune that was played and not hidden", c: "Get a wrong False for a second item that was added and not removed" }, hint: { e: "Hiding a tune also puts dust on keys that others need. Which two tunes share a key?", c: "Removing an item also clears bits that others need. Which two items share a bit?" }, how: { e: "Nia plays \"snow\" and then hides \"rose\". Both need key 7. Now it's dusty, so \"snow\" looks as if it had never been played.", c: "It adds \"snow\" and removes \"rose\". Both need bit 6. Now it's 0, so the filter says that \"snow\" was never added." }, ok: x => x.s.lied.length > 1, by: { inp: { m: 16, k: 3, tunes: TUNES }, acts: ["ask:snow", "play:snow", "ask:rose", "hide:rose", "ask:snow"] } },
      { n: { e: "Get a piano that says maybe to every tune in the world", c: "Get a filter that returns True for every item in the world" }, hint: { e: "No key may stay dusty. Does a short piano or a long one get there sooner?", c: "No bit may stay 0. Does a short filter or a long one get there sooner?" }, how: { e: "The piano has only 8 keys, and Nia plays two more tunes. Now all keys are clean, so no dusty key is left that could prove a \"no\".", c: "It uses only 8 bits and adds two more items. Now all bits are 1, so no 0 is left that could prove a \"no\"." }, ok: x => x.s.bits.every(Boolean), by: { inp: { m: 8, k: 3, tunes: TUNES }, acts: ["ask:moon", "play:moon", "ask:snow", "play:snow"] } },
    ],
    think: ["Ask of every quick check: <b>which answer is certain?</b> Here it is the no, because an item that was added has set all of its bits. The maybe is only a hint.", "Let the no save you the work, and check every maybe exactly, for example with a look at the disk. Then a wrong maybe costs a little time, but never gives a wrong result.", "An exact list grows with every item and with the length of its name. A filter keeps its size, and pays for that with wrong maybes.", "Plan before you start. A filter that is too small fills up, and then it says maybe to everything. And if items have to be removed again, each position needs a small counter instead of a bit."],
    life: ["Fresh snow in front of a door: no footprints means that nobody has come since it fell. Footprints only say that somebody came, not who it was.", "A jar that is still sealed was surely not used for the soup. An open jar was used for something, perhaps for the soup.", "A browser can keep a small filter of dangerous addresses. After a no it opens the page, and only a maybe has to be looked up in the big list."],
    map: [["Key 1, key 2, key 3", "<code>bits[0]</code>, <code>bits[1]</code>, <code>bits[2]</code>"], ["Dusty or clean", "0 or 1"], ["A tune", "An item, for example a web address"], ["The keys that a tune needs", "<code>positions(item)</code>, worked out with a hash function"], ["Nia plays a tune", "<code>add(item)</code>"], ["You look at the keys of a tune", "<code>might_contain(item)</code>"], ["\"Surely not\" and \"maybe\"", "<code>False</code> and <code>True</code>"], ["Nia puts dust back", "<code>remove(item)</code>, which a plain Bloom filter must not have"]],
    limit: "Real dust comes back by itself, but a bit stays 1 until the filter is emptied. This filter is tiny: real ones have thousands or millions of bits. With about 10 bits and 7 positions for each item, only about 1 in 100 new items gets a wrong maybe. And this program takes one byte of the hash for each position, which is only enough for up to 256 bits.",
    py: (inp, acts) => `b, out, now = Bloom(${inp.m}, ${inp.k}), [], set()
for a in ${JSON.stringify(script(inp).concat(acts))}:
    what, _, item = a.partition(":")
    if what == "play": b.add(item); now.add(item)
    elif what == "ask": out.append(b.might_contain(item))
    elif what == "rate": out.append(sum(b.might_contain(f"tune {i}") for i in range(${OTHERS})))
    elif item in now: b.remove(item); now.discard(item)
RESULT = [out, b.bits]`,
    out: R => { const s = R.steps[R.steps.length - 1].s; return [s.out, s.bits]; },
  });
})();
}
// ==== hld.scheduler ====
{
// A claim on a job that runs out by itself (a lease): too short for a slow worker, too long after a crash. Heartbeats help, and a key makes a second run harmless.
(() => {
  const co = t => `<code>${t}</code>`, num = n => ["none", "one", "two", "three", "all"][n];
  const clock = t => `${10 + Math.floor(t / 6)}:${t % 6}0`, NONE = 7, DAY = 144, END = 9, DUE = 6;   // one tick is ten minutes; a lease of 7 means: no end
  const DAYS = ["quick", "slow", "home", "asleep"], IS = { quick: ["is quick", "is fast"], slow: ["is slow", "is slow"], home: ["goes home", "crashes"], asleep: ["falls asleep", "freezes"] };
  const ticks = lease => lease === NONE ? 99 : lease, up = (day, t) => day === "home" ? t < 1 : day === "asleep" ? t < 1 || t > 5 : true;

  // one day, tick by tick: a is Amira (worker w1), whose day can go wrong, b is Bruno (w2), who looks at the board every tick
  function live({ lease, beat, tag }, day) {
    const W = { a: { left: 0 }, b: { left: 0 } }, job = { due: 0, owner: null, until: 0 }, out = [], pills = [], claims = [], looks = []; let done = false;
    for (let t = 0; t < END; t++) {
      const ev = {}, lines = [];
      for (const k of ["a", "b"]) {
        const w = W[k]; lines.push(19, 20);
        if (!w.left) {
          lines.push(21, 6);
          if (job.due <= t && job.until <= t) { lines.push(7, 8); if (job.owner) claims[claims.length - 1].b = t; job.owner = k; job.until = t + ticks(lease); w.left = k === "a" && day === "slow" ? 6 : 2; claims.push({ who: k, a: t, b: job.until }); looks.push({ who: k, a: t, b: null }); ev[k] = "claim"; }
        } else {
          lines.push(22);
          if (up(k === "a" ? day : "quick", t)) {
            w.left--; lines.push(23, 24);
            if (!w.left) {
              const again = done, own = job.owner === k; lines.push(25, 11); if (!(tag && done)) { lines.push(12, 13); pills.push(t); done = true; } lines.push(14);
              if (own) { lines.push(15, 16); claims[claims.length - 1].b = t; job.due += DAY; job.owner = null; job.until = 0; }
              looks.find(x => x.who === k && x.b === null).b = t; ev[k] = again ? tag ? "tag" : "second" : own ? "pill" : "late";
            } else { lines.push(26); if (beat && job.owner === k) { lines.push(27); job.until = t + ticks(lease); claims[claims.length - 1].b = job.until; ev[k] = "beat"; } }
          }
        }
      }
      if (day === "home" && t === 1) ev.a = "home"; if (day === "asleep" && t === 1) ev.a = "sleep"; if (day === "asleep" && t === 6) ev.a = "wake";
      out.push({ t, ev, lines, job: { ...job }, pills: pills.slice(), claims: claims.map(x => ({ ...x })), looks: looks.map(x => ({ ...x })), busy: [!!W.a.left, !!W.b.left] });
    }
    return { out, pills, looks: looks.length, log: out.map(x => [x.job.owner && { a: "w1", b: "w2" }[x.job.owner], x.job.until, x.pills.length]) };
  }
  const good = R => R.pills.length === 1 && R.pills[0] <= DUE, all = rules => DAYS.map(d => ({ d, ...live(rules, d) }));
  const rules = ({ lease, beat, tag }) => ({ lease, beat: beat === "yes" || beat === true, tag: tag === "yes" || tag === true });

  // the question at the moment when the time is up and the first one isn't back
  const WHO = { q: { e: "It's 10:30, and Amira isn't back. What does Bruno know about her?", c: "At tick 3 the lease has run out, and w1 hasn't finished. What does w2 know about w1?" }, opts: [{ e: "She has gone home", c: "It has crashed" }, { e: "She's still looking", c: "It's still working" }, { e: "Nothing: it could be either", c: "Nothing: it could be either" }], a: 2,
    why: { e: "From the door, a slow search looks just like one that was given up. All that Bruno sees is the board.", c: "From outside, a slow worker looks just like a dead one. All that w2 sees is the row." } };

  // the demonstration: two days with the same rules, a name with an end and a tag. On the first one Amira is called home, on the second one she is only slow
  function first(inp, add) {
    const r = { lease: 3, beat: false, tag: true }, R = ["home", "slow"].map(day => ({ day, ...live(r, day) }));
    const st = (d, t, x) => ({ ...R[d].out[t], day: R[d].day, rules: r, ...x }), L = (d, ...T) => T.flatMap(t => R[d].out[t].lines);
    add(L(0, 0), st(0, 0), "Only one person should look for Minka, so Amira writes on the board: \"Amira, until 10:30\". That means: if I'm not back by then, somebody else may go. Bruno waits at the door.", `The job ${co("invoices")} is due at tick 0. The row is free, so w1 claims it for a limited time: ${co("lease_until = now + LEASE")}, and LEASE is 3. That's a <b>lease</b>: at tick 3 it runs out by itself.`);
    add(L(0, 1), st(0, 1), "At ten past ten Amira is called home and leaves in a hurry. Her name stays on the board, because nobody at the door knows that she's gone.", `w1 crashes. The row still says ${co("owner = w1")}, because a dead worker can't clean up after itself.`);
    add(L(0, 3), st(0, 3), "At 10:30 Amira's time is up. So Bruno writes his own name there and goes. He doesn't have to know why she isn't back.", `At tick 3 ${co("lease_until &lt;= now")} is true, so w2 claims the job. Nobody had to find out that w1 is dead.`);
    add(L(0, 5), st(0, 5), "At 10:50 Bruno finds Minka and gives her the pill. He also turns the tag on her collar to \"today\". Everybody who finds her can read there that she has had it.", `At tick 5 w2 sends the invoices and puts the key of this run into ${co("done")}. Then it frees the row, and ${co("next_run_at += DAY")} plans the next day.`);
    add(L(1, 3), st(1, 3), "The next day Amira is only slow: Minka has hidden well. But the board looks the same as yesterday, so at 10:30 Bruno goes too. Now two people look for one cat.", `The next day w1 is only slow. But the row looks the same as yesterday, so at tick 3 w2 claims the job too. Now two workers run one job.`, WHO);
    add(L(1, 5), st(1, 5), "At 10:50 Bruno finds Minka, gives her the pill and turns the tag to \"today\". Amira doesn't know that, and goes on looking.", `At tick 5 w2 sends the invoices and puts the key into ${co("done")}. w1 doesn't know that, and goes on working.`);
    add(L(1, 6), st(1, 6), "At 11:00 Amira finds Minka too. But the tag says \"today\", so Minka gets no second pill.", `At tick 6 w1 wants to send the invoices too. But it looks up its key first, and the key is in ${co("done")}. So nothing is sent twice: the job is <b>idempotent</b>.`,
      { q: { e: "At 11:00 Amira finds Minka too. How many pills does Minka get today?", c: "At tick 6 w1 is done as well. How often do the invoices go out?" }, opts: [{ e: "None", c: "Never" }, { e: "One", c: "Once" }, { e: "Two", c: "Twice" }], a: 1, why: { e: "Amira looks at the tag before she gives a pill. It says \"today\", so the second visit does no harm.", c: "The run looks up its key before it sends anything. The key is in done, so the second run changes nothing." } });
    add(null, { ...st(1, 8), end: true }, "One pill on both days. The time behind the name lets somebody else go when the first one doesn't come back. The tag makes sure that two visits do no harm.", `The invoices went out once on both days. The lease lets another worker take over after a crash. The key makes sure that a second run changes nothing.`);
    return [...R.map(x => x.log), all(rules(inp)).map(x => x.pills)];
  }

  // one day with the learner's own rules
  function own(inp, add) {
    const r = rules(inp), { day } = inp, R = live(r, day), none = r.lease === NONE, st = (t, x) => ({ ...R.out[t], day, rules: r, ...x }), P = R.pills, over = R.out.findIndex(x => x.ev.b === "claim"), gone = day === "home" || day === "asleep";
    const plan = { quick: ["Amira needs 20 minutes today.", "w1 needs 2 ticks this time."], slow: ["Minka has hidden well, and Amira needs a whole hour today.", "w1 is slow this time: it needs 6 ticks."], home: ["At ten past ten Amira is called home, and she won't come back.", "w1 crashes before tick 1."], asleep: ["From 10:10 to 11:00 Amira sleeps in the hay. Then she goes on looking.", "w1 freezes before tick 1 and wakes up at tick 6."] }[day];
    add(R.out[0].lines, st(0), `Amira writes ${none ? "her name on the board, without a time," : `"Amira, until ${clock(r.lease)}" on the board`} and goes looking. ${r.beat ? none ? "She'll send a message every ten minutes, but there's no end to move." : "She'll send a message every ten minutes, and each one moves the end." : none ? "The name stays there until she wipes it away." : "If she isn't back by then, Bruno goes."}`,
      `w1 claims the job: ${co("owner = w1")} and ${co(`lease_until = ${ticks(r.lease)}`)}${none ? ", as good as no end" : ""}. ${r.beat ? "It will renew the lease in every tick in which it's awake." : none ? "Only w1 can free the row again." : `At tick ${r.lease} the lease runs out.`}`);
    const why = !P.length ? { e: "Amira's name has no end, so Bruno may never go.", c: "The claim has no end, so w2 may never take over." }
      : P.length > 1 ? { e: `At ${clock(over)} Amira's time is up, so Bruno goes. But she hasn't given up: both find Minka.`, c: `At tick ${over} the lease has run out, so w2 takes over. But w1 isn't dead: both run the job.` }
      : over < 0 ? { e: none ? "Her name has no end, so only Amira looks for Minka." : day === "asleep" ? "She wakes up just in time to send a message, so Bruno never has to go." : r.beat && day === "slow" ? "Each message moves the end, so Bruno never has to go." : "Amira finds Minka in time, so Bruno never has to go.", c: none ? "The claim has no end, so only w1 runs the job." : day === "asleep" ? "It wakes up just in time to renew its lease, so w2 never takes over." : r.beat && day === "slow" ? "Each heartbeat renews the lease, so w2 never takes over." : "w1 is done in time, so w2 never takes over." }
      : day === "home" ? { e: `Amira can't come back, so only Bruno finds Minka. He goes at ${clock(over)}.`, c: `w1 is dead, so only w2 runs the job. It takes over at tick ${over}.` } : { e: "Both find Minka, but the second one sees on the tag that she's had today's pill.", c: "Both run the job, but the second one finds the key in done." };
    const Q = { q: { e: `${plan[0]} How many pills will Minka get?`, c: `${plan[1]} How often will the invoices go out?` }, opts: [{ e: "None", c: "Never" }, { e: "One", c: "Once" }, { e: "Two", c: "Twice" }], a: P.length, why };
    const SAME = { q: { e: `Bruno has given Minka her pill. Now Amira finds her too${r.tag ? ", and looks at the tag" : ", and there's no tag"}. What does Amira do?`, c: `w2 has sent the invoices. Now w1 is done too${r.tag ? ", and looks up its key" : ", and it doesn't look up a key"}. What does w1 do?` }, opts: [{ e: "She gives her no pill: Minka has had it", c: "It sends nothing: they have gone out" }, { e: "She gives her a pill: nothing shows that she's had one", c: "It sends them: nothing shows that they have gone out" }], a: r.tag ? 0 : 1,
      why: r.tag ? { e: "The tag says \"today\", and everybody who finds Minka can read it.", c: "The key is in done, and every run looks there first." } : { e: "A cat can't say that she has had her pill, and Amira knows nothing about Bruno. Only a tag on the collar could tell her.", c: "w1 knows nothing about w2. Only a key that both look up could tell it." } };
    let asked = false, moved = false; const step = (t, e, c, ask) => { add(R.out[t].lines, st(t), e, c, asked ? ask || null : Q); asked = true; };
    R.out.forEach(({ t, ev, job, busy }) => {
      if (!t) return; const E = [], C = [], T = clock(t);
      if (ev.a === "beat" && !moved) { moved = true; E.push(none ? "Amira sends \"Still looking!\", but her name has no end that could be moved." : `Amira sends "Still looking!", so Bruno moves the end on the board to ${clock(job.until)}.`); C.push(`w1 is awake and still the owner, so its heartbeat moves ${co("lease_until")} to ${job.until}.`); }
      if (ev.a === "home") { E.push(`Amira is called home and leaves in a hurry. ${r.beat ? "So no message comes at 10:10, and nobody at the door knows why." : "Nobody at the door knows about it."}`); C.push(`w1 crashes. ${r.beat ? "So no heartbeat comes at tick 1, and nobody knows why." : "The row doesn't change, so w2 knows nothing about it."}`); }
      if (ev.a === "sleep") { E.push(`Amira sits down in the hay and falls asleep. ${r.beat ? "So no message comes at 10:10, and nobody at the door knows why." : "Nobody at the door knows about it."}`); C.push(`w1 freezes, for example in a long garbage collection. ${r.beat ? "So no heartbeat comes at tick 1, and nobody knows why." : "The row doesn't change, so w2 knows nothing about it."}`); }
      if (ev.a === "wake") { const just = r.beat && !none && job.owner === "a"; E.push(`Amira wakes up and goes on looking, as if nothing had happened.${just ? " Her message comes in the very minute in which her time is up." : ""}`); C.push(`w1 wakes up and goes on, as if nothing had happened.${just ? " Its heartbeat comes in the very tick in which the lease runs out." : ""}`); }
      if (ev.a === "pill") { E.push(`At ${T} Amira finds Minka: one pill${r.tag ? ", and she turns the tag to today" : ""}. On the board she writes the next time, tomorrow at 10:00.`); C.push(`w1 sends the invoices${r.tag ? `, notes the key in ${co("done")}` : ""} and is still the owner: ${co("next_run_at += DAY")}, and the row is free.`); }
      if (ev.a === "late") { E.push(`At ${T} Amira finds Minka and gives her the pill${r.tag ? ", and she turns the tag to today" : ""}. But it's Bruno's name on the board now, and he's still looking.`); C.push(`w1 sends the invoices${r.tag ? ` and notes the key in ${co("done")}` : ""}, but ${co("job.owner")} is w2 now. So w1 can't finish the job, and w2 goes on.`); }
      if (ev.b === "claim") { E.push(ev.a === "wake" ? "At this very moment her time is up, and Bruno goes too." : `At ${T} Amira's time on the board is up. Bruno writes his own name there and goes${busy[0] && !gone ? ", although she's still looking" : ""}.`); C.push(ev.a === "wake" ? "In the same tick its lease has run out, and w2 claims the job." : `At tick ${t} ${co("lease_until &lt;= now")} is true, so w2 claims the job${busy[0] && !gone ? ", although w1 is still busy with it" : ""}.`); }
      if (ev.b === "pill") { E.push(`At ${T} Bruno finds Minka: one pill${r.tag ? ", and he turns the tag to today" : ""}. On the board he writes the next time, tomorrow at 10:00.`); C.push(`w2 sends the invoices${r.tag ? `, notes the key in ${co("done")}` : ""} and is still the owner: ${co("next_run_at += DAY")}, and the row is free.`); }
      for (const [k, n, w] of [["a", "Amira", "w1"], ["b", "Bruno", "w2"]]) {
        if (ev[k] === "second") { E.push(`At ${T} ${n} finds Minka too. A cat can't say "I've had mine", so she gets a second pill.`); C.push(`${w} runs the job as well and sends the invoices a second time. Nothing told it that they had gone out.`); }
        if (ev[k] === "tag") { E.push(`At ${T} ${n} finds Minka too. But the tag says that she's had today's pill, so nothing more happens.`); C.push(`${w} runs the job as well, but its key is in ${co("done")}. So the second run changes nothing: the job is <b>idempotent</b>.`); }
      }
      if (E.length) step(t, E.join(" "), C.join(" "), ev.b === "claim" && t === 3 ? WHO : ["second", "tag"].includes(ev.a) ? SAME : null);
    });
    if (!P.length) step(8, "It's 11:20, and Amira's name is still on the board. It will keep everybody away until somebody wipes it off.", "Tick 8, and the claim still holds. No other worker will ever take the job.");
    const A = all(r), g = A.filter(good).length, waste = A[1].looks > 1, two = R.looks > 1;
    const e = !P.length ? "No pill today: a name without an end stops everybody else." : P.length > 1 ? `Two pills, at ${clock(P[0])} and ${clock(P[1])}: whoever came second couldn't know about the first one.` : P[0] > DUE ? `One pill, but too late, at ${clock(P[0])}: ${day === "home" ? "Bruno had to wait until Amira's time was up" : "Amira slept, and her name kept Bruno away for too long"}.` : `One pill, at ${clock(P[0])}${two && day !== "home" ? ", although both of them found Minka" : ""}.`;
    const c = !P.length ? "The invoices never go out: a claim without an end stops all the others." : P.length > 1 ? `The invoices went out twice, at ticks ${P[0]} and ${P[1]}: nothing told the second run about the first one.` : P[0] > DUE ? `The invoices went out once, but too late, at tick ${P[0]}: ${day === "home" ? "w2 had to wait until the lease ran out" : "w1 was frozen, and its claim kept w2 away for too long"}.` : `The invoices went out once, at tick ${P[0]}${two && day !== "home" ? ", although both workers ran the job" : ""}.`;
    add(null, st(8, { end: true }), `${e} With these rules ${g === 4 ? "all four kinds of days end well" : `${num(g)} of the four kinds of days end well`}${g === 4 && waste ? ", but on a slow day two people look for one cat" : ""}.`, `${c} With these rules ${g === 4 ? "all four cases end well" : `${num(g)} of the four cases end well`}${g === 4 && waste ? ", but when w1 is slow, both workers do the same work" : ""}.`);
    return [R.log, A.map(x => x.pills)];
  }

  PLAY({
    id: "hld.scheduler",
    name: { e: "One pill a day, two helpers. How does it stay one?", c: "A lease for every job: is the worker slow, or dead?" },
    aim: { e: "Find out how a job gets done even if somebody disappears, and never does harm twice.", c: "Find out how a job survives a crash, and why it may run twice without harm." },
    link: { e: "The pill is the job, Amira and Bruno are the workers. A name with an end is a lease. The tag makes the job idempotent: doing it twice does no harm.", c: "A worker claims a job with a lease. When it runs out, another worker may take over, even if the first one is only slow. So every run looks up its key before it acts." },
    story: { e: "Minka the cat needs one pill a day, by 11:00. Whoever goes to look for her writes their name on the board at the door.", c: "Two workers share one table of jobs. Before a worker runs a job, it writes its name into the row." },
    task: { e: "Find out how Minka gets one pill, whatever happens to Amira.", c: "Find out how the invoices go out once, whatever happens to w1." },
    press: { e: "Press Amira, and her day goes differently. At the end, press an eye in the table to see that day.", c: "Press w1, and something else happens to it. At the end, press an eye in the table to see that case." },
    watch: { e: "What Bruno can see from the door, and what he can't. The board is all he has.", c: "What w2 can see, and what it can't. The row in the table is all it has." },
    got: { e: "From the door, slow and gone look the same. So a name needs an end, or one person who disappears stops everybody. Then two people can find the cat, so a second visit must do no harm.", c: "From outside, slow and dead look the same. So a claim is a lease that runs out. Then a job can run twice, so a second run must change nothing." },
    quiz: { q: { e: "Ana goes to water the school's plants, but she is slow. Her time on the list runs out, so Ben waters them too. What keeps the plants from getting water twice?", c: "A lease runs out while w1 is only slow, so w2 runs the same job. What keeps the customer from getting the same email twice?" },
      opts: [{ e: "The list: only one name stands on it at a time", c: "The lease: only one worker can hold it at a time" }, { e: "A mark on each pot: watered today", c: "A note for each email: this one was sent" }, { e: "Nothing: two visits always mean twice the water", c: "Nothing: two runs always send two emails" }], a: 1,
      why: { e: "The list can't stop Ana, who is still on her way. A mark at the plant itself shows whoever comes second that it's done.", c: "The lease can't stop w1, which is still running. A key that every run looks up first makes the second run harmless." } },
    start: { lease: 3, beat: "no", tag: "yes", day: "slow", first: true },
    turn: { inp: { lease: 3, beat: "no", tag: "no", day: "slow", first: false }, e: "Another slow day, but this time Minka has no tag on her collar. How many pills does she get?", c: "w1 is slow again, but this time no run looks up a key. How often do the invoices go out?" },
    inputs: [
      { k: "lease", n: { e: "Time behind the name", c: "LEASE" }, t: "pick", num: true, opts: [[2, { e: "20 min", c: "2" }], [3, { e: "30 min", c: "3" }], [6, { e: "1 hour", c: "6" }], [NONE, { e: "no end", c: "99" }]] },
      { k: "beat", n: { e: "A message every ten minutes", c: "BEAT" }, t: "pick", opts: [["no", { e: "No", c: "False" }], ["yes", { e: "Yes", c: "True" }]] },
      { k: "tag", n: { e: "A tag on the collar", c: "KEY" }, t: "pick", opts: [["no", { e: "No", c: "False" }], ["yes", { e: "Yes", c: "True" }]] },
      { k: "day", n: { e: "Amira", c: "w1" }, t: "pick", opts: DAYS.map(d => [d, { e: IS[d][0], c: IS[d][1] }]) },
    ],
    fix(n) { n.first = false; return n; },
    check: () => "",
    tries: [
      { n: { e: "A name without an end, and she goes home", c: "A claim without an end, and a crash" }, inp: { lease: NONE, beat: "no", tag: "no", day: "home", first: false } },
      { n: { e: "Messages, but Amira falls asleep", c: "Heartbeats, but w1 freezes" }, inp: { lease: 3, beat: "yes", tag: "no", day: "asleep", first: false } },
      { n: { e: "A whole hour, with messages", c: "A long lease with heartbeats" }, inp: { lease: 6, beat: "yes", tag: "no", day: "home", first: false } },
    ],
    random: r => ({ lease: [2, 3, 6, NONE][Math.floor(r() * 4)], beat: r() < .5 ? "yes" : "no", tag: r() < .4 ? "yes" : "no", day: DAYS[Math.floor(r() * 4)], first: false }),
    hint: { e: "Change a rule on the last step, and the table shows at once how the four kinds of days end.", c: "Change a rule on the last step, and the table shows at once how the four cases end." },
    code: ({ lease, beat, tag }) => `LEASE = ${lease === NONE ? "99   # ticks: as good as no end" : lease + "    # ticks until a claim runs out"}
BEAT = ${beat === "yes" ? "True  # a busy worker renews its claim" : "False # True: a busy worker renews its claim"}
KEY = ${tag === "yes" ? "True   # a run looks up its key first" : "False  # True: a run looks up its key first"}

def claim(job, w, now):
    if job.next_run_at <= now and job.lease_until <= now:
        job.owner, job.lease_until = w, now + LEASE
        w.start(job.name, job.next_run_at)  # its key

def run(job, w):
    if not (KEY and w.key in done):
        send_invoices(w.key)
        done.add(w.key)
    if job.owner is w:  # not if another one took over
        job.next_run_at += DAY  # from the plan, not now
        job.owner, job.lease_until = None, 0

def tick(job, workers, now):
    for w in workers:
        if not w.busy:
            claim(job, w, now)
        elif w.up(now):  # not crashed, not frozen
            w.left -= 1
            if w.left == 0:
                run(job, w)
            elif BEAT and job.owner is w:  # heartbeat
                job.lease_until = now + LEASE`,
    run: (inp, add) => inp.first ? first(inp, add) : own(inp, add),
    tap(k, s, inp) { inp.day = k === "a" ? DAYS[(DAYS.indexOf(inp.day) + 1) % 4] : k.slice(2); inp.first = false; return { inp }; },
    draw(s, { inp, code: C }) {
      const { t, job, day, rules: r, pills, ev } = s, [A, B] = C ? ["w1", "w2"] : ["Amira", "Bruno"], none = r.lease === NONE, name = job.owner && { a: A, b: B }[job.owner];
      const out = [lanes(s, C)];
      if (s.end) { const L = all(r); return [...out, { t: "table", k: "days", can: C ? "Press an eye to see that case" : "Press an eye to see that day", cap: C ? "The same rules, four cases. Due by tick 6" : "The same rules, four kinds of days. Pill by 11:00", cols: C ? ["If w1 …", "run by", "sent at tick"] : ["If Amira …", "who looks", "pill at"],
        rows: L.map(x => ({ k: x.d, cells: [IS[x.d][C ? 1 : 0], x.looks > 1 ? "both" : A, !x.pills.length ? C ? "never" : "no pill" : `${x.pills.length > 1 ? "two: " : x.pills[0] > DUE ? "late: " : ""}${x.pills.map(p => C ? p : clock(p)).join(", ")}`], cls: good(x) ? "ok" : "bad", tap: "d:" + x.d, ic: "eye", lbl: `${A} ${IS[x.d][C ? 1 : 0]}: show how that goes` })) }]; }
      const found = k => ["pill", "second", "tag", "late"].includes(ev[k]), was = k => s.looks.some(x => x.who === k && x.b !== null), stA = day === "home" && t > 0 ? "home" : day === "asleep" && t > 0 && t < 6 ? "asleep" : found("a") ? "found" : s.busy[0] ? "look" : "back", stB = found("b") ? "found" : s.busy[1] ? "look" : was("b") ? "back" : "wait";
      const W = { home: ["went home", "crashed"], asleep: ["asleep", "frozen"], found: ["found her", "done"], look: ["is looking", "running"], back: ["is back", "idle"], wait: ["waits", "idle"] }, cls = { home: "dim", asleep: "wait", found: "ok", look: "on", back: "", wait: "" };
      const UP = 25, LOW = 105, door = stA === "back" && (stB === "back" || stB === "wait"), a = stA === "found" ? [262, LOW] : stA === "back" ? [door ? 36 : 66, LOW] : [270, UP], b = stB === "found" ? [262, LOW] : stB === "look" ? [196, LOW] : [door ? 100 : 66, LOW], n = pills.length, late = pills[0] > DUE, sees = job.owner ? `${name}${none ? "" : C ? `, until ${job.until}` : `, until ${clock(job.until)}`}` : C ? "next: tick 144" : "next: tomorrow";
      const nodes = [
        { k: "w0", x: 142, y: 2, v: "", hide: true }, { k: "w1", x: 142, y: 156, v: "", hide: true },
        { k: "board", box: true, bw: 124, x: 66, y: UP, v: sees, sub: C ? "the row of the job" : "the board at the door", cls: job.owner ? "seen" : "" },
        { k: "cat", pic: C ? "envelope" : "cat", pw: 44, x: 327, y: LOW, v: C ? "invoices" : "Minka", sub: C ? n ? n > 1 ? "sent twice" : late ? "sent late" : "sent once" : "not sent" : n ? n > 1 ? "two pills" : late ? "one pill, late" : "one pill" : "no pill yet", cls: n > 1 || late ? "bad" : n ? "ok" : "" },
        { k: "a", pic: C ? "robot" : "woman", pw: 42, x: a[0], y: a[1], v: A, sub: W[stA][C ? 1 : 0], cls: cls[stA], tap: "a", lbl: `${A}, ${W[stA][C ? 1 : 0]}. Press to let something else happen` },
        { k: "b", pic: C ? "robot" : "man", pw: 42, x: b[0], y: b[1], v: B, sub: W[stB][C ? 1 : 0], cls: cls[stB] },
        ...(r.tag ? [{ k: "tag", pic: C ? "key" : "tag", pw: 24, x: 331, y: 63, lab: "top", v: n ? C ? "in done" : "today" : C ? "no key" : "yesterday", cls: n ? "seen" : "" }] : []),
      ];
      const msgs = ev.a === "beat" ? [{ k: "m" + t, a: "a", b: "board", v: C ? "heartbeat" : "Still looking!", stop: .55 }] : [];
      return [{ t: "graph", k: "farm", h: 160, mw: 480, cap: C ? `Tick ${t}. On the left is all that w2 can see` : `${clock(t)}. On the left is all that Bruno can see`, alt: C ? "The row of the job and w2 on the left, w1 and the invoices on the right" : "The board and Bruno at the door on the left, Amira and the cat on the farm on the right", nodes, edges: [{ a: "w0", b: "w1", cls: "dim" }], msgs }, ...out,
        { t: "vars", k: "row", more: true, cap: C ? "The row of the job, and the keys that are done" : "All that is written down", items: C ? [["next_run_at", String(job.due)], ["owner", name || "None"], ["lease_until", String(job.until)], ["done", r.tag || n ? n ? "{(invoices, 0)}" : "{}" : "{}"]] : [["next pill", job.due ? "tomorrow 10:00" : "today 10:00"], ["name", name || "none"], ["until", !name ? "none" : none ? "no end" : clock(job.until)], ...(r.tag ? [["tag", n ? "today" : "yesterday"]] : [])] }];
    },
    goals: [
      { n: { e: "With only a time on the board, no messages and no tag: one pill when Amira is slow, and one when she goes home", c: "With only a LEASE, while BEAT and KEY are False: exactly one run for a slow worker, and one after a crash" }, hint: { e: "How long does Amira look on a slow day? Her time on the board must not end before that.", c: "How many ticks does a slow w1 need? Its lease must not run out before that." }, how: { e: "The name counts for a whole hour, so on a slow day Bruno never goes. When she goes home, he goes at 11:00: one pill, but late.", c: "LEASE is 6, as long as a slow run. So w2 only takes over after a crash, at tick 6: one run, but it's too late." }, ok: x => x.end && !x.inp.first && x.inp.beat === "no" && x.inp.tag === "no" && [1, 2].every(i => x.result[1][i].length === 1), by: { inp: { lease: 6, beat: "no", tag: "no", day: "home", first: false } } },
      { n: { e: "Amira falls asleep, there's no tag, and Minka still gets only one pill. Then see what that costs on the other days", c: "w1 freezes, KEY is False, and the invoices still go out only once. Then see what that costs after a crash" }, hint: { e: "Bruno must not go while Amira sleeps. What does her name on the board need for that?", c: "w2 must not take over while w1 is frozen. What does the lease need for that?" }, how: { e: "Her name has no end, so Bruno never goes, and only Amira gives a pill. The price: on a day when she goes home, Minka gets none.", c: "The claim has no end, so w2 never takes over, and only w1 sends. The price: after a crash, the invoices never go out." }, ok: x => x.end && !x.inp.first && x.inp.day === "asleep" && x.inp.tag === "no" && x.result[1][3].length === 1, by: { inp: { lease: NONE, beat: "no", tag: "no", day: "asleep", first: false } } },
      { n: { e: "All four kinds of days end well, and on a slow day Bruno can stay at the door", c: "All four cases end well, and a slow w1 doesn't make w2 do the work again" }, hint: { e: "On a slow day, what could tell Bruno that Amira is still looking?", c: "What could tell w2 that a slow w1 is still working?" }, how: { e: "It adds messages: while Amira is looking, each one moves her end, so Bruno stays. If she falls asleep, he goes, and the tag stops a second pill.", c: "It adds heartbeats: while w1 works, each one renews its lease, so w2 stays away. If w1 freezes, w2 takes over, and the key stops a second run." }, ok: x => x.end && !x.inp.first && all(rules(x.inp)).every(good) && live(rules(x.inp), "slow").looks === 1, by: { inp: { lease: 3, beat: "yes", tag: "yes", day: "slow", first: false } } },
    ],
    think: ["From outside, slow and gone look the same. So don't ask \"<b>is she still there?</b>\" but \"<b>until when does her name count?</b>\"", "A short time lets the next one go soon, a long one protects the slow. Signs of life give you both. Let the time last for about three of them, so that one lost message does no harm.", "Couldn't Amira check the board again before she gives the pill? She could fall asleep right after that look. Only a check at the place itself is safe: the tag on the collar. In a program, the service that the job calls checks the key.", "Count the next time from the plan, not from the moment it was done. Otherwise a daily job slides later and later."],
    life: ["Seats in an online ticket shop are yours for a few minutes. If you don't pay, they're free again, and nobody has to ask where you are.", "At some pools a towel keeps a deck chair only for a while. Otherwise the chairs of people who left would stay empty all day.", "A pill box has a compartment for each day. If Monday's is empty, nobody takes Monday's pill twice."],
    map: [["Minka's pill, every day at 10:00", "The job <code>invoices</code> with its <code>next_run_at</code>"], ["The board at the door", "The row in the table of jobs"], ["Amira and Bruno", "The workers <code>w1</code> and <code>w2</code>"], ["A name on the board", "The claim: <code>owner</code>"], ["\"Until 10:30\"", "The lease: <code>lease_until</code>"], ["\"Still looking!\"", "A heartbeat, which renews the lease"], ["Amira sleeps, then goes on", "A worker that freezes, for example in a long garbage collection"], ["The tag on the collar", "The idempotency key in <code>done</code>"]],
    limit: "This is one job, and two workers that look one after the other. In a real table two can look at the same moment, so checking and claiming must be one atomic step. Real schedulers also handle errors, retries, priorities and the rush at midnight. A worker could even crash between sending and noting the key, so it's safest when the receiver checks the key itself. The times are invented.",
    pre: `DAY, done, sent = 144, set(), []
class Job:
    def __init__(self, name): self.name, self.next_run_at, self.owner, self.lease_until = name, 0, None, 0
class Worker:
    def __init__(self, name, case): self.name, self.case, self.left, self.key = name, case, 0, None
    busy = property(lambda self: self.left > 0)
    def start(self, *key): self.key, self.left = key, 6 if self.case == "slow" else 2
    def up(self, now): return not (self.case == "home" and now > 0 or self.case == "asleep" and 0 < now < 6)
def send_invoices(key): sent.append(key)`,
    py: inp => `log_all, table = [], []
days = ${inp.first ? `[(3, False, True, "home"), (3, False, True, "slow")]` : `[(${ticks(inp.lease)}, ${inp.beat === "yes" ? "True" : "False"}, ${inp.tag === "yes" ? "True" : "False"}, "${inp.day}")]`}
for LEASE, BEAT, KEY, case in days + [(${ticks(inp.lease)}, ${inp.beat === "yes" ? "True" : "False"}, ${inp.tag === "yes" ? "True" : "False"}, d) for d in ("quick", "slow", "home", "asleep")]:
    job, team, log, times = Job("invoices"), [Worker("w1", case), Worker("w2", "quick")], [], []
    done.clear(); sent.clear()
    for now in range(${END}):
        before = len(sent)
        tick(job, team, now)
        log.append([job.owner and job.owner.name, job.lease_until, len(sent)])
        times += [now] * (len(sent) - before)
    log_all.append(log); table.append(times)
RESULT = ${inp.first ? "log_all[:2] + [table[2:]]" : "[log_all[0], table[1:]]"}`,
  });

  // the whole day on one line each: who was looking, whose name was on the board, and when a pill was given
  function lanes(s, C) {
    const { day, rules: r } = s, T = s.end ? END : s.t, u = C ? 1 : 10, cut = v => Math.min(v, T), none = r.lease === NONE, bar = (a, b, v, cls, k) => ({ a: a * u, b: b * u, v, cls, k });
    const L = s.looks.find(x => x.who === "a"), to = L.b === null ? T : L.b, mine = day === "home" ? [bar(0, cut(1), "", "on", "l"), ...(T > 1 ? [bar(1, Math.min(T, END), C ? "dead" : "gone", "dim", "g")] : [])] : day === "asleep" ? [bar(0, cut(1), "", "on", "l"), ...(T > 1 ? [bar(1, cut(6), C ? "frozen" : "asleep", "dim", "g")] : []), ...(T > 6 ? [bar(6, cut(to), "", "on", "l2")] : [])] : [bar(0, cut(to), "", "on", "l")];
    const theirs = s.looks.filter(x => x.who === "b").map((x, i) => bar(x.a, x.b === null ? T : x.b, "", "on", "b" + i)), names = s.claims.map((x, i) => bar(x.a, Math.min(END, x.b), x.who === "a" ? C ? "w1" : "Amira" : C ? "w2" : "Bruno", "", "c" + i));
    const ok = x => x.b > x.a, pill = s.pills.map((p, i) => bar(p, p + .6, i + 1, i || p > DUE ? "bad" : "ok", "p" + i));
    return { t: "time", k: "lanes", rh: 26, tick: u, cap: `${s.end ? `${C ? "w1" : "Amira"} ${IS[day][C ? 1 : 0]}. ` : ""}${C ? "Ticks" : "Minutes after 10:00"}`, alt: C ? "Who ran the job and whose lease it was, tick by tick" : "Who was looking and whose name was on the board, minute by minute", max: END * u, now: s.end ? null : s.t * u, lanes: [{ n: C ? "w1" : "Amira", bars: mine.filter(ok) }, { n: C ? "lease" : "board", bars: names.filter(ok) }, { n: C ? "w2" : "Bruno", bars: theirs.filter(ok) }, { n: C ? "sent" : "pills", bars: pill }] };
  }
})();
}
