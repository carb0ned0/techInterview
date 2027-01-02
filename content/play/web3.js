// ==== web.perf ====
// The same things on the same slow rope: you eat early when the picnic basket comes up first, and nothing is pushed along when late things have a place. LCP and CLS on one page.
(() => {
  const c = t => `<code>${t}</code>`, FILES = ["reviews", "chat", "photo", "banner"], KB = { reviews: 200, chat: 100, banner: 50 }, HTML = 300, GOOD = 2500;
  const NAME = { reviews: { e: "comics", c: "reviews" }, chat: { e: "toolbox", c: "chat.js" }, photo: { e: "basket", c: "photo" }, banner: { e: "shoe box", c: "banner" }, title: { e: "map", c: "title" }, buy: { e: "lamp", c: "Buy" } };
  const PIC = { reviews: { e: "books", c: "chat" }, chat: { e: "tool", c: "code" }, photo: { e: "basket", c: "photo" }, banner: { e: "box", c: "megaphone" }, title: { e: "map", c: "paper" }, buy: { e: "lamp", c: "cart" } };
  // the first screen from top to bottom: heights in the program, and in the picture
  const SCREEN = { banner: 60, title: 40, photo: 300, buy: 50 }, TALL = { banner: 38, title: 32, photo: 76, buy: 32 };
  const ms = (f, kb) => (f === "photo" ? kb : KB[f]) * 10, min = t => t / 100, mins = n => n === 1 ? "1 minute" : n + " minutes", and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L.at(-1);
  // where every part starts when only the parts in space take up room
  const places = (space, H, gap) => { const at = {}; let y = 0; for (const k in H) if (space.includes(k)) { at[k] = [y, y + H[k]]; y += H[k] + gap; } return at; };
  const spaceOf = (kept, up) => ["title", "buy", ...kept, ...up.filter(f => !kept.includes(f))];
  const first = (f, order) => [f, ...order.filter(x => x !== f)];

  PLAY({
    id: "web.perf",
    name: { e: "You're hungry. What should come up on the rope first?", c: "What loads first, and what moves: LCP and CLS" },
    aim: { e: "See what has to come first so that you don't wait long, and what keeps the lamp in its place.", c: "See what has to load first for a good LCP, and what keeps the page from jumping." },
    story: { e: "A rope brings things up into your tree house. You want to eat from the picnic basket, and then switch on the lamp.", c: "A product page loads over a slow line. The user came for the photo, and then wants to press Buy." },
    link: { e: "The tree house is a web page, the rope is a slow connection. The minute when you can eat is LCP: the biggest thing is there. When the lamp is pushed away, that's CLS.", c: "LCP is the time until the largest element is visible, so the order of the files decides it. CLS counts how far things jump, so late parts need a reserved space." },
    task: { e: "Find out when you can eat, and if the lamp stays where your hand is.", c: "Find out when the photo is there, and if Buy stays under the finger." },
    press: { e: "List: press a thing to bring it up first. Tree house: press the basket or the shoe box to keep its place.", c: "List: press a file to load it first. Page: press the photo or the banner to reserve its space." },
    watch: { e: "When can you eat? And does the lamp stay where your hand is?", c: "When is the photo there? And does Buy stay under the finger?" },
    got: { e: "The rope needs the same time in every order. But you eat early when the basket comes first, and nothing is pushed along when late things have a place.", c: "The line needs the same time in every order. But the page feels fast when the photo comes first (LCP), and nothing jumps when late parts have their space (CLS)." },
    quiz: { q: { e: "The same things come up on the same rope, but this time you're happy much sooner. What has changed?", c: "A page loads the same files over the same line, but now it feels much faster. What has changed?" },
      opts: [{ e: "What you wait for comes up first", c: "What people came for is loaded first" }, { e: "The rope brings everything up sooner than before", c: "All the files are loaded sooner than before" }, { e: "Things only come when you ask", c: "All images wait until you scroll" }], a: 0,
      why: { e: "The rope can't bring the same things any faster. But the order is up to you, and you only wait for one of them.", c: "The line can't bring the same bytes any faster. But the order is up to you, and people only wait for what they came for. If the main image has to wait too, it only comes later." } },
    start: { order: ["photo", "reviews", "chat", "banner"], kept: ["photo", "banner"], kb: 150 },
    turn: { inp: { order: ["reviews", "chat", "photo", "banner"], kept: [], kb: 150 }, e: "Another order, and no places kept with chalk. When can you eat, and what does your hand touch?", c: "Another order, and no space reserved. When is the photo there, and what does the finger hit?" },
    inputs: [
      { k: "kept", n: { e: "Places kept with chalk", c: "Space reserved in the HTML" }, t: "many", opts: [["photo", NAME.photo], ["banner", NAME.banner]] },
      { k: "kb", n: { e: "The basket takes", c: "The photo has" }, t: "range", min: 50, max: 300, step: 10, fmt: (v, code) => code ? v + " KB" : mins(v / 10) },
    ],
    fix(n) { n.kept = ["photo", "banner"].filter(f => n.kept.includes(f)); return n; },
    tries: [
      { n: { e: "The basket first, but no places kept", c: "The photo first, but no space reserved" }, inp: { order: ["photo", "reviews", "chat", "banner"], kept: [], kb: 150 } },
      { n: { e: "First, but twice as heavy", c: "First, but twice as many KB" }, inp: { order: ["photo", "reviews", "chat", "banner"], kept: ["photo", "banner"], kb: 300 } },
      { n: { e: "In the order of the room", c: "In the order of the page" }, inp: { order: ["banner", "photo", "reviews", "chat"], kept: ["photo"], kb: 150 } },
    ],
    random(r) {
      const L = FILES.slice(); for (let k = 3; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [L[k], L[j]] = [L[j], L[k]]; }
      return { order: L, kept: ["photo", "banner"].filter(() => r() < .45), kb: [50, 80, 100, 150, 150, 200, 300][Math.floor(r() * 7)] };
    },
    hint: { e: "Bring the toolbox up first. How heavy may the basket be then, so that you can still eat by minute 25?", c: "Load chat.js first. How many KB may the photo have then, so that LCP is still 2500 ms or less?" },
    code: ({ kb }) => R`KB = {"reviews": 200, "chat": 100,
      "photo": ${kb}, "banner": 50}
SPEED = 100  # KB per second
# the first screen, from top to bottom (pixels)
SCREEN = {"banner": 60, "title": 40, "photo": 300, "buy": 50}

def top(part, space):
    y = 0
    for name, height in SCREEN.items():
        if name == part:
            return y
        if name in space:
            y += height

def load(order, reserved):
    t, lcp, pushed = 300, 0, 0  # the HTML is here
    space = {"title", "buy"} | set(reserved)
    for file in order:
        t += KB[file] * 1000 // SPEED
        before = top("buy", space)
        space.add(file)
        pushed += top("buy", space) - before
        if file == "photo":
            lcp = t
    return lcp, pushed, t`,
    run({ order, kept, kb }, add) {
      const s = { t: HTML, on: "", up: [], at: {}, was: null, lcp: 0, times: 0, px: 0, end: false }, buy = "<b>Buy</b>", heavy = kb >= 100, need = { ...KB, photo: kb };
      const put = (lines, e, k, q) => add(lines, s, `<b>Minute ${min(s.t)}.</b> ${e}`, `<b>${s.t} ms.</b> ${k}`.replace(/(\d) (ms|px|KB)/g, "$1\u00a0$2"), q);   // a number stays with its unit
      put([16, 17], "You're up already, and the map and the lamp stand in a row by the wall. Everything else is still on the grass, and the rope only carries one thing at a time.", `The HTML is here, and with it the title and the ${buy} button. Everything else comes in files of its own, and the slow line brings one after the other.`);
      order.forEach((f, i) => {
        const long = need[f] / 10, sits = s.lcp > 0, has = kept.includes(f), start = !i;
        // ---- on the rope
        s.on = f; s.was = null;
        if (f === "reviews") put([18, 19], sits ? `Now the comics. You're eating already, so you don't mind that they need the rope for ${mins(long)}.` : `${start ? "The comics come up first" : "Now the comics"}. They belong behind the curtain, where nobody looks yet, but they need the rope for ${mins(long)}.`,
          sits ? `Now the reviews. The photo is there already, so nobody minds that they need the line for ${long * 100} ms.` : `${start ? "The reviews are loaded first" : "Now the reviews"}. Their pictures belong below the screen, where nobody looks yet, but they need the line for ${long * 100} ms.`);
        else if (f === "chat") put([18, 19], sits ? `Now the toolbox. Nobody needs it today, so it's good that it comes after the basket: you have something to eat in these ${mins(long)}.` : `${start ? "The toolbox comes up first" : "Now the toolbox"}. Nobody needs it today, but the rope is busy with it for ${mins(long)}, and the basket has to wait.`,
          sits ? `Now ${c("chat.js")}. Nobody wants to chat yet, so it's good that it comes after the photo: there is something to look at in these ${long * 100} ms.` : `${start ? `${c("chat.js")} is loaded first` : `Now ${c("chat.js")}`}. Nobody wants to chat yet, but the line is busy with it for ${long * 100} ms, and the photo has to wait.`);
        else if (f === "photo") put([18, 19], start ? `The basket comes up first, because that's what you're waiting for. It's ${heavy ? "heavy, so it takes" : "light, so it only takes"} ${mins(long)}.` : `At last, the basket. That's what you've been waiting for, and it's ${heavy ? "heavy, so it takes" : "light, so it only takes"} ${mins(long)} more.`,
          start ? `The photo is loaded first, because that's what the user came for. It has ${kb} KB, so it takes ${long * 100} ms.` : `At last, the photo: the largest thing on the first screen, so <b>LCP</b> waits for it. It has ${kb} KB, so that's ${long * 100} ms more.`);
        else put([18, 19], has ? `${start ? "The shoe box comes up first" : "Now the shoe box"}. It belongs by the door, in front of everything else, and a chalk mark on the floor keeps its place there.` : `${start ? "The shoe box comes up first" : "Now the shoe box"}. It belongs by the door, in front of everything else, but nobody has kept a place for it there.`,
          has ? `${start ? "The banner is loaded first" : "Now the banner"}. It belongs at the top of the page, above everything else, and the HTML has reserved its space there.` : `${start ? "The banner is loaded first" : "Now the banner"}. It belongs at the top of the page, above everything else, but nobody has reserved any space for it there.`);

        // ---- it arrives
        const old = places(spaceOf(kept, s.up), SCREEN, 0).buy, up = [...s.up, f], now = places(spaceOf(kept, up), SCREEN, 0), px = now.buy[0] - old[0], mid = (old[0] + old[1]) / 2;
        const hit = px ? Object.keys(now).find(k => now[k][0] <= mid && mid < now[k][1]) : "buy", gap = hit !== "buy" && hit !== "title" && !up.includes(hit), H = gap ? { e: "there is only an empty place", o: "Nothing, the place is empty", c: "empty space" } : { e: "it touches the " + NAME[hit].e, o: "The " + NAME[hit].e, c: hit === "buy" ? "Buy" : "the " + NAME[hit].c };
        s.was = s.up; s.up = up; s.on = ""; s.t += ms(f, kb); s.at = { ...s.at, [f]: s.t }; s.px += px; if (px) s.times++; s.hit = px ? hit : ""; if (f === "photo") s.lcp = s.t;
        if (f === "reviews") put([20, 21, 22], sits ? "The comics are behind the curtain, ready for later. You didn't have to wait for them." : "The comics are behind the curtain. For you, nothing has changed: you're still hungry.", sits ? "The reviews are there, ready for the moment when somebody scrolls down. Nobody had to wait for them." : "The reviews are there, below the screen. For the user, nothing has changed: the photo is still missing.");
        else if (f === "chat") put([20, 21, 22], sits ? "The toolbox is behind the curtain. You hardly noticed, because you were busy eating." : `The toolbox is behind the curtain. That was ${mins(long)} more with an empty stomach, for something you can't even see.`, sits ? `${c("chat.js")} is there. The user hardly noticed, because the photo was there to look at.` : `${c("chat.js")} is there. That was ${long * 100} ms more without the photo, for something nobody can see.`);
        else if (f === "photo") put([20, 21, 22, 23, 24], has ? "The basket is up, and you can eat. Its place between the map and the lamp was marked with chalk, so nothing has to move." : `The basket is up, and you can eat. But nobody has kept a place for it, so the lamp is pushed along, away from your hand.`,
          has ? `The photo is there, so LCP is ${s.t} ms. Its width and height are in the HTML, so its space was free and nothing has to move.` : `The photo is there, so LCP is ${s.t} ms. But the HTML doesn't say how big it is, so ${buy} jumps down by ${px} px: a <b>layout shift</b>.`,
          has ? { q: { e: "The basket belongs between the map and the lamp, and a chalk mark keeps its place. What happens to the lamp?", c: "The photo belongs between the title and Buy, and its width and height are in the HTML. What happens to Buy?" }, opts: [{ e: "It stays where it is", c: "It stays where it is" }, { e: "It is pushed along by the basket", c: "It jumps down below the photo" }], a: 0, why: { e: "The lamp has stood behind the free place from the start. So the basket fits in, and nothing has to move.", c: "The browser has left a space of this size from the start. So the photo fits in, and nothing has to move." } }
            : { q: { e: "The basket belongs between the map and the lamp, but nobody has kept a place. What happens to the lamp?", c: "The photo belongs between the title and Buy, but the HTML doesn't say how big it is. What happens to Buy?" }, opts: [{ e: "It stays, there is always a gap", c: "It stays, the browser has left a gap" }, { e: "It is pushed along", c: "It jumps down" }], a: 1, why: { e: "Nothing on the floor said how much room the basket needs. So the lamp stood right behind the map, and now it has to make room.", c: "Without width and height in the HTML, the browser only learns the size from the file. So Buy stood right below the title, and now it has to make room." } });
        else put([20, 21, 22], has ? "The shoe box fits into its place by the door. Nothing has to move, and your hand still finds the lamp." : `The shoe box comes in, and everything behind it is pushed along. Your hand was reaching for the lamp, and now ${H.e}.`,
          has ? `The banner fits into its space at the top. Nothing has to move, and the finger still hits ${buy}.` : `The banner comes in, and everything below it is pushed down by ${px} px. The finger was on its way to ${buy}, and now it hits ${H.c}.`,
          has ? { q: { e: "The shoe box comes in by the door, and a chalk mark keeps its place there. You're reaching for the lamp. What do you touch?", c: "The banner arrives, and its space at the top is reserved. The user is about to press Buy. What does the finger hit?" }, opts: [{ e: "The lamp", c: "Buy" }, { e: up.includes("photo") ? "The basket" : "The map", c: up.includes("photo") ? "The photo" : "The title" }], a: 0, why: { e: "The place by the door was free from the start. So nothing has to move when the shoe box comes, however late it is.", c: "The space at the top was free from the start. So nothing has to move when the banner comes, however late it is." } }
            : { q: { e: "You're reaching for the lamp, and at this moment the shoe box comes in by the door. What do you touch?", c: "The user is about to press Buy, and at this moment the banner arrives at the top. What does the finger hit?" }, opts: [{ e: "The lamp", c: "Buy" }, { e: "The shoe box", c: "The banner" }, { e: H.o, c: H.c[0].toUpperCase() + H.c.slice(1) }], a: 2, why: { e: "Everything has to make room for the shoe box. So the lamp moves, but your hand doesn't.", c: "Everything has to make room for the banner. So Buy moves, but the finger doesn't." } });
      });

      // ---- what follows from it
      s.end = true; s.was = null; s.hit = "";
      const early = s.lcp <= GOOD, before = order.slice(0, order.indexOf("photo")), open = ["photo", "banner"].filter(f => !kept.includes(f)), nE = f => "the " + NAME[f].e, nC = f => f === "chat" ? c("chat.js") : "the " + NAME[f].c;
      const total = { q: before.length ? { e: "What if the basket had come up first? When would everything be up?", c: "What if the photo had been loaded first? When would everything be loaded?" } : { e: `You could eat at minute ${min(s.lcp)}, because the basket came first. Is everything up sooner now, too?`, c: `LCP is ${s.lcp} ms, because the photo was loaded first. Is everything loaded sooner now, too?` },
        opts: before.length ? [{ e: "Sooner, because the basket doesn't have to wait", c: "Sooner, because the photo doesn't have to wait" }, { e: `At minute ${min(s.t)}, as now`, c: `After ${s.t} ms, as now` }, { e: "Later, because the others have to wait", c: "Later, because the other files have to wait" }] : [{ e: "Yes, the last thing is up sooner too", c: "Yes, the last file is there sooner too" }, { e: `No, it's minute ${min(s.t)} in any order`, c: `No, it's ${s.t} ms in any order` }], a: 1,
        why: { e: "The rope has the same things to carry, one after the other. The order only decides who has to wait for what.", c: "The line has the same bytes to carry. The order only decides what people have to wait for." } };
      put([25], early && !s.times ? `Everything is up. The rope needed as long as in any other order, but you had something to eat from minute ${min(s.lcp)} on, and the lamp never moved.`
        : early ? `Everything is up. You could eat at minute ${min(s.lcp)}, but the lamp was pushed ${s.times > 1 ? "twice" : "once"}, because nobody had kept a place for ${and(open.map(nE))}.`
        : before.length ? `Everything is up. But you stayed hungry until minute ${min(s.lcp)}, because the rope was busy with ${and(before.map(nE))} first.`
        : `Everything is up. The basket came first, but it's so heavy that you stayed hungry until minute ${min(s.lcp)}: a lighter one would be up sooner.`,
        early && !s.times ? `Everything is loaded. The line needed as long as in any other order, but LCP is only ${s.lcp} ms, and nothing ever moved.`
        : early ? `Everything is loaded. LCP is ${s.lcp} ms, but ${buy} was pushed down by ${s.px} px, because no space was reserved for ${and(open.map(nC))}.`
        : before.length ? `Everything is loaded. But LCP is ${s.lcp} ms, because the line was busy with ${and(before.map(nC))} first.`
        : `Everything is loaded. The photo came first, but it has so many KB that LCP is ${s.lcp} ms: a smaller file would be there sooner.`, total);
      return [s.lcp, s.px, s.t];
    },
    py: ({ order, kept }) => `list(load(${JSON.stringify(order)}, ${JSON.stringify(kept)}))`,
    draw(s, { inp: { order, kept, kb }, code }) {
      const v = code ? "c" : "e", N = [], E = [], P = (k, x, y, o) => N.push({ k, x, y, ...o }), H = (k, x, y) => P(k, x, y, { hide: true }), when = t => code ? t + " ms" : "minute " + min(t);
      const frame = (k, x0, y0, x1, y1, t) => { H(k + 0, x0, y0); H(k + 1, x1, y0); H(k + 2, x1, y1); H(k + 3, x0, y1); E.push({ a: k + 0, b: k + 1, v: t }, { a: k + 1, b: k + 2 }, { a: k + 2, b: k + 3 }, { a: k + 3, b: k + 0 }); };
      // the list, in the order in which things come
      frame("l", 4, 12, 122, 280, code ? "Load order" : "The list");
      order.forEach((f, i) => { const up = s.up.includes(f), n = f === "photo" ? kb : KB[f]; P("l" + f, 32, 50 + i * 62, { pic: PIC[f][v], pw: 40, lab: "right", v: NAME[f][v], sub: up ? when(s.at[f]) : code ? n + " KB" : n / 10 + " min", cls: s.on === f ? "on" : up ? "seen" : "", ...i ? { tap: "first:" + f, lbl: code ? `${NAME[f].c}: load it first` : `${NAME[f].e}: bring it up first` } : {} }); });
      // the rope, or the line
      H("r0", 141, 280); H("r1", 141, 22); E.push({ k: "rope", a: "r0", b: "r1", dir: true, cls: s.on ? "on" : "" });
      // the tree house from above, or the phone. Without a kept place, things stand close together
      frame("p", 160, 12, 356, 280, code ? `The phone, ${s.t} ms` : `Tree house, minute ${min(s.t)}`); H("c0", 160, 237); H("c1", 356, 237); E.push({ k: "fold", a: "c0", b: "c1", v: code ? "below the screen" : "curtain", cls: "dim" });
      const at = places(spaceOf(kept, s.up), TALL, 5), old = s.was ? places(spaceOf(kept, s.was), TALL, 5) : at, Y = k => 30 + (at[k][0] + at[k][1]) / 2;
      const moved = s.was && at.buy[0] !== old.buy[0];
      for (const k in at) {
        const own = k === "photo" || k === "banner", ghost = own && !s.up.includes(k), has = kept.includes(k);
        P((ghost ? "gap" : "in") + k, 202, Y(k), { pic: ghost ? "frame" : PIC[k][v], pw: TALL[k], lab: "right", v: ghost ? code ? "space kept" : "place kept" : NAME[k][v], sub: ghost ? NAME[k][v] : k === "buy" && moved ? code ? "pushed down" : "pushed along" : own ? has ? code ? "space kept" : "place kept" : code ? "no space kept" : "no place kept" : "",
          cls: ghost ? "wait" : k === "buy" && moved ? "bad" : s.was && !s.was.includes(k) && own ? "on" : "", ...own ? { tap: "keep:" + k, lbl: code ? `${NAME[k].c}: ${has ? "don't reserve its space" : "reserve its space"}` : `${NAME[k].e}: ${has ? "wipe off its chalk mark" : "keep a place for it"}` } : {} });
      }
      ["reviews", "chat"].forEach((f, i) => { if (s.up.includes(f)) P("in" + f, i ? 278 : 184, 260, { pic: PIC[f][v], pw: 28, lab: "right", v: NAME[f][v] }); });
      if (s.on) P("in" + s.on, 141, 150, { pic: PIC[s.on][v], pw: 34, v: "", cls: "on" });
      P("hand", 339, 30 + (old.buy[0] + old.buy[1]) / 2, { pic: "hand", pw: 28, lab: "top", v: code ? "tap" : "you" });
      const lane = f => { const n = s.up.includes(f) ? s.at[f] : s.on === f ? s.t + ms(f, kb) : 0, u = code ? 1 : .01; return n ? [{ k: f, a: (n - ms(f, kb)) * u, b: n * u, v: code ? ms(f, kb) : ms(f, kb) / 100 + " min", cls: f === "photo" ? "on" : "" }] : []; }, all = HTML + FILES.reduce((a, f) => a + ms(f, kb), 0);
      return [
        { t: "graph", h: 286, mw: 540, nodes: N, edges: E, alt: code ? "The load order, the line, and the page on the phone" : "The list, the rope, and the tree house from above" },
        { t: "vars", items: code ? [["LCP", s.lcp ? s.lcp + " ms" : "not yet", !s.lcp ? "" : s.lcp <= GOOD ? "ok" : "bad"], ["pushed", s.px + " px", s.px ? "bad" : s.end ? "ok" : ""]] : [["you eat", s.lcp ? "minute " + min(s.lcp) : "not yet", !s.lcp ? "" : s.lcp <= GOOD ? "ok" : "bad"], ["lamp pushed", ["never", "once", "twice"][s.times], s.times ? "bad" : s.end ? "ok" : ""]] },
        { t: "time", more: true, cap: code ? "The waterfall: when each file was on the line (ms)" : "When each thing was on the rope (minutes)", left: 66, rh: 26, mw: 540, max: code ? all : all / 100, tick: code ? 1000 : 10, now: code ? s.t : s.t / 100, lanes: order.map(f => ({ n: NAME[f][v], bars: lane(f) })) },
      ];
    },
    tap(key, s, n) { const [k, f] = key.split(":"); return { inp: k === "first" ? { ...n, order: first(f, n.order) } : { ...n, kept: ["photo", "banner"].filter(x => (x === f) !== n.kept.includes(x)) } }; },
    goals: [
      { n: { e: "Something else comes up before the basket. You still eat by minute 25, and the lamp is never pushed", c: "Another file is loaded before the photo. LCP is still 2500 ms or less, and Buy is never pushed" }, hint: { e: "Only one of the other things is light enough to go first. And what keeps the lamp in its place?", c: "Only one of the other files is small enough to go first. And what keeps Buy in its place?" }, how: { e: "The shoe box goes first and only takes 5 minutes, so you can eat at minute 3 + 5 + 15 = 23. Both places are kept, so nothing is pushed.", c: "The banner goes first and only takes 500 ms, so LCP is 300 + 500 + 1500 = 2300 ms. Both spaces are reserved, so nothing jumps." }, ok: x => x.end && x.inp.order[0] !== "photo" && x.result[0] <= GOOD && !x.result[1], by: { inp: { order: ["banner", "photo", "reviews", "chat"], kept: ["photo", "banner"], kb: 150 } } },
      { n: { e: "The toolbox and the shoe box come up before the basket, and you can still eat by minute 25", c: "chat.js and the banner are loaded before the photo, and LCP is still 2500 ms or less" }, hint: { e: "The two need 15 minutes, and you start at minute 3. How light must the basket be?", c: "The two need 1500 ms, and the HTML is there after 300 ms. How small must the photo be?" }, how: { e: "The basket gets lighter and only takes 7 minutes. So you can eat at minute 3 + 10 + 5 + 7 = 25, although two things came first.", c: "The photo gets smaller: 70 KB take 700 ms. So LCP is 300 + 1000 + 500 + 700 = 2500 ms, although two files came first." }, ok: x => { const o = x.inp.order, p = o.indexOf("photo"); return x.end && o.indexOf("chat") < p && o.indexOf("banner") < p && x.result[0] <= GOOD; }, by: { inp: { order: ["chat", "banner", "photo", "reviews"], kept: [], kb: 70 } } },
      { n: { e: "The basket is as light as the shoe box, and you still stay hungry until minute 35 or longer", c: "The photo is as small as the banner, and LCP is still 3500 ms or more" }, hint: { e: "A light basket alone doesn't help. What can keep the rope busy for a long time?", c: "A small photo alone doesn't help. What can keep the line busy for a long time?" }, how: { e: "The comics and the toolbox come up first and need 20 + 10 minutes. So even a light basket is only there at minute 3 + 30 + 5 = 38.", c: "The reviews and chat.js are loaded first and take 2000 + 1000 ms. So even a small photo is only there after 300 + 3000 + 500 = 3800 ms." }, ok: x => x.end && x.inp.kb === 50 && x.result[0] >= 3500, by: { inp: { order: ["reviews", "chat", "photo", "banner"], kept: [], kb: 50 } } },
    ],
    think: [
      "Ask first: <b>what did people come for?</b> Load that before everything else. The total time can stay the same, and the page still feels faster.",
      "Whatever comes late needs its place from the start. Give images a width and a height, and leave room for banners.",
      `What nobody can see yet can wait: ${c("loading=\"lazy\"")} for images further down, ${c("defer")} for scripts. The big image at the top is the one that must not wait.`,
      "Then make it lighter: a smaller image in a modern format, less JavaScript. And measure on real phones, because on your own laptop everything looks fast.",
    ],
    life: [
      "When people move house, the bed often goes into the van last, so that it comes out first in the evening.",
      "In a restaurant, bread comes to the table at once. The main dish takes as long as before, but nobody minds.",
      "A jacket on a chair keeps the place for a friend who comes late. So nobody has to move along later.",
      "You want to press a headline, an advert appears above it, and you open the advert.",
    ],
    map: [["the rope brings one thing at a time", "a slow connection"], ["how heavy a thing is", "the size of a file in KB"], ["the picnic basket", "the photo: the largest thing on the first screen"], ["the minute when you can eat", "LCP"], ["a chalk mark on the floor", "width and height in the HTML"], ["everything is pushed along", "a layout shift, which CLS adds up"], ["the comics behind the curtain", "images below the screen: loading=\"lazy\""], ["the toolbox nobody needs today", "a script that can wait: defer"]],
    limit: "The sizes and the speed are invented. A real browser loads several files at once, and they share the line, so the order is a matter of priority. CLS doesn't count pixels: it combines how much of the screen moves with how far it moves. And real people don't always press at the worst moment, but on a page with many visitors, somebody does.",
  });
})();
