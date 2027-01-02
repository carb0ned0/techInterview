// ==== lang.jvm ====
// The JVM: a taxi driver in a new city. Maps are fetched when first needed, checked once, followed corner by corner, and a trip made often is learned by heart.
(() => {
  // class.method, [everyday trip, map], [class, method]
  const M = { price: ["Station", "Shop"], tax: ["Market", "Shop"], score: ["Lake", "Game"], report: ["Ferry", "Old"] };
  const MAP = { Shop: "City", Game: "Hills", Old: "Harbour" }, KEYS = Object.keys(M), T = { load: 4, verify: 2, interpret: 12, compile: 10, native: 3 };
  const STAGE = [["load", "Fetch", "load"], ["verify", "Check", "verify"], ["interpret", "Use map", "interpret"], ["compile", "Learn", "compile"], ["native", "By heart", "native"]];
  const WHO = ["Dana", "Mila", "Rosa", "Ines"];
  const full = k => M[k][1] + "." + k, cd = x => `<code>${x}</code>`, times = n => n === 1 ? "once" : n === 2 ? "twice" : n + " times";
  // which texts at the start and the end fit the input: a new driver, the bad map, a way she drives by heart, one she has learned but not driven since, or no such way
  const kind = ({ hot, first }) => { const most = Math.max(...KEYS.map(k => first.filter(x => x === k).length)); return first.includes("restart") ? "again" : first.includes("report") ? "bad" : most > hot ? "learn" : most === hot ? "once" : "cold"; };
  const PIC = { price: "station", tax: "basket", score: "lake", report: "ship" };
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
        [{ e: "It's here already: she fetched all maps at the start", c: "It already was: all classes load at the start" }, { e: "Now, because this is the first trip that needs it", c: "Now, at its first use" }, { e: "Never: one map is enough for all trips", c: "Never: one class file holds the whole program" }], 1, { e: "Fetching takes time. Why fetch a map that perhaps nobody will ever need?", c: "Classes are loaded on demand. If nothing ever needs a class, its file isn't even read." }) : null;
      go("load");
      add([7, 8, 9], s, `A trip to the ${trip}. That's on the ${map} map, so ${who} <b>fetches it from the shelf</b> now, and only this one.`, `The first use of ${cd(cls)}. The class loader finds ${cd(cls + ".class")} and reads it in: classes are loaded on demand.`, q);
      go("verify"); s.state[cls] = cls === "Old" ? "bad" : "ok";
      if (cls === "Old") {
        const q2 = ask(s, "bad", { e: `${who} finds a road on this map that ends in the sea. What does she do?`, c: "The verifier finds an instruction in Old.class that breaks the rules. What happens?" },
          [{ e: "She drives off and watches out for that road", c: "It runs until it reaches that instruction" }, { e: "She turns down every trip on this map", c: "The class is refused before any of it runs" }, { e: "She stops driving for the day", c: "The whole JVM shuts down at once" }], 1, { e: "Who knows what else is wrong with it? She checks first, so that she never ends up in the water.", c: "Checking comes before running. Other classes aren't affected, and the program can even catch the error." });
        s.done.push("load"); end("VerifyError");
        add([10, 11, 12, 13], s, `One road on this map leads straight into the sea. ${who} <b>won't use this map at all</b>, but she can still use the others.`, `The file is damaged, and the verifier notices <b>before any of it runs</b>. The caller gets a ${cd("VerifyError")}; normally ${cd("javac")} doesn't write such a file.`, q2); return;
      }
      add([10, 11], s, others.length ? `This map gets its one check too, and it's fine. The ${MAP[others[0]]} map doesn't have to be checked again.` : "Then she checks the map once: does every road lead somewhere? After that she can trust it on every trip.", others.length ? `${cd(cls)} gets its own check, and passes. ${cd(others[0])} was checked when it was loaded, so nobody looks at it again.` : "The verifier checks the bytecode once: no jump to nowhere, no number used as an object. After that no call needs this check again.");
    } else if (s.state[cls] === "bad") {
      s.stage = ""; end("VerifyError");
      add([7, 8, 12, 13], s, `The ${map} map failed the check, and ${who} remembers it. She says no at once.`, `${cd(cls)} failed verification before. So every later call gets the same error, and still none of its code runs.`); return;
    }
    const first = s.native.includes(k);
    if (first) {
      const n = s.out.filter(o => o[1] === "native").length, q = ask(s, "fast", { e: `${who} learned the way to the ${trip}. A trip with the map takes ${T.interpret} minutes. And now?`, c: `${name} was compiled. An interpreted call takes ${T.interpret} ticks. And now?` },
        [{ e: `Still ${T.interpret}: it's the same trip`, c: `Still ${T.interpret}: it's the same method` }, { e: `${T.compile + T.native}: she has to learn it each time`, c: `${T.compile + T.native}: it's compiled for each call` }, { e: `${T.native}, from now on`, c: `${T.native}, from now on` }], 2, { e: "Learning is paid for once. Every later trip gets the benefit.", c: "Compiling is paid for once. The machine code stays in memory, and later calls use it." });
      go("native"); end("native");
      add([7, 8, 12, 14, 15, 16], s, n ? "No map, no stops. The more often she makes this trip, the more the learning pays off." : `She doesn't even open the map, and she knows a shortcut. ${T.native} minutes instead of ${T.interpret}.`, n ? `Native code again. The time spent on compiling ${cd(name)} is shared by more and more calls.` : `${cd(name)} is in ${cd("native")}, so the processor runs its machine code directly. ${T.native} ticks instead of ${T.interpret}.`, q); return;
    }
    const known = s.native.filter(x => M[x][1] === cls)[0];
    const q = known ? ask(s, "part", { e: `${who} knows the way to the ${M[known][0]} by heart. The ${trip} is on the same map. How does she get there?`, c: `${full(known)} is compiled. ${name} is in the same class. How does it run?` },
      [{ e: "By heart: she learned that map", c: "As native code: the class is compiled" }, { e: "With the map, corner by corner", c: "Interpreted, instruction by instruction" }, { e: "She has to fetch the map again", c: "Its class has to be loaded again" }], 1, { e: "She learned one trip, not the whole city. Each trip has its own count.", c: "The JIT compiles methods, not whole classes. Each method has its own counter." }) : null;
    s.calls[k] = (s.calls[k] || 0) + 1; const n = s.calls[k], hit = n >= hot; go("interpret"); if (!hit) end("interpreted");
    add([...(fresh ? [] : [7, 8]), 12, 14, 15, 17, 18, 19, ...(hit ? [] : [23])], s, n === 1 && Object.keys(s.calls).length > 1 ? (fresh ? `She doesn't know this way yet, so she goes corner by corner again. The ${trip} gets a count of its own.` : `She has this map already, so there is nothing to fetch. But the way is new to her, so she goes corner by corner.`) : n === 1 ? `${fresh ? "Now she drives" : "She has the map already, so she drives"}, and looks at the map <b>at every corner</b>. That's slow, but she can start right away. She counts this trip.` : `Corner by corner with the map again, just as slow as before. She has gone to the ${trip} ${times(n)} now.`,
      n === 1 && Object.keys(s.calls).length > 1 ? (fresh ? `No machine code for ${cd(name)} yet, so the interpreter runs it. Every method has its own counter in ${cd("calls")}.` : `${cd(cls)} is loaded already, so only the slow part is left: the interpreter goes through the bytecode of ${cd(name)}.`) : n === 1 ? `The interpreter takes <b>one bytecode instruction at a time</b> and does what it says. That's slow, but it can start at once. ${cd("calls")} goes up to 1.` : `Interpreted again, and just as slow: the interpreter doesn't get better at it. ${cd("calls")} for ${cd(name)} is now ${n}.`, q);
    if (!hit) return;
    s.native.push(k); go("compile"); end("compiled");
    add([20, 21, 22], s, `${hot === 1 ? "One trip is enough by her rule" : `That makes ${n} trips, enough by her rule`}. She takes ${T.compile} minutes to <b>learn this way by heart</b>, and finds a shortcut.`, `${cd(name)} is <b>hot</b>: called ${times(n)}. The JIT compiler turns it into machine code for this processor, which costs ${T.compile} ticks once.`);
  }
  PLAY({
    id: "lang.jvm",
    name: { e: "Why does a new taxi driver get faster?", c: "What the JVM does when you call a method" },
    aim: { e: "See why a driver starts at once but slowly, and when a trip gets short.", c: "See why a JVM program starts slowly and gets faster while it runs." },
    story: { e: "Dana drives a taxi in a city she doesn't know. There's a shelf full of maps, and passengers keep coming.", c: "A small model of the JVM, written in Python. It loads and verifies classes, interprets their methods, and compiles what is hot." },
    link: { e: "Dana is the JVM, the program that runs Java code. A map is a class, a trip is a method call, and a way she knows by heart is machine code.", c: "The JVM loads a class at its first use, checks it once, and interprets its methods. The JIT compiles only those that are called often." },
    task: { e: "Find out which trips are slow, and after which one the way gets short.", c: "Find out which calls are slow, and after which one the method gets fast." },
    press: { e: "Press a place to send her there. Every trip gets a bar of its own.", c: "Press a method to call it. Every call gets a bar of its own." },
    watch: inp => ({
      learn: { e: "The bars. Which trips take longest, and when does a trip suddenly get short?", c: "The bars. Which calls take longest, and when does a call suddenly get short?" },
      once: { e: "The bars. Which trips take longest, and what does she do on them besides driving?", c: "The bars. Which calls take longest, and what does the JVM do in them besides running the method?" },
      cold: { e: "The bars. Why do some trips take longer, although she uses a map on all of them?", c: "The bars. Why do some calls take longer, although all of them are interpreted?" },
      bad: { e: "The maps at the top. What does she do with a new one before she drives, and what if something is wrong?", c: "The class files at the top. What happens to a new one before it runs, and what if something is wrong?" },
      again: { e: "The bars. What happens to them when a new driver takes over?", c: "The bars. What happens to them when the JVM is restarted?" },
    })[kind(inp)],
    got: inp => ({
      learn: { e: "She starts right away, even if it's slow, and counts. Only a way that many people want is worth the effort of learning. That costs time once, and every later trip is fast.", c: "The JVM starts right away, even if it's slow, and counts the calls. Only a hot method is worth compiling: that costs time once, and later calls are fast. So a program gets faster while it runs." },
      once: { e: "Learning a way costs time too. It only pays off if people want to go there again and again. That's why it's better to count first, and to learn only what many people ask for.", c: "Compiling costs time too. It only pays off if the method is called again and again. That's why the JVM counts first, and compiles only what is hot." },
      cold: { e: "The first trip on a map takes longest, because she has to fetch and check the map. After that she has it. And a way that hardly anyone asks for isn't worth learning.", c: "The first call of a class takes longest, because the class has to be loaded and verified. After that it stays in memory. And a method that is hardly ever called isn't worth compiling." },
      bad: { e: "She checks a map once, before the first trip and not on the road. If one road is wrong, she refuses the whole map. The other maps aren't affected.", c: "A class is verified before any of its code runs. If one instruction breaks the rules, the whole class is refused, with all its methods. Other classes aren't affected, so the program can catch the error and go on." },
      again: { e: "What a driver has learned is only in her head. When somebody new takes over, every way is slow again at first, however well the last driver knew it.", c: "Loaded classes, counters and machine code live in the memory of one process, so a restart normally throws them all away. Let a new process warm up before real users come." },
    })[kind(inp)],
    quiz: { q: { e: "How fast is Dana? You time her first trip to each of ten new places, and then no other trip. What have you found out?", c: "A JVM normally compiles a small method only after hundreds of calls. You start one, call such a method ten times and time that. What have you measured?" },
      opts: [{ e: "How fast she is when a way is new", c: "Loading and the interpreter" }, { e: "How fast she is on a normal day", c: "How fast its machine code is" }, { e: "How long she needs to learn a way", c: "How long the JIT compiler needs" }], a: 0,
      why: { e: "All of these were first trips, so she read the map every time. On a normal day, most people want the same few places, and she knows those by heart. Time her again in a few weeks.", c: "The interpreter ran all ten calls, and the first one may have loaded the class as well. Machine code comes much later. So call the method many thousands of times first, and only then measure. Benchmark tools for Java do such a warm-up for you." } },
    start: { hot: 3, first: ["price", "price", "score", "price", "price", "tax"] },
    turn: { inp: { hot: 2, first: ["score", "score", "score", "price", "tax"] }, e: "Now Dana learns a way after two trips. Which trip is the first short one?", c: "Now a method is compiled after two calls. Which call is the first fast one?" },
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
      add([3, 4], s, "Dana's first day. All maps are still on the shelf, and she knows no way by heart.", "The JVM has just started. None of the program's classes is loaded, no call is counted, nothing is compiled.");
      for (const k of first) k === "restart" ? restart(s, add) : call(s, k, add, hot);
      s.now = null; s.stage = ""; s.done = [];
      const left = Object.keys(MAP).filter(c => !(c in s.state)), one = s.native.length, eager = hot === 1 && one;
      add(null, s, `${eager ? "She learns a way after just one trip. That only pays off where people go again and again." : one ? "She only learned the ways that enough people asked for." : "No trip came up often enough to be worth learning."} ${left.length ? `The ${left.map(c => MAP[c]).join(" and ")} ${left.length > 1 ? "maps are" : "map is"} still on the shelf: nobody needed ${left.length > 1 ? "them" : "it"}. ` : ""}`,
        `${eager ? "Every method is compiled after just one call. That only pays off for those that are called again and again." : one ? "Only the hot code was compiled. The rest works fine without it." : "Nothing got hot, so nothing was compiled."} ${left.length ? `${left.map(cd).join(" and ")} ${left.length > 1 ? "haven't" : "hasn't"} been needed yet, so ${left.length > 1 ? "they aren't" : "it isn't"} loaded. ` : ""}`);
      return s.out;
    },
    acts: () => [{ k: "restart", n: { e: "New driver", c: "Restart JVM" }, ic: "sync" }],
    act(s, key, add, inp) { if (key === "restart") restart(s, add); else if (M[key]) call(s, key, add, inp.hot); },
    tap: k => ({ act: k }),
    draw(s, { inp, code }) {
      // top row: the driver and the maps. Bottom row: the places, each under its map. The code view has the JVM, the class files and the methods there
      const X = { price: 110, tax: 182, score: 254, report: 326 }, MX = { Shop: 146, Game: 254, Old: 326 }, Y = 50, Z = 142, L = s.log.slice(-5), last = L[L.length - 1], now = s.now, st = s.stage, cls = now && M[now][1], bad = c => s.state[c] === "bad", unit = code ? " ticks" : " min";
      // what travels: a map to the driver, a trip along its map, or a trip straight to a place she knows. "aim" is an invisible point that makes it stop beside the driver or above the place
      const P = code ? 102 : 99, text = !now ? "" : st === "load" ? code ? cls : "map" : st === "interpret" ? T.interpret + unit : st === "native" ? T.native + unit : "", from = st === "native" ? [40, Y] : [MX[cls], Y];
      const to = st === "load" ? [(code ? 73 : 66) + text.length * 3.4 + 7, Y] : st === "native" ? [X[now], P] : [MX[cls] + (X[now] - MX[cls]) * (P - Y) / (Z - Y), P], far = 1 + 13 / Math.hypot(to[0] - from[0], to[1] - from[1]);
      const doing = !now ? code ? "idle" : last && last.m ? "is free" : "is new here" : !st || (st === "verify" && bad(cls)) ? code ? st ? "verifier" : "error" : "says no" : { load: ["fetches a map", "class loader"], verify: ["checks the map", "verifier"], interpret: ["reads the map", "interpreter"], compile: ["learns the way", "JIT compiler"], native: ["knows the way", "native code"] }[st][+code];
      const file = c => { const loading = c === cls && st === "load"; return { k: "m-" + c, x: MX[c], y: Y, pic: code ? "file" : "map", pw: 36, lab: "top", v: code ? c + ".class" : MAP[c], sub: loading ? code ? "loading" : "fetched" : !s.state[c] ? code ? "on disk" : "on the shelf" : bad(c) ? code ? "rejected" : "not safe" : code ? "verified" : "checked", cls: loading ? "on" : !s.state[c] ? "" : bad(c) ? "bad" : "seen" }; };
      const place = k => ({ k, x: X[k], y: Z, tap: k, ...(code ? { box: true, bw: 56 } : { pic: PIC[k], pw: 44 }), v: code ? k : M[k][0], sub: bad(M[k][1]) ? code ? "not run" : "refused" : s.native.includes(k) ? code ? "native" : "by heart" : `${s.calls[k] || 0} of ${inp.hot} ${code ? "call" : "trip"}${inp.hot > 1 ? "s" : ""}`, lbl: code ? "Call " + full(k) : `Drive to the ${M[k][0]}`, cls: bad(M[k][1]) ? "bad" : s.native.includes(k) ? "ok" : k === now ? "on" : "" });
      return [
        { t: "graph", h: Z + (code ? 38 : 58), mw: 540, cap: code ? "The JVM, three class files and their methods" : `${WHO[s.who % 4]}, her maps, and where people want to go`, alt: code ? "The JVM on the left, the class files next to it, and the methods of each class below" : "The driver on the left, the maps next to her, and the places of each map below",
          nodes: [{ k: "driver", x: 40, y: Y, ...(code ? { box: true, bw: 58 } : { pic: "woman", pw: 44, lab: "top" }), v: code ? "JVM" : WHO[s.who % 4], sub: doing }, ...Object.keys(MAP).map(file), ...KEYS.map(place), ...(text ? [{ k: "aim", x: from[0] + (to[0] - from[0]) * far, y: from[1] + (to[1] - from[1]) * far, hide: true }] : [])],
          edges: KEYS.map(k => ({ a: "m-" + M[k][1], b: k, cls: k === now && st === "interpret" ? "on" : "" })),
          msgs: text ? [{ k: last.k + st, a: st === "native" ? "driver" : "m-" + cls, b: "aim", v: text }] : [] },
        { t: "bars", cap: code ? "Ticks for each call, newest at the bottom" : "Minutes for each trip, newest at the bottom", max: 28, items: L.length ? L.map(x => x.m ? { k: x.k, n: code ? full(x.m) : M[x.m][0], v: x.t, show: x.how === "VerifyError" ? `${x.t}, refused` : String(x.t), cls: x === s.log[s.log.length - 1] && s.now ? "on" : x.how === "native" ? "ok" : x.how === "VerifyError" ? "bad" : "" } : { k: x.k, n: code ? "restart" : "new driver", v: 0, show: "" }) : [{ k: "none", n: code ? "no call yet" : "no trip yet", v: 0, show: "" }] },
        { t: "cells", more: true, cap: code ? "What the JVM does for this call (ticks)" : `What ${WHO[s.who % 4]} does for this trip (minutes)`, items: STAGE.filter(([k]) => k === s.stage || s.done.includes(k)).map(([k, e, c]) => ({ k, v: code ? c : e, sub: T[k], cls: k === s.stage ? "on" : "seen" })), empty: s.now ? (code ? "refuses it" : "says no") : code ? "waiting for a call" : "waiting for a passenger" },
        { t: "vars", more: true, items: [[code ? "ticks so far" : "Minutes so far", s.total], [code ? "if never compiled" : "With the map every time", s.plain]] },
      ];
    },
    goals: [
      { n: { e: "Let the learning pay off: save 20 minutes compared with using a map every time", c: "Let compiling pay off: save 20 ticks compared with never compiling" }, hint: { e: "Learning costs 10 minutes once. How much does each trip save after that?", c: "Compiling costs 10 ticks once. How much does each call save after that?" }, how: { e: "Each trip by heart takes 3 minutes instead of 12, so it saves 9. Three more trips to the Station make up for the learning, and save over 20.", c: "Each native call takes 3 ticks instead of 12, so it saves 9. Three more calls of Shop.price pay for the compiling, and save over 20." }, ok: x => x.s.plain - x.s.total >= 20, by: { acts: ["price", "price", "price"] } },
      { n: { e: "Now the opposite: lose 20 minutes or more by learning ways that hardly anyone asks for", c: "Lose 20 ticks or more by compiling methods that are hardly ever called" }, hint: { e: "She can learn a way after a single trip. Which trips never come back?", c: "A method can be compiled after a single call. Which methods aren't called again?" }, how: { e: "She learns every way after one trip, 10 minutes each. Most of them never come back, and the next driver starts from nothing and learns them all again.", c: "Every method is compiled after one call, 10 ticks each. Most aren't called again, and a restart throws the machine code away." }, ok: x => x.s.total - x.s.plain >= 20, by: { inp: { hot: 1, first: ["price", "price", "score", "price", "price", "tax"] }, acts: ["restart", "price", "score"] } },
      { n: { e: "Send in a new driver, and get them to drive somewhere by heart", c: "Restart the JVM and warm it up again until a call runs as native code" }, hint: { e: "A new driver knows no way by heart. How often must the same trip come up?", c: "A new process has no machine code. How often must the same method be called?" }, how: { e: "The new driver starts with maps and a count of zero. After three trips to the Market she learns the way, and the fourth is by heart.", c: "After the restart, the count starts at zero again. Shop.tax is interpreted three times, then compiled, and the fourth call is native." }, ok: x => { const L = x.s.log, i = L.map(e => e.m ? "" : "r").lastIndexOf("r"); return x.acts.length > 0 && i >= 0 && L.slice(i).some(e => e.how === "native"); }, by: { acts: ["restart", "tax", "tax", "tax", "tax"] } },
    ],
    think: ["<b>Start right away, improve what is used most.</b> You only find out what that is by counting.", "When a program is slow only at first, ask what it's still loading and compiling. Measure after it has warmed up.", "Pay once, gain often: ask how many more times it will be used before you make something faster."],
    life: ["Java services are often slow in the first minute after an update. Some teams send test requests first, before real users arrive.", "Kotlin, Scala and Clojure also become bytecode, so the same JVM runs them.", "Browsers do this with JavaScript too: they start with an interpreter and compile the hot functions."],
    map: [["Maps with signs that every driver can read", "Bytecode in <code>.class</code> files, the same for every computer"], ["Dana", "The JVM on one computer"], ["A trip to a place", "A call of a method"], ["Fetching a map when it's first needed", "Class loading, on demand"], ["Checking the map once", "Bytecode verification"], ["Looking at the map at every corner", "The interpreter"], ["Learning a way she drives often", "The JIT compiles a hot method to machine code"], ["A new driver", "A restart, for example after an update"]],
    limit: "The minutes and ticks are made up. The usual JVM, HotSpot, counts loops too, waits for hundreds or thousands of calls, compiles in the background while the program goes on, and has two compilers: C1 is quick, C2 takes longer and makes faster code. Which class file is broken is fixed here: it's always the last one.",
    pre: `from collections import Counter\nLOAD, VERIFY, INTERPRET, COMPILE, NATIVE = ${Object.values(T).join(", ")}\nBROKEN = {"Old"}`,
    py: ({ hot, first }, acts) => `jvm = JVM(${hot})\nlog = []\n` + first.concat(acts).map(k => k === "restart" ? `jvm = JVM(${hot})` : `log.append(jvm.call("${M[k][1]}", "${k}"))`).join("\n") + "\nRESULT = log",
    out: R => R.steps[R.steps.length - 1].s.out,
  });
  function restart(s, add) {
    const q = s.native.length ? ask(s, "restart", { e: `${WHO[s.who % 4]} goes home and ${WHO[(s.who + 1) % 4]} takes over. How fast are her first trips?`, c: "The JVM is stopped and started again. How fast are the first calls?" },
      [{ e: "Slow again, with the map", c: "Slow again, interpreted" }, { e: "Quick: the ways are known by now", c: "Fast: the methods are compiled by now" }], 0, { e: `What ${WHO[s.who % 4]} learned was in her head, and she took it home with her.`, c: "The machine code and the counters lived in the memory of the old process. They're gone with it." }) : null;
    s.who++; s.state = {}; s.calls = {}; s.native = []; s.now = null; s.stage = ""; s.done = []; s.log.push({ k: "t" + s.next++, m: "" });
    add([3, 4], s, `${WHO[s.who % 4]} takes over. The maps go back on the shelf, and she doesn't know a single way by heart. So <b>everything starts slowly again</b>.`, "A new process: none of the program's classes is loaded, every counter is 0, and the compiled code is gone. That's why a service is <b>slow right after an update</b>.", q);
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
  // what the check of this plan ends with: "moved", "give", "pen", "look", or "" when every line is fine
  const ends = ({ plan }) => {
    const last = {}, loans = {}; let moved = false; plan.forEach((k, i) => { last[L[k].w] = i; });
    for (let i = 0; i < plan.length; i++) {
      const { a, w } = L[plan[i]]; for (const n in loans) if (last[n] < i) delete loans[n];
      const H = Object.values(loans); if (a === "use") continue;
      if (moved) return "moved"; if (a === "move" && H.length) return "give"; if (a === "&mut" && H.length) return "pen"; if (H.includes("&mut")) return "look";
      if (a === "move") moved = true; else if (a !== "read") loans[w] = a;
    }
    return "";
  };
  const COL = { noor: 244, sam: 286, lee: 328 }, FACE = { noor: "woman", sam: "man", lee: "person" };
  // the everyday picture: the plan on the left, and on the right who needs the notebook from which line to which line
  function picture(s, plan) {
    const n = plan.length, y = i => 79 + 37 * i, start = f => plan.indexOf(f), no = f => s.why && s.i === start(f), state = f => no(f) ? "bad" : f in s.loans ? "on" : start(f) > s.i ? "wait" : "";
    return { t: "graph", h: y(n - 1) + 23, mw: 540, can: "Press a line to take it out", cap: "The plan, and who needs the notebook until when", alt: "On the left the lines of the plan. On the right a line for each friend, from the first to the last line that needs the notebook",
      nodes: [
        { k: "omar", x: 22, y: 34, pic: "judge", pw: 36, lab: "right", v: "Omar", sub: s.why ? "says no" : s.i >= n ? "says yes" : s.i >= 0 ? `reads line ${s.i + 1}` : s.marked ? "takes notes" : "gets the plan", cls: s.why ? "bad" : s.i >= n ? "ok" : "" },
        { k: "book", x: 132, y: 34, pic: "notebook", pw: 36, lab: "right", v: s.moved ? "Mia's" : "Ivy's", sub: "notebook" },
        ...Object.keys(COL).map(f => ({ k: "h-" + f, x: COL[f], y: 38, pic: FACE[f], pw: 32, lab: "top", v: NAME[f] })),
        ...plan.map((k, i) => ({ k: "n-" + k, x: 11, y: y(i), r: 10, v: i + 1, cls: i === s.i ? "on" : "" })),
        ...plan.map((k, i) => ({ k, x: 119, y: y(i), box: true, bw: 186, v: L[k].e, tap: "x" + k, lbl: `Take out line ${i + 1}: ${L[k].e}`, cls: s.why && i === s.i ? "bad" : s.why && i === s.foe ? "wait" : i === s.i ? "on" : i < s.i ? "seen" : "" })),
        ...(s.marked ? plan.map((k, i) => [k, i]).filter(([k]) => L[k].w in COL).map(([k, i]) => { const f = first(k), c = state(f); return { k: "s-" + k, x: COL[f], y: y(i), pic: f === "lee" ? "pencil" : "magnifier", pw: 28, v: "", cls: c === "on" ? "seen" : c === "bad" && k !== f ? "wait" : c }; }) : [])],
      edges: s.marked ? Object.keys(COL).filter(f => plan.includes(f + "2")).map(f => ({ a: "s-" + f, b: "s-" + f + "2", cls: state(f) === "wait" ? "dim" : state(f) })) : [] };
  }
  const MSG = { moved: "E0382: borrow of moved value", give: "E0505: moved while borrowed", pen: "E0502: borrowed as &, now &mut", look: "E0502: borrowed as &mut, now &" };
  PLAY({
    id: "lang.rust",
    name: { e: "Who may write in Ivy's notebook?", c: "The borrow checker reads your program" },
    aim: { e: "See when friends may share a notebook, and when one of them needs it alone.", c: "See when Rust lets you share a value, and when it wants one user only." },
    story: { e: "Ivy's friends want to use her notebook. Omar checks the plan before it begins: many may look, or one may write, never both.", c: "The compiler checks this Rust program before it runs: many <code>&amp;</code> or one <code>&amp;mut</code>, never both. The Python code is a model of that." },
    link: { e: "The notebook is a value, Ivy is its owner, and Omar is the compiler. Looking is a shared borrow (&), and the pen is a borrow that may change the value (&mut).", c: "Any number of & may live at the same time, or one &mut. Each borrow lives until its last use, and the compiler checks that before the program runs." },
    task: { e: "Find out which lines Omar allows, and who still needs the notebook then.", c: "Find out which lines the compiler accepts, and which borrows are alive then." },
    press: { e: "Press a line to take it out of the plan. Press a card below to add it at the end.", c: "Press a line to remove it. Press a card below to add it at the end." },
    watch: inp => ends(inp) === "moved" ? { e: "The notebook at the top. Whose is it after the line with Mia, and who may still use it?", c: "The name <code>book</code>. Who owns the text after <code>let mia = book;</code>, and who may still use it?" }
      : { e: "The columns on the right. Who still needs the notebook when Omar comes to a line?", c: "The notes on the right: how long does each borrow live? Which ones are still alive when a new one begins?" },
    got: inp => ({
      moved: { e: "There is one notebook, and it always has exactly one owner. Whoever has given it away can't use it any more. Omar sees this in the plan, before anybody reaches for something that is gone.", c: "A <code>String</code> has exactly one owner. Assigning it moves it, and the old name can't be used any more. So the memory is freed exactly once, and nobody uses it after that." },
      give: { e: "The owner may give the notebook away, but only when nobody needs it any more. Omar sees in the plan who still does, so nothing disappears while somebody is using it.", c: "The owner may move the value only when no borrow is alive any more. The compiler checks that before the program runs, so a reference never points to something that is gone." },
      "": { e: "Many may look at the same time, but whoever writes has to be alone. Here nobody gets in the way of anybody. Often the order alone decides: finish with one use before you begin the next.", c: "Any number of <code>&amp;</code> may overlap, but a <code>&amp;mut</code> has to be alone. A borrow ends at its last use, not at the closing brace. So it's often enough to finish with one borrow before you begin the next." },
    })[ends(inp)] || { e: "Looking together is safe. But whoever writes has to be alone with the notebook, from getting the pen to the last word. Omar finds every overlap in the plan, before anything can go wrong.", c: "Any number of <code>&amp;</code> may overlap. But a <code>&amp;mut</code> has to be alone, from its line to its last use. The compiler finds every overlap before the program runs, so nobody reads a half-finished change." },
    quiz: { q: { e: "Kim is reading a long list aloud. At the same time, Tom wants to write more things at the end of it. What would Omar say?", c: "<code>list</code> is a mutable <code>Vec</code> of numbers. What does the compiler say to <code>for x in &amp;list { list.push(*x); }</code>?" },
      opts: [{ e: "Yes, Tom only adds something", c: "Nothing: the loop only reads" }, { e: "Yes, but then Kim never finishes", c: "Nothing, but the loop never ends" }, { e: "No, Kim has to finish first", c: "That list is still borrowed" }], a: 2,
      why: { e: "Kim still needs the list, so nobody may change it now. When Kim has finished, Tom may write as much as he likes. One after the other is always fine.", c: "The loop holds a <code>&amp;</code> on <code>list</code> until its last round, and <code>push</code> needs a <code>&amp;mut</code>. Collect the new values in a second list, and add them after the loop." } },
    start: { plan: ["noor", "sam", "noor2", "sam2", "lee", "lee2"] },
    turn: { inp: { plan: ["noor", "sam", "noor2", "lee", "sam2", "lee2"] }, e: "The same six lines, but Lee wants the pen before Sam has read. What does Omar say?", c: "The same six lines, but the &mut comes before sam is used. Does it compile?" },
    tries: [
      { n: { e: "Give it away while Noor is reading", c: "Move while borrowed" }, inp: { plan: ["noor", "mia", "noor2"] } },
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
            return i, "E0382: borrow of moved value"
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
      add([...plan.flatMap(() => [3, 4]), 5], s, "First Omar marks on the right <b>from which line to which line each friend needs the notebook</b>. After that, the friend no longer counts.", "<code>last</code> keeps the last line that uses each name. A borrow lives until its last use, not until the end of the block.");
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
          if (no === "moved") add([6, 7, 8, 10, 11], s, `<b>No.</b> Line ${s.foe + 1} gave the notebook to Mia for good. It isn't Ivy's any more, so nobody can use it through her.`, `<b>${MSG.moved.slice(0, 5)}</b>: the value moved to ${T("mia")} in line ${s.foe + 1}. The name ${T("book")} no longer owns anything.`,
            ask({ e: `The notebook now belongs to Mia. What about "${L[k].e}"?`, c: `The String has moved to mia. What about ${T(L[k].c.replace(/&/g, "&amp;"))}?` }, [{ e: "It works: Mia got a copy", c: "It works: mia holds a copy" }, { e: "It works until Mia goes home", c: "It works until mia is dropped" }, { e: "Omar says no", c: "The compiler refuses it" }], 2, { e: "Giving away is not copying. There is still only one notebook, and it has one owner.", c: "Assigning a String moves it: no text is copied, and only one name owns it. book.clone() would make a real copy." }));
          else if (no === "give") add([6, 7, 8, 10, 12, 13], s, `<b>No.</b> ${names} still ${H.length > 1 ? "need" : "needs"} the notebook until ${until(far)}. Ivy can't give away what somebody is using.`, `<b>E0505</b>: ${codes} still ${H.length > 1 ? "point" : "points"} at <code>book</code> until ${until(far)}. Moving it would leave a reference to nothing.`,
            ask({ e: `${names} still ${H.length > 1 ? "need" : "needs"} the notebook. May Ivy give it away now?`, c: `${codes} ${H.length > 1 ? "are" : "is"} still in use. May book move now?` }, [{ e: "No, not before that is over", c: "No, not while it's borrowed" }, { e: "Yes, it's her notebook", c: "Yes, book is the owner" }], 0, { e: "The owner decides a lot, but not while a friend is in the middle of it.", c: "Even the owner has to wait until the last use of every borrow. That's how references never outlive their value." }));
          else if (no === "pen") add([6, 7, 8, 10, 12, 14, 15], s, `<b>No.</b> ${NAME[far]} still needs the notebook in ${until(far)}. With the pen, Lee could change the page while ${NAME[far]} is reading it.`, `<b>E0502</b>: ${T(far)} is a shared borrow that lives until ${until(far)}. A ${T("&amp;mut")} needs the value all to itself.`,
            ask({ e: `Look at the rest of the plan. May Lee get the pen in line ${i + 1}?`, c: `Look at the rest of the program. Is &amp;mut allowed in line ${i + 1}?` }, [{ e: "Yes, everybody has looked already", c: "Yes, the & lines are above" }, { e: `No, ${NAME[far]} isn't finished`, c: `No, ${far} is used later` }, { e: "Yes, if Lee writes on another page", c: "Yes, if it only adds text at the end" }], 1, { e: `Line ${last[far] + 1} needs it again. What counts is not when somebody began to look, but whether they still need it.`, c: `What counts is the last use, in line ${last[far] + 1}, not where the borrow was made. push() may even move the text to another place in memory.` }));
          else add([6, 7, 8, 10, 12, 14, 16, 17], s, `<b>No.</b> Lee has the pen until ${until(pen)}. Until then nobody else may even look, because the page can change at any moment.`, `<b>E0502</b>: ${T(pen)} is a ${T("&amp;mut")} that lives until ${until(pen)}. While it lives, nobody else may read <code>book</code>${a === "read" ? ", not even the owner" : ""}.`,
            ask({ e: `Lee still has the pen. May ${a === "read" ? "Ivy, the owner, read" : who + " just look at"} the page?`, c: `lee is still in use. May ${a === "read" ? "book be read" : "a & be made"} here?` }, [{ e: "Yes, looking hurts nobody", c: "Yes, reading is always safe" }, { e: "No, not even that", c: "No, not even that" }], 1, { e: "You could read half an old sentence and half a new one. Looking is only safe while nobody writes.", c: "Reading is only safe while nothing changes. One &mut means no & at the same time." }));
          break;
        }
        if (a === "move") { s.moved = true; add([6, 7, 8, 10, 12, 14, 16, 18, 19], s, "Nobody else needs the notebook now, so Ivy may give it away. From here on it's Mia's, and Ivy has nothing.", `No borrow is left, so <code>book</code> may move. ${T("mia")} is the owner now, and ${T("book")} can't be used any more.`); continue; }
        if (a === "read") { add([6, 7, 8, 10, 12, 14, 16, 18, 20], s, H.length ? `Ivy may read. ${names} may look at the same time, because nobody has the pen.` : "Ivy owns the notebook, and nobody has the pen. So she may read it.", H.length ? `<code>println!</code> only reads, and ${codes} only ${H.length > 1 ? "read" : "reads"} too. Shared borrows get along.` : "<code>println!</code> borrows <code>book</code> for this one line. No <code>&mut</code> is alive, so that's fine."); continue; }
        const q = a === "&mut" ? i && plan.slice(0, i).some(x => L[x].a === "&") ? ask({ e: "Others looked into the notebook earlier. May Lee get the pen now?", c: "There was a & further up. Is &amp;mut allowed here?" }, [{ e: "No, whoever has looked keeps a right to it", c: "No, that & lives until the closing brace" }, { e: "Yes, nobody needs it any more", c: "Yes, none of them is used again" }], 1, { e: "No later line needs them to look again. Finished is finished.", c: "A borrow ends at its last use. So a & and a &mut may follow each other, but never overlap." }) : null
          : H.length ? ask({ e: `${names} is looking already. May ${who} look at the same time?`, c: `${H[0]} is already a live &. Is a second one allowed?` }, [{ e: "No, one at a time", c: "No, one borrow at a time" }, { e: "Yes, as many as want to", c: "Yes, any number of them" }, { e: "Yes, but two is the limit", c: "Yes, but at most two" }], 1, { e: "Looking changes nothing. Ten friends could look at the same page and all read the same words.", c: "Shared references can only read. Any number of readers is safe while nobody writes." }) : null;
        s.loans[w] = a;
        add([6, 7, 8, 10, 12, 14, 16, 18, 20, 21], s, a === "&mut" ? `Right now nobody else needs the notebook. So Lee gets the only pen, ${last[w] > i ? `until ${until(w)}` : "but no later line uses it"}.` : `Nobody has the pen, so ${who} may look${H.length ? `, together with ${names}` : ""}. ${last[w] > i ? `${who} needs the notebook until ${until(w)}.` : `No later line needs ${who} to look, so it's over at once.`}`,
          a === "&mut" ? `No borrow is alive, so ${T("lee")} becomes the one ${T("&amp;mut")}. ${last[w] > i ? `It lives until ${until(w)}.` : "It's never used, so it ends at once."}` : `No ${T("&amp;mut")} is alive, so ${T(w)} becomes a shared borrow. ${last[w] > i ? `It lives until ${until(w)}.` : "It's never used, so it ends at once."}`, q);
      }
      if (s.why) {
        s.end = true;
        add(null, s, `So Omar sends the plan back, and the afternoon doesn't start. Nobody has touched the notebook yet, so nothing is spoilt.`, `No program is built, so nothing can go wrong while it runs. The mistake shows before anybody uses the program.`,
          { q: { e: "Omar found a problem in one line. How much of the plan is carried out?", c: "One line has an error. How much of the program runs?" }, opts: [{ e: "Everything up to that line", c: "Everything up to that line" }, { e: "Everything except that line", c: "Everything except that line" }, { e: "Nothing at all", c: "Nothing at all" }], a: 2, why: { e: "He checks the whole plan before it begins. A mistake on paper is cheap, a torn page isn't.", c: "This is a compile error, not a crash. The mistake is found on your computer, not by your users." } });
        return [s.i, MSG[s.why]];
      }
      s.i = plan.length; s.loans = {};
      add([6, 22], s, "Omar has reached the end and found nothing against his rules. <b>Yes</b>, the afternoon may begin.", "Every line passed, so the compiler builds the program. These checks cost no time at all while it runs.");
      s.end = true; const own = s.moved ? "Mia" : "Ivy", oc = s.moved ? "mia" : "book";
      add(null, s, `At the end of the day ${own} clears the notebook away, once, because ${own} owns it.`, `At the closing brace the owner ${T(oc)} goes out of scope, and the String is freed exactly once.`,
        { q: { e: "The day is over. Who clears the notebook away?", c: "Who frees the String's memory in the end?" }, opts: [{ e: "A cleaner who looks for unused things", c: "A garbage collector, some time later" }, { e: "Everyone who used it", c: "Every name that borrowed it" }, { e: "Its owner, " + own, c: "Its owner, " + oc }], a: 2, why: { e: "There is always exactly one owner. So it's never forgotten, and never thrown away twice.", c: "One owner means one drop, at a place the compiler knows. That's why Rust needs no garbage collector." } });
      return [null, "ok"];
    },
    draw(s, { inp, code }) {
      const { plan } = inp, H = Object.keys(s.loans), nm = n => code ? n : NAME[n], look = H.filter(n => s.loans[n] === "&"), pen = H.filter(n => s.loans[n] === "&mut"), rest = ALL.filter(k => !plan.includes(k)), own = s.moved ? ["Mia", "mia"] : ["Ivy", "book"];
      const sub = (k, i) => { const x = L[k]; if (s.why && i === s.i) return "error"; if (x.a === "move" && s.moved) return "new owner"; if (!s.marked || !"&&mut".includes(x.a)) return undefined; const l = s.last[x.w]; return l > i ? `to line ${l + 1}` : "never used"; };
      return [
        code ? { t: "lines", num: true, can: "Press a line to remove it", cap: "First: let mut book = String::from(\"milk\");", items: plan.map((k, i) => ({ k, v: L[k].c, sub: sub(k, i), tap: "x" + k, lbl: `Take out line ${i + 1}: ${L[k].c}`, cls: s.why && i === s.i ? "bad" : s.why && i === s.foe ? "wait" : i === s.i ? "on" : i < s.i ? "seen" : "" })) } : picture(s, plan),
        { t: "vars", more: true, items: [[code ? "owner" : "Owner", own[code ? 1 : 0], s.moved ? "on" : ""], [code ? "readers" : "Looking", look.map(nm).join(", ") || (code ? "none" : "nobody"), look.length ? "seen" : ""], [code ? "writer" : "Pen", pen.map(nm).join(", ") || (code ? "none" : "nobody"), pen.length ? "wait" : ""]] },
        { t: "cells", can: code ? "Press a line to add it at the end" : "Press a card to add it at the end", cap: code ? "Add a line at the end" : "Add to the end of the plan", items: rest.map(k => ({ k, v: code ? L[k].c.replace(/^let (\w+) = (.*);$/, "$1 = $2").replace(/;$/, "") : L[k].s, tap: "+" + k, lbl: "Add at the end: " + (code ? L[k].c : L[k].e), cls: lost([...plan, k]) ? "dim" : "" })), empty: code ? "all eight lines are in" : "all eight cards are in the plan" },
      ];
    },
    tap(t, s, inp) { const k = t.slice(1); if (t[0] === "+") { if (!inp.plan.includes(k)) inp.plan.push(k); } else inp.plan = inp.plan.filter(x => x !== k && x !== k + "2"); return { inp }; },
    goals: [
      { n: { e: "Bring all eight cards into one plan that Omar allows", c: "Use all eight lines in one program that compiles" }, hint: { e: "Who looks must be finished before Lee writes. And what can nobody do once Mia has it?", c: "Each & must end before the &mut. And what can't be used once mia owns the text?" }, how: { e: "First everybody looks and reads, then Lee writes, then Ivy reads. Giving the notebook away comes last, because after that Ivy has nothing.", c: "Both & end before the &mut begins, and it ends before book is read. The move comes last, because book can't be used after it." }, ok: x => x.end && !x.s.why && x.inp.plan.length === 8, by: { inp: { plan: ["noor", "sam", "noor2", "sam2", "lee", "lee2", "ivy", "mia"] } } },
      { n: { e: "Noor looks, Lee gets the pen in the very next line, and Omar still says yes", c: "Put let lee = &amp;mut book right after let noor = &amp;book, and it still compiles" }, hint: { e: "After which line does Noor no longer count? It needn't be a line where she reads.", c: "When does a borrow end? It needn't ever be used." }, how: { e: "Noor looks once and never reads aloud. So she doesn't need the notebook any more when Lee gets the pen in the next line.", c: "noor is never used again, so its borrow ends on its own line. The &mut in the next line has the value to itself." }, ok: x => x.end && !x.s.why && x.inp.plan.some((k, i, P) => k === "noor" && P[i + 1] === "lee"), by: { inp: { plan: ["noor", "lee", "lee2"] } } },
      { n: { e: "Get a \"no\" because somebody uses a notebook that isn't Ivy's any more", c: "Get the error \"borrow of moved value\"" }, hint: { e: "Whose notebook is it after line 1? And who still tries to use it?", c: "Who owns the text after line 1? And which name can't be used any more?" }, how: { e: "Ivy gives the notebook to Mia and then wants to read it. But it isn't hers any more, so Omar says no.", c: "book has moved to mia. Reading book after that is error E0382, because it no longer owns anything." }, ok: x => x.end && x.s.why === "moved", by: { inp: { plan: ["mia", "ivy"] } } },
    ],
    think: ["For every thing, ask: <b>who owns it</b>, and who is only borrowing it?", "Shared <b>or</b> changing, never both at once. This helps in any language, wherever two parts of a program use the same data.", "An error from the borrow checker often means: finish with one use before you begin the next. Moving a line can be enough."],
    life: ["Parts of Android, Windows and Linux are written in Rust, because mix-ups with memory have caused many security holes there.", "The Python tools Ruff, uv and Polars are written in Rust. It's fast, and it has no garbage collector that makes pauses.", "Databases have locks with the same rule: many may read a row, or one may change it."],
    map: [["The notebook", "The value, a <code>String</code>"], ["Ivy, who owns it", "The variable <code>book</code>, its one owner"], ["Looking into it", "A shared reference, <code>&book</code>"], ["Having the pen", "The only mutable reference, <code>&mut book</code>"], ["From the first line to the last that needs it", "How long a borrow lives: until its last use"], ["Giving it away for good", "A move: <code>let mia = book;</code>"], ["Omar checks the plan before it begins", "The borrow checker, at compile time"], ["The owner clears it away", "The value is dropped, and its memory is freed"]],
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
  const H = { show: ["Picture wall", "Photo on the wall"], beep: ["Dinner gong", "The gong sounds"], send: ["Post box", "A copy leaves the house"] };
  const F = Object.keys(H), PHOTO = [100, 60, 170, 200], ADD = 40, NEXT = { off: "real", real: "fake", fake: "off" };
  // what will happen: a bell on the list is missing, the guest reaches for something behind the wall, a copy leaves the house, or all is well
  const kind = inp => G[inp.who].need.some(f => inp.give[f] === "off") ? "miss" : inp.n > PHOTO.length ? "trap" : inp.who === "odd" && inp.give.send === "real" ? "leak" : "ok";
  const cd = x => `<code>${x}</code>`, sq = n => n + (n === 1 ? " square" : " squares"), and = L => L.join(" and ");
  const ok = (inp, f) => inp.give[f] !== "off";

  PLAY({
    id: "lang.wasm",
    name: { e: "What can a guest in a closed room do?", c: "A WebAssembly module and its imports" },
    aim: { e: "See what a guest can do in a closed room, and what only the family can do.", c: "See what a WebAssembly module can do alone, and what only its host can do." },
    story: { e: "A guest makes your old photo brighter, in a closed room. Help from outside comes only through the bells that you connect.", c: "A module compiled from C or Rust brightens four pixels in its own memory. It reaches the page only through functions it's given." },
    link: { e: "The guest is a program in WebAssembly, and the room is its sandbox. The family is the web page, and a bell is a function that the page lends the program.", c: "A module only calculates and uses its own memory. Everything else goes through its imports, and the host decides what it hands in." },
    task: { e: "Find out what the guest can do alone, and what goes through a bell.", c: "Find out what the module does alone, and what goes through a host function." },
    press: { e: "Press a thing at the top to change its bell. Press a square to let the guest work up to there.", c: "Press a function to give it, take it away or hand in a stub. Press a memory cell to set n." },
    watch: inp => ({
      miss: { e: "The guest at the door. What has to be there before the work begins?", c: "The module before it starts. What has to be there before the first instruction runs?" },
      trap: { e: "The table and the wall next to it. What happens when the guest needs one more square?", c: "The memory and its border. What happens when the module needs one more cell?" },
      leak: { e: "The two lines that leave the room. What goes along each of them, and who allowed it?", c: "The two lines that leave the sandbox. What goes along each of them, and who allowed it?" },
      ok: { e: "The walls of the room. When does something go through them, and who does the rest?", c: "The border of the sandbox. When does something cross it, and who does the rest?" },
    })[kind(inp)],
    got: inp => ({
      miss: { e: "The list is checked before the work begins, and one missing bell is enough to stop it. So you know beforehand what a guest could ever ask for. Read the list before you let a stranger in.", c: "All imports are checked before the first instruction runs, and one missing function is enough to stop everything. So you know beforehand what a module could ever call. Read that list before you run it." },
      trap: { e: "The guest reached for something outside the room and had to stop at once. Nobody had to watch: the walls do that by themselves. The family's own things were never touched.", c: "The module asked for a cell outside its memory and was stopped at once. Every access is checked, whoever wrote the code. The page's own data was never touched." },
      leak: { e: "The room stayed closed, and still a copy got out, through a bell that was connected. A closed room is only as safe as its bells. So connect only what the job really needs.", c: "The sandbox held, and still the photo got out, through a function that the host handed in. A sandbox is only as safe as its imports. So hand in only what the job really needs." },
      ok: { e: "A guest in this room can do only two things: work on their own table, and ring the bells you connected. All they change in the house goes through a bell that you chose.", c: "On its own, a module can only calculate and use its own memory. To change anything on the page, it has to call a function that the host gave it. So the host decides what a module can reach." },
    })[kind(inp)],
    quiz: { q: { e: "A stranger works in your closed room. You put an unlocked phone in there, so that they can call you. Who can they call now?", c: "For saving photos, the host gives an unknown module the function <code>post(url, data)</code>. Nothing checks the address. Where can the module send data now?" },
      opts: [{ e: "Nobody, the room is still closed", c: "Nowhere, a sandbox has no network" }, { e: "Anybody they like", c: "To any address it likes" }, { e: "Only you, that's what it's for", c: "Only to where photos are saved" }], a: 1,
      why: { e: "What you meant the phone for doesn't matter. The stranger can do everything that the phone can do. A bell that only calls you would do the same job, and nothing else.", c: "What you meant the function for doesn't matter. The module can do everything that the function can do. One that only saves photos, such as <code>save_photo(data)</code>, would do the same job, and nothing else." } },
    start: { who: "c", n: 4, give: { show: "real", beep: "off", send: "off" } },
    turn: { inp: { who: "odd", n: 4, give: { show: "real", beep: "off", send: "real" } }, e: "Now Max, a stranger, does the same job, and he also gets the bell to the post box. What leaves the room?", c: "Now an unknown module does the same job, and it also gets send(). What leaves the sandbox?" },
    inputs: [
      { k: "who", n: { e: "Guest", c: "Module" }, t: "pick", opts: Object.keys(G).map(k => [k, G[k].n]) },
      { k: "n", n: { e: "To brighten", c: "n: pixels to brighten" }, t: "range", min: 1, max: 6, fmt: (v, code) => code ? v + " px" : sq(v) },
    ],
    tries: [
      { n: { e: "Take the bell away", c: "Import missing" }, inp: { who: "c", n: 4, give: { show: "off", beep: "off", send: "off" } } },
      { n: { e: "Ben, with a dead bell for the gong", c: "Rust, with a stub for beep" }, inp: { who: "rust", n: 2, give: { show: "real", beep: "fake", send: "off" } } },
      { n: { e: "Max, without the post box", c: "The unknown module, without send" }, inp: { who: "odd", n: 4, give: { show: "real", beep: "off", send: "off" } } },
    ],
    random(r) { const p = a => a[Math.floor(r() * a.length)]; return { who: p(Object.keys(G)), n: 1 + Math.floor(r() * 5), give: { show: r() < .85 ? "real" : "off", beep: p(["off", "real"]), send: p(["off", "real", "fake"]) } }; },
    hint: { e: "Press a thing at the top to change its bell: none, a connected one, or a dead one that does nothing. Press a square to let the guest work up to there.", c: "Press a function: not given, given, or a stub that does nothing. Press a memory cell to set n." },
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
      add([2], s, `${who === "odd" ? "Max, a stranger," : g.e} stands at the door and shows a list of what the work needs: <b>${need.length > 1 ? "bells" : "a bell"} to ${and(need.map(f => "the " + H[f][0].toLowerCase()))}.</b> Nothing has begun yet.`, `The module says which functions it needs: ${need.map(cd).join(" and ")}. ${who === "odd" ? "Nobody knows who wrote it." : `It was compiled ${g.c}, but this list and the instructions look the same for every language.`}`);
      const miss = need.find(f => !ok(inp, f)); s.checked = true;
      const real = need.indexOf(miss);
      const at = need.slice(0, miss ? real + 1 : need.length).flatMap(() => [2, 3]);
      if (miss) {
        s.miss = miss; s.res = `LinkError: ${miss} is missing`;
        add([...at.slice(1), 4], s, `The bell for the ${H[miss][0].toLowerCase()} isn't connected. So ${g.e} <b>doesn't even start</b>: the work would get stuck in the middle.`, `${cd(miss)} isn't in ${cd("imports")}. The module can't be linked, so <b>not one instruction</b> runs.`,
          ask({ e: `The bell for the ${H[miss][0].toLowerCase()} is on the list, but it isn't connected. When does that become a problem?`, c: `The module needs ${cd(miss)}, but the host doesn't give it. When does that fail?` }, [{ e: "When the guest wants to ring it", c: "At the moment it's called" }, { e: "Before the work begins", c: "Before the first instruction runs" }, { e: "Never, the guest finds another way out", c: "Never, the module finds another way" }], 1, { e: "The whole list is checked at the door. So you know beforehand everything a guest could ever ask for.", c: "All imports are named up front and checked when the module is linked. So the host sees beforehand what it could ever ask for." }));
        s.end = true;
        add(null, s, who === "odd" && miss === "send" ? "Why would a photo helper need the post box? <b>The list was the warning.</b>" : `The photo is untouched, because the work never began. Without that bell, ${g.e} can't do the job.`, who === "odd" && miss === "send" ? `Why would a photo filter need ${cd("send")}? <b>The import list shows it.</b>` : `Memory is untouched, because nothing ran. Without ${cd(miss + "()")}, the module can't start.`);
        return [s.res, s.mem, page()];
      }
      const extra = F.filter(f => ok(inp, f) && !need.includes(f));
      add([...at.slice(1), 5], s, `Every bell on the list is there, so the guest goes in and the door closes. ${extra.length ? "Bells that aren't on the list don't matter: the guest never rings them." : "The photo already lies on the table in there."}`, `Every import is there, so the module can start with an empty ${cd("stack")}. ${extra.length ? `It never asked for ${cd(extra[0])}, so it can't use it either.` : "The host has copied the photo into the module's memory."}`);
      const trap = i => {
        s.trap = true; s.at = i; s.op = "load " + i; s.res = "trap: out of bounds"; s.bell = "";
        add([6, 7, 8], s, `There is no such square on the table. ${g.e} can't reach through the wall, so <b>all work stops at once</b>.`, `Address ${i} is outside the ${s.mem.length} cells of ${cd("memory")}. The check stops the module at once: that's a <b>trap</b>.`,
          ask({ e: `The guest should now take square ${i}. But the table ends after square 3, and behind the wall lies the family's diary. What happens?`, c: `Next comes ${cd("load " + i)}, but memory ends at 3. The page's own data lies outside. What happens?` }, [{ e: "The guest reads a bit of the diary", c: "It reads whatever lies there" }, { e: "The guest gets a 0 and carries on", c: "It gets 0 and goes on" }, { e: "The guest has to stop", c: "The module is stopped" }], 2, { e: "The room has walls. A mistake inside stays inside, and the family notices at once.", c: "Every access is checked against the size of the memory. Plain C might have read the neighbour's data without a word." }));
        s.end = true;
        add(null, s, `The diary was never in danger, and the family's day goes on. But no photo reached the picture wall.`, `The page goes on and can catch the error. ${s.made ? "The changed pixels are still in memory, but" : "But"} ${cd("show")} was never called.`);
        return [s.res, s.mem, page()];
      };
      for (let i = 0; i < n; i++) {
        if (i >= s.mem.length) return trap(i);
        s.at = i; const v = s.mem[i];
        if (i === 0) {
          s.op = "load 0"; s.stack = [v]; add([6, 7, 9, 10], s, `${g.e} takes the first number into one hand. It's ${v}, quite dark: a higher number is brighter.`, `${cd("load 0")} copies cell 0 from memory onto the stack. That's where the next instructions find their numbers.`);
          s.op = "const " + ADD; s.stack = [v, ADD]; add([6, 7, 9, 11, 12], s, `And ${ADD} into the other hand: that's how much brighter the square should get.`, `${cd("const " + ADD)} puts a fixed number on top. Now everything the next instruction needs is there.`);
          s.op = "add"; s.stack = [v + ADD]; add([6, 7, 9, 11, 13, 14], s, "Two numbers become one. For this kind of work nobody has to be asked, so it goes fast.", `${cd("add")} takes both numbers off and puts their sum back. Browsers turn such instructions into machine code, so they run at nearly full speed.`,
            ask({ e: `${v} in one hand, ${ADD} in the other. Now they are added up. What does ${g.e} hold after that?`, c: `The stack is ${cd(`[${v}, ${ADD}]`)}. What is on it after ${cd("add")}?` }, [{ e: `Three numbers: ${v}, ${ADD} and ${v + ADD}`, c: `[${v}, ${ADD}, ${v + ADD}]` }, { e: `Only ${v + ADD}`, c: `[${v + ADD}]` }, { e: `${v} and ${v + ADD}`, c: `[${v}, ${v + ADD}]` }], 1, { e: "The two old numbers were used up to make the new one.", c: "add takes its two numbers off the stack and leaves only the result. That's what a stack machine does." }));
          s.op = "store 0"; s.stack = []; s.mem[0] = v + ADD; s.made = 1; add([6, 7, 9, 11, 13, 15, 16], s, "The new number goes back on the table, and both hands are free again.", `${cd("store 0")} takes the result off the stack and writes it to cell 0. The stack is empty again.`);
        } else {
          s.op = "store " + i; s.mem[i] = v + ADD; s.made = i + 1;
          add([6, 7, 9, 10, 11, 12, 13, 14, 15, 16], s, i === 1 ? "The same four moves for the next square. Nobody outside is needed for any of them." : i === s.mem.length - 1 && n > i + 1 ? `Now every square on the table is done. But you asked for ${n}, so the guest goes on.` : i === n - 1 ? `That was the last one. But so far the family has seen nothing of it.` : "And the next one. The guest can do this as often as needed without ringing once.",
            i === 1 ? `The same four instructions for cell ${i}. All of it stays inside the module, without a single call to the page.` : i === s.mem.length - 1 && n > i + 1 ? `Cell ${i} is the last one in ${cd("memory")}. But n is ${n}, so the loop goes on.` : i === n - 1 ? `Cell ${i} is done, and so is the loop. The page itself hasn't changed yet.` : `Cell ${i} too: ${v} + ${ADD}. No call to the host, so nothing slows it down.`,
            i === 1 ? ask({ e: `One square is finished. How often does ${g.e} have to ring while brightening the others?`, c: "One cell is done. How many calls to the page do the other cells need?" }, [{ e: "Once for every square", c: "One for each cell" }, { e: "Once for every number picked up", c: "One for each load and store" }, { e: "Not at all", c: "None" }], 2, { e: "Everything needed for this lies on the table. That's what makes this guest so quick.", c: "load, add and store only touch the module's own memory and stack. Crossing to JavaScript costs time, so it's good to avoid it." }) : null);
        }
      }
      s.at = -1;
      for (const f of need) {
        const fake = inp.give[f] === "fake"; s.op = "call " + f; s.bell = f; s.calls++;
        const q = f === "show" && !fake ? ask({ e: "The work is done, but the photo is still in the closed room. How does it get onto the picture wall?", c: "The pixels are ready in the module's memory. How do they get onto the page?" }, [{ e: `${g.e} walks over and hangs it up`, c: "The module draws on the page itself" }, { e: `${g.e} rings, and somebody in the house does it`, c: "It calls a function that the host gave it" }, { e: "It shows up there by itself", c: "The page shows module memory on its own" }], 1, { e: "The guest can only ring. What happens then is up to the family.", c: "WebAssembly has no instruction for changing the page. It calls an import, and JavaScript does the rest." }) : null;
        if (!fake) s.log.push(f === "show" ? "show " + s.mem.join(" ") : f);
        add([6, 7, 9, 11, 13, 15, 17, 18], s, fake ? `${g.e} rings for the ${H[f][0].toLowerCase()}. But that's a <b>dead bell</b>: it isn't tied to anything, so nothing happens in the house.` : f === "send" ? "Max rings again, and <b>a copy of the photo leaves the house</b>. Nothing is broken: this bell is connected, so it works." : f === "show" ? `${g.e} rings, and somebody in the house hangs the photo on the picture wall. <b>The family does it</b>, not the guest.` : `${g.e} rings again, and the gong tells everyone that the photo is ready.`,
          fake ? `The module calls ${cd(f)} and gets a <b>stub</b>: it returns at once and does nothing. The module isn't told.` : f === "send" ? `${cd("send")} runs with <b>the host's rights</b>, so the photo is gone. The sandbox held; it was the host who handed this in.` : f === "show" ? `${cd("call show")} leaves the module. The function is the host's own JavaScript, and <b>that</b> changes the page.` : `${cd("call beep")} is one more trip to the host. Each such crossing costs a little, so good modules cross rarely.`, q);
      }
      s.op = ""; s.bell = ""; s.res = "done"; s.end = true;
      const leak = s.log.includes("send");
      add([6, 19], s, leak ? "Max is done, and a copy of the photo is out of the house. The walls held, but <b>you chose the bells</b>." : who === "odd" ? "Max is done and never noticed that the post box bell was dead. The photo stayed in the house." : `Done. ${s.calls === 1 ? "One ring" : s.calls + " rings"} for ${sq(n)}. All the rest happened inside the room, at the guest's own table.`, leak ? `The module is done, and a copy of the photo has left the page. The sandbox held, but <b>the host handed in</b> ${cd("send()")}.` : who === "odd" ? "The module ran to the end, with a stub in place of the risky function. Nothing left the page." : `Done, with ${s.calls === 1 ? "1 call" : s.calls + " calls"} to the host. All the rest happened in the module's own memory.`);
      return [s.res, s.mem, page()];
    },
    draw(s, { inp, code }) {
      const g = G[inp.who], word = f => ({ off: code ? "not given" : "no bell", real: code ? "given" : "connected", fake: code ? "stub" : "dead bell" })[inp.give[f]];
      const went = f => s.log.some(x => x.split(" ")[0] === f), said = x => code ? x.split(" ")[0] + "()" : H[x.split(" ")[0]][1];
      // the house at the top and on the right, the closed room on the left. All that the guest can reach lies inside its walls
      const T = 48, TOP = 96, M = 140, B = 200, LOW = 262, WALL = 222, inside = s.checked && !s.miss, gx = !inside ? 262 : code ? 180 : 192, ix = f => 60 + 120 * F.indexOf(f), fake = inp.give[s.bell] === "fake";
      const pic = code ? { show: "browser", beep: "megaphone", send: "server" } : { show: went("show") ? "photo" : "frame", beep: "bell", send: "post" }, after = { show: "photo is up", beep: "has sounded", send: "copy is gone" };
      const things = F.map(f => ({ k: f, x: ix(f), y: T, pic: pic[f], pw: 36, lab: "top", v: code ? f + "()" : H[f][0], sub: went(f) ? code ? "called" : after[f] : word(f), tap: "f" + f, lbl: `${code ? f : H[f][0]}: ${word(f)}. Press to change`, cls: f === s.miss ? "bad" : f === s.bell && !fake ? "on" : f === "send" && went(f) ? "bad" : inp.give[f] === "real" ? "seen" : inp.give[f] === "fake" ? "wait" : "" }));
      const cells = [...s.mem.map((v, i) => ({ k: "m" + i, x: 34 + 48 * i, y: B, box: true, bw: 40, v, sub: String(i), tap: "n" + (i + 1), lbl: `${code ? "Set n to" : "Work up to square"} ${code ? i + 1 : i}`, cls: i === s.at ? "on" : i < s.made ? "seen" : i < inp.n ? "" : "dim" })),
        ...[4, 5].map(i => ({ k: "m" + i, x: 262 + 48 * (i - 4), y: B, ...(code ? { box: true, bw: 40, v: "?" } : { pic: i === 4 ? "notebook" : "key", pw: 36, v: i === 4 ? "diary" : "key" }), sub: String(i), tap: "n" + (i + 1), lbl: `${code ? "Outside the memory. Set n to" : "Behind the wall. Work up to square"} ${code ? i + 1 : i}`, cls: s.trap && i === s.at ? "bad" : "" }))];
      const hold = code ? [{ k: "hold", x: 52, y: M, box: true, bw: 82, v: `[${s.stack.join(", ")}]`, sub: "stack", cls: s.stack.length ? "seen" : "" }] : [0, 1].map(i => ({ k: "hold" + i, x: 32 + 42 * i, y: M, box: true, bw: 36, v: s.stack[i] ?? "", sub: "hand", cls: i < s.stack.length ? "seen" : "" }));
      // a ring stops below the thing it's meant for, and one from a dead bell gets no further than the wall. "aim" is an invisible point
      const py = !fake ? 79 : s.bell === "send" ? 106 : TOP, tx = s.bell ? gx + (ix(s.bell) - gx) * (M - py) / (M - T) : 0, far = 1 + 13 / Math.hypot(tx - gx, py - M), P = (k, x, y) => ({ k, x, y, hide: true });
      return [
        { t: "graph", h: 272, mw: 540, can: code ? "Press a function or a memory cell" : "Press a thing at the top or a square", cap: code ? "The lines lead to the module's imports" : "The lines lead to what's on the guest's list", alt: code ? "At the top the functions of the page. Below them the sandbox with a stack and a memory of four cells. Cells 4 and 5 lie outside" : "At the top three things in the house. Below them the closed room with the photo on the table. Behind its wall lie the family's diary and a key",
          nodes: [...things, { k: "guest", x: gx, y: M, ...(code ? { box: true, bw: 66 } : { pic: { c: "woman", rust: "man", odd: "person" }[inp.who], pw: 42, lab: inside ? "left" : "right" }), v: code ? "module" : g.e, sub: code ? s.miss ? "not linked" : s.op || g.c : s.miss ? "can't start" : s.trap ? "has to stop" : s.bell ? "rings" : s.op ? "at work" : s.end ? "is done" : inside ? "in the room" : "at the door", cls: s.miss || s.trap ? "bad" : s.op ? "on" : s.end ? "ok" : "" },
            ...hold, ...cells, P("c1", 4, TOP), P("c5", 108, TOP), P("c2", WALL, TOP), P("c3", WALL, LOW), P("c4", 4, LOW), ...[["t", 106, 246], ["o", 286, code ? 246 : 169]].flatMap(([k, x, y]) => [P(k + 1, x - .5, y), P(k + 2, x + .5, y)]), ...(s.bell ? [P("aim", gx + (tx - gx) * far, M + (py - M) * far)] : [])],
          // the right wall has the door: open until the list has been checked
          edges: [["c1", "c5", code ? "sandbox" : "closed room"], ["c5", "c2"], ["c2", "c3"], ["c4", "c3"], ["c1", "c4"], ["t1", "t2", code ? "memory" : "photo on the table"], ["o1", "o2", code ? "the page" : "the house"]].map(([a, b, v]) => ({ a, b, v, cls: a !== "c2" ? "" : s.trap ? "on" : inside ? "" : "dim" })).concat(
            g.need.map(f => ({ a: "guest", b: f, cls: f === s.miss ? "bad" : inp.give[f] === "fake" ? "wait" : f === s.bell ? "on" : "" }))),
          msgs: s.bell ? [{ k: "c" + s.calls, a: "guest", b: "aim", v: code ? "call" : "ring", cls: "on" }] : [] },
        { t: "vars", more: true, items: [[code ? "instruction" : "Doing", s.op ? (code ? s.op : s.trap ? "reaching for " + s.at : s.bell ? "ringing" : s.stack.length === 2 ? "adding " + ADD : s.op[0] === "s" ? "putting back" : s.op === "add" ? "now it's " + s.stack[0] : "taking it") : (code ? "none" : "nothing"), s.op ? "on" : ""], [code ? "stack" : "In the hands", code ? `[${s.stack.join(", ")}]` : s.stack.join(" and ") || "nothing"]] },
        { t: "list", more: true, kind: "plain", cap: code ? "What happened in the page" : "What happened in the house", items: s.log.map((x, i) => ({ k: "l" + i, v: said(x), sub: x.includes(" ") ? x.slice(5) : undefined, cls: x === "send" ? "bad" : "ok" })), empty: "nothing" },
      ];
    },
    tap(k, s, inp) { if (k[0] === "f") { const f = k.slice(1); inp.give = { ...inp.give, [f]: NEXT[inp.give[f]] }; } else inp.n = +k.slice(1); return { inp }; },
    goals: [
      { n: { e: "Let Max, a stranger, finish the whole photo, but no copy may leave the house", c: "Let the unknown module finish all 4 pixels without anything being sent" }, hint: { e: "Max doesn't start if a bell on his list is missing. But must that bell be tied to anything?", c: "The module doesn't start without all its imports. But must send() do anything?" }, how: { e: "The post box bell is there, so Max starts. But it's a dead bell: he rings it, nothing happens, and the photo stays in the house.", c: "send() is handed in, so the module starts. But it's a stub, a function that does nothing, so no copy leaves the page." }, ok: x => x.end && x.inp.who === "odd" && x.inp.n === 4 && x.result[0] === "done" && x.result[2].some(l => l.startsWith("show")) && !x.result[2].includes("send"), by: { inp: { who: "odd", n: 4, give: { show: "real", beep: "off", send: "fake" } } } },
      { n: { e: "Make the guest stop in the middle of the work", c: "Cause a trap after the module has changed some pixels" }, hint: { e: "There are only four squares on the table. What if you ask for more?", c: "Memory has only four cells. What if you ask for more pixels?" }, how: { e: "You asked for five squares. Four get brighter, then there is no fifth one. The guest can't reach through the wall, so the work stops there.", c: "You asked for five pixels. Four are changed, then load 4 is outside the memory. The check stops the module: that's a trap." }, ok: x => x.end && x.s.trap && x.s.made > 0, by: { inp: { who: "c", n: 5, give: { show: "real", beep: "off", send: "off" } } } },
      { n: { e: "Ben finishes and the gong sounds, but the picture wall stays empty", c: "The Rust module finishes and beeps, but the page shows nothing" }, hint: { e: "Ben needs both bells on his list before he starts. Which one may be dead?", c: "The Rust module needs both imports before it starts. Which one may be a stub?" }, how: { e: "The bell to the picture wall is there, but dead. So Ben finishes and rings both: only the gong sounds, and no photo goes up.", c: "show() is a stub that does nothing, and beep() is real. So the module runs to the end, and the page stays as it was." }, ok: x => x.end && x.inp.who === "rust" && x.result[0] === "done" && x.result[2].join() === "beep", by: { inp: { who: "rust", n: 4, give: { show: "fake", beep: "real", send: "off" } } } },
    ],
    think: ["<b>Start with nothing and hand in only what's needed.</b> That's safer than allowing everything and forbidding a few things.", "Before you run a stranger's program, read what it asks for. A filter that wants to send something is a warning.", "Keep the heavy counting inside, and cross to the outside rarely, with a lot at once."],
    life: ["The Python exercises in this course: the program that runs Python was itself compiled to WebAssembly, so it works inside your browser tab.", "Figma and the web version of Photoshop use it to run big C++ programs in a web page.", "Some companies let customers' own code run on their servers this way, each piece in its own sandbox."],
    map: [["The guest", "A module, compiled from C, Rust and other languages"], ["The closed room", "The sandbox"], ["The table with four squares", "The module's own linear memory"], ["The two hands", "The stack"], ["The list at the door", "The module's imports, checked before it starts"], ["A bell that you connect", "A function that the host gives to the module"], ["A dead bell that does nothing", "A stub"], ["Reaching for a square that isn't there", "A trap: out of bounds"]],
    limit: "This is a tiny model. A real module's memory counts bytes and comes in pages of 64 KB, it has real loops and numbers of fixed size, and browsers turn it into machine code. And a guest inside a sandbox can still give wrong answers or take for ever.",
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
