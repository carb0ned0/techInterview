// ==== hw.binary ====
// Binary: a balance scale with the weights 128 to 1, each used once. Which weights are on is the number; the same row is also a short form and a letter.
(() => {
  const W = [128, 64, 32, 16, 8, 4, 2, 1], D = "0123456789ABCDEF", c = x => `<code>${x}</code>`;
  const row = n => n.toString(2).padStart(8, "0"), hex = n => D[n >> 4] + D[n & 15], letter = n => n >= 32 && n < 127 ? String.fromCharCode(n) : null;
  const esc = l => l.replace("&", "&amp;").replace("<", "&lt;");
  const name = l => l === " " ? "the space" : /[a-z]/.test(l) ? "small " + l : /[A-Z]/.test(l) ? l : /[0-9]/.test(l) ? "the figure " + l : `the sign "${esc(l)}"`, I = n => ({ n, ch: letter(n) || "", hit: 0, mine: null });
  const quiz = (right, pool) => { const o = [...new Set([right, ...pool])].slice(0, 3).sort(); return { opts: o, a: o.indexOf(right) }; };
  const bytes = ch => { const p = ch.codePointAt(0); return p < 128 ? 1 : p < 2048 ? 2 : p < 65536 ? 3 : 4; };

  function letterText(n) {
    const l = letter(n);
    if (l) return [`The stall has two helpers, Mia and Leo, who use the rows for secret notes. In their list 65 is A, 66 is B, and so on for every sign. There, ${n} stands for ${name(l)}.`, `${c(`chr(${n})`)} is ${l === " " ? "the space" : c(esc(l))}. ASCII gives every English letter, digit and sign a number below 128, and UTF-8 keeps those numbers.`];
    return n > 126 ? [`The two helpers, Mia and Leo, use the rows for secret notes: 65 is A, 66 is B, and so on. Their list ends at 126, so ${n} stands for no letter. A sign like é needs more than one row.`, n === 127 ? `ASCII uses 127 for an old control command, not for a visible character.` : `ASCII ends at 127. In UTF-8, a byte from 128 up is only a part of a longer character: é takes 2 bytes, € takes 3.`]
      : [`The two helpers, Mia and Leo, use the rows for secret notes: 65 is A, 66 is B, and so on. Numbers below 32 aren't signs in their list, so ${n} stands for no letter.`, `The ASCII numbers below 32 are control commands. Number 10, for example, means "new line".`];
  }

  function run({ n, hit, mine }, add) {
    const s = { on: 0, i: -1, now: 0, left: n, half: "", hex: false, let: false, end: false }, l = letter(n);
    const all = () => Object.assign(s, { on: n, i: 8, now: 0, left: 0, half: "", hex: true, let: true, end: true });
    // on the last step the flour follows the weight that was pressed
    const flip = q => {
      const old = n ^ hit, up = !!(n & hit); all(); s.now = hit;
      add([18], s, `${up ? `The ${hit} g weight goes on, so it takes ${hit} g more flour to be level: ${old} + ${hit} = ${n}` : `The ${hit} g weight comes off, so ${hit} g of flour goes too: ${old} − ${hit} = ${n}`}. ${l ? `In the letter list that's ${name(l)}.` : "The letter list has nothing there."} Press more weights.`,
        `One bit flipped, and the value changed by exactly its place value: ${old} ${up ? "+" : "-"} ${hit} = ${n}. Only one hex digit is different, the one for ${hit > 15 ? "the left" : "the right"} four bits.`, q);
    };
    if (Number.isInteger(mine)) {   // before that the flour stays, and the learner looks for the right weights
      const d = mine - n; Object.assign(s, { on: mine, i: 8, left: 0 });
      add(null, s, d ? `${mine} g on the right: ${d > 0 ? `that's ${d} g too much. Take something off, or swap a weight for a lighter one.` : `${-d} g is still missing. Which weight could fit in there?`} Or press Next to see a sure way.` : `Level, with ${mine} g on both sides! No other choice of weights does it. Press Next to see a way that finds it without guessing.`,
        d ? `Your bits ${c(row(mine))} add up to ${mine}, which is ${Math.abs(d)} too ${d > 0 ? "much" : "little"}. Flip more bits, or press Next to see how ${c("to_bits")} does it.` : `${c(row(mine))} is ${n}, and no other row is. Press Next to see how ${c("to_bits")} finds it without guessing.`);
      Object.assign(s, { on: 0, i: -1, left: n });
    } else add([13, 2], s, n ? `${n} g of flour is on the left. You have eight weights, one of each. Which ones make the scale level? Press them to try, or press Next.` : `There is no flour yet, so the scale is level without any weight. What does the row look like for nothing at all? Press Next.`, `We want the bits of ${n}. Each place is worth twice as much as the place to its right: 1, 2, 4, up to 128. Press bits to find them yourself, or press Next.`);
    let asked = false;
    W.forEach((w, i) => {
      const fits = s.left >= w, was = s.left; let q = null;
      if (fits && w > 3 && !asked) {
        asked = true; const o = [w - 1, w, w * 2 - 1];
        q = { q: { e: `Next is the ${w} g weight. What if we leave it out? How much can all the smaller weights weigh together?`, c: `The next place is ${w}. If its bit stays 0, what is the most that all lower bits can add up to?` }, opts: i % 2 ? [o[1], o[0], o[2]].map(String) : o.map(String), a: i % 2 ? 1 : 0,
          why: { e: `All smaller ones together are always 1 g short of the next weight. We still need ${was} g, so the ${w} g weight must go on.`, c: `The lower places add up to ${w} - 1. We still need ${was}, so this bit has to be 1. That's why every number has exactly one row of bits.` } };
      }
      s.i = i; s.now = w;
      if (fits) { s.on |= w; s.left -= w; }
      const L = [3, 4, ...(fits ? [5, 6] : [8])];
      const e = fits ? s.left ? `${w} g fits, so it stays on: write 1. ${s.left} g is still missing.` : `${w} g is exactly what was missing. Write 1, and the scale is level.` : was ? `${w} g is too much, because only ${was} g is missing. Take it off again: write 0.` : n ? `Nothing is missing any more, so ${w} g stays off: write 0. The 0 is still needed, because it keeps the other places where they are.` : `There is nothing to weigh, so ${w} g stays off: write 0.`;
      add(L, s, e, fits ? `${c("n >= place")} is true: ${was} >= ${w}. The bit is 1, and ${was} - ${w} = ${s.left} is left for the smaller places.` : `${was} is smaller than ${w}, so this bit is 0 and ${c("n")} stays ${was}.`, q);
    });
    s.now = 0; s.half = "L"; s.i = 8;
    const hi = n >> 4, lo = n & 15;
    add([9, 13, 14], s, `The row goes on the flour bag, but ${row(n)} is long to write. So they cut it in the middle. The left four weights count in sixteens: ${n - lo} g is ${hi} times 16.`, `Hex writes one digit for four bits. ${c("left")} is ${row(n).slice(0, 4)}, which is ${hi} on its own, and it counts sixteens: ${hi} * 16 = ${n - lo}.`);
    s.half = "R"; s.hex = true;
    add([15, 16], s, `The right four make ${lo} g. One sign must be enough for each half, so after 9 come letters: A is 10, B is 11, up to F for 15. The bag says ${hex(n)}.`, `${c("right")} is ${row(n).slice(4)} = ${lo}. Digits go on after 9 with A = 10 up to F = 15, so ${n} is ${c("0x" + hex(n))}.`,
      { q: { e: `The left half counts ${hi}, the right half makes ${lo} g. What does the bag say, with one sign for each half?`, c: `left is ${hi}, right is ${lo}. How is ${n} written in hex?` }, ...quiz(hex(n), [D[lo] + D[hi], hex(n ^ 1), hex(n ^ 16)]), why: { e: `One sign for the left half, then one for the right. ${lo > 9 || hi > 9 ? `Two figures would take two places, so 10 to 15 get the letters A to F.` : "Up to 9 the usual figures are enough. From 10 to 15 they use A to F."}`, c: `${hi} * 16 + ${lo} = ${n}. Each digit stands for exactly four bits, so you can read hex without any calculation.` } });
    s.half = ""; s.let = true; const T = letterText(n);
    add([17], s, T[0], T[1]);
    if (!hit) all();
    const askEnd = { q: { e: `Somebody finds only this row of ones and zeros. How do they know if it means ${n} g or ${l ? name(l) + " in" : "something in"} a letter list?`, c: `A program finds the byte ${row(n)} in memory. How does it know if it's a number or text?` },
        opts: [{ e: "The first weight says which", c: "The first bit says which" }, { e: "Rows for letters are longer", c: "Text uses longer bytes" }, { e: "The row can't tell them", c: "The byte can't tell it" }], a: 2, why: { e: "The row is the same for both. Mia and Leo have to agree first on what their rows mean.", c: "Bits have no meaning of their own. The type or the file format says how to read them, and many bugs come from two programs reading the same bytes differently." } };
    if (hit) flip(askEnd);
    else add([18], s, `One row of eight weights can hold every load from 0 to 255 g, 256 in all. Now press any weight: the flour, the short form and the letter change with it.`, `Eight bits are one byte: 2 * 2 * ... * 2 = 256 values, 0 to 255. Now flip any bit, and see decimal, hex and character change together.`, askEnd);
    return [row(n), hex(n), l];
  }

  PLAY({
    id: "hw.binary",
    name: { e: "Eight weights for every load", c: "One byte: binary, hex and a character" },
    story: { e: "A market stall has an old scale and eight weights, one of each. Every weight is twice as heavy as the next smaller one. That's enough for any load up to 255 g.", c: "A bit is 0 or 1, and eight of them are a byte. The same byte can be read as a number, as two hex digits or as a character." },
    start: I(77),
    inputs: [
      { k: "n", n: { e: "Grams of flour", c: "n" }, t: "num", min: 0, max: 255 },
      { k: "ch", n: { e: "Letter", c: "Character" }, t: "text", max: 2 },
    ],
    fix(inp, k) {
      inp.hit = 0;
      if (k === "ch") { const x = [...inp.ch][0]; if (x && letter(x.codePointAt(0)) === null && x.codePointAt(0) > 127) inp.ch = x; else return I(x ? x.codePointAt(0) : inp.n); }
      else return I(inp.n);
      return inp;
    },
    check: ({ n, ch }) => ch && bytes(ch) > 1 ? `${ch} doesn't fit in one row of eight: in UTF-8 it takes ${bytes(ch)} bytes. Try a letter from a to z.` : Number.isInteger(n) && n >= 0 && n < 256 ? "" : "Eight places reach from 0 to 255.",
    tries: [
      { n: { e: "All weights on", c: "The largest byte" }, inp: I(255) },
      { n: { e: "Only the 128", c: "Just one bit" }, inp: I(128) },
      { n: { e: "The figure 7 as a sign", c: "The character \"7\"" }, inp: I(55) },
    ],
    random: r => I(Math.floor(r() * 256)),
    hint: { e: "Before the last step, pressing a weight puts it on the scale. On the last step, the flour follows the weights.", c: "Before the last step, you look for the bits of <code>n</code>. On the last step, <code>n</code> follows the bits you flip." },
    code: R`def to_bits(n):
    bits = ""
    for place in (128, 64, 32, 16, 8, 4, 2, 1):
        if n >= place:
            bits += "1"
            n -= place
        else:
            bits += "0"
    return bits

def describe(n):
    digits = "0123456789ABCDEF"
    bits = to_bits(n)
    left, right = bits[:4], bits[4:]
    high, low = int(left, 2), int(right, 2)
    short = digits[high] + digits[low]
    letter = chr(n) if 32 <= n < 127 else None
    return bits, short, letter`,
    run,
    draw(s, { inp, code: C }) {
      const n = inp.n, no = s.now && s.i < 8 && !(s.on & s.now), pan = s.on + (no ? s.now : 0), d = pan - n, over = d > 0, t = d ? Math.sign(d) * (7 + 13 * Math.min(1, Math.abs(d) / 60)) : 0, l = letter(n);
      const X = i => 24 + 43 * i + (i > 3 ? 9 : 0);
      return [
        { t: "graph", h: 214, mw: 520, alt: `Scale: ${n} on the left, ${pan} on the right, ${d ? d > 0 ? "right side too heavy" : "left side heavier" : "level"}`, nodes: [
          { k: "foot", x: 180, y: 118, v: d ? "not level" : "level", box: true, bw: 84 },
          { k: "piv", x: 180, y: 50, v: "", r: 7, cls: d ? "" : "ok" },
          { k: "L", x: 72, y: 50 - t, v: C ? n : n + " g", sub: C ? "wanted" : "flour", box: true, bw: 84 },
          { k: "R", x: 288, y: 50 + t, v: C ? pan : pan + " g", sub: over ? "too much" : C ? "bits so far" : "weights", box: true, bw: 84, cls: d ? over ? "bad" : "" : "ok" },
          ...W.map((w, i) => { const on = !!(s.on & w), known = s.i >= i, half = s.half === "L" ? i < 4 : s.half === "R" ? i > 3 : false;
            return { k: "w" + w, x: X(i), y: on ? 162 : 170, v: C ? known ? on ? 1 : 0 : "?" : w, sub: C ? w : known ? on ? "1" : "0" : "", box: true, bw: 37, tap: s.end ? "w" + w : "p" + (pan ^ w), lbl: `${w}${C ? "" : " g"}, ${pan & w ? "on" : "off"}: press to ${pan & w ? C ? "make it 0" : "take it off" : C ? "make it 1" : "put it on"}`, cls: half || (s.now === w && !s.end) ? "on" : on ? "seen" : s.end && s.now === w ? "wait" : "" }; }),
        ], edges: [{ a: "L", b: "piv" }, { a: "piv", b: "R" }, { a: "piv", b: "foot" }] },
        { t: "cells", items: [{ v: n, sub: C ? "decimal" : "grams", cls: s.end ? "seen" : "" }, { v: s.hex ? C ? "0x" + hex(n) : hex(n) : "?", sub: C ? "hex" : "on the bag", cls: s.hex ? "seen" : "" }, { v: s.let ? l === null ? "none" : l === " " ? "space" : l : "?", sub: C ? "character" : "letter", cls: s.let && l !== null ? "seen" : "" }, ...(C && s.i < 8 && s.i >= 0 ? [{ v: s.left, sub: "n is now" }] : [])] },
      ];
    },
    tap(k, s, inp) { const w = +k.slice(1); if (k[0] === "p") return { inp: Object.assign(I(inp.n), { mine: w }) }; return { inp: Object.assign(I(inp.n ^ w), { hit: w }) }; },
    goals: [
      { n: { e: "On the last step: change M into small m by pressing a single weight", c: "On the last step: turn M into m by flipping one bit" }, ok: x => x.end && x.inp.n === 109 && x.inp.hit === 32, by: { inp: Object.assign(I(109), { hit: 32 }) } },
      { n: { e: "Type 200 g of flour, and make the scale level yourself on step 1", c: "Set n to 200 and find its bits yourself on step 1" }, ok: x => x.inp.n === 200 && x.inp.mine === 200, by: { inp: Object.assign(I(200), { mine: 200 }) } },
      { n: { e: "On the last step: make the bag say A5 by pressing weights", c: "On the last step: get 0xA5 by flipping bits" }, ok: x => x.end && x.inp.n === 165 && x.inp.hit > 0, by: { inp: Object.assign(I(165), { hit: 1 }) } },
    ],
    think: ["To read binary, <b>add the places that have a 1</b>. To write it, start at the biggest place and ask \"does it still fit?\"", "One more bit <b>doubles</b> what you can hold: 8 bits give 256 values, 9 give 512. For 1,000 different things you need 10 bits, because 512 is too few and 1,024 is enough.", "Going between hex and binary needs no arithmetic: do four bits at a time.", "When text or numbers come out as nonsense, ask first <b>how the bytes were meant to be read</b>."],
    life: ["Web colours such as <code>#FF8800</code> are three bytes in hex: full red, about half green, no blue.", "Storage comes in bytes. A \"1 TB\" disk is 1,000,000,000,000 bytes, and some programs show that as 931, because they count in steps of 1,024.", "A text limit \"in bytes\" lets in fewer letters when names have an é or an ü, because each of those takes two bytes in UTF-8."],
    map: [["A weight, on or off", "A bit, <code>1</code> or <code>0</code>"], ["What the weight weighs", "The place value, a power of 2"], ["The row of eight weights", "A byte"], ["The two signs on the bag", "Two hex digits, four bits each"], ["Mia and Leo's letter list", "ASCII, the first 128 characters of UTF-8"]],
    limit: "A real scale can hold 76.5 g, but a byte used this way holds whole numbers only. A computer doesn't try out weights either: a number is in bits from the start. The trying is how a person, or <code>to_bits</code>, turns 77 into bits.",
    py: ({ n }) => `describe(${n})`,
  });
})();
// ==== hw.numbers ====
// Numbers in a fixed number of bits run out in two ways: at the end (a score dial that goes round) and in between (a measuring stick with few marks).
(() => {
  const SIZE = 16, val = p => p > 7 ? p - SIZE : p, mod = n => (n % SIZE + SIZE) % SIZE, bitsOf = p => p.toString(2).padStart(4, "0"), c = x => `<code>${x}</code>`;
  const m = v => String(v).replace("-", "−"), f3 = v => String(+v.toFixed(3)), pts = n => `${n} ${n === 1 ? "point" : "points"}`, clk = n => `${n} ${n === 1 ? "click" : "clicks"}`;
  const sum = p => [-8, 4, 2, 1].filter((w, i) => bitsOf(p)[i] === "1").map((w, i) => i ? "+ " + w : w).join(" ") || "0";
  // the stick: four marks between one power of two and the next; a tie goes to the even one, as in Python's round()
  const gapAt = x => 2 ** (Math.floor(Math.log2(x)) - 2), even = x => { const k = Math.floor(x), d = x - k; return d > .5 || (d === .5 && k % 2) ? k + 1 : k; }, mark = x => even(x / gapAt(x)) * gapAt(x);
  const MARKS = []; for (let p = -5; p < 0; p++) for (let k = 4; k < 8; k++) MARKS.push([k * 2 ** (p - 2), k % 2 === 0]); MARKS.push([1, true]);

  function dial({ a, b }, add) {
    const from = mod(a), turns = mod(b), real = a + b, end = mod(real), got = val(end), over = real !== got, s = { mode: "dial", place: from, from, done: 0, end: false };
    const won = b < 0 ? `You lose ${pts(-b)}` : `You win ${pts(b)}`;
    add(b < 0 ? [2] : [2, 3], s, b < 0 ? `The dial shows ${m(a)}. ${won}. But this old dial has a catch: it only clicks forward, never back.` : b ? `The dial shows ${m(a)}. ${won}, so it has to make ${clk(b)} forward.` : `The dial shows ${m(a)}, and no points are added. It stays where it is.`,
      `Four bits make ${c("size")} = 16 patterns, no more. ${c("place")} says how far round the ring we are, from 0 to 15. For ${a} that's ${from}.`);
    if (b < 0) add([3], s, `${clk(turns)} forward end at the same place as ${-b} back, because once round is 16. So the dial can take away points without a second wheel.`, `${c(`${b} % 16`)} is ${turns}, and ${bitsOf(turns)} is exactly how ${b} is stored. That's two's complement: subtracting needs no circuit of its own, only the one that adds.`,
      { q: { e: `The dial has 16 places and only goes forward. How many clicks bring it ${-b} back?`, c: `The ring has 16 places, and the loop only adds 1. What must ${c("turns")} be to add ${b}?` }, opts: b === -8 ? ["16", "8", "0"] : [String(-b), String(turns), "16"], a: 1, why: { e: `Once round is 16 clicks and brings you back to where you were. Stop ${-b} earlier, and you are ${-b} back: 16 − ${-b} = ${turns}.`, c: `Adding 16 changes nothing on the ring, so ${b} and 16 - ${-b} = ${turns} do the same.` } });
    // where to stop on the way: every click when there are few, otherwise only the interesting places
    const stops = []; for (let k = 1; k <= turns; k++) { const p = mod(from + k); if (turns < 7 || k === 1 || k === turns || p === 7 || p === 8 || p === 0) stops.push(k); }
    let was = 0;
    for (const k of stops) {
      const p = mod(from + k), v = val(p), n = k - was; was = k; s.place = p; s.done = k;
      if (p === 8) add([4, 5], s, `After 7 comes −8, because the dial is a circle and has no place for 8. Nothing stops it and nothing rings.`, `0111 + 1 is 1000. The first bit counts ${c("-8")}, so the largest number is followed by the smallest one, without any error.`,
        { q: { e: "The dial shows 7, its highest number, and one more click comes. What does it show then?", c: "The pattern is 0111, which is 7. What does one more +1 give in 4 bits?" }, opts: [{ e: "8", c: "8" }, { e: "Still 7, it can't go on", c: "7, it stays at the limit" }, { e: "−8, its lowest number", c: "-8, it wraps around" }], a: 2, why: { e: "The places lie in a circle, and −8 is painted next to 7. The dial doesn't know that this is the end.", c: "8 would need the pattern 01000, five bits. In four bits, 1000 already means -8." } });
      else if (p === 0) add([4, 5], s, `From −1 to 0 is just one more click. Here going round is right: one point more than −1 is 0.`, `1111 + 1 would be 10000, but there is no fifth bit. ${c("% size")} drops it, and what is left is 0000. For -1 + 1 that's the right answer.`);
      else add([4, 5], s, n > 1 ? `${n} more clicks, one place each. The dial shows ${m(v)}.` : k === 1 ? `One click is one point, so now it shows ${m(v)}. The dial knows nothing about winning or losing. It only clicks.` : k === turns ? `That was the last click. The dial stops at ${m(v)}.` : `${turns - k} still to go. ${v < 0 ? "It keeps climbing, below zero as well as above." : "Every click means one more, never one less."}`,
        n > 1 ? `The loop adds 1, ${n} more times. ${c("place")} is ${p}, which is ${bitsOf(p)}.` : k === 1 ? `${c("place + 1")} works on the plain pattern ${bitsOf(p)}. It doesn't have to know whether the number is negative.` : k === turns ? `The loop ends with ${c("place")} = ${p}. In bits that's ${bitsOf(p)}.` : `${c("place")} is ${p}, in bits ${bitsOf(p)}. Rounds left: ${turns - k} of ${turns}.`);
    }
    const neg = got < 0;
    add([6, 7], s, over ? `The true score is ${m(real)}, but there is no such place. The dial is exactly 16 off, once round, and it looks as sure as ever.` : b ? `${m(a)} ${b < 0 ? `take away ${-b}` : `plus ${b}`} is ${m(real)}, and that number is on the dial. So the answer is right.` : `Half of the dial has 0 to 7, the other half −8 to −1. Together that's 16 places.`,
      `${neg ? "The first bit is 1, so 16 is taken off" : "The first bit is 0, so the number is what it looks like"}: ${bitsOf(end)} is ${sum(end)}${sum(end) === String(got) ? "" : ` = ${got}`}. ${over ? `The true sum ${real} doesn't fit in 4 bits: that's overflow.` : `The sum ${real} fits, so it's right.`}`,
      over ? { q: { e: `You had ${m(a)} and ${b < 0 ? "lost" : "won"} ${Math.abs(b)}. Now the dial shows ${m(got)}. What went wrong?`, c: `The result is ${got}, which is wrong. How can a program notice that ${a} + ${b < 0 ? `(${b})` : b} overflowed?` },
        opts: [{ e: "The dial missed a click", c: "The first bit is 1" }, { e: "The right answer isn't on it", c: "Look at the signs" }, { e: "The dial went the wrong way", c: "The loop passed place 0" }], a: 1, why: { e: `It made every click, and in the right direction. ${m(real)} simply has no place on a dial from −8 to 7.`, c: `Two ${b < 0 ? "negative numbers can't add up to 0 or more" : "positive numbers can't add up to a negative one"}. A first bit of 1 only means "negative", and passing 0 is normal, as in -1 + 3.` } } : null);
    s.end = true;
    add(neg ? [8] : [9], s, `${over ? `It should be ${m(real)}, but the dial shows ${m(got)}.` : `The dial shows ${m(got)}, and that's right.`} A dial with 256 places has the same trap: after 127 comes −128. Now press any place to start there, or open the measuring stick.`,
      `${bitsOf(end)} is ${sum(end)}${sum(end) === String(got) ? "" : ` = ${got}`}${over ? `, not ${real}` : ""}. With 8 bits the range is -128 to 127. Python's own ${c("int")} just grows, but C, Java, NumPy and databases have fixed sizes. Now flip a bit, press a place or open <b>float</b>.`,
      { q: { e: "A bigger dial has 256 places, from −128 to 127. It shows 127, and you win one more point. What now?", c: "An 8-bit signed integer holds 127. What is it after + 1 in Java or NumPy?" }, opts: ["-128", "128", "0"].map(x => ({ e: m(x), c: x })), a: 0, why: { e: "More places only move the end further away. The circle still closes there.", c: "More bits give a wider range, but the ring still closes. C promises nothing at all for this case, so there you can't even rely on -128." } });
    return [bitsOf(end), got];
  }

  function stick({ x, y }, add) {
    const z = Math.round((x + y) * 100) / 100, s = { mode: "stick", now: x, L: null, R: null, sum: null, one: null, end: false }, L = mark(x), Rr = mark(y), both = L + Rr, T = mark(both), O = mark(z), same = T === O;
    const near = v => { const g = gapAt(v), lo = Math.floor(v / g) * g; return [lo, lo + g, v === lo, v - lo === g / 2]; };
    const [lo, hi, hit] = near(x), kind = v => { const n = near(v); return n[2] ? 0 : n[3] ? 2 : 1; };
    s.now = null;
    add([7], s, `We measure two pieces of wood with this stick, and only its marks may be written down. The marks get further apart to the right: from 0.25 to 0.5 there are four steps, and from 0.5 to 1 also only four.`, `A float is a power of 2 times a number from 1 up to 2. With only two bits behind the point that number is 1, 1.25, 1.5 or 1.75, so every power gets just four marks.`);
    const why1 = v => kind(v) === 0 ? "Its end lies exactly on a mark, so nothing is lost." : kind(v) === 2 ? "It ends exactly halfway. For that case the rule is: take the long mark." : `Its end lies between two marks, so the nearest one is written down.`;
    const whyC = v => { const g = gapAt(v); return `${c("gap")} is ${g} here, and ${f3(v / g)} gaps are rounded to ${even(v / g)}. ${kind(v) === 0 ? "That's exact." : kind(v) === 2 ? "It's a tie, and ties go to the even number." : `So ${v} is stored as ${mark(v)}.`}`; };
    s.now = x; s.L = L;
    add([2, 3, 4], s, `The first piece is ${x} m long. ${why1(x)} The note says ${f3(L)}.`, whyC(x),
      { q: { e: `A piece is ${x} m long. The marks around it are ${f3(lo)} and ${f3(hi)}, and only marks may be written down. What is the note for it?`, c: `${x} has to become one of these floats: ${lo} or ${hi}. What is stored?` }, opts: [{ e: `${x}, a bit past the mark`, c: `${x} and a remainder` }, { e: `The nearest mark, ${f3(L)}`, c: `The nearest one, ${L}` }, { e: "Both marks together", c: "Both, as a range" }], a: 1, why: { e: hit ? "This one is lucky: the piece ends on the mark itself." : "There is no way to write \"a bit past it\". From now on the small difference is forgotten.", c: hit ? "This value is a sum of a few powers of 2, so it's stored exactly." : "There are no spare bits for the rest. The value is rounded once, and nobody is told." } });
    s.now = y; s.R = Rr;
    add([2, 3, 4], s, `The second piece is ${y} m long. ${why1(y)} The note says ${f3(Rr)}.`, whyC(y));
    s.now = both; s.sum = T;
    const eaten = T === L || T === Rr;
    add([8, 2, 3, 4], s, `Now the two notes are put end to end: ${f3(both)}. ${kind(both) === 0 ? "That's on a mark." : kind(both) === 2 ? "That's exactly halfway, so the long mark counts." : "That's between marks again, so it goes to the nearest."} The note says ${f3(T)}${eaten ? ". The short piece has changed nothing" : ""}.`,
      `${c("left + right")} is ${both}. ${kind(both) === 0 ? "It has a mark of its own, so it stays" : `It has no mark of its own, so it's rounded a second time${kind(both) === 2 ? ", from a tie to the even one" : ""}: ${T}`}.${eaten ? " Adding the small number changed nothing: it's no more than half a gap." : ""}`);
    s.now = z; s.one = O;
    add([9, 2, 3, 4], s, `One piece of ${z} m gets the note ${f3(O)}. ${same ? "The same as for the two pieces, this time." : "The two pieces gave another mark, because they were rounded on the way."}`, `${c(`to_mark(${z})`)} is ${O}. ${same ? "Both ways end on the same float." : `This way was rounded only once, the other way up to three times.`}`,
      { q: { e: `The two pieces are noted as ${f3(T)}. Someone else measures one single piece of ${z} m. What will their note say?`, c: `${c("total")} is ${T}. What will ${c(`to_mark(${z})`)} give?` }, opts: [{ e: `The same: ${f3(T)}`, c: `The same: ${T}` }, { e: "Another mark", c: "A different float" }, { e: "Nothing, it's too long", c: "An error" }], a: same ? 0 : 1, why: { e: same ? "Here the rounding came out the same both ways. With other lengths it doesn't." : `${z} m lies nearest to ${f3(O)}. Every rounding pushes a little, and the pushes added up differently.`, c: same ? "The roundings agree for these numbers. You can't rely on it." : `${z} is nearest to ${O}. The other way added two values that were already rounded.` } });
    s.end = true;
    add([10], s, same ? `${x} and ${y} make ${z}, and here both ways gave the note ${f3(T)}. That depends on the numbers. Now press the left half of the stick or move a slider, and find lengths where they differ.` : `Two ways to the same length, two different notes: ${f3(T)} and ${f3(O)}. Nobody made a mistake, there are just too few marks. Now press the left half of the stick or move a slider, and see when they agree.`,
      same ? `${c("total == direct")} is True for these numbers. Move a slider: about one pair in five gives False.` : `${c("total == direct")} is False. Python's floats have 52 bits here instead of 2, so their gaps are tiny, but 0.1 + 0.2 still gives 0.30000000000000004. Now move a slider.`,
      { q: { e: "Two notes come from different ways of measuring. How do you find out if the lengths are the same?", c: "How should a program check if two calculated floats are equal?" }, opts: [{ e: "Both notes must be the same", c: "a == b" }, { e: "Use a stick with more marks", c: "Use more bits, then ==" }, { e: "See if they are close enough", c: "math.isclose(a, b)" }], a: 2, why: { e: "A small difference can come from the rounding alone. More marks make it smaller, but some lengths will always fall between two.", c: "Rounding alone can make them differ. More bits shrink the gaps, but 0.1 never fits exactly. For money, count whole cents or use Decimal." } });
    return [T, O, same];
  }

  function ring(s, C, end) {
    const at = p => { const t = p / SIZE * 2 * Math.PI; return [180 + 146 * Math.sin(t), 118 - 98 * Math.cos(t)]; };
    const been = p => mod(p - s.from) <= s.done;
    const nodes = Array.from({ length: SIZE }, (_, p) => { const [x, y] = at(p); return { k: "n" + p, x, y, r: 15, v: C ? val(p) : m(val(p)), tap: "n" + p, lbl: `Start at ${val(p)}`, cls: p === s.place ? "on" : been(p) ? "seen" : "" }; });
    const edges = nodes.map((n, p) => ({ a: "n" + p, b: "n" + mod(p + 1), cls: p === 7 && !(been(7) && mod(7 - s.from) < s.done) ? "dim" : mod(p - s.from) < s.done ? "on" : "" }));
    if (C) [-8, 4, 2, 1].forEach((w, i) => { const v = bitsOf(s.place)[i], o = { k: "w" + i, x: 120 + 40 * i, y: 112, v, sub: w, box: true, bw: 34, cls: v === "1" ? "seen" : "" }; nodes.push(end ? Object.assign(o, { tap: "w" + i, lbl: `Bit worth ${w} is ${v}: press to flip it` }) : o); });
    else { nodes.push({ k: "mid", x: 180, y: 118, r: 25, v: m(val(s.place)) }); edges.push({ k: "hand", a: "mid", b: "n" + s.place, dir: true, cls: "on" }); }
    return { t: "graph", k: "ring", h: 238, mw: 480, alt: `A ring of 16 places from -8 to 7. It stands at ${val(s.place)}`, nodes, edges };
  }
  const box = (a, b, y) => [[a, y], [b, y], [b, y + 1.5], [a, y + 1.5]];
  function ruler(s, C) {
    const picked = [s.end ? null : s.now === null ? null : mark(s.now), s.end ? s.sum : null, s.end ? s.one : null], n = v => C ? String(v) : f3(v);
    const sh = [{ s: "line", k: "base", a: [0, 4], b: [1, 4] }, ...MARKS.map(([v, long]) => ({ s: "line", k: "m" + v, a: [v, 4], b: [v, long ? 6.4 : 5.3], cls: picked.includes(v) ? "on" : "" })), ...[0, .25, .5, 1].map(v => ({ s: "text", k: "t" + v, x: v === 1 ? .985 : v || .01, y: 3.1, v }))];
    if (s.L !== null) sh.push({ s: "poly", k: "L", pts: box(0, s.L, 7), cls: s.sum === null && s.R === null ? "on" : "seen" });
    if (s.R !== null) sh.push({ s: "poly", k: "R", pts: box(s.L, s.L + s.R, 7), cls: s.sum === null ? "on" : "seen" }, { s: "text", k: "Rt", x: s.L + s.R + .16 > .97 ? .84 : s.L + s.R + .14, y: s.L + s.R + .16 > .97 ? 9.4 : 7.7, v: C ? "left + right" : "two pieces" });
    if (s.one !== null) sh.push({ s: "poly", k: "O", pts: box(0, s.one, .2), cls: "seen" }, { s: "text", k: "Ot", x: s.one + .16 > .97 ? .5 : s.one + .13, y: .95, v: C ? "direct" : "one piece" });
    return { t: "scene", k: "ruler", tap: true, x: [0, 1], y: [0, 10], h: 132, cap: C ? "Every float this format has, from 0.03 to 1" : "The whole stick, 1 metre", alt: "A measuring stick. The marks get further apart to the right", shapes: sh };
  }
  function glass(s, C) {
    const v = s.now === null ? .3 : s.now, g = gapAt(v), lo = Math.floor(v / g) * g, hi = lo + g, w = mark(v), n = q => C ? String(+q.toFixed(7)) : f3(q), X = q => (q - lo) / g, show = s.now !== null;
    const isLong = q => q / gapAt(q) % 2 === 0;
    const sh = [{ s: "line", k: "b", a: [-.35, 3], b: [1.35, 3] }, ...[lo, hi].map((q, i) => ({ s: "line", k: "g" + i, a: [i, 3], b: [i, isLong(q) ? 7 : 5.2], cls: show && q === w ? "on" : "" })), ...[lo, hi].map((q, i) => ({ s: "text", k: "gt" + i, x: i, y: 1.3, v: n(q) + (show && q === w ? C ? " stored" : " noted" : "") })), { s: "line", k: "h", a: [.5, 3], b: [.5, 3.8] }, { s: "text", k: "ht", x: .5, y: 1.3, v: "halfway" }];
    if (show) sh.push({ s: "arrow", k: "v", a: [X(v), 8], b: [X(v), 3.3], cls: "on" }, { s: "text", k: "vt", x: X(v), y: 9, v: n(v) });
    return { t: "scene", k: "glass", x: [-.35, 1.35], y: [0, 10], h: 104, cap: show ? C ? `${n(v)} and the two floats around it` : `Magnifying glass: where ${n(v)} m ends` : C ? "Two neighbours, much larger" : "Magnifying glass: two marks", alt: `${n(v)} lies between ${n(lo)} and ${n(hi)}`, shapes: sh };
  }

  PLAY({
    id: "hw.numbers",
    name: { e: "When a number doesn't fit", c: "Integer overflow and float rounding" },
    story: { e: "Two old things from the attic. A score dial for game nights has only 16 places. A measuring stick has only a few marks. What do they do with a number they don't have?", c: "A fixed number of bits gives a fixed number of patterns. Whole numbers run out <b>at the end</b> of the range, floats run out <b>in between</b>." },
    start: { mode: "dial", a: 5, b: 4, x: .1, y: .2 },
    inputs: [
      { k: "b", n: { e: "Dial: points", c: "int: b" }, t: "range", min: -8, max: 7, fmt: (v, C) => C ? String(v) : (v > 0 ? "+" : "") + m(v) },
      { k: "x", n: { e: "Stick: piece 1", c: "float: a" }, t: "range", min: .05, max: .5, step: .01, fmt: v => v.toFixed(2) },
      { k: "y", n: { e: "Stick: piece 2", c: "float: b" }, t: "range", min: .05, max: .5, step: .01, fmt: v => v.toFixed(2) },
    ],
    // another picture starts at its step 1; a change within the same one stays on the last step
    fix(inp, k) { const was = inp.mode; inp.mode = k === "b" ? "dial" : "stick"; this.restart = inp.mode !== was; inp.x = Math.round(inp.x * 100) / 100; inp.y = Math.round(inp.y * 100) / 100; return inp; },
    tries: [
      { n: { e: "The stick", c: "0.1 + 0.2" }, inp: { mode: "stick", a: 5, b: 4, x: .1, y: .2 } },
      { n: { e: "Lose 3 points", c: "5 + (-3)" }, inp: { mode: "dial", a: 5, b: -3, x: .1, y: .2 } },
      { n: { e: "Two lucky lengths", c: "0.25 + 0.5" }, inp: { mode: "stick", a: 5, b: 4, x: .25, y: .5 } },
    ],
    random: r => ({ mode: r() < .5 ? "dial" : "stick", a: Math.floor(r() * 16) - 8, b: Math.floor(r() * 16) - 8, x: Math.round(5 + r() * 45) / 100, y: Math.round(5 + r() * 45) / 100 }),
    hint: { e: "Press a place on the dial to start there. On the stick, a press sets the length of piece 1, up to 0.5.", c: "Press a place on the ring to choose <code>a</code>. On the last step you can also flip its bits. On the float picture, a press sets <code>a</code>, up to 0.5." },
    code: ({ mode }) => mode === "dial" ? R`def add(a, b, bits=4):
    size = 2 ** bits
    place, turns = a % size, b % size
    for _ in range(turns):
        place = (place + 1) % size
    pattern = format(place, f"0{bits}b")
    if pattern[0] == "1":
        return pattern, place - size
    return pattern, place` : R`def to_mark(x):
    power = floor(log2(x))
    gap = 2.0 ** (power - 2)
    return round(x / gap) * gap

def compare(a, b, c):
    left, right = to_mark(a), to_mark(b)
    total = to_mark(left + right)
    direct = to_mark(c)
    return total, direct, total == direct`,
    run: (inp, add) => inp.mode === "dial" ? dial(inp, add) : stick(inp, add),
    draw(s, { inp, code: C, end }) {
      const D = s.mode === "dial", tabs = { t: "cells", k: "tabs", items: [{ k: "td", v: C ? "int" : "Score dial", sub: C ? "4 bits" : "whole points", tap: "tdial", lbl: "Show the dial", cls: D ? "on" : "" }, { k: "ts", v: C ? "float" : "Measuring stick", sub: C ? "2 bits after the point" : "parts of a metre", tap: "tstick", lbl: "Show the stick", cls: D ? "" : "on" }] };
      const q = v => v === null ? "?" : C ? String(v) : f3(v);
      if (D) return [tabs, ring(s, C, end), { t: "cells", k: "sum", items: [{ k: "a", v: C ? inp.a : m(inp.a), sub: C ? "a" : "before" }, { k: "b", v: C ? inp.b : (inp.b > 0 ? "+" : "") + m(inp.b), sub: C ? "b" : "points" }, { k: "p", v: !C ? m(val(s.place)) : s.end ? val(s.place) : s.place, sub: !C ? "dial shows" : s.end ? "returned" : "place", cls: !s.end ? "on" : inp.a + inp.b === val(s.place) ? "ok" : "bad" }, ...(s.end ? [{ k: "r", v: C ? inp.a + inp.b : m(inp.a + inp.b), sub: C ? "true sum" : "true score" }] : [])] }];
      return [tabs, ruler(s, C), glass(s, C), { t: "cells", k: "notes", items: [{ k: "l", v: q(s.L), sub: C ? "left" : "piece 1" }, { k: "r", v: q(s.R), sub: C ? "right" : "piece 2" }, { k: "t", v: q(s.sum), sub: C ? "total" : "two pieces", cls: s.end ? s.sum === s.one ? "ok" : "bad" : "" }, { k: "o", v: q(s.one), sub: C ? "direct" : "one piece", cls: s.end ? s.sum === s.one ? "ok" : "bad" : "" }] }];
    },
    tap(k, s, inp, xy) {
      this.restart = k[0] === "t";
      if (k === "scene") { inp.x = Math.min(50, Math.max(5, Math.round((xy ? xy[0] : .3) * 100))) / 100; return { inp }; }
      if (k[0] === "t") inp.mode = k.slice(1);
      else if (k[0] === "n") { inp.mode = "dial"; inp.a = val(+k.slice(1)); }
      else { inp.mode = "dial"; inp.a = val((s.place || 0) ^ (8 >> +k.slice(1))); inp.b = 0; }
      return { inp };
    },
    goals: [
      { n: { e: "Lose points, and still end up with a score above zero although you began below it", c: "Overflow the other way: two negative numbers with a positive result" }, ok: x => x.end && x.s.mode === "dial" && x.inp.a < 0 && x.inp.b < 0 && x.result[1] > 0, by: { inp: { mode: "dial", a: -6, b: -5, x: .1, y: .2 } } },
      { n: { e: "Find a short piece that changes nothing: with it or without it, the note stays the same", c: "Find a and b where total is the same as left: b is swallowed" }, ok: x => x.end && x.s.mode === "stick" && (x.s.sum === x.s.L || x.s.sum === x.s.R), by: { inp: { mode: "stick", a: 5, b: 4, x: .5, y: .05 } } },
      { n: { e: "Find two different lengths that both end exactly on a mark", c: "Find two different floats that are stored exactly" }, ok: x => x.end && x.s.mode === "stick" && x.inp.x !== x.inp.y && x.s.L === x.inp.x && x.s.R === x.inp.y, by: { inp: { mode: "stick", a: 5, b: 4, x: .25, y: .5 } } },
    ],
    think: ["For whole numbers, ask: <b>what is the largest value this can ever reach?</b> Then look at the type. Sums and products overflow long before the inputs look big.", "For numbers with a point, ask: <b>how big is the gap between neighbours here?</b> Anything smaller than half a gap gets lost.", "Never ask if two calculated floats are equal. Ask if they are close enough.", "Things you can count, such as cents, belong in whole numbers."],
    life: ["Old car counters with five wheels go from 99999 back to 00000.", "Many older systems keep the time as seconds since 1970 in 32 bits with a sign. That number runs out in January 2038.", "Type <code>0.1 + 0.2</code> into Python or a browser's console: both answer 0.30000000000000004."],
    map: [["The dial with 16 places", "A 4-bit signed integer, -8 to 7"], ["From 7 to −8 in one click", "Overflow: the value wraps around"], ["13 clicks forward instead of 3 back", "Two's complement: -3 is stored as 1101"], ["A mark on the stick", "A number that a float can hold exactly"], ["Writing down the nearest mark", "Rounding to the nearest float"], ["The long mark when it's halfway", "Ties go to the even one"]],
    limit: "Real sizes are 8 to 64 bits, and a float64 has 52 bits after the point where this one has 2. The rules are the same, only the gaps are far smaller. A processor also adds in one go: the loop counts so that you can watch. The stick leaves out negative floats, 0, infinity and NaN.",
    pre: "from math import floor, log2",
    py: i => i.mode === "dial" ? `add(${i.a}, ${i.b})` : `compare(${i.x}, ${i.y}, ${Math.round((i.x + i.y) * 100) / 100})`,
  });
})();
