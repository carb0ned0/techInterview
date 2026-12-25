// ==== db.lsm ====
// LSM tree: new facts go on a notepad, full pads become sorted sheets that never change. Reading asks the newest first, merging tidies up.
(() => {
  const WHO = ["Adam", "Ana", "Ben", "Cleo", "Dan", "Eva"], LIMIT = 3, MOST = 3, FIRST = ["in:Ana", "out:Ben", "gAna", "gBen", "gCleo"];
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
    s.hit = null; s.open = []; s.ev = ""; s.opened = 0; s.vain = 0;
    if (key === "merge") {
      if (!s.runs.length) { s.ev = "none"; return add(null, s, "There is no sheet in the cabinet yet. Write some changes first: every third name on the notepad makes a sheet.", "There is no run to compact yet. Three keys in the memtable make one."); }
      const all = s.runs.flatMap(r => r.rows), M = {}; for (const r of s.runs.slice().reverse()) for (const x of r.rows) M[x.k] = x;
      const keep = Object.values(M).filter(x => x.v !== null).sort((a, b) => a.k < b.k ? -1 : 1), tomb = Object.values(M).filter(x => x.v === null), old = all.length - Object.keys(M).length, many = s.runs.length;
      const t = tomb[0], q = t ? ask(s, "merge", { q: { e: `Lena copies the sheets onto one clean sheet. What happens to "${t.k}: left"?`, c: `compact() merges all runs. What happens to the tombstone ${t.k}: None?` }, opts: [{ e: `It stays, or ${t.k} would come back`, c: `It stays, or ${t.k}'s old value would come back` }, { e: `It goes, and ${t.k}'s older lines go too`, c: `It's dropped, together with ${t.k}'s older values` }, { e: "It goes, and the older room counts again", c: "It's dropped, and the older value is valid again" }], a: 1, why: { e: "The note was only there to hide older lines. All sheets are copied at once, so no older line is left.", c: "A tombstone hides older values. With all runs merged, there is nothing left to hide." } }) : null;
      s.runs = keep.length ? [{ id: ++s.made, rows: keep }] : []; s.w += keep.length ? 1 : 0; s.ev = "merge"; s.open = keep.length ? [s.made] : [];
      return add([at("merged = {}"), at("for run in reversed"), at("merged.update"), at("live ="), at("self.runs = [sorted")], s,
        `${many > 1 ? `${many} sheets become ${keep.length ? "one" : "none"}` : "The sheet is copied cleanly"}. ${old || tomb.length ? `${[old && n(old, "outdated line"), tomb.length && n(tomb.length, "\"left\" note")].filter(Boolean).join(" and ")} ${old + tomb.length === 1 ? "is" : "are"} gone.` : "Every line was still needed."} ${keep.length ? "Each guest is on it only once, so a search opens one sheet at most. Now press a guest." : "There is nobody left to write on a sheet, so the cabinet is empty."}`,
        `${many > 1 ? `${many} runs become ${keep.length ? "one" : "none"}` : "One run is rewritten"}: ${all.length} entries in, ${keep.length} out. The newest value of each key wins, and ${n(tomb.length, "tombstone")} ${tomb.length === 1 ? "is" : "are"} dropped. ${keep.length > 1 ? "The price: entries that didn't change were written again." : ""}`, q);
    }
    if (key[0] === "g") {
      const k = key.slice(1); s.sel = k; s.g++; const m = s.mem.find(x => x.k === k);
      const tellE = v => v === null ? `"left". So ${k} is gone` : `room ${v}`;
      if (m) { s.hit = m.id; s.ev = "found"; s.found.push(m.v); return add([at("if key in"), at("return self.mem[key]")], s, `${k} is still on the notepad: ${tellE(m.v)}. Lena doesn't have to go to the cabinet at all.`, `${C(`"${k}"`)} is in the memtable: ${C(py(m.v))}. No file is read. New keys are the cheapest to find.`); }
      const head = [at("if key in")], F = at("for run in self.runs"), pad = s.mem.length ? `${k} isn't on the notepad.` : "The notepad is empty.";
      if (!s.runs.length) { s.ev = "missing"; s.found.push(null); return add([...head, F, at("return None")], s, `${pad} There is no sheet either, so ${k} isn't staying here.`, `Not in the memtable, and there are no runs. ${C("get()")} returns ${C("None")}.`); }
      const lines = s.runs.map(r => r.rows.find(x => x.k === k)), firstHit = lines.findIndex(Boolean);
      for (let i = 0; i < s.runs.length; i++) {
        const r = s.runs[i], x = lines[i], L = letters(r.rows), start = i ? [] : head, preE = i ? "" : pad + " ", next = i + 1 < s.runs.length, name = `Sheet ${r.id}`, older = lines.slice(i + 1).find(Boolean);
        const end = next ? [] : [F, at("return None")];
        if (hint && !L.includes(k[0])) { if (!next) { s.found.push(null); s.ev = "missing"; }
          add([...start, F, at("if key[0]"), at("continue"), ...end], s, `${preE}${name} has no ${k[0]} in its corner. So ${k} <b>can't</b> be on it, and Lena leaves it closed. ${next ? "" : `That was the last one: ${k} isn't staying here.`}`, `No key in this run starts with ${k[0]}, so the filter skips file ${r.id} without reading it. ${next ? "" : `No run is left: ${C("None")}.`}`,
            ask(s, "skip", { q: { e: `The corner of ${name.toLowerCase()} says ${L.join(", ")}. Does Lena have to open it to look for ${k}?`, c: `The filter of file ${r.id} holds ${L.join(", ")}. Must get("${k}") read the file?` }, opts: [{ e: "Yes, to be sure", c: "Yes, to be sure" }, { e: "No, it can't be there", c: "No, the key can't be there" }], a: 1, why: { e: "All first letters of the sheet are in the corner. A missing letter is a safe no.", c: "A filter like this never misses a key that is there. \"No\" is always right, \"yes\" only means maybe." } }));
          continue; }
        s.r++; s.opened++; s.open = [r.id]; const bis = [F, at("i = bisect"), at("if i < len")]; if (hint) bis.splice(1, 0, at("if key[0]"));
        if (x) { s.hit = x.id; s.ev = "found"; s.found.push(x.v);
          const q = older && older.v !== null ? ask(s, x.v === null ? "tomb" : "new", x.v === null ? { q: { e: `An older sheet still says that ${k} is in room ${older.v}. What will Lena answer?`, c: `An older run still holds ${k}: ${py(older.v)}. What does get("${k}") return?` }, opts: [{ e: `Room ${older.v}`, c: py(older.v) }, { e: `${k} has left`, c: "None" }], a: 1, why: { e: "Lena finds the note \"left\" first, on the newer sheet, and stops there.", c: "The tombstone is in the newer run, so the search stops there and never sees the old value." } }
            : { q: { e: `${k} is on two sheets, with room ${older.v} and with room ${x.v}. Which one will Lena find?`, c: `Two runs hold "${k}": ${py(older.v)} in the older one and ${x.v} in the newer one. What does get("${k}") return?` }, opts: [older.v, x.v].sort((a, b) => a - b).map(v => ({ e: `Room ${v}`, c: py(v) })), a: older.v < x.v ? 1 : 0, why: { e: "Lena always begins with the newest sheet and stops at the first line about this guest.", c: "Runs are searched newest first, and the first hit is returned." } }) : null;
          return add([...start, ...bis, at("return run[i][1]")], s, `${preE}${name}, the ${i ? "next one" : "newest"}, says ${tellE(x.v)}. ${older ? `An older line still says ${older.v === null ? "\"left\"" : `room ${older.v}`}, but Lena <b>stops at the first find</b>.` : i ? s.opened < 2 ? "Thanks to the corner letters, that is the only sheet Lena opened." : `It took ${s.opened} opened sheets to get here.${s.runs.length > 1 ? " <b>Press \"Merge sheets\"</b> to make this shorter." : ""}` : "The names are sorted, so one look is quick."}`,
            `File ${r.id} has it: ${C(py(x.v))}${x.v === null ? ", a tombstone, so the key counts as deleted" : ""}. ${older ? "The older value is never reached." : i ? s.opened < 2 ? "Thanks to the filter, only this file was read." : `${s.opened} files had to be read. <b>Press compact()</b> to change that.` : "The run is sorted, so <code>bisect_left</code> finds the place quickly."}`, q); }
        s.vain++; if (!next) { s.found.push(null); s.ev = "missing"; }
        const q = next && firstHit > i && !hint ? ask(s, "where", { q: { e: `Lena opens the newest sheet. Is that enough to find ${k}?`, c: `get("${k}") reads the newest run. Is that enough?` }, opts: [{ e: "Yes, the newest sheet knows everything", c: "Yes, the newest run has every key" }, { e: `No, ${k} was written down earlier`, c: `No, "${k}" is in an older run` }], a: 1, why: { e: "A new sheet only holds what has changed. Someone who didn't move is on an older one.", c: "A run holds only what was written since the last flush. Old keys stay in old files." } }) : null;
        add([...start, ...bis, ...end], s, `${preE}Lena opens sheet ${r.id}, but ${k} isn't on it. ${hint ? `The ${k[0]} in the corner belongs to ${r.rows.find(y => y.k[0] === k[0]).k}: a false hope. ` : ""}${next ? "On to the next older one." : `That was the last one: ${k} isn't staying here. ${hint ? "" : "To be sure, Lena had to open every sheet."}`}`,
          `File ${r.id} is read for nothing. ${hint ? `Another key starts with ${k[0]}: a <b>false positive</b>. ` : ""}${next ? "Go on with the next older run." : `No run is left, so the answer is ${C("None")}. ${hint ? "" : "A missing key costs the most: every file is read."}`}`, q);
      }
      return;
    }
    // a change: a new room, or the guest leaves
    const out = key.startsWith("out:"), k = key.slice(key.indexOf(":") + 1), old = s.mem.find(x => x.k === k); s.sel = k;
    if (s.mem.length === LIMIT - 1 && !old && s.runs.length === MOST) { s.ev = "full"; return add(null, s, `The notepad would be full, but there are ${MOST} sheets in the cabinet already. Merge them first, or searching gets too slow.`, `A flush would make a fourth file. Real engines also slow down writes when compaction can't keep up. Press ${C("compact()")} first.`); }
    const v = out ? null : s.room++, filed = s.runs.map(r => r.rows.find(x => x.k === k)).find(Boolean), id = ++s.uid;
    const q = out ? ask(s, "out", { q: { e: `${k} leaves. ${filed ? `${k}'s room is on a sheet in the cabinet.` : ""} What does Lena do?`, c: `delete("${k}") is called. ${filed ? "The key is in a file." : ""} What happens?` }, opts: [{ e: "Crosses the name out on every sheet", c: "The key is removed from every file" }, { e: `Writes "${k}: left" on the notepad`, c: "None is written for this key" }, { e: "Nothing, the name just isn't used any more", c: "The key is removed from mem, nothing else" }], a: 1, why: { e: "Filed sheets are never changed. A new note is quick, and it is found before the old line.", c: "Files are never changed. Without a new entry, the next get() would find the old value again." } }) : null;
    s.mem = s.mem.filter(x => x !== old).concat({ k, v, id }); s.p++; s.hit = id; s.ev = "put";
    const put = [...(out ? [at("self.put(key, None)")] : []), at("self.mem[key] = value"), at("if len(self.mem)")], full = s.mem.length === LIMIT;
    add(put, s, `${out ? `"${k}: left" goes on the notepad.` : `${k} gets room ${v}. Lena writes it on the notepad and goes on.`} ${old ? "The pad is in pencil, so the line there is simply changed." : filed ? `Sheet ${s.runs.find(r => r.rows.includes(filed)).id} still says ${filed.v === null ? "\"left\"" : `room ${filed.v}`}, and <b>nobody touches it</b>.` : "No walk to the cabinet, no search."}`,
      `${out ? `A delete is a write too: ${C(`"${k}": None`)}, a <b>tombstone</b>.` : `${C(`put("${k}", ${v})`)} only touches the memtable.`} ${filed && !old ? "The older value stays in its file." : "No file is read or changed."} ${out ? "" : "Real engines also append it to a log, in case of a crash."}`, q);
    if (!full) return;
    s.runs.unshift({ id: ++s.made, rows: s.mem.slice().sort((a, b) => a.k < b.k ? -1 : 1) }); s.mem = []; s.w++; s.open = [s.made]; s.ev = "flush";
    add([at("self.runs.insert"), at("self.mem = {}")], s, `Three names: the pad is full. Lena copies them in A to Z order onto sheet ${s.made} and walks to the cabinet <b>once for all three</b>. ${s.runs.length > 2 ? "The pile grows, and searching gets longer." : ""}`,
      `The memtable is full, so it's <b>flushed</b>: sorted and written as a new file in one go. This file (an <b>SSTable</b>) never changes again. ${s.runs.length > 2 ? "With every file, reads get slower." : ""}`);
  }
  const out = s => ({ mem: Object.fromEntries(s.mem.map(x => [x.k, x.v])), runs: s.runs.map(r => r.rows.map(x => [x.k, x.v])), found: s.found });

  PLAY({
    id: "db.lsm",
    name: { e: "A notepad, and sheets that nobody changes", c: "An LSM tree: memtable, sorted files, compaction" },
    story: { e: "Lena looks after a guest house. Who is in which room? A big book in the cabinet would mean a walk for every change. So Lena uses a notepad, and files it as a sheet when it has three names.", c: "Writes go into the <b>memtable</b>. When it's full, it becomes a sorted file that never changes. Reads look at the newest first, and <code>compact()</code> merges the files. Compare the work with a B-tree." },
    start: { hint: "no", first: FIRST },
    restart: true,
    inputs: [{ k: "hint", n: { e: "First letters in the corner of each sheet", c: "Filter for each file" }, t: "pick", opts: [["no", { e: "No", c: "None" }], ["yes", { e: "Yes", c: "First letters" }]] }],
    tries: [
      { n: { e: "Search with corner letters", c: "Skip files with a filter" }, inp: { hint: "yes", first: ["in:Ana", "out:Ben", "gCleo", "gAdam"] } },
      { n: { e: "Look for someone who isn't here", c: "A missing key" }, inp: { hint: "no", first: ["in:Ana", "in:Ben", "in:Dan", "in:Ana", "in:Cleo", "gEva"] } },
      { n: { e: "One guest moves all the time", c: "Overwrite one key" }, inp: { hint: "no", first: ["in:Ana", "in:Ana", "in:Ana", "in:Eva", "gAna"] } },
    ],
    random(r) { const a = [], w = () => WHO[Math.floor(r() * 6)]; for (let i = 0; i < 4; i++) a.push((r() < .7 ? "in:" : "out:") + w()); a.push("g" + w()); if (r() < .4) a.push("merge"); a.push("g" + w()); return { hint: r() < .5 ? "yes" : "no", first: a }; },
    hint: { e: "Press a guest at the top: Lena looks for their room. Then use the buttons to give this guest a new room, or to let them leave.", c: "Press a key to call <code>get()</code>. The buttons call <code>put()</code> and <code>delete()</code> for that key." },
    code,
    run(inp, add) {
      const s = { mem: [{ k: "Dan", v: 9, id: 4 }], runs: [{ id: 1, rows: [{ k: "Ana", v: 4, id: 1 }, { k: "Ben", v: 7, id: 2 }, { k: "Cleo", v: 2, id: 3 }] }], made: 1, uid: 4, room: 11, sel: "Ana", w: 0, r: 0, p: 0, g: 0, hit: null, open: [], opened: 0, vain: 0, ev: "", found: [], asked: [] };
      add(null, s, "Sheet 1 is in the cabinet, and Dan is on the notepad. The guests will move in and out now. Watch who has to walk, and when.", "One key is in the memtable, and three are in file 1, sorted by key. File 1 is on disk and will never be changed.");
      for (const a of inp.first) act(s, a, add, inp);
      return out(s);
    },
    draw(s, { inp, code: X }) {
      const hint = inp.hint === "yes", N = [], cols = [{ id: 0, rows: s.mem }].concat(s.runs), rows = Math.max(3, ...cols.map(c => c.rows.length));
      cols.forEach((c, i) => {
        const x = 46 + i * 89.3, L = i && hint ? " " + letters(c.rows).join("") : "";
        N.push({ k: "h" + c.id, x, y: 20, box: true, bw: 84, v: i ? (X ? `File ${c.id}` : `Sheet ${c.id}`) + L : X ? "memtable" : "Notepad", cls: s.open.includes(c.id) || (!i && s.ev === "put") ? "on" : "" });
        c.rows.forEach((e, j) => N.push({ k: "e" + e.id, x, y: 62 + j * 38, box: true, bw: 80, v: X ? `${e.k}: ${py(e.v)}` : e.v === null ? `${e.k}: left` : `${e.k}: ${e.v}`, cls: e.id === s.hit ? s.ev === "found" ? "ok" : "on" : e.v === null ? "wait" : "" }));
        if (!c.rows.length) N.push({ k: "none" + c.id, x, y: 62, box: true, bw: 80, v: "empty", cls: "dim" });
      });
      return [
        { t: "cells", cap: X ? "Press a key: get()" : "Press a guest: where are they?", items: WHO.map(k => ({ v: k, k, tap: "g" + k, lbl: (X ? "Look up " : "Look for ") + k, cls: k === s.sel ? "on" : "" })) },
        { t: "graph", k: "g", h: 44 + rows * 38, mw: 520, cap: X ? "In memory, then on disk: newest file on the left" : "On the desk, then in the cabinet, newest first", alt: X ? "The memtable and the sorted files" : "The notepad and the sheets", nodes: N, edges: [] },
        { t: "table", cols: [X ? "Disk accesses" : "Work at the cabinet", X ? "LSM" : "Sheets", X ? "B-tree" : "One big book"], rows: [{ k: "w", cells: [X ? "writes" : "Walks to write", s.w, s.p], cls: ["put", "flush", "merge"].includes(s.ev) ? "on" : "" }, { k: "r", cells: [X ? "reads" : "Looks to find", s.r, s.g], cls: ["found", "missing"].includes(s.ev) ? "on" : "" }] },
      ];
    },
    acts: (s, { code: X }) => [
      { k: "in:" + s.sel, n: { e: `${s.sel}: new room`, c: `put("${s.sel}")` }, ic: X ? "" : "write" },
      { k: "out:" + s.sel, n: { e: `${s.sel} leaves`, c: `delete("${s.sel}")` }, ic: X ? "" : "close" },
      { k: "merge", n: { e: "Merge sheets", c: "compact()" }, ic: X ? "" : "blocks" },
    ],
    act: (s, key, add, inp) => act(s, key, add, inp),
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Make Lena open 3 sheets for one single guest", c: "Make one get() read 3 files" }, ok: x => x.s.opened >= 3, by: { inp: { hint: "no", first: FIRST }, acts: ["in:Dan", "in:Ana", "in:Ben", "gCleo"] } },
      { n: { e: "Get an empty cabinet: no sheet, and no \"left\" note either", c: "Get an empty disk: no file and no tombstone left" }, ok: x => x.s.ev === "merge" && !x.s.runs.length, by: { inp: { hint: "no", first: FIRST }, acts: ["out:Ana", "out:Cleo", "out:Dan", "merge"] } },
      { n: { e: "Switch on the corner letters, and still make Lena open a sheet for nothing", c: "With the filter on, make a get() read a file for nothing" }, ok: x => x.inp.hint === "yes" && x.s.vain > 0, by: { inp: { hint: "yes", first: ["in:Ana", "out:Ben", "gAdam"] } } },
    ],
    think: ["Ask what there is more of: <b>writing or reading</b>? Many writes fit an LSM tree, many reads and small changes fit a B-tree.", "If files never change, every change is a new entry, and the newest one wins. That goes for deletes too.", "Work you put off comes back later. Ask when the merging happens, and what it slows down.", "A filter that can say \"surely not here\" saves most of the useless looks."],
    life: ["RocksDB, LevelDB and Cassandra store data like this. PostgreSQL and MySQL's InnoDB use B-trees.", "Services that record measurements all day, such as temperatures, write far more than they read.", "Many people drop receipts in a box during the month and sort them all at once at the end."],
    map: [["The notepad", "<code>mem</code>, the memtable"], ["A sheet in the cabinet", "A sorted file, or SSTable (<code>run</code>)"], ["Filing a full pad", "Flush"], ["\"Ben: left\"", "A tombstone, <code>None</code>"], ["Merging sheets", "<code>compact()</code>"], ["The letters in the corner", "The Bloom filter's job"], ["One big book in the cabinet", "A B-tree, changed in place"]],
    limit: "The table counts in a simple way: one for each file written or read, and one for each change or search in the B-tree. It isn't a measurement. Real files hold thousands of keys, and both kinds keep a lot in memory. Both also write a log first, so that a crash loses nothing. A real Bloom filter is a row of bits in memory instead of first letters, but it makes the same kind of mistake. Real compaction usually merges only some files, so tombstones often stay longer.",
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
