// ==== hld.youtube ====
// Adaptive bitrate streaming: you order one picture after the other in a size that can be here in time, so what the children see was decided some minutes ago.
(() => {
  const N = 9, SHOW = 6, BIG = ["L", "M", "S"], SIZE = { L: 24, M: 12, S: 6 }, NAME = { L: "1080p", M: "480p", S: "240p" };
  const co = t => `<code>${t}</code>`, min = n => n === 1 ? "1 minute" : `${n} minutes`, r1 = v => +v.toFixed(1), copy = x => JSON.parse(JSON.stringify(x));
  const speedAt = (t, { from, long }) => t >= from && t < from + long ? 1 : 6;
  const trip = (q, t, inp) => { let left = SIZE[q]; while (left > 0) left -= speedAt(t++, inp); return t; };
  const choose = (speed, buffer, spare) => BIG.find(q => SIZE[q] / speed <= buffer - spare) || "S";
  // got: Juno's trips. out: when each picture is on the stage. have: for how many minutes there are pictures. half: a trip that isn't over
  const fresh = you => ({ you, now: 0, have: 0, speed: 1, got: [], out: [], half: null, empty: 0, over: false });
  const fetch = (s, q, inp) => {
    const a = s.now, b = trip(q, a, inp), took = b - a, wait = Math.max(0, took - s.have), x = s.out[s.out.length - 1], on = x && !wait ? x.b : b;
    if (x) s.empty += wait;
    s.got.push({ q, a, b, took, wait }); s.out.push({ q, a: on, b: on + SHOW }); s.now = b; s.have = Math.max(0, s.have - took) + SHOW; s.speed = SIZE[q] / took; s.half = null;
    return s.got[s.got.length - 1];
  };
  const large = s => s.out.filter(x => x.q === "L").length, finish = s => { s.now = s.out[N - 1].b; s.have = 0; s.over = true; };
  const byRule = inp => { const s = fresh(false); while (s.got.length < N) fetch(s, choose(s.speed, s.have, inp.spare), inp); return s; };
  // highlighted lines: choose() goes from the best quality down to the one it takes. Then what is worked out after a download
  const L_PICK = q => [16].concat(...BIG.slice(0, BIG.indexOf(q) + 1).map(() => [8, 9]), 10), L_NONE = [16, 8, 9, 8, 9, 8, 9, 11], L_LOAD = [18, 19, 5], L_DONE = [21, 22, 23, 24];

  PLAY({
    id: "hld.youtube",
    name: { e: "The crowd has gone. Why are the pictures small now?", c: "Adaptive bitrate: the player picks each segment's quality" },
    aim: { e: "Find out how a story can go on without a stop although the way gets slow.", c: "Find out how a video plays on without a stop although the network gets slow." },
    link: { e: "Each picture is a piece of the film, and S, M and L are its qualities. You are the player: you choose again for each piece. Your pictures in reserve are the buffer.", c: "A video is cut into segments, each stored in several qualities. Before each download, choose takes the best one that still leaves SPARE seconds in the buffer." },
    story: { e: "At the town fair, you tell small children a story with pictures. Juno fetches them from the library, one at a time.", c: "A video is cut into segments, and each exists in three qualities. The player loads one after the other into its buffer." },
    task: { e: "Find out which size you order each time, and why.", c: "Find out which quality choose picks each time, and why." },
    watch: { e: "What is on the stage while the street is full, and what comes after that?", c: "What is playing while the network is slow, and what comes after that?" },
    got: { e: "What the children see was ordered some minutes ago. So a reserve hides a crowd for a while. And the small pictures that you order in the crowd are shown later, often when the street is empty again.", c: "What plays now was loaded some seconds ago. So the <code>buffer</code> hides a slow network for a while. And the low quality that is loaded meanwhile plays later, often when the network is fast again." },
    quiz: { q: "The Wi-Fi was slow, and now it's fast again. Why does the film often stay blurry for some more seconds?",
      opts: ["The player still has blurry parts that it loaded before", "The website hasn't noticed yet that your Wi-Fi is fast again", "The website has to make a sharp version of the film first"], a: 0,
      why: "The next seconds are in your player already, loaded while the Wi-Fi was slow. It asks for sharp parts now, but these come after them. And the website normally just sends what the player asks for." },
    start: { from: 13, long: 18, spare: 4 },
    turn: { inp: { from: 20, long: 12, spare: 1 }, e: "The crowd comes later, and you want only 1 minute to spare. Which sizes do you order now?", c: "The network gets slow later, and SPARE is only 1. Which qualities does choose pick now?" },
    inputs: [
      { k: "from", n: { e: "People fill the street at minute", c: "The network gets slow at second" }, t: "range", min: 0, max: 40 },
      { k: "long", n: { e: "They stay for", c: "It stays slow for" }, t: "range", min: 0, max: 40, fmt: (v, code) => code ? v + " s" : v + " min" },
      { k: "spare", n: { e: "Time to spare", c: "SPARE" }, t: "range", min: 0, max: 14, fmt: (v, code) => code ? v + " s" : v + " min" },
    ],
    keep: true,
    tries: [
      { n: { e: "Everything just in time", c: "SPARE = 0" }, inp: { from: 13, long: 18, spare: 0 } },
      { n: { e: "The crowd comes one minute earlier", c: "Slow one second earlier" }, inp: { from: 12, long: 18, spare: 4 } },
      { n: { e: "An empty street all day", c: "Never slow" }, inp: { from: 13, long: 0, spare: 4 } },
    ],
    random(r) { return { from: 5 + Math.floor(r() * 21), long: 8 + Math.floor(r() * 19), spare: [0, 2, 3, 4, 4, 5, 6, 8, 10][Math.floor(r() * 9)] }; },
    hint: { e: "Move the crowd, or change the time to spare. Then order the pictures yourself.", c: "Move the slow part, or change <code>SPARE</code>. Then pick the qualities yourself." },
    code: ({ from, long, spare }) => `SEGMENT, SPARE = 6, ${spare}  # seconds
SIZES = {"1080p": 24, "480p": 12, "240p": 6}  # megabits

def network(second):  # megabits a second
    return ${long ? `1 if ${from} <= second < ${from + long} else 6` : 6}

def choose(speed, buffer):
    for quality, size in SIZES.items():  # the best one first
        if size / speed <= buffer - SPARE:
            return quality
    return "240p"

def play(segments, pick=choose):
    now, buffer, speed, log = 0, 0, 1, []
    for n in range(segments):
        quality = pick(speed, buffer)
        start, loaded = now, 0
        while loaded < SIZES[quality]:
            loaded += network(now)
            now += 1
        took = now - start
        wait = max(0, took - buffer)  # nothing left to play
        buffer = max(0, buffer - took) + SEGMENT
        speed = SIZES[quality] / took  # for the next choice
        log.append([quality, took, wait])
    return log`,
    run(inp, add) {
      const { from: F, long, spare } = inp, U = F + long, s = fresh(false); let asked = false;
      add(null, s, `Each picture stays on the stage for 6 minutes, and there are three sizes of it. A large one is best for the children, but it's heavy, so Juno needs longer. Your rule: order the largest one that ${spare ? `should leave you ${min(spare)} to spare` : "should be here in time"}.${long && !F ? " Today the street is full right from the start." : ""}`,
        `Each segment is 6 s of video, stored in three qualities. ${co("1080p")} looks best, but here it's four times as much data as ${co("240p")}. So ${co("choose")} takes the best one that ${spare ? `should still leave ${spare} s in the buffer` : "should be here before the buffer is empty"}.${long && !F ? " Today the network is slow right from the start." : ""}`);
      // The picture shows the moment when Juno is back. So the choice, which came before her trip, is told in the past
      for (let k = 1; k <= N; k++) {
        const q = choose(s.speed, s.have, spare), have = s.have, a = s.now, b = trip(q, a, inp), took = b - a, last = s.got[k - 2], room = have - spare, sp = r1(s.speed), larges = large(s);
        const wait = k > 1 ? Math.max(0, took - have) : 0, t = Object.fromEntries(BIG.map(x => [x, SIZE[x] / s.speed])), fits = t[q] <= room, est = r1(t[q]), quick = k > 1 && last.took === SIZE[last.q] / 6;
        const hit = long > 0 && F > 0 && a <= F && F < b, inside = long > 0 && a < U && b > F, gone = long > 0 && a >= U && k > 1 && s.speed < 6;   // hit: the crowd comes during this trip. gone: the crowd has left, but the last trip was slow
        const waiting = s.out.filter(x => x.b > a), after = !asked && long > 0 && a >= U && q === "L" && larges > 0 && waiting.length && waiting.every(x => x.q !== "L");
        const pick = fits ? L_PICK(q) : L_NONE, till = a + have, grow = q === "L" && larges === 1 && took === 4 && last.q === "L" && !hit;
        let e, c, ask = null;

        // why this size?
        if (k === 1) {
          e = "You had no picture yet, so you ordered an S: that's the quickest."; c = `${co("buffer")} was 0, so nothing passed the test, and ${co("choose")} ended with ${co("240p")}, the smallest.`;
          ask = { q: { e: "The children are waiting, and you have no picture yet. Which size do you order first?", c: "The viewer has pressed Play, and nothing is loaded. Which quality does the player ask for first?" },
            opts: [{ e: "An L: the start should look good", c: "1080p: the start should look good" }, { e: "An M: something in between", c: "480p: something in between" }, { e: "An S: it's the quickest", c: "240p: it's the quickest" }], a: 2,
            why: { e: "Until the first picture is here, the children look at an empty stage. Once the story runs, the next pictures can be larger.", c: "Until the first segment is here, the viewer sees nothing. Once the video plays, the next ones can be better. That's why many videos start a little blurry." } };
        } else if (after) {
          asked = true;
          e = `${quick ? "That trip was quick, so you ordered" : "Going by that trip, there was time enough for"} an L again. But the smaller pictures that are here already come first, until minute ${till}. So the children see small ones, though the street is empty.`;
          c = `${co("speed")} was ${sp}${quick ? " again" : ""}, so ${co("choose")} took ${co("1080p")}. But the segments in the buffer play first, until second ${till}. So the viewer sees a lower quality, though the network is fast.`;
          ask = { q: { e: `${quick ? "Juno is quick again, and" : "The street is empty, and now"} you order an L. What do the children see in the next ${have} minutes?`, c: `The network is fast again, and the player loads ${co("1080p")}. What does the viewer see in the next ${have} s?` },
            opts: [{ e: "Large pictures again, because the street is empty", c: "1080p again, because the network is fast" }, { e: "The smaller pictures that are here already", c: "The lower quality that is loaded already" }, { e: "First the L, then the smaller ones", c: "First 1080p, then the lower quality" }], a: 1,
            why: { e: "The pictures come in the order of the story. The smaller ones were ordered earlier, so it's their turn first.", c: "Segments play in the order of the video. The ones in the buffer were loaded earlier, so they come first." } };
        } else if (gone && q !== "L") {
          e = `The street has been empty since minute ${U}, but nobody told you. You only knew how long the last trip took, so you ordered ${q === last.q ? "another" : "an"} ${q}.`; c = `The network has been fast again since second ${U}, but the player knew only its last download: ${co("speed")} was ${sp}. So it chose ${co(NAME[q])}${q === last.q ? " again" : ""}.`;
        } else if (grow) {
          e = "You ordered the next L. Juno needs 4 minutes for it, and it stays on the stage for 6. So every L gives you 2 more minutes in reserve."; c = `${co("1080p")} again. It loads in 4 s and plays for 6 s, so ${co("buffer")} grows by 2 s with each segment.`;
        } else if (hit && last.q === "L" && q === "L") {
          e = "You ordered the next L."; c = `${co("1080p")} again.`;
        } else if (q === "L") {
          const left = r1(have - t.L);
          e = larges && last.q !== "L" ? `${quick ? "That trip was quick, so" : "Going by that trip,"} an L should take ${est} minutes. You had pictures for ${have}, so you ordered an L again.`
            : `An L should take ${est} minutes, and you had pictures for ${have}. ${larges ? "So you ordered the next L." : `That ${left ? `left ${left} to spare` : "was just enough"}, so you ordered an L.`}`;
          c = `${co("speed")} was ${sp}, so ${co("1080p")} should take ${sp === s.speed ? `24 / ${sp} = ` : ""}${est} s. ${co("buffer - SPARE")} was ${have} - ${spare} = ${room}, so it fitted.`;
        } else {
          const up = q === "M" ? "L" : "M", left = r1(have - t[up]), not = q === "S" && !fits, so = `So you ordered an ${q}${not ? ": nothing is quicker" : ""}.`;
          e = `${last.q === up ? `The last ${up} took Juno ${last.took} minutes, so another one should take as long` : `Juno needed ${min(last.took)} for the ${last.q}, so ${!quick && q === "S" ? "even " : ""}an ${up} should take ${r1(t[up])}`}${left < 0 ? `, but you had pictures for only ${have}` : `. That would leave ${left ? "only " + left : "nothing"} of your ${have} minutes, and you want ${spare} to spare`}. ${so}`;
          c = `${co("speed")} was ${sp}, so ${co(NAME[up])} should take ${r1(t[up])} s. But ${co("buffer - SPARE")} was only ${have} - ${spare} = ${room}. ${not ? `Not even ${co("240p")} fitted, but nothing is smaller.` : `${co(NAME[q])} should take ${est} s, and that fitted.`}`;
        }

        if (k === 2 && !ask) ask = { q: { e: `Going by the last trip, an L should take ${r1(t.L)} minutes, an M ${r1(t.M)} and an S ${r1(t.S)}. You have pictures for ${have} minutes, and want ${spare} to spare. Which size do you order?`, c: `${co("1080p")} should take ${r1(t.L)} s, ${co("480p")} ${r1(t.M)} s and ${co("240p")} ${r1(t.S)} s. The buffer holds ${have} s, and ${co("SPARE")} is ${spare}. What does ${co("choose")} pick?` },
          opts: [{ e: "An L", c: "1080p" }, { e: "An M", c: "480p" }, { e: "An S", c: "240p" }], a: "LMS".indexOf(q), why: { e: `From ${have} minutes, take away the time for the trip. The largest size that leaves at least ${spare} is the right one. If none does, it's an S.`, c: `${co("buffer - SPARE")} is ${room} s. The best quality that loads in that time is taken. If none does, it's ${co("240p")}.` } };

        // what comes of it?
        const stuck = { q: { e: "Juno is stuck. What do the children see while she isn't back?", c: "The download has become very slow. What does the viewer see until it's complete?" },
          opts: [{ e: "Small pictures, because the street is full now", c: "A lower quality, because the network is slow now" }, { e: "What you have in reserve, as long as it lasts", c: "What is in the buffer, as long as it lasts" }, { e: "An empty stage from now on", c: "A picture that stands still from now on" }], a: 1,
          why: { e: "These pictures were fetched before the crowd came, so nobody can slow them down any more.", c: "These segments were loaded before the network got slow, so nothing can slow them down any more." } };
        const at = (now, left) => Object.assign(copy(s), { now, have: left, half: { q, a } });
        if (hit) {
          add([...pick, ...L_LOAD], at(F, have - (F - a)), `${e} ${F === a ? "Just then" : `At minute ${F}`} people fill the street, and Juno gets stuck. You can't see that from the stage.`,
            `${c} At second ${F} the network drops from 6 to 1 megabit a second. This player doesn't notice: it measures a download only when it's complete.`, ask);
          ask = stuck;
        }
        if (wait) {
          add(hit ? L_LOAD : [...pick, ...L_LOAD], at(till, 0), `${hit ? "" : e + " "}At minute ${till} the last picture is over, and Juno isn't back. The children look at an empty stage.`, `${hit ? "" : c + " "}At second ${till} the buffer is used up, and the download isn't complete. The video stands still. This is called rebuffering.`, ask);
          ask = null;
        }
        const seen = s.out.filter(x => x.b > Math.max(a, F) && x.a < b), only = seen.length && seen.every(x => x.q === "L"), all = took === SIZE[q];   // all: the crowd was there all the way
        fetch(s, q, inp);
        const inst = took > t[q] + .5 ? ` instead of ${est}` : "", tight = took === have;
        if (wait) { e = `Juno is back at minute ${b}, after ${took} minutes${inst}. You had pictures for only ${have}, so the stage was empty for ${min(wait)}.`; c = `${co("took")} is ${took}${inst}, but ${co("buffer")} was only ${have}. So ${co("wait")} is ${wait}, and the viewer has looked at a picture that didn't move.`; }
        else if (hit) { e = `Juno is back at minute ${b}, after ${took} minutes instead of ${est}. The reserve has kept the story going${only ? `, and since minute ${F} the children have seen only large pictures` : ""}. ${s.have <= SHOW ? `But now this ${q} is all you have.` : `You still have pictures for ${s.have} minutes.`}`; c = `${co("took")} is ${took} instead of ${est}. ${co("buffer")} was ${have}, so the video played on${only ? `, and since second ${F} all of it in ${co("1080p")}` : ""}. But ${co("speed")} is ${r1(s.speed)} now, and that changes the next choice.`; }
        else if (k === 1) { e += took > 1 ? ` In the crowd even that took ${took} minutes, but now the story can begin.` : " After 1 minute it's here, and the story can begin."; c += ` After ${took} s it's complete, and playback starts.`; }
        else if (inside) { e += ` ${all ? `In the crowd she needed ${took} minutes` : `The crowd left while she was away, so she needed only ${min(took)}, not ${SIZE[q]}`}${tight ? ": just in time" : ""}.`; c += ` ${all ? `It took ${took} s` : `During the download the network got fast again, so it took only ${took} s, not ${SIZE[q]}`}${tight ? ", and just then the buffer was used up" : ""}.`; }
        else if (gone && !after && !grow) { e += ` This time Juno was back after only ${min(took)}.`; c += ` This time that took only ${took} s.`; }
        add(hit || wait ? L_DONE : [...pick, ...L_DONE], s, e, c, ask);
      }
      const res = s.got.map(x => [NAME[x.q], x.took, x.wait]), i0 = s.out.findIndex((x, i) => x.q !== "L" && s.out.slice(0, i).some(y => y.q === "L")), n0 = i0 < 0 ? -1 : s.out.slice(i0).findIndex(x => x.q === "L"), low = i0 < 0 ? [] : s.out.slice(i0, n0 < 0 ? N : i0 + n0);
      const one = low.length && !s.out.slice(i0 + low.length).some(x => x.q !== "L") && low[0].a >= F && F > 0, tail = s.empty ? [`And for ${min(s.empty)} the stage was empty.`, `And for ${s.empty} s the video stood still.`] : ["Once the story had begun, the stage was never empty.", "Once it was running, the video never stood still."];
      const lead = one ? [`The street was full from minute ${F} to ${U}, but the smaller pictures were on the stage from ${low[0].a} to ${low[low.length - 1].b}.`, `The network was slow from second ${F} to ${U}, but the lower quality was on the screen from ${low[0].a} to ${low[low.length - 1].b}.`]
        : [`The story is over, and ${large(s)} of the 9 pictures were large.${long && F >= s.now ? ` The crowd came at minute ${F}, but by then all of them were here.` : ""}`, `The video is over, and ${large(s)} of the 9 segments were ${co("1080p")}.${long && F >= s.now ? ` The network got slow at second ${F}, but by then all of them were loaded.` : ""}`];
      finish(s);
      add(26, s, `${lead[0]} ${tail[0]}`, `${lead[1]} ${tail[1]}`);
      return res;
    },
    acts: () => BIG.slice().reverse().map(q => ({ k: q, n: { e: "Order an " + q, c: "Load " + NAME[q] }, ic: "download" })),
    act(s, q, add, inp) {
      const { from: F, long } = inp, U = F + long;
      if (!s.you || s.over) Object.assign(s, fresh(true));
      const have = s.have, a = s.now, n = s.got.length + 1, x = fetch(s, q, inp), slow = long > 0 && a < U && x.b > F;
      const e = n === 1 ? `A new story, and now you order. The ${q} is here after ${min(x.took)}, and the story begins. ${long ? `This time you know it: the street is full from minute ${F} to ${U}.` : "The street stays empty today."}`
        : x.wait ? `The ${q} took ${x.took} minutes${slow ? " because of the crowd" : ""}, but you had pictures for only ${have}. So the stage was empty for ${min(x.wait)}.` : `The ${q} took ${min(x.took)}${slow ? " because of the crowd" : ""}${x.took === have ? ", so it was here just in time" : ""}. You have pictures for ${s.have} minutes now.`;
      const c = n === 1 ? `Now you are ${co("pick")}. ${co(NAME[q])} is complete after ${x.took} s, and playback starts. ${long ? `This time you know it: the network is slow from second ${F} to ${U}.` : "The network stays fast."}`
        : x.wait ? `${co("took")} is ${x.took}, but ${co("buffer")} was only ${have}. So the video stood still for ${x.wait} s.` : `${co("took")} is ${x.took}, so ${co("buffer")} is now ${have} - ${x.took} + 6 = ${s.have}.`;
      add([16, ...L_LOAD, ...L_DONE], s, e, c);
      if (n < N) return;
      const R = byRule(inp), mine = large(s), rule = large(R), late = s.out[0].a - R.out[0].a, better = s.empty <= R.empty && mine > rule || s.empty < R.empty && mine >= rule; finish(s);
      const end = late > 0 ? [` But the children waited ${min(late)} longer for the start.`, ` But the viewer waited ${late} s longer for the start.`] : better && long ? [" You knew when the crowd would come. The rule couldn't know that.", ` You knew when the network would get slow. ${co("choose")} couldn't know that.`] : ["", ""];
      add(26, s, `${mine} of 9 pictures were large, and ${s.empty ? `the stage was empty for ${min(s.empty)}` : "once the story had begun, the stage was never empty"}. The rule from before gave ${rule} of 9 and ${R.empty ? `${min(R.empty)} with an empty stage` : "no empty stage"}.${end[0]}`,
        `${mine} of 9 segments were ${co("1080p")}, and once it was running, the video stood still for ${s.empty} s. With ${co("choose")} it was ${rule} of 9 and ${R.empty} s.${end[1]}`);
    },
    draw(s, { inp: { from: F, long, spare }, code: C }) {
      const U = F + long, x = s.over ? null : s.out.find(o => o.a <= s.now && s.now < o.b), full = long > 0 && s.now >= F && s.now < U, last = s.half || s.got[s.got.length - 1], stop = !x && s.out.length > 0 && !s.over;
      const nodes = [{ k: "lib", x: 34, y: 44, pic: C ? "server" : "library", v: C ? "CDN edge" : "library" }, { k: "mid", x: 126, y: 44, hide: true }, { k: "door", x: 158, y: 44, hide: true },
        { k: "stage", x: 236, y: 44, pic: x ? C ? "video" : "photo" : C ? "desktop" : "stage", pw: x ? { L: 68, M: 46, S: 28 }[x.q] : 50, v: x ? C ? `playing: ${NAME[x.q]}` : `on the stage: ${x.q}` : s.over ? "the end" : C ? stop ? "stands still" : "nothing yet" : "empty stage", cls: x ? "on" : stop ? "bad" : "" },
        { k: "kids", x: 327, y: 44, pic: C ? "person" : "child", v: C ? "viewer" : "children", sub: x || s.over ? "" : C ? "waits" : "wait" }];
      if (full) for (const [i, px, py] of [[0, 80, 15], [1, 113, 15], [2, 146, 15], [3, 80, 73], [4, 113, 73], [5, 146, 73]]) if (!C) nodes.push({ k: "man" + i, x: px, y: py, pic: "people", pw: 30, v: "" });
      // the picture of time: Juno's trips above, the stage below. What is right of the line is still waiting for its turn
      const top = Math.ceil(Math.max(60, s.now, ...s.out.map(o => o.b)) / 10) * 10, left = 26, ppm = (326 - left) / top, y1 = 26, y3 = 110, HIGH = { L: 48, M: 32, S: 16 }, sh = [];
      const bar = (k, a, b, y, h, v, cls, fill) => { sh.push({ s: "poly", k, pts: [[a, y], [b, y], [b, y + h], [a, y + h]], cls, fill }); if (v && (b - a) * ppm > v.length * 7.4 + 5) sh.push({ s: "text", k: k + "t", x: (a + b) / 2, y: y + h / 2, v }); };
      const seen = s.you ? U : Math.min(U, s.now), wide = (seen - F) * ppm; if (long && seen > F) { sh.push({ s: "poly", k: "crowd", pts: [[F, 0], [seen, 0], [seen, y3], [F, y3]], fill: "color-mix(in srgb, var(--warn) 17%, transparent)", line: "none" }); if (wide > 34) sh.push({ s: "text", k: "crowdt", x: (F + seen) / 2, y: 11, v: C ? "slow" : wide > 80 ? "street full" : "full" }); }
      if (C) for (const q of BIG) sh.push({ s: "line", k: "y" + q, a: [0, y3 - HIGH[q]], b: [top, y3 - HIGH[q]], cls: "dim" }, { s: "text", k: "yt" + q, x: -26 / ppm, y: y3 - HIGH[q], v: NAME[q] });
      s.got.forEach((g, i) => bar("g" + i, g.a, g.b, y1, 20, C ? NAME[g.q] : g.q, "seen", "var(--acsoft)")); if (s.half) bar("g" + s.got.length, s.half.a, s.now, y1, 20, "", "wait", "var(--card)");
      s.out.forEach((o, i) => { const h = HIGH[o.q], p = s.out[i - 1]; if (p && p.b < o.a) { bar("no" + i, p.b, o.a, y3 - 16, 16, "", "bad", "var(--badbg)"); if ((o.a - p.b) * ppm > 24) sh.push({ s: "text", k: "not" + i, x: (p.b + o.a) / 2, y: y3 - 26, v: C ? "wait" : "empty" }); } bar("o" + i, o.a, o.b, y3 - h, h, C ? "" : o.q, !s.over && o === x ? "on" : o.a > s.now ? "wait" : "seen", o.a > s.now ? "var(--card)" : "var(--acsoft)"); });
      sh.push({ s: "text", k: "n1", x: -26 / ppm, y: y1 + 10, v: C ? "load" : "Juno" }); if (!C) sh.push({ s: "text", k: "n2", x: -26 / ppm, y: y3 - 16, v: "stage" });
      sh.push({ s: "line", k: "now", a: [s.now, 0], b: [s.now, y3 + 12], cls: "on" }); if (!s.over && s.have) sh.push({ s: "arrow", k: "have", a: [s.now, y3 + 9], b: [s.now + s.have, y3 + 9], cls: "on" });
      return [
        { t: "graph", k: "fair", h: 104, mw: 480, cap: C ? "Fast: 1, 2 or 4 s for a segment. Slow: 6, 12 or 24 s" : "S takes 1 minute, M 2, L 4. In a crowd: 6, 12, 24", alt: C ? "The CDN edge, the network, the player and the viewer" : "The library, the street, the stage and the children", nodes,
          edges: [{ a: "lib", b: "mid", k: "s1", v: C ? full ? "1 Mbit/s" : "6 Mbit/s" : "street", cls: full ? "bad" : "" }, { a: "mid", b: "stage", k: "s2", cls: full ? "bad" : "" }], msgs: last && !s.over ? [{ k: "j" + s.got.length + (s.half ? "h" : ""), a: "lib", b: "door", v: C ? NAME[last.q] : "Juno: " + last.q, cls: s.half ? "bad" : "" }] : [] },
        { t: "scene", k: "time", h: 156, mw: 520, axes: true, down: true, x: [-left / ppm, top], y: [0, 122], xt: Array.from({ length: top / 10 + 1 }, (_, i) => i * 10), yt: [], shapes: sh, cap: s.over ? C ? `Second ${s.now}. The video is over` : `Minute ${s.now}. The story is over` : C ? `Second ${s.now}. In the buffer: ${s.have} s of video` : `Minute ${s.now}. You have pictures for ${min(s.have)}`, alt: C ? "Downloads and playback along time" : "Juno's trips and the pictures on the stage along time" },
        s.got.length && !s.over && !s.half && { t: "bars", k: "next", more: true, half: true, max: 24, cap: C ? "How long the next download should take" : "How long the next trip should take", items: BIG.slice().reverse().map(q => { const v = SIZE[q] / s.speed, ok = v <= s.have - spare; return { k: q, n: C ? NAME[q] : q, v: Math.min(v, 24), show: r1(v) + (C ? " s" : " min"), cls: ok ? "ok" : "" }; }) },
        { t: "vars", k: "sum", more: true, half: true, items: (s.got.length && !s.over && !s.half ? [[C ? "fits" : "Fits your rule", `up to ${Math.max(0, s.have - spare)}${C ? " s" : " min"}`]] : []).concat(C ? [["1080p", `${large(s)} of ${s.out.length}`], ["stood still", s.empty + " s"]] : [["Large pictures", `${large(s)} of ${s.out.length}`], ["Empty after the start", min(s.empty)]]) },
      ];
    },
    goals: [
      { n: { e: "Crowd from minute 13 to 31: order yourself, show 6 large pictures or more, and no empty stage after the start", c: "Slow from second 13 to 31: pick yourself, get 6 segments in 1080p or more, and never stand still after the start" }, hint: { e: "Small pictures come quickly. When do you need a big reserve?", c: "Low quality loads quickly. When do you need a full buffer?" }, how: { e: "It orders small ones at first, so a reserve grows before the crowd comes. Then it orders only large ones, and the reserve lasts through the crowd.", c: "It loads 240p at first, so the buffer grows before the slow part. Then it loads only 1080p, and the buffer lasts through the slow part." }, ok: x => x.s.you && x.s.over && x.inp.from === 13 && x.inp.long === 18 && large(x.s) >= 6 && !x.s.empty, by: { inp: { from: 13, long: 18, spare: 4 }, acts: ["S", "S", "S", "L", "L", "L", "L", "L", "L"] } },
      { n: { e: "Leave 8 minutes or more to spare, follow the rule, and find a crowd that still empties the stage", c: "Keep SPARE at 8 or more, and find a slow part in which choose still lets the video stand still" }, hint: { e: "A reserve grows with time. When must the crowd come so that it's still small?", c: "The buffer grows with time. When must the slow part begin so that it's still small?" }, how: { e: "The crowd comes at minute 8 already. By then only a few pictures are in reserve, so the stage gets empty although you wanted 8 to spare.", c: "The slow part begins at second 8 already. By then only a few seconds are in the buffer, so the video stands still although SPARE is 8." }, ok: x => x.end && !x.s.you && x.inp.spare >= 8 && x.s.empty > 0, by: { inp: { from: 8, long: 18, spare: 8 } } },
      { n: { e: "Crowd from minute 13 to 31: show 7 large pictures, and no empty stage after the start. More isn't possible", c: "Slow from second 13 to 31: 7 segments in 1080p, and never stand still after the start. More isn't possible" }, hint: { e: "At the start nothing is on the stage yet. What could you order there, if waiting is allowed?", c: "Before the start, nothing can stand still yet. What could you load there, if waiting is allowed?" }, how: { e: "It orders the very first picture large. The children wait 4 minutes for the start, but nothing can run out yet. Then two small ones fill the reserve.", c: "It loads the very first segment in 1080p. The start takes 4 s, but nothing can run out yet. Then two small ones fill the buffer." }, ok: x => x.s.you && x.s.over && x.inp.from === 13 && x.inp.long === 18 && large(x.s) >= 7 && !x.s.empty, by: { inp: { from: 13, long: 18, spare: 4 }, acts: ["L", "S", "S", "L", "L", "L", "L", "L", "L"] } },
    ],
    think: ["Ask who knows what. <b>Only the player knows how fast its line is and how much it has in reserve.</b> So the player chooses, and the servers only hand out files.", "Compare two times: how long will the next piece take, and how long does the reserve last? What lies between them is your safety.", "A reserve hides a short problem. But for the same reason, every change becomes visible late.", "More to spare usually means fewer stops, but also more small pictures. Nobody can see the next crowd coming, so there's no perfect number."],
    life: ["You buy milk before the last bottle is empty. How early? That depends on how long shopping takes, and on how long the bottle lasts.", "On a long walk in the heat, you fill your bottle at every tap, because you don't know how far it is to the next one.", "A music app loads the next songs while the line is good. In the tunnel the music goes on, and nobody notices anything."],
    map: [["One picture of the story", "A segment: 6 s of video in this program"], ["The same picture as S, M and L", "The bitrate ladder <code>SIZES</code>: made by transcoding, listed in the manifest"], ["The library", "A CDN edge: it hands out files and decides nothing"], ["Juno on her way through the street", "A download over the network"], ["You, at the stage", "The player, with <code>choose</code>"], ["How long the last trip took", "<code>speed</code>, measured with the last download"], ["Pictures for 10 minutes, 4 of them to spare", "<code>buffer</code> is 10, and <code>SPARE</code> is 4"], ["An empty stage in the middle of the story", "Rebuffering: <code>wait</code> is above 0 after the first segment"]],
    limit: "The sizes and speeds are invented. Juno could tell you that the crowd has gone, but a player can only measure. A CDN edge sends copies, so thousands of players can load the same segment at once. Real players look at more than one download, and they stop loading when the reserve is big enough. Some give up a slow download, or load blurry parts again if there's time.",
    py: (inp, acts) => acts.length ? `RESULT, acts = play(${N}), ${JSON.stringify(acts.map(q => NAME[q]))}
for i in range(0, len(acts), ${N}):
    mine = iter(acts[i:i + ${N}])
    RESULT = play(len(acts[i:i + ${N}]), lambda speed, buffer: next(mine))` : `play(${N})`,
    out: R => R.steps[R.steps.length - 1].s.got.map(x => [NAME[x.q], x.took, x.wait]),
  });
})();
// ==== hld.uber ====
{
// Which data may a ride service forget? Three helpers say every minute where they are, a promise is made only once, and the wind clears the table.
(() => {
  const ABC = "ABCDEFGH", WHO = [["Mia", "d1", "her", "she", 0, 1], ["Ravi", "d2", "him", "he", 3, 1], ["Suna", "d3", "her", "she", 7, -1]], ALL = [0, 1, 2];
  const THING = ["a wardrobe", "a piano", "a sofa", "a stove", "a statue", "a bathtub", "a big mirror", "a bed"];
  const co = t => `<code>${t}</code>`, nm = i => WHO[i][0], id = i => co(WHO[i][1]), her = i => WHO[i][2], she = i => WHO[i][3], row = r => "row " + ABC[r], big = t => t[0].toUpperCase() + t.slice(1);
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], mins = n => n === 1 ? "a minute" : n + " minutes", rounds = n => n === 1 ? "1 round" : n + " rounds", rows = n => n === 1 ? "one row" : n + " rows", cells = n => n === 1 ? "1 cell" : n + " cells";

  const ASK = T => `    def request(self, rider, cell):  # once for each ride
        free = [d for d in self.latest if d not in ${T}]
        if not free:
            return None
        def cells_away(d):
            return abs(self.latest[d] - cell)
        near = min(free, key=cells_away)
        ${T}[near] = rider${T === "trips" ? "  # a row in the database" : ""}
        return near

server = Dispatch()  # after a crash: once more`;
  const PING = `    def ping(self, driver, cell):  # every few seconds
        self.latest[driver] = cell  # the old cell is gone
`;
  const SRC = {
    none: `class Dispatch:  # one server and its memory
    def __init__(self):
        self.latest = {}  # driver: newest cell
        self.trips = {}  # driver: rider

${PING}
${ASK("self.trips")}`,
    trips: `trips = {}  # in the database

class Dispatch:  # one server and its memory
    def __init__(self):
        self.latest = {}  # driver: newest cell

${PING}
${ASK("trips")}`,
    all: `trips, locations = {}, []  # both in the database

class Dispatch:  # one server and its memory
    def __init__(self):
        self.latest = dict(locations)  # the last row counts
        self.queue = []  # pings that wait

    def ping(self, driver, cell):  # every few seconds
        self.queue.append((driver, cell))

    def write_next(self):  # one write in each round
        driver, cell = self.queue.pop(0)
        locations.append((driver, cell))
        self.latest[driver] = cell

${ASK("trips")}`,
  };
  const at = (M, ...T) => T.map(t => SRC[M].split("\n").findIndex(l => l.includes(t)) + 1);   // the numbers of these lines
  const L = {
    ping: M => M === "all" ? at(M, "self.queue.append", "driver, cell = self", "locations.append", "self.latest[driver]") : at(M, "self.latest[driver]"),
    none: M => at(M, "free = [", "if not free", "return None"), one: M => at(M, "free = [", "if not free", "near = min", "return abs", "[near] = rider", "return near"),
    born: M => M === "all" ? at(M, "self.latest = dict", "self.queue = []") : M === "none" ? at(M, "self.latest = {}", "self.trips = {}") : at(M, "self.latest = {}"),
  };

  // what is really going on: at, go (the way they walk), job. What the desk knows: latest, told (from which minute), trips. all: rows in the book, queue
  const fresh = () => ({ t: 0, at: WHO.map(w => w[4]), go: WHO.map(w => w[5]), job: [null, null, null], latest: {}, told: {}, trips: {}, rows: [], queue: [], buyers: [], winds: 0, out: [], now: "", fell: [], blind: false, wrong: 0 });
  const known = s => ALL.filter(i => i in s.latest), idle = s => ALL.filter(i => s.job[i] === null), least = (L, f) => L.length ? L.reduce((a, i) => f(i) < f(a) ? i : a) : null;
  const note = s => s.out.push([Object.fromEntries(known(s).map(i => [WHO[i][1], s.latest[i]])), Object.fromEntries(Object.keys(s.trips).map(i => [WHO[i][1], "r" + s.trips[i]])), s.queue.length]);
  const walk = s => ALL.forEach(i => { const j = s.job[i]; if (j !== null) s.at[i] += Math.sign(j - s.at[i]); else { if (s.at[i] + s.go[i] < 0 || s.at[i] + s.go[i] > 7) s.go[i] *= -1; s.at[i] += s.go[i]; } });
  const twice = s => s.buyers.filter(b => b.double);

  // a minute goes by: everybody walks one row and says where they are
  function tick(s, add, { write: M }, ask) {
    const first = !s.t, wiped = !first && !known(s).length, was = s.at.slice(), P = Object.keys(s.trips).map(Number); walk(s); s.t++; s.now = "tick";
    let e, c;
    if (M !== "all") {
      ALL.forEach(i => { s.latest[i] = s.at[i]; s.told[i] = s.t; });
      const lost = ALL.filter(i => s.job[i] !== null && !P.includes(i)), came = ALL.filter(i => s.job[i] === s.at[i] && was[i] !== s.at[i]), way = ALL.filter(i => s.job[i] !== null && s.job[i] !== s.at[i]), D = twice(s), still = ALL.every(i => was[i] === s.at[i]);
      if (first) { e = "All three say by radio which row they're in, and you put a paper figure there for each. After one minute you know where everybody is."; c = `Each driver sends a ping with their cell, and ${co("ping")} keeps it in ${co("latest")}. After one round the server knows where everybody is.`; }
      else if (wiped) {
        e = `You haven't done anything, and all three figures are back: everybody says their row every minute anyway.${lost.length > 1 ? " But the flags aren't back: you made those promises only once, and no message repeats them." : lost.length ? " But the flag isn't back: you made that promise only once, and no message repeats it." : P.length ? ` And what you promised is in the book: ${and(P.map(nm))} ${P.length > 1 ? "have" : "has"} a job.` : ""}`;
        c = `Nobody has repaired anything, and ${co("latest")} is complete again: every driver sends a ping in each round anyway.${lost.length ? ` But ${co("trips")} stays empty: a trip is assigned only once, and no ping repeats it.` : P.length ? ` And the ${P.length > 1 ? "trips" : "trip"} of ${and(P.map(id))} ${P.length > 1 ? "are" : "is"} in the database.` : ""}`;
      } else if (s.t === 2) { e = "Everybody has walked on and says the new row, so you move the figures. Nobody needs the old rows any more: you want to know who is near now."; c = `The new pings overwrite the old cells. To find a car, only the newest cell counts, so ${co("latest")} never needs more than one entry for each driver.`; }
      else { e = still ? "Three messages again, but nobody has moved: all three are helping their buyers." : "Three new messages, and you move the figures."; c = still ? `Three pings again, and nothing in ${co("latest")} changes.` : `Three new pings overwrite the old cells in ${co("latest")}.`; }
      if (D.length && !wiped) {
        const w = D[D.length - 1].who, F = idle(s); e = `A minute later, ${nm(w)} ${s.at[w] === s.job[w] ? "is still busy in" : `is still on ${her(w) === "him" ? "his" : "her"} way to`} ${row(s.job[w])}. The buyer in ${row(D[D.length - 1].row)} waits for ${her(w)} for nothing${F.length ? `, although ${and(F.map(nm))} ${F.length > 1 ? "have" : "has"} no job` : ""}.`;
        c = `One round later, ${id(w)} is still ${s.at[w] === s.job[w] ? "busy with" : "on the way to"} ${co("r" + s.buyers.find(b => b.who === w).id)}. ${co("r" + D[D.length - 1].id)} waits for nothing${F.length ? `, although ${and(F.map(id))} ${F.length > 1 ? "have" : "has"} no rider` : ""}.`;
      } else if (!wiped && came.length + way.length) { const his = i => her(i) === "him" ? "his" : "her"; e += " " + and(came.map(i => `${nm(i)} has reached ${his(i)} buyer`).concat(way.map(i => `${nm(i)} is on ${his(i)} way to ${row(s.job[i])}`))) + "."; c += " " + and(came.map(i => `${id(i)} has reached the rider`).concat(way.map(i => `${id(i)} is on the way to cell ${s.job[i]}`))) + "."; }
    } else {
      ALL.forEach(i => s.queue.push([i, s.at[i], s.t])); const [i, r, m] = s.queue.shift(), old = s.t - m, wait = s.queue.length; s.rows.push([i, r, m]); s.latest[i] = r; s.told[i] = m;
      if (first) { e = `Three messages come in. You write ${nm(i)}'s in the book first, and then you put ${her(i)} figure on the map. Between the phone calls you manage only one line like that in a minute, so two messages wait.`; c = `Three pings come in and wait in ${co("queue")} until they're in the database. Here it manages one of them in a round: ${co("write_next")} stores the ping of ${id(i)}, and two wait.`; }
      else if (!old) { e = `Three new messages. You write down the first: ${nm(i)}, ${row(r)}. The other two wait.`; c = `Three new pings. ${co("write_next")} stores the first: ${id(i)} in cell ${r}. The other two wait in ${co("queue")}.`; }
      else { const moved = s.at[i] !== r; e = `Three more messages, but you write down the oldest: ${nm(i)}, ${row(r)}. That was ${mins(old)} ago, and ${moved ? `by now ${she(i)}'s in ${row(s.at[i])}` : `${she(i)}'s still there`}. ${wait} messages wait.`; c = `Three more pings, but ${co("write_next")} takes the oldest: ${id(i)} in cell ${r}. It's ${rounds(old)} old, and ${moved ? `by now ${id(i)} is in cell ${s.at[i]}` : `${id(i)} is still there`}. ${wait} pings wait.`; }
    }
    note(s); add(L.ping(M), s, e, c, ask);
  }

  // the wind clears the table. A crash works like that: a new server starts with an empty memory
  function gust(s, add, { write: M }, ask) {
    const had = known(s).length, P = Object.keys(s.trips).map(Number), wait = s.queue.length; let e, c; s.fell = known(s); s.now = "wind"; s.winds++; if (s.buyers.length) s.buyers[s.buyers.length - 1].storm = true; s.latest = {}; s.told = {}; s.queue = [];
    if (M === "none") {
      s.trips = {};
      e = !had ? "Another gust of wind. But your map was empty anyway." : P.length ? `A gust of wind clears your table: the figures are gone, and so ${P.length > 1 ? "are the flags" : "is the flag"}. Now you don't know where anybody is, or what you promised.` : "A gust of wind clears your table, and all the figures are gone. Now you don't know where anybody is.";
      c = !had ? `The new server crashes as well. But ${co("latest")} was empty anyway.` : `The server crashes, and ${co("Dispatch()")} starts a new one. ${co("latest")} and ${co("trips")} are empty now, because both were only in memory.`;
    } else if (M === "trips") {
      e = !had ? "Another gust of wind. But your map was empty anyway." : `A gust of wind clears your table, and all the figures are gone. ${P.length ? "The book is too heavy for the wind. So you still know what you promised, but not where anybody is." : "Now you don't know where anybody is."}`;
      c = !had ? `The new server crashes as well. But ${co("latest")} was empty anyway.` : `The server crashes, and ${co("Dispatch()")} starts a new one. ${co("latest")} is empty now. ${co("trips")} is in the database, so it's still there.`;
    } else {
      add(null, s, `A gust of wind clears your table: the figures are gone${wait ? ", and so are the messages that waited" : ""}. The book is too heavy for the wind.`, `The server crashes. What was in its memory is gone: ${co("latest")}${wait ? `, and the pings in ${co("queue")}` : ""}. The database is still there.`, ask);
      ask = null; s.now = "read"; for (const [i, r, m] of s.rows) { s.latest[i] = r; s.told[i] = m; }
      const K = known(s), old = K.filter(i => s.told[i] < s.t);
      e = `You put the figures back as the book says. ${old.length ? `But it only says where ${and(old.map(nm))} ${old.length > 1 ? "were" : "was"} some time ago.` : K.length ? `But so far it knows only ${and(K.map(nm))}.` : "But it's still empty."}`;
      c = `A new server starts, and it reads ${co("locations")} from the database. ${old.length ? `But for ${and(old.map(id))} the rows are old.` : K.length ? `But so far there's a row only for ${and(K.map(id))}.` : "But it's still empty."}`;
    }
    note(s); add(L.born(M), s, e, c, ask);
  }

  // who is the nearest free helper, as far as the map and the notes say?
  const choice = (s, r) => { const K = known(s), F = K.filter(i => !(i in s.trips)), far = i => Math.abs(s.latest[i] - r), real = i => Math.abs(s.at[i] - r), w = least(F, far), best = least(idle(s), real); return { K, F, far, real, w, best, twice: w !== null && s.job[w] !== null, skip: w === null ? null : least(K.filter(i => i in s.trips && far(i) < far(w)), far), worse: w !== null && best !== null && s.job[w] === null && real(best) < real(w) }; };

  // a buyer in this row phones
  function phone(s, r, add, { write: M }, ask) {
    let b = s.buyers.find(x => x.row === r); const again = !!b; s.now = "phone";
    if (b && b.who !== null) {
      const w = b.who, way = Math.abs(s.at[w] - r), here = `The buyer in ${row(r)} phones again: where is ${nm(w)}?`, rider = co("r" + b.id), first = s.buyers.find(x => x.who === w);
      return add(null, s, b.double ? `${here} ${big(she(w))} has another buyer in ${row(s.job[w])}, and nobody can be in two places.` : way ? `${here} On ${her(w) === "him" ? "his" : "her"} way: ${way === 1 ? "one more row" : way + " more rows"} to walk.` : `${here} But ${she(w)}'s there already.`,
        b.double ? `${rider} asks where ${id(w)} is. But ${id(w)} belongs to ${co("r" + first.id)} already.` : way ? `${rider} asks where ${id(w)} is: ${cells(way)} away.` : `${rider} asks where ${id(w)} is: in the same cell.`);
    }
    if (!b) s.buyers.push(b = { row: r, id: s.buyers.length + 1, who: null, double: false });
    const { K, F, far, real, w, best, twice: dbl, skip, worse } = choice(s, r), rider = co("r" + b.id), lead = again ? `The buyer in ${row(r)} phones again.` : `A buyer in ${row(r)} has bought ${THING[b.id - 1]} and phones for help.`, lc = `${rider} ${again ? "asks again for a car" : "requests a car"} in cell ${r}.`;
    let e, c;
    if (w === null) {
      const near = best === null || real(best) > 2 ? "" : ` And yet ${nm(best)} is ${real(best) ? `only ${rows(real(best))} away` : "in the same row"}.`, nc = !near ? "" : ` And yet ${id(best)} is ${real(best) ? `only ${cells(real(best))} away` : "in the same cell"}.`;
      e = K.length ? `${lead} But everybody on your map has a job already. Carrying takes longer than these few minutes, so this buyer gets no helper.` : `${lead} But your map is empty, so you can't promise anything.${near}`;
      c = K.length ? `${lc} But every driver in ${co("latest")} has a rider already, and in these few rounds no trip ends. So ${co("request")} returns ${co("None")}.` : `${lc} But ${co("latest")} is empty, so ${co("request")} returns ${co("None")}.${nc}`;
      if (!K.length && best !== null && !real(best)) s.blind = true;
    } else {
      const tie = F.filter(i => far(i) === far(w)), alone = K.length === 1, firstNote = !Object.keys(s.trips).length && !s.winds;
      const yes = `you promise: ${nm(w)} is coming.`, why = dbl ? `On your map ${nm(w)} is nearest, and no flag says that ${she(w)} has a job. So once more ${yes}` : alone ? `Only ${nm(w)} is on your map so far, so ${yes}` : skip !== null ? `${nm(skip)} would be nearest, but the ${M === "none" ? "flag" : "book"} says that ${she(skip)} has a job. So ${yes}` : tie.length > 1 ? `On your map ${and(tie.map(nm))} are equally near. You take the upper one, and ${yes}` : `On your map ${nm(w)} is nearest, so ${yes}`;
      const wc = dbl ? `In ${co("latest")}, ${id(w)} is nearest, and since the crash ${co("trips")} doesn't know about ${co("r" + s.buyers.find(x => x.who === w).id)}. So ${id(w)} gets a second rider: a double booking.` : alone ? `Only ${id(w)} is in ${co("latest")} so far, so ${co("request")} takes it.` : skip !== null ? `${id(skip)} would be nearest, but it's in ${co("trips")}. So ${co("request")} takes ${id(w)}.` : tie.length > 1 ? `In ${co("latest")}, ${and(tie.map(id))} are equally near, and ${co("min")} takes the first.` : `In ${co("latest")}, ${id(w)} is nearest, so ${co("request")} takes it.`;
      const memo = dbl ? "" : M === "none" ? firstNote ? ` To remember it, you put a paper flag next to ${her(w) === "him" ? "his" : "her"} figure.` : " That's one more paper flag." : M === "trips" ? firstNote ? " You write that in the book: one line for each promise." : " That's one more line in the book." : " A promise goes into the book at once.";
      const mc = dbl ? "" : M === "none" ? ` The trip goes into ${co("trips")}, which is in memory, too.` : ` The trip goes into ${co("trips")}: a row in the database.`;
      const stale = worse && s.told[w] < s.t ? ` But the map is old: ${nm(w)} is in ${row(s.at[w])} by now, and ${nm(best)} is ${real(best) ? "nearer" : "standing right next to the buyer"}.` : worse ? ` But ${nm(best)} is nearer: ${her(best) === "him" ? "his" : "her"} message still waits.` : "";
      const sc = worse && s.told[w] < s.t ? ` But ${co("latest")} is old: ${id(w)} is in cell ${s.at[w]} by now, and ${id(best)} is ${real(best) ? "nearer" : "in the rider's cell"}.` : worse ? ` But ${id(best)} is nearer: their ping still waits.` : "";
      e = `${lead} ${why}${stale || memo}`; c = `${lc} ${wc}${sc || mc}`;
      if (M === "all" && worse) s.wrong = Math.max(s.wrong, real(w) - real(best));
      s.trips[w] = b.id; b.who = w; b.double = dbl; if (s.job[w] === null) s.job[w] = r;
    }
    note(s); add(w === null ? L.none(M) : L.one(M), s, e, c, ask);
  }

  // the two places in the story where people guess wrong
  const askBack = { q: { e: "Your map is empty. What do you have to do to get all three figures back?", c: `After the crash, ${co("latest")} is empty. What has to be done to get the three positions back?` }, opts: [{ e: "Call each of them and ask", c: "The server asks each driver" }, { e: "Look it up in your notes", c: "Somebody loads them from the database" }, { e: "Nothing: only wait a minute", c: "Nothing: the next pings bring them" }], a: 2,
    why: { e: "You could call them, but you don't have to. Everybody says their row every minute anyway, so the next three messages fill the map again.", c: "Every driver sends their position again within seconds anyway. So the next round of pings fills the index, and nobody has to ask or load anything." } };
  const askWho = (s, r, M) => { const { w, skip, twice: dbl, worse, best } = choice(s, r); if (w === null || !dbl && skip === null && !worse) return null;
    return { q: { e: `A buyer in ${row(r)} phones for help. Who do you send, going only by your table?`, c: `A rider requests a car in cell ${r}. Which driver does ${co("request")} return?` }, opts: ALL.map(i => ({ e: nm(i), c: WHO[i][1] })), a: w,
      why: dbl ? { e: `On your map ${she(w)}'s nearest, and nothing there says that ${she(w)} has a job: the flag is gone. You can only go by what is on your table.`, c: `It's nearest in ${co("latest")}, and ${co("trips")} is empty since the crash. The program can only go by what is in its memory.` }
        : worse ? { e: `You can only go by what is on your table, and there ${nm(w)} is nearest${skip !== null ? " of those without a job" : ""}. That ${nm(best)} is nearer now, you'd know only from a message that still waits.`, c: `The program can only go by ${co("latest")}, and there ${id(w)} is the nearest free driver. That ${id(best)} is nearer now is in a ping that still waits.` }
        : { e: `${nm(skip)} is nearer, but the ${M === "none" ? "flag" : "book"} says that ${she(skip)} has a job. So only the others count, and of them ${nm(w)} is nearest.`, c: `${id(skip)} is nearer, but it's in ${co("trips")}. So only the other drivers are free, and of them ${id(w)} is nearest.` } }; };
  const askOld = { q: { e: "Every minute brings three messages, and you manage one line. What does your map show after minute 3?", c: `Every round brings three pings, and the database manages one write. What is in ${co("latest")} after round 3?` }, opts: [{ e: "Where all three are in minute 3", c: "The cells of round 3" }, { e: "Where all three were in minute 1", c: "The cells of round 1" }, { e: "Only where Mia is", c: "Only the cell of d1" }], a: 1,
    why: { e: "You write the messages down in the order in which they came. After three minutes you've only just finished the three from minute 1.", c: "The queue is worked off from the front. After three rounds, only the three pings of round 1 are done." } };

  PLAY({
    id: "hld.uber",
    name: { e: "Wind! Your map is empty. What comes back by itself?", c: "Crash test: what has to be in the database?" },
    aim: { e: "Find out what must be written down, and what may be forgotten.", c: "Find out what must go into the database, and what may stay in memory." },
    link: { e: "The helpers are the drivers, the buyers are the riders. Where a helper is comes again every minute, so you may forget it. Who goes to whom is a promise: that's stored.", c: "ping keeps only the newest cell of each driver in memory. request takes the nearest free driver. A trip is assigned only once, so that's what the database is for." },
    story: { e: "You sit at the desk of a huge flea market. Three helpers with carts carry heavy things, and you send them to the buyers.", c: "Drivers send their position every few seconds, and riders ask for a car. One dispatch server brings them together. It can crash." },
    task: { e: "Find out what the wind takes, and how you get it back.", c: "Find out what a crash takes, and how the server gets it back." },
    press: { e: "Press a row of the market: a buyer there phones and needs a helper.", c: "Press a cell: a rider there requests a car." },
    watch: { e: "What is on your map again a minute after the wind, and what isn't?", c: "What does the server know again one round after the crash, and what doesn't it know?" },
    got: { e: "You hear every minute where somebody is. So you may forget it: the next message brings it back. A promise is made only once. If you don't write it down, the wind can take it, and somebody waits for nothing.", c: "Positions come again and again, so the newest one in memory is enough. A trip is assigned only once. If only the memory knows it, a crash loses it, and the same driver can get a second rider." },
    quiz: { q: { e: "Your phone breaks, and nothing on it was saved anywhere else. What can't a new phone find out again?", c: "A server loses everything in its memory. What must have been in the database?" },
      opts: [{ e: "Where you are", c: "Where each scooter is, sent every 5 seconds" }, { e: "The note that you typed yesterday", c: "The order that a customer placed a minute ago" }, { e: "What the weather will be like tomorrow", c: "Who is online, known from a signal every 10 seconds" }], a: 1,
      why: { e: "Your place and the weather are sent again and again, so a new phone knows them in a moment. You typed the note only once. That's why such things need a safe copy.", c: "Positions and signals arrive again within seconds. The order was sent only once, so nothing brings it back. Write down what doesn't come again." } },
    start: { write: "trips", wind: 2, first: 2, second: 1 },
    turn: { inp: { write: "none", wind: 2, first: 2, second: 1 }, e: "The same day, but now you write nothing in the book. Who do you send to the second buyer?", c: "The same crash, but now nothing is in the database. Who is sent to the second rider?" },
    inputs: [
      { k: "write", n: { e: "What you write in the book", c: "What goes into the database" }, t: "pick", opts: [["none", { e: "Nothing", c: "Nothing" }], ["trips", { e: "Each promise", c: "Trips" }], ["all", { e: "Each promise and each message", c: "Trips and every ping" }]] },
      { k: "wind", n: { e: "The wind comes", c: "The server crashes" }, t: "range", min: 0, max: 3, fmt: (v, code) => v ? code ? "after round " + v : "after minute " + v : "never" },
      { k: "first", n: { e: "The first buyer is in row", c: "The first rider is in cell" }, t: "range", min: 0, max: 7, fmt: (v, code) => code ? v : ABC[v] },
      { k: "second", n: { e: "The second buyer is in row", c: "The second rider is in cell" }, t: "range", min: 0, max: 7, fmt: (v, code) => code ? v : ABC[v] },
    ],
    keep: true,
    fix(inp, key) { if (inp.first === inp.second) { const k = key === "second" ? "first" : "second"; inp[k] += inp[k] < 7 ? 1 : -1; } return inp; },
    tries: [
      { n: { e: "The wind comes sooner", c: "The crash comes sooner" }, inp: { write: "trips", wind: 1, first: 5, second: 4 } },
      { n: { e: "Write down everything", c: "Every ping in the database" }, inp: { write: "all", wind: 0, first: 2, second: 4 } },
      { n: { e: "A day without wind", c: "No crash" }, inp: { write: "none", wind: 0, first: 2, second: 1 } },
    ],
    random(r) { const write = ["none", "trips", "all"][Math.floor(r() * 3)], first = 1 + Math.floor(r() * 6), near = first + (r() < .5 ? 1 : -1); return { write, wind: write === "all" ? [0, 0, 0, 2, 3][Math.floor(r() * 5)] : 1 + Math.floor(r() * 2.4), first, second: write === "all" ? (first + 1 + Math.floor(r() * 7)) % 8 : near }; },
    hint: { e: "Decide what you write in the book, and when the wind comes.", c: "Decide what goes into the database, and when the server crashes." },
    code: ({ write }) => SRC[write],
    run(inp, add) {
      const { write: M, wind, first, second } = inp, s = fresh(), all = M === "all"; s.now = "start";
      add(null, s, `Mia, Ravi and Suna push their carts through the market, and you can't see them. It's too much to keep in your head, so all you know is what's on your table. The map is still empty${all ? ", and everything that you hear goes into the book, so that nothing is lost" : M === "trips" ? ", and the book is for your promises" : ", and you don't use the book today"}.`,
        `Three drivers are on the road, and a new server has just started. ${co("latest")} is empty: it doesn't know yet where anybody is.${all ? ` This team wants to lose nothing, so every ping goes into the database first.` : M === "trips" ? ` ${co("trips")} is a table in the database.` : " Nothing goes into the database here."}`);
      const back = n => wind === n - 1 && !all ? askBack : null, storm = n => { if (wind === n) gust(s, add, inp); };
      tick(s, add, inp); phone(s, first, add, inp); storm(1);
      tick(s, add, inp, back(2)); storm(2);
      tick(s, add, inp, all && !wind ? askOld : back(3)); phone(s, second, add, inp, askWho(s, second, M)); storm(3);
      tick(s, add, inp, back(4));
      const D = twice(s), n = s.t * 3, two = s.buyers.filter(b => b.who !== null).length, lost = ALL.filter(i => s.job[i] !== null && !(i in s.trips)); s.now = "end";
      const E = all ? wind ? [`The wind took the messages that waited, and the book knew only ${wind === 1 ? "Mia" : "old rows"}. If you had written down only the promises, the next three messages would have filled your map.`, `The crash took the pings in ${co("queue")}, and ${co("locations")} knew only ${wind === 1 ? id(0) : "old cells"}. If only trips had been stored, the next three pings would have filled ${co("latest")}.`]
          : [`You got ${n} messages and wrote down ${s.rows.length} of them. ${s.queue.length} still wait, and every minute it's 2 more, so your map gets older and older.`, `${n} pings came in, and ${s.rows.length} of them are in the database. ${s.queue.length} still wait, and every round it's 2 more, so ${co("latest")} gets older and older.`]
        : M === "trips" ? wind ? [`The places came back by radio, and your promises were in the book. You got ${n} messages about places and wrote down none of them, only your ${two === 1 ? "promise" : two + " promises"}.`, `The positions came back with the next pings, and the trips were in the database. Of ${n} pings none was stored, only the ${two === 1 ? "trip" : two + " trips"}.`]
          : [`You got ${n} messages about places and wrote down none of them, only your ${two === 1 ? "promise" : two + " promises"}. The places would come back after any wind, and the book is safe from it.`, `${n} pings came in, and none was stored, only the ${two === 1 ? "trip" : two + " trips"}. The positions would come back after any crash, and the trips are stored.`]
        : D.length ? [`The places came back by themselves, but the promise didn't: you made it only once. So now you have promised ${nm(D[0].who)} to two buyers.`, `The positions came back by themselves, but the trip didn't: it was assigned only once, and it was only in memory. So now ${id(D[0].who)} has two riders.`]
        : lost.length ? [`It went well this time, but that was luck: since the wind, nothing on your table says that ${and(lost.map(nm))} ${lost.length > 1 ? "have" : "has"} a job.`, `It went well this time, but that was luck: since the crash, nothing in ${co("trips")} says that ${and(lost.map(id))} ${lost.length > 1 ? "have riders" : "has a rider"}.`]
        : [`All went well, because there was no wind. But only your map knows what you promised.`, `All went well, because nothing crashed. But only the memory of this server knows which driver has a rider.`];
      add(null, s, `${E[0]}`, `${E[1]}`);
      return s.out;
    },
    acts: () => [{ k: "minute", n: { e: "A minute passes", c: "Next pings" }, ic: "clock" }, { k: "wind", n: { e: "Wind!", c: "Crash" }, ic: "quick" }],
    act(s, k, add, inp) { if (k === "minute") tick(s, add, inp); else if (k === "wind") gust(s, add, inp); else phone(s, +k.slice(4), add, inp); },
    tap: k => /^row:/.test(k) ? { act: k } : null,
    draw(s, { inp, code: C }) {
      const M = inp.write, all = M === "all", sh = [], top = 158, base = 184, end = base + 80, h = all ? 320 : 294, U = 38.4;
      const box = (k, a, y, b, z, o) => sh.push({ s: "poly", k, pts: [[a, y], [b, y], [b, z], [a, z]], ...o }), txt = (k, x, y, v) => sh.push({ s: "text", k, x, y, v }), pic = (k, x, y, p, r, cls) => sh.push({ s: "pic", k, x, y, pic: p, r, cls }), name = i => C ? WHO[i][1] : nm(i);
      // above: the market as it really is. Every row is a strip that can be pressed
      for (let r = 0; r < 8; r++) { box("c" + r, r + .04, 0, r + .96, top, { tap: "row:" + r, lbl: C ? `Cell ${r}: a rider there requests a car` : `Row ${ABC[r]}: a buyer there phones`, fill: "var(--card)", line: "var(--plane)" }); box("k" + r, r + .14, 3, r + .86, 23, { fill: "var(--acsoft)", line: "var(--ac)" }); txt("l" + r, r + .5, 13, C ? r : ABC[r]); }
      s.buyers.forEach(b => { const lost = b.double || b.who === null; pic("b" + b.row, b.row + .5, 43, "person", 20, lost ? "bad" : "ok"); txt("p" + b.row, b.row + .5, 67, b.who === null ? C ? "None" : "none" : name(b.who) + (b.double ? "?" : "")); });
      ALL.forEach(i => { const y = 88 + i * 27; txt("n" + i, -.5, y, name(i)); pic("w" + i, s.at[i] + .5, y, C ? "car" : "cart", 25); });
      // below: what is on the table. The same rows, but only as you heard of them
      txt("mt", 4, base - 13, C ? "What the server knows: latest" : "The map on your table: what you know");
      for (let r = 0; r < 8; r++) box("m" + r, r + .04, base, r + .96, end, { fill: "var(--acsoft)", line: "var(--acline)" });
      const gone = s.now === "wind", last = all ? end + 42 : end + 16;
      ALL.forEach(i => { const y = base + 14 + i * 26; txt("i" + i, -.5, y, name(i)); if (!(i in s.latest)) { if (gone && !C && s.fell.includes(i)) pic("f" + i, 6.6 + i * .55, last, "person", 17, "dim"); return; }
        const r = s.latest[i], old = s.t - s.told[i], left = r > 4, dir = left ? -1 : 1; pic("f" + i, r + .5, y, C ? "car" : "person", 19);
        if (i in s.trips && M === "none") { const to = s.buyers[s.trips[i] - 1]; if (C) txt("g" + i, r + .5 + dir * .75, y, "r" + to.id); else { pic("h" + i, r + .5 + dir * .62, y, "flag", 16); txt("g" + i, r + .5 + dir * 1.02, y, ABC[to.row]); } }
        else if (old) { const v = C ? rounds(old) + " old" : old + " min ago"; txt("g" + i, r + .5 + dir * (.42 + v.length * 3.5 / U), y, v); } });
      if (gone) pic("wind", 4, (base + end) / 2, C ? "server" : "wind", C ? 34 : 40, C ? "bad" : "");
      if (all) { const n = Math.min(s.queue.length, 11); txt("qt", -.5, end + 16, C ? "queue" : "waits"); for (let i = 0; i < n; i++) { box("q" + i, .1 + i * .64, end + 6, .66 + i * .64, end + 26, { fill: "var(--card)", cls: "wait" }); txt("qq" + i, .38 + i * .64, end + 16, C ? WHO[s.queue[i][0]][1] : nm(s.queue[i][0])[0]); } if (s.queue.length > n) txt("qm", 7.5, end + 16, "+" + (s.queue.length - n)); if (!n) txt("qm", .8, end + 16, C ? "empty" : "nothing"); }
      const T = Object.keys(s.trips).sort((a, b) => s.trips[a] - s.trips[b]).map(i => C ? `${WHO[i][1]}: r${s.trips[i]}` : `${nm(i)} for ${ABC[s.buyers[s.trips[i] - 1].row]}`), n = s.rows.length;
      const book = M === "none" ? C ? "nothing in the database" : "nothing in the book" : `${all ? C ? `${n} ${n === 1 ? "location" : "locations"}, ` : `${n} ${n === 1 ? "place" : "places"}, ` : ""}${C ? "trips: " : ""}${T.length ? T.join(", ") : C ? "none" : all ? "no promise" : "still empty"}`;
      pic("book", -.5, last, C ? "database" : "book", 24); txt("bt", .1 + book.length * 3.5 / U, last, book);
      return [
        { t: "scene", k: "fair", h, mw: 460, down: true, x: [-1, 8], y: [0, h - 14], shapes: sh, can: C ? "Press a cell: a rider there asks" : "Press a row: a buyer there phones", cap: s.t ? C ? `Round ${s.t}. Where everybody really is` : `Minute ${s.t}. Where everybody really is` : "Where everybody really is", alt: C ? "The cells with drivers and riders, and what the server knows" : "The rows of the market with helpers and buyers, and what is on your table" },
        { t: "vars", k: "sum", more: true, items: C ? [["pings", s.t * 3], ["location rows", s.rows.length], ["trip rows", M === "none" ? 0 : Object.keys(s.trips).length]] : [["Messages", s.t * 3], ["Lines about places", s.rows.length], ["Lines about promises", M === "none" ? 0 : Object.keys(s.trips).length]] },
      ];
    },
    goals: [
      { n: { e: "The wind comes after each of three phone calls, and every buyer still gets a helper of their own", c: "The server crashes after each of three requests, and every rider still gets a driver of their own" }, hint: { e: "After the wind, two things are missing. Which one comes back, and which one needs the book?", c: "After the crash, two things are missing. Which one comes back, and which one needs the database?" }, how: { e: "Each promise is in the book, so the wind can't take it. The places come back after a minute. So nobody is promised twice.", c: "Each trip is in the database, so the crash can't take it. The positions come back with the next pings. So no driver is booked twice." }, ok: x => x.s.buyers.length > 2 && x.s.buyers.every(b => b.who !== null && !b.double && b.storm), by: { inp: { write: "trips", wind: 2, first: 2, second: 1 }, acts: ["wind", "minute", "row:6", "wind"] } },
      { n: { e: "A helper without a job is standing right next to a buyer, but your map is empty", c: "A driver without a rider is in the rider's cell, but request returns None" }, hint: { e: "When is your map empty, and for how long?", c: "When is latest empty, and for how long?" }, how: { e: "The wind clears the map, and the phone rings before a minute has passed. Suna is in the same row, but you don't know it yet.", c: "The server crashes, and the request comes before the next pings. d3 is in the same cell, but latest is still empty." }, ok: x => x.s.blind, by: { inp: { write: "none", wind: 2, first: 2, second: 1 }, acts: ["wind", "row:3"] } },
      { n: { e: "Write down everything, and send somebody although another helper without a job is 5 rows nearer", c: "Store every ping, and get a driver although another one without a rider is 5 cells nearer" }, hint: { e: "Writing takes time, so the map shows old rows. Which buyer is near somebody's old row?", c: "Writing takes time, so latest holds old cells. Which rider is near somebody's old cell?" }, how: { e: "You write down every message, so your map is some minutes old. The one who looks nearest walked on long ago, and somebody else is nearer.", c: "Every ping is stored first, so latest is some rounds old. The driver that looks nearest drove on long ago, and another one is nearer." }, ok: x => x.inp.write === "all" && x.s.wrong >= 5, by: { inp: { write: "all", wind: 0, first: 6, second: 4 } } },
    ],
    think: ["Ask of each piece of data: <b>does it come again by itself?</b> If it does, keep only the newest in memory. If it doesn't, write it down before you promise anything.", "Imagine that the server dies right after this line. What is gone, and who waits for nothing because of it?", "Writing costs time as well. If you write down what nobody will ever read, the things that count have to wait."],
    life: ["In a restaurant kitchen, every order is on a slip of paper. Nobody writes down how full the pots are: you look again.", "A map app measures your place again every few seconds. But a place that you've marked is saved.", "In an online game, the server keeps in memory where the players stand. What they've bought goes into a database."],
    map: [["A helper with a cart", "A driver"], ["A row of the market", "A cell of the grid"], ["The message by radio, every minute", "A ping with the location, every few seconds"], ["The paper figures on the map", "<code>latest</code>: the newest cell of each driver, only in memory"], ["A buyer who phones", "A rider's <code>request</code>"], ["A promise, on a paper flag or in the book", "A trip in <code>trips</code>, in memory or in the database"], ["The book", "The database: a crash of the server doesn't touch it"], ["A gust of wind", "The server crashes, and a new one starts with empty memory"]],
    limit: "Here the city is one line of 8 cells, nobody says no, and no job ends. A real index keeps a list of the drivers in each cell, so it looks only at the cells nearby, and then the time on the road decides. During a trip, some positions are saved after all, for the route and the fare. With several servers, reserving a driver must be one step that no other server can interrupt. One write in each round is invented.",
    pre: `START = {"d1": (0, 1), "d2": (3, 1), "d3": (7, -1)}

class World:                    # where the drivers really are
    def __init__(self):
        self.at = {d: p[0] for d, p in START.items()}
        self.go = {d: p[1] for d, p in START.items()}
        self.job = {}
    def walk(self):
        for d in self.at:
            if d in self.job:
                self.at[d] += (self.job[d] > self.at[d]) - (self.job[d] < self.at[d])
            else:
                if not 0 <= self.at[d] + self.go[d] <= 7:
                    self.go[d] *= -1
                self.at[d] += self.go[d]`,
    py: (inp, acts) => { const all = inp.write === "all", ev = ["minute", "row:" + inp.first].concat(inp.wind === 1 ? "wind" : [], "minute", inp.wind === 2 ? "wind" : [], "minute", "row:" + inp.second, inp.wind === 3 ? "wind" : [], "minute", acts); return `world, RESULT, riders, served = World(), [], {}, set()
for event in ${JSON.stringify(ev)}:
    if event == "minute":
        world.walk()
        for driver, cell in world.at.items():
            server.ping(driver, cell)
${all ? "        server.write_next()\n" : ""}    elif event == "wind":
        server = Dispatch()
    else:
        cell = int(event[4:])
        rider = riders.setdefault(cell, f"r{len(riders) + 1}")
        if rider in served:
            continue
        driver = server.request(rider, cell)
        if driver:
            served.add(rider)
            world.job.setdefault(driver, cell)
    RESULT.append([dict(server.latest), dict(sorted(${inp.write === "none" ? "server.trips" : "trips"}.items())), ${all ? "len(server.queue)" : 0}])`; },
    out: R => R.steps[R.steps.length - 1].s.out,
  });
})();
}
// ==== hld.dropbox ====
// Where to cut: one step more at the front of a dance makes every card of 4 steps new, but only one card when each card ends after a clap.
(() => {
  const OLD = "LRJCTLTCJJRCRJC", ABC = "ABCD", NUM = "no one two three four five six seven eight nine ten eleven twelve".split(" ");
  const STEP = { L: ["a step to the left", "steps to the left", "left", "←", "step to the left"], R: ["a step to the right", "steps to the right", "right", "→", "step to the right"], J: ["a jump", "jumps", "jump", "↑", "jump"], T: ["a turn", "turns", "turn", "↻", "turn"], C: ["a clap", "claps", "clap", "", "clap"] };
  // the signs of the steps, in pixels around their middle
  const round = [...Array(13).keys()].map(i => { const a = (i * 25 - 60) * Math.PI / 180; return [6 * Math.cos(a), 6 * Math.sin(a)]; }), [tx, ty] = round[12];
  const SIGN = { R: [[-6, 0], [6, 0], [1.5, -4.5], [6, 0], [1.5, 4.5]], L: [[6, 0], [-6, 0], [-1.5, -4.5], [-6, 0], [-1.5, 4.5]], J: [[0, 7], [0, -6], [-4.5, -1.5], [0, -6], [4.5, -1.5]], T: round.concat([[tx - 5, ty - 1], [tx, ty], [tx + 1, ty - 5.5]]) };
  const co = t => `<code>${t}</code>`, s = n => n === 1 ? "" : "s", up = t => t[0].toUpperCase() + t.slice(1), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], words = t => t.split("").map(x => STEP[x][2]).join(", "), sum = L => L.reduce((a, x) => a + x.t.length, 0);

  // SHA-256 of a short text, as 64 hexadecimal digits
  const KK = [], H0 = []; for (let n = 2; KK.length < 64; n++) { let i = 2; while (i * i <= n && n % i) i++; if (i * i <= n) continue; const f = x => (x % 1) * 4294967296 | 0; if (H0.length < 8) H0.push(f(Math.sqrt(n))); KK.push(f(Math.cbrt(n))); }
  const names = {}, sha = t => names[t] = names[t] || (() => {
    const w = new Int32Array(64), r = (x, n) => x >>> n | x << 32 - n; for (let i = 0; i < t.length; i++) w[i >> 2] |= t.charCodeAt(i) << 24 - i % 4 * 8; w[t.length >> 2] |= 128 << 24 - t.length % 4 * 8; w[15] = t.length * 8;
    for (let i = 16; i < 64; i++) w[i] = w[i - 16] + (r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ w[i - 15] >>> 3) + w[i - 7] + (r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ w[i - 2] >>> 10) | 0;
    let [a, b, c, d, e, f, g, h] = H0;
    for (let i = 0; i < 64; i++) { const x = h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + (e & f ^ ~e & g) + KK[i] + w[i] | 0, y = (r(a, 2) ^ r(a, 13) ^ r(a, 22)) + (a & b ^ a & c ^ b & c) | 0; h = g; g = f; f = e; e = d + x | 0; d = c; c = b; b = a; a = x + y | 0; }
    return [a, b, c, d, e, f, g, h].map((v, i) => (v + H0[i] >>> 0).toString(16).padStart(8, "0")).join("");
  })();

  // the two ways to cut, as in the program: places [from, to) of the pieces
  const byLength = t => { const r = []; for (let i = 0; i < t.length; i += 4) r.push([i, Math.min(i + 4, t.length)]); return r; };
  const byContent = t => { const r = []; let a = 0; for (let i = 1; i <= t.length; i++) if (t[i - 1] === "C" || i === t.length) { r.push([a, i]); a = i; } return r; };
  const tidy = inp => Object.assign({}, inp, { at: Math.max(1, Math.min(inp.at, inp.do === "in" ? 16 : 16 - inp.n)) });
  const change = ({ do: d, what, n, at }) => { const L = OLD.split("").map((v, i) => ({ v, k: "o" + i })), p = at - 1; L.splice(p, d === "in" ? 0 : n, ...(d === "out" ? [] : Array.from({ length: n }, (_, j) => ({ v: what, k: d === "in" ? "n" + j : "o" + (p + j), hot: true })))); return L; };
  // what the wall has after the old dance, then the new dance piece by piece. old: the letter of a card that's there. fresh: it has to be made
  const pieces = (text, cut) => { const store = {}; cut(OLD).forEach(([a, b], i) => { store[OLD.slice(a, b)] = ABC[i]; }); return cut(text).map(([a, b]) => { const t = text.slice(a, b), x = { a, b, t, old: ABC.includes(store[t]) ? store[t] : "", fresh: !(t in store) }; if (x.fresh) store[t] = "+"; return x; }); };
  const facts = inp => {
    const steps = change(inp), text = steps.map(x => x.v).join(""), P = inp.at - 1, one = pieces(text, byLength), two = pieces(text, byContent), was = byContent(OLD).map(([a, b]) => OLD.slice(a, b));
    let pre = 0, suf = 0; while (pre < was.length && pre < two.length && two[pre].t === was[pre]) pre++; while (suf < was.length - pre && suf < two.length - pre && two[two.length - 1 - suf].t === was[was.length - 1 - suf]) suf++;
    return { steps, text, P, one, two, pre, suf, mo: was.length - pre - suf, mn: two.length - pre - suf, shift: inp.do === "in" ? inp.n : inp.do === "out" ? -inp.n : 0, n1: one.filter(x => x.fresh), n2: two.filter(x => x.fresh) };
  };

  PLAY({
    id: "hld.dropbox",
    name: { e: "Your dance has changed. Does Yuki need all new cards?", c: "Where to cut a file: by length or by content?" },
    aim: { e: "Find out how to cut a dance into cards, so that one change needs few new ones.", c: "Find out how to cut a file into chunks, so that one change sends few of them." },
    link: { e: "The dance is the file, the cards are the chunks, the order you say on the phone is the list of pieces. The letter of a card is its fingerprint: same steps, same card.", c: "Each chunk is named by the hash of its bytes and never changes. Only the list of names changes. So the client sends the new list and the chunks with new names." },
    story: { e: "Yuki lives far away and learns your dance from cards on her wall. When it changes, you send only the cards she doesn't have.", c: "A sync client cuts a file into chunks and names each by its hash. It sends only the chunks that the server doesn't have." },
    task: { e: "Find out which cards are new after a change, and why.", c: "Find out which chunks are sent after a change, and why." },
    press: { e: "A step on Yuki's wall: the change is made there, and both ways are worked out again.", c: "A byte of the old file: the change is made there, and both ways are worked out again." },
    watch: { e: "What happens to the cards behind the change, on which you have changed nothing?", c: "What happens to the chunks behind the change, whose bytes nobody has touched?" },
    got: { e: "If every card has 4 steps, one new step pushes all the steps behind it, and every card there is new. If the claps say where a card ends, the cuts move along, and only what's at the change is new.", c: "If every chunk has the same length, one new byte pushes all the bytes behind it, and every chunk there is new. If the content says where to cut, the cuts move along, and only what's at the change is sent." },
    quiz: { q: { e: "You record a song for your choir in pieces. Then verse 1 gets one more line. When do you have to record only one piece again?", c: "One byte is put in at the front of a 1 GB file. What keeps nearly all of its chunks the same?" },
      opts: [{ e: "With one piece for each verse", c: "Cutting where the content says so" }, { e: "With one piece for every 20 seconds", c: "Cutting it into much smaller chunks of equal size" }, { e: "With one piece for every 5 seconds", c: "Giving the chunks longer hashes as names" }], a: 0,
      why: { e: "The other verses haven't changed, so their pieces are still right. With pieces of equal length, the new line pushes everything behind it into other pieces, and shorter pieces don't change that.", c: "With equal sizes, the new byte pushes all the others, so the chunks behind it get other bytes, however small they are. A cut that depends on the bytes around it moves along with them. A name can only show that two chunks differ." } },
    start: { do: "in", what: "J", n: 1, at: 1 },
    turn: { inp: { do: "out", what: "J", n: 1, at: 6 }, e: "Now you leave out one step in the middle of the dance. Which cards are new?", c: "Now one byte in the middle of the file is deleted. Which chunks are sent?" },
    inputs: [
      { k: "do", n: { e: "What you do", c: "The edit" }, t: "pick", opts: [["in", { e: "put in", c: "insert" }], ["out", { e: "leave out", c: "delete" }], ["swap", { e: "swap", c: "overwrite" }]] },
      { k: "what", n: { e: "The new step", c: "The new byte" }, t: "pick", opts: "LRJTC".split("").map(k => [k, { e: `${STEP[k][3]} ${STEP[k][2]}`.trim(), c: k }]) },
      { k: "n", n: { e: "How many", c: "How many bytes" }, t: "range", min: 1, max: 4 },
      { k: "at", n: { e: "At step", c: "At index" }, t: "range", min: 1, max: 16, fmt: (v, code) => String(code ? v - 1 : v) },
    ],
    keep: true,
    fix: (inp, key) => tidy(key === "what" && inp.do === "out" ? Object.assign({}, inp, { do: "in" }) : inp),
    check: inp => inp.do === "swap" && change(inp).map(x => x.v).join("") === OLD ? "Nothing would change. Choose something else to put there, or another place." : "",
    tries: [
      { n: { e: "One more jump, but near the end", c: "One byte more, but near the end" }, inp: { do: "in", what: "J", n: 1, at: 14 } },
      { n: { e: "Swap a step", c: "Overwrite a byte" }, inp: { do: "swap", what: "T", n: 1, at: 2 } },
      { n: { e: "Leave out the first clap", c: "Delete the first C" }, inp: { do: "out", what: "J", n: 1, at: 4 } },
    ],
    random(r) {
      const pick = L => L[Math.floor(r() * L.length)], d = pick(["in", "in", "in", "in", "out", "out", "swap"]), n = pick([1, 1, 1, 1, 2, 2, 3, 4]), at = 1 + Math.floor(r() * 12), inp = tidy({ do: d, what: pick(["L", "R", "J", "T", "C"]), n, at });
      while (change(inp).map(x => x.v).join("") === OLD) inp.what = "LRJTC"["LRJTC".indexOf(inp.what) + 1] || "L"; return inp;
    },
    hint: { e: "Put in more than one step, leave steps out, or swap them. Then try it at another place.", c: "Insert more than one byte, delete some, or overwrite them. Then try it at another place." },
    code: `from hashlib import sha256

def by_length(data, n=4):
    for i in range(0, len(data), n):
        yield data[i:i + n]

def by_content(data):  # after each C
    start = 0
    for i, byte in enumerate(data, 1):
        if byte == "C" or i == len(data):
            yield data[start:i]
            start = i

def upload(data, store, cut):
    manifest, sent = [], []
    for chunk in cut(data):
        hashed = sha256(chunk.encode())
        name = hashed.hexdigest()
        if name not in store:  # send it
            store[name] = chunk
            sent.append(chunk)
        manifest.append(name)
    return manifest, sent

def sync(old, new, cut):
    store = {}
    upload(old, store, cut)  # version 1
    return upload(new, store, cut)`,
    run(inp, add) {
      const F = facts(inp), { P, one, two, pre, suf, mo, mn, shift, n1, n2 } = F, { do: d, what, n } = inp, N = NUM[n], many = n > 1, st = { row: 0, a: 0, b: 0, hot: [] };
      const LOOK = x => x.fresh ? [17, 18, 19, 20, 21, 22] : [17, 18, 19, 22], ONE = x => [16, 4, 5].concat(LOOK(x)), TWO = (x, first) => (first ? [] : [16, 12]).concat([9, 10, 11], LOOK(x));
      const name = (k, a, b) => k === 1 ? a : `${NUM[k]} ${b}`, range = !many ? `step ${P + 1}` : `steps ${P + 1} ${n === 2 ? "and" : "to"} ${P + n}`, bytes = !many ? `the byte at index ${P}` : `the bytes at index ${P} ${n === 2 ? "and" : "to"} ${P + n - 1}`;
      const none = d === "in" ? P === 15 : P + n === 15, front = d === "in" && !P, edge = !P ? "at the very front" : P === 15 ? "at the very end" : "", at = edge || `at index ${P}`;
      const cards = L => `card${s(L.length)} ${and(L.map(x => x.old))}`, is = k => k === 1 ? "is" : "are", stp = k => `${NUM[k]} step${s(k)}`, byt = k => `${NUM[k]} byte${s(k)}`;
      // an answer that fits the cards: 0 only the one with the change, 1 that one and the next, 2 that one and all behind it
      const spread = (L, k) => { const f = L.map((x, i) => x.fresh ? i - k : -1).filter(i => i >= 0), left = L.length - k; return left < 3 || !f.length || f.some((x, i) => x !== i) ? -1 : f.length < 3 ? f.length - 1 : f.length === left ? 2 : -1; };
      const mark = d === "out" ? ["the change", "the change"] : [many ? "the new steps" : `the new ${"LR".includes(what) ? "step" : STEP[what][2]}`, `the new byte${s(n)}`];
      const opts = [{ e: `Only the card with ${mark[0]}`, c: `Only the chunk with ${mark[1]}` }, { e: "That card and the next one", c: "That chunk and the next one" }, { e: "That card and all the cards behind it", c: "That chunk and all the chunks behind it" }];
      const bill = (L, m, less) => { const k = L.length, t = sum(L), forIt = d === "in" && !less && t > n; return k ? [`So you paint ${less ? "only " : ""}${NUM[k]} new card${s(k)} with ${t} step${s(t)}${forIt ? `, for ${many ? name(n, "", STEP[what][1]) : STEP[what][0].replace(/^a /, "one ")}` : ""}.`,
        `So ${k === m ? `all ${NUM[m]} chunks are` : `${less ? "only " : ""}${NUM[k]} of ${NUM[m]} chunks ${is(k)}`} sent: ${t} byte${s(t)}${forIt ? `, for ${N} new byte${s(n)}` : ""}.`] : ["So nothing has to be painted: you only tell Yuki the new order.", "So nothing is sent but the new list of names."]; };

      add(null, st, "Yuki learns your dance from four cards on her wall. When the dance changes, you tell her the new order on the phone. But each card that she doesn't have must be painted and posted.",
        "The server stores the file as four chunks. Each one is named by the SHA-256 of its bytes, so the same bytes always have the same name. After a change, the client sends the new list of names, and only those chunks that the server doesn't have.");

      st.row = 1;
      const move = none ? ["All the other steps keep their places.", "All the other bytes keep their places."] : [`So all the ${front ? "other steps" : `steps behind ${many ? "them" : "it"}`} move ${N} place${s(n)} ${d === "in" ? "on" : "back"}.`, `So all the ${front ? "other bytes" : `bytes behind ${many ? "them" : "it"}`} move ${d === "in" ? "on" : "back"} by ${n}.`];
      if (d === "in") add(null, st, `Now you put ${name(n, STEP[what][0], STEP[what][1])} in${edge ? " " + edge : `, as ${range}`}. ${move[0]}`, `Now ${N} byte${s(n)} ${is(n)} put in ${at}. ${move[1]}`);
      else if (d === "out") add(null, st, `Now you leave out ${range}${many ? "" : `, ${STEP[OLD[P]][0]}`}. ${move[0]}`, `Now ${bytes} ${is(n)} deleted. ${move[1]}`);
      else add(null, st, `Now ${many ? `you ${STEP[what][4]} at ${range}` : `${range} is ${STEP[what][0]} instead of ${STEP[OLD[P]][0]}`}. All the other steps keep their places.`, `Now ${bytes} ${is(n)} overwritten with ${co(what)}. All the other bytes keep their places.`);

      // one way: a cut after every clap. Between the old cards that stay in front (pre) and behind (suf), mo old ones have become mn
      const before = (L, same) => { const k = L.length; return [`${up(cards(L))} ${same ? `${k === 1 ? "has" : "have"} the same steps as before` : `${is(k)} in front of the change, so ${k === 1 ? "it stays" : "they stay"}`}.`, `The first ${k === 1 ? "chunk has" : NUM[k] + " chunks have"} the same bytes as before, and so the same name${s(k)}: the server has ${k === 1 ? "it" : "them"} already.`]; };
      const twin = d !== "out" && what === "C" && OLD[P] === "C", g = pre, m2 = two.length, x2 = two[g], q2 = mn && mn < 3 && !twin ? spread(two, g) : -1, T2 = [], tail = two.slice(m2 - suf), b2 = g && mn ? before(two.slice(0, g), two[g - 1].b > P) : 0, ord = g ? "next" : "first", less = n2.length < n1.length;
      st.hot = []; st.row = 2;
      add([16, 8], st, "Now cut the new dance into cards. A card ends after a clap, however many steps it has. On the wall it's like that already: every card there ends with a clap.", `Now cut the new file into chunks. ${co("by_content")} cuts after each ${co("C")}, however many bytes that gives. The old file gives the same four chunks that way: each of them ends with a ${co("C")}.`);
      if (b2) T2.push([g, TWO(two[0], true), b2[0], b2[1]]);
      if (!mn) { const gone = ABC.slice(g, g + mo), k = gone.length; T2.push([m2, TWO(two[0], true), `Card${s(k)} ${and(gone.split(""))} ${is(k)} gone, and the others are the same as before.`, `${k === 1 ? "One chunk is" : `${up(NUM[k])} chunks are`} gone, and the others have their old names.`]); }
      else if (!mo && mn > 1) T2.push([g + mn, TWO(x2, !g), `Each new clap ends a card, so here are ${NUM[mn]} cards with nothing but a clap. They're ${mn > 2 ? "all " : ""}the same, and no card is painted twice.`, `Each new ${co("C")} is a chunk of its own. They ${mn > 2 ? "all " : ""}have the same name, and no chunk is sent twice.`]);
      else {
        const was = OLD.slice(...byContent(OLD)[Math.min(g, 3)]), k = x2.t.length, end = x2.t[k - 1] === "C";
        const why = !end ? [`No clap comes behind the last steps, so the last card ends with the dance: ${stp(k)}.`, `No ${co("C")} comes behind the last bytes, so the last chunk ends with the file: ${co(x2.t)}.`] : !mo ? twin ? ["Then comes a second clap, and that's a card of its own.", `Then comes a second ${co("C")}, and that's a chunk of its own.`] : ["The new clap ends a card, so it gets one of its own.", `The new ${co("C")} is a place to cut, so it gets a chunk of its own.`]
          : mn > 1 ? [`There's a new clap, so the ${ord} card ends there, after ${stp(k)}.`, `There's a new ${co("C")}, so the ${ord} chunk ends there: ${co(x2.t)}.`] : mo > 1 ? [`The clap of card ${ABC[g]} is missing, so the ${ord} card goes on until the next clap: ${stp(k)}.`, `The ${co("C")} of ${co(was)} is missing, so the ${ord} chunk goes on until the next one: ${co(x2.t)}.`]
            : k > was.length ? [`The ${ord} card goes on until its clap, so it has ${stp(k)} now.`, `The ${ord} chunk goes on until its ${co("C")}, so it has ${byt(k)} now: ${co(x2.t)}.`] : k < was.length ? [`The ${ord} card still ends with its clap, but it has only ${stp(k)} now.`, `The ${ord} chunk still ends with its ${co("C")}, but it has only ${byt(k)} now: ${co(x2.t)}.`]
              : [`The ${ord} card still ends with its clap, but not all its steps are the same.`, `The ${ord} chunk still ends with its ${co("C")}, but not all its bytes are the same: ${co(x2.t)}.`];
        T2.push([g + 1, TWO(x2, !g), `${why[0]} ${x2.fresh ? "Yuki has no card like that, so it's new." : `That's card ${x2.old}, and Yuki has it already.`}`, `${why[1]} ${x2.fresh ? "That name is new, so it's sent." : "The server has it already, so it isn't sent."}`]);
        if (mn === 2) { const y = two[g + 1]; T2.push([g + 2, TWO(y), `The steps behind the new clap are a card of their own now: ${words(y.t)}. ${y.fresh ? "It's new, too." : y.old ? `That's card ${y.old}, and Yuki has it already.` : "You have painted that one already."}`, `The bytes behind the new ${co("C")} are a chunk of their own now: ${co(y.t)}. ${y.fresh ? "It's new, too." : y.old ? "The server has it already, so it isn't sent." : "That one has just been sent."}`]); }
        else if (mn > 2) { const R = two.slice(g + 1, g + mn), k = R.length, z = R.filter(x => x.fresh).length, got = R.filter(x => x.old), twice = R.some(x => !x.fresh && !x.old), tell = (w, a, b, no) => z === k ? `${k === 2 ? "Both" : "All"} of them are ${w}.` : z ? `Only ${NUM[z]} of them ${is(z)} ${w}: ${(twice ? [a] : []).concat(got.length ? [b] : []).join(", and ")}.` : `None of them is ${w}: ${no}.`;
          T2.push([g + mn, TWO(R[0]), `Every new clap ends a card, so here are ${NUM[k]} more. ${tell("new", "no card is painted twice", `Yuki has ${cards(got)} already`, "you have just painted one like that")}`, `Every new ${co("C")} is a place to cut, so here are ${NUM[k]} more chunks. ${tell("sent", "no chunk is sent twice", `the server has ${and(got.map(x => co(x.t)))} already`, "the server has just got that chunk")}`]); }
      }
      if (suf && mn) {
        const y = tail[0];
        T2.push([m2 - suf + 1, TWO(y), `The next card starts right after that clap, with ${STEP[y.t[0]][0]}, as before. So it's card ${y.old} again, and Yuki has it.`, `The next chunk starts right behind that ${co("C")}, as before. So it's ${co(y.t)} again, with the same name, and it isn't sent.`]);
        if (suf > 1) T2.push([m2, TWO(tail[1]), `The same goes for ${cards(tail.slice(1))}.`, `The same goes for the chunk${s(suf - 1)} behind it.`]);
      }
      const bb = bill(n2, m2, less), z2 = T2[T2.length - 1]; z2[2] += " " + bb[0]; z2[3] += " " + bb[1];
      T2.forEach(([k, lines, e, c], i) => { st.hot = [...Array(k).keys()].slice(mn ? st.b : g); st.b = k; st.row = 2; add(lines, st, e, c, i || q2 < 0 ? null : { q: { e: "A card ends after a clap. Which cards of the new dance are new?", c: `The cuts come after each ${co("C")}. Which chunks of the new file are new?` }, opts, a: q2,
        why: { e: `${q2 ? "A new clap is a new cut, so one card becomes two. " : ""}Behind the change, the claps are still between the same steps. So the cards there have the same steps as before.`, c: `${q2 ? `A new ${co("C")} is a new cut, so one chunk becomes two. ` : ""}Behind the change, each ${co("C")} is still between the same bytes. So the chunks there have the same bytes as before, and the same names.` } }); });

      // the other way: a cut after every 4 steps. f: the piece where the change begins
      const f = Math.floor(P / 4), m1 = one.length, pushed = shift % 4 !== 0, x1 = one[f], y1 = one[f + 1], q1 = spread(one, f), T1 = [], hotIn = x => F.steps.slice(x.a, x.b).filter(z => z.hot).length;
      const ways = ["The other way: every card gets 4 steps, clap or not.", `The other way: ${co("by_length")} cuts after every 4 bytes.`];
      if (!x1) T1.push([m1, [16, 4, 5, 17, 18, 19, 22], `${ways[0]} The steps that are left fill ${cards(one)} as before, and card ${ABC.slice(m1)} isn't needed any more.`, `${ways[1]} The bytes that are left give the same chunks as before, and the last chunk isn't needed any more.`]);
      else {
        const b = f ? before(one.slice(0, f)) : 0, ord = f ? "next" : "first", way = f ? ["", ""] : [ways[0] + " ", ways[1] + " "];
        if (f) T1.push([f, ONE(one[0]), `${ways[0]} ${b[0]}`, `${ways[1]} ${b[1]}`]);
        T1.push([f + 1, ONE(x1), `${way[0]}The ${ord} card now says: ${words(x1.t)}. ${x1.fresh ? "Yuki has no card like that, so it's new." : `That's card ${x1.old}, and Yuki has it already.`}`, `${way[1]}The ${ord} chunk is now ${co(x1.t)}. ${x1.fresh ? "The server has no chunk with that name, so it's sent." : "The server has it already, so it isn't sent."}`]);
        let r = f + 1;
        if (y1 && (pushed || y1.fresh)) {
          const over = Math.min(n, y1.b - y1.a), inside = hotIn(y1), own = !inside && !(d === "out" && P + n > 4 * f + 4), also = x1.fresh ? " too" : "", too = [`That makes the next card new${also}${own ? ", although you have changed nothing on it" : ""}.`, `That makes the next chunk new${also}${own ? ", although nobody has changed its bytes" : ""}.`];
          const who = over > 1 ? [`The last ${NUM[over]} steps`, `The last ${NUM[over]} bytes`] : inside ? ["The last new step", "The last new byte"] : ["The clap", `The last byte, ${co("C")},`], come = over > 1 ? "they come" : "it comes", need = over > 1 ? "they need" : "it needs", rest = inside > 1 ? [`last ${NUM[inside]} new steps are`, `last ${NUM[inside]} new bytes are`] : ["last new step is", "last new byte is"];
          const T = d === "swap" ? ["The change goes on behind the cut.", "The change goes on behind the cut."] : d === "out" ? [`That card is filled up with steps from behind it, so the next one starts ${stp(n)} later than before.`, `That chunk is filled up with bytes from behind it, so the next one starts ${byt(n)} later than before: ${co(y1.t)}.`]
            : pushed && f > 2 ? [`${who[0]} had no room on that card any more, so ${need} one more card.`, `${who[1]} had no room in that chunk any more, so ${need} one more chunk: ${co(y1.t)}.`]
              : pushed ? [`${who[0]} had no room on that card any more, so ${come} first on the next one.`, `${who[1]} had no room in that chunk any more, so ${come} first in the next one: ${co(y1.t)}.`] : [`The ${rest[0]} on the next card, together with the rest of the old one.`, `The ${rest[1]} in the next chunk, together with the rest of the old one: ${co(y1.t)}.`];
          if (d === "in" && pushed && f > 2) too[0] = too[1] = `It's new${also}.`; T1.push([f + 2, ONE(y1), `${T[0]} ${too[0]}`, `${T[1]} ${too[1]}`]); r = f + 2;
        }
        if (r < m1) {
          const R = one.slice(r), k = R.length, same = [`${cards(R)} ${is(k)} the same as before`, `the other ${k === 1 ? "chunk has its old name" : "chunks have their old names"}`];
          T1.push([m1, ONE(R[0]), pushed ? `It goes on like this to the end: ${d === "in" ? `every card gives its last ${many ? N + " steps" : "step"} to the next one` : "every card is filled up with steps from the next one"}.` : d === "swap" ? `Nothing has moved, so ${same[0]}.` : `You have ${d === "in" ? "put in" : "left out"} as many steps as one card holds. So behind them the old cuts fit again, and ${same[0]}.`,
            pushed ? `It goes on like this to the end: ${d === "in" ? `every chunk gives its last ${many ? N + " bytes" : "byte"} to the next one` : "every chunk is filled up with bytes from the next one"}.` : d === "swap" ? `Nothing has moved, so ${same[1]}.` : `The change is exactly as long as one chunk. So behind it the old cuts fit again, and ${same[1]}.`]);
        }
      }
      const b1 = bill(n1, m1), z1 = T1[T1.length - 1]; z1[2] += " " + b1[0]; z1[3] += " " + b1[1];
      T1.forEach(([k, lines, e, c], i) => { st.hot = [...Array(k).keys()].slice(st.a); st.a = k; st.row = 3; add(lines, st, e, c, i || q1 < 0 ? null : { q: { e: "Now cut the new dance in another way, with 4 steps on every card. Which cards are new?", c: `Now cut the new file in another way, with ${co("by_length")}. Which chunks are new?` }, opts, a: q1,
        why: pushed ? { e: "The cuts are still after 4, 8 and 12 steps, but the steps have moved. So every card behind the change gets other steps than before.", c: "The cuts are still after 4, 8 and 12 bytes, but the bytes have moved. So every chunk behind the change gets other bytes than before, and with them another name." }
          : d === "swap" ? { e: `${q1 ? "The change lies across two cards. But nothing" : "Nothing"} has moved, so every other card still has the same steps.`, c: `${q1 ? "The change lies across two chunks. But nothing" : "Nothing"} has moved, so every other chunk still has the same bytes, and the same name.` }
            : { e: "Four steps are exactly one card. So behind the change the old cuts fit again, and those cards have the same steps as before.", c: "Four bytes are exactly one chunk. So behind the change the old cuts fit again, and those chunks have the same names as before." } }); });

      // both ways side by side
      const A = n1.length, B = n2.length, act = d === "in" ? [`${up(name(n, STEP[what][0], STEP[what][1]))} ${edge || `at step ${P + 1}`} cost${many ? "" : "s"}`, `${up(N)} new byte${s(n)} ${at} cost${many ? "" : "s"}`] : d === "out" ? [`Leaving out ${range} costs`, `Deleting ${bytes} costs`] : [`Changing ${range} costs`, `Overwriting ${bytes} costs`];
      const cost = (k, w) => `${k ? NUM[k] : "no"} new ${w}${s(k)}`, head = A === B ? [`${act[0]} ${cost(A, "card")} with either way.`, `${act[1]} ${cost(A, "chunk")} with either way.`] : [`${act[0]} ${cost(B, "card")} if cards end after a clap, and ${A ? NUM[A] : "none"} with 4 steps on every card.`, `${act[1]} ${cost(B, "chunk")} with ${co("by_content")}, and ${A ? NUM[A] : "none"} with ${co("by_length")}.`];
      const end = !A && !B ? d === "in" ? ["The last card has become the same as card A, and Yuki has that one.", "The last chunk has become the same as the first one, and the server has that."] : ["One card is gone, and all the others are the same as before.", "One chunk is gone, and all the others are the same as before."]
        : A < B ? ["A new clap is a new cut, so this time cutting after claps needs more cards.", `A new ${co("C")} is a new cut, so this time ${co("by_content")} needs more chunks.`]
        : d === "swap" ? A > B ? ["The change lies across two cards of 4 steps, but if cards end after a clap, they're one card: the clap between them is gone.", `The change lies across two chunks of 4 bytes, and for ${co("by_content")} they're one chunk: the ${co("C")} between them is gone.`] : ["Nothing has moved, so counting to 4 is good enough for that.", `Nothing has moved, so ${co("by_length")} is good enough for that.`]
          : d === "in" && P > 11 && A > B ? ["With 4 steps on a card, the last card gets full, and the rest needs another one.", "With 4 bytes in a chunk, the last chunk gets full, and the rest needs another one."]
            : !pushed ? ["Four steps are exactly one card, so behind the change the old cuts fit again.", "Four bytes are exactly one chunk, so behind the change the old cuts fit again."]
              : A > B ? ["A cut after a clap moves along with the steps around it, but a cut after every 4 steps can't.", `A cut after a ${co("C")} moves along with the bytes around it, but a cut after every 4 bytes can't.`]
                : P > 11 ? ["There's no card behind the change, so nothing can be pushed.", "There's no chunk behind the change, so nothing can be pushed."]
                  : d === "out" ? ["What's left behind the change fits on one card, so 4 steps on every card are just as good here.", `What's left behind the change fits into one chunk, so ${co("by_length")} needs no more than ${co("by_content")}.`] : ["With 4 steps on every card, the cards behind the change are pushed. But if cards end after a clap, every new clap is a new cut.", `${co("by_length")} pushes the chunks behind the change, and for ${co("by_content")} every new ${co("C")} is a new cut.`];
      st.hot = []; st.row = 4;
      add([23, 28], st, `${head[0]} ${end[0]}`, `${head[1]} ${end[1]}`, d === "in" && pushed && f < 2 && A > 2 ? { q: { e: "Stay with 4 steps on every card. Where does one more step cost the fewest new cards?", c: `Stay with ${co("by_length")}. Where in the file does one more byte cost the fewest new chunks?` }, opts: [{ e: "At the very front", c: "At the very front" }, { e: "In the last card", c: "In the last chunk" }, { e: "It's the same everywhere", c: "It's the same everywhere" }], a: 1,
        why: { e: "Only the cards behind the change are pushed. Behind the last card there are none.", c: "Only the chunks behind the change are pushed. Behind the last chunk there are none." } } : null);
      return [[two.map(x => sha(x.t)), n2.map(x => x.t)], [one.map(x => sha(x.t)), n1.map(x => x.t)]];
    },
    tap: (key, _, inp) => ({ inp: tidy(Object.assign({}, inp, { at: +key.slice(3) })) }),
    draw(st, { inp, code: C }) {
      const F = facts(inp), W = Math.max(16, F.text.length), px = W / 346, mid = W / 2, sh = [], { do: d, n } = inp, box = (k, a, y, b, z, o) => sh.push({ s: "poly", k, pts: [[a, y], [b, y], [b, z], [a, z]], ...o }), txt = (k, x, y, v) => sh.push({ s: "text", k, x, y, v }), pic = (k, x, y, p, r) => sh.push({ s: "pic", k, x, y, pic: p, r }), ORANGE = { fill: "color-mix(in srgb, var(--warn) 32%, transparent)", line: "var(--warn)" };
      const title = (k, y, p, v) => { txt(k, mid, y, v); if (p) pic(k + "p", mid - (v.length * 2.9 + 15) * px, y - 1, p, 18); };
      // one step as a bold sign: an arrow, a round arrow or a hand. In the code view it's the letter
      const step = (k, v, x, y) => { if (C) txt(k, x, y, v); else if (v === "C") pic(k, x, y, "hand", 19); else sh.push({ s: "poly", k, open: true, pts: SIGN[v].map(([a, b]) => [x + a * px, y + b]), line: "var(--ink)" }); };
      const card = (k, x, y, name, o) => { box(k, x.a + .06, y, x.b - .06, y + 38, o); if (name) txt(k + "n", (x.a + x.b) / 2, y + 48, name); }, sign = x => sha(x.t).slice(0, 4), has = x => C ? sign(x) : x.old;
      title("t0", 6, C ? "server" : "woman", C ? "On the server: store" : "On Yuki's wall");
      byLength(OLD).forEach(([a, b], i) => card("w" + i, { a, b }, 16, C ? sha(OLD.slice(a, b)).slice(0, 4) : ABC[i], { fill: "var(--card)", line: "var(--inbd)" }));
      OLD.split("").forEach((v, i) => { const hit = st.row > 0 && d !== "in" && i >= F.P && i < F.P + n; box("p" + i, i + .12, 18.5, i + .88, 51.5, { tap: "at:" + (i + 1), lbl: C ? `Byte ${i}, ${v}: make the change here` : `Step ${i + 1}, ${STEP[v][0]}: make the change here`, ...(hit ? ORANGE : { fill: "var(--card)", line: "var(--plane)" }) }); step("o" + i, v, i + .5, 35); });
      if (st.row && d === "in") box("mark", F.P - 1.5 * px, 13, F.P + 1.5 * px, 57, { fill: "var(--warn)", line: "var(--warn)" });
      const count = L => { const k = L.filter(x => x.fresh).length; return k ? `${k} new` : C ? "nothing new" : "no new card"; };
      const row = (r, y, v, L, shown, hot) => { txt("t" + r, mid, y + 6, v); L.slice(0, shown).forEach((x, i) => card(`c${r}-${i}`, x, y + 16, x.fresh ? x.b - x.a > 1 ? C && x.b - x.a > 3 ? "new: " + sign(x) : "new" : "+" : x.old ? has(x) : x.b - x.a > 1 ? "again" : "", { cls: hot.includes(i) ? "on" : "", fill: x.fresh ? "var(--acsoft)" : "var(--card)", line: x.fresh || hot.includes(i) ? "var(--ac)" : "var(--inbd)" }));
        F.steps.forEach((x, i) => { if (x.hot) box(`h${r}-${i}`, i + .12, y + 19, i + .88, y + 51, ORANGE); step(`s${r}-${x.k}`, x.v, i + .5, y + 35); }); };
      if (!st.row) { txt("t1", mid, 90, C ? "The file on your laptop" : "Your dance"); OLD.split("").forEach((v, i) => step("s1-o" + i, v, i + .5, 119)); }
      else row(1, 84, st.row === 1 ? C ? "The new file" : "Your dance now" : (C ? "by_content, after each C" : "A card ends after a clap") + (st.b === F.two.length ? ": " + count(F.two) : ""), F.two, st.b, st.row === 2 ? st.hot : []);
      if (st.row > 2) row(2, 168, (C ? "by_length, every 4 bytes" : "A card for every 4 steps") + (st.a === F.one.length ? ": " + count(F.one) : ""), F.one, st.a, st.row === 3 ? st.hot : []);
      else { const k = F.two.slice(0, st.b).filter(x => x.fresh).length, way = (y, p, v) => { pic("by" + p, 2, y, p, 22); txt("to" + p, 2 + (19 + v.length * 2.9) * px, y, v); }; way(188, C ? "file" : "phone", C ? "always sent: the list of names" : "by phone: the order of the cards"); way(218, C ? "cloud" : "letter", st.row < 2 ? C ? "sent only if new: a chunk" : "by post: every card that is new" : C ? `to send: ${k} chunk${s(k)}` : `by post: ${k} new card${s(k)}`); }
      return [
        { t: "scene", k: "dance", h: 254, mw: 480, down: true, x: [0, W], y: [0, 240], shapes: sh, can: C ? "Press a byte: the change is made there" : "Press a step: the change is made there", cap: C ? "One letter is one byte" : "← left, → right, ↑ jump, ↻ turn, hand: clap", alt: C ? "The chunks on the server, and the new file cut in two ways" : "The cards on the wall, and the new dance cut in two ways" },
        st.row > 2 && { t: "bars", k: "cost", more: true, half: true, max: 20, cap: C ? "Bytes to send" : "Steps to paint", items: [{ k: 2, n: C ? "by_content" : "after a clap", v: sum(F.n2), show: String(sum(F.n2)) }].concat(st.a === F.one.length ? [{ k: 1, n: C ? "by_length" : "every 4 steps", v: sum(F.n1), show: String(sum(F.n1)) }] : []) },
        (st.row > 2 ? st.a : st.b) > 0 && { t: "text", k: "order", more: true, half: true, cap: C ? `manifest with ${st.row > 2 ? "by_length" : "by_content"}` : `What you say on the phone, ${st.row > 2 ? "4 steps on a card" : "cards with claps"}`, v: (st.row > 2 ? F.one.slice(0, st.a) : F.two.slice(0, st.b)).map(x => C ? sign(x) : x.fresh ? "new" : x.old || "again").join(", ") },
      ];
    },
    goals: [
      { n: { e: "Put steps in at the very front, and with 4 steps on a card you need only one new card", c: "Insert bytes at the very front, and by_length sends only one chunk" }, hint: { e: "With 4 steps on each card, the cuts must fit again behind the change. How many steps do that?", c: "by_length cuts every 4 bytes. After how many new bytes do the old cuts fit again?" }, how: { e: "It puts four jumps in at the front. They fill exactly one card, so all the cuts behind them fall between the same steps as before.", c: "It inserts four bytes at the front. They fill exactly one chunk, so all the cuts behind them fall between the same bytes as before." }, ok: x => x.end && x.inp.do === "in" && x.inp.at === 1 && x.result[1][1].length === 1, by: { inp: { do: "in", what: "J", n: 4, at: 1 } } },
      { n: { e: "Change one single step so that the claps give you two new cards", c: "Change one single byte so that by_content sends two chunks" }, hint: { e: "A card ends after a clap. Which change turns one card into two?", c: "by_content cuts after each C. Which change turns one chunk into two?" }, how: { e: "It puts a clap into the middle of the first card. That's one more cut, so the card becomes two, and Yuki has neither of them.", c: "It inserts a C into the middle of the first chunk. That's one more cut, so the chunk becomes two, and the server has neither." }, ok: x => x.end && x.inp.n === 1 && x.result[0][1].length === 2, by: { inp: { do: "in", what: "C", n: 1, at: 3 } } },
      { n: { e: "Put one more step in, and with the claps you need no new card at all", c: "Insert one single byte, and by_content sends no chunk at all" }, hint: { e: "Compare the last card with the other three. What is missing to make it the same as one of them?", c: "Compare the last chunk with the other three. What is missing to make it the same as one?" }, how: { e: "With a step to the left in front, the last card has the same steps as card A. Yuki has that card already, so you only tell her the new order.", c: "With an L in front, the last chunk has the same bytes as the first. So it has the same name, and the server has it already." }, ok: x => x.end && x.inp.do === "in" && x.inp.n === 1 && !x.result[0][1].length, by: { inp: { do: "in", what: "L", n: 1, at: 13 } } },
    ],
    think: ["Ask of every cut: does it depend on the <b>place</b> or on the <b>content</b>? Places move when something is put in. Content moves along.", "Name a piece after what's in it. Then the same name means the same piece, and a short list of names shows what's missing.", "Keep the pieces and their order apart. The order is a short list, so you can send all of it every time.", "Ask how things change before you pick the clever way. If they're only swapped, or added at the end, equal pieces do the job, and they're easier to make."],
    life: ["Some thick handbooks number their pages 3-1, 3-2, 3-3: chapter 3, page 1, 2, 3. When chapter 2 grows, chapter 3 stays as it is.", "A new house behind number 12 often gets the number 12a. So nobody further down the street needs a new address.", "Many backup programs cut files like this. Then the backup of a big folder needs little room when only a little has changed."],
    map: [["One step of the dance", "One byte of the file"], ["A card", "A chunk"], ["The letter of a card", "The chunk's name: the SHA-256 of its bytes"], ["Yuki's wall", "<code>store</code>, on the server"], ["The order that you say on the phone", "<code>manifest</code>, the list of names"], ["A card that's painted and posted", "A chunk in <code>sent</code>"], ["A card for every 4 steps", "<code>by_length</code>: fixed-size chunks"], ["A card ends after a clap", "<code>by_content</code>: content-defined chunking"]],
    limit: "Real files have no claps. At every place, a program works out a number from the bytes just before it (a rolling hash), and cuts where this number has a certain form. Most programs also set a smallest and a largest size. Real chunks have thousands or millions of bytes, so a name is much shorter than its chunk. Here it isn't. And a real client has to ask the server which names are missing.",
    py: inp => `[[list(x) for x in sync(${JSON.stringify(OLD)}, ${JSON.stringify(facts(inp).text)}, cut)] for cut in (by_content, by_length)]`,
  });
})();
