// ==== web.dom ====
{
// Why a question can cost more than a change: wishes for a wall of pictures wait on a notepad, but a question about a width makes Bo hang the new frames at once.
(() => {
  const c = t => `<code>${t}</code>`, KEYS = ["cat", "dog", "owl"], WIDE = { cat: 60, dog: 50, owl: 70 }, MORE = 20, TURN = ["?cat", "cat", "?dog", "dog", "?owl", "owl"];
  const KIND = { wide: ["wider", "grow", "a wider frame", "style.width", "frame"], paint: ["paint", "hue", "a new colour", "style.borderColor", "brush"], lens: ["lens", "zoom", "a lens in front", "style.transform", "magnifier"] };
  const hue = w => w > 55 ? "red" : "blue", zoom = w => (w + MORE) / w, PEN = { red: "#c0392b", blue: "#2563eb" };
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L.at(-1), the = L => and(L.map(k => "the " + k));

  // one line for each card, in the order of the list
  const program = inp => {
    const at = {}, has = kind => KEYS.some(k => inp[k] === kind), L = ["// CSS: #wall { display: flex }"]; if (has("lens")) L.push("// CSS: #wall > * { will-change: transform }");
    L.push("const wall = document.querySelector(\"#wall\");", "const [cat, dog, owl] = wall.children;");
    if (has("wide")) L.push("const grow = w => w + 20 + \"px\";"); if (has("paint")) L.push("const hue = w => w > 55 ? \"red\" : \"blue\";"); if (has("lens")) L.push("const zoom = w => `scale(${(w + 20) / w})`;"); L.push("");
    for (const x of inp.list) { const k = x.replace("?", ""); L.push(x[0] === "?" ? `const ${k}W = ${k}.offsetWidth;` : { wide: `${k}.style.width = grow(${k}W);`, paint: `${k}.style.borderColor = hue(${k}W);`, lens: `${k}.style.transform = zoom(${k}W);` }[inp[k]]); at[x] = L.length; }
    L.push("// end: now the next frame is drawn"); at.end = L.length; return { src: L.join("\n"), at };
  };

  PLAY({
    id: "web.dom",
    name: { e: "Three wishes for the wall. Which one needs the ladder?", c: "Three changes to a page. Which one costs a layout?" },
    aim: { e: "See which wishes send Bo up the ladder, and which ones are cheap.", c: "See which changes cost a layout, which only a paint, and which neither." },
    story: { e: "Bo hangs three animal pictures for an exhibition. You have a list for Bo, with questions and wishes.", c: "A script reads the widths of three elements and changes them. After that, the browser draws the next frame." },
    link: { e: "The pictures are elements of the page, and your wishes change the DOM. The ladder is layout, the brush is paint, and the light at the end is composite.", c: "A new size needs layout, paint and composite. A new colour skips the layout, and transform only needs composite. A read after a new size forces the layout at once." },
    task: { e: "Find out which of your wishes need the ladder, which only the brush, and which neither.", c: "Find out which of the changes cause a layout, which only a paint, and which neither." },
    press: { e: "Press a card to move it one place to the left. Press a picture on the wall to choose another change for it.", c: "Press a card to move its line one place up. Press a picture to change another property of it." },
    watch: { e: "When does Bo climb the ladder, and when does Bo only take the brush?", c: "When does the browser do a layout, and when does it only paint?" },
    got: { e: "Only a wider frame needs the ladder. A colour needs just the brush, a lens neither. And whoever asks for a width while a wider frame is waiting sends Bo up at once. So ask first, then change.", c: "Only a new size needs a layout. A colour needs just a paint, a transform neither. And a read after a new size forces a layout at once. So read everything first, then write." },
    quiz: { q: { e: "A list for 100 pictures: ask, wider frame, ask, wider frame, and so on. How often does Bo climb?", c: `For each of 500 rows, a loop reads ${c("offsetTop")} (how far down it is) and then sets ${c("style.height")}. How many layouts?` },
      opts: [{ e: "Once, just before the doors open", c: "1: the browser collects all changes" }, { e: "100 times", c: "500: one for each row" }, { e: "Never", c: "None: a read costs nothing" }], a: 1,
      why: { e: "The first question is free. Each of the other 99 comes while a frame is waiting, and the last frame is hung before the doors open: 99 + 1.", c: "Only the first read finds a layout that is still right. The other 499 each come after a write, and the last write needs one more for the frame: 499 + 1." } },
    start: { list: ["?cat", "?dog", "?owl", "cat", "dog", "owl"], cat: "wide", dog: "paint", owl: "lens" },
    turn: { inp: { list: TURN.slice(), cat: "wide", dog: "wide", owl: "wide" }, e: "Now all three get a wider frame, and your questions come in between. How often does Bo climb?", c: "Now all three get a new width, and the reads come in between. How many layouts is that?" },
    inputs: KEYS.map(k => ({ k, n: { e: `The ${k} gets`, c: `Change of ${k}` }, t: "pick", opts: Object.entries(KIND).map(([v, x]) => [v, { e: x[2], c: x[3] }]) })),
    check: ({ list }) => { const k = KEYS.find(k => list.indexOf(k) < list.indexOf("?" + k)); return k ? `First ask how wide the ${k} is. The change needs that number.` : ""; },
    tries: [
      { n: { e: "Only the cat gets a wider frame", c: "Only the cat gets wider" }, inp: { list: TURN.slice(), cat: "wide", dog: "paint", owl: "paint" } },
      { n: { e: "Start with the last picture", c: "Start with the last element" }, inp: { list: ["?owl", "owl", "?dog", "dog", "?cat", "cat"], cat: "wide", dog: "wide", owl: "wide" } },
      { n: { e: "Two questions first", c: "Two reads first" }, inp: { list: ["?cat", "?dog", "cat", "dog", "?owl", "owl"], cat: "wide", dog: "wide", owl: "wide" } },
    ],
    random(r) {
      const pick = L => L[Math.floor(r() * L.length)], left = Object.fromEntries(KEYS.map(k => [k, ["?" + k, k]])), list = [];
      while (list.length < 6) { const k = pick(KEYS.filter(k => left[k].length)); list.push(left[k].shift()); }
      const kinds = KEYS.map(() => pick(["wide", "wide", "wide", "paint", "lens"])); if (!kinds.includes("wide")) kinds[0] = "wide";
      return { list, ...Object.fromEntries(KEYS.map((k, i) => [k, kinds[i]])) };
    },
    hint: { e: "A card with a cross sent Bo up the ladder. Look at the notepad just before it: what was still waiting there?", c: "A card with a cross forced a layout. Look at the lines before it: what had they changed?" },
    lang: "js",
    code: inp => program(inp).src,
    run(inp, add) {
      const { at } = program(inp), s = { cur: "", act: "", who: [], wall: { ...WIDE }, wood: [], skin: {}, lens: [], open: [], cost: {}, L: 0, F: 0, P: 0, C: 0 }, all = KEYS.map(k => inp[k]), wides = () => s.open.filter(k => inp[k] === "wide");
      const hang = () => { const H = wides(); for (const k of H) { s.wall[k] += MORE; s.wood.push(k); } s.open = s.open.filter(k => inp[k] !== "wide"); s.L++; s.who = H; s.act = "climb"; return H; };
      let firstWish = true, firstClimb = true, firstCalm = true, answers = 0; const had = {};
      add(null, s, "Read the list from left to right: each card is a question or a wish. The doors are still closed, so nobody can see the wall yet.", "Each card is one line of the script, and they run from left to right. Until the script has ended, the browser shows none of its changes, so users still see the old page.");
      for (const x of inp.list) {
        const k = x.replace("?", ""), w = WIDE[k], H = wides(), l = [at[x]]; s.cur = x; s.who = [];
        if (x[0] === "?") {
          if (H.length) {
            const ask = firstClimb ? { q: { e: `You only ask how wide the ${k} is. What does Bo do now?`, c: `The script only reads ${c(k + ".offsetWidth")}. What does the browser do now?` }, opts: [{ e: `Bo still knows it: ${w} cm`, c: `It takes the old number: ${w}` }, { e: `Bo measures only the ${k}`, c: `It measures only the ${k}` }, { e: `Bo hangs the new frame${H.length > 1 ? "s" : ""} first`, c: "It does a layout first" }], a: 2, why: { e: `${H.length > 1 ? "Wider frames are" : "A wider frame is"} waiting, so the numbers may be wrong. Bo doesn't work out which ones are still right: first the wall has to be up to date.`, c: `The layout is out of date, so the old numbers may be wrong. The browser doesn't check whether the change makes a difference to the ${k}: it does the layout first.` } } : null;
            hang(); s.F++; s.cost[x] = "bad"; const right = KEYS.slice(KEYS.indexOf(H.slice().sort((a, b) => KEYS.indexOf(a) - KEYS.indexOf(b))[0]) + 1).filter(q => !H.includes(q)), it = H.length > 1 ? "them" : "it", open = H.length > 1 ? `${H.length === 2 ? "Two" : "Three"} wider frames are waiting` : "A wider frame is waiting";
            if (firstClimb) {
              add(l, s, `${open}, so the numbers may be wrong. Bo climbs up and hangs ${it}, ${right.length ? `and ${the(right)} ${right.length > 1 ? "move" : "moves"} along` : "although no other picture has to move"}.`, `${c(k + ".offsetWidth")} is asked for, but the layout is out of date. So the browser does it now, in the middle of the script: a <b>forced layout</b>.`, ask);
              s.act = "answer"; s.who = [k];
              add(l, s, `Now Bo can say it: the ${k} is ${w} cm wide, just as before. One question has cost a climb.`, `${c(k + ".offsetWidth")} is ${w}, just as before. One read has cost a whole layout.`);
            } else { s.who = H; add(l, s, `Again you ask while ${H.length > 1 ? "wider frames are" : "a wider frame is"} waiting, so Bo climbs up first. Then comes the answer: the ${k} is ${w} cm wide, just as before.`, `Again a read, and again the layout is out of date, so there is another forced layout. Then comes the answer: ${c(k + ".offsetWidth")} is ${w}, just as before.`); }
            firstClimb = false;
          } else {
            const P = s.open.map(q => inp[q]), two = P.length > 1, up = t => t[0].toUpperCase() + t.slice(1), what = !P.length ? null : P.every(q => q === "paint") ? [two ? "two new colours are" : "a new colour is", two ? "two colours are" : "a colour is", "a new colour"] : P.every(q => q === "lens") ? [two ? "two lenses are" : "a lens is", two ? "two transforms are" : "a transform is", "a lens"] : ["a colour and a lens are", "a colour and a transform are", "a colour or a lens"];
            const ask = what && firstCalm ? { q: { e: `On the notepad, ${what[0]} waiting. Now you ask how wide the ${k} is. What does Bo do?`, c: `${up(what[1])} waiting, and the script reads ${c(k + ".offsetWidth")}. What does the browser do?` }, opts: [{ e: `Bo answers at once: ${w} cm`, c: `It answers without a layout: ${w}` }, { e: "Bo empties the notepad first", c: "It paints first, then it answers" }, { e: "Bo climbs up and measures again", c: "It does a layout first" }], a: 0, why: { e: "A colour or a lens doesn't change how wide a picture is, so the numbers are still right.", c: "Colours and transforms never change the layout, so the numbers are still right." } } : null;
            const again = what && !firstCalm; s.act = "answer"; s.who = [k]; s.cost[x] = "ok"; if (what) firstCalm = false;
            add(l, s, again ? `The ${k} is ${w} cm wide, and this answer is free too: only ${what[0]} waiting, no wider frame.` : what ? `The ${k} is ${w} cm wide, and this answer is free. The notepad isn't empty, but ${what[2]} never moves a picture, so the numbers are still right.` : answers ? `The ${k} is ${w} cm wide. No wider frame is waiting, so the numbers are right, and this answer is free too.` : `The ${k} is ${w} cm wide. The notepad is empty, so the numbers on the wall are right, and this answer is free.`,
              again ? `${c(k + ".offsetWidth")} is ${w}, and this read needs no layout either: only ${what[1]} waiting, no width.` : what ? `${c(k + ".offsetWidth")} is ${w}, and this read needs no layout. ${up(what[1])} waiting, but that can't move anything: the layout is still right.` : answers ? `${c(k + ".offsetWidth")} is ${w}. The layout is still right, so the browser just looks it up again.` : `${c(k + ".offsetWidth")} is ${w}. Nothing has changed since the last layout, so the browser just looks it up.`, ask);
          }
          answers++;
        } else {
          const kind = inp[k], was = H.length, ask = firstWish ? { q: { e: `You wish for ${{ wide: "a wider frame", paint: `a ${hue(w)} frame`, lens: "a lens" }[kind]} for the ${k}. What does Bo do now?`, c: `${c(`${k}.${KIND[kind][3]}`)} gets a new value. What does the browser do now?` }, opts: [{ e: "Bo does it at once", c: "It draws the changed picture at once" }, { e: "Bo writes it down for later", c: "It only remembers the change" }, { e: "Bo measures all the pictures again", c: "It works out all the places again" }], a: 1, why: { e: "The doors are closed, and more wishes may come. So Bo collects them, to do them all in one go.", c: "More changes may come before the next frame is drawn. So the browser collects them, to do the work only once." } } : null;
          s.open.push(k); s.act = "note"; s.cost[x] = "seen"; firstWish = false;
          if (kind === "wide") add(l, s, was ? `A wider frame for the ${k} too. It goes on the same notepad: one climb will do for all of them.` : s.L ? `A wider frame for the ${k} too. Bo writes it down, and the numbers may be wrong again.` : `The ${k} gets a frame that is ${MORE} cm wider. Bo only writes it down, and from now on the numbers on the wall may be wrong.`,
            was ? `${c(k + ".style.width")} is ${w + MORE}px now. The layout was out of date already, so this write costs nothing extra.` : s.L ? `${c(k + ".style.width")} is ${w + MORE}px now, and the layout is out of date again.` : `${c(k + ".style.width")} is ${w + MORE}px now. The browser does no work yet: it only marks the layout as <b>out of date</b>.`, ask);
          else if (had[kind]) add(l, s, kind === "paint" ? `The ${k} is ${w > 55 ? "wide" : "narrow"}, so its frame becomes ${hue(w)}. That goes on the notepad too, and again no picture has to move.` : `A lens for the ${k} too. It goes on the notepad, and again no picture has to move.`,
            kind === "paint" ? `${c(k + ".style.borderColor")} is ${hue(w)} now. Again this only needs new pixels, no layout.` : `${c(k + ".style.transform")} is a scale of about ${+zoom(w).toFixed(2)} now. Again its place stays the same, so no layout for this.`, ask);
          else if (kind === "paint") add(l, s, `Wide pictures get a red frame, narrow ones a blue one, so the ${k} gets ${hue(w)}. Bo writes it down: for a colour, no picture has to move.`, `${c(k + ".style.borderColor")} is ${hue(w)} now. That will need new pixels, but nothing moves: no layout for this.`, ask);
          else add(l, s, `A lens will make the ${k} look ${MORE} cm wider. Bo writes it down: the frame itself stays as it is, so no picture has to move.`, `${c(k + ".style.transform")} is a scale of about ${+zoom(w).toFixed(2)} now. The ${k} will only look wider: its width and its place stay the same, so no layout for this.`, ask);
          had[kind] = true;
        }
      }
      // ---- the list is finished: the next frame is drawn
      const end = [at.end], late = wides(); s.cur = "end"; s.who = [];
      if (late.length) { hang(); add(end, s, `The list is finished, and the doors open in a moment. Nothing may wait any longer, so Bo climbs up and hangs ${late.length === 3 ? "all three new frames" : `the new frame${late.length > 1 ? "s" : ""} for ${the(late)}`}.`, `The script has ended, so the browser draws the next frame. The layout is out of date, so <b>layout</b> comes first.`); }
      const colour = s.open.filter(k => inp[k] === "paint"), brush = s.wood.concat(colour), glass = s.open.filter(k => inp[k] === "lens");
      if (brush.length) {
        const ask = s.L > 1 ? { q: { e: `Bo has climbed ${s.L} times by now. How often does Bo need the brush?`, c: `There were ${s.L} layouts. How often does the browser paint?` }, opts: [{ e: "Once, for everything", c: "Once, for the whole frame" }, { e: "After every climb", c: "Once for every layout" }, { e: "Not at all", c: "Not at all: only sizes have changed" }], a: 0, why: { e: "Nobody has asked for a colour, so all the painting could wait until the end. Only the questions about widths couldn't wait.", c: "The script never asks for pixels, so painting could wait until the frame is drawn. Only the widths were needed earlier." } } : null;
        for (const k of colour) s.skin[k] = hue(WIDE[k]); const wood = s.wood.length; s.wood = []; s.open = glass.slice(); s.P++; s.act = "paint"; s.who = brush;
        add(end, s, late.length ? `New wood has to be painted${colour.length > 1 ? ", and the new colours are waiting too" : colour.length ? ", and the new colour is waiting too" : ""}. Bo does it all in one go, because nobody has seen the wall yet.` : `The list is finished, and no frame has to be hung now: the ladder stays in its corner. Bo only takes the brush${wood ? `, for the new wood${colour.length ? ` and for the colour${colour.length > 1 ? "s" : ""}` : ""}` : ""}.`, late.length ? "<b>Paint</b>: the changed pictures get new pixels. This happens once for the whole frame, however many layouts there were." : "The script has ended, and the layout is right. So the browser skips it and goes straight to <b>paint</b>: the changed pictures get new pixels.", ask);
      }
      s.lens = glass; s.open = []; s.C++; s.act = "light"; s.who = glass;
      add(end, s, brush.length ? `${glass.length ? `Last of all, the lens${glass.length > 1 ? "es come" : " comes"} in front of ${the(KEYS.filter(k => glass.includes(k)))}. ` : ""}The light goes on and the doors open: only now the visitors see the wall.` : "The list is finished: nothing to hang, nothing to paint. Bo puts the lenses in front, the light goes on, and the doors open.",
        brush.length ? "<b>Composite</b>: the finished layers are put together on the screen. Only now the user sees something new." : "The script has ended, and neither layout nor paint is needed. Only the last step is left: <b>composite</b>, which puts the finished layers together.");
      s.act = "end"; const { L, F } = s, W = all.filter(k => k === "wide").length, n = q => ["no", "one", "two", "three"][q];
      const N = n(L)[0].toUpperCase() + n(L).slice(1), soft = all.includes("lens");
      const E = W === 3 ? L === 1 ? ["The same wall, but only one climb: all the questions came first, so every wish could wait. None of them came while a frame was waiting.", "The same page, but only one layout: all the reads came first, so every write could wait. None of them came after a write."]
          : [`${N} climbs: ${n(F)} because you asked while a frame was waiting, one before the doors opened. Every question that comes while a frame is waiting costs a climb of its own.`, `${N} layouts: ${n(F)} for ${F > 1 ? "reads" : "a read"} after a write, one for the frame. Every read that comes after a new width costs a layout of its own.`]
        : !W ? s.P ? [`Not one climb: ${soft ? "colours and lenses" : "colours"} don't move a picture, so every question was free. It only took the brush and the light.`, `Not one layout: ${soft ? "colours and transforms" : "colours"} don't move anything, so no read forced one. It only took paint and composite.`] : ["Not even the brush: the wall behind the lenses is just as it was. Of the three kinds of change, this is the cheapest.", `Not even paint: ${c("transform")} only changes how the finished layers are put together. That is why smooth animations use it.`]
        : L > 1 ? ["Two climbs, although one would do: you asked while a wider frame was waiting. Colours and lenses don't count, because they never move a picture.", "Two layouts, although one would do: a read came after a changed width. Colours and transforms don't count, because they never move anything."]
        : F ? ["One climb, and that one was needed anyway: your question only made it come earlier. Colours and lenses don't count, because they never move a picture.", "One layout, and that one was needed anyway: the read only made it come earlier. Colours and transforms don't count, because they never move anything."]
        : ["One climb before the doors opened, and every question was free: none of them came while a wider frame was waiting.", "One layout for the frame, and no read forced one before that: none of them came after a changed width."];
      add(null, s, E[0], E[1]);
      return [L, F, s.P, KEYS.map(k => WIDE[k]), KEYS.map(k => s.wall[k])];
    },
    draw(s, { inp, code }) {
      const i = +code, sh = [], old = s.open.some(k => inp[k] === "wide"), mid = {}, top = [], T = (x, y, v, more) => ({ s: "text", x, y, v, ...more });
      let x = 4;
      for (const k of KEYS) {
        const w = s.wall[k], cx = x + w / 2, z = s.lens.includes(k) ? zoom(WIDE[k]) : 1, on = s.who.includes(k) && s.act !== "note", box = q => [[cx - w / 2 * q, 42 - 25 * q], [cx + w / 2 * q, 42 - 25 * q], [cx + w / 2 * q, 42 + 25 * q], [cx - w / 2 * q, 42 + 25 * q]]; mid[k] = cx;
        const cls = s.wood.includes(k) ? "wait" : on ? "on" : "";
        (z > 1 ? top : sh).push({ s: "poly", k: "f-" + k, pts: box(z), cls, ...(s.skin[k] ? { line: PEN[s.skin[k]] } : {}), ...(z > 1 ? { fill: "var(--card);fill-opacity:1" } : {}) }, { s: "pic", k: "p-" + k, pic: k, x: cx, y: 42, r: 29 * z, tap: "how:" + k, lbl: `The ${k}: ${KIND[inp[k]][2 + i]}. Press for another change` });
        if (z > 1) top.push({ s: "poly", k: "o-" + k, pts: box(1), open: true, cls: "wait" });
        const note = s.skin[k] || (z > 1 ? ["lens", "zoom"][i] : s.wood.includes(k) ? ["new wood", "not painted"][i] : "");
        top.push(T(cx, 88, `${k} ${w}${old ? "?" : ""}`, { k: "n-" + k, cls: on && s.act === "answer" ? "ok" : "" }), ...(note ? [T(cx, 104, note, { k: "s-" + k, cls: "dim" })] : [])); x += w;
      }
      sh.push(...top, { s: "poly", k: "pad", pts: [[256, 5], [342, 5], [342, 90], [256, 90]], cls: s.act === "note" ? "on" : "" }, T(299, 20, ["notepad", "waiting"][i], { k: "pt" }), ...(s.open.length ? s.open.map((k, j) => T(299, 41 + 18 * j, `${k}: ${inp[k] === "paint" && !code ? hue(WIDE[k]) : KIND[inp[k]][i]}`, { k: "o" + k })) : [T(299, 50, ["empty", "nothing"][i], { k: "none", cls: "dim" })]));
      const busy = ["climb", "paint"].includes(s.act) || (s.act === "answer" && s.cost[s.cur] === "bad"), spot = busy ? mid[s.who[0]] : 0, side = spot > 150 ? spot - 42 : spot + 42, up = s.act === "climb" || s.act === "answer";
      if (busy && s.act === "paint") sh.push({ s: "pic", k: "brush", pic: "brush", x: spot, y: 138, r: 40 });
      sh.push({ s: "pic", k: "ladder", pic: code ? "ruler" : "ladder", x: busy && up ? spot : 276, y: 138, r: 40 }, { s: "pic", k: "bo", pic: code ? "browser" : "worker", x: busy ? side : 318, y: 138, r: 40, v: ["Bo", "browser"][i] }, T(299, 105, `${s.L} ${["climb", "layout"][i]}${s.L === 1 ? "" : "s"}`, { k: "count" }));
      if (s.act === "light" || s.act === "end") sh.push({ s: "pic", k: "people", pic: code ? "person" : "people", x: 120, y: 138, r: 44, v: ["visitors", "user"][i] });
      const kinds = Object.keys(KIND), yes = q => q ? "yes" : "no";
      return [
        { t: "cells", k: "list", cap: code ? "The script, line by line" : "Your list for Bo", can: code ? "Press a card to move its line up" : "Press a card to move it one place to the left", items: inp.list.map((x, j) => { const q = x[0] === "?", k = x.replace("?", ""); return { k: x, pic: q ? "chat" : KIND[inp[k]][4], v: k, sub: q ? ["ask", "read"][i] : KIND[inp[k]][i], cls: s.cur === x ? "on" : s.cost[x] || "", ...(j ? { tap: "go:" + x, lbl: `${q ? `Ask how wide the ${k} is` : `The ${k} gets ${KIND[inp[k]][2]}`}. Press to move it one place to the left` } : {}) }; }) },
        { t: "scene", k: "wall", x: [0, 346], y: [0, 182], h: 196, down: true, mw: 520, cap: code ? "The page: widths from the last layout" : "The wall: widths in cm", alt: `${KEYS.map(k => `${k} ${s.wall[k]}`).join(", ")}. ${code ? "Waiting" : "On the notepad"}: ${s.open.map(k => `${k} ${KIND[inp[k]][i]}`).join(", ") || "nothing"}. ${code ? "Layouts" : "Climbs"}: ${s.L}`, shapes: sh },
        { t: "vars", k: "jobs", more: true, cap: code ? "What the browser has done" : "What Bo has done", items: [[["up the ladder", "layout"][i], s.L], [["because you asked", "forced"][i], s.F], [["brush", "paint"][i], s.P], [["light", "composite"][i], s.C]] },
        { t: "table", k: "cost", more: true, cap: code ? "What each property needs before the frame" : "What each change needs before the doors open", cols: code ? ["Change", "layout", "paint", "composite"] : ["Change", "Ladder", "Brush", "Light"], rows: kinds.map(q => ({ k: q, cls: KEYS.some(k => inp[k] === q) ? "seen" : "", cells: [code ? KIND[q][3].slice(6) : KIND[q][2], yes(q === "wide"), yes(q !== "lens"), "yes"] })) },
      ];
    },
    tap(key, s, inp) {
      const [what, x] = key.split(":");
      if (what === "go") { const j = inp.list.indexOf(x); inp.list.splice(j, 1); inp.list.splice(j - 1, 0, x); } else { const K = Object.keys(KIND); inp[x] = K[(K.indexOf(inp[x]) + 1) % K.length]; }
      return { inp };
    },
    goals: [
      { n: { e: "The same wall in the end, all three with a wider frame, but only one climb", c: "The same page in the end, all three with a new width, but only one layout" }, hint: { e: "A wider frame waits on the notepad until somebody asks. When should you ask?", c: "A new width waits until somebody reads. When should the reads come?" }, how: { e: "It puts all three questions before the first wish. So no question comes while a frame is waiting, and one climb hangs all three.", c: "It moves all three reads before the first write. So no read finds an old layout, and one layout at the end does for all three." }, ok: x => x.end && KEYS.every(k => x.inp[k] === "wide") && x.result[0] === 1, by: { inp: { list: ["?cat", "?dog", "?owl", "cat", "dog", "owl"], cat: "wide", dog: "wide", owl: "wide" } } },
      { n: { e: "Ask about a picture, then change it, one after the other. All three change, but nobody climbs", c: "Read and write in turn, element by element. All three change, but without a layout" }, hint: { e: "Which changes never move a picture?", c: "Which changes never move an element?" }, how: { e: "All three get a new colour. That doesn't change any width, so every question is free, and Bo only needs the brush.", c: "All three get a new borderColor. That doesn't change any width, so no read forces a layout, and the frame only needs paint." }, ok: x => x.end && x.inp.list.every((q, j) => (q[0] === "?") === !(j % 2)) && x.result[0] === 0, by: { inp: { list: TURN.slice(), cat: "paint", dog: "paint", owl: "paint" } } },
      { n: { e: "All three pictures change, and Bo needs neither the ladder nor the brush", c: "All three elements change, without a layout and without a paint" }, hint: { e: "Which kind of change leaves the picture and its frame as they are?", c: "Which property only changes how the finished layers are put together?" }, how: { e: "All three get a lens. The pictures and frames behind it stay as they are, so there is nothing to hang and nothing to paint.", c: "All three get a transform. It only changes how the finished layers are put together, so neither layout nor paint is needed." }, ok: x => x.end && x.result[0] === 0 && x.result[2] === 0, by: { inp: { list: TURN.slice(), cat: "lens", dog: "lens", owl: "lens" } } },
    ],
    think: ["Ask of every line: <b>does it change something, or does it ask for a size?</b> Do all the asking first, then all the changing.", "You know that the cat makes no difference to the dog. Don't count on the browser to see it too: a good order is your job.", "Take the cheapest change that does the job: a width needs layout, paint and composite, a colour only paint and composite. A transform needs only composite, once the element has its own layer."],
    life: ["The dishes can wait until the evening. But when somebody asks for a clean plate, you have to wash up now.", "At the market you ask for the total after every single apple. Each time, the seller has to add everything up again.", "A shop counts its shelves once, after closing time. If the boss wants to know a number at noon, everybody has to count at noon."],
    map: [["A wish waits on the notepad", `A write: ${c("cat.style.width = …")} marks the layout as out of date`], ["A question", `A read: ${c("cat.offsetWidth")}`], ["Up the ladder, hang the new frames", "Layout, also called reflow"], ["Up the ladder in the middle of the list", "A forced layout; many of them: layout thrashing"], ["The brush", "Paint"], ["The light goes on, the doors open", "Composite: the next frame is on the screen"], ["A lens in front of a picture", `${c("transform")} on an element with its own layer`]],
    limit: `A lens is only so cheap when the element already has its own layer, here with ${c("will-change: transform")}. Without it, the first ${c("transform")} can cost a layout and a paint too. A free answer isn't quite free either: after any change, even a new colour, the browser has to work out the styles again before it answers. And some browsers skip a forced layout when they are sure that the change can't matter, but don't count on it. The widths are invented, and the frame is part of them (${c("box-sizing: border-box")}).`,
    // a small browser: writes only mark something as out of date, a read of a width does the layout if it has to
    pre: `let layouts = 0, forced = 0, paints = 0, old = false, dull = false;
const element = width => {
  let wanted = width; const e = { real: width, layout() { e.real = wanted; } };
  e.style = {
    set width(v) { wanted = parseFloat(v); old = dull = true; },
    set borderColor(v) { dull = true; },
    set transform(v) {},
  };
  Object.defineProperty(e, "offsetWidth", { get() { if (old) { layout(); forced++; } return e.real; } });
  return e;
};
const elements = [60, 50, 70].map(element), document = { querySelector: () => ({ children: elements }) };
function layout() { layouts++; old = false; for (const e of elements) e.layout(); }
function frame() { if (old) layout(); if (dull) paints++; }`,
    js: () => "(frame(), [layouts, forced, paints, [catW, dogW, owlW], elements.map(e => e.offsetWidth)])",
  });
})();
}
// ==== web.fastapi ====
{
// FastAPI's signature is the whole check: what hints and defaults say is checked before the function runs, and what they don't say (a misspelt name, a senseless number) gets through.
(() => {
  const C = t => `<code>${t}</code>`, opt = (...L) => L.map(([e, c]) => ({ e, c }));
  // what the note says about the temperature: [everyday, code, the text of the value]
  const DEG = { typo: ["degree: 30", "degree=30", "30"], "30": ["degrees: 30", "degrees=30", "30"], cold: ["degrees: cold", "degrees=cold", "cold"], "300": ["degrees: 300", "degrees=300", "300"] };
  const NEXT = { deg: { typo: "30", "30": "cold", cold: "300", "300": "typo" }, kind: { int: "lim", lim: "any", any: "int" } };
  const RULE = { any: ["any words", "str"], int: ["a whole number", "int"], lim: ["20 to 60", "int, 20 to 60"] };
  const src = ({ kind, must }) => `@app.post("/laundry")
${kind === "lim" ? `def wash(
    quick: bool,
    degrees: Annotated[int, Query(ge=20, le=60)]${must ? "" : " = 60"},
):` : `def wash(quick: bool, degrees: ${kind === "any" ? "str" : "int"}${must ? "" : kind === "any" ? ' = "60"' : " = 60"}):`}
    return {"quick": quick, "degrees": ${kind === "any" ? "int(degrees)" : "degrees"}}

# What FastAPI does with it, in miniature:
PARAMS = signature(wash).parameters  # once, at the start

def read(text, hint):
    kind, *rules = get_args(hint) or [hint]
    if kind is bool:
        return {"yes": True, "no": False}[text]
    value = kind(text)  # int("30") is 30
    if not all(r.ge <= value <= r.le for r in rules):
        raise ValueError
    return value

def handle(query):
    values, errors = {}, []
    for name, p in PARAMS.items():
        if name in query:
            try:
                values[name] = read(query[name], p.annotation)
            except (KeyError, ValueError):
                errors.append(f"{name}: not valid")
        elif p.default is not p.empty:
            values[name] = p.default
        else:
            errors.append(f"{name}: missing")
    if errors:
        return 422, errors
    return 200, wash(**values)`;
  // the numbers of the lines that contain these texts, in this order
  const at = (inp, ...t) => { const L = src(inp).split("\n"); return t.map(x => L.findIndex(l => l.includes(x)) + 1); };

  PLAY({
    id: "web.fastapi",
    name: { e: "You wrote \"cold\". Will the washing machine start?", c: "degrees=cold: does wash() run at all?" },
    aim: { e: "See which mistakes a machine finds in your note, and which ones it lets through.", c: "See what FastAPI checks before your function runs, and what it lets through." },
    story: { e: "A laundry without staff: a machine, the reader, takes your note. Wool socks need 30 degrees Celsius, as hot water shrinks them.", c: "FastAPI reads the signature of your function. So it knows what a request must contain, before the function runs." },
    link: { e: "The reader is FastAPI, your note is a request from outside, and the washing machine is your own function. The settings with their rules are the function's first line, the contract.", c: "The names, types and defaults in the first line of wash() are the contract. FastAPI checks every request against it, before your function runs." },
    task: { e: "Find out what the reader does with each line of your note, and if the machine starts.", c: "Find out what FastAPI does with each part of the request, and if wash() runs." },
    press: { e: "Press a line of your note to write something else. Press a rule for \"degrees\" to change it.", c: "Press a part of the request to change it. Press the hint or the default to change the signature." },
    watch: { e: "Which mistakes push your note back out, and which ones get through.", c: "Which mistakes end in a 422, and which ones reach the function." },
    got: { e: "The reader checks exactly what the settings say, before the machine starts: the word, the kind of value, the limits. Whatever they don't say gets through, and nobody tells you.", c: "FastAPI checks exactly what the signature says, before your function runs: names, types, limits. Whatever it doesn't say gets through or is ignored, and nobody tells you." },
    quiz: { q: { e: "A machine checks forms by one rule: \"People: a number. If empty, 2.\" Which form does it send back?", c: "def list_items(limit: int = 20): which request gets a 422?" },
      opts: opt(["\"lots\" in the box", "/items?limit=lots"], ["\"-5\" in the box", "/items?limit=-5"], ["\"5\" written next to the box", "/items?limt=5"]), a: 0,
      why: { e: "-5 is a number, too. And nobody looks next to the box: it's empty, so 2 counts.", c: "-5 is an int, too. And limt is no parameter, so nobody looks at it, and limit is 20." } },
    start: { deg: "cold", quick: "no", kind: "int", must: false },
    turn: { inp: { deg: "typo", quick: "no", kind: "int", must: false }, e: "Your note says \"degree: 30\" now, without the s at the end. Does the reader notice it?", c: "The request says degree=30 now, without the s at the end. Does FastAPI notice it?" },
    inputs: [
      { k: "deg", n: { e: "Your note says", c: "The request has" }, t: "pick", opts: ["typo", "30", "cold", "300"].map(k => [k, { e: DEG[k][0], c: DEG[k][1] }]) },
      { k: "quick", n: { e: "and", c: "and" }, t: "pick", opts: ["no", "maybe"].map(k => [k, { e: "quick: " + k, c: "quick=" + k }]) },
      { k: "kind", n: { e: "The setting degrees takes", c: "Hint of degrees" }, t: "pick", opts: ["any", "int", "lim"].map(k => [k, { e: RULE[k][0], c: RULE[k][1] }]) },
      { k: "must", n: { e: "If it's missing", c: "Default of degrees" }, t: "pick", opts: [[false, { e: "60 counts", c: "60" }], [true, { e: "the note comes back", c: "none" }]] },
    ],
    tries: [
      { n: { e: "Write \"degrees: 30\"", c: "degrees=30" }, inp: { deg: "30", quick: "no", kind: "int", must: false } },
      { n: { e: "\"cold\", any words allowed", c: "degrees=cold, hint str" }, inp: { deg: "cold", quick: "no", kind: "any", must: false } },
      { n: { e: "One zero too many", c: "degrees=300" }, inp: { deg: "300", quick: "no", kind: "int", must: false } },
    ],
    random: r => { const a = r(), b = r(); return { deg: a < .3 ? "typo" : a < .6 ? "cold" : a < .85 ? "300" : "30", quick: r() < .25 ? "maybe" : "no", kind: b < .5 ? "int" : b < .8 ? "lim" : "any", must: r() < .4 }; },
    hint: { e: "Change one thing and look at the last step: is there a mark on the note, or did it get through?", c: "Change one thing and look at the last step: a 422, a 500, or a 200 that is wrong?" },
    code: src,
    run(inp, add) {
      const { deg, quick, kind, must } = inp, text = DEG[deg][2], typo = deg === "typo", any = kind === "any";
      const s = { at: -1, found: [false, false], val: [null, null], mark: ["", ""], miss: false, mach: "wait", socks: "dirty", back: false, on: [], lines: [], end: false }, values = {}, errors = [];
      const ln = (...t) => at(inp, ...t), LOOK = ["for name, p", "if name in query"], READ = ["try:", "values[name] = read", "kind, *rules", "if kind is bool"], FAIL = ["except (", "not valid"];
      const fail = (i, e, c) => { s.mark[i] = { e, c }; };
      add(null, s, "You push your note into the reader, and it will set the washing machine. Nobody else will read your note: the washing machine only has its two settings, \"quick\" and \"degrees\".", `A request comes in, and all of it is text. FastAPI read the signature of ${C("wash")} when the program started, so it knows what the function needs.`);

      // the first setting: yes or no
      s.at = 0; s.found[0] = true; s.on = ["n0", "s0"];
      add(ln(...LOOK), s, "The reader goes through the settings, not through your note. The first setting is \"quick\", so it looks for this word, and finds it.", `${C("handle")} goes through the parameters, not through the request. The first one is ${C("quick")}, and the request has that name.`);
      s.on = ["n0", "v0"];
      if (quick === "no") {
        values.quick = false; s.val[0] = { e: "no", c: "False" };
        add(ln(...READ, 'return {"yes"'), s, "Your note says \"no\", and this setting takes yes or no. So the reader sets it. The machine will never see your word, only the setting.", `The hint is ${C("bool")}, so ${C("read")} turns the text ${C('"no"')} into a real ${C("False")}. Python's own ${C('bool("no")')} would be True, as for every text that isn't empty.`,
          typo || deg === "30" ? { q: { e: "Your note says \"quick: no\". What does the washing machine get?", c: "The request has the text \"no\". What will wash() get for quick?" }, opts: opt(["Your whole note", "\"no\", as it was sent"], ["Only its setting, set to no", "False, a real bool"], ["A copy of the word \"no\"", "True, because the text isn't empty"]), a: 1, why: { e: "Only the reader reads. The machine sees nothing but its settings, so everything on the note has to become a setting first.", c: "The hint says bool, so the text is converted before wash() runs. Python's own bool(\"no\") would be True, so somebody has to read the word." } } : null);
      } else {
        errors.push("quick: not valid"); fail(0, "not yes or no", "not valid");
        add(ln(...READ, 'return {"yes"', ...FAIL), s, "Your note says \"maybe\", but this setting only takes yes or no. The reader can't set it, so it makes a mark on your note.", `The hint is ${C("bool")}, and ${C('"maybe"')} is neither yes nor no. So ${C("read")} fails, and ${C("handle")} writes down an error for ${C("quick")}.`);
      }

      // the second setting: is its name there at all?
      const more = errors.length ? { e: "There's a mark already, but the reader goes on with \"degrees\", so that you hear about all mistakes at once.", c: `There's an error already, but the loop goes on with ${C("degrees")}, so that the caller hears about all errors at once.` } : null;
      const askMore = more ? { q: { e: "There's a mark, so your note will come back. What does the reader do about \"degrees\"?", c: "There's an error, so the answer will be 422. What happens with degrees?" }, opts: opt(["It checks that, too", "It's checked, too"], ["Nothing, one mistake is enough", "Nothing, the loop stops here"]), a: 0, why: { e: "You get all marks at once. So you don't have to come back for every single mistake.", c: "The loop collects all errors. So the caller can fix everything in one go." } } : null;
      s.at = 1; s.on = typo ? ["s1"] : ["n1", "s1"]; s.found[1] = !typo;
      if (typo) add(ln(...LOOK), s, `${more ? more.e + " Your note says \"degree\", without the s: that's another word." : "Next: \"degrees\". Your note says \"degree\", without the s at the end. For the reader, that's another word, so it finds nothing."}`, `${more ? more.c + ` The request has ${C("degree")}, without the s: that's another name.` : `Next: ${C("degrees")}. The request has ${C("degree")}, without the s at the end. That's another name, so ${C("degrees")} isn't there.`}`,
        askMore || { q: { e: "The setting is called \"degrees\", but your note says \"degree: 30\". What will the reader do?", c: "The parameter is called degrees, but the request says degree=30. What will FastAPI do?" }, opts: opt(["Take the 30: it's clear what you mean", "Use the 30: the names are close enough"], ...(must ? [["Make a mark: \"degrees\" is missing", "Answer 422: degrees is missing"], ["Set 60, as always", "Use 60, as before"]] : [["Make a mark: \"degree\" is a wrong word", "Answer 422: degree is unknown"], ["Go on as if nothing was written", "Ignore it and use the default"]])), a: must ? 1 : 2,
          why: must ? { e: "The reader doesn't guess. It finds no \"degrees\", and the rule says that it must be there.", c: "FastAPI doesn't guess. It finds no degrees, and without a default it's required." } : { e: "The reader only looks for the words of its settings. It never looks at the rest of your note, so it can't complain about it.", c: "It looks up each parameter in the request. A name that isn't a parameter is never looked at, so there's no error either." } });
      else add(ln(...LOOK), s, `${more ? more.e : "Next: \"degrees\". The word is on your note, so the reader looks at what you wrote next to it."}`, `${more ? more.c : `Next: ${C("degrees")}. The request has that name, so ${C("handle")} gives its text to ${C("read")}.`}`, askMore);

      // the second setting: what does it get?
      s.on = typo ? ["m1", "v1"] : ["n1", "v1"];
      const n = typo ? 60 : +text, K = ln(...READ, "value = kind(text)"), GOOD = ln("if not all(", "return value");
      const set = v => { values.degrees = v; s.val[1] = { e: v, c: any ? `"${v}"` : v }; };
      if (typo && must) { errors.push("degrees: missing"); fail(1, "missing", "missing"); add(ln("elif p.default", "missing"), s, "The rule says that \"degrees\" must be on your note. The reader hasn't found it, so it makes a mark.", `There's no default, so ${C("degrees")} is required. It isn't in the request, so ${C("handle")} writes down an error.`); }
      else if (typo) { set("60"); s.miss = true; add(ln("elif p.default", "values[name] = p.default"), s, "If the word is missing, 60 counts: that's fine for towels, and most people bring towels. So the reader sets 60, and sees no mistake.", `It's missing, but there is a default. So ${C("degrees")} is ${C(any ? '"60"' : "60")}, and that's no error: a default means that the caller may leave it out.`); }
      else if (any) { set(text); add([...K, ...GOOD], s, deg === "cold" ? "This setting takes any words, and \"cold\" is a word. So the reader has no reason to complain, and sets it." : `This setting takes any words, so the reader just copies your ${text}. Now the machine itself has to turn it into a number.`, deg === "cold" ? `The hint is ${C("str")}, and ${C('"cold"')} is a str. So ${C("handle")} has no reason to complain, and passes it on.` : `The hint is ${C("str")}, so ${C(`"${text}"`)} stays text. Now the function itself has to turn it into a number.`,
        deg === "cold" ? { q: { e: "This setting takes any words, and you wrote \"cold\". Who will notice that it's no number?", c: "The hint is str, and the request says degrees=cold. Where will it fail?" }, opts: opt(["The reader, before the start", "In handle(), with a 422"], ["The machine, in the middle of washing", "Inside wash(), with a 500"], ["Nobody", "Nowhere"]), a: 1, why: { e: "The rule lets every word through. The first one who needs a number is the machine, and then it's late.", c: "cold is a fine str, so handle() lets it through. The first line that needs a number is int(degrees) in the function." } }
          : { q: { e: `This setting takes any words, and you wrote ${text}. What does the machine get?`, c: `The hint is str, and the request says degrees=${text}. What will wash() get?` }, opts: opt([`The number ${text}`, `${text}, a number`], [`Your word ${text}, just copied`, `"${text}", still text`]), a: 1, why: { e: "The rule doesn't ask for a number, so nobody makes one. The machine has to do that by itself.", c: "The hint says text, so it stays text. The function has to call int() by itself." } }); }
      else if (deg === "cold") { errors.push("degrees: not valid"); fail(1, "not a number", "not valid"); add([...K, ...ln(...FAIL)], s, `Your note says "cold", and that's no number. So the reader makes a mark.${must ? "" : " It doesn't set 60: that only counts if the word is missing."}`, `${C('int("cold")')} fails, so ${C("handle")} writes down an error.${must ? "" : " The default doesn't help here: it only counts if the value is missing."}`,
        { q: { e: "This setting takes a number, and your note says \"cold\". What will the reader do?", c: "degrees is an int, and the request says degrees=cold. What will FastAPI do?" }, opts: opt(...(must ? [] : [["Set 60, because \"cold\" is no number", "Use the default 60"]]), ["Make a mark on your note", "Write down an error"], ["Set it as low as it goes", "Pass on the text \"cold\""]), a: must ? 0 : 1, why: must ? { e: "The reader doesn't guess what you mean. The rule asks for a number, and this isn't one.", c: "int(\"cold\") fails, and FastAPI doesn't guess. A value that doesn't fit its hint is an error." } : { e: "60 only counts if the word is missing. Here you did write something, but it makes no sense.", c: "A default is only for a value that is missing. This one is there, but it's wrong." } }); }
      else {
        const big = deg === "300", bad = big && kind === "lim", q = big ? { q: { e: "300 degrees! Will the reader make a mark?", c: "degrees=300 makes no sense for a laundry. Will there be an error?" }, opts: opt(["Yes, 300 is too much", "Yes, 300 is too much"], ["No, 300 is a whole number", "No, 300 is an int"]), a: bad ? 0 : 1, why: bad ? { e: "This rule says 20 to 60. So the reader knows which numbers make sense.", c: "ge=20 and le=60 say which numbers make sense. So this is checked, too." } : { e: "The rule asks for a whole number, and nobody has said how big it may be.", c: "The hint asks for an int, and nothing says how big it may be." } } : null;
        if (bad) { errors.push("degrees: not valid"); fail(1, "more than 60", "not valid"); add([...K, ...ln("if not all(", "raise ValueError", ...FAIL)], s, "300 is a whole number, but the rule says 20 to 60. So the reader makes a mark.", `${C('int("300")')} works, but 300 is more than ${C("le=60")}. So ${C("read")} fails, and ${C("handle")} writes down an error.`, q); }
        else { set(n); add([...K, ...GOOD], s, big ? "300: that's one zero too many. But it is a whole number, and the rule asks for nothing else. So the reader sets it." : kind === "lim" ? "Your note says 30. That's a whole number, and it lies between 20 and 60. So the reader sets it." : "Your note says 30, and that's a whole number. So the reader sets it.", big ? `${C('int("300")')} is 300. That's an ${C("int")}, and the hint asks for nothing else. ${C("handle")} can't know that it makes no sense.` : kind === "lim" ? `${C('int("30")')} is 30, and that lies between ${C("ge=20")} and ${C("le=60")}. So the value is fine.` : `${C('int("30")')} is the number 30. From here on, nobody has to think about text any more.`, q); }
      }

      // start, or send it back
      s.at = -1; s.on = [];
      if (errors.length) {
        const two = errors.length > 1, missed = !two && quick === "maybe" && deg !== "30"; s.back = true; s.mach = "never";
        add(ln("if errors:", "return 422"), s, `There ${two ? "are two marks" : "is a mark"} on your note, so the reader pushes it back out. The machine doesn't start at all.`, `There ${two ? "are two errors" : "is an error"}, so ${C("handle")} answers 422 right here. Your function isn't called at all.`);
        s.end = true; s.socks = "safe";
        add(null, s, missed ? `Your socks are still dirty, but as big as before. Careful: only "maybe" has a mark. The rules let "${typo ? "degree" : deg}" through, so the next try still goes wrong.` : typo && !two ? "Your socks are still dirty, but as big as before. The mark says that \"degrees\" is missing. So you look again, and find the missing s." : `Your socks are still dirty, but as big as before. And your note shows ${two ? "both mistakes, so you can put them" : "the mistake, so you can put it"} right and try again.`,
          missed ? `The answer is 422, but it only names ${C("quick")}. The signature lets ${C(typo ? "degree=30" : "degrees=" + deg)} through, so the next try still goes wrong.` : typo && !two ? `The answer is 422: ${C("degrees")} is missing. So the caller looks again, and finds the missing s.` : `The answer is 422 and names ${two ? "both errors, so the caller can put them" : "the error, so the caller can put it"} right. ${C("wash")} never saw these values.`);
        return [422, errors];
      }
      s.mach = "run"; s.on = ["mach"];
      add(ln("if errors:", "return 200"), s, "Both settings are set, and there's no mark on your note. So the reader presses Start.", `There are no errors, so ${C("handle")} calls your function: ${C(`wash(quick=False, degrees=${s.val[1].c})`)}.`);
      const stuck = deg === "cold";
      s.mach = stuck ? "stuck" : "done";
      add(ln('return {"quick"'), s,
        typo ? "The machine washes at 60 degrees. It never sees your note, only its settings, so it can't know that you wanted 30." : stuck ? "The door is locked and the water is in. Only now does the machine need a number. It finds the word \"cold\", and stops." : deg === "300" ? "The machine does what the setting says, and heats as long as it can. It can't know that somebody wrote a zero too many." : any ? "The setting shows a word, and the machine has to turn it into a number by itself. With 30, that works." : "The machine washes at 30 degrees. It doesn't have to check anything: whatever its settings show has passed the rules.",
        typo ? `${C("wash")} runs with 60. It never sees the request, so it can't know about ${C("degree=30")}.` : stuck ? `Inside ${C("wash")}, ${C('int("cold")')} fails. Nobody catches this error, so the server can only answer 500.` : deg === "300" ? any ? `${C("wash")} turns the text into the number 300. Nothing in the signature said that this is too much.` : `${C("wash")} runs with 300. It trusts its parameters, and nothing in the signature said that 300 is too much.` : any ? `${C("wash")} gets text, and has to call ${C("int()")} by itself. With ${C('"30"')}, that works.` : `${C("wash")} runs with real values. It needs no ${C("int()")} and no check: whatever arrives here has passed the signature.`);
      s.on = []; s.end = true; s.socks = typo ? "tiny" : stuck ? "stuck" : deg === "300" ? "ruined" : "clean";
      add(null, s,
        typo ? "Your socks are tiny, because wool shrinks at 60 degrees. The line with your 30 was never used, and nobody told you." : stuck ? "Your socks lie in the water, behind a locked door. The mistake was on your note from the start, but the rule let it through." : deg === "300" ? any ? "Your socks are ruined. The rule lets every word through, so nobody asked if your number makes sense." : "Your socks are ruined. The rule asked for a whole number and got one: nobody had said which numbers make sense." : any ? "Your socks are clean, and as big as before. But that was luck: with a word like \"cold\", the machine would be stuck now." : "Your socks are clean, and as big as before. The reader did all the checking before the water went in.",
        typo ? `The answer is 200, so everything looks fine. But ${C("degree=30")} was ignored, and nobody told the caller.` : stuck ? `500 means that the server has failed. But the mistake was in the request, and with the hint ${C("int")} the caller would get a clear 422.` : deg === "300" ? any ? `The answer is 200, but it's nonsense. The hint ${C("str")} lets every text through, so nobody asked if the number makes sense.` : `The answer is 200, but it's nonsense. A hint says what kind of value it is, not which values make sense. For that, add limits: ${C("ge")} and ${C("le")}.` : any ? `The answer is 200. But that was luck: a text that is no number would have failed inside ${C("wash")}, with a 500.` : `The answer is 200, and it's what the caller asked for. All the checking was done before ${C("wash")} started.`);
      return stuck ? [500, "Internal Server Error"] : [200, { quick: false, degrees: +values.degrees }];
    },
    draw(s, { inp, code }) {
      const v = x => x && typeof x === "object" ? (code ? x.c : x.e) : x, RY = [94, 182], nodes = [], edges = [], on = k => s.on.includes(k), D = DEG[inp.deg], R = RULE[inp.kind];
      const mach = { wait: ["waits", "not called yet"], run: ["starts", "called"], done: [`${inp.deg === "300" ? "set to" : s.end ? "washed at" : "washes at"} ${v(s.val[1])}`, s.end ? "has returned" : "runs"], stuck: ["stuck halfway", "fails"], never: ["never started", "never called"] }[s.mach];
      const T = s.socks, sock = { dirty: ["dirty", "not yet"], safe: ["still dirty", "422"], tiny: ["clean, but tiny", "200, but wrong"], clean: ["clean", "200 OK"], ruined: ["ruined", "200, but wrong"], stuck: ["in the water", "500"] }[T];
      nodes.push({ k: "you", x: 27, y: 30, pw: 42, pic: code ? "browser" : "paper", lab: "right", v: code ? "Request" : "Your note", sub: s.back ? code ? "refused" : "comes back" : code ? "only text" : "only words", cls: s.back ? "bad" : "" });
      nodes.push({ k: "mach", x: 199, y: 30, pw: 42, pic: code ? "code" : "washer", lab: "right", v: code ? "wash()" : "Washing machine", sub: code ? mach[1] : mach[0], cls: on("mach") ? "on" : s.mach === "stuck" ? "bad" : s.mach === "never" ? "dim" : "" });
      [0, 1].forEach(i => { if (s.found[i]) edges.push({ a: "n" + i, b: "s" + i, cls: s.mark[i] ? "bad" : s.at === i ? "on" : "" }); });
      nodes.push({ k: "rd", x: 143, y: s.at < 0 ? 30 : RY[s.at], pw: 34, pic: code ? "gear" : "magnifier", v: code ? "FastAPI" : "reader", cls: s.at < 0 ? "" : "on" });
      if (!s.found[1] && (s.at === 1 || s.val[1] || s.mark[1])) { nodes.push({ k: "gap", x: 143, y: RY[1], hide: true }); edges.push({ a: "s1", b: "gap", cls: s.mark[1] ? "bad" : s.at === 1 ? "on" : "" }); }
      const line = (i, t, lbl) => nodes.push({ k: "n" + i, x: 57, y: RY[i], box: true, bw: 104, v: t, tap: "n" + i, lbl, cls: s.mark[i] && s.found[i] ? "bad" : on("n" + i) ? "on" : s.found[i] ? "seen" : "" });
      line(0, (code ? "quick=" : "quick: ") + inp.quick, code ? "Change quick in the request" : "Write something else for quick");
      line(1, code ? D[1] : D[0], code ? "Change the temperature in the request" : "Write something else for the temperature");
      const box = (k, y, t, cls, more) => nodes.push({ k, x: 266, y, box: true, bw: 178, v: t, cls, ...more }), val = i => s.mark[i] ? (code ? "error: " : "mark: ") + v(s.mark[i]) : (code ? "value: " : "set to: ") + (s.val[i] ? v(s.val[i]) : "?"), vc = i => s.mark[i] ? "bad" : on("v" + i) ? "on" : s.val[i] ? "seen" : "wait";
      box("s0", RY[0], code ? "quick: bool" : "quick: yes or no", on("s0") ? "on" : "");
      box("v0", RY[0] + 36, val(0), vc(0));
      box("s1", RY[1], "degrees: " + (code ? R[1] : R[0]), on("s1") ? "on" : "", { tap: "kind", lbl: code ? `Hint of degrees: ${R[1]}. Press to change it` : `degrees takes ${R[0]}. Press to change this rule` });
      box("m1", RY[1] + 36, inp.must ? code ? "no default" : "must be there" : code ? `default: ${inp.kind === "any" ? '"60"' : 60}` : "if missing: 60", on("m1") ? "on" : "", { tap: "must", lbl: code ? `${inp.must ? "No default" : "Default 60"}. Press to change it` : `${inp.must ? "Must be on the note" : "If missing, 60 counts"}. Press to change this rule` });
      box("v1", RY[1] + 72, val(1), vc(1));
      nodes.push({ k: "socks", x: 33, y: 250, pw: T === "tiny" && !code ? 30 : 54, pic: code ? "letter" : "sock", lab: "right", v: code ? "Answer" : "wool socks", sub: code ? sock[1] : sock[0], cls: T === "clean" ? "ok" : ["tiny", "ruined", "stuck"].includes(T) ? "bad" : "" });
      const ans = { dirty: [], safe: s.mark.map((m, i) => m && (code ? `"${["quick", "degrees"][i]}: ${m.c}"` : `${["quick", "degrees"][i]}: ${m.e}`)).filter(Boolean), stuck: code ? ["Internal Server Error"] : ["no marks"], }[T] || (code ? [`{"quick": false, "degrees": ${v(s.val[1]).toString().replace(/"/g, "")}}`] : ["no marks"]);
      return [
        { t: "graph", h: 280, mw: 520, can: code ? "Press the request, the hint or the default" : "Press a line of the note, or a rule", alt: code ? "The request on the left, the signature of wash() on the right, FastAPI between them" : "Your note on the left, the settings of the washing machine on the right, the reader between them", nodes, edges },
        { t: "lines", k: "ans", more: true, cap: code ? "Body of the answer" : "What the reader prints on your note", items: ans.map((x, i) => ({ k: i, v: x, cls: "" })), empty: code ? "no answer yet" : "nothing yet" },
      ];
    },
    tap(k, s, inp) { if (k === "n0") inp.quick = inp.quick === "no" ? "maybe" : "no"; else if (k === "n1") inp.deg = NEXT.deg[inp.deg]; else if (k === "kind") inp.kind = NEXT.kind[inp.kind]; else inp.must = !inp.must; return { inp }; },
    goals: [
      { n: { e: "Write \"degree: 30\", without the s. Save the socks by changing a rule", c: "Send degree=30, without the s. Change the signature so that this gets a 422" }, hint: { e: "The reader only makes a mark if a word has to be there.", c: "A missing name is only an error if the parameter is required." }, how: { e: "Now \"degrees\" must be on the note. The reader doesn't find it, so your note comes back with a mark, and the machine never starts.", c: "degrees has no default any more, so it's required. FastAPI doesn't find it in the request and answers 422." }, ok: x => x.end && x.inp.deg === "typo" && x.inp.quick === "no" && x.result[0] === 422, by: { inp: { deg: "typo", quick: "no", kind: "int", must: true } } },
      { n: { e: "Get your note back with two marks on it", c: "Get a 422 with two errors in it" }, hint: { e: "There are two lines on your note. What can be wrong with each of them?", c: "There are two parameters. Which value doesn't fit the hint of each?" }, how: { e: "\"maybe\" is neither yes nor no, and \"cold\" is no number. The reader checks both lines before it pushes the note out, so there are two marks.", c: "\"maybe\" is no bool, and \"cold\" is no int. FastAPI checks all parameters before it answers, so the 422 names both." }, ok: x => x.end && x.result[0] === 422 && x.result[1].length === 2, by: { inp: { deg: "cold", quick: "maybe", kind: "int", must: false } } },
      { n: { e: "Make rules that stop both \"degree\" and \"300\". Then write a note that gets through", c: "Write a signature that stops degree=30 and degrees=300. Then send a request that gets through" }, hint: { e: "One rule is about a missing word, the other one about how big the number may be.", c: "One part of the signature says if a name may be missing, the other one which numbers are allowed." }, how: { e: "\"degrees\" must be there, so the wrong word is found. Only 20 to 60 is allowed, so 300 is found too. \"degrees: 30\" keeps both rules.", c: "Without a default, degree=30 gets a 422. With ge=20 and le=60, degrees=300 gets one too. degrees=30 fits both rules." }, ok: x => x.end && x.inp.kind === "lim" && x.inp.must && x.result[0] === 200, by: { inp: { deg: "30", quick: "no", kind: "lim", must: true } } },
    ],
    think: ["Ask of every value: <b>what kind is it, what may it be, and what if it's missing?</b> Write the answers into the signature, so that they are checked for every request.", "A default says: it's fine to leave this out. If it isn't fine, give no default. Then a misspelt name is noticed, too.", `${C("int")} lets -5 and 1000000 through. For the size of a page, add limits: ${C("Query(ge=1, le=100)")}.`, "422 means that the caller has to change something, 500 that you have to. So let bad values fail at the door, not in the middle of your function."],
    life: ["A ticket machine pushes out a banknote that it can't read, before it prints a ticket.", "In an online shop, you type 100 instead of 10. It's a number, so 100 of them arrive.", "Many forms on websites mark all wrong fields at once, and send nothing until they are right."],
    map: [["Your note, only words", `The request, only text: ${C("?quick=no&degree=30")}`], ["The washing machine", `Your function ${C("wash()")}`], ["The settings of the machine", "The signature of the function"], ["What a setting takes", `The type hint: ${C("bool")}, ${C("int")}`], ["If missing: 60", `The default: ${C("= 60")}`], ["20 to 60", C("Query(ge=20, le=60)")], ["The reader", `FastAPI, in miniature: ${C("handle()")}`], ["The note comes back with all marks", `${C("422")} with all errors, and ${C("wash()")} isn't called`]],
    limit: "A person would ask what you mean, the reader can't. The real FastAPI also takes values from the path, from headers and from JSON: there, the fields of a Pydantic model are the settings. For a bool, it also takes a few more words, such as true and on. Its 422 also says what was expected. Since version 0.115, it can refuse unknown names too: with a Pydantic model for the parameters and extra=\"forbid\".",
    pre: `from inspect import signature
from typing import Annotated, get_args
class Query:
    def __init__(self, ge, le): self.ge, self.le = ge, le
class app:   # stands in for FastAPI(): the decorator only hands the function back
    post = staticmethod(lambda path: lambda function: function)`,
    py: ({ deg, quick }) => `query = ${JSON.stringify({ quick, [deg === "typo" ? "degree" : "degrees"]: DEG[deg][2] })}
try:
    RESULT = list(handle(query))
except ValueError:   # what the server does when a function fails
    RESULT = [500, "Internal Server Error"]`,
  });
})();
}
// ==== web.react ====
// Why keys matter: you only write the new list of names. Jo makes the shelf look like it, and finds the boxes by their place, by their name, or takes new ones.
(() => {
  const c = t => `<code>${t}</code>`, OLD = ["Ben", "Cleo", "Dan", "Eva"], ALL = ["Ada", ...OLD], THING = { Ben: "rocket", Cleo: "ship", Dan: "owl", Eva: "castle" };
  const N = ["first", "second", "third", "fourth", "fifth"], NUM = ["no", "one", "two", "three", "four", "five"], cap = t => t[0].toUpperCase() + t.slice(1);
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L.at(-1), has = L => L.length > 1 ? "have" : "has", its = n => `${n}'s ${THING[n]}`;
  const RULES = ["place", "name", "fresh"], RULE = { place: { e: "matches by place", c: "key = i" }, name: { e: "matches by name", c: "key = m[\"id\"]" }, fresh: { e: "takes new boxes", c: "key = random()" } };
  const OLDR = ["0.31", "0.77", "0.05", "0.62"], NEWR = ["0.94", "0.28", "0.49", "0.83", "0.16"];   // examples of random keys, before and after
  const keyOf = (rule, n, i, before) => rule === "place" ? String(i) : rule === "name" ? `"${n[0].toLowerCase()}"` : (before ? OLDR : NEWR)[i];
  const same = L => L.join() === OLD.join(), left = L => OLD.filter(n => !L.includes(n)), moved = L => OLD.filter(n => L.includes(n)).join() !== L.filter(n => n !== "Ada").join();
  const line = rule => ({ place: ["i", "i"], name: ["m[\"id\"]", "m.id"], fresh: ["random()", "Math.random()"] })[rule];
  // what the child finds in the box with its name
  const right = (n, b) => b.of === n || n === "Ada" && !b.of, finds = (n, b) => b.of ? `${n} finds ${its(b.of)}` : `${n}'s box is empty`, andC = L => L.length < 3 ? and(L) : L.slice(0, -1).join(", ") + ", and " + L.at(-1);
  // the same list with any of the rules: names that change, new rows, removed rows, moved rows (counted as React does it), rows with the wrong state
  const cost = (rule, list) => {
    const at = list.map((n, i) => rule === "place" ? (i < 4 ? i : -1) : rule === "name" ? OLD.indexOf(n) : -1), kept = at.filter(j => j >= 0); let last = 0, moves = 0;
    for (const j of kept) if (j < last) moves++; else last = j;
    return { named: at.filter((j, i) => j >= 0 && OLD[j] !== list[i]).length, made: list.length - kept.length, gone: 4 - kept.length, moves, wrong: at.filter((j, i) => !right(list[i], { of: j < 0 ? "" : OLD[j] })).length };
  };

  PLAY({
    id: "web.react",
    name: { e: "A new list of names. Who gets which box?", c: "Keys tell React which row is which" },
    aim: { e: "See how Jo turns the old shelf into the new one, and why the right boxes stay together.", c: "See how React turns the old rows into the new ones, and why each row needs a stable key." },
    story: { e: "Each child in a club has a box with a half-built thing in it. You write a list of names, and Jo makes the shelf fit your list.", c: "A page shows one row for each member of a club. The name comes from the list. What was typed into the row is its state." },
    link: { e: "Your list says how it should look now, and Jo is React: Jo compares it with the shelf and changes what differs. The thing in a box is state, and Jo finds the box by its key.", c: "You change the data, not the page. React compares the new elements with the old rows and matches them by key. The state stays with the key." },
    task: { e: "Find out which box each child gets, and what is inside.", c: "Find out which row each member gets, and which state is in it." },
    press: { e: "Press a name to cross it out, or a grey one to write it at the top. Press Jo for another rule.", c: "Press a name to remove it, or a grey one to add it at the top. Press React for another key." },
    watch: { e: "When a box gets another name: what happens to the thing inside?", c: "When a row gets another name: what happens to its state?" },
    got: { e: "The list doesn't say what has changed, so Jo has to compare. Matched by place, names can move on while the things stay behind. Matched by name, a box and its thing stay with the right child.", c: "React only sees two lists, and matches them by key. An index is the number of a place, so the state stays at that place. A stable id belongs to the member, so the state stays with that member." },
    quiz: { q: { e: "When is it good enough if Jo matches by place?", c: "When is the index good enough as a key?" },
      opts: [{ e: "When names only come and go at the end", c: "When rows only come and go at the end" }, { e: "When the list is short, with ten names at most", c: "When the list is short, with ten rows at most" }, { e: "When no two names are the same", c: "When no two rows look the same" }], a: 0,
      why: { e: "Then everybody else keeps the same place. One name more or less further up, and every box after it belongs to somebody else.", c: "Then all the other rows keep their index. One row more or less further up, and every row after it gets the state of another one." } },
    start: { rule: "name", list: ["Cleo", "Dan", "Eva"] },
    turn: { inp: { rule: "place", list: ["Cleo", "Dan", "Eva"] }, e: "The same list, but now Jo only compares places: first with first, second with second. Who finds what?", c: "The same list, but now the key is the index: first with first, second with second. Who gets which state?" },
    inputs: [
      { k: "rule", n: { e: "Jo", c: "The key" }, t: "pick", opts: [["place", { e: "matches by place", c: "i (the index)" }], ["name", { e: "matches by name", c: "m[\"id\"]" }], ["fresh", { e: "takes new boxes", c: "random()" }]] },
      { k: "list", n: { e: "Your new list", c: "The new list of members" }, t: "list", max: 40 },
    ],
    fix(n) { n.list = n.list.map(x => { const t = String(x).toLowerCase(); return ALL.find(a => a.toLowerCase() === t) || String(x); }); return n; },
    check: ({ list }) => !list.length ? "Leave at least one name on the list." : list.some(n => !ALL.includes(n)) ? `Use these names: ${and(ALL)}.` : new Set(list).size < list.length ? "Write each name only once." : "",
    tries: [
      { n: { e: "Ada is new, and Jo looks for names", c: "A new row at the top, key = id" }, inp: { rule: "name", list: ["Ada", "Ben", "Cleo", "Dan", "Eva"] } },
      { n: { e: "Ada is new, and Jo counts places", c: "A new row at the top, key = index" }, inp: { rule: "place", list: ["Ada", "Ben", "Cleo", "Dan", "Eva"] } },
      { n: { e: "New boxes for everybody", c: "A random key" }, inp: { rule: "fresh", list: ["Cleo", "Dan", "Eva"] } },
    ],
    random(r) {
      const pick = L => L[Math.floor(r() * L.length)], rule = pick(["place", "place", "place", "name", "name", "fresh"]), list = OLD.slice(), gone = pick([0, 1, 1, 2]);
      for (let k = 0; k < gone; k++) list.splice(Math.floor(r() * list.length), 1);
      if (r() < .4) list.splice(Math.floor(r() * (list.length + 1)), 0, "Ada");
      if (r() < .3) list.unshift(list.pop());
      if (same(list)) list.shift();
      return { rule, list };
    },
    hint: { e: "Let Jo match by place. Cross out a name in the middle, then one at the end: when does it do no harm?", c: "Keep the index as the key. Remove a row in the middle, then one at the end: when does it do no harm?" },
    code: ({ rule }) => R`def app(members):  # UI = f(state)
    # JSX: <Row key={${line(rule)[1]}} name={m.name} />
    return [{"key": ${line(rule)[0]}, "name": m["name"]}
            for i, m in enumerate(members)]

def reconcile(rows, elements):
    old = {row["key"]: row for row in rows}
    page = []
    for el in elements:
        row = old.pop(el["key"], None)
        if row is None:  # a key that no row has
            row = {"key": el["key"], "state": ""}
        row["name"] = el["name"]  # state stays
        page.append(row)
    removed = list(old.values())
    return page, removed`,
    run({ rule, list }, add) {
      const s = { act: "look", cur: -1, box: OLD.map((n, i) => ({ k: "o" + i, at: i, key: keyOf(rule, n, i, true), name: n, of: n })), page: [], pair: [], rest: [], out: [], named: 0, made: 0, gone: 0 };
      const by = Object.fromEntries(s.box.map(b => [b.key, b])), asked = {}, once = (k, q) => asked[k] ? null : (asked[k] = 1, q), bad = () => list.filter((n, i) => !right(n, s.page[i]));
      add(null, s, "Four children have a box here, each with a half-built thing in it. No list says what is in the boxes: you only find out by looking inside.", `The page has four rows, and each one got its name as a prop. What was typed in later is the row's <b>state</b>: it exists only in that row.`);
      const gone = left(list), news = [gone.length && `${and(gone)} ${has(gone)} left the club`, list.includes("Ada") && "Ada is new", moved(list) && "the order has changed"].filter(Boolean);
      s.act = "list";
      add([3, 4], s, same(list) ? "Nothing has changed, but you write the whole list again. It says how the shelf should look, so Jo has to compare all of it." : `${cap(and(news))}, so you write a new list. It says how the shelf should look, not what has changed: Jo has to find that out by comparing.`,
        same(list) ? `The data is the same, but ${c("app")} runs again and returns <b>all</b> the elements. React has to compare them with the rows.` : `The data has changed, so ${c("app")} runs again and returns <b>all</b> the elements, not only the difference. React has to find that out by comparing.`);

      let found = 0, fits = 0, fresh = 0; s.act = "match";
      list.forEach((n, i) => {
        const key = keyOf(rule, n, i), b = by[key], was = b && b.name, at = N[i]; let q = null; s.cur = i;
        if (b) {
          delete by[key]; const label = was !== n;
          if (rule === "place" && label) q = once("label", { q: { e: `The ${at} name is ${n}, but the ${at} box says ${was}. Jo matches by place. What does Jo do?`, c: `The ${at} element has key ${key} and the name ${n}. The row with key ${key} is called ${was}. What does React do?` },
            opts: [{ e: `Take ${was}'s box away and get a new one`, c: `Remove ${was}'s row and create a new one` }, { e: `Stick the name ${n} on this box`, c: `Give this row the name ${n}` }, { e: `Look for ${n}'s box`, c: `Look for ${n}'s row` }], a: 1,
            why: { e: "Jo compares the first with the first and the second with the second. So for Jo it's the right box with an old name on it.", c: "The keys are equal, so for React it's the same row. Only its name is different." } });
          if (rule === "name" && b.at !== i) q = once("find", { q: { e: `The ${at} name is ${n}, but ${OLD[i] ? `the ${at} box says ${OLD[i]}` : `there is no ${at} box`}. Jo matches by name. What does Jo do?`, c: `The ${at} element has the key ${key}. ${OLD[i] ? `The ${at} row has another key` : `There is no ${at} row`}. What does React do?` },
            opts: OLD[i] ? [{ e: `Take ${OLD[i]}'s box away and get a new one`, c: `Remove ${OLD[i]}'s row and create a new one` }, { e: `Stick the name ${n} on this box`, c: `Give this row the name ${n}` }, { e: `Look for ${n}'s box`, c: `Look for the row with the key ${key}` }] : [{ e: "Add a new box, because there is no fifth one", c: "Create a new row, because there is no fifth one" }, { e: "Leave the name out", c: "Leave this element out" }, { e: `Look for ${n}'s box`, c: `Look for the row with the key ${key}` }], a: 2,
            why: { e: `The label says whose box it is, wherever it stands. So nobody needs a new label.`, c: `Equal keys belong together. The place in the list doesn't matter.` } });
          b.name = n; s.page.push(b); s.pair.push([i, b.k]); if (label) s.named++;
          if (rule === "place") label
            ? add([9, 10, 11, 13, 14], s, s.named === 1 ? `The ${at} name is ${n}, but the ${at} box says ${was}. So Jo sticks the new name on it and never looks inside: ${its(b.of)} stays in the box.` : s.named === 2 ? `The ${at} box says ${was}, but the list says ${n}, so it gets a new label too. ${its(b.of)} stays where it is.` : `The same again: the ${at} box said ${was}, and now it says ${n}. ${its(b.of)} stays in it.`,
              s.named === 1 ? `Key ${key} is there again, so for React this is still the same row. It gets the new name ${n}, and its state stays: "${THING[b.of]}".` : s.named === 2 ? `Key ${key} finds the ${at} row. Its name changes from ${was} to ${n}, but nobody touches its state: "${THING[b.of]}".` : `The same again with key ${key}: the name changes from ${was} to ${n}, the state stays "${THING[b.of]}".`, q)
            : add([9, 10, 11, 13, 14], s, fits++ ? `The ${at} box says ${n}, and so does the list. Nothing to do.` : `The ${at} name is ${n}, and the ${at} box says ${n} already. So there is nothing to do.`, fits > 1 ? `Key ${key} finds a row that is called ${n} already. No difference, nothing to do.` : `Key ${key} finds a row that is called ${n} already. React sees no difference, so nothing in this row has to change.`);
          else {
            const w = N[b.at], T = THING[b.of]; found++;
            add([9, 10, 11, 13, 14], s, found === 1 ? `The ${at} name is ${n}, so Jo looks for the box that says ${n}: it's the ${w} one. Label and ${T} belong together, so both stay as they are.` : found === 2 ? `${n}'s box is the ${w} one. It can stay as it is too, with the ${T} in it.` : `${n}'s box is the ${w} one, and again there is nothing to change on it.`,
              found === 1 ? `The ${at} element has the key ${key}, and React finds it again in the ${w} row. So it keeps this row, with its name and its state "${T}".` : found === 2 ? `${key} is the key of the ${w} row. Its name is right already, and its state "${T}" stays.` : `${key} is the key of the ${w} row, and again nothing in it has to change.`, q);
          }
        } else {
          const nb = { k: "n" + i, at: -1, key, name: n, of: "" }, mine = s.box.find(x => x.of === n), near = OLD[OLD.indexOf(n) - 1] || OLD[3]; s.box.push(nb); s.page.push(nb); s.made++; fresh++;
          if (rule === "place") { q = mine && once("empty", { q: { e: `The ${at} name is ${n}, but there are only four boxes. What will ${n} find in the end?`, c: `The ${at} element has key ${key}, but the rows only have the keys 0 to 3. Which state will ${n} have?` }, opts: [{ e: `The ${THING[n]}, as before`, c: `"${THING[n]}", as before` }, { e: "An empty box", c: "Empty state" }, { e: its(near), c: `"${THING[near]}"` }], a: 1, why: { e: `Jo has to add a new box, and new boxes are empty. The ${THING[n]} is in a box that says ${mine.name} now.`, c: `React has to create a new row, and that starts with empty state. "${THING[n]}" is in the row that is called ${mine.name} now.` } });
            add([9, 10, 11, 12, 13, 14], s, mine ? `There is no ${at} box, so Jo adds a new one for ${n}, and it's empty. ${its(n)} is in the ${N[mine.at]} box, but that one says ${mine.name} now.` : `The ${at} name is ${n}, and there is no ${at} box yet. So Jo adds a new one, and it's empty, as it should be.`,
              mine ? `No row has key ${key}, so React creates one for ${n}, with empty state. "${THING[n]}" is in the row with key ${mine.key}, but that one is called ${mine.name} now.` : `No row has key ${key}, so React creates one for ${n}. A new row starts with empty state, and that's right here.`, q); }
          else if (rule === "name") { q = once("new", { q: { e: `The ${at} name is ${n}, but no box says ${n}. Jo matches by name. What does Jo do?`, c: `The ${at} element has the key ${key}, but no row has it. What does React do?` }, opts: [{ e: "Take a new, empty box", c: "Create a new row" }, { e: `Stick the name ${n} on the ${OLD[i] ? at : "last"} box`, c: `Give the ${OLD[i] ? at : "last"} row the name ${n}` }], a: 0, why: { e: "Every old box has somebody else's name on it. So a new child needs a new box.", c: "A key that no row has means a new row. The other rows aren't touched." } });
            add([9, 10, 11, 12, 13, 14], s, `No box says ${n}, because ${n} is new. So Jo takes an empty box, and nobody else has to give one up.`, `No row has the key ${key}, so React creates one for ${n}, with empty state. No other row is touched.`, q); }
          else { q = mine && once("none", { q: { e: `The ${at} name is ${n}, and there is a box that says ${n}. Jo takes new boxes for everybody. What will ${n} find in the end?`, c: `The key is ${c("random()")}, and there is a row that is called ${n}. Which state will ${n} have?` }, opts: [{ e: `The ${THING[n]}, as before`, c: `"${THING[n]}", as before` }, { e: "An empty box", c: "Empty state" }], a: 1, why: { e: "Jo doesn't look for the old box, so nothing can get from there into the new one.", c: "The random number is new, so no row has this key. The names don't matter: React only compares keys." } });
            add([9, 10, 11, 12, 13, 14], s, fresh === 1 ? mine ? `The ${at} name is ${n}. There is a box that says ${n}, but Jo doesn't look for it: everybody gets a new, empty one.` : `The ${at} name is ${n}, and ${n} gets a new, empty box, like everybody.` : fresh === 2 ? `${n} gets a new box too. Jo doesn't even look at the old ones.` : `And a new, empty box for ${n}.`,
              fresh === 1 ? `The ${at} element has the key ${key}, a new random number. No row has it, so React creates one, with empty state.` : fresh === 2 ? `Another random key, and again no row has it. So ${n} gets a new row too.` : `${n} has a new key as well, so here comes another new row.`, q); }
        }
      });
      s.cur = -1;
      const rest = Object.values(by).sort((a, b) => a.at - b.at), K = rest.length, still = rest.filter(b => list.includes(b.of)).map(b => b.of), things = and(rest.map(b => its(b.of))); s.rest = rest.map(b => b.k);
      if (K) {
        s.act = "rest"; s.gone = K; let q = null; const one = K === 1, B = rest[0];
        if (rule === "place" && one && still.length) q = { q: { e: `The list is finished, but one more box is standing there. What does Jo do?`, c: `The elements are finished, but the row with key ${B.key} is still there. What does React do?` }, opts: [{ e: `Take it away, with the ${THING[B.of]}`, c: "Remove it, with its state" }, { e: `Keep it, because ${B.of} is on the list`, c: `Keep it, because ${B.of} is in the list` }, ...(gone.length ? [{ e: `Take away the box that was ${gone[0]}'s`, c: `Remove the row that was ${gone[0]}'s` }] : [])], a: 0, why: { e: `The list has ${NUM[list.length]} names, so a ${N[B.at]} box is one too many. Jo doesn't know who has left, and doesn't look inside either.`, c: `No element has key ${B.key}, and that's all that counts. React doesn't know who has left, and never asks what the state means.` } };
        if (rule === "fresh") q = { q: { e: "The four old boxes are still standing there. What happens to them?", c: "The four old rows are still there. What happens to them?" }, opts: [{ e: "Jo takes them away, with everything in them", c: "They are removed, with their state" }, { e: "Jo moves the things into the new boxes with the same names", c: "Their state moves to the new rows with the same names" }, { e: "They stay on the shelf", c: "They stay on the page" }], a: 0, why: { e: "Every name has a new box by now, so the old ones are too many. Jo never looked at them, so whatever is inside goes too.", c: "No element has one of their keys. And without equal keys, React can't know which state belongs to which new row." } };
        const but = !still.length ? "" : one ? `, although ${B.of} is still in the club` : still.length === K && K === 2 ? ", although both are still in the club" : `, although ${and(still)} ${still.length > 1 ? "are" : "is"} still in the club`;
        add([15, 16], s, rule === "fresh" ? "Nobody has asked for the old boxes. So Jo takes all four away, with everything the children have built." : rule === "name" ? one ? `One box is left that no name has asked for: ${B.of}'s. So this is the one that goes, and that's right, because ${B.of} has left.` : `${cap(NUM[K])} boxes are left that no name has asked for: ${and(rest.map(b => b.of + "'s"))}. So these are the ones that go, and that's right.`
          : one ? still.length ? `The list is finished, but one more box is standing there. So Jo takes it away, with ${its(B.of)} in it${but}.` : `The list is finished, but one more box is standing there. So Jo takes it away, and that's right: it's ${B.of}'s, and ${B.of} has left.` : `The list is finished, but ${NUM[K]} more boxes are standing there. So Jo takes them away, with ${things} in them${but}.`,
          rule === "fresh" ? "No element has one of the old keys. So React removes all four rows, and their state is gone." : rule === "name" ? one ? `No element has the key ${B.key} any more. So exactly this row is removed, and its state with it.` : `No element has the keys ${and(rest.map(b => b.key))} any more. So exactly these rows are removed, and their state with them.`
          : one ? `No element has key ${B.key}, so React removes this row. Its state "${THING[B.of]}" is gone too${still.length ? `, although ${B.of} is still in the list` : `, and that's right: ${B.of} has left`}.` : `No element has the keys ${and(rest.map(b => b.key))}, so React removes these rows. Their state is gone too${still.length ? `, although ${and(still)} ${still.length > 1 ? "are" : "is"} still in the list` : ""}.`, q);
      }
      // ---- the shelf in the order of the list
      const W = bad(), solo = list.length < 2 ? list[0] : "", q3 = rule === "place" && W.length ? { q: { e: "Jo compares the shelf with your list once more. Does Jo notice that something is wrong?", c: "If React compared the rows with the elements once more, would it find a mistake?" }, opts: [{ e: "No, because every label is right", c: "No, because every name is right" }, { e: "Yes, because the wrong things are inside", c: "Yes, because the state is wrong" }], a: 0, why: { e: "Your list only has names on it. What is in the boxes isn't there, so Jo has nothing to compare it with.", c: "The elements only have keys and names. State isn't part of them, so React has nothing to compare it with." } }
        : rule === "name" && found > 1 ? { q: { e: "How many of the old labels did Jo have to change?", c: "How many of the old rows need a new name?" }, opts: [{ e: "None", c: "None" }, { e: "Only one", c: "Only one" }, { e: "All of them", c: "All of them" }], a: 0, why: { e: "Jo found every box by its own label. So that label could stay.", c: "React found every row by the id of its member. So the name in it was right already." } } : null;
      s.act = "done"; s.out = rule === "fresh" ? [{ k: "old", of: "" }] : rest.map(b => ({ k: b.k, of: b.of })); s.box = s.page.map(b => s.box.find(x => x.k === b.k)); s.pair = []; s.rest = [];
      add(null, s, rule === "name" ? same(list) ? "Every box was in the right place already, so Jo is done without touching anything." : `${solo ? "Now the shelf looks like your list" : "Now the boxes stand in the order of your list"}. No old label had to be changed.` : rule === "fresh" ? `From outside it's perfect: ${solo ? "a new box with the right name on it" : "new boxes, the right names, the right order"}. So for Jo the work is done.` : "From outside, the shelf looks exactly like your list. So for Jo the work is done.",
        rule === "name" ? same(list) ? "Nothing was different, so nothing on the page was touched." : `${solo ? "Now the page shows what the list says" : "Now the rows stand in the order of the list"}. No name had to be changed.` : rule === "fresh" ? `The names on the page are right. But React had to create ${NUM[s.made]} ${s.made > 1 ? "rows" : "row"} and remove four.` : "The names on the page are exactly the names in the list. So for React the work is done.", q3);
      // ---- the children open their boxes
      s.act = "open"; const lost = still.filter(n => !s.page.some(b => b.of === n)), fine = list.filter(n => !W.includes(n)), F = W.map(n => finds(n, s.page[list.indexOf(n)])).concat(lost.length ? `${and(lost.map(its))} ${lost.length > 1 ? "are" : "is"} gone` : []), G = list.map((n, i) => `${n} has ${s.page[i].of ? `"${THING[s.page[i].of]}"` : "nothing"}`).concat(lost.length ? `${and(lost.map(n => `"${THING[n]}"`))} ${lost.length > 1 ? "are" : "is"} gone` : []), old = list.filter(n => n !== "Ada"), ada = list.includes("Ada") ? s.page[list.indexOf("Ada")] : null;
      if (solo) add(null, s, `Now ${solo} opens the box${!W.length ? ada ? ". It's empty, and that's right, because Ada is new." : " and finds the right thing." : rule === "fresh" ? `, and there is nothing in it. So ${solo} has to start again.` : ` and finds ${its(s.page[0].of)}.${lost.length ? ` ${its(solo)} is gone.` : ""}`}`,
        `Now look at the state: ${!W.length ? ada ? "it's empty, and that's right, because Ada's row is new" : "this row still has its own" : rule === "fresh" ? `it's empty. Whatever ${solo} had typed is gone` : andC(G)}.`);
      else add(null, s, !W.length ? `Now the children open their boxes, and everybody finds the right thing.${ada ? " Ada's box is new and still empty." : ""}` : rule === "fresh" ? `Now the children open their boxes, and there is nothing in them. ${and(old)} ${old.length > 1 ? "have" : "has"} to start again.` : `Now the children open their boxes: ${andC(F)}.${fine.length ? ` Only ${and(fine)} ${fine.length > 1 ? "find" : "finds"} the right thing.` : ""}`,
        !W.length ? `Now look at the state: every row still has its own.${ada ? " Only Ada's is empty, because this row is new." : ""}` : rule === "fresh" ? `Now look at the state: it's empty everywhere. Whatever ${and(old)} had typed is gone.` : `Now look at the state: ${andC(G)}.`);
      // ---- and what follows from it
      s.act = "end"; const w0 = W.find(n => s.page[list.indexOf(n)].of), o0 = w0 && s.page[list.indexOf(w0)].of;
      add(null, s, rule === "fresh" ? `This happens with every list you write, even when no name has changed.`
        : rule === "name" ? `A name belongs to the child, wherever it stands on the list. So each box stays with its child, and Jo only had to touch what really changed.`
        : W.length ? `Same place, same child: by this rule, ${w0} is ${o0} with a new name. So the names have moved, and the things have not.`
        : same(list) ? "The old list and the new list are the same, so nothing could go wrong." : `This time the place was good enough. The list has only changed at its end, so everybody else still has the same place.`,
        rule === "fresh" ? `A random key never comes back, so all of this happens each time ${c("app")} runs, even with the same data.`
        : rule === "name" ? `An id belongs to the member, wherever it stands in the list. So each row keeps its own state, and React only had to touch what really changed.`
        : W.length ? `Same key, same row: for React, ${w0} is ${o0} with a new name. So the names have moved, and the state has not.`
        : same(list) ? "The old list and the new list are the same, so nothing could go wrong." : "This time the index was good enough. The list has only changed at its end, so all the other rows still have the same index.");
      return [s.page.map(b => [b.name, b.of ? THING[b.of] : ""]), rest.map(b => THING[b.of]), s.named, s.made];
    },
    draw(s, { inp: { list, rule }, code }) {
      const i = +code, Y = k => 74 + 45 * k, X = 194, nodes = [], edges = [], off = ALL.filter(n => !list.includes(n)), open = s.act === "open" || s.act === "end", done = open || s.act === "done", at = b => done ? s.box.indexOf(b) : b.at;
      nodes.push({ k: "you", x: 24, y: 24, pic: code ? "code" : "checklist", pw: 38, lab: "right", v: ["Your list", "elements"][i], sub: ["you write it", "from app()"][i], cls: s.act === "list" ? "on" : "" },
        { k: "jo", x: X, y: 24, pic: code ? "gear" : "person", pw: 38, lab: "right", v: ["Jo", "React"][i], sub: code ? RULE[rule].c : RULE[rule].e, tap: "rule", lbl: `${code ? "React" : "Jo"}: ${code ? RULE[rule].c : RULE[rule].e}. Press for another ${code ? "key" : "rule"}` });
      list.forEach((n, k) => { nodes.push({ k: "c-" + n, x: 24, y: Y(k), pic: "child", pw: 34, lab: "right", v: n, sub: code ? "key " + keyOf(rule, n, k) : N[k], tap: "n:" + n, lbl: `${n}, ${N[k]} on the list. Press to cross it out`, cls: k === s.cur ? "on" : "" }, { k: "h" + k, x: 108, y: Y(k), hide: true }); if (open) edges.push({ k: "p" + k, a: "h" + k, b: s.box[k].k, cls: right(n, s.box[k]) ? "ok" : "bad" }); });
      off.forEach((n, k) => nodes.push({ k: "c-" + n, x: 24, y: Y(list.length + k), pic: "child", pw: 34, lab: "right", v: n, sub: ["not on the list", "not in the list"][i], tap: "n:" + n, lbl: `${n}, not on the list. Press to write it at the top`, cls: "dim" }));
      for (const b of s.box) {
        const k = at(b), wait = k < 0, j = s.page.findIndex(p => p.k === b.k), out = s.rest.includes(b.k);
        nodes.push({ k: b.k, x: wait ? 140 : X, y: Y(wait ? j : k), pic: b.of ? THING[b.of] : "box", pw: wait ? 34 : 38, lab: "right", v: wait ? "" : b.name, ...(wait ? {} : { sub: code ? `${b.key.length > 3 ? "" : "key "}${b.key}: "${b.of ? THING[b.of] : ""}"` : b.of ? its(b.of) : "empty" }),
          cls: out ? "bad" : open ? right(b.name, b) ? "ok" : "bad" : s.act === "match" && j === s.cur ? "on" : wait ? "wait" : j >= 0 && !done ? "seen" : "" });
      }
      s.out.slice(0, 5 - s.box.length).forEach((b, k) => nodes.push({ k: b.k, x: X, y: Y(s.box.length + k), pic: b.of ? THING[b.of] : "box", pw: 34, lab: "right", v: ["taken away", "removed"][i], sub: b.of ? code ? `"${THING[b.of]}"` : its(b.of) : ["all four old boxes", "all four old rows"][i], cls: "dim" }));
      for (const [k, id] of s.pair) edges.push({ k: "p" + k, a: "h" + k, b: id, cls: k === s.cur ? "on" : "seen" });
      return [
        { t: "graph", k: "shelf", w: 330, h: 276, mw: 450, alt: `${code ? "Rows" : "Boxes"}: ${s.box.map(b => `${b.name}: ${b.of ? its(b.of) : "empty"}`).join(", ")}`, nodes, edges },
        ...(s.act === "end" ? [{ t: "table", k: "cmp", more: true, cap: code ? "The same list with each key" : "The same list with each rule", cols: code ? ["key", "Changes to the page", "Wrong state"] : ["Jo", "Labels to write", "Wrong inside"], rows: RULES.map(q => { const K = cost(q, list); return { k: q, cls: q === rule ? "seen" : "", cells: [code ? RULE[q].c.slice(6) : RULE[q].e, code ? K.named + K.made + K.gone + K.moves : K.named + K.made, K.wrong] }; }) }] : []),
        { t: "vars", k: "work", more: true, cap: code ? "What React had to do" : "What Jo had to do", items: [[["labels changed", "names changed"][i], s.named], [["new boxes", "rows created"][i], s.made], [["taken away", "rows removed"][i], s.gone]] },
      ];
    },
    tap(key, s, inp) {
      if (key === "rule") inp.rule = RULES[(RULES.indexOf(inp.rule) + 1) % 3];
      else { const n = key.slice(2); inp.list = inp.list.includes(n) ? inp.list.filter(x => x !== n) : [n, ...inp.list]; }
      return { inp };
    },
    goals: [
      { n: { e: "Jo matches by place, your list has changed, and still every child finds the right thing", c: "Key = index, a changed list, and still every row has the right state" }, hint: { e: "Whose place stays the same when somebody else leaves?", c: "Whose index stays the same when another row goes?" }, how: { e: "Eva leaves, and she was last. So Ben, Cleo and Dan still have the same places, and only the last box goes.", c: "Eva's row goes, and it was the last one. So all other rows keep their index, and their state." }, ok: x => x.end && x.inp.rule === "place" && !same(x.inp.list) && x.inp.list.every((n, i) => right(n, x.s.box[i])), by: { inp: { rule: "place", list: ["Ben", "Cleo", "Dan"] } } },
      { n: { e: "Jo matches by place, with three names or more: exactly one child finds the wrong thing", c: "Key = index, three rows or more: exactly one of them has the wrong state" }, hint: { e: "Everybody after the one who leaves moves up. How many should that be?", c: "Every row after the one that goes gets another index. How many should that be?" }, how: { e: "Dan leaves, and only Eva comes after him. She moves up to the third place and gets his box. Ben and Cleo keep theirs.", c: "Dan's row goes, and only Eva comes after him. She gets index 2, and so his state. Ben and Cleo keep theirs." }, ok: x => x.end && x.inp.rule === "place" && x.inp.list.length > 2 && x.inp.list.filter((n, i) => !right(n, x.s.box[i])).length === 1, by: { inp: { rule: "place", list: ["Ben", "Cleo", "Eva"] } } },
      { n: { e: "Hand in the old list again (Ben, Cleo, Dan, Eva), and lose everything all the same", c: "The data hasn't changed at all (Ben, Cleo, Dan, Eva), and still all the state is lost" }, hint: { e: "Which of Jo's rules never looks at the old boxes?", c: "Which key never comes back?" }, how: { e: "Jo takes new boxes for everybody now. So even with the same four names, all the old boxes go, with everything in them.", c: "The key is random() now, so no old key comes back. Even with the same data, React removes all four rows and creates new ones." }, ok: x => x.end && same(x.inp.list) && x.s.box.every(b => !b.of), by: { inp: { rule: "fresh", list: OLD.slice() } } },
    ],
    think: ["Ask: <b>what stays the same about this row when the list changes?</b> An id from your data does. Its place doesn't, and a random number is new every time.", "You describe the whole screen for the data you have now. You never say \"remove the first row\", so the description must say who is who.", "Are the names right, but a typed text, a tick or the cursor is in the wrong row? Then look at the keys first.", `It also works the other way: give a form ${c("key={user.id}")}, and it starts from zero for each user, because another key means another form.`],
    life: ["On a plane, special meals are handed out by seat number. When two people swap seats, each gets the other one's meal.", "At a party, cups stand in a row and nobody writes a name on them. As soon as the first one is taken away, \"the third one is mine\" is wrong.", "A hospital finds your papers by your number, not by the bed you are in today."],
    map: [["Your list of names", `What a component returns: ${c("UI = f(state)")}`], ["A box on the shelf", "A row on the page, one copy of the component"], ["The name on the label", `A prop: ${c("name")}`], ["The thing in the box", "State: it belongs to the row and isn't in the list"], ["Jo compares the list with the shelf", "Reconciliation"], ["Jo matches by place", `${c("key={i}")}, and also what React does without a key`], ["Jo matches by name", `${c("key={m.id}")}, a stable id`], ["New boxes for everybody", `${c("key={Math.random()}")}: every row is created again`]],
    limit: "Jo changes one label after the other. React compares everything first and then changes the page in one go. And two children can have the same name: that's why programs use an id as the key, not the name.",
    pre: `from random import random
NAMES = {"Ada": "a", "Ben": "b", "Cleo": "c", "Dan": "d", "Eva": "e"}
members = lambda names: [{"id": NAMES[n], "name": n} for n in names]`,
    py: ({ list }) => `before = app(members(${JSON.stringify(OLD)}))
rows = [dict(el, state=t) for el, t in zip(before, ${JSON.stringify(Object.values(THING))})]
names, ids = [r["name"] for r in rows], [id(r) for r in rows]
page, gone = reconcile(rows, app(members(${JSON.stringify(list)})))
kept = [(names[ids.index(id(r))], r["name"]) for r in page if id(r) in ids]
RESULT = [[[r["name"], r["state"]] for r in page], [r["state"] for r in gone],
          sum(a != b for a, b in kept), len(page) - len(kept)]`,
  });
})();
// ==== web.auth ====
// Sessions and signed tokens: a day at a school party, hour by hour. The learner picks what is on the helper's card and when he stops helping, and sees who notices it, how often the list was asked, and what was given away.
(() => {
  const C = t => `<code>${t}</code>`, T = h => h + ":00", opt = (...L) => L.map(([e, c]) => ({ e, c: c === undefined ? e : c })), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const HOURS = [12, 13, 14, 15, 16, 17], END = 18, NEXT = { 6: 0, 0: 2, 2: 3, 3: 6 }, KINDS = [0, 2, 3, 6];
  const times = n => ["never", "once", "twice"][n] || n + " times", things = n => n === 1 ? "1 thing" : n + " things", many = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  // what he asks for at each hour: the drawing, the stall, and what he gets there
  const FOOD = { 12: ["pizza", "Pizza stall", "a slice of pizza"], 13: ["cup", "Juice stall", "a glass of juice"], 14: ["cake", "Cake stall", "a piece of cake"], 15: ["icecream", "Ice cream stall", "an ice cream"], 16: ["fruit", "Fruit stall", "an apple"], 17: ["bread", "Toast stall", "a slice of toast"] };
  const SAYS = { 0: ["Only a number", "session id"], 2: ["Stamped, 2 hours", "token, 2 hours"], 3: ["Stamped, 3 hours", "token, 3 hours"], 6: ["Stamped, 6 hours", "token, 6 hours"] };
  // the whole day in short: how often the list is asked, and what is given away after he has stopped
  const day = (card, stop) => {
    let until = 12 + card, asked = card ? 0 : 7, wrong = 0, over = false;
    if (card) for (const h of HOURS) { if (h >= until && !over) { asked++; if (h < stop) until = h + card; else over = true; } if (h >= stop && h < until) wrong++; }
    return { asked, wrong };
  };

  PLAY({
    id: "web.auth",
    name: { e: "Otto has stopped helping. Does he still eat for free?", c: "Session or signed token: who notices a logout?" },
    aim: { e: "See who notices that a helper has stopped: with a number on the card, and with a stamp.", c: "See what ends a session at once, and why a signed token works until it runs out." },
    story: { e: "At the school party, helpers eat for free. Every stall looks at the helper's card, and Paula keeps the list of all helpers.", c: `Otto's browser sends a cookie with every request. In it is a session id, or a signed token. The list is ${C("sessions")}.` },
    link: { e: "The stalls are servers, and each visit is a request. A card with only a number is a session: it needs the list. A card with a stamp is a token: good until it runs out.", c: "A session id needs a lookup at every request, so it can be stopped at any moment. A signed token needs none, so it's good until exp. That's why tokens should run out soon." },
    task: { e: "Find out who notices that Otto has stopped, and how much he still gets for free.", c: "Find out which requests still work after the session has ended, and why." },
    press: { e: "Press the card to swap it for another kind. Press an hour to let Otto stop then.", c: "Press the cookie to swap it for another kind. Press an hour to end the session then." },
    watch: { e: "What a stall looks at, and what it can't know as long as it doesn't ask Paula.", c: "What the server looks at, and what it can't know as long as it doesn't look in the list." },
    got: { e: "A number says nothing by itself: every stall has to ask, so a change on the list counts at once. A stamped card needs no list: it stays good until its time is over, even if the helper stopped long before.", c: "An id says nothing by itself: every request needs a lookup, so a logout counts at once. A signed token needs no lookup: it stays valid until <code>exp</code>, even if the user logged out long before." },
    quiz: { q: { e: "The stamp on a card is real. What does that prove?", c: "The signature of a token is valid. What does that prove?" },
      opts: opt(["The helper is still on the list", "The user is still logged in"], ["Paula wrote exactly this", "The server issued exactly this"], ["Nobody else could read the card", "Nobody else could read the token"]), a: 1,
      why: { e: "The stamp shows who wrote the card, and that nobody has changed it. It can't know what has happened since, and it hides nothing.", c: "A signature shows who issued the token, and that nobody has changed it. It can't know what has happened since, and it hides nothing." } },
    start: { card: 6, stop: 14 },
    turn: { inp: { card: 0, stop: 15 }, e: "Another party: only a number is on Otto's card now. He stops at 15:00. What does he still get for free?", c: "Now only a session id is in the cookie, and the session ends at 15:00. Which requests still work?" },
    inputs: [
      { k: "card", n: { e: "Otto's card", c: "What is in the cookie" }, t: "pick", num: true, opts: KINDS.map(k => [k, { e: SAYS[k][0], c: SAYS[k][1] }]) },
      { k: "stop", n: { e: "Otto stops helping at", c: "The session ends at" }, t: "range", min: 13, max: 17, fmt: T },
    ],
    tries: [
      { n: { e: "A new card every 3 hours", c: "A token for 3 hours" }, inp: { card: 3, stop: 17 } },
      { n: { e: "A card for 6 hours, and he stops late", c: "A token for 6 hours, and a late end" }, inp: { card: 6, stop: 17 } },
    ],
    random: r => ({ card: KINDS[Math.floor(r() * 4)], stop: 13 + Math.floor(r() * 5) }),
    hint: { e: "Press the card or an hour in the picture. On the last step, you see at once how the day ends then.", c: "Press the cookie or an hour in the picture. On the last step, you see at once how the day ends then." },
    code: ({ card }) => card ? `import hashlib, hmac, json

KEY = b"only the server knows this"
LIFE = ${card}                       # hours until a token expires
sessions = {"k4T9": "otto"}    # the list of who is logged in

def sign(payload):
    code = hmac.new(KEY, payload.encode(), hashlib.sha256)
    return code.hexdigest()

def new_token(user, now):      # after the login
    payload = json.dumps({"sub": user, "exp": now + LIFE})
    return payload, sign(payload)

def check(token, now):         # every request: only the token
    payload, signature = token
    if not hmac.compare_digest(signature, sign(payload)):
        return "401 invalid signature"
    if now >= json.loads(payload)["exp"]:
        return "401 expired"
    return "200 ok"

def refresh(session_id, now):  # here the list is read
    user = sessions.get(session_id)
    return new_token(user, now) if user else None

def revoke(session_id):        # logged out, or locked out
    sessions.pop(session_id)` : `# the list of who is logged in. A real id is long and random
sessions = {"k4T9": "otto"}

def check(cookie):             # every request: a lookup
    user = sessions.get(cookie)
    if user is None:
        return "401 no session"
    return "200 ok"

def revoke(session_id):        # logged out, or locked out
    sessions.pop(session_id)`,
    run({ card, stop }, add) {
      const id = !card, s = { h: 12, who: "Otto", until: card ? 12 + card : 0, on: true, asked: 0, wrong: 0, ask: {}, free: {}, msgs: [], n: 1, at: "give" }, out = [];
      const SIGN = [8, 9], NEW = [12, 13, ...SIGN], CHECK = { ok: id ? [5, 6, 8] : [16, 17, ...SIGN, 19, 21], no: id ? [5, 6, 7] : [16, 17, ...SIGN, 19, 20], fake: id ? [5, 6, 7] : [16, 17, ...SIGN, 18] }, rep = (L, n) => Array.from({ length: n }, () => L).flat();
      const go = (h, at, msgs) => { s.h = h; s.at = at; s.msgs = msgs.map(m => ({ k: "m" + s.n++, stop: m.a === "paula" && m.b === "otto" ? .9 : .66, ...m })); }, ask = h => { s.asked++; if (h) s.ask[h] = "yes"; };
      const gets = (h, good) => ({ a: "stall", b: "otto", v: good ? { e: FOOD[h][0] === "icecream" ? "ice cream" : FOOD[h][0] === "cup" ? "juice" : FOOD[h][0] === "fruit" ? "apple" : FOOD[h][0] === "bread" ? "toast" : FOOD[h][0], c: "200" } : { e: "no", c: "401" }, cls: good ? "" : "bad" }), says = good => ({ a: "paula", b: "stall", v: good ? { e: "yes", c: "otto" } : { e: "no", c: "None" }, cls: good ? "" : "bad" });
      // one or more visits that end in the same way
      const visit = (hs, good, e, c, q) => { for (const h of hs) { s.free[h] = good ? "yes" : "no"; if (id) ask(h); else if (!s.ask[h]) s.ask[h] = "no"; if (good && !s.on) s.wrong++; out.push(good ? "200 ok" : id ? "401 no session" : "401 expired"); } const h = hs[hs.length - 1]; go(h, "visit", (id ? [says(good)] : []).concat(gets(h, good))); add(rep(good ? CHECK.ok : CHECK.no, hs.length), s, e, c, q); };

      go(12, "give", [{ a: "paula", b: "otto", v: { e: "card", c: "cookie" } }]);
      add(id ? null : NEW, s, id ? "Otto helps at the party, so Paula puts him on her list, with a number. Only the number is on his card: who it belongs to is written on the list and nowhere else."
        : `Otto helps at the party, so Paula puts him on her list. She also gives him a card with his name, the time when it runs out, and her stamp right across the writing.`,
        id ? `After the login, the server notes in ${C("sessions")} who is behind the id ${C("k4T9")}. The browser gets only the id, in a cookie: all the rest stays on the server.`
        : `After the login, the server notes the session ${C("k4T9")} in its list. It also makes a token: who it's for (${C("sub")}), when it runs out (${C("exp")}), and a signature that needs ${C("KEY")}. The browser sends the token with every request.`);

      // the first visit, and somebody who isn't a helper
      visit([12], true, id ? "The pizza stall can't do anything with a number, so it asks Paula. She finds it on her list: that's Otto, he's helping. So he gets a slice of pizza." : `The pizza stall checks two things: the stamp is real, and it isn't ${T(s.until)} yet. That's enough for a slice of pizza, and Paula never hears about it.`,
        id ? `The id says nothing by itself, so the server has to look it up in ${C("sessions")}. It finds ${C("otto")}, so the answer is 200.` : `The server signs the payload once more and compares: the signature fits. And ${C("exp")} hasn't passed yet, so the answer is 200. Nobody looked in the list.`);
      s.who = "Nico"; if (id) ask(0); go(12, "fake", (id ? [says(false)] : []).concat(gets(12, false))); out.push(id ? "401 no session" : "401 invalid signature");
      add(CHECK.fake, s, id ? "Nico made up his number, but no stall can see that, so even he costs Paula a question. With numbers as short as these, he could soon guess a real one. Long ones, picked by chance, would be safer." : "Everybody can read a card, so Nico could copy the words. But he doesn't have Paula's stamp, and the stall sees that by itself: no pizza, and no question to Paula.",
        id ? `The made-up id isn't in ${C("sessions")}: 401. But an id as short as ${C("k4T9")} could soon be guessed. So a real one has to be long and random.` : `Whoever has a token can read its payload, and anybody can write a new one. But without ${C("KEY")} the signature doesn't fit, and the server sees that by itself: 401, without a lookup.`,
        id ? { q: { e: "Nico isn't a helper, but he has written a number on a card as well. What does the stall do?", c: "Somebody sends an id that is made up. What does the server do?" }, opts: opt(["The stall sees at once that it's wrong", "The server sees at once that it's fake"], ["The stall asks Paula, and she says no", "The server looks in the list and finds nothing"], ["The stall gives him a slice of pizza", "The server answers 200"]), a: 1, why: { e: "To a stall, all numbers look alike. Only the list shows which ones count.", c: "To a server, all ids look alike. Only the list shows which ones count, so even a fake id costs a lookup." } }
          : { q: { e: "Nico isn't a helper. He writes a card like Otto's for himself and draws a stamp on it. What does the stall do?", c: "Somebody writes a token with another name in it and makes up the signature. What does check() return?" }, opts: opt(["The stall gives him a slice, the words are right", "200 ok, the payload is fine"], ["The stall asks Paula about Nico", "401 no session"], ["The stall sends him away, the stamp is wrong", "401 invalid signature"]), a: 2, why: { e: "The words are easy to copy, but the stamp isn't. Every stall knows what the real one looks like.", c: "A payload is easy to write. The signature that fits it can only be made with KEY." } });
      s.who = "Otto";

      let h = 13, fine = 0, bad = 0, asks = 0, over = false; const run = (a, b) => { const L = []; for (let x = a; x < b; x++) L.push(x); return L; }, food = L => and(L.map(x => FOOD[x][2]));
      while (h < END) {
        if (h === stop && s.on) {
          s.on = false; go(h, "stop", []);
          add(id ? [11] : [28], s, "Otto wants to play football now, so he stops helping, and Paula crosses him off her list. The card is still in his pocket.", `Otto leaves the firm, so an admin ends his session: it's gone from the list. But his browser still has the ${id ? "id" : "token"}.`);
        }
        if (!id && h >= s.until && !over) {   // the card has run out: only here the list is asked
          ask(h); const old = s.until;
          if (s.on) {
            s.until = h + card; go(h, "renew", [{ a: "paula", b: "otto", v: { e: "new card", c: "new token" } }]);
            add([...CHECK.no, 24, 25, ...NEW], s, `It's ${T(h)}, so the card has run out, and Otto has to go to Paula. She looks at her list, and he's still on it. So he gets a new card, until ${T(s.until)}.`, `${C("exp")} has passed. So the browser sends its refresh token, the id ${C("k4T9")} that it got at the login. ${C("refresh()")} finds it in the list, so there's a new token until ${s.until}.`,
              asks++ ? null : { q: { e: `At ${T(h)}, Otto's card has run out, but he's still helping. Who can give him a new one?`, c: "The token has expired, but the user is still logged in. Where does a new one come from?" }, opts: opt(["The stall, because his old card was real", "Any server, because the old signature was fine"], ["Paula, after a look at her list", "refresh(), after a look in the list"], ["Nobody: he has to pay from now on", "Nowhere: he has to log in again"]), a: 1, why: { e: "A new card is a new promise. So before Paula stamps it, she makes sure that he's still helping.", c: "This is the moment when the list counts: refresh() only signs a new token if the session is still there." } });
          } else {
            over = true; s.free[h] = "no"; out.push("401 expired"); go(h, "renew", [{ a: "paula", b: "otto", v: { e: "no", c: "None" }, cls: "bad" }]);
            add([...CHECK.no, 24, 25], s, `${old === stop ? `But at ${T(h)} his card has run out as well, so he needs a new one.` : `At ${T(h)} the card has run out, so Otto needs a new one.`} Now Paula looks at her list, and he isn't on it any more: no new card, and no ${gets(h, true).v.e}.`, `${old === stop ? `But ${C("exp")} has passed at the same moment` : `Now ${C("exp")} has passed`}. So the browser sends its refresh token, the id ${C("k4T9")} that it got at the login. ${C("refresh()")} doesn't find it in the list, so there's no new token.`);
            h++; continue;
          }
        }
        if (over) {
          const L = run(h, END); visit(L, false, `The old card is no use at any stall now, and everybody can see that without asking Paula. ${L.length > 1 ? "From here on" : "So"} Otto pays like all the others.`, `Every server can see by itself that the token has expired: 401, without a lookup. Otto would have to log in again.`); break;
        }
        if (s.on) {
          const to = Math.min(stop, card ? s.until : END), L = run(h, fine ? to : h + 1), n = L.length, fresh = s.at === "renew"; fine++;
          if (id) visit(L, true, fine === 1 ? "The juice stall knows nothing about Otto either, so it asks Paula too. That's one question for each visit, at every stall and for every helper." : `${n === 1 ? "One more stall, and one more question" : `${n} more stalls, and ${n} more questions`}. The number says nothing by itself, so nobody can do without Paula and her list.`,
            fine === 1 ? "Another server, and another lookup. So all servers need the same list in one shared store, for every single request." : `${many(n, "more request")}, ${many(n, "more lookup")}. An id says nothing by itself, so no server can do without the list.`);
          else visit(L, true, fresh ? `With the new card, he gets ${food(L)}. Again, the ${n > 1 ? "stalls only look" : "stall only looks"} at the card and not at the list.` : fine === 1 ? "The juice stall does the same, all by itself. Fifty stalls could check cards at the same moment, and nobody would have to queue at Paula's table." : `He gets ${food(L)} as well, from ${n === 1 ? "one more stall that only looks" : n + " more stalls that only look"} at the card. Paula has no idea how much he eats.`,
            fresh ? `The new token works like the old one: ${n === 1 ? "this request is" : `these ${n} requests are`} checked without the list.` : fine === 1 ? `Another server checks the same token, all by itself: it only needs ${C("KEY")}. However many servers there are, none of them has to wait for a shared list.` : `${many(n, "more request")}, checked by the servers on their own. The list doesn't notice anything of it.`);
          h += n; continue;
        }
        bad++;
        if (id) {
          const L = run(h, bad === 1 ? h + 1 : END);
          visit(L, false, bad === 1 ? `The ${FOOD[h][1].toLowerCase()} asks Paula as always, but now the number isn't on her list any more. So it ends with the very first visit, and nobody had to tell the stalls.` : `He tries ${L.length === 1 ? "the last stall" : "all the other stalls"} too. ${L.length === 1 ? "It asks Paula, and the answer is no again" : "Each one asks Paula, and the answer is always no"}.`,
            bad === 1 ? "The lookup finds nothing, so the answer is 401. The end of the session counts from the very next request, on every server." : `${many(L.length, "more request")}, ${many(L.length, "more lookup")}, and ${L.length === 1 ? "another" : "always a"} 401.`,
            bad > 1 ? null : { q: { e: `Otto is off the list now, but he still shows his card at the ${FOOD[h][1].toLowerCase()}. What happens?`, c: "The session has ended, but the browser still sends the id. What happens?" }, opts: opt([`The stall gives him ${FOOD[h][2]}, as before`, "200 ok, the id is still the same"], ["The stall asks Paula, and the answer is no", "401 no session, from this request on"], ["Every stall gives him something once more", "200 ok, until the id expires"]), a: 1, why: { e: "The card is still the same, but what it means is written on the list. And the stalls ask there every time.", c: "The id is still the same, but what it means is in the list. And the servers look there every time." } });
          h += L.length; continue;
        }
        const L = run(h, bad < 3 ? h + 1 : s.until), n = L.length;
        visit(L, true, bad === 1 ? `He gets it! The stamp is real, and it isn't ${T(s.until)} yet. The stall can't know that he's off the list, because it only looks at the card.` : bad === 2 ? `He gets ${food(L)} too. To stop that, Paula would have to run to every stall and say: "Don't take this card any more!" Then each stall would need a list again.` : `So he gets ${food(L)} as well. Nobody makes a mistake here: the card was true when Paula stamped it. It just isn't true any more.`,
          bad === 1 ? `200! The signature fits, and ${C("exp")} hasn't passed yet. ${C("check()")} never looks in the list, so it can't know that the session has ended.` : bad === 2 ? "200 again. To stop just this token, every server would have to look in a list of cancelled tokens at each request. That would be a lookup again." : `${n === 1 ? "The next request gets" : `The next ${n} requests get`} a 200 as well. The token isn't forged: it was true when it was signed. It's an old answer that counts until ${C("exp")}.`,
          bad > 1 ? null : { q: { e: `Otto is off the list now, but he still shows his card at the ${FOOD[h][1].toLowerCase()}. What happens?`, c: "The session has ended, but the browser still sends the token. What does check() return?" }, opts: opt([`The stall gives him ${FOOD[h][2]}`, "200 ok"], ["The stall says no: he's off the list", "401 no session"], ["The stamp doesn't count any more", "401 invalid signature"]), a: 0, why: { e: "The stall looks at the stamp and at the time, and both are fine. The list lies somewhere else, and nobody looks at it.", c: "check() looks at the signature and at exp, and both are fine. The list is somewhere else, and nobody looks in it." } });
        h += n;
      }

      s.at = "end"; s.msgs = []; s.h = 0; const w = s.wrong, a = s.asked;
      add(null, s, id ? `Otto got nothing for free after he had stopped, because every stall asked. The price: ${a} questions for Paula, just for Otto and Nico.`
        : card === 6 ? `Otto got ${things(w)} for free after he had stopped, and nobody ever asked Paula. Only the time on the card could have stopped him sooner.`
        : w ? `After he had stopped, Otto got ${things(w)} for free, and Paula was asked ${times(a)}. Stopping only counts when the card has run out.`
        : `After he had stopped, Otto got nothing for free, but only because his card ran out at that very moment.`,
        id ? `Not one request worked after the session had ended. The price: ${a} requests, ${a} lookups, even for the fake id.`
        : card === 6 ? `${many(w, "request")} still got a 200 after the session had ended, and nobody ever looked in the list. Only ${C("exp")} could have stopped them sooner.`
        : w ? `After the session had ended, ${many(w, "request")} still got a 200, with ${many(a, "lookup")} in all. The end only counts when the token has expired.`
        : `No request worked after the end, but only because ${C("exp")} had passed at the same moment.`,
        id ? { q: { e: "Next year there will be 300 helpers and 40 stalls, all with numbers. What gets difficult?", c: "The site grows to thousands of requests per second, all with session ids. What gets difficult?" }, opts: opt(["Paula gets too many questions", "Every request needs the shared list"], ["Nobody can be crossed off the list", "Sessions can't be ended any more"], ["Stalls can't tell the numbers apart", "Servers can't tell the ids apart"]), a: 0, why: { e: "Crossing somebody off stays easy. But every visit of every helper means a question, so the queue at Paula's table grows.", c: "Ending a session stays easy. But every request means a lookup, so the store has to keep up with all servers together." } }
        : card === 6 ? { q: { e: "Next time, Paula wants the free food to end sooner after somebody stops. What helps?", c: "How can the end of a session count sooner next time?" }, opts: opt(["A stamp that nobody can copy", "A longer KEY"], ["A shorter time on the card", "A shorter life for the token"], ["A secret sign instead of his name", "An encrypted payload"]), a: 1, why: { e: "The stamp was real, so a better one changes nothing. Only the time on the card makes it end.", c: "The signature was fine, so a better one changes nothing. When nobody looks in the list, only exp ends a token." } }
        : { q: { e: `With a card for ${card} hours, how long can somebody go on eating for free after stopping, at worst?`, c: `With a token for ${card} hours, how long can it go on working after the session has ended, at worst?` }, opts: opt(["Not at all, if Paula crosses him off at once", "Not at all, if the session is deleted at once"], [`Almost ${card} hours`], ["Until the party ends", "Until the user logs in again"]), a: 1, why: { e: `The worst moment to stop is right after a new card: it's good for ${card} hours, and nobody asks the list before that.`, c: `The worst moment is right after a refresh: the new token is good for ${card} hours, and nobody looks in the list before that.` } });
      return [out, a];
    },
    draw(s, { inp: { card, stop }, code, end }) {
      const id = !card, lv = s.who === "Nico", v = x => x && typeof x === "object" ? (code ? x.c : x.e) : x, F = s.h ? FOOD[s.h] : null, busy = k => s.msgs.some(m => m.a === k) ? "on" : "", late = !id && !lv && (s.h || 17) >= s.until, hs = HOURS.indexOf(s.h);
      const mine = id ? (code ? `id: ${lv ? "k4T8" : "k4T9"}` : `Number ${lv ? 418 : 417}`) : code ? `${lv ? "nico" : "otto"}, exp: ${lv ? 12 + card : s.until}` : `${lv ? "Nico" : "Otto"}, until ${T(lv ? 12 + card : s.until)}`;
      const nodes = [
        { k: lv ? "nico" : "otto", x: 62, y: 34, pw: 48, pic: code ? "browser" : lv ? "man" : "child", v: code ? (lv ? "a stranger" : "Otto's browser") : s.who, cls: s.at === "stop" ? "on" : "" },
        { k: "stall", x: 180, y: 34, pw: 48, pic: code ? "server" : F ? F[0] : "shop", v: F && s.at !== "give" && s.at !== "stop" ? code ? "server " + "ABC"[hs % 3] : F[1] : code ? "any server" : "Stalls", sub: F ? T(s.h) : undefined, cls: s.at === "visit" || s.at === "fake" ? "on" : "" },
        { k: "paula", x: 298, y: 34, pw: 48, pic: code ? "database" : "oldwoman", v: code ? "session store" : "Paula", sub: code ? many(s.asked, "lookup") : `asked: ${times(s.asked)}`, cls: busy("paula") },
        { k: "card", x: 84, y: 126, box: true, bw: 160, v: mine, sub: id ? (lv ? (code ? "made up" : "a number he made up") : code ? "session id in a cookie" : "nothing else on his card") : lv ? (code ? "signature: made up" : "with a stamp he drew") : late ? (code ? "expired" : "but it has run out") : code ? "signature: fits" : "with Paula's stamp", tap: "card", lbl: `${code ? "The cookie" : "Otto's card"}: ${SAYS[card][code ? 1 : 0]}. Press for another kind`, cls: lv ? "bad" : late && s.h ? "dim" : "" },
        { k: "list", x: 276, y: 126, box: true, bw: 150, v: code ? (s.on ? "k4T9: otto" : "empty") : s.on ? `Ada, ${id ? "417 " : ""}Otto, Kim` : "Ada, Kim", sub: code ? "sessions" : s.on ? "Paula's list" : "Paula's list, without Otto", cls: s.at === "stop" || busy("paula") && s.at !== "give" ? "on" : "" },
      ];
      const cell = (x, cls) => x ? { v: x, cls } : { v: "" }, row = HOURS.map(h => ({ v: h < stop ? "yes" : "no", cls: h === s.h && s.at !== "give" ? "on" : "", ...(h > 12 ? { tap: "h" + h, lbl: code ? `Session at ${T(h)}: ${h < stop ? "yes" : "no"}. Press to end it at ${T(h)}` : `On the list at ${T(h)}: ${h < stop ? "yes" : "no"}. Press to let Otto stop at ${T(h)}` } : {}) }));
      return [
        { t: "graph", h: 164, mw: 480, alt: code ? "The browser, a server and the session store" : "Otto with his card, the stall he visits, and Paula with her list", nodes, edges: [{ a: lv ? "nico" : "otto", b: "stall", cls: "dim" }, { a: "stall", b: "paula", cls: "dim" }], msgs: s.msgs.map(m => ({ ...m, a: lv && m.a === "otto" ? "nico" : m.a, b: lv && m.b === "otto" ? "nico" : m.b, v: v(m.v) })) },
        { t: "grid", k: "day", can: code ? "Press an hour: the session ends then" : "Press an hour: Otto stops then", cols: HOURS, rows: code ? ["session", "lookup", "200 ok"] : ["On list", "Asked", "Free"], cells: [row, HOURS.map(h => cell(s.ask[h], s.ask[h] === "no" ? "dim" : "")), HOURS.map(h => cell(s.free[h], s.free[h] === "yes" ? h >= stop ? "bad" : "ok" : ""))] },
        { t: "table", k: "all", more: true, cap: code ? `All four, when the session ends at ${T(stop)}` : `All four cards, when Otto stops at ${T(stop)}`, cols: code ? ["cookie", "lookups", "200 after the end"] : ["Card", "Asked", "Free after stopping"], rows: KINDS.map(k => { const d = day(k, stop); return { k: "c" + k, cells: [SAYS[k][code ? 1 : 0], code ? d.asked : times(d.asked), d.wrong], cls: k === card ? "on" : "" }; }) },
      ];
    },
    tap(k, s, inp) { if (k === "card") inp.card = NEXT[inp.card]; else inp.stop = +k.slice(1); return { inp }; },
    goals: [
      { n: { e: "Give him a card with a stamp, and find an hour when stopping counts at once", c: "Use a signed token, and find an hour when the end of the session counts at once" }, hint: { e: "A stamped card runs out at some hour. What if he stops at that very hour?", c: "A token expires at some hour. What if the session ends at that very hour?" }, how: { e: "The card is good for 3 hours, from 12:00 to 15:00. Otto stops at 15:00, just when he needs a new one. Paula looks at her list and says no.", c: "The token expires at 15:00, and the session ends at 15:00 too. So refresh() looks in the list at once and finds nothing." }, ok: x => x.end && x.inp.card > 0 && x.s.wrong === 0, by: { inp: { card: 3, stop: 15 } } },
      { n: { e: "Paula allows 1 free thing after stopping, never 2. Choose the card with the fewest questions, then its worst hour", c: "Allow 1 request after the end, never 2. Choose the cookie with the fewest lookups, then its worst hour" }, hint: { e: "The shorter the time on the card, the more questions. Which one is short enough, but not shorter?", c: "The shorter the life of a token, the more lookups. Which one is short enough, but not shorter?" }, how: { e: "The 2-hour card. He stops at 15:00, one hour after he got a new one. It's good until 16:00, so he gets 1 more thing, and never 2.", c: "The 2-hour token. The session ends at 15:00, one hour after a refresh. It's valid until 16:00, so 1 more request works." }, ok: x => x.end && x.inp.card === 2 && x.s.wrong === 1, by: { inp: { card: 2, stop: 15 } } },
      { n: { e: "Let Paula be asked exactly once, and give away exactly 2 things after he has stopped", c: "Exactly 1 lookup, and exactly 2 requests that still work after the session has ended" }, hint: { e: "The first question comes when the card runs out. It must run out 2 hours after he has stopped.", c: "The first lookup comes when the token expires. That must be 2 hours after the session has ended." }, how: { e: "The card is good until 15:00, and Otto stops at 13:00. So he gets 2 things for free. At 15:00 Paula is asked once, and says no.", c: "The token is valid until 15:00, and the session ends at 13:00. So 2 requests still work. At 15:00, refresh() does the only lookup." }, ok: x => x.end && x.s.asked === 1 && x.s.wrong === 2, by: { inp: { card: 3, stop: 13 } } },
    ],
    think: ["Ask first: <b>when somebody must get out, how long may it take?</b> That's the longest life a token may have.", "\"At once\" means a lookup at every request. Then a session is simpler than a token with a list of cancelled tokens beside it.", "The usual mix: an access token that lives for minutes, and a refresh token that is checked against a list. Most requests need no lookup, and a logout still counts soon.", "Whoever holds a token can use it and read it. So keep it in an <code>HttpOnly</code> cookie, where no script can read it, and never put a secret in it."],
    life: ["A driving licence can look fine although its owner isn't allowed to drive any more. That's why the police also ask their computer.", "A voucher counts until the date on it, even when the shop is sorry that it ever printed it.", "Some hotel doors aren't connected to anything. The lock only reads from your key card until when it's good, just like a stall."],
    map: [["A card with only a number", "A session id in a cookie"], ["Paula's list", `${C("sessions")}, the session store`], ["A card with a name, a time and a stamp", `A signed token (JWT) with ${C("sub")}, ${C("exp")} and a signature`], ["Paula's stamp", `${C("KEY")}: only somebody who has it can sign`], ["A stall asks Paula", "A lookup in the store"], ["Getting a new card when the old one has run out", `${C("refresh()")}: a new token, if the list says yes`], ["Crossing Otto off the list", `${C("revoke()")}: he's logged out or locked out`], ["A stall", "Any server that gets a request"]],
    limit: "Paula could ask for the card back. On the web that doesn't help, because a token can be copied and nobody knows if a copy is left. A stamp can be faked, but a signature can't be made without the key. Only Paula has the stamp, but with this kind of signature (HS256), every server that can check a token could also make one. Real access tokens often live for minutes, not hours, and a refresh token is often swapped for a new one at each use. A real JWT also has a header and is written in base64url.",
    py: ({ card, stop }) => card ? `token, over, asked = new_token("otto", 12), False, 0
out = [check(token, 12)]
out.append(check((json.dumps({"sub": "nico", "exp": 12 + LIFE}), "0" * 64), 12))
for hour in range(13, 18):
    if hour == ${stop}: revoke("k4T9")
    answer = check(token, hour)
    if answer == "401 expired" and not over:
        new, asked = refresh("k4T9", hour), asked + 1
        if new: token, answer = new, check(new, hour)
        else: over = True
    out.append(answer)
RESULT = [out, asked]` : `out = [check("k4T9"), check("k4T8")]
for hour in range(13, 18):
    if hour == ${stop}: revoke("k4T9")
    out.append(check("k4T9"))
RESULT = [out, len(out)]`,
  });
})();
// ==== web.cors ====
// CORS: a page sends four requests to another site. The learner picks who asks and which header the server adds, and sees two things apart: what reached the server, and what the page may read.
(() => {
  const C = t => `<code>${t}</code>`, q = t => `"${t}"`, opt = (...L) => L.map(([e, c]) => ({ e, c: c === undefined ? e : c }));
  const TEAM = { fox: "Foxes", owl: "Owls" }, NEXT = { none: "owl", owl: "all", all: "echo", echo: "none" }, origin = p => `https://${p}.example`;
  // the closing words of the base in every answer: [everyday, value of the header]
  const SAID = { none: ["nothing", "no such header"], owl: [`"Only for the Owls!"`, "https://owl.example"], all: [`"For everyone!"`, "*"], echo: [`"For whoever asks!"`, "the Origin it got"] };
  const told = ({ page, allow, guard }) => allow === page || allow === "echo" || allow === "all" && !guard;
  const CODE = ({ allow, guard }) => `ALLOW = "Access-Control-Allow-Origin"
${guard ? `COOKIES = "Access-Control-Allow-Credentials"\n` : ""}place = "bridge"            # where the treasure is

def server(method, origin${guard ? ", cookie=None" : ""}):
    global place
    headers = ${{ none: "{}            # not a word about it", owl: `{ALLOW: "https://owl.example"}`, all: `{ALLOW: "*"}`, echo: "{ALLOW: origin} # whoever asks" }[allow]}
${guard ? `    headers[COOKIES] = "true"\n` : ""}    if method == "OPTIONS":  # the browser only asks
        return headers, None  # plus Allow-Methods: DELETE
${guard ? `    if cookie != "malik":\n        return headers, "401 who are you?"\n` : ""}    if method == "POST":
        place = "lake"
    if method == "DELETE":
        place = None
    return headers, place

def allowed(headers, page):  # the browser's rule
${guard ? `    # with a cookie, "*" isn't enough: it must be this page
    return headers.get(ALLOW) == page and COOKIES in headers` : `    return headers.get(ALLOW) in (page, "*")`}

def browser(page, method):
    if method not in ("GET", "HEAD", "POST"):
        headers, _ = server("OPTIONS", page)  # a preflight
        if not allowed(headers, page):
            return "blocked, never sent"
    headers, body = server(method, page${guard ? `, "malik"` : ""})
    if not allowed(headers, page):
        return "blocked, but it was sent"
    return body`;

  PLAY({
    id: "web.cors",
    name: inp => told(inp) ? { e: "The base has answered. Who gets to hear it?", c: "The server has answered. Who may read it?" } : { e: `The base has answered. Why do the ${TEAM[inp.page]} hear nothing?`, c: "The server has answered. Why can't the page read it?" },
    aim: { e: "See who decides if a team may hear an answer, and who only carries it.", c: "See what the server allows, what the browser keeps back, and what runs all the same." },
    story: { e: "A game in the woods. Only Malik has a radio, with headphones. He asks the base for every team, and he hears each answer first.", c: "A page asks another site for data. Your browser sends the request, gets the answer, and decides if the page may read it." },
    link: { e: "Malik is your browser, the teams are web pages, and the base is another server. Its closing words are the CORS header: they tell the browser which page may read the answer.", c: "The server answers and names an origin in a header. The browser hands the answer to the page only if that origin fits. CORS limits reading, it doesn't lock the server." },
    task: { e: "Find out what the team hears from Malik, and what it gets done.", c: "Find out what the page can read, and what it gets done." },
    press: { e: "Press the team to swap it, the closing words to change them, or the base to make it ask who's there.", c: "Press the page to swap it, the header to change it, or the server to make it ask for a login." },
    watch: { e: "What reaches the base, and what Malik does with the answer.", c: "What reaches the server, and what the browser does with the answer." },
    got: { e: "The base answers. Malik decides who hears it, and he goes by the closing words of the base. A short order still arrives and gets done. And for somebody who walks to the base, his rule doesn't count at all.", c: "The server answers. The browser decides if the page may read it, and it goes by a header from the server. A simple request still arrives and runs. And for curl, this rule doesn't exist." },
    quiz: { q: { e: "The Owls ask about their own treasure. The base answers, but Malik says nothing. Who has to change something?", c: "Your page calls your own API at another address, and the browser reports a CORS error. Where do you fix it?" },
      opts: opt(["Malik, by just telling them", "In the browser, with a setting"], ["The Owls, by asking in another way", "In the page, with one more header"], ["The base, by naming the Owls", "On the API, by naming your page's origin"]), a: 2,
      why: { e: "Malik only follows the closing words of the base. If a team could add them itself, every team would, and they'd be worth nothing.", c: "The browser only follows the header that the server sends. If a page could give itself the right, every page on the web would do it." } },
    start: { page: "owl", allow: "owl", guard: false },
    turn: { inp: { page: "fox", allow: "owl", guard: false }, e: "Now the Foxes ask for the Owls' treasure. What do they hear, and what do they get done?", c: "Now a strange page calls the same API. What can it read, and what does it get done?" },
    inputs: [
      { k: "page", n: { e: "Who asks", c: "The page is from" }, t: "pick", opts: [["fox", { e: "The Foxes", c: "fox.example" }], ["owl", { e: "The Owls", c: "owl.example" }]] },
      { k: "allow", n: { e: "The closing words of the base", c: "Access-Control-Allow-Origin" }, t: "pick", opts: Object.keys(SAID).map(k => [k, { e: SAID[k][0], c: { none: "not sent", owl: "owl.example", all: "*", echo: "copy of Origin" }[k] }]) },
      { k: "guard", n: { e: "The base asks who's there", c: "The API needs a login" }, t: "pick", opts: [[false, { e: "No", c: "no" }], [true, { e: "Yes", c: "yes, by cookie" }]] },
    ],
    tries: [
      { n: { e: "The Owls ask, and the base forgets its closing words", c: "Your own page, but no header" }, inp: { page: "owl", allow: "none", guard: false } },
      { n: { e: "The base says \"For everyone!\"", c: "The header is *" }, inp: { page: "fox", allow: "all", guard: false } },
    ],
    random: r => ({ page: r() < .5 ? "fox" : "owl", allow: Object.keys(SAID)[Math.floor(r() * 4)], guard: r() < .5 }),
    hint: { e: "Press the team, the closing words or the base in the picture. On the last step, you see at once how it ends then.", c: "Press the page, the header or the server in the picture. On the last step, you see at once how it ends then." },
    code: CODE,
    run(inp, add) {
      const { page, allow, guard } = inp, yes = told(inp), fox = page === "fox", T = TEAM[page], O = C(origin(page)), HEAD = C("Access-Control-Allow-Origin"), src = CODE(inp).split("\n"), at = t => src.findIndex(l => l.includes(t)) + 1;
      const s = { place: "bridge", at: "start", ear: "", rows: {}, msgs: [], n: 1, end: false }, out = [];
      // the lines that run: in the server for one method, and in the browser before and after it
      const SRV = m => [at("headers = {"), ...(guard ? [at("headers[COOKIES]")] : []), at('"OPTIONS":'), ...(m === "OPTIONS" ? [at("return headers, None")] : [...(guard ? [at("cookie != ")] : []), ...(m === "curl" && guard ? [at("401 who")] : [at('method == "POST"'), ...(m === "POST" ? [at('place = "lake"')] : []), at('method == "DELETE"'), ...(m === "DELETE" ? [at("place = None")] : []), at("return headers, place")])])];
      const IF = at("if method not in"), SEND = at("headers, body = server("), RULE = at("return headers.get(ALLOW)"), after = src.findIndex((l, i) => i >= SEND && l.includes("if not allowed")) + 1, OUT = [after, RULE, yes ? at("return body") : at("blocked, but")], PRE = [IF, at('server("OPTIONS"'), ...SRV("OPTIONS"), at("if not allowed"), RULE, ...(yes ? [] : [at("blocked, never")])];
      const go = (on, msgs) => { s.at = on; s.msgs = msgs.map(m => ({ k: "m" + s.n++, stop: on === "walk" ? .5 : .6, ...m })); }, m = (a, b, e, c, cls) => ({ a, b, v: { e, c: c === undefined ? e : c }, cls }), row = (k, there, hears) => { s.rows[k] = [there, hears]; };
      const words = { none: "", owl: " Only for the Owls!", all: " That's for everyone!", echo: ` That's for the ${T}!` }[allow], NO = "I can't tell you";

      add(null, s, `${fox ? "The Foxes want to know where the Owls hid their treasure." : "The Owls have forgotten where they hid their own treasure."} The base knows it, but only Malik has a radio. He wears headphones, so he hears every answer first.`,
        fox ? `The API at ${C("https://base.example")} is there for your page, ${C(origin("owl"))}. But now a strange page is open in the browser: ${O}. Its script calls the API too, and that's another origin, so the browser is careful with the answer.`
          : `Your page, ${O}, is open in the browser. Its script needs something from your API at ${C("https://base.example")}. That's another origin, so the browser is careful with the answer.`);

      // 1. a question
      go("send", [m("team", "malik", "where?", "GET"), m("malik", "base", fox ? "Foxes: where?" : "Owls: where?", "GET")]);
      add([IF, SEND], s, guard ? `The ${T} ask: "Where is the treasure?" Malik passes it on and adds which team is asking. The base wants to know who's speaking, and he says his name: it knows him, so that's fine.`
        : `The ${T} ask: "Where is the treasure?" Malik passes it on, word for word, and adds which team is asking. He does that for every team.`,
        guard ? `The browser sends the GET with the line ${C("Origin: " + origin(page))}, which the page can't fake. The script has asked for cookies too (${C('credentials: "include"')}), so the server sees a user who is logged in.`
        : `The browser sends the GET and adds the line ${C("Origin: " + origin(page))}, which the page can't fake. It sends a simple request like this one for every page.`);
      go("answer", [m("base", "malik", "bridge!", "200, bridge")]); s.ear = { e: "bridge", c: "bridge" };
      add(SRV("GET"), s, { none: `The base answers: "Under the bridge!" But it doesn't say who may hear that. Malik has it in his headphones now, and nobody else has heard it.`, owl: `The base answers: "Under the bridge! Only for the Owls!" It doesn't check who gets to hear that: it leaves that to Malik.`, all: `The base answers: "Under the bridge! That's for everyone!" ${guard ? "But it only tells that to people it knows, such as Malik." : "So it doesn't mind who gets to hear it."}`, echo: `The base answers: "Under the bridge! That's for the ${T}!" It doesn't think about it: it always repeats the team that Malik has named.` }[allow],
        { none: `The server answers with 200 and the place. But there is no ${HEAD} in the answer, so it says nothing about who may read it.`, owl: `The server answers with 200 and the place. In ${HEAD} it names who may read that: ${C(origin("owl"))}. It leaves the rest to the browser.`, all: `The server answers with 200 and the place, and with ${C("*")} in ${HEAD}. That means every origin${guard ? ", although this answer needed a login" : ""}.`, echo: `The server answers with 200 and the place. For ${HEAD} it just copies the ${C("Origin")} that it got, without checking it.` }[allow]);
      out.push(yes ? "bridge" : "blocked, but it was sent"); row("GET", { e: "yes" }, yes ? { e: "bridge" } : { e: "nothing", c: "error" });
      go("rule", [yes ? m("malik", "team", "bridge", "bridge", "ok") : m("malik", "team", NO, "error", "bad")]);
      add([SEND, ...OUT], s, yes ? { owl: `The base said "only for the Owls", and the Owls are standing here. So Malik tells them: it's under the bridge.`, all: `"For everyone" means the ${T} too, so Malik tells them. ${fox ? "The Owls won't like that, but he only goes by the words of the base." : "He would tell any other team as well."}`, echo: `The base said "for the ${T}", and the ${T} are standing here. So Malik tells them. He can't know that the base says that to every team.` }[allow]
          : { none: `The base didn't say who may know it, and then Malik's rule is: tell nobody. So the ${T} hear nothing, although the answer has long been there.`, owl: `The base said "only for the Owls", but the Foxes are standing here. So Malik keeps it to himself. The answer is there, it just isn't for them.`, all: `A secret, and "for everyone"? That must be a mistake, so Malik tells nobody. For a secret, he wants to hear the name of the team.` }[allow],
        yes ? { owl: `The header names exactly the origin of this page. So the browser hands the answer over to the script: ${C("bridge")}.`, all: `${C("*")} fits every origin, so the browser hands the answer over to the script. It would do so for any other page as well.`, echo: `The header names exactly the origin of this page, so the browser hands the answer over. It can't know that this server says yes to every origin.` }[allow]
          : { none: `Without that header, the browser's rule is: no. The answer has arrived in the browser, but the script only gets an error.`, owl: `The header names ${C("owl.example")}, but the page is from ${C("fox.example")}. The answer has arrived in the browser, but the script only gets an error.`, all: `This request carried a cookie, so the answer may be private. ${C("*")} for private data must be a mistake, so the browser wants to see the exact origin here. The script gets an error.` }[allow],
        { q: { e: `Malik has the answer in his headphones. What do the ${T} get to hear?`, c: "The answer has arrived in the browser. What does the script on the page get?" }, opts: opt(["\"It's under the bridge\"", "The answer, with the place in it"], ["\"I can't tell you\"", "An error, without the answer"], ["\"The base doesn't want to talk\"", "A 403 from the server"]), a: yes ? 0 : 1,
          why: { e: yes ? "The base has said who may hear it, and that includes this team. More than that, Malik doesn't check." : "The base has answered, so it did want to talk. But Malik only passes an answer on if the closing words of the base allow it.", c: yes ? "The server has said who may read it, and that includes this page. More than that, the browser doesn't check." : "The server didn't refuse: it answered with 200. The browser keeps the answer back, because no header allows this page to read it." } });

      // 2. a short order: it arrives in any case
      s.place = "lake"; out.push(yes ? "lake" : "blocked, but it was sent"); row("POST", { e: "yes" }, yes ? { e: "lake" } : { e: "nothing", c: "error" }); s.ear = { e: "lake", c: "lake" };
      go("post", [m("malik", "base", "move it!", "POST"), yes ? m("malik", "team", "it's done", "lake", "ok") : m("malik", "team", NO, "error", "bad")]);
      add([IF, SEND, ...SRV("POST"), SEND, ...OUT], s, yes ? `The base does it, and Malik tells the ${T} so. He passes on short orders without asking, because anybody could also put them into the letterbox of the base.`
          : fox ? "The treasure is at the lake now! Malik passes on short orders without asking, because anybody could also put them into the letterbox of the base. He only keeps the answer back."
          : "The treasure is at the lake now, just as the Owls wanted. But Malik can't tell them so, and they think that it didn't work.",
        yes ? `The server does it: ${C("place")} is ${C('"lake"')} now. A POST like this one could also come from a plain form, so the browser sends it without asking.`
          : `The server has done it: ${C("place")} is ${C('"lake"')} now. A POST like this one could also come from a plain form, so the browser sends it without asking. It only keeps the answer back.`,
        yes ? null : { q: { e: `Now the ${T} say: "Move the treasure to the lake!" Malik won't tell them the answer. What happens to the treasure?`, c: "Now the page sends a POST, like a form. It won't be able to read the answer. What happens on the server?" }, opts: opt(["Nothing, because Malik stops the order", "Nothing, because the browser stops it"], ["The base moves it to the lake", "The server sets place to lake"], ["Nothing, because the base says no", "Nothing, because the server says no"]), a: 1, why: { e: "His rule is only about answers. What a team wants to say, he passes on.", c: "The rule is only about reading the answer. The request is sent, and the server runs it." } });

      // 3. an unusual order: Malik asks first
      if (yes) { s.place = null; out.push(null); row("DELETE", { e: "yes" }, { e: "it's out", c: "None" }); s.ear = { e: "it's out", c: "None" }; } else { out.push("blocked, never sent"); row("DELETE", { e: "never" }, { e: "nothing", c: "error" }); s.ear = { e: { none: "no word about it", owl: "only the Owls", all: "everyone" }[allow], c: "" }; }
      go("ask", yes ? [m("malik", "base", "take it out!", "DELETE"), m("malik", "team", "it's done", "None", "ok")] : [m("malik", "base", "may they?", "OPTIONS"), m("malik", "team", "I can't do that", "error", "bad")]);
      add(yes ? [...PRE, SEND, ...SRV("DELETE"), SEND, ...OUT] : PRE, s, yes ? `That's no everyday order, so Malik asks first: "May the ${T} do that?" ${allow === "echo" ? "The base says yes, as it does to every team." : "The base says yes."} Only then does he pass it on, and now the treasure is out of the game.`
          : { none: `That's no everyday order, so Malik asks first: "May the ${T} do that?" The base doesn't say yes, so he never passes it on. The treasure stays at the lake.`, owl: `That's no everyday order, so Malik asks first: "May the Foxes do that?" The base says: "Only the Owls!" So he never passes it on, and the treasure stays at the lake.`, all: `That's no everyday order, so Malik asks first: "May the ${T} do that?" The base says: "Everyone may!" Here too, he wants to hear the name of the team, so he never passes it on.` }[allow],
        yes ? `A plain form can't send a DELETE, so the browser asks first, with ${C("OPTIONS")}: a <b>preflight</b>. The answer allows it, so the DELETE follows, and ${C("place")} is ${C("None")}.`
          : `A plain form can't send a DELETE, so the browser asks first, with ${C("OPTIONS")}: a <b>preflight</b>. ${{ none: "The header is missing there too", owl: `The header names only ${C("owl.example")}`, all: `With cookies, ${C("*")} doesn't count there either` }[allow]}, so the DELETE is never sent.`,
        { q: { e: `Then the ${T} say: "Take the treasure out of the game!" Nobody ever orders that by letter. What does Malik do?`, c: "Then the page wants to send a DELETE. A plain form could never do that. What does the browser do?" }, opts: opt(["Pass it on, like the order before", "Send it, like the POST before"], ["Refuse at once", "Refuse at once"], ["Ask the base first if they may", "Ask the server first if it may"]), a: 2, why: { e: "The base may not expect such an order from every team. So Malik makes sure before he passes it on.", c: "An old server may not expect a DELETE from other sites. So the browser makes sure before it sends one." } });

      // 4. without the messenger
      out.push(guard ? "401 who are you?" : s.place); row("curl", { e: "yes" }, guard ? { e: q("who are you?"), c: "401" } : s.place ? { e: "lake" } : { e: "it's out", c: "None" }); s.ear = "";
      go("walk", [guard ? m("base", "team", "who are you?", "401", "bad") : s.place ? m("base", "team", "at the lake!", "200, lake") : m("base", "team", "it's out!", "200, None")]);
      const tells = s.place ? `"At the lake!"` : `"It's out of the game!"`;
      add(SRV("curl"), s, guard ? `The base asks: "Who are you?" It doesn't know this one, so it says nothing more. That's a lock of its own: it holds without Malik, and without any closing words.`
          : `The base says: ${tells} It tells everybody who comes by. ${{ none: "Only Malik waits for closing words, and he isn't here.", owl: "\"Only for the Owls\" was meant for Malik, and he isn't here.", all: "Out here, too, it's for everyone.", echo: "Out here, nobody even has to say a team." }[allow]}`,
        guard ? `401: ${C("curl")} has no cookie, so the server gives nothing away. That's a lock of its own: it works without any browser, and CORS has nothing to do with it.`
          : `${C("curl")} gets the answer: ${C(s.place || "None")}. ${{ none: "It doesn't miss the header", echo: `It sends no ${C("Origin")} and doesn't look at the header` }[allow] || "The header is in there too, but nobody looks at it"}, because the rule is only built into browsers. CORS doesn't lock the server.`,
        { q: { e: `At last, one of the ${T} walks to the base and asks there, without Malik. What does the base say?`, c: "At last, somebody sends the same GET with curl, without a browser. What comes back?" }, opts: opt(["The answer, as always", "The answer, with status 200"], ["\"Who are you?\", and nothing more", "Status 401, and no answer"], ["\"Go and ask Malik!\"", "A CORS error"]), a: guard ? 1 : 0, why: guard ? { e: "This base wants to know everybody who asks. Malik it knows, but not this one.", c: "This API needs a login. The browser had the user's cookie, and curl has none." } : { e: "The rule about the closing words is Malik's rule. The base itself tells everybody.", c: "The rule about the header is the browser's rule. The server itself answers everybody." } });

      // what to look at, and what to try next
      s.end = true; s.ear = ""; go("end", []);
      const E = fox ? {
        none: guard ? [`Now the Foxes hear nothing, with Malik or without him. But the base names nobody, so the Owls wouldn't hear anything from him either.`, `Now a strange page can read nothing, and curl can't either. But the header is missing, so your own page couldn't read anything either.`]
          : [`Malik told the Foxes nothing, but their order was carried out, and at the base they heard everything. Malik's rule only holds for Malik.`, `The page could read nothing, but its POST ran, and curl got everything. The browser's rule only holds in the browser.`],
        owl: guard ? [`Now the Foxes can't find out where the treasure is, with Malik or without him. But they can still move it. Against that, the base has to check orders more carefully.`, `Now a strange page can read nothing, and curl can't either. But its POST still runs, with the user's cookie: that's CSRF, and it needs a protection of its own.`]
          : [`Malik told the Foxes nothing. Still, they moved the treasure, and at the base they heard where it is. Malik's rule only holds for Malik.`, `The page could read nothing. Still, its POST ran, and curl got the answer. The browser's rule only holds in the browser.`],
        all: guard ? [`The base says "for everyone" about something that it only tells Malik. He takes that for a mistake, so nobody hears anything. For a secret, he needs the name of a team.`, `${C("*")} and a cookie don't go together, so nobody can read anything. With a login, the header must name the exact origin.`]
          : [`"For everyone" is fine for the weather, but not for the place of a treasure: the Foxes heard it all. A secret needs both: closing words that name a team, and a base that asks who's there.`, `${C("*")} is fine for data that everybody may see, like the weather. Private data needs both: a header that names one origin, and a login.`],
        echo: guard ? [`That's the worst of all. The base only talks to Malik, and then lets him tell every team. So the Foxes heard a secret that they would never have heard alone.`, `That's the worst of all. The API needs a login, and then lets every page use the login of its visitor. So a strange page has read private data.`]
          : [`The base says yes to every team, so the Foxes heard everything. That's no better than "for everyone": it only looks more careful.`, `The server says yes to every origin. That's no better than ${C("*")}: it only looks more careful.`],
      }[allow] : {
        none: [`The base answered, and the Owls still heard nothing from Malik. They can't change that, and he can't either. Only the base can, with its closing words.`, `The server answered, and the page still couldn't read anything. The page can't change that, and the browser won't. Only the server can, with its header.`],
        owl: [`The base names the Owls, so they hear everything, and all their wishes come true. Malik only looked at the closing words: the base decides who may hear it.`, `The server names this origin, so the page can read everything, and all its requests run. The browser only looked at the header: the server decides who may read it.`],
        all: guard ? [`The base says "for everyone" about something that it only tells Malik. He takes that for a mistake, so even the Owls hear nothing. For a secret, he needs the name of a team.`, `${C("*")} and a cookie don't go together, so even your own page can read nothing. With a login, the header must name the exact origin.`]
          : [`The Owls hear everything. But "for everyone" means the Foxes too.`, `Your own page can read everything. But ${C("*")} means every other page too.`],
        echo: [`The Owls hear everything, and all looks fine. But the base says yes to every team, the Foxes too.`, `Your own page can read everything, and all looks fine. But this server says yes to every origin, a strange one too.`],
      }[allow];
      add(null, s, E[0], E[1]);
      return [out, s.place];
    },
    draw(s, { inp: { page, allow, guard }, code }) {
      const T = TEAM[page], walk = s.at === "walk", v = x => x && typeof x === "object" ? (code && x.c !== undefined ? x.c : x.e) : x, on = (...L) => L.includes(s.at) ? "on" : "", ear = v(s.ear), hs = ["GET", "POST", "DELETE", "curl"], now = { send: "GET", answer: "GET", rule: "GET", post: "POST", ask: "DELETE", walk: "curl" }[s.at];
      const nodes = [
        { k: "team", x: 46, y: 118, pw: 50, pic: code ? walk ? "terminal" : "code" : page, v: code ? walk ? "curl" : page + ".example" : walk ? (page === "fox" ? "a Fox, alone" : "an Owl, alone") : "The " + T, cls: on("send", "walk"), tap: "page", lbl: code ? `A page from ${page}.example. Press for the other page` : `The ${T}. Press for the other team` },
        { k: "malik", x: 156, y: 32, pw: 50, pic: code ? "browser" : "man", lab: "left", v: code ? "browser" : "Malik", sub: ear ? (code ? `has: ${ear}` : `hears: ${ear}`) : code ? "your own" : "at the radio", cls: walk ? "dim" : on("rule", "post", "ask") },
        { k: "base", x: 256, y: 118, pw: 50, pic: code ? "server" : "tent", v: code ? "base.example" : "The base", sub: guard ? (code ? "asks for a login" : "asks who's there") : code ? "no login" : "asks nobody", cls: on("answer", "walk"), tap: "guard", lbl: guard ? (code ? "The server asks for a login. Press to let it answer everybody" : "The base asks who's there. Press to let it answer everybody") : code ? "The server answers everybody. Press to make it ask for a login" : "The base answers everybody. Press to make it ask who's there" },
        { k: "gold", x: 326, y: 62, pw: 42, pic: { bridge: "bridge", lake: "lake" }[s.place] || "box", v: code ? (s.place ? `"${s.place}"` : "None") : s.place ? s.place : "it's out", sub: code ? "place" : "treasure" },
        { k: "words", x: 236, y: 206, box: true, bw: code ? 176 : 164, v: SAID[allow][code ? 1 : 0], sub: code ? "Access-Control-Allow-Origin" : "its closing words in each answer", tap: "allow", lbl: code ? `Access-Control-Allow-Origin: ${SAID[allow][1]}. Press to change it` : `The closing words of the base: ${SAID[allow][0]}. Press to change them`, cls: on("answer") },
      ];
      return [
        { t: "graph", h: 246, mw: 480, alt: code ? "A page, the browser, a server and the header that it sends" : "A team, Malik with the radio, the base and its closing words", nodes, edges: [{ a: "team", b: "malik", cls: walk ? "dim" : "" }, { a: "malik", b: "base", cls: walk ? "dim" : "" }, { a: "team", b: "base", cls: walk ? "" : "dim" }, { a: "base", b: "gold", cls: "dim" }], msgs: s.msgs.map(m => ({ ...m, v: v(m.v) })) },
        { t: "table", k: "log", cols: code ? ["request", "arrives", "comes back"] : [`The ${T}`, "Arrives", "They hear"], rows: hs.map(k => { const r = s.rows[k]; return { k, cells: [code ? (k === "curl" ? "GET by curl" : k) : { GET: "Where is it?", POST: "Move it!", DELETE: "Take it out!", curl: "Without Malik" }[k], r ? v(r[0]) : "", r ? v(r[1]) : ""], cls: k === now ? "on" : "" }; }) },
      ];
    },
    tap(k, s, inp) { if (k === "page") inp.page = inp.page === "fox" ? "owl" : "fox"; else if (k === "allow") inp.allow = NEXT[inp.allow]; else inp.guard = !inp.guard; return { inp }; },
    goals: [
      { n: { e: "The Owls may hear it from Malik, the Foxes from nobody at all. Set up the base, then let the Foxes try", c: "Your own page may read it, a strange page and curl may not. Set up the server, then let the strange page try" }, hint: { e: "Malik stops an answer by the closing words. What stops somebody who walks to the base?", c: "The header stops the page. What stops curl, which doesn't look at headers?" }, how: { e: "The base names only the Owls, so Malik tells the Foxes nothing. And it asks who's there, so nobody hears it by walking to the base either.", c: "The header names only owl.example, so the strange page can't read anything. And the API needs a login, so curl gets a 401." }, ok: x => x.end && x.inp.page === "fox" && x.inp.allow === "owl" && x.inp.guard, by: { inp: { page: "fox", allow: "owl", guard: true } } },
      { n: { e: "The base says \"For everyone!\", and still Malik tells nobody", c: "The header is *, and still the page can't read the answer" }, hint: { e: "When would \"for everyone\" sound like a mistake to Malik?", c: "When would a * look like a mistake to the browser?" }, how: { e: "The base asks who's there, so the answer is a secret. \"For everyone\" doesn't fit a secret, so Malik wants to hear the name of a team.", c: "The API needs a login, so the request carries a cookie. With cookies, * doesn't count: the browser wants the exact origin." }, ok: x => x.end && x.inp.allow === "all" && x.inp.guard, by: { inp: { page: "owl", allow: "all", guard: true } } },
      { n: { e: "The base asks everybody who they are, and still the Foxes hear the secret", c: "The API needs a login, and still a strange page reads the private answer" }, hint: { e: "Malik only tells a team that the base has named. When does the base name the Foxes?", c: "The browser wants the exact origin. When does the server name fox.example?" }, how: { e: "The base says \"for whoever asks\", so it names the Foxes to the Foxes. It knows Malik and tells him, and he passes the secret on.", c: "The server copies the Origin it got, so the header names fox.example. The cookie opens the API, and the browser hands the answer over." }, ok: x => x.end && x.inp.page === "fox" && x.inp.guard && x.inp.allow === "echo", by: { inp: { page: "fox", allow: "echo", guard: true } } },
    ],
    think: ["A CORS error doesn't mean that the request failed. <b>Look in the server's log:</b> it may have done everything already.", "The fix is on the server. It has to allow your exact origin: scheme, host and port. The page can't give itself the right.", "Ask what protects whom. The browser keeps strange pages from reading with your users' logins, and CORS headers make exceptions. Only a login check protects the API from curl.", "A simple POST from a strange page still arrives. So everything that changes data needs a protection against CSRF as well."],
    life: ["A letter comes to your house, but the name on it isn't yours. It has arrived, and you still don't open it.", "You phone a hospital and ask about a neighbour. The person at the desk can see the answer, and only tells the people who are named on the form.", "A website shows you the weather from another site. That works because the weather site allows every page to read it."],
    map: [["A team that stands in front of Malik", `A page, known by its origin: ${C("https://fox.example")}`], ["Malik with his headphones", `The browser: ${C("browser()")}`], ["The base", `A server with another origin: ${C("server()")}`], ["Its closing words in each answer", C("Access-Control-Allow-Origin")], ["Malik asks first if they may", `The preflight: ${C("OPTIONS")}`], ["The base knows Malik, so it tells him", "The user's cookie goes along with the request"], ["Walking to the base alone", `${C("curl")}, a script or another server`], ["\"Who are you?\"", "A login check on the server"]],
    limit: "Real browsers also look at the headers and the kind of data: a POST with JSON needs a preflight too. The answer to a preflight must also name a method like DELETE (<code>Access-Control-Allow-Methods</code>) and any special headers. Cookies only go along if the script asks for that, and many aren't sent to other sites at all (SameSite), or the browser blocks them.",
    py: ({ page }) => `page = "${origin(page)}"
out = [browser(page, m) for m in ("GET", "POST", "DELETE")]
out.append(server("GET", None)[1])
RESULT = [out, place]`,
  });
})();
// ==== web.ssr ====
// Visible is not yet interactive: a toy railway comes early and looks finished, but the train only moves when Nell has gone through her plans. Four ways to get it, day by day.
(() => {
  const c = t => `<code>${t}</code>`, WAYS = ["CSR", "SSR", "SSG", "islands"], NAME = { CSR: "At home", SSR: "Workshop", SSG: "Toy shop", islands: "One plan" };
  const WHAT = { CSR: { e: "Nell builds it in your room", c: "the browser builds the page" }, SSR: { e: "a workshop builds it for you", c: "the server builds the HTML for each visit" }, SSG: { e: "from the shelf of the toy shop", c: "HTML that was built once, from a CDN" }, islands: { e: "from the shelf too, and Nell only has a plan for the train", c: "ready HTML too, and only the button has JavaScript" } };
  const TOY = ["house", "tree", "bridge", "mountain"], PART = ["title", "photo", "text", "price"], one = v => Math.round(v * 10) / 10, days = n => n === 1 ? "1 day" : n + " days";
  // when things happen, in days (code view: 1 day = 100 ms). js and run: Nell's way and her work when she has all five plans
  const model = (way, js, run) => {
    const p = way === "islands" ? .2 : 1, html = { CSR: 2, SSR: 4 }[way] || 1, here = one(html + js * p), built = one(here + run * p), works = way === "CSR" ? built + 2 : built;
    return { html, here, built, works, seen: way === "CSR" ? works : html };
  };
  // the days that are shown: not every day of a long wait
  const shown = (way, js, run) => {
    const m = model(way, js, run), L = { CSR: [0, 1, 2], SSR: [0, 1, 3, 4] }[way] || [0, 1];
    if (way === "islands") for (let d = 2; d < m.works; d++) L.push(d);
    else L.push(m.html + 1, m.html + (js > 3 ? 4 : 2), m.here, m.here + (run > 2 ? 3 : 1), ...way === "CSR" ? [m.built] : []);
    return [...L, m.works];
  };
  // the day on which the train is pressed before it works. By default the first day you see it
  const tidy = n => { const m = model(n.way, n.js, n.run); if (!n.seen.includes(n.way)) n.seen = WAYS.filter(w => w === n.way || n.seen.includes(w)); if (!(n.at >= m.seen && n.at < m.works && shown(n.way, n.js, n.run).includes(n.at))) n.at = n.way === "CSR" ? 0 : m.html; return n; };
  const inp = (way, js, run, seen, at = -1) => tidy({ way, js, run, at, seen: seen || [way] });

  PLAY({
    id: "web.ssr",
    name: { e: "The railway is here. When does the train move?", c: "Visible is not yet interactive" },
    aim: { e: "See who can build your railway and when you get it, and why the train moves later.", c: "See who builds the HTML and when, and why a visible button may not work yet." },
    story: { e: "You get a toy railway for your room. You want to see it soon, and you want the train to move soon.", c: "A phone opens a shop page. The user wants to see it soon, and wants the buy button to work soon." },
    link: { e: "The railway is a page. The workshop builds it for each visit (SSR), the toy shop once for everybody (SSG), or Nell at your home (CSR). Nell and her plans are the JavaScript.", c: "SSR builds the HTML for each visit, SSG once in advance, CSR in the browser. But only the JavaScript makes a button work, whoever built the HTML." },
    task: { e: "Find out when you see the railway, and when its train moves.", c: "Find out when the page is visible, and when its button works." },
    press: { e: "Press a way at the top to try it. Press the train on any day to see if it moves.", c: "Press a strategy at the top to try it. Press the button at any time to see if it works." },
    watch: { e: "On which day do you see the train, and on which day does it move?", c: "When is the button visible, and when does it work?" },
    got: n => n.way === "CSR" ? { e: "Everything you saw worked at once, but you saw it late. A finished railway is here early, but then its train waits for Nell. Fewer plans help in both cases.", c: "Everything visible worked at once, but it was visible late. With finished HTML, the page is visible early, but then its button waits for the JavaScript. Less JavaScript helps in both cases." }
      : { e: "What you can see doesn't have to work yet. The railway can come early, but the train waits for Nell and her plans. Fewer plans make that gap shorter, a faster van doesn't.", c: "Visible is not yet interactive. HTML can come early, but the button waits for the JavaScript. Less JavaScript makes that gap shorter, faster HTML doesn't." },
    quiz: { q: { e: "What makes the time between seeing the train and starting it shorter?", c: "What makes the gap between visible and interactive shorter?" },
      opts: [{ e: "Less for Nell to bring and to check", c: "Less JavaScript" }, { e: "A workshop that builds faster", c: "A server that builds the HTML faster" }, { e: "A railway that stands ready on a shop's shelf", c: "HTML that was built in advance" }], a: 0,
      why: { e: "If the railway comes sooner, Nell also sets off sooner and is finished sooner, so the time in between stays the same. It's made of her way and her work.", c: "If the HTML comes sooner, the JavaScript also comes sooner, so the time in between stays the same. It's made of downloading and running the JavaScript." } },
    start: { way: "SSR", js: 3, run: 2, at: 4, seen: ["SSR"] },
    keep: true,
    turn: { inp: { way: "SSG", js: 3, run: 2, at: 1, seen: ["SSR", "SSG"] }, e: "Now the railway comes from the shelf of a toy shop near you. What comes sooner now, and what stays the same?", c: "Now the HTML was built in advance and lies on a CDN. What comes sooner now, and what stays the same?" },
    inputs: [
      { k: "way", n: { e: "The way", c: "Strategy" }, t: "pick", opts: WAYS.map(w => [w, { e: NAME[w], c: w }]) },
      { k: "js", n: { e: "With five plans, Nell travels for", c: "Downloading all the JavaScript takes" }, t: "pick", num: true, opts: [[3, { e: "3 days", c: "300 ms" }], [8, { e: "8 days", c: "800 ms" }]] },
      { k: "run", n: { e: "And she works for", c: "Running all of it takes" }, t: "pick", num: true, opts: [[2, { e: "2 days", c: "200 ms" }], [7, { e: "7 days", c: "700 ms" }]] },
    ],
    fix: tidy,
    tries: [
      { n: { e: "A near shop, but a long wait for Nell", c: "A CDN, but a slow line and phone" }, inp: inp("SSG", 8, 7) },
      { n: { e: "The workshop, with hardly any wait for Nell", c: "SSR, with a fast line and phone" }, inp: inp("SSR", 1, 1) },
    ],
    random(r) {
      const pick = L => L[Math.floor(r() * L.length)], way = pick(["CSR", "SSR", "SSR", "SSG", "SSG", "islands"]), js = pick([3, 3, 8]), run = pick([2, 2, 7]), m = model(way, js, run), D = shown(way, js, run).filter(d => d >= m.seen && d < m.works);
      return inp(way, js, run, WAYS.filter(w => w === way || r() < .4), D.length ? pick(D) : -1);
    },
    hint: { e: "Let Nell travel for 8 days and work for 7. Then compare all four ways: which one loses the least time?", c: "Set the download to 800 ms and running to 700 ms. Then compare all four: which one loses the least time?" },
    code: R`PAGE = ["title", "photo", "text", "price", "buy"]
ON_CLICK = {"buy": "1 in the basket"}  # in the JS
RTT, RENDER = 200, 200  # ms

def visit(strategy, download, execute):
    near = strategy in ("SSG", "islands")  # on a CDN
    t = RTT // 2 if near else RTT
    if strategy == "SSR":
        t += RENDER
    screen = [] if strategy == "CSR" else PAGE
    yield t, screen, {}  # HTML has no handlers
    parts = ["buy"] if strategy == "islands" else PAGE
    t += download * len(parts) // len(PAGE)
    handlers = {}
    for part in parts:  # CSR builds, others hydrate
        t += execute // len(PAGE)
        if part in ON_CLICK:
            handlers[part] = ON_CLICK[part]
    if strategy == "CSR":
        t += RTT  # only now: ask for the data
    yield t, PAGE, handlers

def click(part, at, *page):
    handlers = {}
    for t, _, now in visit(*page):
        if t <= at:
            handlers = now
    return handlers.get(part, "nothing happens")`,
    run({ way, js, run, at, seen }, add) {
      const m = model(way, js, run), D = shown(way, js, run), gap = one(m.works - m.seen), W = m.works, buy = "<b>buy</b>", csr = way === "CSR", isl = way === "islands";
      const unit = t => t.replace(/(\d) ms/g, "$1\u00a0ms");   // a number stays with its unit
      const put = (d, lines, e, k, q, x) => add(lines, { d, press: d === at && d >= m.seen && d < W, ...x }, `<b>Day ${d}.</b> ${e}`, unit(`<b>${d * 100} ms.</b> ${k}`), q);
      const dead = { q: { e: "The railway is here, and it looks finished. But when you press the train, it doesn't move. What is missing?", c: "The page is here, and it looks finished. But when the user presses the buy button, nothing happens. What is missing?" },
        opts: [{ e: "One of the five pieces, it comes later", c: "A part of the HTML that comes later" }, { e: "A wire to the socket in your room", c: "The code for a click" }, { e: "Nothing, the train is only slow to start", c: "The answer from the server" }], a: 1,
        why: { e: "The train needs a wire to the socket, and the socket is in your room. So nobody could connect it before.", c: "HTML says that there is a button, but not what a click should do. That is in the JavaScript, and it isn't here yet." } };
      const first = (e, k, lines, e2, k2) => at === m.html ? put(m.html, [...lines, 26, 28], e, k, isl ? null : dead) : put(m.html, lines, e2, k2);

      // ---- until something arrives
      if (csr) {
        put(0, [6, 7], "This time Nell will build everything in your room. All the workshop has to do is tell you her number.", "This time the browser will build the page itself. All the server has to do is send it the address of the JavaScript.");
        put(1, [8, 10], "The workshop has nothing to build, so it answers at once. It sends a card with Nell's number, the same for everybody.", `The server has nothing to build, so it answers at once. It sends the same HTML to everybody: an empty ${c("div")} and the address of the JavaScript.`);
        put(2, [11], "The card is here two days sooner than the van would have been. There is only a number on it, so your room stays empty.", "The HTML is here 200 ms sooner than with SSR. There is only an address in it and nothing to show, so the page stays blank.");
      } else if (way === "SSR") {
        put(0, [6, 7], "Your order is on its way to the workshop. Nothing is built yet, because they make each railway for one person.", "The phone asks the server for the page. The HTML doesn't exist yet, because it's made for each visit.");
        put(1, [8, 9], "Your order is there, and the workshop starts to build. It takes them two days, and until then your room stays empty.", "The request is there, and the server gets the data and builds the HTML. It takes 200 ms, and until then the page stays blank.");
        put(3, [10], "The railway is finished, and the van sets off. All five pieces are in it, so you'll see all of it as soon as the van is here.", "The HTML is finished and on its way. All five parts are in it, so the browser can show them as soon as it's here.");
        first("It's here, and it looks finished. You press the train, and nothing happens: a train without a wire looks the same as one with a wire.", `The page is here, and it looks finished. A click on ${buy} does nothing: a button without its handler looks the same as one that has it.`, [11],
          "It's here, and it looks finished. But the train needs a wire to the socket in your room, and nobody has connected that yet.", `The page is here, and it looks finished. But the HTML only says that there is a button, not what a click on it should do.`);
      } else if (!isl) {
        put(0, [6, 7], "The toy shop round the corner has the railway on its shelf. It was built long ago, because it's the same for everybody.", "This page was built when the site was published, because it's the same for everybody. A copy lies on a CDN near the phone.");
        first("It's here already, because nobody had to build it for you first. You press the train, and nothing happens: a railway from the shelf comes without a wire too.", `The page is here already, because nobody had to build it first. A click on ${buy} does nothing: HTML from a CDN comes without handlers too.`, [10, 11],
          "It's here already, because nobody had to build it for you first. But the train's wire is missing here too.", `The page is here already, because nobody had to build it first. But the button's handler is missing here too.`);
      } else {
        const known = seen.includes("SSG"); put(0, [6, 7], `${known ? "The railway from the shelf again" : "The toy shop round the corner has the railway on its shelf"}. But this time Nell only gets one plan, the train's, because the other four pieces never need a wire.`, `${known ? "Ready HTML from the CDN again" : "The HTML was built in advance, and a copy lies on a CDN near the phone"}. But only the button is sent with JavaScript, as an <b>island</b>, because the other four parts never react to a click.`);
        first("It's here, and it looks finished. You press the train, and nothing happens yet: even for one wire, Nell has to come.", `The page is here, and it looks finished. A click on ${buy} does nothing yet: even for one button, some JavaScript has to come.`, [10, 11],
          "It's here, and it looks finished. But the train's wire isn't connected yet: even one wire needs Nell.", "The page is here, and it looks finished. But even one button needs its JavaScript, and that isn't here yet.");
      }

      // ---- Nell's way to you, and her work
      const tenth = Math.floor, plans = d => tenth((d - m.here) / run * 5 + 1e-6);
      const all = { q: { e: "Nell is here with five plans. Only the train needs a wire. How many plans does she have to go through?", c: "The JavaScript is here. Only the button reacts to a click. How many components does React have to run?" }, opts: [{ e: "Only the train's", c: "Only the button's" }, { e: "All five", c: "All five" }], a: 1,
        why: { e: "Where a wire belongs is only written in the plans. She can't know it before she has gone through them.", c: "Which part has a handler is only written in the components. React can't know it before it has run them." } };
      const less = { q: { e: "Nell has one plan now, not five. What does that make shorter?", c: "Only one part has JavaScript now, not five. What does that make shorter?" }, opts: [{ e: "Her way and her work", c: "The download and the run" }, { e: "Only her work", c: "Only the run" }, { e: "Nothing, she still has to come", c: "Nothing, it still has to load" }], a: 0,
        why: { e: "One plan and a few tools are a small load. And there is only one piece to check.", c: "One component is a small download. And there is only one component to run." } };
      const again = d => d < m.here ? put(d, [26, 28], `You press the train, and nothing happens. Nell is still on her way with ${isl ? "her plan" : "the plans"}, so the wire isn't connected.`, `The user clicks, and nothing happens. The JavaScript is still on its way, so there is no handler yet.`, isl && d === 2 ? less : null)
        : put(d, [26, 28], isl ? "You press the train, and nothing happens. Nell is working on it right now, but the wire isn't connected yet." : d === m.here ? "You press the train, and nothing happens. Nell is here, but she has only begun, and the train's plan is the last one." : `You press the train, and nothing happens. Nell has gone through ${plans(d)} of 5 plans, and the train's is the last one.`,
          isl ? "The user clicks, and nothing happens. The component is running right now, but the handler isn't attached yet." : d === m.here ? "The user clicks, and nothing happens. The JavaScript is here, but it has only begun, and the button is the last part." : `The user clicks, and nothing happens. React has run ${plans(d)} of 5 components, and the button's is the last one.`, isl && d === 2 ? less : d === m.here ? all : null);
      D.filter(d => d > m.html && d < W).forEach((d, i) => {
        if (d === at && !csr) return again(d);
        if (isl) return d < m.here ? put(d, [12, 13], "Nell is on her way. One plan and a few tools are a small load, so she only needs a fifth of the time.", "The JavaScript for one part is loading. It's a fifth of the code, so here it takes a fifth of the time.", less)
          : put(d, [12, 14, 15, 16], "Nell is here, and she goes straight to the train, because that's the only plan she has.", "The JavaScript is here, and only one component has to run: the button's.", d === 2 ? less : null);
        if (d < m.here) {
          if (csr) return i ? put(d, [13], "Your room is still empty. From the workshop, the railway would be here by now, but its train wouldn't move yet.", "The page is still blank. With SSR, it would be visible by now, but its button wouldn't work yet.")
            : put(d, [12, 13], "Nell is on her way with five plans, and with parts and tools for all of them. Until she is here, nothing can happen in your room.", "The JavaScript for all five parts is loading. Until it's here, the browser has nothing to build the page with.");
          if (way === "SSR") return i ? put(d, [13], `Nell brings five plans, one for each piece, and tools for all of them. That's a heavy load, so her way takes ${days(js)}.`, `It's the JavaScript for all five parts of the page. That's a lot to load, so the download takes ${js * 100} ms.`)
            : put(d, [12, 13], "The wire must go to the socket in your room, so Nell has to come and connect it. Her number was on a card in the box, so she could only set off when it was here.", "What a click should do is in the JavaScript, so that has to come too. Its address was in the HTML, so the download could only begin when that was here.");
          return i ? put(d, [13], `The shop is near, but Nell still has five plans and all her tools to carry. So her way takes ${days(js)} here too.`, `The CDN is near, but it's still the JavaScript for all five parts. So the download takes ${js * 100} ms here too.`)
            : put(d, [12, 13], "The card with Nell's number was in this box too. You got it sooner, so she could set off sooner.", "The address of the JavaScript was in this HTML too. It came sooner, so the download could begin sooner.");
        }
        if (csr) return d === m.here ? put(d, [14, 15, 16], "Nell is here, and she builds each piece by its plan. The door stays shut, because she only shows you finished work.", "The JavaScript is here, and React builds each part with its component. It shows them all together at the end, so the page stays blank for now.")
          : d < m.built ? put(d, [15, 16, 17], "House and tree are ready, behind the shut door. When a plan shows a wire, Nell connects it at once, because she's working on that piece anyway.", `${c("title")} and ${c("photo")} are ready, but not visible yet. When a component has a handler, React attaches it at once, because it's building that part anyway.`)
          : put(d, [19, 20], "All five pieces are built. But the colour you want isn't in Nell's plans, so she has to ask the workshop: two days, there and back.", "All five components have run. But the price isn't in the JavaScript, so the browser has to ask the server for it: 200 ms, there and back.");
        return d === m.here ? put(d, [14, 15, 16, 17], way === "SSR" ? "Nell starts with the house: does it look as it should, and does a wire belong there? She has to ask that for all five pieces, because only the plans know." : "Nell is here. Nothing on a railway from the shelf says where a wire belongs either, so she has to go through all five plans here too.",
          way === "SSR" ? `React starts with ${c("title")}: is it on the page as it should be, and does it have a handler? It has to check that for all five components, and this is called <b>hydration</b>.` : "The JavaScript is here. HTML from a CDN doesn't say which part has a handler either, so React has to run all five components to find out: that's <b>hydration</b>.", all)
          : put(d, [15, 16, 17], "House and tree look as they should, and no wire belongs there. So nothing changes, but checking them took time all the same.", `${c("title")} and ${c("photo")} look as they should, and they have no handler. So nothing changes on the page, but the phone had to work all the same.`);
      });

      // ---- the day on which it works
      const open = { q: { e: "The door opens, and you press the train at once. What happens?", c: "The page appears, and the user presses the buy button at once. What happens?" }, opts: [{ e: "It moves", c: "1 in the basket" }, { e: "Nothing, it only looks finished", c: "Nothing, it only looks finished" }], a: 0,
        why: { e: "Nell has connected the wire while she was building. So what you see works from the first moment.", c: "React has attached the handler while it was building the button. So what is visible works from the first moment." } };
      if (csr) put(W, [21, 26, 27, 28], "The door opens, and you see your railway for the first time. You press the train, and it moves at once.", "Now the page appears for the first time. And a click works at once: 1 in the basket.", open);
      else if (isl) put(W, [12, 13, 15, 16, 17, 18, 21], "Nell had little to carry and only one piece to check, so she's finished already. You press the train, and it moves.", "There was little to download and only one component to run, so the handler is there already. A click works: 1 in the basket.", W === 2 ? less : null);
      else put(W, [16, 17, 18, 21], "The last plan is the train's, and it shows a wire. Nell connects it, you press the train, and it moves.", "The last component is the button's, and it has a handler. React attaches it, and now a click works: 1 in the basket.");

      // ---- what follows from it
      const same = { q: { e: "What if Nell had built the whole railway in your room? How many plans would she have brought?", c: "What if the browser had built the whole page (CSR)? How much JavaScript would it have loaded?" }, opts: [{ e: "Five, as now", c: "As much as now" }, { e: "More than five", c: "Much more" }, { e: "Only the train's", c: "Only the button's" }], a: 0,
        why: { e: "She needs a plan for each piece, to build it or to check it. So the workshop saves you the empty room, not the waiting for Nell.", c: "The browser runs the same five components, to build the page or to check it. So the server saves the user the blank page, not the waiting for the JavaScript." } };
      const there = { q: { e: `From the workshop, the railway would have been here on day 4. Would the train have moved sooner too?`, c: `With SSR, the page would have been visible after 400 ms. Would the button have worked sooner too?` }, opts: [{ e: `Yes, ${days(W - 4)} sooner`, c: `Yes, ${(W - 4) * 100} ms sooner` }, { e: "No, not any sooner", c: "No, not any sooner" }], a: 1,
        why: { e: "The finished railway would have been here early. But before the train moves, Nell has to bring the same five plans and go through all of them.", c: "The finished HTML would have been here early. But before a click does something, the same JavaScript has to come, and all five components have to run." } };
      const still = { q: { e: `You saw the railway 3 days sooner than from the workshop. Once it was here, did you also wait less for the train?`, c: `The page was visible 300 ms sooner than with SSR. Is the gap between visible and working shorter too?` }, opts: [{ e: `No, ${days(gap)} in both cases`, c: `No, ${gap * 100} ms in both cases` }, { e: `Yes, only ${days(gap - 3)} instead of ${gap}`, c: `Yes, only ${(gap - 3) * 100} ms instead of ${gap * 100}` }], a: 0,
        why: { e: "From the shop or from the workshop, Nell has the same way and the same work. She sets off 3 days sooner, so she is finished 3 days sooner.", c: "With SSG or with SSR, the download and the run take the same time. They begin 300 ms sooner, so they end 300 ms sooner." } };
      const every = { q: { e: "What if each of the five pieces needed a wire? How many plans would Nell have to bring then?", c: "What if each of the five parts reacted to a click? How much JavaScript would have to come then?" }, opts: [{ e: "One, as now", c: "As much as now" }, { e: "None, the pieces are ready", c: "None, the HTML is ready" }, { e: "Five, one for each", c: "As much as with SSG" }], a: 2,
        why: { e: "Each piece with a wire needs its own plan. So this way saves most when only a few pieces have a wire.", c: "Each part that reacts needs its own code. So islands save most when only a few parts react." } };
      if (csr) add(null, { d: W, end: true }, `You had nothing to look at for ${days(W)}. But from the first moment, everything you saw worked: there was no gap.`, unit(`The page was blank for ${W * 100} ms. But from the first moment, everything on it worked: there was no gap.`), there);
      else if (way === "SSR") add(null, { d: W, end: true }, `You saw the railway on day 4, but the train only moved on day ${W}: for ${days(gap)}, it looked finished and wasn't.`, unit(`The page was visible after 400 ms, but the button only worked after ${W * 100} ms: for ${gap * 100} ms, it looked finished and wasn't.`), same);
      else if (!isl) add(null, { d: W, end: true }, `Everything came 3 days sooner than from the workshop. But the gap is the same, ${days(gap)}, because Nell had the same five plans to bring and to check.`, unit(`Everything came 300 ms sooner than with SSR. But the gap is the same, ${gap * 100} ms, because it's the same JavaScript.`), still);
      else add(null, { d: W, end: true }, `There is still a gap, but it's only ${days(gap)}. Nobody has hurried: the other four plans were never needed, so Nell left them at home.`, unit(`There is still a gap, but it's only ${gap * 100} ms. Nothing got faster: the code for the other four parts was never needed, so it wasn't sent.`), every);
      return [D.map(d => d >= W ? "1 in the basket" : "nothing happens"), [[m.html * 100, csr ? 0 : 5, []], [W * 100, 5, ["buy"]]]];
    },
    py: ({ way, js, run }) => `page = "${way}", ${js * 100}, ${run * 100}\nRESULT = [[click("buy", at, *page) for at in ${JSON.stringify(shown(way, js, run).map(d => d * 100))}], [[t, len(s), sorted(h)] for t, s, h in visit(*page)]]`,
    draw(s, { inp: n, code }) {
      const { way, js, run } = n, m = model(way, js, run), d = s.d, W = m.works, csr = way === "CSR", isl = way === "islands", vis = d >= m.seen, on = d >= W, N = [], E = [], M = [], P = (k, x, y, o) => N.push({ k, x, y, ...o }), H = (k, x, y) => P(k, x, y, { hide: true });
      // the four ways
      WAYS.forEach((w, i) => P("w" + w, 44 + i * 90.6, 19, { box: true, bw: 84, v: code ? w : NAME[w], cls: w === way ? "on" : "", ...w === way ? {} : { tap: "way:" + w, lbl: `${code ? w : NAME[w]}: ${code ? WHAT[w].c : WHAT[w].e}` } }));
      // your room, or the screen
      H("a", 144, 54); H("b", 355, 54); H("c", 355, 200); H("d", 144, 200);
      E.push({ a: "a", b: "b", v: code ? `The phone after ${d * 100} ms` : `Your room on day ${d}` }, { a: "b", b: "c" }, { a: "c", b: "d" }, { a: "d", b: "a" });
      // the workshop or the shop, and what is on its way between there and here
      const near = way === "SSG" || isl, busy = way === "SSR" && d >= 1 && d < 3, ask = csr && d >= m.built && d < W, back = d === 0 && !near || ask;
      P("from", 36, 76, { pic: code ? near ? "cloud" : "server" : near ? "shop" : "factory", pw: 42, v: code ? near ? "CDN" : "server" : near ? "toy shop" : "workshop", cls: busy || near && d === 0 ? "on" : "" });
      H("r0", 6, 158); H("r1", 138, 158); E.push({ k: "road", a: back ? "r1" : "r0", b: back ? "r0" : "r1", dir: true });
      const go = (k, x, pic, v, sub) => P(k, x, 137, { pic, pw: 38, v, sub }), plans = isl ? 1 : 5;
      if (d === 0 && !near) go("order", 92, "letter", code ? "request" : "your order");
      if (csr && (d === 1 || d === 2)) go("card", d === 1 ? 44 : 104, code ? "file" : "letter", code ? "HTML" : "card", code ? "empty" : "");
      if (way === "SSR" && d === 3) go("van", 62, code ? "file" : "truck", code ? "HTML" : "van", code ? "5 parts" : "5 pieces");
      if (d > m.html && d < m.here) go("nell", 34 + 76 * (d - m.html) / (m.here - m.html), code ? "code" : "worker", code ? "JavaScript" : "Nell", code ? plans === 1 ? "1 part" : "5 parts" : plans === 1 ? "1 plan" : "5 plans");
      if (ask) go("ask", 72, "letter", code ? "the price?" : "which colour?");
      // what is in the room
      const did = d < m.here ? 0 : on ? 5 : isl ? 0 : Math.min(5, Math.floor((d - m.here) / run * 5 + 1e-6)), here = d >= m.here, cls = i => isl ? "" : did > i ? "ok" : here && did === i ? "on" : "";
      if (!vis) P("none", 249, here ? 94 : 124, { box: true, bw: 132, v: code ? "a blank page" : here ? "The door is shut" : "still empty", cls: "wait" });
      else {
        (code ? PART : TOY).forEach((v, i) => P("p" + i, code ? 173 + i * 51 : [169, 214, 261, 317][i], 86, code ? { box: true, bw: 47, v, cls: cls(i) } : { pic: v, pw: 40, v, cls: cls(i) }));
        const T = !on && d !== n.at ? { tap: "try:" + d, lbl: code ? `buy: click it after ${d * 100} ms` : `the train: press it on day ${d}` } : {}, st = on ? "ok" : s.press ? "bad" : here && (isl || did === 4) ? "on" : "";
        if (code) { P("train", 200, 150, { box: true, bw: 56, v: "buy", sub: on ? "it works" : s.press ? "nothing happens" : "", cls: st, ...T }); P("cart", 284, 146, { pic: "cart", pw: 40, v: on ? "basket: 1" : "basket: 0" }); E.push({ k: "wire", a: "train", b: "cart", cls: on ? "ok" : "dim", dir: true }); if (on) M.push({ k: "add", a: "train", b: "cart", v: "+1" }); }
        else { H("t0", 152, 182); H("t1", 306, 182); E.push({ k: "track", a: "t0", b: "t1", cls: on ? "ok" : "" }); P("train", on ? 272 : 175, 158, { pic: "station", pw: 44, lab: on ? "left" : "right", v: "train", sub: on ? "it moves" : s.press ? "doesn't move" : "", cls: st, ...T }); }
      }
      if (here) P("nell", vis ? 332 : 249, vis ? 146 : 142, { pic: code ? "code" : "worker", pw: 40, v: code ? "JS" : "Nell", sub: on ? "" : isl ? "" : `${did} of 5` });
      // the ways that were tried, day by day
      const u = code ? 100 : 1, max = 4 + js + run + (js + run > 5 ? 3 : 2), lane = w => { const q = model(w, js, run), now = w === way && !s.end ? d : max, bar = (a, b, v, k) => now > a || now === a && k === "ok" ? [{ k: v, a: a * u, b: (k === "ok" ? max : Math.min(b, now)) * u, v, cls: k }] : [];
        return !n.seen.includes(w) ? [] : [...bar(0, q.seen, code ? "blank" : "empty", "dim"), ...bar(q.seen, q.works, code ? "visible" : "looks finished", ""), ...bar(q.works, max, code ? "works" : "moves", "ok")]; };
      const tried = WAYS.filter(w => n.seen.includes(w)), row = w => { const q = model(w, js, run), t = v => code ? String(v * 100) : "day " + v, g = one(q.works - q.seen); return { k: w, cls: w === way ? "on" : "", cells: [code ? w : NAME[w], t(q.seen), t(q.works), g ? code ? String(g * 100) : days(g) : "none", code ? { CSR: "browser", SSR: "per visit" }[w] || "once" : { CSR: "by Nell", SSR: "for you" }[w] || "for all"] }; };
      return [
        { t: "graph", h: 206, mw: 540, nodes: N, edges: E, msgs: M, alt: code ? "The strategies, the way from the server, and the screen of the phone" : "The four ways, the road from the workshop, and your room" },
        { t: "time", left: code ? 52 : 78, rh: 25, mw: 540, max: max * u, tick: (max > 12 ? 2 : 1) * (code ? 200 : 1), now: s.end ? null : d * u, lanes: WAYS.map(w => ({ n: code ? w : NAME[w], bars: lane(w) })), cap: code ? "Milliseconds, for each strategy you have tried" : "Day by day, for each way you have tried" },
        { t: "table", more: true, cap: code ? "The strategies you have tried (times in ms)" : "The ways you have tried", cols: code ? ["", "visible", "works", "gap", "built"] : ["", "seen", "it moves", "gap", "built"], rows: tried.map(row) },
        code && { t: "vars", more: true, cap: "What the browser has", items: [["t", d * 100], ["screen", vis ? "PAGE" : "[]"], ["handlers", on ? "{\"buy\": …}" : "{}", on ? "ok" : ""]] },
      ];
    },
    tap(key, s, n) { const [k, v] = key.split(":"); return { inp: k === "way" ? tidy({ ...n, way: v, at: -1 }) : { ...n, at: +v } }; },
    goals: [
      { n: { e: "Find the way in which you never see a train that doesn't move", c: "Find the strategy in which nobody ever sees a button that doesn't work" }, hint: { e: "Who only shows you the railway when all its wires are connected?", c: "Which strategy shows nothing until the JavaScript has run?" }, how: { e: "Nell builds it at your home, behind a shut door. She connects the wire while she's building, so you only see the train when it can move.", c: "With CSR, the browser builds the page with the JavaScript. The handler is attached on the way, so the button works as soon as it's visible." }, ok: x => x.inp.way === "CSR" && x.end, by: { inp: inp("CSR", 3, 2) } },
      { n: { e: "With five plans, Nell travels for 8 days and works for 7. Still, let the train move by day 4", c: "All the JavaScript takes 800 ms to download and 700 ms to run. Still, let the button work after 400 ms" }, hint: { e: "Her load makes her slow. Which pieces never need a wire?", c: "The amount of code makes it slow. Which parts never react to a click?" }, how: { e: "Nell only gets the train's plan. With a fifth of the load and the work, she needs 1.6 and 1.4 days. The railway is here on day 1: 1 + 1.6 + 1.4 = 4.", c: "Only the button has JavaScript. A fifth of the code takes 160 ms to download and 140 ms to run. The HTML is here after 100 ms: 400 ms in all." }, ok: x => x.inp.js === 8 && x.inp.run === 7 && model(x.inp.way, 8, 7).works <= 4 && x.end, by: { inp: inp("islands", 8, 7) } },
      { n: { e: "Press the train 9 days or more after you first saw it, when it still doesn't move", c: "Press the button 900 ms or more after it became visible, when it still doesn't work" }, hint: { e: "The gap is Nell's way plus her work. How can it get longer than 9 days?", c: "The gap is the download plus the run. How can it get longer than 900 ms?" }, how: { e: "Nell now travels for 8 days and works for 7. The railway is here on day 4, and the train moves on day 19. On day 15, you press it in vain.", c: "The download now takes 800 ms and the run 700 ms. The page is visible after 400 ms, and the button works after 1900 ms. A click after 1500 ms does nothing." }, ok: x => { const m = model(x.inp.way, x.inp.js, x.inp.run); return x.inp.way !== "CSR" && x.inp.at - m.seen >= 9 && x.inp.at < m.works; }, by: { inp: inp("SSR", 8, 7, ["SSR"], 15) } },
    ],
    think: [
      "Ask <b>two questions</b> about everything you build: when can people see it, and when can they use it? A good answer to the first one says nothing about the second.",
      "Is a page the same for everybody? Then build it once (SSG, or ISR if it changes now and then). What depends on the person or the moment is built for each visit (SSR) or in the browser (CSR).",
      "Behind a login, CSR is often good enough: no search engine looks there, and a slow start matters less when people stay for a long time.",
      "Count the parts that really react to something. Only those need JavaScript in the browser, like the one piece here that needs a wire.",
    ],
    life: [
      "In a new flat, the light switches are on the wall, but the electrician hasn't connected them yet.",
      "A shop has its lights on and the door is closed: you can look, but you can't buy anything yet.",
      "A TV shows a picture at once, but doesn't react to the remote control for the first few seconds.",
      "On a slow phone, you press a menu button on a page and nothing happens. A few seconds later the same button works.",
    ],
    map: [["the railway stands in your room", "the HTML is on the screen"], ["the train moves when you press it", "the button has its click handler"], ["Nell with her plans", "the JavaScript with the components"], ["Nell compares each piece with its plan", "hydration"], ["the workshop builds it for you", "SSR: HTML for each request"], ["the shelf in the toy shop", "SSG: HTML built once, on a CDN"], ["only a card with Nell's number", "CSR: an empty div and a script"], ["a plan for the train only", "an island"]],
    limit: "The times are invented: one day stands for 100 ms. CSR and SSR work at exactly the same moment only because the server's work and the late question for the price take equally long here; on a real page, either of them can be ahead. With CSR, you usually see a spinner, not an empty page. A real island often needs code of its framework too, so it's rarely exactly a fifth. Links and simple forms work without JavaScript, and some frameworks bring a page to life part by part or repeat early clicks.",
  });
})();
// ==== web.oauth ====
// OAuth: an app needs a way into your drive, but not your password. The learner picks what an attacker does with the code on its way through the browser, and switches PKCE and state on or off: who ends up with a token, and for whose drive?
(() => {
  const C = t => `<code>${t}</code>`, opt = (...L) => L.map(([e, c]) => ({ e, c: c === undefined ? e : c }));
  const TRICK = { none: ["looks away", "does nothing"], copy: ["reads along", "copies codes"], swap: ["swaps slips", "sends his code"] }, NEXT = { none: "copy", copy: "swap", swap: "copy" };
  const DIGEST = { "fir-7": "ea0e0a", his: "73c9c9", "a guess": "5bd3da" };   // sha256(...)[:6]; the comparison with Python checks them
  // how it ends: "right" (only Zita gets your key), "gone" (the stranger has it), "wrong" (Zita has a key to his skis), "nobody"
  const ending = ({ trick, half, word }) => trick === "none" ? "right" : trick === "copy" ? (half ? "right" : "gone") : half || word ? "nobody" : "wrong";
  const CODE = ({ trick, half, word }) => {
    const more = (a, b) => (half ? ", " + a : "") + (word ? ", " + b : ""), ask = half ? "token(code, verifier)" : "token(code)", back = word ? "code, back" : "code";
    return `${half ? "from hashlib import sha256\n\n" : ""}SCOPE = "files"                # your files, not your mail
codes = {}                     # the auth server's notes
${half ? `
def digest(secret):            # nobody can turn this back
    return sha256(secret.encode()).hexdigest()[:6]
` : ""}
def authorize(user${more("challenge", "state")}):  # log in, say yes
    code = str(41 + 17 * len(codes))   # random in real life
    codes[code] = user${half ? ", challenge" : ""}
    return code${word ? ", state         " : "                "}# back through the browser

def token(code${half ? ", verifier" : ""}):  # called without the browser
    if code not in codes:
        return "no: unknown or used"
    user${half ? ", challenge" : ""} = codes[code]
${half ? `    if digest(verifier) != challenge:
        return "no: wrong verifier"
` : ""}    del codes[code]            # a code works once
    return f"{SCOPE} of {user}"

def connect():                 # you press Connect in the app
    got = {}                   # who gets which token
${half ? `    verifier = "fir-7"         # random, stays in the app\n` : ""}${word ? `    state = "fox"              # random, for this browser\n` : ""}    ${back} = authorize("you"${more("digest(verifier)", "state")})
${trick === "copy" ? `    # the attacker is faster than the app
    got["attacker"] = token(code${half ? `, "a guess"` : ""})
` : trick === "swap" ? `    # the attacker slips you a code of his own
    ${back} = authorize("attacker"${more(`digest("his")`, `"owl"`)})
` : ""}${word ? `    if back != state:
        got["app"] = "no: not my state"
    else:
        got["app"] = ${ask}
` : `    got["app"] = ${ask}
`}    return got`;
  };

  PLAY({
    id: "web.oauth",
    name: inp => ({ gone: { e: "You kept your key. Why are your skis gone?", c: "You kept your password. Who else is in your drive?" }, wrong: { e: "You kept your key. Why are the wrong skis repaired?", c: "You kept your password. Why does he get your letters?" }, nobody: { e: "You kept your key. Who notices the wrong slip?", c: "You kept your password. Who notices the wrong code?" }, right: { e: "You kept your key. How does Zita get at your skis?", c: "You kept your password. How does the app get in?" } })[ending(inp)],
    aim: { e: "See how somebody can do a job for you without ever getting your own key.", c: "See how an app gets into your drive without your password, and what protects the code." },
    story: { e: "Zita repairs your skis tonight. She needs a key to your ski cupboard, but not your own key, because that also opens your room.", c: "An app wants to save your letters in your cloud drive. It needs a way in, but not your password, because that opens everything." },
    link: { e: "Zita is the app, the front desk is the login service, and your own key is your password. The key she gets is the access token: only for the skis, and only until tomorrow.", c: "You type your password only at the auth server. It sends a code through the browser, and the app swaps it for a token with a scope and an end." },
    task: { e: "Find out how the key gets from the desk to Zita, and who could take it on the way.", c: "Find out how the token gets from the auth server to the app, and who could take it on the way." },
    press: { e: "Press the stranger to change his trick. Press the torn card or the secret word to use it or not.", c: "Press the attacker to change the attack. Press PKCE or state to switch it on or off." },
    watch: { e: "Who brings the number to the front desk, and what else the desk wants to see.", c: "Who sends the code to the auth server, and what else it wants to see." },
    got: { e: "Nobody got your own key. The number went through a full hall, so it has to be worth nothing by itself. With the torn card, only Zita can use it. And her secret word shows her if a slip is the answer to her own note.", c: "The app never saw your password. The code went through the browser, so it has to be worth nothing by itself. With PKCE, only the app that asked can use it. And state shows the app if a code answers its own question." },
    quiz: { q: { e: "Zita checks her secret word on every slip, but she never uses a torn card. Which trick still works?", c: "An app checks state, but it doesn't use PKCE and has no secret. Which attack still works?" },
      opts: opt(["Reading the number and being first at the desk", "Reading the code and sending it to token() first"], ["Giving you a slip for other skis", "Giving you a code for another account"], ["Neither of them, the word is enough", "Neither of them, state is enough"]), a: 0,
      why: { e: "The word only tells Zita that a slip is the answer to her note. A stranger with the number doesn't go to Zita at all, he goes straight to the desk.", c: "The state is only checked by the app. An attacker with the code doesn't go to the app at all, he goes straight to the auth server." } },
    start: { trick: "none", half: false, word: false },
    turn: { inp: { trick: "copy", half: false, word: false }, e: "The same evening, but a stranger in the hall reads the number on your slip. Who gets the key now?", c: "The same login, but an attacker reads the code in the browser. Who gets the token now?" },
    inputs: [
      { k: "trick", n: { e: "The stranger in the hall", c: "The attacker" }, t: "pick", opts: Object.keys(TRICK).map(k => [k, { e: TRICK[k][0], c: TRICK[k][1] }]) },
      { k: "half", n: { e: "A torn card", c: "PKCE" }, t: "pick", opts: [[false, { e: "no", c: "off" }], [true, { e: "yes", c: "on" }]] },
      { k: "word", n: { e: "A secret word", c: "state" }, t: "pick", opts: [[false, { e: "no", c: "off" }], [true, { e: "yes", c: "on" }]] },
    ],
    tries: [
      { n: { e: "He swaps your slip for his", c: "He sends you a code of his own" }, inp: { trick: "swap", half: false, word: false } },
      { n: { e: "He reads the number, but there's a secret word", c: "He copies the code, but state is on" }, inp: { trick: "copy", half: false, word: true } },
      { n: { e: "Card and word, and nobody tries a trick", c: "PKCE and state, and no attack" }, inp: { trick: "none", half: true, word: true } },
    ],
    random: r => ({ trick: ["copy", "swap", "copy", "swap", "none"][Math.floor(r() * 5)], half: r() < .5, word: r() < .5 }),
    hint: { e: "Press the stranger, the torn card or the secret word in the picture. On the last step, you see at once how it ends then.", c: "Press the attacker, PKCE or state in the picture. On the last step, you see at once how it ends then." },
    code: CODE,
    run(inp, add) {
      const { trick, half, word } = inp, src = CODE(inp).split("\n"), at = (t, k = 0) => src.map((l, i) => l.includes(t) ? i + 1 : 0).filter(Boolean)[k];
      const codes = {}, got = {}, s = { at: "start", slip: null, zita: "", key: null, book: [], skis: { you: "old", his: "old" }, msgs: [], n: 1, end: false };
      const authorize = (user, secret, w) => { const code = String(41 + 17 * Object.keys(codes).length); codes[code] = half ? [user, DIGEST[secret]] : user; s.book.push({ n: code, user, used: false }); return [code, w]; };
      const token = (code, secret) => { if (!(code in codes)) return "no: unknown or used"; const [user, challenge] = [codes[code]].flat(); if (half && DIGEST[secret] !== challenge) return "no: wrong verifier"; delete codes[code]; s.book.find(b => b.n === code).used = true; return "files of " + user; };
      // the lines that run
      const AUTH = [at("code = str("), at("codes[code] = user"), at("return code")], TOKEN = r => [at("if code not in"), ...(r.includes("unknown") ? [at("unknown or used")] : [at("= codes[code]"), ...(half ? [at("if digest(")] : []), ...(r.includes("verifier") ? [at("wrong verifier")] : [at("del codes[code]"), at("return f")])])];
      const go = (on, ...msgs) => { s.at = on; s.msgs = msgs.map(([a, b, e, c, cls, stop]) => ({ k: "m" + s.n++, a, b, v: { e, c: c || e }, cls, stop: stop || .55 })); }, on = n => word ? `${n}, ${n === "41" ? "fox" : "owl"}` : n;

      add(null, s, "The hotel's front desk has a second key to every ski cupboard. It only gives one out if you ask for it yourself. So you go there, and Zita stays in her workshop.",
        "The drive has an auth server, which hands out tokens. It only does that if you say so yourself. So the app sends your browser there, and waits.");
      if (half) {
        go("card"); s.zita = { e: "has half a card", c: "has the verifier" };
        add([at('verifier = "fir')], s, "Zita tears a card in two. One half is for the front desk, and you take it along. She keeps the other half, and nobody can make one that fits this torn edge.",
          `The app makes up a random ${C("verifier")} and keeps it. Only its digest goes with you, as the ${C("challenge")}. Nobody can work out the verifier from that.`);
      }
      if (word) {
        go("word");
        add([at('state = "fox"')], s, "Zita writes a secret word on a note for you: \"fox\". The desk will copy it onto your slip. Then she can see if a slip is the answer to her own note.",
          `The app makes up a random ${C("state")}, ${C('"fox"')}, and remembers it for this browser. It comes back with the code. Then the app can see if that's the answer to its own question.`);
      }
      go("note", ["zita", "you", half ? "note + half card" : "note", half ? "scope + challenge" : "scope: files"]);
      add([at('authorize("you"')], s, "You take Zita's note to the desk: \"A key to the ski cupboard, please, until tomorrow.\" She doesn't ask for more, because she doesn't need more.",
        `The app sends your browser to the auth server. The address says who is asking, and for what: the scope ${C("files")}. The app doesn't ask for more, because it doesn't need more.`);
      go("yes", ["you", "desk", "yes!", "log in, yes"]);
      add(null, s, "The desk knows your face, so it knows which cupboard is yours. \"Only the skis, and only until tomorrow?\" You say yes. Zita doesn't have to be there.",
        "You log in on the auth server's own page, so the app never sees your password. \"May this app use your files?\" You say yes.");

      // the number: through the hall
      let slip = authorize("you", "fir-7", "fox"); s.slip = on(slip[0]); go("slip", ["desk", "you", s.slip]);
      add(AUTH, s, `The desk notes in its book that ${slip[0]} stands for a key to your skis${half ? ", and puts the half card next to it" : ""}. You only get the number, because a key could get stolen in the full hall.`,
        `The auth server notes ${C(slip[0])} in ${C("codes")}${half ? `, with the ${C("challenge")} next to it` : ""}. It sends the browser back to the app with only the code, because others could see a token on the way.`,
        { q: { e: "You've said yes. The desk could give you Zita's key right now. Why do you only get a slip with a number?", c: "You've said yes. The auth server could send the token right now. Why does your browser only get a code?" }, opts: opt(["The key has to be made first", "The token isn't ready yet"], ["In the full hall, a key could get stolen", "Others can see what goes through the browser"], ["The desk doesn't quite trust you", "The browser can't store a token"]), a: 1,
          why: { e: "Whoever has the key can use it at once. A number can be made worth nothing in the wrong hands.", c: "Whoever has the token can use it at once. A code can be made worth nothing in the wrong hands." } });
      if (trick === "none") {
        go("hall");
        add(null, s, "You walk back through the full hall. Nobody looks at your slip this time. But nobody can promise you that.", "The browser opens the app's address, with the code in it. Nobody else reads it this time. But nobody can promise you that.");
      } else if (trick === "copy") {
        go("hall", ["you", "he", slip[0], "", "bad", .5]);
        add(null, s, "In the full hall, a stranger reads the number on your slip. You don't notice it, because you still have the slip in your hand.",
          "The code is part of an address, so it can end up in the history and in logs. On a phone, another app can even catch it. That's how an attacker has read it, and you don't notice.");
        got.attacker = token(slip[0], "a guess"); const ok = got.attacker.startsWith("files"); if (ok) s.key = "he";
        go("race", ["desk", "he", ok ? "your key" : "no", ok ? "your token" : "no", ok ? "bad" : "", .45]);
        add([at('got["attacker"]'), ...TOKEN(got.attacker)], s, ok ? `The number is right, and the desk has never seen Zita. So it gives him a key to your skis, and crosses out ${slip[0]}.` : `The desk wants the other half of the card too. He doesn't have it, because it was never in the hall. So he gets nothing, and the desk keeps ${slip[0]} for Zita.`,
          ok ? "The code is right, and the auth server can't tell who is calling. So the attacker gets a token for your files, and the code is deleted." : `The auth server wants the ${C("verifier")} too, and that never went through the browser. The digest of his guess isn't the ${C("challenge")}, so he gets nothing. This server keeps the code for the app.`,
          { q: { e: `The stranger is at the desk before Zita, and says "${slip[0]}". What does he get?`, c: "The attacker sends the code to token() before the app does. What does he get?" }, opts: opt(["A key to your skis", "A token for your files"], ["Nothing, because he isn't you", "Nothing, because he isn't logged in as you"], ["Nothing, because he needs more than the number", "Nothing, because he needs more than the code"]), a: ok ? 0 : 2,
            why: ok ? { e: "The desk doesn't know what Zita looks like. For all it knows, he comes from her workshop.", c: "This app has no secret of its own that the auth server could ask for. For all it knows, this call comes from the app." } : { e: "Everybody in the hall could read the number. But Zita's half of the card was never there, and the number is worth nothing without it.", c: "The code went through the browser. But the verifier never did, and the code is worth nothing without it." } });
      } else {
        slip = authorize("attacker", "his", "owl"); s.slip = on(slip[0]); go("hall", ["he", "you", slip[0], "", "bad", .5]);
        add([at('authorize("attacker"'), ...AUTH], s, `A stranger wants his own skis repaired, and he wants you to pay. He already has a slip from the desk: ${slip[0]}, for his cupboard. He bumps into you, and now you're holding his slip.`,
          `An attacker wants to read your letters. He has logged in himself and has a code: ${C(slip[0])}, for his own drive. He gets your browser to open the app's address with his code in it.`);
      }

      // Zita looks at the slip
      const mine = trick !== "swap", bad = word && !mine; go("give", ["you", "zita", s.slip, "", bad ? "bad" : ""]);
      add(word ? [at("if back != state"), ...(bad ? [at("not my state")] : [])] : null, s,
        bad ? "Zita looks for her word. But this slip says \"owl\", not \"fox\", so it isn't the answer to her note. She throws it away." : word ? "Zita looks for her word. This slip says \"fox\", so it's the answer to her own note." : mine ? "There's only a number on the slip, so Zita can't tell if it's the right one. This time it is." : "There's only a number on the slip, so Zita can't tell that it's the wrong one. And you can't either.",
        bad ? `The app compares the ${C("state")}. It gets ${C('"owl"')}, not ${C('"fox"')}, so this isn't the answer to its own question. It throws the code away.` : word ? `The app compares the ${C("state")}. It gets ${C('"fox"')} back, so this is the answer to its own question.` : mine ? "The app only gets a code, so it can't tell if it's the right one. This time it is." : "The app only gets a code, so it can't tell that it's the wrong one. And you can't either.",
        mine ? null : { q: { e: `You give Zita the slip with ${slip[0]}, and you don't know that it's the wrong one. How can she notice it?`, c: `Your browser brings the code ${slip[0]} to the app. How can the app notice that it's the wrong one?` }, opts: opt(["By the number, because she waits for 41", "By the code, because it waits for 41"], ["By a word on the slip that isn't hers", "By a state that isn't its own"], ["Nothing on the slip tells her", "Nothing in the address tells it"]), a: word ? 1 : 2,
          why: word ? { e: "The desk makes up the numbers, so Zita doesn't know them. But she knows what she wrote on your note.", c: "The auth server makes up the codes, so the app doesn't know them. But it knows the state that it made up for your browser." } : { e: "The desk makes up the numbers, so Zita doesn't know which one should come. And there's nothing else on the slip.", c: "The auth server makes up the codes, so the app doesn't know which one should come. And nothing else comes with it." } });
      if (bad) { got.app = "no: not my state"; s.slip = null; }

      // Zita at the desk herself
      else {
        got.app = token(slip[0], "fir-7"); const r = got.app, ok = r.startsWith("files"); s.slip = null; if (ok) { s.key = mine ? "zita" : "wrong"; s.zita = mine ? { e: "has a key", c: "has a token" } : { e: "has a key", c: "has a token" }; }
        go("desk", ["zita", "desk", half ? slip[0] + " + half" : slip[0], half ? slip[0] + ", verifier" : `token(${slip[0]})`, "", .28], ["desk", "zita", ok ? "a key" : "no", ok ? "a token" : "no", ok && mine ? "ok" : "bad", .22]);
        const only = [": only to your ski cupboard, only until tomorrow.", `: only for ${C("files")}, only for a while.`];
        add([at('got["app"] = token'), ...TOKEN(r)], s,
          r.includes("unknown") ? `The number is right, but each number works only once, and ${slip[0]} is crossed out. So there's no key for Zita. Now everybody knows that something is wrong, but it's too late.`
            : r.includes("verifier") ? `${slip[0]} is in the book, but the half next to it comes from another card. Zita's half doesn't fit, so there's no key for her.`
            : mine ? `Zita takes the back stairs, so nothing goes through the hall. ${half ? "The two halves of the card fit, so she gets a key" : `${slip[0]} is in the book, so she gets a key`}${only[0]}` : `${slip[0]} is in the book, so Zita gets a key: to the stranger's skis. The desk can't know that she wanted yours.`,
          r.includes("unknown") ? `The code is right, but each code works only once, and ${C(slip[0])} isn't in ${C("codes")} any more. So there's no token for the app. Now it's clear that something is wrong, but it's too late.`
            : r.includes("verifier") ? `${C(slip[0])} is in ${C("codes")}, but the ${C("challenge")} next to it was made from another ${C("verifier")}. The app's own doesn't fit, so there's no token.`
            : mine ? `The app calls ${C("token()")} itself, so nothing goes through the browser. ${half ? `The digest of its ${C("verifier")} is the ${C("challenge")}, so it gets a token` : `${C(slip[0])} is in ${C("codes")}, so it gets a token`}${only[1]}` : `${C(slip[0])} is in ${C("codes")}, so the app gets a token: for the attacker's files. The auth server can't know that the app wanted yours.`,
          ok && mine ? null : mine ? { q: { e: "Now Zita comes to the desk, with the right number. What does she get?", c: "Now the app sends the code, and it's the right one. What does it get?" }, opts: opt(["A key too, because the number is right", "A token too, because the code is right"], ["Nothing, because the number has been used", "Nothing, because the code has been used"], ["The key that the stranger has to give back", "The token, which is taken from the attacker"]), a: 1, why: { e: "One number, one key. That's also how the trick comes to light: the right person has the right number, and gets nothing.", c: "One code, one token. That's also how the attack comes to light: the right app has the right code, and gets nothing." } }
            : { q: { e: `Zita takes ${slip[0]} to the desk. What does she get?`, c: `The app sends the code ${slip[0]} to token(). What does it get?` }, opts: opt(["A key to your skis", "A token for your files"], ["A key to the stranger's skis", "A token for the attacker's files"], ["Nothing", "Nothing"]), a: half ? 2 : 1, why: half ? { e: "The desk wants half a card from everybody, so the stranger's half is next to his number. Zita has the half that belongs to you.", c: "The auth server wants a challenge from everybody, so the attacker's is next to his code. The app has the verifier that belongs to your browser." } : { e: "It's a good number: the stranger fetched it himself, for his own cupboard. So the desk has no reason to say no.", c: "It's a valid code: the attacker logged in himself, for his own drive. So the auth server has no reason to say no." } });
      }

      // the next morning
      const E = ending(inp); go("morning"); if (E === "right") s.skis.you = "good"; if (E === "gone") s.skis.you = "gone"; if (E === "wrong") s.skis.his = "good";
      const M = {
        right: ["In the morning, your skis are like new. Zita was only at your ski cupboard, and today her key stops working.", "The app saves your letters in your drive. It can't read your mail, and after a while its token stops working."],
        gone: ["In the morning, your skis are gone. You still have your own key, and nobody ever asked you for it.", "The attacker reads every file in your drive. He never saw your password, and he didn't need it."],
        wrong: ["In the morning, the stranger's skis are like new, and you've paid for it. Yours are still broken.", "The app saves your letters in the attacker's drive, and he reads them all. Your own drive gets nothing."],
        nobody: ["In the morning, your skis are still broken, and you have to fetch a new slip. But nobody has a key to the wrong skis.", "Nothing is saved, and you have to log in once more. But nobody has a token for the wrong drive."],
      }[E];
      add(null, s, M[0], M[1], E === "right" ? { q: { e: "Zita has a key now. Could she get into your room with it?", c: "The app has a token now. Could it read your mail with it?" }, opts: opt(["Yes, because you said yes to her", "Yes, because you said yes to the app"], ["No, it only opens your ski cupboard", "No, it only opens your files"], ["Only while you're out", "Only while you're logged in"]), a: 1, why: { e: "You only said yes to the skis, so that's all this key opens. With your own key, she could have gone into your room as well.", c: "You only said yes to the scope files, so that's all this token opens. With your password, the app could have read everything." } } : null);

      // what to look at, and what to try next
      go("end"); s.end = true;
      const idea = half && word ? ["these two ideas", "PKCE and state"] : half ? ["the torn card", "PKCE"] : ["the secret word", "state"];
      const N = trick === "none" ? half || word ? [`All went well. But would ${idea[0]} help if the stranger tried a trick? Today, nobody can tell.`, `All went well. But would ${idea[1]} help if somebody attacked? Today, nobody can tell.`] : ["All went well, and Zita never saw your own key. But it only went well because nobody in the hall looked at your slip.", "All went well, and the app never saw your password. But it only went well because nobody read the code on its way."]
        : trick === "copy" ? half ? ["The stranger knew the number, and it was worth nothing to him. Only Zita has the other half of the card.", "The attacker knew the code, and it was worth nothing to him. Only the app has the verifier."]
          : word ? ["The secret word didn't help. The stranger never went to Zita, he took the number straight to the desk.", `${C("state")} didn't help. The attacker never went to the app, he took the code straight to the auth server.`]
          : ["The number was enough, and the whole hall could read it. The desk would also have to see something that was never in the hall.", "The code was enough, and it went through the browser. The auth server would also have to see something that never went through it."]
        : word ? half ? ["Zita noticed it by her word. The torn card would have stopped it too, but only at the desk.", `The app noticed it by its ${C("state")}. PKCE would have stopped it too, but only at the auth server.`]
            : ["Zita noticed it by her word, before she even went to the desk. So nobody gets a key to the wrong skis.", `The app noticed it by its ${C("state")}, before it even asked the auth server. So nobody gets a token for the wrong drive.`]
          : half ? ["The torn card stopped this trick too, because this desk is strict: it wants half a card from everybody. If Zita isn't sure of that at another hotel, she needs the secret word as well.", `PKCE stopped this attack too, because this auth server is strict: it wants a ${C("challenge")} for every code. If an app isn't sure of that, it must check ${C("state")} as well.`]
          : ["The stranger stole nothing: he gave you something. And nothing on the slip could tell Zita that it wasn't the answer to her own note.", `The attacker stole nothing: he gave you something. And nothing could tell the app that this code wasn't the answer to its own question.`];
      add(null, s, N[0], N[1]);
      return [got, codes];
    },
    draw(s, { inp: { trick, half, word }, code }) {
      const v = x => x && typeof x === "object" ? (code ? x.c : x.e) : x, on = (...L) => L.includes(s.at) ? "on" : "", his = trick === "swap", k = code ? 1 : 0;
      const STATE = { you: { old: ["broken", "your files"], good: ["like new", "+ letters"], gone: ["gone!", "read by him"] }, his: { old: ["broken", "his files"], good: ["like new", "+ your letters"] } };
      const nodes = [
        { k: "you", x: 134, y: 40, pw: 50, pic: code ? "browser" : "person", lab: "left", v: code ? "your browser" : "You", sub: s.slip ? (code ? "code " : "slip ") + s.slip : code ? "no code" : "keep your key", cls: on("yes", "hall") },
        { k: "he", x: 238, y: 40, pw: 50, pic: trick === "none" ? "man" : "thief", lab: "right", v: code ? "attacker" : "a stranger", sub: s.key === "he" ? (code ? "has your token" : "has your key") : TRICK[trick][k], cls: s.key === "he" ? "bad" : on("race"), tap: "trick", lbl: code ? `The attacker ${TRICK[trick][1]}. Press to change the attack` : `A stranger ${TRICK[trick][0]}. Press to change his trick` },
        { k: "zita", x: 46, y: 126, pw: 50, pic: code ? "phone" : "woman", v: code ? "the app" : "Zita", sub: v(s.zita) || (code ? "saves letters" : "repairs skis"), cls: on("card", "word", "note", "give", "desk") },
        { k: "desk", x: 314, y: 126, pw: 50, pic: code ? "server" : "counter", v: code ? "auth server" : "front desk", sub: code ? "login page" : "knows your face", cls: on("slip", "race") },
        { k: "half", x: 54, y: 214, box: true, bw: 102, v: code ? `PKCE: ${half ? "on" : "off"}` : `Torn card: ${half ? "yes" : "no"}`, cls: half ? "ok" : "", tap: "half", lbl: code ? `PKCE is ${half ? "on" : "off"}. Press to switch it ${half ? "off" : "on"}` : half ? "Zita uses a torn card. Press to leave it out" : "Zita uses no torn card. Press to use one" },
        { k: "word", x: 180, y: 214, box: true, bw: 114, v: code ? `state: ${word ? "on" : "off"}` : `Secret word: ${word ? "yes" : "no"}`, cls: word ? "ok" : "", tap: "word", lbl: code ? `state is ${word ? "on" : "off"}. Press to switch it ${word ? "off" : "on"}` : word ? "Zita uses a secret word. Press to leave it out" : "Zita uses no secret word. Press to use one" },
        { k: "mine", x: his ? 266 : 304, y: 210, pw: 38, pic: code ? "folder" : "skis", v: code ? "your drive" : "your skis", sub: STATE.you[s.skis.you][k], cls: { old: "", good: "ok", gone: "bad" }[s.skis.you] },
        ...(his ? [{ k: "his", x: 334, y: 210, pw: 38, pic: code ? "folder" : "skis", v: code ? "his drive" : "his skis", sub: STATE.his[s.skis.his][k], cls: s.skis.his === "good" ? "bad" : "" }] : []),
      ];
      const rows = (his ? ["41", "58"] : ["41"]).map(n => { const b = s.book.find(x => x.n === n), me = n === "41"; return { k: n, cells: [b ? n : "\u00a0", b ? (code ? b.user : me ? "your skis" : "his skis") : "", ...(half ? [b ? (code ? DIGEST[me ? "fir-7" : "his"] : me ? "from Zita" : "another one") : ""] : []), b ? (b.used ? "yes" : "no") : ""], cls: b && b.used ? "dim" : "" }; });
      return [
        { t: "graph", h: 264, mw: 480, alt: code ? "The app, your browser, the auth server and an attacker" : "Zita, you, the front desk and a stranger in the hall", nodes, edges: [{ a: "zita", b: "you" }, { a: "you", b: "desk" }, { a: "zita", b: "desk", cls: "dim", v: s.at === "desk" ? undefined : code ? "direct call" : "back stairs" }, ...(trick === "none" ? [] : [{ a: "he", b: "you", cls: "dim" }]), ...(trick === "copy" ? [{ a: "he", b: "desk", cls: "dim" }] : [])], msgs: s.msgs.map(m => ({ ...m, v: v(m.v) })) },
        { t: "table", k: "book", cap: code ? "codes: what the auth server remembers" : "The book at the front desk", cols: code ? ["code", "user", ...(half ? ["challenge"] : []), "used"] : ["Number", "Key to", ...(half ? ["Half a card"] : []), "Used"], rows },
      ];
    },
    tap(k, s, inp) { if (k === "trick") inp.trick = NEXT[inp.trick]; else if (k === "half") inp.half = !inp.half; else inp.word = !inp.word; return { inp }; },
    goals: [
      { n: { e: "The stranger reads the number, and still only Zita gets a key", c: "The attacker copies the code, and still only the app gets a token" }, hint: { e: "What does the desk need to see that was never in the full hall?", c: "What does the auth server need to see that never went through the browser?" }, how: { e: "The desk now wants the other half of a torn card. Zita has kept it in her workshop, so the number alone is worth nothing to the stranger.", c: "PKCE is on. The auth server wants the verifier, which never left the app, so the code alone is worth nothing to the attacker." }, ok: x => x.end && x.inp.trick === "copy" && x.inp.half, by: { inp: { trick: "copy", half: true, word: false } } },
      { n: { e: "The stranger swaps the slips, and Zita notices it before she goes to the desk", c: "The attacker sends you his own code, and the app notices it before it asks the auth server" }, hint: { e: "What could tell Zita that a slip is the answer to her own note?", c: "What could tell the app that a code is the answer to its own question?" }, how: { e: "Zita has written \"fox\" on your note. The stranger's slip says \"owl\", so she sees at once that it isn't hers, and throws it away.", c: "state is on. The app sent \"fox\", but the attacker's code comes with \"owl\". So the app throws it away and never asks the auth server." }, ok: x => x.end && x.inp.trick === "swap" && x.inp.word, by: { inp: { trick: "swap", half: false, word: true } } },
      { n: { e: "One idea alone stops both tricks. Use only that one against the swapped slip", c: "One protection alone stops both attacks. Use only that one against the attacker's own code" }, hint: { e: "One of the two is checked at the desk, whoever comes with the number. Which one?", c: "One of the two is checked by the auth server, whoever sends the code. Which one?" }, how: { e: "Only the torn card is used. Next to the stranger's number lies half of another card. Zita's half doesn't fit, so she gets no wrong key.", c: "Only PKCE is on. The attacker's code belongs to another challenge. The app's verifier doesn't fit it, so there's no wrong token." }, ok: x => x.end && x.inp.trick === "swap" && x.inp.half && !x.inp.word, by: { inp: { trick: "swap", half: true, word: false } } },
    ],
    think: ["Ask of every value: who can see it on its way? What goes through the browser must be <b>worth nothing by itself</b>.", "Two ends, two questions. PKCE lets the auth server ask: is this the app that started it? <code>state</code> lets the app ask: is this the answer to what I started?", "Ask for the smallest scope, and let tokens expire soon. Then a stolen token opens little, and not for long.", "A token says what an app may do, not who you are. To log somebody in, the app needs an ID token too: that's OpenID Connect."],
    life: ["\"Sign in with …\" and \"Connect your calendar\" work like this. Look at the address: the login page belongs to the other company, not to the app.", "In a cloakroom, the number is enough to get a coat. So you don't show your ticket around.", "A parcel shop wants the number of the parcel and also your ID card. Anybody could have found the number."],
    map: [["Your own key, which opens everything", "Your password"], ["Zita, who only needs the skis", "The app: OAuth calls it the client"], ["The front desk, which knows your face", "The authorization server: you log in there, not in the app"], ["Only the skis, only until tomorrow", "The scope <code>files</code>, and a token that expires"], ["The number that you carry through the full hall", "The authorization code, which goes through your browser and works once"], ["The key that Zita gets at the desk", "The access token from <code>token()</code>"], ["One half of the card at the desk, the other with Zita", "PKCE: the <code>challenge</code> and the <code>verifier</code>"], ["The secret word on the note and on the slip", "<code>state</code>"]],
    limit: "Nobody swaps slips on the web: the attacker gets you to open a link with his code in it, and he never sees yours. This app has no secret of its own, like most phone apps. An app with a server also shows the auth server a client secret. Real PKCE uses the whole digest. Real codes are random and only good for a short time, and they're only sent to addresses that the app has registered. If a code comes twice, the auth server should also take back the token from the first time. Some auth servers delete a code after the first wrong try: then the app gets nothing either, and you log in once more.",
    py: () => "[connect(), codes]",
  });
})();
// ==== web.websockets ====
// WebSockets: four users, each with one open line to one of two servers. The learner sends messages, breaks lines and lets the servers talk to each other, and sees who has got which message.
(() => {
  const C = t => `<code>${t}</code>`, opt = (...L) => L.map(([e, c]) => ({ e, c: c === undefined ? e : c }));
  const U = ["lio", "jara", "nils", "runa"], NAME = { lio: "Lio", jara: "Jara", nils: "Nils", runa: "Runa", A: "Edda", B: "Greta" };
  const HIM = { lio: "him", jara: "her", nils: "him", runa: "her" }, ANIMAL = "deer bat owl hare fox moth duck toad crow goose mouse dog frog snail horse goat mole rat sheep".split(" ");   // 5 letters at most: they travel along the strings
  const beast = m => ANIMAL[(m - 1) % ANIMAL.length], animal = m => (beast(m) === "owl" ? "an " : "a ") + beast(m), the = m => "the " + beast(m);
  const list = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], names = L => list(L.map(x => NAME[x])), s1 = (L, one, more) => L.length === 1 ? one : more;

  const CODE = ({ begin }) => `held = {"A": ["lio", "jara"${begin === "one" ? `, "nils", "runa"]}` : `], "B": ["nils", "runa"]}`}
channel = ${begin === "linked" ? `["A", "B"]           ` : "[]                   "}# servers that share messages
dead = set()                   # broken lines: nobody knows
log = {"A": []${begin === "one" ? `}                ` : `, "B": []}       `}# what each server has heard
inbox = {"lio": [], "jara": [], "nils": [], "runa": []}

def deliver(server, msg):
    log[server].append(msg)
    for user in held[server]:  # only the lines it holds
        if user not in dead:   # if dead: lost, and no error
            inbox[user].append(msg)

def say(server, user, msg):    # it comes in over one line
    if user in dead:
        return                 # lost on the way, and no error
    for s in channel or [server]:
        deliver(s, msg)

def ping(server, user):        # are you still there?
    if user in dead:           # no answer, so a new line
        held[server].remove(user)
        ${begin === "one" ? `held["A"].append(user)` : `held["B" if server == "A" else "A"].append(user)`}
        dead.remove(user)

def resume(server, user):      # what came after my last one?
    last = max(inbox[user], default=0)
    for msg in log[server]:
        if msg > last:
            inbox[user].append(msg)`;

  // the same functions as in the Python code. Every call is noted in ops, and Python repeats exactly these calls
  const MODEL = {
    deliver(s, h, m) { s.log[h].push(m); for (const u of s.held[h]) if (!s.dead.includes(u)) s.inbox[u].push(m); },
    say(s, h, u, m) { if (!s.dead.includes(u)) for (const x of s.channel.length ? s.channel : [h]) MODEL.deliver(s, x, m); },
    ping(s, h, u) { if (!s.dead.includes(u)) return; s.held[h] = s.held[h].filter(x => x !== u); s.held[h === "A" && s.held.B ? "B" : "A"].push(u); s.dead = s.dead.filter(x => x !== u); },
    resume(s, h, u) { const last = Math.max(0, ...s.inbox[u]); for (const m of s.log[h]) if (m > last) s.inbox[u].push(m); },
    break(s, u) { s.dead.push(u); },
    join(s) { s.channel = s.channel.length ? [] : Object.keys(s.held); },
  };
  const op = (s, f, ...a) => { s.ops.push([f, ...a]); MODEL[f](s, ...a); }, hub = (s, u) => Object.keys(s.held).find(h => s.held[h].includes(u)), each = f => Object.fromEntries(U.map(u => [u, f(u)]));
  const fresh = ({ begin }) => ({ held: begin === "one" ? { A: [...U] } : { A: ["lio", "jara"], B: ["nils", "runa"] }, channel: begin === "linked" ? ["A", "B"] : [], dead: [], log: begin === "one" ? { A: [] } : { A: [], B: [] }, inbox: each(() => []), late: each(() => []), said: [], ops: [], msgs: [], now: 0, open: false, on: "", n: 1, turn: 1, your: false, linked: begin === "linked", saved: false, all: null });
  const LINES = inp => { const src = CODE(inp).split("\n"), at = (t, k = 0) => src.map((l, i) => l.includes(t) ? i + 1 : 0).filter(Boolean)[k]; return {
    into: [at("if user in dead"), at("for s in channel")], lost: [at("if user in dead"), at("return   ")],
    to: (s, h) => [at("log[server].append"), at("for user in held"), ...(s.held[h].length ? [at("if user not in dead")] : []), ...(s.held[h].some(u => !s.dead.includes(u)) ? [at("inbox[user].append")] : [])],
    ping: [at("if user in dead", 1), at("].remove(user)"), at("].append(user)"), at("dead.remove")], pong: [at("if user in dead", 1)],
    resume: (s, h, u) => { const last = Math.max(0, ...s.inbox[u]); return [at("last = max"), at("for msg in log"), ...(s.log[h].length ? [at("if msg > last")] : []), ...(s.log[h].some(m => m > last) ? [at("inbox[user].append", 1)] : [])]; },
  }; };
  const pills = (s, ...L) => { s.msgs = L.map(([a, b, e, c, cls, stop]) => ({ k: "m" + s.n++, a, b, v: { e, c: String(c) }, cls: cls || "", stop: stop || .62 })); };

  // somebody says something. two: in two steps, as in the demonstration
  function say(s, u, add, inp, two, ask) {
    const L = LINES(inp), h = hub(s, u), o = s.held.B ? (h === "A" ? "B" : "A") : null, m = s.said.length + 1, a = animal(m), N = NAME[u], H = NAME[h], O = NAME[o], sv = `server ${h}`, so = `server ${o}`, dead = x => s.dead.includes(x);
    s.said.push({ m, who: u, at: dead(u) ? "" : h, dead: U.filter(x => x !== u && dead(x)) }); s.now = m; s.on = u; s.all = null;
    if (dead(u)) {
      op(s, "say", h, u, m); pills(s, [u, h, "lost", "lost", "bad", .5]); s.on = "";
      return add(L.lost, s, `${N} sees ${a} and says it into the can. But the string is broken, so nobody hears it. ${N} doesn't notice that.`, `${N}'s page sends message ${m}, but the line is dead. So it gets lost on the way, and no error tells the page.`);
    }
    if (two) { s.open = true; pills(s, [u, h, beast(m) + "!", m, "", .55]); add(L.into, s, two[0], two[1]); s.open = false; }
    const linked = s.channel.length > 0, to = linked ? s.channel : [h], lines = to.flatMap(x => L.to(s, x));
    op(s, "say", h, u, m); const heard = U.filter(x => s.inbox[x].includes(m)); s.all = heard.length === 4 ? { by: s.your, linked, both: !!o && s.held[o].length > 0 } : null;
    pills(s, ...(linked && o ? [[h, o, beast(m), m, "", .5]] : []), ...to.flatMap(x => s.held[x].filter(v => v !== u).map(v => dead(v) ? [x, v, "lost", "lost", "bad", .5] : [x, v, beast(m), m, "ok", .62])));
    const mates = s.held[h].filter(x => x !== u), up = mates.filter(x => !dead(x)), down = mates.filter(dead), away = o && !linked ? s.held[o] : [], cut = linked ? s.dead : down;
    const gone = cut.length ? s1(cut, `${names(cut)}'s string is broken`, `The strings of ${names(cut)} are broken`) : "", goneC = cut.length ? s1(cut, `The line to ${names(cut)} is dead`, `The lines to ${names(cut)} are dead`) : "";
    const E = linked && o ? [two ? `${H} repeats it into her cans and tells ${O}, who does the same.` : `${N} sees ${a} and tells ${H}. She repeats it into her cans and tells ${O}, who does the same.`, cut.length ? `${gone}, so nothing arrives there, and nobody notices.` : "So everybody hears it."]
      : [two ? `${H} repeats it into her cans${up.length ? `, so ${names(up)} ${s1(up, "hears", "hear")} it too` : ""}.` : `${N} sees ${a} and tells ${H}, and she repeats it into her cans.${up.length ? ` ${names(up)} ${s1(up, "hears", "hear")} it.` : mates.length ? "" : ` But only ${N}'s string ends there.`}`,
        cut.length ? `${gone}, but ${H} doesn't know it.` : "", away.length ? `${names(away)} ${s1(away, "misses", "miss")} it: ${s1(away, "that string ends", "their strings end")} at ${O}${two ? ", and nobody has told her" : ""}.` : o && !cut.length ? `All four strings end at ${H} now, so nobody is left out.` : ""];
    const F = linked && o ? [two ? `Server ${h} publishes it in the ${C("channel")}, so both servers send it to all their lines.` : `Message ${m} comes in at ${sv}, which publishes it in the ${C("channel")}. So both servers send it to all their lines.`, cut.length ? `${goneC}, so nothing arrives there, but no error says so.` : "Everybody gets it."]
      : [two ? `Server ${h} sends it to all its lines: ${C(`held["${h}"]`)}.` : `Message ${m} comes in at ${sv}, which sends it to all its lines: ${C(`held["${h}"]`)}.`, cut.length ? `${goneC}, but no error says so.` : "", away.length ? `${names(away)} ${s1(away, "gets", "get")} nothing, because ${s1(away, "that line ends", "their lines end")} at ${so}${two ? ", which never hears of the message" : ""}.` : cut.length ? "" : o ? "All four lines end there now, so nobody is left out." : "Everybody is in there."];
    add([...(two ? [] : L.into), ...lines], s, E.filter(Boolean).join(" "), F.filter(Boolean).join(" "), ask || null);
  }
  function cut(s, u, add) {
    const h = hub(s, u), N = NAME[u], H = NAME[h]; op(s, "break", u); s.now = 0; s.on = ""; pills(s);
    add(null, s, `A cat bites through ${N}'s string. It makes no sound, and it's dark in the yard. So neither ${N} nor ${H} knows about it.`,
      `${N}'s line breaks, for example because the phone changes from Wi-Fi to mobile data. Nobody closes the line properly, so server ${h} still has ${N} in ${C("held")}.`);
  }
  function ping(s, L0, add, inp) {
    const L = LINES(inp); let made = 0; s.now = 0; s.on = "";
    for (const u of [...L0].sort((x, y) => s.dead.includes(x) - s.dead.includes(y))) {   // those who answer come first
      const h = hub(s, u), was = s.dead.includes(u), N = NAME[u], H = NAME[h]; op(s, "ping", h, u); if (!was) continue;
      const to = hub(s, u), T = NAME[to]; made++; pills(s, [u, to, "hello!", "connect", "ok", .5]);
      add(L.ping, s, `${H} asks into her cans: "Are you still there?" No answer from ${N}, so that string must be broken. ${N} throws a new one across the yard, and ${to === h ? `${T} catches it again` : `this time ${T} catches it`}.`,
        `Server ${h} sends a ping, and no pong comes back from ${N}. So it gives up this line. ${N}'s page opens a new one${to === h ? `, to server ${to} again` : `, and this time the load balancer picks server ${to}`}.`);
    }
    if (!made) { const all = L0.length > 1, h = hub(s, L0[0]); pills(s, ...L0.map(u => [u, hub(s, u), "yes!", "pong", "ok", .4])); add(L.pong, s, all ? `"Are you still there?" Everybody answers, so every string is fine.` : `"Are you still there?" ${NAME[L0[0]]} answers, so the string is fine.`, all ? "Every ping gets its pong, so every line is alive." : `The ping gets its pong, so the line to server ${h} is alive.`); }
  }
  function missed(s, add, inp, ask) {
    const L = LINES(inp); let made = 0; s.now = 0; s.on = "";
    for (const u of U) {
      if (s.dead.includes(u)) continue;
      const h = hub(s, u), H = NAME[h], N = NAME[u], last = Math.max(0, ...s.inbox[u]), news = s.log[h].filter(m => m > last), n = news.length, to = news[n - 1], rest = s.said.filter(x => x.m > last && x.who !== u && !news.includes(x.m)).map(x => x.m).slice(-3), lines = L.resume(s, h, u);
      if (!n) continue;
      const via = news.filter(m => s.said[m - 1].at !== h), O = h === "A" ? "Greta" : "Edda", o = h === "A" ? "B" : "A", whole = s.said.every(x => s.log[h].includes(x.m));   // via: the other server passed these on
      op(s, "resume", h, u); s.late[u].push(...news); if (s.your && s.said.some(x => news.includes(x.m) && x.dead.includes(u))) s.saved = true; made++;
      pills(s, [h, u, beast(to), to, "ok", .62]);
      add(lines, s, `${N} asks ${H}: "${last ? `What came after ${the(last)}?` : "What has happened so far?"}" ${H} tells ${HIM[u]} about ${n > 4 ? `${n} animals, from ${the(news[0])} to ${the(to)}` : list(news.map(the))}.${rest.length ? ` But she doesn't know about ${list(rest.map(the))}, because nobody told her.` : !s.held.B ? (whole ? " Every string ends at her, so she has heard everything." : "") : via.length ? ` She knows about ${via.length < n ? list(via.slice(-3).map(the)) : n > 1 ? "them" : "it"} from ${O}${s.channel.length ? ", because the two tell each other everything" : ""}.` : ""}`,
        `${N}'s page sends the last number it has: ${last}. Server ${h} finds ${n > 4 ? `${n} messages, from ${news[0]} to ${to},` : `${n > 1 ? "messages" : "message"} ${list(news.map(String))}`} in its ${C("log")} and sends ${n > 1 ? "them" : "it"}.${rest.length ? ` But ${rest.length > 1 ? "messages" : "message"} ${list(rest.map(String))} ${rest.length > 1 ? "aren't" : "isn't"} in there: nobody told this server.` : !s.held.B ? (whole ? " Every message goes through this server, so nothing is missing." : "") : via.length ? ` ${via.length < n ? `${via.length > 1 ? "Messages" : "Message"} ${list(via.slice(-3).map(String))}` : n > 1 ? "They" : "It"} came over the ${C("channel")} from server ${o}.` : ""}`, ask || null);
    }
    if (made) return;
    pills(s); if (s.dead.length === 4) return add(null, s, "All four strings are broken, so nobody can ask anything.", "All four lines are dead, so no page can ask for anything.");
    const one = !s.held.B, u = U.find(x => !s.dead.includes(x) && s.log[hub(s, x)].some(m => !s.inbox[x].includes(m)));   // somebody has a gap that nobody asks about
    if (u) { const h = hub(s, u), N = NAME[u], last = Math.max(...s.inbox[u]), gap = s.log[h].filter(m => !s.inbox[u].includes(m)).slice(-3), lines = L.resume(s, h, u); op(s, "resume", h, u);
      return add(lines, s, `${N} asks ${NAME[h]}: "What came after ${the(last)}?" Nothing. ${N} missed ${list(gap.map(the))} before that, but doesn't ask about ${gap.length > 1 ? "them" : "it"}. So ask as soon as you have a new string, before the next animal comes.`,
        `${N}'s page sends the last number it has: ${last}. The ${C("log")} has nothing newer, so ${gap.length > 1 ? "messages" : "message"} ${list(gap.map(String))} ${gap.length > 1 ? "stay" : "stays"} missing. A page has to resume first, before it takes new messages.`); }
    const full = U.every(x => s.dead.includes(x) || s.said.every(y => y.who === x || s.inbox[x].includes(y.m)));   // nobody with a good line misses anything
    add(null, s, `Whoever has a good string asks: "What have I missed?" ${full ? "Nothing at all: each of them knows about every animal." : one ? "But Edda has nothing new to tell. She only knows what has reached her." : s.channel.length ? "But Edda and Greta have nothing new to tell. Their own string only carries what somebody says from now on." : "But Edda and Greta have nothing new to tell. Each of them only knows what she has heard herself."}`,
      `Every page with a good line sends its last number to its server. ${full ? "They all have every message already, so nothing has to be sent." : `But that server has nothing newer in its ${C("log")}. ${one ? "The server only knows what has reached it." : s.channel.length ? `The ${C("channel")} only carries new messages, never the old ones.` : "Each server only knows what it has received itself."}`}`);
  }
  function join(s, add) {
    op(s, "join"); s.now = 0; pills(s); const on = s.channel.length > 0; s.linked = s.linked || on;
    if (on) s.msgs = [{ k: "m" + s.n++, a: "A", b: "B", v: { e: "hello!", c: "subscribe" }, cls: "ok", stop: .5 }];
    add(null, s, on ? "Edda and Greta tie a string between their windows. From now on, each of them tells the other what she hears." : "Edda and Greta take away the string between them. From now on, each of them only hears her own friends.",
      on ? `Both servers subscribe to one ${C("channel")}: that's pub/sub. From now on, each message that one of them gets goes to both.` : `Both servers leave the ${C("channel")}. From now on, each of them only gets the messages from its own lines.`);
  }
  function press(s, key, add, inp) {
    const [k, w] = key.split(":"); s.on = "";
    if (k === "say") { const u = w || U[s.turn++ % 4]; return say(s, u, add, inp); }
    if (k === "cut") { const u = w || U.find((x, i) => !s.dead.includes(U[(i + s.said.length) % 4])) && U.map((x, i) => U[(i + s.said.length) % 4]).find(x => !s.dead.includes(x)); if (!u) return; return s.dead.includes(u) ? ping(s, [u], add, inp) : cut(s, u, add); }
    if (k === "ask") return ping(s, [w], add, inp);
    if (k === "still") return ping(s, U, add, inp);
    if (k === "missed") return missed(s, add, inp);
    if (k === "join" && s.held.B) return join(s, add);
  }

  // the demonstration: the same evening, whoever holds the strings
  function evening(s, inp, add) {
    const b = inp.begin, one = b === "one", linked = b === "linked";
    add(null, s, `Two cans and a string make a phone: what you say into one can comes out of the other. ${one ? "Edda holds the strings of all four friends." : `Edda holds the strings of Lio and Jara, Greta holds those of Nils and Runa.${linked ? " And there's a string between the two." : ""}`}`,
      `Four users have a page open, each with one WebSocket connection. ${one ? "One server holds all four lines." : `Server A holds the lines of Lio and Jara, server B those of Nils and Runa.${linked ? " Both servers share a channel." : ""}`}`);
    say(s, "lio", add, inp, ["Lio sees a deer and says it into his can. Edda hears it at once. The string is always there, so both of them can speak at any time.", "Lio's page sends message 1 over its open line. Server A gets it at once, without a new connection or a new request. And it can send something back at any time."],
      { q: linked ? { e: "Edda repeats it into all her cans, and into the one to Greta. Who hears about the deer?", c: "Server A publishes message 1 in the channel. Who gets it?" } : { e: "Edda repeats it into every can that she holds. Who hears about the deer?", c: "Server A sends message 1 to every line that it holds. Who gets it?" }, opts: opt(["All four friends", "All four users"], ["Only Lio and Jara", "Only Lio and Jara"], ["Only Edda", "Only server A"]), a: one || linked ? 0 : 1,
        why: one ? { e: "All four strings end at Edda. So she can reach everybody.", c: "All four lines end at this server. So it can reach everybody." } : linked ? { e: "Edda can only speak into her own cans. But she also tells Greta, and Greta reaches the other two.", c: "Server A can only reach its own lines. But it also tells server B, and that one reaches the other two." } : { e: "The strings of Nils and Runa end at Greta. Edda has no can to speak to them.", c: "The lines of Nils and Runa end at server B. Server A has no way to send them anything." } });
    say(s, "runa", add, inp);
    cut(s, "jara", add);
    say(s, "lio", add, inp, null, { q: { e: "Lio sees an owl and tells Edda. She says it into the can with Jara's broken string. What does Edda notice?", c: "Lio sends message 3. Server A also sends it over Jara's dead line. What does the server notice right away?" }, opts: opt(["Nothing at all", "Nothing at all"], ["Her can stays silent, so she knows that it's broken", "No answer comes, so it knows that the line is dead"], ["Jara calls out that she hears nothing", "Jara's page sends it an error"]), a: 0,
      why: { e: "The can is just as silent when a friend is only listening. So the silence tells her nothing.", c: "A message needs no answer, so silence is normal. TCP may go on trying for minutes before it reports an error." } });
    ping(s, ["jara"], add, inp);
    missed(s, add, inp, one ? { q: { e: "Jara has a new string now. Does she hear about the owl without asking?", c: "Jara has a new line now. Does message 3 arrive by itself?" }, opts: opt(["Yes, because the string is fine again", "Yes, because the line is fine again"], ["No, she has to ask what she has missed", "No, her page has to ask for what it has missed"], ["No, nobody remembers the owl", "No, message 3 is gone for ever"]), a: 1, why: { e: "A new string only carries what somebody says from now on. For everything before that, she has to ask.", c: "A new line only carries what is sent from now on. For everything before that, the page has to ask." } }
      : linked ? { q: { e: "Jara asks Greta what she has missed. Lio told only Edda about the owl. Does Greta know about it?", c: "Jara's page asks server B what it has missed. Message 3 came in at server A. Does server B have it?" }, opts: opt(["Yes, because Edda told her", "Yes, it came over the channel"], ["No, because Lio isn't her friend", "No, because Lio's line is at server A"], ["Only if Lio says it again", "Only if Lio sends it again"]), a: 0, why: { e: "What one of them hears, the other one hears too. So it doesn't matter who catches the new string.", c: "What one server gets, the other one gets too. So it doesn't matter where the new line ends." } }
      : { q: { e: "Jara asks Greta: \"What came after the deer?\" She has missed the bat and the owl. What does Greta tell her?", c: "Jara's page asks server B for everything after message 1. It has missed 2 and 3. What does it get?" }, opts: opt(["About the bat and the owl", "Messages 2 and 3"], ["Only about the bat", "Only message 2"], ["Nothing, because Jara is new there", "Nothing, because Jara is new there"]), a: 1, why: { e: "Greta can only tell what she has heard herself. Lio told Edda about the owl, and Edda told nobody else.", c: "Server B only has what it has heard itself. Message 3 came in at server A, and that told nobody else." } });
    s.now = 0; s.on = ""; pills(s); s.your = true;
    add(null, s, one ? "Everybody knows about all three animals, because every string ends at Edda. But one helper can't hold thousands of strings." : linked ? "Everybody knows about all three animals, because the two helpers tell each other everything." : "All the strings are fine again, but nobody knows about all three animals, because Edda and Greta never told each other anything.",
      one ? "All three messages are in every inbox, because every line ends at this server. But there's a limit to how many lines one server can hold." : linked ? "All three messages are in every inbox, because each one goes to both servers." : "All the lines are fine again, but no inbox has all three messages, because the two servers never told each other anything.");
  }
  const end = s => [s.held, [...s.dead].sort(), s.log, s.inbox, s.channel];

  PLAY({
    id: "web.websockets",
    name: ({ begin }) => ({ two: { e: "Lio says \"a deer!\" Why do two friends miss it?", c: "A second server is added. Why do half the users get nothing?" }, one: { e: "Edda holds all the strings. Who hears the news?", c: "One server holds all the lines. Who gets the message?" }, linked: { e: "Edda and Greta tell each other everything. Who hears it?", c: "Two servers share a channel. Who gets the message?" } })[begin],
    aim: { e: "See how news gets to friends at once over strings that are always there.", c: "See how a message gets to every page over open connections, and what can go wrong." },
    story: ({ begin }) => ({ e: `In the evening, four friends have to stay in their rooms. Cans and string lead across the yard to ${begin === "one" ? "one helper, Edda" : "two helpers, Edda and Greta"}.`, c: "Four users have a page open. Each page keeps one WebSocket connection open, so messages can go both ways at any time." }),
    link: { e: "A string is a WebSocket: a line that stays open, so both ends can speak at any time. The friends are open pages, a helper is a server, and an animal is a message.", c: "A WebSocket stays open, so server and page can both send at any time. But each line ends at one server, and somebody has to notice when it's dead." },
    task: { e: "Find out who hears about each animal, and what happens when a string breaks.", c: "Find out who gets each message, and what happens when a line breaks." },
    press: ({ begin }) => begin === "one" ? { e: "Press a friend to let them see an animal. Press a string to break it, and a broken one to mend it.", c: "Press a user to send a message. Press a line to break it, and a dead one to ping it." } : { e: "Press a friend to let them see an animal, a string to break it, or the gap between Edda and Greta.", c: "Press a user to send a message, a line to break it, or the gap between the two servers." },
    watch: { e: "Who holds whose string, and how many of the animals each friend knows about.", c: "Which server holds which line, and which messages are in each inbox." },
    got: { e: "A string ends at one helper, and only she can speak into it. So two helpers have to tell each other the news, or half of the friends miss it. And a broken string is as quiet as a silent friend.", c: "A WebSocket ends at one server, and only that one can send over it. So two servers have to pass every message on, or half of the users miss it. And a dead line looks just like a quiet one." },
    quiz: { q: { e: "Anybody could write Nils a letter. Why can only one helper tell him something through his can?", c: "Any server can answer a normal request. Why can only one server send Nils something over his WebSocket?" }, opts: opt(["His string ends at her window", "His connection ends at that server"], ["Only this helper knows where he lives", "Only that server knows his user id"], ["The other helpers are too busy", "The other servers have too many users"]), a: 0,
      why: { e: "What isn't said into the other end of his string can't come out of his can. So everybody else has to go through this helper.", c: "An open connection lives in the memory of one server. All the others have to send their messages through that one." } },
    start: { begin: "one" },
    turn: { inp: { begin: "two" }, e: "The same evening, but two helpers share the four strings. Who hears about which animal now?", c: "The same messages, but two servers share the four lines. Who gets which message now?" },
    inputs: [{ k: "begin", n: { e: "Who holds the strings at the start", c: "At the start" }, t: "pick", opts: [["two", { e: "Edda and Greta", c: "2 servers" }], ["linked", { e: "both, and they tell each other", c: "2 servers, 1 channel" }], ["one", { e: "Edda alone", c: "1 server" }]] }],
    restart: true,
    tries: [
      { n: { e: "Edda and Greta tell each other everything", c: "Both servers share a channel" }, inp: { begin: "linked" } },
    ],
    random: r => ({ begin: ["two", "linked", "one"][Math.floor(r() * 3)] }),
    hint: { e: "Press a friend, a string or, with two helpers, the gap between them. If you change who holds the strings, the evening starts again.", c: "Press a user, a line or, with two servers, the gap between them. If you change the servers, everything starts again." },
    code: CODE,
    run(inp, add) { const s = fresh(inp); evening(s, inp, add); return end(s); },
    acts: s => [
      { k: "say", n: { e: "Somebody sees an animal", c: "Send a message" }, ic: "speak" },
      { k: "still", n: { e: "\"Are you still there?\"", c: "Ping every line" }, ic: "help" },
      { k: "missed", n: { e: "\"What have I missed?\"", c: "Resume" }, ic: "history" },
      { k: "cut", more: true, n: { e: "The cat bites", c: "Break a line" }, ic: "close", off: s.dead.length === 4 },
      ...(s.held.B ? [{ k: "join", more: true, n: s.channel.length ? { e: "Edda and Greta: take the string away", c: "Leave the channel" } : { e: "Edda and Greta: tie a string", c: "Share a channel" }, ic: "link" }] : []),
    ],
    act: (s, k, add, inp) => { s.your = true; press(s, k, add, inp); },
    tap: k => ({ act: k }),
    draw(s, { code }) {
      const v = x => code ? x.c : x.e, two = !!s.held.B, HX = two ? { A: 90, B: 270 } : { A: 180 }, UX = { lio: 45, jara: 135, nils: 225, runa: 315 }, linked = s.channel.length > 0, m = s.now, all = s.said.length, first = Math.max(1, all - 4);
      const know = n => all > 9 ? `${n} of ${all}` : all ? `knows ${n} of ${all}` : "no news yet", py = L => `[${L.length > 4 ? "…, " + L.slice(-3).join(", ") : L.join(", ")}]`;
      const nodes = [
        ...U.map(u => { const sub = code ? py(s.inbox[u]) : know(s.said.filter(x => x.who === u || s.inbox[u].includes(x.m)).length); return { k: u, x: UX[u], y: 176, pw: 46, pic: code ? "browser" : "child", v: NAME[u], sub, tap: "say:" + u, lbl: code ? `${NAME[u]}'s page, inbox ${sub}. Press to send a message` : `${NAME[u]}, ${sub}. Press to let ${NAME[u]} see an animal`, cls: s.on === u || m && s.said[m - 1].who === u ? "on" : m && !s.open ? (s.inbox[u].includes(m) ? "ok" : "bad") : "" }; }),
        ...Object.keys(s.held).map(h => ({ k: h, x: HX[h], y: 66, pw: 54, pic: code ? "server" : h === "A" ? "oldwoman" : "woman", lab: "top", v: code ? "server " + h : NAME[h], sub: code ? "log " + py(s.log[h]) : know(s.log[h].length + (s.open && hub(s, s.on) === h ? 1 : 0)) })),
      ];
      const edges = [
        ...U.map(u => { const h = hub(s, u), d = s.dead.includes(u); return { k: "l-" + u, a: u, b: h, v: d && !s.msgs.some(x => x.v.e === "lost" && (x.a === u || x.b === u)) ? (code ? "dead" : "broken") : undefined, cls: d ? "bad" : "", tap: (d ? "ask:" : "cut:") + u, lbl: code ? (d ? `${NAME[u]}'s line to server ${h} is dead. Press to send a ping` : `${NAME[u]}'s line to server ${h}. Press to break it`) : d ? `${NAME[u]}'s string is broken. Press to ask: are you still there?` : `${NAME[u]}'s string to ${NAME[h]}. Press to let the cat bite through it` }; }),
        ...(two ? [{ k: "gap", a: "A", b: "B", v: s.msgs.some(x => x.a.length === 1 && x.b.length === 1) ? undefined : code ? (linked ? "channel" : "no channel") : linked ? "a string" : "no string", cls: linked ? "" : "dim", tap: "join", lbl: code ? (linked ? "Both servers share a channel. Press to end that" : "The servers share no channel. Press to let them share one") : linked ? "Edda and Greta tell each other everything. Press to take the string away" : "There's no string between Edda and Greta. Press to tie one" }] : []),
      ];
      const cell = (u, x) => { const y = s.said[x - 1], none = { v: "\u00a0\u00a0\u00a0\u00a0" }; if (!y) return none; if (y.who === u) return { v: code ? "sent" : "said", cls: x === m ? "on" : "" }; if (x === m && s.open) return none; return s.late[u].includes(x) ? { v: "late" } : s.inbox[u].includes(x) ? { v: "yes" } : { v: "no", cls: x === m ? "bad" : "wait" }; };
      const cols = [0, 1, 2, 3, 4].map(i => first + i);
      return [
        { t: "graph", h: 236, mw: 480, cap: code ? "Under each page: its inbox" : undefined, can: code ? `Press a user${two ? ", a line or the gap" : " or a line"}` : `Press a friend${two ? ", a string or the gap" : " or a string"}`, alt: code ? "Four pages, their open lines and the servers" : "Four friends, their strings and the helpers", nodes, edges, msgs: s.msgs.map(x => ({ ...x, v: v(x.v) })) },
        { t: "grid", k: "who", more: true, cap: code ? "Who has got which message" : "Who has heard about which animal", rows: U.map(u => NAME[u]), cols: cols.map(x => code ? String(x) : x <= all ? beast(x) : "\u00a0"), cells: U.map(u => cols.map(x => cell(u, x))) },
        { t: "table", k: "log", more: true, cap: code ? "log: what each server has heard" : "What each helper has heard", cols: code ? ["server", "messages"] : ["Helper", "Animals"], rows: Object.keys(s.held).map(h => ({ k: h, cells: [code ? h : NAME[h], s.log[h].length ? (s.log[h].length > 5 ? "… " : "") + s.log[h].slice(-5).map(x => code ? x : beast(x)).join(", ") : code ? "none" : "nothing yet"] })) },
      ];
    },
    goals: [
      { n: { e: "A friend misses an animal because of a broken string, and still hears about it in the end", c: "A user misses a message because of a dead line, and still gets it in the end" }, hint: { e: "A new string doesn't bring old news by itself. What must a friend do to hear it?", c: "A new line doesn't bring old messages by itself. What must the page ask for?" }, how: { e: "Runa's string breaks, and she misses what Nils sees. Edda asks who is still there, Runa gets a new string, and then asks what she has missed.", c: "Runa's line breaks, and she misses a message. A ping finds the dead line, a new one is opened, and resume() fetches the message from the log." }, ok: x => x.acts.length > 0 && x.s.saved, by: { inp: { begin: "one" }, acts: ["cut:runa", "say:nils", "ask:runa", "missed"] } },
      { n: { e: "Edda and Greta both hold strings, and all four friends hear about the same animal", c: "Both servers hold lines, and all four users get the same message" }, hint: { e: "Each helper only reaches her own two friends. What could connect the two helpers?", c: "Each server only reaches its own two lines. What could connect the two servers?" }, how: { e: "Edda and Greta tie a string between them. So when Nils tells Greta about an animal, Edda hears it too and repeats it into her cans.", c: "Both servers join one channel. So when Nils sends a message to server B, server A gets it too and sends it to its own lines." }, ok: x => x.acts.length > 0 && !!x.s.all && x.s.all.by && x.s.all.both, by: { inp: { begin: "two" }, acts: ["join", "say:nils"] } },
      { n: { e: "All four hear about the same animal, although Edda and Greta never told each other anything", c: "All four users get the same message, although the two servers never shared a channel" }, hint: { e: "Who catches a new string, when an old one is broken? Where should all four strings end?", c: "Where does a new line go, when the old one is dead? Where should all four lines end?" }, how: { e: "Lio's string breaks, and Greta catches his new one. Jara's goes the same way. Now all four strings end at Greta, so she reaches everybody.", c: "Lio's line breaks, and his new one goes to server B. Jara's goes the same way. Now server B holds all four lines, so it reaches everybody." }, ok: x => x.acts.length > 0 && x.inp.begin === "two" && !x.s.linked && !!x.s.all && x.s.all.by, by: { inp: { begin: "two" }, acts: ["cut:lio", "ask:lio", "say:lio"] } },
    ],
    think: ["Ask for every user: <b>which server holds the line?</b> Only that one can reach them. So let every server hear every message, or keep a list of who is where.", "An open line is no promise. Send a ping now and then, and give the line up when no pong comes.", "Give every message a number. After a break, the page sends the last number it has, and gets everything after it.", "When a server restarts, all its lines close, and all those users come back at the same moment. So let each page wait for a short random time first."],
    life: ["It's quiet on the phone, and you ask: \"Are you still there?\" That's a ping.", "Two taxi offices: each one can only call its own drivers on the radio. For the others, it has to phone the other office.", "Back from a holiday, you ask: \"What has happened since Friday?\" Nobody has to tell you the whole year again."],
    map: [["A string from a friend to Edda or Greta", "An open WebSocket connection to one server: <code>held</code>"], ["Edda speaks into all her cans", "<code>deliver()</code>: only to the lines of this server"], ["The string between Edda and Greta", "Pub/sub, with Redis for example: <code>channel</code>"], ["The cat bites through a string", "A dead line: no goodbye, and no error"], ["\"Are you still there?\"", "Ping and pong, the heartbeat: <code>ping()</code>"], ["A new string, and somebody catches it", "The page connects again, and the load balancer picks a server"], ["\"What came after the deer?\"", "<code>resume()</code>: everything after the last number"]],
    limit: "With real cans, you would feel that a broken string hangs loose. With a connection, there's nothing to feel. Here, somebody only asks \"Are you still there?\" when you make them. Real servers do that all the time, because without it they often notice a dead line only after many minutes. A real page has to notice it too, for example because nothing has arrived for a while. With two servers, the new line always goes to the other one here, so that you can see it move. In real life it can be any of them, and the page waits a bit longer after each try that fails. Here the messages are numbered in the order in which they are sent. Real messages are kept in a database or a stream: that gives them their numbers, and they aren't lost when a server restarts.",
    py: (inp, acts) => { const s = fresh(inp), no = () => {}; evening(s, inp, no); for (const k of acts) press(s, k, no, inp); return `for f, *a in ${JSON.stringify(s.ops)}:
    if f == "break": dead.add(a[0])
    elif f == "join": channel[:] = [] if channel else list(held)
    else: {"say": say, "ping": ping, "resume": resume}[f](*a)
RESULT = [held, sorted(dead), log, inbox, channel]`; },
    out: R => end(R.steps[R.steps.length - 1].s),
  });
})();
