// ==== lld.command ====
{
// Command: every move on a letter sign becomes a card that knows how to do it and how to take it back. Two piles make undo and redo.
(() => {
  const c = x => `<code>${x}</code>`, q = t => `"${t}"`, MAX = 14, FIRST = [["i", 0, "HOT SOUP"], ["d", 0, 4], ["i", 4, "S"], "u", "u", "r", ["i", 0, "NO "]];
  const text = L => L.map(x => x.v).join(""), show = s => text(s.tiles) ? `The sign says ${q(text(s.tiles))}.` : "The sign is empty.";
  const nm = m => m.t === "i" ? { e: `Put in ${m.text}`, c: `Insert(${m.pos}, ${q(m.text)})` } : { e: `Take out ${m.n === 1 ? "1 letter" : m.n}`, c: `Delete(${m.pos}, ${m.n})` };
  const sub = m => m.t === "i" ? { e: m.pos || m.stale ? "at place " + (m.pos + 1) : "", c: "" } : { e: `kept: ${q(text(m.gone))}`, c: `gone=${q(text(m.gone))}` };
  const cut = (L, p, n) => L.slice(0, p).concat(L.slice(p + n)), put = (L, p, X) => L.slice(0, p).concat(X, L.slice(p));
  // tiles keep their number, so they glide back to where they were
  const fresh = (s, X) => X.map(x => s.tiles.some(t => t.k === x.k) ? { k: s.next++, v: x.v } : x);
  const exec = (s, m) => { if (m.t === "i") s.tiles = put(s.tiles, m.pos, fresh(s, m.tiles)); else { m.gone = s.tiles.slice(m.pos, m.pos + m.n); s.tiles = cut(s.tiles, m.pos, m.n); } };
  const back = (s, m) => { s.tiles = m.t === "i" ? cut(s.tiles, m.pos, m.text.length) : put(s.tiles, m.pos, fresh(s, m.gone)); };

  function go(s, op, add, inp, quiz) {
    const once = (k, x) => !quiz || s.asked.includes(k) ? null : (s.asked.push(k), x); s.msg = ""; s.now = null;
    if (op === "u") {
      const m = s.undos[s.undos.length - 1];
      if (!m) { s.msg = "u"; s.log.push("none"); add(null, s, "The Done pile is empty, so there's nothing to take back. Make a move first: press a letter or a button.", `${c("undos")} is empty, so ${c("undo()")} isn't called: ${c("pop()")} on an empty list would be an error. Run a command first.`); return; }
      const ask = m.t === "d" && m.gone.length > 1 && s.tiles.length && s.undos.length === 2 ? once("says", { q: { e: `The top card says "${nm(m).e}", and Nia takes this move back. What will the sign say then?`, c: `undo() is called, and the newest command is ${nm(m).c}. What is doc.s afterwards?` }, opts: [text(s.tiles), text(m.gone) + text(s.tiles), text(m.gone)].map(x => q(x)), a: 1, why: { e: `The letters ${q(text(m.gone))} are noted on the card, so they can go back to their old place.`, c: `The object kept ${q(text(m.gone))} in gone, so undo() can put it back at pos ${m.pos}.` } }) : s.undos.length > 1 ? once("which", { q: { e: "Now Nia wants to go one step back. Which move is taken back?", c: "Now undo() is called. Which command does it undo?" }, opts: [{ e: `The first one: ${nm(s.undos[0]).e}`, c: `The first one: ${nm(s.undos[0]).c}` }, { e: `The newest one: ${nm(m).e}`, c: `The newest one: ${nm(m).c}` }, { e: "All of them", c: "All of them" }], a: 1, why: { e: "The newest card lies on top. The older moves must be left alone, because the newer one was built on them.", c: "pop() takes the last item. Undoing in reverse order is what makes each command fit again." } }) : null;
      s.undos.pop(); back(s, m); s.redos.push(m); s.now = m.k; s.log.push("undo");
      const L = m.t === "d"; add(L ? [9, 10, 25, 26, 11] : [9, 10, 11], s, L ? `The card remembers the letters ${q(text(m.gone))}, so they go back to the right place. The card moves to the other pile, in case Nia changes her mind.` : `The top card says that ${q(m.text)} was put in, so taking it back means taking it out. The card isn't thrown away: it moves to the other pile.`,
        L ? `${c("cmd.undo()")} puts ${c("self.gone")} back at position ${m.pos}. Then the command goes onto ${c("redos")}.` : `${c("cmd.undo()")} cuts ${q(m.text)} out again: each command knows its own opposite. Then it goes onto ${c("redos")}.`, ask); return;
    }
    if (op === "r") {
      const m = s.redos[s.redos.length - 1];
      if (!m) { s.msg = "r"; s.log.push("none"); add(null, s, "The other pile is empty, so there's nothing to do again. Take a move back first, then press Do again.", `${c("redos")} is empty, so ${c("redo()")} isn't called. Call ${c("undo()")} first, then ${c("redo()")} has something to do.`); return; }
      const stale = m.stale; s.redos.pop(); exec(s, m); s.undos.push(m); s.now = m.k; m.stale = false; s.log.push(stale ? "stale" : "redo");
      add(m.t === "d" ? [13, 14, 21, 22, 23, 15] : [13, 14, 15], s, stale ? `The old card still says place ${m.pos + 1}. But the sign has changed since then, so now it reads ${q(text(s.tiles))}. That's why old cards must go.` : `Nia wants it after all, so she follows the card once more. It goes back onto the Done pile, ready to be taken back again.`,
        stale ? `This command was made for an older text. ${c(m.t === "i" ? `pos=${m.pos}` : `pos=${m.pos}, n=${m.n}`)} means something else now, and the result is ${c(q(text(s.tiles)))}.` : `${c("redo()")} calls ${c("execute()")} again: everything it needs is in the object. Then it's back on ${c("undos")}.`); return;
    }
    const [t, pos, x] = op, m = t === "i" ? { t, pos, text: x, tiles: [...x].map(v => ({ v, k: s.next++ })) } : { t, pos, n: x, gone: [] }, old = s.redos.length, first = !s.undos.length && !old; m.k = "c" + s.next++;
    const now = text(s.tiles.slice(pos, pos + x)), note = t === "d" && x > 1 ? once("letters", { q: { e: `Next, Nia takes out ${q(now)}. What must she write on the card, so that this can be taken back later?`, c: `Next: Delete(${pos}, ${x}) runs and cuts out ${q(now)}. What must the object keep, so that undo() works later?` }, opts: [{ e: `Only how many: ${x} letters`, c: `Only pos=${pos} and n=${x}` }, { e: "The letters themselves, and their place", c: "The letters it cuts out, and pos" }, { e: "Nothing, she can read them off the sign", c: "Nothing, they are still in doc.s" }], a: 1, why: { e: "A moment later the letters are gone from the sign. A number alone doesn't say which ones they were.", c: "After the cut, doc.s doesn't hold them any more. This is the last moment at which they can be saved." } }) : null;
    exec(s, m); s.undos.push(m); s.now = m.k; s.log.push(t === "d" && pos === 0 && !s.tiles.length ? "all" + m.n : "run");
    const LX = t === "d" ? [21, 22, 23] : [], what = t === "i" ? `Nia puts in ${q(x)}` : `Nia takes out ${q(text(m.gone))}`;
    if (!old) {
      add([5, ...LX, 6, ...(inp.clear ? [7] : [])], s, t === "d" ? `${what} and <b>notes the letters on the card</b>. Without that note, nobody could put them back later.` : first ? `${what}, and writes a card about it. The card goes onto the Done pile.` : `${what}. Again a card about it lands on top of the pile.`,
        t === "d" ? `${c("execute()")} first saves the letters in ${c("self.gone")}, then cuts them out. Undo will need them.` : first ? `The action is an <b>object</b>: ${c(nm(m).c)}. ${c("run()")} calls its ${c("execute()")} and keeps it in ${c("undos")}.` : `${c("run()")} doesn't know what kind of command it is. It calls ${c("execute()")} and keeps the object.`, note); return;
    }
    const R = s.redos, top = nm(R[R.length - 1]);
    if (!inp.clear) R.forEach(r => { r.stale = true; });
    add([5, ...LX, 6], s, `${what}, a new move with a new card. ${old === 1 ? "But a card is" : `But ${old} cards are`} still lying on the other pile, from before.`, `A new command runs and goes onto ${c("undos")}. ${c("redos")} still holds ${old === 1 ? "one command" : old + " commands"} from before.`, note);
    const ask = once("clear", { q: { e: `${q(top.e)} is still on the other pile. What should happen to it now?`, c: `redos still holds ${top.c}. What should run() do with it?` }, opts: [{ e: "Keep it, you never know", c: "Keep it for later" }, { e: "Throw it away", c: "Clear redos" }, { e: "Put it under the new card", c: "Move it to undos" }], a: 1, why: { e: "It was written for the sign as it was before. On the changed sign, its place would be wrong.", c: "Its position belongs to the old text. After a new command, redo has no clear meaning any more." } });
    if (inp.clear) s.redos = []; s.msg = inp.clear ? "gone" : "kept";
    add(inp.clear ? [7] : null, s, inp.clear ? `So Nia throws ${old === 1 ? "it" : "them"} away. The new move starts a new way forward, and the old one is closed.` : `Nia keeps ${old === 1 ? "it" : "them"} anyway. But an old card was written for the sign as it was before, so its place may be wrong now.`, inp.clear ? `${c("redos.clear()")} empties the pile. Most editors do this: type something after an undo, and redo is gone.` : `This version has no ${c("redos.clear()")}. Call ${c("redo()")} to see what an outdated command does.`, ask);
  }
  const res = s => [text(s.tiles), s.undos.length, s.redos.length];
  // which move a button or a pressed letter stands for, seen from the end of the run
  const move = (s, k) => k === "u" || k === "r" ? k : k === "no" ? ["i", 0, "NO "] : k === "end" ? ["i", s.tiles.length, "!"] : k === "all" ? ["d", 0, s.tiles.length] : ["d", s.tiles.findIndex(t => "t" + t.k === k), 1];
  const valid = (s, k) => k === "u" || k === "r" ? true : k === "no" ? s.tiles.length + 3 <= MAX : k === "end" ? s.tiles.length < MAX : k === "all" ? s.tiles.length > 0 : s.tiles.some(t => "t" + t.k === k);
  const zero = () => ({ tiles: [], undos: [], redos: [], next: 1, now: null, msg: "", asked: [], log: [] });

  PLAY({
    id: "lld.command",
    name: { e: "How do you take back a change?", c: "Undo and redo with command objects" },
    aim: { e: "See how a card for every move lets you go back, and forward again.", c: "See how command objects on two stacks give you undo and redo." },
    link: { e: "Each card is a command: a move written down, with the way to do it and the way back. The two piles are for undo and redo. The chain of responsibility isn't in this picture.", c: "Insert and Delete are commands: objects with execute() and undo(). undos and redos are two stacks of them. The chain of responsibility isn't shown here." },
    story: { e: "Nia's soup bar has a sign with loose letters. She writes a card for each move, so that she can take it back later.", c: `Each change is an <b>object</b> with ${c("execute()")} and ${c("undo()")}. The editor keeps two stacks of them.` },
    task: { e: "Find out which card moves each time, and why some cards are thrown away.", c: "Find out which command moves each time, and why redos is cleared." },
    press: { e: "Press a letter on the sign to take it out.", c: "Press a letter to delete it with a Delete command." },
    watch: ({ clear }) => clear ? { e: "The two piles of cards. Which card moves each time Nia takes something back?", c: `The two stacks. Which command moves on each ${c("undo()")}, and where does it go?` }
      : { e: "The second pile, after a new move. Do the cards on it still fit the sign?", c: `${c("redos")}, after a new command. Do the old commands in it still fit the text?` },
    got: ({ clear }) => clear ? { e: "Every move is kept as a card that says how to do it and how to take it back. The newest card is taken back first, and can be done again. A new move empties the second pile, because its cards may no longer fit.", c: `Every action is an object with ${c("execute()")} and ${c("undo()")}, and two stacks keep them. ${c("undo()")} takes back the newest one, and ${c("redo()")} runs it again. A new command clears ${c("redos")}, because old ones may no longer fit.` }
      : { e: "Every move is kept as a card that says how to do it and how to take it back. But a new move changes the sign, so an old card on the second pile can now hit the wrong place. It should be thrown away.", c: `Every action is an object with ${c("execute()")} and ${c("undo()")}. But a new command changes the text, so an old one in ${c("redos")} can now hit the wrong place. That's why ${c("run()")} should clear ${c("redos")}.` },
    quiz: { q: { e: "At night, the wind blows all the letters off the sign. The cards on the Done pile are still there. How does Nia get the text back?", c: `The editor crashes and starts again with an empty text. The commands in ${c("undos")} were saved in a file. How does it get the text back?` },
      opts: [{ e: "Follow all the cards, newest first", c: "Execute all of them, newest first" }, { e: "Follow all the cards, oldest first", c: "Execute all of them, oldest first" }, { e: "Follow only the newest card", c: "Execute only the newest one" }], a: 1,
      why: { e: "A card holds one move, not the whole text. So she needs them all, in the order in which they happened. Each one was written for the sign that the earlier moves had made.", c: "A command holds one change, not the whole text. So all of them have to run again, in the order in which they ran before. Each one was made for the text that the earlier ones had left." } },
    start: { clear: 1, first: FIRST },
    inputs: [{ k: "clear", n: { e: "Old cards after a new move", c: "run() clears redos" }, t: "pick", num: true, opts: [[1, { e: "Thrown away", c: "Yes" }], [0, { e: "Kept", c: "No" }]] }],
    turn: { inp: { clear: 1, first: [["i", 0, "COLD TEA"], ["d", 0, 5], "u", ["i", 8, "!"], "u"] }, e: "Another sign. Nia takes out the first word and changes her mind. What is on the cards?", c: "Another text: a Delete, an undo, then a new Insert. What is on both stacks each time?" },
    tries: [
      { n: { e: "Take back three moves", c: "Undo three times" }, inp: { clear: 1, first: [["i", 0, "OPEN"], ["i", 4, " NOW"], ["d", 0, 4], "u", "u", "u"] } },
      { n: { e: "Everything out, and back", c: "Delete all, undo" }, inp: { clear: 1, first: [["i", 0, "FISH SOUP"], ["d", 0, 9], "u"] } },
    ],
    random(r) {
      const W = ["PEA ", "HOT ", "NEW ", "BIG "], n = k => Math.floor(r() * k), first = [["i", 0, ["SOUP", "SALAD", "BREAD"][n(3)]]], s = zero(); go(s, first[0], () => { }, { clear: 1 });
      for (let i = 0; i < 6; i++) { const x = r(), len = s.tiles.length, op = x < .3 && s.undos.length ? "u" : x < .5 && s.redos.length ? "r" : x < .7 && len > 1 ? (k => ["d", k, 1 + n(Math.min(4, len - k))])(n(len)) : len + 4 <= MAX ? ["i", 0, W[n(4)]] : "u"; first.push(op); go(s, op, () => { }, { clear: 1 }); }
      return { clear: r() < .7 ? 1 : 0, first };
    },
    hint: { e: "Press a letter on the sign to take it out. Then press Take back and watch the card change piles.", c: `Press a letter to run ${c("Delete(pos, 1)")}. The buttons run other commands, ${c("undo()")} and ${c("redo()")}.` },
    code: ({ clear }) => `class Editor:
    def __init__(self):
        self.s, self.undos, self.redos = "", [], []
    def run(self, cmd):
        cmd.execute()
        self.undos.append(cmd)
        ${clear ? "self.redos.clear()" : "# mistake: redos is not cleared"}
    def undo(self):
        cmd = self.undos.pop()
        cmd.undo()
        self.redos.append(cmd)
    def redo(self):
        cmd = self.redos.pop()
        cmd.execute()
        self.undos.append(cmd)

class Delete:
    def __init__(self, doc, pos, n):
        self.doc, self.pos, self.n = doc, pos, n
    def execute(self):
        s, p, q = self.doc.s, self.pos, self.pos + self.n
        self.gone = s[p:q]      # undo will need it
        self.doc.s = s[:p] + s[q:]
    def undo(self):
        s, p = self.doc.s, self.pos
        self.doc.s = s[:p] + self.gone + s[p:]`,
    run(inp, add) {
      const s = zero();
      add([3], s, "The sign is empty, and so are both piles. Nia could move letters around now, but then she would soon forget how it was before.", `A new ${c("Editor")} has an empty text and two empty stacks. Changing ${c("s")} directly would leave nothing to undo.`);
      for (const op of inp.first) go(s, op, add, inp, true);
      s.msg = ""; s.now = null;
      add(null, s, `${s.redos.some(r => r.stale) ? `${show(s)} An old card is still on the second pile, although it was written for another sign.` : `${show(s)} Each move became a card that can be done and taken back. So Nia could change her mind without a copy of the whole sign.`}`, `${s.redos.some(r => r.stale) ? `${c("redos")} still holds a command that was made for an older text.` : `The editor never looks inside a command, so new kinds need no change in it. Each object knows its own way back.`}`);
      return res(s);
    },
    act(s, key, add, inp, o) {
      let X = o && o.skipped ? "The moves before that were finished first. " : ""; const say = (l, st, e, x, a) => { add(l, st, X + e, X + x, a); X = ""; };
      if (!valid(s, key)) { s.msg = ""; s.now = null; const [e, x] = key[0] === "t" ? ["That letter isn't on the sign any more. Press one that you can see now.", "That letter isn't in the text any more. Press one that you can see now."] : key === "all" ? ["The sign is empty already. Put something in, or press Take back.", `The text is empty, so there's nothing to delete. Insert something, or call ${c("undo()")}.`] : ["The sign is full. Take a letter out first, or press Take back.", `This little sign stops at ${MAX} letters. Delete one first, or call ${c("undo()")}.`]; return say(null, s, e, x); }
      go(s, move(s, key), say, inp);
    },
    acts: (s, { code }) => [{ k: "u", n: { e: "Take back", c: "undo()" }, ic: code ? "" : "back", off: !s.undos.length }, { k: "r", n: { e: "Do again", c: "redo()" }, ic: code ? "" : "fwd", off: !s.redos.length }, { k: "no", n: { e: "Put NO first", c: 'Insert "NO "' }, off: !valid(s, "no") }, { k: "end", more: true, n: { e: "Put ! last", c: 'Insert "!"' }, off: !valid(s, "end") }, { k: "all", more: true, n: { e: "Take all out", c: "Delete all" }, off: !valid(s, "all") }],
    draw(s, { code: C }) {
      const pile = (L, name, empty) => { const T = L.slice(-2).reverse(), more = L.length - T.length; return { n: name + (more ? ` (+${more} below)` : ""), empty, items: T.map(m => { const b = C ? sub(m).c : sub(m).e; return { k: m.k, v: C ? nm(m).c : nm(m).e, ...(b ? { sub: b } : {}), cls: m.stale ? "bad" : m.k === s.now ? "on" : "" }; }) }; };
      return [
        { t: "cells", ...(s.tiles.length > 6 ? {} : { cap: C ? "doc.s" : "The sign" }), can: C ? "doc.s: press a letter to delete it" : "The sign: press a letter to take it out", idx: C ? true : s.tiles.map((_, i) => i + 1), empty: C ? '""' : "no letters yet", items: s.tiles.map((t, i) => ({ v: t.v === " " ? "\u00a0" : t.v, k: "t" + t.k, tap: "t" + t.k, lbl: `Take out ${t.v === " " ? "the space" : t.v} at ${i + 1}` })) },
        { t: "buckets", k: "piles", cols: [
        pile(s.undos, C ? "undos" : "Done", C ? "[]" : "no cards"),
        pile(s.redos, C ? "redos" : "Taken back", s.msg === "gone" ? (C ? "[] cleared" : "thrown away") : C ? "[]" : "no cards")] },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Take at least four letters off at once, then bring them all back with one press", c: "Delete the whole text (4 letters or more), then restore it with one undo()" }, hint: { e: "One button takes out every letter at once. How many cards does that make?", c: "Delete all is one command. How many undo() calls does one command need?" }, how: { e: "It takes out all the letters in one move, so there's only one new card, and every letter is noted on it. That's why one \"Take back\" is enough.", c: "It runs one Delete for the whole text. The object keeps all the letters in gone, so one undo() puts them back." },
        ok: x => { const L = x.s.log, n = L.length; return x.acts.length > 1 && L[n - 1] === "undo" && /^all/.test(L[n - 2]) && +L[n - 2].slice(3) >= 4; }, by: { acts: ["all", "u"] } },
      { n: { e: "Go back until no card is left on Done, then forward again until the other pile is empty", c: "Undo everything until undos is empty, then redo everything" }, hint: { e: "Each press moves one card. How many cards lie on Done?", c: "Each call moves one command. How many are in undos?" }, how: { e: "It presses \"Take back\" once for each of the three cards, until the sign is empty. Then \"Do again\" three times: the moves come back in their first order.", c: "It calls undo() three times, newest first, until the text is empty. Then redo() three times runs them again in the old order." },
        ok: x => { const L = x.s.log.slice().reverse(), n = L.findIndex(a => a !== "redo"); return x.acts.length > 5 && n > 2 && L[n] === "undo" && n === x.s.undos.length && !x.s.redos.length; }, by: { acts: ["u", "u", "u", "r", "r", "r"] } },
      { n: { e: "Find out why old cards must go: keep them, and make one spoil the sign", c: "Don't clear redos, and let an outdated command change the text" }, hint: { e: "Let the old cards be kept after a new move. Which place does the card for S name?", c: "Choose that run() doesn't clear redos. Which pos does the old Insert have?" }, how: { e: "It keeps the old card: \"S\" goes to place 5. But NO has moved all the letters since then. So \"Do again\" puts the S in the wrong place, and the sign is spoilt.", c: "redos keeps Insert(4, \"S\"). The new Insert(0, \"NO \") has moved every letter by 3, so redo() puts the S at the wrong index." },
        ok: x => !x.inp.clear && x.s.log[x.s.log.length - 1] === "stale", by: { inp: { clear: 0, first: FIRST }, acts: ["r"] } },
    ],
    think: ["When someone may want to <b>undo, repeat, queue or log</b> an action, make the action a thing you can keep.", "For each action ask: what must I write down <b>now</b>, so that I can reverse it later? It may be gone a moment afterwards.", "Two piles are enough for undo and redo. A new action always empties the second one.", "<b>Chain of Responsibility</b> is the other idea in this lesson: a request goes to the first helper, and whoever can't deal with it passes it on. Always decide what happens when nobody can."],
    life: ["Ctrl+Z in text and drawing programs, and redo right next to it.", "A waiter writes an order on a slip. It can wait in a line, be changed, or be cancelled before anyone cooks.", "Many databases write each change into a log first. After a crash they can repeat changes, or take back unfinished ones."],
    map: [["A card about one move", "A command object: <code>Insert</code> or <code>Delete</code>"], ["Following the card", "<code>execute()</code>"], ["Doing the opposite of the card", "<code>undo()</code>"], ["The letters noted on the card", "<code>self.gone</code>"], ["The Done pile", "The stack <code>undos</code>"], ["The Taken back pile", "The stack <code>redos</code>"], ["Throwing old cards away", "<code>self.redos.clear()</code>"]],
    limit: "Only <code>Delete</code> is shown in the code, and <code>Insert</code> is its mirror image. The sign stops at 14 letters, and the caller checks that a pile isn't empty before it calls <code>undo()</code> or <code>redo()</code>. Real editors usually join quick typing into one command, and drop the oldest ones to save memory.",
    pre: "class Insert:\n    def __init__(self, doc, pos, text): self.doc, self.pos, self.text = doc, pos, text\n    def execute(self): self.doc.s = self.doc.s[:self.pos] + self.text + self.doc.s[self.pos:]\n    def undo(self): self.doc.s = self.doc.s[:self.pos] + self.doc.s[self.pos + len(self.text):]",
    py(inp, acts) {   // presses are written out as moves; a pressed letter becomes its position
      const s = zero(), out = []; const none = () => { };
      const emit = op => { if (op === "u") out.push("if e.undos: e.undo()"); else if (op === "r") out.push("if e.redos: e.redo()"); else out.push(`e.run(${op[0] === "i" ? `Insert(e, ${op[1]}, "${op[2]}")` : `Delete(e, ${op[1]}, ${op[2]})`})`); go(s, op, none, inp); };
      inp.first.forEach(emit); for (const k of acts) if (valid(s, k)) emit(move(s, k));
      return "e = Editor()\n" + out.join("\n") + "\nRESULT = [e.s, len(e.undos), len(e.redos)]";
    },
    out: R => res(R.steps[R.steps.length - 1].s),
  });
})();
}
// ==== lld.template ====
{
// Template method and hooks: one fixed plan for the sports news, and presenters who only bring their own words.
(() => {
  const ROWS = [["Blue", 3], ["Red", 1], ["Green", 2], ["Gold", 5]], c = x => `<code>${x}</code>`, esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  // every presenter is a subclass. e: what they say, c: what the class returns, has: what they bring at first
  const WHO = {
    Csv: { e: "Noor", pic: "woman", has: ["header", "row"], header: ["The results.", "team,points", '"team,points"'], row: [(t, p) => `${t}, ${p}.`, (t, p) => `${t},${p}`, 'f"{team},{points}"'], footer: ["That was all.", "end", '["end"]'] },
    Html: { e: "Sam", pic: "man", has: ["header", "row", "footer"], header: ["Good morning, sports fans!", "<table>", '"<table>"'], row: [(t, p) => `Team ${t} got ${p}!`, (t, p) => `<tr><td>${t}</td><td>${p}</td></tr>`, 'f"<tr><td>{team}</td><td>{points}</td></tr>"'], footer: ["Have a great day!", "</table>", '["</table>"]'] },
    Markdown: { e: "Kim", pic: "person", has: ["header", "row"], header: ["Hi, Kim here with the scores.", "# Results", '"# Results"'], row: [(t, p) => `${p} for ${t}.`, (t, p) => `- ${t}: ${p}`, 'f"- {team}: {points}"'], footer: ["Now back to the music.", "---", '["---"]'] },
  };
  const PART = { header: "Opening", row: "Each result", footer: "Closing" }, KEYS = ["header", "row", "footer"], NO = "There are no results today.";
  const START = { who: "Csv", n: 2, plan: "shared", check: false, has: ["header", "row"] };
  function code({ who, plan, check, has }) {
    const W = WHO[who], def = k => `    def ${k}(self${k === "row" ? ", team, points" : ""}):\n        return ${W[k][2]}`;
    return `class Exporter(ABC):
    def export(self, rows):  # template method
${check ? `        if not rows:
            return ["no results"]
` : ""}        out = [self.header()]
        for team, points in rows:
            out.append(self.row(team, points))
        return out + self.footer()
    @abstractmethod
    def header(self): ...
    @abstractmethod
    def row(self, team, points): ...
    def footer(self):  # the hook
        return []

class ${who}(Exporter):
` + (KEYS.filter(k => has.includes(k)).map(def).concat(plan === "own" ? [`    def export(self, rows):  # overrides the template
        out = [self.header()]
        out += [self.row(t, p) for t, p in rows]
        return out`] : []).join("\n") || "    pass");
  }
  // the number of the line with this text, in the base class or in the subclass
  const finder = inp => { const L = code(inp).split("\n"), sub = L.findIndex(l => l.startsWith("class " + inp.who)); return (t, inSub) => L.findIndex((l, i) => (inSub ? i > sub : i < sub) && l.includes(t)) + 1; };

  PLAY({
    id: "lld.template",
    name: { e: "One plan for every presenter", c: "Template method, abstract steps and a hook" },
    aim: { e: "See how one plan fixes the order, while everybody brings only their own words.", c: "See how a base class fixes the order of the steps, and subclasses fill them in." },
    link: { e: "The plan is the template method in the base class, each presenter is a subclass. Opening and results are steps that they must bring. The closing is a hook: a free choice.", c: "export() in Exporter is the template method. header() and row() are abstract, so a subclass must write them. footer() is a hook: it has a default." },
    story: { e: "A school radio reads the sports results. The plan on the wall says what comes when. Presenters bring only their own words.", c: `${c("Exporter.export()")} fixes the order of the steps once. A subclass fills in the steps.` },
    task: { e: "Find out what the plan decides, and what the presenter has to bring.", c: "Find out what the base class decides, and what the subclass has to write." },
    press: { e: "Right side: take words away or bring them. \"No results?\": change the plan itself.", c: "Right side: remove or write a method. \"if not rows\": change the base class itself." },
    watch: ({ plan, has }) => !has.includes("header") || !has.includes("row") ? { e: "The box \"On air\" under the plan. How far does the show get without those words?", c: `The box under the picture. How far does ${c("export()")} get without that method?` }
      : plan === "own" ? { e: "The grey steps in the old copy. Would a listener notice that they are missing?", c: "The grey steps on the left. Does an error tell you that they never run?" }
      : { e: "The arrows from left to right. Which side decides when, and which side decides what?", c: "The arrows from left to right. Which side decides when a step runs, and which side what it returns?" },
    got: ({ plan, has, n, check }) => !has.includes("header") || !has.includes("row") ? { e: "Some words are a must, because the plan has nothing to put in their place. So the show is stopped before it starts, not in the middle. A closing is a free choice: without it, there's only silence.", c: `${c("header()")} and ${c("row()")} are abstract, so Python won't create the object until both are written. You notice it before any step has run. A hook such as ${c("footer()")} may be missing, because it has a default.` }
      : plan === "own" ? { e: "Whoever reads from an old copy gets none of the later repairs, and at first nobody notices. So bring your own words, but never your own copy of the plan.", c: `A subclass that overrides ${c("export()")} gets none of the later fixes to the original, and no error says so. So override the steps, but never the template method.` }
      : !n && check ? { e: "What is the same for everybody belongs in the plan. It's written there once, and every presenter who uses the plan says it, without bringing any words for it.", c: `What is the same for all belongs in the base class. The check is written once, in ${c("export()")}. Every subclass that inherits ${c("export()")} runs it too, without a line of its own.` }
      : !n ? { e: "The plan decides what comes, also on a day without results. It has no step for that, so every presenter would sound just as strange. One new step in the plan repairs it for all of them.", c: `${c("export()")} doesn't handle empty rows, so every subclass that inherits it has the same gap. One check in the base class repairs them all.` }
      : { e: "The plan decides when, and the presenter only brings the words. So the order is written once, for everybody. Some words are a must, and others are a free choice: without those, there's only silence.", c: `The base class fixes the order once, and calls each method of the subclass when its turn comes. Abstract steps must be written. A hook such as ${c("footer()")} has a default, so a subclass may leave it out.` },
    quiz: { q: { e: "The plan on the wall gets a new step: the weather. Nobody has brought words for it yet. When can all the presenters still go on air today?", c: `The base class gets a new step, ${c("weather()")}, and ${c("export()")} calls it. When do all the old subclasses still work?` },
      opts: [{ e: "If the weather is a free choice", c: "If it is a hook with a default" }, { e: "If the weather is a must", c: "If it is an abstract method" }, { e: "If the weather comes last in the plan", c: "If it is the last call in export()" }], a: 0,
      why: { e: "A must without words stops everybody before the start, wherever it stands in the plan. A free choice is passed over in silence, and whoever likes can bring words for it tomorrow.", c: "A new abstract step breaks every subclass written before it: Python won't create the objects any more. A hook has a default, so the old ones go on working, and a new one can override it." } },
    start: START, keep: true,
    inputs: [
      { k: "who", n: { e: "Presenter", c: "Subclass" }, t: "pick", opts: Object.keys(WHO).map(k => [k, { e: WHO[k].e, c: k }]) },
      { k: "n", n: { e: "Results today", c: "len(rows)" }, t: "num", min: 0, max: 3 },
      { k: "plan", n: { e: "Reads from", c: "export()" }, t: "pick", opts: [["shared", { e: "the plan on the wall", c: "inherited" }], ["own", { e: "an old copy", c: "overridden" }]] },
    ],
    fix(inp, k) { if (k === "who") inp.has = WHO[inp.who].has.slice(); return inp; },
    turn: { inp: { who: "Markdown", n: 3, plan: "shared", check: false, has: ["header", "row", "footer"] }, e: "Now it's Kim's turn, with 3 results and a closing. What does the plan ask for, and when?", c: "Now Markdown, with 3 rows and its own footer(). Which method runs when?" },
    tries: [
      { n: { e: "Sam forgot the results", c: "row() is missing" }, inp: { who: "Html", n: 2, plan: "shared", check: false, has: ["header", "footer"] } },
      { n: { e: "Sam without a closing", c: "Html without footer()" }, inp: { who: "Html", n: 2, plan: "shared", check: false, has: ["header", "row"] } },
      { n: { e: "A day without results", c: "Empty rows" }, inp: { who: "Markdown", n: 0, plan: "shared", check: false, has: ["header", "row"] } },
      { n: { e: "An old copy of the plan", c: "Overridden export()" }, inp: { who: "Html", n: 0, plan: "own", check: true, has: ["header", "row", "footer"] } },
    ],
    random(r) { return { who: Object.keys(WHO)[Math.floor(r() * 3)], n: Math.floor(r() * 4), plan: r() < .75 ? "shared" : "own", check: r() < .5, has: KEYS.filter(() => r() < .8) }; },
    hint: { e: "Press a card on the right to take words away or bring them. Press \"No results?\" on the left to change the plan itself.", c: `Press a method on the right to remove or write it. Press ${c("if not rows")} on the left to change the base class.` },
    code,
    run(inp, add) {
      const W = WHO[inp.who], P = W.e, own = inp.plan === "own", L = finder(inp), has = k => inp.has.includes(k), rows = ROWS.slice(0, inp.n), s = { at: null, said: [], end: "", id: 0, done: [] }, out = [];
      const line = (e, cc, from) => { s.said.push({ e, c: cc, k: s.id++, from }); out.push(cc); };
      const lack = ["header", "row"].filter(k => !has(k)), and = own ? `${P} brought an old copy of the plan` : `The plan is on the wall`;
      add(null, s, own ? `${and}, made some time ago. So ${P} won't look at the wall. ${inp.check ? `The step "No results?" was added there later, so it's missing in the copy.` : "Whatever is changed there from now on won't be in the copy."}` : `${and}. The left side is the same for every presenter. The right side is what ${P} brings.${inp.check && has("footer") && !lack.length ? "" : " Grey cards are missing."}`,
        own ? `${c(inp.who)} has its own ${c("export()")}, a copy of an old version. Python finds it first, so the one in ${c("Exporter")} is never used${inp.check ? `, and neither is its check ${c("if not rows")}` : ""}.` : `${c("export()")} is written once, in the base class. ${c(inp.who)} inherits it and only adds the methods on the right.`);
      const miss = k => k === "header" ? "opening" : "words for each result", list = lack.map(miss).join(" and no ");
      const Q0 = { q: { e: `${P} has no ${list}. When does somebody notice?`, c: `${inp.who} doesn't define ${lack.map(k => k + "()").join(" and ")}. When does it go wrong?` }, opts: [{ e: "When the show gets to that step", c: "When export() reaches that call" }, { e: "Never, that step stays silent", c: "Never, the call returns nothing" }, { e: "Before the show starts", c: "When the object is created" }], a: 2, why: { e: "The plan can't guess these words. So it's checked before anyone is on air.", c: "An abstract method must be written. Python checks that when you create the object, before any step runs." } };
      if (lack.length) {
        s.end = "no"; const list0 = lack.length > 1 ? "the opening and the words for each result are" : lack[0] === "header" ? "the opening is" : "the words for each result are";
        add(null, s, `${P} may not go on air: ${list0} missing. The plan needs ${lack.length > 1 ? "them" : lack[0] === "header" ? "it" : "them"} and has nothing to put in ${lack.length < 2 && lack[0] === "header" ? "its" : "their"} place. So everybody notices before the show, not in the middle of it.`, `${c(inp.who + "()")} raises ${c("TypeError")}: ${lack.map(k => c(k)).join(" and ")} ${lack.length > 1 ? "are" : "is"} abstract, so a subclass must write ${lack.length > 1 ? "them" : "it"}. You notice it before any step has run.`, Q0);
        return "TypeError";
      }
      add(null, s, `${P} has an opening and words for each result. These two are a must, so the show can start.${has("footer") ? "" : " A closing is missing, but that one is a free choice."}`, `${c("header()")} and ${c("row()")} are both written, so ${c(inp.who + "()")} can be created.${has("footer") ? "" : ` ${c("footer()")} isn't, but it's a hook: it has a default.`}`);
      if (!own && inp.check) {
        if (!rows.length) {
          s.at = "check"; s.end = "none"; line(NO, "no results", "plan");
          add([L("if not rows"), L('return ["no results"]')], s, `No results today, and the plan says what to do then. It stands in the plan <b>once</b>, so it works for Noor, Sam and Kim.`, `${c("rows")} is empty, so ${c("export()")} returns early. The fix is in the base class <b>once</b>, and every subclass that inherits it has it.`,
            { q: { e: "There are no results today. Who takes care of that?", c: "rows is empty. Which code handles that?" }, opts: [{ e: `${P}, with special words for it`, c: `A method in ${inp.who}` }, { e: "The plan, for every presenter", c: "The base class, for every subclass" }], a: 1, why: { e: "A step that's the same for everyone belongs in the plan. Nobody has to bring it.", c: "Not every step is left open. What is the same for all stays in the template." } });
          return out;
        }
        s.done.push("check");
      }
      const first = (!own && inp.check) ? [L("if not rows")] : [];
      s.at = "header"; line(W.header[0], W.header[1]); s.done.push("header");
      add([...first, L("out = [self.header()]", own), L("return " + W.header[2], 1)], s, own ? `The old copy also begins with the opening. So far nobody hears a difference.` : `The plan says "opening now", and ${P} says it. ${P} didn't choose the moment, only the words.`, own ? `The copied ${c("export()")} calls ${c("self.header()")} too. So far there's no difference.` : `${c("export()")} runs in the base class and calls ${c("self.header()")}. ${c("self")} is the ${c(inp.who)} object, so Python takes the one written there.`,
        { q: { e: `The opening comes first. Who decided that?`, c: `header() runs first. Which code decides that?` }, opts: own ? [{ e: "The plan on the wall", c: "export() in Exporter" }, { e: `The copy ${P} brought`, c: `export() in ${inp.who}` }] : [{ e: `${P}, who is speaking`, c: `The class ${inp.who}` }, { e: "The plan on the wall", c: "export() in Exporter" }], a: 1, why: own ? { e: "With an own copy, the wall has no say any more. That's the danger.", c: "The subclass overrides the template method, so the fixed order is no longer guaranteed." } : { e: "The presenter waits to be called. \"Don't call us, we'll call you.\"", c: "The base class calls the subclass, not the other way round. This is called the Hollywood principle." } });
      rows.forEach(([t, p], i) => {
        s.at = "row"; line(W.row[0](t, p), W.row[1](t, p)); if (i === rows.length - 1) s.done.push("row");
        const lp = own ? [L("out += [", 1)] : [L("for team, points in rows"), L("out.append(")];
        add([...lp, L("return " + W.row[2], 1)], s, i > 1 ? `Result number ${i + 1}, and it's the last one. ${P} brought words for a result only once, and they were used ${i + 1} times.` : i ? `Next result, same step again. ${own ? "The copy" : "The plan"} does the repeating.` : `${own ? "The copy" : "The plan"} hands ${P} one result at a time. ${P} doesn't need to know how many there are.`, i > 1 ? `${c("self.row()")} runs for the last row. ${c(inp.who)} has one method for it, and the loop has called it ${i + 1} times.` : i ? `The loop calls ${c("self.row()")} again. ${own ? "This loop is a copy, so a fix would now be needed in two places." : "The repeating isn't copied into any subclass."}` : `${own ? "This copy has its own loop" : `The loop is in ${c("export()")}`}. ${c(inp.who + ".row()")} only turns one team into one line.`,
          i === 1 && rows.length > 2 && !own ? { q: { e: `There are ${rows.length} results, and ${P} has read the first one. What happens next?`, c: `rows has ${rows.length} entries, and row() has run once. What happens next?` }, opts: [{ e: "The plan hands over the next result", c: "The loop in export() calls row() again" }, { e: `${P} has to remember to go on`, c: `${inp.who}.row() must call itself` }, { e: "The plan goes on to the closing", c: "export() goes on to footer()" }], a: 0, why: { e: `The repeating stands in the plan. ${P} only brings the words for one result.`, c: "The loop is in the base class. A subclass only says what one row looks like." } } : null);
      });
      const f = has("footer"), hollow = !rows.length;
      if (own) {
        s.at = null; s.end = "own";
        add([L("return out", 1)], s, `The old copy ends here. ${f ? `${P}'s closing is <b>never asked for</b>` : "It knows no closing"}${hollow ? ", and it has no idea what to do on a day without results" : ""}. What is added to the plan on the wall never gets here.`,
          `This ${c("export()")} is an old version. ${f ? `It never calls ${c("footer()")}` : `It never calls the hook ${c("footer()")}`}${hollow ? ", and it has no check for empty rows" : ""}. Fixes in ${c("Exporter")} never reach it.`);
        return out;
      }
      s.at = "footer"; s.done.push("footer"); if (f) line(W.footer[0], W.footer[1]);
      const broken = !f && inp.who === "Html";
      add([L("return out + self.footer()"), L("return " + (f ? W.footer[2] : "[]"), f)], s, f ? `${P} brought a closing, so the plan uses it. ${hollow ? "But listeners heard a hello and a goodbye, and no results." : "If not, the show would have ended in silence."}` : `The plan also asks for a closing. ${P} has none, so the normal thing happens: silence. That is no mistake, and the show goes on.`,
        f ? `${c(inp.who)} overrides the hook, so its ${c("footer()")} runs and not the default.` : `${c(inp.who)} has no ${c("footer()")}, so Python goes up to the base class and runs the default. It returns ${c("[]")}, which adds nothing.`,
        { q: { e: f ? `The plan asks for a closing. What do we hear?` : `${P} brought no closing. What happens now?`, c: f ? `${inp.who} overrides footer(). What does self.footer() run?` : `${inp.who} has no footer(). What does self.footer() do?` }, opts: f ? [{ e: `${P}'s own closing`, c: `footer() in ${inp.who}` }, { e: "The plan's silence, then the closing", c: "Both, the default first" }] : [{ e: "The show stops with an error", c: "It raises an error" }, { e: "Nothing is said, and it goes on", c: "It runs the default in Exporter" }, { e: "They borrow someone else's closing", c: "It runs another subclass's footer()" }], a: f ? 0 : 1, why: f ? { e: "Own words replace the silence.", c: "The subclass version replaces the default. The default would only run too if you called super().footer()." } : { e: "This step is optional, and silence is what happens when nobody brings anything.", c: "A hook is a step with a default. A subclass may override it, but doesn't have to." } });
      s.at = null; s.end = hollow ? "hollow" : "ok";
      add(null, s, hollow ? `That was a strange show: no results, and nobody said so. The plan has no step for such a day, so it would be just as strange with every other presenter.` : `The order came from the plan, the words from ${P}. ${broken ? "Sam's show now ends a bit suddenly, but nothing stopped it. " : ""}The plan is written only once, so the next presenter can use it without a change.`,
        hollow ? `With no rows, the output is an empty shell. ${c("export()")} has no check for that, so every subclass that inherits it has the same gap.` : broken ? `No error, and yet ${c(esc("</table>"))} is missing. A forgotten hook is silent. If a step is vital, make it abstract.` : `The order came from ${c("Exporter")}, the formatting from ${c(inp.who)}. The next subclass can use the same ${c("export()")} without a change.`);
      return out;
    },
    draw(s, { inp, code }) {
      const W = WHO[inp.who], own = inp.plan === "own", X = 90, Z = 272, top = code ? 22 : 72, Y = { check: top, header: top + 46, row: top + 92, footer: top + 138 }, v = k => code ? "self." + k + "()" : PART[k], gone = k => own && (k === "check" || k === "footer") || k === "check" && !inp.check;
      const left = ["check", ...KEYS].map(k => ({ k: "p" + k, x: X, y: Y[k], box: true, bw: 132, v: k === "check" ? (code ? "if not rows" : "No results?") : v(k), cls: gone(k) ? "dim" : s.at === k ? "on" : s.done.includes(k) ? "seen" : "", ...(k === "check" ? { tap: "check", lbl: inp.check ? "Take this step out of the plan" : "Add this step to the plan" } : {}) }));
      const right = KEYS.map(k => { const h = inp.has.includes(k); return { k: "m" + k, x: Z, y: Y[k], box: true, bw: 148, v: h ? (code ? inp.who + "." + k : k === "footer" ? "own closing" : k === "row" ? "words per result" : "own opening") : k === "footer" ? (code ? "Exporter.footer" : "silence") : code ? "not written" : "nothing yet", tap: k, lbl: (code ? k : PART[k]) + (h ? ": press to take it away" : ": press to add it"), cls: s.at === k ? "on" : h ? (own && k === "footer" ? "dim" : "") : k === "footer" ? "dim" : s.end === "no" ? "bad" : "dim" }; });
      const line = (a, b, k) => ({ a, b, dir: true, k: a + b, cls: gone(k) ? "dim" : "" });
      return [
        { t: "graph", h: top + 162, mw: 480, ...(code ? { cap: `Left: ${own ? inp.who + ".export (override)" : "Exporter.export"}. Right: what runs` } : {}), can: code ? "Press a method to remove it or write it" : "Press a card to take it away or bring it", alt: "The steps of the plan on the left, and who does each one on the right", nodes: [...(code ? [] : [{ k: "plan", x: 45, y: 24, pw: 42, pic: "checklist", lab: "right", v: own ? "An old copy" : "The plan" }, { k: "pres", x: 219, y: 24, pw: 42, pic: W.pic, lab: "right", v: W.e, sub: "brings words" }]), ...left, ...right],
          edges: [line("pcheck", "pheader", "check"), line("pheader", "prow"), line("prow", "pfooter", "footer"), ...KEYS.map(k => ({ a: "p" + k, b: "m" + k, dir: true, k: "c" + k, cls: s.at === k ? "on" : "dim" }))] },
        { t: "lines", cap: code ? (s.end === "no" ? `${inp.who}()` : "out") : "On air", items: s.end === "no" ? [{ v: code ? `TypeError: Can't instantiate abstract class ${inp.who}` : `${W.e} is not allowed to start`, cls: "bad" }] : s.said.map((x, i) => ({ v: code ? x.c : x.e, k: "l" + x.k, cls: i === s.said.length - 1 && s.at && s.at !== "footer" ? "on" : "" })), empty: code ? "nothing yet" : "nobody has spoken yet" },
      ];
    },
    tap(k, s, inp) { if (k === "check") inp.check = !inp.check; else inp.has = KEYS.filter(x => x === k ? !inp.has.includes(k) : inp.has.includes(x)); return { inp }; },
    goals: [
      { n: { e: "On a day without results, make every presenter say so, by changing one thing", c: "With empty rows, get \"no results\" from every subclass with one change" }, hint: { e: "What is the same for everybody belongs in the plan. Which step of the plan is grey?", c: "What is the same for all subclasses belongs in the base class. Which step there is grey?" }, how: { e: "It adds the step \"No results?\" to the plan. The plan is there only once, so Noor, Sam and Kim all say it now, without bringing any words for it.", c: "It adds the check to export() in the base class. Every subclass inherits export(), so all three return \"no results\" without a new line." },
        ok: x => x.end && x.inp.n === 0 && x.s.end === "none", by: { inp: { who: "Markdown", n: 0, plan: "shared", check: true, has: ["header", "row"] } } },
      { n: { e: "Let Noor end the show with a closing", c: "Override the hook in Csv" }, hint: { e: "The plan asks for a closing every time. What stands there for Noor, if nobody brings one?", c: "export() always calls footer(). Which version runs for Csv at the moment?" }, how: { e: "It gives Noor words for a closing. The plan asks for a closing every time, so now it gets these words, and not silence. The plan itself stays as it is.", c: "It writes footer() in Csv. export() calls self.footer() every time, so now it runs this one and not the default." },
        ok: x => x.end && x.inp.who === "Csv" && x.s.end === "ok" && x.inp.has.includes("footer"), by: { inp: { who: "Csv", n: 2, plan: "shared", check: false, has: KEYS } } },
      { n: { e: "Sam brought a closing, and yet nobody hears it", c: "Html defines footer(), and yet it never runs, with rows and no error" }, hint: { e: "The plan on the wall always asks for a closing. What else could Sam read from?", c: "The inherited export() always calls footer(). What could Html use instead?" }, how: { e: "It lets Sam read from an old copy of the plan. That copy has no step for a closing, so nobody ever asks Sam for it. Nothing stops, so nobody notices.", c: "It lets Html override export() with an old copy. That copy never calls footer(), and no error says so." },
        ok: x => x.end && x.inp.who === "Html" && x.inp.n > 0 && x.s.end === "own" && x.inp.has.includes("footer"), by: { inp: { who: "Html", n: 2, plan: "own", check: false, has: KEYS } } },
    ],
    think: ["Several versions of the same sequence, copied and slightly different? Write the <b>sequence once</b> and leave gaps for what differs.", "Sort the steps: the same for all (keep it in the base), <b>must</b> be filled in (abstract), <b>may</b> be filled in (a hook with a default).", "Keep the gaps few. If every variant has to fill in ten tiny steps, the plan helps nobody.", "If the parts must be mixed freely or swapped while the program runs, pass in functions or objects instead: that's Strategy."],
    life: ["Test frameworks: Python's <code>unittest</code> calls your <code>setUp</code>, then your test, then <code>tearDown</code>. The first and last are hooks.", "Web frameworks: they receive the request and call your <code>get</code> or <code>post</code> at the right moment.", "Forms on paper: the order of the boxes is printed. Some boxes must be filled in, others say \"optional\"."],
    map: [["The plan on the wall", "The template method <code>export()</code> in <code>Exporter</code>"], ["A presenter", "A subclass such as <code>Csv</code> or <code>Html</code>"], ["Opening, words per result: a must", "Abstract methods <code>header()</code>, <code>row()</code>"], ["The closing: silence if nobody brings one", "The hook <code>footer()</code> with its default"], ["\"You're on now\"", "The base class calls <code>self.header()</code>"], ["Reading from an old copy of the plan", "Overriding <code>export()</code> itself: don't"]],
    limit: "People can forget a plan or talk over it. Code follows the template exactly, unless a subclass overrides it. Python doesn't forbid that: marking the method with <code>@final</code> only makes type checkers complain.",
    pre: "from abc import ABC, abstractmethod\ndef go(cls, rows):\n    try:\n        return cls().export(rows)\n    except TypeError:\n        return 'TypeError'",
    py: ({ who, n }) => `go(${who}, [${ROWS.slice(0, n).map(([t, p]) => `("${t}", ${p})`).join(", ")}])`,
  });
})();
}
// ==== lld.composite ====
{
// Composite and Iterator: gifts and boxes inside boxes. Everything answers the same question, and a box answers by asking what's inside it.
(() => {
  const COST = { tea: 4, mug: 8, pen: 1, soap: 2, jam: 5, book: 9, lamp: 3, sock: 6, cake: 7 }, PICS = { tea: "cup", mug: "cup", pen: "pencil", soap: "bottle", jam: "jar", book: "book", lamp: "lamp", sock: "sock", cake: "cake" }, BOXES = ["red", "blue", "gold", "grey"], c = x => `<code>${x}</code>`;
  const isBox = t => Array.isArray(t.in), B = (n, ...i) => ({ n, in: i }), G = n => ({ n });
  const START = { mode: "price", tool: "ask", ask: "big", want: "soap", tree: B("big", G("tea"), B("red", G("mug"), B("blue", G("pen"), G("soap"))), G("jam")) };
  // every thing in the tree, with the box it is in and how deep it lies
  const all = (t, up = null, d = 1) => [{ t, up, d }].concat(...(t.in || []).map(x => all(x, t, d + 1)));
  const at = (tree, n) => all(tree).find(x => x.t.n === n), say = t => isBox(t) ? `the ${t.n} box` : `the ${t.n}`, Say = t => "T" + say(t).slice(1);
  // the room a thing needs in the picture, and its place: a box stands in the middle above what's in it
  const wide = t => isBox(t) ? Math.max(80, t.in.reduce((a, x) => a + wide(x), 0)) : 44;
  const place = tree => {
    const W = wide(tree), z = Math.min(1.35, 356 / W), pos = {}, go = (t, x, d) => { const w = wide(t), K = t.in || []; let l = x + (w - K.reduce((a, y) => a + wide(y), 0)) / 2; pos[t.n] = [180 + (x + w / 2 - W / 2) * z, 24 + 62 * d]; for (const y of K) { go(y, l, d + 1); l += wide(y); } };
    go(tree, 0, 0); return pos;
  };
  const many = (n, w) => n + " " + w + (n === 1 ? "" : "s");
  const PRICE = `class Product:
    def __init__(self, name, cost):
        self.name, self.cost = name, cost
    def price(self):
        return self.cost

class Box:
    def __init__(self, name, items):
        self.name, self.items = name, items
    def price(self):
        total = 0
        for item in self.items:
            total += item.price()
        return total`;
  const FIND = `class Product:
    def __init__(self, name, cost):
        self.name, self.cost = name, cost
    def __iter__(self):
        yield self

class Box:
    def __init__(self, name, items):
        self.name, self.items = name, items
    def __iter__(self):
        yield self
        for item in self.items:
            yield from item

def find(root, name):
    for thing in root:
        if thing.name == name:
            return thing
    return None`;
  PLAY({
    id: "lld.composite",
    name: ({ mode }) => ({ e: mode === "find" ? "Where is one gift in a box full of boxes?" : "What does a box full of boxes cost?", c: "Composite and Iterator: a tree of objects" }),
    aim: { e: "See how a box full of boxes answers a question that each part can answer.", c: "See how one call to price() works for a single object and for a whole tree." },
    link: { e: "Gifts are the single things (leaves), boxes are the groups (composites). Both answer the same question, and a box asks what's in it. Looking at one thing at a time is the iterator.", c: "Product is the leaf, Box is the composite. Both have the same methods, and a Box calls them on each of its items. Handing out one object at a time is the iterator." },
    story: ({ mode }) => mode === "find" ? { e: "A gift shop packs gifts into boxes, and boxes into bigger boxes. You can look at one thing at a time.", c: `${c("Product")} and ${c("Box")} both have ${c("__iter__")}. It walks the tree and hands out one object at a time.` }
      : { e: "A gift shop packs gifts into boxes, and boxes into bigger boxes. Only gifts have a price.", c: `${c("Product")} and ${c("Box")} both have ${c("price()")}. A box asks its items and adds up.` },
    task: ({ mode, tool, want }) => tool !== "ask" ? { e: "Change what is packed where, and see if the right answer still comes out.", c: "Change the tree, and see that the same code still gives the right result." }
      : mode === "find" ? { e: `Say which thing you look at next, until you know where the ${want} is.`, c: `Say which object the loop gets next, until it finds "${want}".` }
      : { e: "Work out what each box answers, and whom it has to ask.", c: "Work out what each call to price() returns, and which calls it makes." },
    press: ({ mode, tool }) => ({ gift: { e: "Press a box to put a gift in it.", c: "Press a Box to add a Product to it." }, box: { e: "Press a box to put another box in it.", c: "Press a Box to add another Box to it." }, out: { e: "Press a gift or a box to take it out.", c: "Press an object to remove it." } })[tool]
      || (mode === "find" ? { e: "Press a gift to look for it, or a box to start looking there.", c: "Press a Product to search for it, or a Box to start there." } : { e: "Press a box or a gift to ask what it costs.", c: "Press an object to call price() on it." }),
    watch: ({ mode, ask, tree }) => mode === "find" ? { e: "The numbers show the order in which you look. Does anything stay without one?", c: "The numbers show the order in which the loop gets the objects. Does any object stay without one?" }
      : !isBox(at(tree, ask).t) ? { e: `The things around ${say(at(tree, ask).t)}. Do any of them have to help with the answer?`, c: "The other objects. Does this call need any of them?" }
      : { e: "A box with a plus behind its number is still adding up. Which box is ready first?", c: "A box with a plus behind its total is still adding up. Which call returns first?" },
    got: ({ mode, ask, want, tree }) => { const L = all(at(tree, ask).t); return mode === "find" ? L.some(x => x.t.n === want) ? { e: "You look at one thing at a time, and open a box as soon as you come to it. So you can stop the moment you have the gift, however much there is left.", c: `The generators hand out one object at a time: a box yields itself, then everything in it. ${c("find()")} can stop at any moment, and no list of all the objects is ever built.` }
        : { e: "Looking at one thing at a time only saves work if the gift comes before the end. To be sure that it isn't there at all, you have to look at every single thing.", c: `The generators never build the full list, but they save steps only when the loop stops early. To return ${c("None")}, ${c("find()")} has to see every object first: the very last one could still have been the right one.` }
      : L.length === 1 && !isBox(L[0].t) ? { e: "A gift answers at once and asks nobody. A box has to ask around first. But you ask both the same question, so you never have to check which of the two you have in front of you.", c: `A ${c("Product")} is a leaf: it returns its cost without another call, while a ${c("Box")} loops over its items. But you call both in the same way, so the caller never checks the type.` }
      : L.some(x => isBox(x.t) && !x.t.in.length) ? { e: "A box asks what's in it and adds up. An empty one needs no rule of its own: it asks nobody, stays at 0, and that is added like any other answer.", c: `An empty ${c("Box")} needs no special case: its loop runs zero times, and ${c("price()")} returns the 0 that ${c("total")} started with. That is added like any other value.` }
      : { e: "A box answers the same question as a gift: it asks what lies in it, and adds up. So whoever asks doesn't have to know which of the two it is, or how many layers there are.", c: `${c("Box.price()")} calls ${c("price()")} on each item and adds up, whatever the item is. ${c("Product")} has the same method, so nobody checks a type, and a box in a box in a box needs no extra line.` }; },
    quiz: ({ mode }) => mode === "find" ? { q: { e: "A big box is full of gifts and smaller boxes, and you look at one thing at a time. Which job always takes you through all of them?", c: `A loop gets one object at a time from ${c("__iter__")}. Which job always needs every object?` },
        opts: [{ e: "Find out if there is a lamp", c: "Is there a Product called lamp?" }, { e: "Find the most expensive gift", c: "Which Product has the highest cost?" }, { e: "Find a gift that costs more than 5", c: "Is there a Product that costs more than 5?" }], a: 1,
        why: { e: "A gift that you haven't seen yet could always cost more, so you can't stop before the end. For the other two jobs, you can stop as soon as you see one that fits.", c: `An object that hasn't come yet could always cost more, so ${c("max()")} must see them all. Even then you need no list: it keeps only the best one so far. The other two can stop at the first hit.` } }
      : { q: { e: "The shop gets bags. A bag can hold gifts and boxes too, and it can say what it costs. What do the boxes have to learn now?", c: `You write a class ${c("Bag")} with its own ${c("items")} and ${c("price()")}, and put one into a ${c("Box")}. What does ${c("Box.price()")} need now?` },
        opts: [{ e: "To tell a bag from a box", c: "A check for isinstance(item, Bag)" }, { e: "What can be in a bag", c: "A second loop, over bag.items" }, { e: "Nothing", c: "Nothing" }], a: 2,
        why: { e: "A box asks everything in it the same question: what do you cost? Whoever can answer that fits in. The box doesn't even notice that a bag is something new.", c: `The loop calls ${c("item.price()")} on whatever is in the list. Any object with that method fits in, so a new class needs no new line in ${c("Box")}.` } },
    start: START,
    inputs: [
      { k: "mode", n: { e: "I want to", c: "Call" }, t: "pick", opts: [["price", { e: "know the price", c: "price()" }], ["find", { e: "find one gift", c: "find()" }]] },
      { k: "tool", n: { e: "When I press a thing", c: "Pressing an object" }, t: "pick", opts: [["ask", { e: "ask it", c: "calls it" }], ["gift", { e: "add gift", c: "+ Product" }], ["box", { e: "add box", c: "+ Box" }], ["out", { e: "take out", c: "removes" }]] },
    ],
    fix(inp) { if (inp.mode === "find" && !isBox(at(inp.tree, inp.ask).t)) inp.ask = "big"; return inp; },
    check(inp) {
      if (!inp.tree) return "The big box holds everything, so it has to stay. Take out something inside it.";
      const L = all(inp.tree);
      if (inp.full) return "The shop has run out of these. Take one out first.";
      return wide(inp.tree) > 356 ? "No more room in the picture. Take something out first." : Math.max(...L.map(x => x.d)) > 4 ? "Four layers is as deep as the picture goes. Press a box further up." : "";
    },
    turn: { inp: Object.assign({}, START, { tree: B("big", B("gold", G("book"), B("grey", G("lamp"))), G("soap")) }), e: "The boxes are packed in another way. Which box is ready first, and what does the big one cost?", c: "Another tree. Which call to price() returns first, and what does the outermost one return?" },
    tries: [
      { n: { e: "Find the soap", c: "find(big, \"soap\")" }, inp: Object.assign({}, START, { mode: "find" }) },
      { n: { e: "A box with nothing in it", c: "An empty Box" }, inp: Object.assign({}, START, { tree: B("big", G("book"), B("red"), G("lamp")) }) },
      { n: { e: "Ask only the red box", c: "Only the red Box" }, inp: Object.assign({}, START, { ask: "red" }) },
      { n: { e: "Look for something missing", c: "Not in the tree" }, inp: Object.assign({}, START, { mode: "find", want: "cake" }) },
    ],
    random(r) {
      const t = B("big"), g = Object.keys(COST).sort(() => r() - .5), b = BOXES.slice();
      for (let k = 0; k < 7; k++) { const spots = all(t).filter(x => isBox(x.t) && x.d < 4), s = spots[Math.floor(r() * spots.length)].t, x = r() < .35 && b.length ? B(b.shift()) : G(g.shift()); s.in.push(x); if (wide(t) > 356) { s.in.pop(); break; } }
      const gifts = all(t).filter(x => !isBox(x.t)); return { mode: r() < .5 ? "price" : "find", tool: "ask", ask: "big", want: gifts.length && r() < .8 ? gifts[Math.floor(r() * gifts.length)].t.n : "cake", tree: t };
    },
    hint: { e: "Press a thing to ask it. To pack the boxes yourself, choose \"add gift\", \"add box\" or \"take out\" first. When you want to find a gift, pressing it means: look for this one.", c: `Press an object to call ${c("price()")} on it. Choose another meaning first to change the tree. With ${c("find()")}, pressing a product searches for it.` },
    code: ({ mode }) => mode === "find" ? FIND : PRICE,
    run({ mode, ask, want, tree }, add) {
      const top = at(tree, ask).t, s = { now: null, sum: {}, done: [], stack: [], up: null, looks: [], found: null, end: false }, inner = all(top).length - 1;
      if (mode === "find") {
        const wantBox = `the ${want}`; let first = true, asked = 0;
        add(null, s, `You want ${wantBox}, but you can't see into the boxes. So you look at one thing at a time, starting with ${say(top)}, and stop as soon as you have it.`, `${c("find()")} is an ordinary loop. It knows nothing about ${c("items")}: ${c("__iter__")} hands it one object at a time.`);
        const visit = (t, up) => {
          s.looks.push(t.n); s.now = t.n; s.up = null; const hit = t.n === want, nested = up && isBox(t) && t.in.length, sib = up && up.in[up.in.indexOf(t) + 1];
          const lines = [...(up ? [12, 13] : [16]), isBox(t) ? 11 : 5, 17];
          const q = s.ask; s.ask = null;
          add(lines, s, hit ? `This is ${wantBox}. You had to look at ${many(s.looks.length, "thing")} to get here.` : isBox(t) ? `${Say(t)} isn't what you want, ${t.in.length ? "but it isn't empty either. So you open it." : "and it's empty. You go on with whatever comes next."}` : `${Say(t)} isn't it. You leave it and take the next thing.`,
            hit ? `${c("thing.name")} is ${c(`"${want}"`)}. The loop has received ${many(s.looks.length, "object")} so far.` : isBox(t) ? `The box yields <b>itself</b> first. ${t.in.length ? `The loop checks its name like any other, and the box still has items to hand out.` : "It has no items, so nothing follows."}` : `A product yields only itself. The generator now <b>pauses</b> until the loop wants the next object.`, q);
          if (hit) return true;
          if (nested && sib && !asked && !s.found) { asked = 1; s.ask = { q: { e: `You have just opened ${say(t)}. What do you look at next?`, c: `The ${t.n} box has yielded itself. Which object comes next?` }, opts: [{ e: `${Say(sib)}, right beside it`, c: `${sib.n}, the next one in the same items` }, { e: `${Say(t.in[0])}, which is in it`, c: `${t.in[0].n}, the first of its own items` }], a: 1, why: { e: "You finish an open box, with all its layers, before you go on to the next thing.", c: "yield from item runs until that item has nothing left. This order is called depth-first." } }; }
          for (const x of t.in || []) if (visit(x, t)) return true;
          return false;
        };
        const ok = visit(top, null); s.ask = null; s.end = true; const rest = inner + 1 - s.looks.length;
        if (ok) {
          s.found = want;
          add([18], s, `You have it, so you stop. ${rest ? `${rest === 1 ? "One thing was" : rest + " things were"} never touched.` : "It was the very last thing, so this time nothing was saved."}`, `${c("return")} ends the loop, and the generator is never asked again. ${rest ? `${many(rest, "object")} ${rest === 1 ? "was" : "were"} never visited, and no list of all objects was built.` : "Here it was the last object, so nothing was saved."}`,
            rest ? { q: { e: `You have ${wantBox}. What about the things you haven't looked at yet?`, c: "The loop returns now. What happens to the objects that haven't been yielded?" }, opts: [{ e: "You were through all of them already", c: "They were already collected in a list" }, { e: "You still check them, to be sure", c: "The generator runs to its end first" }, { e: "They stay unopened", c: "They are never produced" }], a: 2, why: { e: "You take one thing at a time, so you can stop at any moment.", c: "A generator is lazy: it only works when the loop asks for the next object." } } : null);
          return COST[want];
        }
        s.now = null; add([19], s, `You have seen everything, and ${wantBox} isn't there. To be sure that something is missing, you must look at all of it: ${many(s.looks.length, "thing")}.`, `The generator has nothing left, so the loop ends and ${c("find()")} returns ${c("None")}. A miss always costs the full walk.`);
        return null;
      }
      let q1 = 0, q2 = 0, q3 = 0;
      add(null, s, isBox(top) ? `Nobody has written a price on ${say(top)}. The only thing it can do is ask what's inside it.` : `${Say(top)} is a single gift. You ask it the same question that you would ask a box.`, isBox(top) ? `You call ${c("price()")} on one object. You don't check whether it's a ${c("Box")} or a ${c("Product")}: both have that method.` : `${c(top.n)} is a ${c("Product")}. The caller writes ${c("price()")}, exactly as for a ${c("Box")}.`);
      const go = (t, up, d) => {
        const call = up ? [12, 13] : [];
        s.now = t.n; s.up = null;
        if (!isBox(t)) {
          s.done.push(t.n); s.up = up && t.n; if (up) s.sum[up.n] += COST[t.n]; else s.end = true;
          add([...call, 5], s, up ? `${Say(t)} knows its own price and answers ${COST[t.n]}. ${Say(up)} adds that to what it has.` : `It knows its price, so it answers ${COST[t.n]} at once and asks nobody.`, up ? `${c("Product.price()")} returns ${c(COST[t.n])}, and the box that called it adds that to its ${c("total")}.` : `${c("Product.price()")} returns ${c(COST[t.n])}. No loop, no further calls: this is a leaf.`);
          return COST[t.n];
        }
        let q = null;
        if (d === 2 && !q1++) q = { q: { e: `${Say(up)} now comes to ${say(t)}. That's not a gift. What does it do?`, c: `item is now a Box, not a Product. What does the loop do with it?` }, opts: [{ e: "It opens it and counts the gifts itself", c: "It loops over item.items itself" }, { e: "It leaves it out, a box has no price", c: "It skips it" }, { e: "It asks the same question as before", c: "It calls item.price(), as before" }], a: 2, why: { e: "It doesn't matter who is asked. The one asked knows how to find the answer.", c: "Both classes have price(), so no isinstance check is needed. Each class does its own part." } };
        else if (d === 3 && !q2++) q = { q: { e: `${Say(up)} is about to ask ${say(t)}. What does ${say(top)} know about ${say(t)}?`, c: `${up.n} calls ${t.n}.price(). What does ${top.n} know about ${t.n}?` }, opts: [{ e: `Nothing. It only asked ${say(up)}`, c: `Nothing: it only called ${up.n}.price()` }, { e: "Everything that's in it", c: "Its whole items list" }, { e: "Only how many gifts it holds", c: "Only len(items)" }], a: 0, why: { e: "Every box deals only with what lies directly in it. That's why more layers make nothing harder.", c: "Each box only calls its own items. That's why the same few lines work at any depth." } };
        s.sum[t.n] = 0; s.stack.push(t.n);
        add([...call, 11], s, up ? `${Say(up)} asks ${say(t)}, which doesn't know either. So ${say(up)} <b>waits</b>, and ${say(t)} starts asking.` : `${Say(t)} starts with 0 and will ask the things inside it, one after the other.`, up ? `${c("item.price()")} is now ${c("Box.price()")}: the same method, called on another object. The ${up.n} call pauses, and ${t.n} begins with its own ${c("total = 0")}.` : `${c("Box.price()")} starts with ${c("total = 0")} and calls each item in turn.`, q);
        for (const x of t.in) go(x, t, d + 1);
        const v = s.sum[t.n]; let qq = null;
        if (up && !t.in.length) qq = { q: { e: `${Say(t)} is empty. What does it answer?`, c: `${t.n}.items is empty. What does price() return?` }, opts: [{ e: "0", c: "0" }, { e: "It has no answer, so everything stops", c: "It raises an error" }], a: 0, why: { e: "It started with 0 and nobody added anything. No special rule is needed.", c: "total starts at 0 and the loop runs zero times." } };
        else if (up && d > 2 && !q3++) qq = { q: { e: `${Say(t)} has its total: ${v}. Who gets this answer?`, c: `${t.n}.price() returns ${v}. Where does the value go?` }, opts: [{ e: `You, because you asked first`, c: "To the first caller, outside" }, { e: `${Say(up)}, which asked it`, c: `To the ${up.n} call, which is waiting` }, { e: `${Say(top)}, because it's the outermost`, c: `Straight to ${top.n}.total` }], a: 1, why: { e: "An answer goes back to the one who asked. From there it goes up one layer at a time.", c: "A return value goes to the line that made the call, one level up." } };
        else if (!up) {
          const own = t.in.reduce((a, x) => a + (isBox(x) ? 0 : COST[x.n]), 0), more = all(t).filter(x => x.d > 2 && isBox(x.t)).reduce((a, x) => a + s.sum[x.t.n], 0), said = t.in.map(x => `${say(x)} ${isBox(x) ? s.sum[x.n] : COST[x.n]}`).join(", ");
          if (own && more) qq = { q: { e: `${Say(t)} has asked everything in it, and heard: ${said}. What does it answer?`, c: `The calls inside ${t.n}.price() returned: ${said}. What does it return?` }, opts: [{ e: `${own}: only the gifts count`, c: `${own}: only the Products count` }, { e: String(v), c: String(v) }, { e: `${v + more}: the inner boxes count again`, c: `${v + more}: the inner boxes count again` }], a: 1, why: { e: "It adds up what it has heard. What lies in the inner boxes is in those answers already.", c: "It adds up the returned values. The inner boxes are in those values already." } };
        }
        s.stack.pop(); s.done.push(t.n); s.now = t.n;
        if (up) { s.sum[up.n] += v; s.up = t.n; add([14, 13], s, `${Say(t)} answers ${v}. ${Say(up)} adds it like the price of any gift: it can't tell the difference, and doesn't need to.`, `${c(`return total`)} gives ${c(v)} to the ${up.n} call, which goes on with ${c("total += ...")} where it had paused.`, qq); }
        else { s.now = t.n; s.up = null; s.end = true; add([14], s, t.in.length ? `The answer is ${v}. You asked only one question, and each box asked only the things that lie directly in it.` : `The answer is 0: nothing inside, nothing to add.`, `Returns ${c(v)}. ${t.in.length ? `${many(inner + 1, "object")}, ${many(inner + 1, "call")}: every object was asked once.` : `The loop ran zero times.`}`, qq); }
        return v;
      };
      return go(top, null, 1);
    },
    draw(s, { inp, code }) {
      const find = inp.mode === "find", L = all(inp.tree), P = place(inp.tree);
      const inside = new Set(all(at(inp.tree, inp.ask).t).map(x => x.t.n)), verb = { ask: "ask", gift: "add a gift here", box: "add a box here", out: "take it out" }[inp.tool];
      const cls = n => s.found === n ? "ok" : s.now === n ? "on" : s.stack.includes(n) ? "wait" : s.done.includes(n) || s.looks.includes(n) ? "seen" : !inside.has(n) || s.end ? "dim" : "";
      const nodes = L.map(({ t }) => { const n = t.n, [x, y] = P[n], done = s.done.includes(n), no = s.looks.indexOf(n) + 1; return { k: n, x, y, tap: n, cls: cls(n), lbl: `${n}: ${find && inp.tool === "ask" ? (isBox(t) ? "start here" : "look for this") : verb}`,
        ...(isBox(t) ? { box: true, bw: find ? 60 : 76, v: find ? (no ? no + ". " : "") + n : done ? `${n} = ${s.sum[n]}` : n in s.sum ? `${n} ${s.sum[n]}+` : n + " ?" } : code ? { r: 20, v: n, sub: find ? (no ? "look " + no : "") : String(COST[n]) } : { pic: PICS[n], pw: 38, v: find ? (no ? no + ". " : "") + n : `${n}: ${COST[n]}` }) }; });
      return [
        { t: "graph", h: 24 + 62 * (Math.max(...L.map(x => x.d)) - 1) + 44, mw: 480, can: { ask: find ? (code ? "Press a Product to search for it" : "Press a gift to look for it") : code ? "Press an object to call price()" : "Press a box or a gift to ask its price", gift: code ? "Press a Box to add a Product" : "Press a box to add a gift", box: code ? "Press a Box to add a Box" : "Press a box to put a box in it", out: code ? "Press an object to remove it" : "Press a thing to take it out" }[inp.tool], alt: "Boxes with the things that are inside them, one layer below", nodes, edges: L.filter(x => x.up).map(({ t, up }) => ({ a: up.n, b: t.n, k: t.n, cls: s.up === t.n || s.now === t.n ? "on" : "", v: !find && s.done.includes(t.n) && inside.has(up.n) && s.done.length ? "+" + (isBox(t) ? s.sum[t.n] : COST[t.n]) : undefined })) },
        find ? { t: "list", kind: "plain", more: true, cap: code ? "Received by the loop so far" : `Looking for the ${inp.want}. Looked at so far:`, items: s.looks.map(n => ({ v: n, k: n, cls: n === s.found ? "ok" : n === s.now ? "on" : "" })), empty: "nothing yet" }
          : { t: "list", kind: "plain", more: true, cap: code ? "Open Box.price() calls and their total" : "Boxes still waiting for answers", items: s.stack.map(n => ({ v: n, k: n, sub: (code ? "= " : "so far ") + s.sum[n], cls: n === s.now ? "on" : "" })), empty: code ? "none" : s.end ? "nobody, all is answered" : "nobody" },
      ];
    },
    tap(k, s, inp) {
      const x = at(inp.tree, k), used = all(inp.tree).map(y => y.t.n); if (!x) return null;
      if (inp.tool === "ask") { if (inp.mode === "find" && !isBox(x.t)) { inp.want = k; if (!all(at(inp.tree, inp.ask).t).some(y => y.t.n === k)) inp.ask = "big"; } else inp.ask = k; return { inp }; }
      if (inp.tool === "out") { if (!x.up) inp.tree = null; else { x.up.in = x.up.in.filter(y => y !== x.t); if (!at(inp.tree, inp.ask)) inp.ask = "big"; } return { inp }; }
      const n = (inp.tool === "box" ? BOXES : Object.keys(COST)).find(y => !used.includes(y)); if (!n) { inp.full = true; return { inp }; }
      const to = isBox(x.t) ? x.t : x.up; to.in.splice(isBox(x.t) ? to.in.length : to.in.indexOf(x.t) + 1, 0, inp.tool === "box" ? B(n) : G(n)); if (!isBox(at(inp.tree, inp.ask).t)) inp.ask = "big";
      return { inp };
    },
    goals: [
      { n: { e: "Get an answer from something that asks nobody else", c: "Call price() on a leaf, so that no further call is made" }, hint: { e: "A box always has to ask what's in it. Which things have a price of their own?", c: "Box.price() always calls others. Which class has its cost stored?" }, how: { e: "It asks the jam. A gift knows its own price, so it answers 5 at once and asks nobody. But the question is the same one that you would ask a box.", c: "It calls price() on jam, a Product. That returns 5 at once, with no loop and no further call. The caller writes the same as for a Box." },
        ok: x => x.end && x.inp.mode === "price" && !isBox(at(x.inp.tree, x.inp.ask).t), by: { inp: Object.assign({}, START, { ask: "jam" }) } },
      { n: { e: "Have four boxes open at once, each waiting for the next", c: "Reach four open Box.price() calls at the same moment" }, hint: { e: "A box waits while a box inside it is asking. How many boxes lie inside each other now?", c: "A call waits while an inner Box is asked. How many Box objects are nested now?" }, how: { e: "It puts a gold box into the blue one. The big box asks the red one, red asks blue, and blue asks gold. At that moment, four boxes are open.", c: "It adds a Box inside blue. big calls red, red calls blue, and blue calls gold, so four calls to Box.price() are open at the same time." },
        ok: x => x.inp.mode === "price" && x.s.stack.length === 4, by: { inp: Object.assign({}, START, { tree: B("big", G("tea"), B("red", G("mug"), B("blue", G("pen"), B("gold"))), G("jam")) }), at: 7 } },
      { n: { e: "Find a gift after 3 looks at most, with 4 or more things never touched", c: "find() stops within 3 objects and leaves at least 4 unvisited" }, hint: { e: "Choose \"find one gift\". Which gift do you come to very early?", c: "Choose find(). Which Product does the loop get very early?" }, how: { e: "It looks for the tea. You look at the big box, then at the tea, and there it is. You can stop at once, so the other 6 things are never touched.", c: "It calls find(big, \"tea\"). The loop gets big, then tea, and returns. The generators pause there, so the other 6 objects are never yielded." },
        ok: x => x.end && x.inp.mode === "find" && !!x.s.found && x.s.looks.length <= 3 && all(at(x.inp.tree, x.inp.ask).t).length - x.s.looks.length >= 4, by: { inp: Object.assign({}, START, { mode: "find", want: "tea" }) } },
    ],
    think: ["Can a group hold things <b>and other groups</b>? Then give both the same question to answer, and let the group ask its members.", "Let each thing do its own part. If you write \"if it's a box, do this, else do that\" everywhere, the shared question is missing.", "Start with the smallest case: one gift, then an empty box. If both answer correctly, the deep ones will too.", "Going through everything but often stopping early? Hand out one thing at a time instead of building the full list."],
    life: ["Folders on a computer: the size of a folder is the size of its files plus the size of the folders in it.", "Web pages and apps: a screen is made of parts that hold smaller parts, and each one draws itself.", "Companies: a department's costs are its own people plus its teams.", "Python's <code>pathlib.Path.rglob()</code> walks a folder tree and hands out one path at a time."],
    map: [["A gift with a price", "A leaf: <code>Product</code>"], ["A box that holds gifts and boxes", "A composite: <code>Box</code> with <code>items</code>"], ["\"What do you cost?\"", "The shared method <code>price()</code>"], ["A box waits while an inner box asks", "A recursive call that hasn't returned yet"], ["Looking at one thing at a time", "The generator <code>__iter__</code> with <code>yield</code>"], ["Stopping when you have it", "<code>return</code> inside the loop: the rest is never produced"]],
    limit: "Real boxes can't talk, and a real box can never lie inside itself. In a program a <code>Box</code> could be added to itself by mistake, and then <code>price()</code> would call itself until Python stops it with an error. So check for that when something is added.",
    py({ mode, ask, want, tree }) {
      const py = t => isBox(t) ? `Box("${t.n}", [${t.in.map(py).join(", ")}])` : `Product("${t.n}", ${COST[t.n]})`, top = py(at(tree, ask).t);
      return mode === "find" ? `getattr(find(${top}, "${want}"), "cost", None)` : `${top}.price()`;
    },
  });
})();
}
// ==== lld.concurrency ====
{
// Check, then act: two sellers, one free seat, and the learner decides who moves when.
(() => {
  const c = x => `<code>${x}</code>`, NAME = { a: "Ana", b: "Ben" }, other = w => w === "a" ? "b" : "a";
  const CODE = {
    none: `owner = {"A1": None}

def book(seat, user):
    free = owner[seat] is None
    if free:
        owner[seat] = user
    return free`,
    write: `owner = {"A1": None}
lock = Lock()

def book(seat, user):
    free = owner[seat] is None
    if free:
        with lock:
            owner[seat] = user
    return free`,
    both: `owner = {"A1": None}
lock = Lock()

def book(seat, user):
    with lock:
        free = owner[seat] is None
        if free:
            owner[seat] = user
    return free`,
    version: `owner, version = {"A1": None}, {"A1": 0}
lock = Lock()

def book(seat, user):
    while True:
        seen = version[seat]
        if owner[seat] is not None:
            return False
        if save(seat, seen, user):
            return True

def save(seat, seen, user):
    with lock:  # short: compare and write
        if version[seat] != seen:
            return False
        owner[seat] = user
        version[seat] += 1
        return True`,
  };
  const CARDS = { none: 4, write: 5, both: 5, version: 5 };
  const S = o => Object.assign({ rule: "none", order: ["a", "b", "a", "b", "a", "b"] }, o), ord = s => s.split("");
  PLAY({
    id: "lld.concurrency",
    name: { e: "One free seat, two sellers", c: "Check-then-act: a race for one seat" },
    aim: { e: "See how two sellers can both do their job, and still sell one seat twice.", c: "See how two correct calls can still sell one seat twice, and what a lock changes." },
    link: { e: "The sellers are two threads, the seat plan is data they share. The gap between looking and sticking is a race condition. One key for looking and sticking together is a lock.", c: "Each call checks owner[seat], then writes to it. If the other thread runs between the two lines, both can return True: a race condition. A lock around both closes the gap." },
    story: { e: "Two sellers, one seat plan in the back room. They go there to <b>look</b>, and later go back to <b>stick</b> their sticker on the seat.", c: `Two threads call ${c('book("A1", user)')} at the same time. You are the scheduler: you decide whose turn it is.` },
    task: { e: "Find out how one seat can be sold twice, and what would stop it.", c: "Find out how both calls can return True, and what would stop it." },
    press: { e: "Press a turn card to give that turn to the other seller.", c: "Press a turn to give it to the other thread." },
    watch: ({ rule }) => ({ none: { e: "The words under Ana and Ben: what each one has seen. Is it still true when they put the sticker on?", c: `${c("free = True")} under a thread. Is it still right when that thread writes?` },
      write: { e: "The key. Who has it while a seller looks at the plan?", c: `The lock. Who has it while a thread checks the seat?` },
      both: { e: "The key. How much does a seller get done before it goes back?", c: "The lock. How much does a thread get done before it gives it back?" },
      version: { e: "The counter on the plan, and the number each seller has noted. When do the two stop matching?", c: `${c("version")} at the seat, and ${c("seen")} under each thread. When do the two stop matching?` } })[rule],
    // without a full lock it only goes well when the first seller is finished before the other one looks: that takes the first 2 cards, or 3 with a key
    got: ({ rule, order }) => { const well = order.slice(0, rule === "none" ? 2 : 3).every(w => w === order[0]); return {
      none: well ? { e: "It went well because nobody came in between the look and the sticker. But no rule makes sure of that. One good day proves nothing: what counts is whether a bad order is possible.", c: `No other thread ran between this check and this write. But nothing in ${c("book()")} makes sure of that. One good run proves nothing: what counts is whether a bad order is possible.` }
        : { e: "What you see is only true at that moment. Between looking and acting there was a gap, and somebody else came in. To be safe, looking and acting have to become one step that nobody can interrupt.", c: `${c("free")} is only right at the moment of the check. Between the check and the write there was a gap, and the other thread ran in it. To be safe, the check and the write have to become one step.` },
      write: well ? { e: "The second look came after the sticker, so it went well. The key had no part in that. As long as you can look without it, a bad order is still possible.", c: `The second check came after the first write, so it went well. The lock had no part in that: ${c("free")} is read outside it. As long as that's so, a bad order is still possible.` }
        : { e: "The key guards the sticker, but not the look before it. So the stickers go up one after the other, and the second one still follows an old look. The look must be behind the same door.", c: `The lock guards the write, but ${c("free")} was read before it. So the writes come one after the other, and the second one still uses an old answer. The check must be inside the same lock.` },
      both: { e: "Looking and sticking are behind the same door, so nobody can come in between. What you see in there stays true until you have acted on it. The price: whoever comes in the meantime has to wait.", c: `The check and the write share one ${c("with lock")} block, so no other booking can get in between. What the check finds is still true at the write. The price: whoever comes in the meantime is blocked.` },
      version: { e: "The counter keeps nobody out. It makes sure that you notice when somebody was faster: if the number has changed, your look is too old, so you put nothing up and look again.", c: `The version keeps no thread out. It shows when somebody was faster: if ${c("version")} no longer equals ${c("seen")}, ${c("save()")} writes nothing, and the loop checks the seat again.` },
    }[rule]; },
    quiz: { q: { e: "The only rule now: look a second time, right before you put the sticker on. Can a seat still be sold twice?", c: `The only protection now: ${c("book()")} checks ${c("owner[seat]")} a second time, right before it writes. Can two calls still return ${c("True")}?` },
      opts: [{ e: "Yes, just less often", c: "Yes, just less often" }, { e: "No, the second look sees every sticker", c: "No, the second check is up to date" }, { e: "No, as long as both of them do it", c: "No, as long as every caller does it" }], a: 0,
      why: { e: "There is still a gap between the second look and the sticker, only a shorter one. The other seller can come in right there. It's safe only when nobody can come in between at all.", c: "A thread can still be paused between the second check and the write. The gap is shorter, so the bug is rarer and even harder to find. Only one step that can't be split closes it." } },
    start: S(),
    inputs: [{ k: "rule", n: { e: "Rule for the back room", c: "Protection" }, t: "pick", opts: [["none", { e: "No rule", c: "none" }], ["write", { e: "Key to stick", c: "lock write" }], ["both", { e: "Key for all", c: "lock both" }], ["version", { e: "Counter", c: "version" }]] }],
    turn: { inp: S({ order: ord("abbaab") }), e: "Both look first again, but now Ben is quicker with the sticker. Who gets the seat?", c: "Both check first again, but now Ben writes before Ana does. Who owns the seat at the end?" },
    tries: [
      { n: { e: "Key only for the sticker", c: "Lock only the write" }, inp: S({ rule: "write", order: ord("aaabbb") }) },
      { n: { e: "Key for looking and sticking", c: "Lock check and write" }, inp: S({ rule: "both" }) },
      { n: { e: "A counter on the plan", c: "Version number and retry" }, inp: S({ rule: "version", order: ord("ababbb") }) },
    ],
    random(r) { return { rule: ["none", "write", "both", "version"][Math.floor(r() * 4)], order: Array.from({ length: 6 }, () => r() < .5 ? "a" : "b") }; },
    hint: { e: "The cards say who makes the next move. Press one to swap Ana and Ben. When the cards run out, whoever is not done yet finishes the sale.", c: "Each card is one turn of a thread. Press it to swap the thread. When the cards run out, both threads run to their end." },
    code: ({ rule }) => CODE[rule],
    run({ rule, order }, add) {
      const s = { owner: null, ver: 0, key: null, last: null, did: [], end: false, turn: -1, a: { at: 0, saw: null, seen: null, said: null, wait: false }, b: { at: 0, saw: null, seen: null, said: null, wait: false } };
      const asked = {}, ask = (k, q) => asked[k] ? null : (asked[k] = 1, q), locked = rule === "write" || rule === "both", tokens = [];
      add(null, s, { none: "Seat A1 is the last free one, and both sellers have a customer who wants it. There is no rule: anyone may go in at any time.", write: "New rule: you need the only key to <b>put a sticker</b> on the plan. Looking at it through the glass door is always allowed.", both: "New rule: you need the only key to go in at all. You <b>look and stick in one visit</b>, and then hand the key back.", version: "No key now, but the plan has a <b>counter</b>. It goes up by one with every sticker. You note its number when you look." }[rule],
        { none: `Both threads share ${c("owner")}, and nothing protects it. A thread can be paused between any two lines.`, write: `Now ${c("with lock")} is around the write. The check is outside, so it needs no lock.`, both: `Now the check and the write are both inside ${c("with lock")}. Only one thread at a time can be in there.`, version: `No lock around the whole booking. Each write to a seat raises its ${c("version")}, so a thread can notice that something changed.` }[rule]);
      const wins = () => ["a", "b"].filter(w => s[w].said === true).length;
      // one turn of one seller: exactly one move that others can see
      const turn = (w, i) => {
        const me = s[w], N = NAME[w], O = NAME[other(w)], ot = s[other(w)]; s.turn = i; s.last = w; const late = i < 0 && !s.late ? "No cards are left, so the rest just happens. " : ""; if (i < 0) s.late = true; const did = x => { if (i >= 0) s.did[i] = x; };
        const look = (lines, pre = "", prc = "") => {
          const q = !s.owner && ot.saw === "free" && ot.said === null ? ask("look", { q: { e: `${O} has seen that A1 is free, but hasn't put a sticker on it yet. What does ${N} see?`, c: `${O} has checked, but not written yet. What does ${N}'s check find?` }, opts: [{ e: `That ${O} is about to take it`, c: `That ${O} has reserved it` }, { e: "A free seat", c: "None, so it's free" }, { e: "Nothing, the plan is in use", c: "It has to wait" }], a: 1, why: { e: `Looking leaves no trace. Nothing on the plan shows what ${O} wants to do.`, c: "Reading changes nothing. No other thread can see that a check has happened." } }) : null;
          me.saw = s.owner ? "taken" : "free"; me.seen = s.ver; did("look");
          if (s.owner) { const had = me.at; me.said = false; me.at = 9; let free = ""; if (rule === "both") { s.key = null; free = 1; }
            add(lines, s, late + pre + `${N} looks and sees ${NAME[s.owner]}'s sticker, so ${N} tells the customer: sorry, it's gone. That's a sad answer, but a true one.${free ? " The key goes back." : ""}`, `${prc}${c('owner["A1"]')} is ${c(NAME[s.owner])}, so ${N} gets ${c("False")}. ${free ? "Leaving the <code>with</code> block frees the lock." : "An honest no is a correct result."}`, q); return; }
          me.at++;
          add(lines, s, late + pre + `${N} looks: A1 is free. ${rule === "version" ? `${N} also notes the counter: ${s.ver}.` : rule === "both" ? `${N} is still inside and still has the key.` : `${N} goes back to the window with that in mind.`}`, `${prc}${rule === "version" ? `${N} keeps ${c(`seen = ${s.ver}`)} and finds the seat free.` : `${N}'s own variable ${c("free")} is now ${c("True")}. ${rule === "both" ? "The lock is still held." : "It's a copy of a moment that may soon be over."}`}`, q);
        };
        const stick = (lines) => {
          const had = s.owner, inside = rule !== "none"; let q = null;
          if (had) q = ask("over", { q: { e: `${N} saw a free seat a while ago. Since then ${O} has put a sticker on it. What does ${N} do now?`, c: `${O} has written since ${N}'s check. What does ${N} do now?` }, opts: [{ e: `${N} notices the sticker and stops`, c: "It checks again and stops" }, { e: `${N} sticks over it without a second look`, c: `It overwrites ${O}` }, { e: "The second sticker falls off", c: "The write is refused" }], a: 1, why: { e: `${N} acts on what was true earlier. Nobody told ${N} to look again.`, c: "free is still True in this thread. The check isn't repeated by itself." } });
          else if (rule === "both") q = null;
          s.owner = w; me.said = true; me.at = 9; s.key = null; did("stick");
          add(lines, s, had ? `${late}${N} puts a sticker right on top of ${O}'s and tells the customer: you have A1. <b>Now two customers were promised one seat.</b>${rule === "write" ? " The key didn't help, because looking was outside it." : ""}` : `${late}${N} puts the sticker on A1 and tells the customer: the seat is yours.${inside ? " The key goes back." : ot.at && ot.said === null ? ` But ${O} still remembers a free seat.` : ""}`,
            had ? `${c("free")} was out of date. ${N} overwrites ${O}, and both calls return ${c("True")}: a <b>race condition</b>.${rule === "write" ? " A lock around the write alone doesn't help." : ""}` : `${N} is the owner, and the call returns ${c("True")}.${inside ? " The lock is free again." : ot.at && ot.said === null ? ` ${O}'s ${c("free")} is now wrong, but ${O} doesn't notice.` : ""}`, q);
        };
        const take = line => {
          if (s.key) {
            me.wait = true; did("wait");
            add(me.tried ? null : line, s, `${late}${N} wants the key, but ${O} has it. So ${N} waits at the door, and this turn is lost.`, `The lock is held by ${O}. ${N} is blocked at ${c("with lock")} and does nothing in this turn.`, rule === "both" ? ask("wait", { q: { e: `${O} has the key. Now it's ${N}'s turn. What can ${N} do?`, c: `${O} holds the lock. What happens when ${N} reaches with lock?` }, opts: [{ e: "Look at the plan, but not stick", c: "It may read, but not write" }, { e: "Take the key away", c: `It takes over ${O}'s lock` }, { e: "Only wait", c: "It is blocked" }], a: 2, why: { e: `Looking is behind the same door. So ${N} can't see a seat that is about to be taken.`, c: "The check is inside the lock too, so a second thread can't read a value that is about to change." } }) : null);
            me.tried = true; return;
          }
          const lines = me.tried ? null : line; s.key = w; me.wait = false; me.tried = true; me.at++; did("key");
          add(lines, s, late + (rule === "both" ? `${N} takes the key and goes in. Nobody else can see or change the plan until it comes back.` : `${N} takes the key to put up the sticker. ${N} doesn't look at the plan again, because the look is already done.`), rule === "both" ? `${N} gets the lock. From here on, the check and the write can't be split by the other thread.` : `${N} gets the lock, but ${c("free")} was read before that. The lock doesn't make it fresh.`);
        };
        if (rule === "none") return me.at === 0 ? look([4]) : stick([5, 6]);
        if (rule === "write") return me.at === 0 ? look([5]) : me.at === 1 ? take([6, 7]) : stick([8]);
        if (rule === "both") return me.at === 0 ? take([5]) : me.at === 1 ? look([6]) : stick([7, 8]);
        if (me.at === 0) return look([6, 7], me.again ? "Once more from the start. " : "", me.again ? "The loop runs again. " : "");
        const q = ask("cnt", s.ver === me.seen ? { q: { e: `${N} wants to put the sticker on. What does ${N} do first?`, c: `${N} calls save(). What does it do before it writes?` }, opts: [{ e: "Ask the other seller", c: "It asks the other thread" }, { e: "Compare the counter with the noted number", c: "It compares version with seen" }, { e: "Look for the key", c: "It waits for the other booking to end" }], a: 1, why: { e: "The same number means: nobody has changed the plan since the look. So what was seen is still true.", c: "If the version is unchanged, the earlier check is still valid, and writing is safe." } }
          : { q: { e: `${N} noted a ${me.seen}. The counter now says ${s.ver}. What does that tell ${N}?`, c: `seen is ${me.seen}, but version is ${s.ver}. What should happen?` }, opts: [{ e: "The counter is broken", c: "It writes anyway" }, { e: "Someone changed the plan after the look", c: "The write is refused, then a retry" }], a: 1, why: { e: "So the look can't be trusted any more. The only safe thing is to look again.", c: "The check is stale. The thread reads again and decides again." } });
        if (s.ver === me.seen) { s.owner = w; s.ver++; me.said = true; me.at = 9; did("stick"); add([9, 13, 14, 16, 17, 18], s, `${late}The counter still says ${me.seen}, so nothing has changed since the look. In one quick move ${N} puts the sticker on and turns the counter to ${s.ver}.`, `${c("version")} still equals ${c("seen")}, so the write goes through and the version becomes ${s.ver}. Compare and write are one short locked step.`, q); }
        else { const old = me.seen; me.at = 0; me.again = true; me.saw = null; me.seen = null; did("retry"); add([9, 13, 14, 15], s, `${late}${N} noted ${old}, but the counter says ${s.ver}. Someone was faster, so ${N} sticks <b>nothing</b> and has to look again.`, `${c(`${s.ver} != ${old}`)}: ${c("save()")} returns ${c("False")} and writes nothing. No harm is done, and ${c("while True")} tries again.`, q); }
      };
      const doneNow = () => s.a.said !== null && s.b.said !== null, cards = order.slice(0, CARDS[rule]);
      cards.forEach((w, i) => { if (s[w].said !== null) return; tokens.push(w); turn(w, i); });
      for (let g = 0; !doneNow() && g < 20; g++) { let w = s.a.said === null ? "a" : "b"; if (locked && s.key && s.key !== w) w = other(w); tokens.push(w); turn(w, -1); }
      s.turn = -1; s.last = null; s.end = true; const two = wins() === 2, win = NAME[s.owner];
      add(null, s, two ? `Both customers were promised A1, but only ${win}'s sticker counts. ${rule === "write" ? "Looking needed no key, so both still acted on an old look." : "Each of them had looked first. But between looking and sticking there was a gap, and in this gap the plan changed."}`
        : { none: `This time it went well, but only because one was finished before the other looked. No rule makes sure of that, so on another day it can go wrong.`, write: `This time it went well, by luck: the second look came after the sticker was up. If both look before that, the key doesn't help.`, both: `One seat, one promise. And that's so in every order of turns: with looking and sticking behind the same key, it can't go wrong.`, version: `One seat, one promise, and nobody ever stood at a locked door. In every order of turns, the counter shows when a look is too old.` }[rule],
        two ? `Two calls returned ${c("True")}, but the owner is ${c(win)}. ${rule === "write" ? `The check is outside the lock, so both still used an old answer.` : "Both had checked first. But the other thread wrote in the gap between the check and the write."}`
        : { none: `Correct, but only because the two calls didn't overlap. A test can pass a thousand times and the bug is still there.`, write: `Correct only because one check ran after the other write. The check and the write are still two separate steps.`, both: `Exactly one ${c("True")} in every order. Check and write have become one step that can't be split.`, version: `Exactly one ${c("True")} in every order. This is <b>optimistic</b> locking: good when conflicts are rare, because then hardly anyone has to retry.` }[rule],
        two && rule === "none" ? { q: { e: "Both customers were promised A1. Whose sticker can you see on the seat now?", c: "Both calls returned True. What is owner[\"A1\"] now?" }, opts: [{ e: `${NAME[other(s.owner)]}'s, it came first`, c: `${NAME[other(s.owner)]}, the first one that wrote` }, { e: `${win}'s, it came last`, c: `${win}, the last one that wrote` }, { e: "Nobody's: the seat is free again", c: "None: the two writes cancel out" }], a: 1, why: { e: "The last sticker covers the one below it. But both customers went home with a promise.", c: "The second write replaces the first one. Nothing in the data shows that there were two." } } : null);
      return { Ana: s.a.said, Ben: s.b.said, owner: win, turns: tokens.join("") };
    },
    draw(s, { inp, code }) {
      const two = s.a.said && s.b.said, seat = s.owner ? NAME[s.owner] : code ? "None" : "free", n = CARDS[inp.rule], lock = inp.rule === "write" || inp.rule === "both", ver = inp.rule === "version";
      const mind = w => { const m = s[w]; return m.said === true ? (code ? "returned True" : "\"It's yours!\"") : m.said === false ? (code ? "returned False" : "\"Sorry, it's gone\"") : m.wait ? (code ? "blocked" : "waits at the door") : m.again && !m.saw ? (code ? "retry" : "must look again") : m.saw ? (code ? (ver ? `seen = ${m.seen}` : "free = True") : ver ? `saw: free, at ${m.seen}` : "saw: free") : code ? "not started" : "hasn't looked"; };
      const who = (w, x) => ({ k: w, x, y: 114, ...(code ? { box: true, bw: 84 } : { pic: w === "a" ? "woman" : "man" }), v: NAME[w], sub: mind(w), cls: s.end && two ? (s.owner === w ? "ok" : "bad") : s.end && s[w].said ? "ok" : s.last === w ? "on" : s[w].wait ? "wait" : s[w].said !== null ? "seen" : "" });
      const word = { look: code ? "check" : "looks", stick: code ? "write" : "sticks", key: code ? "lock" : "key", wait: "waits", retry: code ? "retry" : "again" };
      return [
        { t: "graph", h: code ? 152 : 176, mw: 460, alt: "Two sellers and the seat plan they share", nodes: [
          { k: "seat", x: 180, y: 28, ...(code ? { box: true, bw: ver ? 206 : 150, v: `"A1": ${seat}${ver ? ", version " + s.ver : ""}` } : { pic: "seat", lab: "right", v: s.owner ? `A1: ${seat}'s sticker` : "A1: free", sub: ver ? "counter: " + s.ver : "" }), cls: s.end ? (two ? "bad" : "ok") : s.owner ? "seen" : "" },
          who("a", 64), who("b", 296),
          ...(lock ? [{ k: "key", x: s.key === "a" ? 128 : s.key === "b" ? 232 : 180, y: s.key ? 114 : code ? 82 : 100, ...(code ? { r: 17, v: "lock" } : { pic: "key", pw: 38, v: "key" }), cls: s.key ? "wait" : "" }] : [])],
          edges: ["a", "b"].map(w => ({ a: w, b: "seat", k: w, dir: true, cls: s.last === w && !s[w].wait ? "on" : "dim" })) },
        { t: "cells", cap: code ? "Who runs next?" : "Who goes to the back room next?", items: inp.order.slice(0, n).map((w, i) => ({ k: i, v: NAME[w], tap: "t" + i, lbl: `Turn ${i + 1}: ${NAME[w]}. Press to give it to ${NAME[other(w)]}`, sub: s.did[i] ? word[s.did[i]] : s.end || s[w].said !== null ? "done" : i + 1 + ".", cls: i === s.turn ? "on" : s.did[i] ? "seen" : s.end || s[w].said !== null ? "dim" : "" })) },
        { t: "vars", more: true, items: [[code ? "calls that returned True" : "customers who were promised A1", ["a", "b"].filter(w => s[w].said).length, two ? "bad" : ""]] },
      ];
    },
    tap(k, s, inp) { const i = +k.slice(1); inp.order[i] = other(inp.order[i]); return { inp }; },
    goals: [
      { n: { e: "Without any rule, find an order in which only one customer gets the seat", c: "With no protection, find an order without a double booking" }, hint: { e: "It goes wrong if both look before the first sticker is up. Who should have two turns in a row?", c: "It goes wrong if both check before the first write. Which thread needs two turns in a row?" }, how: { e: "It gives Ben the first two turns, so Ben looks and sticks before Ana comes in. Then Ana sees the sticker and tells the customer that the seat is gone.", c: "Ben checks and writes before Ana runs. So Ana's check finds an owner and returns False. Only one call returns True." },
        ok: x => x.end && x.inp.rule === "none" && !(x.result.Ana && x.result.Ben), by: { inp: S({ order: ord("bbaaab") }) } },
      { n: { e: "Break the rule \"Key to stick\": make two sales although there is a key", c: "Get a double booking although the write is locked" }, hint: { e: "Looking needs no key. What must both have done before the first sticker is up?", c: "The check needs no lock. What must both threads have done before the first write?" }, how: { e: "Both look before the first sticker is up, and that needs no key. Then they take the key one after the other, and each sticks. The key can't make an old look fresh.", c: "Both threads read None before the first write. The lock only makes the writes come one after the other, so both calls still return True." },
        ok: x => x.end && x.inp.rule === "write" && x.result.Ana && x.result.Ben, by: { inp: S({ rule: "write" }) } },
      { n: { e: "With \"Key for all\", make Ben take the seat while Ana waits twice", c: "With \"lock both\": Ben gets the seat, and Ana is blocked twice" }, hint: { e: "Who has to take the key first? When does the other one have to come to the door?", c: "Which thread has to get the lock first? When does the other one have to run?" }, how: { e: "It lets Ben take the key first. Then Ana comes twice while Ben is still inside, and has to wait both times. When Ana gets in at last, the sticker is up.", c: "Ben gets the lock first. Ana has two turns while Ben holds it, and is blocked both times. When Ana's check runs, the owner is already Ben." },
        ok: x => x.end && x.inp.rule === "both" && x.result.owner === "Ben" && x.steps.filter((t, i) => i && t.s.last === "a" && t.s.a.wait).length >= 2, by: { inp: S({ rule: "both", order: ord("baabba") }) } },
    ],
    think: ["Look for <b>\"check, then do\"</b> on something shared: is the seat free, is there enough money, is the name unused. Ask what could happen in between.", "Make the check and the change <b>one step</b>. A lock around the change alone is not enough.", "Keep the locked part short. Don't call a payment service while others wait for the key.", "Need two locks? Always take them in the same order, or two people can wait for each other for ever."],
    life: ["Booking sites: they hold your seat for some minutes while you pay, then free it again.", "Bank accounts: checking the balance and taking the money out must be one step.", "Two people editing the same page: many wikis notice that the page changed since you opened it, and ask you to merge.", "Databases: <code>UPDATE ... WHERE version = 0</code> changes nothing if someone else was faster."],
    map: [["The seat plan", "Shared data: <code>owner</code>"], ["Ana and Ben", "Two threads running <code>book()</code>"], ["What a seller remembers", "The local variable <code>free</code>, soon out of date"], ["Your turn cards", "The scheduler, which can switch between any two steps"], ["The only key", "<code>lock</code>, used with <code>with lock:</code>"], ["The counter on the plan", "The version number (optimistic locking)"]],
    limit: "A person would notice a sticker that's already there. A program does only what it's told. In real life you can't choose the turns: they take tiny parts of a second, so the bug shows up rarely and is hard to repeat. A <code>Lock</code> also works only inside one program. With several servers, the database has to do this job.",
    // real threads, stopped after each step that others can see, and let go in the order of the cards
    pre: `import threading, sys
class T(dict):
    pause = False
    def __getitem__(self, k):
        v = dict.__getitem__(self, k)
        if self.pause and v is None: G.wait()
        return v
class V(dict):
    def __getitem__(self, k):
        me = threading.current_thread().name
        if sys._getframe(1).f_code.co_name == "book":
            if me in self.read: G.wait()
            self.read.add(me)
        return dict.__getitem__(self, k)
class Lock:
    held, stops = None, True
    def __enter__(self):
        while self.held: G.wait()
        self.held = True
        if self.stops: G.wait()
    def __exit__(self, *a): self.held = None
class Gate:
    def __init__(self): self.go, self.back = {}, threading.Event()
    def wait(self):
        me = threading.current_thread().name
        self.back.set(); self.go[me].wait(); self.go[me].clear()
G = Gate()
def race(book, turns, stops):
    owner = globals()["owner"] = T({"A1": None}); owner.pause = True
    if "version" in globals(): globals()["version"] = V({"A1": 0}); globals()["version"].read = set()
    if "lock" in globals(): globals()["lock"] = Lock(); globals()["lock"].stops = stops
    got, th = {}, {}
    def work(u):
        got[u] = book("A1", u); G.back.set()
    threading.settrace(sys.gettrace())
    for t in turns:
        u = {"a": "Ana", "b": "Ben"}[t]; G.back.clear()
        if u not in th:
            G.go[u] = threading.Event(); th[u] = threading.Thread(target=work, args=(u,), name=u, daemon=True); th[u].start()
        else: G.go[u].set()
        G.back.wait(5)
    threading.settrace(None)
    for x in th.values(): x.join(5)
    return {"Ana": got.get("Ana"), "Ben": got.get("Ben"), "owner": dict.get(owner, "A1"), "turns": turns}`,
    py(inp) { const t = this.run(PLAYER.copy(inp), () => {}).turns; return `race(book, "${t}", ${inp.rule !== "version" ? "True" : "False"})`; },
  });
})();
}
// ==== lld.locker ====
{
// A parcel station: the smallest free locker that fits, a code that works once, and a deadline that empties forgotten lockers.
(() => {
  const RANK = { S: 0, M: 1, L: 2 }, SZ = { S: "small", M: "medium", L: "large" }, NAMES = "Ana Ben Cho Dev Eli Fay Gus Ida Jon Kim Leo Mia Noa Oli Pia Raj Sam Tia Uma Vic".split(" ");
  const who = i => NAMES[(i - 1) % 20], cap = w => w[0].toUpperCase() + w.slice(1), num = n => ["no", "one", "two", "three", "four", "five"][n] || n, c = x => `<code>${x}</code>`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const rnd = i => String((i * i * 791927 + i * 377003 + 312577) % 1000000).padStart(6, "0");   // a fixed list that looks random, the same for the picture and for the test in Python
  const ask = (s, k, q) => { if (!q || s.asked.includes(k)) return null; s.asked.push(k); return q; };
  const START = { rule: "smallest", codes: "random", wall: ["L", "S", "M", "M"], first: ["S", "S", "day", "L", "k1", "k1", "day", "day"] };
  const live = s => s.par.filter(p => p.st === "in");
  // the code a stranger tries: next to the newest one that was sent, never the same one twice
  const guess = (s, inp) => { const L = s.par.filter(p => p.code), n = L.length ? +L[L.length - 1].code : 1002, lo = inp.codes === "random" ? 0 : 1001, w = v => inp.codes === "random" ? String(v).padStart(6, "0") : String(v); for (let d = 1; ; d++) for (const v of [n - d, n + d]) if (v >= lo && (v < n || n - d < lo) && !s.typed.includes(w(v))) return w(v); };

  function press(s, key, add, inp) {
    s.cart = s.gone = s.thief = s.hot = null; s.par.forEach(p => { if (p.st === "out" || p.st === "back" || p.st === "no") p.st = "past"; });
    if (key === "day") {
      s.day++; s.wrong = 0; const late = live(s).filter(p => p.until < s.day), names = and(late.map(p => who(p.i))), many = late.length > 1, were = and(late.map(p => s.lock[p.l].n));
      const q = late.length ? ask(s, "late", { q: { e: `${names} could pick up until day ${late[0].until}, but nobody came. Day ${s.day} begins. What should the station do?`, c: `sweep(${s.day}) finds a package with deadline ${late[0].until}. What should it do?` }, opts: [{ e: `Leave the parcel in, ${who(late[0].i)} may still come`, c: "Leave it, and check again the next day" }, { e: "Send the parcel back and free the locker", c: "Take the entry out and free the locker" }, { e: "Move the parcel to a bigger locker", c: "Assign a larger locker" }], a: 1, why: { e: "A forgotten parcel would block its locker for ever. After a few months the whole station would be full of them.", c: "Without expiry, self.free only shrinks. release() also deletes the code, so a late customer can't open someone else's locker." } }) : null;
      late.forEach(p => { p.st = p.how = "back"; s.free[s.lock[p.l].n] = s.lock[p.l].size; }); s.gone = late.length ? "back" : null; s.log.push({ k: "day", n: late.length });
      s.said.push(late.map(p => `${s.lock[p.l].n} opens: P${p.i}`)); s.calls.push(`sweep(${s.day})`);
      return add(late.length ? [24, 25, 26, 15, 16, 17, 26] : [24, 25, 26], s, late.length ? `Day ${s.day}. ${names} didn't come in time, so the courier takes the parcel${many ? "s" : ""} back. ${were} ${many ? "are" : "is"} free again, and the old code${many ? "s are" : " is"} dead.` : `Day ${s.day}. The station looks through its list for parcels that waited too long. ${live(s).length ? "None did, so nothing moves." : "It is empty, so there's nothing to do."}`,
        late.length ? `${c(`sweep(${s.day})`)} collects every code whose deadline is before ${s.day}, then calls ${c("release()")} for each. That frees the locker and deletes the code.` : `${c(`sweep(${s.day})`)} compares every deadline with today. No entry is late, so it returns ${c("[]")}. ${c("wrong")} starts at 0 again.`, q);
    }
    if (key === "guess" || key[0] === "k") {
      const g = key === "guess", own = g ? null : s.par[+key.slice(1) - 1];
      if (!g && !(own && own.code)) return add(null, s, "That message isn't there any more. Press a code that you can see, or bring a new parcel.", "That code was never given out here. Press one that is shown.");
      const code = g ? guess(s, inp) : own.code, hit = live(s).find(p => p.code === code), sent = s.par.filter(p => p.code), last = sent[sent.length - 1], n = live(s).length;
      const by = g ? last ? `Somebody got code ${last.code} for a parcel of their own. Now they try a number ${Math.abs(+last.code - +code) === 1 ? "next to it" : "close to it"}, ${code}. ` : `A stranger types ${code}, just to see what happens. ` : "";
      s.calls.push(`pickup("${code}")`);
      if (s.wrong === 3) { s.said.push("keypad locked"); s.log.push({ k: "locked", good: !!hit }); return add([19], s, g ? "The keypad takes no more codes today. So nobody can stand here and try one number after the other." : hit ? `${who(own.i)} has the right code, but the keypad is locked until tomorrow. That's the price of stopping people who guess.` : "The keypad is locked until tomorrow, so it doesn't even look at this code.", `${c("wrong")} is 3, so ${c("pickup()")} returns in its first line.${hit ? " Even a valid code is refused until the next sweep()." : " It never looks at the code."}`); }
      if (g) s.typed.push(code);
      if (!hit) {
        const q = g || own.how !== "out" ? null : ask(s, "again", { q: { e: `${who(own.i)} types the same code a second time. What happens?`, c: `pickup("${code}") a second time. What comes back?` }, opts: [{ e: "The same locker opens again", c: `"${s.lock[own.l].n} opens: P${own.i}"` }, { e: "Any other free locker opens", c: "The name of a free locker" }, { e: "Nothing opens", c: "\"wrong code\"" }], a: 2, why: { e: "A code works once. Soon somebody else's parcel may lie in that locker, and an old message must not open it.", c: "The first pickup took the code out of by_code. The locker may already belong to a new code." } });
        s.wrong++; s.said.push("wrong code"); s.log.push({ k: "wrong", g }); const L = s.wrong === 3 ? " That was the third wrong code today, so the keypad locks." : "";
        return add([19, 20, 21, 22], s, g ? `${by}${inp.codes === "random" ? `Nothing opens. There are a million codes, and ${n ? `only ${num(n)} of them open${n === 1 ? "s" : ""} a door now` : "none of them opens a door now"}.` : "Nothing opens this time."}${L}` : `Nothing opens. This code was finished the moment ${own.how === "back" ? "the parcel went back" : own.how === "stolen" ? "the stranger had used it" : "it had opened the door"}, and the station counts a wrong try.${L}`,
          `${c(`"${code}"`)} isn't in ${c("by_code")}, so ${c("wrong")} goes up to ${s.wrong}.${s.wrong === 3 ? " From now on pickup() refuses everything until the next sweep()." : g ? " Counting the tries is what stops someone from testing them all." : " release() had deleted it, which is what makes the code one-time."}`, q);
      }
      const l = s.lock[hit.l]; hit.st = "out"; hit.how = g ? "stolen" : "out"; s.free[l.n] = l.size; s.gone = "out"; s.thief = g; s.said.push(`${l.n} opens: P${hit.i}`); s.log.push({ k: g ? "stolen" : "out", i: hit.i });
      return add([19, 20, 15, 16, 17], s, g ? `${by}${l.n} opens, and ${who(hit.i)}'s parcel is gone! Codes that count up can be guessed by anybody who has seen one.` : `${who(hit.i)} types the code and ${l.n} opens. The station crosses the code out and puts ${l.n} back on its list of free lockers in the same moment.`, g ? `${c(`"${code}"`)} is in ${c("by_code")}, so ${c("pickup()")} can't tell a thief from the owner. The code is the only proof, so it must be impossible to guess.` : `${c("release()")} pops the code out of ${c("by_code")} and adds ${c(`free["${l.n}"]`)} again. Both change together, so no code can outlive its parcel.`);
    }
    // a parcel comes in
    const small = inp.rule === "smallest", i = s.par.length + 1, fits = s.lock.map((l, k) => k).filter(k => s.lock[k].n in s.free && RANK[s.lock[k].size] >= RANK[key]), any = Object.keys(s.free).length, p = { i, size: key, st: "cart", l: null, code: null, until: null, how: "" };
    s.par.push(p); s.fits = fits; s.cart = key; const W = who(i), S = SZ[key];
    if (!fits.length) {
      const q = any && ask(s, "none", { q: { e: `A ${S} parcel comes. ${any === 1 ? "One locker is" : cap(num(any)) + " lockers are"} still free. Does the parcel get one?`, c: `deposit("P${i}", "${key}", ${s.day}) while self.free has ${any} ${any === 1 ? "entry" : "entries"}. What comes back?` }, opts: [{ e: `Yes, any free locker will do`, c: "A code for the first free locker" }, { e: "No, all the free ones are too small", c: "\"no locker fits\"" }, { e: "Yes, after moving another parcel", c: "A code, after moving a package" }], a: 1, why: { e: "A locker must be at least as big as the parcel. The station can't move parcels either: nobody is there to do it.", c: `RANK of every free locker is below RANK["${key}"], so fits is an empty list.` } });
      const l = s.par.find(x => x.st === "in" && RANK[s.lock[x.l].size] >= RANK[key] && RANK[x.size] < RANK[s.lock[x.l].size]); p.st = "no"; s.said.push("no locker fits"); s.calls.push(`deposit("P${i}", "${key}", ${s.day})`); s.log.push({ k: "no", any });
      return add([6, 8], s, `${any ? `The free lockers are too small for ${W}'s ${S} parcel` : `Every locker is taken`}, so the courier takes it away again.${l ? ` ${who(l.i)}'s ${SZ[l.size]} parcel lies in the ${SZ[s.lock[l.l].size]} locker ${s.lock[l.l].n}.${small ? " Nothing smaller that fits was free when it came." : " A smaller one would have done."}` : ""}`, `${c("fits")} is empty: ${any ? `no free locker has a rank of ${RANK[key]} or more` : "self.free has no entries"}. No code is made, because nothing was stored.${l ? ` P${l.i} (${l.size}) sits in ${s.lock[l.l].n} (${s.lock[l.l].size}).` : ""}`, q || null);
    }
    add([6, 8], s, `The courier brings a ${S} parcel for ${W}. ${fits.length === 1 ? `Only ${s.lock[fits[0]].n} is free and big enough.` : `${cap(num(fits.length))} free lockers are big enough. Now the station's rule must choose one.`}`, `${c("fits")} is ${c("[" + fits.map(k => `"${s.lock[k].n}"`).join(", ") + "]")}: every free locker whose rank is at least ${c(`RANK["${key}"]`)}, ${RANK[key]}.`);
    const best = small ? fits.reduce((a, b) => RANK[s.lock[b].size] < RANK[s.lock[a].size] ? b : a) : fits[0], l = s.lock[best], alt = fits.find(k => s.lock[k].size !== l.size), o = alt === undefined ? [] : [best, alt].sort((a, b) => a - b);
    const q = o.length && (i > 1 || !small) ? ask(s, "which", { q: { e: `The rule is "${small ? "smallest that fits" : "first free one that fits"}". Where does ${W}'s ${S} parcel go?`, c: `Which locker does deposit() choose for size "${key}"?` }, opts: o.map(k => ({ e: `Into ${s.lock[k].n}, a ${SZ[s.lock[k].size]} one`, c: `"${s.lock[k].n}", size ${s.lock[k].size}` })).concat({ e: "Nowhere yet, it waits", c: "None of them" }), a: o.indexOf(best), why: small ? { e: `${l.size === key ? "A locker of the same size is free." : `No ${S} one is free, so it moves up one size.`} The ${SZ[s.lock[alt].size]} one stays free for a parcel that really needs it.`, c: `min() compares the ranks, and ${l.n} has the lowest one in fits.` } : { e: `${l.n} is the first free one on the wall that fits. This rule never asks how much space is wasted.`, c: "fits is sorted by name, and fits[0] is just the first name. The size plays no part." } }) : null;
    p.st = "in"; p.l = best; p.code = inp.codes === "random" ? rnd(i) : String(1000 + s.par.filter(x => x.l !== null).length); p.until = s.day + 2; delete s.free[l.n]; s.cart = null; s.hot = best; s.said.push(p.code); s.calls.push(`deposit("P${i}", "${key}", ${s.day})`); s.log.push({ k: "in" });
    const waste = RANK[l.size] - RANK[key];
    add([9, 10, 11, 13], s, `It goes into ${l.n}${waste ? `, a ${SZ[l.size]} one, ${small ? "because nothing smaller that fits is free" : "because that's the first free one that fits"}` : ", which is just the right size"}. ${W} gets a message with code ${p.code}, good until day ${p.until}.`, `${small ? `${c("min()")} gives` : `${c("fits[0]")} is`} ${c(`"${l.n}"`)}. ${c("pop")} takes it out of ${c("free")} at once, so no other courier can get it, and ${c("by_code")} stores locker, size, package and deadline ${p.until}.`, q);
  }
  const outOf = s => [s.said, live(s).map(p => [p.code, s.lock[p.l].n, "P" + p.i, p.until]), s.free, s.wrong];
  const fresh = inp => ({ day: 1, lock: inp.wall.map((size, k) => ({ n: "A" + (k + 1), size })), free: Object.fromEntries(inp.wall.map((z, k) => ["A" + (k + 1), z])), par: [], wrong: 0, fits: [], cart: null, gone: null, thief: null, hot: null, typed: [], said: [], calls: [], log: [], asked: [] });
  PLAY({
    id: "lld.locker",
    name: { e: "Which locker opens for your parcel?", c: "A locker station: best fit, one-time codes, expiry" },
    aim: { e: "See how lockers run on their own: the right size, a code that works once, a last day.", c: "Design a locker station with two dicts: free lockers and codes that work once." },
    link: { e: "The station is a class with two lists: free lockers, and codes with their parcels. A parcel moves a locker to the second list. A pickup or the last day moves it back.", c: "LockerSite keeps two dicts. deposit() takes a locker out of free and adds a code to by_code. release() undoes both, after a pickup or after the deadline." },
    story: { e: "Parcel lockers stand outside a supermarket. Nobody works there: the station itself chooses a locker and sends the code.", c: "<code>LockerSite</code> keeps the free lockers and one entry for each code. A code opens a locker once." },
    task: { e: "Work out which locker each parcel gets, and when a code opens a door.", c: "Work out which locker deposit() picks, and when pickup() opens one." },
    press: { e: "Press a code to type it into the keypad.", c: "Press a code to call pickup() with it." },
    watch: ({ rule, codes, wall, first }) => !first.length ? { e: "The wall after each parcel you bring. Which lockers are left for the next one?", c: `The wall after each ${c("deposit()")}. Which lockers are left for the next package?` }
      : codes === "count" ? { e: "The codes on the phones. Could a stranger work out one that was sent to somebody else?", c: "The codes that were sent. Could somebody work out one that they never got?" }
      : first.includes("guess") ? { e: "The line above the lockers counts the wrong codes. What changes at the third one?", c: `${c("wrong")} above the lockers. What changes when it gets to 3?` }
      : first.some(k => k in RANK && !wall.some(z => RANK[z] >= RANK[k])) ? { e: "The sizes under the lockers. Do they fit every parcel that comes?", c: "The sizes under the lockers. Is there one for every package that comes?" }
      : rule === "first" ? { e: "The empty room around a parcel in its locker. Who could have used it?", c: "The empty room around a package in its locker. Who could have used it?" }
      : { e: "The biggest free locker. Which parcels get it, and which ones don't?", c: `The biggest free locker. Which packages does ${c("deposit()")} put there, and which does it keep out?` },
    got: ({ rule, codes, wall, first }) => !first.length ? { e: "Two lists say where everything is: the free lockers, and the codes with their parcels. A new parcel moves a locker from the first list to the second, and a pickup moves it back.", c: `Two dicts say where everything is: ${c("free")} and ${c("by_code")}. ${c("deposit()")} moves a locker from the first to the second, and ${c("release()")} moves it back. So it's never in both.` }
      : codes === "count" ? { e: "If the codes count up, whoever has seen one can work out the others. The code is the only proof that a parcel is yours, so it must be drawn at random.", c: `With ${c("next(numbers)")}, whoever has one code knows its neighbours. The code is the only proof that a package is yours, so draw it with ${c("secrets")}: then one code says nothing about the next.` }
      : first.includes("guess") ? { e: "The code is the only proof, so it's drawn at random, out of very many. And after a few wrong ones the keypad stops, or somebody could try them all. The price: a customer with the right code may have to wait too.", c: `The code is the only proof, so ${c("secrets")} draws it out of a million. ${c("wrong")} stops anybody who wants to try them all. The price: while the keypad is locked, ${c("pickup()")} refuses a valid code too.` }
      : first.some(k => k in RANK && !wall.some(z => RANK[z] >= RANK[k])) ? { e: "A free locker only helps if the parcel fits in. So the station sometimes has to say no while doors are still free. No rule can make a locker bigger: the wall needs the right sizes.", c: `${c("fits")} asks for two things: the locker is free, and its rank is high enough. So "no locker fits" doesn't mean that all are taken. No rule can help when the wall has none that is big enough.` }
      : rule === "first" ? { e: "The first free one is easy to choose, but a small parcel can take the only large locker. Then there are free lockers, and a large parcel still finds none. A good choice thinks of the next one.", c: `${c("fits[0]")} never looks at the size, so a small package can take the only large locker. Then ${c("self.free")} still has entries, and a large package gets "no locker fits" all the same.` }
      : { e: "Each parcel gets the smallest free locker that fits, so the big ones stay free as long as possible. A code works once. And after the last day the parcel goes back, so it can't block a door for ever.", c: `Best fit keeps the big lockers free as long as it can. Every entry in ${c("by_code")} ends in ${c("release()")}, after a pickup or after its deadline: the locker is free again and the code is gone, in one step.` },
    quiz: ({ codes, first }) => codes === "count" || first.includes("guess") ? { q: { e: "The codes are random and have six digits. Now 100 lockers are full instead of 1. How does that change the chance that a guess opens a door?", c: `The codes are random, with six digits. Now ${c("by_code")} has 100 entries instead of 1. How does that change the chance that a guess opens a locker?` },
        opts: [{ e: "Not at all: there are still a million codes", c: "Not at all: there are still a million codes" }, { e: "It's lower, because fewer lockers are free", c: "It's lower, because fewer lockers are free" }, { e: "It's 100 times as high", c: "It's 100 times as high" }], a: 2,
        why: { e: "Each full locker has its own code, and any of them opens a door. So 100 of the million codes are right, not just one. That's why the keypad must also stop after a few wrong ones.", c: `${c("pickup()")} takes every code in ${c("by_code")}, so 100 of the million are right. Six digits alone are not enough: limit the tries as well. Asking for the number of the locker helps too.` } }
      : { q: { e: "The rule is \"smallest that fits\", and 2 small, 2 medium and 2 large lockers are free. Now 3 small parcels come, then 3 large ones. How many get a locker?", c: `Best fit, with 2 free lockers of each size. ${c("deposit()")} gets 3 packages of size S, then 3 of size L. How many of them get a code?` },
        opts: ["4", "5", "6"], a: 1,
        why: { e: "The small ones take both small lockers and one medium. Two large ones get the large lockers. The last one finds a medium locker free, but doesn't fit in. Six free lockers don't mean room for any six parcels.", c: `The three S take both S lockers and one M. Two of the L take the L lockers. For the last one, ${c("free")} still has an entry, but its rank is too low. So count free lockers by size, not all together.` } },
    start: START,
    inputs: [
      { k: "rule", n: { e: "Which locker?", c: "locker rule" }, t: "pick", opts: [["smallest", { e: "Smallest that fits", c: "Best fit" }], ["first", { e: "First free one", c: "First fit" }]] },
      { k: "codes", n: { e: "Codes", c: "codes" }, t: "pick", opts: [["random", { e: "Random", c: "secrets" }], ["count", { e: "1001, 1002, …", c: "Counting up" }]] },
      { k: "wall", n: { e: "Lockers (S, M or L)", c: "locker sizes, A1 first" }, t: "list", max: 20 },
    ],
    fix(n, k) { if (k === "wall") n.wall = n.wall.map(x => String(x).toUpperCase()); return n; },
    check: n => !Array.isArray(n.wall) || n.wall.length < 2 || n.wall.length > 5 || !n.wall.every(x => x in RANK) ? "Give 2 to 5 lockers, each one S, M or L." : "",
    turn: { inp: { rule: "smallest", codes: "random", wall: ["M", "L", "M", "S"], first: ["L", "S", "k2", "S", "k2", "day", "day", "day"] }, e: "Another wall. Ben is quick this time, and another parcel takes the same locker. Which doors open?", c: "Another wall. P2 is picked up at once, and its locker is used again. What does each call return?" },
    tries: [
      { n: { e: "Empty wall", c: "Nothing stored" }, inp: { rule: "smallest", codes: "random", wall: ["L", "S", "M", "M"], first: [] } },
      { n: { e: "First free one", c: "First fit wastes space" }, inp: { rule: "first", codes: "random", wall: ["L", "S", "M", "M"], first: ["S", "M", "L"] } },
      { n: { e: "Someone tries two codes", c: "Two wrong attempts" }, inp: { rule: "smallest", codes: "random", wall: ["S", "M", "L"], first: ["M", "L", "guess", "guess", "k1", "day", "k2"] } },
      { n: { e: "Only small lockers", c: "Only S lockers" }, inp: { rule: "smallest", codes: "random", wall: ["S", "S", "S"], first: ["S", "L", "S"] } },
    ],
    random(r) { const n = k => Math.floor(r() * k), z = () => "SML"[n(3)]; return { rule: r() < .7 ? "smallest" : "first", codes: r() < .7 ? "random" : "count", wall: Array.from({ length: 3 + n(3) }, z), first: [z(), z(), "day", z(), "k1", z()] }; },
    hint: { e: "Press a code to type it into the keypad. Bring parcels, or let a stranger guess, with the buttons.", c: "Press a code to call <code>pickup()</code> with it. The buttons call <code>deposit()</code>, <code>pickup()</code> with a guess, and <code>sweep()</code>." },
    code: ({ rule, codes }) => (codes === "random" ? R`RANK = {"S": 0, "M": 1, "L": 2}` : R`RANK, numbers = {"S": 0, "M": 1, "L": 2}, itertools.count(1001)`) + R`
class LockerSite:
    def __init__(self, lockers):         # {"A1": "L", ...}
        self.free, self.by_code, self.wrong = lockers, {}, 0
    def deposit(self, package, size, today):
        fits = sorted(n for n, s in self.free.items()
                      if RANK[s] >= RANK[size])
        if not fits: return "no locker fits"
` + (rule === "smallest" ? R`        locker = min(fits, key=lambda n: RANK[self.free[n]])` : R`        locker = fits[0]`) + "\n" + (codes === "random" ? R`        code = f"{secrets.randbelow(10**6):06d}"` : R`        code = str(next(numbers))`) + R`
        self.by_code[code] = (locker, self.free.pop(locker),
                              package, today + 2)
        return code
    def release(self, code):
        locker, size, package, _ = self.by_code.pop(code)
        self.free[locker] = size
        return f"{locker} opens: {package}"
    def pickup(self, code):
        if self.wrong == 3: return "keypad locked"
        if code in self.by_code: return self.release(code)
        self.wrong += 1
        return "wrong code"
    def sweep(self, today):
        self.wrong, entries = 0, self.by_code.items()
        late = [c for c, a in entries if a[3] < today]
        return [self.release(c) for c in late]`,
    run(inp, add) {
      const s = fresh(inp), made = [], n = inp.wall.length;
      add([4], s, `${n === 2 ? "Both" : "All " + num(n)} lockers are empty. ${inp.first.length ? "The first courier is on the way." : "Bring a parcel with the buttons."}`, `${c("free")} holds every locker and its size. ${c("by_code")} is empty: no code opens anything yet. ${inp.first.length ? "" : "Call a method with the buttons."}`);
      for (const k of inp.first) press(s, k, (...a) => { a[1] = JSON.parse(JSON.stringify(a[1])); made.push(a); }, inp);
      made.forEach(a => add(...a));
      if (made.length) { s.cart = s.gone = s.thief = s.hot = null; s.par.forEach(p => { if (p.st !== "in") p.st = "past"; });
        add(null, s, inp.codes === "count" ? "These codes count up, so one code tells you the next. The station can't see who types it: the code is the only proof." : inp.rule === "first" ? "This rule takes the first free locker that fits. It never asks if a smaller one would do, or who comes next." : "So the station has three rules: the smallest locker that fits, a code that works once, and a last day. With them, no parcel blocks a door for ever.",
          inp.codes === "count" ? `${c("next(numbers)")} makes codes that anybody can work out, and ${c("pickup()")} asks for nothing else.` : inp.rule === "first" ? `${c("fits[0]")} ignores the size, so a big locker may be gone before a big package comes.` : `${c("min()")} keeps big lockers free, ${c("release()")} ends each code, and ${c("sweep()")} makes sure that every entry ends some day.`); }
      return outOf(s);
    },
    act(s, key, add, inp, o) { let E = o && o.skipped ? "The steps before were finished first. " : ""; press(s, key, (l, st, e, d, q) => { add(l, st, E + e, E + d, q); E = ""; }, inp); },
    acts: (s, { code }) => [...["S", "M", "L"].map(k => ({ k, n: { e: cap(SZ[k]) + " parcel", c: `deposit ${k}` }, ic: "box" })), { k: "guess", more: true, n: { e: "Guess a code", c: "guess a code" }, ic: "eye" }, { k: "day", more: true, n: { e: "Next day", c: "sweep()" }, ic: "clock" }],
    tap: k => ({ act: k }),
    draw(s, { inp, code }) {
      const bw = inp.wall.map(z => ({ S: 50, M: 66, L: 86 })[z]), full = bw.reduce((a, b) => a + b, 0), room = 352 - 8 * (bw.length - 1), f = Math.min(1, room / full), W = bw.map(b => b * f), tot = W.reduce((a, b) => a + b, 0) + 8 * (W.length - 1); let x = (360 - tot) / 2;
      const X = W.map(w => { const m = x + w / 2; x += w + 8; return m; }), cart = s.cart !== null, inIt = k => s.par.find(p => p.st === "in" && p.l === k), late = s.par.filter(p => p.st === "back");
      // parcels that go back stand between the courier and the customer, closer together when there are more than three
      const gap = late.length > 3 ? 200 / late.length : 56, left = late.length > 3 ? 79 + gap / 2 : 118;
      // a locker is three lines on top of its name plate. The parcel stands inside, so wasted room can be seen
      const TOP = 156, tall = z => ({ S: 44, M: 54, L: 64 })[z], node = p => { const inside = p.st === "in", pw = Math.min({ S: 32, M: 42, L: 52 }[p.size], inside ? W[p.l] - 6 : gap - 4), at = inside ? [X[p.l], TOP - 3 - pw / 2] : p.st === "out" ? [242, 30] : [left + gap * Math.max(0, late.indexOf(p)), 30]; return { k: "p" + p.i, x: at[0], y: at[1], pic: "parcel", pw, v: inside ? "" : code ? "P" + p.i : who(p.i), cls: p.st === "no" ? "bad" : p.st === "out" ? s.thief ? "bad" : "ok" : p.st === "cart" ? "on" : "seen" }; };
      const look = k => { const p = inIt(k); return s.hot === k ? "on" : cart && s.fits.includes(k) ? "wait" : cart && !p ? "dim" : ""; }, corner = (k, n, x, y) => ({ k: n + k, x, y, v: "", hide: true });
      const sent = s.par.filter(p => p.code), use = sent.filter(p => p.st === "in"), old = sent.filter(p => p.st !== "in").slice(-Math.max(1, 6 - use.length)), show = sent.filter(p => use.includes(p) || old.includes(p));
      return [
        { t: "graph", h: 202, mw: 500, cap: code ? `today = ${s.day}, wrong = ${s.wrong}` : `Day ${s.day}${s.wrong === 3 ? ", keypad locked" : s.wrong ? `, ${s.wrong} of 3 wrong codes` : ""}`, alt: "The locker wall, with the courier on the left and the customer on the right", nodes: [
          { k: "cour", x: 46, y: 28, pw: 46, pic: "worker", v: "Courier" }, { k: "cust", x: 312, y: 28, pw: 46, pic: s.thief ? "thief" : "person", v: s.thief ? "Stranger" : "Customer" },
          ...s.lock.flatMap((l, k) => { const p = inIt(k), h = TOP - tall(l.size), a = X[k] - W[k] / 2 + 1, b = X[k] + W[k] / 2 - 1; return [corner(k, "tl", a, h), corner(k, "tr", b, h), corner(k, "bl", a, TOP + 6), corner(k, "br", b, TOP + 6),
            { k: "a" + k, x: X[k], y: TOP + 17, v: p ? code ? "P" + p.i : who(p.i) : "free", box: true, bw: W[k], sub: l.n + " " + (code ? l.size : SZ[l.size]), cls: look(k) }]; }),
          ...s.par.filter(p => p.st !== "past").map(node)],
          edges: s.lock.flatMap((l, k) => [["bl", "tl"], ["tl", "tr"], ["tr", "br"]].map(([a, b]) => ({ a: a + k, b: b + k, k: a + b + k, cls: s.hot === k ? "on" : "" }))) },
        { t: "vars", more: true, items: code ? [["today", s.day], ["wrong", s.wrong, s.wrong === 3 ? "bad" : ""], ["free", Object.keys(s.free).length + " of " + s.lock.length]] : [["Day", s.day], ["Wrong codes today", s.wrong === 3 ? "3, locked" : s.wrong + " of 3", s.wrong === 3 ? "bad" : ""], ["Free lockers", Object.keys(s.free).length + " of " + s.lock.length]] },
        { t: "cells", can: code ? "Press a code to call pickup()" : "Press a code to type it in", cap: code ? "codes sent (dashed: no longer in by_code)" : "Codes on people's phones", empty: code ? "none" : "no messages yet", items: show.map(p => ({ k: "c" + p.i, v: p.code, sub: p.st === "in" ? (code ? `P${p.i}, until ${p.until}` : `${who(p.i)}, until day ${p.until}`) : `${code ? "P" + p.i : who(p.i)}, ${p.how === "back" || p.st === "back" ? "too late" : p.how === "stolen" ? "stolen" : "used"}`, cls: p.st === "in" ? "" : "dim", tap: "k" + p.i, lbl: `Type in ${p.code}, sent to ${who(p.i)}` })) },
      ];
    },
    goals: [
      { n: { e: "Fill all the lockers of the first wall (L, S, M, M), with no parcel in a bigger locker than it needs", c: "Fill A1 to A4 (L, S, M, M) with no wasted size" }, hint: { e: "Read the sizes under the free lockers. Which parcels need exactly these sizes?", c: "Look at the sizes left in free. Which packages have exactly the same ranks?" }, how: { e: "Cho's large parcel is in A1 already. It brings one small parcel for A2 and two medium ones for A3 and A4. So every parcel has a locker of its own size.", c: "P3 (L) is in A1 already. It deposits one S and two M. min() finds the exact size each time, so no rank is wasted." },
        ok: x => x.inp.wall.join() === "L,S,M,M" && live(x.s).length === 4 && live(x.s).every(p => p.size === x.s.lock[p.l].size), by: { acts: ["S", "M", "M"] } },
      { n: { e: "Find out why codes must be random: let a stranger's guess open somebody's locker", c: "Make a guessed code open a locker" }, hint: { e: "Let the codes count up. What does one code tell you about the next one?", c: "Choose codes that count up. What does one code tell you about its neighbours?" }, how: { e: "It lets the codes count up, so the numbers lie side by side. A stranger who has seen one code tries the number next to it, and somebody else's door opens.", c: "With next(numbers), codes are neighbours. The guess is one away from a known code, it's in by_code, and pickup() opens that locker." },
        ok: x => x.s.log.some(e => e.k === "stolen"), by: { inp: { ...START, codes: "count" }, acts: ["S", "guess"] } },
      { n: { e: "Get a customer with the right code turned away", c: "Make pickup() refuse a valid code" }, hint: { e: "The keypad stops after three wrong codes in one day. Who could type them, with \"Guess a code\"?", c: "wrong can go up to 3 in one day. Which calls make it go up?" }, how: { e: "It lets a stranger guess three times, and after the third wrong code the keypad stops for today. So Cho has the right code and still gets nothing before tomorrow.", c: "Three guesses set wrong to 3. Now pickup() returns in its first line, even for P3's valid code. Only sweep() sets wrong back to 0." },
        ok: x => x.s.log.some(e => e.k === "locked" && e.good) && x.acts.length > 0, by: { acts: ["guess", "guess", "guess", "k3"] } },
    ],
    think: ["Follow <b>one parcel through its whole life</b>: comes in, waits, is picked up or goes back. Every way in needs a way out.", "Scarce big things go to those who need them. So give out the <b>smallest that fits</b> first.", "Ask who could cheat. If a code is the only proof, it must be hard to guess, work once and end some day.", "With many couriers, choosing a locker and marking it as taken must be <b>one step</b>. Otherwise two of them get the same one."],
    life: ["Parcel lockers at shops and stations send you a pickup code and a last day.", "Many websites send a login code that works once and only for a few minutes.", "A restaurant that seats two guests at the table for eight has a problem when a big family walks in."],
    map: [["The wall's list of empty lockers", "<code>self.free</code>, a dict from locker to size"], ["The message with the code", "The key in <code>self.by_code</code>"], ["What the wall remembers about a parcel", "The entry: locker, size, package, deadline"], ["Smallest that fits", "<code>min(fits, key=…)</code>, best fit"], ["The code is crossed out after use", "<code>by_code.pop(code)</code> in <code>release()</code>"], ["The morning look through the list", "<code>sweep(today)</code>, the expiry job"]],
    limit: "This is a small model. Its \"random\" codes come from a fixed list, so that every run can be checked, and one keypad lock stops everybody until the next day. Real stations usually lock for some minutes, give people more days, and draw a new code when one is already in use.",
    pre: "import itertools\nclass secrets:\n    i = 0\n    def randbelow(n):\n        while True:\n            secrets.i += 1\n            if secrets.i in PARCELS: return (secrets.i ** 2 * 791927 + secrets.i * 377003 + 312577) % n",
    py(inp, acts) { const s = fresh(inp); for (const k of inp.first.concat(acts)) press(s, k, () => { }, inp); return `PARCELS = [${s.par.filter(p => p.code).map(p => p.i).join(", ")}]\nsite = LockerSite({${s.lock.map(l => `"${l.n}": "${l.size}"`).join(", ")}})\nlog = [${s.calls.map(x => "site." + x).join(", ")}]\nRESULT = [log, [[c, a[0], a[2], a[3]] for c, a in site.by_code.items()], site.free, site.wrong]`; },
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
}
// ==== lld.elevator ====
// Two lifts get the same button presses: one finishes its direction before it turns (LOOK), one obeys the order of the presses.
(() => {
  const TOP = 8, c = x => `<code>${x}</code>`, fl = n => n === 1 ? "1 floor" : n + " floors", and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const set = L => L.length ? "{" + L.join(", ") + "}" : "set()", sorted = L => L.slice().sort((x, y) => x - y);
  const START = { at: 0, first: ["f5", "f2", "f8", "go", "f1", "f6", "go", "go", "go", "go"] };
  const fresh = inp => ({ a: { floor: inp.at, dir: 0, up: [], down: [], travel: 0 }, b: { floor: inp.at, q: [], travel: 0 }, hot: null, went: false, age: {}, got: [], stops: [], stopsB: [], presses: 0, asked: [] });
  const todo = s => s.a.up.length + s.a.down.length + s.b.q.length;
  const ask = (s, k, q) => { if (!q || s.asked.includes(k)) return null; s.asked.push(k); return q; };
  const pick = (right, others) => { const L = sorted([...new Set([right, ...others])]); return { opts: L.map(f => ({ e: "Floor " + f, c: String(f) })), a: L.indexOf(right) }; };

  function press(s, f, add) {
    const { a, b } = s, side = f > a.floor ? "up" : f < a.floor ? "down" : "", had = side && a[side].includes(f), hadB = b.q.includes(f), here = b.floor === f;
    s.hot = f; s.went = false;
    if (side && !had) { a[side].push(f); a[side].sort((x, y) => x - y); s.age[f] = 0; }
    if (!hadB && !here) b.q.push(f);
    if (side && !had || !hadB && !here) s.presses++;
    const behind = side === "down" && a.dir > 0 || side === "up" && a.dir < 0;
    const L = !side ? `The left lift is already standing at ${f}, so it has nothing to add.` : had ? `The left lift already has ${f} on its list. Pressing again doesn't make it come sooner.` : behind ? `Floor ${f} is behind the left lift now, so it joins the stops for the way <b>${side === "up" ? "up" : "back down"}</b>.` : `Floor ${f} is ${side === "up" ? "above" : "below"} the left lift, so it joins the stops for the way <b>${side}</b>.`;
    const M = here ? `The right lift is there already.` : hadB ? `The right lift has it already too.` : b.q.length === 1 ? `The right lift writes it down as the first on its list.` : `The right lift puts it at the end of its list, as number ${b.q.length}.`;
    add(side === "down" ? [6, 7] : side ? [6] : [6, 7], s, `Somebody presses ${f}. ${L} ${had && hadB ? "" : M}`.trim(),
      (!side ? `${c(`request(${f})`)} is neither above nor below ${c("self.floor")}, so nothing is stored.` : had ? `${c(`self.${side}`)} is a set and has ${f} already, so ${c(`request(${f})`)} changes nothing.` : `${f} is ${side === "up" ? "above" : "below"} ${c("self.floor")} (${a.floor}), so ${c(`request(${f})`)} adds it to ${c("self." + side)}.${behind ? ` ${c("self.dir")} stays ${a.dir}: a new request never turns the car.` : ""}`) + (here || hadB ? "" : ` The queue on the right appends it at position ${b.q.length}.`));
  }

  function go(s, add) {
    const { a, b } = s, from = a.floor, was = a.dir, up = a.up.slice(), down = a.down.slice(), bf = b.floor, q0 = b.q.slice(), A = up.concat(down);
    let n = null, lines, why = "", whyC = "";
    if (a.dir >= 0 && up.length) { n = up[0]; a.dir = 1; lines = [9, 10]; }
    else if (down.length) { n = down[down.length - 1]; a.dir = -1; lines = [9, 11, 12]; }
    else if (up.length) { n = up[0]; a.dir = 1; lines = [9, 11, 13, 14]; }
    else { a.dir = 0; lines = [9, 11, 13, 16, 17]; }
    s.hot = null; s.went = true; s.stops.push(n);
    if (n !== null) {
      a.up = up.filter(f => f !== n); a.down = down.filter(f => f !== n); a.travel += Math.abs(n - from); a.floor = n; lines.push(18, 19, 20, 21, 22);
      s.got.push({ f: n, others: s.age[n] || 0 }); delete s.age[n]; for (const f of a.up.concat(a.down)) s.age[f]++;
      const turned = was && was !== a.dir, ahead = a.dir > 0 ? "above" : "below", rest = a.dir > 0 ? down : up;
      why = turned ? `Nobody is left ${a.dir > 0 ? "below" : "above"}, so <b>now</b> the left lift turns round and stops at ${n}.` : `The left lift stops at ${n}, the nearest wanted floor ${ahead} it.${rest.length ? ` ${rest.length > 1 ? "Floors" : "Floor"} ${and(rest)} must wait until it turns.` : ""}`;
      whyC = turned ? `${c(was > 0 ? "self.up" : "self.down")} is empty, so ${c("dir")} flips to ${a.dir} and ${c(a.dir > 0 ? "min(self.up)" : "max(self.down)")} gives ${n}.` : a.dir > 0 ? `${c("min(self.up)")} gives ${n}, the nearest stop above.${down.length ? ` ${c("self.down")} isn't looked at while ${c("self.up")} has stops.` : ""}` : `${c("max(self.down)")} gives ${n}, the nearest stop below.${up.length ? ` ${c("self.up")} waits while ${c("self.down")} has stops.` : ""}`;
    } else { why = "Nobody is waiting for the left lift, so it stays where it is and saves power."; whyC = `Both sets are empty, so ${c("step()")} sets ${c("dir")} to 0 (idle) and returns ${c("None")}.`; }
    let two = "", twoC = "";
    if (q0.length) {
      const m = q0[0], d = Math.abs(m - bf), pass = sorted(q0.filter(f => (f - bf) * (f - m) < 0)); b.q.shift(); b.floor = m; b.travel += d; s.stopsB.push(m);
      two = ` The right one goes ${fl(d)} ${m > bf ? "up" : "down"} to ${m}, the oldest press${pass.length ? `, and rushes past ${and(pass)}` : ""}.`; twoC = ` The queue takes its oldest entry, ${m}: ${fl(d)}${pass.length ? `, past ${and(pass)}` : ""}.`;
    }
    let Q = null;
    if (n !== null) {
      if (A.length > 2 && q0.length && !was && (q0[0] - from) * a.dir > (n - from) * a.dir) Q = ask(s, "first", { q: { e: `Floor ${q0[0]} was pressed first. Where does the left lift stop first?`, c: `up is ${set(up)}, down is ${set(down)}, dir is 0. What does step() return?` }, ...pick(n, A.slice(0, 3)), why: { e: `Floor ${n} is on the way. Stopping there costs no extra travel, and driving past means coming back later.`, c: `The branch for ${a.dir > 0 ? "up" : "down"} runs first, and ${a.dir > 0 ? "min" : "max"} picks the nearest stop, whatever was pressed first.` } });
      const near = A.reduce((x, y) => Math.abs(y - from) < Math.abs(x - from) ? y : x);
      if (!Q && was && was === a.dir && Math.abs(near - from) < Math.abs(n - from)) Q = ask(s, "behind", { q: { e: `The left lift is at ${from}, going ${was > 0 ? "up" : "down"}. Floor ${near} is the closest one that waits. Where does it go next?`, c: `floor is ${from}, dir is ${was}, up is ${set(up)}, down is ${set(down)}. What does step() return?` }, ...pick(n, [near, ...A.filter(f => f !== n && f !== near).slice(-1)]), why: { e: `It keeps its direction while anyone waits ahead. If it turned for every close floor, the people further on might wait for ever.`, c: `dir is ${was}, so ${was > 0 ? "self.up" : "self.down"} is used until it's empty. That's what LOOK means: turn only when nothing is ahead.` } });
      if (!Q && q0.length > 1) { const m = q0[0], cl = q0.reduce((x, y) => Math.abs(y - bf) < Math.abs(x - bf) ? y : x); if (cl !== m) Q = ask(s, "queue", { q: { e: `Now the right lift. It's at ${bf}, and its list says ${q0.join(", then ")}. Where does it go?`, c: `The queue on the right is at ${bf} and holds [${q0.join(", ")}]. Which floor is next?` }, ...pick(m, [cl, q0[q0.length - 1]]), why: { e: `It obeys the order of the presses, even when somebody else is closer. That's fair at first sight, but it costs a lot of driving.`, c: `First come, first served ignores the distance. So the car zigzags, and the travel adds up.` } }); }
    }
    add(lines, s, why + two, whyC + twoC, Q);
    if (!todo(s) && A.length + q0.length) done(s, add);
  }
  function done(s, add) {
    const x = s.a.travel, y = s.b.travel, same = sorted(s.stops.filter(f => f !== null)).join() === sorted(s.stopsB).join(); s.went = false;
    const E = x < y ? `The left lift drove ${fl(x)}, the right one ${fl(y)}. ${same ? "The stops were the same: only the order was different." : "The right one paid for every change of direction."}` : x > y ? `This time the right lift drove less: ${fl(y)} against ${fl(x)}. Going on in one direction isn't always the shortest way, but nobody can be forgotten.` : `Both drove ${fl(x)} so far. With few stops, or stops pressed in a good order, the two are equal.`;
    add(null, s, `Everybody has been served. ${E}`, `All sets are empty. LOOK travelled ${x}, first come, first served ${y}. ${x < y ? "Same requests, better order." : x > y ? "LOOK isn't always the shortest route. It bounds the waiting: at most one sweep up and one down." : "No difference for these requests."}`);
  }
  function key(s, k, add) {
    if (k === "go") go(s, add);
    else if (k === "all") { let n = 0; do go(s, add); while (todo(s) && ++n < 30); }
    else press(s, +k.slice(1), add);
  }
  const outOf = s => [s.stops, s.a.floor, s.a.dir, s.a.up, s.a.down, s.a.travel, s.stopsB, s.b.travel];
  const n = (r, k) => Math.floor(r() * k), Y = f => 72 + (TOP - f) * 32;
  PLAY({
    id: "lld.elevator",
    name: { e: "Which floor does the lift go to next?", c: "One elevator with LOOK scheduling" },
    aim: { e: "See why a lift that first finishes one direction mostly drives less.", c: "See how LOOK picks the next stop, and how it compares with a queue." },
    link: { e: "The left lift follows LOOK: it keeps its direction until nobody waits ahead. Its floor, its direction and its stops are its state. The right one is first come, first served.", c: "step() is LOOK: it takes the nearest stop ahead and flips dir when none is left. floor, dir, up and down are the state. The queue on the right is first come, first served." },
    story: { e: "Two lifts get the same calls. The left one turns only when nobody waits ahead. The right one obeys the order of the presses.", c: "<code>Elevator</code> has a direction and two sets of stops. The queue on the right isn't in the code: it serves the oldest request first." },
    task: { e: "Work out where each lift goes next, and which of them drives further.", c: "Work out what step() returns each time, and which car travels further." },
    press: { e: "Press a floor number on the left to call both lifts there.", c: "Press a floor number on the left to call request(f)." },
    watch: ({ first }) => !first.length ? { e: "The two numbers at the top: how far each lift has driven. What makes one of them grow faster?", c: `${c("travel")} at the top, for each car. What makes one of them grow faster?` }
      : { e: "The arrow next to each lift. How often does it turn round?", c: "The arrow next to each car. How often does it turn round?" },
    got: inp => { const s = fresh(inp); inp.first.forEach(k => key(s, k, () => { })); const x = s.a.travel, y = s.b.travel;
      return !inp.first.length ? { e: "The left lift remembers only three things: where it is, which way it's going, and which floors are waiting. From these it finds one stop at a time, so a new press can come at any moment.", c: `The state is ${c("floor")}, ${c("dir")} and two sets of stops (${c("travel")} only counts). ${c("step()")} works out one stop at a time, so ${c("request()")} may come at any moment, also in the middle of a trip.` }
        : x < y ? { e: "The first press isn't always the best first stop. A lift that takes everybody on its way, and turns only when nobody is left ahead, mostly drives less. And nobody is forgotten, because it always turns in the end.", c: `LOOK takes the nearest stop ahead, and flips ${c("dir")} only when nothing is left there. Compared with serving the oldest request first, that mostly means less ${c("travel")}, and no request is put off for ever.` }
        : x > y ? { e: "A rule can be good without winning every time. Going on in one direction sometimes costs a few floors more. But it keeps a promise: the lift turns as soon as nobody is left ahead, so everybody's turn comes.", c: `LOOK isn't the shortest route for every list of requests. What it gives you is a limit: ${c("dir")} flips as soon as nothing is left ahead, so each request gets its turn after one sweep up and one down at most.` }
        : { e: "With few presses, or presses that already lie along the way, both rules can be equally good. The difference shows when many presses jump up and down. So compare two plans with a messy list as well.", c: "With few requests, or requests that already lie along the way, the queue can be as good as LOOK. The difference shows when many requests jump up and down. So compare two schedulers with a messy list as well." }; },
    quiz: { q: { e: "A third lift always goes to the closest floor where somebody waits. It's at 0. You wait on 8, and all morning somebody waits on 1 or 2. When does it come?", c: `A third car always takes the stop closest to ${c("floor")}. It's at 0. There is a request for 8, and all morning there is also one for 1 or 2. When does it get to 8?` },
      opts: [{ e: "Only when nobody waits on 1 or 2", c: "Only when 1 and 2 have no request" }, { e: "After one stop at 1 and one at 2", c: "After one stop at 1 and one at 2" }, { e: "As soon as you have waited longest", c: "As soon as 8 is the oldest request" }], a: 0,
      why: { e: "Somebody closer is always there, so you wait all morning. A lift that keeps its direction can't forget you: once it goes up, it goes on until nobody above is left.", c: `A closer request always wins, so 8 waits all morning: that's called starvation. LOOK keeps ${c("dir")} while there are stops ahead, so on its way up it always gets to 8.` } },
    start: START,
    inputs: [{ k: "at", n: { e: "Both lifts start at floor", c: "start floor" }, t: "range", min: 0, max: TOP }],
    turn: { inp: { at: 8, first: ["f4", "f6", "f1", "go", "f7", "f2", "go", "go", "go", "go"] }, e: "This time both lifts start at the top. Where does each one stop next, and who drives less?", c: "This time both cars start at floor 8. What does step() return, and what does the queue do?" },
    tries: [
      { n: { e: "Empty building", c: "No requests yet" }, inp: { at: 0, first: [] } },
      { n: { e: "Zigzag presses", c: "Worst for a queue" }, inp: { at: 4, first: ["f8", "f0", "f7", "f1", "go", "go", "go", "go"] } },
      { n: { e: "Already in order", c: "No difference" }, inp: { at: 0, first: ["f2", "f4", "f7", "go", "go", "go"] } },
    ],
    random(r) { const L = [], m = 3 + n(r, 3); for (let i = 0; i < m; i++) L.push("f" + n(r, TOP + 1)); L.push("go", "f" + n(r, TOP + 1), "f" + n(r, TOP + 1), "go", "go"); return { at: n(r, TOP + 1), first: L }; },
    hint: { e: "Press a floor in the picture whenever you like, also while the lifts are on their way.", c: "Press a floor to call <code>request()</code>. The button calls <code>step()</code>: each car goes to its next stop." },
    code: R`class Elevator:
    def __init__(self, floor):
        self.floor, self.dir, self.travel = floor, 0, 0
        self.up, self.down = set(), set()
    def request(self, f):
        if f > self.floor: self.up.add(f)
        elif f < self.floor: self.down.add(f)
    def step(self):
        if self.dir >= 0 and self.up:
            self.dir, nxt = 1, min(self.up)
        elif self.down:
            self.dir, nxt = -1, max(self.down)
        elif self.up:
            self.dir, nxt = 1, min(self.up)
        else:
            self.dir = 0
            return None
        self.up.discard(nxt)
        self.down.discard(nxt)
        self.travel += abs(nxt - self.floor)
        self.floor = nxt
        return nxt`,
    run(inp, add) {
      const s = fresh(inp), L = inp.first;
      add([3, 4], s, `Both lifts wait at floor ${inp.at}. ${L.length ? "The arrows will mark the left lift's stops, the numbers the right lift's list." : "<b>Your turn:</b> press some floors, then \"Next stop\"."}`, `A new car has <code>dir = 0</code> (idle) and two empty sets. ${L.length ? "A stop will show as an arrow on the left, and as its place in the queue on the right." : "Press some floors, then <code>step()</code>."}`);
      for (const k of L) key(s, k, add);
      if (L.length && todo(s)) { s.hot = null; s.went = false; add(null, s, "Some people are still waiting. The left lift takes them on its way, the right one in the order of their presses.", `Some requests are still open. LOOK takes the nearest one ahead, the queue takes the oldest.`); }
      return outOf(s);
    },
    act(s, k, add, inp, o) { let E = o && o.skipped && s.stops.length ? "The steps before were finished first. " : ""; key(s, k, (l, st, e, d, q) => { add(l, st, E + e, E + d, q); E = ""; }); },
    acts: (s, { code }) => [{ k: "go", n: { e: "Next stop", c: "step()" }, ic: code ? "" : "fwd" }, { k: "all", n: { e: "Serve everybody", c: "step() to the end" }, ic: code ? "" : "skip", off: !todo(s) }],
    tap: k => ({ act: k }),
    draw(s, { code }) {
      const { a, b } = s, F = Array.from({ length: TOP + 1 }, (_, f) => f), ar = d => d > 0 ? "↑ " : d < 0 ? "↓ " : "", bd = b.q.length ? b.q[0] - b.floor : 0, X = 160, Z = 284;
      return [
        { t: "graph", h: 348, mw: 430, can: code ? "Press a floor number: request(f)" : "Press a floor number to call the lifts", alt: "Nine floors and two lift shafts", nodes: [
          { k: "ha", x: X, y: 18, v: code ? "LOOK" : "Keeps going", sub: code ? "travel = " + a.travel : "drove " + fl(a.travel), box: true, bw: 104 }, { k: "hb", x: Z, y: 18, v: code ? "queue" : "In order", sub: code ? "travel = " + b.travel : "drove " + fl(b.travel), box: true, bw: 104 },
          ...F.map(f => ({ k: "f" + f, x: 40, y: Y(f), v: f, r: 15, tap: "f" + f, lbl: "Press floor " + f, cls: s.hot === f ? "on" : a.up.includes(f) || a.down.includes(f) || b.q.includes(f) ? "wait" : "" })),
          ...F.map(f => { const p = a.up.includes(f) ? "↑" : a.down.includes(f) ? "↓" : ""; return { k: "a" + f, x: X, y: Y(f), v: p, r: p ? 12 : 4, cls: p ? "seen" : "" }; }),
          ...F.map(f => { const i = b.q.indexOf(f); return { k: "b" + f, x: Z, y: Y(f), v: i < 0 ? "" : i + 1, r: i < 0 ? 4 : 12, cls: i < 0 ? "" : "seen" }; }),
          { k: "A", x: X, y: Y(a.floor), v: ar(a.dir) + a.floor, pic: "lift", pw: 38, lab: "right", cls: "on" }, { k: "B", x: Z, y: Y(b.floor), v: ar(bd) + b.floor, pic: "lift", pw: 38, lab: "right", cls: "on" }],
          edges: [{ a: "a8", b: "a0" }, { a: "b8", b: "b0" }] },
        { t: "vars", more: true, items: code ? [["dir", a.dir], ["up", set(a.up)], ["down", set(a.down)], ["travel", a.travel], ["queue travel", b.travel]] : [["Left lift, on the way up", a.up.join(", ") || "nobody"], ["on the way down", a.down.slice().reverse().join(", ") || "nobody"], ["Right lift's list", b.q.join(", ") || "empty"]] },
      ];
    },
    goals: [
      { n: { e: "With 5 presses or fewer in an empty building, make the right lift drive 20 floors more than the left", c: "From no requests: at most 5, and the queue travels 20 more than LOOK" }, hint: { e: "Begin with \"Empty building\". Which order of presses sends the right lift up and down each time?", c: "Begin with no requests. Which order makes the queue jump up and down each time?" }, how: { e: "It presses 8, 1, 7, 2, 6. The left lift goes up once and drives 8 floors. The right one goes up and down each time: 8 + 7 + 6 + 5 + 4 = 30 floors.", c: "It requests 8, 1, 7, 2, 6. LOOK needs one sweep up: 8. The queue jumps each time: 8 + 7 + 6 + 5 + 4 = 30." },
        ok: x => !x.inp.first.length && x.s.presses <= 5 && !todo(x.s) && x.s.b.travel - x.s.a.travel >= 20, by: { inp: { at: 0, first: [] }, acts: ["f8", "f1", "f7", "f2", "f6", "all"] } },
      { n: { e: "Find a case where the right lift drives less than the left one", c: "Find requests where the queue travels less than LOOK" }, hint: { e: "The left lift begins upwards if anybody waits there. When is that the longer way?", c: "An idle car looks at self.up first. When is that the longer way?" }, how: { e: "Both start at 4. The left lift first goes up to 8, then down to 3: 4 + 5 = 9 floors. The right one goes to 3 first, then up to 8: 1 + 5 = 6 floors.", c: "Both start at 4. LOOK goes to 8, then 3: 4 + 5 = 9. The queue goes to 3, then 8: 1 + 5 = 6." },
        ok: x => x.s.presses > 0 && !todo(x.s) && x.s.b.travel < x.s.a.travel, by: { inp: { at: 4, first: [] }, acts: ["f3", "f8", "all"] } },
      { n: { e: "Let somebody on floor 1 wait while the left lift stops at 4 other floors first", c: "Request floor 1 so that LOOK makes 4 other stops before it" }, hint: { e: "The left lift turns only when nobody waits ahead. When must floor 1 be pressed?", c: "dir flips only when nothing is left ahead. When must request(1) come?" }, how: { e: "It presses floor 1 only after the lift has stopped at 3. Then 1 is behind it, and 5, 6, 7 and 8 are all ahead. So those four come first.", c: "It calls request(1) when the car is at 3 and going up. So 1 goes into self.down, and self.up still holds 5, 6, 7 and 8." },
        ok: x => x.s.got.some(g => g.f === 1 && g.others >= 4), by: { inp: { at: 0, first: [] }, acts: ["f3", "f5", "f6", "f7", "f8", "go", "f1", "all"] } },
    ],
    think: ["When jobs lie along a line, ask whether you can do them <b>on the way</b>. The order in which they were asked for is rarely the best one.", "\"Always go to the closest\" sounds clever, but somebody far away may wait for ever. Finishing one direction puts a limit on the waiting.", "Give each lift its own state, and let a separate <b>dispatcher</b> decide which lift answers a call. Then that rule can change without touching the lifts.", "Compare plans by a number you can count, such as floors driven, and look for a case where your favourite loses."],
    life: ["Real lifts collect everybody who is going their way and turn only when nobody is left ahead.", "Older hard disks moved a reading arm over the disk, and served requests in this order. It's still called the elevator algorithm.", "A bus drives its whole line before it turns, even if someone waves behind it."],
    map: [["The floors to stop at on the way up", "The set <code>self.up</code>"], ["The floors for the way down", "The set <code>self.down</code>"], ["The arrow on the lift", "<code>self.dir</code>: 1, -1, or 0 for idle"], ["Pressing a button", "<code>request(f)</code>"], ["Going to the next stop", "<code>step()</code>"], ["Turning when nobody is ahead", "The <code>elif</code> after an empty set"]],
    limit: "Here both lifts make one stop per step, whatever the distance. In a real building, a press in the hall also says \"up\" or \"down\", doors take time, a full lift drives on, and lifts can be taken out of service. With several lifts, a dispatcher gives each call to one of them.",
    pre: "class Fifo:\n    def __init__(self, floor): self.floor, self.q, self.travel, self.log = floor, [], 0, []\n    def request(self, f):\n        if f != self.floor and f not in self.q: self.q.append(f)\n    def step(self):\n        if self.q:\n            n = self.q.pop(0); self.travel += abs(n - self.floor); self.floor = n; self.log.append(n)",
    py: (inp, acts) => `e, q, log = Elevator(${inp.at}), Fifo(${inp.at}), []\nfor k in ${JSON.stringify(inp.first.concat(acts))}:\n    if k[0] == "f": e.request(int(k[1:])); q.request(int(k[1:])); continue\n    while True:\n        log.append(e.step()); q.step()\n        if k == "go" or not (e.up or e.down or q.q): break\nRESULT = [log, e.floor, e.dir, sorted(e.up), sorted(e.down), e.travel, q.log, q.travel]`,
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
// ==== lld.snake ====
{
// Snakes and Ladders: one list of "land here, go there", a queue of players, and dice that come from outside.
(() => {
  const SIZE = 30, NAMES = ["Ana", "Ben", "Cy"], FACE = { Ana: "woman", Ben: "man", Cy: "child" }, c = x => `<code>${x}</code>`, FAIR = "4 1 6 3 2 5 5 3 1 6 2 4 3 6 4 1 5 2 2 6 1 4 5 3".split(" ").map(Number);   // a fixed list that looks random, so that every run can be checked
  const JUMPS = [[3, 22], [5, 8], [20, 29], [17, 4], [27, 1]], START = { players: 2, jumps: JUMPS, first: [3, 5, 5, 6, 3, 6, 2, 1] };
  const low = p => p.toLowerCase(), kind = (a, b) => b > a ? "ladder" : "snake", row = n => Math.floor((n - 1) / 6), X = n => { const k = (n - 1) % 6; return 34 + 58.4 * (row(n) % 2 ? 5 - k : k); }, Y = n => 26 + (4 - row(n)) * 48;
  const ask = (s, k, q) => { if (!q || s.asked.includes(k)) return null; s.asked.push(k); return q; };
  const fresh = inp => ({ jumps: Object.fromEntries(inp.jumps), turns: NAMES.slice(0, inp.players), pos: Object.fromEntries(NAMES.slice(0, inp.players).map(p => [p, 0])), now: null, roll: null, hot: null, pick: null, won: null, fair: 0, count: 0, log: [], ops: [], mine: [], asked: [] });
  const where = n => n ? `square ${n}` : "the start";

  function turn(s, roll, add) {
    s.pick = null;
    if (s.won) { s.hot = null; return add(null, s, `The game is over, ${s.won} has won. Press "New game" to play again on the same board.`, `${c("play()")} has returned ${c(`"${low(s.won)}"`)}. Press "new Game" for new positions on the same board.`); }
    const p = s.turns.shift(), from = s.pos[p], n = from + roll, to = s.jumps[n], first = !s.count; s.now = p; s.roll = roll; s.ops.push(["roll", roll]); s.count++;
    const nxt = s.turns[0] || p, over = Object.keys(s.jumps).map(Number).find(a => a > from && a < n);
    const back = () => { s.turns.push(p); s.now = null; };
    if (n > SIZE) {
      const b = 2 * SIZE - n, Q = ask(s, "over", { q: { e: `${p} is on ${from} and rolls ${roll}. The last square is ${SIZE}. Where does ${p} go?`, c: `move(${from}, ${roll}) on a board of size ${SIZE}. What does it return?` }, opts: [{ e: `Onto ${SIZE}, and wins`, c: String(SIZE) }, { e: `Nowhere: ${p} stays on ${from}`, c: String(from) }, ...(b !== from && b > 0 ? [{ e: `To ${SIZE} and back again, to ${b}`, c: String(b) }] : [])], a: 1, why: { e: `In this family the last square must be hit exactly. Other families bounce back, so ask about the rule before you start.`, c: `nxt is ${n}, more than size, so move() returns pos. It's a rule the interviewer may see differently: ask first.` } });
      s.hot = from || null; s.log.push({ k: "stay", p }); back();
      return add([20, 21, 22, 23, 10, 11, 24, 25], s, `${p} rolls ${roll}, but only ${SIZE - from} would do. So ${p} stays on ${from} and goes to the end of the line, like after any other turn.`, `${from} + ${roll} is ${n}, over ${c("self.size")}, so ${c("move()")} returns ${c("pos")} unchanged. ${c("append")} still puts ${c(low(p))} at the back.`, Q);
    }
    s.pos[p] = n; s.hot = n;
    const Q = over !== undefined && to === undefined && s.jumps[over] !== n ? ask(s, "pass", { q: { e: `${p} is ${from ? "on " + from : "at the start"} and rolls ${roll}. A ${kind(over, s.jumps[over])} starts on ${over}. Where is ${p} after this turn?`, c: `jumps has ${over}: ${s.jumps[over]}. What does move(${from}, ${roll}) return?` }, opts: [{ e: `On ${s.jumps[over]}, because of the ${kind(over, s.jumps[over])}`, c: String(s.jumps[over]) }, { e: `On ${n}`, c: String(n) }, { e: `On ${over}, where it starts`, c: String(over) }], a: 1, why: { e: `Only the square where you land counts. Walking over the start of a ${kind(over, s.jumps[over])} does nothing.`, c: `move() looks up one square only, nxt = ${n}. The squares in between are never checked.` } }) : null;
    if (to === undefined) {
      if (n === SIZE) { s.won = p; s.now = null; s.log.push({ k: "win", p, turns: s.count }); return add([20, 21, 22, 23, 10, 11, 12, 24], s, `${p} rolls ${roll}, lands exactly on ${SIZE} and <b>wins</b>. Nobody else gets a turn.`, `${c(`pos["${low(p)}"]`)} equals ${c("size")}, so ${c("play()")} returns the winner. ${c(low(p))} isn't put back into ${c("turns")}.`); }
      s.log.push({ k: "move", p }); back();
      return add([20, 21, 22, 23, 10, 11, 12, 24, 25], s, `${p} rolls ${roll} and walks from ${where(from)} to ${n}. ${over !== undefined ? `The ${kind(over, s.jumps[over])} on ${over} doesn't matter, because ${p} only walked over it.` : `Nothing starts there.`}${first || s.count < 4 ? ` ${p} goes to the end of the line, so ${nxt} is next.` : ""}`, `${c(`jumps.get(${n}, ${n})`)} finds no entry and gives ${n} back. Then ${c(low(p))} goes to the back of ${c("turns")}.`, Q);
    }
    const K = kind(n, to);
    add([20, 21, 22, 23, 10, 11], s, `${p} rolls ${roll} and lands on ${n}. ${K === "ladder" ? "That's the foot of a ladder." : "A snake is lying there."}`, `${c("popleft()")} gives ${c(low(p))}, the dice give ${roll}, and ${c("nxt")} is ${n}. That is a key in ${c("jumps")}.`,
      K === "ladder" && from && s.log.some(e => e.k === "ladder") ? ask(s, "land", { q: { e: `The board's list has the line "${n} goes to ${to}". ${p} is on ${from} and rolls ${roll}. Where is ${p} at the end of this turn?`, c: `jumps has ${n}: ${to}. What does move(${from}, ${roll}) return?` }, opts: [{ e: `On ${to}`, c: String(to) }, { e: `On ${n}`, c: String(n) }, { e: `On ${to + roll}`, c: String(to + roll) }], a: 0, why: { e: `${from} + ${roll} = ${n}, and there the list sends ${p} on to ${to}.`, c: `nxt is ${from} + ${roll} = ${n}, and jumps.get(${n}, ${n}) gives ${to}.` } }) : null);
    s.pos[p] = to; s.hot = to; s.log.push({ k: K, p, a: n, mine: s.mine.includes(n) });
    const same = K === "snake" && s.log.some(e => e.k === "ladder") ? ask(s, "same", { q: { e: `The program had a line for ladders: "if you land here, go there". What does it need for the snake?`, c: `jumps.get(nxt, nxt) handled the ladder. What handles the snake ${n}: ${to}?` }, opts: [{ e: "A second rule for sliding down", c: "Another if, for snakes" }, { e: "A warning before the player lands", c: "A check in Game before move()" }, { e: "Nothing new, it's the same line", c: "The same jumps.get()" }], a: 2, why: { e: `Up or down makes no difference: both say "land here, go there". One list holds them all, so a new board needs no new program.`, c: `A snake is a pair whose end is smaller than its start. The same jumps.get() does both, so the board is data.` } }) : null;
    if (to === SIZE) { s.won = p; s.now = null; s.log.push({ k: "win", p, turns: s.count }); return add([12, 23, 24], s, `The ladder leads straight to ${SIZE}, so ${p} <b>wins</b>.`, `${c("move()")} returns ${SIZE}, which equals ${c("size")}. So ${c("play()")} returns ${c(`"${low(p)}"`)}.`); }
    back();
    return add([12, 23, 24, 25], s, K === "ladder" ? `The board's list says "${n} goes to ${to}", so ${p} climbs up. Then it's ${nxt}'s turn.` : `The board's list says "${n} goes to ${to}", so ${p} slides down. That is the same kind of entry as a ladder, only the end is lower.`, `${c(`jumps.get(${n}, ${n})`)} returns ${to}. ${K === "ladder" ? `A ladder is just a pair: ${c(`${n}: ${to}`)}.` : `The line never asks whether it was a snake.`} ${c(low(p))} goes to the back of ${c("turns")}.`, same);
  }

  function square(s, n, add) {
    const to = s.jumps[n], say = (e, d, l) => add(l || null, s, e, d); s.hot = null;
    if (s.pick === null) {
      const into = Object.keys(s.jumps).map(Number).find(a => s.jumps[a] === n);
      if (n === SIZE) return say(`Nothing can start on ${SIZE}: whoever gets there has already won. Press the square where your snake or ladder should start.`, `A jump can't start on ${c("size")}: the game ends there. Press another start.`);
      if (into !== undefined) return say(`The ${kind(into, n)} from ${into} ends on ${n}, so nothing may start here. To take that one away, press ${into} twice.`, `${n} is already a value in ${c("jumps")}, so using it as a key would make a chain. Press ${into} twice to remove that entry.`);
      s.pick = n; return say(to === undefined ? `Something new will start on ${n}. Now press the square where it ends: higher makes a ladder, lower makes a snake.` : `You chose the ${kind(n, to)} on ${n}. Press ${n} again to take it away, or another square to change where it ends.`, to === undefined ? `${n} will be the key. Now press the value: the square where the jump ends.` : `${c(`jumps[${n}]`)} is ${to}. Press ${n} again to delete the entry, or another square to replace the value.`);
    }
    const a = s.pick, old = s.jumps[a]; s.pick = null;
    if (a === n) {
      if (old === undefined) return say(`Nothing was built. Press a start and then a different square.`, `No entry was added. A jump needs two different squares.`);
      delete s.jumps[a]; s.mine = s.mine.filter(x => x !== a); s.ops.push(["del", a]); return say(`The ${kind(a, old)} on ${a} is gone. The program stays as it is, only the board's list got shorter.`, `${c(`jumps.pop(${a})`)} removes the entry. No line of code changes.`);
    }
    s.ops.push(["add", a, n]);
    if (s.jumps[n] !== undefined) return say(`A ${kind(n, to)} starts on ${n} already. Going from one straight into another would confuse everybody, so the board refuses. Choose another end.`, `${c(`add(${a}, ${n})`)} finds ${n} among the keys of ${c("jumps")}, so it returns ${c('"chain"')} and changes nothing.`, [5, 6, 7]);
    s.jumps[a] = n; if (!s.mine.includes(a)) s.mine.push(a); s.hot = a;
    return say(`Now a new ${kind(a, n)} leads from ${a} to ${n}. It's one more line on the board's list, and it works from the next roll on.`, `${c(`jumps[${a}] = ${n}`)}: the board is data, so a new ${kind(a, n)} needs no new code. The check for chains found nothing.`, [5, 6, 8]);
  }

  function key(s, k, add, inp) {
    if (k[0] === "d") turn(s, +k.slice(1), add);
    else if (k === "roll") turn(s, s.won ? 1 : FAIR[s.fair++ % FAIR.length], add);
    else if (k === "new") {
      const f = fresh(inp); Object.assign(s, { turns: f.turns, pos: f.pos, now: null, roll: null, hot: null, pick: null, won: null, count: 0 }); s.ops.push(["new"]); s.log.push({ k: "new" });
      add([16, 17, 18], s, `Everybody goes back to the start, and ${s.turns[0]} begins. The board keeps its snakes and ladders.`, `A new ${c("Game")} gets the same ${c("board")} and the same ${c("dice")}. Only ${c("turns")} and ${c("pos")} start again.`);
    } else square(s, +k.slice(1), add);
  }
  const outOf = s => [s.pos, s.turns, s.jumps, s.won];
  const sameBoard = s => JSON.stringify(s.jumps) === JSON.stringify(Object.fromEntries(JUMPS));
  PLAY({
    id: "lld.snake",
    name: { e: "Who wins Snakes and Ladders?", c: "Snakes and Ladders with injectable dice" },
    aim: { e: "See why snakes and ladders fit on one list, and why the die comes from outside.", c: "See why one map holds snakes and ladders, and why the dice are passed in." },
    link: { e: "The board is one class, the game is another. The board's list says \"land here, go there\". The players stand in a queue, and the rolls come from outside, so a test can choose them.", c: "Board holds jumps, Game holds the deque of players and their positions. dice is passed in as a function, so a test can decide every roll." },
    story: { e: "Land at the foot of a ladder and climb up. Land on a snake and slide down. The first player exactly on 30 wins.", c: "<code>Board</code> has one map, <code>jumps</code>, for snakes and ladders. <code>Game</code> gets its <code>dice</code> from outside, so you can decide the rolls." },
    task: { e: "Work out where each roll leads, and what the board's list has to do with it.", c: "Work out what each move() returns, and when jumps is used." },
    press: { e: "Press a number on the die to roll it. Press two squares to build a ladder or a snake.", c: "Press a number: dice() returns it. Press two squares to call board.add(a, b)." },
    watch: ({ jumps }) => jumps.length ? { e: "What a ladder does, and what a snake does. Does the game need one rule for each of them?", c: "What <code>move()</code> does for a ladder and for a snake. Does it need a line for each of them?" }
      : { e: "The board is empty. Build a ladder and play on: does anything else have to change?", c: "<code>jumps</code> is empty. Add an entry and play on: does any line of code have to change?" },
    got: ({ jumps }) => jumps.length ? { e: "A ladder and a snake are the same thing: a square that sends you to another one. So one list is enough, and a new board needs no new rules. And if you choose the rolls yourself, you can play exactly the same game twice.", c: "<code>jumps</code> holds ladders and snakes alike, and one lookup in <code>move()</code> serves both: a new board is new data, not new code. <code>dice</code> comes from outside, so a test can play the same game again." }
      : { e: "A board without snakes and ladders is no special case: its list is just empty. Each one that you build is one more line on that list, and it works from the next roll on. The rules stay as they are.", c: "An empty <code>jumps</code> is no special case: <code>get(nxt, nxt)</code> gives back the square itself. Each entry that you add works from the next roll on, and <code>move()</code> stays as it is." },
    quiz: { q: { e: "Three friends each want a new kind of square. Which one needs more than a new line on the board's list?", c: "Which of these new squares needs more than one new entry in <code>jumps</code>?" },
      opts: ["A tunnel: land on 10, come out on 18", "A square where you roll again", "A slide that takes you from 28 to 2"], a: 1,
      why: { e: "The list can only say where you go next, and a tunnel or a slide does nothing else. Rolling again is about whose turn it is, so it needs a new rule.", c: "<code>jumps</code> only says where a move ends, so <code>10: 18</code> and <code>28: 2</code> are normal entries. Another turn is about <code>turns</code>: <code>play()</code> must not send the player to the back, and that is new code." } },
    start: START,
    inputs: [{ k: "players", n: { e: "Players", c: "players" }, t: "pick", num: true, opts: [[2, "2"], [3, "3"]] }],
    restart: true,
    turn: { inp: { players: 2, jumps: [[4, 15], [10, 26], [21, 7], [28, 12]], first: [2, 4, 3, 6, 5, 1, 4] }, e: "Another board, with other ladders and snakes. Where does each roll lead, and who wins?", c: "Another jumps map and other rolls. What does each move() return, and who wins?" },
    tries: [
      { n: { e: "Empty board", c: "jumps = {}" }, inp: { players: 2, jumps: [], first: [6, 5] } },
      { n: { e: "Snake just before the end", c: "Snake on 29" }, inp: { players: 2, jumps: [[4, 25], [16, 24], [29, 2]], first: [4, 6, 4, 5, 4] } },
      { n: { e: "Too far at the end", c: "A roll beyond size" }, inp: { players: 2, jumps: JUMPS, first: [3, 4, 6, 1, 3] } },
      { n: { e: "New game, no rolls yet", c: "A new game" }, inp: { players: 2, jumps: JUMPS, first: [] } },
    ],
    random(r) { const n = k => Math.floor(r() * k), J = {}; for (let i = 0; i < 12 && Object.keys(J).length < 5; i++) { const a = 2 + n(SIZE - 2), b = 1 + n(SIZE); if (a !== b && !(a in J) && !(b in J) && !Object.values(J).includes(a) && !Object.values(J).includes(b)) J[a] = b; } return { players: 2 + n(2), jumps: Object.entries(J).map(([a, b]) => [+a, b]), first: Array.from({ length: 7 }, () => 1 + n(6)) }; },
    hint: { e: "Press a number on the die to decide the roll. Press a square, then another one, to build a ladder or a snake.", c: "Press a number: the injected <code>dice()</code> returns it. Press two squares to call <code>board.add(a, b)</code>." },
    code: R`class Board:
    def __init__(self, size, jumps):
        self.size, self.jumps = size, jumps
    def add(self, a, b):
        if a == self.size: return "last square"
        if a in self.jumps.values() or b in self.jumps:
            return "chain"
        self.jumps[a] = b
    def move(self, pos, roll):
        nxt = pos + roll
        if nxt > self.size: return pos   # must hit it exactly
        return self.jumps.get(nxt, nxt)

class Game:
    def __init__(self, board, players, dice):
        self.board, self.dice = board, dice
        self.turns = deque(players)
        self.pos = {p: 0 for p in players}
    def play(self, max_turns=500):
        for _ in range(max_turns):
            p = self.turns.popleft()
            roll = self.dice()
            self.pos[p] = self.board.move(self.pos[p], roll)
            if self.pos[p] == self.board.size: return p
            self.turns.append(p)`,
    run(inp, add) {
      const s = fresh(inp), made = [], n = inp.jumps.length;
      add([3, 16, 17, 18], s, `Everybody waits at the start, and ${s.turns[0]} is first in line. ${n ? "Solid green lines are ladders, dashed red lines are snakes." : "This board has no snakes or ladders yet."}${inp.first.length ? "" : " <b>Your turn:</b> press a number on the die."}`, `Every player starts at position 0, before the first square. ${n ? `${c("jumps")} has ${n === 1 ? "one entry" : `${n} entries, snakes and ladders mixed`}.` : `${c("jumps")} is empty.`}`);
      for (const r of inp.first) if (!s.won) turn(s, r, (...a) => { a[1] = JSON.parse(JSON.stringify(a[1])); made.push(a); });
      made.forEach(a => add(...a));
      if (made.length) { s.hot = null; s.roll = null; add(null, s, n ? `Snakes and ladders all stand on one list: "land here, go there". So another board is only another list, and the rules stay the same.` : "The board's list is still empty, and the game works all the same. A ladder would be the first line on that list.", n ? `${c("jumps.get(nxt, nxt)")} did all the work, for ladders and for snakes. Another board is another ${c("jumps")}, not new code.` : `${c("jumps")} is empty, and ${c("jumps.get(nxt, nxt)")} always gives ${c("nxt")} back. An empty board needs no special case.`); }
      return outOf(s);
    },
    act(s, k, add, inp, o) { let E = o && o.skipped && s.count ? "The turns before were finished first. " : ""; key(s, k, (l, st, e, d, q) => { add(l, st, E + e, E + d, q); E = ""; }, inp); },
    acts: (s, { code }) => [{ k: "roll", n: { e: "Roll for me", c: "random roll" }, ic: "dice", off: !!s.won }, { k: "new", n: { e: "New game", c: "new Game" }, ic: "sync" }],
    tap: k => ({ act: k }),
    draw(s, { code }) {
      const B0 = code ? 264 : 272, all = Object.keys(s.pos), P = [[-14, -14], [14, -14], [0, 19]];
      return [
        { t: "graph", h: code ? 284 : 300, mw: 480, can: code ? "To call add(a, b), press two squares" : "To change the board, press two squares", alt: "A board of 30 squares with snakes and ladders", nodes: [
          ...Array.from({ length: SIZE }, (_, i) => i + 1).map(n => ({ k: "s" + n, x: X(n), y: Y(n), v: n, r: 15, tap: "s" + n, lbl: `Square ${n}${s.jumps[n] ? `, ${kind(n, s.jumps[n])} to ${s.jumps[n]}` : ""}`, cls: s.pick === n ? "on" : s.hot === n ? "wait" : n === SIZE ? "seen" : "" })),
          { k: "start", x: 34, y: B0, v: "Start", box: true, bw: 56 },
          ...(code ? [] : all.map((p, i) => ({ k: "who" + p, x: all.length > 2 ? 160 + i * 72 : 172 + i * 96, y: B0, pic: FACE[p], pw: all.length > 2 ? 30 : 38, lab: "right", v: p, sub: s.won === p ? "won" : s.pos[p] ? "on " + s.pos[p] : all.length > 2 ? "start" : "at start", cls: s.won === p ? "ok" : s.now === p || !s.now && !s.won && s.turns[0] === p ? "on" : "" }))),
          ...all.map((p, i) => { const n = s.pos[p]; return { k: p, x: n ? X(n) + P[i][0] : 76 + 24 * i, y: n ? Y(n) + P[i][1] : B0, v: p[0], r: 10, cls: s.won === p ? "ok" : s.now === p || !s.now && !s.won && s.turns[0] === p ? "on" : "seen" }; })],
          edges: Object.entries(s.jumps).map(([a, b]) => ({ a: "s" + a, b: "s" + b, dir: true, bend: b > a ? 0 : 24, cls: b > a ? "ok" : "bad" })) },
        { t: "cells", half: true, cap: code ? s.won ? "dice()" : s.now ? `dice() returned a number for ${low(s.now)}` : `dice() returns a number for ${low(s.turns[0])}` : s.won ? "The die" : s.now ? `The die: ${s.now} has rolled` : `The die: ${s.turns[0]} rolls next`, items: [1, 2, 3, 4, 5, 6].map(v => ({ k: "d" + v, v, tap: "d" + v, lbl: "Roll a " + v, cls: s.roll === v ? "on" : "" })) },
        { t: "list", kind: "queue", half: true, more: true, cap: code ? "turns (front on the left)" : s.now ? `${s.now} is playing, then` : "Whose turn (next on the left)", items: s.turns.map(p => ({ v: code ? low(p) : p, k: p })), empty: "empty" },
      ];
    },
    goals: [
      { n: { e: "On the first board, start a new game and let Ana win with only 3 rolls of her own", c: "Fewest rolls: new Game on the first board, ana wins on her 3rd turn" }, hint: { e: "One ladder takes Ana to 22 at once. How many squares are there from 22 to 30?", c: "jumps has 3: 22. How far is it from 22 to size, with two more rolls?" }, how: { e: "It lets Ana roll 3 and climb to 22. Then a 6 leads to 28, and a 2 leads exactly to 30. In between, Ben only rolls a 1 each time.", c: "ana rolls 3, and jumps sends her to 22. Then 22 + 6 is 28, and 28 + 2 is 30, which equals size. ben's two rolls only fill the turns between." },
        ok: x => { const L = x.s.log; return sameBoard(x.s) && x.inp.players === 2 && x.s.won === "Ana" && x.s.count === 5 && (x.acts.includes("new") || !x.inp.first.length) && L[L.length - 1].k === "win"; }, by: { acts: ["new", "d3", "d1", "d6", "d1", "d2"] } },
      { n: { e: "Change the board so that a player can win with the very first roll", c: "Add an entry to jumps so that the first turn wins" }, hint: { e: "The first roll leads to a square from 1 to 6. What could start there?", c: "The first nxt is between 1 and 6. Which entry in jumps would help?" }, how: { e: "It builds a ladder from 2 to 30 and starts a new game. Ana rolls 2, climbs up and has won. The board's list got one line longer, and the rules stayed the same.", c: "It adds jumps[2] = 30. In a new Game, move(0, 2) returns 30, which equals size. No line of move() or play() had to change." },
        ok: x => !!x.s.won && x.s.count === 1, by: { acts: ["s2", "s30", "new", "d2"] } },
      { n: { e: "Build your own snake and send a player down it", c: "Add a snake with add() and let a player land on it" }, hint: { e: "A snake starts on a high square and ends on a lower one. Which squares can a first roll reach?", c: "A snake is a key with a smaller value. Which keys can the first roll hit?" }, how: { e: "It builds a snake from 6 down to 2. Ana rolls 6, lands on the new snake and slides down to 2. The new line on the list works from the next roll on.", c: "It calls add(6, 2). Then move(0, 6) finds 6 in jumps and returns 2. The new entry works at once, without new code." },
        ok: x => x.s.log.some(e => e.k === "snake" && e.mine), by: { inp: { players: 2, jumps: JUMPS, first: [] }, acts: ["s6", "s2", "d6"] } },
    ],
    think: ["Look for things that are <b>secretly the same</b>. Snakes and ladders are both \"land here, go there\", so one list is enough.", "Keep the <b>rules as data</b>. A new board is then a new list, and the program stays as it is.", "Bring chance in <b>from outside</b>. With dice you control, a test gives the same result every time.", "\"What is the fewest number of rolls?\" is a shortest path: squares are places, rolls are the roads. Search them ring by ring (BFS)."],
    life: ["In card games the turn goes round the table: whoever has played waits until everybody else has had a go.", "Game makers test with fixed \"random\" numbers, so that a strange bug happens again when they look for it.", "Level editors in games work like this board: people add new levels as data, without programming."],
    map: [["The list \"land here, go there\"", "The dict <code>jumps</code>"], ["A ladder, a snake", "An entry that goes up, an entry that goes down"], ["The line of players", "<code>self.turns</code>, a <code>deque</code>"], ["The die on the table", "<code>self.dice()</code>, injected"], ["Your piece on a square", "<code>self.pos[p]</code>"], ["30 must be hit exactly", "<code>if nxt &gt; self.size: return pos</code>"]],
    limit: "\"Roll for me\" takes its numbers from a fixed list that looks random, so that every run can be checked. The rules also differ between families: some bounce back from the last square, some let you roll again after a 6.",
    pre: "from collections import deque",
    py(inp, acts) { const s = fresh(inp); for (const r of inp.first) if (!s.won) turn(s, r, () => { }); for (const k of acts) key(s, k, () => { }, inp); return `ps = ${JSON.stringify(s.turns.length ? NAMES.slice(0, inp.players).map(low) : [])}\nrolls, won = [], None\ndice = lambda: rolls.pop()\nboard = Board(${SIZE}, dict(${JSON.stringify(inp.jumps)}))\ngame = Game(board, ps, dice)\nfor o in ${JSON.stringify(s.ops)}:\n    if o[0] == "roll": rolls.append(o[1]); won = game.play(1)\n    elif o[0] == "add": board.add(o[1], o[2])\n    elif o[0] == "del": board.jumps.pop(o[1])\n    else: game, won = Game(board, ps, dice), None\nRESULT = [game.pos, list(game.turns), {str(k): v for k, v in board.jumps.items()}, won]`; },
    out: R => { const [pos, turns, jumps, won] = outOf(R.steps[R.steps.length - 1].s); return [Object.fromEntries(Object.entries(pos).map(([p, n]) => [low(p), n])), turns.map(low), jumps, won && low(won)]; },
  });
})();
}
// ==== lld.tictactoe ====
// Noughts and crosses with a running tally at the end of every line; Connect Four counts outward from the disc that just landed.
(() => {
  const FIRST = { 3: ["11", "00", "01", "21", "10", "22", "12"], 4: ["11", "00", "12", "21", "13", "33"], c4: ["3", "2", "4", "3", "4", "5"] };
  const WHO = { X: "Kim", O: "Lou" }, H = 6, W = 7, DIRS = [[0, 1, "across", "Across"], [1, 0, "down", "Down"], [1, 1, "slope \\", "Slope \\"], [1, -1, "slope /", "Slope /"]];
  const ord = ["first", "second", "third", "fourth"], sg = v => v > 0 ? "+" + v : v < 0 ? "−" + -v : "0", and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const NUM = ["no", "one", "two", "three", "four"], other = p => p === "X" ? "O" : "X", tiles = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const ask = (s, k, q) => { if (s.asked.includes(k)) return null; s.asked.push(k); return q; };
  const fresh = (s, inp) => { s.c4 = inp.game === "c4"; s.n = s.c4 ? W : +inp.game; s.turn = "X"; s.winner = ""; s.last = null; s.no = false; s.hit = []; s.won = []; s.runs = null; s.moves = 0;
    s.board = tiles(s.c4 ? H : s.n, () => Array(s.n).fill(".")); s.T = s.c4 ? {} : Object.fromEntries([...tiles(s.n, i => ["r" + i, 0]), ...tiles(s.n, i => ["c" + i, 0]), ["d", 0], ["a", 0]]); };
  const linesOf = (r, c, n) => ["r" + r, "c" + c].concat(r === c ? ["d"] : [], r + c === n - 1 ? ["a"] : []);
  const nm = k => k === "d" || k === "a" ? "a slanted line" : k[0] === "r" ? `the ${ord[+k[1]]} row` : `the ${ord[+k[1]]} column`;
  const py = k => k === "d" ? "diag" : k === "a" ? "anti" : k[0] === "r" ? `rows[${k[1]}]` : `cols[${k[1]}]`;

  function mark(s, key, add) {
    const r = +key[0], c = +key[1], n = s.n, p = s.turn, v = p === "X" ? 1 : -1; s.hit = []; s.last = [r, c]; s.no = false;
    const over = s.winner || s.moves === n * n;
    if (s.winner) { s.no = true; s.said.push("game over"); add([10], s, `${WHO[s.winner]} has won already, so this move doesn't count. Press New game to play again.`, `<code>winner</code> is <code>"${s.winner}"</code>, so <code>move(${r}, ${c})</code> is refused in its first line.`); return; }
    if (s.board[r][c] !== ".") { s.no = true; s.said.push("occupied"); add([10, 11], s, over ? "Every square is taken and no line is complete, so it's a draw. Press New game to play again." : `That square is taken. The rules say no <b>before</b> any tally changes, and it's still ${WHO[p]}'s turn.`, `<code>board[${r}][${c}]</code> isn't <code>"."</code>, so nothing changes: no counter, no turn.${over ? " Every cell is taken, so the game is a draw." : ""}`); return; }
    const L = linesOf(r, c, n), was = L.map(k => s.T[k]), all = 2 * n + 2;
    const mixed = L.find(k => s.T[k] + v === 0);
    const Q1 = ask(s, "lines", { q: { e: `${WHO[p]} is about to write in ${r === c && r * 2 === n - 1 ? "the middle square" : `the ${ord[r]} row, ${ord[c]} column`}. For how many of the ${all} lines does something change?`, c: `move(${r}, ${c}) on a ${n} × ${n} board. How many of the ${all} counters change?` }, opts: [`${all}, all of them`, `${L.length === 2 ? 3 : 2}`, `${L.length}`], a: 2, why: { e: `Only the lines that go through this square: its row${L.length > 2 ? "," : " and"} its column${L.length > 2 ? ` and ${L.length > 3 ? "both slanted lines" : "one slanted line"}` : ""}. The others are as they were.`, c: `Only the lines through (${r}, ${c}): one row${L.length > 2 ? "," : " and"} one column${L.length > 2 ? ` and ${L.length > 3 ? "both diagonals" : "one diagonal"}` : ""}. It's never more than 4, for any n.` } });
    const Q2 = !Q1 && mixed ? ask(s, "zero", { q: { e: `${nm(mixed)[0].toUpperCase() + nm(mixed).slice(1)} will hold one X and one O, so its tally goes back to 0. An empty line has 0 too. Is that a problem?`, c: `${py(mixed)} goes back to 0 with one X and one O in it. An empty line is 0 too. Is that a bug?` }, opts: [{ e: "Yes, you can't tell them apart any more", c: "Yes, the counter lost information" }, { e: "No, a line with both marks can't be won", c: "No, a mixed line can never reach ±n" }, { e: "Yes, someone could win without being seen", c: "Yes, a win can be missed" }], a: 1, why: { e: `To win you need ${n} of your own in one line. With both marks in it, the tally can't get to ${n} any more.`, c: `±${n} needs ${n} equal marks in ${n} cells. One mark of each kind makes that impossible.` } }) : null;
    const can = !Q1 && !Q2 && L.some((k, i) => Math.abs(was[i] + v) === n - 1 && was[i] * v > 0) ? L.find((k, i) => Math.abs(was[i] + v) === n - 1 && was[i] * v > 0) : null;
    const Q3 = can ? ask(s, "near", { q: { e: `After this move, the tally of ${nm(can)} is ${sg(s.T[can] + v)}. What do you know without looking at the line?`, c: `After this move, ${py(can)} is ${s.T[can] + v}. What do you know without reading the board?` }, opts: [{ e: `${WHO[p]} needs just one more there`, c: `One more ${p} in it wins` }, { e: `${WHO[p]} has won`, c: `${p} has won` }, { e: "Nothing, it could be any mix of marks", c: "Nothing: many mixes give this value" }], a: 0, why: { e: `${sg(s.T[can] + v)} is only possible with ${n - 1} marks of one player and an empty square.`, c: `Only ${n - 1} equal marks and one empty cell add up to ±${n - 1}. A bot can use this to win or to block.` } }) : null;
    s.board[r][c] = p; s.moves++; for (const k of L) s.T[k] += v; s.hit = L;
    const win = L.filter(k => Math.abs(s.T[k]) === n), full = !win.length && s.moves === n * n, first = s.moves === 1;
    const upd = [10, 11, 12, 13, 14, 15, 16, 17, 18], ch = and(L.map(k => `<code>${py(k)}</code>`));
    const near = L.filter(k => Math.abs(s.T[k]) === n - 1);
    const say = first ? `${WHO[p]} writes ${p}, worth ${sg(v)}. That goes on the tallies of the ${NUM[L.length]} lines through this square, and nowhere else.` : near.length ? `${WHO[p]}'s ${p} changes ${NUM[L.length]} tallies. ${near.length > 1 ? `More than one line now says` : `${nm(near[0])[0].toUpperCase() + nm(near[0]).slice(1)} now says`} ${sg(s.T[near[0]])}: one more ${s.T[near[0]] > 0 ? "X" : "O"} there wins.` : full ? "" : `${WHO[p]}'s ${p} changes ${NUM[L.length]} tallies by ${sg(v)}. None of them says +${n} or −${n}, so nobody has won.`;
    if (win.length) {
      add(upd, s, `${WHO[p]} writes ${p}, and ${NUM[L.length]} tallies change by ${sg(v)}. Now check just those ${NUM[L.length]}.`, `${p} is ${v}, so ${ch} change by ${v}. <code>winner</code> is still <code>None</code>.`, Q1);
      s.winner = p; s.won = win; s.said.push(p + " wins");
      add([19, 21, 22], s, `${win.length > 1 ? "Two or more tallies say" : `The tally of ${nm(win[0])} says`} ${sg(s.T[win[0]])}, so ${WHO[p]} <b>wins</b>. Nobody had to look over the page.`, `<code>abs(${s.T[win[0]]}) == n</code>, so <code>${p}</code> wins. At most 4 numbers were read: O(1), whatever the size of the board.`,
        ask(s, "won", { q: { e: `Now ${nm(win[0])} says ${sg(s.T[win[0]])}. What does that mean?`, c: `Now ${py(win[0])} is ${s.T[win[0]]}, and n is ${n}. What does that mean?` }, opts: [{ e: `${WHO[other(p)]} has won`, c: `${other(p)} has won` }, { e: `${WHO[p]} has won`, c: `${p} has won` }, { e: "Nobody can win in this line any more", c: "Nobody can win in this line any more" }], a: 1, why: { e: `Every ${p} counts ${sg(v)}. Only ${n} marks of ${WHO[p]} in one line add up to ${sg(v * n)}.`, c: `Each ${p} adds ${v}, so ${v * n} needs ${n} of them in the line.` } })); return;
    }
    if (!full) s.turn = other(p); s.said.push(full ? "draw" : "next");
    add(upd.concat(19, full ? [23] : [23, 24, 25]), s, full ? `The last square is filled and no tally says +${n} or −${n}. It's a <b>draw</b>.` : say, `${p} is ${v}, so ${ch} change by ${v}. ${full ? `No counter is ±${n} and no cell is empty: a draw.` : near.length ? `<code>${py(near[0])}</code> is ${s.T[near[0]]}, one short of ±${n}.` : `None is ±${n}, so <code>turn</code> goes to <code>"${s.turn}"</code>.`}`, Q1 || Q2 || Q3);
  }
  // how far the same letter goes from (r, c), both ways
  const runOf = (b, r, c, dr, dc) => { const L = [[r, c]]; for (const s of [1, -1]) for (let y = r + s * dr, x = c + s * dc; y >= 0 && y < H && x >= 0 && x < W && b[y][x] === b[r][c]; y += s * dr, x += s * dc) L.push([y, x]); return L; };
  function drop(s, key, add) {
    const c = +key[key.length - 1], p = s.turn; s.hit = []; s.runs = null; s.last = null;
    if (s.winner) { s.said.push("game over"); add([15], s, `${WHO[s.winner]} has won already, so the disc doesn't go in. Press New game to play again.`, `<code>winner</code> is <code>"${s.winner}"</code>, so <code>drop(${c})</code> is refused in its first line.`); return; }
    if (s.board[0][c] !== ".") { s.said.push("column full"); add([15, 16], s, `This column is full to the top, so the disc can't go in. ${s.moves === H * W ? "The whole frame is full and nobody has four, so it's a draw. Press New game to play again." : `It's still ${WHO[p]}'s turn: press another column.`}`, `<code>grid[0][${c}]</code> is taken, so the column is full. Without this check, <code>max()</code> would get an empty list and crash.`); return; }
    let r = H - 1; while (s.board[r][c] !== ".") r--;
    const Q1 = r < H - 1 ? ask(s, "fall", { q: { e: `${WHO[p]} drops a disc into column ${c + 1}. Where does it stop?`, c: `drop(${c}) is called. In which row does the disc land?` }, opts: [{ e: "At the top of the frame", c: "Row 0" }, { e: "At the very bottom", c: `Row ${H - 1}, always` }, { e: "On top of the discs that are there", c: `Row ${r}, the lowest empty one` }], a: 2, why: { e: "It falls until something is under it. So you choose only the column, never the row.", c: "Gravity: the largest row index in this column that is still empty." } }) : null;
    s.board[r][c] = p; s.moves++; s.last = [r, c];
    const all = DIRS.map(d => runOf(s.board, r, c, d[0], d[1])), k = all.findIndex(L => L.length >= 4), seen = k < 0 ? all : all.slice(0, k + 1), best = seen.reduce((a, b) => b.length > a.length ? b : a, []);
    const Q2 = !Q1 && s.moves > 3 ? ask(s, "where", { q: { e: "The disc has landed. Where could four in a row have just appeared?", c: "The grid has just changed in one cell. Where can a new run of 4 be?" }, opts: [{ e: "Anywhere, so look at all 42 holes", c: "Anywhere: scan all 42 cells" }, { e: "Only in a line through this disc", c: `Only in a line through (${r}, ${c})` }, { e: "Only next to it, in the same row", c: `Only in row ${r}` }], a: 1, why: { e: "Nothing else moved. If there were four in a row somewhere else, the game would have ended before.", c: "All other cells are as they were, and they had no run of 4. So 4 directions through one cell are enough." } }) : null;
    s.runs = seen.map(L => L.length); s.hit = [].concat(...seen.map(L => L.map(x => x.join("")))); 
    if (k >= 0) { s.winner = p; s.won = all[k].map(x => x.join("")); s.said.push(p + " wins"); add([15, 16, 17, 18, 19, 20, 7, 8, 9, 10, 11, 12, 21, 22], s, `${WHO[p]} counts outward from the disc that just landed, both ways, and finds ${all[k].length} in a row. ${WHO[p]} <b>wins</b>.`, `<code>run(${r}, ${c}, ${DIRS[k][0]}, ${DIRS[k][1]})</code> returns ${all[k].length}. That's at least 4, so the other directions don't matter.`, Q1 || Q2); return; }
    s.turn = other(p); s.said.push("next");
    add([15, 16, 17, 18, 19, 20, 7, 8, 9, 10, 12, 23, 24], s, best.length === 1 ? `${WHO[p]}'s disc falls to the ${r === H - 1 ? "bottom" : "first free place"}. No ${p} touches it, so there's nothing to count.` : `From this disc, count the same letter outward in four directions, both ways. The longest line has ${best.length}, so the game goes on.`, `The lowest empty row is ${r}. <code>run</code> counts from (${r}, ${c}) in 4 directions, and the longest is ${best.length}. The counting stops at the first other mark.`, Q1 || Q2);
  }
  const play = (s, k, add) => s.c4 ? drop(s, k, add) : mark(s, k, add);
  const barred = ({ game, first }) => first.some((k, i) => first.slice(0, i).filter(x => x === k).length === (game === "c4" ? H : 1));   // somebody tries a full column or a taken square
  const TTT = R`class TicTacToe:
    def __init__(self, n=3):
        self.n, self.turn, self.winner = n, "X", None
        self.board = [["."] * n for _ in range(n)]
        self.rows, self.cols = [0] * n, [0] * n
        self.diag = self.anti = 0
        self.empty = n * n

    def move(self, r, c):
        if self.winner: return "game over"
        if self.board[r][c] != ".": return "occupied"
        v = 1 if self.turn == "X" else -1
        self.board[r][c] = self.turn
        self.empty -= 1
        self.rows[r] += v
        self.cols[c] += v
        if r == c: self.diag += v
        if r + c == self.n - 1: self.anti += v
        if self.n in map(abs, (self.rows[r], self.cols[c],
                               self.diag, self.anti)):
            self.winner = self.turn
            return f"{self.turn} wins"
        if self.empty == 0: return "draw"
        self.turn = "O" if self.turn == "X" else "X"
        return "next"`;
  const C4 = R`class ConnectFour:
    def __init__(self):
        self.grid = [["."] * 7 for _ in range(6)]
        self.turn, self.winner = "X", None

    def run(self, r, c, dr, dc):
        me, n = self.grid[r][c], 1
        for s in (1, -1):
            y, x = r + s * dr, c + s * dc
            while 0 <= y < 6 and 0 <= x < 7 and self.grid[y][x] == me:
                n, y, x = n + 1, y + s * dr, x + s * dc
        return n

    def drop(self, c):
        if self.winner: return "game over"
        if self.grid[0][c] != ".": return "column full"
        r = max(i for i in range(6) if self.grid[i][c] == ".")
        self.grid[r][c] = self.turn
        for dr, dc in ((0, 1), (1, 0), (1, 1), (1, -1)):
            if self.run(r, c, dr, dc) >= 4:
                self.winner = self.turn
                return f"{self.turn} wins"
        self.turn = "O" if self.turn == "X" else "X"
        return "next"`;
  PLAY({
    id: "lld.tictactoe",
    name: ({ game }) => game === "c4" ? { e: "Four in a row? Look where the disc fell", c: "Connect Four: count outward from the last disc" } : { e: "Who has won? Don't search the whole page", c: "Tic-tac-toe with an O(1) win check" },
    aim: { e: "See how a game knows at once that somebody has won, without searching the board.", c: "Find a winner in O(1): update a few counters instead of scanning the board." },
    link: { e: "Only the last mark can complete a line. So each line has a count, and the program reads only those that go through this square. Connect Four counts outward from the last disc.", c: "One move changes one cell, so only lines through that cell can be won. move() updates and reads at most 4 counters. Connect Four calls run() from the last disc." },
    story: ({ game }) => game === "c4" ? { e: "Kim and Lou drop discs into a frame. Four in a row wins: across, down or on a slope.", c: "<code>drop(c)</code> finds the lowest empty row, then <code>run()</code> counts equal marks in four directions." }
      : { e: "Kim writes X, Lou writes O. Each line has a tally at its end: every X adds 1, every O takes 1 away.", c: "One counter for every row, every column and both diagonals. <code>move()</code> changes only those of the lines through the cell." },
    task: ({ game }) => game === "c4" ? { e: "Work out where each disc stops, and whether it completes four in a row.", c: "Work out in which row each disc lands, and what run() finds from there." }
      : { e: "Work out which tallies each mark changes, and when somebody has won.", c: "Work out which counters each move() changes, and when there is a winner." },
    press: ({ game }) => game === "c4" ? { e: "Press anywhere in a column to drop a disc there.", c: "Press a column to call drop(c)." } : { e: "Press an empty square to write the next mark there.", c: "Press a cell to call move(r, c)." },
    watch: inp => inp.game === "c4" ? barred(inp) ? { e: "What changes when somebody wants to drop a disc into a full column?", c: "What <code>drop()</code> changes when the column is full. What would go wrong if it didn't look first?" }
        : { e: "The marked discs after each drop. Where does the counting start, and which way does it go?", c: "The marked cells after each drop. Where does <code>run()</code> start to count, and which way does it go?" }
      : barred(inp) ? { e: "What changes when somebody wants to write in a square that's taken?", c: "What <code>move()</code> changes when the cell is occupied: the board, a counter, <code>turn</code>?" }
      : { e: "The tallies at the ends of the lines. How many do you have to read to know if somebody has won?", c: "The counters at the ends of the lines. How many does <code>move()</code> have to read to find a winner?" },
    got: inp => inp.game === "c4" ? barred(inp) ? { e: "If a column is full, the rules say no before anything changes, and it's still the same player's turn. After a real drop, you only count from the disc that has just landed: nothing else has moved.", c: "<code>drop()</code> looks at the top cell first, so a full column changes nothing and nothing crashes. After a real drop, <code>run()</code> counts only from the new disc: no other cell is different." }
        : { e: "Only the disc that has just landed can complete a four. So you start there and count outward, both ways: across, down and on the slopes. The rest of the frame doesn't need another look.", c: "Only the last disc can complete a run of 4. So <code>run()</code> counts outward from it, both ways, in 4 directions. The rest of the grid was checked after earlier drops, so there's no full scan." }
      : barred(inp) ? { e: "If a square is taken, the rules say no before anything changes: no mark, no tally, no turn. So there's nothing to put right later. After a real mark, you only read the tallies of its own lines.", c: "<code>move()</code> refuses a taken cell before it changes the board, a counter or <code>turn</code>, so there's nothing to undo. After a real move, it reads at most 4 counters to find a winner." }
      : { e: "A mark changes only the lines that go through it. Give each line a tally, and you read just those few after every move. You never have to look over the whole page, however big it is.", c: "A mark changes only the counters of its row, its column and its diagonals. So <code>move()</code> reads at most 4 numbers to find a winner: O(1) for any <code>n</code>, and no scan of the board." },
    quiz: ({ game }) => game === "c4" ? { q: { e: "Kim has discs at the bottom of columns 1, 2 and 4. Now one lands in column 3. You start there and count only to the right. What do you find?", c: "The bottom row has X in columns 0, 1 and 3. X lands in column 2, but <code>run()</code> only loops over <code>s = 1</code>. What does <code>run(5, 2, 0, 1)</code> return?" },
        opts: [{ e: "Four in a row, so Kim wins", c: "4, so X wins" }, { e: "Two in a row, so you miss the win", c: "2, so the win is missed" }, { e: "Three in a row, so nobody wins yet", c: "3, so nobody has won yet" }], a: 1,
        why: { e: "To the right there's only the disc in column 4. The other two lie on the left. A disc can land in the middle of a line, so you always count both ways from it.", c: "With <code>s = 1</code> it walks to the right only, and there it meets just column 3. Columns 0 and 1 need <code>s = -1</code>. The last disc can land in the middle of a run, so count both ways." } }
      : { q: { e: "On a page of 5 × 5 squares, three in a row is enough to win. The tally of a row says +3. Has Kim won?", c: "On a 5 × 5 board, 3 in a row is enough to win. After a move, <code>rows[2]</code> is 3. Has X won?" },
        opts: [{ e: "Yes, +3 means three X in a row", c: "Yes, 3 means three X in a row" }, { e: "No, this page needs +5 for a win", c: "No, this board needs 5 for a win" }, "Maybe, there can be gaps"], a: 2,
        why: { e: "The tally says how many, not where: X, gap, X, gap, X is +3 too. It only works when a win fills the whole line. For a shorter win, count outward from the last mark.", c: "A counter says how many, not where: <code>X.X.X</code> gives 3 too. It only works when a win fills the whole line. For k in a row, count outward from the last mark." } },
    start: { game: "3", first: FIRST[3] },
    inputs: [{ k: "game", n: { e: "Game", c: "Board" }, t: "pick", opts: [["3", "3 × 3"], ["4", "4 × 4"], ["c4", "Connect Four"]] }],
    fix(n, k) { if (k === "game") n.first = FIRST[n.game]; return n; },
    turn: { inp: { game: "3", first: ["00", "11", "02", "01", "20", "21"] }, e: "Now Kim begins in a corner. Which tallies change each time, and who wins in the end?", c: "Now X begins in a corner. Which counters change with each move(), and who wins?" },
    tries: [
      { n: { e: "A square that's taken", c: "Occupied cell" }, inp: { game: "3", first: ["11", "00", "00", "02"] } },
      { n: { e: "Lou finishes a line", c: "O wins on the diagonal" }, inp: { game: "3", first: ["01", "00", "10", "11", "20", "22", "02"] } },
      { n: { e: "Connect Four: a full column", c: "Connect Four: full column" }, inp: { game: "c4", first: ["3", "3", "3", "3", "3", "3", "3", "2"] } },
    ],
    random(r) { const n = k => Math.floor(r() * k), g = ["3", "3", "4", "c4"][n(4)]; if (g === "c4") return { game: g, first: tiles(6 + n(8), () => "" + n(7)) }; const all = tiles(g * g, i => "" + Math.floor(i / g) + i % g); return { game: g, first: tiles(4 + n(5), () => all.splice(n(all.length), 1)[0]) }; },
    hint: { e: "Press any square to write the next mark there. In Connect Four, press anywhere in a column.", c: "Press a cell to call <code>move(r, c)</code>. In Connect Four, press a column to call <code>drop(c)</code>." },
    code: ({ game }) => game === "c4" ? C4 : TTT,
    run(inp, add) {
      const s = { asked: [], said: [] }; fresh(s, inp);
      if (s.c4) add([3, 4], s, "Four in a row wins <b>anywhere</b> in the frame. The 3 × 3 game keeps a tally for each line. That's not enough here: 4 of the 7 discs in a row could be apart.", "A run of 4 is shorter than a row of 7, so one counter for each line isn't enough. Instead, count outward from the last disc.");
      else add([3, 4, 5, 6, 7], s, `The page is empty, so all ${2 * s.n + 2} tallies say 0. Every line has one: ${s.n} rows, ${s.n} columns and 2 slanted lines.`, `<code>rows</code>, <code>cols</code>, <code>diag</code> and <code>anti</code> start at 0. That's 2n + 2 counters, and here n is ${s.n}.`);
      for (const k of inp.first) play(s, k, add);
      if (!s.winner && s.moves < s.board.length * s.n) { const near = s.c4 ? "" : Object.keys(s.T).find(k => Math.abs(s.T[k]) === s.n - 1); add(null, s, near ? `Nobody has won yet. But ${nm(near)} says ${sg(s.T[near])}, so one more ${s.T[near] > 0 ? "X" : "O"} in it would be enough. The tallies tell you that without a search.` : s.c4 ? "Nobody has won yet. After each disc, it was enough to look at the lines through this one disc." : "Nobody has won yet. After each mark, it was enough to read the tallies of the lines through it.", `No winner yet. ${s.c4 ? "After each <code>drop()</code>, only the lines through the last disc were counted." : "After each <code>move()</code>, at most 4 counters were read."}${near ? ` <code>${py(near)}</code> is ${s.T[near]}, one short of ±${s.n}.` : ""}`); }
      return s.said;
    },
    act(s, key, add, inp) {
      if (key !== "new") return play(s, key, add);
      fresh(s, inp); s.said.push("new"); add(null, s, `A clean page. Kim begins with X.`, `A new <code>${s.c4 ? "ConnectFour" : "TicTacToe"}</code> object. X moves first.`);
    },
    acts: () => [{ k: "new", n: "New game", ic: "reset" }],
    draw(s, { code }) {
      const cur = (r, c) => s.last && s.last[0] === r && s.last[1] === c, turn = s.winner ? (code ? s.winner : `${WHO[s.winner]} won`) : code ? s.turn : `${WHO[s.turn]} (${s.turn})`, nodes = [], edges = [];
      // whose turn it is, above the board
      const full0 = !s.winner && s.moves === s.board.length * s.n, P0 = s.winner || s.turn, up = s.c4 ? 46 : 0, next = (x, y) => code ? { k: "next", x, y, box: true, bw: 118, v: full0 ? "draw" : `${s.winner ? "winner" : "turn"} = "${P0}"`, cls: s.winner ? "ok" : "" }
        : { k: "next", x: x - 24, y, pic: full0 ? "people" : P0 === "X" ? "woman" : "man", pw: 38, lab: "right", v: full0 ? "It's a draw" : `${WHO[P0]}, ${P0}`, sub: full0 ? "" : s.winner ? "has won" : "is next", cls: s.winner ? "ok" : "" };
      if (s.c4) {
        s.board.forEach((R0, r) => R0.forEach((v, c) => nodes.push({ k: `${r}${c}`, x: 26 + c * 51, y: up + 20 + r * 42, r: 18, v: v === "." ? "" : v, tap: "" + c, lbl: `Column ${c + 1}, ${v === "." ? "empty" : v}`, cls: s.won.includes(`${r}${c}`) ? "ok" : cur(r, c) ? "on" : s.hit.includes(`${r}${c}`) ? "seen" : "" })));
        nodes.push(next(180, 24));
        return [{ t: "graph", h: up + 252, mw: 430, can: code ? "Press a column to call drop(c)" : "Press a column to drop a disc", alt: "A frame with six rows and seven columns", nodes },
          { t: "vars", more: true, items: [[code ? (s.winner ? "winner" : "turn") : s.winner ? "Result" : "Next", turn, s.winner ? "ok" : ""], ...DIRS.map((d, i) => [code ? d[2] : d[3], s.runs ? s.runs[i] || "not needed" : "…", s.runs && s.runs[i] >= 4 ? "ok" : ""])] }];
      }
      const n = s.n, P = 46, x = c => 24 + c * P, y = r => 24 + (r + 1) * P, st = k => s.won.includes(k) ? "ok" : s.hit.includes(k) ? "on" : "";
      s.board.forEach((R0, r) => R0.forEach((v, c) => nodes.push({ k: `${r}${c}`, x: x(c), y: y(r), box: true, bw: 36, v: v === "." ? "" : v, tap: `${r}${c}`, lbl: `Row ${r + 1}, column ${c + 1}, ${v === "." ? "empty" : v}`, cls: cur(r, c) && s.no ? "bad" : linesOf(r, c, n).some(k => s.won.includes(k)) ? "ok" : cur(r, c) ? "on" : "" })));
      const tally = (k, X, Y, a) => { nodes.push({ k, x: X, y: Y, r: 15, v: sg(s.T[k]), cls: s.won.includes(k) ? "ok" : s.hit.includes(k) ? "seen" : Math.abs(s.T[k]) === n - 1 ? "wait" : "" }); edges.push({ a, b: k, cls: st(k) || "dim" }); };
      for (let i = 0; i < n; i++) { tally("r" + i, x(n), y(i), i + "0"); tally("c" + i, x(i), y(n), "0" + i); }
      tally("d", x(n), y(n), "00"); tally("a", x(n), y(-1), n - 1 + "0");
      nodes.push(next(66, 24));
      const full = n * (2 * n + 2);
      return [{ t: "graph", w: 48 + n * P, h: 48 + (n + 1) * P, mw: n === 3 ? 270 : 300, can: code ? "Press a cell to call move(r, c)" : "Press an empty square to write there", alt: "The board and the tally of every row, column and diagonal", nodes, edges },
        { t: "vars", more: true, items: [[code ? (s.winner ? "winner" : "turn") : s.winner ? "Result" : "Next", s.moves === n * n && !s.winner ? "draw" : turn, s.winner ? "ok" : ""], [code ? "counters changed" : "Tallies changed", s.hit.length], [code ? "cells in a full scan" : "Squares, if you check every line", full]] }];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "On a 3 × 3 page, fill every square so that nobody wins", c: "Play a 3 × 3 game that returns \"draw\"" }, hint: { e: "When a tally says +2 or −2, a line is in danger. What can the other player do there?", c: "When a counter is 2 or -2, one more mark wins. What can the other side do there?" }, how: { e: "It starts a new game. Each time a tally says +2 or −2, the other player writes into that line. So in the end every line holds both marks, and nobody can win.", c: "It starts a new object. Each time a counter gets to ±2, the other side moves into that line. So every line is mixed, and no counter can reach ±3." },
        ok: x => x.inp.game === "3" && x.s.moves === 9 && !x.s.winner, by: { acts: ["new", "11", "00", "01", "21", "10", "12", "02", "20", "22"] } },
      { n: { e: "Win two lines with a single mark", c: "Make one move bring two counters to ±n" }, hint: { e: "The last square must lie in two lines. What must both tallies say before that?", c: "The last cell must be in two lines. What must both counters be before that?" }, how: { e: "It keeps one corner free until the end. By then the first row and the first column both say +2. One X in the corner belongs to both, so both go to +3.", c: "It keeps (0, 0) empty until the end. rows[0] and cols[0] are both 2 by then. One move adds 1 to both, so both reach 3." },
        ok: x => !x.s.c4 && x.s.won.length > 1, by: { acts: ["new", "01", "11", "02", "12", "10", "21", "20", "22", "00"] } },
      { n: { e: "Win Connect Four with a slanted line", c: "Win Connect Four on a diagonal" }, hint: { e: "Choose Connect Four. For a slope, each disc must lie one place higher than the one before.", c: "Choose Connect Four. For a diagonal, each disc needs a row one higher than the last." }, how: { e: "It builds stairs in the first four columns: 1, 2, 3 and 4 discs high. On top of each lies one of Kim's. These four make a slope, so Kim wins.", c: "It fills columns 0 to 3 to heights 1, 2, 3 and 4, with an X on top of each. From the last disc, run(2, 3, 1, -1) counts 4." },
        ok: x => x.s.c4 && x.s.won.length > 3 && x.s.won[0][0] !== x.s.won[1][0] && x.s.won[0][1] !== x.s.won[1][1], by: { inp: { game: "c4", first: FIRST.c4 }, acts: ["new", "0", "1", "1", "2", "3", "2", "2", "3", "4", "3", "3"] } },
    ],
    think: ["Ask <b>what changed</b> since the last check. One new mark can only finish a line that goes through it.", "Can you keep a total up to date while things happen? Then you don't have to count everything again at the end.", "Refuse a wrong move before you change anything. Then there's nothing to put back.", "The size belongs in one place, like <code>n</code>. A 3 written all over the code has to be hunted down later."],
    life: ["Five in a row on a big board of 19 × 19 lines: after each stone, only the lines through that stone need a look.", "A shop's till adds each item to the total as it goes. Nobody adds up the whole receipt again after every item.", "A bank account keeps a balance, so a payment doesn't start by adding up years of old ones."],
    map: [["The page", "<code>board</code>, a list of rows"], ["The tally at the end of a line", "<code>rows[r]</code>, <code>cols[c]</code>, <code>diag</code>, <code>anti</code>"], ["X adds 1, O takes 1 away", "<code>v</code> is 1 or -1"], ["+3 or −3: someone has won", "<code>self.n in map(abs, ...)</code>"], ["\"That square is taken\"", "<code>return \"occupied\"</code>"], ["Counting outward from the last disc", "<code>run(r, c, dr, dc)</code> in Connect Four"]],
    limit: "The tallies work only when a win fills a <b>whole</b> line. For four in a row of 7, or five in a row on a big board, count outward from the last mark. A real program also refuses squares that aren't on the board, which you can't press here.",
    py: (inp, acts) => { const N = inp.game === "c4" ? "ConnectFour()" : `TicTacToe(${inp.game})`; return `g = ${N}\nRESULT = []\n` + inp.first.concat(acts).map(k => k === "new" ? `g = ${N}\nRESULT.append("new")` : `RESULT.append(g.${inp.game === "c4" ? `drop(${k})` : `move(${k[0]}, ${k[1]})`})`).join("\n"); },
    out: R => R.steps[R.steps.length - 1].s.said,
  });
})();
