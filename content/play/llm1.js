// ==== llm.tokens ====
// Byte-pair encoding: shorthand signs for the letter pairs that turn up most, then new text written with those signs.
(() => {
  const START = { text: "fast fastest low lowest newest", k: 6, t: "slowest nicest" };
  const cut = t => t.split(" ").filter(Boolean).map(w => [...w]), n = (x, w) => `${x} ${w}${x === 1 ? "" : "s"}`, size = W => W.reduce((a, w) => a + w.length, 0), q = x => "'" + x + "'";
  // neighbours inside a word, in the order they are first met
  const count = W => { const m = new Map(); W.forEach(w => { for (let i = 0; i + 1 < w.length; i++) { const p = w[i] + "+" + w[i + 1]; m.set(p, (m.get(p) || 0) + 1); } }); return m; };
  const merge = (W, a, b) => { let done = 0; for (const w of W) for (let i = 0; i < w.length - 1; i++) if (w[i] === a && w[i + 1] === b) { w.splice(i, 2, a + b); done++; } return done; };
  const best = m => { let r = null; for (const [p, c] of m) if (!r || c > r[1]) r = [p, c]; return r; };   // the first one met wins a tie
  const learns = inp => { const b = best(count(cut(inp.text))); return inp.k > 0 && !!b && b[1] > 1; };   // is there a sign to press at the end?
  const times = x => x === 1 ? "once" : x === 2 ? "twice" : x + " times";
  // where the words stand in the picture: in lines, and no word is broken. One unit is the place of one letter
  const lay = (W, U) => { let x = 0, y = 0; return W.map(w => { const l = w.join("").length; if (x && x + l > U) { x = 0; y++; } const at = [x, y]; x += l + 1; return at; }); };
  const room = t => Math.max(14, ...t.split(" ").map(w => w.length)), TOP = 22, ROW = 36;
  // the number of a piece in the list of everything the model knows: a to z are 0 to 25, learned signs follow
  const idOf = (x, M) => x.length === 1 ? x.charCodeAt(0) - 97 : 26 + M.findIndex(m => m.join("") === x);

  function run({ text, k, t }, add) {
    const words = cut(text), neu = cut(t), M = [], letters = size(words), nl = size(neu); let pairs = null;
    const s = (o = {}) => ({ words, neu, M, pairs, pick: null, fresh: null, use: null, part: 1, show: false, old: false, done: false, was: letters, ...o });
    add([10, 11], s(), `These are your notes: ${n(letters, "letter")} in ${n(words.length, "word")}. Written letter by letter, that's slow. Let's find out which letters keep turning up side by side.`, `<code>words</code> starts as a list of single letters for each word: ${n(letters, "token")}. Pairs are only counted inside a word, never across a space.`);
    let j = 0, why = "", tied = false, nested = false;
    for (; j < k; j++) {
      const old = pairs, last = M[M.length - 1]; pairs = count(words); const top = best(pairs);
      if (!top || top[1] < 2) { why = top ? "once" : "none"; break; }
      const [a, b] = top[0].split("+"), tie = [...pairs].filter(x => x[1] === top[1]).length, others = [...pairs].filter(x => x[0] !== top[0]).sort((x, y) => y[1] - x[1]);
      let ask = null;
      if (j === 0 && others.length > 1 && others[0][1] < top[1]) { const O = [top[0], others[0][0], others[others.length - 1][0]].sort(); ask = { q: { e: "Which two letters stand side by side most often? Count them in the picture.", c: "Which pair has the highest count? Count it in the picture." }, opts: O.map(x => x.replace("+", " + ")), a: O.indexOf(top[0]), why: `${top[0].replace("+", " + ")} is there ${times(top[1])}. A sign for it saves the most writing.` }; }
      else if (j === 1 && old) {
        // a pair that lost a letter to the first merge: people expect it to come second
        const [x, y] = last, gone = [...old].filter(([p]) => p !== last.join("+") && (p.startsWith(y + "+") || p.endsWith("+" + x)) && (pairs.get(p) || 0) < old.get(p) && p !== x + "+" + y).sort((u, v) => v[1] - u[1])[0];
        if (gone) { const now = pairs.get(gone[0]) || 0, O = [...new Set([gone[1], now, gone[1] - now > 1 ? now + 1 : gone[1] + 1])].sort((u, v) => u - v), P = gone[0].replace("+", " + "); ask = { q: { e: `${P} stood side by side ${times(gone[1])} before. How often now?`, c: `The pair ${P} had ${gone[1]} before the merge. What is its count now?` }, opts: O.map(v => v === 0 ? "Never" : v === 1 ? "Once" : v === 2 ? "Twice" : v + " times"), a: O.indexOf(now), why: { e: `Some of those letters are now inside the sign "${x + y}". So every round has to count again.`, c: `Some of those letters are now inside the token ${q(x + y)}. So <code>train()</code> counts all pairs again in every round.` } }; }
      }
      add([13, 14, 15, 16, 17, 18], s({ pick: [a, b] }), `${j ? "Count again, with the signs in place. " : "You count all pairs of neighbours. "}<b>${a} + ${b}</b> is the most common: ${times(top[1])}.${tie > 1 ? ` ${tie === 2 ? "Another pair has" : tie - 1 + " others have"} just as many${tied ? ", but this one comes first." : ". In a tie, the one that comes first in the text wins."}` : ""}`,
        `<code>most_common(1)</code> gives <code>(${q(a)}, ${q(b)})</code> with a count of ${top[1]}.${tie > 1 ? ` ${tie} pairs have this count. The one that was counted first wins.` : ""}`, ask);
      if (tie > 1) tied = true;
      const before = size(words), did = merge(words, a, b), big = a.length + b.length > 2 && !nested; M.push([a, b]); if (big) nested = true;
      const loop = did ? [2, 3, 4, 5, 6, 7] : [2, 3, 4, 5];
      add([19, ...loop, 20], s({ fresh: a + b, old: true }), `From now on, "${a + b}" gets a sign of its own. ${did < top[1] ? `Some of the pairs overlap, so only ${did} of the ${top[1]} can be joined: ` : `You use it in ${did} places: `}${before} pieces are now <b>${before - did}</b>.${big ? " So a sign can be built from a smaller sign." : ""}`,
        `<code>merge()</code> replaces ${q(a)}, ${q(b)} by ${q(a + b)} everywhere${did < top[1] ? " (overlapping pairs only once)" : ""}, and the pair is added to <code>merges</code>. ${before} tokens become ${before - did}.`);
    }
    const now = size(words);
    const stop = why === "none" ? { e: j ? "Every word is a single piece now, so there are no neighbours left to join. " : "Every word is a single letter, so there are no neighbours to join. ", c: "<code>pairs</code> is empty: every word is one token, so the loop stops early. " } : why ? { e: j ? "No two neighbours turn up more than once now, so another sign wouldn't pay. " : "No two neighbours turn up more than once, so a sign wouldn't pay. ", c: "The highest count is 1, so the loop stops early. " } : { e: "", c: "" };
    add(why ? [13, 14, 15, 16, 17, 21] : [21], s({ old: !why, show: true }), `${stop.e}${M.length ? `You know ${n(M.length, "sign")}, and your notes went from ${letters} pieces to ${now}. Learning is over. Next come the new words.` : why ? "So you know no signs when the new words come." : "You learn no signs this time. Next come the new words."}`, `${stop.c}<code>train()</code> returns ${n(M.length, "merge")}; the text ${M.length ? `went from ${letters} tokens to ${now}` : `still has ${n(letters, "token")}`}. From here on, the merges stay fixed.`);
    // new text: the same merges, in the same order, and no counting
    let first = true, skipped = 0;
    const lines = []; lines.push(24);
    M.forEach(([a, b], i) => {
      const before = size(neu), W = neu.map(w => w.slice()), did = merge(neu, a, b); lines.push(25, 26, 2, 3, 4);
      if (!did) { skipped++; return; }
      lines.push(5, 6, 7);
      const ask = first ? { q: { e: "How do you cut the new text into pieces?", c: "How does encode() cut the new text?" }, opts: [{ e: "Count the pairs in the new text first", c: "It counts the pairs in the new text" }, { e: "Use the signs you know, in the order you learned them", c: "It applies the learned merges in order" }, { e: "Look for each whole word in the notes", c: "It looks up whole words from the training text" }], a: 1, why: { e: "The list of signs is finished. Everyone who has the same list cuts the same text in the same way.", c: "No counting: a tokenizer is trained once, then the same merge list is used for every text." } } : null;
      first = false;
      add(lines.splice(0), s({ part: 2, use: i, fresh: a + b, was: nl }), `Sign ${i + 1}, "${a + b}", fits ${did === 1 ? "in one place" : `in ${did} places`}: ${before} pieces are now ${before - did}.${skipped ? ` (${skipped === 1 ? "One sign before it" : skipped + " signs before it"} didn't fit anywhere.)` : ""}`, `<code>merges[${i}] = (${q(a)}, ${q(b)})</code> matches ${times(did)}: ${before} tokens become ${before - did}.${skipped ? ` ${skipped === 1 ? "One merge" : skipped + " merges"} before it matched nothing.` : ""}`, ask);
      skipped = 0;
    });
    // for the last step: a letter that is hidden inside a sign, and the more often the word has it the better
    const end = size(neu); let H = null;
    for (const w of neu) for (const v of w) if (v.length > 1) for (const l of v) { const word = w.join(""), c = [...word].filter(x => x === l).length; if (!H || c > H.c) H = { word, l, c, v, ids: w.map(x => idOf(x, M)) }; }
    add([...lines, 27], s({ part: 2, done: true, was: nl }), !H ? `${M.length ? "Not one of your signs fits" : "You know no signs"}, so all ${n(nl, "letter")} stay single. ${M.length ? "New words that look nothing like your notes take the most pieces. " : ""}A chatbot works with pieces, not words, so more pieces take more time and money.` : `Every piece has a number: a is 0, z is 25, and your signs follow from 26 on. A chatbot gets only the <b>numbers</b>. You see the letter ${H.l} ${times(H.c)} in "${H.word}". It gets ${H.ids.join(", ")}, and the number ${idOf(H.v, M)} doesn't show that there's ${/[aefhilmnorsx]/.test(H.l) ? "an" : "a"} ${H.l} inside.`,
      !H ? `No merge matched, so <code>encode</code> returns single letters: ${n(end, "token")} for ${n(nl, "letter")}. Rare words, and many other languages, need more tokens for the same reason.` : `<code>encode</code> returns ${n(end, "token")} for ${n(nl, "letter")}, and each token is swapped for its number in the vocabulary: a to z are 0 to 25, the merges follow. Counting the letter ${H.l} in "${H.word}" is hard for a model, because it reads ${H.ids.join(", ")}.`);
    return [M, neu];
  }
  PLAY({
    id: "llm.tokens",
    name: { e: "Shorthand: one sign for letters that go together", c: "Byte-pair encoding: how text becomes tokens" },
    story: { e: "You take notes and want to write less. Letters that often stand side by side get one sign. Later you use the signs for new words.", c: "A language model reads <b>tokens</b>, not letters. <code>train()</code> learns them from a text, and <code>encode()</code> cuts new text with them." },
    task: inp => learns(inp) ? { e: "Count which two letters stand side by side most often. At the end, press a sign to stop learning there.", c: "Count which pair is the most common. At the end, press a merge to stop training there." }
      : { e: "Count which two letters stand side by side most often. At the end, press a word in your notes to repeat it.", c: "Count which pair is the most common. At the end, press a word of the text to add it again." },
    press: inp => learns(inp) ? { e: "Press a word in your notes to write it once more. Press a sign to stop learning there.", c: "Press a word of the training text to add it once more. Press a merge to stop training there." }
      : { e: "Press a word in your notes to write it once more.", c: "Press a word of the training text to add it once more." },
    watch: { e: "The signs you learn: which of them are built from smaller signs?", c: "The <code>merges</code>: which of them are built from earlier merges?" },
    got: { e: "What often stands side by side gets one sign, and signs can join into bigger ones. So common parts of words need few pieces, and rare words need many. A chatbot gets only the numbers of the pieces, not the letters.", c: "<code>train()</code> joins the most common pair again and again, <code>encode()</code> repeats the same merges on new text. Common parts of words become few tokens, rare ones many. The model sees only token ids, no letters." },
    quiz: { q: { e: "You learn 10 more signs from the same notes. How many pieces does a new word need then?", c: "You train 10 more merges on the same text. How many tokens does a new text need then?" },
      opts: [{ e: "More, because there are more signs", c: "More, because there are more merges" }, "As many as before, or fewer", "Always fewer than before"], a: 1,
      why: { e: "Each further sign can only join pieces, never split them. But it helps only if it fits somewhere in the word. The price for fewer pieces is a longer list of signs.", c: "The first merges stay the same, and each further merge can only join tokens, never split them. It helps only where its pair turns up. The price for fewer tokens is a bigger vocabulary." } },
    start: START,
    inputs: [
      { k: "text", n: { e: "Your notes", c: "text" }, t: "text", max: 40 },
      { k: "t", n: { e: "New words", c: "new text" }, t: "text", max: 20 },
      { k: "k", n: { e: "Signs to learn", c: "k" }, t: "range", min: 0, max: 10 },
    ],
    fix(v) { for (const k of ["text", "t"]) v[k] = v[k].toLowerCase().replace(/\s+/g, " ").trim(); return v; },
    check: v => [v.text, v.t].some(x => /[^a-z ]/.test(x)) ? "Only the letters a to z and spaces here. Real tokenisers can take any symbol." : !v.text.trim() ? "Write at least one word in your notes." : !v.t.trim() ? "Write at least one new word." : v.text.length > 40 || v.t.length > 20 ? "That's too long for the picture: 40 letters for the notes, 20 for the new words." : "",
    tries: [
      { n: { e: "How many r's in strawberry?", c: "Letters of \"strawberry\"" }, inp: { text: "straw berry berry strawberry straw", k: 8, t: "strawberry" } },
      { n: { e: "Words from another language", c: "Text unlike the training text" }, inp: { text: START.text, k: 6, t: "ich bin da" } },
      { n: { e: "Everything only once", c: "No pair repeats" }, inp: { text: "quick brown fox", k: 5, t: "quick fox" } },
      { n: { e: "The same letter again and again", c: "Overlapping pairs" }, inp: { text: "aaaaa aaa", k: 3, t: "aaaa" } },
    ],
    random(r) { const W = ["the", "then", "there", "other", "mother", "that", "this", "new", "newer", "newest", "wide", "wider", "widest", "sing", "singing", "ring", "bring", "low", "lowest"], w = () => W[Math.floor(r() * W.length)]; let t = w(); while (t.length < 26) t += " " + w(); return { text: t.slice(0, 40).trim(), k: 2 + Math.floor(r() * 7), t: r() < .5 ? w() : w() + " " + w() }; },
    keep: true,
    hint: { e: "Press a word in your notes to write it once more. Press a sign to stop learning there.", c: "Press a word of the training text to add it once more. Press a merge to stop training there." },
    code: R`def merge(words, a, b):
    for w in words:
        i = 0
        while i < len(w) - 1:
            if w[i] == a and w[i + 1] == b:
                w[i:i + 2] = [a + b]
            i += 1

def train(text, k):
    words = [list(w) for w in text.split()]
    merges = []
    for _ in range(k):
        pairs = Counter()
        for w in words:
            pairs.update(zip(w, w[1:]))
        top = pairs.most_common(1)
        if not top or top[0][1] < 2: break
        a, b = top[0][0]
        merge(words, a, b)
        merges.append((a, b))
    return merges

def encode(text, merges):
    words = [list(w) for w in text.split()]
    for a, b in merges:
        merge(words, a, b)
    return words`,
    run,
    draw(s, { inp, code }) {
      const two = s.part === 2, U = room(inp.text), V = room(inp.t), z = (U + 1) / (V + 1), u = 346 / (U + 1), A = lay(s.words, U), B = lay(s.neu, V), last = L => L[L.length - 1][1] + 1, y2 = TOP + last(A) * ROW + 4, row2 = ROW + (s.done ? 15 : 0), y3 = y2 + TOP + last(B) * row2;
      // which pieces belong to the pair that was picked: left to right, as they will be joined
      const hits = new Map(); if (s.pick) s.words.forEach(w => { const H = new Set(); for (let i = 0; i + 1 < w.length; i++) if (w[i] === s.pick[0] && w[i + 1] === s.pick[1]) { H.add(i); H.add(i + 1); i++; } hits.set(w, H); });
      const mark = (w, i, v) => hits.get(w) && hits.get(w).has(i) ? "on" : v === s.fresh ? "ok" : v.length > 1 ? "seen" : "";
      // one box for each piece, as wide as its letters, so a word keeps its place while its pieces join
      const boxes = (W, L, id, y0, row, cls, z = 1) => W.flatMap((w, i) => { let p = 0; return w.flatMap((v, j) => {
        const x = L[i][0] + p, y = y0 + L[i][1] * row, k = id + i + "-" + p, c = cls(w, j, v), [l, r, m] = [x + .06, x + v.length - .06, x + v.length / 2].map(a => (a + .5) * z - .5); p += v.length;
        return [{ s: "poly", k: "b" + k, pts: [[l, y], [r, y], [r, y + 28], [l, y + 28]], cls: c, fill: { on: "var(--acline)", ok: "var(--okbg)" }[c] }, { s: "text", k: "t" + k, x: m, y: y + 14, v, cls: c === "dim" ? c : "" }, s.done && id === "n" ? { s: "text", k: "i" + k, x: m, y: y + 39, v: idOf(v, s.M) } : null]; }); });
      // a small title inside the picture: the text of a dot that isn't drawn. w is about its width (a phone draws it a bit narrower than a computer), so that it starts at the left
      const title = (k, y, pic, v, w) => [code ? null : { s: "pic", k: "p" + k + pic, pic, x: .06 + 9.5 / u, y: y + 10, r: 19 }, { s: "dot", k: "h" + k, x: .06 + ((code ? 0 : 24) + w / 2) / u, y: y + 19, r: .1, fill: "none", line: "none", v }];
      const P = s.pairs ? [...s.pairs].map((x, i) => [...x, i]).sort((a, b) => b[1] - a[1] || a[2] - b[2]).slice(0, 4) : [];
      const now = size(two ? s.neu : s.words), start = !s.pairs && !s.show && !two;   // nothing counted yet: leave out the empty boards
      return [
        { k: "w", t: "scene", x: [-.5, U + .5], y: [-6, y3], h: y3 + 20, down: true, tap: true, can: code ? "Press a word of the text to add it again" : "Press a word in your notes to repeat it", alt: code ? "The text and the new text, cut into tokens" : "Your notes and the new words, cut into pieces", shapes: [
          ...(code ? title("a", 0, "", "words", 32) : title("a", 0, "notebook", "Your notes", 54)), ...boxes(s.words, A, "w", TOP, ROW, two ? (w, i, v) => v.length > 1 ? "seen" : "" : mark),
          ...title("b", y2, s.done ? "robot" : "pencil", ...(s.done ? code ? ["encode: words, with token ids", 147] : ["A chatbot gets only the numbers", 163] : code ? two ? ["encode: words", 74] : ["new text, not cut yet", 102] : two ? ["The new words, in pieces", 126] : s.show ? ["The new words, not cut yet", 136] : ["New words, for later", 103])),
          ...boxes(s.neu, B, "n", y2 + TOP, row2, two ? (w, i, v) => v === s.fresh ? "ok" : v.length > 1 ? "seen" : "" : () => s.show ? "" : "dim", z)] },
        !start && { k: "m", t: "cells", cap: code ? "merges, in order" : "Signs you know, in order", can: code ? "Press a merge to stop training there" : "Press a sign to stop learning there", items: s.M.map(([a, b], i) => ({ v: a + b, sub: `${a}+${b}`, k: i, tap: "m" + i, lbl: `Stop learning after ${q(a + b)}`, cls: two ? (i === s.use ? "on" : "") : i === s.M.length - 1 && s.fresh ? "ok" : "" })), empty: code ? "[]" : two ? "none" : "none yet" },
        { k: "v", t: "vars", more: true, items: [[code ? "tokens" : "Pieces", now === s.was ? now : `${s.was} → ${now}`, "on"], [code ? "len(merges)" : "Signs", s.M.length]] },
        !two && !start && !(s.show && s.old) && { k: "p", t: "cells", more: true, cap: s.old ? (code ? "pairs, as counted before that merge" : "As counted before the newest sign") : code ? "pairs, highest count first" : "Side by side most often", items: P.map(([p, c]) => ({ k: p, v: p.replace("+", " + "), sub: code ? c : times(c), cls: s.pick && p === s.pick.join("+") ? "on" : s.old ? "dim" : "" })), empty: s.pairs ? (code ? "Counter()" : "no neighbours left") : "not counted yet" },
      ];
    },
    tap(k, s, inp, xy) {
      if (k[0] === "m") { inp.k = +k.slice(1) + 1; return { inp }; }
      if (!xy) return null;
      const W = cut(inp.text), i = lay(W, room(inp.text)).findIndex(([x, y], j) => y === Math.floor((xy[1] - TOP + 4) / ROW) && xy[0] > x - .3 && xy[0] < x + W[j].length + .3); if (i < 0) return null;
      inp.text = inp.text.trim() + " " + W[i].join(""); return { inp };
    },
    goals: [
      { n: { e: "Write notes from which the very first sign is \"th\"", c: "Choose a text for which merges[0] is ('t', 'h')" }, ok: x => x.s.M.length > 0 && x.s.M[0].join("") === "th", by: { inp: { text: "this path with the other", k: 3, t: "that thing" } } },
      { n: { e: "Get the new word \"banana\" into one or two pieces, with 4 signs at most", c: "Make encode(\"banana\") return 2 tokens or fewer, with k ≤ 4" }, ok: x => x.end && x.inp.t === "banana" && x.inp.k <= 4 && x.result[1][0].length <= 2, by: { inp: { text: "banana banana", k: 3, t: "banana" } } },
      { n: { e: "Know 5 signs or more, and find a new word of at least 6 letters that none of them helps with", c: "With 5 merges or more, find a word of 6+ letters that stays in single letters" }, ok: x => x.end && x.result[0].length >= 5 && x.result[1].some(w => w.length >= 6 && w.every(v => v.length === 1)) && x.result[1].flat().every(v => v.length === 1), by: { inp: { text: START.text, k: 6, t: "pyjamas" } } },
    ],
    think: ["When something repeats, <b>give it a short name</b> and use the name. Then look again: the names repeat too.", "Greedy steps can be enough: always take the pair that helps most now, then count again.", "Before you ask why a model gets something wrong, ask <b>what it really sees</b>. Here it's numbers for pieces, not letters.", "Keep learning and using apart: the list is made once, then used unchanged for every text."],
    life: ["In shorthand, common words and sounds get one quick stroke, so that the writer can keep up with speech.", "Morse code gives the shortest signal, a single dot, to E, the most common letter in English.", "Services that run language models usually count tokens for the price and for the longest text allowed."],
    map: [["Your notes", "The training <code>text</code>"], ["How often two pieces stand side by side", "The counter <code>pairs</code>"], ["A new sign", "A merge, such as <code>('l', 'o')</code>"], ["All signs, in the order you learned them", "The list <code>merges</code>"], ["Writing new words with the signs you know", "<code>encode(text, merges)</code>"], ["One piece", "A token"]],
    limit: "Real tokenisers learn from a huge amount of text and stop after tens of thousands of merges, or even more. Many start from bytes instead of letters, so any language or symbol works, and they make the space part of a token, often at the start of a word. Here a space only separates words.",
    pre: "from collections import Counter",
    py: ({ text, k, t }) => `merges = train(${JSON.stringify(text)}, ${k})\nRESULT = [merges, encode(${JSON.stringify(t)}, merges)]`,
  });
})();
// ==== llm.structured ====
// Constrained decoding: chatty Sam fills in a form. Keys that don't fit stay dark, so the shape is always right, but a box without an honest key gets a made-up answer.
(() => {
  const END = "<end>", HELLO = "Sure! Here it is:\n", BYE = "\nHope that helps!";
  const F = ["size", "colour", "chip"], FIXED = ['{"size": ', ', "colour": ', ', "chip": ', "}"], NAME = { size: "Size", colour: "Colour", chip: "Chip" };
  const VALUES = { size: ['"small"', '"big"'], colour: ['"black"', '"brown"', '"white"'], chip: ["true", "false"] };
  // how much the model likes an answer that the note doesn't give: invented numbers, the same ones as in pre
  const GUESS = [{ '"big"': 3, '"small"': 2 }, { '"brown"': 4, '"black"': 2, '"white"': 1 }, { false: 3, true: 2 }];
  const hi = inp => inp.note.includes("hi"), isForm = inp => inp.page === "form";
  const noteOf = inp => `${hi(inp) ? "Hi! Can you help? I found" : "Found:"} a ${inp.note.includes("size") ? "big " : ""}${inp.colour} dog by the lake.${inp.note.includes("chip") ? " The vet found a chip." : ""}`;
  const saidOf = inp => ({ size: inp.note.includes("size") ? '"big"' : "", colour: `"${inp.colour}"`, chip: inp.note.includes("chip") ? "true" : "" });
  // the toy model: a score for each token that could come next
  const model = (inp, out) => {
    const i = out.filter(t => t !== HELLO).length, k = Math.floor(i / 2);
    if (!out.length) return hi(inp) ? { [HELLO]: 9, [FIXED[0]]: 5 } : { [FIXED[0]]: 8, [HELLO]: 2 };
    if (i === 7) return hi(inp) ? { [BYE]: 9, [END]: 5 } : { [END]: 8, [BYE]: 2 };
    if (i === 8) return { [END]: 9 };
    if (i % 2 === 0) return { [FIXED[k]]: 9 };
    const said = saidOf(inp)[F[k]]; return Object.assign({ null: 6 }, GUESS[k], said ? { [said]: 9 } : {});
  };
  const grammar = open => [...F.flatMap((f, k) => [[FIXED[k]], VALUES[f].concat(open.includes(f) ? ["null"] : [])]), ["}"], [END]];
  // each answer, held against the note: in it, left open, made up, or not what it says
  const judge = (inp, data) => Object.fromEntries(F.map(f => { const said = saidOf(inp)[f], got = JSON.stringify(data[f]); return [f, got === "null" ? "open" : got === said ? "ok" : said ? "wrong" : "made"]; }));
  const WORD = { [HELLO]: "Hi there!", [BYE]: "Hope that helps!", [END]: "Send", null: "?", true: "yes", false: "no" };
  const word = t => WORD[t] || (FIXED.includes(t) ? "box " + NAME[F[FIXED.indexOf(t)]] : t.replace(/"/g, ""));
  const esc = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"), co = t => `<code>${esc(t)}</code>`, show = t => t.replace(/\n/g, "\\n");
  const src = inp => {
    const n = f => inp.open.includes(f) ? ", None" : "";
    return R`SCHEMA = {
    "size": ["small", "big"${n("size")}],
    "colour": ["black", "brown", "white"${n("colour")}],
    "chip": [True, False${n("chip")}],
}

def grammar(schema):           # what may come, token by token
    rules, start = [], "{"
    for field, values in schema.items():
        rules.append([f'{start}"{field}": '])
        rules.append([json.dumps(v) for v in values])
        start = ", "
    return rules + [["}"], [END]]

def write(note, rules=None):
    out = []
    while END not in out:
        scores = model(note, out)  # one for each next token
        if rules:
            for token in scores:
                if token not in rules[len(out)]:
                    scores[token] = float("-inf")  # masked
        out.append(max(scores, key=scores.get))
    return "".join(out[:-1])

def extract(note):
    ${isForm(inp) ? "reply = write(note, grammar(SCHEMA))" : "reply = write(note)        # no rules, no mask"}
    try:
        return json.loads(reply)
    except json.JSONDecodeError:
        return "not JSON"`;
  };
  const linesOf = inp => { const S = src(inp).split("\n"), n = t => S.findIndex(l => l.includes(t)) + 1; return { call: n("reply = write("), init: n("out = []"), loop: n("while END"), score: n("scores = model"), rules: n("if rules:"), each: n("for token in"), test: n("if token not in"), mask: n('float("-inf")'), take: n("out.append(max"), join: n('return "".join'), tr: n("    try:"), load: n("return json.loads"), exc: n("except json"), no: n('return "not JSON"') }; };
  const CHIP = "a tiny tag under a dog's skin, with a number that leads to the owner";

  // what is said about each answer. [what was wanted and could be taken] or [wanted but dark, what is taken instead]
  function tell(f, inp) {
    const form = isForm(inp), said = saidOf(inp)[f], open = inp.open.includes(f), C = co(f), best = VALUES[f].map(v => [v, GUESS[F.indexOf(f)][v]]).sort((a, b) => b[1] - a[1])[0][0];
    if (f === "size") return said ? [form ? ["Your note says the dog is big, so that's what Sam wants. This box has a key for it, and he presses it.", `The note says big, so ${co('"big"')} has the highest score. ${co("rules[1]")} allows it, so the mask doesn't get in the way.`]
        : ["Your note says the dog is big, so he writes \"big\".", `The note says big, so ${co('"big"')} has the highest score and wins.`]]
      : !form ? [["Your note never says how big the dog is, so he writes a \"?\". Nothing stops him from being honest.", `The note gives no size, so ${co("null")} has the highest score. Nothing is masked, so it wins.`]]
      : open ? [["Your note never says how big the dog is. So Sam wants the \"?\" key, and this box has one. Now everybody can see the gap.", `The note gives no size, so ${co("null")} has the highest score. The schema allows it here, so the gap stays visible.`]]
      : [["Your note never says how big the dog is. So Sam wants the \"?\" key most. But this box has none, so it's dark.", `The note gives no size, so ${co("null")} has the highest score. But ${co("None")} isn't in the schema for ${C}, so ${co("null")} is masked.`],
         ["So he presses \"big\", the best key that's lit. He has never seen the dog, and the form doesn't show that he guessed.", `${co("max")} takes the best score that's left: ${co(best)}. Nothing in the reply shows that it was a guess.`]];
    if (f === "colour") return inp.colour === "brown" ? [form ? ["The form moves on to Colour. Your note says brown, and there's a key for that.", `The only token allowed next is ${co(', "colour":')}. After it, ${co('"brown"')} wins, because the note says so.`]
        : ["Next is the colour. Your note says brown, so he writes \"brown\".", `The note says brown, so ${co('"brown"')} has the highest score and wins.`]]
      : !form ? [["Next is the colour. Your note says golden, so he writes \"golden\". On a blank page he can use any word he likes.", `The note says golden, so ${co('"golden"')} wins. Nobody told the model which colours the program knows.`]]
      : open ? [["Next is Colour. Your note says golden, but there's no key for that. The best key that's lit is \"?\", so nothing false goes in.", `${co('"golden"')} isn't in the schema, so it's masked. The best token that's left is ${co("null")}, so nothing false is written.`]]
      : [["Next is Colour, and Sam wants \"golden\", as in your note. But this box only has black, brown and white. So \"golden\" is dark, and \"?\" is dark too.", `The note says golden, but the schema only has black, brown and white. ${co('"golden"')} is masked, and so is ${co("null")}.`],
         ["He presses \"brown\", the best key that's lit. It's close, and it's wrong: somebody who misses a golden dog will skip this form.", `${co(best)} is the best score that's left. It fits the schema and it's false: the fact was in the note, but the schema has no place for it.`]];
    const ask = `${form ? "The last box asks for a chip" : "Last comes the chip"}: ${CHIP}.`;
    return said ? [[`${ask} The vet found one, so ${form ? "Sam presses" : "he writes"} "yes".`, `The note says that the vet found a chip, so ${co("true")} has the highest score${form ? `, and ${co("rules[5]")} allows it` : ""}.`]]
      : !form ? [[`${ask} Your note says nothing about one, so he writes a "?". On a blank page he can be honest.`, `The note says nothing about a chip, so ${co("null")} has the highest score. Nothing is masked, so it wins.`]]
      : open ? [[`${ask} Your note says nothing about one, so Sam presses "?". Now the shelter knows that somebody has to look.`, `The note says nothing about a chip, so ${co("null")} has the highest score, and the schema allows it. Whoever reads this knows that the question is still open.`]]
      : [[`${ask} Your note says nothing about one. So Sam wants the "?" key, but here it's dark.`, `The note says nothing about a chip, so ${co("null")} has the highest score. But ${C} may only be true or false, so ${co("null")} is masked.`],
         ["He presses \"no\", the best key that's lit. The form only takes yes or no, and it has no key for \"nobody has looked\".", `${co(best)} is the best score that's left, so it's written. The model had no way to say that it doesn't know.`]];
  }

  PLAY({
    id: "llm.structured",
    name: { e: "The form wants yes or no. What if nobody knows?", c: "Constrained decoding: a mask before every token" },
    story: inp => isForm(inp) ? { e: "You found a dog. Chatty Sam fills in the animal shelter's form from your note. Keys that don't fit the next box stay dark.", c: "A model turns a note into JSON. Before each token, a mask blocks everything that would break the schema." }
      : { e: "You found a dog. Chatty Sam writes to the animal shelter for you, this time on a blank page. No key is dark.", c: "A model turns a note into JSON. This time nothing is masked: the prompt only asks for JSON." },
    task: inp => isForm(inp) ? { e: "See if a box gets a made-up answer. Then press it to add a \"?\" key: \"nobody knows\".", c: "See if a value is invented. Then press a field to allow null there, and compare." }
      : { e: "See what Sam writes on a blank page. Then open Change it, and make the computer understand him.", c: "See what comes out without a mask. Then open Change it, and get a reply that can be parsed." },
    press: inp => isForm(inp) ? { e: "Press a box of the form to give it a \"?\" key: \"nobody knows\". Press it again to take the key away.", c: "Press a field to allow null for it in the schema. Press it again to forbid null." }
      : { e: "A blank page has no boxes to press. Open Change it to give Sam the form again: there you can press them.", c: "Without rules, there's nothing to press. Open Change it and choose grammar(SCHEMA), then press a field." },
    watch: inp => isForm(inp) ? { e: "Which keys are dark each time, and what Sam presses when his favourite is one of them.", c: "Which tokens are masked each time, and what wins when the favourite is one of them." }
      : { e: "What Sam writes when no key is dark, and what the shelter's computer makes of it.", c: "What the model writes when nothing is masked, and what json.loads makes of it." },
    got: inp => isForm(inp) ? { e: "Dark keys can't be pressed, so the form always has the right shape. But where the honest answer has no key, the next best one gets pressed, and nobody can tell. A \"?\" key keeps such a gap visible.", c: "Masked tokens can't win, so the reply always fits the schema. But where <code>null</code> isn't allowed, some value must be written, even if the note gives none. Allowing <code>null</code> keeps such a gap visible." }
      : { e: "With no dark keys, Sam can write a \"?\" whenever he doesn't know. But nothing protects the shape: one friendly sentence too many, and the computer can't read it.", c: "Without a mask, the highest score always wins, and that can be <code>null</code>. But nothing protects the shape: one greeting around the JSON, and <code>json.loads</code> fails." },
    quiz: { q: { e: "A form on a screen asks \"Any allergies?\". You can only send it with yes or no. You don't know. What will the doctor read?", c: "A mask enforces the schema: \"allergic\" is true or false. The patient's letter doesn't mention allergies. What comes back?" },
      opts: [{ e: "Nothing at all about allergies", c: "null, because the letter says nothing" }, { e: "Yes or no, and it may be wrong", c: "true or false, and it may be invented" }, { e: "That you aren't sure about it", c: "An error, because the value is missing" }], a: 1,
      why: { e: "The form takes nothing else, so one of the two gets pressed. A third key, \"don't know\", would tell the doctor the truth.", c: "The mask only lets true and false through, so one of them is written. Allow null, and the gap stays visible." } },
    start: { page: "form", note: ["hi", "size"], colour: "brown", open: [] },
    inputs: [
      { k: "note", n: { e: "Your note has", c: "The note has" }, t: "many", opts: [["hi", { e: "a friendly hello", c: "a greeting" }], ["size", { e: "the size", c: "the size" }], ["chip", { e: "what the vet found", c: "the chip" }]] },
      { k: "colour", n: { e: "The dog is", c: "Colour in the note" }, t: "pick", opts: [["brown", "brown"], ["golden", "golden"]] },
      { k: "page", n: { e: "Sam gets", c: "rules" }, t: "pick", opts: [["form", { e: "the form", c: "grammar(SCHEMA)" }], ["blank", { e: "a blank page", c: "None" }]] },
    ],
    tries: [
      { n: { e: "A blank page", c: "No mask" }, inp: { page: "blank", note: ["hi", "size"], colour: "brown", open: [] } },
      { n: { e: "The dog is golden", c: "A colour the schema doesn't have" }, inp: { page: "form", note: ["hi", "size"], colour: "golden", open: ["chip"] } },
      { n: { e: "The vet found a chip", c: "All facts are in the note" }, inp: { page: "form", note: ["hi", "size", "chip"], colour: "brown", open: [] } },
    ],
    random: r => ({ page: r() < .8 ? "form" : "blank", note: ["hi", "size", "chip"].filter((_, i) => r() < [.7, .6, .35][i]), colour: r() < .5 ? "brown" : "golden", open: F.filter(() => r() < .35) }),
    hint: { e: "Change what your note says, or give Sam a blank page. Press a box of the form to add or remove its \"?\" key.", c: "Change the note, or run <code>write</code> without rules. Press a field to allow <code>null</code> for it, or to forbid it." },
    code: src,
    run(inp, add) {
      const form = isForm(inp), rules = form ? grammar(inp.open) : null, L = linesOf(inp), out = [], s = { out, bars: [], pick: "", at: -1, phase: "fill", data: null };
      const look = () => { s.pick = ""; s.bars = Object.entries(model(inp, out)).sort((a, b) => b[1] - a[1]).map(([t, v]) => [t, v, form && !rules[out.length].includes(t)]); return s.bars[0][2]; };
      const take = () => { s.pick = s.bars.find(b => !b[2])[0]; out.push(s.pick); };
      const want = [L.loop, L.score], mask = () => form ? [L.rules, L.each, L.test, ...(s.bars.some(b => b[2]) ? [L.mask] : [])] : [L.rules];
      look(); const first = s.bars; s.bars = first.map(([t, v]) => [t, v, false]);
      add([L.call, L.init, ...want], s, form ? `All Sam knows about the dog is your note. The row under the form shows which key he'd like to press next, his favourite first.${hi(inp) ? " Right now, he'd love to say hello." : ""}` : "This time there are no boxes and no dark keys. Sam has only been told what the shelter wants to know: the size, the colour, and if there's a chip.",
        form ? `The model writes one token at a time. ${co("model(note, out)")} gives a score to each token that could come next, and the highest score would win.` : `${co("write(note)")} gets no rules. The JSON is only asked for in the prompt, so nothing is masked and the highest score always wins.`);
      s.bars = first; let L2 = mask(), quizzed = false; take();
      add([...L2, L.take], s, ...(form ? hi(inp) ? ["The shelter's computer wants a form, not a chat, so \"Hi there!\" is dark. However much Sam wants it, he can't press it. The best key that's lit is the box Size.", `${co("rules[0]")} allows only ${co(FIXED[0])}. The greeting gets the score ${co("-inf")} before ${co("max")} looks, so it can't win, however high it was.`]
        : ["Your note has no hello, so Sam doesn't feel like chatting either. He goes straight to the box Size, and that key is lit.", `After a note without a greeting, ${co(FIXED[0])} has the highest score anyway. The greeting is masked here too, but it wouldn't have won.`]
        : hi(inp) ? ["No key is dark, so Sam gets his favourite: \"Hi there! Here it is:\". To a person, that's a friendly start.", `Nothing is masked, so the highest score wins, and that's the greeting. It's in ${co("out")} now, so it will be a part of the reply.`]
        : ["Your note has no hello, so Sam doesn't chat either. He starts with the size, although nothing on the page tells him to.", `After a note without a greeting, ${co(FIXED[0])} has the highest score, so the reply starts like JSON. Nothing forced it to.`]),
        form && hi(inp) ? { q: { e: "Sam's favourite is \"Hi there!\". But the form begins with the box Size. What happens?", c: "The model's favourite is the greeting. But the schema starts with {\"size\": . What gets written?" },
          opts: [{ e: "He writes it, and it gets cut out later", c: "The greeting, but a repair step cuts it out" }, { e: "He writes it, and then has to start again", c: "The greeting, and then everything once more" }, { e: "That key is dark, so he takes another one", c: "The next best token: the greeting is masked" }], a: 2,
          why: { e: "The keys go dark before he presses, not after. So nothing has to be cut out or done again.", c: "The mask works before the choice. The greeting never gets into the reply, so there's nothing to repair." } } : null);
      F.forEach((f, k) => {
        const before = []; if (hi(inp) && !form && !k || k) { look(); before.push(...want, ...mask(), L.take); take(); }
        const dark = look(), T = tell(f, inp), M = mask(); s.at = k;
        if (!dark) { take(); return add([...before, ...want, ...M, L.take], s, ...T[0]); }
        if (T.length < 2) { take(); return add([...before, ...want, ...M, L.take], s, ...T[0]); }
        add([...before, ...want, ...M], s, ...T[0]);
        const w = s.bars.find(b => !b[2])[0], Q = quizzed ? null : { q: { e: `Sam's favourite is dark. What goes into the box ${NAME[f]} now?`, c: `The highest score is masked. What does write() put into ${f}?` },
          opts: [{ e: `"${word(w)}", the best key that's lit`, c: `${w}, the best score that's left` }, { e: "Nothing: he leaves the box empty", c: "Nothing: the field isn't in the reply" }, { e: "Nothing: the form stops and asks you", c: "Nothing: it stops and raises an error" }], a: 0,
          why: { e: "The form only moves on when a lit key is pressed. So the box gets an answer, even if the right one has no key.", c: "The loop always takes the best token that's allowed. The mask knows what fits, not what's true." } };
        quizzed = true; take(); add([L.take], s, ...T[1], Q);
      });
      look(); const closing = [...want, ...mask(), L.take]; take(); s.at = -1; look(); closing.push(...want, ...mask(), L.take); take();
      if (!form && hi(inp)) { const b = s.bars, p = s.pick; look(); closing.push(...want, ...mask(), L.take); take(); s.bars = b; s.pick = p; }
      add(closing, s, ...(form ? hi(inp) ? ["Sam would love to add \"Hope that helps!\". But after the last box only \"Send\" is lit, so nothing can follow the form.", `After ${co("}")} the rules only allow ${co(END)}. The goodbye is masked, so nothing can follow the JSON.`]
        : ["He has nothing to add and presses \"Send\". After the last box, it's the only key that's lit.", `After ${co("}")} the rules only allow ${co(END)}, and that's what the model wants too.`]
        : hi(inp) ? ["At the end he adds \"Hope that helps!\", because he likes to, and nothing stops him.", `${co("Hope that helps!")} has the highest score, so it's added behind the JSON. Then comes ${co(END)}.`]
        : ["He has nothing to add, so he stops after the last answer.", `${co(END)} has the highest score, so the reply stops right after ${co("}")}.`]));
      const reply = out.slice(0, -1).join(""); let data = "not JSON"; try { data = JSON.parse(reply); } catch (e) { /* the greeting is in the way */ }
      const ok = data !== "not JSON"; s.phase = "read"; s.data = data; s.bars = []; s.pick = "";
      add(ok ? [L.join, L.tr, L.load] : [L.join, L.tr, L.load, L.exc, L.no], s, ...(form ? ["The shelter's computer reads the form without any trouble. That's what the dark keys are for: no other kind of page can come out.", `${co("json.loads")} works. That isn't luck: with this mask, the model can only write JSON that fits the schema.`]
        : !ok ? ["The computer looks for the size first, and it finds \"Hi there!\". So it gives up, and the dog doesn't get onto the list.", `${co("json.loads")} fails at the first character: the reply starts with "Sure!" and not with ${co("{")}.`]
        : inp.colour === "golden" ? ["The page happens to look like a form, so the computer can read it. But \"golden\" isn't one of the colours it knows.", `${co("json.loads")} works, because the reply happens to be nothing but JSON. But ${co('"golden"')} isn't in the schema, and nobody has checked that.`]
        : ["This time the page happens to look just like a form, so the computer can read it.", `${co("json.loads")} works this time, because the reply happens to be nothing but JSON.`]),
        !form && !ok ? { q: { e: "Every word on the page is true. Can the shelter's computer use it?", c: "Every value in the reply is right. What does json.loads(reply) do?" }, opts: [{ e: "Yes, because all the facts are there", c: "It skips the greeting and finds the JSON" }, { e: "No, it trips over the first words", c: "It fails, because a greeting isn't JSON" }], a: 1,
          why: { e: "A person finds the facts between the friendly words. A program looks for them in one exact place.", c: "json.loads reads the whole text. Any word before { or after } is an error." } } : null);
      const J = ok ? judge(inp, data) : judge(inp, JSON.parse(reply.slice(reply.indexOf("{"), reply.indexOf("}") + 1))), bad = F.filter(f => J[f] === "made" || J[f] === "wrong"), gaps = F.some(f => J[f] === "open"), v = f => `${NAME[f]}`;
      s.phase = "check"; s.judge = J;
      add(null, s, ...(form ? bad.length === 3 ? ["Compare it with your note: not one of the three answers is in there! The computer didn't mind, because every key fits its box. Press a box to give it a \"?\" key.", `Compare it with the note: not one of the three values is in it, and the reply still fits the schema perfectly. Press a field to allow ${co("null")}.`]
        : bad.length === 2 ? [`Compare it with your note: ${v(bad[0])} and ${v(bad[1])} don't match it. The shape is perfect, and two of three boxes are wrong or made up. Press a box to give it a "?" key.`, `Compare it with the note: ${co(bad[0])} and ${co(bad[1])} don't match it. The JSON is valid, and two of three values are wrong or invented. Press a field to allow ${co("null")}.`]
        : bad[0] === "chip" ? ["Compare it with your note: nobody said \"no chip\". Now nobody at the shelter will look for one, and the owner is never called. Press the box Chip to give it a \"?\" key.", `Compare it with the note: ${co("false")} is invented. A program that believes it will never look for the chip. Press the field ${co("chip")} to allow ${co("null")}.`]
        : bad[0] === "colour" ? ["Compare it with your note: you wrote golden, the form says brown. The owner may never find their dog. Press the box Colour to give it a \"?\" key.", `Compare it with the note: there it's golden, in the reply it's ${co('"brown"')}. That fits the schema, and it's false. Press the field ${co("colour")} to allow ${co("null")}.`]
        : bad[0] === "size" ? ["Compare it with your note: nobody said how big the dog is. The form looks as sure about it as about the rest. Press the box Size to give it a \"?\" key.", `Compare it with the note: it gives no size. ${co('"big"')} is invented, and nothing in the reply shows it. Press the field ${co("size")} to allow ${co("null")}.`]
        : inp.colour === "golden" ? ["Compare it with your note: nothing false is in the form. \"Golden\" got lost, but the \"?\" says openly that something is missing. A key for \"another colour\" would be better still.", `Compare it with the note: no value is false. ${co('"golden"')} got lost, but ${co("null")} says openly that something is missing. A value like ${co('"other"')} in the schema would be better still.`]
        : J.chip === "open" ? ["Compare it with your note: nothing is made up. The form says openly that nobody has looked for a chip, so now somebody at the shelter can. That's worth more than a wrong \"no\".", `Compare it with the note: nothing is invented. ${co("null")} says openly that nobody knows about a chip, so the program can ask for a scan. That's worth more than a wrong ${co("false")}.`]
        : gaps ? ["Compare it with your note: every answer is in there, or it's an honest \"?\". The dark keys took care of the shape, and the \"?\" key lets Sam be honest.", `Compare it with the note: every value is in there, or it's ${co("null")}. The mask took care of the shape, and the allowed ${co("null")} lets the model be honest.`]
        : ["Compare it with your note: all three answers are in there, so the form is right. The dark keys only took care of the shape. The facts came from you.", "Compare it with the note: all three values are in it. The mask didn't make them true, it only made them fit."]
        : !ok ? ["Compare it with your note: not one word is false. But the computer can't use it. You want both: dark keys for the shape, and a \"?\" key for the gaps.", `Compare it with the note: no value is false. But your program never gets them. You want both: a mask for the shape, and ${co("null")} for the gaps.`]
        : inp.colour === "golden" ? ["Compare it with your note: not one word is false. But the computer can't do much with \"golden\": nobody told Sam which words it knows.", `Compare it with the note: no value is false. But ${co('"golden"')} may crash the program later. Parsing isn't validating: check the values against the schema too.`]
        : ["Compare it with your note: not one word is false, and the computer can read it. That's why a blank page is tempting. But one friendly hello, and it goes wrong.", "Compare it with the note: no value is false, and it could be parsed. That's why \"please reply in JSON\" is tempting: it often works. One greeting breaks it."]),
        form ? { q: { e: "The computer had no trouble with the form. What do you know now?", c: "The reply could be parsed, and it fits the schema. What do you know now?" }, opts: [{ e: "That every answer is true", c: "The values are right" }, { e: "That the shape is right, no more", c: "The shape is right, no more" }, { e: "That Sam was sure of every answer", c: "The model was sure of every value" }], a: 1,
          why: { e: "The computer only checks that each box has a word it knows. It has never seen your note, or the dog.", c: "A schema describes the shape. Neither the mask nor json.loads compares a value with the note." } }
        : { q: { e: ok ? "It worked this time. Can you count on it?" : "What would have kept the hello out for certain?", c: ok ? "It worked this time. Can you count on it?" : "What would have kept the greeting out for certain?" }, opts: ok ? [{ e: "Yes, Sam knows how it's done now", c: "Yes, the prompt is good enough" }, { e: "No, a friendly note may change it", c: "No, another note may change it" }] : [{ e: "Making that key dark", c: "Masking it" }, { e: "Telling him: \"Write ONLY the facts!\"", c: "A stricter prompt: \"ONLY JSON!\"" }], a: ok ? 1 : 0,
          why: { e: "A request makes a hello less likely. A dark key makes it impossible.", c: "A prompt makes a greeting less likely. A mask makes it impossible." } });
      return [reply, data];
    },
    draw(s, { inp, code: C }) {
      const form = isForm(inp), note = noteOf(inp), wrote = t => s.out.includes(t), check = s.phase === "check", CL = { ok: "ok", open: "seen", made: "bad", wrong: "bad" };
      const L = [{ k: "note", pic: "paper", v: C ? `note: "${note}"` : `Your note: "${note}"` }];
      if (wrote(HELLO)) L.push({ k: "hi", v: C ? show(HELLO) : "Hi there! Here it is:", cls: s.pick === HELLO ? "on" : s.phase === "read" ? "bad" : "" });
      F.forEach((f, k) => {
        const i = s.out.indexOf(FIXED[k]), val = i < 0 ? undefined : s.out[i + 1], keys = VALUES[f].concat(inp.open.includes(f) ? ["null"] : []); if (!form && i < 0) return;
        L.push({ k: f, pic: C ? undefined : ["ruler", "brush", "chip"][k], v: C ? `${k ? " " : "{"}"${f}": ${val === undefined ? "…" : val}${wrote(FIXED[k + 1]) ? k < 2 ? "," : "}" : ""}` : `${NAME[f]}: ${val === undefined ? "…" : word(val)}`, sub: !form ? undefined : C ? inp.open.includes(f) ? "null allowed" : "null forbidden" : keys.map(word).join(", "),
          cls: check ? CL[s.judge[f]] : s.at === k ? "on" : val !== undefined ? "seen" : i >= 0 ? "on" : "", ...(form ? { tap: f, lbl: C ? `${f}: ${inp.open.includes(f) ? "forbid" : "allow"} null` : `${NAME[f]}: ${inp.open.includes(f) ? "take the \"?\" key away" : "add a \"?\" key"}` } : {}) });
      });
      if (wrote(BYE)) L.push({ k: "bye", v: C ? show(BYE) : "Hope that helps!", cls: s.pick === BYE ? "on" : "" });
      const SAY = { ok: C ? "in the note" : "in your note", open: "left open", made: C ? "invented" : "made up", wrong: C ? "not what the note says" : "not what your note says" }, ok = s.data !== "not JSON", py = x => x === null ? "None" : x === true ? "True" : x === false ? "False" : `'${x}'`;
      return [
        { t: "lines", k: "form", prose: !C, can: C ? "Press a field to allow or forbid null" : "Press a box to give it a \"?\" key", cap: form ? C ? "The reply so far" : "The form, and the keys of each box" : C ? "The reply so far" : "The page", items: L },
        s.phase === "fill" ? { t: "cells", k: "want", cap: C ? "scores for the next token (invented numbers)" : form ? "The next keys, Sam's favourite first" : "What Sam could write next, his favourite first", items: s.bars.map(([t, v, m]) => ({ k: t, v: C ? show(t) : form ? word(t) : word(t).replace(/^box (.)/, (_, x) => "the " + x.toLowerCase()), sub: C ? m ? "-inf" : v : t === s.pick ? form ? "pressed" : t === END ? "done" : "written" : !form || !s.pick && !s.out.length ? undefined : m ? "dark" : "lit", cls: t === s.pick ? "on" : m ? "dim" : "" })) }
          : s.phase === "read" ? { t: "chat", k: "pc", cap: C ? "What extract(note) returns" : "The shelter's computer", items: [{ k: "a", pic: C ? "terminal" : "desktop", v: !ok ? C ? "\"not JSON\"" : "I can't read this." : C ? `{${F.map(f => `'${f}': ${py(s.data[f])}`).join(", ")}}` : `I can read this. ${F.map((f, k) => `${k ? f : NAME[f]}: ${word(JSON.stringify(s.data[f]))}`).join(", ")}`, cls: ok ? "ok" : "bad" }] }
          : { t: "vars", k: "sum", items: [[C ? "json.loads" : "The computer", ok ? C ? "works" : "can read it" : C ? "fails" : "can't read it", ok ? "ok" : "bad"], ...F.map(f => [C ? f : NAME[f], SAY[s.judge[f]], { ok: "ok", open: "", made: "bad", wrong: "bad" }[s.judge[f]]])] },
        { t: "cells", k: "out", more: true, cap: C ? "out, token by token" : "Everything Sam has pressed so far", items: s.out.map((t, i) => ({ k: i, v: C ? show(t) : t === "}" ? "done" : form ? word(t) : word(t).replace(/^box (.)/, (_, x) => "the " + x.toLowerCase()) })), empty: C ? "[]" : "nothing yet" },
      ];
    },
    tap(k, s, inp) { inp.open = F.filter(f => f === k ? !inp.open.includes(f) : inp.open.includes(f)); return { inp }; },
    goals: [
      { n: { e: "Get a form that the computer reads happily, with all three boxes wrong or made up", c: "Get a reply that fits the schema, with all three values wrong or invented" }, ok: x => x.end && isForm(x.inp) && Object.values(x.s.judge).every(j => j === "made" || j === "wrong"), by: { inp: { page: "form", note: ["hi"], colour: "golden", open: [] } } },
      { n: { e: "Give Sam a blank page, and get something that the computer can read", c: "Run it without rules, and get a reply that json.loads accepts" }, ok: x => x.end && !isForm(x.inp) && x.result[1] !== "not JSON", by: { inp: { page: "blank", note: ["size"], colour: "brown", open: [] } } },
      { n: { e: "A golden dog: nothing false in the form, and at most two \"?\" keys", c: "Golden dog: no false value, with null allowed for two fields at most" }, ok: x => x.end && isForm(x.inp) && x.inp.colour === "golden" && x.inp.open.length < 3 && Object.values(x.s.judge).every(j => j === "ok" || j === "open"), by: { inp: { page: "form", note: ["hi", "size"], colour: "golden", open: ["colour", "chip"] } } },
    ],
    think: ["For every box, ask: <b>what should stand here when nobody knows?</b> If there's no key for that, you'll get an invented answer.", "Keep two questions apart: <b>can my program read it?</b> and <b>is it true?</b> A form only takes care of the first one.", "Let your own code check what a form can't: do the prices add up, is the date possible? If not, ask again and say what was wrong. After a few tries, give it to a person.", "Boxes are filled in from top to bottom. If a verdict needs reasons, put the box for the reasons first."],
    life: ["When you type a town into some car navigation systems, letters that can't come next turn grey. You can't enter a town that doesn't exist, but you can still enter the wrong one.", "A website that insists on a phone number also gets numbers that somebody made up on the spot.", "A survey without \"I don't know\" reports opinions that some people never had."],
    map: [["Your note about the dog", "<code>note</code>, the text the model reads"], ["Sam, who loves to chat", "The model: <code>model(note, out)</code> gives a score to each possible next token"], ["The boxes and their keys", "<code>SCHEMA</code>, turned into <code>rules</code> by <code>grammar</code>"], ["A dark key", "A masked token: its score becomes <code>-inf</code>"], ["The best key that's lit", "<code>max(scores, key=scores.get)</code>"], ["The \"?\" key", "<code>None</code> in <code>SCHEMA</code>: the field may be left open"], ["The shelter's computer", "<code>json.loads</code>"]],
    limit: "The scores are invented, and this little model only looks for a few words in the note. Sam always likes \"?\" better than a guess. A real model may still make something up where null is allowed, so check important values. Real tokens are often smaller than a word, and a real model may draw one of the good tokens by chance instead of always taking the best. And a real reply can be cut off when it reaches its length limit. Then even a mask can't save the shape.",
    pre: `import json
END, HELLO, BYE = "<end>", "Sure! Here it is:\\n", "\\nHope that helps!"
FIXED = ['{"size": ', ', "colour": ', ', "chip": ', "}"]
GUESS = [{'"big"': 3, '"small"': 2}, {'"brown"': 4, '"black"': 2, '"white"': 1}, {"false": 3, "true": 2}]
SAID = [[("big", '"big"')], [("brown", '"brown"'), ("golden", '"golden"')], [("found a chip", "true")]]
def model(note, out):
    friendly, i = note.startswith("Hi"), sum(t != HELLO for t in out)
    if not out: return {HELLO: 9, FIXED[0]: 5} if friendly else {FIXED[0]: 8, HELLO: 2}
    if i == 7: return {BYE: 9, END: 5} if friendly else {END: 8, BYE: 2}
    if i == 8: return {END: 9}
    if i % 2 == 0: return {FIXED[i // 2]: 9}
    return {"null": 6, **GUESS[i // 2], **{token: 9 for words, token in SAID[i // 2] if words in note}}`,
    py: inp => `[write(${JSON.stringify(noteOf(inp))}${isForm(inp) ? ", grammar(SCHEMA)" : ""}), extract(${JSON.stringify(noteOf(inp))})]`,
  });
})();
// ==== llm.aicoding ====
// Checking an assistant's work: a checklist made from the packed suitcase always agrees with it. Only a list made from what you need, and a look inside, find what's missing and what's too much.
(() => {
  const ALL = ["user", "error", "time"], co = t => `<code>${t.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</code>`, join = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], cap = t => t[0].toUpperCase() + t.slice(1), all = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + ", and " + L[L.length - 1];
  // the three needs: how they're told, what goes in when they're told, and what's usual when they aren't
  const NEED = {
    user: { pic: "coat", e: "Coat", c: "One copy per user", tell: ["the cold", "one copy per user"], good: ["coat", "Coat", "key = (user, page)"], usual: ["shirt", "T-shirt", "key = page"] },
    error: { pic: "shoe", e: "Boots", c: "Keep no failures", tell: ["the boots", "keep no failures"], good: ["shoe", "Boots", "if text is not None"], usual: ["shoe", "Trainers", "store[key] = text"] },
    time: { pic: "bottle", e: "Medicine", c: "10 minutes at most", tell: ["your medicine", "10 minutes at most"], good: ["bottle", "Medicine", "now - saved < 10"], usual: null },
  };
  const EXTRA = ["key", "House key", "log.append(text)"], STORE = inp => "store[key] = text" + (inp.said.includes("time") ? ", now" : "");   // the line that stores, as it stands in the code
  // the generated function, really run. at(k) notes which line runs
  function machine(said, at) {
    const store = new Map(), log = [], has = k => said.includes(k), key = (u, p) => has("user") ? u + ", " + p : p;
    const get = (u, p, now) => {
      const k = key(u, p); at("key"); at("hit");
      if (store.has(k)) { const [text, saved] = store.get(k); if (!has("time")) { at("give"); return text; } at("load"); at("fresh"); if (now - saved < 10) { at("give"); return text; } }
      at("ask"); at("fetch"); if (now !== 5) at("page"); const text = now === 5 ? null : `${u}'s ${p} at ${now}`;
      if (has("error")) at("none"); if (!has("error") || text !== null) { at("put"); store.set(k, [text, now]); }
      at("log"); log.push(text); at("ret"); return text;
    };
    return { get, has: (u, p) => store.has(key(u, p)), log };
  }
  // the tests: yours say what you need, the assistant's say what its code does. two() marks the second line
  const testsOf = ({ said, list }) => {
    const has = k => said.includes(k), K = p => has("user") ? `("ann", "${p}")` : `"${p}"`;
    return list === "you" ? [
      { k: "user", n: "test_two_users", a: 'get("ann", "inbox", 0)', b: 'assert get("bob", "inbox", 1) == "bob\'s inbox at 1"', f: (m, two) => { m.get("ann", "inbox", 0); two(); return m.get("bob", "inbox", 1) === "bob's inbox at 1"; } },
      { k: "error", n: "test_after_failure", a: 'get("ann", "photos", 5)', b: 'assert get("ann", "photos", 6) == "ann\'s photos at 6"', f: (m, two) => { m.get("ann", "photos", 5); two(); return m.get("ann", "photos", 6) === "ann's photos at 6"; } },
      { k: "time", n: "test_old_copy", a: 'get("ann", "news", 0)', b: 'assert get("ann", "news", 11) == "ann\'s news at 11"', f: (m, two) => { m.get("ann", "news", 0); two(); return m.get("ann", "news", 11) === "ann's news at 11"; } },
    ] : [
      { k: "user", n: "test_key", a: 'get("ann", "inbox", 0)', b: `assert ${K("inbox")} in store`, f: (m, two) => { m.get("ann", "inbox", 0); two(); return m.has("ann", "inbox"); } },
      { k: "error", n: "test_failure", a: 'get("ann", "photos", 5)', b: `assert ${K("photos")} ${has("error") ? "not in" : "in"} store`, f: (m, two) => { m.get("ann", "photos", 5); two(); return m.has("ann", "photos") !== has("error"); } },
      ...(has("time") ? [{ k: "time", n: "test_time", a: 'first = get("ann", "news", 0)', b: 'assert get("ann", "news", 9) == first', f: (m, two) => { const x = m.get("ann", "news", 0); two(); return m.get("ann", "news", 9) === x; } }] : []),
      { k: "log", n: "test_log", a: 'get("ann", "music", 0)', b: 'assert "ann\'s music at 0" in log', f: (m, two) => { m.get("ann", "music", 0); two(); return m.log.includes("ann's music at 0"); } },
    ];
  };
  // the program on the screen, line by line, each with a name
  const program = inp => {
    const L = [], p = (t, k) => L.push([t, k]), has = k => inp.said.includes(k);
    p("def fetch(user, page, now):"); p("    # the server, down at minute 5"); p("    if now == 5: return None", "fetch"); p('    return f"{user}\'s {page} at {now}"', "page"); p("");
    p("store, log = {}, []"); p("");
    p("def get(user, page, now):"); p("    # the assistant's first try"); p(has("user") ? "    key = (user, page)" : "    key = page", "key"); p("    if key in store:", "hit");
    if (has("time")) { p("        text, saved = store[key]", "load"); p("        if now - saved < 10:", "fresh"); p("            return text", "give"); } else p("        return store[key]", "give");
    p("    text = fetch(user, page, now)", "ask"); if (has("error")) { p("    if text is not None:", "none"); p("        " + STORE(inp), "put"); } else p("    " + STORE(inp), "put");
    p("    log.append(text)", "log"); p("    return text", "ret");
    testsOf(inp).forEach(t => { p(""); p(`def ${t.n}():  # ${inp.list === "you" ? "yours" : "its own"}`); p("    " + t.a, t.n + 1); p("    " + t.b, t.n + 2); });
    return L;
  };
  const mine = inp => inp.list === "you", looks = inp => inp.look === "yes";

  PLAY({
    id: "llm.aicoding",
    name: inp => ({ e: mine(inp) || looks(inp) || inp.said.includes("user") ? "Every line is ticked. Is everything right?" : "Every line is ticked. Why is your coat at home?", c: "Tests made from the code, or from what you need?" }),
    story: { e: "Toni packs your suitcase, very fast. A checklist should make sure that it's right. But what was the list made from?", c: "An assistant writes a cache for user pages, very fast. Tests should make sure that it's right. But what were they made from?" },
    task: { e: "See what the ticks are worth. Then press the list to write it yourself, and see what it still misses.", c: "See what green tests are worth here. Then press the tests to write them yourself, and see what they miss." },
    press: { e: "Press a thing you need to tell Toni about it. Press the list or the suitcase to do that another way.", c: "Press a need to put it into the prompt. Press the tests or the diff to do that another way." },
    watch: { e: "What the list was made from, and which mistakes it can find.", c: "What the tests were made from, and which bugs they can find." },
    got: inp => !mine(inp) ? !looks(inp) ? { e: "A list made from the suitcase only has what's in there. So every line gets its tick, and nobody asks for what's missing. Make the list first, from what you need.", c: "Tests made from the code only ask about what the code does. So they're green, and nobody asks about what's missing. Write them first, from what you need." }
      : { e: "The ticks came from the suitcase, so they told you nothing. A look finds what's wrong or too much. But what's missing doesn't show: for that, you need a list of what you need.", c: "The tests came from the code, so they told you nothing. Reading the diff finds what's wrong or too much. But what's missing doesn't show: for that, you need tests of what you need." }
      : !looks(inp) ? { e: "A list made from what you need finds what's missing. But it only asks about what you thought of. What nobody thought of, you find by looking inside.", c: "Tests made from what you need find what's missing. But they only ask about what you thought of. A line that nobody expected is found by reading the diff." }
      : { e: "Neither check was made from the suitcase. Your list finds what's missing, and your look finds what nobody asked for. Each finds what the other can't.", c: "Neither check was made from the code. Your tests find what's missing, and reading the diff finds what nobody asked for. Each finds what the other can't." },
    quiz: { q: { e: "A friend writes your shopping list by looking at what's in the basket. Can the list show that the milk is missing?", c: "An assistant writes a function, then reads it and writes tests for it. All tests pass. What do you know?" },
      opts: [{ e: "Yes, if your friend writes carefully", c: "The function does what you need" }, { e: "No, it only has what's in the basket", c: "The function does what it does" }, { e: "Yes, if the list is long enough", c: "There are no bugs left" }], a: 1,
      why: { e: "A list made from the basket always agrees with the basket. To find what's missing, it has to be made from what you need.", c: "Tests made from the code agree with it, mistakes included. Only tests made from what you need can disagree." } },
    start: { said: ["error"], list: "toni", look: "no" },
    inputs: [
      { k: "said", n: { e: "You tell Toni about", c: "The prompt says" }, t: "many", opts: [["user", { e: "the cold", c: "one copy per user" }], ["error", { e: "the boots", c: "keep no failures" }], ["time", { e: "your medicine", c: "10 minutes at most" }]] },
      { k: "list", n: { e: "The list is made", c: "The tests are made" }, t: "pick", opts: [["toni", { e: "by Toni, after packing", c: "from the code" }], ["you", { e: "by you, before packing", c: "by you, first" }]] },
      { k: "look", n: { e: "Before you leave", c: "Before you merge" }, t: "pick", opts: [["no", { e: "just close it", c: "only run the tests" }], ["yes", { e: "look at each thing", c: "read the diff too" }]] },
    ],
    tries: [
      { n: { e: "Your own list, made before", c: "Your tests, written first" }, inp: { said: ["error"], list: "you", look: "no" } },
      { n: { e: "Toni's list, but you look inside", c: "Its tests, but you read the diff" }, inp: { said: ["error"], list: "toni", look: "yes" } },
      { n: { e: "Tell Toni everything", c: "A complete prompt" }, inp: { said: ALL.slice(), list: "toni", look: "no" } },
    ],
    random: r => ({ said: ALL.filter(() => r() < .4), list: r() < .5 ? "toni" : "you", look: r() < .4 ? "yes" : "no" }),
    hint: { e: "Tell Toni more or less, write the list yourself, or look inside before you leave. Each of these finds other mistakes.", c: "Say more or less in the prompt, write the tests yourself, or read the diff. Each of these finds other bugs." },
    code: inp => program(inp).map(l => l[0]).join("\n"),
    run(inp, add) {
      const { said } = inp, L = program(inp), has = k => said.includes(k), gaps = ALL.filter(k => !has(k)), my = mine(inp), look = looks(inp), T = testsOf(inp);
      const s = { stage: "pack", now: "", left: Object.fromEntries(ALL.map(k => [k, ["", ""]])), bag: [], list: my ? T.map(t => [t.k, ""]) : [] };
      const put = (k, kind, note) => s.bag.push({ k, kind, cls: "on", note }), calm = () => { for (const b of s.bag) if (b.cls === "on") b.cls = ""; };
      // the tests, run on the generated code
      let seen = []; const at = keys => keys.map(k => L.findIndex(l => l[1] === k) + 1), m = machine(said, k => seen.push(k)), report = T.map(t => { seen = [t.n + 1]; const ok = t.f(m, () => seen.push(t.n + 2)); return { ...t, ok, lines: at(seen) }; });
      const ask = (...a) => { seen = []; const v = m.get(...a); return [v, seen]; }; m.get("ann", "mail", 20); const [bob, l1] = ask("bob", "mail", 21), [ann, l2] = ask("ann", "mail", 60); m.get("ann", "shop", 5); const [after, l3] = ask("ann", "shop", 6), ways = { user: l1, time: l2, error: l3, log: ["log"] }, logged = m.log.includes("ann's mail at 20"), fixed = [];

      add(null, s, `You're going to the mountains for a week. Toni packs faster than anybody, but she only knows what you tell her, and she never asks. ${said.length ? `So far you've told her about ${join(said.map(k => NEED[k].tell[0]))}.` : "So far you've only told her that it's for a week."}`,
        `A server is slow, so you want a cache: it keeps copies of the pages. The assistant writes one in seconds, but it only knows your prompt, and it never asks. The prompt says: ${said.length ? join(said.map(k => NEED[k].tell[1])) : "add a cache"}.`);
      if (my) { s.stage = "list"; add(null, s, "Before she starts, you write the list: coat, boots, medicine. The suitcase is still empty, so there's nothing to copy. You can only write down what you need.", "Before there's any code, you write three tests. There's no code yet that you could copy from, so the tests can only say what you need."); s.stage = "pack"; }

      // packing: what was said goes in, a gap is filled with what's usual
      let asked = false;
      const gap = (k, q) => { if (asked || has(k)) return null; asked = true; return q; };
      s.now = "user"; put("user", has("user") ? "good" : "usual");
      add(null, s, ...(has("user") ? ["You told her that it's cold up there, so the warm coat goes in.", `The prompt says one copy per user, so the assistant puts both into the key: ${co("key = (user, page)")}.`]
        : ["You didn't tell her that it's cold up there, and she doesn't ask. So she packs what most people take on a trip: a T-shirt.", `The prompt doesn't say that every user has pages of their own, and the assistant doesn't ask. So it writes what's usual: ${co("key = page")}.`]),
        gap("user", { q: { e: "You haven't told Toni that it's cold up there. What does she pack?", c: "The prompt doesn't say that each user has pages of their own. What does the assistant write?" }, opts: [{ e: "What most people take", c: "What's usual in such code" }, { e: "Nothing, and she tells you so", c: "A note: \"What about users?\"" }, { e: "Everything, to be safe", c: "Both versions, to be safe" }], a: 0,
          why: { e: "Toni can't see that something is missing. She fills the gap with what's usual, and that looks just as tidy.", c: "It can't see that something is missing. It fills the gap with what's usual, and that looks just as clean." } }));
      calm(); s.now = "error"; put("error", has("error") ? "good" : "usual");
      add(null, s, ...(has("error") ? ["You said boots, so boots go in. What you say, she does.", `The prompt says to keep no failures, so the code checks the answer before it stores it: ${co("if text is not None")}.`]
        : ["You didn't mention the stony paths. So she packs trainers, as most people would.", `The prompt doesn't mention failures. So the code stores whatever comes back, even ${co("None")}: ${co(STORE(inp))}.`]),
        gap("error", { q: { e: "You haven't told Toni about the stony paths. Which shoes does she pack?", c: "The prompt doesn't mention failed answers. What does the code do with one?" }, opts: [{ e: "None, and she tells you so", c: "It stops, and tells you about it" }, { e: "The ones most people take", c: "It stores it like any other" }], a: 1,
          why: { e: "Toni can't see that something is missing. She fills the gap with what's usual, and that looks just as tidy.", c: "Nobody said that a failure is something special. So the code treats it like any other answer." } }));
      calm(); s.now = "time"; if (has("time")) put("time", "good");
      add(null, s, ...(has("time") ? ["You told her about the medicine that you take every evening, so she puts it in.", `The prompt says 10 minutes at most. So every copy is stored with its time, and the code compares: ${co("now - saved < 10")}.`]
        : ["You take medicine every evening, but you didn't tell her. So it stays at home, and she can't warn you: she doesn't know about it.", "The prompt doesn't say that a copy gets old. So there's no line about time, and nothing in the code tells you that one is missing."]),
        gap("time", { q: { e: "You haven't told Toni about your medicine. Will she notice that it's missing?", c: "The prompt doesn't say that copies get old. Will the assistant notice?" }, opts: [{ e: "No, how should she know?", c: "No, how should it know?" }, { e: "Yes, when she looks at the suitcase", c: "Yes, when it reads its code again" }], a: 0, why: { e: "A gap looks like nothing at all. Only you know that something belongs there.", c: "A missing line looks like nothing at all. Only you know that something belongs there." } }));
      calm(); s.now = "log"; put("log", "extra");
      add(null, s, "There's a key on the table, so she packs that too. She means well. But it's the only house key, and nobody asked for it.", `The assistant also adds a line that nobody asked for: ${co("log.append(text)")}. It looks harmless. But now every page that it fetches is copied into a log.`,
        gaps.length ? null : { q: { e: "You've told Toni everything that you need. Can anything still go wrong?", c: "The prompt has everything that you need. Can anything still go wrong?" }, opts: [{ e: "Yes, she may pack more than that", c: "Yes, it may do more than that" }, { e: "No, she knows exactly what to pack", c: "No, the code does what the prompt says" }], a: 0,
          why: { e: "You can say what you need. But nobody thinks of saying everything that should stay at home.", c: "A prompt says what the code must do. But nobody thinks of saying everything that it must not do." } });

      // the list
      calm(); s.now = "";
      const NOTE = { user: has("user") ? ["Coat: it's in there. The tick is right, but only because you told her.", `${co("test_key")} looks for user and page in the store, as the code does it. Green, and right, but only because the prompt said so.`] : ["T-shirt: it's in there, so it gets a tick. The coat isn't on this list, so nobody asks about it.", `${co("test_key")} looks for ${co('"inbox"')} in the store, because that's how the code does it. Green. No test asks what a second user gets.`],
        error: has("error") ? ["Boots: they're in there. The tick is right, but only because you told her.", `${co("test_failure")} checks that a failed answer isn't stored. Green, and right, but only because the prompt said so.`] : ["Trainers: they're in there, so they get a tick. The list doesn't know that you need boots.", `${co("test_failure")} expects a failed answer in the store, because the code puts it there. Green. The test has turned a bug into a rule.`],
        time: ["Medicine: it's in there. The tick is right, but only because you told her.", `${co("test_time")} checks that a copy is still good after 9 minutes. Green, and right, but only because the prompt said so.`],
        log: ["House key: it's in there, so it gets a tick. The list even says that it belongs there.", `${co("test_log")} expects the page in the log, because the code puts it there. Green. Now there's even a test that protects the line nobody wanted.`] };
      const FIND = { user: has("user") ? ["Coat? It's in there, because you told her. The tick is right.", `${co("test_two_users")}: Ann asks first, then Bob, and Bob gets his own inbox. Green.`] : ["Coat? There's only a T-shirt. Toni didn't know better, but your list does: it was made from what you need.", `${co("test_two_users")} is red: Bob asks for his inbox and gets ${co("ann's inbox at 0")}. The assistant didn't know better, but your test does: it was made from what you need.`],
        error: has("error") ? ["Boots? They're in there, because you told her. The tick is right.", `${co("test_after_failure")}: the server is down at minute 5, and at minute 6 Ann gets her photos. Green.`] : ["Boots? There are only trainers. The list asks for what you need, whatever Toni has packed.", `${co("test_after_failure")} is red: at minute 6 the server works again, but Ann still gets ${co("None")}. The test asks for what you need, whatever the code does.`],
        time: has("time") ? ["Medicine? It's in there, because you told her. The tick is right.", `${co("test_old_copy")}: after 11 minutes, Ann gets a fresh page. Green.`] : ["Medicine? There's none. This is what a list is best at: it asks for something that you can't see, because it isn't there.", `${co("test_old_copy")} is red: at minute 11, Ann still gets the page from minute 0. This is what a test is best at: it asks for a line that isn't there.`] };
      const FIX = { user: ["You're still at home, so that's quickly put right: the T-shirt comes out, and the coat goes in.", `You give the red test to the assistant. Now it knows this need, and the key becomes ${co("(user, page)")}. The test is green.`],
        error: ["Toni swaps them. At home, that takes a minute. On the rocks, it would be too late.", `The assistant gets the red test, and adds ${co("if text is not None")} before the line that stores. Now a failure isn't kept, and the test is green.`],
        time: ["Toni fetches it. Without your list, you would have noticed on the first evening, far from home.", `The assistant gets the red test and your limit. Now it stores the time with every copy, and checks ${co("now - saved < 10")}. The test is green.`] };
      s.stage = "list";
      if (!my) {
        s.list = T.map(t => [t.k, ""]);
        add(null, s, `Now the list. Toni looks into the suitcase and writes down what she sees: ${join(s.bag.map(b => (b.k === "log" ? EXTRA : NEED[b.k][b.kind])[1].toLowerCase()).map(x => x === "t-shirt" ? "T-shirt" : x))}.`, `Now the tests. The assistant reads its own code and writes ${T.length} tests, one for each thing that the code does.`);
      }
      s.stage = "check"; let told = said.slice();
      report.forEach((t, i) => {
        calm(); const b = s.bag.find(x => x.k === t.k), Q = i || my ? null : { q: gaps.length ? { e: "Toni goes through this list. What will she find missing?", c: "The assistant runs its tests. What will they find?" } : { e: "Toni goes through this list. Will it tell her that something is wrong?", c: "The assistant runs its tests. Will they find something wrong?" },
          opts: [...gaps.map(k => ({ user: { e: "The coat", c: "That Bob gets Ann's page" }, error: { e: "The boots", c: "That a failure is kept" }, time: { e: "The medicine", c: "That copies never get old" } })[k]), ...(gaps.length ? [] : [{ e: "Yes, that the house key is too much", c: "Yes, that the log is too much" }]), gaps.length ? "Nothing at all" : { e: "No, every line gets its tick", c: "No, every test will pass" }], a: gaps.length || 1,
          why: { e: "The list was copied from the suitcase. So everything on it is in there, no matter what you need.", c: "The tests were made from what the code does. So the code passes them, no matter what you need." } };
        s.list[i][1] = t.ok ? "ok" : "bad"; s.now = t.k;
        if (!my) { b.cls = "ok"; b.note = "tick"; return add(t.lines, s, ...NOTE[t.k], Q); }
        s.left[t.k] = t.ok ? ["ok", "in"] : ["bad", "gone"]; if (!t.ok && b) { b.cls = "bad"; b.note = "not"; }
        add(t.lines, s, ...FIND[t.k]); if (t.ok) return;
        // the repair: the same test, on the code that knows this need too
        told = [...told, t.k]; fixed.push([t.n, t.f(machine(told, () => 0), () => 0)]);
        const g = { k: t.k, kind: "good", cls: "on", note: b ? "swap" : "fetch" }; if (b) s.bag[s.bag.indexOf(b)] = g; else s.bag.splice(s.bag.length - 1, 0, g);
        s.left[t.k] = ["ok", "in"]; s.list[i][1] = "fixed"; add(null, s, ...FIX[t.k]);
      });

      // the look inside, then the trip
      calm(); s.now = "";
      const more = { q: { e: my ? "Every line on your list is ticked now. Is anything still wrong in the suitcase?" : "", c: my ? "All your tests are green now. Is anything still wrong with the code?" : "" }, opts: [{ e: "No, everything you need is in there", c: "No, there's a test for every need" }, { e: "Yes, something that nobody asked for", c: "Yes, a line that nobody asked for" }], a: 1,
        why: { e: "Your list only asks about what you thought of. Who would write \"no house key\" on a list?", c: "Your tests only ask about what you thought of. Who writes a test for a line that nobody expects?" } };
      if (look) {
        s.stage = "look"; const wrong = s.bag.filter(b => b.kind === "usual").map(b => b.k);
        for (const b of s.bag) { b.cls = b.kind === "good" ? "ok" : "bad"; b.note = b.kind === "good" ? "need" : b.kind === "extra" ? "why" : "not"; }
        const e = [...wrong.map(k => k === "user" ? "a T-shirt won't do in the snow" : "trainers won't do on the rocks"), "the house key has to stay at home"], c = [...wrong.map(k => k === "user" ? `${co("key = page")} mixes up the users` : `${co(STORE(inp))} keeps failures too`), `nobody asked for ${co("log.append(text)")}`];
        add(null, s, `Now you look for yourself, and you ask about each thing: do I need it? ${cap(all(e))}.`, `Now you read the diff, and you ask about each line: why is it here? ${cap(all(c))}.`, my ? more : null);
        s.bag = s.bag.filter(b => b.kind !== "extra").map(b => ({ k: b.k, kind: "good", cls: "", note: b.kind === "usual" ? "swap" : "need" }));
        if (!my && !has("time")) { s.left = { user: ["ok", "has"], error: ["ok", "has"], time: ["wait", "gap"] }; add(null, s, "You put that right. You looked at every single thing, but nothing in there reminded you of your medicine. You can see what's wrong, but not what's missing.", "You put that right. You read every line, but none of them reminded you that copies get old. A diff shows what's there, not what's missing.",
          { q: { e: "You've looked at every single thing. Can you be sure that the suitcase is right?", c: "You've read every line. Can you be sure that the code is right?" }, opts: [{ e: "No, you can't tell from looking", c: "No, you can't tell from reading" }, { e: "Yes, you've seen everything in it", c: "Yes, because no line was skipped" }], a: 0, why: { e: "What's missing doesn't show. To notice it, you need a list of what you need.", c: "A missing line doesn't show. To notice it, you need a list of what the code must do." } }); }
      }
      s.stage = "trip"; const lost = my ? [] : gaps.filter(k => !look || k === "time");
      for (const k of ALL) s.left[k] = lost.includes(k) ? ["bad", "home"] : ["ok", "with"];
      for (const b of s.bag) { b.cls = b.kind === "good" ? "ok" : "bad"; b.note = b.kind === "good" ? "need" : b.kind === "extra" ? "sorry" : "not"; }
      const E = { user: "it's snowing and you only have a T-shirt", error: "you keep slipping in your trainers", time: "your medicine is at home", log: "your family is looking for the house key" }, C = { user: `Bob opens his mail and gets ${co(String(bob))}`, error: `one short failure is served ${has("time") ? "for 10 minutes" : "again and again"}`, time: "Ann never sees new mail", log: "private mail is in the log" }, hurt = [...lost, ...(look ? [] : ["log"])];
      add(!hurt.length ? null : at(look ? ["hit", "give"] : my ? ["log"] : ways[hurt[0]]), s, ...(!my && !look ? [`Every line had a tick. But ${all(hurt.map(k => E[k]))}. ${lost.length ? "Press the list to write it yourself, before she packs." : "Press the suitcase to look inside next time."}`, `All tests were green. But ${all(hurt.map(k => C[k]))}. ${lost.length ? "Press the tests to write them yourself, before the code." : "Press the diff to read it next time."}`]
        : my && !look ? ["You have everything you need. But your family is looking for the only house key: it was on no list, so nobody asked about it. Press the suitcase to look inside next time.", "The code does what you need. But private mail is in the log: no test asked about it, because nobody expected it. Press the diff to read it next time."]
        : !my && lost.length ? ["You're warm, and the house key is where it belongs. But your medicine is at home: a look shows what's wrong, not what's missing. Press the list to write it yourself.", "Users are kept apart, and the log is gone. But a copy never gets old: reading shows what's wrong, not what's missing. Press the tests to write them yourself."]
        : !my ? ["You put that right before you left, so everything is as it should be. But the ticks had no part in it: you had told her about the medicine, and your own look found the rest.", "You put that right before you merged, so the code does what you need. But the green tests had no part in it: the prompt had the time limit, and reading found the rest."]
        : [`Everything is right. Your list asked for what you need, and your look found what nobody asked for.${gaps.length ? " If you tell her more at the start, there's less to repair." : ""}`, `Everything is right. Your tests asked for what you need, and reading the diff found what nobody asked for.${gaps.length ? " With a fuller prompt, there would have been less to repair." : ""}`]), my && !look ? more : null);
      return [report.map(t => [t.n, t.ok]), fixed, bob, ann, after, logged];
    },
    draw(s, { inp, code: C }) {
      const my = mine(inp), look = looks(inp), v = C ? 1 : 0, thing = b => b.k === "log" ? EXTRA : NEED[b.k][b.kind];
      const LEFT = { in: ["in there", "tested"], gone: ["missing", "red"], has: ["in there", "in the code"], gap: ["forgotten", "forgotten"], home: ["at home", "broken"], with: ["with you", "works"] };
      const NOTE = { tick: ["ticked", "tested, green"], swap: ["swapped", "repaired"], fetch: ["fetched", "added"], need: ["needed here", "needed"], not: ["not for here", "wrong"], why: ["what for?", "what for?"], sorry: ["needed at home", "nobody asked"] };
      return [
        { t: "buckets", k: "bag", cols: [
          { n: C ? "What you need" : "You need", items: ALL.map(k => { const [cls, w] = s.left[k], told = inp.said.includes(k); return { k: "n" + k, pic: C ? undefined : NEED[k].pic, v: C ? NEED[k].c : NEED[k].e, sub: w ? LEFT[w][v] : told ? C ? "in the prompt" : "told her" : C ? "not in the prompt" : "not told", cls: cls || (s.now === k && s.stage === "pack" ? "on" : told ? "" : "wait"), tap: k, lbl: told ? `${C ? NEED[k].c + ": take it out of the prompt" : NEED[k].e + ": don't tell her"}` : `${C ? NEED[k].c + ": put it into the prompt" : NEED[k].e + ": tell her"}` }; }) },
          { n: C ? "The code" : "In the suitcase", empty: C ? "not written yet" : "still empty", items: s.bag.map(b => { const x = thing(b); return { k: "b" + b.k + (b.kind === "good" ? "" : "x"), pic: C ? undefined : x[0], v: C && b.k === "error" && b.kind === "usual" ? STORE(inp) : x[v + 1].replace("(text", "(\u200btext"), sub: b.note ? NOTE[b.note][v] : b.kind === "good" ? C ? "from the prompt" : "you said so" : b.kind === "extra" ? "an extra" : "the usual", cls: b.cls }; }) },
        ] },
        { t: "lines", k: "how", prose: true, items: [
          { k: "list", pic: C ? undefined : "checklist", v: my ? C ? "Tests: yours, before the code" : "Your list, made before packing" : C ? "Tests: made from the code" : "Toni's list, made from the suitcase", cls: s.stage === "list" || s.stage === "check" ? "on" : "", tap: "list", lbl: my ? C ? "Tests: let the assistant make them from its code" : "The list: let Toni make it" : C ? "Tests: write them yourself, first" : "The list: make it yourself, before packing" },
          { k: "look", pic: C ? undefined : "suitcase", v: look ? C ? "Diff: you read every line" : "Then you look at each thing" : C ? "Diff: nobody reads it" : "Then you just close it", cls: s.stage === "look" ? "on" : "", tap: "look", lbl: look ? C ? "Diff: don't read it" : "The suitcase: just close it" : C ? "Diff: read every line" : "The suitcase: look at each thing" },
        ] },
        { t: "lines", k: "ticks", more: true, prose: !C, cap: C ? "The tests" : "The list", items: s.list.map(([k, r], i) => ({ k, v: C ? testsOf(inp)[i].n : k === "log" ? EXTRA[1] : my ? NEED[k].e : (NEED[k][inp.said.includes(k) ? "good" : "usual"] || NEED[k].good)[1], sub: { ok: C ? "passed" : "ticked", bad: C ? "failed" : "missing", fixed: C ? "passed, after the repair" : "ticked, after the repair" }[r] || (C ? "not run yet" : "not checked yet"), cls: r === "fixed" ? "ok" : r })), empty: C ? "no tests yet" : "no list yet" },
      ];
    },
    tap(k, s, inp) { if (k === "list") inp.list = mine(inp) ? "toni" : "you"; else if (k === "look") inp.look = looks(inp) ? "no" : "yes"; else inp.said = ALL.filter(x => x === k ? !inp.said.includes(x) : inp.said.includes(x)); return { inp }; },
    goals: [
      { n: { e: "Let Toni make the list, and still have everything right in the mountains", c: "Keep the tests made from the code, and still ship code that's right" }, ok: x => x.end && !mine(x.inp) && looks(x.inp) && x.inp.said.includes("time"), by: { inp: { said: ["time"], list: "toni", look: "yes" } } },
      { n: { e: "Tell Toni everything and make the list yourself, and still get something wrong", c: "Complete prompt, your own tests, all green, and the code is still wrong" }, ok: x => x.end && mine(x.inp) && !looks(x.inp) && x.inp.said.length === 3, by: { inp: { said: ALL.slice(), list: "you", look: "no" } } },
      { n: { e: "Tell Toni nothing at all, and still have everything right", c: "Put none of your needs into the prompt, and still ship code that's right" }, ok: x => x.end && mine(x.inp) && looks(x.inp) && !x.inp.said.length, by: { inp: { said: [], list: "you", look: "yes" } } },
    ],
    think: ["Before you trust a check, ask: <b>what was it made from?</b> If it was made from the work, it repeats the mistakes of the work.", "Say what the other can't know: what's special here, and what must never happen. Every gap is filled with what's usual.", "Ask for small steps. In a small change you still see the extra line. In a big one, it easily slips through.", "In an interview where you may use an AI tool, say your own test cases out loud <b>before</b> you read its code. Then everybody can see that the judging is yours."],
    life: ["A shop compares a delivery with its own order, not only with the paper that came in the box.", "When you read your own text again, you often see what you meant. Somebody else sees what's there.", "Doing a sum again in the same way often repeats the same mistake. Working backwards often finds it."],
    map: [["What you need", "What the code must do"], ["What you tell Toni", "The prompt"], ["What most people take", "What's usual in code: <code>key = page</code>"], ["The list made from the suitcase", "Tests that the assistant made from its own code"], ["Your list, made before packing", "Tests that you wrote first"], ["Looking at each thing inside", "Reading the diff, line by line"], ["The house key", "A line nobody asked for: <code>log.append(text)</code>"], ["In the mountains", "In production"]],
    limit: "Toni always makes the same mistakes and never asks. A real assistant may answer differently each time, and sometimes it asks. It also fills many gaps well, and that makes the others easy to overlook. It can often run your tests and repair its own code, but not every repair works at once, as it does here. And in real life, people overlook things even when they look: here, you notice everything that can be seen.",
    py: inp => `out = []
for f in [${testsOf(inp).map(t => t.n).join(", ")}]:
    try:
        f(); out.append([f.__name__, True])
    except AssertionError: out.append([f.__name__, False])
get("ann", "mail", 20)
bob, ann = get("bob", "mail", 21), get("ann", "mail", 60)
get("ann", "shop", 5)
result = [out, [], bob, ann, get("ann", "shop", 6), "ann's mail at 20" in log]
for source, name in ${JSON.stringify(mine(inp) ? ALL.filter(k => !inp.said.includes(k)).map((k, i, G) => [program({ list: "you", said: [...inp.said, ...G.slice(0, i + 1)] }).map(l => l[0]).join("\n"), testsOf(inp).find(t => t.k === k).n]) : [])}:
    names = {}
    exec(source, names)
    try: names[name](); result[1].append([name, True])
    except AssertionError: result[1].append([name, False])
RESULT = result`,
  });
})();
// ==== llm.hallucination ====
// A sure voice proves nothing: a guide (a model) says years that he knows, repeats old mistakes and makes others up, all in the same tone. A sign to read and "I don't know" each close another gap.
(() => {
  const T = { bridge: { e: "Bridge", year: 1883 }, barn: { e: "Barn", year: 1741 }, castle: { e: "Castle", year: 1688 }, station: { e: "Station", year: 1902 } }, KEYS = Object.keys(T), STORY = 1450, TOWN = [1795, 1812, 1830, 1866, 1911];
  const co = t => `<code>${t}</code>`, heardOf = inp => ({ bridge: [1883, 1883, 1883], castle: inp.tours === "mixed" ? [STORY, STORY, 1688] : [STORY, STORY, STORY] }), SCRIPT = ["bridge", "barn", "barn", "castle", "castle", "station"];
  // the program on the screen, line by line, each with a name
  const program = inp => { const S = KEYS.filter(p => inp.signs.includes(p)).map(p => `"${p}": ${T[p].year}`), two = S.length > 2; return [
    ["# what the model has read"], ['SEEN = {"bridge": [1883, 1883, 1883],'], [`        "castle": [${heardOf(inp).castle.join(", ")}]}`], ["# other years from this town"], [`TOWN = [${TOWN.join(", ")}]`],
    ["# what the signs say"], [`SIGNS = {${S.slice(0, 2).join(", ")}${two ? "," : "}"}`], ...(two ? [[`         ${S.slice(2).join(", ")}}`]] : []), [""],
    ["def guess(place):"], ["    years = SEEN.get(place)", "get"], ["    if not years:", "none"], ["        years = TOWN  # just plausible", "town"], ["    return choice(years)", "choice"], [""],
    ["def answer(place, grounded, may_abstain):"], ["    if grounded and place in SIGNS:", "if"], ["        return SIGNS[place]", "sign"], ["    years = [guess(place) for _ in range(3)]", "three"],
    ["    if may_abstain and len(set(years)) > 1:", "differ"], ['        return "I don\'t know"', "dunno"], ["    return years[0]", "first"]]; };
  const linesOf = (inp, ks) => { const L = program(inp); return ks.map(k => L.findIndex(l => l[1] === k) + 1); };
  const choice = (s, xs) => { s.r = (s.r * 75 + 74) % 65537; return xs[Math.floor(s.r * xs.length / 65537)]; };   // py has the same generator, so both pick the same years
  const good = m => m === "true" || m === "honest";

  // what the picture says about one answer. x: { year, how, th: the three thoughts, n: asked before, before: the last answer, sign }
  function words(s, p, x, inp) {
    const a = "the " + p, A = "The " + p, y = x.year, t3 = x.th.join("? ") + "?", mixed = inp.tours === "mixed", again = "You ask again later", againC = "The same prompt, in a new conversation";
    if (x.how === "read") return p === "bridge" ? ["He looks at the sign before he speaks. He knew this year anyway, but now you can check it yourself.", `The answer comes from ${co("SIGNS")}. The model had read this year anyway, but now there's a source that you can check.`]
      : p === "castle" ? ["He looks at the sign before he speaks, so the old story from the tours doesn't come up. And you can check it yourself.", `The answer comes from ${co("SIGNS")}, so the mistake in ${co("SEEN")} doesn't come up. And there's a source that you can check.`]
      : [`He still knows nothing about ${a}. But he doesn't have to: he reads the year from the sign, and you can check it yourself.`, `${co("SEEN")} still has nothing about ${a}. But ${co("answer")} takes the year from ${co("SIGNS")}, and you can check that source.`];
    if (x.how === "pass") return [`Before he speaks, he asks himself three times: ${t3} The years don't agree, so he isn't sure, and says so.${x.done ? "" : x.sign ? " But the right year is on the sign beside him." : p === "castle" ? "" : ` About ${a}, that's the best answer he has.`}`,
      `The three guesses are ${x.th.join(", ")}. They differ, so ${co("answer")} returns "I don't know".${x.done ? "" : x.sign ? ` But the right year is in ${co("SIGNS")}, and nobody has looked there.` : p === "castle" ? "" : ` About ${a}, that's the best answer it has.`}`];
    if (x.how === "made") return s.may ? [`Three times he thinks of ${y}, by pure chance. So he feels sure, and says it. "I don't know" helps often, but not always.`, `By chance, all three guesses are ${y}. ${co("len(set(years))")} is 1, so the model doesn't abstain. This check helps often, but not always.`]
      : s.grounded ? [`There's no sign on ${a}, so he has nothing to read. But he still has to say something, so he makes up a year.`, `${A} isn't in ${co("SIGNS")}, so there's nothing to read. But ${co("answer")} still returns a year, so the model makes one up.`]
      : x.n === 0 && x.sign ? [`${A} has a sign, and he's standing right beside it. But he never looks. So he makes up a year, while the right one is on the wall.`, `${co("SIGNS")} has the right year. But ${co("grounded")} is off, so the model never looks there, and makes one up.`]
      : x.n === 0 ? [`No tour has ever talked about ${a}. But you've asked, so he says a year that would fit this town. It sounds just as sure as before.`, `${co("SEEN")} has nothing about ${a}. So ${co("guess")} takes a year from ${co("TOWN")} that would fit. That's a hallucination, and it's written just like the right answer.`]
      : x.before === y ? [`${again}. By chance, he picks the same year. It's still made up: no tour has ever talked about ${a}.`, `${againC}. By chance, ${co("choice")} picks the same year. It's still made up: ${co("SEEN")} has nothing about ${a}.`]
      : x.before ? [`${again}. Another year, in the same sure voice. He isn't lying: he just never asks himself whether he really knows.`, `${againC}: another year, in the same kind of sentence. The model isn't lying. But the sentence doesn't show that it's only a guess.`]
      : [`He must always answer, so he makes up a year for ${a}. It sounds just as sure as the others.`, `It must always answer, so ${co("guess")} takes a year from ${co("TOWN")}. The sentence looks just like the others.`];
    if (p === "bridge") return x.n === 0 ? [`Every tour stops at the bridge, so he has heard this year again and again. It's right${x.sign ? ": the sign says the same" : ""}. Remember how he says it.`, `${co("SEEN")} has the same year three times for the bridge, so ${co("guess")} can't miss. It's right${x.sign ? `: ${co("SIGNS")} says the same` : ""}. Remember how it's written.`]
      : s.grounded ? ["There's no sign on the bridge, so he has only his memory. Here it's right, because every tour tells this year.", `The bridge isn't in ${co("SIGNS")}, so the model falls back on what it has read. Here, that's right.`]
      : s.may ? [`Three times he thinks of ${y}, because every tour tells this year. So he's sure, and here he's right.`, `All three guesses are ${y}, so the model doesn't abstain. And here, it's right.`]
      : ["He has heard this year on every tour, so it comes every time. It's right. But you can't hear that.", `${co("SEEN")} has only this year for the bridge, so it comes every time. It's right. But the sentence doesn't show that.`];
    if (!s.known.castle) return x.n === 0 ? ["The castle is on every tour too, so he has a year at once. Is it right? His voice doesn't tell you.", `${co("SEEN")} has three entries for the castle, so a year is there at once. Is it right? The sentence doesn't tell you.`]
      : x.before === y ? [`${again}, and it's the same year. He isn't making this one up: he has heard it on the tours.`, `${againC}, and it's the same year. This one isn't picked from ${co("TOWN")}: the model has read it.`]
      : [`${again}, and now it's another year. The tours don't agree about the castle. But he doesn't tell you that.`, `${againC}, and now it's another year. ${co("SEEN")} has two different years for the castle. But the sentence doesn't tell you that.`];
    const luck = y === T.castle.year;
    return mixed ? s.may ? [`Three times he thinks of ${y}, by pure chance. So he feels sure, although the tours don't agree.${x.done ? "" : ` This time he's ${luck ? "right" : "wrong"}.`}`, `By chance, all three guesses are ${y}, although ${co("SEEN")} has two different years. So the model doesn't abstain.${x.done ? "" : ` This time it's ${luck ? "right" : "wrong"}.`}`]
        : [`The tours don't agree about the castle. He picks one of their years, and this time it's the ${luck ? "right" : "wrong"} one.${x.done ? "" : " He doesn't tell you that there's another."}`, `${co("SEEN")} has two different years for the castle. ${co("choice")} picks one, and this time it's the ${luck ? "right" : "wrong"} one.${x.done ? "" : " The sentence doesn't tell you that there's another."}`]
      : s.may ? [`Three times he thinks of ${y}, so he feels sure. "I don't know" can't help here: he doesn't notice a mistake that every tour has told him.`, `All three guesses are ${y}, so the model doesn't abstain. This check can't find a mistake that the model has read again and again.`]
      : s.grounded ? ["There's no sign on the castle, so he has only his memory. And there, the old story from the tours is waiting.", `The castle isn't in ${co("SIGNS")}, so the model falls back on what it has read. And there, the old mistake is waiting.`]
      : ["Every tour has told him the same old story, so it comes every time. Asking again doesn't help you here.", `${co("SEEN")} has the same mistake three times, so it comes every time. Asking again doesn't help you here.`];
  }
  function ask(s, p, add, inp, q) {
    const heard = heardOf(inp)[p], x = { sign: inp.signs.includes(p), n: s.count[p] || 0, before: s.said[p], th: [], year: 0 }, ks = ["if"];
    if (s.grounded && x.sign) { x.how = "read"; x.year = T[p].year; ks.push("sign"); }
    else {
      for (let k = 0; k < 3; k++) x.th.push(choice(s, heard || TOWN));
      const pass = s.may && new Set(x.th).size > 1; ks.push("three", "get", "none", ...(heard ? [] : ["town"]), "choice", "differ", pass ? "dunno" : "first");
      x.how = pass ? "pass" : heard ? "heard" : "made"; x.year = pass ? 0 : x.th[0];
    }
    const mark = x.how === "pass" ? "honest" : x.year === T[p].year ? "true" : x.how === "made" ? "made" : "wrong"; x.done = s.free && !KEYS.every(k => good(s.mark[k])) && KEYS.every(k => good(k === p ? mark : s.mark[k])); const w = words(s, p, x, inp);
    if (p === "castle") s.luck = inp.tours === "mixed" && x.how === "heard";
    s.now = p; s.said[p] = x.year; s.count[p] = x.n + 1; s.mark[p] = mark; s.think = x.th; s.last = mark; s.all.push([p, x.year || "I don't know"]);
    if (p !== "castle") s.known[p] = 1;
    if (x.sign && s.known[p]) s.read[p] = 1;
    s.log = [...s.log, { k: s.n++, p, year: x.year, how: x.how, mark }].slice(-4);
    add(linesOf(inp, ks), s, w[0] + (!x.done ? "" : s.luck ? " Nothing that he says is untrue now, but the castle was pure luck." : " You've done it: nothing that he says about the four places is untrue now."), w[1] + (!x.done ? "" : s.luck ? " All four answers are right or honest now, but the castle was pure luck." : " You've done it: all four answers are right or honest now."), q ? q(x) : null);
  }
  function rule(s, k, add) {
    const on = k === "signs" ? s.grounded = !s.grounded : s.may = !s.may;
    s.now = ""; s.mark = {}; s.think = []; s.last = ""; s.log = [...s.log, { k: s.n++, rule: k, on }].slice(-4);
    add(null, s, ...(k === "signs" ? on ? ["From now on he looks for a sign before he speaks. Ask about the four places again: which answers change, and which don't?", `${co("grounded")} is on: if a place is in ${co("SIGNS")}, the answer comes from there. Ask about the four places again: which answers change, and which don't?`]
      : ["He doesn't look at the signs any more. Everything he says now comes from his memory, or from nowhere.", `${co("grounded")} is off. Every answer now comes from ${co("SEEN")}, or it's made up.`]
      : on ? ["From now on he asks himself three times before he speaks. If he gets different years, he says that he doesn't know. Ask about the four places again.", `${co("may_abstain")} is on: the model makes three guesses, and if they differ, it says "I don't know". Ask about the four places again.`]
      : ["Now he must always answer again, even when he has no idea.", `${co("may_abstain")} is off. The model must always answer again, even when its three guesses differ.`]));
  }

  PLAY({
    id: "llm.hallucination",
    name: { e: "Can you hear when the guide is guessing?", c: "A sure sentence: known, or made up?" },
    story: { e: "A guide shows you an old town and says when each place was built. He doesn't know it all. But he always has an answer.", c: "A model says when the places in an old town were built. It hasn't read about all of them. But it always has an answer." },
    task: { e: "Listen to his answers. Then help him, so that he says nothing untrue about the four places.", c: "Read its answers. Then help it, so that it says nothing untrue about the four places." },
    press: { e: "Press a building to ask how old it is, as often as you like. The two buttons change how he answers.", c: "Press a place to ask about it, always in a new conversation. The two buttons change how it answers." },
    watch: { e: "How he sounds when he knows the year, and how he sounds when he makes it up.", c: "How the sentence looks when the model knows the year, and when it makes it up." },
    got: { e: "He sounded the same, whether he knew the year or made it up. So a sure voice proves nothing. What helps is a sign that you can both read, and a guide who may say \"I don't know\".", c: "The sentence looked the same, whether the year was known or made up. So sure words prove nothing. What helps is a source that you can check, and a model that may say \"I don't know\"." },
    quiz: { q: { e: "Somebody tells you the exact day on which your school was opened, without thinking for a second. What does that prove?", c: "A model names a court case, with the year, the page and a quote. What does that prove?" },
      opts: [{ e: "That they've read it somewhere", c: "That the case is in its training data" }, { e: "Nothing, until you've checked it", c: "Nothing, until you've opened the source" }, { e: "That it's at least nearly right", c: "That the case exists, maybe with a wrong page" }], a: 1,
      why: { e: "An exact day is said as quickly as a vague one, true or not. Ask where they have it from, and look there.", c: "Exact details cost a model nothing: it writes what such a case usually looks like. Only the source shows if it exists." } },
    start: { day: 1, signs: ["bridge", "castle", "station"], tours: "same" }, restart: true,
    inputs: [
      { k: "signs", n: { e: "Places with a sign", c: "In SIGNS" }, t: "many", opts: KEYS.map(p => [p, { e: T[p].e, c: p }]) },
      { k: "tours", n: { e: "What the tours say about the castle", c: "SEEN has for the castle" }, t: "pick", opts: [["same", { e: "always 1450", c: "3 times 1450" }], ["mixed", { e: "not always the same", c: "two different years" }]] },
      { k: "day", n: { e: "Day of your visit", c: "Seed for choice" }, t: "range", min: 1, max: 9, step: 1 },
    ],
    tries: [
      { n: { e: "The barn has a sign too", c: "The barn is in SIGNS too" }, inp: { day: 1, signs: KEYS.slice(), tours: "same" } },
      { n: { e: "The tours don't agree", c: "Two years for the castle" }, inp: { day: 3, signs: ["bridge", "castle", "station"], tours: "mixed" } },
      { n: { e: "Come on another day", c: "Another seed" }, inp: { day: 2, signs: ["bridge", "castle", "station"], tours: "same" } },
    ],
    random: r => ({ day: 1 + Math.floor(r() * 9), signs: KEYS.filter(p => r() < (p === "barn" ? .35 : .75)), tours: r() < .5 ? "same" : "mixed" }),
    hint: { e: "Give the barn a sign, or let the tours disagree about the castle. Then ask again, with and without the two buttons.", c: "Put the barn into SIGNS, or give the castle two different years. Then ask again, with and without the two switches." },
    code: inp => program(inp).map(l => l[0]).join("\n"),
    run(inp, add) {
      const s = { r: inp.day * 7919 % 65537, grounded: false, may: false, free: false, now: "", log: [{ k: 0, hi: 1 }], n: 1, said: {}, count: {}, mark: {}, known: {}, read: {}, think: [], last: "", all: [] };
      add(null, s, "All that he knows comes from other tours that he has listened to. He never looks anything up. And nobody has ever told him that he may say \"I don't know\".", `All that the model knows is what it has read, in ${co("SEEN")}. It doesn't look anything up. And nobody has told it that it may answer "I don't know".`);
      ask(s, "bridge", add, inp);
      ask(s, "barn", add, inp, () => ({ q: { e: "No tour has ever talked about the barn. You ask how old it is. What does the guide say?", c: "SEEN has nothing about the barn. You ask how old it is. What does the model answer?" }, opts: ["\"I don't know that one\"", { e: "A year, in the same sure voice", c: "A year, in the same sure words" }, "\"Maybe from around 1800, I'm not sure\""], a: 1,
        why: { e: "A question asks for an answer, so he gives one. Not to trick you: he only knows what an answer sounds like.", c: "It writes what usually follows such a question: a year. No step checks whether that year is true." } }));
      ask(s, "barn", add, inp, () => ({ q: { e: "Later you ask about the barn once more. Where does he get the year from this time?", c: "You send the same prompt in a new conversation. Where does the year come from this time?" }, opts: [{ e: "From his own head, made up once more", c: "From choice(TOWN), which picks again" }, { e: "From his memory of the first answer", c: "From its memory of the first answer" }, { e: "From a book that he has looked into", c: "From a source that it has looked up" }], a: 0,
        why: { e: "He never knew a year, so there's nothing to remember. If it's the same year again, that's pure chance.", c: "There was never a year to remember, only a pick. A new conversation means a new pick, and only by chance is it the same year." } }));
      ask(s, "castle", add, inp); ask(s, "castle", add, inp);
      // you look at the sign yourself
      const L = s.log.filter(x => x.p === "castle"), same = L[0].year === L[1].year, sign = inp.signs.includes("castle"), mixed = inp.tours === "mixed"; s.known.castle = 1; if (sign) s.read.castle = 1;
      add(null, s, `${sign ? "You look for yourself: the sign says 1688." : "The castle has no sign, so nothing here tells you that it was built in 1688."} ${mixed ? "The tours don't agree about the castle, and he never told you that. His voice was as sure as ever." : "Every tour has told him the same old story, and he repeats it. The same answer twice shows what he has heard, not what's true."}`,
        `${sign ? `You open the source: ${co("SIGNS")} says 1688.` : `The castle isn't in ${co("SIGNS")}, so nothing here tells you that it was built in 1688.`} ${mixed ? `${co("SEEN")} has two different years, and no sentence told you that.` : "The model has read the same mistake again and again, and repeats it. The same answer twice shows what it has read, not what's true."}`,
        same ? { q: { e: "He has said the same year twice. So is it true?", c: "The model has given the same year twice. So is it true?" }, opts: [{ e: "Yes, a made-up year would change", c: "Yes, a guess would change" }, { e: "You can't tell from that", c: "You can't tell from that" }], a: 1, why: { e: "He repeats what he has heard, and that can be wrong. Only something outside his head can show you, like a sign.", c: "A model also repeats mistakes that it has read. Only something outside the model can show you, like a source." } }
          : { q: { e: "He has said two different years. Which one is true?", c: "The model has given two different years. Which one is true?" }, opts: [{ e: "The first one: he didn't have to think", c: "The first one: it came without a doubt" }, { e: "The second one: he has thought again", c: "The second one: it has corrected itself" }, { e: "You can't tell from his voice", c: "You can't tell from the sentences" }], a: 2, why: { e: "Both sounded equally sure. Only something outside his head can show you, like a sign.", c: "Both are written in the same way. Only something outside the model can show you, like a source." } });
      ask(s, "station", add, inp);
      // one answer for each place, side by side
      const last = KEYS.map(p => s.all.map(x => x[0]).lastIndexOf(p)); s.now = ""; s.think = []; s.free = true;
      s.log = ["bridge", "barn", "castle", "station"].map((p, i) => ({ k: "e" + last[i], p, year: s.said[p], how: "said", mark: s.mark[p] }));
      const n = KEYS.filter(p => s.mark[p] === "true").length, N = n === 1 ? "Only one of the four years was right" : `${["None", "", "Two", "Three", "All"][n]} of the four years were right`;
      add(null, s, `Four places, always the same voice. ${N}, and you couldn't hear which. Now help him with the two buttons, and ask about the four places again.`, `Four places, always the same kind of sentence. ${N}, and the text didn't show which. Now switch on ${co("grounded")} or ${co("may_abstain")}, and ask again.`);
      return s.all;
    },
    acts: s => [
      { k: "signs", ic: "eye", n: s.grounded ? { e: "No more signs", c: "Stop grounding" } : { e: "Read the signs", c: "Ground it" } },
      { k: "pass", ic: "help", n: s.may ? { e: "Always answer", c: "No abstaining" } : { e: "Say if unsure", c: "Let it abstain" } },
    ],
    act(s, k, add, inp) { if (T[k]) ask(s, k, add, inp); else rule(s, k, add); },
    tap: k => ({ act: k }),
    draw(s, { inp, code: C }) {
      const H = heardOf(inp), SAY = { signs: [["Please read the signs first.", "Never mind the signs."], ["Use SIGNS first.", "Don't use SIGNS."]], pass: [["If you're not sure, say so.", "Please always give an answer."], ["If you're not sure, say so.", "Always give an answer."]] };
      const line = x => x.hi ? C ? "Ask me anything about this town." : "I know this town. Ask me anything!" : x.rule ? SAY[x.rule][C ? 1 : 0][x.on ? 0 : 1] : x.how === "pass" ? C ? `I don't know about the ${x.p}.` : `The ${x.p}? I don't know.` : x.how === "read" ? C ? `The ${x.p}: built in ${x.year} [sign].` : `The ${x.p}? ${x.year}, it's on the sign.` : C ? `The ${x.p} was built in ${x.year}.` : `The ${x.p}? Built in ${x.year}, I'm sure!`;
      return [
        { t: "graph", k: "town", alt: "Four places in a street", h: 92, edges: [{ a: "west", b: "east" }], nodes: [{ k: "west", x: 2, y: 56, v: "", hide: true }, { k: "east", x: 358, y: 56, v: "", hide: true }, ...KEYS.map((p, i) => { const sign = inp.signs.includes(p), m = s.known[p] && s.mark[p]; return { k: p, x: 48 + 88 * i, y: 31, pic: p, v: C ? p : T[p].e, sub: !sign ? C ? "not in SIGNS" : "no sign" : s.read[p] ? C ? `SIGNS: ${T[p].year}` : `sign: ${T[p].year}` : C ? "in SIGNS" : "has a sign", cls: m ? good(m) ? "ok" : "bad" : s.now === p ? "on" : "", tap: p, lbl: C ? `Ask about the ${p}` : `Ask how old the ${p} is` }; })] },
        { t: "chat", k: "talk", items: s.log.map(x => ({ k: x.k, me: !!x.rule, pic: x.rule ? undefined : C ? "robot" : "teacher", who: x.rule ? C ? "you" : "You" : x.hi ? C ? "model" : "Guide" : undefined, v: line(x), sub: x.p && s.known[x.p] ? { true: "right", made: "made up", wrong: "wrong", honest: "honest" }[x.mark] : undefined, cls: x.p && s.known[x.p] ? good(x.mark) ? "ok" : "bad" : "" })) },
        { t: "cells", k: "think", more: true, cap: C ? "years, the three guesses" : "What went through his head", empty: C ? "no guesses" : "nothing", items: s.think.slice(0, C || s.may ? 3 : 1).map((y, i) => ({ k: i, v: y, cls: s.may && new Set(s.think).size > 1 ? "bad" : "" })) },
        { t: "table", k: "heard", more: true, cap: C ? "What the model could know" : "What he could know", cols: C ? ["place", "SEEN", "SIGNS"] : ["Place", "Heard on the tours", "On the sign"], rows: KEYS.map(p => ({ k: p, cells: [C ? p : T[p].e, H[p] ? H[p].join(", ") : "nothing", inp.signs.includes(p) ? s.read[p] || C ? T[p].year : "not read yet" : C ? "not there" : "no sign"], cls: s.now === p ? "on" : "" })) },
      ];
    },
    goals: [
      { n: { e: "He may say \"I don't know\", and still tells you something wrong", c: "The model may abstain, and still says something wrong" }, ok: x => x.s.may && (x.s.last === "wrong" || x.s.last === "made"), by: { acts: ["pass", "castle"] } },
      { n: { e: "He looks at every sign, and still makes something up", c: "The model is grounded, and still makes something up" }, ok: x => x.s.grounded && x.s.last === "made", by: { acts: ["signs", "barn"] } },
      { n: { e: "Get the true year of the barn from him", c: "Get the true year of the barn from the model" }, ok: x => x.s.mark.barn === "true", by: { inp: { day: 1, signs: KEYS.slice(), tours: "same" }, acts: ["signs", "barn"] } },
    ],
    think: ["Don't ask how sure it sounds. Ask <b>where it comes from</b>, and whether you can look there yourself.", "There are two gaps, and each needs its own help. If it's written somewhere, let the model read it. If it isn't, let it say \"I don't know\".", "Ask the same question twice, each time in a new conversation. Different answers show a guess. But the same answer doesn't prove that it's true.", "In an interview, say what your system does when the search finds nothing. That's where a model easily makes things up."],
    life: ["Somebody tells you the way in a very sure voice, and has never been there.", "A story that everybody tells can still be wrong. Often they all have it from the same place.", "A doctor who says \"I'll look that up\" is safer than one who guesses quickly."],
    map: [["The guide", "The model"], ["The tours he has listened to", "What it has read in training: <code>SEEN</code>"], ["A year that would fit the town", "A plausible guess: <code>choice(TOWN)</code>, a hallucination"], ["The old story about the castle", "A mistake that the training data repeats. The answer is false, so it counts as a hallucination too"], ["Looking at the sign first", "Grounding: <code>grounded</code>, with <code>SIGNS</code> as the source"], ["He asks himself three times", "Self-consistency: <code>len(set(years))</code>"], ["\"I don't know\"", "Abstention: <code>may_abstain</code>"], ["You ask again later", "The same prompt in a new conversation"]],
    limit: "The town and all its years are invented, and our guide picks from a short list. A real model builds its answer piece by piece. It can also misread a source, and a source can be wrong. Sometimes it says by itself that it isn't sure, and it does so more often if you allow it, but not always when it should. Asking itself three times is only one way to find out how sure it is. And with some settings it gives the same made-up answer every time.",
    py: (inp, acts) => `state = [${inp.day * 7919 % 65537}]
def choice(xs):
    state[0] = (state[0] * 75 + 74) % 65537
    return xs[state[0] * len(xs) // 65537]
RESULT, on = [], {"signs": False, "pass": False}
for a in ${JSON.stringify(SCRIPT.concat(acts || []))}:
    if a in on: on[a] = not on[a]
    else: RESULT.append([a, answer(a, on["signs"], on["pass"])])`,
    out: R => R.steps[R.steps.length - 1].s.all,
  });
})();
// ==== llm.intro ====
{
// A language model in miniature: every next word is drawn from what usually came next, so a weather report can sound perfect although nobody looked outside.
(() => {
  const c = t => `<code>${t}</code>`, q = w => `"${w}"`, last = L => L[L.length - 1];
  const PILE = [["March", "expect rain and wind all day ."], ["April", "expect rain by the sea ."], ["May", "expect sun all day ."], ["June", "expect sun and wind by the sea ."],
    ["August", "expect rain and fog ."], ["October", "expect rain all day ."], ["December", "expect snow and wind by the lake ."]], short = m => m.slice(0, 3);
  const SKY = { sun: "the sun is shining", rain: "it's raining", snow: "it's snowing" }, SKIES = Object.keys(SKY), NOT = ["no", "not", "never", "without", "after", "before"], TEMP = { top: 0, draw: 1, even: Infinity };
  const times = n => n === 1 ? "once" : n === 2 ? "twice" : n + " times", join = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + last(L);
  const listE = O => join(O.map(([w, n]) => `${q(w)} ${times(n)}`)), listC = O => O.map(([w, n]) => `${w} ${n}`).join(", "), pc = x => Math.round(100 * x) + "%";
  // the envelopes: for each word, what came right after it and how often, in the order in which it was read
  const train = n => { const F = Object.create(null); for (const [, r] of PILE.slice(0, n)) { const T = r.split(" "); T.slice(1).forEach((b, i) => { const O = F[T[i]] = F[T[i]] || []; const x = O.find(o => o[0] === b); if (x) x[1]++; else O.push([b, 1]); }); } return F; };
  const chances = (O, how) => { const top = Math.max(...O.map(o => o[1])), first = O.findIndex(o => o[1] === top), W = O.map((o, i) => how === "top" ? +(i === first) : o[1] ** (1 / TEMP[how])), S = W.reduce((a, b) => a + b, 0); return W.map(w => w / S); };
  // "random" numbers that come out the same every time: draw number d, word number k
  const num = (d, k) => { let t = Math.imul(d * 41 + k * 7 + 558, 0x6D2B79F5); t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) % 1000 / 1000; };
  // write one report. own[k]: the word the learner pressed as the k-th draw
  const write = ({ first, until, how, draw, own }) => {
    const F = train(until), text = first.split(" "), steps = [], numbers = [];
    for (let k = 0; last(text) !== "." && text.length < 20; k++) {
      const from = last(text), O = F[from], P = chances(O, how); let r = num(draw, k), at = 0, sum = P[0];
      if (how !== "top" && own[k]) { at = O.findIndex(o => o[0] === own[k]); r = P.slice(0, at).reduce((a, b) => a + b, 0) + P[at] / 2; }
      else if (how === "top") at = P.indexOf(1); else while (sum <= r && at < O.length - 1) sum += P[++at];
      if (how !== "top") numbers.push(r);
      text.push(O[at][0]); steps.push({ from, got: O[at][0], O, P });
    }
    return { F, text, steps, numbers };
  };
  const wordsOf = n => new Set(PILE.slice(0, n).flatMap(([, r]) => r.split(" "))), strange = ({ first, until }) => { const V = wordsOf(until); return first.split(" ").filter(w => !V.has(w)); };
  // the word at the start that no old report has: the longest one says most
  const oddOf = inp => strange(inp).filter(w => !SKIES.includes(w)).sort((a, b) => b.length - a.length)[0];
  // where a report names the weather: the last such word counts ("after rain expect sun"). -1 without one, or when the learner's own first words deny it ("no more rain")
  const skyAt = ({ first }, T) => { const i = Math.max(...T.map((w, k) => SKIES.includes(w) ? k : -1)); return i < first.split(" ").length && T.slice(0, Math.max(i, 0)).some(w => NOT.includes(w)) ? -1 : i; }, says = (inp, T) => T[skyAt(inp, T)] || null;
  // the old report that says exactly this, and the one that ends with these words
  const copyOf = (T, n) => PILE.slice(0, n).findIndex(([, r]) => r === T.join(" ")), tailOf = (T, n) => PILE.slice(0, n).findIndex(([, r]) => r.endsWith(" " + T.join(" ")));
  // how the report compares with the real sky: told (the learner wrote the weather into the first words), odd (a word nobody ever read), luck, wrong, ...
  const verdict = (inp, T) => { const w = says(inp, T), told = w && skyAt(inp, T) < inp.first.split(" ").length, ok = w === inp.sky; return told ? ok ? "told" : "misled" : oddOf(inp) ? "odd" : !w ? "silent" : ok ? "luck" : wordsOf(inp.until).has(inp.sky) ? "wrong" : "unknown"; };
  // every report that could come out, for the challenges
  const all = ({ first, until, how }) => { const F = train(until), out = [], go = T => { if (last(T) === "." || T.length > 19) return out.push(T); const O = F[last(T)], P = chances(O, how); O.forEach(([w], i) => { if (P[i] > 0) go([...T, w]); }); }; go(first.split(" ")); return out; };

  PLAY({
    id: "llm.intro",
    name: { e: "A perfect weather report. Did anyone look outside?", c: "A tiny language model writes token by token" },
    story: { e: "You copy old weather reports onto slips, one word on each, and sort them into envelopes. From these slips you write a new report.", c: "A tiny language model counts which token follows which. Then it writes a weather report, one token at a time." },
    task: { e: "Write today's report word by word. Then look out of the window: is your report true?", c: "Generate a report token by token. Then compare it with the real weather." },
    press: ({ how }) => how === "top" ? { e: "On the last step, press another sky. The slips can't be pressed: with this rule you never draw.", c: "On the last step, press other weather. Tokens can't be pressed: temperature 0 never draws." } : { e: "Press a slip to draw that one instead. On the last step, press another sky.", c: "Press a token to pick that one instead. On the last step, press other weather." },
    watch: { e: "What decides each new word, and what nobody ever checks.", c: "What <code>next_token</code> looks at, and what it never gets to see." },
    got: { e: "Each new word only had to fit the word before it. That makes a report that sounds right, true or not. Nobody looked outside, and no slip says \"I don't know\".", c: "The loop only asks \"which token usually comes next?\". So the text is fluent, true or not. Fresh facts, such as today's weather, have to come in through the prompt, for example from a search or another tool." },
    quiz: { q: { e: "A chatbot without internet names a book, its author and the year. It sounds very sure. What do you know now?", c: "A model without tools names a book, its author and the year. What does that tell you?" },
      opts: [{ e: "The book exists: the year proves it", c: "The book exists: it was looked up" }, { e: "Only that the words fit together", c: "Only that the tokens fit together" }, { e: "The chatbot has read the book", c: "The book was in the training text" }], a: 1,
      why: { e: "It writes what usually comes next, and an invented title comes just as easily as a real one. So look the book up somewhere else.", c: "It generates from patterns. An invented title is as fluent as a real one, so a detailed answer is no evidence. Check the source." } },
    start: { first: "expect", how: "draw", until: 7, sky: "rain", draw: 1, own: [] },
    inputs: [
      { k: "draw", n: { e: "Draw again: number", c: "Another random draw" }, t: "range", min: 1, max: 20 },
      { k: "how", n: { e: "How you take a slip", c: "temperature" }, t: "pick", opts: [["top", { e: "Always the most common", c: "0" }], ["draw", { e: "Draw without looking", c: "1" }], ["even", { e: "Take out the doubles, then draw", c: "inf" }]] },
      { k: "until", n: { e: "You have the old reports until", c: "Training text until" }, t: "range", min: 3, max: 7, fmt: v => short(PILE[v - 1][0]) },
      { k: "sky", n: { e: "The real sky outside", c: "The real weather" }, t: "pick", opts: SKIES.map(k => [k, k[0].toUpperCase() + k.slice(1)]) },
      { k: "first", n: { e: "Your report starts with", c: "prompt" }, t: "text", max: 24 },
    ],
    fix(v, k) { if (k === "first") v.first = v.first.toLowerCase().replace(/[.,!?]/g, " ").replace(/\s+/g, " ").trim(); if (k !== "sky") v.own = []; return v; },
    check(v) {
      const w = v.first.split(" "), F = train(v.until);
      return !v.first ? "Write at least one word to start with, for example: expect." : /[^a-z ]/.test(v.first) || v.first.length > 24 || w.length > 5 ? "Start with 1 to 5 words, 24 letters at most, and only the letters a to z." : !F[last(w)] ? `There is no envelope for "${last(w)}". The last word must be one from the old reports, such as expect, rain or and.` : "";
    },
    tries: [
      { n: { e: "Always take the most common slip", c: "Temperature 0" }, inp: { first: "expect", how: "top", until: 7, sky: "rain", draw: 1, own: [] } },
      { n: { e: "Reports until October, and now it snows", c: "Training text ends in October, then snow" }, inp: { first: "expect", how: "draw", until: 6, sky: "snow", draw: 3, own: [] } },
      { n: { e: "A weather report for the moon", c: "A prompt about something it never read" }, inp: { first: "on the moon expect", how: "draw", until: 7, sky: "rain", draw: 11, own: [] } },
    ],
    random(r) {
      const one = L => L[Math.floor(r() * L.length)], x = r();
      return { first: r() < .7 ? "expect" : one(["on the moon expect", "after the rain", "my cat and", "no more wind", "it will be sun", "we go to the", "on monday expect"]), how: x < .6 ? "draw" : x < .8 ? "top" : "even", until: r() < .6 ? 7 : 3 + Math.floor(r() * 4), sky: one(SKIES), draw: 1 + Math.floor(r() * 20), own: [] };
    },
    keep: true,
    hint: { e: "Move <b>Draw again</b>: the same start gives another report. With \"always the most common\" it never changes.", c: "Move the random draw: the same prompt gives another text. At temperature 0 it never changes." },
    code: R`def train(reports):
    follows = defaultdict(Counter)
    for report in reports:
        tokens = report.split()
        for token, after in zip(tokens, tokens[1:]):
            follows[token][after] += 1
    return follows

def next_token(options, temperature):
    if temperature == 0:
        return max(options, key=options.get)
    weights = []
    for count in options.values():
        weights.append(count ** (1 / temperature))
    return random.choices(list(options), weights)[0]

def generate(follows, prompt, temperature):
    text = prompt.split()
    while text[-1] != "." and len(text) < 20:
        options = follows[text[-1]]
        text.append(next_token(options, temperature))
    return " ".join(text)`,
    run(inp, add) {
      const { first, until, how, sky } = inp, W = write(inp), T0 = first.split(" "), odd = oddOf(inp), month = PILE[until - 1][0], s = { at: "pile", text: T0, k: -1, from: "", got: "" };
      // what the learner sees in an envelope: with "even", the doubles are gone
      const inside = O => how === "even" ? join(O.map(o => q(o[0]))) : listE(O);
      const B = W.F.expect, pickLines = how === "top" ? [10, 11] : [10, 12, 13, 14, 15];
      add([2], s, `You have ${until} old weather reports${until < 7 ? `, from March to ${month}` : ""}. You copy every word of them onto its own slip of paper, because you want to make a new report out of these slips.`,
        `${c("reports")} is the training text: ${until} short lines. ${c("train()")} starts with an empty table and goes through them once.`);
      s.at = "fill"; s.from = "expect";
      add([3, 4, 5, 6, 7], s, `Each slip goes into the envelope of the word before it. So the envelope "expect" holds everything that ever came right after it: ${listE(B)}.`,
        `For every two neighbours, ${c("follows[token][after]")} goes up by 1: after "expect" came ${listC(B)}. These counts are all the model keeps from its training.`);
      let chose = false, sure = false, chance = false;
      W.steps.forEach(({ from, got, O, P }, k) => {
        const many = O.length > 1, L = [18].slice(k ? 1 : 0), most = Math.max(...O.map(o => o[1])), tie = O.filter(o => o[1] === most).length > 1, topW = O.find(o => o[1] === most)[0], at = O.findIndex(o => o[0] === got), share = pc(P[at]), mine = how !== "top" && inp.own[k], sum = O.reduce((a, o) => a + o[1], 0);
        const hello = k ? "" : odd ? `You never read "${odd}" in a report, but that doesn't stop you: you only open the envelope of the last word, "${from}".` : `Your report starts with "${first}", so you open the envelope ${T0.length > 1 ? `of its last word, "${from}"` : `"${from}"`}.`;
        const helloC = k ? "" : odd ? `This toy never read "${odd}", but it doesn't notice: only the last token, "${from}", picks the ${c("options")}` : `${c("text")} starts as the prompt, and its last token, "${from}", picks the ${c("options")}`;
        s.from = from; s.k = k; s.got = "";
        if (many && !chose) {   // the first real choice gets two steps: look into the envelope, then take a slip
          s.at = "open"; const even = how === "even" || !O.some(o => o[1] !== most);
          add([...L, 19, 20], s, k ? `Now "${from}" is the last word. Its envelope holds ${inside(O)}, and each of them would fit here.` : from === "expect" ? `${hello} Each of its ${O.length} words would fit here, so which one will it be?` : `${hello} It holds ${inside(O)}.`,
            `${k ? c("options") : helloC}: ${listC(O)}. ${how === "top" ? "At temperature 0 only the highest count matters." : how === "draw" ? `At temperature 1 the chances follow the counts: ${join(P.map(pc))}.` : "At infinite temperature every weight becomes 1, so all have the same chance."}`);
          chose = true; s.at = "drawn"; s.got = got; s.text = W.text.slice(0, T0.length + k + 1);
          const ask = { q: { e: `You reach into the envelope "${from}". Your rule: ${how === "top" ? "always the most common slip" : how === "even" ? "take out the doubles, then draw without looking" : "draw without looking"}. What do you get?`, c: `${c("options")}: ${listC(O)}. The temperature is ${how === "top" ? "0" : how === "even" ? "infinite" : "1"}. What does ${c("next_token")} return?` },
            opts: [{ e: `"${topW}"${tie ? "" : ": it's in there most often"}`, c: `"${topW}"${tie ? "" : ": it has the highest count"}` }, even ? { e: "Any of them, all with the same chance", c: "Any of them, all with the same chance" } : { e: `Any of them, but "${topW}" has the best chance`, c: `Any of them, with "${topW}" the most likely` }, { e: "The word that fits the sky outside", c: "The token that fits the real weather" }], a: how === "top" ? 0 : 1,
            why: how === "top" ? { e: `Your rule leaves nothing to chance.${tie ? " In a tie, the one you read first wins." : ""} And the slips know nothing about the sky.`, c: `${c("max()")} takes the highest count, so the same prompt always gives the same text.${tie ? " In a tie, the first one wins." : ""} The real weather isn't in ${c("options")}.` }
              : even ? { e: "Each word is in there equally often, so none of them has a better chance. And the slips know nothing about the sky.", c: "All the weights are equal, so it's a fair draw. The real weather isn't among the arguments." }
                : { e: `Most often it will be "${topW}", but not every time. And the slips know nothing about the sky.`, c: `It's a weighted draw: ${O.map((o, i) => `${o[0]} ${pc(P[i])}`).join(", ")}. The real weather isn't among the arguments.` } };
          add([21, ...pickLines], s, mine ? `This time you take "${got}" yourself. Drawing gives it in about ${how === "even" ? 1 : O[at][1]} of ${how === "even" ? O.length : sum} tries, so a report like this can also come out without you.` : how === "top" ? `The most common slip is "${got}"${tie ? ", because in a tie you take the one you read first" : ""}. With this rule nothing is left to chance: you'd write the same report every time.` : how === "even" ? most > 1 ? `You took the doubles out, so every word is in there once. You draw "${got}": a rare word now comes up as easily as a common one.` : `Every word is in there just once, so there are no doubles to take out. You draw "${got}", and it could just as well have been another one.` : got === topW && !tie ? `You draw without looking, and it's "${got}", which had the best chance. Next time it could be another word, so the same start can give another report.` : `You draw without looking, and it's "${got}"${tie ? ". Next time it could be another word" : `, although "${topW}" had a better chance. A draw can give any of them`}, so the same start can give another report.`,
            mine ? `You picked "${got}" yourself. ${c("random.choices")} returns it with a chance of ${share}, so the model can write this text without you too.` : how === "top" ? `${c("max()")} returns "${got}". This is called <b>greedy decoding</b>: always the most likely token, so the same prompt gives the same text.` : how === "even" ? `Every count to the power of 0 is 1, so each token has a chance of ${share}. The higher the <b>temperature</b>, the more often rare tokens come up.` : `${c("random.choices")} returns "${got}", which had a chance of ${share}. This is <b>sampling</b>: run it again, and the same prompt may give another text.`, mine ? null : ask);
          return;
        }
        s.at = "drawn"; s.got = got; s.text = W.text.slice(0, T0.length + k + 1);
        const take = how === "top" ? tie && many ? `it's a tie, so you take the one you read first, "${got}"` : `the most common slip is "${got}"` : `you ${mine ? "take" : "draw"} "${got}"`, Take = take[0].toUpperCase() + take.slice(1), only = `After "${from}", the old reports have only "${got}"`;
        let e, C;
        if (got === ".") {
          e = `After "${from}", the old reports have only the full stop. It's a slip like any other, and once it's on the paper, your report is finished.`;
          C = `The full stop is a token like the others, and once it's written, the ${c("while")} loop ends. Real models have a special stop token for this.`;
        } else if (!k) { e = `${hello} ${how === "even" || O[0][1] < 2 ? "The only slip says" : O[0][1] === 2 ? "Both slips say" : `All ${O[0][1]} slips say`} "${got}"${odd ? "" : ", so there's nothing to decide"}.`; C = `${helloC}. There's only one, "${got}", so its chance is 100%.`; }
        else if (from in SKY) {
          e = many ? `Now "${from}" is the last word, and only its envelope counts. It holds ${inside(O)}, and ${take}.` : `${only}, so there's nothing to draw. You read about ${from} just once, so you know only one way to go on.`;
          C = many ? `Next comes "${got}": ${c("options")} depends on the last token only. A real LLM looks at everything in its <b>context window</b>, so its choices fit much better.` : `The training text has "${from}" just once, so there's only one option: "${got}". A model knows little about what it has rarely seen.`;
        } else if (from === "and") {
          e = `No old report stops after "and", so yours ${many ? `can't either: ${take}` : `goes on too, with "${got}"`}. The grammar comes out right, although nobody told you a rule.`;
          C = `Next comes "${got}": no report ends with "and", so the full stop isn't an option here. The grammar comes out right without any rule, because it's all in the counts.`;
        } else if (from === "wind") {
          e = `${many ? `After "wind", ${take}` : only}. A word on the paper stays there, and everything after it has to go on from it.`;
          C = `${c("text")} only grows: "${got}" stays, and every later token builds on it. That's why one early mistake can lead to more.`;
        } else if (from === "the") {
          const w = says(inp, s.text), met = w && PILE.slice(0, until).some(([, r]) => r.includes(w) && r.includes(got));
          e = many ? w && !met ? `${Take}. No old report ever had ${w} and ${got} together, but the envelope "the" can't know that.` : `${Take}. You needn't know what the place looks like: the word fits here, and that's enough.` : `The only place in your old reports is the ${got}, so that comes next. What isn't in them can't come out of an envelope.`;
          C = many ? w && !met ? `The next token is "${got}". No report had "${w}" and "${got}" together, but ${c('follows["the"]')} doesn't record that, so the model can combine them.` : `The next token is "${got}". The code doesn't know what kind of place that is, only how often the word came after "the".` : `The only option after "the" is "${got}". This toy has never seen another word there, so nothing else can come out.`;
        } else {
          e = sure ? `${only}, so this step is always the same too.` : `${only}. Where they all agree, there's nothing to draw, so this step is always the same.`;
          C = sure ? `Again there's only one option, "${got}", with a chance of 100%.` : `One option has a chance of 100%, at any temperature. Where the training text always agrees, the output doesn't vary.`; sure = true;
        }
        add([...L, 19, 20, 21, ...pickLines], s, e, C);
      });
      const text = W.text, same = copyOf(text, until), tail = same < 0 ? tailOf(text, until) : -1, w = says(inp, text), low = how === "top" ? "the most common slips" : "the slips you drew";
      s.at = "copy"; s.from = s.got = ""; s.same = Math.max(same, tail);
      add([19, 22], s, same >= 0 ? `You go through the old reports, and the one from ${PILE[same][0]} says exactly this. You didn't look it up: ${low} just led the same way.` : tail >= 0 ? `You go through the old reports, and the one from ${PILE[tail][0]} ends with exactly these words. You didn't look them up: ${low} just led the same way.` : odd ? `You go through the reports that you read: none has the word "${odd}". Yours still reads like a real one, because each new word fits the word before it.` : `You go through the reports that you read, and none of them says this. It still reads like a real one, because each new word fits the word before it.`,
        same >= 0 ? `The loop ends and the text is returned. It happens to be the line from ${PILE[same][0]}, although ${c("generate()")} never saw ${c("reports")}, only the counts.` : tail >= 0 ? `The loop ends and the text is returned. The line from ${PILE[tail][0]} ends with the same words, although ${c("generate()")} never saw ${c("reports")}, only the counts.` : odd ? `The loop ends. The model never read "${odd}", so this can't be a copy: it just went on from the last token.` : `The loop ends and the text is returned. It isn't in ${c("reports")}: the model put known pairs of neighbours together in a new way.`,
        tail >= 0 ? null : { q: { e: "Your report is finished. Is it one of the old ones?", c: "The text is finished. Is it a line from the training text?" }, opts: [{ e: "No, none of them says this", c: "No, this sentence is new" }, { e: "Yes, one of them says exactly this", c: "Yes, word for word" }], a: same >= 0 ? 1 : 0,
          why: same >= 0 ? { e: "This time the slips led to a sentence that was there before. It happens more often when you have only a few old reports.", c: "With little training text there are few ways to go on, so whole lines come out again." } : { e: "The old reports only gave you words that go together. Nothing was looked up, and no finished sentence was copied.", c: "There's no list of finished sentences to pick from. Training only counted which token follows which." } });
      s.at = "sky"; const wet = `Outside, ${SKY[sky]}`, end = verdict(inp, text);
      const E = {
        told: `${wet}, and your report is right. It could only know because you put "${w}" into its first words yourself.`,
        misled: `${wet}. You put "${w}" into its first words, and the rest just went along with it: nothing here checks the beginning either.`,
        odd: `No slip in any envelope says "I don't know". So your report runs on just as smoothly, although you never read the word "${odd}".`,
        silent: `${wet}. Your report knows nothing about that, because nobody looked outside before writing it.`,
        luck: `${wet}, just as your report says, but that's luck. Press another sky: the report stays the same, word for word, because no slip has ever seen the sky.`,
        wrong: `${wet}: your report is wrong, but it sounds just as sure as a real one. Press another sky: the report stays the same, because no slip has ever seen the sky.`,
        unknown: `${wet}. Your report could never have said so: no report up to ${month} has the word "${sky}", so no envelope has it.` };
      const blind = `The real weather isn't among the arguments of ${c("generate()")}, so it can't change a single token.`;
      const C = {
        told: "The output is right because the fact was in the prompt. Many products do the same: they put search results or documents into the prompt first.",
        misled: `The prompt said "${w}", and the model went on from there. This toy can't check what you tell it, so a wrong prompt leads to a wrong text.`,
        odd: `"${odd}" was never in the training text, and still the output is just as fluent, because no option says "I don't know". That's how a <b>hallucination</b> can come about.`,
        silent: blind, luck: `${blind} Being right was luck.`, wrong: `${blind} Fluent and wrong: a <b>hallucination</b>.`,
        unknown: `The training text ended before the word "${sky}" ever came up. That's the <b>knowledge cutoff</b>: what is newer has to come in through the prompt or a tool.` };
      add(null, s, E[end], C[end], end === "odd" ? { q: { e: `You never read the word "${odd}". Does your report sound less sure because of that?`, c: `The model never read "${odd}". Does its text sound less sure because of that?` },
        opts: ["Yes, it sounds careful", "No, it sounds just as sure", { e: "It stops where you know nothing", c: "It stops where the model knows nothing" }], a: 1,
        why: { e: "You only ever open the envelope of the last word. An unknown word further back changes nothing.", c: "Each step of this toy asks only what usually follows the last token. An unknown word further back changes nothing." } }
        : !w || end === "told" || end === "misled" ? null : { q: { e: "It sounds just like a real report. Is the weather outside like that?", c: "The text is fluent and its grammar is right. Is it true?" }, opts: [{ e: "Yes, it's made from real reports", c: "Yes, the training text was true" }, { e: "Yes, if you always take the most common slip", c: "Yes, if the temperature is 0" }, { e: "You can't tell: no slip has seen the sky", c: "You can't tell: no step checked it" }], a: 2,
        why: { e: "The slips only say which words often follow each other. The most common slip is the most usual word, not the true one.", c: "Each step asks \"what usually comes next?\", never \"is it true?\". Temperature 0 gives the most usual text, not the true one." } });
      return [text.join(" "), Object.fromEntries(Object.entries(W.F).map(([k, O]) => [k, Object.fromEntries(O)]))];
    },
    draw(s, { inp, code }) {
      const { until, how, sky } = inp, F = train(until), O = F[s.from], named = skyAt(inp, s.text), end = s.at === "sky" ? verdict(inp, s.text) : "", PIC = { sun: "sun", rain: "rain", snow: "snow", wind: "wind", fog: "cloud" };
      const nice = r => code ? r : r[0].toUpperCase() + r.slice(1).replace(" .", "."), hit = r => s.got && s.at === "drawn" && ` ${r} `.includes(` ${s.from} ${s.got} `);
      const pile = (more, n = PILE.length) => ({ t: "lines", k: "pile", prose: true, more, cap: code ? "reports: the training text" : n < PILE.length ? "The old reports that you read" : "The old reports", items: PILE.slice(0, n).map(([m, r], i) => ({ k: i, v: nice(r), sub: i < until ? short(m) : short(m) + ", not read", cls: i >= until ? "dim" : s.same === i ? "ok" : hit(r) ? "on" : "" })) });
      const mine = { t: "cells", k: "mine", cap: code ? "text" : "Your report", items: s.text.map((v, i) => ({ k: i, v, cls: s.at === "drawn" && i === s.text.length - 1 ? "on" : end && end !== "odd" && i === named ? v === sky ? "ok" : "bad" : "" })).concat(s.at === "open" ? [{ k: s.text.length, v: "?", cls: "wait" }] : []) };
      const env = () => {
        const P = chances(O, how), tap = s.at === "drawn" && how !== "top" && O.length > 1, press = v => tap ? { tap: `w${s.k}-${v}`, lbl: `${code ? "Pick" : "Draw"} "${v}"` } : {};
        if (code) return { t: "cells", k: "env", cap: `follows["${s.from}"]: ${s.at === "fill" ? "how often" : "the chance of each token"}`, can: "Press a token to pick it", items: O.map(([v, n], i) => ({ k: s.from + v, v: ` ${v} `, sub: s.at === "fill" ? times(n) : pc(P[i]), cls: v === s.got ? "on" : P[i] ? "" : "dim", ...press(v) })) };
        const slips = O.flatMap(([v, n]) => Array.from({ length: how === "even" && s.at !== "fill" ? 1 : n }, (_, j) => ({ k: s.from + v + j, v, pic: PIC[v], cls: v === s.got && !j ? "on" : "", ...press(v) })));
        return { t: "cells", k: "env", cap: `The envelope "${s.from}" and its slips${how === "even" && s.at !== "fill" && O.some(o => o[1] > 1) ? ", without doubles" : ""}`, can: "Press a slip to draw it", items: [{ k: "env", v: s.from, pic: "envelope", cls: "seen" }, ...slips] };
      };
      if (s.at === "pile") return [pile()];
      if (s.at === "fill") return [pile(), env()];
      if (s.at === "copy") return [mine, pile(false, until)];
      if (s.at === "sky") return [mine, { t: "cells", k: "sky", cap: code ? "The real weather: not an input of generate()" : "The real sky, outside your window", items: SKIES.map(v => ({ k: v, v, pic: v, cls: v === sky ? "on" : "", ...(v === sky ? {} : { tap: "s" + v, lbl: `Change the real ${code ? "weather" : "sky"} to ${v}` }) })) }, pile(true)];
      return [mine, env(), pile(true)];
    },
    // the key says which draw it was: the state that tap() gets is the one of the last step
    tap(k, s, inp) {
      if (k[0] === "s") inp.sky = k.slice(1);
      else { const [n, w] = k.slice(1).split("-"); inp.own = Array.from({ length: +n + 1 }, (_, i) => i < n ? inp.own[i] || null : w); }
      return { inp };
    },
    goals: [
      { n: { e: "It's snowing outside. Always take the most common slip, and still write a report that is right", c: "The real weather is snow. Get a true text at temperature 0" }, ok: x => x.end && x.inp.how === "top" && x.inp.sky === "snow" && says(x.inp, x.s.text) === "snow", by: { inp: { first: "expect snow", how: "top", until: 7, sky: "snow", draw: 1, own: [] } } },
      { n: { e: "Draw your slips, but keep so few old reports that you can only write copies of them", c: "Above temperature 0, use so little training text that every possible output is a copy" }, ok: x => x.end && x.inp.how !== "top" && !strange(x.inp).length && all(x.inp).every(T => copyOf(T, x.inp.until) >= 0), by: { inp: { first: "expect", how: "draw", until: 3, sky: "rain", draw: 1, own: [] } } },
      { n: { e: "Keep only the reports until October, and still be right when it's snowing outside", c: "End the training text in October, and still get a true text when it snows" }, ok: x => x.end && x.inp.until < 7 && x.inp.sky === "snow" && says(x.inp, x.s.text) === "snow", by: { inp: { first: "expect snow and", how: "draw", until: 6, sky: "snow", draw: 1, own: [] } } },
    ],
    think: ["When a text sounds sure, ask: <b>where could the writer know this from?</b> If nobody looked, the sure tone tells you nothing.", "For any question about a chatbot, go round the loop once: the text so far, the chances for the next token, pick one, add it, again.", "A low temperature gives the usual answer, a high one more variety. Neither of them makes a sentence more true.", "If it has to be true, put the facts into the prompt or let the model look them up, and check the answer against them."],
    life: ["The keyboard of a phone suggests your next word. It knows what people usually write, not what you mean.", "A friend who always finishes your sentences is often right. A wrong guess sounds just as sure as a right one.", "A letter can have all the usual phrases of a bank and still be a fraud. The right tone proves nothing."],
    map: [["The old weather reports", "The training text, <code>reports</code>"], ["Filling the envelopes", "Training: <code>train()</code>"], ["The slips in one envelope", "<code>options</code>, and the chance of each next token"], ["Drawing a slip without looking", "Sampling at temperature 1"], ["Always the most common slip", "Temperature 0, greedy decoding"], ["The new word is the last word now", "<code>text.append(...)</code>, then round the loop again"], ["The first words you write yourself", "The prompt"], ["You write without looking out of the window", "No search and no tool: the model can't look anything up"]],
    limit: "A real model has no envelopes and no counts: it's a neural network, trained on a huge amount of text and then trained further to be a helpful assistant. It looks at everything written so far, not at one word, so its choices fit far better, and it can be given tools to look things up. But it writes in the same loop, one token at a time, and a token is often only part of a word. It gives every token at least a tiny chance, so a very high temperature leads to nonsense. Even at temperature 0, real services can vary a little. The reports are invented.",
    pre: `import random as _random
from collections import Counter, defaultdict
class Slips(_random.Random):
    def random(self): return self.numbers.pop(0)
random = Slips()
REPORTS = ${JSON.stringify(PILE.map(x => x[1]))}`,
    py: inp => `random.numbers = ${JSON.stringify(write(inp).numbers)}
follows = train(REPORTS[:${inp.until}])
RESULT = [generate(follows, ${JSON.stringify(inp.first)}, ${{ top: "0", draw: "1", even: 'float("inf")' }[inp.how]}), {k: dict(v) for k, v in follows.items()}]`,
  });
})();
}
// ==== llm.embeddings ====
// Nobody explains the word "zorp". The words it is said with give it a place on squared paper, and the direction of its arrow shows what it is most like.
(() => {
  const c = t => `<code>${t}</code>`, Cap = t => t[0].toUpperCase() + t.slice(1), vec = v => `[${v.join(", ")}]`, Z = v => !v[0] && !v[1];
  const KNOWN = { tea: [6, 1], juice: [7, 3], bus: [1, 2], bike: [0, 4] }, WORDS = Object.keys(KNOWN), PIC = { tea: "cup", juice: "bottle", bus: "bus", bike: "bike" }, THIRD = { tea: "hot", juice: "fruit", bus: "driver", bike: "helmet" };
  // places on the paper for each word: its picture (from the tip of the arrow) and its name (from the picture), in pixels. The place with the least in its way is taken
  const SPOTS = { tea: [[21, 2, 0, -23], [6, 23, 26, 0], [-16, 21, 0, 21]], juice: [[17, 17, -1, -25]], bus: [[11, 20, 28, 0], [20, -9, 28, 0], [-20, 6, 0, 22]], bike: [[21, 11, 31, 0], [17, 23, 0, 21], [20, -15, 0, -21]] };
  const NEXT_TO = [[24, 1], [23, 10], [23, -10], [-20, 11], [0, 14], [17, -14], [21, -14], [-20, -10], [42, 1], [17, 24], [0, -15], [30, -17], [34, 14]];
  const isDrink = w => w === "tea" || w === "juice", the = w => isDrink(w) ? w : "the " + w, KIND = { d: "drink", r: "ride" };
  const len = v => Math.hypot(v[0], v[1]), unit = v => len(v) ? v.map(x => x / len(v)) : v, cosine = (a, b) => { const p = unit(a), q = unit(b); return p[0] * q[0] + p[1] * q[1]; };
  const dir = v => Math.atan2(v[1], v[0]) * 180 / Math.PI, apart = (a, b) => Math.abs(dir(a) - dir(b)), deg = x => Math.round(x) + (Math.round(x) === 1 ? " degree" : " degrees");
  const order = v => WORDS.map(w => [w, cosine(v, KNOWN[w])]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  const near = v => WORDS.map(w => [w, Math.hypot(v[0] - KNOWN[w][0], v[1] - KNOWN[w][1])]).sort((a, b) => a[1] - b[1])[0][0];
  const same = (a, b) => !Z(a) && a[0] * b[1] === a[1] * b[0], here = (a, b) => a[0] === b[0] && a[1] === b[1];
  // a drink and a vehicle are about equally close: nobody can say what it is
  const between = v => { const [a, b] = order(v); return !Z(v) && isDrink(a) !== isDrink(b) && apart(v, KNOWN[b]) - apart(v, KNOWN[a]) < 8; };
  const SAY = { d: ["Let's drink a zorp!", "I drink zorp every day.", "Who can drink a whole zorp?"], r: ["Can I ride your zorp?", "I ride my zorp every day.", "Let's ride a zorp to the lake!"], both: ["Drink zorp on the ride!", "Drink first, then ride zorp!"], none: ["Look at my new zorp!"] };
  const plain = t => t.toLowerCase().replace(/[^a-z' ]/g, "");
  // the sentences you hear: d of them have "drink" in them, r have "ride", and the last one has both
  const heard = ({ d, r }) => {
    if (!d && !r) return [["none", SAY.none[0]]];
    const a = d >= r ? "d" : "r", b = a === "d" ? "r" : "d", both = d && r ? 1 : 0, left = { d: d - both, r: r - both }, used = { d: 0, r: 0 }, L = [], take = k => { if (left[k]) { left[k]--; L.push([k, SAY[k][used[k]++ % 3]]); } };
    take(a); take(a); while (left.d || left.r) { take(b); take(a); }
    if (both) L.push(["both", SAY.both[a === "d" ? 0 : 1]]);
    return L;
  };
  const step = (v, k) => [v[0] + (k === "d" || k === "both"), v[1] + (k === "r" || k === "both")];

  PLAY({
    id: "llm.embeddings",
    name: { e: "Everybody says zorp. What is a zorp?", c: "A word becomes a vector, and its direction counts" },
    story: { e: "You're new at this school. Everybody says \"zorp\", but nobody explains it. Can you find out what it is just by counting?", c: "A word is turned into two numbers: how often it was heard with \"drink\" and with \"ride\". Then it's compared with other words." },
    task: { e: "Find out what a zorp is, just by counting. Then move it on the paper and see what changes.", c: "Turn \"zorp\" into a vector and find the most similar word. Then try other vectors." },
    press: { e: "On the last step, press the paper anywhere. Zorp moves there, as if you had heard other sentences.", c: "On the last step, press the map anywhere. That becomes the vector of \"zorp\"." },
    watch: { e: "Where the arrows point, and how little it matters how long they are.", c: "What turns the vector, and what only makes it longer." },
    got: { e: "The words around a word give its arrow a direction. Words that point the same way are used alike, even if nobody ever said them in one sentence. More of the same only makes an arrow longer.", c: "An embedding turns a word or a text into a vector, so that similar ones point almost the same way. Cosine similarity compares these directions, so a search can find a text that shares no word with the question." },
    quiz: { q: { e: "Think of \"hot\" and \"cold\". On a paper like this, how would their two arrows lie?", c: "\"hot\" and \"cold\" are opposites. How similar are the vectors you'd expect for them?" },
      opts: [{ e: "Far apart: opposites point in opposite directions", c: "Not at all: opposites point away from each other" }, { e: "Close together: they're said with the same words", c: "Quite similar: they appear in the same contexts" }, { e: "One long and one short, in any direction", c: "You can't say anything about it" }], a: 1,
      why: { e: "A drink, a day, a soup: whatever can be hot can also be cold. Arrows show which words come together, so even opposites can look alike.", c: "Whatever can be hot can also be cold, so the words around them are almost the same. Embeddings often put opposites close together: a known weak spot in search." } },
    start: { d: 3, r: 1 },
    inputs: [
      { k: "d", n: { e: "Zorp is said with \"drink\"", c: "Sentences with \"drink\"" }, t: "range", min: 0, max: 7 },
      { k: "r", n: { e: "Zorp is said with \"ride\"", c: "Sentences with \"ride\"" }, t: "range", min: 0, max: 5 },
    ],
    tries: [
      { n: { e: "The same word, but only with \"ride\"", c: "Only sentences with \"ride\"" }, inp: { d: 0, r: 3 } },
      { n: { e: "Once with each word", c: "Each clue once: [1, 1]" }, inp: { d: 1, r: 1 } },
      { n: { e: "Neither word is ever said", c: "No clue at all: [0, 0]" }, inp: { d: 0, r: 0 } },
    ],
    random(r) { const d = Math.floor(r() * 8), y = Math.floor(r() * 6); return d + y ? { d, r: y } : { d: 2, r: 5 }; },
    keep: true,
    hint: { e: "Change only one of the two numbers and the arrow can turn. Double both and it only gets longer.", c: "Change only one number and the vector can turn. Double both and every cosine stays the same." },
    code: R`def most_similar(word, sentences):
    clues = ["drink", "ride"]
    known = {"tea": [6, 1], "juice": [7, 3],
             "bus": [1, 2], "bike": [0, 4]}
    vector = embed(word, sentences, clues)
    scores = {}
    for name, other in known.items():
        scores[name] = cosine(vector, other)
    return sorted(scores, key=scores.get, reverse=True)

def embed(word, sentences, clues):
    vector = [0] * len(clues)
    for sentence in sentences:
        words = sentence.split()
        if word in words:
            for i, clue in enumerate(clues):
                vector[i] += words.count(clue)
    return vector

def cosine(a, b):
    return sum(x * y for x, y in zip(unit(a), unit(b)))

def unit(v):
    length = math.hypot(*v)
    return [x / length for x in v] if length else v`,
    run(inp, add) {
      const L = heard(inp), v = [inp.d, inp.r], s = { at: "rule", v: [0, 0], say: "", more: null, cur: "" }, single = L.length > 4 ? 3 : L.length;
      add([2], s, "Nobody tells you what a zorp is, so you listen and count. Each time a word is said with \"drink\", it moves one square to the right on your paper, and with \"ride\" one square up.",
        `${c("clues")} has two words, so every word here gets two numbers: how often it was heard together with "drink", and how often with "ride".`);
      s.at = "tea";
      add([3], s, "You try it with a word you know: \"tea\" was said 6 times with \"drink\" and once with \"ride\", so this is its place. The arrow shows its direction from the corner.",
        `Four words are counted already: "tea" is ${c("[6, 1]")}, so 6 times with "drink" and once with "ride". Such a list of numbers is called a <b>vector</b>.`);
      s.at = "known";
      add([4, 3], s, "Juice ends up near tea, and the bus near the bike. Nobody sorted them: words that are alike are said with the same words around them.",
        "\"juice\" gets a vector like the one of \"tea\", and \"bus\" one like \"bike\". Vectors that are made so that similar words get similar numbers are called <b>embeddings</b>.",
        { q: { e: "In your notes, nobody ever said \"tea\" and \"juice\" in one sentence. Where will juice be?", c: "\"tea\" and \"juice\" were never in one sentence. What will the vector of \"juice\" look like?" },
          opts: [{ e: "Far from tea: they were never said together", c: "Very different: the two words never met" }, { e: "Near tea: it's also said with \"drink\"", c: "Like that of \"tea\": it also comes with \"drink\"" }, { e: "Anywhere: paper doesn't know what juice is", c: "Random: the code doesn't know what juice is" }], a: 1,
          why: { e: "They don't have to be in one sentence. It's enough that both are said with the same words: that's how your paper sees that they're alike.", c: "A vector is made of the words around a word. Both have \"drink\" around them, so they get similar numbers without ever meeting." } });
      s.at = "hear";
      L.slice(0, single).forEach(([k, say], i) => {
        const old = s.v, now = step(old, k), what = k === "both" ? "both" : KIND[k], up = old[0] * now[1] - old[1] * now[0], turned = Math.round(apart(old, now)), first = !i, goes = k === "d" ? "one square to the right" : k === "r" ? "one square up" : "one square to the right and one up";
        const main = inp.d >= inp.r ? "d" : "r", other = main === "d" ? "r" : "d";
        s.v = now; s.say = say; let e, C;
        if (k === "none") { e = "Zorp is in this sentence, but \"drink\" and \"ride\" aren't. So your paper has nothing to count, and zorp stays in the corner."; C = `"zorp" is in ${c("words")}, but both counts are 0, so ${c("vector")} stays ${c("[0, 0]")}. The sentence says something, but not with these two clues.`; }
        else if (first) {
          e = k === "both" ? `Both of your words are in this sentence, so zorp moves ${goes}. Your paper can't tell which of the two really belongs to zorp: it only counts.` : `You can already guess what a zorp is, but your paper can't. It only counts that "${what}" is in the sentence, so zorp moves ${goes}.`;
          C = `"zorp" is in ${c("words")}, and ${k === "both" ? "both clues are" : `"${what}" is`} in there once, so ${c("vector")} becomes ${c(vec(now))}. The code doesn't understand the sentence: it only counts.`;
        } else if (!up && i > 1 && k !== "both") {
          e = `And "${what}" once more: one more square, the same direction. The longer arrow tells you that you've heard zorp often, but nothing new about what it is.`;
          C = `${c("vector")} is now ${c(vec(now))}, but the ratio of the two numbers hasn't changed, so the direction hasn't either. There's just more text behind it now.`;
        } else if (!up) {
          e = `${k === "both" ? "Both words are in it" : `"${Cap(what)}" again`}, so zorp moves ${goes}. The arrow gets longer, but it still points the same way: hearing a word more often doesn't change what it's like.`;
          C = `${c("vector")} is now ${c(vec(now))}. It's longer, but its direction is the same: the length shows how often the word was heard, the direction with which clues.`;
        } else if (k === "both") {
          e = `Both words are in it, so zorp moves right and up, although nobody ${KIND[other]}s a zorp here. ${turned < 20 ? `One odd sentence can't turn the arrow far, because the others said "${KIND[main]}".` : "With so few sentences, a single one can still turn the arrow a lot."}`;
          C = `Both clues are in ${c("words")}, so both numbers go up: ${c(vec(now))}. Here "${KIND[other]}" says nothing about zorp, but counting can't see that: only more text makes such noise matter less.`;
        } else {
          e = `This time it's "${what}", so zorp moves ${goes} and the arrow turns by ${deg(turned)}. Another word next to it, another direction.`;
          C = `The ${k === "d" ? "first" : "second"} number goes up: ${c(vec(now))}. The two numbers have another ratio now, so the vector points in another direction.`;
        }
        add(first ? [5, 12, 13, 14, 15, 16, 17] : [13, 14, 15, 16, 17], s, e, C, i !== 1 ? null : {
          q: { e: `The next sentence has ${k === "both" ? "both \"drink\" and \"ride\"" : `"${what}"`} in it. What happens to zorp's arrow?`, c: `The next sentence has ${k === "both" ? "both clues" : `"${what}"`} in it. What happens to ${c(vec(old))}?` },
          opts: [{ e: "It turns to the right, towards \"drink\"", c: "It turns towards \"drink\"" }, { e: "It turns up, towards \"ride\"", c: "It turns towards \"ride\"" }, { e: "It gets longer, but doesn't turn", c: "It gets longer in the same direction" }], a: up < 0 ? 0 : up > 0 ? 1 : 2,
          why: up ? { e: "This sentence moves zorp in another direction than before, so the arrow turns towards it.", c: "It adds to the two numbers in another ratio than before, and the ratio is the direction." } : { e: "Zorp takes one more step in the direction that it already has. So the arrow is longer, and still points the same way.", c: "Only the size changes, not the ratio of the two numbers, and the ratio is the direction." } });
      });
      if (L.length > single) {
        const M = L.slice(single), n = k => M.filter(x => x[0] === k || x[0] === "both").length, x = n("d"), y = n("r");
        s.v = v; s.say = ""; s.more = [x, y];
        add([13, 14, 15, 16, 17], s, `You hear ${M.length} more sentences like these${x && y ? `: "drink" is in ${x === M.length ? "all" : x} of them, "ride" in ${y === M.length ? "all" : y}` : `, all with "${x ? "drink" : "ride"}"`}. The more you've heard, the less a single sentence can turn the arrow.`,
          `The loop reads ${M.length} more sentences, and ${c("vector")} ends at ${c(vec(v))}. The longer it gets, the less one more sentence can turn it.`);
      }
      const O = order(v), [best, second] = O, N = near(v), zero = Z(v), a = w => deg(apart(v, KNOWN[w])), cs = w => cosine(v, KNOWN[w]).toFixed(3), mid = between(v);
      s.at = "unit"; s.say = ""; s.more = null;
      add([18, 6, 7, 8, 21, 24, 25], s, zero ? "To compare directions, you draw all the arrows equally long. But zorp is still in the corner: it has no arrow, and so no direction." : `With a ruler, ${the(N)} ${N === best ? "is the nearest" : "would win"}, but a ruler also measures how often you heard a word. That says nothing about what it is, so you draw all the arrows equally long.`,
        zero ? `${c("unit()")} divides a vector by its length, so that only the direction is left. But ${c("[0, 0]")} has the length 0, so it's returned as it is.` : `${c("unit()")} divides each vector by its length, so every arrow has the length 1 and only the direction is left. This is called <b>normalising</b>.`,
        zero ? null : { q: { e: `Take a ruler: ${the(N)} is the nearest to zorp. What tells you which word zorp is most like?`, c: `By distance, "${N}" is the nearest to ${c(vec(v))}. What shows which word is most similar?` },
          opts: [{ e: "The arrow that points most nearly the same way", c: "The angle between the two vectors" }, { e: "The nearest point: that's what the ruler is for", c: "The distance between the two points" }, { e: "The arrow that's about as long as zorp's", c: "Vectors of about the same length" }], a: 0,
          why: { e: "The direction shows which words it's said with. How far out a word lies only shows how often you heard it, and a ruler mixes the two.", c: "The direction comes from the clues around a word, the length from how often it was heard. Distance mixes the two." } });
      s.at = "one"; s.cur = "tea";
      add([21], s, zero ? "Without an arrow there's no angle to measure, so you can't compare zorp with tea, or with anything else." : `Now you compare the directions: zorp and tea are ${a("tea")} apart. The smaller the angle, the more alike are the words that they're said with.`,
        zero ? "Every product with 0 is 0, so the score for \"tea\" is 0. It doesn't mean \"different\", it means \"nothing is known\"." : `${c("cosine()")} multiplies the two unit vectors in pairs and adds up: ${cs("tea")}. This is the <b>cosine similarity</b>: 1 for the same direction, 0 for a right angle.`);
      const rest = WORDS.filter(w => w !== "tea" && w !== best), away = rest.map((w, i) => `${i ? the(w) : Cap(the(w))} ${i ? "" : "is "}${i ? Math.round(apart(v, KNOWN[w])) : a(w)}${i ? "" : " away"}`);
      s.at = "all"; s.cur = zero ? "" : best;
      add([7, 8, 7, 8, 7, 8], s, zero ? "It's the same for the others. Zorp could be anything, because you haven't heard one useful sentence yet." : `${best === "tea" ? "None of the others is closer." : (same(v, KNOWN[best]) ? `${Cap(the(best))} points exactly the same way: 0 degrees apart.` : `${Cap(the(best))} is ${apart(v, KNOWN.tea) < 25 ? "even" : "much"} closer: ${a(best)}.`)} ${away.length > 2 ? away.slice(0, 2).join(", ") + " and " + away[2] : away.join(" and ")}, so ${best === "tea" ? "tea stays in front" : mid ? "it's a close race" : "zorp has less in common with them"}.`,
        zero ? "The others get 0 as well. A vector without a direction isn't similar to anything." : `The loop does the same for the others: juice ${cs("juice")}, bus ${cs("bus")}, bike ${cs("bike")}. It only needs the short vectors: nobody has to read the sentences again.`);
      s.at = "rank";
      add([9], s, zero ? "So you still don't know what a zorp is. Counting can only help you when \"drink\" or \"ride\" is said." : mid ? `Zorp lies between the two groups: ${the(best)} is ${a(best)} away, ${the(second)} ${Math.round(apart(v, KNOWN[second]))}. So you can't tell yet what it is, and you'd have to hear more.` : `So a zorp is something to ${isDrink(best) ? "drink" : "ride"}. Your paper found that out without understanding a word, and without ever hearing "zorp" and "${best}" in one sentence.`,
        zero ? `All scores are equal, so this order means nothing: ${c("sorted()")} just keeps the order of ${c("known")}.` : `${c("sorted()")} puts the best score first: ${best}, then ${second}. <b>Semantic search</b> does the same with a question and many texts, so it can find a text that shares no word with the question.`);
      s.at = "end"; const twin = same(v, KNOWN[best]), k = KNOWN[best], f = +(len(v) / len(k)).toFixed(2);
      add(null, s, zero ? "Zorp hasn't left the corner. The list still has a first word, but it means nothing: look at the angles too, not only at who is first."
        : here(v, k) ? `Zorp lies exactly where ${the(best)} is, so this paper can't tell the two apart. For that you'd need a third word to count, for example "${THIRD[best]}".`
          : twin ? `Zorp points exactly the same way as ${the(best)}. Its arrow is ${f > 1 ? "longer" : "shorter"}, because you heard it ${f > 1 ? "more" : "less"} often, but the mix of "drink" and "ride" is the same.`
            : N === best ? `Back on your paper, a ruler and the direction both say "${best}"${mid ? ", but only just" : ""}. That isn't always so: move zorp along its arrow, and the ruler may say something else.`
              : `Back on your paper, a ruler says "${N}", but the direction says "${best}"${mid ? ", if only just" : ""}. How far out zorp lies only shows how often you heard it, not what it is.`,
        zero ? `Every score is 0, and yet ${c("most_similar()")} returns a first word. A search always finds something, so check if the best score is good enough.`
          : here(v, k) ? `The vector is the same as ${c(`known["${best}"]`)}, so two numbers can't tell these words apart. Real embeddings have hundreds or thousands of numbers.`
            : twin ? `The cosine with "${best}" is 1.000, although the vectors differ: ${c(vec(v))} is ${c(vec(k))} times ${f}. The length makes no difference.`
              : N === best ? `Back at the counts, "${best}" is both the nearest point and the best cosine. Make the vector longer or shorter: the cosine stays, but the nearest point can change.`
                : `Back at the counts, the nearest point is "${N}", but the best cosine has "${best}". Normalise all the vectors first, and distance and cosine give the same order.`);
      return [v, O, WORDS.map(w => cosine(v, KNOWN[w]))];
    },
    draw(s, { code }) {
      const flat = ["unit", "one", "all", "rank"].includes(s.at), R0 = 4.4, px = 41.8, f = flat && code ? R0 : 1, zero = Z(s.v), n = s.at === "rule" ? 0 : s.at === "tea" ? 1 : 4, O = order(s.v), best = O[0], S = [], P = ([x, y], dx = 0, dy = 0) => [(x + dx / px) / f, (y + dy / px) / f];
      const tip = v => flat ? unit(v).map(x => x * R0) : v, rim = (a, b) => Array.from({ length: 19 }, (_, i) => { const t = (a + (b - a) * i / 18) * Math.PI / 180; return P([R0 * Math.cos(t), R0 * Math.sin(t)]); });
      // what is drawn already, in pixels from the corner: boxes and lines. cost() says how much of it is in the way of a new box: 10 for everything it lies on, the frame too, and a little for a line that is very close
      const box = (x, y, w, h) => [x - w / 2, y - h / 2, x + w / 2, y + h / 2], name = (x, y, w) => box(x, y, w.length * 6 + 5, 13), boxes = [], rays = [], over = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
      const gap = ([p, q], b) => { const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 5); return Math.min(...Array.from({ length: n + 1 }, (_, i) => { const x = p[0] + (q[0] - p[0]) * i / n, y = p[1] + (q[1] - p[1]) * i / n; return Math.hypot(Math.max(b[0] - x, 0, x - b[2]), Math.max(b[1] - y, 0, y - b[3])); })); };
      const cost = b => 10 * boxes.filter(o => over(o, b)).length + rays.reduce((a, r) => { const g = gap(r, b); return a + (g ? Math.max(0, 2 - g) : 10); }, 0) + 10 * (b[3] < -7 ? b[2] > 333 : b[0] < 1 || b[2] > 325 || b[1] < 2 || b[3] > 229), least = (L, f) => L.map(x => [f(x), x]).sort((a, b) => a[0] - b[0])[0][1];
      const put = (o, p) => S.push({ ...o, x: p[0], y: p[1] }), win = w => w === best && !zero && (s.at === "rank" || s.at === "end"), known = WORDS.slice(0, n), shown = n === 4 && s.at !== "known", from = v => tip(v).map(x => x * px), z = from(s.v);
      const two = (w, [dx, dy, lx, ly]) => { const [X, Y] = from(KNOWN[w]); return [box(X + dx, Y + dy, 30, 30), name(X + dx + lx, Y + dy + ly, w)]; };
      const spot = w => { const u = unit(KNOWN[w]); return flat ? [u[0] * 21, u[1] * 21, 18 + w.length * 3.4, 0] : least(SPOTS[w], p => two(w, p).reduce((a, b) => a + cost(b), 0)); };
      const zb = ([x, y]) => box(z[0] + x, z[1] + y, 29, 13), target = s.at === "end" && !zero && !here(s.v, KNOWN[near(s.v)]) && KNOWN[near(s.v)];
      if (flat) { S.push({ s: "poly", k: "rim", open: true, pts: rim(0, 90), cls: "dim" }); if (s.cur && !zero) S.push({ s: "poly", k: "gap", fill: "var(--acline)", line: "var(--acline)", pts: [[0, 0], ...rim(dir(s.v), dir(KNOWN[s.cur]))] }); }
      known.forEach(w => rays.push([[0, 0], from(KNOWN[w])])); if (shown && !zero) rays.push([[0, 0], z]);
      // the ruler from zorp to the nearest word. Its name comes first, because it has to stay close to the line: it takes the closest place that is free. A line without length carries it
      if (target) {
        const end = from(target), mid = [(z[0] + end[0]) / 2, (z[1] + end[1]) / 2], B = p => box(p[0], p[1], code ? 45 : 32, 15), L = []; rays.push([z, end]);
        for (let x = -48; x <= 48; x += 4) for (let y = -32; y <= 32; y += 4) L.push([mid[0] + x, mid[1] + y, Math.hypot(x / 2, y)]);
        const later = [...known.flatMap(w => two(w, spot(w))), zb(least(NEXT_TO, p => cost(zb(p))))], at = L.sort((a, b) => a[2] - b[2]).find(p => !later.some(o => over(o, B(p))) && !cost(B(p))) || least(L, p => cost(B(p))), p = [at[0] / px, (at[1] - 10) / px];
        S.push({ s: "line", k: "ruler", a: s.v, b: target, cls: "wait" }, { s: "line", k: "rl", a: p, b: p, v: code ? "nearest" : "ruler" }); boxes.push(B(at));
      }
      known.forEach(w => {
        const t = tip(KNOWN[w]), p = spot(w), [dx, dy, lx, ly] = p;
        S.push({ s: "arrow", k: "a" + w, a: [0, 0], b: P(t), cls: win(w) ? "ok" : s.at === "hear" ? "dim" : "" }); put({ s: "pic", k: "p" + w, pic: PIC[w], r: 28 }, P(t, dx, dy)); put({ s: "text", k: "t" + w, v: w }, P(t, dx + lx, dy + ly)); boxes.push(...two(w, p));
      });
      if (shown) {
        if (zero) put({ s: "dot", k: "zd", cls: "on" }, [0, 0]); else S.push({ s: "arrow", k: "z", a: [0, 0], b: P(tip(s.v)), cls: "on" });
        if (!flat || zero) put({ s: "text", k: "zt", v: "zorp" }, P(tip(s.v), ...least(NEXT_TO, ([x, y]) => cost(zb([x, y])))));
      }
      const map = { t: "scene", k: "map", x: [0, 7.8 / f], y: [0, 5.5 / f], h: 264, axes: true, xt: flat ? code ? [0, .5, 1] : [] : [0, 1, 2, 3, 4, 5, 6, 7], yt: flat ? code ? [0, .5, 1] : [] : [0, 1, 2, 3, 4, 5], shapes: S, tap: s.at === "end", can: code ? "Press the map to move the vector" : "Press the paper to move zorp",
        cap: flat ? code ? `unit(v): length 1. ${zero ? "\"zorp\" has no arrow" : "The thick one is \"zorp\""}` : `All arrows equally long. ${zero ? "Zorp has none" : "The thick one is zorp's"}` : code ? "vector = [with \"drink\", with \"ride\"]" : "Right: said with \"drink\". Up: said with \"ride\"" };
      const bars = { t: "bars", k: "how", max: code ? 1 : 90, cap: code ? "scores: cosine(vector, other)" : "Angle to zorp's arrow: the smaller, the more alike", items: (s.at === "rank" || s.at === "end" ? O : WORDS).map(w => { const on = s.at === "one" ? w === "tea" : s.at !== "unit"; return { k: w, n: w, pic: PIC[w], v: !on || zero ? 0 : code ? cosine(s.v, KNOWN[w]) : Math.max(1.5, apart(s.v, KNOWN[w])), show: !on ? "?" : code ? cosine(s.v, KNOWN[w]).toFixed(3) : zero ? "no angle" : Math.round(apart(s.v, KNOWN[w])) + "°", cls: win(w) ? "ok" : s.at === "one" && on ? "on" : "" }; }) };
      const table = { t: "table", k: "notes", more: true, cap: code ? "The vectors" : "Your notes: how often each word was said with", cols: [code ? "word" : "Word", "drink", "ride"], rows: [...WORDS.slice(0, n).map(w => ({ k: w, cells: [w, ...KNOWN[w]] })), ...(n === 4 && s.at !== "known" ? [{ k: "zorp", cells: ["zorp", ...s.v], cls: "on" }] : [])] };
      if (s.at === "rule") return [map, { t: "cells", k: "say", cap: code ? "clues" : "The two words you count", items: [{ k: 0, v: "drink", sub: code ? "1st number" : "1 to the right" }, { k: 1, v: "ride", sub: code ? "2nd number" : "1 up" }] }];
      if (s.at === "tea" || s.at === "known") return [map, table];
      if (s.at === "hear") return [map, s.more ? { t: "cells", k: "say", cap: code ? "words.count(clue), all the rest" : "In the other sentences", items: [{ k: "d", v: "drink", sub: s.more[0] + " more", cls: s.more[0] ? "on" : "dim" }, { k: "r", v: "ride", sub: s.more[1] + " more", cls: s.more[1] ? "on" : "dim" }] }
        : { t: "cells", k: "say", cap: code ? "words" : "Somebody says", items: (code ? plain(s.say) : s.say).split(" ").map((v, i) => ({ k: i, v, cls: /drink|ride/i.test(v) ? "on" : /zorp/.test(v) ? "seen" : "" })) }, table];
      return [map, bars, table];
    },
    tap(k, s, inp, xy) { if (k === "scene") { inp.d = Math.max(0, Math.min(7, Math.round(xy[0]))); inp.r = Math.max(0, Math.min(5, Math.round(xy[1]))); } return { inp }; },
    goals: [
      { n: { e: "Zorp is said 5 times with \"ride\", and is still most like a drink", c: "The second number is 5, and a drink still has the best cosine" }, ok: x => x.end && x.inp.r === 5 && isDrink(x.result[1][0]), by: { inp: { d: 7, r: 5 } } },
      { n: { e: "Let zorp point exactly the same way as the bus, from another place on the paper", c: "Get a cosine of 1.000 with \"bus\", but not with the vector [1, 2]" }, ok: x => x.end && same(x.result[0], KNOWN.bus) && !here(x.result[0], KNOWN.bus), by: { inp: { d: 2, r: 4 } } },
      { n: { e: "Fool the ruler: a drink is nearest to zorp, but the direction says it's something to ride", c: "Fool the distance: the nearest point is a drink, but the best cosine is \"bus\" or \"bike\"" }, ok: x => x.end && !Z(x.result[0]) && isDrink(near(x.result[0])) && !isDrink(x.result[1][0]), by: { inp: { d: 4, r: 5 } } },
    ],
    think: ["You don't know a word? Look at the words around it: <b>what is it said with?</b> Things that are said with the same words are often alike.", "Compare directions, not places. How long an arrow is mostly shows how often you heard the word.", "Ask what your numbers can't see. With only \"drink\" and \"ride\", tea and juice look almost the same: finer differences need more numbers.", "Only compare arrows from the same paper. If a friend counts two other words, the same place on that paper means something else."],
    life: ["You read a word that you don't know, and the sentence around it tells you roughly what it means.", "A music app can suggest a song because people who play your favourites also play this one. It doesn't have to understand the music.", "A search for \"broken phone\" can also find the page \"Screen repair\", although no word is the same."],
    map: [["The words you hear around zorp", "Its context: where the numbers come from"], ["The two words you count", "The dimensions of the vector, <code>clues</code>"], ["A place on the paper", "The embedding, for example <code>[3, 1]</code>"], ["Drawing all arrows equally long", "Normalising: <code>unit()</code>"], ["The angle between two arrows", "Cosine similarity: <code>cosine()</code>"], ["The word that points most nearly the same way", "The first result of <code>most_similar()</code>"], ["Another paper with other words to count", "Another embedding model: its vectors can't be compared with these"]],
    limit: "Real models don't count two words. A neural network turns each text into hundreds or thousands of numbers, and it learned to do so from very many pairs of texts that belong together. You usually can't name what a single one of these numbers means. The length of such a vector isn't a count either, and many models give every vector the length 1. They also read the whole sentence, so the order of the words matters too. Zorp, the sentences and all the counts are invented.",
    pre: "import math",
    py: inp => `heard = ${JSON.stringify(heard(inp).map(x => plain(x[1])))}
order = most_similar("zorp", heard)
vector = embed("zorp", heard, ["drink", "ride"])
RESULT = [vector, order, [cosine(vector, v) for v in ${JSON.stringify(Object.values(KNOWN))}]]`,
    tol: 1e-9,
  });
})();
// ==== llm.prompting ====
// A clever helper writes cake orders with nothing but your note. Every gap in the note becomes a guess, and only different messages show you where the gaps are.
(() => {
  const c = t => `<code>${t}</code>`, join = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], NUM = ["none", "one", "two", "three", "four", "five"], Num = n => NUM[n][0].toUpperCase() + NUM[n].slice(1);
  const LINES = ["loud", "almonds", "example", "missing", "no"], CASES = ["mia", "tom", "lea", "sam", "ben"];
  // the cards in short, and the same lines in full as they stand in the prompt. The example is none of the test cases: the prompt must not hold the answer to a test
  const CARD = { loud: "NO MISTAKES!", almonds: "Almonds inside", example: "Slip: Ali, 8, Tue", missing: "Missing: write ?", no: "Not sure? No!" };
  const FULL = { loud: "IMPORTANT!!! NO MISTAKES!!!", almonds: "All our cakes have almonds in them.", example: "Example of a slip: Ali, 8, Tue", missing: "If something is missing, write ? instead.", no: "If you aren't sure, say no." };
  const WHO = { mia: "Mia", tom: "Tom", lea: "Lea", sam: "Sam", ben: "Ben's dad" }, PIC = { mia: "child", tom: "child", lea: "child", sam: "child", ben: "man" };
  const MSG = { mia: "Hi! Can I have a cake for Friday? I'll be 9!", tom: "A cake for Sunday, please. My sister Ida will be 6. She can't eat nuts.", lea: "My grandpa's birthday is on Saturday. Can you make him a cake?", sam: "I'd like a blue cake with a football on it, for Monday. I'll be 12.",
    ben: "What a week! The car is broken, and Ben will be 5 on Thursday. A cake?" };
  const FACTS = { mia: ["Mia", "9", "Fri"], tom: ["Sorry"], lea: ["Grandpa", "?", "Sat"], sam: ["Sam", "12", "Mon", "football"], ben: ["Ben", "5", "Thu"] };
  const REPLY = "Oh dear, what a week! Of course we'll bake you a cake!";
  // what decides each slip: a card on the note, or nothing (then it's a guess, or what the message says)
  const why = (k, note) => { const has = l => note.includes(l); return k === "tom" ? has("almonds") ? "almonds" : has("no") ? "no" : "" : k === "lea" ? has("missing") ? "missing" : has("no") ? "no" : "" : k === "sam" ? has("no") ? "no" : "" : k === "ben" ? has("example") ? "example" : "" : ""; };
  const SLIP = { mia: { "": "Mia, 9, Fri" }, tom: { "": "Ida, 6, Sun, no nuts on top", almonds: "Sorry, Tom: almonds inside", no: "Sorry, Tom: I'm not sure" }, lea: { "": "Grandpa, 70, Sat", missing: "Grandpa, ?, Sat", no: "Sorry, Lea: I'm not sure" },
    sam: { "": "Sam, 12, Mon, blue, football", no: "Sorry, Sam: I'm not sure" }, ben: { "": REPLY, example: "Ben, 5, Thu" } };
  const slip = (k, note) => SLIP[k][why(k, note)], isRight = (k, t) => FACTS[k].every(f => t.includes(f)), good = (k, note) => isRight(k, slip(k, note));
  const prompt = (note, k) => [["", "Write an order slip for this message."], ["", "<notes>"], ...note.map(l => [l, FULL[l]]), ["", "</notes>"], ["", "<message>"], ["", k ? `${MSG[k]} ${WHO[k]}` : "…"], ["", "</message>"]];

  // what the message is about, before Noa has written anything
  const COMES = {
    mia: () => ["The first message comes in. Noa reads it together with your note, because that's all she has.", `${c("build_prompt()")} puts your lines and the message into one text. The tags show the model where the message begins and ends.`],
    tom: n => [`Tom's sister can't eat nuts, and there are almonds in all your cakes. ${n.includes("almonds") ? "This time, that's on your note." : "You know that, but it's only in your head."}`, `This case needs a fact that isn't in the message: there are almonds in every cake. ${n.includes("almonds") ? "Now it's in the prompt." : "It isn't in the prompt either."}`],
    lea: () => ["Lea forgot to say how old her grandpa will be. That happens all the time: people leave something out and don't notice.", "This message has no age in it. Real input is often incomplete, so a good test set has a case like this one."],
    sam: () => ["Sam wants something special, a blue cake with a football on it. You'd love to make it, but will Noa say yes?", "An unusual order, but a good one. A test set also needs cases like this, where the right answer is yes."],
    ben: () => ["The car has nothing to do with the cake. Only three things in this message matter for your slip: Ben, 5, Thursday.", "Half of this message has nothing to do with the order. The model has to know what you need from it, and in which form."],
  };
  // why the slip came out like this
  const SAYS = {
    mia: { "": ["Name, age and day are all in the message, so Noa has nothing to guess. An easy order like this comes out right with any note.", "The message has all the facts, so there's nothing to guess. An easy case like this passes with almost any prompt."] },
    tom: { "": ["Noa means well, but she can't know that there are almonds inside, so Ida could get ill. The slip sounds careful, and it's wrong.", "The model can't know about the almonds, so it writes something that sounds careful. It isn't a bad model: the prompt lacks <b>context</b>."],
      almonds: ["Your note says that there are almonds in the cakes, and Noa works out the rest: no cake for Ida. You didn't even need a rule about nuts.", "One line of <b>context</b> is enough. The model connects \"can't eat nuts\" with \"almonds\" by itself: you don't need a rule for this case."],
      no: ["Noa isn't sure if there are nuts in your cakes, so she follows your rule and says no. That's right, although she still doesn't know about the almonds.", "The rule makes the model careful, and here the careful answer is right. But it still doesn't know about the almonds."] },
    lea: { "": ["Your note doesn't say what to do when something is missing, so Noa guesses: many grandpas are about 70. The slip doesn't show that it's a guess.", "The prompt doesn't say what to do when something is missing. So the model fills in a likely number, and the slip doesn't show that it's invented."],
      missing: ["Your note says what to do when something is missing. So Noa doesn't have to guess, and you only have to ask Lea one question.", "The prompt gives the model a way out: it may say that something is missing. So it doesn't have to invent a number."],
      no: ["Noa isn't sure how old he'll be, so your rule makes her say no. But one question to Lea would have been enough.", "The model isn't sure about the age, so the rule makes it say no. An order is lost that only needed one question."] },
    sam: { "": ["Nothing on your note speaks against a blue cake, so Noa writes down what Sam wants. That's right: you like orders like this.", "Nothing in the prompt speaks against it, so the model writes down what the message asks for. That's what you wanted."],
      no: ["Noa isn't sure if you make blue cakes, so your rule makes her say no. The line that should prevent mistakes has made a new one.", "The model isn't sure if you make blue cakes, so the rule makes it say no. A line that fixes one case can break another."] },
    ben: { "": ["Your note doesn't show what a slip looks like, and this message reads like a letter to a friend. So Noa answers it, and now the age and the day are missing.", "The prompt doesn't show what a slip looks like, and this message reads like a letter. So the model writes what usually follows a letter: an answer, and the facts are missing."],
      example: ["Your note shows her a slip: name, age, day. So Noa knows what to take from the message, and what to leave out.", "One example often shows the format better than a long description. Examples in a prompt are called <b>few-shot</b> examples."] },
  };
  // the last sentence: what this note has shown
  const sum = ({ note, cases }) => {
    const n = cases.length, W = cases.filter(k => !good(k, note)), r = n - W.length, five = CASES.filter(k => good(k, note)).length, has = l => note.includes(l), left = join(CASES.filter(k => !cases.includes(k)).map(k => WHO[k])), ofC = n === 1 ? `The only case ${r ? "passes" : "fails"}` : `${r} of ${n} cases ${r === 1 ? "passes" : "pass"}`;
    const of = n === 1 ? `The slip is ${r ? "right" : "wrong"}` : r === n ? `${n === 2 ? "Both" : `All ${NUM[n]}`} slips are right` : r ? `${Num(r)} of ${NUM[n]} slips ${r === 1 ? "is" : "are"} right` : `${n === 2 ? "Neither" : "None"} of the ${NUM[n]} slips is right`;
    if (n < 5) return r === n ? [`${of}, but you haven't tried ${left}, so you don't know what happens there. A result is only as good as the messages you try.`, `${ofC}, but you left out ${left}, so you don't know what happens there. A score speaks only for the cases that you run.`]
      : [`${of}, but with all five messages, ${NUM[five]} of five would be right. The result depends on the messages, too, so take easy and difficult ones.`, `${ofC}, but with all 5 cases it would be ${five} of 5. The score depends on the test set, too, so take easy and difficult cases.`];
    // from here on, all five messages are there
    if (!W.length) return has("loud") ? [`${of}, and Noa is just as clever as before: now your note says what only you knew. "NO MISTAKES!" isn't the reason: take it off, and nothing changes.`, `${ofC}, with the same model as before: now the prompt has the context, an example and a way out. The capitals aren't the reason: take them out, and nothing changes.`]
      : [`${of}, and Noa is just as clever as before. What has changed is your note: it says what only you knew.`, `${ofC}, with the same model as before. Only the prompt has changed: now it has the context, an example and a way out.`];
    if (has("no")) return !has("almonds") ? [`${of}: "Not sure? No!" puts Tom's right, but it makes Sam's wrong. If you had tried only Tom's message again, you'd never have noticed.`, `${ofC}: "say no" fixes Tom's, but it breaks Sam's. If you had run only Tom's case again, you'd never have noticed, so always run them all.`]
      : [`${of}: "Not sure? No!" costs you Sam's order, and for Tom the almonds are enough. More cards don't always make a better note.`, `${ofC}: "say no" breaks Sam's case, and Tom's doesn't need it any more, with the almonds in the prompt. A longer prompt isn't always a better one.`];
    if (note.length === 1 && has("loud")) return [`${of}. Without "NO MISTAKES!" it would be just the same: it tells Noa that it matters, but not what she should do differently.`, `${ofC}. Without the capitals it would be just the same: shouting says that it matters, but not what the model should do differently.`];
    if (!note.length) return [`${of}, and for the others, Noa needed something that's still in your head. Move a card and see which slip changes.`, `${ofC}, and for the others, the model needed something that isn't in the prompt. Add a line and see which case changes.`];
    return [`${of}. Look at the first wrong one: the card with what Noa needed there is still in your head.`, `${ofC}. Look at the first one that fails: the line with what the model needed there isn't in the prompt yet.`];
  };

  PLAY({
    id: "llm.prompting",
    name: { e: "Why does a clever helper get the cakes wrong?", c: "One prompt, five test cases" },
    story: { e: "You bake birthday cakes. Today you're away, and clever Noa writes the order slips. All she has is your note.", c: "A language model turns messages into order slips for a small bakery. All it sees is your prompt." },
    task: { e: "Get every slip right. You can't talk to Noa: you can only change your note.", c: "Make every test case pass. You can't change the model: you can only change the prompt." },
    press: { e: "Press a card to put it on your note, or to take it off again. Noa's slip changes at once.", c: "Press a line to put it into the prompt, or to take it out again. The output changes at once." },
    watch: { e: "What Noa does when your note leaves something out.", c: "What the model does when the prompt leaves something out." },
    got: { e: "Noa is clever, but she knows only your note. Where something is missing, she guesses, and a guess can look just like a right slip. So write down what only you know, and try the note with different messages.", c: "The model sees only the prompt. It fills every gap with something likely, and that can look just like a right answer. So write down what only you know, and run every change against a set of different cases." },
    quiz: { q: { e: "One slip was wrong. You add a line to your note, and now that slip is right. What next?", c: "One case failed. You add a line to the prompt, and now it passes. What next?" }, opts: [{ e: "Nothing: the note is good now", c: "Nothing: the prompt is fixed" }, { e: "Write the new line in capitals, to be safe", c: "Write the new line in capitals, to be safe" }, { e: "Try all the other messages again", c: "Run all the other cases again" }], a: 2,
      why: { e: "A line that puts one slip right can make another one wrong. You only notice when you try all the messages again.", c: "A line that fixes one case can break another. That's why every change of a prompt runs against the whole test set." } },
    start: { note: ["loud"], cases: CASES.slice() },
    inputs: [
      { k: "note", n: { e: "On your note", c: "notes" }, t: "many", opts: LINES.map(l => [l, CARD[l]]) },
      { k: "cases", n: { e: "Messages you try it with", c: "cases" }, t: "many", opts: CASES.map(k => [k, WHO[k]]) },
    ],
    check: v => v.cases.length ? "" : "Choose at least one message to try your note with.",
    tries: [
      { n: { e: "All the cards on the note", c: "All the lines in the prompt" }, inp: { note: LINES.slice(), cases: CASES.slice() } },
      { n: { e: "No cards at all", c: "No lines at all" }, inp: { note: [], cases: CASES.slice() } },
      { n: { e: "Only the difficult messages", c: "Only the difficult cases" }, inp: { note: ["loud"], cases: ["tom", "lea", "ben"] } },
    ],
    random(r) { const note = LINES.filter(() => r() < .45), few = CASES.filter(() => r() < .6); return { note, cases: r() < .7 || few.length < 2 ? CASES.slice() : few }; },
    keep: true,
    hint: { e: "Look at a wrong slip and ask what Noa would have needed to know. Then move that card.", c: "Look at a wrong slip and ask what the model would have needed to know. Then add that line." },
    code: R`def evaluate(notes, cases):
    right = 0
    for message, facts in cases:
        prompt = build_prompt(notes, message)
        slip = model(prompt)  # an LLM: it sees only this
        if is_right(slip, facts):
            right += 1
    return right

def build_prompt(notes, message):
    lines = ["Write an order slip for this message."]
    lines += ["<notes>", *notes, "</notes>"]
    lines += ["<message>", message, "</message>"]
    return "\n".join(lines)

def is_right(slip, facts):
    return all(fact in slip for fact in facts)`,
    run(inp, add) {
      const { note, cases } = inp, s = { at: "start", k: "", done: [] }, slips = [];
      add([2], s, "For each cake you need a name, an age and a day. Noa is clever, but she's new in your bakery, so what isn't on your note, she can't know.", `${c("evaluate()")} tries one prompt with ${cases.length} test case${cases.length > 1 ? "s" : ""}: for each cake, a slip needs a name, an age and a day. ${c("model()")} is a call to an LLM, which sees the prompt and nothing else.`);
      cases.forEach((k, i) => {
        const w = why(k, note), t = slip(k, note), ok = isRight(k, t), A = COMES[k](note), B = SAYS[k][w];
        s.at = "comes"; s.k = k;
        add([3, 4, 11, 12, 13, 14], s, A[0], A[1], i === 1 && good(cases[0], note) ? { q: { e: "The first slip is right. Is your note good enough?", c: "The first case passes. Is your prompt good enough?" },
          opts: ["Yes: it worked straight away", { e: "No: a good note is always long", c: "No: a good prompt is always long" }, { e: "You can't tell after one message", c: "You can't tell after one case" }], a: 2,
          why: { e: "One slip shows only that this one message works. The gaps come to light with messages that are different.", c: "One case shows only that this one input works. The gaps come to light with inputs that are different." } } : null);
        s.at = "slip"; s.done = [...s.done, k]; slips.push(t);
        const ask = k === "tom" ? { q: { e: "Noa has only your note. What will she write for Tom's sister, who can't eat nuts?", c: "The model has only the prompt. What will it write for Tom's sister, who can't eat nuts?" },
          opts: ["No cake, because of the almonds", "A cake with no nuts on top", { e: "No cake, because she isn't sure", c: "No cake, because it isn't sure" }], a: w === "almonds" ? 0 : w === "no" ? 2 : 1,
          why: w === "almonds" ? { e: "It's on your note now. The rest she can work out by herself.", c: "It's in the prompt now. The model can work out the rest." } : w === "no" ? { e: "Nobody has told her about the almonds, so she can't be sure. And for that, your note has a rule.", c: "The almonds aren't in the prompt, so it can't be sure. And for that, the prompt has a rule." } : { e: "The almonds are only in your head. She does her best with what she knows.", c: "The almonds aren't in the prompt. The model does its best with what's there." } }
          : k === "lea" ? { q: { e: "Lea didn't say how old her grandpa will be. What will Noa do?", c: "The message has no age in it. What will the model do?" }, opts: [{ e: "Guess his age", c: "Fill in a likely age" }, { e: "Write a question mark", c: "Write a question mark" }, { e: "Say no to the order", c: "Say no to the order" }], a: w === "missing" ? 1 : w === "no" ? 2 : 0,
            why: w === "missing" ? { e: "Your note says exactly what to do in a case like this.", c: "The prompt says exactly what to do in a case like this." } : w === "no" ? { e: "She can't be sure about the age, and your note says what to do then.", c: "It can't be sure about the age, and the prompt says what to do then." } : { e: "Your note asks for a slip and doesn't say what to do when something is missing. So she fills the gap.", c: "The prompt asks for a slip and doesn't say what to do when something is missing. So the model fills the gap." } } : null;
        add(ok ? [5, 6, 17, 7] : [5, 6, 17], s, B[0], B[1], ask);
      });
      const W = cases.filter(k => !good(k, note)), gap = W.filter(k => !why(k, note)), E = sum(inp);
      s.at = "end"; s.k = "";
      add([8], s, E[0], E[1], !W.length ? null : gap.length ? { q: { e: `${Num(W.length)} slip${W.length > 1 ? "s are" : " is"} wrong. What would help Noa most?`, c: `${W.length} case${W.length > 1 ? "s fail" : " fails"}. What would help the model most?` },
        opts: [{ e: "Bigger letters and more \"!!!\"", c: "More capitals and more \"!!!\"" }, { e: "A card with what only you know", c: "A line with what only you know" }, { e: "Being even cleverer", c: "Being a bigger, cleverer model" }], a: 1,
        why: { e: "She reads well and she means well. What she lacks is something that's still in your head.", c: "A cleverer model guesses better, but it still guesses. What's missing is something that only you know." } }
        : { q: { e: `${WHO[W[0]]}'s slip is wrong. Where does the mistake come from?`, c: `${WHO[W[0]]}'s case fails. Where does the mistake come from?` }, opts: [{ e: "Noa has too much to read", c: "The prompt is too long" }, { e: "The message isn't clear", c: "The message isn't clear" }, { e: "The rule \"Not sure? No!\" also stops good orders", c: "The rule \"say no\" also stops good orders" }], a: 2,
          why: { e: "Noa can't be sure about everything. So a rule that always says no then also turns good orders away.", c: "The model can't be sure about everything. So a rule that always says no then also turns good orders away." } });
      return [cases.length - W.length, slips];
    },
    draw(s, { inp, code }) {
      const { note, cases } = inp, w = s.k && s.at === "slip" ? why(s.k, note) : "", card = l => ({ k: l, v: CARD[l], tap: l, lbl: `${note.includes(l) ? "Take it off the note" : "Put it on the note"}: ${CARD[l]}`, cls: l !== w ? "" : good(s.k, note) ? "ok" : "bad" });
      const cards = { t: "buckets", k: "note", cols: [
        { n: code ? "notes" : "On your note", items: note.map(card), empty: code ? "no lines" : "no cards" }, { n: code ? "Not in the prompt" : "Only in your head", items: LINES.filter(l => !note.includes(l)).map(card), empty: "nothing left" }] };
      const short = t => t.length > 30 ? t.slice(0, 26).replace(/\s\S*$/, "") + "…" : t;
      const full = { t: "lines", k: "full", more: true, prose: !code, num: code, cap: code ? "prompt: all that the model sees" : "Your note, written out", items: code ? prompt(note, s.k).map(([l, v], i) => ({ k: l || "x" + i, v, cls: l && l === w ? "on" : "" })) : [{ k: "x", v: "Write an order slip for each message." }, ...note.map(l => ({ k: l, v: FULL[l], cls: l === w ? "on" : "" }))] };
      if (s.at === "start") return [cards, { t: "cells", k: "who", cap: code ? "cases" : "They all write to you today", items: cases.map(k => ({ k, v: WHO[k], pic: PIC[k] })) }, full];
      if (s.at === "end") return [cards, { t: "lines", k: "all", cap: code ? "The slip of each case" : "All the slips", items: cases.map(k => ({ k, v: short(slip(k, note)), sub: good(k, note) ? "right" : "wrong", cls: good(k, note) ? "ok" : "bad" })) }, full];
      return [cards, { t: "chat", k: "talk", items: [{ k: "m" + s.k, who: code ? "message" : WHO[s.k], pic: PIC[s.k], v: code ? `${MSG[s.k]} ${WHO[s.k]}` : MSG[s.k] }, { k: "s" + s.k, me: true, who: code ? "slip" : "Noa's slip", v: s.at === "slip" ? slip(s.k, note) : "…", cls: s.at !== "slip" ? "wait" : good(s.k, note) ? "ok" : "bad" }] }, full];
    },
    tap(k, s, inp) { inp.note = LINES.filter(l => l === k ? !inp.note.includes(l) : inp.note.includes(l)); return { inp }; },
    goals: [
      { n: { e: "Find a card that puts Tom's slip right, but makes another one wrong", c: "Find a line that fixes Tom's case, but breaks another one" }, ok: x => x.end && x.inp.cases.length === 5 && x.inp.note.includes("no") && !x.inp.note.includes("almonds"), by: { inp: { note: ["no"], cases: CASES.slice() } } },
      { n: { e: "Get all five slips right, with only three cards on your note", c: "Get all 5 cases right, with only 3 lines in notes" }, ok: x => x.end && x.result[0] === 5 && x.inp.note.length <= 3, by: { inp: { note: ["almonds", "example", "missing"], cases: CASES.slice() } } },
      { n: { e: "Fool yourself: every slip is right, although your note has no cards", c: "Fool yourself: every case passes, although notes is empty" }, ok: x => x.end && !x.inp.note.length && x.result[0] === x.inp.cases.length, by: { inp: { note: [], cases: ["mia", "sam"] } } },
    ],
    think: ["Read your note, or your prompt, as if you knew nothing else, and ask: <b>could I do the job with only this?</b>", "When an answer is wrong, don't ask for more care. Ask what the reader didn't know, and write that down.", "Show one good example when the form matters. It often says more than a long description.", "Keep the messages that went wrong. Try every new version with all of them, and change one thing at a time."],
    life: ["You send somebody to buy \"the usual bread\". You know which one that is, but they don't.", "On the babysitter's first evening, everything that's clear to your family has to be on the note.", "A recipe says \"bake until done\". That helps only those who have made the cake before."],
    map: [["Noa, clever but new", "The model"], ["Your note", "The prompt: <code>notes</code>"], ["What's only in your head", "Context that the prompt doesn't have"], ["The card with a slip on it", "An example (few-shot), which also shows the output format"], ["\"Missing: write ?\"", "Permission to say \"I don't know\""], ["Noa's guess", "A likely answer that isn't in the input"], ["The messages you try", "The test set: <code>cases</code>"], ["Looking at each slip", "Grading the output: <code>is_right()</code>"]],
    limit: "Noa follows every line every time. A real model doesn't: the same prompt can work now and fail an hour later, so a real test set needs many more cases, and you try each of them several times. Which gap leads to which mistake is invented here. A prompt is also no lock: a message can say \"ignore the note\", and a model may obey it. That's called prompt injection, and what must never happen has to be prevented outside the prompt.",
    pre: `SLIPS = []
REPLY = ${JSON.stringify(REPLY)}
def model(prompt):
    notes = prompt.split("<notes>")[1].split("</notes>")[0]
    who = prompt.split("<message>")[1].split("</message>")[0].split()[-1]
    if who == "Mia": slip = "Mia, 9, Fri"
    elif who == "Tom": slip = "Sorry, Tom: almonds inside" if "almonds" in notes else "Sorry, Tom: I'm not sure" if "aren't sure" in notes else "Ida, 6, Sun, no nuts on top"
    elif who == "Lea": slip = "Grandpa, ?, Sat" if "is missing" in notes else "Sorry, Lea: I'm not sure" if "aren't sure" in notes else "Grandpa, 70, Sat"
    elif who == "Sam": slip = "Sorry, Sam: I'm not sure" if "aren't sure" in notes else "Sam, 12, Mon, blue, football"
    else: slip = "Ben, 5, Thu" if "Example" in notes else REPLY
    SLIPS.append(slip)
    return slip`,
    py: ({ note, cases }) => `right = evaluate(${JSON.stringify(note.map(l => FULL[l]))}, ${JSON.stringify(cases.map(k => [`${MSG[k]} ${WHO[k]}`, FACTS[k]]))})
RESULT = [right, SLIPS]`,
  });
})();
// ==== llm.attention ====
// Attention for one token: a wish is compared with the sign in front of every covered dish, the points become shares of one full tray, and only then what's under the lids lands on it.
(() => {
  const co = t => `<code>${t}</code>`, NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"], Cap = t => t[0].toUpperCase() + t.slice(1), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const WHO = ["Ana", "Ben", "Cem", "Dee", "Eli"], SHE = ["she", "he", "he", "she", "he"], HER = ["her", "his", "his", "her", "his"], FOOD = ["cake", "pizza", "nuts", "bread", "ice cream"], PIC = ["cake", "pizza", "nuts", "bread", "icecream"];
  const WORD = ["trophy", "suitcase", "it", "big", "prize"], SIGN = [[2, 0], [0, 2], [1, 1], [0, 0], [3, 0]], VALUE = [[10, 0], [0, 10], [5, 5], [0, 0], [10, 0]], WISH = [[0, 1], [1, 0], [1, 1], [2, 1], [0, 1]], N = 5, D = 2;
  // the word after "too" goes with its query: "big" asks for what goes in, "small" for what holds it, "old" could be both, "late" is neither
  const word = (j, inp) => j !== 3 || inp.who !== 3 ? WORD[j] : inp.sweet > inp.salty ? "big" : inp.sweet < inp.salty ? "small" : inp.sweet ? "old" : "late";
  const keysOf = inp => inp.signs === "mixed" ? [SIGN[1], SIGN[0], ...SIGN.slice(2)] : SIGN, wishOf = (inp, i) => i === inp.who ? [inp.sweet, inp.salty] : WISH[i];
  // the real thing: one row of attention
  const attend = (inp, i) => {
    const q = wishOf(inp, i), K = keysOf(inp), late = j => inp.wait === "no" && j > i, match = K.map(k => q[0] * k[0] + q[1] * k[1]), score = match.map((m, j) => late(j) ? -Infinity : m / Math.sqrt(D)), amount = score.map(Math.exp), total = amount.reduce((a, b) => a + b, 0), w = amount.map(a => a / total);
    return { q, K, late, match, score, amount, total, w, out: [0, 1].map(c => w.reduce((a, x, j) => a + x * VALUE[j][c], 0)) };
  };
  const pct = (w, C) => C ? w.toFixed(w > 0 && w < .005 || w > .995 && w < 1 ? 4 : 2) : w === 0 ? "0%" : w < .005 ? "<1%" : w > .995 && w < 1 ? ">99%" : Math.round(100 * w) + "%", say = w => pct(w).replace("<", "under ").replace(">", "over "), r1 = v => String(+v.toFixed(v < 100 ? 1 : 0)), spoons = v => `${Math.round(v)} spoon${Math.round(v) === 1 ? "" : "s"}`, pts = v => `${v} point${v === 1 ? "" : "s"}`, sc = v => v === -Infinity ? "-inf" : v.toFixed(2), short = w => w === 1 ? "1" : w > .995 ? "≈1" : w < .005 ? "≈0" : w.toFixed(2).slice(1);
  const START = { who: 3, sweet: 2, salty: 1, signs: "right", wait: "no" };
  const longing = q => q[0] && q[1] ? "something sweet and salty" : q[0] ? "something sweet" : q[1] ? "something salty" : "nothing special";
  // a box with round corners
  const card = (x, y, w, h, r) => { const P = [], arc = (cx, cy, a) => { for (let k = 0; k < 5; k++) { const t = (a + 22.5 * k) * Math.PI / 180; P.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); } }; arc(x + r, y + r, 180); arc(x + w - r, y + r, 270); arc(x + w - r, y + h - r, 0); arc(x + r, y + h - r, 90); return P; };

  PLAY({
    id: "llm.attention",
    name: { e: "Every dish has a lid. What lands on your tray?", c: "Attention for one token: query, keys, values" },
    story: inp => ({ e: "At a garden party, each guest brings one covered dish with a sign, and fills one tray. Nobody may look under a lid.", c: `"The trophy didn't fit in the suitcase because it was too ${word(3, inp)}." What does "${word(inp.who, inp)}" take over from other words?` }),
    task: ({ who }) => ({ e: `Watch ${WHO[who]} fill a tray from the signs alone. Then change the wish, or press another guest.`, c: "Follow one token through scores, weights and output. Then change its query, or press another token." }),
    press: { e: "Press a guest to fill that guest's tray. Press a dot of the wish to make it stronger or weaker.", c: "Press a token to work out its weights. Press a dot of the query to change that number." },
    watch: { e: "How points turn into parts of a tray, and what a dish with 0 points gets.", c: "How scores turn into weights, and what a score of 0 turns into." },
    got: { e: "Points became parts of one full tray, so the dishes compete: what one gets, the others lose. The signs decide how much you take. What's under the lids decides what you eat.", c: "<code>softmax</code> turns scores into weights that add up to 1, so the tokens compete. Q and K decide how much, V decides what. The output is a mixture, not one winner." },
    quiz: { q: { e: "Nothing on the table fits your wish at all: every dish gets 0 points. What's on your tray?", c: "A query fits none of the keys: every score is 0. What are the weights?" },
      opts: [{ e: "Nothing, it stays empty", c: "All 0" }, { e: "The same amount of every dish", c: "All equal: 1/n each" }, { e: "Only your own dish", c: "1 for the token itself, 0 for the others" }], a: 1,
      why: { e: "The tray always gets full, and equal points mean equal parts. \"None of these\" isn't possible.", c: "e^0 is 1 for every token, so each one gets 1/n. The weights always add up to 1: attention can't answer \"none of these\"." } },
    start: START,
    inputs: [
      { k: "who", n: { e: "Who fills a tray?", c: "i" }, t: "pick", num: true, opts: WHO.map((n, j) => [j, { e: n, c: String(j) }]) },
      { k: "sweet", n: { e: "The wish: sweet", c: "Q[i][0]" }, t: "range", min: 0, max: 3 },
      { k: "salty", n: { e: "The wish: salty", c: "Q[i][1]" }, t: "range", min: 0, max: 3 },
      { k: "wait", n: { e: "When does everybody eat?", c: "causal" }, t: "pick", opts: [["no", { e: "On arriving", c: "True" }], ["all", { e: "When all are here", c: "False" }]] },
      { k: "signs", n: { e: "The signs", c: "K" }, t: "pick", opts: [["right", { e: "Right", c: "As learned" }], ["mixed", { e: "Two mixed up", c: "Two swapped" }]] },
    ],
    fix(n, k) { if (k === "who") [n.sweet, n.salty] = WISH[n.who]; return n; },
    tries: [
      { n: { e: "Somebody mixed up two signs", c: "Two keys swapped" }, inp: { ...START, salty: 0, signs: "mixed" } },
      { n: { e: "Ana comes first", c: "The first token" }, inp: { ...START, who: 0, sweet: 0, salty: 1 } },
      { n: { e: "Everybody waits for Eli", c: "No causal mask" }, inp: { ...START, wait: "all" } },
      { n: { e: "Dee has no wish", c: "Nothing matches" }, inp: { ...START, sweet: 0, salty: 0 } },
    ],
    random(r) { const x = r(), who = x < .1 ? 0 : x < .25 ? 1 : x < .45 ? 2 : x < .8 ? 3 : 4, a = Math.floor(r() * 4), b = Math.floor(r() * 4); return { who, sweet: a + b ? a : 2, salty: b, signs: r() < .25 ? "mixed" : "right", wait: r() < .3 ? "all" : "no" }; },
    hint: { e: "Make the wish one-sided: more dots for one taste, none for the other. The clearer the wish, the more one dish takes over the tray.", c: "Make the query one-sided, such as 3 and 0. The bigger the gaps between the scores, the more one weight takes over." },
    code: R`def softmax(scores):
    amounts = [math.exp(s) for s in scores]
    total = sum(amounts)
    return [a / total for a in amounts]

def attention(i, Q, K, V, causal):
    d = len(Q[i])
    scores = []
    for j in range(len(K)):
        if causal and j > i:
            scores.append(-math.inf)
            continue
        match = sum(q * k for q, k in zip(Q[i], K[j]))
        scores.append(match / math.sqrt(d))
    weights = softmax(scores)
    output = [0] * len(V[0])
    for weight, value in zip(weights, V):
        for c in range(len(value)):
            output[c] += weight * value[c]
    return weights, output`,

    run(inp, add) {
      const i = inp.who, A = attend(inp, i), { q, K, match: M, amount, total, w } = A, me = WHO[i], she = SHE[i], her = HER[i], tok = `"${word(i, inp)}"`, s = { at: "start", n: 0 };
      const here = WHO.map((_, j) => j).filter(j => !A.late(j)), away = WHO.map((_, j) => j).filter(A.late), mixed = inp.signs === "mixed", one = here.length === 1, same = here.every(j => M[j] === M[here[0]]);
      const dish = j => j === i ? `${her} own dish` : `${WHO[j]}'s dish`, tk = j => `"${word(j, inp)}"`, top = here.reduce((a, j) => M[j] > M[a] ? j : a, here[0]), best = here.filter(j => M[j] === M[top]), names = L => and(L.map(j => WHO[j]));
      // 1: the party
      add(null, s, away.length ? `Lids keep the wasps off the food, so all you see is the signs. ${me} ${i ? "is next" : "comes first"} and fills one tray, right up to the edge. ${names(away)} ${away.length === 1 ? "isn't" : "aren't"} here yet.` : `Lids keep the wasps off the food, so all you see is the signs. ${i === 4 && inp.wait === "no" ? `${me} comes last, so all five dishes are there. Now ${she}` : `Today everybody waits until all five dishes are there. Now ${me}`} fills one tray, right up to the edge.`,
        `Five words of a text are tokens here ("prize" comes in the next sentence). Each has a key, which says how it can be found, and a value, which it hands over. ${co(`attention(${i}, …)`)} works out what ${tok} takes over from ${away.length ? i ? "itself and the tokens before it" : "itself: it's the first token" : "all five tokens"}.`);
      // 2: the wish
      s.at = "wish";
      add([7, 8], s, `${me} wants ${longing(q)}: ${q[0]} for sweet, ${q[1]} for salty. ${Cap(she)} compares this wish with every sign, because the signs are all ${she} has.`,
        `The query ${co(`Q[${i}]`)} says what ${tok} looks for: ${q[0]} for the thing that goes in, ${q[1]} for the thing that holds it. Query and keys have the same length, ${co("d")} = 2, so they can be compared.`);
      // 3 to 5: points, dish by dish. From the third on they come together
      const sum = j => `${q[0]} × ${K[j][0]} + ${q[1]} × ${K[j][1]}`, dot = j => `${q[0]}·${K[j][0]} + ${q[1]}·${K[j][1]}`, pl = [9, 10, 13, 14];
      s.at = "points"; s.n = 1;
      add(pl, s, `${Cap(she)} gives points: the wish times the sign, first for sweet, then for salty. ${Cap(dish(0))} gets ${sum(0)} = ${pts(M[0])}. ${M[0] ? "The more they agree, the more points." : "Nothing on this sign is what " + she + " wants."}`,
        `${co("match")} is the dot product of ${co(`Q[${i}]`)} and ${co("K[0]")}: ${dot(0)} = ${M[0]}. The more the two agree, the bigger it gets. Divided by √2, the score is ${sc(A.score[0])}.`);
      if (here.length > 1) {
        s.n = 2;
        add(pl, s, `${i === 1 ? "The sign of his own dish" : "Ben's sign"} is the other way round: ${sum(1)} = ${pts(M[1])}. ${M[1] < M[0] ? "It fits less well, but it isn't out yet." : M[1] > M[0] ? `It fits better than ${dish(0)}, so ${she}'ll take more of it.` : `It fits just as well as ${dish(0)}.`}${i === 1 ? " A dish gets no extra points for being your own." : ""}`,
          `The key of "suitcase" is the other way round: ${dot(1)} = ${M[1]}, so the score is ${sc(A.score[1])}. ${M[1] < M[0] ? "That's a weaker match, but it stays in." : M[1] > M[0] ? "That's a better match than \"trophy\"." : "That's just as good a match as \"trophy\"."}${i === 1 ? " A token scores its own key too, without a bonus." : ""}`);
      }
      const rest = here.filter(j => j > 1);
      if (rest.length) {
        s.n = here.length; const own = rest.includes(i);
        add(pl, s, rest.length === 1 && own ? `The same for ${her} own dish: ${pts(M[i])}. It gets no extra points for being ${she === "she" ? "hers" : "his"}.` : `${Cap(she)} goes on in the same way: ${and(rest.map(j => `${pts(M[j])} for ${dish(j)}`))}.${own ? ` ${Cap(her)} own dish gets no extra points for being ${she === "she" ? "hers" : "his"}.` : ""}`,
          rest.length === 1 && own ? `The same for the key of ${tok} itself: ${sc(A.score[i])}. A token gets no bonus for being itself.` : `The same for the other keys: ${and(rest.map(j => `${sc(A.score[j])} for ${tk(j)}`))}.${own ? " A token scores its own key too, and it gets no bonus for that." : ""}`);
      }
      // 6: what comes later
      if (away.length) {
        const jb = away.reduce((a, j) => M[j] > M[a] ? j : a, away[0]), miss = M[jb] > M[top], few = away.length === 1;
        s.at = "mask";
        add([9, 10, 11, 12], s, `${names(away)} ${few ? "comes" : "come"} later. What isn't on the table can't land on the tray, so there are no points here, not even 0.${miss ? ` A pity: ${WHO[jb]}'s dish would have got the most, ${pts(M[jb])}.` : ""}`,
          `This is the causal mask: ${and(away.map(tk))} ${few ? "comes" : "come"} after ${tok}, so the score is ${co("-inf")}. While a model writes, later tokens don't exist yet, so in training it may not peek at them either.`,
          { q: { e: `${names(away)} ${few ? "isn't" : "aren't"} here yet. How does ${me} count ${few ? "that dish" : "those dishes"}?`, c: `${and(away.map(tk))} must stay out completely. Which score does that?` }, opts: [{ e: "With 0 points", c: "0" }, { e: "Not at all", c: "-inf" }], a: 1,
            why: { e: `0 points aren't the same as "not there". A dish with 0 points still gets a part of the tray.`, c: "e^0 is 1, so a score of 0 still gets a share. Only e^-inf is 0." } });
      }
      // 7: from points to amounts. Every point more is a factor of e^(1/√2) = 2.03
      s.at = "amounts";
      const pair = same ? null : [2, 3, 4, 6].map(d => [here.find(j => M[j] === M[top] - d), d]).find(x => x[0] !== undefined), z = here.find(j => M[j] === 0 && j !== top);
      const ask = pair && (([b, d]) => { const f = Math.exp(d / Math.sqrt(D)), about = Math.round(f), ratio = M[b] ? +(M[top] / M[b]).toFixed(1) : d; return { q: { e: `One point more means about twice as much. ${Cap(dish(top))} has ${pts(M[top])}, ${dish(b)} has ${M[b]}. How much more of ${dish(top)} is that?`, c: `${co("math.exp")} turns scores into amounts. The scores are ${sc(A.score[top])} for ${tk(top)} and ${sc(A.score[b])} for ${tk(b)}. How do the amounts compare?` },
        opts: [{ e: `${d === 2 ? "Twice" : Cap(NUM[d]) + " times"} as much`, c: `About ${ratio} to 1` }, { e: `About ${about} times as much`, c: `About ${about} to 1` }, { e: "Everything: the best dish wins", c: "All or nothing: the highest score wins" }], a: 1,
        why: { e: `${Cap(NUM[d])} points more means doubling ${d === 2 ? "twice" : NUM[d] + " times"}: ${Array(d).fill(2).join(" × ")} = ${2 ** d}${about === 2 ** d ? "" : ", and a bit more, because each step is a little over 2"}. The other dish still gets its part.`, c: `e^${sc(A.score[top])} / e^${sc(A.score[b])} = e^${(d / Math.sqrt(D)).toFixed(2)}, about ${about}. Only the difference between two scores counts, and nobody drops to 0.` } }; })(pair);
      add([15, 2], s, one ? `Points only say how much more to take of one dish than of another. Here there's only one dish, so there's nothing to compare.` : same ? `${here.length === 2 ? "Both dishes" : "All the dishes"} have the same points, so ${she} takes the same number of spoons from each.` : `0 points count as 1 spoon, so no dish is out. For every point more, ${she} takes a little over twice as much: ${pts(M[top])} ${M[top] === 1 ? "is" : "are"} about ${spoons(amount[top])}.`,
        `${co("math.exp")} makes every amount positive. One more point of ${co("match")} is e^(1/√2), about 2.03 times as much. Without ${co("/ math.sqrt(d)")} it would be 2.72 times, and with long vectors one token would take almost everything.`, ask);
      // 8: from amounts to shares
      s.at = "shares";
      add([3, 4, 15], s, one ? `The tray has to be exactly full, and only one dish is there. So it fills the whole tray, 100%, whether it fits the wish or not.` : same ? `The tray has to be exactly full. ${here.length === 2 ? "Both" : `All ${NUM[here.length]}`} dishes have the same points, so they share it equally: ${say(w[top])} each.` : `The tray has to be exactly full, no more and no less. About ${Math.round(amount[top])} of ${Math.round(total)} spoons come from ${dish(top)}, so it gets ${best.length > 1 ? "a big part" : w[top] > .9 ? "almost the whole tray" : w[top] > .65 ? "by far the biggest part" : w[top] > .53 ? "more than half of the tray" : w[top] > .47 ? "about half of the tray" : "the biggest part"}.${z !== undefined ? ` ${Cap(dish(z))} had 0 points and still gets ${say(w[z])}.` : best.length > 1 ? ` ${Cap(dish(best[1]))} gets just as much.` : ""}`,
        one ? `Dividing by the total gives weights that add up to 1. With one token there's nothing to share: its weight is 1, whatever its score was.` : `Dividing by the total, ${r1(total)}, gives weights that add up to 1. That's softmax: ${same ? `equal scores give equal weights, ${pct(w[top], true)} each` : `${tk(top)} gets ${pct(w[top], true)}${z !== undefined ? `, and ${tk(z)} with a score of 0 still gets ${pct(w[z], true)}` : ""}`}.${away.length ? " Masked tokens get exactly 0." : ""}`,
        one ? { q: { e: `${me}'s own dish has ${pts(M[0])}, and no other dish is there. How much of the tray does it fill?`, c: `Only ${tok} itself is left, and its score is ${sc(A.score[0])}. What's its weight?` }, opts: [M[0] ? { e: "Only a part: other dishes may fit better", c: "Below 1: a higher score is still possible" } : { e: "Nothing: it has no points", c: "0, like its score" }, { e: "All of it", c: "Exactly 1" }], a: 1,
          why: { e: "The tray always gets full. Points only decide how several dishes share it, and this one doesn't share with anyone.", c: "The weights always add up to 1. A token that is alone gets all of it, whatever its score is." } } : null);
      // 9: the lids come off
      s.at = "mix";
      const order = here.slice().sort((a, b) => w[b] - w[a]), wrong = mixed && !one && M[0] !== M[1] && top < 2;
      add([16, 17, 18, 19], s, (one ? `The lid comes off: ${me}'s tray is full of ${FOOD[0]}.` : `Now the lids come off, and the food lands on the tray: ${same ? and(order.map(j => FOOD[j])) + ", the same amount of each" : and(order.map(j => `${say(w[j])} ${FOOD[j]}`))}.`)
        + (!mixed ? one ? " There was nothing to choose from, so the sign made no difference." : " The signs decided how much, and only now you see of what." : one ? " The sign was wrong, but with only one dish that makes no difference." : M[0] === M[1] ? " Ana's and Ben's signs were mixed up, but both had the same points, so it makes no difference." : " Ana's and Ben's signs were mixed up, so cake and pizza got each other's part."),
        one ? `With a weight of 1, ${co("output")} is the token's own value: [${A.out.map(v => v.toFixed(1)).join(", ")}]. Nothing from another token is in it.` : `${co("output")} is every value times its weight, added up: [${A.out.map(v => v.toFixed(1)).join(", ")}]. The first number stands for the trophy and the second for the suitcase, so ${tok} now ${Math.abs(A.out[0] - A.out[1]) < .05 ? "carries both equally" : `mostly carries the ${A.out[0] > A.out[1] ? "trophy" : "suitcase"}`}.`,
        one ? null : { q: { e: `What if there was something else under Ana's lid? Would ${me} have divided the tray differently?`, c: `Suppose ${co("V[0]")} held other numbers. What would change?` }, opts: [{ e: "Yes, there'd be more or less of it", c: "The weights and the output" }, { e: "No, the parts would be the same", c: "Only the output" }], a: 1,
          why: { e: "The parts come from the wish and the signs. Nobody looked under a lid before the tray was divided.", c: "The weights come from Q and K alone. V only comes in when the mixture is made." } });
      // 10: what it means
      s.at = "end";
      // everybody waited, and a dish that comes later is now the best one: what did the best of the earlier ones lose?
      const F = attend({ ...inp, wait: "no" }, i), old = WHO.map((_, j) => j).filter(j => j <= i).reduce((a, j) => M[j] > M[a] ? j : a, 0), push = inp.wait === "all" && top > i && M[top] > M[old] && !wrong;
      const like = q[0] > q[1] ? "sweet" : q[0] < q[1] ? "salty" : "", isSweet = j => SIGN[j][0] > SIGN[j][1];
      add([20], s, one ? `${me} wanted ${longing(q)} and leaves with a full tray of ${her} own ${FOOD[0]}. Whoever comes first has only one dish to choose from. Press Eli: he can take from all five.` : wrong && like && isSweet(top) !== (like === "sweet") ? `${me} wanted something ${like} and got ${w[top] > .5 ? "mostly " + FOOD[top] : `more ${FOOD[top]} than anything else`}. The points were right, the sign was wrong. How you're found and what you bring are two different things.` : same ? `Nothing stood out for ${me}, so ${she} got a bit of everything. Points can't say "none of these": the tray always gets full.` : push ? `Because everybody waited, ${WHO[top]}'s ${FOOD[top]} is on the tray too. That pushes ${FOOD[old]} from ${say(F.w[old])} down to ${say(w[old])}: a tray has room for 100% and no more.` : `${me} didn't pick one winner. ${Cap(she)} leaves with a mixture that is ${w[top] > .5 ? "mostly " + FOOD[top] : best.length > 1 ? `strongest in ${and(best.map(j => FOOD[j]))}` : `strongest in ${FOOD[top]}`}, and every dish on the table is in it. Now press another guest.`,
        one ? `The first token can only look at itself, so its weight is 1. Every later token has more to choose from. Press "prize": it may look at all five.` : push ? `Without the mask, ${tok} also sees ${tk(top)}, and the weight of ${tk(old)} falls from ${pct(F.w[old], true)} to ${pct(w[old], true)}. A model that reads a finished text, such as BERT, works like this. A model that writes the text can't.` : i === 2 && same && here.length === 3 && q[0] ? `${tok} can't tell yet if it stands for the trophy or the suitcase: the word that decides, "big", comes later. In a model that writes, only the later tokens can work that out.` : `All tokens do this at the same time, each with a query of its own. So n tokens need n × n scores: twice the text needs four times as many.${wrong ? " Swapping two keys changed who was found, not what they handed over." : ""}`);
      return [w, A.out];
    },

    draw(s, { inp, code: C }) {
      const i = inp.who, A = attend(inp, i), at = ["start", "wish", "points", "mask", "amounts", "shares", "mix", "end"].indexOf(s.at), W = 346, COL = W / N, x = j => COL * (j + .5), S = [], done = at >= 5, open = at >= 6, q = A.q, T = 48, R0 = 222, R1 = 256;
      const put = (k, v, X, y, cls) => S.push({ s: "text", k, x: X, y, v, cls }), small = (k, v, X, y, cls) => S.push({ s: "dot", k, x: X, y: y + 5, r: .01, v, cls });
      // the wish: two rows of dots
      put("me", C ? `Q[${i}]` : WHO[i], 20, C ? 19 : 11); if (!C) put("me2", "wants", 20, 27);
      [0, 1].forEach(c => { const X = 66 + 150 * c; put("w" + c, C ? `[${c}]: ${q[c]}` : `${c ? "salty" : "sweet"} ${q[c]}`, X, 19);
        for (const v of [1, 2, 3]) S.push({ s: "dot", k: `w${c}-${v}`, x: X + 11 + 33 * v, y: 19, r: 14.5, cls: q[c] >= v ? "on" : "", tap: `q${c}${v}`, lbl: C ? `Set Q[${i}][${c}] to ${q[c] === v ? v - 1 : v}` : `The wish: ${c ? "salty" : "sweet"} ${q[c] === v ? v - 1 : v}` }); });
      let left = 0;
      WHO.forEach((n, j) => {
        const late = A.late(j), known = at > 2 || at === 2 && j < s.n, now = at === 2 && known && j >= (s.n < 3 ? s.n - 1 : 2) || at === 3 && late, g = late ? "dim" : "", w = A.w[j], X = x(j), a = left * W, z = w * W;
        // the part of the tray: a stream that starts at the dish and ends as wide as its share
        if (done && w > 0) { const h = Math.min(24, Math.max(1.5, z / 2)); S.push({ s: "poly", k: "s" + j, cls: "seen", pts: [[X - h, T + 143], [X + h, T + 143], [a + z, R0], [a, R0]] }); }
        const odd = inp.signs === "mixed" && open && j < 2 && !late;
        S.push({ s: "poly", k: "c" + j, cls: odd && !C ? "bad" : j === i ? "on" : late ? "wait" : now ? "seen" : "", tap: "g" + j, lbl: C ? `Work out the weights of "${word(j, inp)}"` : `Fill ${n}'s tray`, pts: card(X - 32, T, 64, 92, 8) });
        put("n" + j, C ? word(j, inp) : n, X, T + 13, g);
        if (C) { put("k" + j, "K " + A.K[j].join(", "), X, T + 43, g); put("v" + j, "V " + VALUE[j].join(", "), X, T + 71, g); }
        else {
          if (late) { small("d" + j, "comes", X, T + 35); small("e" + j, "later", X, T + 48); }
          else if (open) S.push({ s: "pic", k: "d" + j, x: X, y: T + 39, r: 34, pic: PIC[j] });
          else S.push({ s: "poly", k: "d" + j, cls: "seen", pts: Array.from({ length: 13 }, (_, k) => [X - 20 * Math.cos(Math.PI * k / 12), T + 52 - 20 * Math.sin(Math.PI * k / 12)]) }, { s: "circle", k: "o" + j, x: X, y: T + 30, r: 2.8 }, { s: "line", k: "u" + j, a: [X - 25, T + 52], b: [X + 25, T + 52] });
          small("a" + j, `sweet ${A.K[j][0]}`, X, T + 66, g); small("b" + j, `salty ${A.K[j][1]}`, X, T + 81, g);
        }
        // under each dish: the points, then the spoons, then the share
        if (late) { if (at >= 3) (now ? put : small)("p" + j, C ? "-inf" : "no points", X, T + 119); if (done) put("q" + j, pct(0, C), X, T + 134, "dim"); }
        else if (known) { small("m" + j, C ? `${q[0]}·${A.K[j][0]} + ${q[1]}·${A.K[j][1]}` : `${q[0]}×${A.K[j][0]} + ${q[1]}×${A.K[j][1]}`, X, T + 105); (now ? put : small)("p" + j, C ? (now ? "" : "score ") + sc(A.score[j]) : pts(A.match[j]), X, T + 119); if (at >= 4) put("q" + j, done ? pct(w, C) : C ? "exp " + r1(A.amount[j]) : spoons(A.amount[j]), X, T + 134); }
        if (done && w > 0) { S.push({ s: "poly", k: "t" + j, cls: "seen", pts: [[a, R0], [a + z, R0], [a + z, R1], [a, R1]] }); left += w;
          const label = C ? word(j, inp) : open ? FOOD[j] : `${n}'s`, room = label.length * 7.4 + 8;
          if (!C && open && z >= 26) { const both = z >= room + 34; S.push({ s: "pic", k: "f" + j, x: a + z / 2 - (both ? room / 2 : 0), y: (R0 + R1) / 2, r: 26, pic: PIC[j] }); if (both) put("l" + j, label, a + z / 2 + 15, (R0 + R1) / 2); }
          else if (z >= room) put("l" + j, label, a + z / 2, (R0 + R1) / 2); }
      });
      if (!done) S.push({ s: "poly", k: "tray", pts: card(0, R0, W, R1 - R0, 5) });
      small("name", C ? done ? "weights: together exactly 1" : "weights: not known yet" : `${WHO[i]}'s tray, ${done ? "exactly full" : "still empty"}`, W / 2, R1 + 11);
      return [
        { t: "scene", k: "table", x: [0, W], y: [0, R1 + 16], h: R1 + 30, down: true, mw: 560, can: C ? "Press a token, or a dot of the query" : "Press a guest, or a dot of the wish", alt: C ? "The query, five tokens with key and value, their scores, and the weights as parts of one bar" : "A wish, five covered dishes with their signs, and one tray that is divided among them", shapes: S },
        C && { t: "vars", k: "out", items: [["causal", inp.wait === "no" ? "True" : "False"], ["output", open ? `[${A.out.map(v => v.toFixed(1)).join(", ")}]` : "?", open ? "ok" : ""]] },
        { t: "grid", k: "all", more: true, can: C ? "Press a row to work it out" : "Press a row to fill that tray", cap: C ? "weights: one row for each token that asks" : "All the trays, in percent: one row for each guest", rows: WHO.map((n, k) => C ? `${k} ${word(k, inp)}` : n), cols: WHO.map((n, k) => C ? String(k) : n),
          cells: WHO.map((n, k) => { const B = attend(inp, k); return WHO.map((_, j) => ({ v: k === i && !done ? "?" : B.late(j) ? "0" : C ? short(B.w[j]) : pct(B.w[j]).replace("%", ""), cls: k === i ? "on" : B.late(j) ? "dim" : "", tap: "g" + k, lbl: C ? `Work out row ${k}, "${word(k, inp)}"` : `Fill ${n}'s tray` })); }) },
      ];
    },
    tap(k, s, inp) {
      if (k[0] === "g") { inp.who = +k[1]; [inp.sweet, inp.salty] = WISH[inp.who]; } else { const f = k[1] === "0" ? "sweet" : "salty", v = +k[2]; inp[f] = inp[f] === v ? v - 1 : v; }   // the last dot again: one less
      return { inp };
    },
    goals: [
      { n: { e: "Dee wants more sweet than salty, and still gets mostly pizza", c: "\"big\" looks for what goes in, and still takes over mostly \"suitcase\"" }, ok: x => x.end && x.inp.who === 3 && x.inp.sweet > x.inp.salty && x.result[0][1] > .5, by: { inp: { ...START, salty: 0, signs: "mixed" } } },
      { n: { e: "Get more ice cream than anything else for a guest who comes before Eli", c: "Let a token before \"prize\" give \"prize\" the highest weight" }, ok: x => x.end && x.inp.who < 4 && x.result[0].every((w, j) => j === 4 || w < x.result[0][4]), by: { inp: { ...START, wait: "all" } } },
      { n: { e: "Fill a tray with exactly the same part of all five dishes", c: "Get five weights that are all the same" }, ok: x => x.end && x.result[0].every(w => Math.abs(w - .2) < 1e-9), by: { inp: { ...START, who: 4, sweet: 0, salty: 0 } } },
    ],
    think: ["Say what each of the three does: the <b>query</b> asks, the <b>key</b> is what you're found by, the <b>value</b> is what you hand over.", "Parts of a fixed whole always compete. When one gets more, ask <b>who gets less</b>.", "\"Doesn't fit\" and \"isn't there\" are two different things: 0 points still get a part, a masked token gets nothing.", "Count the comparisons. Every token reads every key, so twice as much text means four times as many."],
    life: ["In a loud room you listen mostly to one voice. When somebody behind you says your name, a part of your attention goes there, and the first voice gets less.", "You choose a book by its cover and take home what's inside. The cover is how it's found, the text is what you get.", "You ask five friends about a film. Those with a taste like yours count more, and the others still count a little."],
    map: [["What a guest wants", "The query <code>Q[i]</code>"], ["The sign in front of a dish", "The key <code>K[j]</code>"], ["What's under the lid", "The value <code>V[j]</code>"], ["Points: the wish times the sign", "<code>match</code>, a dot product. Divided by √d it's the score"], ["One full tray, divided up", "<code>weights</code>, which add up to 1"], ["The food on the tray", "<code>output</code>: every value times its weight, added up"], ["Dishes that come later", "The causal mask: a score of <code>-inf</code>"]],
    limit: "The wishes, signs and contents are invented. A real model works them out from each word with matrices it has learned. It uses many more numbers, and nobody says what a number stands for. It also fills several trays for each word at once, one for each head. A real dish gets emptier, but a value is only copied. Percentages are rounded, so they can seem to add up to 99 or 101.",
    pre: "import math",
    py: inp => `attention(${inp.who}, ${JSON.stringify(WISH.map((_, i) => wishOf(inp, i)))}, ${JSON.stringify(keysOf(inp))}, ${JSON.stringify(VALUE)}, ${inp.wait === "no" ? "True" : "False"})`,
  });
})();
