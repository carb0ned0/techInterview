// ==== db.lsm ====
// LSM tree: new facts go on a notepad, full pads become sorted sheets that never change. Reading asks the newest first, merging tidies up.
(() => {
  const WHO = ["Ali", "Ana", "Ben", "Cleo", "Dan", "Eva"], LIMIT = 3, MOST = 3, FIRST = ["in:Ana", "out:Ben", "gAna", "gBen", "gCleo"];
  const C = v => `<code>${v}</code>`, letters = run => [...new Set(run.map(x => x.k[0]))].sort(), n = (k, one, many) => `${k} ${k === 1 ? one : many || one + "s"}`, py = v => v === null ? "None" : String(v);
  const code = ({ hint }) => R`class LSM:
    def __init__(self, limit=3):
        self.mem, self.runs, self.limit = {}, [], limit
    def put(self, key, value):
        self.mem[key] = value
        if len(self.mem) == self.limit:
            self.runs.insert(0, sorted(self.mem.items()))
            self.mem = {}
    def delete(self, key):
        self.put(key, None)  # a tombstone
    def get(self, key):
        if key in self.mem:
            return self.mem[key]
        for run in self.runs:  # newest first
` + (hint === "yes" ? R`            if key[0] not in {k[0] for k, v in run}:
                continue  # the filter says: not here
` : "") + R`            i = bisect_left(run, (key,))
            if i < len(run) and run[i][0] == key:
                return run[i][1]
        return None
    def compact(self):
        merged = {}
        for run in reversed(self.runs):
            merged.update(run)  # newer values win
        live = [x for x in merged.items() if x[1] is not None]
        self.runs = [sorted(live)] if live else []`;
  const ask = (s, k, q) => s.asked.includes(k) ? null : (s.asked.push(k), q);

  function act(s, key, add, inp) {
    const src = code(inp).split("\n"), at = t => src.findIndex(l => l.trim().startsWith(t)) + 1, hint = inp.hint === "yes";
    s.hit = null; s.open = []; s.seen = []; s.shut = []; s.at = 0; s.ev = ""; s.opened = 0; s.vain = 0;   // seen: looked at in this search, shut: left closed, at: the sheet where Lena stands (0 is her desk)
    if (key === "merge") {
      if (!s.runs.length) { s.ev = "none"; return add(null, s, "The cabinet is empty, so there is nothing to merge. Three names on the notepad make a new sheet.", "There is no run to compact. Three keys in the memtable make a new one."); }
      const all = s.runs.flatMap(r => r.rows), M = {}; for (const r of s.runs.slice().reverse()) for (const x of r.rows) M[x.k] = x;
      const keep = Object.values(M).filter(x => x.v !== null).sort((a, b) => a.k < b.k ? -1 : 1), tomb = Object.values(M).filter(x => x.v === null), old = all.length - Object.keys(M).length, many = s.runs.length;
      const t = tomb.find(x => all.some(y => y.k === x.k && y !== x)), q = t ? ask(s, "merge", { q: { e: `Lena copies the sheets onto one clean sheet. What happens to "${t.k}: left"?`, c: `compact() merges all runs. What happens to the tombstone ${t.k}: None?` }, opts: [{ e: `It goes, and ${t.k}'s older lines go too`, c: `It's dropped, together with ${t.k}'s older values` }, { e: `It stays, or ${t.k} would come back`, c: `It stays, or ${t.k}'s old value would come back` }, { e: "It goes, and the older room counts again", c: "It's dropped, and the older value is valid again" }], a: 0, why: { e: "The note was only there to hide older lines. All sheets are copied at once, so no older line is left.", c: "A tombstone hides older values. With all runs merged, there is nothing left to hide." } }) : null;
      s.runs = keep.length ? [{ id: ++s.made, rows: keep }] : []; s.w += keep.length ? 1 : 0; s.ev = "merge"; s.open = keep.length ? [s.made] : []; s.at = keep.length ? s.made : 0;
      return add([at("merged = {}"), at("for run in reversed"), at("merged.update"), at("live ="), at("self.runs = [sorted")], s,
        `${!keep.length ? `Lena goes through ${n(many, "sheet")}` : many > 1 ? `Lena copies ${many} sheets onto one` : "Lena copies the sheet onto a clean one"}: ${old || tomb.length ? `${[old && n(old, "outdated line"), tomb.length && n(tomb.length, "\"left\" note")].filter(Boolean).join(" and ")} ${old + tomb.length === 1 ? "is" : "are"} gone.` : "every line was still needed."} ${keep.length ? "Now a search opens one sheet at most." : "No line is needed any more, so the cabinet is empty now."}`,
        `${many > 1 ? `${many} runs become ${keep.length ? "one" : "none"}` : "One run is rewritten"}: ${n(all.length, "entry", "entries")} in, ${keep.length} out. The newest value of each key wins${tomb.length ? `, and ${n(tomb.length, "tombstone")} ${tomb.length === 1 ? "is" : "are"} dropped` : ""}. ${keep.length > 1 ? "The price: entries that didn't change are written again." : ""}`, q);
    }
    if (key[0] === "g") {
      const k = key.slice(1); s.sel = k; s.g++; s.seen = [0]; const m = s.mem.find(x => x.k === k);
      const says = v => v === null ? `says that ${k} has left` : `says room ${v}`;
      if (m) { s.hit = m.id; s.open = [0]; s.ev = "found"; s.found.push(m.v); return add([at("if key in"), at("return self.mem[key]")], s, `The notepad says that ${k} has ${m.v === null ? "left" : `room ${m.v}`}. Lena doesn't have to walk at all.`, `${C(`"${k}"`)} is in the memtable: ${C(py(m.v))}. No file is read. The keys written last are the cheapest to find.`); }
      const head = [at("if key in")], F = at("for run in self.runs"), pad = s.mem.length ? `${k} isn't on the notepad.` : "The notepad is empty.";
      if (!s.runs.length) { s.ev = "missing"; s.found.push(null); return add([...head, F, at("return None")], s, `${pad} There is no sheet either, so ${k} isn't staying here.`, `Not in the memtable, and there are no runs. ${C("get()")} returns ${C("None")}.`); }
      const lines = s.runs.map(r => r.rows.find(x => x.k === k)), firstHit = lines.findIndex(Boolean);
      for (let i = 0; i < s.runs.length; i++) {
        const r = s.runs[i], x = lines[i], L = letters(r.rows), start = i ? [] : head, preE = i ? "" : pad + " ", next = i + 1 < s.runs.length, name = `Sheet ${r.id}`, o = lines.findIndex((y, j) => j > i && y), older = lines[o];
        const end = next ? [] : [F, at("return None")];
        s.at = r.id;
        if (hint && !L.includes(k[0])) { s.open = []; s.shut.push(r.id); if (!next) { s.found.push(null); s.ev = "missing"; }
          add([...start, F, at("if key[0]"), at("continue"), ...end], s, `${preE}${name} has no ${k[0]} in its corner, so it stays closed: ${k} <b>can't</b> be on it. ${next ? "" : `That was the last sheet, so ${k} isn't staying here.`}`, `No key in this run starts with ${k[0]}, so the filter skips file ${r.id} without reading it. ${next ? "" : `No run is left, so the answer is ${C("None")}.`}`,
            ask(s, "skip", { q: { e: `The corner of ${name.toLowerCase()} says ${L.join(", ")}. Does Lena have to open it to look for ${k}?`, c: `The filter of file ${r.id} holds ${L.join(", ")}. Must get("${k}") read the file?` }, opts: [{ e: "Yes, to be sure", c: "Yes, to be sure" }, { e: "No, it can't be there", c: "No, the key can't be there" }], a: 1, why: { e: "The corner has the first letter of every name on the sheet. So a missing letter is a safe no.", c: "A filter like this never misses a key that is there. \"No\" is always right, \"yes\" only means maybe." } }));
          continue; }
        s.r++; s.opened++; s.open = [r.id]; s.seen.push(r.id); const bis = [F, at("i = bisect"), at("if i < len")]; if (hint) bis.splice(1, 0, at("if key[0]"));
        if (x) { s.hit = x.id; s.ev = "found"; s.found.push(x.v);
          const q = older && older.v !== null ? ask(s, x.v === null ? "tomb" : "new", x.v === null ? { q: { e: `An older sheet still says that ${k} is in room ${older.v}. What will Lena answer?`, c: `An older run still holds ${k}: ${py(older.v)}. What does get("${k}") return?` }, opts: [{ e: `${k} has left`, c: "None" }, { e: `Room ${older.v}`, c: py(older.v) }], a: 0, why: { e: "Lena finds the note \"left\" first, on the newer sheet, and stops there.", c: "The tombstone is in the newer run, so the search stops there and never sees the old value." } }
            : { q: { e: `Sheet ${r.id} says room ${x.v} for ${k}, and sheet ${s.runs[o].id} says room ${older.v}. Which room will Lena find?`, c: `File ${r.id} says ${x.v} for "${k}", and file ${s.runs[o].id} says ${older.v}. What does get("${k}") return?` }, opts: [older.v, x.v].sort((a, b) => a - b).map(v => ({ e: `Room ${v}`, c: py(v) })), a: older.v < x.v ? 1 : 0, why: { e: "Lena always begins with the newest sheet and stops at the first line about this guest.", c: "Runs are searched newest first, and the first hit is returned." } }) : null;
          return add([...start, ...bis, at("return run[i][1]")], s, `${preE}${name}, the ${i ? "next one" : "newest"}, ${says(x.v)}. ${older ? `An older line still says ${older.v === null ? "\"left\"" : `room ${older.v}`}, but Lena <b>stops at the first find</b>.` : i ? s.opened < 2 ? "Thanks to the corner letters, Lena opened only this one." : `Lena had to open ${s.opened} sheets for that, because a new sheet holds only what has changed.` : "The names on it are in A to Z order, so Lena finds the line at once."}`,
            `File ${r.id} has it: ${C(py(x.v))}${x.v === null ? ", a tombstone, so the key counts as deleted" : ""}. ${older ? "The older value is never reached." : i ? s.opened < 2 ? "Thanks to the filter, only this file was read." : `${C("get()")} had to read ${s.opened} files, because a new one holds only what has changed.` : "The run is sorted, so <code>bisect_left</code> finds the place quickly."}`, q); }
        s.vain++; if (!next) { s.found.push(null); s.ev = "missing"; }
        const q = next && firstHit > i && !hint ? ask(s, "where", { q: { e: `Lena opens the newest sheet. Is that enough to find ${k}?`, c: `get("${k}") reads the newest run. Is that enough?` }, opts: [{ e: "Yes, the newest sheet knows everything", c: "Yes, the newest run has every key" }, { e: `No, ${k} was written down earlier`, c: `No, "${k}" is in an older run` }], a: 1, why: { e: "A new sheet only holds what has changed. Someone who didn't move is on an older one.", c: "A run holds only what was written since the last flush. Old keys stay in old files." } }) : null;
        add([...start, ...bis, ...end], s, `${preE}${hint ? `Lena opens sheet ${r.id} <b>for nothing</b>: the ${k[0]} in its corner belongs to ${r.rows.find(y => y.k[0] === k[0]).k}.` : `Lena opens sheet ${r.id}, but ${k} isn't on it.`} ${next ? "On to the next older one." : hint || !i ? `That was the last sheet, so ${k} isn't staying here.` : `Now it's certain that ${k} isn't staying here, but Lena had to open <b>every sheet</b>.`}`,
          `File ${r.id} is read for nothing. ${hint ? `Another key starts with ${k[0]}: a <b>false positive</b>. ` : ""}${next ? "Go on with the next older run." : `No run is left, so the answer is ${C("None")}. ${hint ? "" : "A missing key costs the most: every file is read."}`}`, q);
      }
      return;
    }
    // a change: a new room, or the guest leaves
    const out = key.startsWith("out:"), k = key.slice(key.indexOf(":") + 1), old = s.mem.find(x => x.k === k); s.sel = k;
    if (s.mem.length === LIMIT - 1 && !old && s.runs.length === MOST) { s.ev = "full"; return add(null, s, `The notepad would be full, but there are ${MOST} sheets in the cabinet already. <b>Press "Merge sheets"</b> first, or searching gets too slow.`, `A flush would make a fourth file. RocksDB, too, slows down writes when compaction can't keep up. Press ${C("compact()")} first.`); }
    const v = out ? null : s.room++, filed = s.runs.map(r => r.rows.find(x => x.k === k)).find(Boolean), id = old ? old.id : ++s.uid;
    const q = out ? ask(s, "out", { q: { e: `${k} leaves.${filed && !old ? ` ${k}'s room is on a sheet in the cabinet.` : ""} What does Lena do?`, c: `delete("${k}") is called.${filed ? " The key is in a file." : ""} What happens?` }, opts: [{ e: "Crosses the name out on every sheet", c: "The key is removed from every file" }, { e: "Nothing, the name isn't used any more", c: "The key is removed from mem, nothing else" }, { e: `Writes "${k}: left" on the notepad`, c: "None is written for this key" }], a: 2,
      why: filed ? { e: "Filed sheets are never changed. A new note is quick, and it is found before the old line.", c: "Files are never changed. Without a new entry, the next get() would find the old value again." } : { e: "Filed sheets are never changed, and looking through them would cost a walk. A note is quick, and it is right in any case.", c: "Files are never changed, and delete() doesn't look whether one of them has the key. Writing None is right in both cases." } }) : null;
    s.mem = old ? s.mem.map(x => x === old ? { k, v, id } : x) : s.mem.concat({ k, v, id }); s.p++; s.hit = id; s.ev = "put";
    const put = [...(out ? [at("self.put(key, None)")] : []), at("self.mem[key] = value"), at("if len(self.mem)")], full = s.mem.length === LIMIT;
    add(put, s, `${out ? `"${k}: left" goes on the notepad.` : `${k} gets room ${v}, and Lena writes it on the notepad.`} ${old ? "The pad is in pencil, so Lena changes the line there." : filed ? `Sheet ${s.runs.find(r => r.rows.includes(filed)).id} still says ${filed.v === null ? "\"left\"" : `room ${filed.v}`}, and <b>nobody touches it</b>.` : out ? `Lena doesn't check if ${k} was here at all: that would cost a walk.` : "No walk to the cabinet, no search."}`,
      `${out ? `A delete is a write too: ${C(`"${k}": None`)}, a <b>tombstone</b>.` : `${C(`put("${k}", ${v})`)} only touches the memtable.`} ${filed && !old ? "The older value stays in its file." : "No file is read or changed."} ${out ? "" : "Real engines also write the change to a log, in case of a crash."}`, q);
    if (!full) return;
    s.runs.unshift({ id: ++s.made, rows: s.mem.slice().sort((a, b) => a.k < b.k ? -1 : 1) }); s.mem = []; s.w++; s.hit = null; s.open = [s.made]; s.at = s.made; s.ev = "flush";
    add([at("self.runs.insert"), at("self.mem = {}")], s, `Three names: the pad is full. Lena copies them in A to Z order onto sheet ${s.made} and walks to the cabinet <b>once for all three</b>. ${s.runs.length > 2 ? "The pile grows, and a search can take longer." : ""}`,
      `The memtable is full, so it's <b>flushed</b>: sorted and written as a new file in one go. This file (an <b>SSTable</b>) never changes again. ${s.runs.length > 2 ? "With every new file, a read can take longer." : ""}`);
  }
  const out = s => ({ mem: Object.fromEntries(s.mem.map(x => [x.k, x.v])), runs: s.runs.map(r => r.rows.map(x => [x.k, x.v])), found: s.found });

  PLAY({
    id: "db.lsm",
    name: { e: "A notepad, and sheets that nobody changes", c: "An LSM tree: memtable, sorted files, compaction" },
    aim: { e: "See how writing stays quick when filed sheets are never changed.", c: "See how writes stay fast when files on disk are never changed." },
    link: { e: "The notepad is the memory of a database, the sheets are sorted files on disk. A full memory becomes one new file, and merging the files is called compaction.", c: "Writes go to the memtable, and a full one becomes a sorted file. A read looks at the newest data first, and compaction merges the files." },
    story: ({ hint }) => hint === "yes" ? { e: "Lena now writes the first letters of the names in the corner of each full sheet. What does that save when she looks for a guest?", c: "Each file now has a filter: the first letters of its keys. What does that save when <code>get()</code> looks for a key?" }
      : { e: "Lena notes on a pad who gets which room in her guest house. A full pad goes into the cabinet as a sheet that never changes again.", c: "Writes go into the <b>memtable</b>. A full memtable becomes a sorted file that never changes again. So where is the newest value?" },
    task: ({ hint }) => hint === "yes" ? { e: "Work out which sheets Lena has to open, and which can stay closed.", c: "Work out which files <code>get()</code> has to read, and which it can skip." } : { e: "Work out what Lena writes down, and which sheets she has to open.", c: "Work out what is written where, and which files <code>get()</code> has to read." },
    press: { e: "Press a guest, and Lena looks for the room. After that, the buttons are for this guest.", c: "Press a key to call <code>get()</code>. After that, the buttons use this key." },
    watch: ({ hint }) => hint === "yes" ? { e: "Which sheets does Lena open, and which ones stay closed?", c: "Which files does <code>get()</code> read, and which ones does the filter skip?" }
      : { e: "When does Lena have to walk to the cabinet, and when not?", c: "When does the program need a file on disk, and when is memory enough?" },
    got: ({ hint }) => hint === "yes" ? { e: "The letters in the corner never say for sure that a guest is on a sheet. But a missing letter is a safe no, and that saves Lena many useless looks.", c: "The filter never says for sure that a key is in a file. But its \"no\" is always right, and that saves many useless reads." }
      : { e: "Writing is quick: one line on the pad, and one walk for a whole sheet. The price comes later: a guest can be on any sheet, so a search may open several. Merging makes the pile small again.", c: "Writes are cheap: memory first, then one sorted file for many keys. The price comes later: a read may need several files, newest first. <code>compact()</code> makes reads cheap again." },
    quiz: ({ hint }) => hint === "yes" ? { q: { e: "In another guest house, all names begin with M: Mia, Max, Mara. Lena looks for Max. How much do the corner letters help?", c: "All keys begin with the same letter: user1, user2, user3. How much does this filter help get(\"user2\")?" },
        opts: [{ e: "As much as before, each sheet has a corner", c: "As much as before, each file has a filter" }, { e: "Not at all, each corner says M", c: "Not at all, it never says no" }, { e: "Even more, there is only one letter to check", c: "Even more, there is only one letter to check" }], a: 1,
        why: { e: "Only a missing letter tells Lena to leave a sheet closed, and here the M is never missing. So she opens the sheets one by one, as if the corners were empty.", c: "Only a missing letter lets get() skip a file, and here it's never missing. A real Bloom filter normally hashes the whole key, so it doesn't have this problem." } }
      : { q: { e: "50 guests leave on the same day. What happens to the pile in the cabinet, as long as Lena doesn't merge it?", c: "A program deletes 50 old keys, and the memtable is flushed. How much space do the files take, before the next compaction?" },
        opts: [{ e: "It gets smaller: 50 names are gone", c: "Less: 50 values are gone" }, { e: "It stays the same: sheets never change", c: "The same: files never change" }, { e: "It gets bigger: 50 new notes", c: "More: 50 tombstones are new" }], a: 2,
        why: { e: "Each departure is a new line, and full pads become new sheets. The old lines stay where they are until Lena merges. So the house gets emptier, and the pile gets bigger.", c: "Each delete writes a tombstone, and the flush puts them into a new file. The old values stay in their files until compact() runs. So a delete frees space only later." } },
    start: { hint: "no", first: FIRST },
    turn: { inp: { hint: "no", first: ["in:Eva", "out:Ana", "gEva", "gBen", "merge"] }, e: "Now Eva comes, Ana leaves, and at the end the sheets are merged. What is written where?", c: "Now Eva is put, Ana is deleted, and at the end compact() runs. What is written where?" },
    restart: true,
    inputs: [{ k: "hint", n: { e: "First letters in the corner of each sheet", c: "Filter for each file" }, t: "pick", opts: [["no", { e: "No", c: "None" }], ["yes", { e: "Yes", c: "First letters" }]] }],
    tries: [
      { n: { e: "Search with corner letters", c: "Skip files with a filter" }, inp: { hint: "yes", first: ["in:Ana", "out:Ben", "gCleo", "gAli"] } },
      { n: { e: "Look for someone who isn't here", c: "A missing key" }, inp: { hint: "no", first: ["in:Ana", "in:Ben", "gEva"] } },
      { n: { e: "One guest moves all the time", c: "Overwrite one key" }, inp: { hint: "no", first: ["in:Ana", "in:Ana", "in:Ana", "in:Eva", "gAna"] } },
    ],
    random(r) { const a = [], w = () => WHO[Math.floor(r() * 6)]; for (let i = 0; i < 4; i++) a.push((r() < .7 ? "in:" : "out:") + w()); a.push("g" + w()); if (r() < .4) a.push("merge"); a.push("g" + w()); return { hint: r() < .5 ? "yes" : "no", first: a }; },
    hint: { e: "Press a guest at the top, and Lena looks for the room. Then use the buttons: this guest gets a new room, or leaves.", c: "Press a key to call <code>get()</code>. The buttons call <code>put()</code> and <code>delete()</code> for that key." },
    code,
    run(inp, add) {
      const s = { mem: [{ k: "Dan", v: 9, id: 4 }], runs: [{ id: 1, rows: [{ k: "Ana", v: 4, id: 1 }, { k: "Ben", v: 7, id: 2 }, { k: "Cleo", v: 2, id: 3 }] }], made: 1, uid: 4, room: 11, sel: "Ana", w: 0, r: 0, p: 0, g: 0, hit: null, open: [], seen: [], shut: [], at: 0, opened: 0, vain: 0, ev: "", found: [], asked: [] };
      add(null, s, `"Dan: 9" means that Dan has room 9. ${inp.hint === "yes" ? "The small letters are in the corner of the sheet: Lena can read them <b>without opening it</b>." : "New lines go on the notepad on Lena's desk. The cabinet with the full, folded sheets is at the other end of the house."}`, `One key is in the memtable. Three are in file 1, a sorted <b>run</b> on disk that never changes. ${inp.hint === "yes" ? "Its filter holds their first letters." : ""}`);
      for (const a of inp.first) act(s, a, add, inp);
      return out(s);
    },
    draw(s, { inp, code: X }) {
      const hint = inp.hint === "yes", N = [], bw = X ? 78 : 70; let y = 20, lena = y;
      const box = (k, j, v, cls) => N.push({ k, x: (X ? 144 : 165) + j % 3 * (bw + 4), y: y + Math.floor(j / 3) * 39, box: true, bw, v, cls });
      [{ id: 0, rows: s.mem }].concat(s.runs).forEach((c, i) => {
        if (i === 1) y = 81;
        N.push({ k: "h" + c.id, x: X ? 17 : 53, y, pic: i ? X ? "file" : "paper" : X ? "memory" : "notebook", pw: 32, lab: "right", v: i ? `${X ? "File" : "Sheet"} ${c.id}` : X ? "memtable" : "Notepad", sub: i && hint ? letters(c.rows).join(" ") : "", cls: s.open.includes(c.id) || (!i && s.ev === "put") ? "on" : s.seen.includes(c.id) ? "seen" : "" });
        c.rows.forEach((e, j) => box("e" + e.id, j, `${e.k}: ${X ? py(e.v) : e.v === null ? "left" : e.v}`, s.shut.includes(c.id) ? "dim" : e.id === s.hit ? s.ev === "found" ? "ok" : "on" : e.v === null ? "wait" : ""));
        if (!i) for (let j = c.rows.length; j < LIMIT; j++) box("free" + j, j, "", "dim");
        if (c.id === s.at) lena = y;
        y += 39 * Math.max(1, Math.ceil(c.rows.length / 3));
      });
      if (!s.runs.length) { y = 81; box("none", 0, "empty", "dim"); y += 39; }
      N.push({ k: "w0", x: X ? 0 : 38, y: 51, hide: true }, { k: "w1", x: 350, y: 51, hide: true });
      if (!X) N.push({ k: "lena", x: 17, y: lena, pic: "woman", pw: 32, v: "Lena", cls: s.at ? "on" : "" });
      return [
        { t: "cells", k: "guests", can: X ? "Press a key to call get()" : "Press a guest to look for the room", items: WHO.map(k => ({ v: k, k, pic: ["Ana", "Cleo", "Eva"].includes(k) ? "woman" : "man", tap: "g" + k, lbl: (X ? "Look up " : "Look for ") + k, cls: k === s.sel && (s.ev || s.seen.length) ? "on" : "" })) },
        { t: "graph", k: "g", w: 350, h: y - (X ? 20 : 4), mw: 520, cap: X ? "In memory" : "On Lena's desk", alt: X ? "The memtable in memory, and the sorted files on disk" : "Lena's desk with the notepad, and the cabinet with the sheets", nodes: N, edges: [{ k: "wall", a: "w0", b: "w1", v: X ? "On disk, newest file on top" : "In the cabinet, newest on top" }] },
        { t: "table", k: "work", more: true, cap: X ? "Disk accesses, compared with a B-tree" : "Sheets, compared with one big book in the cabinet", cols: [X ? "Disk accesses" : "Work at the cabinet", X ? "LSM" : "Sheets", X ? "B-tree" : "One big book"], rows: [{ k: "w", cells: [X ? "writes" : "Walks to write", s.w, s.p], cls: ["put", "flush", "merge"].includes(s.ev) ? "on" : "" }, { k: "r", cells: [X ? "reads" : "Looks to find", s.r, s.g], cls: ["found", "missing"].includes(s.ev) ? "on" : "" }] },
      ];
    },
    acts: (s, { code: X }) => [
      { k: "in:" + s.sel, n: { e: `${s.sel}: new room`, c: `put("${s.sel}", ${s.room})` }, ic: X ? "" : "write" },
      { k: "out:" + s.sel, n: { e: `${s.sel} leaves`, c: `delete("${s.sel}")` }, ic: X ? "" : "close" },
      { k: "merge", n: { e: "Merge sheets", c: "compact()" }, ic: X ? "" : "blocks" },
    ],
    act: (s, key, add, inp) => act(s, key, add, inp),
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Make Lena open 3 sheets for one single guest", c: "Make one get() read 3 files" }, hint: { e: "Who hasn't moved for the longest time? That line is on the oldest sheet.", c: "Which key wasn't written for the longest time? It's in the oldest file." }, how: { e: "Dan, Ana and Ben get new rooms, so a third sheet is filed. Cleo never moved, and her line is only on sheet 1. So Lena opens all three.", c: "Dan, Ana and Ben are written again, so a third file is flushed. Cleo is only in file 1, the oldest. So get() reads all three." }, ok: x => x.s.opened >= 3, by: { inp: { hint: "no", first: FIRST }, acts: ["in:Dan", "in:Ana", "in:Ben", "gCleo"] } },
      { n: { e: "Empty the cabinet: in the end, no sheet is left", c: "Empty the disk: in the end, no file is left" }, hint: { e: "Merging throws out everybody who has left. So who has to leave first?", c: "compact() drops every deleted key. So which keys have to be deleted first?" }, how: { e: "Ben has left already. Ana, Cleo and Dan leave too, and then the sheets are merged. No line is needed any more, so no sheet is left.", c: "Ben is deleted already. Ana, Cleo and Dan are deleted too, and then compact() runs. No live key is left, so there's no file." }, ok: x => x.s.ev === "merge" && !x.s.runs.length, by: { inp: { hint: "no", first: FIRST }, acts: ["out:Ana", "out:Cleo", "out:Dan", "merge"] } },
      { n: { e: "Switch on the corner letters. Then make Lena open a sheet for nothing when she looks for Ana", c: "Switch on the filter. Then make get(\"Ana\") read a file for nothing" }, hint: { e: "The corner shows only first letters. Who else begins with an A?", c: "The filter holds only first letters. Which other key begins with A?" }, how: { e: "Ali gets a room, and the newest sheet has an A in its corner because of him. Lena looks for Ana, opens that sheet and finds only Ali.", c: "Ali is written, so the newest file has an A in its filter. get(\"Ana\") reads that file and finds only Ali: a false positive." }, ok: x => x.inp.hint === "yes" && x.s.vain > 0 && x.s.sel === "Ana", by: { inp: { hint: "yes", first: FIRST }, acts: ["in:Ali", "in:Ben", "in:Dan", "gAna"] } },
    ],
    think: ["Ask what there is more of: <b>writing or reading</b>? Many writes fit an LSM tree, many reads and small changes fit a B-tree.", "If files never change, every change is a new entry, and the newest one wins. That goes for deletes too.", "Work you put off comes back later. Ask when the merging happens, and what it slows down.", "A filter that can say \"surely not here\" saves most of the useless looks."],
    life: ["RocksDB, LevelDB and Cassandra store data like this. PostgreSQL and MySQL's InnoDB use B-trees.", "Services that record measurements all day, such as temperatures, write far more than they read.", "Many people drop receipts in a box during the month and sort them all at once at the end."],
    map: [["The notepad", "<code>mem</code>, the memtable"], ["A sheet in the cabinet", "A sorted file, or SSTable (<code>run</code>)"], ["Filing a full pad", "Flush"], ["\"Ben: left\"", "A tombstone, <code>None</code>"], ["Merging sheets", "<code>compact()</code>"], ["The letters in the corner", "The Bloom filter's job"], ["One big book in the cabinet", "A B-tree, changed in place"]],
    limit: "The table counts in a simple way: one for each file written or searched, and one for each change or search in the B-tree. The files that a merge has to read aren't counted. It isn't a measurement. A real file holds thousands of keys or far more, and both kinds keep a lot in memory. Both also write a log first, to recover after a crash. A real memtable is usually kept sorted all the time, not only at the flush. The program takes the first letters from the file itself. A real database builds a Bloom filter once, when it writes the file, and usually keeps it in memory. That filter is a row of bits instead of letters, but it makes the same kind of mistake. Real compaction usually merges only some files, so tombstones often stay longer.",
    pre: `from bisect import bisect_left
def play(LSM, acts):
    db, found, room = LSM(), [], 11
    db.runs, db.mem = [[("Ana", 4), ("Ben", 7), ("Cleo", 2)]], {"Dan": 9}
    for a in acts:
        if a == "merge":
            if db.runs: db.compact()
        elif a[0] == "g": found.append(db.get(a[1:]))
        else:
            k = a.split(":")[1]
            if len(db.mem) == 2 and k not in db.mem and len(db.runs) == 3: continue
            if a[0] == "o": db.delete(k)
            else: db.put(k, room); room += 1
    return {"mem": db.mem, "runs": [[list(x) for x in r] for r in db.runs], "found": found}`,
    out: R => out(R.steps[R.steps.length - 1].s),
    py: (inp, acts) => `play(LSM, ${JSON.stringify(inp.first.concat(acts))})`,
  });
})();
