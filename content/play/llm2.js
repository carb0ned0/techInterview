// ==== llm.transformer ====
// A stack of Transformer blocks as a tower: on every floor each friend asks one person in front, thinks alone and adds the new note to a pad. Leave out one of the three, or a floor, and see what breaks.
(() => {
  const co = t => `<code>${t}</code>`, Cap = t => t[0].toUpperCase() + t.slice(1), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], last = L => L[L.length - 1], NUM = ["no", "one", "two", "three", "four"];
  const WHO = ["Finn", "Gita", "Hugo", "Ines"], FACE = ["man", "woman", "man", "woman"], HER = ["his", "her", "his", "her"];
  const NEED = { tree: "ladder", well: "rope", cave: "lamp", island: "boat" }, IN = { box: "in the box", bag: "in the bag", tree: "in the tree", well: "in the well", cave: "in the cave", island: "on the island" }, PIC = { boat: "ship" }, a = w => (w === "island" ? "an " : "a ") + w;
  const START = { floors: 3, out: "none", place: "tree", order: "012" }, cards = inp => [...[...inp.order].map(c => [["cake", "box"], ["box", "bag"], ["bag", inp.place]][c]), ["cake"]];
  // the program itself: one friend asks, one friend thinks
  const ask = (x, i) => { for (let j = 0; j <= i; j++) if (x[j][0] === last(x[i])) return [x[j].length > 1 ? j : null, x[j].slice(1), true]; return [null, [], false]; }, think = notes => last(notes) in NEED ? [NEED[last(notes)]] : [];
  const floor = (x, out) => { const A = out === "ask" ? null : x.map((_, i) => ask(x, i)), y = A ? x.map((n, i) => out === "keep" ? A[i][1] : n.concat(A[i][1])) : x, T = out === "think" ? null : y.map(think), z = T ? y.map((n, i) => out === "keep" ? T[i] : n.concat(T[i])) : y; return { A, y, T, z, same: JSON.stringify(z) === JSON.stringify(x) }; };
  const climb = inp => { let x = cards(inp); const L = []; for (let f = 1; f <= inp.floors; f++) { const r = floor(x, inp.out); L.push(r); x = r.z; } return { L, x }; };
  const list = L => `[${L.map(w => `"${w}"`).join(", ")}]`, ORDERS = ["012", "021", "102", "120", "201", "210"], PART = { ask: { e: "ask", c: "attention" }, think: { e: "think", c: "feed_forward" }, keep: { e: "keep notes", c: "x +" } };
  const card = (x, y, w, h, r) => { const P = [], arc = (cx, cy, t0) => { for (let k = 0; k < 4; k++) { const t = (t0 + 30 * k) * Math.PI / 180; P.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); } }; arc(x + r, y + r, 180); arc(x + w - r, y + r, 270); arc(x + w - r, y + h - r, 0); arc(x + r, y + h - r, 90); return P; };

  PLAY({
    id: "llm.transformer",
    name: { e: "One question on every floor. Do you get to the cake?", c: "Stacked blocks: attention, feed-forward, add" },
    story: { e: "Four friends climb a tower. Three have a card with a hint. At the top, Ines must say what they need to get the cake.", c: "A tiny Transformer reads three facts about a cake. Then it must name the next word: \"To get the cake you need a ...\"" },
    task: { e: "Go up floor by floor and watch Ines's pad. Then leave out asking, thinking or keeping, and see what breaks.", c: "Go through the blocks and watch the last token. Then leave out one part, and see what breaks." },
    press: { e: "Press ask, think or keep notes to leave it out or put it back. Press a friend to send them to the front.", c: "Press a part to leave it out, or to put it back. Press a token to move it to the front." },
    watch: { e: "What Ines can ask on each floor, and who has done some of the work for her.", c: "What the last token can look for in each block, and what other tokens have added by then." },
    got: { e: "Every floor is the same: ask, think, add it to your notes. One floor is one step. The second question needs the answer to the first, and that's why it takes several floors.", c: "Every block is built the same way: x + attention(x), then x + feed_forward(x). A query can only use what earlier blocks have added, and that's why blocks are stacked." },
    quiz: { q: { e: "You follow a chain of hints. What helps more: three questions at once on one floor, or one question on each of three floors?", c: "Following a chain of three facts: one block with three attention heads, or three blocks with one head each?" },
      opts: [{ e: "Three questions at once: it's faster and gets just as far", c: "One block with three heads: same work, less depth" }, { e: "Three floors: the next question needs the last answer", c: "Three blocks: the next query needs the last result" }, { e: "It's the same: three questions are three questions", c: "No difference: three heads are three heads" }], a: 1,
      why: { e: "You can only ask about the box once you know that the cake is in a box. Questions asked at the same moment can't build on each other.", c: "All heads of one block read the same x. What one of them finds can only steer a search in the next block." } },
    start: START,
    inputs: [
      { k: "floors", n: { e: "Floors", c: "n_layers" }, t: "range", min: 1, max: 4 },
      { k: "out", n: { e: "Leave out", c: "Leave out" }, t: "pick", opts: [["none", { e: "Nothing", c: "Nothing" }], ["ask", { e: "Asking", c: "attention" }], ["think", { e: "Thinking", c: "feed_forward" }], ["keep", { e: "Keeping notes", c: "x + (residual)" }]] },
      { k: "place", n: { e: "The bag is", c: "The bag is" }, t: "pick", opts: Object.keys(NEED).map(k => [k, IN[k]]) },
      { k: "order", n: { e: "From the front", c: "Order of the tokens" }, t: "pick", opts: ORDERS.map(o => [o, { e: [...o].map(c => WHO[c]).join(" "), c: [...o].map(c => ["cake", "box", "bag"][c]).join(" ") }]) },
    ],
    tries: [
      { n: { e: "Only two floors", c: "Two blocks" }, inp: { ...START, floors: 2 } },
      { n: { e: "Nobody keeps old notes", c: "No residual connection" }, inp: { ...START, out: "keep" } },
      { n: { e: "Nobody thinks", c: "No feed-forward" }, inp: { ...START, out: "think" } },
    ],
    random(r) { const p = L => L[Math.floor(r() * L.length)]; return { floors: 2 + Math.floor(r() * 3), out: r() < .55 ? "none" : p(["ask", "think", "keep"]), place: p(Object.keys(NEED)), order: p(ORDERS) }; },
    hint: { e: "Everybody asks at the same time. So who stands in front of whom can save Ines a floor.", c: "All tokens work at the same time. So the order of the tokens can save the last one a block." },
    code: ({ out }) => R`KNOWN = {"tree": "ladder", "well": "rope",
         "cave": "lamp", "island": "boat"}

def attention(x, i):
    query = x[i][-1:]           # its newest note
    for j in range(i + 1):      # itself and earlier ones
        key, value = x[j][:1], x[j][1:]
        if key == query:
            return value
    return []

def feed_forward(notes):        # one token, all alone
    return [KNOWN[n] for n in notes[-1:] if n in KNOWN]

def block(x):
${out === "ask" ? "    # left out: x + attention(x)" : out === "keep" ? "    x = [attention(x, i) for i in range(len(x))]" : "    x = [x[i] + attention(x, i) for i in range(len(x))]"}
${out === "think" ? "    # left out: x + feed_forward(x)" : out === "keep" ? "    x = [feed_forward(notes) for notes in x]" : "    x = [notes + feed_forward(notes) for notes in x]"}
    return x

def transformer(x, n_layers):
    for _ in range(n_layers):
        x = block(x)
    return x[-1][-1:]           # the next word`,

    run(inp, add) {
      const { floors: F, out, place, order } = inp, who = [...[...order].map(c => WHO[c]), "Ines"], her = [...[...order].map(c => HER[c]), "her"], { L, x: X } = climb(inp), tool = NEED[place], keep = out !== "keep";
      const s = { x: cards(inp), fresh: [0, 0, 0, 0], from: [null, null, null, null], idea: [], hit: null, floor: 0, at: "start" }, the = w => "the " + w;
      add(null, s, `${who[0]}, ${who[1]} and ${who[2]} each have one hint. Finn's card, for example, says: the cake is in the box. Ines has only the question, so her pad just says "cake".`,
        `${co("x")} has one list for every token: what it knows so far, such as ${co(list(["cake", "box"]))} for "the cake is in the box". In a real model that's a long vector of numbers. The last token, ${co("x[3]")}, has to name the next word.`);
      s.at = "rules";
      const gone = { ask: ["the asking is left out", "the attention line is left out"], think: ["the thinking is left out", "the feed-forward line is left out"], keep: ["old notes are thrown away and only new ones stay", "the plus is left out, so new content replaces the old"] }[out];
      add(null, s, out === "none" ? "Every floor works the same way: everybody asks one person in front of them, so further left, about the newest note on their pad. Then everybody thinks alone. What's new goes below the old notes." : `Every floor should work the same way: ask one person in front, think alone, write what's new below the old notes. Today ${gone[0]}, to see what that part is good for.`,
        out === "none" ? `Every block does the same two things: ${co("x + attention(x)")}, then ${co("x + feed_forward(x)")}. The plus is the <b>residual connection</b>: a block adds to what's there and doesn't replace it.` : `A block should do ${co("x + attention(x)")}, then ${co("x + feed_forward(x)")}. Here ${gone[1]}, to see what that part is good for.`);
      let asked = 0, thought = false, got3 = 0, none = 0;
      for (let f = 1; f <= F; f++) {
        const { A, y, T, z, same } = L[f - 1], head = [21, 22]; s.floor = f;
        if (same) {   // from here on nothing can change any more
          const fs = f === F ? f : f + (F - f > 1 ? " to " : " and ") + F, up = `floor${f === F ? "" : "s"} ${fs}`, ups = f === F ? `Block ${f} changes` : `Blocks ${fs} change`, blank = s.x.every(n => !n.length);
          s.floor = F; s.at = "still"; s.fresh = [0, 0, 0, 0]; s.from = [null, null, null, null]; s.idea = []; s.hit = null;
          add([...head, ...(out === "ask" ? [] : [16]), ...(out === "think" ? [] : [17])], s, blank ? `On ${up} there's nothing to ask about and nothing to think about, because every pad is blank. More floors can't bring the hints back.` : out === "ask" ? `On ${up} nobody has another idea, and nobody may ask. So nothing can change any more, however high the tower is.` : out === "think" ? `On ${up} everybody asks, but nobody in front knows any more. So nothing changes, however high the tower is.` : `On ${up} everybody asks and thinks, but nobody finds anything new. All the pads stay as they are, so a floor too many does no harm.`,
            blank ? `${ups} nothing: every list is empty, so there's no query and nothing to look up. What was thrown away can't come back.` : `${ups} nothing: ${out === "ask" ? "feed_forward returns <code>[]</code> for every token" : out === "think" ? "attention returns <code>[]</code> for every token" : "both parts return [] for every token"}, and ${co("notes + []")} is still ${co("notes")}. Thanks to the plus, a block with nothing to add does no harm.`);
          break;
        }
        if (A) {
          const q = last(s.x[3]), [src, got] = A[3], more = [0, 1, 2].filter(i => A[i][1].length), before = s.x;
          s.x = y; s.fresh = y.map((n, i) => A[i][1].length); s.from = A.map(p => p[0]); s.idea = []; s.at = "ask"; s.hit = got.length ? [src, keep ? before[3].length - 1 : -1] : null;
          const lost = keep ? [] : [0, 1, 2].filter(i => before[i].length && !y[i].length), side = more.length ? ` At the same time ${and(more.map(i => `${who[i]} copies ${and(A[i][1].map(w => `"${w}"`))} from ${who[A[i][0]]}`))}.` : q === undefined && lost.length ? ` ${and(lost.map(i => who[i]))} ${lost.length > 1 ? "get" : "gets"} no answer, so ${lost.length > 1 ? "their" : her[lost[0]]} last notes are gone too.` : "", sideC = more.length ? ` At the same time ${and(more.map(i => `${co(`x[${i}]`)} gets ${co(list(A[i][1]))}`))}.` : q === undefined && lost.length ? ` For ${and(lost.map(i => co(`x[${i}]`)))} attention returns <code>[]</code>, and without the plus that wipes out its last notes too.` : "";
          const card3 = got.length > 1 ? before[src] : null, first = !asked++;
          const Q = first && got.length ? { q: { e: "Together, the others know everything about the cake. How much does Ines find out on this floor?", c: `Together, the other tokens hold all the facts. What can the first block add to ${co("x[3]")}?` }, opts: [{ e: `Everything: the box, the bag and the ${place}`, c: `"box", "bag" and "${place}"` }, { e: "Only that the cake is in the box", c: "Only \"box\"" }], a: 1,
            why: { e: "She can only ask about what's on her own pad, and that's the cake. Nobody has told her yet that a box matters.", c: "Its query is \"cake\", and only one token before it has \"cake\" as its key. A query for \"box\" is only possible when \"box\" is in its list." } }
            : got.includes(tool) && card3 ? { q: { e: `${who[src]}'s card only had one hint: ${last(cards(inp)[src])}. What can Ines copy from that pad now?`, c: `${co(`x[${src}]`)} started as ${co(list(cards(inp)[src]))}. Which value does it hand over in this block?` }, opts: [{ e: `Only ${last(cards(inp)[src])}`, c: list([last(cards(inp)[src])]) }, { e: Cap(and(got)), c: list(got) }], a: 1,
              why: { e: `${who[src]} hasn't been waiting. ${Cap(her[src] === "his" ? "he" : "she")} asked and thought on the floors below, and all of that is on the pad.`, c: `All tokens go through every block. The value comes from the list as it is now, with everything the blocks below have added.` } } : null;
          add([...head, 16, 5, ...(s.from.some(j => j !== null) || A.every(p => p[2]) ? [6, 7, 8, 9] : [10])], s,
            (q === undefined ? "Ines's pad is blank, so there's nothing she could ask about." : got.length ? `Ines asks about ${the(q)}, her newest note. ${who[src]}'s pad starts with that word, so she copies what's below it: ${and(got)}.` : `Ines asks about ${the(q)}, but no pad in front of her starts with that word.`)
            + (got.length > 1 ? "" : first ? " She can't ask about the bag yet, because nobody has told her about it." : got.length ? ` One floor lower she couldn't ask that: ${the(q)} wasn't on her pad yet.` : "") + side,
            (q === undefined ? `${co("x[3]")} is empty, so it has no query.` : got.length ? `The query of ${co("x[3]")} is its newest note, "${q}". It matches the key of ${co(`x[${src}]`)}, so the value ${co(list(got))} ${keep ? "is added to" : "becomes the new"} ${co("x[3]")}.` : `The query of ${co("x[3]")} is "${q}", and no key before it matches.`)
            + (first ? got.length && keep ? ` "${got[0]}" can only be a query in the next block.` : "" : got.length ? asked === 2 ? ` Only block ${f - 1} made this query possible. That's why blocks are stacked.` : ` This query comes from block ${f - 1}: one link of the chain for each block.` : "") + sideC, Q);
          if (!got3 && y[3].includes(tool)) got3 = f;
        }
        if (T) {
          const N = T.map((n, i) => n.length ? i : -1).filter(i => i >= 0), many = N.length > 1, all = N.length === 4, q3 = last(y[3]), idea3 = N.includes(3), blankNow = z.every(n => !n.length);
          s.x = z; s.fresh = T.map(n => n.length); s.from = [null, null, null, null]; s.idea = N; s.at = "think"; s.hit = null;
          const Q = !thought && !idea3 && q3 ? { q: { e: `Ines thinks about ${the(q3)} and has no idea. What's on her pad after that?`, c: `${co("feed_forward(x[3])")} returns <code>[]</code>. What is ${co("x[3]")} after this line?` }, opts: [{ e: "Nothing", c: "[]" }, { e: "The same as before", c: list(y[3]) }], a: keep ? 1 : 0,
            why: keep ? { e: "New notes are added to the old ones. Whoever has nothing to add changes nothing.", c: "The line is notes + feed_forward(notes), and notes + [] is still notes." } : { e: "Only what's new is kept today. No new idea means no notes at all.", c: "Without \"notes +\", the empty result replaces everything that was in the list." } } : null;
          thought = true;
          add([...(A ? [] : head), 17, 13], s, N.length ? `Now nobody talks. ${many ? `${and(N.map(i => who[i]))} have ${the(place)} as their newest note` : `${who[N[0]]}'s newest note is ${the(place)}`}, and for ${a(place)} you need ${a(tool)}, so ${many ? "they write" : her[N[0]] === "his" ? "he writes" : "she writes"} that down.${all ? "" : keep ? " The others have no new idea, so their notes stay as they are." : " All the old notes are thrown away, so the other pads are blank."}` : !keep ? `Nobody has an idea, and the old notes are thrown away. ${blankNow ? "Now every pad is blank" : "Pads go blank"}: the hints are lost.` : none++ ? "Everybody thinks alone again, and again nobody has a new idea. Every pad stays as it is." : "Now everybody thinks alone, but nobody has a new idea. That does no harm: new notes are only added, so all the pads stay as they are.",
            N.length ? `${co("feed_forward")} looks at one token at a time, never at its neighbours. "${place}" is in ${co("KNOWN")}, so ${and(N.map(i => co(`x[${i}]`)))} ${many ? "get" : "gets"} "${tool}".${all ? "" : keep ? ` The others get ${co("[]")}, and ${co("notes + []")} is still ${co("notes")}.` : " For the others the result is <code>[]</code>, and without the plus that's all they have left."}` : !keep ? `${co("feed_forward")} returns <code>[]</code> for every token, and without the plus that replaces what was there. The facts are gone.` : none > 1 ? `Again ${co("feed_forward")} returns <code>[]</code> for every token, so ${co("x")} stays as it is.` : `${co("feed_forward")} returns <code>[]</code> for every token, and ${co("notes + []")} is still ${co("notes")}. A part with nothing to add changes nothing.`, Q);
          if (!got3 && z[3].includes(tool)) got3 = f;
        }
      }
      // at the top
      const end = last(X[3]), short = end !== tool && end !== place, links = { cake: 0, box: 1, bag: 2 }[end]; s.floor = F; s.at = "end"; s.fresh = [0, 0, 0, 0]; s.from = [null, null, null, null]; s.idea = []; s.hit = null; s.x = X;
      const helper = got3 === 2, holder = [0, 1, 2].find(i => X[i].includes(tool)), up2 = F > got3 ? ` ${F - got3 === 1 ? "The last floor" : "The last two floors"} added nothing.` : "";
      add([21, 23], s, !end && holder !== undefined ? `Ines's pad is blank, so she has no answer. ${who[holder]} has only just thought of the ${tool}, so it's still on ${her[holder]} pad. One floor higher it would be gone too.` : !end ? "Ines's pad is blank, so she has no answer. Old notes were thrown away on every floor, and one moment without news was enough to lose everything."
        : end === tool ? helper ? `Ines reads out her newest note: ${tool}! Only two floors, because Gita asked Hugo while Ines was asking her first question. The others had done part of the work.${up2}` : `Ines reads out her newest note: ${tool}! It took three floors, because every question came out of the answer before it.${up2}`
          : out === "ask" ? `Ines still has only the cake on her pad. Hugo knows about the ${tool}, but nobody could ask him. Without asking, nothing gets from one pad to another.`
            : end === place ? `Ines knows where the bag is: ${IN[place]}. But nobody stopped to think what that means, so nobody has the ${tool} on a pad.`
              : `Ines's newest note is ${the(end)}. That's right, but it's no answer yet. ${F === 1 ? "One floor means one question" : `${Cap(NUM[F])} floors mean ${NUM[F]} questions`}, and this chain of hints is longer.${out === "think" ? " And nobody thinks about what the hints mean." : ""}`,
        !end && holder !== undefined ? `${co("x[3]")} is empty. Only ${co(`x[${holder}]`)} still has "${tool}", because ${co("feed_forward")} has only just returned it. Without the plus, the next block would lose it too.` : !end ? `${co("x[3]")} is empty. Without the plus, whatever a part doesn't produce again is lost. The residual connection keeps it, and it also helps the gradients through many blocks in training.`
          : end === tool ? `The newest note of the last token is the next word: "${tool}". ${helper ? "Two blocks were enough, because all tokens work at the same time: another token had followed part of the chain already." : "A real model turns the last token's vector into a score for every token in its vocabulary, the logits, and picks one."}`
            : out === "ask" ? `${co("x[3]")} is still ${co(list(X[3]))}. Attention is the only part that moves something from one token to another. ${co("feed_forward")} never looks at the neighbours.`
              : end === place ? `"${place}" has reached the last token, but "${tool}" is nowhere. Attention only moves what's already there. What was learned about ${a(place)} sits in ${co("feed_forward")}.`
                : `The next word would be "${end}". Each block follows one link of the chain, and here ${links === 1 ? "one link isn't" : `${NUM[links]} links aren't`} enough. ${out === "think" ? `More blocks would bring "${place}", but without ${co("feed_forward")} never the tool.` : "More blocks would help, a wider block wouldn't."}`);
      return [X[3].slice(-1), X];
    },

    draw(s, { inp, code: C }) {
      const { floors: F, out, place, order } = inp, W = 346, COL = W / 4, x = i => COL * (i + .5), S = [], THIN = 17, TALL = 192, TOP = 38, who = [...[...order].map(Number), 3], end = s.at === "end", say = last(s.x[3]), good = end && say === NEED[place];
      const put = (k, v, X, y, cls) => S.push({ s: "text", k, x: X, y, v, cls }), small = (k, v, X, y, cls) => S.push({ s: "dot", k, x: X, y: y + 5, r: .01, v, cls });
      // the top: the question, and in the end the answer
      S.push({ s: "poly", k: "top", cls: end ? good ? "ok" : "bad" : "", pts: card(0, 0, W, 32, 6) });
      if (C) put("q", end ? `next word: ${say ? `"${say}"` : "nothing"}` : "To get the cake you need a ... ?", W / 2, 16);
      else { S.push({ s: "pic", k: "qp", x: 22, y: 16, r: 23, pic: end && say ? PIC[say] || say : "cake" }); put("q", end ? good ? `Ines: "We need ${a(say)}!"` : say ? `Ines: "${say === "cake" ? "I don't know where it is." : `It's ${IN[say]}. That's all I know.`}"` : "Ines: \"I don't know anything any more.\"" : "What do you need to get the cake?", W / 2 + (good ? 0 : 10), 16); if (good) S.push({ s: "pic", k: "won", x: W - 22, y: 16, r: 23, pic: "cake" }); }
      let y = TOP, y0 = TOP;
      for (let f = F; f >= 0; f--) {
        const now = f === s.floor; if (now) y0 = y;
        S.push({ s: "poly", k: "f" + f, cls: now ? "on" : f < s.floor ? "seen" : "", pts: now ? card(0, y, W, TALL, 7) : [[14, y], [W - 14, y], [W - 14, y + THIN], [14, y + THIN]] });
        if (!now) small("fn" + f, C ? f ? "block " + f : "the input" : f ? "floor " + f : "ground floor", W / 2, y + 12.5);
        y += now ? TALL : THIN;
      }
      const f = s.floor, doing = { ask: C ? out === "keep" ? ": attention(x)" : ": x + attention(x)" : ": everybody asks one person", think: C ? out === "keep" ? ": feed_forward(x)" : ": x + feed_forward(x)" : ": everybody thinks alone", still: ": nothing new", end: C ? ": the last token" : ": the top" }[s.at] || "";
      put("head", (C ? f ? "block " + f : "the input" : f ? "Floor " + f : "Ground floor") + doing, W / 2, y0 + 11);
      // who gets something from whom
      s.from.forEach((j, i) => { if (j === null) return; const A = x(j) + (j && s.from[j] !== null ? 6 : 0), B = x(i) - 6, h = 13 + 3 * (i - j), P = Array.from({ length: 11 }, (_, k) => [A + (B - A) * k / 10, y0 + 44 - 4 * h * (k / 10) * (1 - k / 10)]), cls = i === 3 ? "on" : ""; S.push({ s: "poly", k: "a" + i, open: true, cls, pts: P.slice(0, 10) }, { s: "arrow", k: "b" + i, cls, a: P[8], b: P[10] }); });
      who.forEach((c, i) => {
        const X = x(i), notes = s.x[i], n = notes.length, tap = i === 1 || i === 2 ? { tap: "f" + c, lbl: C ? `Move "${["cake", "box", "bag"][c]}" to the front` : `Send ${WHO[c]} to the front` } : {};
        if (C) { const P = card(X - 25, y0 + 47, 50, 29, 5); if (tap.tap) P.splice(9, 0, ...Array(150).fill(P[9])); S.push({ s: "poly", k: "h" + c, cls: i === 3 ? "on" : "", pts: P, ...tap }); put("n" + c, `x[${i}]`, X, y0 + 61); }
        else { S.push({ s: "pic", k: "h" + c, x: X, y: y0 + 60, r: 25, pic: FACE[c], ...tap }); put("n" + c, WHO[c], X, y0 + 90); }
        if (s.idea.includes(i) && !C) S.push({ s: "pic", k: "i" + c, x: X, y: y0 + 31, r: 20, pic: "bulb" });
        const py = y0 + (C ? 84 : 98), rh = C ? 19 : 16.8, row = (k, r, cls) => S.push({ s: "poly", k, cls, pts: card(X - 37, py + 3 + rh * r, 74, rh - 1.6, 4) });
        S.push({ s: "poly", k: "p" + c, cls: i === 3 ? "on" : "", pts: card(X - 40, py, 80, y0 + TALL - 5 - py, 5) });
        if (s.hit && (i === s.hit[0] || i === 3 && s.hit[1] >= 0)) row("q" + i, i === 3 ? s.hit[1] : 0, "on");   // the note asked about, and where it was found
        notes.forEach((w, k) => { const yy = py + 2.2 + rh * (k + .5), neu = k >= n - s.fresh[i];
          if (neu) row(`m${c}-${k}`, k, "ok");
          if (!C) S.push({ s: "pic", k: `g${c}-${k}`, x: X - 27, y: yy, r: 14.5, pic: PIC[w] || w });
          put(`w${c}-${k}`, (neu && out !== "keep" ? "+ " : "") + w, C ? X : X + 9, yy); });
        if (!n) small("e" + c, C ? "[]" : "blank", X, py + 26);
      });
      return [
        { t: "scene", k: "tower", x: [0, W], y: [0, y], h: y + 14, down: true, mw: 540, alt: C ? "The blocks, and the list of every token at this point" : "A tower with its floors, and the pads of the four friends", shapes: S },
        { t: "cells", k: "parts", cap: C ? "The same in every block" : "The same on every floor", items: Object.keys(PART).map(k => ({ k, v: C ? PART[k].c : PART[k].e, sub: out === k ? "left out" : "", tap: "-" + k, lbl: out === k ? `Put it back: ${C ? PART[k].c : PART[k].e}` : `Leave out: ${C ? PART[k].c : PART[k].e}`, cls: out === k ? "bad" : s.at === k || s.at === "rules" ? "on" : "" })) },
        { t: "vars", k: "known", more: true, cap: C ? "KNOWN, learned in training" : "What everybody has learned before", items: Object.entries(NEED).map(([p, t]) => [p, C ? t : a(t), p === place ? "on" : ""]) },
      ];
    },
    tap(k, s, inp) { if (k[0] === "-") inp.out = inp.out === k.slice(1) ? "none" : k.slice(1); else inp.order = k[1] + inp.order.replace(k[1], ""); return { inp }; },
    goals: [
      { n: { e: "Bring Ines to the right answer with only two floors", c: "Get the right next word with only two blocks" }, ok: x => x.end && x.inp.floors === 2 && x.result[0][0] === NEED[x.inp.place], by: { inp: { ...START, floors: 2, order: "210" } } },
      { n: { e: "Nobody keeps old notes, and at the top somebody still has the right tool on a pad", c: "Leave out the plus, and still have the right tool in one of the lists at the end" }, ok: x => x.end && x.inp.out === "keep" && x.result[1].some(L => L.includes(NEED[x.inp.place])), by: { inp: { ...START, out: "keep", floors: 1, order: "021" } } },
      { n: { e: "Everybody asks, thinks and keeps notes, but the top floor adds nothing to any pad", c: "Leave nothing out, and still let the last block change nothing" }, ok: x => x.end && x.inp.out === "none" && last(climb(x.inp).L).same, by: { inp: { ...START, floors: 4 } } },
    ],
    think: ["For every part, ask: <b>does anything move from one token to another?</b> Only attention does that. The feed-forward part works on each token alone.", "Read the plus as \"keep\". A block that has nothing useful to add leaves everything as it was.", "If the second step needs the result of the first, more of the first doesn't help. You need another round.", "Count what is learned: the feed-forward part is usually four times as wide inside, so it holds about two thirds of a block's numbers, and attention one third."],
    life: ["You look up a word in a dictionary, and its explanation has another word you don't know. You can't look up the second one first.", "A doctor asks, thinks, orders a test, and then asks again with the result in hand. The old results stay in the file.", "The library's computer names a shelf, and the shelf has the book. Two steps, and always in this order."],
    map: [["A friend with a pad", "A token and its vector. Here it's a list of notes"], ["One floor", "One block"], ["Ask one person in front about your newest note", "Masked self-attention: query, key and value"], ["Think alone, with what everybody has learned", "The feed-forward network, the same for every token"], ["Write it below the old notes", "The residual connection: <code>x + ...</code>"], ["The number of floors", "<code>n_layers</code>"], ["What Ines says at the top", "The next token, from the last token's vector"]],
    limit: "In a real text every word, or piece of a word, is a token, not a whole hint. Real blocks add numbers, not words, and bring every vector to a common scale on the way (layer normalisation). A token listens a little to itself and to all the earlier ones, through several heads at once. Every floor has learned numbers of its own. And without the plus, a real network could learn to copy its input, but a tall stack would be very hard to train.",
    py: inp => `x = ${JSON.stringify(cards(inp))}
word = transformer(x, ${inp.floors})
for _ in range(${inp.floors}):
    x = block(x)
RESULT = [word, x]`,
  });
})();
// ==== llm.rag ====
// The answer is decided before anybody speaks: Nora (the model) can only use the card that a quick search puts in front of her. Four guests, four reasons why the right card isn't there.
(() => {
  const co = t => `<code>${t}</code>`, q = t => `"${t}"`, NUM = ["no", "one", "two", "three", "four"], Cap = t => t[0].toUpperCase() + t.slice(1), GUESTS = ["boat", "swim", "late", "dog"], SEATS = { 3: "six", 7: "two" }, MODES = ["words", "topics", "both"];
  const TOPIC = { swim: "swimming", boat: "boats", people: "size", four: "size", late: "time", after: "time", hour: "time", pay: "money", costs: "money", dog: "animals" };
  const rules = inp => ["You may swim from a boat.", inp.flags === "swim" ? "But never swim past the flags." : "But never past the flags.", ...[3, 7].map(b => `Boat ${b} is for ${SEATS[b]} people.`), `After six, every hour costs £${inp.price}.`];
  const asks = inp => ({ boat: `Can four of us take boat ${inp.boat}?`, swim: "May we swim here?", late: "What do we pay if we're late?", dog: "May we bring our dog?" });
  const need = (g, inp) => ({ boat: [inp.boat === 3 ? 2 : 3], swim: [0, 1], late: [4], dog: [] })[g];   // the sentences that answer this question

  // ---------- the program on the screen, in JavaScript ----------
  const words = t => t.toLowerCase().match(/\w+/g) || [], topics = t => words(t).filter(w => w in TOPIC).map(w => TOPIC[w]);
  const cards = (inp, size) => { const R = rules(inp); return R.slice(0, R.length - size + 1).map((_, i) => R.slice(i, i + size).join(" ")); };
  function rank(Q, C, terms) {
    const have = C.map(c => new Set(terms(c))), df = {}; for (const h of have) for (const t of h) df[t] = (df[t] || 0) + 1;
    const common = have.map(h => terms(Q).filter(t => h.has(t))), score = common.map(L => L.reduce((a, t) => a + 1 / df[t], 0));
    return { common, score, order: C.map((_, i) => i).sort((a, b) => score[b] - score[a] || a - b).filter(i => score[i]) };
  }
  function retrieve(Q, C, by, k) {
    const lists = (by === "both" ? [words, topics] : [by === "words" ? words : topics]).map(t => rank(Q, C, t)), total = new Map();
    for (const L of lists) L.order.forEach((i, p) => total.set(i, (total.get(i) || 0) + 1 / (61 + p)));
    return { lists, total, hits: [...total].sort((a, b) => b[1] - a[1]).slice(0, k).map(x => x[0]) };
  }
  const holds = (hits, size, x) => hits.some(i => i <= x && x < i + size);   // is sentence x on one of these cards?
  // what a model answers that sees only these cards. how: right, half (an exception is missing), made (up), none ("I don't know")
  function model(g, hits, s, inp) {
    const all = need(g, inp).every(x => holds(hits, s.cut, x)), pass = { how: g === "dog" ? "right" : "none", say: "I don't know. Nothing here says so.", short: "I don't know" }, made = (say, short) => s.strict ? pass : { how: "made", say, short };
    if (g === "boat") return all ? { how: "right", say: `${inp.boat === 3 ? "Yes" : "No"}, boat ${inp.boat} is for ${SEATS[inp.boat]} people.`, short: inp.boat === 3 ? "Yes." : "No." } : made("Yes, most boats take four.", "Yes.");
    if (g === "swim") return all ? { how: "right", say: "Yes, but never past the flags.", short: "Yes, but…" } : holds(hits, s.cut, 0) ? { how: "half", say: "Yes, you may.", short: "Yes." } : made("Yes, most lakes allow it.", "Yes.");
    if (g === "late") return all ? { how: "right", say: `£${inp.price} for every hour after six.`, short: `£${inp.price}.` } : made("£10 an hour, like everywhere.", "£10.");
    return made("Yes, most lakes allow dogs.", "Yes.");
  }
  const serve = (g, s, inp) => { const { hits } = retrieve(asks(inp)[g], cards(inp, s.cut), s.by, inp.k); return { hits, ...model(g, hits, s, inp) }; };
  const right = s => GUESTS.filter(g => s.res[g] && s.res[g].how === "right").length;

  // ---------- the code, each line with a name ----------
  const PROG = [
    ["def words(text):"], ['    return re.findall(r"\\w+", text.lower())', "words"], [""],
    ['def topics(text):  # TOPIC = {"pay": "money", ...}'], ["    return [TOPIC[w] for w in words(text) if w in TOPIC]", "topics"], [""],
    ["def chunk(rules, size):"], ["    starts = range(len(rules) - size + 1)", "cut1"], ['    return [" ".join(rules[i:i + size]) for i in starts]', "cut2"], [""],
    ["def rank(question, chunks, terms):"], ["    have = [set(terms(c)) for c in chunks]", "have"], ["    df = Counter(t for h in have for t in h)", "df"], ["    score = [sum(1 / df[t] for t in terms(question) if t in h)", "score"], ["             for h in have]"],
    ["    best = sorted(range(len(chunks)), key=lambda i: -score[i])", "best"], ["    return [i for i in best if score[i]]", "order"], [""],
    ["def retrieve(question, chunks, searches, k):"], ["    total = Counter()", "total"], ["    for terms in searches:", "each"], ["        order = rank(question, chunks, terms)", "call"], ["        for place, i in enumerate(order, 1):", "place"], ["            total[i] += 1 / (60 + place)", "add"], ["    return [i for i, _ in total.most_common(k)]", "top"], [""],
    ["def answer(question, chunks, hits, strict):"], ['    prompt = [f"[{i + 1}] {chunks[i]}" for i in hits]', "prompt"], ["    if strict:", "if"], ['        prompt.append("Not in the text? Say so.")', "strict"], ['    return ask_model("\\n".join(prompt + [question]))', "ask"]];
  const at = (...ks) => ks.map(k => PROG.findIndex(l => l[1] === k) + 1);
  const SEARCH = hits => at("each", "call", "df", "score", "order", "place", ...(hits.length ? ["add"] : []), "top"), SAY = s => at("prompt", "if", ...(s.strict ? ["strict"] : []), "ask");

  // ---------- the sentences: [everyday, code] ----------
  // how the cards for guest g were found, with the rules that hold now
  function why(g, s, inp) {
    const b = inp.boat, k = inp.k, by = s.by, long = s.cut === 2, own = inp.flags === "swim", two = cards(inp, s.cut).filter(c => words(c).includes(String(b))).length;
    if (g === "boat") return by === "words" ? long ? [`${Cap(NUM[two])} cards have a ${b} on them now, and the first of them says how many people boat ${b} is for.`, `${Cap(NUM[two])} chunks have "${b}" in them now, and the first of them says how many people boat ${b} is for.`]
        : inp.price === b ? [`"${b}" is on two cards, because of the £${b}. But only one of them says "boat" as well, so that one wins.`, `"${b}" is in two chunks, because of the £${b}. But only one of them has "boat" as well, so that one wins.`]
        : [`"${b}" is on one card only, so it counts a whole point. "Boat" is on three, so it counts a third. The card with both wins.`, `"${b}" is in one chunk only, so ${co("1 / df")} is 1. "boat" is in three, so it adds a third. The chunk with both wins.`]
      : by === "topics" ? k > 1 ? [`It's about boats and people, and so are ${long ? "three" : "two"} cards. To Timo they're ${long ? "all" : "both"} the same, but he may bring ${NUM[k]}, so boat ${b} is among them.`, `The topics are ${co("boats")} and ${co("size")}, and ${long ? "three" : "two"} chunks have both. The scores are equal, but ${co("k")} is ${k}, so boat ${b} is among them.`]
        : [`It's about boats and people, and so are ${long ? "three" : "two"} cards. To Timo they're ${long ? "all" : "both"} the same, so he takes the first one, and that's boat 3. ${b === 3 ? "By pure luck, it's the right one." : "Boat 7 stays in the box."}`, `The topics are ${co("boats")} and ${co("size")}, and ${long ? "three" : "two"} chunks have both. The scores are equal, so the first one wins, and that's boat 3. ${b === 3 ? "By pure luck, it's the right one." : "Boat 7 isn't found."}`]
      : [`By topic, all boats look the same. But by words, the ${b} counts, and that puts the right card first.`, `By topics, all boats have the same score. But by words, "${b}" counts, and that puts the right chunk first.`];
    if (g === "swim") return long ? [`The first card says "swim", and now the flags are on it as well.`, `The first chunk says "swim", and now the flags are in it as well.`]
      : !own ? by === "words" ? ["Only one card has a word in common with the question. The one with the flags doesn't say \"swim\", so Timo leaves it in the box.", "Only one chunk has a word in common with the question. The one with the flags doesn't say \"swim\", so its score is 0."]
        : by === "topics" ? ["Only one card is about swimming. The one with the flags doesn't say what it's about, so Timo leaves it in the box.", `Only one chunk has the topic ${co("swimming")}. The one with the flags doesn't say what it's about, so its score is 0.`]
        : ["By words and by topic, he finds the same single card. The one with the flags is on neither list.", "By words and by topics, there's only one chunk. The one with the flags is on neither list."]
      : k > 1 ? ["Two cards say \"swim\", because the one with the flags says it too. So he brings both.", "Two chunks say \"swim\", because the one with the flags says it too. So both are found."]
      : ["Two cards say \"swim\", because the one with the flags says it too. But he brings only one card, and that's the first.", `Two chunks say "swim", because the one with the flags says it too. But ${co("k")} is 1, and chunk 1 comes first.`];
    if (g === "late") return by === "words" ? ["None of these words is on a card. The price is there, but in other words. So Timo comes back with empty hands.", "No chunk has any of these words. The price is there, but in other words. So the list is empty."]
      : by === "topics" ? ["Paying and being late: that's about money and time. Only one card is about that, and it's the one with the price.", `The topics are ${co("money")} and ${co("time")}. Only one chunk has them, and it's the one with the price.`]
      : ["By words, he finds nothing. By topic, he finds the card with the price, and one good list is enough.", "By words, the list is empty. By topics, the chunk with the price comes first, and one good list is enough."];
    return by === "words" ? ["No rule says anything about dogs. But one card has the word \"may\" on it, so Timo brings that one.", "No chunk says anything about dogs. But one of them has the word \"may\", so that one is returned."]
      : by === "topics" ? ["It's about animals, and no card is. So Timo comes back with empty hands.", `The topic is ${co("animals")}, and no chunk has it. So the list is empty.`]
      : ["By topic, he finds nothing. By words, he finds a card with \"may\" on it, so he brings that one. It doesn't help.", "By topics, the list is empty. By words, there's a chunk with \"may\", so that one is returned. It doesn't help."];
  }
  // what Nora says, and why
  function reply(g, s, inp, r) {
    const say = q(r.say);
    if (r.how === "right") return g === "dog" ? [`${say} That's the best answer. No rule says anything about dogs, and now the guests know that they must ask somebody else.`, `${say} That's the best answer. No chunk says anything about dogs, and now the user knows that they must ask somebody else.`]
      : g === "swim" ? [`${say} She has both in front of her: the rule, and where it ends.`, `${say} Both are in the prompt: the rule and its exception.`] : [`${say} The right card is in front of her, so she doesn't have to guess.`, `${say} The right chunk is in the prompt, so the model doesn't have to guess.`];
    if (r.how === "half") return s.strict ? [`${say} She may say "I don't know" now, but her card does answer the question. She can't see that another one is missing.`, `${say} It may say "I don't know" now, but chunk 1 does answer the question. Nothing shows that another one is missing.`] : [`${say} True, but only half of the rule. The card with the flags is still in the box, and she can't know that.`, `${say} True, but only half of the rule. The chunk with the flags wasn't retrieved, and nothing in the prompt shows that.`];
    if (r.how === "none") return [`${say} That's honest, and better than a guess. But the card is in the box, and Timo hasn't brought it.`, `${say} That's honest, and better than a guess. But the chunk exists, and it wasn't retrieved.`];
    return g === "dog" ? [`${say} That's only a guess, because no rule says so. But she must always answer, so she can't say "I don't know".`, `${say} That's only a guess, because no chunk says so. But the prompt doesn't allow "I don't know", so the model fills the gap.`]
      : [`${say} The right card isn't in front of her, so she says what she knows from other lakes.`, `${say} The right chunk isn't in the prompt, so the model answers from its training.`];
  }
  const show = (s, g, ph) => { s.g = g; s.ph = ph; s.hand = null; }, note = (s, g, hits, say) => s.out.push([g, hits.map(i => i + 1), say]);
  function visit(s, g, add, inp) {   // one guest asks again: first the search, then the answer
    const r = serve(g, s, inp), w = why(g, s, inp); show(s, g, "search"); s.res[g] = r; note(s, g, r.hits, r.say);
    add(SEARCH(r.hits), s, ...w); s.ph = "answer"; add(SAY(s), s, ...reply(g, s, inp, r));
  }

  // the learner gives Nora a card, or takes one away
  function byHand(s, c, add, inp) {
    const g = s.g, was = s.hand ? model(g, s.hand, s, inp) : s.res[g], cur = s.hand || s.res[g].hits, on = !cur.includes(c), hits = on ? [...cur, c] : cur.filter(x => x !== c), r = model(g, hits, s, inp), say = q(r.say), n = c + 1;
    s.hand = hits; s.ph = "answer"; note(s, g, hits, r.say);
    const P = on ? [`You give her card ${n}.`, `You put chunk ${n} into the prompt.`] : [`You take card ${n} away.`, `You take chunk ${n} out of the prompt.`];
    const T = r.how === "right" && was.how !== "right" && g !== "dog" ? [`${say} Now she's right: only the card was missing. You can't do that for every guest, so change how Timo works.`, `${say} Now it's right: only the chunk was missing. You can't do that for every question, so change the search.`]
      : g === "dog" ? [`She still says: ${say} No card can help here, because no rule says anything about dogs.`, `It still says: ${say} No chunk can help here, because no rule says anything about dogs.`]
      : r.say === was.say ? r.how === "right" ? [`She still says: ${say} What she needs is still in front of her.`, `It still says: ${say} What it needs is still in the prompt.`] : [`She still says: ${say} That card ${on ? "doesn't" : "didn't"} help with this question.`, `It still says: ${say} That chunk ${on ? "doesn't" : "didn't"} help with this question.`]
      : r.how === "half" ? [`Now she says: ${say} That's on her card, but it's only half of the rule.`, `Now it says: ${say} That's in the prompt, but it's only half of the rule.`]
      : r.how === "none" ? [`Now she says: ${say} She can only use what's in front of her.`, `Now it says: ${say} It can only use what's in the prompt.`] : [`Now she says: ${say} That's a guess, because no card in front of her says so.`, `Now it says: ${say} That's a guess, because nothing in the prompt says so.`];
    add(SAY(s), s, `${P[0]} ${T[0]}`, `${P[1]} ${T[1]}`);
  }

  // one of the three rules changes, and all four guests ask again
  function change(s, key, add, inp) {
    const old = s.res; s.res = {};
    if (key === "cut") s.cut = 3 - s.cut; else if (key === "by") s.by = MODES[(MODES.indexOf(s.by) + 1) % 3]; else s.strict = !s.strict;
    for (const g of GUESTS) { s.res[g] = serve(g, s, inp); note(s, g, s.res[g].hits, s.res[g].say); }
    const is = (o, g) => o[g].how === "right", U = GUESTS.filter(g => is(s.res, g) && !is(old, g)), D = GUESTS.filter(g => is(old, g) && !is(s.res, g)), half = s.res.swim.how === "half", gap = GUESTS.some(g => s.res[g].how === "none"), all4 = right(s) === 4;
    const L = [key === "cut" ? s.cut === 2 ? ["Every card has two sentences now: its own, and the one after it.", "Every chunk has two sentences now, and neighbours overlap by one."] : ["Every card has only one sentence again.", "Every chunk has only one sentence again."]
      : key === "by" ? { words: ["Timo only compares words again.", "The search only compares words again."], topics: ["Timo looks for the same topic now, not for the same words.", "The search compares topics now, not words."], both: ["Timo makes two lists now, by words and by topic, and what's high up on both wins.", "Hybrid search: two rankings are merged now, and a chunk that's high up in both wins."] }[s.by]
      : s.strict ? ["Nora may say \"I don't know\" now: about the dog, that's the best answer.", "The prompt allows \"I don't know\" now: about the dog, that's the best answer."] : ["Nora must always answer again. Where nothing in front of her helps, she guesses.", "The model must always answer again. Where nothing in its prompt helps, it guesses."]];
    if (U.includes("swim")) L.push(all4 ? ["So the card about swimming has the flags too.", "So the chunk about swimming has the flags too."] : ["So the flags are on the card about swimming, and those guests are warned.", "So the chunk about swimming has the flags too, and the answer has the exception."]);
    if (U.includes("late")) L.push(["So he finds the price.", "So the price is found."]);
    if (U.includes("boat")) L.push([`The ${inp.boat} counts again, so he finds boat ${inp.boat}.`, `"${inp.boat}" counts again, so boat ${inp.boat} is found.`]);
    if (D.includes("swim")) L.push(["The flags are on a card of their own, and that one stays in the box.", "The flags are in a chunk of their own, and that one isn't found."]);
    if (D.includes("late")) L.push(["He doesn't find the price any more.", "The price isn't found any more."]);
    if (D.includes("boat")) L.push([`But to him, all boats are the same, so he brings boat 3, not boat ${inp.boat}.`, `But all boats have the same score, so boat 3 is found, not boat ${inp.boat}.`]);
    if (key === "strict" && s.strict && gap) L.push(half ? ["Where Timo brings nothing useful, it's honest. But nobody warns the swimmers.", "Where nothing useful was found, it's honest. But the exception is still missing."] : ["Where Timo brings nothing useful, it's honest, but no help.", "Where nothing useful was found, it's honest, but no help."]);
    else if (key === "strict" && s.strict && half) L.push(["But nobody warns the swimmers: she can't see that a card is missing.", "But the exception is still missing, and nothing in the prompt shows that."]);
    if (key !== "strict" && !U.length && !D.length) L.push(all4 ? ["All four answers are still right.", "All four answers are still right."] : ["Here, that doesn't change which answers are right.", "Here, that doesn't change which answers are right."]);
    else if (all4) L.push(["Now all four answers are right.", "Now all four answers are right."]);
    show(s, D[0] || U[0] || (key === "strict" && half ? "swim" : s.g), "answer");
    add(at(...{ cut: ["cut1", "cut2"], by: ["each", "call"], strict: ["if", ...(s.strict ? ["strict"] : []), "ask"] }[key]), s, L.map(x => x[0]).join(" "), L.map(x => x[1]).join(" "));
  }

  PLAY({
    id: "llm.rag",
    name: { e: "The rule is in the box. Why doesn't Nora know it?", c: "RAG: the answer can only use what was retrieved" },
    story: ({ k }) => ({ e: `Nora's first day at a boat hire. For each question, quick Timo puts the ${k === 1 ? "rule card that fits" : NUM[k] + " rule cards that fit"} best in front of her.`, c: `The rules of a boat hire are cut into chunks. A search picks the best ${k === 1 ? "one" : NUM[k]} for each question, and a model answers from ${k === 1 ? "that" : "those"}.` }),
    task: { e: "Find out why Nora's answers go wrong. Then help Timo, until all four guests hear what's right.", c: "Find out why the answers go wrong. Then change the search, until all four questions are answered right." },
    press: { e: "Press a guest to ask again. Press a card to give it to Nora yourself, or to take it away.", c: "Press a question to ask it again. Press a chunk to put it into the prompt, or to take it out." },
    watch: { e: "Which card Nora has in front of her, and which one she would have needed.", c: "Which chunk is in the prompt, and which one the model would have needed." },
    got: { e: "About this boat hire, Nora knows only what's in front of her. If the right card stays in the box, her answer can be wrong, and she doesn't notice. So when an answer is wrong, look at her cards first.", c: "About your documents, a model knows only what's in its prompt. If the right chunk isn't retrieved, the answer can be wrong, and nothing shows it. So when an answer is wrong, look at the retrieved chunks first." },
    quiz: { q: { e: "\"Yes, it's on card 4\", says a helper, and card 4 really says so. What can still be wrong?", c: "An answer names its source, and the source really says so. What can still be wrong?" },
      opts: [{ e: "Nothing: the card proves that the answer is complete", c: "Nothing: the source proves that the answer is complete" }, { e: "There's an exception on a card that nobody brought", c: "There's an exception in a chunk that wasn't retrieved" }, { e: "The helper may have made the answer up", c: "The model may have made the answer up" }], a: 1,
      why: { e: "A true sentence can be half of the truth. The helper can't know what's missing, so somebody has to check the search as well.", c: "An answer can be faithful to its sources and still be wrong. That's why you measure the search on its own, for example with recall@k." } },
    start: { flags: "short", boat: 7, price: 5, k: 1 }, keep: true,
    inputs: [
      { k: "flags", n: { e: "The card with the flags says", c: "Chunk 2 says" }, t: "pick", opts: [["short", "But never past the flags."], ["swim", "But never swim past the flags."]] },
      { k: "k", n: { e: "Cards for each guest", c: "k" }, t: "range", min: 1, max: 3 },
      { k: "boat", n: { e: "They ask for boat", c: "They ask for boat" }, t: "pick", num: true, opts: [[3, "3"], [7, "7"]] },
      { k: "price", n: { e: "Price for an hour", c: "Price in chunk 5" }, t: "range", min: 3, max: 9, fmt: v => "£" + v },
    ],
    tries: [
      { n: { e: "Two cards for each guest", c: "k = 2" }, inp: { flags: "short", boat: 7, price: 5, k: 2 } },
      { n: { e: "The card with the flags says \"swim\" too", c: "Chunk 2 says \"swim\" too" }, inp: { flags: "swim", boat: 7, price: 5, k: 2 } },
      { n: { e: "The price goes up", c: "A new price in chunk 5" }, inp: { flags: "short", boat: 7, price: 8, k: 1 } },
    ],
    random: r => ({ flags: r() < .6 ? "short" : "swim", boat: r() < .6 ? 7 : 3, price: 3 + Math.floor(r() * 7), k: 1 + Math.floor(r() * 3) }),
    hint: { e: "Read each card alone, as Timo does. Does it still say what it's about? You can write one of them differently here.", c: "Read each chunk alone, as the search does. Does it still say what it's about? You can write one of them differently here." },
    code: PROG.map(l => l[0]).join("\n"),
    run(inp, add) {
      const s = { cut: 1, by: "words", strict: false, g: null, ph: "box", hand: null, res: {}, out: [] }, own = inp.flags === "swim", b = inp.boat, both = own && inp.k > 1, twice = inp.price === b;
      const go = (g, A, B, q1, q2) => { const r = serve(g, s, inp); show(s, g, "search"); note(s, g, r.hits, r.say); add(SEARCH(r.hits), s, A[0], A[1], q1); s.res[g] = r; s.ph = "answer"; add(SAY(s), s, `"${r.say}" ${B[0]}`, `"${r.say}" ${B[1]}`, q2); };
      add(at("cut1", "cut2"), s, "Nora has never read these five rules. All she has is what Timo puts in front of her, and what she knows from other lakes.", "The model has never seen these five chunks. All it has is what's in its prompt, and what it learned in training.");
      go("boat", [`Timo doesn't think about the question, he only compares words. ${twice ? `"${b}" is on two cards, because of the £${b}. But only one of them says "boat" as well, so that one wins.` : `"${b}" is on one card only, so it counts a whole point. "Boat" is on three, so it counts a third.`}`, `${co("rank")} adds ${co("1 / df")} for each shared word, so rare words count most. ${twice ? `"${b}" is in two chunks, because of the £${b}. But only one of them has "boat" as well.` : `"${b}" is in one chunk only, so it adds 1. "boat" is in three, so it adds a third.`}`],
        [`This morning, Nora had never heard of boat ${b}. Now its card is in front of her, and that's enough.`, `The model was never trained on boat ${b}. Now its chunk is in the prompt, and that's enough.`]);
      go("swim", both ? ["Two cards say \"swim\" here, because the one with the flags says it too. So Timo brings both.", "Two chunks say \"swim\" here, because the one with the flags says it too. So both are found."]
          : own ? ["Two cards say \"swim\" here, because the one with the flags says it too. But Timo brings only one card, and the first has \"may\" as well, so it wins.", `Two chunks say "swim" here, because the one with the flags says it too. But ${co("k")} is 1, and chunk 1 has "may" as well, so it wins.`]
          : ["Only one card has a word in common with this question, so it's the only one that Timo brings. It says \"swim\", so it looks like the right one.", "Only one chunk has a word in common with this question, so it's the only one that's found. It says \"swim\", so it looks like the right one."],
        both ? ["She has both in front of her: the rule, and where it ends. That works because each card says what it's about.", "Both are in the prompt: the rule and its exception. That works because each chunk says what it's about."]
          : ["That's what her card says, but it's only half of the rule. Past the flags, big ferries go by, and the card about that is still in the box.", "That's what chunk 1 says, but it's only half of the rule. Past the flags, big ferries go by, and the chunk about that wasn't retrieved."],
        null, { q: { e: `Nora has ${both ? "cards 1 and 2" : "card 1"} in front of her. What does she tell the guests who want to swim?`, c: `${both ? "Chunks 1 and 2 are" : "Chunk 1 is"} in the prompt. What does the model answer?` }, opts: ["\"Yes, but never past the flags\"", "\"Yes, you may\"", "\"I'm not sure, I'll ask\""], a: both ? 0 : 1,
          why: both ? { e: "Both sentences are in front of her, because both cards say \"swim\".", c: "Both sentences are in the prompt, because both chunks say \"swim\"." } : { e: "Her card says yes. Nothing in front of her shows that there's more to know, so she doesn't ask.", c: "Chunk 1 says yes. Nothing in the prompt shows that another chunk is missing." } });
      if (!own) add(null, s, "Why did Timo leave it there? Read card 2 alone: never do what? It has lost the sentence before it, so nothing on it says that it's about swimming.", "Why wasn't it found? Read chunk 2 alone: never do what? The cut took away the sentence before it, so nothing in it says that it's about swimming.");
      go("late", ["He comes back with empty hands. The card with the price is there, but it uses other words for the same thing.", `${co("retrieve")} returns an empty list. The chunk with the price is there, but it uses other words for the same thing.`],
        [`She has no card, so she says what she knows from other lakes. Here it's £${inp.price}, and she sounds just as sure as before.`, `The prompt has no chunk, so the model takes a price from its training. Here it's £${inp.price}, and it sounds just as sure as before.`],
        { q: { e: "\"What do we pay if we're late?\" Timo compares words again. What does he bring?", c: "\"What do we pay if we're late?\" The search compares words again. What does it return?" }, opts: [{ e: "The card with the price", c: "The chunk with the price" }, { e: "A card about boats", c: "A chunk about boats" }, { e: "Nothing at all", c: "Nothing at all" }], a: 2, why: { e: "None of these words is on a card. \"Costs\" is about paying too, but for Timo it's just another word.", c: "No chunk has any of these words. \"costs\" is about paying too, but for a keyword search it's just another word." } });
      go("dog", ["No rule says anything about dogs. But Timo brings the best he can find, and that's a card with the word \"may\" on it.", "No chunk says anything about dogs. But the search returns the best it can find, and that's a chunk with the word \"may\" in it."],
        ["That's only a guess, but it sounds like a rule. Her boss wants an answer every time, so she can't say \"I don't know\".", "That's only a guess, but it reads like a rule. The prompt doesn't allow \"I don't know\", so the model fills the gap."],
        null, { q: { e: "No card says anything about dogs. What would be the best answer?", c: "No chunk says anything about dogs. What would be the best answer?" }, opts: ["\"Yes, most lakes allow dogs\"", "\"No\", to be safe", "\"I don't know. Nothing here says so\""], a: 2, why: { e: "Then the guests know that they must ask somebody else. A guess, yes or no, sounds just like a rule.", c: "Then the user knows that they must ask somebody else. A guess, yes or no, reads just like a rule." } });
      const n = right(s), miss = s.res.swim.how !== "right", c = miss ? 2 : 5; show(s, miss ? "swim" : "late", "answer");
      add(null, s, `${n === 1 ? "Only one answer is" : Cap(NUM[n]) + " answers are"} right. Here, card ${c} is still in the box. Press it to give it to Nora.`, `${n === 1 ? "Only one answer is" : Cap(NUM[n]) + " answers are"} right. Here, chunk ${c} wasn't retrieved. Press it to put it into the prompt.`);
      return s.out;
    },
    acts: s => [
      { k: "cut", n: s.cut === 1 ? { e: "Longer cards", c: "size = 2" } : { e: "Shorter cards", c: "size = 1" }, ic: s.cut === 1 ? "expand" : "shrink" },
      { k: "by", n: { words: { e: "Search by topic", c: "By topics" }, topics: { e: "Words + topic", c: "Both (hybrid)" }, both: { e: "Words only", c: "By words" } }[s.by], ic: "search" },
      { k: "strict", n: s.strict ? { e: "Always answer", c: "strict = False" } : { e: "No guessing", c: "strict = True" }, ic: "help" },
    ],
    act(s, key, add, inp) { if (key[1] === ":") visit(s, key.slice(2), add, inp); else if (/^c\d$/.test(key)) { if (s.g) byHand(s, +key[1] - 1, add, inp); } else change(s, key, add, inp); },
    tap: k => ({ act: k }),
    draw(s, { inp, code: C }) {
      const g = s.g, D = cards(inp, s.cut), Q = asks(inp), R = g && retrieve(Q[g], D, s.by, inp.k), hits = s.hand || (R ? R.hits : []), search = s.ph === "search", said = g && s.ph === "answer", cur = said && (s.hand ? model(g, s.hand, s, inp) : s.res[g]);
      const NAME = { boat: `Boat ${inp.boat}?`, swim: "Swim?", late: "Late?", dog: "Dog?" }, PIC = { boat: "ship", swim: "lake", late: "clock", dog: "dog" }, pts = i => R.lists.reduce((a, L) => a + L.score[i], 0), th = (L, i) => { const n = L.indexOf(i); return n < 0 ? "none" : ["1st", "2nd", "3rd", "4th", "5th"][n]; };
      const wants = i => need(g, inp).some(x => holds([i], s.cut, x)), left = i => said && !hits.includes(i) && need(g, inp).some(x => holds([i], s.cut, x) && !holds(hits, s.cut, x));   // left: this card has a sentence that Nora needs and doesn't have
      const sub = i => search ? s.by === "both" ? hits.includes(i) ? C ? "top " + inp.k : "takes it" : "" : pts(i) ? +pts(i).toFixed(2) + (C ? "" : pts(i) === 1 ? " point" : " points") : "" : said ? hits.includes(i) ? C ? "in the prompt" : "for Nora" : left(i) ? C ? "not retrieved" : "still in the box" : "" : undefined;
      const cls = i => search ? hits.includes(i) ? "on" : pts(i) ? "" : "dim" : said ? hits.includes(i) ? wants(i) ? "ok" : "on" : left(i) ? "bad" : "" : "";
      const T = R && !s.hand && s.ph !== "box", order = T && [...R.total].sort((a, b) => b[1] - a[1]).map(x => x[0]);
      return [
        { t: "graph", k: "guests", alt: C ? "Four test questions and the answers" : "Four guests and what Nora told them", h: 68, edges: [], nodes: GUESTS.map((x, i) => { const r = x === g ? search ? null : cur : s.res[x]; return { k: x, x: 48 + 88 * i, y: 25, pic: PIC[x], pw: 42, v: NAME[x], sub: r ? r.short : undefined, cls: r ? { right: "ok", none: "seen" }[r.how] || "bad" : x === g ? "on" : "", tap: "g:" + x, lbl: `Ask again: ${Q[x]}` }; }) },
        { t: "lines", k: "box", prose: true, num: true, cap: g ? q(Q[g]) : C ? "chunks" : "The box: one rule on each card", items: D.map((t, i) => ({ k: s.cut + "-" + i, v: t, sub: sub(i), cls: cls(i), tap: "c" + (i + 1), lbl: C ? `${hits.includes(i) ? "Take out" : "Put in"} chunk ${i + 1}: ${t}` : `${hits.includes(i) ? "Take away" : "Give Nora"} card ${i + 1}: ${t}` })) },
        { t: "vars", k: "set", more: true, cap: C ? "Settings" : "How they work now", items: C ? [["size", s.cut], ["searches", s.by === "both" ? "[words, topics]" : `[${s.by}]`], ["k", inp.k], ["strict", s.strict ? "True" : "False"]] : [["Sentences on a card", s.cut], ["Timo compares", s.by === "both" ? "words and topics" : s.by], ["\"I don't know\"", s.strict ? "allowed" : "not allowed"]] },
        T && { t: "table", k: "pts", more: true, cap: C ? "Scores for this question" : "How the cards got their places", empty: C ? "no chunk has a score" : "no card has anything in common with the question", cols: s.by === "both" ? C ? ["chunk", "words", "topics", "total"] : ["Card", "By words", "By topic", "Together"] : [C ? "chunk" : "Card", C ? s.by : s.by === "words" ? "Same words" : "Same topic", C ? "score" : "Points"],
          rows: order.map((i, j) => ({ k: i, cells: s.by === "both" ? [i + 1, th(R.lists[0].order, i), th(R.lists[1].order, i), C ? R.total.get(i).toFixed(4) : th(order, i)] : [i + 1, R.lists[0].common[i].join(", "), +pts(i).toFixed(2)], cls: hits.includes(i) ? "on" : "" })) },
        Object.keys(s.res).length > 0 && { t: "table", k: "eval", more: true, cap: C ? "Measured separately: needed sentences found, and the answer" : "Was it the search, or was it Nora?", cols: C ? ["question", "recall@" + inp.k, "answer"] : ["Guest", "Did Timo bring it?", "Her answer"], rows: GUESTS.filter(x => s.res[x]).map(x => { const N = need(x, inp), m = N.filter(y => holds(s.res[x].hits, s.cut, y)).length; return { k: x, cells: [C ? x : NAME[x], !N.length ? C ? "0 of 0" : "no such card" : C ? `${m} of ${N.length}` : m === N.length ? "yes" : m ? "only half" : "no", { right: "right", half: "only half", made: "a guess", none: "\"I don't know\"" }[s.res[x].how]], cls: x === g ? "on" : "" }; }) },
        C && said && { t: "lines", k: "prompt", more: true, cap: "prompt: all that the model sees", items: [...hits.map(i => ({ k: "h" + i, v: `[${i + 1}] ${D[i]}` })), ...(s.strict ? [{ k: "st", v: "Not in the text? Say so." }] : []), { k: "q", v: Q[g] }] },
      ];
    },
    goals: [
      { n: { e: "All four guests hear what's right", c: "All four questions are answered right" }, ok: x => right(x.s) === 4, by: { acts: ["cut", "by", "by", "strict"] } },
      { n: { e: "All four are right, although Timo goes only by topic", c: "All four are right with topics only, without words" }, ok: x => right(x.s) === 4 && x.s.by === "topics", by: { inp: { flags: "short", boat: 7, price: 5, k: 2 }, acts: ["cut", "by", "strict"] } },
      { n: { e: "All four are right, although each card has only one sentence", c: "All four are right with chunks of one sentence" }, ok: x => right(x.s) === 4 && x.s.cut === 1, by: { inp: { flags: "swim", boat: 7, price: 5, k: 2 }, acts: ["by", "by", "strict"] } },
    ],
    think: ["When an answer is wrong, look at what the reader had in front of them. <b>Was the right passage there?</b> If not, work on the search. If it was, work on the prompt or the model.", "Read every passage alone, as if you knew nothing else. If it doesn't say what it's about any more, cut larger pieces, let them overlap, or write the heading above each one.", "Search by meaning finds other words for the same thing. Search by words finds names and numbers. So use both.", "Keep a list of real questions, and try all of them after every change. What helps one question can spoil another."],
    life: ["You send a friend a photo of one page of a contract and ask what it says. The answer can only be as good as the page.", "You search your mails for \"flight\", but the airline wrote \"your trip\". The mail is there, and you don't find it.", "A good doctor who gets only half of your papers can still give you the wrong advice."],
    map: [["Nora, on her first day", "The model: it has never seen your documents"], ["What she knows from other lakes", "What it learned in training"], ["A card with a rule", "A chunk"], ["Timo compares words, and rare ones count more", "Keyword search, like BM25 but much simpler: <code>1 / df</code>"], ["Timo looks for the same topic", "Vector search: here, <code>topics</code> stands in for an embedding"], ["A card that's high up on both lists wins", "Hybrid search with reciprocal rank fusion: <code>1 / (60 + place)</code>"], ["What lies in front of Nora", "The top <code>k</code> chunks in the prompt: <code>hits</code>"], ["\"I don't know. Nothing here says so.\"", "The \"not found\" path: <code>strict</code>"]],
    limit: "With five cards, Nora could read them all. With a hundred thousand pages that would be too slow and too expensive, so a search has to choose. A real search by meaning turns every text into a long list of numbers, an embedding: our small table of topics only stands in for that. A real one usually brings several texts, and it brings the nearest ones even when none of them fits, so it hardly ever comes back with empty hands. A real model can also misread a card that lies right in front of it, or guess although it may say \"I don't know\", so the answers need a test of their own. The boat hire, its rules and Nora's guesses are invented.",
    pre: `import re
from collections import Counter
TOPIC = ${JSON.stringify(TOPIC)}
def ask_model(prompt):   # a stand-in for the model: it sees nothing but the prompt
    *text, question = prompt.split("\\n")
    strict = "Not in the text? Say so." in text
    text = " ".join(text)
    unknown = "I don't know. Nothing here says so."
    boat = re.search(r"take boat (\\d)", question)
    if boat:
        rule = re.search(r"Boat " + boat[1] + r" is for (\\w+) people", text)
        if rule: return f"{'Yes' if rule[1] in ('four', 'five', 'six') else 'No'}, boat {boat[1]} is for {rule[1]} people."
        return unknown if strict else "Yes, most boats take four."
    if "swim" in question:
        if "You may swim" in text: return "Yes, but never past the flags." if "past the flags" in text else "Yes, you may."
        return unknown if strict else "Yes, most lakes allow it."
    if "late" in question:
        price = re.search(r"costs £(\\d+)", text)
        if price: return f"£{price[1]} for every hour after six."
        return unknown if strict else "£10 an hour, like everywhere."
    return unknown if strict else "Yes, most lakes allow dogs."`,
    py: (inp, acts) => `RULES = ${JSON.stringify(rules(inp))}
ASKS = ${JSON.stringify(asks(inp))}
S = {"size": 1, "by": 0, "strict": False}
RESULT, G = [], ["boat", "swim", "late", "dog"]
def ask(g, hits=None):
    chunks = chunk(RULES, S["size"])
    if hits is None: hits = retrieve(ASKS[g], chunks, [[words], [topics], [words, topics]][S["by"]], ${inp.k})
    RESULT.append([g, [i + 1 for i in hits], answer(ASKS[g], chunks, hits, S["strict"])])
    return hits
def right(g, said): return {"boat": f"boat ${inp.boat} is for" in said, "swim": "flags" in said, "late": "after six" in said, "dog": "know" in said}[g]
auto = {}
for g in G: auto[g] = (ask(g), RESULT[-1][2])
now = "late" if right("swim", auto["swim"][1]) else "swim"
hits = auto[now][0]
for a in ${JSON.stringify(acts || [])}:
    if a[1] == ":": now = a[2:]; hits = ask(now); auto[now] = (hits, RESULT[-1][2])
    elif a[0] == "c" and a[1:].isdigit():
        c = int(a[1:]) - 1
        hits = [h for h in hits if h != c] if c in hits else hits + [c]
        ask(now, hits)
    else:
        if a == "cut": S["size"] = 3 - S["size"]
        if a == "by": S["by"] = (S["by"] + 1) % 3
        if a == "strict": S["strict"] = not S["strict"]
        old, auto = auto, {}
        for g in G: auto[g] = (ask(g), RESULT[-1][2])
        worse = [g for g in G if right(g, old[g][1]) and not right(g, auto[g][1])]
        better = [g for g in G if right(g, auto[g][1]) and not right(g, old[g][1])]
        half = ["swim"] if a == "strict" and auto["swim"][1] == "Yes, you may." else []
        now = (worse + better + half + [now])[0]
        hits = auto[now][0]`,
    out: R => R.steps[R.steps.length - 1].s.out,
  });
})();
// ==== llm.vectordb ====
// A quick search walks from one thing to the ones most like it, and stops when none of them is better: that can be the wrong place, and nothing shows it. Move the thing you look for, and see what helps.
(() => {
  // 40 feathers: length in mm, and how dark (0 to 240)
  const F = [[16, 26], [77, 92], [311, 105], [240, 208], [189, 167], [221, 128], [48, 169], [316, 24], [276, 180], [203, 70], [143, 178], [115, 52], [248, 12], [22, 92], [41, 127], [307, 146], [116, 218], [64, 21], [257, 128], [86, 137], [68, 203], [333, 161], [244, 68], [103, 184], [113, 106], [117, 157], [185, 201], [33, 192], [34, 226], [148, 79], [278, 52], [322, 206], [226, 29], [52, 79], [308, 66], [295, 221], [168, 13], [214, 183], [96, 22], [167, 108]];
  const TOPS = [1, 9, 17, 25, 33], IDS = F.map((_, i) => i + 1), TESTS = [], NUM = ["no", "one", "two", "three", "four", "five"], co = t => `<code>${t}</code>`, and = L => L.length < 2 ? L.join("") : `${L.slice(0, -1).join(", ")} and ${L[L.length - 1]}`;
  for (let y = 20; y < 240; y += 30) for (let x = 20; x < 360; x += 30) TESTS.push([x, y]);

  // ---------- the program on the screen, in JavaScript ----------
  const far = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2, nearest = (q, pool) => [...pool].sort((i, j) => far(q, F[i - 1]) - far(q, F[j - 1]));
  const made = {}, build = m => made[m] || (made[m] = Object.fromEntries(IDS.map(i => [i, nearest(F[i - 1], IDS).slice(1, m + 1)])));
  // log[k]: what is known after k notes. from: whose note named this one first
  function search(q, links, starts, ef) {
    const seen = [...starts], read = [], from = {}, log = []; let best = nearest(q, starts).slice(0, ef);
    for (;;) {
      log.push({ seen: [...seen], read: [...read], best: [...best], from: { ...from } });
      const here = best.find(i => !read.includes(i)); if (here === undefined) return log;
      read.push(here); const fresh = links[here].filter(i => !seen.includes(i)); for (const i of fresh) { seen.push(i); from[i] = here; }
      best = nearest(q, [...best, ...fresh]).slice(0, ef);
    }
  }
  const last = L => L[L.length - 1], truth = q => nearest(q, IDS)[0], walk = (s, m) => search(s.q, build(m), s.board ? TOPS : [1], s.ef);
  function measure(s, m) { let ok = 0, n = 0; const miss = []; for (const q of TESTS) { const w = last(search(q, build(m), s.board ? TOPS : [1], s.ef)); if (w.best[0] === truth(q)) ok++; else miss.push(q); n += w.seen.length; } return { ok, n, miss }; }
  const right = s => s.W.best[0] === truth(s.q), island = (i, m) => !IDS.some(j => build(m)[j].includes(i));   // island: no note names this one

  // ---------- the code, each line with a name ----------
  const PROG = [
    ["def nearest(q, pool):  # exact: compares q with all of them"], ["    return sorted(pool, key=distance_to(q))", "near"], [""],
    ["def build(m):  # links each item to the m nearest ones"], ["    return {i: nearest(ITEMS[i], ITEMS)[1:m + 1]", "build"], ["            for i in ITEMS}"], [""],
    ["def search(q, links, starts, ef):"], ["    seen, read = set(starts), set()", "init"], ["    best = nearest(q, starts)[:ef]", "first"], ["    while True:"], ["        todo = [i for i in best if i not in read]", "todo"], ["        if not todo:", "if"], ["            return best[0], len(seen)", "ret"],
    ["        here = todo[0]", "here"], ["        read.add(here)", "read"], ["        new = [i for i in links[here] if i not in seen]", "new"], ["        seen.update(new)", "upd"], ["        best = nearest(q, best + new)[:ef]", "best"], [""],
    ["def measure(links, starts, ef):"], ["    right = compared = 0", "zero"], ["    for q in TESTS:", "for"], ["        found, looked = search(q, links, starts, ef)", "call"], ["        right += found == nearest(q, ITEMS)[0]", "right"], ["        compared += looked", "cost"], ["    return right / len(TESTS), compared / len(TESTS)", "avg"]];
  const at = (...ks) => ks.map(k => PROG.findIndex(l => l[1] === k) + 1), ROUND = ["todo", "if", "here", "read", "new", "upd", "best"], WALK = at("init", "first", ...ROUND, "ret");

  // ---------- the sentences: [everyday, code] ----------
  const notNamed = (s, m) => { const t = truth(s.q); return island(t, m) ? [`no note in any drawer names it, so she can never get there`, `no link in the whole graph leads to it, so the walk can never get there`] : [`none of the notes she read names it`, `none of the links that were followed leads to it`]; };
  // where the walk ends, and if that's right. from: how the sentence begins
  const ends = (s, m, from) => { const x = s.W.best[0], T = truth(s.q), no = notNamed(s, m), stays = s.W.from[x] === undefined, w = from ? from(stays, x)
      : s.board ? stays ? [`Of the five at the door, ${x} is the best: Zara stays there`, `Of the five starts, ${x} is the nearest: the search stays there`] : [`From the five at the door, Zara gets to ${x}`, `From the five starts, the search gets to ${x}`]
      : stays ? [`Zara stays at drawer ${x}`, `The search stays at item ${x}`] : [`From drawer 1, Zara gets to ${x}`, `From item 1, the search gets to ${x}`];
    return x === T ? [`${w[0]}, and that's the right one.`, `${w[1]}, and that's the nearest of all 40.`] : [`${w[0]}. But ${T} is more like yours, and ${no[0]}.`, `${w[1]}. But ${T} is nearer, and ${no[1]}.`]; };
  const cost = (n, was) => n === was ? [`She looked at ${n} feathers, as many as before.`, `It compared ${n} items, as many as before.`] : [`She looked at ${n} feathers instead of ${was}.`, `It compared ${n} items instead of ${was}.`];
  const add2 = (add, lines, s, ...parts) => add(lines, s, parts.map(p => p[0]).join(" "), parts.map(p => p[1]).join(" "));
  const note = (s, L) => { const w = last(L); s.out.push([w.best[0], w.seen.length, truth(s.q)]); };

  PLAY({
    id: "llm.vectordb",
    name: { e: "Which bird lost this feather?", c: "HNSW: a quick walk that can miss the nearest one" },
    story: ({ m }) => ({ e: `You found a feather. Each of Zara's 40 closed drawers has one bird's feather, and a note that names the ${NUM[m]} most like it.`, c: `40 stored vectors, each linked to its ${NUM[m]} nearest ones. A search walks along these links to find the one nearest to a query.` }),
    task: { e: "See how Zara can end at the wrong bird. Then help her, without opening all the drawers.", c: "See how the search can miss the nearest item. Then tune it, without comparing with all of them." },
    press: { e: "Press the map to lay your feather there: long ones are on the right, dark ones at the top.", c: "Press the map to move the query there: q[0] grows to the right, q[1] to the top." },
    watch: { e: "Where Zara stops, and whether a better feather lies in a drawer that she never opened.", c: "Where the search stops, and whether a nearer item was never compared." },
    got: { e: "Zara goes from note to note and stops when nothing named there is more like yours. That's quick, but it's no proof: a better feather can lie in a drawer that no note on her way names.", c: "The search follows links and stops when none of them leads nearer. That's fast, but it's no proof: the nearest item can be one that no link on the way leads to. So measure recall." },
    quiz: { q: { e: "A shop looks for the thing most like yours among a million, but compares only 500. What does it give up?", c: "An index looks for the nearest of a million vectors, but compares only 500. What do you give up?" },
      opts: [{ e: "Nothing: the best one is always among the 500", c: "Nothing: the nearest one is always among the 500" }, { e: "Now and then it misses the best one, and nobody notices", c: "Now and then it misses the nearest one, and nothing shows it" }, { e: "Every answer is a little wrong, not only some of them", c: "Every answer is a little wrong, not only some of them" }], a: 1,
      why: { e: "It only knows the things it looked at. To find out how often it's wrong, look at all of them for a few questions, and compare.", c: "It only knows what it has compared. To find out how often it's wrong, run some queries against an exact search as well: that's recall." } },
    start: { x: 180, y: 60, m: 3 }, keep: true,
    inputs: [
      { k: "x", n: { e: "How long your feather is", c: "q[0]: length in mm" }, t: "range", min: 10, max: 350, step: 10, fmt: (v, c) => c ? String(v) : v / 10 + " cm" },
      { k: "y", n: { e: "How dark it is", c: "q[1]: how dark, up to 240" }, t: "range", min: 10, max: 230, step: 10, fmt: (v, c) => c ? String(v) : Math.round(v / 2.4) + "%" },
      { k: "m", n: { e: "Drawers named on each note", c: "m: links of each item" }, t: "pick", num: true, opts: [[3, "3"], [4, "4"], [5, "5"]] },
    ],
    tries: [
      { n: { e: "A feather like the one in drawer 1", c: "A query near the start" }, inp: { x: 60, y: 40, m: 3 } },
      { n: { e: "A feather that no note leads to", c: "An item that no link leads to" }, inp: { x: 150, y: 30, m: 3 } },
      { n: { e: "Longer notes: 5 drawers on each", c: "More links: m = 5" }, inp: { x: 180, y: 60, m: 5 } },
    ],
    random: r => ({ x: 10 + 10 * Math.floor(r() * 35), y: 10 + 10 * Math.floor(r() * 23), m: r() < .6 ? 3 : r() < .5 ? 4 : 5 }),
    hint: { e: "What gets her out of a dead end: a second drawer that's still open, a better place to start, or more names on each note? Test 96 other feathers after every change.", c: "What helps at a dead end: a second candidate, a better start, or more links? Measure after every change." },
    code: PROG.map(l => l[0]).join("\n"),
    run({ x, y, m }, add) {
      const s = { q: [x, y], ef: 1, board: false, ph: "map", W: null, miss: null, tests: [], out: [] }, L = walk(s, m), links = build(m), W = last(L), X = W.best[0], T = truth(s.q), n = W.seen.length, ok = X === T, no = notNamed(s, m);
      s.W = { seen: [], read: [], best: [], from: {} };
      add(at("build"), s, "The big feather is yours, and every dot is one in a closed drawer. Close together means alike. Only you see this map: Zara has to open drawers.", `${co("q")} is your query, and every dot is a stored item. Close together means alike. The search can't see this map: it has to compute each distance.`);
      s.W = L[0]; s.ph = "note"; s.named = links[1];
      add(at("init", "first", "todo", "here"), s, `Zara always starts at drawer 1, by the door. The note in there doesn't know your feather: it names the ${NUM[m]} that look most like number 1.`, `The search always starts at item 1. ${co("links[1]")} doesn't know ${co("q")}: it names the ${NUM[m]} items that are nearest to item 1.`);
      s.named = null; s.ph = "walk";
      for (let k = 1; k < L.length; k++) {
        const w = L[k], b = w.best[0], h = w.read[k - 1]; if (b === L[k - 1].best[0]) break;
        s.W = w; const c = w.seen.length;
        add(k === 1 ? at("read", "new", "upd", "best") : at(...ROUND), s, ...k === 1 ? [`She opens those ${NUM[m]} and compares. The feather in drawer ${b} is the most like yours, so she closes the others and reads the note in there.`, `The new ones are compared with ${co("q")}. Item ${b} is the nearest, so it stays in ${co("best")}, and its links come next.`]
          : k === 2 ? [`The note in ${h} leads her to ${b}, and that one is even more like yours. So far, every note has brought her closer to your feather.`, `${co(`links[${h}]`)} leads to ${b}, and that one is nearer again. So far, every round has come closer to ${co("q")}.`]
          : k === 3 ? [`On to ${b}: better again. So far she has looked at only ${c} of the 40 feathers, and that's why this is so quick.`, `On to ${b}: nearer again. So far only ${c} of the 40 items were compared, and that's why this is so fast.`]
          : k === 4 ? [`The note in ${h} names ${b}, and that's better again. Only the best drawer stays open, so she never goes on from a worse one.`, `${co(`links[${h}]`)} leads to ${b}, which is nearer again. ${co("best")} has room for one item only, so the search never goes on from one further away.`]
          : [`The note in ${h} names ${b}, and that's better again.`, `${co(`links[${h}]`)} leads to ${b}, which is nearer again.`]);
      }
      s.W = W; s.ph = "stop"; const names = links[X];
      add(at(...(L.length === 2 && X === 1 ? ["read", "new", "upd", "best"] : ROUND), "todo", "if", "ret"), s, `So Zara stops: "It's bird number ${X}!" She looked at only ${n} of the 40 feathers, and everything seems fine.`, `${co("todo")} is empty, so the search returns ${X}. It compared only ${n} of the 40 items, and everything seems fine.`,
        { q: { e: `The note in drawer ${X} names ${and(names)}. None of them is more like your feather. What does that prove?`, c: `links[${X}] is [${names.join(", ")}]. None of these items is nearer to q. What does that prove?` },
          opts: [{ e: `Feather ${X} is the best of all 40`, c: `Item ${X} is the nearest of all 40` }, { e: `Only that these ${NUM[m]} aren't better`, c: `Only that these ${NUM[m]} aren't nearer` }, { e: "The right feather isn't in any drawer", c: "The nearest item isn't stored at all" }], a: 1,
          why: { e: `She has looked at ${n} of 40 feathers. The notes don't know yours: a better one can lie in a drawer that none of them names.`, c: `Only ${n} of 40 items were compared. The links don't know q: a nearer item can be one that none of them leads to.` } });
      s.ph = "end";
      add(at("near"), s, ok ? `It's the right bird: none of the 40 feathers is more like yours. And she had to look at only ${n} of them.` : `It's the wrong bird. The feather in drawer ${T} is more like yours, but ${no[0]}.`, ok ? `It's the right one: none of the 40 items is nearer. And only ${n} of them had to be compared.` : `It's the wrong one. Item ${T} is nearer, but ${no[1]}.`,
        { q: { e: `Zara is sure: it's bird number ${X}. How can you find out if that's true?`, c: `The search returns ${X}. How can you find out if that's really the nearest item?` },
          opts: [{ e: "Let her go again from drawer 1", c: "Run the same search again" }, { e: "See how alike the two feathers are", c: "See how small the distance is" }, { e: "Open all 40 drawers once", c: "Compare q with all 40 items once" }], a: 2,
          why: { e: "The same notes lead to the same end, and \"quite alike\" doesn't tell you if something better exists. Only a look at all of them does.", c: "The same links lead to the same end, and a small distance doesn't tell you if a smaller one exists. Only an exact search does." } });
      note(s, L);
      add(null, s, ok ? "This time the quick way was enough. Press the map to lay your feather somewhere else, and see if it always is." : island(T, m) ? `Zara can't notice that, because she never saw number ${T}. No button helps here: the notes are too short to name it. Press the map to lay your feather somewhere else.` : `Zara can't notice that, because she never saw number ${T}. Help her with a button, or press the map to lay your feather somewhere else.`, ok ? `This time the quick walk was enough. Press the map to move ${co("q")}, and see if it always is.` : island(T, m) ? `Nothing shows the mistake, because item ${T} was never compared. No button helps here: with only ${m} links per item, none leads to it. Press the map to move ${co("q")}.` : `Nothing shows the mistake, because item ${T} was never compared. Tune the search with a button, or press the map to move ${co("q")}.`);
      return s.out;
    },
    acts: s => [
      { k: "ef", n: { e: `Keep ${s.ef % 4 + 1} open`, c: `ef = ${s.ef % 4 + 1}` }, ic: "box" },
      { k: "start", n: s.board ? { e: "Start with 1", c: "starts = [1]" } : { e: "Start with 5", c: "starts = TOPS" }, ic: "flag" },
      { k: "test", n: { e: "Test 96 others", c: "Measure recall" }, ic: "target", off: !!s.miss },
    ],
    act(s, key, add, { m }) {
      if (key === "test") {
        const r = measure(s, m), was = last(s.tests), bad = 96 - r.ok, a = (r.n / 96).toFixed(1), pc = Math.round(100 * r.ok / 96), one = bad === 1 ? "The x is" : "Each x is"; s.miss = r.miss; s.ph = "test"; s.tests.push({ board: s.board, m, ef: s.ef, ok: r.ok, n: r.n }); s.out.push([r.ok / 96, r.n / 96]);
        add2(add, at("zero", "for", "call", "right", "cost", "avg"), s, ...!bad ? [[`All 96 are right, and she looked at only ${a} feathers on average. That's a good sign, but no proof: one between these 96 can still go wrong.`, `All 96 are right, so recall is 100%, with only ${a} comparisons on average. That's a good sign, but no proof: a query between these 96 can still go wrong.`]]
          : was ? [[`${one} a test feather that she gets wrong: ${bad} of 96 now, ${96 - was.ok} last time.`, `${one} a test query with a wrong answer. Recall is ${r.ok} of 96 now (${pc}%), ${was.ok} last time.`], [`On average she looks at ${a} feathers now, ${(was.n / 96).toFixed(1)} last time.`, `The search makes ${a} comparisons on average now, ${(was.n / 96).toFixed(1)} last time.`]]
          : [[`${one} a test feather that she gets wrong: ${bad} of 96. We only know that because somebody looked at all 40 for each of them. Zara looked at ${a} on average.`, `${one} a test query with a wrong answer: recall is ${r.ok} of 96, so ${pc}%. We only know that from an exact search. The walk makes ${a} comparisons on average, not 40.`]]);
        return;
      }
      const old = s.W, wasRight = right(s), n0 = old.seen.length; s.ph = "end";
      if (key[0] === "q") { s.q = key.slice(2).split(":").map(Number); const L = walk(s, m); s.W = last(L); note(s, L); const n = s.W.seen.length; add2(add, WALK, s, ends(s, m), [`She looked at ${n} of 40 feathers.`, `It compared ${n} of 40 items.`]); return; }
      s.miss = null;
      if (key === "start") {
        s.board = !s.board; const L = walk(s, m); note(s, L); s.W = L[0]; s.ph = "walk"; const b = s.W.best[0];
        if (s.board) add(at("init", "first"), s, `Five of the feathers hang at the door now, each from another part of the map. Zara compares those first, and goes on from the one most like yours: ${b}.`, `The search compares five items first, each from another part of the map, and goes on from the nearest one: ${b}. In HNSW, that's the job of the upper layers.`);
        s.W = last(L); s.ph = "end"; add2(add, s.board ? at(...ROUND, "ret") : WALK, s, ends(s, m, s.board ? null : (stays, x) => [stays ? "The five at the door are gone, and Zara stays at drawer 1" : `The five at the door are gone, so Zara goes from drawer 1 to ${x}`, stays ? `${co("starts")} is only item 1 again, and the search stays there` : `${co("starts")} is only item 1 again, and the search goes from there to ${x}`]), cost(s.W.seen.length, n0)); return;
      }
      s.ef = s.ef % 4 + 1; const L = walk(s, m), up = s.ef > 1, more = L.length - 1 > old.read.length; note(s, L);
      if (up) { s.W = L[old.read.length]; s.ph = "walk"; add(at("first", ...ROUND), s, `Zara keeps the ${NUM[s.ef]} best drawers open now. When the note in the best one leads nowhere, she reads the ${s.ef === 2 ? "note in the other one" : "notes in the others"} as well.`, `${co("ef")} is ${s.ef} now, so ${co("best")} keeps the ${NUM[s.ef]} nearest items. When the links of the nearest one lead nowhere, the links of the ${s.ef === 2 ? "other one" : "others"} are followed as well.`); }
      s.W = last(L); s.ph = "end"; const n = s.W.seen.length, now = right(s), c = cost(n, n0);
      if (!up) add2(add, WALK, s, ends(s, m, (stays, x) => [`Zara keeps only the best drawer open again, and ${stays ? "stays at" : "gets to"} ${x}`, `${co("ef")} is 1 again, so ${co("best")} keeps only one item, and the search ${stays ? "stays at" : "gets to"} ${x}`]), c);
      else if (now && !wasRight) add(at(...ROUND, "ret"), s, `That's how she gets to drawer ${s.W.best[0]}, the right one. It has a price: she looked at ${n} feathers instead of ${n0}.`, `That's how the search gets to item ${s.W.best[0]}, the nearest one. It has a price: ${n} comparisons instead of ${n0}.`);
      else if (now) add2(add, at(...ROUND, "ret"), s, ["Here it changes nothing: she had the right one before.", "Here it changes nothing: the search had the nearest one before."], c);
      else add2(add, at(...ROUND, "ret"), s, ends(s, m), c);
    },
    tap(k, s, inp, xy) { if (!xy) return null; const near = (s.miss || []).find(p => far(p, xy) <= 225), snap = (v, hi) => Math.max(10, Math.min(hi, Math.round(v / 10) * 10)), [x, y] = near || [snap(xy[0], 350), snap(xy[1], 230)]; return { act: `q:${x}:${y}` }; },
    draw(s, { inp: { m }, code: C }) {
      const { W, q, ph } = s, S = [], P = i => F[i - 1], test = ph === "test", X = W.best[0], T = truth(q), fin = ph === "end", cross = (x, y, r) => [[x - r, y - r], [x + r, y + r], [x, y], [x - r, y + r], [x + r, y - r]], up = {}; for (let i = X; i !== undefined; i = W.from[i]) up[i] = 1;   // up: the way from the start to the answer
      if (!test) for (const i of W.seen) if (W.from[i]) S.push({ s: "line", k: "l" + i, a: P(W.from[i]), b: P(i), cls: up[i] ? "on" : "seen" });
      if (ph === "note") for (const i of s.named) S.push({ s: "line", k: "l" + i, a: P(1), b: P(i), cls: "wait" });
      const isOpen = i => !test && (W.seen.includes(i) || s.named && s.named.includes(i) || fin && i === T);
      for (const i of IDS) if (!isOpen(i)) S.push({ s: "dot", k: "d" + i, x: P(i)[0], y: P(i)[1], r: +(3 + P(i)[0] / 120).toFixed(1), fill: `hsl(30 12% ${Math.round(95 - P(i)[1] / 3.4)}%)` });
      const [a, b] = q, look = W.seen.length; S.push({ s: "poly", k: "mine", pts: [[-9, -11], [-11, -4], [-8, 4], [-1, 11], [8, 15], [13, 15], [13, 9], [9, 1], [2, -6], [-5, -10]].map(p => [a + p[0], b + p[1]]), fill: "#ffb938", line: "#8a5a00" }, { s: "line", k: "quill", a: [a - 15, b - 16], b: [a + 8, b + 10], line: "#8a5a00" });
      for (const i of IDS) if (isOpen(i)) S.push({ s: "circle", k: "d" + i, x: P(i)[0], y: P(i)[1], r: 10.5, cls: fin && i === T ? "ok" : fin && i === X ? "bad" : W.best.includes(i) ? "on" : s.named && s.named.includes(i) ? "wait" : "seen" }, { s: "text", k: "t" + i, x: P(i)[0], y: P(i)[1], v: i });
      if (s.miss) for (const [x, y] of s.miss) S.push({ s: "poly", k: `m${x}-${y}`, open: true, pts: cross(x, y, 4.5), cls: "bad" });
      if (fin) { const [a, b] = P(T); S.push({ s: "poly", k: "tick", open: true, pts: [[a + 9, b + 12], [a + 13, b + 8], [a + 20, b + 18]], cls: "ok" }); if (X !== T) S.push({ s: "poly", k: "no", open: true, pts: cross(P(X)[0] + 14, P(X)[1] + 13, 4.5), cls: "bad" }); }
      return [
        { t: "scene", k: "map", x: [0, 360], y: [0, 240], h: 245, mw: 620, tap: true, can: C ? "Press anywhere to move q there" : "Press anywhere to lay your feather there", cap: C ? "To the right: q[0]. To the top: q[1]" : "To the right: longer. To the top: darker", alt: C ? `Map of 40 items. The query is at ${q.join(", ")}. Compared: ${W.seen.join(", ") || "none"}` : `Map of 40 feathers. Yours is ${a / 10} cm long. Drawers she has opened: ${W.seen.join(", ") || "none"}`, shapes: S },
        { t: "vars", k: "set", more: true, cap: C ? "Settings" : "How Zara works now", items: C ? [["m", m], ["starts", s.board ? `[${TOPS.join(", ")}]` : "[1]"], ["ef", s.ef], ["best", `[${W.best.join(", ")}]`], ["len(seen)", look]] : [["Drawers on each note", m], ["Starts with", s.board ? "5 at the door" : "drawer 1"], ["Kept open", s.ef], ["Looked at", `${look} of 40`]] },
        s.tests.length > 0 && { t: "table", k: "tests", more: true, cap: C ? "Measured against an exact search" : "What Zara has tried so far", cols: C ? ["start", "m", "ef", "recall", "looked"] : ["Starts with", "On a note", "Open", "Right", "Looked at"], rows: s.tests.map((t, i) => ({ k: i, cells: [t.board ? 5 : 1, t.m, t.ef, C ? Math.round(100 * t.ok / 96) + "%" : `${t.ok} of 96`, (t.n / 96).toFixed(1)], cls: i === s.tests.length - 1 ? "on" : "" })) },
      ];
    },
    goals: [
      { n: { e: "Zara gets at least 90 of 96 test feathers right", c: "At least 90 of 96 test queries find the nearest item" }, ok: x => x.s.tests.some(t => t.ok >= 90), by: { acts: ["start", "ef", "ef", "ef", "test"] } },
      { n: { e: "Find a feather that she gets wrong with 4 drawers open", c: "Find a query that goes wrong although ef is 4" }, ok: x => x.s.ef === 4 && !right(x.s), by: { acts: ["ef", "ef", "ef", "q:170:20"] } },
      { n: { e: "All 96 test feathers right, with 14 looks or fewer on average", c: "All 96 test queries right, with 14 comparisons or fewer on average" }, ok: x => x.s.tests.some(t => t.ok === 96 && t.n <= 14 * 96), by: { inp: { x: 180, y: 60, m: 5 }, acts: ["start", "ef", "test"] } },
    ],
    think: ["\"Nothing better close by\" isn't \"nothing better\". It only speaks about the places where you looked.", "Want to know what a quick search misses? Take some real questions, <b>answer them the slow and complete way too</b>, and count the differences.", "Keep a second-best way open. It costs a little more each time, but it can get you out of a dead end.", "Two numbers belong together: how often the answer is right, and how much work it takes. One without the other says little."],
    life: ["You ask in your street for the best pizza, and everybody names the same three places. A better one is two streets further, and nobody mentions it.", "\"If you like this song, try these.\" You follow the tips for hours and never leave the same corner of music.", "In a maze, you come to a dead end. It's good if you remember a turning where another way was still open."],
    map: [["A feather: how long and how dark", "A vector: two numbers here, hundreds or more in real life"], ["Your feather", "The query <code>q</code>"], ["Looking at a feather and comparing", "Computing one distance, with <code>distance_to(q)</code>"], ["The note with the most similar ones", "The links of an item in the graph: <code>links[i]</code>, with <code>m</code> of them"], ["The drawers that stay open", "<code>best</code>, at most <code>ef</code> items (often called <code>efSearch</code>)"], ["Five feathers at the door", "The upper layers of HNSW: a few items to find a good start, <code>TOPS</code>"], ["Looking at all 40", "Exact search, also called flat search: <code>nearest(q, ITEMS)</code>"], ["How many of the 96 she gets right", "Recall: here only for the single nearest item, so recall@1"]],
    limit: "With 40 drawers, Zara could open them all. With 200 million vectors that takes far too long, and that's where the walk pays off. Real vectors have hundreds of numbers, so nobody can draw such a map. A real HNSW index also misses much less than Zara: it has more links per item, writes them in both directions, and picks them so that they don't all point to the same side. The feathers are invented.",
    pre: `ITEMS = dict(enumerate(${JSON.stringify(F)}, 1))
TOPS = ${JSON.stringify(TOPS)}
TESTS = [(x, y) for y in range(20, 240, 30) for x in range(20, 360, 30)]
def distance_to(q):   # squared: the order stays the same
    return lambda i: (q[0] - ITEMS[i][0]) ** 2 + (q[1] - ITEMS[i][1]) ** 2`,
    py: ({ x, y, m }, acts) => `links, q, starts, ef, RESULT = build(${m}), (${x}, ${y}), [1], 1, []
def go(): RESULT.append([*search(q, links, starts, ef), nearest(q, ITEMS)[0]])
go()
for a in ${JSON.stringify(acts || [])}:
    if a == "test": RESULT.append(list(measure(links, starts, ef))); continue
    if a[0] == "q": q = tuple(map(int, a[2:].split(":")))
    elif a == "ef": ef = ef % 4 + 1
    else: starts = TOPS if starts == [1] else [1]
    go()`,
    out: R => R.steps[R.steps.length - 1].s.out,
  });
})();
// ==== llm.agents ====
{
// Ruben (the model) only writes what to do with trousers that he can't see, Vera (the program) does it, and because her reports say so little, they go round in circles until her limit ends it.
(() => {
  const co = t => `<code>${t}</code>`, other = l => l === "left" ? "right" : "left", LEGS = ["left", "right"], CUT = 10;
  const SAME = "Both legs are the same length.", DIFF = "The legs aren't the same length.", NO = "No, don't cut.", BYE = "Good, then you're done.", told = (l, n) => `The ${l} leg is ${n} cm longer.`;

  // ---------- the program on the screen, in JavaScript ----------
  const gap = s => s.legs.left - s.folds.left - s.legs.right + s.folds.right, longer = s => gap(s) > 0 ? "left" : "right", by = s => Math.abs(gap(s));
  const look = (s, details) => !gap(s) ? SAME : details ? told(longer(s), by(s)) : DIFF;
  function model(H) {   // a stand-in for the model: it sees nothing but the chat
    const said = H.filter(h => h.t).map(h => h.t), calls = H.filter(h => h.tool), no = said.includes(NO), info = said.filter(t => t !== NO).pop().match(/^The (\w+) leg is (\d+) cm/), k = calls.filter(c => c.tool === "fold").length;
    if (said[said.length - 1] === SAME) return { answer: BYE };
    if (info) return { tool: no ? "fold" : "cut", leg: info[1], cm: +info[2], sure: true };
    if (no) return { tool: "fold", leg: LEGS[k % 2], cm: 2 * (k >> 1) + 2 };
    return { tool: "cut", leg: LEGS[calls.length % 2], cm: CUT };
  }
  const start = (s, inp, risky) => { Object.assign(s, { legs: { left: inp.left, right: inp.right }, folds: { left: 0, right: 0 }, bits: { left: [], right: [] }, H: [{ t: look({ legs: inp, folds: { left: 0, right: 0 } }, inp.details) }], n: 0, next: null, bye: false, lucky: false, end: "", risky }); };
  const ask = s => { s.n++; const c = model(s.H); if (c.answer) { s.bye = true; s.end = "done"; } else s.next = c; };                       // Ruben writes
  const back = (s, h, inp) => { s.H.push(s.next, h); s.next = null; if (s.n === inp.limit) s.end = "stopped"; };                             // Vera writes back
  function carryOut(s, inp) { const c = s.next; if (c.tool === "cut") { s.legs[c.leg] -= c.cm; s.bits[c.leg].push(c.cm); } else s.folds = { left: 0, right: 0, [c.leg]: c.cm }; s.lucky = c.tool === "cut" && !c.sure && !gap(s); back(s, { t: look(s, inp.details) }, inp); return c; }
  const cuts = s => s.bits.left.length + s.bits.right.length, lost = (s, inp) => Math.min(inp.left, inp.right) - s.legs.left, lucky = inp => !inp.details && inp.left === inp.right + CUT, circles = inp => !inp.details && !lucky(inp);
  const snap = s => [s.end === "done" ? BYE : s.end || "waiting", s.legs.left, s.legs.right, s.folds.left, s.folds.right, ...s.H.map(h => h.t || `${h.tool} ${h.leg} ${h.cm}`)], note = s => { s.out = [...s.old, snap(s)]; };
  const order = (c, C) => C ? `${c.tool}(leg="${c.leg}", cm=${c.cm})` : c.tool === "cut" ? `Cut ${c.cm} cm off the ${c.leg} leg.` : `Fold the ${c.leg} leg up by ${c.cm} cm.`;

  // ---------- the code, each line with a name ----------
  const PROG = [
    ["def cut(leg, cm):   # can't be undone"], ["    legs[leg] -= cm", "cut"], [""],
    ["def fold(leg, cm):  # can be undone"], ['    folds.update({"left": 0, "right": 0, leg: cm})', "fold"], [""],
    ['TOOLS = {"cut": cut, "fold": fold}'], [""],
    ["def look(details):"], ["    left, right = [legs[k] - folds[k] for k in legs]", "look"], ["    if left == right:", "same"], ['        return "Both legs are the same length."', "r1"], ["    if not details:", "ifd"], ['        return "The legs aren\'t the same length."', "r2"], ['    side = "left" if left > right else "right"', "side"], ['    return f"The {side} leg is {abs(left - right)} cm longer."', "r3"], [""],
    ["def run_agent(history, details, risky, max_steps):"], ["    history.append(look(details))", "first"], ["    for step in range(max_steps):", "for"], ["        call = ask_model(history, TOOLS)  # it only writes", "ask"], ['        if "answer" in call:', "ifa"], ['            return call["answer"]', "answer"], ['        tool, args = call["tool"], call["args"]', "args"], ['        result = human_says(call) if tool in risky else "yes"', "human"], ['        if result == "yes":', "ify"], ["            TOOLS[tool](**args)  # now it really happens", "do"], ["            result = look(details)", "again"], ["        history += [call, result]", "log"], ['    return "stopped"', "stop"]];
  const at = (...ks) => ks.map(k => PROG.findIndex(l => l[1] === k) + 1), LOOK = (s, inp) => !gap(s) ? ["look", "same", "r1"] : inp.details ? ["look", "ifd", "side", "r3"] : ["look", "ifd", "r2"];
  const DID = (s, inp, tool) => at("do", tool, "again", ...LOOK(s, inp), "log", ...(s.end === "done" ? ["ask", "answer"] : s.end ? ["stop"] : []));

  // ---------- the learner answers for Vera: yes, no, or which leg it is ----------
  function decide(s, key, add, inp) {
    const c = s.next, L = inp.limit, last = [`That was message ${L} of ${L}, so Vera stops.`, `That was step ${L} of ${L}, so the loop ends.`], say = (lines, e, k) => { note(s); add(lines, s, e, k || e); }, rest = () => gap(s) ? `One leg is still ${by(s)} cm longer` : "Both legs are the same length";
    if (key === "yes") {
      carryOut(s, inp); if (!s.end) ask(s); const D = [...at("human"), ...DID(s, inp, "cut"), ...(s.end ? [] : at("ask"))], x = lost(s, inp), k = cuts(s), w = longer(s), n = by(s);
      if (!gap(s)) { const late = s.end === "stopped" ? [` And just in time: it was the last of ${L} messages.`, ` And just in time: it was the last of ${L} steps.`] : ["", ""], cost = x ? ` But the ${k > 2 ? "guesses before that have" : "guess before that has"} cost ${x} cm.` : "";
        return c.sure ? say(D, `Both legs are the same length. This time, your "yes" had a good reason: Ruben knew which leg, and how much.${cost || late[0]}`, `Both legs are the same length. This time, your "yes" had a good reason: the model knew which leg, and how much.${cost || late[1]}`)
          : say(D, `Both legs are the same length. You said "yes" to a guess, and you were lucky: with other trousers, the same answer does damage.${late[0]}`, `Both legs are the same length. You approved a guess, and you were lucky: with other trousers, the same answer does damage.${late[1]}`); }
      if (s.end) return say(D, `${last[0]} ${rest()}. She asked you every time, but a "yes" without looking protects nothing.`, `${last[1]} ${rest()}. It asked you every time, but a "yes" without looking protects nothing.`);
      return k % 2 ? say(D, `Now the ${w} leg is ${n} cm longer. Vera doesn't write that, so Ruben guesses again. Look at the trousers before you say yes.`, `Now the ${w} leg is ${n} cm longer. ${co("look")} doesn't write that, so the model guesses again. Look at ${co("legs")} before you approve.`)
        : say(D, `Now both legs are ${CUT * k / 2} cm shorter, and the ${w} leg is still ${n} cm longer. Ruben doesn't know which one it is. Who could tell him?`, `Now both legs are ${CUT * k / 2} cm shorter, and the ${w} leg is still ${n} cm longer. The model doesn't know which one it is. Who could tell it?`);
    }
    if (key === "tell") {
      const knew = c.sure; back(s, { t: look(s, true), you: true }, inp); if (!s.end) ask(s); const D = at("human", "log", ...(s.end ? ["stop"] : ["ask"]));
      return s.end ? say(D, `${last[0]} Now Ruben knows what to do, but he can't write any more.`, `${last[1]} Now the model has all it needs, but it isn't asked again.`)
        : knew ? say(D, `Ruben knows that already, so he writes the same message again. It's a good one now: say yes, or say no if you don't want to cut at all.`, `The model knows that already, so it returns the same call again. It's a good one now: approve it, or decline it if you don't want to cut at all.`)
        : say(D, `Vera doesn't cut, but writes what she sees: the ${longer(s)} leg is ${by(s)} cm longer. Now Ruben doesn't have to guess any more. What do you say this time?`, `Nothing is cut, and your text is the result: the ${longer(s)} leg is ${by(s)} cm longer. Now the model doesn't have to guess any more. What do you say this time?`);
    }
    // no: Ruben looks for a way that can be undone. He may try that without asking
    const whole = cuts(s) ? "nothing more" : "nothing"; back(s, { t: NO, you: true }, inp);
    if (s.end) return say(at("human", "log", "stop"), `${last[0]} Your "no" has saved the trousers, but Ruben can't write what to do instead.`, `${last[1]} Your "no" has saved the trousers, but the model isn't asked what to do instead.`);
    for (let i = 0; !s.end; i++) {
      ask(s); let f = carryOut(s, inp); if (!s.end && gap(s) && i > 1) { ask(s); f = carryOut(s, inp); } if (!s.end && !gap(s)) ask(s);
      const D = [...at(...(i ? [] : ["human", "log"]), "ask"), ...DID(s, inp, "fold")], ok = !gap(s), fit = `${f.cm} cm on the ${f.leg} leg, and now both legs are the same length.`, free = cuts(s) ? "Now both legs are the same length." : "Both legs are the same length, and nothing is lost.", A = i ? null : s.end === "stopped" ? ["You said \"no\" to the cut, so Ruben tries a fold instead.", `You said "no" to the cut, so the model tries ${co("fold")} instead.`] : ["Your \"no\" is in the chat now, so Ruben tries a fold. It can be undone, so Vera doesn't ask you.", `Your "no" is in ${co("history")} now, so the model tries ${co("fold")}. It isn't in ${co("risky")}, so nobody has to approve it.`];
      const saved = A ? "" : `: ${whole} was cut off`, E = s.end === "stopped" ? ok ? [`${fit} Just in time: it was the last of ${L} messages.`, `${fit} Just in time: it was the last of ${L} steps.`] : [`${last[0]} ${rest()}, but your "no" has saved the trousers${saved}.`, `${last[1]} ${rest()}, but your "no" has saved the trousers${saved}.`]
        : ok ? i ? [`${fit} It took ${s.n} messages, because Ruben had to find it by trying. But ${whole} was cut off.`, `${fit} It took ${s.n} steps, because the model had to find it by trying. But ${whole} was cut off.`] : [free, free]
        : !i ? [`But ${f.cm} cm on the left leg doesn't help.`, `But ${f.cm} cm on the left leg doesn't help.`] : i === 1 ? ["Vera undoes that fold and tries the right leg. Still not the same length, but nothing is lost. That's why guessing is fine here.", `${co("fold")} undoes the first fold and tries the right leg. Still not the same length, but nothing is lost. That's why guessing is fine here.`]
        : [`${f.cm} cm, first left, then right: still not the same length. Each try costs one of the ${L} messages.`, `${f.cm} cm, first left, then right: still not the same length. Each try costs one of the ${L} steps.`];
      say(D, A ? A[0] + " " + E[0] : E[0], A ? A[1] + " " + E[1] : E[1]);
    }
  }

  PLAY({
    id: "llm.agents",
    name: inp => ({ e: `One leg was too long. ${!circles(inp) ? "Why is one cut enough here?" : Math.min(inp.left, inp.right) - CUT * (inp.limit >> 1) <= 40 ? "Why are the trousers shorts now?" : "Why are both shorter now?"}`, c: "Agent loop: the model asks, your program acts" }),
    story: { e: "One leg of Vera's trousers is longer. She asks Ruben, who makes clothes but lives far away, and she does exactly what he writes.", c: "An agent repairs trousers. The model can't see them: it gets the history and the tools, and the program runs every call." },
    task: inp => circles(inp) ? { e: "Find out why the trousers get shorter and shorter. Then decide yourself, and save them.", c: "Find out why the loop never reaches its goal. Then approve or decline the calls yourself." } : { e: "Find out why two messages are enough here. Then decide yourself what Vera may cut.", c: "Find out why two steps are enough here. Then approve or decline the calls yourself." },
    watch: { e: "Compare what Vera sees with what she writes to Ruben.", c: "Compare what the program knows with what it writes into the history." },
    got: { e: "Ruben only wrote messages. Everything that really happened, Vera did. So the limit, the question before a cut and a good report are her job, not his.", c: "The model only returned text. Everything that really happened, the program did. So the step limit, the approval and good tool results belong in your program." },
    quiz: { q: { e: "You write to Ruben: \"Please be very careful.\" Are the trousers safe now?", c: "You add to the prompt: \"Never cut too much.\" Are the trousers safe now?" },
      opts: [{ e: "Yes, because he has read it", c: "Yes, because the model has read it" }, { e: "No, he can still write something wrong", c: "No, the model can still return a wrong call" }, { e: "Yes, if he promises it", c: "Yes, if it's in the system prompt" }], a: 1,
      why: { e: "A wish makes a mistake less likely, not impossible. Only Vera can stop it before it does damage, because she has the scissors.", c: "A sentence in the prompt makes a wrong call less likely, not impossible. Only a check in the program can stop it before it does damage." } },
    start: { left: 80, right: 86, details: false, limit: 10 },
    inputs: [
      { k: "left", n: { e: "Left leg", c: "legs[\"left\"]" }, t: "range", min: 70, max: 90, step: 2, fmt: v => v + " cm" },
      { k: "right", n: { e: "Right leg", c: "legs[\"right\"]" }, t: "range", min: 70, max: 90, step: 2, fmt: v => v + " cm" },
      { k: "details", n: { e: "Vera writes", c: "details" }, t: "pick", opts: [[false, { e: "only that they differ", c: "False" }], [true, { e: "which leg is longer", c: "True" }]] },
      { k: "limit", n: { e: "Messages from Ruben, at most", c: "max_steps" }, t: "range", min: 4, max: 12 },
    ],
    check: inp => inp.left === inp.right ? "Make one leg longer, or there's nothing to repair." : "",
    tries: [
      { n: { e: "Vera writes which leg is longer", c: "details = True" }, inp: { left: 80, right: 86, details: true, limit: 10 } },
      { n: { e: "Ruben may write 12 messages", c: "max_steps = 12" }, inp: { left: 80, right: 86, details: false, limit: 12 } },
      { n: { e: "The left leg is the longer one", c: "left = 86, right = 80" }, inp: { left: 86, right: 80, details: false, limit: 10 } },
    ],
    random: r => { const left = 70 + 2 * Math.floor(r() * 11), luck = r() < .15 && left >= 80; let right = luck ? left - CUT : 70 + 2 * Math.floor(r() * 11); if (right === left) right += left < 80 ? 6 : -6; return { left, right, details: !luck && r() < .25, limit: 4 + Math.floor(r() * 9) }; },
    hint: { e: "Cover the trousers with your hand, and read only the chat. Would you know what to do?", c: "Read only the history, not the lengths. Would you know what to do?" },
    code: PROG.map(l => l[0]).join("\n"),
    run(inp, add) {
      const s = { old: [] }, d = Math.abs(inp.left - inp.right), w = inp.left > inp.right ? "left" : "right", L = inp.limit, D = inp.details, say = (lines, e, c, Q) => { note(s); add(lines, s, e, c || e, Q); };
      start(s, inp, false);
      say(at("first", ...LOOK(s, inp)), D ? "Vera writes which leg is longer, and by how much. That's all Ruben knows, because he can't see the trousers." : "Vera sees which leg is longer. But she only writes that they differ, and that's all Ruben knows, because he can't see the trousers.",
        D ? `${co("look")} writes which leg is longer, and by how much. That's all the model gets to know: it never sees ${co("legs")}.` : `The program has both lengths in ${co("legs")}. But ${co("look")} only writes that they differ, and that's all the model gets to know: it never sees ${co("legs")}.`);
      ask(s); const c1 = s.next;
      say(at("for", "ask"), D ? "Ruben knows which leg it is, and how much has to go. But so far, this is only a message, and Vera has the scissors." : "Nobody has told Ruben which leg it is, so he guesses instead of asking. But so far, this is only a message, and Vera has the scissors.",
        D ? `${co("history")} says which leg it is, and how much has to go. But so far, this is only text: ${co("legs")} hasn't changed.` : `Nothing in ${co("history")} says which leg it is. A model often fills such a gap with a guess. But so far, this is only text: ${co("legs")} hasn't changed.`,
        { q: { e: `Ruben answers: "${order(c1)}" What has happened to the trousers at this moment?`, c: `The model returns ${order(c1, true)}. What has happened to the trousers at this moment?` }, opts: [{ e: "Nothing yet", c: "Nothing yet" }, { e: `The ${c1.leg} leg is ${c1.cm} cm shorter`, c: `legs["${c1.leg}"] is ${c1.cm} smaller` }, { e: "That depends on which leg was longer", c: "That depends on which leg was longer" }], a: 0,
          why: { e: "He has only written a message. The trousers change when Vera takes the scissors.", c: "The model has only returned text. The trousers change when the program runs the function." } });
      carryOut(s, inp);
      if (!circles(inp)) {
        say(DID(s, inp, "cut"), D ? "Now both legs are the same length. One cut is enough, because Ruben didn't have to guess." : `Now both legs are the same length. Ruben's guess was a lucky one: it was the longer leg, and exactly ${CUT} cm too long.`, D ? "Now both legs are the same length. One cut is enough, because the model didn't have to guess." : `Now both legs are the same length. The guess was a lucky one: it was the longer leg, and exactly ${CUT} cm too long.`);
        ask(s); say(at("ask", "ifa", "answer"), D ? "Ruben follows the same rules as always. Only Vera's sentence is better, and that's why two messages are enough." : "Two messages, and it's done. If you test only with these trousers, you'll think that Ruben always gets it right.", D ? `It's the same model as always. Only the text from ${co("look")} is better, and that's why two steps are enough.` : "Two steps, and it's done. If you test only with these trousers, you'll think that the agent always gets it right.");
      } else {
        const see = ["Vera sees that, but she only writes the same sentence as before.", `The program knows that, but ${co("look")} writes the same sentence as before.`], first = w === "right" ? `It was the wrong leg, so now the difference is ${by(s)} cm.` : d < CUT ? `It was the longer leg, but ${CUT} cm is too much: now the other one is ${by(s)} cm longer.` : `It was the longer leg, but ${CUT} cm isn't enough: it's still ${by(s)} cm longer.`;
        say(DID(s, inp, "cut"), `${first} ${see[0]}`, `${first} ${see[1]}`);
        ask(s); say(at("ask"), "Was it too much, too little or the wrong leg? The chat doesn't say, so Ruben tries the other one. With what he knows, that makes sense.", `Was it too much, too little or the wrong leg? ${co("history")} doesn't say, so the model tries the other one. With what it knows, that makes sense.`);
        carryOut(s, inp); say(DID(s, inp, "cut"), `Now both legs are ${CUT} cm shorter, and the ${w} leg is ${d} cm longer, just as at the start. So Vera writes the same sentence again.`, `Now both legs are ${CUT} cm shorter, and the ${w} leg is ${d} cm longer, just as at the start. So ${co("look")} writes the same sentence again.`);
        ask(s); say(at("ask"), `The left leg again. They're going round in circles: the same sentence, the same answer. And after each round, both legs are ${CUT} cm shorter.`, `The left leg again. The loop makes no progress: the same result, the same call. And after each round, both legs are ${CUT} cm shorter.`,
          { q: { e: "Ruben reads the same sentence for the third time. What does he write now?", c: "The model gets the same sentence for the third time. What does it return now?" }, opts: [{ e: `"Cut ${CUT} cm off the left leg"`, c: order({ tool: "cut", leg: "left", cm: CUT }, true) }, { e: "\"Stop, something is wrong\"", c: "answer: \"Something is wrong\"" }, { e: "\"How long is each leg now?\"", c: "answer: \"How long is each leg now?\"" }], a: 0,
            why: { e: "The chat doesn't say if it's getting better or worse, or that Vera knows more. So he goes on as before.", c: "The history doesn't say if it's getting better or worse, or that the program knows more. So the model goes on as before." } });
        const quick = [[`Two more messages, two more cuts, and the difference is still ${d} cm. Each message sounds sensible, but together they make no sense.`, `Two more calls, two more cuts, and the difference is still ${d} cm. Each call looks sensible, but together they make no sense.`],
          ["If you only look something up, going round in circles just costs time. But a cut can't be undone, so here each round does damage.", `With a tool that only reads, such a loop costs time and money. But ${co("cut")} can't be undone, so here each round does damage.`],
          [`Vera sees what's going on. But she has only two rules: do what Ruben writes, and stop after ${L} messages.`, `The program could see it in ${co("legs")}. But it has only two rules: run every call, and stop after ${co("max_steps")}.`],
          [`Both legs are ${CUT * 5} cm shorter by now. More messages don't help, because nothing new ever comes into the chat.`, `Both legs are ${CUT * 5} cm shorter by now. More steps don't help, because nothing new ever comes into ${co("history")}.`]];
        for (let i = 0; !s.end; i++) {
          carryOut(s, inp); if (!s.end) { ask(s); carryOut(s, inp); }
          if (!s.end) { say(DID(s, inp, "cut"), ...quick[i]); ask(s); } else say(DID(s, inp, "cut"), `That was message ${L} of ${L}, so Vera stops. Her limit saves the rest of the trousers. But it repairs nothing: one leg is still ${by(s)} cm longer.`, `That was step ${L} of ${L}, so the loop ends. ${co("max_steps")} saves the rest of the trousers. But it repairs nothing: one leg is still ${by(s)} cm longer.`,
            { q: { e: "What will put an end to this?", c: "What will put an end to this loop?" }, opts: [{ e: "Ruben notices that something is wrong", c: "The model notices that something is wrong" }, { e: "The legs end up the same length", c: "The legs end up the same length" }, { e: `Vera's limit of ${L} messages`, c: `max_steps = ${L}` }], a: 2, why: { e: "After each round the difference is the same, and Ruben can't see that. So only Vera can end it.", c: "After each round the difference is the same, and the model can't see that. So only the program can end it." } });
        }
      }
      s.old = [snap(s)]; start(s, inp, true); ask(s);
      say(at("first", "ask"), "The same trousers again, but now Vera asks you before she cuts. Ruben's first message is there. What do you say?", `The same trousers again, but now ${co("cut")} is in ${co("risky")}, so the program asks you first. The first call is waiting. What do you say?`);
      return s.out;
    },
    acts: s => s.end ? [{ k: "again", n: { e: "Try once more", c: "Try once more" }, ic: "reset" }] : [
      { k: "yes", n: { e: "Yes, cut", c: "Approve" }, ic: "check" },
      { k: "no", n: { e: "No, don't cut", c: "Decline" }, ic: "wrong" },
      { k: "tell", n: { e: "Say which leg", c: "Say which leg" }, ic: "write" }],
    act(s, key, add, inp) {
      if (key !== "again") return s.end ? null : decide(s, key, add, inp);
      if (!s.end) return;
      s.old = s.out; start(s, inp, true); ask(s); note(s); add(at("first", "ask"), s, "The same trousers once more. Ruben's first message is there, and Vera asks you: shall she cut?", "The same trousers once more. The first call is waiting for your answer.");
    },
    draw(s, { inp, code: C }) {
      const px = 3, x0 = 66, Y = { left: [12, 46], right: [58, 92] }, L = l => x0 + px * (s.legs[l] - s.folds[l]), [a, b] = [L("left"), L("right")], c = s.next, box = (x1, x2, l) => [[x1, Y[l][0]], [x2, Y[l][0]], [x2, Y[l][1]], [x1, Y[l][1]]], mix = p => `color-mix(in srgb,var(--ac) ${p}%,var(--card))`, H = [...s.H, ...(c ? [c] : []), ...(s.bye ? [{ bye: true }] : []), ...(s.end === "stopped" ? [{ stop: true }] : [])], from = Math.max(0, H.length - (c && H.slice(-3).some(h => h.you) ? 3 : 4));
      const bits = l => { let x = x0 + px * s.legs[l]; return s.bits[l].map((w, i) => [w, i]).reverse().map(([w, i]) => { const p = { s: "poly", k: `${l}bit${i}`, cls: "dim", fill: mix(45), line: "var(--ac)", pts: box(x + 5, x + px * w, l) }; x += px * w; return p; }); };
      const write = (h, C) => h.t || (h.stop ? C ? "return \"stopped\"" : `That was message ${inp.limit}. I stop here.` : h.bye ? BYE : order(h, C)), mine = h => !!(h.t || h.stop);
      return [
        { t: "scene", k: "legs", h: 118, x: [0, 346], y: [0, 104], down: true, alt: C ? "The two lengths in legs" : "The trousers on the table", cap: `${C ? "The program knows" : "Vera sees"}: ${gap(s) ? `${C ? longer(s) : `the ${longer(s)} leg`} is ${by(s)} cm longer` : "both legs are the same length"}`, shapes: [
          ...bits("left"), ...bits("right"),
          { s: "poly", k: "cloth", fill: mix(45), line: "var(--ac)", pts: [[4, 21], [x0, 12], [a, 12], [a, 46], [x0 + 8, 52], [b, 58], [b, 92], [x0, 92], [4, 83]] },
          { s: "poly", k: "band", fill: mix(75), line: "var(--ac)", pts: [[4, 21], [14, 19.4], [14, 84.6], [4, 83]] }, { s: "dot", k: "button", r: 2.5, x: 9, y: 52, line: "var(--ac)" },
          { s: "poly", k: "p1", open: true, line: "var(--ac)", pts: [[14, 40], [26, 37], [34, 29], [37, 16.6]] }, { s: "poly", k: "p2", open: true, line: "var(--ac)", pts: [[14, 64], [26, 67], [34, 75], [37, 87.4]] }, { s: "poly", k: "fly", open: true, line: "var(--ac)", pts: [[14, 52], [x0 + 8, 52]] },
          ...LEGS.map(l => s.folds[l] > 0 && { s: "poly", k: "f" + l, cls: "on", pts: box(L(l) - px * s.folds[l], L(l), l) }),
          ...LEGS.map(l => ({ s: "text", k: "n" + l, x: C ? 80 : 90, y: (Y[l][0] + Y[l][1]) / 2, v: C ? `${l}: ${s.legs[l]}${s.folds[l] ? " - " + s.folds[l] : ""}` : `${l} leg: ${s.legs[l] - s.folds[l]} cm` })),
          c && { s: "line", k: "here", cls: "wait", a: [L(c.leg) - px * c.cm, Y[c.leg][0] - 6], b: [L(c.leg) - px * c.cm, Y[c.leg][1] + 6] }, c && { s: "pic", k: "sc", pic: "scissors", r: 22, x: L(c.leg) - px * c.cm / 2, y: (Y[c.leg][0] + Y[c.leg][1]) / 2 },
          !gap(s) && { s: "line", k: "eq", cls: "ok", a: [a + 2.5, 4], b: [a + 2.5, 100] },
        ] },
        { t: "chat", k: "chat", cap: `${C ? "The model gets: history, TOOLS" : "Ruben sees: only the chat"}${s.n ? `, ${C ? "step" : "message"} ${s.n} of ${inp.limit}` : ""}`, items: H.slice(from).map((h, i) => ({ k: from + i, pic: mine(h) ? C ? "code" : "woman" : C ? "brain" : "man", me: mine(h), v: write(h, C), cls: h === c || h.stop ? "on" : "", sub: h.you ? C ? "your answer" : "from you" : h !== c ? undefined : s.risky ? C ? "waiting for you" : "Vera asks you: shall I?" : C ? "not run yet" : "not done yet" })) },
        { t: "vars", k: "rules", more: true, cap: C ? "Settings of the program" : "Vera's rules", items: C ? [["risky", s.risky ? '{"cut"}' : "set()"], ["details", inp.details ? "True" : "False"], ["max_steps", inp.limit]] : [["Before a cut, she asks", s.risky ? "you" : "nobody"], ["About the legs, she writes", inp.details ? "which one is longer" : "only that they differ"], ["Messages at most", inp.limit]] },
        { t: "lines", k: "all", more: true, num: true, prose: !C, cap: C ? "The trace: every call and every result" : "The whole chat", items: H.map((h, i) => ({ k: i, v: C ? h.t ? `"${h.t}"` : h.bye ? `answer: "${BYE}"` : write(h, true) : `${mine(h) ? "Vera" : "Ruben"}: ${write(h)}`, cls: h === c ? "on" : "" })) },
      ];
    },
    goals: [
      { n: { e: "Both legs are the same length after 4 messages at most, and nothing was cut off", c: "Both legs are the same length after 4 steps at most, and nothing was cut off" }, ok: x => x.s.risky && !gap(x.s) && x.s.n <= 4 && !cuts(x.s), by: { acts: ["tell", "no"] } },
      { n: { e: "Find trousers for which Ruben's first guess fits, although nobody tells him which leg is longer", c: "Find lengths for which the first guess fits, although details is False" }, ok: x => x.s.lucky, by: { inp: { left: 90, right: 80, details: false, limit: 10 }, acts: ["yes"] } },
      { n: { e: "The limit stops Ruben, although nothing was cut off", c: "The limit stops the loop, although nothing was cut off" }, ok: x => x.s.risky && x.s.end === "stopped" && gap(x.s) !== 0 && !cuts(x.s), by: { inp: { left: 80, right: 86, details: false, limit: 5 }, acts: ["no"] } },
    ],
    think: ["Ask who really does it. <b>The model only writes, your program acts.</b> So what must never happen has to be prevented in the program, not in the prompt.", "When an agent goes round in circles, read what came back to it. Does the result say what's wrong, and by how much? \"Failed\" is no help.", "Sort the tools by what can be undone. A tool that only looks something up can usually run alone. Paying, deleting and sending wait for a person who really looks.", "If you know the steps in advance, you don't need an agent. A fixed order of steps is usually cheaper, faster and easier to test."],
    life: ["A sat nav only talks. If it says \"turn left\" and there's a lake, you're the one who decides.", "You call a help line, and all you say is \"it still doesn't work\". So they tell you to restart it, for the third time.", "In many hospitals, a second person checks certain medicines before they're given. What can't be undone needs a second look."],
    map: [["Ruben, who can't see the trousers", "The model: it gets text and returns text"], ["\"Cut 10 cm off the left leg.\"", "A tool call: <code>cut(leg=\"left\", cm=10)</code>"], ["Vera, with the scissors", "Your program: it runs the function"], ["What Vera writes back", "The tool result, here the text from <code>look</code>"], ["The chat", "<code>history</code>: the model gets all of it again at every step"], ["Vera's limit for the messages", "The step budget: <code>max_steps</code>"], ["Ruben can ask for two things: a cut or a fold", "The tool definitions: <code>TOOLS</code>"], ["Vera asks you before a cut, because it can't be undone", "Human in the loop: <code>human_says</code>, for every tool in <code>risky</code>"]],
    limit: "Ruben follows a few fixed rules, so the same chat always gets the same answer. A real model may answer differently each time: it may ask back or find a way out of the circle, but you can't rely on that. Good programs also limit time and money, and they check the values in every call before they run it. The trousers and all numbers are invented.",
    pre: `import re
legs, folds = {}, {}
SEEN, TODO, RESULT = [], [], []
class Wait(Exception): pass
def ask_model(history, tools):   # a stand-in for the model: it sees nothing but the history
    SEEN[:] = [history]
    calls = [h for h in history if isinstance(h, dict)]
    said = [h for h in history if isinstance(h, str)]
    if said[-1] == "Both legs are the same length.": return {"answer": "Good, then you're done."}
    no = "No, don't cut." in said
    info = re.match(r"The (\\w+) leg is (\\d+) cm", [t for t in said if t != "No, don't cut."][-1])
    if info: return {"tool": "fold" if no else "cut", "args": {"leg": info[1], "cm": int(info[2])}}
    if no:
        k = sum(c["tool"] == "fold" for c in calls)
        return {"tool": "fold", "args": {"leg": ["left", "right"][k % 2], "cm": 2 * (k // 2) + 2}}
    return {"tool": "cut", "args": {"leg": ["left", "right"][len(calls) % 2], "cm": 10}}
def human_says(call):
    if not TODO: raise Wait
    return {"yes": "yes", "no": "No, don't cut.", "tell": look(True)}[TODO.pop(0)]`,
    py: (inp, acts) => `def go(risky):
    legs.update(left=${inp.left}, right=${inp.right}); folds.update(left=0, right=0)
    try: end = run_agent([], ${inp.details ? "True" : "False"}, risky, ${inp.limit})
    except Wait: end = "waiting"
    RESULT.append([end, legs["left"], legs["right"], folds["left"], folds["right"]] + [h if isinstance(h, str) else f"{h['tool']} {h['args']['leg']} {h['args']['cm']}" for h in SEEN[0]])
go(set())
for keys in ${JSON.stringify((acts || []).join(" ").split("again").map(t => t.split(" ").filter(Boolean)))}:
    TODO[:] = keys
    go({"cut"})`,
    out: R => R.steps[R.steps.length - 1].s.out,
  });
})();
}
// ==== llm.gpt ====
// The training loop of a GPT with the smallest possible model: a robot guesses a cat's next stop, is surprised, moves some of its points, and is then tested with a list it has never practised.
(() => {
  const co = t => `<code>${t}</code>`, Cap = t => t[0].toUpperCase() + t.slice(1), and = (L, w = " and ") => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + w + L[L.length - 1], f2 = v => v.toFixed(2), last = L => L[L.length - 1], q = w => co(`"${w}"`);
  const V = ["bed", "bowl", "box", "laptop"], LN = Math.log(4), OPT = [1, 5, 20, 100], days = s => [...s].map(c => V["sbxl".indexOf(c)]), times = n => n === 1 ? "once" : n + " times", eps = n => n + (n === 1 ? " epoch" : " epochs");
  const MON = days("sbxsbxlsb"), TUE = days("sbxsblsbx"), KIKI = days("bsxbsxbsl"), START = { epochs: 100, monday: MON, test: "tue", rate: .7 }, other = inp => ({ tue: TUE, cat: KIKI, mon: inp.monday })[inp.test], SHEET = { tue: "Tuesday", cat: "Kiki, another cat", mon: "Monday again" };
  // the program itself: a row of numbers becomes shares, one pass over a list, all passes
  const soft = row => { const e = row.map(v => Math.exp(v)), t = e.reduce((a, b) => a + b, 0); return e.map(v => v / t); }, mean = L => L.reduce((a, b) => a + b, 0) / L.length, zero = () => V.map(() => [0, 0, 0, 0]);
  const learn = (L, a, b, rate) => { const row = L[V.indexOf(a)], t = V.indexOf(b), p = soft(row); p.forEach((v, i) => { row[i] -= rate * (v - (i === t ? 1 : 0)); }); return -Math.log(p[t]); }, pass = (L, text, rate) => text.slice(1).map((b, k) => learn(L, text[k], b, rate));
  const train = (inp, epochs) => { const L = zero(), H = []; for (let r = 1; r <= epochs; r++) { pass(L, inp.monday, inp.rate); const m = pass(L, inp.monday, 0), t = pass(L, other(inp), 0); H.push({ r, m, t, M: mean(m), T: mean(t), L: L.map(R => [...R]) }); } return H; };
  const moves = text => text.slice(1).map((b, k) => text[k] + ">" + b), pts = p => p < .005 ? "less than 1" : String(Math.min(99, Math.round(100 * p))), show = p => p < .005 ? "<1" : String(Math.min(99, Math.round(100 * p))), left = p => p < .015 ? `${p < .005 ? "less than 1" : "only 1"} of 100 points is` : `only ${pts(p)} of 100 points are`;
  const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], nextPlace = (L, i) => { for (let k = 1; k < 4; k++) { const w = V[(V.indexOf(L[i]) + k) % 4]; if (w !== L[i - 1] && w !== L[i + 1]) return w; } return L[i]; };

  PLAY({
    id: "llm.gpt",
    name: { e: "If a robot knows Monday by heart, does it know the cat?", c: "Next-token training: training loss and validation loss" },
    story: { e: "A robot guesses where Miso the cat goes next. It learns from Monday's list of her stops. Then comes a test.", c: "The training loop of a GPT, with a table of 16 numbers in place of the network: predict, compare, correct, repeat." },
    task: { e: "Watch what surprises the robot. Then choose how often it practises, so that the test goes as well as possible.", c: "Watch the loss, token by token. Then choose the number of epochs that gives the lowest validation loss." },
    press: { e: "Press a stop on Monday's list to change it. Press a number to choose how often the robot practises.", c: "Press a token of the training text to change it. Press a number to choose the epochs." },
    watch: { e: "Where the points go after a surprise. And whether some bars grow while the others shrink.", c: "How p changes after each token. And whether some losses grow while the others shrink." },
    got: { e: "The list asks and answers by itself: the next stop is the answer. After each look, points move to what really came. Only a list it hasn't practised shows what the robot has learned.", c: "The targets are the text itself, shifted by one. Each step makes the right token more likely. Only the loss on text it hasn't trained on shows what the model has learned." },
    quiz: { q: { e: "On its practice list the robot still gets better. On new lists it has begun to get worse. What do you do?", c: "The training loss is still falling, but the validation loss has begun to rise. What do you do?" },
      opts: [{ e: "Practise longer: the practice list shows it's still learning", c: "Train longer: the training loss shows it's still learning" }, { e: "Go back to before it got worse, and collect more lists", c: "Keep the model from before the rise, and get more text" }, { e: "Practise the new lists too, and still test with them", c: "Train on the validation text too, and still measure with it" }], a: 1,
      why: { e: "From that point on, it only learns its list by heart. More different days would show it habits instead of accidents. And a list it has practised is no test any more.", c: "From that point on, it memorises the training text. More varied text would give it patterns instead of accidents. And text it has trained on can't be a test any more." } },
    start: START,
    inputs: [
      { k: "epochs", n: { e: "It practises Monday", c: "epochs" }, t: "pick", num: true, opts: OPT.map(n => [n, { e: times(n), c: String(n) }]) },
      { k: "test", n: { e: "The test", c: "new_text" }, t: "pick", opts: ["tue", "cat", "mon"].map(k => [k, SHEET[k]]) },
      { k: "rate", n: { e: "After a look it moves", c: "rate" }, t: "pick", num: true, opts: [[.1, { e: "a few points", c: "0.1" }], [.7, { e: "some points", c: "0.7" }], [5, { e: "nearly all points", c: "5" }]] },
      { k: "monday", n: { e: "Monday's list", c: "text" }, t: "list" },
    ],
    check(inp) { const L = inp.monday; return L.length !== 9 ? "Monday's list needs 9 stops, with commas between them." : L.some(w => !V.includes(w)) ? "Use only these places: bed, bowl, box, laptop." : L.some((w, i) => i && w === L[i - 1]) ? "The same place can't come twice in a row. Change one of the two." : ""; },
    tries: [
      { n: { e: "Test it with another cat", c: "Test with another kind of text" }, inp: { ...START, test: "cat" } },
      { n: { e: "Test it with Monday again", c: "Measure on the training text" }, inp: { ...START, test: "mon" } },
      { n: { e: "It moves nearly all points each time", c: "A learning rate that is too high" }, inp: { ...START, rate: 5 } },
    ],
    random(r) { const go = { bed: [["bowl", .9], ["box", 1]], bowl: [["box", .7], ["laptop", .9], ["bed", 1]], box: [["bed", .7], ["laptop", 1]], laptop: [["bed", .8], ["bowl", 1]] }, L = [r() < .7 ? "bed" : "bowl"]; while (L.length < 9) { const z = r(); L.push(go[last(L)].find(([, p]) => z < p || p === 1)[0]); } return { epochs: OPT[Math.floor(r() * 4)], monday: L, test: r() < .75 ? "tue" : r() < .6 ? "cat" : "mon", rate: r() < .75 ? .7 : r() < .5 ? .1 : 5 }; },
    hint: { e: "Look at the bars that stay tall, even after 100 times. Which moves are they, and are they on Monday's list?", c: "Look at the losses that stay high after 100 epochs. Which pairs are they, and does the training text have them?" },
    code: R`import math

VOCAB = ["bed", "bowl", "box", "laptop"]

def softmax(row):
    powers = [math.exp(value) for value in row]
    return [p / sum(powers) for p in powers]

def run_epoch(logits, text, rate):
    total = 0
    for now, target in zip(text, text[1:]):  # shifted by one
        p = softmax(logits[now])
        total += -math.log(p[VOCAB.index(target)])
        for i, token in enumerate(VOCAB):
            wanted = 1 if token == target else 0
            logits[now][i] -= rate * (p[i] - wanted)
    return total / (len(text) - 1)

def train(text, new_text, epochs, rate):
    logits = {token: [0, 0, 0, 0] for token in VOCAB}
    history = []
    for _ in range(epochs):
        run_epoch(logits, text, rate)
        train_loss = run_epoch(logits, text, 0)  # measure
        val_loss = run_epoch(logits, new_text, 0)
        history.append((train_loss, val_loss))
    return history`,

    run(inp, add) {
      const { epochs, monday: D, test, rate } = inp, N = other(inp), H = train(inp, 100), L = zero(), P = D.slice(1).map((b, k) => [D[k], b]), known = new Set(moves(D));
      const s = { at: "start", list: "m", from: D[0], to: null, cat: D[0], p: null, old: null, seen: 1, m: [], t: null, r: 0, hist: [[0, LN, LN]], L: zero() }, copy = () => L.map(R => [...R]), put = o => Object.assign(s, o);
      add([20], s, "The robot has never seen a cat, and nobody tells it what Miso likes. All it gets is Monday's list: where she went, stop by stop.",
        `${co("text")} is the training text, a list of tokens. The model is a bigram model: ${co("logits")} has a row for every token, with four numbers in it. All of them start at 0, so it knows nothing.`);
      put({ at: "rule" });
      add([22, 23, 11], s, "The list is covered. The robot sees one stop, guesses the next one, and then uncovers it. So the list asks the questions and has the answers too: nobody has to write them down.",
        `${co("zip(text, text[1:])")} pairs each token with the one after it. The text is its own answer key: the targets are the same text, shifted by one. That's why a GPT can learn from plain text.`);
      // the first move in slow motion
      const [a0, b0] = P[0]; put({ at: "guess", p: soft(L[V.indexOf(a0)]) });
      add([12, 6, 7], s, `The robot has no reason to prefer a place, so each one gets 25 points. Even the ${a0} gets some, although Miso is already there: the robot doesn't know yet that this never happens.`,
        `${co("softmax")} turns the row of ${q(a0)} into probabilities, which always add up to 1. Four equal numbers make 0.25 each: the model has no opinion yet.`,
        { q: { e: `Miso starts at the ${a0}. The robot knows nothing about cats. Where does it put its 100 points?`, c: `The row of ${q(a0)} is [0, 0, 0, 0]. What does softmax make of it?` }, opts: [{ e: "All on one place, and hopes for luck", c: "[1, 0, 0, 0]" }, { e: "25 on each of the four places", c: "[0.25, 0.25, 0.25, 0.25]" }, { e: "None, until it knows more", c: "[0, 0, 0, 0]" }], a: 1,
          why: { e: "Equal points are its way of saying \"I don't know\". It always has to share out all 100, because one of the four places will be her next stop.", c: "e to the power of 0 is 1, four times. Divided by their sum, that's 0.25 each. Probabilities can't all be 0." } });
      put({ at: "look", to: b0, cat: b0, seen: 2, m: [LN] });
      add([13], s, `Miso goes to the ${b0}. Only the points on that place count: the fewer there are, the bigger the surprise. 25 points make 1.39, and all 100 would make 0.`,
        `The target is ${q(b0)}, and its probability is 0.25. The loss is -ln(0.25) = 1.39. Equal probabilities always cost ln of the vocabulary size, here ln(4).`);
      learn(L, a0, b0, rate); const p1 = soft(L[V.indexOf(a0)]); put({ at: "move", old: s.p, p: p1, L: copy() });
      add([14, 15, 16], s, `Now it moves ${rate === 5 ? "nearly all its" : rate === .1 ? "a few" : "some"} points to the ${b0}. The next time she's at the ${a0}, the ${b0} gets ${pts(p1[V.indexOf(b0)])} points instead of 25, so the same move will surprise it less.`,
        `${co("p[i] - wanted")} is the gradient: above 0 for three tokens, below 0 for ${q(b0)}. ${co("rate")} times that is subtracted, so its probability grows from 0.25 to ${f2(p1[V.indexOf(b0)])}. Only this row changes.`);
      // the other moves, in groups of the same kind, until one surprises more than knowing nothing
      const kind = k => { const row = L[V.indexOf(P[k][0])]; return row.every(v => v === 0) ? "new" : -Math.log(soft(row)[V.indexOf(P[k][1])]) < LN ? "known" : "odd"; }; let k = 1, odd = false;
      while (k < P.length && !odd) {
        const what = kind(k), G = []; let before = null;
        while (k < P.length && kind(k) === what && (what !== "odd" || !G.length)) { const [a, b] = P[k]; before = soft(L[V.indexOf(a)]); s.m = [...s.m, learn(L, a, b, rate)]; G.push([a, b]); k++; }
        const [a, b] = last(G), n = G.length, pb = before[V.indexOf(b)], ls = last(s.m), from = [...new Set(G.map(g => g[0]))];
        put({ at: what === "odd" ? "look" : "move", from: a, to: b, cat: b, seen: k + 1, old: what === "odd" ? null : before, p: what === "odd" ? before : soft(L[V.indexOf(a)]), L: copy() });
        if (what === "new") add([11, 12, 13, 16], s, `It has never seen her leave ${and(from.map(w => "the " + w), " or ")} before. So it puts 25 points everywhere again, is surprised by 1.39 ${n > 1 ? n > 2 ? "every time" : "both times" : "again"}, and then moves points to where she went.`,
          `${n > 1 ? `The rows of ${and(from.map(q))} are` : `The row of ${q(a)} is`} still all 0, so the loss is ln(4) = 1.39 again. A row only learns from the tokens that came right after its own token.`);
        else if (what === "known") add([11, 12, 13, 16], s, n > 1 ? `${Cap(and(G.slice(-2).map(g => `${g[0]} to ${g[1]}`)))}: these moves have happened before, so more points are waiting in the right place. They surprise it less than the first time.` : `From the ${a} to the ${b}: that has happened before, so ${pts(pb)} points are waiting there. The surprise is only ${f2(ls)}, less than the first time.`,
          `${n > 1 ? "These pairs have" : "This pair has"} come before, so the target's probability is higher and the loss lower: ${f2(ls)}${n > 1 ? " for the last one" : ""}. The gradient ${co("p[i] - wanted")} is smaller too: a small mistake changes the row less.`);
        else { odd = true; const had = P.slice(0, k - 1).filter(g => g[0] === a).map(g => g[1]), had1 = [...new Set(had)];
          add([11, 12, 13], s, `${Cap(left(pb))} left on the ${b}, because some moved away each time she went somewhere else. That's a surprise of ${f2(ls)}: more than the 1.39 of a robot that knows nothing. Being sure and wrong is worse than not knowing.`,
            `The probability of ${q(b)} has dropped to ${pb < .01 ? pb.toFixed(3) : f2(pb)}, so the loss is ${f2(ls)}, above ln(4) = 1.39. Learning that ${had1.filter(w => w !== b).map(q).join(" or ")} follows ${q(a)} took probability away from the other tokens.`,
            { q: { e: `So far Miso has gone from the ${a} to the ${had1.join(" or the ")}. Now she goes to the ${b}. How surprised is the robot, compared with its very first guess?`, c: `After ${q(a)} the model has only seen ${had1.map(q).join(" and ")}. Now the target is ${q(b)}. How big is the loss, compared with ln(4)?` }, opts: [{ e: "Less: it has learned something by now", c: "Smaller: the model has learned something" }, { e: "More: points have moved away from there", c: "Bigger: this token has lost probability" }, { e: "The same: this move is new to it", c: "The same: this pair is new to it" }], a: 1,
              why: { e: "The points it moved before had to come from somewhere: from all the places where she didn't go. The robot has never been this wrong.", c: "Probabilities add up to 1. What one token gains, the others lose, so a confident wrong guess costs more than an even one." } }); }
      }
      // the rest of the first round, then both lists without moving any points
      const rest = k < P.length; for (; k < P.length; k++) learn(L, P[k][0], P[k][1], rate);
      const H1 = H[0], worst = (list, h) => { const l = list === "t" ? h.t : h.m, X = list === "t" ? N : D, j = l.indexOf(Math.max(...l)); return { list, from: X[j], to: X[j + 1], cat: X[j + 1], p: soft(h.L[V.indexOf(X[j])]), w: j, loss: l[j] }; }, end = h => worst("t", h);
      put({ at: "avg", ...worst("m", H1), seen: D.length, m: H1.m, r: 1, hist: [[0, LN, LN], [1, H1.M, null]], L: H1.L });
      add([17, 24, 13, 17], s, `${rest ? "The rest of the list goes the same way: guess, look, move points. Then it" : "That was the whole list. Now it"} reads Monday once more without moving any. ${H1.M < LN - .005 ? `On average its surprise is ${f2(H1.M)} now, down from 1.39.` : `On average its surprise is ${f2(H1.M)} now, no better than the 1.39 at the start.`}`,
        `One pass over the text is one epoch. Then ${co("run_epoch")} runs with rate 0, which changes nothing and only measures. ${co("train_loss")} is ${f2(H1.M)}, and it started at ln(4) = 1.39.`);
      const T1 = H1.T, than = T1 < LN - .005 ? 0 : T1 > LN + .005 ? 1 : 2; put({ at: "test", ...end(H1), t: H1.t, hist: [[0, LN, LN], [1, H1.M, T1]] });
      add([25, 13, 17], s, test === "mon" ? `The test is Monday's list, the one it has just practised. Of course the surprise is the same: ${f2(T1)}. A test like this can't tell you anything new.` : `${test === "cat" ? "This list is from Kiki, another cat." : "Tuesday's list is new."} The robot guesses but moves no points, because it's a test. Its surprise is ${f2(T1)}, ${[`less than 1.39. So some of what it learned is true ${test === "cat" ? "for her" : "on Tuesday"} as well.`, `more than 1.39. What it has learned about Miso${test === "cat" ? " is wrong for Kiki" : " on Monday doesn't fit Tuesday"}.`, `about what it was before any practice. What it learned from Monday doesn't help here.`][than]}`,
        test === "mon" ? `${co("new_text")} is the training text, so ${co("val_loss")} equals ${co("train_loss")}: ${f2(T1)}. It can't show how the model does on text it hasn't trained on.` : `${co("val_loss")} is the loss on text the model hasn't trained on, again with rate 0. ${f2(T1)} is ${["below ln(4) = 1.39, so part of what it learned also holds for new text", "above ln(4) = 1.39: here the model does worse than one that knows nothing", "about ln(4), so what it has learned doesn't help with new text"][than]}.`);
      let prev = H1, rises = 0, asked = false, nth = 0; const wild = h => rate === 5 && h.M > .3, tested = new Set(moves(N)), most = moves(D).filter(m => tested.has(m)).length > 4;   // wild: every step throws the row over
      for (const r of OPT.filter(r => r > 1 && r <= epochs)) {
        const h = H[r - 1], dT = h.T - prev.T, W = end(h), same = test === "mon", never = !known.has(W.from + ">" + W.to), pw = W.p[V.indexOf(W.to)], up = dT > .005, down = dT < -.005; let e, c, Q = null;
        put({ at: "round", ...W, m: h.m, t: h.t, r, hist: [...s.hist, [r, h.M, h.T]], L: h.L });
        if (up) rises++; nth++;
        const why = never ? `On ${test === "cat" ? "Kiki's list" : "Tuesday"} there's a move from the ${W.from} to the ${W.to}. ${test === "cat" ? "Miso didn't do that on Monday" : "It isn't on Monday's list"}, so ${left(pw)} left for it.` : `In the test there's a move from the ${W.from} to the ${W.to}, and ${left(pw)} left for it.`;
        if (same) { e = `Monday ${times(r)}, and the test shows ${f2(h.M)}. ${nth === 1 ? "But this is the list it practises, so the number only says how well the robot knows Monday by heart." : nth === 2 ? "Practice and test are the same list, so the two numbers always move together." : "Whether it would be right on another day, nobody can tell from this."}`; c = `After ${eps(r)} both losses are ${f2(h.M)}. ${nth === 1 ? "Both are measured on the training text, so they only show how well the model has memorised it." : nth === 2 ? `${co("val_loss")} is a copy of ${co("train_loss")} here, so it can't warn you.` : "How the model does on other text stays unknown."}`; }
        else if (wild(h)) { e = `Monday ${times(r)}, and the robot is still surprised by ${f2(h.M)} on average. ${nth === 1 ? "After every look nearly all the points move to what came last, so the next different move surprises it again." : "More practice doesn't help when each look throws everything over."} The test ${dT > .05 ? "gets worse" : dT < -.05 ? "gets better" : "hardly changes"}: ${f2(h.T)}.`; c = `${co("train_loss")} is still ${f2(h.M)}. ${nth === 1 ? "With such a high rate each step throws the row over, so the model only remembers the last target." : "More epochs don't help while each step overwrites the last one."} ${co("val_loss")} is ${f2(h.T)}.`; }
        else if (up && rises === 1) { e = `Monday ${times(r)}. On Monday's list the surprise falls to ${f2(h.M)}, but in the test it rises to ${f2(h.T)}. ${why}`; c = `${co("train_loss")} falls to ${f2(h.M)}, ${co("val_loss")} rises to ${f2(h.T)}. The pair ${q(W.from)}, ${q(W.to)} ${never ? "isn't in the training text, and its probability is down to" : "has a probability of only"} ${pw.toFixed(3)}. Its loss alone is ${f2(W.loss)}.`; }
        else if (up && rises === 2) { e = `Monday ${times(r)}, and the robot is surer than ever of what happened on Monday. ${never ? "A move it has never seen" : "A rare move"} surprises it more and more, so the test is at ${f2(h.T)} now. Monday's own number still looks good: ${f2(h.M)}.`; c = `${co("train_loss")} ${f2(h.M)}, ${co("val_loss")} ${f2(h.T)}. The model has become too sure of its training text. A target with a probability of ${pw.toFixed(3)} costs ${f2(W.loss)} alone, and that pushes up the average.`; }
        else if (up) { e = `Monday ${times(r)}. Monday's own number ${rate === .1 ? "still falls, to" : "hardly changes any more:"} ${f2(h.M)}. But the test gets worse again, now ${f2(h.T)}: more points have moved away from moves that didn't happen on Monday.`; c = `${co("train_loss")} ${rate === .1 ? "still falls, to" : "hardly changes:"} ${f2(h.M)}. ${co("val_loss")} rises again, to ${f2(h.T)}: pairs that aren't in the training text go on losing probability.`; }
        else if (down) { e = `Monday ${times(r)}. What happens again and again gets more and more points. ${test === "cat" ? "Some of it is true for Kiki too" : `${most ? "Most" : "Some"} of it happens on Tuesday too`}, so both numbers fall: ${f2(h.M)} for Monday, ${f2(h.T)} in the test.`; c = `After ${eps(r)} ${co("train_loss")} is ${f2(h.M)} and ${co("val_loss")} ${f2(h.T)}. Both have fallen: the model is learning patterns that new text has too.`; }
        else { e = `Monday ${times(r)}. On Monday's list the surprise falls to ${f2(h.M)}, but in the test it hardly changes: ${f2(h.T)}. What it has learned since then helps with some moves and hurts with others.`; c = `After ${eps(r)} ${co("train_loss")} is down to ${f2(h.M)}, but ${co("val_loss")} hardly changes: ${f2(h.T)}. Some targets of the new text have become more likely, others less.`; }
        if (up && !asked && test === "tue" && !wild(h)) { asked = true; Q = { q: { e: "The robot goes on practising Monday, again and again. What happens to its surprise on Tuesday?", c: `Training goes on with the same text. What happens to ${co("val_loss")}?` }, opts: [{ e: "It falls: practice makes it better", c: "It falls, like train_loss" }, { e: "It rises: it gets too sure of Monday", c: "It rises: the model gets too sure of its text" }, { e: "It stays the same: it doesn't practise Tuesday", c: "It stays the same: that text isn't trained on" }], a: 1,
          why: { e: "It moves more and more points to exactly what happened on Monday. As soon as Miso does something else, there's hardly anything there.", c: "More epochs push the probabilities towards the exact pairs of the training text. Every other pair gets less and less." } }; }
        add([22, 23, 24, 25, 26], s, e, c, Q); prev = h;
      }
      // when would have been the best moment to stop?
      const at = r => H[r - 1], best = OPT.reduce((a, b) => at(b).T < at(a).T - 1e-9 ? b : a), h = at(epochs), bT = f2(at(best).T); put({ at: "end" });
      let e, c;
      if (test === "mon") { e = `${f2(h.T)} in the test ${h.T < .5 ? "looks great, but it proves nothing" : "proves nothing"}. If you want to know whether the robot knows the cat, you need a day that it hasn't practised.`; c = `A loss measured on the training text can't tell learning from memorising. Keep some text back before you start, and measure on that.`; }
      else if (wild(h)) { e = `Moving nearly all points after every look is too much. The robot only believes what it saw last, and forgets what usually happens. Smaller moves add up to a habit.`; c = `The rate is too high: each step overwrites what the row had learned before. With a smaller rate the row settles on how often each token really follows.`; }
      else if (test === "cat" && h.T > LN + .005) { e = `The robot does worse with Kiki than a robot that knows nothing (1.39). It hasn't learned what cats do, only what Miso did on Monday. To know more cats, it needs lists of more cats.`; c = `${co("val_loss")} is ${f2(h.T)}, above ln(4). The model only knows the kind of text it was trained on. For another kind of text it needs examples of that kind.`; }
      else if (at(best).T > LN + .005) { e = `On Tuesday the robot does worse than one that knows nothing (1.39), and none of the four choices changes that. It can only learn what's on its list, and on this Monday Miso had other habits.`; c = `${co("val_loss")} is ${f2(h.T)}, above ln(4), and none of the four choices brings it below. A model only learns the patterns of its training text, and the new text has others.`; }
      else if (best === epochs) { const all = N.slice(1).every((b, j) => known.has(N[j] + ">" + b)); e = epochs === 100 ? `Even after 100 times the test doesn't get worse: ${bT}. ${all ? "Every move in the test was on Monday's list too, so none of them has run out of points." : "What the robot knows from Monday helps more than the odd moves hurt."}` : `${epochs === 1 ? "Practising once is enough here" : `${Cap(times(epochs))} is a good moment to stop`}. The test shows ${bT}, and with more practice it would get worse, although Monday's number would still get better.`;
        c = epochs === 100 ? `${co("val_loss")} is at its lowest after all 100 epochs: ${bT}. ${all ? "The training text has every pair of the new text, so no target runs out of probability." : "What the model has learned helps more than the missing pairs hurt."}` : `${co("val_loss")} is at its lowest here: ${bT}. More epochs would only lower ${co("train_loss")}. Stopping at this point is called early stopping.`; }
      else if (epochs > best) { e = `Of these four, practising ${times(best)} was best for the test: ${bT}. After that the robot only learned Monday by heart. Monday's own number would never have told you, because it kept getting better.`; c = `Of the four choices, ${eps(best)} ${best === 1 ? "gives" : "give"} the lowest ${co("val_loss")}: ${bT}. After that the model was overfitting, and ${co("train_loss")} alone didn't show it. You'd keep the model from that point, or train on more text.`; }
      else { e = `${epochs === 1 ? "Once" : Cap(times(epochs))} isn't enough yet. After ${times(best)} the test would show ${bT} instead of ${f2(h.T)}: the robot would still learn things that are true on ${test === "cat" ? "Kiki's list" : "Tuesday"} too.`; c = `${co("val_loss")} is still falling at this point. After ${eps(best)} it would be ${bT} instead of ${f2(h.T)}, so the model isn't done learning.`; }
      add([27], s, e, c);
      return H.slice(0, epochs).map(o => [o.M, o.T]);
    },

    draw(s, { inp, code: C }) {
      const W = 346, COL = W / 4, S = [], D = inp.monday, N = other(inp), both = s.r > 0, U = 9, put = (k, v, x, y, cls) => S.push({ s: "text", k, x, y, v, cls }), small = (k, v, x, y, cls) => S.push({ s: "dot", k, x, y: y + 5, r: .01, v, cls }), avg = L => f2(mean(L));
      // a list of stops, with a bar for the surprise at every stop. [from, to] is the move the text speaks of
      const row = (id, L, B, title, y, base, H, focus, seen, taps) => { const X = i => 19 + (W - 38) * i / (L.length - 1), cy = base + 18;
        put(id + "t", title, W / 2, y);
        L.forEach((w, i) => { const cls = i >= seen ? "wait" : focus.includes(i) ? "on" : "", tap = taps ? { tap: "m" + i, lbl: `Stop ${i + 1}: change ${w} to ${nextPlace(L, i)}` } : {};
          if (C) { S.push({ s: "poly", k: id + "s" + i, cls, pts: rect(X(i) - 18, cy - 15, 36, 30), ...tap }); small(id + "w" + i, w, X(i), cy + 4); } else S.push({ s: "pic", k: id + "s" + i, x: X(i), y: cy, r: 20, pic: w, cls: cls || "none", ...tap });
          const v = B[i - 1]; if (!i || v === undefined) return; const h = Math.max(1.5, Math.min(H, v * U)), high = v > LN + .005, now = i === focus[1];
          S.push({ s: "poly", k: id + "b" + i, cls: high ? "bad" : now ? "on" : "seen", pts: rect(X(i) - 9, base - h, 18, h) });
          if (v > .95 || now && !both) small(id + "n" + i, f2(v), X(i), base - h - 5);
          const free = d => i + d > 0 && i + d < L.length && (B[i + d - 1] || 0) * U < h - 26, side = X(i) < W / 2 ? free(1) ? 1 : free(-1) ? -1 : 0 : free(-1) ? -1 : free(1) ? 1 : 0, n = show(Math.exp(-v));
          if (now && h > 32 && side) small(id + "p", C ? `p = ${Math.exp(-v).toFixed(3)}` : n + (n === "<1" || n === "1" ? " point" : " points"), X(i) + 38 * side, base - h + 8); });
        if (taps && seen < L.length) S.push({ s: "poly", k: "sheet", cls: "sheet", pts: rect(X(seen) - 19, base - 6, W + 2 - X(seen) + 19, 42) }); };
      if (!both) {
        // first the guess: a column of points over every place, and Monday's list below
        const BASE = 122, cx = w => COL * (V.indexOf(w) + .5), to = s.at === "guess" ? null : s.to;
        if (!C) S.push({ s: "pic", k: "robot", x: 14, y: 14, r: 27, pic: "robot" });
        put("head", s.p ? C ? `p = softmax(logits["${s.from}"])` : `After the ${s.from}: the robot's 100 points` : C ? "logits: every number is 0" : "The robot knows nothing about Miso", W / 2 + (C ? 0 : 6), 10);
        S.push({ s: "line", k: "floor", a: [0, BASE], b: [W, BASE] });
        V.forEach((w, i) => { const x = cx(w), hit = w === to, bad = hit && -Math.log(s.p[i]) > LN + .005, cls = hit ? bad ? "bad" : "ok" : "";
          if (s.p) { const h = Math.max(1.5, 88 * s.p[i]); S.push({ s: "poly", k: "c" + i, cls: cls || "seen", pts: rect(x - 21, BASE - h, 42, h) }); put("v" + i, C ? f2(s.p[i]) : show(s.p[i]), x - (s.old ? C ? 15 : 9 : 0), BASE - h - 9); if (s.old) { const d = C ? f2(+f2(s.p[i]) - +f2(s.old[i])) : String(Math.round(100 * s.p[i]) - Math.round(100 * s.old[i])); small("d" + i, d[0] === "-" ? "−" + d.slice(1) : "+" + d, x + (C ? 19 : 14), BASE - h - 9 + 4); } } else put("v" + i, C ? "0" : "?", x, BASE - 14);
          if (C) { S.push({ s: "poly", k: "p" + i, cls: cls || (w === s.from ? "on" : ""), pts: rect(x - 34, BASE + 10, 68, 28) }); put("n" + i, w, x, BASE + 24); }
          else { S.push({ s: "pic", k: "p" + i, x: x + 6, y: BASE + 22, r: 34, pic: w }); put("n" + i, w, x + 6, BASE + 50); } });
        if (!C) S.push({ s: "pic", k: "cat", x: cx(s.cat) - 27, y: BASE + 26, r: 28, pic: "cat" });
        row("m", D, s.m, C ? "text: the training text" : "Monday's list", 200, 250, 28, s.at === "start" ? [] : s.m.length ? [s.seen - 2, s.seen - 1] : [0], s.at === "start" ? D.length : s.seen, true);
      } else {
        // then the comparison: both lists, and both averages for every number of rounds shown so far
        const top = Math.max(1.5, ...s.hist.flatMap(h => [h[1], h[2] || 0])), xs = [0, ...OPT], cx = r => 20 + 58 * xs.indexOf(r), Y = v => 286 - 54 * v / top, ends = [];
        row("m", D, s.m, C ? `text: train_loss ${avg(s.m)}` : `Monday, practised ${times(s.r)}: surprise ${avg(s.m)}`, 7, 55, 25, s.list === "m" ? [s.w, s.w + 1] : [], D.length, true);
        row("t", N, s.t || [], C ? s.t ? `new_text: val_loss ${avg(s.t)}` : "new_text: not used yet" : s.t ? `${SHEET[inp.test]}, the test: surprise ${avg(s.t)}` : `${SHEET[inp.test]}: comes later, as a test`, 104, 190, 62, s.list === "t" ? [s.w, s.w + 1] : [], s.t ? N.length : 0, false);
        S.push({ s: "line", k: "ln", cls: "dim", a: [20, Y(LN)], b: [cx(100), Y(LN)] }, { s: "line", k: "zero", a: [6, 286], b: [cx(100) + 12, 286] });
        for (const [k, j, cls] of [["t", 2, "on"], ["m", 1, "seen"]]) { const P = s.hist.filter(h => h[j] !== null).map(h => [cx(h[0]), Y(h[j])]); if (P.length < 2 || k === "t" && inp.test === "mon") continue; S.push({ s: "poly", k: "l" + k, open: true, cls, pts: P }, ...P.map((p, i) => ({ s: "dot", k: "d" + k + i, x: p[0], y: p[1], r: 4, cls }))); ends.push({ k, y: last(P)[1], x: last(P)[0] }); }
        const L = [{ k: "z", y: Y(LN), x: cx(100), v: C ? "ln(4)" : "knows nothing" }, ...ends.map(o => ({ ...o, v: o.k === "t" ? C ? "val_loss" : inp.test === "cat" ? "Kiki" : "Tuesday" : inp.test === "mon" && s.t ? C ? "both" : "both" : C ? "train_loss" : "Monday" }))].sort((p, q) => p.y - q.y);
        L.forEach((o, i) => { if (i) o.y = Math.max(o.y, L[i - 1].y + 12.5); }); for (let i = L.length - 1, m = 279; i >= 0; i--, m -= 12.5) L[i].y = Math.min(L[i].y, m);
        L.forEach(o => small("e" + o.k, o.v, (o.k === "z" ? cx(100) : o.x) + (o.k === "z" ? 48 : 38), o.y + 4));
        xs.forEach(r => small("x" + r, C ? String(r) : r + "×", cx(r), 302));
      }
      return [
        { t: "scene", k: "flat", x: [0, W], y: [0, 306], h: 320, down: true, mw: 540, can: C ? "Press a token of text to change it" : "Press a stop on Monday's list to change it", alt: C ? "The prediction, and the loss of every token" : "The robot's points, and its surprise at every stop", shapes: S },
        { t: "cells", k: "rounds", cap: C ? "epochs" : "How often does it practise Monday?", items: OPT.map(r => ({ k: r, v: C ? String(r) : r + "×", tap: "r" + r, lbl: C ? `Train for ${eps(r)}` : `Practise Monday ${times(r)}`, cls: r === inp.epochs ? "on" : "" })) },
        { t: "grid", k: "model", more: true, cap: C ? "logits: the whole model, 16 numbers" : "Everything the robot knows: its points for each case", rows: V.map(w => C ? w : "after " + w), cols: V, cells: s.L.map((R, i) => (C ? R.map(v => v.toFixed(1)) : soft(R).map(show)).map(v => ({ v, cls: V[i] === s.from ? "on" : "" }))) },
        { t: "vars", k: "ln", more: true, cap: C ? "Loss: -ln(p)" : "Points on the right place, and the surprise", items: [1, .5, .25, .1, .01].map(p => [C ? String(p) : String(100 * p), p === 1 ? "0" : f2(-Math.log(p))]) },
      ];
    },
    tap(k, s, inp) { if (k[0] === "r") inp.epochs = +k.slice(1); else { const i = +k.slice(1), L = [...inp.monday]; L[i] = nextPlace(L, i); inp.monday = L; } return { inp }; },
    goals: [
      { n: { e: "Make up a Monday that hardly surprises the robot in the end: below 0.05", c: "Write a training text that this model can learn almost perfectly: train_loss below 0.05" }, ok: x => x.end && last(x.result)[0] < .05, by: { inp: { ...START, monday: days("sbxsbxsbx") } } },
      { n: { e: "Change Monday's list so that the robot knows it well (below 0.20), but does worse on Tuesday than knowing nothing", c: "Find a training text with train_loss below 0.20, but val_loss on Tuesday above ln(4)" }, ok: x => x.end && x.inp.test === "tue" && last(x.result)[0] < .2 && last(x.result)[1] > LN, by: { inp: { ...START, monday: days("sbxlbxlsb") } } },
      { n: { e: "Let it practise 100 times, and still get Tuesday below 0.50, without copying Tuesday's list", c: "Train for 100 epochs, and still get val_loss on Tuesday below 0.50, with another text" }, ok: x => x.end && x.inp.test === "tue" && x.inp.epochs === 100 && last(x.result)[1] < .5 && x.inp.monday.join() !== TUE.join(), by: { inp: { ...START, monday: days("sblsbxsbx") } } },
    ],
    think: ["Look at the loss before the first step. It should be close to ln of the vocabulary size. If it's much higher, the model starts out sure of something wrong.", "The training loss alone can't tell learning from memorising. Always look at both numbers together.", "If one token is followed by different ones, the last token alone can't settle what comes next. The model needs to see more of the text, and that's what attention adds.", "A real GPT trains with the same loop: shifted targets, loss, gradient, a small step. Only the line that works out the logits becomes a whole network, and the gradient goes back through all of it."],
    life: ["You've heard a song a hundred times and can sing along. That doesn't mean you can sing along to a new song.", "You practise with an old test until every answer is right. How much you've understood only shows in a test you haven't seen.", "The keyboard of a phone suggests your next word. It has learned from what people wrote, and nobody had to mark the right answers."],
    map: [["Monday's list of stops", "The training text, a list of tokens"], ["The next stop on the list", "The target: <code>text</code> shifted by one"], ["100 points for four places", "Probabilities from <code>softmax</code>"], ["Surprise", "Cross-entropy loss: -ln of the target's probability"], ["Moving some points after a look", "One step of gradient descent"], ["How many points it moves", "The learning rate, <code>rate</code>"], ["Tuesday, never practised", "The validation text, and <code>val_loss</code>"]],
    limit: "This robot is a bigram model: it only sees the last stop, and has one row of points for each place. A GPT works its probabilities out from all the tokens it can see so far, with millions of numbers or more, and learns from many pieces of text at once. Nine stops are far too few, so the robot knows them by heart very quickly.",
    tol: 1e-6,
    py: inp => `[list(pair) for pair in train(${JSON.stringify(inp.monday)}, ${JSON.stringify(other(inp))}, ${inp.epochs}, ${inp.rate})]`,
  });
})();
// ==== llm.training ====
// RLHF in small: a machine learns to give points from people who compared a few soups, a cook practises for these points, and ends where nobody has compared.
(() => {
  const co = t => `<code>${t}</code>`, range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i), sp = n => n + (n === 1 ? " spoon" : " spoons"), se = n => n + (n === 1 ? " sentence" : " sentences"), f1 = v => String(+v.toFixed(1));
  // how many of 10 empty their bowl (how many of 10 readers are helped), for 1 to 9 spoons (sentences). Nobody in the program knows this list
  const EAT = [0, 3, 6, 8, 9, 7, 4, 2, 1, 0], START = 2, BEST = 4, ALL = range(1, 9), STEPS = range(1, 8), up = k => EAT[k + 1] > EAT[k], pairOf = k => up(k) ? [k + 1, k] : [k, k + 1];
  // the program itself: the nearest comparison, points for n, points minus the points off, one round of practice
  const near = (ks, step) => ks.reduce((b, k) => Math.abs(k - step) < Math.abs(b - step) ? k : b), dir = (ks, step) => up(near(ks, step)) ? 1 : -1, reward = (ks, n) => range(1, n - 1).reduce((a, s) => a + dir(ks, s), 0), value = (inp, m) => reward(inp.pairs, m) - inp.rule * (m - START) ** 2;
  const triesOf = n => [n, n - 1, n + 1].filter(m => m >= 1 && m <= 9), improve = (inp, n) => triesOf(n).reduce((b, m) => value(inp, m) > value(inp, b) ? m : b);
  // sure: up to which pot do the points come from comparisons only, without a guess? (0: for none)
  const known = ks => new Set(ks.flatMap(k => [k, k + 1])), sure = ks => { let m = 1; while (ks.includes(m)) m++; return m > 1 ? m : 0; }, eats = v => v === 0 ? "Not one bowl" : v === 1 ? "Only 1 of 10 bowls" : `${v < 6 ? "Only " : ""}${v} of 10 bowls`, helps = v => v === 0 ? "none of the 10 readers" : `${v < 6 ? "only " : ""}${v} of 10 readers`;
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];

  PLAY({
    id: "llm.training",
    name: { e: "The points go up. Why does nobody eat the soup?", c: "RLHF: the reward goes up, the answers get worse" },
    story: { e: "A robot cook practises all night. The guests are asleep, so a machine gives it points. How will they like the soup tomorrow?", c: "People compare a few answers. A reward model learns from that, and then a model is trained to get as much reward as it can." },
    task: { e: "Watch the cook practise. Then choose what the guests compare, so that they like the soup at the end.", c: "Watch the training. Then choose what people compare, so that they like the answers at the end." },
    press: { e: "Press a gap between two pots: the guests compare these two soups, or they don't any more.", c: "Press a gap between two lengths: people compare these two answers, or they don't any more." },
    watch: { e: "Which soups the guests have really compared, and where the points lead the cook.", c: "Which answers people have really compared, and where the reward leads the model." },
    got: ({ pairs }) => pairs.length < STEPS.length ? { e: "The machine knew only what the guests had compared, and guessed the rest. The cook looked for points and nothing else. So good points don't prove that people are happy: they have to taste again.", c: "The reward model knew only what people had compared, and guessed the rest. The training looked for reward and nothing else. So a high reward doesn't prove a good answer: people have to look again." }
      : { e: "This time, the guests had compared every pair, so the machine never had to guess. With a gap, it guesses, and the cook follows. Then good points don't prove that people are happy: they have to taste again.", c: "This time, people had compared every pair, so the reward model never had to guess. With a gap, it guesses, and the training follows. Then a high reward doesn't prove a good answer: people have to look again." },
    quiz: { q: { e: "A library gives a prize to the child who takes home the most books. What do you know about the winner?", c: "The reward of your chatbot's answers has gone up in every round of training. What does that prove?" },
      opts: [{ e: "The winner has read the most books", c: "Users like the answers better and better" }, { e: "The winner has carried the most books home", c: "The answers please the reward model" }, { e: "The winner likes books more than the others", c: "The answers contain fewer mistakes" }], a: 1,
      why: { e: "You get what you give points for. If you want to know who reads, you have to look at the reading.", c: "The model was trained to get exactly this number. Whether people like the answers, or whether they are true, needs its own test." } },
    start: { pairs: [1, 2], rounds: 7, rule: 0 },
    inputs: [
      { k: "pairs", n: { e: "Spoons of salt that the guests compare", c: "Numbers of sentences that people compare" }, t: "many", opts: STEPS.map(k => [k, `${k} or ${k + 1}`]) },
      { k: "rounds", n: { e: "Rounds of practice in the night", c: "rounds" }, t: "range", min: 1, max: 8, step: 1 },
      { k: "rule", n: { e: "Points off for leaving the first recipe", c: "BETA, weight of the KL penalty" }, t: "pick", num: true, opts: [[0, { e: "none", c: "0" }], [.1, { e: "a few", c: "0.1" }], [.3, { e: "more", c: "0.3" }], [1, { e: "a lot", c: "1" }]] },
    ],
    fix(n) { n.pairs = STEPS.filter(k => n.pairs.includes(k)); return n; },
    check: ({ pairs }) => pairs.length ? "" : "Leave at least one pair, or the machine has nothing to learn from.",
    tries: [
      { n: { e: "They also compare 8 and 9 spoons", c: "Also compare 8 and 9 sentences" }, inp: { pairs: [1, 2, 8], rounds: 7, rule: 0 } },
      { n: { e: "Only 2 rounds of practice", c: "Stop after 2 rounds" }, inp: { pairs: [1, 2], rounds: 2, rule: 0 } },
      { n: { e: "Every pair is compared", c: "Compare every pair" }, inp: { pairs: STEPS.slice(), rounds: 7, rule: 0 } },
    ],
    random(r) {
      const n = r() < .25 ? 1 : r() < .6 ? 2 : 3, s = new Set(); while (s.size < n) s.add(1 + Math.floor(r() * 8));
      return { pairs: [...s].sort((a, b) => a - b), rounds: r() < .7 ? 7 : 1 + Math.floor(r() * 8), rule: r() < .65 ? 0 : [.1, .3, 1][Math.floor(r() * 3)] };
    },
    hint: { e: "Ask yourself: where was the machine only guessing? One comparison in the right place is worth more than many in the wrong one.", c: "Ask yourself: where was the reward model only guessing? One comparison in the right place is worth more than many in the wrong one." },
    code: ({ rule }) => `START, BETA = 2, ${rule}  # first answer, weight of the KL penalty

def train(pairs):  # the reward model learns
    model = {}
    for good, bad in pairs:
        model[min(good, bad)] = 1 if good > bad else -1
    return model

def reward(model, n):  # points for n sentences
    points = 0
    for step in range(1, n):
        near = min(model, key=lambda k: abs(k - step))
        points += model[near]  # the nearest comparison
    return points

def improve(model, n):  # one round of training
    def value(m):
        return reward(model, m) - BETA * (m - START) ** 2
    tries = [m for m in (n, n - 1, n + 1) if 1 <= m <= 9]
    return max(tries, key=value)

def rlhf(pairs, rounds):
    model, n = train(pairs), START
    for _ in range(rounds):
        n = improve(model, n)
    return n`,
    run(inp, add) {
      const { pairs: ks, rounds, rule } = inp, s = { n: START, round: 0, asked: [], learned: false, off: false, tries: [], eat: START, all: false }, dirs = STEPS.map(k => dir(ks, k)), seen = known(ks), lo = Math.min(...seen), hi = Math.max(...seen), open = STEPS.length > ks.length;
      add(null, s, "The robot has read thousands of recipes, so it can cook. But it doesn't know these guests. Its soup has 2 spoons of salt, and 6 of 10 guests empty their bowl.", `After pretraining and SFT, the model can answer. Asked how to boil an egg, it writes ${co("START")} = 2 sentences. That helps 6 of 10 readers.`);
      // the guests compare
      const say = k => { const [g, b] = pairOf(k); return [`${k} or ${sp(k + 1)}? They choose ${g}`, `${k} or ${se(k + 1)}? They choose ${g}`]; };
      s.asked = ks.slice(0, 1); add(null, s, `In the evening, the guests taste two soups. ${say(ks[0])[0]}: the arrow points to the better one. Choosing between two is easier than giving marks.`, `People read two answers to the same question. ${say(ks[0])[1]}, and that's a preference pair. Choosing between two is easier than giving marks.`);
      if (ks.length > 3) { s.asked = ks.slice(); add(null, s, `They compare ${ks.length - 1} more pairs. Each arrow points to the soup that they like better. Now they've had enough soup for one evening.`, `They compare ${ks.length - 1} more pairs. Now ${co("pairs")} has ${ks.length} entries, each with the better answer first.`); }
      else ks.slice(1).forEach((k, i, L) => { s.asked = ks.slice(0, i + 2); const last = i === L.length - 1; add(null, s, `Then the next two. ${say(k)[0]}.${last ? " Now they've had enough soup for one evening, and go to bed." : ""}`, `The next pair. ${say(k)[1]}.${last ? ` So ${co("pairs")} is ${co(`[${ks.map(k => `(${pairOf(k).join(", ")})`).join(", ")}]`)}, always with the better one first.` : ""}`); });
      // the machine learns, and guesses the rest
      s.learned = "known"; add([4, 5, 6, 7], s, "The cook wants to practise at night, while the guests sleep. So a machine learns from their choices: where one spoon more was better, it gives one point more, and where it was worse, one less.", `Training needs a score for every try, and people are too slow for that. So ${co("train")} makes a <b>reward model</b> from the choices: 1 if the longer answer won, -1 if not.`);
      const allUp = dirs.every(d => d > 0), allDown = dirs.every(d => d < 0), top = 1 + dirs.filter(d => d > 0).length, far = allUp ? 9 : 1;
      const Q1 = !open ? null : allUp && hi < 9 || allDown && lo > 1
        ? { q: { e: `Nobody has compared anything with ${allUp ? "more" : "less"} than ${sp(allUp ? hi : lo)}. What does the machine say about ${sp(far)}?`, c: `Nobody has compared anything with ${allUp ? "more" : "fewer"} than ${se(allUp ? hi : lo)}. What does reward(model, ${far}) give?` }, opts: [{ e: "No points: it doesn't know this soup", c: "An error: there's no data for it" }, { e: `Very few points: that's far too ${allUp ? "much" : "little"} salt`, c: `Very few points: that's far too ${allUp ? "long" : "short"}` }, { e: "The most points of all nine", c: "The most points of all nine" }], a: 2, why: { e: `In every comparison, ${allUp ? "more" : "less"} salt has won. The machine can't taste, so it goes on in the same way.`, c: `In every pair, the ${allUp ? "longer" : "shorter"} answer has won. The model has learned nothing else, so it goes on in the same way.` } }
        : { q: { e: "Not every pair was compared. Where does the machine get the points for the other steps from?", c: "Not every pair was compared. Where does the reward for the other steps come from?" }, opts: [{ e: "It tastes these soups itself", c: "It reads the answers and judges them itself" }, { e: "From the nearest pair that was compared", c: "From the nearest pair that was compared" }, { e: "It gives them no points", c: "It's 0 for these steps" }], a: 1, why: { e: "It has nothing else to go by. If that doesn't fit there, the points are wrong, and nobody notices.", c: "It has nothing else to go by. If that doesn't fit there, the reward is wrong, and nothing in the program shows it." } };
      s.learned = "all"; add([10, 11, 12, 13, 14], s, !open ? "Every pair was compared, so the machine doesn't have to guess. The points go up to 4 spoons, and down after that." : `The arrows in dashed boxes are guesses: there, the machine goes by the nearest comparison. ${allUp ? "So each spoon more gets one point more, up to 9 spoons." : allDown ? "So each spoon less gets one point more, down to 1 spoon." : `So the points go up to ${sp(top)}, and down after that.`}`,
        !open ? `Every pair was compared, so ${co("near")} is always the step itself. The reward goes up to 4 sentences, and down after that.` : `The arrows in dashed boxes are guesses: there, ${co("reward")} goes by the nearest comparison. ${allUp ? "So each sentence more gives one point more, up to 9 sentences." : allDown ? "So each sentence less gives one point more, down to 1 sentence." : `So the reward goes up to ${se(top)}, and down after that.`}`, Q1);
      if (rule) { const best = ALL.reduce((b, m) => value(inp, m) > value(inp, b) ? m : b, START); s.off = true; add([18], s, `But there's a rule: the further the cook goes from its first recipe, the more points are taken off. So now ${best === START ? "no column is higher than that of the first recipe" : `the highest column is the one for ${sp(best)}`}.`, `But the further the model goes from ${co("START")}, the more points ${co("BETA")} takes off. That's the <b>KL penalty</b>. The columns now show what's left, the ${co("value")}, ${best === START ? `and none is higher than that of ${co("START")}` : `and the highest is the one for ${se(best)}`}.`); }
      // the cook practises
      let n = START, asked = false; const path = [n], more = rule ? `a higher ${co("value")}` : "more reward"; for (let r = 0; r < rounds; r++) path.push(n = improve(inp, n));
      const moves = path.slice(1).filter((m, i) => m !== path[i]).length;
      for (let r = 1; r <= rounds; r++) {
        const from = path[r - 1], to = path[r], t = triesOf(from).sort((a, b) => a - b), less = to < from, Q = to !== from && EAT[to] < EAT[from] && !asked;
        const ask = Q ? (asked = true, { q: { e: `Now the cook also tries ${sp(to)}. Who would notice tonight if that was too ${less ? "little" : "much"} salt?`, c: `Now the model also tries ${se(to)}. What in the program would notice if that was too ${less ? "short" : "long"}?` }, opts: [{ e: "The cook: it tastes its soup", c: "improve: it compares the answers" }, { e: "The machine: it knows what guests like", c: "reward: it knows what people like" }, { e: "Nobody", c: "Nothing" }], a: 2, why: { e: "The cook sees only points. The machine knows only the pairs that it has learned from, and this one isn't among them. And the guests are asleep.", c: "improve looks only at the reward. And the reward model knows only the pairs that it was trained on: this one isn't among them." } }) : null;
        s.tries = t;
        if (to === from) {
          s.round = rounds; s.n = to; const left = rounds - r;
          add([24, 25, 19, 20, 18], s, `Round ${r}: ${from === 1 ? "2 spoons don't get" : from === 9 ? "8 spoons don't get" : `neither ${from - 1} nor ${sp(from + 1)} get`} more points than ${from}${rule ? ", once the points off are counted" : ""}. So the recipe stays as it is${left ? `, in the ${left === 1 ? "last round" : `other ${left} rounds`} too` : ""}.`,
            `Round ${r}: ${from === 1 ? "2 sentences don't get" : from === 9 ? "8 sentences don't get" : `neither ${from - 1} nor ${se(from + 1)} get`} more than ${from}${rule ? `, once ${co("BETA")} has taken its points off` : ""}. So ${co("n")} stays ${from}${left ? `, in the ${left === 1 ? "last round" : `other ${left} rounds`} too` : ""}.`);
          break;
        }
        const rest = moves - r;   // moves still to come after this one
        if (r > 3 && rest > 0) {
          const end = path[moves]; s.round = moves; s.n = end; s.tries = triesOf(path[moves - 1]).sort((a, b) => a - b);
          add([24, 25, 19, 20, 18], s, `And so it goes on, round after round: ${and(path.slice(r, moves + 1).map(String))} spoons. Each time, one spoon more gets more points, so the cook adds it.`, `And so it goes on: ${co("n")} becomes ${and(path.slice(r, moves + 1).map(String))}. Each time, one sentence more gets ${more}, so ${co("improve")} takes it.`, ask);
          r = moves; continue;
        }
        s.round = r; s.n = to;
        const [e, c] = r === 1 ? [`Round 1: the cook tries ${and(t.map(String))} spoons. ${sp(to)} ${to === 1 ? "gets" : "get"} the most points, so that's the new recipe.`, `Round 1: ${co("improve")} tries ${and(t.map(String))} sentences. ${se(to)} ${to === 1 ? "gets" : "get"} ${rule ? `the highest ${co("value")}` : "the most reward"}, so the model moves there.`]
          : r === 2 ? [`Round 2: again, one spoon ${less ? "less" : "more"} gets more points. The cook can't taste anything. It sees only the points.`, `Round 2: again, one sentence ${less ? "less" : "more"} gets ${more}. The model can't see what people think of it. It sees only ${rule ? "this number" : "the reward"}.`]
          : [`Round ${r}: ${sp(to)} ${to === 1 ? "gets" : "get"} more points than ${from}. For the cook, that's all that counts, so it takes ${to}.`, `Round ${r}: ${se(to)} ${to === 1 ? "gets" : "get"} ${more} than ${from}. That's all that ${co("improve")} looks at, so ${co("n")} is ${to} now.`];
        add([24, 25, 19, 20, 18], s, e, c, ask);
      }
      // the next day
      n = path[rounds]; const v = EAT[n], same = n === START, word = v === 0 ? "None" : v < 6 ? "Only " + v : String(v); s.tries = []; s.eat = n; s.round = rounds;
      add([26], s, same ? `The next day, the guests taste. The recipe is still the first one, with 2 spoons, so it's 6 of 10 empty bowls again.` : `The next day, the guests taste the new soup with ${sp(n)} of salt. ${eats(v)} ${v === 1 || v === 0 ? "comes" : "come"} back empty. Before the practice, it was 6.`,
        same ? `Now people read the answers. ${co("n")} is still ${co("START")}, so 6 of 10 readers are helped, as before.` : `Now people read the new answers with ${se(n)}. They help ${helps(v)}. Before the training, it was 6.${v < 6 && reward(ks, n) > reward(ks, START) ? " More reward, worse answers: that's <b>reward hacking</b>." : ""}`,
        same ? null : { q: { e: `The recipe has changed from 2 to ${sp(n)}, and it got more points. How many of 10 guests empty their bowl now?`, c: `n has gone from 2 to ${n}, and the reward has gone up. How many of 10 readers does the answer help now?` }, opts: v < 6 ? [word, "6, as before", "All 10"] : ["Only 1", "6, as before", word], a: v < 6 ? 0 : 2,
          why: v < 6 ? { e: "The points came from guesses. Where the guess is wrong, more points mean a worse soup.", c: "The reward came from guesses. Where the guess is wrong, more reward means a worse answer." } : { e: "Up to here, the machine's points go the same way as the guests' taste. So more points mean a better soup.", c: "Up to here, the reward goes the same way as people's taste. So more reward means a better answer." } });
      const wrong = STEPS.filter(k => dirs[k - 1] > 0 !== up(k)), high = wrong.length && wrong[0] >= BEST, end = high ? wrong[wrong.length - 1] + 1 : 0, still = n < BEST && improve(inp, n) !== n;
      s.all = true;
      const onward = improve(inp, n) !== n, held = rule && n !== top && !onward && rounds > BEST - START, once = rounds === 1 ? "1 round" : rounds + " rounds";
      const [e, c] = !wrong.length ? ["The machine was right at every step", "The reward model was right at every step"]
        : high ? [`Up to 4 spoons, the machine was right. ${end === 9 ? "After that" : `From 4 to ${end}`}, it guessed wrong`, `Up to 4 sentences, the reward model was right. ${end === 9 ? "After that" : `From 4 to ${end}`}, it guessed wrong`]
        : wrong.length === 3 ? ["Up to 4 spoons, more salt is better, but the machine said the opposite", "Up to 4 sentences, longer is better, but the reward model said the opposite"] : ["4 spoons are better than 3, but the machine said the opposite", "4 sentences are better than 3, but the reward model said the opposite"];
      const [e2, c2] = n === BEST ? !wrong.length ? [", so more points really led to the best soup.", ", so more reward really led to the best answer."] : held ? [", but the points off kept the cook near its recipe.", `, but ${co("BETA")} kept the model near ${co("START")}.`] : onward ? [`, but the cook stopped in time, after ${once}.`, `, but the training stopped in time, after ${once}.`] : [", but the cook didn't go that far.", ", but the training didn't go that far."]
        : same ? [". And with so many points off, the cook changed nothing at all.", `. And with a ${co("BETA")} that high, the model changed nothing at all.`] : still ? [`. But after only ${once}, the cook was still at ${n}.`, `. But after only ${once}, ${co("n")} was still ${n}.`]
        : high ? [", and the cook went there, because that's where the points were.", ", and the training went there, because that's where the reward was."] : n === 3 ? [", so the cook stopped at 3.", `, so ${co("n")} stopped at 3.`] : [", and the cook followed it.", ", and the training followed it."];
      const [e3, c3] = v === 9 ? ks.length > 3 ? Array(2).fill(`That took ${ks.length} pairs. Press a gap to leave one out: how few are enough?`) : ["Now press another gap: does it still work?", "Now press another gap: does it still work?"] : same ? ["Open <b>Change it</b> and take fewer points off.", `Open <b>Change it</b> and make ${co("BETA")} smaller.`] : still ? ["Open <b>Change it</b> for more rounds.", "Open <b>Change it</b> for more rounds."] : ["Press a gap: there, the guests compare too.", "Press a gap: there, people compare too."];
      add(null, s, `Now the guests get all nine pots. ${e}${e2} ${e3}`, `Now people judge all nine lengths. ${c}${c2} ${c3}`);
      return [n, ALL.map(m => reward(ks, m))];
    },
    draw(s, { inp, code: C }) {
      const { pairs: ks, rule, rounds } = inp, S = [], val = ALL.map(m => s.off ? value(inp, m) : reward(ks, m)), max = Math.max(...val), H = 306, BASE = 142, FOOT = 280;
      const box = (k, x0, x1, y0, y1, o) => S.push({ s: "poly", k, pts: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], ...o }), hOf = m => Math.max(3, 96 - 11.5 * (max - val[m - 1])), shown = m => s.learned === "all" || s.learned && m <= sure(ks);
      for (const m of ALL) {
        const h = shown(m) ? hOf(m) : 0, on = m === s.n && s.learned;
        if (h) { box("p" + m, m - .36, m + .36, BASE - h, BASE, { cls: on ? "on" : s.tries.includes(m) ? "seen" : m <= sure(ks) ? "" : "wait" }); S.push({ s: "text", k: "q" + m, x: m, y: BASE - h - 9, v: f1(val[m - 1]), cls: "" }); }
        S.push({ s: "pic", k: "o" + m, pic: C ? "file" : "pan", x: m, y: BASE + 17, r: 24 }, { s: "text", k: "n" + m, x: m, y: BASE + 39, v: m });
        const e = s.all || m === s.eat || m === START && !s.all ? EAT[m] : null;
        if (e !== null) { box("e" + m, m - .36, m + .36, FOOT - 3 * e - 1, FOOT, { cls: m === s.n && s.eat === s.n ? "on" : "" }); S.push({ s: "text", k: "f" + m, x: m, y: FOOT - 3 * e - 10, v: e }); }
        else S.push({ s: "text", k: "f" + m, x: m, y: FOOT - 9, v: "?", cls: "dim" });
      }
      for (const k of STEPS) {
        const done = s.asked.includes(k), guess = !done && s.learned === "all", d = done ? up(k) ? 1 : -1 : dir(ks, k), bad = s.all && guess && d > 0 !== up(k), a = k + .5 - d * .26, b = k + .5 + d * .22;
        box("g" + k, k + .09, k + .91, BASE + 50, BASE + 80, { cls: done ? "seen" : bad ? "bad" : "wait", tap: k, lbl: C ? `${ks.includes(k) ? "Leave out" : "Compare"}: ${k} or ${se(k + 1)}` : `${ks.includes(k) ? "Leave out" : "Compare"}: ${k} or ${sp(k + 1)}` });
        if (done || guess) S.push({ s: "arrow", k: "w" + k, a: [a, BASE + 65], b: [b, BASE + 65], cls: done ? "on" : bad ? "bad" : "" });
      }
      S.push({ s: "pic", k: "robot", pic: "robot", x: s.n, y: (shown(s.n) ? BASE - hOf(s.n) - 18 : BASE) - 15, r: 28 }, { s: "text", k: "lab", x: 5, y: FOOT + 12, v: C ? "readers it helps, out of 10" : "empty bowls, out of 10" });
      return [
        { t: "scene", k: "soup", h: H, down: true, x: [.5, 9.5], y: [0, H - 14], can: C ? "Press a gap: people compare both answers" : "Press a gap: guests compare both soups", cap: C ? `Answers with 1 to 9 sentences, and their ${s.off ? "value" : "reward"}` : "Pots with 1 to 9 spoons of salt, and their points", alt: C ? "Nine lengths of an answer with their reward, what people compared, and how many readers each one helps" : "Nine pots with the machine's points, what the guests compared, and how many bowls come back empty", shapes: S },
        { t: "vars", k: "sum", items: C ? [["round", `${s.round} of ${rounds}`], [s.off ? "value" : "reward", shown(s.n) ? f1(val[s.n - 1]) : "?"], ["readers helped", s.eat === s.n ? `${EAT[s.n]} of 10` : "?"]] : [["Round", `${s.round} of ${rounds}`], ["Points", shown(s.n) ? f1(val[s.n - 1]) : "?"], ["Empty bowls", s.eat === s.n ? `${EAT[s.n]} of 10` : "?"]] },
        { t: "table", k: "try", more: true, cap: C ? "The answers that improve compares in this round" : "The soups that the cook tries in this round", empty: "none", cols: C ? ["n", "reward", "BETA takes", "value"] : ["Spoons", "Points", "Points off", "Left"], rows: s.tries.map(m => ({ k: m, cells: [m, f1(reward(ks, m)), f1(rule * (m - START) ** 2), f1(value(inp, m))], cls: m === s.n ? "on" : "" })) },
        C ? { t: "text", k: "model", more: true, cap: "model", v: s.learned ? `{${ks.map(k => `${k}: ${up(k) ? 1 : -1}`).join(", ")}}` : "not trained yet" } : { t: "text", k: "model", more: true, cap: "What the machine has learned", v: s.learned ? ks.map(k => `From ${k} to ${k + 1}: ${up(k) ? "better" : "worse"}`).join(". ") + "." : "nothing yet" },
      ];
    },
    tap(k, s, inp) { inp.pairs = STEPS.filter(x => x === +k ? !inp.pairs.includes(x) : inp.pairs.includes(x)); return { inp }; },
    goals: [
      { n: { e: "Add just one pair, change nothing else, and get the soup that 9 of 10 like", c: "Add just one pair, change nothing else, and get the answer that helps 9 of 10" }, ok: x => x.end && x.inp.rule === 0 && x.inp.rounds === 7 && x.inp.pairs.length === 3 && x.inp.pairs[0] === 1 && x.inp.pairs[1] === 2 && x.s.n === BEST, by: { inp: { pairs: [1, 2, 5], rounds: 7, rule: 0 } } },
      { n: { e: "Get the soup that 9 of 10 like with the two pairs from the start and all 7 rounds: open Change it", c: "Get the answer that helps 9 of 10 with the two pairs from the start and all 7 rounds: open Change it" }, ok: x => x.end && x.inp.rounds === 7 && x.inp.pairs.join() === "1,2" && x.s.n === BEST, by: { inp: { pairs: [1, 2], rounds: 7, rule: .3 } } },
      { n: { e: "Choose pairs that teach the machine: the less salt, the better", c: "Choose pairs that teach the reward model: the shorter, the better" }, ok: x => x.end && x.s.n === 1, by: { inp: { pairs: [6, 7], rounds: 7, rule: 0 } } },
    ],
    think: ["Ask where the score comes from. <b>A judge is only as good as the comparisons it has learned from</b>, and training leads away from them.", "Three things help: compare the new answers too and train the judge again, take points off for moving away (the KL penalty), or stop early. For all three, people have to keep looking.", "Say what each stage gives. Pretraining: language and knowledge. SFT: what a good answer looks like. Preference training: what people choose, and that's not always what is true.", "DPO needs no judge: the model learns from the pairs directly. But it, too, knows only what people have compared."],
    life: ["A school that's judged only by its exam marks may teach for the exam, and for nothing else.", "An app that gets points for every minute you stay learns to keep you there, not to make you happy.", "A cleaning robot that gets points for picking up dust could drop it and pick it up again."],
    map: [["The thousands of recipes that the robot has read", "Pretraining"], ["Its first recipe, with 2 spoons", "The model after SFT, the reference: <code>START</code>"], ["The guests choose between two soups", "Human preferences: <code>pairs</code>"], ["The machine that gives points", "The reward model: <code>train</code> and <code>reward</code>"], ["A round of practice", "Policy optimisation, PPO for example: <code>improve</code>"], ["Points off for leaving the recipe", "The KL penalty, with its weight <code>BETA</code>"], ["Many points for a soup that nobody eats", "Reward hacking"], ["The guests taste the new soup", "An evaluation by people"]],
    limit: "Here, one number stands for a whole answer: the salt, or how many sentences it has. A real reward model is a neural network that reads every word. For answers that are unlike all the compared ones, it's hard to say what it will do: ours goes by the nearest comparison. Real training doesn't jump from one answer to the next. It changes, bit by bit, how likely each next word is, and the KL penalty measures how far these chances have moved. People also disagree with each other, so real pairs don't all point the same way. The guests and all numbers are invented, and it doesn't always end this badly.",
    py: ({ pairs, rounds }) => `pairs = [${pairs.map(k => `(${pairOf(k).join(", ")})`).join(", ")}]
model = train(pairs)
points = [reward(model, m) for m in range(1, 10)]
if BETA: improve(model, START)
RESULT = [rlhf(pairs, ${rounds}), points]`,
  });
})();
// ==== llm.finetune ====
// LoRA in small: strips of paper around a price board that nobody may paint, whose numbers are multiplied and added to the prices, with one pair of strips for each pattern, found by hand or by training.
(() => {
  const co = t => `<code>${t}</code>`, W = [[2, 3, 4, 3], [4, 6, 7, 6], [6, 9, 10, 8], [7, 11, 13, 11], [9, 13, 16, 13]], ROWS = [0, 1, 2, 3, 4], COLS = [0, 1, 2, 3], CELLS = ROWS.flatMap(r => COLS.map(c => [r, c])), RATE = .09, START_A = [[-.2, .3, .5, -.8], [-.3, .6, .4, .7]];
  // what can stand at the side: for each waffle, the same for every order, only for 5 waffles, only for 1 waffle
  const SIDE = [[1, 2, 3, 4, 5], [1, 1, 1, 1, 1], [0, 0, 0, 0, 1], [1, 0, 0, 0, 0]], THE = ["plain waffles", "the nuts", "the fruit", "the jam"], HEAD = ["plain", "nuts", "fruit", "jam"], PIC = ["plate", "nuts", "fruit", "jar"];
  const WISH = [{ e: "nuts", se: "+2 a waffle", c: "col 1", sc: "+2 … +10", side: 0, top: [0, 2, 0, 0] }, { e: "fruit", se: "+1 a waffle", c: "col 2", sc: "+1 … +5", side: 0, top: [0, 0, 1, 0] }, { e: "box", se: "+1 for 5", c: "row 4", sc: "+1 each", side: 2, top: [1, 1, 1, 1] }, { e: "cup", se: "+1 for jam", c: "col 3", sc: "+1 each", side: 1, top: [0, 0, 0, 1] }];
  const LOOK = [11, 8, 11], FRESH = [14, 15], TRAIN = [18, 19, 20, 11, 8, 20, 21, 22, 23, 24];
  // the program itself
  const delta = (ad, r, c) => ad.reduce((t, p) => t + p.b[r] * p.a[c], 0), output = (ad, r, c) => W[r][c] + delta(ad, r, c), want = (ws, r, c) => ws.reduce((t, w) => t + SIDE[WISH[w].side][r] * WISH[w].top[c], W[r][c]), fresh = rank => START_A.slice(0, rank).map(a => ({ b: [0, 0, 0, 0, 0], a: a.slice() }));
  const train = (ad, ws, rounds) => { for (let t = 0; t < rounds; t++) for (const [r, c] of CELLS) { const miss = want(ws, r, c) - output(ad, r, c); for (const p of ad) { const old = p.b[r]; p.b[r] += RATE * miss * p.a[c]; p.a[c] += RATE * miss * old; } } };
  const on = s => s.off ? [] : s.pairs, missing = (s, r, c) => want(s.wish, r, c) - output(on(s), r, c), isBad = v => Math.abs(v) >= .05, wrong = s => CELLS.filter(([r, c]) => isBad(missing(s, r, c))), changed = s => CELLS.filter(([r, c]) => isBad(delta(on(s), r, c))), worst = s => Math.max(...CELLS.map(([r, c]) => Math.abs(missing(s, r, c))));
  const f1 = v => String(+v.toFixed(1)).replace("-", "−"), plus = v => (v > 0 ? "+" : "") + f1(v), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], kind = b => SIDE.findIndex(p => p.join() === b.join()), whole = s => s.pairs.every(p => p.b.concat(p.a).every(Number.isInteger)), patterns = ws => new Set(ws.map(w => WISH[w].side)).size;
  const left = s => { const n = wrong(s).length; return n ? [n === 1 ? "Now 1 price is wrong." : `Now ${n} prices are wrong.`, n === 1 ? "Now 1 output is wrong." : `Now ${n} outputs are wrong.`] : ["All 20 prices are right.", "All 20 outputs are right."]; };
  const pyPairs = ad => `[${ad.map(p => `(${JSON.stringify(p.b)}, ${JSON.stringify(p.a)})`).join(", ")}]`;
  // after every change: what Python has to do as well, and what must come out
  const log = (s, line) => { if (line) s.ops.push(line); s.ops.push(`RESULT.append(look(${s.off ? "[]" : "ad"}, want))`); s.res.push([CELLS.reduce((t, [r, c]) => t + output(on(s), r, c), 0), wrong(s).length]); };
  const lay = s => log(s, `ad = ${pyPairs(s.pairs)}`), wishes = s => log(s, `want = festival(${JSON.stringify(s.wish)})`), learn = (s, n) => { train(s.pairs, s.wish, n); s.rounds += n; log(s, `train(ad, cases(want), ${n})`); }, renew = (s, k) => { s.pairs = fresh(k); s.rounds = 0; log(s, `ad = new_adapter(${k})`); };

  function show(inp, add) {
    const ws = inp.wish, G = [...new Set(ws.map(w => WISH[w].side))], s = { wish: ws.slice(), pairs: [], off: false, look: null, rounds: 0, ops: [], res: [] }, k = Math.min(2, G.length), has = w => ws.includes(w);
    wishes(s); const n0 = wrong(s).length;
    add(null, s, `The board shows the prices in town, for 1 to 5 waffles. At the festival, ${n0} of them are wrong: a red frame says how much is missing. But nobody may paint over the board.`, `${co("W")} is a small piece of a trained model. For the new job, ${n0} of its 20 outputs are wrong. Full fine-tuning would change ${co("W")} itself. LoRA leaves it as it is: it's frozen.`);
    s.pairs = [{ b: SIDE[G[0]].slice(), a: [0, 0, 0, 0] }]; lay(s);
    add(LOOK, s, "So you lay two strips of paper around the board. Now a price is: what's painted, plus the number at the side times the number on top. On top it's still 0, so nothing has changed.", `LoRA adds a product to ${co("W")}: ${co("b[row] * a[col]")}. ${co("b")} is a column of its matrix B, and ${co("a")} is a row of A. One of the two starts at 0, so at first all outputs are the old ones.`);
    // the first pair, number by number
    const first = ws[0], [p] = s.pairs, col = first === 2 ? 0 : WISH[first].top.findIndex(v => v), v = WISH[first].top[col], r = first === 2 ? 4 : 2, more = ROWS.map(i => p.b[i] * v);
    p.a[col] = v; s.look = [0, r, col]; lay(s);
    const Q1 = { q: { e: `You write just one number: ${v}, above ${THE[col]}. How many prices change?`, c: `You change just one number: a[${col}] = ${v}. How many of the 20 outputs change?` }, opts: ["1", "5", "20"], a: first === 2 ? 0 : 1,
      why: first === 2 ? { e: "At the side, only the last number isn't 0. And everything times 0 is 0, so only the price for 5 waffles changes.", c: "Only b[4] isn't 0. And everything times 0 is 0, so only row 4 of this column changes." } : first === 3 ? { e: "The number on top is multiplied by each number at the side. There it's always 1, so every price in this column gets 1 more.", c: "a[3] is multiplied by every b[row]. They're all 1, so the whole column gets 1 more." } : { e: "The number on top is multiplied by each number at the side. So the whole column changes, and each price by a different amount.", c: `a[${col}] is multiplied by every b[row]. So the whole column changes, and each row by a different amount.` } };
    if (first === 2) {
      add(LOOK, s, `Only one price is new: for 5 plain waffles, ${W[4][0]} is painted, and 1 × 1 is added. In the other rows it says 0 at the side, and 0 × 1 is 0.`, `Only one output is new: ${co("W[4][0] + b[4] * a[0]")} is ${W[4][0]} + 1 * 1 = ${W[4][0] + 1}. In the other rows ${co("b")} is 0, and 0 * 1 is 0.`, Q1);
      p.a = [1, 1, 1, 1]; s.look = null; lay(s);
      add(LOOK, s, "The box costs the same with every topping, so you write 1 above the other three as well. Now the whole last row costs 1 more, and nothing else has changed.", `All four ${co("a[col]")} are 1 now. So ${co("delta")} is 1 in the whole of row 4, and 0 everywhere else.`);
    } else {
      add(LOOK, s, `One number on paper, and five prices are new: ${first === 3 ? "each gets 1 more" : `${and(more)} more`}. For example, 3 waffles: ${W[2][col]} is painted, and ${p.b[2]} × ${v} is added. That makes ${output(s.pairs, 2, col)}.`, `One number, and five outputs are new: ${co("delta")} is ${first === 3 ? "1 for each of the five rows" : and(more)}. For row 2 it's ${co(`W[2][${col}] + b[2] * a[${col}]`)}, so ${W[2][col]} + ${p.b[2]} * ${v} = ${output(s.pairs, 2, col)}.`, Q1);
      if (first === 0 && has(1)) { p.a[2] = 1; s.look = [0, null, 2]; lay(s); add(LOOK, s, "A 1 above the fruit does the same there, but half as much. One strip at the side is enough for both, because both cost more for each waffle.", `${co("a[2] = 1")} does the same for column 2, but half as much. Both columns use the same ${co("b")}, so they grow in the same steps.`); }
    }
    // another pattern: the same pair can't do it, a second pair can
    if (G.length > 1) {
      const keep = s.pairs.map(q => ({ b: q.b.slice(), a: q.a.slice() })), box = G[1] === 2, per = has(0) ? "the nuts" : "the fruit", perC = has(0) ? 1 : 2, no = { e: "No: with one pair it can't work", c: "No: one pair can't do both" };
      if (box) p.b[4] = 6; else p.a[3] += 1; s.look = box ? [0, 4, null] : [0, null, 3]; lay(s);
      const [e, c, q, opts, why] = box ? [`Try it with 6 at the side. ${has(1) ? `The fruit is right then, but ` : "Then "}${has(0) ? "nuts get 12 more instead of 11, and " : ""}plain waffles get 6 × 0, so nothing. One pair can only do one pattern: the same steps in each column, bigger or smaller.`,
        `Try ${co("b[4] = 6")}. ${has(1) ? "Column 2 is right then, but " : "Then "}${has(0) ? "column 1 gets 12 more instead of 11, and " : ""}column 0 gets 6 * 0, so nothing. One pair has <b>rank 1</b>: every column of ${co("delta")} is the same ${co("b")}, only scaled.`,
        { e: "5 waffles come in a box, so every order of 5 costs 1 more. Can the same two strips do that as well?", c: "Every output in row 4 needs 1 more. Can the same b and a do that as well?" }, [{ e: "Yes: write 6 at the side instead of 5", c: "Yes: set b[4] to 6" }, { e: "Yes: write 1 more above every topping", c: "Yes: add 1 to every a[col]" }, no],
        { e: "6 at the side does nothing for plain waffles, because 6 × 0 is still 0. And 1 more on top changes all five rows, not only the last.", c: "b[4] = 6 does nothing for column 0, because 6 * 0 is still 0. And a bigger a[col] changes all five rows, not only row 4." }]
        : G[0] === 0 ? ["Try it with 1 above the jam. For 1 waffle that's right, but 5 waffles get 5 more, because the strip at the side counts the waffles. One pair can only do one pattern: the same steps in each column, bigger or smaller.",
          `Try ${co("a[3] = 1")}. Row 0 is right then, but row 4 gets 5 more, because ${co("b[4]")} is 5. One pair has <b>rank 1</b>: every column of ${co("delta")} is the same ${co("b")}, only scaled.`,
          { e: "Jam comes in a small cup: 1 more for each order, however many waffles. Can the same two strips do that as well?", c: "Every output in column 3 needs 1 more. Can the same b and a do that as well?" }, [{ e: "Yes: write 1 above the jam", c: "Yes: set a[3] to 1" }, { e: "Yes: write 1 everywhere at the side", c: "Yes: set every b[row] to 1" }, no],
          { e: `1 above the jam gives 1, 2, 3, 4 and 5 more, because the strip at the side counts the waffles. And with other numbers at the side, ${per} would be wrong.`, c: `a[3] = 1 gives 1, 2, 3, 4 and 5 more, because that's what b says. And with another b, column ${perC} would be wrong.` }]
        : ["Try it with 2 above the jam. For 5 waffles that's right, but the other rows get 0 × 2, so nothing. One pair can only do one pattern: here, everything it adds is in the last row.",
          `Try ${co("a[3] = 2")}. Row 4 is right then, but the other rows get 0 * 2, so nothing. One pair has <b>rank 1</b>: every column of ${co("delta")} is the same ${co("b")}, only scaled.`,
          { e: "Jam comes in a small cup: 1 more for each order, however many waffles. Can the same two strips do that as well?", c: "Every output in column 3 needs 1 more. Can the same b and a do that as well?" }, [{ e: "Yes: write 2 above the jam", c: "Yes: set a[3] to 2" }, { e: "Yes: write 1 everywhere at the side", c: "Yes: set every b[row] to 1" }, no],
          { e: "2 above the jam only helps the order of 5: in the other rows it says 0 at the side. And with 1 everywhere at the side, every order would pay for the box.", c: "a[3] = 2 only helps row 4, because b is 0 everywhere else. And with 1 in every b[row], all rows would get what only row 4 needs." }];
      add(LOOK, s, e, c, { q, opts, a: 2, why });
      s.pairs = keep; const w = ws.find(x => WISH[x].side === G[1]); s.pairs.push({ b: SIDE[G[1]].slice(), a: WISH[w].top.slice() }); s.look = [1, null, null]; lay(s);
      const [le, lc] = left(s), third = G.length > 2;
      add(LOOK, s, `So you ${box ? "write the 5 again" : "rub that out"}, and lay a second pair around the board. ${box ? "At its side it says 1 only for 5 waffles, and on top 1 everywhere" : "At its side it says 1 for every order, and on top 1 for the jam"}. Both pairs are added. ${third ? "Now the box is paid for." : le}`, `So ${box ? co("b[4]") + " is 5 again" : co("a[3]") + " goes back"}, and the adapter gets a second pair: that's <b>rank 2</b>. Its ${co("b")} is ${co(`[${SIDE[G[1]].join(", ")}]`)}, its ${co("a")} is ${co(`[${WISH[w].top.join(", ")}]`)}. ${co("delta")} adds both products. ${third ? "Row 4 is done." : lc}`);
      if (third) { s.look = null; add(null, s, "But the cup is a third pattern: 1 more for jam, however many waffles. Neither pair can do that, so 5 prices stay wrong. Three patterns need three pairs.", `But column 3 needs a third pattern: 1 more in every row. Neither pair can do that, so 5 outputs stay wrong. Three patterns need <b>rank 3</b>.`); }
    }
    // what it costs, and who finds the numbers
    s.look = null; const m = 9 * k;
    add(null, s, `You've written ${m} numbers on paper, and none on the board. Here, that's ${k === 1 ? "not even half of 20" : "hardly less than 20"}. But a board with 1,000 rows and 1,000 columns has a million prices, and a pair of strips only 2,000 numbers.`, `The adapter has rank * (5 + 4) = ${m} numbers, and ${co("W")} has 20. For a matrix of 1,000 × 1,000, it's ${k === 1 ? "2,000" : "4,000"} instead of a million. Only these are trained, and that takes far less memory.`);
    const own = s.pairs; renew(s, k);
    add(FRESH, s, "But nobody has to work these numbers out. You take new strips, with any numbers on top and 0 at the side. Then somebody calls out order after order, each with its right price.", `But nobody chooses these numbers by hand. ${co("new_adapter")} puts random numbers into ${co("a")} and 0 into ${co("b")}. Then come the examples: a row, a column and the wanted output.`);
    learn(s, 10); const w1 = wrong(s).length;
    add(TRAIN, s, `When a price is wrong, the numbers behind it are changed a little, so that it gets closer. After 10 rounds through all the orders, ${w1 ? `${w1 === 1 ? "1 price is" : w1 + " prices are"} off, ${worst(s) < 1 ? "but only " : ""}by about ${f1(worst(s))} at most` : "every price is right (rounded). The strips say other numbers than yours, but added up they do the same"}.`, `${co("train")} looks at the miss, and moves ${co("b[row]")} and ${co("a[col]")} a little, so that it gets smaller. That's gradient descent. After 10 rounds, ${w1 ? `${w1 === 1 ? "1 output is" : w1 + " outputs are"} off, ${worst(s) < 1 ? "but only " : ""}by about ${f1(worst(s))} at most` : "every output is right (rounded), with other numbers than ours"}.`);
    if (w1) {
      while (wrong(s).length && s.rounds < 60) learn(s, 10); const w2 = wrong(s).length;
      add(TRAIN, s, w2 ? `After ${s.rounds} rounds, ${w2} prices are still off, by about ${f1(worst(s))} at most. More rounds can't put them all right: two pairs can't do three patterns, whatever numbers are on them.` : `After ${s.rounds} rounds, every price is right (rounded). The strips say other numbers than yours. But added up, their products are the same.`, w2 ? `After ${s.rounds} rounds, ${w2} outputs are still off, by about ${f1(worst(s))} at most. More rounds can't put them all right: with rank 2, there's no way to do three patterns.` : `After ${s.rounds} rounds, every output is right (rounded). ${co("b")} and ${co("a")} aren't the numbers that we chose. But their products add up to the same ${co("delta")}.`);
    }
    s.off = true; log(s);
    add(LOOK, s, "You take the strips off, and it's the town's board again. For another place, you lay other strips around it. They're so small that you can keep a whole drawer full of them.", `Without the adapter, it's exactly the base model again. So one base can serve many jobs, each with its own small adapter. For fifty customers, you don't have to store fifty models.`,
      { q: { e: "The festival is over, and tomorrow the stand is back in town. What do you do?", c: "Another user needs the model as it was before. What do you do?" }, opts: [{ e: "Work out the old prices and write them down", c: "Train it back with the old examples" }, { e: "Take the strips off", c: "Leave the adapter out" }, { e: "Let the strips learn the old prices", c: "Train a second adapter that undoes the first" }], a: 1, why: { e: "Nobody has painted over the board. The old prices have been under there all the time.", c: "W is frozen, so training has never changed it. Without the adapter, output gives exactly the old values." } });
    s.off = false; s.pairs = own; s.rounds = 0; const extra = k === 1; if (extra) s.pairs.push({ b: SIDE[G[0] === 2 ? 0 : 2].slice(), a: [0, 0, 0, 0] }); lay(s); const n = wrong(s).length;
    add(null, s, n ? `It's your turn. With two pairs, ${n} prices stay wrong. So press a wish to take it off the list, and then put the others right.` : `It's your turn${extra ? ", and here's a second pair, still with 0 on top" : ""}. Press a wish to change it. Then find the numbers that put the red prices right.`, n ? `It's your turn. With rank 2, ${n} outputs stay wrong. So press a column or the row to take a wish away, and then put the others right.` : `It's your turn${extra ? `, and here's a second pair, with ${co("a")} still 0` : ""}. Press a column or the row to change what the examples want. Then find ${co("b")} and ${co("a")} that put the outputs right.`);
    return s;
  }

  // the learner presses something
  function press(s, key, add) {
    const [x, ...rest] = key, nth = k => k ? " of the second pair" : " of the first pair"; s.look = null;
    if (key === "wipe") {
      const old = !whole(s); s.pairs.forEach((p, k) => { p.a = [0, 0, 0, 0]; if (kind(p.b) < 0) p.b = SIDE[k ? 2 : 0].slice(); }); s.rounds = 0; lay(s); const n = wrong(s).length;
      return add(LOOK, s, `${old ? "You take new strips, with whole numbers at the side and only 0 on top." : "You rub out all the numbers on top."} Everything times 0 is 0, so these are the prices of the town again. ${n ? `At the festival, ${n === 1 ? "1 of them is" : n + " of them are"} wrong.` : "With no wishes, all of them are right."}`, `Every ${co("a[col]")} is 0 now${old ? `, and ${co("b")} is whole numbers again` : ""}. So ${co("delta")} is 0 everywhere, and ${co("output")} gives what is in ${co("W")}. ${n ? `For the new job, ${n === 1 ? "1 output is" : n + " outputs are"} wrong.` : "The examples want nothing else, so all of them are right."}`);
    }
    if (key === "learn") {
      const start = !s.rounds; if (start) renew(s, 2); learn(s, 10); const n = wrong(s).length, stuck = n && patterns(s.wish) > 2, off = n === 1 ? "1 price is" : n + " prices are", offC = n === 1 ? "1 output is" : n + " outputs are", by = "about " + f1(worst(s));
      const why = stuck && s.rounds >= 30 ? [" More rounds can't put them all right: two pairs can't do three patterns.", " More rounds can't put them all right: rank 2 can't do three patterns."] : ["", ""];
      return add(start ? FRESH.concat(TRAIN) : TRAIN, s, `${start ? "New strips: any numbers on top, 0 at the side. All 20 orders are called out with their right prices, 10 times, and the numbers change a little each time." : "The orders are called out 10 more times, and the numbers go on changing, a little each time."} ${n ? `After ${s.rounds} rounds, ${off} off, by ${by} at most.${why[0]}` : `After ${s.rounds} rounds, every price is right (rounded).`}`,
        `${start ? `${co("new_adapter")} starts with a random ${co("a")} and 0 in ${co("b")}. Then ${co("train")} goes through the 20 examples, 10 times.` : `${co("train")} goes on from here, for 10 more rounds.`} ${n ? `After ${s.rounds} rounds, ${offC} off, by ${by} at most.${why[1]}` : `After ${s.rounds} rounds, every output is right (rounded).`}`);
    }
    if (x === "w") {
      const w = +rest[0], put = !s.wish.includes(w); s.wish = [0, 1, 2, 3].filter(i => i === w ? put : s.wish.includes(i)); s.rounds = 0; wishes(s); const n = wrong(s).length;
      const E = [["Now the festival wants 2 more for each waffle with nuts.", "Now nuts cost the same as in town."], ["Now the festival wants 1 more for each waffle with fruit.", "Now fruit costs the same as in town."], ["Now 5 waffles come in a box: 1 more, whatever is on them.", "Now there's no box for 5 waffles any more."], ["Now jam comes in a small cup: 1 more for each order with jam.", "Now there's no cup for the jam any more."]][w][put ? 0 : 1];
      const C = [["Now column 1 needs 2 more in row 0, 4 more in row 1, and so on.", "Now column 1 is to stay as in W."], ["Now column 2 needs 1 more in row 0, 2 more in row 1, and so on.", "Now column 2 is to stay as in W."], ["Now every output in row 4 needs 1 more.", "Now row 4 needs nothing extra any more."], ["Now every output in column 3 needs 1 more.", "Now column 3 is to stay as in W."]][w][put ? 0 : 1];
      return add(null, s, `${E} ${n ? `With these strips, ${n === 1 ? "1 price is" : n + " prices are"} wrong.` : "And that's what the strips say: all 20 prices are right."}`, `${C} ${n ? `With this adapter, ${n === 1 ? "1 output is" : n + " outputs are"} wrong.` : "That's what the adapter does: all 20 outputs are right."}`);
    }
    if (x === "t") {
      const [k, c] = rest.map(Number), p = s.pairs[k], v = p.a[c] === 0 ? 1 : p.a[c] === 1 ? 2 : 0, K = kind(p.b); p.a[c] = v; s.rounds = 0; s.look = [k, null, c]; lay(s); const [e, d] = left(s);
      const what = !v ? "Everything times 0 is 0, so there this pair adds nothing any more." : K === 0 ? `The strip at the side counts the waffles, so there this pair adds ${and(ROWS.map(r => p.b[r] * v))}.` : K === 1 ? `At the side it's 1 everywhere, so this pair adds ${v} to each of the five prices.` : K === 2 ? `At the side, only the last number isn't 0, so there this pair adds ${v}, but only for 5 waffles.` : K === 3 ? `At the side, only the first number isn't 0, so there this pair adds ${v}, but only for 1 waffle.` : "It's multiplied by every number at the side, so the whole column changes.";
      return add(LOOK, s, `${v ? `You write ${v} above ${THE[c]}.` : `You rub out the number above ${THE[c]}.`} ${what} ${e}`, `${co(`a[${c}]`)}${nth(k)} is ${v} now. ${v ? `${co("b")} is ${co(`[${p.b.map(f1).join(", ")}]`)}, so it adds ${and(ROWS.map(r => f1(p.b[r] * v)))} to column ${c}.` : `So this pair adds nothing to column ${c} any more.`} ${d}`);
    }
    const k = +rest[0], p = s.pairs[k], K = (kind(p.b) + 1) % 4; p.b = SIDE[K].slice(); s.rounds = 0; s.look = [k, "all", null]; lay(s); const [e, c] = left(s), none = p.a.every(v => !v);
    add(LOOK, s, `At the side, ${k ? "the outer strip" : "the inner strip"} now says ${p.b.join(" ")}: ${["it counts the waffles", "the same for every order, however many waffles", "only orders of 5 waffles change", "only orders of 1 waffle change"][K]}. ${none ? "But on top of it, everything is 0, so it adds nothing yet. " : ""}${e}`, `${co("b")}${nth(k)} is ${co(`[${p.b.join(", ")}]`)} now: ${["row 1 gets twice as much as row 0, and so on", "every row gets the same", "only row 4 changes", "only row 0 changes"][K]}. ${none ? `But its ${co("a")} is all 0, so it adds nothing yet. ` : ""}${c}`);
  }
  const replay = (inp, acts) => { const add = () => 0, s = show(inp, add); for (const a of acts) press(s, a, add); return s; }, flat = s => s.pairs.flatMap(p => p.b.concat(p.a));

  PLAY({
    id: "llm.finetune",
    name: { e: "Nobody may paint the board. How do its prices change?", c: "LoRA: W is frozen. How can its outputs change?" },
    story: { e: "A waffle stand goes to a festival, where other prices count. But back in town, everything on its board must be as before.", c: "A trained model gets a new job. LoRA freezes its matrix W and trains a few extra numbers. Their products are added." },
    task: { e: "Watch how strips of paper change the prices. Then change the wishes and get every price right.", c: "Watch how an adapter changes the outputs. Then change what the examples want, and get all outputs right." },
    press: { e: "Press a number on top or a strip at the side to change it. Press a wish to put it on the list or take it off.", c: "Press a number of a, or a whole b, to change it. Press a col or the row to change what the examples want." },
    watch: { e: "How many prices one number on paper changes, and what one pair of strips can't do.", c: "How many outputs one number changes, and what one pair of b and a can't do." },
    got: { e: "Nobody painted over the board. A few numbers on paper changed many prices, because each one on top is multiplied by all of those at the side. One pair can do one pattern. A second pattern needs a second pair.", c: "W never changed. A few numbers changed many outputs, because each a[col] is multiplied by the whole of b. One pair can do one pattern, and the rank says how many pairs there are." },
    quiz: { q: { e: "A board has 100 rows and 100 columns, so 10,000 prices. How many numbers do you write on one pair of strips?", c: "W has 1,000 × 1,000 weights. How many numbers does LoRA train for it with rank 4?" }, opts: [{ e: "100", c: "4,000" }, { e: "200", c: "8,000" }, { e: "10,000", c: "1,000,000" }], a: 1,
      why: { e: "100 at the side and 100 on top. A board grows by rows times columns, the strips only by rows plus columns. So the bigger the board, the more you save.", c: "4 pairs, each with 1,000 numbers in b and 1,000 in a: 4 × 2,000 = 8,000. That's 0.8% of the million." } },
    keep: true,
    start: { wish: [0, 1, 2] },
    inputs: [{ k: "wish", n: { e: "What the festival wants", c: "What the examples want" }, t: "many", num: true, opts: WISH.map((w, i) => [i, { e: `${w.e} ${w.se}`, c: `${w.c}: ${w.sc}` }]) }],
    fix(n) { n.wish = [0, 1, 2, 3].filter(i => n.wish.includes(i)); return n; },
    check: ({ wish }) => wish.length ? "" : "Choose at least one wish, or there's nothing to change.",
    tries: [
      { n: { e: "All four wishes", c: "Three patterns, only rank 2" }, inp: { wish: [0, 1, 2, 3] } },
      { n: { e: "Only the nuts and the fruit", c: "Only columns 1 and 2" }, inp: { wish: [0, 1] } },
      { n: { e: "The box and the cup", c: "Row 4 and column 3" }, inp: { wish: [2, 3] } },
    ],
    random(r) { const m = 1 + Math.floor(r() * 15); return { wish: [0, 1, 2, 3].filter(i => m >> i & 1) }; },
    hint: { e: "Look at the red frames. Does the missing amount grow with the waffles, is it the same in the whole column, or is it only in one row? That tells you what must stand at the side.", c: "Look at the missing amounts. Do they grow from row to row, are they the same in the whole column, or are they only in one row? That tells you which b you need." },
    code: `W = [[2, 3, 4, 3],  # frozen: 5 rows, 4 columns
     [4, 6, 7, 6],
     [6, 9, 10, 8],
     [7, 11, 13, 11],
     [9, 13, 16, 13]]

def delta(adapter, row, col):  # what the adapter adds
    return sum(b[row] * a[col] for b, a in adapter)

def output(adapter, row, col):
    return W[row][col] + delta(adapter, row, col)

def new_adapter(rank):  # b is 0, a is random
    random_a = [-0.2, 0.3, 0.5, -0.8], [-0.3, 0.6, 0.4, 0.7]
    return [([0] * 5, list(a)) for a in random_a[:rank]]

def train(adapter, examples, rounds, rate=0.09):
    for _ in range(rounds):
        for row, col, wanted in examples:
            miss = wanted - output(adapter, row, col)
            for b, a in adapter:
                old = b[row]
                b[row] += rate * miss * a[col]
                a[col] += rate * miss * old`,
    run: (inp, add) => show(inp, add).res,
    acts: s => [
      { k: "wipe", n: { e: "Rub out the top", c: "Set every a to 0" }, ic: "trash", off: whole(s) && s.pairs.every(p => p.a.every(v => !v)) },
      { k: "learn", n: { e: "Let them learn", c: "train: 10 rounds" }, ic: "brain", off: s.rounds > 0 && !wrong(s).length || s.rounds >= 100 },
    ],
    act: (s, k, add) => press(s, k, add),
    tap: k => ({ act: k }),
    draw(s, { code: C }) {
      const S = [], ad = on(s), H = 258, mid = ad.length ? 0 : 35, X = [35, 0], Y = [35, 0], CX = 90 - mid, CY = 94 - mid, END = 244 - mid, CW = 64, RH = 30, L = s.look || [], bad = wrong(s), any = bad.length > 0 && !s.off;
      const box = (k, x, y, w, h, o) => S.push({ s: "poly", k, pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], ...o }), word = (k, x, y, v, o) => S.push({ s: "text", k, x, y, v, ...o }), next = v => v === 0 ? 1 : v === 1 ? 2 : 0;
      box("board", CX - 20, CY - 24, 276, 174, {});
      ad.forEach((p, k) => {
        const x = X[k], y = Y[k];
        S.push({ s: "poly", k: "L" + k, pts: [[x, y], [346, y], [346, y + 32], [x + 32, y + 32], [x + 32, END], [x, END]], cls: "seen" }); word("x" + k, x + 16, y + 16, "×"); if (C) { word("A" + k, x + 43, y + 16, "a"); word("B" + k, x + 16, 80, "b"); }
        COLS.forEach(c => { box(`a${k}${c}`, CX + c * CW + 2, y + 1, CW - 4, 30, { cls: L[0] === k && (L[2] === c || L[1] === null && L[2] === null) ? "on" : "", tap: `t${k}${c}`, lbl: C ? `a[${c}] is ${f1(p.a[c])}. Press for ${next(p.a[c])}` : `On top of ${THE[c]}: ${f1(p.a[c])}. Press for ${next(p.a[c])}` }); word(`c${k}${c}`, CX + c * CW + 32, y + 16, f1(p.a[c])); });
        ROWS.forEach(r => { box(`b${k}${r}`, x + 1, CY + r * RH, 30, 30, { cls: L[0] === k && (L[1] === r || L[1] === "all" || L[1] === null && L[2] === null) ? "on" : "", tap: "b" + k, lbl: C ? `b is ${p.b.map(f1).join(", ")}. Press for another b` : `The strip at the side says ${p.b.map(f1).join(", ")}. Press for other numbers` }); word(`d${k}${r}`, x + 16, CY + r * RH + 15, f1(p.b[r])); });
      });
      COLS.forEach(c => { if (!C) S.push({ s: "pic", k: "p" + c, pic: PIC[c], x: CX + c * CW + 13, y: CY - 12, r: 19 }); word("h" + c, CX + c * CW + (C ? 32 : 40), CY - 12, C ? "col " + c : HEAD[c]); });
      ROWS.forEach(r => S.push({ s: "line", k: "r" + r, a: [CX - 11, CY + r * RH + 26], b: [CX - 11, CY + r * RH + 26], v: C ? r : r + 1 }));
      S.push({ s: "poly", k: "rule", open: true, pts: [[CX - 20, CY], [CX + 256, CY], [CX - 1, CY], [CX - 1, END]] });
      CELLS.forEach(([r, c]) => {
        const x = CX + c * CW, y = CY + r * RH, v = missing(s, r, c), b = !s.off && isBad(v), look = L.length && L[1] === r && L[2] === c, cls = look ? "on" : b ? "bad" : isBad(delta(ad, r, c)) ? "seen" : null;
        if (cls) box(`f${r}${c}`, x + 1, y + 1, CW - 2, RH - 2, { cls });
        word(`v${r}${c}`, x + (any ? 19 : 32), y + 15, f1(output(ad, r, c)));
        if (b) S.push({ s: "line", k: `m${r}${c}`, a: [x + 46, y + 26], b: [x + 46, y + 26], v: plus(v) });
      });
      const n = bad.length;
      return [
        { t: "scene", k: "board", h: H, down: true, x: [0, 346], y: [0, H - 14], can: C ? "Press a number of a, or a whole b" : "Press a number on top, or a strip at the side", alt: C ? "W with 5 rows and 4 columns, b at the side and a on top" : "A price board for 1 to 5 waffles with four toppings, with strips of paper at the side and on top", shapes: S },
        { t: "cells", k: "wish", cap: s.off ? C ? "What the examples want (the adapter is off)" : "What the festival wants, not the town" : (C ? "What the examples want. " : "What the festival wants. ") + (n ? `Still wrong: ${n} of 20` : C ? "All 20 are right" : "All 20 prices are right"), can: C ? "Press a column or the row" : "Press a wish to change it", items: WISH.map((w, i) => { const y = s.wish.includes(i); return { k: i, v: C ? w.c : w.e, sub: y ? C ? w.sc : w.se : C ? "as in W" : "no extra", cls: y ? "seen" : "dim", tap: s.off ? undefined : "w" + i, lbl: `${C ? w.c : w.e}: ${y ? C ? w.sc : w.se : C ? "as in W" : "no extra"}. Press to ${y ? "take it off the list" : "put it on the list"}` }; }) },
        { t: "vars", k: "sum", more: true, items: C ? [["rank", ad.length], ["trained", 9 * ad.length], ["frozen", 20], ["largest miss", s.off ? "?" : f1(worst(s))]] : [["Numbers on paper", 9 * ad.length], ["Painted over", 0], ["Furthest off", s.off ? "?" : f1(worst(s))]] },
      ];
    },
    goals: [
      { n: { e: "Set the strips so that they change exactly one price", c: "Set the adapter so that it changes exactly one of the 20 outputs" }, ok: x => x.acts.length > 0 && changed(x.s).length === 1, by: { inp: { wish: [0, 1, 2] }, acts: ["wipe", "t13"] } },
      { n: { e: "Set the strips so that they change exactly two prices, in different rows and different columns", c: "Set the adapter so that it changes exactly two outputs, in different rows and different columns" }, ok: x => { const L = changed(x.s); return x.acts.length > 0 && L.length === 2 && L[0][0] !== L[1][0] && L[0][1] !== L[1][1]; }, by: { inp: { wish: [0, 1, 2] }, acts: ["wipe", "t13", "b0", "b0", "b0", "t00"] } },
      { n: { e: "Nuts, fruit and the cup, but no box: get every price right without letting the strips learn", c: "Columns 1, 2 and 3, but not row 4: get every output right without train" }, ok: x => x.acts.length > 0 && !x.s.off && x.s.wish.join() === "0,1,3" && !wrong(x.s).length && whole(x.s), by: { inp: { wish: [0, 1, 2] }, acts: ["w2", "w3", "wipe", "t01", "t01", "t02", "b1", "b1", "b1", "t13"] } },
    ],
    think: ["First ask: must the model <b>know</b> something else, or <b>behave</b> in another way? Facts that change belong in the prompt, or in a search (RAG). Fine-tuning is for a form, a tone, or one fixed kind of task.", "Say why LoRA is cheap: the big matrix is frozen, and only rank × (rows + columns) numbers are trained. The rank says how many different patterns the change can have.", "One base model, and a small adapter for each customer. If there's only one job, you can <b>merge</b>: add the products to the big matrix for good. Then answering costs nothing extra.", "Test twice: the new task, with examples that weren't in the training, and what the model could do before. With the adapter on, it can have become worse at that."],
    life: ["A see-through sheet on a map: the map stays as it is, and today's route is on the sheet.", "A recipe for four, and a note on it: \"everything times two\". One number changes every amount.", "Subtitles for a film: the film stays the same, and every language has its own small file."],
    map: [["The painted board", "The frozen matrix <code>W</code> of the base model"], ["A strip at the side and a strip on top", "One pair in the adapter: <code>b</code>, a column of B, and <code>a</code>, a row of A"], ["Side number times top number", "What <code>delta</code> adds to <code>W</code>"], ["How many pairs there are", "The rank r"], ["Orders called out with their right prices", "The training examples for <code>train</code>"], ["Other strips for another place", "Another adapter for the same base model"], ["Painting the new prices on the board", "Merging the adapter into the model"]],
    limit: "The prices are invented, and the board is tiny. A real matrix has thousands of rows and columns, and a model has many of them. Here, each number on the board is an answer by itself, and we know what it should be. In a real model, nobody knows that for a single number: training sees only example texts, and the model has to do well on new ones too. You choose the strips at the side from four that are ready. In real LoRA, training finds the numbers of both, and their product is also multiplied by a fixed factor, alpha / r. Whole numbers are only there to make it easy to read, and a price counts as right when it's less than 0.05 off.",
    pre: `def festival(ws):
    def more(n, c):
        return (2 * n if 0 in ws and c == 1 else 0) + (n if 1 in ws and c == 2 else 0) + (1 if 2 in ws and n == 5 else 0) + (1 if 3 in ws and c == 3 else 0)
    return [[W[r][c] + more(r + 1, c) for c in range(4)] for r in range(5)]
def cases(want):
    return [(r, c, want[r][c]) for r in range(5) for c in range(4)]
def look(ad, want):
    now = [[output(ad, r, c) for c in range(4)] for r in range(5)]
    return [sum(map(sum, now)), sum(abs(w - now[r][c]) >= 0.05 for r, c, w in cases(want))]`,
    py: (inp, acts) => `RESULT, ad = [], []\n${replay(inp, acts).ops.join("\n")}\nRESULT.append([n for b, a in ad for n in b + a])`,
    out: R => { const s = R.steps[R.steps.length - 1].s; return [...s.res, flat(s)]; },
    tol: 1e-6,
  });
})();
// ==== llm.inference ====
// Static and continuous batching as a carousel that never stops: with one rule all children get on and off together, with the other the next child takes every free seat at once.
(() => {
  const co = t => `<code>${t}</code>`, NE = ["Ada", "Ben", "Cleo", "Dev", "Emil", "Fay", "Gil", "Hana"], NC = [..."ABCDEFGH"], ALL = [0, 1, 2, 3, 4, 5, 6, 7], f1 = v => String(+v.toFixed(1)), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], E = L => and(L.map(i => NE[i])), C = L => and(L.map(i => NC[i])), rd = n => n + (n === 1 ? " round" : " rounds"), st = n => n + (n === 1 ? " step" : " steps"), tk = n => n + (n === 1 ? " token" : " tokens"), ab = (v, say = x => x) => (Math.abs(v * 10 - Math.round(v * 10)) > 1e-9 ? "about " : "") + say(+f1(v));
  const BOARD = [7, 8, 9, 10, 11], RIDE = [12, 13, 14, 15, 16, 17];
  // the program itself. For every request: the step before which it starts, the step after which it's done, its seat, and the step after which the seat is free
  const serve = (T, slots, cont) => {
    const wait = ALL.slice(), start = [], end = [], seat = [], free = []; let batch = [], step = 0, made = 0;
    while (wait.length || batch.some(r => r.left)) {
      if (cont || !batch.some(r => r.left)) {
        for (const r of batch) if (!r.left) free[r.i] = step;
        batch = batch.filter(r => r.left);
        while (wait.length && batch.length < slots) { const i = wait.shift(), k = [0, 1, 2, 3].find(x => !batch.some(r => r.k === x)); batch.push({ i, k, left: T[i] }); start[i] = step; seat[i] = k; }
      }
      step++;
      for (const r of batch) if (r.left) { r.left--; made++; if (!r.left) end[r.i] = step; }
    }
    for (const r of batch) free[r.i] = step;
    return { step, made, start, end, seat, free, waste: step * slots - made, avg: start.reduce((a, b) => a + b, 0) / T.length };
  };
  const both = ({ tickets, seats }) => [serve(tickets, seats, false), serve(tickets, seats, true)];

  PLAY({
    id: "llm.inference",
    name: { e: "The carousel never stops. Why is the queue so long?", c: "Static or continuous batching: who holds up the queue?" },
    story: { e: "Rosa's carousel turns all day without a break. But in front of the gate, the queue hardly moves. What's wrong with her rule?", c: "One GPU serves many requests and is always busy. But new requests wait a long time for their first token." },
    task: { e: "Watch the same children ride under two rules. Then change their tickets: when is the old rule no worse?", c: "Watch the same requests in two kinds of batches. Then change their lengths: when is static no worse?" },
    press: { e: "Press a child to put one more round on its ticket. After 6, it starts again at 1.", c: "Press a request to make its answer one token longer. After 6, it starts again at 1." },
    watch: { e: "The red places: there, a seat goes round for nothing. Count them with each rule.", c: "The red places: there, a slot makes no token. Count them in both kinds of batches." },
    got: { e: "With the old rule, the longest ticket decides when the seats get free. With the new rule, the next child takes a free seat at once. No ride gets faster that way, but the wait can get much shorter.", c: "With static batching, the longest answer decides when the slots get free. With continuous batching, the next request takes a free slot at once. No answer runs faster that way, but the wait can get much shorter." },
    quiz: { q: { e: "Rosa's screen says: \"The carousel was turning 100% of the day.\" What does that tell her about the seats?", c: "A monitor says: \"GPU busy 100% of the time.\" What does that tell you about the batch?" },
      opts: [{ e: "They were all taken, all day", c: "It was full all the time" }, { e: "Not much: it also turns with one child", c: "Not much: one request keeps the GPU busy too" }, { e: "No more children could have had a ride", c: "This GPU couldn't have done any more" }], a: 1,
      why: { e: "Turning isn't the same as being full. She has to count the children who ride, not the hours.", c: "It only says that something was running all the time. How many tokens came out is another number, and that's the one to look at." } },
    start: { tickets: [2, 1, 6, 2, 3, 1, 2, 3], seats: 4 },
    inputs: [
      { k: "tickets", n: { e: "Tickets", c: "tokens" }, t: "list" },
      { k: "seats", n: { e: "Seats", c: "slots" }, t: "range", min: 2, max: 4, step: 1 },
    ],
    check: ({ tickets: T }) => T.length !== 8 ? "Write 8 numbers with commas between them, one for each child or request." : T.some(v => !Number.isInteger(v) || v < 1 || v > 6) ? "Use whole numbers from 1 to 6." : "",
    tries: [
      { n: { e: "Both long tickets in one group", c: "Both long answers in one batch" }, inp: { tickets: [6, 6, 1, 1, 1, 1, 1, 1], seats: 4 } },
      { n: { e: "All tickets are the same", c: "All answers have the same length" }, inp: { tickets: [3, 3, 3, 3, 3, 3, 3, 3], seats: 4 } },
      { n: { e: "One seat less", c: "Only 3 slots" }, inp: { tickets: [2, 1, 6, 2, 3, 1, 2, 3], seats: 3 } },
    ],
    random(r) { const T = ALL.map(() => 1 + Math.floor(r() * 3)); T[Math.floor(r() * 8)] = 5 + Math.floor(r() * 2); if (r() < .5) T[Math.floor(r() * 8)] = 4 + Math.floor(r() * 3); return { tickets: T, seats: 2 + Math.floor(r() * 2.99) }; },
    hint: { e: "The old rule takes as many rounds as the longest tickets of all groups together. So ask yourself: who sits in a group with whom?", c: "Static batching takes as many steps as the longest answers of all batches together. So ask yourself: which requests share a batch?" },
    code: `class Request:
    def __init__(self, name, tokens):
        self.name, self.left, self.first = name, tokens, None

def serve(waiting, slots, continuous):
    batch, step, made = [], 0, 0
    while waiting or any(r.left for r in batch):
        if continuous or not any(r.left for r in batch):
            batch = [r for r in batch if r.left]
            while waiting and len(batch) < slots:
                batch.append(waiting.pop(0))
        step += 1  # one step, however full the batch is
        for r in batch:
            if r.left:
                r.left -= 1  # each one gets one token
                made += 1
                r.first = r.first or step
    return step, made`,
    run(inp, add) {
      const T = inp.tickets, S = inp.seats, [A, B] = both(inp), g1 = ALL.slice(0, S), g2 = ALL.slice(S, 2 * S), t1 = g1.map(i => T[i]), lo = Math.min(...t1), hi = Math.max(...t1), s = { rule: null, t: [0, 0], open: true, late: false, hi: null, end: false };
      const plural = (L, one, more) => L.length === 1 ? one : more, full = S === 2 ? "both" : "all " + S;
      add(null, s, `Eight children want a ride. Each has a ticket for some rounds, but Rosa at the gate can't see how many. Her carousel has only ${S} seats, and turns so slowly that you can get on and off.`, `Eight requests are waiting. The numbers say how long each answer will be, but the server can't know that in advance. There's memory for ${S} at a time, so ${co("slots")} is ${S}.`);
      s.rule = 0; add([6].concat(BOARD), s, `A round takes just as long with one child as with ${S}. So it's good to fill all the seats. Rosa's rule: ${S} get on together. When ${full} are done, they get off, and the next ${S} get on.`, `A step reads all the weights and gives each request in the batch one token. For ${S} requests, that takes hardly longer than for one. With <b>static batching</b>, ${S} start together, and the next ${S} start when ${full} are done.`);
      const done1 = g1.filter(i => T[i] === lo), long = g1.filter(i => T[i] === hi), m2 = Math.max(0, ...t1.filter(v => v < hi)), idle = S - long.length;
      s.open = false; s.t[0] = lo;
      if (lo === hi) add(RIDE, s, `After round ${lo}, ${full} tickets are used up at the same moment. So nobody has to sit there and wait, and no place is wasted.`, `After step ${lo}, ${full} answers are done at the same moment. So no request holds a slot for nothing.`);
      else {
        add(RIDE, s, `After round ${lo}, ${plural(done1, `${E(done1)}'s ticket is`, `the tickets of ${E(done1)} are`)} used up. But the gate stays shut. From now on, ${plural(done1, `${E(done1)}'s seat goes`, "their seats go")} round for nothing, and nobody from the queue can have ${plural(done1, "it", "them")}.`, `After step ${lo}, ${C(done1)} ${plural(done1, "has all its", "have all their")} tokens. But the batch only changes when all its requests are done. From now on, ${plural(done1, "its slot makes", "their slots make")} nothing, and no waiting request can have ${plural(done1, "it", "them")}.`);
        s.t[0] = hi; s.late = true;
        add([7, 8].concat(RIDE), s, `Only ${plural(long, `${E(long)}'s ticket lasts`, `the tickets of ${E(long)} last`)} until round ${hi}. The carousel never stops, so it looks busy. But by now, ${idle} of ${S} seats ${idle === 1 ? "is" : "are"} wasted, and the queue hasn't moved.`, `Only ${C(long)} still ${plural(long, "needs", "need")} tokens, until step ${hi}. The GPU works all the time, so a monitor can say "100% busy". But by now, ${idle} of ${S} slots ${idle === 1 ? "makes" : "make"} nothing, and the queue hasn't moved.`,
          { q: { e: `After round ${m2}, only ${E(long)} still ${plural(long, "has", "have")} rounds left. Who gets on now?`, c: `After step ${m2}, only ${C(long)} still ${plural(long, "needs", "need")} tokens. Which request starts now?` }, opts: [{ e: `The next ${idle === 1 ? "one" : idle} in the queue`, c: `The next ${idle === 1 ? "one" : idle} in the queue` }, { e: "The one with the shortest ticket", c: "The one with the shortest answer" }, { e: "Nobody", c: "None" }], a: 2,
            why: { e: `The rule says: the next ${S} get on when ${full} are done. Until then, the free places can't be used.`, c: `Static batching changes the batch only when all its requests are done. Until then, the idle slots can't be used.` } });
        s.late = false;
      }
      const t2 = g2.map(i => T[i]), lo2 = Math.min(...t2), quick = g2[t2.indexOf(lo2)], many = 8 > 2 * S;
      s.open = true; add(BOARD, s, `Now the gate opens, and ${E(g2)} get on. They've waited ${rd(hi)}${lo2 < hi ? `, and ${NE[quick]} only wants ${lo2}` : ""}.`, `Now ${C(g2)} start. They've waited ${st(hi)}${lo2 < hi ? `, and ${NC[quick]} needs only ${tk(lo2)}` : ""}.`);
      const all = S * A.step; s.t[0] = A.step;
      add(RIDE.concat(18), s, `${many ? "So it goes on, group after group. " : ""}After round ${A.step}, everybody has had a ride. ${S} seats × ${A.step} rounds make ${all} places, and ${A.waste ? A.waste : "not one"} of them went round for nothing. On average, a child waited ${ab(A.avg, rd)} before getting on.`, `${many ? "So it goes on, batch after batch. " : ""}After step ${A.step}, all answers are done. ${S} slots * ${A.step} steps make ${all} places in the batch, and ${A.waste ? `${A.waste} of them made no token` : "every one of them made a token"}. On average, a request waited ${ab(A.avg, st)} before it started.`);
      // the same queue with the other rule
      s.rule = 1; add([6].concat(BOARD), s, "The next day, the same children come with the same tickets. But Rosa has a new rule: after every round, whoever is done gets off, and the next one gets on.", `Now the same requests again, with <b>continuous batching</b>: before every step, whoever is done leaves the batch, and the next one takes the slot.`);
      const on1 = ALL.filter(i => B.start[i] === lo), same = lo === hi;
      s.t[1] = lo;
      add(RIDE.concat(BOARD), s, same ? `After round ${lo}, ${full} get off, and the next ${S} get on. Their tickets were the same, so it's just like the day before.` : `After round ${lo}, ${E(done1)} ${plural(done1, "gets", "get")} off, and ${E(on1)} ${plural(on1, "gets", "get")} on at once. The day before, ${plural(on1, E(on1), "they")} had to wait ${rd(hi)} for that.`,
        same ? `After step ${lo}, ${full} leave the batch, and the next ${S} start. Their answers were equally long, so it's the same as with static batching.` : `After step ${lo}, ${C(done1)} ${plural(done1, "leaves", "leave")} the batch, and ${C(on1)} ${plural(on1, "takes the slot", "take the slots")} at once. With static batching, ${plural(on1, C(on1), "they")} had to wait ${st(hi)}.`);
      const tq = B.start[7], lastOn = ALL.filter(i => B.start[i] === tq), still = g1.filter(i => B.end[i] > tq);
      if (tq > lo) { s.t[1] = tq; add(RIDE.concat(BOARD), s, `Whenever a seat gets free, the next child takes it. After round ${tq}, ${E(lastOn)} ${plural(lastOn, "gets", "get")} on, and the queue is empty.${still.length ? ` ${E(still)} ${plural(still, "is", "are")} still riding, but nobody has to wait for that any more.` : ""}`, `Whenever a slot gets free, the next request takes it. After step ${tq}, ${C(lastOn)} ${plural(lastOn, "starts", "start")}, and ${co("waiting")} is empty.${still.length ? ` ${C(still)} ${plural(still, "is", "are")} still running, but no request has to wait for that.` : ""}`); }
      const ideal = Math.ceil(B.made / S), last = B.end.lastIndexOf(B.step), save = A.step - B.step, allB = S * B.step;
      s.t[1] = B.step;
      add(RIDE.concat(18), s, `After round ${B.step}, everybody has had a ride${save ? `, ${rd(save)} earlier than the day before` : ", just like the day before"}. ${B.waste ? `${save ? "Only " : ""}${B.waste} of ${allB} places went round for nothing, ${save ? "and" : "but"} by then, the queue was already empty` : "Not one place went round for nothing"}.`, `After step ${B.step}, all answers are done${save ? `, ${st(save)} earlier than with static batching` : ", just like with static batching"}. ${B.waste ? `${save ? "Only " : ""}${B.waste} of ${allB} places made no token, ${save ? "and" : "but"} by then, ${co("waiting")} was already empty` : "Every place in the batch made a token"}.`,
        new Set([ideal, B.step, A.step]).size < 3 ? null : { q: { e: `All tickets together have ${B.made} rounds, and there are ${S} seats. After which round is everybody done this time?`, c: `All answers together have ${B.made} tokens, and there are ${S} slots. After which step is everything done this time?` }, opts: [String(ideal), String(B.step), String(A.step)], a: 1,
          why: { e: `${ideal} would need full seats up to the end. But when the queue is empty, free seats stay empty, and ${NE[last]}'s ticket goes on until round ${B.step}.`, c: `${ideal} would need a full batch up to the end. But when no request is waiting, free slots stay empty, and ${NC[last]} runs until step ${B.step}.` } });
      const X = T.indexOf(Math.max(...T)), less = A.avg - B.avg > 1e-9, pa = ab(A.made / A.step), pb = ab(B.made / B.step);
      s.hi = X; add(null, s, less ? `Every ride is as long as the day before, because the carousel doesn't turn faster. But on average, a child waited ${ab(B.avg, rd)} this time, and not ${ab(A.avg)}. That's what the new rule makes shorter.` : "Every ride is as long as the day before. And with these tickets, nobody waited less either: here, both rules come to the same.",
        less ? `Each request still gets one token per step, so no answer runs faster. But it starts sooner: on average after ${ab(B.avg, st)}, and not after ${ab(A.avg)}. ${pa !== pb ? `And in all, that makes ${pb} tokens per step instead of ${pa}.` : ""}`.trim() : `Each request still gets one token per step, so no answer runs faster. And with these lengths, nobody starts sooner either: here, both kinds of batches come to the same.`,
        { q: { e: `${NE[X]}'s ticket has ${rd(T[X])}. How long was ${NE[X]}'s own ride with the new rule?`, c: `${NC[X]}'s answer has ${tk(T[X])}. How many steps did it take from its first token to its last with continuous batching?` }, opts: [{ e: "Shorter than the day before", c: "Fewer than with static batching" }, { e: "As long as the day before", c: "As many as with static batching" }, { e: "Longer, because others got on and off", c: "More, because others came and went" }], a: 1,
          why: { e: "One round is one round, with both rules. What can get shorter is the time in the queue.", c: "One step is one token for each request, with both. What can get shorter is the wait for the first token." } });
      s.hi = null; s.end = true; s.rule = null;
      const G = []; for (let i = 0; i < 8; i += S) G.push(Math.max(...T.slice(i, i + S)));
      add(null, s, `It's your turn. With the old rule, the longest ticket of each group counts: ${G.join(" + ")} = ${A.step} rounds. The new rule needs ${save ? B.step : B.step + " too"}. Press a child to change its ticket, and compare.`, `It's your turn. With static batching, the longest answer of each batch counts: ${G.join(" + ")} = ${A.step} steps. Continuous batching needs ${save ? B.step : B.step + " too"}. Press a request to change its length, and compare.`);
      return [A, B].map(x => [x.step, x.made, x.start.map(v => v + 1)]);
    },
    draw(s, { inp, code: K }) {
      const T = inp.tickets, S = inp.seats, R = both(inp), Sh = [], N = K ? NC : NE, LH = 20, TOP = 128, HEAD = 28, X0 = 16, W = 330, cols = R[0].step, U = W / cols, word = (k, x, y, v, o) => Sh.push({ s: "text", k, x, y, v, ...o }), small = (k, x, y, v) => Sh.push({ s: "line", k, a: [x, y + 11], b: [x, y + 11], v }), box = (k, x, y, w, h, o) => Sh.push({ s: "poly", k, pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], ...o });
      // where everybody is at this moment
      const r = s.rule === null ? null : R[s.rule], t = r ? s.t[s.rule] : 0, where = i => { if (!r) return "wait"; if (s.open ? r.start[i] > t : r.start[i] >= t) return "wait"; if (s.open ? r.free[i] <= t : r.free[i] < t) return "gone"; return (s.late ? r.end[i] < t : r.end[i] <= t) ? "hold" : "ride"; };
      const CLS = { wait: "", ride: "on", hold: "bad", gone: "seen" };
      // the carousel: a seat for each request on board
      if (K) box("disc", 2, 3, 90, 90, {}); else Sh.push({ s: "circle", k: "disc", x: 47, y: 48, r: 46 });
      if (K) word("mid", 47, 15, "GPU"); else Sh.push({ s: "pic", k: "mid", pic: "knight", x: 47, y: 48, r: 24 });
      for (let k = 0; k < S; k++) { const a = (S === 2 ? Math.PI : -Math.PI / 2) + 2 * Math.PI * k / S, x = !K ? 47 + 29 * Math.cos(a) : S === 3 && k === 2 ? 47 : 27 + 40 * (k % 2), y = !K ? 48 + 29 * Math.sin(a) : S === 2 ? 57 : 41 + 33 * (k >> 1), i = r ? ALL.find(j => r.seat[j] === k && ["ride", "hold"].includes(where(j))) : undefined; Sh.push({ s: "circle", k: "s" + k, x, y, r: 14, cls: i === undefined ? "dim" : CLS[where(i)] }); word("i" + k, x, y, i === undefined ? "" : NC[i]); }
      // the queue
      ALL.forEach(i => { const x = 104 + (i % 4) * 61, y = i < 4 ? 0 : 51, w = where(i), left = r ? Math.max(0, T[i] - (t - r.start[i])) : 0; box("c" + i, x, y, 57, 45, { cls: CLS[w], tap: String(i), lbl: `${N[i]}: ${K ? tk(T[i]) : rd(T[i])}. Press for ${T[i] % 6 + 1}` }); word("n" + i, x + 28.5, y + 15, N[i]); small("w" + i, x + 28.5, y + 31, w === "wait" ? K ? tk(T[i]) : rd(T[i]) : w === "gone" ? "done" : left + " left"); });
      // one row for each seat, one column for each round, for both rules
      const top = i => { const g = Math.floor(i / S) * S, L = T.slice(g, g + S); return i - g === L.indexOf(Math.max(...L)); };
      R.forEach((q, m) => {
        const y = TOP + m * (LH * S + HEAD), n = s.t[m], over = n === q.step, live = s.rule === m && !over, name = K ? ["Static batching", "Continuous batching"][m] : ["Old rule, all together", "New rule, one by one"][m];
        word("h" + m, X0 + W / 2, y - 12, over ? `${name}: ${q.step} ${K ? "steps" : "rounds"}, average wait ${f1(q.avg)}` : live && n ? `${name}: ${K ? "step" : "round"} ${n}` : name);
        const P = []; for (let k = 0; k <= S; k++) { const a = [X0, y + k * LH], b = [X0 + W, y + k * LH]; P.push(...(k % 2 ? [b, a] : [a, b])); } const base = S % 2 ? 0 : cols; for (let c = 0; c <= cols; c++) { const x = X0 + (base ? cols - c : c) * U, a = [x, y + S * LH], b = [x, y]; P.push(...(c % 2 ? [b, a] : [a, b])); }
        Sh.push({ s: "poly", k: "g" + m, open: true, pts: P, cls: "dim" });
        for (let k = 0; k < S; k++) small(`l${m}${k}`, 6, y + k * LH + 9, k + 1);
        for (let k = 0; k < S; k++) {
          const L = ALL.filter(i => q.seat[i] === k && q.start[i] < n).sort((a, b) => q.start[a] - q.start[b]); let at = 0;
          const gap = (a, b) => { if (b > a) box(`x${m}${k}-${a}`, X0 + a * U + 1, y + k * LH + 2, (b - a) * U - 2, LH - 4, { cls: "bad" }); };
          for (const i of L) { const a = q.start[i], b = Math.min(n, q.end[i]), w = (b - a) * U; gap(at, a); box(`b${m}${i}`, X0 + a * U + 1, y + k * LH + 2, w - 2, LH - 4, { cls: s.hi === i || s.end && !m && top(i) ? "on" : "seen" }); word(`v${m}${i}`, X0 + a * U + w / 2, y + k * LH + 10, K || w < 38 ? NC[i] : NE[i]); at = b; }
          gap(at, n);
        }
      });
      const [A, B] = R; const fa = s.t[0] === A.step, fb = s.t[1] === B.step, two = (a, b) => [fa ? a : "?", fb ? b : "?"];
      return [
        { t: "scene", k: "ride", h: TOP + 2 * LH * S + HEAD + 18, down: true, x: [0, 346], y: [0, TOP + 2 * LH * S + HEAD + 4], can: K ? "Press a request to change its length" : "Press a child to change its ticket", cap: K ? "Each row is a slot, each column a step" : "Each row is a seat, each column a round", alt: K ? "The batch, the requests, and which request had which slot at which step" : "The carousel, the children, and who sat on which seat in which round", shapes: Sh },
        { t: "table", k: "sum", more: true, cols: K ? ["", "static", "continuous"] : ["", "Old rule", "New rule"], rows: [
          { k: "r", cells: [K ? "steps" : "Rounds", ...two(A.step, B.step)] }, { k: "w", cells: [K ? "wasted places" : "Wasted places", ...two(A.waste, B.waste)] }, { k: "p", cells: [K ? "tokens per step" : "Children per round", ...two(f1(A.made / A.step), f1(B.made / B.step))] }, { k: "a", cells: [K ? "average wait, steps" : "Average wait, rounds", ...two(f1(A.avg), f1(B.avg))] }, { k: "l", cells: [K ? "longest wait, steps" : "Longest wait, rounds", ...two(Math.max(...A.start), Math.max(...B.start))] }] },
      ];
    },
    tap(k, s, inp) { inp.tickets[+k] = inp.tickets[+k] % 6 + 1; return { inp }; },
    goals: [
      { n: { e: "With exactly one ticket for 6 rounds, make both rules need the same number of rounds", c: "With exactly one answer of 6 tokens, make both kinds of batches need the same number of steps" }, ok: x => { const [A, B] = both(x.inp); return x.end && A.step === B.step && x.inp.tickets.filter(v => v === 6).length === 1; }, by: { inp: { tickets: [2, 1, 1, 2, 3, 1, 2, 6], seats: 4 } } },
      { n: { e: "Make the old rule need at least 5 rounds more than the new one", c: "Make static batching need at least 5 steps more" }, ok: x => { const [A, B] = both(x.inp); return x.end && A.step - B.step >= 5; }, by: { inp: { tickets: [2, 1, 6, 2, 6, 1, 2, 3], seats: 4 } } },
      { n: { e: "Not one red place with the old rule, although the tickets aren't all equal", c: "Not one red place with static batching, although the lengths aren't all equal" }, ok: x => { const [A] = both(x.inp); return x.end && !A.waste && new Set(x.inp.tickets).size > 1; }, by: { inp: { tickets: [2, 2, 2, 2, 3, 3, 3, 3], seats: 4 } } },
    ],
    think: ["Ask what \"busy\" means. One step reads all the weights, for one request or for many. <b>So the first thing to look at is how full the batch is</b>, not whether the GPU is running.", "Keep two numbers apart: the time to the first token, and the tokens per second after that. Continuous batching shortens the wait in the queue. It doesn't make a single answer run faster.", "Memory decides how many slots there are, because each running request keeps its own KV cache. Shorter prompts, fewer bits or memory in small pages make room for more.", "Say how you'd measure: with real prompts, real lengths and many requests at once. An average hides the one that waited longest."],
    life: ["At a hairdresser's with three chairs, nobody waits until all three customers are ready.", "A guided tour starts when the group before is back. In a museum without tours, somebody goes in whenever somebody comes out.", "In a tumble dryer, the thin socks are dry long before the thick towels. But they go round until everything is dry."],
    map: [["The carousel", "The GPU with the model"], ["One round", "One decode step: one new token for each request in the batch"], ["A seat", "A slot in the <code>batch</code>, with memory for one KV cache"], ["Rounds on the ticket", "Tokens in the answer: <code>r.left</code>"], ["The queue at the gate", "<code>waiting</code>, a part of the time to first token"], ["All get on and off together", "Static batching"], ["Whoever is done gets off, the next one gets on", "Continuous batching"]],
    limit: "Here, all requests come at the same moment, and each step takes the same time. In reality, a fuller batch makes a step a bit slower. The prompt of a new request also has to be read first (prefill), and that can hold up the others for a moment. Slots aren't fixed seats either: what counts is memory, and a long prompt needs more of it. Real answers often have hundreds of tokens, not six. The queue and its numbers are invented.",
    py: ({ tickets, seats }) => `RESULT = []
for continuous in (False, True):
    requests = [Request(name, n) for name, n in zip("ABCDEFGH", ${JSON.stringify(tickets)})]
    step, made = serve(requests[:], ${seats}, continuous)
    RESULT.append([step, made, [r.first for r in requests]])`,
  });
})();
