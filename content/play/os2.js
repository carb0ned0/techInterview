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
        return add([7], s, `The pile falls off the desk, and <b>all ${ROOM} jobs are lost</b>, not only the new one.${g.length ? ` ${Boxes(g)} ${g.length > 1 ? "are" : "is"} cleared away too${s.heap.length ? `, but ${boxes(s.kept)} ${s.kept.length > 1 ? "stay" : "stays"}, thanks to the wall list` : ", because the notes are gone"}.` : s.heap.length ? ` ${Boxes(s.kept)} ${s.kept.length > 1 ? "stay" : "stays"}, thanks to the wall list.` : " The storeroom was empty, so space was never short there."}`, `<b>Stack overflow</b>: Python raises ${c("RecursionError")}, which ends every ${c("task")} at once. ${s.heap.length ? `Only what ${c("kept")} refers to is left.` : g.length ? g.length > 1 ? `Objects ${and(g)} lose their last reference and are freed.` : `Object ${g[0]} loses its last reference and is freed.` : "The heap was empty, so memory was never short."}`, q);
      }
      s.frames.push(null);
      const told = !ask(s, "call" + !n, 1);
      return add(n ? [6, 7, 4] : [4], s, told ? n ? `A new job ${n + 1} goes on top, so job ${n} has to wait${n > 1 ? `. Now ${n} jobs are waiting` : ""}.` : "The desk was empty. A new job 1 gets a new note, which knows nothing about the old one." : n ? `Something else has to be done first. Job ${n + 1} gets its own note on top, and job ${n} waits exactly where it stopped.` : "Job 1 gets a sticky note on the desk. Whatever this job must remember goes on it.", told ? n ? `One more frame on top. ${c(`task(${n})`)} waits in line 7${n > 1 ? `, so ${n} calls are waiting now` : ""}.` : `A fresh frame: ${c("box")} is ${c("None")} again. Nothing is left of the earlier call's variables.` : n ? `${c(`task(${n + 1})`)} gets its own frame on top, with its own ${c("depth")} and ${c("box")}. ${c(`task(${n})`)} is stopped in the middle of line 7.` : `The call puts a <b>frame</b> on the stack. It holds the local variables ${c("depth")} and ${c("box")}.`);
    }
    if (key === "clear") {
      s.prog.push("clear"); if (!s.kept.length) return add(n ? [12, 13] : null, s, "The list was empty already, so nothing changes.", `${c("kept")} was already empty.`);
      const was = s.kept; s.kept = []; const g = sweep(s), left = was.filter(x => !g.includes(x));
      return add(n ? [12, 13] : null, s, g.length ? `The list is wiped. Nobody mentions ${boxes(g)} now, so ${g.length > 1 ? "they are" : "it is"} cleared away${left.length ? `, but ${boxes(left)} ${left.length > 1 ? "are still on notes" : "is still on a note"}` : ""}.` : `The list is wiped, but ${boxes(was)} ${was.length > 1 ? "are also on notes" : "is also on a note"}. So nothing leaves the storeroom yet.`, g.length ? `${c("kept.clear()")} drops the references. ${g.length > 1 ? `Objects ${and(g)} have` : `Object ${g[0]} has`} none left, so Python frees the memory.` : `${c("kept")} is empty again, but a frame still refers to ${was.length > 1 ? "objects" : "object"} ${and(was)}. So nothing is freed.`);
    }
    if (key === "make") {
      s.prog.push("make"); const old = box, id = s.next++, told = !ask(s, "make", 1); s.frames[n - 1] = id; const slot = place(s, n - 1), g = sweep(s); s.heap.push({ id, at: slot, by: n });
      return add([8, 9], s, `${told ? `Box ${id} goes into the storeroom, and its number goes on note ${n}.` : `${job} makes something that may still be needed later. It goes into the storeroom as box ${id}, and the note only says <b>where to find it</b>.`}${old ? g.length ? ` It replaces box ${old}, which nobody mentions now, so that one is cleared away.` : ` Box ${old} stays, because ${who(s, old)} ${who(s, old).includes(" and ") ? "mention" : "mentions"} it.` : ""}`,
        `${told ? `Object ${id} is made on the heap, and ${c(`task(${n})`)} gets a reference to it in its ${c("box")}.` : `${c("Box()")} makes an object on the <b>heap</b>. The frame holds only a reference to it, in ${c("box")}.`}${old ? g.length ? ` Object ${old} has lost its last reference, so it's freed.` : ` Object ${old} lives on, because ${who(s, old, 1)} still ${who(s, old).includes(" and ") ? "refer" : "refers"} to it.` : ""}`);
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
    else if (up && old && old !== box && s.kept.includes(old)) q = ask(s, "both", { q: { e: `Job ${n} hands box ${box} down to job ${n - 1}. Until now, box ${old} was on that note, and it's on the wall list too. What happens to box ${old}?`, c: `task(${n}) returns object ${box}, and the caller stores it in box. Object ${old} was there before, and kept refers to it too. What happens to it?` }, opts: [{ e: "Its number is replaced, and it's cleared away", c: "It loses its last reference and is freed" }, { e: "It goes with the note of job " + n, c: `It goes with the frame of task(${n})` }, { e: "It stays, because of the wall list", c: "It stays, because of kept" }], a: 2, why: { e: "The note doesn't mention it any more, but the list does. One mention is enough.", c: "One reference is enough to keep an object alive, and kept still has one." } });
    const last = !s.frames.length, rest = s.heap.length, stay = who(s, box).includes(" and ") ? "mention" : "mentions";
    const back = n > 1 ? [7] : [];
    return add(up ? [14, 15, ...back] : [16, 17, ...back], s,
      up ? n > 1 ? `${job} is finished, but <b>box ${box} lives on</b>: its number is now on note ${n - 1}. ${old && g.includes(old) ? `Box ${old} was only on that note, so it's cleared away.` : old && old !== box ? `Box ${old} is no longer on that note, but it stays, because ${who(s, old)} ${who(s, old).includes(" and ") ? "mention" : "mentions"} it.` : "The box itself never moved."}` : `${job} hands over box ${box}, but nobody is waiting for it. ${g.length ? "So it's cleared away." : "It stays only because of the wall list."}`
        : `${job}'s note is thrown away, and ${last ? "the desk is empty" : `job ${n - 1} goes on where it stopped`}. ${box ? g.length ? `Nobody mentions box ${box} any more, so it's cleared away too.` : `Box ${box} stays, because ${who(s, box)} ${stay} it${last && rest > 1 ? `: now there are ${rest} boxes` : ""}.` : `There was no box on the note${last && rest ? `, but ${rest === 1 ? "one box is" : rest + " boxes are"} still in the storeroom` : ""}.`}`,
      up ? n > 1 ? `The frame is gone, but the caller's ${c("box")} now refers to object ${box}, so it lives on.${old && g.includes(old) ? ` Object ${old} has no reference left and is freed.` : old && old !== box ? ` Object ${old} lives on too, because of ${who(s, old, 1)}.` : ""}` : `The value goes to the main program, which doesn't store it. ${g.length ? `So object ${box} is freed.` : `It lives on only because of ${c("kept")}.`}`
        : `The frame is popped: that's just moving the top of the stack back. ${box ? g.length ? `It held the last reference, so object ${box} is freed.` : `Object ${box} stays: ${who(s, box, 1)} still ${who(s, box).includes(" and ") ? "refer" : "refers"} to it.` : "It referred to no object."}`, q);
  }
  const outOf = s => ({ frames: s.frames.map((b, i) => [i + 1, b]), heap: s.heap.map(b => b.id).sort((x, y) => x - y), kept: s.kept });
  const st = L => ({ first: L.split(" ").filter(Boolean) });
  const keeps = s => s.prog.filter(k => k === "keep").length;   // challenge 3 needs a box that you put on the list yourself: what the example did before doesn't count
  PLAY({
    id: "os.stackheap",
    name: { e: "Notes on the desk, boxes in the storeroom", c: "Stack frames and heap objects" },
    aim: { e: "See what goes away when a job is finished, and what stays for longer.", c: "See what is gone after a return, and what keeps an object on the heap." },
    link: { e: "The desk is the stack, and a note is the frame of one function call. The storeroom is the heap. Each arrow is a reference, and it keeps a box from being cleared away.", c: "A call's local variables live in its frame on the stack and go with the return. An object on the heap lives as long as a reference leads to it. A global list can keep it for ever." },
    story: { e: "Each job gets a sticky note on the desk, the newest on top. Things go into boxes in the storeroom, and the note only says which.", c: `Each call of ${c("task()")} puts a <b>frame</b> on the stack. Each ${c("Box()")} is an object on the <b>heap</b>, and frames only refer to it.` },
    task: { e: "Find out which boxes stay in the storeroom when a job is finished.", c: "Find out which objects stay on the heap when a call returns." },
    press: { e: "Press the top note to finish that job. Press a box to see why it's still there. The buttons do the rest.", c: "Press the top frame to return from it. Press an object to see what refers to it. The buttons do the rest." },
    watch: { e: "The arrows to each box. What happens to a box when its last arrow is gone?", c: "The arrows to each object. What happens to an object when its last reference is gone?" },
    got: { e: "A note goes as soon as its job is finished. A box stays as long as a note or the list still mentions it. That's how a box can outlive its job, and also how a storeroom fills up with things nobody needs.", c: "A frame goes as soon as its call returns. An object on the heap stays as long as the program can still reach it. That's how a result can outlive its call, and also how memory fills up with objects nobody needs: a leak." },
    quiz: { q: { e: "An office writes every box on the wall list and never wipes it. The storeroom gets fuller every day. What stops that?", c: "A Python server appends every request to a global list. Its memory use grows all day. What stops that?" },
      opts: [{ e: "Clear away forgotten boxes more often", c: "Call gc.collect() every few minutes" }, { e: "Finish every job faster", c: "Return from each call sooner" }, { e: "Cross old boxes off the list", c: "Remove old requests from the list" }], a: 2,
      why: { e: "A box on the list isn't forgotten, so clearing up never touches it, however often you do it. Only a box that nobody mentions any more can go.", c: "The garbage collector only frees what nothing can reach any more. The list still refers to every request, so all of them stay. Take old ones out, or keep only the newest." } },
    start: st("call make call make return call make give keep return"),
    turn: { inp: st("call make keep call make give return"), e: "Now job 1 puts its box on the wall list at once. Which box is still there at the end?", c: "Now task(1) appends its object to kept at once. Which object is still there at the end?" },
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
      add(null, s, first.length ? `The desk has room for ${ROOM} notes, and there is a list on the wall. The storeroom is still empty.` : `The desk has room for ${ROOM} notes, and there is a list on the wall. It's your desk: press "New job".`, `No call is running, and the stack in this picture has room for ${ROOM} frames. ${c("kept")} is a global list, outside every frame.`);
      first.forEach(k => press(s, k, add));
      return outOf(s);
    },
    act(s, key, add, inp, o) { let E = o && o.skipped ? "The example was played to its end first. " : ""; press(s, key, (l, x, e, code, q) => { add(l, x, E + e, E + code, q); E = ""; }); },
    acts(s) { const e = !s.frames.length; return [{ k: "call", n: { e: "New job", c: "task()" }, ic: "plus" }, { k: "make", n: { e: "Make a box", c: "box = Box()" }, ic: "box", off: e }, { k: "return", n: { e: "Finish", c: "return" }, ic: "check", off: e, more: true }, { k: "give", n: { e: "Finish + give", c: "return box" }, ic: "reply", off: e, more: true }, { k: "keep", n: { e: "Put on list", c: "kept.append" }, ic: "pin", off: e }, { k: "clear", n: { e: "Wipe the list", c: "kept.clear" }, ic: "trash", more: true }]; },
    draw(s, { code }) {
      const n = s.frames.length, Y = r => 212 - r * 38, N = [], E = [], X = code ? [196, 262] : [178, 256], put = b => ({ k: "b" + b.id, x: X[b.at % 2], y: b.at < 10 ? Y(b.at >> 1) : 256, ...(code ? { box: true, bw: 48 } : { pic: "box", pw: 34, lab: "right" }), v: code ? "#" + b.id : "Box " + b.id, tap: "box" + b.id });
      N.push({ k: "wall", x: 66, y: 256, box: true, bw: 124, v: code ? "kept (global)" : "List on the wall", tap: "wall", lbl: code ? "kept, a global list" : "The list on the wall", cls: s.last === "keep" ? "on" : s.last === "clear" ? "seen" : "" });
      for (let i = 0; i < ROOM; i++) { const on = i < n, b = s.frames[i], fell = !on && i < s.fell; N.push({ k: "f" + i, x: 66, y: Y(i), box: true, bw: 124, tap: "note" + (i + 1), lbl: on ? `${code ? `Frame of task(${i + 1})` : `Note of job ${i + 1}`}${b ? `, box ${b}` : ""}${i === n - 1 ? ". Press to finish it" : ""}` : code ? "Room for a frame" : "Room for a note", v: on ? code ? `task(${i + 1}): ${b ? "box •" : "None"}` : `Job ${i + 1}: ${b ? "box " + b : "no box"}` : fell ? (code ? "lost" : "fell down") : "", cls: fell ? "bad" : !on ? "dim" : i === n - 1 ? "on" : "wait" }); if (on && b) E.push({ a: "f" + i, b: "b" + b, dir: true, cls: i === n - 1 || s.look === b ? "on" : "" }); }
      for (const b of s.heap) N.push({ ...put(b), lbl: `${code ? "Object" : "Box"} ${b.id}. Press to see why it's still there`, cls: s.look === b.id ? "ok" : "seen" });
      for (const b of s.gone) if (!s.heap.some(x => x.at === b.at)) N.push({ ...put(b), lbl: `${code ? "Object" : "Box"} ${b.id}, ${code ? "freed" : "cleared away"}`, cls: "bad" });
      // the arrows of the list bend round the notes, so that none of them is hidden
      for (const id of s.kept) E.push({ a: "wall", b: "b" + id, k: "w" + id, dir: true, bend: s.heap.find(b => b.id === id).at < 10 ? 28 : 0, cls: s.last === "keep" && id === s.kept[s.kept.length - 1] || s.look === id ? "on" : "" });
      return [
        { t: "graph", w: 320, h: 278, mw: 420, can: code ? "Press the top frame to return" : "Press the top note to finish that job", alt: code ? "The stack on the left, the heap on the right" : "The desk on the left, the storeroom on the right", nodes: [{ k: "t1", x: 66, y: 20, r: 1, v: code ? "STACK" : "DESK" }, { k: "t2", x: code ? 229 : 226, y: 20, r: 1, v: code ? "HEAP" : "STOREROOM" }, ...N], edges: E },
        { t: "vars", more: true, items: [[code ? "frames" : "notes on the desk", `${n} of ${ROOM}`, s.last === "over" ? "bad" : ""], [code ? "objects on the heap" : "boxes", s.heap.length]] },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Let job 4 make a box and hand it down until it's on the note of job 1, the only job left", c: "Create an object in task(4) and return it down to task(1), the only frame left" },
        hint: { e: "\"Finish + give\" hands a box one note down. How many notes lie on top of note 1?", c: "\"return box\" hands an object one frame down. How many frames are above task(1)?" }, how: { e: "Four notes lie on the desk, and job 4 makes a box. Each job that is finished passes the number on to the note below. After three times, it's on note 1.", c: "Four calls are open, and <code>task(4)</code> makes an object. Each <code>return box</code> passes the reference to the caller. After three returns, <code>task(1)</code> has it." },
        ok: x => x.s.frames.length === 1 && x.s.heap.some(b => b.id === x.s.frames[0] && b.by === 4), by: { inp: st(""), acts: ["call", "call", "call", "call", "make", "give", "give", "give"] } },
      { n: { e: "Make the pile fall although the storeroom is completely empty", c: "Overflow the stack while there is no object on the heap" },
        hint: { e: "Where is space short: on the desk or in the storeroom? How many notes does the desk hold?", c: "Which memory is short: stack or heap? How many frames does this stack hold?" }, how: { e: "It starts six jobs, one on top of the other, and none of them makes a box. The desk holds only 5 notes, so the pile falls. All the room in the storeroom doesn't help.", c: "Six calls are open at once, and none makes an object. This stack holds 5 frames, so the sixth call overflows it. An empty heap doesn't help." },
        ok: x => x.s.last === "over" && !x.s.heap.length && !x.s.gone.length && x.acts.length > 0, by: { inp: st(""), acts: ["call", "call", "call", "call", "call", "call"] } },
      { n: { e: "No job on the desk, no pile that fell, and still 3 boxes in the storeroom", c: "Leave 3 objects on the heap with an empty stack and no overflow" },
        hint: { e: "Notes go in the bin when a job is finished. What else can mention a box, and is never thrown away?", c: "Frames go with the return. What else can refer to an object, outside every frame?" }, how: { e: "One job makes three boxes and puts each of them on the wall list. Then the job is finished and its note is gone. But the list still mentions all three boxes, so they stay.", c: "One call makes three objects and appends each to <code>kept</code>. Then it returns. The frame is gone, but the global list still refers to all three." },
        ok: x => !x.s.frames.length && !x.s.over && x.s.heap.length >= 3 && (!x.acts.length || keeps(x.s) > keeps(x.steps.filter(t => !t.g).pop().s)), by: { inp: st(""), acts: ["call", "make", "keep", "make", "keep", "make", "keep", "return"] } },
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
  const c = x => `<code>${x}</code>`, FILES = [["trip", 2], ["song", 3], ["cake", 1], ["map", 2]], MORE = { trip: ["holiday", "summer", "beach"], song: ["music", "tune", "dance"], cake: ["recipe", "dessert", "baking"], map: ["route", "way", "city"] }, ROWS = 4, BLOCKS = 8, PIC = { trip: "suitcase", song: "music", cake: "cake", map: "map" };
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
      return w === own ? no(`"${k}" is chosen. It leads to card ${n}, and the card to ${lockers(I[1])}, where the things for "${w}" are.`, `${c(`"${k}"`)} → inode ${n} → ${I[1].length > 1 ? "blocks" : "block"} ${and(I[1])}. The inode has no name in it, only the count and the blocks.`)
        : no(`"${k}" used to lead to the things for "${own}". But card ${n} was thrown away and used again, so <b>it now opens somebody else's "${w}"</b>.`, `${c(`"${k}"`)} still holds inode number ${n}. The number was reused, so the name now opens the blocks of ${c(`"${w}"`)}.`);
    }
    if (/^[ib]\d/.test(key)) {
      const n = +key.slice(1);
      if (key[0] === "b") { const u = usedBy(s, n); if (!u) return no(`Locker ${n} is free. ${s.old[n] ? `The things for "${s.old[n]}" may still lie in it until somebody needs the locker.` : "Nobody has used it yet."}`, `No inode lists block ${n}, so it's free. ${s.old[n] ? `Deleting didn't erase it: the bytes of ${c(`"${s.old[n]}"`)} stay until the block is used again.` : "It has never been written."}`); return no(`Locker ${n} is taken, because card ${u} lists it. The locker itself doesn't say which name leads to it.`, `Block ${n} belongs to inode ${u}. A block holds only data: no name, no owner.`); }
      const I = s.inodes[n]; if (!I) return no(`There is no card ${n} now.`, `There is no inode ${n} now.`);
      const L = names(s, n); return no(`Card ${n} says: ${nameN(I[0])}, ${lockers(I[1])}. ${L.length === I[0] ? "The list agrees." : `But the list has ${L.length ? "only " + nameN(L.length) : "no name"} for it.`.replace(/only (\d)/, (m, d) => +d > I[0] ? d : m)}`, `Inode ${n}: links = ${I[0]}, blocks = [${I[1].join(", ")}]. ${L.length === I[0] ? "The count matches the directory." : `But the directory has ${L.length} ${L.length === 1 ? "entry" : "entries"} for it.`}`);
    }
    if (key === "cut") { s.cut = !s.cut; return no(s.cut ? "The fire alarm is set. It will ring in the middle of the next change, after the first of its two steps." : "The alarm is off again. Changes run to their end.", s.cut ? `The power will fail inside the next ${c("save()")}, between its two writes.` : "No power cut. The next change runs to its end."); }
    // what is to be changed
    let w1, w2, op, what, e1, c1, e2, c2, q = null, file = null, I = null, n = null;
    const q2s = L => and(L.map(x => `"${x}"`)), told = s.asked.includes("plan");
    const P = told ? { e: "The plan is noted first.", c: "The plan is logged first." } : { e: "Both steps go into the notebook first.", c: `First ${c("journal")} gets the plan of both writes.` };
    const D = told ? { e: "The plan is crossed out.", c: `${c("journal")} is empty again.` } : { e: "Both steps are done, so the plan is crossed out.", c: `Both writes are done, so ${c("journal")} is emptied.` };
    if (key === "create") {
      file = FILES.find(f => !s.born.includes(f[0])) || FILES.find(f => !(f[0] in s.names) && !Object.values(s.made).includes(f[0])) || FILES.find(f => !(f[0] in s.names));
      const free = Array.from({ length: BLOCKS }, (_, i) => i + 1).filter(b => !usedBy(s, b));
      if (Object.keys(s.names).length >= ROWS || !file) return no("The list in this picture has room for 4 names. Delete one first.", `The picture stops at 4 names. Unlink one first.`);
      if (free.length < file[1]) return no(`"${file[0]}" needs ${file[1]} ${file[1] > 1 ? "lockers" : "locker"}, but ${free.length ? `only ${free.length} ${free.length === 1 ? "is" : "are"}` : "none is"} free. ${wrong(s).some(x => x[0] === "i" && !names(s, +x.slice(1)).length) ? "Some are taken by a card that no name leads to." : "Delete something first."}`, `${c(`"${file[0]}"`)} needs ${file[1]} ${file[1] > 1 ? "blocks" : "block"}, and ${free.length || "none"} ${free.length > 1 ? "are" : "is"} free. ${wrong(s).some(x => x[0] === "i" && !names(s, +x.slice(1)).length) ? "Some are held by an inode without a name." : "Unlink something first."}`);
      n = 1; while (s.inodes[n]) n++; const B = free.slice(0, file[1]), k = file[0], reuse = Object.keys(s.names).find(x => s.names[x] === n);
      op = "create"; what = k; s.born.push(k); w1 = ["inodes", n, [1, B]]; w2 = ["names", k, n]; s.pick = k;
      e1 = J ? `${P.e} Then the things for "${k}" go into ${lockers(B)}, and a new card, number ${n}, says so.` : `The things for "${k}" go into ${lockers(B)}, and a new card, number ${n}, says so. ${reuse ? `But look: "${reuse}" still says card ${n}!` : "No name leads to it yet."}`;
      c1 = J ? `${P.c} Then inode ${n} is written: links = 1 and the block numbers.` : `Inode ${n} is written: links = 1 and the block numbers. ${reuse ? `The old name ${c(`"${reuse}"`)} still points to number ${n}!` : "No directory entry points to it yet."}`;
      e2 = `Now the name goes on the list: "${k}" leads to card ${n}. ${J ? D.e : reuse ? `<b>But "${reuse}" leads there too</b>, to somebody else's things.` : "The card only says how many names lead to it, not which."}`; c2 = `The directory gets the entry ${c(`"${k}" → ${n}`)}. ${J ? D.c : reuse ? `But ${c(`"${reuse}"`)} holds number ${n} too, and now opens the blocks of another file.` : "A directory is just that: names and inode numbers."}`;
    } else {
      if (!nm || !(nm in s.names)) return no(Object.keys(s.names).length ? "Press a name in the picture first, to choose it." : "The list is empty. Store something first.", Object.keys(s.names).length ? "Press a name first, to choose it." : "The directory is empty. Create a file first.");
      n = s.names[nm]; I = s.inodes[n]; s.last = ["n" + nm];
      if (!I) return no(`"${nm}" says card ${n}, but there is no such card. ${key === "link" ? "There is nothing to give a second name to." : "The caretaker is stuck, and the list needs a repair."}`, `${c(`inodes[${n}]`)} doesn't exist: this name is dangling, and the call fails with a ${c("KeyError")}.`, LN[key === "link" ? "link" : "unlink"].slice(0, 2));
      if (key === "link") {
        if (Object.keys(s.names).length >= ROWS) return no("The list in this picture has room for 4 names. Delete one first.", "The picture stops at 4 names. Unlink one first.");
        const f = s.made[n], k = [...MORE[f], f].find(x => !(x in s.names)); op = "link"; what = k; w1 = ["names", k, n]; w2 = ["inodes", n, [I[0] + 1, I[1]]];
        e1 = J ? `${P.e} Then "${k}" goes on the list, with the same card number: ${n}.` : `"${k}" goes on the list, with the same card number: ${n}. Nothing is copied, so no locker is needed.`;
        c1 = J ? `${P.c} Then ${c(`"${k}"`)} gets the same inode number, ${n}: a <b>hard link</b>, without a copy of the data.` : `A <b>hard link</b>: ${c(`"${k}"`)} gets the same inode number, ${n}, and no data is copied. The new name is as real as the old one.`;
        e2 = `Card ${n} now says ${nameN(I[0] + 1)}. ${J ? D.e : "That number decides later when its lockers are free again."}`; c2 = `The link count of inode ${n} goes up to ${I[0] + 1}. ${J ? D.c : "That number decides later whether the blocks may be freed."}`;
        q = ask(s, "link", { q: { e: `"${nm}" gets a second name, "${k}". How many more lockers does that take?`, c: `link("${nm}", "${k}") adds a second name. How many more blocks are needed?` }, opts: [{ e: `${I[1].length}, for a copy of the things`, c: `${I[1].length}, the data is copied` }, { e: "1, for the new name", c: "1, for the new inode" }, { e: "None at all", c: "None" }], a: 2, why: { e: "Both names lead to the same card, and so to the same lockers.", c: "Both names hold the same inode number. There is still one inode and one copy of the data." } });
      } else {
        op = "unlink"; what = nm; const rest = I[0] - 1; w1 = ["names", nm, null]; w2 = ["inodes", n, rest > 0 ? [rest, I[1]] : null]; const others = names(s, n).filter(x => x !== nm);
        e1 = J ? `${P.e} Then "${nm}" is crossed off the list, but the card and the lockers haven't been touched yet.` : `"${nm}" is crossed off the list. The card and the lockers haven't been touched yet.`;
        c1 = J ? `${P.c} Then the entry ${c(`"${nm}"`)} leaves the directory, while inode ${n} and its blocks are still there.` : `The entry ${c(`"${nm}"`)} leaves the directory. Inode ${n} and its blocks are still there.`;
        const many = others.length > 1, free = `${lockers(I[1])} ${I[1].length > 1 ? "are" : "is"} free`;
        e2 = rest > 0 ? `Card ${n} now says ${nameN(rest)}, so its lockers stay full. ${J ? D.e : others.length ? `${q2s(others)} still ${many ? "lead" : "leads"} there.` : "<b>But no name leads there: that space is lost.</b>"}`
          : others.length ? `Card ${n} had counted only one name, so it's thrown away, and ${free}. <b>But ${q2s(others)} still ${many ? "say" : "says"} card ${n}!</b>` : `No name is left for card ${n}, so it's thrown away, and ${free}.${J ? " " + D.e : ""}`;
        c2 = rest > 0 ? `The link count drops to ${rest}, not to 0, so the data stays. ${J ? D.c : others.length ? `${c(q2s(others))} still ${many ? "point" : "points"} to it.` : "But no name is left for it: that space is lost."}`
          : `The count reaches 0, so inode ${n} and its blocks are freed.${J ? " " + D.c : others.length ? ` But ${c(q2s(others))} still ${many ? "hold" : "holds"} number ${n}: ${many ? "dangling names" : "a dangling name"}.` : ""}`;
        q = rest > 0 && others.length ? ask(s, "del", { q: { e: `You delete "${nm}". Card ${n} says it has ${nameN(I[0])}. What happens to the things in the lockers?`, c: `unlink("${nm}") is called, and inode ${n} has links = ${I[0]}. What happens to the data?` }, opts: [{ e: "They are thrown away", c: "The blocks are freed" }, { e: `They stay, and "${others[0]}" still finds them`, c: `It stays, reachable as "${others[0]}"` }, { e: `They stay, but "${others[0]}" is now empty`, c: `It stays, but "${others[0]}" is broken` }], a: 1, why: { e: "Deleting crosses off a name. The lockers become free only when the last name is gone.", c: "unlink removes a name and lowers the count. Data is freed only at links = 0." } })
          : rest === 0 && !others.length ? ask(s, "last", { q: { e: `You delete "${nm}". Card ${n} says it has 1 name. What happens to its lockers?`, c: `unlink("${nm}") is called, and inode ${n} has links = 1. What happens to its blocks?` }, opts: [{ e: "They get free: this was the last name", c: "They are freed: this was the last name" }, { e: "They stay full until somebody empties them", c: "They stay in use until a cleanup runs" }, { e: "They stay full, the card keeps them", c: "They stay in use, the inode keeps them" }], a: 0, why: { e: "The card counts the names. At zero nobody can find the things any more, so the card goes and the lockers are free.", c: "The count reaches 0, so nothing can reach the data by name. The inode and its blocks are freed." } }) : null;
      }
    }
    s.ops++;
    const doIt = w => { put(s, w); if (w[0] === "names" && w[2] !== null) s.what[w[1]] = s.made[n]; if (w[0] === "inodes") { if (w[2] === null) { const f = s.made[w[1]]; (I ? I[1] : []).forEach(b => s.old[b] = f); delete s.made[w[1]]; } else if (op === "create") s.made[w[1]] = what; } s.last = [(w[0] === "names" ? "n" : "i") + w[1]]; };
    s.plan = J ? [w1, w2] : []; s.planText = { e: { create: `store "${what}"`, link: `second name "${what}"`, unlink: `delete "${what}"` }[op], c: `${op} "${what}"` };
    if (J) ask(s, "plan", 1); doIt(w1); s.crash = null; s.mid = true;
    add([...LN[op], ...loop], s, e1, c1, q);
    if (!s.cut) {
      doIt(w2); s.plan = []; s.mid = false; if (op === "unlink" && !(s.pick in s.names)) s.pick = Object.keys(s.names)[0] || null;
      s.done.push(op);
      return add(tail, s, e2, c2);
    }
    s.cut = false; s.off = true; s.last = [];
    const lost = { create: { e: `card ${n} is written, but the name isn't on the list`, c: `inode ${n} is written, but its name isn't` }, link: { e: `there is one more name, but card ${n} hasn't counted it`, c: "the name is written, but the link count isn't" }, unlink: { e: `the name is gone, but card ${n} still counts it`, c: `the name is gone, but inode ${n} isn't updated` } }[op];
    add(null, s, `<b>The alarm rings</b> half way through: ${lost.e}. Everybody runs out, ${J ? "but the plan is still in the notebook" : "and the caretaker forgets the plan"}.`, `<b>Power cut</b> between the two writes: ${lost.c}. Everything in memory is gone, ${J ? `but ${c("journal")} is on the disk` : "and only the disk is left"}.`);
    s.off = s.mid = false; const q2 = ask(s, "back" + J, J ? { q: { e: "Everybody comes back. The caretaker finds a plan in the notebook that isn't crossed out. What's the best thing to do?", c: "After the restart, the journal still holds a plan. What should restart() do?" }, opts: [{ e: "Do both steps of the plan, even if one was done", c: "Repeat both writes, done or not" }, { e: "Check all the cards and lockers one by one", c: "Scan the whole disk for mistakes" }, { e: "Tear out the page and go on", c: "Empty the journal and go on" }], a: 0, why: { e: "The plan says how it must look at the end. Doing a finished step again changes nothing.", c: "Each write sets a full value, not \"plus one\". So writing it twice does no harm." } }
      : { q: { e: "Everybody comes back. Will the caretaker notice that a step is missing?", c: "The machine starts again, without a journal. What does it know about the missing write?" }, opts: [{ e: "Yes, and does the second step", c: "It runs the second write" }, { e: "Yes, and undoes the first step", c: "It takes the first write back" }, { e: "No, nothing says what the plan was", c: "Nothing: there is no trace of the plan" }], a: 2, why: { e: "The list and the cards only show how things are, not what somebody wanted to do.", c: "The disk holds just the current values. To find the mistake, somebody would have to compare everything with everything." } });
    if (J) {
      doIt(w1); doIt(w2); s.last = [w1, w2].map(w => (w[0] === "names" ? "n" : "i") + w[1]); s.plan = []; s.saved.push(op); s.crash = "ok"; if (!(s.pick in s.names)) s.pick = Object.keys(s.names)[0] || null; 
      return add([25, 26], s, "The notebook has the plan, so the caretaker does both steps again and crosses it out. List and cards agree, as if nothing had happened.", `${c("restart()")} puts both writes from ${c("journal")} on the disk again. The change is complete, and the structure is consistent.`, q2);
    }
    s.crash = "bad"; s.hurt++; if (!(s.pick in s.names)) s.pick = Object.keys(s.names)[0] || null;
    // the damage as it really is: an older mistake can make it bigger, or hide it
    const L = names(s, n), k = L.length, says = I ? I[0] : 1, B = op === "create" ? w1[2][1] : [];
    const end = op === "create" ? k ? { e: `Nobody notices: the new name is missing, and the old name "${L[0]}" now opens things that belong to somebody else.`, c: `The new name was never written, and the old name ${c(`"${L[0]}"`)} now opens these blocks, which belong to another file.` }
        : { e: `Nobody notices that ${lockers(B)} ${B.length > 1 ? "are" : "is"} taken, although no name leads there: <b>that space is lost</b>.`, c: `Inode ${n} has no name, but it keeps its blocks: that space is lost until somebody checks the whole disk.` }
      : !k ? { e: `Nobody notices: card ${n} says ${nameN(says)}, but none leads there, so <b>its lockers stay full for nothing</b>.`, c: `No name is left for inode ${n}, but links is still ${says}: its blocks are lost until somebody checks the whole disk.` }
      : k > says ? { e: `Nobody notices: card ${n} says ${nameN(says)}, but the list has ${k}. Now delete one of them and see what happens.`, c: `Inode ${n} has links = ${says}, but ${k} names point to it. The count will reach 0 too early, and data still in use will be freed.` }
      : k < says ? { e: `Nobody notices: card ${n} says ${nameN(says)}, but the list has only ${k}, so its lockers will stay full even without a name.`, c: `Inode ${n} has links = ${says}, but only ${k} ${k > 1 ? "names point" : "name points"} to it: the count can't reach 0, so its blocks won't be freed.` }
      : { e: `Nobody notices. By pure luck, this mistake cancels out an older one: card ${n} says ${nameN(says)}, and the list has ${k}.`, c: `By pure luck, this cancels out an older mistake: links = ${says}, and ${nameN(k)} in the directory.` };
    // the way out is shown once, but not when the next thing to try is to delete a name
    const hint = !s.try && k <= says; if (hint) s.try = true;
    add(null, s, end.e + (hint ? " <b>Press the notebook</b> to start again with a plan." : ""), end.c + (hint ? " <b>Press the journal</b> to start again with it switched on." : ""), q2);
  }
  const outOf = s => ({ names: s.names, inodes: s.inodes, open: s.plan.length });
  const S = (journal, first) => ({ journal, first: first.split(" ").filter(Boolean) });
  PLAY({
    id: "os.fs",
    name: { e: "A list, some cards and eight lockers", c: "Names, inodes, blocks and a power cut" },
    aim: { e: "See why a name isn't the thing itself, and when deleting a name really frees space.", c: "See how names, inodes and blocks belong together, and when data is really freed." },
    link: { e: "The list is a directory, a card is an inode, and the lockers are blocks on the disk. A second name for the same card is a hard link. The fire alarm is a power cut.", c: "A directory maps names to inode numbers, and each inode counts its names. A change needs two writes. If the power fails in between, only a journal still knows the plan." },
    story: { e: "A caretaker keeps people's things in lockers. The list at the door leads to cards, and each card says which lockers.", c: `The directory ${c("names")} maps each name to an <b>inode</b> number. The inode holds a link count and the block numbers.` },
    task: { e: "Find out what each change does to the list, the cards and the lockers.", c: "Find out what each call does to the names, the inodes and the blocks." },
    press: { e: "Press a name to choose it, the bell to set the alarm, the notebook to change the rule.", c: "Press a name to choose it, the plug to cut the power, the journal to switch it on or off." },
    watch: ({ first }) => first.length && !first.includes("cut") ? { e: "The number of names on each card. What happens to its lockers when that number gets smaller?", c: "The link count of each inode. What happens to its blocks when the count drops?" }
      : { e: "The number of names on each card. Does the list agree with it, even after an alarm?", c: "The link count of each inode. Does the directory agree with it, even after a power cut?" },
    got: ({ journal, first }) => journal === "off" && first.length && !first.includes("cut") ? { e: "Names only lead to a card, and the card counts them. So a second name takes no space, and deleting a name frees nothing as long as another one is left. Only at zero are the lockers free again.", c: "A name just points to an inode. So a hard link copies no data, and <code>unlink</code> only removes a name and lowers the count. The blocks are freed when the count reaches 0." }
      : journal === "on" ? { e: "Names only lead to a card, and the card counts them: at zero, its lockers are free again. A plan that is written down first lets you finish a change that was stopped half way.", c: "A name just points to an inode, and the data is freed only when the link count reaches 0. A journal holds the plan of all writes, so a change that was cut in half can be finished after the restart." }
      : { e: "Names only lead to a card, and the card counts them: at zero, its lockers are free again. A change that stops half way leaves a wrong count, and you only find it by checking everything.", c: "A name just points to an inode, and the data is freed only when the link count reaches 0. A crash between two writes leaves a wrong count, and only a check of the whole disk finds it." },
    quiz: ({ journal }) => journal === "on" ? { q: { e: "After a power cut, a shop finds a plan on paper. Nobody knows if it was carried out. Which plan is safe to do again?", c: "After a crash, a log holds one write, and nobody knows if it reached the disk. Which write is safe to repeat?" }, opts: [{ e: "Set the tea price to 5 coins", c: "stock[\"tea\"] = 5" }, { e: "Add 1 coin to the tea price", c: "stock[\"tea\"] -= 1" }, { e: "Take 5 coins from the cash box", c: "orders.append(\"tea\")" }], a: 0, why: { e: "It says how things must look at the end, so doing it twice changes nothing. The other two would add or take the coins a second time.", c: "It sets a full value, so a second time changes nothing. The other two would subtract or append twice." } }
      : { q: { e: "A photo is saved once on your phone, but it's in two albums: \"Beach\" and \"Family\". You take it out of \"Beach\". What happens to the photo?", c: "<code>b.txt</code> is a hard link to <code>a.txt</code>, a file of 2 GB. You unlink <code>a.txt</code>. What happens to the 2 GB?" }, opts: [{ e: "It's gone from both albums", c: "They are freed at once" }, { e: "It stays, and \"Family\" still shows it", c: "They stay, and b.txt still leads to them" }, { e: "It's copied into \"Family\" first", c: "They are copied to b.txt first" }], a: 1, why: { e: "An album only says which photo belongs in it. One way to the photo is gone, and one is left, so the photo stays.", c: "The link count drops from 2 to 1. The blocks are freed only at 0. And there was never a second copy." } },
    start: S("off", "create link delete delete"),
    inputs: [{ k: "journal", n: { e: "Notebook: plan first, then do", c: "Journal" }, t: "pick", opts: [["off", { e: "No", c: "off" }], ["on", { e: "Yes", c: "on" }]] }],
    restart: true,
    turn: { inp: S("off", "create link create delete delete"), e: "Now there are two cards, and again two names get deleted. Which lockers are free at the end?", c: "Now there are two inodes, and again two names are unlinked. Which blocks are free at the end?" },
    tries: [
      { n: { e: "An alarm in the middle of a change", c: "A crash in the middle of unlink" }, inp: S("off", "create link delete cut delete") },
      { n: { e: "Same alarm, with the notebook", c: "Same crash, with a journal" }, inp: S("on", "create link delete cut delete") },
      { n: { e: "Alarm during a second name", c: "Crash during a link" }, inp: S("off", "create cut link") },
      { n: { e: "Alarm while storing things", c: "Crash during a create" }, inp: S("off", "create cut create") },
      { n: { e: "Empty list", c: "Empty disk" }, inp: S("off", "") },
    ],
    random(r) { const L = ["create", "create", "link", "link", "delete", "delete", "cut"]; return { journal: r() < .5 ? "on" : "off", first: ["create"].concat(Array.from({ length: 5 }, () => L[Math.floor(r() * 7)])) }; },
    hint: { e: "Press a name to open it and to choose it. \"Second name\" and \"Delete\" work on the chosen name. Press the bell first if you want the next change to go wrong.", c: "Press a name to open and choose it. <code>link</code> and <code>unlink</code> use the chosen name. The plug cuts the power in the next change." },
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
      add(null, s, `Eight empty lockers, no cards and an empty list. Each change will take two steps, and the caretaker ${inp.journal === "on" ? "<b>first writes both in a notebook</b>" : "keeps them in mind"}.`, `The disk is empty: no names, no inodes, ${BLOCKS} free blocks. ${inp.journal === "on" ? `The journal is on: ${c("save()")} writes its plan to the disk first.` : `Without a journal, ${c("save()")} just writes one thing after the other.`}`);
      for (const k of inp.first) press(s, k, add, inp);
      return outOf(s);
    },
    act(s, key, add, inp, o) { let E = o && o.skipped ? "The changes before this were finished first. " : ""; press(s, key, (l, x, e, code, q) => { add(l, x, E + e, E + code, q); E = ""; }, inp); },
    acts: s => [{ k: "create", n: { e: "Store things", c: "create()" }, ic: "plus" }, { k: "link", n: { e: "Second name", c: "link()" }, ic: "link" }, { k: "delete", n: { e: "Delete", c: "unlink()" }, ic: "trash" }, { k: "cut", more: true, n: s.cut ? { e: "Alarm off", c: "No power cut" } : { e: "Set the alarm", c: "Power cut" }, ic: "alarm" }],
    draw(s, { inp, code }) {
      const J = inp.journal === "on", bad = wrong(s), K = Object.keys(s.names), I = Object.keys(s.inodes).map(Number), Y = i => 87 + i * 40, N = [], E = [], miss = [...new Set(K.map(k => s.names[k]).filter(n => !s.inodes[n]))];
      // the rule and the alarm: both can be pressed
      N.push({ k: "book", x: 22, y: 22, pic: code ? "log" : "notebook", pw: 38, lab: "right", v: code ? J ? "journal" : "no journal" : J ? "Notebook" : "No notebook", sub: J ? s.plan.length ? PLAYER.say(s.planText, code) : code ? "empty" : "no open plan" : "", tap: "book", lbl: `${code ? "The journal" : "The notebook"}, ${J ? "in use. Press to do without it" : "not in use. Press to use it"}`, cls: !J ? "wait" : s.plan.length ? "on" : "seen" });
      N.push({ k: "bell", x: 206, y: 22, pic: code ? "plug" : "bell", pw: 38, lab: "right", v: code ? "power" : "Fire alarm", sub: s.off ? code ? "cut!" : "it rings!" : s.cut ? code ? "will fail" : "is set" : code ? "on" : "off", tap: "cut", lbl: code ? `Power. Press to ${s.cut ? "keep it on" : "cut it in the next change"}` : `Fire alarm. Press to ${s.cut ? "switch it off" : "let it ring in the next change"}`, cls: s.off ? "bad" : s.cut ? "on" : "" });
      // names from top to bottom, in the order of the list; a card stands in the row of its number
      K.forEach((k, i) => { const n = s.names[k]; N.push({ k: "n" + k, x: 58, y: Y(i), box: true, bw: 112, v: `${s.pick === k ? "▸ " : ""}${k}: ${code ? "" : "card "}${n}`, tap: "n:" + k, lbl: `${k}, ${code ? "inode" : "card"} ${n}. ${s.pick === k ? "Chosen. Press to open it" : "Press to open and choose it"}`, cls: s.last.includes("n" + k) ? "on" : bad.includes("n" + k) ? "bad" : "" }); E.push({ a: "n" + k, b: "j" + n, dir: true, cls: s.open === k ? "on" : "" }); });
      I.forEach(n => N.push({ k: "i" + n, x: 230, y: Y(n - 1), box: true, bw: 176, tap: "i" + n, v: code ? `${n}: links ${s.inodes[n][0]}, [${s.inodes[n][1].join(",")}]` : `${n}: ${nameN(s.inodes[n][0])}, lockers ${s.inodes[n][1].join(" ")}`, lbl: `${code ? "Inode" : "Card"} ${n}`, cls: s.last.includes("i" + n) ? "on" : bad.includes("i" + n) && !s.mid ? "bad" : "seen" }));
      miss.forEach(n => N.push({ k: "i" + n, x: 230, y: Y(n - 1), box: true, bw: 176, tap: "i" + n, v: code ? `no inode ${n}` : `no card ${n}`, cls: "bad" }));
      // the arrows end at the left side of a card, so that they never hide behind the next one
      [...I, ...miss].forEach(n => N.push({ k: "j" + n, x: 140, y: Y(n - 1), hide: true }));
      const rows = Math.max(2, K.length, ...I, ...miss), low = Y(rows) - 12;
      // the lockers, with a drawing of what is in them
      for (let b = 1; b <= BLOCKS; b++) { const u = usedBy(s, b), w = u && s.made[u]; N.push({ k: "b" + b, x: 20.5 + (b - 1) * 39.8, y: low + 36, ...(w && !code ? { pic: PIC[w], pw: 34, v: b, sub: w } : { box: true, bw: code ? 38 : 34, v: w || "", sub: b }), tap: "b" + b, lbl: `${code ? "Block" : "Locker"} ${b}, ${w ? "used for " + w : "free"}`, cls: !u ? "wait" : s.last.includes("i" + u) ? "on" : names(s, +u).length || s.mid ? "seen" : "bad" }); }
      return [
        { t: "graph", w: 320, h: low + (code ? 74 : 87), mw: 480, can: code ? "Press a name, an inode or a block" : "Press a name, a card or a locker", alt: code ? "The directory on the left, the inodes on the right, the blocks below" : "The list on the left, the cards on the right, the lockers below", nodes: [{ k: "t1", x: 58, y: 58, r: 1, v: code ? "names" : "LIST" }, { k: "t2", x: 230, y: 58, r: 1, v: code ? "inodes" : "CARDS" }, { k: "t3", x: 160, y: low + 6, r: 1, v: code ? "blocks" : "LOCKERS" }, ...N], edges: E },
        { t: "text", more: true, cap: inp.journal === "on" ? (code ? "journal" : "Notebook") : code ? "state" : "What's going on", cls: s.off ? "bad" : s.mid ? "" : bad.length ? "bad" : s.crash === "ok" ? "ok" : "", v: (s.off ? (code ? "POWER CUT. " : "ALARM! ") : "") + (s.plan.length ? (code ? "plan: " : "Plan: ") + PLAYER.say(s.planText, code) : s.cut ? (code ? "The power will fail in the next change" : "The alarm rings in the next change") : s.off ? (code ? "memory is empty" : "Everybody is outside") : s.mid ? (code ? "between two writes" : "Half way through a change") : bad.length ? (code ? "damaged, and nobody knows" : "List and cards don't agree") : code ? inp.journal === "on" ? "empty" : "consistent" : inp.journal === "on" ? "No open plan" : "List and cards agree") },
      ];
    },
    tap: (k, s, inp) => k === "book" ? { inp: { ...inp, journal: inp.journal === "on" ? "off" : "on" } } : { act: k },
    goals: [
      { n: { e: "With the notebook: let the alarm ring while you store things, add a second name and delete, with no damage", c: "Journal on: survive a power cut in create, link and unlink" },
        hint: { e: "Choose the notebook first. Then press the bell before each of the three changes.", c: "Switch the journal on first. Then cut the power before each of the three calls." }, how: { e: "Before each change, its plan is in the notebook. After the alarm, the caretaker does both steps again, done or not. So the list and the cards always agree.", c: "The journal holds both writes before the first one is made. After each power cut, <code>restart()</code> repeats both. Writing a full value twice does no harm." },
        ok: x => x.inp.journal === "on" && ["create", "link", "unlink"].every(k => x.s.saved.includes(k)) && !wrong(x.s).length, by: { inp: S("on", ""), acts: ["cut", "create", "cut", "link", "cut", "delete"] } },
      { n: { e: "No notebook: get a name that leads to a card that isn't there", c: "Journal off: get a dangling name, with no inode behind it" },
        hint: { e: "Let the alarm ring during \"Second name\". How many names does the card say then, and how many are there?", c: "Cut the power during <code>link</code>. What does links say then, and how many names are there?" }, how: { e: "The alarm rings before card 1 has counted \"holiday\", so it still says 1 name. When \"trip\" is deleted, the count is 0 and the card goes. But \"holiday\" still says card 1.", c: "The power fails before links goes from 1 to 2. Unlinking <code>trip</code> then brings it to 0, so the inode is freed. But <code>holiday</code> still holds its number." },
        ok: x => x.s.hurt > 0 && Object.values(x.s.names).some(n => !x.s.inodes[n]) && !x.s.plan.length && !x.s.off, by: { inp: S("off", "create"), acts: ["cut", "link", "delete"] } },
      { n: { e: "No notebook: open a name and find somebody else's things behind it", c: "Journal off: open a name whose inode now belongs to another file" },
        hint: { e: "First get a name whose card is gone. Which number does the next new card get?", c: "First get a dangling name. Which inode number does the next <code>create</code> use?" }, how: { e: "Card 1 is thrown away, but \"holiday\" still says card 1. The next things, \"song\", get a new card with that same number. So \"holiday\" now opens the things of \"song\".", c: "Inode 1 is freed, but <code>holiday</code> still points to it. The next <code>create</code> uses number 1 again, for <code>song</code>. So <code>holiday</code> opens somebody else's data." },
        ok: x => !!x.s.open && x.s.names[x.s.open] in x.s.made && x.s.made[x.s.names[x.s.open]] !== x.s.what[x.s.open], by: { inp: S("off", "create"), acts: ["cut", "link", "delete", "create", "n:holiday"] } },
    ],
    think: ["Keep <b>the name, the description and the data</b> apart. Then a file can have two names, or a new one, and its data never has to move.", "When a change needs more than one write, ask: <b>what is left if the power fails right here?</b>", "Write down the plan before you do it. Say how things should be at the end (\"2 names\"), not \"one more\", so that doing it twice is harmless.", "To replace a file safely: write a new one beside it, <code>fsync</code> it, then rename it over the old one."],
    life: ["Moving a big file to another folder on the same disk takes a moment: only a name changes, not the data.", "Deleted files on a hard disk can sometimes be recovered, because deleting frees the blocks but doesn't wipe them.", "Databases keep a log for the same reason: after a crash they read it and finish what was planned.", "A disk can stay full after you delete a log file, because a running program still has it open."],
    map: [["The list at the door", "A directory: name → inode number"], ["A card with a number", "An inode: link count and block numbers"], ["A locker", "A disk block"], ["A second name for the same card", "A hard link"], ["Crossing off a name", "<code>unlink</code>: the data goes only at links = 0"], ["The fire alarm", "A power cut or crash between two writes"], ["The notebook", "The journal"]],
    limit: "A real inode also holds the size, the owner, permissions and times. A real disk has millions of blocks, and this model leaves out memory: a normal write first lands in the page cache, and only <code>fsync</code> makes sure it reaches the disk. Usually the journal protects names and cards, not the contents of the file. If the power fails while the plan itself is being written, the half plan is ignored, as if the change had never begun. And without a journal, a real system has to check the whole disk after a crash, which can take very long.",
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
        return say(sem ? null : [14, 15], `${me} gets up and <b>looks again</b>: no plate. ${s.thief ? N[s.thief] + " was quicker. " : ""}So ${me} sits down and rests once more.`, sem ? `${c("plates")} is 0 again, because ${N[s.thief]} took the permit first. ${c("acquire()")} checks again by itself, and goes back to sleep.` : `${c("while not rack")} is checked again after ${c("wait()")}. It's still true, so ${me} waits once more and nothing breaks.`, ask(s, "steal", steal(me, s.thief)));
      }
      if (put) return say(sem ? [6] : [6, 7, 8], `The rack is full, and Ana has plate ${s.hand} in her hands. So she rests too: ${cap === 1 ? "the only place is" : "all places are"} taken until someone dries a plate.`, sem ? `${c("free")} is 0, so ${c("free.acquire()")} blocks. That's how a slow consumer slows the producer down, and the buffer never grows past ${cap}.` : `${c(`len(rack) == ${cap}`)}, so ${c("not_full.wait()")} lets go of the lock and sleeps. The buffer never grows past ${cap}.`,
        ask(s, "full", { q: { e: `The rack is full, and Ana has washed one more plate. What does she do?`, c: `The buffer is full and Ana calls put(). What happens?` }, opts: [{ e: "She squeezes it in", c: "The buffer grows by one" }, { e: "She throws the oldest plate out", c: "The oldest item is dropped" }, { e: "She rests until a place is free", c: "The call blocks until there is room" }], a: 2, why: { e: "Nothing is lost and nothing piles up. The fast one goes at the speed of the slow ones.", c: "A bounded buffer makes the producer wait. Without a limit, a slow consumer would let memory fill up." } }));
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
      robbed ? `${me} calls ${c("get()")} before ${N[robbed]} runs, and the buffer isn't empty. Being woken doesn't reserve the item.` : `${woken ? sem ? `${c("plates")} is above 0 now, so ${me}'s ${c("acquire()")} returns.` : rule === "while" ? `${me} checks ${c("while not rack")} again: false now, so the loop ends.` : `${me} goes on after ${c("wait()")} without a new check. It works, but only by luck.` : sem ? `${c("plates")} is above 0, so ${me}'s ${c("acquire()")} returns at once.` : `The rack isn't empty, so there is no ${c("wait()")}.`} ${W ? `${c(sem ? "free.release()" : "not_full.notify()")} wakes ${W}.` : sem ? `${c("free")} goes up by 1.` : `${c("not_full.notify()")} finds nobody waiting.`}`,
      W ? ask(s, "whom", { q: { e: `The rack was full, so Ana rests. Now ${me} takes a plate out. Who gets a tap?`, c: `The buffer was full, so Ana is blocked in put(). Now ${me} calls get(). Which thread is woken?` }, opts: [N[w === "b" ? "c" : "b"], W, { e: "Nobody", c: "None" }], a: 1, why: { e: "There is a free place now, and that's what Ana is waiting for.", c: "A place in the buffer is free again, and that's what Ana's put() waits for." } }) : q);
  }
  const steal = (me, t) => ({ q: { e: `${me} was tapped, but ${N[t]} has just taken that plate. Now ${me} gets up. What should ${me} do first?`, c: `${me} was woken, but ${N[t]} has emptied the buffer. What must ${me}'s thread do first?` }, opts: [{ e: "Reach for the plate straight away", c: "Call popleft() right away" }, { e: `Take the plate back from ${N[t]}`, c: `Undo ${N[t]}'s get()` }, { e: "Look at the rack once more", c: "Check the condition again" }], a: 2, why: { e: "Between the tap and getting up, things can change. So look again every time.", c: "Between the signal and the moment the thread runs, others can run. That's why a wait goes in a while loop." } });

  PLAY({
    id: "os.semaphore",
    name: { e: "One washes up, two dry", c: "A bounded buffer: producer and consumers" },
    aim: { e: "See how people can wait without running back and forth, and why a tap only means: look again.", c: "See how threads wait without using the CPU, and why being woken only means: check again." },
    link: ({ rule }) => rule === "sem" ? { e: "The three are threads, the rack is a buffer with few places. The two numbers on the sign are semaphores: they count what is there to take. A tap is the signal.", c: "A semaphore counts what is there to take: free places or plates. <code>acquire()</code> takes one or sleeps at 0, <code>release()</code> gives one back and wakes a sleeper." }
      : { e: "The three are threads, the rack is a buffer with few places. Resting until a tap is waiting on a condition variable. The tap only says that something has changed.", c: "A thread sleeps in <code>wait()</code> until a <code>notify()</code>. That only says that something has changed, so the condition has to be checked again: <code>while</code>, not <code>if</code>." },
    story: { e: "Ana washes plates and puts them in a small rack. Ben and Cho take them out and dry them. Whoever can't go on has to rest.", c: `Ana is the producer thread, Ben and Cho are consumers. They share ${c("rack")}, a bounded buffer: whoever can't go on is blocked.` },
    task: { e: "Find out who has to rest each time, and who gets a tap.", c: "Find out which call blocks each time, and who gets woken." },
    press: { e: "Press a person to let them move. Whoever rests has to be tapped by somebody else first.", c: "Press a thread to let it run until its call ends or blocks. A blocked one must be woken first." },
    watch: ({ rule }) => rule === "if" ? { e: "The moment after a tap. Is the plate still there when the hand reaches for it?", c: `What runs after ${c("wait()")} returns. Does any line check ${c("rack")} again?` }
      : { e: "Who rests, and who taps them. When they get up, is what they waited for still there?", c: "Which thread blocks, and what wakes it. When it runs again, is what it waited for still there?" },
    got: ({ rule }) => ({
      sem: { e: "Two numbers keep this kitchen in order: free places and plates. At zero you rest, and whoever makes a number go up taps somebody. A tap is no promise, so look again: someone else may have been quicker.", c: `A semaphore is a counter. ${c("acquire()")} takes 1, or sleeps at 0. ${c("release()")} adds 1 and wakes a sleeping thread. In Python, being woken reserves nothing, so ${c("acquire()")} looks at the counter again.` },
      while: { e: "Nobody has to keep looking: you rest until somebody taps you. The tap only says that something has changed, so you look again. If someone else was quicker, you rest once more, and nothing goes wrong.", c: `A thread sleeps in ${c("wait()")} until a ${c("notify()")}. That only means "something has changed": another thread may run first. ${c("while")} checks again, so a wake-up for nothing does no harm.` },
      if: { e: "A tap only says that something has changed. Before you're on your feet, someone else can take the plate. Whoever grabs without looking may find nothing there, so always look again first.", c: `${c("notify()")} only wakes a thread. Before it runs, another one can empty the buffer. ${c("if")} doesn't check again, so ${c("popleft()")} can raise an ${c("IndexError")}. That's why ${c("wait()")} goes in a ${c("while")} loop.` },
    })[rule],
    quiz: {
      q: { e: "A café has 4 tables, and a sign counts the free ones. A group leaves by the back door, and nobody changes the sign. What happens?", c: `${c("Semaphore(4)")} limits the calls to a slow service. One call fails, and its thread never gets to ${c("release()")}. What happens?` },
      opts: [{ e: "A fifth group gets in, and one has no table", c: "A fifth call gets in at the same time" }, { e: "From now on, at most 3 groups at a time", c: "From now on, at most 3 calls at a time" }, { e: "The sign is right again after the next group", c: "The permit comes back when the thread ends" }], a: 1,
      why: { e: "The sign only knows what people tell it, so one table stays empty for good. Each time it happens again, it's one more, until nobody gets in. So whoever leaves has to change the sign, whatever happens.", c: `Only ${c("release()")} gives a permit back. After four such errors, every new call waits for ever. So call it in a ${c("finally")} block, or let ${c("with")} do it: that gives the permit back in any case.` },
    },
    start: S(),
    inputs: [
      { k: "rule", n: { e: "House rule", c: "Built with" }, t: "pick", opts: [["sem", { e: "Two counters", c: "Semaphores" }], ["while", { e: "Look again", c: "while, wait" }], ["if", { e: "Just grab", c: "if, wait" }]] },
      { k: "cap", n: { e: "Places in the rack", c: "Capacity" }, t: "range", min: 1, max: 4, step: 1 },
    ],
    turn: { inp: S({ turns: ["a", "a", "a", "b", "a", "c", "b", "c", "a", "c"] }), e: "This time Ana begins, and at first nobody takes a plate out. Who has to rest now?", c: "This time the producer runs first, and nobody consumes. Which calls block now?" },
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
      add(null, s, { sem: `A sign counts two things: the <b>free places</b> (${cap} now) and the <b>plates</b> (none yet). Whoever needs something that stands at 0 has to rest. Whoever makes a number go up taps one person who rests.`, while: `The rack has ${plural(cap, "place")}, and whoever can't go on rests until a tap. House rule: after a tap, <b>look again</b> before you act.`, if: `The rack has ${plural(cap, "place")}, and whoever can't go on rests until a tap. House rule: after a tap, <b>just grab</b>, no need to look.` }[rule],
        { sem: `Two semaphores: ${c("free")} starts at ${cap} and ${c("plates")} at 0. ${c("acquire()")} takes 1 or blocks at 0, and ${c("release()")} adds 1 and wakes a waiter.`, while: `Two condition variables share one lock. A thread sleeps in ${c("wait()")} until a ${c("notify()")}, and ${c("while")} checks the condition again after that.`, if: `The same condition variables, but with ${c("if")}: after ${c("wait()")} the thread goes straight on. That's a very common bug.` }[rule]);
      for (const w of turns) turn(s, w, add, inp);
      s.tap = null; s.last = null; s.kind = "";
      const err = Object.values(s.st).includes("err");
      add(null, s, !turns.length ? "Nobody has moved yet. Ana has room for a plate, but the rack is empty, so Ben and Cho would have to rest." : rule !== "if" ? "Whoever couldn't go on rested, and a tap came when something had changed. So nobody ran to look again and again, and no plate got lost." : err ? "Somebody grabbed at nothing. The tap was no promise, and nobody looked a second time." : "This time it went well, but only by luck: after a tap, nobody looks a second time.",
        !turns.length ? `No thread has run yet. ${c("rack")} is empty, so ${c("put()")} can go through and ${c("get()")} would block.` : rule !== "if" ? `A thread that can't go on sleeps and uses no CPU. After being woken it checks again, so no schedule breaks the buffer.` : err ? `One thread ran ${c("popleft()")} on an empty deque, because ${c("if")} isn't checked again after ${c("wait()")}.` : `No error this time, but only by luck: ${c("if")} isn't checked again after ${c("wait()")}.`);
      return outOf(s);
    },
    act(s, k, add, inp, o) { turn(s, k, add, inp, o && o.skipped && inp.turns.length && s.n <= inp.turns.length ? "The example was played to its end first. " : ""); },
    acts: () => [{ k: "a", n: { e: "Ana puts", c: "Ana: put()" } }, { k: "b", n: { e: "Ben takes", c: "Ben: get()" } }, { k: "c", n: { e: "Cho takes", c: "Cho: get()" } }],
    tap: k => ({ act: k }),
    draw(s, { inp, code }) {
      const sub = w => { const t = s.st[w]; return t === "wait" ? (code ? "blocked" : w === "a" ? `rests with ${s.hand}` : "rests") : t === "woken" ? (code ? "woken" : "got a tap") : t === "err" ? (code ? "IndexError" : "grabbed air") : w === "a" ? (code ? "producer" : "washes") : s.took[w].length && s.last === w ? (code ? "got " : "has plate ") + s.took[w][s.took[w].length - 1] : code ? "consumer" : "dries"; };
      const node = (w, x, y) => ({ k: w, x, y, r: 22, pic: code ? undefined : { a: "woman", b: "man", c: "person" }[w], v: N[w], sub: sub(w), tap: w, lbl: `${N[w]}, ${sub(w)}. Press to let ${N[w]} go`, cls: s.st[w] === "err" ? "bad" : s.last === w && s.st[w] !== "wait" ? "on" : s.st[w] === "wait" ? "wait" : "" });
      const n = s.rack.length, sem = inp.rule === "sem", rest = s.full.map(w => ({ v: N[w], k: w, sub: code ? (sem ? "free" : "not_full") : "for a place", cls: "wait" })).concat(s.empty.map(w => ({ v: N[w], k: w, sub: code ? (sem ? "plates" : "not_empty") : "for a plate", cls: "wait" })));
      return [
        { t: "graph", h: code ? 178 : 198, mw: 460, alt: "Ana puts plates into the rack, Ben and Cho take them out", nodes: [node("a", 42, 86), { k: "rack", x: 166, y: 86, box: true, bw: 104, v: code ? `rack: ${n} of ${inp.cap}` : n === inp.cap ? "Rack: full" : n ? `Rack: ${n} of ${inp.cap}` : "Rack: empty", sub: sem ? `free ${inp.cap - n}, plates ${n}` : "" }, node("b", 306, 32), node("c", 306, 132)],
          edges: [{ a: "a", b: "rack", dir: true, cls: s.last === "a" && s.kind === "ok" ? "on" : "" }, { a: "rack", b: "b", dir: true, cls: s.last === "b" && s.kind === "ok" ? "on" : "" }, { a: "rack", b: "c", dir: true, cls: s.last === "c" && s.kind === "ok" ? "on" : "" }],
          msgs: s.tap ? [{ k: s.n, a: s.tap.a, b: s.tap.b, v: code ? (sem ? "release" : "notify") : "tap", stop: code && s.tap.b !== "a" ? .85 : .93, cls: "ok" }] : [] },
        { t: "cells", cap: code ? "rack (popleft takes the first)" : "The rack, oldest plate first", items: Array.from({ length: inp.cap }, (_, i) => i < n ? { v: s.rack[i], pic: code ? undefined : "plate", sub: code ? "item" : "plate", k: "p" + s.rack[i], cls: "seen" } : { v: "", sub: code ? "empty" : "free", k: "f" + i, cls: "dim" }) },
        sem ? { t: "vars", more: true, half: true, cap: code ? "Semaphores" : "The sign on the rack", items: [[code ? "free" : "free places", inp.cap - n, n === inp.cap ? "wait" : ""], ["plates", n, n ? "" : "wait"]] } : null,
        { t: "list", more: true, kind: "queue", half: sem, cap: code ? "Blocked, and on what" : "Resting, first in line gets the tap", items: rest, empty: code ? "none" : "nobody" },
      ];
    },
    goals: [
      { n: { e: "Let Ben and Cho rest at the same time, then get a plate to each of them", c: "Block both consumers at once, then get an item to each" },
        hint: { e: "The rack has to be empty first. What happens to someone who wants a plate then?", c: "The buffer has to be empty first. What does get() do then?" }, how: { e: "First Ben and Cho empty the rack. Then both want another plate and have to rest. Ana puts two plates in and taps each of them once, so both find one.", c: "Two calls of <code>get()</code> empty the buffer, and the next two block. Two calls of <code>put()</code> wake one consumer each, so both get an item." },
        ok: x => { for (let j = 0; j < x.i; j++) { const t = x.steps[j].s; if (t.st.b === "wait" && t.st.c === "wait" && x.s.took.b.length > t.took.b.length && x.s.took.c.length > t.took.c.length) return true; } return false; }, by: { acts: ["b", "c", "b", "c", "a", "a", "b", "c"] } },
      { n: { e: "Unlucky Ben or Cho: tapped twice in a row, and no plate both times", c: "Make one consumer wake up twice in a row for nothing" },
        hint: { e: "Empty the rack and let one of them rest. After each tap, who has to be quicker?", c: "Empty the buffer and let one consumer block. After each put(), who has to run first?" }, how: { e: "Ben rests. Ana puts a plate in and taps Ben, but Cho takes it before Ben gets up. So Ben rests again, and then the same thing happens once more.", c: "Ben is blocked. Each <code>put()</code> wakes Ben, but Cho calls <code>get()</code> before Ben runs. So twice in a row, Ben wakes up and has to sleep again." },
        ok: x => x.s.vain.b > 1 || x.s.vain.c > 1, by: { acts: ["b", "c", "b", "a", "c", "b", "a", "c", "b"] } },
      { n: { e: "Rule \"Just grab\": make someone grab at nothing with your own presses", c: "With if: cause an IndexError with your own schedule" },
        hint: { e: "Under \"House rule\", choose \"Just grab\". Then somebody has to take the plate that another one was tapped for.", c: "Choose \"if, wait\". Then another consumer must run between the notify() and the woken thread." }, how: { e: "Ben rests and gets a tap for a new plate. Cho takes that plate before Ben gets up. With this rule Ben doesn't look again, so the hand closes on nothing.", c: "Ben sleeps in <code>wait()</code> and is woken, but Cho empties the buffer first. <code>if</code> isn't checked again, so Ben's <code>popleft()</code> fails." },
        ok: x => x.inp.rule === "if" && x.acts.length > 0 && x.s.kind === "crash", by: { inp: S({ rule: "if" }), acts: ["b", "c", "b", "a", "c", "b"] } },
    ],
    think: ["Ask two questions: <b>who has to wait, and for what?</b> And who makes that true, so who must give the signal?", "\"At most N at the same time\" is a counting semaphore that starts at N. A lock is for \"one at a time\", and the one who took it gives it back.", "A signal means \"something changed, look again\", never \"it's yours\". So a wait goes in a <b>while</b> loop.", "In real Python, <code>queue.Queue(maxsize=3)</code> already does all of this."],
    life: ["A car park sign counts free spaces. At zero the barrier stays down until a car leaves.", "A program that keeps at most 10 database connections lets the 11th request wait until one is given back.", "A video player loads ahead into a small buffer. It stops loading when the buffer is full, and playing stops when it's empty."],
    map: [["Ana, who washes", "The producer thread, <code>put()</code>"], ["Ben and Cho, who dry", "Consumer threads, <code>get()</code>"], ["The rack with few places", "The bounded buffer"], ["The two numbers on the sign", "The semaphores <code>free</code> and <code>plates</code>"], ["Resting until a tap", "Blocked in <code>acquire()</code> or <code>wait()</code>"], ["The tap", "<code>release()</code> or <code>notify()</code>"], ["Looking again after the tap", "<code>while</code> around <code>wait()</code>"]],
    limit: "Here only one person moves at a time, and each finishes the move. Real threads can run at the same moment and be paused in the middle of a line, so the real code also needs <code>lock</code>. And nothing promises that the first in line is woken first.",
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
      return say(null, s.ring ? `${me} can't do anything: ${o} has the ${t}, and ${o} is waiting too. It's the same for all three, so <b>nobody can move</b>.` : `${me} is still waiting for the ${t}, which ${o} has. ${s.wait[s.own[t]] ? `${o} waits too, but it's a line and not a ring: the one at its end can go on.` : `That's fine, because ${o} can go on.`}`,
        s.ring ? `${me} is blocked on ${c(t)}, held by ${o}, who is blocked as well. The program doesn't crash. It just hangs.` : `${me} is blocked on ${c(t)} until ${o} releases it. ${s.wait[s.own[t]] ? `${o} is blocked too, but the chain ends at a thread that can run, so it's no deadlock.` : "This is ordinary waiting, not a deadlock."}`);
    }
    if (s.has[w].length === 2) {
      const late = rule === "any" && W.find(x => x !== w && s.wait[x] === t1), q = late ? ask(s, "hand", { q: { e: `${N[late]} is waiting for the ${t1}. ${me} finishes the card and puts both tools back. Who has the ${t1} then?`, c: `${N[late]} is blocked on ${t1}. ${me} finishes and releases both locks. Who holds ${t1} then?` }, opts: [{ e: `${N[late]}, who was waiting for it`, c: `${N[late]}, who was blocked on it` }, { e: `${me}, for the next card`, c: `${me}, for the next round` }, { e: "Nobody, it lies on the table", c: "Nobody, it stays free" }], a: 0, why: { e: `${N[late]} stood there waiting for it, so the wait is over now.`, c: `A released lock goes to a thread that is blocked on it, so ${N[late]} can run again.` } }) : null;
      s.cards[w]++; s.back = 0; s.kind = "done"; s.again[w] = false; const L = [giveBack(s, w, t2), giveBack(s, w, t1)];
      return say(rule === "back" ? [8, 9, 10] : [7], `${me} finishes a card and puts both tools back.${handed(s, L)}${L.some(Boolean) ? "" : " Now they are free for anyone."}`, `${c("make_card()")} is done and both locks are released.${handed(s, L, true)}${L.some(Boolean) ? "" : " Nobody was blocked on them."}`, q);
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
      return say(rule === "back" ? [7] : [6], `The ${t2} is free too. Now ${me} has both tools and can make a card.`, `${me} gets ${c(t2)} as well and holds both locks, so ${c("make_card()")} can run.`,
        rule === "any" && W.some(x => x !== w && s.wait[x] === t1) ? ask(s, "chain", (x => ({ q: { e: `${N[x]} waits for ${me}'s ${t1}. Now ${me} needs the ${t2}, and it's free. Who can finish a card first?`, c: `${N[x]} blocks on ${t1}, held by ${me}. Now ${me} wants ${t2}, and it's free. Which thread can finish first?` }, opts: [N[x], { e: "Nobody, it's a ring", c: "None, it's a deadlock" }, me], a: 2, why: { e: `${me} waits for nobody, so this is a line and not a ring. The one at its end can go on.`, c: `${me} isn't blocked, so the chain of waits ends there. Without a cycle there is no deadlock.` } }))(W.find(x => x !== w && s.wait[x] === t1))) : null);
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
    say([6], `The ${t2} is taken, so ${me} waits for ${N[o]}. But ${me} <b>keeps the ${t1}</b>, ready to go on.`, `${me} blocks on ${c(t2)}, held by ${N[o]}, and still holds ${c(t1)}. So ${me} now waits for ${N[o]}.`, q);
    if (R) {
      s.ring = R; s.rings.push(R); s.kind = "ring";
      add(any ? [10, 11, 12, 13, 14, 15, 16] : null, s, `Follow the arrows: ${R.slice(1).map((o, i) => `${N[R[i]]} waits for ${N[o]}`).join(", ")}. We are back where we began, so it's a <b>ring</b>, and nobody can be the first to let go.`, `${c("find_cycle")} follows who waits for whom: ${c(ring(R).join(" → "))}. A name comes up twice, so this is a <b>deadlock</b>.`);
    }
  }
  function abort(s, add, pre = "") {
    s.fresh = []; s.last = null; s.kind = "noring";
    if (!s.ring) return add(null, s, pre + "There is no ring, so nobody has to give up a tool. Anyone who waits will get their turn.", pre + `${c("find_cycle")} finds no cycle, so there is no victim to abort.`);
    const w = s.order[s.order.length - 1], t = s.has[w][0], me = N[w]; s.wait[w] = null; s.order = s.order.filter(x => x !== w); s.ring = null; s.last = w; s.kind = "abort"; const L = [giveBack(s, w, t)];
    add(null, s, `${pre}An adult asks ${me}, who came last, to put the ${t} back and start again.${handed(s, L)} One small loss, and now the others can finish, one after the other.`, `${pre}${me} is the <b>victim</b>: its work is aborted and ${c(t)} is released.${handed(s, L, true)} Databases do this by themselves, and the caller has to retry. Python doesn't do it for you.`);
  }
  const step = (s, k, add, inp, pre) => k === "x" ? abort(s, add, pre) : turn(s, k, add, inp, pre);
  const fresh = () => ({ own: { glue: null, ruler: null, tape: null }, has: { a: [], b: [], c: [] }, wait: { a: null, b: null, c: null }, order: [], cards: { a: 0, b: 0, c: 0 }, again: {}, ring: null, rings: [], fresh: [], back: 0, last: null, n: 0, kind: "", asked: [] });
  // which story this input tells: the example ends in a ring, it could (but not this time), or no ring can ever close
  const kind = inp => { if (inp.rule !== "any") return inp.rule; if (inp.flip.length % 3) return "safe"; const s = fresh(); for (const w of inp.turns) turn(s, w, () => {}, inp); return s.rings.length ? "ring" : "luck"; };

  PLAY({
    id: "os.deadlock",
    name: { e: "Everyone waits, nobody moves", c: "Deadlock: a circular wait for locks" },
    aim: { e: "See how three children who do nothing wrong block each other, and what prevents it.", c: "See how waiting for locks closes into a ring, and which small change prevents it." },
    link: { e: "The children are threads, and the tools are locks. Each keeps one lock while waiting for another. If the waiting closes into a ring, that's a deadlock.", c: "Each thread holds one lock and blocks on another. If the waits form a cycle, that's a deadlock: no error, it just hangs. One common lock order makes a cycle impossible." },
    story: { e: "Three children make cards. <b>One</b> tool lies between each two of them, and each child needs both tools next to them.", c: "Three threads share three locks, and every thread needs two of them. A lock belongs to one thread at a time." },
    task: { e: "Find out who can still move, and who waits for whom.", c: "Find out which thread can still run, and which one waits for which." },
    press: ({ rule }) => rule === "list" ? { e: "Press a child to let them make their next move.", c: "Press a thread to let it do its next step." }
      : { e: "Press a child to let them move. Press a box under the picture to change which tool comes first.", c: "Press a thread to let it do its next step. Press a box under the picture to swap its two locks." },
    watch: ({ rule }) => rule === "back" ? { e: "The first tool: does a child keep it when the second one isn't free? And does anyone finish a card?", c: "The first lock: does a thread keep it when the second one isn't free? And does any thread finish a card?" }
      : { e: "The arrows: who waits for whom? Follow them from one child to the next, and see where you end up.", c: "The arrows: who waits for whom? Follow them from one thread to the next, and see where you end up." },
    got: inp => ({
      ring: { e: "Everyone did something sensible, and still all three are stuck: each holds what the next one needs. A ring of waiting never ends by itself: someone has to give a tool back. It's better if no ring can ever close.", c: "Each thread holds one lock and waits for the next, in a circle: a <b>deadlock</b>. No single line is wrong, only the order of the locks. A database would abort one. In Python you have to prevent it: use one common order." },
      luck: { e: "Whether they get stuck depends on who moves when. If each one holds a tool and waits for the next, the ring is closed and nobody can go on. So if it goes well a hundred times, that proves nothing.", c: "Whether it deadlocks depends on the schedule. If each thread holds one lock and waits for the next, the circle is closed. So a test that passes proves nothing: the bug is the order in which the locks are taken." },
      safe: { e: "One child starts from the other side, and that's enough. Now two children want the same tool first, so one of them waits with empty hands. Nobody has to wait for that child, and the ring can't close.", c: "One thread takes its locks the other way round, and that's enough. Two threads now want the same lock first, so one of them blocks while it holds nothing. That's why the circular wait can't close." },
      list: { e: "Everybody takes the tools in the order of one list. So whoever holds a tool only ever waits for a later one. A ring would need someone who waits for an earlier one, so it can never close.", c: "All threads take the locks in one global order, so whoever holds a lock only waits for a later one. A circle would need someone who waits for an earlier one. So no schedule can deadlock." },
      back: { e: "Whoever can't get the second tool puts the first one back, so nobody is stuck for good. But all three can take and put back again and again, without a single card. It helps if each one waits for a different time.", c: `${c("acquire(timeout=1)")} gives up, and the first lock is released too, so there's no deadlock. But the threads can go on like that without making a card: a <b>livelock</b>. The random pause makes that unlikely.` },
    })[kind(inp)],
    quiz: {
      q: { e: "Ten children sit in a circle, with a tool between each two. All take the one on their left first. What's the smallest change that makes a ring impossible?", c: "Ten threads in a circle each take the lock on their left first, then the one on their right. What's the smallest change that makes a deadlock impossible?" },
      opts: [{ e: "All ten take the one on the right first", c: "All ten take the lock on the right first" }, { e: "Every second child takes the one on the right first", c: "Every second one takes the lock on the right first" }, { e: "One child takes the one on the right first", c: "One thread takes the lock on the right first" }], a: 2,
      why: { e: "A ring needs all ten to go round the same way. With one exception, two neighbours want the same tool first, and one of them waits with empty hands. Every second child would work too, but one is enough. If all ten change, a ring can close the other way.", c: "A circular wait needs all ten to go round the same way. With one exception, two neighbours want the same lock first, and one of them blocks while it holds nothing. Every second one works too, but one is enough. If all ten swap, the circle can close again." },
    },
    start: S(),
    inputs: [{ k: "rule", n: { e: "Table rule", c: "Strategy" }, t: "pick", opts: [["any", { e: "None", c: "None" }], ["list", { e: "By the list", c: "Lock order" }], ["back", { e: "Put it back", c: "Timeout" }]] }],
    turn: { inp: S({ turns: ["b", "c", "b", "c", "c", "b"] }), e: "Ida comes late this time, so only Leo and Sam reach for tools. Does a ring close again?", c: "Ida's thread starts late this time, so only Leo and Sam run. Is it a deadlock again?" },
    tries: [
      { n: { e: "Nobody has begun: you play", c: "Empty: you schedule" }, inp: S({ turns: [] }) },
      { n: { e: "Put it back and try again", c: "Timeout and retry" }, inp: S({ rule: "back" }) },
      { n: { e: "Lucky timing", c: "Same bug, lucky timing" }, inp: S({ turns: ["a", "a", "b", "c", "a", "b", "c"] }) },
    ],
    random(r) { return { rule: ["any", "list", "back"][Math.floor(r() * 3)], flip: W.filter(() => r() < .3), turns: Array.from({ length: 7 + Math.floor(r() * 4) }, () => W[Math.floor(r() * 3)]) }; },
    hint: { e: "Press a child to let them move. Press a box under the picture to change which tool a child takes first.", c: "Press a thread to run it. Press a box under the picture to swap its two locks." },
    code: ({ rule }) => CODE[rule],
    run(inp, add) {
      const s = fresh();
      add(null, s, { any: "All tools are free. A tool is for one child at a time, nobody snatches, and you put your tools back <b>only when your card is done</b>. That sounds fair.", list: "New rule: a list on the wall says <b>glue, ruler, tape</b>. Of the two tools you need, take the one that comes first on the list.", back: "New rule: if the second tool isn't free after a short wait, <b>put the first one back</b> and try again later." }[inp.rule],
        { any: `Each thread runs ${c("work()")}: take the first lock, then the second, then make a card. Each of these lines is correct.`, list: `${c("sorted(needs)")} gives all threads the same global order: ${c("glue")}, ${c("ruler")}, ${c("tape")}.`, back: `${c("acquire(timeout=1)")} gives up after a second instead of blocking for ever. Then the first lock is released too.` }[inp.rule]);
      for (const w of inp.turns) turn(s, w, add, inp);
      const made = W.reduce((n, w) => n + s.cards[w], 0); s.last = null; s.fresh = []; s.kind = "end";
      add(null, s, s.ring ? "So nobody will ever finish a card: each child holds what the next one needs. Only if one of them puts a tool back can the others go on." : inp.rule === "list" ? "No ring, and there can't be one: all three follow the same list, so the waiting never goes round in a circle." : inp.rule === "back" ? "Nobody gets stuck, because whoever can't go on puts the first tool back. But if everybody keeps doing that, no card gets made." : inp.flip.length % 3 ? "No ring, and none can close: one child starts from the other side, and that alone is enough." : `No ring ${made ? "this time" : "yet"}, but the danger is still there. If all three take their first tool before anyone takes a second one, they get stuck.`,
        s.ring ? "A plain lock never runs out, so this never ends by itself. One thread has to be aborted, or, better, all take the locks in one common order." : inp.rule === "list" ? "A cycle would need someone who holds a later lock and waits for an earlier one. The order forbids exactly that." : inp.rule === "back" ? `No deadlock is possible, but progress isn't guaranteed: every ${c("acquire")} could run out of time again and again.` : inp.flip.length % 3 ? "Not all threads go round in the same direction, so the circular wait can't close." : "No deadlock on this schedule. A test would pass, and the bug would still be there: three first locks in a row, and it hangs.");
      return outOf(s);
    },
    act(s, k, add, inp, o) { step(s, k, add, inp, o && o.skipped && inp.turns.length && s.n <= inp.turns.length ? "The example was played to its end first. " : ""); },
    acts: s => [...W.map(w => ({ k: w, more: true, n: { e: `${N[w]} moves`, c: `Run ${N[w]}` } })), { k: "x", n: { e: "Break the ring", c: "Abort one" }, off: !s.ring }],
    tap(k, s, inp) { if (k[0] !== "f") return { act: k }; const w = k[1]; inp.flip = inp.flip.includes(w) ? inp.flip.filter(x => x !== w) : W.filter(x => x === w || inp.flip.includes(x)); return { inp }; },
    draw(s, { inp, code }) {
      const P = { a: [180, 30], b: [298, 194], c: [62, 194] }, T = { glue: [284, 98, "bottle", "right"], ruler: [180, 202, "ruler"], tape: [76, 98, "plate", "left"] };
      const sub = w => s.wait[w] ? (code ? "blocked" : "waits") : s.has[w].length === 2 ? "has both" : s.has[w].length ? "has one" : s.again[w] ? "tries again" : s.cards[w] ? `${s.cards[w]} card${s.cards[w] > 1 ? "s" : ""}` : "ready";
      const E = W.flatMap(w => PAIR[w].map(t => { const mine = s.own[t] === w, wt = s.wait[w] === t; return wt ? { a: w, b: t, k: w + t, dir: true, v: "waits", cls: s.ring ? "bad" : "" } : mine ? { a: t, b: w, k: w + t, dir: true, v: "has", cls: s.ring ? "bad" : "on" } : { a: w, b: t, k: w + t, cls: "dim" }; }));
      const holdWait = W.some(w => s.wait[w] && s.has[w].length), fixed = inp.rule !== "list", list = !fixed;
      const back = inp.rule === "back", cond = (v, on, never, sub) => ({ v, sub: sub ? sub : never ? "ruled out" : on ? "yes" : "not now", cls: never ? "dim" : on ? "wait" : "" });
      return [
        { t: "graph", h: code ? 236 : 254, mw: 440, alt: "Three children and three tools in a ring. Arrows show who has what and who waits for what", nodes: [...W.map(w => ({ k: w, x: P[w][0], y: P[w][1], r: 21, pic: code ? undefined : "child", v: N[w], sub: sub(w), tap: w, lbl: `${N[w]}, ${sub(w)}. Press to let ${N[w]} move`, cls: s.ring ? "bad" : s.last === w || s.fresh.includes(w) ? "on" : s.wait[w] ? "wait" : s.cards[w] ? "seen" : "" })),
          ...TOOLS.map(t => ({ k: t, x: T[t][0], y: T[t][1], v: t, ...(code ? { box: true, bw: 58 } : { pic: T[t][2], pw: 40, lab: T[t][3] }), cls: s.own[t] ? "seen" : "" }))], edges: E },
        { t: "cells", cap: code ? (fixed ? "needs: first lock, then second" : "sorted(needs): first lock, then second") : fixed ? "Which tool does each child take first?" : "Which tool first? The list decides", items: W.map(w => { const [x, y] = needs(inp, w); return { k: w, v: x, sub: code ? `${N[w]} → ${y}` : `${N[w]}, then ${y}`, ...(fixed ? { tap: "f" + w, lbl: `${N[w]} takes ${x} first, then ${y}. Press to swap` } : {}) }; }) },
        { t: "cells", more: true, cap: code ? "The four conditions, all needed" : "Stuck for good only if all four are true", items: [cond(code ? "mutual excl." : "one at a time", true), cond(code ? "hold & wait" : "has and waits", holdWait, false, back ? "only briefly" : ""), cond(code ? "no preemption" : "kept till done", true, back), cond(code ? "circular wait" : "a ring", !!s.ring, list)] },
        code ? { t: "vars", more: true, cap: "waits_for", items: s.order.length ? waits(s).map(([w, o]) => [N[w], "→ " + N[o], s.ring ? "bad" : "wait"]) : [["{ }", "empty"]] } : null,
      ];
    },
    goals: [
      { n: { e: "No rule: change one child's first tool. Then all three finish a card and no ring closes", c: "No strategy: swap one thread's locks, then finish 3 cards, one each, without a deadlock" },
        hint: { e: "Press one box under the picture. Then two neighbours want the same tool first. What does the slower one hold?", c: "Press one box under the picture. Then two threads want the same lock first. What does the slower one hold?" }, how: { e: "Ida now starts with the glue, like Leo. So Leo has to wait with empty hands, and nobody waits for Leo. That's why no ring can close, and all three finish.", c: "Ida now takes <code>glue</code> first, like Leo. So Leo blocks while holding nothing, and nobody waits for Leo. The cycle can't close, and all three finish." },
        ok: x => x.inp.rule === "any" && x.inp.flip.length === 1 && !x.s.rings.length && W.every(w => x.s.cards[w]), by: { inp: S({ flip: ["a"] }), acts: ["c", "b", "b"] } },
      { n: { e: "Let the ring close, break it, and still get a card from each child", c: "Recover from a deadlock: abort one, then finish a card in every thread" },
        hint: { e: "\"Break the ring\" makes one child put a tool back. Who was waiting for exactly that tool?", c: "\"Abort one\" releases one lock. Who was blocked on exactly that one?" }, how: { e: "Sam came last and has to put the ruler back. Leo was waiting for it, makes a card and frees the glue for Ida. At the end Sam begins again, so each gets a card.", c: "Sam is aborted and releases <code>ruler</code>. Leo gets it, finishes and frees <code>glue</code> for Ida. Then Sam runs again, so every thread finishes." },
        ok: x => x.acts.includes("x") && x.s.rings.length > 0 && !x.s.ring && W.every(w => x.s.cards[w]), by: { acts: ["x", "b", "a", "c", "c", "c"] } },
      { n: { e: "Rule \"Put it back\": four times in a row someone gives up, and no card in between", c: "Timeout: build a livelock, four timeouts in a row without a card" },
        hint: { e: "Whoever has given up has to take the first tool again at once. Is every second tool taken then?", c: "Whoever times out has to take its first lock again at once. Is every second lock taken then?" }, how: { e: "Ida, Leo, Sam and then Ida again give up, and each one takes the first tool again at once. So every second tool is taken all the time, and no card gets made.", c: "Each thread times out, releases its first lock and takes it again at once. So every second lock is always held: four timeouts in a row, a livelock." },
        ok: x => x.inp.rule === "back" && x.s.back >= 4, by: { inp: S({ rule: "back", turns: ["a", "b", "c", "a", "a", "b", "b"] }), acts: ["c", "c", "a"] } },
    ],
    think: ["Draw who waits for whom. <b>A ring of arrows is a deadlock.</b> A long chain without a ring is only slow.", "Breaking <b>one</b> of the four conditions is enough. The usual choice: everybody takes locks in one agreed order.", "\"It worked in every test\" says little here. The same code can be fine a thousand times, and hang on one unlucky schedule.", "Busy but no progress is a <b>livelock</b>. Waiting a random time before the next try usually ends it."],
    life: ["Two people send each other money at the same moment. Each transfer locks its own account first, so the two can block each other. Locking the lower account number first prevents it.", "Databases look for rings of waiting transactions, cancel one, and tell its program to try again.", "Cars that fill a crossing from all four sides: each blocks the next. That's why you don't drive in until you can get out."],
    map: [["A child", "A thread that runs <code>work()</code>"], ["A tool that one child uses at a time", "A lock (mutual exclusion)"], ["Keeping a tool while waiting", "Hold and wait"], ["Nobody takes a tool away before the card is done", "No preemption"], ["The ring of waiting", "A cycle in <code>waits_for</code> (circular wait)"], ["The list on the wall", "One global lock order, <code>sorted(needs)</code>"], ["The adult who sends one back", "Aborting a victim"]],
    limit: "Children would talk and sort it out. A blocked thread does nothing at all until it gets its lock. A turn here includes the whole waiting time. In a real program, the order of turns can be different each time. Databases break a ring for you, but Python doesn't.",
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
    const note = () => { const L = s.tlb.length === 2 ? [13, 14, 15] : [13, 15]; if (s.tlb.length === 2) s.tlb.shift(); s.lines[s.lines.findIndex(p => get(s.tlb, p) === null)] = page; s.tlb.push([page, known === null ? get(s.table, page) : known]); return L; };
    s.cur = { page, off, frame: null }; s.out = null;
    if (get(s.tlb, page) !== null) {
      s.log.push("tlb"); s.at = "tlb"; done(known);
      return say([6, 7, 8, ...end], `Sheet ${sheet} is in folder ${page}. The note in her hand says <b>place ${known}</b>, so she doesn't even look at the list.`, `${c(A)}: page ${page}, offset ${off}. Page ${page} is in ${c("tlb")}: a <b>TLB hit</b>. Only the page number is replaced, the offset stays ${off}.`,
        ask(s, "tlb", { q: { e: `The next question is about sheet ${sheet}. How will Mia find it?`, c: `Next address: ${A}. How is it translated?` }, opts: [{ e: "She goes to the cellar for it", c: "With a page fault" }, { e: "The note in her hand is enough", c: "From the TLB alone" }, { e: `She looks for number ${sheet} on the list`, c: `By looking up ${A} in the page table` }], a: 1, why: { e: `The list and the note hold folders, not single sheets. Folder ${page} was used a moment ago, so it's still on the note.`, c: `Tables hold whole pages, never single addresses. Page ${page} was used a moment ago, so its entry is still in the TLB.` } }));
    }
    if (known !== null) {
      s.log.push("table"); s.at = "table"; const T = note(); done(known);
      return say([6, 7, 10, 12, ...T, ...end], `Folder ${page} isn't on the note any more, but the list on the wall says <b>place ${known}</b>. She needn't leave the room. She writes it on her note${T.length > 2 ? ", over the older line" : ""}.`, `Page ${page} isn't in ${c("tlb")}, but it's in ${c("table")}: a <b>TLB miss</b>, not a page fault. The entry goes into the TLB for next time.`,
        ask(s, "table", { q: { e: `Next: sheet ${sheet}, from folder ${page}. That folder isn't on her note. What does Mia do now?`, c: `Next: ${A}. Page ${page} isn't in the TLB. What happens now?` }, opts: [{ e: "She goes to the cellar for it", c: "A page fault: the page is loaded" }, { e: "She looks at the list on the wall", c: "The page table is asked for the frame" }], a: 1, why: { e: "The note only has room for two folders. The list knows all of them.", c: "The TLB only caches a few entries. Only the page table says whether the page is in RAM." } }));
    }
    s.log.push("disk"); s.at = "disk"; const back = s.gone.includes(page);
    say([6, 7, 10, 11], `Sheet ${sheet} means sheet ${off} of folder ${page}. It's not on the note, and the list says <b>cellar</b>. ${back ? "It lay here on the desk before, and had to go. Now she must fetch it again." : first ? "That's normal for a first question: nothing was fetched ahead." : "So she must go and fetch it, and that takes long."}`,
      `${c(A)} splits into page ${page} and offset ${off}. Page ${page} isn't in ${c("table")}: a <b>page fault</b>. ${back ? "It was in RAM before and was evicted, so it has to be read again." : first ? "That's not a crash. The system pauses the program and loads the page." : "The system pauses the program, loads the page and lets it go on."}`);
    if (!s.free.length) {
      const old = s.table[0][0], f = s.table[0][1], last = s.lastUse[s.table.map(x => x[0]).reduce((a, b) => s.lastUse[b] > s.lastUse[a] ? b : a)], opts = s.table.map(x => x[0]).sort((a, b) => a - b), just = s.lastUse[old] === last;
      s.table.shift(); s.tlb = s.tlb.filter(x => x[0] !== old); s.free.push(f); if (!s.gone.includes(old)) s.gone.push(old); s.out = old;
      say([19, 20, 21, 22].map(x => x + d), `The desk is full, so one folder must go down first. The rule picks folder ${old}, ${lru ? "the one that was asked for longest ago" : `the one that came to the desk first${just ? ", <b>although she used it a moment ago</b>" : ""}`}.`, `${c("free")} is empty, so a page is evicted: ${c(old)}, the first key in ${c("table")}. ${lru ? "Every use moves a page to the end, so the first one is the <b>least recently used</b>." : `<b>FIFO</b> looks only at when a page was loaded${just ? ", so the page used last can be the victim" : ""}.`}`,
        opts.length > 1 ? ask(s, "evict", { q: { e: `The desk is full. Folder ${page} is coming up. Which folder goes down, by the rule "${lru ? "unused longest" : "here longest"}"?`, c: `RAM is full and page ${page} must come in. Which page does ${lru ? "LRU" : "FIFO"} evict?` }, opts: opts.map(p => ({ e: "Folder " + p, c: "Page " + p })), a: opts.indexOf(old), why: lru ? { e: `Folder ${old} is the one that was asked for longest ago. What was used lately is often needed again soon.`, c: `Page ${old} has the oldest last use. LRU bets that pages used lately will be used again.` } : { e: `Folder ${old} came first. This rule doesn't care whether it was used since then.`, c: `Page ${old} was loaded first. FIFO ignores later uses.` } }) : null);
    }
    const told = s.asked.includes("told") || !s.asked.push("told"), roomy = s.out === null, f = s.free.shift(); s.out = null; s.table.push([page, f]); const T = note(); done(f); s.at = "load";
    say([...(roomy ? [19] : []), 23, 24, 25].map(x => x + d).concat(12, T, end), told ? `Folder ${page} goes on place ${f}, and she corrects the list and her note. Then she takes out sheet ${off}.` : `She puts folder ${page} on place ${f} and corrects the list and her note. <b>Inside the folder nothing changes</b>: sheet ${off} is still sheet ${off}, wherever the folder lies.`, told ? `Page ${page} is now in frame ${f}, and ${c("table")} and ${c("tlb")} say so. ${c(A)} becomes ${c(hex(f, off))}.` : `The page goes into frame ${f}, and ${c("table")} and ${c("tlb")} remember it. The result is ${c(hex(f, off))}: frame ${f}, and <b>the same offset</b> ${off}.`);
  }

  PLAY({
    id: "os.vm",
    name: { e: "Six folders, and a desk that is too small", c: "Pages, frames, the TLB and page faults" },
    aim: { e: "See how a list turns a number into a real place, and when somebody has to wait long.", c: "See how virtual addresses are translated, and when a page fault makes the program wait." },
    link: { e: "Folders are pages, places on the desk are frames in RAM, the cellar is the disk. The list is the page table, the note is the TLB. A trip to the cellar is a page fault.", c: "The page number is looked up in the TLB, then in the page table. The offset stays the same. If the page isn't in RAM, that's a page fault. Every program has a table of its own." },
    story: { e: "People phone Mia to ask for a sheet. Sheet 23 is sheet 3 of <b>folder 2</b>. A few folders fit on her desk, the rest are in the cellar.", c: `A program uses <b>virtual</b> addresses. A page has 16 bytes here, so ${c("0x23")} is page 2, offset 3. Only a few pages fit in RAM.` },
    task: { e: "Find out how far Mia has to go for each sheet: her note, the list, or the cellar.", c: "Find out where each page is found: in the TLB, in the page table, or only on the disk." },
    press: { e: "Press a folder, and someone asks for a sheet in it. When must Mia go to the cellar?", c: "Press a page, and the program uses an address in it. When is there a page fault?" },
    watch: { e: "Which folder goes back to the cellar when the desk is full? And is it needed again soon?", c: "Which page goes back to the disk when RAM is full? And is it needed again soon?" },
    got: { e: "Whoever calls never has to know where a folder lies. The list knows, and a short note saves looking at it. Only a folder that isn't on the desk costs a long trip, so it matters which one goes down.", c: "A program only knows virtual addresses. The page table says where each page lies, and the TLB keeps its last answers. If a page isn't in RAM, the program must wait: a page fault. So it matters which page is evicted." },
    quiz: { q: { e: "In the morning, Mia's desk is empty and has 3 places. 100 people call, but only about sheets from the same 3 folders. How many trips to the cellar?", c: "This program translates 1,000 addresses, all in the same 3 pages. None is loaded yet, and 3 frames are free. How many page faults?" },
      opts: [{ e: "3: one for each folder", c: "3: one for each page" }, { e: "About 33: every third time", c: "About 333: every third time" }, { e: "100: one for each question", c: "1,000: one for each address" }], a: 0,
      why: { e: "Mia fetches each folder once. Then it stays on the desk, because all three fit. The number of questions doesn't matter, only how many folders are needed at the same time. With a fourth folder, she would have to run to the cellar again and again.", c: "Each page is loaded once. Then it stays, because all three fit. The number of addresses doesn't matter, only how many pages are in use at the same time. If they don't all fit, the page faults start again." } },
    start: S(),
    inputs: [
      { k: "rule", n: { e: "Who goes down", c: "Replacement" }, t: "pick", opts: [["fifo", { e: "Here longest", c: "FIFO" }], ["lru", { e: "Unused longest", c: "LRU" }]] },
      { k: "frames", n: { e: "Places on the desk", c: "Frames of RAM" }, t: "range", min: 2, max: 4, step: 1 },
      { k: "refs", n: { e: "Sheets they ask for", c: "Addresses (hex digits)" }, t: "list", max: 56 },
    ],
    check: ({ refs }) => !Array.isArray(refs) || !refs.length || refs.length > 14 || refs.some(x => !Number.isInteger(x) || x < 0 || x > 59) ? "Give 1 to 14 whole numbers from 0 to 59. The first digit is the folder, the second is the sheet in it." : "",
    turn: { inp: S({ refs: [12, 45, 18, 33, 14, 50, 41] }), e: "Other sheets this time. How far does Mia go each time, and which folder has to go down?", c: "Other addresses this time. Where is each page found, and which one is evicted?" },
    tries: [
      { n: { e: "Send down what nobody used", c: "The same with LRU" }, inp: S({ rule: "lru" }) },
      { n: { e: "More places, more trips?", c: "Belady's anomaly" }, inp: S({ frames: 4, refs: [10, 20, 30, 40, 11, 21, 50, 12, 22, 31, 41, 51] }) },
      { n: { e: "Four folders, three places", c: "Thrashing" }, inp: S({ rule: "lru", refs: [10, 20, 30, 40, 11, 21, 31, 41] }) },
    ],
    random(r) { const n = k => Math.floor(r() * k), few = 3 + n(3); return { rule: r() < .5 ? "fifo" : "lru", frames: 2 + n(3), refs: Array.from({ length: 6 + n(5) }, () => 10 * n(few) + n(10)) }; },
    hint: { e: "Press any folder. Then someone asks for a sheet from it.", c: "Press a page to use an address in it." },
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
      const { rule, frames, refs } = inp, s = { free: [0, 1, 2, 3].slice(0, frames), table: [], tlb: [], lines: [null, null], phys: [], log: [], gone: [], lastUse: {}, cur: null, at: "", out: null, n: 0, asked: [] };
      add(null, s, `The desk has ${frames} empty places. The list on the wall says where each folder is, and Mia's note has room for two. Whoever calls only says a sheet number: under the phone you see which one comes next.`, `${frames} free frames, and both tables are empty. ${c("table")} has room for every page, ${c("tlb")} only for two. The program only knows virtual addresses: under the CPU you see which one comes next.`);
      for (const r of refs) { const p = Math.floor(r / 10); access(s, p, r % 10, add, inp); s.lastUse[p] = s.n; }
      const n = s.log.filter(k => k === "disk").length, o = trips(refs, frames, rule === "lru" ? "fifo" : "lru"), less = frames > 2 ? trips(refs, frames - 1, rule) : null; s.at = "end";
      const odd = less !== null && less < n;
      add(null, s, `Mia went to the cellar ${times(n)}. ${odd ? `With one place <b>less</b> it would have been only ${less}! More room usually helps, but not always with this rule.` : o === n ? "The other rule would need just as many trips here." : `With the rule "${rule === "lru" ? "here longest" : "unused longest"}" it would have been ${o}.`}`,
        `${n} page fault${n === 1 ? "" : "s"}. ${odd ? `With <b>fewer</b> frames, ${frames - 1}, FIFO has only ${less}: that's <b>Belady's anomaly</b>, and LRU never has it.` : `${rule === "lru" ? "FIFO" : "LRU"} has ${o === n ? "just as many" : o} on the same addresses.`}`);
      return outOf(s);
    },
    act(s, k, add, inp, o) { const p = +k, off = (s.n * 7 + 3) % 10; const pre = o && o.skipped && s.n <= inp.refs.length ? "The example was played to its end first. " : ""; s.lastUse[s.cur.page] = s.n; access(s, p, off, add, inp, pre); },
    acts: () => [],
    tap: k => ({ act: k }),
    draw(s, { inp, code }) {
      const u = s.cur, at = s.at, now = u && at !== "end" ? u.page : -1, f = u && u.frame !== null ? u.frame : u ? "?" : "", place = f === "" || f === "?" ? "" : "ok", n = s.log.filter(k => k === "disk").length, N = inp.frames, H = code ? { desk: 118, low: 196, h: 220 } : { desk: 122, low: 224, h: 266 };
      // on the desk every folder has its place, in the cellar too: so a folder glides from one to the other
      const X = i => 180 + (i - (N - 1) / 2) * 86, folder = p => { const at0 = get(s.table, p), up = at0 !== null; return { k: "p" + p, ...(code ? { box: true, bw: 53 } : { pic: "folder", pw: 40 }), x: up ? X(at0) : code ? 31 + p * 59.6 : 26 + p * 52, y: up ? H.desk : H.low, v: (code ? "page " : "folder ") + p, sub: up ? (code ? "frame " : "place ") + at0 : "", tap: "" + p, lbl: code ? `Page ${p}, ${up ? "in frame " + at0 : "on disk"}. Press to use an address in it` : `Folder ${p}, ${up ? "on place " + at0 : "in the cellar"}. Press to ask for a sheet from it`, cls: p === now ? (up ? "ok" : "wait") : p === s.out ? "on" : up ? "seen" : "" }; };
      const nx = inp.refs[s.n], soon = nx === undefined ? "" : `next: ${code ? hex(Math.floor(nx / 10), nx % 10) : nx}`;   // so that you can say where it is before it happens
      const line = i => { const e = code ? s.tlb[i] : s.tlb.find(x => x[0] === s.lines[i]); return { k: e ? "t" + e[0] : "t-" + i, x: 272, y: 19 + i * 38, box: true, bw: 152, v: e ? (code ? `page ${e[0]}: frame ${e[1]}` : `folder ${e[0]}: place ${e[1]}`) : "", cls: e && e[0] === now && at !== "disk" ? "on" : "" }; };
      const wall = (y, v) => [[{ k: "l" + y, x: 2, y, hide: true }, { k: "r" + y, x: 358, y, hide: true }], { a: "l" + y, b: "r" + y, v }], w1 = wall(88, code ? "RAM" : "the desk"), w2 = wall(code ? 164 : 190, code ? "disk" : "the cellar");
      return [
        { t: "graph", h: H.h, mw: 480, cap: code ? (u ? `virtual ${hex(u.page, u.off)} becomes physical ${place ? hex(f, u.off) : "?"}` : "virtual address becomes physical address") : "", alt: code ? "The TLB, the pages in RAM and the pages on disk" : "Mia with her note, the folders on the desk and the folders in the cellar",
          nodes: [...w1[0], ...w2[0], ...(code ? [{ k: "cpu", x: 40, y: 30, pic: "chip", pw: 44, v: u ? hex(u.page, u.off) : "CPU", sub: soon }, { k: "tlb", x: 140, y: 38, box: true, bw: 46, v: "tlb", cls: at === "tlb" ? "on" : "" }] : [{ k: "ph", x: 34, y: 28, pic: "phone", pw: 44, v: u ? `sheet ${u.page * 10 + u.off}?` : "phone", sub: soon }, { k: "mia", x: at === "disk" ? 336 : 98, y: at === "disk" ? H.low : 28, pic: "woman", pw: 44, v: "Mia" }, { k: "note", x: 160, y: 28, pic: "paper", pw: 44, v: "note", cls: at === "tlb" ? "on" : "" }]),
            line(0), line(1), ...Array.from({ length: N }, (_, i) => i).filter(i => !s.table.some(x => x[1] === i)).map(i => ({ k: "e" + i, box: true, bw: code ? 53 : 40, x: X(i), y: H.desk + (code ? 0 : 3), v: code ? "free" : "", sub: (code ? "frame " : "place ") + i })), ...[0, 1, 2, 3, 4, 5].map(folder)],
          edges: [w1[1], w2[1]] },
        { t: "grid", cap: code ? "table: page to frame (– is on disk)" : "The list: each folder and its place (– is the cellar)", cols: [0, 1, 2, 3, 4, 5], cells: [[0, 1, 2, 3, 4, 5].map(p => { const x = get(s.table, p); return { v: x === null ? "–" : x, cls: p === now && at !== "tlb" ? (at === "disk" ? "wait" : "on") : x === null ? "" : "seen" }; })] },
        { t: "cells", more: true, cap: u ? (code ? "Only the page number is replaced" : `Asked for: sheet ${u.page * 10 + u.off}`) : code ? "Only the page number is replaced" : "Asked for", items: [{ k: "p", v: u ? u.page : "", sub: code ? "page" : "folder", cls: u ? "on" : "dim" }, { k: "o", v: u ? u.off : "", sub: code ? "offset" : "sheet", cls: u ? "" : "dim" }, { k: "a", v: "→", sub: "" }, { k: "f", v: f, sub: code ? "frame" : "place", cls: u ? place || "wait" : "dim" }, { k: "o2", v: u ? u.off : "", sub: code ? "offset" : "sheet", cls: u ? "" : "dim" }] },
        { t: "vars", more: true, cap: code ? "so far" : "So far", items: [[code ? "page faults" : "cellar trips", n, at === "disk" ? "on" : ""], [code ? "evicted next" : "goes down next", s.free.length || !s.table.length ? "none" : at === "disk" ? "?" : s.table[0][0]]] },
      ];
    },
    goals: [
      { n: { e: "Three times in a row: not on the note, but no trip to the cellar either", c: "Three TLB misses in a row without a page fault" },
        hint: { e: "Three folders lie on the desk, but the note only has room for two. Which one isn't on the note?", c: "Three pages are in RAM, but the TLB holds two. Which one isn't in it?" }, how: { e: "Folders 0, 4 and 2 lie on the desk. Somebody asks for them one after the other. The note only knows the last two, so the third is never on it, but always on the list.", c: "Pages 0, 4 and 2 are in RAM and are used in turn. The TLB only keeps the last two, so the next one is never in it. But the page table always has it." },
        ok: x => x.acts.length > 2 && x.s.log.slice(-3).join() === "table,table,table", by: { acts: ["0", "4", "2"] } },
      { n: { e: "Three places or more: ask so that Mia runs to the cellar five times in a row", c: "3 or more frames: cause five page faults in a row (thrashing)" },
        hint: { e: "Each time, one folder has to go down. What if somebody asks for exactly that one next?", c: "Each time, one page is evicted. What if the next address is in exactly that page?" }, how: { e: "Each time, it asks for a folder that isn't on the desk, mostly the one that has just gone down. Four folders take turns on three places, so each one is missing when it's needed.", c: "Four pages take turns in three frames, and FIFO always evicts the one that is needed next. So every access is a page fault: thrashing." },
        ok: x => x.inp.frames > 2 && x.acts.length > 4 && x.s.log.slice(-5).every(k => k === "disk"), by: { acts: ["1", "0", "4", "2", "1"] } },
      { n: { e: "The seven questions of the example with only four trips, and still three places", c: "The example's addresses with only 4 page faults and still 3 frames" },
        hint: { e: "Look at \"Who goes down\". Folder 2 had to go, although it was needed again right away.", c: "Look at \"Replacement\". Page 2 was evicted, although it was needed again right away." }, how: { e: "With \"Unused longest\", folder 3 goes down instead of folder 2, because 2 was used a moment ago. Folder 2 is needed again at the end, and now it's still on the desk.", c: "LRU evicts page 3 instead of page 2, because page 2 was used more recently. So the last address, 0x24, is no page fault." },
        ok: x => x.end && x.inp.frames === 3 && !x.acts.length && x.inp.refs.join() === REFS.join() && x.result[1] === 4, by: { inp: S({ rule: "lru" }) } },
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
  const FILES = { note: { e: "Note", c: "note.txt", se: "open to you", sc: "you may read", pic: "paper" }, pay: { e: "Pay list", c: "pay.txt", se: "staff only", sc: "owner only", pic: "money" }, map: { e: "Old map", c: "map.txt", se: "nobody has it", sc: "doesn't exist", pic: "map" } };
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
    slip(s, F.e.toLowerCase() + "?", "open()", f);
    add(L.concat(3, 4), s, first ? `You want ${the(f)}, but it lies in the store room, and only the clerk may go in there. So you fill in a slip and hand it over the counter.` : `You hand in a slip for ${the(f)}. The clerk checks first whether you may have it.`,
      first ? `A program can't touch the disk. ${c("os.open")} makes a <b>system call</b>: the CPU switches from user mode to kernel mode, and the kernel goes on from there.` : `${c(`os.open("${F.c}", ...)`)} enters kernel mode. The kernel checks everything before it does anything.`);
    let fd = 3; while (s.tk.some(t => t.fd === fd)) fd++;
    const no = fd >= MAX ? "full" : f === "note" ? "" : f, le = "Open " + the(f) + ": ", lc = `open("${F.c}", O_RDONLY) = `;
    if (no) {
      const N = { full: ["too many tickets", "EMFILE", `"You already hold three tickets. Give one back first." The clerk says so before even looking for ${the(f)}.`, `${c("-1 EMFILE")}: too many open files. This process has every descriptor it may have, so even an allowed file fails. Call ${c("close()")} first.`],
        pay: ["staff only", "EACCES", "The clerk checks the rules: staff only. You get no ticket, and without a ticket you can't ask for a single page.", `The kernel compares the file's permissions with the user who runs the program. It returns ${c("-1 EACCES")}, and Python raises ${c("PermissionError")}.`],
        map: ["not here", "ENOENT", "The clerk looks for it, but there's no such thing in the store. That's a different \"no\" from \"staff only\", so read the answer.", `${c("-1 ENOENT")}: no such file. The number says why it failed, and Python turns it into ${c("FileNotFoundError")}.`] }[no];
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
    slip(s, pg(z) + "?", "read()", "note");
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
    aim: { e: "See why a program has to ask the kernel, and why one big request beats many small ones.", c: "See what a system call is, and why a buffer saves most of them." },
    link: { e: "You are the program, the clerk is the kernel. A slip is a system call, the ticket is a file descriptor, and your desk is a buffer. More pages with each slip means fewer calls.", c: "A system call goes from user mode into the kernel and back. One <code>read</code> fills a buffer with many bytes, so the next bytes need no call." },
    story: { e: "Old papers lie in a store room that only the clerk may enter. For everything you want, you hand a <b>slip</b> over the counter.", c: "A program in user mode can't touch the disk. For everything it wants from a file, it asks the <b>kernel</b>: with a <b>system call</b>." },
    task: { e: "Find out when you need a slip, and how many it takes to read the whole note.", c: "Find out when a system call is needed, and how many it takes to read the whole file." },
    press: { e: "Press the note, then Next page: which pages cost a slip? Then ask for the pay list, or climb over the counter.", c: "Press a file, then next_byte(): which bytes cost a system call? Then try to touch the disk yourself." },
    watch: { e: "The counter. For which pages does a slip go over it, and for which does nothing cross?", c: "The border between program and kernel. For which bytes does something cross it, and for which not?" },
    got: { e: "Each slip costs a trip, however much it asks for. Ask for several pages at once and keep them on your desk, and you read the same note with fewer trips.", c: "Every system call costs a way into the kernel and back, however little it moves. A buffer gets a larger piece at once and serves the next bytes from the program's own memory: the same data, fewer calls." },
    quiz: { q: { e: "Somebody reads a note of 100 pages, but the clerk gets only 6 slips. How can that be?", c: "A program reads a file with 1,000 lines, line by line. strace shows only 4 read calls. How can that be?" },
      opts: [{ e: "They went into the store room themselves", c: "It reads from the disk without the kernel" }, { e: "They asked for many pages with each slip", c: "Each call filled a buffer with many lines" }, { e: "Slips for single pages aren't counted", c: "strace only shows the calls that are slow" }], a: 1,
      why: { e: "With 34 pages on each slip, 3 slips bring the whole note. Most pages are then read from their own desk, without a slip. The other 3 slips are to get the ticket, to find out that nothing is left, and to give the ticket back.", c: "Each read brings a block with many lines. The next lines come out of the buffer, in the program's own memory, and that needs no system call. Reading a file line by line in Python works like this." } },
    start: { msg: "HELLO", size: 2 },
    inputs: [
      { k: "size", n: { e: "Pages you ask for at once", c: "size" }, t: "range", min: 1, max: 8, fmt: (v, code) => code ? by(v) : pg(v) },
      { k: "msg", n: { e: "What the note says", c: "Text in note.txt" }, t: "text", max: 8 },
    ],
    fix: i => { i.msg = i.msg.trim().toUpperCase(); return i; },
    check: ({ msg }) => /^[A-Z0-9]{1,8}$/.test(msg) ? "" : "Write 1 to 8 letters or digits, without spaces.",
    turn: { inp: { msg: "SUNDAY", size: 4 }, e: "Another note, and you ask for 4 pages with each slip. How many slips does it take now?", c: "Another text, and size = 4. How many system calls does it take now?" },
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
      add(null, s, `You want to read the note in the store room. It has one big letter on each page. You ask for ${pg(z)} with each slip.`, `The program runs in user mode. Files, disk and network can only be reached through the kernel. Here, ${c("size = " + z)}.`);
      open(s, "note", add, inp, [18]);
      let text = "", ch; while ((ch = next(s, add, inp, [19], [20]))) text += ch;
      close(s, add, [19, 21]);
      const one = cost(n, 1), big = cost(n, 8); s.msg = null;
      add([22], s, `You read ${pg(n)} with <b>${sl(s.slips)}</b>: one to begin, ${s.slips - 2} to ask for pages, one to give the ticket back. ${z === 1 ? `With 8 at once it's ${big}.` : `One page at a time, it's ${one}.`}`,
        `${by(n)} with <b>${s.slips} system calls</b>. ${z === 1 ? `With size 8 it's ${big}` : `With size 1 it's ${one}`}${one === big ? "." : ": the same data, but another number of crossings."}`,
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
      const r = top(s) || s.old, T = [...inp.msg], K = s.mode === "kernel", v = x => code ? x.c : x.e, t = r && s.tk.find(x => x.fd === r.fd), P = code ? { h: 194, line: 124, up: 60, dn: 128, you: 38, clerk: 208, x: 312, y: Y, mid: 97 } : { h: 152, line: 110, up: 40, dn: 114, you: 27, clerk: 193, x: 270, y: { note: 26, pay: 76, map: 126 }, mid: 76 };
      return [
        { t: "graph", h: P.h, mw: 500, cap: (code ? "System calls so far: " : "Slips so far: ") + s.slips, alt: code ? "The program, the kernel and three files" : "You, the clerk at the counter, and three papers in the store room", nodes: [
          { k: "up", x: P.line, y: 4, hide: true }, { k: "dn", x: P.line, y: P.up, hide: true }, { k: "up2", x: P.line, y: P.dn, hide: true }, { k: "dn2", x: P.line, y: P.h - 4, hide: true },
          { k: "you", x: P.you, y: P.mid, ...(code ? { box: true, bw: 70 } : { pic: "person", pw: 46 }), v: code ? "program" : "You", sub: s.dead ? (code ? "killed" : "thrown out") : code ? "user mode" : "", cls: s.dead ? "bad" : K ? "" : "on" },
          { k: "clerk", x: P.clerk, y: P.mid, ...(code ? { box: true } : { pic: "counter", pw: 46 }), v: code ? "kernel" : "Clerk", sub: code ? "kernel mode" : "", cls: K ? "on" : "" },
          ...Object.keys(FILES).map(f => ({ k: f, x: P.x, y: P.y[f], ...(code ? { box: true, bw: 84 } : { pic: FILES[f].pic, pw: 40, lab: "right" }), v: v(FILES[f]), sub: code ? FILES[f].sc : FILES[f].se, tap: "open:" + f, lbl: `${code ? "Open" : "Ask for"} ${v(FILES[f])}, ${code ? FILES[f].sc : FILES[f].se}`, cls: s.at === f ? "on" : "" })) ],
          edges: [{ a: "up", b: "dn", v: code ? "system call" : "counter" }, { a: "up2", b: "dn2" }, ...Object.keys(FILES).map(f => ({ a: "clerk", b: f, cls: s.at === f ? "on" : "" }))],
          msgs: s.msg ? [{ k: s.msg.k, a: s.msg.a, b: s.msg.b, v: v(s.msg), cls: s.msg.cls, stop: .5 }] : [] },
        { t: "cells", cap: t ? (code ? `note.txt through fd ${t.fd}, offset ${t.pos}` : `The note (ticket ${t.fd}, bookmark at ${t.pos >= T.length ? "the end" : "page " + (t.pos + 1)})`) : code ? "note.txt: not open" : "The note, page by page", items: T.map((ch, i) => { const use = r && i < r.used, d = r && !use && i < r.used + r.buf; return { v: use || d ? ch : "?", sub: use ? (code ? "used" : "read") : d ? (code ? "buf" : "desk") : code ? "disk" : "store", cls: use ? "seen" : d ? "wait" : "dim" }; }) },
        { t: "vars", more: true, items: [[code ? "open fds" : "Your tickets", s.tk.map(t => code ? `${t.fd} (offset ${t.pos})` : `${t.fd} (${t.pos >= T.length ? "at the end" : "page " + (t.pos + 1) + " next"})`).join(", ") || "none"]] },
        { t: "lines", more: true, cap: code ? "What strace would show" : "The clerk's notebook", items: s.log.map((x, i) => ({ k: "l" + i, v: `${v(x)}`, cls: x.cls || "" })).slice(-4), empty: code ? "no calls yet" : "nothing yet" },
      ];
    },
    goals: [
      { n: { e: "Read a note of 6 pages or more to its end with only 4 slips", c: "Read 6 bytes or more to the end with only 4 system calls" },
        hint: { e: "Three slips go for the ticket, for finding the end and for giving it back. How many are left for pages?", c: "open, the empty read at the end and close are always needed. How many calls are left for the data?" }, how: { e: "It asks for 6 pages at once, so a single slip brings the whole word PICNIC. The other 3 slips are for the ticket, for finding the end and for giving the ticket back.", c: "With <code>size = 6</code>, one <code>read</code> brings all 6 bytes. The other three calls are <code>open</code>, the empty <code>read</code> and <code>close</code>." },
        ok: x => x.end && !x.acts.length && x.inp.msg.length >= 6 && x.s.slips === 4, by: { inp: { msg: "PICNIC", size: 6 } } },
      { n: { e: "Get a \"no\" for the note, although you may read it", c: "Make open() fail for note.txt, although you may read it" },
        hint: { e: "Ask for the note again and again without giving a ticket back. When does the clerk have enough?", c: "Open the file again and again without close(). How many descriptors may this process have?" }, how: { e: "It asks for the note four times and never gives a ticket back. You may hold only 3 tickets, so the fourth time the clerk says no.", c: "It opens <code>note.txt</code> four times without <code>close()</code>. Descriptors 3, 4 and 5 are in use, so the fourth call fails with <code>EMFILE</code>." },
        ok: x => x.s.no.includes("full:note"), by: { acts: ["open:note", "open:note", "open:note", "open:note"] } },
      { n: { e: "Hold two tickets that are at different places in the note", c: "Have two open descriptors with different offsets" },
        hint: { e: "Each ticket has its own bookmark. What must you do before you ask for the second ticket?", c: "Each open has its own offset. What moves it?" }, how: { e: "You get a ticket and take a page, so its bookmark moves on. The second ticket for the same note is new, so its bookmark is at page 1.", c: "<code>next_byte()</code> moves the offset of descriptor 3. Then the same file is opened again, and descriptor 4 starts at offset 0." },
        ok: x => new Set(x.s.tk.map(t => t.pos)).size > 1, by: { acts: ["open:note", "next", "open:note"] } },
    ],
    think: ["When something is slow, count <b>how often</b> you cross over, not only how much you carry. Many tiny trips cost more than one big one.", "Collect small pieces on your side and send them together. That's a <b>buffer</b>.", "Read every answer: it can be less than you asked for, or a \"no\" with a reason.", "Give back what you opened. Forgotten tickets do no harm at first, until there are none left."],
    life: ["Python's <code>open()</code> collects text in a buffer, and so does <code>print()</code> when its output goes into a file. So there are far fewer system calls than calls in your code.", "Many websites have crashed with \"too many open files\", because connections or files were never closed.", "When an app on your phone wants the camera, it has to ask the system too. The system checks whether you allowed it."],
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
  const all = n => n === 2 ? "both" : "all " + n, FRIENDS = ["man", "woman", "worker", "oldman", "oldwoman", "boss"];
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
  // the start and the end speak about the way that was chosen
  const SAY = {
    block: { task: { e: "Find out which rod can wake you each time, and which fish have to wait.", c: "Find out which socket can wake the thread each time, and whose data has to wait." },
      watch: { e: "The other rods while you sleep by one of them. How long does a fish hang there?", c: "The other sockets while the thread sleeps in one <code>recv()</code>. How long does their data wait?" },
      got: { e: "Whoever sleeps by one rod only notices that one. All other fish have to wait, even if they came first. What you need is something that wakes you for any rod, like a bell on each of them.", c: "A blocking <code>recv()</code> waits for its own socket only. The data on all the others has to wait, even if it came first. What the thread needs is a way to wait for all of them at once." } },
    thread: { task: { e: "Find out who wakes up each time, and how many people this way needs.", c: "Find out which threads wake up each time, and how many this model needs." },
      watch: { e: "The friends. How many of them only sleep, and how many have something to do?", c: "The threads. How many of them only sleep, and how many have something to do?" },
      got: { e: "A friend for each rod is easy, and no fish has to wait. But friends at quiet rods only sleep, and ten thousand rods would need ten thousand of them.", c: "A thread for each socket is easy to write, and no data has to wait. But threads on quiet sockets only sleep, and each one keeps a stack in memory. Ten thousand connections would need ten thousand threads." } },
    poll: { task: { e: "Find out how many of your looks are for nothing.", c: "Find out how many of the <code>recv()</code> calls find nothing." },
      watch: { e: "Your rounds. How often do you look at a rod where nothing has happened?", c: "The rounds of the loop. How often does it ask a socket that has nothing?" },
      got: { e: "If you keep walking, you miss no fish. But you look at quiet rods again and again, and you never rest. It's better to be called: a bell says when there is something, and where.", c: "A loop of non-blocking calls misses nothing. But it asks quiet sockets again and again, and it never sleeps. It's better to let the kernel say when there is something, and where." } },
    epoll: { task: { e: "Find out what wakes you up each time, and which rods you go to.", c: "Find out what wakes the thread each time, and which sockets it reads from." },
      watch: { e: "Your way after a bell has rung. Which rods do you go to, and which not?", c: "What happens after <code>sel.select()</code> returns. Which sockets are read, and which are not?" },
      got: { e: "With a bell on every rod, one person can look after all of them: asleep while nothing happens, and awake only for rods with a fish. The work grows with the fish, not with the rods.", c: "One call waits for all sockets at once and returns only the ready ones. So one thread can look after thousands of quiet connections. The work grows with the data, not with the number of sockets." } },
    uring: { task: { e: "Find out what is left for you to do when a fish bites.", c: "Find out what is left for the thread to do when data arrives." },
      watch: { e: "The basket. Who puts the fish into it, and when do you look up from your book?", c: "The ring. Who puts the data into it, and when does the thread wake up?" },
      got: { e: "With a bell, you still have to go and pull the fish out. A motor does that for you: when you look up from your book, the fish is in the basket already. You only said beforehand what you want.", c: "With epoll, the thread still has to read the data itself. With io_uring, it hands in the reads beforehand, and the kernel does them. When the thread wakes up, the data is in its memory already." } },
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
        `${C0}Data arrives on ${socks(bites)}. ${{ block: bites.includes(sat) ? `The thread sleeps in ${c(`s${sat + 1}.recv()`)}, so the kernel wakes it.` : `But the thread sleeps inside ${c(`s${sat + 1}.recv()`)}, and nothing else can wake it.`, thread: `The kernel wakes only ${bites.length > 1 ? "the threads that sleep" : "the thread that sleeps"} on ${bites.length > 1 ? "them" : "it"}.`, poll: minute ? "The loop is about to start again from the first socket." : "Nobody tells the loop. It finds out on its next round.", epoll: `The kernel puts ${bites.length > 1 ? "them" : "it"} on the ready list, and ${c("sel.select()")} returns.`, uring: `The read for ${bites.length > 1 ? "each of them" : "it"} was handed in before, so the kernel copies the data straight away.` }[way]}`,
        way === "block" && s.t === 1 && !bites.includes(sat) ? once("where", { q: { e: `${many(n, "rod")}, one person. You sit down by rod 1 and close your eyes until it moves. Now a fish bites somewhere else. When do you take care of it?`, c: `One thread sleeps in ${c("s1.recv()")}. Now data arrives on another socket. When will it be read?` }, opts: [{ e: "At once, when I hear it", c: "At once: any data wakes the thread" }, { e: "After about a minute", c: "On the next tick" }, { e: "Only after rod 1 had a fish", c: "Only after s1 got data" }], a: 2, why: { e: "You chose to wait for one rod, so nothing else can wake you. If rod 1 stays quiet, all the other fish wait.", c: "A blocking recv() waits for one socket. The thread doesn't even know that others have data." } }) : null);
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
      return add(null, s, `${E0}Nothing bites. ${{ block: left.length ? `You sleep by rod ${w.at + 1}, although ${left.length > 1 ? "fish wait" : "a fish waits"} at ${rods(left)}.` : `You sleep by rod ${w.at + 1}, and no fish is waiting.`, thread: `The friends sleep. They cost no effort, but each of them needs a chair and a lunch.`, epoll: "You sleep, and you know that a bell will wake you. No walking, no looking.", uring: "You read your book. Your list of wishes is still with the motors." }[way]}`,
        `${C0}No data. ${{ block: `The thread stays asleep in ${c(`s${w.at + 1}.recv()`)}${left.length ? `, while ${socks(left)} ${left.length > 1 ? "have" : "has"} data` : ""}.`, thread: `${n} threads sleep. That takes no CPU time, but each one keeps its own stack in memory.`, epoll: `The thread sleeps in ${c("sel.select()")} and uses no CPU, however many sockets are registered.`, uring: `The thread sleeps in ${c("submit_and_wait()")}. The reads are already with the kernel.` }[way]}`,
        way === "epoll" && s.ev.length > 1 || way === "epoll" && !s.asked.includes("bell") ? once("quiet", { q: { e: `In the next minute, nothing bites at any of the ${n} rods. What does that minute cost you?`, c: `On the next tick, no data arrives on any of the ${n} sockets. What does the thread do?` }, opts: [{ e: `${n} looks, one for each rod`, c: `${n} calls of recv(), one for each socket` }, { e: "One look, at rod 1", c: "One recv(), on s1" }, { e: "Nothing, you sleep on", c: "Nothing, it sleeps on" }], a: 2, why: { e: "No bell rings, so there is nothing to look at. You can be sure of that without getting up.", c: "sel.select() returns only when a socket has data. Until then the thread uses no CPU." } }) : null);
    }
    const rest = took.slice(1), again = s.asked.includes("long"), idle = n - took.length; if (!again && way !== "block") s.asked.push("long");
    if (way === "block") return add(took.flatMap(() => [5, 3, 4]), s, `You take the fish from rod ${took[0] + 1}${rest.length ? `, then ${rest.length > 1 ? "those" : "the one"} that waited at ${rods(rest)}` : " and move on"}. Now you sit by <b>rod ${w.at + 1}</b>${left.length ? ` and sleep, although there's a fish at ${rods(left)}` : ""}.`,
      `${c("recv")} returns for ${c("s" + (took[0] + 1))}. ${rest.length ? `${socks(rest)} had data already, so ${rest.length > 1 ? "those calls return" : "that call returns"} at once. ` : ""}Now the thread sleeps in ${c(`s${w.at + 1}.recv()`)}${left.length ? `, although ${socks(left)} ${left.length > 1 ? "have" : "has"} data` : ""}.`,
      left.length ? once("stuck", { q: { e: `Your rod moves at last. You take its fish and go on from rod to rod, in order. Where do you fall asleep again?`, c: `${c(`s${sat + 1}.recv()`)} returns, and the loop goes on in order. In which recv() does it sleep next?` }, ...(() => { const o = [...new Set([w.at, left[0], sat, (w.at + 1) % n, (w.at + 2) % n])].slice(0, 3).sort((a, b) => a - b); return { opts: o.map(i => ({ e: "By rod " + (i + 1), c: `s${i + 1}.recv()` })), a: o.indexOf(w.at) }; })(), why: { e: `The next rod without a fish stops you. Everything behind it has to wait again.`, c: "The first socket without data blocks the loop. Whatever is ready behind it stays unread." } }) : null);
    if (way === "thread") return add(took.flatMap(() => [3, 4]), s, again ? `${took.length > 1 ? `The friends at ${rods(took)} are awake and take their fish` : `Only the friend at ${rods(took)} is awake and takes the fish`}. ${idle ? `The other ${idle === 1 ? "one sleeps" : idle + " sleep"} on.` : "This time all of them were needed."}` : `${took.length > 1 ? `The friends at ${rods(took)} take their fish, all at the same moment.` : `The friend at ${rods(took)} takes ${got > 1 ? "them" : "it"}.`} No fish waits. But you need as many people as rods.`, again ? `${took.length > 1 ? `${took.length} threads handle` : "One thread handles"} the data, and ${idle ? `${idle} ${idle > 1 ? "stay" : "stays"} asleep in ${c("recv()")}` : "none is left asleep"}. No data has to wait.` : `${many(took.length, "thread")} returned from ${c("recv")} and ${took.length > 1 ? "handle" : "handles"} the data. Simple code, but ${n} sockets need ${n} threads. Ten thousand would need ten thousand.`);
    if (way === "epoll") return add([6].concat(took.flatMap(() => [7, 8])), s, again ? `Straight to ${rods(took)}, and back to your chair. ${idle ? "Not one step to a rod without a fish." : "This time every rod had something."}` : `You walk straight to ${rods(took)}${nil ? ` and leave the other ${nil === 1 ? "one" : nil} alone` : ""}. ${got > took.length ? "You take everything that hangs there. " : ""}Then you sit down again and wait for the next bell, whichever it is.`, again ? `${c("sel.select()")} names ${socks(took)}: ${many(took.length, c("recv()") + " call")}, and ${took.length > 1 ? "each finds" : "it finds"} data. Then the loop waits for ${all(n)} again.` : `${c("sel.select()")} returns ${took.length === n ? "all of them" : `only ${socks(took)}`}, so ${took.length > 1 ? `each ${c("recv")} finds` : `${c("recv")} finds`} data at once. Then back to ${c("sel.select()")}, for ${all(n)} sockets at the same time.`,
      once("bell", { q: { e: `A bell wakes you up. How many of the ${n} rods do you go to?`, c: `${c("sel.select()")} returns. On how many of the ${n} sockets does the loop call recv()?` }, opts: [n === 2 ? "Both" : `All ${n}`, took.length === n ? "None" : `${took.length}`, took.length === n - 1 ? "None" : `${n - 1}`].filter((x, i, L) => L.indexOf(x) === i), a: took.length === n ? 0 : 1, why: { e: "The bells tell you which rods have a fish. So the effort grows with the fish, not with the rods.", c: "epoll hands over only the ready ones. The older system calls select() and poll() make the kernel look through the whole list each time." } }));
    add([6].concat(took.flatMap(() => [7, 8])), s, again ? `${fishes(got)} ${got > 1 ? "lie" : "lies"} in the basket already. You empty it and give the ${took.length > 1 ? "motors their wish" : "motor its wish"} again.` : `The motor has already pulled ${got > 1 ? "the fish" : "it"} into the basket next to you. You only empty the basket, and never walk to a rod.`, again ? `The data of ${socks(took)} is in the result. ${c("prep_recv")} notes the next read, and it goes to the kernel with the next call.` : `The result comes with the data in it: no ${c("recv")} afterwards. With epoll you hear "you can read now", here you hear "<b>it has been read</b>".`,
      once("ring", { q: { e: "You look up from your book. What do you still have to do?", c: "submit_and_wait() returns. What does the program still have to do to get the data?" }, opts: [{ e: "Go to the rod and pull the fish out", c: "Call recv() on that socket" }, { e: "Ask every rod whether it's ready", c: "Call select() first" }, { e: "Only empty the basket", c: "Nothing: the data is in the result" }], a: 2, why: { e: "A bell says \"you can come now\". A motor says \"it's done\". That saves a walk.", c: "epoll reports readiness, io_uring reports completion: the kernel has copied the data already." } }));
  }

  PLAY({
    id: "os.io",
    name: { e: "Many fishing rods, one person", c: "Blocking, non-blocking, epoll and io_uring" },
    aim: { e: "See how one person can look after many things without sitting by one or running around.", c: "See how one thread can wait for many sockets at once, and what each way of waiting costs." },
    link: ({ way }) => ({
      block: { e: "Each rod is a connection, and a fish is data that has arrived. Sitting by one rod is a blocking read: only data on that one connection can wake you.", c: "A blocking <code>recv()</code> sleeps until its own socket has data. Everything that arrives on other sockets waits meanwhile." },
      thread: { e: "Each rod is a connection, and a fish is data that has arrived. A friend for each rod is a thread for each connection: simple, but you need a lot of them.", c: "Each socket gets a thread of its own, which sleeps in its own <code>recv()</code>. That's simple, but every thread costs memory." },
      poll: { e: "Each rod is a connection, and a fish is data that has arrived. Walking round is polling: you ask every connection again and again, and mostly for nothing.", c: "Polling: no call ever sleeps, so the loop asks every socket again and again. Most of the answers are EAGAIN." },
      epoll: { e: "Each rod is a connection, and a fish is data that has arrived. The bells are epoll: one person, like one thread, sleeps until any of them rings.", c: "One call, <code>sel.select()</code>, waits for all sockets and returns the ones with data. On Linux, epoll does that. So one thread is enough." },
      uring: { e: "Each rod is a connection, and a fish is data that has arrived. The motors are io_uring: the system even does the reading for you.", c: "With io_uring, the program hands in its reads beforehand. The kernel does them and reports when the data is in memory." } })[way],
    story: { e: "Rods stand on a pier, and a fish can bite at any of them. It hangs there until somebody comes and takes it.", c: "Data can arrive on any of these <b>sockets</b>, at any time, and waits there until it is read. The program never knows where data comes next." },
    task: ({ way }) => SAY[way].task,
    press: { e: "Press a rod to make a fish bite there. Who wakes up, and which fish must wait?", c: "Press a socket to send it data. Which thread wakes up, and what has to wait?" },
    watch: ({ way }) => SAY[way].watch,
    got: ({ way }) => SAY[way].got,
    quiz: { q: { e: "50 rods have bells, and you finish one job before you start the next. At rod 2 you need ten minutes. Meanwhile, the bell at rod 9 rings. What about that fish?", c: "One thread serves 1,000 connections with epoll. One request needs 3 seconds of calculation. Meanwhile, data arrives on another connection. What happens to it?" },
      opts: [{ e: "The bell pulls it in for you", c: "epoll starts another thread for it" }, { e: "It can't happen: with bells, nobody waits", c: "The kernel answers it in the meantime" }, { e: "It waits until you're done at rod 2", c: "It waits until the thread is free" }], a: 2,
      why: { e: "A bell only tells you that there's something. The work is still yours, and you can only do one thing at a time. So with one person and many bells, every job must be short.", c: "epoll only says which sockets are ready. The same thread does the work, one job after the other. So on an event loop every job must be short, and long ones go to other threads or processes." } },
    start: { way: "epoll", n: 4, sched: [[1], [3], [], [0], [], [0, 2]] },
    inputs: [
      { k: "way", n: { e: "How to do it", c: "Model" }, t: "pick", opts: W5.map(k => [k, { e: k === "epoll" ? "Bells on all rods" : NM[k][0], c: NM[k][1] }]) },
      { k: "n", n: { e: "Rods", c: "Sockets" }, t: "num", min: 2, max: 6 },
    ],
    turn: { inp: { way: "epoll", n: 5, sched: [[], [0, 2, 3], [], [4], [1, 4]] }, e: "Now there are 5 rods with bells, and the day begins quietly. Which rods do you go to?", c: "Now there are 5 sockets, and nothing arrives at first. Which sockets does the loop read?" },
    tries: [
      { n: { e: "Sit by one rod", c: "A blocking recv()" }, inp: { way: "block", n: 4, sched: [[1], [3], [], [0], [], [0, 2]] } },
      { n: { e: "Rod 1 never moves", c: "s1 stays silent" }, inp: { way: "block", n: 4, sched: [[1], [2, 3], [1], [], [3]] } },
      { n: { e: "A friend for each rod", c: "A thread for each socket" }, inp: { way: "thread", n: 4, sched: [[1], [3], [], [0], [], [0, 2]] } },
      { n: { e: "Motors instead of bells", c: "io_uring" }, inp: { way: "uring", n: 4, sched: [[1], [3], [], [0], [], [0, 2]] } },
      { n: { e: "6 rods, a quiet day", c: "6 sockets, mostly idle" }, inp: { way: "poll", n: 6, sched: [[], [4], [], [], [1], []] } },
    ],
    random: r => ({ way: W5[Math.floor(r() * 5)], n: 2 + Math.floor(r() * 5), sched: Array.from({ length: 6 }, () => [0, 1, 2, 3, 4, 5].filter(() => r() < .2)) }),
    hint: { e: "Press any rod to make a fish bite there. All five ways always get the same fish, and the table compares them.", c: "Press a socket to send it data. All five models always get the same data, and the table compares them." },
    code: ({ way }) => SRC[way],
    run(inp, add) {
      const { way, n } = inp, s = { t: 0, all: Object.fromEntries(W5.map(k => [k, fresh(k, n)])), fresh: [], took: [], looks: [], asked: [], ev: [], cmp: false };
      add({ block: [3, 4], thread: [7, 8], poll: [2, 3], epoll: [2, 3, 4], uring: [3, 4] }[way], s, { block: "You sit down by rod 1, close your eyes and wait until it moves. Then you go on to the next one.", thread: `You bring friends: one for each of the ${n} rods. Each one sleeps until their own rod moves.`, poll: `You walk from rod to rod and look at each one, round after round. One round takes a minute.`, epoll: "You hang a bell on every rod, once. Then you can sleep in the middle, because any of them wakes you.", uring: "Every rod gets a motor. You hand in your wish beforehand: \"When a fish bites, pull it in and put it into my basket.\"" }[way],
        { block: `One thread, ${n} sockets. ${c("recv()")} puts the thread to sleep until data arrives on this one socket.`, thread: `One thread for each socket. Each of them sleeps in its own ${c("recv()")}.`, poll: `With ${c("setblocking(False)")}, ${c("recv()")} never sleeps. If there's no data, it fails at once with EAGAIN.`, epoll: `Each socket is registered once. From now on, a single call to ${c("sel.select()")} waits for all of them.`, uring: `${c("prep_recv")} writes down what the kernel should do: read from this socket when data comes. One call hands in the whole list.` }[way]);
      for (const B of inp.sched) event(s, inp, add, true, B.filter(i => i < n));
      const w = s.all[way], left = sum(w.fish); s.took = []; s.looks = []; s.cmp = true;
      add(null, s, `${{ block: w.waited ? `Sitting by one rod let fish wait for ${many(w.waited, "minute")} in all.` : left ? "You sleep by one rod, and at another one a fish hangs already." : "Sitting by one rod went well this time, but that was luck.", thread: `Friends are quick, but it takes ${n} of them.`, poll: `Walking round cost you ${many(w.empty, "look")} for nothing.`, epoll: `One person with bells was enough: no look for nothing, and no fish had to wait.${s.all.block.waited ? ` Sitting by one rod, the same fish would have waited ${many(s.all.block.waited, "minute")} in all.` : ""}`, uring: "With motors, no fish waits, and you don't even have to walk." }[way]}`,
        `${{ block: w.waited || left ? "A thread that sleeps on one socket leaves the others unread." : "Nothing had to wait this time, but that was luck.", thread: `Threads answer fast, at the price of ${n} stacks.`, poll: `${many(w.empty, "call")} came back with EAGAIN.`, epoll: `One thread, and it woke up only when there was data.${s.all.block.waited ? ` With a blocking loop, the same data would have waited ${many(s.all.block.waited, "tick")} in all.` : ""}`, uring: `One thread, nothing waits${w.got ? ", and fewer calls than with epoll" : ""}.` }[way]}`,
        { q: { e: "Now think of 10,000 rods, and most of them quiet. Which way still works well?", c: "Now think of 10,000 connections, most of them idle. Which model still works well?" }, opts: [{ e: "A friend for each rod", c: "One thread for each" }, { e: "Bells, and one person", c: "epoll with one thread" }, { e: "Walking round and looking", c: "Non-blocking calls in a loop" }], a: 1, why: { e: "10,000 friends need 10,000 chairs, and walking round is nearly always for nothing. With bells, only the rods with a fish cost you anything.", c: "Threads cost memory even when they sleep, and polling asks 10,000 times for nothing. epoll only costs work for the ready ones: this is how nginx and Node.js do it." } });
      return w.log;
    },
    acts: () => [{ k: "min", n: { e: "1 quiet minute", c: "1 quiet tick" }, ic: "clock" }, { k: "all", n: { e: "All bite", c: "Data for all" }, ic: "plus", more: true }],
    act(s, key, add, inp, o) {
      let E = o && o.skipped ? "The example was played to its end first. " : "";
      const say = (l, st, e, cc, q) => { add(l, st, E + e, E + cc, q); E = ""; };
      event(s, inp, say, key === "min", key === "min" ? [] : key === "all" ? Array.from({ length: inp.n }, (_, i) => i) : [+key.slice(1)].filter(i => i < inp.n));
    },
    tap: k => ({ act: k }),
    draw(s, { inp, code }) {
      const { way, n } = inp, w = s.all[way], X = i => 360 * (i + .5) / n, N = [], E = [], round = way === "poll" || way === "epoll", Y = code ? 126 : round ? 127 : 121, TOP = code ? 30 : 25, LOW = code ? 58 : 75;
      const gear = { epoll: "bell", uring: "gear" }[way], look = (i, f, took) => took && way !== "uring" ? "fish" : gear && (!f || s.fresh.includes(i)) ? gear : f ? "fish" : "rope";   // what a rod looks like: a bell or a motor on it, quiet water (the drawing of a rope is a wave), or a fish
      for (let i = 0; i < n; i++) {
        const f = w.fish[i], took = s.took.includes(i), up = took || s.fresh.includes(i);
        N.push({ k: "r" + i, x: X(i), y: TOP, ...(code ? { box: true, bw: n > 5 ? 46 : 54 } : { pic: look(i, f, took), pw: 42 }), v: code ? "s" + (i + 1) : "Rod " + (i + 1), sub: f ? (code ? (f > 1 ? f + " parts" : "data") : f > 1 ? f + " fish" : "fish!") : took ? (code ? "read" : "taken") : code ? "no data" : "quiet", tap: "r" + i, lbl: `${code ? "Socket" : "Rod"} ${i + 1}, ${f ? (code ? "data waits" : fishes(f)) : code ? "no data" : "quiet"}. Press to ${code ? "send data" : "make a fish bite"}`, cls: s.fresh.includes(i) ? "on" : f ? "wait" : took ? "ok" : "" });
        N.push({ k: "h" + i, x: X(i), y: LOW, hide: true });
        if (way === "thread") N.push({ k: "f" + i, x: X(i), y: Y, r: 17, ...(code ? {} : { pic: FRIENDS[i], pw: 42 }), v: code ? "T" + (i + 1) : up ? "up!" : "zz", cls: up ? "on" : "" });
      }
      if (way === "thread") for (let i = 0; i < n; i++) E.push({ a: "f" + i, b: "h" + i, cls: s.took.includes(i) ? "on" : "" });
      else {
        const x = way === "block" ? X(w.at) : way === "uring" ? 110 : 180, awake = way === "poll" || (way === "block" ? s.fresh.includes(w.at) : s.took.length || way === "epoll" && s.fresh.length);
        N.push({ k: "me", x: code ? Math.max(45, Math.min(315, x)) : x, y: Y, ...(code ? { box: true, bw: 74 } : { pic: way === "poll" ? "walker" : "person", pw: 42, lab: way === "uring" || x > 200 ? "left" : "right" }), v: code ? "thread" : "You", sub: way === "poll" ? (code ? "never sleeps" : "always walking") : awake ? "awake" : way === "block" ? (code ? `asleep in s${w.at + 1}.recv()` : `asleep by rod ${w.at + 1}`) : code ? (way === "epoll" ? "asleep in sel.select()" : "asleep, waiting") : way === "epoll" ? "asleep, bells on" : "reading a book", cls: awake ? "on" : "" });
        if (way === "uring") { N.push({ k: "bk", x: 240, y: Y, ...(code ? { box: true, bw: 66 } : { pic: "basket", pw: 42, lab: "right" }), v: code ? "ring" : "Basket", sub: code ? "" : s.took.length ? "fish!" : "empty", cls: s.took.length ? "seen" : "" }); E.push({ a: "bk", b: "me", dir: true, cls: s.took.length ? "on" : "dim" }); }
        for (let i = 0; i < n; i++) { const L = s.looks.includes(i), T = s.took.includes(i); if (way === "block") { if (i === w.at) E.push({ a: "me", b: "h" + i, k: "e" + i }); } else E.push({ a: way === "uring" ? "h" + i : "me", b: way === "uring" ? "bk" : "h" + i, k: "e" + i, cls: T ? "on" : L ? "" : "dim" }); }
      }
      return [
        { t: "graph", h: code ? 162 : way === "thread" ? 164 : round ? 154 : 148, mw: 500, alt: code ? "Sockets, and the threads that look after them" : "Fishing rods, and the people who look after them", nodes: N, edges: E },
        s.cmp && { t: "table", k: "cmp", cap: code ? "All five with the same data" : "All five ways with the same fish", cols: code ? ["model", "threads", "calls", "EAGAIN", "wait"] : ["Way", "People", "Useless looks", "Waited"], rows: W5.map(k => { const q = s.all[k]; return { k, cls: k === way ? "on" : "", cells: code ? [NM[k][1], q.people, q.calls, q.empty, q.waited] : [NM[k][0], q.people, q.empty, q.waited + " min"] }; }) },
        { t: "vars", k: "sofar", more: true, items: code ? [["tick", s.t], ["read", w.got], ["unread now", sum(w.fish), sum(w.fish) ? "on" : ""]] : [["Minute", s.t], ["Caught", w.got], ["Waiting now", sum(w.fish), sum(w.fish) ? "on" : ""]] },
      ];
    },
    goals: [
      { n: { e: "Sit by one rod and sleep while 5 fish or more wait at other rods", c: "Blocking: sleep in one recv() while 5 pieces of data or more wait on other sockets" },
        hint: { e: "Choose \"Sit by one\". By which rod do you sleep at the end? Let fish bite at all the others.", c: "Choose \"blocking\". In which <code>recv()</code> does the thread sleep at the end? Send data to the others." }, how: { e: "After the last minute, you sleep by rod 2. Then three fish bite at rod 3 and two at rod 4. None of them can wake you, so all five hang there.", c: "At the end, the thread sleeps in <code>s2.recv()</code>. Then data arrives three times on s3 and twice on s4. Nothing wakes the thread, so all of it stays unread." },
        ok: x => x.inp.way === "block" && sum(x.s.all.block.fish) >= 5 && !x.s.all.block.fish[x.s.all.block.at], by: { inp: { way: "block", n: 4, sched: [[1], [3], [], [0], [], [0, 2]] }, acts: ["r2", "r2", "r2", "r3", "r3"] } },
      { n: { e: "Keep walking, and do a whole round without one useless look", c: "Non-blocking: a whole round without a single EAGAIN" },
        hint: { e: "Choose \"Keep walking\". A look is useful if there's a fish. Where must fish hang when the next round starts?", c: "Choose \"polling\". When does <code>recv()</code> not fail with EAGAIN? That has to be true for every socket." }, how: { e: "A fish bites at each of the 4 rods, and then the next minute starts a round. So all 4 looks find something. When there's always something to do, walking round is fine.", c: "Data arrives on all 4 sockets, and the next round begins. So each <code>recv()</code> finds data. If every socket is busy, polling wastes nothing." },
        ok: x => x.inp.way === "poll" && x.s.took.length === x.inp.n, by: { inp: { way: "poll", n: 4, sched: [[1], [3], [], [0], [], [0, 2]] }, acts: ["all", "min"] } },
      { n: { e: "Alone with 6 rods: catch 10 fish without a useless look, and no fish waits a minute", c: "One thread, 6 sockets: read 10 pieces, no EAGAIN, nothing waits" },
        hint: { e: "Set 6 rods. Which way wakes one person for any rod? Then let enough fish bite.", c: "Set 6 sockets. Which model wakes one thread for any socket? Then send enough data." }, how: { e: "With a bell on each of the 6 rods, every step leads to a fish. Five bite during the day, then one more at each rod. That's 11 fish, and none had to wait.", c: "<code>sel.select()</code> returns only sockets with data. Five pieces arrive by plan, then one more on each of the 6 sockets: 11 reads, no EAGAIN, no waiting." },
        ok: x => { const w = x.s.all[x.inp.way]; return x.inp.n === 6 && w.people === 1 && w.got >= 10 && !w.empty && !w.waited && !sum(w.fish); }, by: { inp: { way: "epoll", n: 6, sched: [[1], [3], [], [0], [], [0, 2]] }, acts: ["all"] } },
    ],
    think: ["Ask of everything that waits: <b>what exactly wakes it up?</b> If it can only be one thing, everything else has to wait for that one.", "Don't ask again and again, let yourself be called. But if there's always something to do, asking is fine too.", "With one person and many bells, <b>every job must be short</b>. Whoever reads a book at one rod doesn't come when the others ring."],
    life: ["Web servers such as nginx look after thousands of quiet connections with a few threads and epoll.", "In a restaurant with a buzzer you sit down and are called. Without one, you go and ask again and again.", "Your phone doesn't ask every app for news all the time. A notification comes when there is something."],
    map: [["A rod", "A socket (a connection)"], ["A fish on the hook", "Data that waits to be read"], ["You, or a friend", "A thread"], ["Sleeping by one rod", "A blocking <code>recv()</code>"], ["A look for nothing", "<code>BlockingIOError</code>, EAGAIN"], ["Bells on all rods", "epoll: <code>sel.select()</code> returns the ready ones"], ["Motors and a basket", "io_uring: the result is already there"]],
    limit: "The minutes are a model. A real polling loop makes thousands of rounds in the time one message needs, so it wastes far more than here. Taking a fish costs no time here, but real work does, and one slow job on an event loop holds up everybody. The table counts the calls that wait or read, for the code shown. Setting things up isn't counted, and nothing is measured. For ordinary files, epoll is no help: it refuses them, and select and poll always call them ready.",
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
  // the everyday picture: who and what is drawn, and where (the plan of the jobs stays a sheet with boxes)
  const PIC = { firmware: "worker", bootloader: "car", kernel: "boss", initramfs: "bag", disk: "house", systemd: "woman", swap: "thief" };
  const SPOT = { firmware: [38, 25], bootloader: [180, 25], kernel: [322, 25], initramfs: [322, 126], disk: [180, 126], systemd: [38, 126], udev: [38, 271], "local-fs": [132, 296], network: [132, 246], sshd: [232, 231], postgres: [232, 288], app: [328, 267] };
  const c = x => `<code>${x}</code>`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], low = k => N[k][0].toLowerCase(), plural = L => L.length > 1 || ["local-fs", "sshd"].includes(L[0]), up1 = x => x[0].toUpperCase() + x.slice(1), jobs = n => n === 1 ? "1 job" : n + " jobs";
  const JOB = { udev: "the power", network: "the water", "local-fs": "the pumps", sshd: "the showers", postgres: "the pool", app: "the gate" }, named = L => and(L.map(k => JOB[k])), units = L => and(L.map(c));
  // when this part is missing: who speaks, what they say, what the screen shows, and why (everyday, code)
  const STOP = {
    firmware: ["", "(nothing at all)", "(black screen, no logo)", "You ring, and nobody comes. There isn't even anybody who could tell you what's wrong.", "Without firmware, nothing runs that could write a message. A black screen right after power on points to the hardware or the firmware."],
    bootloader: ["firmware", "I rang the driver, but nobody answers.", "No bootable device found", "The guard is fine: they are the one who tells you. The one they wanted to wake, the driver, isn't there.", `The firmware still works, or there would be no message. It found no bootloader on any disk.`],
    kernel: ["bootloader", "I'm at the manager's house. It's empty.", "error: file '/vmlinuz' not found.", "The driver is up and talking, so everything before them worked. It's the manager who is missing.", `This message comes from the bootloader, so the firmware did its job. The file with the kernel is gone.`],
    initramfs: ["kernel", "I'm at the staff house, but it's locked. Where is my bag?", "Kernel panic - not syncing: VFS: Unable to mount root fs", "The manager shouts, but the manager isn't the problem. The key was in the small bag, and nobody brought it.", `The kernel panics, but the kernel is fine. It has no driver for the disk with the root file system: that was in the ${c("initramfs")}.`],
    systemd: ["kernel", "The house is open, but the team lead isn't here!", "Kernel panic - not syncing: No working init found.", "The manager got into the house, so the bag was there. But they don't start any job themselves: that's what the team lead is for.", `The root file system is mounted, but there's no program to start as process 1. Without it, the kernel can't go on.`],
    swap: ["bootloader", "This badge is wrong. I won't drive this person.", "error: bad shim signature.", "Somebody is there, but it isn't your manager. The driver compares the badge first, so the stranger never gets in.", `The kernel file is there, but its signature doesn't match. With Secure Boot, the bootloader refuses to start it.`],
  };
  const faulty = (inp, k) => inp.bad.includes(k) || (k === "kernel" && inp.bad.includes("swap"));
  const kind = inp => {
    const L = inp.fixed ? [inp.fixed] : inp.bad;
    for (const k of PARTS) { if (L.includes(k)) return k === "firmware" ? "silent" : "chain"; if (k === "kernel" && L.includes("swap") && inp.secure === "on") return "badge"; }
    return JOBS.some(k => L.includes(k)) ? "job" : L.includes("swap") ? "nobadge" : "ok";
  };
  const SAY = {
    ok: { task: { e: "Find out who wakes whom, and which jobs can start together.", c: "Find out which part starts which, and which units can start together." },
      watch: { e: "The voices. Who is speaking, and what do they want to do next?", c: "The messages. Which part writes each one, and what does it want to do next?" },
      got: { e: "Nobody wakes everybody: each one only knows the next. The key has to come along in a bag, because it's no use behind the locked door. And jobs that don't need each other start together.", c: "Each stage only has to start the next one. The driver for the disk comes along in the <code>initramfs</code>, because the kernel can't read the disk without it. Units that don't need each other start in parallel." } },
    chain: { task: { e: "Find out how far the morning gets, and who speaks last.", c: "Find out how far the boot gets, and which part writes the last message." },
      watch: { e: "The last voice you hear. Who is it, and what did they want to do next?", c: "The last message. Which part wrote it, and what did it want to do next?" },
      got: { e: "The missing one is silent. The bad news comes from the one before, and that one works. So don't replace whoever complains: look at what they wanted to do next.", c: "A missing part is silent. The last message comes from the part before it, and that part works. So don't replace the one that complains: look at what it wanted to do next." } },
    silent: { got: { e: "When nobody says a word, the very first one is missing: nobody comes before them who could complain. If it's anybody else, you hear a voice.", c: "No message at all? Then look at the very first part, the firmware, and at the hardware under it: nothing runs before them that could write one." } },
    badge: { task: { e: "Find out whether anybody notices the stranger.", c: "Find out whether any part notices the changed kernel." },
      watch: { e: "The driver. What do they do before they bring somebody along?", c: "The bootloader. What does it do before it starts the kernel?" },
      got: { e: "The badge is checked before the manager gets into the car. That's the right moment: once a stranger is in charge, nobody can stop them any more.", c: "The signature is checked before the kernel runs. That's the right moment: once a changed kernel runs, it controls everything, and no later check can be trusted." } },
    nobadge: { got: { e: "Everything looks normal, and that's the danger. A badge has to be checked before somebody takes over. Afterwards it's too late, because the stranger is in charge.", c: "The boot looks normal, and that's the danger. A signature has to be checked before the kernel runs. Afterwards it's too late, because the changed kernel controls everything." } },
    job: { task: { e: "Find out which jobs are left out, and which ones start as usual.", c: "Find out which units are left out, and which ones start as usual." },
      watch: { e: "The arrows in the plan. Which jobs need the broken one?", c: "The arrows between the units. Which ones lead back to the failed unit?" },
      got: { e: "A broken job takes those with it that need it, directly or through another job. So if several are down at once, look for the first of them in the plan: often only that one is broken.", c: "A failed unit takes those with it that depend on it, directly or through another unit. So if several are down at once, follow the arrows back to the first one: often only that one has failed." } },
    hide: { task: { e: "Find out who or what has to be replaced, and press it.", c: "Find out which part has to be replaced, and press it." } },
    fixed: { task: { e: "Find out whether the morning goes well now.", c: "Find out whether the computer boots now." } },
  };
  SAY.silent = { ...SAY.chain, ...SAY.silent }; SAY.nobadge = { ...SAY.badge, ...SAY.nobadge };
  const START = { bad: [], secure: "on", hide: false, wrong: [], fixed: "" };

  function boot(inp, add) {
    const { bad, secure } = inp, s = { up: [], now: null, disk: false, says: [], stop: "", jobs: [], failed: [], skip: [], end: false, wave: 0 }, bag = !bad.includes("initramfs");
    const say = (who, e, cc, cls) => { s.says.push({ id: who, who: who && N[who][0], e, c: cc, cls: cls || "" }); s.says = s.says.slice(-3); };
    const deps = B => { const out = new Set(B); for (const u of JOBS) if (UNITS[u].some(d => out.has(d))) out.add(u); return out; }; // JOBS is in dependency order
    const known = !inp.hide, brk = PARTS.concat("swap", JOBS).filter(k => bad.includes(k));
    add(null, s, inp.fixed ? `${JOBS.includes(inp.fixed) ? `${up1(JOB[inp.fixed])} ${plural([inp.fixed]) ? "are" : "is"} repaired.` : `A new ${low(inp.fixed)} is here.`} Ring the bell: does the morning go well now?` : inp.hide ? "Something is wrong this morning, and nobody tells you what. Watch how far it gets and who speaks last. Then press the one you would replace." : brk.length ? brk.join() === "swap" ? "A stranger has moved into the manager's house. Ring the bell and see who notices." : "Not everything is as it should be this morning. The bell rings, and everybody still tries to wake the next one." : "It's early, and everybody is still asleep. Nobody can wake them all, but each one knows how to wake the next.",
      inp.fixed ? `${c(inp.fixed)} is ${JOBS.includes(inp.fixed) ? "repaired" : "replaced"}. Power on: does the computer boot now?` : inp.hide ? "One part of this computer is broken, and the picture doesn't show which. Read the last message, then press the part you would replace." : brk.length ? brk.join() === "swap" ? "Somebody has replaced the kernel file. Power on, and see whether anything notices." : `${brk.length > 1 ? "Some parts are" : "One part is"} broken. Power on, and see which message appears last.` : "The computer is off, and memory is empty. The kernel lies on a disk that nobody can read yet, so somebody has to load it, step by step.");
    const w = inp.wrong.length ? inp.wrong[inp.wrong.length - 1] : "", anew = k => JOBS.includes(k) ? `Repairing ${JOB[k]}` : `A new ${low(k)}`;   // the last thing that was replaced for nothing
    const E = { firmware: ["You ring the bell. The guard lives at the gate, so nobody has to fetch them. They look round quickly and take out their phone list.", `Power on. The firmware (UEFI) sits in a chip on the board, so it runs without any disk. It tests the hardware and looks for a disk to boot from.`],
      bootloader: ["The guard knows just one number: the driver's. They don't know the staff, and they don't have to.", `The firmware finds the bootloader on the disk and starts it. It knows nothing about Linux: it only knows where to find this small program.`],
      kernel: [`The driver ${secure === "on" ? "checks the badge, then brings the manager" : "brings the manager without asking for a badge"}.${bag ? " They also put the small bag into the car." : ""}`, `The bootloader copies ${bag ? `two files into memory: the kernel and the ${c("initramfs")}` : "the kernel into memory"}. ${secure === "on" ? "Before it starts the kernel, it checks the signature." : "Nobody checks a signature."}`],
      initramfs: ["The manager takes the key out of the bag and opens the staff house. The bag had to come by car: inside the locked house it would be no use.", `The kernel unpacks the ${c("initramfs")}, a small temporary file system with the drivers for the disk. With them it mounts the real root file system.`],
      systemd: ["The manager wakes the team lead, who was asleep in the house. From now on the team lead starts all the jobs.", `The kernel starts the first program from the root file system: ${c("systemd")}, process 1. It starts everything else.`] };
    const L = { firmware: ["", ""], bootloader: ["firmware", "All quiet. I'm ringing the driver.", "UEFI: tests OK, booting from disk 1"], kernel: ["bootloader", bag ? "The manager is in the car, and so is the bag." : "The manager is in the car.", bag ? "Loading Linux ... Loading initial ramdisk ..." : "Loading Linux ..."], initramfs: ["kernel", "I've got the key. The staff house is open.", "Mounted root file system"], systemd: ["systemd", "Good morning! Let's start.", "systemd: running as process 1"] };
    for (const [runner, k] of RELAY) {
      const miss = bad.includes(k), swap = k === "kernel" && bad.includes("swap"), lines = [8, 9, 10];
      if (miss || (swap && secure === "on")) {
        const t = STOP[miss ? k : "swap"]; s.now = null; s.stop = miss ? k : "swap"; s.end = true;
        say(t[0], t[1], t[2], "bad");
        const who = t[0], ask = known && k !== "firmware" ? miss ? { q: { e: `The ${low(k)} is missing. Who will complain?`, c: `There's no ${k}. Which part writes the last message?` }, ...(() => { const o = [...new Set([who, k, k === "systemd" ? "bootloader" : "systemd"])].sort((a, b) => PARTS.indexOf(a) - PARTS.indexOf(b)); return { opts: o.map(p => ({ e: "The " + low(p), c: p })), a: o.indexOf(who) }; })(), why: { e: "Someone who isn't there can't complain. It's always the one before who notices, and that one is fine.", c: "A part that never started can't write anything. The last message comes from the last part that works." } }
          : { q: { e: "A stranger sits in the manager's house. What will the driver do?", c: "The kernel file was swapped, and Secure Boot is on. What will the bootloader do?" }, opts: [{ e: "Drive them to the pool", c: "Start it as usual" }, { e: "Refuse, because the badge is wrong", c: "Refuse: the signature is wrong" }, { e: "Repair the badge", c: "Repair the file" }], a: 1, why: { e: "A badge only helps if somebody looks at it in time. And the driver doesn't repair anything: they say yes or no.", c: "A signature only helps if something checks it in time. And the bootloader doesn't repair anything: it starts the file, or it refuses." } } : null;
        const Eh = `The last voice belongs to ${who ? "the " + low(who) : "nobody"}. ${w ? `${anew(w)} didn't help: it stops at the same place. ` : ""}${who ? "Whoever still speaks is working. Who did they want to wake, or what did they need?" : "Who should have come first?"} Press that one.`, Ch = `${who ? `The last message comes from the ${who}, so it runs.` : "No message at all."} ${w ? `Replacing ${c(w)} didn't change ${who ? "the message" : "that"}. ` : ""}${who ? "What was it trying to load or to reach?" : "What runs before everything else?"} Press that part.`;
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
        : broke.length && known && deps([broke[0]]).size > 1 && JOBS.some(u => (!done.includes(u) || wave.includes(u)) && !deps(bad).has(u)) ? { q: { e: `Something goes wrong with ${JOB[broke[0]]}. What happens to the rest of the morning?`, c: `${c(broke[0])} fails. What happens to the rest?` }, opts: [{ e: "Everything stops at once", c: "The boot stops, like a kernel panic" }, { e: "Nothing: the other jobs don't care", c: "All other units start as usual" }, { e: "Only the jobs that need it are left out", c: "Only units that depend on it are left out" }], a: 2, why: { e: "Everybody is awake by now, so the chain can't break any more. The team lead goes on with everything else.", c: "The system itself runs. You can usually still log in and look at the log of the failed unit." } } : null;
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
    add([19, 25], s, fx ? `That was it: the ${low(fx)}. ${inp.wrong.length ? `Before that, you replaced ${inp.wrong.length === 1 ? "one that was" : inp.wrong.length + " that were"} fine.` : { silent: "Found with the first press: nobody said a word, so it had to be the very first one.", job: "Found with the first press: you followed the plan back to the first job that didn't start." }[kind(inp)] || "Found with the first press, because you asked who spoke last."}` : no ? inp.hide ? `${w ? `${anew(w)} didn't help:` : "Everybody woke up, but"} ${named(JOBS.filter(u => !up.includes(u)))} ${w ? "still " : ""}${no > 1 || plural(JOBS.filter(u => !up.includes(u))) ? "aren't" : "isn't"} running. Look for the earliest one in the plan that didn't start, and press it.` : `The staff is up, but ${jobs(no)} can't be done. ${s.failed.length > 1 ? `${s.failed.length} of them have trouble of their own` : no > 1 ? `Only ${JOB[s.failed[0]]} had trouble, the rest needed ${plural(s.failed) ? "them" : "it"}` : "Everything else runs"}. But everybody is there to repair it.` : sw ? "Everything looks perfect, and that's the danger: a stranger runs the pool, and nobody has looked at the badge." : "The gate is open. Nobody knew the whole morning: each one only had to wake the next.",
      fx ? `Right: ${c(fx)} was broken. ${inp.wrong.length ? `${inp.wrong.length === 1 ? "One good part was" : inp.wrong.length + " good parts were"} replaced for nothing.` : { silent: "There was no message at all, so it had to be the very first part.", job: "You followed the arrows back to the first unit that failed." }[kind(inp)] || "You read the last message and looked one step further."}` : no ? inp.hide ? `${w ? `Replacing ${c(w)} didn't help:` : "The system boots, but"} ${units(JOBS.filter(u => !up.includes(u)))} ${w ? "still " : ""}${no > 1 ? "aren't" : "isn't"} up. Follow the arrows back to the first unit that failed, and press it.` : `The system runs, and ${jobs(no).replace("job", "unit")} ${no > 1 ? "don't" : "doesn't"}. You can log in and read the log of ${s.failed.length > 1 ? "the units" : "the unit"} that failed.` : sw ? "The boot looks normal, but the kernel isn't yours. Nothing after it can find that out reliably, so the signature has to be checked before." : "Login prompt. No stage knew the whole way: each one only had to load the next.");
    return up.slice().sort();
  }

  PLAY({
    id: "os.boot",
    name: { e: "Who wakes the swimming pool?", c: "From the power button to the login prompt" },
    aim: { e: "See how a morning gets going step by step, and how to find out who is missing.", c: "See how a computer starts step by step, and what the last message tells you when it doesn't." },
    link: { e: "The guard is the firmware, the driver the bootloader, the manager the kernel. The team lead is systemd, and the bag with the key is the initramfs.", c: "Each stage is small and only has to load the next, bigger one. So the last message on the screen always comes from a stage that did start." },
    story: { e: "Early morning at an open-air pool. The guard wakes the driver, the driver fetches the manager, and so on, until the gate opens.", c: "Firmware, bootloader, kernel, initramfs, systemd, services: each stage hands over to the next, until you can log in." },
    task: inp => SAY[inp.fixed ? "fixed" : inp.hide ? "hide" : kind(inp)].task,
    press: inp => inp.hide && !inp.fixed ? { e: "Press the one you would replace. If that was it, the morning goes well.", c: "Press the part you would replace. If that was it, the computer boots." } : { e: "Press one to take it away, and again to bring it back. A second press on the manager brings a stranger.", c: "Press a part to break it, and again to repair it. A second press on the kernel swaps it for a changed one." },
    watch: inp => SAY[inp.fixed ? "ok" : inp.hide ? "chain" : kind(inp)].watch,
    got: inp => SAY[kind(inp)].got,
    quiz: { q: { e: "You order a cake. The shop sends a courier to the bakery. The courier calls: \"I'm here, but it's closed.\" Who has done their job so far?", c: "A browser asks a web server, and the web server asks a database. The page says: \"web server: the database doesn't answer\". Which parts surely run?" },
      opts: [{ e: "The shop and the courier", c: "The browser and the web server" }, { e: "Only the shop, because the courier complains", c: "Only the browser, because the web server reports an error" }, { e: "Nobody, because there's no cake", c: "None of them, because the page shows an error" }], a: 0,
      why: { e: "The courier can only call from the bakery because the shop has sent them there. So everybody up to the last voice works, and the trouble starts with the next one: the bakery.", c: "A part that writes a message is running, and so is everything before it. So look at the next one, the database, and at the way to it. You read the last message of a computer that doesn't boot in the same way." } },
    start: START,
    inputs: [{ k: "secure", n: { e: "Driver checks the badge", c: "Secure Boot" }, t: "pick", opts: [["on", { e: "Yes", c: "On" }], ["off", { e: "No", c: "Off" }]] }],
    turn: { inp: { ...START, bad: ["postgres"] }, e: "Now there's trouble with the pool. How far does the morning get, and what is left out?", c: "Now postgres fails. How far does the boot get, and what is left out?" },
    tries: [
      { n: { e: "The water fails", c: "network fails" }, inp: { ...START, bad: ["network"] } },
      { n: { e: "A stranger as manager", c: "Swapped kernel" }, inp: { ...START, bad: ["swap"] } },
      { n: { e: "What's wrong here?", c: "Find the fault 1" }, inp: { ...START, bad: ["initramfs"], hide: true } },
      { n: { e: "And here?", c: "Find the fault 2" }, inp: { ...START, bad: ["udev"], hide: true } },
    ],
    random(r) { const L = PARTS.concat("network", "local-fs", "postgres"); return { ...START, bad: [L[Math.floor(r() * L.length)]], hide: r() < .8, secure: r() < .8 ? "on" : "off" }; },
    hint: { e: "Press one of them to take it away, and again to bring it back. The manager can also be swapped for a stranger. Random hides a fault for you to find.", c: "Press a part to break it, and again to repair it. The kernel can also be swapped. Random hides a fault for you to find." },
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
      const v = k => N[k][code ? 1 : 0], known = !inp.hide || s.end && !s.stop && !s.failed.length, AT = code ? POS : SPOT, stranger = known && inp.bad.includes("swap");
      const node = k => {
        const part = PARTS.includes(k), gone = known && (inp.bad.includes(k) || (k === "kernel" && inp.bad.includes("swap"))), sw = k === "kernel" && inp.bad.includes("swap");
        const on = part ? s.now === k : (s.fresh || []).includes(k) && s.jobs.includes(k), ran = part ? s.up.includes(k) : s.jobs.includes(k), no = !part && (s.failed.includes(k) || s.skip.includes(k));
        const sub = !part ? "" : gone ? (sw ? (code ? "swapped" : "a stranger") : code ? "missing" : "not there") : ran ? (code ? "ran" : k === "initramfs" ? "opened" : "awake") : k === "initramfs" && s.up.includes("kernel") && known ? (code ? "in memory" : "in the car") : "";
        const cls = part ? (gone && !(sw && ran) ? "bad" : on ? "on" : ran ? "seen" : "") : no ? (s.failed.includes(k) && known ? "bad" : "dim") : gone && !s.failed.includes(k) ? "bad" : on ? "on" : ran ? "ok" : "";
        const doing = inp.hide && !known ? (code ? "replace it" : "send for a new one") : gone ? (k === "kernel" && !sw ? (code ? "swap it" : "put a stranger there") : code ? "repair it" : "bring it back") : code ? "break it" : "take it away";
        const look = part && !code ? { pic: PIC[stranger && gone && sw ? "swap" : k], pw: 46 } : { box: true, bw: part ? 86 : k === "postgres" || k === "local-fs" || k === "sshd" || k === "network" ? 74 : 58 };
        return { k, x: AT[k][0], y: AT[k][1], ...look, v: v(k), sub, cls, tap: k, lbl: `${v(k)}${sub ? ", " + sub : ""}. Press to ${doing}` };
      };
      const lit = (a, b) => s.up.includes(a) && s.up.includes(b) ? "on" : "", E = [["firmware", "bootloader"], ["bootloader", "kernel"], ["kernel", "initramfs"]].map(([a, b]) => ({ a: a === "kernel" ? "k2" : a, b, dir: true, cls: lit(a, b) }));
      E.push({ a: "initramfs", b: "disk", dir: true, cls: s.disk ? "on" : "" }, { a: "disk", b: "systemd", dir: true, cls: lit("initramfs", "systemd") }, { a: "s2", b: "udev", dir: true, cls: s.jobs.includes("udev") ? "on" : "" });
      for (const u of JOBS) for (const d of UNITS[u]) E.push({ a: d, b: u, dir: true, cls: s.jobs.includes(u) ? "on" : "" });
      return [
        { t: "graph", h: code ? 266 : 316, mw: 500, can: inp.hide && !inp.fixed ? `Press the ${code ? "part" : "one"} you would replace` : code ? "Press a part to break it" : "Press one to take it away", alt: code ? "Boot stages in order, then services with their dependencies" : "Who wakes whom, then the jobs and what they need",
          nodes: PARTS.concat(JOBS).map(node).concat({ k: "disk", ...(code ? { x: 180, y: 104, box: true, bw: 88 } : { x: SPOT.disk[0], y: SPOT.disk[1], pic: PIC.disk, pw: 46 }), v: code ? "root disk" : "Staff house", sub: s.disk ? (code ? "mounted" : "open") : code ? "not mounted" : "locked", cls: s.disk ? "seen" : "dim" }, { k: "k2", x: code ? 314 : 322, y: code ? 61 : 80, hide: true }, { k: "s2", x: code ? 44 : 38, y: code ? 139 : 181, hide: true }, code ? [] : [{ k: "p1", x: 70, y: 199, hide: true }, { k: "p2", x: 354, y: 199, hide: true }]), edges: code ? E : E.concat({ a: "p1", b: "p2", cls: "dim", v: "The plan: what needs what" }) },
        code ? { t: "lines", cap: "On the screen", items: s.says.map((x, i) => ({ k: "m" + x.c.length + i, v: x.c, cls: x.cls })), empty: s.up.length ? "no message yet" : "the computer is off" } : { t: "chat", cap: "The last voice you hear", items: s.says.slice(-1).map(x => ({ k: "m" + x.e, ...(x.id ? { pic: PIC[x.id === "kernel" && stranger ? "swap" : x.id] } : {}), who: x.who || "", v: x.e, cls: x.cls })), empty: "nothing yet, it's still dark" },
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
      { n: { e: "Take away one single job so that exactly 3 jobs can't be done", c: "Break one single unit so that exactly 3 units aren't running" },
        hint: { e: "Look at the arrows in the plan. Which job is needed by another one, which is needed by a third?", c: "Follow the arrows between the units. Which one is needed by another, which is needed by a third?" }, how: { e: "Without the pumps, the pool has to be left out, and the gate needs the pool. That's three. The showers only need the water, so they open as usual.", c: "<code>local-fs</code> fails, <code>postgres</code> needs it, and <code>app</code> needs <code>postgres</code>. That's three. <code>sshd</code> only needs <code>network</code>, so it starts." },
        ok: x => x.end && !x.inp.hide && x.inp.bad.length === 1 && JOBS.includes(x.inp.bad[0]) && x.result.length === 3, by: { inp: { ...START, bad: ["local-fs"] } } },
      { n: { e: "Let a stranger run the pool without anybody noticing", c: "Boot a swapped kernel all the way to the login prompt" },
        hint: { e: "Who could notice the stranger, and by what? See to it that nobody looks.", c: "Which part could notice the changed kernel, and how? See to it that nothing checks." }, how: { e: "Put a stranger in the manager's place and switch the badge check off. The driver brings whoever is there, and the morning looks normal. That's why the check matters.", c: "Swap the kernel and switch Secure Boot off. The bootloader no longer checks the signature, and the boot looks normal. That's why the check matters." },
        ok: x => x.end && !x.inp.hide && x.inp.bad.length === 1 && x.inp.bad[0] === "swap" && x.result.length === 6, by: { inp: { ...START, bad: ["swap"], secure: "off" } } },
      { n: { e: "Press \"What's wrong here?\" or Random, and find the fault with your first press", c: "Press \"Find the fault 1\" or Random, and find it with your first press" },
        hint: { e: "Who speaks last? That one works. What did they want to do next?", c: "Which part writes the last message? That one works. What did it want to do next?" }, how: { e: "In \"What's wrong here?\", the manager speaks last, at the locked staff house. So the manager is fine, but the bag with the key is missing. A new bag solves it.", c: "In \"Find the fault 1\", the kernel writes last: it can't mount the root file system. So the kernel runs, but the <code>initramfs</code> with the driver is missing." },
        ok: x => x.end && !!x.inp.fixed && !x.inp.wrong.length, by: { inp: { ...START, hide: true, fixed: "initramfs" } } },
    ],
    think: ["In a chain, ask: <b>who spoke last?</b> That one works. Look at what they wanted to do next.", "Whatever opens the door <b>can't lie behind the door</b>. If two things need each other, something small has to come from outside.", "Things that don't need each other can start together. Only real needs should make anybody wait."],
    life: ["A phone shows the maker's logo first and your lock screen last: it goes through a relay like this one.", "A server that stops with \"Unable to mount root fs\" after an update often has no fitting <code>initramfs</code> for its new kernel.", "Starting a car is a chain too: battery, starter, engine. If the starter only clicks, the click tells you that some power is there."],
    map: [["The guard at the gate", "Firmware (UEFI, formerly BIOS)"], ["The driver", "The bootloader, such as GRUB"], ["The manager", "The kernel"], ["The small bag with the key", "The <code>initramfs</code>"], ["The locked staff house", "The root file system on the disk"], ["The team lead", "<code>systemd</code>, process 1"], ["The jobs and what they need", "Units and their dependencies"], ["Checking the badge", "Secure Boot: checking the signature"]],
    limit: "Real screens show many more lines, and the exact words differ between systems. With real Secure Boot, the bootloader is checked too: by the firmware. The plan is short, too: a real system has hundreds of units. And here, an arrow means two things at once: \"I need it\" and \"start me after it\". In systemd, these are two separate settings, and a need can also be only a wish.",
    pre: "from graphlib import TopologicalSorter",
    py: ({ bad, secure }) => `boot({${PARTS.map(k => `"${k}": "${bad.includes(k) ? "missing" : k === "kernel" && bad.includes("swap") ? "swapped" : "ok"}"`).join(", ")}}, {${JOBS.map(u => `"${u}": {${UNITS[u].map(d => `"${d}"`).join(", ")}}`.replace("{}", "set()")).join(", ")}}, ${JSON.stringify(bad)}, ${secure === "on" ? "True" : "False"})`,
  });
})();
