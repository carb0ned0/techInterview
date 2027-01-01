// ==== dist.2pc ====
{
// Two-phase commit and sagas: book a hall, a band and a cake shop, all or nothing. The stuck state after the promises is the thing to find.
(() => {
  const P3 = [{ e: "Hall", c: "stock", pic: ["stage", "warehouse"] }, { e: "Band", c: "payment", pic: ["music", "card"] }, { e: "Bakery", c: "delivery", pic: ["cake", "truck"] }], X = [60, 180, 300];
  const kind = ({ way, crash }) => way === "saga" ? crash === "no" ? "undo" : "free" : crash === "no" ? "vote" : "stuck";   // which story the inputs choose, for the texts at the start and the end
  const E = i => "the " + P3[i].e.toLowerCase(), C = i => `<code>${P3[i].c}</code>`, up = t => t[0].toUpperCase() + t.slice(1), code = t => `<code>${t}</code>`;
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], is = n => n === 1 ? "is" : "are";
  const TWO = R`class Participant:
    def __init__(self, can):
        self.can, self.state = can, "free"

    def prepare(self):           # vote; a yes is a promise
        self.state = "prepared" if self.can else "refused"
        return self.can

    def finish(self, decision):  # safe to call twice
        if self.state == "prepared":
            self.state = decision

def two_phase_commit(parts, log):
    votes = [p.prepare() for p in parts]           # phase 1
    log.append("commit" if all(votes) else "abort")
    tell_all(parts, log)                           # phase 2

def tell_all(parts, log):
    for p in parts:
        p.finish(log[-1])

def recover(parts, log):         # the coordinator is back
    if not log:
        log.append("abort")      # nobody was told to commit
    tell_all(parts, log)`;
  const SAGA = R`class Step:
    def __init__(self, can):
        self.can, self.state = can, "free"

    def action(self):            # a local transaction
        self.state = "done" if self.can else "refused"
        return self.can

    def compensate(self):        # undo it: refund, release
        self.state = "undone"

# done is saved on disk, so after a crash the same call
# goes on where it stopped
def run_saga(steps, done):
    for step in steps[len(done):]:
        if not step.action():
            for s in reversed(done):
                s.compensate()
            return "CANCELLED"
        done.append(step)
    return "COMPLETED"`;
  // what people read under each box
  const SAY = { free: ["not asked", "free"], refused: ["said no", "refused"], prepared: ["holds the day", "prepared, locked"], commit: ["booked", "commit"], abort: ["free again", "abort"], done: ["booked", "done"], undone: ["cancelled", "undone"], taken: ["given away", "gave up"], rented: ["other party", "sold to others"] };
  const CLS = { refused: "bad", prepared: "wait", commit: "ok", done: "ok", abort: "dim", undone: "dim", taken: "bad", rented: "dim" };
  const held = s => s.p.map((x, i) => x === "prepared" ? i : -1).filter(i => i >= 0), open = s => s.p.map((x, i) => ["free", "abort", "undone"].includes(x) ? i : -1).filter(i => i >= 0);
  const quiet = s => { s.now = null; s.msg = []; s.talk = null; };
  const once = (s, k, q) => s.asked[k] ? null : (s.asked[k] = 1, q);
  const send = (s, i, v, c, cls, up) => { s.now = i; s.m++; s.msg = [{ k: s.m, i, v, c, cls, up }]; };

  function tellAll(s, add, first) {   // phase 2
    const d = s.note[0], go = d === "commit";
    s.broken = go && s.p.includes("taken");
    s.p.forEach((x, i) => {
      quiet(s); const was = s.p[i]; if (was === "prepared") s.p[i] = d;
      send(s, i, go ? "It's on" : "Called off", d, go ? "ok" : "bad");
      const T = was === "prepared" ? go ? [`${up(E(i))} hears "it's on" and turns the hold into a real booking. No more waiting.`, `${C(i)} was prepared, so ${code("finish")} makes the change final and lets go of the lock.`] : [`${up(E(i))} hears "called off" and is free to take someone else.`, `${C(i)} was prepared. ${code("abort")} throws the change away and lets go of the lock.`]
        : was === "taken" ? go ? [`"It's on!" says Mia. But ${E(i)} gave the day to someone else and can't come back to Mia. All or nothing no longer works.`, `${C(i)} let go before ${code("commit")} arrived, so it can't obey. The log says commit, and here it didn't happen.`] : [`Mia calls it off, so this time it does no harm that ${E(i)} gave the day away. That was luck: ${E(i)} couldn't have known.`, `${C(i)} let go on its own, and the decision is ${code("abort")}. It fits, but only by luck.`]
          : [`${up(E(i))} said no, so there is nothing to undo there.`, `${C(i)} refused and holds no lock, so ${code("finish")} changes nothing.`];
      add([].concat(!i && first ? first : [], 19, 20, 10, was === "prepared" ? 11 : []), s, T[0], T[1]);
    });
  }
  function twoPhase(s, inp, add) {
    s.p.forEach((_, i) => {
      quiet(s); const no = inp.no.includes(i); s.p[i] = no ? "refused" : "prepared"; send(s, i, no ? "No" : "Yes", no ? "no" : "yes", no ? "bad" : "ok", true);
      add([14, 6, 7], s, no ? `${up(E(i))} is busy that day and says no.` : s.p.slice(0, i).includes("prepared") ? i === 2 ? `${up(E(i))} says yes too and keeps the day free. Mia has every answer now, but nobody else has.` : `${up(E(i))} says yes too, and keeps the day free. The others know nothing about this answer, only Mia does.` : `"Can you keep Saturday for me?" ${up(E(i))} says yes. That is a promise: the day stays blocked until Mia calls again.`, no ? `${C(i)} can't do its part, so it votes no and locks nothing.` : s.p.slice(0, i).includes("prepared") ? `${C(i)} votes yes and holds its locks too. Only the coordinator sees all the votes.` : `${C(i)} votes yes. It has saved the change and holds its locks, but the change isn't final yet.`);
    });
    const yes = !inp.no.length; quiet(s);
    if (inp.crash === "early") return die(s, inp, add);
    s.note = [yes ? "commit" : "abort"];
    add([15], s, yes ? "Everyone said yes. Mia writes \"it's on\" in her notebook before she calls anyone. From now on it's decided." : `One "no" is enough. Mia writes "called off" and must now tell ${inp.no.length === 3 ? "everyone" : "the others"}.`, yes ? `${code("all(votes)")} is true. The decision is written to the log before anyone is told: from this moment it's final.` : `${code("all(votes)")} is false, so the decision in the log is ${code("abort")}.`,
      yes || inp.no.length === 3 ? null : { q: { e: `${up(E(inp.no[0]))} said no. What happens to those who said yes?`, c: `${P3[inp.no[0]].c} voted no. What happens to those that voted yes?` }, opts: [{ e: "They stay booked", c: "They commit" }, { e: "Mia calls the whole thing off", c: "Everyone aborts" }, { e: "They vote again", c: "They vote again" }], a: 1, why: { e: "All or nothing: without one of the three there is no party. So one no ends it for everyone.", c: "Atomic means all or nothing: commit only if every vote is yes." } });
    if (inp.crash === "late") return die(s, inp, add);
    tellAll(s, add); wrap(s, inp, add);
  }
  function die(s, inp, add) {
    quiet(s); s.down = true; const H = held(s), wrote = s.note.length;
    if (inp.way === "saga") {
      const n = s.note.length;
      add(null, s, `Mia's phone dies after ${n === 1 ? "one booking" : "two bookings"}. Nobody waits for a call: what is booked is booked. But the party is only half planned.`, `The orchestrator crashes with ${n} of 3 steps done. What is done is final, so no lock is held, but others can see a half-finished order.`);
      return;
    }
    add(null, s, wrote ? "Mia's phone dies before she can call anyone. The decision exists, but only in her notebook." : "Mia's phone dies. She has all the answers, but her notebook is still empty.", wrote ? "The coordinator crashes right after writing the log. No participant has heard the decision." : `The coordinator crashes after phase 1. All have voted, but ${code("log")} is empty.`);
    if (!H.length) return wrap(s, inp, add);
    if (H[0] === 0) rival(s, inp, add, true);
    wrap(s, inp, add);
  }
  function wrap(s, inp, add) {
    quiet(s); const H = held(s), names = H.map(E), cs = H.map(C);
    if (s.down && H.length) return add(null, s, `${up(and(names))} ${is(H.length)} stuck. ${H.length > 1 ? "They said yes, so they may not change their mind" : "It said yes, so it may not change its mind"}, and only Mia can end the wait. Press Mia to bring her back, or let ${H.length > 1 ? "one of them" : E(H[0])} give up.`, `${and(cs)} ${is(H.length)} blocked and still ${H.length > 1 ? "hold" : "holds"} locks. That's the weak spot of 2PC. Bring the coordinator back, or let ${H.length > 1 ? "one" : "it"} give up and see what it costs.`,
      once(s, "stuck", { q: { e: `Hours pass, no call. What can ${E(H[0])} safely do on its own?`, c: `Prepared, and no word from the coordinator. What can ${P3[H[0]].c} safely do alone?` }, opts: [{ e: "Take another customer", c: "Abort after a timeout" }, { e: "Count it as booked", c: "Commit: it voted yes" }, { e: "Only wait", c: "Only wait" }], a: 2, why: { e: `Mia may have written "it's on" or "called off". ${up(E(H[0]))} can't tell which, so every guess can be wrong.`, c: "The log may say commit or abort. Both look the same from here, so any guess can break atomicity." } }));
    if (s.down) return add(null, s, "Mia's phone is off, but nobody promised her anything, so nobody has to wait. Press Mia to bring her back.", "The coordinator is down, but no one is prepared, so nothing is blocked. Bring it back to finish.");
    if (s.broken && !s.p.includes("commit")) return add(null, s, "Mia's notebook says the party is on, but all three gave the day away. Nobody wanted to do harm, they just couldn't wait. Press <b>Again</b> to go back, or open <b>Change it</b> and choose One by one.", "The log says commit, but no participant could follow. The decision is lost, although it was saved. A prepared participant must never decide alone. To compare, open <b>Change it</b> and choose Saga.");
    if (s.broken) return add(null, s, "The result is half a party. The hold was a promise, and somebody broke it. That's why nobody may give up in this plan. Press <b>Again</b> to go back, or open <b>Change it</b> and choose One by one.", "Atomicity is gone: some committed and some didn't. A prepared participant must never decide alone. To compare, open <b>Change it</b> and choose Saga.");
    const go = s.note[0] === "commit", died = inp.crash !== "no";   // after a crash, pressing Mia plays the story without one, so nobody should be told to crash her
    add(null, s, (go ? "All three are booked, because all three had promised before anyone was booked. " : "Mia has booked nothing, and nobody is left waiting for her. ") + (died ? "Press a place to change its answer, or open <b>Change it</b> and choose One by one." : `Now press ${go ? "a place to make it say no" : "a place to change its answer"}, or press Mia to let her phone die.`),
      (go ? "All three committed, because all three had voted yes. " : "All or nothing, so this time nothing. All locks are gone. ") + (died ? "Press a participant to change its vote, or open <b>Change it</b> and choose Saga." : "Press a participant to change its vote, or press the coordinator to crash it."));
  }
  function saga(s, inp, add) {
    for (let i = s.note.length; i < 3; i++) {
      quiet(s); const no = inp.no.includes(i); s.p[i] = no ? "refused" : "done"; send(s, i, no ? "No" : "Booked", no ? "failed" : "done", no ? "bad" : "ok", true);
      if (no) {
        const n = s.note.length;
        add([15, 16, 6, 7], s, `${up(E(i))} says no. ${n ? `But ${and(s.note.map(E))} ${is(n)} already booked for real.` : "No place is booked yet, so it ends here."}`, `${C(i)} fails. ${n ? `${and(s.note.map(C))} ${n > 1 ? "have" : "has"} already finished, so there's nothing to roll back: it has to be undone.` : "Nothing was done before it."}`);
        for (const k of s.note.slice().reverse()) {
          quiet(s); s.p[k] = "undone"; s.undone++; send(s, k, "Cancel", "undo", "bad");
          add([17, 18], s, `Mia cancels ${E(k)}. ${s.undone === 1 && n > 1 ? "The newest booking goes first." : s.undone === n ? "Now nothing is left." : ""}`, `${code("compensate()")} for ${C(k)}: a new action that undoes the old one, like a refund.`,
            s.undone === 1 && n > 1 ? { q: { e: "Two bookings must go. Which one does Mia cancel first?", c: "Two steps must be undone. Which compensation runs first?" }, opts: [{ e: P3[s.note[0]].e, c: P3[s.note[0]].c }, { e: P3[k].e, c: P3[k].c }], a: 1, why: { e: "Undo the newest first, like taking off the shoes before the socks: later things may depend on earlier ones.", c: "reversed(done): newest first, because later steps may depend on earlier ones." } } : null);
        }
        quiet(s); s.status = "CANCELLED"; const early = inp.crash !== "no" && !s.crashed;
        return add([19], s, `The party is off. ${n ? `For a while, though, ${E(0)} really was booked, and anyone else who asked got a no.` : ""}${early ? " It ended before Mia's phone could die." : ""} Press a place to change its answer.`, `Returns ${code("\"CANCELLED\"")}. ${n ? "In between, everyone could see the half-finished order: a saga isn't isolated." : ""}${early ? " It ended before the crash could happen." : ""} Press a step to make it work or fail.`);
      }
      s.note.push(i);
      add([15, 16, 6, 7, 20], s, `${up(E(i))} is booked, for real and at once. ${i ? "" : "Mia doesn't ask the others first."}`, `${C(i)} commits its own local transaction. ${i ? "It's saved in <code>done</code>." : "No lock waits for the other steps."}`);
      if (!s.crashed && (inp.crash === "early" && s.note.length === 1 || inp.crash === "late" && s.note.length === 2)) { s.crashed = true; die(s, inp, add); quiet(s); return add(null, s, "Press <b>Another family</b>: the hall has a clear answer for them, so nobody is stuck. Or press Mia to bring her back: she goes on where her notebook stops.", `Nothing is blocked. Bring the orchestrator back: ${code("run_saga")} reads ${code("done")} and goes on from there.`); }
    }
    quiet(s); s.status = "COMPLETED";
    add([21], s, "All three are booked. Now press the bakery so that it says no, and see what has to be cleaned up.", `Returns ${code("\"COMPLETED\"")}. Now press ${C(2)} to make the last step fail.`);
  }
  function rival(s, inp, add, story) {
    quiet(s); s.m++; const x = s.p[0], R = (e, c, cls) => { s.talk = [e, c, cls]; }, ASK = "Another family asks for the hall that Saturday. ";
    let e, c;
    if (x === "prepared") { R("Ask later", "wait", "wait"); e = ASK + "The hall can't say yes, because Mia may still need it. It can't say no, because it isn't booked. The day is frozen."; c = `${C(0)} still holds its lock, so another order for the last item has to wait too. One dead coordinator holds up orders that aren't even its own.`; }
    else if (x === "refused") { R("No", "none left", "bad"); e = ASK + "It was busy from the start, so they get a no as well."; c = `${C(0)} had nothing to give from the start.`; }
    else if (x === "commit" || x === "done") { R("No", "none left", "bad"); e = `${ASK}It's booked, so the answer is a clear no. ${x === "done" && s.down ? "Yet nobody knows if Mia's party will happen: others already see a plan that may still be cancelled." : ""}`; c = `${C(0)} is final, so the other order is refused at once. ${x === "done" && s.down ? "It already sees the result of an order that may still be cancelled." : ""}`; }
    else if (x === "taken" || x === "rented") { R("No", "none left", "bad"); e = ASK + "Someone else already has it, so they get a no."; c = `Another order already has it.`; }
    else { const was = x; s.p[0] = "rented"; R("Yes", "reserved", "ok"); e = ASK + "Mia's party is off, so the hall is free and says yes."; c = `${was === "undone" ? "The reservation was undone" : "The lock is gone"}, so the other order gets it.`; }
    add(null, s, e, c, story ? once(s, "rival", { q: { e: "Another family wants the hall that Saturday. What can the hall say?", c: "Another order wants the last item that stock has prepared. What happens?" }, opts: [{ e: "Yes, Mia hasn't called", c: "It gets it: nothing is final yet" }, { e: "Neither yes nor no", c: "It has to wait" }, { e: "No, it's booked", c: "It's refused: it's sold" }], a: 1, why: { e: "The hall promised to keep the day until Mia calls. Until then it can't give a real answer.", c: "The lock is held until commit or abort arrives. Until then nobody knows if the item is sold." } }) : null);
  }

  // the question at the end of both stories with one booking after the other
  const LAST = { q: { e: "Mia books one by one, and now she needs a bus too. The bus company never takes a booking back. When should she book the bus?", c: "One step of a saga can't be undone by any compensation. Where does it belong?" },
    opts: [{ e: "Last, when the rest is booked", c: "At the end, when the others are done" }, { e: "First, so that it's done early", c: "At the start, so that it's done early" }, { e: "Any time: the order doesn't matter", c: "Anywhere: the order doesn't matter" }], a: 0,
    why: { e: "When a place says no, every booking before it must be cancelled, and the bus can't be. If the bus comes last, nobody after it can say no any more.", c: "When a step fails, every step before it must be undone, and this one can't be. If it comes last, no later step can fail any more." } };

  PLAY({
    id: "dist.2pc",
    name: { e: "How do you book three places, or none at all?", c: "Two-phase commit against a saga" },
    story: { e: "Mia plans a party on Saturday. It needs a hall, a band and a bakery: all three, or it makes no sense.", c: "One order touches three <b>services</b>, each with its own database. All of them must do their part, or none." },
    task: inp => ({
      stuck: { e: "See who is stuck when Mia's phone dies. Then bring her back, or let one give up.", c: "See who is blocked when the coordinator crashes. Then restart it, or let one participant give up." },
      vote: { e: "See how the answers decide for everyone. Then press a place to change its answer.", c: "See how the votes decide for everyone. Then press a participant to change its vote." },
      undo: { e: "See what Mia has to cancel after one no. Then press a place to change its answer.", c: "See what has to be undone when one step fails. Then press a step to make it work or fail." },
      free: { e: "See who has to wait when Mia's phone dies half way. Then bring her back.", c: "See who has to wait when the orchestrator crashes half way. Then restart it." } })[kind(inp)],
    press: ({ way }) => ({ e: "Press the hall, the band or the bakery to change its answer. Press Mia to switch her phone off or on.", c: `Press a service to change its answer. Press the ${way === "saga" ? "orchestrator" : "coordinator"} to crash it or to bring it back.` }),
    watch: inp => ({
      stuck: { e: "Mia's notebook. What does it say when her phone dies, and who can read it?", c: "The <code>log</code>. What does it say when the coordinator crashes, and which participant can read it?" },
      vote: { e: "Mia's notebook. Does she write in it before or after she calls them back?", c: "The <code>log</code>. Is the decision written before or after the participants hear it?" },
      undo: { e: "The word under each place. When does it say \"booked\", and does it stay that way?", c: "The word under each step. When does it say \"done\", and does it stay that way?" },
      free: { e: "The word under each place. Is anyone kept waiting while Mia's phone is off?", c: "The word under each step. Is anything locked while the orchestrator is down?" } })[kind(inp)],
    got: inp => ({
      stuck: { e: "First everyone promises, then one person decides: that way it's all or nothing. The price: after a yes, nobody may change their mind. If the one who decides falls silent, everyone who said yes is stuck.", c: "2PC is atomic: all commit or all abort. The price is blocking: after a yes, a participant keeps its locks until it hears the decision, and a crashed coordinator can't tell it." },
      vote: { e: "Nobody is booked before everyone has promised. So one no ends it for all, and no booking has to be cancelled. The price: whoever says yes must keep the day free until Mia has decided.", c: "Nothing commits before every vote is a yes. So one no aborts all of them, and no committed change has to be undone. The price: after its yes, a participant holds its locks until the decision arrives." },
      undo: { e: "Each booking is real at once, so nobody has to wait for the others. The price: when a later place says no, the bookings before it must be cancelled, and until then others see a half-finished plan.", c: "Each step of a saga commits at once, so no lock waits for the others. The price: a later failure needs a <code>compensate()</code> for every step before it, and until then others see a half-finished order." },
      free: { e: "Each booking is real at once, so nobody has to wait, even when Mia falls silent. The price: until she is back, others see a half-finished plan, and it may still be cancelled.", c: "Each step of a saga commits at once, so no lock is held, even after a crash. The price: until the orchestrator is back, others see a half-finished order that may still be undone." } })[kind(inp)],
    quiz: inp => ({
      stuck: { q: { e: "The hall has said yes, and then Mia's phone stays off for days. What would have helped the hall without risking half a party?", c: "One participant has voted yes, and then the coordinator stays down for hours. What would have helped the participant without risking atomicity?" },
        opts: [{ e: "A rule: after one day, it's called off", c: "Participants abort after a timeout" }, { e: "A friend with the same notes as Mia", c: "A second server with the same log" }, { e: "A rule: after one day, it's booked", c: "Participants commit after a timeout" }], a: 1,
        why: { e: "The friend gets every decision before anyone else hears it, and can read it out. A rule only guesses: perhaps the band has heard \"it's on\" already, or the bakery has said no. The hall can't know that, and a wrong guess means half a party.", c: "The other server stores every decision before anyone is told, so it can pass it on. A timeout only guesses: another participant may have committed already, or may have voted no. A wrong guess breaks atomicity." } },
      vote: { q: { e: "What does Mia save herself when she asks everyone first, instead of booking one after the other?", c: "What does 2PC save you, compared with a saga?" },
        opts: [{ e: "Waiting for the slowest answer", c: "Waiting for the slowest participant" }, { e: "Calling every place a second time", c: "A second message to each participant" }, { e: "Cancelling real bookings", c: "Undoing steps that are final" }], a: 2,
        why: { e: "Nothing is booked before she decides, so after a no there is nothing to cancel. In return, everyone waits for the slowest answer, and she has to call each place a second time.", c: "Nothing is final before the decision, so after a no there is nothing to compensate. In return, everyone waits for the slowest vote, and each participant gets a second message." } },
      undo: LAST, free: LAST })[kind(inp)],
    start: { way: "2pc", crash: "late", no: [] },
    inputs: [
      { k: "way", n: { e: "Mia's plan", c: "Protocol" }, t: "pick", opts: [["2pc", { e: "Ask all first", c: "2PC" }], ["saga", { e: "One by one", c: "Saga" }]] },
      { k: "crash", n: { e: "Her phone dies", c: "Coordinator crash" }, t: "pick", opts: [["no", { e: "Never", c: "None" }], ["early", { e: "Early", c: "Early" }], ["late", { e: "Late", c: "Late" }]] },
    ],
    tries: [
      { n: { e: "The bakery says no", c: "delivery votes no" }, inp: { way: "2pc", crash: "no", no: [2] } },
      { n: { e: "One by one, bakery says no", c: "Saga, last step fails" }, inp: { way: "saga", crash: "no", no: [2] } },
      { n: { e: "One by one, phone dies", c: "Saga with a crash" }, inp: { way: "saga", crash: "late", no: [] } },
    ],
    random: r => ({ way: r() < .5 ? "2pc" : "saga", crash: ["no", "early", "late"][Math.floor(r() * 3)], no: [0, 1, 2].filter(() => r() < .25) }),
    hint: { e: "Press a place to change its answer. Press Mia to switch her phone off or on.", c: "Press a service to change its answer. Press the coordinator (in a saga: the orchestrator) to crash it or bring it back." },
    code: ({ way }) => way === "saga" ? SAGA : TWO,
    run(inp, add) {
      const s = { p: ["free", "free", "free"], note: [], down: false, now: null, msg: [], talk: null, m: 0, broken: false, undone: 0, asked: {}, status: null, crashed: false };
      const N = inp.no.length ? ` ${up(and(inp.no.map(E)))} can't do it, but Mia doesn't know that yet.` : "";
      if (inp.way === "saga") { add(null, s, `Mia books one place after the other. If someone says no, she calls back and cancels.${N}`, `${code("run_saga")} does one local transaction after the other and remembers them in ${code("done")}.`); saga(s, inp, add); }
      else { add(null, s, `Mia first asks all three to keep the day free. She decides only when she has every answer.${N}`, `Phase 1: every participant votes. Phase 2: everyone is told the decision. ${code("log")} is what the coordinator has saved on its disk.`); twoPhase(s, inp, add); }
      return [s.p, s.status];
    },
    acts: s => [
      ...(s.down ? [{ k: "back", n: { e: "Mia is back", c: "Restart" }, ic: "phone" }] : []),
      { k: "rival", n: { e: "Another family", c: "Another order" }, ic: "plus" },
      ...(held(s).length ? [{ k: "quit", n: { e: `${P3[held(s)[0]].e} gives up`, c: "Stop waiting" }, ic: "clock" }] : []),
    ],
    act(s, key, add, inp, { skipped }) {
      const F = skipped ? ["Here the phone has died already. ", "This is after the crash. "] : ["", ""];   // they pressed before the story had got that far
      if (key === "rival") return rival(s, inp, add);
      if (key === "quit") {
        quiet(s); const i = held(s)[0]; if (i === undefined) return add(null, s, "Nobody is waiting for Mia right now, so nobody can give up.", "No participant is prepared, so there is no lock to let go of.");
        s.p[i] = "taken"; s.now = i;
        return add(null, s, `${F[0]}${up(E(i))} is tired of waiting and gives the day to someone else. Is that a problem? Bring Mia back to find out.`, `${F[1]}${C(i)} stops waiting and lets go of its lock, without knowing the decision. Restart the coordinator to see if that was safe.`);
      }
      if (!s.down) return add(null, s, "Mia's phone is on already.", "The coordinator is running already.");
      s.down = false; quiet(s);
      if (inp.way === "saga") { add(null, s, `${F[0]}Mia is back. Her notebook says that ${and(s.note.map(E))} ${is(s.note.length)} booked, so she goes on with the next one.`, `${F[1]}The orchestrator starts again with the saved ${code("done")}: ${s.note.length} of 3 steps. It goes on from there.`); return saga(s, inp, add); }
      const empty = !s.note.length; if (empty) s.note = ["abort"]; const go = s.note[0] === "commit";
      add(empty ? [23, 24] : [23], s, F[0] + (empty ? "Mia is back and finds an empty notebook. Nobody was ever told \"it's on\", so she can safely call it off." : `Mia is back and reads her notebook: "${go ? "it's on" : "called off"}". She doesn't decide again, she only tells everyone.`), F[1] + (empty ? `${code("log")} is empty, so nobody can have committed. ${code("abort")} is safe.` : `${code("log")} says ${code(s.note[0])}. That's why it was written before anyone was told.`),
        empty && held(s).length ? { q: { e: "Mia is back, but her notebook is empty. What does she do?", c: "The coordinator restarts and the log is empty. What does it do?" }, opts: [{ e: "She calls it off", c: "abort" }, { e: "She says it's on", c: "commit" }, { e: "She keeps them waiting", c: "It waits" }], a: 0, why: { e: "She wrote no decision down, so she has told nobody \"it's on\". Calling it off can't hurt anyone, and it sets all of them free.", c: "The votes were only in memory. No decision was written, so nobody has committed, and abort is always safe." } } : null);
      tellAll(s, add, [25]); wrap(s, inp, add);
    },
    tap(k, s, inp) {
      if (k === "m") { if (s.down) return { act: "back" }; inp.crash = inp.crash === "no" ? "late" : "no"; return { inp }; }
      const i = +k[1]; inp.no = [0, 1, 2].filter(x => x === i ? !inp.no.includes(x) : inp.no.includes(x)); return { inp };
    },
    draw(s, { inp, code: c }) {
      const v = c ? 1 : 0, two = inp.way === "2pc", O = open(s).map(i => c ? P3[i].c : P3[i].e);
      const left = two || c ? s.note : s.note.filter(i => s.p[i] === "done"), n = left.length;   // Mia crosses out what she has cancelled, while done keeps every step
      const note = !n ? c ? "[ ]" : "empty" : two ? c ? left[0] : left[0] === "commit" ? "it's on" : "called off" : left.map(i => c ? P3[i].c : P3[i].e).join(", "), page = !n ? "empty" : two ? note : c ? `${n} of 3` : `${n} booked`;
      return [
        { t: "graph", h: 194, mw: 520, alt: c ? "The coordinator, what it has saved, and three services" : "Mia, her notebook, and the three places she wants to book", nodes: [
          ...(s.talk ? [{ k: "fam", x: 60, y: 26, pic: c ? "cart" : "people", pw: 46, lab: "right", v: c ? "order 2" : "another", sub: c ? "same item" : "family", cls: "seen" }] : []),
          { k: "note", x: 322, y: 26, pic: c ? two ? "log" : "checklist" : "notebook", pw: 46, v: c ? two ? "log" : "done" : "notebook", sub: page, cls: n ? "seen" : "" },
          { k: "m", x: 180, y: 26, pic: c ? "server" : "woman", pw: 46, lab: "right", v: c ? two ? "coordinator" : "orchestrator" : "Mia", sub: s.down ? c ? "crashed" : "phone off" : "", tap: "m", cls: s.down ? "bad" : s.now === null && !s.talk ? "on" : "", lbl: c ? `${two ? "Coordinator" : "Orchestrator"}: ${s.down ? "down. Press to restart it" : "running. Press to " + (inp.crash === "no" ? "let it crash" : s.crashed || s.note.length && !held(s).length ? "run without a crash" : "go to the end of the story and restart it")}` : `Mia: ${s.down ? "her phone is off. Press to bring her back" : "her phone is on. Press to " + (inp.crash === "no" ? "let it die" : s.crashed || s.note.length && !held(s).length ? "play the story without a dead phone" : "go to the end of the story and bring her back")}` },
          ...P3.map((n, i) => ({ k: "p" + i, x: X[i], y: 134, pic: n.pic[v], pw: 46, v: c ? n.c : n.e, sub: SAY[s.p[i]][v], cls: CLS[s.p[i]] || (s.now === i ? "on" : ""), tap: "p" + i, lbl: `${c ? n.c : n.e}, ${SAY[s.p[i]][v]}. Press so that it says ${inp.no.includes(i) ? "yes" : "no"}` })),
        ], edges: [...X.map((_, i) => ({ a: "m", b: "p" + i, cls: s.down ? "dim" : s.now === i ? "on" : "" })), ...(s.talk ? [{ a: "fam", b: "p0", cls: "on" }] : [])],
          msgs: s.talk ? [{ k: "a" + s.m, a: "p0", b: "fam", v: s.talk[v], cls: s.talk[2] }] : s.msg.map(m => ({ k: m.k, a: m.up ? "p" + m.i : "m", b: m.up ? "m" : "p" + m.i, v: c ? m.c : m.v, cls: m.cls })) },
        { t: "vars", more: true, items: [[c ? (two ? "log" : "done") : "Mia's notebook", note, n ? "on" : ""], [c ? "locked" : "Waiting for Mia", held(s).map(i => c ? P3[i].c : P3[i].e).join(", ") || (c ? "nothing" : "nobody"), held(s).length ? "wait" : ""], [c ? "free for others" : "Free for others", O.join(", ") || (c ? "nothing" : "none")]] },
      ];
    },
    goals: [
      { n: { e: "Let Mia ask everyone first, and still end up with two places booked and one not", c: "Break the atomicity of 2PC, so that two commit and one doesn't" }, ok: x => x.s.broken && x.s.p.filter(p => p === "commit").length === 2, by: { acts: ["quit", "back"] } },
      { n: { e: "Open Change it and choose One by one. Then make Mia cancel two bookings", c: "Open Change it and choose Saga. Then make two compensations run" }, ok: x => x.s.undone === 2, by: { inp: { way: "saga", crash: "no", no: [2] } } },
      { n: { e: "Open Change it. Get something booked, with Mia's phone off and nobody waiting for her call", c: "Open Change it. Crash the coordinator when something is done and no lock is held" }, ok: x => x.s.down && !held(x.s).length && x.s.p.includes("done"), by: { inp: { way: "saga", crash: "early", no: [] } } },
    ],
    think: ["Ask what happens if the one in the middle <b>stops at the worst moment</b>. Who is left waiting, and what are they holding?", "After a promise, you can't decide alone any more. That's safe, but it can take as long as the slowest one.", "If waiting costs too much, do each step for real and plan <b>how to undo it</b>. Then others can see half-finished work for a while.", "Calls get lost and are repeated, so every step and every undo must be safe to do twice."],
    life: ["Many databases can do two-phase commit across several databases, often under the name XA.", "Booking a trip on separate websites is a saga: if the flight fails, you cancel the hotel yourself.", "Online shops often reserve the item, charge the card and send the parcel in separate steps, and refund you if a later one fails."],
    map: [["Mia", "The coordinator (or orchestrator)"], ["Hall, band and bakery", "Participants, each with its own database"], ["\"Can you keep Saturday?\"", "<code>prepare()</code>, phase 1"], ["Keeping the day free", "Holding locks"], ["Mia's notebook", "<code>log</code>, or <code>done</code> in a saga"], ["\"It's on\" or \"called off\"", "<code>commit</code> or <code>abort</code>, phase 2"], ["Calling to cancel", "<code>compensate()</code>"]],
    limit: "People can call each other. Some systems let participants ask each other too. That helps if one of them has heard the decision or voted no. If all voted yes and none has heard it, they still have to wait. In the model a crash comes at one of two fixed moments, calls never get lost, and cancelling always works. Real compensations can fail too, so they are repeated until they work.",
    pre: R`class Crash(Exception): pass
class Saved(list):
    def __init__(self, when): super().__init__(); self.when = when
    def append(self, x):
        if self.when == "before": self.when = None; raise Crash()
        super().append(x)
        if self.when == len(self): self.when = None; raise Crash()
def world(run, again, make, can, when, acts):
    P, log = [make(c) for c in can], Saved(when)
    status, down = None, False
    def go(f):
        nonlocal status, down
        try: status, down = f(P, log), False
        except Crash: down = True
    go(run)
    for a in acts:
        if a == "back" and down: go(again)
        if a == "quit":
            for p in P:
                if p.state == "prepared": p.state = "taken"; break
        if a == "rival" and P[0].state in ("free", "abort", "undone"): P[0].state = "rented"
    return [[p.state for p in P], status]`,
    py: ({ way, crash, no }, acts) => { const can = `[${[0, 1, 2].map(i => no.includes(i) ? "False" : "True")}]`, A = JSON.stringify(acts); return way === "saga" ? `world(run_saga, run_saga, Step, ${can}, ${{ no: "None", early: 1, late: 2 }[crash]}, ${A})` : `world(two_phase_commit, recover, Participant, ${can}, ${{ no: "None", early: '"before"', late: 1 }[crash]}, ${A})`; },
    out: r => { const s = r.steps[r.steps.length - 1].s; return [s.p, s.status]; },
  });
})();
}
// ==== dist.blockchain ====
{
// A chain of pages: change one, see the links break, redo the work, and race against everybody else's copy.
(() => {
  // sha256 of a short text (letters and digits only). mid: the state after the first 64 bytes, to try many nonces quickly
  const K = [], H0 = []; for (let n = 2; K.length < 64; n++) { let p = true; for (let d = 2; d * d <= n; d++) if (n % d === 0) p = false; if (!p) continue; const f = x => (x - Math.floor(x)) * 4294967296 | 0; if (H0.length < 8) H0.push(f(Math.sqrt(n))); K.push(f(Math.cbrt(n))); }
  const block = (h, w) => {
    for (let i = 16; i < 64; i++) { const a = w[i - 15], b = w[i - 2]; w[i] = w[i - 16] + ((a >>> 7 | a << 25) ^ (a >>> 18 | a << 14) ^ a >>> 3) + w[i - 7] + ((b >>> 17 | b << 15) ^ (b >>> 19 | b << 13) ^ b >>> 10) | 0; }
    let [a, b, c, d, e, f, g, z] = h;
    for (let i = 0; i < 64; i++) { const t = z + ((e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7)) + (e & f ^ ~e & g) + K[i] + w[i] | 0, u = ((a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10)) + (a & b ^ a & c ^ b & c) | 0; z = g; g = f; f = e; e = d + t | 0; d = c; c = b; b = a; a = t + u | 0; }
    return [h[0] + a | 0, h[1] + b | 0, h[2] + c | 0, h[3] + d | 0, h[4] + e | 0, h[5] + f | 0, h[6] + g | 0, h[7] + z | 0];
  };
  const words = (t, end, total) => { const n = end ? (t.length + 9 + 63 >> 6) * 16 : 16, w = new Int32Array(n); for (let i = 0; i < t.length; i++) w[i >> 2] |= t.charCodeAt(i) << 24 - i % 4 * 8; if (end) { w[t.length >> 2] |= 128 << 24 - t.length % 4 * 8; w[n - 1] = total * 8; } return w; };
  const eat = (h, w) => { for (let i = 0; i < w.length; i += 16) { const x = new Int32Array(64); x.set(w.subarray(i, i + 16)); h = block(h, x); } return h; };
  const hex = h => h.map(x => (x >>> 0).toString(16).padStart(8, "0")).join("");
  const head = b => { const t = `${b.i}|${b.tx}|${b.prev}|`; return { h: eat(H0, words(t.slice(0, 64), false)), rest: t.slice(64), len: t.length }; };
  const sha = (m, nonce) => eat(m.h, words(m.rest + nonce, true, m.len + String(nonce).length));
  const digest = b => hex(sha(head(b), b.nonce));
  const good = (h, z) => h[0] >>> 32 - 4 * z === 0;
  const mine = (i, tx, prev, z) => { const b = { i, tx, prev, nonce: 0 }, m = head(b); while (!good(sha(m, b.nonce), z)) b.nonce++; return b; };

  const ZERO = "0".repeat(64), TX = ["Start", "Ana pays Ben 5", "Ben pays Cy 2", "Cy pays Ana 1", "Ana pays Cy 3", "Cy pays Ben 4", "Ben pays Ana 2", "Ana pays Ben 1", "Cy pays Ana 6", "Ben pays Cy 3", "Ana pays Cy 2", "Cy pays Ben 1"], MAX = 12;
  const c = x => `<code>${x}</code>`, num = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`, big = n => String(n).replace(/\B(?=(\d{3})+$)/g, ","), sh = h => h.slice(0, 6);
  const CODE = R`def digest(b):
    text = f"{b['i']}|{b['tx']}|{b['prev']}|{b['nonce']}"
    return sha256(text.encode()).hexdigest()

def mine(i, tx, prev, zeros):
    block = {"i": i, "tx": tx, "prev": prev, "nonce": 0}
    while not digest(block).startswith("0" * zeros):
        block["nonce"] += 1
    return block

def unbroken(chain, zeros):
    prev = "0" * 64
    for n, block in enumerate(chain):
        code = digest(block)
        mined = code.startswith("0" * zeros)
        if block["prev"] != prev or not mined:
            return n      # block n doesn't fit
        prev = code
    return len(chain)

def choose(ours, new, zeros):
    if unbroken(new, zeros) == len(new) > len(ours):
        return new    # whole, and longer than ours
    return ours`;
  const at = (...L) => { const A = CODE.split("\n"); return L.map(t => A.findIndex(l => l.includes(t)) + 1); };
  const whole = (B, z) => { let p = ZERO; for (let n = 0; n < B.length; n++) { const d = digest(B[n]); if (B[n].prev !== p || d.slice(0, z) !== "0".repeat(z)) return n; p = d; } return B.length; };
  const same = s => JSON.stringify(s.you) === JSON.stringify(s.they);
  // the others use their guesses to add pages to their own copy
  function others(s, guesses, z) {
    s.left += guesses; const was = s.they.length;
    while (s.left >= 1 && s.they.length < MAX) {
      const n = s.they.length, b = { i: n, tx: TX[n], prev: digest(s.they[n - 1]), nonce: s.at }, m = head(b);
      let hit = false; while (s.left >= 1 && !hit) { s.left--; hit = good(sha(m, b.nonce), z); if (!hit) b.nonce++; }
      if (hit) { s.they.push(b); s.at = 0; } else s.at = b.nonce;
    }
    return s.they.length - was;
  }
  const next = (s, z) => { const n = whole(s.you, z); return n < s.you.length ? n : s.you.length; };

  function work(s, inp, add) {
    const z = inp.zeros, n = next(s, z), redo = n < s.you.length, tog = same(s), once = k => s.asked[k] ? false : (s.asked[k] = 1, true);
    if (n >= MAX) return add(null, s, "This picture ends at 12 pages. Press a page to change it, or <b>Again</b> to start over.", "This picture ends at 12 blocks. Press a transaction to change it, or <b>Again</b> to start over.");
    const b = mine(n, redo ? s.you[n].tx : TX[n], n ? digest(s.you[n - 1]) : ZERO, z), tries = b.nonce + 1, L = at('block = {', "while not digest", "return block");
    s.you[n] = b; s.now = n; s.tries += tries; s.edited = null; s.codes.push(digest(b));
    const fit = whole(s.you, z), after = fit === n + 1 && fit < s.you.length;
    if (tog && !redo) { s.they = JSON.parse(JSON.stringify(s.you)); s.at = 0; s.left = 0; return add(L, s, `Page ${n} is added after ${num(tries, "guess").replace("guesss", "guesses")}. Everybody checks it with one look and copies it.`, `Block ${n} mined: ${c("nonce = " + b.nonce)}. Finding it took ${tries} calls of ${c("digest")}, checking it takes one.`); }
    const got = others(s, tries * inp.power, z), W = fit === s.you.length, full = s.they.length === MAX, d = s.you.length - s.they.length;
    const ask = after && once("next") ? { q: { e: `Page ${n} has a new code that starts right. Is the notebook in order now?`, c: `Block ${n} has a new valid hash. Is the chain unbroken now?` }, opts: [{ e: "Yes, that was the only changed page", c: "Yes, only one block was changed" }, { e: `No, now page ${n + 1} doesn't fit`, c: `No, block ${n + 1} has the old hash in prev` }, { e: `No, page ${n - 1} has to be done again`, c: `No, block ${n - 1} must be mined again` }], a: 1, why: { e: `Page ${n + 1} still carries the old code of page ${n}. Put in the new one, and page ${n + 1} changes too. So the work goes on to the last page.`, c: `prev is part of what gets hashed. A new prev gives block ${n + 1} a new hash, and that breaks the block after it, up to the end.` } } : null;
    add(L.concat(at("return n ", "return len(chain)").slice(W ? 1 : 0, W ? 2 : 1)), s,
      `You guessed ${big(tries)} ${tries === 1 ? "time" : "times"} for page ${n}. ${after ? `Its code is new, and page ${n + 1} still carries the old one.` : !W ? `It fits, but page ${fit} still doesn't.` : `Your notebook ${redo ? "fits together again" : "is one page longer"}.`} ${got ? `Meanwhile the others added ${num(got, "page")}.` : full ? "The others are at page 11, the last one in this picture." : "The others haven't found a new page in that time."}`,
      `Block ${n} mined ${redo ? "again" : "on your chain"}: ${c("nonce = " + b.nonce)}. ${after ? `Its hash is new, but ${c("prev")} in block ${n + 1} is still the old one.` : !W ? `It fits, but block ${fit} still doesn't.` : `${c("unbroken")} accepts your whole chain.`} The others found ${num(got, "block")} meanwhile.`, ask);
    if (!W) return;
    const L2 = at("if unbroken(new", d > 0 ? "return new" : "return ours");
    if (d > 0) { s.won++; s.they = JSON.parse(JSON.stringify(s.you)); s.at = 0; s.left = 0; add(L2, s, `Your copy is whole and longer, so the others take it, changed page and all. The rule only looks at the work inside, not at who is honest.`, `${c("choose")} returns your chain: whole, and longer than theirs. History is rewritten. That's why a block counts as safe only after several more on top.`); }
    else add(L2, s, `Everything fits, but the others keep their own copy: ${d ? `it has ${num(-d, "more page").replace("more pages", "pages more")}` : "yours isn't longer"}. In the long run, a wrong page only wins if you guess faster than all of them together.`, `At the others, ${c("choose")} returns ${c("ours")}: their ${s.they.length} blocks against your ${s.you.length}. In the long run, rewriting takes more computing power than everyone else has.`);
  }
  function edit(s, inp, add, n, q) {
    const z = inp.zeros, b = s.you[n], [, t, a] = b.tx.match(/^(.*) (\d+)$/), old = digest(b), orig = TX[n].match(/\d+$/)[0];
    b.tx = `${t} ${a === orig ? orig + "00" : orig}`; s.edited = n; s.now = null; const d = digest(b), w = whole(s.you, z), known = s.codes.includes(d) || s.they.some(x => digest(x) === d);
    const all = w === s.you.length, nx = s.you[n + 1], zs = "0".repeat(z), lack = d.slice(0, z) !== zs, fits = !lack && (!nx || nx.prev === d);
    add(at("code = digest", 'if block["prev"]').concat(all ? at("return len(chain)") : at("return n ")), s,
      all && known ? `Page ${n} is back to "${b.tx}", and its code is exactly the old one again. The same text always gives the same code.` : all ? `Pure luck: the new code of page ${n}, ${sh(d)}, also starts with ${zs}, and no later page carries the old one. With more zeros, that almost never happens.` : fits ? `The code of page ${n} is fine now, but page ${w} still doesn't fit. One wrong page is enough to give you away.` : `You turn page ${n} into "${b.tx}". Its code jumps from ${sh(old)} to ${sh(d)}. ${lack ? `That doesn't start with ${zs}${nx ? `, and page ${n + 1} still carries another code` : ""}` : `${known ? "It had that code before" : `By luck that starts with ${zs} too`}, but page ${n + 1} carries another one`}. Anyone can see it.`,
      all && known ? `Same content, same hash: ${c(sh(d))}. The chain is unbroken again.` : all ? `A lucky hash: ${c(sh(d))} still has ${num(z, "zero")}, so ${c("unbroken")} finds nothing wrong. A higher difficulty makes this very unlikely.` : fits ? `The hash of block ${n} is fine now, but ${c("unbroken")} still stops at block ${w}.` : `${c("digest")} of block ${n} goes from ${c(sh(old))} to ${c(sh(d))}. ${lack ? "It lacks the zeros" : `${known ? "It had that hash before" : "It has its zeros by luck"}, but ${c("prev")} in block ${n + 1} holds another one`}${w < n ? `. ${c("unbroken")} stops at block ${w} already` : `, so ${c("unbroken")} returns ${w}`}.${lack && nx ? ` And ${c("prev")} in block ${n + 1} holds another hash.` : ""}${a !== orig && !known ? " The text is the old one, but nonce or prev is new." : ""}`, q);
  }

  PLAY({
    id: "dist.blockchain",
    name: { e: "Can someone secretly change an old page?", c: "Hash links and proof of work" },
    story: { e: "Friends write down who pays whom, and everyone has a copy of the notebook. You want to cheat in yours. Will anyone notice?", c: "A chain of <b>blocks</b>: each one stores the <b>hash</b> of the block before it. Every node has a copy, and you rewrite yours." },
    task: { e: "See how much work one small lie makes. Then try to get the others to take your copy.", c: "See how much work one changed block makes. Then try to get <code>choose</code> to return your chain." },
    press: { e: "Press a page to change its amount. Press it again to change it back.", c: "Press a transaction to change its amount. Press it again to change it back." },
    watch: { e: "The codes left and right of each page. What happens to them when just one amount changes?", c: "<code>prev</code> and <code>hash</code> of each block. What happens to them when just one amount changes?" },
    got: { e: "Linked codes show that a page was changed, but not whose copy is right. A rule decides that: the longest copy that fits together counts. So in the long run, a cheat has to guess faster than all the others together.", c: "Hash links show that a block was changed, but not whose chain is right. <code>choose</code> decides that: the longest unbroken chain wins. So in the long run, a cheat needs more hash power than all the others together." },
    quiz: { q: { e: "Your changed copy fits together, but it's one page shorter than theirs. Now 100 made-up friends say that yours is right. What do the others do?", c: "Your rewritten chain is valid, but one block shorter. Now you start 1,000 nodes that all send it. What do the others do?" },
      opts: [{ e: "They take yours: most people say so now", c: "They switch: most nodes send your chain now" }, { e: "They first find out who the new friends are", c: "They first check who runs the new nodes" }, { e: "They keep theirs: it has more pages", c: "They keep theirs: it has more blocks" }], a: 2,
      why: { e: "The rule counts pages, not people. Making up a friend costs nothing, but every page costs real guesses. That is what the puzzle is for: nobody can win by making up people.", c: "<code>choose</code> compares the chains, not the number of senders. A node costs next to nothing, a block costs real hashes. That is what the puzzle is for: nobody can win by starting more nodes (a Sybil attack)." } },
    start: { zeros: 2, power: 2, page: 1 },
    inputs: [
      { k: "zeros", n: { e: "A code must start with", c: "zeros (difficulty)" }, t: "pick", num: true, opts: [[1, "0"], [2, "00"], [3, "000"]] },
      { k: "power", n: { e: "The others guess", c: "Their hash power" }, t: "pick", num: true, opts: [[.5, { e: "half as fast", c: "half of yours" }], [2, { e: "2 times as fast", c: "2 times yours" }]] },
      { k: "page", n: { e: "You change page", c: "Changed block" }, t: "pick", num: true, opts: [[1, "1"], [2, "2"], [3, "3"]] },
    ],
    tries: [
      { n: { e: "A harder puzzle", c: "Difficulty 3" }, inp: { zeros: 3, power: 2, page: 2 } },
      { n: { e: "Change only the last page", c: "Change the newest block" }, inp: { zeros: 2, power: 2, page: 3 } },
    ],
    random: r => ({ zeros: 1 + Math.floor(r() * 2), power: r() < .5 ? .5 : 2, page: 1 + Math.floor(r() * 3) }),
    hint: { e: "Press a page's text in your copy to change it, and press it again to change it back.", c: "Press a transaction to change it, and press it again to change it back." },
    code: CODE,
    run(inp, add) {
      const z = inp.zeros, s = { you: [], they: [], now: null, edited: null, tries: 0, at: 0, left: 0, won: 0, asked: {}, z, codes: [] };
      const put = n => { const b = mine(n, TX[n], n ? digest(s.you[n - 1]) : ZERO, z); s.you.push(b); s.they = JSON.parse(JSON.stringify(s.you)); s.now = n; s.tries += b.nonce + 1; s.codes.push(digest(b)); return b; }, L = at("block = {", "while not digest", "return block");
      const zs = "0".repeat(z);
      let b = put(0);
      add(L, s, `Page 0's own code, on the right, is worked out from everything on the page. The rule: it must start with ${zs}. Nobody can plan that, so you try one lucky number after another: ${b.nonce} is the first that works.`, `The first block. ${c("digest")} must start with ${c(zs)}, and the only way is to try: ${c("nonce = " + b.nonce)} is the first that works.`);
      b = put(1);
      add(L, s, `Page 1 begins with the code of page 0. That code is part of the page, so it counts for page 1's own code too.`, `${c("prev")} holds the hash of block 0, and it's hashed along with the rest. ${c("nonce = " + b.nonce)}.`);
      const b2 = put(2), b3 = put(3);
      add(L.concat(L), s, `Two more pages took ${big(b2.nonce + 1)} and ${big(b3.nonce + 1)} guesses, by pure chance. The rule makes every page cost work, so nobody can quickly rewrite the notebook. All friends have the same 4 pages.`, `Calls of ${c("digest")} until block 2 and block 3 were found, pure chance: ${big(b2.nonce + 1)} and ${big(b3.nonce + 1)}. That's the <b>proof of work</b>: every block costs real hashes. All nodes hold the same chain.`);
      s.tries = 0; const p = inp.page, last = p === 3;
      edit(s, inp, add, p, { q: { e: `You secretly add two zeros on page ${p}: "${TX[p]}00". What will give you away?`, c: `You change block ${p} to "${TX[p]}00". What gives it away?` }, opts: [{ e: "Nothing, it's only one number", c: "Nothing, one number is too small" }, last ? { e: "Page 3's own code no longer starts right", c: "The hash of block 3 loses its zeros" } : { e: `Page ${p + 1}, which carries the old code`, c: `prev in block ${p + 1}` }, { e: "The page itself is marked as changed", c: "A flag in the block says it was changed" }], a: 1, why: { e: "The code depends on every letter. Change anything, and you get a completely different code, not a slightly different one.", c: "Change one character, and the whole hash is different. What was written down before no longer matches." } });
      const n = s.you.length - p; let k = 0;
      while (k++ < n) work(s, inp, add);
      const full = s.they.length === MAX;
      add(null, s, s.won ? (inp.power < 1 ? "The others were slower than you, so your changed copy won. Now press another page, or open <b>Change it</b> and let the others guess faster." : "Pure luck: the others guess faster, and still your changed copy won. Press an older page and try again: luck rarely lasts for several pages.") : `It cost you ${big(s.tries)} guesses, and the others don't want your copy. ${full ? "They have filled all 12 pages of this picture, so you can't overtake them here. Open <b>Change it</b> and let them guess half as fast." : "Press <b>Next page</b> to try to overtake them, or <b>Take theirs</b> and start again."}`, s.won ? (inp.power < 1 ? "You had more hash power than the rest, so your chain won. Change another block, or give the others more power." : "A lucky run: they have more hash power, and still your chain won. Change an older block: luck rarely lasts for several blocks.") : `${big(s.tries)} hashes for nothing: their chain counts. ${full ? "It has all 12 blocks of this picture, so you can't overtake it here. Open <b>Change it</b> and give them half of your hash power." : "Press <b>Mine block</b> to try to overtake them, or change another block."}`);
      return 0;
    },
    acts: (s, { inp }) => { const n = next(s, inp.zeros), redo = n < s.you.length; return [{ k: "mine", n: redo ? { e: "Redo a page", c: "Mine again" } : { e: "Next page", c: "Mine block" }, ic: "tool" }, { k: "take", n: { e: "Take theirs", c: "Take their chain" }, ic: "copy", off: same(s) }]; },
    tap: k => ({ act: k }),
    act(s, key, add, inp) {
      s.now = null; s.edited = null;
      if (key === "mine") return work(s, inp, add);
      if (key === "take") { s.you = JSON.parse(JSON.stringify(s.they)); return add(null, s, `You throw your copy away and take theirs: ${num(s.you.length, "page")}. Your change is gone, and nobody had to trust anybody.`, `You take their chain of ${num(s.you.length, "block")}. Your change is gone, and no trusted operator was needed.`); }
      const n = +key.slice(1);
      if (!s.you[n]) return add(null, s, `Page ${n} isn't in your copy any more. Press one of the pages you see now.`, `Block ${n} isn't in your chain any more. Press one that is.`);
      edit(s, inp, add, n);
    },
    draw(s, { inp, code: C }) {
      const z = s.z, w = whole(s.you, z), from = Math.max(0, s.you.length - 5), V = s.you.slice(from), dy = 60, y0 = 44, N = [], E = [], X = [36, 157, 257, 324];
      [C ? "prev" : "Code before", C ? "tx" : "Your copy", C ? "nonce" : "Lucky number", C ? "hash" : "Own code"].forEach((v, k) => N.push({ k: "h" + k, x: C ? X[k] : [36, 157, 248, 330][k], y: 12, r: .1, v }));
      V.forEach((b, q) => {
        const n = from + q, y = y0 + q * dy, d = digest(b), zeros = d.slice(0, z) === "0".repeat(z), fits = b.prev === (n ? digest(s.you[n - 1]) : ZERO), box = (k, i, v, bw, cls, o) => N.push({ k: k + n, x: X[i], y, box: true, bw, v, cls, ...o });
        box("p", 0, n ? sh(b.prev) : C ? "0" : "none", 64, fits ? "" : "bad");
        box("t", 1, `${n}  ${b.tx}`, 138, n === s.edited ? "wait" : n === s.now ? "on" : "", n ? { tap: "e" + n, lbl: `${C ? "Block" : "Page"} ${n}: ${b.tx}. Press to change it` } : {});
        box("n", 2, b.nonce, 46, n === s.now ? "seen" : "");
        box("d", 3, sh(d), 64, zeros ? "" : "bad");
        if (q + 1 < V.length) {
          const ok = V[q + 1].prev === d, my = y + dy / 2, cls = ok ? "seen" : "bad";
          N.push({ k: "a" + n, x: X[3], y: my, hide: true }, { k: "b" + n, x: 36, y: my, hide: true });
          E.push({ k: "l" + n, a: "d" + n, b: "a" + n, cls }, { k: "m" + n, a: "a" + n, b: "b" + n, cls, v: ok ? (C ? "==" : "same") : C ? "!=" : "not the same" }, { k: "r" + n, a: "b" + n, b: "p" + (n + 1), cls });
        }
      });
      const L = s.you.length, T = s.they.length;
      return [
        { t: "graph", h: y0 + (Math.max(4, V.length) - 1) * dy + 22, mw: 540, alt: C ? "Your chain of blocks, oldest on top" : "Your copy of the notebook, oldest page on top", nodes: N, edges: E },
        { t: "bars", cap: C ? "Blocks that fit together, counted from block 0" : "Pages that fit together, counted from page 0", max: 12, items: [{ k: "y", n: C ? "yours" : "Yours", pic: C ? "laptop" : "notebook", v: w, show: w < L ? `${w} of ${L}` : L, cls: w < L ? "bad" : "" }, { k: "o", n: C ? "theirs" : "Theirs", pic: C ? "world" : "people", v: T, show: T, cls: "seen" }] },
      ];
    },
    goals: [
      { n: { e: "Get the others to accept a page you changed", c: "Get a changed block accepted by choose()" }, ok: x => x.s.won > 0, by: { inp: { zeros: 2, power: .5, page: 3 }, acts: ["mine", "mine", "mine"] } },
      { n: { e: "Change one more page, then make everything fit again without a single guess", c: "Change one more block, then make the chain unbroken again without mining" }, ok: x => x.acts.length > 0 && x.acts.every(a => a[0] === "e") && x.s.tries > 0 && x.s.edited !== null && whole(x.s.you, x.inp.zeros) === x.s.you.length, by: { acts: ["e3", "e3"] } },
      { n: { e: "Make cheating so hard that one changed page costs you 1,000 guesses or more", c: "Make one changed block cost 1,000 hashes or more" }, ok: x => x.end && !x.acts.length && x.s.tries >= 1000, by: { inp: { zeros: 3, power: 2, page: 1 } } },
    ],
    think: ["Two different questions: <b>can you see a change</b>, and <b>which copy is right</b>? Linked codes answer only the first. The second needs a rule that everyone follows.", "Look for work that's <b>hard to do and easy to check</b>. It makes cheating expensive without anybody in charge.", "The deeper a page lies, the more work lies on top of it. So wait for a few more pages before you rely on the newest one.", "Is there one operator whom all writers trust? Then a normal database is much faster and simpler."],
    life: ["Bitcoin works this way, with a far harder puzzle: a new block about every 10 minutes for the whole world.", "In Git, every commit holds the hash of the commit before it, so old history can't be changed unnoticed. There's no puzzle there.", "Many programs you download come with a published hash, so you can check that nothing was changed on the way."],
    map: [["A page", "A block"], ["The page's own code", "<code>digest(block)</code>, a SHA-256 hash"], ["The code of the page before", "<code>prev</code>"], ["The lucky number", "<code>nonce</code>"], ["Trying until the code starts right", "<code>mine()</code>: proof of work"], ["Checking all the pages", "<code>unbroken()</code>"], ["The longest whole copy counts", "<code>choose()</code>"]],
    limit: "The codes and guesses here are real SHA-256, but you see only their first 6 characters, and the puzzle is tiny: 2 zeros take about 256 guesses on average. How fast the others are is your choice, and the picture ends at 12 pages. Real networks compare the total work, not just the length. They also check signatures, so a cheat can't invent payments for others. Many newer ones use proof of stake instead of a puzzle.",
    pre: R`from hashlib import sha256
TX = $TX
class World:
    def __init__(self, zeros, power, mine, unbroken, choose):
        self.z, self.p, self.mine, self.unbroken, self.choose = zeros, power, mine, unbroken, choose
        self.you, self.at, self.left, self.won, self.tries = [], 0, 0, 0, 0
        for n in range(4): self.you.append(mine(n, TX[n], self.h(self.you[-1]) if n else "0" * 64, zeros))
        self.they = [dict(b) for b in self.you]
    def h(self, b): return sha256("|".join(str(b[k]) for k in ("i", "tx", "prev", "nonce")).encode()).hexdigest()
    def e(self, n):
        if n >= len(self.you): return
        t, a = self.you[n]["tx"].rsplit(" ", 1); o = TX[n].rsplit(" ", 1)[1]
        self.you[n]["tx"] = t + " " + (o + "00" if a == o else o)
        self.unbroken(self.you, self.z)
    def take(self): self.you = [dict(b) for b in self.they]
    def work(self):
        n, same = self.unbroken(self.you, self.z), self.you == self.they
        if n >= 12: return
        redo = n < len(self.you)
        b = self.mine(n, self.you[n]["tx"] if redo else TX[n], self.h(self.you[n - 1]) if n else "0" * 64, self.z)
        self.you[n:n + 1] = [b]; self.tries += b["nonce"] + 1
        if same and not redo:
            self.they, self.at, self.left = [dict(x) for x in self.you], 0, 0
            return
        self.left += (b["nonce"] + 1) * self.p
        while self.left >= 1 and len(self.they) < 12:
            k = len(self.they)
            x = {"i": k, "tx": TX[k], "prev": self.h(self.they[-1]), "nonce": self.at}
            self.left -= 1
            if self.h(x).startswith("0" * self.z): self.they.append(x); self.at = 0
            else: self.at += 1
        if self.unbroken(self.you, self.z) == len(self.you):
            got = self.choose(self.they, self.you, self.z)
            if got is self.you: self.they, self.at, self.left, self.won = [dict(x) for x in got], 0, 0, self.won + 1
    def report(self): return [[self.h(b)[:12] for b in self.you], [self.h(b)[:12] for b in self.they], self.won, self.tries]`.replace("$TX", JSON.stringify(TX)),
    py: ({ zeros, power, page }, acts) => [`w = World(${zeros}, ${power}, mine, unbroken, choose)`, `w.e(${page})`, `for _ in range(${4 - page}): w.work()`, ...acts.map(a => a === "mine" ? "w.work()" : a === "take" ? "w.take()" : `w.e(${a.slice(1)})`), "RESULT = w.report()"].join("\n"),
    out: r => { const s = r.steps[r.steps.length - 1].s, f = B => B.map(b => digest(b).slice(0, 12)); return [f(s.you), f(s.they), s.won, s.tries]; },
  });
})();
}
// ==== dist.clocks ====
// Clocks: three people whose watches disagree. Label the same notes with watch times, one counter, or three counters, and compare two notes.
(() => {
  const L = ["A", "B", "C"], N = { A: "Ana", B: "Ben", C: "Cho" }, WHO = { A: "woman", B: "man", C: "person" }, SKEW = { A: 0, B: -9, C: 4 }, Y = { A: 24, B: 110, C: 196 }, MAX = 9;
  const code = t => `<code>${t}</code>`, hm = m => `${9 + Math.floor((60 + m) / 60)}:${String((60 + m) % 60).padStart(2, "0")}`;
  const vec = v => L.map(n => v[n]).join(","), dict = v => `{${L.map(n => `${n}: ${v[n]}`).join(", ")}}`, le = (a, b) => L.every(n => a[n] <= b[n]);
  const WATCH = R`class Node:
    def __init__(self, skew):
        self.skew = skew        # minutes this clock is off

    def event(self, real_time):
        return real_time + self.skew

    def receive(self, stamp, real_time):
        return self.event(real_time)    # stamp is ignored

def compare(a, b):
    if a == b:
        return "equal"
    return "before" if a < b else "after"`;
  const LAMPORT = R`class Node:
    def __init__(self):
        self.clock = 0

    def event(self):            # sending is an event too
        self.clock += 1
        return self.clock

    def receive(self, stamp):   # stamp came with the message
        self.clock = max(self.clock, stamp) + 1
        return self.clock

def compare(a, b):
    if a == b:
        return "concurrent"     # a cause is always smaller
    return "before?" if a < b else "after?"    # only a maybe`;
  const VECTOR = R`class Node:
    def __init__(self, name, names):
        self.name = name
        self.clock = {n: 0 for n in names}

    def event(self):            # sending is an event too
        self.clock[self.name] += 1
        return dict(self.clock)

    def receive(self, stamp):   # stamp came with the message
        self.clock = merge(self.clock, stamp)
        return self.event()

def merge(a, b):
    return {n: max(a[n], b[n]) for n in a}

def compare(a, b):
    le = all(a[n] <= b[n] for n in a)
    ge = all(a[n] >= b[n] for n in a)
    return "before" if le else "after" if ge else "concurrent"`;
  const LN = { watch: { ev: [6], rec: [9, 6], cmp: [12, 14] }, one: { ev: [6, 7], rec: [10, 11] }, three: { ev: [7, 8], rec: [11, 15, 11, 12, 7, 8], cmp: [18, 19, 20] } };

  // every event with all three kinds of label, worked out from the list of what happened
  function work(list) {
    const ev = [], count = { A: 0, B: 0, C: 0 }, lam = { A: 0, B: 0, C: 0 }, v = { A: { A: 0, B: 0, C: 0 }, B: { A: 0, B: 0, C: 0 }, C: { A: 0, B: 0, C: 0 } }, last = {};
    const add = (p, from) => {
      const had = lam[p], hadV = { ...v[p] };
      if (from) { lam[p] = Math.max(lam[p], from.lam); for (const n of L) v[p][n] = Math.max(v[p][n], from.vec[n]); }
      lam[p]++; v[p][p]++; const real = ev.length * 2, e = { id: p + ++count[p], p, real, watch: real + SKEW[p], lam: lam[p], vec: { ...v[p] }, had, hadV, pre: [last[p], from && from.id].filter(Boolean), from: from ? from.id : null };
      last[p] = e.id; ev.push(e); return e;
    };
    for (const x of list) { const e = add(x[0]); if (x[1]) { e.to = x[1]; add(x[1], e); } }
    return ev;
  }
  const label = (e, k) => k === "watch" ? hm(e.watch) : k === "one" ? String(e.lam) : vec(e.vec);
  // the chain of notes and messages that leads from a to b, if there is one
  function path(ev, a, b) { const get = id => ev.find(e => e.id === id), go = (id, way) => id === a ? [id, ...way] : get(id).pre.map(p => go(p, [id, ...way])).find(Boolean); return go(b, []) || null; }
  const pair = (ev, cmp) => cmp.length === 2 && cmp.every(id => ev.some(e => e.id === id)) ? ev.filter(e => cmp.includes(e.id)) : null;
  const valid = x => /^[ABC][ABC]?$/.test(x) && x[0] !== x[1], room = list => list.reduce((a, x) => a + x.length, 0);

  function told(e, k) {   // one note, one sentence per view
    const me = N[e.p], msg = e.from && e.from[0], E = `${me} ${e.from ? `gets ${N[msg]}'s message` : e.to ? `sends a message to ${N[e.to]}` : "writes a note"} (${e.id})`, C = e.from ? `${code(e.id)} receives the message sent at ${code(e.from)}` : e.to ? `${code(e.id)} sends a message to ${e.to}` : `${code(e.id)} is a local event`;
    const early = e.from && e.watch < e.src.watch, first = e.real < 3;
    if (k === "watch") return [`${E}. ${me}'s watch says ${hm(e.watch)}.${early ? ` So the message seems to arrive ${e.src.watch - e.watch} minutes before it was sent.` : e.p === "A" ? "" : e.real < 7 ? ` The right time is ${hm(e.real)}, but ${me} can't know that.` : ` The right time is ${hm(e.real)}.`}`, `${C}. Its own clock says ${code(hm(e.watch))}: real time ${hm(e.real)}, skew ${SKEW[e.p] > 0 ? "+" : ""}${SKEW[e.p]} minutes.${early ? " It looks older than its own cause." : ""}`];
    if (k === "one") return e.from ? [`${E}. It carries a ${e.src.lam}, and ${me} had ${e.had}. The larger one plus 1 gives ${e.lam}${e.had < 1 ? ", so getting the message has a larger number than sending it" : ": later than both"}.`, `${C}. ${code(`max(${e.had}, ${e.src.lam}) + 1 = ${e.lam}`)}, larger than the send, and larger than everything before it here.`]
      : [`${E}. ${me} counts one up and writes ${e.lam} on it.${e.to ? " The number travels with the message." : ""}`, `${C}: ${code("clock += 1")} gives ${code(e.lam)}.${e.to ? " It travels with the message as " + code("stamp") + "." : ""}`];
    return e.from ? [`${E} and takes the larger number in each place. Then ${me}'s own number goes up by 1. Now the note shows all that ${me} has heard of.`, `${C}. ${code("merge")} takes the larger count for each node, then ${code(`clock["${e.p}"]`)} goes up: ${code(dict(e.vec))}.`]
      : [`${E}. Only ${me}'s own number goes up by 1. ${L.some(n => n !== e.p && e.vec[n]) ? `The other two show what ${me} knows from messages.` : first ? `The other two stay, because ${me} hasn't heard from anyone.` : `${me} hasn't heard from anyone yet, so the other two are 0.`}`, `${C}: only ${code(`clock["${e.p}"]`)} goes up. Stamp: ${code(dict(e.vec))}.`];
  }
  function askAt(e, k, nth) {   // questions about a message that arrives
    const me = N[e.p];
    if (k === "watch" && nth === 1 && SKEW[e.p] < SKEW[e.from[0]]) return { q: { e: `${N[e.from[0]]} sent this at ${hm(e.src.watch)}. ${me} gets it now. What will ${me}'s watch say?`, c: `The message was sent at ${hm(e.src.watch)}. What timestamp does the receive get at ${e.p}?` }, opts: [{ e: "The same time", c: `Exactly ${hm(e.src.watch)}` }, { e: "A later time", c: `Later than ${hm(e.src.watch)}` }, { e: "An earlier time", c: `Earlier than ${hm(e.src.watch)}` }], a: e.watch < e.src.watch ? 2 : e.watch > e.src.watch ? 1 : 0, why: { e: `${me}'s watch is ${SKEW[e.from[0]] - SKEW[e.p]} minutes behind ${N[e.from[0]]}'s. On paper the message arrives before it was sent.`, c: `Clock skew of ${SKEW[e.from[0]] - SKEW[e.p]} minutes is larger than the time the message took, so it seems to arrive before it was sent.` } };
    if (k === "one" && nth <= 2) { const o = [...new Set([e.had + 1, e.src.lam, e.lam])].sort((a, b) => a - b); return { q: { e: `${me} last wrote ${e.had || "nothing (0)"}. The message carries a ${e.src.lam}. Which number does ${me} write now?`, c: `${e.p}'s clock is ${e.had}, the stamp is ${e.src.lam}. What is clock after receive()?` }, opts: o.map(String), a: o.indexOf(e.lam), why: { e: `It must be larger than both: ${me} gets the message after it was sent, and after everything ${me} did before.`, c: `max(${e.had}, ${e.src.lam}) + 1. It must be larger than both, because both came before.` } }; }
    if (k === "three" && (nth === 2 || nth === 1 && e.hadV[e.p])) { const wrong = [vec(e.src.vec), vec({ ...e.hadV, [e.p]: e.hadV[e.p] + 1 })].filter(x => x !== vec(e.vec)), o = [...new Set([wrong[0], vec(e.vec), ...wrong.slice(1)].filter(Boolean))]; return o.length < 2 ? null : { q: { e: `${me} has ${vec(e.hadV)} and gets ${vec(e.src.vec)}. What does ${me} write now?`, c: `${e.p} has ${vec(e.hadV)} (A,B,C) and receives ${vec(e.src.vec)}. What is its clock afterwards?` }, opts: o, a: o.indexOf(vec(e.vec)), why: { e: `The larger number in each place, and then 1 more in ${me}'s own place, because getting a message counts too.`, c: `Element-wise max first, then its own entry goes up by one: the receive is an event as well.` } }; }
    return null;
  }
  function verdict(ev, x, y, k) {   // x is left of y in the picture, so y can never have caused x
    const P = path(ev, x.id, y.id), way = P && P.join(" → "), X = x.id, Y2 = y.id, wx = x.watch, wy = y.watch;
    const ask = { q: { e: `In the evening, the friends look at ${X} and ${Y2}. What can they be sure of?`, c: `How are ${X} and ${Y2} related?` }, opts: [{ e: `${X} came before ${Y2}`, c: `${X} happened before ${Y2}` }, { e: `${Y2} came before ${X}`, c: `${Y2} happened before ${X}` }, { e: "Neither could know of the other", c: "They are concurrent" }], a: P ? 0 : 2,
      why: P ? { e: `Follow the lines: ${way}. News could travel all the way, so this order is certain.`, c: `There is a path of events and messages: ${way}.` } : { e: `No line leads from ${X} to ${Y2} or back. So the friends can't prove an order, whatever is written on the notes.`, c: `No path of events and messages joins them in either direction.` } };
    let e, c;
    if (k === "watch") {
      const first = wx < wy ? X : wx > wy ? Y2 : null;
      e = x.p === y.p ? `Both notes are ${N[x.p]}'s, so they carry times from one watch, and ${X} is first. The trouble starts when two watches are compared.` : P ? first === X ? `Here the watches agree with the lines: ${X} is first. But that's luck: with other mistakes the order could turn round.` : `The watches ${first ? `claim that ${Y2} came first` : "show the same time"}. That can't be: ${Y2} could only happen after ${X}.` : first === X ? `The watches say that ${X} came first. That's right, but only by luck: no message links the two notes, so the friends can't prove it.` : first ? `The watches say that ${Y2} came first. The picture shows that it didn't, but the friends can't see that: no message links the two notes.` : `The watches show the same time. But ${X} came first, and the friends can't see that: no message links the two notes.`;
      c = x.p === y.p ? `Both stamps come from the clock of ${x.p}, so ${code("compare")} says "before". That holds as long as nobody sets this clock back.` : P ? first === X ? `${code("compare")} says "before". That's luck: with another skew it would be wrong.` : `Wall clocks say "${first ? "after" : "equal"}", which is wrong. If the later timestamp won, ${first ? "the newer write would be thrown away" : "it would be a coin toss which write stays"}.` : `Wall clocks say "${wx < wy ? "before" : wx > wy ? "after" : "equal"}". They can't express "concurrent", so last-write-wins would silently drop one of the two.`;
      e += " Now open <b>Change it</b> and choose One number."; c += " Now open <b>Change it</b> and choose Lamport.";
    } else if (k === "one") {
      e = P ? `${X} has ${x.lam}, ${Y2} has ${y.lam}. When one led to the other, the number always grows. But the numbers alone can't prove it.` : x.lam === y.lam ? `Both have the number ${x.lam}. That is sure proof that neither led to the other.` : `${x.lam} and ${y.lam} look like an order. But no line leads from one note to the other, so a smaller number doesn't prove "earlier". Now open <b>Change it</b> and choose Three numbers.`;
      c = P ? `L(${X}) = ${x.lam} &lt; L(${Y2}) = ${y.lam}. A cause always has the smaller number, but a smaller number alone doesn't prove a cause.` : x.lam === y.lam ? `Equal Lamport numbers on two nodes: neither caused the other. A tie is often broken by the node's name.` : `L(${X}) = ${x.lam} and L(${Y2}) = ${y.lam}, yet they are concurrent. Lamport clocks can't show that. Vector clocks can: open <b>Change it</b>.`;
    } else {
      const more = L.find(n => x.vec[n] > y.vec[n]), less = L.find(n => x.vec[n] < y.vec[n]);
      e = P ? `No number of ${X} is larger than the one of ${Y2} in the same place. So ${x.p === y.p ? `${N[y.p]} wrote ${Y2} after ${X}` : `${N[y.p]} had heard of ${X}`}, and the order is certain.` : `${X} is ahead for ${N[more]} (${x.vec[more]} against ${y.vec[more]}), ${Y2} is ahead for ${N[less]}. So neither had heard of the other. Now press two other notes, or add a message.`;
      c = P ? `${code(vec(x.vec))} ≤ ${code(vec(y.vec))} in every place: ${X} happened before ${Y2}.` : `${X} is larger at ${more}, ${Y2} is larger at ${less}: ${code("\"concurrent\"")}. If both wrote the same data, that's a real conflict: keep both and merge.`;
    }
    const li = k === "watch" ? wx === wy ? [12, 13] : [12, 14] : k === "three" ? LN[k].cmp : x.lam === y.lam ? [14, 15] : [14, 16];
    return { P, e, c, ask, li };
  }
  const verb = { watch: ["What the watches say", "wall clock"], one: ["What the numbers say", "Lamport"], three: ["What the numbers say", "vector clock"] };
  const answer = (x, y, k) => k === "watch" ? x.watch < y.watch ? "before" : x.watch > y.watch ? "after" : "equal" : k === "one" ? x.lam === y.lam ? "concurrent" : x.lam < y.lam ? "before?" : "after?" : le(x.vec, y.vec) ? "before" : "concurrent";

  const ST = ["A", "AB", "C", "BC", "A"];
  PLAY({
    id: "dist.clocks",
    name: { e: "Which note was written first?", c: "Wall clocks, Lamport and vector clocks" },
    story: { e: "Three friends hunt for treasure in different parts of town. They note all they find, send and get. But their watches disagree.", c: "Three <b>nodes</b> with their events and messages, in real order from left to right. Each <b>event</b> gets a stamp from its node's clock." },
    task: ({ clock }) => ({
      watch: { e: "See if the watches get the order right. Then press two notes to check another pair.", c: "See if wall clocks get the order right. Then press two events to check another pair." },
      one: { e: "See what one number on each note can tell you. Then press two notes to compare them.", c: "See what Lamport numbers can tell you. Then press two events to compare them." },
      three: { e: "See what three numbers on each note can tell you. Then press two notes to compare them.", c: "See what vector clocks can tell you. Then press two events to compare them." } })[clock],
    press: { e: "Press two notes to compare them. To add one, press a friend twice, or two friends: the first sends a message.", c: "Press two events to compare them. To add one, press a node twice, or two nodes: the first sends a message." },
    watch: ({ clock }) => ({
      watch: { e: "Things happen from left to right. Do the times under the notes grow in the same order?", c: "Real time runs from left to right. Do the timestamps under the events grow in the same order?" },
      one: { e: "Follow the lines from note to note. Does the number ever get smaller?", c: "Follow the lines from event to event. Does the number ever get smaller?" },
      three: { e: "The zeros. A zero says: I know nothing of this friend's notes yet. When does one go away?", c: "The zeros. A 0 says: this node knows of no event on that node yet. When does one go away?" } })[clock],
    got: ({ clock }) => ({
      watch: { e: "Watches disagree, so the times of two friends don't show which note came first. Messages do: each one is sent before it arrives. If no chain of messages links their notes, nobody can prove an order.", c: "The clocks of two nodes disagree, so a later timestamp doesn't prove a later event, and last-write-wins can drop the newer write. Messages do prove an order: a send happens before its receive." },
      one: { e: "One number is enough to never put an answer before its question, because whoever gets a message counts on from the larger number. But a smaller number alone doesn't prove that a note came first.", c: "On a receive, <code>clock</code> becomes <code>max(clock, stamp) + 1</code>. So a cause always has a smaller number than its effect. But a smaller number alone doesn't prove a cause." },
      three: { e: "With one number for each friend, a note shows all that its writer had heard of. So now you can tell the two cases apart: one note came after the other, or neither writer knew of the other note.", c: "A vector clock has one counter per node. If no entry of a is larger than in b, a happened before b. If each is ahead in some entry, the two are concurrent, and one number can't show you that." } })[clock],
    quiz: ({ clock }) => ({
      watch: { q: { e: "Two cameras have clocks that can be 5 minutes wrong. One films a cat at 3:01, the other a dog at 3:04. What do the times prove?", c: "The clocks of two servers can each be 50 ms off. Each server stores one write, and the timestamps are 20 ms apart. What do they prove?" },
        opts: [{ e: "The cat came first, because 3:01 is earlier", c: "The smaller one was written first" }, { e: "Nothing about the order", c: "Nothing about the order" }, { e: "Both came at the same moment", c: "The two writes are concurrent" }], a: 1,
        why: { e: "The times are only 3 minutes apart, and each clock can be 5 minutes wrong. So the dog may have come first. Times prove an order only when they are further apart than both errors together.", c: "The gap is smaller than the error, so either write may be the first one. And concurrent means that neither writer knew of the other write. The time on a clock can't show that." } },
      one: { q: { e: "Two friends number their notes all day, but nobody sends a message. One friend's note says 2, the other friend's says 9. Which came first?", c: "Two nodes run all day and never get a message. An event on one has the Lamport number 2, an event on the other has 9. How are they related?" },
        opts: [{ e: "The 2, because it's the smaller number", c: "The 2 happened before the 9" }, { e: "The 9, because that friend was quicker", c: "The 9 happened before the 2" }, { e: "The numbers can't tell", c: "They are concurrent" }], a: 2,
        why: { e: "Each friend counts alone, so a 9 only means: this is my ninth note. The numbers of two friends have something to do with each other only after a message has carried one across.", c: "Each node only counts its own events here. Without a message, nothing on one node can cause anything on the other, whatever the numbers say." } },
      three: { q: { e: "Two copies of a plan count the changes made by Ana, Ben and Cho. One says 2,1,0 and the other says 2,3,1. Which one do you keep?", c: "Two replicas hold the same key, one with the vector clock 2,1,0 and the other with 2,3,1. What should a read return?" },
        opts: [{ e: "The second: it has all the changes", c: "The second: it includes the first" }, { e: "Both, because the numbers are different", c: "Both, because the clocks are different" }, { e: "The one that was saved last, by the time on it", c: "The one with the later timestamp" }], a: 0,
        why: { e: "The second copy is as large or larger in every place, so it has every change of the first one, and more. You need both copies only when each is ahead in some place.", c: "No entry of 2,1,0 is larger than in 2,3,1, so the second write knew of the first one. It would be a conflict only if each were ahead in some entry." } } })[clock],
    start: { clock: "watch", ev: ST, cmp: ["C1", "B2"], from: null, free: false },
    inputs: [
      { k: "clock", n: { e: "Write on each note", c: "Clock" }, t: "pick", opts: [["watch", { e: "Watch time", c: "Wall clock" }], ["one", { e: "One number", c: "Lamport" }], ["three", { e: "Three numbers", c: "Vector" }]] },
      { k: "ev", n: { e: "All so far (AB: Ana to Ben)", c: "Events (AB: A to B)" }, t: "list", raw: true },
    ],
    keep: true,
    fix(inp, k) { inp.ev = inp.ev.map(x => String(x).toUpperCase()); if (k === "ev") { inp.free = false; inp.from = null; } return inp; },
    check({ ev }) { const b = ev.find(x => !valid(x)); return b ? `"${b.slice(0, 8)}" isn't something that can happen. Write A, B or C for a note, or two different letters for a message, such as AB.` : room(ev) > MAX ? "There is no room for more. Open Change it and press Empty page, or make the list there shorter." : ""; },
    tries: [
      { n: { e: "Empty page", c: "No events" }, inp: { clock: "one", ev: [], cmp: [], from: null, free: true } },
      { n: { e: "News goes round", c: "A chain of messages" }, inp: { clock: "one", ev: ["AB", "BC", "CA", "B"], cmp: ["A1", "A2"], from: null, free: false } },
      { n: { e: "Nobody talks", c: "No messages" }, inp: { clock: "three", ev: ["A", "B", "C", "A", "B"], cmp: ["A2", "B1"], from: null, free: false } },
    ],
    random(r) { const ev = [], n = 3 + Math.floor(r() * 3); for (let i = 0; i < n; i++) { const a = Math.floor(r() * 3), m = r() < .6; if (room(ev) + 1 + m > MAX) break; ev.push(L[a] + (m ? L[(a + 1 + Math.floor(r() * 2)) % 3] : "")); } return { clock: ["watch", "one", "three"][Math.floor(r() * 3)], ev, cmp: [], from: null, free: false }; },
    hint: { e: "Press two notes to compare them. To add one, press a friend: the same friend again writes a note, another friend gets a message.", c: "Press two events to compare them. To add one, press a node: the same node again is a local event, another node receives a message." },
    code: ({ clock }) => ({ watch: WATCH, one: LAMPORT, three: VECTOR })[clock],
    run({ clock, ev: list, cmp, from, free }, add) {
      const all = work(list), s = { ev: [], now: [], pick: [], P: null, from, end: false }; let nth = 0;
      all.forEach(e => { if (e.from) e.src = all.find(x => x.id === e.from); });
      const lines = e => e.from ? LN[clock].rec : LN[clock].ev;
      let two = pair(all, cmp);
      const compare = first => {
        const V = verdict(all, two[0], two[1], clock); s.now = []; s.pick = two.map(e => e.id);
        if (first) add(null, s, `${two[0].id} says ${label(two[0], clock)}, ${two[1].id} says ${label(two[1], clock)}. Follow the lines from left to right, then press Next.`, `Stamps: ${code(label(two[0], clock))} for ${two[0].id} and ${code(label(two[1], clock))} for ${two[1].id}. Press Next to compare them.`);
        s.P = V.P; s.end = true; add(V.li, s, V.e, V.c, V.ask);
      };
      const out = () => [all.map(e => clock === "watch" ? e.watch : clock === "one" ? e.lam : e.vec), two ? answer(two[0], two[1], clock) : null];
      if (free) {
        s.ev = all;
        if (from) add(null, s, `${N[from]} is ready. Press ${N[from]} again to write a note, or press another friend to send them a message.`, `Node ${from} is chosen. Press it again for a local event, or press another node to send it a message.`);
        else if (two) compare(true);
        else if (cmp.length === 1 && all.some(e => e.id === cmp[0])) { s.pick = cmp; add(null, s, `${cmp[0]} is picked. Now press the note you want to compare it with.`, `${code(cmp[0])} is picked. Now press the event to compare it with.`); }
        else if (!all.length) add(null, s, "Nothing has happened yet. Press a friend on the left to begin.", "No events yet. Press a node on the left to begin.");
        else { const e = all[all.length - 1], T = told(e, clock); s.now = list[list.length - 1][1] ? all.slice(-2).map(x => x.id) : [e.id]; add(lines(e), s, T[0], T[1]); }
        return out();
      }
      add(null, s, { watch: "Ana's watch is right, Ben's is 9 minutes slow, Cho's is 4 minutes fast. None of them knows it.", one: "Everybody forgets the watches and starts to count at 0. The number goes on every note and every message.", three: "Everybody keeps three numbers, in the order Ana, Ben, Cho: how many notes and messages of each friend they have heard of. All start at 0,0,0." }[clock], { watch: "Each node stamps its events with its own clock. B is 9 minutes slow, C is 4 minutes fast.", one: `One counter for each node, starting at 0. It goes up with every event and travels with every message.`, three: "One counter per node, on every node. Shown as A,B,C, starting at 0,0,0." }[clock]);
      all.forEach((e, i) => { s.ev = all.slice(0, i + 1); s.now = [e.id]; if (e.from) nth++; const T = told(e, clock); add(lines(e), s, T[0], T[1], e.from ? askAt(e, clock, nth) : null); });
      if (!two) for (const x of all) for (const y of all) if (!two && x.real < y.real && x.p !== y.p && !path(all, x.id, y.id)) two = [x, y];
      if (!two && all.length > 1) two = [all[0], all[all.length - 1]];
      if (two) compare(false); else { s.end = true; s.now = []; add(null, s, "Two notes are needed to compare anything. Press a friend to add one.", "Comparing needs two events. Press a node to add one."); }
      return out();
    },
    draw(s, { inp, code: c }) {
      const cols = Math.max(7, room(inp.ev)), dx = 268 / (cols - 1), X = e => 76 + e.real / 2 * dx, k = inp.clock, get = id => s.ev.find(e => e.id === id), on = (a, b) => s.P && s.P.includes(a) && s.P.includes(b);
      const nodes = [], edges = [];   // "u" + id: a point under a note's label, so that no message runs through the label
      for (const p of L) {
        const mine = s.ev.filter(e => e.p === p);
        nodes.push({ k: "p" + p, x: 31, y: Y[p], pic: c ? "server" : WHO[p], pw: 44, v: c ? p : N[p], sub: k !== "watch" ? "" : c ? `skew ${SKEW[p] > 0 ? "+" : ""}${SKEW[p]}` : SKEW[p] ? `${Math.abs(SKEW[p])} min ${SKEW[p] < 0 ? "slow" : "fast"}` : "on time", tap: "p" + p, cls: inp.from === p ? "on" : "", lbl: inp.from === p ? `${N[p]}: press again to write a note` : inp.from ? `Send ${N[p]} a message from ${N[inp.from]}` : `Choose ${N[p]}, to write a note or send a message` }, { k: "z" + p, x: 358, y: Y[p], hide: true });
        [...mine, null].forEach((e, i) => { const a = i ? "e" + mine[i - 1].id : "p" + p; edges.push({ k: "l" + p + i, a, b: e ? "e" + e.id : "z" + p, cls: e && i && on(mine[i - 1].id, e.id) ? "ok" : e ? "" : "dim" }); });
      }
      s.ev.forEach(e => { nodes.push({ k: "e" + e.id, x: X(e), y: Y[e.p], r: 15, v: e.id, sub: label(e, k), tap: "e" + e.id, cls: s.pick.includes(e.id) ? "on" : s.now.includes(e.id) ? "seen" : "", lbl: `${e.id}, ${label(e, k)}. Press to compare` }, { k: "u" + e.id, x: X(e), y: Y[e.p] + 35, hide: true }); if (e.from) edges.push({ k: "m" + e.id, a: (Y[e.from[0]] < Y[e.p] ? "u" : "e") + e.from, b: (Y[e.from[0]] > Y[e.p] ? "u" : "e") + e.id, dir: true, cls: on(e.from, e.id) ? "ok" : s.now.includes(e.id) ? "on" : "" }); });
      const [x, y] = s.pick.map(get).filter(Boolean).sort((a, b) => a.real - b.real), out = [{ t: "graph", h: k === "watch" ? 254 : 240, mw: 600, cap: c ? "Events in real order, from left to right" : "What really happened, from left to right", can: c ? "Press two events to compare them" : "Press two notes to compare them", alt: c ? "Three nodes with their events and messages, time to the right" : "Three friends with their notes and messages, time to the right", nodes, edges }];
      if (s.end && y) { const A = answer(x, y, k), W = { before: `${x.id} first`, after: `${y.id} first`, equal: "same time", concurrent: c ? "concurrent" : "no order", "before?": c ? `maybe ${x.id} → ${y.id}` : `maybe ${x.id} first`, "after?": c ? `maybe ${y.id} → ${x.id}` : `maybe ${y.id} first` }[A];
        const truth = s.P ? c ? `${x.id} → ${y.id}` : `${x.id} first` : c ? "concurrent" : "no order", good = A === (s.P ? "before" : "concurrent");
        out.push({ t: "vars", items: [[verb[k][c ? 1 : 0], W, good ? "ok" : A.endsWith("?") ? "wait" : "bad"], [c ? "causal order" : "What the lines prove", truth, "ok"]] }); }
      return out;
    },
    tap(k, s, inp) {
      const id = k.slice(1);
      if (k[0] === "p") { if (!inp.from) inp.from = id; else { inp.ev.push(inp.from === id ? id : inp.from + id); inp.from = null; } inp.cmp = []; inp.free = true; return { inp }; }
      inp.cmp = inp.free && inp.cmp.length === 1 && inp.cmp[0] !== id ? [inp.cmp[0], id] : [id]; inp.from = null; inp.free = true; return { inp };
    },
    goals: [
      { n: { e: "Find two notes, linked by a message, that the watches put in the wrong order", c: "Find two events whose wall clock timestamps contradict happened-before" }, ok: x => { const p = x.end && x.s.end && x.inp.clock === "watch" && x.s.P && pair(work(x.inp.ev), x.s.pick); return !!p && p[0].watch > p[1].watch; }, by: { inp: { clock: "watch", ev: ST, cmp: ["A2", "B1"], from: null, free: true } } },
      { n: { e: "Open Change it and choose One number. Then compare two notes with the same number", c: "Open Change it and choose Lamport. Then compare two events with equal numbers" }, ok: x => { const p = x.end && x.s.end && x.inp.clock === "one" && pair(work(x.inp.ev), x.s.pick); return !!p && p[0].lam === p[1].lam; }, by: { inp: { clock: "one", ev: ST, cmp: ["A1", "C1"], from: null, free: true } } },
      { n: { e: "Open Change it and choose Three numbers. Then add something that gives Ana a note without a 0", c: "Open Change it and choose Vector. Then add events until one of A's clocks has no 0" }, ok: x => x.end && x.inp.clock === "three" && x.inp.free && x.s.ev.some(e => e.p === "A" && L.every(n => e.vec[n])), by: { inp: { clock: "three", ev: ST.concat("CA"), cmp: [], from: null, free: true } } },
    ],
    think: ["Ask \"could this one have <b>known about</b> that one?\" instead of \"what time was it?\". Only a message can carry news.", "If you only need some order that never puts an answer before its question, one number is enough.", "If two people may change the same thing without knowing it, you need one number for each of them. Then you can see the clash and merge."],
    life: ["In a group chat, an answer that quotes the question makes the order clear, even if the times shown are odd.", "Git keeps parents instead of trusting dates. Two branches from the same commit are concurrent work, and they get merged.", "Some databases use version vectors to notice that two copies were changed without knowing of each other."],
    map: [["A friend", "A node"], ["Writing a note", "A local event"], ["The number on a message", "<code>stamp</code>"], ["The watch is wrong", "Clock skew"], ["One number", "A Lamport clock"], ["Three numbers", "A vector clock"], ["Neither could know of the other", "Concurrent"]],
    limit: "The page shows the real order from left to right, 2 minutes apart, which no computer in a real system can see. Here every message arrives before the next thing happens. Real ones can take longer and overtake each other. Servers that set their clocks over the network are usually off by milliseconds, not minutes, but they drift all the time. With thousands of nodes a vector gets long, so real systems shorten it.",
    pre: R`def play(clock, make, events, skew, pair, compare):
    nodes, out, count, by = {n: make(n) for n in "ABC"}, [], {}, {}
    def do(n, stamp=None):
        t = (2 * len(out),) if clock == "watch" else ()
        r = nodes[n].event(*t) if stamp is None else nodes[n].receive(stamp, *t)
        count[n] = count.get(n, 0) + 1; by[n + str(count[n])] = r; out.append(r); return r
    for e in events:
        s = do(e[0])
        if len(e) > 1: do(e[1], s)
    return [out, compare(by[pair[0]], by[pair[1]]) if pair else None]`,
    py(inp) { const st = PLAYER.run(PLAYS["dist.clocks"], inp).steps, s = st[st.length - 1].s, q = s.end && s.pick.length === 2 ? s.pick : null, make = { watch: `lambda n: Node(${JSON.stringify(SKEW)}[n])`, one: "lambda n: Node()", three: 'lambda n: Node(n, "ABC")' }[inp.clock]; return `play("${inp.clock}", ${make}, ${JSON.stringify(inp.ev)}, 0, ${q ? JSON.stringify(q) : "None"}, compare)`; },
  });
})();
// ==== dist.consensus ====
{
// Consensus (Raft): five friends, one captain, one shared list of plans. Switch phones off, cut the line, and see which plans count.
(() => {
  const ID = ["A", "B", "C", "D", "E"], NM = ["Ada", "Bo", "Cy", "Di", "Eli"], PLAN = ["Film", "Swim", "Cake", "Hike", "Band", "Golf", "Quiz", "Boat"];
  const COL = { 3: [68, 204, 292], 4: [48, 122, 238, 312], 5: [35, 103, 189, 257, 325] }, CUT = { 3: 136, 4: 180, 5: 146 }, FACE = ["woman", "man", "person", "woman", "man"], ROWS = 3;   // each friend's column, and where the line can break
  const ORDER = { 3: [0, 2, 1], 4: [0, 3, 1, 2], 5: [0, 4, 2, 1, 3] };   // who runs out of patience first (a real server waits a random time)
  const LEFT = { 3: [0], 4: [0, 1], 5: [0, 1] };
  const code = t => `<code>${t}</code>`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], nm = i => NM[i], id = i => code(ID[i]);
  const plan = x => PLAN[(+x.slice(2) - 1) % PLAN.length];   // "x=3" is the third plan
  const SRC = R`class Server:
    def __init__(self, name):
        self.name, self.term, self.voted = name, 0, None
        self.log, self.committed = [], 0   # (term, command)
    def last(self):
        return (self.log or [(0, "")])[-1][0], len(self.log)
    def vote(self, term, candidate, last):
        if term > self.term:
            self.term, self.voted = term, None
        free = term == self.term and not self.voted
        if free and last >= self.last():
            self.voted = candidate
            return True
        return False

def elect(me, group, size):
    term, last = me.term + 1, me.last()
    votes = sum(s.vote(term, me.name, last) for s in group)
    return votes > size // 2

def replicate(leader, group, size):
    for s in group:
        s.log, s.term = list(leader.log), leader.term
    if (len(group) > size // 2
            and leader.last()[0] == leader.term):
        leader.committed = len(leader.log)`;
  // ---------- the servers ----------
  const last = n => [n.log.length ? n.log[n.log.length - 1][0] : 0, n.log.length], older = (a, b) => a[0] < b[0] || a[0] === b[0] && a[1] < b[1];
  const sides = s => s.cut ? [LEFT[s.n.length], s.n.map((_, i) => i).filter(i => !LEFT[s.n.length].includes(i))] : [s.n.map((_, i) => i)];
  const reach = (s, i) => sides(s).find(g => g.includes(i)).filter(j => s.up[j]);
  const leaders = s => s.n.map((x, i) => x.leader && s.up[i] ? i : -1).filter(i => i >= 0).sort((a, b) => s.n[b].term - s.n[a].term);
  const maj = s => Math.floor(s.n.length / 2) + 1;
  function elect(s, i) {
    const me = s.n[i], g = reach(s, i), term = me.term + 1, l = last(me), yes = [], no = [];
    for (const j of g) { const x = s.n[j]; if (term > x.term) { x.term = term; x.voted = null; } if (term < x.term || x.voted !== null || older(l, last(x))) no.push([j, older(l, last(x)) ? "old" : "term"]); else { x.voted = i; yes.push(j); } }
    return { g, term, yes, no, won: yes.length * 2 > s.n.length };
  }
  // a leader calls everyone it can reach. It returns what changed
  function contact(s, i) {
    const me = s.n[i], g = reach(s, i), top = Math.max(...g.map(j => s.n[j].term)), o = { g, gone: [], down: null, counts: false, was: me.committed };
    if (top > me.term) { o.down = g.find(j => s.n[j].term === top); me.term = top; me.voted = null; me.leader = false; return o; }
    for (const j of g) { const x = s.n[j]; if (j === i) continue; x.log.forEach((e, k) => { if (!me.log[k] || me.log[k][0] !== e[0] || me.log[k][1] !== e[1]) o.gone.push([j, e[1]]); }); if (x.leader) { x.leader = false; o.old = j; } x.log = me.log.map(e => e.slice()); x.term = me.term; }
    if (g.length * 2 > s.n.length && last(me)[0] === me.term) { me.committed = me.log.length; o.counts = true; }
    for (const j of g) s.n[j].committed = Math.max(s.n[j].committed, me.committed);
    if (o.gone.length) s.gone = true;
    return o;
  }
  const quiet = s => { s.msg = []; s.ask = null; };
  const once = (s, k, q) => s.asked[k] ? null : (s.asked[k] = 1, q);
  const calls = (s, i, to, v, c, cls) => { s.m++; s.msg = to.filter(j => j !== i).map(j => ({ k: s.m + "-" + j, a: i, b: j, v, c, cls })); };
  const RL = [22, 23], RC = [22, 23, 24, 25, 26];

  function write(s, i, add) {
    quiet(s); const size = s.n.length;
    if (i === undefined) return add(null, s, "There is no captain, so nobody may write a plan. Let time pass first, so that somebody asks for votes.", "No leader, so the write is refused. The client must try again after an election.");
    const me = s.n[i], g = reach(s, i), x = "x=" + ++s.w, ok = g.length * 2 > size, stale = leaders(s)[0] !== i || leaders(s).length > 1 && !ok; me.log.push([me.term, x]);
    const wait = me.log.length - me.committed, up = s.up.filter(Boolean).length; contact(s, i); calls(s, i, g, plan(x), x, ok ? "ok" : "");
    if (ok && size === 5 && up === 3) s.lean = true;
    const q = ok ? null : once(s, "few", { q: { e: `${nm(i)} is captain, writes "${plan(x)}", and ${g.length > 1 ? `reaches only ${and(g.filter(j => j !== i).map(nm))}` : "reaches nobody"}. Does the plan count?`, c: `Leader ${ID[i]} appends ${x} and reaches ${g.length - 1} of the ${size - 1} others. Is the entry committed?` }, opts: [{ e: "Yes, the captain wrote it", c: "Yes, the leader has it" }, { e: `No, ${g.length} of ${size} is too few`, c: `No, ${g.length} of ${size} is no majority` }], a: 1, why: { e: `It has to be in ${maj(s)} notebooks. With fewer, the others could agree on something else and never know.`, c: `An entry is committed when a majority (${maj(s)} of ${size}) stores it. The leader's own copy isn't enough.` } });
    add(ok ? RC : [...RL, 24], s, ok ? `${nm(i)} writes "${plan(x)}" and phones it through. It's now in ${g.length} of ${size} notebooks, more than half, so it counts for good.${wait > 1 ? " Older plans that were waiting count now too." : ""}` : `${nm(i)} writes "${plan(x)}", but only ${g.length} of ${size} notebooks ${g.length === 1 ? "has" : "have"} it. It gets a question mark: nobody may act on it yet.`,
      ok ? `${id(i)} appends ${code(x)} in term ${me.term}. ${g.length} of ${size} store it, a majority, so ${code("committed")} moves to ${me.committed}.` : `${id(i)} appends ${code(x)}, but ${g.length} of ${size} is no majority. ${code("committed")} stays at ${me.committed}, and the client gets no "done".`, q);
  }
  function election(s, i, add) {
    quiet(s); const g = reach(s, i), size = s.n.length, rival = leaders(s).find(j => !g.includes(j)), strong = rival !== undefined && reach(s, rival).length * 2 > size; s.ask = i;
    const t = s.n[i].term + 1, first = !s.asked.elect; s.asked.elect = 1; calls(s, i, g, "me?", "vote?", "");
    add([17], s, first ? `Nobody has heard from a captain. ${nm(i)} loses patience first and asks for votes, for round ${t}.` : `No call from a captain. ${nm(i)} loses patience first and asks for votes, for round ${t}.`, `${id(i)} hears no heartbeat before its timeout. It becomes a candidate for term ${t} and asks for votes.`);
    const l = last(s.n[i]), E = elect(s, i), too = g.length * 2 <= size, olds = E.no.filter(x => x[1] === "old"), old = olds[0];
    quiet(s); s.m++; s.msg = g.filter(j => j !== i).map(j => ({ k: s.m + "-" + j, a: j, b: i, v: E.yes.includes(j) ? "yes" : "no", c: E.yes.includes(j) ? "yes" : "no", cls: E.yes.includes(j) ? "ok" : "bad", back: true }));
    const ynq = (a, e, c) => ({ opts: [{ e: `Yes, ${nm(i)} wins`, c: "Yes, it wins" }, { e: `No, ${nm(i)} doesn't win`, c: "No, it doesn't win" }], a, why: { e, c } });
    const q = old && !too && !E.won ? once(s, "old", { q: { e: `${nm(i)} missed a plan that others have in their notebooks. Will the others vote for ${nm(i)}?`, c: `${ID[i]}'s log lacks an entry that others have. Can it win the vote?` }, ...ynq(1, `Nobody says yes to someone whose notebook is behind their own. Otherwise a new captain could lose a plan that already counts.`, `A server refuses a candidate whose log is behind its own. So every leader has all committed entries.`) })
      : rival !== undefined && (E.won || too) ? once(s, "rival", { q: { e: `On the other side, ${nm(rival)} ${strong ? "is still captain" : "still feels like the captain"}. Can ${nm(i)} win this vote?`, c: `${ID[rival]} ${strong ? "is still the leader" : "still thinks it is the leader"}, in term ${s.n[rival].term}. Can ${ID[i]} win term ${t}?` }, ...ynq(E.won ? 0 : 1, E.won ? `${E.yes.length} of ${size} is more than half. ${nm(rival)}'s side can't have more than half as well, so only one side can decide.` : `${E.yes.length} of ${size} isn't more than half. It's the price for never having two groups that both decide.`, E.won ? `${E.yes.length} of ${size} is a majority, and two majorities always overlap. So ${ID[rival]} can't commit anything any more.` : `${E.yes.length} of ${size} is no majority. Safety comes first: ${strong ? `only ${ID[rival]}'s side can commit` : "no side can commit"}.`) }) : null;
    if (E.won) {
      s.n[i].leader = true; const C = contact(s, i), open = s.n[i].log.length - s.n[i].committed;
      if (C.down !== null) { s.fail++; return add([18, 11, 14, 18, 19], s, `${nm(i)} gets enough votes, but ${nm(C.down)} already knows of a later round. So ${nm(i)} steps back, and somebody must try again.`, `${id(i)} wins, but ${id(C.down)} is in term ${s.n[C.down].term} already. A leader that sees a higher term steps down.`, q); }
      return add([18, 12, 13, 18, 19], s, `${E.yes.length} of ${size} say yes, ${nm(i)} included. That's more than half, so ${nm(i)} is captain in round ${E.term} and brings ${g.length < size ? "the notebooks in reach" : "all the notebooks"} up to date.${open ? " Plans with a question mark count as soon as a new plan does." : ""}`,
        `${E.yes.length} of ${size} votes: ${id(i)} leads term ${E.term} and copies its log to everyone in reach.${open ? ` ${open === 1 ? "An older entry commits" : "Older entries commit"} together with the first entry of its own term.` : " Each server votes once per term, so there's no second leader in it."}`, q);
    }
    s.fail++; if (s.cut && g.length * 2 === size) s.tie = true;
    s.n[i].term = Math.max(...g.map(j => s.n[j].term));
    const mine = E.yes.length, V = `${mine} of ${size}`;
    add([18, ...(E.no.length ? [11, 14] : [12, 13]), 18, 19], s, too ? `${nm(i)} gets ${mine === 1 ? "only one yes, their own" : V + " votes"}. ${maj(s)} are needed, but only ${g.length} ${g.length === 1 ? "is" : "are"} in reach. Nobody can win here.` : old ? `${and(olds.map(x => nm(x[0])))} ${olds.length === 1 ? "says" : "say"} no: ${nm(i)}'s notebook is behind. With ${V} votes ${nm(i)} isn't captain. Let time pass, and someone else will try.` : `${V} is not enough: some have already voted in this round, or know of a later one. Let time pass, and they try again.`,
      too ? `${V} votes, but a majority is ${maj(s)}. With ${g.length} in reach, this group can't elect a leader, so it can't commit either.` : old ? `${id(old[0])} refuses: ${code(`last = (${l})`)} is behind its own ${code(`(${last(s.n[old[0]])})`)}. ${V} votes is no majority.` : `${V} votes. The others already voted in term ${E.term} or are in a later term. The next candidate uses a higher one.`, q);
  }
  function time(s, add) {   // on every side without a leader, the most impatient one stands
    let did = false;
    for (const g of sides(s)) {
      const up = g.filter(i => s.up[i]); if (!up.length || up.some(i => s.n[i].leader)) continue;
      const O = ORDER[s.n.length]; let i; do { i = O[s.turn++ % O.length]; } while (!up.includes(i));
      election(s, i, add); did = true;
    }
    if (!did) { quiet(s); for (const i of leaders(s)) { const g = reach(s, i); calls(s, i, g, "hello", "beat", ""); } if (leaders(s).length > 1) s.msg = []; add(null, s, leaders(s).length ? "The captain calls regularly, even without news. So nobody loses patience, and nothing changes." : "Every phone is off. Press a friend to switch one on.", leaders(s).length ? "The leader sends heartbeats, so no timeout runs out and there's no election." : "All servers are down. Press one to restart it."); }
  }
  // after someone comes back or the line is repaired, leaders call everyone they can reach
  function meet(s) { const out = []; for (const i of leaders(s)) if (s.n[i].leader) { out.push({ i, ...contact(s, i) }); } return out; }
  const best = (s, L) => L.filter(o => o.down === null)[0];
  function cut(s, add) {
    quiet(s);
    const off = s.up.includes(false);   // not everybody can be reached, even with the line repaired
    if (!s.cut) {
      s.cut = true; const [a, b] = sides(s), l = leaders(s)[0];
      return add(null, s, `The phone line breaks. ${and(a.map(nm))} can't reach ${and(b.map(nm))} any more. ${l === undefined ? "Each side only sees silence." : `Nobody is ill, but on the other side it looks as if ${nm(l)} had vanished.`}`, `The network is split: ${and(a.map(id))} on one side, ${and(b.map(id))} on the other. Nobody can tell a dead server from a cut cable.`);
    }
    const two = leaders(s), stale = two.length > 1 ? two[1] : undefined, lone = stale !== undefined && s.n[stale].log.slice(s.n[stale].committed).map(e => e[1])[0]; s.cut = false; const M = meet(s), o = best(s, M), d = M.find(x => x.down !== null);
    if (o) calls(s, o.i, o.g, "hello", "beat", "");
    const q = lone && o && !s.n.some(n => n.log.some(e => e[1] === lone)) ? once(s, "heal", { q: { e: `The line works again. What happens to "${plan(lone)}", which ${nm(stale)} wrote on the other side?`, c: `The network is whole again. What happens to the uncommitted entry ${lone} in ${ID[stale]}'s log?` }, opts: [{ e: "It's added to all notebooks", c: "It's copied to everyone" }, { e: `Only ${nm(stale)}'s side keeps it`, c: `It stays in ${ID[stale]}'s log` }, { e: "It's crossed out", c: "It's removed" }], a: 2, why: { e: "It never counted, so nobody was told that it's settled. Everybody now copies the captain of the later round.", c: "It was never committed, so nobody was promised anything. Followers take over the log of the leader with the higher term." } }) : null;
    add(o ? RL : null, s, o ? stale !== undefined ? `${nm(stale)} hears that round ${s.n[o.i].term} has another captain, ${nm(o.i)}, and steps back at once. All notebooks${off ? " in reach" : ""} are the same again.` : `The line works again. ${nm(o.i)} is still captain and brings ${off ? "every notebook in reach" : "all the notebooks"} up to date.` : d ? `${nm(d.i)} hears of a later round and steps back. Now there is no captain. Let time pass, and somebody will ask for votes.` : "The line works again, but there is no captain. Let time pass.",
      o ? stale !== undefined ? `${id(stale)} sees term ${s.n[o.i].term}, higher than its own, and becomes a follower. ${id(o.i)} makes ${off ? "every log in reach" : "all logs"} equal to its own.` : `${id(o.i)} still leads term ${s.n[o.i].term} and copies its log to everyone${off ? " who is up" : ""}.` : d ? `${id(d.i)} sees a higher term and steps down. There's no leader until the next timeout.` : "The network is whole, but there's no leader until the next timeout.", q);
  }
  function flip(s, i, add) {
    quiet(s);
    if (s.up[i]) {
      const was = s.n[i].leader; s.up[i] = false; s.n[i].leader = false; const n = s.up.filter(Boolean).length, L = leaders(s)[0], apart = n >= maj(s) && Math.max(...sides(s).map(g => g.filter(j => s.up[j]).length)) < maj(s);
      return add(null, s, `${nm(i)}'s phone goes off. ${!n ? "Now nobody can be reached at all." : was ? "That was the captain. The others notice only when the calls stop coming." : n < maj(s) ? `Only ${n} of ${s.n.length} ${n === 1 ? "is" : "are"} left, so no new plan can count.` : apart ? `${n} of ${s.n.length} are left, but the cut keeps them apart. No side has more than half, so no new plan can count.` : `${n} of ${s.n.length} are left, still more than half.`}`, `${id(i)} crashes${was ? ", and it was the leader" + (n ? ". The others notice when heartbeats stop" : "") : ""}. ${n} of ${s.n.length} ${n === 1 ? "is" : "are"} up, ${n < maj(s) ? "no majority: nothing can be committed" : apart ? "but no side of the split has a majority: nothing can be committed" : "still a majority"}.${L === undefined && !was ? " There's no leader." : ""}`);
    }
    s.up[i] = true; const had = s.n[i].log.length, M = meet(s), o = M.find(x => x.g.includes(i) && x.down === null), d = M.find(x => x.down !== null);
    if (o) calls(s, o.i, [i], "news", "log", "");
    add(o ? RL : null, s, `${nm(i)}'s phone is on again. ${o ? `${nm(i)} still has the old notebook, and ${nm(o.i)} reads out ${s.n[i].log.length > had ? "what is missing" : "what counts now"}.` : d ? `${nm(i)} knows of a later round, so ${nm(d.i)} steps back. Let time pass for a new vote.` : `But there's no captain in reach who could tell ${nm(i)} the news.`}`, `${id(i)} restarts. Its log was on disk. ${o ? `The leader ${id(o.i)} copies its own log to it.` : d ? `It's in a higher term, so the leader ${id(d.i)} steps down.` : "There's no leader in reach, so its log stays as it was."}`);
  }

  PLAY({
    id: "dist.consensus",
    name: { e: "When does a plan really count?", c: "Raft: leader, majority, replicated log" },
    story: { e: "A club has a captain. Each plan goes into the captain's notebook, then by phone to the others. But phones die and lines break.", c: "Every <b>server</b> has its own <b>log</b>. Each <b>term</b> has one leader at most, and the leader copies every new entry to the others." },
    task: ({ story }) => story === "none" ? { e: "Write a plan. Then cut the line or switch phones off, and find out when a new plan still counts.", c: "Write an entry. Then split the network or crash servers, and find out when a new entry still commits." }
      : { e: "See when a plan counts for good. Then switch phones off until no new plan can count.", c: "See when an entry is committed. Then crash servers until nothing new can be committed." },
    press: { e: "Press a friend to switch the phone off, and again to switch it on.", c: "Press a server to crash it, and again to restart it." },
    watch: ({ story }) => story === "none" ? { e: "The answers above the friends. How many yeses does it take to become captain?", c: "The votes above the servers. How many does a candidate need to become leader?" }
      : story === "stop" ? { e: "The notebooks of those who want to be captain. Who gets enough votes, and who doesn't?", c: "The logs of the candidates. Which one gets enough votes, and which one doesn't?" }
      : { e: "The notebooks that get a new plan. How many are enough for it to count?", c: "The logs that get a new entry. How many are enough to commit it?" },
    got: ({ story }) => story === "none" ? { e: "Nobody can make themselves captain: it takes a yes from more than half of all friends. And everybody says yes only once in each round, so one round can't have two captains.", c: "A server can't make itself leader: it needs the votes of a majority of the whole cluster. And each server votes only once per term, so one term can't have two leaders." }
      : story === "stop" ? { e: "A captain needs a yes from more than half, and nobody says yes to a notebook that's behind their own. So whoever wins knows every plan that counts. None gets lost when a captain's phone dies.", c: "A leader needs the votes of a majority, and no server votes for a log that's behind its own. So every new leader has all committed entries. None gets lost when a leader crashes." }
      : { e: "A plan counts once its captain has it in more than half of the notebooks. Two groups can't both be more than half, so they never decide two different things. The price: a group that's too small can't decide at all.", c: "An entry is committed once its leader has it on a majority. Two majorities always share a server, so two sides never commit different entries. The price: without a majority, nothing can be committed." },
    quiz: ({ story }) => story === "stop" ? { q: { e: "Five friends. A plan is in 3 notebooks, so it counts. Right after that, the captain's phone dies. Can the plan get lost?", c: "Five servers. An entry is on 3 of them, so it's committed. Right after that, the leader crashes. Can the entry get lost?" },
      opts: [{ e: "Yes, if the next captain doesn't know it", c: "Yes, if the next leader doesn't have it" }, { e: "No, nobody can win without knowing it", c: "No, nobody can win without having it" }, { e: "No, the old captain brings it back later", c: "No, the old leader brings it back later" }], a: 1,
      why: { e: "A new captain needs 3 votes, and only 2 friends don't have the plan. So one of the votes must come from somebody who has it. And they say no to a notebook that's behind.", c: "A candidate needs 3 votes, and only 2 servers lack the entry. So one of the votes must come from a server that has it. And that one refuses a log that's behind its own." } }
      : { q: { e: "Five friends want to be faster: from now on, 2 notebooks are enough for a plan to count. What can go wrong?", c: "To save time, a leader now commits as soon as 2 of 5 servers store an entry. What can go wrong?" },
      opts: [{ e: "Two groups can decide different things", c: "Two sides can commit different entries" }, { e: "Nothing: two notebooks are safer than one", c: "Nothing: two copies are safer than one" }, { e: "The captain has to make more calls", c: "The leader has to send more messages" }], a: 0,
      why: { e: "If the line breaks, 2 friends on one side are enough, and so are the 3 on the other. Later there are two plans for the same evening. Two groups can't both have more than half, but they can both have 2 of 5.", c: "In a split, 2 servers on one side are enough, and so are the 3 on the other. Then two different entries are committed at the same place in the log. Two sides can't both have a majority, but both can have 2 of 5." } },
    start: { size: 5, story: "split" },
    inputs: [
      { k: "story", n: { e: "What goes wrong", c: "What goes wrong" }, t: "pick", opts: [["split", { e: "Line is cut", c: "Split" }], ["stop", { e: "Captain gone", c: "Leader crash" }], ["none", { e: "Nothing yet", c: "Nothing yet" }]] },
      { k: "size", n: { e: "Friends in the club", c: "Servers" }, t: "pick", num: true, opts: [[3, "3"], [4, "4"], [5, "5"]] },
    ],
    tries: [
      { n: { e: "The captain's phone dies", c: "The leader crashes" }, inp: { size: 5, story: "stop" } },
      { n: { e: "Only three friends", c: "Three servers" }, inp: { size: 3, story: "split" } },
    ],
    random: r => ({ size: 3 + Math.floor(r() * 3), story: ["split", "stop", "none"][Math.floor(r() * 3)] }),
    hint: { e: "Press a friend to switch their phone off or on. The buttons work at any time.", c: "Press a server to crash or restart it. The buttons work at any time." },
    code: SRC,
    run({ size, story }, add) {
      const s = { n: Array.from({ length: size }, () => ({ term: 0, voted: null, log: [], committed: 0, leader: false })), up: Array(size).fill(true), cut: false, turn: 0, w: 0, m: 0, msg: [], ask: null, asked: {}, fail: 0, gone: false, lean: false, tie: false };
      add(null, s, `${size} friends, ${size} notebooks, and no captain yet. Nothing counts before ${maj(s)} of them agree: that's more than half.`, `${size} servers with empty logs, all followers in term 0. A majority is ${maj(s)} of ${size}.`);
      time(s, add);
      if (story === "split") {
        write(s, leaders(s)[0], add); cut(s, add); write(s, 0, add); time(s, add);
        const L = leaders(s)[0]; if (L !== 0) write(s, L, add);
        cut(s, add);
      } else if (story === "stop") {
        flip(s, size - 1, add); write(s, 0, add); flip(s, 0, add); flip(s, size - 1, add); time(s, add); if (!leaders(s).length) time(s, add);
        write(s, leaders(s)[0], add); flip(s, 0, add);
      }
      quiet(s); const L = leaders(s)[0];
      add(null, s, L === undefined ? "Now it's your turn. Press <b>Time passes</b> until someone is captain. Or open <b>Change it</b> and choose another number of friends." : story === "none" ? `${nm(L)} is captain. Now it's your turn: write plans, switch phones off, cut the line.` : "Every plan that counted is still there, in the same order everywhere. Now it's your turn: switch phones off until no new plan can count.", L === undefined ? "Your turn: let time pass until a leader is elected, or change the number of servers." : story === "none" ? `${id(L)} leads. Your turn: write, crash servers, split the network.` : "No committed entry was lost, and all logs agree. Your turn: crash servers until nothing new can be committed.");
      return report(s);
    },
    acts: s => [
      { k: "plan", n: { e: "New plan", c: "Write" }, ic: "plus" },
      { k: "time", n: { e: "Time passes", c: "Time passes" }, ic: "clock" },
      s.cut ? { k: "cut", n: { e: "Repair the line", c: "Heal network" }, ic: "tool" } : { k: "cut", n: { e: "Cut the line", c: "Split network" }, ic: "close" },
      ...(leaders(s).length > 1 ? [{ k: "old", n: { e: "Old captain writes", c: "Write to old leader" }, ic: "history", more: true }] : []),
    ],
    act(s, key, add) {
      if (key === "plan") return write(s, leaders(s)[0], add);
      if (key === "old") return leaders(s).length > 1 ? write(s, leaders(s)[1], add) : (quiet(s), add(null, s, "There is no old captain at the moment. Cut the line and let time pass, then there can be one.", "There is no second leader at the moment. Split the network and let time pass first."));
      if (key === "time") return time(s, add);
      if (key === "cut") return cut(s, add);
      flip(s, +key[1], add);
    },
    tap: k => ({ act: k }),
    draw(s, { code: c }) {
      const size = s.n.length, X = COL[size], lead = leaders(s), from = Math.max(0, Math.max(...s.n.map(x => x.log.length)) - ROWS), nodes = [], edges = [];   // only the newest ROWS plans fit
      const role = i => !s.up[i] ? c ? "crashed" : "phone off" : s.ask === i ? c ? "candidate" : "asks" : s.n[i].leader ? i === lead[0] ? c ? "leader" : "captain" : c ? "old leader" : "old captain" : "";
      s.n.forEach((x, i) => {
        nodes.push({ k: "h" + i, x: X[i], y: 12, hide: true }, { k: "n" + i, x: X[i], y: 56, pic: c ? "server" : FACE[i], pw: 44, v: c ? ID[i] : NM[i], sub: role(i), tap: "n" + i, cls: !s.up[i] ? "bad" : x.leader ? i === lead[0] ? "on" : "wait" : s.ask === i ? "seen" : "", lbl: `${c ? ID[i] : NM[i]}${role(i) ? ", " + role(i) : ""}. Press to ${s.up[i] ? c ? "crash it" : "switch the phone off" : c ? "restart it" : "switch the phone on"}` },
          { k: "r" + i, x: X[i], y: 122, r: .1, v: `${c ? "term" : "round"} ${x.term}` });
        for (let k = from; k < from + ROWS; k++) { const e = x.log[k], ok = k < x.committed; nodes.push({ k: "p" + i + "-" + k, x: X[i], y: 149 + (k - from) * 38, box: true, bw: 62, v: e ? (c ? `${e[0]}:${e[1]}` : plan(e[1])) + (ok ? "" : "?") : "", cls: e ? ok ? "seen" : "wait" : "dim" }); }
        if (s.up[i]) edges.push({ k: "d" + i, a: "h" + i, b: "n" + i });
        if (i && !(s.cut && i === LEFT[size].length)) edges.push({ k: "w" + i, a: "h" + (i - 1), b: "h" + i });
      });
      if (s.cut) { nodes.push({ k: "c1", x: CUT[size], y: 24, hide: true }, { k: "c2", x: CUT[size], y: 244, hide: true }, { k: "ct", x: CUT[size], y: 12, r: .1, v: "cut" }); edges.push({ k: "cut", a: "c1", b: "c2", cls: "bad" }); }
      // a call ends above the friend who gets it, an answer stays above the friend who gives it, so that nothing lies on top of each other
      const msgs = s.msg.map(m => { const d = Math.abs(X[m.a] - X[m.b]); return { k: m.k, a: "h" + m.a, b: "h" + m.b, v: c ? m.c : m.v, cls: m.cls, stop: (m.back ? -6 : d - 6) / (d - 19) }; });
      return [{ t: "graph", h: 246, mw: 520, cap: c ? `${from ? `newest ${ROWS} of each log` : "log"}: term:command, ? = not committed` : from ? `The newest ${ROWS} plans. One with ? doesn't count yet` : "The notebooks. A plan with ? doesn't count yet", alt: c ? "The servers, the network between them and their logs" : "The friends, the phone line between them and their notebooks", nodes, edges, msgs }];
    },
    goals: [
      { n: { e: "Five friends: switch off as many phones as you can, and still get a new plan that counts", c: "Five servers: crash as many as you can, and still commit a new entry" }, ok: x => x.s.lean, by: { acts: ["n0", "n1", "plan"] } },
      { n: { e: "Find a number of friends where one cut leaves nobody able to decide", c: "Find a cluster size where one split stops both sides" }, ok: x => x.end && x.s.tie, by: { inp: { size: 4, story: "split" } } },
      { n: { e: "Open Change it, choose \"Nothing yet\". Then make a plan that a captain wrote disappear again", c: "Open Change it, choose \"Nothing yet\". Then make an entry in a leader's log disappear" }, ok: x => x.inp.story === "none" && x.s.gone, by: { inp: { size: 5, story: "none" }, acts: ["cut", "plan", "time", "cut"] } },
    ],
    think: ["Count the <b>majority</b> first. Two groups can't both have more than half, so they can never decide two different things.", "Silence doesn't tell you if the other one is dead or only out of reach. Never act on a guess: ask for votes.", "Use odd numbers. Four can lose only one, the same as three, but need one more vote each time."],
    life: ["Clubs and parliaments often need a minimum number of members in the room before a vote counts.", "etcd, the store behind Kubernetes, keeps its data with Raft.", "Databases such as CockroachDB use Raft so that a crashed server loses no confirmed write."],
    map: [["A friend with a notebook", "A server with its <code>log</code>"], ["The captain", "The leader"], ["Round", "<code>term</code>"], ["Losing patience", "Election timeout"], ["Written in more than half of the notebooks", "Committed"], ["A plan with a question mark", "An entry that isn't committed yet"], ["The captain's regular calls", "Heartbeats"]],
    limit: "In real Raft every server waits a random time before it asks for votes. Here they take turns, so that the same presses give the same picture. A real leader sends only the missing entries, copies travel one by one, and followers learn what is committed with the next message. Paxos reaches the same goal with other steps.",
    pre: R`ORDER = {3: [0, 2, 1], 4: [0, 3, 1, 2], 5: [0, 4, 2, 1, 3]}
class Cluster:
    def __init__(self, size):
        self.S = [Server(n) for n in "ABCDE"[:size]]; self.size = size; self.left = [0] if size == 3 else [0, 1]
        self.up = [True] * size; self.lead = [False] * size; self.split = False; self.turn = 0; self.w = 0
    def sides(self):
        every = range(self.size)
        return [self.left, [i for i in every if i not in self.left]] if self.split else [list(every)]
    def reach(self, i): return [j for g in self.sides() if i in g for j in g if self.up[j]]
    def leaders(self): return sorted((i for i in range(self.size) if self.lead[i] and self.up[i]), key=lambda i: -self.S[i].term)
    def contact(self, i):
        me, g = self.S[i], self.reach(i); top = max(self.S[j].term for j in g)
        if top > me.term: me.term, me.voted, self.lead[i] = top, None, False; return
        replicate(me, [self.S[j] for j in g], self.size)
        for j in g:
            self.S[j].committed = max(self.S[j].committed, me.committed)
            if j != i: self.lead[j] = False
    def write(self, k=0):
        L = self.leaders()
        if len(L) <= k: return
        self.w += 1; me = self.S[L[k]]; me.log.append((me.term, f"x={self.w}")); self.contact(L[k])
    def time(self):
        for g in self.sides():
            up = [i for i in g if self.up[i]]
            if not up or any(self.lead[i] for i in up): continue
            while True:
                i = ORDER[self.size][self.turn % self.size]; self.turn += 1
                if i in up: break
            R = [self.S[j] for j in self.reach(i)]
            if elect(self.S[i], R, self.size): self.lead[i] = True; self.contact(i)
            else: self.S[i].term = max(s.term for s in R)
    def meet(self):
        for i in self.leaders():
            if self.lead[i]: self.contact(i)
    def cut(self):
        self.split = not self.split
        if not self.split: self.meet()
    def flip(self, i):
        self.up[i] = not self.up[i]
        if self.up[i]: self.meet()
        else: self.lead[i] = False
    def do(self, a):
        {"plan": self.write, "old": lambda: self.write(1), "time": self.time, "cut": self.cut}.get(a, lambda: self.flip(int(a[1])))()
    def report(self): return [[s.term, s.log, s.committed, l] for s, l in zip(self.S, self.lead)]
def play(size, story, acts):
    c = Cluster(size); c.time(); z = f"n{size - 1}"
    if story == "split":
        for a in ["plan", "cut", "plan", "time"]: c.do(a)
        if c.leaders()[0] != 0: c.do("plan")
        c.do("cut")
    if story == "stop":
        for a in [z, "plan", "n0", z, "time"]: c.do(a)
        if not c.leaders(): c.time()
        c.do("plan"); c.do("n0")
    for a in acts: c.do(a)
    return c.report()`,
    py: ({ size, story }, acts) => `play(${size}, "${story}", ${JSON.stringify(acts)})`,
    out: r => report(r.steps[r.steps.length - 1].s),
  });
  function report(s) { return s.n.map(x => [x.term, x.log, x.committed, x.leader]); }
})();
}
// ==== dist.consistency ====
// Consistency models: three copies, notes that travel between them, and promises about what a reader may see.
(() => {
  const Q = "5 pm?", A = "Yes!", SPOT = { A: ["Gym", "A"], B: ["Library", "B"], C: ["Canteen", "C"] }, SHORT = { A: "Gym", B: "Library", C: "Canteen" };
  const MODEL = [["linearizable", "Always newest"], ["read your writes", "See your own"], ["monotonic reads", "No step back"], ["causal", "Makes sense"]];
  const code = t => `<code>${t}</code>`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], road = (a, b) => a < b ? a + b : b + a, mins = n => n + (n === 1 ? " minute" : " minutes");
  const NEXT = { 1: 3, 3: 6, 6: 1 }, ring = { A: "B", B: "C", C: "A" }, set = L => L.length ? `{${L.map(x => `"${x}"`).join(", ")}}` : "set()";
  const S = (AB, AC, BC, ana, cleo1, cleo2, post = "go") => ({ d: { AB, AC, BC }, ana, cleo1, cleo2, post });
  const FACE = { Ana: "woman", Ben: "man", Cleo: "person" }, PLACE = { A: "ball", B: "books", C: "pasta" };
  // for the texts: the promises that break on this day, and those of them that a reader can notice
  const breaks = q => PLAYS["dist.consistency"].run(q, () => {}), strange = q => breaks(q).filter(x => x !== "linearizable");
  // what happens in order: who, kind, minutes since the thing before
  const PLAN = [["Ana", "write", 1], ["Ana", "ana", 1], ["Ben", "ben", 2], ["Ben", "reply", 1], ["Cleo", "cleo1", 1], ["Cleo", "cleo2", 1]];
  PLAY({
    id: "dist.consistency",
    name: { e: "One message, three notice boards", c: "Three replicas, and what a read may return" },
    story: { e: "A school has three notice boards. A note goes up on one of them, and copies are carried to the other two.", c: "A write goes to one <b>replica</b>, and to the others later. A <b>consistency model</b> is a promise about what a read may return." },
    task: q => q.post === "wait" ? { e: "See how long people stand waiting, and what each of them finds. Then make a path slower and compare.", c: "See how long each write waits, and what each read returns. Then make copying slower and compare." }
      : strange(q).length ? { e: "Say what each person will find on their board. Then send them to other boards until nothing is strange.", c: "Say what each read will return. Then send the reads to other replicas until nothing is strange." }
      : { e: "Say what each person will find on their board. Then send them to other boards until something is strange.", c: "Say what each read will return. Then send the reads to other replicas until something is strange." },
    press: { e: "Press a line where Ana or Cleo looks to send them to another board. Press a path to change how long it takes.", c: "Press a read by Ana or Cleo to send it to another replica. Press an edge to change how long copying takes." },
    watch: q => q.post === "wait" ? { e: "The minutes. How long does each note hold people up, and which path decides that?", c: "The time. How long does each write take to return, and which delay decides that?" }
      : { e: "The board that somebody looks at. What hasn't arrived there yet, and can they notice it?", c: "The replica that answers a read. What hasn't arrived there yet, and can the client notice it?" },
    got: q => q.post === "wait" ? { e: "If you wait until your note hangs on all boards, whoever looks after that will find it. The price is time: every note waits for its slowest path. And if a path is blocked, the waiting has no end.", c: "If a write returns only when all replicas have it, no later read can be stale. The price is latency: every write waits for the slowest replica. And if one can't be reached, no write can finish." }
      : strange(q).length ? { e: "\"All the same in the end\" is a weak promise. On the way, your own note can be missing, an answer can be there before its question, and a note that you saw can be gone again.", c: "Eventual consistency is a weak promise. On the way, your own write can be missing, an effect can show up without its cause, and a later read can miss what an earlier one returned." }
      : breaks(q).length ? { e: "A board can be behind without anybody noticing. It only looks strange when something is missing that you know of: your own note, one you saw before, or the question to an answer.", c: "A read can be stale without anybody noticing. Another promise breaks only when something is missing that the reader knows of: its own write, an earlier read, or the cause of what it gets." }
      : { e: "Everybody found every note so far, and nobody had to wait. But nobody had promised that: the copies just reached these boards in time. With a slower path, somebody could miss a note.", c: "Every read returned every write so far, and no write had to wait. But that was luck, not a promise: the copies arrived in time. With a longer delay, a read could be stale." },
    quiz: { q: { e: "Nobody ever takes a note down. Cleo only looks at the board in the Library, never at another one. Which of these can't happen then?", c: "No replica ever loses a post. A client always reads from one and the same replica. Which promise does that keep for certain?" },
      opts: [{ e: "Cleo finds old news", c: "linearizable" }, { e: "Cleo finds an answer without its question", c: "causal" }, { e: "Cleo has seen a note, and later it's gone", c: "monotonic reads" }], a: 2,
      why: { e: "Notes only go up on a board, and none comes down. So on one and the same board, nothing disappears again. But the board can still be behind, and a quick answer can still get there before a slow question.", c: "A replica only moves forward: what it has returned once is still there later. But it can be behind the others (not linearizable), and \"Yes!\" can reach it before \"5 pm?\" (not causal)." } },
    start: S(6, 3, 1, "B", "B", "A"),
    inputs: [{ k: "post", n: { e: "After pinning up a note", c: "A write returns" }, t: "pick", opts: [["go", { e: "Leave at once", c: "At once" }], ["wait", { e: "Wait until all boards have it", c: "When all replicas have it" }]] }],
    tries: [
      { n: { e: "Everybody stays at one board", c: "Each client keeps one replica" }, inp: S(6, 3, 1, "A", "C", "C") },
      { n: { e: "Cleo walks around", c: "Cleo switches replica" }, inp: S(6, 3, 1, "A", "C", "A") },
    ],
    random(r) { const p = L => L[Math.floor(r() * L.length)], d = () => p([1, 3, 6]), b = () => p(["A", "B", "C"]); return S(d(), d(), d(), b(), b(), b(), r() < .2 ? "wait" : "go"); },
    hint: { e: "Press a line where Ana or Cleo looks to send them to another board. Press a path in the picture to make copying faster or slower.", c: "Press a read by Ana or Cleo to send it to another replica. Press an edge to change how long copying takes." },
    code: R`# events, in time order: (who, kind, posts)
def check(events):
    broken, written, causes = set(), set(), {}
    own = defaultdict(set)  # what each wrote
    seen = defaultdict(set)  # what each read
    for who, kind, posts in events:
        past = own[who] | seen[who]
        if kind == "write":
            for post in posts:
                causes[post] = past
            own[who] |= posts
            written |= posts
            continue
        if not written <= posts:
            broken.add("linearizable")
        if not own[who] <= posts:
            broken.add("read your writes")
        if not seen[who] <= posts:
            broken.add("monotonic reads")
        for post in posts:
            past = past | causes[post]
        if not past <= posts:
            broken.add("causal")
        seen[who] |= posts
    return broken`,
    run(q, add) {
      const s = { t: 0, log: [], broken: [], fly: [], at: null, waited: 0, done: false, gap: [], has: { A: [], B: [], C: [] }, fresh: [], checked: false };
      const copies = [], own = { Ana: [], Ben: [], Cleo: [] }, seen = { Ana: [], Ben: [], Cleo: [] }, written = [], causes = {}, D = (a, b) => a === b ? 0 : q.d[road(a, b)];
      const at = t => { for (const b in s.has) s.has[b] = copies.filter(c => c.to === b && c.sent + c.d <= t).map(c => c.v).sort(); s.fly = copies.filter(c => c.d && c.sent + c.d > t).map(c => ({ v: c.v, a: c.from, b: c.to, p: (t - c.sent) / c.d })); s.t = t; };
      const there = (v, b) => { const c = copies.find(c => c.v === v && c.to === b); return c.sent + c.d; };
      const sub = (x, y) => x.every(v => y.includes(v));
      const write = (who, v, b) => { causes[v] = [...new Set([...own[who], ...seen[who]])]; own[who].push(v); written.push(v); for (const to in s.has) copies.push({ v, from: b, to, sent: s.t, d: D(b, to) }); };
      add([3, 4, 5], s, "All boards are empty. Three people will pin up and read notes, one after the other.", `Three empty replicas, and no promise is broken yet. The reads below will hit the replicas shown.`);
      let quiet = false;
      for (const [who, kind, gap] of PLAN) {
        at(s.t + gap); s.fresh = []; s.gap = [];
        if (kind === "write" || kind === "reply") {
          const v = kind === "write" ? Q : A, b = kind === "write" ? "A" : "C", dirs = ["A", "B", "C"].filter(x => x !== b), far = Math.max(...dirs.map(x => D(b, x)));
          if (kind === "reply" && quiet) { s.at = { who, b }; s.log.push({ who, no: true }); add(null, s, "Ben has seen no question, so he has nothing to answer. The others will wait for a reply that never comes.", "Ben's read returned nothing, so there is no second write. A slow copy can change what people do next."); continue; }
          write(who, v, b); at(s.t); s.at = { who, b }; s.log.push({ who, w: v, b });
          let e = `${who} pins "${v}" on the board in the ${SPOT[b][0]} and leaves. Copies need ${mins(D(b, dirs[0]))} to the ${SPOT[dirs[0]][0]} and ${mins(D(b, dirs[1]))} to the ${SPOT[dirs[1]][0]}.`, c = `Replica ${b} stores the write and it returns at once. The copies reach ${dirs[0]} after ${D(b, dirs[0])} and ${dirs[1]} after ${D(b, dirs[1])}.`;
          if (q.post === "wait") { s.waited += far; at(s.t + far); e = `${who} pins up "${v}" and waits ${mins(far)}, until the note hangs on all three boards. Only then does the story go on.`; c = `The write returns only when all three replicas have it. That takes ${far}, the time to the slowest replica.`; }
          add([6, 7, 8, 9, 10, 11, 12, 13], s, e, c); continue;
        }
        const b = kind === "ben" ? "C" : q[kind], got = s.has[b].slice(), had = seen[who].slice(), mine = own[who], bad = [];
        const past = [...new Set([...mine, ...had])], need = [...new Set([...past, ...got.flatMap(v => causes[v])])];
        if (!sub(written, got)) bad.push("linearizable"); if (!sub(mine, got)) bad.push("read your writes"); if (!sub(had, got)) bad.push("monotonic reads"); if (!sub(need, got)) bad.push("causal");
        const L = [6, 7, 8, 14, ...(bad.includes("linearizable") ? [15] : []), 16, ...(bad.includes("read your writes") ? [17] : []), 18, ...(bad.includes("monotonic reads") ? [19] : []), 20, ...got.flatMap(() => [21, 20]), 22, ...(bad.includes("causal") ? [23] : []), 24];
        const fresh = bad.filter(x => !s.broken.includes(x)); s.at = { who, b }; s.log.push({ who, k: kind, b, got, bad }); s.broken.push(...fresh); s.fresh = fresh; s.gap = need.filter(v => !got.includes(v));
        const P = SPOT[b][0], miss = written.filter(v => !got.includes(v)); if (kind === "ben") quiet = !got.length;
        let e, c, ask = null; const shows = got.length ? and(got.map(v => `"${v}"`)) : "nothing";
        const RET = `Replica ${b} returns ${code(set(got))}. `;
        if (bad.includes("read your writes")) { e = `Ana looks in the ${P}, and the note isn't there. It isn't lost, the copy is still on its way, but Ana can't make sense of it.`; c = `${RET}Ana's own write is missing: <b>read your writes</b> is broken. Causal is broken with it, since your own writes are part of your past.`; }
        else if (bad.includes("monotonic reads")) { e = `Cleo saw ${and(had.map(v => `"${v}"`))} a minute ago. In the ${P}, ${had.filter(v => !got.includes(v)).length > 1 ? "both are" : `"${had.find(v => !got.includes(v))}" is`} gone, as if time ran backwards.${fresh.includes("causal") ? " That makes no sense." : ""}`; c = `${RET}Cleo has read ${and(had.filter(v => !got.includes(v)).map(v => `"${v}"`))} before, and now ${had.filter(v => !got.includes(v)).length > 1 ? "both are" : "it's"} missing: <b>monotonic reads</b> is broken. The replicas don't lag equally, and Cleo changed replica.${fresh.includes("causal") ? " Causal breaks with it." : ""}`; }
        else if (bad.includes("causal")) { e = `Cleo reads "Yes!" in the ${P}, but yes to what? The answer came by a quicker path than the question.`; c = `${RET}Ben wrote "Yes!" after reading "5 pm?", so the question is its cause. An effect without its cause: <b>causal</b> is broken.`; }
        else if (miss.length) { e = `${who} sees ${shows} in the ${P}. ${kind === "ben" ? "The question hasn't arrived there yet." : got.length ? "Not the newest, but it makes sense, so nobody notices anything." : `${who} doesn't know that anything is missing.`}`; c = `${RET}That is <b>stale</b>, so not linearizable. ${who} has no way to notice: no other promise breaks here.`; }
        else { e = `${who} sees ${shows} in the ${P}. ${written.length === 1 ? kind === "ana" ? "Good: the note is there." : b === "A" ? "That's all that was written so far." : "The copy arrived in time." : "Everything that was written is there."}`; c = `${RET}That is all that was written, so this read keeps every promise.`; }
        if (kind === "ana") ask = { q: { e: `Ana pinned the note in the Gym at minute 1${q.post === "wait" ? " and waited" : ""}. What does Ana find in the ${P} at minute ${s.t}?`, c: `Ana's write returned at time ${s.t - gap}. What does replica ${b} return to Ana at time ${s.t}?` }, opts: [{ e: "The note, it's pinned up after all", c: "The post, since the write has finished" }, { e: "Nothing yet", c: "Nothing yet" }], a: got.length ? 0 : 1, why: got.length ? { e: q.post === "wait" && b !== "A" ? "Ana waited until every board had it." : b === "A" ? "It's the board where Ana pinned it." : "The copy needed only a minute.", c: q.post === "wait" && b !== "A" ? "The write returned only after all replicas had it." : b === "A" ? "It's the replica that took the write." : "The copy had arrived by then." } : { e: "Pinned up on one board doesn't mean pinned up on all. The copy is still on its way.", c: "A finished write is safe on one replica. That says nothing about the others." } };
        if (kind === "cleo1" && written.length > 1) { const o = [[], [Q], [A], [A, Q].sort()], k = o.findIndex(x => x.length === got.length && sub(x, got)); ask = { q: { e: `The question went up in the Gym, the answer in the Canteen. What does Cleo find in the ${P} at minute ${s.t}?`, c: `"5 pm?" was written to A, "Yes!" to C. What does replica ${b} return at time ${s.t}?` }, opts: [{ e: "An empty board", c: "set()" }, { e: "Only the question", c: "Only \"5 pm?\"" }, { e: "Only the answer", c: "Only \"Yes!\"" }, { e: "Both", c: "Both" }], a: k, why: { e: `The question is there from minute ${there(Q, b)}, the answer from minute ${there(A, b)}. ${there(A, b) < there(Q, b) ? "The older note came later, because its path is slower." : "Each note has its own path and its own time."}`, c: `Write time plus delay: "5 pm?" is there from ${there(Q, b)}, "Yes!" from ${there(A, b)}. ${there(A, b) < there(Q, b) ? "Nothing keeps the two in order." : "Each copy travels on its own."}` } }; }
        seen[who] = [...new Set([...had, ...got])]; add(L, s, e, c, ask);
      }
      at(s.t + 6); s.at = null; s.done = true; s.fresh = []; s.gap = []; const n = s.broken.length;
      add([6, 25], s, `In the end all boards show the same. ${n === 0 ? s.waited ? `Nobody found old news, but people stood waiting for ${mins(s.waited)}. Open <b>Change it</b> and let them leave at once: can you still do it?` : "Everybody found every note so far, and nobody had to wait. Press a line and send someone to another board." : quiet ? "Ben looked before the question had arrived, so nobody ever answered it. Being late can change the story itself. Press a path to make it faster." : n === 1 && s.broken[0] === "linearizable" ? "Somebody saw old news, but nothing that looked strange. For many things that's good enough." : "Nothing was lost, and still people saw strange things on the way. Press a line to send someone to another board, until nothing is strange."}`,
        s.waited ? `Each write returned only when all replicas were equal, so no read was stale and no promise was broken. The price was a wait of ${s.waited} in total.` : `All replicas are equal once the writes stop: that is <b>eventual consistency</b>, and it never says when. Broken on the way: ${n ? s.broken.map(code).join(", ") : "nothing"}.${n ? " Press a read to change its replica." : ""}`,
        n && s.waited === 0 ? { q: { e: "Nobody writes any more. What will the three boards look like later?", c: "The writes have stopped. What will the replicas hold later?" }, opts: [{ e: "Each one stays different", c: "Different posts, for ever" }, { e: "All the same", c: "The same posts" }, { e: "Only the newest note is left", c: "Only the last write" }], a: 1, why: { e: "Every copy arrives sooner or later. That is the smallest promise: the same in the end, but nobody says when.", c: "Every copy is delivered in the end. Eventual consistency promises just that, with no limit on how long." } } : null);
      return s.broken.slice().sort();
    },
    draw(s, { inp: q, code: C }) {
      const c = C ? 1 : 0, look = { ana: "Ana", ben: "Ben", cleo1: "Cleo", cleo2: "Cleo" }, SEQ = [["write", 0], ["ana", 1], ["ben", 2], ["cleo1", 4], ["cleo2", 5]], cur = s.log.length - 1, mute = s.log[3] && s.log[3].no;
      // each board: its drawing, the side of its name, its two places for notes, and where somebody stands who looks at it
      const XY = { A: [26, 24, "right", 32, 84, 136, 68], B: [334, 24, "left", 276, 328, 224, 68], C: [112, 172, "left", 168, 220, 276, 172] };
      const END = { AB: [[C ? 68 : 82, 24], [C ? 292 : 258, 24]], AC: [[54, 85], [138, 152]], BC: [[306, 85], [226, 152]] }, end = (a, b) => road(a, b) + (a < b ? 0 : 1);   // where each path begins and ends
      const board = b => { const [x, y, side, x1, x2] = XY[b], here = !!s.at && s.at.b === b, row = b === "C" ? y : y + 44;
        return [{ k: b, x, y, pic: C ? "database" : PLACE[b], pw: 40, lab: side, v: SPOT[b][c], cls: here ? "on" : "" },
          ...[[Q, x1, 50], [A, x2, 46]].map(([v, x, bw]) => { const has = s.has[b].includes(v), gap = here && s.gap.includes(v); return { k: b + v, x, y: row, box: true, bw, v: has ? v : gap ? "?" : "", cls: gap ? "bad" : has ? here ? "seen" : "" : "dim" }; })]; };
      const odd = L => L.bad.some(x => x !== "linearizable") ? " (strange)" : "", now = C ? `Time ${s.t}` : `Minute ${s.t}`;
      return [
        { t: "graph", h: 196, mw: 480, cap: now + (s.waited ? `, ${s.waited} of them spent waiting` : ""), alt: (C ? "What each replica holds. " : "What hangs on each board. ") + Object.keys(XY).map(b => `${SPOT[b][c]}: ${s.has[b].length ? and(s.has[b].slice().sort((x, y) => (x === A) - (y === A))) : "nothing"}`).join(". "),
          nodes: [...Object.keys(XY).flatMap(board), s.at && { k: s.at.who, x: XY[s.at.b][5], y: XY[s.at.b][6], pic: FACE[s.at.who], pw: 38, lab: s.at.b === "B" ? "left" : "right", v: s.at.who }, ...Object.entries(END).flatMap(([r, L]) => L.map(([x, y], i) => ({ k: r + i, x, y, v: "", hide: true })))].filter(Boolean),
          edges: Object.keys(END).map(r => ({ k: r, a: r + 0, b: r + 1, v: C ? "delay " + q.d[r] : q.d[r] + " min", tap: "d" + r, lbl: `${SPOT[r[0]][c]} to ${SPOT[r[1]][c]}: ${q.d[r]}, press to change` })),
          msgs: s.fly.map(m => ({ k: m.v + m.b, a: end(m.a, m.b), b: end(m.b, m.a), v: m.v, stop: m.p < .5 ? .15 : .94 })) },
        { t: "lines", k: "day", prose: true, items: SEQ.map(([k, i]) => {
          const L = s.log[i], ben = k === "ben", now = (cur === i || (ben && cur === 3)) && !s.done, wr = k === "write", bb = wr ? "A" : ben ? "C" : q[k], nm = wr ? "Ana" : look[k], sub = !L || wr ? undefined : `${C ? "got" : "sees"} ${L.got.length ? L.got.join(" ") : "nothing"}${odd(L)}`;
          return { k: "l" + i, v: wr ? (C ? `Ana writes "${Q}" to A` : `Ana pins "${Q}": Gym`) : ben ? (C ? `Ben reads from C, ${mute ? "no write" : `writes "${A}"`}` : `Ben ${mute ? "can't answer" : "looks, answers"}: Canteen`) : C ? `${nm} reads from ${bb}` : `${nm} looks: ${SHORT[bb]}`, sub, cls: now ? "on" : L ? L.bad && odd(L) ? "bad" : "seen" : "", tap: wr || ben ? undefined : k, lbl: `${nm} at ${SPOT[bb][c]}${sub ? ", " + sub : ""}: press to send to ${SPOT[ring[bb]][c]}` }; }) },
        { t: "vars", more: true, cap: C ? "Promises kept?" : "Promises: are they kept?", items: (C ? MODEL : [0, 3, 1, 2].map(i => MODEL[i])).map(([k, e]) => [C ? k : e, s.broken.includes(k) ? "no" : s.log.length ? "yes" : "?", s.broken.includes(k) ? "bad" : s.done ? "ok" : ""]) },
      ];
    },
    tap(k, s, q) { if (k[0] === "d") q.d[k.slice(1)] = NEXT[q.d[k.slice(1)]]; else q[k] = ring[q[k]]; return { inp: q }; },
    goals: [
      { n: { e: "Let everybody find every note so far, without making anyone wait", c: "Break no promise, with writes that return at once" }, ok: x => x.end && !x.result.length && x.inp.post === "go" && x.s.log.every(l => !l.no), by: { inp: S(6, 1, 1, "A", "C", "C") } },
      { n: { e: "Ben answers, and somebody finds old news, but nobody finds anything strange", c: "Let both writes happen, and break only linearizable" }, ok: x => x.end && x.result.join() === "linearizable" && x.s.log.every(l => !l.no), by: { inp: S(6, 3, 1, "A", "A", "A") } },
      { n: { e: "Ana finds the note, but for Cleo a note disappears again", c: "Break monotonic reads, but not read your writes" }, ok: x => x.end && x.result.includes("monotonic reads") && !x.result.includes("read your writes"), by: { inp: S(6, 3, 1, "A", "C", "A") } },
    ],
    think: ["Don't ask \"is it consistent?\". Ask <b>what may a reader see</b>, and which surprise would really hurt.", "Choose the weakest promise you can live with. Being always up to date costs waiting, and it stops working when too many copies can't be reached.", "Many surprises go away if a person <b>keeps reading from the same copy</b>, one that already has what they wrote.", "Never let \"5 pm?\" and \"Yes!\" travel without a link: the answer has to know what it answers."],
    life: ["You change your profile photo, load the page again, and see the old one. You read a copy that hadn't heard yet.", "In a group chat, an answer can show up before its question if the app doesn't keep them in order.", "Like and view counts may be a little behind, and nobody minds. Choosing a user name is different: two people must never both get it."],
    map: [["A notice board", "A replica"], ["The path between two boards", "Replication, with a delay"], ["Always newest", "Linearizable: like one single copy"], ["See your own", "Read your writes"], ["No step back", "Monotonic reads"], ["Makes sense: an answer after its question", "Causal: no effect without its cause"], ["All the same in the end", "Eventual consistency"]],
    limit: "The delays are made up, and notes are only added, never changed or taken down. People act one after another here, so \"always newest\" is easy to judge. Real clients act at the same moment, which makes linearizable harder to define and to keep. One model of the lesson is left out: sequential consistency, one order for all, but not always up to date.",
    pre: R`from collections import defaultdict
def story(d, ana, cleo1, cleo2, wait):
    t, arrive, ev = 0, {}, []
    D = lambda a, b: 0 if a == b else d["".join(sorted(a + b))]
    def write(who, v, b):
        nonlocal t
        arrive[v] = {x: t + D(b, x) for x in "ABC"}
        if wait: t = max(arrive[v].values())
        ev.append((who, "write", {v}))
    def read(who, b):
        got = {v for v in arrive if arrive[v][b] <= t}
        ev.append((who, "read", got)); return got
    t += 1; write("Ana", "5 pm?", "A")
    t += 1; read("Ana", ana)
    t += 2; ok = read("Ben", "C")
    t += 1
    if ok: write("Ben", "Yes!", "C")
    t += 1; read("Cleo", cleo1)
    t += 1; read("Cleo", cleo2)
    return ev`,
    py: ({ d, ana, cleo1, cleo2, post }) => `events = story(${JSON.stringify(d)}, "${ana}", "${cleo1}", "${cleo2}", ${post === "wait" ? "True" : "False"})\nRESULT = sorted(check(events))`,
  });
})();
// ==== dist.gossip ====
{
// Gossip: how news gets round without anybody in charge, and how "nothing new for days" becomes a worry.
(() => {
  const NAMES = ["Ada", "Ben", "Cho", "Dev", "Eli", "Fay", "Gus", "Hal", "Ivy", "Jon", "Kai", "Leo", "Mia", "Nia", "Oli", "Pia"], LIMIT = 5, SNOW = 5;
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const some = L => L.length > 4 ? L.slice(0, 3).join(", ") + ` and ${L.length - 3} more` : and(L);
  const num = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`, c = x => `<code>${x}</code>`;
  const NEWS = R`def gossip_round(nodes, up, informed, fanout):
    new = set()
    for node in nodes:
        if node in informed and node in up:
            others = [n for n in nodes if n != node]
            for peer in random.sample(others, fanout):
                if peer in up:
                    new.add(peer)
    return informed | new

def rounds_at_best(n, fanout):
    # each round multiplies "informed" by 1 + fanout at most
    return math.ceil(math.log(n, 1 + fanout))`;
  const WHO = R`class Node:
    def __init__(self, name, names):
        self.name = name
        self.beats = dict.fromkeys(names, 0)
        self.heard = dict.fromkeys(names, 0)

    def merge(self, beats, now):
        for n, beat in beats.items():
            if beat > self.beats[n]:
                self.beats[n], self.heard[n] = beat, now

    def suspects(self, now, limit):
        return [n for n, t in self.heard.items()
                if now - t > limit]

def gossip_round(nodes, up, now, fanout):
    inbox = []
    for name, node in nodes.items():
        node.merge({name: node.beats[name] + 1}, now)
        others = [n for n in nodes if n != name]
        for peer in random.sample(others, fanout):
            if name in up and peer in up:
                inbox.append((peer, dict(node.beats)))
    for peer, beats in inbox:
        nodes[peer].merge(beats, now)`;
  const at = (src, ...L) => L.map(t => src.split("\n").findIndex(l => l.includes(t)) + 1);
  const best = (n, f) => { let r = 0, k = 1; while (k < n) { k *= 1 + f; r++; } return r; };
  // the same small random number maker as in the Python check, kept in the state
  const sample = (s, L, k) => { const pool = L.slice(), out = []; while (k--) { s.rng = s.rng * 48271 % 2147483647; out.push(pool.splice(s.rng % pool.length, 1)[0]); } return out; };
  const others = (s, i) => s.up.map((_, k) => k).filter(k => k !== i);
  const all = s => s.up.every((u, k) => !u || s.known[k] !== null), knows = s => s.known.filter(x => x !== null).length;
  const worry = s => s.up.map((_, k) => k).filter(k => s.t - s.heard[0][k] > s.limit), N = i => NAMES[i];

  // one evening of passing on a piece of news
  function tell(s, inp, add) {
    const n = inp.n, f = inp.fan, src = s.up.map((_, k) => k).filter(k => s.up[k] && s.known[k] !== null), was = knows(s), left = s.up.filter((u, k) => u && s.known[k] === null).length;
    s.t++; s.calls = [];
    for (const a of src) for (const b of sample(s, others(s, a), f)) s.calls.push([a, b]);
    const fresh = [...new Set(s.calls.map(x => x[1]).filter(b => s.up[b] && s.known[b] === null))], cut = s.calls.filter(x => !s.up[x[1]]).length, dup = s.calls.length - cut - fresh.length;
    for (const b of fresh) s.known[b] = s.t;
    s.fresh = fresh; s.line.push(knows(s));
    let ask = null; const once = k => s.asked[k] ? false : (s.asked[k] = 1, true), most = src.length * (1 + f);
    if (s.t === 2 && src.length > 1 && most < n && once("most")) { const o = [most - src.length + 1, most, n].map(v => ({ e: num(v, "hut"), c: `len(informed) = ${v}` })); ask = { q: { e: `${src.length} huts know. Each phones ${f === 1 ? "one other hut" : f + " others"}. How many can know after this evening, at the very most?`, c: `${src.length} nodes are informed and fanout is ${f}. How big can informed be after this round, at most?` }, opts: o, a: 1, why: { e: `Each of the ${src.length} can tell ${f} more. So the number can become ${1 + f} times as big every evening, and that adds up very fast.`, c: `Every informed node adds at most ${f}, so the set grows by a factor of ${1 + f} at most. That's where log N comes from.` } }; }
    else if (left > 1 && s.calls.length >= left && once("late")) { ask = { q: { e: `${num(s.calls.length, "call")} tonight, and ${left} huts still don't know. Is it certain that all of them hear it now?`, c: `${s.calls.length} messages in this round, and ${left} live nodes aren't informed. Is it certain that all of them are reached now?` }, opts: [{ e: "No, some calls can go to huts that know", c: "No, some can hit nodes that are informed" }, { e: "Yes, there are enough calls for all of them", c: "Yes, there are enough messages for all of them" }, { e: "No, the last huts are never phoned", c: "No, the last nodes are never picked" }], a: 0, why: { e: "The calls are random. Some can go to huts that know already, and two can go to the same hut. So the last few huts often take longer than you'd think.", c: "Peers are random. Some messages can hit informed nodes, and two can hit the same node. So the last few nodes often cost extra rounds." } }; }
    const waste = [dup ? `${num(dup, "call")} brought nothing new` : "", cut ? `${dup ? cut : num(cut, "call")} found a dead line` : ""].filter(Boolean).join(", and "), wc = [dup ? `${num(dup, "message")} brought nothing new` : "", cut ? `${dup ? cut : num(cut, "message")} hit a node that is down` : ""].filter(Boolean).join(", ");
    add(at(NEWS, "new = set()", "for node in nodes:", "if node in informed", "random.sample").concat(fresh.length ? at(NEWS, "new.add") : [], at(NEWS, "return informed")), s,
      `${src.length === 1 ? `Only ${N(src[0])} can pass it on` : `${src.length} huts pass it on`}, to ${f === 1 ? "one random hut" : f + " random huts"}${src.length > 1 ? " each" : ""}. ${fresh.length ? `New: ${some(fresh.map(N))}` : "Nobody new"}${waste ? `; ${waste}` : ""}.`,
      `Round ${s.t}: ${num(s.calls.length, "message")}. ${fresh.length ? `${c("informed")} grows from ${was} to ${was + fresh.length}` : `${c("informed")} stays at ${was}`}${wc ? `; ${wc}` : ""}.`, ask);
  }
  function spread(s, inp, add) {
    while (!all(s) && s.t < 14 && s.up[s.src]) tell(s, inp, add);
    s.calls = []; s.fresh = []; s.done = all(s); const down = s.up.filter(u => !u).length, m = inp.n - down, b = best(m, inp.fan), more = s.t > b;
    s.cut = down; const big = s.done && inp.fan === 1 && !s.asked.big && (s.asked.big = 1);
    const inv = s.told ? "" : " Now press a few huts to cut their phones, then try <b>More news</b>."; s.told = 1;
    add(at(NEWS, "math.ceil"), s, !s.up[s.src] ? `${N(s.src)}'s own phone is dead, so the news never leaves the hut. Press ${N(s.src)} to repair it.` : m === 1 ? `Only ${N(s.src)} still has a working phone, so there's nobody to tell. Repair a few huts first.` : s.done ? `${down ? `${m === 2 ? "Both" : "All " + m} huts with a phone know` : "Everyone knows"} after ${num(s.t, "evening")}, and nobody was in charge. ${more ? `With perfect luck, ${m} huts need ${b}.` : `Faster isn't possible with ${m} huts.`}${down && m > 2 ? " The dead phones couldn't stop it: there are many ways round." : ""}${inv}` : `${s.t} evenings, and still not everybody knows. ${down ? "Many calls go to dead phones and are lost." : "Bad luck: too many calls went to huts that knew already."}`,
      !s.up[s.src] ? `${N(s.src)} is down, so ${c("informed")} never grows. Press the node to bring it back.` : m === 1 ? `${c(N(s.src))} is the only node up, so there's no peer to inform. Bring some nodes back.` : s.done ? `Done in ${num(s.t, "round")}. ${c(`rounds_at_best(${m}, ${inp.fan})`)} is ${b}${more ? "; wasted messages cost the rest" : ", so this was as fast as possible"}.${down && m > 2 ? ` ${num(down, "node")} down, and the update found a way round.` : ""}${inv ? " Now press a few nodes to take them down, then try <b>New update</b>." : ""}` : `Still incomplete after ${s.t} rounds: ${down ? "messages to nodes that are down are lost" : "too many messages hit informed nodes"}.`,
      big ? { q: { e: `Done after ${num(s.t, "evening")}. About how long would it take with 1,000 huts and one call each?`, c: `Done after ${num(s.t, "round")}. About how many rounds would 1,000 nodes need with fanout 1?` }, opts: [{ e: "About 500 evenings", c: "About 500 (n / 2)" }, { e: "About 100 evenings", c: "About 100 (n / 10)" }, { e: "Fewer than 30 evenings", c: "Fewer than 30 (log n)" }], a: 2, why: { e: "The number can double: 1, 2, 4, 8 and so on passes 1,000 after 10 evenings. Wasted calls add a few more, not hundreds.", c: "log2(1000) is about 10. Random repeats add some rounds, but it still grows with log n, not with n." } } : null);
  }
  // one evening of passing on lists of numbers
  function lists(s, inp, add, note) {
    const n = inp.n, before = worry(s), box = [], M = (i, beats) => beats.forEach((b, k) => { if (b > s.beats[i][k]) { s.beats[i][k] = b; s.heard[i][k] = s.t; } });
    s.t++; s.calls = [];
    for (let a = 0; a < n; a++) { s.beats[a][a]++; s.heard[a][a] = s.t; for (const b of sample(s, others(s, a), inp.fan)) if (s.up[a] && s.up[b]) box.push([a, b, s.beats[a].slice()]); }
    for (const [a, b, L] of box) { M(b, L); s.calls.push([a, b]); }
    const now = worry(s), add2 = now.filter(k => !before.includes(k)), gone = before.filter(k => !now.includes(k)), who = box.filter(x => x[1] === 0).map(x => x[0]), got = s.heard[0].map((h, k) => k).filter(k => k && s.heard[0][k] === s.t), wrong = add2.filter(k => s.up[k]);
    s.wrong += wrong.length; s.quiet++;
    const kept = s.kept; if (who.length) s.kept = 1;
    const lost = !s.up[0], right = add2.filter(k => !s.up[k]), tail = lost ? add2.length ? ` She begins to worry about ${some(add2.map(N))}, but with her own phone dead, that proves nothing.` : "" : wrong.length ? ` She begins to worry about ${some(wrong.map(N))}, for nothing: the news is only slow.${right.length ? ` With ${some(right.map(N))} she's right.` : ""}` : add2.length ? ` ${some(add2.map(N))}: nothing new for ${s.limit + 1} days, so she begins to worry, and rightly.` : gone.length ? ` The worry about ${some(gone.map(N))} is over.` : "";
    const tc = lost ? add2.length ? ` It suspects ${some(add2.map(k => c(N(k))))}, but that proves nothing.` : "" : wrong.length ? ` False alarm: ${some(wrong.map(k => c(N(k))))} ${wrong.length > 1 ? "are" : "is"} suspected but up.${right.length ? ` ${some(right.map(k => c(N(k))))}: rightly suspected.` : ""}` : add2.length ? ` ${some(add2.map(k => c(N(k))))}: ${c(`now - t = ${s.limit + 1}`)}, more than ${c("limit")}. Suspected.` : gone.length ? ` ${some(gone.map(k => c(N(k))))} ${gone.length > 1 ? "are" : "is"} no longer suspected.` : "";
    add(at(WHO, "inbox = []", "node.merge(", "random.sample").concat(box.length ? at(WHO, "inbox.append", "in inbox:", "nodes[peer].merge") : [], at(WHO, "return [n")), s,
      (lost ? "Ada's phone is dead, so every number on her list gets older." : who.length ? `${some(who.map(N))} ${who.length > 1 ? "phone" : "phones"} Ada and ${who.length > 1 ? "read out their lists" : "reads out a list"}. ${kept ? "" : "For each hut she keeps the higher number, so old news can't replace new. "}Newer numbers for ${num(got.length, "hut")}.` : "Nobody happens to phone Ada tonight, so every number on her list gets a day older.") + tail,
      (lost ? "Ada itself is cut off, so nothing is merged into its lists." : who.length ? `${some(who.map(k => c(N(k))))} reached Ada. ${kept ? "" : `${c("merge")} keeps the higher counter, so the order of arrival doesn't matter. `}${got.length === 1 ? "1 entry" : got.length + " entries"} refreshed.` : `No message reached Ada in round ${s.t}, so all its entries get older.`) + tc, note);
  }

  PLAY({
    id: "dist.gossip",
    name: { e: "How does news get round when nobody is in charge?", c: "Gossip rounds, heartbeats and suspicion" },
    story: { e: "Mountain huts are snowed in. Every evening, each hut phones others at random and passes on what it knows.", c: "In every <b>round</b>, each <b>node</b> sends what it knows to <code>fanout</code> random peers. There is no coordinator." },
    task: q => q.mode === "news" ? { e: "See how many evenings it takes until every hut knows. Then cut a few phones and spread more news.", c: "See how many rounds it takes until every node is informed. Then take a few nodes down and send a new update." }
      : { e: "See how Ada notices that a line is dead. Then let her worry sooner: is she still right?", c: "See how Ada comes to suspect a dead node. Then lower the limit: are the suspicions still right?" },
    press: q => q.mode === "news" ? { e: "Press a hut to cut its phone line or to repair it. Then spread more news.", c: "Press a node to take it down or to bring it back. Then send a new update." }
      : { e: "Press a hut to cut its phone line or to repair it. Then let some evenings pass.", c: "Press a node to take it down or to bring it back. Then run some rounds." },
    watch: q => q.mode === "news" ? { e: "The number of huts that know. How much does it grow in the first evenings, and how much at the end?", c: "The number of informed nodes. How much does it grow in the first rounds, and how much at the end?" }
      : { e: "The days next to the huts. At which hut do they only go up, and when does Ada begin to worry?", c: "The ages next to the nodes. Which one only keeps growing, and when does Ada suspect the node?" },
    got: q => q.mode === "news" ? { e: "Whoever hears the news passes it on, so every evening more huts can tell it. Twice as many huts need only an evening or two more. And nobody is in charge: once the news is out, it finds a way round a few dead phones.", c: "Every informed node informs others, so at first the set grows by a factor each round, and N nodes need about log N rounds. No node is special: once the update is out, it finds a way round a few nodes that are down." }
      : { e: "A dead line sends no message, it only goes silent. If Ada waits only a short time, she notices it sooner, but she also worries for nothing more often. From far away, slow and gone look the same.", c: "A node that is down sends nothing, it only goes silent. A low limit finds it sooner, but also suspects more nodes that are fine. From the outside, slow and dead look the same." },
    quiz: q => q.mode === "news" ? { q: { e: "Another plan: Ada phones all the other huts herself, one after another. What is the weak point of this plan?", c: "Another design: one coordinator sends each update to all the other nodes. What is the weak point of this design?" },
      opts: [{ e: "It needs many more calls in all", c: "It sends more messages than gossip" }, { e: "Everything depends on Ada's phone", c: "Everything depends on one node" }, { e: "Some huts are told the news twice", c: "Some nodes get the update twice" }], a: 1,
      why: { e: "It even needs the fewest calls: one for each hut, and nobody is told twice. But if her phone dies halfway, the rest hear nothing. When everyone passes the news on, the others go on without her.", c: "One message for each node is the minimum, and nothing is sent twice. But if the coordinator crashes halfway, the rest get nothing, and with many nodes it's a bottleneck too. In gossip, the others go on without it." } }
      : { q: { e: "Ten times as many huts join in, with one call each per evening. Ada still worries after the same number of days. What changes?", c: "The cluster grows to ten times as many nodes. The fanout is still 1, and the limit stays the same. What changes?" },
      opts: [{ e: "She notices dead lines sooner", c: "Dead nodes are found sooner" }, { e: "Nothing, she waits just as long", c: "Nothing, the limit is the same" }, { e: "She worries for nothing more often", c: "There are more false alarms" }], a: 2,
      why: { e: "In a bigger group, a hut's number needs more evenings to reach Ada. So huts that are fine are silent for longer. How long she waits has to fit the time that the news needs.", c: "With more nodes, a counter needs more rounds to arrive, so the entries of healthy nodes get older. The limit has to fit the time that gossip needs, which is about log N rounds." } },
    start: { mode: "news", n: 12, fan: 1, seed: 11 },
    inputs: [
      { k: "mode", n: { e: "They pass on", c: "They send" }, t: "pick", opts: [["news", { e: "A piece of news", c: "One update" }], ["who", { e: "Who is still there", c: "Heartbeats" }]] },
      { k: "n", n: { e: "Huts", c: "Nodes" }, t: "pick", num: true, opts: [[8, "8"], [12, "12"], [16, "16"]] },
      { k: "fan", n: { e: "Calls each evening", c: "fanout" }, t: "pick", num: true, opts: [[1, "1"], [2, "2"], [3, "3"]] },
    ],
    tries: [
      { n: { e: "Is anybody missing?", c: "Failure detection" }, inp: { mode: "who", n: 8, fan: 1, seed: 1604 } },
      { n: { e: "16 huts, 3 calls each", c: "16 nodes, fanout 3" }, inp: { mode: "news", n: 16, fan: 3, seed: 4 } },
    ],
    random: r => ({ mode: r() < .6 ? "news" : "who", n: [8, 12, 16][Math.floor(r() * 3)], fan: 1 + Math.floor(r() * 3), seed: 1 + Math.floor(r() * 9000) }),
    hint: { e: "Press a hut to cut its phone or repair it. The example is played to its end first.", c: "Press a node to take it down or bring it back." },
    code: ({ mode }) => mode === "news" ? NEWS : WHO,
    run(inp, add) {
      const n = inp.n, up = Array(n).fill(true), s = { mode: inp.mode, t: 0, up, rng: inp.seed, calls: [], fresh: [], asked: {}, told: 0 };
      if (inp.mode === "news") {
        Object.assign(s, { known: up.map((_, k) => k ? null : 0), src: 0, line: [1], live: n, cut: 0, done: false });
        add(null, s, `Ada has news: the road opens on Sunday. She can't reach everyone at once, so each evening whoever knows it phones ${inp.fan === 1 ? "one hut" : inp.fan + " huts"} at random.`, `Only ${c("Ada")} is in ${c("informed")}. No node knows who is informed; each just picks ${c("random.sample(others, " + inp.fan + ")")}.`);
        spread(s, inp, add); return best(n, inp.fan);
      }
      const g = 1 + inp.seed % (n - 1), zero = () => up.map(() => up.map(() => 0));
      Object.assign(s, { beats: zero(), heard: zero(), limit: LIMIT, wrong: 0, quiet: 0 });
      add(null, s, `Every hut has a number and adds 1 each evening: "I'm still here." The huts pass on whole lists. Next to each hut: how long ago Ada last got a higher number for it. After more than ${LIMIT} days, she worries.`, `Each node raises its own counter in ${c("beats")} every round and sends the whole table. Next to each node: ${c("now - heard")}, as Ada sees it. Above ${c("limit = " + LIMIT)}, Ada suspects it.`);
      for (let k = 0; k < SNOW; k++) {
        const old = Math.max(...s.heard[0].map(h => s.t - h)), w = s.heard[0].findIndex(h => s.t - h === old);
        lists(s, inp, add, s.t === 3 && old > 1 && old <= LIMIT ? { q: { e: `Ada has had nothing new about ${N(w)} for ${old} days. What does that tell her?`, c: `Ada's entry for ${N(w)} is ${old} rounds old. What does that mean?` }, opts: [{ e: `${N(w)} must be in trouble`, c: `${N(w)} is down` }, { e: "Nothing yet: news can be slow", c: "Nothing yet: gossip takes time" }, { e: `Ada should have phoned ${N(w)} herself`, c: `Ada should poll ${N(w)} every round` }], a: 1, why: { e: `${N(w)}'s number travels from hut to hut and takes detours. Old news isn't bad news, as long as it isn't too old.`, c: "An update needs about log N rounds to arrive. A limit below that turns healthy nodes into suspects." } } : null);
      }
      s.up[g] = false; s.calls = [];
      add(null, s, `Snow tears down ${N(g)}'s phone line. Nobody sees it happen, and nobody gets a message about it.`, `${c(N(g))} goes down. A dead node can't announce that, and there's no central checker that would.`);
      let first = true; while (!worry(s).includes(g) && s.t < 26) {
        lists(s, inp, add, first ? { q: { e: `Until now, ${N(g)}'s number went up by 1 every evening. What will happen to it on Ada's list?`, c: `What will happen to Ada's entry for ${N(g)}?` }, opts: [{ e: "It drops to 0", c: "The counter falls to 0" }, { e: "It is crossed out tonight", c: "The entry is deleted at once" }, { e: "It soon stops going up", c: "The counter soon stops rising" }], a: 2, why: { e: "A dead line can't say \"I'm gone\". A last number may still be on its way from hut to hut, but after that nothing new comes. Then only the days since the last news go up.", c: "Older gossip may still arrive for a few rounds, then its age only grows. Silence is the only sign, so everything depends on how long you wait." } } : null); first = false;
      }
      s.told = 1; const F = worry(s).filter(k => s.up[k]);
      add(null, s, `Ada noticed after ${num(s.t - SNOW, "evening")}. ${F.length ? `But she also worries about ${some(F.map(N))}, who ${F.length > 1 ? "are" : "is"} fine.` : s.wrong ? "On the way she also worried about someone who was fine." : "And she worried about nobody else."} What if she worries sooner? Try it, or cut Ada's own phone.`, `Detected after ${num(s.t - SNOW, "round")}. ${F.length ? `Also suspected, wrongly: ${some(F.map(k => c(N(k))))}.` : `False alarms so far: ${s.wrong}.`} Lower ${c("limit")} and compare, or take Ada itself down.`);
      return 0;
    },
    acts: s => s.mode === "news" ? [{ k: "more", n: { e: "More news", c: "New update" }, ic: "speak" }, { k: "fix", n: { e: "Repair all", c: "All nodes up" }, ic: "tool", off: s.up.every(Boolean) }]
      : [{ k: "one", n: { e: "1 evening", c: "1 round" }, ic: "clock", more: true }, { k: "five", n: { e: "5 evenings", c: "5 rounds" }, ic: "clock" }, { k: "less", n: { e: "Worry sooner", c: "limit - 1" }, ic: "minus", off: s.limit < 2 }, { k: "later", n: { e: "Worry later", c: "limit + 1" }, ic: "plus", off: s.limit > 11 }],
    tap: k => ({ act: k }),
    act(s, key, add, inp) {
      s.calls = []; s.fresh = [];
      if (key === "more") {
        const n = inp.n; let k = s.src; do k = (k + 1) % n; while (!s.up[k] && k !== s.src);
        Object.assign(s, { src: k, known: s.up.map((_, i) => i === k ? 0 : null), t: 0, line: [1], live: Math.max(1, s.up.filter(Boolean).length), done: false });
        add(null, s, `New news, and this time it starts with ${N(k)}. Chance decides again who phones whom.`, `A new update starts at ${c(N(k))}: ${c("informed")} holds one node again, and the peers are drawn anew.`);
        return spread(s, inp, add);
      }
      if (key === "fix") { s.up = s.up.map(() => true); return add(null, s, "All phone lines work again. Spread more news to compare.", "All nodes are up again. Send a new update to compare."); }
      if (key === "one") return lists(s, inp, add);
      if (key === "five") { for (let k = 0; k < 5; k++) lists(s, inp, add); return; }
      if (key === "less" || key === "later") {
        s.limit += key === "less" ? -1 : 1; const F = worry(s).filter(k => s.up[k]); s.wrong = F.length; s.quiet = 0;
        return add(null, s, `Ada now worries after more than ${num(s.limit, "day")} without anything new. ${F.length ? `${key === "less" ? "At once" : "For now"} she worries about ${some(F.map(N))}, who ${F.length > 1 ? "are" : "is"} fine.` : key === "less" ? "She will notice trouble sooner. Let some evenings pass: will she stay calm about the others?" : "Fewer false worries, but she'll notice real trouble later."}`, `${c("limit = " + s.limit)}. ${F.length ? `${some(F.map(k => c(N(k))))} ${F.length > 1 ? "are" : "is"} suspected right now, though up.` : key === "less" ? "Faster detection, but a higher risk of false alarms. Run some rounds." : "Fewer false alarms, but slower detection."}`);
      }
      const i = +key.slice(1), on = s.up[i] = !s.up[i], who = N(i);
      if (s.mode === "news") return add(null, s, on ? `${who}'s phone works again.` : `${who}'s phone line is cut: nobody gets through. Now spread <b>More news</b> and see whether it still reaches the others.`, on ? `${c(who)} is up again.` : `${c(who)} is down: messages to it are lost. Send a <b>New update</b> to see whether the others still get it.`);
      add(null, s, on ? i ? `${who}'s phone works again. Ada can't know yet: a higher number has to find its way to her first.` : "Ada's phone works again. As soon as higher numbers reach her, her false worries are over." : i ? `${who}'s line is cut. ${who} is fine, but from outside a cut line and an empty hut look the same. Let some evenings pass.` : "Ada's own line is cut. Let some evenings pass, and see who she thinks is in trouble.", on ? `${c(who)} is up again. ${i ? "A suspicion ends when a higher counter reaches Ada." : "False suspicions end when higher counters reach it."}` : i ? `${c(who)} is unreachable. A crash, a long pause and a broken network look the same from outside. Run some rounds.` : "Ada itself is cut off. Run some rounds, and see whom it suspects.");
    },
    draw(s, { inp, code: C }) {
      const n = inp.n, h = { 8: 240, 12: 280, 16: 308 }[n], z = { 8: 40, 12: 34, 16: 32 }[n], news = s.mode === "news", W = news ? [] : worry(s), bend = (a, b) => { const d = (b - a + n) % n, far = Math.min(d, n - d); return (d === far ? 1 : -1) * ([0, 24, n > 8 ? 26 : 16, n > 12 ? 18 : 0][far] || 0); };   // calls to huts nearby make a bow through the middle, so that they don't run behind another hut
      // the huts stand in a ring with their names on the outside, so the middle is free for the calls
      const ring = i => { const a = i / n * 2 * Math.PI, x = Math.sin(a), y = -Math.cos(a); return { x: 180 + 106 * x, y: h / 2 + (h / 2 - z / 2 - 31) * y, lab: Math.abs(x) > .6 ? (x > 0 ? "right" : "left") : y < 0 ? "top" : undefined }; };
      const nodes = s.up.map((u, k) => {
        const age = news ? 0 : s.t - s.heard[0][k], sus = W.includes(k), old = sus ? "!" : "";   // "!": Ada worries
        const sub = news ? !u ? (C ? "down" : "cut") : s.known[k] === null ? "" : s.known[k] === 0 ? (C ? "source" : "has news") : (C ? "round " : "day ") + s.known[k] : !k ? (u ? C ? "observer" : "" : C ? "down" : "cut") : C ? "age " + age + old : age === 0 ? "today" : num(age, "day") + old;
        return { k, ...ring(k), pic: C ? "server" : "house", pw: z, v: N(k), sub, tap: "p" + k, lbl: `${N(k)}${sub ? ", " + sub : ""}${sus ? C ? " suspected" : " Ada worries" : ""}. Press to ${u ? C ? "take it down" : "cut the phone" : C ? "bring it back" : "repair the phone"}`, cls: !u ? "bad" : news ? s.fresh.includes(k) ? "on" : s.known[k] !== null ? "seen" : "" : !k ? "on" : sus ? "wait" : "" };
      });
      const E = {}; s.calls.forEach(([a, b]) => { E[a + "-" + b] = { a, b, dir: true, bend: bend(a, b), cls: news ? (!s.up[b] ? "bad" : s.fresh.includes(b) ? "on" : "dim") : b === 0 ? "on" : "dim" }; });
      const k = news ? knows(s) : 0, cap = news ? s.t ? C ? `Round ${s.t}: ${k} of ${n} nodes informed` : `Evening ${s.t}: ${k} of ${n} huts ${k === 1 ? "knows" : "know"}` : C ? `Start: 1 of ${n} nodes informed` : `At the start: 1 of ${n} huts knows`
        : C ? `Round ${s.t}, limit ${s.limit}, suspects: ${W.length > 3 ? W.length + " nodes" : and(W.map(N)) || "none"}` : `Evening ${s.t}. Silent for more than ${num(s.limit, "day")}: ${W.length > 1 ? W.length + " huts" : W.map(N)[0] || "nobody"}`;
      const G = { t: "graph", h, mw: 500, cap, can: C ? "Press a node to take it down or back up" : "Press a hut to cut or repair its phone", alt: C ? "Nodes and this round's messages" : "Huts and tonight's calls", nodes, edges: Object.values(E) };
      if (!news) return [G, { t: "vars", more: true, items: [[C ? "now" : "Evening", s.t], [C ? "limit" : "Ada worries after", C ? s.limit : num(s.limit, "day")], [C ? "suspects" : "Worries about", some(W.map(N)) || (C ? "none" : "nobody"), W.length ? "on" : ""], [C ? "false alarms" : "False worries", s.wrong, s.wrong ? "bad" : ""]] }];
      const L = s.live, mx = Math.max(best(n, inp.fan), s.t, 6), ideal = []; for (let t = 0, k = 1; t <= mx; t++, k = Math.min(L, k * (1 + inp.fan))) ideal.push([t, k]);
      return [G, { t: "plot", more: true, h: 132, cap: C ? "informed after each round. Thin line: the best possible" : "How many know after each evening. Thin line: with perfect luck", x: [0, mx], y: [0, n * 1.25], yt: [0, n / 2, n], xt: Array.from({ length: mx + 1 }, (_, i) => i), lines: [{ pts: ideal }, { pts: s.line.map((v, i) => [i, v]), cls: "on" }], dots: [{ k: "now", x: s.t, y: s.line[s.line.length - 1], v: s.line[s.line.length - 1] + " of " + L, cls: "on" }] }];
    },
    goals: [
      { n: { e: "Pass on a piece of news with 3 phones cut or more. It must still reach all the others", c: "One update: with 3 nodes down or more, it must still reach all the others" }, ok: x => x.s.mode === "news" && x.s.done && x.s.up[x.s.src] && x.s.cut >= 3 && x.s.line.length > 1, by: { acts: ["p2", "p5", "p7", "more"] } },
      { n: { e: "Pass on who is still there, and make Ada worry about someone who is fine", c: "Heartbeats: cause a false alarm" }, ok: x => x.s.mode === "who" && x.acts.length && x.s.up[0] && worry(x.s).some(k => x.s.up[k]), by: { inp: { mode: "who", n: 8, fan: 1, seed: 1604 }, acts: ["less", "less", "less", "less", "five"] } },
      { n: { e: "Ada worries after 3 days or fewer, notices a dead phone, and has no false worry for 10 evenings", c: "Heartbeats: limit of 3 or less, a dead node suspected, and no false alarm for 10 rounds" }, ok: x => x.s.mode === "who" && x.s.limit <= 3 && x.s.quiet >= 10 && !x.s.wrong && x.s.up[0] && worry(x.s).some(k => !x.s.up[k]), by: { inp: { mode: "who", n: 8, fan: 3, seed: 5 }, acts: ["less", "less", "five", "five"] } },
    ],
    think: ["Ask <b>who would have to be awake</b> for the message to arrive. If the answer is \"one special person\", one failure stops everything. With gossip it's \"anybody\".", "Growing by a factor beats a big crowd: twice as many people cost a round or two more, not twice as many.", "Silence has many causes: gone, busy, a bad line, or <b>your own</b> line. Before you say \"gone\", ask a few others to try. SWIM does exactly that.", "How long to wait is a trade: short means false alarms, long means late alarms."],
    life: ["Databases such as Cassandra use gossip so that each server learns which others are up.", "Consul finds failed servers with a gossip protocol based on SWIM.", "In Bitcoin's network, a new transaction is passed from computer to computer, with no central sender."],
    map: [["A hut", "A node"], ["One evening", "A gossip round"], ["Calls each evening", "<code>fanout</code>"], ["The number that goes up by 1", "The heartbeat counter in <code>beats</code>"], ["Keep the higher number", "<code>merge()</code>"], ["Days without anything new", "<code>now - heard[n]</code>"], ["Ada worries", "<code>suspects()</code>"], ["Worry for nothing", "A false alarm (false positive)"]],
    limit: "The calls come from a small random number maker, so your real numbers will differ. Here everyone phones at the same moment; real nodes each go by their own clock and often exchange news in both directions. Many real systems don't rely on one fixed limit: they adapt it to each node (phi accrual) or ask others to check first (SWIM), and only later say \"dead\".",
    pre: R`import math
class random:
    x = 1
    @classmethod
    def sample(c, xs, k):
        pool, out = list(xs), []
        for _ in range(k):
            c.x = c.x * 48271 % 2147483647
            out.append(pool.pop(c.x % len(pool)))
        return out
NAMES = "Ada Ben Cho Dev Eli Fay Gus Hal Ivy Jon Kai Leo Mia Nia Oli Pia".split()
class News:
    def __init__(self, n, f, step, best):
        self.N, self.f, self.step, self.best = NAMES[:n], f, step, best
        self.up, self.src = set(self.N), -1
        self.more()
    def more(self):
        n = len(self.N); k = self.src
        while True:
            k = (k + 1) % n
            if self.N[k] in self.up or k == self.src: break
        self.src, self.inf, self.t = k, {self.N[k]}, 0
        while self.up - self.inf and self.t < 14 and self.N[k] in self.up:
            self.inf = self.step(self.N, self.up, self.inf, self.f); self.t += 1
        self.b = self.best(n, self.f)
    def fix(self): self.up = set(self.N)
    def p(self, i): self.up ^= {self.N[i]}
    def report(self): return [self.t, sorted(self.inf), self.b]
class Who:
    def __init__(self, n, f, seed, Node, step):
        self.N = NAMES[:n]; self.f, self.step = f, step
        self.up, self.now, self.limit = set(self.N), 0, 5
        self.nodes = {x: Node(x, self.N) for x in self.N}
        for _ in range(5): self.one()
        g = self.N[1 + seed % (n - 1)]; self.up.discard(g)
        while g not in self.sus and self.now < 26: self.one()
    def one(self):
        self.now += 1; self.step(self.nodes, self.up, self.now, self.f); self.look()
    def look(self): self.sus = self.nodes["Ada"].suspects(self.now, self.limit)
    def five(self):
        for _ in range(5): self.one()
    def less(self): self.limit -= 1; self.look()
    def later(self): self.limit += 1; self.look()
    def p(self, i): self.up ^= {self.N[i]}
    def report(self): return [self.now, sorted(self.sus), list(self.nodes["Ada"].beats.values())]`,
    py: ({ mode, n, fan, seed }, acts) => [`random.x = ${seed}`, mode === "news" ? `w = News(${n}, ${fan}, gossip_round, rounds_at_best)` : `w = Who(${n}, ${fan}, ${seed}, Node, gossip_round)`, ...acts.map(a => a[0] === "p" ? `w.p(${a.slice(1)})` : `w.${a}()`), "RESULT = w.report()"].join("\n"),
    out: r => { const s = r.steps[r.steps.length - 1].s; return s.mode === "news" ? [s.t, NAMES.filter((_, k) => k < r.inp.n && s.known[k] !== null).sort(), best(r.inp.n, r.inp.fan)] : [s.t, worry(s).map(N).sort(), s.beats[0]]; },
  });
})();
}
// ==== dist.intro ====
{
// What goes wrong between two computers: one trouble on the first try, and what the sender can (not) know about it.
(() => {
  const F = {   // [everyday, code] for the list, then what the first try does: work done now, answer seen, work done later
    lost: ["The message gets lost", "request lost"],
    late: ["The message is late", "request delayed"],
    twice: ["The message comes twice", "request duplicated"],
    off: ["Sam's phone breaks before the order", "server crashes before the work"],
    died: ["Sam's phone breaks after the order", "server crashes after the work"],
    rlost: ["Sam's answer gets lost", "reply lost"],
  };
  const KEYS = Object.keys(F), PLANS = ["again", "id", "give"], code = t => `<code>${t}</code>`, pz = n => n + (n === 1 ? " pizza" : " pizzas");
  // how many pizzas are ordered when the first wait is over, whether an answer came, and how many there are in the end
  const sim = (f, plan) => {
    const id = plan === "id", now = f === "twice" ? (id ? 1 : 2) : ["none", "died", "rlost"].includes(f) ? 1 : 0, seen = f === "none" || f === "twice";
    let n = now; if (!seen && plan !== "give" && !(id && n)) n++; if (f === "late" && !(id && n)) n++;
    return { now, seen, end: n };
  };
  PLAY({
    id: "dist.intro",
    name: { e: "No answer. Is the pizza ordered?", c: "A request, a timeout, and a retry" },
    story: { e: "You text Sam: \"Please order us a pizza.\" Sam does just what a message says. You wait, and see only your own phone.", c: "A client asks a payment server to take 30 from a balance of 100. All it ever sees is an answer or a <b>timeout</b>." },
    task: ({ fault, plan }) => plan !== "id" && fault === "none" ? { e: "See what an answer tells you. Then press a trouble in the list, and see what silence tells you.", c: "See what a reply tells you. Then press a fault in the list, and see what a timeout tells you." }
      : plan === "again" && fault === "twice" ? { e: "Find out why two pizzas come. Then press <b>You</b> to use an order number, and compare the list.", c: "See why the 30 is taken twice. Then press the client to retry with a request id, and compare the list." } : ({
      again: { e: "Say what you know when no answer comes. Then press <b>You</b> to use an order number, and compare the list.", c: "Say what a timeout tells you. Then press the client to retry with a request id, and compare the list." },
      id: { e: "See why asking twice is safe with an order number. Then press the other troubles and check each one.", c: "See why a retry with a request id is safe. Then press the other faults and check each balance." },
      give: { e: "See if giving up is safe. Then press other troubles in the list, or press <b>You</b> to ask again.", c: "See if giving up is safe. Then press other faults in the list, or press the client to retry." },
    }[plan]),
    press: { e: "Press a trouble to choose it, or again to drop it. Press <b>You</b> to change what you do without an answer.", c: "Press a fault to choose it, or again to drop it. Press the client to change what it does after a timeout." },
    watch: { e: "What your phone shows, and what Sam has really ordered. Can one tell you the other?", c: "What the client sees, and the balance on the server. Can one tell you the other?" },
    got: ({ fault, plan }) => plan === "id" ? { e: "Messages can get lost, come late or come twice. With a number on them you can ask again until an answer comes: Sam sees that it's the same wish, and doesn't order a second pizza.", c: "Requests can be lost, late or duplicated. With the same <code>request_id</code> on every try you can retry until an answer comes: <code>debit</code> is idempotent, so the work is done only once." }
      : fault === "none" ? { e: "This time an answer came, and only an answer can tell you that the pizza is ordered. Without one you know nothing: the message may be lost, or only the answer.", c: "This time a reply came, and only a reply proves that the debit was done. A timeout proves nothing: the request may be lost, or only the reply." }
      : fault === "twice" ? { e: "Nothing got lost, and still two pizzas came: on its way, a message can be doubled. Without a number on it, Sam can't tell a copy from a second wish.", c: "Nothing was lost, and still the 30 was taken twice: a network can duplicate a request. Without an id, the server can't tell a copy from a second payment." }
      : plan === "give" ? { e: "Giving up feels safe, but no answer isn't a no. The pizza may be ordered already, or the message may still be on its way. Your giving up stops neither of them.", c: "A timeout isn't a no. The debit may be done already, or the request may still be on its way. To return \"unknown\" is honest, but somebody still has to find out what happened." }
      : { e: "No answer can mean that nothing happened, or that only the answer got lost. From your side both look the same. So asking again can bring a second pizza, although nobody made a mistake.", c: "A timeout can mean that nothing was done, or that only the reply was lost. The client sees the same in both cases. So a blind retry can do the work twice, although every line did what it says." },
    quiz: ({ plan }) => plan === "id" ? { q: { e: "No answer from Sam. So you send the same message, with the same number, to Kim. Each of them keeps their own list. How many pizzas can come at most?", c: "Two servers share one balance, but each has its own <code>done</code>. The retry has the same id and reaches the other server. How often can the 30 be taken at most?" },
      opts: [{ e: "One: it's the same number as before", c: "Once: it's the same id as before" }, { e: "Two: Kim doesn't know this number", c: "Twice: this server never saw the id" }, { e: "None: Kim leaves it to Sam", c: "Never: this server refuses the retry" }], a: 1,
      why: { e: "A number only helps somebody who remembers it. It isn't on Kim's list, so to Kim this is a new wish, and Sam may have ordered already. Everyone who can get the message needs the same list.", c: "An id only helps a server that has seen it. The first one may have done the debit, and the second one doesn't find the id in its own done. So all servers need one shared done, saved together with the balance." } }
      : { q: { e: "You ask three times, without a number, and never get an answer. No message was doubled. How many pizzas may come?", c: "debit(30) is sent three times without an id, and each try ends in a TimeoutError. No request was duplicated. What can the balance of 100 be now?" },
        opts: [{ e: "None: Sam would have answered", c: "100: a timeout means that it failed" }, { e: "One: Sam sees that it's all one wish", c: "70: the server notices the repeats" }, { e: "Anything from none to three", c: "100, 70, 40 or 10" }], a: 2,
        why: { e: "Each message may have arrived, and only its answer got lost. Or none of them arrived. Your phone looks the same either way. And without a number, Sam takes every message for a new wish.", c: "Each try may have taken the 30 and lost only the reply, or done nothing at all. The client sees the same three timeouts. And without an id, the server takes every request for a new payment." } },
    start: { fault: "rlost", plan: "again" },
    inputs: [{ k: "plan", n: { e: "If no answer comes", c: "After a timeout" }, t: "pick", opts: [["give", { e: "Give up", c: "Give up" }], ["again", { e: "Ask again", c: "Retry" }], ["id", { e: "Ask again, with an order number", c: "Retry with a request id" }]] }],
    tries: [
      { n: { e: "Message arrives twice", c: "Duplicated request" }, inp: { fault: "twice", plan: "again" } },
      { n: { e: "Late message, order number", c: "Delayed request, with id" }, inp: { fault: "late", plan: "id" } },
      { n: { e: "Nothing goes wrong", c: "No fault" }, inp: { fault: "none", plan: "again" } },
    ],
    random(r) { return { fault: KEYS[Math.floor(r() * KEYS.length)], plan: ["give", "again", "id"][Math.floor(r() * 3)] }; },
    hint: { e: "Press a trouble in the list: it happens on the first try only. Press it again, and nothing goes wrong.", c: "Press a fault in the list: it hits the first try only. Press it again for a run without a fault." },
    code: ({ plan }) => plan === "id" ? R`class Server:
    def __init__(self):
        self.balance = 100
        self.done = {}    # request_id: the answer we gave

    def debit(self, request_id, amount):
        if request_id in self.done:
            return self.done[request_id]
        self.balance -= amount
        self.done[request_id] = "ok"
        return "ok"

def pay(net, amount, tries):
    request_id = new_id()    # one id for all tries
    for attempt in range(tries):
        try:
            answer = net.call("debit", request_id, amount)
            return answer
        except TimeoutError:
            continue  # lost? late? crashed?
    return "unknown"` : R`class Server:
    def __init__(self):
        self.balance = 100

    def debit(self, amount):
        self.balance -= amount
        return "ok"

def pay(net, amount, tries):
    for attempt in range(tries):
        try:
            answer = net.call("debit", amount)
            return answer
        except TimeoutError:
            continue  # lost? late? crashed?
    return "unknown"`,
    run({ fault: f, plan }, add) {
      const id = plan === "id", tries = plan === "give" ? 1 : 2, L = id ? { init: [3, 4], first: [14, 15, 16, 17], send: [15, 16, 17], skip: [7, 8], work: [7, 9, 10, 11], got: [18], out: [19, 20], end: [15, 21] } : { init: [3], first: [10, 11, 12], send: [10, 11, 12], work: [6, 7], got: [13], out: [14, 15], end: [10, 16] };
      const s = { n: 0, msgs: [], phone: "", at: "you", table: "", said: "", broke: false, k: 0 }; let asked = false;
      const bal = () => 100 - 30 * s.n, M = (o) => Object.assign({ k: ++s.k }, o), stuck = () => s.msgs.filter(m => m.stuck);
      const send = (o = {}) => M({ lane: "go", ...o }), reply = (o = {}) => M({ lane: "re", ...o });
      // the server gets a request: does it do the work (again)?
      const work = (e0, c0) => {
        const again = s.n > 0, skip = id && again, q = again && !asked ? { q: { e: `Sam reads the same words again. What does Sam do?`, c: `The same request reaches the server again. What happens to the balance?` }, opts: [{ e: "Order another pizza", c: "It goes down by another 30" }, { e: "Only answer: already done", c: "Nothing, the old answer is sent" }, { e: "Ask what you mean", c: "The server raises an error" }], a: skip ? 1 : 0, why: skip ? { e: "The number is on Sam's list, so this is the old wish, not a new one.", c: "The id is in done, so debit returns the saved answer before it touches the balance." } : { e: "Nothing in the message says that it's a repeat. To Sam it looks like a second wish.", c: "debit gets only an amount. Two equal requests could be two real payments, so it does both." } } : null;
        if (again) asked = true; if (!skip) s.n++; s.at = "sam";
        add(skip ? L.skip : L.work, s, skip ? `${e0} Order 7 is already on Sam's list, so there is no second pizza.${f === "died" ? " The list is on paper, so it survived the broken phone." : " Sam only answers."}` : again ? `${e0} To Sam this is a new wish, so Sam orders again. That makes ${pz(s.n)}.` : `${e0} Now Sam orders a pizza${id ? " and writes \"order 7: done\" on a list, to recognise that number later" : ", because that's all the message asks for"}.`,
          skip ? `${c0} ${code("req-42")} is in ${code("done")}, so the saved answer goes back and the balance stays ${bal()}.${f === "died" ? " In this model, done was saved before the crash." : ""}` : again ? `${c0} ${code("debit")} can't see that it's a repeat, so the balance drops to ${bal()}.` : `${c0} The work is done: the balance is now ${bal()}${id ? `, and ${code("req-42")} is remembered` : ""}.`, q);
      };
      add(L.init, s, `You want exactly one pizza. ${plan === "give" ? "If nothing comes back in 10 minutes, you'll give up." : id ? "You write \"order 7\" in the message, and you'll repeat that number if you have to ask again." : "If nothing comes back in 10 minutes, you'll ask again."}`, `The balance is 100, and exactly one debit of 30 is wanted. ${code("tries = " + tries)}: ${tries === 1 ? "no retry after a timeout" : id ? "one retry, with the same id" : "one retry after a timeout"}.`);
      // first try
      const T1 = { lost: ["The message disappears on the way. Your phone looks the same as always: sent.", "The request is lost in the network. The client doesn't get told: it just waits."], late: ["The message gets stuck somewhere on the way. It isn't lost, it will still arrive.", "The request sits in a queue on the way. It isn't lost, only slow."], twice: ["You send it once, but it reaches Sam twice. Something on the way sent it again, to be safe.", "One request leaves, two arrive. Something on the way sent it again."], off: ["The message is on its way, but Sam's phone breaks before anyone reads it. The message is gone.", "The request arrives, and the server crashes before it does anything."] }[f] || ["You send the message and start to wait.", "The request leaves, and the client waits for an answer."];
      s.phone = "wait"; s.at = "road"; s.broke = f === "off"; s.msgs = f === "twice" ? [send({ at: .38 }), send()] : [send(f === "lost" ? { stop: .5, bad: 1 } : f === "late" ? { at: .33, stuck: 1 } : f === "off" ? { bad: 1 } : {})];
      add(L.first, s, T1[0], `${T1[1]}`);
      if (!["lost", "late", "off"].includes(f)) {
        work("Sam reads the message.", "The request arrives.");
        if (f === "twice") { s.msgs = [send()]; work("The copy arrives.", "The copy arrives."); }
        s.at = "road"; s.msgs = f === "died" ? [] : [reply(f === "rlost" ? { stop: .5, bad: 1 } : {})];
        if (f === "died") { s.at = "sam"; s.broke = true; add(null, s, "Before Sam can answer, the phone falls and breaks. The pizza is ordered all the same.", "The server crashes after the work and before the reply. The debit is saved, but nobody was told."); }
        else if (f === "rlost") add(null, s, "Sam answers \"Done!\", but the answer never reaches you. Sam thinks everything is fine.", "The reply is lost on the way back. The server has no idea: from its side, all went well.");
      }
      const got = (e, c) => { s.said = "ok"; s.phone = "done"; s.at = "you"; s.msgs = stuck().concat(reply()); add(L.got, s, e, c); };
      if (f === "none") got("\"Done!\" Now you know for certain, because an answer can only come from Sam.", "The answer arrives in time. Only an answer proves that the work was done.");
      else if (f === "twice") got(`"Done!" Your phone says all is well${id ? "" : ". It says nothing about a second pizza"}.`, `The first answer arrives and ${code("pay")} returns "ok". ${id ? "The second reply is ignored." : "The client never learns about the second debit."}`);
      else {
        s.phone = "none"; s.at = "you"; s.table = "now"; s.msgs = stuck();
        add(L.out, s, `Ten minutes, no answer. Look at the list: five different troubles, and your phone looks the same in all of them. In two of them a pizza is already ordered.`, `${code("TimeoutError")}. Five of the faults look exactly like this, and in two of them the money has already moved. A timeout means "I don't know", not "it failed".`,
          { q: { e: "Forget what you saw at Sam's end. You see only your phone: 10 minutes, no answer. Is a pizza ordered?", c: "The client gets a TimeoutError and knows nothing else. Was the debit done?" }, opts: [{ e: "No, or Sam would have answered", c: "No, a timeout means that it failed" }, { e: "Yes, Sam is just busy", c: "Yes, only the reply is slow" }, { e: "There's no way to know", c: "It can't know" }], a: 2, why: { e: "A lost message, a broken phone and a lost answer all look the same from here: silence.", c: "Lost request, slow request, crashed server, lost reply: the client sees the same thing each time." } });
        s.table = "";
        if (tries === 1) { s.said = "unknown"; add(L.end, s, "You give up. But giving up doesn't tell Sam anything, and it doesn't undo anything.", `No tries left, so ${code("pay")} returns "unknown". That is honest: it doesn't claim that the debit failed.`); }
        else {
          s.phone = "wait"; s.at = "road"; s.broke = false; s.msgs = stuck().concat(send());
          add(L.send, s, id ? `${f === "off" || f === "died" ? "Sam has a new phone by now. " : ""}You ask again and write the same number: order 7. So Sam can tell that it's the same wish.` : f === "off" || f === "died" ? "Sam has a new phone by now, and you ask again. It's the same message, word for word." : "You ask again, with the same words. This time nothing goes wrong on the way.", id ? `${f === "off" || f === "died" ? "The server has restarted. " : ""}The second try carries the same ${code("request_id")}. It was made once, before the loop.` : `The loop goes round and sends the same request once more. ${f === "off" || f === "died" ? "The server has restarted." : "This time the network behaves."}`);
          s.msgs = stuck(); work("The second message arrives.", "The retry arrives."); got("\"Done!\" At last, an answer.", `The answer arrives and ${code("pay")} returns "ok".`);
        }
        if (f === "late") { s.msgs = [send()]; work(tries === 1 ? "Later, your message turns up after all." : "At last the first message turns up too.", tries === 1 ? "The delayed request arrives now." : "The delayed first request arrives now."); }
      }
      s.msgs = []; s.at = ""; s.table = "end";
      const n = s.n, more = " Press another trouble in the list.";
      add(null, s, id ? `One pizza. The list shows the same for every trouble: with a number, asking twice is safe.${more}`
        : plan === "give" ? n === 0 ? `No pizza. You guessed right this time, but the list shows how often one is on its way although you gave up.${more}` : n > 1 ? `${pz(n)}, although you asked only once. Not asking again doesn't protect you from this one.` : f === "none" ? `One pizza and an answer. Now press a trouble in the list.` : `You gave up, and a pizza is ordered anyway. Silence didn't mean no.${more}`
          : n > 1 ? `Two pizzas, and nobody made a mistake. Now press <b>You</b> to use an order number, and see what changes in the whole list.` : f === "none" ? "One pizza, because nothing went wrong. Now press a trouble in the list." : `One pizza, but that was luck: Sam never got the first message. In the list, most other troubles give two.${more}`,
        id ? `The balance is ${bal()} for every fault in the list. With a request id, ${code("debit")} is <b>idempotent</b>: doing it twice has the same effect as doing it once.`
          : plan === "give" ? n === 0 ? `The balance is still 100. The same code can also end with "unknown" and 70: see the list.` : n > 1 ? `The balance is ${bal()} without any retry by us. The network can duplicate a request on its own.` : f === "none" ? "The balance is 70 and the client knows it. Now press a fault in the list." : `The client says "unknown", the balance says ${bal()}. That is a <b>partial failure</b>: one side did its part, the other had no answer in time.`
            : n > 1 ? `The balance is ${bal()}: charged twice. No line of this code is broken, but retrying isn't safe. Press the client to retry with a request id.` : f === "none" ? "The balance is 70. Now press a fault in the list." : `The balance is 70, by luck: the first request did no work. With other faults the same retry charges twice.`);
      return [s.said, bal()];
    },
    draw(s, { inp, code: C }) {
      const f = inp.fault, c = C ? 1 : 0, n = s.n, hid = (k, x, y) => ({ k, x, y, v: "", hide: true }), low = (k, x, o) => ({ k, x, y: 116, pw: 34, ...o });
      const plan = { give: ["give up", "gives up"], again: ["ask again", "retries"], id: ["repeat order 7", "retries with id"] }[inp.plan][c];
      const seen = { "": ["no message yet", "no request yet"], wait: ["waiting", "waiting"], none: ["no answer", "TimeoutError"], done: ["Done!", "ok"] }[s.phone][c];
      // what is written on a message: what it says, or what has become of it
      const go = inp.plan === "id" ? ["Pizza, order 7", "req-42: 30"] : ["Pizza, please", "debit 30"], word = m => m.lane === "re" ? m.bad ? ["answer lost", "reply lost"] : ["Done!", "ok"] : m.stuck ? ["stuck", "delayed"] : m.stop ? ["message lost", "request lost"] : m.bad ? ["never read", "never handled"] : go;
      return [
        { t: "graph", h: 138, mw: 480, alt: C ? `The client sees: ${seen}. The balance is ${100 - 30 * n}` : `Your phone says: ${seen}. Sam has ordered ${pz(n)}`, nodes: [
          { k: "you", x: 46, y: 33, pic: C ? "laptop" : "person", v: C ? "client" : "You", sub: plan, cls: s.at === "you" ? "on" : "", tap: "you", lbl: C ? `The client ${plan} after a timeout: press to change that` : `If no answer comes, you ${plan}: press to change that` },
          { k: "sam", x: 314, y: 33, pic: C ? "server" : "woman", v: C ? "server" : "Sam", sub: s.broke ? (C ? "crashed" : "phone broken") : "", cls: s.broke ? "bad" : s.at === "sam" ? "on" : "" },
          low("phone", 30, { pic: C ? "terminal" : "phone", lab: "right", v: seen, sub: C ? "what it sees" : "on your phone" }),
          ...(C ? [low("bal", 330, { pic: "database", lab: "left", v: `balance ${100 - 30 * n}`, sub: "on the server", cls: n > 1 ? "bad" : "" })]
            : [n < 2 && low("z1", 330, { pic: n ? "pizza" : "plate", lab: "left", v: pz(n), sub: "ordered" }), n > 1 && low("z1", 330, { pic: "pizza", v: "" }), n > 1 && low("z2", 290, { pic: "pizza", lab: "left", v: pz(n), sub: "ordered", cls: "bad" })].filter(Boolean)),
          hid("a", 76, 22), hid("b", 284, 22), hid("c", 284, 48), hid("d", 76, 48), hid("m1", 76, 22), hid("m2", 250, 22), hid("m3", 284, 48), hid("m4", 110, 48)],
          edges: [{ a: "a", b: "b", dir: true }, { a: "c", b: "d", dir: true }],
          msgs: s.msgs.map(m => ({ k: m.k, a: m.lane === "go" ? "m1" : "m3", b: m.lane === "go" ? "m2" : "m4", v: word(m)[c], cls: m.bad ? "bad" : "", stop: m.stop || m.at })) },
        { t: "lines", prose: true, cap: s.table === "now" ? (C ? "What the client sees, and the balance" : "What your phone says, and the pizzas so far") : s.table === "end" ? (C ? "The balance in the end, for each fault" : "Pizzas in the end, for each trouble") : C ? "What goes wrong on the first try" : "What goes wrong the first time",
          items: KEYS.map(k => { const z = sim(k, inp.plan), say = n => C ? "" + (100 - 30 * n) : pz(n), me = k === f;
            const sub = s.table === "now" ? `${z.seen ? (C ? "ok" : "Done!") : C ? "timeout" : "no answer"}, ${say(z.now)}` : s.table === "end" ? (me ? "this time: " : "") + say(z.end) : me ? "this time" : undefined;
            return { k, v: F[k][c], tap: "f" + k, lbl: `${F[k][c]}${sub ? ", " + sub : ""}${me ? ". Press to drop it" : ""}`, sub, cls: s.table === "end" ? (z.end > 1 ? "bad" : z.end ? "ok" : "") : me ? "on" : "" }; }) },
      ];
    },
    tap(k, s, inp) { if (k === "you") inp.plan = PLANS[(PLANS.indexOf(inp.plan) + 1) % PLANS.length]; else inp.fault = k.slice(1) === inp.fault ? "none" : k.slice(1); return { inp }; },
    goals: [
      { n: { e: "Sam's answer gets lost again, but you end with one pizza and \"Done!\" on your phone", c: "Keep the lost reply, but end with a balance of 70 and \"ok\"" }, ok: x => x.end && x.inp.fault === "rlost" && x.result[0] === "ok" && x.result[1] === 70, by: { inp: { fault: "rlost", plan: "id" } } },
      { n: { e: "Get two pizzas although Sam answers the first message", c: "Get charged twice although the first try returns \"ok\"" }, ok: x => x.end && x.inp.fault === "twice" && x.result[1] === 40, by: { inp: { fault: "twice", plan: "again" } } },
      { n: { e: "Give up, and get a pizza that Sam orders only after that", c: "Give up, and have the money taken only after that" }, ok: x => x.end && x.inp.plan === "give" && x.inp.fault === "late", by: { inp: { fault: "late", plan: "give" } } },
    ],
    think: ["For every message, ask: <b>what if it's lost, late, or arrives twice?</b> And what if the other side stops just before or just after the work?", "Silence is not a \"no\". Never write code that treats a timeout as proof that nothing happened.", "Make doing it twice harmless. Then you may ask again as often as you like.", "Choose the number once, before the first try. A new number for each try would look like a new wish."],
    life: ["Shops ask you not to press Pay twice. Good ones send a number with each payment, so a second press does nothing.", "Payment services let programs send an idempotency key with a request, so that a retry can't charge twice.", "Your phone sends a chat message again after a bad connection. The app recognises the repeat and shows it once."],
    map: [["You with your phone", "The client: <code>pay</code>"], ["Sam", "The server"], ["\"Please order a pizza\"", "The request: <code>debit</code>"], ["10 minutes without an answer", "<code>TimeoutError</code>"], ["Asking again", "A retry"], ["\"Order 7\"", "<code>request_id</code>, an idempotency key"], ["Sam's list of finished orders", "<code>done</code>, kept by the server"]],
    limit: "A real friend might notice the repeat and ask. A program doesn't, unless somebody builds that in. Here only one thing goes wrong, and only on the first try. Real networks mix several troubles, a retry can fail too, an answer can be late instead of lost, and programs wait longer before each new try. \"Delivered\" ticks don't help either: they are messages that can get lost. The balance and the list of finished orders survive a crash here, because we say that they are saved. In a real server, the list must be saved together with the work, or a crash between the two brings the problem back.",
    pre: R`new_id = lambda: "req-42"
class Net:
    def __init__(self, server, fault): self.server, self.fault, self.late, self.n = server, fault, [], 0
    def call(self, name, *args):
        f, self.n = self.fault if self.n == 0 else "none", self.n + 1
        do = lambda: getattr(self.server, name)(*args)
        if f == "late": self.late.append(do)
        if f in ("lost", "late", "off"): raise TimeoutError
        answer = do()
        if f == "twice": do()
        if f in ("died", "rlost"): raise TimeoutError
        return answer
    def flush(self):
        for do in self.late: do()`,
    py: ({ fault, plan }) => `net = Net(Server(), "${fault}")\nr = pay(net, 30, ${plan === "give" ? 1 : 2})\nnet.flush()\nRESULT = [r, net.server.balance]`,
  });
})();
}
// ==== dist.mapreduce ====
{
// MapReduce: helpers note down the votes of their own box, notes are sorted by flavour, others add them up.
(() => {
  const HELP = ["Ana", "Ben", "Cho", "Dev"], ADD = ["Eli", "Fay", "Gus"], BASE = ["mint", "lemon", "cocoa"];
  const boxes = t => t.toLowerCase().split("/").map(b => b.split(/[\s,]+/).filter(Boolean)), join = B => B.map(b => b.join(" ")).join(" / ");
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const num = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`, c = x => `<code>${x}</code>`;
  const crc = t => { let r = -1; for (const ch of t) { r ^= ch.charCodeAt(0); for (let k = 0; k < 8; k++) r = r & 1 ? r >>> 1 ^ 0xEDB88320 : r >>> 1; } return (r ^ -1) >>> 0; };
  const src = sum => (sum ? R`def mapper(text):      # with a combiner: one pair per word
    return list(Counter(text.split()).items())` : R`def mapper(text):
    return [(word, 1) for word in text.split()]`) + R`

def shuffle(mapped, R):
    parts = [defaultdict(list) for _ in range(R)]
    for pairs in mapped:
        for word, count in pairs:
            r = crc32(word.encode()) % R
            parts[r][word].append(count)
    return parts

def reducer(part):
    return {word: sum(cs) for word, cs in part.items()}

def run_task(task, data):
    while True:
        try:
            return task(data)
        except WorkerDied: pass    # same input, start again

def mapreduce(splits, R):
    mapped = [run_task(mapper, text) for text in splits]
    parts = shuffle(mapped, R)
    return [run_task(reducer, part) for part in parts]`;
  const at = (sum, ...L) => { const A = src(sum).split("\n"); return L.map(t => A.findIndex(l => l.includes(t)) + 1); };
  // the notes one box gives
  const noted = (words, sum) => { if (!sum) return words.map(w => [w, 1]); const m = {}; words.forEach(w => { m[w] = (m[w] || 0) + 1; }); return [...new Set(words)].map(w => [w, m[w]]); };
  const pile = ({ text, R: n, sum }) => { const P = Array.from({ length: n }, () => 0); boxes(text).forEach(b => noted(b, sum).forEach(([w]) => P[crc(w) % n]++)); return P; };
  const stand = (list, gone) => list.find(x => !gone.includes(x));
  const FACE = { Ana: "woman", Ben: "man", Cho: "person", Dev: "man", Eli: "person", Fay: "woman", Gus: "man" };
  // what a run is mainly about, for the texts: somebody leaves, helpers add up first, nearly everybody wants the same flavour, or none of these
  const about = q => { const W = boxes(q.text).flat(), top = Math.max(...W.map(w => W.filter(x => x === w).length)); return q.fail.length ? "fail" : q.sum ? "sum" : q.R > 1 && top * 3 > W.length * 2 ? "skew" : "plain"; };

  PLAY({
    id: "dist.mapreduce",
    name: { e: "How can many people count one huge pile of votes?", c: "Map, shuffle, reduce" },
    story: { e: "A town votes on slips of paper for its favourite ice cream. Each helper opens one box and writes notes. Others add them up.", c: "Each <b>split</b> is a task for <code>mapper</code>. Its pairs go to the <code>reducer</code> tasks, which add them up." },
    task: q => ({
      plain: { e: "Follow one flavour from the boxes to its total. Then press a person to send them home: what is done again?", c: "Follow one word from the splits to its total. Then press a worker to make it die: what runs again?" },
      fail: q.sum ? { e: "See what has to be done again when somebody goes home. Then press the person who left to let them stay.", c: "See what has to run again when a worker dies. Then press the worker that died to keep it alive." }
        : { e: "See what has to be done again when somebody goes home. Then let the helpers write one total per flavour.", c: "See what has to run again when a worker dies. Then turn the combiner on: is the result still the same?" },
      sum: { e: "See how many notes are carried for all these slips. Then press slips: can it be even fewer?", c: "See how many pairs are shuffled for all these words. Then press words: can it be even fewer?" },
      skew: { e: "See who has the most to add up. Then let the helpers write one total per flavour: does that help?", c: "See which reducer has the most to do. Then turn the combiner on: does that help?" },
    })[about(q)],
    press: { e: "Press a slip to change the vote. Press a person to send them home, and again to let them stay.", c: "Press a word to change it. Press a worker to make it die during its task, and again to keep it alive." },
    watch: q => ({
      plain: { e: "The notes with the same flavour. Do they ever go to two different people?", c: "The pairs with the same word. Do they ever go to two different reducers?" },
      fail: { e: "The other boxes and piles, when somebody goes home. Does anything change there?", c: "The other tasks, when a worker dies. Does anything change for them?" },
      sum: { e: "The notes under each helper. How many are there now, compared with the slips in the box?", c: "The pairs under each worker. How many are there now, compared with the words in the split?" },
      skew: { e: "The piles of the people who add up. How evenly is the work shared out?", c: "The pairs under each reducer. How evenly is the work spread?" },
    })[about(q)],
    got: q => ({
      plain: { e: "Split the work so that nobody has to look into another box. Then bring everything that belongs together to one person, who can give the exact total. That way, many people can count a pile that is too big for one.", c: "Mappers share nothing, so they can all run at the same time. The shuffle brings all values of a key to one reducer, so its total is complete. That way, many machines can work on data that is too big for one." },
      fail: { e: "If somebody goes home, only their own box or pile is done again, from the start. That works because the slips and the notes are still there, and no box depends on another one.", c: "If a worker dies, only its own tasks run again, from the start, and not the whole job. That works because their input is still there and never changes, and no map task depends on another one." },
      sum: { e: "If each helper adds up their own box first, the totals stay the same. But now each box gives at most one note for each flavour, however many slips are in it. And carrying is the slow part.", c: "A combiner adds up inside each split before the shuffle. The totals stay the same, but here at most one pair for each word leaves a split, however long it is. And the network is often the slow part." },
      skew: { e: "All notes of one flavour go to the same person. So if nearly everyone wants the same, one person has nearly all the work. More people don't help then, and everybody waits for the slowest.", c: "All values of a key go to the same reducer. So one hot key gives one reducer nearly all the work. More reducers don't help then, and the job ends with its slowest task." },
    })[about(q)],
    quiz: { q: { e: "Each slip also has the voter's street on it. Now you want to know how many votes came from each street. What has to change?", c: "Each record also has the voter's street. Now you want the number of votes for each street. What has to change?" },
      opts: [{ e: "The word on the notes: the street", c: "The key: mapper emits (street, 1)" }, { e: "The boxes: one for each street", c: "The splits: one for each street" }, { e: "The helpers: they must compare slips", c: "The mappers: they must share data" }], a: 0,
      why: { e: "The word on a note decides which notes come together. Write the street on it, and all notes of one street go to one person, who adds them up as before. The boxes can stay mixed.", c: "The key decides which pairs come together. With (street, 1), all pairs of one street reach one reducer, and it adds them up as before. The splits can stay mixed, and mappers still share nothing." } },
    start: { text: "mint lemon mint mint / cocoa mint lemon mint / mint cocoa mint lemon", R: 2, sum: false, fail: [] },
    inputs: [
      { k: "sum", n: { e: "Helpers write", c: "Combiner" }, t: "pick", opts: [[false, { e: "A note per slip", c: "Off" }], [true, { e: "One total per flavour", c: "On" }]] },
      { k: "R", n: { e: "People adding up", c: "R (reducers)" }, t: "pick", num: true, opts: [[1, "1"], [2, "2"], [3, "3"]] },
      { k: "text", n: { e: "The slips, a / between boxes", c: "splits, a / between them" }, t: "text", max: 90 },
    ],
    fix(inp, key) { inp.sum = inp.sum === true || inp.sum === "true"; if (key === "R" || key === "text") { const n = boxes(inp.text).length; inp.fail = inp.fail.filter(x => HELP.indexOf(x) < n && ADD.indexOf(x) < inp.R); } return inp; },
    check(inp) {
      const B = boxes(inp.text), W = new Set(B.flat());
      if (B.length < 2 || B.length > 3) return "Use 2 or 3 boxes, with a / between them.";
      if (B.some(b => !b.length || b.length > 4)) return "Each box needs 1 to 4 slips.";
      if ([...W].some(w => !/^[a-z]{1,5}$/.test(w))) return "Words of 1 to 5 letters only, please.";
      return inp.fail.length > 2 ? "Two people at most can go home. Press one of them again to bring them back." : "";
    },
    tries: [
      { n: { e: "Ben goes home early", c: "A worker dies in map" }, inp: { text: "mint lemon mint mint / cocoa mint lemon mint / mint cocoa mint lemon", R: 2, sum: false, fail: ["Ben"] } },
      { n: { e: "Everybody wants mint", c: "Skew: one hot key" }, inp: { text: "mint mint mint mint / mint mint lemon mint / mint mint mint mint", R: 3, sum: false, fail: [] } },
    ],
    random(r) { const W = r() < .5 ? BASE : ["mint", "mint", "lemon", "cocoa", "peach", "plum"], pick = L => L[Math.floor(r() * L.length)], n = r() < .3 ? 2 : 3, R = 1 + Math.floor(r() * 3), B = Array.from({ length: n }, () => Array.from({ length: 2 + Math.floor(r() * 3) }, () => pick(W))); return { text: join(B), R, sum: r() < .4, fail: HELP.slice(0, n).concat(ADD.slice(0, R)).filter(() => r() < .25).slice(0, 2) }; },
    hint: { e: "Press a slip to change the vote. Press a person to send them home, and again to bring them back.", c: "Press a word to change it. Press a worker to make it die, and again to keep it alive." },
    code: ({ sum }) => src(sum),
    run({ text, R: nR, sum, fail }, add) {
      const B = boxes(text), L = (...x) => at(sum, ...x), s = { got: [], half: null, at: B.map(() => "box"), piles: Array.from({ length: nR }, () => []), out: Array(nR).fill(null), now: "", who: HELP.slice(0, B.length).concat(ADD.slice(0, nR)), gone: [], sent: 0, runs: 0 }, all = B.flat().length;
      const task = L("return task(data)"), died = L("except WorkerDied");
      const spare = (list, other) => stand(list, fail) || stand(other, fail);
      const once = {}, ask = (k, q) => once[k] ? null : (once[k] = 1, q);
      add(null, s, `${num(all, "slip")} in ${B.length} boxes. One person could count them all, but a whole country's votes would take ages. So everyone takes one box and looks at nothing else.`, `${B.length} splits, one map task for each. A mapper sees only its own split, so all of them can run at the same time on different machines.`);
      B.forEach((b, i) => {
        const me = HELP[i], P = noted(b, sum); s.now = me; s.runs++;
        let q = null;
        if (fail.includes(me)) {
          s.half = i; s.gone.push(me);
          add(L("mapped = [").concat(task, died), s, `${me} goes home in the middle of box ${i + 1}. Half a count is worth nothing: nobody knows which slips were done.`, `The worker ${c(me)} dies in the middle of split ${i + 1}. Its half-finished output is thrown away.`);
          const next = spare(HELP.slice(0, B.length), ADD.slice(0, nR)); s.half = null; s.who[i] = next; s.runs++; s.now = i;
          q = ask("fail", { q: { e: `${me} has gone. What has to be counted again?`, c: `The worker for split ${i + 1} died. What has to run again?` }, opts: [{ e: "All the boxes, to be safe", c: "The whole job" }, { e: "Nothing: the finished half is used", c: "Nothing: partial output is kept" }, { e: `Box ${i + 1}, from its first slip`, c: `Only map task ${i + 1}, from its start` }], a: 2, why: { e: `The slips are all still in box ${i + 1}, and the other boxes have nothing to do with it. So only this one is done again.`, c: "Splits never change and mappers share nothing, so repeating one task gives the same pairs and touches nothing else." } });
        }
        s.now = i; s.got[i] = P; s.at[i] = "notes";
        const less = b.length - P.length, again = s.who[i] !== me;
        add((again ? [] : L("mapped = [")).concat(task, L(sum ? "Counter(text" : "(word, 1)")), s,
          again ? `${s.who[i]} takes box ${i + 1} too and starts it from the beginning. The other boxes aren't touched.` : sum ? less ? `${me} adds up box ${i + 1} before writing: ${num(P.length, "note")} instead of ${b.length}. That's ${less} fewer to carry.` : `${me} has no flavour twice in box ${i + 1}, so adding up first saves nothing here.` : `${me} writes a note with a 1 for every slip in box ${i + 1}. ${i ? `What's in the other boxes doesn't matter.` : "No adding up yet: that's somebody else's job."}`,
          again ? `${c("run_task")} calls ${c("mapper")} again for split ${i + 1}, on ${c(s.who[i])}. Same input, same pairs.` : sum ? less ? `${c("Counter")} adds up inside split ${i + 1}: ${num(P.length, "pair")} instead of ${b.length} will cross the network.` : `No word comes twice in split ${i + 1}, so ${c("Counter")} saves nothing here.` : `${c("mapper")} emits one ${c("(word, 1)")} for every word of split ${i + 1}, ${num(P.length, "pair")} here. ${i ? "It shares nothing with the other mappers, so it never waits for them." : "It doesn't add anything up."}`, q);
      });
      s.now = "";
      B.forEach((b, i) => {
        const to = s.got[i].map(([w]) => crc(w) % nR), w0 = s.got[i].find(([w]) => s.piles.some(p => p.some(x => x[0] === w)));
        const q = nR > 1 && i && w0 ? ask("where", { q: { e: `Box ${i + 1} has a note for "${w0[0]}" too. Who gets it?`, c: `Split ${i + 1} also has a pair for "${w0[0]}". Which reducer gets it?` }, opts: [{ e: "Somebody else, so that the work is shared", c: "Another one, to spread the load" }, { e: `${ADD[crc(w0[0]) % nR]}, who has "${w0[0]}" already`, c: `The one that has "${w0[0]}" already` }, { e: "Any of them, it makes no difference", c: "Any of them, at random" }], a: 1, why: { e: `If two people had notes for "${w0[0]}", neither would know the real total. One flavour always goes to one person.`, c: "The same key must always reach the same reducer, or no reducer sees all its values. That's what crc32(word) % R is for." } }) : null;
        s.got[i].forEach(([w, k], j) => s.piles[to[j]].push([w, k, i, j])); s.at[i] = "sent"; s.sent += s.got[i].length;
        const D = [...new Set(s.got[i].map(x => x[0]))], show = nR === 1 ? `${ADD[0]} gets everything` : D.map(w => `${w} to ${ADD[crc(w) % nR]}`).join(", ");
        add((i ? [] : L("parts = shuffle", "parts = [defaultdict")).concat(L("for pairs in", "r = crc32", ".append(count)")), s, `The notes from box ${i + 1} go to the people who add up: ${show}. ${nR === 1 ? "With one person there's nothing to choose." : i ? "The same rule for every box." : "A rule on the wall says who gets which flavour."}`, nR === 1 ? `With R = 1, ${c("% R")} is always 0: one reducer gets every pair.` : `${D.slice(0, 3).map(w => c(`crc32("${w}") % ${nR} = ${crc(w) % nR}`)).join(", ")}${D.length > 3 ? " and so on" : ""}. ${i ? "Equal words get equal numbers, whatever split they came from." : "The word alone decides which reducer gets the pair."}`, q);
      });
      const res = [];
      s.piles.forEach((p, r) => {
        const me = ADD[r]; s.now = B.length + r; s.runs++; const tot = {}; p.forEach(([w, k]) => { tot[w] = (tot[w] || 0) + k; });
        let again = false;
        if (fail.includes(me)) {
          s.gone.push(me); s.half = me; add((r ? [] : L("return [run_task")).concat(task, died), s, p.length ? `${me} goes home while adding up. The notes are still there, so somebody else can do this pile again.` : `${me} goes home. There are no notes on this pile, so nothing is lost.`, p.length ? `Reducer ${r} dies on ${c(me)}. Its pairs can be fetched again from the mappers, so no map task has to run again.` : `Reducer ${r} dies on ${c(me)}. It has no pairs, but its task runs again all the same.`);
          s.half = null; s.who[B.length + r] = spare(ADD.slice(0, nR), HELP.slice(0, B.length)); s.runs++; again = true;
        }
        s.out[r] = Object.entries(tot); res.push(tot); const big = Math.max(...s.piles.map(x => x.length)), W = Object.keys(tot);
        const q = !r ? ask("early", { q: { e: "Could anyone have known a total before the last box was counted?", c: "Could a reducer have returned its result before the last map task was done?" }, opts: [{ e: "No, the last box can still change any total", c: "No, that split may hold more values for a key" }, { e: "Yes, everybody adds up only their own pile", c: "Yes, each reducer works only on its own keys" }], a: 0, why: { e: "One more slip in the last box can change a total. So one slow helper keeps everybody waiting.", c: "A reducer needs all the values of its keys. One slow map task therefore holds up every reducer." } }) : null;
        add((r || again ? [] : L("return [run_task")).concat(task, W.length ? L("return {word: sum") : []), s, !p.length ? `${s.who[B.length + r]} ${again ? "takes over, but there's" : "has"} nothing to add up: the rule sends no flavour from these boxes here.` : `${s.who[B.length + r]}${again ? " takes over the pile and" : ""} adds up ${num(p.length, "note")}: ${and(W.map(w => `${w} ${tot[w]}`))}. ${nR > 1 && p.length === big && p.length > all / 2 && !sum ? W.length > 1 ? "It's the biggest pile, so everybody waits for it." : "It's the biggest pile, and the rule never splits a flavour." : p.length === 1 ? "That's quickly done." : "The order of the notes makes no difference."}`, !p.length ? `Reducer ${r} got no keys. It's idle: more reducers don't help when there are few keys.` : `Reducer ${r} got ${num(p.length, "value")} for ${num(W.length, "key")}. ${nR > 1 && p.length === big && p.length > all / 2 && !sum ? W.length > 1 ? "That's more than half of all pairs, so the others wait." : "This is skew: the partition rule never splits a hot key." : p.length === 1 ? "That's quickly done." : `${c("sum")} doesn't care in which order they came.`}`, q);
      });
      s.now = ""; s.at = B.map(() => "box"); const twice = B.some(b => new Set(b).size < b.length), big = Math.max(...s.piles.map(x => x.length)), bi = s.piles.findIndex(p => p.length === big), alone = about({ text, R: nR, sum, fail }) === "skew", redo = fail.map(f => HELP.includes(f) ? "box " + (HELP.indexOf(f) + 1) : s.piles[ADD.indexOf(f)].length ? f + "'s pile" : "").filter(Boolean);
      add(null, s, `Done: ${num(s.sent, "note")} carried. ${fail.length ? `${and(fail)} left, ${redo.length ? `so ${and(redo)} ${redo.length > 1 ? "were" : "was"} done again, and nothing else. ` : "but there was nothing to do again. "}` : nR > 1 && big * 2 > s.sent ? `${ADD[bi]} had ${big} of them, and the job is only done when the slowest is done. ` : ""}${sum && !fail.length && s.sent > B.length ? "Now press slips: can it be even fewer notes?" : !sum && !fail.length && !alone ? "Now press a person to send them home." : !sum && twice ? "Now open <b>Change it</b> and let the helpers write one total per flavour: the same result, fewer notes." : "Press slips and people to try your own case."}`, `Done: ${num(s.sent, "pair")} shuffled, ${s.runs} task runs for ${B.length + nR} tasks. ${fail.length ? "Only the tasks of the dead workers ran twice. " : nR > 1 && big * 2 > s.sent ? `Reducer ${bi} had ${big} pairs, and the job ends with its slowest task. ` : ""}${sum && !fail.length && s.sent > B.length ? "Now press words: can it be even fewer pairs?" : !sum && !fail.length && !alone ? "Now press a worker to make it die." : !sum && twice ? "Now open <b>Change it</b> and turn the combiner on: the same result, fewer pairs." : "Press words and workers to try your own case."}`);
      return [res, s.runs];
    },
    draw(s, { inp, code: C }) {
      const B = boxes(inp.text), n = B.length, X = i => 360 * (i + .5) / n, X2 = r => 360 * (r + .5) / inp.R, N = [], P = pile(inp), per = inp.R === 3 ? 2 : inp.R === 2 ? 3 : 6, rows = Math.max(1, ...P.map(k => Math.ceil(k / per))), T = 154, step = Math.min(38, 152 / rows);
      const lab = (k, x, y, v) => N.push({ k, x, y, r: .1, v });
      const worker = (i, x, y, me, job) => { const w = s.who[i], out = s.half === me || s.half === i, swap = w !== me; N.push({ k: "w" + i, x: x - 35, y, pic: C ? "server" : FACE[w], pw: 38, lab: "right", v: swap ? `${w} for ${me}` : me, sub: job, cls: out ? "bad" : s.now === i || s.now === me ? "on" : "", tap: "w" + me, lbl: `${job}: ${swap ? `${w} for ${me}` : me}${inp.fail.includes(me) ? C ? ", dies during the task. Press to keep it alive" : ", goes home early. Press to let them stay" : C ? ". Press to make this worker die" : ". Press to send them home early"}` }); };
      const note = (i, j, w, k, x, y, cls) => N.push({ k: `n${i}-${j}`, x, y, box: true, bw: 55, v: `${w} ${k}`.slice(0, 8), cls });
      B.forEach((b, i) => {
        worker(i, X(i), 22, HELP[i], (C ? "split " : "box ") + (i + 1));
        const pos = j => [X(i) + (j % 2 ? 29 : -29), 65 + Math.floor(j / 2) * 40];
        if (s.at[i] === "box") b.forEach((w, j) => { const [x, y] = pos(j); N.push({ k: `s${i}-${j}`, x, y, box: true, bw: 50, v: w, tap: `s${i}-${j}`, lbl: `${w}. Press to change it`, cls: s.half === i ? "bad" : "" }); });
        else if (s.at[i] === "notes") s.got[i].forEach(([w, k], j) => { const [x, y] = pos(j); note(i, j, w, k, x, y, "seen"); });
        else N.push({ k: "e" + i, x: X(i), y: 82, pic: C ? "file" : "box", pw: 40, v: C ? "done" : "counted" });
      });
      s.piles.forEach((p, r) => {
        worker(n + r, X2(r), T, ADD[r], C ? "reducer " + r : "adds up");
        if (s.out[r]) return s.out[r].length ? s.out[r].forEach(([w, k], j) => N.push({ k: `t${r}-${w}`, x: X2(r) + (inp.R === 1 ? ((j % 3) - 1) * 100 : 0), y: T + 42 + (inp.R === 1 ? Math.floor(j / 3) : j) * 38, box: true, bw: 92, v: `${w}: ${k}`, cls: "ok" })) : lab("z" + r, X2(r), T + 40, C ? "no keys" : "nothing");
        const cols = Math.min(per, Math.max(1, p.length));
        p.forEach(([w, k, i, j], q) => note(i, j, w, k, X2(r) + ((q % per) - (cols - 1) / 2) * 58, T + 42 + Math.floor(q / per) * step, s.half === ADD[r] ? "bad" : "seen"));
      });
      N.push({ k: "l", x: 4, y: 128, hide: true }, { k: "r", x: 356, y: 128, hide: true });
      const most = Math.max(rows * step, ...Array.from({ length: inp.R }, (_, r) => { const w = new Set(B.flat().filter(x => crc(x) % inp.R === r)).size; return (inp.R === 1 ? Math.ceil(w / 3) : w) * 38; }));
      return [
        { t: "graph", h: T + 24 + most + 6, mw: 520, cap: C ? `${num(B.flat().length, "word")}, ${num(s.sent, "pair")} shuffled` : `${num(B.flat().length, "slip")}, ${num(s.sent, "note")} carried`, can: C ? "Press a word or a worker" : "Press a slip or a person", alt: C ? "Mappers with their splits above, reducers with their pairs below" : "Helpers with their boxes above, people adding up below", nodes: N, edges: [{ a: "l", b: "r", cls: "dim" }] },
        { t: "vars", more: true, items: [[C ? "pairs shuffled" : "Notes carried", s.sent, s.sent ? "on" : ""], [C ? "words" : "Slips", B.flat().length], [C ? "task runs" : "Jobs started", s.runs], [C ? "tasks" : "Jobs to do", n + inp.R]] },
      ];
    },
    tap(k, s, inp) {
      if (k[0] === "w") { const w = k.slice(1); inp.fail = inp.fail.includes(w) ? inp.fail.filter(x => x !== w) : inp.fail.concat(w); return { inp }; }
      const [i, j] = k.slice(1).split("-").map(Number), B = boxes(inp.text), W = [...new Set(BASE.concat(B.flat()))];
      B[i][j] = W[(W.indexOf(B[i][j]) + 1) % W.length]; inp.text = join(B); return { inp };
    },
    goals: [
      { n: { e: "Make one person get 8 notes or more, while another one has nothing to do", c: "Skew: 8 pairs or more for one reducer while another gets none" }, ok: x => x.end && Math.max(...x.s.piles.map(p => p.length)) >= 8 && x.s.piles.some(p => !p.length), by: { inp: { text: "mint mint mint mint / mint mint mint mint / mint mint mint mint", R: 2, sum: false, fail: [] } } },
      { n: { e: "Count 10 slips or more, with 3 flavours or more, and carry 4 notes at most", c: "10 words or more, 3 keys or more, and at most 4 pairs shuffled" }, ok: x => x.end && boxes(x.inp.text).flat().length >= 10 && new Set(boxes(x.inp.text).flat()).size > 2 && x.s.sent <= 4, by: { inp: { text: "mint mint mint mint / lemon lemon lemon lemon / mint cocoa mint mint", R: 2, sum: true, fail: [] } } },
      { n: { e: "Send home one person from each group. The totals must still be right", c: "Kill one mapper and one reducer in the same job" }, ok: x => x.end && x.inp.fail.some(f => HELP.includes(f)) && x.inp.fail.some(f => ADD.includes(f)), by: { inp: { text: "mint lemon mint mint / cocoa mint lemon mint / mint cocoa mint lemon", R: 2, sum: false, fail: ["Cho", "Eli"] } } },
    ],
    think: ["Cut the job so that <b>each piece can be done without looking at the others</b>. Then add as many workers as you like.", "Ask what must <b>come together</b> for the answer: here, all notes with the same word. That's your key.", "Carrying is the slow part. Make things smaller <b>before</b> you send them.", "Look for the one huge pile. If totals alone don't help, split the hot key into parts (salting) and add those up at the end."],
    life: ["In many elections, votes are counted at each polling place, and only the totals are sent on.", "Hadoop made this way of working popular, and Spark builds on the same steps.", "When a big database runs GROUP BY over many machines, rows with the same key are brought together in the same way."],
    map: [["A box of slips", "An input split"], ["A helper writing notes", "<code>mapper(text)</code>"], ["One note", "A pair <code>(word, count)</code>"], ["One total per flavour in each box", "The combiner"], ["Carrying notes by the rule on the wall", "<code>shuffle</code>, with <code>crc32(word) % R</code>"], ["A person adding up", "<code>reducer(part)</code>"], ["Doing one box again", "<code>run_task</code> after <code>WorkerDied</code>"]],
    limit: "The picture shows one box after another; in reality many mappers run at the same time, on splits of many megabytes, close to where the data is stored. If a machine is lost completely, its finished map output is lost too, so those map tasks also run again. A real system notices a dead worker only when it stops answering. And a real combiner may run several times or not at all, so a split can still send the same word more than once.",
    pre: R`from collections import Counter, defaultdict
from zlib import crc32
class WorkerDied(Exception): pass
runs = 0
def dying(task, bad):
    seen, dead = [], set()
    def go(data):
        global runs
        runs += 1
        if not any(x is data for x in seen): seen.append(data)
        i = next(k for k, x in enumerate(seen) if x is data)
        if i in bad and i not in dead:
            dead.add(i); raise WorkerDied()
        return task(data)
    return go`,
    py: ({ text, R: n, fail }) => [`splits = ["".join(list(t)) for t in ${JSON.stringify(boxes(text).map(b => b.join(" ")))}]`, `mapper, reducer = dying(mapper, ${JSON.stringify(fail.map(f => HELP.indexOf(f)).filter(i => i >= 0))}), dying(reducer, ${JSON.stringify(fail.map(f => ADD.indexOf(f)).filter(i => i >= 0))})`, `RESULT = [mapreduce(splits, ${n}), runs]`].join("\n"),
  });
})();
}
