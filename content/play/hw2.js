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
    let q = ask(s, "over", { q: { e: `Mia's ink can't be rubbed out line by line. How does she change ${name} from ${before} to ${val}?`, c: `A filled flash page can't be overwritten. How does the SSD change ${name} from ${before} to ${val}?` }, opts: [{ e: "She wipes that board and writes it all again", c: "It erases that block and writes it all again" }, { e: `She can't: it stays ${before} until the evening`, c: "It refuses the write" }, { e: `She writes ${name} ${val} on a free line somewhere else`, c: `It puts ${name} ${val} in a free page somewhere else` }], a: 2, why: { e: "A free line is much less work than wiping a whole board. She only has to remember which line counts now.", c: "Writing out of place is much cheaper than erasing a whole block for one page. The table at remembers which page counts." } });
    if (s.blocks[s.open].length === 4) {
      s.open = s.blocks.findIndex(b => !b.length); const full = [0, 1, 2].filter(b => b !== s.open), live = b => s.blocks[b].filter((_, p) => isLive(s, b, p)), C = full.map(b => live(b).length), old = C[1] < C[0] ? full[1] : full[0], tie = C[0] === C[1], keep = live(old), gone = 4 - keep.length;
      s.old = old;
      add([14, 15, 16, 21, 22, 23, 24], s, `Mia has to write ${name} ${val}, but only one empty board is left, and she needs it to tidy up. ${tie ? `Boards ${full[0] + 1} and ${full[1] + 1} both have ${n1(keep.length, "line")} that still ${keep.length === 1 ? "counts" : "count"}, so she takes the first to wipe it.` : `She picks board ${old + 1} to wipe, where the fewest lines still count: ${keep.length || "none at all"}.`}`,
        `Block ${s.open} is the last empty one, so ${code("collect()")} must free another. ${tie ? `Blocks ${full[0]} and ${full[1]} both hold ${n1(keep.length, "live page")}, and ${code("min()")} takes the first.` : `It picks block ${old}: ${n1(keep.length, "live page")} there, so ${keep.length ? "the least" : "nothing"} to copy.`}`, q); q = null;
      if (keep.length) {
        const q2 = ask(s, "copy", { q: { e: `Board ${old + 1} can only be wiped as a whole. What has to happen first?`, c: `Block ${old} can only be erased as a whole. What has to happen first?` }, opts: [{ e: `${and(keep.map(x => N[x.i]))} must be written on another board`, c: `Its live pages must be written elsewhere: ${keep.length}` }, { e: "Nothing: Mia knows the numbers by heart", c: "Nothing: the old pages stay readable" }, { e: `All 4 lines must be copied`, c: `All 4 pages must be copied` }], a: 0, why: { e: "The crossed-out lines may go, but the others still count. Wiping them would lose them.", c: "Stale pages may vanish. The live ones are the only copy, so they have to be moved before the erase." } });
        s.pages = []; for (const x of keep) put(s, x.i, x.v);
        add([25, 17, 18, 19], s, `First she copies ${and(keep.map(x => N[x.i]))} to board ${s.open + 1}, because ${keep.length === 1 ? "that line still counts" : "those lines still count"}. ${keep.some(x => x.i === i) ? `Even ${name} ${before}, because ${val} isn't written yet. ` : ""}Nobody asked for this: it's extra writing, only to make room.`,
          `${code("collect()")} writes ${n1(keep.length, "live page")} into block ${s.open}. The computer didn't ask for ${keep.length === 1 ? "this write" : "these writes"}: this is <b>write amplification</b>.`, q2);
      }
      L.copied = keep.length; s.blocks[old] = []; s.wiped++; s.pages = [];
      add([26], s, `Now nothing on board ${old + 1} is needed any more. One wipe, and all its lines are free. Boards don't like that: each wipe wears them out a little.`, `Now block ${old} can be erased, all 4 pages at once. Each erase wears the cells a little, and that limits how long an SSD lives.${gone === 4 ? " Here it cost no copying." : ""}`);
      s.old = null;
    }
    const [ob, op] = s.where[i]; s.pages = []; put(s, i, val); const last = s.blocks[s.open].length;
    add([17, 18, 19], s, `Mia writes ${name} ${val} on the next free line, on board ${s.open + 1}. ${s.host > 1 ? `The old one on board ${ob + 1} fades. ${last === 4 ? "This board is full now." : "Faded lines are waste, and the waste is growing."}` : `The old ${name} ${before} on board ${ob + 1} doesn't count any more, but it still takes up a line.`}`,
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
    story: { e: "Ben and Mia both keep the number of children in each club. Ben has pencil signs along a corridor and walks. Mia sees three boards at once, but her ink can't be rubbed out line by line: a board is wiped as a whole or not at all.", c: "A hard disk moves a <b>head</b> to the right track. An SSD reads any <b>page</b> without moving, but can't overwrite a page: it can only erase a whole <b>block</b>. Both get the same jobs." },
    start: { n: 6, first: ["r5", "r0", "w2", "w5", "w2"] },
    inputs: [{ k: "n", n: { e: "Clubs", c: "Items stored" }, t: "range", min: 4, max: 6, step: 1 }],
    tries: [
      { n: { e: "More room for Mia", c: "A drive with more free space" }, inp: { n: 4, first: ["w0", "w1", "w0", "w3", "w0"] } },
      { n: { e: "Always the same club", c: "One hot item" }, inp: { n: 6, first: ["w3", "w3", "w3", "w3", "w3"] } },
    ],
    random(r) { const n = 4 + Math.floor(r() * 3); return { n, first: Array.from({ length: 5 }, () => (r() < .35 ? "r" : "w") + Math.floor(r() * n)) }; },
    hint: { e: "Press a sign to ask for its number. Press a club in the last row when one more child joins.", c: "Press a track to read it, or an item in the last row to write it. Both drives do the job." },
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
      add([6, 7, 8, 9], s, `Both know the same ${s.n} numbers. Ben stands at the first sign. Mia keeps one board empty, and you will see why she needs it.`, `The same ${s.n} items on both drives. The head is on track 0. On the SSD one block stays empty, because ${code("collect()")} needs a place to copy to.`);
      for (const k of inp.first) press(s, k[0] + Math.min(+k.slice(1), s.n - 1), add);
      clear(s); s.done = true;
      const X = s.written - s.host;
      add(null, s, `So far Ben walked ${n1(s.moved, "sign")}. ${s.host ? `Mia was asked to write ${n1(s.host, "number")} and wrote ${s.written}` : "Mia had nothing to write"}${X ? `, because ${X} had to be copied out of the way` : s.host ? ", nothing extra" : ""}. Now you: press a sign or a club.`, `The head moved ${n1(s.moved, "track")}. ${s.host ? `The SSD was asked for ${n1(s.host, "write")} and did ${s.written}` : "The SSD wrote nothing"}${X ? `, a write amplification of ${+(s.written / s.host).toFixed(1)}` : s.host ? ", nothing extra" : ""}. Now you: press a track or an item.`,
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
        { t: "graph", h: 84, mw: 440, cap: code ? "Hard disk. Press a track to read it" : "Ben's corridor. Press a sign to ask", alt: code ? "The head and the tracks" : "Ben and the signs along the corridor",
          nodes: L.map((x, i) => ({ k: "t" + i, x: X(i), y: 62, v: `${x} ${s.val[i]}`, box: true, bw: 55, tap: "r" + i, lbl: `${code ? "Read" : "Ask for"} ${x}`, cls: s.now === i ? "on" : "" })).concat({ k: "head", x: X(s.head), y: 17, v: code ? "head" : "Ben", box: true, bw: 46, cls: "seen" }), edges: [{ a: "head", b: "t" + s.head }] },
        { t: "grid", cap: code ? "SSD: 3 blocks of 4 pages. Faded: stale" : "Mia's three boards. Faded: out of date", rows: code ? [0, 1, 2] : [1, 2, 3],
          cells: s.blocks.map((B, b) => [0, 1, 2, 3].map(p => { const x = B[p]; if (!x) return { v: "", cls: "" }; const hot = s.pages.includes(b + "," + p); return { v: `${N[x.i]} ${x.v}`, cls: hot ? "on" : !isLive(s, b, p) ? "dim" : s.old === b ? "wait" : "" }; })) },
        { t: "grid", cap: code ? "Press an item to write it with 1 more" : "One more child joins a club: press it", cells: [L.map((x, i) => ({ v: x, tap: "w" + i, lbl: code ? `Write ${x} with 1 more` : `One more child joins ${x}` }))] },
        { t: "vars", items: code ? [["head moved", s.moved], ["asked", s.host], ["written", s.written], ["erases", s.wiped]] : [["Ben walked", s.moved], ["Mia: asked", s.host], ["wrote", s.written], ["wiped", s.wiped]] },
      ];
    },
    goals: [
      { n: { e: "Make Ben walk 20 signs with only four questions in a row", c: "Move the head 20 tracks with four reads in a row" }, ok: x => { const L = x.s.log.slice(-4); return L.length === 4 && L.every(e => e.k === "r" && e.mine) && L.reduce((a, e) => a + e.d, 0) >= 20; }, by: { acts: ["r0", "r5", "r0", "r5", "r0"] } },
      { n: { e: "Let three children join in a row: Ben never moves, but Mia must wipe a board", c: "Three writes in a row: the head doesn't move, but the SSD must erase a block" }, ok: x => { const L = x.s.log.slice(-3); return L.length === 3 && !!x.acts.length && L.every(e => e.k === "w" && e.mine && !e.d) && L.some(e => e.copied !== null) && x.s.old === null; }, by: { acts: ["w2", "w2", "w2", "w2", "w2"] } },
      { n: { e: "Let Mia wipe a board without copying a single line first", c: "Erase a block that has no live page left" }, ok: x => x.s.log.some(e => e.copied === 0), by: { inp: { n: 4, first: ["w0", "w1", "w2", "w3", "w0"] } } },
    ],
    think: ["Ask <b>what has to move</b>. If something travels, put things that are used together next to each other.", "Ask how small a change can be. If one tiny change means redoing a big piece, collect many changes and do them together.", "Leave some free space. With room to spare, tidying up is quick; when it's nearly full, you mostly move things around."],
    life: ["Hard disks are cheap for their size, so they're used for backups and large archives. The system drive of a new laptop is almost always an SSD.", "Many databases add each change to the end of a log file. On a hard disk that saves head movement, and on an SSD it means less copying.", "Photos on a phone are kept in flash memory, the same kind that is in an SSD."],
    map: [["Ben walking along the corridor", "The head seeking a track: <code>seek()</code>"], ["A sign in pencil", "A track, which can be overwritten in place"], ["A line on Mia's board", "A flash page"], ["A whole board", "A block, the smallest thing that can be erased"], ["Knowing which line counts now", "The table <code>at</code>, in the flash translation layer"], ["A faded line", "A stale page"], ["Copying lines, then wiping", "Garbage collection: <code>collect()</code>"]],
    limit: "This is a small model that counts moves, not seconds. A real disk also has to wait until the right spot spins past the head. Reading an SSD isn't free either, only much faster. Real blocks have hundreds of pages, and the drive also spreads the erases evenly over its blocks.",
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
  const IMG = { mixed: "........" + "..o...o." + "oooooooo" + "oooo.ooo", rows: "........" + "........" + "oooooooo" + "oooooooo", check: "o.o.o.o." + ".o.o.o.o" + "o.o.o.o." + ".o.o.o.o" };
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
    story: { e: "Two copies of a picture of 32 tiles must be repainted. Kim is alone and needs 1 minute for a tile. In the other room 8 children need 4 minutes, but they paint a whole row at once: one voice tells all of them what to do.", c: "A CPU core is fast but does one pixel after another. A GPU has many slow <b>lanes</b>, and a group of them (a <b>warp</b>) runs the same instruction at the same time. When does that win?" },
    start: mk("if", pic("mixed")),
    inputs: [
      { k: "rule", n: { e: "The rule", c: "Work per pixel" }, t: "pick", opts: [["same", { e: "All tiles lighter", c: "Same for all" }], ["if", { e: "Dark darker, light lighter", c: "Branch: if dark" }], ["chain", { e: "Mix with the tile before", c: "Needs pixel i - 1" }]] },
      { k: "lit", n: { e: "Light tiles per row", c: "Light pixels per warp" }, t: "list", max: 20 },
    ],
    // new numbers of light tiles: flip as few tiles as possible, from the right
    fix(inp, key) { if (key === "lit" && okLit(inp.lit)) { const now = litOf(inp.img); for (let r = 0; r < 4; r++) for (let c = 7; c >= 0 && now[r] !== inp.lit[r]; c--) { const i = r * 8 + c, light = inp.img[i] > 4; if (light === now[r] > inp.lit[r]) { inp.img[i] = 9 - inp.img[i]; now[r] += light ? -1 : 1; } } } return inp; },
    check: n => !okLit(n.lit) ? "Type four whole numbers from 0 to 8, one for each row, such as 0, 2, 8, 7." : Array.isArray(n.img) && n.img.length === 32 && n.img.every(v => Number.isInteger(v) && v >= 2 && v <= 7) ? "" : "Choose a picture with 32 tiles.",
    tries: [
      { n: { e: "One rule for all", c: "Same work for all" }, inp: mk("same", pic("mixed")) },
      { n: { e: "Everybody needs the tile before", c: "Each pixel needs the last one" }, inp: mk("chain", pic("mixed")) },
      { n: { e: "Same in each row", c: "Same in each warp" }, inp: mk("if", pic("rows")) },
      { n: { e: "Chessboard", c: "Every warp diverges" }, inp: mk("if", pic("check")) },
    ],
    random(r) { const k = r(), img = Array.from({ length: 32 }, () => r() < k ? 2 + Math.floor(r() * 3) : 5 + Math.floor(r() * 3)); return mk(["same", "if", "if", "chain"][Math.floor(r() * 4)], img); },
    hint: { e: "Press a tile to change it from dark to light or back. Then look at the time.", c: "Press a pixel to change it from dark to light or back. Then compare the times." },
    code: inp => src(inp.rule),
    run({ rule, img }, add) {
      const im = img.slice(), lanes = Array.from({ length: LANES }, () => []), s = { im, lanes, t: 0, row: null, work: [], split: 0, done: false }, asked = {};
      const once = (k, q) => asked[k] ? null : (asked[k] = 1, q), kim = () => Math.min(32, s.t), call = (work, idle) => { for (const c of work) lanes[c].push([s.t, 1]); for (const c of idle) lanes[c].push([s.t, 0]); s.t += SLOW; };
      add([4], s, rule === "same" ? "Every tile must get lighter, no matter what it looks like now. Kim starts at the first tile, and the 8 children stand at the first row." : rule === "if" ? "The picture looks dull. Dark tiles must get darker and light tiles lighter. So the children have to look at their tile before they know what to do." : "Each tile gets the colour half-way between itself and the <b>finished</b> tile before it. That makes a soft picture.",
        rule === "same" ? `Every pixel gets ${code("+= 2")}, whatever its value. No pixel needs to know about another one. The GPU takes one warp of 8 pixels at a time.` : rule === "if" ? `A <b>branch</b>: pixels below 5 get darker, the others lighter. Which way a lane goes depends on its own data.` : `${code("image[i]")} is computed from ${code("image[i - 1]")}, and that one must be finished first. This is a <b>dependency</b>.`);
      if (rule === "same") for (let r = 0; r < 4; r++) {
        s.row = r; s.work = [0, 1, 2, 3, 4, 5, 6, 7]; call(s.work, []); for (let c = 0; c < 8; c++) im[r * 8 + c] += 2;
        add([5, 6, 7, 8, 9], s, r === 0 ? "\"Everybody: lighter!\" One call is enough for the whole row. Each child is slower than Kim, but 8 tiles get done in 4 minutes." : r === 1 ? `Again one call, and nobody stands about. By now Kim has done ${n1(kim(), "tile")}, the children ${(r + 1) * 8}.` : r === 2 ? "Nobody has to know what the child next to them is doing. That's why they can all work at once." : "The last row. The same simple job many times over is exactly what a big slow group is good at.",
          r === 0 ? `One instruction, 8 pixels. A lane needs ${code("SLOW")} = 4 ticks where the CPU needs 1, but 8 of them work together.` : r === 1 ? `No lane is idle. After ${s.t} ticks the CPU has done ${n1(kim(), "pixel")} and the GPU ${(r + 1) * 8}.` : r === 2 ? `The pixels are independent, so the ${code("for i in warp")} loop can really run in one go.` : "All 32 pixels in 4 instructions. A real picture has millions of pixels and a real GPU thousands of lanes, so the gap gets much wider.",
          r === 1 ? once("two", { q: { e: "The first row took 4 minutes. How long will it take the 8 children to paint two rows?", c: "One warp took 4 ticks. What is time after two warps?" }, opts: ["32", "8", "4"], a: 1, why: { e: "One call takes 4 minutes, for one tile or for eight. Two rows need two calls.", c: "Time grows with the number of warps, not with the number of pixels in them." } }) : null);
      }
      else if (rule === "if") for (let r = 0; r < 4; r++) {
        const D = [], L = []; for (let c = 0; c < 8; c++) (im[r * 8 + c] < 5 ? D : L).push(c);
        const both = D.length && L.length, few = Math.min(D.length, L.length); s.row = r;
        if (both) s.split++;
        for (const [W, O, w, ch] of [[D, L, "dark", -2], [L, D, "light", 2]]) if (W.length) {
          const first = w === "dark", q = both && first ? (few === 1 ? once("one", { q: { e: `In row ${r + 1} only one tile is different from the rest. How much longer does this row take because of it?`, c: `In warp ${r} only one pixel goes the other way. What does that cost?` }, opts: [{ e: "Nothing: it's only one tile", c: "Nothing: it's one lane of 8" }, { e: "Half a minute", c: "An eighth of an instruction" }, { e: "4 minutes, a whole extra call", c: "A whole extra pass of 4 ticks" }], a: 2, why: { e: "The call for that one child takes as long as a call for all. The other seven can only wait.", c: "The other path has to run even for a single lane, with the other seven switched off." } })
            : once("mix", { q: { e: `Row ${r + 1} has ${n1(D.length, "dark tile")} and ${n1(L.length, "light tile")}. The row before took one call. What happens now?`, c: `Warp ${r}: ${D.length} dark, ${L.length} light. How do the 8 lanes run the branch?` }, opts: [{ e: "Each child does their own thing at the same time", c: "Each lane takes its own path at the same time" }, { e: "Two calls, one after the other", c: "Both paths run, one after the other" }, { e: "Kim comes over and helps", c: "The CPU takes over this warp" }], a: 1, why: { e: "There's only one voice, and it can call only one thing at a time. While some paint, the others wait.", c: "A warp has one stream of instructions. When its lanes disagree, it runs each path in turn and switches the other lanes off." } })) : null;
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
        g < 32 ? `The children took ${min(g)}, Kim takes 32. ${rule === "same" ? "All follow one simple rule and nobody needs a neighbour. Now try a different rule." : s.split ? `They're ${more} times as fast, but each mixed row cost them an extra call. Press tiles so that fewer rows are mixed.` : "No row was mixed, so they were never waiting. Now press one single tile and look at the time."}` : g === 32 ? "The children took 32 minutes, exactly as long as Kim alone. Every row was mixed, and their whole lead is gone. Press tiles so that a row has only one kind." : `The children took ${min(g)}, Kim takes 32. More hands don't help when each has to wait for the one before. Try another rule.`,
        g < 32 ? `${code("gpu()")} returns ${g}, ${code("cpu()")} returns 32: ${more} times as fast.${rule === "same" ? " Independent pixels and one instruction for all: that's data-parallel work." : s.split ? ` ${n1(s.split, "warp")} diverged and ran both paths. Press pixels to change that.` : " No warp diverged. Press one single pixel and watch the time."}` : g === 32 ? `Both return 32. Every warp ran both paths, so half of all lanes were wasted. Press pixels so that a warp agrees.` : `${code("gpu()")} returns ${g}, ${code("cpu()")} returns 32. Sequential work needs one fast core, not many slow ones. Try other work per pixel.`,
        rule === "same" ? null : rule === "chain" ? { q: { e: "What if there were 100 children instead of 8, just as slow?", c: "What if the GPU had 100 lanes instead of 8?" }, opts: [{ e: "It would take just as long", c: "The time stays the same" }, { e: "They would beat Kim easily", c: "It would beat the CPU" }, { e: "They would need half the time", c: "The time would halve" }], a: 0, why: { e: "Only one tile is ready at any moment. The extra 92 would only watch.", c: "Only one pixel is ready at any moment, so more lanes only means more idle lanes." } } : null);
      return [g, 32, im.slice()];
    },
    draw(s, { inp, code }) {
      const max = Math.max(32, inp.rule === "chain" ? 128 : 36), t = Math.min(32, s.done ? 32 : s.t);
      const glue = L => { const o = []; for (const [a, w] of L) { const z = o[o.length - 1]; if (z && !w && !z.w && z.b === a) z.b = a + SLOW; else o.push({ a, b: a + SLOW, w }); } return o.map((x, i) => ({ a: x.a, b: x.b, cls: x.w ? "on" : "wait", k: i })); };
      const rows = [0, 1, 2, 3].map(r => s.im.slice(r * 8, r * 8 + 8).map(v => SHADE[Math.min(9, Math.max(0, v))]));
      return [
        { t: "pixels", mw: 380, tap: true, cap: code ? "One warp per row. Press a pixel" : "The children's picture. Press a tile", alt: `32 tiles. Light ones per row: ${inp.lit.join(", ")}`, rows, mark: s.row === null ? [] : s.work.map(c => [c, s.row]) },
        { t: "time", mw: 440, left: 52, rh: 18, tick: max > 40 ? 16 : 4, max, now: s.done ? null : s.t, cap: code ? "Ticks. Filled: working. Dashed: idle" : "Minutes. Filled: painting. Dashed: waiting", alt: "Who works when", lanes: [{ n: code ? "CPU" : "Kim", bars: t ? [{ a: 0, b: t, cls: "seen" }] : [] }].concat(s.lanes.map((L, i) => ({ n: code ? "lane " + i : "Child " + (i + 1), bars: glue(L) }))) },
        { t: "vars", items: [[code ? "cpu()" : "Kim", `${t} of 32 done`], [code ? "gpu() time" : "Children", code ? s.t : min(s.t)]] },
      ];
    },
    tap(k, s, inp, xy) { if (k !== "pixels" || !xy) return; const x = Math.max(0, Math.min(7, Math.floor(xy[0]))), y = Math.max(0, Math.min(3, Math.floor(xy[1]))), i = y * 8 + x; inp.img[i] = 9 - inp.img[i]; inp.lit = litOf(inp.img); return { inp }; },
    goals: [
      { n: { e: "\"Dark darker, light lighter\": take away the children's whole lead with 4 light tiles or fewer", c: "With the branch: gpu() returns 32, with 4 light pixels or fewer" }, ok: x => x.end && x.inp.rule === "if" && x.s.t === 32 && x.inp.img.filter(v => v > 4).length <= 4, by: { inp: mk("if", pic("mixed").map((v, i) => i % 9 === 0 ? Math.max(v, 9 - v) : Math.min(v, 9 - v))) } },
      { n: { e: "The same rule with 8 dark tiles or more, and 8 light or more: get the children done in 16 minutes", c: "With the branch, 8 dark or more and 8 light or more: get gpu() down to 16" }, ok: x => { const L = x.inp.img.filter(v => v > 4).length; return x.end && x.inp.rule === "if" && x.s.t === 16 && L >= 8 && L <= 24; }, by: { inp: mk("if", pic("rows")) } },
      { n: { e: "Find a job at which one quick painter beats all eight children", c: "Find work for which the CPU beats the GPU" }, ok: x => x.end && x.s.t > 32, by: { inp: mk("chain", pic("mixed")) } },
    ],
    think: ["Ask <b>\"does this piece need the result of another piece?\"</b> If not, any number of hands can help. If yes, they queue up.", "Ask <b>\"do all pieces need the same steps?\"</b> A group that follows one voice loses time whenever its members need different things.", "Sort first, then work: put things that need the same treatment into one group.", "Count the way there too. For a small job, carrying the data to the GPU and back can take longer than the job itself."],
    life: ["Games: each pixel on the screen gets its colour many times a second, and most pixels don't need each other.", "Training AI models is mostly multiplying large tables of numbers, the same small steps many millions of times.", "Moving through a menu or reading a file with many special cases stays on the CPU: short, different, one after another."],
    map: [["Kim, quick and alone", "A CPU core"], ["One of the 8 children", "A GPU lane (a thread)"], ["The 8 children together", "A warp"], ["One voice for all", "One instruction for the whole warp (SIMT)"], ["Two calls for a mixed row", "Branch divergence"], ["Needing the finished tile before", "A dependency between pixels"]],
    limit: "The numbers 8, 4 and 32 are chosen to be easy to follow, not measured. A real NVIDIA warp has 32 lanes, and a GPU runs thousands of lanes at once. A real CPU has several cores that each handle a few numbers at a time too. The time to copy the picture to the GPU is left out here.",
    py: ({ img }) => `a, b = ${JSON.stringify(img)}, ${JSON.stringify(img)}\nt = gpu(a)\nu = cpu(b)\nassert a == b\nRESULT = [t, u, a]`,
  });
})();
// ==== hw.embedded ====
// A thermostat: a tiny computer that looks, decides, switches and sleeps, for ever. One limit makes the switch click all the time, two limits calm it down.
(() => {
  const END = 20, UP = 4, DOWN = 3, OPEN = 3, FIRST = 202, WLEN = 4;   // tenths of a degree per minute; the window stays open for WLEN minutes
  const deg = t => (t / 10).toFixed(1), n1 = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`, code = t => `<code>${t}</code>`, rawOf = t => Math.round((t / 10 + 50) * 65535 / 330), T10 = x => Math.round(x * 10);
  const open = (w, m) => w > 0 && m >= w && m < w + WLEN;
  const S0 = { low: 20, high: 20, wait: 1, win: 0 };

  PLAY({
    id: "hw.embedded",
    name: { e: "The little box that keeps a room warm", c: "A thermostat on a microcontroller" },
    story: { e: "Behind the white box on the wall is a very small computer with one job. It looks at the thermometer, switches the heater on or off, takes a nap, and starts again. You decide at which temperatures it switches.", c: "A microcontroller reads a sensor on one <b>pin</b>, decides, and drives a relay on another pin. Then it sleeps. This loop never ends. You set <code>LOW</code>, <code>HIGH</code> and <code>WAIT</code>." },
    start: S0,
    inputs: [
      { k: "low", n: { e: "Heater on below", c: "LOW" }, t: "range", min: 18, max: 22, step: .5, fmt: (v, c) => (+v).toFixed(1) + (c ? "" : "°") },
      { k: "high", n: { e: "Heater off above", c: "HIGH" }, t: "range", min: 18, max: 22, step: .5, fmt: (v, c) => (+v).toFixed(1) + (c ? "" : "°") },
      { k: "wait", n: { e: "Looks every", c: "WAIT" }, t: "range", min: 1, max: 5, step: 1, fmt: (v, c) => c ? String(v) : n1(+v, "minute") },
      { k: "win", n: { e: "Window opens at", c: "Window opens at" }, t: "range", min: 0, max: 16, step: 1, fmt: v => +v ? "minute " + v : "never" },
    ],
    fix(inp, key) { if (inp.low > inp.high) { if (key === "low") inp.high = inp.low; else inp.low = inp.high; } return inp; },
    check: n => n.low <= n.high ? "" : "The heater must go on at a lower temperature than it goes off.",
    tries: [
      { n: { e: "Two limits", c: "A gap: 19 and 21" }, inp: { low: 19, high: 21, wait: 1, win: 0 } },
      { n: { e: "Somebody opens the window", c: "A window opens" }, inp: { low: 19.5, high: 20.5, wait: 1, win: 6 } },
      { n: { e: "It naps too long", c: "WAIT is too long" }, inp: { low: 19.5, high: 20.5, wait: 5, win: 3 } },
    ],
    random(r) { const n = k => Math.floor(r() * k), a = 18 + n(9) / 2, b = 18 + n(9) / 2; return { low: Math.min(a, b), high: Math.max(a, b), wait: 1 + n(5), win: n(17) }; },
    hint: { e: "Press the chart to open the window for 4 minutes at that moment. Press the same minute again to keep it closed.", c: "Press the chart to open a window for 4 minutes at that moment. The program isn't told: it only sees the temperature." },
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
      const look = () => { s.read = s.T; s.looks.push(s.t); temps.push(s.T / 10); const was = s.on, cold = s.T < lo, warm = s.T > hi; if (cold) s.on = true; else if (warm) s.on = false; pins.push(+s.on); if (s.on !== was) s.clicks++; const ran = s.t - since; if (s.on && !was) since = s.t; return { ran, t: s.t, T: s.T, was, on: s.on, cold, warm, l: [15, 9, 10, 16].concat(cold ? [17] : warm ? [18, 19] : [18], [20, 21]) }; };
      add([13], s, `The box has just got power, and the heater is off. It has no screen and no other programs. ${one ? `Its rule: heater on below ${deg(lo)}°, off above ${deg(hi)}°.` : `Its rules: heater on below ${deg(lo)}°, off above ${deg(hi)}°, and in between leave it alone.`}`,
        `Power on, and ${code("main()")} starts. No operating system, just this one program. ${code("heating")} is ${code("False")}: the only thing it remembers from one round to the next.`);
      let quiet = [], bunch = [], singles = 0, waves = 0, since = 0;
      const flush = q => {
        if (quiet.length) {
          const a = quiet[0], b = quiet[quiet.length - 1], n = quiet.length, mid = !a.cold && !a.warm && !b.cold && !b.warm, air = quiet.some(x => open(win, x.t)) && once("air", 1), more = once("rest", 1);
          add(quiet.flatMap(x => x.l), s, n === 1 ? `Minute ${a.t}: ${deg(a.T)}°. ${mid ? (one ? "Neither below nor above, so nothing changes." : `Between the two limits, so the heater stays ${a.on ? "on" : "off"}, whatever it was doing.`) : `The heater is ${a.on ? "on" : "off"} already, and that's right.`} The box goes back to its nap.` : `${n} more looks, up to minute ${b.t}, and nothing to do. ${b.on ? "The heater stays on" : "The heater stays off"}: the last reading was ${deg(b.T)}°.${air ? " Somebody opened the window, but the box can't know that. It only sees the numbers." : ""}`,
            n === 1 ? `${code("temp")} is ${deg(a.T)}. ${mid ? `Neither test is true, so ${code("heating")} keeps its value: ${a.on ? "True" : "False"}.` : `${code("heating")} was ${a.on ? "True" : "False"} already, so writing it again changes nothing.`} The pin stays at ${+a.on}.` : `${n} rounds of the loop, and the pin stays at ${+b.on}. ${air ? "The window opened, but the program only sees what that does to <code>temp</code>." : more ? "The CPU was asleep nearly all of that time, which saves a lot of energy." : `The last <code>temp</code> was ${deg(b.T)}.`}`, q);
          quiet = [];
        }
        if (bunch.length) {
          const n = bunch.length, c = bunch.filter(x => x.on !== x.was).length, b = bunch[n - 1], many = one && c * 2 > n, w = Math.min(waves++, 2);
          add(bunch.flatMap(x => x.l), s, `${n} more ${n === 1 ? "look" : "looks"}, up to minute ${b.t}: the switch clicked ${n1(c, "more time")}. ${many ? [`The room is always close to ${deg(lo)}°, so nearly every look brings a new decision.`, "Nothing is broken: the box does exactly what its rule says.", "It would go on like this day and night."][w] : one ? "With a single limit there is no temperature at which the box leaves things alone for long." : "The two limits are close together, so the room soon runs into the other one."}`, `${n1(n, "round")} of the loop, and the pin changed ${n1(c, "time")}. ${many ? [`With ${code("LOW == HIGH")} almost any reading is either too low or too high.`, "The program is correct. The two numbers in it are a bad choice.", "The loop has no end, so neither do the clicks."][w] : one ? `With ${code("LOW == HIGH")} there is no gap in which the pin can rest.` : "The gap is small compared with what the heater does in one round."}`, q);
          bunch = [];
        }
      };
      while (s.t < END) {
        const x = look(), click = x.on !== x.was;
        if (x.t === 0) {
          s.on = x.was; if (click) s.clicks--; add([15, 9, 10], s, `The box looks at the thermometer: ${deg(x.T)}°. This is all it knows about the room. It can't see who is there, or whether a window is open.`, `The sensor gives a voltage, and the ADC turns it into a number: ${rawOf(x.T)} of 65535. ${code("read_temp()")} makes ${deg(x.T)} °C out of it.`);
          s.on = x.on; if (click) s.clicks++; add(x.l.slice(3), s, `${x.cold ? `That's below ${deg(lo)}°, so the heater goes on.` : x.warm ? `That's above ${deg(hi)}°, so the heater stays off.` : "No limit is crossed, so the heater stays off."} Then the box sleeps for ${n1(wait, "minute")}, because a room doesn't change in a second.`, `${x.cold ? code("temp &lt; LOW") + " is true, so the pin goes to 1 and the relay switches the heater on." : x.warm ? code("temp &gt; HIGH") + " is true, so the pin stays at 0." : "Neither test is true, so the pin stays at 0."} ${code("sleep()")} lets the chip rest until the next round.`);
          nap(); continue;
        }
        if (click && singles < (one ? 4 : 8)) {
          let q = null; const last = singles === 0;
          if (quiet.length) { const keepS = [s.read, s.on, s.clicks]; s.looks.pop(); const p = quiet[quiet.length - 1]; s.read = p.T; s.on = x.was; s.clicks--; flush(); [s.read, s.on, s.clicks] = keepS; s.looks.push(x.t); }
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
            if (quiet.length) { const r = s.read; s.looks.pop(); s.read = quiet[quiet.length - 1].T; flush(); s.read = r; s.looks.push(x.t); }
            quiet.push(x); flush(once("mid", { q: { e: `The heater is on, and the thermometer now says ${deg(x.T)}°. It isn't below ${deg(lo)}°, and it isn't above ${deg(hi)}°. What does the box do?`, c: `heating is True, and temp is ${deg(x.T)}, between LOW and HIGH. What happens to the pin?` }, opts: [{ e: "Heater off: it isn't too cold any more", c: "It goes to 0, because temp < LOW is false" }, { e: "It switches off and on again", c: "It goes to 0 and back to 1" }, { e: "Nothing: the heater stays on", c: "It stays at 1" }], a: 2, why: { e: "Between the limits the box simply goes on with what it was doing. That's what keeps it from clicking all the time.", c: "Neither branch runs, so heating keeps its old value. This memory is called hysteresis." } }));
          } else quiet.push(x);
          if (quiet.length >= 6) flush();
        }
        nap();
      }
      flush();
      const V = s.path.map(p => p[1]), mn = Math.min(...V), mx = Math.max(...V); s.done = true;
      const tip = one ? { e: "Now pull the two limits apart and count again.", c: "Now move LOW and HIGH apart and count again." } : wait >= 4 ? { e: "Now let it look more often.", c: "Now make WAIT shorter." } : win ? { e: "Now press another minute in the chart.", c: "Now press another minute in the chart." } : { e: "Now press the chart to open the window.", c: "Now press the chart to open a window." };
      add(null, s, `20 minutes: ${n1(s.clicks, "click")}, and the room was between ${deg(mn)}° and ${deg(mx)}°. ${s.clicks > 7 ? "A switch that clicks this often wears out soon." : mx - mn > 25 ? "Few clicks, but the room gets uncomfortable." : "The switch had an easy time."} ${tip.e}`, `${n1(s.clicks, "relay click")} in ${n1(temps.length, "round")}, ${deg(mn)} to ${deg(mx)} °C. In a real device the loop goes on for years. ${tip.c}`,
        one && s.clicks > 7 ? { q: { e: "The switch clicks nearly every minute. What would stop that and still keep the room warm?", c: "The relay switches nearly every round. What would stop that and still keep the room warm?" }, opts: [{ e: "Looking at the thermometer far more often", c: "A much shorter WAIT" }, { e: "One limit for \"on\" and a higher one for \"off\"", c: "A HIGH that is above LOW" }, { e: "A stronger heater", c: "A stronger heater on the relay" }], a: 1, why: { e: "With some room between the limits, it takes a while to get from one to the other. Looking more often only makes it click more often.", c: "The gap is called hysteresis: the temperature has to cross all of it before the pin changes again." } } : null);
      return [temps, pins];
    },
    draw(s, { inp, code }) {
      const lo = inp.low, hi = inp.high, y = v => v / 10, w = inp.win;
      return [
        { t: "plot", h: 196, mw: 480, x: [0, END], y: [15.5, 24], xt: [0, 5, 10, 15, 20], yt: [16, 18, 20, 22, 24], tap: true, cap: code ? "temp over 20 minutes. Press to open a window" : "Room warmth. Press to open the window", alt: "Temperature over 20 minutes, with the limits for on and off",
          lines: [{ pts: [[0, lo], [END, lo]], cls: "seen" }, { pts: [[0, hi], [END, hi]], cls: "seen" }, { pts: s.path.length > 1 ? s.path.map(p => [p[0], y(p[1])]) : [[0, y(s.T)], [0, y(s.T)]], cls: "on" }],
          dots: [{ k: "hi", x: END, y: hi + .45, r: .1, v: code ? "HIGH " + hi.toFixed(1) : "off above " + hi.toFixed(1), cls: "seen" }, { k: "lot", x: END, y: lo - 1.6, r: .1, v: code ? "LOW " + lo.toFixed(1) : "on below " + lo.toFixed(1), cls: "seen" }, { k: "me", x: s.t, y: y(s.T), r: 6, cls: "on" }] },
        { t: "time", left: 42, rh: 21, mw: 480, max: END, tick: 5, now: s.done ? null : s.t, cap: code ? "Heat: pin 15 is 1. Look: awake. Air: window" : "Heat: on. Look: box awake. Air: window open", alt: "When the heater is on, when the box looks, when the window is open",
          lanes: [{ n: "Heat", bars: s.heat.map(([a, b]) => ({ a, b, cls: "on", k: "h" + a })) }, { n: "Look", bars: s.looks.map(t => ({ a: t, b: t + .3, cls: "ok", k: "l" + t })) }, { n: "Air", bars: w && s.t > w ? [{ a: w, b: Math.min(s.t, w + WLEN), cls: "wait" }] : [] }] },
        { t: "vars", items: code ? [["raw", s.read === null ? "–" : rawOf(s.read)], ["temp", s.read === null ? "–" : deg(s.read)], ["pin", +s.on, s.on ? "on" : ""], ["clicks", s.clicks]] : [["Last look", s.read === null ? "–" : deg(s.read) + "°"], ["Heater", s.on ? "on" : "off", s.on ? "on" : ""], ["Clicks", s.clicks]] },
      ];
    },
    tap(k, s, inp, xy) { if (k !== "plot" || !xy) return; const m = Math.max(1, Math.min(16, Math.floor(xy[0]))); inp.win = inp.win === m ? 0 : m; return { inp }; },
    goals: [
      { n: { e: "Looking every minute, window closed: 6 clicks or fewer, and the room always between 19° and 21°", c: "WAIT = 1, no window: 6 clicks or fewer, and always between 19.0 and 21.0" }, ok: x => x.end && x.inp.wait === 1 && !x.inp.win && x.s.clicks <= 6 && x.s.path.every(p => p[1] >= 190 && p[1] <= 210), by: { inp: { low: 19.5, high: 20.5, wait: 1, win: 0 } } },
      { n: { e: "Leave both limits at 20°, window closed, and get down to 5 clicks. What does it cost?", c: "LOW = HIGH = 20.0, no window: get down to 5 clicks. What does it cost?" }, ok: x => x.end && x.inp.low === 20 && x.inp.high === 20 && !x.inp.win && x.s.clicks <= 5, by: { inp: { low: 20, high: 20, wait: 4, win: 0 } } },
      { n: { e: "Set \"Heater on below\" to 19.5° or higher, and still let the room get as cold as 17.5°", c: "LOW is 19.5 or more, and still the room falls to 17.5" }, ok: x => x.end && x.inp.low >= 19.5 && x.s.path.some(p => p[1] <= 175), by: { inp: { low: 19.5, high: 20.5, wait: 5, win: 1 } } },
    ],
    think: ["Ask <b>what the device can know</b>. It has only its sensors, and only at the moments when it looks.", "Ask how fast the world changes. Look often enough to catch it, and sleep the rest of the time.", "When something flips to and fro, use <b>two limits instead of one</b>, and leave things alone in between.", "Nobody will be there to press restart. What should it do when a sensor breaks, or the program hangs?"],
    life: ["Many fridges let the motor rest until it has warmed up a little inside, then cool for a while. They don't start and stop every second.", "Many street lamps have a light sensor. With two limits, a passing cloud doesn't make them flicker.", "Washing machines, microwave ovens and car airbags all have small computers inside, each with its own job."],
    map: [["The white box", "The microcontroller: CPU, memory and pins on one chip"], ["Looking at the thermometer", "<code>sensor.read_u16()</code>: the ADC gives a number"], ["The switch that clicks", "The relay on output pin 15"], ["The nap between two looks", "<code>sleep()</code>, to save energy"], ["Doing the same again and again", "<code>while True</code>, the main loop"], ["The space between the two limits", "Hysteresis"]],
    limit: "The room is a simple model: 0.4 degrees up per minute with the heater, 0.3 down without it. A real heater stays warm after it's switched off, so the room gets warmer than the limit. And with such a slow job, being a minute late does no harm. An airbag has to meet its deadline every time.",
    pre: "import sys, types, time\nclass Done(Exception): pass\nclass ROOM:\n    T, t, on, win, pins, temps = " + `${FIRST}` + ", 0, 0, 0, [], []\nclass ADC:\n    def __init__(self, pin): pass\n    def read_u16(self):\n        ROOM.temps.append(ROOM.T / 10)\n        return round((ROOM.T / 10 + 50) * 65535 / 330)\nclass Pin:\n    OUT = 1\n    def __init__(self, n, mode=0): pass\n    def value(self, v):\n        ROOM.on = v\n        ROOM.pins.append(int(v))\ndef nap(sec):\n    for _ in range(sec // 60):\n        if ROOM.t < 20:\n            ROOM.T += (4 if ROOM.on else -3) - (3 if ROOM.win and ROOM.win <= ROOM.t < ROOM.win + 4 else 0)\n            ROOM.t += 1\n    if ROOM.t >= 20: raise Done\nm = types.ModuleType('machine')\nm.ADC, m.Pin = ADC, Pin\nsys.modules['machine'] = m\ntime.sleep = nap",
    py: inp => `ROOM.T, ROOM.t, ROOM.on, ROOM.win, ROOM.pins, ROOM.temps = ${FIRST}, 0, 0, ${inp.win}, [], []\ntry:\n    main()\nexcept Done:\n    pass\nRESULT = [ROOM.temps, ROOM.pins]`,
  });
})();
