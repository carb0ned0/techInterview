// Binary search: the first bus you can still catch, in a timetable that is already in order.
PLAY({
  id: "dsa.bsearch",
  name: { e: "Which bus can you still catch?", c: "Binary search: the first value ≥ target" },
  story: { e: "You reach the stop a few minutes after 8. The timetable is in order, so you don't have to read every line. Open it in the middle and throw away the half that can't help.", c: "The same picture as a sorted list. <code>lo</code> and <code>hi</code> mark the part that can still hold the answer, <code>mid</code> is the value being checked." },
  start: { a: [4, 9, 13, 18, 24, 31, 37, 42, 48, 55], t: 33 },
  inputs: [
    { k: "t", n: { e: "I arrive at", c: "target" }, t: "range", min: 0, max: 59, fmt: (v, code) => code ? v : "8:" + String(v).padStart(2, "0") },
    { k: "a", n: { e: "Minutes past 8", c: "a" }, t: "list", max: 60 },
  ],
  fix(n) { n.a = n.a.slice().sort((x, y) => x - y); return n; },
  check: n => !n.a.length ? "Give at least one bus." : n.a.length > 14 ? "At most 14 buses, so that the picture stays readable." : n.a.some(x => !Number.isInteger(x) || x < 0 || x > 59) ? "Use whole minutes from 0 to 59, with commas between them." : "",
  tries: [
    { n: "The very first one", inp: { a: [4, 9, 13, 18, 24, 31, 37, 42, 48, 55], t: 1 } },
    { n: { e: "Too late for all", c: "No such value" }, inp: { a: [4, 9, 13, 18, 24, 31, 37, 42, 48, 55], t: 58 } },
    { n: { e: "Several at 8:20", c: "Duplicates" }, inp: { a: [5, 12, 20, 20, 20, 20, 33, 47], t: 20 } },
  ],
  random(r) { const s = new Set(), n = 5 + Math.floor(r() * 8); while (s.size < n) s.add(Math.floor(r() * 60)); return { a: [...s].sort((x, y) => x - y), t: Math.floor(r() * 60) }; },
  hint: { e: "Press a bus to arrive at exactly that minute.", c: "Press a value to make it the target." },
  code: R`def first_at_least(a, target):
    lo, hi = 0, len(a)
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] >= target:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
  run({ a, t }, add) {
    const T = m => "8:" + String(m).padStart(2, "0");
    let lo = 0, hi = a.length, n = 0; const s = mid => ({ lo, hi, mid, n, done: false });
    add(2, s(null), `You arrive at ${T(t)}. ${a.length} buses are on the list, and any of them could be the one.`, `The answer is somewhere from <code>lo = 0</code> to <code>hi = ${a.length}</code>. <code>hi</code> starts one past the end, because "nothing is big enough" is also an answer.`);
    while (lo < hi) {
      const mid = (lo + hi) >> 1; n++;
      add([3, 4], s(mid), `Look only at the middle of what's left: the ${T(a[mid])} bus.`, `<code>mid = (${lo} + ${hi}) // 2 = ${mid}</code>, so look at <code>a[${mid}] = ${a[mid]}</code>.`,
        n === 1 ? { q: { e: "Which bus do you check first?", c: "Which index is checked first?" }, opts: [{ e: "The first one", c: "0" }, { e: "The one in the middle", c: String(mid) }, { e: "The last one", c: String(a.length - 1) }].filter((o, k, L) => L.findIndex(x => x.c === o.c) === k), get a() { return this.opts.findIndex(o => o.c === String(mid)); }, why: { e: "The middle one removes half of the list, whatever the answer turns out to be.", c: "Checking the middle halves the range either way." } } : null);
      const yes = a[mid] >= t, L = lo, H = hi;
      if (yes) hi = mid; else lo = mid + 1;
      add(yes ? [5, 6] : [5, 8], s(null),
        yes ? `${T(a[mid])} is not too early, so you can catch it. Every later bus is a longer wait, so forget those. ${lo < hi ? "But an earlier one might work too." : ""}` : `${T(a[mid])} has already left, and so has everything before it. Forget them all.`,
        yes ? `<code>${a[mid]} >= ${t}</code> is true, so the answer is at ${mid} or before it: <code>hi = ${mid}</code>.` : `<code>${a[mid]} >= ${t}</code> is false, so the answer is after ${mid}: <code>lo = ${mid + 1}</code>.`,
        n <= 3 ? { q: { e: `The bus at ${T(a[mid])}, and you arrive at ${T(t)}. Which part can you forget?`, c: `a[${mid}] = ${a[mid]} and target = ${t}. What changes?` }, opts: [{ e: "This bus and all earlier ones", c: `lo = ${mid + 1}` }, { e: "All later ones", c: `hi = ${mid}` }], a: yes ? 1 : 0, why: yes ? { e: "You can catch this one, so a later one can't be the first you catch.", c: "The condition holds at mid, so the first place where it holds is mid or earlier." } : { e: "If this one has left, the earlier ones left too.", c: "The condition fails at mid, so it also fails everywhere before mid." } } : null);
    }
    const f = lo < a.length;
    add([3, 9], Object.assign(s(null), { done: true }), f ? `One is left: <b>your bus is the ${T(a[lo])}</b>. You checked ${n} ${n === 1 ? "time" : "times"}; reading from the top would have taken ${lo + 1}.` : `Nothing is left: the last bus has gone. It took ${n} ${n === 1 ? "check" : "checks"} to be sure, instead of reading all ${a.length}.`,
      f ? `<code>lo == hi</code>, so the loop ends and returns <b>${lo}</b>, where the value is ${a[lo]}. ${n} ${n === 1 ? "check" : "checks"} for ${a.length} values: O(log n).` : `<code>lo == hi == ${lo}</code>, the length of the list: no value is ≥ ${t}. O(log n) checks: ${n}.`);
    return lo;
  },
  draw(s, { inp: { a, t }, code }) {
    const T = m => "8:" + String(m).padStart(2, "0");
    return [
      { t: "cells", cap: code ? "a" : "Timetable", idx: code, items: a.map((v, i) => ({ v: code ? v : T(v), tap: "v" + v, lbl: code ? "Set target to " + v : "Arrive at " + T(v), cls: s.done ? (i === s.lo ? "ok" : "dim") : i === s.mid ? "on" : i < s.lo || (i >= s.hi && !(i === s.hi)) ? "dim" : i === s.hi ? "seen" : "" })),
        ptr: code ? { lo: s.lo, hi: s.hi, mid: s.mid } : { look: s.mid, maybe: !s.done && s.hi < a.length ? s.hi : null, "your bus": s.done && s.lo < a.length ? s.lo : null } },
      { t: "vars", items: code ? [["target", t], ["lo", s.lo], ["hi", s.hi], ["mid", s.mid === null ? "–" : s.mid], ["checks", s.n]] : [["You arrive", T(t)], ["Still possible", s.done ? (s.lo < a.length ? 1 : 0) : s.hi - s.lo + (s.hi < a.length ? 1 : 0)], ["Checked", s.n]] },
    ];
  },
  tap(k, s, inp) { if (k[0] === "v") { inp.t = +k.slice(1); return { inp }; } },
  goals: [
    { n: { e: "Arrive too late for every bus", c: "Make it return len(a)" }, ok: x => x.end && x.result === x.inp.a.length, by: { inp: { a: [4, 9, 13, 18, 24, 31, 37, 42, 48, 55], t: 57 } } },
    { n: { e: "Catch a bus that leaves the very minute you arrive", c: "Find a value that is equal to the target" }, ok: x => x.end && x.inp.a[x.result] === x.inp.t, by: { inp: { a: [4, 9, 13, 18, 24, 31, 37, 42, 48, 55], t: 24 } } },
    { n: { e: "Find your bus among 12 or more, in 4 checks at most", c: "Search 12 or more values in 4 checks at most" }, ok: x => x.end && x.inp.a.length >= 12 && x.s.n <= 4, by: { inp: { a: [2, 6, 11, 15, 20, 24, 29, 33, 38, 44, 50, 57], t: 30 } } },
  ],
  think: ["Ask: <b>is it in order?</b> Or: once the answer turns to yes, does it stay yes? Then one look in the middle can rule out half.", "Don't ask \"where is it?\". Ask \"which half can I forget?\".", "Doubling the list costs only one more look: 1,000 items take about 10, a million about 20."],
  life: ["Finding a word in a paper dictionary, or a name in a phone's contact list.", "Finding when a photo of a parked car first shows a dent: check the middle of the recording, not every minute.", "<code>git bisect</code> finds the change that broke a program in the same way."],
  map: [["The timetable, in order", "The sorted list <code>a</code>"], ["The time you arrive", "<code>target</code>"], ["The bus you look at", "<code>mid</code>"], ["Buses that can still be yours", "From <code>lo</code> to <code>hi</code>"], ["\"That one has left\"", "<code>a[mid] >= target</code> is false"]],
  limit: "People glance at a short timetable and just see the bus. A program can only compare one value at a time, which is why the halving matters.",
  py: ({ a, t }) => `first_at_least(${JSON.stringify(a)}, ${t})`,
});
