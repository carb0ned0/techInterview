// ==== hw.storage ====
{
// Storage: the same jobs for a hard disk (somebody walks) and an SSD (no walking, but a filled page can't be changed, only a whole block wiped).
(() => {
  const N = ["Art", "Band", "Judo", "Film", "Yoga", "Golf"], START = [5, 8, 6, 9, 4, 7];
  const mixOf = n => ({ 4: [2, 0, 3, 1], 5: [2, 4, 0, 3, 1], 6: [3, 0, 5, 1, 4, 2] })[n];
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], n1 = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`, code = t => `<code>${t}</code>`;
  const ask = (s, k, q) => s.asked.includes(k) ? null : (s.asked.push(k), q);
  const isLive = (s, b, p) => { const x = s.blocks[b][p], w = s.where[x.i]; return w[0] === b && w[1] === p; };
  const clear = s => { s.now = null; s.pages = []; s.old = null; s.from = s.head; };

  function put(s, i, v) {   // one page is filled: the next free one
    s.where[i] = [s.open, s.blocks[s.open].length]; s.blocks[s.open].push({ i, v }); s.written++; s.pages.push(s.where[i].join());
  }
  function read(s, i, add) {
    clear(s); const d = Math.abs(i - s.head), was = s.head, [b, p] = s.where[i]; s.now = i; s.head = i; s.moved += d; s.pages = [b + "," + p]; s.log.push({ k: "r", i, d });
    const q = s.n > 3 && d >= 3 ? ask(s, "far", { q: { e: `Now somebody asks for ${N[i]}, ${d} signs away from Ben. Who has more work because it is far away?`, c: `Next is ${N[i]}, ${d} tracks from the head. Which drive is slower because of that distance?` }, opts: [{ e: "Both of them", c: "Both drives" }, { e: "Only Ben", c: "Only the hard disk" }, { e: "Only Mia", c: "Only the SSD" }], a: 1, why: { e: "Ben's work depends on how far he is from the sign. Mia sees all her boards at once, so for her every place is equally easy.", c: "The head has to travel, so the distance counts. An SSD has no moving parts: every page is reached in the same way." } }) : null;
    const again = s.log.length > 1;
    add([2, 11, 12], s, again ? (d ? `Ben walks ${n1(d, "sign")} to ${N[i]}. ${d > 2 ? "That's a long way for one number." : "That isn't far."} Mia looks up, the same small effort as for any other club.` : `Ben is standing in front of ${N[i]} already, so this one costs him no steps. For Mia nothing is different: she looks up.`) : d ? `${N[i]} has ${v(s, i)} children. Ben walks ${n1(d, "sign")} along the corridor to find that out. Mia only looks up: her boards are all in front of her, so no place is far away.` : `Ben is standing in front of ${N[i]} already, so this one costs him no steps. For Mia nothing is different: she looks up.`,
      `${code(`seek(${was}, ${i})`)} moves the head by ${d}. ${code(`read("${N[i]}")`)} looks up block ${b}, page ${p}: nothing moves, so every page costs the same.`, q);
  }
  const v = (s, i) => s.val[i];
  function write(s, i, add) {
    clear(s); const d = Math.abs(i - s.head), was = s.head, name = N[i], before = s.val[i], val = before + 1; s.val[i] = val; s.now = i; s.head = i; s.moved += d; s.host++;
    const L = { k: "w", i, d, copied: null }; s.log.push(L);
    add([2], s, `One more child joins ${name}. ${s.host > 1 ? (d ? `Ben walks ${n1(d, "sign")} and changes ${before} to ${val} right there. ${s.host % 2 ? "Only the walk costs him anything." : "He never runs out of room, because each club keeps its own sign."}` : `Ben is standing there already and changes ${before} to ${val}. No walking, no extra work.`) : `${d ? `Ben walks ${n1(d, "sign")}, rubs out the ${before}` : `Ben is already there. He rubs out the ${before}`} and writes ${val} in the same place. His signs are in pencil, so that's all.`}`,
      `The head moves by ${d}, then the disk writes ${val} <b>over</b> the old value on track ${i}. ${s.host > 1 ? "The place never changes, so nothing has to be tidied up later." : "On magnetic platters that's allowed."}`);
    let q = ask(s, "over", { q: { e: `Mia's ink can't be rubbed out line by line. How does she change ${name} from ${before} to ${val}?`, c: `A filled flash page can't be overwritten. How does the SSD change ${name} from ${before} to ${val}?` }, opts: [{ e: "She wipes that board and writes it all again", c: "It erases that block and writes it all again" }, { e: `She can't: it stays ${before} until the evening`, c: "It refuses the write" }, { e: `She writes ${name} ${val} on a free line somewhere else`, c: `It puts ${name} ${val} in a free page somewhere else` }], a: 2, why: { e: "A free line is much less work than wiping a whole board. She only has to remember which line counts now.", c: `Writing out of place is much cheaper than erasing a whole block for one page. The table ${code("at")} remembers which page counts.` } });
    if (s.blocks[s.open].length === 4) {
      s.open = s.blocks.findIndex(b => !b.length); const full = [0, 1, 2].filter(b => b !== s.open), live = b => s.blocks[b].filter((_, p) => isLive(s, b, p)), C = full.map(b => live(b).length), old = C[1] < C[0] ? full[1] : full[0], tie = C[0] === C[1], keep = live(old), gone = 4 - keep.length;
      s.old = old;
      add([14, 15, 16, 21, 22, 23, 24], s, `Mia has to write ${name} ${val}, but only one empty board is left, and she needs it to tidy up. ${tie ? `Boards ${full[0] + 1} and ${full[1] + 1} both have ${n1(keep.length, "line")} that still ${keep.length === 1 ? "counts" : "count"}, so she takes the first to wipe it.` : `She picks board ${old + 1} to wipe, where the fewest lines still count: ${keep.length || "none at all"}.`}`,
        `Block ${s.open} is the last empty one, so ${code("collect()")} must free another. ${tie ? `Blocks ${full[0]} and ${full[1]} both hold ${n1(keep.length, "live page")}, and ${code("min()")} takes the first.` : `It picks block ${old}: ${n1(keep.length, "live page")} there, so ${keep.length ? "the least" : "nothing"} to copy.`}`, q); q = null;
      if (keep.length) {
        const q2 = ask(s, "copy", { q: { e: `Board ${old + 1} can only be wiped as a whole. What has to happen first?`, c: `Block ${old} can only be erased as a whole. What has to happen first?` }, opts: [{ e: `${and(keep.map(x => N[x.i]))} must be written on another board`, c: `${keep.length === 1 ? "Its live page" : `Its ${keep.length} live pages`} must be copied to another block` }, { e: "Nothing: Mia knows the numbers by heart", c: "Nothing: the old pages stay readable" }, { e: `All 4 lines must be copied`, c: `All 4 pages must be copied` }], a: 0, why: { e: "The faded lines may go, but the others still count. Wiping them would lose them.", c: "Stale pages may vanish. The live ones are the only copy, so they have to be moved before the erase." } });
        s.pages = []; for (const x of keep) put(s, x.i, x.v);
        add([25, 17, 18, 19], s, `First she copies ${and(keep.map(x => N[x.i]))} to board ${s.open + 1}, because ${keep.length === 1 ? "that line still counts" : "those lines still count"}. ${keep.some(x => x.i === i) ? `Even ${name} ${before}, because ${val} isn't written yet. ` : ""}Nobody asked for this: it's extra writing, only to make room.`,
          `${code("collect()")} writes ${n1(keep.length, "live page")} into block ${s.open}. The computer didn't ask for ${keep.length === 1 ? "this write" : "these writes"}: this is <b>write amplification</b>.`, q2);
      }
      L.copied = keep.length; s.blocks[old] = []; s.wiped++; s.pages = [];
      add([26], s, `Now nothing on board ${old + 1} is needed any more. One wipe, and all its lines are free. Boards don't like that: each wipe wears them out a little.`, `Now block ${old} can be erased, all 4 pages at once. Each erase wears the cells a little, and that limits how long an SSD lives.${gone === 4 ? " Here it cost no copying." : ""}`);
      s.old = null;
    }
    const [ob, op] = s.where[i]; s.pages = []; put(s, i, val); const last = s.blocks[s.open].length;
    add([17, 18, 19], s, `Mia writes ${name} ${val} on the next free line, on board ${s.open + 1}. ${s.host > 1 ? `The old one on board ${ob + 1} fades. ${last === 4 ? `Board ${s.open + 1} is full now.` : "Faded lines are waste, and the waste is growing."}` : `The old ${name} ${before} on board ${ob + 1} fades: it doesn't count any more, but it still takes up a line.`}`,
      `${code(`at["${name}"]`)} moves from (${ob}, ${op}) to (${s.open}, ${last - 1}). The old page is <b>stale</b>: useless, but not free until its block is erased.`, q);
  }
  function press(s, key, add) {
    if (key === "all" || key === "mix") { const from = s.moved, L = (key === "all" ? N.map((_, i) => i).slice(0, s.n) : mixOf(s.n)), easy = s.head + s.n - 1; for (const i of L) read(s, i, add); clear(s); const w = s.moved - from; add(null, s, `All ${s.n} signs are read, and Ben walked ${n1(w, "sign")} for it. ${key === "all" ? "In order, each next sign is only one step away. Now try it mixed up." : `In order, from the same place, it would have been only ${easy}. For Mia the order doesn't matter.`}`, `${n1(s.n, "read")}, and the head moved ${n1(w, "track")}. ${key === "all" ? "Sequential reads keep the head almost still. Compare the shuffled ones." : `In order, from the same track, it would have been only ${easy}. The SSD doesn't care.`}`); }
    else (key[0] === "r" ? read : write)(s, +key.slice(1), add);
  }
  const outOf = s => [s.head, s.moved, s.blocks.map(b => b.map(x => [N[x.i], x.v])), s.written];

  PLAY({
    id: "hw.storage",
    name: { e: "The walker and the wall of boards", c: "Hard disk and SSD, given the same jobs" },
    aim: "See what costs a hard disk time, and why an SSD writes more than it is asked to.",
    link: { e: "Ben is a hard disk: walking is the arm moving. Mia's boards are an SSD: nothing is far, but she can't correct a line. She writes on a free one and later wipes a whole board.", c: "The hard disk pays for head moves, so one big job in order is cheap. An SSD can't overwrite: it fills a free page, and later copies the live ones and erases a block." },
    story: { e: "Ben walks along a corridor to his signs. Mia writes on three boards. Both count the children in each club.", c: "A hard disk moves a <b>head</b> to each track. An SSD can't overwrite a <b>page</b>, only erase a whole <b>block</b>. Both get the same jobs." },
    task: { e: "For each job, work out who has more work: Ben or Mia.", c: "For each job, work out which drive has more work." },
    press: { e: "Press a sign to ask for its number, or a line on a board to add a child. Ben and Mia both do it.", c: "Press a track to read that item, or a page to write it with 1 more. Both drives do each job." },
    watch: { e: "Count the lines Mia writes each time one more child joins. Is it always the same?", c: "Count the pages the SSD writes each time the computer asks for one write. Is it always the same?" },
    got: { e: "Ben is like a hard disk: far walks cost him, so going in order helps. Mia is like an SSD: nothing is far away, but she can't change a line. To make room, she copies what still counts and wipes a whole board.", c: "A hard disk pays for distance, so sequential reads are quick and random ones slow. An SSD reads every page alike, but to free a block it must first copy the live pages. These extra writes are write amplification." },
    quiz: { q: { e: "On one evening 40 children join Judo, one after the other. What saves Mia the most work?", c: "A program saves a counter to the SSD after each of 1,000 visitors. What saves the drive the most work?" },
      opts: [{ e: "Count them first and write once", c: "Count in RAM and write it now and then" }, { e: "Write each new number straight away, so nothing piles up", c: "Write it straight away, so nothing piles up" }, { e: "Keep one line just for Judo and change it there", c: "Always write it to the same page, so only that one wears out" }], a: 0,
      why: { e: "Written one by one, 40 changes fill 40 lines, and she has to copy and wipe again and again. Written once, they fill a single line. And one fixed line doesn't help, because she can't rub it out.", c: "Every write fills a new page and makes the old one stale, so there is more to copy and erase. Collected in RAM, many changes cost one page. The price: a power cut loses what isn't written yet." } },
    start: { n: 6, first: ["r5", "r0", "w2", "w5", "w2"] },
    turn: { inp: { n: 5, first: ["r4", "w0", "w1", "w0", "w2"] }, e: "Only 5 clubs now, and other jobs. Which board will Mia wipe, and how many lines must she copy?", c: "Only 5 items now, and other jobs. Which block gets erased, and how many pages must be copied?" },
    inputs: [{ k: "n", n: { e: "Clubs", c: "Items stored" }, t: "range", min: 4, max: 6, step: 1 }],
    tries: [
      { n: { e: "More room for Mia", c: "A drive with more free space" }, inp: { n: 4, first: ["w0", "w1", "w0", "w3", "w0"] } },
      { n: { e: "Always the same club", c: "One hot item" }, inp: { n: 6, first: ["w3", "w3", "w3", "w3", "w3"] } },
    ],
    random(r) { const n = 4 + Math.floor(r() * 3); return { n, first: Array.from({ length: 5 }, () => (r() < .35 ? "r" : "w") + Math.floor(r() * n)) }; },
    hint: { e: "Fewer clubs leave Mia more free lines. See how much less she has to copy then.", c: "Fewer items leave the SSD more free pages. See how much less <code>collect()</code> has to copy then." },
    code: R`def seek(head, track):
    return track, abs(track - head)

class SSD:
    def __init__(self, data):
        self.blocks = [data[:4], data[4:], []]
        self.at = {x[0]: divmod(i, 4)
                   for i, x in enumerate(data)}
        self.open, self.written = 1, 0
    def read(self, name):
        block, page = self.at[name]
        return self.blocks[block][page]
    def write(self, name, value):
        if len(self.blocks[self.open]) == 4:
            self.open = self.blocks.index([])
            self.collect()
        self.at[name] = self.open, len(self.blocks[self.open])
        self.blocks[self.open].append((name, value))
        self.written += 1
    def collect(self):
        full = [b for b in range(3) if b != self.open]
        live = {b: [x for i, x in enumerate(self.blocks[b])
                if self.at[x[0]] == (b, i)] for b in full}
        old = min(full, key=lambda b: len(live[b]))
        for name, value in live[old]: self.write(name, value)
        self.blocks[old] = []  # erase the whole block`,
    run(inp, add) {
      const all = START.slice(0, inp.n), page = (v, i) => ({ i, v });
      const s = { n: inp.n, head: 0, from: 0, moved: 0, val: all, blocks: [all.map(page).slice(0, 4), all.map(page).slice(4), []], where: all.map((_, i) => [Math.floor(i / 4), i % 4]), open: 1, host: 0, written: 0, wiped: 0, now: null, pages: [], old: null, asked: [], log: [] };
      add([6, 7, 8, 9], s, `Both have the same ${s.n} numbers. Ben has to walk. Mia sees all her boards at once, but she can only wipe a whole board, never one line. She always keeps one empty, and you will see why.`, `The same ${s.n} items on both drives. The head is on track 0. On the SSD one block stays empty, because ${code("collect()")} needs a place to copy to.`);
      for (const k of inp.first) press(s, k[0] + Math.min(+k.slice(1), s.n - 1), add);
      clear(s); s.done = true;
      const X = s.written - s.host;
      add(null, s, `So far Ben walked ${n1(s.moved, "sign")}. ${s.host ? `Mia was asked to write ${n1(s.host, "number")} and wrote ${s.written}` : "Mia had nothing to write"}${X ? `, because ${X} had to be copied out of the way` : s.host ? ", nothing extra" : ""}. Distance makes work for Ben, changes make work for Mia.`, `The head moved ${n1(s.moved, "track")}. ${s.host ? `The SSD was asked for ${n1(s.host, "write")} and did ${s.written}` : "The SSD wrote nothing"}${X ? `, a write amplification of ${+(s.written / s.host).toFixed(1)}` : s.host ? ", nothing extra" : ""}. Distance costs the hard disk time, changes cost the SSD extra writes.`,
        X ? { q: { e: "Mia had to copy lines that nobody had asked for. What would save her the most copying?", c: "The SSD wrote more pages than the computer asked for. What would lower that the most?" }, opts: [{ e: "Wiping a board after every change", c: "Erasing a block after every write" }, { e: "Standing closer to the boards", c: "A faster cable to the computer" }, { e: "Fewer clubs on the same boards", c: "Less data on the same drive" }], a: 2, why: { e: "With more free lines, more of the old ones have faded by the time a board must be wiped. Then there is less to save.", c: "With more free space, more pages in a block are stale before it must be erased, so fewer live ones are copied." } } : null);
      return outOf(s);
    },
    act(s, key, add, inp, o) {
      let E = o && o.skipped && !s.log.some(x => x.mine) ? "The example was played to its end first. " : ""; s.done = false; const at = s.log.length;
      press(s, key, (l, st, e, c, q) => { for (let j = at; j < s.log.length; j++) s.log[j].mine = true; add(l, st, E + e, E + c, q); E = ""; });
    },
    acts: () => [{ k: "all", n: { e: "Ask in order", c: "Read in order" }, ic: "fwd" }, { k: "mix", n: { e: "Ask mixed up", c: "Read shuffled" }, ic: "shuffle" }],
    tap: k => ({ act: k }),
    draw(s, { code }) {
      const L = N.slice(0, s.n), X = i => 31 + i * 59.6;
      return [
        { t: "graph", h: code ? 84 : 100, mw: 440, cap: code ? `Hard disk. Head moved: ${n1(s.moved, "track")}` : `Ben's corridor. Walked so far: ${n1(s.moved, "sign")}`, alt: code ? "The head and the tracks" : "Ben and the signs along the corridor",
          nodes: L.map((x, i) => ({ k: "t" + i, x: X(i), y: code ? 62 : 80, v: `${x} ${s.val[i]}`, box: true, bw: 55, tap: "r" + i, lbl: `${code ? "Read" : "Ask for"} ${x}`, cls: s.now === i ? "on" : "" })).concat({ k: "head", x: X(s.head), cls: "seen", ...(code ? { y: 17, v: "head", box: true, bw: 46 } : { y: 27, v: "Ben", pic: "walker", lab: s.head > 3 ? "left" : "right" }) }), edges: [{ a: "head", b: "t" + s.head }] },
        { t: "grid", can: code ? "Press a page to write that item with 1 more" : "Press a line: one more child joins", cap: code ? `SSD, each row a block. ${n1(s.host, "write")} asked, ${s.written} done` : `Mia's boards. ${n1(s.host, "change")}, ${n1(s.written, "line")} written`, rows: code ? [0, 1, 2] : [1, 2, 3],
          cells: s.blocks.map((B, b) => [0, 1, 2, 3].map(p => { const x = B[p]; if (!x) return { v: "", cls: "" }; const hot = s.pages.includes(b + "," + p), live = isLive(s, b, p); return { v: `${N[x.i]} ${x.v}`, cls: hot ? "on" : !live ? "dim" : s.old === b ? "wait" : "", ...(live ? { tap: "w" + x.i, lbl: code ? `Write ${N[x.i]} with 1 more` : `One more child joins ${N[x.i]}` } : {}) }; })) },
        { t: "vars", more: true, items: code ? [["head moved", s.moved], ["asked", s.host], ["written", s.written], ["erases", s.wiped]] : [["Ben walked", s.moved], ["Mia: asked", s.host], ["wrote", s.written], ["wiped", s.wiped]] },
      ];
    },
    goals: [
      { n: { e: "Make Ben walk 20 signs with only four questions in a row", c: "Move the head 20 tracks with four reads in a row" }, hint: { e: "Which two signs are furthest apart?", c: "Which two tracks are furthest apart?" }, how: { e: "It asks for Art and Golf in turn. They are 5 signs apart, so four walks make 4 × 5 = 20 signs. In order, the same signs would cost far less.", c: "It reads track 0 and track 5 in turn. They are 5 apart, so four moves make 4 × 5 = 20 tracks. In order, the same reads would cost far less." }, ok: x => { const L = x.s.log.slice(-4); return L.length === 4 && L.every(e => e.k === "r" && e.mine) && L.reduce((a, e) => a + e.d, 0) >= 20; }, by: { acts: ["r0", "r5", "r0", "r5", "r0"] } },
      { n: { e: "Let three children join in a row: Ben never moves, but Mia must wipe a board", c: "Three writes in a row: the head doesn't move, but the SSD must erase a block" }, hint: { e: "Where does Ben stand now? And what happens when Mia's free lines run out?", c: "Where is the head now? And what happens when the free pages run out?" }, how: { e: "It adds children to Judo, where Ben stands already. Mia uses a new line for each child, so her free lines run out and she has to wipe a board.", c: "It writes only Judo, where the head is already. Each write takes a new page, so the free pages run out and a block must be erased." }, ok: x => { const L = x.s.log.slice(-3); return L.length === 3 && !!x.acts.length && L.every(e => e.k === "w" && e.mine && !e.d) && L.some(e => e.copied !== null) && x.s.old === null; }, by: { acts: ["w2", "w2", "w2", "w2", "w2"] } },
      { n: { e: "Let Mia wipe a board without copying a single line first", c: "Erase a block that has no live page left" }, hint: { e: "Nothing is copied if every line on that board has faded. With 4 clubs, which board can fade completely?", c: "An erase costs no copying if every page in the block is stale. With 4 items, which block can go stale?" }, how: { e: "It keeps only 4 clubs, all on board 1, and adds a child to each. Now every line on board 1 has faded, so Mia can wipe it without copying.", c: "It stores only 4 items, all in block 0, and writes each one. Now every page in block 0 is stale, so it can be erased without copying." }, ok: x => x.s.log.some(e => e.copied === 0), by: { inp: { n: 4, first: ["w0", "w1", "w2", "w3", "w0"] } } },
    ],
    think: ["Ask <b>what has to move</b>. If something travels, put things that are used together next to each other.", "Ask how small a change can be. If one tiny change means redoing a big piece, collect many changes and do them together.", "Leave some free space. With room to spare, tidying up is quick; when it's nearly full, you mostly move things around."],
    life: ["Hard disks are cheap for their size, so they're used for backups and large archives. The system drive of a new laptop is almost always an SSD.", "Many databases add each change to the end of a log file. On a hard disk that saves head movement, and on an SSD it means less copying.", "Photos on a phone are kept in flash memory, the same kind that is in an SSD."],
    map: [["Ben walking along the corridor", "The head seeking a track: <code>seek()</code>"], ["A sign in pencil", "A track, which can be overwritten in place"], ["A line on Mia's board", "A flash page"], ["A whole board", "A block, the smallest thing that can be erased"], ["Knowing which line counts now", "The table <code>at</code>, in the flash translation layer"], ["A faded line", "A stale page"], ["Copying lines, then wiping", "Garbage collection: <code>collect()</code>"]],
    limit: "This is a small model that counts moves, not seconds. A real track holds many items, and the disk also has to wait until the right one spins past the head. Reading an SSD isn't free either, only much faster. Real blocks have hundreds of pages or even thousands, and the drive also spreads the erases evenly over its blocks.",
    py: (inp, acts) => `data = [${START.slice(0, inp.n).map((v, i) => `("${N[i]}", ${v})`).join(", ")}]\nval, ssd, head, moved = dict(data), SSD(data), 0, 0\nfor job in "${inp.first.map(k => k[0] + Math.min(+k.slice(1), inp.n - 1)).concat(acts.flatMap(k => k === "all" ? N.map((_, i) => "r" + i).slice(0, inp.n) : k === "mix" ? mixOf(inp.n).map(i => "r" + i) : [k])).join(" ")}".split():\n    i = int(job[1])\n    name = data[i][0]\n    head, d = seek(head, i)\n    moved += d\n    if job[0] == "r":\n        assert ssd.read(name) == (name, val[name])\n    else:\n        val[name] += 1\n        ssd.write(name, val[name])\nRESULT = [head, moved, ssd.blocks, ssd.written]`,
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
}
// ==== hw.gpu ====
// GPU: one quick painter against eight slow ones who all follow the same call. What the rule and the tiles look like decides who wins.
(() => {
  const LANES = 8, SLOW = 4, n1 = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`, code = t => `<code>${t}</code>`;
  const SHADE = ["#0e1630", "#1b2747", "#2a3a63", "#3d5183", "#5a70a3", "#a9bbd6", "#c0cfe4", "#d5e0ef", "#e9f0f8", "#ffffff"];
  // . is a dark tile, o a light one
  const IMG = { mixed: "........" + "..o...o." + "oooooooo" + "oooo.ooo", rows: "........" + "........" + "oooooooo" + "oooooooo", odd: "........" + "oooooooo" + "........" + "...o....", dark: ".".repeat(32), turn: "o..o..o." + "ooo.oooo" + ".o.oo.o." + "..o.....", check: "o.o.o.o." + ".o.o.o.o" + "o.o.o.o." + ".o.o.o.o" };
  const pic = k => [...IMG[k]].map((c, i) => c === "o" ? 5 + (i * 5 + 1) % 3 : 2 + (i * 7 + 1) % 3);
  const litOf = img => [0, 1, 2, 3].map(r => img.slice(r * 8, r * 8 + 8).filter(v => v > 4).length), mk = (rule, img) => ({ rule, img, lit: litOf(img) }), okLit = L => Array.isArray(L) && L.length === 4 && L.every(v => Number.isInteger(v) && v >= 0 && v <= 8);
  const CPU = { same: "        image[i] += 2", if: "        image[i] += -2 if image[i] < 5 else 2", chain: "        if i:\n            image[i] = (image[i - 1] + image[i]) // 2" };
  const src = rule => R`LANES, SLOW = 8, 4

def gpu(image):
    time = 0
` + { same: R`    for first in range(0, len(image), LANES):
        warp = range(first, first + LANES)
        for i in warp:      # really all at the same time
            image[i] += 2
        time += SLOW
`, if: R`    for first in range(0, len(image), LANES):
        warp = range(first, first + LANES)
        dark = [i for i in warp if image[i] < 5]
        light = [i for i in warp if image[i] >= 5]
        for lanes, change in (dark, -2), (light, 2):
            if lanes:       # the other lanes wait
                for i in lanes:   # really all at once
                    image[i] += change
                time += SLOW
`, chain: R`    for i in range(len(image)):
        if i:               # needs the finished pixel before it
            image[i] = (image[i - 1] + image[i]) // 2
        time += SLOW
` }[rule] + `    return time

def cpu(image):
    time = 0
    for i in range(len(image)):
${CPU[rule]}
        time += 1
    return time`;
  const min = n => n1(n, "minute");

  PLAY({
    id: "hw.gpu",
    name: { e: "One quick painter against eight slow ones", c: "One CPU core against eight GPU lanes" },
    aim: { e: "Find out which jobs many slow helpers finish faster than one quick one.", c: "Find out which work a GPU finishes faster than one CPU core." },
    link: { e: "Kim is the CPU: one quick core. The children are a group of GPU units, the one voice is the step they do together. Tiles that don't need each other are what a GPU is good at.", c: "Eight slow lanes run one instruction together, a CPU core does one pixel at a time. Equal, independent pixels suit the GPU. Branches and chains take its lead away." },
    story: { e: "Kim paints a tile in 1 minute. A child needs 4, but eight of them paint a row at once: one voice tells them all what to do.", c: "A CPU core is fast but does one pixel at a time. A GPU has slow <b>lanes</b>, but a <b>warp</b> of them runs one instruction together." },
    task: { e: "Work out how long each row takes the children, and who is faster in the end.", c: "Work out how many ticks each warp takes, and who is faster in the end." },
    press: { e: "Press a tile in the picture to change it from dark to light, or back.", c: "Press a pixel to change it from dark to light, or back." },
    watch: ({ rule, lit }) => rule === "same" || rule === "if" && lit.every(n => n % 8 === 0) ? { e: "The word under each child: paints or waits. Does anybody ever have to wait?", c: "The word above each lane: busy or idle. Is any lane ever idle?" }
      : { e: "The word under each child: paints or waits. What makes some of them wait?", c: "The word above each lane: busy or idle. What makes some lanes idle?" },
    got: ({ rule }) => rule === "if" ? { e: "Eight children with one voice are fast as long as all need the same call. One odd tile in a row makes all the others wait. A GPU works like this: many slow hands in groups, and one order for each group.", c: "All lanes of a warp share one stream of instructions. When they disagree at a branch, both paths run in turn while other lanes idle. This is divergence: one odd pixel costs the warp a whole extra pass." }
      : rule === "same" ? { e: "When all do the same and nobody needs a neighbour, many slow hands beat one quick pair. A GPU works like this: thousands of slow helpers for huge heaps of small, equal jobs.", c: "No pixel needs another one, and all need the same instruction, so a warp does 8 in one pass. Such data-parallel work is what a GPU is built for: many slow lanes beat one fast core." }
      : { e: "When each tile needs the finished one before it, only one child can paint at a time. More hands don't help then, but a quicker painter does. That's why a GPU can't speed up every job.", c: "<code>image[i]</code> needs the finished <code>image[i - 1]</code>, so only one lane can be busy. More lanes don't shorten a chain of steps that need each other. One fast CPU core does it better." },
    quiz: { q: { e: "80 cards must be coloured, half of them red, half blue. Eight children follow one voice. Which order of the cards is fastest?", c: "Half of 80,000 particles take path A in a branch, half take path B. Which order is fastest for warps of 8 lanes?" },
      opts: [{ e: "No difference: 80 cards are 80 cards", c: "No difference: the work is the same" }, { e: "First all red, then all blue", c: "First all A, then all B" }, { e: "Red and blue in turn", c: "A and B in turn" }], a: 1,
      why: { e: "Then every group of 8 needs only one call: 10 calls for 80 cards. If each group gets both colours, it needs two calls, so 20 in all, and somebody is always waiting.", c: "Then all lanes of a warp agree, and one pass is enough. With A and B in turn, every warp diverges and runs both paths: twice the passes, with half of the lanes idle." } },
    start: mk("if", pic("mixed")),
    turn: { inp: mk("if", pic("turn")), e: "Another picture, the same rule. How many calls does each row need, and who is faster now?", c: "Other pixels, the same branch. How many passes does each warp need, and who is faster now?" },
    inputs: [
      { k: "rule", n: { e: "The rule", c: "Work per pixel" }, t: "pick", opts: [["same", { e: "All tiles lighter", c: "Same for all" }], ["if", { e: "Dark darker, light lighter", c: "Branch: if dark" }], ["chain", { e: "Mix with the tile before", c: "Needs pixel i - 1" }]] },
      { k: "lit", n: { e: "Light tiles per row", c: "Light pixels per warp" }, t: "list", max: 20 },
    ],
    // new numbers of light tiles: flip as few tiles as possible, from the right
    fix(inp, key) { if (key === "lit" && okLit(inp.lit)) { const now = litOf(inp.img); for (let r = 0; r < 4; r++) for (let c = 7; c >= 0 && now[r] !== inp.lit[r]; c--) { const i = r * 8 + c, light = inp.img[i] > 4; if (light === now[r] > inp.lit[r]) { inp.img[i] = 9 - inp.img[i]; now[r] += light ? -1 : 1; } } } return inp; },
    check: n => !okLit(n.lit) ? "Type four whole numbers from 0 to 8, one for each row, such as 0, 2, 8, 7." : Array.isArray(n.img) && n.img.length === 32 && n.img.every(v => Number.isInteger(v) && v >= 2 && v <= 7) ? "" : "Choose a picture with 32 tiles.",
    tries: [
      { n: { e: "One rule for all", c: "Same work for all" }, inp: mk("same", pic("mixed")) },
      { n: { e: "Only one odd tile", c: "Only one odd pixel" }, inp: mk("if", pic("odd")) },
      { n: { e: "All tiles dark", c: "All pixels dark" }, inp: mk("if", pic("dark")) },
      { n: { e: "Chessboard", c: "Every warp diverges" }, inp: mk("if", pic("check")) },
    ],
    random(r) { const k = r(), img = Array.from({ length: 32 }, () => r() < k ? 2 + Math.floor(r() * 3) : 5 + Math.floor(r() * 3)); return mk(["same", "if", "if", "chain"][Math.floor(r() * 4)], img); },
    hint: { e: "Choose another rule and guess first: will the children still be faster than Kim?", c: "Choose other work per pixel and guess first: will <code>gpu()</code> still beat <code>cpu()</code>?" },
    code: inp => src(inp.rule),
    run({ rule, img }, add) {
      const im = img.slice(), lanes = Array.from({ length: LANES }, () => []), s = { im, lanes, t: 0, row: null, work: [], split: 0, done: false }, asked = {};
      const once = (k, q) => asked[k] ? null : (asked[k] = 1, q), kim = () => Math.min(32, s.t), call = (work, idle) => { for (const c of work) lanes[c].push([s.t, 1]); for (const c of idle) lanes[c].push([s.t, 0]); s.t += SLOW; };
      add([4], s, rule === "same" ? "Every tile must get lighter, no matter what it looks like now. Kim starts at the first tile, and the 8 children stand at the first row." : rule === "if" ? "Kim and the children start with the same picture. Dark tiles must get darker and light tiles lighter. So each child first looks at the tile to know what to do." : "Each tile gets the colour half-way between itself and the <b>finished</b> tile before it. That makes a soft picture.",
        rule === "same" ? `Every pixel gets ${code("+= 2")}, whatever its value. No pixel needs to know about another one. The GPU takes one warp of 8 pixels at a time.` : rule === "if" ? `A <b>branch</b>: pixels below 5 get darker, the others lighter. Which way a lane goes depends on its own data.` : `${code("image[i]")} is computed from ${code("image[i - 1]")}, and that one must be finished first. This is a <b>dependency</b>.`);
      if (rule === "same") for (let r = 0; r < 4; r++) {
        s.row = r; s.work = [0, 1, 2, 3, 4, 5, 6, 7]; call(s.work, []); for (let c = 0; c < 8; c++) im[r * 8 + c] += 2;
        add([5, 6, 7, 8, 9], s, r === 0 ? "\"Everybody: lighter!\" One call is enough for the whole row. Each child is slower than Kim, but 8 tiles get done in 4 minutes." : r === 1 ? `Again one call, and nobody has to wait. By now Kim has done ${n1(kim(), "tile")}, the children ${(r + 1) * 8}.` : r === 2 ? "Nobody has to know what the child next to them is doing. That's why they can all work at once." : "The last row. The same simple job many times over is exactly what a big slow group is good at.",
          r === 0 ? `One instruction, 8 pixels. A lane needs ${code("SLOW")} = 4 ticks where the CPU needs 1, but 8 of them work together.` : r === 1 ? `No lane is idle. After ${s.t} ticks the CPU has done ${n1(kim(), "pixel")} and the GPU ${(r + 1) * 8}.` : r === 2 ? `The pixels are independent, so the ${code("for i in warp")} loop can really run in one go.` : "All 32 pixels in 4 instructions. A real picture has millions of pixels and a real GPU thousands of lanes, so the gap gets much wider.",
          r === 1 ? once("two", { q: { e: "The first row took 4 minutes. How long will it take the 8 children to paint two rows?", c: `One warp took 4 ticks. What is ${code("time")} after two warps?` }, opts: ["32", "8", "4"], a: 1, why: { e: "One call takes 4 minutes, for one tile or for eight. Two rows need two calls.", c: "Time grows with the number of warps, not with the number of pixels in them." } }) : null);
      }
      else if (rule === "if") for (let r = 0; r < 4; r++) {
        const D = [], L = []; for (let c = 0; c < 8; c++) (im[r * 8 + c] < 5 ? D : L).push(c);
        const both = D.length && L.length, few = Math.min(D.length, L.length); s.row = r;
        if (both) s.split++;
        for (const [W, O, w, ch] of [[D, L, "dark", -2], [L, D, "light", 2]]) if (W.length) {
          const first = w === "dark", q = both && first ? (few === 1 ? once("one", { q: { e: `In row ${r + 1} only one tile is different from the rest. How much longer does this row take because of it?`, c: `In warp ${r} only one pixel goes the other way. What does that cost?` }, opts: [{ e: "Nothing: it's only one tile", c: "Nothing: it's one lane of 8" }, { e: "Half a minute", c: "An eighth of an instruction" }, { e: "4 minutes, a whole extra call", c: "A whole extra pass of 4 ticks" }], a: 2, why: { e: "The call for that one child takes as long as a call for all. The other seven can only wait.", c: "The other path has to run even for a single lane, with the other seven switched off." } })
            : once("mix", { q: { e: `Row ${r + 1} has ${n1(D.length, "dark tile")} and ${n1(L.length, "light tile")}. A row of one kind takes one call. What happens now?`, c: `Warp ${r}: ${D.length} dark, ${L.length} light. How do the 8 lanes run the branch?` }, opts: [{ e: "Each child does their own thing at the same time", c: "Each lane takes its own path at the same time" }, { e: "Two calls, one after the other", c: "Both paths run, one after the other" }, { e: "Kim comes over and helps", c: "The CPU takes over this warp" }], a: 1, why: { e: "There's only one voice, and it can call only one thing at a time. While some paint, the others wait.", c: "A warp has one stream of instructions. When its lanes disagree, it runs each path in turn and switches the other lanes off." } })) : null;
          s.work = W; call(W, O); for (const c of W) im[r * 8 + c] += ch;
          const L5 = [5, 6].concat(first ? [7, 8, 9, 10, 11, 12, 13] : D.length ? [9, 10, 11, 12, 13] : [7, 8, 9, 10, 9, 10, 11, 12, 13]);
          add(first || !D.length ? L5 : [9, 10, 11, 12, 13], s,
            !both ? (r === 0 ? `Row 1 is all ${w}, so one call does it: "Everybody: ${first ? "darker" : "lighter"}!" ` + "Eight tiles in 4 minutes. Kim has done 4." : `Every tile in row ${r + 1} is ${w}. The children all need the same call, so nobody waits.`) : first ? `"If your tile is dark: darker!" ${n1(W.length, "child")}${W.length === 1 ? " paints" : ""}`.replace(/(\d+) childs/, "$1 children paint") + `, ${O.length} ${O.length === 1 ? "stands" : "stand"} still. ${s.split > 1 ? "Mixed again, so there will be two calls here too." : "Nobody can start on their own, because all follow one voice."}` : `Now the others: "Light tiles: lighter!" ${s.split > 1 ? `${n1(W.length, "tile")} in this call, and ${O.length === 1 ? "1 child waits" : O.length + " children wait"}.` : "This row needed two calls, so it took 8 minutes instead of 4. The time doubled, but no extra tile got done."}`,
            !both ? `All 8 lanes agree on ${code("image[i] " + (first ? "< 5" : ">= 5"))}, so only one path runs. ${r === 0 ? "8 pixels in 4 ticks." : "No lane is wasted."}` : first ? `The warp <b>diverges</b>: ${n1(W.length, "lane")} in ${code("dark")}, ${O.length} in ${code("light")}. The dark path runs first, and the other ${O.length === 1 ? "lane is" : "lanes are"} switched off.` : `Then the light path runs with ${n1(W.length, "lane")}. ${s.split > 1 ? "Again 8 ticks for one warp." : "Together this warp took 8 ticks for 8 pixels: no better than the CPU."}`, q);
        }
      }
      else {
        for (let i = 0; i < 32; i++) {
          const c = i % 8, r = Math.floor(i / 8); s.row = r; if (i) im[i] = (im[i - 1] + im[i]) >> 1;
          if (i < 3 || c === 0) s.work = [];
          s.work.push(c); for (let k = 0; k < 8; k++) lanes[k].push([s.t, k === c ? 1 : 0]); s.t += SLOW; const l = i === 0 ? [5, 6, 8] : [5, 6, 7, 8];
          const many = i === 7 ? 5 : i > 7 && c === 7 ? 8 : 0;
          if (i < 3 || many) add(many ? Array(many).fill(l).flat() : l, s,
            i === 0 ? "The first tile has none before it, so it can stay as it is. The other seven children have to wait until it's finished." : i === 1 ? "Now the second child can mix, because the tile before is finished. The first one has nothing left to do." : i === 2 ? `And the third. Eight pairs of hands, but only one pair can work. Kim has done ${n1(kim(), "tile")} by now, the children 3.` : i === 7 ? `So it goes on along the row, one after another. After ${s.t} minutes the children have done 8 tiles, and Kim has finished the whole picture.` : r < 3 ? `The first tile of row ${r + 1} needs the last one of the row before. So this row couldn't start any earlier either.` : "Every tile had to wait for its turn. The slow painters worked one at a time, and that is the worst of both worlds.",
            i === 0 ? "Pixel 0 has nothing before it and stays as it is. The other lanes can't start, because each needs a result that doesn't exist yet." : i === 1 ? `${code("image[1]")} can be computed now that ${code("image[0]")} is final. Lane 0 is idle again.` : i === 2 ? `One lane at a time, and each needs 4 ticks. The CPU has done ${n1(kim(), "pixel")} by now, the GPU 3.` : i === 7 ? `8 pixels in ${s.t} ticks. The CPU does one after another as well, but each step takes it only 1 tick, so it's done already.` : r < 3 ? `Pixel ${r * 8} needs pixel ${r * 8 - 1}, so the next warp can't run at the same time either.` : "A chain of 32 steps stays 32 steps, however many lanes there are.",
            i === 1 ? once("dep", { q: { e: "The first tile is finished. How many children can paint next?", c: "Pixel 0 is final. How many lanes can work next?" }, opts: [{ e: "All seven others", c: "The other 7" }, { e: "Four, every second one", c: "4, every second one" }, { e: "One", c: "1" }], a: 2, why: { e: "Tile 3 needs the finished tile 2, and tile 2 isn't finished yet. Only one child has everything they need.", c: "image[2] needs the final image[1], which isn't there yet. Only one pixel is ready at any moment." } }) : null);
        }
      }
      s.row = null; s.work = []; s.done = true; const g = s.t, more = +(Math.max(g, 32) / Math.min(g, 32)).toFixed(1);
      const lost = 4 - s.split;
      add([...(rule === "same" ? [10] : rule === "if" ? [14] : [9])], s,
        g < 32 ? `The children took ${min(g)}, Kim takes 32. ${rule === "same" ? "All follow one simple rule and nobody needs a neighbour, so all eight could work all the time." : s.split ? `They're ${more} times as fast, but each mixed row cost them an extra call. Many slow hands win as long as they can all do the same step.` : "No row was mixed, so nobody ever had to wait."}` : g === 32 ? "The children took 32 minutes, exactly as long as Kim alone. Every row was mixed, and their whole lead is gone." : `The children took ${min(g)}, Kim takes 32. More hands don't help when each has to wait for the one before.`,
        g < 32 ? `${code("gpu()")} returns ${g}, ${code("cpu()")} returns 32: ${more} times as fast.${rule === "same" ? " Independent pixels and one instruction for all: that's data-parallel work. " : s.split ? ` ${n1(s.split, "warp")} diverged and ran both paths. Many slow lanes win as long as they agree.` : " No warp diverged, so no lane was ever idle."}` : g === 32 ? `Both return 32. Every warp ran both paths, so half of all lanes were wasted.` : `${code("gpu()")} returns ${g}, ${code("cpu()")} returns 32. Sequential work needs one fast core, not many slow ones.`,
        rule === "same" ? null : rule === "chain" ? { q: { e: "What if there were 100 children instead of 8, just as slow?", c: "What if the GPU had 100 lanes instead of 8?" }, opts: [{ e: "It would take just as long", c: "The time stays the same" }, { e: "They would beat Kim easily", c: "It would beat the CPU" }, { e: "They would need half the time", c: "The time would halve" }], a: 0, why: { e: "Only one tile is ready at any moment. The extra 92 would only watch.", c: "Only one pixel is ready at any moment, so more lanes only means more idle lanes." } } : null);
      return [g, 32, im.slice()];
    },
    draw(s, { inp, code }) {
      const max = Math.max(32, inp.rule === "chain" ? 128 : 36), t = Math.min(32, s.done ? 32 : s.t);
      const glue = L => { const o = []; for (const [a, w] of L) { const z = o[o.length - 1]; if (z && !w && !z.w && z.b === a) z.b = a + SLOW; else o.push({ a, b: a + SLOW, w }); } return o.map((x, i) => ({ a: x.a, b: x.b, cls: x.w ? "on" : "wait", k: i })); };
      // the children (or lanes) stand above their column of tiles; the row they paint has a frame
      const TOP = 60, H = 40, box = (c, z, r, g) => { const y = TOP + r * H; return [[c + g / 43, y + g], [z - g / 43, y + g], [z - g / 43, y + H - g], [c + g / 43, y + H - g]]; };
      const busy = c => s.row !== null && s.work.includes(c), turns = inp.rule === "chain" && s.work.length > 1, word = c => s.done ? "done" : s.row === null && !code ? "ready" : !busy(c) ? (code ? "idle" : "waits") : turns ? (code ? "ran" : "in turn") : code ? "busy" : "paints";
      const who = c => code ? { s: "dot", k: "l" + c, x: c + .5, y: 38, r: 10, v: word(c), cls: busy(c) ? "on" : "" } : { s: "pic", k: "l" + c, pic: "child", x: c + .5, y: 21, r: 28, v: word(c), cls: busy(c) ? "on" : "" };
      const tile = (v, i) => ({ s: "poly", k: "t" + i, pts: box(i % 8, i % 8 + 1, i >> 3, 1), fill: SHADE[Math.min(9, Math.max(0, v))] + ";fill-opacity:1", tap: "p" + i, lbl: `${code ? "Pixel " + i : `Row ${(i >> 3) + 1}, tile ${i % 8 + 1}`}, ${inp.img[i] > 4 ? "light" : "dark"}: change it` });
      const runs = s.row === null ? [] : s.work.reduce((L, c) => { const z = L[L.length - 1]; if (z && z[1] === c) z[1]++; else L.push([c, c + 1]); return L; }, []);
      const calls = inp.rule === "chain" ? (s.t ? [{ k: 0, a: 0, b: s.t, v: s.t > 36 ? "1 at a time" : 1, cls: s.done ? "" : "on" }] : []) : s.lanes[0].map(([a], i) => ({ k: i, a, b: a + SLOW, v: s.lanes.filter(l => l[i][1]).length, cls: !s.done && a + SLOW === s.t ? "on" : "" }));
      return [
        { t: "scene", k: "img", mw: 420, x: [0, 8], y: [0, TOP + 4 * H], h: TOP + 4 * H + 14, down: true, can: code ? "Press a pixel to make it light or dark" : "Press a tile to make it light or dark", cap: code ? "image: each row is one warp" : "The children's picture. Kim has the same one", alt: `32 tiles. Light ones per row: ${inp.lit.join(", ")}`,
          shapes: [0, 1, 2, 3, 4, 5, 6, 7].map(who).concat(s.im.map(tile), runs.flatMap(([a, z], i) => ["w", "m"].map(k => ({ s: "poly", k: k + i, pts: box(a, z, s.row, 1), cls: k === "m" ? "on" : "", fill: "transparent", ...(k === "w" ? { line: "var(--card);stroke-width:8" } : {}) })))) },
        { t: "time", k: "race", mw: 440, left: 58, tick: max > 40 ? 16 : 4, max, now: s.done ? null : s.t, cap: code ? "Ticks. Each block: how many lanes are busy" : "Minutes. Each block: how many children paint", alt: "How long the work takes", lanes: [{ n: code ? "CPU" : "Kim", bars: t ? [{ a: 0, b: t, cls: "seen", v: code ? n1(t, "pixel") : n1(t, "tile") }] : [] }, { n: code ? "GPU" : "Children", bars: calls }] },
        { t: "time", k: "all", more: true, mw: 440, left: 52, rh: 18, tick: max > 40 ? 16 : 4, max, now: s.done ? null : s.t, cap: code ? "Ticks. Filled: working. Dashed: idle" : "Minutes. Filled: painting. Dashed: waiting", alt: "Who works when", lanes: s.lanes.map((L, i) => ({ n: code ? "lane " + i : "Child " + (i + 1), bars: glue(L) })) },
        { t: "vars", more: true, items: [[code ? "cpu()" : "Kim", `${t} of 32 done`], [code ? "gpu() time" : "Children", code ? s.t : min(s.t)]] },
      ];
    },
    tap(k, s, inp) { const i = +k.slice(1); inp.img[i] = 9 - inp.img[i]; inp.lit = litOf(inp.img); return { inp }; },
    goals: [
      { n: { e: "\"Dark darker, light lighter\": take away the children's whole lead with 4 light tiles or fewer", c: "With the branch: gpu() returns 32, with 4 light pixels or fewer" }, hint: { e: "A mixed row needs two calls. How many light tiles does it take to make a row mixed?", c: "A warp that disagrees needs two passes. How many light pixels does that take?" }, how: { e: "It puts one light tile in each row. Now every row is mixed and needs two calls: 4 × 2 × 4 minutes = 32, exactly as long as Kim needs.", c: "It puts one light pixel in each warp. Now all four diverge: 4 × 2 × 4 ticks = 32, exactly what the CPU needs." }, ok: x => x.end && x.inp.rule === "if" && x.s.t === 32 && x.inp.img.filter(v => v > 4).length <= 4, by: { inp: mk("if", pic("mixed").map((v, i) => i % 9 === 0 ? Math.max(v, 9 - v) : Math.min(v, 9 - v))) } },
      { n: { e: "The same rule with 8 dark tiles or more, and 8 light or more: get the children done in 16 minutes", c: "With the branch, 8 dark or more and 8 light or more: get gpu() down to 16" }, hint: { e: "16 minutes are 4 calls. So how many calls may each row need?", c: "16 ticks are 4 passes. So how many passes may each warp need?" }, how: { e: "It makes two rows all dark and two rows all light. No row is mixed, so 4 calls are enough: 4 × 4 = 16 minutes.", c: "It makes two warps all dark and two all light. No warp diverges, so 4 passes are enough: 4 × 4 = 16 ticks." }, ok: x => { const L = x.inp.img.filter(v => v > 4).length; return x.end && x.inp.rule === "if" && x.s.t === 16 && L >= 8 && L <= 24; }, by: { inp: mk("if", pic("rows")) } },
      { n: { e: "Find a job at which one quick painter beats all eight children", c: "Find work for which the CPU beats the GPU" }, hint: { e: "Look at the three rules. With which one can only one child paint at a time?", c: "Look at the three kinds of work. With which one can only one lane be busy?" }, how: { e: "It mixes each tile with the one before. So each tile has to wait for the last one, only one child can paint at a time, and Kim is 4 times as fast.", c: "Each pixel needs the finished one before it. So only one lane can be busy, and one CPU core is 4 times as fast as one lane." }, ok: x => x.end && x.s.t > 32, by: { inp: mk("chain", pic("mixed")) } },
    ],
    think: ["Ask <b>\"does this piece need the result of another piece?\"</b> If not, any number of hands can help. If yes, they queue up.", "Ask <b>\"do all pieces need the same steps?\"</b> A group that follows one voice loses time whenever its members need different things.", "Sort first, then work: put things that need the same treatment into one group.", "Count the way there too. For a small job, carrying the data to the GPU and back can take longer than the job itself."],
    life: ["Games: each pixel on the screen gets its colour many times a second, and most pixels don't need each other.", "Training AI models is mostly multiplying large tables of numbers, the same small steps many millions of times.", "Moving through a menu or reading a file with many special cases stays on the CPU: short, different, one after another."],
    map: [["Kim, quick and alone", "A CPU core"], ["One of the 8 children", "A GPU lane (a thread)"], ["The 8 children together", "A warp"], ["One voice for all", "One instruction for the whole warp (SIMT)"], ["Two calls for a mixed row", "Branch divergence"], ["Needing the finished tile before", "A dependency between pixels"]],
    limit: "The numbers 8, 4 and 32 are chosen to be easy to follow, not measured. A real NVIDIA warp has 32 lanes, and a GPU runs thousands of lanes at once. A real CPU has several cores, and each of them can handle several numbers at a time too. The time to copy the picture to the GPU is left out here.",
    py: ({ img }) => `a, b = ${JSON.stringify(img)}, ${JSON.stringify(img)}\nt = gpu(a)\nu = cpu(b)\nassert a == b\nRESULT = [t, u, a]`,
  });
})();
// ==== hw.embedded ====
// A thermostat: a tiny computer that looks, decides, switches and sleeps, for ever. One limit makes the switch click all the time, two limits calm it down.
(() => {
  const END = 20, UP = 4, DOWN = 3, OPEN = 3, FIRST = 202, WLEN = 4;   // tenths of a degree per minute; the window stays open for WLEN minutes
  const deg = t => (t / 10).toFixed(1), n1 = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`, code = t => `<code>${t}</code>`, rawOf = t => Math.round((t / 10 + 50) * 65535 / 330), T10 = x => Math.round(x * 10);
  const open = (w, m) => w > 0 && m >= w && m < w + WLEN;
  const S0 = { low: 20, high: 20, wait: 1, win: 0 }, kind = ({ low, high, wait }) => wait >= 4 ? "nap" : low === high ? "one" : "gap";

  PLAY({
    id: "hw.embedded",
    name: { e: "The little box that keeps a room warm", c: "A thermostat on a microcontroller" },
    aim: { e: "See how a tiny computer does one job for ever: look, decide, switch, sleep.", c: "See how a microcontroller runs one loop for ever: read, decide, switch, sleep." },
    link: { e: "The box is a microcontroller: a cheap chip with one job. The thermometer is its sensor, the switch is a pin. It sleeps to save power and must wake up in time.", c: "One loop is the whole program: read the sensor, compare, set the pin, sleep. Between LOW and HIGH nothing changes, and WAIT decides if it reacts in time." },
    story: { e: "Inside a white box on the wall, a tiny computer reads the thermometer, switches the heater on or off, naps, and starts again.", c: "A microcontroller reads a sensor on one <b>pin</b>, decides, and drives a relay on another. Then it sleeps, and the loop starts again." },
    task: { e: "Work out at each look if the switch clicks, and what the heater does.", c: "Work out in each round if pin 15 changes, and what the heater does." },
    press: { e: "Press a limit to push it half a degree away from the other. Press a minute in the chart to open the window.", c: "Press <code>LOW</code> or <code>HIGH</code> to push it half a degree further out. Press a minute in the chart to open a window." },
    watch: inp => ({ one: { e: "The number of clicks. Why does it grow so fast, although the room is warm enough?", c: "The number of clicks. Why does it grow so fast when <code>LOW</code> and <code>HIGH</code> are equal?" },
      gap: { e: "The heater while the room is between the two limits. Does it go on, go off, or stay as it is?", c: "Pin 15 while <code>temp</code> is between <code>LOW</code> and <code>HIGH</code>. Does it change?" },
      nap: { e: "The line while the box naps. Who notices how cold or how warm the room gets?", c: "The line while the program sleeps. What can it do about <code>temp</code> in that time?" } })[kind(inp)],
    got: inp => ({ one: { e: "A tiny computer does exactly what its rule says, day and night. With one limit for both on and off, its switch clicks again and again. Two limits with a gap between them calm it down.", c: "The program does what it says, but with <code>LOW == HIGH</code> the pin flips each time <code>temp</code> crosses that one value. A gap between the two, called hysteresis, lets it rest. The loop runs for years, so such details matter." },
      gap: { e: "Between the two limits the box leaves the heater as it is. So the switch clicks far less often, and the room stays warm. Why the room gets colder, the box can't know: it only has its thermometer.", c: "Between <code>LOW</code> and <code>HIGH</code> neither test is true, so <code>heating</code> keeps its value and the pin rests: hysteresis. The program knows nothing about windows. <code>temp</code> is all it has." },
      nap: { e: "While the box naps, it sees nothing, and the room can get much too cold or too warm. A long nap can save energy, but the box has to look often enough for how fast things change.", c: "While the program sleeps, it can't react, and <code>temp</code> can run far past <code>LOW</code> and <code>HIGH</code>. A long <code>WAIT</code> can save energy, but the loop has to be quicker than the world it watches." } })[kind(inp)],
    quiz: { q: { e: "The thermometer breaks and says 5° from now on. What does the box do?", c: "The sensor breaks, and <code>read_temp()</code> returns 5.0 from now on. What does <code>main()</code> do?" },
      opts: [{ e: "It notices the mistake and stops", c: "It raises an error and stops" }, { e: "It switches the heater off, to be safe", c: "It keeps pin 15 at 0, to be safe" }, { e: "It heats on and on", c: "It keeps pin 15 at 1" }], a: 2,
      why: { e: "5° is below the limit, so the heater stays on, however hot the room gets. The box can only trust its thermometer. That's why good devices check their sensors and have a second, simple safety switch.", c: "5.0 is below <code>LOW</code> in every round, so <code>heating</code> stays <code>True</code>, however hot the room gets. Good firmware checks if a reading is possible, and a separate switch cuts the heat if all else fails." } },
    start: { low: 19, high: 21, wait: 1, win: 0 },
    turn: { inp: S0, e: "Now there's only one limit for on and off: 20°. How often does the switch click this time?", c: "Now LOW and HIGH are both 20.0. How often does the relay click this time?" },
    inputs: [
      { k: "low", n: { e: "Heater on below", c: "LOW" }, t: "range", min: 18, max: 22, step: .5, fmt: (v, c) => (+v).toFixed(1) + (c ? "" : "°") },
      { k: "high", n: { e: "Heater off above", c: "HIGH" }, t: "range", min: 18, max: 22, step: .5, fmt: (v, c) => (+v).toFixed(1) + (c ? "" : "°") },
      { k: "wait", n: { e: "Looks every", c: "WAIT" }, t: "range", min: 1, max: 5, step: 1, fmt: (v, c) => c ? String(v) : n1(+v, "minute") },
      { k: "win", n: { e: "Window opens at", c: "Window opens at" }, t: "range", min: 0, max: 16, step: 1, fmt: v => +v ? "minute " + v : "never" },
    ],
    fix(inp, key) { if (inp.low > inp.high) { if (key === "low") inp.high = inp.low; else inp.low = inp.high; } return inp; },
    check: n => n.low <= n.high ? "" : "The heater must go on at a lower temperature than it goes off.",
    tries: [
      { n: { e: "Two limits close together", c: "A small gap: 20 and 20.5" }, inp: { low: 20, high: 20.5, wait: 1, win: 0 } },
      { n: { e: "Somebody opens the window", c: "A window opens" }, inp: { low: 19.5, high: 20.5, wait: 1, win: 6 } },
      { n: { e: "It naps too long", c: "WAIT is too long" }, inp: { low: 19.5, high: 20.5, wait: 5, win: 3 } },
    ],
    random(r) { const n = k => Math.floor(r() * k), a = 18 + n(9) / 2, b = 18 + n(9) / 2; return { low: Math.min(a, b), high: Math.max(a, b), wait: 1 + n(5), win: n(17) }; },
    hint: { e: "Change one thing at a time and watch the clicks. The window stays open for 4 minutes. Press the same minute again to keep it closed.", c: "Change one thing at a time and watch the clicks. A window stays open for 4 minutes, but the program isn't told: it only sees <code>temp</code>." },
    code: ({ low, high, wait }) => R`from machine import ADC, Pin
from time import sleep

sensor = ADC(Pin(26))
relay = Pin(15, Pin.OUT)
LOW, HIGH, WAIT = ${low.toFixed(1)}, ${high.toFixed(1)}, ${wait}

def read_temp():
    raw = sensor.read_u16()     # 0 to 65535
    return round(raw * 330 / 65535 - 50, 1)

def main():
    heating = False
    while True:
        temp = read_temp()
        if temp < LOW:
            heating = True
        elif temp > HIGH:
            heating = False
        relay.value(heating)
        sleep(60 * WAIT)`,
    run(inp, add) {
      const lo = T10(inp.low), hi = T10(inp.high), { wait, win } = inp, one = lo === hi, asked = {};
      const s = { T: FIRST, t: 0, read: null, on: false, clicks: 0, path: [[0, FIRST]], heat: [], looks: [], done: false }, temps = [], pins = [];
      const once = (k, q) => asked[k] ? null : (asked[k] = 1, q), clockE = t => t === 0 ? "At the start" : `Minute ${t}`;
      const nap = () => { for (let k = 0; k < wait && s.t < END; k++) { s.T += (s.on ? UP : -DOWN) - (open(win, s.t) ? OPEN : 0); if (s.on) { const h = s.heat[s.heat.length - 1]; if (h && h[1] === s.t) h[1]++; else s.heat.push([s.t, s.t + 1]); } s.t++; s.path.push([s.t, s.T]); } };
      const look = () => { s.read = s.T; s.looks.push(s.t); temps.push(s.T / 10); const was = s.on, cold = s.T < lo, warm = s.T > hi; if (cold) s.on = true; else if (warm) s.on = false; pins.push(+s.on); if (s.on !== was) s.clicks++; const ran = s.t - since; if (s.on && !was) since = s.t; return { ran, t: s.t, T: s.T, was, on: s.on, clicks: s.clicks, cold, warm, l: [15, 9, 10, 16].concat(cold ? [17] : warm ? [18, 19] : [18], [20, 21]) }; };
      add([13], s, `The box has just got power, and the heater is off. It has no screen and no other programs. ${one ? `Its rule: heater on below ${deg(lo)}°, off above ${deg(hi)}°.` : `Its rules: heater on below ${deg(lo)}°, off above ${deg(hi)}°, and in between leave it alone.`}`,
        `Power on, and ${code("main()")} starts. No operating system, just this one program. ${code("heating")} is ${code("False")}: the only thing it remembers from one round to the next.`);
      let quiet = [], bunch = [], singles = 0, waves = 0, since = 0;
      // a step for looks that are over: show the room as it was at look b, although the run is further on already
      const at = (b, tell) => { const now = { ...s }; Object.assign(s, { t: b.t, T: b.T, read: b.T, on: b.on, clicks: b.clicks, path: s.path.slice(0, b.t + 1), heat: s.heat.filter(h => h[0] < b.t).map(h => [h[0], Math.min(h[1], b.t)]), looks: s.looks.filter(m => m <= b.t) }); tell(); Object.assign(s, now); };
      const flush = q => {
        if (quiet.length) {
          const a = quiet[0], b = quiet[quiet.length - 1], n = quiet.length, mid = !a.cold && !a.warm && !b.cold && !b.warm, air = quiet.some(x => open(win, x.t)) && once("air", 1), more = once("rest", 1);
          at(b, () => add(quiet.flatMap(x => x.l), s, n === 1 ? `Minute ${a.t}: ${deg(a.T)}°. ${mid ? (one ? "Neither below nor above, so nothing changes." : `Between the two limits, so the box leaves the heater as it is: ${a.on ? "on" : "off"}.`) : `The heater is ${a.on ? "on" : "off"} already, and that's right.`} The box goes back to its nap.` : `${n} more looks, up to minute ${b.t}, and nothing to do. ${b.on ? "The heater stays on" : "The heater stays off"}: the last reading was ${deg(b.T)}°.${air ? " Somebody opened the window, but the box can't know that. It only sees the numbers." : ""}`,
            n === 1 ? `${code("temp")} is ${deg(a.T)}. ${mid ? `Neither test is true, so ${code("heating")} keeps its value: ${a.on ? "True" : "False"}.` : `${code("heating")} was ${a.on ? "True" : "False"} already, so writing it again changes nothing.`} The pin stays at ${+a.on}.` : `${n} rounds of the loop, and the pin stays at ${+b.on}. ${air ? "The window opened, but the program only sees what that does to <code>temp</code>." : more ? "The CPU had nothing to do nearly all of that time. On a battery, a deeper sleep mode would save a lot of energy here." : `The last <code>temp</code> was ${deg(b.T)}.`}`, q));
          quiet = [];
        }
        if (bunch.length) {
          const n = bunch.length, c = bunch.filter(x => x.on !== x.was).length, b = bunch[n - 1], many = one && c * 2 > n, w = Math.min(waves++, 2);
          at(b, () => add(bunch.flatMap(x => x.l), s, `${n} more ${n === 1 ? "look" : "looks"}, up to minute ${b.t}: the switch clicked ${n1(c, "more time")}. ${many ? ["With only one limit, a small change is enough to cross it, so most looks bring a click.", "Nothing is broken: the box does exactly what its rule says.", "It would go on like this day and night."][w] : one ? "With a single limit there is no temperature at which the box leaves things alone for long." : "The two limits are close together, so the room soon runs into the other one."}`, `${n1(n, "round")} of the loop, and the pin changed ${n1(c, "time")}. ${many ? [`With ${code("LOW == HIGH")} almost any reading is either too low or too high.`, "The program is correct. The two numbers in it are a bad choice.", "The loop has no end, so neither do the clicks."][w] : one ? `With ${code("LOW == HIGH")} there is no gap in which the pin can rest.` : "The gap is small compared with what the heater does in one round."}`, q));
          bunch = [];
        }
      };
      while (s.t < END) {
        const x = look(), click = x.on !== x.was;
        if (x.t === 0) {
          s.on = x.was; if (click) s.clicks--; add([15, 9, 10], s, `The box looks at the thermometer: ${deg(x.T)}°. This is all it knows about the room. It can't see who is there, or whether a window is open.`, `The sensor gives a voltage, and the ADC turns it into a number: ${rawOf(x.T)} of 65535. ${code("read_temp()")} makes ${deg(x.T)} °C out of it.`);
          s.on = x.on; if (click) s.clicks++; add(x.l.slice(3), s, `${x.cold ? `That's below ${deg(lo)}°, so the heater goes on.` : x.warm ? `That's above ${deg(hi)}°, so the heater stays off.` : "No limit is crossed, so the heater stays off."} Then the box sleeps for ${n1(wait, "minute")}, because a room doesn't change in a second.`, `${x.cold ? code("temp &lt; LOW") + " is true, so the pin goes to 1 and the relay switches the heater on." : x.warm ? code("temp &gt; HIGH") + " is true, so the pin stays at 0." : "Neither test is true, so the pin stays at 0."} ${code("sleep()")} pauses the program until the next round.`);
          nap(); continue;
        }
        if (click && singles < (one ? 4 : 8)) {
          let q = null; const last = singles === 0;
          flush();
          singles++;
          if (one && !x.on) q = once("off", { q: { e: `The heater has been on for ${x.ran < 4 ? "only " : ""}${n1(x.ran, "minute")}. The thermometer now says ${deg(x.T)}°. What does the box do at this look?`, c: `heating is True and temp is ${deg(x.T)}. LOW and HIGH are both ${deg(lo)}. What does this round do?` }, opts: [{ e: "It lets the heater run on, to save clicks", c: "Keeps the pin at 1 to save the relay" }, { e: "It switches the heater off again", c: "Sets the pin back to 0" }, { e: "It turns the heater down to half", c: "Sets the pin to 0.5" }], a: 1, why: { e: `It's above ${deg(hi)}° again, and the rule says "off". The box follows its rule and never wonders whether that's wise.`, c: "temp > HIGH is true again. A plain output pin only knows 0 and 1, and the program does exactly what is written." } });
          else if (!one && !last) q = null;
          add(x.l, s, x.on ? `Minute ${x.t}: ${deg(x.T)}°, below ${deg(lo)}°. Click, the heater goes on.${lo - x.T >= 10 ? ` It should have gone on earlier, but the box was ${wait > 1 ? "asleep" : "between two looks"}.` : last ? " From now on the room gets warmer." : ""}` : `Minute ${x.t}: ${deg(x.T)}°, above ${deg(hi)}°. Click, the heater goes off.${x.T - hi >= 10 ? " That's a lot too warm: nobody was looking while the heater ran." : one && s.clicks === 2 ? ` It was on for ${x.ran < 4 ? "only " : ""}${n1(x.ran, "minute")}.` : ""}`,
            x.on ? `${deg(x.T)} &lt; ${deg(lo)}, so ${code("heating")} becomes ${code("True")}. Pin 15 goes from 0 to 1, and the relay clicks.${lo - x.T >= 10 ? " The program can't react while it sleeps." : ""}` : `${deg(x.T)} &gt; ${deg(hi)}, so ${code("heating")} becomes ${code("False")}. Pin 15 goes from 1 to 0, and the relay clicks again.${x.T - hi >= 10 ? ` ${code("WAIT")} is too long for this heater.` : ""}`, q);
        } else if (click || singles >= (one ? 4 : 8)) {
          if (quiet.length) { quiet.push(x); bunch = quiet; quiet = []; } else bunch.push(x);
          if (bunch.length >= 5) flush();
        } else {
          const mid = !x.cold && !x.warm && !one && x.on;
          if (mid && !asked.mid) {
            flush(); quiet.push(x); flush(once("mid", { q: { e: `The heater is on, and the thermometer now says ${deg(x.T)}°. It isn't below ${deg(lo)}°, and it isn't above ${deg(hi)}°. What does the box do?`, c: `heating is True, and temp is ${deg(x.T)}, between LOW and HIGH. What happens to the pin?` }, opts: [{ e: "Heater off: it isn't too cold any more", c: "It goes to 0, because temp < LOW is false" }, { e: "It switches off and on again", c: "It goes to 0 and back to 1" }, { e: "Nothing: the heater stays on", c: "It stays at 1" }], a: 2, why: { e: "Between the limits the box goes on with what it was doing. That's what keeps it from clicking all the time.", c: "Neither branch runs, so heating keeps its old value. This memory is called hysteresis." } }));
          } else quiet.push(x);
          if (quiet.length >= 6) flush();
        }
        nap();
      }
      flush();
      const V = s.path.map(p => p[1]), mn = Math.min(...V), mx = Math.max(...V); s.done = true;
      add(null, s, `20 minutes: ${n1(s.clicks, "click")}, and the room was between ${deg(mn)}° and ${deg(mx)}°. ${s.clicks > 7 ? "A switch that clicks this often wears out soon." : one ? "Each time the room crosses that one limit, the next look brings a click." : mx - mn > 25 ? "Few clicks, but the room gets uncomfortable." : "Between the limits the box left the heater alone, so the switch had an easy time."}`, `${n1(s.clicks, "relay click")} in ${n1(temps.length, "round")}, ${deg(mn)} to ${deg(mx)} °C. ${one ? "One value for both tests lets the pin flip all the time." : "Between <code>LOW</code> and <code>HIGH</code> the pin could rest."} In a real device the loop goes on for years.`,
        one && s.clicks > 7 ? { q: { e: "The switch clicks nearly every minute. What would stop that and still keep the room warm?", c: "The relay switches nearly every round. What would stop that and still keep the room warm?" }, opts: [{ e: "Looking at the thermometer far more often", c: "A much shorter WAIT" }, { e: "One limit for \"on\" and a higher one for \"off\"", c: "A HIGH that is above LOW" }, { e: "A stronger heater", c: "A stronger heater on the relay" }], a: 1, why: { e: "With some room between the limits, it takes a while to get from one to the other. Looking more often only makes it click more often.", c: "The gap is called hysteresis: the temperature has to cross all of it before the pin changes again." } } : null);
      return [temps, pins];
    },
    draw(s, { inp, code }) {
      const lo = inp.low, hi = inp.high, y = v => v / 10, w = inp.win, air = w && s.t >= w ? Math.min(s.t, w + WLEN) : 0, last = s.heat[s.heat.length - 1], labX = code ? END : END + .5;   // the longer everyday labels a bit further right, off the dot at minute 15
      // the minutes at which the switch clicked: the start and the end of each time with heat, and a start right now
      const clicks = s.heat.flatMap(([a, b]) => s.on && b === s.t ? [a] : [a, b]).concat(s.on && !(last && last[1] === s.t) ? [s.t] : []);
      return [
        { t: "plot", h: 196, mw: 480, x: [0, END], y: [15.5, 24], xt: [0, 5, 10, 15, 20], yt: [16, 18, 20, 22, 24], tap: true, can: code ? "Press a minute to open a window" : "Press a minute to open the window", cap: code ? "temp over 20 minutes. Small dots: clicks" : "How warm the room is. Small dots: clicks", alt: "Temperature over 20 minutes, with the limits for on and off",
          lines: [{ pts: [[0, lo], [END, lo]], cls: "seen" }, { pts: [[0, hi], [END, hi]], cls: "seen" }, { pts: s.path.length > 1 ? s.path.map(p => [p[0], y(p[1])]) : [[0, y(s.T)], [0, y(s.T)]], cls: "on" }].concat(air ? [{ pts: [[w, 15.9], [air, 15.9]], cls: "ok" }] : []),
          dots: [{ k: "hi", x: labX, y: hi + .45, r: 0, v: code ? "HIGH " + hi.toFixed(1) : "off above " + hi.toFixed(1), cls: "seen" }, { k: "lot", x: labX, y: lo - 1.6, r: 0, v: code ? "LOW " + lo.toFixed(1) : "on below " + lo.toFixed(1), cls: "seen" }].concat(air ? [{ k: "win", x: w > 8 ? Math.min(w - 5, 8) : w, y: 15.9, r: .1, v: "window open", cls: "seen" }] : [], clicks.map(t => ({ k: "c" + t, x: t, y: y(s.path[t][1]), r: 3.5, cls: "on" })), { k: "me", x: s.t, y: y(s.T), r: 6, cls: "on" }) },
        { t: "cells", k: "box", cap: code ? "The two numbers, the pin and the relay" : "The two limits, the heater and the switch", items: [
          { k: "low", v: code ? lo.toFixed(1) : `below ${lo.toFixed(1)}°`, sub: code ? "LOW" : "heater on", pic: "snow", tap: "low", lbl: `${code ? "LOW is" : "Heater on below"} ${lo.toFixed(1)}: change it` },
          { k: "high", v: code ? hi.toFixed(1) : `above ${hi.toFixed(1)}°`, sub: code ? "HIGH" : "heater off", pic: "sun", tap: "high", lbl: `${code ? "HIGH is" : "Heater off above"} ${hi.toFixed(1)}: change it` },
          { k: "heat", v: code ? +s.on : s.on ? "on" : "off", sub: code ? "pin 15" : "heater", pic: "fire", cls: s.on ? "on" : "" }, { k: "clicks", v: s.clicks, sub: s.clicks === 1 ? "click" : "clicks", pic: "switch" }].map(x => code ? Object.assign(x, { pic: undefined }) : x) },
        { t: "time", more: true, left: 42, rh: 21, mw: 480, max: END, tick: 5, now: s.done ? null : s.t, cap: code ? "Heat: pin 15 is 1. Look: awake. Air: window" : "Heat: on. Look: box awake. Air: window open", alt: "When the heater is on, when the box looks, when the window is open",
          lanes: [{ n: "Heat", bars: s.heat.map(([a, b]) => ({ a, b, cls: "on", k: "h" + a })) }, { n: "Look", bars: s.looks.map(t => ({ a: t, b: t + .3, cls: "ok", k: "l" + t })) }, { n: "Air", bars: w && s.t > w ? [{ a: w, b: Math.min(s.t, w + WLEN), cls: "wait" }] : [] }] },
        { t: "vars", more: true, items: code ? [["raw", s.read === null ? "–" : rawOf(s.read)], ["temp", s.read === null ? "–" : deg(s.read)], ["pin", +s.on, s.on ? "on" : ""], ["clicks", s.clicks]] : [["Last look", s.read === null ? "–" : deg(s.read) + "°"], ["Heater", s.on ? "on" : "off", s.on ? "on" : ""], ["Clicks", s.clicks]] },
      ];
    },
    // a limit moves away from the other one; at the end of the scale it comes back to it
    tap(k, s, inp, xy) { if (k === "low") { inp.low = inp.low > 18 ? inp.low - .5 : inp.high; return { inp }; } if (k === "high") { inp.high = inp.high < 22 ? inp.high + .5 : inp.low; return { inp }; } if (k !== "plot" || !xy) return; const m = Math.max(1, Math.min(16, Math.floor(xy[0]))); inp.win = inp.win === m ? 0 : m; return { inp }; },
    goals: [
      { n: { e: "Looking every minute, window closed: 6 clicks or fewer, and the room always between 19° and 21°", c: "WAIT = 1, no window: 6 clicks or fewer, and always between 19.0 and 21.0" }, hint: { e: "19° and 21° as limits are a little too wide. What happens if they move closer together?", c: "19.0 and 21.0 are a little too wide. What happens if LOW and HIGH move closer together?" }, how: { e: "It sets the limits to 19.5° and 20.5°. The room always runs a little past a limit, so they have to lie inside 19° to 21°. The gap still keeps the clicks few.", c: "It sets LOW to 19.5 and HIGH to 20.5. The temperature always runs a little past them, so they lie inside 19 to 21. The gap still keeps the clicks few." }, ok: x => x.end && x.inp.wait === 1 && !x.inp.win && x.s.clicks <= 6 && x.s.path.every(p => p[1] >= 190 && p[1] <= 210), by: { inp: { low: 19.5, high: 20.5, wait: 1, win: 0 } } },
      { n: { e: "Leave both limits at 20°, window closed, and get down to 5 clicks. What does it cost?", c: "LOW = HIGH = 20.0, no window: get down to 5 clicks. What does it cost?" }, hint: { e: "The switch can only click when the box looks. How often does it have to look?", c: "The pin can only change when the loop runs. How long may WAIT be?" }, how: { e: "The box looks only every 4 minutes, so it can't click more often. The price: nobody watches in between, and the room swings from 19° to 21°.", c: "WAIT is 4, so the pin has few chances to change. The price: nothing reacts in between, and the temperature swings from 19.0 to 21.0." }, ok: x => x.end && x.inp.low === 20 && x.inp.high === 20 && !x.inp.win && x.s.clicks <= 5, by: { inp: { low: 20, high: 20, wait: 4, win: 0 } } },
      { n: { e: "Set \"Heater on below\" to 19.5° or higher, and still let the room get as cold as 17.5°", c: "LOW is 19.5 or more, and still the room falls to 17.5" }, hint: { e: "What makes the room lose heat faster, and when does the box not notice it?", c: "What makes temp fall faster, and when does the program not notice it?" }, how: { e: "The box naps for 5 minutes, and the window opens at minute 1. The room gets cold quickly while nobody looks, so the heater goes on much too late.", c: "WAIT is 5, and a window opens at minute 1. The temperature falls quickly while the program sleeps, so the heater goes on much too late." }, ok: x => x.end && x.inp.low >= 19.5 && x.s.path.some(p => p[1] <= 175), by: { inp: { low: 19.5, high: 20.5, wait: 5, win: 1 } } },
    ],
    think: ["Ask <b>what the device can know</b>. It has only its sensors, and only at the moments when it looks.", "Ask how fast the world changes. Look often enough to catch it, and sleep the rest of the time.", "When something flips to and fro, use <b>two limits instead of one</b>, and leave things alone in between.", "Nobody will be there to press restart. What should it do when a sensor breaks, or the program hangs?"],
    life: ["Many fridges let the motor rest until it has warmed up a little inside, then cool for a while. They don't start and stop every second.", "Many street lamps have a light sensor. With two limits, a passing cloud doesn't make them flicker.", "Washing machines, microwave ovens and car airbags all have small computers inside, each with its own job."],
    map: [["The white box", "The microcontroller: CPU, memory and pins on one chip"], ["Looking at the thermometer", "<code>sensor.read_u16()</code>: the ADC gives a number"], ["The switch that clicks", "The relay on output pin 15"], ["The nap between two looks", "<code>sleep()</code>: nothing to do until the next round"], ["Doing the same again and again", "<code>while True</code>, the main loop"], ["The space between the two limits", "Hysteresis"]],
    limit: "The room is a simple model: 0.4 degrees up per minute with the heater, 0.3 down without it. A real heater stays warm after it's switched off, so the room gets warmer than the limit. And with such a slow job, being a minute late does no harm. An airbag has to meet its deadline every time.",
    pre: "import sys, types, time\nclass Done(Exception): pass\nclass ROOM:\n    T, t, on, win, pins, temps = " + `${FIRST}` + ", 0, 0, 0, [], []\nclass ADC:\n    def __init__(self, pin): pass\n    def read_u16(self):\n        ROOM.temps.append(ROOM.T / 10)\n        return round((ROOM.T / 10 + 50) * 65535 / 330)\nclass Pin:\n    OUT = 1\n    def __init__(self, n, mode=0): pass\n    def value(self, v):\n        ROOM.on = v\n        ROOM.pins.append(int(v))\ndef nap(sec):\n    for _ in range(sec // 60):\n        if ROOM.t < 20:\n            ROOM.T += (4 if ROOM.on else -3) - (3 if ROOM.win and ROOM.win <= ROOM.t < ROOM.win + 4 else 0)\n            ROOM.t += 1\n    if ROOM.t >= 20: raise Done\nm = types.ModuleType('machine')\nm.ADC, m.Pin = ADC, Pin\nsys.modules['machine'] = m\ntime.sleep = nap",
    py: inp => `ROOM.T, ROOM.t, ROOM.on, ROOM.win, ROOM.pins, ROOM.temps = ${FIRST}, 0, 0, ${inp.win}, [], []\ntry:\n    main()\nexcept Done:\n    pass\nRESULT = [ROOM.temps, ROOM.pins]`,
  });
})();
// ==== hw.ai ====
// Low precision: a group of weights shares one scale, and its largest weight decides it. Small weights next to a very large one are rounded to 0, until they get a scale of their own.
(() => {
  const co = t => `<code>${t}</code>`, ALL = [0, 1, 2, 3, 4, 5], START = [2, 4, 6, 8, 10.5, 35], NAME = ["cake", "book", "ball", "kite", "lamp", "bike"], SOME = [["a piece of cake", "pieces of cake"], ["a book", "books"], ["a ball", "balls"], ["a kite", "kites"], ["a lamp", "lamps"], ["a bike", "bikes"]];
  const exact = (v, k) => Math.abs(v * k - Math.round(v * k)) < 1e-6, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], cap1 = t => t[0].toUpperCase() + t.slice(1);
  // money and plain numbers. "about" when the last digit had to be rounded. tv, tk: what a token is worth, below £1 with one digit more
  const m = v => v > 0 && Math.round(v * 100) < 100 ? Math.round(v * 100) + "p" : "£" + (exact(v, 1) ? Math.round(v) : v.toFixed(2)), ab = v => (exact(v, 100) ? "" : "about ") + m(v), n3 = v => String(+v.toFixed(3)), tv = v => v < 1 && !exact(v, 100) ? +(v * 100).toFixed(1) + "p" : m(v), tk = v => (exact(v, 100) ? "" : "about ") + tv(v), t1 = v => exact(v, 10) ? String(+v.toFixed(1)) : "about " + (/\.5$/.test(v.toFixed(1)) ? v.toFixed(2) : +v.toFixed(1)), tok = n => n + (n === 1 ? " token" : " tokens"), dot = n => n === 0 ? "no dot" : n + (n === 1 ? " dot" : " dots");
  const round = x => { const k = Math.floor(x), d = x - k; return d > .5 || d === .5 && k % 2 ? k + 1 : k; };   // like round() in Python: a tie goes to the even number
  const groups = ({ right }) => [ALL.filter(i => !right.includes(i)), ALL.filter(i => right.includes(i))];
  const solve = inp => {
    const P = inp.weights, X = inp.xs, top = 2 ** (inp.bits - 1) - 1, scale = [null, null], show = ["", ""], acc = [0, 0], lev = [], now = []; let pays = 0;
    groups(inp).forEach((G, g) => { if (!G.length) return; const sc = Math.max(...G.map(i => P[i])) / top; scale[g] = sc; for (const i of G) { lev[i] = round(P[i] / sc); now[i] = lev[i] * sc; acc[g] += X[i] * lev[i]; } pays += acc[g] * sc;
      let d = 3; while (d < 6 && G.some(i => round(P[i] / +sc.toFixed(d)) !== lev[i])) d++; show[g] = String(+sc.toFixed(d)); });   // the scale as text, with enough digits to get the same levels from it
    return { top, scale, show, lev, now, acc, pays, fair: ALL.reduce((s, i) => s + X[i] * P[i], 0), off: i => Math.abs(now[i] - P[i]) > .5 + 1e-9 };
  };
  const reds = inp => { const S = solve(inp); return ALL.filter(S.off); }, boss = inp => { const R0 = reds(inp), [A, B] = groups(inp), n = G => G.filter(i => R0.includes(i)).length, G = n(A) >= n(B) ? A : B; return (G.length ? G : ALL).reduce((x, i) => inp.weights[i] > inp.weights[x] ? i : x); }, same = (a, b) => a.every((v, i) => v === b[i]);

  PLAY({
    id: "hw.ai",
    name: { e: "Prices in dots: how close to the right price?", c: "One scale for all: what does the largest weight do?" },
    aim: { e: "See how prices become short numbers, and what one very large one does to the rest.", c: "See how weights become short numbers, and what one very large one does to the rest." },
    link: { e: "The prices are an AI model's numbers, the dots are their short, rounded versions. Noa's bill is the chip's work: multiply, then add to a sum. Short numbers save space and energy.", c: "An AI chip multiplies and adds. With 4 bits per weight, more of them fit on the chip and arrive in time. The scale says how much one level is worth." },
    story: { e: "At the school fair, the youngest children run a stall. They can't read prices yet, but they can count: one dot, one token.", c: "To save space, a weight is stored as a small whole number. A <code>scale</code> says what it is worth, and a whole group shares it." },
    task: { e: "Work out how many dots each thing gets, and how far its new price is from the right one.", c: "Work out which level each weight gets, and how large its error is." },
    press: { e: "Press a thing to carry it to the other stall. That stall has tokens of its own.", c: "Press a weight to move it to the other group. Each group has a scale of its own." },
    watch: { e: "The dots and the new price on each tag. A tag turns red if its price is wrong by more than 50p.", c: "The level of each weight, and the number it stands for now. A red frame means an error above 0.5." },
    got: { e: "With prices that are alike, whole dots are close enough. But the most expensive thing decides what a token is worth, so next to it, cheap ones can end up free. The numbers in an AI model are shortened like this.", c: "The largest weight of a group sets <code>scale</code>, so it is always stored exactly. The small ones next to it pay for that: they can turn into 0. With a scale for each small group, one large weight spoils only its own group." },
    quiz: { q: { e: "A market has 100 toys for about £1 each, and one piano for £700. All of them share one kind of token, and a tag has room for 7 dots. What happens?", c: "1,000 weights are stored with 4 bits each, and all share one scale. One is 100 times as large as each of the others. What is stored?" },
      opts: [{ e: "Every price is a little bit off", c: "Every weight is a little bit off" }, { e: "The toys are free, the piano is right", c: "The others are 0, the large one is right" }, { e: "The piano is far too cheap", c: "The large one is far too small" }], a: 1,
      why: { e: "The piano needs all 7 dots, so a token must be worth £100. A toy for £1 isn't even half a token, so it gets no dot. With tokens for each stall, only the piano's own stall would have this problem.", c: "The large one takes level 7, so one level is worth about 14 times as much as any other weight. They all round to 0. With a scale for every 32 weights, only the group of the large one would suffer." } },
    start: { weights: [2, 4, 6, 8, 10.5, 9], right: [], bits: 4, xs: [2, 0, 2, 0, 0, 0] },
    turn: { inp: { weights: START, right: [], bits: 4, xs: [2, 0, 2, 0, 0, 0] }, e: "The same stall, but now the bike is a real one for £35. What happens to the price of the cake?", c: "The same weights, but now the last one is 35. What happens to the smallest one?" },
    inputs: [
      { k: "bits", n: { e: "Room on a tag", c: "bits" }, t: "pick", num: true, opts: [[3, { e: "3 dots", c: "3" }], [4, { e: "7 dots", c: "4" }], [8, { e: "127 dots", c: "8" }]] },
      { k: "weights", n: { e: "Right prices", c: "weights" }, t: "list" },
      { k: "xs", n: { e: "Noa takes", c: "inputs" }, t: "list" },
    ],
    check: ({ weights: P, xs: X }) => P.length !== 6 || P.some(v => typeof v !== "number" || v < .5 || v > 99) ? "Write 6 numbers from 0.5 to 99 with commas between them: one for each thing, or weight." : X.length !== 6 || X.some(v => !Number.isInteger(v) || v < 0 || v > 9) || !X.some(v => v) ? "Write 6 whole numbers from 0 to 9, one for each thing or weight. At least one of them must be more than 0." : "",
    tries: [
      { n: { e: "Room for 127 dots", c: "8 bits" }, inp: { weights: START, right: [], bits: 8, xs: [2, 0, 2, 0, 0, 0] } },
      { n: { e: "Room for only 3 dots", c: "Only 3 bits" }, inp: { weights: START, right: [], bits: 3, xs: [2, 0, 2, 0, 0, 0] } },
      { n: { e: "A bike for £99", c: "A weight of 99" }, inp: { weights: [2, 4, 6, 8, 10.5, 99], right: [], bits: 4, xs: [2, 0, 2, 0, 0, 0] } },
    ],
    random(r) {
      const half = (a, b) => a + Math.floor(r() * (b - a) * 2 + 1) / 2, P = [half(1, 4), half(2, 6), half(3, 8), half(4, 10), half(6, 14), r() < .8 ? half(18, 60) : half(6, 14)], k = r();
      const xs = ALL.map(() => r() < .5 ? 0 : 1 + Math.floor(r() * 3)); if (!xs.some(v => v)) xs[0] = 2;
      return { weights: P, right: k < .5 ? [] : k < .75 ? [5] : ALL.filter(() => r() < .4), bits: r() < .7 ? 4 : r() < .5 ? 3 : 8, xs };
    },
    hint: { e: "Open <b>Details</b> to see each price in tokens, before and after rounding.", c: "Open <b>Details</b> to see every weight before and after rounding." },
    code: R`def quantise(weights, bits):
    top = 2 ** (bits - 1) - 1  # 4 bits: 7
    largest = max(abs(w) for w in weights)
    scale = largest / top
    levels = []
    for w in weights:
        levels.append(round(w / scale))
    return scale, levels

def neuron(packed, inputs):
    total = 0
    for (scale, levels), xs in zip(packed, inputs):
        acc = 0  # whole numbers only
        for x, level in zip(xs, levels):
            acc += x * level
        total += acc * scale  # the scale comes last
    return total`,
    run(inp, add) {
      const P = inp.weights, X = inp.xs, S = solve(inp), T = S.top, Gs = groups(inp), two = Gs[0].length > 0 && Gs[1].length > 0, s = { lev: ALL.map(() => null), scale: [null, null], sign: null, at: null, shop: false, paid: false }, used = {};
      add([2], s, `With dots, even a five-year-old can sell things: for each dot, you give one token. ${T > 7 ? `These tags are large: there's room for ${T} dots. They take longer to count, but let's see how close the prices get. How` : `But a tag is small. It has room for ${T} dots, no more. So how`} much does a token have to be worth?`,
        `In ${inp.bits} bits, a weight can only be one of ${T > 7 ? 2 * T + 1 : "a few"} whole numbers: here, the <b>levels</b> from ${-T} to ${T}. ${T > 7 ? "That's twice as many bits to store and to fetch as with 4." : "Such short numbers are quick to fetch, and small multipliers are enough for them."} But how much is one level worth?`);
      let zeroAsked = false, first = true;
      Gs.forEach((G, g) => {
        if (!G.length) return;
        const sc = S.scale[g], big = G.reduce((a, i) => P[i] > P[a] ? i : a), low = G.reduce((a, i) => P[i] < P[a] ? i : a), where = ["left", "right"][g];
        s.scale[g] = sc; s.at = null; s.sign = g;
        const sh = S.show[g], sumE = `${m(P[big])} / ${T} = ${tk(sc)}`, sumC = co(`scale = ${n3(P[big])} / ${T}`) + ` ${exact(sc, 1000) ? "=" : "≈"} ${sh}`;
        add([2, 3, 4].slice(first ? 1 : 0), s,
          G.length === 1 ? `Only the ${NAME[big]} is at the ${where} stall. So its tokens don't have to suit anything else: ${sumE}.`
            : first ? `${two ? "At the left stall, the" : "The"} most expensive thing decides. The ${NAME[big]} costs ${m(P[big])}, and there's no room for more than ${T} dots. So a token has to be worth ${sumE}, for everything at this stall.`
              : `The right stall has tokens of its own. The most expensive thing there is the ${NAME[big]} for ${m(P[big])}, so one token is worth ${sumE}.`,
          G.length === 1 ? `This group has only one weight, so its scale doesn't have to suit any other: ${sumC}.`
            : first ? `The largest weight decides: ${n3(P[big])} has to fit into level ${T}. So ${sumC}, for every weight in this group.`
              : `The second group has a scale of its own. Its largest weight is ${n3(P[big])}, so ${sumC}.`,
          first && G.length > 1 && P[low] < P[big] ? { q: { e: `A tag has room for ${T} dots. Which thing decides how much a token has to be worth?`, c: `The highest level is ${T}. Which weight decides how much one level is worth?` }, opts: [{ e: `The ${NAME[low]}, because it's the cheapest`, c: `The smallest, ${n3(P[low])}` }, { e: `The ${NAME[big]}, because it's the most expensive`, c: `The largest, ${n3(P[big])}` }, { e: "None of them alone: it's the average price", c: "None alone: it's the average" }], a: 1,
            why: { e: `The ${NAME[big]} costs ${m(P[big])}. If a token were worth less than ${tk(sc)}, even ${T} of them wouldn't be enough for it.`, c: `${n3(P[big])} has to fit into level ${T}. With a scale below ${sh}, it would need a higher level, and ${inp.bits} bits don't have one.` } } : null);
        G.forEach((i, j) => {
          const p = P[i], t = p / sc, q = S.lev[i], now = S.now[i], err = now - p, fl = Math.floor(t + 1e-9), tie = Math.abs(t - fl - .5) < 1e-9, twin = G.slice(0, j).find(k => S.lev[k] === q && P[k] !== p), rel = Math.abs(err) / p, it = `The ${NAME[i]}`;
          let e, c, ask = null;
          const close = !tie && Math.abs(t - q) < .05, te = `${it} should cost ${m(p)}, that's ${close ? `almost exactly ${q}` : (tie ? "exactly " : "") + t1(t)} ${close ? q === 1 ? "token" : "tokens" : t < 1 ? "of a token" : "tokens"}`, near = close ? "" : tie ? `half-way between ${fl} and ${fl + 1}. It could be either, and here it's ${q}` : `nearer to ${q} than to ${q > t ? fl : fl + 1}`, rc = co(`round(${n3(p)} / ${sh})`), half = !tie ? "" : t - fl === .5 ? " (Exactly half-way, so Python takes the even number.)" : " (Half-way, so a tiny error in the division decides.)", times = co(`${q} * ${sh}`) + ` ${n3(q * sh) === n3(now) ? "=" : "≈"} ${n3(now)}`, much = `${ab(Math.abs(err))} too ${err > 0 ? "much" : "little"}`.replace("about ", "");
          if (q === 0) {
            e = used.zero ? `${te}. ${tie ? "Half-way goes down to 0 here" : "Again, that's less than half a token"}, so the ${NAME[i]} is free as well.` : `${te}. ${tie ? "Half-way between 0 and 1, it could be either, and here it's 0." : "With less than half a token, the nearest number of dots is 0."} So the tag stays empty, and the ${NAME[i]} is free!`;
            c = used.zero ? `${rc} is 0 as well. ${n3(p)} is ${tie ? "only" : "less than"} half a level, so this weight is lost too.` : `${rc} is ${co(`round(${n3(t)})`)} = 0.${half} The weight is gone: whatever its input is, it no longer adds anything to the sum.`; used.zero = 1;
            if (!zeroAsked) { zeroAsked = true; ask = { q: { e: `${it} should cost ${m(p)}, and a token is worth ${tk(sc)}. How many dots does its tag get?`, c: `The weight is ${n3(p)}, and scale is ${sh}. Which level is stored?` }, opts: [{ e: "1, because nothing is free", c: "1" }, { e: "0", c: "0" }, { e: "Half a dot", c: n3(t) }], a: 1,
              why: { e: `There are no half dots, only whole ones. ${m(p)} is nearer to £0 than to ${tv(sc)}, so the nearest number of dots is 0.`, c: `${n3(p)} / ${sh} ${exact(t, 1000) ? "=" : "≈"} ${n3(t)}, and only whole numbers can be stored. 0 is the nearest one.` } }; if (tie) ask = null; }
          } else if (p === P[big]) {
            e = G.length === 1 ? `Now the ${NAME[i]} gets ${dot(q)} and costs exactly ${m(p)}. A thing that stands alone never has a wrong price.` : `${it} gets all ${T} dots, and its price is exactly right. That's always so for the most expensive thing, because the tokens were made to fit it.`;
            c = G.length === 1 ? `${rc} = ${q}, and ${co(`${q} * ${sh}`)} is ${n3(p)} again. A weight with a scale of its own loses nothing here.` : `${rc} = ${q}, with no error at all. That's always so for the largest weight, because the scale was made from it.`;
          } else if (Math.abs(err) < 1e-9) {
            e = `${it} costs ${m(p)}, and that's exactly ${tok(q)}. ${used.luck ? "Again, nothing has to be rounded." : "So its price stays right. But that's luck: the tokens weren't made for it."}`;
            c = `${rc} = ${q} exactly, so nothing is lost. ${used.luck ? "Luck again." : "But that's luck: the scale wasn't made for it."}`; used.luck = 1;
          } else if (twin !== undefined && !used.twin) {
            used.twin = 1; e = `${te}. It gets ${dot(q)}, just like the ${NAME[twin]}. So now both cost ${ab(now)}, and nobody can tell from the tags which one is worth more.`;
            c = `${rc} = ${q}, the same level as for ${n3(P[twin])}. So both weights are ${n3(now)} now. For the chip, there's no difference between them any more.`;
          } else if (!used.half) {
            used.half = 1; e = `${te}. There are no half dots, so it gets ${dot(q)} and costs ${ab(now)} now. That's ${Math.abs(err) < .005 ? "wrong by less than a penny" : much}.`;
            c = `${rc} = ${q}, because a level is a whole number.${half} It stands for ${times}, so the error is ${n3(Math.abs(err))}.`;
          } else {
            const tiny = Math.abs(err) < .005, mean = G.reduce((x, k) => x + P[k], 0) / G.length, note = tiny || used.small || rel > .1 ? "" : p >= mean ? " For something this expensive, that's not so bad." : " That's not much.";
            e = `${te}${near && `, ${near}`}. So it costs ${ab(now)}: ${tiny ? "wrong by less than a penny" : much}.${note}`;
            c = `${rc} = ${q}, and ${times}.${half} ${tiny ? "The error is tiny." : `The error is ${n3(Math.abs(err))}, ${rel < .01 ? "less than 1" : (exact(rel, 100) ? "" : "about ") + Math.round(rel * 100)}% of this weight.`}${rel <= .1 && !used.small && !tiny ? " The same rounding hurts a large weight less." : ""}`; if (rel <= .1) used.small = 1;
          }
          s.at = i; s.sign = null; s.lev[i] = q; add([...(j ? [] : [5]), 6, 7, ...(j === G.length - 1 ? [8] : [])], s, e, c, ask);
        });
        first = false;
      });
      // the customer: a token for each dot, and only then the worth of a token
      const buys = ALL.filter(i => X[i]), list = and(buys.map(i => X[i] === 1 ? SOME[i][0] : `${X[i]} ${SOME[i][1]}`)), use = [0, 1].filter(g => Gs[g].some(i => X[i])), term = (g, x) => Gs[g].filter(i => X[i]).map(i => `${X[i]} ${x} ${S.lev[i]}`).join(" + "), sum = (g, x) => term(g, x) === String(S.acc[g]) ? term(g, x) : `${term(g, x)} = ${S.acc[g]}`;
      s.at = null; s.shop = true;
      const L = [11]; Gs.forEach((G, g) => { if (G.length) L.push(12, 13, 14, 15, 16); });
      add(L.slice(0, -1), s, `Noa has bought tokens. She takes ${list}, and gives one token for each dot. ${use.length === 1 ? `That's ${sum(use[0], "×")} ${S.acc[use[0]] === 1 ? "token" : "tokens"}.` : `That's ${sum(0, "×")} at the left stall and ${sum(1, "×")} at the right one.`}`,
        `Now the chip multiplies each input by its level and adds up: ${use.map(g => co(sum(g, "*"))).join(", and for the second group ")}. All of these are small whole numbers. No scale is needed yet.`);
      const coins = use.filter(g => S.acc[g]).map(g => `${tok(S.acc[g])} of ${tk(S.scale[g])}`), one = coins.length === 1 && S.acc.includes(1), nowE = coins.length ? `${cap1(and(coins))} ${one ? "makes" : "make"} ${ab(S.pays)}` : "No dots, so no tokens: Noa pays nothing", close = Math.abs(S.pays - S.fair) < 1e-9, luck = ALL.some(i => X[i] && Math.abs(S.now[i] - P[i]) > 1e-9);
      // why tags are red: the dearest thing at their stall
      const R0 = reds(inp), at = [0, 1].filter(g => Gs[g].some(i => R0.includes(i))), boss = at.length ? Gs[at[0]].reduce((x, i) => P[i] > P[x] ? i : x) : 0, side = two ? [" at the left stall", " at the right stall"][at[0]] : "", sideC = two ? [" in the first group", " in the second group"][at[0]] : "";
      const whyE = !R0.length ? "No tag is red: with these tokens, no price is wrong by more than 50p. That's close enough, and dots are quick to count." : `${R0.length === 1 ? "One tag is" : `${R0.length} tags are`} red, because ${at.length > 1 ? "at each stall, the most expensive thing decides what a token is worth" : `the ${NAME[boss]} decides what a token is worth${side}`}.`;
      const whyC = !R0.length ? "No error is above 0.5. That's close enough, with much shorter numbers." : `${R0.length === 1 ? "One error is" : `${R0.length} errors are`} above 0.5, because ${at.length > 1 ? "the largest weight of each group decides its scale" : `${n3(P[boss])} decides the scale${sideC}`}.`;
      const other = (S.acc[0] + 1) * (S.scale[0] || 0) + (S.acc[1] + 1) * (S.scale[1] || 0), O = [S.fair, S.pays, other].map(m), askBill = new Set(O).size === 3 && Math.abs(S.pays - S.fair) > .5, prod = use.map(g => `${S.acc[g]} * ${S.show[g]}`).join(" + "), eq = n3(use.reduce((a, g) => a + S.acc[g] * S.show[g], 0)) === n3(S.pays) ? "=" : "≈";
      s.paid = true;
      add([16, 17], s, `${nowE}${close ? `, and that's exactly right${luck ? ", although not every tag was: too much and too little cancel out" : ""}` : `, but ${m(S.fair)} would be right`}. ${whyE}`,
        `${co("acc * scale")}: ${prod} ${eq} ${n3(S.pays)}${close ? `, and that's exactly right${luck ? ", although not every weight was: the errors cancel out" : ""}` : `. The exact weights would give ${n3(S.fair)}`}. ${whyC}`,
        askBill ? { q: { e: `The right price for all that is ${m(S.fair)}. How much does Noa really pay?`, c: `With the exact weights, the total is ${n3(S.fair)}. What does the chip get?` }, opts: O.map((v, k) => ({ e: v, c: n3([S.fair, S.pays, other][k]) })), a: 1,
          why: { e: `She pays for the dots, not for the things. ${coins.length ? `${cap1(and(coins))} ${one ? "is" : "are"} ${ab(S.pays)}` : "And there isn't a single dot on them"}.`, c: `The chip knows only the levels and the scale: ${prod} ${eq} ${n3(S.pays)}.` } } : null);
      return [Gs.map((G, g) => G.length ? [S.scale[g], G.map(i => S.lev[i])] : null).filter(Boolean), S.pays];
    },
    draw(s, { inp, code: K, end }) {
      const S = solve(inp), Gs = groups(inp), Sh = [], W = 47, T = S.top, P = inp.weights, X = inp.xs, TAG = 46, LEN = 96, THING = 168, TOP = 190;
      const word = (k, x, y, v, o) => Sh.push({ s: "text", k, x, y, v, ...o }), box = (k, x, y, w, h, o) => Sh.push({ s: "poly", k, pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], ...o });
      Gs.forEach((G, g) => {
        const n = Math.max(1, G.length), w = n * W, x0 = g ? 346 - w : 0, mid = g ? Math.min(x0 + w / 2, 292) : Math.max(w / 2, 54), sc = s.scale[g];
        // the stall: a counter on two legs, with the right prices on it
        box("leg" + g, x0 + 5, TOP + 24, 5, 14, {}); box("led" + g, x0 + w - 10, TOP + 24, 5, 14, {}); box("top" + g, x0 + 1, TOP, w - 2, 24, {});
        if (!G.length) { word("e" + g, x0 + w / 2, 164, "other", {}); word("f" + g, x0 + w / 2, 179, K ? "group" : "stall", {}); return; }
        box("sg" + g, mid - 53, -4, 106, 20, { cls: s.sign === g ? "on" : "" }); word("sc" + g, mid, 6, sc === null ? K ? "scale = ?" : "1 token = ?" : K ? `scale ${exact(sc, 1000) ? "=" : "≈"} ${S.show[g]}` : `1 token ${exact(sc, 100) ? "=" : "≈"} ${tv(sc)}`);
        G.forEach((i, j) => {
          const x = x0 + W * j + W / 2, q = s.lev[i], known = q !== null, bad = known && S.off(i), now = known ? S.now[i] : null;
          word("now" + i, x, 34, !known ? "?" : K ? n3(+now.toFixed(2)) : q === 0 ? "free" : m(now), { cls: known ? "" : "dim" });
          box("tag" + i, x - 14, TAG, 28, LEN, { cls: s.at === i ? "on" : bad ? "bad" : known ? "" : "dim" });
          if (T <= 7) for (let d = 0; d < T; d++) { const step = LEN / T; Sh.push({ s: "dot", k: `d${i}-${d}`, x, y: TAG + LEN - step * (d + .5), r: 4.5, cls: known && d < q ? "on" : "dim" }); }
          else if (known) { const h = (LEN - 4) * q / T; box("bar" + i, x - 12, TAG + LEN - 2 - h, 24, h, { cls: "seen" }); word("lev" + i, x, TAG + 14, q); }
          const o = { tap: "t" + i, lbl: K ? `Weight ${n3(P[i])}. Press to move it to the other group` : `${cap1(NAME[i])}, ${m(P[i])}. Press to carry it to the other stall` };
          if (K) { Sh.push({ s: "circle", k: "th" + i, x, y: THING - 1, r: 17, ...o }); word("tn" + i, x, THING - 1, "w" + i); } else Sh.push({ s: "pic", k: "th" + i, pic: NAME[i], x, y: THING - 1, r: 28, ...o });
          word("fair" + i, x, TOP + 12, K ? n3(P[i]) : m(P[i])); if (s.shop && X[i]) word("buy" + i, x, TOP + 33, K ? `* ${X[i]}` : `× ${X[i]}`);
        });
      });
      const buys = ALL.filter(i => X[i]);
      return [
        { t: "scene", k: "stall", h: 246, mw: 480, down: true, x: [0, 346], y: [0, 232], can: K ? "Press a weight to move it" : "Press a thing to carry it over", cap: K ? `Below: the weight. On top: level * scale. Red: wrong by more than 0.5${T > 7 ? ". In the bar: the level" : ""}` : `Below: the right price. On top: the price now. Red: wrong by more than 50p${T > 7 ? ". On the tag: how many dots" : ""}`, alt: K ? "Two groups of weights, each with its scale, and the level of every weight" : "Two stalls, what a token is worth there, and the tags of all things", shapes: Sh },
        { t: "vars", k: "bill", more: true, items: K ? [["inputs", `[${X.join(", ")}]`], ["exact", s.shop ? n3(S.fair) : "?"], ["total", s.paid ? n3(S.pays) : "?", s.paid ? Math.abs(S.pays - S.fair) > .5 + 1e-9 ? "bad" : "ok" : ""]] : [["Noa takes", buys.map(i => `${X[i]} × ${NAME[i]}`).join(", ")], ["right price", s.shop ? m(S.fair) : "?"], ["she pays", s.paid ? m(S.pays) : "?", s.paid ? Math.abs(S.pays - S.fair) > .5 + 1e-9 ? "bad" : "ok" : ""]] },
        { t: "table", k: "all", more: true, cols: K ? ["weight", "/ scale", "level", "error"] : ["", "Price", "In tokens", "Dots", "Wrong by"], rows: ALL.map(i => { const g = Gs[0].includes(i) ? 0 : 1, sc = s.scale[g], q = s.lev[i], er = q === null ? "?" : K ? n3(Math.abs(S.now[i] - P[i])) : Math.abs(S.now[i] - P[i]) < .005 ? "0" : m(Math.abs(S.now[i] - P[i])), ex = sc === null ? "?" : (P[i] / sc).toFixed(2); return { k: "r" + i, cls: s.at === i ? "on" : "", cells: K ? [n3(P[i]), ex, q === null ? "?" : q, er] : [cap1(NAME[i]), m(P[i]), ex, q === null ? "?" : q, er] }; }) },
      ];
    },
    tap(k, s, inp) { const i = +k.slice(1); inp.right = inp.right.includes(i) ? inp.right.filter(v => v !== i) : inp.right.concat(i).sort((a, b) => a - b); return { inp }; },
    goals: [
      { n: { e: "Make the bike cost £35, with 7 dots as before. Then carry things over until no tag is red", c: "Make the last weight 35, with 4 bits. Then move weights until no error is above 0.5" }, hint: { e: "Which thing makes the tokens worth so much? At the other stall it can't spoil the rest.", c: "Which weight makes the scale so large? In the other group it can't spoil the rest." }, how: { e: "The bike costs £35 and gets a stall of its own. Now the lamp decides at the old stall, a token is worth £1.50, and no price is off by more than 50p.", c: "The 35 gets a group of its own. Now 10.5 sets the scale of the others, one level is worth 1.5, and no error is above 0.5." }, ok: x => x.end && x.inp.bits === 4 && same(x.inp.weights, START) && !reds(x.inp).length, by: { inp: { weights: START, right: [5], bits: 4, xs: [2, 0, 2, 0, 0, 0] } } },
      { n: { e: "All at one stall, 7 dots: find the highest price for the bike, in whole pounds, at which the cake isn't free", c: "One group, 4 bits: find the largest whole number for w5 at which w0 isn't stored as 0" }, hint: { e: "The cake needs at least half a token. So how much may a token be worth, and 7 of them?", c: "2 needs more than half a level. So how large may the scale be, and 7 times that?" }, how: { e: "The bike costs £27, so a token is worth about £3.86. £2 is a bit more than half of that, so the cake gets 1 dot. At £28 it would be exactly half, and the cake is free.", c: "w5 is 27, so the scale is about 3.857. 2 is a bit more than half of it and becomes 1. At 28 it would be exactly half, and round() goes to 0." }, ok: x => { const { weights: P, right, bits } = x.inp, up = b => solve({ ...x.inp, weights: P.slice(0, 5).concat(b) }).lev[0]; return x.end && bits === 4 && right.length % 6 === 0 && same(P.slice(0, 5), START.slice(0, 5)) && Number.isInteger(P[5]) && up(P[5]) > 0 && up(P[5] + 1) === 0; }, by: { inp: { weights: [2, 4, 6, 8, 10.5, 27], right: [], bits: 4, xs: [2, 0, 2, 0, 0, 0] } } },
      { n: { e: "Choose what Noa takes so that she pays exactly the right price, with two red tags or more in her basket", c: "Choose inputs so that the total is exact, although two of the weights it uses, or more, have a red frame" }, hint: { e: "One thing can be too cheap and another too dear. Which two cancel out?", c: "One weight can be too small and another too large. Which two errors cancel out?" }, how: { e: "With the bike at £35, Noa takes a cake and a kite. The cake is £2 too cheap and the kite £2 too dear, so the two mistakes cancel out.", c: "With 35 as the last weight, one 2 and one 8 are used. The first is 2 too small, the second 2 too large, so the errors cancel out." }, ok: x => { const S = solve(x.inp); return x.end && Math.abs(S.pays - S.fair) < 1e-9 && ALL.filter(i => x.inp.xs[i] && S.off(i)).length > 1; }, by: { inp: { weights: START, right: [], bits: 4, xs: [1, 0, 0, 1, 0, 0] } } },
    ],
    think: ["Before you put numbers into few bits, compare the largest one with a typical one. <b>If it's 100 times as large, a shared scale with 4 bits turns almost all the others into 0</b>, however carefully you round.", "Two things help: more bits for every weight, or a scale for each small group. A 16-bit scale for every 32 weights adds only half a bit to each of them.", "Why short numbers at all? A multiplier for few bits is small and needs little energy, so more of them fit on a chip. And in every tick, more weights arrive from the memory.", "Judge the answer, not a single weight. In a long sum, too much and too little partly cancel out. So test the whole model before and after."],
    life: ["A scale for trucks shows 0 when a cat sits on it. The kitchen scale is right for the cat's food, but not for a truck.", "Take a photo against the sun: the camera adjusts to the bright sky, and the faces often turn dark.", "In a chart with one huge bar, all the other bars look like nothing. Draw them in a chart of their own, and you can compare them again."],
    map: [["The right price", "A weight, as a number with decimals"], ["Dots on the tag", "The <code>level</code>, a small whole number: that's what is stored"], ["What a token is worth", "The <code>scale</code>"], ["Room for 7 dots", "4 bits: levels from -7 to 7"], ["A stall with tokens of its own", "A group of weights with a scale of its own"], ["How many of each Noa takes", "The <code>inputs</code>"], ["Count the tokens first, change them into pounds at the end", "<code>acc</code>, then <code>acc * scale</code>"]],
    limit: "All prices here are invented, and so are the weights. The inputs are small whole numbers from the start. In a real model, they have decimals too, and often get a scale of their own. In real tools, you normally can't choose which weights share a scale: a group is a whole row of the table, or for example 32 or 128 neighbours. Weights can also be negative, prices here can't. Many tools don't always take the largest weight: they try out several scales, or keep a few very large weights apart with more bits. And with 4-bit weights, many chips turn the levels back into 16-bit numbers before they multiply. What the rounding has lost stays lost.",
    py: inp => { const Gs = groups(inp).filter(G => G.length), L = f => JSON.stringify(Gs.map(G => G.map(f))); return `packed = [quantise(g, ${inp.bits}) for g in ${L(i => inp.weights[i])}]\nRESULT = [packed, neuron(packed, ${L(i => inp.xs[i])})]`; },
  });
})();
// ==== hw.isa ====
// An instruction set gives the numbers of a program their meaning: another chip with the same set runs the same row, a chip with another set does something else with it, until the row is translated.
(() => {
  const co = t => `<code>${t}</code>`, W = 5, H = 4, HOME = [1, 1], GATE = [5, 3], POND = ["0,3", "0,4", "1,4"], START = [3, 1, 1, 2, 4, 2, 1];
  const GO = { R: [1, 0], L: [-1, 0], U: [0, 1], D: [0, -1] }, WAY = { R: "to the right", L: "to the left", U: "up", D: "down", RU: "to the right and up" }, OP = { R: "x + 1", L: "x - 1", U: "y + 1", D: "y - 1", RU: "x + 1 and y + 1" };
  const SET = { A: ["", "R", "U", "D", "RU"], B: ["", "U", "L", "R", "D"] }, TIMES = ["", "Once", "Twice", "Three times", "Four times"];
  const DOGS = { bruno: { e: "Bruno", c: "A1", set: "A", t: 3, r: 24 }, pip: { e: "Pip", c: "A2", set: "A", t: 1, r: 19 }, luna: { e: "Luna", c: "B1", set: "B", t: 2, r: 24 } };
  const hop = ([x, y], m) => [Math.max(0, Math.min(W, x + GO[m][0])), Math.max(0, Math.min(H, y + GO[m][1]))], same = (a, b) => a[0] === b[0] && a[1] === b[1], last = L => L[L.length - 1], low = t => t[0].toLowerCase() + t.slice(1), sec = n => n + (n === 1 ? " second" : " seconds"), tick = n => n + (n === 1 ? " tick" : " ticks");
  const walk = (row, set) => { let p = HOME; return row.map(n => [...SET[set][n]].map(m => p = hop(p, m))); }, stop = (row, set) => last(last(walk(row, set)));   // for each signal, the squares it leads to
  const rewrite = row => row.flatMap(n => [...SET.A[n]].map(m => SET.B.indexOf(m))), wet = p => POND.includes(String(p)), whistled = inp => inp.note === "old" ? inp.row : rewrite(inp.row);
  const rowDone = (s, inp) => { const n = whistled(inp).length; return `${Math.max(0, Math.min(n, s.end ? n : s.i + 1))} of ${n}`; };   // how much of the row has been whistled
  const home = inp => same(stop(whistled(inp), DOGS[inp.dog].set), GATE);

  PLAY({
    id: "hw.isa",
    name: { e: "One row of whistles. Which dogs can follow it?", c: "The same program on another chip. Is the result still right?" },
    aim: { e: "See why a program runs on one chip, and has to be rewritten for another.", c: "See why a program runs on every chip with the same instruction set, and on no other." },
    link: { e: "The whistles are the program, the dogs are processors. A dog's list is its instruction set: it says what each signal does. Same list, same program, however the dog is built.", c: "The instruction set is a contract: it says what each opcode does. A chip may be built in any way, as long as it keeps the contract. Another set needs another program." },
    story: { e: "Every evening, the same row of whistles sends old Bruno to the gate. Today his paw hurts, and another dog does his round.", c: "Machine code is a row of numbers. What each number does is fixed in the instruction set of the chip that runs it." },
    task: { e: "Work out where each signal leads the dog that does the round today.", c: "Work out what each opcode does on this chip, and where the program ends." },
    press: { e: "Press a dog to send it, a number to change that signal, or Mia to have the row rewritten for Luna.", c: "Press a chip to use it, an opcode to change it, or the gear to translate the program for B1." },
    watch: { e: "Look at the two lists on the right. Does the same signal mean the same to every dog?", c: "Look at the two tables on the right. Does the same opcode do the same on every chip?" },
    got: { e: "A signal has no meaning of its own. A dog with the same list can be big or small, slow or quick: the same row works. For a dog with another list, somebody has to rewrite it. So it is with programs and chips.", c: "The instruction set says what the numbers mean. Every chip that has the same one runs the old program, however it is built inside. For a chip with another one, the program must be translated or compiled again." },
    quiz: { q: { e: "Mia has rewritten the row for Luna. Next week, old Bruno is well again. Which row should you whistle for him?", c: "A file holds the machine code of a program for ARM64. What would the same bytes do on an x86-64 chip?" },
      opts: [{ e: "The new one: it works for every dog now", c: "The same, only slower" }, { e: "The old one: it's written for his list", c: "Something else, or nothing that makes sense" }, { e: "Either one: both lead to the gate", c: "The same, if the chip is new enough" }], a: 1,
      why: { e: "To Bruno, the new signals mean other moves. A rewritten row isn't a better one: it fits only dogs that have learnt Luna's list.", c: "To the chip, the bytes are only numbers, and it would read them by its own rules. That's why an operating system doesn't start such a file: it refuses, or it hands the file to a translator." } },
    start: { row: START, dog: "pip", note: "old" },
    turn: { inp: { row: START, dog: "luna", note: "old" }, e: "The same row, but now Luna does the round. She has learnt another list. Where does she end up?", c: "The same program, but now on B1, which has another instruction set. What is the result?" },
    inputs: [
      { k: "dog", n: { e: "Today's dog", c: "chip" }, t: "pick", opts: Object.keys(DOGS).map(k => [k, { e: DOGS[k].e, c: DOGS[k].c }]) },
      { k: "note", n: { e: "The row", c: "program is" }, t: "pick", opts: [["old", { e: "as always", c: "as it was" }], ["new", { e: "rewritten for Luna", c: "translated for B1" }]] },
      { k: "row", n: { e: "Whistles", c: "program" }, t: "list" },
    ],
    check: ({ row }) => row.length < 1 || row.length > 8 || row.some(n => !Number.isInteger(n) || n < 1 || n > 4) ? "Write 1 to 8 numbers with commas between them. Each one must be 1, 2, 3 or 4." : "",
    tries: [
      { n: { e: "Bruno is well again", c: "Run it on A1" }, inp: { row: START, dog: "bruno", note: "old" } },
      { n: { e: "Mia rewrites the row for Luna", c: "Translate it for B1" }, inp: { row: START, dog: "luna", note: "new" } },
      { n: { e: "Pip gets Luna's new row", c: "The translated program on A2" }, inp: { row: START, dog: "pip", note: "new" } },
    ],
    random(r) {
      // a row that leads Bruno to the gate, on a way that never crosses itself
      let row = START; const k = r(), n = r();
      for (let t = 0; t < 200; t++) {
        const f = Math.floor(r() * 3), d = Math.floor(r() * 2), R = [...Array(4 - f).fill(1), ...Array(2 - f + d).fill(2), ...Array(d).fill(3), ...Array(f).fill(4)];
        for (let i = R.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [R[i], R[j]] = [R[j], R[i]]; }
        const P = [HOME, ...walk(R, "A").flat()].map(String); if (new Set(P).size === P.length && last(P) === String(GATE)) { row = R; break; }
      }
      return { row, dog: k < .55 ? "luna" : k < .85 ? "pip" : "bruno", note: n < .6 ? "old" : "new" };
    },
    hint: { e: "Luna's list is on the right. Read it the other way round: which signal makes her go <b>down</b>? And at the fence, she stays where she is.", c: "The table of B1 is on the right. Read it the other way round: which opcode gives <b>y - 1</b>? And x never goes above 5: one more <b>x + 1</b> changes nothing." },
    code: R`ISA_A = {1: [("x", 1)], 2: [("y", 1)],
         3: [("y", -1)], 4: [("x", 1), ("y", 1)]}
ISA_B = {1: [("y", 1)], 2: [("x", -1)],
         3: [("x", 1)], 4: [("y", -1)]}
TOP = {"x": 5, "y": 4}  # highest values

def run(program, isa, ticks_per_step):
    reg, ticks = {"x": 1, "y": 1}, 0
    for opcode in program:
        for name, change in isa[opcode]:
            value = max(0, reg[name] + change)
            reg[name] = min(value, TOP[name])
            ticks += ticks_per_step
    return reg, ticks

def translate(program, source, target):
    opcode_for = {s[0]: n for n, s in target.items()}
    result = []
    for opcode in program:
        for step in source[opcode]:
            result.append(opcode_for[step])
    return result`,
    run(inp, add) {
      const D = DOGS[inp.dog], N = D.e, C = D.c, me = D.set, old = inp.note === "old", luna = inp.dog === "luna", row = whistled(inp), A = walk(inp.row, "A"), way = walk(row, me), endA = last(last(A)), usual = same(endA, GATE), used = { n: {} };
      const s = { pos: HOME, path: [], i: -1, src: -1, made: [], t: 0, ghost: HOME, look: null }, op = m => [...m].map(q => co(OP[q])).join(" and "), nr = n => co(n);
      const he = luna ? "she" : "he";
      // who does the round today, and with which row
      if (!old) add([17, 18], s, `Luna has learnt another list. But Mia has worked on both farms, so she knows both lists. Now she rewrites the row for Luna, one signal after the other.${luna ? "" : inp.dog === "pip" ? " But today, Pip does the round." : " But today, Bruno feels better and does the round himself."}`,
        `B1 has another instruction set. So <code>translate</code> goes through the program: what does each opcode do on A1, and which one does the same on B1?${luna ? "" : ` But then ${C} runs the result.`}`);
      else {
        const e0 = usual ? "Every evening you whistle this row, and Bruno walks along the grey line to the gate." : "This row is a new one. The grey line shows where Bruno would walk with it, and that's not to the gate.", c0 = usual ? "On chip A1, this program ends with <b>x = 5</b> and <b>y = 3</b>, and that's right." : "This program is a new one. The grey line shows what A1 would do with it, and that's not the right result.";
        add([8], s, { luna: `${e0} Today, Luna from the next farm does the round. She's a good dog, and she knows whistles very well.`, pip: `${e0} Today, young Pip does the round. He's small and quick, and he has learnt the same list as Bruno.`, bruno: usual ? "This is how it goes every evening: you whistle the row, and Bruno walks along the grey line to the gate. He's old and slow, but he knows his list by heart." : "This row is a new one, and with Bruno's list it doesn't lead to the gate. Let's see where it leads." }[inp.dog],
          { luna: `${c0} Now the same numbers go to B1. It's a good chip, but it has another instruction set.`, pip: `${c0} Now the same numbers go to A2. Inside, it's built in another way and is faster, but it has the same instruction set.`, bruno: `Chip A1 runs this program. Each number is an <b>opcode</b>, and <code>ISA_A</code> says what it does to the registers ${co("x")} and ${co("y")}.` }[inp.dog]);
      }
      // Mia looks up the meaning of every signal and finds Luna's signal for it
      if (!old) {
        let askedTwo = false;
        inp.row.forEach((n, k) => {
          const a = SET.A[n], to = [...a].map(m => SET.B.indexOf(m)), again = used.n[n]; s.src = k; s.made = s.made.concat(to); s.look = { a: n, b: to };
          const e = a.length > 1 ? again ? `${TIMES[n]}: two moves for Bruno again, so two signals for Luna, ${to[0]} and ${to[1]}.` : `For Bruno, ${low(TIMES[n])} is one signal with two moves: ${WAY[a]}. Luna has nothing like that. So Mia writes two signals: ${to[0]}, then ${to[1]}.`
            : again ? `${TIMES[n]}: ${WAY[a]} for Bruno again, so another ${to[0]} for Luna.` : used.first ? `For Bruno, ${low(TIMES[n])} means ${WAY[a]}. In Luna's list, that's ${to[0]}.` : `For Bruno, ${low(TIMES[n])} means ${WAY[a]}. What makes Luna go ${WAY[a]}? In her list, it's ${low(TIMES[to[0]])}. So Mia writes ${to[0]}: she keeps the meaning, not the number.`;
          const c = a.length > 1 ? again ? `Another ${nr(n)}: two steps, so two opcodes again, ${nr(to[0])} and ${nr(to[1])}.` : `On A1, ${nr(n)} is one instruction with two steps: ${op(a)}. B1 has nothing like that. So the result gets two opcodes: ${nr(to[0])}, then ${nr(to[1])}.`
            : again ? `Another ${nr(n)} becomes another ${nr(to[0])}, because both mean ${op(a)}.` : used.first ? `Opcode ${nr(n)} means ${op(a)} on A1. On B1, that's ${nr(to[0])}.` : `Opcode ${nr(n)} means ${op(a)} on A1. Which one does that on B1? ${co("opcode_for")} says ${nr(to[0])}. The meaning stays, the number doesn't.`;
          const ask = a.length > 1 && !askedTwo ? { q: { e: `For Bruno, ${low(TIMES[n])} means ${WAY[a]}, in one signal. Luna has no signal for both. What can Mia write?`, c: `On A1, ${n} means ${OP[a]}. B1 has no opcode for both. What can <code>translate</code> write?` }, opts: [{ e: "Only the one for right: that's near enough", c: `Only ${to[0]}, that's near enough` }, { e: "Two signals, one after the other", c: "Two opcodes, one after the other" }, { e: "Nothing: this row can't be rewritten", c: "Nothing: this program can't be translated" }], a: 1,
            why: { e: "First right, then up: after both, Luna stands on the same square as Bruno. Her row only gets longer.", c: `After ${to[0]} and ${to[1]}, both registers have the same values as on A1. The program only gets longer.` } } : null;
          if (a.length > 1) askedTwo = true; used.n[n] = used.first = 1; add(a.length > 1 ? [19, 20, 21, 20, 21] : [19, 20, 21], s, e, c, ask);
        });
        used.n = {}; s.src = -1; s.look = null;
      }
      // the round: the dog does with every signal what it has learnt
      const from = inp.row.flatMap((n, k) => [...SET.A[n]].map((m, j, L) => [k, j, L.length])), pool = luna ? [["A list is a promise: the same signal is always the same move.", "The instruction set is a promise: the same opcode always does the same."], ["She doesn't know where she should end up. She only knows what each signal means.", "B1 can't know what the program is meant to do. It only knows what each number means."]]
        : [["You don't have to know how he does it. You only whistle.", `A program doesn't notice how ${C} does it inside. It only sees the registers.`], ["A list is a promise: the same signal is always the same move.", "The instruction set is a promise: the same opcode always does the same."]];
      let pick = 0; const more = () => pool[pick] ? pool[pick++] : ["", ""];
      row.forEach((n, k) => {
        const mv = SET[me][n], ot = SET[luna ? "A" : "B"][n], before = s.pos, was = [before, ...way[k]], stuck = way[k].some((p, j) => same(p, was[j])), again = used.n[n], T = TIMES[n];
        s.i = k; way[k].forEach((p, j) => { if (!same(p, was[j])) s.path.push([was[j], p]); }); s.pos = last(way[k]); s.t += D.t * mv.length; s.look = me === "A" ? { a: n } : { b: [n] };
        if (old) s.ghost = last(A[k]);
        const far = Math.abs(s.ghost[0] - s.pos[0]) + Math.abs(s.ghost[1] - s.pos[1]), at = `${co(`x = ${s.pos[0]}`)}, ${co(`y = ${s.pos[1]}`)}`; let e, c, ask = null;
        if (old && luna) {
          if (!k) {
            e = `${T}: for Bruno, that's ${WAY[ot]}. But Luna has learnt another list, and there it means ${WAY[mv]}. A signal has no meaning of its own.`; c = `Opcode ${nr(n)} is ${op(ot)} on A1. But B1 looks it up in its own table, and there it's ${op(mv)}. The number alone means nothing.`;
            ask = { q: { e: `You whistle ${low(T)}. For Bruno, that means ${WAY[ot]}. What does Luna do?`, c: `The first number is ${n}. On A1, it means ${OP[ot]}. What does B1 do?` }, opts: [{ e: `She goes ${WAY[ot]}, like Bruno`, c: `${OP[ot]}, because it's the same number` }, { e: `She goes ${WAY[mv]}`, c: OP[mv] }, { e: "Nothing: it isn't her row", c: "It stops, because the program isn't for B1" }], a: 1,
              why: { e: `She can't know that you mean ${WAY[ot]}. She has learnt that ${low(T)} means ${WAY[mv]}, so that's what she does.`, c: `Nothing in the number says which chip it was made for. In the instruction set of B1, ${n} is ${OP[mv]}, so that's what happens.` } };
          } else if (!again) {
            e = ot.length > 1 ? `${T}: for Bruno, that's two moves in one signal, ${WAY[ot]}. For Luna, it's only one: ${WAY[mv]}.` : `${T}: Luna goes ${WAY[mv]}, but Bruno would go ${WAY[ot]}.${far > 1 ? ` By now, he would be ${far} squares away from her.` : ""}`;
            c = ot.length > 1 ? `On A1, ${nr(n)} is one instruction with two steps, ${op(ot)}. On B1, it's only ${op(mv)}.` : `Opcode ${nr(n)} is ${op(mv)} on B1, but ${op(ot)} on A1. Now B1 has <b>x = ${s.pos[0]}, y = ${s.pos[1]}</b>, and A1 would have <b>x = ${s.ghost[0]}, y = ${s.ghost[1]}</b>.`;
          } else { const M = more(); e = `${T}: Luna goes ${WAY[mv]} again. ${M[0]}`; c = `Another ${nr(n)}, so ${op(mv)} again. ${M[1]}`; }
        } else if (old) {
          const Tb = way.slice(0, k + 1).flat().length * DOGS.bruno.t;
          if (!k) {
            e = inp.dog === "pip" ? `${T}: Bruno and Pip have learnt the same list, and there it means ${WAY[mv]}. How long Pip's legs are doesn't matter for that.` : `${T}: Bruno has learnt that this means ${WAY[mv]}. He doesn't know what the round is for, only what each signal means.`;
            c = inp.dog === "pip" ? `Opcode ${nr(n)} is ${op(mv)} in ${co("ISA_A")}, and A2 has that instruction set, too. How it works that out inside is its own business.` : `Opcode ${nr(n)} is ${op(mv)} in ${co("ISA_A")}. A1 doesn't know what the program is for, only what each number does.`;
            if (inp.dog === "pip") ask = { q: { e: "Pip is half as big as Bruno and three times as fast. How many signals do you have to change for him?", c: "A2 is built in a completely different way from A1 and is three times as fast. How many numbers do you have to change?" }, opts: [{ e: "All of them", c: "All of them" }, { e: "A few, because he's so fast", c: "A few, because it's so fast" }, { e: "None", c: "None" }], a: 2,
              why: { e: "The row says what to do, not how. Pip has learnt the same list, so every signal means the same to him.", c: "The program says what to do, not how. A2 has the same instruction set, so every number means the same there." } };
          } else if (mv.length > 1 && !again) { e = `${T}: that's one signal, but two moves, first to the right and then up. It's in the list, so ${N} can do it.`; c = `Opcode ${nr(n)} is one instruction with two steps: first ${op("R")}, then ${op("U")}. It's in the table, so ${C} can do it.`; }
          else if (!again) { e = `${T}: ${N} goes ${WAY[mv]}.${inp.dog === "pip" ? ` That's ${sec(s.t)} so far. Bruno would have needed ${Tb}.` : ""}`; c = `Opcode ${nr(n)} is ${op(mv)}, so now ${at}.${inp.dog === "pip" ? ` That took ${tick(s.t)} so far. A1 would have needed ${Tb}.` : ""}`; }
          else { const M = more(); e = `${T}: ${N} goes ${WAY[mv]} again. ${M[0]}`; c = `Another ${nr(n)}, so ${op(mv)} again. ${M[1]}`; }
        } else if (luna) {
          const [o, j, two] = from[k];
          e = `${k ? "" : "Now you whistle the new row. "}${T}: Luna goes ${WAY[mv]}${two > 1 ? j ? ", and that's the second half. Now she's where Bruno would be after his one signal." : `. That's the first half of Bruno's signal with two moves.` : k ? again ? " again." : used.new ? "." : ". The numbers are new, but the moves are the same as Bruno's." : ", just as Bruno does with his first signal."}`;
          c = `${k ? "" : "Now B1 runs the new program. "}Opcode ${nr(n)} is ${op(mv)}${two > 1 ? j ? `, the second half. Now the registers are as they would be on A1 after its ${nr(inp.row[o])}.` : `. That's the first half of what ${nr(inp.row[o])} does on A1.` : k ? again ? " again." : used.new ? "." : ". The numbers are new, but the steps are the same as on A1." : `, just like the first number, ${nr(inp.row[0])}, on A1.`}`;
          if (k && two === 1 && !again) used.new = 1;
        } else {
          e = k ? again ? `${T}: ${N} goes ${WAY[mv]} again.` : `${T}: ${N} goes ${WAY[mv]}. For Luna, it would be ${WAY[ot]}.` : `Now you whistle the new row, but for ${N}. To him, ${low(T)} means ${WAY[mv]}. Mia meant ${WAY[ot]} here.`;
          c = k ? again ? `Another ${nr(n)}, so ${op(mv)} again.` : `Opcode ${nr(n)} is ${op(mv)} on ${C}. On B1, it would be ${op(ot)}.` : `Now ${C} gets the new program. There, opcode ${nr(n)} is ${op(mv)}. It was meant as ${op(ot)}.`;
          if (!k) ask = { q: { e: `The new row leads Luna to the gate. Today, ${N} does the round. Does the new row help him?`, c: `The new program is right for B1. Now ${C} runs it. Does it get the right result?` }, opts: [{ e: "Yes, it's a better row than the old one", c: "Yes, it's the newer program" }, { e: "No, it's written for Luna's list", c: "No, it's written for the instruction set of B1" }], a: 1, why: { e: `${N} would need the old row: that one is written for his list. Mia's row is right only for a dog that has learnt what Luna has learnt.`, c: `${C} needs the old program: that one is made for its instruction set. A translated program is right only where its new numbers mean the right thing.` } };
          if (!usual) ask = null;
        }
        if (stuck) { e = `${T}: ${mv.length > 1 ? "right and up" : WAY[mv]}. But there's the fence, so ${N} ${mv.length > 1 && !same(before, s.pos) ? "can only do one of the two moves" : `stays where ${he} is`}.`; c = `Opcode ${nr(n)} is ${op(mv)}. But ${mv.length > 1 ? "a register can't go above its highest number" : `${co(/[RL]/.test(mv) ? "x" : "y")} can only be 0 to ${/[RL]/.test(mv) ? W : H}`} here, so ${same(before, s.pos) ? "nothing changes" : "only one of them changes"}: ${at}.`; }
        if (wet(s.pos) && !wet(before)) e = e.trim() + " Splash! That's the pond.";
        used.n[n] = 1; const body = mv.split("").flatMap(() => [10, 11, 12, 13]); add([...(k || old ? [] : [22, 8]), 9, ...body], s, e.trim(), c.trim(), ask);
      });
      // the end: at the gate or not, and why
      const hit = same(s.pos, GATE), moves = way.flat().length, tb = A.flat().length * DOGS.bruno.t, spot = wet(s.pos) ? `sits in the pond` : "isn't at the gate", xy = `<b>x = ${s.pos[0]}</b>, <b>y = ${s.pos[1]}</b>`; let e, c, ask = null;
      s.look = null; s.i = row.length; s.end = true;
      if (old && luna) {
        e = hit ? `Luna is at the gate after ${sec(s.t)}! ${usual ? "And the same row would lead Bruno there, too." : "This row fits her list. For Bruno, it would be the wrong one now."}` : `The row is over, and Luna ${spot}. She has made no mistake: she did exactly what each signal means to her.`;
        c = hit ? `B1 ends with ${xy}, and that's right! ${usual ? "And A1 would get the same with this program." : "These numbers fit its instruction set. On A1, they would be wrong now."}` : `B1 ends with ${xy}. It has made no mistake: it did exactly what each number means there.`;
        if (!hit) ask = { q: { e: `Luna ${spot}, although she has made no mistake. Which dogs could do the round with exactly this row?`, c: "B1 has made no mistake, but the result is wrong. Which chips could run exactly this program and get it right?" }, opts: [{ e: "Only Bruno: the row was made for him", c: "Only A1: the program was made for it" }, { e: "Every dog that has learnt Bruno's list", c: "Every chip with the instruction set of A1" }, { e: "Every dog that is as quick as Bruno", c: "Every chip that is as fast as A1" }], a: 1,
          why: { e: "The list decides what each signal means. A dog with the same list walks the same way, big or small, slow or quick. Look at the left list: a second dog has learnt it.", c: "The instruction set decides what each number means. A chip with the same one gets the same result, however it is built. Look at the left table: a second chip has it." } };
        if (ask && !usual) ask = null;
      } else if (old && inp.dog === "pip") {
        e = hit ? `Pip is at the gate after ${sec(s.t)}, and Bruno needs ${tb}. Not a single signal had to change for him: both have learnt the same list, only their legs are different.` : `Pip ends up exactly where Bruno would. With the same list, the same row always leads to the same square, only the time is different.`;
        c = hit ? `A2 ends with ${xy} after ${tick(s.t)}. A1 needs ${tb}. Not a single number had to change: both have the same instruction set, only the inside is different.` : `A2 gets the same result as A1: ${xy}. With the same instruction set, only the time is different.`;
      } else if (old) {
        e = hit ? `Bruno is at the gate after ${sec(s.t)}, as every evening. This row and his list belong together.` : `Bruno ${spot}, after ${sec(s.t)}. He did what each signal means to him, so the row must be wrong.`;
        c = hit ? `A1 ends with ${xy} after ${tick(s.t)}. This program and its instruction set belong together.` : `A1 ends with ${xy} after ${tick(s.t)}. It did what each number means, so the program must be wrong.`;
      } else if (luna) {
        const longer = row.length > inp.row.length;
        e = hit ? `Luna is at the gate after ${sec(s.t)}, along Bruno's line. ${longer ? `Her row has ${row.length} signals and his has ${inp.row.length}, but` : "All numbers have changed, but"} the moves are the same.` : `Luna ends up exactly where Bruno would, and that ${wet(s.pos) ? "is the pond" : "isn't the gate"}. Mia keeps the meaning of every signal, also of the wrong ones.`;
        c = hit ? `B1 ends with ${xy} after ${tick(s.t)}, and that's right. ${longer ? `The new program has ${row.length} opcodes and the old one has ${inp.row.length}, but` : "All numbers have changed, but"} the steps are the same.` : `B1 gets the same result as A1: ${xy}. A translation keeps what the program does, also its mistakes.`;
        if (longer) ask = { q: { e: `Luna needs 2 seconds for a square, Bruno 3. Her row has ${row.length} signals, his has ${inp.row.length}. Who is at the end of the way first?`, c: `B1 needs 2 ticks for a step, A1 needs 3. The new program has ${row.length} opcodes, the old one ${inp.row.length}. Which run is over first?` }, opts: [{ e: "Bruno: he has fewer signals", c: "The old one on A1: it has fewer opcodes" }, { e: "Luna: she's quicker at every square", c: "The new one on B1: each step takes less time" }, { e: "Both at the same time", c: "Both at the same time" }], a: 1,
          why: { e: `Both make ${moves} moves, so Luna needs ${sec(2 * moves)} and Bruno ${3 * moves}. The number of signals alone doesn't say how long it takes.`, c: `Both do ${moves} steps, so B1 needs ${tick(2 * moves)} and A1 ${3 * moves}. The number of instructions alone doesn't say how long a program takes.` } };
      } else {
        e = hit ? `${N} is at the gate, but that's luck: this row is written for Luna's list.` : `${N} ${spot}. The new row is right for Luna's list, and only for that. ${usual ? "The old one would have led him to the gate. " : ""}`;
        c = hit ? `${C} gets the right result, but that's luck: this program is made for the instruction set of B1.` : `${C} ends with ${xy}. The new program is right for the instruction set of B1, and only for that.`;
      }
      add([14], s, e, c, ask);
      return [row, s.pos[0], s.pos[1], s.t];
    },
    draw(s, { inp, code: K }) {
      const Sh = [], C = 30, FX = 14, FY = 82, D = DOGS[inp.dog], old = inp.note === "old", X = x => FX + C * x + C / 2, Y = y => FY + C * (H - y) + C / 2, soft = "var(--acsoft);fill-opacity:1";
      const word = (k, x, y, v, o) => Sh.push({ s: "text", k, x, y, v, ...o }), small = (k, x, y, v, o) => Sh.push({ s: "line", k, a: [x, y + 11], b: [x, y + 11], v, ...o }), box = (k, x, y, w, h, o) => Sh.push({ s: "poly", k, pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], ...o });
      // the row that you whistle, and below it the one that Mia writes
      word("lab", 38, 14, old ? K ? "program" : "You whistle" : K ? "old program" : "Old row");
      inp.row.forEach((n, i) => { const x = 80 + i * 33.4; box("b" + i, x, -1, 30, 30, { tap: "n" + i, cls: old ? s.i === i ? "on" : i < s.i ? "seen" : "" : s.src === i ? "on" : "dim", lbl: K ? `Opcode ${n}. Press to change it` : `Signal ${i + 1}: ${low(TIMES[n])}. Press to change it` }); word("v" + i, x + 15, 14, n); });
      Sh.push({ s: "pic", k: "mia", pic: K ? "gear" : "woman", x: 17, y: 56, r: 24, tap: "mia", cls: old ? "" : "on", lbl: K ? "translate. Press to switch it on or off" : "Mia. Press to have the row rewritten, or to get the old one back" });
      if (old) word("mt", 190, 56, K ? "translate() is off" : "Mia can rewrite the row for Luna");
      else rewrite(inp.row).forEach((n, i) => { const x = 40 + i * 19.2, known = i < s.made.length, fresh = s.src >= 0 && i >= s.made.length - s.look.b.length; box("m" + i, x, 44, 18, 24, { cls: !known ? "dim" : s.i === i || fresh && known ? "on" : i < s.i ? "seen" : "" }); word("w" + i, x + 9, 56, known ? n : "?", { cls: known ? "" : "dim" }); });
      // the field
      box("field", FX, FY, C * (W + 1), C * (H + 1), {});
      if (!K) { Sh.push({ s: "poly", k: "pond", fill: soft, line: "var(--acline)", pts: [[2, 2], [44, 2], [56, 6], [60, 16], [56, 26], [44, 31], [34, 36], [32, 48], [26, 59], [14, 63], [2, 62]].map(([x, y]) => [FX + x, FY + y]) }); word("pw", FX + 28, FY + 14, "pond"); }
      for (let i = 1; i <= W; i++) Sh.push({ s: "line", k: "gx" + i, a: [FX + i * C, FY], b: [FX + i * C, FY + C * (H + 1)], cls: "dim" });
      for (let i = 1; i <= H; i++) Sh.push({ s: "line", k: "gy" + i, a: [FX, FY + i * C], b: [FX + C * (W + 1), FY + i * C], cls: "dim" });
      if (K) { for (let i = 0; i <= W; i++) small("lx" + i, X(i), FY + C * (H + 1) + 6, i); for (let i = 0; i <= H; i++) small("ly" + i, 6, Y(i), i); }
      box("goal", FX + C * GATE[0] + 2, FY + C * (H - GATE[1]) + 2, C - 4, C - 4, { cls: "ok" });
      if (!K) Sh.push({ s: "pic", k: "gate", pic: "gate", x: 205, y: Y(GATE[1]), r: 22 });
      let p = HOME; walk(inp.row, "A").flat().forEach((q, i) => { if (!same(p, q)) Sh.push({ s: "line", k: "g" + i, a: [X(p[0]), Y(p[1])], b: [X(q[0]), Y(q[1])], line: "var(--mute)" }); p = q; });
      s.path.forEach(([a, b], i) => Sh.push({ s: "line", k: "p" + i, a: [X(a[0]), Y(a[1])], b: [X(b[0]), Y(b[1])], cls: "on" }));
      if (!same(s.pos, HOME)) Sh.push({ s: "dot", k: "home", x: X(HOME[0]), y: Y(HOME[1]), r: 3, line: "var(--mute)" });
      if (old && inp.dog !== "bruno" && !same(s.ghost, s.pos)) Sh.push({ s: "dot", k: "ghost", x: X(s.ghost[0]), y: Y(s.ghost[1]), r: 5, line: "var(--mute)" }), small("gn", Math.min(X(s.ghost[0]), X(W) - 6), Y(s.ghost[1]) + (s.ghost[1] ? 19 : -15), K ? "A1" : "Bruno");
      if (K) Sh.push({ s: "dot", k: "me", x: X(s.pos[0]), y: Y(s.pos[1]), r: 7, cls: "on" });
      else { Sh.push({ s: "circle", k: "ring", x: X(s.pos[0]), y: Y(s.pos[1]), r: 13, cls: "on", fill: "var(--card);fill-opacity:1" }); Sh.push({ s: "pic", k: "me", pic: "dog", x: X(s.pos[0]), y: Y(s.pos[1]), r: inp.dog === "pip" ? 15 : 20 }); }
      // the dogs, and under them the list that they have learnt
      const AT = { bruno: 254, pip: 288, luna: 326 }, ink = "var(--ink)";
      for (const k in DOGS) { const d = DOGS[k]; Sh.push({ s: "pic", k: "d" + k, pic: K ? "chip" : "dog", x: AT[k], y: FY + 15, r: K ? 22 : d.r, tap: "dog:" + k, cls: inp.dog === k ? "on" : "", lbl: K ? `Chip ${d.c}, ${tick(d.t)} for a step. Press to use it` : `${d.e}, ${sec(d.t)} for a square. Press to send this dog` }); word("n" + k, AT[k], FY + 43, K ? d.c : d.e); }
      const mine = D.set, top = FY + 54, h = 24;
      box("colA", 240, top, 62, 4 * h, { cls: mine === "A" ? "" : "dim" }); box("colB", 306, top, 40, 4 * h, { cls: mine === "B" ? "" : "dim" });
      for (let n = 1; n <= 4; n++) {
        const y = top + h * (n - .5), L = s.look || {}; word("num" + n, 231, y, n);
        if (L.a === n) box("hitA", 241.5, y - 11, 59, 22, { cls: "on" }); (L.b || []).forEach((v, i) => { if (v === n) box("hitB" + i, 307.5, y - 11, 37, 22, { cls: "on" }); });
        [["A", 271], ["B", 326]].forEach(([g, x]) => {
          const m = SET[g][n]; if (K) { word("o" + g + n, x, y, [...m].map(q => OP[q].replace(/ /g, "")).join(" ")); return; }
          const UP = [[-1, 9], [-1, 0], [-5, 0], [0, -9], [5, 0], [1, 0], [1, 9]], pts = m === "RU" ? [[-11, 9], [-11, 7], [5, 7], [5, 0], [1, 0], [6, -9], [11, 0], [7, 0], [7, 9]] : UP.map(([a, b]) => m === "U" ? [a, b] : m === "D" ? [a, -b] : m === "R" ? [-b, a] : [b, a]);
          Sh.push({ s: "poly", k: "a" + g + n, pts: pts.map(([a, b]) => [x + a, y + b]), fill: ink + ";fill-opacity:1", line: ink + ";stroke-width:.6" });
        });
      }
      return [
        { t: "scene", k: "farm", h: 264, mw: 480, down: true, x: [0, 346], y: [0, 250], can: K ? "Press a chip, an opcode or the gear" : "Press a dog, a signal or Mia", cap: K ? `Grey line: what A1 does with ${old ? "this" : "the old"} program. On the right: what each opcode means` : `Grey line: Bruno's way with ${old ? "this" : "the old"} row. On the right: what each dog has learnt`, alt: K ? "The program, the registers x and y as a point, and the instruction sets of three chips" : "The row of signals, the field with gate and pond, and the lists that the dogs have learnt", shapes: Sh },
        { t: "vars", k: "now", more: true, items: K ? [["reg", `x = ${s.pos[0]}, y = ${s.pos[1]}`], ["ticks", s.t], ["opcodes", rowDone(s, inp)]] : [["Today", D.e], ["Time", sec(s.t)], ["Signals", rowDone(s, inp)]] },
      ];
    },
    tap(k, s, inp) { if (k === "mia") inp.note = inp.note === "old" ? "new" : "old"; else if (k.startsWith("dog:")) inp.dog = k.slice(4); else { const i = +k.slice(1); inp.row = inp.row.map((n, j) => j === i ? n % 4 + 1 : n); } return { inp }; },
    goals: [
      { n: { e: "Change the row by hand until Luna ends up at the gate", c: "Change the program by hand until B1 gets the right result" }, hint: { e: "Look in Luna's list: which signal sends her to the right, and which one up?", c: "Look in the table of B1: which opcode adds to x, and which one to y?" }, how: { e: "It uses Luna's own list: three times means right, and once means up. The gate is 4 to the right and 2 up. The fifth 3 changes nothing, because the fence stops her.", c: "It uses the opcodes of B1: 3 is x + 1, and 1 is y + 1. The result needs 4 steps in x and 2 in y. The fifth 3 changes nothing, because x is at its highest number." }, ok: x => x.end && x.inp.dog === "luna" && x.inp.note === "old" && home(x.inp), by: { inp: { row: [3, 3, 3, 3, 3, 1, 1], dog: "luna", note: "old" } } },
      { n: { e: "Find a row that gets twice as long when Mia rewrites it", c: "Find a program that gets twice as long when it's translated" }, hint: { e: "One of Bruno's signals is two moves at once. What does Mia write for it?", c: "One opcode of A1 does two steps. What does translate write for it?" }, how: { e: "Each 4 is one signal with two moves for Bruno. Luna has no such signal, so Mia writes two for each of them, and 3 signals become 6.", c: "On A1, each 4 is one instruction with two steps. B1 has none like that, so each becomes two opcodes, and 3 become 6." }, ok: x => x.end && x.inp.note === "new" && rewrite(x.inp.row).length === 2 * x.inp.row.length, by: { inp: { row: [4, 4, 4], dog: "luna", note: "new" } } },
      { n: { e: "Without Mia: find one row that leads Luna and Bruno to the same square, but not back to the start", c: "Without translate: find one program that gives A1 and B1 the same x and y, but not x = 1, y = 1" }, hint: { e: "Count the moves of both dogs, not their order. Which signals give the same total?", c: "Count the steps on both chips, not their order. Which opcodes give the same total?" }, how: { e: "In total, both dogs go 3 to the right and 1 down, each by other signals. So they end on the same square. That's luck, and it works for this row only.", c: "In total, both chips add 3 to x and take 1 from y, each by other opcodes. So the results are the same. That's luck, and it works for this program only." }, ok: x => { const a = stop(x.inp.row, "A"); return x.end && x.inp.note === "old" && same(a, stop(x.inp.row, "B")) && !same(a, HOME); }, by: { inp: { row: [1, 3, 4, 3, 4, 3], dog: "luna", note: "old" } } },
    ],
    think: ["Ask two questions about a chip. Which instructions does it know? That decides <b>if</b> your program runs. How does it carry them out? That decides <b>how fast</b>.", "There are three ways to a chip with another instruction set: compile the source code again, translate the finished program, or imitate the old chip, one instruction after the other (emulation). Compiling again is usually best, if you have the source code.", "The number of instructions says little about the time. One rich instruction can cost as much as two plain ones, because the chip has to do the same work for it.", "A promise is worth a lot because others build on it. A chip maker can change everything inside, but not the meaning of an old instruction: millions of finished programs rely on it."],
    life: ["Thumbs up means \"good\" to many people. To divers it means: let's go up. Show it under water because you like a fish, and your partner swims to the top.", "On a German keyboard, Y and Z have changed places. Somebody who is used to an English one types \"yes\" without looking, and \"zes\" appears.", "A light switch works in the same way with an old bulb and with a new LED. You know the switch, not the lamp, so the lamp can change."],
    map: [["A row of signals", "<code>program</code>: machine code, a list of numbers"], ["One signal, for example three whistles", "An opcode"], ["The list that a dog has learnt", "The instruction set: <code>ISA_A</code> or <code>ISA_B</code>"], ["The dog", "The chip"], ["Its legs, long or short, slow or quick", "The microarchitecture: how the chip does it inside"], ["Where the dog stands", "The registers <code>x</code> and <code>y</code>"], ["One signal with two moves", "One instruction with two steps"], ["Mia, who rewrites the row", "<code>translate</code>: binary translation"]],
    limit: "Real instructions are longer numbers: they also say which registers to use, and an instruction set fixes much more than a list, for example how memory works. A program file says for which chips it was made, so normally the operating system doesn't even start it on others. A real translator also has to correct every jump, because the instructions get new places, and it has to cope with instructions of every kind. <code>translate</code> works only because each instruction of B1 has a single step. The two instruction sets, the seconds, the ticks and the fence are invented: a real register holds far larger numbers.",
    py: inp => `code = ${inp.note === "old" ? JSON.stringify(inp.row) : `translate(${JSON.stringify(inp.row)}, ISA_A, ISA_B)`}\nreg, ticks = run(code, ISA_${DOGS[inp.dog].set}, ${DOGS[inp.dog].t})\nRESULT = [code, reg["x"], reg["y"], ticks]`,
  });
})();
// ==== hw.pipeline ====
// A pipeline has to start work before it knows what is needed: a right guess costs nothing, a wrong one costs the whole length of the line, so the order of the same data decides how long a loop takes.
(() => {
  const co = t => `<code>${t}</code>`, FIRE = ["oil", "wood"], NEED = ["sand", "water"], TF = ["False", "True"], START = [1, 1, 1, 0, 0, 0, 0, 1], NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight"];
  const cap1 = t => t[0].toUpperCase() + t.slice(1), sec = n => n + (n === 1 ? " second" : " seconds"), tick = n => n + (n === 1 ? " tick" : " ticks"), sum = L => L.reduce((a, b) => a + b, 0), same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
  const up = (m, t, top) => t ? Math.min(top, m + 1) : Math.max(0, m - 1);   // what the memory becomes after one more fire
  const count = ({ fires, stages, bits }) => { const top = 2 ** bits - 1, mid = 2 ** (bits - 1); let m = mid, wrong = 0; for (const t of fires) { if ((m >= mid) !== !!t) wrong++; m = up(m, t, top); } return { wrong, ticks: stages - 1 + fires.length + stages * wrong }; };
  const moved = F => F.length === START.length && sum(F) === sum(START) && !same(F, START);   // the fires of the start in another order
  const changes = L => L.filter((v, i) => i && v !== L[i - 1]).length;

  PLAY({
    id: "hw.pipeline",
    name: ({ fires }) => ({ e: `Fires in the smoke: what does a wrong guess cost?`, c: "Branch prediction: what does a wrong guess cost?" }),
    aim: { e: "Find out why a right guess costs almost nothing, and a wrong one a lot.", c: "Find out why a loop is slow when its if can't be guessed." },
    link: { e: "The line of people is the pipeline: several buckets are on the way at once. Tariq's guess is what the processor does at an \"if\". If he's wrong, the whole line is emptied.", c: "Each round starts before the if of the last one is worked out, so the chip has to guess. A right guess costs 1 tick. A wrong one empties the whole pipeline." },
    story: { e: "Fire training in a narrow, smoky passage: people pass buckets along from the well. Burning wood needs water, oil needs sand.", c: "A pipeline starts the next round of a loop before the last <code>if</code> is worked out. So the chip has to guess its answer." },
    task: { e: "Work out how many seconds each fire takes, and when Tariq guesses wrong.", c: "Work out how many ticks each round takes, and when the guess is wrong." },
    press: { e: "Press a fire: it moves to the front of the row and is put out first.", c: "Press a round: it moves to the front of the list." },
    watch: { e: "Look at the strip at the bottom. In the low parts, no fire goes out. When do they come?", c: "Look at the strip at the bottom. In the low parts, no round is finished. When do they come?" },
    got: { e: "Nobody in the line got faster or slower. Only wrong guesses cost extra time: the whole line is emptied and filled again. The fewer surprises a row has, the better the past tells what comes next.", c: "A right guess costs nothing. After a wrong one, the right instructions have to go through all the stages first. The guess goes by the past, so the order counts: mixed data is slow, and the same data sorted is fast." },
    quiz: { q: { e: "The well is further away, so the line gets twice as long. What does one wrong guess cost now?", c: "A new chip has twice as many stages before the <code>if</code> is worked out. What does one wrong guess cost now?" },
      opts: [{ e: "As much time as before", c: "As many ticks as before" }, { e: "About twice as much time", c: "About twice as many ticks" }, { e: "Nothing, if everybody is quick", c: "Nothing: more stages make a chip faster" }], a: 1,
      why: { e: "The right bucket has to come all the way from the well. The longer the line, the longer nobody at the front can do anything.", c: "After a wrong guess, the right instructions have to go through all these stages. That's one reason why pipelines don't get longer and longer." } },
    start: { fires: START, stages: 4, bits: 1 },
    turn: { inp: { fires: [1, 1, 0, 1, 0, 0, 1, 0], stages: 4, bits: 1 }, e: "Again 4 wood fires and 4 oil fires, but mixed up. How often is Tariq wrong now?", c: "The same four True and four False, but mixed up. How many guesses are wrong now?" },
    inputs: [
      { k: "stages", n: { e: "People in the line", c: "stages" }, t: "range", min: 3, max: 6, step: 1 },
      { k: "bits", n: { e: "Tariq goes by", c: "bits" }, t: "pick", num: true, opts: [[1, { e: "the last fire", c: "1" }], [2, { e: "the last few fires", c: "2" }]] },
      { k: "fires", n: { e: "Wood 1, oil 0", c: "outcomes" }, t: "list" },
    ],
    check: ({ fires }) => fires.length < 4 || fires.length > 8 || fires.some(v => v !== 0 && v !== 1) ? "Write 4 to 8 numbers with commas between them, and only 1 or 0." : "",
    tries: [
      { n: { e: "Two and two in turn", c: "Two and two in turn" }, inp: { fires: [0, 0, 1, 1, 0, 0, 1, 1], stages: 4, bits: 1 } },
      { n: { e: "One oil fire among wood", c: "One False among True" }, inp: { fires: [1, 1, 1, 0, 1, 1, 1, 1], stages: 4, bits: 1 } },
      { n: { e: "A line of 6 people", c: "6 stages" }, inp: { fires: START, stages: 6, bits: 1 } },
    ],
    random(r) {
      // long runs, short runs or pure chance: the chance that the next fire is different
      const n = 6 + Math.floor(r() * 3), p = [.15, .5, .85][Math.floor(r() * 3)], L = [r() < .5 ? 1 : 0]; while (L.length < n) L.push(r() < p ? 1 - L[L.length - 1] : L[L.length - 1]); if (!changes(L)) L[Math.floor(n / 2)] = 1 - L[0];
      return { fires: L, stages: 3 + Math.floor(r() * 4), bits: r() < .65 ? 1 : 2 };
    },
    hint: { e: "Compare each fire with the one before it. Going by <b>the last fire</b>, Tariq is wrong wherever the two are different.", c: "Compare each outcome with the one before it. With <b>1 bit</b>, the guess is wrong wherever the two are different." },
    code: R`def run_loop(outcomes, stages, bits):
    highest = 2 ** bits - 1  # 2 bits: 3
    middle = 2 ** (bits - 1)
    memory = middle  # it expects True
    ticks, wrong = stages - 1, 0
    for taken in outcomes:
        guess = memory >= middle
        ticks += 1
        if guess != taken:
            wrong += 1
            ticks += stages  # refill it all
        if taken:
            memory = min(highest, memory + 1)
        else:
            memory = max(0, memory - 1)
    return ticks, wrong`,
    run(inp, add) {
      const F = inp.fires, n = F.length, k = inp.stages, top = 2 ** inp.bits - 1, mid = 2 ** (inp.bits - 1), one = inp.bits === 1, best = k + n - 1, end = count(inp);
      const s = { i: 0, phase: "start", line: Array(k).fill(null), out: 0, strip: [], ticks: 0, wrong: 0, memory: mid, guess: null }, used = {};
      // the line, second by second. Tariq goes on as if every bucket on its way were right
      let next = 0, spec = mid, ids = 0, call = null;
      const second = () => {
        s.line.pop(); let b = null;
        if (next < n) { const kind = call === null ? +(spec >= mid) : call; call = null; spec = up(spec, kind, top); b = { id: ids++, kind, f: next++ }; }
        s.line.unshift(b); s.ticks++;
      };
      const strip = (w, ok) => { const L = s.strip[s.strip.length - 1]; if (L && !ok && !L.ok) L.w += w; else s.strip.push({ w, ok }); }, back = () => s.line.slice(0, k - 1).filter(Boolean).length;
      const people = `${NUM[k]} people`, T = v => co(TF[v]);
      second();
      add([2, 3, 4], s, `Every second, each of the ${people} passes a bucket on. In the smoke, only Ida at the front can see what burns. So Tariq at the well has to guess, and he starts with ${NEED[1]}.`,
        `One box is one round of the loop. A new round starts at every tick, but its ${co("if")} is worked out only in the last of the ${k} stages. So ${co("memory")} has to say what to expect.`);
      let row = 0;   // right guesses one after the other
      F.forEach((t, i) => {
        const g = +(s.memory >= mid), first = i === 0, w = first ? k - 1 : 1; for (let j = 0; j < w; j++) second();
        s.i = i; s.guess = g; const b = back(), next1 = v => +(up(s.memory, v, top) >= mid), was = i ? F[i - 1] : null; let e, c, ask = null;
        const head = first ? [5, 6, 7, 8, 9] : [6, 7, 8, 9];
        if (first) { strip(k - 1, false); ask = { q: { e: `The first bucket has left the well. Should Tariq wait with the next one until Ida can see the second fire?`, c: `Round 1 is in the first stage. Should the chip wait with round 2 until the ${co("if")} of round 1 is worked out?` }, opts: [{ e: "Yes: a wrong bucket only wastes time", c: "Yes: a wrong start only wastes time" }, { e: "No: he fills it at once and guesses", c: "No: it starts at once and guesses" }], a: 1,
          why: { e: `If he waits, every fire takes ${sec(k)}, the whole way of a bucket. With a right guess it's only 1, and with a wrong one hardly more than with waiting.`, c: `If it waits, every round takes ${tick(k)}, all the stages. With a right guess it's only 1, and with a wrong one hardly more than with waiting.` } }; if (n < 2) ask = null; }
        if (g === t) {
          strip(1, true); s.phase = "ok"; s.out = i + 1; row++;
          const other = !one && was !== null && was !== t;
          e = first ? `After ${sec(k)}, the first bucket is at the front. It's ${NEED[t]}, and the fire is ${FIRE[t]}: right! Behind it, ${b === 1 ? "one more bucket is" : `${NUM[b]} more buckets are`} already on the way.`
            : other ? `${cap1(FIRE[t])} again, and Tariq was right to send ${NEED[t]}. One ${FIRE[1 - t]} fire in between wasn't enough to change his mind, because he goes by the last few.`
              : !used.right ? `${cap1(FIRE[t])} again, and ${NEED[t]} is already here. The bucket was on its way before anybody had seen this fire. So it takes only 1 second.`
                : row > 2 && !used.full ? `Right again. As long as there's no surprise, a fire goes out every second, although each bucket is on its way for ${k} of them.` : row > 1 ? `Right again. That's ${NUM[row]} right guesses in a row, and this fire took only 1 second, too.` : `Right: ${NEED[t]} for ${FIRE[t]}, and only 1 second for this fire.`;
          c = first ? `After ${tick(k)}, round 1 is in the last stage: ${co("taken")} is ${T(t)}, just as ${co("guess")} said. So the ${b === 1 ? "round" : `${NUM[b]} rounds`} behind it can stay.`
            : other ? `Round ${i + 1}: ${T(t)}, as guessed. The single ${T(1 - t)} before it moved ${co("memory")} only from ${t ? top : 0} to ${t ? top - 1 : 1}, so the guess stayed ${T(t)}.`
              : !used.right ? `Round ${i + 1}: ${T(t)}, as guessed. It was started before anybody knew this. So it takes only 1 tick.`
                : row > 2 && !used.full ? `Round ${i + 1}: ${T(t)}, as guessed. Without wrong guesses, a round is finished at every tick, although each one needs ${k} of them.` : `Round ${i + 1}: ${T(t)}, as guessed. Again only 1 tick.`;
          if (row > 2 && used.right && !other) used.full = 1; if (!first) used.right = 1; s.memory = up(s.memory, t, top); add([...head, 12, ...(t ? [13] : [15])], s, e, c, ask); return;
        }
        // a wrong guess: everything that is on its way goes, and the right one comes from the very beginning
        strip(1, false); s.phase = "bad"; s.wrong++; row = 0; const all = b + 1, lost = all === 1 ? "The bucket is" : all === 2 ? "Both buckets are" : `All ${NUM[all]} buckets are`, lostC = all === 1 ? "The round is" : all === 2 ? "Both rounds are" : `All ${NUM[all]} rounds are`;
        e = !used.wrong ? `This fire is ${FIRE[t]}, so Ida needs ${NEED[t]}. But she has ${NEED[g]}${b ? `, and every bucket behind her is ${NEED[g]}, too` : ""}. In the narrow passage nobody can overtake, so ${lost[0].toLowerCase() + lost.slice(1)} tipped out.` : `${cap1(FIRE[t])} this time! ${one ? `Tariq had gone by the last fire, and that was ${FIRE[g]}. So ${b ? `there's only ${NEED[g]} in the line` : `Ida has ${NEED[g]}`}.` : `Going by the last few fires, Tariq had sent ${NEED[g]}.`} ${lost} tipped out.`;
        c = !used.wrong ? `Round ${i + 1}: ${co("taken")} is ${T(t)}, but ${co("guess")} was ${T(g)}. So everything in the pipeline was started because of a wrong guess. ${lostC} thrown away.` : `Round ${i + 1}: ${T(t)}, but the guess was ${T(g)}, ${one ? "like the last round" : "going by the last few rounds"}. ${lostC} thrown away.`;
        if (!used.wrong && b) ask = first ? ask : { q: { e: `The next fire is ${FIRE[t]}, but Ida is holding ${NEED[g]}. What happens to the ${b === 1 ? "bucket" : `${NUM[b]} buckets`} behind her?`, c: `Round ${i + 1} is in the last stage: ${co("taken")} is ${T(t)}, but the guess was ${T(g)}. What happens to the ${b === 1 ? "round" : `${NUM[b]} rounds`} behind it?` },
          opts: [{ e: `They stay: the ${NEED[g]} will be needed later`, c: "They stay: they will be needed anyway" }, { e: "They have to be tipped out as well", c: "They have to be thrown away as well" }, { e: `They wait, and the ${NEED[t]} comes past them`, c: "They wait, and the right instructions overtake them" }], a: 1,
          why: { e: `The ${NEED[t]} has to be with Ida first, and in the narrow passage nobody can overtake. So the line has to be empty before it can start again.`, c: `They were all started because of the wrong guess. The chip doesn't look for parts that it could still use: it throws everything behind the ${co("if")} away and starts again.` } };
        add([...head, 10], s, e, c, ask);
        // the way back to the well and through the whole line
        s.line = Array(k).fill(null); next = i; call = t; spec = s.memory; for (let j = 0; j < k; j++) second();
        strip(k - 1, false); strip(1, true); s.phase = "ok"; s.out = i + 1; const nx = next1(t), last = i === n - 1; s.memory = up(s.memory, t, top);
        const goes = nx === t ? `Tariq goes on with ${NEED[t]}` : `Tariq goes on with ${NEED[nx]}: one surprise isn't enough to change his mind`, memC = last ? "" : ` Now ${co("memory")} is ${co(s.memory)}, so the next guess is ${nx === t ? "" : "still "}${T(nx)}.`;
        e = !used.wrong ? `Ida calls: "${cap1(NEED[t])}!" The new bucket goes through the hands of all ${people}, and meanwhile nothing happens at the fire: a wrong guess costs ${sec(k)}. Now it's out${last ? "." : nx === t ? `, and ${goes}${one ? ", because he goes by the last fire" : ""}.` : `. But ${goes}.`}` : `${sec(k)} later, the ${NEED[t]} is here and the fire is out.${last ? "" : nx === t ? ` Now ${goes}.` : ` But ${goes}.`}`;
        c = !used.wrong ? `The right instructions have to go through all ${k} stages, and meanwhile nothing is finished: a wrong guess costs ${tick(k)}.${memC}` : `${tick(k)} later, round ${i + 1} is finished.${memC}`;
        used.wrong = 1; add([11, 12, ...(t ? [13] : [15])], s, e, c);
      });
      const W = s.wrong, lost = k * W, sorted = changes(F) <= 1, mixed = W > 2 && !sorted; let ask = null;
      s.phase = "end"; s.line = Array(k).fill(null);
      if (mixed && F.includes(0) && F.includes(1)) ask = { q: { e: "Tomorrow you put out the same fires, but first all the wood and then all the oil. What changes?", c: "The same rounds again, but sorted: first every True, then every False. What changes?" }, opts: [{ e: "Nothing: the same fires need the same time", c: "Nothing: the same rounds need the same time" }, { e: "Fewer guesses are wrong", c: "Fewer guesses are wrong" }, { e: "Every bucket travels faster", c: "Every round goes through the stages faster" }], a: 1,
        why: { e: "Tariq goes by the past. In a sorted row, the next fire is nearly always like the last one. There's only one place where it changes.", c: `${co("memory")} goes by the past. In sorted data, the next answer is nearly always like the last one. There's only one place where it changes.` } };
      const again = moved(F), was = count({ ...inp, fires: START }), times = w => w === 1 ? "one guess was wrong" : `${NUM[w]} guesses were wrong`;
      const cmp = v => v < was.ticks ? `The first order took ${was.ticks}: there, ${times(was.wrong)}, and now it's ${NUM[W]}.` : v > was.ticks ? `That's slower than the first order with its ${was.ticks}: there, ${times(was.wrong)}, and now it's ${NUM[W]}.` : `That's as long as with the first order: again, ${times(W)}.`;
      add([16], s, `All ${NUM[n]} fires are out after <b>${sec(s.ticks)}</b>. ${again ? cmp(s.ticks) : W ? `With right guesses only, it would be ${best}. The other ${lost} are the price of ${W === 1 ? "one wrong guess" : `${NUM[W]} wrong guesses`}.` : `Not a single guess was wrong, so it can't be faster with this line.`}`,
        `The loop takes <b>${tick(s.ticks)}</b>. ${again ? cmp(s.ticks) : W ? `With right guesses only, it would be ${k} + ${n} - 1 = ${best}. The other ${W} * ${k} = ${lost} are the price of ${W === 1 ? "one wrong guess" : `${NUM[W]} wrong guesses`}.` : `That's ${k} + ${n} - 1: not a single guess was wrong.`}`, ask);
      return [s.ticks, s.wrong];
    },
    draw(s, { inp, code: K }) {
      const F = inp.fires, n = F.length, k = inp.stages, Sh = [], fin = s.phase === "end";
      const word = (key, x, y, v, o) => Sh.push({ s: "text", k: key, x, y, v, ...o }), box = (key, x, y, w, h, o) => Sh.push({ s: "poly", k: key, pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], ...o });
      // the row: what is out, what comes next
      F.forEach((t, i) => {
        const x = 24 + i * 42.5, cls = i < s.out ? "ok" : i === s.i && s.phase !== "start" ? "on" : "", o = { tap: "f" + i, cls, lbl: K ? `Round ${i + 1}: ${TF[t]}. Press to move it to the front` : `Fire ${i + 1}: ${FIRE[t]}. Press to put it out first` };
        if (K) { box("f" + i, x - 20, 2, 40, 32, o); word("fn" + i, x, 18, TF[t]); word("fl" + i, x, 47, i + 1, { cls: "dim" }); }
        else { Sh.push({ s: "pic", k: "f" + i, pic: t ? "fire" : "pan", x, y: 18, r: 24, ...o }); word("fl" + i, x, 47, FIRE[t]); }
      });
      // the line of people, from the well to the fire
      const X = j => 76 + j * (K ? 194 : 208) / (k - 1), cur = F[Math.min(s.i, n - 1)], bad = s.phase === "bad";
      if (K) { box("mem", 2, 84, 40, 36, {}); word("mv", 22, 102, s.memory); word("mn", 24, 134, "memory"); } else { Sh.push({ s: "pic", k: "well", pic: "well", x: 22, y: 100, r: 38 }); word("wn", 22, 134, "well"); Sh.push({ s: "pic", k: "sand", pic: "box", x: 22, y: 159, r: 26 }); word("sn", 22, 185, "sand"); }
      for (let j = 0; j < k; j++) {
        const b = s.line[j], x = X(j), name = j === 0 ? K ? "fetch" : "Tariq" : j === k - 1 ? K ? "execute" : "Ida" : K ? j + 1 : "";
        if (K) { box("st" + j, x - 19, 84, 38, 36, { cls: b ? bad ? "bad" : j === k - 1 ? "on" : "" : "dim" }); if (b) word("b" + b.id, x, 102, TF[b.kind]); word("pn" + j, x, 134, name); }
        else {
          Sh.push({ s: "pic", k: "p" + j, pic: j === 0 ? "man" : j === k - 1 ? "woman" : "person", x, y: 98, r: 32 }); if (name) word("pn" + j, x, 128, name);
          if (b) { Sh.push({ s: "pic", k: "b" + b.id, pic: "bucket", x, y: 157, r: 24, cls: bad ? "bad" : "" }); word("bw" + b.id, x, 185, NEED[b.kind]); }
        }
      }
      if (!fin) { if (K) { box("cur", 306, 84, 40, 36, { cls: s.phase === "start" ? "dim" : s.phase === "bad" ? "on" : "ok" }); word("cv", 326, 102, s.phase === "start" ? "?" : TF[cur]); word("cn", 326, 134, "taken"); } else { Sh.push({ s: "pic", k: "cur", pic: cur ? "fire" : "pan", x: 324, y: 98, r: 34, cls: s.phase === "start" ? "" : s.phase === "bad" ? "on" : "ok" }); word("cn", 324, 134, s.phase === "ok" ? "out" : FIRE[cur]); } }
      // where the time went: one part per second, tall when a fire goes out
      const u = 300 / (k - 1 + n + k * n), base = K ? 186 : 227; let x = 2;
      s.strip.forEach((p, i) => { const w = p.w * u; box("s" + i, x + 1.2, base - (p.ok ? 18 : 7), w - 2.4, p.ok ? 18 : 7, p.ok ? { fill: "var(--ac);fill-opacity:1", line: "var(--ac)" } : { cls: "bad" }); if (!p.ok && w > 12) word("sw" + i, x + w / 2, base - 16, p.w); x += w; });
      Sh.push({ s: "line", k: "base", a: [2, base + 1], b: [302, base + 1], cls: "dim" }); if (s.strip.length) word("tot", Math.min(x + 22, 326), base - 7, K ? s.ticks : `${s.ticks} s`);
      const old = moved(F) ? count({ ...inp, fires: START }).ticks : 0, H = base + (old ? 24 : 6);
      if (old) { box("old", 3, base + 10, old * u - 2, 6, { cls: "dim" }); word("oldt", old * u + (K ? 52 : 58), base + 13, K ? `first order: ${old}` : `first order: ${old} s`); }
      return [
        { t: "scene", k: "line", h: H + 14, mw: 480, down: true, x: [0, 346], y: [0, H], can: K ? "Press a round to move it to the front" : "Press a fire to put it out first", cap: K ? "The strip is the time. Tall: a round ends. Low: none" : "The strip is the time. Tall: a fire goes out. Low: none", alt: K ? "The outcomes of all rounds, the stages of the pipeline with the guesses in them, and a strip of ticks" : "The row of fires, the people with their buckets between well and fire, and a strip of seconds", shapes: Sh },
        { t: "vars", k: "now", more: true, items: K ? [["guess", s.guess === null ? "?" : TF[s.guess]], ["memory", s.memory], ["wrong", s.wrong, s.wrong ? "bad" : ""], ["ticks", s.ticks]] : [["Fires out", `${s.out} of ${n}`], ["Wrong guesses", s.wrong, s.wrong ? "bad" : ""], ["Time", sec(s.ticks)]] },
      ];
    },
    tap(k, s, inp) { const i = +k.slice(1); inp.fires = [inp.fires[i], ...inp.fires.filter((v, j) => j !== i)]; return { inp }; },
    goals: [
      { n: { e: "The same fires, the same line: have them all out after 15 seconds", c: "The same rounds, 4 stages, 1 bit: finish the loop in 15 ticks" }, hint: { e: "15 seconds allow only one wrong guess. So how often may the kind of fire change?", c: "15 ticks allow only one wrong guess. So how often may the answer change?" }, how: { e: "It puts all the wood first and then all the oil. The kind changes only once, so only one guess is wrong: 11 + 4 = 15 seconds.", c: "It sorts the rounds: first every True, then every False. The answer changes only once, so only one guess is wrong: 11 + 4 = 15 ticks." }, ok: x => x.end && x.inp.stages === 4 && x.inp.bits === 1 && x.inp.fires.length === 8 && sum(x.inp.fires) === 4 && count(x.inp).ticks <= 15, by: { inp: { fires: [1, 1, 1, 1, 0, 0, 0, 0], stages: 4, bits: 1 } } },
      { n: { e: "Eight fires in an order in which every single guess is wrong", c: "Eight rounds in an order in which every single guess is wrong" }, hint: { e: "Tariq begins with water and then goes by the last fire. What surprises him every time?", c: "The first guess is True, and then it goes by the last round. What is always a surprise?" }, how: { e: "It begins with oil, and then the kind changes at every fire. Tariq always sends what the last fire needed, so he's wrong all 8 times.", c: "It begins with False, and then the answer changes in every round. The guess is always the last answer, so it's wrong all 8 times." }, ok: x => x.end && x.inp.fires.length === 8 && count(x.inp).wrong === 8, by: { inp: { fires: [0, 1, 0, 1, 0, 1, 0, 1], stages: 4, bits: 1 } } },
      { n: { e: "Let Tariq go by the last few fires, and find a row in which that's better than going by the last one", c: "Set bits to 2, and find outcomes for which that gives fewer wrong guesses than 1 bit" }, hint: { e: "Think of a single odd fire among many of the other kind. How often does each way go wrong?", c: "Think of a single False among many True. How often does each way go wrong?" }, how: { e: "It puts one oil fire among wood. Going by the last fire, Tariq is wrong twice: at the oil and right after it. Going by the last few, he's wrong only once.", c: "One False among True. With 1 bit, two guesses are wrong: the False and the round after it. With 2 bits, one surprise doesn't change the guess, so only one is." }, ok: x => x.end && x.inp.bits === 2 && count(x.inp).wrong < count({ ...x.inp, bits: 1 }).wrong, by: { inp: { fires: [1, 1, 1, 0, 1, 1, 1, 1], stages: 4, bits: 2 } } },
    ],
    think: ["Take an <code>if</code> in a loop that runs very often, and ask: could you guess its answer from the last few answers? Then it costs next to nothing. If it's like tossing a coin, half of the guesses are wrong.", "Count the waiting, not only the work. In every order, the same buckets end up on the same fires. The difference is how often the line has to be filled again.", "There are three ways out: put the data in a better order, ask the question once for a whole group, or calculate the result without an <code>if</code>. The last one is called branchless code.", "To guess and to be ready to take it back is a good plan whenever waiting costs more than a mistake, and the mistake can be undone."],
    life: ["At a penalty, the goalkeeper jumps before she can see where the ball goes. If she waited for that, she would be too late.", "Your phone suggests the next word while you're still writing. If it's right, you save time. If not, you go on writing, and little is lost.", "A baker makes the rolls at four in the morning, long before anybody says what they want. The guess is what people bought yesterday."],
    map: [["A person in the line", "A stage of the pipeline"], ["A bucket on its way", "An instruction that has been started but isn't finished"], ["What burns: wood or oil", "The answer of the <code>if</code>: <code>taken</code>"], ["Only Ida, at the front, can see it", "Only a late stage works out the <code>if</code>"], ["Tariq, who guesses at the well", "The branch predictor"], ["What Tariq goes by", "<code>memory</code>, with 1 or 2 bits"], ["All buckets are tipped out", "The pipeline is flushed: everything after the wrong guess is thrown away"], ["A second", "A tick (a clock cycle)"]],
    limit: "In a real pipeline there are single instructions, not whole rounds of a loop. The <code>if</code> itself isn't thrown away, only what was started after it. So with the same number of stages, a wrong guess costs one tick less than here, and that's no more than waiting would cost. A real predictor remembers far more than Tariq and also learns patterns such as every second time, so it's wrong less often. The seconds and the length of the line are invented: in large chips of today, a wrong guess costs about 15 to 20 ticks. What isn't invented: water on burning oil is dangerous.",
    py: inp => `run_loop([bool(v) for v in ${JSON.stringify(inp.fires)}], ${inp.stages}, ${inp.bits})`,
  });
})();
// ==== hw.8bit ====
// Microcode: the learner decides which part drives the bus and which parts load from it in each tick, and sees what the instruction really does then.
(() => {
  // five columns: the guide (PC and IR), the swimmer (MAR and RAM), the adder (ALU), Ana (A), Bo (B). In a row, "k" knocks (drives) and "l" listens (loads)
  const WHO = ["guide", "swimmer", "adder", "Ana", "Bo"], PART = ["IR", "RAM", "ALU", "A", "B"], CYCLE = [["-", "k"], ["-", "k", "l"], ["-", "k"], ["-", "l"], ["-", "l"]], ADD = 32, LDA = 16;
  const c = t => `<code>${t}</code>`, O = PART.map(c), bin = v => [128, 64, 32, 16, 8, 4, 2, 1].map(x => v & x ? 1 : 0).join("").replace(/(....)/, "$1 "), list = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const used = plan => { let n = plan.length; while (n && !/[kl]/.test(plan[n - 1])) n--; return n; }, drivers = row => [0, 1, 2].filter(i => row[i] === "k"), loaders = row => [1, 3, 4].filter(i => row[i] === "l");
  const cellsOf = ({ a, n, addr }) => { const m = Array(16).fill(0); m[0] = LDA + 15; m[1] = ADD + addr; m[15] = a; m[addr] = n; return m; };
  // the rounds after the fetch, without any words: what A holds at the end (null: two knocked at once)
  const result = (plan, a, n, addr) => {
    const m = cellsOf({ a, n, addr }), r = { A: a, B: 0, MAR: 1 };
    for (const row of plan) {
      const D = drivers(row); if (D.length > 1) return null; const v = D[0] === 0 ? addr : D[0] === 1 ? m[r.MAR] : D[0] === 2 ? r.A + r.B & 255 : 0;
      for (const i of loaders(row)) if (i === 1) r.MAR = v & 15; else r[PART[i]] = v;
    }
    return r.A;
  };
  // which order the plan has become: it has to be true for other numbers, too
  const TEST = [[25, 7, 12], [9, 3, 5], [14, 20, 8], [30, 11, 2], [23, 9, 7]], DOES = { add: (a, n) => a + n, double: (a, n) => 2 * n, load: (a, n) => n, number: (a, n, k) => a + k, only: (a, n, k) => k, order: (a, n, k) => a + ADD + k, same: a => a };
  const kind = plan => { const R = TEST.map(t => result(plan, ...t)); return R.includes(null) ? "noise" : Object.keys(DOES).find(k => TEST.every((t, i) => R[i] === DOES[k](...t))) || "other"; };
  const FAULTY = ["-k--l", "kl---", "--kl-"], GOOD = ["kl---", "-k--l", "--kl-"], start = more => Object.assign({ plan: FAULTY, a: 25, n: 7, addr: 12 }, more);

  PLAY({
    id: "hw.8bit",
    name: { e: "Every diver does as told. Will the treasure chest open?", c: "Microcode: what one instruction is made of" },
    aim: { e: "See how a computer adds two numbers, although no part of it knows what adding is.", c: "See how one ADD is made of small steps on a shared bus." },
    link: { e: "The water is the bus: one number at a time, and all can hear it. The divers are the parts, their slates are registers, the adder is the ALU. The plan is the microcode.", c: "The bus carries one value per tick. Each row of the microcode says which part drives it and which registers load. ADD is such a list of rows." },
    story: { e: "Divers can't talk under water. They knock numbers, and everybody hears them. A plan says who knocks and who writes them down.", c: "A tiny computer runs one instruction, ADD. In each clock tick, a row of microcode says who drives the bus and who loads from it." },
    task: { e: "Work out which number is in the water in each round, and who writes it down.", c: "Work out which value is on the bus in each tick, and which register loads it." },
    press: { e: "Press a field of the plan: this diver then knocks, listens or does nothing in that round.", c: "Press a field of the microcode: this part then drives the bus, loads from it, or does nothing." },
    watch: { e: "The number in the water. Who knocks it, and who writes it down?", c: "The value on the bus. Which part drives it, and which parts load it?" },
    got: ({ plan }) => ({
      add: { e: "No diver had to understand the order. The plan sent one number after the other through the water, each in the right round, until Ana had the sum. The order is in the plan, not in their heads.", c: "The control unit knows nothing about adding. It switches wires on, row by row: one part drives the bus, others load. Everything has to be in place before the row that needs it." },
      noise: { e: "Everybody hears everything, so only one may knock in a round. That's why even a small order takes several rounds: each number needs one of its own.", c: "A bus carries one value at a time, so only one part may drive it in each tick. Any number of parts may load. That's why even a simple instruction takes several ticks." },
      ...Object.fromEntries(["double", "load", "number", "only"].map(k => [k, { e: "The same five divers with another plan: that's another order. What an order does is decided by the plan alone: who knocks, who listens, and in which round.", c: "The same parts with other rows: that's another instruction. What an instruction does is decided by its rows alone: who drives the bus, who loads from it, and in which tick." }])),
    })[kind(plan)] || { e: "Nobody noticed that the plan was wrong: a knock is only a number. What an order does is decided by the plan alone: who knocks, who listens, and in which round.", c: "No part is broken, and there's no error message: a bus carries only numbers. What an instruction does is decided by its rows alone: who drives, who loads, and in which tick." },
    quiz: { q: { e: "Another chest opens with twice the number that is in the box. What do the divers need for that?", c: "The computer should get a new instruction: A = twice the number in a cell. What has to change inside it?" },
      opts: [{ e: "Only another plan", c: "Only the microcode" }, { e: "A diver who can multiply", c: "The ALU, because it can't multiply" }, { e: "A second box with the same number", c: "The bus: it must carry two values at once" }], a: 0,
      why: { e: "A number plus itself is twice the number, and the adder can add. Nobody has to learn anything new: the same divers only knock and listen in other rounds.", c: "A number plus itself is twice the number, and the ALU can add. So new rows are enough, stored under an opcode that is still free." } },
    start: start({ plan: GOOD }),
    turn: { inp: start({ a: 14, n: 9, addr: 5 }), e: "Other numbers, and two rounds of the plan are swapped. What does Ana have at the end?", c: "Other numbers, and two rows are swapped. What is in A at the end?" },
    inputs: [
      { k: "a", n: { e: "Ana's number", c: "A at the start" }, t: "range", min: 5, max: 30 },
      { k: "addr", n: { e: "Box in the order", c: "Address in ADD" }, t: "range", min: 2, max: 14 },
      { k: "n", n: { e: "Number in that box", c: "Number in that cell" }, t: "range", min: 2, max: 20 },
    ],
    keep: true,
    fix(inp) { if (inp.n === inp.addr) inp.n++; return inp; },
    tries: [
      { n: { e: "Two knock at once", c: "Two parts drive the bus" }, inp: start({ plan: ["kk--l", "--kl-", "-----"] }) },
      { n: { e: "Two listen at once", c: "Two parts load" }, inp: start({ plan: ["k--ll", "--kl-", "-----"] }) },
      { n: { e: "Nobody knocks the sum", c: "The sum is never loaded" }, inp: start({ plan: ["kl---", "-k--l", "-----"] }) },
    ],
    random(r) {
      const at = L => L[Math.floor(r() * L.length)], G = ["kl---", "-k--l", "--kl-"];
      const plan = at([
        () => at([[0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]).map(i => G[i]),   // the right rounds in a wrong order
        () => { const i = Math.floor(r() * 3), p = G.slice(), k = at([0, 1, 2, 3, 4].filter(k => p[i][k] !== "-")); p[i] = p[i].slice(0, k) + "-" + p[i].slice(k + 1); return p; },   // one word is missing
        () => { const i = Math.floor(r() * 3), p = G.slice(), k = at([0, 1, 2, 3, 4].filter(k => p[i][k] === "-")); p[i] = p[i].slice(0, k) + CYCLE[k][1] + p[i].slice(k + 1); return p; },   // one word too many
        () => at([["kl---", "-k-l-", "-----"], ["-k-l-", "kl---", "--kl-"], ["kl---", "-k-ll", "-----"], ["k--l-", "-----", "-----"], ["--k-l", "--kl-", "-----"], ["kl---", "-k-l-", "--kl-"]]),
      ])();
      const addr = 2 + Math.floor(r() * 13), n = 2 + Math.floor(r() * 18); return { plan, a: 5 + Math.floor(r() * 26), n: n === addr ? n + 1 : n, addr };
    },
    hint: { e: "Go backwards. The adder needs both numbers on the slates. For that, the swimmer has to knock the right one. And what has to happen before that?", c: "Go backwards. The ALU needs both numbers in A and B. For that, the RAM has to drive the right cell. And what has to happen before that?" },
    code: ({ plan }) => {
      const rows = plan.slice(0, used(plan)).map(row => `    yield "${drivers(row).map(i => PART[i]).join(" ")}", "${loaders(row).map(i => i === 1 ? "MAR" : PART[i]).join(" ")}"`);
      return ["def microcode():              # one row for each tick", '    yield "PC", "MAR"         # fetch', '    yield "RAM", "IR"         # fetch', ...rows].join("\n") + R`

def output(part, reg, ram):   # what it puts on the bus
    if part == "RAM":
        return ram[reg["MAR"]]
    if part == "IR":
        return reg["IR"] & 15   # only the address in it
    if part == "ALU":
        return (reg["A"] + reg["B"]) & 255
    return reg[part]

def run(reg, ram):
    for drives, loads in microcode():
        if " " in drives:
            return "two parts drive the bus"
        bus = output(drives, reg, ram) if drives else 0
        for part in loads.split():
            reg[part] = bus & 15 if part == "MAR" else bus
        if loads == "IR":
            reg["PC"] += 1
    return reg`;
    },
    run(inp, add) {
      const { plan, a, n, addr } = inp, K = kind(plan), u = used(plan), m = cellsOf(inp), code = ADD + addr, want = a + n, L = k => k + u;
      const s = { r: { PC: 1, MAR: 15, IR: LDA + 15, A: a, B: 0 }, round: 0, D: [], W: [], bus: null, sum: [a, 0], heard: [], noise: false, end: false }, r = s.r;
      const OUT = { PC: [6, 8, 10, 12], IR: [6, 8, 9], RAM: [6, 7], ALU: [6, 8, 10, 11] }, lines = (round, part, load) => [L(15), 1 + round, L(18), ...(part ? OUT[part].map(L) : []), L(19), ...(load ? [L(20)] : []), L(21), ...(round === 2 ? [L(22)] : [])];
      const hear = (v, e, x) => { s.bus = v; s.heard.push({ v, e, c: x }); }, all = (...T) => T.filter(Boolean).join(" "), asked = {}, once = (k, Q) => asked[k] ? null : (asked[k] = 1, Q), opt = (...X) => X.map(([e, x]) => ({ e, c: x === undefined ? e : x }));
      add(null, s, `The treasure chest opens with the number ${want}: that's the ${a} on Ana's slate (her writing board) plus the ${n} in box ${addr}. But under water, nobody can say "add them". Divers can only knock numbers on their air tanks, and everybody hears them.`,
        `${c("ADD " + addr)} should give A = ${a} + ${n} = ${want}. In memory it's only a number: ${code}, or ${c(bin(code))}. The first half means ADD, and the second half is the address, ${addr}.`);
      s.round = -1;
      add(null, s, "So they made a plan before the dive. At every beep of their watches, the next round begins: one diver knocks a number, and others listen and write it down. That's all they have to know.", "The control unit has one row for each clock tick. <b>Out</b> means: this part drives the bus. <b>In</b> means: this part loads from it. Each entry is a wire that is switched on, and nothing in here understands ADD.");
      // the two rounds that every order begins with
      s.round = 1; s.D = [0]; s.W = [1]; r.MAR = r.PC; hear(1, "box number", "address");
      add(lines(1, "PC", true), s, "Rounds 1 and 2 are the same for every order. The guide's flag stands at the box with the next order, so he knocks the number of that box: 1. The swimmer listens and goes there.", `Ticks 1 and 2 are the <b>fetch</b>, the same for every instruction. ${c("PC")} drives the bus with 1, the address of the next instruction. ${c("MAR")} loads it, so the RAM now shows cell 1.`);
      s.round = 2; s.D = [1]; s.W = [0]; r.IR = code; r.PC = 2; hear(code, "order", "instruction");
      add(lines(2, "RAM", true), s, `The swimmer knocks what's in box 1: ${code}. Under water, even an order has to be a number. The guide writes it down: ${code} means "add box ${addr}", so the plan for adding comes next, and he moves his flag on to box 2.`, `${O[1]} drives ${code}, and ${O[0]} loads it. The first half, the opcode, picks the rows that come next: those of ADD. ${c("PC")} counts on to 2 in the same tick: it doesn't need the bus for that.`);
      let moved = false, full = false, lostA = false;
      for (let i = 0; i < u; i++) {
        const D = drivers(plan[i]), W = loaders(plan[i]), A = r.A, B = r.B, at = r.MAR, x = m[at], p = D.length ? D[0] : -1, slates = W.filter(k => k > 1), both = slates.length > 1, ana = slates[0] === 3;
        s.round = i + 3; s.D = D; s.W = W; s.sum = [A, B];
        if (D.length > 1) {
          const V = D.map(k => k === 0 ? addr : k === 1 ? x : A + B & 255), same = V.every(q => q === V[0]), quiet = V.includes(0);   // same: the wires don't fight this time. quiet: somebody has nothing to knock
          s.noise = s.end = true; s.bus = null; s.same = same ? V[0] : null; s.quiet = quiet; const they = D.map(k => "the " + WHO[k]), hears = W.length ? list(W.map(k => k === 1 ? "the swimmer" : WHO[k])) : "you";
          add([L(15), 4 + i, L(16), L(17)], s, `The plan lets ${list(they)} knock at the same time. Nobody can tell whose knock is whose, so nobody can be sure of a number, and they have to give up. In each round, only one may knock.`, `${list(D.map(k => O[k]))} drive the same wires at the same time. ${same ? `This time ${D.length > 2 ? "they all" : "both"} have the same value, ${V[0]}, so nobody notices. With other numbers, they'd work against each other.` : "Where one wants a 1 and another a 0, they work against each other. The value is anybody's guess, and real chips can get hot."} One driver per tick!`,
            same || quiet ? null : { q: { e: `${list(they).replace(/^t/, "T")} ${D.length > 2 ? "all" : "both"} knock now. What will ${hears} hear?`, c: `${list(D.map(k => PART[k]))} ${D.length > 2 ? "all" : "both"} drive the bus in this tick. What value is on it?` }, opts: opt(["The numbers added up", "The sum of the values"], ["A mess that nobody can count", "Nobody can say"], [`Only the number from the ${WHO[p]}`, `Only the value from ${PART[p]}`]), a: 1, why: { e: "The knocks get mixed up in the water. To add two numbers, somebody has to hear them one after the other.", c: "Each of them pulls at the same wires. A bus doesn't add, and it doesn't choose. It only works when one part drives it." } });
          return "two parts drive the bus";
        }
        const v = p === 0 ? addr : p === 1 ? x : p === 2 ? A + B : 0, to = v & 15, own = p === 1 && at === 1, still = own && !moved, later = plan.slice(i + 1, u).some(q => /^.k/.test(q) && loaders(q).length);
        for (const k of W) if (k === 1) r.MAR = to; else r[PART[k]] = v; if (r.A !== a) lostA = true;
        if (p !== 2) s.sum = [r.A, r.B];
        hear(v, p < 0 || !v ? "silence" : ["box number", own || at === 0 ? "order" : "number", "sum"][p], p < 0 ? "nothing" : ["address", own || at === 0 ? "instruction" : "number", "sum"][p]);
        // who knocks, and why just this number
        const who = p === 0 ? `The guide knocks only the box number from the order: ${addr}.`
          : p === 1 ? still ? `The swimmer is still at box 1, so she knocks the order itself: ${v}.` : x ? `The swimmer is at box ${at} and knocks what's in it: ${v}.` : `The swimmer is at box ${at}, and it's empty. So she doesn't knock, and silence counts as 0.`
          : p === 2 ? v ? `The adder sees both slates and knocks the sum: ${A} + ${B} = ${v}.` : "The adder sees both slates, and both say 0. There's nothing to knock, and silence counts as 0." : W.length ? "Nobody knocks in this round, and silence counts as 0." : "Nobody knocks and nobody listens. The round goes by, and nothing changes.";
        const drives = p === 0 ? `${O[0]} drives the bus, but only with the address in it: ${addr}.`
          : p === 1 ? still ? `${c("MAR")} is still 1, so ${O[1]} drives the instruction itself: ${v}.` : `${c("MAR")} is ${at}, so ${O[1]} drives what's in cell ${at}: ${v}.`
          : p === 2 ? `${O[2]} drives A + B: ${A} + ${B} = ${v}.` : W.length ? "No part drives the bus in this tick, so it reads as 0." : "No part drives the bus, and no part loads. The tick goes by, and nothing changes.";
        // who listens, and what changes
        const pen = both ? "Ana and Bo" : ana ? "Ana" : "Bo", writes = both ? "write" : "writes", old = both || !slates.length ? 0 : ana ? A : B, gone = old && old !== v, room = gone && p !== 2 && !full; if (room) full = true;
        const lost = gone ? `, and the ${old} from before is gone${room ? ": a slate has room for one number" : ""}` : "", lost2 = gone ? `, and the ${old} from before is gone${room ? ": a register holds one value" : ""}` : "";
        const goes = v > 15 ? `After box 15 the counting goes on at box 0, so the swimmer ends up at box ${to}${to === at ? " again" : m[to] ? `, where the ${m[to]} is` : ", and it's empty"}` : to === at ? `The swimmer is at box ${to} already` : `The swimmer goes to box ${to}${m[to] ? `, where the ${m[to]} is` : ", and it's empty"}`;
        const gets = W.includes(1) ? `${goes}${slates.length ? `. ${pen} ${writes} down the ${v}` : to === at && v < 16 ? ", so she stays there" : ""}.` : both ? v ? "Ana and Bo both write it down: a number isn't used up when somebody hears it." : "Ana and Bo both write down the 0." : slates.length ? `${pen} writes ${v ? "it down" : "down the 0"}${lost}.` : p < 0 ? "" : v ? "But nobody listens, so it was for nothing." : "Nobody listens either, so nothing changes.";
        const loads = W.includes(1) ? `${v > 15 ? `${c("MAR")} has only 4 bits, so ${v} becomes ${to}, and the RAM now shows cell ${to}: ${m[to]}` : to === at ? `${c("MAR")} loads it, but it held ${to} already` : `${c("MAR")} loads it, so the RAM now shows cell ${to}: ${m[to]}`}.${slates.length ? ` ${both ? `${O[3]} and ${O[4]} load` : `${O[slates[0]]} loads`} the ${v}, too.` : ""}` : both ? p < 0 ? `${O[3]} and ${O[4]} both load that 0.` : `${O[3]} and ${O[4]} both load it. One part drives, but any number of parts may load.` : slates.length ? `${O[slates[0]]} loads it${lost2}.` : p >= 0 ? "But no part loads it, so nothing changes." : "";
        // the reason that matters here
        const why = own && slates.length ? [`${both ? "They" : ana ? "She" : "He"} can't hear that this is an order and not a number to add.`, "A bus carries plain numbers. Nothing shows that this one is an instruction."]
          : p === 0 && slates.length ? ["But that's the number of the box, not what's in it.", "But that's the address, not the number in the cell."]
          : p === 0 && W.length ? later ? to === at ? [] : ["Now she can knock what's in there.", "Now a later row can read that cell."] : ["It's the right box, but nobody asks her any more.", "It's the right cell, but no later row reads it."]
          : p === 1 && at === addr && slates.join() === "4" && A === a ? ["Now the adder sees the two right numbers.", "Now the ALU has the two right numbers."]
          : p === 2 && ana && !both && v ? !B ? ["Bo's slate said 0, so nothing was added.", "B was 0, so nothing was added."] : A === B ? ["The same number on both slates: that makes twice as much.", "The same number in A and B: that makes twice as much."] : B === code ? ["The sum is right, but Bo's number was the wrong one.", "The ALU added correctly, but B held the wrong number."] : B === addr ? ["But Bo had the number of the box, not what's in it.", "But B held the address, not the number in the cell."] : A !== a ? [`The sum is right, but Ana's ${a} was lost in an earlier round.`, `The ALU added correctly, but the ${a} in A was lost in an earlier tick.`] : [] : [];
        // where people guess wrong
        const Q = still && slates.length ? once("first", { q: { e: `The plan says: the swimmer knocks, and ${pen} ${both ? "listen" : "listens"}. Which number will that be?`, c: `RAM drives the bus, and ${both ? "A and B load" : PART[slates[0]] + " loads"} it. Which number will that be?` }, opts: opt([`${n}, from box ${addr}`, `${n}, from cell ${addr}`], [`${code}, from box 1`, `${code}, from cell 1`], [`${addr}, the box to go to`, `${addr}, the address`]), a: 1, why: { e: `The ${addr} is on the guide's slate, but the swimmer hasn't heard it yet. So she can't know where to go.`, c: `The address ${addr} is in IR, but it hasn't travelled to MAR yet. So the RAM still gives out the cell from the tick before.` } })
          : p === 0 && W.join() === "1" && at !== addr && B && B !== n && B !== addr && !later ? once("still", { q: { e: `Now the swimmer goes to box ${addr}, where the ${n} is. What will Bo's slate say after this round?`, c: `Now MAR becomes ${addr}, and the RAM shows ${n}. What will be in B after this tick?` }, opts: opt([`Still ${B}`], [`${n}, because she's there now`, `${n}, because the RAM shows it now`], [`${addr}, because he hears that`, `${addr}, because that's on the bus`]), a: 0, why: { e: "Bo only writes when the plan tells him to listen, and in this round it doesn't. What he wrote down once stays there.", c: "A register keeps its value until a control signal tells it to load. In this tick, only MAR gets one." } })
          : both && p >= 0 && v ? once("both", { q: { e: "Ana and Bo listen to the same knocks. What do they get?", c: "A and B load from the bus in the same tick. What do they get?" }, opts: opt(["Half of the number each", "Half of the value each"], ["Only the quicker one gets it"], ["The whole number, both of them", "The whole value, both of them"]), a: 2, why: { e: "Knocks don't get fewer when more people hear them. Only knocking has to be done by one diver alone.", c: "Loading doesn't take anything off the wires. Only driving has to be done by one part alone." } })
          : p === 1 && at === addr && slates.join() === "4" && K === "add" ? once("now", { q: { e: "The swimmer knocks again, and this time Bo listens. Which number will he hear?", c: "RAM drives the bus again, and this time B loads it. Which number will it be?" }, opts: opt([`${code}, the order`, `${code}, the instruction`], [`${addr}, the number of the box`, `${addr}, the address`], [`${n}, what's in box ${addr}`, `${n}, what's in cell ${addr}`]), a: 2, why: { e: "She always knocks what's in front of her, and one round earlier the guide sent her to another box. That's what that round was for.", c: `The RAM always gives out the cell that MAR points to, and one tick earlier MAR loaded ${addr}. That's what that tick was for.` } }) : null;
        if (r.MAR !== 1) moved = true;
        add(lines(i + 3, PART[p], W.length), s, all(who, gets, why[0]), all(drives, loads, why[1]), Q);
      }
      // the end: what the plan has become
      s.round = 9; s.D = []; s.W = []; s.bus = null; s.sum = [r.A, r.B]; s.end = true;
      const ok = r.A === want, shut = `Ana has ${r.A}, but the chest needs ${want}, so it stays shut.`, not = `A is ${r.A}, not ${want}.`, ready = K === "same" && r.B === n;
      const E = ok && K !== "add" ? [`Ana's slate says ${want}, and the chest opens. But that's luck: it only works because of today's numbers. With others, the chest would stay shut.`, `A is ${want}, but only by luck: these rows don't add A and cell ${addr}. With other numbers, A would be wrong.`] : {
        add: [`Ana's slate says ${want}, and the chest opens! It took ${u + 2} rounds for one sum, because everybody shares the same water, and only one number can be heard at a time.`, `A is ${want}, as it should be. The address had to travel before the number, and the number before the sum. That's ${u + 2} ticks for one ADD, because there's only one bus.`],
        double: [`${shut} But look: ${r.A} is twice the ${n} in box ${addr}, and that works with other numbers, too. It's a new order, and no diver had to learn anything for it.`, `${not} But look: it's 2 * ram[${addr}], and that works with other numbers, too. It's a new instruction, made of the same parts.`],
        load: [`${shut} But ${r.A} is just what's in box ${addr}. That's a useful order, too: "copy box ${addr} to Ana's slate".`, `${not} But it's just what's in cell ${addr}. Another instruction does exactly that: ${c("LDA")}, load a cell into A.`],
        number: [`${shut} The plan added ${addr}, the number of the box, and not the ${n} that's in it. For another chest, that may be just the right order.`, `${not} The rows added ${addr}, the number in the instruction itself. Many CPUs have such an instruction, too: "add immediate". It doesn't need the RAM a second time.`],
        only: [`${shut} The ${r.A} is only the number of the box, not the ${n} that's in it. For another chest, that may be just the right order.`, `${not} That's the number in the instruction itself, not the one in cell ${addr}. Many CPUs have an instruction for that, too: "load immediate".`],
        order: [`${shut} There was no warning, because nobody down there knows what the plan is for.`, `${not} There's no error message, because no part knows what the rows are for.`],
        same: [`Ana ${lostA ? `has ${r.A} again` : `still has ${r.A}`}, and the chest needs ${want}, so it stays shut. ${ready ? `Bo has the ${n}, and the adder knows the sum, but Ana never heard it.` : "Which number does she need, and who could knock it for her?"}`, `A is ${lostA ? `${r.A} again` : `still ${r.A}`}, not ${want}. ${ready ? `B holds the ${n}, and the ALU has the sum ready, but no row loads it into A.` : "What has to be in B first, and which part can drive the sum?"}`],
      }[K] || [`${shut} The mistake is in the plan. In which round did a wrong number reach a slate for the first time?`, `${not} The rows are wrong. In which tick did a register load the wrong number for the first time?`];
      const Z = K === "add" ? once("general", { q: { e: `Tomorrow there's another number in box ${addr}. What has to change in the plan?`, c: `Tomorrow there's another number in cell ${addr}. Which rows have to change?` }, opts: opt(["Nothing", "None of them"], ["The round in which Bo listens", "The row that loads B"], ["All rounds after the first two", "All rows after the fetch"]), a: 0, why: { e: "The plan only says who knocks and who listens. It never names a number, so it works with all of them.", c: "The rows only name parts, never values. That's why one short list is enough for every ADD in every program." } })
        : ready && a !== n ? once("never", { q: { e: `Bo has the ${n} now, and the adder sees both slates. What will Ana's slate say at the end?`, c: `B holds the ${n} now, and the ALU adds A and B all the time. What will be in A at the end?` }, opts: opt([`${want}, the sum`], [`Still ${a}`], [`${n}, the number from the box`, `${n}, the number from the cell`]), a: 1, why: { e: "Ana only writes down what she hears. The adder knows the sum now, but no round is left in which she could hear it.", c: "A only changes when a row tells it to load. The sum is ready at the ALU, but it never gets into A." } })
        : ["order", "other"].includes(K) && !ok ? once("guilty", { q: { e: `Ana has ${r.A} now, but the chest needs ${want}. Which diver made the mistake?`, c: `A is ${r.A} now, but it should be ${want}. Which part is broken?` }, opts: opt(["The adder", "The ALU"], ["The swimmer", "The RAM"], ["None of them"]), a: 2, why: { e: "The adder can add, and the swimmer knocked what was in front of her. A wrong plan gives a wrong result, even when everybody does their job.", c: "The ALU can add, and the RAM gave out the cell that MAR pointed to. Wrong rows give a wrong result, even when every part works." } }) : null;
      add([L(15), L(23)], s, E[0], E[1], Z);
      return { ...r };
    },
    draw(s, { inp, code: C }) {
      const { plan, a, n, addr } = inp, r = s.r, m = cellsOf(inp), want = a + n, right = r.A === want, u = used(plan), S = [], CX = i => 58 + 64 * i, BX = j => 1 + 21.5 * j, act = i => s.D.includes(i) || s.W.includes(i), mute = i => !C && (i === 1 && !m[r.MAR] || i === 2 && !(s.sum[0] + s.sum[1]));
      const ring = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], box = (k, x0, y0, x1, y1, more) => S.push({ s: "poly", k, pts: ring(x0, y0, x1, y1), ...more }), text = (k, x, y, v, cls) => S.push({ s: "text", k, x, y, v: String(v), cls }), small = (k, x, y, v, cls) => S.push({ s: "dot", k, x, y: y + 9, r: .01, v: String(v), cls }), solid = "var(--card);fill-opacity:1";
      if (!C) box("lake", -6, -8, 352, 176, { fill: "var(--acsoft);fill-opacity:.6", line: "none" });
      // the boxes on the bottom of the lake (the memory), the guide's flag (PC), and where the swimmer is (MAR)
      const comb = [[BX(0), 24]]; for (let j = 0; j < 16; j++) comb.push([BX(j + 1), 24], [BX(j + 1), 44], [BX(j + 1), 24]); comb.push([BX(16), 44], [BX(0), 44]);
      S.push({ s: "poly", k: "mem", pts: comb });
      if (s.round === 1) S.push({ s: "circle", k: "from", x: BX(1) + 10.75, y: 16.4, r: 7, fill: solid, cls: "on" });
      for (let j = 0; j < 16; j++) small("i" + j, BX(j) + 10.75, 17, j);
      box("cur", BX(r.MAR), 24, BX(r.MAR + 1), 44, { cls: "on" });
      m.forEach((v, j) => v && text("m" + j, BX(j) + 10.75, 34, v));
      if (C) small("pc", BX(r.PC) + 10.75, 3, "PC"); else S.push({ s: "pic", k: "flag", pic: "flag", x: BX(r.PC) + 12, y: 0, r: 14 });
      const bx = BX(r.MAR) + 10.75; S.push({ s: "poly", k: "way", open: true, pts: [[bx, 44], [bx, 50], [CX(1), 50], [CX(1), 57]], fill: "none", ...(act(1) ? { cls: "on" } : { line: "var(--acline)" }) });
      // the five divers and what they have in front of them
      const VAL = [r.IR, m[r.MAR], C ? s.sum[0] + s.sum[1] & 255 : s.sum[0] + s.sum[1], r.A, r.B];
      const SUB = [r.IR === LDA + 15 ? C ? "LDA 15" : "old order" : C ? "ADD " + addr : "add box " + addr, C ? "MAR = " + r.MAR : "at box " + r.MAR, C ? "A + B" : `${s.sum[0]} + ${s.sum[1]}`, C ? "wanted: " + want : "needs " + want, ""];
      WHO.forEach((w, i) => {
        const x = CX(i), on = act(i) && !s.noise && !(i === 0 && s.round === 1);
        if (C) S.push({ s: "pic", k: "h" + i, pic: i === 1 ? "memory" : "chip", x, y: 69, r: 22 });
        else {   // a round head with a diving mask, and bubbles
          S.push({ s: "circle", k: "h" + i, x, y: 69, r: 12, fill: solid, line: "var(--mute)" });
          S.push({ s: "poly", k: "g" + i, pts: [[x - 8.5, 62], [x + 8.5, 62], [x + 8.5, 69.5], [x + 3, 69.5], [x, 67], [x - 3, 69.5], [x - 8.5, 69.5]], fill: "var(--ac);fill-opacity:.45", line: "var(--mute)" }, { s: "dot", k: "b" + i, x, y: 75, r: 2.4, fill: "var(--mute)", line: "var(--mute)" });
          S.push({ s: "dot", k: "o" + i, x: x + 17, y: 66, r: 2.6, fill: "none", line: "var(--ac)" }, { s: "dot", k: "q" + i, x: x + 20.5, y: 58, r: 1.8, fill: "none", line: "var(--ac)" });
        }
        text("n" + i, x, 89, C ? PART[i] : w); box("s" + i, x - 28, 98, x + 28, 120, { fill: solid, cls: on ? "on" : i === 3 && s.end && !s.noise ? right ? "ok" : "bad" : "" }); text("v" + i, x, 109, VAL[i]); if (SUB[i]) small("u" + i, x, 128, SUB[i]);
        if (s.D.includes(i)) { if (!mute(i)) S.push({ s: "arrow", k: "a" + i, a: [x, 136], b: [x, 149], cls: s.noise ? "bad" : "on" }); } else if (s.W.includes(i) && !s.noise) S.push({ s: "arrow", k: "a" + i, a: [x, 151], b: [x, 138], cls: "on" });
      });
      // the water that carries every number (the bus)
      const wave = [...Array(41)].map((_, i) => [28 + 7.9 * i, 154 + (C ? 0 : 1.6 * Math.sin(i * 1.3))]); S.push({ s: "poly", k: "bus", pts: [...wave, [344, 173], [28, 173]], fill: solid, cls: s.noise ? "bad" : s.bus === null ? "" : "on" });
      const HEAR = s.noise ? C ? s.same === null ? "bus: nobody can say" : `bus: ${s.D.length > 2 ? "all" : "both"} have ${s.same}` : s.quiet ? "nobody can be sure" : "a mess of knocks" : s.bus !== null ? C ? `bus: ${bin(s.bus)} = ${s.bus}` : s.bus ? `${s.bus} ${s.bus === 1 ? "knock" : "knocks"}` : "silence: 0" : s.end ? C ? right ? "A is right" : "A is wrong" : right ? "the chest is open" : "the chest stays shut" : C ? "bus" : "water";
      text("bt", 186, 163.5, HEAR); if (s.end && !s.noise && !C) S.push({ s: "pic", k: "lock", pic: right ? "unlock" : "lock", x: 104, y: 163.5, r: 15 });
      // the plan: one row for each round
      small("head", 186, 187, C ? "the microcode of ADD: one row for each tick" : "the plan for adding: one row for each round");
      const FIX = [["k", "l", "", "", ""], ["l", "k", "", "", ""]], word = (i, k, y) => C ? k === "k" ? (y ? PART[i] : "PC") + " out" : (i === 1 ? "MAR" : y === 1 ? "IR" : PART[i]) + " in" : k === "k" ? "knocks" : "listens";
      let now = null;
      [...FIX, ...plan].forEach((row, y) => {
        const own = y > 1, y0 = own ? 240 + (y - 2) * 33 : 200 + y * 19, y1 = y0 + (own ? 31 : 18); if (s.round === y + 1) now = [y0, y1];
        text("r" + y, 11, (y0 + y1) / 2, y + 1, y >= u + 2 ? "dim" : "");
        [...row].forEach((k, i) => {
          const x = CX(i), t = k === "k" || k === "l" ? word(i, k, y) : "";
          if (own) box(`f${y}${i}`, x - 30, y0 + 1, x + 30, y1 - 1, { fill: `var(--${t ? "acsoft" : "card"});fill-opacity:1`, tap: `f${y - 2}${i}`, lbl: `${C ? "Tick" : "Round"} ${y + 1}, ${C ? i === 1 ? "MAR and RAM" : PART[i] : WHO[i]}: ${t || "nothing"}. Press to change it` });
          if (t) text(`w${y}${i}`, x, (y0 + y1) / 2, t);
        });
      });
      if (now) S.push({ s: "poly", k: "now", open: true, pts: [...ring(25.5, now[0] - 1, 346.5, now[1] + 1), [25.5, now[0] - 1], [30, now[0] - 1]], cls: s.noise ? "bad" : "on" });
      const other = [[9, 3], [20, 5], [14, 16]].map(([p, q]) => [p, q === addr ? q + 1 : q]);
      return [
        { t: "scene", k: "lake", x: [0, 346], y: [0, 340], down: true, h: 354, mw: 480, can: C ? "Press the microcode to change it" : "Press the plan to change it", cap: s.round > 0 && s.round < 9 ? `${C ? "Tick" : "Round"} ${s.round}` : s.end ? `After ${u + 2} ${C ? "ticks" : "rounds"}` : C ? "Before the first tick" : "Before the first round", alt: C ? "Memory, five parts, the bus and the microcode" : "Boxes, five divers, the number in the water and the plan", shapes: S },
        { t: "cells", k: "heard", more: true, cap: C ? "On the bus so far: every kind of number takes the same wires" : "Everything that was knocked so far", items: s.heard.map((h, i) => ({ k: i, v: h.v, sub: C ? h.c : h.e, cls: !s.end && i === s.heard.length - 1 ? "on" : "" })), empty: "nothing yet" },
        s.end && !s.noise && { t: "table", k: "other", more: true, cap: C ? "The same rows with other numbers" : "The same plan with other numbers", cols: C ? ["A", "in the cell", "A at the end", "wanted"] : ["Ana has", "in the box", "Ana at the end", "needed"], rows: other.map(([p, q], i) => { const z = result(plan, p, q, addr); return { k: i, cells: [p, q, z, p + q], cls: z === p + q ? "ok" : "bad" }; }) },
      ].filter(Boolean);
    },
    tap(k, s, inp) { const y = +k[1], i = +k[2], L = CYCLE[i], row = inp.plan[y]; inp.plan[y] = row.slice(0, i) + L[(L.indexOf(row[i]) + 1) % L.length] + row.slice(i + 1); return { inp }; },
    goals: [
      { n: { e: "Invent the order \"copy\": Ana ends up with just the number that is in the box", c: "Build the instruction LDA: A ends up with just the number in the cell" }, hint: { e: "When does the swimmer knock that number? Somebody else has to listen then.", c: "In which tick is that number on the bus? Another register has to load it." }, how: { e: "In round 4 the swimmer knocks the number in the box, and now Ana listens, not Bo. Nobody has to add anything, so round 5 stays empty.", c: "In tick 4 the RAM drives the number in the cell, and now A loads it, not B. Nothing has to be added, so tick 5 stays empty." }, ok: x => x.end && kind(x.inp.plan) === "load", by: { inp: start({ plan: ["kl---", "-k-l-", "-----"] }) } },
      { n: { e: "Invent a new order: Ana ends up with twice the number in the box", c: "Invent a new instruction: A = twice the number in the cell" }, hint: { e: "The adder adds the two slates. What if both slates show the same number?", c: "The ALU adds A and B. What if both hold the same number?" }, how: { e: "In round 4, Ana and Bo both write down the number from the box. Then both slates are the same, and the adder knocks twice that number.", c: "In tick 4, A and B both load the number from the cell. Then the ALU adds it to itself, and that's twice the number." }, ok: x => x.end && kind(x.inp.plan) === "double", by: { inp: start({ plan: ["kl---", "-k-ll", "--kl-"] }) } },
      { n: { e: "Add the box number itself to Ana's number, and leave round 5 empty", c: "Invent \"add immediate\": A + the number in the instruction itself, with only two rows of your own" }, hint: { e: "The guide knocks the number of the box. Who should write it down?", c: "IR drives the address. Which register should load it?" }, how: { e: "In round 3 the guide knocks the box number, and Bo writes it down. In round 4 the adder knocks the sum. Nobody has to go to the box, so one round less is enough.", c: "In tick 3 IR drives its number and B loads it. In tick 4 the ALU drives the sum and A loads it. The RAM isn't needed, so one tick less is enough." }, ok: x => x.end && kind(x.inp.plan) === "number" && used(x.inp.plan) === 2, by: { inp: start({ plan: ["k---l", "--kl-", "-----"] }) } },
    ],
    think: ["Go backwards from the result: <b>what has to be in place before this can happen?</b> The sum needs both numbers, the number needs the right box, and for that somebody must have named the box.", "Follow one number: who has it now, who puts it on the shared line, and who keeps it?", "A wrong result and no error message? Look for the <b>first</b> round after which something unexpected is written down. Everything later only passes that mistake on.", "How many ticks does an instruction take when all parts share one bus? Count the trips: every value needs a tick of its own."],
    life: ["With walkie-talkies, everybody hears everybody. When two people talk at once, you often understand neither of them, so there are rules about who may talk when.", "In many cars, the brakes, the lights and the windows have small computers of their own, and they share pairs of wires. One sends, all the others hear it, and each keeps only what it needs.", "Some faults in processors are repaired without a new chip: an update brings new microcode, and then the same parts run an instruction in other steps."],
    map: [["Everybody hears every knock", "The shared bus"], ["The plan for adding", "The microcode of ADD"], ["A beep: the next round begins", "A tick of the clock"], ["Knocks or listens", "Drives the bus or loads from it: the control signals"], ["The guide's flag, and the order on his slate", "The program counter (PC) and the instruction register (IR)"], ["The box where the swimmer is, and what's in it", "The memory address register (MAR) and the RAM"], ["The adder, who always sees both slates", "The ALU, wired directly to A and B"], ["Ana's and Bo's slates", "The registers A and B"]],
    limit: "In a real 8-bit computer nobody counts knocks: eight wires carry the eight bits of a number at the same time. Modern processors also have many separate paths instead of one bus, so more than one number can travel in a tick. And divers would notice when something is odd, but the parts can't. When two parts drive the bus, nothing stops by itself: the value is unpredictable, and chips can be damaged. An empty bus reads as 0 only where small resistors pull its wires down to 0. Jumps, output, and the carry and zero flags are left out, and the opcode numbers are those of the toy computer in this lesson.",
    py: ({ a, n, addr }) => `run({"PC": 1, "MAR": 15, "IR": ${LDA + 15}, "A": ${a}, "B": 0}, ${JSON.stringify(cellsOf({ a, n, addr }))})`,
  });
})();
// ==== hw.quantum ====
// Interference: many signed ways lead to every value, the wrong ones cancel out, and only then one measurement gives the right answer (one question, two or three qubits).
(() => {
  // the plan at the ropes: does the person from house x pull left at rope y? (the sign of the H gates: minus when x and y share an odd number of ones)
  const odd = v => (v & 1) ^ (v >> 1 & 1) ^ (v >> 2 & 1), W = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight"], c = t => `<code>${t}</code>`, cap1 = t => t[0].toUpperCase() + t.slice(1), up = Math.abs;
  const list = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], num = v => String(v).replace("-", "−"), amp = (d, n) => num(d / n), sq = v => v < 0 ? `(${num(v)})²` : `${num(v)}²`;
  // how far each knot moves: people pulling right minus people pulling left. only: just one house is left
  const steps = ({ n, flags }, only) => [...Array(n)].map((_, y) => [...Array(n)].reduce((a, _, x) => a + (only === undefined || only === x ? (odd(x & y) ^ flags.includes(x) ? -1 : 1) : 0), 0));
  // what the flags bring: "sure" (one rope has all the tickets), "likely", "half" (four of eight ropes), "even" (all the same), "early" (somebody drew too early)
  const kind = inp => { if (inp.early === "yes") return "early"; const D = steps(inp).map(up), m = Math.max(...D), k = D.filter(Boolean).length; return m === inp.n ? "sure" : D.every(d => d === m) ? "even" : k < inp.n ? "half" : "likely"; };
  const sureOf = inp => kind(inp) === "sure" ? steps(inp).findIndex(d => up(d) === inp.n) : -1, first = v => (v * 37 + 21) % 64;   // first: where he reaches in too early
  const start = more => Object.assign({ n: 4, flags: [2, 3], early: "no", v: 26 }, more);

  PLAY({
    id: "hw.quantum",
    name: inp => ({ e: ({ sure: "Everybody pulls. Why does only one knot move?", early: "One ticket too early. Why is it only luck now?" })[kind(inp)] || "Everybody pulls. Why isn't one ticket enough?", c: "Interference: wrong values cancel before you look" }),
    aim: { e: "See how wrong answers cancel out, so that one look shows the right one.", c: "See how interference removes the wrong values before you measure." },
    link: { e: "The ropes are the possible answers, and the people pulling are their waves. At a wrong rope, half pull against half and cancel out. Drawing the ticket is the measurement.", c: "Each value has an amplitude with a sign. The H gates add up all the ways to a value. Plus and minus cancel for the wrong ones, so measuring shows the right one." },
    story: { e: "At a fair, you choose a rope in secret. People from all the houses pull, and Mika draws one ticket. Can it name your rope?", c: "One question to all values at the same time, and one measurement at the end. How can just the right value come out?" },
    task: { e: "Work out which knots move, and what Mika's ticket can say.", c: "Work out which values cancel out, and what the measurement can give." },
    press: { e: "Press a house: its flag goes up or down. Press the ticket: Mika draws too early, or not.", c: "Press a value: the question says yes or no to it. Press the magnifier: you measure too early, or not." },
    watch: { e: "The arrows at a rope. Where do people pull against each other, and where all the same way?", c: "The signs in a row. Where do plus and minus cancel out, and where are they all the same?" },
    got: inp => ({
      sure: { e: "Everybody pulled at every rope. But where half of them pulled the other way, nothing happened. The wrong ropes had cancelled out before the draw, and that's why one ticket was enough.", c: "All the values were there at once, but that alone doesn't help: you can measure only one. The signs made the wrong ones cancel out first. This is interference, and the gain comes from it." },
      early: { e: "The pull needs everybody. Mika drew too early, the others went home, and then nobody was left to hold the wrong ropes back.", c: "A measurement in the middle leaves one value and wipes out all the others. Then nothing can cancel out. So don't look before the wrong values are gone." },
    })[kind(inp)] || { e: "Everybody pulled at every rope, and still one ticket isn't enough. The flags don't fit the plan, so the wrong ropes don't all cancel out.", c: "All the values were there at once, but with these signs the wrong ones don't all cancel out. A quantum computer only helps where somebody has found signs that do it." },
    quiz: { q: { e: "Every rope was pulled, but Mika sees only one ticket. When does it name the right rope for sure?", c: "Eight values are there at once, and a measurement shows one. When is it the right one for sure?" },
      opts: [{ e: "When all the other ropes have cancelled out", c: "When all the wrong ones have cancelled out" }, { e: "When the right rope has the most tickets", c: "When the right one has the largest amplitude" }, { e: "Always, because all the ropes were pulled", c: "Always, because all of them were tried" }], a: 0,
      why: { e: "One ticket names one rope. As long as another rope has a ticket in the box, too, he can draw the wrong one.", c: "A measurement shows one value, each with its own chance. As long as a wrong value has a chance above 0, it can come out." } },
    start: start(),
    turn: { inp: start({ flags: [0] }), e: "Now only house 1 has a flag. How many knots move, and can the ticket still name one rope?", c: "Now the answer is yes for 00 only. Which values cancel out, and is one measurement enough?" },
    inputs: [
      { k: "n", n: { e: "Houses and ropes", c: "Qubits" }, t: "pick", num: true, opts: [[4, { e: "4", c: "2 qubits" }], [8, { e: "8", c: "3 qubits" }]] },
      { k: "early", n: { e: "Mika draws", c: "You measure" }, t: "pick", opts: [["no", { e: "only after the pull", c: "only at the end" }], ["yes", { e: "before it, too", c: "in the middle, too" }]] },
      { k: "v", n: { e: "Where he reaches into the box", c: "The random number" }, t: "range", min: 1, max: 64, fmt: (v, code) => code ? ((v - .5) / 64).toFixed(2) : v },
    ],
    keep: true,
    fix(inp, key) { if (key === "n" && inp.n === 8) inp.flags = inp.flags.filter(x => x < 4).flatMap(x => [x, x + 4]); inp.flags = inp.flags.filter(x => x < inp.n).sort((a, b) => a - b); return inp; },
    tries: [
      { n: { e: "Flags on houses 2 and 4", c: "Yes for 01 and 11" }, inp: start({ flags: [1, 3] }) },
      { n: { e: "Mika draws too early", c: "Measure too early" }, inp: start({ early: "yes" }) },
      { n: { e: "All the flags up", c: "The answer is always yes" }, inp: start({ flags: [0, 1, 2, 3] }) },
      { n: { e: "Eight houses, one wrong flag", c: "3 qubits, one wrong answer" }, inp: start({ n: 8, flags: [1, 3, 4] }) },
    ],
    random(r) {
      const n = r() < .65 ? 4 : 8, at = k => Math.floor(r() * k), y = at(n), turn = r() < .3 ? 1 : 0, S = [...Array(n).keys()].filter(x => odd(x & y) ^ turn), q = r();
      let flags = S; if (q > .5) { const x = at(n); flags = S.includes(x) ? S.filter(k => k !== x) : [...S, x]; } if (q > .8 && n === 8) flags = [...Array(n).keys()].filter(() => r() < .5);
      return { n, flags: flags.sort((a, b) => a - b), early: r() < .2 ? "yes" : "no", v: 1 + at(64) };
    },
    hint: { e: "Choose a rope and look along its row. Who pulls against the others there? Press exactly those houses.", c: "Choose a row. Which values have the other sign there? Press exactly those values." },
    code: R`def sign(x, y):              # H: only 1 to 1 gets a minus
    return (-1) ** bin(x & y).count("1")

def mix(amps):               # an H gate on every qubit
    n, mixed = len(amps), []
    for y in range(n):
        ways = [sign(x, y) * amps[x] for x in range(n)]
        mixed.append(sum(ways) / n ** 0.5)
    return mixed

def measure(amps, luck):     # luck: random, from 0 to 1
    for value, amp in enumerate(amps):
        luck -= amp ** 2     # the chance of this value
        if luck < 0:
            return value

def run(answers, look_early, luck):
    n = len(answers)
    amps = mix([1] + [0] * (n - 1))
    amps = [-a if yes else a for a, yes in zip(amps, answers)]
    if look_early:
        seen = measure(amps, luck[0])
        amps = [int(x == seen) for x in range(n)]
    amps = mix(amps)
    return measure(amps, luck[1])`,
    run(inp, add) {
      const { n, flags, v } = inp, K = kind(inp), q = n === 4 ? 2 : 3, all = W[n], bits = x => x.toString(2).padStart(q, "0"), rope = y => "ABCDEFGH"[y], a0 = n === 4 ? "0.5" : "0.354", early = K === "early", seen = early ? Math.floor((first(v) + .5) / 64 * n) : undefined;
      const s = { step: "game", moved: Array(n).fill(0), rows: [], seen: null, tickets: null, drawn: null }, D = steps(inp, seen), T = D.reduce((a, d) => a + d * d, 0), homes = L => L.length > 1 ? `houses ${list(L.map(x => x + 1))}` : `house ${L[0] + 1}`;
      const opt = (...X) => X.map(([e, x]) => ({ e, c: x === undefined ? e : x })), measured = d => { const L = []; for (let y = 0; y <= d; y++) L.push(12, 13, 14); return [...L, 15]; };
      add(null, s, `You choose one of the ${all} ropes in secret, and Mika has to find out which. He stands behind the tent and can't see anything: he only gets one ticket out of a box. Can that one ticket name your rope?`,
        `${n === 4 ? "Two qubits can hold 00, 01, 10 and 11" : "Three qubits can hold eight values, from 000 to 111,"} at the same time. But when you measure them, you get only one of these values. How can that one be the right answer?`);
      s.step = "plan";
      add([18, 19], s, "One person from every house goes to each rope, and the arrows are the plan: who pulls to which side. The further the knot of a rope moves, the more tickets for this rope go into the box. If it stays, there are none.",
        `${n === 4 ? "Both" : "All three"} qubits start at 0. After an H gate on each, all ${all} values are there, each with ${n === 4 ? "the" : "an"} amplitude ${n === 4 ? "" : "of about "}${a0}. The square is the chance to measure it: ${n === 4 ? "0.25" : "0.125"}. The signs below belong to the H gates that come later.`);
      // the flags: the question turns signs
      s.step = "flags"; const F = flags.length, putup = `You put ${F > 1 ? "flags" : "a flag"} on ${homes(flags)}. A house with a flag pulls the other way, at every rope.`, one = `One question goes to all ${all} values at once.`, yes = `For ${list(flags.map(bits))} the answer is yes, and that turns the sign: ${a0} becomes −${a0}.`;
      const fits = early ? kind({ ...inp, early: "no" }) === "sure" : K === "sure";
      add([20], s, !F ? "No flag is up, so nobody turns round. That fits rope A: everybody pulls the same way there." : F === n ? "All the flags are up, so everybody pulls the other way, at every rope. That fits rope A: there, they all pull to the left now." : `${putup} ${fits ? "Now there's one rope where everybody pulls the same way: the one you've chosen." : "But now there's no rope where everybody pulls the same way."}`,
        !F ? `${one} A yes would turn the sign of a value. But here the answer is always no, so all the signs stay.` : F === n ? `${one} A yes turns the sign, and here the answer is always yes: ${a0} becomes −${a0} everywhere.` : `${one} ${yes} ${fits ? "The rule here: in certain bits, a 1 turns the answer round. Which bits are they?" : "The trick needs a rule: in certain bits, a 1 turns the answer round. These answers don't follow one."}`);
      // the obvious idea: look now
      const look = { q: { e: "Every house has a ticket in the box already. What would Mika know if he drew one now, before anybody pulls?", c: "The answers are in the signs now. What would you get if you measured the qubits right away?" }, opts: opt(["The flags of all the houses", `All ${all} values with their signs`], ["One house, by chance", `One of the ${all} values, by chance`], ["The rope that fits the flags best", "The bits in which a 1 counts"]), a: 1,
        why: { e: "A flag makes a house pull the other way, but it brings no extra ticket. So the box is the same with and without flags.", c: `The chance is the square of the amplitude, and (−${a0})² is just as much as ${a0}². So a measurement can't see the signs.` } };
      if (early) {
        s.step = "early"; s.seen = seen;
        add([21, 22, ...measured(seen), 23], s, `Too early! Mika draws a ticket, and it says house ${seen + 1}. All the others think that the game is over, and they go home.`, `Measured too early: ${bits(seen)} comes out, by chance. From now on, the qubits hold just ${bits(seen)}: its amplitude is 1, and all the others are 0.${flags.includes(seen) ? " When a value is alone, a minus makes no difference, so it's left out." : ""}`, look);
      } else {
        s.step = "wait";
        add([21], s, "So nobody draws yet. A ticket drawn now would only name a house, and Mika is looking for a rope. First, everybody has to pull, at all the ropes at once.", `So nobody measures yet. First comes an H gate on each qubit again. It opens ${all} ways to every value, and each way counts ${a0} · ${a0} = ${1 / n}, with a plus or a minus.`, look);
      }
      // the pull: every rope for itself, or neighbours with the same result together (eight ropes, or only one person left)
      s.step = "pull"; const G = []; D.forEach((d, y) => { const g = G[G.length - 1]; if (g && (early || n === 8 && up(D[g[0]]) === up(d))) g.push(y); else G.push([y]); });
      const moving = D.filter(Boolean).length, Q2 = early ? { q: { e: `At every rope, only the person from house ${seen + 1} is left. How many knots will move now?`, c: "Now an H gate on each qubit again. Only one way is left to each value. How many values can still come out?" }, opts: opt(["None"], ["Only one"], [`All ${all}`]), a: 2, why: { e: "One person pulls at every rope, and nobody is left who could pull the other way.", c: "One way alone has nothing to cancel it. So every value gets an amplitude, and they are all equally large." } }
        : { q: { e: `Now everybody pulls at the same moment. How many of the ${all} knots will move?`, c: `The ways to a value add up with their signs. How many of the ${all} values can still come out?` }, opts: opt(["Only one"], [n === 4 ? "Two" : "Four"], [`All ${all}`]), a: moving === 1 ? 0 : moving === n ? 2 : 1,
          why: moving === 1 ? { e: "Look along the rows. At one rope, all the arrows point the same way. At each of the others, half of them point against the other half.", c: "Look along the rows. In one of them, all the signs are the same. In each of the others, half of them are minus and cancel the other half." } : moving === n ? { e: "Look along the rows. Nowhere are both sides equally strong, so no knot can stay where it is.", c: "Look along the rows. Nowhere are there as many minus signs as plus signs, so no value cancels out completely." } : { e: "Look along the rows. At four ropes it's four against four, and those knots stay. At the other four, one side is stronger.", c: "Look along the rows. Four of them have four plus and four minus signs, and those cancel out. In the other four, one sign is stronger." } };
      let zeros = 0, some = 0;
      G.forEach((g, i) => {
        const y = g[0], d = D[y], R = (n + d) / 2, Lf = n - R, big = Math.max(R, Lf), small = Math.min(R, Lf), many = g.length > 1, last = i === G.length - 1; s.rows = g; for (const k of g) s.moved[k] = D[k];
        const begin = i || early ? "" : "Everybody pulls. ", name = many ? `Ropes ${g.length > 2 ? `${rope(y)} to ${rope(g[g.length - 1])}` : `${rope(y)} and ${rope(g[1])}`}` : `Rope ${rope(y)}`, side = d > 0 ? "right" : "left", other = d > 0 ? "left" : "right", calc = `${[R && `${R} · ${1 / n}`, Lf && `${Lf} · ${1 / n}`].map((t, k) => t && (k ? (R ? " − " : "−") + t : t)).filter(Boolean).join("")} = ${amp(d, n)}`.replace(/ /g, "\u00a0"), B = bits(y), Bs = g.length > 2 ? `From ${B} to ${bits(g[g.length - 1])}` : list(g.map(bits)), top1 = K === "likely" && up(d) > 2;
        let e, x;
        if (early) { e = `At every rope, only one person is left: the one from house ${seen + 1}. Nobody pulls the other way, so all ${all} knots move one step${seen ? ", some to the right and some to the left" : ` to the ${side}`}.`; x = `Now an H gate on each qubit again. Only the way from ${bits(seen)} is left, and one way can't cancel out. So all ${all} values get equally large amplitudes: ${a0}${seen ? ` or −${a0}` : ""}.`; }
        else if (!d) {
          zeros++; e = many ? `${name}: at each of them, ${W[R]} pull right and ${W[Lf]} pull left. They hold each other, so ${g.length > 2 ? "none of these knots moves" : "both knots stay where they are"}.` : zeros === 1 ? `${name}: ${W[R]} pull right and ${W[Lf]} pull left. They hold each other, so the knot stays where it is.` : zeros === 2 ? `${name}: again ${W[R]} against ${W[Lf]}, but in other ${n === 4 ? "pairs" : "groups"}. All ${all} are pulling, and nothing happens.` : n === 8 ? `${name}: ${W[R]} against ${W[Lf]} once more, so this knot doesn't move either.` : `${name}: ${W[R]} against ${W[Lf]} once more. The plan is made like that: compare any two ropes, and half of the houses change sides. So when all agree at one rope, it's half against half at all the others.`;
          x = many ? `${Bs}: for each of these values, ${W[R]} ways have a plus and ${W[Lf]} a minus: ${calc}. The ways cancel out, so none of these values can come out any more.` : zeros === 1 ? `To ${B}, ${W[R]} ways have a plus and ${W[Lf]} a minus: ${calc}. They cancel out, so ${B} can't come out any more.` : zeros === 2 ? `To ${B}, again ${W[R]} plus and ${W[Lf]} minus: ${calc}. ${cap1(all)} ways lead to this value, and still it never comes out.` : n === 8 ? `To ${B}: ${calc}. So this value can't come out any more either.` : `To ${B}: ${calc}. H gates are made like that: take any two rows, and half of the signs are different. So if all agree in one row, all the others cancel out.`;
        } else if (up(d) === n) { e = `${name}: all ${all} pull to the ${side}, and nobody works against them. So the knot moves ${W[n]} steps.`; x = `To ${B}, all ${all} ways have a ${d > 0 ? "plus" : "minus"}: ${calc}. They add up, and an amplitude can't be larger than that${d > 0 ? "" : ". The minus won't matter, because the chance is the square"}.`; }
        else {
          some++; const pulls = k => k === 1 ? "one pulls" : `${W[k]} pull`, holds = small === 1 ? "That one holds one of the others back" : `Those ${W[small]} hold ${W[small]} of the others back`;
          e = top1 ? `${name}: ${pulls(big)} to the ${side}, and only one works against them. So this knot moves ${W[up(d)]} steps.` : many ? `${name}: at each of them, ${pulls(big)} one way and ${W[small]} the other. So ${g.length > 2 ? "these" : "both"} knots move only ${W[up(d)]} steps.` : some === 1 ? `${name}: ${pulls(big)} to the ${side}, and ${pulls(small)} to the ${other}. ${holds}, so the knot moves only ${W[up(d)]} steps.` : some === 2 || n === 8 ? `${name}: ${pulls(big)} to the ${side}, and ${pulls(small)} to the ${other}. This knot moves ${W[up(d)]} steps${up(d) === up(D[G[i - 1][0]]) ? ", too" : ""}.` : last ? `${name}: ${W[big]} against ${W[small]} again. All ${all} knots have moved equally far, so no rope is better than the others.` : `${name}: ${W[big]} against ${W[small]} here as well. No rope has everybody on one side, and no rope has two on each side.`;
          x = top1 ? `To ${B}, ${W[R]} ${R === 1 ? "way has" : "ways have"} a plus and ${W[Lf]} a minus: ${calc}. Only one way works against the others, so most of it is left.` : many ? `${Bs}: for each of these values, ${W[big]} ways have one sign and ${W[small]} the other. ${small === 2 ? "Half" : "Most"} of the ways cancel out, so the amplitude is only ${num(up(d) / n)}, with a plus or a minus.` : some === 1 ? `To ${B}, ${W[R]} ${R === 1 ? "way has" : "ways have"} a plus and ${W[Lf]} a minus: ${calc}. They cancel out only in part, so ${B} can still come out.` : some === 2 || n === 8 ? `To ${B}: ${calc}. Here, too, something is left.` : last ? `To ${B}: ${calc}. Apart from the sign, all ${all} amplitudes are the same, so no value is better than the others.` : `To ${B}: ${calc}. No row has only equal signs, and no row has two of each.`;
        }
        add([...(i ? [] : [24, 5]), ...g.flatMap(() => [6, 7, 8])], s, begin + e, (i || early ? "" : "The H gates add the ways up. ") + x, i ? null : Q2);
      });
      // the box: steps times steps
      const m = Math.max(...D.map(up)), top = [...D.keys()].filter(y => up(D[y]) === m), rest = Math.min(...D.map(up)), pct = d => (K === "likely" ? `${num(d * d / n / n)}, so about ` : "") + Math.round(100 * d * d / n / n) + "%"; s.step = "tickets"; s.rows = []; s.tickets = D.map(d => d * d); const Z = D[top[0]];
      const sure = { q: { e: "Mika draws only one ticket. How sure can you be which rope it names?", c: "You measure only once. How sure is the result?" }, opts: opt(["Pure luck: all the ropes are equally likely", "Pure chance: all the values are equally likely"], ["One rope is likely, but not certain", "One value is likely, but not certain"], ["Completely sure"]), a: ["even", "likely", "sure"].indexOf(K),
        why: { sure: { e: "A knot that hasn't moved brings no ticket. So all the tickets in the box name the same rope, and luck has nothing to choose from.", c: "An amplitude of 0 means a chance of 0. Only one value is left, and chance has nothing to choose from." }, even: { e: "All the knots have moved equally far, so every rope gets the same number of tickets.", c: "All the amplitudes are equally large, so every value gets the same chance." }, likely: { e: "The knot that moved furthest brings the most tickets. But the others have moved a little, so they get some, too.", c: "The largest amplitude brings the largest chance. But the others aren't 0, so they have a chance, too." } }[K] };
      add([9, 25], s, early ? "Now new tickets replace the old ones, steps times steps. Every knot has moved one step, and 1 × 1 = 1. So each rope gets one ticket." : K === "even" ? `Now new tickets replace the old ones, steps times steps: 2 × 2 = 4 for every rope. It makes no difference to which side a knot has moved.` : `Now new tickets replace the old ones, steps times steps: ${m} × ${m} = ${m * m} for ${K === "half" ? `each of the ropes ${list(top.map(rope))}` : `rope ${rope(top[0])}`}. ${rest ? `The others have moved ${W[rest]} steps, so they get ${rest * rest} each.` : "The other knots haven't moved, so their ropes get none."}`,
        early ? `The chance of a value is its amplitude squared. Here that's ${n === 4 ? "25%" : "12.5%"} for each one, and a minus makes no difference.` : K === "even" ? `The chance of a value is its amplitude squared: 0.5² = 25%, and (−0.5)² = 25%. A minus makes no difference any more.` : `The chance of a value is its amplitude squared: ${sq(Z / n)} = ${pct(Z)} for ${list(top.map(bits))}. For the others it's ${rest ? `${num(rest / n)}² = ${pct(rest)} each` : "0² = 0"}.`, ["even", "likely", "sure"].includes(K) ? sure : null);
      // the draw: one value comes out
      const luck = (v - .5) / 64, ticket = Math.floor(luck * T) + 1; let acc = 0, got = 0; while (ticket > (acc += D[got] * D[got])) got++;
      s.step = "drawn"; s.drawn = got; s.nth = ticket - acc + D[got] * D[got]; const best = top[0], A = rope(got), draws = `Mika draws number ${ticket} of ${T}, and it says ${A}.`;
      const E = {
        sure: [`${draws} It couldn't say anything else: one pull and one ticket were enough. If he went from door to door and asked about flags, he'd need at least ${W[q + 1]} answers.`, `The measurement gives ${bits(got)}, whatever the random number is. ${!got ? "It has no 1, so no bit counts: the answer is always the same" : got === n - 1 ? `It has a 1 in every place, so ${n === 4 ? "both" : "all three"} bits count` : (L => L.length > 1 ? `The ones in it mark the bits that count: ${list(L)}` : `The 1 in it marks the bit that counts: ${L[0]}`)([...bits(got)].map((b, k) => b === "1" && ["the first", "the second", "the third"][k]).filter(Boolean))}. One question was enough. A normal program needs ${n === 4 ? "three, for example about 00, 01 and 10" : "four, for example about 000, 001, 010 and 100"}.`],
        even: [`${draws} With another number, it could have been any other rope. With these flags, no rope cancels out, so the ticket tells him nothing.`, `The measurement gives ${bits(got)}, and the others were just as likely. With these signs, no value cancels out. Then it's no help that all of them were there at once.`],
        likely: [`${draws} ${got === best ? "That's the best guess" : "That's bad luck"}: ${m * m} of the ${T} tickets name rope ${rope(best)}. One flag doesn't fit, so he can't be sure. Doing it all again a few times helps: which rope comes up most often?`, `The measurement gives ${bits(got)}. ${got === best ? "That's the likely one" : "That's bad luck"}: ${bits(best)} has a chance of about ${Math.round(100 * m * m / n / n)}%. One answer doesn't fit, so you can't be sure. Repeating the whole run helps: which value comes up most often?`],
        half: [`${draws} Four ropes have cancelled out, but the other four have ${m * m} tickets each. So it's luck which one of them he gets.`, `The measurement gives ${bits(got)}. Four values have cancelled out, but the other four are equally likely. So one measurement isn't enough here.`],
        early: [`Mika's second ticket says ${A}, but every other rope was just as likely. Only one person was left at each rope, so nothing could cancel out. The ticket tells him nothing about your rope.`, `The measurement gives ${bits(got)}, and every other value was just as likely. After looking too early, only one way led to each value, so nothing could cancel out.`],
      }[K];
      add(measured(got), s, E[0], E[1]);
      return { value: got, amps: D.map(d => Math.round((early ? (flags.includes(seen) ? -d : d) / Math.sqrt(n) : d / n) * 1000) / 1000) };
    },
    draw(s, { inp, code: C }) {
      const { n, flags } = inp, big = n === 4, q = big ? 2 : 3, early = inp.early === "yes", S = [], bits = x => x.toString(2).padStart(q, "0"), rope = y => "ABCDEFGH"[y], seen = s.seen, solid = "var(--card);fill-opacity:1";
      const cw = big ? 46 : 27.4, x0 = big ? 24 : 20, CX = i => x0 + cw * (i + .5), rh = big ? 44 : 27, y0 = 64, YC = y => y0 + rh * (y + .5), kx = big ? 246 : 273, sx = big ? 9 : 2.9, tx = big ? 293 : 305, u = big ? 9 : 2.4, bottom = y0 + rh * n;
      const ring = (a, b, x, y) => [[a, b], [x, b], [x, y], [a, y]], box = (k, a, b, x, y, more) => S.push({ s: "poly", k, pts: ring(a, b, x, y), ...more }), text = (k, x, y, v, cls) => S.push({ s: "text", k, x, y, v: String(v), cls }), small = (k, x, y, v, cls) => S.push({ s: "dot", k, x, y: y + 9, r: .01, v: String(v), cls });
      const flagged = x => s.step !== "game" && s.step !== "plan" && flags.includes(x), here = x => seen === null || seen === x, plan = s.step !== "game", alone = C && seen !== null, turned = x => flagged(x) && !alone;   // alone: after an early measurement, the code goes on with a plain 1
      // a flag turns the whole column of a house round
      for (let x = 0; x < n; x++) if (turned(x) && here(x)) box("col" + x, CX(x) - cw / 2 + 1, y0 - 1, CX(x) + cw / 2 - 1, bottom, { fill: "var(--acsoft);fill-opacity:1", line: "none" });
      // houses (values before the last gates) and the ticket that is drawn too early
      for (let x = 0; x < n; x++) {
        const f = flagged(x), gone = !here(x), what = { k: "h" + x, tap: "h" + x, cls: gone ? "dim" : f ? "on" : "", lbl: C ? `${bits(x)}: the question says ${flags.includes(x) ? "yes" : "no"}. Press to change it` : `House ${x + 1}, the flag is ${flags.includes(x) ? "up" : "down"}. Press to change it` };
        if (!big) S.push({ s: "poly", pts: ring(CX(x) - 13, 1, CX(x) + 13, 47), fill: `var(--${f && !gone ? "acsoft" : "card"});fill-opacity:1`, ...what });   // eight of them are narrow, so the whole column head can be pressed
        else if (C) S.push({ s: "circle", x: CX(x), y: 19, r: 19, ...what }); else S.push({ s: "pic", pic: "house", x: CX(x), y: 19, r: 28, ...what });
        if (C) { text("b" + x, CX(x), big ? 19 : 14, bits(x)); if (plan) small("n" + x, CX(x), big ? 51 : 33, gone ? "0" : seen === x ? "1" : big ? f ? "−0.5" : "0.5" : f ? "−" : "+"); }
        else { if (!big) S.push({ s: "pic", k: "house" + x, pic: "house", x: CX(x), y: 21, r: 17 }); if (f) S.push({ s: "pic", k: "f" + x, pic: "flag", x: CX(x) + (big ? 12 : 5.5), y: big ? 7 : 11, r: big ? 17 : 11 }); small("n" + x, CX(x), big ? 52 : 37, big ? "house " + (x + 1) : x + 1); }
      }
      S.push({ s: "pic", k: "early", pic: C ? "magnifier" : "ticket", x: big ? 250 : 260, y: 19, r: big ? 26 : 23, tap: "early", lbl: C ? `Measure too early: ${inp.early}. Press to change it` : `Mika draws too early: ${inp.early}. Press to change it`, cls: early ? "on" : "" }); small("e1", big ? 309 : 314, 11, C ? "look early?" : "draws early?"); text("e3", big ? 309 : 314, 25, inp.early);
      if (plan) { small("head1", kx, 52, C ? "amplitude" : "steps"); small("head2", tx + (big ? 18 : 16), 52, C ? "chance" : "tickets"); }
      // the ropes: the arrows show to which side the people pull (in the code view: the signs of the ways)
      const arrow = (x, y, l) => { const a = big ? 14 : 9, b = big ? 2 : 1.6, h = big ? 6 : 4.6, t = big ? 9 : 7, g = l ? -1 : 1; return [[x - g * a, y], [x - g * a, y - b], [x + g * (a - t), y - b], [x + g * (a - t), y - h], [x + g * a, y], [x + g * (a - t), y + h], [x + g * (a - t), y + b], [x - g * a, y + b], [x - g * a, y]]; };
      const sign = (x, y, l) => { const a = big ? 7 : 5, b = big ? 1.5 : 1.2; return l ? [[x - a, y], [x - a, y - b], [x + a, y - b], [x + a, y + b], [x - a, y + b], [x - a, y]] : [[x - a, y], [x - a, y - b], [x - b, y - b], [x - b, y - a], [x + b, y - a], [x + b, y - b], [x + a, y - b], [x + a, y + b], [x + b, y + b], [x + b, y + a], [x - b, y + a], [x - b, y + b], [x - a, y + b], [x - a, y]]; };
      S.push({ s: "line", k: "zero", a: [kx, y0 + 2], b: [kx, bottom - 2], cls: "dim" });
      for (let y = 0; y < n; y++) {
        const yc = YC(y), yr = big ? C ? yc + 6 : yc + 11 : yc + 7, d = s.moved[y] * (alone && flags.includes(seen) ? -1 : 1);
        S.push({ s: "line", k: "rope" + y, a: [C ? kx - n * sx : x0, yr], b: [kx + n * sx + 4, yr], line: "var(--mute)" }); text("r" + y, big ? 12 : C ? 11.5 : 10, yc + 2, C ? bits(y) : rope(y));
        if (plan) for (const l of [0, 1]) { const P = [...Array(n).keys()].filter(x => here(x) && (odd(x & y) ^ turned(x)) === l); if (P.length) S.push({ s: "poly", k: `${l ? "l" : "g"}${y}`, open: true, pts: P.flatMap(x => (C ? sign : arrow)(CX(x), C ? yc + 1 : yr, l)), fill: `var(--${l ? "ink" : "ac"});fill-opacity:1`, line: "none" }); }
        if (plan && big && !C) for (let x = 0; x < n; x++) if (here(x)) S.push({ s: "pic", k: `c${x}${y}`, pic: ["woman", "child", "man", "oldwoman"][x], x: CX(x), y: yc - 8, r: 21 });
        S.push({ s: "circle", k: "k" + y, x: kx + d * sx, y: yr, r: big ? 6 : 4.5, fill: d ? "var(--ac)" : solid, line: "var(--ac)" });
        const did = s.rows.includes(y) || s.tickets || s.step === "drawn" || s.step === "pull" && y < Math.min(...s.rows); if (did) small("d" + y, kx + d * sx, yr - (big ? 15 : 12), C ? num(seen === null ? d / n : Math.sign(d) * (big ? .5 : .354)) : up(d));
        if (s.tickets && s.tickets[y]) {   // as many rows and columns as the knot has moved: the area is the chance
          const w = seen === null ? up(d) : 1, z = seen === null || !C ? w * u : n * u / Math.sqrt(n), top = yc - z / 2; box("t" + y, tx, top, tx + z, yc + z / 2, { fill: "var(--acsoft);fill-opacity:1", line: "var(--ac)", cls: s.drawn === y ? "on" : "" });
          if (big && !C && w > 1) { const g = [], at = (a, b) => g.push([tx + a * u, top + b * u]); for (let j = 0; j <= w; j++) { at(j % 2 ? w : 0, j); at(j % 2 ? 0 : w, j); } for (let j = 0; j <= w; j++) { const x = w % 2 ? j : w - j; at(x, j % 2 ? 0 : w); at(x, j % 2 ? w : 0); } S.push({ s: "poly", k: "grid" + y, open: true, pts: g, line: "var(--ac)", fill: "none" }); if (s.drawn === y) { const i = s.nth - 1, a = tx + i % w * u, b = top + Math.floor(i / w) * u; box("mine", a, b, a + u, b + u, { fill: "var(--ac);fill-opacity:1", line: "var(--ac)" }); } }
          small("q" + y, tx + z + (C ? early && !big ? 20 : 16 : 10), yc, C ? (seen === null ? Math.round(100 * d * d / n / n) : 100 / n) + "%" : w * w); }
        else if (s.tickets) small("q" + y, tx + 8, yc, C ? "0%" : "0");
      }
      if (s.rows.length) S.push({ s: "poly", k: "now", open: true, pts: [...ring(-2, YC(s.rows[0]) - rh / 2, 345, YC(s.rows[s.rows.length - 1]) + rh / 2), [-2, YC(s.rows[0]) - rh / 2], [3, YC(s.rows[0]) - rh / 2]], cls: "on" });
      // Mika behind the tent: all he ever sees
      const yb = bottom + 22; if (!C) S.push({ s: "pic", k: "tent", pic: "tent", x: 18, y: yb, r: 28 }); small("m0", C ? 40 : 76, yb + 4, C ? "measured:" : early ? "Mika's tickets:" : "Mika's ticket:");
      const tick = (k, a, v, cls) => { box("m" + k, a, yb - 13, a + 72, yb + 13, { fill: solid, cls }); text("mv" + k, a + 36, yb, v); };
      if (early) tick(1, C ? 82 : 122, seen === null ? "?" : C ? bits(seen) : "house " + (seen + 1), s.step === "early" ? "on" : ""); tick(2, (C ? 82 : 122) + (early ? 84 : 0), s.drawn === null ? "?" : C ? bits(s.drawn) : "rope " + rope(s.drawn), s.drawn === null ? "" : kind(inp) === "sure" ? "ok" : "on");
      return [
        { t: "scene", k: "ropes", x: [-4, 347], y: [0, yb + 16], down: true, h: yb + 30, mw: 480, can: C ? "Press a value to change the answer" : "Press a house to change its flag", alt: C ? `${n} values, the signs of the ways to each value, and what is measured` : `${n} houses, ${n} ropes, and Mika behind the tent`, shapes: S },
        s.step === "drawn" && { t: "cells", k: "again", more: true, cap: C ? "Twelve runs (shots) with other random numbers" : "If all of this happened twelve more times, he'd draw", items: shots(inp).map((y, i) => ({ k: i, v: C ? bits(y) : rope(y) })) },
      ].filter(Boolean);
    },
    tap(k, s, inp) { if (k === "early") inp.early = inp.early === "yes" ? "no" : "yes"; else { const x = +k[1]; inp.flags = inp.flags.includes(x) ? inp.flags.filter(f => f !== x) : [...inp.flags, x].sort((a, b) => a - b); } return { inp }; },
    goals: [
      { n: { e: "Mika's ticket names rope D for sure, whatever number he draws", c: "The measurement gives 11 for sure (with 2 qubits)" }, hint: { e: "Look along row D. Which houses pull to the left there? A flag turns them round.", c: "Look along row 11. Which values have a minus there? A yes turns the sign." }, how: { e: "Houses 2 and 3 pull left at rope D, so they get the flags. Now all four pull right there, and at every other rope it's two against two.", c: "01 and 10 have a minus in row 11, so they get a yes. Now all four ways to 11 have a plus, and every other value cancels out." }, ok: x => x.end && x.inp.n === 4 && sureOf(x.inp) === 3, by: { inp: start({ flags: [1, 2] }) } },
      { n: { e: "It's rope C for sure again, but this time without a flag on houses 3 and 4", c: "10 comes out for sure again, but this time with a no for 10 and 11" }, hint: { e: "All four only have to agree. Does it matter to which side they pull?", c: "All four signs only have to be the same. Does it matter which sign?" }, how: { e: "The flags are on houses 1 and 2. Now all four pull to the left at rope C. The side doesn't matter: 4 steps still bring 4 × 4 = 16 tickets.", c: "The yes is for 00 and 01. Now all four ways to 10 have a minus. The amplitude is −1, and its square is still 1." }, ok: x => x.end && x.inp.n === 4 && sureOf(x.inp) === 2 && !x.inp.flags.includes(2) && !x.inp.flags.includes(3), by: { inp: start({ flags: [0, 1] }) } },
      { n: { e: "Eight houses and eight ropes: Mika's ticket names rope H for sure", c: "3 qubits: the measurement gives 111 for sure" }, hint: { e: "Set 8 houses first. Then look along row H: which of them pull to the left?", c: "Set 3 qubits first. Then look along row 111: which values have a minus?" }, how: { e: "Houses 2, 3, 5 and 8 pull left at rope H, so they get the flags. Now all eight pull right there, and at each of the other ropes it's four against four.", c: "001, 010, 100 and 111 have a minus in row 111, so they get a yes. Now all eight ways to 111 have a plus, and all other values cancel out." }, ok: x => x.end && x.inp.n === 8 && sureOf(x.inp) === 7, by: { inp: start({ n: 8, flags: [1, 2, 4, 7] }) } },
    ],
    think: ["\"It tries everything at once\" is only half of it. Always ask the second question: <b>what makes the wrong answers cancel out before you look?</b> If nobody can say, don't believe in the gain.", "Keep plus and minus until the very end, and square only then. In a square, the minus is gone.", "In everyday life, one more way to a result makes it more likely. With amplitudes, one more way can make it impossible."],
    life: ["Many pairs of glasses and camera lenses have a very thin layer on them. Light comes back from the front of the layer and from its back, and the two parts nearly cancel out. So you see fewer reflections.", "The known quantum method against RSA and similar keys works like this, too: wrong values cancel out, and what stays leads to the key. That's why browsers and messengers have started to change to new methods.", "Molecules follow the same rules of plus and minus. That's why people hope to calculate new materials and medicines with quantum computers one day."],
    map: [["A house", "A value that the question is asked about (x)"], ["A flag: this house pulls the other way", "The question says yes, and that turns the sign of the amplitude"], ["The plan with the arrows", "The signs of the H gates"], ["A rope", "A value that can come out at the end (y)"], ["Somebody pulls right or left", "One way to this value, with a plus or a minus"], ["How far a knot moves", "The amplitude"], ["The number of tickets", "The chance: the amplitude squared"], ["Mika draws one ticket", "The measurement: one value, and the rest is gone"]],
    limit: "On a real rope, the stronger side would pull the others all the way. Here each person counts for one step. You can watch the ropes, but nobody can watch amplitudes: a measurement shows one value and nothing else. This page works them out with a normal program, which is easy for two or three qubits. Amplitudes can also have other directions than plus and minus (they are complex numbers), and real qubits make errors, so real runs are repeated many times. This puzzle, a form of the Bernstein-Vazirani problem, saves only two or three questions. It's here because you can see the whole trick in it.",
    py: ({ n, flags, early, v }) => `answers, look_early, luck = [${[...Array(n).keys()].map(x => flags.includes(x) ? "True" : "False").join(", ")}], ${early === "yes" ? "True" : "False"}, [${(first(v) + .5) / 64}, ${(v - .5) / 64}]
value = run(answers, look_early, luck)
amps = [(-1) ** yes / len(answers) ** 0.5 for yes in answers]
if look_early:
    seen = measure(amps, luck[0])
    amps = [int(x == seen) for x in range(len(amps))]
RESULT = {"value": value, "amps": [round(a, 3) + 0.0 for a in mix(amps)]}`,
  });
  // the same game twelve more times, with other random numbers
  const shots = inp => { const early = inp.early === "yes", D = early ? Array(inp.n).fill(1) : steps(inp), T = D.reduce((a, d) => a + d * d, 0), L = []; let z = inp.v; for (let i = 0; i < 12; i++) { z = (z * 21 + 17) % 64; let t = Math.floor((z + .5) / 64 * T) + 1, y = 0; while (t > D[y] * D[y]) t -= D[y++] ** 2; L.push(y); } return L; };
})();
