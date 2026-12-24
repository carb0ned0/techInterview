// Dynamic programming: pay an exact price with the fewest coins, by noting the answer for every smaller price first.
(() => {
  const NONE = Infinity, coin = n => n === 1 ? "1 coin" : n + " coins", list = (L, w) => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + ` ${w} ` + L[L.length - 1];
  // always take the biggest coin that still fits: the habit most people start with
  const greedy = (coins, amount) => { const take = []; let left = amount; while (left) { const c = Math.max(...coins.filter(x => x <= left)); if (c < 0) break; take.push(c); left -= c; } return { take, left }; };
  // the same question asked without notes: count how often each amount is worked out
  const plain = (coins, amount) => { const n = {}; const ask = a => { n[a] = (n[a] || 0) + 1; for (const c of coins) if (c <= a) ask(a - c); }; ask(amount); return n; };
  PLAY({
    id: "dsa.dp",
    name: { e: "How few coins can you pay with?", c: "Coin change: a table filled from small to large" },
    story: { e: "A snack machine at the school fair takes special coins and gives no change, so you must pay the exact price. You have plenty of every coin and want to put in as few as you can. Start with tiny prices and keep notes.", c: "<code>best[a]</code> is the fewest coins that make <code>a</code>. Every entry is built from smaller entries that are already filled in. <code>last[a]</code> remembers the coin, so the coins can be found again." },
    start: { coins: [1, 3, 4], amount: 6 },
    inputs: [
      { k: "amount", n: { e: "Price", c: "amount" }, t: "range", min: 1, max: 14 },
      { k: "coins", n: { e: "Coins", c: "coins" }, t: "list", max: 24 },
    ],
    fix(n) { n.coins = [...new Set(n.coins)].sort((a, b) => a - b); return n; },
    check: n => !n.coins.length ? "Keep at least one kind of coin." : n.coins.some(c => !Number.isInteger(c) || c < 1 || c > 14) ? "Use whole coins from 1 to 14, with commas between them." : n.coins.length > 5 ? "At most 5 kinds of coin, so that the picture stays readable." : "",
    tries: [
      { n: { e: "Coins 1, 2, 5: biggest first is fine", c: "Greedy works: 1, 2, 5" }, inp: { coins: [1, 2, 5], amount: 9 } },
      { n: { e: "A price you can't pay", c: "Impossible: 5, 7 for 6" }, inp: { coins: [5, 7], amount: 6 } },
      { n: { e: "Biggest first gets stuck", c: "Greedy gets stuck" }, inp: { coins: [3, 5], amount: 9 } },
    ],
    keep: true,
    random(r) { const s = new Set(r() < .75 ? [1] : [2]), n = 2 + Math.floor(r() * 3); while (s.size < n) s.add(2 + Math.floor(r() * 7)); return { coins: [...s].sort((a, b) => a - b), amount: 5 + Math.floor(r() * 10) }; },
    hint: { e: "Press a coin to add it or take it away. Press one of the notes to make that the price.", c: "Press a coin to add or remove it. Press an entry of <code>best</code> to make that the amount." },
    code: R`def coin_change(coins, amount):
    inf = float("inf")
    best = [0] + [inf] * amount
    last = [0] * (amount + 1)
    for a in range(1, amount + 1):
        for c in coins:
            if c > a: continue
            n = best[a - c] + 1
            if n < best[a]:
                best[a] = n
                last[a] = c
    if best[amount] == inf:
        return -1, []
    used, a = [], amount
    while a > 0:
        used.append(last[a])
        a -= last[a]
    return best[amount], used`,
    run({ coins, amount }, add) {
      const best = [0, ...Array(amount).fill(NONE)], last = Array(amount + 1).fill(0), used = [], path = [];
      const G = greedy(coins, amount), n = plain(coins, amount), all = Object.values(n).reduce((x, y) => x + y, 0);
      const say = v => v === NONE ? { e: "There is no way", c: "inf" } : { e: coin(v), c: String(v) };
      const s = o => Object.assign({ at: null, opts: [], pick: 0, filled: 0, sum: false, phase: "fill", best, last, used, path, calls: all }, o);
      add([2, 3, 4], s({ phase: "start" }), `The price is ${amount}. ${G.left ? `Always taking the biggest coin that fits gets stuck: ${G.left} is left and no coin fits. Is there another way?` : `Always taking the biggest coin that fits needs ${coin(G.take.length)}. Is that really the fewest?`} Start your notes with the easiest price: 0 needs 0 coins.`,
        `<code>best[0] = 0</code> is the base case: nothing to pay, no coins. Every other entry starts at <code>inf</code>, which means "no way found yet".`);
      const min = coins[0];
      if (min > 1) { const upto = Math.min(min - 1, amount), many = upto > 1; add([5, 6, 7], s({ at: many ? null : 1, filled: upto }), `${many ? `Prices 1 ${upto === 2 ? "and" : "to"} ${upto} are` : "Price 1 is"} smaller than your smallest coin, ${min}. No coin fits, so you note "no way".`, `For <code>a</code> ${many ? `from 1 to ${upto}` : "= 1"}, <code>c > a</code> for every coin, and ${many ? "these entries stay" : "this entry stays"} at <code>inf</code>.`); }
      const want = Math.min(3, coins.length), askAt = Array.from({ length: amount }, (_, i) => i + 1).find(a => coins.filter(c => c <= a).length >= Math.max(2, want));
      for (let a = min; a <= amount; a++) {
        const F = coins.filter(c => c <= a), from = F.map(c => a - c), one = F.length === 1;
        let ask = null;
        if (a === askAt) {
          const every = Array.from({ length: a }, (_, i) => a - 1 - i), right = { e: list(from, "and"), c: from.map(x => `best[${x}]`).join(", ") };
          const o = [{ e: `Only ${a - 1}, the one just before`, c: `best[${a - 1}]` }, right, { e: "Every smaller price", c: `best[0] to best[${a - 1}]` }].filter((x, i) => i === 0 ? from.join() !== String(a - 1) : i === 1 || every.length > from.length);
          ask = { q: { e: `The price is now ${a}, and the coin you put in last is ${list(F, "or")}. Which of your notes help?`, c: `a = ${a}, coins ${F.join(", ")}. Which entries does the inner loop read?` }, opts: o, a: o.indexOf(right), why: { e: `Take the last coin away and see what was paid before it: ${F.map(c => `${a} − ${c} = ${a - c}`).join(", ")}.`, c: `It reads <code>best[a - c]</code> once for each coin: ${F.map(c => `${a} - ${c} = ${a - c}`).join(", ")}.` } };
        }
        add([5, 6], s({ at: a, opts: F, filled: a - 1 }),
          `Price ${a}. ${one ? `Only coin ${F[0]} fits, so it must go in last. Before it you paid ${from[0]}.` : `The last coin you put in is ${list(F, "or")}, so before it you paid ${list(from, "or")}.`} You already have ${one ? "a note for that" : "notes for those"}.`,
          `<code>a = ${a}</code>. Try each coin as the last one: ${F.map(c => `<code>best[${a - c}]</code>`).join(", ")}. ${one ? "It is" : "They are"} already filled in, because the loop goes from small to large.`, ask);
        let took = false, ties = 0;
        for (const c of F) if (best[a - c] + 1 < best[a]) { best[a] = best[a - c] + 1; last[a] = c; took = true; }
        for (const c of F) if (took && best[a - c] + 1 === best[a]) ties++;
        const c = last[a], v = best[a]; let q = null;
        if (a === amount && !one) {
          const pool = (v === NONE ? [v, 1, 2, 3] : [v, v - 1, G.left || G.take.length === v ? v + 1 : G.take.length, NONE]).filter(x => x > 0).sort((x, y) => x - y);
          q = { q: { e: `So how many coins do you need for ${a}, at the least?`, c: `What does best[${a}] become?` }, opts: pool.map(say), a: pool.indexOf(v), why: v === NONE ? { e: "Every smaller price you could come from has no way either, so one more coin doesn't help.", c: "inf + 1 is still inf, so nothing is smaller than what is there already." } : { e: a === c ? `The coin ${c} pays it alone, and nothing beats a single coin.` : `Paying ${a - c} takes ${coin(best[a - c])}. Add coin ${c} and you have ${coin(v)}. No other last coin does better.`, c: `best[${a - c}] + 1 = ${v} is the smallest of the ${F.length} candidates.` } };
        }
        add(took ? [8, 9, 10, 11] : [8, 9], s({ at: a, opts: F, pick: c, filled: a, sum: true }),
          !took ? `Your ${one ? `note for ${from[0]} says` : "notes for those prices all say"} "no way". So there is no way to pay ${a} either.`
            : one ? `Paying ${a - c} takes ${coin(best[a - c])}. Add coin ${c}, and price ${a} takes <b>${coin(v)}</b>. Note the answer and the last coin.`
              : `The smallest total is ${v}: ${a === c ? `coin ${c} alone pays it` : `pay ${a - c} first, then add coin ${c}`}. ${ties > 1 ? (ties > 2 ? "Other ways are" : "Another way is") + " just as good, and one is enough. " : ""}Note <b>${coin(v)}</b>, and that ${c} went in last.`,
          !took ? `For every coin that fits, <code>best[a - c]</code> is <code>inf</code>, and so is <code>n</code>. It is never smaller. <code>best[${a}]</code> stays <code>inf</code>.`
            : `The smallest <code>n</code> is <code>best[${a - c}] + 1 = ${v}</code>. Now <code>best[${a}] = ${v}</code> and <code>last[${a}] = ${c}</code>.${ties > 1 ? " A tie changes nothing, because the test is <code>&lt;</code>." : ""}`, q);
      }
      const cards = amount + 1, top = Object.keys(n).map(Number).filter(a => a > 0).sort((x, y) => n[y] - n[x] || x - y)[0];
      const work = () => add(null, s({ phase: "work", filled: amount, done: true }),
        all > cards ? `Without notes you would work out prices again and again: ${all} times in all${n[top] > 1 ? `, and price ${top} alone ${n[top]} times` : ""}. With notes you answer each price once, and there are only ${cards}, from 0 to ${amount}.` : `Here notes save nothing: without them you would work out ${all} ${all === 1 ? "price" : "prices"}. With more kinds of coin and a higher price that number shoots up, but a price that is 1 higher only needs 1 more note.`,
        `Plain recursion, which asks again for every coin that fits, makes ${all} ${all === 1 ? "call" : "calls"}${n[top] > 1 ? `, ${n[top]} of them for <code>a = ${top}</code>` : ""}. The table has ${cards} entries, and each tries every coin: O(amount × coins). Answering each smaller question once and keeping the answer is <b>dynamic programming</b>.`);
      if (best[amount] === NONE) {
        add([12, 13], s({ phase: "none", at: amount, filled: amount }), `Your note for ${amount} says "no way", and now you are sure: no mix of these coins makes exactly ${amount}.`, `<code>best[${amount}]</code> is still <code>inf</code>, so the function returns <code>-1</code> and no coins.`);
        work(); return [-1, []];
      }
      add([12, 14], s({ phase: "back", at: amount, filled: amount }), `The answer is ${coin(best[amount])}. But which ones? Each note also has its last coin in brackets, so you can walk back from ${amount}.`, `The number is known: <code>best[${amount}] = ${best[amount]}</code>. To list the coins, follow <code>last</code> back from <code>a = ${amount}</code>.`);
      let a = amount;
      while (a > 0) {
        const c = last[a], to = a - c, first = a === amount, o = [...new Set([to, a - 1, a - 2, c])].filter(x => x >= 0 && x < a).slice(0, 3).sort((x, y) => x - y);
        const q = first && o.length > 1 ? { q: { e: `The note for ${a} says that ${c} went in last. Which note do you read next?`, c: `a = ${a} and last[${a}] = ${c}. What is a after this round?` }, opts: o.map(x => ({ e: `The one for ${x}`, c: String(x) })), a: o.indexOf(to), why: { e: to ? `Without that coin, ${a} − ${c} = ${to} had been paid. Its note says which coin came before.` : `Without that coin, ${a} − ${c} = 0 had been paid. So it was the only coin.`, c: `<code>a -= last[a]</code> gives ${a} - ${c} = ${to}.` } } : null;
        path.push(a); used.push(c); a = to;
        add([15, 16, 17], s({ phase: "back", at: to, filled: amount }), `The last coin for ${to + c} was ${c}. Take it out: ${to ? `${to} is still to pay, so read that note next.` : "nothing is left to pay."}`, `<code>last[${to + c}] = ${c}</code> goes into <code>used</code>, and <code>a</code> becomes ${to}.`, q);
      }
      path.push(0);
      const g = G.take.length, b = best[amount], sum = used.join(" + ");
      add([15, 18], s({ phase: "end", filled: amount }), `<b>${amount} = ${sum}</b>, ${coin(b)}. ${G.left ? `Biggest coin first got stuck with ${G.left} left to pay, although a way exists.` : g > b ? `Biggest coin first needed ${g}. It grabbed a big coin that looked good, but the rest was then expensive to pay.` : "Biggest coin first is just as good this time. With other coins it can lose, so you only know after trying every last coin."}`,
        `Returns <code>${b}</code> and <code>[${used.join(", ")}]</code>. ${G.left ? "Greedy (biggest coin first) finds nothing here." : g > b ? `Greedy (biggest coin first) gives ${g}: it never looks at what a choice leaves behind.` : `Greedy (biggest coin first) also gives ${g}, but that is not certain: with coins 1, 3, 4 it needs 3 for 6, where 2 are enough.`}`);
      work();
      return [best[amount], used];
    },
    draw(s, { inp: { coins, amount }, code }) {
      const G = greedy(coins, amount), t = v => v === NONE ? (code ? "inf" : "no") : v, sign = v => v === NONE && code ? "∞" : t(v), greed = s.phase === "start" || s.phase === "end" || s.phase === "work" || s.phase === "none", fill = s.phase === "fill", over = s.phase === "end" || s.phase === "work" || s.phase === "none";
      const ptr = {}; if (s.at !== null) { ptr[code ? "a" : fill ? "now" : s.phase === "back" ? "left" : "price"] = s.at; if (fill) for (const c of s.opts) ptr["+" + c] = s.at - c; }
      const shown = [...new Set([1, 2, 3, 4, 5, 6].concat(coins))].sort((a, b) => a - b);
      return [
        { t: "cells", cap: code ? "coins (press to add or remove)" : "Coins you can use (press to add or take away)", items: shown.map(c => ({ v: c, k: c, tap: "c" + c, lbl: coins.includes(c) ? `Coin ${c}: in use, press to take it away` : `Coin ${c}: not in use, press to add it`, cls: !coins.includes(c) ? "dim" : fill && s.sum && c === s.pick ? "ok" : "seen" })) },
        { t: "cells", cap: code ? "best (∞ is inf, in brackets: last)" : "Your notes: fewest coins (and the last coin)", idx: s.best.map((_, a) => code ? a : "pay " + a), ptr,
          items: s.best.map((v, a) => ({ v: a > s.filled ? (code ? "∞" : "?") : sign(v), sub: a > s.filled || !s.last[a] ? undefined : `(${s.last[a]})`, tap: a ? "a" + a : undefined, lbl: `Make the price ${a}`,
            cls: a === s.at && (fill || s.phase === "back") ? "on" : a === s.at ? "bad" : s.phase === "end" || s.phase === "work" ? (s.path.includes(a) ? "ok" : "") : s.path.includes(a) ? "seen" : fill && s.sum && s.pick && a === s.at - s.pick ? "ok" : fill && s.opts.some(c => a === s.at - c) ? "seen" : "" })) },
        s.phase === "work" ? { t: "table", k: "w", cap: code ? "How many answers are worked out" : "How often do you work out a price?", cols: code ? ["", "answers"] : ["", "Times"], rows: [{ k: "p", cells: [code ? "plain recursion" : "Without notes", s.calls], cls: s.calls > amount + 1 ? "bad" : "" }, { k: "t", cells: [code ? "with the table" : "With notes", amount + 1], cls: s.calls > amount + 1 ? "ok" : "" }] }
          : fill && s.opts.length ? { t: "table", k: "o", cap: code ? `Candidates for best[${s.at}]` : `Which coin goes in last to pay ${s.at}?`, cols: code ? ["c", "best[a - c]", "n"] : ["Last coin", "Before it", "Total"], rows: s.opts.map(c => { const b = s.best[s.at - c]; return { k: c, cls: s.sum && c === s.pick ? "ok" : "", cells: [c, code ? `best[${s.at - c}] = ${t(b)}` : `pay ${s.at - c}: ${b === NONE ? "no way" : coin(b)}`, !s.sum ? "?" : b === NONE ? (code ? "inf" : "no way") : code ? b + 1 : `${b} + 1 = ${b + 1}`] }; }) } : null,
        !greed ? null : { t: "list", k: "g", kind: "plain", half: true, cap: code ? "Greedy: biggest first" : `Biggest coin first: ${G.left ? "stuck" : coin(G.take.length)}`, items: G.take.map((v, k) => ({ v, k })).concat(G.left ? [{ v: code ? `${G.left} left, no coin fits` : `${G.left} left, stuck`, k: "x", cls: "bad" }] : []) },
        fill || s.phase === "start" ? null : { t: "list", k: "u", kind: "plain", half: true, cap: code ? "used" : `With your notes: ${s.phase === "back" ? (s.used.length ? "so far" : "which ones?") : over && s.used.length ? coin(s.used.length) : s.phase === "none" || (over && !s.used.length) ? "no way" : ""}`, items: s.used.map((v, k) => ({ v, k, cls: over ? "ok" : k === s.used.length - 1 ? "on" : "" })), empty: code ? "[]" : over ? "no coins make this price" : "no coins found yet" },
      ];
    },
    tap(k, s, inp) {
      const v = +k.slice(1);
      if (k[0] === "a") inp.amount = v;
      else inp.coins = inp.coins.includes(v) ? inp.coins.filter(c => c !== v) : inp.coins.concat(v).sort((a, b) => a - b);
      return { inp };
    },
    goals: [
      { n: { e: "Pick coins and a price where biggest coin first wastes 2 coins or more", c: "Make greedy use at least 2 coins more than best[amount]" }, ok: x => { const g = greedy(x.inp.coins, x.inp.amount); return x.end && !g.left && g.take.length - x.result[0] >= 2; }, by: { inp: { coins: [1, 4, 5], amount: 8 } } },
      { n: { e: "Make a price above 10 impossible, with three coins that are all smaller than the price", c: "Three coins, all below amount, amount above 10, and it returns -1" }, ok: x => x.end && x.inp.coins.length === 3 && x.inp.amount > 10 && x.inp.coins[2] < x.inp.amount && x.result[0] === -1, by: { inp: { coins: [2, 4, 6], amount: 13 } } },
      { n: { e: "Set the price to 14 and pick three coins so that no note is higher than 3", c: "Three coins, amount 14, and no entry of best above 3" }, ok: x => x.end && x.inp.coins.length === 3 && x.inp.amount === 14 && x.s.best.every(v => v <= 3), by: { inp: { coins: [1, 4, 5], amount: 14 } } },
    ],
    think: ["Ask: <b>what was the last choice?</b> Here it is the last coin. What came before it is the same question, only smaller.", "Say in one sentence what a note means before you write any code: \"the fewest coins that make exactly <code>a</code>\".", "If the same smaller question comes back again and again, answer it once and write it down.", "\"Grab the best-looking thing now\" is quick, but look for a small case where it loses before you trust it."],
    life: ["With euro or US coins, biggest coin first always gives the fewest coins. That depends on the numbers on the coins: a machine that must work with any set of coins needs notes.", "Biologists line up two strands of DNA to see how closely they match. The classic method fills a table: the best match for longer pieces comes from shorter ones.", "A spelling checker can rank its suggestions by how few letters must change. That number comes from the same number for shorter pieces of the two words."],
    map: [["The price", "<code>amount</code>"], ["Your note for price 5", "<code>best[5]</code> (many books call it <code>dp[5]</code>)"], ["The last coin, in brackets", "<code>last[a]</code>"], ["\"No way\"", "<code>inf</code>"], ["Paid before the last coin", "<code>best[a - c]</code>"], ["Price 0 needs 0 coins", "The base case, <code>best[0] = 0</code>"]],
    limit: "In real life you try a few mixes and stop when one looks good. This program fills in every smaller price, even ones it won't need. (Recursion with <code>@cache</code> works out only the ones it asks for.) And your purse has a limited number of each coin; this version assumes there are always enough.",
    py: ({ coins, amount }) => `coin_change(${JSON.stringify(coins)}, ${amount})`,
  });
})();
