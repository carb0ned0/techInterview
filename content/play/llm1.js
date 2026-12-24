// ==== llm.tokens ====
// Byte-pair encoding: shorthand signs for the letter pairs that turn up most, then new text written with those signs.
(() => {
  const START = { text: "fast fastest low lowest newest", k: 6, t: "slowest nicest" };
  const cut = t => t.split(" ").filter(Boolean).map(w => [...w]), n = (x, w) => `${x} ${w}${x === 1 ? "" : "s"}`, size = W => W.reduce((a, w) => a + w.length, 0), q = x => "'" + x + "'";
  // neighbours inside a word, in the order they are first met
  const count = W => { const m = new Map(); W.forEach(w => { for (let i = 0; i + 1 < w.length; i++) { const p = w[i] + "+" + w[i + 1]; m.set(p, (m.get(p) || 0) + 1); } }); return m; };
  const merge = (W, a, b) => { let done = 0; for (const w of W) for (let i = 0; i < w.length - 1; i++) if (w[i] === a && w[i + 1] === b) { w.splice(i, 2, a + b); done++; } return done; };
  const best = m => { let r = null; for (const [p, c] of m) if (!r || c > r[1]) r = [p, c]; return r; };   // the first one met wins a tie
  const times = x => x === 1 ? "once" : x === 2 ? "twice" : x + " times";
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
    add([...lines, 27], s({ part: 2, done: true, was: nl }), !H ? `${M.length ? "Not one of your signs fits" : "You know no signs"}, so all ${n(nl, "letter")} stay single. New words that look nothing like your notes take the most pieces. A chatbot reads piece by piece, so more pieces take more time and money.` : `Every piece has a number, and a chatbot gets only the <b>numbers</b>. You see the letter ${H.l} ${times(H.c)} in "${H.word}". It gets ${H.ids.join(", ")}, and the number ${idOf(H.v, M)} doesn't show that there's ${/[aefhilmnorsx]/.test(H.l) ? "an" : "a"} ${H.l} inside.`,
      !H ? `No merge matched, so <code>encode</code> returns single letters: ${n(end, "token")} for ${n(nl, "letter")}. Rare words, and many other languages, need more tokens for the same reason.` : `<code>encode</code> returns ${n(end, "token")} for ${n(nl, "letter")}, and each token is swapped for its number in the vocabulary. Counting the letter ${H.l} in "${H.word}" is hard for a model, because it reads ${H.ids.join(", ")}.`);
    return [M, neu];
  }
  PLAY({
    id: "llm.tokens",
    name: { e: "Shorthand: one sign for letters that go together", c: "Byte-pair encoding: how text becomes tokens" },
    story: { e: "You take fast notes. The two letters that stand together most often get one sign of their own. Then you count again, and signs can join into bigger signs. In the end you write new words with the signs you know.", c: "A language model reads <b>tokens</b>, not letters. <code>train()</code> learns them by joining the most common pair again and again. <code>encode()</code> then cuts new text with the learned merges." },
    start: START,
    inputs: [
      { k: "text", n: { e: "Your notes", c: "text" }, t: "text", max: 40 },
      { k: "t", n: { e: "New words", c: "new text" }, t: "text", max: 20 },
      { k: "k", n: { e: "Signs to learn", c: "k" }, t: "range", min: 0, max: 10 },
    ],
    fix(v) { for (const k of ["text", "t"]) v[k] = v[k].toLowerCase().replace(/\s+/g, " ").trim(); return v; },
    check: v => [v.text, v.t].some(x => /[^a-z ]/.test(x)) ? "Only the letters a to z and spaces here. Real tokenisers can take any symbol, because they work on bytes." : !v.text.trim() ? "Write at least one word in your notes." : !v.t.trim() ? "Write at least one new word." : v.text.length > 40 || v.t.length > 20 ? "That's too long for the picture: 40 letters for the notes, 20 for the new words." : "",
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
      // the pieces of each word, with a thin gap between two words; a piece keeps its name when it swallows its neighbour
      const row = (W, mark, tap) => { const out = []; W.forEach((w, x) => { if (x) out.push({ v: "␣", k: "g" + x, cls: "dim" }); let p = 0; w.forEach((v, i) => { const m = mark(w, i, v); out.push({ v, k: x + "-" + p, cls: m, ...(tap ? { tap: "w" + x, lbl: `Write ${q(w.join(""))} once more` } : {}) }); p += v.length; }); }); return out; };
      // which pieces belong to the pair that was picked: left to right, as they will be joined
      const hits = new Map(); if (s.pick) s.words.forEach(w => { const H = new Set(); for (let i = 0; i + 1 < w.length; i++) if (w[i] === s.pick[0] && w[i + 1] === s.pick[1]) { H.add(i); H.add(i + 1); i++; } hits.set(w, H); });
      const mark = (w, i, v) => hits.get(w) && hits.get(w).has(i) ? "on" : v === s.fresh ? "ok" : v.length > 1 ? "seen" : "", two = s.part === 2;
      const P = s.pairs ? [...s.pairs].map((x, i) => [...x, i]).sort((a, b) => b[1] - a[1] || a[2] - b[2]).slice(0, 4) : [];
      const notes = { k: "n", t: "cells", cap: code ? "words" : two ? "Your notes, now with signs" : "Your notes", items: row(s.words, two ? (w, i, v) => v.length > 1 ? "seen" : "" : mark, true) };
      const neu = { k: "t", t: "cells", cap: code ? (two ? "encode: words" : "new text, not cut yet") : two ? "The new words, in pieces" : "The new words, not cut yet", items: row(s.neu, two ? (w, i, v) => v === s.fresh ? "ok" : v.length > 1 ? "seen" : "" : () => "") };
      const now = size(two ? s.neu : s.words), start = !s.pairs && !s.show && !two;   // nothing counted yet: leave out the empty boards
      return [
        two ? neu : notes,
        { k: "v", t: "vars", items: [[code ? "tokens" : "Pieces", now === s.was ? now : `${s.was} → ${now}`, "on"], [code ? "len(merges)" : "Signs", s.M.length]] },
        !start && { k: "m", t: "cells", half: true, cap: code ? "merges, in order" : "Signs you know, in order", items: s.M.map(([a, b], i) => ({ v: a + b, sub: `${a}+${b}`, k: i, tap: "m" + i, lbl: `Stop learning after ${q(a + b)}`, cls: two ? (i === s.use ? "on" : "") : i === s.M.length - 1 && s.fresh ? "ok" : "" })), empty: code ? "[]" : "none yet" },
        two ? { k: "i", t: "cells", half: true, cap: code ? "token ids" : "What a chatbot gets: the numbers", items: s.done ? s.neu.flatMap((w, x) => { let p = 0; return w.map(v => { const c = { v: idOf(v, s.M), sub: v, k: x + "-" + p, cls: "on" }; p += v.length; return c; }); }) : [], empty: code ? "not yet" : "nothing yet" }
          : !start && !(s.show && s.old) && { k: "p", t: "cells", half: true, cap: s.old ? (code ? "pairs, as counted before that merge" : "As counted before the newest sign") : code ? "pairs, highest count first" : "Side by side most often", items: P.map(([p, c]) => ({ k: p, v: p.replace("+", " + "), sub: code ? c : times(c), cls: s.pick && p === s.pick.join("+") ? "on" : s.old ? "dim" : "" })), empty: s.pairs ? (code ? "Counter()" : "no neighbours left") : "not counted yet" },
        two ? notes : s.show && neu,
      ];
    },
    tap(k, s, inp) {
      if (k[0] === "m") { inp.k = +k.slice(1) + 1; return { inp }; }
      const w = inp.text.split(" ").filter(Boolean)[+k.slice(1)]; if (!w) return null;
      inp.text = (inp.text.trim() + " " + w); return { inp };
    },
    goals: [
      { n: { e: "Write notes from which the very first sign is \"th\"", c: "Choose a text for which merges[0] is ('t', 'h')" }, ok: x => x.s.M.length > 0 && x.s.M[0].join("") === "th", by: { inp: { text: "this path with the other", k: 3, t: "that thing" } } },
      { n: { e: "Get the new word \"banana\" into one or two pieces, with 4 signs at most", c: "Make encode(\"banana\") return 2 tokens or fewer, with k ≤ 4" }, ok: x => x.end && x.inp.t === "banana" && x.inp.k <= 4 && x.result[1][0].length <= 2, by: { inp: { text: "banana banana", k: 3, t: "banana" } } },
      { n: { e: "Know 5 signs or more, and find a new word of 6 letters that none of them helps with", c: "With 5 merges or more, find a word of 6+ letters that stays in single letters" }, ok: x => x.end && x.result[0].length >= 5 && x.result[1].some(w => w.length >= 6 && w.every(v => v.length === 1)) && x.result[1].flat().every(v => v.length === 1), by: { inp: { text: START.text, k: 6, t: "pyjamas" } } },
    ],
    think: ["When something repeats, <b>give it a short name</b> and use the name. Then look again: the names repeat too.", "Greedy steps can be enough: always take the pair that helps most now, then count again.", "Before you ask why a model gets something wrong, ask <b>what it really sees</b>. Here it's numbers for pieces, not letters.", "Keep learning and using apart: the list is made once, then used unchanged for every text."],
    life: ["In shorthand, common words and sounds get one quick stroke, so that the writer can keep up with speech.", "Morse code gives the shortest signal, a single dot, to E, the most common letter in English.", "Services that run language models usually count tokens for the price and for the longest text allowed."],
    map: [["Your notes", "The training <code>text</code>"], ["How often two pieces stand side by side", "The counter <code>pairs</code>"], ["A new sign", "A merge, such as <code>('l', 'o')</code>"], ["All signs, in the order you learned them", "The list <code>merges</code>"], ["Writing new words with the signs you know", "<code>encode(text, merges)</code>"], ["One piece", "A token"]],
    limit: "Real tokenisers learn from a huge amount of text and stop after tens of thousands of merges, or even more. They start from bytes, not letters, so any language or symbol works. Many also make the space part of a token, often at the start of a word. Here a space only separates words.",
    pre: "from collections import Counter",
    py: ({ text, k, t }) => `merges = train(${JSON.stringify(text)}, ${k})\nRESULT = [merges, encode(${JSON.stringify(t)}, merges)]`,
  });
})();
