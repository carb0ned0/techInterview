// ==== pydeep.decorators ====
// Decorators: desks in front of a baker. The question passes them on the way in, the answer passes them again on the way out.
(() => {
  const ALL = ["log", "cache", "delivery"], NAME = { log: "Notebook desk", cache: "Memory desk", delivery: "Delivery desk" }, PIC = { log: "notebook", cache: "brain", delivery: "truck", customer: "person", baker: "cook" }, low = k => "the " + NAME[k].toLowerCase(), Low = k => "The " + NAME[k].toLowerCase();
  const layers = inp => inp.order.filter(k => inp.use.includes(k)), nums = L => Array.isArray(L) && L.length > 0 && L.length <= 4 && L.every(n => Number.isInteger(n) && n > 0 && n <= 20);
  const none = "None", times = n => n === 1 ? "once" : n === 2 ? "twice" : n + " times", c = x => `<code>${x}</code>`, party = n => n === 1 ? "1 guest" : n + " guests";
  const PARTS = {
    log: back => ["def log(fn):", "    def wrapper(n):", '        print("in", n)', "        result = fn(n)", '        print("out", result)', ...(back ? ["        return result"] : []), "    return wrapper", ""],
    cache: () => ["def cache(fn):", "    saved = {}", "    def wrapper(n):", "        if n not in saved:", "            saved[n] = fn(n)", "        return saved[n]", "    return wrapper", ""],
    delivery: () => ["def delivery(fn):", "    def wrapper(n):", "        return fn(n) + 5", "    return wrapper", ""],
  };
  // the code, and the line on which each part begins
  const source = inp => { const L = [], at = {}; for (const k of ALL) if (inp.use.includes(k)) { at[k] = L.length + 1; L.push(...PARTS[k](inp.back === "yes")); } for (const k of layers(inp)) { at["@" + k] = L.length + 1; L.push("@" + k); } at.price = L.length + 1; L.push("def price(n):", "    return 3 * n"); return { code: L.join("\n"), at }; };
  const three = (right, pool) => { const o = [right, ...pool.filter(x => x !== right)].slice(0, 3).sort((a, b) => ["customer", "baker", ...ALL].indexOf(a) - ["customer", "baker", ...ALL].indexOf(b)); return { opts: o.map(k => k === "customer" ? { e: "The customer", c: "The caller" } : k === "baker" ? { e: "The baker", c: "price" } : { e: Low(k), c: k + "'s wrapper" }), a: o.indexOf(right) }; };
  PLAY({
    id: "pydeep.decorators",
    name: { e: "Desks in front of the baker", c: "Decorators: wrappers around price()" },
    story: { e: "A baker says what a cake costs: 3 coins for each guest. Each desk in front of the baker does one small extra job.", c: `${c("price")} is a plain function. Each decorator takes a function and returns a ${c("wrapper")} that calls it.` },
    aim: { e: "See how extra jobs can be added around a baker who doesn't change at all.", c: "See how extra code can run around a function while the function itself stays the same." },
    link: { e: "The baker is the function, and each desk is a wrapper around it. A decorator puts a desk up. A call passes the desks on the way in, and its result on the way out.", c: "<code>@log</code> means <code>price = log(price)</code>: the name now stands for a wrapper. A call goes from the outside in, and the result comes from the inside out." },
    task: { e: "Find out what each desk does with the question, and what it does with the answer.", c: "Find out what each wrapper does before the inner call, and what it does after it." },
    press: { e: "Press a desk to move it to the front. The front one moves next to the baker.", c: `Press a wrapper to move it to the outside. The outermost one moves next to ${c("price")}.` },
    watch: { e: "How far each question gets, and what each desk does with the answer on its way back.", c: "How far each call gets, and what each wrapper does with the result on its way back." },
    got: inp => inp.back === "no" ? { e: "The baker did the work, but one desk didn't pass the answer on, so everyone further out got nothing. Each desk must hand the answer on, even if its own job is only to write things down.", c: `A wrapper without ${c("return result")} gives back ${c("None")}, so the real result is lost for everyone outside it. Each wrapper must return a result, even if its own job is only to print.` }
      : inp.use.includes("cache") && layers(inp).length > 1 ? { e: "The desks add small jobs around the baker, who doesn't change at all. A question goes in past them, and its answer comes out in the opposite order. If a desk knows the answer already, nobody behind it is asked.", c: `Each ${c("@")} line adds a wrapper around ${c("price")}, whose own code stays the same. A call goes from the outermost wrapper in, and the result comes back out. If ${c("cache")} has the result, nothing inside it runs.` }
        : { e: "Each desk adds a small job around the baker, who doesn't change at all. It sees every question before the baker does, and every answer before the customer does.", c: `An ${c("@")} line replaces ${c("price")} by a wrapper around the original. So extra code can run before and after it, and the original stays as it was. The wrapper is a closure: it remembers ${c("fn")}.` },
    quiz: { q: { e: "The baker says 10 coins. The desk next to the baker adds 5. The desk in front of that one doubles the number it gets. What does the customer hear?", c: `${c("@double")} stands above ${c("@add5")}. The first doubles a result, the second adds 5. ${c("price")} itself returns 10. What does the caller get?` },
      opts: ["25", "30", "10"], a: 1,
      why: { e: "The answer comes from the inside out. First 10 becomes 15, then 15 is doubled to 30. With the two desks swapped, the customer would hear 25.", c: `The result comes from the inside out: ${c("add5")} gets 10 and returns 15, then ${c("double")} returns 30. With the two lines swapped, the caller would get 25.` } },
    start: { order: ["cache", "log", "delivery"], use: ["log", "cache", "delivery"], calls: [4, 4], back: "yes" },
    inputs: [
      { k: "use", n: { e: "Desks", c: "Decorators" }, t: "many", opts: ALL.map(k => [k, { e: NAME[k], c: "@" + k }]) },
      { k: "calls", n: { e: "Guests at each party", c: "Calls: price(n) for each n" }, t: "list", max: 14 },
      { k: "back", n: { e: "Notebook desk", c: "log ends with" }, t: "pick", opts: [["yes", { e: "passes it on", c: "return result" }], ["no", { e: "forgets to", c: "no return" }]] },
    ],
    fix: (n, key) => n.back === "no" && !n.use.includes("log") ? (key === "back" ? { ...n, use: ALL.filter(k => k === "log" || n.use.includes(k)) } : { ...n, back: "yes" }) : n,   // only a notebook desk can forget
    check: n => !n.use.length ? "Keep at least one desk. Without any, there is only the baker, as before." : !nums(n.calls) ? "Give 1 to 4 whole numbers from 1 to 20, for example 4, 4." : "",
    turn: { inp: { order: ["delivery", "cache", "log"], use: ["cache", "delivery"], calls: [6, 6], back: "yes" }, e: "Two desks this time, in another order, and bigger parties. Who hears the baker's answer first?", c: "Two wrappers this time, in another order. Who gets the result of <code>price</code> first?" },
    tries: [
      { n: { e: "Notebook desk in front", c: "@log on top" }, inp: { order: ["log", "cache", "delivery"], use: ALL, calls: [4, 4], back: "yes" } },
      { n: { e: "Just the notebook", c: "Only @log" }, inp: { order: ALL, use: ["log"], calls: [2, 6], back: "yes" } },
      { n: { e: "A desk forgets the answer", c: "Forgotten return" }, inp: { order: ["cache", "log", "delivery"], use: ["log", "cache"], calls: [4, 4], back: "no" } },
    ],
    random(r) { const o = ALL.map(k => [r(), k]).sort((a, b) => a[0] - b[0]).map(x => x[1]), u = ALL.filter(() => r() < .75), use = u.length ? u : ["log"]; return { order: o, use, calls: Array.from({ length: 2 + Math.floor(r() * 2) }, () => [2, 4, 6][Math.floor(r() * 3)]), back: use.includes("log") && r() < .2 ? "no" : "yes" }; },
    hint: { e: "Press a desk in the picture: it moves to the front. The front one moves next to the baker. Do it on the last step to compare at once.", c: `Press a wrapper in the picture to move it to the outside. The outermost one moves next to ${c("price")}. Do it on the last step to compare at once.` },
    code: inp => source(inp).code,
    run(inp, add) {
      const L = layers(inp), { at } = source(inp), N = L.length, back = inp.back === "yes", s = { up: 0, now: "", down: {}, ups: {}, notes: [], saved: [], asked: 0, heard: [], q: null, end: false };
      const l = (k, ...n) => n.map(x => at[k] + x), front = L[0], last = L[N - 1];
      add([...L.map(k => at["@" + k]), at.price], s, `At first, the baker stands alone. ${["", "One desk is", "Two desks are", "Three desks are"][N]} about to be put in front.`, `Python reads the ${c("@")} ${N === 1 ? "line" : "lines"} first, then makes the function ${c("price")}. Nothing is wrapped yet.`);
      for (let j = N - 1; j >= 0; j--) {
        const k = L[j], inner = j === N - 1 ? "price" : L[j + 1] + "'s wrapper"; s.up++; s.now = k;
        const ask = j === N - 1 && N > 1 ? { q: { e: "Which desk is put up first?", c: `Which decorator is applied first?` }, opts: [{ e: `The one furthest from the baker`, c: `@${front}, the top line` }, { e: "The one right in front of the baker", c: `@${last}, the line nearest to def` }], a: 1, why: { e: "You build from the inside out: first the desk next to the baker, then one in front of that.", c: `The lines mean price = ${L.join("(")}(price${")".repeat(N)}. The innermost call runs first.` } } : null;
        add(k === "cache" ? l(k, 1, 2, 6) : k === "log" ? l(k, 1, back ? 6 : 5) : l(k, 1, 3), s, `${j === N - 1 ? `${Low(k)} goes right in front of the baker.` : `${Low(k)} goes in front of ${low(L[j + 1])}.`} ${k === "log" ? "It writes down what goes in and what comes out." : k === "cache" ? "It remembers old answers, so it doesn't have to ask twice." : "It adds 5 coins to each answer that comes past."}`,
          `${c(`${k}(fn)`)} gets ${c(inner)} as ${c("fn")} and returns a new function. ${k === "cache" ? `The wrapper is a closure: it keeps ${c("fn")} and ${c("saved")} alive after ${c("cache")} has ended.` : j ? `The wrapper is a closure: it remembers its ${c("fn")}.` : `From now on the name ${c("price")} means this wrapper.`}`, ask);
      }
      const saved = new Map(); let crashed = false, asks = 0;
      for (let t = 0; t < inp.calls.length && !crashed; t++) {
        const n = inp.calls[t]; let j = 0, v, first = true; s.down = {}; s.ups = {}; s.q = n;
        const hit = L.includes("cache") && saved.has(n), cut = L.indexOf("cache"), noted = L.includes("log") && !(hit && cut < L.indexOf("log"));
        const askRep = hit && L.includes("log") && asks < 1 ? (asks++, { q: { e: `The next customer asks for ${party(n)} too, like someone before. What does the notebook desk write this time?`, c: `price(${n}) is called again. What does log print this time?` }, opts: [{ e: "The question and the answer", c: "Both lines, in and out" }, { e: "Only the answer", c: "Only the out line" }, { e: "Nothing at all", c: "Nothing" }], a: noted ? 0 : 2, why: noted ? { e: "The notebook desk stands in front of the memory desk, so everybody has to pass it.", c: "log is outside cache, so its wrapper runs on every call. Only the inner part is skipped." } : { e: "The memory desk knows the answer already. The question never gets as far as the notebook desk.", c: "cache is outside log. It has the result, so it never calls the wrapper inside it." } })
          : hit && asks < 1 ? (asks++, { q: { e: `The next customer asks for ${party(n)} too, like someone before. Is the baker asked again?`, c: `price(${n}) is called again. Does the original price run again?` }, opts: [{ e: "Yes, for each customer", c: "Yes, on every call" }, { e: "No, a desk knows the answer", c: "No, a wrapper has the result" }], a: 1, why: { e: "The memory desk has kept the answer. So the question goes no further than that desk.", c: "cache has stored the result, so it returns it and never calls its fn." } }) : null;
        // inwards
        for (; j < N; j++) {
          const k = L[j], who = first ? (t ? "The next customer" : "A customer") : "", s0 = first ? `${who} asks for a cake for ${party(n)}. ` : ""; s.now = k; s.down[j] = n;
          if (k === "log") s.notes.push({ e: "in: " + n, c: "in " + n, io: "in", n });
          if (k === "cache" && saved.has(n)) {
            v = saved.get(n); add(l(k, 3, 5), s, `${s0}${Low(k)} remembers this one: ${v === none ? "nothing" : v}. The question goes no further, so ${j === N - 1 ? "the baker isn't disturbed" : "nobody behind this desk hears about it"}.`, `${first ? `${c(`price(${n})`)} calls the outermost wrapper. ` : ""}${c(n)} is in ${c("saved")}, so ${c("fn")} is not called. Everything inside this wrapper is skipped.`, first ? askRep : null); first = false; break;
          }
          add(k === "log" ? l(k, 2, 3) : k === "cache" ? l(k, 3, 4) : l(k, 2), s, s0 + (k === "log" ? `${Low(k)} writes the question down, then passes it on.` : k === "cache" ? `${Low(k)} doesn't know this answer yet, so it has to ask ${j === N - 1 ? "the baker" : "further in"}.` : `${Low(k)} can't do anything yet: it needs the answer first. So it passes the question on.`),
            `${first ? `${c(`price(${n})`)} calls the outermost wrapper, not the original function. ` : ""}${k === "log" ? `It prints first, then waits in the line ${c("result = fn(n)")}.` : k === "cache" ? `${c(n)} is not in ${c("saved")}, so it calls ${c("fn(n)")} and waits.` : `Before it can add 5, it has to call ${c("fn(n)")} and wait for the result.`}`, first ? askRep : null); first = false;
        }
        if (j === N) {
          s.now = "baker"; s.asked++; s.down[N] = n; v = 3 * n;
          add(l("price", 1), s, `The question reaches the baker${s.asked > 1 ? " again, because no desk had the answer" : ", who doesn't know that there are desks"}. It's 3 coins for each guest, so ${v}.`, `${s.asked > 1 ? `The original ${c("price")} runs again and returns ${c(v)}, because no wrapper had this result.` : `At last the original ${c("price")} runs and returns ${c(v)}. Its own code knows nothing about the wrappers.`}`);
        } else { s.stopAt = j; }
        // outwards
        for (let i = j === N ? N - 1 : j - 1; i >= 0; i--) {
          const k = L[i], from = v, q3 = j === N && i === N - 1 && t === 0 && N > 1 ? { q: { e: `The baker says ${v}. Who hears it first?`, c: `price returns ${v}. Who receives it first?` }, ...three(k, ["customer", front]), why: { e: "The answer goes back the way the question came. The desk that asked last hears it first.", c: "A return value goes to whoever made the call. That is the innermost wrapper." } } : null;
          s.now = k; s.ups[i + 1] = v;
          if (k === "delivery") {
            if (v === none) { crashed = true; s.ups[i + 1] = none; s.heard.push("error"); s.crash = i; add(l(k, 2), s, `${Low(k)} gets no number, and you can't add 5 to nothing. Everything stops here.`, `${c("fn(n)")} gave back ${c(none)}, because ${c("log")} never returns its result. ${c("None + 5")} raises a ${c("TypeError")}.`, q3); break; }
            v += 5; add(l(k, 2), s, `Now ${low(k)} has a number to work with. It adds 5 coins for bringing the cake: ${v}.`, `${c("fn(n)")} is done and gave ${from}. The wrapper returns ${c(`${from} + 5`)}, so everyone further out sees ${c(v)}.`, q3);
          } else if (k === "log") {
            s.notes.push({ e: "out: " + (v === none ? "nothing" : v), c: "out " + v, io: "out", v }); if (!back) v = none;
            add(l(k, 3, 4, ...(back ? [5] : [])), s, back ? `${Low(k)} writes down ${from}, and passes the answer on. ${i > L.indexOf("delivery") && L.includes("delivery") ? "The delivery comes later, so it isn't in this number." : "It doesn't change it."}` : `${Low(k)} writes down ${from}, and then forgets to pass it on. Whoever asked gets nothing.`, back ? `${c("fn(n)")} is done, so the wrapper goes on after that line. It prints ${c(from)} and returns it unchanged.` : `The wrapper prints ${c(from)} but has no ${c("return")}. A Python function without one gives back ${c(none)}.`, q3);
          } else {
            saved.set(n, v); s.saved = [...saved]; add(l(k, 4, 5), s, v === none ? `${Low(k)} got nothing back, and remembers exactly that: nothing.` : `${Low(k)} keeps ${v} in mind for the next one who asks for ${party(n)}. Then it passes the answer on.`, `${c(`saved[${n}]`)} is now ${c(v)}${v === none ? ". The mistake is stored too" : ""}. The next ${c(`price(${n})`)} ends here.`, q3);
          }
        }
        if (crashed) break;
        s.now = "customer"; s.ups[0] = v; s.heard.push(v);
        if (t === inp.calls.length - 1) break;
        add(null, s, v === none ? "The customer hears nothing at all. The baker did the work, but the answer got lost on the way out." : `The customer hears ${v}.${j === N && N > 1 && !t ? " The answer passed the desks in the opposite order." : ""} ${j < N ? "The baker never heard this question." : v !== 3 * n ? "This customer doesn't know that the baker said " + 3 * n + "." : `This customer doesn't notice the ${N === 1 ? "desk" : "desks"} in between.`}`, `${c(`price(${n})`)} gives ${c(v)} to the caller. ${v === none ? "One missing return breaks every function that is decorated with log." : j < N ? "The original didn't run this time." : t ? "Each call goes through the wrappers again." : "The call went from the outside in, the result came back from the inside out."}`);
      }
      s.now = crashed ? "crash" : "customer"; s.end = true;
      const li = L.indexOf("log"), ci = L.indexOf("cache"), seen = s.notes.filter(x => x.io === "in").length, tot = s.heard.length, miss = li >= 0 ? tot - seen : 0;
      const outs = s.notes.filter(x => x.io === "out"), dl = L.indexOf("delivery"), diff = back && li >= 0 && dl >= 0 && dl < li;
      if (crashed) add(null, s, "The customer never gets a price. One desk that forgets to pass the answer on is enough to break all the others.", `The caller gets a ${c("TypeError")}. Always end a wrapper with ${c("return result")}, even if today nobody uses the result.`);
      else if (!back && li >= 0) add(null, s, `No customer heard a price, although the baker worked. Writing the answer down isn't enough: the desk has to pass it on.`, `Every call gives ${c(none)}. This is a very common mistake: the wrapper needs ${c("return result")} at its end.`);
      else if (miss) add(null, s, `${tot} customers got an answer, but the notebook knows about ${seen === 1 ? "only one" : seen}: the memory desk stands in front of it, and stopped the other ${miss === 1 ? "question" : "questions"}.`, `${c("log")} saw ${seen} of ${tot} calls, because ${c("cache")} is outside it: a result that is already stored never gets as far as ${c("log")}.`);
      else add(null, s, `${li >= 0 ? `The notebook has every question${li === 0 && N > 1 ? ", because its desk stands at the front" : ""}.${diff ? " But the customers paid more than it says, because the delivery is added later." : ""}` : `The baker was asked ${times(s.asked)} for ${tot} ${tot === 1 ? "customer" : "customers"}.`} The baker never changed.`,
        `${li >= 0 ? `${c("log")} saw every call.${diff ? ` It prints the result before ${c("delivery")} adds 5.` : ci > li && s.asked < tot ? ` The original ran only ${times(s.asked)}, because ${c("cache")} is further in.` : ""}` : `The original ran ${times(s.asked)} for ${tot} ${tot === 1 ? "call" : "calls"}.`} The code of ${c("price")} never changed.`);
      return [s.heard.map(x => x === none ? null : x === "error" ? "TypeError" : x), s.notes.map(x => x.c)];
    },
    draw(s, { inp, code }) {
      const L = layers(inp), N = L.length, dy = code ? 57 : 66, y = i => (code ? 20 : 25) + i * dy, on = i => i > N - s.up, id = i => i === 0 ? "customer" : i > N ? "baker" : L[i - 1];
      const nodes = Array.from({ length: N + 2 }, (_, i) => { const k = id(i), desk = i > 0 && i <= N; return { k, x: 180, y: y(i), ...(code ? { box: true, bw: 158 } : { pic: PIC[k], pw: 44, lab: "right" }), v: k === "customer" ? (code ? "the caller" : "Customer") : k === "baker" ? (code ? "price (original)" : "Baker") : code ? k + "'s wrapper" : NAME[k], cls: s.now === k ? "on" : s.crash === i - 1 && s.now === "crash" ? "bad" : desk && N - s.up >= i ? "dim" : "", ...(desk && N > 1 ? { tap: "d" + k, lbl: `${code ? k : NAME[k]}: ${i > 1 ? "move it to the " + (code ? "outside" : "front") : "move it to the inside"}` } : {}) }; });
      const labels = [], edges = []; for (let i = 0; i <= N; i++) { if (i ? !on(i) : s.up < N) continue; const a = id(i), b = id(i + 1), d = s.down[i], u = s.ups[i];
        edges.push({ k: "d" + i, a, b, dir: true, bend: 34, cls: d === undefined ? "dim" : s.now === b && u === undefined ? "on" : "seen" }, { k: "u" + i, a: b, b: a, dir: true, bend: 34, cls: u === undefined ? "dim" : s.now === a ? "on" : "seen" });
        // everyday: the words stand on a tiny line between two hidden points, beside the arrows
        const word = (k, x, v) => { labels.push({ k: k + "a", x: x - 1, y: y(i) + dy / 2, v: "", hide: true }, { k: k + "b", x: x + 1, y: y(i) + dy / 2, v: "", hide: true }); edges.push({ k, a: k + "a", b: k + "b", v }); };
        if (!code) { if (d !== undefined) word("q" + i, 122, `for ${d}?`); if (u !== undefined) { const w = u === none ? "nothing" : u + " coins"; word("r" + i, 216 + w.length * 3.75, w); } continue; }
        if (d !== undefined) labels.push({ k: "q" + i, x: 122, y: y(i) + 14, r: 2, v: "", sub: "n = " + d }); if (u !== undefined) labels.push({ k: "r" + i, x: u === none ? 249 : 240, y: y(i) + 14, r: 2, v: "", sub: "return " + u }); }
      const nothing = v => v === none ? (code ? none : "nothing") : v === "error" ? (code ? "TypeError" : "no price") : v;
      return [
        { t: "graph", h: y(N + 1) + (code ? 22 : 26), mw: 420, can: code ? "Press a wrapper to move it" : "Press a desk to move it", alt: "From the outside in: " + nodes.map(n => n.v).join(", "), nodes: labels.concat(nodes), edges },
        inp.use.includes("log") ? { t: "list", kind: "plain", cap: code ? "printed" : "In the notebook", items: s.notes.map((x, i) => ({ k: "n" + i, v: code ? x.c : x.e, cls: i === s.notes.length - 1 && s.now === "log" ? "on" : "" })), empty: code ? "nothing yet" : "an empty page" } : null,
        { t: "vars", more: inp.use.includes("log"), items: [...(inp.use.includes("cache") ? [[code ? "saved" : "Memory desk knows", s.saved.length ? (code ? "{" + s.saved.map(x => x.join(": ")).join(", ") + "}" : s.saved.map(([a, b]) => s.saved.length > 2 ? `${a} → ${nothing(b)}` : `${party(a)}: ${nothing(b)}`).join(", ")) : code ? "{}" : "nothing", s.now === "cache" ? "on" : ""]] : []), [code ? "original ran" : "Baker asked", s.asked + "×", s.now === "baker" ? "on" : ""], [code ? "returned" : "Customers heard", s.heard.length ? s.heard.map(nothing).join(", ") : "…", s.now === "customer" ? "on" : ""]] },
      ];
    },
    tap(key, s, inp) { const k = key.slice(1), L = layers(inp), rest = inp.order.filter(x => x !== k); inp.order = L[0] === k ? [...rest, k] : [k, ...rest]; return { inp }; },
    goals: [
      { n: { e: "Two customers ask the same. The baker works once, but the notebook has both", c: "Same call twice: the original runs once, and log still sees both" }, ok: x => x.end && x.inp.back === "yes" && x.s.asked === 1 && x.s.heard.length >= 2 && x.s.notes.filter(n => n.io === "in").length === x.s.heard.length, by: { inp: { order: ["log", "cache", "delivery"], use: ALL, calls: [4, 4], back: "yes" } },
        hint: { e: "Which desk stopped the second question before the notebook could see it?", c: "Which wrapper answered the second call before log could see it?" }, how: { e: "The notebook desk is at the front now, so both questions pass it. The memory desk behind it answers the second one, so the baker works only once.", c: "<code>log</code> is outermost now, so it runs on both calls. <code>cache</code> is further in and answers the second one, so the original runs once." } },
      { n: { e: "Make the notebook show a lower price than the customer pays, for every question", c: "Make log print a lower result than the caller gets, on every call" }, ok: x => { const o = x.s.notes.filter(n => n.io === "out"); return x.end && x.inp.back === "yes" && o.length >= 2 && o.length === x.s.heard.length && o.every((n, i) => n.v < x.s.heard[i]); }, by: { inp: { order: ["delivery", "log", "cache"], use: ALL, calls: [4, 4], back: "yes" } },
        hint: { e: "The delivery desk adds 5 coins. Should that happen before or after the notebook is written?", c: "delivery adds 5. Should that happen before or after log prints the result?" }, how: { e: "The delivery desk now stands in front of the notebook desk. So the notebook says 12 first, and then 5 coins are added: the customer pays 17.", c: "<code>delivery</code> is outside <code>log</code>. So <code>log</code> prints 12 first, and then 5 is added on the way out: the caller gets 17." } },
      { n: { e: "A desk forgets to pass the answer on. Make everything stop because of it", c: "Leave out return result, and get a TypeError from it" }, ok: x => x.end && x.s.heard.includes("error"), by: { inp: { order: ["delivery", "log", "cache"], use: ["log", "delivery"], calls: [4], back: "no" } },
        hint: { e: "Which desk has to work with the number it hears? And what if it hears nothing?", c: "Which wrapper has to calculate with the result? And what if it gets None?" }, how: { e: "The notebook desk writes 12 down and doesn't pass it on. The delivery desk in front of it hears nothing, and can't add 5 to nothing.", c: "Without <code>return result</code>, <code>log</code> gives back <code>None</code>. <code>delivery</code> is outside it and tries <code>None + 5</code>: a <code>TypeError</code>." } },
    ],
    think: ["The same extra lines in many functions? Don't edit them all. <b>Wrap</b> them: put the extra job around the function.", "With several wrappers, ask: <b>who stands in front of whom?</b> The outer one sees everything. An inner one may be skipped.", "Follow one call all the way in, then the result all the way out. Check that every layer <b>passes the result on</b>."],
    life: ["Web frameworks: a line such as " + c('@app.get("/")') + " above a function connects it to a web address.", "Python's own " + c("@functools.cache") + " remembers results, like the memory desk.", "A check \"is this person logged in?\" is often written once as a decorator and put above many functions."],
    map: [["The baker", "The original function " + c("price")], ["A desk", "The " + c("wrapper") + " that a decorator returns"], ["Putting up a desk", c("@log") + ", which means " + c("price = log(price)")], ["Who the desk asks next", c("fn") + ", remembered by the closure"], ["What the memory desk knows", c("saved") + ", also kept by the closure"], ["The front desk", "The top " + c("@") + " line"]],
    limit: "Desks are separate people, but here one thread does it all: each wrapper waits while the next one runs. Real wrappers take <code>*args, **kwargs</code> to fit any function, and put <code>@functools.wraps(fn)</code> above <code>wrapper</code> to keep the original's name.",
    pre: "notes = []\ndef print(*a): notes.append(' '.join(map(str, a)))",
    py: inp => `notes.clear()\nexec(compile(${JSON.stringify(source(inp).code)}, "<shown>", "exec"), globals())\nheard = []\ntry:\n    for n in ${JSON.stringify(inp.calls)}: heard.append(price(n))\nexcept TypeError: heard.append("TypeError")\nRESULT = [heard, notes]`,
  });
})();
// ==== pydeep.generators ====
// Generators: a helper at a belt who looks for the next big apple only when somebody asks, and stops right there. The belt moves, the helper stays.
(() => {
  const BIG = 100, c = x => `<code>${x}</code>`, flip = w => 195 - w, bigs = L => L.filter(w => w >= BIG).length;
  const cards = L => Array.isArray(L) && L.length >= 3 && L.length <= 7 && L.every(w => Number.isInteger(w) && w >= 10 && w <= 185 && w % 5 === 0);
  const GEN = ["def big_only(apples, least):", "    for apple in apples:", "        if apple >= least:", "            yield apple", ""];
  const LIST = ["def big_only(apples, least):", "    picked = []", "    for apple in apples:", "        if apple >= least:", "            picked.append(apple)", "    return picked", ""];
  const END = ["def endless(belt):", "    while True:", "        yield from belt", ""];
  const source = inp => [...(inp.way === "ask" ? GEN : LIST), ...(inp.belt_ends === "no" ? END : []), `belt = [${inp.belt.join(", ")}]`, inp.belt_ends === "no" ? "it = big_only(endless(belt), 100)" : inp.way === "ask" ? "it = big_only(belt, 100)" : "it = iter(big_only(belt, 100))"];
  const last = inp => source(inp).length, ask = (s, k, q) => s.asked.includes(k) ? null : (s.asked.push(k), q);

  const turn = (s, t) => s.inv ? " " + t : "";   // the last sentence of the example says what it showed
  function begin(s, add, inp, again) {
    const lazy = inp.way === "ask"; Object.assign(s, { pos: -1, from: -1, looked: 0, crate: [], full: null, got: [], apple: 0, st: "new", hand: null });
    const intro = again ? ["A new round begins. ", "This call makes a fresh list. "] : ["", ""];
    if (lazy) {
      add([last(inp)], s, again ? "A new round: the belt goes back to its first apple. Mara knows the job, but looks at nothing until you ask." : "Mara now knows the job: look for apples of 100 grams or more. The belt hasn't moved, because nobody has asked for an apple.", again ? `This call makes a fresh generator, again called ${c("it")}. Nothing inside it has run yet.` : `${c("big_only(...)")} only gives you a generator, called ${c("it")}. Not one line inside the function has run.`,
        ask(s, "call", { q: { e: "Now you tell Mara what to look for. How many apples are looked at right away?", c: "big_only(...) is called. How much of its body runs now?" }, opts: [{ e: "All of them", c: "All of it" }, { e: "One, to be ready", c: "Up to the first yield" }, { e: "None", c: "Nothing" }], a: 2, why: { e: "Knowing the job is not doing it. Mara starts when somebody wants an apple.", c: "Because there is a yield inside, the call only makes a generator. The body waits for the first next()." } }));
      return;
    }
    s.st = "busy";
    add([last(inp), 2], s, `${intro[0]}Mara takes an empty crate. The whole belt comes first, and only after that will you get an apple.`, `${intro[1]}A normal function runs from start to end when you call it. ${c("picked")} starts as an empty list.`);
    inp.belt.forEach((_, i) => { const w = s.belt[i], yes = w >= BIG; s.pos = i; s.looked++; if (yes) { s.crate.push(w); }
      add(yes ? [3, 4, 5] : [3, 4], s, yes ? `${w} grams is big enough. It goes into the crate, and the crate gets heavier. You're still waiting.` : `${w} grams is too light, so it stays on the belt. You're still waiting.`, yes ? `${c(w)} is added to ${c("picked")}. Every hit stays in memory until the end.` : `${c(w)} is below 100, so nothing is added.`); });
    s.pos = -1; s.st = "ready"; s.full = s.crate.slice();
    add([3, 6], s, `The belt is done, and the crate holds ${s.crate.length || "no"} ${s.crate.length === 1 ? "apple" : "apples"}. Only now is it your turn to ask.`, `${c("return picked")} hands over the whole list at once, and ${c("iter()")} makes it ready for ${c("next()")}. All ${s.looked} values were checked before you got one.`);
  }
  // looks for the next big apple. all: the caller wants every one that is left
  function seek(s, add, inp, all, take) {
    const n = s.belt.length, endless = inp.belt_ends === "no"; let first = true;
    for (;;) {
      let i = s.from + 1; if (i >= n && endless) i = 0;
      const fresh = s.st === "new", back = fresh ? "" : `The belt starts again where it stopped. `, qResume = first && !fresh && !all ? ask(s, "resume", { q: { e: "You ask again. Which apples does Mara look at now?", c: "next(it) is called again. Where does the function go on?" }, opts: [{ e: "All of them, from the first one", c: "At the top, with the first apple" }, { e: "The ones after the apple you got", c: "Right after the yield where it stopped" }, { e: "Only the last one on the belt", c: "At the last apple" }], a: 1, why: { e: "The belt stood still where it was, and Mara waited next to it. So no apple is looked at twice.", c: "The generator was paused, not ended. Its local names still have their values." } }) : null;
      if (i >= n) {
        s.st = "ended"; s.pos = -1; s.hand = null;
        if (all) return;
        s.log.push("StopIteration");
        add([2], s, `${first ? back : ""}The belt has come to its end, so Mara says "that was all" and goes home.`, `The loop has nothing left, so the function ends. For the caller, that is a ${c("StopIteration")}.`, qResume || (first ? ask(s, "end", { q: { e: "The belt has no big apple left, and you ask again. What do you get?", c: "No big apple is left. What does next(it) do?" }, opts: [{ e: "The first apple again", c: "It starts again at the first one" }, { e: "The words \"that was all\"", c: "It raises StopIteration" }, { e: "A small apple instead", c: "It returns None" }], a: 1, why: { e: "One round means once through the belt. For more, you need a new round.", c: "That's the signal that it is used up. A for loop waits for this signal to know when to stop." } }) : null));
        return;
      }
      const w = s.belt[i], yes = w >= BIG; s.pos = s.from = i; s.apple = w; s.looked++; s.st = yes && !all ? "paused" : "busy"; s.hand = null; if (yes) take(w);
      const lines = yes ? [2, 3, 4] : [2, 3], e = (first ? fresh ? "Now somebody has asked, so the belt starts to move. " : back : ""), cc = first && !fresh ? `It wakes up at ${c("yield")} and goes back to the loop. ` : "";
      add(lines, s, yes ? `${e}${w} grams is big enough: ${all ? "it goes to you, and the belt moves on, because you want them all." : "Mara hands it to you, and the belt stops right there." + turn(s, "Nobody looks at the next one until you ask again.")}` : `${e}${w} grams is too light, so the belt moves on.`,
        yes ? `${cc}${c("yield " + w)} hands the value ${all ? `to ${c("list()")}, which asks for the next one at once.` : `out and pauses the function here. It keeps ${c("apple")} for later.${turn(s, `Nothing more is read until the next ${c("next(it)")}.`)}`}` : `${cc}${c(w)} is below 100, so no ${c("yield")}: the loop goes on.`, qResume);
      first = false; if (yes && !all) return;
    }
  }
  function press(s, key, add, inp) {
    const lazy = inp.way === "ask", endless = inp.belt_ends === "no", none = !bigs(s.belt); s.hand = null; s.mark = -1;
    if (key === "again") { begin(s, add, inp, true); return; }
    if (key[0] === "a") {
      const i = +key.slice(1), was = s.belt[i], now = flip(was), past = s.looked > 0 && (!lazy || s.st === "ended" || (!endless && i <= s.from)); s.belt[i] = now; s.mark = i; s.swaps.push({ i, now, past });
      add(null, s, `You swap the ${was} gram apple for one of ${now} grams. ${past ? (lazy ? "Mara has already looked at this place, so it changes nothing in this round." : "But the crate was filled before that, so nothing changes in there.") : "This place comes past Mara later, and then the new one counts."}`,
        `${c(`belt[${i}] = ${now}`)}. ${past ? (lazy ? "The generator has already gone past this position, or has ended." : `${c("picked")} was made earlier, so it doesn't change.`) : "The generator will read this position later, and find the new value there."}`); return;
    }
    if (endless && (key === "rest" || none)) { add(null, s, key === "rest" ? "This belt never ends, so \"all the rest\" would never be finished. Ask for one apple at a time instead." : "There's no big apple on the belt, and it never ends. Mara would look for ever. Press an apple to swap it for a big one first.", key === "rest" ? `${c("list(it)")} would never finish and would fill the memory, so it isn't called here. Take single items with ${c("next(it)")}, or a fixed number with ${c("itertools.islice")}.` : `No value reaches 100, so ${c("next(it)")} would loop for ever. It isn't called here. Press a value to change it first.`); return; }
    if (key === "next") {
      if (!lazy) {
        const w = s.crate.shift(); if (w === undefined) { s.st = "ended"; s.log.push("StopIteration"); add(null, s, "The crate is empty. Mara says \"that was all\".", `The list has nothing left to give, so ${c("next(it)")} raises ${c("StopIteration")}, just as a generator does.`); return; }
        s.got.push(w); s.hand = w; s.log.push(w); add(null, s, `You get ${w} grams straight from the crate. That's quick now, because all the work was done before.${turn(s, "But you had to wait for the whole belt first.")}`, `${c("next(it)")} only reads the next value of a finished list. No line of ${c("big_only")} runs, and the list stays in memory.`); return;
      }
      if (s.st === "ended") { s.log.push("StopIteration"); add(null, s, "Mara has gone home. This round is over, whatever is on the belt now. For more apples, start a new round.", `A generator that has ended stays ended: ${c("StopIteration")} again. Call ${c("big_only")} again to get a new one.`); return; }
      seek(s, add, inp, false, w => { s.log.push(w); s.got.push(w); s.hand = w; }); return;
    }
    // all the rest
    if (!lazy) { const L = s.crate; s.crate = []; s.got.push(...L); s.log.push(L); const was = s.st; s.st = "ended"; add(null, s, L.length ? `You take everything out of the crate at once: ${L.length === 1 ? "one apple" : L.length + " apples"}.` : "The crate is empty, so you get nothing.", L.length ? `${c("list(it)")} reads everything that is left: ${c("[" + L.join(", ") + "]")}.` : `${c("list(it)")} gives ${c("[]")}, because this iterator is used up. ${was === "ended" ? `The list itself would still be there, if you had kept a name for it.` : ""}`); return; }
    const over = s.st === "ended", G = []; if (!over) seek(s, add, inp, true, w => { G.push(w); s.got.push(w); s.hand = w; });
    s.hand = null; s.log.push(G);
    add(over ? null : [2], s, G.length ? `That was the end of the belt: ${G.length === 1 ? "one apple" : G.length + " apples"} this time. Everything has gone past, so this round is used up.` : over ? "You get nothing: the whole belt has gone past already. The same round can't be used twice." : "The belt has come to its end, and no other big apple came. So you get nothing.", G.length ? `${c("list(it)")} calls ${c("next")} until ${c("StopIteration")} and returns ${c("[" + G.join(", ") + "]")}. The generator is now used up.` : !over ? `${c("list(it)")} waits for ${c("StopIteration")} and returns ${c("[]")}, because no value got through the ${c("if")}. The generator is now used up.` : `${c("list(it)")} returns ${c("[]")}, and there is no error to warn you. Looping twice over one generator is a common bug.`,
      over ? ask(s, "twice", { q: { e: "This round is over, and you ask for all the rest. What do you get?", c: "The generator has ended. What does list(it) give you now?" }, opts: [{ e: "The same apples again", c: "The same list again" }, { e: "Nothing", c: "An empty list" }, { e: "Mara complains", c: "An error" }], a: 1, why: { e: "The belt ran past once, and Mara kept no apples to show you again.", c: "A generator keeps no old values. It has ended, so there is nothing to go through." } }) : null);
  }
  PLAY({
    id: "pydeep.generators",
    name: { e: "One big apple at a time, please", c: "yield: run a little, hand out, pause" },
    story: { e: "You want big apples: 100 grams or more. Mara looks for them on a belt, which only moves while Mara is looking.", c: `${c("big_only")} lets only values of 100 or more through. ${c("next(it)")} asks it for one more value.` },
    aim: { e: "See what changes when somebody looks for the next thing only when you ask for it.", c: "See which lines run, and when, if a function uses yield instead of building a list." },
    link: { e: "Mara is the generator, and \"Next apple\" is next(it). Handing you an apple and stopping the belt is yield. \"That was all\" is StopIteration: the round is used up.", c: "Calling a function with <code>yield</code> only makes a generator. Each <code>next(it)</code> runs it up to the next <code>yield</code>. There it pauses and keeps its local names." },
    task: inp => inp.way === "ask" ? { e: "Find out which apples Mara looks at each time somebody asks for one.", c: "Find out which lines run at each <code>next(it)</code>, and where the function stops." }
      : { e: "Find out how many apples Mara looks at before you get the first one.", c: "Find out how many values are checked before <code>next(it)</code> gives you the first one." },
    press: { e: "Press an apple to swap it: a small one for a big one, or a big one for a small one.", c: "Press a value to change it, even while the generator is paused." },
    watch: inp => inp.way === "ask" ? { e: "The mark \"Mara\" under the apples: when does it move on, and when does it stand still?", c: `The mark ${c("apple")} under the values: when does it move on, and when does it stand still?` }
      : { e: "The crate, and the apples you got. Which of the two fills up first?", c: `The list ${c("picked")}, and the values you got. Which of the two fills up first?` },
    got: inp => inp.way === "ask" ? { e: "Mara works only when you ask, stops at the next big apple and later goes on from there. Nothing is collected in advance, so even an endless belt works. But a round that is over gives you nothing more.", c: `Calling ${c("big_only")} runs none of its code: each ${c("next(it)")} runs it up to the next ${c("yield")} and pauses there. No list is built, so even endless data works. But a generator that has ended gives nothing more.` }
      : { e: "Mara went through the whole belt before you got one apple, and the crate had to hold every big one. That is fine for a short belt. A very long one makes you wait and needs a huge crate.", c: `The list version does all its work in the call, and ${c("picked")} keeps every hit in memory. After that, ${c("next(it)")} only reads. With ${c("yield")}, each value is found when somebody asks for it.` },
    quiz: { q: { e: "1,000 apples lie on the belt. The first two are small, the third is big. Mara looks only when asked, and you ask once. How many does Mara look at?", c: `A file has 1,000,000 lines, and the first hit is on line 3. A generator yields the hits, and you call ${c("next")} once. How many lines does it look at?` },
      opts: [{ e: "All 1,000", c: "All 1,000,000" }, "Only 1", "3"], a: 2,
      why: { e: "The belt stops at the first big apple. Nobody asked for a second one, so Mara never looks at the other 997.", c: `The body pauses at its first ${c("yield")}, on line 3. It looks at line 4 only if somebody calls ${c("next")} again.` } },
    start: { belt: [130, 60, 85, 150, 70, 110], way: "ask", belt_ends: "yes", first: ["next", "next"] },
    inputs: [
      { k: "way", n: { e: "Mara", c: "big_only" }, t: "pick", opts: [["ask", { e: "looks when asked", c: "uses yield" }], ["all", { e: "fills a crate first", c: "builds a list" }]] },
      { k: "belt_ends", n: { e: "The belt", c: "The data" }, t: "pick", opts: [["yes", { e: "ends", c: "ends" }], ["no", { e: "never ends", c: "never ends" }]] },
      { k: "belt", n: { e: "Weights", c: "belt" }, t: "list", max: 34 },
    ],
    check: n => !cards(n.belt) ? "Give 3 to 7 weights from 10 to 185 that end in 0 or 5." : n.way === "all" && n.belt_ends === "no" ? "On a belt that never ends, the crate would never be ready. Let Mara look when asked, or let the belt end." : "",
    turn: { inp: { belt: [70, 90, 120, 40, 165, 55], way: "ask", belt_ends: "yes", first: ["next", "next", "next"] }, e: "Other apples, and this time somebody asks three times. What does Mara look at each time?", c: "Other values, and three times <code>next(it)</code>. Where does the function go on each time?" },
    tries: [
      { n: { e: "Fill a crate first", c: "A list instead" }, inp: { belt: [130, 60, 85, 150, 70, 110], way: "all", belt_ends: "yes", first: ["next", "next"] } },
      { n: { e: "A belt that never ends", c: "Endless data" }, inp: { belt: [130, 60, 85, 150], way: "ask", belt_ends: "no", first: ["next", "next", "next"] } },
      { n: { e: "Ask twice for all the rest", c: "Use it twice" }, inp: { belt: [130, 60, 85, 150, 70, 110], way: "ask", belt_ends: "yes", first: ["next", "rest", "rest"] } },
    ],
    random(r) { const belt = Array.from({ length: 4 + Math.floor(r() * 4) }, () => 5 * (8 + Math.floor(r() * 28))), way = r() < .65 ? "ask" : "all"; return { belt, way, belt_ends: way === "ask" && r() < .3 ? "no" : "yes", first: [["next"], ["next", "next"], ["rest"]][Math.floor(r() * 3)] }; },
    hint: { e: "Press an apple at any time: it is swapped for a big one, or for a small one. Does Mara notice?", c: `Press a value in ${c("belt")} to change it at any time, even while the generator is paused.` },
    code: inp => source(inp).join("\n"),
    run(inp, add) {
      const s = { belt: inp.belt.slice(), asked: [], log: [], swaps: [], pos: -1, from: -1, looked: 0, crate: [], full: null, got: [], st: "off", hand: null, mark: -1, inv: false, played: false };
      add([last(inp) - 1], s, `${inp.belt.length} ${inp.belt_ends === "no" ? "apples lie on a round belt. After the last one, the first comes by again" : "apples lie on the belt"}. ${["None of them weighs", "One weighs"][bigs(inp.belt)] || bigs(inp.belt) + " of them weigh"} 100 grams or more.`, inp.belt_ends === "no" ? `${c("endless(belt)")} is a generator too: ${c("yield from")} passes on one item after the other, and ${c("while True")} starts over. The two form a pipeline.` : `${c("belt")} is an ordinary list with the weights. The function would work the same on a file with millions of lines.`);
      begin(s, add, inp);
      inp.first.forEach((k, i) => { s.inv = i === inp.first.length - 1; press(s, k, add, inp); });
      return null;
    },
    act(s, key, add, inp, o) {   // o.skipped: pressed before the example, or the last wish, had finished playing
      let e = !o || !o.skipped ? "" : s.played ? "The last wish was finished first. " : "The example was played to its end first. ", x = e.replace("wish", "call"); s.inv = false; s.played = true;
      press(s, key, (l, st, E, C, q) => { add(l, st, e + E, x + C, q); e = x = ""; }, inp);
    },
    acts: (s, { code }) => [{ k: "next", n: { e: "Next apple", c: "next(it)" }, ic: code ? "" : "fwd" }, { k: "rest", n: { e: "All the rest", c: "list(it)" }, ic: code ? "" : "skip" }, { k: "again", n: { e: "New round", c: "new call" }, ic: code ? "" : "repeat" }],
    draw(s, { inp, code }) {
      const lazy = inp.way === "ask", stat = { off: ["hasn't been told anything yet", "not called yet"], new: ["is waiting for the first question", "made, not started"], busy: ["is looking", "running"], paused: ["stands still and waits", "paused at yield"], ready: ["is ready, the crate is full", "returned the list"], ended: ["is done with this round", lazy ? "ended" : "list used up"] }[s.st][code ? 1 : 0];
      const keep = code ? (lazy ? (s.st === "paused" || s.st === "busy" ? "apple = " + s.apple : "nothing") : s.st === "ended" ? "nothing" : "[" + (s.full || s.crate).join(", ") + "]") : lazy ? "nothing" : s.crate.length ? s.crate.join(", ") : "nothing";
      return [
        { t: "cells", k: "belt", can: code ? "Press a value to change it" : "Press an apple to swap it", cap: code ? "belt" : "The belt, with the weights in grams", items: s.belt.map((w, i) => ({ k: "a" + i, v: w, pic: code ? undefined : "fruit", tap: "a" + i, lbl: `Apple ${i + 1}, ${w} grams: swap it for ${flip(w)}`, cls: i === s.pos ? (s.st === "paused" ? "ok" : "on") : s.mark === i ? "wait" : s.from >= i && s.st !== "off" || (!lazy && s.looked) ? "seen" : "" })), ptr: { [code ? "apple" : "Mara"]: s.pos < 0 ? null : s.pos } },
        { t: "text", k: "state", more: true, cap: code ? "big_only" : "Mara", v: code ? stat : "Mara " + stat, cls: s.st === "paused" || s.st === "ready" ? "ok" : "" },
        { t: "vars", k: "count", more: true, items: [[code ? "items looked at" : "Apples looked at", s.looked, s.st === "busy" ? "on" : ""], [code ? "in memory" : "Collected for later", keep, !lazy && s.st === "busy" ? "on" : ""]] },
        lazy ? { t: "list", k: "got", kind: "plain", cap: s.got.length > 10 ? (code ? `the last 10 of ${s.got.length} values` : `You got ${s.got.length}, the last 10 are`) : code ? "values you got" : "You got", items: s.got.map((v, i) => ({ v, k: "g" + i, cls: s.hand !== null && i === s.got.length - 1 ? "on" : "" })).slice(-10), empty: code ? "none" : "nothing yet" }
          : { t: "buckets", k: "got", cols: [{ n: code ? "picked, in memory" : "Mara's crate", pic: code ? undefined : "basket", items: s.crate.map((v, i) => ({ v, k: "v" + (s.got.length + i) })) }, { n: code ? "values you got" : "You got", pic: code ? undefined : "hand", items: s.got.map((v, i) => ({ v, k: "v" + i, cls: s.hand !== null && i === s.got.length - 1 ? "on" : "" })) }] },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Turn a small apple into a big one before it comes to Mara, and get it", c: "While the generator is paused, raise a value below 100, and get it from next(it)" }, ok: x => x.inp.way === "ask" && x.s.swaps.some(w => !w.past && w.now >= BIG && x.s.belt[w.i] === w.now && x.s.from === w.i && x.s.hand === w.now), by: { inp: { belt: [130, 60, 85, 150, 70, 110], way: "ask", belt_ends: "yes", first: ["next", "next"] }, acts: ["a4", "next"] },
        hint: { e: "Which small apple is still on its way to Mara?", c: "Which small value has the paused generator not read yet?" }, how: { e: "It swaps the 70 for a 125 while the belt stands still. That place hasn't come past Mara yet, so the next question gets you the new apple.", c: "It changes <code>belt[4]</code> from 70 to 125 while the generator is paused behind index 3. The loop reads index 4 later, and finds 125 there." } },
      { n: { e: "Use up a whole round, and then get nothing when you ask for all the rest", c: "Use the generator up, then get [] from list(it)" }, ok: x => { const L = x.s.log, e = L[L.length - 1]; return x.end && x.inp.way === "ask" && Array.isArray(e) && !e.length && x.s.got.length > 1; }, by: { inp: { belt: [130, 60, 85, 150, 70, 110], way: "ask", belt_ends: "yes", first: ["next", "next"] }, acts: ["rest", "rest"] },
        hint: { e: "What is left of a round when you have already taken all the rest?", c: "What does a generator give you after it has reached its end?" }, how: { e: "The first \"All the rest\" runs the belt to its end and gives you the 110. The second one finds nothing: a round can't be used twice.", c: "The first <code>list(it)</code> gives <code>[110]</code> and ends the generator. The second one gives <code>[]</code>: an ended generator never starts again." } },
      { n: { e: "Get 8 apples in one round, from a belt that has at most 7", c: "Get 8 values from one generator, with at most 7 items in belt" }, ok: x => x.s.got.length >= 8, by: { inp: { belt: [130, 60, 85, 150], way: "ask", belt_ends: "no", first: ["next", "next", "next"] }, acts: ["next", "next", "next", "next", "next"] },
        hint: { e: "Seven apples aren't enough. What if each one could come past more than once?", c: "Seven items aren't enough. What if the data started again after its end?" }, how: { e: "The belt is round and never ends, so the same apples come past again and again. Mara looks only when asked, so you can stop after eight.", c: "<code>endless(belt)</code> yields the same items again and again. <code>next(it)</code> takes one at a time, so the endless loop does no harm." } },
    ],
    think: ["Do you need <b>all of it at the same time</b>, or one after the other? One after the other means a generator.", "Ask <b>when</b> the work happens: at the call (a list), or at each request (a generator).", "Need the values twice? Keep them in a list, or make a new generator."],
    life: ["Reading a huge log file line by line, instead of loading it all.", "Films and music online: the next part is loaded while you watch, not the whole film first.", "Lists of posts that load more when you scroll down."],
    map: [["Telling Mara what to look for", "Calling " + c("big_only(...)")], ["\"The next one, please\"", c("next(it)")], ["Mara hands one over and the belt stops", c("yield")], ["The place where the belt stopped", "The local name " + c("apple") + " and the paused line"], ["\"That was all\"", c("StopIteration") + ", which a " + c("for") + " loop waits for"], ["The crate", "The list " + c("picked") + " in memory"]],
    limit: "A few apples save no memory. The difference counts with millions of items: a list grows with them, a paused generator keeps only a few local names. Mara could also get tired of waiting; a generator doesn't.",
    py: (inp, acts) => `src = ${JSON.stringify(source(inp).join("\n"))}
exec(compile(src, "<shown>", "exec"), globals())
log = []
endless_belt = ${inp.belt_ends === "no" ? "True" : "False"}
for a in ${JSON.stringify([...inp.first, ...acts])}:
    if a == "again":
        exec(compile("\\n" * (src.count("\\n")) + src.split("\\n")[-1], "<shown>", "exec"), globals())
    elif a[0] == "a": belt[int(a[1:])] = 195 - belt[int(a[1:])]
    elif endless_belt and (a == "rest" or max(belt) < 100): pass
    elif a == "rest": log.append(list(it))
    else:
        try: log.append(next(it))
        except StopIteration: log.append("StopIteration")
RESULT = [log, belt]`,
    out: R => { const s = R.steps[R.steps.length - 1].s; return [s.log, s.belt]; },
  });
})();
// ==== pydeep.context ====
{
// Context managers: a key that must come back. Alone you can run off with it; with a caretaker at the door, every way out goes past them.
(() => {
  const c = x => `<code>${x}</code>`, KEYS = [1, 2, 3], one = (s, k, q) => s.asked.includes(k) ? null : (s.asked.push(k), q);
  const source = quiet => R`free = ["c1", "c2", "c3"]

class Connection:
    def __enter__(self):
        self.id = free.pop()
        return self.id
    def __exit__(self, exc_type, exc, tb):
        free.append(self.id)
        return ` + (quiet ? "True" : "False") + R`

def by_hand(jobs):
    conn = free.pop()
    for job in jobs:
        if job == "error": raise ValueError
        if job == "quit": return "quit"
        send(conn, job)
    free.append(conn)
    return "done"

def with_block(jobs):
    with Connection() as conn:
        for job in jobs:
            if job == "error": raise ValueError
            if job == "quit": return "quit"
            send(conn, job)
    return "done"`;
  const HEARD = { done: "all fine", quit: "left early", ValueError: "a string broke", IndexError: "no key left" };

  const lead = (s, add, o) => {   // pressed before the example, or the last visit, had finished playing
    let e = o && o.skipped ? (s.played ? "The last visit was finished first. " : "The example was played to its end first. ") : "", x = o && o.skipped ? (s.played ? "The last call was finished first. " : "The example was played to its end first. ") : ""; s.played = true;
    return (l, st, E, C, q) => { add(l, st, e + E, x + C, q); e = x = ""; };
  };
  function press(s, key, add, inp) {
    const quiet = inp.exit === "quiet", hand = s.who === "hand", k = s.key;
    s.path = ""; s.tag = "";
    const out = (r, how) => { s.out.push({ who: s.who, how, r }); s.at = "out"; s.key = 0; };
    if (key === "reset") { s.free = KEYS.slice(); s.lost = []; add(null, s, "The school has new keys made, and all three hang on the board again. That was expensive.", `The program is restarted, and ${c("free")} holds all three connections again. A restart hides a leak, it doesn't repair it.`); return; }
    if (key === "hand" || key === "with") {
      s.who = key; s.told = "";
      if (!s.free.length) { out("IndexError", "none"); s.path = "none"; add(key === "hand" ? [12] : [21, 5], s, "No key is left on the board. Nobody can play any more, although all the rooms are empty.", `${c("free")} is empty, so ${c("pop()")} raises an ${c("IndexError")}. ${key === "hand" ? "Enough small leaks stop the whole program." : `${c("__enter__")} itself failed, so the block never starts, and ${c("__exit__")} isn't called.`}`); return; }
      const n = s.key = s.free.pop(); s.at = "in"; s.path = "go";
      if (key === "hand") add([12], s, `You take key ${n} from the board. Hanging it back is the last thing on your list for today.`, `${c("by_hand")} takes ${c("c" + n)} out of ${c("free")}. The line that gives it back stands near the end of the function.`);
      else add([21, 5, 6], s, `The caretaker comes along, hands you key ${n}, and waits by the door.`, `${c("with")} calls ${c("__enter__")}, which takes ${c("c" + n)} out of ${c("free")}. What it returns gets the name ${c("conn")}.`);
      return;
    }
    if (key === "work") { s.sent.push(k); add(hand ? [13, 14, 15, 16] : [22, 23, 24, 25], s, "You play a song. The key stays with you as long as you're in the room.", `${c("send")} uses ${c("c" + k)}. Nobody else can have it before it's back in ${c("free")}.`); return; }
    if (hand) {
      if (key === "done") { s.free.push(k); out("done", "done"); s.path = "exit"; s.tag = "end"; add([13, 17, 18], s, "You get to the end of your list, so the key goes back on the board. Alone, that only works when nothing gets in the way.", `The loop ends normally, so ${c("free.append(conn)")} is reached. Only this one way out goes through that line.`,
        one(s, "hdone", { q: { e: `You finish everything on your list, and then you go. Where is key ${k}?`, c: "The loop ends normally. Is conn given back to free?" }, opts: [{ e: "Back on the board", c: "Yes, the last lines run" }, { e: "In your pocket", c: "No, it is skipped" }], a: 0, why: { e: "Hanging the key back was on the list, and this time you got to the end of it.", c: "Nothing left the function early, so it reaches free.append(conn) near its end." } })); return; }
      const err = key === "error"; s.lost.push(k); out(err ? "ValueError" : "quit", key); s.path = "short"; s.tag = err ? "error" : "early";
      add(err ? [13, 14] : [13, 14, 15], s, err ? `A string broke, and you run for help with key ${k} in your pocket. "Hang the key back" was the last thing on your list, and you never got there.` : `Your bus comes early. You run to catch it, and key ${k} comes with you: nothing broke, and still the key is gone.`,
        err ? `The exception leaves ${c("by_hand")} at once. ${c("free.append(conn)")} stands further down and never runs, so ${c("c" + k)} is lost.` : `${c("return")} leaves the function in the middle, so ${c("free.append(conn)")} never runs. No error, but ${c("c" + k)} is lost.`,
        one(s, "h" + key, err ? { q: { e: `A string breaks, and you run out to get help. Where does key ${k} end up?`, c: "An exception is raised in the loop. Does free.append(conn) still run?" }, opts: [{ e: "Back on the board", c: "Yes, a function always finishes" }, { e: "In your pocket", c: "No, it is skipped" }, { e: "It stays in the door", c: "Yes, but only later" }], a: 1, why: { e: "In a hurry, nobody works through the rest of a list. That's when keys get lost.", c: "An exception jumps out right where it happens. All the lines after it are skipped." } }
          : { q: { e: "Your bus comes early, so you leave before the end of your list. Is the key back on the board?", c: "return runs inside the loop. Is conn back in free?" }, opts: [{ e: "Yes, because nothing broke", c: "Yes, because there was no error" }, { e: "No, you took it with you", c: "No, that line comes later" }], a: 1, why: { e: "You don't need an accident to forget something. Leaving early is enough.", c: "return ends the function on the spot, just like an exception does." } }));
      return;
    }
    // with the caretaker: every way out goes through exit
    const err = key === "error"; s.told = err ? "ValueError" : "None";
    const askOut = err ? one(s, "exit", { q: { e: `A string breaks. What happens to key ${k}?`, c: "The block raises a ValueError. What runs next?" }, opts: [{ e: "You run off with it", c: "The caller's except" }, { e: "It stays in the room", c: 'return "done"' }, { e: "The caretaker takes it first", c: "__exit__" }], a: 2, why: { e: "There's only one way out, and it goes past the caretaker.", c: "Whatever ends the block, __exit__ comes first. Only then does the exception go on." } })
        : key === "early" ? one(s, "exit2", { q: { e: "Your bus comes early. Does the caretaker still want the key?", c: "return is inside the with block. Does __exit__ run?" }, opts: [{ e: "Yes, before you're out", c: "Yes, before the function returns" }, { e: "No, only after an accident", c: "No, only after an exception" }], a: 0, why: { e: "The caretaker doesn't ask for a reason. Everyone who leaves gives the key back.", c: "End, return, break or exception: every way out of the block goes through __exit__." } }) : null;
    if (key !== "done") { s.path = "stop"; s.tag = err ? "error" : "early"; add(err ? [22, 23] : [22, 23, 24], s, err ? "A string broke, and you want to run for help. But the only door is where the caretaker stands, and the key comes first." : "Your bus comes early, and you want to run. But the only door is where the caretaker stands, and the key comes first.", err ? `The ${c("ValueError")} wants to leave the block. ${c("with")} holds it back, because ${c("__exit__")} has to run first.` : `${c("return")} wants to leave the function from inside the block. ${c("with")} holds it back, because ${c("__exit__")} has to run first.`, askOut); }
    s.at = "exit"; s.path = "toexit"; s.tag = err ? "error" : key === "early" ? "early" : "end"; s.free.push(k); s.key = 0;
    add(key === "done" ? [22, 8, 9] : [8, 9], s, key === "done" ? "You have finished. On the way out the caretaker takes the key and hangs it up." : "The caretaker takes the key from you and hangs it up. It doesn't matter why you're leaving.",
      err ? `${c("__exit__")} puts ${c("c" + k)} back. It also learns what went wrong: ${c("exc_type")} is ${c("ValueError")}.` : `${c("__exit__")} puts ${c("c" + k)} back. There was no exception, so ${c("exc_type")} is ${c("None")}.`);
    const r = err ? (quiet ? "done" : "ValueError") : key === "early" ? "quit" : key; out(r, key); s.path = "out"; s.tag = r === "ValueError" ? "error" : r === "quit" ? "early" : "done";
    const left = s.lost.length ? "" : " No key is missing.";
    add(err && !quiet || key === "early" ? null : [26], s, err ? (quiet ? "The caretaker keeps quiet about it, so the office writes down \"all fine\". The key is safe, but nobody will buy a new string." : `The office hears about the broken string. The caretaker takes care of the key, but hides nothing.${s.eg && s.lost.length ? " Only the key you took alone is still missing." : ""}`) : key === "early" ? `Now you're out, and the key is on the board, although you were in a hurry.${left}` : `You're outside again, and the office hears that all is fine.${left}`,
      err ? (quiet ? `${c("return True")} swallows the exception. The code after the block runs, and the caller gets ${c('"done"')} as if nothing had happened.` : `${c("__exit__")} returned ${c("False")}, so the exception goes on to the caller. ${c('return "done"')} is skipped.${s.eg && s.lost.length ? ` Only ${c("c" + s.lost[0])}, which ${c("by_hand")} took, is still lost.` : ""}`) : key === "early" ? `Only now does ${c("with_block")} really return ${c('"quit"')}. The cleanup came first.` : `The block is over, so the function goes on after it and returns ${c('"done"')}.`,
      err ? one(s, "hide", { q: { e: "The key is safe. Does the office hear about the broken string?", c: `__exit__ returned ${quiet ? "True" : "False"}. What does the caller get?` }, opts: [{ e: "No, it was sorted out at the door", c: '"done", because the cleanup worked' }, { e: "Yes, the caretaker passes it on", c: "The ValueError" }], a: quiet ? 0 : 1, why: quiet ? { e: "This caretaker keeps quiet about trouble. That's risky, because nobody will repair anything.", c: "True means: I have dealt with it. The exception ends here, so do this only on purpose." } : { e: "The caretaker looks after the key, not after the string. Someone has to know about it.", c: "Cleaning up and handling the error are two jobs. False lets the exception go on." } }) : null);
  }
  const START = ["hand", "work", "error", "with", "work", "error"];
  PLAY({
    id: "pydeep.context",
    name: { e: "Who hangs the key back?", c: "with: every way out goes through __exit__" },
    story: { e: "A music school has three keys for its practice rooms. You go in alone, or with a caretaker at the door.", c: `Three connections wait in ${c("free")}. ${c("by_hand")} gives its own back near its end, ${c("with_block")} leaves that to ${c("__exit__")}.` },
    aim: { e: "See why a key always comes back when the only way out goes past a caretaker.", c: "See why with always cleans up, whatever way the block ends." },
    link: { e: "The key is a thing you must give back: a file, a lock, a connection. The caretaker at the door is with. Giving you the key is __enter__, taking it back is __exit__.", c: "<code>with</code> calls <code>__enter__</code> before the block and <code>__exit__</code> after it. That's true for the normal end, for a <code>return</code> and for an exception." },
    task: { e: "Find out each time if the key gets back to the board.", c: "Find out each time if the connection gets back into <code>free</code>." },
    watch: { e: "The way out of the room: does it always go past the place where the key is hung back?", c: "The way out of the function: does it always pass the line that gives the connection back?" },
    got: ({ exit }) => exit === "quiet" ? { e: "With a caretaker at the only door, the key always comes back. But this caretaker tells nobody about the trouble, so nobody can repair anything. Taking care of the key and hiding a problem are two different jobs.", c: `${c("with")} runs ${c("__exit__")} on every way out, so the connection always comes back. But ${c("return True")} swallows the exception, and the caller never hears of it. Do that only on purpose.` }
      : { e: "Alone, hanging the key back is the last thing on your list, so every early way out skips it. With a caretaker at the only door, the key comes back whatever happens. The trouble itself is still reported.", c: `Cleanup at the end of a function is skipped by an early ${c("return")} or an exception. ${c("with")} runs ${c("__exit__")} on every way out of the block. It returns ${c("False")}, so the exception still goes on.` },
    quiz: { q: { e: "You pass two caretakers on your way in: the first gives you a key, the second a guitar. A string breaks, and you run out. What do they take back?", c: `${c("with B():")} stands inside ${c("with A():")}, and the inner block raises an exception. Which ${c("__exit__")} methods run?` },
      opts: [{ e: "Both, the guitar first", c: "B's, then A's" }, { e: "Both, the key first", c: "A's, then B's" }, { e: "Only one of them, because you run", c: "Only B's, the inner one" }], a: 0,
      why: { e: "On your way out you meet the second caretaker first, and then the first one. Each of them takes back what they gave you, whatever your reason for leaving.", c: `The exception leaves the inner block first, then the outer one. Each ${c("with")} cleans up on the way out, so the order is the way in, backwards.` } },
    start: { exit: "tell", first: START },
    inputs: [{ k: "exit", n: { e: "If there's trouble, the caretaker", c: "__exit__ ends with" }, t: "pick", opts: [["tell", { e: "tells the office", c: "return False" }], ["quiet", { e: "keeps quiet", c: "return True" }]] }],
    turn: { inp: { exit: "tell", first: ["hand", "done", "with", "early"] }, e: "Two other ways to leave. Is the key back on the board each time?", c: "Two other ways out. Is the connection back in <code>free</code> each time?" },
    tries: [
      { n: { e: "Three keys lost", c: "Leak them all" }, inp: { exit: "tell", first: ["hand", "error", "hand", "early", "hand", "error", "with"] } },
      { n: { e: "In a hurry, twice", c: "return in both" }, inp: { exit: "tell", first: ["hand", "early", "with", "early"] } },
      { n: { e: "A quiet caretaker", c: "Swallow the error" }, inp: { exit: "quiet", first: ["with", "work", "error"] } },
    ],
    random(r) { const p = L => L[Math.floor(r() * L.length)], L = []; for (let i = 0; i < 2; i++) L.push(p(["hand", "with"]), ...(r() < .6 ? ["work"] : []), p(["done", "early", "error"])); return { exit: r() < .3 ? "quiet" : "tell", first: L }; },
    hint: { e: "Go in with a button under the picture. Once you're in the room, the buttons show the ways to leave.", c: `The buttons call one of the two functions. Inside, they decide what the next ${c("job")} is.` },
    code: inp => source(inp.exit === "quiet"),
    run(inp, add) {
      const s = { at: "out", who: "hand", key: 0, free: KEYS.slice(), lost: [], sent: [], out: [], asked: [], told: "", path: "", tag: "", eg: false, played: false };
      add(null, s, "All three keys hang on the board. Anyone who wants to play takes one, and the next person needs it later.", `${c("free")} holds three connections that are ready to use. Connections and open files are limited, so everyone has to give theirs back.`);
      inp.first.forEach((k, i) => { s.eg = i === inp.first.length - 1; press(s, k, add, inp); });
      return null;
    },
    act(s, key, add, inp, o) { s.eg = false; press(s, key, lead(s, add, o), inp); },
    acts: s => s.at === "in" ? [{ k: "work", n: { e: "Play a song", c: "send()" }, ic: "play", more: true }, { k: "done", n: { e: "Finish", c: "end of the loop" }, ic: "check" }, { k: "early", n: { e: "Bus is early", c: "return" }, ic: "clock" }, { k: "error", n: { e: "String breaks", c: "raise" }, ic: "bug" }]
      : [{ k: "hand", n: { e: "Go in alone", c: "by_hand()" }, ic: "fwd" }, { k: "with", n: { e: "With caretaker", c: "with_block()" }, ic: "lock" }, ...(!s.free.length ? [{ k: "reset", n: { e: "New keys", c: "restart" }, ic: "sync" }] : [])],
    draw(s, { inp, code }) {
      const w = s.who === "with", p = s.path, tag = { error: code ? "ValueError" : "broken string", early: code ? "return" : "bus is early", end: code ? "loop ends" : "finished", done: code ? '"done"' : "all fine" }[s.tag];
      const nodes = [...(code ? [{ k: "out", x: 58, y: 100, box: true, bw: 88, v: "caller" }, { k: "enter", x: 180, y: 26, box: true, bw: 156, v: w ? "__enter__" : "free.pop()" }, { k: "in", x: 302, y: 100, box: true, bw: 88, v: w ? "with block" : "the loop" }, { k: "exit", x: 180, y: 174, box: true, bw: 156, v: w ? "__exit__" : "free.append(conn)" }]
        : [{ k: "out", x: 50, y: 112, lab: "top", pic: "house", v: "Outside" }, { k: "enter", x: 180, y: 48, pic: w ? "worker" : "key", lab: "top", v: w ? "Caretaker gives the key" : "You take a key" }, { k: "in", x: 310, y: 112, lab: "top", pic: "music", v: "In the room" }, { k: "exit", x: 180, y: 184, pic: w ? "worker" : "key", v: w ? "Caretaker takes the key" : "You hang it back" }])];
      for (const n of nodes) n.cls = p === "stop" && s.tag === "error" && n.k === "in" ? "bad" : p === "none" && n.k === "enter" ? "bad" : n.k === s.at ? "on" : (p === "go" && n.k === "enter") || (p === "exit" && n.k === "exit") || (p === "out" && n.k === "exit") ? "seen" : p === "short" && n.k === "exit" ? "dim" : "";
      const E = (a, b, on, v, cls) => ({ a, b, dir: true, v: on ? v : undefined, cls: on ? cls || "on" : "" });
      return [
        { t: "graph", h: code ? 198 : 230, mw: 460, cap: code ? (w ? "with_block" : "by_hand") : w ? "You go in with a caretaker at the door" : "You go in alone", alt: "The way in and the ways out", nodes, edges: [E("out", "enter", p === "go"), E("enter", "in", p === "go"), E("in", "exit", p === "toexit" || (p === "exit"), tag), E("exit", "out", p === "out" || p === "exit", p === "out" ? tag : undefined, p === "out" && s.tag === "error" ? "bad" : "on"), ...(w ? [] : [E("in", "out", p === "short", tag, "bad")])] },
        { t: "cells", k: "keys", cap: code ? "the three connections" : "The three keys", items: KEYS.map(n => { const lost = s.lost.includes(n), used = s.key === n; return { k: "k" + n, pic: code ? undefined : "key", v: code ? "c" + n : "Key " + n, sub: lost ? (code ? "leaked" : "lost") : used ? (code ? "in use" : "with you") : code ? "in free" : "on the board", cls: lost ? "bad" : used ? "on" : "" }; }) },
        code && w && s.told ? { t: "vars", k: "exc", half: true, more: true, cap: "__exit__ received", items: [["exc_type", s.at === "in" ? "…" : s.told, s.at === "exit" ? "on" : ""]] } : null,
        { t: "list", k: "heard", kind: "plain", half: true, more: true, cap: code ? "the caller got" : "What the office heard", items: s.out.map((o, i) => ({ k: "o" + i, v: code ? (o.r === "done" || o.r === "quit" ? `"${o.r}"` : o.r) : HEARD[o.r], cls: i === s.out.length - 1 && s.at === "out" ? "on" : "" })).slice(-4), empty: "nothing yet" },
      ];
    },
    goals: [
      { n: { e: "Lose a key on a day when nothing breaks", c: "Leak a connection without any exception" }, ok: x => x.s.out.some(o => o.who === "hand" && o.how === "early"), by: { inp: { exit: "tell", first: START }, acts: ["hand", "early"] },
        hint: { e: "When nothing breaks, what else can make you leave before the end of your list?", c: "Without an exception, what else ends a function before its last lines?" }, how: { e: "You go in alone, and your bus comes early. Hanging the key back was the last thing on your list, so you run off with it.", c: "It calls <code>by_hand</code> and uses <code>return</code> inside the loop. <code>free.append(conn)</code> stands further down and never runs." } },
      { n: { e: "With the caretaker, leave the room in three different ways", c: "Leave with_block in all three ways: end, return and exception" }, ok: x => ["done", "early", "error"].every(h => x.s.out.some(o => o.who === "with" && o.how === h)), by: { inp: { exit: "tell", first: START }, acts: ["with", "early", "with", "work", "done"] },
        hint: { e: "You have seen the broken string. Which other ways out does the room have?", c: "You have seen the exception. Which other ways out does the block have?" }, how: { e: "After the broken string come an early bus and a normal finish. All three ways go past the caretaker, so the key is back every time.", c: "After the exception come a <code>return</code> and a normal end. <code>__exit__</code> runs all three times, so nothing is leaked." } },
      { n: { e: "Break a string, and let the office believe that all is fine", c: "Raise an error inside, and still give the caller \"done\"" }, ok: x => x.s.out.some(o => o.how === "error" && o.r === "done"), by: { inp: { exit: "quiet", first: ["with", "work", "error"] } },
        hint: { e: "Who tells the office about the trouble? What if they say nothing?", c: "What decides if an exception goes on after __exit__?" }, how: { e: "The caretaker keeps quiet now. The key is hung back as before, but the office writes down \"all fine\" and never hears about the string.", c: "<code>__exit__</code> returns <code>True</code> now, so the exception ends there. The function goes on after the block and returns <code>\"done\"</code>." } },
    ],
    think: ["Whenever you open, borrow or lock something, ask: <b>what must happen on every way out?</b>", "Count the ways out of a block: the normal end, an early " + c("return") + ", and an exception.", "Clean up always, but hide an error almost never. Someone needs to hear about it."],
    life: ["Files: " + c("with open(path) as f:") + " closes the file, even if reading it fails.", "Locks: " + c("with lock:") + " lets the next thread in, whatever happens inside.", "Databases: a transaction is finished at the end of the block, or undone if there was an error."],
    map: [["A key", "A connection, an open file, a lock"], ["The caretaker gives you the key", c("__enter__") + ", whose result gets the name after " + c("as")], ["Being in the room", "The " + c("with") + " block"], ["The caretaker takes the key", c("__exit__")], ["Telling the office", c("return False") + ": the exception goes on"], ["Keeping quiet", c("return True") + ": the exception is swallowed"]],
    limit: `A caretaker could be ill, but ${c("__exit__")} runs on every way out of the block. It is skipped only when the whole program stops dead, for example because it is killed from outside or the power fails. ${c("try")} with ${c("finally")} gives the same promise, and ${c("@contextmanager")} is a shorter way to write your own.`,
    pre: `sent = []
def send(conn, event): sent.append(conn)
class Pause(BaseException): pass`,
    // a visit that isn't over yet is stopped by Pause, after the picture was taken
    py: (inp, acts) => `log, now, visits, inside = [], None, [], False
for a in ${JSON.stringify([...inp.first, ...acts].map(a => a === "early" ? "quit" : a))}:
    if a in ("hand", "with", "reset"): visits.append([a])
    else: visits[-1].append(a)
def look(): return [list(free), list(log), list(sent)]
def feed(events):
    global now
    yield from events
    if not events or events[-1] == "work":
        now = look()
        raise Pause
for kind, *events in visits:
    if kind == "reset": free[:] = ["c1", "c2", "c3"]; continue
    if events and events[-1] == "done": events = tuple(events[:-1]); it = iter(events)
    else: it = feed(events)
    try: log.append((by_hand if kind == "hand" else with_block)(it))
    except (ValueError, IndexError) as e: log.append(type(e).__name__)
    except Pause: pass
RESULT = now or look()`,
    out: R => { const s = R.steps[R.steps.length - 1].s, n = k => "c" + k; return [s.free.map(n), s.out.map(o => o.r), s.sent.map(n)]; },
  });
})();
}
// ==== pydeep.names ====
// Two people, notes and lists: a note only says where the lists are. What a change reaches depends on which papers are shared.
(() => {
  const NM = { a: "Ana", b: "Ben" }, MAX = 8, FULL = 4, Q = v => JSON.stringify(v), other = p => p === "a" ? "b" : "a";
  const WORDS = "jam tea ham fig pea oil nut rye yam pie cod dip kiwi lime corn salt".split(" ");
  // a[0].append("jam") and so on: who does it, which list, what kind. Every change brings words of its own
  const plan = ops => { let w = 0; return ops.map(o => { const p = o[0], k = o.slice(-1), i = +o[1], n = o.length === 2 ? 2 : 1, W = WORDS.slice(w, w += n); return o.length === 2 ? { p, k: "new", W, src: `${p} = [[${Q(W[0])}], [${Q(W[1])}]]` } : { p, i, W, k: k === "+" ? "add" : "swap", src: k === "+" ? `${p}[${i}].append(${Q(W[0])})` : `${p}[${i}] = [${Q(W[0])}]` }; }); };
  const HOW = { same: ["Both read Ana's note", "b = a"], shallow: ["Copy the note", "b = a[:]"], deep: ["Copy all the papers", "b = copy.deepcopy(a)"] };
  const src = ({ how, ops }) => ["import copy", "", 'a = [["bun"], ["egg"]]', HOW[how][1], ...plan(ops).map(x => x.src)].join("\n");
  // the real thing in small: obj holds every list by its number; a name or a place in a list is only such a number
  const fresh = (s, x) => { s.obj[s.next] = x; return s.next++; }, sheet = (s, A, B) => fresh(s, [fresh(s, [A]), fresh(s, [B])]);
  const say = x => ({ e: x.k === "new" ? `${NM[x.p]} starts again` : x.k === "add" ? `${NM[x.p]} writes "${x.W[0]}" on list ${x.i + 1}` : `${NM[x.p]} hangs up a new list ${x.i + 1}`, c: x.src });
  const DID = { same: { e: "Both read Ana's note", c: "b = a" }, shallow: { e: "Ben copies only the note", c: "b = a[:]" }, deep: { e: "Ben copies all the papers", c: "b = copy.deepcopy(a)" } };
  const share = (s, how) => { const o = s.obj[s.a]; s.b = how === "same" ? s.a : fresh(s, how === "shallow" ? o.slice() : o.map(i => fresh(s, s.obj[i].slice()))); };
  const apply = (s, x) => { if (x.k === "new") s[x.p] = sheet(s, ...x.W); else if (x.k === "add") s.obj[s.obj[s[x.p]][x.i]].push(x.W[0]); else s.obj[s[x.p]][x.i] = fresh(s, x.W.slice()); };
  const begin = () => { const s = { obj: {}, next: 1, a: 0, b: 0 }; s.a = sheet(s, "bun", "egg"); return s; };
  const seen = (s, p) => s.obj[s[p]].map(i => s.obj[i]), py = L => "[" + L.map(l => Array.isArray(l) ? py(l) : Q(l)).join(", ") + "]";
  const longest = (how, ops) => { const s = begin(); share(s, how); let m = 0; for (const x of plan(ops)) { apply(s, x); m = Math.max(m, ...Object.values(s.obj).filter(l => typeof l[0] === "string").map(l => l.length)); } return m; };
  const START = { how: "same", ops: ["a0+", "b1=", "b0+", "a0="] };
  PLAY({
    id: "pydeep.names",
    name: { e: "Who sees it when a list changes?", c: "Same object, shallow copy or deep copy" },
    story: { e: "Ana and Ben shop for a party. What to buy is on two shopping lists. Ana's note only says where they hang.", c: "<code>a</code> is a list of lists. Follow the arrows: a name only points at an object." },
    aim: { e: "See why one person's change sometimes reaches the other, and sometimes doesn't.", c: "See when a change through one name also shows through another name." },
    link: { e: "Ana and Ben are two names. The note is a list, and the shopping lists are lists inside it. Copying only the note is a shallow copy, copying all the papers is a deep copy.", c: "A name points at an object. <code>b = a</code> adds a name, <code>a[:]</code> copies the outer list, and <code>deepcopy</code> copies every level. What isn't copied is shared." },
    task: { e: "Find out for each change if the other person sees it, too.", c: "Find out for each line if the change also shows through the other name." },
    press: { e: "Press a list to write on it, \"list 1\" to hang up a new one, or a person to start again.", c: "Press an inner list to append, [0] to put a new list there, or a name to point it at a new list." },
    watch: { e: "The paper that changes. Follow its arrows back: do they come from one person or from both?", c: "The object that changes. Follow its arrows back: do they come from one name or from both?" },
    got: ({ how, ops }) => ({
      same: !ops.some(o => o.length === 2) ? { e: "Nobody made a copy. Ana and Ben read one note, and it leads both of them to the same lists. So a change on any of these papers reaches both.", c: "<code>b = a</code> copies nothing: one object now has two names. A change in place, with <code>append</code> or with <code>b[1] = [...]</code>, shows through both of them." } : { e: "Nobody made a copy. When two people read one paper, a change on it reaches both. Starting again with new papers changes nothing on the old ones, so the other person doesn't notice.", c: "<code>b = a</code> copies nothing: one object now has two names. A change in place shows through every name that points at it. <code>b = [...]</code> changes no object: it only moves the name." },
      shallow: !ops.some(o => o.length === 3 && o[2] === "=") ? { e: "Ben copied only the note, and the copy leads to the same lists. So a word on a shared list reaches both people. Only the note itself belongs to one person.", c: "<code>a[:]</code> is a shallow copy: a new outer list with the same inner lists. So <code>append</code> on an inner list shows through both names. Only the outer list is a list of its own." } : { e: "A copy of the note still leads to the same lists, so a word on a shared list reaches both people. A new list is different: only the note of the person who hung it up leads there.", c: "<code>a[:]</code> is a shallow copy: a new outer list with the same inner lists. <code>append</code> on a shared inner list shows through both names. <code>b[1] = [...]</code> changes only one outer list, so the other name doesn't see it." },
      deep: { e: "A copy protects only the papers that were really copied. Here that was the note and both lists, so whatever one person changes, the other never finds out.", c: "<code>deepcopy</code> makes a new list at every level, so no change through one name can show through the other. A shallow copy protects only the outer list." },
    })[how],
    quiz: { q: { e: "Ana, Ben and Cho read one note. Cho starts again with new papers. Then Ben writes \"milk\" on list 1. Who will find it?", c: "<code>a</code>, <code>b</code> and <code>c</code> point at one list. <code>c = []</code> runs, then <code>b.append(1)</code>. Which names show the 1?" },
      opts: [{ e: "Only Ben", c: "Only b" }, { e: "Ana and Ben", c: "a and b" }, { e: "Ana, Ben and Cho", c: "a, b and c" }], a: 1,
      why: { e: "Cho left the old papers without changing them, so nothing that is written there reaches Cho. Ana and Ben still read the same list.", c: "<code>c = []</code> only moves the name <code>c</code> to a new list. <code>append</code> changes the old list itself, and <code>a</code> and <code>b</code> still point at it." } },
    start: START,
    inputs: [{ k: "how", n: { e: "What does Ben do?", c: "How is b made?" }, t: "pick", opts: Object.keys(HOW).map(k => [k, { e: HOW[k][0], c: { same: "b = a", shallow: "a[:]", deep: "deepcopy(a)" }[k] }]) }],
    keep: true,
    check: ({ how, ops }) => ops.length > MAX ? "Eight changes are plenty. Go to the last step and take one back first." : Object.keys(HOW).some(h => longest(h, ops) > FULL) ? "That list is long enough. Press another one, or take the last change back." : "",
    turn: { inp: { how: "shallow", ops: ["b0+", "a1+", "a="] }, e: "Now Ben copies the note, but not the lists. Which changes reach the other person?", c: "Now <code>b</code> is a copy of the outer list. Which changes show through the other name?" },
    tries: [
      { n: { e: "Copy only the note", c: "Shallow copy" }, inp: { how: "shallow", ops: ["b0+", "b1=", "a0+"] } },
      { n: { e: "Copy everything", c: "Deep copy" }, inp: { how: "deep", ops: ["b0+", "a1+", "b0="] } },
      { n: { e: "Ben starts again", c: "b gets a new list" }, inp: { how: "same", ops: ["b0+", "a1+", "b="] } },
    ],
    random(r) { const K = ["0+", "1+", "0+", "1+", "0=", "1=", "="], inp = { how: Object.keys(HOW)[Math.floor(r() * 3)], ops: [] }, n = 3 + Math.floor(r() * 4); for (let i = 0; i < 20 && inp.ops.length < n; i++) { inp.ops.push("ab"[Math.floor(r() * 2)] + K[Math.floor(r() * K.length)]); if (longest("same", inp.ops) > 3 || longest("shallow", inp.ops) > 3) inp.ops.pop(); } return inp; },
    hint: { e: "Press a list to write on it. Press a line of a note to hang up a new list there. Press Ana or Ben, and they start again with new papers. If a paper belongs to both, Ben does it.", c: "Press an inner list for <code>append</code>, a place like <code>[0]</code> to put a new list there, a name to point it at something new. If both names lead there, <code>b</code> is used." },
    code: src,
    run({ how, ops }, add) {
      const s = Object.assign(begin(), { n: 0, now: null, changed: [], own: false, next1: null }), P = plan(ops);
      s.b = 0; s.now = { p: "a", k: "new" }; s.todo = { e: HOW[how][0], c: HOW[how][1] };
      add(3, s, "The note is one paper, and the two shopping lists are two more. The note only says where they hang.", "The outer list doesn't contain the inner ones. <code>a[0]</code> and <code>a[1]</code> point at them, just as the name <code>a</code> points at the outer list.");
      share(s, how); s.now = { p: "b", k: "copy" }; s.todo = P[0] ? say(P[0]) : null;
      const turn = k => k < P.length || how !== "same" || Q(ops) !== Q(START.ops) ? ["", ""] : [" Nothing was ever copied, so every change reached both.", " Nothing was ever copied, so every change showed through both names."];
      add(4, s, { same: "Ben gets no paper at all. Ana and Ben look at the same note, so they also use the same lists.", shallow: "There are two notes now. But only the places were copied, not the lists, so both notes lead to <b>the same two lists</b>.", deep: "Ben copied the note and both lists. Everything looks the same, but no paper is shared." }[how] + turn(0)[0],
        { same: "<code>=</code> never copies. <code>b</code> is one more name for the object that <code>a</code> points at.", shallow: "<code>a[:]</code> makes a new outer list. Its places hold the same inner lists, so this is a <b>shallow</b> copy.", deep: "<code>deepcopy</code> makes a new list at every level. The values are equal, but <code>a is b</code> is False, inside too." }[how] + turn(0)[1],
        { q: { e: `"${HOW[how][0]}": how many new papers does Ben need for that?`, c: `<code>${HOW[how][1]}</code>: how many new lists does Python make?` }, opts: [{ e: "Three", c: "3" }, { e: "One", c: "1" }, { e: "None", c: "0" }], a: { deep: 0, shallow: 1, same: 2 }[how], why: { same: { e: "Nothing is copied when two people read one note.", c: "Assignment gives the object one more name. Nothing is copied, however big the list is." }, shallow: { e: "Only the note is copied. The lists stay where they hang.", c: "Only the outer list is new. The inner ones aren't copied." }, deep: { e: "One note and two lists. Nothing is shared after that.", c: "One outer list and two inner ones: every level is copied." } }[how] });
      const asked = {};
      P.forEach((x, k) => {
        const { p, i } = x, o = other(p), N = NM[p], M = NM[o], oneNote = s.a === s.b, was = Q(seen(s, o)), lists = i !== undefined && s.obj[s.a][i] === s.obj[s.b][i], place = `<code>${o}[${i}]</code>`;
        const old = i === undefined ? [] : seen(s, o)[i].slice(); apply(s, x); const hit = Q(seen(s, o)) !== was, gone = x.k === "swap" ? oneNote || !lists : x.k === "new" && !oneNote;
        s.n = k + 1; s.now = x; s.changed = hit ? ["a", "b"] : [p]; s.todo = P[k + 1] ? say(P[k + 1]) : null; if (x.k === "add" && !lists) s.own = true;
        let q = null;
        if (!asked[x.k]) {
          asked[x.k] = 1;
          q = x.k === "add" ? { q: { e: `${N} is going to write "${x.W[0]}" on list ${i + 1}. What will ${M} find on list ${i + 1}?`, c: `Next: <code>${x.src}</code>. What is ${place} after that?` }, opts: [{ e: old.join(", "), c: py(old) }, { e: old.concat(x.W).join(", "), c: py(old.concat(x.W)) }], a: hit ? 1 : 0, why: hit ? { e: "They read the same list, so everyone who is led there finds the new word.", c: `<code>append</code> changes the object itself, and ${place} points at that same object.` } : { e: `There are two different papers called list ${i + 1}. ${M} only ever looks at the other one.`, c: `${place} is another object, with values of its own.` } }
            : x.k === "swap" ? { q: { e: `${N} is going to hang up a new list ${i + 1} and change the note, so that it leads there. Where does ${M} end up?`, c: `Next: <code>${x.src}</code>. What is ${place} after that?` }, opts: [{ e: "At the new list", c: py(x.W) }, { e: `At the list ${M} had before`, c: py(old) }], a: hit ? 0 : 1, why: hit ? { e: `There is only one note. When it changes, it changes for ${M} too.`, c: `This line changes the outer list, and <code>${o}</code> is that same outer list.` } : { e: `Only ${N}'s note changes. ${M} has another one.`, c: `This line changes only the outer list of <code>${p}</code>, and <code>${o}</code> has its own.` } }
              : { q: { e: `${N} is going to put the note down and start again with new papers. What does ${M} have after that?`, c: `Next: <code>${x.src}</code>. What is <code>${o}</code> after that?` }, opts: [{ e: `The same new papers as ${N}`, c: `The same new list as ${p}` }, { e: "Nothing at all", c: "It doesn't exist any more" }, { e: "The same papers as before", c: "The same as before" }], a: 2, why: { e: `Putting a note down changes nothing on it. ${M} can go on reading.`, c: `<code>${p} = ...</code> only moves the name <code>${p}</code>. It doesn't touch the object it pointed at before.` } };
        }
        const bin = gone ? x.k === "swap" ? [" Nobody is led to the old list any more, so it goes in the bin.", " Nothing points at the old inner list now, so Python throws it away."] : [` Nobody needs ${N}'s old note any more.`, ` Nothing points at the old outer list now, so Python throws it away.`] : ["", ""];
        const T = x.k === "add" ? hit ? [oneNote ? `${N} writes "${x.W[0]}". There is only one list ${i + 1}, so ${M} finds the word there, too.` : `${N} writes "${x.W[0]}". There are two notes, but both lead to <b>this one list</b>. So ${M} finds the word, too.`, `<code>append</code> changes the list <b>in place</b>. <code>a[${i}] is b[${i}]</code> is True, so the change shows through both names.`]
            : [`${N} writes "${x.W[0]}". But Ana's list ${i + 1} and Ben's list ${i + 1} are two different papers, so ${M} never finds it.`, `<code>append</code> changes one list in place. ${place} is another object, so <code>${o}</code> stays as it was.`]
          : x.k === "swap" ? hit ? [`${N} hangs up a new list ${i + 1}. The one note they both read leads there now, so ${M} finds the new list, too.`, `This changes the outer list in place. <code>a is b</code> is True, so <code>${o}</code> shows the new inner list as well.`]
            : [`${N} hangs up a new list ${i + 1}, and only ${N}'s own note changes. ${M}'s note still leads to ${lists ? "the old list" : `${M}'s own list`} ${i + 1}.`, `Only the outer list of <code>${p}</code> changes. ${place} still points at ${lists ? "the old inner list" : "its own inner list"}.`]
          : [`${N} starts again with new papers. Nothing on the old ones has changed, so ${M} doesn't notice.`, `This changes no list at all. It only makes the name <code>${p}</code> point at a new one, and <code>${o}</code> stays where it was.`];
        add(5 + k, s, T[0] + bin[0] + turn(k + 1)[0], T[1] + bin[1] + turn(k + 1)[1], q);
      });
      return [seen(s, "a"), seen(s, "b"), s.a === s.b, [0, 1].map(i => s.obj[s.a][i] === s.obj[s.b][i])];
    },
    draw(s, { inp, code, end }) {
      const one = s.b && s.a === s.b, Y = one ? { a: [92, 126], b: [92, 126] } : { a: [38, 72], b: [147, 181] }, did = !s.b ? { e: "Ana's note leads to two lists", c: 'a = [["bun"], ["egg"]]' } : s.now.k === "copy" ? DID[inp.how] : say(s.now), nodes = [], edges = [], done = {}, has = ["a", "b"].filter(p => s[p]), now = s.now, can = s.b ? 1 : 0, x = now.k, tap = o => can ? `${s.n}:${o}` : undefined;
      const wide = id => Math.max(64, (code ? py(s.obj[id]) : s.obj[id].join(", ")).length * (code ? 6.1 : 6.8) + 16);
      const by = f => has.includes("b") && f("b") ? "b" : "a";   // who does it: Ben, if both can
      for (const p of has) {
        const on = now.p === p, o = s[p], sh = "s" + o, mine = s[now.p] === o;   // mine: the note that is read by the person who does something
        nodes.push({ k: p, x: 21, y: p === "a" ? 55 : 164, r: 18, ...(code ? {} : { pic: p === "a" ? "woman" : "man", pw: 38 }), v: code ? p : NM[p], tap: tap(p + "="), lbl: code ? `Point ${p} at a new list` : `${NM[p]} starts again with new papers`, cls: on ? "on" : "" });
        if (!done[sh]) {
          done[sh] = 1; nodes.push({ k: "t" + o, x: 67, y: Y[p][0] + 17, r: 1, v: "" }, ...(one ? code ? [100, 118] : [96, 112] : [80, 96]).map((X, i) => ({ k: "h" + o + i, x: X, y: Y[p][0] - 26, hide: true, v: "" })));
          edges.push({ k: "h" + o, a: "h" + o + 0, b: "h" + o + 1, v: code ? "outer list" : "the note" });
          s.obj[o].forEach((id, i) => {
            const w = by(q => s[q] === o); nodes.push({ k: sh + "-" + i, x: 93, y: Y[p][i], box: true, bw: 48, v: code ? `[${i}]` : `list ${i + 1}`, tap: tap(w + i + "="), lbl: code ? `Put a new list at ${w}[${i}]` : `${NM[w]} hangs up a new list ${i + 1}`, cls: mine && x === "swap" && now.i === i ? "on" : "" });
            if (!done[id]) { done[id] = 1; const X = Math.min(180, 356 - wide(id)), L = s.obj[id], v = code ? py(L) : L.join(", "), bw = wide(id), u = by(q => s.obj[s[q]][i] === id); nodes.push({ k: "g" + id, x: X - 3, y: Y[p][i] + (i ? 5 : -5), r: 1, v: "" }, { k: "l" + id, x: X + bw / 2, y: Y[p][i] + (i ? 5 : -5), box: true, bw, v, tap: tap(u + i + "+"), lbl: code ? `Append a word to ${u}[${i}]` : `${NM[u]} writes on this list`, cls: x === "new" ? mine ? "on" : "" : (x === "add" || x === "swap") && s.obj[s[now.p]][now.i] === id ? "on" : "" }); }
            nodes.push({ k: "f" + sh + "-" + i, x: 118, y: Y[p][i], r: 1, v: "" });
            edges.push({ k: sh + "-" + i, a: "f" + sh + "-" + i, b: "g" + id, dir: true, cls: mine && now.i === i ? "on" : "" });
          });
        }
        edges.push({ k: "n" + p, a: p, b: "t" + o, dir: true, cls: on ? "on" : "" });
      }
      const line = p => ({ k: p, v: `${code ? p + " is " : NM[p] + " finds: "}${code ? py(seen(s, p)) : seen(s, p).map(l => l.join(", ")).join(" | ")}`, sub: !s.n ? "" : s.changed.includes(p) ? "changed" : "as before", cls: s.n && s.changed.includes(p) ? "on" : "" });
      return [
        { t: "graph", k: "pic", h: 210, mw: 520, can: code ? "Press a list, a place or a name" : "Press a list, a line of a note or a person", cap: code ? did.c : did.e, alt: "Who is led to which lists", nodes, edges },
        { t: "lines", k: "see", more: true, prose: true, items: has.map(line) },
        end ? s.n ? { t: "cells", k: "undo", items: [{ k: "u", v: code ? "Remove the last line" : "Take the last change back", tap: "undo" }] } : null : inp.mine === s.n && s.b ? { t: "lines", k: "todo", prose: true, items: [{ k: "m", cls: "on", v: "Press Next to see your change: " + (code ? s.todo.c : s.todo.e) }] } : { t: "text", k: "todo", more: true, v: "Next: " + (code ? s.todo.c : s.todo.e) },
      ];
    },
    tap(k, s, inp) { if (k === "undo") { inp.ops.pop(); delete inp.mine; } else { const [n, o] = k.split(":"); inp.mine = +n; inp.ops = inp.ops.slice(0, +n).concat(o); } return { inp }; },
    goals: [
      { n: { e: "Get to a point where Ana and Ben share list 1, but not list 2", c: "Make a[0] is b[0] True and a[1] is b[1] False" }, ok: x => x.end && x.result[3][0] && !x.result[3][1], by: { inp: { how: "shallow", ops: ["b1="] } },
        hint: { e: "Which kind of copy shares both lists at first? And what then separates only one of them?", c: "Which kind of copy shares both inner lists at first? And what then separates only one?" }, how: { e: "Ben copies only the note, so both lists are shared. Then Ben hangs up a new list 2, and only Ben's note leads there. List 1 is still shared.", c: "<code>a[:]</code> shares both inner lists. Then <code>b[1] = [...]</code> puts a new list into <code>b</code> only, so just <code>a[0] is b[0]</code> is still True." } },
      { n: { e: "Ben copies only the note. Let someone write on a list without the other one noticing", c: "With b = a[:], call append so that only one of the two names shows it" }, ok: x => x.end && x.inp.how === "shallow" && x.s.own, by: { inp: { how: "shallow", ops: ["b0=", "b0+"] } },
        hint: { e: "While both notes lead to one list, both people see each word. What has to happen first?", c: "While both lead to one inner list, both show each change. What has to happen first?" }, how: { e: "First Ben hangs up a new list 1, and only Ben's note leads there. What Ben then writes on it, Ana never finds.", c: "First <code>b[0] = [...]</code> gives <code>b</code> an inner list of its own. The <code>append</code> after that changes only this list, and <code>a</code> doesn't show it." } },
      { n: { e: "Both read Ana's note. With one single change, make them share nothing at all", c: "With b = a, make a and b share nothing, using one line" }, ok: x => x.end && x.inp.how === "same" && x.inp.ops.length === 1 && !x.result[2] && !x.result[3].some(Boolean), by: { inp: { how: "same", ops: ["b="] } },
        hint: { e: "A change on the shared note reaches both. What can Ben do without changing any paper?", c: "A change in place reaches both names. Which kind of line changes no object at all?" }, how: { e: "Ben starts again with new papers. The old note isn't changed, Ben only stops using it. So after that, no paper belongs to both.", c: "<code>b = [...]</code> changes no list. It only moves the name <code>b</code> to a new one, so <code>a</code> and <code>b</code> have nothing in common after that." } },
    ],
    think: ["For every line, ask: does it <b>change an object</b> (<code>append</code>, <code>x[0] = ...</code>) or does it <b>move a name</b> (<code>x = ...</code>)?", "Draw the arrows when a program surprises you. A change shows up through every arrow that leads to the changed object.", "A flat list needs only <code>a[:]</code>. With lists inside lists, copy every level you want to change, or use <code>copy.deepcopy</code>.", "Backtracking: <code>res.append(path)</code> stores the same list again and again. Store <code>path[:]</code>."],
    life: ["Sending a link to a shared document, or sending a copy of the file: only with the link does everyone see later changes.", "A shortcut on a computer's desktop leads to the file. Copying the shortcut doesn't copy the file.", "Two people with one bank account: when one pays, the other sees less money too."],
    map: [["Ana, Ben", "The names <code>a</code> and <code>b</code>"], ["The note that says where the lists hang", "The outer list"], ["A shopping list", "An inner list"], ["Both read one note", "<code>b = a</code>"], ["Copying only the note", "A shallow copy: <code>a[:]</code>"], ["Copying the note and the lists", "<code>copy.deepcopy(a)</code>"], ["Writing on a list", "<code>append</code>, a change in place"], ["Starting again with new papers", "<code>b = ...</code>, moving a name"]],
    limit: "The words are objects too, and the inner lists point at them. A shallow copy of a list shares its words, but that never shows: text and numbers are immutable, so nobody can change them in place.",
    // the shown lines are run in a clean place, one after the other
    pre: `def go(src):
    g = {}
    exec(compile(src, "<shown>", "exec"), g)
    a, b = g["a"], g["b"]
    return [a, b, a is b, [a[0] is b[0], a[1] is b[1]]]`,
    py: inp => `go(${Q(src(inp))})`,
  });
})();
// ==== pydeep.oop ====
{
// A family of rule books: every question starts at the object itself and climbs to its class and the class above, until somebody has an answer.
(() => {
  const UP = { nara: "Station", Station: "Shop" }, T = { Shop: 18, Station: 22, nara: 23, oslo: 20 }, KEYS = ["Shop", "Station", "nara", "oslo"], Q = v => JSON.stringify(v), cap = w => w[0].toUpperCase() + w.slice(1);
  const TOWN = { nara: "Nara", oslo: "Oslo" }, BOOK = { Shop: "the head office", Station: "the station rules", nara: "Nara's own book", oslo: "Oslo's own book" }, KIND = { nara: () => "Station", oslo: i => i.kind };
  const chain = (who, i) => { const c = KIND[who](i); return c === "Station" ? [who, "Station", "Shop"] : [who, "Shop"]; };
  const has = (i, k, name) => name === "city" ? k in TOWN : i.own.includes(k + "." + name);
  const other = w => w === "nara" ? "oslo" : "nara";
  // the program for these rules, and the line number of every part of it
  const program = i => {
    const L = [], at = {}, put = (k, ...x) => { at[k] = L.length + 1; L.push(...x); };
    put("Shop", "class Shop:"); if (has(i, "Shop", "closes")) put("Shop.closes", "    closes = 18");
    L.push("    def __init__(self, city):"); put("init", "        self.city = city");
    if (has(i, "Shop", "sign")) { L.push("    def sign(self):"); put("Shop.sign", '        text = f"{self.city}: open until "'); put("time", "        return text + str(self.closes)"); }
    L.push("", "class Station(Shop):"); if (has(i, "Station", "closes")) L.push("    closes = 22");
    if (has(i, "Station", "sign")) { L.push("    def sign(self):"); put("Station.sign", '        return "Track 1, " + super().sign()'); }
    if (!has(i, "Station", "closes") && !has(i, "Station", "sign")) L.push("    pass");
    L.push(""); put("nara", 'nara = Station("Nara")'); put("oslo", `oslo = ${i.kind}("Oslo")`);
    for (const k of ["nara", "oslo"]) if (has(i, k, "closes")) put(k + ".closes", `${k}.closes = ${T[k]}`);
    put("p1", `print(${i.who}.sign())`); put("p2", `print(${other(i.who)}.sign())`);
    return { src: L.join("\n"), at };
  };
  // the same search without a picture: what the sign says, or why it can't be made
  const find = (i, who, name, from = 0) => chain(who, i).slice(from).find(k => has(i, k, name));
  const answer = (i, who) => { const f = find(i, who, "sign"), cl = KIND[who](i); if (!f) return { err: `'${cl}' object has no attribute 'sign'` }; if (!has(i, "Shop", "sign")) return { err: "'super' object has no attribute 'sign'" }; const c = find(i, who, "closes"); return c ? { v: `${f === "Station" ? "Track 1, " : ""}${TOWN[who]}: open until ${T[c]}`, from: c } : { err: `'${cl}' object has no attribute 'closes'` }; };
  const START = { who: "nara", kind: "Shop", own: ["Shop.closes", "Shop.sign", "Station.closes"] }, ALL = ["Shop.closes", "Shop.sign", "Station.closes", "Station.sign", "nara.closes", "oslo.closes"];
  PLAY({
    id: "pydeep.oop",
    name: { e: "Whose rule counts?", c: "Attribute lookup: object, class, parent" },
    story: { e: "Two shops of one chain make a door sign. Each looks in its own rule book first, then in the books above it.", c: "<code>nara.closes</code> is looked up on the object, then on its class, then on the parent class. The first one found wins." },
    aim: { e: "See where a shop finds its rule, and which one counts when several books have one.", c: "See where Python looks for an attribute, and which one counts when there are several." },
    link: { e: "Each shop's book is an object, and the book above it is its class. The head office is the parent class. A shop inherits every rule it doesn't write down itself.", c: "Python looks on the object, then in its class, then in the parent class, and takes the first one it finds. <code>self</code> is the object in front of the dot." },
    task: { e: "Find out which book each shop gets its closing time from.", c: "Find out on which object or class each <code>closes</code> is found." },
    press: { e: "Press a rule to add it or take it out. Press a shop to let it go first.", c: "Press an attribute to add or remove it. Press nara or oslo to call it first." },
    watch: { e: "The book where each search starts, and the book where it ends.", c: "Where each search starts, and on which object or class it ends." },
    got: { e: "What all shops share is written once, in a book higher up. Each shop looks in its own book first and then goes up, and the first answer counts. So one shop can differ without changing the others.", c: "A value in the class is shared by all its objects. The same name on one object hides it for that object only. Python looks on the object, then on its class, then on the parent class, and takes the first one it finds." },
    quiz: { q: { e: "40 shops use the closing time of the head office. One of them now writes down its own. Then the head office changes its time. How many shops use the new one?", c: "40 objects read <code>closes</code> from <code>Shop</code>. One gets <code>x.closes = 20</code>. Then <code>Shop.closes = 19</code> runs. How many of the 40 show 19?" },
      opts: [{ e: "None, each shop keeps the old time", c: "None, each object keeps the old value" }, "All 40", "39"], a: 2,
      why: { e: "No shop has a copy of the time. Each one looks it up when it needs it, so it finds the new one. Only the shop with a time of its own never looks that high.", c: "The value isn't copied into the objects. Every read climbs to the class and finds the new one. Only the object with its own <code>closes</code> stops before that." } },
    start: START,
    inputs: [
      { k: "who", n: { e: "Who makes a sign first?", c: "First call" }, t: "pick", opts: [["nara", { e: "Nara shop", c: "nara.sign()" }], ["oslo", { e: "Oslo shop", c: "oslo.sign()" }]] },
      { k: "kind", n: { e: "What kind of shop is Oslo?", c: "oslo is made from" }, t: "pick", opts: [["Shop", { e: "Ordinary", c: "Shop" }], ["Station", { e: "Station shop", c: "Station" }]] },
    ],
    turn: { inp: { who: "oslo", kind: "Shop", own: ["Shop.closes", "Shop.sign", "Station.closes", "oslo.closes"] }, e: "Now Oslo goes first, and has written down a closing time of its own. Which ones are on the signs?", c: "Now <code>oslo</code> goes first, and has a <code>closes</code> of its own. Which value does each sign show?" },
    tries: [
      { n: { e: "Nara has its own rule", c: "Shadow a class value" }, inp: { who: "nara", kind: "Station", own: ["Shop.closes", "Shop.sign", "Station.closes", "nara.closes"] } },
      { n: { e: "Station shops add a line", c: "Override with super()" }, inp: { who: "nara", kind: "Shop", own: ["Shop.closes", "Shop.sign", "Station.closes", "Station.sign"] } },
      { n: { e: "Nobody knows the time", c: "AttributeError" }, inp: { who: "nara", kind: "Shop", own: ["Shop.sign"] } },
    ],
    random(r) { const P = [.8, .9, .5, .4, .4, .4]; return { who: r() < .5 ? "nara" : "oslo", kind: r() < .5 ? "Shop" : "Station", own: ALL.filter((_, k) => r() < P[k]) }; },
    hint: { e: "Press a rule to add it or take it out. A dashed box means: no such rule in this book. Press the name of a shop to let it go first.", c: "Press an attribute to add or remove it. A dashed box means: not defined there. Press <code>nara</code> or <code>oslo</code> to call it first." },
    code: i => program(i).src,
    run(inp, add) {
      const { at } = program(inp), who = inp.who, W = TOWN[who], C = KIND[who](inp), two = other(who), out = [], path = chain(who, inp);
      const s = { who, ask: "", self: "", look: [], hit: "", sign: "", out, bad: false }, OWN = ["nara", "oslo"].filter(k => has(inp, k, "closes"));
      const oop = k => k in TOWN ? `<code>${k}</code> itself` : `the class <code>${k}</code>`;
      const fail = (msg, e, c) => { s.bad = true; s.sign = ""; s.hit = ""; add(null, s, e, c); return { out, err: msg }; };
      add([at.nara, at.init, at.oslo, at.init, ...OWN.map(k => at[k + ".closes"])], s, `Every shop gets a rule book of its own. ${OWN.length ? `The town is in it, and ${OWN.map(k => TOWN[k]).join(" and ")} also wrote down a closing time.` : "So far there is only the town in it, because everything else can be looked up higher."}`,
        `<code>__init__</code> runs once for each object. <code>self</code> is the new object, so each one gets a <code>city</code> of its own.${OWN.length ? ` <code>${OWN[0]}.closes = ${T[OWN[0]]}</code> also puts a value on the object itself.` : ""}`);
      // one search: a step for every place it looks in
      const search = (name, E, first, qs = {}, from = 0) => {
        s.ask = name; s.look = []; s.hit = "";
        const places = path.slice(from);
        for (let n = 0; n < places.length; n++) {
          const k = places[n], yes = has(inp, k, name), last = n === places.length - 1; s.look = places.slice(0, n + 1); s.hit = yes ? k : "";
          const [e0, c0, l] = n ? ["", "", null] : first;
          if (yes) return [k, e0, c0, l, qs[n] || (n === places.length - 1 ? qs.last : null)];
          add(l, s, `${e0}${cap(BOOK[k])} ${k === "Station" ? "say" : "says"} nothing about ${E}${last ? ", and there is no book above it" : `, so ${W} looks one book higher`}.`,
            `${c0}There is no <code>${name}</code> on ${oop(k)}${last ? ", and there is no class left to ask" : `, so Python goes on to ${oop(places[n + 1])}`}.`, qs[n] || null);
        }
        return null;
      };
      let f = search("sign", "how to make a sign", [`${W} wants to make a door sign. `, `<code>${who}.sign()</code>: Python first looks up <code>sign</code>. `, at.p1], {
        1: { q: { e: `${W}'s own book doesn't say how to make a sign. What happens?`, c: `<code>${who}</code> has no <code>sign</code> of its own. What does Python do?` }, opts: [{ e: "No sign can be made", c: "It stops with an error" }, { e: `${W} asks the other shop`, c: `It looks on ${two}` }, { e: "The next book above may know", c: `It looks in the class ${C}` }], a: 2, why: { e: `${W} is ${C === "Station" ? "a station shop" : "an ordinary shop"}, so the ${C === "Station" ? "station rules" : "rules of the head office"} count for it too.`, c: `<code>${who}</code> was made from <code>${C}</code>, so everything in that class can be used through it.` } },
      });
      if (!f) return fail(`'${C}' object has no attribute 'sign'`, `No book on the way up says how to make a sign${KEYS.some(k => has(inp, k, "sign")) ? ". The station rules don't count for an ordinary shop" : ""}. The work stops here.`, `<code>AttributeError: '${C}' object has no attribute 'sign'</code>. The program stops.`);
      add(f[3], s, `${cap(BOOK[f[0]])} ${f[0] === "Station" ? "have" : "has"} the instructions. They were written for every ${f[0] === "Station" ? "station shop" : "shop"}, so "your" in them means ${W}'s this time.`, `Found in <code>${f[0]}</code>. Python calls it with <code>self = ${who}</code>: the code belongs to the class, but it works on this object.`, f[4]);
      s.self = who; let pre = "";
      if (f[0] === "Station") {
        s.sign = pre = "Track 1, "; s.ask = "sign"; s.look = ["Station"]; s.hit = "";
        add(at["Station.sign"], s, `Station shops start with "Track 1". Then their rules say: go on the way the head office does it.`, `${has(inp, "Shop", "sign") ? "<code>Station.sign</code> <b>overrides</b> <code>Shop.sign</code>." : "This is the code in <code>Station</code>."} <code>super().sign()</code> goes on to search <b>above</b> <code>Station</code>${has(inp, "Shop", "sign") ? ", so the old code can still be used" : ""}.`);
        f = search("sign", "how to make a sign", ["", "", null], {}, 2);
        if (!f) return fail("'super' object has no attribute 'sign'", "The station rules count on the head office, but it has no instructions any more. The work stops here.", `<code>AttributeError: 'super' object has no attribute 'sign'</code>. The program stops.`);
        add(null, s, `The head office has the instructions. They are still used <b>for ${W}</b>, not for the head office.`, `<code>Shop.sign</code> is found, and <code>self</code> is still <code>${who}</code>.`);
      }
      s.sign = pre + "..."; search("city", "", ["", "", null]); s.sign = `${pre}${W}: open until ...`; s.look = [who]; s.ask = "city"; s.hit = who;
      add(at["Shop.sign"], s, `"Write your town." That is in ${W}'s own book, so nobody else has to be asked.`, `<code>self.city</code>: the search begins at <code>self</code>, which is <code>${who}</code>. <code>__init__</code> put the value there.`);
      const c = find(inp, who, "closes"), all = path.filter(k => has(inp, k, "closes")).map(k => T[k]).reverse(), opts = all.map(v => ({ e: `${v}`, c: `${v}` })).concat({ e: "None, the work stops", c: "None, there is an error" });
      const qz = { q: { e: `Now the instructions of the head office say: "Write your closing time." Which one goes on ${W}'s sign?`, c: `The code in <code>Shop</code> now needs <code>self.closes</code>. Which value does it get?` }, opts: all.length < 1 ? [{ e: "0", c: "0" }, { e: "18, as usual", c: "18" }, opts[0]] : opts, a: all.length < 1 ? 2 : c ? all.indexOf(T[c]) : opts.length - 1,
        why: !c ? { e: `Neither ${W}'s own book nor a book above it has a closing time.`, c: "No default is made up. If nobody has the name, that's an error." } : c === who ? { e: `The search begins at ${W}'s own book, and it ends at the first answer.`, c: `<code>${who}</code> has its own <code>closes</code>. It hides the ones in the classes.` } : { e: `It doesn't matter who wrote the instructions. "Your" means ${W}, so the search begins at ${W} again.`, c: `<code>self</code> is <code>${who}</code>, so the search starts at <code>${who}</code> again and not in the class where the code is.` } };
      f = search("closes", "a closing time", [`"Write your closing time" is a new question, so the search starts over. `, `<code>self.closes</code> is a new search, and it starts at <code>${who}</code> again. `, at.time], { 0: qz });
      if (!f) return fail(`'${C}' object has no attribute 'closes'`, `${W} finds no closing time on the way up, so the sign can't be finished. The work stops here.`, `<code>AttributeError: '${C}' object has no attribute 'closes'</code>. The program stops, and the second <code>print</code> never runs.`);
      const v = T[c], above = path.slice(path.indexOf(c) + 1).filter(k => has(inp, k, "closes"));
      s.sign = `${pre}${W}: open until ${v}`;
      add(null, s, `${f[1]}${cap(BOOK[c])} ${c === "Station" ? "say" : "says"} ${v}.`+ ` ${above.length ? `The first answer counts, so nobody reads the ${T[above[0]]} ${above[0] === "Shop" ? "of the head office" : "in the station rules"}.` : "That's the first answer, so it counts."}`, `${f[2]}Found on ${oop(c)}: <code>${v}</code>. ${above.length ? `It <b>hides</b> the ${T[above[0]]} in <code>${above[0]}</code>, which is still there.` : "The search ends at the first one it finds."}`, f[4]);
      out.push(s.sign); s.self = ""; s.ask = ""; s.look = []; s.hit = ""; const A = answer(inp, two), W2 = TOWN[two], C2 = KIND[two](inp);
      const poolT = KEYS.filter(k => has(inp, k, "closes")).map(k => T[k]).sort(), q2 = A.v ? { q: { e: `Now ${W2} makes a sign the same way. Which closing time will be on it?`, c: `Now <code>${two}.sign()</code> runs. Which closing time does it show?` }, opts: poolT.map(String).concat("None, it can't be made"), a: poolT.indexOf(T[A.from]), why: { e: `${W2} is ${C2 === "Station" ? "a station shop" : "an ordinary shop"}${A.from === two ? " with a closing time of its own" : `. The first closing time on its way up is in ${A.from === "Shop" ? "the book of the head office" : "the station rules"}`}.`, c: `The way for <code>${two}</code> is ${chain(two, inp).map(k => `<code>${k}</code>`).join(", then ")}. The first <code>closes</code> on it is ${T[A.from]}.` } } : null;
      s.who = two; const more = Q(inp) === Q(START) ? [` So its sign says ${T[A.from]}, not ${v}.`, ` <code>Station</code> isn't on its way up, so the ${v} isn't seen.`] : ["", ""];
      if (A.v) { out.push(A.v); s.sign = A.v; s.look = chain(two, inp).slice(0, chain(two, inp).indexOf(A.from) + 1); s.hit = A.from; s.ask = "closes"; const same = A.from === c;
        const from = k => k in TOWN ? "its own book" : BOOK[k], end = same ? "Change that rule once, and both signs change" : two === "oslo" && A.from === "Shop" && has(inp, "Station", "closes") ? "The station rules don't count for Oslo, an ordinary shop" : "Each shop takes the first answer on its way up";
        if (!more[0]) add([at.p2, at["Shop.sign"], at.time], s, same ? `${W} and ${W2} both got their closing time from ${BOOK[c]}. ${end}.` : `${W} got the ${v} from ${from(c)}, and ${W2} got the ${T[A.from]} from ${from(A.from)}. ${end}.`, `The same method, but now <code>self</code> is <code>${two}</code>. ${same ? `Both objects share the one <code>closes</code> in <code>${A.from}</code>.` : `<code>${who}</code> found <code>closes</code> on ${oop(c)}, and <code>${two}</code> on ${oop(A.from)}.`}`, q2);
        else add([at.p2, at["Shop.sign"], at.time], s, `${two === "oslo" && C2 === "Shop" && A.from === "Shop" ? "Oslo looks in its own book and then goes straight to the head office. It's an ordinary shop, so the station rules don't count for it" : `${W2} looks things up in the same way${same ? `, and finds the same rule as ${W}. Change it once, and both signs change` : `, but the first answer on its way up is another one`}`}.${more[0]}`, `The same method, but now <code>self</code> is <code>${two}</code>. ${same ? `Both objects share the one <code>closes</code> in <code>${A.from}</code>.` : `The search finds <code>closes</code> on ${oop(A.from)}.`}${more[1]}`, q2);
        return { out, err: "" }; }
      s.sign = "";
      s.bad = true; const what = A.err.endsWith("'sign'") ? "sign" : "closes"; s.ask = what; s.look = chain(two, inp);
      add(at.p2, s, `${W2} looks things up in the same way, but no book on its way up has ${what === "sign" ? "instructions for a sign" : "a closing time"}. ${two === "oslo" && C2 === "Shop" ? "The station rules don't count for an ordinary shop." : "Its sign can't be made."}`, `<code>AttributeError: ${A.err}</code>. ${two === "oslo" && C2 === "Shop" ? "<code>Station</code> isn't on the way from <code>oslo</code> up, so it isn't searched." : "The program stops here."}`);
      return { out, err: A.err };
    },
    draw(s, { inp, code }) {
      const nodes = [], edges = [], pos = { Shop: [180, 18], Station: [90, 104], nara: [90, 190], oslo: [270, 190] }, name = code ? { Shop: "class Shop", Station: "class Station(Shop)", nara: "nara", oslo: "oslo" } : { Shop: "Head office", Station: "Station shops", nara: "Nara shop", oslo: "Oslo shop" };
      const slot = (k, a) => { const on = has(inp, k, a); return a === "city" ? (code ? `city "${TOWN[k]}"` : "in " + TOWN[k]) : a === "sign" ? (on ? (code ? "sign()" : k === "Shop" ? "sign rule" : "add Track 1") : code ? "no sign" : "no sign rule") : on ? (code ? "closes " : "until ") + T[k] : code ? "no closes" : "no time"; };
      for (const k of KEYS) {
        const [x, y] = pos[k], inst = k in TOWN, cur = s.look[s.look.length - 1] === k;
        if (!code) nodes.push({ k: k + ".pic", x: x - 65, y, pic: { Shop: "office", Station: "station" }[k] || "shop", pw: 34, v: "", tap: inst ? "who:" + k : undefined, lbl: `Let ${name[k]} go first`, cls: cur ? "on" : s.look.includes(k) || !s.look.length && s.who === k ? "seen" : "" });
        nodes.push({ k, x: code ? x : x + 17, y, box: true, bw: code ? 164 : 130, v: name[k], tap: inst ? "who:" + k : undefined, lbl: code ? `Call ${k}.sign() first` : `Let ${name[k]} go first`, cls: cur ? "on" : s.look.includes(k) || !s.look.length && s.who === k ? "seen" : "" });
        [inst ? "city" : "sign", "closes"].forEach((a, i) => {
          const on = has(inp, k, a), here = s.ask === a && s.look.includes(k);
          nodes.push({ k: k + "." + a, x: x + (i ? 41 : -41), y: y + 34, box: true, bw: 82, v: slot(k, a), tap: a === "city" ? undefined : k + "." + a, lbl: `${slot(k, a)}: ${on ? "take it out" : "add it"}`, cls: here && s.hit === k ? "ok" : here && cur && s.bad ? "bad" : !on ? "wait" : "" });
        });
      }
      const up = (a, b) => { const on = s.look.includes(a) && s.look.includes(b); edges.push({ k: "u" + a, a: a, b: b + (b === "Shop" ? a === "oslo" ? ".closes" : ".sign" : a === "oslo" ? ".closes" : ".sign"), dir: true, cls: on ? "on" : "" }); };
      up("nara", "Station"); up("Station", "Shop"); up("oslo", inp.kind);
      const Out = s.out.map((v, i) => ({ k: "o" + i, v })), busy = s.sign && s.out[s.out.length - 1] !== s.sign;
      return [
        { t: "graph", k: "books", h: 244, mw: 500, can: code ? "Press an attribute to add or remove it" : "Press a rule to add it or take it out", cap: code ? (s.ask ? `Looking for ${s.ask}, starting at ${s.who}` : "Objects below, classes above. Dashed: missing") : s.ask ? `${TOWN[s.who]} is looking for: ${{ sign: "how to make a sign", city: "the town", closes: "the closing time" }[s.ask]}` : "Four rule books. Dashed: no such rule", alt: "Two shops, their class and the class above", nodes, edges },
        { t: "lines", k: "out", cap: code ? "Printed" : "The door signs", items: s.bad ? Out.concat({ k: "err", v: code ? "AttributeError" : "This sign can't be made", cls: "bad" }) : busy ? Out.concat({ k: "o" + s.out.length, v: s.sign, cls: "on" }) : Out, empty: code ? "nothing yet" : "no sign yet" },
      ];
    },
    tap(k, s, inp) { if (k.startsWith("who:")) inp.who = k.slice(4); else inp.own = inp.own.includes(k) ? inp.own.filter(x => x !== k) : ALL.filter(x => x === k || inp.own.includes(x)); return { inp }; },
    goals: [
      { n: { e: "Let both signs say 18 by taking out one rule", c: "Remove one attribute, so that both signs say 18" }, ok: x => x.end && !x.result.err && x.result.out.every(v => v.endsWith("18")), by: { inp: { who: "nara", kind: "Shop", own: ["Shop.closes", "Shop.sign"] } },
        hint: { e: "Oslo's sign says 18 already. Which rule stops Nara's search before it gets that far up?", c: "oslo shows 18 already. Which attribute stops the search from nara before it gets that far up?" }, how: { e: "It takes the closing time out of the station rules. So Nara's search goes on to the head office and finds the 18 there, as Oslo does.", c: "It removes <code>closes</code> from <code>Station</code>. So the search from <code>nara</code> goes on to <code>Shop</code> and finds the same 18 as <code>oslo</code>." } },
      { n: { e: "Both shops stay open until 22, and neither of them has a time of its own", c: "Make both signs say 22, with no closes on nara or oslo" }, ok: x => x.end && !x.result.err && x.result.out.every(v => v.endsWith("22")), by: { inp: { who: "nara", kind: "Station", own: ["Shop.closes", "Shop.sign", "Station.closes"] } },
        hint: { e: "Which book says 22? And which shops have that book on their way up?", c: "Which class has the 22? And which objects have that class on their way up?" }, how: { e: "Oslo is a station shop now, so the station rules are on its way up, too. Both shops find the 22 there, before they come to the 18.", c: "<code>oslo</code> is made from <code>Station</code> now. Both searches find <code>closes = 22</code> there and stop, before they come to <code>Shop</code>." } },
      { n: { e: "Nara's sign gets finished, but Oslo finds no closing time on its way up", c: "Print nara's sign, then get an AttributeError for closes on oslo" }, ok: x => x.end && x.inp.who === "nara" && x.result.out.length === 1 && x.result.err.endsWith("'closes'"), by: { inp: { who: "nara", kind: "Shop", own: ["Shop.sign", "Station.closes"] } },
        hint: { e: "Which book is on Nara's way up, but not on Oslo's?", c: "Which class is on the way up from nara, but not from oslo?" }, how: { e: "The head office has no closing time any more. Nara still finds one in the station rules, but Oslo's way up goes past them.", c: "<code>Shop</code> has no <code>closes</code> any more. <code>nara</code> finds one in <code>Station</code>, but that class isn't on the way up from <code>oslo</code>." } },
    ],
    think: ["To read <code>obj.x</code>, climb: the object, its class, the parent class. Stop at the <b>first</b> one that has <code>x</code>.", "Assigning is different: <code>obj.x = 5</code> doesn't climb. It writes on the object itself, and the class keeps its value.", "Something that is the same for all objects goes in the class. Something each object has for itself goes in <code>__init__</code>, on <code>self</code>.", "Never keep a list that changes in the class (<code>items = []</code>): every object would find that one list."],
    life: ["Phone settings: ringing is set once for all calls, and you can give one contact a sound of its own.", "A school has rules, a class adds some, and a teacher can allow one pupil an exception.", "Web pages: a style set on one button counts more than the style for all buttons."],
    map: [["The rule book of one shop", "An object, also called an instance: <code>nara</code>"], ["The station rules, the head office", "The class <code>Station</code>, its parent <code>Shop</code>"], ["The town, in each shop's own book", "An instance attribute: <code>self.city</code>"], ["A closing time higher up", "A class attribute, shared by all objects"], ["\"Your\" in the instructions", "<code>self</code>"], ["\"Track 1\", then as the head office does it", "Overriding a method and calling <code>super()</code>"], ["No book has an answer", "<code>AttributeError</code>"]],
    limit: "With one parent, the way up is a simple line. With several parents, Python follows a fixed order, the MRO: <code>Station.__mro__</code> shows it. And a <code>@property</code> in the class counts even before the object's own values.",
    // the shown program is run in a clean place, and the signs are collected
    pre: `import builtins
def go(src):
    out, err = [], ""
    try:
        exec(compile(src, "<shown>", "exec"), {"print": out.append, "__name__": "shown"})
    except AttributeError as e:
        err = e.args[0]
    return {"out": out, "err": err}
# some of these programs are meant to fail: only go() runs them with their real classes
class Quiet:
    def __init__(self, *x): pass
    def sign(self): pass
print = lambda *x: None
__builtins__ = dict(vars(builtins), __build_class__=lambda *x: Quiet)`,
    py: i => `go(${Q(program(i).src)})`,
  });
})();
}
// ==== pydeep.dunder ====
// Stickers on a parcel: a machine doesn't know parcels, it only reads one certain sticker. No sticker, no service (or a poor default).
(() => {
  const Q = v => JSON.stringify(v), M = ["len", "add", "contains", "iter", "eq", "hash"], cap = w => w[0].toUpperCase() + w.slice(1);
  const STICK = { len: "How many inside?", add: "How to join us?", contains: "Is it inside?", iter: "Take out in turn", eq: "Are we the same?", hash: "Which locker?" };
  const DEF = { len: ["(self)", "len(self.items)"], add: ["(self, other)", "Bag(*self.items, *other.items)"], contains: ["(self, item)", "item in self.items"], iter: ["(self)", "iter(self.items)"], eq: ["(self, other)", "self.items == other.items"], hash: ["(self)", "hash(self.items)"] };
  // the five machines: what they are called, and the stickers they read
  const OPS = { len: ["Counter", "len(a)", ["len"]], add: ["Packer", "a + b", ["add"]], in: ["Tea finder", '"tea" in a', ["contains", "iter"]], eq: ["Twin check", "a == b", ["eq"]], key: ["Locker wall", '{a: "paid"}[b]', ["hash", "eq"]] }, KEYS = Object.keys(OPS), PIC = { len: "tally", add: "box", in: "magnifier", eq: "scales", key: "drawers" };
  const program = ({ on, b }) => {
    const L = ["class Bag:", "    def __init__(self, *items):", "        self.items = items"], at = {};
    for (const m of M) if (on.includes(m)) { L.push(`    def __${m}__${DEF[m][0]}:`, `        return ${DEF[m][1]}`); at[m] = L.length; }
    L.push("", 'a = Bag("tea", "jam")'); at.a = L.length; L.push(`b = Bag(${b.map(Q).join(", ")})`); at.b = L.length;
    for (const k of KEYS) { L.push(OPS[k][1]); at["op" + k] = L.length; }
    return { src: L.join("\n"), at };
  };
  const A = ["tea", "jam"], things = n => n === 1 ? "1 thing" : n + " things", START = { on: ["len", "iter", "eq"], b: ["tea", "jam"], last: "" };
  PLAY({
    id: "pydeep.dunder",
    name: { e: "Which sticker does the machine read?", c: "Special methods: what len, +, in and == call" },
    story: { e: "A parcel office has five machines. They can't look into a parcel. They only read stickers and do what those say.", c: "<code>len()</code>, <code>+</code>, <code>in</code>, <code>==</code> and dict keys don't know your class. Each calls a method with a fixed name." },
    aim: { e: "See how old machines can handle a new kind of parcel, if it has the right stickers.", c: "See which method each piece of syntax calls, and what happens when it's missing." },
    link: { e: "A machine is something built in, such as len() or +. A sticker is a special method, such as __len__. With the right stickers, things of your own class work there, too.", c: "<code>len(a)</code> calls <code>__len__</code>, <code>a + b</code> calls <code>__add__</code>, and <code>a == b</code> calls <code>__eq__</code>. With these methods, your class works like a built-in type." },
    task: { e: "Find out which machines can help, and which sticker each of them reads.", c: "Find out which lines work, and which method each of them calls." },
    press: { e: "Press a sticker to put it on both parcels or to take it off.", c: "Press a method to add it to the class or to remove it." },
    watch: { e: "Which sticker each machine looks for, and what it does when that one is missing.", c: "Which method each line calls, and what happens when the class doesn't have it." },
    got: { e: "Each machine looks for certain stickers and does what they say. It knows nothing else about a parcel. So the right stickers make a brand new parcel work with all the old machines.", c: "Operators and built-ins call methods with fixed names: <code>len(a)</code> runs <code>__len__</code>, <code>a + b</code> runs <code>__add__</code>. Write them, and your class works like a built-in type. <code>__eq__</code> without <code>__hash__</code> makes its objects unhashable." },
    quiz: { q: { e: "You may put only one sticker on a parcel. The Tea finder should find the tea, and a new machine should hand out the things one by one. Which sticker?", c: "You may write only one method. <code>\"tea\" in bag</code> has to work, and <code>for x in bag</code> too. Which one do you write?" },
      opts: [{ e: "Take out in turn", c: "__iter__" }, { e: "Is it inside?", c: "__contains__" }, { e: "How many inside?", c: "__len__" }], a: 0,
      why: { e: "It helps both: one machine hands the things out, the other looks at each of them until it finds tea. \"Is it inside?\" only gives a yes or a no, and nobody can hand that out.", c: "<code>for</code> calls <code>__iter__</code>, and <code>in</code> falls back on it when there is no <code>__contains__</code>. <code>__contains__</code> only answers yes or no, so a loop can't use it." } },
    start: START,
    inputs: [{ k: "b", n: { e: "What is in parcel 2?", c: "Items of b" }, t: "pick", opts: [["tea,jam", "tea, jam"], ["tea", "tea"], ["fig,jam", "fig, jam"]] }],
    keep: true,
    fix(n) { if (typeof n.b === "string") n.b = n.b.split(","); n.last = "b"; return n; },
    turn: { inp: { on: ["add", "iter"], b: ["tea", "jam"], last: "" }, e: "Only two stickers this time, and one of them is new. Which machines can help now?", c: "Only two methods this time, and one of them is new. Which lines work now?" },
    tries: [
      { n: { e: "No stickers at all", c: "No special methods" }, inp: { on: [], b: ["tea", "jam"], last: "" } },
      { n: { e: "Every sticker", c: "All of them" }, inp: { on: M.slice(), b: ["tea", "jam"], last: "" } },
      { n: { e: "Two ways to find tea", c: "Two methods for in" }, inp: { on: ["len", "contains", "iter"], b: ["tea", "jam"], last: "" } },
    ],
    random(r) { return { on: M.filter(() => r() < .6), b: [["tea", "jam"], ["tea", "jam"], ["tea"], ["fig", "jam"]][Math.floor(r() * 4)], last: "" }; },
    hint: { e: "Press a sticker on the right to put it on both parcels or to take it off.", c: "Press a method on the right to add it to the class or to remove it." },
    code: inp => program(inp).src, pane: "Python (each of the last 5 lines is tried on its own)",
    run({ on, b, last }, add) {
      const { at } = program({ on, b }), has = m => on.includes(m), same = Q(A) === Q(b), s = { op: "", read: "", miss: "", res: {}, wall: null }, out = [];
      const show = (k, v, e, cls) => { s.res[k] = { c: v, e, cls }; }, go = k => { s.op = k; s.read = s.miss = ""; }, no = (k, m) => { s.read = ""; s.miss = m; show(k, "TypeError", "refuses", "bad"); out.push("TypeError"); };
      add([at.a, at.b], s, !on.length ? "Two parcels stand ready, and nobody has put a sticker on them. The dashed lines show which sticker each machine is looking for." : `Two parcels stand ready${same ? ", packed the same way and" : ""} with the same kinds of stickers. A line shows which machine reads which sticker.`, `<code>a</code> and <code>b</code> are two separate objects of the class <code>Bag</code>. A line shows which method each piece of syntax calls.`);

      go("len"); if (has("len")) { s.read = "len"; show("len", "2", "2", "ok"); out.push(2); } else no("len", "len");
      add(has("len") ? [at.oplen, at.len] : at.oplen, s, has("len") ? "The Counter has never seen such a parcel. It reads the sticker, and the sticker tells it how to count." : "The Counter finds no sticker about counting. It doesn't open parcels and guess, so it refuses.",
        has("len") ? "<code>len(a)</code> really runs <code>a.__len__()</code>. <code>len</code> itself knows nothing about bags." : "<code>len(a)</code> looks for <code>__len__</code> in the class. It isn't there, so you get a <code>TypeError</code>.");

      go("add"); const J = A.concat(b); if (has("add")) { s.read = "add"; show("add", `Bag, ${J.length} items`, things(J.length), "ok"); out.push(J); } else no("add", "add");
      add(has("add") ? [at.opadd, at.add, 3] : at.opadd, s, has("add") ? `The sticker says how two parcels become one. The Packer packs a third one with ${J.length} things, and the first two stay as they are.` : `The Packer doesn't know what "together" should mean: tie them up, or pack everything into one? So it refuses.`,
        has("add") ? "<code>a + b</code> runs <code>a.__add__(b)</code>. It returns a new <code>Bag</code> and leaves <code>a</code> and <code>b</code> alone." : "<code>a + b</code> looks for <code>__add__</code>. Python won't invent a meaning for <code>+</code>, so you get a <code>TypeError</code>.",
        { q: { e: "Next the Packer should make one parcel out of both. What will it do?", c: "Next: <code>a + b</code>. What happens?" }, opts: [{ e: "It works that out by itself", c: "Python joins the items by itself" }, { e: "It refuses", c: "A TypeError" }, { e: "It follows a sticker", c: "It runs a.__add__(b)" }], a: has("add") ? 2 : 1, why: has("add") ? { e: "The people who pack the parcels decide what joining means. The machine only does it.", c: "The class decides what <code>+</code> means. For another class it could be adding money." } : { e: `The sticker "How to join us?" is missing, and the Packer never guesses.`, c: "The class has no <code>__add__</code>, and Python never guesses what <code>+</code> should do." } });

      go("in"); const way = has("contains") ? "contains" : has("iter") ? "iter" : "";
      if (way) { s.read = way; show("in", "True", "yes", "ok"); out.push(true); } else no("in", "contains");
      add(way ? [at.opin, at[way]] : at.opin, s, way === "contains" ? `The sticker "Is it inside?" answers this question directly. The Tea finder needs nothing else.` : way ? `The best sticker is missing, but "Take out in turn" helps too. The Tea finder takes things out one by one until it holds tea.` : "Neither of the two stickers that could help is there. The Tea finder has no way to look inside, so it refuses.",
        way === "contains" ? "<code>\"tea\" in a</code> runs <code>a.__contains__(\"tea\")</code>. Python tries this method first." : way ? "There is no <code>__contains__</code>, so Python falls back on <code>__iter__</code> and compares item by item. The same method makes <code>for x in a</code> work." : "Python looks for <code>__contains__</code>, then for <code>__iter__</code>. Neither is there, so you get a <code>TypeError</code>.",
        way === "iter" ? { q: { e: `The Tea finder likes the sticker "Is it inside?", but it isn't there. Can it still find out?`, c: "There is no <code>__contains__</code>. Does <code>\"tea\" in a</code> work anyway?" }, opts: [{ e: "No, it refuses", c: "No, a TypeError" }, { e: "Yes, but it always says no", c: "Yes, but it is always False" }, { e: "Yes, with another sticker", c: "Yes, through __iter__" }], a: 2, why: { e: "If things can be taken out one by one, it can look at each of them. That's slower, but it works.", c: "Some syntax has a second way. With <code>__iter__</code>, Python can go through the items and compare." } } : null);

      go("eq"); const eq = has("eq") && same; if (has("eq")) { s.read = "eq"; show("eq", cap(String(same)), same ? "yes" : "no", "ok"); } else { s.miss = "eq"; show("eq", "False", "no", "wait"); } out.push(eq);
      add(has("eq") ? [at.opeq, at.eq] : at.opeq, s, has("eq") ? `The sticker says: compare what's inside. ${same ? "Both hold tea and jam, so they count as the same" : "The things inside are different, so the answer is no"}.` : `Without a sticker, the Twin check only asks: is this the very same parcel? These are two parcels, so it says no${same ? ", although the same things are inside" : ""}.`,
        has("eq") ? `<code>a == b</code> runs <code>a.__eq__(b)</code>, and yours compares <code>items</code>. So two different objects can be equal.` : `Every class has a built-in <code>==</code>, which is only True for the very same object. No error, but ${same ? "maybe not the answer you want" : "it never even looked at the items"}.`,
        has("eq") || !same ? null : { q: { e: `Both parcels hold tea and jam. The sticker "Are we the same?" is missing. What does the Twin check say?`, c: "The items are equal, but there is no <code>__eq__</code>. What is <code>a == b</code>?" }, opts: [{ e: "Yes, the same", c: "True" }, { e: "No, not the same", c: "False" }, { e: "It refuses", c: "A TypeError" }], a: 1, why: { e: "This machine always gives an answer. But it only knows whether it's one parcel or two.", c: "<code>==</code> always works, but the default compares identity, like <code>is</code>." } });

      go("key"); const found = has("hash") && eq;
      const qk = { q: { e: `The Locker wall puts a note "paid" into the locker for parcel 1. Then you come with parcel 2${same ? ", which holds the same things" : ""}. What happens?`, c: `<code>a</code> becomes a dict key, then we look up <code>b</code>${same ? ", which has the same items" : ""}. What happens?` }, opts: [{ e: "You get the note", c: "We get \"paid\"" }, { e: "There is no note for you", c: "A KeyError: b isn't found" }, { e: "The wall doesn't take parcel 1", c: "A TypeError: a can't be a key" }], a: found ? 0 : has("eq") && !has("hash") ? 2 : 1,
        why: found ? { e: "Same locker, and the Twin check agrees. Both stickers are needed for that.", c: "Equal hash and equal value: a dict needs both to find a key." } : has("eq") && !has("hash") ? { e: "It knows that two parcels can count as the same. But nobody said that those two must get the same locker.", c: "A class with <code>__eq__</code> but no <code>__hash__</code> is unhashable. Python sets <code>__hash__</code> to None." } : !same && has("eq") ? { e: "Other things inside, so another locker.", c: "The items differ, so <code>b</code> isn't equal to the key." } : { e: `Without the sticker "Are we the same?", two parcels never count as one.`, c: "Without <code>__eq__</code>, a dict only finds the very same object again." } };
      if (has("eq") && !has("hash")) {
        no("key", "hash");
        add(at.opkey, s, `The wall refuses. Parcels can count as the same here, but no sticker makes sure that the same parcels get the same locker.`, `A <code>TypeError</code>: <code>Bag</code> is unhashable. If you define <code>__eq__</code> and not <code>__hash__</code>, Python switches hashing off, because equal objects could end up in different places.`, qk);
      } else {
        const one = has("hash") && same; s.wall = [["1", "paid"]];
        s.read = has("hash") ? "hash" : ""; s.miss = has("hash") ? "" : "hash";
        add(has("hash") ? [at.opkey, at.hash] : at.opkey, s, has("hash") ? `The sticker says how to work out the locker from the things inside. The note "paid" goes into the locker for parcel 1.` : `There is no sticker, so the wall uses a number that only this one parcel has. The note "paid" goes into that locker.`,
          has("hash") ? "The dict calls <code>hash(a)</code>, which runs <code>a.__hash__()</code>. The number decides where the value is stored." : "With neither <code>__eq__</code> nor <code>__hash__</code>, Python uses its default hash, which depends on the identity of the object.");
        s.wall = one ? [["12", "paid"]] : [["1", "paid"], ["2", ""]]; if (!one) show("key", "KeyError", "no note", has("hash") && has("eq") ? "ok" : "bad");
        add(has("hash") ? at.hash : null, s, one ? "Now parcel 2 comes. The same things are inside, so the sticker leads to <b>the same locker</b>." : has("hash") ? "Now parcel 2 comes. Other things are inside, so it gets another locker, and that one is empty." : "Now parcel 2 comes. It's another parcel, so it has another number and gets another locker. That one is empty.",
          one ? "Now the dict calls <code>hash(b)</code>. Equal items give an equal hash, so it looks in the same place." : `${has("hash") ? "<code>hash(b)</code> is another number, because the items differ." : "<code>b</code> is another object, so its default hash is another number."} Nothing is stored there: a <code>KeyError</code>.`, qk);
        if (one) {
          s.read = has("eq") ? "eq" : ""; s.miss = has("eq") ? "" : "eq"; if (has("eq")) show("key", '"paid"', "the note", "ok"); else show("key", "KeyError", "no note", "bad");
          add(has("eq") ? at.eq : null, s, has("eq") ? "Different parcels can land in one locker by chance, so the wall also does the Twin check. It says yes, and you get the note." : "Different parcels can land in one locker by chance, so the wall also does the Twin check. Without that sticker it says no: no note for you.",
            has("eq") ? "Two different keys can share a hash, so the dict also checks <code>==</code>. That's True, so it returns <code>\"paid\"</code>." : "Two different keys can share a hash, so the dict also checks <code>==</code>. Without <code>__eq__</code> it's False: a <code>KeyError</code>.");
        }
        out.push(found ? "paid" : "KeyError");
      }
      const good = KEYS.filter(k => s.res[k].cls === "ok").length; s.op = s.read = s.miss = "";
      const off = (m, y, n) => has(m) ? y : n, TXT = {
        len: off("len", ["The Counter can count now. No other machine reads this sticker.", "<code>len(a)</code> works now. It also decides truth: a <code>Bag</code> with length 0 counts as False in an <code>if</code>."], ["The Counter refuses now. The others never read that sticker, so nothing changes for them.", "<code>len(a)</code> is a <code>TypeError</code> now. The other lines never call <code>__len__</code>."]),
        add: off("add", ["The Packer can join parcels now, and it does it the way your sticker says.", "<code>a + b</code> works now. What it means is written in your class, not in Python."], ["The Packer refuses now. It never guesses.", "<code>a + b</code> is a <code>TypeError</code> again."]),
        contains: off("contains", [`The Tea finder reads this sticker first now${has("iter") ? `, and no longer needs "Take out in turn"` : ""}.`, `<code>in</code> calls <code>__contains__</code> first now${has("iter") ? " and no longer needs <code>__iter__</code>" : ""}.`], has("iter") ? ["The Tea finder still works: it takes things out one by one instead.", "<code>in</code> still works, through <code>__iter__</code>."] : ["The Tea finder has no sticker left that could help.", "Now <code>in</code> has neither <code>__contains__</code> nor <code>__iter__</code>."]),
        iter: off("iter", [has("contains") ? `Nothing new for the Tea finder: it reads "Is it inside?" first.` : "The Tea finder can take things out one by one now, and so it finds the tea.", has("contains") ? "<code>in</code> still uses <code>__contains__</code> first. But now <code>for x in a</code> and <code>list(a)</code> work too." : "<code>in</code> works through <code>__iter__</code> now, and so do <code>for x in a</code> and <code>list(a)</code>."], has("contains") ? [`The Tea finder doesn't mind: it reads "Is it inside?" anyway.`, "<code>in</code> still works through <code>__contains__</code>, but <code>for x in a</code> doesn't any more."] : ["The Tea finder has no sticker left that could help.", "Now <code>in</code> has neither <code>__contains__</code> nor <code>__iter__</code>."]),
        eq: off("eq", [`The Twin check compares what's inside now. ${has("hash") ? "The Locker wall uses that too, so the two stickers belong together." : "But the Locker wall refuses all parcels, until you say which locker goes with which parcel."}`, has("hash") ? "<code>==</code> compares the items now, and the dict uses it as well. <code>__eq__</code> and <code>__hash__</code> belong together." : "<code>==</code> compares the items now. But <code>__eq__</code> alone switched hashing off, so <code>a</code> can't be a key."], ["The Twin check gives its simple answer again: two parcels are never the same. So parcel 2 never gets the note.", "<code>==</code> only compares identity again. So no other object can find the key <code>a</code>."]),
        hash: off("hash", [has("eq") ? "The Locker wall takes parcels again. Together with the Twin check, the same things lead to the same note." : "The same things lead to the same locker now. But without the Twin check sticker, parcel 2 still gets no note.", has("eq") ? "<code>Bag</code> objects can be dict keys now. Both methods use <code>items</code>, so equal bags have equal hashes." : "Equal items give equal hashes now. But without <code>__eq__</code> the dict still says that <code>b</code> isn't the key."], [has("eq") ? "The Locker wall refuses now: the same parcels could end up in different lockers." : "Every parcel gets a locker of its own now, whatever is inside.", has("eq") ? "Only <code>__eq__</code> is left, so <code>Bag</code> is unhashable and can't be a dict key." : "The default hash is back, and it depends on the identity of the object."]),
        b: [same ? "Both parcels hold the same things again. Look at the Twin check and the Locker wall." : "Parcel 2 holds other things now. The stickers are the same as before. Which answers change?", same ? "The items are equal again. Look at <code>==</code> and at the dict." : "The same methods run, on other items. Which results change?"],
      }, W = TXT[last] || (Q(on) === Q(START.on) ? ["The Packer and the Locker wall refuse, because the stickers they look for are missing.", "<code>+</code> and the dict look for methods that this class doesn't have."] : ["Each of them reads only its own stickers and never guesses.", "Each line calls only its own methods."]);
      add(null, s, `${good === 1 ? "1 of 5 machines follows" : `${good} of 5 machines follow`} your stickers. ${W[0]}`, `${good} of 5 lines ${good === 1 ? "uses" : "use"} your methods and ${good === 1 ? "works" : "work"} as you meant. ${W[1]}`);
      return out;
    },
    draw(s, { inp, code, end }) {
      const nodes = [], edges = [], yo = k => 20 + KEYS.indexOf(k) * 57, ym = m => 20 + M.indexOf(m) * 46;
      for (const k of KEYS) {
        const x = s.res[k]; nodes.push({ k: "o" + k, ...(code ? { x: 60, box: true, bw: 116 } : { x: 23, pic: PIC[k], pw: 42, lab: "right" }), y: yo(k) + (code ? 0 : 3), v: OPS[k][code ? 1 : 0], sub: x ? (code ? x.c : x.e) : s.op === k ? "looking..." : code ? "not run yet" : "not used yet", cls: s.op === k ? "on" : x ? x.cls : "" });
        OPS[k][2].forEach((m, j) => { const have = inp.on.includes(m), cur = s.op === k; edges.push({ k: k + "-" + m, a: "r" + k, b: "l" + m, dir: true, cls: cur && s.read === m ? "on" : cur && s.miss === m ? "bad" : have ? "" : "dim" }); });
        nodes.push({ k: "r" + k, x: code ? 119 : 132, y: yo(k) + (code ? 0 : 3), r: 1, v: "" });
      }
      for (const m of M) { const have = inp.on.includes(m); nodes.push({ k: "l" + m, x: 217, y: ym(m), r: 1, v: "" }, { k: "m" + m, x: 288, y: ym(m), box: true, bw: 136, v: code ? `__${m}__` : STICK[m], tap: m, lbl: `${code ? `__${m}__` : STICK[m]} ${have ? "Take it off" : "Put it on"}`, cls: s.read === m ? "on" : s.miss === m ? "bad" : have ? "seen" : "wait" }); }
      return [
        { t: "graph", h: 286, mw: 480, k: "main", can: code ? "Press a method to add or remove it" : "Press a sticker to put it on or take it off", cap: code ? "Lines and their methods (dashed: missing)" : "Machines and their stickers (dashed: missing)", alt: "Five machines and the six stickers they can read", nodes, edges },
        code ? { t: "vars", k: "ab", more: !!s.wall && !end, items: [["a.items", A.join(", ")], ["b.items", inp.b.join(", ")]] }
          : { t: "cells", k: "ab", more: !!s.wall && !end, items: [["Parcel 1", A], ["Parcel 2", inp.b]].map(([n, L], i) => ({ k: "p" + i, pic: "parcel", v: L.join(", "), sub: n })) },
        s.wall ? { t: "cells", k: "wall", more: !!end, cap: code ? "Where the dict looks" : "The lockers", items: s.wall.map(([w, v]) => ({ k: "w" + w[0], pic: code ? undefined : v ? "letter" : "drawers", v: v ? (code ? '"paid"' : "note: paid") : "empty", sub: code ? { 1: "hash(a)", 12: "hash(a) = hash(b)", 2: "hash(b)" }[w] : { 1: "for parcel 1", 12: "for both parcels", 2: "for parcel 2" }[w] })) } : null,
      ];
    },
    tap(k, s, inp) { inp.on = M.filter(m => m === k ? !inp.on.includes(m) : inp.on.includes(m)); inp.last = k; return { inp }; },
    goals: [
      { n: { e: "Make all five machines work, with only five stickers", c: "Make all five lines work with only five methods" }, ok: x => x.end && x.inp.on.length === 5 && x.result[4] === "paid" && KEYS.every(k => x.s.res[k].cls === "ok"), by: { inp: { on: ["len", "add", "iter", "eq", "hash"], b: ["tea", "jam"], last: "" } },
        hint: { e: "One machine can do its job with either of two stickers. Which one is it?", c: "One line works with either of two methods. Which one is it?" }, how: { e: "\"Take out in turn\" is enough for the Tea finder, so \"Is it inside?\" can stay off. The other four stickers are each needed by some machine.", c: "<code>in</code> falls back on <code>__iter__</code>, so <code>__contains__</code> can stay out. The other four methods are each needed by some line." } },
      { n: { e: "Both parcels lead to the same locker, but parcel 2 still doesn't get the note", c: "Get hash(a) == hash(b), and still a KeyError" }, ok: x => x.end && x.inp.on.includes("hash") && Q(x.inp.b) === Q(A) && x.result[4] === "KeyError", by: { inp: { on: ["hash"], b: ["tea", "jam"], last: "" } },
        hint: { e: "One sticker chooses the locker. What else does the wall check before it gives you the note?", c: "One method chooses the place. What else does a dict check before it returns the value?" }, how: { e: "\"Which locker?\" sends both parcels to one locker. But \"Are we the same?\" is missing, so the wall takes parcel 2 for a stranger: no note.", c: "Equal items give equal hashes, so the dict looks in the right place. But without <code>__eq__</code>, <code>a == b</code> is False: a <code>KeyError</code>." } },
      { n: { e: "Both locker stickers are right, and still there is no note for parcel 2", c: "Define __eq__ and __hash__, and still get a KeyError" }, ok: x => x.end && x.inp.on.includes("hash") && x.inp.on.includes("eq") && x.result[4] === "KeyError", by: { inp: { on: ["eq", "hash"], b: ["tea"], last: "" } },
        hint: { e: "If the stickers are right, what else can be different about parcel 2?", c: "If the methods are right, what else can be different about b?" }, how: { e: "Parcel 2 holds only tea now. Both stickers look at what's inside, so parcel 2 doesn't count as the same as parcel 1, and gets no note.", c: "<code>b</code> holds only <code>\"tea\"</code> now. Both methods use <code>items</code>, so <code>b</code> isn't equal to the key <code>a</code>, and the dict doesn't find it." } },
    ],
    think: ["When a line fails with your own class, ask: <b>which method does this syntax call</b>, and does my class have it?", "<code>__eq__</code> and <code>__hash__</code> go together and use the same fields. And don't change those fields while the object is a key.", "Start every class with a clear <code>__repr__</code>. Add <code>__lt__</code> when you want to sort, or put objects in a heap.", "If <code>__add__</code> gets a type it doesn't know, return <code>NotImplemented</code>. Then Python can still try the other side's <code>__radd__</code>."],
    life: ["A supermarket till knows no products. It only reads a barcode, so it can also handle things that were invented after it was built.", "Any lamp with the right plug works in the socket. The socket doesn't know what a lamp is.", "Python's own <code>Path</code> uses this: <code>folder / \"notes.txt\"</code> joins a path, because the class defines <code>/</code>."],
    map: [["A machine", "Built-in syntax: <code>len()</code>, <code>+</code>, <code>in</code>, <code>==</code>, a dict"], ["A sticker", "A special method, also called a dunder method"], ["The stickers all parcels carry", "The methods in the class <code>Bag</code>"], ["\"It refuses\"", "<code>TypeError</code>"], ["The very same parcel, or one packed the same way", "<code>a is b</code>, or <code>a == b</code>"], ["Which locker?", "<code>__hash__</code>"], ["No note in the locker", "<code>KeyError</code>"]],
    limit: "In a real program the first error stops everything. Here each line is tried on its own, as in the Python console. For <code>in</code> there is also a third way: <code>__getitem__</code>. In a real dict, two different keys can lead to the same locker, called a slot. The dict then compares their full hashes, and asks <code>==</code> only if those are equal.",
    // each line is tried on its own, because some of them are meant to fail
    pre: `import ast, builtins
def go(src):
    g, out = {"__name__": "shown"}, []
    tree = ast.parse(src)
    for n in tree.body:
        if not isinstance(n, ast.Expr):
            exec(compile(ast.Module([n], []), "<shown>", "exec"), g)
            continue
        try:
            v = eval(compile(ast.Expression(n.value), "<shown>", "eval"), g)
            out.append(list(v.items) if isinstance(v, g["Bag"]) else v)
        except (TypeError, KeyError) as e:
            out.append(type(e).__name__)
    return out
__builtins__ = dict(vars(builtins), __build_class__=lambda *x: lambda *y: "tea")`,
    py: inp => `go(${Q(program(inp).src)})`,
  });
})();
// ==== pydeep.gil ====
{
// The GIL: several cooks, one knife. Chopping needs the knife, the oven doesn't. The learner writes each cook's plan box by box.
(() => {
  const WHO = ["Ana", "Ben", "Cho", "Dev"], c = x => `<code>${x}</code>`, min = n => n + (n === 1 ? " minute" : " minutes"), turns = n => n + (n === 1 ? " turn" : " turns");
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], E = L => and(L.map(i => WHO[i])), T = L => and(L.map(i => c("T" + (i + 1))));
  const parts = p => (p.match(/C+|O+/g) || []).map(x => [x[0] === "C" ? "cpu" : "io", x.length]);   // "CCOO" is [cpu 2, io 2]
  const nums = (right, others) => { const o = [...new Set([right, ...others])].slice(0, 3).sort((a, b) => a - b); return { opts: o.map(v => ({ e: min(v), c: turns(v) })), a: o.indexOf(right) }; };
  const NUM = ["no", "one", "two", "three", "four"];
  const START = { gil: "on", cooks: 3, plan: ["COOC", "CCCC", "COOO", "CCOO"] };
  PLAY({
    id: "pydeep.gil",
    name: ({ gil }) => gil === "on" ? { e: "Several cooks and only one knife", c: "The GIL: one thread runs Python at a time" } : { e: "Several cooks, each with a knife", c: "Without the GIL, threads run Python side by side" },
    story: ({ gil }) => gil === "on" ? { e: "Every box is one minute of work for a cook. Chopping needs the only knife. A dish in the oven needs no knife.", c: "A job has <code>cpu</code> parts (pure Python) and <code>io</code> parts (waiting). Only the thread with the <b>GIL</b> runs Python code." }
      : { e: "Every box is one minute of work for a cook. Chopping needs a knife, and here every cook has one.", c: "A job has <code>cpu</code> parts (pure Python) and <code>io</code> parts (waiting). This build of Python has no GIL." },
    aim: { e: "See when more cooks finish sooner, and when they only wait for each other.", c: "See when more threads make a Python program faster, and when they don't." },
    link: ({ gil }) => gil === "on" ? { e: "Each cook is a thread, and the only knife is the GIL. Chopping is running Python code. A dish in the oven is waiting, for a file or the network: that needs no knife.", c: "A thread needs the GIL to run Python code, so <code>cpu</code> parts take turns. While it waits, it gives the GIL away, so <code>io</code> parts overlap." }
      : { e: "Each cook is a thread, and a knife for everyone is Python without the GIL. Chopping is running Python code. A dish in the oven is waiting, and needs no knife.", c: "Without the GIL, all threads can run Python code at the same time, if there are enough cores. So <code>cpu</code> parts overlap, just as <code>io</code> parts do." },
    task: { e: "Find out when the cooks really work at the same time, and when somebody has to wait.", c: "Find out when the threads really run at the same time, and when one has to wait." },
    press: { e: "Press a box to swap chopping and oven.", c: "Press a box to swap cpu and io." },
    watch: { e: "In each minute: how many cooks chop, and how many dishes are in the oven?", c: "In each turn: how many threads run a <code>cpu</code> part, and how many wait in an <code>io</code> part?" },
    got: ({ gil }) => gil === "on" ? { e: "One knife means that one cook chops at a time, however many cooks there are. Ovens need no knife, so dishes bake side by side. Extra cooks save waiting time, not chopping time.", c: "Only the thread with the GIL runs Python code, so <code>cpu</code> parts never overlap. A thread that waits gives the GIL away, so <code>io</code> parts do overlap. Threads save waiting time, not pure Python computing time." }
      : { e: "With a knife each, the chopping goes on side by side too, like the baking. Everyone is done when their own work is done, however much of it is chopping.", c: "Without the GIL, <code>cpu</code> parts overlap too, if there's a free core for each thread. Then the time is that of one job, and swapping <code>cpu</code> and <code>io</code> doesn't change it. This needs the free-threaded build." },
    quiz: { q: { e: "Five cooks each chop for 1 minute, and then their dish bakes for 10. There is one knife, but an oven for everyone. When are all five done?", c: "Five threads each compute for 1 second in pure Python and then wait 10 seconds for the network. With the GIL, when are all of them done?" },
      opts: [{ e: "After 55 minutes", c: "After about 55 seconds" }, { e: "After 11 minutes", c: "After about 11 seconds" }, { e: "After 15 minutes", c: "After about 15 seconds" }], a: 2,
      why: { e: "The chopping goes one after the other: 5 minutes. The dishes bake side by side, so the last one is ready 10 minutes later. One cook alone would need 55.", c: "The Python parts take turns: 5 seconds in all. The waiting overlaps, so the last thread is done 10 seconds later. One thread doing all of it in turn would need 55." } },
    start: START, keep: true,
    inputs: [
      { k: "gil", n: { e: "Knives", c: "Python build" }, t: "pick", opts: [["on", { e: "One for all", c: "Standard (GIL)" }], ["off", { e: "One each", c: "Free-threaded" }]] },
      { k: "cooks", n: { e: "Cooks", c: "Threads" }, t: "num", min: 1, max: 4 },
    ],
    turn: { inp: { gil: "on", cooks: 2, plan: ["CCOO", "CCOC", "CCCC", "CCCC"] }, e: "Two cooks this time, with a new plan. Who has the knife, and what goes on side by side?", c: "Two threads this time, with other jobs. Who has the GIL, and what overlaps?" },
    tries: [
      { n: { e: "Only chopping", c: "All CPU" }, inp: { gil: "on", cooks: 3, plan: ["CCCC", "CCCC", "CCCC", "CCCC"] } },
      { n: { e: "Only ovens", c: "All I/O" }, inp: { gil: "on", cooks: 4, plan: ["OOOO", "OOOO", "OOOO", "OOOO"] } },
      { n: { e: "Same plan, a knife each", c: "Same jobs, no GIL" }, inp: { gil: "off", cooks: 3, plan: START.plan } },
    ],
    random(r) { return { gil: r() < .75 ? "on" : "off", cooks: 1 + Math.floor(r() * 4), plan: WHO.map(() => Array.from({ length: 4 }, () => r() < .55 ? "C" : "O").join("")) }; },
    hint: { e: "Press a box in the plan to swap chopping and oven. Do it on the last step, and you see the finishing time change at once.", c: "Press a box to swap <code>cpu</code> and <code>io</code>. On the last step you see the finishing time change at once." },
    code: R`def worker(job):
    for kind, turns in job:
        if kind == "cpu":
            for _ in range(turns):
                crunch()  # 5 ms, pure Python
        else:
            time.sleep(turns * 0.005)  # waits

def run(jobs):
    start = time.perf_counter()
    threads = [Thread(target=worker, args=(job,))
               for job in jobs]
    for t in threads:
        t.start()
    for t in threads:
        t.join()
    return time.perf_counter() - start`,
    run({ gil, cooks, plan }, add) {
      const one = gil === "on", P = plan.slice(0, cooks), total = 4 * cooks, chops = P.join("").replace(/O/g, "").length, all = chops === total, many = cooks > 1;
      const pos = P.map(() => 0), until = P.map(() => 0), fin = P.map(() => null), bars = P.map(() => []), asked = {};
      let t = 0, queue = [], put = [], back = [], last = null, hand = 0, cut = 0, waited = 0;
      const S = (x = {}) => Object.assign({ now: t, bars, pos, active: [], want: [], oven: [], fin, done: false, waited }, x);
      const enter = (i, woke) => { const p = P[i], k = pos[i]; if (k > 3) fin[i] = t; else if (p[k] === "C") { queue.push(i); if (woke) back.push(i); } else { let n = k; while (p[n] === "O") n++; until[i] = t + n - k; put.push(i); } };
      add([10, 11, 13, 14], S(), many ? `${["", "", "Two", "Three", "Four"][cooks]} cooks start together, each with four minutes of work. That's ${total} minutes in all, and ${all ? "all of it is chopping" : chops ? `${chops} of them ${chops === 1 ? "is" : "are"} chopping` : "none of it is chopping"}.` : "One cook with four minutes of work. There's nobody to share the knife with.",
        `${c("start()")} starts ${cooks === 1 ? "one thread" : cooks + " threads"}. Together their jobs are ${total} turns long, and ${chops} of these ${chops === 1 ? "is" : "are"} ${c("cpu")}. ${one ? "A turn is 5 ms: the time after which Python makes a thread let go of the GIL if others want it." : "A turn is 5 ms of work."}`);
      P.forEach((_, i) => enter(i));
      while (fin.includes(null)) {
        const H = one ? queue.slice(0, 1) : queue.slice(), W = one ? queue.slice(1) : [], O = P.map((_, i) => i).filter(i => fin[i] === null && !queue.includes(i));
        const runOf = i => { let n = pos[i]; while (P[i][n] === "C") n++; return n - pos[i]; };
        const d = W.length ? 1 : Math.min(...H.map(runOf), ...O.map(i => until[i] - t)), h = H[0], forced = one && last !== null && last !== h && W.includes(last), ovenNew = put.slice();
        const lay = (i, cls) => { const b = bars[i], z = b[b.length - 1]; if (z && z.cls === cls && z.b === t) z.b = t + d; else b.push({ a: t, b: t + d, cls }); };
        H.forEach(i => lay(i, "on")); W.forEach(i => lay(i, "wait")); O.forEach(i => lay(i, "seen")); waited += W.length * d;
        // the questions, at the spots where people go wrong
        let q = null, e, x;
        if (!one && many && !asked.own && H.length) { asked.own = 1; q = { q: { e: `Now every cook has a knife. The ${total} minutes of work are shared by ${cooks} cooks. How long will it take?`, c: `No GIL, ${total} turns of work in ${cooks} threads of 4 turns each. How long will it take?` }, ...nums(4, [total, total / 2, 5]), why: { e: "Nobody has to wait for a knife, so all of them work the whole time. Each has four minutes of work.", c: "Each thread can run on its own core, so nobody waits for a lock. The time is that of one job: 4 turns." } }; }
        else if (one && all && many && !asked.all) { asked.all = 1; q = { q: { e: `${cooks} cooks, four minutes of chopping each, and one knife. When will all the chopping be done?`, c: `${cooks} threads, 4 turns of cpu each, one GIL. When will the last one finish?` }, ...nums(total, [4, total / 2, total + 1]), why: { e: `Only one person can chop at a time. ${total} minutes with the knife take ${total} minutes, however many people share it.`, c: `Every turn needs the GIL, and there is one. ${total} turns, one after the other, take ${total} turns.` } }; }
        else if (one && ovenNew.length === 1 && last === ovenNew[0] && H.length && !asked.oven) { asked.oven = 1; const n = WHO[last]; q = { q: { e: `${n} has finished chopping for now and puts the dish into the oven. Who has the knife while it bakes?`, c: `T${last + 1} reaches time.sleep(). What happens to the GIL while T${last + 1} sleeps?` }, opts: [{ e: `${n} keeps it, there's more to do later`, c: `T${last + 1} keeps it until its job is done` }, { e: "Nobody, until the oven is ready", c: "It is locked until the sleep is over" }, { e: "Someone else can take it", c: "It is released, another thread can take it" }], a: 2, why: { e: "The oven does its work without a knife. Holding on to it would only stop the others.", c: "Python releases the GIL around calls that only wait: sleep, network, disk. That is why threads help with I/O." } }; }
        else if (forced && !asked.swap) { asked.swap = 1; const n = WHO[last]; q = { q: { e: `${n} has chopped for a minute and still has more to chop. ${WHO[h]} is waiting for the knife. What now?`, c: `T${last + 1} has used its 5 ms and still has cpu work. T${h + 1} wants the GIL. What now?` }, opts: [{ e: `${n} chops on until everything is done`, c: `T${last + 1} runs until its job is done` }, { e: `${n} must hand over the knife`, c: `T${last + 1} has to let go of the GIL` }, { e: "They both chop, a little slower", c: "Both run, each at half speed" }], a: 1, why: { e: "Everybody gets a turn. That's fair, but it doesn't save any time: it's still one knife.", c: "After the switch interval (5 ms by default) a waiting thread asks for the GIL and the running one gives it up. Taking turns isn't running in parallel." } }; }
        const oe = O.length ? ` ${E(O)} ${O.length > 1 ? "have dishes" : "has a dish"} in the oven.` : "", span = min(d);
        if (!H.length) { e = one && many ? `Nobody needs the knife now. The ovens do the work, and ${O.length > 1 ? `${E(O)} wait side by side without getting in each other's way` : `${WHO[O[0]]} just waits`}.` : `${E(O)} ${O.length > 1 ? "are" : "is"} only waiting for the oven. No knife is needed for that.`; x = `${T(O)} ${O.length > 1 ? "sleep at the same time" : "sleeps"}. Nobody holds the GIL, because a waiting thread runs no Python code.`; }
        else if (!one) { e = H.length > 1 ? `${E(H)} chop at the same moment, each with their own knife. Nobody stands around.${oe}` : `${WHO[h]} chops with their own knife.${oe}`; x = H.length > 1 ? `${T(H)} run ${c("crunch()")} in parallel, each on its own core. There is no GIL to wait for.` : `${T(H)} runs ${c("crunch()")}. There is no GIL to wait for.`; }
        else if (ovenNew.length && last !== null && ovenNew.includes(last)) { const again = asked.saved; asked.saved = 1; e = again ? `${WHO[last]} needs only the oven now and gives the knife away. ${WHO[h]} takes it at once, so no time is lost.` : `${WHO[last]}'s dish is in the oven, so the knife is free and ${WHO[h]} chops. <b>Now ${NUM[O.length + 1]} dishes move on at once</b>, with one knife.`; x = again ? `${T([last])} starts to sleep and releases the GIL. ${T(H)} takes it at once, so the cpu work goes on during the wait.` : `${c("time.sleep()")} released the GIL, so ${T(H)} can run while ${T([last])} waits. Here the threads really save time.`; }
        else if (forced) { hand++; e = hand % 2 ? `${WHO[last]} has to hand over the knife after a minute, because ${W.length > 1 ? "others want" : "another cook wants"} it. ${WHO[h]} chops, ${E(W)} ${W.length > 1 ? "wait" : "waits"}.` : `The knife goes round again. ${cut + 1} of the ${chops} minutes of chopping are done after this one, and it was never two at once.`; x = hand % 2 ? `The 5 ms are over, so ${T([last])} lets go of the GIL and ${T(H)} takes it. Switching is not parallel: ${T(W)} ${W.length > 1 ? "stand" : "stands"} still.` : `${T(H)} takes the GIL. ${cut + 1} of the ${chops} cpu turns will be done after this one: always one at a time.`; }
        else if (back.includes(h) && W.length) { e = `${E([h, ...W])} want the knife at the same moment. ${WHO[h]} gets it first, because only one can have it.${oe}`; x = `${T([h, ...W])} are ready to run Python at the same moment. There is one GIL, so ${T(H)} goes first.`; }
        else if (W.length) { e = back.length && back.some(i => W.includes(i)) ? `${E(back.filter(i => W.includes(i)))} took the dish out of the oven and wants the knife now. But ${WHO[h]} was waiting before, so the knife goes there first.` : t ? `${WHO[h]} was next in line for the knife. ${E(W)} can only stand there and wait.${oe}` : `${WHO[h]} takes the knife and chops. ${E(W)} ${W.length > 1 ? "are" : "is"} ready to chop too, but can only wait.${oe}`; x = back.length && back.some(i => W.includes(i)) ? `${T(back.filter(i => W.includes(i)))} woke up and needs the GIL to go on. ${T(H)} asked for it earlier and runs first.` : t ? `${T(H)} gets the GIL. ${T(W)} ${W.length > 1 ? "are" : "is"} ready to run, but blocked until it's free.` : `${T(H)} holds the GIL and runs ${c("crunch()")}. ${T(W)} ${W.length > 1 ? "have" : "has"} cpu work too, but nothing runs without the GIL.`; }
        else { e = `Only ${WHO[h]} needs the knife now, so ${d > 1 ? `they can chop for ${span} without a break` : "nobody has to wait for it"}.${oe}`; x = `No other thread asks for the GIL, so ${T(H)} runs ${d > 1 ? `for ${turns(d)} without a break` : "and nobody has to wait"}.${O.length ? ` ${T(O)} ${O.length > 1 ? "sleep" : "sleeps"} meanwhile.` : ""}`; }
        const lines = (ovenNew.length ? [7] : []).concat(H.length ? [5] : []), from = t;
        put = []; back = []; t += d; H.forEach(i => { pos[i] += d; }); O.forEach(i => { pos[i] += d; }); cut += H.length * d;
        add(lines, S({ active: H, want: W, oven: O, from }), e, x, q);
        queue = one ? W.slice() : []; last = one && H.length ? h : null;
        O.filter(i => until[i] <= t).forEach(i => enter(i, true)); H.forEach(i => enter(i)); back = back.filter(i => one);
      }
      const saved = total - t, hyp = one && many && !all && chops && saved ? { q: { e: `Now imagine all ${total} minutes were chopping, still with one knife. How long would ${cooks} cooks need?`, c: `Imagine every part were cpu, still with the GIL. How long would ${cooks} threads need for ${total} turns?` }, ...nums(total, [t, 4, total / 2]), why: { e: "Without ovens there's nothing that can happen side by side. Several cooks are then no faster than one.", c: "With pure Python work, one GIL means one thread at a time. More threads change nothing, except for a little time lost on switching." } } : null;
      add([17], S({ done: true }), `Finished after <b>${min(t)}</b>. One cook doing it all alone, watching every oven, needs ${total}. ${!many ? "With nobody to share it with, one knife is enough." : !one ? "With a knife each, everybody could work the whole time." : saved ? `The ${saved} saved came only from ovens that ran while others went on.` : "The extra cooks saved nothing."}`,
        `${c("run()")} takes <b>${turns(t)}</b> (${t * 5} ms). One thread doing all the jobs in turn needs ${total}. ${!many ? "With a single thread, nobody else wants the GIL." : !one ? "Without the GIL, the cpu parts overlap as well." : saved ? "Only the waiting overlapped, never the pure Python." : "Pure Python under the GIL: the threads saved nothing."}`, hyp);
      return [t, fin];
    },
    draw(s, { inp, code }) {
      const n = inp.cooks, max = 4 * n, w = 288 / max, word = b => { const L = b.cls === "on" ? (code ? "cpu" : "chop") : b.cls === "seen" ? (code ? "io" : "oven") : ""; return L && (b.b - b.a) * w - 2 > L.length * 7 ? L : undefined; };
      const nm = i => code ? "T" + (i + 1) : WHO[i], names = L => L.length ? L.map(nm).join(", ") : "nobody", one = inp.gil === "on";
      const lanes = s.bars.map((B, i) => ({ n: nm(i), bars: B.map((b, k) => ({ a: b.a, b: b.b, cls: b.cls, v: word(b), k })) }));
      if (s.done && n > 1) lanes.push({ n: code ? "1 thread" : "1 cook", bars: [{ a: 0, b: max, cls: "dim", v: max }] });
      return [
        { t: "grid", k: "plan", can: code ? "Press a box to swap cpu and io" : "Press a box to swap chopping and oven", cols: ["1st", "2nd", "3rd", "4th"], rows: s.bars.map((_, i) => nm(i)),
          cells: s.bars.map((_, i) => [...inp.plan[i]].map((k, j) => ({ pic: code ? undefined : k === "C" ? "knife" : "fire", v: k === "C" ? (code ? "cpu" : "chop") : code ? "io" : "oven", tap: "p" + i + j, lbl: `${nm(i)}, part ${j + 1}: ${k === "C" ? (code ? "cpu, press for io" : "chop, press for oven") : code ? "io, press for cpu" : "oven, press for chop"}`, cls: s.pos[i] > j ? (s.active.includes(i) || s.oven.includes(i)) && j >= s.pos[i] - (s.now - s.from) ? "on" : "seen" : "" }))) },
        { t: "time", k: "time", rh: 25, mw: 480, max, now: s.now, tick: max > 8 ? 2 : 1, cap: code ? "Filled: cpu. Outlined: io. Dashed: wants the GIL" : "Filled: chops. Outlined: oven. Dashed: waits", alt: "What every cook does, minute by minute", lanes },
        { t: "vars", k: "who", more: true, items: [[code ? "GIL" : "knife", one ? names(s.active) : code ? "none" : "one each", s.active.length && one ? "on" : ""], [code ? "want it" : "waiting", one ? names(s.want) : "nobody"], [code ? "turns" : "minutes", s.now]] },
      ];
    },
    tap(k, s, inp) { const i = +k[1], j = +k[2], p = [...inp.plan[i]]; p[j] = p[j] === "C" ? "O" : "C"; inp.plan[i] = p.join(""); return { inp }; },
    goals: [
      { n: { e: "3 or more cooks, nothing but chopping, and all finished after 4 minutes", c: "3 or more threads, only cpu parts, finished after 4 turns" }, ok: x => x.end && x.inp.cooks > 2 && !x.inp.plan.slice(0, x.inp.cooks).join("").includes("O") && x.result[0] === 4, by: { inp: { gil: "off", cooks: 3, plan: ["CCCC", "CCCC", "CCCC", "CCCC"] } },
        hint: { e: "12 minutes of chopping don't fit into 4 minutes with one knife. What has to change?", c: "12 cpu turns don't fit into 4 turns with one GIL. What has to change?" }, how: { e: "Every cook has a knife now. Nobody has to wait, so all three chop side by side and are done after their own four minutes.", c: "It uses the build without the GIL. The three threads run in parallel, each on its own core, so the time is that of one job: 4 turns." } },
      { n: { e: "One knife, 3 or more cooks, everybody chops at least once, and nobody ever waits for the knife", c: "Standard build, 3 or more threads, each with a cpu part, and no thread ever waits for the GIL" }, ok: x => x.end && x.inp.gil === "on" && x.inp.cooks > 2 && x.s.waited === 0 && x.inp.plan.slice(0, x.inp.cooks).every(p => p.includes("C")), by: { inp: { gil: "on", cooks: 3, plan: ["COOO", "OCOO", "OOCO", "CCOO"] } },
        hint: { e: "Who could chop while the others have a dish in the oven?", c: "Which thread could run while the others sleep?" }, how: { e: "Ana chops in the first minute, Ben in the second, Cho in the third. All the others have a dish in the oven then, so nobody waits for the knife.", c: "The <code>cpu</code> parts come at different times: turn 1, 2 and 3. While one thread runs, the others sleep, so nobody waits for the GIL." } },
      { n: { e: "One knife, 4 cooks, 10 to 15 boxes of chopping, and the knife never lies unused", c: "Standard build, 4 threads, 10 to 15 cpu boxes, and somebody always holds the GIL" }, ok: x => { if (!x.end || x.inp.gil !== "on" || x.inp.cooks < 4) return false; const k = x.inp.plan.join("").replace(/O/g, "").length; return k >= 10 && k < 16 && x.result[0] === k; }, by: { inp: { gil: "on", cooks: 4, plan: ["CCCC", "CCCC", "COOO", "COOO"] } },
        hint: { e: "Ovens save time only if somebody is chopping meanwhile. Who should have a lot to chop?", c: "Waiting is hidden only if some thread computes meanwhile. Who should have a lot of cpu?" }, how: { e: "Ana and Ben only chop. Cho and Dev chop for a minute each, and then their dishes bake while Ana and Ben go on. So the knife is always in use.", c: "T1 and T2 have only <code>cpu</code> parts. T3 and T4 compute once and then sleep while T1 and T2 go on, so somebody always holds the GIL." } },
    ],
    think: ["First ask: does the program <b>work</b> or does it <b>wait</b>? If it waits, threads help. If it computes in pure Python, they don't.", "For heavy computing use processes: each has its own Python and its own GIL. Or use a library such as NumPy that lets go of the GIL while it computes.", "Look for the one thing everybody needs. More helpers can't make that part faster.", "One knife doesn't make a recipe safe. <code>x += 1</code> takes several small steps, and a switch in between can lose an update. Shared data still needs a lock."],
    life: ["Downloading many files in Python: the program mostly waits for the network, so threads make it much faster.", "Python itself releases the GIL while it reads a file, waits for the network or sleeps.", "One bathroom in the morning: more people in the flat don't make the showers go faster, but someone can make breakfast meanwhile."],
    map: [["The knife", "The GIL"], ["A cook", "A thread"], ["Chopping", "Running Python code, <code>crunch()</code>"], ["A dish in the oven", "Waiting for I/O, here <code>time.sleep()</code>"], ["Handing over after a minute", "The switch interval, 5 ms by default"], ["A knife for every cook", "The free-threaded build, or one process each"]],
    limit: "The times are a model. In a real program the operating system chooses who gets the GIL next, a thread also needs it for a moment before and after waiting, and every switch costs a little. The free-threaded picture assumes a free core for every thread.",
    pre: PRE(),
    py: ({ gil, cooks, plan }) => `K.gil, K.now, K.all, K.q = ${gil === "on" ? "True" : "False"}, 0, [], []\nn = run(${JSON.stringify(plan.slice(0, cooks).map(parts)).replace(/\["/g, '("').replace(/(\d)\]/g, "$1)")})\nRESULT = [round(n / 0.005), [w.fin for w in K.all]]`,
  });
  // A clock and a lock that can be followed: real threads, but only one goes on at a time, and only when the model says so.
  function PRE() { return R`
import sys
from threading import Thread as Real, Semaphore, current_thread
class K: back = Semaphore(0)
def ask(what, n=0):
    w = current_thread(); w.req = (what, n); K.back.release(); w.go.acquire()
def settle(w):
    if w.req[0] == "gil": K.q.append(w)
    elif w.req[0] == "io": w.until = K.now + w.req[1]
    else: w.fin = K.now
def go_on(w): w.go.release(); K.back.acquire()
class Thread(Real):
    def __init__(w, target, args):
        super().__init__(daemon=True); w.fn, w.a, w.go, w.tr = target, args, Semaphore(0), sys.gettrace()
    def run(w):
        sys.settrace(w.tr); w.fn(*w.a); sys.settrace(None); w.req = ("end", 0); K.back.release()
    def start(w): K.all.append(w); super().start(); K.back.acquire(); settle(w)
    def join(w):
        while any(x.req[0] != "end" for x in K.all):
            now = K.q[:1] if K.gil else K.q[:]
            K.q = K.q[len(now):]
            asleep = [x for x in K.all if x.req[0] == "io"]
            for x in now: go_on(x)
            K.now = K.now + 1 if now else min(x.until for x in asleep)
            for x in asleep:
                if x.until <= K.now: go_on(x); settle(x)
            for x in now: settle(x)
def range(n):
    while n: ask("gil"); yield n; n -= 1
def crunch(): pass
class time:
    sleep = staticmethod(lambda s: ask("io", round(s / 0.005)))
    perf_counter = staticmethod(lambda: K.now * 0.005)`; }
})();
}
// ==== pydeep.threads ====
{
// Threads, processes or asyncio: the same dishes, cooked by three kinds of crew. Which one fits depends on the dishes.
(() => {
  const WHO = ["Ana", "Ben", "Cho", "Dev"], MODES = ["threads", "processes", "asyncio"], SETUP = 2, c = x => `<code>${x}</code>`;
  const min = n => n + (n === 1 ? " minute" : " minutes"), sec = n => (n / 10).toFixed(1) + " s", and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const NUM = ["No", "One", "Two", "Three", "Four", "Five", "Six"], low = n => NUM[n].toLowerCase(), D = L => (L.length > 1 ? "dishes " : "dish ") + and(L.map(j => j + 1)), J = L => (L.length > 1 ? "jobs " : "job ") + and(L.map(j => j + 1)), up = s => s[0].toUpperCase() + s.slice(1);
  const E = L => and(L.map(w => WHO[w])), crew = { threads: { e: "Cooks with one knife", c: "threads" }, processes: { e: "Separate kitchens", c: "processes" }, asyncio: { e: "One organised cook", c: "asyncio" } };
  const START = { mode: "threads", n: 6, size: 3, workers: 3, kind: "OOOOCC" };

  // several workers take jobs from one line. Threads share one GIL (one knife), processes have one each
  function pool({ mode, n, size, workers, kind }, add) {
    const one = mode === "threads", W = Math.min(n, workers), bars = Array.from({ length: n }, () => []), fin = bars.map(() => null), job = Array(W).fill(null), left = Array(W).fill(0), asked = {};
    let t = 0, line = Array.from({ length: n }, (_, j) => j), queue = [], took = [], ended = [], todo = [];
    const say = (...a) => { if (add) add(...a); }, S = (done = false) => ({ t, bars: bars.map(b => b.slice()), fin, done });
    const bar = (j, d, cls, w) => { const z = bars[j][bars[j].length - 1]; if (z && z.cls === cls && z.b === t) z.b = t + d; else bars[j].push({ a: t, b: t + d, cls, w }); };
    const take = w => { if (!line.length) { job[w] = null; return; } job[w] = line.shift(); left[w] = size; took.push(w); if (kind[job[w]] === "C") queue.push(w); };
    say(one ? [8, 9, 10] : [8, 9], S(), one ? `${NUM[n]} ${n > 1 ? "dishes" : "dish"}, and this crew is ${low(W)} ${W > 1 ? "cooks" : "cook"} in one kitchen. ${W > 1 ? "They share everything in it, and that includes the only knife." : "One cook, one knife."}` : `${NUM[n]} ${n > 1 ? "dishes" : "dish"} and ${low(W)} ${W > 1 ? "kitchens, each with its own cook and its own knife" : "extra kitchen with its own cook and knife"}. But ${W > 1 ? "the kitchens aren't" : "it isn't"} there yet.`,
      one ? `The pool may use ${workers} ${workers > 1 ? "threads. They live in one process, so they share its memory and its GIL" : "thread. So it does one job at a time"}.` : `The pool may use ${workers} ${workers > 1 ? "processes. Each" : "process. It"} will have its own Python, its own memory and its own GIL.`);
    if (!one) {
      for (let j = 0; j < W; j++) bar(j, SETUP, "dim", j); t = SETUP;
      say([10], S(), `First ${W > 1 ? "every kitchen has" : "the kitchen has"} to be set up. That takes ${min(SETUP)}, and nothing is cooked meanwhile.`, `Starting ${W > 1 ? "processes" : "a process"} costs time: ${W > 1 ? "each" : "it"} needs its own Python and its own copy of what it works on.`,
        { q: { e: "When will the first dish be started?", c: "When does the first job begin?" }, opts: [{ e: "At once, everybody is there", c: "At 0.0 s, like with threads" }, { e: "When a kitchen has been set up", c: "When a process has started" }], a: 1, why: { e: "A new kitchen must be prepared before anybody can cook in it.", c: "A new process is heavy to start, a new thread is light. That is why tiny jobs aren't worth a process." } });
    }
    for (let w = 0; w < W; w++) take(w);
    while (job.some(x => x !== null)) {
      const T = took, F = ended, on = job.map((_, w) => w).filter(w => job[w] !== null), C = on.filter(w => kind[job[w]] === "C"), O = on.filter(w => kind[job[w]] === "O"), first = F.length === 0; took = []; ended = [];
      while (!ended.length) {
        const H = one ? queue.splice(0, 1) : queue.splice(0), wait = queue.slice(), d = one || H.length === 0 ? (H.length ? 1 : Math.min(...O.map(w => left[w]))) : 1;
        for (const w of O) { bar(job[w], d, "seen", w); left[w] -= d; } for (const w of H) { bar(job[w], d, "on", w); left[w] -= d; } for (const w of wait) bar(job[w], d, "wait", w);
        t += d;
        todo = O.filter(w => left[w] <= 0).concat(H); for (const w of todo) if (left[w] <= 0) { fin[job[w]] = t; ended.push([w, job[w]]); }
        if (!ended.length) queue.push(...H);
      }
      let q = null;
      if (one && C.length > 1 && !asked.knife) { asked.knife = 1; q = { q: { e: `${E(C)} ${C.length > 2 ? "all" : "both"} have to chop, ${min(size)} each. There's one knife. How does that go?`, c: `${NUM[C.length]} threads run pure Python for ${sec(size)} each. How does that go?` }, opts: [{ e: `Side by side, done after ${min(size)}`, c: `In parallel, done after ${sec(size)}` }, { e: "They take turns, and it takes longer", c: "They take turns with the GIL and take longer" }], a: 1, why: { e: "A second cook doesn't bring a second knife.", c: "In standard Python, only the thread that holds the GIL runs Python code. Every other thread has to wait for it." } }; }
      else if (first && O.length === W && line.length && !asked.line) { asked.line = 1; const x = D([line[0]]), y = J([line[0]]); q = { q: { e: `${W > 1 ? `The ${low(W)} cooks put a dish into the oven each` : "The cook puts a dish into the oven"} and ${W > 1 ? "stay" : "stays"} with it. What about ${x}?`, c: `${W > 1 ? `All ${W} workers call` : "The only worker calls"} ${c("time.sleep()")}. What about ${y}?` }, opts: [{ e: "It goes into the oven too", c: "It starts too" }, { e: "It waits until a cook is free", c: "It waits until a worker is free" }], a: 1, why: { e: "The ovens have room, but every cook stays with one dish until it's done.", c: "A worker handles one job at a time, also when that job only waits. More waiting at once needs more workers." } }; }
      const e = [], x = [];
      if (T.length) { const L = T.map(w => job[w]); e.push(`${E(T)} ${T.length > 1 ? "take" : "takes"} ${D(L)}.`); x.push(`${T.length > 1 ? "Workers" : "Worker"} ${and(T.map(w => w + 1))} ${T.length > 1 ? "take" : "takes"} ${J(L)}.`); }
      else { e.push(`No dish is left for ${E(F.map(y => y[0]))}.`); x.push(`No job is left for worker ${and(F.map(y => y[0] + 1))}.`); }
      if (C.length > 1) { e.push(one && !T.length ? `${E(C)} go on taking turns with the knife.` : one ? `${E(C)} need the same knife, so only one of them chops at any moment.` : `${E(C)} chop at the same moment, because each kitchen has its own knife.`); x.push(one ? `${up(J(C.map(w => job[w])))} need the GIL, so only one of them runs at any moment.` : `${up(J(C.map(w => job[w])))} run in parallel: each process has its own GIL.`); }
      else if (C.length) { e.push(`${E(C)} ${one ? "is the only one who needs the knife, so nobody is in the way" : "chops with the kitchen's own knife"}.`); x.push(`${up(J([job[C[0]]]))} ${one ? "is the only one that needs the GIL now" : "has the GIL of its own process"}.`); }
      else { e.push(`The ${O.length > 1 ? "ovens do" : "oven does"} the work now, and the ${O.length > 1 ? "cooks" : "cook"} just ${O.length > 1 ? "wait" : "waits"}.`); x.push(`A sleeping ${one ? "thread" : "process"} needs no ${one ? "GIL" : "CPU"}, so ${O.length > 1 ? "these waits overlap" : "nothing else is held up"}.`); }
      const L = [...new Set(T.map(w => kind[job[w]] === "C" ? 3 : 5))];
      say(L.length ? [2, ...L] : null, S(), e.join(" "), x.join(" "), q);
      for (const w of todo) if (left[w] <= 0) take(w); else queue.push(w);   // in this order they get in line for the knife again
    }
    return [t, fin];
  }

  // one worker that never stands beside an oven, but can't do two things with their hands either
  function solo({ n, size, kind }, add) {
    const bars = Array.from({ length: n }, () => []), fin = bars.map(() => null), all = bars.map((_, j) => j), O = all.filter(j => kind[j] === "O"), Cs = all.filter(j => kind[j] === "C"), asked = {}, at = {};
    let t = 0, line = all.slice(); const say = (...a) => { if (add) add(...a); }, S = () => ({ t, bars: bars.map(b => b.slice()), fin, done: false });
    const ovens = () => { for (const j in at) { const e = Math.min(t, at[j] + size); bars[j] = []; if (e > at[j]) bars[j].push({ a: at[j], b: e, cls: "seen", w: 0 }); if (t > at[j] + size && fin[j] === null) bars[j].push({ a: at[j] + size, b: t, cls: "wait", w: 0 }); else if (fin[j] > at[j] + size) bars[j].push({ a: at[j] + size, b: fin[j], cls: "wait", w: 0 }); } };
    say([8, 9], S(), `${NUM[n]} ${n > 1 ? "dishes" : "dish"}, and Ana is alone in the kitchen. But Ana never stands beside an oven: once a dish is in, the next one gets started.`, `${c("gather")} starts ${n === 1 ? "one task" : `all ${n} jobs as tasks`} in one thread. There is no pool: the event loop switches between them.`);
    while (line.length) {
      const j = line[0]; let q = null;
      if (kind[j] === "O") {
        const L = []; while (line.length && kind[line[0]] === "O") { at[line[0]] = t; L.push(line.shift()); }
        if (L.length > 1 && !asked.o) { asked.o = 1; q = { q: { e: `Ana puts ${D([L[0]])} into the oven, for ${min(size)}. When does ${D([L[1]])} go in?`, c: `${up(J([L[0]]))} reaches ${c("await asyncio.sleep(SIZE)")}. When does ${J([L[1]])} start?` }, opts: [{ e: `After ${min(size)}`, c: `After ${sec(size)}` }, { e: "Right away", c: "Right away" }, { e: "When a second cook comes", c: "When a second thread is free" }], a: 1, why: { e: "The oven works alone. Ana's hands are free at once.", c: `${c("await")} gives control back to the event loop, and it runs the next task.` } }; }
        say([2, 5], S(), `${up(D(L))} ${L.length > 1 ? "go into the ovens one right after the other" : "goes into the oven"}. That needs hands for a moment only, so one cook is enough.`, `${up(J(L))} ${L.length > 1 ? "run" : "runs"} to ${c("await")} and ${L.length > 1 ? "pause" : "pauses"} there. ${L.length > 1 ? "All these waits overlap in one thread." : "The wait doesn't hold the thread."}`, q);
      } else {
        line.shift(); const held = line.some(k => kind[k] === "O"), late = Object.keys(at).some(k => fin[k] === null);
        if (line.length && !asked.c) { asked.c = 1; q = { q: { e: `Now ${D([j])} needs ${min(size)} of chopping. Can Ana begin ${D([line[0]])} meanwhile?`, c: `${up(J([j]))} calls ${c("crunch(SIZE)")}, without ${c("await")}. Can ${J([line[0]])} start meanwhile?` }, opts: [{ e: "Yes, like with the ovens", c: "Yes, the event loop switches" }, { e: "No, both hands are busy", c: "No, the event loop is blocked" }], a: 1, why: { e: "Chopping needs Ana the whole time. There's no moment to walk away.", c: `Without an ${c("await")} there is no point where the loop could switch. Computing blocks everything else.` } }; }
        bars[j].push({ a: t, b: t + size, cls: "on", w: 0 }); t += size; fin[j] = t; ovens();
        say([2, 3], S(), `Chopping keeps Ana's hands busy for ${min(size)}. ${held ? `${up(D(line.filter(k => kind[k] === "O")))} could have been in the oven already, but Ana's hands aren't free.` : late ? "The ovens don't mind, but nobody can look after them." : "Nothing else can happen."}`, `${c("crunch()")} holds the only thread for ${sec(size)}. ${held ? `${up(J(line.filter(k => kind[k] === "O")))} can't even start.` : late ? "Even a wait that has ended can't go on now." : "One event loop computes one thing at a time."}`, q);
      }
    }
    if (O.length) {
      const open = O.filter(j => at[j] + size <= t), rest = O.filter(j => at[j] + size > t), T0 = t; for (const j of open) fin[j] = t; for (const j of rest) { fin[j] = at[j] + size; t = Math.max(t, fin[j]); } ovens();
      say(null, S(), rest.length ? `Now Ana only waits for the ${rest.length > 1 ? "ovens" : "oven"}. ${open.length ? `${up(D(open))} ${open.length > 1 ? "were" : "was"} ready before, and Ana could take ${open.length > 1 ? "them" : "it"} out only after the chopping.` : "Nobody else had to be there."}` : `Ana's hands are free again. ${up(D(open))} ${open.length > 1 ? "have" : "has"} been ready for a while and can come out at last.`, `${rest.length ? `The loop sleeps until the last wait is over, ${t - T0 ? sec(t - T0) + " more" : "now"}.` : `The loop is free again and finishes ${J(open)}, whose wait was over.`} ${rest.length && open.length ? `${up(J(open))} had to wait for the thread before.` : ""}`.trim());
    }
    return [t, fin];
  }
  const go = (inp, add) => (inp.mode === "asyncio" ? solo : pool)(inp, add), times = inp => MODES.map(mode => go(Object.assign({}, inp, { mode }), null)[0]);

  PLAY({
    id: "pydeep.threads",
    name: { e: "Which kitchen crew is fastest?", c: "Threads, processes or asyncio?" },
    story: { e: "The same dishes, three kinds of crew: cooks who share <b>one knife</b>, separate kitchens, or one cook who never waits at an oven.", c: "Each job computes (<code>cpu</code>) or waits (<code>io</code>). Is it threads, processes or asyncio? This is standard Python, with the GIL." },
    aim: { e: "See which kind of crew is fastest for which kind of dishes.", c: "See when threads, processes or asyncio are the fastest, and why." },
    link: { e: "Cooks with one knife are threads, separate kitchens are processes, and one organised cook is asyncio. Chopping is computing in Python, an oven is waiting.", c: "Threads share one GIL, processes have one each. <code>asyncio</code> is one thread that switches at each <code>await</code>. What fits depends on whether jobs compute or wait." },
    task: { e: "Find out which dishes move on at the same time, and how long this crew needs.", c: "Find out which jobs overlap, and how long this tool needs for all of them." },
    press: { e: "Press a dish to swap oven and chopping.", c: "Press a job to swap io and cpu." },
    watch: { e: "The bars in the time picture: which run side by side, and which come one after the other?", c: "The bars of the jobs: which run side by side, and which come one after the other?" },
    got: { e: "Which crew is best depends on the dishes. An oven needs no hands, so one organised cook can keep many going. A lot of chopping needs more knives: that means more kitchens, and they take time to set up.", c: "Which tool is best depends on the jobs. Waiting suits <code>asyncio</code> or threads. A lot of computing in pure Python needs processes: each has a GIL of its own, but takes time to start." },
    quiz: { q: { e: "100 dishes have to bake first. After that, each of them needs a lot of chopping. Which crew do you take for which part?", c: "A program downloads 1,000 pages and then computes a lot on each one, in pure Python with the GIL. Which choice is fastest on a computer with 8 cores?" },
      opts: [{ e: "Several kitchens bake, one cook chops", c: "processes to download, asyncio to compute" }, { e: "One cook bakes, several kitchens chop", c: "asyncio to download, processes to compute" }, { e: "Three cooks with one knife do both", c: "threads for both parts" }], a: 1,
      why: { e: "Baking needs no hands, so one cook can watch all the ovens. Chopping needs hands and a knife the whole time, so several kitchens are faster there, even with the time to set them up.", c: "Waiting needs no CPU, so one thread can keep many downloads going. Computing needs a core and a GIL for each worker. With a lot to compute, that makes up for starting the processes." } },
    start: START, keep: true,
    inputs: [
      { k: "mode", n: { e: "Crew", c: "Tool" }, t: "pick", opts: [["threads", { e: "Cooks, one knife", c: "threads" }], ["processes", { e: "More kitchens", c: "processes" }], ["asyncio", { e: "One cook", c: "asyncio" }]] },
      { k: "n", n: { e: "Dishes", c: "Jobs" }, t: "num", min: 1, max: 6 },
      { k: "size", n: { e: "Minutes per dish", c: "SIZE" }, t: "range", min: 1, max: 6, step: 1, fmt: (v, code) => code ? sec(v) : v },
      { k: "workers", n: { e: "Cooks or kitchens", c: "Workers in the pool" }, t: "num", min: 1, max: 4 },
    ],
    turn: { inp: { mode: "asyncio", n: 5, size: 4, workers: 2, kind: "OOCOOO" }, e: "Now Ana is alone, but never stands beside an oven. What can go on at the same time?", c: "Now it's <code>asyncio</code>: one thread, and no pool. Which jobs can overlap?" },
    tries: [
      { n: { e: "All in the oven, one cook", c: "All I/O, asyncio" }, inp: { mode: "asyncio", n: 6, size: 5, workers: 3, kind: "OOOOOO" } },
      { n: { e: "All chopping, one knife", c: "All CPU, threads" }, inp: { mode: "threads", n: 6, size: 4, workers: 3, kind: "CCCCCC" } },
      { n: { e: "Chopping first, one cook", c: "CPU blocks asyncio" }, inp: { mode: "asyncio", n: 4, size: 3, workers: 3, kind: "CCOOOO" } },
    ],
    random(r) { return { mode: MODES[Math.floor(r() * 3)], n: 2 + Math.floor(r() * 5), size: 1 + Math.floor(r() * 6), workers: 1 + Math.floor(r() * 4), kind: Array.from({ length: 6 }, () => r() < .5 ? "C" : "O").join("") }; },
    hint: { e: "Press a dish to swap oven and chopping. On the last step you see at once which crew is fastest now.", c: "Press a job to swap <code>io</code> and <code>cpu</code>. On the last step you see at once which tool is fastest now." },
    code: ({ mode, size }) => mode === "asyncio" ? R`async def task(kind):
    if kind == "cpu":
        crunch(SIZE)  # no await
    else:
        await asyncio.sleep(SIZE)

async def main(jobs):
    tasks = [task(kind) for kind in jobs]
    await asyncio.gather(*tasks)

SIZE = ` + (size / 10).toFixed(1) + `  # seconds per job` : R`def task(kind):
    if kind == "cpu":
        crunch(SIZE)  # pure Python
    else:
        time.sleep(SIZE)  # waits

def main(jobs, workers):
    Pool = ` + (mode === "threads" ? "ThreadPoolExecutor" : "ProcessPoolExecutor") + R`
    with Pool(workers) as pool:
        list(pool.map(task, jobs))

SIZE = ` + (size / 10).toFixed(1) + `  # seconds per job`,
    run(inp, add) {
      const R0 = go(inp, add), T = times(inp), best = Math.min(...T), win = MODES.filter((_, i) => T[i] === best), last = R0[0], { mode, n, kind, size } = inp, k = kind.slice(0, n), allO = !k.includes("C"), allC = !k.includes("O"), W = Math.min(n, inp.workers);
      const why = win.length > 1 ? null : { threads: { e: "The dishes are mixed: here one cook alone gets stuck chopping, and new kitchens cost time to set up.", c: "The jobs are mixed: a cpu job blocks the event loop, and processes cost start-up time." }, processes: { e: "There's a lot of chopping, and only more kitchens bring more knives.", c: "There's a lot to compute, and only processes bring more GILs." }, asyncio: { e: allO ? "Ovens work alone, so one cook can keep all of them going." : "One cook can keep many ovens going, while the others stay with one dish each.", c: allO ? "Waiting needs no worker, so all the waits overlap in one thread." : "The event loop can keep many waits going, while a pool worker is stuck with one job." } }[win[0]];
      const q = win.length === 1 && n > 2 ? { q: { e: `This crew needed ${min(last)}. Which crew is the fastest for exactly these dishes?`, c: `This took ${sec(last)}. Which tool is the fastest for exactly these jobs?` }, opts: MODES.map(m => crew[m]), a: MODES.indexOf(win[0]), why } : null;
      const few = "It makes no difference which one you take here.", tie = { e: allC && !win.includes("processes") ? "There's too little chopping to make up for setting up kitchens." : few, c: allC && !win.includes("processes") ? "There's too little work to make up for starting processes." : few };
      add(null, { t: last, bars: finalBars(inp), fin: R0[1], done: true, times: T, best }, `This crew needed <b>${min(last)}</b>. ${win.length > 1 ? `${win.length === 3 ? "All three crews are" : `${crew[win[0]].e} and ${crew[win[1]].e.toLowerCase()} are`} equally fast. ${tie.e}` : `Fastest: ${crew[win[0]].e.toLowerCase()}. ${why.e}`}`,
        `${c("main()")} took <b>${sec(last)}</b>. ${win.length > 1 ? `${win.length === 3 ? "All three take" : `${c(win[0])} and ${c(win[1])} take`} the same time. ${tie.c}` : `Fastest: ${c(win[0])}. ${why.c}`}`, q);
      return R0;
    },
    draw(s, { inp, code }) {
      const { mode, n, size } = inp, W = mode === "asyncio" ? 1 : Math.min(n, inp.workers), T = times(inp), max = Math.max(...T), px = 288 / max;
      const label = b => { const w = (b.b - b.a) * px - 2, L = b.cls === "wait" ? "" : b.cls === "dim" ? (code ? "start" : "set up") : mode === "asyncio" ? (b.cls === "on" ? (code ? "cpu" : "chop") : code ? "await" : "oven") : code ? "w" + (b.w + 1) : WHO[b.w]; return !L ? undefined : w > L.length * 7 ? L : code || b.cls === "dim" || mode === "asyncio" ? undefined : L[0]; };
      const v = code ? ["processes", "threads", "GILs"] : ["kitchens", "cooks", "knives"], many = mode === "processes" ? W : 1, th = mode === "asyncio" ? 1 : W;
      return [
        { t: "grid", k: "dishes", cols: [..."123456"].slice(0, n), cap: code ? "jobs" : `The dishes, ${min(size)} each`, can: code ? "Press a job to swap io and cpu" : "Press a dish to swap oven and chopping", cells: [[...inp.kind.slice(0, n)].map((k, j) => ({ pic: code ? undefined : k === "C" ? "knife" : "pizza", v: k === "C" ? (code ? "cpu" : "chop") : code ? "io" : "oven", tap: "k" + j, cls: s.fin[j] !== null ? "seen" : "", lbl: `${code ? "Job" : "Dish"} ${j + 1}: ${k === "C" ? (code ? "cpu, press for io" : "chop, press for oven") : code ? "io, press for cpu" : "oven, press for chop"}` }))] },
        { t: "time", k: "time", more: s.done, rh: 24, left: 50, max, now: s.t, tick: max > 24 ? 4 : max > 10 ? 2 : 1, cap: code ? "0.1 s each. Filled: cpu. Outlined: io. Dashed: waits" : "Filled: chops. Outlined: oven. Dashed: waits", alt: "What happens to every dish, over time", lanes: s.bars.map((B, j) => ({ n: (code ? "job " : "dish ") + (j + 1), bars: B.map((b, k) => ({ a: b.a, b: b.b, cls: b.cls, v: label(b), k })) })) },
        { t: "vars", k: "crew", more: true, items: [[v[0], many], [v[1], th], [v[2], many]] },
        s.done && { t: "bars", k: "bars", cap: code ? "The same jobs with each tool" : "The same dishes with each crew", max, items: MODES.map((m, i) => ({ n: code ? m : { threads: "1 knife", processes: "kitchens", asyncio: "1 cook" }[m], k: m, pic: code ? undefined : { threads: "knife", processes: "house", asyncio: "cook" }[m], v: T[i], show: code ? sec(T[i]) : T[i] + " min", cls: T[i] === s.best ? "ok" : m === mode ? "on" : "" })) },
      ].filter(Boolean);
    },
    tap(k, s, inp) { const j = +k.slice(1), a = [...inp.kind]; a[j] = a[j] === "C" ? "O" : "C"; inp.kind = a.join(""); return { inp }; },
    goals: [
      { n: { e: "Find dishes where separate kitchens are the fastest crew, and cook them that way", c: "Find jobs where processes are the fastest, and run them that way" }, ok: x => x.end && x.inp.mode === "processes" && x.s.times[1] < Math.min(x.s.times[0], x.s.times[2]), by: { inp: { mode: "processes", n: 6, size: 3, workers: 3, kind: "CCCCCC" } },
        hint: { e: "Which kind of work needs a knife all the time, so that more knives really help?", c: "Which kind of job needs a GIL all the time, so that more of them really help?" }, how: { e: "All six dishes have to be chopped now. Three kitchens have three knives, so three cooks chop at once. That makes up for the setting up.", c: "All six jobs compute now. Three processes have three GILs, so three jobs run at once. That makes up for the time to start them." } },
      { n: { e: "Only chopping, 2 or more dishes and kitchens, and yet more kitchens are the slowest way", c: "Only cpu, 2 or more jobs and workers, and yet processes are the slowest" }, ok: x => x.end && x.inp.n > 1 && x.inp.workers > 1 && !x.inp.kind.slice(0, x.inp.n).includes("O") && x.s.times[1] > Math.max(x.s.times[0], x.s.times[2]), by: { inp: { mode: "processes", n: 2, size: 1, workers: 2, kind: "CCCCCC" } },
        hint: { e: "Setting up kitchens takes 2 minutes. When is that a lot compared with the work?", c: "Starting processes takes 0.2 s. When is that a lot compared with the work?" }, how: { e: "There are only two dishes with a minute of chopping each. While the kitchens are still being set up, one cook has chopped both.", c: "There are only two jobs of 0.1 s each. While the processes are still starting, a single thread has already finished both." } },
      { n: { e: "Let one cook alone be 6 or more minutes faster than 3 cooks with one knife", c: "Make asyncio at least 0.6 s faster than 3 threads" }, ok: x => x.end && x.inp.mode === "asyncio" && x.inp.workers === 3 && x.s.times[0] - x.s.times[2] >= 6, by: { inp: { mode: "asyncio", n: 6, size: 6, workers: 3, kind: "OOOOOO" } },
        hint: { e: "What does one organised cook do while a dish bakes? And what do the 3 cooks do?", c: "What does the event loop do during a wait? And what does a pool worker do?" }, how: { e: "Ana puts all six dishes into the ovens at once: 6 minutes. The three cooks each stay with one dish, so they need two rounds: 12 minutes.", c: "All six waits overlap in one thread: 0.6 s. Three workers can only wait for three jobs at a time, so they need two rounds: 1.2 s." } },
    ],
    think: ["First ask: does it <b>compute</b> or does it <b>wait</b>? Computing in pure Python needs processes. Waiting suits threads or asyncio.", "Few waits and ordinary blocking libraries: a thread pool is simple. Thousands of waits and async libraries: asyncio.", "Starting a process costs time and memory. Give it a few big jobs, not many tiny ones.", "Threads share memory. When two change the same thing, one change can get lost, so protect it with a lock. Processes must send their data to each other instead."],
    life: ["Working through a big pile of data with plain Python code: processes, so that several cores compute at once.", "Calling three slow web services for one request: three threads, and the waits overlap.", "A chat server with thousands of open connections, almost all of them quiet: asyncio, in one thread."],
    map: [["A kitchen", "A process, with its own memory"], ["The knife in a kitchen", "The GIL"], ["A cook", "A thread"], ["Chopping", "Computing in Python (<code>cpu</code>)"], ["A dish in the oven", "Waiting for a network or a disk (<code>io</code>)"], ["Setting up a kitchen", "Starting a process"], ["One cook who walks on", "The event loop, switching at <code>await</code>"]],
    limit: "The times are a model. Starting a process takes 0.2 s here and a thread nothing, but real values depend on the computer and the program. Every process gets a free core. Real threads take turns every few milliseconds, not every tenth of a second. The free-threaded build of Python has no GIL, so there threads can compute in parallel.",
    pre: PRE(),
    py: ({ mode, n, workers, kind }) => { const jobs = `[${[...kind.slice(0, n)].map(k => k === "C" ? '"cpu"' : '"io"').join(", ")}]`; return mode === "asyncio" ? `K.reset(True)\n_t, K.i = task, 0\ndef task(kind):\n    i, K.i = K.i, K.i + 1\n    async def go():\n        await _t(kind); K.fin[i] = K.now\n    return go()\nlp = Loop(); lp.run_until_complete(main(${jobs})); lp.close()\nRESULT = [K.now, [K.fin[i] for i in range(${n})]]` : `K.reset(${mode === "threads" ? "True" : "False"})\nmain(${jobs}, ${workers})\nRESULT = [K.now, [K.fin[i] for i in range(${n})]]`; },
  });
  function finalBars(inp) { let last = null; go(inp, (l, s) => { last = s.bars; }); return last; }
  // A clock that jumps instead of waiting. The pools use real threads, but only one goes on at a time, when the model says so
  function PRE() { return R`
import asyncio, itertools, sys
from threading import Thread, Semaphore, current_thread
class K:
    back = Semaphore(0)
    @staticmethod
    def reset(gil): K.gil, K.now, K.q, K.all, K.fin, K.solo, K.no = gil, 0, [], [], {}, True, itertools.count()
def ask(what, n=0):
    w = current_thread(); w.req = (what, n); K.back.release(); w.go.acquire()
def settle(w):
    if w.req[0] == "gil": K.q.append(w)
    elif w.req[0] == "io": w.until = K.now + w.req[1]
def go_on(w): w.go.release(); K.back.acquire()
class Pool:
    def __init__(self, n): self.n = n
    def __enter__(self): return self
    def __exit__(self, *a): pass
    def map(self, fn, jobs):
        K.solo = False; line = list(enumerate(jobs)); tr = sys.gettrace()
        if not K.gil: K.now = 2
        def loop():
            sys.settrace(tr)
            while line:
                i, x = line.pop(0); fn(x); K.fin[i] = K.now
            sys.settrace(None); current_thread().req = ("end", 0); K.back.release()
        for _ in range(min(self.n, len(line))):
            w = Thread(target=loop, daemon=True); w.go = Semaphore(0); K.all.append(w); w.start(); K.back.acquire(); settle(w)
        while any(w.req[0] != "end" for w in K.all):
            now = K.q[:1] if K.gil else K.q[:]; K.q = K.q[len(now):]
            asleep = [w for w in K.all if w.req[0] == "io"]
            K.now = K.now + 1 if now else min(w.until for w in asleep)
            for w in asleep:
                if w.until <= K.now: go_on(w); settle(w)
            for w in now: go_on(w); settle(w)
        return []
ThreadPoolExecutor = ProcessPoolExecutor = Pool
def crunch(s):
    if K.solo: K.now += round(s * 10)
    else:
        for _ in range(round(s * 10)): ask("gil")
class time: sleep = staticmethod(lambda s: ask("io", round(s * 10)))
class Loop(asyncio.SelectorEventLoop):
    def time(self): return K.now / 10
    def call_at(self, when, *a, **k): return super().call_at(when + next(K.no) * 1e-6, *a, **k)
    def _run_once(self):
        self._clock_resolution = 0.05
        if not self._ready and self._scheduled: K.now = max(K.now, round(self._scheduled[0]._when * 10))
        super()._run_once()`; }
})();
}
