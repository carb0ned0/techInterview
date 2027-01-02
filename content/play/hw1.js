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
    if (l) return [`The stall has two helpers, Mia and Leo, who use the rows for secret notes. In their list 65 is A, 66 is B, and so on for every sign. There, ${n} stands for ${name(l)}.`, `${c(`chr(${n})`)} is ${l === " " ? "the space" : c(esc(l))}. ASCII gives the English letters, the digits and common signs a number below 128, and UTF-8 keeps those numbers.`];
    return n > 126 ? [`The two helpers, Mia and Leo, use the rows for secret notes: 65 is A, 66 is B, and so on. Their list ends at 126, so ${n} stands for no letter. A sign like é needs more than one row.`, n === 127 ? `ASCII uses 127 for an old control command, not for a visible character.` : `ASCII ends at 127. In UTF-8, a byte from 128 up is never a whole character: é takes 2 bytes, € takes 3.`]
      : [`The two helpers, Mia and Leo, use the rows for secret notes: 65 is A, 66 is B, and so on. Numbers below 32 aren't signs in their list, so ${n} stands for no letter.`, `The ASCII numbers below 32 are control commands. Number 10, for example, means "new line".`];
  }

  function run({ n, hit, mine }, add) {
    const s = { on: 0, i: -1, now: 0, left: n, half: "", hex: false, let: false, end: false }, l = letter(n);
    const all = () => Object.assign(s, { on: n, i: 8, now: 0, left: 0, half: "", hex: true, let: true, end: true });
    // on the last step the flour follows the weight that was pressed
    const flip = q => {
      const old = n ^ hit, up = !!(n & hit); all(); s.now = hit;
      add([18], s, `${up ? `The ${hit} g weight goes on, so it takes ${hit} g more flour to be level: ${old} + ${hit} = ${n}` : `The ${hit} g weight comes off, so ${hit} g of flour goes too: ${old} − ${hit} = ${n}`}. ${l ? `In the letter list that's ${name(l)}.` : "The letter list has nothing there."}`,
        `One bit flipped, and the value changed by exactly its place value: ${old} ${up ? "+" : "-"} ${hit} = ${n}. Only one hex digit is different, the one for ${hit > 15 ? "the left" : "the right"} four bits.`, q);
    };
    if (Number.isInteger(mine)) {   // before that the flour stays, and the learner looks for the right weights
      const d = mine - n; Object.assign(s, { on: mine, i: 8, left: 0 });
      add(null, s, d ? `${mine} g on the right: ${d > 0 ? `that's ${d} g too much. Take something off, or swap a weight for a lighter one.` : `${-d} g is still missing. Which weight could fit in there?`} Or press Next to see a sure way.` : `Level, with ${mine} g on both sides! No other choice of weights does it. Press Next to see a way that finds it without guessing.`,
        d ? `Your bits ${c(row(mine))} add up to ${mine}, which is ${Math.abs(d)} too ${d > 0 ? "much" : "little"}. Flip more bits, or press Next to see how ${c("to_bits")} does it.` : `${c(row(mine))} is ${n}, and no other row is. Press Next to see how ${c("to_bits")} finds it without guessing.`);
      Object.assign(s, { on: 0, i: -1, left: n });
    } else add([13, 2], s, n ? `${n} g of flour is on the left. Which weights make the scale level? Try the heaviest first. If a weight stays on, write a 1 under it. If it comes off, write a 0.` : `There is no flour yet, so the scale is level without any weight. What does the row look like for nothing at all?`, `We want the bits of ${n}. Each place is worth twice as much as the place to its right: 1, 2, 4, up to 128. Begin with the largest one and see if it fits.`);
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
    add([9, 13, 14], s, `The row goes on the flour bag, but ${row(n)} is long to write. So they cut it in the middle, and each half becomes one sign. The left four weights are counted in sixteens: ${n - lo} g is ${hi} × 16, so this half counts ${hi}.`, `Hex writes one digit for four bits. ${c("left")} is ${row(n).slice(0, 4)}, which is ${hi} on its own, and it counts sixteens: ${hi} * 16 = ${n - lo}.`);
    s.half = "R"; s.hex = true;
    add([15, 16], s, `The right four weights make ${lo} g, so this half counts ${lo}. There is room for only one sign, so after 9 come letters: A is 10, B is 11, up to F for 15. The bag says ${hex(n)}.`, `${c("right")} is ${row(n).slice(4)} = ${lo}. Digits go on after 9 with A = 10 up to F = 15, so ${n} is ${c("0x" + hex(n))}.`,
      { q: { e: `The left half counts ${hi}, the right half makes ${lo} g. Each half gets one sign: 0 to 9, then A, B, C and so on. What does the bag say?`, c: `left is ${hi}, right is ${lo}. How is ${n} written in hex?` }, ...quiz(hex(n), [D[lo] + D[hi], hex(n ^ 1), hex(n ^ 16)]), why: { e: `One sign for the left half, then one for the right. ${lo > 9 || hi > 9 ? `Two figures would take two places, so 10 to 15 get the letters A to F.` : "Up to 9 the usual figures are enough. From 10 to 15 they use A to F."}`, c: `${hi} * 16 + ${lo} = ${n}. Each digit stands for exactly four bits, so you can read hex without any calculation.` } });
    s.half = ""; s.let = true; const T = letterText(n);
    add([17], s, T[0], T[1]);
    if (!hit) all();
    const askEnd = { q: { e: `Somebody finds only this row of ones and zeros. How do they know if it means ${n} g or ${l ? name(l) + " in" : "something in"} a letter list?`, c: `A program finds the byte ${row(n)} in memory. How does it know if it's a number or text?` },
        opts: [{ e: "The first weight says which", c: "The first bit says which" }, { e: "Rows for letters are longer", c: "Text uses longer bytes" }, { e: "The row can't tell them", c: "The byte can't tell it" }], a: 2, why: { e: "The row is the same for both. Mia and Leo have to agree first on what their rows mean.", c: "Bits have no meaning of their own. The type or the file format says how to read them, and many bugs come from two programs reading the same bytes differently." } };
    if (hit) flip(askEnd);
    else add([18], s, `One row of eight weights can hold every load from 0 to 255 g, 256 in all. But the row doesn't say what it means. ${l ? `${row(n)} can be ${n} g of flour or ${name(l)}, and only an agreement tells which` : "It stands for grams here only because people have agreed on that"}.`, `Eight bits are one byte: 2 * 2 * ... * 2 = 256 values, 0 to 255. Number, hex digits${l ? " and character" : ""} are only ways to read them: the byte itself doesn't say which one is meant.`, askEnd);
    return [row(n), hex(n), l];
  }

  PLAY({
    id: "hw.binary",
    name: { e: "Eight weights for every load", c: "One byte: binary, hex and a character" },
    aim: { e: "See how ones and zeros can write any number, and why people must agree on what they mean.", c: "See how a number becomes bits, and how one byte can be a number, hex digits or a character." },
    link: { e: "A weight that is on is a 1, one that is off is a 0: that's a bit. Eight of them are a byte. Each place is worth twice as much as the one to its right.", c: "The bits say which places count: 128, 64, 32 and so on down to 1. The same byte can be read as a number, as two hex digits or as a character. That's only an agreement." },
    story: { e: "A market stall has an old scale and eight weights. Each weight is twice as heavy as the next smaller one.", c: "A bit is 0 or 1, and eight of them are a byte. The same byte can be read as a number, as two hex digits or as a character." },
    task: { e: "Find out which weights make the scale level, and how to write that down with only 1 and 0.", c: "Find out which bits make up the number, and what else the same byte can stand for." },
    press: { e: "Press a weight to put it on or take it off. On the last step, the flour changes with it.", c: "Press a bit to flip it. On the last step, <code>n</code> changes with it." },
    watch: { e: "The small 1 or 0 under each weight. What decides which one it gets?", c: "Each <code>?</code> as it turns into 1 or 0. What decides which one it is?" },
    got: { e: "With weights that double, on or off is enough for every load in whole grams, up to all of them together. So ones and zeros can write any whole number. But people have to agree on what they mean: grams, or a letter.", c: "The number is the sum of the places that hold a 1, and every value has exactly one such row. The bits don't say what they are: number, hex digits or character is a way to read them." },
    quiz: { q: { e: "One of the eight weights gets lost. How many of the 256 loads can the other seven still add up to?", c: "One bit of a byte is broken and always stays 0. How many of the 256 values can the byte still hold?" },
      opts: ["All but one of them", "Half of them", { e: "All of them, with other weights", c: "All of them, with other bits" }], a: 1,
      why: { e: "Seven weights can be on or off in 128 ways, half as many as eight. The others can't stand in for the lost one, because only one choice of weights makes each load.", c: "Each bit doubles the number of values, so losing one halves it: 128 are left. The other bits can't stand in for it, because every value has exactly one row of bits." } },
    start: I(77),
    turn: { inp: I(43), e: "Now there are 43 g of flour. Which weights stay on, and what goes on the bag?", c: "Now n is 43. Which bits are 1, and how is it written in hex?" },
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
        { t: "graph", h: 214, mw: 520, can: C ? "Press a bit to flip it" : "Press a weight to put it on or take it off", alt: `Scale: ${n} on the left, ${pan} on the right, ${d ? d > 0 ? "right side too heavy" : "left side heavier" : "level"}`, nodes: [
          { k: "foot", x: 180, y: 118, v: d ? "not level" : "level", box: true, bw: 84 },
          { k: "piv", x: 180, y: 50, v: "", r: 7, cls: d ? "" : "ok" },
          { k: "L", x: 72, y: 50 - t, v: C ? n : n + " g", sub: C ? "wanted" : "flour", pic: C ? undefined : "bag", box: true, bw: 84 },
          { k: "R", x: 288, y: 50 + t, v: C ? pan : pan + " g", sub: over ? "too much" : C ? "bits so far" : "weights", box: true, bw: 84, cls: d ? over ? "bad" : "" : "ok" },
          ...W.map((w, i) => { const on = !!(s.on & w), known = s.i >= i, half = s.half === "L" ? i < 4 : s.half === "R" ? i > 3 : false;
            return { k: "w" + w, x: X(i), y: on ? 162 : 170, v: C ? known ? on ? 1 : 0 : "?" : w, sub: C ? w : known ? on ? "1" : "0" : "", box: true, bw: 37, tap: s.end ? "w" + w : "p" + (pan ^ w), lbl: `${w}${C ? "" : " g"}, ${pan & w ? "on" : "off"}: press to ${pan & w ? C ? "make it 0" : "take it off" : C ? "make it 1" : "put it on"}`, cls: half || (s.now === w && !s.end) ? "on" : on ? "seen" : s.end && s.now === w ? "wait" : "" }; }),
        ], edges: [{ a: "L", b: "piv" }, { a: "piv", b: "R" }, { a: "piv", b: "foot" }] },
        // three ways to read the row: the simple view shows them when the story gets there
        { t: "cells", more: !(s.half || s.hex), items: [{ v: n, sub: C ? "decimal" : "grams", pic: C ? undefined : "scales", cls: s.end ? "seen" : "" }, { v: s.hex ? C ? "0x" + hex(n) : hex(n) : "?", sub: C ? "hex" : "on the bag", pic: C ? undefined : "bag", cls: s.hex ? "seen" : "" }, s.let && { v: l === null ? "none" : l === " " ? "space" : l, sub: C ? "character" : "letter", pic: C ? undefined : "notebook", cls: l !== null ? "seen" : "" }, C && s.i < 8 && s.i >= 0 && { v: s.left, sub: "n is now" }].filter(Boolean) },
      ];
    },
    tap(k, s, inp) { const w = +k.slice(1); if (k[0] === "p") return { inp: Object.assign(I(inp.n), { mine: w }) }; return { inp: Object.assign(I(inp.n ^ w), { hit: w }) }; },
    goals: [
      { n: { e: "On the last step: change M into small m by pressing a single weight", c: "On the last step: turn M into m by flipping one bit" }, ok: x => x.end && x.inp.n === 109 && x.inp.hit === 32, by: { inp: Object.assign(I(109), { hit: 32 }) },
        hint: { e: "In the list, M is 77 and small m is 109. How far apart are they?", c: "M is 77 and m is 109. How far apart are they?" }, how: { e: "It puts the 32 g weight on: 77 + 32 = 109, and in the list 109 is small m. Every small letter is exactly 32 more than its large one.", c: "It flips the bit worth 32: 77 + 32 = 109, which is m. In ASCII, small and capital letters differ only in this one bit." } },
      { n: { e: "Type 200 g of flour, and make the scale level yourself on step 1", c: "Set n to 200 and find its bits yourself on step 1" }, ok: x => x.inp.n === 200 && x.inp.mine === 200, by: { inp: Object.assign(I(200), { mine: 200 }) },
        hint: { e: "Begin with the heaviest weight that fits. How much is still missing after that?", c: "Begin with the largest place that fits. How much is left after that?" }, how: { e: "It puts on 128, 64 and 8: 128 + 64 = 192, and 192 + 8 = 200. No other choice of weights makes 200 g.", c: "It sets the bits worth 128, 64 and 8: 128 + 64 + 8 = 200. Every number has exactly one such row." } },
      { n: { e: "On the last step: make the bag say A5 by pressing weights", c: "On the last step: get 0xA5 by flipping bits" }, ok: x => x.end && x.inp.n === 165 && x.inp.hit > 0, by: { inp: Object.assign(I(165), { hit: 1 }) },
        hint: { e: "Each sign stands for four weights. A is 10. Which of 8, 4, 2 and 1 make 10? And which make 5?", c: "Each hex digit stands for four bits. Which of 8, 4, 2 and 1 make A, which is 10? And which make 5?" }, how: { e: "A is 10 = 8 + 2, and 5 is 4 + 1. So the left half is 1010 and the right half is 0101. Together that's 165 g: 128 + 32 + 4 + 1.", c: "A is 10, in bits 1010, and 5 is 0101. Put together that's 10100101 = 165. Each hex digit can be worked out on its own." } },
    ],
    think: ["To read binary, <b>add the places that have a 1</b>. To write it, start at the biggest place and ask \"does it still fit?\"", "One more bit <b>doubles</b> what you can hold: 8 bits give 256 values, 9 give 512. For 1,000 different things you need 10 bits, because 512 is too few and 1,024 is enough.", "Going between hex and binary needs no arithmetic: do four bits at a time.", "When text or numbers come out as nonsense, ask first <b>how the bytes were meant to be read</b>."],
    life: ["Web colours such as <code>#FF8800</code> are three bytes in hex: full red, about half green, no blue.", "Storage comes in bytes. A \"1 TB\" disk is 1,000,000,000,000 bytes, and some programs show that as 931, because they count in steps of 1,024.", "A text limit \"in bytes\" lets in fewer letters when names have an é or an ü, because each of those takes two bytes in UTF-8."],
    map: [["A weight, on or off", "A bit, <code>1</code> or <code>0</code>"], ["What the weight weighs", "The place value, a power of 2"], ["The row of eight weights", "A byte"], ["The two signs on the bag", "Two hex digits, four bits each"], ["Mia and Leo's letter list", "ASCII, the first 128 characters of Unicode"]],
    limit: "A real scale can hold 76.5 g, but a byte used this way holds whole numbers only. A computer doesn't try out weights either: a number is in bits from the start. The trying is how a person, or <code>to_bits</code>, turns 77 into bits.",
    py: ({ n }) => `describe(${n})`,
  });
})();
// ==== hw.numbers ====
// Numbers in a fixed number of bits run out in two ways: at the end (a score dial that goes round) and in between (a measuring stick with few marks).
(() => {
  const SIZE = 16, val = p => p > 7 ? p - SIZE : p, mod = n => (n % SIZE + SIZE) % SIZE, bitsOf = p => p.toString(2).padStart(4, "0"), c = x => `<code>${x}</code>`;
  const m = v => String(v).replace("-", "−"), f3 = v => String(+v.toFixed(7)), pts = n => `${n} ${n === 1 ? "point" : "points"}`, clk = n => `${n} ${n === 1 ? "click" : "clicks"}`;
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
      else if (p === 0) add([4, 5], s, `One more click leads from −1 to 0. That's right: one point more than −1 is 0.`, `1111 + 1 would be 10000, but there is no fifth bit. ${c("% size")} drops it, and what is left is 0000. For -1 + 1 that's the right answer.`, b > 0 ? { q: { e: "The dial shows −1, and one more click comes. What does it show then?", c: "The pattern is 1111, which is -1. What does one more +1 give in 4 bits?" }, opts: [{ e: "0", c: "0000, which is 0" }, { e: "1, there is no zero", c: "0001, which is 1" }, { e: "−8, it starts again", c: "1000, which is -8" }], a: 0, why: { e: "On the dial, 0 is the next place after −1. Only between 7 and −8 do the numbers jump.", c: "The fifth bit is dropped, and 0000 is left. Here that's the right sum." } } : null);
      else add([4, 5], s, n > 1 ? `${n} more clicks, one place each. The dial shows ${m(v)}.` : k === 1 ? `One click is one point, so now it shows ${m(v)}. The dial knows nothing about winning or losing. It only clicks.` : k === turns ? `That was the last click. The dial stops at ${m(v)}.` : `${clk(turns - k)} still to go. ${v < 0 ? "It keeps climbing, below zero as well as above." : "Every click means one more, never one less."}`,
        n > 1 ? `The loop adds 1, ${n} more times. ${c("place")} is ${p}, which is ${bitsOf(p)}.` : k === 1 ? `${c("place + 1")} works on the plain pattern ${bitsOf(p)}. It doesn't have to know whether the number is negative.` : k === turns ? `The loop ends with ${c("place")} = ${p}. In bits that's ${bitsOf(p)}.` : `${c("place")} is ${p}, in bits ${bitsOf(p)}. Rounds left: ${turns - k} of ${turns}.`);
    }
    const neg = got < 0;
    add([6, 7], s, over ? `The true score is ${m(real)}, but there is no such place. The dial is exactly 16 off, once round, and it looks as sure as ever.` : b ? `${m(a)} ${b < 0 ? `take away ${-b}` : `plus ${b}`} is ${m(real)}, and that number is on the dial. So the answer is right.` : `Half of the dial has 0 to 7, the other half −8 to −1. Together that's 16 places.`,
      `${neg ? "The first bit is 1, so 16 is taken off" : "The first bit is 0, so the number is what it looks like"}: ${bitsOf(end)} is ${sum(end)}${sum(end) === String(got) ? "" : ` = ${got}`}. ${over ? `The true sum ${real} doesn't fit in 4 bits: that's overflow.` : `The sum ${real} fits, so it's right.`}`,
      over ? { q: { e: `You had ${m(a)} and ${b < 0 ? "lost" : "won"} ${Math.abs(b)}. Now the dial shows ${m(got)}. What went wrong?`, c: `The result is ${got}, which is wrong. How can a program notice that ${a} + ${b < 0 ? `(${b})` : b} overflowed?` },
        opts: [{ e: "The dial missed a click", c: "Every result that begins with 1 overflowed" }, { e: "The right answer isn't on it", c: "Compare its sign with the signs of a and b" }, { e: "The dial went the wrong way", c: "Check if the loop passed place 0" }], a: 1, why: { e: `It made every click, and in the right direction. ${m(real)} has no place on a dial from −8 to 7.`, c: `Two ${b < 0 ? "negative numbers can't add up to 0 or more" : "positive numbers can't add up to a negative one"}. A first bit of 1 only means "negative", and passing 0 is normal, as in -1 + 3.` } } : b > 0 ? { q: { e: `You had ${m(a)} and won ${b}. Now the dial shows ${m(got)}. Is that the true score?`, c: `The result is ${got} for ${a} + ${b}. Is that right?` },
        opts: [{ e: "No, it's 16 off", c: "No, it's 16 off" }, { e: "Yes, that number is on the dial", c: "Yes, the sum is between -8 and 7" }, { e: "No, it ran past zero", c: "No, the fifth bit was lost" }], a: 1, why: { e: `${m(a)} plus ${b} is ${m(real)}. The dial is only wrong if the true score lies outside −8 to 7.`, c: `${a} + ${b} = ${real}, and 4 bits can hold that. Only a sum outside -8 to 7 comes out wrong.` } } : null);
    s.end = true;
    add(neg ? [8] : [9], s, `${over ? `It should be ${m(real)}, but the dial shows ${m(got)}.` : `The dial shows ${m(got)}, and that's right.`} A dial with 256 places has the same trap: after 127 comes −128.`,
      `${bitsOf(end)} is ${sum(end)}${sum(end) === String(got) ? "" : ` = ${got}`}${over ? `, not ${real}` : ""}. With 8 bits the range is -128 to 127. Python's own ${c("int")} just grows, but C, Java, NumPy and databases have fixed sizes.`,
      { q: { e: "A bigger dial has 256 places, from −128 to 127. It shows 127, and you win one more point. What now?", c: `In Java, ${c("x")} is a ${c("byte")}: 8 bits with a sign. It holds 127. What does it hold after ${c("x += 1")}?` }, opts: ["-128", "128", "0"].map(x => ({ e: m(x), c: x })), a: 0, why: { e: "More places only move the end further away. The circle still closes there.", c: `More bits give a wider range, but the ring still closes. Java promises that. C doesn't: when an ${c("int")} overflows there, anything may happen, so you can't rely on the wrap.` } });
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
    add([10], s, same ? `${x} and ${y} make ${z}, and here both ways gave the note ${f3(T)}. That depends on the numbers: with other lengths, the two notes differ.` : `Two ways to the same length, two different notes: ${f3(T)} and ${f3(O)}. Nobody made a mistake, there are too few marks.`,
      same ? `${c("total == direct")} is True for these numbers. But about one pair in five gives False.` : `${c("total == direct")} is False. Python's floats have 52 bits here instead of 2, so their gaps are tiny, but 0.1 + 0.2 still gives 0.30000000000000004.`,
      { q: { e: "Two notes come from different ways of measuring. How do you find out if the lengths are the same?", c: "Two floats were calculated in different ways. How should a program check if they stand for the same number?" }, opts: [{ e: "Both notes must be the same", c: "a == b" }, { e: "Use a stick with more marks", c: "Use more bits, then ==" }, { e: "See if they are close enough", c: "math.isclose(a, b)" }], a: 2, why: { e: "A small difference can come from the rounding alone. More marks make it smaller, but some lengths will always fall between two.", c: "Rounding alone can make them differ. More bits shrink the gaps, but 0.1 never fits exactly. For money, count whole cents or use Decimal." } });
    return [T, O, same];
  }

  function ring(s, C, end) {
    const at = p => { const t = p / SIZE * 2 * Math.PI; return [180 + 146 * Math.sin(t), 118 - 98 * Math.cos(t)]; };
    const been = p => mod(p - s.from) <= s.done;
    const nodes = Array.from({ length: SIZE }, (_, p) => { const [x, y] = at(p); return { k: "n" + p, x, y, r: 15, v: C ? val(p) : m(val(p)), tap: "n" + p, lbl: `Start at ${val(p)}`, cls: p === s.place ? "on" : been(p) ? "seen" : "" }; });
    const edges = nodes.map((n, p) => ({ a: "n" + p, b: "n" + mod(p + 1), cls: p === 7 && !(been(7) && mod(7 - s.from) < s.done) ? "dim" : mod(p - s.from) < s.done ? "on" : "" }));
    if (C) [-8, 4, 2, 1].forEach((w, i) => { const v = bitsOf(s.place)[i], o = { k: "w" + i, x: 120 + 40 * i, y: 112, v, sub: w, box: true, bw: 34, cls: v === "1" ? "seen" : "" }; nodes.push(end ? Object.assign(o, { tap: "w" + i, lbl: `Bit worth ${w} is ${v}: press to flip it` }) : o); });
    else { nodes.push({ k: "mid", x: 180, y: 118, r: 25, v: m(val(s.place)) }); edges.push({ k: "hand", a: "mid", b: "n" + s.place, dir: true, cls: "on" }); }
    return { t: "graph", k: "ring", h: 238, mw: 480, can: C && end ? "Press a place or a bit" : "Press a place to start there", alt: `A ring of 16 places from -8 to 7. It stands at ${val(s.place)}`, nodes, edges };
  }
  const box = (a, b, y) => [[a, y], [b, y], [b, y + 1.5], [a, y + 1.5]];
  function ruler(s, C) {
    const picked = [s.end ? null : s.now === null ? null : mark(s.now), s.end ? s.sum : null, s.end ? s.one : null], n = v => C ? String(v) : f3(v);
    const sh = [{ s: "line", k: "base", a: [0, 4], b: [1, 4] }, ...MARKS.map(([v, long]) => ({ s: "line", k: "m" + v, a: [v, 4], b: [v, long ? 6.4 : 5.3], cls: picked.includes(v) ? "on" : "" })), ...[0, .25, .5, 1].map(v => ({ s: "text", k: "t" + v, x: v === 1 ? .97 : v || .025, y: 3.1, v }))];
    if (s.L !== null) sh.push({ s: "poly", k: "L", pts: box(0, s.L, 7), cls: s.sum === null && s.R === null ? "on" : "seen" });
    if (s.R !== null) sh.push({ s: "poly", k: "R", pts: box(s.L, s.L + s.R, 7), cls: s.sum === null ? "on" : "seen" }, { s: "text", k: "Rt", x: s.L + s.R + .16 > .97 ? .84 : s.L + s.R + .14, y: s.L + s.R + .16 > .97 ? 9.4 : 7.7, v: C ? "left + right" : "two pieces" });
    if (s.one !== null) sh.push({ s: "poly", k: "O", pts: box(0, s.one, .2), cls: "seen" }, { s: "text", k: "Ot", x: s.one + .16 > .97 ? .5 : s.one + .13, y: .95, v: C ? "direct" : "one piece" });
    return { t: "scene", k: "ruler", tap: true, can: C ? "Press the left half to change a" : "Press the left half to change piece 1", x: [0, 1], y: [0, 10], h: 132, cap: C ? "Every float this format has, from 0.03 to 1" : "The whole stick, 1 metre", alt: "A measuring stick. The marks get further apart to the right", shapes: sh };
  }
  function glass(s, C) {
    const v = s.now === null ? .3 : s.now, g = gapAt(v), lo = Math.floor(v / g) * g, hi = lo + g, w = mark(v), n = q => C ? String(+q.toFixed(7)) : f3(q), X = q => (q - lo) / g, show = s.now !== null;
    const isLong = q => q / gapAt(q) % 2 === 0;
    const sh = [{ s: "line", k: "b", a: [-.35, 3], b: [1.35, 3] }, ...[lo, hi].map((q, i) => ({ s: "line", k: "g" + i, a: [i, 3], b: [i, isLong(q) ? 7 : 5.2], cls: show && q === w ? "on" : "" })), ...[lo, hi].map((q, i) => ({ s: "text", k: "gt" + i, x: i, y: 1.3, v: n(q) + (show && q === w ? C ? " stored" : " noted" : "") })), { s: "line", k: "h", a: [.5, 3], b: [.5, 3.8] }, { s: "text", k: "ht", x: .5, y: 1.3, v: "halfway" }];
    if (show) sh.push({ s: "arrow", k: "v", a: [X(v), 8], b: [X(v), 3.3], cls: "on" }, { s: "text", k: "vt", x: X(v), y: 9, v: n(v) });
    return { t: "scene", k: "glass", more: !show || s.end, x: [-.35, 1.35], y: [0, 10], h: 104, cap: show ? C ? `${n(v)} and the two floats around it` : `Magnifying glass: where ${n(v)} m ends` : C ? "Two neighbours, much larger" : "Magnifying glass: two marks", alt: `${n(v)} lies between ${n(lo)} and ${n(hi)}`, shapes: sh };
  }

  PLAY({
    id: "hw.numbers",
    name: { e: "When a number doesn't fit", c: "Integer overflow and float rounding" },
    aim: { e: "See what happens when a number doesn't fit, and why the computer doesn't warn you.", c: "See how whole numbers wrap around, and how floats are rounded to the nearest value they have." },
    link: { e: "The places are all the numbers that 4 bits can hold. Going past the highest one is an overflow. The stick shows the other trouble: a number with a point falls between two marks.", c: "A fixed number of bits gives a fixed number of values. Whole numbers wrap around at the end: overflow. Floats have gaps, so most numbers are rounded to a neighbour." },
    story: ({ mode }) => mode === "dial" ? { e: "An old score dial has 16 places in a circle, from −8 to 7. What does it do with a number it doesn't have?", c: "Four bits give 16 patterns, for the whole numbers from -8 to 7. What happens when a result lies outside that range?" }
      : { e: "An old measuring stick has few marks, and only marks may be written down. What becomes of a length in between?", c: "A float has a fixed number of bits, so there are gaps between the values it can hold. What happens to a number in a gap?" },
    task: ({ mode }) => mode === "dial" ? { e: "Find out what the dial shows at the end, and if that is the true score.", c: "Find out what the 4 bits hold at the end, and if that is the true sum." }
      : { e: "Find out which mark is noted each time, and if two ways end at the same note.", c: "Find out which float is stored each time, and if two ways end at the same one." },
    press: ({ mode }) => mode === "dial" ? { e: "Press a place to start there. At the end, you can also press the measuring stick to open it.", c: "Press a place to choose <code>a</code>. At the end, you can also flip a bit or open float." }
      : { e: "Press the left half of the stick to change the first piece. At the end, you can go back to the dial.", c: "Press the left half of the picture to change <code>a</code>. At the end, you can go back to int." },
    watch: ({ mode }) => mode === "dial" ? { e: "Where 7 and −8 meet in the circle. What does one click across that place do to the score?", c: "Where 7 and -8 meet on the ring. What does one <code>+ 1</code> across that place do to the bits?" }
      : { e: "The arrow under the magnifying glass. Which mark is noted, and what happens to the rest?", c: "The arrow between two floats. Which one is stored, and what happens to the difference?" },
    got: ({ mode, b }) => mode === "stick" ? { e: "The stick only knows its marks, so nearly every length moves to the nearest one. Each move is a small error, so two ways to the same length can end at different notes. Ask if they are close, not if they are the same.", c: "A float is the nearest value that fits in its bits, and most numbers lie between two. Every calculation can round again, so two ways to the same result can differ. Don't compare calculated floats with <code>==</code>." }
      : b < 0 ? { e: "In a circle, going far enough forward is the same as going back. So one kind of click can add and take away. But if the true score isn't on the dial, it shows a wrong one, without any warning.", c: "Adding <code>b % size</code> is the same as subtracting, because once round the ring changes nothing. That's two's complement. A result outside the range wraps around, and <code>add</code> doesn't notice." }
      : { e: "The places form a circle, so after the highest number comes the lowest one. If the true score is on the dial, the answer is right. If not, the dial shows a wrong one, without any warning.", c: "The patterns form a ring, so after the largest number comes the smallest one. A sum inside the range is right. A sum outside it wraps around, and <code>add</code> doesn't notice: that's overflow." },
    quiz: ({ mode }) => mode === "dial" ? { q: { e: "The score is 6. You win 5 points, so the dial goes past its end. Then you lose 5 again. What does it show?", c: "<code>x</code> is 6, in 4 bits that wrap around. You add 5, which overflows, and then subtract 5 again. What is <code>x</code> now?" },
      opts: [{ e: "2, because it stopped at 7", c: "2, because it stopped at 7" }, { e: "A wrong one, because it passed 7", c: "A wrong one, because it overflowed" }, { e: "6, the right score", c: "6, the right number" }], a: 2,
      why: { e: "The dial never stops at 7. Losing 5 has the same effect as going 5 back, so it ends where it began. Only the last number has to be on the dial, not the ones on the way.", c: "On the ring, + 5 and - 5 cancel out, wherever you pass. Only the final result has to fit. That's true for integers that wrap, as in Java. C promises nothing once a signed integer overflows." } }
      : { q: { e: "A note says 0.5. You add a thin slice, and the nearest mark is still 0.5. You do this 100 times, always from the last note. What does the last note say?", c: "In a float32, 16,777,216 + 1 is rounded back to 16,777,216. You add 1 to it a thousand times, one by one. What do you get?" },
      opts: [{ e: "Still 0.5", c: "Still 16,777,216" }, { e: "The next mark after 0.5", c: "16,777,218, the next float" }, { e: "About 0.5 plus 100 slices", c: "About 16,778,216" }], a: 0,
      why: { e: "The slice is added to the note, and the note goes back to 0.5. The next slice starts from there again, so every slice is lost, however many there are.", c: "Each sum is rounded at once, and the next one starts from the rounded value. So every single 1 is lost. Adding the small numbers to each other first would keep them." } },
    start: { mode: "dial", a: 5, b: 4, x: .1, y: .2 },
    turn: { inp: { mode: "dial", a: -3, b: 5, x: .1, y: .2 }, e: "This time you begin below zero, at −3, and win 5 points. Where does the dial stop, and is that right?", c: "Now a is -3 and b is 5. Where does place end, and does the sum fit in 4 bits?" },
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
      // the way to the other scene: the simple view shows it on the last step
      const D = s.mode === "dial", tabs = { t: "cells", k: "tabs", more: !s.end, items: [{ k: "td", v: C ? "int" : "Score dial", sub: C ? "4 bits" : "whole points", pic: C ? undefined : "dice", tap: "tdial", lbl: "Show the dial", cls: D ? "on" : "" }, { k: "ts", v: C ? "float" : "Measuring stick", sub: C ? "2 bits after the point" : "parts of a metre", pic: C ? undefined : "ruler", tap: "tstick", lbl: "Show the stick", cls: D ? "" : "on" }] };
      const q = v => v === null ? "?" : C ? String(v) : f3(v);
      if (D) return [ring(s, C, end), { t: "cells", k: "sum", more: true, items: [{ k: "a", v: C ? inp.a : m(inp.a), sub: C ? "a" : "before" }, { k: "b", v: C ? inp.b : (inp.b > 0 ? "+" : "") + m(inp.b), sub: C ? "b" : "points" }, { k: "p", v: !C ? m(val(s.place)) : s.end ? val(s.place) : s.place, sub: !C ? "dial shows" : s.end ? "returned" : "place", cls: !s.end ? "on" : inp.a + inp.b === val(s.place) ? "ok" : "bad" }, ...(s.end ? [{ k: "r", v: C ? inp.a + inp.b : m(inp.a + inp.b), sub: C ? "true sum" : "true score" }] : [])] }, tabs];
      return [ruler(s, C), glass(s, C), { t: "cells", k: "notes", more: true, items: [{ k: "l", v: q(s.L), sub: C ? "left" : "piece 1" }, { k: "r", v: q(s.R), sub: C ? "right" : "piece 2" }, { k: "t", v: q(s.sum), sub: C ? "total" : "two pieces", cls: s.end ? s.sum === s.one ? "ok" : "bad" : "" }, { k: "o", v: q(s.one), sub: C ? "direct" : "one piece", cls: s.end ? s.sum === s.one ? "ok" : "bad" : "" }] }, tabs];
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
      { n: { e: "Lose points, and still end up with a score above zero although you began below it", c: "Overflow the other way: two negative numbers with a positive result" }, ok: x => x.end && x.s.mode === "dial" && x.inp.a < 0 && x.inp.b < 0 && x.result[1] > 0, by: { inp: { mode: "dial", a: -6, b: -5, x: .1, y: .2 } },
        hint: { e: "The circle closes in both directions. How low must the true score be, so that it isn't on the dial?", c: "The ring closes in both directions. How low must the true sum be, so that it doesn't fit?" }, how: { e: "You begin at −6 and lose 5. The true score is −11, but the lowest place is −8. So the dial is 16 off and shows 5.", c: "It adds -6 and -5. The true sum is -11, but the range ends at -8. So the result is 16 off: -11 + 16 = 5." } },
      { n: { e: "Find a short piece that changes nothing: with it or without it, the note stays the same", c: "Find a and b where total is the same as left: b is swallowed" }, ok: x => x.end && x.s.mode === "stick" && (x.s.sum === x.s.L || x.s.sum === x.s.R), by: { inp: { mode: "stick", a: 5, b: 4, x: .5, y: .05 } },
        hint: { e: "Near 0.5, the marks are far apart. What if a piece is shorter than half of such a gap?", c: "Floats have larger gaps where the numbers are larger. What if b is less than half a gap of a?" }, how: { e: "The first piece ends on the mark 0.5, and the next mark is 0.625. The short piece doesn't even reach half way to it, so the note stays 0.5.", c: "0.5 is a float, and the next one is 0.625. 0.05 is less than half of that gap, so the sum is rounded back to 0.5." } },
      { n: { e: "Find two pieces that both miss the marks, and still the note for both together is exactly right", c: "Find a and b that are both rounded, and still total is exactly a + b" }, ok: x => x.end && x.s.mode === "stick" && x.s.L !== x.inp.x && x.s.R !== x.inp.y && x.s.sum === Math.round((x.inp.x + x.inp.y) * 100) / 100, by: { inp: { mode: "stick", a: 5, b: 4, x: .2, y: .3 } },
        hint: { e: "One note must be too short by exactly as much as the other one is too long.", c: "One value must be rounded down by exactly as much as the other one is rounded up." }, how: { e: "0.2 is noted as 0.1875, which is 0.0125 too short. 0.3 is noted as 0.3125, which is 0.0125 too long. Together that's exactly 0.5 again.", c: "0.2 is stored as 0.1875 and 0.3 as 0.3125. One error is -0.0125, the other +0.0125. They cancel out, and 0.5 is a float." } },
    ],
    think: ["For whole numbers, ask: <b>what is the largest value this can ever reach?</b> Then look at the type. Sums and products overflow long before the inputs look big.", "For numbers with a point, ask: <b>how big is the gap between neighbours here?</b> Anything smaller than half a gap gets lost.", "Never ask if two calculated floats are equal. Ask if they are close enough.", "Things you can count, such as cents, belong in whole numbers."],
    life: ["Old car counters with five wheels go from 99999 back to 00000.", "Many older systems keep the time as seconds since 1970 in 32 bits with a sign. That number runs out in January 2038.", "Type <code>0.1 + 0.2</code> into Python or a browser's console: both answer 0.30000000000000004."],
    map: [["The dial with 16 places", "A 4-bit signed integer, -8 to 7"], ["From 7 to −8 in one click", "Overflow: the value wraps around"], ["13 clicks forward instead of 3 back", "Two's complement: -3 is stored as 1101"], ["A mark on the stick", "A number that a float can hold exactly"], ["Writing down the nearest mark", "Rounding to the nearest float"], ["The long mark when it's halfway", "Ties go to the even one"]],
    limit: "The usual sizes are 8 to 64 bits, and a float64 has 52 bits after the point where this one has 2. The rules are the same, only the gaps are far smaller. A processor also adds in one go: the loop counts so that you can watch. The stick leaves out negative floats, 0, infinity and NaN.",
    pre: "from math import floor, log2",
    py: i => i.mode === "dial" ? `add(${i.a}, ${i.b})` : `compare(${i.x}, ${i.y}, ${Math.round((i.x + i.y) * 100) / 100})`,
  });
})();
// ==== hw.logic ====
// Logic gates: a parking sign that counts cars with a few yes/no boxes. Pressing a box changes its rule, and every case is checked again.
(() => {
  const F = { AND: (a, b) => a & b, OR: (a, b) => a | b, XOR: (a, b) => a ^ b, NAND: (a, b) => 1 - (a & b) }, KIND = Object.keys(F);
  const SAY = { AND: "both", OR: "any", XOR: "just one", NAND: "not both" };
  const NEED = { AND: "two yeses", OR: "at least one yes", XOR: "exactly one yes", NAND: "anything but two yeses" };
  const RULE = { AND: "gives 1 only for two 1s", OR: "gives 1 for at least one 1", XOR: "gives 1 for exactly one 1", NAND: "gives 0 only for two 1s" };
  // the circuits: each box is [name, first input, second input, x, y]; in the order the program works them out
  const HALF = [["carry", "a", "b", 192, 36], ["s", "a", "b", 192, 124]];
  const FULL = [["c1", "a", "b", 134, 36], ["s1", "a", "b", 134, 118], ["s", "s1", "c", 240, 200], ["c2", "s1", "c", 240, 118], ["carry", "c1", "c2", 240, 36]];
  const START = { 2: ["AND", "XOR"], 3: ["AND", "XOR", "XOR", "AND", "AND"] }, net = n => n === 2 ? HALF : FULL;
  const work = (gates, cars) => { const v = { a: cars[0], b: cars[1], c: cars[2] }; net(gates.length === 2 ? 2 : 3).forEach(([k, x, y], i) => { v[k] = F[gates[i]](v[x], v[y]); }); return v; };
  const cars = n => n === 1 ? "one car" : ["no", "one", "two", "three"][n] + " cars", yes = v => v ? "yes" : "no", up = s => s[0].toUpperCase() + s.slice(1);
  const got = n => ["none", "one", "two"][n];
  // which box a sentence means, in everyday words
  const WHERE = { 2: ["top box", "bottom box"], 3: ["top left box", "middle left box", "bottom right box", "middle right box", "top right box"] };
  const cases = n => Array.from({ length: 2 ** n }, (_, i) => Array.from({ length: n }, (_, j) => i >> (n - 1 - j) & 1));
  PLAY({
    id: "hw.logic",
    name: { e: "How can boxes that only say yes or no count cars?", c: "From AND, OR and XOR to an adder" },
    aim: { e: "See how small yes-or-no rules can add numbers, if they are wired in the right way.", c: "See how AND and XOR together add two bits, and how a truth table proves it." },
    link: { e: "The boxes are gates: \"both\" is AND, \"any\" is OR, \"just one\" is XOR. No gate knows a number, but wired in the right way they add. A processor is millions of them.", c: "A gate has one fixed rule for its bits. XOR gives the sum bit, AND the carry to the next place. One such adder for each bit, and you can add large numbers." },
    story: { e: "A car park sign has two lamps: one is worth 2, the other 1. Boxes that only say yes or no should make it count the cars.", c: "Each gate turns two bits into one. Wired up in the right way, they add: <code>carry</code> is worth 2, <code>s</code> is worth 1." },
    task: { e: "Find out what each box answers, and if the sign says the right number in every case.", c: "Find out which bit each gate gives, and if the sum is right in every row." },
    press: { e: "Press a box to change its rule. On the first and last step, press a space to park a car there.", c: "Press a gate to change its type. On the first and last step, press an input to flip it." },
    watch: { e: "The list of all cases. Is the number on the sign the number of cars, every time?", c: "The truth table. Is <code>2 * carry + s</code> the right sum in every row?" },
    got: { e: "No box knows what a number is. Each one only follows its small rule, but the right rules together can count. There are only a few cases, so you can check them all and know for sure if the sign is right.", c: "No gate knows what a number is. But for two bits, <code>XOR</code> gives the sum bit and <code>AND</code> the carry, so gates can add. A small circuit can be proved right: its truth table has every input." },
    quiz: { q: { e: "A doorbell must ring when the front or the back button is pressed, or both, but only while its switch is on. Which two boxes does it need?", c: "<code>ring</code> must be 1 when <code>front</code> or <code>back</code> is 1, or both, but only while <code>on</code> is 1. Which circuit does that?" },
      opts: [{ e: "\"both\" for the buttons, then \"any\" with the switch", c: "OR(AND(front, back), on)" }, { e: "\"just one\" for the buttons, then \"both\" with the switch", c: "AND(XOR(front, back), on)" }, { e: "\"any\" for the buttons, then \"both\" with the switch", c: "AND(OR(front, back), on)" }], a: 2,
      why: { e: "\"any\" says yes for one button or for two. Then \"both\" needs that yes and the switch, so a bell that's off stays quiet. With \"just one\" it would stay quiet when both buttons are pressed.", c: "OR is 1 for one button and for two, and AND lets that through only while on is 1. XOR would give 0 when both are pressed. With AND and OR swapped, the switch alone would ring the bell." } },
    start: { n: 2, gates: START[2], cars: [1, 0, 0] },
    turn: { inp: { n: 2, gates: ["AND", "OR"], cars: [1, 0, 0] }, e: "Somebody has put in another bottom box: \"any\". In which case is the sign wrong now?", c: "The gate for s is now an OR. Which row of the truth table is wrong?" },
    inputs: [{ k: "n", n: { e: "Parking spaces", c: "Circuit" }, t: "pick", num: true, opts: [[2, { e: "Two", c: "Half adder" }], [3, { e: "Three", c: "Full adder" }]] }],
    fix(inp, k) { if (k === "n") inp.gates = START[inp.n].slice(); return inp; },
    keep: true,
    tries: [
      { n: { e: "Bottom box says \"both\"", c: "s = AND(a, b)" }, inp: { n: 2, gates: ["AND", "AND"], cars: [1, 0, 0] } },
      { n: { e: "Three spaces, one wrong box", c: "Full adder, one wrong gate" }, inp: { n: 3, gates: START[3], cars: [1, 1, 0] } },
    ],
    random(r) { const n = r() < .5 ? 2 : 3; return { n, gates: START[n].map(g => r() < .6 ? g : KIND[Math.floor(r() * 4)]), cars: [0, 0, 0].map(() => r() < .5 ? 1 : 0) }; },
    hint: { e: "Press a box to give it another rule. On the first and the last step you can also press a space to park a car.", c: "Press a gate to change its type. On the first and the last step you can also press an input to flip it." },
    code: ({ n, gates: g }) => n === 2 ? R`NAND = lambda a, b: 1 - (a & b)
NOT = lambda a: NAND(a, a)
AND = lambda a, b: NOT(NAND(a, b))
OR = lambda a, b: NAND(NOT(a), NOT(b))
XOR = lambda a, b: AND(OR(a, b), NAND(a, b))

def half_adder(a, b):
    carry = ${g[0]}(a, b)
    s = ${g[1]}(a, b)
    return carry, s

def truth_table():
    rows = []
    for a, b in product((0, 1), repeat=2):
        carry, s = half_adder(a, b)
        ok = 2 * carry + s == a + b
        rows.append((a, b, carry, s, ok))
    return rows` : R`NAND = lambda a, b: 1 - (a & b)
NOT = lambda a: NAND(a, a)
AND = lambda a, b: NOT(NAND(a, b))
OR = lambda a, b: NAND(NOT(a), NOT(b))
XOR = lambda a, b: AND(OR(a, b), NAND(a, b))

def full_adder(a, b, c):
    c1, s1 = ${g[0]}(a, b), ${g[1]}(a, b)
    s = ${g[2]}(s1, c)
    c2 = ${g[3]}(s1, c)
    carry = ${g[4]}(c1, c2)
    return carry, s

def truth_table():
    rows = []
    for a, b, c in product((0, 1), repeat=3):
        carry, s = full_adder(a, b, c)
        ok = 2 * carry + s == a + b + c
        rows.append((a, b, c, carry, s, ok))
    return rows`,
    run({ n, gates, cars: mine }, add) {
      const rows = [], N = net(n), two = n === 2, L = two ? { loop: [14, 15], first: [8], rest: [9, 10, 16, 17], end: 18 } : { loop: [16, 17], first: [8], rest: [9, 10, 11, 12, 18, 19], end: 20 };
      const st = (now, known, free) => ({ now, v: Object.fromEntries(Object.entries(work(gates, now)).filter(([k]) => "abc".includes(k) && k.length === 1 || !known || known.includes(k))), rows, free: !!free });
      const box = (i, v) => { const [k, x, y] = N[i], g = gates[i], c = v[x] + v[y]; return [`the ${WHERE[n][i]} ("${SAY[g]}") needs ${NEED[g]} and gets ${got(c)}, so it says <b>${yes(v[k])}</b>`, `<code>${k} = ${g}(${v[x]}, ${v[y]})</code> is ${v[k]}: ${g} ${RULE[g]}`]; };
      const signs = (right, why) => ({ opts: ["0", "1", "2", "3"], a: right, why });
      const m0 = mine.slice(0, n);
      add(two ? [13] : [15], st(m0, null, true), `A space with a car says yes, an empty one says no. A yes from the ${two ? "top" : "top right"} box switches on lamp 2, a yes from the ${two ? "bottom" : "bottom right"} box lamp 1. Now we check <b>every</b> case, one after the other.`, `Each input is 0 or 1, and each gate makes one bit from two. <code>truth_table()</code> now goes through all ${2 ** n} possible inputs.`);
      cases(n).forEach((c, i) => {
        const v = work(gates, c), t = c.reduce((a, b) => a + b, 0), says = 2 * v.carry + v.s, ok = says === t;
        const which = two && i === 1 ? { q: { e: "One car, in the second space. Which boxes will say yes?", c: "a = 0 and b = 1. Which gates will give 1?" }, opts: [{ e: "Only the top box", c: "Only carry" }, { e: "Both boxes", c: "Both of them" }, { e: "Only the bottom box", c: "Only s" }, { e: "Neither of them", c: "None" }], a: v.carry ? (v.s ? 1 : 0) : v.s ? 2 : 3, why: gates[0] === gates[1] ? { e: `Both boxes hear one yes and one no, and both have the same rule. "${SAY[gates[0]]}" makes that a ${yes(v.s)}.`, c: `Both gates get 0 and 1, and both have the same type. ${gates[0]} ${RULE[gates[0]]}.` } : { e: `Both boxes hear one yes and one no. The rule "${SAY[gates[0]]}" makes that a ${yes(v.carry)}, the rule "${SAY[gates[1]]}" a ${yes(v.s)}.`, c: `Both gates get 0 and 1. ${gates[0]} ${RULE[gates[0]]}, and ${gates[1]} ${RULE[gates[1]]}.` } } : null;
        const A = box(0, v), B = two ? null : box(1, v);
        if (two) add([...L.loop, ...L.first], st(c, ["carry"]), `${t === 1 ? `One car, in the ${c[0] ? "first" : "second"} space` : up(cars(t))}. ${up(A[0])}.`, `${A[1]}. This bit is worth 2.`, which);
        else add([...L.loop, ...L.first], st(c, ["c1", "s1"]), `${up(cars(t))}. First the two boxes on the left look at spaces 1 and 2: "${SAY[gates[0]]}" says <b>${yes(v.c1)}</b> and "${SAY[gates[1]]}" says <b>${yes(v.s1)}</b>.`, `<code>c1 = ${gates[0]}(${c[0]}, ${c[1]})</code> is ${v.c1} and <code>s1 = ${gates[1]}(${c[0]}, ${c[1]})</code> is ${v.s1}. They only look at <code>a</code> and <code>b</code>; <code>c</code> is still to come.`);
        rows.push([...c, v.carry, v.s, ok]);
        const Z = box(two ? 1 : 4, v), ask = i === 2 ** n - 1 || !two && i === 3;
        add(L.rest, st(c), (two ? up(Z[0]) + ". " : `Now space 3 joins in, and lamp 1 is ${v.s ? "on" : "off"}. For lamp 2, ${Z[0]}. `) + `The sign says ${says}. ${ok ? "That's true." : `<b>That's wrong</b>: there ${t === 1 ? "is" : "are"} ${cars(t)}.`}`,
          (two ? Z[1] : `<code>s</code> is ${v.s}, <code>c2</code> is ${v.c2}, and ${Z[1]}`) + `. Together <code>2 * ${v.carry} + ${v.s}</code> = ${says}, ${ok ? "which is right." : `but <code>${c.join(" + ")}</code> is ${t}.`}`,
          ask ? { q: { e: `${two ? "Both spaces are full" : up(cars(t)) + " now"}. Follow the rules: what will the sign say?`, c: `The inputs are ${c.join(", ")}. What is 2 * carry + s in this circuit?` }, ...signs(says, { e: `Lamp 2 is ${v.carry ? "on" : "off"} and lamp 1 is ${v.s ? "on" : "off"}. ${ok ? "The boxes don't count. They only follow their rules, and it comes out right." : "The boxes know nothing about cars. They follow their rules, right or wrong."}`, c: `carry is ${v.carry} and s is ${v.s}. ${ok ? t === 3 ? "1 + 1 + 1 is 11 in binary: sum bit 1, carry 1." : "1 + 1 is 10 in binary, so the 1 moves to the next place: that's the carry." : "The gates don't know what a number is. The type of each gate decides."}` }) } : null);
      });
      const bad = rows.filter(r => !r[n + 2]), f = bad[0], now = work(gates, m0), num = r => 2 * r[n] + r[n + 1];
      const askFix = two && gates[0] === "AND" && gates[1] !== "XOR" ? { q: { e: "Lamp 2 is always right. Which rule does the bottom box need?", c: "carry is always right. Which gate does s need?" }, opts: [...["AND", "XOR", "OR"].map(g => ({ e: `"${SAY[g]}"`, c: g }))], a: 1, why: { e: "With two cars, lamp 2 says it all, so lamp 1 must stay dark. It may only shine for exactly one car.", c: "1 + 1 = 10 in binary, so the sum bit must be 0 when both inputs are 1. OR gives 1 there, XOR gives 0." } } : null;
      add([L.end], st(m0, null, true), bad.length ? `${bad.length === rows.length ? "All cases are" : bad.length === 1 ? `1 of ${rows.length} cases is` : `${bad.length} of ${rows.length} cases are`} wrong. With ${cars(f.slice(0, n).reduce((a, b) => a + b, 0))} it says ${num(f)}. So at least one box has the wrong rule.` : `The sign is right in all ${rows.length} cases, though no box knows what a number is. The right rules together can count.`,
        bad.length ? `${bad.length} of ${rows.length} rows ${bad.length === 1 ? "is" : "are"} wrong, first the one for <code>${f.slice(0, n).join(", ")}</code>. So at least one gate has the wrong type.` : two ? "This is a <b>half adder</b>: <code>carry = AND(a, b)</code>, <code>s = XOR(a, b)</code>. It has no room for a carry coming in, so only the lowest place can use it. All the others need a full adder." : "This is a <b>full adder</b>. Chain one per bit, each <code>carry</code> into the next <code>c</code>, and you can add numbers of any width.", askFix);
      return [rows.map(r => r.slice()), [now.carry, now.s]];
    },
    draw(s, { inp, code }) {
      const n = inp.n, two = n === 2, N = net(n), v = s.v, SP = [["a", 36], ["b", two ? 124 : 118], ["c", 200]].slice(0, n), on = k => v[k] === 1, yn = k => v[k] === undefined ? "…" : code ? v[k] : yes(v[k]), LX = 332, says = v.carry === undefined || v.s === undefined ? null : 2 * v.carry + v.s, t = s.now.reduce((a, b) => a + b, 0);
      const y1 = two ? 124 : 200;
      const boards = [{ t: "graph", h: code ? two ? 162 : 240 : two ? 170 : 246, mw: 480, can: code ? "Press a gate to change its type" : "Press a box to change its rule", cap: code ? "inputs, gates, outputs" : "The spaces, the boxes with their rules, the sign", alt: "Inputs on the left, gates in the middle, two lamps on the right",
        nodes: [...SP.map(([k, y], i) => ({ k, x: 35, y, box: true, bw: 62, v: code ? k : "space " + (i + 1), sub: code ? v[k] : v[k] ? "" : "empty", pic: !code && v[k] ? "car" : undefined, cls: v[k] ? "on" : "", tap: s.free ? "p" + i : undefined, lbl: code ? `${k} is ${v[k]}, press to flip` : `Space ${i + 1}, ${v[k] ? "a car: press to drive it away" : "empty: press to park a car"}` })),
          ...N.map(([k, , , x, y], i) => ({ k, x, y, box: true, bw: 78, v: code ? inp.gates[i] : SAY[inp.gates[i]], sub: (code ? k + " = " : "") + yn(k), cls: v[k] === undefined ? "wait" : on(k) ? "on" : "", tap: "g" + i, lbl: code ? `${k}: ${inp.gates[i]}, press to change the gate` : `The ${WHERE[n][i]} with the rule "${SAY[inp.gates[i]]}", press to change it` })),
          { k: "L2", x: LX, y: 36, v: "2", r: 18, sub: v.carry === undefined ? "…" : on("carry") ? "on" : "off", cls: on("carry") ? "on" : "" }, { k: "L1", x: LX, y: y1, v: "1", r: 18, sub: v.s === undefined ? "…" : on("s") ? "on" : "off", cls: on("s") ? "on" : "" }],
        edges: [...N.flatMap(([k, x, y]) => [x, y].map(a => ({ a, b: k, k: a + "-" + k, bend: a === "c2" ? 62 : undefined, cls: on(a) ? "on" : "" }))), { a: "carry", b: "L2", cls: on("carry") ? "on" : "" }, { a: "s", b: "L1", cls: on("s") ? "on" : "" }] },
        { t: "vars", more: true, items: [[code ? n === 2 ? "a + b" : "a + b + c" : "cars", t], [code ? "2 * carry + s" : "the sign says", says === null ? "…" : says, says === null ? "" : says === t ? "ok" : "bad"]] }];
      const all = cases(n), at = i => s.rows[i], cur = i => !s.free && s.now.join() === all[i].join();
      boards.push(two ? { t: "table", cap: code ? "truth table" : "Every case, one by one", cols: code ? ["a", "b", "carry", "s", "ok"] : ["1st space", "2nd space", "sign says", "right?"], rows: all.map((c, i) => { const r = at(i); return { k: i, cls: r ? r[4] ? "ok" : "bad" : cur(i) ? "on" : "", cells: code ? [...c, r ? r[2] : "·", r ? r[3] : "·", r ? r[4] ? "True" : "False" : "·"] : [...c.map(x => x ? "a car" : "empty"), r ? 2 * r[2] + r[3] : "·", r ? r[4] ? "yes" : "no" : "·"] }; }) }
        : { t: "cells", cap: code ? "truth table: a b c, and what comes out" : "Every case (1 = a car): what the sign says", items: all.map((c, i) => { const r = at(i); return { k: i, v: c.join(" "), sub: r ? (code ? "gives " : "says ") + (2 * r[3] + r[4]) : "·", cls: r ? r[5] ? "ok" : "bad" : cur(i) ? "on" : "" }; }) });
      return boards;
    },
    tap(k, s, inp) {
      const i = +k.slice(1);
      if (k[0] === "g" && i < inp.gates.length) inp.gates[i] = KIND[(KIND.indexOf(inp.gates[i]) + 1) % 4];
      else if (k[0] === "p") inp.cars[i] = 1 - inp.cars[i];
      return { inp };
    },
    goals: [
      { n: { e: "Two spaces: make the sign wrong in all 4 cases", c: "Two inputs: make all 4 rows wrong" }, ok: x => x.end && x.inp.n === 2 && x.result[0].every(r => !r[4]), by: { inp: { n: 2, gates: ["NAND", "XOR"], cars: [1, 1, 0] } },
        hint: { e: "With no car at all, both lamps should be dark. Which rule says yes even then?", c: "For 0 and 0, both bits should be 0. Which gate gives 1 even then?" }, how: { e: "It gives the top box the rule \"not both\". Now lamp 2 is on when it should be off, and off when it should be on. So every case is wrong.", c: "It makes carry a NAND. That gate gives exactly the opposite of AND, so carry is wrong in all 4 rows." } },
      { n: { e: "Three spaces: find the wrong box and repair it", c: "Repair the full adder: all 8 rows right" }, ok: x => x.end && x.inp.n === 3 && x.result[0].every(r => r[5]), by: { inp: { n: 3, gates: ["AND", "XOR", "XOR", "AND", "OR"], cars: [1, 1, 1] } },
        hint: { e: "Look at the wrong cases in the list. Is it lamp 1 or lamp 2 that is wrong there? Which box switches it?", c: "Look at the wrong rows. Is it carry or s that is wrong there? Which gate makes it?" }, how: { e: "It gives the top right box the rule \"any\". The two boxes before it each look for a pair of cars, and one pair is enough for lamp 2.", c: "It makes carry = OR(c1, c2). Each of c1 and c2 reports a carry, and one of them is enough. They are never both 1." } },
      { n: { e: "Three spaces, always right, with \"not both\" in three of the boxes", c: "A correct full adder with three NAND gates in it" }, ok: x => x.end && x.inp.n === 3 && x.result[0].every(r => r[5]) && x.inp.gates.filter(g => g === "NAND").length === 3, by: { inp: { n: 3, gates: ["NAND", "XOR", "XOR", "NAND", "NAND"], cars: [1, 1, 1] } },
        hint: { e: "Two of the boxes look for a pair of cars. What if they said no when they find one?", c: "c1 and c2 report a carry. What if both did it with a 0 and not with a 1?" }, how: { e: "The two boxes that look for a pair now say no when they find one. At the top right, \"not both\" turns that round: one no is enough to light lamp 2.", c: "c1 and c2 become NANDs, so a 0 means a carry. The last NAND gives 1 as soon as one of them is 0. That equals OR of two ANDs." } },
    ],
    think: ["Write down <b>every case</b> first. With two inputs there are only 4, with three only 8. Then look for a rule that fits.", "Say the rule in words: \"both\" is AND, \"at least one\" is OR, \"exactly one\" is XOR, \"not both\" is NAND.", "Test the case where everything is on. That's where \"any\" and \"just one\" differ, and where many circuits go wrong.", "To add longer numbers, chain small circuits: each full adder hands its carry to the next one, as when you add on paper."],
    life: ["A stair light with a switch at each end is an XOR: flipping either switch changes the light.", "Many machines start only while the door is closed <b>and</b> the button is pressed: that's an AND.", "A car's warning light comes on when <b>any</b> door is open: that's an OR.", "The part of a processor that adds is made of circuits like this one, repeated for every bit."],
    map: [["A space, with a car or empty", "An input bit, 1 or 0"], ["A box with a rule", "A logic gate"], ["\"Both\", \"any\", \"just one\", \"not both\"", "AND, OR, XOR, NAND"], ["The lamp worth 1", "The sum bit <code>s</code>"], ["The lamp worth 2", "The <code>carry</code>"], ["The list of every case", "The truth table"]],
    limit: "The boxes here answer at once. Real gates need a tiny moment each, and in a long chain of adders the carry has to pass through all of them. And these circuits only calculate: to remember something, gates need their own output fed back in.",
    pre: "from itertools import product",
    py: ({ n, cars: c }) => `[truth_table(), ${n === 2 ? "half" : "full"}_adder(${c.slice(0, n).join(", ")})]`,
  });
})();
// ==== hw.transistor ====
// A transistor as a switch worked by voltage, and two of them in a pair: one fills the output, the other empties it. Told as water valves that are pushed by water.
(() => {
  const LEVELS = [0, 2, 4, 6, 8, 10], T = 3;   // tenths of a volt
  const V = x => (x / 10).toFixed(1), opens = (kind, g) => kind === "n" ? g > T : g < 10 - T;
  const settle = (up, down, out) => up && down ? 5 : up ? 10 : down ? 0 : out;   // out in tenths, too
  const KE = { n: "push-open", p: "push-shut" }, KC = { n: "nMOS", p: "pMOS" }, an = k => (k === "n" ? "an " : "a ") + KC[k], other = k => k === "n" ? "p" : "n";
  const how = o => o === 10 ? "full" : o === 0 ? "empty" : "half full", num = x => String(x / 10);
  const START = { top: "p", bottom: "n", moves: ["v2", "v4", "v10", "v0"] };

  // the lines that run while both transistors are asked whether they conduct
  const asks = s => [10, 5, s.top === "n" ? 6 : 7, 11, 5, s.bottom === "n" ? 6 : 7];
  // the second half of every action: with the two valves as they are now, what happens in the tube?
  function flow(s, add, q) {
    const was = s.out, now = settle(s.up, s.down, was), took = Math.max(0, now - was), leak = s.up && s.down;
    s.out = now; s.used += took; s.phase = "flow"; s.flow = leak ? "leak" : now > was ? "fill" : now < was ? "drain" : "";
    s.log.push({ g: s.g, top: s.top, bottom: s.bottom, out: now, was, leak, cut: !s.up && !s.down });
    const L = leak ? [12, 13] : s.up ? [12, 14, 15] : s.down ? [12, 14, 16, 17] : [12, 14, 16, 18];
    add(L, s,
      leak ? "Both valves are open, so water <b>runs straight through</b> from the tank to the drain. It does nothing useful, and the tube is stuck half way: neither full nor empty."
        : s.up ? now > was ? "The way to the tank is open and the way to the drain is shut. So the tube fills up, with water taken from the tank." : "The tube is open to the tank only, and it's full already. Nothing moves, and nothing is used."
          : s.down ? now < was ? "The way to the drain is open and the tank is cut off. So the tube runs empty. That costs no new water: it was paid for when the tube was filled." : "The tube is open to the drain only, and it's empty already. Nothing moves, and nothing is used."
            : `Both valves are shut. The tube is cut off from everything, so it <b>keeps what it had</b>: it stays ${how(now)}.`,
      leak ? "Both conduct: current flows from the supply straight to ground. <code>out</code> is somewhere in the middle, neither a clean 1 nor a clean 0, and for as long as this lasts the power turns into heat."
        : s.up ? now > was ? `Only the path to the supply conducts, so <code>out</code> is charged to 1. That charge (${num(took)}) comes from the supply: switching costs power.` : "Only the path to the supply conducts, and <code>out</code> is 1 already. No current flows, so no power is used."
          : s.down ? now < was ? "Only the path to ground conducts, so the charge in <code>out</code> runs off and it becomes 0. That takes nothing new from the supply." : "Only the path to ground conducts, and <code>out</code> is 0 already. No current flows."
            : `Neither conducts, so <code>settle</code> returns <code>out</code> as it was: ${num(now)}. A cut-off wire keeps its charge for a while.`, q);
  }
  function press(s, key, add, inp, quiz) {
    if (key[0] === "v") {
      const g = +key.slice(1), was = s.g, u0 = s.up, d0 = s.down;
      if (g === was) { s.phase = "gate"; s.flow = ""; add(null, s, `The pressure is ${g} already. Choose another number to push harder or less hard.`, `<code>gate</code> is ${V(g)} already. Choose another voltage.`); return; }
      s.g = g; s.up = opens(s.top, g); s.down = opens(s.bottom, g); s.phase = "gate"; s.flow = "";
      const ch = [s.up !== u0 && ["top", s.up, s.top], s.down !== d0 && ["bottom", s.down, s.bottom]].filter(Boolean);
      const both = ch.length > 1 && s.up === s.down, word = g > was ? "rises" : "falls", ask = quiz === 1 ? { q: { e: "You push a little: pressure 2. What happens to the bottom valve?", c: "gate goes from 0.0 to 0.2. What does the bottom transistor do?" }, opts: [{ e: "It opens a little", c: "It conducts a little" }, { e: "Nothing yet", c: "Nothing, it stays off" }, { e: "It opens all the way", c: "It turns on" }], a: 1, why: { e: "The valve has a spring. A push that's weaker than the spring does nothing at all.", c: "0.2 is below THRESHOLD, 0.3. That margin is useful: small disturbances don't flip the switch." } }
        : quiz === 2 ? { q: { e: "Now the way in and the way out are both open. What will the water do?", c: "At 0.4 both transistors conduct. What happens now?" }, opts: [{ e: "It runs from the tank straight to the drain", c: "Current flows from supply to ground" }, { e: "The tube runs empty", c: "out becomes a clean 0" }, { e: "The tube stays full", c: "out stays a clean 1" }], a: 0, why: { e: "With both open there's a way all through. That wastes water, so a good design rushes past the middle.", c: "For a moment both conduct. That's one reason why switching costs power, and why chips avoid voltages in the middle." } } : null;
      const verb = (w, o) => `the ${w} valve ${o ? "opens" : "shuts"}`, vc = (w, o, k) => `the ${w} <code>"${k}"</code> ${o ? "turns on" : "turns off"}`;
      add(asks(s), s, ch.length ? `The pressure ${word} to ${g}: ${both ? `both valves ${s.up ? "open" : "shut"}` : ch.map(c => verb(c[0], c[1])).join(" and ")}. ${ch.length > 1 ? "One push works both." : `The ${ch[0][0] === "top" ? "bottom" : "top"} one stays ${(ch[0][0] === "top" ? s.down : s.up) ? "open" : "shut"}.`}` : `The pressure ${word} to ${g}, and no valve moves. A valve changes only when the push passes a certain point.`,
        ch.length ? `<code>gate</code> is ${V(g)}: ${both ? `both turn ${s.up ? "on" : "off"}` : ch.map(c => vc(...c)).join(" and ")}. An <code>"n"</code> needs more than 0.3, a <code>"p"</code> less than 0.7.` : `<code>gate</code> is ${V(g)}, and both transistors stay as they are. No threshold was passed.`, quiz === 1 ? ask : null);
      const q2 = quiz === 2 ? ask : quiz === 3 ? { q: { e: "The top valve is shut now, the bottom one is open. What will the tube be?", c: "Only the bottom transistor conducts now. What will out be?" }, opts: [{ e: "Full, because the push is strong", c: "1, the same as the gate" }, { e: "Half full, as before", c: "0.5, as before" }, { e: "Empty, because it's open to the drain", c: "0, because it's joined to ground" }], a: 2, why: { e: "Strong push, empty tube. This pair always gives the opposite of what you push.", c: "Gate 1 gives out 0, and gate 0 gives out 1. Two transistors have built a NOT gate." } }
        : quiz === 4 ? { q: { e: "Only the top valve is open now. What will the tube be?", c: "Only the top transistor conducts now. What will out be?" }, opts: [{ e: "Empty, because nobody pushes", c: "0, the same as the gate" }, { e: "Full, because it's open to the tank", c: "1, because it's joined to the supply" }, { e: "Half full, as before", c: "0.5, as before" }], a: 1, why: { e: "No push, full tube. Again it's the opposite of what you push.", c: "Gate 0 gives out 1: again the opposite. That's what a NOT gate does." } } : null;
      flow(s, add, q2);
    } else {
      const top = key === "top", w = top ? "top" : "bottom"; s[w] = other(s[w]); s.up = opens(s.top, s.g); s.down = opens(s.bottom, s.g); s.phase = "gate"; s.flow = "";
      const k = s[w], o = top ? s.up : s.down;
      add(asks(s), s, `You put in the other kind: the ${w} valve is now "${KE[k]}". ${k === "n" ? "Its spring holds it shut until the push is strong enough." : "It stands open, and a strong push shuts it."} At pressure ${s.g} it's ${o ? "open" : "shut"}.`, `The ${w} transistor is now ${an(k)}, kind <code>"${k}"</code>. It conducts when <code>gate</code> is ${k === "n" ? "above 0.3" : "below 0.7"}, so at ${V(s.g)} it's ${o ? "on" : "off"}.`);
      flow(s, add);
    }
  }
  const res = s => [s.log.map(x => x.out / 10), s.used / 10];
  PLAY({
    id: "hw.transistor",
    name: { e: "A valve that water itself can push", c: "Two transistors make a NOT gate" },
    aim: { e: "See how a switch can be worked without a finger, and how two of them make a gate.", c: "See how a voltage turns a transistor on or off, and how two of them make a NOT gate." },
    link: { e: "Pressure is the voltage, and a valve is a transistor: water itself pushes it. So one switch can work the next. This pair makes a gate, NOT. The water used up is the power.", c: "A transistor is a switch that a voltage works. One of each kind makes a NOT gate: one joins out to 1, the other joins it to 0. Each change of out costs a bit of power." },
    story: { e: "In a water toy, a side pipe pushes two valves at once. The top one lets water into a tube, the bottom one lets it out.", c: "A transistor is a switch that a voltage turns on or off. Here one joins <code>out</code> to the supply, the other joins it to ground." },
    task: { e: "Find out which valves are open at each pressure, and what that does to the tube.", c: "Find out which transistors are on at each voltage, and what that does to <code>out</code>." },
    press: { e: "Press a number to push harder or less hard. Press a valve to swap it for the other kind.", c: "Press a voltage to set <code>gate</code>. Press a transistor to swap <code>\"n\"</code> and <code>\"p\"</code>." },
    watch: { e: "The words OPEN and SHUT on the two valves. Do both ever say the same, and what does the water do then?", c: "The words ON and OFF on the two transistors. Are both ever the same, and what does <code>out</code> do then?" },
    got: ({ top, bottom }) => top === bottom ? { e: "Two valves of the same kind always do the same. When both are open, water runs straight through. When both are shut, the tube only keeps what it had. For a clear full or empty, you need two opposite kinds.", c: "Two transistors of the same kind turn on and off together. Both on: current runs straight to ground. Both off: <code>out</code> is cut off. That's why CMOS pairs an <code>\"n\"</code> with a <code>\"p\"</code>." }
      : { e: "A push alone can open or shut a valve. With two opposite kinds, a full push opens one and shuts the other, and no push does the reverse. So the tube is full or empty, and new water is needed only to fill it.", c: "A transistor is a switch worked by a voltage. In a CMOS pair, a <code>gate</code> of 0 or 1 turns one on and the other off, so <code>out</code> is a clean 0 or 1. Power goes mainly into changes of <code>out</code>." },
    quiz: { q: { e: "Two push-open valves sit one after the other in the pipe to the drain. Each has its own push. When can the tube run empty?", c: "Two nMOS transistors sit one after the other between <code>out</code> and ground, each with its own gate. When can <code>out</code> become 0?" },
      opts: [{ e: "As soon as one of them is pushed", c: "As soon as one of the gates is 1" }, { e: "Only while both are pushed", c: "Only while both gates are 1" }, { e: "When neither of them is pushed", c: "When both of the gates are 0" }], a: 1,
      why: { e: "The water has to get through both, so one shut valve is enough to stop it. If the two sat side by side, each with its own way to the drain, one open valve would do.", c: "In a row, both have to conduct. Add two pMOS side by side between the supply and out, and you have a NAND gate: it gives 0 only when both inputs are 1." } },
    start: START,
    turn: { inp: { top: "p", bottom: "n", moves: ["v10", "v8", "v6", "v0"] }, e: "Now you push hard at once, and then you let go slowly. What does the tube do on the way?", c: "Now gate goes to 1.0 at once and then slowly back to 0. What does out do on the way?" },
    tries: [
      { n: { e: "Both \"push-shut\"", c: "Two of kind \"p\"" }, inp: { top: "p", bottom: "p", moves: ["v10", "v0"] } },
      { n: { e: "Both \"push-open\"", c: "Two of kind \"n\"" }, inp: { top: "n", bottom: "n", moves: ["v10", "v0"] } },
      { n: { e: "Slowly up and down", c: "A slow input" }, inp: { top: "p", bottom: "n", moves: ["v2", "v4", "v6", "v8", "v6", "v4", "v2"] } },
    ],
    random(r) { const k = () => r() < .5 ? "n" : "p", n = 2 + Math.floor(r() * 3); return { top: k(), bottom: k(), moves: Array.from({ length: n }, () => "v" + LEVELS[Math.floor(r() * 6)]) }; },
    hint: { e: "Press a number to change the pressure. Press a valve in the picture to swap it for the other kind.", c: "Press a voltage to change <code>gate</code>. Press a transistor in the picture to swap <code>\"n\"</code> and <code>\"p\"</code>." },
    code: R`SUPPLY, GROUND = 1, 0
THRESHOLD = 0.3

def conducts(kind, gate):
    if kind == "n":
        return gate > THRESHOLD
    return gate < SUPPLY - THRESHOLD

def settle(top, bottom, gate, out):
    up = conducts(top, gate)
    down = conducts(bottom, gate)
    if up and down:
        return 0.5  # straight through
    if up:
        return SUPPLY
    if down:
        return GROUND
    return out  # keeps its charge`,
    run(inp, add) {
      const s = { top: inp.top, bottom: inp.bottom, g: 0, up: opens(inp.top, 0), down: opens(inp.bottom, 0), out: 0, used: 0, phase: "gate", flow: "", log: [], done: 0 };
      const same = inp.top === "p" && inp.bottom === "n" && inp.moves, state = o => o ? "open" : "shut";
      add(asks(s), s, `No push yet: pressure 0. The top valve is "${KE[s.top]}", so it's ${state(s.up)}. The bottom one is "${KE[s.bottom]}", so it's ${state(s.down)}. The tube is still empty.`, `<code>gate</code> is 0.0. The top one is ${an(s.top)} (kind <code>"${s.top}"</code>), the bottom one is ${an(s.bottom)} (kind <code>"${s.bottom}"</code>). <code>out</code> starts at 0.`);
      flow(s, add);
      const Q = same && { "v2 v4 v10 v0": [1, 2, 3, 0], "v10 v8 v6 v0": [3, 0, 2, 4] }[inp.moves.join(" ")] || [];   // which question comes before which move
      inp.moves.forEach((k, i) => press(s, k, add, inp, Q[i] || 0));
      s.phase = "gate"; s.flow = ""; s.done = s.log.length;
      const not = s.top === "p" && s.bottom === "n";
      add(null, s, `${not ? "So this pair turns things round: strong push, empty tube; no push, full tube. No hand touched a valve, only water did." : s.top === s.bottom ? "Both valves are of the same kind, so one push always opens both or shuts both." : "So this pair does what the push does: strong push, full tube; no push, empty tube."}`, `${not ? "Input 0 gives 1 and input 1 gives 0: that's a <b>NOT gate</b>, also called an inverter. Its <code>out</code> can work the next gate." : s.top === s.bottom ? "Both transistors are of the same kind, so they always turn on or off together." : "Here <code>out</code> follows the input: 1 gives 1, and 0 gives 0."}`);
      return res(s);
    },
    act(s, key, add, inp, o) { let E = o && o.skipped ? "The example was played to its end first. " : ""; press(s, key, (l, st, e, c, q) => { add(l, st, E + e, E + c, q); E = ""; }, inp); },
    acts: () => [{ k: "top", n: { e: "Swap top", c: "Swap top" }, ic: "sync" }, { k: "bottom", n: { e: "Swap bottom", c: "Swap bottom" }, ic: "sync" }],
    draw(s, { code }) {
      const W = "var(--acline)", wet = { cls: "seen", fill: W, line: W }, dry = {}, box = (x1, y1, x2, y2) => [[x1, y1], [x2, y1], [x2, y2], [x1, y2]];
      // what can be pressed: the corner is listed many times, because the small hand sits at the mean of the points. So it stays off the words
      const press = (x1, y1, x2, y2) => [...Array(24).fill([x1, y1]), [x2, y1], [x2, y2], [x1, y2]];
      const pipe = (k, x1, y1, x2, y2, w) => ({ s: "poly", k, pts: box(x1, y1, x2, y2), ...(w ? wet : dry) });
      const has = s.out > 0 || s.flow === "leak", run = s.flow === "leak", drain = run || s.flow === "drain", push = s.g / 10;
      const valve = (w, y, open, kind) => {
        const lbl = code ? `The ${w} transistor, kind ${kind}, ${open ? "on" : "off"}: press to swap its kind` : `The ${w} valve, ${KE[kind]}, ${open ? "open" : "shut"}: press to swap it`, tap = { tap: w, lbl };
        return [{ s: "poly", k: w + "b", pts: box(10.4, y, 21.6, y + 4.2), cls: open ? "on" : "" }, { s: "text", k: w + "t", x: 16, y: y + 1.3, v: code ? `${KC[kind]} "${kind}"` : KE[kind] }, { s: "text", k: w + "s", x: 16, y: y + 3, v: code ? (open ? "ON" : "OFF") : open ? "OPEN" : "SHUT" }, { s: "poly", k: w + "p", pts: press(10.4, y, 21.6, y + 4.2), fill: "transparent", line: "transparent", ...tap }];
      };
      const h = 8.6 * (s.out / 10);
      return [
        { t: "scene", x: [0, 36], y: [0, 25], down: true, h: 252, mw: 460, alt: "A tank above, two valves below each other, a tube between them and a drain at the bottom", shapes: [
          { s: "poly", k: "tank", pts: box(9, .4, 23, 3.2), ...wet }, { s: "text", k: "tankt", x: 16, y: 1.8, v: code ? "supply, 1" : "tank, always full" },
          pipe("p1", 15, 3.2, 17, 5.2, true), pipe("p2", 15, 9.4, 17, 15.4, has), pipe("side", 17, 11.4, 27, 13.4, has),
          { s: "poly", k: "tube", pts: box(27, 7.6, 33, 16.8) }, { s: "poly", k: "level", pts: box(27.4, 16.4 - h, 32.6, 16.4), ...wet }, { s: "text", k: "outn", x: 30, y: 6.2, v: code ? "out" : "tube" }, { s: "text", k: "outv", x: 30, y: 18.3, v: code ? "= " + num(s.out) : how(s.out) },
          pipe("p3", 15, 19.6, 17, 22, drain), { s: "poly", k: "drain", pts: box(9, 22, 23, 24.6) }, { s: "text", k: "drt", x: 16, y: 23.3, v: code ? "ground, 0" : "drain" },
          { s: "line", k: "c1", a: [4, 10.4], b: [4, 7.3], cls: push ? "on" : "" }, { s: "line", k: "c4", a: [4, 14.4], b: [4, 17.5], cls: push ? "on" : "" }, { s: "arrow", k: "c2", a: [4, 7.3], b: [10, 7.3], cls: push ? "on" : "" }, { s: "arrow", k: "c3", a: [4, 17.5], b: [10, 17.5], cls: push ? "on" : "" },
          { s: "poly", k: "gb", pts: box(1, 10.4, 7, 14.4), cls: push ? "on" : "" }, { s: "text", k: "gt", x: 4, y: 11.7, v: code ? "gate" : "push" }, { s: "text", k: "gv", x: 4, y: 13.3, v: code ? V(s.g) : s.g },
          ...valve("top", 5.2, s.up, s.top), ...valve("bottom", 15.4, s.down, s.bottom),
          run || s.flow === "fill" ? { s: "arrow", k: "f1", a: [24, 4], b: [24, 10], cls: run ? "bad" : "on" } : null, s.flow === "fill" ? { s: "arrow", k: "f2", a: [22.6, 10.4], b: [26.4, 10.4], cls: "on" } : null,
          run || s.flow === "drain" ? { s: "arrow", k: "f3", a: [24, 15], b: [24, 21.4], cls: run ? "bad" : "on" } : null, s.flow === "drain" ? { s: "arrow", k: "f4", a: [26.4, 14.4], b: [22.6, 14.4], cls: "on" } : null] },
        { t: "cells", can: code ? "Press a voltage to set the gate" : "Press a number to change the push", cap: code ? "gate voltage" : "How hard the side pipe pushes", items: LEVELS.map(v => ({ k: v, v: code ? num(v) : v, cls: v === s.g ? "on" : "", tap: "v" + v, lbl: code ? "Set gate to " + V(v) : "Set the push to " + v })) },
        { t: "vars", more: true, items: [[code ? "charge taken" : "tubes filled from the tank", num(s.used), s.flow === "fill" ? "on" : ""], [code ? "supply to ground" : "running straight through", s.up && s.down ? (code ? "current flows" : "yes, wasted") : code ? "no current" : "no", s.up && s.down ? "bad" : ""]] },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Fill the tube three more times without ever letting water run straight through", c: "Charge out to 1 three more times without a current from supply to ground" }, ok: x => { const L = x.s.done ? x.s.log.slice(x.s.done) : []; let n = 0; for (const e of L) { if (e.leak) n = 0; else if (e.out === 10 && e.was === 0) n++; } return n >= 3; }, by: { acts: ["v10", "v0", "v10", "v0", "v10", "v0"] },
        hint: { e: "Water runs straight through only at some pressures in the middle. Which two numbers keep away from them?", c: "Current runs straight through only at voltages in the middle. Which two values keep away from them?" }, how: { e: "It goes to 10 and back to 0, three times. At 10 the tube runs empty, at 0 it fills up again. It skips 4 and 6, where both valves are open.", c: "It switches between 1.0 and 0.0 three times. Each time only one transistor is on, so there's no path from supply to ground." } },
      { n: { e: "Full push, full tube, and yet both valves are shut", c: "Make out stay 1 at gate 1.0 while neither transistor conducts" }, ok: x => { const e = x.s.log[x.s.log.length - 1]; return x.s.phase === "flow" && e.cut && e.out === 10 && e.g === 10; }, by: { acts: ["top", "bottom", "v10", "top"] },
        hint: { e: "Fill the tube first. Then swap a valve, so that neither of them is open at pressure 10.", c: "Charge out first. Then swap a transistor, so that neither of them conducts at 1.0." }, how: { e: "First it swaps both valves, so that pressure 10 fills the tube. Then it puts a \"push-shut\" valve at the top. Now both are shut, and the water stays in.", c: "First it swaps both kinds, so that gate 1.0 charges out. Then the top one becomes a \"p\", which is off at 1.0. Nothing conducts, so out keeps its 1." } },
      { n: { e: "Build a pair where a full push gives a full tube, and no push an empty one", c: "Build a pair where out equals gate, for 1 and for 0" }, ok: x => { const L = x.s.done ? x.s.log.slice(x.s.done).slice(-2) : []; return L.length === 2 && L.every(e => e.top === "n" && e.bottom === "p" && !e.leak && e.out === e.g) && L[0].g !== L[1].g; }, by: { acts: ["top", "bottom", "v10", "v0"] },
        hint: { e: "At pressure 10, which of the two valves has to be open now, and which one shut?", c: "At gate 1.0, which transistor has to conduct now, and which one not?" }, how: { e: "It swaps both valves. Now pressure 10 opens the top one and shuts the bottom one, so the tube fills. At 0 it's the other way round, and the tube runs empty.", c: "It swaps both kinds. Now 1.0 turns the top one on and the bottom one off, so out is 1. At 0.0 it's the other way round, and out is 0." } },
    ],
    think: ["Ask for every input: <b>is there a way to the supply? Is there a way to ground?</b> Exactly one of the two should be open.", "Two switches in a row mean \"both\". Two switches side by side mean \"either\". Two n in a row below and two p side by side above make a NAND.", "Where does the power go? Mostly into <b>changes</b>: every time an output is charged, and that many times a second."],
    life: ["The processor in a phone or laptop holds billions of these switches.", "A device that has nothing to do slows or stops its clock. Fewer changes, longer battery life.", "Higher clock speeds need a higher voltage, and power grows with voltage squared. That's why processors got more cores instead of ever faster clocks."],
    map: [["The push in the side pipe", "The voltage on the <code>gate</code>"], ["A push-open valve", "An nMOS transistor, kind <code>\"n\"</code>"], ["A push-shut valve", "A pMOS transistor, kind <code>\"p\"</code>"], ["The tank and the drain", "The supply (1) and ground (0)"], ["The tube: full or empty", "The output <code>out</code>: 1 or 0"], ["Water running straight through", "A current from supply to ground, which only makes heat"]],
    limit: "This is a model with made-up round values for the voltages. Real transistors don't jump from off to on: they turn on gradually, and even when off they leak a little. And an nMOS on top would not lift the output all the way to 1, nor a pMOS below pull it all the way to 0. That's why real chips put the pMOS on top.",
    pre: "def play(top, bottom, moves):\n    pair, gate, out, total, log = [top, bottom], 0.0, 0, 0, []\n    for m in [None] + moves:\n        if m == 'top': pair[0] = 'n' if pair[0] == 'p' else 'p'\n        elif m == 'bottom': pair[1] = 'n' if pair[1] == 'p' else 'p'\n        elif m is not None:\n            if m == gate: continue\n            gate = m\n        new = settle(pair[0], pair[1], gate, out)\n        total += max(new - out, 0)\n        out = new\n        log.append(out)\n    return [log, total]",
    py: (inp, acts) => `play("${inp.top}", "${inp.bottom}", [${inp.moves.concat(acts).map(k => k[0] === "v" ? V(+k.slice(1)) : `"${k}"`).join(", ")}])`,
    out: R => res(R.steps[R.steps.length - 1].s),
  });
})();
// ==== hw.cpu ====
// A tiny CPU: one line of the program at a time, with a counter that says which line comes next. Pressing a line changes the program.
(() => {
  // what each line can be changed to; the last line always stops
  const OPT = [
    [["LOAD", "acc", 0], ["LOAD", "acc", 10]],
    [["LOAD", "i", 1], ["LOAD", "i", 2]],
    [["LOAD", "n", 2], ["LOAD", "n", 3], ["LOAD", "n", 4], ["LOAD", "n", 5]],
    [["ADD", "acc", "i"], ["ADD", "acc", "n"]],
    [["INC", "i"], ["INC", "n"], ["INC", "acc"]],
    [["JLE", "i", "n", 3], ["JLE", "i", "n", 2], ["JLE", "i", "n", 4], ["JLE", "i", "n", 0]],
  ], HALT = ["HALT"], LIMIT = 30, START = [0, 0, 0, 0, 0, 0], CANS = { "0,0,0,0,0,0": ": 1 + 2 cans", "0,0,1,0,0,0": ": 1 + 2 + 3 cans" };
  const E = { acc: "Total", i: "Row", n: "Last" }, prog = p => p.map((x, j) => OPT[j][x]).concat([HALT]);
  const inWords = ([op, a, b, c]) => op === "LOAD" ? `Write ${b} on the note "${E[a]}"` : op === "ADD" ? `Add ${E[b]} to ${E[a]}` : op === "INC" ? `Add 1 to ${E[a]}` : op === "JLE" ? `If ${E[a]} isn't past ${E[b]}, go to line ${c}` : "Stop";
  const asm = ([op, ...a]) => (op + " " + a.join(", ")).trim(), lit = I => "(" + I.map(x => typeof x === "string" ? `"${x}"` : x).join(", ") + (I.length < 2 ? "," : "") + ")";
  const LINES = { LOAD: [8, 9], ADD: [8, 10, 11], INC: [8, 10, 12, 13], JLE: [8, 10, 12, 14, 15], HALT: [8, 10, 12, 14, 17, 18] };
  const numbers = (right, others) => { const o = [...new Set([right, ...others])].slice(0, 3).sort((a, b) => a - b); return { opts: o.map(String), a: o.indexOf(right) }; };
  PLAY({
    id: "hw.cpu",
    name: { e: "How far do you get by following a card?", c: "Fetch, decode, execute" },
    aim: { e: "See how a processor gets far with tiny steps, and what a loop really is.", c: "See fetch, decode and execute, and how a jump changes the program counter." },
    link: { e: "The card is the program, the finger is the program counter, and the notes are the registers. Read a line, do it, go on: a processor does this billions of times per second.", c: "A CPU repeats the same thing: fetch the instruction at pc, decode it, execute it. A jump writes another number into pc, and that's how a loop is made." },
    story: { e: "Mina stacks cans in rows: 1 at the top, then 2, then 3 and so on. A card tells her, line by line, how to add them up.", c: "In this tiny CPU, <code>pc</code>, the program counter, says which instruction is next. The registers <code>acc</code>, <code>i</code> and <code>n</code> hold the numbers." },
    task: { e: "Find out how Mina gets the total by only doing what the next line says.", c: "Find out how <code>pc</code> moves through the program, and what ends up in <code>acc</code>." },
    press: { e: "Press a line on the card, and it says something else. Only the last line, Stop, always stays.", c: "Press an instruction to swap it for another one. Only <code>HALT</code> always stays." },
    watch: { e: "Her finger. It goes down the card line by line, until one line sends it somewhere else. Which one?", c: "<code>pc</code>. It goes up by 1 with every fetch. Which instruction puts a different number into it?" },
    got: { e: "Mina never had to understand the whole card. She read the line under her finger, did it, and read the next one. A line that moves the finger is all it takes to repeat something. A processor works just like this.", c: "A CPU has no idea what a program is for. It repeats fetch, decode, execute, one instruction at a time. <code>pc</code> decides which one is next, so a new number in <code>pc</code> is all it takes for a loop or an <code>if</code>." },
    quiz: {
      q: { e: "Mina has to leave, and Ben takes over her card. What else does he need, to go on exactly where she stopped?", c: "The computer pauses this program and lets another one use the CPU. What must it save, to go on later exactly where it stopped?" },
      opts: [{ e: "The notes, and where her finger was", c: "The values in pc and in the registers" }, { e: "Nothing else: the card says everything", c: "Nothing: the program is still in memory" }, { e: "Only the note with the total so far", c: "Only the result so far, the number in acc" }], a: 0,
      why: { e: "The card stays the same from start to end. The notes and the place of the finger change, so with those two he can go on as if nothing had happened. That's also how a computer switches between programs.", c: "The program stays in memory, but the next one uses the same <code>pc</code> and the same registers, and overwrites them. Saving their values and loading those of the other program is called a <b>context switch</b>." },
    },
    start: { prog: START },
    turn: { inp: { prog: [0, 0, 1, 0, 0, 0] }, e: "Now line 2 says 3, so there is one more row. How often does her finger go back, and what's the total?", c: "Now n is 3. How often does the jump happen, and what is in acc at the end?" },
    tries: [
      { n: { e: "Add the wrong note", c: "ADD the wrong register" }, inp: { prog: [0, 0, 2, 1, 0, 0] } },
      { n: { e: "Skip the adding", c: "Jump past the ADD" }, inp: { prog: [0, 0, 2, 0, 0, 2] } },
      { n: { e: "Five rows", c: "n = 5" }, inp: { prog: [0, 0, 3, 0, 0, 0] } },
    ],
    random(r) { return { prog: OPT.map(o => r() < .5 ? 0 : Math.floor(r() * o.length)) }; },
    hint: { e: "Press a line on the card to change what it says. The last line always stays.", c: "Press an instruction to change it. <code>HALT</code> always stays." },
    code: R`def run(program, limit=30):
    regs, pc, cycles = {}, 0, 0
    while cycles < limit:
        instr = program[pc]  # fetch
        pc += 1
        cycles += 1
        op = instr[0]        # decode
        if op == "LOAD":     # execute
            regs[instr[1]] = instr[2]
        elif op == "ADD":
            regs[instr[1]] += regs[instr[2]]
        elif op == "INC":
            regs[instr[1]] += 1
        elif op == "JLE":
            if regs[instr[1]] <= regs[instr[2]]:
                pc = instr[3]
        elif op == "HALT":
            break
    return regs, cycles`,
    run({ prog: P }, add) {
      const L = prog(P), regs = {}; let pc = 0, cycles = 0, halted = false; const met = {};
      const st = (ir, ph, hot) => ({ ir, ph, hot, pc, cycles, regs, halted, end: false });
      add([2], st(null, "", ""), "Mina's finger is on line 0, and her notes are empty. She doesn't know what the card is for. She only does what the next line says.", "<code>pc</code> is 0 and the registers are empty. The CPU has no idea what the program is for. It only knows how to do one instruction at a time.");
      while (cycles < LIMIT) {
        const at = pc, I = L[at], [op, a, b, c] = I; pc++; cycles++; met[op] = (met[op] || 0) + 1;
        const slow = at === 0 && met[op] === 1 && P.join() === START.join(), two = met[op] === 1 && op === "JLE";
        const fe = `She reads line ${at}, and her finger moves on to line ${pc} right away. So she never loses her place.`, fc = `<b>Fetch</b>: <code>program[${at}]</code> is read, and <code>pc</code> moves on to ${pc} at once, before the instruction is done.`;
        if (slow) {
          add([3, 4, 5, 6], st(at, "fetch", "pc"), fe, fc);
          add([7], st(at, "decode", ""), "Now she works out what the line wants: a number has to go on a note. So she picks up that note and a pencil.", `<b>Decode</b>: <code>op</code> is <code>"${op}"</code>. The control unit now knows that a number goes into a register, and into which one.`);
        } else if (two) add([3, 4, 5, 6, 7], st(at, "decode", "pc"), `Line ${at} is a different kind of line: it can send her finger somewhere else. For now, the finger has moved on to line ${pc}, as always.`, `Fetched and decoded: <code>"JLE"</code> means "jump if less than or equal". <code>pc</code> has moved on to ${pc}, as always. Nothing has jumped yet.`);
        let l = LINES[op], e, x, q = null, hot = a || "";
        if (op === "LOAD") { const had = regs[a]; regs[a] = b; e = slow ? `Then she does it: ${E[a]} is now ${b}. One line done, and the next one is under her finger already.` : had === undefined ? `Line ${at}: ${E[a]} is now ${b}. ${a === "acc" ? "That's the sum before she has added anything." : a === "i" ? "That's the row she begins with." : "That's the row she has to get to."}` : `Line ${at} again: ${E[a]} is ${b}, and the ${had} that was there is gone. A card doesn't remember that this was done before.`; x = slow ? `<b>Execute</b>: <code>regs["${a}"]</code> becomes ${b}. Then the loop starts again with the instruction at <code>pc</code>.` : `Fetch, decode, execute: <code>regs["${a}"]</code> becomes ${b}. ${had === undefined ? a === "n" ? "Now the registers hold everything this program works with." : "All three steps happen for every instruction, however small." : `The old value, ${had}, is overwritten.`}`; }
        else if (op === "ADD") {
          const old = regs[a], y = regs[b]; regs[a] = old + y;
          if (met.ADD === 2) q = { q: { e: `Line ${at} says: add ${E[b]} to ${E[a]}. ${E[a]} is ${old}, ${E[b]} is ${y}. What will be on the note ${E[a]}?`, c: `ADD ${a}, ${b}, with ${a} = ${old} and ${b} = ${y}. What is in ${a} afterwards?` }, ...numbers(old + y, [y, old, old + y + 1]), why: { e: `The result goes back on the same note, so ${E[a]} grows round by round. That's how it collects a sum.`, c: `The ALU adds both, and the result is written back into ${a}. The old value is gone.` } };
          e = `Line ${at}${met.ADD === 1 ? ` says: add ${E[b]} to ${E[a]}. So she works out` : ":"} ${old} + ${y} = ${old + y}. The result goes on the note ${E[a]}, in place of the old number.`; x = `The ALU, the part that calculates, works out ${old} + ${y} = ${old + y}. The result is written back into <code>${a}</code>.`;
        } else if (op === "INC") { regs[a]++; e = `Line ${at}: ${E[a]} goes up to ${regs[a]}. ${a === "i" ? "That's the next row to add." : a === "n" ? "Now the last row is one further away." : "That's one more in the sum, but she's still on the same row."}`; x = `<code>INC</code> adds 1, so <code>${a}</code> is now ${regs[a]}. ${a === "i" ? "The loop counts with it." : a === "n" ? "The end of the loop moves further away." : "But <code>i</code>, which the loop tests, stays as it is."}`; }
        else if (op === "JLE") {
          const go = regs[a] <= regs[b], v = `${regs[a]}`, w = `${regs[b]}`; if (go) { pc = c; l = l.concat(16); } hot = go ? "pc" : "";
          if (two) { const other = [0, 1, 3].find(k => k !== c); const o = [at + 1, c, other].sort((p, r) => p - r); q = { q: { e: `${E[a]} is ${v}, ${E[b]} is ${w}. The line says: if ${E[a]} isn't past ${E[b]}, go to line ${c}. Which line comes next?`, c: `i is ${v}, n is ${w}, and pc is ${at + 1}. Which instruction comes after JLE i, n, ${c}?` }, opts: o.map(k => ({ e: "Line " + k, c: "program[" + k + "]" })), a: o.indexOf(go ? c : at + 1), why: { e: go ? "She puts her finger on another line. That's all it takes to do something again." : `${v} is past ${w}, so her finger stays where it is: on the line below.`, c: go ? "The jump writes a new number into pc, and the next fetch uses it. Loops and ifs are made of this." : `${v} <= ${w} is false, so pc keeps the value it got at the fetch.`.replace("<", "&lt;") } }; }
          e = go ? `${E[a]} is ${v}, so it isn't past ${E[b]}, ${w}. ${c < at ? `She puts her finger back on line ${c}, and those lines will be done <b>again</b>.` : `She puts her finger on line ${c}.`}` : `${E[a]} is ${v}, past ${E[b]}, ${w}. So her finger stays on line ${at + 1}, and the repeating is over.`;
          x = go ? `<code>${v} &lt;= ${w}</code> is true, so <code>pc = ${c}</code>. A jump is nothing more than a new number in the program counter.` : `<code>${v} &lt;= ${w}</code> is false, so <code>pc</code> stays ${at + 1}. The loop ends because the jump doesn't happen.`;
        } else { halted = true; hot = ""; e = `Line ${at} says stop. Without such a line she would just go on reading past the end of the card.`; x = "<code>HALT</code> ends the loop. On a real computer, the operating system would now give the CPU other work, or let it sleep."; }
        add(slow ? l : two ? l : [3, 4, 5, 6, 7, ...l], st(at, slow || two ? "execute" : "all", hot), e, x, q);
        if (halted) break;
      }
      const s = st(null, "", ""); s.end = true;
      if (!halted) add([3, 19], s, `She has done ${LIMIT} lines and would go on for ever, so we stop her here. ${E.i} never gets past ${E.n}.`, `After ${LIMIT} instructions, <code>limit</code> stops the CPU. This is an <b>endless loop</b>: <code>i &lt;= n</code> never becomes false. A CPU doesn't notice.`);
      else add([19], s, `${E.acc} says ${regs.acc}${CANS[P.join()] || ""}. She carried out ${cycles} lines in all, from a card with 7. All she ever did was the next line.`, `<code>acc</code> is ${regs.acc} after ${cycles} instructions. Each one takes one clock tick here, so more of them take more time.`,
        { q: { e: "The card has 7 lines. How many lines did she carry out in all?", c: "The program has 7 instructions. How many did the CPU carry out?" }, ...numbers(cycles, [7, cycles + 7, cycles - 3]), why: cycles === 7 ? { e: "Her finger never went back, so every line was done exactly once this time.", c: "The jump never happened, so every instruction ran exactly once." } : { e: `Some lines were done once, others in every round. That makes ${cycles}.`, c: "Instructions inside a loop count once per round. Running time depends on what is carried out, not on the length of the program." } });
      return [regs, cycles];
    },
    draw(s, { inp, code }) {
      const L = prog(inp.prog), ph = k => s.ph === k ? "on" : s.ph === "all" || s.ph === "decode" && k === "fetch" || s.ph === "execute" ? "seen" : "", val = k => s.regs[k] === undefined ? "–" : s.regs[k], hot = k => s.hot === k ? "on" : "";
      return [
        { t: "cells", more: true, items: [["fetch", "read"], ["decode", "understand"], ["execute", "do it"]].map(([c, e]) => ({ k: c, v: code ? c : e, cls: ph(c) })) },
        { t: "vars", more: true, items: [[code ? "cycles" : "lines read", s.cycles]] },
        { t: "cells", cap: code ? "pc and the registers" : "Her finger and her three notes", items: [{ k: "pc", pic: code ? undefined : "hand", v: code ? s.pc : s.halted ? "–" : "line " + s.pc, sub: code ? "pc" : "finger", cls: hot("pc") }, ...["acc", "i", "n"].map(k => ({ k, pic: code ? undefined : "paper", v: val(k), sub: code ? k : E[k], cls: hot(k) }))] },
        { t: "lines", prose: !code, cap: code ? "program" : "The card", items: L.map((I, j) => ({ k: j, v: j + "  " + (code ? asm(I) : inWords(I)), cls: j === s.ir ? "on" : j === s.pc && !s.halted ? "wait" : "", sub: j === s.ir ? "now" : j === s.pc && !s.halted ? (code ? "pc" : "finger") : undefined, tap: j < 6 ? "l" + j : undefined, lbl: `Line ${j}: ${code ? asm(I) : inWords(I)}. Press to change it` })) },
      ];
    },
    tap(k, s, inp) { const j = +k.slice(1); inp.prog[j] = (inp.prog[j] + 1) % OPT[j].length; return { inp }; },
    goals: [
      { n: { e: "Change just one line so that she never gets to the end", c: "Change one instruction so that the program never halts" }, ok: x => x.end && !x.s.halted && x.inp.prog.filter((v, j) => v !== START[j]).length === 1, by: { inp: { prog: [0, 0, 0, 0, 1, 0] } },
        hint: { e: "She only stops when Row is past Last. Which line makes sure that this happens one day?", c: "The loop ends when i is larger than n. Which instruction makes sure that this happens?" }, how: { e: "Line 4 now adds 1 to Last and not to Row. So Row stays 1, Last moves further away, and her finger goes back every time.", c: "INC now changes n and not i. So i &lt;= n stays true, the jump always happens, and only the limit of 30 stops the CPU." } },
      { n: { e: "Get a total of 6, but with more than 13 lines carried out", c: "End with acc = 6, but after more than 13 cycles" }, ok: x => x.end && x.s.halted && x.result[0].acc === 6 && x.result[1] > 13, by: { inp: { prog: [0, 0, 1, 0, 0, 1] } },
        hint: { e: "Three rows make 6, with 13 lines. Could her finger go back a bit too far without doing harm?", c: "n = 3 gives 6 after 13 cycles. Could the jump go back a bit too far without doing harm?" }, how: { e: "Last is 3, and her finger goes back to line 2, not 3. So she writes the same 3 on the note Last in every round. That's 2 lines more: 15.", c: "n is 3, and the jump goes to 2, not 3. So LOAD n, 3 runs again in every round. It changes nothing, but it costs 2 cycles more: 15." } },
      { n: { e: "Make her stop with a total of exactly 20", c: "Make it halt with acc = 20" }, ok: x => x.end && x.s.halted && x.result[0].acc === 20, by: { inp: { prog: [1, 0, 2, 0, 0, 0] } },
        hint: { e: "Four rows make 10 cans: 1 + 2 + 3 + 4. Where could another 10 come from?", c: "n = 4 gives 1 + 2 + 3 + 4 = 10. Where could another 10 come from?" }, how: { e: "Total begins with 10 and not with 0, and Last is 4. So the sum is 10 + 1 + 2 + 3 + 4 = 20.", c: "acc begins with 10 and not with 0, and n is 4. So the sum is 10 + 1 + 2 + 3 + 4 = 20." } },
    ],
    think: ["Follow a program like the CPU does: one line, write down what changed, then ask <b>which line is next?</b>", "Every loop, <code>if</code> and function call comes down to one thing: a new number in the program counter.", "To see if a loop ends, look for the line that brings the test closer to false. If there is none, it may never end.", "Time = number of instructions × clock ticks per instruction × length of a tick. The GHz number tells you only the last one."],
    life: ["Phones, washing machines and cars all contain processors that repeat this same circle.", "When an app hangs and the device gets warm, a processor may be running round an endless loop.", "The step button of a debugger does what Next does here: go on a little, then look at the values."],
    map: [["The card", "The program in memory"], ["The finger on the next line", "The program counter <code>pc</code>"], ["The notes Total, Row and Last", "The registers <code>acc</code>, <code>i</code> and <code>n</code>"], ["Read, understand, do it", "Fetch, decode, execute"], ["Working out the sum", "The ALU"], ["\"Go to line 3\"", "A jump: a new value for <code>pc</code>"]],
    limit: "This is a tiny model with five kinds of instructions, and it counts one cycle for each. A real CPU does billions of steps in a second, works on several instructions at the same time, and guesses which way a jump will go. It also has to wait for memory, which can take hundreds of ticks.",
    py: ({ prog: P }) => `run([${prog(P).map(lit).join(", ")}])`,
  });
})();
// ==== hw.chips ====
// How chips are made: a round sheet of picture cards. The same four steps for every colour, always on the whole sheet at once, and only then the scissors.
(() => {
  const STEPS = { C: ["Film", "Coat", "shield"], L: ["Light", "Expose", "bulb"], W: ["Wash", "Develop", "tap"], P: ["Ink", "Etch, fill", "brush"] }, SIZE = { S: 1.25, M: 2, L: 3 }, SHEET = 120, WAFER = 17000, R0 = 5;
  const SPOTS = [[-.8, .6], [3.1, 1], [-2.9, -.7], [.9, -3.4], [-1.9, 2.9], [2.4, -2.2], [4.7, -.4], [-3.6, 3.3], [.5, 1.8], [-2.4, -2.9]];
  const PAT = [[1, 2, 5, 6, 9], [0, 3, 4, 7, 8, 10], [1, 4, 5, 9, 10], [2, 3, 6, 7, 11], [0, 1, 5, 8, 9]], W = 12, INK = ["#d9705a", "#3f8fc0", "#d9a93a", "#4f9f68", "#9468b0"];
  // whole squares that fit on the round sheet: small and medium ones meet in the middle, a large one sits in the middle
  const cards = z => { const d = SIZE[z], o = z === "L" ? -d / 2 : 0, out = []; for (let j = -5; j < 5; j++) for (let i = -5; i < 5; i++) { const x = o + i * d, y = o + j * d; if ([[x, y], [x + d, y], [x, y + d], [x + d, y + d]].every(([a, b]) => a * a + b * b <= R0 * R0)) out.push([x, y]); } return out; };
  const hit = ([x, y], z, q) => q.some(([a, b]) => x <= a && a < x + SIZE[z] && y <= b && b < y + SIZE[z]);
  const good = (z, q) => cards(z).filter(k => !hit(k, z, q)).length;
  const num = n => ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][n] || String(n), Num = n => num(n)[0].toUpperCase() + num(n).slice(1), cs = (n, a) => `${n} ${a}${n === 1 ? "" : "s"}`, big = v => String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, ",");
  const price = (n, C) => !n ? "none to sell" : C ? "$" + big(WAFER / n) : String(+(SHEET / n).toFixed(1)), ORD = ["First", "Second", "Third", "Fourth", "Fifth"];
  // one step on the film and on the layer that is being made. film: null (none) or for each place "on", "lit" (soft) or "gone"
  function step(s, k, pat) {
    const f = s.film, holes = f && f.includes("gone"), soft = f && f.includes("lit"); let how;
    if (k === "C") { how = s.layer ? "late" : "ok"; s.film = Array(W).fill("on"); }
    else if (k === "L") { how = f ? "ok" : "bare"; if (f) s.film = f.map((x, i) => x === "on" && pat.includes(i) ? "lit" : x); }
    else if (k === "W") { how = soft ? "ok" : f ? "hard" : "bare"; if (f) s.film = f.map(x => x === "lit" ? "gone" : x); }
    else { how = !f ? "all" : holes ? "ok" : "none"; s.layer = !f ? Array(W).fill(1) : f.map(x => x === "gone" ? 1 : 0); s.film = null; }
    return how;
  }
  const SAY = {
    C: { ok: ["A thin film goes over the whole sheet. It keeps ink away: wherever it stays, nothing gets printed.", "<b>Photoresist</b> is spread over the whole wafer. It protects what lies under it, and light can change it."],
      late: ["The film comes too late: this colour has been printed already.", "The resist comes too late. This layer has been etched and filled already."] },
    L: { ok: ["Light shines through a stencil. Where it reaches the film, the film turns soft. The stencil is what makes the picture.", "The scanner projects this layer's pattern from a <b>mask</b> onto the resist, with EUV light for the finest layers. Where light hits, the resist can be washed off."],
      bare: ["Light shines on a sheet without a film. It has nothing to soften, so it leaves no trace.", "There is no resist on the wafer, so the light leaves no pattern behind."] },
    W: { ok: ["Water takes away only the soft film. Now there are holes exactly where the ink should go.", "The <b>developer</b> washes off only the exposed resist. What's left is a protective layer with openings."],
      hard: ["No part of the film is soft yet, so the water takes nothing away.", "No resist has been exposed yet, so the developer opens nothing."], bare: ["There is no film to wash away. The sheet just gets wet.", "There is no resist to develop, so nothing changes."] },
    P: { ok: ["Ink goes over the whole sheet, but it reaches the paper only through the holes. Then the rest of the film comes off.", "<b>Etching</b> cuts into the wafer, but only through the openings. The resist comes off and <b>deposition</b> fills the cuts. In the lowest layer, <b>doping</b> also changes the silicon there."],
      all: ["No film protects the paper, so the ink covers everything. This colour is one big blot, on every card.", "Nothing protects the wafer, so the whole surface is etched and filled. This layer is one big short circuit, on every die."],
      none: ["The film has no holes, so no ink gets through. This colour is missing on every card.", "The resist has no openings, so nothing is etched or filled. This layer is missing on every die."] },
  };

  PLAY({
    id: "hw.chips",
    name: { e: "Printing a whole sheet of cards at once", c: "From a bare wafer to single chips" },
    aim: { e: "See how light draws on a whole sheet at once, and why large chips cost so much.", c: "See the four steps of photolithography, and why a large die costs more than its area." },
    link: { e: "The sheet is the wafer, each card is a chip, the stencil is the mask. Light draws the picture, and each colour is one layer. Dust ruins only the card it lands on.", c: "Coat, expose, develop, etch: once for each layer, and always on the whole wafer. Then it's cut into dies. The larger a die, the fewer fit, and the more of them are hit." },
    story: { e: "Kim prints small picture cards, all together on one big round sheet. Colour follows colour, and the scissors come last.", c: "A wafer goes through the same four steps for every layer, with all its chips at once. Then it's tested and cut into <b>dies</b>." },
    task: { e: "Find out how the pictures get onto the cards, and how many cards are spoiled.", c: "Find out how a pattern gets onto the wafer, and how many dies are lost." },
    press: { e: "Press a step to swap it with the one before it. Press the sheet to drop dust, or a speck to wipe it off.", c: "Press a step to swap it with the one before it. Press the wafer to add a defect, or a defect to remove it." },
    watch: { e: "The crosses on the sheet near the end. How many cards does one speck spoil, and how many a wrong step?", c: "The crosses on the wafer near the end. How many dies does one defect kill, and how many a wrong step?" },
    got: { e: "All cards go through every step together. That makes one card cheap, but a wrong step spoils them all. A speck of dust only hurts the card it lands on, and a large card catches one more easily.", c: "Every step treats the whole wafer, so all dies share the cost, and a wrong step ruins them all. A defect kills only the die it hits. That's why the <b>yield</b>, the share of good dies, is higher with small dies." },
    quiz: {
      q: { e: "Kim could print a large picture as one card. Instead she prints four small cards and joins four good ones. Why is that cheaper?", c: "A large chip can be made as one die, or as four small dies that are tested and then joined. Why can the four be cheaper?" },
      opts: [{ e: "Small cards need fewer colours than a large one", c: "Small dies need fewer layers than a large one" }, { e: "Less dust falls on a sheet full of small cards", c: "Fewer defects land on a wafer full of small dies" }, { e: "One speck then costs her only a small card", c: "One defect then costs only a small die" }], a: 2,
      why: { e: "The same dust falls either way. But a speck on a small card costs only that card, and she joins only good ones. Many large processors are built in this way, from small chips.", c: "The same defects land either way. But a hit costs only one small die, and only dies that passed the test are joined. They are called <b>chiplets</b>. Joining them costs extra, so it pays off for large chips." },
    },
    second: ["In the fab", "tool"],
    start: { order: "CLWP", layers: 3, size: "M", n: 4, dust: SPOTS.slice(0, 4) },
    turn: { inp: { order: "CLWP", layers: 2, size: "L", n: 3, dust: SPOTS.slice(0, 3) }, e: "Now Kim prints large cards, in only two colours. How many good ones does she get from a sheet?", c: "Now the dies are large, with only two layers. How many good ones come from one wafer?" },
    inputs: [
      { k: "size", n: { e: "Card size", c: "Die size" }, t: "pick", opts: [["S", "Small"], ["M", "Medium"], ["L", "Large"]] },
      { k: "layers", n: { e: "Colours", c: "Layers" }, t: "range", min: 1, max: 5 },
      { k: "n", n: { e: "Specks of dust", c: "Defects" }, t: "range", min: 0, max: 10 },
    ],
    fix(i, k) { this.restart = false; if (k === "n") { const far = q => i.dust.every(p => Math.hypot(p[0] - q[0], p[1] - q[1]) > .3); i.dust = i.dust.slice(0, i.n); for (const q of SPOTS) if (i.dust.length < i.n && far(q)) i.dust.push(q); i.n = i.dust.length; } return i; },
    tries: [
      { n: { e: "Ink before washing", c: "Etch before develop" }, inp: { order: "CLPW", layers: 3, size: "M", n: 0, dust: [] } },
      { n: { e: "Large cards", c: "Large dies" }, inp: { order: "CLWP", layers: 3, size: "L", n: 4, dust: SPOTS.slice(0, 4) } },
      { n: { e: "Five colours, no dust", c: "Five layers, no defects" }, inp: { order: "CLWP", layers: 5, size: "M", n: 0, dust: [] } },
    ],
    random(r) { const q = "CLWP".split(""), n = Math.floor(r() * 9); if (r() < .3) { const i = 1 + Math.floor(r() * 3); [q[i], q[i - 1]] = [q[i - 1], q[i]]; } return { order: q.join(""), layers: 1 + Math.floor(r() * 5), size: "SML"[Math.floor(r() * 3)], n, dust: Array.from({ length: n }, () => { const a = r() * 6.283, d = 4.8 * Math.sqrt(r()); return [+(d * Math.cos(a)).toFixed(2), +(d * Math.sin(a)).toFixed(2)]; }) }; },
    hint: { e: "Press one of the four steps to swap it with the one before it. Press the round sheet to drop a speck of dust, or press a speck to wipe it off.", c: "Press one of the four steps to swap it with the one before it. Press the wafer to add a defect, or press a defect to remove it." },
    run({ order, layers, size, dust }, add) {
      const all = cards(size).length, s = { layer: null, film: null, stack: [], no: 0, at: null, did: "", fell: 0, tested: false, cut: false }, right = order === "CLWP";
      add(null, s, `A big empty sheet, with room for ${all} cards of this size. Nothing is cut yet, because it's far easier to handle one sheet than ${all} small pieces.`, `A bare disc of very pure silicon, with room for ${all} dies of this size. It's cut only at the end, so every step treats all ${all} dies in one go.`);
      for (let l = 0; l < layers; l++) {
        const hows = []; s.no = l + 1; s.did = ""; s.layer = null; s.film = null;
        const dustN = dust.filter((_, i) => i % layers === l).length;
        const fall = () => { s.fell += dustN; const n = s.fell, one = n === 1; return n && (dustN || l === 1) ? [` By now, ${num(n)} ${one ? "speck of dust has" : "specks of dust have"} got in.`, ` By now, ${num(n)} ${one ? "particle has" : "particles have"} got in.`] : ["", ""]; };
        [...order].forEach((k, i) => {
          const how = step(s, k, PAT[l]); hows.push(how); if (l) return;
          s.at = k; const last = i === 3; let ask = null;
          if (k === "P" && how === "ok") ask = { q: { e: "Now ink is spread over the whole sheet. Where will it stay on the paper?", c: "Now the whole wafer is etched and filled. Where does that change it?" }, opts: [{ e: "Everywhere", c: "Everywhere" }, { e: "Where the film still is", c: "Where resist is left" }, { e: "Where the film is gone", c: "Where the resist is gone" }], a: 2, why: { e: "The film is only a shield. The light has decided where it opens, so the light has drawn the picture.", c: "The resist is only a shield, and it's thrown away afterwards. The light decides where it opens: that's why this is called photolithography." } };
          const film = s.film; if (last) { s.stack.push(s.layer || Array(W).fill(0)); s.layer = null; s.film = null; fall(); } const extra = last && film ? !film.includes("gone") ? [" Then the film comes off again."," Then the resist is removed again."] : [" But no ink comes after it, and then the film is taken off.", " But no etching comes after it, and then the resist is removed."] : ["", ""];
          s.did += k; const T = SAY[k][how]; add(null, s, T[0] + extra[0], T[1] + extra[1], ask);
        });
        if (!l) continue;
        s.at = "*"; s.did = order; s.stack.push(s.layer); s.layer = null; s.film = null; const D = fall(), end = l === layers - 1, bad = hows[order.indexOf("P")];
        add(null, s, (right ? l === 1 ? "The second colour goes through the same four steps, with another stencil. It has to sit exactly on top of the first one." : `${ORD[l]} colour, and once more the same four steps.${end ? " That was the last one." : ""}` : `${ORD[l]} colour, the same order, the same mistake: ${bad === "all" ? "ink everywhere" : "no ink at all"}, on all ${all} cards.`) + D[0],
          (right ? l === 1 ? "Layer 2 goes through the same loop with another mask, lined up exactly with layer 1. The upper layers are metal wires that connect the transistors." : `Layer ${l + 1}: coat, expose, develop, etch and fill again.${end ? " A real chip goes round this loop dozens of times." : ""}` : `Layer ${l + 1}, the same order, the same fault: ${bad === "all" ? "metal everywhere" : "an empty layer"}, on all ${all} dies.`) + D[1],
          l === 1 && layers !== all ? { q: { e: `${all} cards with ${num(layers)} colours each. How many times does Kim have to go through the four steps?`, c: `${all} dies with ${layers} layers each. How many times is the wafer coated with resist?` }, opts: [all * layers, all, layers].map(String), a: 2, why: { e: `Once for each colour. All ${all} cards get it at the same time, and that's what makes one card so cheap.`, c: `Once per layer, for all dies together. That's why a wafer is worth its price: it carries many chips through the same steps.` } } : null);
      }
      const ok = right ? good(size, dust) : 0, bad = all - ok; s.at = null; s.tested = true;
      add(null, s, !right ? `Not one good card. Kim took the steps in the wrong order, and the whole sheet went through them together, so the mistake is on every card.` : bad ? `Kim looks at every card before cutting. ${bad === 1 ? "One is" : Num(bad) + " are"} spoiled by dust, and ${ok === 1 ? "one is" : ok ? num(ok) + " are" : "none is"} fine.${bad < dust.length ? " Some specks did no extra harm: they fell on the edge, or on a card that was spoiled already." : ""}` : `Every card is fine. ${dust.length ? "All the dust fell on the edge, which is thrown away anyway." : "Without dust and with the right order, nothing goes wrong."}`,
        !right ? `The <b>yield</b> is 0%. A wrong step in the process hits every die, because the whole wafer goes through it.` : `Every die is tested on the wafer. ${ok} of ${all} ${ok === 1 ? "works" : "work"}, so the <b>yield</b> is ${Math.round(100 * ok / all)}%.${bad && bad < dust.length ? " Some defects cost nothing extra: they hit the edge, or a die that was dead already." : ""}`,
        right && dust.length ? { q: { e: `${cs(dust.length, "speck")} of dust fell on the sheet. Which cards are spoiled?`, c: `${cs(dust.length, "defect")} landed on the wafer. Which dies are dead?` }, opts: [{ e: "All, they share a sheet", c: "All, they share a wafer" }, { e: "Only cards with a speck on them", c: "Only dies that were hit" }, { e: "None, dust is too small", c: "None, dust is too small" }], a: 1, why: { e: "A speck spoils the picture in one small place. The cards next to it don't notice.", c: "A particle breaks the pattern where it lies. The lines of a chip are far thinner than a grain of dust, so one is enough for that die." } } : null);
      s.cut = true; const alt = size === "L" ? "M" : size === "M" ? "L" : "M", ag = right ? good(alt, dust) : 0, ratio = right && ok ? (ag ? ok / ag : 99) : 0, area = (SIZE[alt] / SIZE[size]) ** 2, nm = { S: "small", M: "medium", L: "large" }, much = ratio > 1.4 * area, fair = ratio > .85 * area && ratio < 1.2 * area;
      add(null, s, !right ? "Nothing here is worth cutting. One step at the wrong time, and the whole sheet is lost." : `Only now the scissors. The sheet cost ${SHEET} coins, so ${ok ? `each good card costs <b>${price(ok)}</b>` : "that's all lost"}. ${ag ? `With ${nm[alt]} cards and the same dust, a good one would cost ${price(ag)}.` : `With ${nm[alt]} cards and the same dust, not one would be good.`}`,
        !right ? "Nothing is worth packaging. One step at the wrong time, and the whole wafer is lost." : `The wafer is cut (<b>dicing</b>), and good dies are packaged. If it costs $17,000, ${ok ? `a good die costs <b>${price(ok, 1)}</b>` : "all of that is lost"}. With ${nm[alt]} dies: ${ag ? price(ag, 1) : "none works"}.`,
        right && ok && size !== "L" && (much || fair) ? { q: { e: `What if the cards were ${String(+area.toFixed(1))} times as big, with the same sheet and the same dust? What would happen to the price of a good card?`, c: `What if the dies had ${String(+area.toFixed(1))} times the area, with the same wafer and the same defects? What happens to the cost per good die?` }, opts: [{ e: "The same, it's one sheet", c: "It stays the same" }, { e: `Much more than ${String(+area.toFixed(1))} times as much`, c: "It grows much faster than the area" }, { e: `About ${String(+area.toFixed(1))} times as much`, c: "It grows like the area" }], a: much ? 1 : 2, why: much ? { e: "Fewer big cards fit on the round sheet, and each one is a bigger target for dust. Both make it more expensive.", c: "Fewer large dies fit, and each one is more likely to be hit. That's why big AI chips are so expensive, and why designers split them into chiplets." } : { e: "Fewer cards share the price of the sheet. With so little dust, that's nearly the whole reason. More dust would hit big cards much harder.", c: "Fewer dies share the cost of the wafer. With so few defects, that's nearly the whole reason, but every extra defect hurts large dies more." } } : null);
      return [ok, all];
    },
    draw(s, { inp, code: C, end }) {
      const { size, dust, order, layers } = inp, d = SIZE[size], K = cards(size), right = order === "CLWP", near = !!s.at && s.at !== "*", runs = (a, f) => { const o = []; a.forEach((v, i) => { const q = f(v); if (!q) return; const p = o[o.length - 1]; if (p && p.q === q && p.b === i) p.b = i + 1; else o.push({ q, a: i, b: i + 1 }); }); return o; };
      const slab = (a, b, y, cls, k, h = .86) => ({ s: "poly", k, cls, pts: [[a, y], [b, y], [b, y + h], [a, y + h]] }), lab = (y, v, k) => ({ s: "text", k: "t" + k, x: 14.3, y: y + .4, v }), side = [slab(0, W, 0, "", "base"), lab(0, C ? "silicon" : "paper", "b")];
      const rows = s.stack.concat(s.layer ? [s.layer] : []);
      rows.forEach((r, l) => { side.push(lab(l + 1, C ? "layer " + (l + 1) : "colour " + (l + 1), l)); side.push(slab(0, W, l + 1, "dim", "r" + l)); runs(r, v => v ? "x" : "").forEach((q, i) => side.push(Object.assign(slab(q.a, q.b, l + 1, l === s.no - 1 && !s.tested ? "on" : "", `p${l}-${i}`), { fill: INK[l] }))); });
      const y = rows.length + 1;
      if (s.film) { side.push(lab(y, C ? "resist" : "film", "f")); runs(s.film, v => v === "gone" ? "" : v).forEach((q, i) => side.push(slab(q.a, q.b, y, q.q === "lit" ? "ok" : "wait", "f" + i))); }
      // the light gets through where the stencil has holes
      if (s.at === "L") { side.push(lab(y + 1.2, C ? "mask" : "stencil", "m")); runs(Array.from({ length: W }, (_, i) => PAT[0].includes(i)), v => v ? "hole" : "wall").forEach((q, i) => side.push(q.q === "wall" ? Object.assign(slab(q.a, q.b, y + 1.45, "", "m" + i, .3), { fill: "var(--mute)" }) : { s: "arrow", k: "l" + i, cls: "ok", a: [(q.a + q.b) / 2, y + 2.4], b: [(q.a + q.b) / 2, y + (s.film ? 1.05 : .1)] })); }
      // (the shapes let a press through to the sheet below them: see pointer-events at the end)
      const top = [{ s: "circle", k: "sheet", x: 0, y: 0, r: R0 }], g = s.cut && right ? .13 : .03, dead = K.filter(k => !right || hit(k, size, dust));
      K.forEach(([x, y], i) => { const b = s.tested && dead.includes(K[i]); top.push({ s: "poly", k: "c" + i, cls: s.tested ? b ? "bad" : "ok" : s.no ? "seen" : "", pts: [[x + g, y + g], [x + d - g, y + g], [x + d - g, y + d - g], [x + g, y + d - g]] }); if (b) top.push({ s: "poly", open: true, k: "x" + i, cls: "bad", pts: [[.25, .25], [.75, .75], [.5, .5], [.25, .75], [.75, .25]].map(([a, b]) => [x + a * d, y + b * d]) }); });
      dust.forEach(([x, y], i) => top.push({ s: "dot", k: "d" + i, x, y, r: 4.5, cls: (i % layers) < s.no && s.fell ? "on" : "wait" }));
      const ok = K.length - dead.length, H = Math.max(layers + 1, 4.4);
      return [
        { t: "cells", k: "steps", cap: s.no ? C ? `The loop for layer ${s.no} of ${layers}` : `The four steps for colour ${s.no} of ${layers}` : C ? "The loop for every layer" : "The four steps for every colour", items: [...order].map((k, i) => ({ k, pic: C ? undefined : STEPS[k][2], v: STEPS[k][C ? 1 : 0], sub: i + 1, tap: "s" + k, lbl: `${i + 1}: ${STEPS[k][C ? 1 : 0]}. Swap with the ${i ? "one before" : "next one"}`, cls: s.at === k ? "on" : s.at === "*" || (s.at && s.did.includes(k)) ? "seen" : "" })) },
        // while the first colour is made, the simple view looks at one bit from the side; before and after that at the whole sheet
        { t: "scene", k: "side", half: true, more: !near, cap: C ? "A tiny piece, seen from the side" : "A small piece of the sheet, from the side", x: [-.2, 16.6], y: [0, H], h: 176, alt: s.film ? "The layers so far, with a film on top" : "The layers so far", shapes: side },
        { t: "scene", k: "top", half: true, more: near, tap: true, can: C ? "Press the wafer to add a defect" : "Press the sheet to drop dust", cap: C ? `The wafer from above: ${K.length} dies. Dots: defects` : `From above: ${K.length} cards. Dots: dust`, x: [-9.6, 9.6], y: [-5.2, 5.2], h: 202, alt: s.tested ? `${ok} of ${K.length} are good` : `${K.length} squares on a round sheet, ${dust.length} dots`, shapes: top.map(q => ({ ...q, fill: ";pointer-events:none" })) },
        { t: "vars", k: "sum", more: true, items: [[C ? "good dies" : "good cards", s.tested ? `${ok} of ${K.length}` : "?", s.tested ? ok ? "ok" : "bad" : ""], s.cut ? [C ? "each" : "price of one", price(ok, C)] : [C ? "yield" : "spoiled", s.tested ? C ? Math.round(100 * ok / K.length) + "%" : String(K.length - ok) : "?"]] },
      ];
    },
    tap(k, s, inp, xy) {
      this.restart = k[0] === "s" && k.length === 2;
      if (this.restart) { const q = inp.order.split(""), i = q.indexOf(k[1]), j = i ? i - 1 : 1; [q[i], q[j]] = [q[j], q[i]]; inp.order = q.join(""); return { inp }; }
      let [x, y] = xy || [.5, 2.5]; const r = Math.hypot(x, y); if (r > 4.85) { x *= 4.85 / r; y *= 4.85 / r; }
      const near = inp.dust.findIndex(p => Math.hypot(p[0] - x, p[1] - y) < .6);
      if (near >= 0) inp.dust.splice(near, 1); else { inp.dust.push([+x.toFixed(2), +y.toFixed(2)]); if (inp.dust.length > 10) inp.dust.shift(); }
      inp.n = inp.dust.length; return { inp };
    },
    goals: [
      { n: { e: "Large cards, steps in the right order: spoil every card with 5 specks at most", c: "Large dies, steps in the right order: kill every die with 5 defects at most" }, ok: x => x.end && x.inp.size === "L" && x.inp.order === "CLWP" && x.inp.dust.length <= 5 && !x.result[0], by: { inp: { order: "CLWP", layers: 3, size: "L", n: 5, dust: [[.2, .2], [3, .3], [-3, -.2], [.3, 3], [-.2, -3]] } },
        hint: { e: "Only 5 large cards fit on the sheet. Where does each speck have to fall?", c: "Only 5 large dies fit on the wafer. Where does each defect have to land?" }, how: { e: "It drops one speck on each of the 5 large cards, so not one is left to sell. Small cards would hardly notice: 5 specks spoil 5 of them at most.", c: "It puts one defect on each of the 5 large dies, so the yield is 0%. With small dies, the same 5 defects kill 5 at most." } },
      { n: { e: "Leave 5 specks or more on the sheet, and lose 2 cards at most", c: "Have 5 defects or more, and lose 2 dies at most" }, ok: x => x.end && x.inp.dust.length >= 5 && x.result[0] && x.result[1] - x.result[0] <= 2, by: { inp: { order: "CLWP", layers: 3, size: "M", n: 5, dust: [[4.7, -.4], [-3.6, 3.3], [3.4, 3.4], [.5, .5], [1.4, 1.2]] } },
        hint: { e: "Not every speck does harm. Where on the sheet is there no card? And what about a card that is spoiled already?", c: "Not every defect does harm. Where on the wafer is there no die? And what about a die that is dead already?" }, how: { e: "Some specks fall on the edge, where there is no card. Others fall together on the same card, and it can be spoiled only once.", c: "Some defects land on the edge, where there is no die. Others hit the same die, and it can be killed only once." } },
      { n: { e: "Keep 4 specks or more, and get a good card for under 5 coins", c: "Keep 4 defects or more, and get a good die for under $700" }, ok: x => x.end && x.inp.dust.length >= 4 && x.result[0] > 24, by: { inp: { order: "CLWP", layers: 3, size: "S", n: 4, dust: SPOTS.slice(0, 4) } },
        hint: { e: "The sheet costs 120 coins, whatever is on it. How could more good cards share that price?", c: "The wafer costs the same, whatever is on it. How could more good dies share that price?" }, how: { e: "It prints small cards. Many more of them fit on the sheet, and each speck spoils only one small card. So many good cards share the 120 coins.", c: "It makes small dies. Many more fit on the wafer, and each defect kills only one small die. So many good dies share the cost." } },
    ],
    think: ["Ask what is done <b>once for everything</b> and what is done for each piece. Work that is shared makes each piece cheap.", "Ask how far a mistake spreads. A wrong step hits all, and bad luck hits one.", "If big pieces fail too often, build them out of <b>smaller ones that you test first</b>. Chiplets do that."],
    life: ["Chips that are only partly broken are often sold as a cheaper model, with the bad part switched off.", "Workers in chip factories wear full suits. They protect the wafers from people, not people from the wafers.", "Circuit boards are made in a similar way: a light-sensitive film, a pattern of light, and etching."],
    map: [["The round sheet", "The wafer, a thin disc of silicon"], ["The film", "Photoresist"], ["Light through a stencil", "Photolithography with a mask"], ["Ink through the holes", "Etching, deposition and doping"], ["A colour", "One layer: transistors first, then wiring"], ["A card", "A die, which becomes one chip"], ["Good cards out of all cards", "Yield"]],
    limit: "This is a small model. A real wafer often carries hundreds of dies, gets dozens of layers in about three months, and the light prints it field by field. There are also resists that work the other way round: what the light hits stays. Not every defect kills a chip. The 120 coins are made up, and $17,000 is a round example price. With only a few large dies here, the costs come out much higher than in a real factory.",
    pre: R`
def make(order, size, dust):
    film, printed = None, None
    for step in order:
        if step == "C": film = "closed"
        elif step == "L" and film == "closed": film = "soft"
        elif step == "W" and film == "soft": film = "open"
        elif step == "P": printed, film = {None: "blot", "open": "picture"}.get(film, "nothing"), None
    d = {"S": 1.25, "M": 2, "L": 3}[size]
    lows = [(k - (0.5 if size == "L" else 0)) * d for k in range(-5, 5)]
    fits = [(x, y) for x in lows for y in lows if max(abs(x), abs(x + d)) ** 2 + max(abs(y), abs(y + d)) ** 2 <= 25]
    hit = {(x, y) for x, y in fits for a, b in dust if x <= a < x + d and y <= b < y + d}
    return [len(fits) - len(hit) if printed == "picture" else 0, len(fits)]`,
    py: i => `make("${i.order}", "${i.size}", ${JSON.stringify(i.dust)})`,
  });
})();
// ==== hw.cache ====
// CPU caches: photos in boxes in the attic. Every trip brings a whole box, and the table is small. The same 24 photos cost 6 trips or 24.
(() => {
  const ROWS = 6, COLS = 4, ALL = ROWS * COLS, YEAR = 2019, SEASON = ["Spring", "Summer", "Autumn", "Winter"], c = x => `<code>${x}</code>`;
  const JUMBLE = [9, 2, 17, 20, 5, 12, 23, 0, 14, 7, 19, 3, 10, 22, 6, 13, 1, 16, 8, 21, 4, 11, 18, 15];
  const seqOf = o => o === "rows" ? [...Array(ALL).keys()] : o === "cols" ? [...Array(ALL).keys()].map(i => (i % ROWS) * COLS + Math.floor(i / ROWS)) : JUMBLE;
  const box = n => Math.floor(n / COLS), year = b => YEAR + b, pic = n => `${SEASON[n % COLS].toLowerCase()} ${year(box(n))}`, cell = (n, order) => order === "jumble" ? `Node ${n}` : `m[${box(n)}][${n % COLS}]`, cellC = (n, order) => order === "jumble" ? cell(n, order) : c(cell(n));
  const num = n => ["no", "one", "two", "three", "four", "five", "six"][n] || String(n), trips = n => `${num(n)} ${n === 1 ? "trip" : "trips"}`, miss = n => `${n} ${n === 1 ? "miss" : "misses"}`;
  // one look at one photo: the whole cache is in s.cache, the box that waited longest is in front
  function look(s, n) {
    const b = box(n), hit = s.cache.includes(b), full = !hit && s.cache.length === s.lines, out = full ? s.cache.shift() : null, again = !hit && s.ever.includes(b);
    if (hit) { s.hits++; s.cache = s.cache.filter(x => x !== b); } else { s.trips++; if (again) s.again++; else s.ever.push(b); }
    s.cache.push(b); s.seen[n] = hit ? "h" : "m"; s.now = n; s.came = hit ? null : b; s.out = out;
    return { n, b, hit, full, out, again, lines: hit ? [3, 4, 5, 6, 7, 10] : full ? [3, 4, 5, 8, 9, 10] : [3, 4, 5, 8, 10] };
  }
  const fresh = lines => ({ lines, cache: [], seen: Array(ALL).fill(""), hits: 0, trips: 0, again: 0, ever: [], now: null, came: null, out: null, mine: false });
  const total = (order, lines) => { const s = fresh(lines); seqOf(order).forEach(n => look(s, n)); return s.trips; };
  const cost = t => t === ROWS ? "one for each box, as few as it can be" : t === ALL ? "one for every single photo" : "some boxes had to come several times";

  function tell(s, E, order, i, add, ask) {   // E: the looks of this step, i: where it starts in the walk
    const x = E[0], L = E.flatMap(e => e.lines), H = E.filter(e => e.hit).length, M = E.length - H, end = i + E.length === ALL, back = E.some(e => e.again);
    if (E.length > 1) {
      if (!M) return add(L, s, order !== "rows" ? s.lines < ROWS ? `All ${num(E.length)} happen to be in boxes that are still here. That's luck, and a big table.` : `All ${num(E.length)} are on the table, because no box ever had to leave.${end ? " Six climbs were enough for everything." : ""}` : i < COLS ? `${E.length === 2 ? "The next two" : `The next ${num(E.length)}`} came with the same box. You just reach out for them.` : `Its three neighbours are here too, so the climb has paid off again.`,
        order !== "rows" ? s.lines < ROWS ? `${E.length} hits: their lines happen to be in the cache still. The more lines fit, the more often that happens.` : `${E.length} hits. All six lines fit in the cache, so none was thrown out.` : `${E.length} hits in a row. One miss paid for the whole line.`, ask);
      if (!H && back && i === 2 * ROWS) return add(L, s, `${order === "jumble" && s.lines > 2 ? "No luck this time" : "The same again"}: ${num(E.length)} photos, ${num(E.length)} climbs. You keep fetching boxes that you had here before.`, `${E.length} more misses. ${order === "cols" ? "The third column goes like the second" : "Hopping around doesn't pay"}: every line has left before it's needed again.`, ask);
      if (!H) return add(L, s, end && back ? `Six climbs once more. Every box has now been down here several times, and each time you looked at one photo.` : `${E.length} photos, and ${E.length} climbs. Each one is in another box${back ? ", and those boxes went back up before you needed them again" : " that hasn't been here yet"}.`,
        order === "cols" && end && back ? `${E.length} more misses. Each line was loaded again and again, and each time only one of its four numbers was read.` : `${E.length} misses out of ${E.length}. ${order === "cols" ? `Each address is ${COLS * 8} bytes after the last one, so it's in another line` : "The next node can be anywhere, so it's usually in another line"}${back ? ", and that line was thrown out before it was needed again" : ""}.`, ask);
      return add(L, s, M === 1 && !x.hit ? end ? `The last box, and the last climb. All four photos of ${year(x.b)} are used before it goes back.` : i === COLS ? `One climb for the ${year(x.b)} box, and the other ${num(H)} photos are already here.` : `The same again: one climb for ${year(x.b)}, and then ${num(H)} free looks.` : `${E.length} photos: ${trips(M)}, and ${H === 1 ? "one was" : num(H) + " were"} already here. That's luck, not order.`,
        M === 1 && !x.hit ? `1 miss, then ${H} hits: ${H + 1} addresses that share line ${x.b}.${end ? " The pattern never changed: one miss in four." : ""}` : `${miss(M)}, ${H} ${H === 1 ? "hit" : "hits"}. The next address is only by chance in a line that's still here.`, ask);
    }
    if (x.hit) return add(L, s, `The ${pic(x.n)} photo is already on the table. It came down with its box, so this look costs no climb.`, `${cellC(x.n, order)} is at address ${x.n * 8}, and ${c(`${x.n * 8} // 32`)} is ${x.b}. Line ${x.b} is in ${c("cache")}: a hit.`, ask);
    if (x.full) return add(L, s, `The ${pic(x.n)} photo needs a climb${x.again ? ": its box was here, but had to leave" : ""}. ${x.again ? `Now the ${year(x.out)} box makes room` : `The table is full, so the ${year(x.out)} box goes back up`}: ${s.lines === 1 ? "it has the only place" : "nobody has used it for the longest time"}.`, `Line ${x.b} isn't in ${c("cache")}, and ${s.lines === 1 ? "the only place is" : s.lines === 2 ? "both places are" : `all ${s.lines} places are`} taken. ${c("pop(0)")} throws out line ${x.out}, the one that was used longest ago (LRU).`, ask);
    if (i) return add(L, s, `Then you need the ${pic(x.n)} photo. It's in another box, so you climb again and bring all of ${year(x.b)}.`, `${cellC(x.n, order)} is at address ${x.n * 8}. That's in line ${x.b}, so the line that just came doesn't help.`, ask);
    return add(L, s, `You need the ${pic(x.n)} photo, so you climb up. One photo or a whole box, the climb is the same: you bring <b>all four of ${year(x.b)}</b>.`, `${cellC(x.n, order)} is at address ${x.n * 8}, in line ${x.b}. It's a miss, and memory sends the <b>whole line</b>: ${order === "jumble" ? "all four nodes in it" : `all four numbers of row ${x.b}`}.`, ask);
  }

  PLAY({
    id: "hw.cache",
    name: ({ order }) => ({ e: "How often do you climb to the attic?", c: `${order === "jumble" ? "A linked list" : "Rows or columns"}: hits and misses in a cache` }),
    aim: { e: "See why the order in which you look at things decides how long you wait for them.", c: "See what a cache line is, and why the same reads can miss 6 times or 24 times." },
    link: { e: "The attic is the main memory, the table is the cache, and a box is a cache line. A trip is a miss: slow, but it brings a whole box. A photo that's already here is a hit.", c: "Memory sends whole cache lines. If you read in memory order, one miss pays for a whole line. If you hop around, lines leave before they are used up." },
    story: ({ order }) => ({ e: "The family photos are in the attic, a box for each year. The table holds only a few boxes. Does it matter in which order you look?", c: order === "jumble" ? "The nodes of a linked list lie scattered in memory. Memory sends whole <b>cache lines</b> of four nodes, and the cache holds only a few." : "Matrix <code>m</code> lies in memory row by row. Each row is one <b>cache line</b>. Memory only sends whole lines, and the cache holds a few." }),
    task: { e: "Find out how many trips you need for all 24 photos, and why not more or fewer.", c: "Find out how many of the 24 reads miss the cache, and why." },
    press: { e: "Press a photo to look at it. Your own round starts with an empty table, and Clear starts a new one.", c: "Press a cell to read it. Your own round starts with an empty cache, and Clear starts a new one." },
    watch: { e: "The word that each photo gets: trip or here. What decides which of the two it is?", c: "The word that each cell gets: miss or hit. What decides which of the two it is?" },
    got: ({ order, lines }) => lines === ROWS ? { e: "When there is room for every box, each one is fetched once and stays, so any order is as good as another. The order counts as soon as the table is too small. It's the same with a computer's memory.", c: "All the data fits in the cache, so every line misses once and then stays: any order is as good as another. That ends as soon as the data is larger than the cache. Then the order of the reads decides." }
      : order === "rows" ? { e: "A climb is slow, but it brings a whole box. Use up that box before you fetch the next one, and a few trips are enough, even with a tiny table. A computer gets things from its memory in the same way.", c: "A miss is slow, but it loads a whole line, so the neighbours are hits. Reading in memory order uses up each line before the next one comes. That's <b>spatial locality</b>, and it works even with a tiny cache." }
      : order === "cols" ? { e: "Each climb brings a whole box, but this order uses one photo of it and moves on. When you need the next one, the box is gone. Same photos, many more trips: that's how a computer gets slow, too.", c: "Each read is in another line, and a line is thrown out before its next number is needed. The number of reads is the same as row by row, but here every one waits for memory. The order of the loops decides." }
      : { e: "Whoever hops from box to box climbs again and again: most photos of a box go back up before they are wanted. A bigger table helps a little, a good order helps a lot. It's the same with a computer's memory.", c: "The next node can be in any line, so most of a line is thrown out unused. That's why walking a linked list is usually slower than walking an array, although both take the same number of steps." },
    quiz: { q: { e: "You fill four albums: one with all the springs, one with all the summers, and so on. The table is small. Which way takes the fewest trips?", c: "You need the sum of every column of a big matrix that is stored row by row. Which way has the fewest cache misses?" },
      opts: [{ e: "Finish one album before you start the next", c: "Go down one column after the other" }, { e: "Box by box, and fill all albums side by side", c: "Go row by row, with one total for each column" }, { e: "Any way: the number of photos stays the same", c: "Any way: the number of additions stays the same" }], a: 1,
      why: { e: "Every box holds a photo for each album. Fetch it once, put its four photos where they belong, and you never need it again. One album at a time brings every box down four times.", c: "Row by row reads all numbers of a line while the line is in the cache, and adds each one to the total of its column. Going down a column needs another line for nearly every number." } },
    start: { order: "rows", lines: 2 },
    turn: { inp: { order: "cols", lines: 2 }, e: "The same table, but now all springs first, then all summers, and so on. What does that do to the trips?", c: "The same cache, but now the loops go down the columns. What does that do to the misses?" },
    inputs: [
      { k: "order", n: { e: "Look at them", c: "Read order" }, t: "pick", opts: [["rows", { e: "Year by year", c: "By rows" }], ["cols", { e: "Season by season", c: "By columns" }], ["jumble", { e: "Mixed up", c: "Linked list" }]] },
      { k: "lines", n: { e: "Boxes on the table", c: "Lines in the cache" }, t: "range", min: 1, max: 6 },
    ],
    tries: [
      { n: { e: "Mixed up", c: "A linked list" }, inp: { order: "jumble", lines: 2 } },
      { n: { e: "Room for 5 boxes", c: "5 lines: one short" }, inp: { order: "cols", lines: 5 } },
    ],
    random: r => ({ order: ["rows", "cols", "jumble"][Math.floor(r() * 3)], lines: 1 + Math.floor(r() * 6) }),
    hint: { e: "Choose \"Season by season\" and make the table bigger, one box at a time. When do the trips go down?", c: "Read by columns and give the cache one more line at a time. When do the misses go down?" },
    code: ({ order }) => R`def simulate(addresses, lines, line_size=32):
    cache, hits = [], 0
    for a in addresses:
        block = a // line_size
        if block in cache:
            hits += 1
            cache.remove(block)
        elif len(cache) == lines:
            cache.pop(0)
        cache.append(block)
    return hits, cache

` + (order === "rows" ? R`# 6 x 4 numbers of 8 bytes, row by row
row_major = [(r * 4 + c) * 8
             for r in range(6)
             for c in range(4)]` : order === "cols" ? R`# 6 x 4 numbers of 8 bytes, row by row
col_major = [(r * 4 + c) * 8
             for c in range(4)
             for r in range(6)]` : R`# nodes of a linked list, scattered in memory
nodes = [${JUMBLE.slice(0, 12).join(", ")},
         ${JUMBLE.slice(12).join(", ")}]
linked = [n * 8 for n in nodes]`),
    run({ order, lines }, add) {
      const s = fresh(lines), Q = seqOf(order), leg = order === "rows" ? COLS : ROWS, probe = fresh(lines), ev = Q.map(n => look(probe, n));
      add([2], s, `The table is empty, and there is room for ${num(lines)} ${lines === 1 ? "box" : "boxes"}. ${order === "rows" ? "You look at 2019 from spring to winter, then at 2020, and so on." : order === "cols" ? "You want to see all the springs first, then all the summers, and so on." : "You look at the photos just as they come to your mind."}`,
        `${c("cache")} starts empty and holds ${lines} ${lines === 1 ? "line" : "lines"}. ${order === "rows" ? "The loops go along each row, just as the numbers lie in memory." : order === "cols" ? "The loops go down each column, but the numbers lie in memory row by row." : "Each node says where the next one is, and that can be anywhere."}`);
      const kind = e => e.hit ? "h" : e.full ? "f" : "m", met = [];
      const single = ev.map((e, i) => { const k = kind(e), isNew = !met.includes(k); met.push(k); return isNew || (order === "cols" && i === leg); });
      for (let i = 0; i < ALL;) {
        let j = i + 1; if (!single[i]) while (j < ALL && !single[j] && j % leg) j++;
        const x = ev[i]; let ask = null;
        if (order === "rows" && i === 1) ask = { q: { e: "The 2019 box is on the table. Next you want summer 2019. Do you have to climb again?", c: `${c("m[0][0]")} was just loaded. Is ${c("m[0][1]")} a hit or a miss?` }, opts: [{ e: "Yes, it's another photo", c: "A miss: never read before" }, { e: "No, it came with the box", c: "A hit: same line" }, { e: "Only if the table is full", c: "A miss if the cache is full" }], a: 1, why: { e: "You asked for one photo, but its neighbours came along. That's the whole trick.", c: "Loads move whole lines. Reading the neighbour next is called spatial locality, and it costs no extra miss." } };
        else if (order === "cols" && i === leg) ask = { q: { e: `All six springs are done. Now summer 2019. You had the 2019 box here at the start. Is it still on the table?`, c: `Next is ${c("m[0][1]")}. Line 0 was loaded for ${c("m[0][0]")}. Hit or miss?` }, opts: [{ e: "Yes, it came at the start", c: "A hit: line 0 was loaded" }, { e: "No, it had to make room", c: "A miss: line 0 was thrown out" }], a: x.hit ? 0 : 1, why: x.hit ? { e: "There is room for all six boxes, so none ever had to leave.", c: "All six lines fit, so nothing was ever thrown out." } : { e: `Five other boxes came after it, and there is room for only ${num(lines)}. The three photos you hadn't looked at yet went back up with it.`, c: `Five other lines were loaded since, and only ${lines} ${lines === 1 ? "fits" : "fit"}. This is a capacity miss: the same line has to come a second time.` } };
        else if (x.full && single[i] && lines > 1) { const o = [x.out, probeAt(Q, lines, i).slice(-1)[0]]; ask = { q: { e: `The table is full, and you need the ${year(x.b)} box. Which one should make room?`, c: `${c("cache")} is full and line ${x.b} is needed. Which line leaves?` }, opts: [{ e: `${year(o[1])}, you just used it`, c: `Line ${o[1]}, used just now` }, { e: `${year(o[0])}, not used for longest`, c: `Line ${o[0]}, used longest ago` }, { e: "None, the new box waits", c: "None, it isn't stored" }], a: 1, why: { e: "What you used a moment ago is what you are likely to want again. So the box nobody has touched for longest goes.", c: "Data used just now is likely to be used again soon (temporal locality). LRU throws out the least recently used line." } }; }
        const E = []; for (let k = i; k < j; k++) E.push(look(s, Q[k]));
        tell(s, E, order, i, add, ask); i = j;
      }
      const o = order === "rows" ? "cols" : "rows", t = total(o, lines); s.now = s.came = s.out = null;
      const opts = ["6", "12", "24"];
      add([11], s, `24 photos, ${s.trips} trips: ${cost(s.trips)}. ${o === "cols" ? "Season by season" : "Year by year"} it takes ${lines < ROWS ? `${t}.` : `${t} too, because there is room for every box.`}`,
        `${c("hits")} is ${s.hits} out of 24, so ${miss(s.trips)}. ${o === "cols" ? "By columns" : order === "jumble" ? "In address order" : "By rows"} it's ${t}${lines < ROWS ? ". Going to RAM costs 100 cycles or more, so the order matters" : " too: all the data fits in the cache, so the order doesn't matter"}.`,
        { q: { e: `That took ${s.trips} trips. How many does it take with the same table, ${o === "cols" ? "all springs first, then all summers, and so on" : "one year after the other"}?`, c: `${miss(s.trips)} so far. ${order === "jumble" ? "How many if the same nodes are read in the order of their addresses?" : "How many with the two loops swapped and the same cache?"}` }, opts, a: opts.indexOf(String(t)), why: o === "rows" ? { e: "Each box is used up completely before the next one is needed. Six boxes, six trips, even with a tiny table.", c: "Everything in a line is read while it's here. Six lines, six misses, even if only one line fits." } : t === 6 ? { e: "Here all six boxes stay on the table, so every photo after the first six is already here.", c: "All six lines fit, so each one is loaded only once. A cache as big as the data hides a bad order." } : { e: "Every next photo is in another box. When you come back for the summers, the first box is long gone.", c: "Each read is in another line, and the line is gone before its next number is needed. Not a single hit." } });
      return [s.hits, s.cache];
    },
    act(s, key, add, inp) {
      if (key === "clear" || !s.mine) { Object.assign(s, fresh(inp.lines), { mine: true }); if (key === "clear") { add(null, s, "All boxes are back in the attic. Which photo do you want first?", "The cache is empty again, and the counters are 0. Which address comes first?"); return; } }
      const start = !s.ever.length, e = look(s, +key.slice(1)), more = s.trips + s.hits === 1 ? " Now press another one." : "";
      if (start) add([2, ...e.lines], s, `Now you choose, with an empty table. You fetch the ${pic(e.n)} photo, and all of ${year(e.b)} comes with it.${more}`, `Your own ${c("addresses")}, with an empty cache. ${cellC(e.n, inp.order)} misses, and line ${e.b} is loaded.${more}`);
      else if (e.again) add(e.lines, s, `The ${year(e.b)} box again! You had it here, but it had to make room. ${e.out !== null ? `Now ${year(e.out)} goes back up.` : ""}`, `Line ${e.b} has to be loaded again. That's a capacity miss: more lines were in use than the ${inp.lines === 1 ? "one that fits" : inp.lines + " that fit"}.${e.out !== null ? ` Line ${e.out} leaves.` : ""}`);
      else if (e.hit) add(e.lines, s, `No climb: the ${year(e.b)} box is here. ${inp.lines === 1 ? "But with room for only one box, it leaves as soon as you need another." : "You've just used it, so it will be the last one to go back."}`, `A hit. ${inp.lines === 1 ? `But only one line fits, so the next miss throws out line ${e.b}.` : `Line ${e.b} moves to the end of ${c("cache")}, so it's now the last one to leave.`}`);
      else add(e.lines, s, e.out === null ? `The ${year(e.b)} box isn't here yet, so you climb. There was still room for it.` : `You climb for the ${year(e.b)} box. The table was full, so ${year(e.out)} goes back up.`, e.out === null ? `A first touch always misses (compulsory). There was a free place for line ${e.b}.` : `A first touch always misses (compulsory). The cache was full, so line ${e.out} leaves.`);
    },
    draw(s, { inp, code: C }) {
      const list = C && inp.order === "jumble", mid = x => { const p = (C ? 7 : 8) - x.length, sp = n => "\u00a0".repeat(n); return sp(p >> 1) + x + sp(p - (p >> 1)); };   // names with room on both sides, so that the columns keep their width
      const full = s.mine && s.lines > 4, art = !C && !full;   // with Clear beside them, five boxes or more need two rows: then without drawings and numbers
      const slots = s.cache.map(b => ({ k: "b" + b, v: C ? b : year(b), pic: art ? "box" : undefined, cls: s.came === b ? "on" : "seen" }));
      for (let i = slots.length; i < s.lines; i++) slots.push({ k: "free" + i, v: C ? "–" : "free", pic: art ? "table" : undefined, cls: "dim" });
      if (s.mine) slots.push({ k: "x", v: "Clear", pic: art ? "broom" : undefined, tap: "clear", lbl: C ? "Empty the cache and start counting again" : "Clear the table and start counting again" });
      return [
        { t: "grid", half: true, can: C ? "Press any cell" : "Press any photo", cap: C ? `Misses so far: ${s.trips}. Shaded: in the cache` : `Trips so far: ${s.trips}. Shaded: on the table`, cols: (list ? ["+0", "+8", "+16", "+24"] : C ? ["c=0", "c=1", "c=2", "c=3"] : SEASON).map(mid), rows: Array.from({ length: ROWS }, (_, r) => list ? "line " + r : C ? "r=" + r : year(r)),
          cells: Array.from({ length: ROWS }, (_, r) => Array.from({ length: COLS }, (_, q) => { const n = r * COLS + q, w = s.seen[n], v = w ? w === "h" ? C ? "hit" : "here" : C ? "miss" : "trip" : C ? "?" : ""; return { v, pic: C || w ? undefined : "photo", tap: "p" + n, lbl: `${C ? "Read " + cell(n, inp.order).replace("Node", "node") : "Look at " + pic(n)}${w ? `, last time: ${v}` : ""}`, cls: n === s.now ? "on" : s.cache.includes(r) ? "seen" : "" }; })) },
        { t: "cells", k: "table", half: true, cap: `${C ? `cache (room for ${s.lines})` : "On the table"}${s.lines > 1 ? ", last used on the right" : ""}`, idx: C && !full ? slots.map((_, i) => i < s.cache.length ? i : "") : undefined, items: slots },
        { t: "cells", k: "count", more: true, items: [{ k: "t", v: s.trips, sub: C ? s.trips === 1 ? "miss" : "misses" : s.trips === 1 ? "trip" : "trips" }, { k: "h", v: s.hits, sub: C ? "hits" : "already here" }, { k: "r", v: s.hits + s.trips ? Math.round(100 * s.hits / (s.hits + s.trips)) + "%" : "0%", sub: C ? "hit rate" : "without a climb" }] },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Look at all springs first, and still need only 6 trips", c: "Read by columns with only 6 misses" }, ok: x => x.end && !x.s.mine && x.inp.order === "cols" && x.s.trips === 6, by: { inp: { order: "cols", lines: 6 } },
        hint: { e: "You come back for the summers after five other boxes. Which table would still have the first one?", c: "Column 2 begins after six lines were loaded. Which cache would still hold the first one?" }, how: { e: "It makes room for all 6 boxes. Each one is fetched once, for its spring photo, and then it stays. So summer, autumn and winter cost no climb.", c: "It gives the cache 6 lines, so all the data fits. Each line misses once and then stays, so the other three columns are all hits." } },
      { n: { e: "Choose yourself: see 8 different photos with just 2 trips", c: "Choose yourself: read 8 different cells with just 2 misses" }, ok: x => x.s.mine && x.s.trips === 2 && x.s.seen.filter(Boolean).length === 8, by: { inp: { order: "rows", lines: 2 }, acts: [0, 1, 2, 3, 4, 5, 6, 7].map(n => "p" + n) },
        hint: { e: "Every trip brings four photos. Which four come together?", c: "Every miss loads four cells. Which four come together?" }, how: { e: "It looks at all four photos of 2019 and then at all four of 2020. Each box costs one trip, and its other three photos are free.", c: "It reads rows 0 and 1, all four cells of each. Each row is one line, so the first cell misses and the other three are hits." } },
      { n: { e: "With room for 2 boxes or more, fetch the same box twice", c: "With 2 lines or more, load the same line twice" }, ok: x => x.s.mine && x.inp.lines > 1 && x.s.again > 0, by: { inp: { order: "rows", lines: 2 }, acts: ["p0", "p4", "p8", "p1"] },
        hint: { e: "The box that nobody used for the longest time has to leave. How can you make that happen to the first one?", c: "The line that was used longest ago has to leave. How can you make that happen to the first one?" }, how: { e: "It fetches 2019, 2020 and 2021. There is room for only 2, so 2019 goes back up. Then you need another photo from 2019, and have to climb for it again.", c: "It reads from lines 0, 1 and 2. Only 2 fit, so line 0 is thrown out. Then it reads m[0][1], and line 0 has to be loaded again." } },
    ],
    think: ["Count <b>trips, not steps</b>. Two loops with the same number of additions can differ a lot in how often they wait for memory.", "Ask which things lie next to each other, then <b>use up what you have</b> before you move on.", "If a big job doesn't fit, cut it into pieces that do. For matrices that's called blocking or tiling."],
    life: ["Array libraries such as NumPy store a matrix row by row unless told otherwise. So reading one whole row is usually faster than reading one whole column.", "Databases read whole pages from the disk, not single rows, for the same reason.", "Shopping for a week in one go: the way to the shop is the expensive part."],
    map: [["The attic", "Main memory (RAM)"], ["The table", "The cache"], ["A box with four photos", "A cache line"], ["A climb to the attic", "A cache miss"], ["The photo is already here", "A cache hit"], ["The box not used for longest goes back", "LRU replacement"]],
    limit: "A real line is usually 64 bytes, so it holds eight numbers of 8 bytes, and a first-level cache has hundreds of lines. In most caches a line may only go to a few places (its set), so lines can push each other out while other places are free. Real processors also fetch the next lines early when they see a pattern.",
    py({ order, lines }, acts) {
      const runs = [seqOf(order)]; let mine = false;
      for (const a of acts) { if (a === "clear" || !mine) runs.push([]); mine = true; if (a !== "clear") runs[runs.length - 1].push(+a.slice(1)); }
      return runs.map(q => `RESULT = simulate([n * 8 for n in ${JSON.stringify(q)}], ${lines})\n`).join("");
    },
    out: R => { const s = R.steps[R.steps.length - 1].s; return [s.hits, s.cache]; },
  });
  function probeAt(Q, lines, i) { const p = fresh(lines); for (let k = 0; k < i; k++) look(p, Q[k]); return p.cache; }
})();
// ==== hw.memory ====
// The memory hierarchy: a radio repair room with five places for parts. Nearly everything lies close by, and one part in a thousand still decides how long you wait.
(() => {
  // name in code, everyday name, everyday phrase, ns (1 ns is told as 1 second), how long that is
  const L = [["L1", "Desk", "on the desk", 1, "1 s"], ["L2", "Toolbox", "in the toolbox", 4, "4 s"], ["L3", "Shelf", "on the shelf", 15, "15 s"], ["RAM", "Shed", "in the shed", 80, "80 s"], ["SSD", "Shop", "from the shop", 25000, "7 h"]];
  const PIC = ["table", "suitcase", "library", "barn", "shop"];
  const c = x => `<code>${x}</code>`, N = 1000, big = v => String(v).replace(/\B(?=(\d{3})+$)/g, ","), n1 = v => v >= 100 ? big(Math.round(v)) : v >= 10 ? String(+v.toFixed(1)) : String(+v.toFixed(2));
  const dur = s => s < 300 ? `${s} ${s === 1 ? "second" : "seconds"}` : s < 7200 ? `about ${Math.round(s / 60)} minutes` : s < 172800 ? `about ${Math.round(s / 3600)} hours` : `about ${Math.round(s / 86400)} days`;
  const reach = i => [i.near, Math.max(i.near, 980), 990, i.ram, N], levels = i => reach(i).map((r, k) => ({ k, r, ns: L[k][3] })).filter(x => !i.off.includes(L[x.k][0]));
  const solve = i => { let done = 0, total = 0; const found = [0, 0, 0, 0, 0]; for (const x of levels(i)) { const f = x.r - done; done = x.r; found[x.k] = f; total += f * x.ns; } return { found, total, avg: total / N }; };
  const num = n => ["none", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][n] || big(n), things = n => `${big(n)} ${n === 1 ? "part" : "parts"}`, loads = n => `${big(n)} ${n === 1 ? "load" : "loads"}`, pct = (a, b) => b ? 100 * a / b : 0, pc = v => v > 0 && v < 1 ? "<1%" : v < 100 && v > 99 ? ">99%" : Math.round(v) + "%";
  const and = q => q.length < 2 ? q.join("") : q.slice(0, -1).join(", ") + " and " + q[q.length - 1];
  const WHY = [
    [n => "The desk is the smallest place, but it holds what was used last.", n => "L1 is the smallest cache and sits right in the core. It keeps what was used a moment ago."],
    [n => "The toolbox is one step away and has a bit more room.", n => "L2 is bigger than L1, so a little further away and slower."],
    [n => "The shelf is across the room, but it holds far more.", n => "L3 is often shared by several cores, and much bigger than L2."],
    [n => "The shed is across the yard, with nearly everything the workshop is using today.", n => "RAM is DRAM on its own chips, and it holds nearly everything that running programs are using."],
    [n => "The shop has everything, but a courier has to bring it, and that takes hours.", n => "The SSD holds everything, even without power, but one read takes about 25,000 ns."],
  ];
  // what the run showed: a few slow orders decide, or nothing had to be ordered, or the close places are missing
  const kind = i => { const Z = solve(i), o = Z.found[4]; return o && o <= 20 && o * L[4][3] > Z.total / 2 ? "rare" : !o && Z.avg < 20 ? "home" : "far"; };

  PLAY({
    id: "hw.memory",
    name: { e: "How long do you wait for a part?", c: "Average access time in the memory hierarchy" },
    aim: { e: "See where a program spends its time waiting, and why one slow place can decide everything.", c: "See how the average access time adds up, and why a rare slow read can decide it." },
    link: { e: "Desk, toolbox and shelf are caches, the shed is the RAM, the shop is a drive. A second here is a billionth of a second there. The time for one part is the latency.", c: "Each level is larger and slower than the one before. The average adds up how often times how long. Here it's only about latency, not about how much comes at once." },
    story: { e: "Sam repairs old radios and needs 1,000 parts. Some places are close by, others far away. Where does all the waiting come from?", c: "A program loads 1,000 values. Each memory level is bigger and slower than the one before it. Which one takes most of the time?" },
    task: { e: "Find out which place costs Sam the most waiting, and how often it is needed.", c: "Find out which level takes the most time, and how many loads get that far." },
    press: { e: "Press a place to take it away, and again to bring it back. Only the shop has to stay.", c: "Press a level to remove it, and again to put it back. Only the SSD has to stay." },
    watch: { e: "The bars. Does the place that gives Sam the most parts also cost the most waiting?", c: "The bars. Does the level that answers the most loads also take the most time?" },
    got: i => ({
      rare: { e: "Hardly any part had to be ordered, but ordering cost more time than everything else together. So don't ask only how often something slow happens. Ask how often times how long. It's the same in a computer.", c: "Hardly any load goes to the SSD, but the SSD takes more time than all other levels together. The average adds up how often times how long. So a rare miss in RAM can decide how fast a program is." },
      home: { e: "Nothing had to be ordered, so the average stays short, although the shed is far away. That's how a computer's memory works: a small quick place for what is used most, and a big slow one for the rest.", c: "No load needed the SSD, so the average stays close to the speed of the caches. That's what a memory hierarchy is for: as big as its slowest level, and nearly as fast as its fastest one." },
      far: { e: "With close places gone, too many parts come from far away, and each of them is a long wait. Small places close by help so much because the same few things are needed again and again. Computers have them too.", c: "With caches gone, too many loads wait for a slow level. Small caches help so much because programs use the same data again and again. That's <b>locality</b>." },
    })[kind(i)],
    quiz: { q: { e: "One part in 1,000 takes 7 hours to arrive, the others take a few seconds each. Next month it's two in 1,000. What happens to the average wait?", c: "Of 1,000 loads, one waits for the SSD, and the others take a few ns. The data grows, and now it's two. What happens to the average?" },
      opts: [{ e: "It hardly changes: 998 parts are still quick", c: "It hardly changes: 998 loads are still quick" }, { e: "It gets longer by one thousandth", c: "It goes up by 0.1%" }, "It nearly doubles"], a: 2,
      why: { e: "Nearly all the waiting comes from the one part that takes hours. Two such parts mean nearly twice the waiting. When something is that slow, every single time counts.", c: "One read from the SSD takes far longer than the other 999 loads together. Twice as many of them is nearly twice the time. That's why 99.9% found in RAM is so much better than 99.8%." } },
    start: { near: 900, ram: 999, off: [] },
    turn: { inp: { near: 900, ram: 999, off: ["L1", "L2"] }, e: "Now the desk and the toolbox are gone. Where does Sam find the parts, and how much is the one order now?", c: "L1 and L2 are gone. Which level answers now, and what share of the time does the SSD take?" },
    inputs: [
      { k: "near", n: { e: "On the desk", c: "Found in L1" }, t: "range", min: 500, max: 980, step: 10, fmt: v => `${v} of 1,000` },
      { k: "ram", n: { e: "Without an order", c: "Found by RAM" }, t: "range", min: 990, max: 1000, fmt: v => v === N ? "all 1,000" : `${v} of 1,000` },
    ],
    tries: [
      { n: { e: "No desk", c: "No L1" }, inp: { near: 900, ram: 999, off: ["L1"] } },
      { n: { e: "Only 500 on the desk", c: "Only 500 found in L1" }, inp: { near: 500, ram: 999, off: [] } },
      { n: { e: "Only the shed", c: "RAM without caches" }, inp: { near: 900, ram: 1000, off: ["L1", "L2", "L3"] } },
    ],
    random: r => ({ near: 500 + 10 * Math.floor(r() * 49), ram: 990 + Math.floor(r() * 11), off: L.slice(0, 4).map(x => x[0]).filter(() => r() < .2) }),
    hint: { e: "Move one slider at a time: which one shortens the waiting more? When a place is gone, its parts come from the next place, which has them too.", c: "Move one slider at a time: which one lowers the average more? When a level is gone, the next one answers instead, because it holds the same data." },
    code: i => { const T = levels(i).map(x => `("${L[x.k][0]}", ${x.ns === 25000 ? "25_000" : x.ns}, ${x.r})`); return R`def average_ns(levels, loads=1000):
    done, total = 0, 0
    for name, ns, reach in levels:
        found = reach - done
        total += found * ns
        done = reach
    return total / loads

# (name, ns for one load,
#  loads found here or further up)
levels = [
${T.map(x => "    " + x + ",").join("\n")}
]`; },
    run(inp, add) {
      const A = levels(inp), Z = solve(inp), full = solve({ ...inp, off: [] }), s = { found: [0, 0, 0, 0, 0], total: 0, at: null, passed: [], end: false }, gone = inp.off.map(k => L.findIndex(x => x[0] === k));
      add([2], s, `Sam needs 1,000 parts, one after the other, and always looks in the nearest place first.${gone.length ? ` Taken away: ${and(gone.map(k => "the " + (k === 1 ? "toolbox" : L[k][1].toLowerCase())))}. The places further away have these parts too.` : " Things that are used all the time lie closest."}`,
        `1,000 loads are coming. Each one is answered by the first level that has the data.${gone.length ? ` Removed: ${and(gone.map(k => c(L[k][0])))}. The levels below hold the same data.` : ` Picture 1 ns as 1 second: then L1 takes a second and the SSD ${dur(25000).replace("about ", "")}.`}`);
      let done = 0;
      A.forEach((x, j) => {
        const f = x.r - done, [cn, , where, ns] = L[x.k], w = f * ns, last = j === A.length - 1; done = x.r; s.at = x.k; s.found[x.k] = f; s.total += w; let ask = null;
        const share = pct(w, Z.total);
        if (j === 1 && x.k < 4) ask = { q: { e: "The desk is so quick. Why doesn't Sam put everything on it?", c: "L1 is the fastest level. Why not make it as big as RAM?" }, opts: [{ e: "No reason, that would be best", c: "No reason, that would be best" }, { e: "Then it wouldn't all be close", c: "A huge one couldn't stay that fast" }, { e: "Only parts in use may lie there", c: "It can't hold all kinds of data" }], a: 1, why: { e: "A desk for everything would be as big as a hall, and you'd walk again. Only a small place can be close.", c: "A bigger memory has longer wires and takes longer to search. And L1 is SRAM, which needs far more space and money for each bit than DRAM." } };
        if (j === 1 && inp.off.includes("L1")) ask = null;
        if (!j && gone.length && A.length > 2) { const m = A.reduce((a, y, k) => Z.found[y.k] > Z.found[A[a].k] ? k : a, 0); ask = { q: { e: "Some places are gone. Where will Sam find the most parts now?", c: "Some levels are gone. Which level will answer the most loads now?" }, opts: A.map(y => ({ e: L[y.k][2][0].toUpperCase() + L[y.k][2].slice(1), c: L[y.k][0] })), a: m, why: { e: "Sam looks in the nearest place first, and it also has what the closer ones held. Only what isn't there comes from further away.", c: "The first level that has the data answers. It also holds what the smaller levels above it held." } }; }
        if (last && f && j) { const k = share < 85 ? 1 : 0, half = k && Math.abs(share - 50) > 5 ? `About ${5 * Math.round(share / 5)}%` : "About half"; ask = { q: { e: `${f > 50 ? "" : "Only "}${things(f)} of 1,000 ${f === 1 ? "is" : "are"} left, and ${f === 1 ? "it has" : "they have"} to be ordered. How much of all the waiting will that be?`, c: `${f > 50 ? "" : "Only "}${loads(f)} of 1,000 ${f === 1 ? "goes" : "go"} to the SSD. What share of ${c("total")} will that be?` }, opts: [k ? "More than 95%" : { e: "Nearly all of it", c: "More than 85%" }, half, { e: "Next to nothing", c: "Under 5%" }], a: k, why: { e: `One order takes ${dur(25000)}. That's as long as 25,000 grabs from the desk.${k ? " But here the other parts took long too." : ""}`, c: `One read from the SSD takes as long as 25,000 loads from L1. ${k ? "But here the other loads were slow too." : "So the slowest level fills nearly all the time."}` } }; }
        // the removed places just before this one that would have answered some of these
        const R = reach(inp), mine = [], before = x.r - f; for (let k = x.k - 1; k >= 0 && inp.off.includes(L[k][0]); k--) if (R[k] > Math.max(before, k ? R[k - 1] : 0)) mine.unshift(k);
        const many = mine.length > 1, shed = R[3] - before, inst = mine.length && f ? ` Without the ${and(mine.map(k => k === 1 ? "toolbox" : L[k][1].toLowerCase()))}, more parts come from here.` : "", instC = inst ? ` ${and(mine.map(k => c(L[k][0])))} ${many ? "are" : "is"} removed, so ${many ? "their" : "its"} loads end up here too.` : "";
        add([3, 4, 5, 6], s, !f ? last ? "Nothing is left to order. Everything was somewhere at home." : `Sam finds nothing new ${where}: everything that lies there was already found closer.` : last && inp.off.includes("RAM") ? `${things(f)} must be ordered, ${dur(25000)}${f === 1 ? "" : " each"}. ${shed > 0 ? `If the shed were still there, ${shed === f ? f === 1 ? "it" : "all of them" : num(shed)} would be waiting in it.` : "Even the shed didn't have them, so taking it away changed nothing."}` : `${WHY[x.k][0]()}${inst} ${f === 1 ? `For 1 part that's ${dur(w)}.` : `${things(f)}, ${dur(ns)} each: that makes ${dur(w)}.`}`,
          !f ? last ? "No load is left for the SSD. All the data was in memory." : `${c("found")} is 0: the levels above already had everything that ${cn} holds.` : `${WHY[x.k][1]()}${instC} ${c(`${big(f)} * ${big(ns)}`)} adds ${big(w)} ns.`, ask);
        s.passed.push(x.k);
      });
      s.at = null; s.end = true;
      const top = Z.found.map((f, k) => f * L[k][3]).reduce((a, w, k, q) => w > q[a] ? k : a, 0), a1 = solve({ ...inp, near: Math.min(980, inp.near + 50) }).avg, a2 = solve({ ...inp, ram: N }).avg, can = !gone.length && inp.near <= 930 && inp.ram < N;
      const cmp = Z.avg / full.avg, worse = gone.length ? cmp < 1.005 ? ["Taking places away changed almost nothing here.", "Removing levels changed almost nothing here."] : [`With every place it would be ${n1(full.avg)}.`, `With all levels it would be ${n1(full.avg)} ns.`] : null;
      add([7], s, `Sam waits ${n1(Z.avg)} seconds for a part on average. ${worse ? worse[0] + " " : ""}${pc(pct(Z.found[top] * L[top][3], Z.total)).replace(">", "More than ")} of the waiting is for ${things(Z.found[top])} ${L[top][2]}.`,
        `The average is ${n1(Z.avg)} ns. ${worse ? worse[1] + " " : ""}${pc(pct(Z.found[top] * L[top][3], Z.total)).replace(">", "More than ")} of it comes from ${loads(Z.found[top])} answered by ${top > 3 ? "the " : ""}${L[top][0]}.`,
        can ? { q: { e: "What would cut Sam's waiting the most?", c: "What would lower the average access time the most?" }, opts: [{ e: "Working twice as fast", c: "A CPU that computes twice as fast" }, { e: "Never having to order", c: "Fitting all the data in RAM" }, { e: "50 more parts on the desk", c: "50 more of 1,000 found in L1" }], a: a2 < a1 ? 1 : 2, why: { e: `Without orders the average falls from ${n1(Z.avg)} to ${n1(a2)} seconds, and with 50 more on the desk only to ${n1(a1)}. Fast hands don't bring a part any sooner.`, c: `Without the SSD it falls from ${n1(Z.avg)} to ${n1(a2)} ns. 50 more L1 hits give ${n1(a1)} ns. A faster CPU just waits faster.` } } : gone.length && inp.ram < N && Math.abs(a2 - full.avg) > .05 * Z.avg ? { q: { e: "What would cut Sam's waiting the most?", c: "What would lower the average access time the most?" }, opts: [{ e: "Never having to order", c: "Fitting all the data in RAM" }, { e: "Working twice as fast", c: "A CPU that computes twice as fast" }, { e: "Bringing back what was taken away", c: "Bringing back the removed levels" }], a: a2 < full.avg ? 0 : 2, why: { e: `Without orders it would be ${n1(a2)} seconds on average, and with every place ${n1(full.avg)}. Fast hands don't bring a part any sooner.`, c: `Without reads from the SSD it would be ${n1(a2)} ns, and with all levels ${n1(full.avg)} ns. A faster CPU just waits faster.` } } : null);
      return Z.avg;
    },
    draw(s, { inp, code: C }) {
      const off = k => inp.off.includes(L[k][0]), come = k => s.end || k === s.at || s.passed.includes(k), did = s.found.reduce((a, b) => a + b, 0), nm = k => C ? L[k][0] : L[k][1], row = f => L.map((x, k) => Object.assign({ k: "r" + k, n: nm(k), cls: off(k) ? "dim" : k === s.at ? "on" : "" }, off(k) ? { v: 0, show: "gone" } : f(k)));
      const sh = k => pct(s.found[k] * L[k][3], s.total);
      return [
        { t: "cells", k: "lv", can: C ? "Press a level to remove it" : "Press a place to take it away", cap: C ? "Time for one load" : "How long one part takes, there and back", items: L.map((x, k) => ({ k: "l" + k, pic: C ? undefined : PIC[k], v: nm(k), sub: off(k) ? "gone" : C ? x[3] === 25000 ? "25 µs" : x[3] + " ns" : x[4], cls: off(k) ? "dim" : k === s.at ? "on" : s.passed.includes(k) ? "seen" : "", tap: "l" + k, lbl: k === 4 ? `${nm(k)}: this one has to stay` : `${off(k) ? "Bring back" : "Take away"} ${nm(k)}` })) },
        { t: "bars", k: "tim", half: true, max: 100, cap: C ? "Loads, and their share of the time so far" : "Parts, and their share of the waiting so far", items: row(k => come(k) ? { n: `${nm(k)}: ${big(s.found[k])}`, v: sh(k), show: pc(sh(k)) } : { v: 0, show: "" }) },
        { t: "bars", k: "cnt", half: true, more: true, max: N, cap: C ? `Loads found here (${big(did)} so far)` : `Parts found there (${big(did)} so far)`, items: row(k => ({ v: s.found[k] })) },
        { t: "vars", k: "sum", more: true, items: [[C ? "total" : "waited", C ? big(s.total) + " ns" : s.total ? dur(s.total) : "nothing"], [C ? "average" : "per part", did ? `${n1(s.total / (s.end ? N : did))} ${C ? "ns" : "s"}` : "?", s.end ? "on" : ""]] },
      ];
    },
    tap(k, s, inp) {
      const n = L[+k[1]][0];
      if (n === "SSD") { inp.keepSSD = 1; return { inp }; }
      inp.off = L.map(x => x[0]).filter(x => x === n ? !inp.off.includes(x) : inp.off.includes(x)); return { inp };
    },
    check: i => i.keepSSD ? "This one has to stay: it's the only place that has everything. Take away another one." : "",
    goals: [
      { n: { e: "Bring the average under 3 seconds with a single slider", c: "Bring the average under 3 ns with a single slider" }, ok: x => x.end && !x.inp.off.length && x.result < 3 && (x.inp.near === 900) !== (x.inp.ram === 999), by: { inp: { near: 900, ram: 1000, off: [] } },
        hint: { e: "Look at the longest bar of waiting. Which slider has to do with that place?", c: "Look at the longest bar of time. Which slider has to do with that level?" }, how: { e: "Now all 1,000 parts are at home, so nothing is ordered. The average falls from 27.1 to 2.17 seconds, although only 1 part comes from somewhere else.", c: "Now RAM holds all 1,000 values, so no load goes to the SSD. The average falls from 27.1 to 2.17 ns, although only 1 load has changed." } },
      { n: { e: "Take away one place and make the average more than 5 times as long", c: "Remove one level and make the average more than 5 times as long" }, ok: x => x.end && x.inp.off.length === 1 && x.result > 5 * solve({ ...x.inp, off: [] }).avg, by: { inp: { near: 900, ram: 999, off: ["RAM"] } },
        hint: { e: "If a place is gone, its parts come from the next one. Where is the next one very far away?", c: "If a level is gone, the next one answers. Where is the next one very much slower?" }, how: { e: "It takes away the shed. Its 9 parts have to be ordered too, and each order takes about 7 hours. So the average rises from 27.1 to 251 seconds.", c: "It removes RAM. Its 9 loads go to the SSD too, at 25,000 ns each. So the average rises from 27.1 to 251 ns." } },
      { n: { e: "Take away the toolbox and the shelf, and still stay under 3 seconds", c: "Remove L2 and L3, and still stay under 3 ns" }, ok: x => x.end && x.inp.off.includes("L2") && x.inp.off.includes("L3") && x.result < 3, by: { inp: { near: 980, ram: 1000, off: ["L2", "L3"] } },
        hint: { e: "Now nearly every part that isn't on the desk comes from the shed or the shop. How can you get fewer of them?", c: "Every load that misses L1 now goes to RAM or the SSD. How can you get fewer of them?" }, how: { e: "980 parts are on the desk, and nothing is ordered. Only 20 parts come from the shed, 80 seconds each. So the average is 2.58 seconds.", c: "L1 answers 980 loads, and none goes to the SSD. Only 20 loads need RAM, 80 ns each. So the average is 2.58 ns." } },
    ],
    think: ["Don't ask how often the slow thing happens. Ask <b>how often times how long</b>. Rare and very slow can beat common and quick.", "When a program is slow, first find out what holds it up: the processor, memory or the disk. A faster processor only helps with the first of the three.", "Ask how much data is used at the same time, and which level it fits in. A little too much for one level can make the time jump."],
    life: ["A computer with too many programs open gets very slow: memory is full, and data goes back and forth to the SSD.", "Phones keep the last apps in memory, so going back to one is quick. Starting it fresh from storage takes longer.", "Chips for AI have special memory close by (HBM), because they often wait for data and not for calculations."],
    map: [["The desk", "L1 cache: tiny, about 1 ns"], ["The toolbox and the shelf", "L2 and L3 cache"], ["The shed", "RAM (DRAM), about 80 ns"], ["An order from the shop", "A read from the SSD, about 25 µs"], ["Each place also has what the nearer ones have", "Inclusive levels, in this model"], ["1 second in the workshop", "1 nanosecond in the computer"]],
    limit: "How many loads each level answers is made up here, and the times are rounded typical values: every chip and every program is different. Real processors wait for several loads at once, and a bigger L1 would also be slower. And one thing the shed doesn't do: RAM forgets everything when the power goes off.",
    py: () => "average_ns(levels)",
  });
})();
