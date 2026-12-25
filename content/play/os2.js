// ==== os.stackheap ====
{
// Stack and heap: notes on a desk go when a job is finished, boxes in the storeroom stay as long as somebody mentions them.
(() => {
  const c = x => `<code>${x}</code>`, ROOM = 5, LIST = 4, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const boxes = L => (L.length > 1 ? "boxes " : "box ") + and(L), Boxes = L => boxes(L).replace("b", "B");
  // where a box stands: next to the note that asked for it. If that place is taken, beside the wall list, then from the top. It never moves after that
  const place = (s, row) => { const used = s.heap.map(b => b.at); return [row * 2, 10, 8, 6, 4, 2, 0, ...Array(12).keys()].find(p => !used.includes(p)); };
  const held = (s, id) => s.frames.some(b => b === id) || s.kept.includes(id);
  // take away every box that no note and no list mentions
  const sweep = s => { s.gone = s.heap.filter(b => !held(s, b.id)); s.heap = s.heap.filter(b => held(s, b.id)); return s.gone.map(b => b.id); };
  const who = (s, id, code) => { const L = s.frames.map((b, i) => b === id ? (code ? `task(${i + 1})` : `note ${i + 1}`) : "").filter(Boolean); if (s.kept.includes(id)) L.push(code ? "kept" : "the wall list"); return and(L); };
  const ask = (s, k, q) => s.asked.includes(k) ? null : (s.asked.push(k), q);

  function press(s, key, add) {
    const n = s.frames.length, box = n ? s.frames[n - 1] : null, job = `Job ${n}`; s.gone = []; s.fell = 0; s.look = null; s.last = key;
    const no = (e, code) => { s.last = "no"; add(null, s, e, code); };
    if (key.slice(0, 3) === "box") {
      const id = +key.slice(3), here = s.heap.some(b => b.id === id); s.look = here ? id : null;
      return here ? no(`Box ${id} is still here because it's mentioned on ${who(s, id)}. The storeroom itself doesn't care which job is on top.`, `Object ${id} is alive because ${who(s, id, 1)} still ${s.frames.filter(b => b === id).length + s.kept.includes(id) > 1 ? "refer" : "refers"} to it. While one reference is left, it stays.`) : no(`Box ${id} has already been cleared away. Nobody mentioned it any more.`, `Object ${id} has been freed: no reference to it was left.`);
    }
    if (key.slice(0, 4) === "note") {
      const k = +key.slice(4); if (k === n) return press(s, "return", add);
      return k > n ? no(`There is no note ${k} on the desk now. Press "New job" to put one there.`, `There is no frame ${c(`task(${k})`)} now. Press ${c("task()")} to make a call.`) : no(`Only the top note can be finished. Job ${k} waits until everything above it is done.`, `${c(`task(${k})`)} waits inside its call to ${c(`task(${k + 1})`)}. Only the top frame runs, so only that one can return.`);
    }
    if (key === "wall") return no(s.kept.length ? `The wall list mentions ${boxes(s.kept)}. It hangs there all day, whatever happens on the desk.` : "The wall list is empty. \"Put on list\" writes the top job's box on it.", s.kept.length ? `${c("kept")} is a global list. It refers to ${s.kept.length === 1 ? "object" : "objects"} ${and(s.kept)}, and no return ever empties it.` : `${c("kept")} is a global list, and it's empty. ${c("kept.append")} adds the box of the top frame.`);
    if (key !== "call" && key !== "clear" && !n) return no("There is no job on the desk, so nobody can do that. Press \"New job\" first.", `No function is running. Make a call first: press ${c("task()")}.`);
    if (key === "call") {
      s.prog.push("call");
      if (n === ROOM) {
        const q = ask(s, "over", { q: { e: `The desk has room for ${ROOM} notes, and all ${ROOM} are taken. The storeroom has plenty of space. What happens to job ${ROOM + 1}?`, c: `All ${ROOM} frames of this small stack are in use, but the heap has lots of room. What does one more call do?` }, opts: [{ e: "Its note goes to the storeroom", c: "Its frame is put on the heap" }, { e: "Everything on the desk falls down", c: "The program gets an error" }, { e: "The oldest note makes room", c: "The oldest frame is removed" }], a: 1, why: { e: "The notes must stay on the desk, in their order. Free space in the storeroom doesn't help the desk.", c: "Frames live on the stack, and its size is fixed. Free heap memory can't help: that's a stack overflow." } });
        s.frames = []; s.fell = n; s.over++; s.last = "over"; const g = sweep(s);
        return add([7], s, `The pile falls off the desk, and <b>all ${ROOM} jobs are lost</b>, not only the new one.${g.length ? ` ${Boxes(g)} ${g.length > 1 ? "are" : "is"} cleared away too, because the notes are gone.` : s.heap.length ? "" : " The storeroom was empty, so space was never short there."}${s.heap.length ? ` ${Boxes(s.kept)} ${s.kept.length > 1 ? "stay" : "stays"}, thanks to the wall list.` : ""}`, `<b>Stack overflow.</b> Python raises ${c("RecursionError")}, which ends every ${c("task")} at once. ${s.heap.length ? `Only what ${c("kept")} refers to is left.` : g.length ? g.length > 1 ? `Objects ${and(g)} lose their last reference and are freed.` : `Object ${g[0]} loses its last reference and is freed.` : "The heap was empty, so memory was never short."}`, q);
      }
      s.frames.push(null);
      const told = !ask(s, "call" + !n, 1);
      return add(n ? [6, 7, 4] : [4], s, told ? n ? `A new job ${n + 1} goes on top, so job ${n} has to wait${n > 1 ? `. That makes ${n} jobs that aren't finished` : ""}.` : "The desk was empty. A new job 1 gets a new note, which knows nothing about the old one." : n ? `Something else has to be done first. Job ${n + 1} gets its own note on top, and job ${n} waits exactly where it stopped.` : "Job 1 gets a sticky note on the desk. Whatever this job must remember goes on it.", told ? n ? `One more frame on top. ${c(`task(${n})`)} waits in line 7${n > 1 ? `, so ${n} calls are waiting now` : ""}.` : `A fresh frame: ${c("box")} is ${c("None")} again. Nothing is left of the earlier call's variables.` : n ? `${c(`task(${n + 1})`)} gets its own frame on top, with its own ${c("depth")} and ${c("box")}. ${c(`task(${n})`)} is stopped in the middle of line 7.` : `The call puts a <b>frame</b> on the stack. It holds the local variables ${c("depth")} and ${c("box")}.`);
    }
    if (key === "clear") {
      s.prog.push("clear"); if (!s.kept.length) return add(n ? [12, 13] : null, s, "The list was empty already, so nothing changes.", `${c("kept")} was already empty.`);
      const was = s.kept; s.kept = []; const g = sweep(s), left = was.filter(x => !g.includes(x));
      return add(n ? [12, 13] : null, s, g.length ? `The list is wiped. Nobody mentions ${boxes(g)} now, so ${g.length > 1 ? "they are" : "it is"} cleared away.${left.length ? ` ${Boxes(left)} ${left.length > 1 ? "stay" : "stays"}: a note still says so.` : ""}` : `The list is wiped, but ${boxes(was)} ${was.length > 1 ? "are" : "is"} also on a note. So nothing leaves the storeroom yet.`, g.length ? `${c("kept.clear()")} drops the references. ${g.length > 1 ? `Objects ${and(g)} have` : `Object ${g[0]} has`} none left, so Python frees the memory.` : `${c("kept")} is empty again, but a frame still refers to ${was.length > 1 ? "objects" : "object"} ${and(was)}. So nothing is freed.`);
    }
    if (key === "make") {
      s.prog.push("make"); const old = box, id = s.next++, told = !ask(s, "make", 1); s.frames[n - 1] = id; const slot = place(s, n - 1), g = sweep(s); s.heap.push({ id, at: slot, by: n });
      return add([8, 9], s, `${told ? `Box ${id} goes into the storeroom, and its number goes on note ${n}.` : `${job} needs something too big for a note. It goes into the storeroom as box ${id}, and the note only says <b>where to find it</b>.`}${old ? g.length ? ` The note no longer says box ${old}, and nobody else does. So that box is cleared away.` : ` Box ${old} stays, because ${who(s, old)} ${who(s, old).includes(" and ") ? "mention" : "mentions"} it.` : ""}`,
        `${told ? `Object ${id} is made on the heap. ${c(`task(${n})`)} gets a reference to it in its ${c("box")}.` : `${c("Box()")} makes an object on the <b>heap</b>. The frame holds only a reference to it, in ${c("box")}.`}${old ? g.length ? ` Object ${old} has lost its last reference, so it's freed.` : ` Object ${old} lives on, because ${who(s, old, 1)} still ${who(s, old).includes(" and ") ? "refer" : "refers"} to it.` : ""}`);
    }
    if (key === "keep") {
      if (!box) return no(`${job} has no box yet, so there is nothing to write on the list. Press "Make a box" first.`, `${c("box")} is still ${c("None")} in this frame. Make an object first.`);
      if (s.kept.includes(box)) return no(`Box ${box} is on the wall list already. Once is enough.`, `${c("kept")} refers to object ${box} already.`);
      if (s.kept.length === LIST) return no(`The wall list in this picture has room for ${LIST} boxes. Wipe it first.`, `In this picture ${c("kept")} stops at ${LIST}. A real list could grow and grow. Clear it first.`);
      s.prog.push("keep"); s.kept.push(box);
      return add([10, 11], s, `Box ${box} goes on the list on the wall. That list isn't on the desk, so it isn't thrown away when a job is finished.`, `The global list ${c("kept")} now refers to object ${box} too. It belongs to no frame, so no return can remove it.`);
    }
    // return, with or without the box
    const up = key === "give"; if (up && !box) return no(`${job} has no box to hand over. Press "Make a box" first, or just finish.`, `${c("box")} is ${c("None")} here, so there is no object to return.`);
    s.prog.push(key); const old = n > 1 ? s.frames[n - 2] : null, lone = box && s.frames.filter(b => b === box).length === 1 && !s.kept.includes(box);
    s.frames.pop(); if (up && n > 1) s.frames[n - 2] = box; const g = sweep(s);
    let q = null;
    if (!up && box && lone) q = ask(s, "free", { q: { e: `Job ${n} is finished, and its note goes in the bin. What happens to box ${box}?`, c: `task(${n}) returns and its frame is gone. What happens to object ${box} on the heap?` }, opts: [{ e: "It stays, the storeroom is never emptied", c: "It stays until the program ends" }, { e: "It moves onto the next note", c: "It moves to the caller's frame" }, { e: "Nobody mentions it now, so it's cleared away", c: "Nothing refers to it now, so it's freed" }], a: 2, why: { e: `Only that one note said where box ${box} is. A box that nobody can find is of no use to anyone.`, c: `The frame held the last reference. Python counts references and frees an object when the count reaches 0.` } });
    else if (!up && box && s.kept.includes(box)) q = ask(s, "stay", { q: { e: `Job ${n} is finished, and its note goes in the bin. What happens to box ${box}, which is on the wall list?`, c: `task(${n}) returns. Its box is also in kept. What happens to object ${box}?` }, opts: [{ e: "It stays in the storeroom", c: "It stays on the heap" }, { e: "It goes with the note", c: "It's freed with the frame" }, { e: "It's cleared away soon", c: "It's freed by the next call" }], a: 0, why: { e: "The wall list still mentions it. The note is thrown away, but the box isn't on the note, only its number.", c: "kept still refers to it. A return removes the frame, not the objects that something else can still reach." } });
    else if (up && old && g.includes(old)) q = ask(s, "swap", { q: { e: `Job ${n} hands box ${box} down to job ${n - 1}. But that note already says box ${old}. What happens to box ${old}?`, c: `task(${n}) returns object ${box}, and the caller stores it in box. What happens to object ${old}, which was there before?` }, opts: [{ e: "Its number is replaced, and it's cleared away", c: "It loses its last reference and is freed" }, { e: `It stays next to box ${box}, on the same note`, c: "Both stay: the frame now refers to two" }, { e: `Job ${n}'s note stays to look after it`, c: `The frame of task(${n}) stays for it` }], a: 0, why: { e: "There is one line for a box on the note. Once the new number is there, nobody knows about the old box.", c: "box is one variable. Assigning to it drops the old reference, and that was the only one." } });
    const last = !s.frames.length, wait = last ? "The desk is empty." : `Job ${n - 1} goes on where it stopped.`;
    const back = n > 1 ? [7] : [];
    return add(up ? [14, 15, ...back] : [16, 17, ...back], s,
      up ? n > 1 ? `${job} is finished, but <b>box ${box} lives on</b>: its number is now on note ${n - 1}. The box itself never moved.${old && g.includes(old) ? ` Box ${old} was only on that note, so it's gone.` : ""}` : `${job} hands over box ${box}, but nobody is waiting for it. ${g.length ? "So it's cleared away." : "It stays only because of the wall list."}`
        : `${job}'s note is thrown away. ${box ? g.length ? `Nobody mentions box ${box} any more, so it's cleared away too.` : `Box ${box} stays, because ${who(s, box)} ${who(s, box).includes(" and ") ? "mention" : "mentions"} it.` : "There was no box on it."} ${wait}${last && s.heap.length ? ` ${s.heap.length === 1 ? "One box is" : s.heap.length + " boxes are"} still in the storeroom.` : ""}`,
      up ? n > 1 ? `The frame is gone, but the caller's ${c("box")} now refers to object ${box}, so it lives on.${old && g.includes(old) ? ` Object ${old} has no reference left and is freed.` : ""}` : `The value goes to the main program, which doesn't store it. ${g.length ? `So object ${box} is freed.` : `It lives on only because of ${c("kept")}.`}`
        : `The frame is popped: that's just moving the top of the stack back. ${box ? g.length ? `It held the last reference, so object ${box} is freed.` : `Object ${box} stays: ${who(s, box, 1)} still ${who(s, box).includes(" and ") ? "refer" : "refers"} to it.` : "It referred to no object."}`, q);
  }
  const outOf = s => ({ frames: s.frames.map((b, i) => [i + 1, b]), heap: s.heap.map(b => b.id).sort((x, y) => x - y), kept: s.kept });
  const st = L => ({ first: L.split(" ").filter(Boolean) });
  PLAY({
    id: "os.stackheap",
    name: { e: "Notes on the desk, boxes in the storeroom", c: "Stack frames and heap objects" },
    story: { e: "You work alone at a desk. Each job gets a sticky note, and if another job comes in between, its note goes <b>on top</b>. Big things go into a box in the storeroom, and the note only says which box. A box that nobody mentions is cleared away.", c: `Each call of ${c("task()")} puts a <b>frame</b> on the stack. Each ${c("Box()")} is an object on the <b>heap</b>, and frames only refer to it. The arrows are the references.` },
    start: st("call make call make return call make give keep"),
    tries: [
      { n: { e: "One job too many", c: "Stack overflow" }, inp: st("call make call call call call call") },
      { n: { e: "The list nobody wipes", c: "A memory leak" }, inp: st("call make keep return call make keep return call make keep return") },
      { n: { e: "Two know the same box", c: "Two references" }, inp: st("call call make keep give clear") },
      { n: { e: "Empty desk", c: "Empty stack" }, inp: st("") },
    ],
    random(r) { const L = ["call", "call", "make", "make", "keep", "give", "return", "clear"], o = ["call"]; for (let i = 0, d = 1; i < 9; i++) { const k = d ? L[Math.floor(r() * 8)] : "call"; o.push(k); d += k === "call" ? 1 : k === "give" || k === "return" ? -1 : 0; if (d > ROOM) d = 0; } return { first: o }; },
    hint: { e: "The buttons under the picture do the work. Press a box to learn why it's still there. Press the top note to finish that job.", c: "Each button sends one word to the loop in <code>task()</code>. Press an object to see what keeps it alive, or the top frame to return." },
    code: R`kept = []  # global: outside every frame

def task(depth):
    box = None
    for press in presses:  # your buttons
        if press == "call":
            box = task(depth + 1) or box
        elif press == "make":
            box = Box()
        elif press == "keep":
            kept.append(box)
        elif press == "clear":
            kept.clear()
        elif press == "give":
            return box
        elif press == "return":
            return None`,
    run({ first }, add) {
      const s = { frames: [], heap: [], kept: [], gone: [], fell: 0, over: 0, next: 1, look: null, last: "", prog: [], asked: [] };
      add(null, s, `The desk is empty, with room for ${ROOM} notes. The storeroom is empty too, and there is a list on the wall. ${first.length ? "Watch a few jobs first. Then it's your desk." : "It's your desk: press \"New job\"."}`, `No call is running. The stack has room for ${ROOM} frames in this picture. ${c("kept")} is a global list, outside every frame.`);
      first.forEach((k, i) => press(s, k, i < first.length - 1 ? add : (l, x, e, code, q) => add(l, x, e + " <b>Now it's your desk.</b>", code + " Now you press the buttons.", q)));
      return outOf(s);
    },
    act(s, key, add, inp, o) { let E = o && o.skipped ? "The example was played to its end first. " : ""; press(s, key, (l, x, e, code, q) => { add(l, x, E + e, E + code, q); E = ""; }); },
    acts(s) { const e = !s.frames.length; return [{ k: "call", n: { e: "New job", c: "task()" }, ic: "plus" }, { k: "make", n: { e: "Make a box", c: "box = Box()" }, ic: "box", off: e }, { k: "return", n: { e: "Finish", c: "return" }, ic: "check", off: e }, { k: "give", n: { e: "Finish + give", c: "return box" }, ic: "reply", off: e }, { k: "keep", n: { e: "Put on list", c: "kept.append" }, ic: "pin", off: e }, { k: "clear", n: { e: "Wipe the list", c: "kept.clear" }, ic: "trash" }]; },
    draw(s, { code }) {
      const n = s.frames.length, Y = r => 212 - r * 38, N = [], E = [], X = [270, 330];
      N.push({ k: "wall", x: 72, y: 256, box: true, bw: 132, v: code ? "kept (global)" : "List on the wall", tap: "wall", lbl: code ? "kept, a global list" : "The list on the wall", cls: s.last === "keep" ? "on" : s.last === "clear" ? "seen" : "" });
      for (let i = 0; i < ROOM; i++) { const on = i < n, b = s.frames[i], fell = !on && i < s.fell; N.push({ k: "f" + i, x: 72, y: Y(i), box: true, bw: 132, tap: "note" + (i + 1), lbl: on ? `${code ? `Frame of task(${i + 1})` : `Note of job ${i + 1}`}${b ? `, box ${b}` : ""}${i === n - 1 ? ". Press to finish it" : ""}` : code ? "Room for a frame" : "Room for a note", v: on ? code ? `task(${i + 1}): ${b ? "box •" : "None"}` : `Job ${i + 1}: ${b ? "box " + b : "no box"}` : fell ? (code ? "lost" : "fell down") : "", cls: fell ? "bad" : !on ? "dim" : i === n - 1 ? "on" : "wait" }); if (on && b) E.push({ a: "f" + i, b: "b" + b, dir: true, cls: i === n - 1 || s.look === b ? "on" : "" }); }
      for (const b of s.heap) N.push({ k: "b" + b.id, x: X[b.at % 2], y: b.at < 10 ? Y(b.at >> 1) : 256, box: true, bw: 48, v: code ? "#" + b.id : "Box " + b.id, tap: "box" + b.id, lbl: `${code ? "Object" : "Box"} ${b.id}. Press to see why it's still there`, cls: s.look === b.id ? "ok" : "seen" });
      for (const b of s.gone) if (!s.heap.some(x => x.at === b.at)) N.push({ k: "b" + b.id, x: X[b.at % 2], y: b.at < 10 ? Y(b.at >> 1) : 256, box: true, bw: 48, v: code ? "#" + b.id : "Box " + b.id, tap: "box" + b.id, lbl: `Box ${b.id}, cleared away`, cls: "bad" });
      for (const id of s.kept) E.push({ a: "wall", b: "b" + id, k: "w" + id, dir: true, cls: s.last === "keep" && id === s.kept[s.kept.length - 1] || s.look === id ? "on" : "" });
      return [
        { t: "graph", h: 278, mw: 440, alt: code ? "The stack on the left, the heap on the right" : "The desk on the left, the storeroom on the right", nodes: [{ k: "t1", x: 72, y: 20, r: 1, v: code ? "STACK" : "DESK" }, { k: "t2", x: 300, y: 20, r: 1, v: code ? "HEAP" : "STOREROOM" }, ...N], edges: E },
        { t: "vars", items: [[code ? "frames" : "notes on the desk", `${n} of ${ROOM}`, s.last === "over" ? "bad" : ""], [code ? "objects on the heap" : "boxes", s.heap.length]] },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Let job 4 make a box and hand it down until it's on the note of job 1, the only job left", c: "Create an object in task(4) and return it down to task(1), the only frame left" }, ok: x => x.s.frames.length === 1 && x.s.heap.some(b => b.id === x.s.frames[0] && b.by === 4), by: { inp: st(""), acts: ["call", "call", "call", "call", "make", "give", "give", "give"] } },
      { n: { e: "Make the pile fall although the storeroom is completely empty", c: "Overflow the stack while there is no object on the heap" }, ok: x => x.s.last === "over" && !x.s.heap.length && !x.s.gone.length && x.acts.length > 0, by: { inp: st(""), acts: ["call", "call", "call", "call", "call", "call"] } },
      { n: { e: "No job on the desk, no pile that fell, and still 3 boxes in the storeroom", c: "Leave 3 objects on the heap with an empty stack and no overflow" }, ok: x => !x.s.frames.length && !x.s.over && x.s.heap.length >= 3 && x.acts.length > 0, by: { inp: st(""), acts: ["call", "make", "keep", "make", "keep", "make", "keep", "return"] } },
    ],
    think: ["Ask of any data: <b>must it live longer than the call that made it?</b> If not, the frame takes care of it. If so, it needs the heap.", "Memory that keeps growing? Look for a list or cache that is still <b>mentioning</b> things nobody uses.", "A stack overflow almost always means calls without an end, or data nested very deeply. More RAM doesn't help. Use a loop with your own list instead.", "Two names can point to the same object. Copying the name doesn't copy the object."],
    life: ["The \"Back\" button: the newest page is on top, and you leave them in reverse order.", "Endless recursion in Python ends with <code>RecursionError</code>, by default after about 1000 nested calls.", "A browser tab that gets slower all day: often old data that something on the page still refers to.", "Cloakrooms: you carry a small ticket, not the coat."],
    map: [["The desk with its notes", "The call stack"], ["One sticky note", "A frame: the local variables of one call"], ["The storeroom", "The heap"], ["\"Box 3\" written on a note", "A reference to an object"], ["The list on the wall", "The global list <code>kept</code>"], ["Clearing away what nobody mentions", "Garbage collection (here: counting references)"], ["The pile falls down", "Stack overflow, <code>RecursionError</code>"]],
    limit: `The room for ${ROOM} notes is made up, to keep the picture small. A real stack has megabytes, enough for thousands of calls. Boxes are cleared at once here, as Python usually does it. Java clears up later, in rounds, and in C nobody does: the program must free each object itself. Desk and storeroom are also not two kinds of memory. Both are in the same RAM.`,
    // the shown function, really running: the presses come from an iterator that can also look at the live frames and objects
    pre: `import sys, weakref
class Box:
    made = []
    def __init__(self): self.id = len(Box.made) + 1; Box.made.append(weakref.ref(self))
class Presses:
    def __init__(self, L): self.it, self.end = iter(L), None
    def frames(self):
        f, out = sys._getframe(2), []
        while f:
            if f.f_code.co_name == "task": out.append(f)
            f = f.f_back
        return out[::-1]
    def look(self, F):
        self.end = {"frames": [[f.f_locals["depth"], f.f_locals["box"] and f.f_locals["box"].id] for f in F],
            "heap": sorted(r().id for r in Box.made if r()), "kept": [b.id for b in kept]}
    def __iter__(self):
        if len(self.frames()) > ${ROOM}: raise RecursionError
        return self
    def __next__(self):
        for p in self.it: return p
        if self.end is None: self.look(self.frames())
        raise StopIteration
def play(L):
    global presses
    Box.made = []; presses = Presses(L)
    for p in presses.it:
        if p == "clear": kept.clear()
        else:
            try: task(1)
            except RecursionError: pass
    if presses.end is None: presses.look([])
    return presses.end`,
    py(inp, acts) { return `play(${JSON.stringify(this._end(inp, acts).prog)})`; },
    _end(inp, acts) { let s; this.run(PLAYER.copy(inp), (l, x) => { s = x; }); for (const a of acts) press(s, a, () => {}); return s; },
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
}
// ==== os.fs ====
// File system: names lead to numbered cards, cards lead to blocks. Every change takes two writes, and the power can fail between them.
(() => {
  const c = x => `<code>${x}</code>`, FILES = [["trip", 2], ["song", 3], ["cake", 1], ["map", 2]], MORE = { trip: ["holiday", "summer", "beach"], song: ["music", "tune", "dance"], cake: ["recipe", "dessert", "baking"], map: ["route", "way", "city"] }, ROWS = 4, BLOCKS = 8;
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], lockers = L => (L.length > 1 ? "lockers " : "locker ") + and(L), nameN = n => n + (n === 1 ? " name" : " names");
  const names = (s, n) => Object.keys(s.names).filter(k => s.names[k] === n), usedBy = (s, b) => Object.keys(s.inodes).find(n => s.inodes[n][1].includes(b));
  const ask = (s, k, q) => s.asked.includes(k) ? null : (s.asked.push(k), q);
  // what is wrong on the disk right now: a wrong count, a card without a name, a name without a card or with somebody else's
  const wrong = s => { const L = []; for (const n in s.inodes) { const k = names(s, +n).length; if (k !== s.inodes[n][0]) L.push("i" + n); } for (const k in s.names) if (!s.inodes[s.names[k]] || s.made[s.names[k]] !== s.what[k]) L.push("n" + k); return L; };
  const put = (s, [t, k, v]) => { if (v === null) delete s[t][k]; else s[t][k] = v; };
  // the lines of the shown code for each operation
  const LN = { create: [4, 5], link: [8, 9, 10], unlink: [13, 14, 15, 16] };

  function press(s, key, add, inp) {
    const J = inp.journal === "on", nm = s.pick; s.last = []; s.off = false; s.open = null;
    const no = (e, code, l) => add(l || null, s, e, code), tail = J ? [20, 21, 22] : [19, 20], loop = J ? [19, 20, 21] : [19, 20];
    if (key.slice(0, 2) === "n:") {   // open a name
      const k = key.slice(2); if (!(k in s.names)) return no(`The name "${k}" isn't on the list now, so there is nothing to open.`, `${c(`"${k}"`)} isn't in ${c("names")} now.`);
      s.pick = k; const n = s.names[k], I = s.inodes[n]; s.open = k; s.last = ["n" + k, "i" + n];
      if (!I) return no(`"${k}" says card ${n}, but <b>there is no card ${n}</b>. The name leads nowhere, and the things can't be found.`, `${c(`names["${k}"]`)} is ${n}, but ${c("inodes")} has no ${n}: a dangling name. Opening it fails.`);
      const w = s.made[n], own = s.what[k];
      return w === own ? no(`"${k}" is chosen. The list says card ${n}, and card ${n} says ${lockers(I[1])}. That's where the things for "${w}" are.`, `${c(`"${k}"`)} → inode ${n} → blocks ${and(I[1])}. The inode has no name in it, only the count and the blocks.`)
        : no(`"${k}" used to lead to the things for "${own}". But card ${n} was thrown away and used again, so <b>it now opens somebody else's "${w}"</b>.`, `${c(`"${k}"`)} still holds inode number ${n}. The number was reused, so the name now opens the blocks of ${c(`"${w}"`)}.`);
    }
    if (/^[ib]\d/.test(key)) {
      const n = +key.slice(1);
      if (key[0] === "b") { const u = usedBy(s, n); if (!u) return no(`Locker ${n} is free. ${s.old[n] ? `The things for "${s.old[n]}" may still lie in it until somebody needs the locker.` : "Nobody has used it yet."}`, `No inode lists block ${n}, so it's free. ${s.old[n] ? `Deleting didn't erase it: the bytes of ${c(`"${s.old[n]}"`)} stay until the block is used again.` : "It has never been written."}`); return no(`Locker ${n} is taken, because card ${u} lists it. The locker itself doesn't say which name leads to it.`, `Block ${n} belongs to inode ${u}. A block holds only data: no name, no owner.`); }
      const I = s.inodes[n]; if (!I) return no(`There is no card ${n} now.`, `There is no inode ${n} now.`);
      const L = names(s, n); return no(`Card ${n} says: ${nameN(I[0])}, ${lockers(I[1])}. ${L.length === I[0] ? "The list agrees." : `But the list has ${L.length ? "only " + nameN(L.length) : "no name"} for it.`.replace(/only (\d)/, (m, d) => +d > I[0] ? d : m)}`, `Inode ${n}: links = ${I[0]}, blocks = [${I[1].join(", ")}]. ${L.length === I[0] ? "The count matches the directory." : `But the directory has ${L.length} ${L.length === 1 ? "entry" : "entries"} for it.`}`);
    }
    if (key === "cut") { s.cut = !s.cut; return no(s.cut ? "The fire alarm is set. It will ring in the middle of the next change, after the first of its two steps." : "The alarm is off again. Changes run to their end.", s.cut ? `The power will fail inside the next ${c("save()")}, after its first write.` : "No power cut. The next change runs to its end."); }
    // what is to be changed
    let w1, w2, op, what, e1, c1, e2, c2, q = null, file = null, I = null, n = null;
    if (key === "create") {
      file = FILES.find(f => !s.born.includes(f[0])) || FILES.find(f => !(f[0] in s.names) && !Object.values(s.made).includes(f[0])) || FILES.find(f => !(f[0] in s.names));
      const free = Array.from({ length: BLOCKS }, (_, i) => i + 1).filter(b => !usedBy(s, b));
      if (Object.keys(s.names).length >= ROWS || !file) return no("The list in this picture has room for 4 names. Delete one first.", `The picture stops at 4 names. Unlink one first.`);
      if (free.length < file[1]) return no(`"${file[0]}" needs ${file[1]} ${file[1] > 1 ? "lockers" : "locker"}, but ${free.length ? `only ${free.length} ${free.length === 1 ? "is" : "are"}` : "none is"} free. ${wrong(s).some(x => x[0] === "i" && !names(s, +x.slice(1)).length) ? "Some are taken by a card that no name leads to." : "Delete something first."}`, `${c(`"${file[0]}"`)} needs ${file[1]} ${file[1] > 1 ? "blocks" : "block"}, and ${free.length || "none"} ${free.length > 1 ? "are" : "is"} free. ${wrong(s).some(x => x[0] === "i" && !names(s, +x.slice(1)).length) ? "An inode without a name holds the others." : "Unlink something first."}`);
      n = 1; while (s.inodes[n]) n++; const B = free.slice(0, file[1]), k = file[0], reuse = Object.keys(s.names).find(x => s.names[x] === n);
      op = "create"; what = k; s.born.push(k); w1 = ["inodes", n, [1, B]]; w2 = ["names", k, n]; s.pick = k;
      e1 = `The things for "${k}" go into ${lockers(B)}. A new card, number ${n}, says so.${reuse ? ` Look at "${reuse}": it still says card ${n}!` : " Without a name, nobody could find that card yet."}`; c1 = `Inode ${n} is written: links = 1 and the block numbers. ${reuse ? `The old name ${c(`"${reuse}"`)} still points to number ${n}!` : "No directory entry points to it yet."}`;
      e2 = `Now the name goes on the list: "${k}" is card ${n}. The name is only on this list, not on the card.`; c2 = `The directory gets the entry ${c(`"${k}" → ${n}`)}. A directory is just that: names and inode numbers.`;
    } else {
      if (!nm || !(nm in s.names)) return no(Object.keys(s.names).length ? "Press a name in the picture first, to choose it." : "The list is empty. Store something first.", Object.keys(s.names).length ? "Press a name first, to choose it." : "The directory is empty. Create a file first.");
      n = s.names[nm]; I = s.inodes[n]; s.last = ["n" + nm];
      if (!I) return no(`"${nm}" says card ${n}, but there is no such card. ${key === "link" ? "There is nothing to give a second name to." : "The caretaker is stuck. This list needs a repair."}`, `${c(`inodes[${n}]`)} doesn't exist: this name is dangling, and the call fails with a ${c("KeyError")}.`, LN[key === "link" ? "link" : "unlink"].slice(0, 2));
      if (key === "link") {
        if (Object.keys(s.names).length >= ROWS) return no("The list in this picture has room for 4 names. Delete one first.", "The picture stops at 4 names. Unlink one first.");
        const f = s.made[n], k = [...MORE[f], f].find(x => !(x in s.names)); op = "link"; what = k; w1 = ["names", k, n]; w2 = ["inodes", n, [I[0] + 1, I[1]]];
        e1 = `"${k}" goes on the list, with the same card number: ${n}. Nothing is copied, and no locker is needed.`; c1 = `A <b>hard link</b>: ${c(`"${k}"`)} gets the same inode number, ${n}. No data is copied. ${c(`"${nm}"`)} isn't more real than ${c(`"${k}"`)}.`;
        e2 = `Card ${n} now says ${nameN(I[0] + 1)}. That number decides later whether the lockers may be emptied.`; c2 = `The link count of inode ${n} goes up to ${I[0] + 1}. Without it, nobody could tell when the blocks may be freed.`;
        q = ask(s, "link", { q: { e: `"${nm}" gets a second name, "${k}". How many more lockers does that take?`, c: `link("${nm}", "${k}") adds a second name. How many more blocks are needed?` }, opts: [{ e: `${I[1].length}, for a copy of the things`, c: `${I[1].length}, the data is copied` }, { e: "1, for the new name", c: "1, for the new inode" }, { e: "None at all", c: "None" }], a: 2, why: { e: "Both names lead to the same card, and so to the same lockers.", c: "Both names hold the same inode number. There is still one inode and one copy of the data." } });
      } else {
        op = "unlink"; what = nm; const rest = I[0] - 1; w1 = ["names", nm, null]; w2 = ["inodes", n, rest > 0 ? [rest, I[1]] : null]; const others = names(s, n).filter(x => x !== nm);
        e1 = `"${nm}" is crossed off the list. The card and the lockers haven't been touched yet.`; c1 = `The entry ${c(`"${nm}"`)} leaves the directory. Inode ${n} and its blocks are still there.`;
        e2 = rest > 0 ? `Card ${n} now says ${nameN(rest)}, so the lockers stay full.${others.length ? ` ${and(others.map(x => `"${x}"`))} still ${others.length > 1 ? "lead" : "leads"} there.` : " <b>But no name leads there.</b> That space is lost."}` : `That was the last name on the card. So the card is thrown away, and ${lockers(I[1])} ${I[1].length > 1 ? "are" : "is"} free.${others.length ? ` <b>But "${others[0]}" still says card ${n}!</b> The card had counted wrong.` : ""}`;
        c2 = rest > 0 ? `The link count drops to ${rest}. It isn't 0, so the data stays.${others.length ? "" : " But no name is left for it: that space is lost."}` : `The count reaches 0, so inode ${n} and its blocks are freed.${others.length ? ` But ${c(`"${others[0]}"`)} still holds number ${n}: a dangling name.` : ""}`;
        q = rest > 0 && others.length ? ask(s, "del", { q: { e: `You delete "${nm}". Card ${n} says it has ${nameN(I[0])}. What happens to the things in the lockers?`, c: `unlink("${nm}") is called, and inode ${n} has links = ${I[0]}. What happens to the data?` }, opts: [{ e: "They are thrown away", c: "The blocks are freed" }, { e: `They stay, and "${others[0]}" still finds them`, c: `It stays, reachable as "${others[0]}"` }, { e: `They stay, but "${others[0]}" is now empty`, c: `It stays, but "${others[0]}" is broken` }], a: 1, why: { e: "Deleting crosses off a name. The lockers are emptied only when the last name is gone.", c: "unlink removes a name and lowers the count. Data is freed only at links = 0." } }) : null;
      }
    }
    s.ops++;
    const doIt = w => { put(s, w); if (w[0] === "names" && w[2] !== null) s.what[w[1]] = s.made[n]; if (w[0] === "inodes") { if (w[2] === null) { const f = s.made[w[1]]; (I ? I[1] : []).forEach(b => s.old[b] = f); delete s.made[w[1]]; } else if (op === "create") s.made[w[1]] = what; } s.last = [(w[0] === "names" ? "n" : "i") + w[1]]; };
    s.plan = J ? [w1, w2] : []; s.planText = { e: { create: `store "${what}"`, link: `second name "${what}"`, unlink: `delete "${what}"` }[op], c: `${op} "${what}"` };
    const told = J && !ask(s, "plan", 1); doIt(w1); s.crash = null; s.mid = true;
    add([...LN[op], ...loop], s, (J ? told ? "The plan is noted. " : "Both steps are noted in the book first. " : "") + e1, (J ? told ? "The plan is logged. " : `First ${c("journal")} gets the plan of both writes. ` : "") + c1, q);
    if (!s.cut) {
      doIt(w2); s.plan = []; s.mid = false; if (op === "unlink" && !(s.pick in s.names)) s.pick = Object.keys(s.names)[0] || null;
      const L = wrong(s).length; s.done.push(op);
      return add(tail, s, e2 + (J && !L ? told ? " The plan is crossed out." : " Done, so the plan is crossed out." : ""), c2 + (J && !L ? told ? ` ${c("journal")} is empty again.` : ` Both writes are done, so ${c("journal")} is emptied.` : ""));
    }
    s.cut = false; s.off = true; s.last = [];
    const lost = { create: { e: `card ${n} is written, but the name isn't on the list`, c: `inode ${n} is written, but its name isn't` }, link: { e: `there is one more name, but card ${n} hasn't counted it`, c: "the name is written, but the link count isn't" }, unlink: { e: `the name is gone, but card ${n} still counts it`, c: `the name is gone, but inode ${n} isn't updated` } }[op];
    add(null, s, `<b>The alarm rings!</b> Everybody runs out, half way through: ${lost.e}. What the caretaker had in mind is forgotten.`, `<b>Power cut</b> between the two writes: ${lost.c}. Everything in memory is gone, and only the disk is left.`);
    s.off = s.mid = false; const q2 = ask(s, "back" + J, J ? { q: { e: "Everybody comes back. The caretaker finds a plan in the book that isn't crossed out. What's the best thing to do?", c: "After the restart, the journal still holds a plan. What should restart() do?" }, opts: [{ e: "Do both steps of the plan, even if one was done", c: "Repeat both writes, done or not" }, { e: "Check all the cards and lockers one by one", c: "Scan the whole disk for mistakes" }, { e: "Tear out the page and go on", c: "Empty the journal and go on" }], a: 0, why: { e: "The plan says how it must look at the end. Doing a finished step again changes nothing.", c: "Each write sets a full value, not \"plus one\". So writing it twice does no harm." } }
      : { q: { e: "Everybody comes back. Will the caretaker notice that a step is missing?", c: "The machine starts again, without a journal. What does it know about the missing write?" }, opts: [{ e: "Yes, and does the second step", c: "It runs the second write" }, { e: "Yes, and undoes the first step", c: "It takes the first write back" }, { e: "No, nothing says what the plan was", c: "Nothing: there is no trace of the plan" }], a: 2, why: { e: "The list and the cards only show how things are, not what somebody wanted to do.", c: "The disk holds just the current values. To find the mistake, somebody would have to compare everything with everything." } });
    if (J) {
      doIt(w1); doIt(w2); s.last = [w1, w2].map(w => (w[0] === "names" ? "n" : "i") + w[1]); s.plan = []; s.saved.push(op); s.crash = "ok"; if (!(s.pick in s.names)) s.pick = Object.keys(s.names)[0] || null; const L = wrong(s).length;
      return add([25, 26], s, `The book says what was planned, so the caretaker does both steps again and crosses out the page. ${L ? "This change is complete, but the older damage is still there." : "The list and the cards agree, as if nothing had happened."}`, `${c("restart()")} puts both writes from ${c("journal")} on the disk again. ${L ? "This change is complete. The older damage stays." : "The change is complete, and the structure is consistent."}`, q2);
    }
    const hint = !s.try; s.try = true; s.crash = "bad"; s.hurt++; if (!(s.pick in s.names)) s.pick = Object.keys(s.names)[0] || null;
    // the damage as it really is: an older mistake can make it bigger, or hide it
    const L = names(s, n), k = L.length, says = I ? I[0] : 1, quiet = "Nobody notices. ", B = op === "create" ? w1[2][1] : [];
    const end = op === "create" ? k ? { e: `${quiet}The new name is missing, and the old name "${L[0]}" now opens these things. They belong to somebody else.`, c: `The new name was never written. The old name ${c(`"${L[0]}"`)} now opens these blocks, and they belong to another file.` }
        : { e: `${quiet}${lockers(B).replace("l", "L")} ${B.length > 1 ? "are" : "is"} taken, but no name leads there. <b>That space is lost.</b>`, c: `Inode ${n} has no name, but it keeps its blocks. That space is lost until somebody checks the whole disk.` }
      : !k ? { e: `${quiet}No name leads to card ${n} any more, but its lockers stay full. <b>That space is lost.</b>`, c: `Inode ${n} has no name left, but links is still ${says}. Its blocks are lost.` }
      : k > says ? { e: `${quiet}Card ${n} says ${nameN(says)}, but the list has ${k}. Now delete one of them and see what happens.`, c: `Inode ${n} has links = ${says}, but ${k} names point to it. The count will reach 0 too early, and data still in use will be freed.` }
      : k < says ? { e: `${quiet}Card ${n} says ${nameN(says)}, but the list has only ${k}. So its lockers won't be emptied, even after the last name is gone.`, c: `Inode ${n} has links = ${says}, but only ${k} ${k > 1 ? "names point" : "name points"} to it. Deleting them all won't bring it to 0, so its blocks won't be freed.` }
      : { e: `${quiet}By pure luck, this mistake cancels out an older one: card ${n} says ${nameN(says)}, and the list has ${k}.`, c: `By pure luck, this cancels out an older mistake: links = ${says}, and ${nameN(k)} in the directory.` };
    add(null, s, `${end.e} ${!hint ? "" : "<b>Turn on the notebook and try again.</b>"}`.trim(), `${end.c} ${!hint ? "" : "Now turn on the journal."}`.trim(), q2);
  }
  const outOf = s => ({ names: s.names, inodes: s.inodes, open: s.plan.length });
  const S = (journal, first) => ({ journal, first: first.split(" ").filter(Boolean) });
  PLAY({
    id: "os.fs",
    name: { e: "A list, some cards and eight lockers", c: "Names, inodes, blocks and a power cut" },
    story: { e: "A caretaker stores people's things in lockers. The <b>list</b> at the door has the names, each with a card number. The <b>card</b> says which lockers, and how many names lead to it. Every change takes two steps, and a fire alarm can ring in between.", c: `The directory ${c("names")} maps each name to an <b>inode</b> number. The inode holds the link count and the block numbers. Each change needs two writes, and the power can fail between them.` },
    start: S("off", "create link delete cut delete"),
    inputs: [{ k: "journal", n: { e: "Notebook: plan first, then do", c: "Journal" }, t: "pick", opts: [["off", { e: "No", c: "off" }], ["on", { e: "Yes", c: "on" }]] }],
    restart: true,
    tries: [
      { n: { e: "Same alarm, with the notebook", c: "Same crash, with a journal" }, inp: S("on", "create link delete cut delete") },
      { n: { e: "Alarm during a second name", c: "Crash during a link" }, inp: S("off", "create cut link delete create") },
      { n: { e: "Alarm while storing things", c: "Crash during a create" }, inp: S("off", "create cut create") },
      { n: { e: "Empty list", c: "Empty disk" }, inp: S("off", "") },
    ],
    random(r) { const L = ["create", "create", "link", "link", "delete", "delete", "cut"]; return { journal: r() < .5 ? "on" : "off", first: ["create"].concat(Array.from({ length: 5 }, () => L[Math.floor(r() * 7)])) }; },
    hint: { e: "Press a name to open it and to choose it. \"Second name\" and \"Delete\" work on the chosen name. Set the alarm first if you want the next change to go wrong.", c: "Press a name to open and choose it. <code>link</code> and <code>unlink</code> use the chosen name. \"Power cut\" hits the next change." },
    code: ({ journal }) => `names, inodes, journal = {}, {}, []

def create(name, size):
    n, blocks = free_number(), free_blocks(size)
    save((inodes, n, (1, blocks)), (names, name, n))

def link(old, new):
    n = names[old]
    links, blocks = inodes[n]
    save((names, new, n), (inodes, n, (links + 1, blocks)))

def unlink(name):
    n = names[name]
    links, blocks = inodes[n]
    rest = (links - 1, blocks) if links > 1 else None
    save((names, name, None), (inodes, n, rest))

def save(*writes):
${journal === "on" ? `    journal.extend(writes)  # the plan goes first
    for table, key, value in writes:
        put(table, key, value)  # power can fail between two
    journal.clear()

def restart():
    for write in journal: put(*write)
    journal.clear()` : `    for table, key, value in writes:
        put(table, key, value)  # power can fail between two`}`,
    run(inp, add) {
      const s = { names: {}, inodes: {}, made: {}, what: {}, old: {}, plan: [], planText: null, pick: null, open: null, cut: false, off: false, last: [], crash: null, asked: [], done: [], mid: false, born: [], saved: [], hurt: 0, ops: 0, try: inp.journal === "on" };
      add(null, s, `Eight empty lockers, no cards, and an empty list. ${inp.journal === "on" ? "New rule: <b>before</b> a change, the caretaker writes both steps in a notebook." : "There is no notebook: the caretaker keeps the plan in mind."}`, `The disk is empty: no names, no inodes, ${BLOCKS} free blocks. ${inp.journal === "on" ? `The journal is on: ${c("save()")} writes its plan to the disk first.` : `Without a journal, ${c("save()")} just writes one thing after the other.`}`);
      for (const k of inp.first) press(s, k, add, inp);
      return outOf(s);
    },
    act(s, key, add, inp, o) { let E = o && o.skipped ? "The changes before this were finished first. " : ""; press(s, key, (l, x, e, code, q) => { add(l, x, E + e, E + code, q); E = ""; }, inp); },
    acts: s => [{ k: "create", n: { e: "Store things", c: "create()" }, ic: "plus" }, { k: "link", n: { e: "Second name", c: "link()" }, ic: "link" }, { k: "delete", n: { e: "Delete", c: "unlink()" }, ic: "trash" }, { k: "cut", n: s.cut ? { e: "Alarm off", c: "No power cut" } : { e: "Set the alarm", c: "Power cut" }, ic: "alarm" }],
    draw(s, { inp, code }) {
      const bad = wrong(s), K = Object.keys(s.names), I = Object.keys(s.inodes).map(Number), Y = i => 42 + i * 40, N = [], E = [], miss = [...new Set(K.map(k => s.names[k]).filter(n => !s.inodes[n]))], cls = k => s.last.includes(k) ? "on" : "";
      // names from top to bottom, in the order of the list; a card stands in the row of its number
      K.forEach((k, i) => { const n = s.names[k]; N.push({ k: "n" + k, x: 62, y: Y(i), box: true, bw: 104, v: `${s.pick === k ? "▸ " : ""}${k}: ${n}`, tap: "n:" + k, lbl: `${k}, ${code ? "inode" : "card"} ${n}. ${s.pick === k ? "Chosen. Press to open it" : "Press to open and choose it"}`, cls: s.last.includes("n" + k) ? "on" : bad.includes("n" + k) ? "bad" : "" }); E.push({ a: "n" + k, b: "j" + n, dir: true, cls: s.open === k ? "on" : "" }); });
      I.forEach(n => N.push({ k: "i" + n, x: 252, y: Y(n - 1), box: true, bw: 196, tap: "i" + n, v: code ? `${n}: links ${s.inodes[n][0]}, [${s.inodes[n][1].join(",")}]` : `${n}: ${nameN(s.inodes[n][0])}, lockers ${s.inodes[n][1].join(" ")}`, lbl: `${code ? "Inode" : "Card"} ${n}`, cls: s.last.includes("i" + n) ? "on" : bad.includes("i" + n) && !s.mid ? "bad" : "seen" }));
      miss.forEach(n => N.push({ k: "i" + n, x: 252, y: Y(n - 1), box: true, bw: 196, tap: "i" + n, v: code ? `no inode ${n}` : `no card ${n}`, cls: "bad" }));
      // the arrows end at the left side of a card, so that they never hide behind the next one
      [...I, ...miss].forEach(n => N.push({ k: "j" + n, x: 152, y: Y(n - 1), hide: true }));
      const rows = Math.max(2, K.length, ...I, ...miss);
      return [
        { t: "graph", h: 24 + rows * 40, mw: 460, alt: code ? "The directory on the left, the inodes on the right" : "The list on the left, the cards on the right", nodes: [{ k: "t1", x: 62, y: 12, r: 1, v: code ? "names" : "LIST" }, { k: "t2", x: 252, y: 12, r: 1, v: code ? "inodes" : "CARDS" }, ...N], edges: E },
        { t: "grid", cap: code ? "blocks on the disk, and whose data" : "The lockers, and what's in them", cells: [0, 4].map(o => [1, 2, 3, 4].map(i => { const b = o + i, u = usedBy(s, b); return { v: `${b} ${u ? s.made[u] : "free"}`, tap: "b" + b, lbl: `${code ? "Block" : "Locker"} ${b}, ${u ? "used for " + s.made[u] : "free"}`, cls: !u ? "dim" : s.last.includes("i" + u) ? "on" : names(s, +u).length || s.mid ? "seen" : "bad" }; })) },
        { t: "text", cap: inp.journal === "on" ? (code ? "journal" : "Notebook") : code ? "state" : "What's going on", cls: s.off ? "bad" : s.mid ? "" : bad.length ? "bad" : s.crash === "ok" ? "ok" : "", v: (s.off ? (code ? "POWER CUT. " : "ALARM! ") : "") + (s.plan.length ? (code ? "plan: " : "Plan: ") + PLAYER.say(s.planText, code) : s.cut ? (code ? "The power will fail in the next change" : "The alarm rings in the next change") : s.off ? (code ? "memory is empty" : "Everybody is outside") : s.mid ? (code ? "between two writes" : "Half way through a change") : bad.length ? (code ? "damaged, and nobody knows" : "List and cards don't agree") : code ? inp.journal === "on" ? "empty" : "consistent" : inp.journal === "on" ? "No open plan" : "List and cards agree") },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "With the notebook: let the alarm ring while you store things, add a second name and delete, with no damage", c: "Journal on: survive a power cut in create, link and unlink" }, ok: x => x.inp.journal === "on" && ["create", "link", "unlink"].every(k => x.s.saved.includes(k)) && !wrong(x.s).length, by: { inp: S("on", ""), acts: ["cut", "create", "cut", "link", "cut", "delete"] } },
      { n: { e: "No notebook: get a name that leads to a card that isn't there", c: "Journal off: get a dangling name, with no inode behind it" }, ok: x => x.s.hurt > 0 && Object.values(x.s.names).some(n => !x.s.inodes[n]) && !x.s.plan.length && !x.s.off, by: { inp: S("off", "create"), acts: ["cut", "link", "delete"] } },
      { n: { e: "No notebook: open a name and find somebody else's things behind it", c: "Journal off: open a name whose inode now belongs to another file" }, ok: x => !!x.s.open && x.s.names[x.s.open] in x.s.made && x.s.made[x.s.names[x.s.open]] !== x.s.what[x.s.open], by: { inp: S("off", "create"), acts: ["cut", "link", "delete", "create", "n:holiday"] } },
    ],
    think: ["Keep <b>the name, the description and the data</b> apart. Then a file can have two names, or a new one, and its data never has to move.", "When a change needs more than one write, ask: <b>what is left if the power fails right here?</b>", "Write down the plan before you do it. Say how things should be at the end (\"2 names\"), not \"one more\", so that doing it twice is harmless.", "To replace a file safely: write a new one beside it, <code>fsync</code> it, then rename it over the old one."],
    life: ["Moving a big file to another folder on the same disk takes a moment: only a name changes, not the data.", "Deleted files on a hard disk can sometimes be recovered, because deleting frees the blocks but doesn't wipe them.", "Databases keep a log for the same reason: after a crash they read it and finish what was planned.", "A disk can stay full after you delete a log file, because a running program still has it open."],
    map: [["The list at the door", "A directory: name → inode number"], ["A card with a number", "An inode: link count and block numbers"], ["A locker", "A disk block"], ["A second name for the same card", "A hard link"], ["Crossing off a name", "<code>unlink</code>: the data goes only at links = 0"], ["The fire alarm", "A power cut or crash between two writes"], ["The notebook", "The journal"]],
    limit: "A real inode also holds the size, the owner, permissions and times. A real disk has millions of blocks, and this model leaves out memory: a normal write first lands in the page cache, and only <code>fsync</code> makes sure it reaches the disk. Usually the journal protects names and cards, not the contents of the file. And if the power fails while the plan itself is being written, the half plan is ignored, as if the change had never begun.",
    pre: `class PowerCut(Exception): pass
power = {"cut": False, "n": 0}
def put(table, key, value):
    power["n"] += 1
    if power["cut"] and power["n"] == 2: raise PowerCut
    if value is None: table.pop(key, None)
    else: table[key] = value
def free_number():
    n = 1
    while n in inodes: n += 1
    return n
def free_blocks(size):
    used = {b for _, L in inodes.values() for b in L}
    return [b for b in range(1, ${BLOCKS + 1}) if b not in used][:size]
def play(calls):
    for f, args, cut in calls:
        power["cut"], power["n"] = cut, 0
        try: globals()[f](*args)
        except PowerCut:
            power["cut"] = False
            if "restart" in globals(): restart()
        except KeyError: pass
    return {"names": names, "inodes": inodes, "open": len(journal)}`,
    // what the buttons ask for, as calls. The model decides nothing here but which name is chosen
    py(inp, acts) {
      let s; const C = []; this.run(PLAYER.copy({ journal: inp.journal, first: [] }), (l, x) => { s = PLAYER.copy(x); });
      for (const k of inp.first.concat(acts)) {
        const was = PLAYER.copy(s), cut = s.cut; let first = null; press(s, k, (l, x) => { if (!first) first = PLAYER.copy(x); }, inp);
        if (!["create", "link", "delete"].includes(k)) continue;
        if (k === "create") { if (s.ops > was.ops) C.push(["create", [first.pick, FILES.find(f => f[0] === first.pick)[1]], cut]); }
        else if (was.pick && was.pick in was.names) { if (k === "delete") C.push(["unlink", [was.pick], cut]); else if (s.ops > was.ops) C.push(["link", [was.pick, Object.keys(first.names).find(x => !(x in was.names))], cut]); else if (!was.inodes[was.names[was.pick]]) C.push(["link", [was.pick, "x"], cut]); }
      }
      return `play([${C.map(([f, a, cut]) => `("${f}", ${JSON.stringify(a)}, ${cut ? "True" : "False"})`).join(", ")}])`;
    },
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
// ==== os.semaphore ====
{
// A dish rack with few places: one person washes, two dry. The learner decides who moves next, and people rest until a tap.
(() => {
  const N = { a: "Ana", b: "Ben", c: "Cho" }, c = x => `<code>${x}</code>`, plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const TURNS = ["b", "a", "c", "b", "a", "b", "a", "a", "a", "c", "a"], S = o => ({ rule: "sem", cap: 2, turns: TURNS, ...o });
  const ask = (s, k, q) => { if (s.asked.includes(k)) return null; s.asked.push(k); return q; };
  const outOf = s => [s.rack, s.took.b, s.took.c, ["a", "b", "c"].map(w => s.st[w])];
  const semCode = cap => `rack, lock = deque(), Lock()
free = Semaphore(${cap})
plates = Semaphore(0)

def put(plate):
    free.acquire()
    with lock:
        rack.append(plate)
    plates.release()

def get():
    plates.acquire()
    with lock:
        plate = rack.popleft()
    free.release()
    return plate`;
  const conCode = (cap, w) => `rack, lock = deque(), Lock()
not_full = Condition(lock)
not_empty = Condition(lock)

def put(plate):
    with lock:
        ${w} len(rack) == ${cap}:
            not_full.wait()
        rack.append(plate)
        not_empty.notify()

def get():
    with lock:
        ${w} not rack:
            not_empty.wait()
        plate = rack.popleft()
        not_full.notify()
        return plate`;

  // one person moves until they are done or have to rest
  function turn(s, w, add, { rule, cap }, pre = "") {
    const sem = rule === "sem", me = N[w], was = s.st[w], woken = was === "woken", put = w === "a", n = s.rack.length, Q = put ? s.full : s.empty, say = (l, e, k, q) => add(l, s, pre + e, pre + k, q);
    s.last = w; s.tap = null; s.n++; s.kind = "";
    if (was === "wait") {
      s.kind = "asleep";
      return say(null, `${me} is resting and doesn't react to you. Only a tap can help, and it comes when ${put ? "someone takes a plate" : "Ana puts a plate in"}.`, `${me} is blocked inside ${c(sem ? "acquire()" : "wait()")}. The system gives this thread no CPU time until ${put ? c("get()") + " signals a free place" : c("put()") + " signals a plate"}.`);
    }
    if (put && !woken) s.hand = s.next++;
    const none = put ? n >= cap : !n;
    if (none && woken && rule === "if") {
      s.st[w] = "err"; s.kind = "crash"; s.vain[w] = 0;
      return say([16], `${me} gets up and grabs <b>without looking</b>. But the plate is gone, so the hand closes on nothing. In a program, this is where it crashes.`, `After ${c("wait()")} the ${c("if")} isn't checked again, so ${c("popleft()")} runs on an empty deque: ${c("IndexError")}. A ${c("while")} would have caught it.`,
        ask(s, "steal", steal(me, s.thief)));
    }
    if (none) {
      s.st[w] = "wait"; Q.push(w); s.kind = "rest";
      if (woken) {
        s.vain[w]++;
        return say(sem ? null : [14, 15], `${me} gets up and <b>looks again</b>: no plate. ${s.thief ? N[s.thief] + " was quicker. " : ""}So ${me} simply sits down and rests once more.`, sem ? `${c("plates")} is 0 again, because ${N[s.thief]} took the permit first. ${c("acquire()")} checks again by itself, and goes back to sleep.` : `${c("while not rack")} is checked again after ${c("wait()")}. It's still true, so ${me} waits once more and nothing breaks.`, ask(s, "steal", steal(me, s.thief)));
      }
      if (put) return say(sem ? [6] : [6, 7, 8], `The rack is full, and Ana has plate ${s.hand} in her hands. So she rests too: ${cap === 1 ? "the only place is" : "all places are"} taken until someone dries a plate.`, sem ? `${c("free")} is 0, so ${c("free.acquire()")} blocks. That's how a slow consumer slows the producer down, and the buffer never grows past ${cap}.` : `${c(`len(rack) == ${cap}`)}, so ${c("not_full.wait()")} lets go of the lock and sleeps. The buffer never grows past ${cap}.`,
        ask(s, "full", { q: { e: `The rack is full, and Ana has washed one more plate. What does she do?`, c: `The buffer is full and Ana calls put(). What happens?` }, opts: [{ e: "She squeezes it in", c: "The buffer grows by one" }, { e: "She throws the oldest plate out", c: "The oldest item is dropped" }, { e: "She rests until a place is free", c: "The call blocks until there is room" }], a: 2, why: { e: "Nothing is lost and nothing piles up. The fast one simply goes at the speed of the slow ones.", c: "A bounded buffer makes the producer wait. Without a limit, a slow consumer would let memory fill up." } }));
      return say(sem ? [12] : [13, 14, 15], `The rack is empty, so ${me} can't dry anything. ${me} sits down and <b>rests until someone gives a tap</b>, instead of running to look every second.`, sem ? `${c("plates")} is 0, so ${c("acquire()")} blocks. The thread sleeps and uses no CPU, instead of asking again and again.` : `${c("not_empty.wait()")} lets go of the lock and sleeps. Both matter: others can use the rack, and no CPU is wasted.`,
        ask(s, "empty", { q: { e: `${me} wants to dry a plate, but the rack is empty. What is best?`, c: `${me} calls get() on an empty buffer. What should the thread do?` }, opts: [{ e: "Rest until someone gives a tap", c: "Sleep until it's signalled" }, { e: "Look again and again, very fast", c: "Check in a fast loop" }, { e: "Go home", c: "Return None at once" }], a: 0, why: { e: "Looking all the time is tiring and makes no plate come sooner. A tap at the right moment is enough.", c: "Checking in a loop is busy-waiting: it burns CPU that the producer could use." } }));
    }
    // there is a place, or a plate
    const other = put ? s.empty : s.full, wake = other.length ? other.shift() : null, W = wake && N[wake]; let q = null;
    if (wake) { s.st[wake] = "woken"; s.tap = { a: w, b: wake }; }
    if (!put) { const due = ["b", "c"].find(x => x !== w && s.st[x] === "woken"); if (due) { s.thief = w; s.robbed = due; } }
    const robbed = !put && !woken && n === 1 && ["b", "c"].find(x => x !== w && s.st[x] === "woken");
    s.st[w] = "idle"; s.kind = "ok"; s.vain[w] = 0;
    if (put) {
      const p = s.hand, had = k => s.asked.includes(k) || !s.asked.push(k), tapped = W && had("tap"), noted = !W && had("note"); s.rack.push(p); s.hand = null;
      return say(sem ? woken ? [7, 8, 9] : [6, 7, 8, 9] : woken ? rule === "while" ? [7, 9, 10] : [9, 10] : [6, 7, 9, 10],
        `${woken ? `Now there is a place. Plate ${p}, which Ana held all the time, goes in` : `There ${cap - n === 1 ? "is 1 free place" : `are ${cap - n} free places`}, so plate ${p} goes in`}. ${W ? `Ana <b>taps ${W}</b>, who was resting.${tapped ? "" : ' The tap only says "look now", it doesn\'t hand over the plate.'}` : sem ? noted ? "Nobody is resting, so there is nobody to tap." : "Nobody is resting, but the counter of plates still goes up, so the next one can take it at once." : "Nobody is resting, so no tap is needed. The plate waits in the rack."}`,
        W ? `${c(sem ? "plates.release()" : "not_empty.notify()")} ${sem ? "adds 1 to the counter and " : ""}wakes ${W}. ${W} ${tapped ? "may run now, or someone else may come first" : "is now able to run, but hasn't run yet: another thread may come first"}.` : sem ? `${c("free")} goes down and ${c("plates")} goes up.${noted ? " No consumer is blocked, so nobody is woken." : ` Nobody waits, yet the ${c("release()")} isn't lost: the counter remembers it.`}` : `${c("notify()")} finds nobody waiting, so it does nothing and isn't remembered. ${c("rack")} itself holds the news.`);
    }
    const p = s.rack.shift(); s.took[w].push(p);
    return say(sem ? woken ? [13, 14, 15, 16] : [12, 13, 14, 15, 16] : woken ? rule === "while" ? [14, 16, 17, 18] : [16, 17, 18] : [13, 14, 16, 17, 18],
      robbed ? `${me} walks in, sees plate ${p} and takes it. It's the one ${N[robbed]} was tapped for, but <b>a tap reserves nothing</b>.` : `${woken ? `${me} gets up${rule === "if" ? " and grabs" : ", looks and finds"} plate ${p}. This time one is still there.` : `There is a plate, so ${me} takes plate ${p} at once, without any rest.`}${W ? ` That frees a place, so ${me} <b>taps ${W}</b>.` : ""}`,
      robbed ? `${me} calls ${c("get()")} before ${N[robbed]} runs, and the buffer isn't empty. Being woken doesn't reserve the item.` : `${woken ? sem ? `${c("plates")} is above 0 now, so ${me}'s ${c("acquire()")} returns.` : rule === "while" ? `${me} checks ${c("while not rack")} again: false now, so the loop ends.` : `${me} goes on after ${c("wait()")} without a new check. It works, but only by luck.` : sem ? `${c("plates")} is above 0, so ${c("acquire()")} returns at once.` : `The rack isn't empty, so there is no ${c("wait()")}.`} ${W ? `${c(sem ? "free.release()" : "not_full.notify()")} wakes ${W}.` : sem ? `${c("free")} goes up by 1.` : `${c("not_full.notify()")} finds nobody waiting.`}`, q);
  }
  const steal = (me, t) => ({ q: { e: `${me} was tapped, but ${N[t]} has just taken that plate. Now ${me} gets up. What should ${me} do first?`, c: `${me} was woken, but ${N[t]} has emptied the buffer. What must ${me}'s thread do first?` }, opts: [{ e: "Reach for the plate straight away", c: "Call popleft() right away" }, { e: `Take the plate back from ${N[t]}`, c: `Undo ${N[t]}'s get()` }, { e: "Look at the rack once more", c: "Check the condition again" }], a: 2, why: { e: "Between the tap and getting up, things can change. So look again every time.", c: "Between the signal and the moment the thread runs, others can run. That's why a wait goes in a while loop." } });

  PLAY({
    id: "os.semaphore",
    name: { e: "One washes up, two dry", c: "A bounded buffer: producer and consumers" },
    story: { e: "Ana washes plates and puts them in a small rack. Ben and Cho take them out to dry. If someone can't go on, they rest. You decide <b>who moves next</b>: just press a person.", c: `Ana is the producer thread, Ben and Cho are consumers, and ${c("rack")} is a bounded buffer. You are the scheduler: press a thread to let it run.` },
    start: S(),
    inputs: [
      { k: "rule", n: { e: "House rule", c: "Built with" }, t: "pick", opts: [["sem", { e: "Two counters", c: "Semaphores" }], ["while", { e: "Look again", c: "while, wait" }], ["if", { e: "Just grab", c: "if, wait" }]] },
      { k: "cap", n: { e: "Places in the rack", c: "Capacity" }, t: "range", min: 1, max: 4, step: 1 },
    ],
    tries: [
      { n: { e: "Grab without looking", c: "if instead of while" }, inp: S({ rule: "if" }) },
      { n: { e: "Nobody has begun: you play", c: "Empty: you schedule" }, inp: S({ turns: [] }) },
      { n: { e: "Only one place", c: "Capacity 1" }, inp: S({ cap: 1, turns: ["a", "a", "b", "a", "a", "c", "a", "b"] }) },
    ],
    random(r) { return { rule: ["sem", "while", "if"][Math.floor(r() * 3)], cap: 1 + Math.floor(r() * 4), turns: Array.from({ length: 8 + Math.floor(r() * 5) }, () => "abc"[Math.floor(r() * 3)]) }; },
    hint: { e: "Press Ana, Ben or Cho in the picture. Someone who rests can't be moved by you, only by a tap.", c: "Press a thread to run it until it finishes its call or blocks." },
    code: ({ rule, cap }) => rule === "sem" ? semCode(cap) : conCode(cap, rule),
    run(inp, add) {
      const { rule, cap, turns } = inp, s = { rack: [], next: 1, hand: null, st: { a: "idle", b: "idle", c: "idle" }, full: [], empty: [], took: { b: [], c: [] }, vain: { b: 0, c: 0 }, last: null, tap: null, thief: null, robbed: null, n: 0, kind: "", asked: [] };
      add(null, s, { sem: `A little sign counts the <b>free places</b> (${cap} now) and the <b>plates</b> (none yet). At zero you rest, and whoever makes a number go up taps one person who rests.`, while: `The rack has ${plural(cap, "place")}, and whoever can't go on rests until a tap. House rule: after a tap, <b>look again</b> before you act.`, if: `The rack has ${plural(cap, "place")}, and whoever can't go on rests until a tap. House rule: after a tap, <b>just grab</b>, no need to look.` }[rule],
        { sem: `Two semaphores: ${c("free")} starts at ${cap} and ${c("plates")} at 0. ${c("acquire()")} takes 1 or blocks at 0, and ${c("release()")} adds 1 and wakes a waiter.`, while: `Two condition variables share one lock. A thread sleeps in ${c("wait()")} until a ${c("notify()")}, and ${c("while")} checks the condition again after that.`, if: `The same condition variables, but with ${c("if")}: after ${c("wait()")} the thread goes straight on. That's a very common bug.` }[rule]);
      for (const w of turns) turn(s, w, add, inp);
      s.tap = null; s.last = null; s.kind = "";
      add(null, s, `Now it's your turn: press the people in any order. ${rule === "if" ? "Can you make a hand close on nothing?" : "Can you make two of them rest at the same time?"}`, `Now you are the scheduler: press a thread to run it. ${rule === "if" ? `Look for the order that ends in an ${c("IndexError")}.` : "No order breaks the buffer. Try to block two threads at the same time."}`);
      return outOf(s);
    },
    act(s, k, add, inp, o) { turn(s, k, add, inp, o && o.skipped && inp.turns.length && s.n <= inp.turns.length ? "The example was played to its end first. " : ""); },
    acts: () => [{ k: "a", n: { e: "Ana puts", c: "Ana: put()" } }, { k: "b", n: { e: "Ben takes", c: "Ben: get()" } }, { k: "c", n: { e: "Cho takes", c: "Cho: get()" } }],
    tap: k => ({ act: k }),
    draw(s, { inp, code }) {
      const sub = w => { const t = s.st[w]; return t === "wait" ? (code ? "blocked" : w === "a" ? `rests with ${s.hand}` : "rests") : t === "woken" ? (code ? "woken" : "got a tap") : t === "err" ? (code ? "IndexError" : "grabbed air") : w === "a" ? (code ? "producer" : "washes") : s.took[w].length && s.last === w ? (code ? "got " : "has plate ") + s.took[w][s.took[w].length - 1] : code ? "consumer" : "dries"; };
      const node = (w, x, y) => ({ k: w, x, y, r: 22, v: N[w], sub: sub(w), tap: w, lbl: `${N[w]}, ${sub(w)}. Press to let ${N[w]} go`, cls: s.st[w] === "err" ? "bad" : s.last === w && s.st[w] !== "wait" ? "on" : s.st[w] === "wait" ? "wait" : "" });
      const n = s.rack.length, sem = inp.rule === "sem", rest = s.full.map(w => ({ v: N[w], k: w, sub: code ? (sem ? "free" : "not_full") : "for a place", cls: "wait" })).concat(s.empty.map(w => ({ v: N[w], k: w, sub: code ? (sem ? "plates" : "not_empty") : "for a plate", cls: "wait" })));
      return [
        { t: "graph", h: 172, mw: 460, alt: "Ana puts plates into the rack, Ben and Cho take them out", nodes: [node("a", 50, 80), { k: "rack", x: 176, y: 80, box: true, bw: 104, v: code ? `rack: ${n} of ${inp.cap}` : n === inp.cap ? "Rack: full" : n ? `Rack: ${n} of ${inp.cap}` : "Rack: empty" }, node("b", 306, 32), node("c", 306, 126)],
          edges: [{ a: "a", b: "rack", dir: true, cls: s.last === "a" && s.kind === "ok" ? "on" : "" }, { a: "rack", b: "b", dir: true, cls: s.last === "b" && s.kind === "ok" ? "on" : "" }, { a: "rack", b: "c", dir: true, cls: s.last === "c" && s.kind === "ok" ? "on" : "" }],
          msgs: s.tap ? [{ k: s.n, a: s.tap.a, b: s.tap.b, v: code ? (sem ? "release" : "notify") : "tap", stop: .8, cls: "ok" }] : [] },
        { t: "cells", cap: code ? "rack (popleft takes the first)" : "The rack, oldest plate first", items: Array.from({ length: inp.cap }, (_, i) => i < n ? { v: s.rack[i], sub: code ? "item" : "plate", k: "p" + s.rack[i], cls: "seen" } : { v: "", sub: code ? "empty" : "free", k: "f" + i, cls: "dim" }) },
        sem ? { t: "vars", half: true, cap: code ? "Semaphores" : "The sign on the rack", items: [[code ? "free" : "free places", inp.cap - n, n === inp.cap ? "wait" : ""], ["plates", n, n ? "" : "wait"]] } : null,
        { t: "list", kind: "queue", half: sem, cap: code ? "Blocked, and on what" : "Resting, first in line gets the tap", items: rest, empty: code ? "none" : "nobody" },
      ];
    },
    goals: [
      { n: { e: "Let Ben and Cho rest at the same time, then get a plate to each of them", c: "Block both consumers at once, then get an item to each" }, ok: x => { for (let j = 0; j < x.i; j++) { const t = x.steps[j].s; if (t.st.b === "wait" && t.st.c === "wait" && x.s.took.b.length > t.took.b.length && x.s.took.c.length > t.took.c.length) return true; } return false; }, by: { acts: ["b", "c", "b", "c", "a", "a", "b", "c"] } },
      { n: { e: "Unlucky Ben or Cho: tapped twice in a row, and no plate both times", c: "Make one consumer wake up twice in a row for nothing" }, ok: x => x.s.vain.b > 1 || x.s.vain.c > 1, by: { acts: ["b", "c", "b", "a", "c", "b", "a", "c", "b"] } },
      { n: { e: "Rule \"Just grab\": make someone grab at nothing with your own presses", c: "With if: cause an IndexError with your own schedule" }, ok: x => x.inp.rule === "if" && x.acts.length > 0 && x.s.kind === "crash", by: { inp: S({ rule: "if" }), acts: ["b", "c", "b", "a", "c", "b"] } },
    ],
    think: ["Ask two questions: <b>who has to wait, and for what?</b> And who makes that true, so who must give the signal?", "\"At most N at the same time\" is a counting semaphore that starts at N. A lock is for \"one at a time\", and the one who took it gives it back.", "A signal means \"something changed, look again\", never \"it's yours\". So a wait goes in a <b>while</b> loop.", "In real Python, <code>queue.Queue(maxsize=3)</code> already does all of this."],
    life: ["A car park sign counts free spaces. At zero the barrier stays down until a car leaves.", "A program that keeps at most 10 database connections lets the 11th request wait until one is given back.", "A video player loads ahead into a small buffer. It stops loading when the buffer is full, and playing stops when it's empty."],
    map: [["Ana, who washes", "The producer thread, <code>put()</code>"], ["Ben and Cho, who dry", "Consumer threads, <code>get()</code>"], ["The rack with few places", "The bounded buffer"], ["The two numbers on the sign", "The semaphores <code>free</code> and <code>plates</code>"], ["Resting until a tap", "Blocked in <code>acquire()</code> or <code>wait()</code>"], ["The tap", "<code>release()</code> or <code>notify()</code>"], ["Looking again after the tap", "<code>while</code> around <code>wait()</code>"]],
    limit: "Here only one person moves at a time, and each finishes the move. Real threads can run at the same moment and be paused in the middle of a line. That's why the real code also needs <code>lock</code>.",
    pre: `import sys, threading as _t
from collections import deque
_back, _st, _go, _dead, _now, _tr = _t.Semaphore(0), {}, {}, False, None, None
def _park():
    me = _now
    _st[me] = "wait"
    _back.release()
    _go[me].acquire()
    if _dead: raise SystemExit
class Lock:
    def __enter__(self): pass
    def __exit__(self, *e): pass
class Semaphore:
    def __init__(self, n): self.n, self.q = n, []
    def acquire(self):
        while self.n == 0:
            self.q.append(_now)
            _park()
        self.n -= 1
    def release(self):
        self.n += 1
        if self.q: _st[self.q.pop(0)] = "woken"
class Condition:
    def __init__(self, lock): self.q = []
    def wait(self):
        self.q.append(_now)
        _park()
    def notify(self):
        if self.q: _st[self.q.pop(0)] = "woken"
def _body(who, job):
    sys.settrace(_tr)
    try:
        job()
        _st[who] = "idle"
    except IndexError: _st[who] = "err"
    except SystemExit: pass
    _back.release()
def _turn(who, job):
    global _now
    _now = who
    if _st[who] == "wait": return
    if _st[who] == "woken": _go[who].release()
    else: _t.Thread(target=_body, args=(who, job), daemon=True).start()
    _back.acquire()
def _play(turns, put, get, rack):
    global _tr, _dead
    _tr, plate, took = sys.gettrace(), iter(range(1, 999)), {"b": [], "c": []}
    for w in "abc": _st[w], _go[w] = "idle", _t.Semaphore(0)
    for w in turns:
        if w == "a": _turn(w, lambda: put(next(plate)))
        else: _turn(w, lambda w=w: took[w].append(get()))
    out = [list(rack), list(took["b"]), list(took["c"]), [_st[w] for w in "abc"]]
    _dead = True
    for w in "abc":
        if _st[w] in ("wait", "woken"):
            _go[w].release()
            _back.acquire()
    return out`,
    py: (inp, acts) => `_play("${inp.turns.concat(acts).join("")}", put, get, rack)`,
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
}
// ==== os.deadlock ====
{
// Three children round a craft table, one tool between each two. The learner closes the ring of waiting, breaks it, and prevents it.
(() => {
  const W = ["a", "b", "c"], N = { a: "Ida", b: "Leo", c: "Sam" }, c = x => `<code>${x}</code>`, ring = L => L.map(w => N[w]);
  const PAIR = { a: ["tape", "glue"], b: ["glue", "ruler"], c: ["ruler", "tape"] }, TOOLS = ["glue", "ruler", "tape"];
  const S = o => ({ rule: "any", flip: [], turns: ["a", "b", "c", "a", "b", "c", "a"], ...o });
  const needs = (inp, w) => inp.rule === "list" ? PAIR[w].slice().sort() : inp.flip.includes(w) ? PAIR[w].slice().reverse() : PAIR[w];
  const ask = (s, k, q) => { if (s.asked.includes(k)) return null; s.asked.push(k); return q; };
  const LOCKS = R`locks = {n: Lock() for n in ("glue", "ruler", "tape")}

`, CODE = {
    any: LOCKS + R`def work(needs):
    first, second = needs
    with locks[first]:
        with locks[second]:
            make_card()

def find_cycle(waits_for):
    for start in waits_for:
        path, who = [], start
        while who in waits_for and who not in path:
            path.append(who)
            who = waits_for[who]
        if who in path:
            return path[path.index(who):] + [who]
    return None`,
    list: LOCKS + R`def work(needs):
    first, second = sorted(needs)
    with locks[first]:
        with locks[second]:
            make_card()`,
    back: LOCKS + R`def work(needs):
    first, second = needs
    while True:
        with locks[first]:
            if locks[second].acquire(timeout=1):
                make_card()
                locks[second].release()
                return
        sleep(random())`,
  };
  // the same walk as find_cycle: each one who waits, waits for exactly one other
  const findCycle = wf => { for (const [st] of wf) { const m = Object.fromEntries(wf), path = []; let who = st; while (m[who] && !path.includes(who)) { path.push(who); who = m[who]; } if (path.includes(who)) return path.slice(path.indexOf(who)).concat(who); } return null; };
  const waits = s => s.order.map(w => [w, s.own[s.wait[w]]]);
  const outOf = s => [TOOLS.map(t => s.own[t]), W.map(w => s.cards[w]), W.map(w => s.has[w].length), waits(s), s.rings];
  // give a tool back; whoever waited for it has it at once
  const giveBack = (s, w, t) => { s.has[w] = s.has[w].filter(x => x !== t); const next = W.find(x => s.wait[x] === t); s.own[t] = next || null; if (next) { s.has[next].push(t); s.wait[next] = null; s.order = s.order.filter(x => x !== next); s.fresh.push(next); } return next ? [next, t] : null; };
  const handed = (s, L, code) => L.filter(Boolean).map(([w, t]) => code ? ` ${N[w]} was blocked on ${c(t)} and gets it now.` : ` ${N[w]}, who was waiting for the ${t}, takes it at once.`).join("");

  function turn(s, w, add, inp, pre = "") {
    const { rule } = inp, me = N[w], [t1, t2] = needs(inp, w), any = rule === "any", say = (l, e, k, q) => add(l, s, pre + e, pre + k, q);
    s.last = w; s.n++; s.fresh = []; s.kind = "";
    if (s.wait[w]) {
      const t = s.wait[w], o = N[s.own[t]]; s.kind = "stuck";
      return say(null, s.ring ? `${me} can't do anything: ${o} has the ${t}, and ${o} is waiting too. Press anyone you like, <b>nobody can move</b>.` : `${me} is still waiting for the ${t}, which ${o} has. ${s.wait[s.own[t]] ? `${o} waits too, but it's a line and not a ring: the one at its end can go on.` : `That's fine, because ${o} can go on.`}`,
        s.ring ? `${me} is blocked on ${c(t)}, held by ${o}, who is blocked as well. The program doesn't crash. It just hangs.` : `${me} is blocked on ${c(t)} until ${o} releases it. ${s.wait[s.own[t]] ? `${o} is blocked too, but the chain ends at a thread that can run, so it's no deadlock.` : "This is ordinary waiting, not a deadlock."}`);
    }
    if (s.has[w].length === 2) {
      s.cards[w]++; s.back = 0; s.kind = "done"; s.again[w] = false; const L = [giveBack(s, w, t2), giveBack(s, w, t1)];
      return say(rule === "back" ? [8, 9, 10] : [7], `${me} finishes a card and puts both tools back.${handed(s, L)}${L.some(Boolean) ? "" : " Now they are free for anyone."}`, `${c("make_card()")} is done and both locks are released.${handed(s, L, true)}${L.some(Boolean) ? "" : " Nobody was blocked on them."}`);
    }
    if (!s.has[w].length) {
      const l = rule === "back" ? s.again[w] ? [6] : [4, 6] : [4, 5], o = s.own[t1];
      if (o) {
        s.wait[w] = t1; s.order.push(w); s.kind = "wait";
        return say(l, `${me} wants the ${t1} first, but ${N[o]} has it. So ${me} waits <b>with empty hands</b>, and nobody has to wait for ${me}.`, `${c(`locks["${t1}"]`)} is held by ${N[o]}, so ${me} blocks. ${me} holds no lock, so this wait can't be part of a ring.`,
          rule === "list" ? ask(s, "empty", { q: { e: `${me} wants the ${t1} first, but ${N[o]} has it. ${me} holds nothing. Can this lead to three children stuck in a ring?`, c: `${me} blocks on the first lock and holds none. Can ${me} be part of a circular wait?` }, opts: [{ e: "Yes, everyone who waits is dangerous", c: "Yes, any blocked thread can" }, { e: `No, because nobody waits for ${me}`, c: `No, because nobody waits for ${me}` }], a: 1, why: { e: "To close a ring, each child in it must have something that the next one wants.", c: "In a cycle, every thread holds a lock that another one wants. Someone who holds nothing breaks the chain." } }) : null);
      }
      s.own[t1] = w; s.has[w] = [t1]; s.kind = "take";
      return say(l, rule === "list" ? `The list says ${TOOLS.join(", ")}. ${me} needs the ${t1} and the ${t2}, so the <b>${t1} comes first</b>, and it's free.` : `The ${t1} is free, so ${me} takes it${rule === "back" ? "" : " and keeps it until a card is done"}. ${me} still needs the ${t2}.`,
        rule === "list" ? `${c("sorted(needs)")} puts ${c(t1)} before ${c(t2)}, whatever order ${me} was given. Every thread follows the same order.` : `${me} gets ${c(t1)}. The lock stays with ${me} until the ${c("with")} block ends, and nobody can take it away.`);
    }
    const o = s.own[t2];
    if (!o) {
      s.own[t2] = w; s.has[w].push(t2); s.kind = "both";
      return say(rule === "back" ? [7] : [6], `The ${t2} is free too. Now ${me} has both tools and can make a card.`, `${me} gets ${c(t2)} as well and holds both locks, so ${c("make_card()")} can run.`);
    }
    if (rule === "back") {
      s.kind = "back"; s.back++; s.again[w] = true; const L = [giveBack(s, w, t1)];
      return say([7, 11], `${me} waits a moment for the ${t2}, but ${N[o]} keeps it. So ${me} <b>puts the ${t1} back</b> and will start again later.${handed(s, L)}${s.back > 2 ? " Everybody is busy, but no card gets made." : ""}`, `${c("acquire(timeout=1)")} returns ${c("False")}, and leaving the ${c("with")} block releases ${c(t1)}. ${s.back > 2 ? "Threads that keep doing this without any progress are in a <b>livelock</b>." : `Then a random pause, so that not all of them try again at the same moment.`}${handed(s, L, true)}`,
        ask(s, "back", { q: { e: `${me} has the ${t1}, but ${N[o]} has the ${t2}. The rule is "put it back". What happens after a short wait?`, c: `${me} holds ${t1}, and acquire(timeout=1) on ${t2} runs out of time. What then?` }, opts: [{ e: `${me} takes the ${t2} away from ${N[o]}`, c: `The lock moves over to ${me}` }, { e: `${me} keeps the ${t1} and goes on waiting`, c: `${me} blocks and still holds ${t1}` }, { e: `${me} gives up the ${t1} for now`, c: `${me} releases ${t1} and retries later` }], a: 2, why: { e: "Someone with empty hands blocks nobody. So the others can go on.", c: "The lock goes back before the work is done. That breaks <b>no preemption</b>, the rule that a lock is always kept until the end." } }));
    }
    const near = any && W.filter(x => x !== w && s.wait[x] && s.has[x].length).length === 2;
    s.wait[w] = t2; s.order.push(w); s.kind = "wait"; const R = findCycle(waits(s));
    const first = !near && ask(s, "hold", { q: { e: `${me} has the ${t1} and now needs the ${t2}, but ${N[o]} has it. What happens to the ${t1}?`, c: `${me} holds ${t1} and blocks on ${t2}. What happens to the lock on ${t1}?` }, opts: [{ e: `${me} lets go of it while waiting`, c: "It's released while the thread sleeps" }, { e: `${me} holds on to it while waiting`, c: "It stays locked" }, { e: `${N[o]} and ${me} swap tools`, c: "The two threads swap locks" }], a: 1, why: { e: `And that's the dangerous part: whoever needs the ${t1} now depends on ${me}.`, c: "Hold and wait: one of the four conditions for a deadlock." } });
    const q = R ? ask(s, "ring", { q: { e: `${me} reaches for the ${t2}, but ${N[o]} has it. The other two are waiting already. Who can still finish a card?`, c: `${me} now blocks on ${t2}, held by ${N[o]}. The other two are blocked too. Which thread can still finish?` }, opts: [{ e: `${N[o]}, who began first`, c: `${N[o]}, it started first` }, { e: "The first one whose arms get tired", c: "The first whose lock runs out" }, { e: "Nobody", c: "None of them" }], a: 2, why: { e: "Each one waits for a tool in the hands of someone who also waits. Waiting longer changes nothing.", c: "All four conditions hold now. A plain lock never runs out, so they wait for ever." } }) : first || null;
    say([6], `The ${t2} is taken, so ${me} waits for ${N[o]}. But ${me} <b>keeps the ${t1}</b>, ready to go on.`, `${me} blocks on ${c(t2)}, held by ${N[o]}, and still holds ${c(t1)}. That adds ${c(`${me}: ${N[o]}`)} to ${c("waits_for")}.`, q);
    if (R) {
      s.ring = R; s.rings.push(R); s.kind = "ring";
      add(any ? [10, 11, 12, 13, 14, 15, 16] : null, s, `Follow the arrows: ${R.slice(1).map((o, i) => `${N[R[i]]} waits for ${N[o]}`).join(", ")}. We are back where we began, so it's a <b>ring</b>, and nobody can be the first to let go.`, `${c("find_cycle")} follows who waits for whom: ${c(ring(R).join(" → "))}. A name comes up twice, so this is a <b>deadlock</b>.`);
    }
  }
  function abort(s, add, pre = "") {
    s.fresh = []; s.last = null; s.kind = "noring";
    if (!s.ring) return add(null, s, pre + "There is no ring, so nobody has to give up a tool. Anyone who waits will get their turn.", pre + `${c("find_cycle")} finds no cycle, so there is no victim to abort.`);
    const w = s.order[s.order.length - 1], t = s.has[w][0], me = N[w]; s.wait[w] = null; s.order = s.order.filter(x => x !== w); s.ring = null; s.last = w; s.kind = "abort"; const L = [giveBack(s, w, t)];
    add(null, s, `${pre}An adult asks ${me}, who came last, to put the ${t} back and start again.${handed(s, L)} One small loss, and everyone can move.`, `${pre}${me} is the <b>victim</b>: its work is aborted and ${c(t)} is released.${handed(s, L, true)} Databases do this too, so the caller must be ready to retry.`);
  }
  const step = (s, k, add, inp, pre) => k === "x" ? abort(s, add, pre) : turn(s, k, add, inp, pre);

  PLAY({
    id: "os.deadlock",
    name: { e: "Everyone waits, nobody moves", c: "Deadlock: a circular wait for locks" },
    story: { e: "Three children make cards. Between each two of them lies <b>one</b> tool, and each child needs the tool on both sides. Press a child to let them make their next move.", c: `Three threads, three locks, and every thread needs two of them. You are the scheduler: press a thread to let it do its next step.` },
    start: S(),
    inputs: [{ k: "rule", n: { e: "Table rule", c: "Strategy" }, t: "pick", opts: [["any", { e: "None", c: "None" }], ["list", { e: "By the list", c: "Lock order" }], ["back", { e: "Put it back", c: "Timeout" }]] }],
    tries: [
      { n: { e: "Nobody has begun: you play", c: "Empty: you schedule" }, inp: S({ turns: [] }) },
      { n: { e: "Put it back and try again", c: "Timeout and retry" }, inp: S({ rule: "back" }) },
      { n: { e: "Lucky timing", c: "Same bug, lucky timing" }, inp: S({ turns: ["a", "a", "b", "c", "a", "b", "c"] }) },
    ],
    random(r) { return { rule: ["any", "list", "back"][Math.floor(r() * 3)], flip: W.filter(() => r() < .3), turns: Array.from({ length: 7 + Math.floor(r() * 4) }, () => W[Math.floor(r() * 3)]) }; },
    hint: { e: "Press a child to let them move. Press a card under the picture to change which tool a child takes first.", c: "Press a thread to run it. Press a card under the picture to swap its two locks." },
    code: ({ rule }) => CODE[rule],
    run(inp, add) {
      const s = { own: { glue: null, ruler: null, tape: null }, has: { a: [], b: [], c: [] }, wait: { a: null, b: null, c: null }, order: [], cards: { a: 0, b: 0, c: 0 }, again: {}, ring: null, rings: [], fresh: [], back: 0, last: null, n: 0, kind: "", asked: [] };
      add(null, s, { any: "All tools are free. A tool is for one child at a time, nobody snatches, and you put your tools back <b>only when your card is done</b>. That sounds fair.", list: "New rule: a list on the wall says <b>glue, ruler, tape</b>. Of the two tools you need, take the one that comes first on the list.", back: "New rule: if the second tool isn't free after a short wait, <b>put the first one back</b> and try again later." }[inp.rule],
        { any: `Each thread runs ${c("work()")}: take the first lock, then the second, then make a card. Each of these lines is correct.`, list: `${c("sorted(needs)")} gives all threads the same global order: ${c("glue")}, ${c("ruler")}, ${c("tape")}.`, back: `${c("acquire(timeout=1)")} gives up after a second instead of blocking for ever. Then the first lock is released too.` }[inp.rule]);
      for (const w of inp.turns) turn(s, w, add, inp);
      const made = W.reduce((n, w) => n + s.cards[w], 0); s.last = null; s.fresh = []; s.kind = "end";
      add(null, s, s.ring ? `Press "Break the ring" to get them out. Or press <b>one</b> card under the picture, so that one child starts with the other tool: is that enough?` : inp.rule === "list" ? "No ring, and there can't be one. Go on pressing the children in any order you like, and try to get them stuck." : inp.rule === "back" ? "Go on in any order. Nobody can get stuck, but can you keep all of them busy without a single card?" : inp.flip.length % 3 ? "No ring, and none can close: one child starts from the other side, and that alone is enough. Go on pressing and try it." : `No ring ${made ? "this time" : "yet"}, but the danger is still there. Go on pressing: can you close the ring?`,
        s.ring ? `Press "Abort one" to recover. Or press <b>one</b> card to swap one thread's two locks: is that enough to prevent it?` : inp.rule === "list" ? "A cycle would need someone who holds a later lock and waits for an earlier one. The order forbids exactly that. Try any schedule." : inp.rule === "back" ? `No deadlock is possible, but progress isn't guaranteed. Try to make every ${c("acquire")} run out of time.` : inp.flip.length % 3 ? "Not all threads go round in the same direction, so the circular wait can't close. Try any schedule." : "No deadlock on this schedule. A test would pass, and the bug would still be there. Go on and find the bad schedule.");
      return outOf(s);
    },
    act(s, k, add, inp, o) { step(s, k, add, inp, o && o.skipped && inp.turns.length && s.n <= inp.turns.length ? "The example was played to its end first. " : ""); },
    acts: s => [...W.map(w => ({ k: w, n: { e: `${N[w]} moves`, c: `Run ${N[w]}` } })), { k: "x", n: { e: "Break the ring", c: "Abort one" }, off: !s.ring }],
    tap(k, s, inp) { if (k[0] !== "f") return { act: k }; const w = k[1]; inp.flip = inp.flip.includes(w) ? inp.flip.filter(x => x !== w) : W.filter(x => x === w || inp.flip.includes(x)); return { inp }; },
    draw(s, { inp, code }) {
      const P = { a: [180, 26], b: [300, 194], c: [60, 194] }, T = { glue: [268, 106], ruler: [180, 208], tape: [92, 106] };
      const sub = w => s.wait[w] ? (code ? "blocked" : "waits") : s.has[w].length === 2 ? "has both" : s.has[w].length ? "has one" : s.again[w] ? "tries again" : s.cards[w] ? `${s.cards[w]} card${s.cards[w] > 1 ? "s" : ""}` : "ready";
      const E = W.flatMap(w => PAIR[w].map(t => { const mine = s.own[t] === w, wt = s.wait[w] === t; return wt ? { a: w, b: t, k: w + t, dir: true, v: "waits", cls: s.ring ? "bad" : "" } : mine ? { a: t, b: w, k: w + t, dir: true, v: "has", cls: s.ring ? "bad" : "on" } : { a: w, b: t, k: w + t, cls: "dim" }; }));
      const holdWait = W.some(w => s.wait[w] && s.has[w].length), fixed = inp.rule !== "list", list = !fixed;
      const back = inp.rule === "back", cond = (v, on, never, sub) => ({ v, sub: sub ? sub : never ? "ruled out" : on ? "yes" : "not now", cls: never ? "dim" : on ? "wait" : "" });
      return [
        { t: "graph", h: 236, mw: 440, alt: "Three children and three tools in a ring. Arrows show who has what and who waits for what", nodes: [...W.map(w => ({ k: w, x: P[w][0], y: P[w][1], r: 21, v: N[w], sub: sub(w), tap: w, lbl: `${N[w]}, ${sub(w)}. Press to let ${N[w]} move`, cls: s.ring ? "bad" : s.last === w || s.fresh.includes(w) ? "on" : s.wait[w] ? "wait" : s.cards[w] ? "seen" : "" })),
          ...TOOLS.map(t => ({ k: t, x: T[t][0], y: T[t][1], v: t, box: true, bw: 58, cls: s.own[t] ? "seen" : "" }))], edges: E },
        { t: "cells", cap: code ? (fixed ? "needs: first lock, then second. Press to swap" : "sorted(needs): first lock, then second") : fixed ? "Which tool first? Press a card to swap" : "Which tool first? The list decides", items: W.map(w => { const [x, y] = needs(inp, w); return { k: w, v: x, sub: code ? `${N[w]} → ${y}` : `${N[w]}, then ${y}`, ...(fixed ? { tap: "f" + w, lbl: `${N[w]} takes ${x} first, then ${y}. Press to swap` } : {}) }; }) },
        { t: "cells", cap: code ? "The four conditions, all needed" : "Stuck for good only if all four are true", items: [cond(code ? "mutual excl." : "one at a time", true), cond(code ? "hold & wait" : "has and waits", holdWait, false, back ? "only briefly" : ""), cond(code ? "no preemption" : "kept till done", true, back), cond(code ? "circular wait" : "a ring", !!s.ring, list)] },
        code ? { t: "vars", cap: "waits_for", items: s.order.length ? waits(s).map(([w, o]) => [N[w], "→ " + N[o], s.ring ? "bad" : "wait"]) : [["{ }", "empty"]] } : null,
      ];
    },
    goals: [
      { n: { e: "No rule: change one child's first tool. Then all three finish a card and no ring closes", c: "No strategy: swap one thread's locks, then finish 3 cards, one each, without a deadlock" }, ok: x => x.inp.rule === "any" && x.inp.flip.length === 1 && !x.s.rings.length && W.every(w => x.s.cards[w]), by: { inp: S({ flip: ["a"] }), acts: ["c", "b", "b"] } },
      { n: { e: "Let the ring close, break it, and still get a card from each child", c: "Recover from a deadlock: abort one, then finish a card in every thread" }, ok: x => x.acts.includes("x") && x.s.rings.length > 0 && !x.s.ring && W.every(w => x.s.cards[w]), by: { acts: ["x", "b", "a", "c", "c", "c"] } },
      { n: { e: "Rule \"Put it back\": four times in a row someone gives up, and no card in between", c: "Timeout: build a livelock, four timeouts in a row without a card" }, ok: x => x.inp.rule === "back" && x.s.back >= 4, by: { inp: S({ rule: "back", turns: ["a", "b", "c", "a", "a", "b", "b"] }), acts: ["c", "c", "a"] } },
    ],
    think: ["Draw who waits for whom. <b>A ring of arrows is a deadlock.</b> A long chain without a ring is only slow.", "Breaking <b>one</b> of the four conditions is enough. The usual choice: everybody takes locks in one agreed order.", "\"It worked in every test\" says little here. The same code can be fine a thousand times, and hang on one unlucky schedule.", "Busy but no progress is a <b>livelock</b>. Waiting a random time before the next try usually ends it."],
    life: ["Two people send each other money at the same moment. Each transfer locks its own account first, so the two can block each other. Locking the lower account number first prevents it.", "Databases look for rings of waiting transactions, cancel one, and tell its program to try again.", "Cars that fill a crossing from all four sides: each blocks the next. That's why you don't drive in until you can get out."],
    map: [["A child", "A thread that runs <code>work()</code>"], ["A tool that one child uses at a time", "A lock (mutual exclusion)"], ["Keeping a tool while waiting", "Hold and wait"], ["Nobody takes a tool away before the card is done", "No preemption"], ["The ring of waiting", "A cycle in <code>waits_for</code> (circular wait)"], ["The list on the wall", "One global lock order, <code>sorted(needs)</code>"], ["The adult who sends one back", "Aborting a victim"]],
    limit: "Children would talk and sort it out. Threads can't: a blocked thread does nothing at all until it gets its lock. Also, a turn here includes the whole waiting time. In a real program, the order of turns is different on every run.",
    pre: `import sys, threading as _t
from random import random
_W = {"a": "Ida", "b": "Leo", "c": "Sam"}
_back, _st, _go, _has, _made, _waits = _t.Semaphore(0), {}, {}, {}, {}, {}
_dead, _now, _tr, _victim = False, None, None, None
class Aborted(Exception): pass
def _park(state):
    me = _now
    _st[me] = state
    _back.release()
    _go[me].acquire()
    if _dead: raise SystemExit
    if _victim == me: raise Aborted
def make_card(): _made[_now] += 1
def sleep(t): _park("go")
class Lock:
    def __init__(self): self.owner = self.next = None
    def acquire(self, timeout=None):
        me = _now
        if self.owner is None:
            self.owner = me
            _has[me] += 1
            _park("go")
        elif timeout: return False
        else:
            self.next, _waits[me] = me, self.owner
            _park("wait")
        return True
    def release(self):
        if _dead: return
        _has[self.owner] -= 1
        self.owner, self.next = self.next, None
        if self.owner:
            del _waits[self.owner]
            _has[self.owner] += 1
            _st[self.owner] = "go"
    __enter__ = acquire
    def __exit__(self, *e): self.release()
def _body(who, job):
    sys.settrace(_tr)
    try: job()
    except (SystemExit, Aborted): pass
    _st[who] = "idle"
    _back.release()
def _play(keys, needs, work, locks, find_cycle):
    global _tr, _dead, _now, _victim
    _tr, rings, stuck = sys.gettrace(), [], False
    for w in "abc": _st[w], _go[w], _has[w], _made[w] = "idle", _t.Semaphore(0), 0, 0
    for w in keys:
        if w == "x":
            if not stuck: continue
            w = _victim = _now = list(_waits)[-1]
            del _waits[w]
            for l in locks.values():
                if l.next == w: l.next = None
            stuck = False
            _go[w].release()
            _back.acquire()
            _victim = None
            continue
        if _st[w] == "wait": continue
        _now, n = w, len(_waits)
        if _st[w] == "go": _go[w].release()
        else: _t.Thread(target=_body, args=(w, lambda w=w: work(needs[w])), daemon=True).start()
        _back.acquire()
        if find_cycle and _st[w] == "wait":
            ring = find_cycle(_waits)
            if ring:
                rings.append(ring)
                stuck = True
    out = [[l.owner for l in locks.values()], [_made[w] for w in "abc"], [_has[w] for w in "abc"], [[a, b] for a, b in _waits.items()], rings]
    _dead = True
    for w in "abc":
        if _st[w] != "idle":
            _go[w].release()
            _back.acquire()
    return out`,
    py: (inp, acts) => `_play("${inp.turns.concat(acts).join("")}", {${W.map(w => `"${w}": ${JSON.stringify(inp.flip.includes(w) ? PAIR[w].slice().reverse() : PAIR[w])}`).join(", ")}}, work, locks, ${inp.rule === "any" ? "find_cycle" : "None"})`,
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
}
// ==== os.vm ====
// Six folders, a desk with three places, a list on the wall and a note in the hand: pages, frames, page table and TLB.
(() => {
  const c = x => `<code>${x}</code>`, REFS = [20, 23, 31, 5, 27, 48, 24], S = o => ({ rule: "fifo", frames: 3, refs: REFS, ...o });
  const hex = (p, o) => "0x" + p + o, times = n => n === 1 ? "once" : n === 2 ? "twice" : n + " times", get = (T, p) => { const e = T.find(x => x[0] === p); return e ? e[1] : null; };
  const ask = (s, k, q) => { if (s.asked.includes(k)) return null; s.asked.push(k); return q; };
  const outOf = s => [s.phys, s.log.filter(k => k === "disk").length, s.table, s.tlb];
  // only the number of trips, to compare with another rule or another desk
  const trips = (refs, frames, rule) => { let m = [], n = 0; for (const r of refs) { const p = Math.floor(r / 10), i = m.indexOf(p); if (i >= 0) { if (rule === "lru") m.push(m.splice(i, 1)[0]); continue; } n++; if (m.length === frames) m.shift(); m.push(p); } return n; };

  function access(s, page, off, add, inp, pre = "") {
    const lru = inp.rule === "lru", d = lru ? 1 : 0, sheet = page * 10 + off, A = hex(page, off), end = lru ? [16, 17] : [16];
    const say = (l, e, k, q) => { add(l, s, pre + e, pre + k, q); pre = ""; }, known = get(s.table, page), first = s.n === 0; s.n++;
    const done = f => { s.cur.frame = f; s.phys.push(f * 16 + off); if (lru) s.table.push(s.table.splice(s.table.findIndex(x => x[0] === page), 1)[0]); };
    const note = () => { const L = s.tlb.length === 2 ? [13, 14, 15] : [13, 15]; if (s.tlb.length === 2) s.tlb.shift(); s.tlb.push([page, known === null ? get(s.table, page) : known]); return L; };
    s.cur = { page, off, frame: null }; s.out = null;
    if (get(s.tlb, page) !== null) {
      s.log.push("tlb"); s.at = "tlb"; done(known);
      return say([6, 7, 8, ...end], `Sheet ${sheet} is in folder ${page}. The note in her hand says <b>place ${known}</b>, so she doesn't even look at the list.`, `${c(A)}: page ${page}, offset ${off}. Page ${page} is in ${c("tlb")}: a <b>TLB hit</b>. Only the page number is replaced, the offset stays ${off}.`,
        ask(s, "tlb", { q: { e: `The next question is about sheet ${sheet}. How will Mia find it?`, c: `Next address: ${A}. How is it translated?` }, opts: [{ e: "She goes to the cellar for it", c: "With a page fault" }, { e: "The note in her hand is enough", c: "From the TLB alone" }, { e: `She looks for number ${sheet} on the list`, c: `By looking up ${A} in the page table` }], a: 1, why: { e: `The list and the note hold folders, not single sheets. Folder ${page} was used a moment ago, so it's still on the note.`, c: `Tables hold whole pages, never single addresses. Page ${page} was used a moment ago, so its entry is still in the TLB.` } }));
    }
    if (known !== null) {
      s.log.push("table"); s.at = "table"; const T = note(); done(known);
      return say([6, 7, 10, 12, ...T, ...end], `Folder ${page} isn't on the note any more, but the list on the wall says <b>place ${known}</b>. She needn't leave the room. She writes it on her note${T.length > 2 ? ", over the older line" : ""}.`, `Page ${page} isn't in ${c("tlb")}, but it's in ${c("table")}: a <b>TLB miss</b>, not a page fault. The entry goes into the TLB for next time.`,
        ask(s, "table", { q: { e: `Next: sheet ${sheet}, from folder ${page}. That folder isn't on her note. Must she go to the cellar?`, c: `Next: ${A}. Page ${page} isn't in the TLB. Is this a page fault?` }, opts: [{ e: "Yes. Not on the note means in the cellar", c: "Yes, a TLB miss is a page fault" }, { e: "Not yet known: first she looks at the list", c: "Not yet known: the page table decides" }], a: 1, why: { e: "The note only has room for two folders. The list knows all of them.", c: "The TLB only caches a few entries. Only the page table says whether the page is in RAM." } }));
    }
    s.log.push("disk"); s.at = "disk"; const back = s.gone.includes(page);
    say([6, 7, 10, 11], `Sheet ${sheet} means sheet ${off} of folder ${page}. It's not on the note, and the list says <b>cellar</b>. ${back ? "It lay here on the desk before, and had to go. Now she must fetch it again." : first ? "That's normal for a first question: nothing was fetched ahead." : "So she must go and fetch it, and that takes long."}`,
      `${c(A)} splits into page ${page} and offset ${off}. Page ${page} isn't in ${c("table")}: a <b>page fault</b>. ${back ? "It was in RAM before and was evicted, so it has to be read again." : first ? "That's not a crash. The system pauses the program and loads the page." : "The system pauses the program, loads the page and lets it go on."}`);
    if (!s.free.length) {
      const old = s.table[0][0], f = s.table[0][1], last = s.lastUse[s.table.map(x => x[0]).reduce((a, b) => s.lastUse[b] > s.lastUse[a] ? b : a)], opts = s.table.map(x => x[0]).sort((a, b) => a - b), just = s.lastUse[old] === last;
      s.table.shift(); s.tlb = s.tlb.filter(x => x[0] !== old); s.free.push(f); if (!s.gone.includes(old)) s.gone.push(old); s.out = old;
      say([19, 20, 21, 22].map(x => x + d), `The desk is full, so one folder must go down first. The rule picks folder ${old}, ${lru ? "the one that nobody asked for the longest" : `the one that came to the desk first${just ? ", <b>although she used it a moment ago</b>" : ""}`}.`, `${c("free")} is empty, so a page is evicted: ${c(old)}, the first key in ${c("table")}. ${lru ? "Every use moves a page to the end, so the first one is the <b>least recently used</b>." : `<b>FIFO</b> looks only at when a page was loaded${just ? ", so the page used last can be the victim" : ""}.`}`,
        opts.length > 1 ? ask(s, "evict", { q: { e: `The desk is full. Folder ${page} is coming up. Which folder goes down, by the rule "${lru ? "unused longest" : "here longest"}"?`, c: `RAM is full and page ${page} must come in. Which page does ${lru ? "LRU" : "FIFO"} evict?` }, opts: opts.map(p => ({ e: "Folder " + p, c: "Page " + p })), a: opts.indexOf(old), why: lru ? { e: `Folder ${old} is the one that was asked for longest ago. What was used lately is often needed again soon.`, c: `Page ${old} has the oldest last use. LRU bets that pages used lately will be used again.` } : { e: `Folder ${old} came first. This rule doesn't care whether it was used since then.`, c: `Page ${old} was loaded first. FIFO ignores later uses.` } }) : null);
    }
    const told = s.asked.includes("told") || !s.asked.push("told"), roomy = s.out === null, f = s.free.shift(); s.out = null; s.table.push([page, f]); const T = note(); done(f); s.at = "load";
    say([...(roomy ? [19] : []), 23, 24, 25].map(x => x + d).concat(12, T, end), told ? `Folder ${page} goes on place ${f}, and she corrects the list and her note. Then she takes out sheet ${off}.` : `She puts folder ${page} on place ${f} and corrects the list and her note. <b>Inside the folder nothing changes</b>: sheet ${off} is still sheet ${off}, wherever the folder lies.`, told ? `Page ${page} is now in frame ${f}, and ${c("table")} and ${c("tlb")} say so. ${c(A)} becomes ${c(hex(f, off))}.` : `The page goes into frame ${f}, and ${c("table")} and ${c("tlb")} remember it. The result is ${c(hex(f, off))}: frame ${f}, and <b>the same offset</b> ${off}.`);
  }

  PLAY({
    id: "os.vm",
    name: { e: "Six folders, and a desk that is too small", c: "Pages, frames, the TLB and page faults" },
    story: { e: "Mia answers questions on the phone. Her sheets are in <b>folders of ten</b>: sheet 23 is sheet 3 of folder 2. Only a few folders fit on the desk, the others are in the cellar, and a list on the wall says where each one is.", c: `A program uses <b>virtual</b> addresses. Each one is split into page and offset, and the page is looked up in ${c("tlb")}, then in ${c("table")}. If it isn't in RAM, that's a page fault. Pages here have 16 bytes, so ${c("0x23")} is page 2, offset 3.` },
    start: S(),
    inputs: [
      { k: "rule", n: { e: "Who goes down", c: "Replacement" }, t: "pick", opts: [["fifo", { e: "Here longest", c: "FIFO" }], ["lru", { e: "Unused longest", c: "LRU" }]] },
      { k: "frames", n: { e: "Places on the desk", c: "Frames of RAM" }, t: "range", min: 2, max: 4, step: 1 },
      { k: "refs", n: { e: "Sheets they ask for", c: "Addresses (hex digits)" }, t: "list", max: 56 },
    ],
    check: ({ refs }) => !Array.isArray(refs) || !refs.length || refs.length > 14 || refs.some(x => !Number.isInteger(x) || x < 0 || x > 59) ? "Give 1 to 14 whole numbers from 0 to 59. The first digit is the folder, the second is the sheet in it." : "",
    tries: [
      { n: { e: "Send down what nobody used", c: "The same with LRU" }, inp: S({ rule: "lru" }) },
      { n: { e: "More places, more trips?", c: "Belady's anomaly" }, inp: S({ frames: 4, refs: [10, 20, 30, 40, 11, 21, 50, 12, 22, 31, 41, 51] }) },
      { n: { e: "Four folders, three places", c: "Thrashing" }, inp: S({ rule: "lru", refs: [10, 20, 30, 40, 11, 21, 31, 41] }) },
    ],
    random(r) { const n = k => Math.floor(r() * k), few = 3 + n(3); return { rule: r() < .5 ? "fifo" : "lru", frames: 2 + n(3), refs: Array.from({ length: 6 + n(5) }, () => 10 * n(few) + n(10)) }; },
    hint: { e: "Press any number on the list. Then someone asks for a sheet from that folder.", c: "Press a page in the page table to use an address in it." },
    code: ({ rule, frames }) => `PAGE = 16               # bytes. Real pages: often 4096
free = ${JSON.stringify([0, 1, 2, 3].slice(0, frames)).replace(/,/g, ", ")}
table, tlb = {}, {}     # page -> frame

def translate(addr):
    page, offset = divmod(addr, PAGE)
    if page in tlb:
        frame = tlb[page]
    else:
        if page not in table:
            page_fault(page)
        frame = table[page]
        if len(tlb) == 2:
            tlb.pop(next(iter(tlb)))
        tlb[page] = frame
${rule === "lru" ? "    table[page] = table.pop(page)  # used last: to the end\n" : ""}    return frame * PAGE + offset

def page_fault(page):
    if not free:
        old = next(iter(table))
        free.append(table.pop(old))
        tlb.pop(old, None)
    frame = free.pop(0)
    load_from_disk(page, frame)
    table[page] = frame`,
    run(inp, add) {
      const { rule, frames, refs } = inp, s = { free: [0, 1, 2, 3].slice(0, frames), table: [], tlb: [], phys: [], log: [], gone: [], lastUse: {}, cur: null, at: "", out: null, n: 0, asked: [] };
      add(null, s, `The desk has ${frames} places, and all are empty. Whoever calls only says a sheet number. They never need to know where the folder lies.`, `${frames} free frames, and both tables are empty. The program only knows virtual addresses. Where the data really lies is the system's business.`);
      for (const r of refs) { const p = Math.floor(r / 10); access(s, p, r % 10, add, inp); s.lastUse[p] = s.n; }
      const n = s.log.filter(k => k === "disk").length, o = trips(refs, frames, rule === "lru" ? "fifo" : "lru"), less = frames > 2 ? trips(refs, frames - 1, rule) : null; s.at = "end";
      const odd = less !== null && less < n;
      add(null, s, `Mia went to the cellar ${times(n)}. ${odd ? `With one place <b>less</b> it would have been only ${less}! More room usually helps, but not always with this rule.` : o === n ? "The other rule would need just as many trips here." : `With the rule "${rule === "lru" ? "here longest" : "unused longest"}" it would have been ${o}.`} Now press a folder on the list yourself.`,
        `${n} page fault${n === 1 ? "" : "s"}. ${odd ? `With <b>fewer</b> frames, ${frames - 1}, FIFO has only ${less}: that's <b>Belady's anomaly</b>, and LRU never has it.` : `${rule === "lru" ? "FIFO" : "LRU"} has ${o === n ? "just as many" : o} on the same addresses.`} Now press a page in ${c("table")} yourself.`);
      return outOf(s);
    },
    act(s, k, add, inp, o) { const p = +k, off = (s.n * 7 + 3) % 10; const pre = o && o.skipped && s.n <= inp.refs.length ? "The example was played to its end first. " : ""; s.lastUse[s.cur.page] = s.n; access(s, p, off, add, inp, pre); },
    acts: () => [],
    tap: k => ({ act: k }),
    draw(s, { inp, code }) {
      const u = s.cur, f = u && u.frame !== null ? u.frame : u ? "?" : "", place = f === "" || f === "?" ? "" : "ok", at = s.at, n = s.log.filter(k => k === "disk").length;
      return [
        { t: "cells", cap: u ? (code ? `virtual ${hex(u.page, u.off)} becomes physical ${place ? hex(f, u.off) : "?"}` : `Asked for: sheet ${u.page * 10 + u.off}`) : code ? "virtual address becomes physical address" : "Asked for", items: [{ k: "p", v: u ? u.page : "", sub: code ? "page" : "folder", cls: u ? "on" : "dim" }, { k: "o", v: u ? u.off : "", sub: code ? "offset" : "sheet", cls: u ? "" : "dim" }, { k: "a", v: "→", sub: "" }, { k: "f", v: f, sub: code ? "frame" : "place", cls: u ? place || "wait" : "dim" }, { k: "o2", v: u ? u.off : "", sub: code ? "offset" : "sheet", cls: u ? "" : "dim" }] },
        { t: "grid", cap: code ? "table: page to frame (– is disk). Press a page" : "The list: folder and place (– cellar). Press one", cols: [0, 1, 2, 3, 4, 5], cells: [[0, 1, 2, 3, 4, 5].map(p => { const x = get(s.table, p); return { v: x === null ? "–" : x, tap: "" + p, lbl: code ? `Page ${p}, ${x === null ? "on disk" : "in frame " + x}. Press to use an address in it` : `Folder ${p}, ${x === null ? "in the cellar" : "on place " + x}. Press to ask for a sheet from it`, cls: u && at !== "end" && u.page === p ? (at === "disk" ? "wait" : "on") : x === null ? "" : "seen" }; })] },
        { t: "cells", idx: true, cap: code ? "RAM: the page in each frame" : "The desk: which folder lies on each place", items: Array.from({ length: inp.frames }, (_, i) => { const e = s.table.find(x => x[1] === i); return e ? { k: "d" + e[0], v: e[0], sub: code ? "page" : "folder", cls: u && at !== "end" && u.page === e[0] ? "ok" : "seen" } : { k: "e" + i, v: "", sub: code ? "free" : "empty", cls: "dim" }; }) },
        { t: "vars", half: true, cap: code ? "tlb: at most 2 entries" : "The note in her hand: only two lines", items: s.tlb.length ? s.tlb.map(([p, x]) => [(code ? "page " : "folder ") + p, (code ? "→ " : "place ") + x, u && at !== "end" && u.page === p ? "on" : ""]) : [[code ? "{ }" : "nothing yet", ""]] },
        { t: "vars", half: true, cap: code ? "so far" : "So far", items: [[code ? "page faults" : "cellar trips", n, at === "disk" ? "on" : ""], [code ? "evicted next" : "goes down next", s.free.length || !s.table.length ? "none" : at === "disk" ? "?" : s.table[0][0]]] },
      ];
    },
    goals: [
      { n: { e: "Three times in a row: not on the note, but no trip to the cellar either", c: "Three TLB misses in a row without a page fault" }, ok: x => x.acts.length > 2 && x.s.log.slice(-3).join() === "table,table,table", by: { acts: ["0", "4", "2"] } },
      { n: { e: "Three places or more: ask so that Mia runs to the cellar five times in a row", c: "3 or more frames: cause five page faults in a row (thrashing)" }, ok: x => x.inp.frames > 2 && x.acts.length > 4 && x.s.log.slice(-5).every(k => k === "disk"), by: { acts: ["1", "0", "4", "2", "1"] } },
      { n: { e: "The seven questions of the example with only four trips, and still three places", c: "The example's addresses with only 4 page faults and still 3 frames" }, ok: x => x.end && x.inp.frames === 3 && !x.acts.length && x.inp.refs.join() === REFS.join() && x.result[1] === 4, by: { inp: S({ rule: "lru" }) } },
    ],
    think: ["Split the address first: <b>which page, and where in it?</b> Only the page number is translated. The offset stays as it is.", "Keep two misses apart. <b>TLB miss</b>: look in the page table. <b>Page fault</b>: the page isn't in RAM, or not mapped yet.", "A page fault is normal work. An address that belongs to no page at all is the real error, a segmentation fault.", "Ask how many pages a program uses at the same time. If they don't fit in RAM, it spends its time fetching: that's thrashing."],
    life: ["Starting a big program is slower the first time: many of its pages must be read from disk.", "With far too many programs open, a computer can become very slow. It keeps moving pages between RAM and disk.", "Two programs can use the same address and see different data, because each one has its own page table."],
    map: [["Sheet number 23", "A virtual address, <code>0x23</code>"], ["Folder, and sheet in the folder", "Page and offset"], ["The desk and its places", "RAM and its frames"], ["The list on the wall", "The page table, <code>table</code>"], ["The note with two lines", "The TLB, <code>tlb</code>"], ["A trip to the cellar", "A page fault, loading from disk"], ["Which folder goes down", "FIFO or LRU replacement"]],
    limit: "This is one program with six tiny pages. In a real computer, <b>each program has its own table</b>, so none can see the others' memory: that's the main job of virtual memory. The processor does the lookups itself, pages have 4096 bytes or more, and real systems only come close to LRU.",
    pre: `_loads = []
def load_from_disk(page, frame): _loads.append(page)`,
    py: (inp, acts) => { const A = inp.refs.map(r => [Math.floor(r / 10), r % 10]); acts.forEach(k => A.push([+k, (A.length * 7 + 3) % 10])); return `out = []\nfor a in [${A.map(a => hex(...a)).join(", ")}]: out.append(translate(a))\nRESULT = [out, len(_loads), [list(x) for x in table.items()], [list(x) for x in tlb.items()]]`; },
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
// ==== os.syscalls ====
{
// System calls: an archive where only the clerk may enter the store. Every slip over the counter costs a trip, however much it asks for.
(() => {
  const FILES = { note: { e: "Note", c: "note.txt", se: "open to you", sc: "you may read" }, pay: { e: "Pay list", c: "pay.txt", se: "staff only", sc: "owner only" }, map: { e: "Old map", c: "map.txt", se: "nobody has it", sc: "doesn't exist" } };
  const Y = { note: 32, pay: 97, map: 162 }, MAX = 6;
  const c = x => `<code>${x}</code>`, pg = n => n + (n === 1 ? " page" : " pages"), by = n => n + (n === 1 ? " byte" : " bytes"), sl = n => n + (n === 1 ? " slip" : " slips");
  const the = f => "the " + FILES[f].e.toLowerCase(), top = s => s.rs[s.rs.length - 1];
  const nums = (right, more, u) => { const o = [...new Set([right, ...more.filter(x => x > 0)])].slice(0, 3).sort((x, y) => x - y); return { opts: o.map(v => ({ e: u ? sl(v) : v, c: String(v) })), a: o.indexOf(right) }; };
  const cost = (n, size) => 3 + Math.ceil(n / size);     // open, the reads, one empty read, close

  // hand a slip over the counter: from here on the clerk (the kernel) works
  const slip = (s, e, cc, at) => { s.slips++; s.mode = "kernel"; s.at = at; s.msg = { k: "s" + s.slips, a: "you", b: "clerk", e, c: cc, cls: "" }; };
  const back = (s, e, cc, cls, le, lc) => { s.mode = "user"; s.at = null; s.msg = { k: "r" + s.slips, a: "clerk", b: "you", e, c: cc, cls }; s.log.push({ e: le, c: lc, cls: cls === "bad" ? "bad" : "" }); };

  function open(s, f, add, inp, L) {
    const F = FILES[f], first = !s.slips; s.dead = false;
    slip(s, "open: " + F.e.toLowerCase(), "open()", f);
    add(L.concat(3, 4), s, first ? `You want ${the(f)}, but it lies in the store room, and only the clerk may go in there. So you fill in a slip and hand it over the counter.` : `You hand in a slip for ${the(f)}. The clerk checks first whether you may have it.`,
      first ? `A program can't touch the disk. ${c("os.open")} makes a <b>system call</b>: the CPU switches from user mode to kernel mode, and the kernel goes on from there.` : `${c(`os.open("${F.c}", ...)`)} enters kernel mode. The kernel checks everything before it does anything.`);
    let fd = 3; while (s.tk.some(t => t.fd === fd)) fd++;
    const no = fd >= MAX ? "full" : f === "note" ? "" : f, le = "Open " + the(f) + ": ", lc = `open("${F.c}", O_RDONLY) = `;
    if (no) {
      const N = { full: ["too many tickets", "EMFILE", `"You already hold three tickets. Give one back first." The clerk says so before even looking for ${the(f)}.`, `${c("-1 EMFILE")}: too many open files. This process has every descriptor it may have, so even an allowed file fails. Call ${c("close()")} first.`],
        pay: ["staff only", "EACCES", "The clerk checks the rules: staff only. You get no ticket, and without a ticket you can't ask for a single page.", `The kernel compares the file's permissions with the user who runs the program. It returns ${c("-1 EACCES")}, and Python raises ${c("PermissionError")}.`],
        map: ["not here", "ENOENT", "The clerk looks for it, but there's no such thing in the store. That's another \"no\" than \"staff only\", so read the answer.", `${c("-1 ENOENT")}: no such file. The number says why it failed, and Python turns it into ${c("FileNotFoundError")}.`] }[no];
      s.no.push(no + ":" + f); back(s, N[0], N[1], "bad", le + N[0], lc + "-1 " + N[1]);
      return add(null, s, N[2], N[3]);
    }
    s.tk.push({ fd, pos: 0 }); s.rs.push({ fd, buf: 0, used: 0 });
    back(s, "ticket " + fd, "fd " + fd, "ok", le + "ticket " + fd, lc + fd);
    const n = s.tk.length;
    add(L.length ? L : null, s, first ? `The clerk checks that you may have it and gives you <b>ticket ${fd}</b>. The note stays in the store: from now on, you ask for its pages by that number.` : n > 1 ? `You get ticket ${fd}, the lowest number that is free. It has a bookmark of its own, so it starts at page 1 again.` : `You get ticket ${fd}, because that number is free again. It starts at page 1.`,
      first ? `Back in user mode with a <b>file descriptor</b>: ${c("self.fd = " + fd)}. 0, 1 and 2 were taken already: input, output and error output.` : n > 1 ? `The lowest free number is ${fd}. Each ${c("open")} has an offset of its own, so this one starts at byte 0. The older ${c("Reader")} waits meanwhile.` : `Descriptor ${fd} was closed, so its number is given out again. The offset starts at 0.`,
      first ? { q: { e: "What will you get back for this slip?", c: "What does os.open() give back?" }, opts: [{ e: "The whole note", c: "The contents of the file" }, { e: "A ticket with a number", c: "A small whole number" }, { e: "The key to the store", c: "The place on the disk" }], a: 1, why: { e: "The clerk never lets you near the store. The number is all you need to ask for pages later.", c: "The kernel keeps all details to itself. The program only gets a number that stands for the open file." } } : null);
  }

  // take one page: from the desk if one lies there, otherwise with a slip. Returns the page, or "" at the end
  function next(s, add, inp, L, L2) {
    const r = top(s), T = inp.msg, z = inp.size, once = (k, q) => s.asked.includes(k) ? null : (s.asked.push(k), q);
    if (!r) { add(null, s, "You hold no ticket, so you can't ask for a page. Press the note to get one.", `There's no open ${c("Reader")}. Press ${c("note.txt")} to open it.`); return ""; }
    const t = s.tk.find(x => x.fd === r.fd);
    if (r.buf) {
      r.buf--; r.used++; s.msg = null; s.mode = "user";
      const ch = T[r.used - 1];
      add(L.concat(7, 9, 10, 11, L2), s, `You take <b>${ch}</b> from your own desk. The clerk doesn't even look up${r.buf ? "." : ", but now your desk is empty."}`,
        `${c(ch)} comes out of ${c("self.buf")}: ordinary memory, no system call, no change of mode.${r.buf ? "" : " The buffer is empty now."}`,
        once("desk", { q: { e: "You want one more page. How many more slips do you need for it?", c: "next_byte() is called again. How many more system calls does that take?" }, opts: [{ e: "None", c: "None" }, { e: "One", c: "One" }, { e: "Two: ask, then fetch", c: "Two: ask, then fetch" }], a: 0, why: { e: "The last slip brought more than you needed at that moment. What lies on your desk is free.", c: "self.buf still has data. A call to a Python method isn't a system call as long as it stays in the program's own memory." } }));
      return ch;
    }
    const left = T.length - t.pos, get = Math.min(left, z);
    slip(s, `${z} more`, "read()", "note");
    add(L.concat(7, 8), s, !t.pos ? `Your desk is empty, so you need a slip: "Ticket ${r.fd}, ${pg(z)}, please." The clerk walks to the store.` : left ? `Nothing is left on your desk, so the clerk has to go again. They know where you stopped: there's a bookmark at page ${t.pos + 1}.` : `You don't know whether there is more, so you hand in another slip and ask.`, `${c("self.buf")} is empty, so ${c(`os.read(${r.fd}, ${z})`)} crosses into the kernel. The kernel remembers the place in the file, the offset: ${t.pos}.`);
    const piece = T.slice(t.pos, t.pos + get); t.pos += get; r.buf = get;
    const q = get && get < z ? once("short", { q: { e: `You asked for ${pg(z)}, but there ${left === 1 ? "is only 1" : `are only ${left}`} left. What does the clerk bring?`, c: `os.read(${r.fd}, ${z}), but only ${by(left)} ${left === 1 ? "is" : "are"} left. What happens?` }, opts: [{ e: "Nothing, because it's too few", c: "It returns an empty result" }, { e: "An angry answer", c: "It raises an error" }, { e: `Just ${left === 1 ? "that one" : "those " + left}`, c: `It returns ${by(left)}` }], a: 2, why: { e: "The number on a slip means \"at most\". So always look at how much you really got.", c: "The size is only a maximum. A read may return less than you asked for, and so may a write. Always check." } }) : null;
    if (get) {
      r.buf--; r.used++; const ch = T[r.used - 1];
      back(s, get === 1 ? "1 page" : get + " pages", `"${piece}"`, "ok", `${pg(z)}, ticket ${r.fd}: ${[...piece].join(" ")}`, `read(${r.fd}, "${piece}", ${z}) = ${get}`);
      add([9, 10, 11].concat(L2), s, get < z ? `Only ${get === 1 ? "one page was" : get + " pages were"} left, so that's what you get. It isn't a mistake. You take <b>${ch}</b>.` : get === 1 ? `One page comes back, and you take it: <b>${ch}</b>. The clerk walked to the store and back for a single page.` : `${pg(get)} come back in one trip. You take <b>${ch}</b>, and the rest stays on your desk.`,
        get < z ? `The kernel returns ${by(get)} instead of ${z}. That's allowed: ${c("size")} is only a maximum. ${c("next_byte()")} returns ${c(ch)}.` : get === 1 ? `Into the kernel and back for one byte. ${c("next_byte()")} returns ${c(ch)}, and ${c("self.buf")} is empty again.` : `${by(get)} for one crossing. ${c("next_byte()")} returns ${c(ch)}, and the rest waits in ${c("self.buf")}.`, q);
      return ch;
    }
    back(s, "no more pages", '""', "", `${pg(z)}, ticket ${r.fd}: none left`, `read(${r.fd}, "", ${z}) = 0`);
    add([9, 10, 11], s, "The clerk comes back with empty hands. That's how you learn that the note is finished: nobody told you before how long it is.", `${c("read")} returns 0 bytes. That isn't an error: it's how the end of a file looks. ${c("next_byte()")} returns ${c('b""')}.`);
    return "";
  }

  function close(s, add, L) {
    const r = s.rs.pop(); if (!r) return add(null, s, "You hold no ticket, so there's nothing to give back.", "Nothing is open, so there's nothing to close.");
    s.tk = s.tk.filter(t => t.fd !== r.fd); s.slips++; s.old = r; s.mode = "user"; s.at = null; s.msg = { k: "s" + s.slips, a: "you", b: "clerk", e: "ticket " + r.fd, c: "close()", cls: "" };
    s.log.push({ e: `Ticket ${r.fd} is back`, c: `close(${r.fd}) = 0` });
    const o = top(s); if (o) s.old = null;
    add(L.concat(14), s, `You give back ticket ${r.fd}. That takes a slip too, but now the number is free for your next wish.${o ? ` You go on with ticket ${o.fd}, exactly where you stopped.` : ""}`, `${c(`os.close(${r.fd})`)} is a system call as well. The kernel forgets the open file, and number ${r.fd} can be used again.${o ? ` Now descriptor ${o.fd} is the newest one.` : ""}`);
  }

  PLAY({
    id: "os.syscalls",
    name: { e: "Only the clerk may enter the store room", c: "System calls: open, read, close" },
    story: { e: "An archive keeps old papers in a store room. The note has one big letter on each page. You may not go in, so you ask the clerk with a slip of paper. How many slips does it take to read the note?", c: "You are a <b>program</b> in user mode, the clerk is the <b>kernel</b>, and each slip is a <b>system call</b>. The list at the bottom looks like the output of <code>strace</code>." },
    start: { msg: "HELLO", size: 2 },
    inputs: [
      { k: "size", n: { e: "Pages you ask for at once", c: "size" }, t: "range", min: 1, max: 8, fmt: (v, code) => code ? by(v) : pg(v) },
      { k: "msg", n: { e: "What the note says", c: "Text in note.txt" }, t: "text", max: 8 },
    ],
    fix: i => { i.msg = i.msg.trim().toUpperCase(); return i; },
    check: ({ msg }) => /^[A-Z0-9]{1,8}$/.test(msg) ? "" : "Write 1 to 8 letters or digits, without spaces.",
    tries: [
      { n: { e: "One page at a time", c: "size = 1" }, inp: { msg: "HELLO", size: 1 } },
      { n: { e: "Ask for plenty", c: "size = 8" }, inp: { msg: "HELLO", size: 8 } },
    ],
    random: r => ({ msg: ["PICNIC", "MOON", "TIGER", "HI", "BIRTHDAY", "RAIN24"][Math.floor(r() * 6)], size: 1 + Math.floor(r() * 5) }),
    hint: { e: "Press a paper in the store to ask for it. Move the slider to ask for more pages with each slip.", c: "Press a file to open it. Move <code>size</code> to read more with each call." },
    code: R`class Reader:
    def __init__(self, path, size):
        self.size, self.buf = size, b""
        self.fd = os.open(path, os.O_RDONLY)

    def next_byte(self):
        if not self.buf:
            self.buf = os.read(self.fd, self.size)
        byte = self.buf[:1]
        self.buf = self.buf[1:]
        return byte  # b"" at the end

    def close(self):
        os.close(self.fd)


def read_all(path, size):
    reader, text = Reader(path, size), b""
    while byte := reader.next_byte():
        text += byte
    reader.close()
    return text`,
    run(inp, add) {
      const s = { mode: "user", slips: 0, tk: [], rs: [], old: null, at: null, msg: null, log: [], no: [], asked: [], dead: false }, n = inp.msg.length, z = inp.size;
      add(null, s, `You are on the left, the store room is on the right, and the counter is between you. You ask for ${pg(z)} with each slip.`, `The program runs in user mode. Files, disk and network can only be reached through the kernel. Here, ${c("size = " + z)}.`);
      open(s, "note", add, inp, [18]);
      let text = "", ch; while ((ch = next(s, add, inp, [19], [20]))) text += ch;
      close(s, add, [19, 21]);
      const one = cost(n, 1), big = cost(n, 8); s.msg = null;
      add([22], s, `You read ${pg(n)} with <b>${sl(s.slips)}</b>: one to begin, ${s.slips - 2} to ask for pages, one to give the ticket back. ${z === 1 ? `With 8 at once it's ${big}.` : `One page at a time, it's ${one}.`} Now it's your turn: press the pay list, or climb over the counter.`,
        `${by(n)} with <b>${s.slips} system calls</b>. ${z === 1 ? `With size 8 it's ${big}` : `With size 1 it's ${one}`}${one === big ? ". Now" : ": the same data, but another number of crossings. Now"} press a file, or try to touch the disk yourself.`,
        z > 1 ? { q: { e: `That took ${sl(s.slips)}. How many would it be if you asked for one page at a time?`, c: `That took ${s.slips} system calls. How many would it be with size = 1?` }, ...nums(one, [s.slips, n, one * 2], true), why: { e: `${n} for the page${n === 1 ? "" : "s"}, and 3 more: to get the ticket, to find out that nothing is left, and to give the ticket back.`, c: `${n} read${n === 1 ? "" : "s"} with data, one empty read, one open and one close. For a big file, only the reads matter.` } }
          : { q: { e: `That took ${sl(s.slips)}. How many would it be if you asked for 8 pages at once?`, c: `That took ${s.slips} system calls. How many would it be with size = 8?` }, ...nums(big, [1, s.slips - 1, 2], true), why: { e: "One is enough for the whole note. The other 3 stay: to get the ticket, to find out that nothing is left, and to give it back.", c: "One read gets everything. open, the empty read at the end and close are still needed." } });
      return text;
    },
    acts: s => [
      { k: "next", n: { e: "Next page", c: "next_byte()" }, ic: "read", off: !s.rs.length },
      { k: "close", n: { e: "Give back", c: "close()" }, ic: "reply", off: !s.rs.length },
      { k: "self", n: { e: "Climb over", c: "Touch the disk" }, ic: "warn" },
    ],
    act(s, key, add, inp, o) {
      let E = o && o.skipped ? "First, everything so far was finished. " : "";
      const say = (l, st, e, cc, q) => { add(l, st, E + e, E + cc, q); E = ""; };
      if (key.startsWith("open:")) return open(s, key.slice(5), say, inp, []);
      if (key === "next") return void next(s, say, inp, [], []);
      if (key === "close") return close(s, say, []);
      const had = s.tk.length; s.tk = []; s.rs = []; s.old = null; s.dead = true; s.mode = "kernel"; s.at = null; s.msg = { k: "x" + s.log.length, a: "you", b: "clerk", e: "climbing over", c: "forbidden", cls: "bad" }; s.log.push({ e: "Someone climbed over: thrown out", c: "--- SIGSEGV ---", cls: "bad" });
      say(null, s, `An alarm rings at the counter, and you are thrown out at once.${had ? ` ${had === 1 ? "Your ticket is" : "All your tickets are"} taken away.` : ""} You never got near the store. Come in again and ask with a slip.`, `In user mode the CPU itself refuses this and calls the kernel, which ends the program with ${c("SIGSEGV")}.${had ? " It also closes every file that was still open." : ""} The next press starts a new program.`);
    },
    tap: k => ({ act: k }),
    draw(s, { inp, code }) {
      const r = top(s) || s.old, T = [...inp.msg], K = s.mode === "kernel", v = x => code ? x.c : x.e;
      return [
        { t: "graph", h: 194, mw: 500, alt: code ? "The program, the kernel and three files" : "You, the clerk at the counter, and three papers in the store room", nodes: [
          { k: "up", x: 124, y: 8, hide: true }, { k: "dn", x: 124, y: 60, hide: true }, { k: "up2", x: 124, y: 128, hide: true }, { k: "dn2", x: 124, y: 190, hide: true },
          { k: "you", x: 38, y: 97, box: true, bw: 70, v: code ? "program" : "You", sub: s.dead ? (code ? "killed" : "thrown out") : code ? "user mode" : "", cls: s.dead ? "bad" : K ? "" : "on" },
          { k: "clerk", x: 208, y: 97, box: true, v: code ? "kernel" : "Clerk", sub: code ? "kernel mode" : "", cls: K ? "on" : "" },
          ...Object.keys(FILES).map(f => ({ k: f, x: 312, y: Y[f], box: true, bw: 84, v: v(FILES[f]), sub: code ? FILES[f].sc : FILES[f].se, tap: "open:" + f, lbl: `${code ? "Open" : "Ask for"} ${v(FILES[f])}, ${code ? FILES[f].sc : FILES[f].se}`, cls: s.at === f ? "on" : "" })) ],
          edges: [{ a: "up", b: "dn", v: code ? "system call" : "counter", cls: "dim" }, { a: "up2", b: "dn2", cls: "dim" }, ...Object.keys(FILES).map(f => ({ a: "clerk", b: f, cls: s.at === f ? "on" : "" }))],
          msgs: s.msg ? [{ k: s.msg.k, a: s.msg.a, b: s.msg.b, v: v(s.msg), cls: s.msg.cls, stop: .5 }] : [] },
        { t: "cells", cap: r ? (code ? `note.txt through fd ${r.fd}` : `The note, page by page (ticket ${r.fd})`) : code ? "note.txt: not open" : "The note, page by page", items: T.map((ch, i) => { const use = r && i < r.used, d = r && !use && i < r.used + r.buf; return { v: use || d ? ch : "?", sub: use ? (code ? "used" : "read") : d ? (code ? "buf" : "desk") : code ? "disk" : "store", cls: use ? "seen" : d ? "wait" : "dim" }; }) },
        { t: "vars", items: [[code ? "system calls" : "Slips so far", s.slips, "on"], [code ? "open fds" : "Your tickets", s.tk.map(t => code ? `${t.fd} (offset ${t.pos})` : `${t.fd} (${t.pos >= T.length ? "at the end" : "page " + (t.pos + 1) + " next"})`).join(", ") || "none"]] },
        { t: "lines", cap: code ? "What strace would show" : "The clerk's notebook", items: s.log.map((x, i) => ({ k: "l" + i, v: `${v(x)}`, cls: x.cls || "" })).slice(-4), empty: code ? "no calls yet" : "nothing yet" },
      ];
    },
    goals: [
      { n: { e: "Read a note of 6 pages or more to its end with only 4 slips", c: "Read 6 bytes or more to the end with only 4 system calls" }, ok: x => x.end && !x.acts.length && x.inp.msg.length >= 6 && x.s.slips === 4, by: { inp: { msg: "PICNIC", size: 6 } } },
      { n: { e: "Get a \"no\" for the note, although you may read it", c: "Make open() fail for note.txt, although you may read it" }, ok: x => x.s.no.includes("full:note"), by: { acts: ["open:note", "open:note", "open:note", "open:note"] } },
      { n: { e: "Hold two tickets that are at different places in the note", c: "Have two open descriptors with different offsets" }, ok: x => new Set(x.s.tk.map(t => t.pos)).size > 1, by: { acts: ["open:note", "next", "open:note"] } },
    ],
    think: ["When something is slow, count <b>how often</b> you cross over, not only how much you carry. Many tiny trips cost more than one big one.", "Collect small pieces on your side and send them together. That's a <b>buffer</b>.", "Read every answer: it can be less than you asked for, or a \"no\" with a reason.", "Give back what you opened. Forgotten tickets do no harm at first, until there are none left."],
    life: ["Python's <code>open()</code> and <code>print()</code> collect text in a buffer, so most of the time there are far fewer system calls than calls in your code.", "Many websites have crashed with \"too many open files\", because connections or files were never closed.", "When an app on your phone wants the camera, it has to ask the system too. The system checks whether you allowed it."],
    map: [["You, in front of the counter", "The program in user mode"], ["The clerk", "The kernel"], ["A slip over the counter", "A system call"], ["The ticket number", "The file descriptor <code>self.fd</code>"], ["The pages on your desk", "The buffer <code>self.buf</code>"], ["\"Staff only\", \"not here\"", "The error numbers <code>EACCES</code>, <code>ENOENT</code>"], ["The clerk's notebook", "The output of <code>strace</code>"]],
    limit: "A clerk is another person. The kernel runs on the same CPU as the program, only in another mode. The limit of three open files is made up so that you can reach it: often it's about a thousand. Here every crossing counts as one; how long one takes depends on the call and the machine. And a real program buffers thousands of bytes, not 8. On Linux today, <code>strace</code> usually shows <code>openat</code> instead of <code>open</code>.",
    pre: R`import errno
class os:
    O_RDONLY, FILES, fds, log = 0, {"pay.txt": None}, {}, []
    def open(path, flags):
        fd = next(n for n in range(3, 99) if n not in os.fds)
        why = "EMFILE" if fd > 5 else "ENOENT" if path not in os.FILES else "EACCES" if os.FILES[path] is None else ""
        os.log.append(f'open("{path}", O_RDONLY) = ' + (f"-1 {why}" if why else str(fd)))
        if why: raise OSError(getattr(errno, why), why)
        os.fds[fd] = [path, 0]
        return fd
    def read(fd, size):
        f = os.fds[fd]
        data = os.FILES[f[0]][f[1]:f[1] + size]
        f[1] += len(data)
        os.log.append(f'read({fd}, "{data.decode()}", {size}) = {len(data)}')
        return data
    def close(fd):
        del os.fds[fd]
        os.log.append(f"close({fd}) = 0")
stack = []
def do(key, size):
    if key.startswith("open:"):
        try: stack.append(Reader(key[5:] + ".txt", size))
        except OSError: pass
    elif key == "self": os.fds.clear(); stack.clear(); os.log.append("--- SIGSEGV ---")
    elif stack and key == "next": stack[-1].next_byte()
    elif stack: stack.pop().close()`,
    py: ({ msg, size }, acts) => `os.FILES["note.txt"] = b"${msg}"\ntext = read_all("note.txt", ${size}).decode()\n${acts.map(a => `do("${a}", ${size})\n`).join("")}RESULT = [text, os.log, [[fd, f[1]] for fd, f in sorted(os.fds.items())]]`,
    out: R => { const s = R.steps[R.steps.length - 1].s; return [R.result, s.log.map(l => l.c), s.tk.map(t => [t.fd, t.pos]).sort((a, b) => a[0] - b[0])]; },
  });
})();
}
// ==== os.io ====
{
// I/O models: rods on a pier. Sit by one rod, bring friends, keep walking, hang up bells, or let motors do the work.
(() => {
  const W5 = ["block", "thread", "poll", "epoll", "uring"], NM = { block: ["Sit by one", "blocking"], thread: ["Friends", "threads"], poll: ["Keep walking", "polling"], epoll: ["Bells", "epoll"], uring: ["Motors", "io_uring"] };
  const c = x => `<code>${x}</code>`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], many = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const all = n => n === 2 ? "both" : "all " + n;
  const rods = L => (L.length > 1 ? "rods " : "rod ") + and(L.map(i => i + 1)), socks = L => and(L.map(i => c("s" + (i + 1)))), fishes = n => n === 1 ? "1 fish" : n + " fish", sum = L => L.reduce((a, b) => a + b, 0);
  const SRC = {
    block: R`def serve(socks):
    while True:
        for sock in socks:
            data = sock.recv(1024)  # sleeps
            handle(sock, data)`,
    thread: R`def client(sock):
    while True:
        data = sock.recv(1024)  # only this one sleeps
        handle(sock, data)

def serve(socks):
    for sock in socks:
        Thread(target=client, args=(sock,)).start()`,
    poll: R`def serve(socks):
    for sock in socks:
        sock.setblocking(False)
    while True:
        for sock in socks:
            try:
                data = sock.recv(1024)
            except BlockingIOError:  # EAGAIN: no data
                continue
            handle(sock, data)`,
    epoll: R`def serve(socks):
    sel = selectors.DefaultSelector()  # epoll on Linux
    for sock in socks:
        sel.register(sock, selectors.EVENT_READ)
    while True:
        for key, _ in sel.select():  # sleeps
            data = key.fileobj.recv(1024)
            handle(key.fileobj, data)`,
    uring: R`# ring: a small stand-in, plain Python has no io_uring
def serve(ring, socks):
    for sock in socks:
        ring.prep_recv(sock)  # only noted down
    while True:
        for sock, data in ring.submit_and_wait():
            handle(sock, data)  # the data is here
            ring.prep_recv(sock)`,
  };
  // one way of working. calls: system calls to wait or read so far (not the setup), empty: looks for nothing, at: the rod you sit by
  const fresh = (way, n) => ({ fish: Array(n).fill(0), at: 0, calls: { block: 1, thread: n, poll: 0, epoll: 1, uring: 1 }[way], empty: 0, got: 0, waited: 0, log: [], people: way === "thread" ? n : 1 });
  // it reacts to what is there now. Returns the rods it dealt with, in order
  function react(w, way, n, t, minute) {
    const took = [], take = i => { took.push(i); w.log.push([t, i + 1, w.fish[i]]); w.got += w.fish[i]; w.fish[i] = 0; };
    if (way === "block") while (w.fish[w.at]) { take(w.at); w.at = (w.at + 1) % n; w.calls++; }
    else if (way === "poll") { if (minute) for (let i = 0; i < n; i++) { w.calls++; if (w.fish[i]) take(i); else w.empty++; } }
    else { for (let i = 0; i < n; i++) if (w.fish[i]) take(i); if (took.length) w.calls += way === "thread" ? took.length : way === "epoll" ? took.length + 1 : 1; }
    return took;
  }

  // something happens: a minute goes by (minute), and fish bite at some rods. All five ways get the same fish
  function event(s, inp, add, minute, bites) {
    const { way, n } = inp, w = s.all[way], once = (k, q) => s.asked.includes(k) ? null : (s.asked.push(k), q), sat = w.at, E0 = minute ? `Minute ${s.t + 1}. ` : "", C0 = minute ? `Tick ${s.t + 1}. ` : "";
    if (minute) { s.t++; for (const k of W5) s.all[k].waited += sum(s.all[k].fish); }
    s.took = []; s.looks = []; s.fresh = bites.slice(); s.ev.push([minute ? 1 : 0, bites]);
    for (const k of W5) for (const i of bites) s.all[k].fish[i]++;
    // nobody notices these bites: only the other ways react to them
    const unseen = bites.length && (way === "block" ? !bites.includes(sat) : way === "poll" && !minute), others = () => { for (const k of W5) if (k !== way) react(s.all[k], k, n, s.t, minute); };
    if (unseen) others();
    if (bites.length) {
      const B = bites.length > 1 ? "Fish bite" : "A fish bites";
      add(null, s, `${E0}${B} at ${rods(bites)}. ${{ block: bites.includes(sat) ? `You sit by rod ${sat + 1}, so you wake up.` : sum(w.fish) > 1 ? `You sleep by rod ${sat + 1}, and ${fishes(sum(w.fish))} now hang there with nobody to take them.` : `But you sit by rod ${sat + 1} with your eyes closed.`, thread: "Each rod has its own friend, and only the ones with a fish wake up.", poll: minute ? "You're about to start your next round." : "You see it only on your next round, when the next minute starts.", epoll: bites.length > 1 ? "Their bells ring and wake you." : "The bell on the rod rings and wakes you.", uring: bites.length > 1 ? "Their motors start by themselves." : "The motor on the rod starts by itself." }[way]}`,
        `${C0}Data arrives on ${socks(bites)}. ${{ block: bites.includes(sat) ? `The thread sleeps in ${c(`s${sat + 1}.recv()`)}, so the kernel wakes it.` : `But the thread sleeps inside ${c(`s${sat + 1}.recv()`)}, and nothing else can wake it.`, thread: `The kernel wakes only ${bites.length > 1 ? "the threads that sleep" : "the thread that sleeps"} on ${bites.length > 1 ? "them" : "it"}.`, poll: minute ? "The loop is about to start again from the first socket." : "Nobody tells the loop. It finds out on its next round.", epoll: `The kernel puts ${bites.length > 1 ? "them" : "it"} on the ready list, and ${c("select()")} returns.`, uring: `The read for ${bites.length > 1 ? "each of them" : "it"} was handed in before, so the kernel copies the data straight away.` }[way]}`,
        way === "block" && s.t === 1 && !bites.includes(sat) ? once("where", { q: { e: `${many(n, "rod")}, one person. You sit down by rod 1 and close your eyes until it moves. Now a fish bites somewhere else. When do you take care of it?`, c: `One thread sleeps in ${c("s1.recv()")}. Now data arrives on another socket. When will it be read?` }, opts: [{ e: "At once, when I hear it", c: "At once: any data wakes the thread" }, { e: "After about a minute", c: "On the next tick" }, { e: "Only after rod 1 had a fish", c: "Only after s1 got data" }], a: 2, why: { e: "You chose to wait for one rod, so nothing else can wake you. If rod 1 stays quiet, everybody waits.", c: "A blocking recv() waits for one socket. The thread doesn't even know that others have data." } }) : null);
    }
    if (unseen) return;
    const before = w.fish.slice(), took = react(w, way, n, s.t, minute); others();
    s.fresh = []; s.took = took; s.looks = way === "poll" && minute ? before.map((_, i) => i) : took;
    const left = w.fish.map((f, i) => f ? i : -1).filter(i => i >= 0), nil = n - took.length, got = sum(took.map(i => before[i]));
    if (way === "poll") {
      return add(took.length === n ? [7, 10] : took.length ? took[0] === 0 ? [7, 10, 7, 8, 9] : [7, 8, 9, 7, 10] : [7, 8, 9], s, took.length && took.length < n && s.t > 2 ? `Once round ${all(n)} rods: ${got > 1 ? "fish" : "a fish"} at ${rods(took)}, and ${many(nil, "look")} for nothing.` : `${bites.length ? "" : E0}You look at ${all(n)} rods. ${took.length ? `There's something at ${rods(took)}${nil ? `, and ${nil === 1 ? "one look is" : nil + " looks are"} for nothing` : ". Not one look was for nothing: when everybody is busy, walking round is fine"}.` : "Nothing anywhere, but you had to walk to find that out."}`,
        `${bites.length ? "" : C0}${many(n, c("recv()") + " call")}: ${took.length ? `${socks(took)} had data` : "none had data"}${nil ? `, ${nil} raised ${c("BlockingIOError")} (EAGAIN)` : ""}. ${took.length === n ? "When every socket is busy, polling wastes nothing." : took.length ? "The loop never sleeps, so the CPU is busy all the time." : "All that work, and a real loop spins like this without a pause."}`,
        nil && s.t > 1 ? once("poll", { q: { e: `${took.length ? `${got > 1 ? "Fish wait" : "A fish waits"} at ${rods(took)}` : "It's quiet: no fish anywhere"}. How many of your ${n} looks on this round are for nothing?`, c: `${took.length ? `Data waits on ${socks(took)}` : "No socket has data"}. How many of the ${n} calls to recv() fail with EAGAIN?` }, ...(() => { const o = [...new Set([nil, 0, n, 1, 2])].slice(0, 3).sort((a, b) => a - b); return { opts: o.map(String), a: o.indexOf(nil) }; })(), why: { e: "You don't know which rods have a fish, so you have to look at every one of them.", c: "Without a hint from the kernel, the loop must ask every socket, every time." } }) : null);
    }
    if (!took.length) {
      return add(null, s, `${E0}Nothing bites. ${{ block: left.length ? `You sleep by rod ${w.at + 1}, although ${left.length > 1 ? "fish wait" : "a fish waits"} at ${rods(left)}.` : `You sleep by rod ${w.at + 1}, and nobody waits for you.`, thread: `The friends sleep. They cost no effort, but each of them needs a chair and a lunch.`, epoll: "You sleep, and you know that a bell will wake you. No walking, no looking.", uring: "You read your book. Your list of wishes is still with the motors." }[way]}`,
        `${C0}No data. ${{ block: `The thread stays asleep in ${c(`s${w.at + 1}.recv()`)}${left.length ? `, while ${socks(left)} ${left.length > 1 ? "have" : "has"} data` : ""}.`, thread: `${n} threads sleep. That takes no CPU time, but each one keeps its own stack in memory.`, epoll: `The thread sleeps in ${c("select()")} and uses no CPU, however many sockets are registered.`, uring: `The thread sleeps in ${c("submit_and_wait()")}. The reads are already with the kernel.` }[way]}`);
    }
    const rest = took.slice(1), again = s.asked.includes("long"), idle = n - took.length; if (!again && way !== "block") s.asked.push("long");
    if (way === "block") return add(took.flatMap(() => [5, 3, 4]), s, `You take the fish from rod ${took[0] + 1} and move on. ${rest.length ? `At ${rods(rest)} ${rest.length > 1 ? "fish were" : "a fish was"} already waiting, so you go straight on. ` : ""}Now you sit by <b>rod ${w.at + 1}</b>${left.length ? ` and sleep, although there's a fish at ${rods(left)}` : ""}.`,
      `${c("recv")} returns for ${c("s" + (took[0] + 1))}. ${rest.length ? `${socks(rest)} had data already, so ${rest.length > 1 ? "those calls return" : "that call returns"} at once. ` : ""}Now the thread sleeps in ${c(`s${w.at + 1}.recv()`)}${left.length ? `, although ${socks(left)} ${left.length > 1 ? "have" : "has"} data` : ""}.`,
      left.length ? once("stuck", { q: { e: `Your rod moves at last. You take its fish and go on from rod to rod, in order. Where do you fall asleep again?`, c: `${c(`s${sat + 1}.recv()`)} returns, and the loop goes on in order. In which recv() does it sleep next?` }, ...(() => { const o = [...new Set([w.at, left[0], sat, (w.at + 1) % n, (w.at + 2) % n])].slice(0, 3).sort((a, b) => a - b); return { opts: o.map(i => ({ e: "By rod " + (i + 1), c: `s${i + 1}.recv()` })), a: o.indexOf(w.at) }; })(), why: { e: `The next rod without a fish stops you. Everything behind it has to wait again.`, c: "The first socket without data blocks the loop. Whatever is ready behind it stays unread." } }) : null);
    if (way === "thread") return add(took.flatMap(() => [3, 4]), s, again ? `${took.length > 1 ? `The friends at ${rods(took)} are awake and take their fish` : `Only the friend at ${rods(took)} is awake and takes the fish`}. ${idle ? `The other ${idle === 1 ? "one sleeps" : idle + " sleep"} on.` : "This time all of them were needed."}` : `${took.length > 1 ? `The friends at ${rods(took)} take their fish, all at the same moment.` : `The friend at ${rods(took)} takes ${got > 1 ? "them" : "it"}.`} Nobody waits. But you need as many people as rods.`, again ? `${took.length > 1 ? `${took.length} threads handle` : "One thread handles"} the data, and ${idle ? `${idle} ${idle > 1 ? "stay" : "stays"} asleep in ${c("recv()")}` : "none is left asleep"}. Nobody waits for anybody.` : `${many(took.length, "thread")} returned from ${c("recv")} and ${took.length > 1 ? "handle" : "handles"} the data. Simple code, but ${n} sockets need ${n} threads. Ten thousand would need ten thousand.`);
    if (way === "epoll") return add([6].concat(took.flatMap(() => [7, 8])), s, again ? `Straight to ${rods(took)}, and back to your chair. ${idle ? "Not one step to a rod without a fish." : "This time every rod had something."}` : `You walk straight to ${rods(took)}${nil ? ` and leave the other ${nil === 1 ? "one" : nil} alone` : ""}. ${got > took.length ? "You take everything that hangs there. " : ""}Then you sit down again and wait for the next bell, whichever it is.`, again ? `${c("select()")} names ${socks(took)}: ${many(took.length, c("recv()") + " call")}, and ${took.length > 1 ? "each finds" : "it finds"} data. Then the loop waits for ${all(n)} again.` : `${c("select()")} returns ${took.length === n ? "all of them" : `only ${socks(took)}`}, so ${took.length > 1 ? `each ${c("recv")} finds` : `${c("recv")} finds`} data at once. Then back to ${c("select()")}, for ${all(n)} sockets at the same time.`,
      once("bell", { q: { e: `A bell wakes you up. How many of the ${n} rods do you go to?`, c: `${c("select()")} returns. On how many of the ${n} sockets does the loop call recv()?` }, opts: [n === 2 ? "Both" : `All ${n}`, took.length === n ? "None" : `${took.length}`, took.length === n - 1 ? "None" : `${n - 1}`].filter((x, i, L) => L.indexOf(x) === i), a: took.length === n ? 0 : 1, why: { e: "The bells tell you which rods have a fish. So the effort grows with the fish, not with the rods.", c: "epoll hands over only the ready ones. The older select() and poll() calls make the kernel look through the whole list each time." } }));
    add([6].concat(took.flatMap(() => [7, 8])), s, again ? `${fishes(got)} ${got > 1 ? "lie" : "lies"} in the basket already. You empty it and give the ${took.length > 1 ? "motors their wish" : "motor its wish"} again.` : `The motor has already pulled ${got > 1 ? "the fish" : "it"} into the basket next to you. You only empty the basket, and never walk to a rod.`, again ? `The data of ${socks(took)} is in the result. ${c("prep_recv")} notes the next read, and it goes to the kernel with the next call.` : `The result comes with the data in it: no ${c("recv")} afterwards. With epoll you hear "you can read now", here you hear "<b>it has been read</b>".`,
      once("ring", { q: { e: "You look up from your book. What do you still have to do?", c: "submit_and_wait() returns. What does the program still have to do to get the data?" }, opts: [{ e: "Go to the rod and pull the fish out", c: "Call recv() on that socket" }, { e: "Ask every rod whether it's ready", c: "Call select() first" }, { e: "Only empty the basket", c: "Nothing: the data is in the result" }], a: 2, why: { e: "A bell says \"you can come now\". A motor says \"it's done\". That saves a walk.", c: "epoll reports readiness, io_uring reports completion: the kernel has copied the data already." } }));
  }

  PLAY({
    id: "os.io",
    name: { e: "Many fishing rods, one person", c: "Blocking, non-blocking, epoll and io_uring" },
    story: { e: "Rods stand on a pier, and nobody knows where the next fish will bite. A fish that nobody takes care of waits on the hook. Choose a way to look after all the rods, and press a rod to make a fish bite.", c: "Rods are <b>sockets</b>, a bite is <b>data that arrives</b>, a person is a <b>thread</b>. Choose an I/O model, and press a socket to send it data." },
    start: { way: "block", n: 4, sched: [[1], [3], [], [0], [], [0, 2]] },
    inputs: [
      { k: "way", n: { e: "How to do it", c: "Model" }, t: "pick", opts: W5.map(k => [k, { e: k === "epoll" ? "Bells on all rods" : NM[k][0], c: NM[k][1] }]) },
      { k: "n", n: { e: "Rods", c: "Sockets" }, t: "num", min: 2, max: 6 },
    ],
    tries: [
      { n: { e: "Bells on the rods", c: "epoll" }, inp: { way: "epoll", n: 4, sched: [[1], [3], [], [0], [], [0, 2]] } },
      { n: { e: "Rod 1 never moves", c: "s1 stays silent" }, inp: { way: "block", n: 4, sched: [[1], [2, 3], [1], [], [3]] } },
      { n: { e: "6 rods, a quiet day", c: "6 sockets, mostly idle" }, inp: { way: "poll", n: 6, sched: [[], [4], [], [], [1], []] } },
    ],
    random: r => ({ way: W5[Math.floor(r() * 5)], n: 2 + Math.floor(r() * 5), sched: Array.from({ length: 6 }, () => [0, 1, 2, 3, 4, 5].filter(() => r() < .2)) }),
    hint: { e: "Press any rod to make a fish bite there. All five ways always get the same fish, and the table compares them.", c: "Press a socket to send it data. All five models always get the same data, and the table compares them." },
    code: ({ way }) => SRC[way],
    run(inp, add) {
      const { way, n } = inp, s = { t: 0, all: Object.fromEntries(W5.map(k => [k, fresh(k, n)])), fresh: [], took: [], looks: [], asked: [], ev: [], cmp: false };
      add({ block: [3, 4], thread: [7, 8], poll: [2, 3], epoll: [2, 3, 4], uring: [3, 4] }[way], s, { block: "You sit down by rod 1, close your eyes and wait until it moves. Then you go on to the next one.", thread: `You bring friends: one for each of the ${n} rods. Each one sleeps until their own rod moves.`, poll: `You walk from rod to rod and look at each one, round after round. One round takes a minute.`, epoll: "You hang a bell on every rod, once. Then you can sleep in the middle, because any of them wakes you.", uring: "Every rod gets a motor. You hand in your wish beforehand: when a fish bites, pull it in and put it into my basket." }[way],
        { block: `One thread, ${n} sockets. ${c("recv()")} puts the thread to sleep until data arrives on this one socket.`, thread: `One thread for each socket. Each of them sleeps in its own ${c("recv()")}.`, poll: `With ${c("setblocking(False)")}, ${c("recv()")} never sleeps. If there's no data, it fails at once with EAGAIN.`, epoll: `Each socket is registered once. From now on, a single call to ${c("select()")} waits for all of them.`, uring: `${c("prep_recv")} writes down what the kernel should do: read from this socket when data comes. One call hands in the whole list.` }[way]);
      for (const B of inp.sched) event(s, inp, add, true, B.filter(i => i < n));
      const w = s.all[way], left = sum(w.fish); s.took = []; s.looks = []; s.cmp = true;
      add(null, s, `Here are all five ways with the same fish. ${{ block: w.waited || left ? `Sitting by one rod let fish wait for ${many(w.waited, "minute")} in all.` : "Sitting by one rod went well this time, but that was luck.", thread: `Friends are quick, but it takes ${n} of them.`, poll: `Walking round cost you ${many(w.empty, "look")} for nothing.`, epoll: "One person with bells, no look for nothing, and no waiting.", uring: "With motors, nobody waits, and you don't even have to walk." }[way]} Now press a rod and watch the numbers.`,
        `The same data for all five models. ${{ block: `${w.waited || left ? "Blocking on one socket leaves others unread, because a sleeping thread waits for just one thing" : "Nothing had to wait this time, but only by luck: the thread still sleeps on one socket"}.`, thread: `Threads answer fast, at the price of ${n} stacks.`, poll: `${many(w.empty, "call")} came back with EAGAIN.`, epoll: "One thread, and only useful wake-ups.", uring: "One thread, and the fewest system calls of the models without waiting." }[way]} Now press a socket and watch the numbers.`,
        { q: { e: "Now think of 10,000 rods, and most of them quiet. Which way still works well?", c: "Now think of 10,000 connections, most of them idle. Which model still works well?" }, opts: [{ e: "A friend for each rod", c: "One thread for each" }, { e: "Bells, and one person", c: "epoll with one thread" }, { e: "Walking round and looking", c: "Non-blocking calls in a loop" }], a: 1, why: { e: "10,000 friends need 10,000 chairs, and walking round is nearly always for nothing. With bells, only the rods with a fish cost you anything.", c: "Threads cost memory even when they sleep, and polling asks 10,000 times for nothing. epoll only costs work for the ready ones: this is how nginx and Node.js do it." } });
      return w.log;
    },
    acts: () => [{ k: "min", n: { e: "1 quiet minute", c: "1 quiet tick" }, ic: "clock" }, { k: "all", n: { e: "All bite", c: "Data for all" }, ic: "plus" }],
    act(s, key, add, inp, o) {
      let E = o && o.skipped ? "The example was played to its end first. " : "";
      const say = (l, st, e, cc, q) => { add(l, st, E + e, E + cc, q); E = ""; };
      event(s, inp, say, key === "min", key === "min" ? [] : key === "all" ? Array.from({ length: inp.n }, (_, i) => i) : [+key.slice(1)].filter(i => i < inp.n));
    },
    tap: k => ({ act: k }),
    draw(s, { inp, code }) {
      const { way, n } = inp, w = s.all[way], X = i => 360 * (i + .5) / n, N = [], E = [], Y = 142;
      for (let i = 0; i < n; i++) {
        const f = w.fish[i], took = s.took.includes(i);
        N.push({ k: "r" + i, x: X(i), y: 30, box: true, bw: 54, v: code ? "s" + (i + 1) : "Rod " + (i + 1), sub: f ? (code ? (f > 1 ? f + " parts" : "data") : f > 1 ? f + " fish" : "fish!") : took ? (code ? "read" : "taken") : code ? "no data" : "quiet", tap: "r" + i, lbl: `${code ? "Socket" : "Rod"} ${i + 1}, ${f ? (code ? "data waits" : fishes(f)) : code ? "no data" : "quiet"}. Press to ${code ? "send data" : "make a fish bite"}`, cls: s.fresh.includes(i) ? "on" : f ? "wait" : took ? "ok" : "" });
        N.push({ k: "h" + i, x: X(i), y: 61, hide: true });
        if (way === "thread") { N.push({ k: "f" + i, x: X(i), y: Y, r: 17, v: code ? "T" + (i + 1) : "zz", cls: took || s.fresh.includes(i) ? "on" : "" }); if (!code) N[N.length - 1].v = took || s.fresh.includes(i) ? "up!" : "zz"; }
      }
      if (way === "thread") for (let i = 0; i < n; i++) E.push({ a: "f" + i, b: "h" + i, cls: s.took.includes(i) ? "on" : "" });
      else {
        const x = way === "block" ? X(w.at) : 180, awake = way === "poll" || s.took.length || (s.fresh.length && (way !== "block" || s.fresh.includes(w.at)));
        N.push({ k: "me", x: Math.max(39, Math.min(321, x)), y: Y, box: true, bw: 74, v: code ? "thread" : "You", sub: way === "poll" ? (code ? "never sleeps" : "always walking") : awake && way !== "block" ? "awake" : way === "block" ? (awake ? "awake" : code ? `asleep in s${w.at + 1}.recv()` : `asleep by rod ${w.at + 1}`) : code ? (way === "epoll" ? "asleep in select()" : "asleep, waiting") : way === "epoll" ? "asleep, bells on" : "reading a book", cls: awake ? "on" : "" });
        if (way === "uring") { N.push({ k: "bk", x: 180, y: 92, box: true, bw: 66, v: code ? "ring" : "Basket", cls: s.took.length ? "seen" : "" }); E.push({ a: "bk", b: "me", dir: true, cls: s.took.length ? "on" : "dim" }); }
        for (let i = 0; i < n; i++) { const L = s.looks.includes(i), T = s.took.includes(i); if (way === "block") { if (i === w.at) E.push({ a: "me", b: "h" + i, k: "e" + i }); } else E.push({ a: way === "uring" ? "h" + i : "me", b: way === "uring" ? "bk" : "h" + i, k: "e" + i, cls: T ? "on" : L ? "" : "dim" }); }
      }
      return [
        { t: "graph", h: 180, mw: 500, alt: code ? "Sockets, and the threads that look after them" : "Fishing rods, and the people who look after them", nodes: N, edges: E },
        { t: "vars", items: code ? [["tick", s.t], ["read", w.got], ["unread now", sum(w.fish), sum(w.fish) ? "on" : ""]] : [["Minute", s.t], ["Caught", w.got], ["Waiting now", sum(w.fish), sum(w.fish) ? "on" : ""]] },
        s.cmp && { t: "table", k: "cmp", cap: code ? "All five with the same data" : "All five ways with the same fish", cols: code ? ["model", "threads", "calls", "EAGAIN", "wait"] : ["Way", "People", "Useless looks", "Waited"], rows: W5.map(k => { const q = s.all[k]; return { k, cls: k === way ? "on" : "", cells: code ? [NM[k][1], q.people, q.calls, q.empty, q.waited] : [NM[k][0], q.people, q.empty, q.waited + " min"] }; }) },
      ];
    },
    goals: [
      { n: { e: "Sit by one rod and sleep while 5 fish or more wait at other rods", c: "Blocking: sleep in one recv() while 5 pieces of data or more wait on other sockets" }, ok: x => x.inp.way === "block" && sum(x.s.all.block.fish) >= 5 && !x.s.all.block.fish[x.s.all.block.at], by: { acts: ["r2", "r2", "r2", "r3", "r3"] } },
      { n: { e: "Keep walking, and do a whole round without one useless look", c: "Non-blocking: a whole round without a single EAGAIN" }, ok: x => x.inp.way === "poll" && x.s.took.length === x.inp.n, by: { inp: { way: "poll", n: 4, sched: [[1], [3], [], [0], [], [0, 2]] }, acts: ["all", "min"] } },
      { n: { e: "Alone with 6 rods: catch 10 fish, no useless look, nobody waits a minute", c: "One thread, 6 sockets: read 10 pieces, no EAGAIN, nothing waits" }, ok: x => { const w = x.s.all[x.inp.way]; return x.inp.n === 6 && w.people === 1 && w.got >= 10 && !w.empty && !w.waited && !sum(w.fish); }, by: { inp: { way: "epoll", n: 6, sched: [[1], [3], [], [0], [], [0, 2]] }, acts: ["all"] } },
    ],
    think: ["Ask of every waiting line: <b>what exactly wakes it up?</b> If it can only be one thing, everything else has to wait for that one.", "Don't ask again and again, let yourself be called. But if there's always something to do, asking is fine too.", "With one person and many bells, <b>every job must be short</b>. Whoever reads a book at one rod doesn't come when the others ring."],
    life: ["Web servers such as nginx look after thousands of quiet connections with a few threads and epoll.", "In a restaurant with a buzzer you sit down and are called. Without one, you go and ask again and again.", "Your phone doesn't ask every app for news all the time. A notification comes when there is something."],
    map: [["A rod", "A socket (a connection)"], ["A fish on the hook", "Data that waits to be read"], ["You, or a friend", "A thread"], ["Sleeping by one rod", "A blocking <code>recv()</code>"], ["A look for nothing", "<code>BlockingIOError</code>, EAGAIN"], ["Bells on all rods", "epoll: <code>select()</code> returns the ready ones"], ["Motors and a basket", "io_uring: the result is already there"]],
    limit: "The minutes are a model. A real polling loop makes thousands of rounds in the time one message needs, so it wastes far more than here. Taking a fish costs no time here, but real work does, and one slow job on an event loop holds up everybody. The table counts the calls that wait or read, for the code shown. Setting things up isn't counted, and nothing is measured. For files, epoll is no help: they always count as ready.",
    pre: R`import types
EVENTS, LOG, C = [], [], {"calls": 0, "empty": 0, "t": 0}
class Done(Exception): pass
class Sock:
    def __init__(self, i, feed): self.i, self.data, self.feed, self.block = i, 0, feed, True
    def setblocking(self, b): self.block = b
    def recv(self, size):
        if not self.block:
            if self.i == 1: self.feed.round()
            C["calls"] += 1
            if not self.data: C["empty"] += 1; raise BlockingIOError
        else:
            C["calls"] += 1
            while not self.data: self.feed.step()
        n, self.data = self.data, 0
        return n
class Feed:
    def __init__(self): self.t, self.k, self.socks = 0, 0, []
    def step(self):
        if self.k == len(EVENTS): raise Done
        minute, bites = EVENTS[self.k]; self.k += 1; self.t += minute
        for s in self.socks:
            if s.i - 1 in bites: s.data += 1
        return minute
    def round(self):
        while not self.step(): pass
def make(n):
    f = Feed(); f.socks = [Sock(i + 1, f) for i in range(n)]; return f.socks
def handle(sock, data): LOG.append([sock.feed.t, sock.i, data])
class Thread:
    def __init__(self, target, args): self.target, self.sock = target, args[0]
    def start(self):
        own = make(len(self.sock.feed.socks))[self.sock.i - 1]
        try: self.target(own)
        except Done: pass
class Sel:
    def __init__(self): self.S = []
    def register(self, sock, what): self.S.append(sock)
    def select(self):
        C["calls"] += 1
        while not any(s.data for s in self.S): self.S[0].feed.step()
        return [(types.SimpleNamespace(fileobj=s), 1) for s in self.S if s.data]
selectors = types.SimpleNamespace(DefaultSelector=Sel, EVENT_READ=1)
class Ring:
    def __init__(self): self.want = []
    def prep_recv(self, sock): self.want.append(sock)
    def submit_and_wait(self):
        C["calls"] += 1
        while not any(s.data for s in self.want): self.want[0].feed.step()
        done = [(s, s.data) for s in sorted(self.want, key=lambda s: s.i) if s.data]
        self.want = [s for s in self.want if not s.data]
        for s, _ in done: s.data = 0
        return done
def play(way, n, events):
    EVENTS[:] = events
    try: serve(Ring(), make(n)) if way == "uring" else serve(make(n))
    except Done: pass
    return [sorted(LOG), C["calls"], C["empty"]]`,
    py: ({ way, n, sched }, acts) => `play("${way}", ${n}, ${JSON.stringify(sched.map(b => [1, b]).concat(acts.map(a => a === "min" ? [1, []] : [0, a === "all" ? [0, 1, 2, 3, 4, 5].slice(0, n) : [+a.slice(1)]])))})`,
    out: R => { const w = R.steps[R.steps.length - 1].s.all[R.inp.way]; return [w.log.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]), w.calls, w.empty]; },
  });
})();
}
// ==== os.boot ====
// Booting: a relay in which each one only has to wake the next. Take one away and find out who complains.
(() => {
  // key: everyday name, name in code
  const N = { firmware: ["Guard", "firmware"], bootloader: ["Driver", "bootloader"], kernel: ["Manager", "kernel"], initramfs: ["Small bag", "initramfs"], systemd: ["Team lead", "systemd"],
    udev: ["Power", "udev"], network: ["Water", "network"], "local-fs": ["Pumps", "local-fs"], sshd: ["Showers", "sshd"], postgres: ["Pool", "postgres"], app: ["Gate", "app"] };
  const UNITS = { udev: [], network: ["udev"], "local-fs": ["udev"], sshd: ["network"], postgres: ["network", "local-fs"], app: ["postgres", "network"] };
  const RELAY = [["power", "firmware"], ["firmware", "bootloader"], ["bootloader", "kernel"], ["kernel", "initramfs"], ["kernel", "systemd"]], PARTS = RELAY.map(r => r[1]), JOBS = Object.keys(UNITS);
  const POS = { firmware: [46, 26], bootloader: [180, 26], kernel: [314, 26], initramfs: [314, 104], systemd: [46, 104], udev: [34, 204], "local-fs": [130, 244], network: [130, 178], sshd: [226, 162], postgres: [226, 238], app: [326, 200] };
  const c = x => `<code>${x}</code>`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], low = k => N[k][0].toLowerCase(), plural = L => L.length > 1 || ["local-fs", "sshd"].includes(L[0]), up1 = x => x[0].toUpperCase() + x.slice(1), jobs = n => n === 1 ? "1 job" : n + " jobs";
  const JOB = { udev: "the power", network: "the water", "local-fs": "the pumps", sshd: "the showers", postgres: "the pool", app: "the gate" }, named = L => and(L.map(k => JOB[k])), units = L => and(L.map(c));
  // when this part is missing: who speaks, what they say, what the screen shows, and why (everyday, code)
  const STOP = {
    firmware: ["", "(nothing at all)", "(black screen, no logo)", "You ring, and nobody comes. There isn't even anybody who could tell you what's wrong.", "Without firmware, no first instruction runs that could write a message. A black screen right after power on points to the hardware or the firmware."],
    bootloader: ["firmware", "I rang the driver, but nobody answers.", "No bootable device found", "The guard is fine: they are the one who tells you. The one they wanted to wake, the driver, isn't there.", `The firmware still works, or there would be no message. It found no bootloader on any disk.`],
    kernel: ["bootloader", "I'm at the manager's house. It's empty.", "error: file '/vmlinuz' not found.", "The driver is up and talking, so everything before them worked. It's the manager who is missing.", `This message comes from the bootloader, so the firmware did its job. The file with the kernel is gone.`],
    initramfs: ["kernel", "I'm at the staff house, but it's locked. Where is my bag?", "Kernel panic - not syncing: VFS: Unable to mount root fs", "The manager shouts, but the manager isn't the problem. The key was in the small bag, and nobody brought it.", `The kernel panics, but the kernel is fine. It has no driver for the disk with the root file system: that was in the ${c("initramfs")}.`],
    systemd: ["kernel", "The house is open, but the team lead isn't here!", "Kernel panic - not syncing: No working init found.", "The manager got into the house, so the bag was there. But they don't start any job themselves: that's what the team lead is for.", `The root file system is mounted, but there's no program to start as process 1. Without it, the kernel can't go on.`],
    swap: ["bootloader", "This badge is wrong. I won't drive this person.", "error: bad shim signature.", "Somebody is there, but it isn't your manager. The driver compares the badge first, so the stranger never gets in.", `The kernel file is there, but its signature doesn't match. With Secure Boot, the bootloader refuses to start it.`],
  };
  const faulty = (inp, k) => inp.bad.includes(k) || (k === "kernel" && inp.bad.includes("swap"));
  const START = { bad: [], secure: "on", hide: false, wrong: [], fixed: "" };

  function boot(inp, add) {
    const { bad, secure } = inp, s = { up: [], now: null, disk: false, says: [], stop: "", jobs: [], failed: [], skip: [], end: false, wave: 0 }, bag = !bad.includes("initramfs");
    const say = (who, e, cc, cls) => { s.says.push({ who: who && N[who][0], e, c: cc, cls: cls || "" }); s.says = s.says.slice(-3); };
    const deps = B => { const out = new Set(B); for (const u of JOBS) if (UNITS[u].some(d => out.has(d))) out.add(u); return out; }; // JOBS is in dependency order
    const known = !inp.hide, brk = PARTS.concat("swap", JOBS).filter(k => bad.includes(k));
    add(null, s, inp.hide ? "Something is wrong this morning, and nobody tells you what. Watch how far it gets and who speaks last. Then press the one you would replace." : brk.length ? brk.join() === "swap" ? "A stranger has moved into the manager's house. Ring the bell and see who notices." : "You took something away. Ring the bell and see how far the morning gets." : "It's early, and everybody but the guard is asleep. Nobody can wake them all, but each one knows how to wake the next.",
      inp.hide ? "One part of this computer is broken, and the picture doesn't show which. Read the last message, then press the part you would replace." : brk.length ? brk.join() === "swap" ? "Somebody has replaced the kernel file. Power on, and see whether anything notices." : `${brk.length > 1 ? "Some parts are" : "One part is"} broken. Power on, and see which message appears last.` : "The computer is off, and memory is empty. The kernel lies on a disk that nobody can read yet, so somebody has to load it, step by step.");
    const E = { firmware: ["You ring the bell. The guard lives at the gate, so nobody has to fetch them. They look round quickly and take out their phone list.", `Power on. The firmware (UEFI) sits in a chip on the board, so it runs without any disk. It tests the hardware and looks for a disk to boot from.`],
      bootloader: ["The guard knows just one number: the driver's. They don't know the staff, and they don't have to.", `The firmware finds the bootloader on the disk and starts it. It knows nothing about Linux: it only knows where to find this small program.`],
      kernel: [`The driver ${secure === "on" ? "checks the badge, then brings the manager" : "brings the manager without asking for a badge"}.${bag ? " They also put the small bag into the car." : ""}`, `The bootloader copies ${bag ? `two files into memory: the kernel and the ${c("initramfs")}` : "the kernel into memory"}. ${secure === "on" ? "It checks the kernel's signature first." : "Nobody checks a signature."}`],
      initramfs: ["The manager takes the key out of the bag and opens the staff house. The bag had to come by car: inside the locked house it would be no use.", `The kernel unpacks the ${c("initramfs")}, a small temporary file system with the drivers for the disk. With them it mounts the real root file system.`],
      systemd: ["The manager wakes the team lead, who was asleep in the house. From now on the team lead starts all the jobs.", `The kernel starts the first program from the root file system: ${c("systemd")}, process 1. It starts everything else.`] };
    const L = { firmware: ["", ""], bootloader: ["firmware", "All quiet. I'm ringing the driver.", "UEFI: tests OK, booting from disk 1"], kernel: ["bootloader", bag ? "The manager is in the car, and so is the bag." : "The manager is in the car.", bag ? "Loading Linux ... Loading initial ramdisk ..." : "Loading Linux ..."], initramfs: ["kernel", "I've got the key. The staff house is open.", "Mounted root file system"], systemd: ["systemd", "Good morning! Let's start.", "systemd: running as process 1"] };
    for (const [runner, k] of RELAY) {
      const miss = bad.includes(k), swap = k === "kernel" && bad.includes("swap"), lines = [8, 9, 10];
      if (miss || (swap && secure === "on")) {
        const t = STOP[miss ? k : "swap"]; s.now = null; s.stop = miss ? k : "swap"; s.end = true;
        say(t[0], t[1], t[2], "bad");
        const who = t[0], ask = known && k !== "firmware" ? miss ? { q: { e: `The ${low(k)} is missing. Who will complain?`, c: `There's no ${k}. Which part writes the last message?` }, ...(() => { const o = [...new Set([who, k, k === "systemd" ? "bootloader" : "systemd"])].sort((a, b) => PARTS.indexOf(a) - PARTS.indexOf(b)); return { opts: o.map(p => ({ e: "The " + low(p), c: p })), a: o.indexOf(who) }; })(), why: { e: "Someone who isn't there can't complain. It's always the one before who notices, and that one is fine.", c: "A part that never started can't write anything. The last message comes from the last part that works." } }
          : { q: { e: "A stranger sits in the manager's house. What will the driver do?", c: "The kernel file was swapped, and Secure Boot is on. What will the bootloader do?" }, opts: [{ e: "Drive them to the pool", c: "Start it as usual" }, { e: "Refuse, because the badge is wrong", c: "Refuse: the signature is wrong" }, { e: "Repair the badge", c: "Repair the file" }], a: 1, why: { e: "Everybody checks the next one before handing over. So a stranger has to be stopped before they are in charge.", c: "Each stage checks the next one before starting it. Afterwards it would be too late: the kernel controls everything." } } : null;
        const w = inp.wrong.length ? inp.wrong[inp.wrong.length - 1] : "";
        const Eh = `The last voice belongs to ${who ? "the " + low(who) : "nobody"}. ${w ? `A new ${low(w)} didn't help: it stops at the same place. ` : ""}${who ? "Whoever still speaks is working. Who did they want to wake, or what did they need?" : "Who should have come first?"} Press that one.`, Ch = `${who ? `The last message comes from the ${who}, so it runs.` : "No message at all."} ${w ? `Replacing ${c(w)} didn't change the message. ` : ""}${who ? "What was it trying to load or to reach?" : "What runs before everything else?"} Press that part.`;
        add(lines.concat(miss ? [11] : [12, 13]), s, known ? t[3] : Eh, known ? t[4] : Ch, ask);
        return `${runner}: ${miss ? "no " + k : "bad signature"}`;
      }
      s.now = k; s.up.push(k); if (k === "initramfs") s.disk = true;
      if (L[k][0]) say(L[k][0], L[k][1], L[k][2]);
      const forged = swap ? [`The driver brings a stranger who says they are the manager. Nobody asked for a badge, so nobody notices.`, `The bootloader starts a kernel that somebody has changed. With Secure Boot off, nothing checks its signature.`] : null;
      const q = k === "initramfs" && !brk.length ? { q: { e: "The staff house is locked, and the key hangs inside. How can the manager get in?", c: "The driver for the disk is a file on that disk. How can the kernel read the disk?" }, opts: [{ e: "They call the team lead", c: `It asks systemd for the driver` }, { e: "They wait until the power is on", c: "It waits for udev" }, { e: "Someone brought them a second key", c: "The bootloader brought the driver along" }], a: 2, why: { e: "The driver packed the bag before they left. Whatever you need to open the door can't lie behind the door.", c: "The initramfs was loaded into memory together with the kernel. The bootloader could still read the disk with the help of the firmware. The kernel needs its own drivers." } } : null;
      add(lines.concat(12), s, forged ? forged[0] : E[k][0], forged ? forged[1] : E[k][1], q);
    }
    // the jobs: everything whose needs are met starts at the same time
    const up = [], done = []; let first = true;
    while (done.length < JOBS.length) {
      const wave = JOBS.filter(u => !done.includes(u) && UNITS[u].every(d => done.includes(d))), ok = wave.filter(u => !bad.includes(u) && UNITS[u].every(d => up.includes(d))), broke = wave.filter(u => bad.includes(u)), skip = wave.filter(u => !ok.includes(u) && !broke.includes(u));
      const q = s.wave === 1 && ok.length === 2 ? { q: { e: "The power is on. What does the team lead start next?", c: "udev is up. Which units does systemd start next?" }, opts: [{ e: "The water only, then the pumps", c: "network, and local-fs after it" }, { e: "Water and pumps, both together", c: "network and local-fs together" }, { e: "The pool", c: "postgres" }], a: 1, why: { e: "Neither of them needs the other, so nobody has to wait. The pool needs both, so it's too early.", c: "Both only need udev. systemd starts everything whose dependencies are met, at the same time." } }
        : broke.length && known && deps([broke[0]]).size > 1 && JOBS.some(u => (!done.includes(u) || wave.includes(u)) && !deps(bad).has(u)) ? { q: { e: `Something goes wrong with ${JOB[broke[0]]}. What happens to the rest of the morning?`, c: `${c(broke[0])} fails. What happens to the rest?` }, opts: [{ e: "Everything stops, as before", c: "The boot stops, like a kernel panic" }, { e: "Nothing: the other jobs don't care", c: "All other units start as usual" }, { e: "Only the jobs that need it are left out", c: "Only units that depend on it are left out" }], a: 2, why: { e: "The relay is over: the team lead is in charge and can go on with everything else.", c: "The system itself runs. You can usually still log in and look at the log of the failed unit." } } : null;
      up.push(...ok); done.push(...wave); s.wave++; s.jobs = up.slice(); s.failed.push(...broke); s.skip.push(...skip); s.now = "jobs"; s.fresh = wave;
      const bits = [ok.length ? `Started ${ok.join(", ")}` : "", broke.length ? `Failed to start ${broke.join(", ")}` : "", skip.length ? `Dependency failed for ${skip.join(", ")}` : ""].filter(Boolean);
      const eb = [ok.length ? `Running: ${ok.map(u => N[u][0]).join(", ")}.` : "", broke.length ? `Trouble with: ${broke.map(low).join(", ")}!` : "", skip.length ? `Left out: ${skip.map(low).join(", ")}.` : ""].filter(Boolean);
      say("systemd", eb.join(" "), bits.join(". "), broke.length || skip.length ? "bad" : "");
      const lines = [19, 20, 21, 22].concat(ok.length ? 23 : [], 24);
      const need = wave.filter(u => ok.includes(u) && UNITS[u].length);
      add((first ? [14, 17, 18] : []).concat(lines), s,
        broke.length || skip.length ? `${broke.length ? `Something is wrong with ${named(broke)}. ${ok.length || skip.length ? "" : deps(broke).size > broke.length ? "Now watch who needed that." : "No other job needs that."}`.trim() + " " : ""}${skip.length ? `${up1(named(skip))} ${plural(skip) ? "have" : "has"} to be left out, because something ${plural(skip) ? "they need" : "it needs"} isn't there. ` : ""}${ok.length ? `But ${named(ok)} ${plural(ok) ? "don't" : "doesn't"} depend on that, so ${plural(ok) ? "they start" : "it starts"} as usual.` : ""}`.trim()
          : wave.length > 1 ? `${up1(named(ok))}: neither needs the other, so both start at the same time.` : need.length ? `Now everything it needs is there: ${named(UNITS[wave[0]])}. So it's time for ${JOB[wave[0]]}.` : "The team lead looks at the plan: which jobs need nothing else first? Only the power.",
        broke.length || skip.length ? `${broke.length ? `${units(broke)} failed. ${ok.length || skip.length ? "" : deps(broke).size > broke.length ? "Now see which units needed that." : "No other unit needs that."}`.trim() + " " : ""}${skip.length ? `${units(skip)} ${skip.length > 1 ? "are" : "is"} left out: a unit ${skip.length > 1 ? "they need" : "it needs"} isn't in ${c("up")}. ` : ""}${ok.length ? `${units(ok)} ${ok.length > 1 ? "start" : "starts"} normally.` : ""}`.trim()
          : wave.length > 1 ? `${units(ok)} have everything they need, so ${c("get_ready()")} returns both. systemd starts them in parallel.` : need.length ? `${units(UNITS[wave[0]])} are up, so ${c(wave[0])} can start.` : `${c("get_ready()")} returns the units that wait for nothing: only ${c("udev")}, which finds the devices.`, q);
      first = false;
    }
    s.now = null; s.end = true; s.fresh = []; const no = JOBS.length - up.length;
    say("systemd", up.includes("app") ? "The gate is open. Come in!" : `We're up, but ${jobs(no)} can't be done.`, up.includes("app") ? "login:" : `login:   (${no} units not running)`, up.includes("app") ? "ok" : "bad");
    const sw = bad.includes("swap"), fx = inp.fixed;
    add([19, 25], s, fx ? `That was it: the ${low(fx)}. ${inp.wrong.length ? `You replaced ${inp.wrong.length === 1 ? "one good part" : inp.wrong.length + " good parts"} on the way.` : "Found with the first press, because you asked who spoke last."} Press Random for another morning.` : no ? inp.hide ? `The relay went well, but ${named(JOBS.filter(u => !up.includes(u)))} ${no > 1 ? "aren't" : "isn't"} running. Look for the earliest one in the plan that didn't start, and press it.` : `The staff is up, but ${jobs(no)} can't be done. ${s.failed.length > 1 ? `${s.failed.length} of them have trouble of their own` : no > 1 ? `Only ${JOB[s.failed[0]]} had trouble, the rest needed that` : "Everything else runs"}. Everybody is there to repair it. Press another box to change the morning.` : sw ? "Everything looks perfect, and that's the danger: a stranger runs the pool. Switch the badge check on and watch again." : "Everybody only had to wake the next one. Now take one of them away: press a box and see who complains.",
      fx ? `Right: ${c(fx)} was broken. ${inp.wrong.length ? `${inp.wrong.length === 1 ? "One good part was" : inp.wrong.length + " good parts were"} replaced for nothing.` : "You read the last message and looked one step further."} Press Random for another one.` : no ? inp.hide ? `The system boots, but ${units(JOBS.filter(u => !up.includes(u)))} ${no > 1 ? "aren't" : "isn't"} up. Follow the arrows back to the first unit that failed, and press it.` : `The system runs, and ${jobs(no).replace("job", "unit")} ${no > 1 ? "don't" : "doesn't"}. You can log in and read the log of ${s.failed.length > 1 ? "the units" : "the unit"} that failed. Press another box to change the boot.` : sw ? "The boot looks normal, but the kernel isn't yours. Nothing after it can find that out reliably. Switch Secure Boot on." : "Login prompt. Each stage only loaded the next one. Now press a box to break it, and read the last message.");
    return up.slice().sort();
  }

  PLAY({
    id: "os.boot",
    name: { e: "Who wakes the swimming pool?", c: "From the power button to the login prompt" },
    story: { e: "An open-air pool, early in the morning. The guard wakes the driver, the driver brings the manager, and so on, until the gate opens. Press a box to take that one away, and see who complains.", c: "Firmware, bootloader, kernel, initramfs, systemd, services: each stage loads the next one. Press a part to break it, and find out <b>which message</b> you get." },
    start: START,
    inputs: [{ k: "secure", n: { e: "Driver checks the badge", c: "Secure Boot" }, t: "pick", opts: [["on", { e: "Yes", c: "On" }], ["off", { e: "No", c: "Off" }]] }],
    tries: [
      { n: { e: "The water fails", c: "network fails" }, inp: { ...START, bad: ["network"] } },
      { n: { e: "A stranger as manager", c: "Swapped kernel" }, inp: { ...START, bad: ["swap"] } },
      { n: { e: "What's wrong here?", c: "Find the fault 1" }, inp: { ...START, bad: ["initramfs"], hide: true } },
      { n: { e: "And here?", c: "Find the fault 2" }, inp: { ...START, bad: ["local-fs"], hide: true } },
    ],
    random(r) { const L = PARTS.concat("network", "local-fs", "postgres"); return { ...START, bad: [L[Math.floor(r() * L.length)]], hide: r() < .8, secure: r() < .8 ? "on" : "off" }; },
    hint: { e: "Press a box to take it away, and again to bring it back. The manager can also be swapped for a stranger. Random hides a fault for you to find.", c: "Press a part to break it, and again to repair it. The kernel can also be swapped. Random hides a fault for you to find." },
    code: R`RELAY = [("power", "firmware"), ("firmware", "bootloader"),
         ("bootloader", "kernel"), ("kernel", "initramfs"),
         ("kernel", "systemd")]


# parts: "ok", "missing" or "swapped"
def boot(parts, units, broken, secure):
    for runner, needs in RELAY:
        state = parts[needs]
        if state == "missing":
            return f"{runner}: no {needs}"
        if secure and state == "swapped":
            return f"{runner}: bad signature"
    return start_services(units, broken)

def start_services(units, broken):
    up, plan = set(), TopologicalSorter(units)
    plan.prepare()
    while plan.is_active():
        wave = plan.get_ready()  # start side by side
        for unit in wave:
            if unit not in broken and units[unit] <= up:
                up.add(unit)
        plan.done(*wave)
    return sorted(up)`,
    run: (inp, add) => boot(inp, add),
    draw(s, { inp, code }) {
      const v = k => N[k][code ? 1 : 0], known = !inp.hide || s.end && !s.stop && !s.failed.length;
      const node = k => {
        const part = PARTS.includes(k), gone = known && (inp.bad.includes(k) || (k === "kernel" && inp.bad.includes("swap"))), sw = k === "kernel" && inp.bad.includes("swap");
        const on = part ? s.now === k : (s.fresh || []).includes(k) && s.jobs.includes(k), ran = part ? s.up.includes(k) : s.jobs.includes(k), no = !part && (s.failed.includes(k) || s.skip.includes(k));
        const sub = !part ? "" : gone ? (sw ? (code ? "swapped" : "a stranger") : code ? "missing" : "not there") : ran ? (code ? "ran" : k === "initramfs" ? "opened" : "awake") : k === "initramfs" && s.up.includes("kernel") && known ? (code ? "in memory" : "in the car") : "";
        const cls = part ? (gone && !(sw && ran) ? "bad" : on ? "on" : ran ? "seen" : "") : no ? (s.failed.includes(k) && known ? "bad" : "dim") : gone && !s.failed.includes(k) ? "bad" : on ? "on" : ran ? "ok" : "";
        const doing = inp.hide && !known ? (code ? "replace it" : "send for a new one") : gone ? (k === "kernel" && !sw ? (code ? "swap it" : "put a stranger there") : code ? "repair it" : "bring it back") : code ? "break it" : "take it away";
        return { k, x: POS[k][0], y: POS[k][1], box: true, bw: part ? 86 : k === "postgres" || k === "local-fs" || k === "sshd" || k === "network" ? 74 : 58, v: v(k), sub, cls, tap: k, lbl: `${v(k)}${sub ? ", " + sub : ""}. Press to ${doing}` };
      };
      const lit = (a, b) => s.up.includes(a) && s.up.includes(b) ? "on" : "", E = [["firmware", "bootloader"], ["bootloader", "kernel"], ["kernel", "initramfs"]].map(([a, b]) => ({ a: a === "kernel" ? "k2" : a, b, dir: true, cls: lit(a, b) }));
      E.push({ a: "initramfs", b: "disk", dir: true, cls: s.disk ? "on" : "" }, { a: "disk", b: "systemd", dir: true, cls: lit("initramfs", "systemd") }, { a: "s2", b: "udev", dir: true, cls: s.jobs.includes("udev") ? "on" : "" });
      for (const u of JOBS) for (const d of UNITS[u]) E.push({ a: d, b: u, dir: true, cls: s.jobs.includes(u) ? "on" : "" });
      return [
        { t: "graph", h: 266, mw: 500, alt: code ? "Boot stages in order, then services with their dependencies" : "Who wakes whom, then the jobs and what they need", nodes: PARTS.concat(JOBS).map(node).concat({ k: "disk", x: 180, y: 104, box: true, bw: 88, v: code ? "root disk" : "Staff house", sub: s.disk ? (code ? "mounted" : "open") : code ? "not mounted" : "locked", cls: s.disk ? "seen" : "dim" }, { k: "k2", x: 314, y: 61, hide: true }, { k: "s2", x: 44, y: 139, hide: true }), edges: E },
        code ? { t: "lines", cap: "On the screen", items: s.says.map((x, i) => ({ k: "m" + x.c.length + i, v: x.c, cls: x.cls })), empty: "the computer is off" } : { t: "chat", cap: "What you hear", items: s.says.slice(-2).map(x => ({ k: "m" + x.e, who: x.who || "", v: x.e, cls: x.cls })), empty: "nothing yet, it's still dark" },
      ];
    },
    tap(k, s, inp) {
      if (inp.hide) {
        if (inp.fixed) return { inp: { ...START, bad: [k], secure: inp.secure } };
        if (faulty(inp, k)) return { inp: { ...inp, bad: [], fixed: k } };
        return { inp: { ...inp, wrong: inp.wrong.filter(x => x !== k).concat(k) } };
      }
      const B = inp.bad.filter(x => x !== k);
      if (k === "kernel") inp.bad = inp.bad.includes("swap") ? B.filter(x => x !== "swap") : inp.bad.includes(k) ? B.concat("swap") : B.concat(k);
      else inp.bad = inp.bad.includes(k) ? B : B.concat(k);
      return { inp };
    },
    goals: [
      { n: { e: "Break one single job so that exactly 3 jobs can't be done", c: "Break one single unit so that exactly 3 units aren't running" }, ok: x => x.end && !x.inp.hide && x.inp.bad.length === 1 && JOBS.includes(x.inp.bad[0]) && x.result.length === 3, by: { inp: { ...START, bad: ["local-fs"] } } },
      { n: { e: "Let a stranger run the pool without anybody noticing", c: "Boot a swapped kernel all the way to the login prompt" }, ok: x => x.end && !x.inp.hide && x.inp.bad.length === 1 && x.inp.bad[0] === "swap" && x.result.length === 6, by: { inp: { ...START, bad: ["swap"], secure: "off" } } },
      { n: { e: "Press \"What's wrong here?\" or Random, and find the fault with your first press", c: "Choose \"Find the fault\" or Random, and find it with your first press" }, ok: x => x.end && !!x.inp.fixed && !x.inp.wrong.length, by: { inp: { ...START, hide: true, fixed: "initramfs" } } },
    ],
    think: ["In a chain, ask: <b>who spoke last?</b> That one works. Look at what they wanted to do next.", "Whatever opens the door <b>can't lie behind the door</b>. If two things need each other, something small has to come from outside.", "Things that don't need each other can start together. Only real needs should make anybody wait."],
    life: ["A phone shows the maker's logo first and your lock screen last: it goes through a relay like this one.", "A server that stops with \"Unable to mount root fs\" after an update often has no fitting <code>initramfs</code> for its new kernel.", "Starting a car is a chain too: battery, starter, engine. If the starter only clicks, the click tells you that some power is there."],
    map: [["The guard at the gate", "Firmware (UEFI, formerly BIOS)"], ["The driver", "The bootloader, such as GRUB"], ["The manager", "The kernel"], ["The small bag with the key", "The <code>initramfs</code>"], ["The locked staff house", "The root file system on the disk"], ["The team lead", "<code>systemd</code>, process 1"], ["The jobs and what they need", "Units and their dependencies"], ["Checking the badge", "Secure Boot: checking the signature"]],
    limit: "Real screens show many more lines, and the exact words differ between systems. In real Secure Boot every stage checks the next one, not only the bootloader. The plan is short, too: a real system has hundreds of units, and it decides for each need whether it is strict or only a wish.",
    pre: "from graphlib import TopologicalSorter",
    py: ({ bad, secure }) => `boot({${PARTS.map(k => `"${k}": "${bad.includes(k) ? "missing" : k === "kernel" && bad.includes("swap") ? "swapped" : "ok"}"`).join(", ")}}, {${JOBS.map(u => `"${u}": {${UNITS[u].map(d => `"${d}"`).join(", ")}}`.replace("{}", "set()")).join(", ")}}, ${JSON.stringify(bad)}, ${secure === "on" ? "True" : "False"})`,
  });
})();
