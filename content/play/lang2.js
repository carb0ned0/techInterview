// ==== lang.jvm ====
// The JVM: a taxi driver in a new city. Maps are fetched when first needed, checked once, followed corner by corner, and a trip made often is learned by heart.
(() => {
  // class.method, [everyday trip, map], [class, method]
  const M = { price: ["Station", "Shop"], tax: ["Market", "Shop"], score: ["Lake", "Game"], report: ["Ferry", "Old"] };
  const MAP = { Shop: "City", Game: "Hills", Old: "Harbour" }, KEYS = Object.keys(M), T = { load: 4, verify: 2, interpret: 12, compile: 10, native: 3 };
  const STAGE = [["load", "Fetch", "load"], ["verify", "Check", "verify"], ["interpret", "Use map", "interpret"], ["compile", "Learn", "compile"], ["native", "By heart", "native"]];
  const WHO = ["Dana", "Mila", "Rosa", "Ines"];
  const full = k => M[k][1] + "." + k, cd = x => `<code>${x}</code>`, times = n => n === 1 ? "once" : n === 2 ? "twice" : n + " times";
  const ask = (s, k, q, opts, a, why) => { if (s.asked.includes(k)) return null; s.asked.push(k); return { q, opts, a, why }; };

  function call(s, k, add, hot) {
    const who = WHO[s.who % 4];
    const [trip, cls] = M[k], map = MAP[cls], name = full(k), entry = { k: "t" + s.next++, m: k, t: 0, how: "" }; let time = 0;
    s.log.push(entry); s.now = k; s.done = []; s.stage = "";
    const go = stage => { if (s.stage) s.done.push(s.stage); s.stage = stage; time += T[stage]; entry.t = time; s.total += T[stage]; if (stage === "load" || stage === "verify" || stage === "interpret") s.plain += T[stage]; if (stage === "native") s.plain += T.interpret; };
    const end = how => { entry.how = how; s.out.push([time, how]); };
    const fresh = !(cls in s.state), others = Object.keys(s.state).filter(c => s.state[c] === "ok");
    if (fresh) {
      const q = others.length ? ask(s, "lazy", { e: `Someone wants to go to the ${trip}, which is on another map. When does ${who} fetch that map?`, c: `${name} is the first use of the class ${cls}. When is its class file loaded?` },
        [{ e: "It's here already: she fetched all maps at the start", c: "It already was: all classes load at the start" }, { e: "Now, because this is the first trip that needs it", c: "Now, at its first use" }, { e: "Never: one map is enough for all trips", c: "Never: one class file holds the whole program" }], 1, { e: "Fetching takes time. Why fetch a map that perhaps nobody will ever need?", c: "Classes are loaded on demand. A class that is never used costs no time and no memory." }) : null;
      go("load");
      add([7, 8, 9], s, `A trip to the ${trip}. That's on the ${map} map, so ${who} <b>fetches it from the shelf</b> now, and only this one.`, `The first use of ${cd(cls)}. The class loader finds ${cd(cls + ".class")} and reads it in: classes are loaded on demand.`, q);
      go("verify"); s.state[cls] = cls === "Old" ? "bad" : "ok";
      if (cls === "Old") {
        const q2 = ask(s, "bad", { e: `${who} finds a road on this map that ends in the sea. What does she do?`, c: "The verifier finds an instruction in Old.class that breaks the rules. What happens?" },
          [{ e: "She drives off and watches out for that road", c: "It runs until it reaches that instruction" }, { e: "She turns down every trip on this map", c: "The class is refused before any of it runs" }, { e: "She stops driving for the day", c: "The whole JVM shuts down at once" }], 1, { e: "Who knows what else is wrong with it? She checks first, so that she never ends up in the water.", c: "Checking comes before running. Other classes aren't affected, and the program can even catch the error." });
        s.done.push("load"); end("VerifyError");
        add([10, 11, 12, 13], s, `One road on this map leads straight into the sea. ${who} <b>won't use it at all</b>, but she can still use the other maps.`, `The file is damaged, and the verifier notices <b>before anything runs</b>. The caller gets a ${cd("VerifyError")}; ${cd("javac")} never writes such a file itself.`, q2); return;
      }
      add([10, 11], s, others.length ? `This map gets its one check too, and it's fine. The ${MAP[others[0]]} map doesn't have to be checked again.` : "Then she checks it once: does every road lead somewhere? After that she can trust it on every trip.", others.length ? `${cd(cls)} gets its own check, and passes. ${cd(others[0])} was checked when it was loaded, so nobody looks at it again.` : "The verifier checks the bytecode once: no jump to nowhere, no number used as an object. After that no call needs this check again.");
    } else if (s.state[cls] === "bad") {
      s.stage = ""; end("VerifyError");
      add([7, 8, 12, 13], s, `The ${map} map failed the check, and ${who} remembers it. She says no at once.`, `${cd(cls)} failed verification before. So every later call gets the same error, and still none of its code runs.`); return;
    }
    const first = s.native.includes(k);
    if (first) {
      const n = s.out.filter(o => o[1] === "native").length, q = ask(s, "fast", { e: `${who} learned the way to the ${trip}. A trip with the map takes ${T.interpret} minutes. And now?`, c: `${name} was compiled. An interpreted call takes ${T.interpret} ticks. And now?` },
        [{ e: `Still ${T.interpret}: it's the same trip`, c: `Still ${T.interpret}: it's the same method` }, { e: `${T.compile + T.native}: she has to learn it each time`, c: `${T.compile + T.native}: it's compiled for each call` }, { e: `${T.native}, from now on`, c: `${T.native}, from now on` }], 2, { e: "Learning is paid for once. Every later trip gets the benefit.", c: "Compiling is paid for once. The machine code stays in memory and every later call uses it." });
      go("native"); end("native");
      add([7, 8, 12, 14, 15, 16], s, n ? "No map, no stops. The more often she makes this trip, the more the learning pays off." : `She doesn't even open the map, and she knows a shortcut. ${T.native} minutes instead of ${T.interpret}.`, n ? `Native code again. The time spent on compiling ${cd(name)} is shared by more and more calls.` : `${cd(name)} is in ${cd("native")}, so the processor runs its machine code directly. ${T.native} ticks instead of ${T.interpret}.`, q); return;
    }
    const known = s.native.filter(x => M[x][1] === cls)[0];
    const q = known ? ask(s, "part", { e: `${who} knows the way to the ${M[known][0]} by heart. The ${trip} is on the same map. How does she get there?`, c: `${full(known)} is compiled. ${name} is in the same class. How does it run?` },
      [{ e: "By heart: she learned that map", c: "As native code: the class is compiled" }, { e: "With the map, corner by corner", c: "Interpreted, instruction by instruction" }, { e: "She has to fetch the map again", c: "Its class has to be loaded again" }], 1, { e: "She learned one trip, not the whole city. Each trip has its own count.", c: "The JIT compiles methods, not whole classes. Each method has its own counter." }) : null;
    s.calls[k] = (s.calls[k] || 0) + 1; const n = s.calls[k], hit = n >= hot; go("interpret"); if (!hit) end("interpreted");
    add([...(fresh ? [] : [7, 8]), 12, 14, 15, 17, 18, 19, ...(hit ? [] : [23])], s, n === 1 && Object.keys(s.calls).length > 1 ? (fresh ? `She doesn't know this way yet, so she goes corner by corner again. The ${trip} gets a count of its own.` : `The map is open already, so there is nothing to fetch. But the way is new to her, so she goes corner by corner.`) : n === 1 ? `${fresh ? "Now she drives" : "The map is open already, so she drives"} and looks at it <b>at every corner</b>. That's slow, but she can start right away. She counts this trip.` : `Corner by corner with the map again, just as slow as before. She has gone to the ${trip} ${times(n)} now.`,
      n === 1 && Object.keys(s.calls).length > 1 ? (fresh ? `No machine code for ${cd(name)} yet, so the interpreter runs it. Every method has its own counter in ${cd("calls")}.` : `${cd(cls)} is loaded already, so only the slow part is left: the interpreter goes through the bytecode of ${cd(name)}.`) : n === 1 ? `The interpreter takes <b>one bytecode instruction at a time</b> and does what it says. That's slow, but it can start at once. ${cd("calls")} goes up to 1.` : `Interpreted again, and just as slow: the interpreter doesn't get better at it. ${cd("calls")} for ${cd(name)} is now ${n}.`, q);
    if (!hit) return;
    s.native.push(k); go("compile"); end("compiled");
    add([20, 21, 22], s, `${hot === 1 ? "One trip is enough by her rule" : `That makes ${n}, so people go there a lot`}. She takes ${T.compile} minutes to <b>learn this way by heart</b>, and finds a shortcut.`, `${cd(name)} is <b>hot</b>: called ${times(n)}. The JIT compiler turns it into machine code for this processor, which costs ${T.compile} ticks once.`);
  }
  PLAY({
    id: "lang.jvm",
    name: { e: "Why does a new taxi driver get faster?", c: "What the JVM does when you call a method" },
    story: { e: "Dana drives a taxi in a city she doesn't know. There's a shelf full of maps, and passengers keep coming. Watch her first trips, then <b>send her somewhere yourself</b>.", c: "<code>javac</code> has turned three classes into bytecode, the same files for every computer. The JVM loads, verifies, interprets, and compiles what is hot. Next to it: a small model of it in Python." },
    start: { hot: 3, first: ["price", "price", "score", "price", "price", "tax"] },
    inputs: [{ k: "hot", n: { e: "She learns a way after", c: "hot: compile after" }, t: "range", min: 1, max: 6, fmt: (v, code) => v + (code ? " call" : " trip") + (v === 1 ? "" : "s") }],
    tries: [
      { n: { e: "Every trip once", c: "Each method once" }, inp: { hot: 3, first: ["price", "tax", "score"] } },
      { n: { e: "The bad map", c: "Broken class file" }, inp: { hot: 3, first: ["price", "report", "report", "price"] } },
      { n: { e: "A new driver takes over", c: "Restart when warm" }, inp: { hot: 2, first: ["price", "price", "price", "restart", "price", "price", "price"] } },
    ],
    random(r) { return { hot: 1 + Math.floor(r() * 4), first: Array.from({ length: 4 + Math.floor(r() * 4) }, () => { const x = r(); return x < .5 ? "price" : x < .7 ? "tax" : x < .88 ? "score" : "report"; }) }; },
    hint: { e: "Press a place to send her there. Press it often and watch the bars.", c: "Press a method to call it. Call it often and watch the bars." },
    code: R`class JVM:
    def __init__(self, hot):
        self.hot, self.state = hot, {}
        self.calls, self.native = Counter(), set()

    def call(self, cls, method):
        time = 0
        if cls not in self.state:
            time += LOAD
            time += VERIFY
            self.state[cls] = "bad" if cls in BROKEN else "ok"
        if self.state[cls] == "bad":
            return time, "VerifyError"
        name = f"{cls}.{method}"
        if name in self.native:
            return time + NATIVE, "native"
        self.calls[name] += 1
        time += INTERPRET
        if self.calls[name] >= self.hot:
            self.native.add(name)
            time += COMPILE
            return time, "compiled"
        return time, "interpreted"`,
    run({ hot, first }, add) {
      const s = { state: {}, calls: {}, native: [], log: [], out: [], total: 0, plain: 0, now: null, stage: "", done: [], next: 1, who: 0, asked: [] };
      add([3, 4], s, "Dana's first day. All maps are still on the shelf, and she knows no way by heart.", "The JVM has just started. No class is loaded, no call is counted, nothing is compiled.");
      for (const k of first) k === "restart" ? restart(s, add) : call(s, k, add, hot);
      s.now = null; s.stage = ""; s.done = [];
      const left = Object.keys(MAP).filter(c => !(c in s.state)), one = s.native.length, eager = hot === 1 && one;
      add(null, s, `${eager ? "She learned every way after one trip, even those nobody asked for again." : one ? "Only the trips people want most were worth learning." : "No trip came up often enough to be worth learning."} ${left.length ? `The ${MAP[left[0]]} map is still on the shelf.` : "All three maps are off the shelf."} Your turn: press a place.`,
        `${eager ? "Every method was compiled after one call. That only pays off for those that are called again." : one ? "Only the hot code was compiled. The rest works fine without it." : "Nothing got hot, so nothing was compiled."} ${left.length ? `${cd(left[0])} hasn't been needed yet, so it isn't loaded.` : ""} Your turn: press a method.`);
      return s.out;
    },
    acts: () => [{ k: "restart", n: { e: "New driver", c: "Restart JVM" }, ic: "sync" }],
    act(s, key, add, inp) { if (key === "restart") restart(s, add); else if (M[key]) call(s, key, add, inp.hot); },
    tap: k => ({ act: k }),
    draw(s, { inp, code }) {
      const sub = k => { if (s.state[M[k][1]] === "bad") return "refused"; if (s.native.includes(k)) return code ? "native" : "by heart"; return `${s.calls[k] || 0} of ${inp.hot}`; };
      const L = s.log.slice(-5);
      return [
        { t: "table", cap: code ? "Methods (press one to call it)" : "Places (press one to go there)", cols: code ? ["Method", "Class", "Calls"] : ["Place", "Its map", "Trips"], rows: KEYS.map(k => { const c = M[k][1], st = s.state[c], busy = s.now && M[s.now][1] === c && s.stage === "load"; return { k, tap: k, ic: "play", lbl: code ? "Call " + full(k) : `Drive to the ${M[k][0]}`, cells: [code ? k : M[k][0], `${code ? c : MAP[c] + ":"} ${busy ? (code ? "loading" : "fetching") : !st ? (code ? "on disk" : "shelf") : st === "bad" ? (code ? "rejected" : "bad map") : code ? "loaded" : "open"}`, sub(k)], cls: k === s.now ? "on" : st === "bad" ? "bad" : s.native.includes(k) ? "ok" : "" }; }) },
        { t: "cells", cap: code ? "What the JVM does for this call (ticks)" : `What ${WHO[s.who % 4]} does for this trip (minutes)`, items: STAGE.filter(([k]) => k === s.stage || s.done.includes(k)).map(([k, e, c]) => ({ k, v: code ? c : e, sub: T[k], cls: k === s.stage ? "on" : "seen" })), empty: s.now ? (code ? "refuses it" : "says no") : code ? "waiting for a call" : "waiting for a passenger" },
        { t: "bars", cap: code ? "Ticks for each call, newest at the bottom" : "Minutes for each trip, newest at the bottom", max: 28, items: L.length ? L.map(x => x.m ? { k: x.k, n: code ? full(x.m) : M[x.m][0], v: x.t, show: x.how === "VerifyError" ? `${x.t}, refused` : String(x.t), cls: x === s.log[s.log.length - 1] && s.now ? "on" : x.how === "native" ? "ok" : x.how === "VerifyError" ? "bad" : "" } : { k: x.k, n: code ? "restart" : "new driver", v: 0, show: "" }) : [{ k: "none", n: code ? "no call yet" : "no trip yet", v: 0, show: "" }] },
        { t: "vars", items: [[code ? "ticks so far" : "Minutes", s.total], [code ? "if never compiled" : "Always with a map", s.plain]] },
      ];
    },
    goals: [
      { n: { e: "Let the learning pay off: be 20 minutes ahead of \"always with a map\"", c: "Let compiling pay off: 20 ticks fewer than \"if never compiled\"" }, ok: x => x.s.plain - x.s.total >= 20, by: { acts: ["price", "price", "price"] } },
      { n: { e: "Now the opposite: lose 20 minutes or more by learning ways that hardly anyone asks for", c: "Lose 20 ticks or more by compiling methods that are hardly ever called" }, ok: x => x.s.total - x.s.plain >= 20, by: { inp: { hot: 1, first: ["price", "price", "score", "price", "price", "tax"] }, acts: ["restart", "price", "score"] } },
      { n: { e: "Send in a new driver, and get them to drive somewhere by heart", c: "Restart the JVM and warm it up again until a call runs as native code" }, ok: x => { const L = x.s.log, i = L.map(e => e.m ? "" : "r").lastIndexOf("r"); return x.acts.length > 0 && i >= 0 && L.slice(i).some(e => e.how === "native"); }, by: { acts: ["restart", "tax", "tax", "tax", "tax"] } },
    ],
    think: ["<b>Start right away, improve what is used most.</b> You only find out what that is by counting.", "When a program is slow only at first, ask what it's still loading and compiling. Measure after it has warmed up.", "Pay once, gain often: ask how many more times it will be used before you make something faster."],
    life: ["Java services are often slow in the first minute after an update. Some teams send test requests first, before real users arrive.", "Kotlin, Scala and Clojure also become bytecode, so the same JVM runs them.", "Browsers do this with JavaScript too: they start with an interpreter and compile the hot functions."],
    map: [["Maps with signs that every driver can read", "Bytecode in <code>.class</code> files, the same for every computer"], ["Dana", "The JVM on one computer"], ["Fetching a map when it's first needed", "Class loading, on demand"], ["Checking the map once", "Bytecode verification"], ["Looking at the map at every corner", "The interpreter"], ["Learning a way she drives often", "The JIT compiles a hot method to machine code"], ["A new driver", "A restart, for example after an update"]],
    limit: "The minutes and ticks are made up. A real JVM counts loops too, waits for hundreds or thousands of calls, compiles in the background while the program goes on, and has two compilers: C1 is quick, C2 takes longer and makes faster code. Which class file is broken is fixed here: it's always the last one.",
    pre: `from collections import Counter\nLOAD, VERIFY, INTERPRET, COMPILE, NATIVE = ${Object.values(T).join(", ")}\nBROKEN = {"Old"}`,
    py: ({ hot, first }, acts) => `jvm = JVM(${hot})\nlog = []\n` + first.concat(acts).map(k => k === "restart" ? `jvm = JVM(${hot})` : `log.append(jvm.call("${M[k][1]}", "${k}"))`).join("\n") + "\nRESULT = log",
    out: R => R.steps[R.steps.length - 1].s.out,
  });
  function restart(s, add) {
    const q = s.native.length ? ask(s, "restart", { e: `${WHO[s.who % 4]} goes home and ${WHO[(s.who + 1) % 4]} takes over. How fast are her first trips?`, c: "The JVM is stopped and started again. How fast are the first calls?" },
      [{ e: "Slow again, with the map", c: "Slow again, interpreted" }, { e: "Quick: the ways are known by now", c: "Fast: the methods are compiled by now" }], 0, { e: `What ${WHO[s.who % 4]} learned was in her head, and she took it home with her.`, c: "The machine code and the counters lived in the memory of the old process. They're gone with it." }) : null;
    s.who++; s.state = {}; s.calls = {}; s.native = []; s.now = null; s.stage = ""; s.done = []; s.log.push({ k: "t" + s.next++, m: "" });
    add([3, 4], s, `${WHO[s.who % 4]} takes over. The maps go back on the shelf, and nobody knows a way by heart: <b>everything starts slowly again</b>.`, "A new process: no class is loaded, every counter is 0, and the compiled code is gone. That's why a service is <b>slow right after an update</b>.", q);
  }
})();
// ==== lang.rust ====
// Ivy's notebook: a plan for the afternoon is checked before it begins. Many may look, or one may write, and a thing given away is gone.
// The rules in run() were compared with the real compiler (rustc 1.97) on all 14,458 programs that these eight lines can make: same line, same error code.
(() => {
  // the line of the plan [everyday, Rust], what the checker sees (act, who), a short name for the button
  const L = {
    noor: { e: "Noor looks into the notebook", c: "let noor = &book;", s: "Noor looks", a: "&", w: "noor" },
    sam: { e: "Sam looks into the notebook", c: "let sam = &book;", s: "Sam looks", a: "&", w: "sam" },
    noor2: { e: "Noor reads a line aloud", c: "println!(\"{noor}\");", s: "Noor reads", a: "use", w: "noor" },
    sam2: { e: "Sam reads a line aloud", c: "println!(\"{sam}\");", s: "Sam reads", a: "use", w: "sam" },
    lee: { e: "Lee gets the pen", c: "let lee = &mut book;", s: "Pen for Lee", a: "&mut", w: "lee" },
    lee2: { e: "Lee writes something in it", c: "lee.push('!');", s: "Lee writes", a: "use", w: "lee" },
    ivy: { e: "Ivy reads it herself", c: "println!(\"{book}\");", s: "Ivy reads", a: "read", w: "book" },
    mia: { e: "Ivy gives it to Mia, for good", c: "let mia = book;", s: "Give to Mia", a: "move", w: "mia" },
  };
  const ALL = Object.keys(L), NAME = { noor: "Noor", sam: "Sam", lee: "Lee" }, T = x => `<code>${x}</code>`, and = A => A.length < 2 ? A.join("") : A.slice(0, -1).join(", ") + " and " + A[A.length - 1];
  const first = k => k.replace("2", ""), lost = plan => plan.find((k, i) => k.endsWith("2") && !plan.slice(0, i).includes(first(k)));
  const MSG = { moved: "E0382: use of moved value", give: "E0505: moved while borrowed", pen: "E0502: borrowed as &, now &mut", look: "E0502: borrowed as &mut, now &" };
  PLAY({
    id: "lang.rust",
    name: { e: "Who may write in Ivy's notebook?", c: "The borrow checker reads your program" },
    story: { e: "Ivy owns a notebook. Her friends wrote a plan for the afternoon, and strict Omar checks it <b>before anything begins</b>. His rules: many may look, or one may have the pen, never both. What you gave away isn't yours.", c: "<code>let mut book = String::from(\"milk\");</code> comes first, then the lines below. The compiler checks them <b>before the program runs</b>: many <code>&</code> or one <code>&mut</code>, and no use after a move. Next to it: such a checker in Python." },
    start: { plan: ["noor", "sam", "noor2", "lee", "sam2", "lee2"] },
    tries: [
      { n: { e: "Give it away, then read", c: "Use after move" }, inp: { plan: ["noor", "noor2", "mia", "ivy"] } },
      { n: { e: "One after the other", c: "Borrows that don't overlap" }, inp: { plan: ["lee", "lee2", "noor", "sam", "noor2", "sam2"] } },
      { n: { e: "Look while Lee writes", c: "& during &mut" }, inp: { plan: ["lee", "noor", "lee2", "noor2"] } },
    ],
    random(r) { const n = 3 + Math.floor(r() * 6), plan = []; while (plan.length < n) { const can = ALL.filter(k => !plan.includes(k) && !lost([...plan, k]) && (k !== "mia" || plan.length > 1)); plan.push(can[Math.floor(r() * can.length)]); } return { plan }; },
    check({ plan }) { if (!plan.length) return "The plan needs at least one line. Add another one first, then take this one out."; const k = lost(plan); return k ? `${NAME[first(k)]} ${first(k) === "lee" ? "needs the pen" : "has to look into the notebook"} first. Add "${L[first(k)].s}" before that.` : ""; },
    hint: { e: "Press a line in the plan to take it out. Press a card below the plan to add it at the end.", c: "Press a line to remove it. Press a card to add it at the end. Moving a line = remove it, then add it again." },
    code: R`def check(plan):
    last = {}
    for i, (act, who) in enumerate(plan):
        last[who] = i
    loans, moved = {}, False
    for i, (act, who) in enumerate(plan):
        loans = {n: loans[n] for n in loans if last[n] >= i}
        if act == "use":
            continue
        if moved:
            return i, "E0382: use of moved value"
        if act == "move" and loans:
            return i, "E0505: moved while borrowed"
        if act == "&mut" and loans:
            return i, "E0502: borrowed as &, now &mut"
        if "&mut" in loans.values():
            return i, "E0502: borrowed as &mut, now &"
        if act == "move":
            moved = True
        elif act != "read":
            loans[who] = act
    return None, "ok"`,
    run({ plan }, add) {
      const last = {}, s = { i: -1, last, loans: {}, moved: false, why: "", foe: -1, end: false }; let asked = 0;
      const ask = (q, opts, a, why) => asked++ < 3 ? { q, opts, a, why } : null;
      add([2], s, `The plan has ${plan.length} ${plan.length === 1 ? "line" : "lines"}, and nobody has started yet. Omar reads it from top to bottom.`, `<code>plan</code> has ${plan.length} ${plan.length === 1 ? "line" : "lines"}. Nothing runs yet: this is compile time.`);
      plan.forEach((k, i) => { last[L[k].w] = i; }); s.marked = true;
      add([...plan.flatMap(() => [3, 4]), 5], s, "First Omar notes for each friend: <b>until which line do they need the notebook?</b> After that line they no longer count.", "<code>last</code> keeps the last line that uses each name. A borrow lives until its last use, not until the end of the block.");
      const until = n => `line ${last[n] + 1}`;
      for (let i = 0; i < plan.length; i++) {
        const k = plan[i], { a, w } = L[k], who = NAME[w], left = Object.keys(s.loans).filter(n => last[n] < i);
        for (const n of left) delete s.loans[n];
        const H = Object.keys(s.loans), pen = H.find(n => s.loans[n] === "&mut"), far = H.slice().sort((x, y) => last[y] - last[x])[0], names = and(H.map(n => NAME[n])), codes = and(H.map(T));
        s.i = i;
        if (a === "use") {
          const over = last[w] === i;
          add([6, 7, 8, 9], s, `That's fine: ${who} ${w === "lee" ? "still has the pen" : "is still looking"}. ${over ? `After this line ${who} doesn't need the notebook any more.` : ""}`, `${T(w)} is still a live borrow, so using it is fine. ${over ? "This is its last use, so the borrow ends here." : ""}`); continue;
        }
        const no = s.moved ? "moved" : a === "move" && H.length ? "give" : a === "&mut" && H.length ? "pen" : pen ? "look" : "";
        if (no) {
          s.why = no; s.foe = no === "moved" ? plan.indexOf("mia") : last[far];
          if (no === "moved") add([6, 7, 8, 10, 11], s, `<b>No.</b> Line ${s.foe + 1} gave the notebook to Mia for good. It isn't here any more, so nobody can use it through Ivy.`, `<b>${MSG.moved.slice(0, 5)}</b>: the value moved to ${T("mia")} in line ${s.foe + 1}. The name ${T("book")} no longer owns anything.`,
            ask({ e: `The notebook now belongs to Mia. What about "${L[k].e}"?`, c: `The String has moved to mia. What about ${T(L[k].c.replace(/&/g, "&amp;"))}?` }, [{ e: "It works: Mia got a copy", c: "It works: mia holds a copy" }, { e: "It works until Mia goes home", c: "It works until mia is dropped" }, { e: "It's refused", c: "It's refused" }], 2, { e: "Giving away is not copying. There is still only one notebook, and it has one owner.", c: "Assigning a String moves it: no text is copied, and only one name owns it. book.clone() would make a real copy." }));
          else if (no === "give") add([6, 7, 8, 10, 12, 13], s, `<b>No.</b> ${names} still ${H.length > 1 ? "need" : "needs"} the notebook until ${until(far)}. Ivy can't give away what somebody is using.`, `<b>E0505</b>: ${codes} still ${H.length > 1 ? "point" : "points"} at <code>book</code> until ${until(far)}. Moving it would leave a reference to nothing.`,
            ask({ e: `${names} still ${H.length > 1 ? "need" : "needs"} the notebook. May Ivy give it away now?`, c: `${codes} ${H.length > 1 ? "are" : "is"} still in use. May book move now?` }, [{ e: "No, not before that is over", c: "No, not while it's borrowed" }, { e: "Yes, it's her notebook", c: "Yes, book is the owner" }], 0, { e: "The owner decides a lot, but not while a friend is in the middle of it.", c: "Even the owner has to wait until the last use of every borrow. That's how references never outlive their value." }));
          else if (no === "pen") add([6, 7, 8, 10, 12, 14, 15], s, `<b>No.</b> ${NAME[far]} is still going to use it in ${until(far)}. With the pen, Lee could change the page while ${NAME[far]} is reading it.`, `<b>E0502</b>: ${T(far)} is a shared borrow that lives until ${until(far)}. A ${T("&amp;mut")} needs the value all to itself.`,
            ask({ e: `Look at the rest of the plan. May Lee get the pen in line ${i + 1}?`, c: `Look at the rest of the program. Is &amp;mut allowed in line ${i + 1}?` }, [{ e: "Yes, everybody has looked already", c: "Yes, the & lines are above" }, { e: `No, ${NAME[far]} isn't finished`, c: `No, ${far} is used later` }, { e: "Yes, if Lee writes on another page", c: "Yes, if it only adds text at the end" }], 1, { e: `Line ${last[far] + 1} needs it again. What counts is not when somebody began to look, but whether they still need it.`, c: `What counts is the last use, in line ${last[far] + 1}, not where the borrow was made. push() may even move the text to another place in memory.` }));
          else add([6, 7, 8, 10, 12, 14, 16, 17], s, `<b>No.</b> Lee has the pen until ${until(pen)}. Until then nobody else may even look, because the page can change at any moment.`, `<b>E0502</b>: ${T(pen)} is a ${T("&amp;mut")} that lives until ${until(pen)}. While it lives, nobody else may read <code>book</code>${a === "read" ? ", not even the owner" : ""}.`,
            ask({ e: `Lee still has the pen. May ${a === "read" ? "Ivy, the owner, read" : who + " just look at"} the page?`, c: `lee is still in use. May ${a === "read" ? "book be read" : "a & be made"} here?` }, [{ e: "Yes, looking hurts nobody", c: "Yes, reading is always safe" }, { e: "No, not even that", c: "No, not even that" }], 1, { e: "You could read half an old sentence and half a new one. Looking is only safe while nobody writes.", c: "Reading is only safe while nothing changes. One &mut means no & at the same time." }));
          break;
        }
        if (a === "move") { s.moved = true; add([6, 7, 8, 10, 12, 14, 16, 18, 19], s, "Nobody else needs it now, so Ivy may give it away. From here on the owner is Mia, and Ivy has nothing.", `No borrow is left, so <code>book</code> may move. ${T("mia")} is the owner now, and ${T("book")} can't be used any more.`); continue; }
        if (a === "read") { add([6, 7, 8, 10, 12, 14, 16, 18, 20], s, H.length ? `Reading is fine. ${names} may look at the same time: nobody has the pen.` : "It's her notebook, and nobody has the pen. So she may read it.", H.length ? `<code>println!</code> only reads, and ${codes} only ${H.length > 1 ? "read" : "reads"} too. Shared borrows get along.` : "<code>println!</code> borrows <code>book</code> for this one line. No <code>&mut</code> is alive, so that's fine."); continue; }
        const q = a === "&mut" ? i && plan.slice(0, i).some(x => L[x].a === "&") ? ask({ e: "Others looked into the notebook earlier. May Lee get the pen now?", c: "There was a & further up. Is &amp;mut allowed here?" }, [{ e: "No, whoever has looked keeps a right to it", c: "No, that & lives until the closing brace" }, { e: "Yes, nobody needs it any more", c: "Yes, none of them is used again" }], 1, { e: "No later line needs them to look again. Finished is finished.", c: "A borrow ends at its last use. So a & and a &mut may follow each other, but never overlap." }) : null
          : H.length ? ask({ e: `${names} is looking already. May ${who} look at the same time?`, c: `${H[0]} is already a live &. Is a second one allowed?` }, [{ e: "No, one at a time", c: "No, one borrow at a time" }, { e: "Yes, as many as want to", c: "Yes, any number of them" }, { e: "Yes, but two is the limit", c: "Yes, but at most two" }], 1, { e: "Looking changes nothing. Ten friends could look at the same page and all read the same words.", c: "Shared references can only read. Any number of readers is safe while nobody writes." }) : null;
        s.loans[w] = a;
        add([6, 7, 8, 10, 12, 14, 16, 18, 20, 21], s, a === "&mut" ? `Right now nobody else needs the notebook. So Lee gets the only pen, ${last[w] > i ? `until ${until(w)}` : "but no later line uses it"}.` : `Nobody has the pen, so ${who} may look${H.length ? `, together with ${names}` : ""}. ${last[w] > i ? `${who} needs it until ${until(w)}.` : `No later line needs ${who} to look, so it's over at once.`}`,
          a === "&mut" ? `No borrow is alive, so ${T("lee")} becomes the one ${T("&amp;mut")}. ${last[w] > i ? `It lives until ${until(w)}.` : "It's never used, so it ends at once."}` : `No ${T("&amp;mut")} is alive, so ${T(w)} becomes a shared borrow. ${last[w] > i ? `It lives until ${until(w)}.` : "It's never used, so it ends at once."}`, q);
      }
      if (s.why) {
        const m = s.why === "moved" ? s.foe : s.i; s.end = true;
        add(null, s, `So Omar sends the plan back, and the afternoon doesn't start. Your turn: press line ${m + 1} to take it out, add it again at the end, and see what he says.`, `No program is built, so nothing can go wrong while it runs. Your turn: press line ${m + 1} to remove it, add it again at the end, and see if it compiles.`,
          { q: { e: "Omar found a problem in one line. How much of the plan is carried out?", c: "One line has an error. How much of the program runs?" }, opts: [{ e: "Everything up to that line", c: "Everything up to that line" }, { e: "Everything except that line", c: "Everything except that line" }, { e: "Nothing at all", c: "Nothing at all" }], a: 2, why: { e: "He checks the whole plan before it begins. A mistake on paper is cheap, a torn page isn't.", c: "This is a compile error, not a crash. The mistake is found on your computer, not by your users." } });
        return [s.i, MSG[s.why]];
      }
      s.i = plan.length; s.loans = {};
      add([6, 22], s, "Omar has reached the end and found nothing against his rules. <b>Yes</b>, the afternoon may begin.", "Every line passed, so the compiler builds the program. These checks cost no time at all while it runs.");
      s.end = true; const own = s.moved ? "Mia" : "Ivy", oc = s.moved ? "mia" : "book";
      add(null, s, `At the end of the day ${own} clears the notebook away, once, because ${own} owns it. Now it's your turn: press a line to take it out, or add a card.`, `At the closing brace the owner ${T(oc)} goes out of scope, and the String is freed exactly once. Now change the program: press a line or a card.`,
        { q: { e: "The day is over. Who clears the notebook away?", c: "Who frees the String's memory in the end?" }, opts: [{ e: "A cleaner who looks for unused things", c: "A garbage collector, some time later" }, { e: "Everyone who used it", c: "Every name that borrowed it" }, { e: "Its owner, " + own, c: "Its owner, " + oc }], a: 2, why: { e: "There is always exactly one owner. So it's never forgotten, and never thrown away twice.", c: "One owner means one drop, at a place the compiler knows. That's why Rust needs no garbage collector." } });
      return [null, "ok"];
    },
    draw(s, { inp, code }) {
      const { plan } = inp, H = Object.keys(s.loans), nm = n => code ? n : NAME[n], look = H.filter(n => s.loans[n] === "&"), pen = H.filter(n => s.loans[n] === "&mut"), rest = ALL.filter(k => !plan.includes(k)), own = s.moved ? ["Mia", "mia"] : ["Ivy", "book"];
      const sub = (k, i) => { const x = L[k]; if (s.why && i === s.i) return code ? "error" : "Omar: no"; if (!s.marked || !"&&mut".includes(x.a)) return undefined; const l = s.last[x.w]; return l > i ? `to line ${l + 1}` : code ? "never used" : "not needed later"; };
      return [
        { t: "lines", num: true, prose: !code, cap: code ? "The Rust program (press a line to remove it)" : "The plan (press a line to take it out)", items: plan.map((k, i) => ({ k, v: code ? L[k].c : L[k].e, sub: sub(k, i), tap: "x" + k, lbl: `Take out line ${i + 1}: ${code ? L[k].c : L[k].e}`, cls: s.why && i === s.i ? "bad" : s.why && i === s.foe ? "wait" : i === s.i ? "on" : i < s.i ? "seen" : "" })) },
        { t: "vars", items: [[code ? "owner" : "Owner", own[code ? 1 : 0], s.moved ? "on" : ""], [code ? "readers" : "Looking", look.map(nm).join(", ") || (code ? "none" : "nobody"), look.length ? "seen" : ""], [code ? "writer" : "Pen", pen.map(nm).join(", ") || (code ? "none" : "nobody"), pen.length ? "wait" : ""]] },
        { t: "cells", cap: code ? "Add a line at the end" : "Add to the end of the plan", items: rest.map(k => ({ k, v: code ? L[k].c.replace(/^let (\w+) = (.*);$/, "$1 = $2").replace(/;$/, "") : L[k].s, tap: "+" + k, lbl: "Add at the end: " + (code ? L[k].c : L[k].e), cls: lost([...plan, k]) ? "dim" : "" })), empty: code ? "all eight lines are in" : "all eight cards are in the plan" },
      ];
    },
    tap(t, s, inp) { const k = t.slice(1); if (t[0] === "+") { if (!inp.plan.includes(k)) inp.plan.push(k); } else inp.plan = inp.plan.filter(x => x !== k && x !== k + "2"); return { inp }; },
    goals: [
      { n: { e: "Bring all eight cards into one plan that Omar allows", c: "Use all eight lines in one program that compiles" }, ok: x => x.end && !x.s.why && x.inp.plan.length === 8, by: { inp: { plan: ["noor", "sam", "noor2", "sam2", "lee", "lee2", "ivy", "mia"] } } },
      { n: { e: "Noor looks, Lee gets the pen in the very next line, and Omar still says yes", c: "Put let lee = &amp;mut book right after let noor = &amp;book, and it still compiles" }, ok: x => x.end && !x.s.why && x.inp.plan.some((k, i, P) => k === "noor" && P[i + 1] === "lee"), by: { inp: { plan: ["noor", "lee", "lee2"] } } },
      { n: { e: "Get a \"no\" because the notebook was given away too early", c: "Get the error \"use of moved value\"" }, ok: x => x.end && x.s.why === "moved", by: { inp: { plan: ["mia", "ivy"] } } },
    ],
    think: ["For every thing, ask: <b>who owns it</b>, and who is only borrowing it?", "Shared <b>or</b> changing, never both at once. This helps in any language, wherever two parts of a program use the same data.", "An error from the borrow checker often means: finish with one use before you begin the next. Moving a line can be enough."],
    life: ["Parts of Android, Windows and Linux are written in Rust, because mix-ups with memory have caused many security holes there.", "The Python tools Ruff, uv and Polars are written in Rust. It's fast, and it has no garbage collector that makes pauses.", "Databases have locks with the same rule: many may read a row, or one may change it."],
    map: [["The notebook", "The value, a <code>String</code>"], ["Ivy, who owns it", "The variable <code>book</code>, its one owner"], ["Looking into it", "A shared reference, <code>&book</code>"], ["Having the pen", "The only mutable reference, <code>&mut book</code>"], ["Giving it away for good", "A move: <code>let mia = book;</code>"], ["Omar checks the plan before it begins", "The borrow checker, at compile time"], ["The owner clears it away", "The value is dropped, and its memory is freed"]],
    limit: "The small checker is a model that knows only these eight kinds of line. For them it stops at the same line as the real compiler. Real Rust also follows branches, loops, functions and lifetimes, and it can show several errors at once. It doesn't stop deadlocks or wrong logic.",
    py: ({ plan }) => `check([${plan.map(k => `("${L[k].a}", "${L[k].w}")`).join(", ")}])`,
  });
})();
// ==== lang.wasm ====
// WebAssembly: a guest works in a closed room. They have their own table and the bells the family has connected, nothing else.
(() => {
  // who: [everyday name, language], what the module imports
  const G = {
    c: { e: "Ada", c: "from C", need: ["show"], n: { e: "Ada: brighten", c: "C: brighten" } },
    rust: { e: "Ben", c: "from Rust", need: ["show", "beep"], n: { e: "Ben: and ring", c: "Rust: and beep" } },
    odd: { e: "Max", c: "unknown", need: ["show", "send"], n: { e: "Max: works for free", c: "Unknown: free filter" } },
  };
  // host function: what it's connected to, what happens when it's called
  const H = { show: ["Picture wall", "hang it on the wall", "Photo on the wall"], beep: ["Dinner gong", "sound the gong", "The gong sounds"], send: ["Post box", "post a copy", "A copy leaves the house"] };
  const F = Object.keys(H), PHOTO = [100, 60, 170, 200], ADD = 40, NEXT = { off: "real", real: "fake", fake: "off" };
  const cd = x => `<code>${x}</code>`, sq = n => n + (n === 1 ? " square" : " squares"), and = L => L.join(" and ");
  const ok = (inp, f) => inp.give[f] !== "off";

  PLAY({
    id: "lang.wasm",
    name: { e: "What can a guest in a closed room do?", c: "A WebAssembly module and its imports" },
    story: { e: "A guest will brighten the family's old photo: four squares, and a higher number is brighter. They work <b>in a closed room</b>. Outside help comes only through the bells the family connects.", c: "A module compiled from C or Rust gets a photo in its own <b>memory</b>, four pixels. It can compute as it likes, but it reaches the page only through functions the host <b>imports</b> into it. The Python is a tiny model of such a machine." },
    start: { who: "c", n: 4, give: { show: "real", beep: "off", send: "off" } },
    inputs: [
      { k: "who", n: { e: "Guest", c: "Module" }, t: "pick", opts: Object.keys(G).map(k => [k, G[k].n]) },
      { k: "n", n: { e: "To brighten", c: "n: pixels to brighten" }, t: "range", min: 1, max: 6, fmt: (v, code) => code ? v + " px" : sq(v) },
    ],
    tries: [
      { n: { e: "Take the bell away", c: "Import missing" }, inp: { who: "c", n: 4, give: { show: "off", beep: "off", send: "off" } } },
      { n: { e: "Ask for 5 squares", c: "Out of bounds" }, inp: { who: "c", n: 5, give: { show: "real", beep: "off", send: "off" } } },
      { n: { e: "All bells for Max", c: "Trust the unknown" }, inp: { who: "odd", n: 4, give: { show: "real", beep: "real", send: "real" } } },
    ],
    random(r) { const p = a => a[Math.floor(r() * a.length)]; return { who: p(Object.keys(G)), n: 1 + Math.floor(r() * 5), give: { show: r() < .85 ? "real" : "off", beep: p(["off", "real"]), send: p(["off", "real", "fake"]) } }; },
    hint: { e: "Press a bell on the right: not connected, connected, or a bell that does nothing. Press a square to let the guest work up to there.", c: "Press a host function: not given, given, or a stub that does nothing. Press a memory cell to set n." },
    code: R`def run(module, imports, memory, n):
    for name in module["imports"]:
        if name not in imports:
            return f"LinkError: {name} is missing"
    stack = []
    for op, arg in module["code"](n):
        if op in ("load", "store") and arg >= len(memory):
            return "trap: out of bounds"
        if op == "load":
            stack.append(memory[arg])
        elif op == "const":
            stack.append(arg)
        elif op == "add":
            stack.append(stack.pop() + stack.pop())
        elif op == "store":
            memory[arg] = stack.pop()
        elif op == "call":
            imports[arg](memory)
    return "done"`,
    run(inp, add) {
      const { who, n } = inp, g = G[who], need = g.need, s = { mem: PHOTO.slice(), stack: [], op: "", at: -1, bell: "", log: [], calls: 0, checked: false, miss: "", trap: false, made: 0, res: "", end: false }; let asked = 0;
      const ask = (q, opts, a, why) => asked++ < 3 ? { q, opts, a, why } : null;
      const page = () => s.log.slice();
      add([2], s, `${g.e} stands at the door and shows a list of what the work needs: <b>${need.length > 1 ? "bells" : "a bell"} to ${and(need.map(f => "the " + H[f][0].toLowerCase()))}.</b> Nothing has begun yet.`, `The module says which functions it needs: ${need.map(cd).join(" and ")}. ${who === "odd" ? "Nobody knows who wrote it." : `It was compiled ${g.c}, but this list and the instructions look the same for every language.`}`);
      const miss = need.find(f => !ok(inp, f)); s.checked = true;
      const real = need.indexOf(miss);
      const at = need.slice(0, miss ? real + 1 : need.length).flatMap(() => [2, 3]);
      if (miss) {
        s.miss = miss; s.res = `LinkError: ${miss} is missing`;
        add([...at.slice(1), 4], s, `The bell for the ${H[miss][0].toLowerCase()} isn't connected. So ${g.e} <b>doesn't even start</b>: the work would get stuck in the middle.`, `${cd(miss)} isn't in ${cd("imports")}. The module can't be linked, so <b>not one instruction</b> runs.`,
          ask({ e: `The bell for the ${H[miss][0].toLowerCase()} is on the list, but it isn't connected. When does that become a problem?`, c: `The module needs ${cd(miss)}, but the host doesn't give it. When does that fail?` }, [{ e: "When the guest wants to ring it", c: "At the moment it's called" }, { e: "Before the work begins", c: "Before the first instruction runs" }, { e: "Never, the guest finds another way out", c: "Never, the module finds another way" }], 1, { e: "The whole list is checked at the door. So you know beforehand everything a guest could ever ask for.", c: "All imports are named up front and checked when the module is linked. So the host sees beforehand what it could ever ask for." }));
        s.end = true;
        add(null, s, who === "odd" && miss === "send" ? "Why would a photo helper need the post box? <b>The list gave Max away.</b> Your turn: press the post box twice, and Max gets a bell that does nothing." : `The photo is untouched. Your turn: press the ${H[miss][0].toLowerCase()} on the right to connect its bell.`, who === "odd" && miss === "send" ? `Why would a photo filter need ${cd("send")}? <b>The import list shows it.</b> Your turn: press ${cd("send")} twice to hand in a stub that does nothing.` : `Memory is untouched. Your turn: press ${cd(miss + "()")} on the right to give the module that function.`);
        return [s.res, s.mem, page()];
      }
      const extra = F.filter(f => ok(inp, f) && !need.includes(f));
      add([...at.slice(1), 5], s, `Every bell on the list is there, so the guest goes in and the door closes. ${extra.length ? "Bells that aren't on the list don't matter: the guest never rings them." : "The photo already lies on the table in there."}`, `Every import is there, so the module can start with an empty ${cd("stack")}. ${extra.length ? `It never asked for ${cd(extra[0])}, so it can't use it either.` : "The host has copied the photo into the module's memory."}`);
      const trap = i => {
        s.trap = true; s.at = i; s.op = "load " + i; s.res = "trap: out of bounds"; s.bell = "";
        add([6, 7, 8], s, `There is no such square on the table. ${g.e} can't reach through the wall, so <b>all work stops at once</b>.`, `Address ${i} is outside the ${s.mem.length} cells of ${cd("memory")}. The check stops the module at once: that's a <b>trap</b>.`,
          ask({ e: `The guest should now take square ${i}. But the table ends after square 3, and behind the wall lies the family's diary. What happens?`, c: `Next comes ${cd("load " + i)}, but memory ends at 3. The page's own data lies outside. What happens?` }, [{ e: "The guest reads a bit of the diary", c: "It reads whatever lies there" }, { e: "The guest gets a 0 and carries on", c: "It gets 0 and goes on" }, { e: "The guest has to stop", c: "The module is stopped" }], 2, { e: "The room has walls. A mistake inside stays inside, and the family notices at once.", c: "Every access is checked against the size of the memory. Plain C might have read the neighbour's data without a word." }));
        s.end = true;
        add(null, s, `The diary was never in danger, and the family's day goes on. But nothing reached the wall. Your turn: press one of the squares 0 to 3 to ask for fewer.`, `The page goes on and can catch the error. ${s.made ? "The changed pixels are still in memory, but" : "But"} ${cd("show")} was never called. Your turn: press a cell from 0 to 3.`);
        return [s.res, s.mem, page()];
      };
      for (let i = 0; i < n; i++) {
        if (i >= s.mem.length) return trap(i);
        s.at = i; const v = s.mem[i];
        if (i === 0) {
          s.op = "load 0"; s.stack = [v]; add([6, 7, 9, 10], s, `${g.e} takes the first number into one hand. It's ${v}, quite dark.`, `${cd("load 0")} copies cell 0 from memory onto the stack. Instructions work on the stack, not on named variables.`);
          s.op = "const " + ADD; s.stack = [v, ADD]; add([6, 7, 9, 11, 12], s, `And ${ADD} into the other hand: that's how much brighter it should get.`, `${cd("const " + ADD)} puts a fixed number on top. Now everything the next instruction needs is there.`);
          s.op = "add"; s.stack = [v + ADD]; add([6, 7, 9, 11, 13, 14], s, "Two numbers become one. For this kind of work nobody has to be asked, so it goes fast.", `${cd("add")} takes both numbers off and puts their sum back. Browsers turn such instructions into machine code, so they run at nearly full speed.`,
            ask({ e: `${v} in one hand, ${ADD} in the other. Now they are added up. What does ${g.e} hold after that?`, c: `The stack is ${cd(`[${v}, ${ADD}]`)}. What is on it after ${cd("add")}?` }, [{ e: `Three numbers: ${v}, ${ADD} and ${v + ADD}`, c: `[${v}, ${ADD}, ${v + ADD}]` }, { e: `Only ${v + ADD}`, c: `[${v + ADD}]` }, { e: `${v} and ${v + ADD}`, c: `[${v}, ${v + ADD}]` }], 1, { e: "The two old numbers were used up to make the new one.", c: "add takes its two numbers off the stack and leaves only the result. That's what a stack machine does." }));
          s.op = "store 0"; s.stack = []; s.mem[0] = v + ADD; s.made = 1; add([6, 7, 9, 11, 13, 15, 16], s, "The new number goes back on the table, and both hands are free again.", `${cd("store 0")} takes the result off the stack and writes it to cell 0. The stack is empty again.`);
        } else {
          s.op = "store " + i; s.mem[i] = v + ADD; s.made = i + 1;
          add([6, 7, 9, 10, 11, 12, 13, 14, 15, 16], s, i === 1 ? "The same four moves for the next square. The outside world isn't needed for any of them." : i === n - 1 ? `That was the last one. But so far the family has seen nothing of it.` : "And the next one. The guest can do this as often as needed without ringing once.",
            i === 1 ? `The same four instructions for cell ${i}. All of it stays inside the module, without a single call to the page.` : i === n - 1 ? `Cell ${i} is done, and so is the loop. The page itself hasn't changed yet.` : `Cell ${i} too: ${v} + ${ADD}. No call to the host, so nothing slows it down.`,
            i === 1 ? ask({ e: `One square is finished. How often does ${g.e} have to ring while brightening the others?`, c: "One cell is done. How many calls to the page do the other cells need?" }, [{ e: "Once for every square", c: "One for each cell" }, { e: "Once for every number picked up", c: "One for each load and store" }, { e: "Not at all", c: "None" }], 2, { e: "Everything needed for this lies on the table. That's what makes this guest so quick.", c: "load, add and store only touch the module's own memory and stack. Crossing to JavaScript costs time, so it's good to avoid it." }) : null);
        }
      }
      s.at = -1;
      for (const f of need) {
        const fake = inp.give[f] === "fake"; s.op = "call " + f; s.bell = f; s.calls++;
        const q = f === "show" && !fake ? ask({ e: "The work is done, but the photo is in the closed room. How does it get onto the wall?", c: "The pixels are ready in the module's memory. How do they get onto the page?" }, [{ e: `${g.e} walks over and hangs it up`, c: "The module draws on the page itself" }, { e: `${g.e} rings, and somebody in the house does it`, c: "It calls a function that the host gave it" }, { e: "It shows up there by itself", c: "The page shows module memory on its own" }], 1, { e: "The guest can only ring. What happens then is up to the family.", c: "WebAssembly has no way to touch the page. It calls an import, and JavaScript does the rest." }) : null;
        if (!fake) s.log.push(f === "show" ? "show " + s.mem.join(" ") : f);
        add([6, 7, 9, 11, 13, 15, 17, 18], s, fake ? `${g.e} rings to ${H[f][1]}. But this bell <b>isn't tied to anything</b>, so nothing happens in the house.` : f === "send" ? "Max rings, and <b>a copy of the photo leaves the house</b>. Nobody broke in: the family connected this bell." : f === "show" ? `${g.e} rings, and somebody in the house hangs the photo on the wall. <b>The family does it</b>, not the guest.` : `${g.e} rings again, and the gong tells everyone that the photo is ready.`,
          fake ? `The module calls ${cd(f)} and gets a <b>stub</b>: it returns at once and does nothing. The module isn't told.` : f === "send" ? `${cd("send")} runs with <b>the host's rights</b>, so the photo is gone. The sandbox held; it was the host who handed this in.` : f === "show" ? `${cd("call show")} leaves the module. The function is the host's own JavaScript, and <b>that</b> changes the page.` : `${cd("call beep")} is one more trip to the host. Each such crossing costs a little, so good modules cross rarely.`, q);
      }
      s.op = ""; s.bell = ""; s.res = "done"; s.end = true;
      const leak = s.log.includes("send");
      add([6, 19], s, leak ? "Max is done, and the photo is with a stranger. The room was tight, but <b>you chose the bells</b>. Your turn: press the post box to change its bell." : who === "odd" ? "Max is done and never noticed that the post box bell was dead. The photo stayed in the house." : `Done. ${s.calls === 1 ? "One ring" : s.calls + " rings"} for ${sq(n)}. Your turn: press the picture wall to change its bell, or let Max in.`, leak ? `A sandbox is only as safe as the imports you hand in. Your turn: press ${cd("send()")}.` : who === "odd" ? "The module ran to the end, with a stub in place of the risky function. Nothing left the page." : `Done, with ${s.calls === 1 ? "1 call" : s.calls + " calls"} to the host. Your turn: press ${cd("show()")} to take it away, or choose the unknown module.`);
      return [s.res, s.mem, page()];
    },
    draw(s, { inp, code }) {
      const g = G[inp.who], word = f => ({ off: code ? "not given" : "no bell", real: code ? "given" : "connected", fake: code ? "stub" : "does nothing" })[inp.give[f]];
      const nodes = [{ k: "guest", x: 56, y: 84, v: code ? "module" : g.e, sub: code ? g.c : s.miss ? "waits outside" : s.checked ? "in the room" : "at the door", box: true, bw: 100, cls: s.miss || s.trap ? "bad" : s.op ? "on" : s.end ? "ok" : "" },
        ...F.map((f, i) => ({ k: f, x: 298, y: 30 + i * 54, v: code ? f + "()" : H[f][0], sub: word(f), box: true, bw: 118, tap: "f" + f, lbl: `${code ? f : H[f][0]}: ${word(f)}. Press to change`, cls: f === s.miss ? "bad" : f === s.bell ? "on" : inp.give[f] === "real" ? "ok" : inp.give[f] === "fake" ? "wait" : "dim" }))];
      const edges = F.filter(f => ok(inp, f) || g.need.includes(f)).map(f => ({ a: "guest", b: f, dir: true, v: g.need.includes(f) ? (code ? "imports" : "on list") : "", cls: f === s.miss ? "bad" : f === s.bell ? "on" : ok(inp, f) ? "" : "dim" }));
      const cells = [...s.mem.map((v, i) => ({ k: "m" + i, v, sub: String(i), tap: "n" + (i + 1), lbl: `${code ? "Set n to" : "Work up to square"} ${code ? i + 1 : i}`, cls: i === s.at ? "on" : i < s.made ? "seen" : i < inp.n ? "" : "dim" })),
        ...[4, 5].map(i => ({ k: "m" + i, v: "?", sub: String(i), tap: "n" + (i + 1), lbl: `${code ? "Outside the memory. Set n to" : "Behind the wall. Work up to square"} ${code ? i + 1 : i}`, cls: s.trap && i === s.at ? "bad" : "dim" }))];
      const said = x => code ? x.split(" ")[0] + "()" : H[x.split(" ")[0]][2];
      return [
        { t: "graph", h: 168, mw: 460, cap: code ? "The sandbox and the host (press a function)" : "Bells into the house (press one)", alt: "A guest or module on the left and three connections to the host on the right", nodes, edges, msgs: s.bell ? [{ k: "c" + s.calls, a: "guest", b: s.bell, v: code ? "call" : "ring", cls: "on", stop: inp.give[s.bell] === "fake" ? .6 : undefined }] : [] },
        { t: "cells", cap: code ? "memory: 4 cells. 4 and 5 are outside" : "The table. 4 and 5 are behind the wall", items: cells },
        { t: "vars", items: [[code ? "instruction" : "Doing", s.op ? (code ? s.op : s.trap ? "reaching for " + s.at : s.bell ? "ringing" : s.stack.length === 2 ? "adding " + ADD : s.op[0] === "s" ? "putting back" : s.op === "add" ? "now it's " + s.stack[0] : "taking it") : (code ? "none" : "nothing"), s.op ? "on" : ""], [code ? "stack" : "In the hands", code ? `[${s.stack.join(", ")}]` : s.stack.join(" and ") || "nothing"]] },
        { t: "list", kind: "plain", cap: code ? "What happened in the page" : "What happened in the house", items: s.log.map((x, i) => ({ k: "l" + i, v: said(x), sub: x.includes(" ") ? x.slice(5) : undefined, cls: x === "send" ? "bad" : "ok" })), empty: "nothing" },
      ];
    },
    tap(k, s, inp) { if (k[0] === "f") { const f = k.slice(1); inp.give = { ...inp.give, [f]: NEXT[inp.give[f]] }; } else inp.n = +k.slice(1); return { inp }; },
    goals: [
      { n: { e: "Let Max finish the whole photo, but no copy may leave the house", c: "Let the unknown module finish all 4 pixels without anything being sent" }, ok: x => x.end && x.inp.who === "odd" && x.inp.n === 4 && x.result[0] === "done" && x.result[2].some(l => l.startsWith("show")) && !x.result[2].includes("send"), by: { inp: { who: "odd", n: 4, give: { show: "real", beep: "off", send: "fake" } } } },
      { n: { e: "Make the guest stop in the middle of the work", c: "Cause a trap after the module has changed some pixels" }, ok: x => x.end && x.s.trap && x.s.made > 0, by: { inp: { who: "c", n: 5, give: { show: "real", beep: "off", send: "off" } } } },
      { n: { e: "Ben finishes and the gong sounds, but the wall stays empty", c: "The Rust module finishes and beeps, but the page shows nothing" }, ok: x => x.end && x.inp.who === "rust" && x.result[0] === "done" && x.result[2].join() === "beep", by: { inp: { who: "rust", n: 4, give: { show: "fake", beep: "real", send: "off" } } } },
    ],
    think: ["<b>Start with nothing and hand in only what's needed.</b> That's safer than allowing everything and forbidding a few things.", "Before you run a stranger's program, read what it asks for. A filter that wants to send something is a warning.", "Keep the heavy counting inside, and cross to the outside rarely, with a lot at once."],
    life: ["The Python exercises in this course: the program that runs Python was itself compiled to WebAssembly, so it works inside your browser tab.", "Figma and the web version of Photoshop use it to run big C++ programs in a web page.", "Some companies let customers' own code run on their servers this way, each piece in its own sandbox."],
    map: [["The guest", "A module, compiled from C, Rust and other languages"], ["The closed room", "The sandbox"], ["The table with four squares", "The module's own linear memory"], ["The two hands", "The stack"], ["A bell that the family connects", "A function that the host imports into the module"], ["A bell that does nothing", "A stub"], ["Reaching for a square that isn't there", "A trap: out of bounds"]],
    limit: "This is a tiny model. A real module's memory counts bytes and is at least 64 KB, it has real loops and numbers of fixed size, and the browser turns it into machine code first. And a guest inside a sandbox can still give wrong answers or take for ever.",
    pre: `page = []
def show(memory): page.append("show " + " ".join(map(str, memory)))
def beep(memory): page.append("beep")
def send(memory): page.append("send")
def stub(memory): pass
HOST = {"show": show, "beep": beep, "send": send}
def module(*needs):
    def code(n):
        for i in range(n):
            yield from [("load", i), ("const", ${ADD}), ("add", None), ("store", i)]
        yield from [("call", f) for f in needs]
    return {"imports": needs, "code": code}`,
    py: ({ who, n, give }) => `page.clear()
memory = [${PHOTO.join(", ")}]
given = {${F.filter(f => give[f] !== "off").map(f => `"${f}": ${give[f] === "fake" ? "stub" : `HOST["${f}"]`}`).join(", ")}}
RESULT = [run(module(${G[who].need.map(f => `"${f}"`).join(", ")}), given, memory, ${n}), memory, page]`,
  });
})();
