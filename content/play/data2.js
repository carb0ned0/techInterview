// ==== data.streaming ====
// Watermark: a window is counted when the newest day on any card, minus the days you wait, has passed its last day. Cards arrive in any order.
(() => {
  const FIRST = [1, 4, 6, 5, 7, 9, 3, 11, 10, 15], LAST = 15, MOST = 10, c = t => `<code>${t}</code>`, part = d => Math.ceil(d / 5), end = r => 5 * r;
  const NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven"], Up = t => t[0].toUpperCase() + t.slice(1), n1 = (k, w) => `${NUM[k] || k} ${w}${k === 1 ? "" : "s"}`;
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], rounds = L => `round${L.length > 1 ? "s" : ""} ${and(L)}`, span = r => `${end(r) - 4} to ${end(r)}`, wins = L => `window${L.length > 1 ? "s" : ""} ${and(L.map(span))}`;
  const from = (a, b) => a >= b ? `day ${b}` : a === b - 1 ? `day ${a} or ${b}` : `day ${a} to ${b}`, key = (cards, i) => cards[i] + "." + cards.slice(0, i).filter(d => d === cards[i]).length;

  PLAY({
    id: "data.streaming",
    name: { e: "A lion on day 3! Why doesn't it count?", c: "Watermark: when is a window complete?" },
    story: { e: "Aunt Rosa sends you a card for every lion she sees. You all guess: how many in five days? The best guess wins a cake.", c: "Events arrive late and out of order. The program counts them in windows of 5 days, by the day on which they happened." },
    task: { e: "Choose how long you wait for late cards: count every lion, but don't let the cakes come too late.", c: "Choose wait, so that no event is late, and the results still come early." },
    press: { e: "Press a card, and it comes one place later. Press -1 or +1 to wait a day less or a day more for late cards.", c: "Press an event, and it arrives one place later. Press -1 or +1 to change wait." },
    watch: { e: "When do you count a round, and which cards come after that?", c: "When does the mark pass the end of a window, and which events come after that?" },
    got: { e: "You count a round when a card comes that's new enough. With a short wait, more late cards are lost. With a long one, every cake comes later. And if no new card comes, time stands still for you.", c: "The watermark is the newest event time minus your wait, and it closes the windows. A short wait loses more late events, a long one makes every result late. Without new events, it stands still." },
    quiz: { q: { e: "By mistake, Aunt Rosa writes day 90 on a card. What happens to the rounds you haven't counted yet?", c: "One event has a wrong clock and says day 90. What happens to the windows that are open?" },
      opts: [{ e: "You count them now, and the cards still to come are too late", c: "They close now, and the events still to come are late" }, { e: "Nothing: one wrong card changes only one number", c: "Nothing: one wrong event changes only one window" }, { e: "They stay open until day 90", c: "They stay open until day 90" }], a: 0,
      why: { e: "Your rule goes by the newest day on any card. So one wrong card pushes your time far ahead, and the right ones look old. That's why you should put a day from the future aside.", c: "The watermark follows the newest event time, so one wrong clock pulls it far ahead. That's why events from the future should be found and put aside before they count." } },
    start: { cards: FIRST, wait: 2 },
    inputs: [
      { k: "wait", n: { e: "Days you wait for late cards", c: "wait" }, t: "range", min: 0, max: MOST },
      { k: "cards", n: { e: "The days on the cards, as they come", c: "days, in order of arrival" }, t: "list", max: 40 },
    ],
    check({ cards }) {
      if (cards.some(d => !Number.isInteger(d) || d < 1 || d > 99)) return "Write whole days from 1 to 99, with commas between them.";
      if (cards.length < 3 || cards.length > 11) return "Take 3 to 11 cards.";
      if (cards.some(d => cards.filter(x => x === d).length > 2)) return "Take at most two cards with the same day.";
      return cards.filter(d => d > LAST).length > 2 ? `Take at most two cards from after day ${LAST}.` : "";
    },
    tries: [
      { n: { e: "Don't wait at all", c: "wait = 0" }, inp: { cards: FIRST, wait: 0 } },
      { n: { e: "Wait ten days", c: "wait = 10" }, inp: { cards: FIRST, wait: 10 } },
      { n: { e: "One wrong day: 40, not 4", c: "One wrong clock: 40, not 4" }, inp: { cards: FIRST.map(d => d === 4 ? 40 : d), wait: 2 } },
      { n: { e: "A post without delays", c: "Everything in order" }, inp: { cards: FIRST.slice().sort((a, b) => a - b), wait: 0 } },
    ],
    random(r) {
      const R = (a, b) => a + Math.floor(r() * (b - a + 1)), days = [];
      while (days.length < 10) { const d = R(1, LAST); if (!days.includes(d)) days.push(d); }
      return { cards: days.map(d => [d, d + (r() < .35 ? R(2, 7) : R(0, 1)) + r() / 2]).sort((a, b) => a[1] - b[1]).map(x => x[0]), wait: R(0, 5) };
    },
    hint: { e: "Open <b>Details</b> to see on which day each round was counted, and how far each card was behind the newest one.", c: "Open <b>Details</b> to see how late each result came, and how far each event was behind the newest one." },
    code: `def count_windows(days, wait):
    counts, results, late = {}, [], []
    newest = mark = 0
    for day in days:                  # in order of arrival
        end = (day + 4) // 5 * 5      # days 1 to 5: end is 5
        if end < mark:
            late.append(day)          # its window is closed
            continue
        counts[end] = counts.get(end, 0) + 1
        newest = max(newest, day)
        mark = newest - wait          # the watermark
        for end in sorted(counts):
            if end < mark:
                results.append([end, counts.pop(end), newest])
    return results, counts, late`,
    run({ cards, wait }, add) {
      const st = { at: -1, state: cards.map(() => ""), counts: {}, results: [], late: [], newest: 0, mark: 0, behind: [], end: false }, open = () => Object.keys(st.counts).map(Number).sort((a, b) => a - b), asked = {};
      const once = (k, q) => asked[k] ? null : (asked[k] = true, q), days = n1(wait, "day"), rule = `when a card comes that was written ${wait ? `more than ${days} ` : ""}after its last day`, less = (a, b) => c(`${a} &lt; ${b}`);
      let told = false, waited = 0, counted = 0;
      add([2, 3], st, `Aunt Rosa is away, and ${n1(cards.length, "card")} are on their way to you. Each one stands for a lion and says on which day she saw it. The post brings them in any order.`,
        `${Up(n1(cards.length, "event"))} will arrive, one after the other. Each has its <b>event time</b>: the day on which it happened. Nobody promises that they arrive in that order.`);
      add(null, st, `Each round of guessing has five days. A cake that's eaten can't be given back, so you have a careful rule: you count a round ${rule}.`,
        `A result that has gone out can't be taken back. So a window is counted only when its last day, ${c("end")}, is before the watermark: ${c("mark = newest - wait")}, and ${c("wait")} is ${wait}.`);
      cards.forEach((d, i) => {
        const w = part(d), N = st.newest, M = st.mark, now = part(N); st.at = i;
        if (end(w) < M) {
          const had = st.results.find(x => x[0] === w), q = once("late", { q: { e: `Round ${w} is ${had ? "counted, and the cake is eaten" : "over for you, though no card had come"}. Now a card from day ${d} comes. What happens to this lion?`, c: `The window ${span(w)} is closed. Now an event from day ${d} arrives. What happens to it?` },
            opts: [{ e: `It counts for round ${now}, because it comes now`, c: `It's added to window ${span(now)}, because it arrives now` }, { e: `It still counts for round ${w}`, c: `It's added to the result of window ${span(w)}` }, { e: "It doesn't count any more", c: "It goes to late, and no result changes" }], a: 2,
            why: { e: `${had ? `The number for round ${w} is out, and you threw your notes away` : `Your time has gone past round ${w}, and you don't go back`}. And in round ${now} there was no such lion, so it would be wrong there too.`, c: `${had ? "The result is out, and the count has been deleted" : "The mark has passed this window, and it never goes back"}. In a later window it would be wrong: that's not when it happened. So late events go to a place of their own.` } });
          st.late.push(d); st.state[i] = "late"; st.behind.push([i, N - d]);
          const lates = st.late.filter(x => part(x) === w).length, all = (had ? had[1] : 0) + lates;
          return add([4, 5, 6, 7, 8], st, `Day ${d} is in round ${w}, and ${had ? "that cake is eaten" : "you don't expect anything from that round any more"}. The card is too late. So there ${all === 1 ? "was" : "were"} at least ${n1(all, "lion")} in those five days${had ? `, not ${NUM[had[1]]}` : ""}.`,
            `${less(end(w), M)} is True: ${had ? "this window is closed, and its count is gone" : "the mark has passed this window before anything was in it"}. The event goes to ${c("late")}${had ? `. With ${lates > 1 ? "the late ones" : "it"}, the count would be ${all}, not ${had[1]}` : ", and this window never gets a result"}.`, q);
        }
        const q2 = d < N && w < now ? once("old", { q: { e: `The next card says day ${d}. It comes after the one from day ${N}. For which round does it count?`, c: `day is ${d}, and newest is already ${N}. In which window does this event count?` },
          opts: [{ e: `For round ${w}: that's when she saw the lion`, c: `In ${span(w)}: that's when it happened` }, { e: `For round ${now}: that's when the card came`, c: `In ${span(now)}: that's when it arrived` }, { e: "For none: it's too late", c: "In none: it's too late" }], a: 0,
          why: { e: `The day on the card decides, not the moment when it comes. And you haven't counted round ${w} yet.`, c: `The event time decides, not the processing time. And this window is still in ${c("counts")}, so the event can get in.` } }) : null;
        st.counts[w] = (st.counts[w] || 0) + 1; st.state[i] = "in"; if (d < N) st.behind.push([i, N - d]); st.newest = Math.max(N, d); st.mark = st.newest - wait;
        const m = st.mark, shut = open().filter(x => end(x) < m), wo = open().find(x => x < part(st.newest)), L = [4, 5, 6, 9, 10, 11];
        let e, k, q = q2;
        if (d < N) {
          if (w === now) { e = `This card is older than the one from day ${N}, but both are in round ${w}. Inside a round, the order makes no difference.`; k = `An older event, but from the same window as the newest one. Inside a window, the order makes no difference. ${c("mark")} stays at ${m}.`; }
          else if (d >= M) { e = waited++ ? `Another late one: it comes after the card from day ${N}. But you still wait for cards from round ${w}, so this lion counts too.` : `This card comes after the one from day ${N}. But it counts for round ${w}, because the day on the card decides. Good that you waited.`; k = `${c("day")} is ${d}, so it counts for the window ${span(w)}, although it arrives after ${N}. ${less(end(w), M)} is False: the window is still open.`; }
          else { e = `You didn't expect a card from day ${d} any more. But you haven't counted round ${w} yet, so there's still a place for it.`; k = `Day ${d} is before the mark, ${M}. But ${less(end(w), M)} is False: its window is still open, so the event counts.`; }
        } else if (d > LAST + 5 && d - N > 10) {
          told = true; e = `${N ? `Day ${d} is far ahead of all the other cards.` : `The very first card says day ${d}.`} Perhaps it's a mistake, but your rule believes it: every day before day ${m} is shaded now, and you don't expect cards from there any more.`;
          k = `${N ? `Day ${d} is far ahead of all the others.` : `The very first event says day ${d}.`} Perhaps a clock is wrong, but ${c("max")} believes it: ${c("newest")} is ${d}, and ${c("mark")} jumps to ${m}.`;
          q = once("far", { q: { e: `The next card says day ${d}. What does your rule do with it?`, c: `The next event says day ${d}. What does the program do with it?` }, opts: [{ e: "It puts the card aside: that can't be right", c: "It drops it: that can't be right" }, { e: `It believes it: the days before day ${m} are over`, c: `It believes it: mark jumps to ${m}` }, { e: `It leaves the card lying until day ${d}`, c: `It keeps it until day ${d}` }], a: 1,
            why: { e: "The rule only compares the days on the cards. It can't know what Aunt Rosa really wanted to write.", c: `${c("max")} only compares two numbers. It can't know that a clock is wrong.` } });
        } else if (shut.length) {
          told = true; const s = shut[0], far = `Day ${d} is ${n1(d - end(s), "day")} after the end of round ${s}`;
          const both = shut.length > 1;
          e = counted ? `${far}${wait ? `, more than the ${days} you wait` : ""}. So ${both ? `${rounds(shut)} are` : "this round is"} shaded now too.` : `${far}, and you ${wait ? `only wait ${days}` : "don't wait"}. Now ${both ? `${rounds(shut)} are` : "the whole round is"} shaded: you don't expect any more cards from ${both ? "them" : "it"}.`;
          k = `${c("newest")} is ${d} now, so ${c("mark")} goes up to ${m}. That's past ${both ? `days ${and(shut.map(end))}, the last days of the ${wins(shut)}` : `day ${end(s)}, the last day of the window ${span(s)}`}.`;
        } else if (wo) {
          e = told || m < 2 ? `Day ${d} is in round ${w}. But you don't count round ${wo} yet: a card from ${from(Math.max(1, m), end(wo))} could still come.` : `Day ${d} is in round ${w}. But you don't count round ${wo} yet: you still wait for cards from the dashed days. The shaded days are older, and you don't expect them any more.`; if (m > 1) told = true;
          k = `${c("newest")} is ${d}, but ${c("mark")} is only ${m}, not yet past day ${end(wo)}. So the window ${span(wo)} stays open for events that are late.`;
          q = once("over", { q: { e: `Now a card from day ${d} comes. So round ${wo} is over. Do you count it now?`, c: `An event from day ${d} arrives, and the window ${span(wo)} is over. Is it closed now?` },
            opts: [{ e: `Yes: round ${wo} is over`, c: "Yes: an event from a later window is here" }, { e: "Not yet: an older card could still come", c: "Not yet: mark isn't past its last day" }, { e: "Never: you can't be sure", c: "Never: an older event is always possible" }], a: 1,
            why: { e: `You can never be quite sure, so you have a rule: a card must come that was written more than ${days} after day ${end(wo)}. That means day ${end(wo) + wait + 1} or later.`, c: `You can never be quite sure, so there's a rule: ${c("end")} must be smaller than ${c("mark")}. But ${c("mark")} is only ${d} - ${wait} = ${m}.` } });
        } else if (m > 1 && !told && d <= LAST) {
          told = true; e = wait ? `The newest card is from day ${d}. You still wait for cards from the ${wait === 1 ? "day" : days} before it: ${wait === 1 ? "that box is" : "those boxes are"} dashed. The shaded days are older, and you don't expect them any more.` : `The newest card is from day ${d}. You don't wait for older ones, so all the days before it are shaded: you don't expect them any more.`;
          k = `${c("newest")} is ${d}, and ${c("mark")} ${wait ? `follows ${days} behind` : "is the same"}: ${m}. From before day ${m}, the shaded part, nothing more is expected.`;
        } else if (!N) { e = `The first card says day ${d}, so it counts for round ${w}. When the post brought it makes no difference.`; k = `${c("day")} is ${d}, so it counts for the window ${span(w)}. When it arrived, its <b>processing time</b>, makes no difference.`; }
        else { e = `Day ${d} is the newest so far, and round ${w} goes on. You count it ${rule}.`; k = `${c("newest")} goes up to ${d}, and ${c("mark")} to ${m}. This window ends on day ${end(w)}, so it stays open.`; }
        add(shut.length ? L : [...L, 12, 13], st, e, k, q);
        if (!shut.length) return;
        const got = shut.map(x => st.counts[x]), lines = open().flatMap(x => shut.includes(x) ? [12, 13, 14] : [12, 13]); shut.forEach(x => { st.results.push([x, st.counts[x], st.newest]); delete st.counts[x]; });
        add(lines, st, counted++ ? `You count ${rounds(shut)}: ${and(got.map(x => n1(x, "lion")))}. ${shut.length > 1 ? "The next cakes are" : "The next cake is"} eaten, and only your notes about ${rounds(open())} are left.` : `So you count ${rounds(shut)}: ${and(got.map(x => n1(x, "lion")))}. ${shut.length > 1 ? "The best guess in each gets a cake, and you throw your notes about these rounds" : "The best guess gets the cake, and you throw your notes about this round"} away.`,
          `${and(shut.map(x => less(end(x), m)))} ${shut.length > 1 ? "are True, so the results go" : "is True, so the result goes"} out: ${and(got.map(x => n1(x, "event")))}. ${c("pop")} deletes the count, so the memory doesn't grow with every window.`);
      });
      st.end = true; const left = open(), z = left[left.length - 1], need = end(left[0]) + wait + 1, lost = st.late.length, many = left.length > 1;
      const wild = cards.findIndex(d => d > LAST + 5), after = wild < 0 ? 0 : st.state.filter((x, i) => i > wild && x === "late").length, jump = after > 0;
      add([4, 15], st, jump ? `One card says day ${cards[wild]}, and your rule believed it. Your time jumped ahead, and ${n1(after, "card")} that came after it ${after > 1 ? "were" : "was"} too late. A single wrong day does more harm than a late card.` : `${lost ? `${Up(n1(lost, "card"))} came too late. And` : "No card was too late. But"} nobody gets a cake for ${rounds(left)}, because you go only by the days on the cards. ${many ? "The next cake" : "That round"} needs a card from day ${need} or later.`,
        jump ? `One event says day ${cards[wild]}, so the mark jumped to ${cards[wild] - wait}, and ${n1(after, "event")} that came after it ${after > 1 ? "were" : "was"} late. A single wrong clock does more harm than a late event.` : `${lost ? `${Up(n1(lost, "event"))} came too late.` : "No event was late."} The ${wins(left)} ${many ? "are" : "is"} still in ${c("counts")}: without a newer event, the mark stands still. ${many ? "The next result" : "This window"} needs one from day ${need} or later.`,
        jump ? null : { q: { e: `That was the last card. When do you count round ${z}?`, c: `No more events arrive. When does the window ${span(z)} close?` }, opts: [{ e: "Now, because no more cards come", c: "Now, because the stream is empty" }, { e: wait ? `When ${days} ${wait === 1 ? "has" : "have"} gone by` : "On the next day", c: wait ? `When ${days} ${wait === 1 ? "has" : "have"} gone by` : "On the next day" }, { e: "Not before a newer card comes", c: "Not before a newer event arrives" }], a: 2,
          why: { e: `You go only by the days on the cards. The newest one says day ${st.newest}, and there your time stands still. Nobody tells you that it was the last one.`, c: `The mark moves only with the events. The newest one says ${st.newest}, and there time stands still for the program. A stream never says that this was the last event.` } });
      return [st.results.map(([w, k, at]) => [end(w), k, at]), left.map(w => [end(w), st.counts[w]]), st.late];
    },
    draw(s, { inp, code }) {
      const { cards, wait } = inp, far = cards.some(d => d > LAST), D = far ? 20.9 : 23.4, L0 = far ? 4 : 180 - 7.5 * D, X = d => d > LAST ? 340 : L0 + (d - .5) * D, n = cards.length, step = Math.min(36, 352 / n), nodes = [], edges = [];
      const gone = w => s.results.some(x => x[0] === w), ups = {};
      cards.forEach((d, i) => { const on = s.at === i && !s.end, late = s.state[i] === "late"; nodes.push({ k: "c" + key(cards, i), x: 180 + (i - (n - 1) / 2) * step, y: 19, box: true, bw: step - 5, v: d, tap: i < n - 1 ? "c" + i : null, lbl: code ? `Event from day ${d}. Let it arrive one place later` : `Card from day ${d}. Let it come one place later`, cls: late ? "bad" : on ? "on" : s.state[i] ? "seen" : "" });
        if (!s.state[i]) return; const at = d > LAST ? 0 : d, j = ups[at] = (ups[at] || 0) + 1;
        nodes.push({ k: "d" + key(cards, i), x: X(d), y: 76 - 14 * (j - 1), r: 6, v: "", cls: late ? "bad" : on ? "on" : "seen" }); if (on) { nodes.push({ k: "from", x: 180 + (i - (n - 1) / 2) * step, y: 39, hide: true }); edges.push({ k: "now", a: "from", b: "d" + key(cards, i), dir: true, cls: late ? "bad" : "on" }); } });
      // the days: over for us, still waited for, newest, not reached yet
      for (let d = 1; d <= LAST; d++) nodes.push({ k: "day" + d, x: X(d), y: 103, box: true, bw: D - 2, v: d, cls: d === s.newest ? "on" : d < s.mark ? "seen" : d < s.newest ? "wait" : "" });
      if (far) { const L = cards.filter((d, i) => d > LAST && s.state[i]); nodes.push({ k: "far", x: 340, y: 103, box: true, bw: 30, v: L.length ? Math.max(...L) : "...", cls: L.includes(s.newest) ? "on" : "" }); }
      const col = [1, 2, 3].map(w => ({ w: [w], x: L0 + (w - .5) * 5 * D, bw: 5 * D - 5, n: code ? `end = ${end(w)}` : "round " + w, sub: `days ${span(w)}` }));
      if (far) col.push({ w: [...new Set(cards.filter(d => d > LAST).map(part))], x: 340, bw: 36, n: "later", sub: "" });
      col.forEach(({ w, x, bw, n, sub }, i) => {
        const out = s.results.filter(r => w.includes(r[0])), k = out.reduce((a, r) => a + r[1], 0) + w.reduce((a, q) => a + (s.counts[q] || 0), 0), miss = s.late.filter(d => w.includes(part(d))).length, shut = w.every(q => gone(q) || !s.counts[q] && end(q) < s.mark);
        nodes.push({ k: "w" + i, x, y: 142, box: true, bw, v: n, sub, cls: shut ? "seen" : "" });
        nodes.push({ k: "cake" + i, x, y: 204, pic: code ? "chart" : "cake", pw: i > 2 ? 34 : 40, v: i > 2 ? k || "" : shut && out.length ? code ? `result: ${k}` : `${k} lion${k === 1 ? "" : "s"}` : k ? `${k} so far` : code ? "no event" : "no card", sub: miss ? `${miss} missing` : "", cls: shut ? miss ? "bad" : out.length ? "ok" : "dim" : k ? "wait" : "dim" });
      });
      nodes.push({ k: "less", x: 100, y: 284, r: 15, v: "-1", tap: wait > 0 ? "less" : null, cls: wait > 0 ? "" : "dim", lbl: code ? "wait: one less" : "Wait a day less" }, { k: "wait", x: 180, y: 284, box: true, bw: 112, v: code ? `wait = ${wait}` : `wait ${wait} day${wait === 1 ? "" : "s"}` }, { k: "more", x: 260, y: 284, r: 15, v: "+1", tap: wait < MOST ? "more" : null, cls: wait < MOST ? "" : "dim", lbl: code ? "wait: one more" : "Wait a day more" });
      return [
        { t: "graph", k: "post", h: 303, mw: 480, can: code ? "Press an event, -1 or +1" : "Press a card, -1 or +1", cap: code ? "Events as they arrive, and their days" : "The cards as they come, and their days", alt: code ? "Events in order of arrival, and below them the days on which they happened" : "Cards in the order in which they come, and below them the days", nodes, edges },
        code ? { t: "vars", k: "now", items: [["newest", s.newest], ["mark", s.mark, "on"], ["counts", `{${Object.entries(s.counts).map(([w, k]) => `${end(w)}: ${k}`).join(", ")}}`], ["late", `[${s.late.join(", ")}]`, s.late.length ? "bad" : ""]] }
          : { t: "list", k: "now", kind: "plain", items: [{ k: "new", pic: "letter", v: s.newest ? `Newest card: day ${s.newest}` : "No card yet", cls: s.newest ? "on" : "" }, { k: "late", v: `Too late: ${s.late.length}`, cls: s.late.length ? "bad" : "" }] },
        { t: "table", k: "res", more: true, cap: code ? "results: how late did each one come?" : "When was each round counted?", cols: code ? ["end", "newest", "days late", "count", "true"] : ["Round", "On day", "Days later", "Lions", "Really"], empty: code ? "no result yet" : "no round yet", rows: s.results.map(([w, k, at]) => ({ k: w, cells: [code ? end(w) : w, at, at - end(w), k, k + s.late.filter(d => part(d) === w).length] })) },
        s.behind.length ? { t: "bars", k: "beh", more: true, max: Math.max(MOST, ...s.behind.map(b => b[1])), cap: code ? "How far behind newest was it, in days?" : "How many days was a card behind the newest one?", items: s.behind.map(([i, v]) => ({ k: key(cards, i), n: `day ${cards[i]}`, v, cls: s.state[i] === "late" ? "bad" : "" })) } : null,
      ].filter(Boolean);
    },
    tap(k, s, inp) {
      if (k === "less") inp.wait = Math.max(0, inp.wait - 1); else if (k === "more") inp.wait = Math.min(MOST, inp.wait + 1);
      else { const i = +k.slice(1), L = inp.cards = inp.cards.slice(); [L[i], L[i + 1]] = [L[i + 1], L[i]]; }
      return { inp };
    },
    goals: [
      { n: { e: "The ten cards from the start: get two cakes, and no card may be too late", c: "The ten events from the start: get two results and no late event" }, ok: x => x.end && x.inp.cards.join() === FIRST.join() && x.result[0].length === 2 && !x.result[2].length, by: { inp: { cards: FIRST, wait: 4 } } },
      { n: { e: "Don't wait at all, and still lose no card, though they don't come in order", c: "Set wait to 0 and still lose no event, though they don't arrive in order" }, ok: x => x.end && x.inp.wait === 0 && x.inp.cards.length >= 8 && !x.result[2].length && x.inp.cards.some((d, i, L) => i && d < L[i - 1]), by: { inp: { cards: [1, 4, 3, 5, 7, 6, 9, 10, 11, 15], wait: 0 } } },
      { n: { e: "Write a wrong day on just one card, so that all the others are too late", c: "Give just one event a wrong day, so that all the others are late" }, ok: x => x.end && x.inp.cards.length === FIRST.length && FIRST.filter(d => !x.inp.cards.includes(d)).length === 1 && x.result[2].length === FIRST.length - 1, by: { inp: { cards: FIRST.map(d => d === 1 ? 90 : d), wait: 2 } } },
    ],
    think: ["Ask two questions about every event: when did it happen, and when did I hear of it? For counting, the first one decides.", "Don't ask whether the time is over. Ask whether something from that time can <b>still arrive</b>.", "Measure how late your events really are. Then choose a wait that catches nearly all of them, and decide what happens to the rest.", "Check the times that come in. A single event from the future can close everything too early."],
    life: ["After a trip, friends send you their photos. If you print the album at once, some are missing. If you wait for the last one, you never print it.", "In some countries, votes by letter are counted later. So the first number on the evening of an election can still change.", "A bus driver sees somebody running. Waiting helps this one person, and makes everybody else late."],
    map: [["The day on a card", "The event time"], ["The moment when the card comes", "The processing time"], ["A round of five days", "A tumbling window"], ["How long you wait for late cards", "<code>wait</code>: how far the watermark is behind"], ["Shaded days: you don't expect any more cards", "The days before the watermark"], ["You count the round, and the cake is eaten", "The window closes, and its result goes out"], ["A card that comes after the cake", "A late event: dropped, or sent to a side output"], ["Your notes about the open rounds", "The state, <code>counts</code>"]],
    limit: "Ten cards and a few days are invented: real windows are often seconds or minutes long. You would notice a card from day 90, but a program has to be told to look for it. Some systems can keep a window for a while after its first result, and correct the result when a late event comes. And when a program reads from several places at once, the slowest one decides how far the watermark is. Many systems also move it at short intervals, not after every single event.",
    py: ({ cards, wait }) => `results, counts, late = count_windows([${cards.join(", ")}], ${wait})
RESULT = [results, sorted(counts.items()), late]`,
  });
})();
// ==== data.airflow ====
// Late and repeated runs: a job that goes by "today", or only adds one more, spoils the result as soon as a run is missed or repeated.
(() => {
  const DAY = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], LONG = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], PIC = ["map", "ship", "island", "owl", "cave", "coins"], THE = ["the map", "the ship", "the island", "the owl", "the cave", "the gold"], ROWS = [40, 35, 52, 61, 48, 57];
  const NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight"], TIMES = ["", "once", "twice", "three times", "four times", "five times", "six times", "seven times"], c = t => `<code>${t}</code>`, Up = t => t[0].toUpperCase() + t.slice(1);
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], list = (L, names) => and(L.map(d => names[d])), at = k => DAY.indexOf(k);
  // everything that happens in the week: [day of the slip, day on which it's done, day of the paper, place]
  const week = ({ use, write, ill, forgot }) => {
    const todo = [], log = [], box = write === "box", album = box ? Array(6).fill(null) : [];
    for (let t = 0; t < 6; t++) { todo.push(t); if (ill.includes(DAY[t])) continue; for (const s of todo.slice()) { const from = use === "today" ? t : s, place = box ? s : album.length, old = album[place]; album[place] = from; const open = s === t && forgot.includes(DAY[t]); log.push({ s, t, from, place, old: old === undefined ? null : old, open }); if (!open) todo.splice(todo.indexOf(s), 1); } }
    return { log, album };
  };
  // what's wrong with an album: which pictures are missing, which ones are there too often
  const judge = album => { const n = d => album.filter(x => x === d).length, miss = [0, 1, 2, 3, 4, 5].filter(d => !n(d)), twice = [0, 1, 2, 3, 4, 5].filter(d => n(d) > 1); return { miss, twice, n, right: !miss.length && !twice.length && album.every((d, i) => d === i) }; };
  const made = (use, write, ill, forgot) => ({ use, write, ill, forgot }), calm = inp => !inp.ill.length && !inp.forgot.length;

  PLAY({
    id: "data.airflow",
    name: { e: "Every slip is ticked. Why are there three owls?", c: "today or ds: which day does a late run load?" },
    story: { e: "A newspaper prints a story, one picture a day. You're away, so little Oskar collects it for you, just as your note says.", c: "A daily task copies one day of orders into a table. Some runs come late, and some run twice." },
    task: { e: "Change the two lines of your note until the whole story is in the album, whatever goes wrong.", c: "Change the two lines of the task until the table is right, although runs come late or twice." },
    press: { e: "Press a line of the note to change it. Press a day: Oskar is ill, or he forgets the tick, or all goes well.", c: "Press a line of the task to change it. Press a day: no run at all, or it isn't recorded, or all goes well." },
    watch: { e: "Which newspaper does he take for the slip of an older day, and where does the picture go?", c: "Which day does a late run read, and where does it write?" },
    got: inp => { const J = judge(week(inp).album); return inp.use === "slip" && inp.write === "box" ? { e: "Each slip has a day, and this day decides which paper he takes and which box he fills. So he can be late, or do a slip twice, and the album still comes out the same.", c: "The task reads and writes the day of its run, <code>ds</code>, and replaces what's there. So a run can be late, or run twice, and the table comes out the same. It's <b>idempotent</b>." }
      : J.right ? { e: "The album is right, but only by luck: this time, nothing happened that this note can't deal with. A good note names the day and the place, so being late or doing it twice changes nothing.", c: "The table is right, but only by luck: this time, nothing happened that this task can't deal with. A good task reads and writes the day of its run, so late or repeated runs change nothing." }
        : { e: "Every slip is ticked, and the album is still wrong. The accidents only showed what was wrong with the note. A good note names the day and the place, so he can be late, or do it twice.", c: "Every run is recorded as done, and the table is still wrong. The accidents only showed what was wrong with the task. It should read and write the day of its run, and replace what's there." }; },
    quiz: { q: { e: "Which of these jobs can somebody do for you three days late, or twice, without any harm?", c: "Which of these tasks can run three days late, or twice, without any harm?" },
      opts: [{ e: "Write how warm it is today at the end of the list", c: "temps.append(warmest(today))" }, { e: "Write how warm Tuesday was into the box for Tuesday", c: "temps[ds] = warmest(ds)" }, { e: "Add the rain of Tuesday to the sum for the month", c: "total += rain(ds)" }], a: 1,
      why: { e: "It names its day and its place. Done late or twice, it puts the same number in the same box. The first job writes down another day when it's late, and the last one adds the rain a second time.", c: "It reads and writes the day of its run. Late or twice, it puts the same value in the same place. The first one reads another day when it's late, and the last one adds the rain a second time." } },
    start: made("today", "next", ["Tue", "Wed"], ["Fri"]),
    inputs: [
      { k: "use", n: { e: "Line 1: which paper?", c: "Line 1: read" }, t: "pick", opts: [["today", { e: "today's", c: "orders[today]" }], ["slip", { e: "from the slip's day", c: "orders[ds]" }]] },
      { k: "write", n: { e: "Line 2: where does it go?", c: "Line 2: write" }, t: "pick", opts: [["next", { e: "next free place", c: "append" }], ["box", { e: "box for the slip's day", c: "table[ds] =" }]] },
      { k: "ill", n: { e: "Oskar is ill on", c: "off: nothing runs on" }, t: "many", opts: DAY.slice(0, 5).map(d => [d, d]) },
      { k: "forgot", n: { e: "He forgets the tick on", c: "lost: done, but not recorded on" }, t: "many", opts: DAY.slice(0, 5).map(d => [d, d]) },
    ],
    fix(n, k) { const by = L => DAY.filter(d => L.includes(d)); if (k === "forgot") n.ill = n.ill.filter(d => !n.forgot.includes(d)); n.ill = by(n.ill); n.forgot = by(n.forgot.filter(d => !n.ill.includes(d))); return n; },
    check: ({ forgot }) => forgot.length > 2 ? "The tick can be missing on two days at most." : "",
    tries: [
      { n: { e: "Change only line 1", c: "orders[ds], append" }, inp: made("slip", "next", ["Tue", "Wed"], ["Fri"]) },
      { n: { e: "Change only line 2", c: "orders[today], table[ds]" }, inp: made("today", "box", ["Tue", "Wed"], ["Fri"]) },
      { n: { e: "The old note, but no accidents", c: "The old task, no failures" }, inp: made("today", "next", [], []) },
    ],
    random(r) {
      const inp = made(r() < .5 ? "today" : "slip", r() < .5 ? "next" : "box", [], []);
      for (const d of DAY.slice(0, 5)) { const q = r(); if (q < .32) inp.ill.push(d); else if (q < .6 && inp.forgot.length < 2) inp.forgot.push(d); }
      if (calm(inp)) inp.forgot = ["Thu"]; return inp;
    },
    hint: { e: "Open <b>Details</b> for a list: which slip was done on which day, with which paper, and where the picture went.", c: "Open <b>Details</b> for the log of all runs: ds, today, the day it read and the place it wrote." },
    code: ({ use, write }) => `orders = {"Mon": 40, "Tue": 35, "Wed": 52,
          "Thu": 61, "Fri": 48, "Sat": 57}
table = ${write === "box" ? "{}" : "[]"}

def task(ds, today):              # ds: the day of this run
    rows = orders[${use === "slip" ? "ds]" : "today]"}
    ${write === "box" ? "table[ds] = rows" : "table.append(rows)"}

def week(off, lost):
    todo = []
    for today in orders:
        todo.append(today)        # a new run for this day
        if today in off:
            continue              # nothing can run today
        for ds in list(todo):     # the oldest run first
            task(ds, today)
            if ds == today and ds in lost:
                continue          # it ran, but nobody knows
            todo.remove(ds)`,
    run(inp, add) {
      const { use, write, ill, forgot } = inp, W = week(inp), box = write === "box", now = use === "today", st = { phase: "story", day: -1, cur: null, slips: Array(6).fill(""), album: [], end: false }, asked = {}, once = (k, q) => asked[k] ? null : (asked[k] = true, q), seen = {};
      const paper = (s, t) => now ? "today's paper" : s === t ? `${LONG[s]}'s paper` : `${LONG[s]}'s paper from the pile`, put = s => box ? `in the box for ${LONG[s]}` : "in the next free place", say = d => `${THE[d]}`, wr = s => box ? `table["${DAY[s]}"]` : "table";
      add(null, st, `The story runs from Monday to Saturday: a map, a ship, an island, an owl, a cave, and gold. All the newspapers stay in a pile in the hall.`,
        `Each day has its own orders. They stay in ${c("orders")} even when the day is over. In the end, the table should have each day once.`);
      st.phase = "slips";
      add([10], st, `For each day, a slip of paper with its name lies on the table. When Oskar has done your two lines for that day, he ticks the slip. A slip without a tick stays there, and he does it the next time.`,
        `For each day, there is one <b>run</b>, and ${c("ds")} is the day it's for. A run that isn't recorded as done stays in ${c("todo")}, and is started again.`);
      st.phase = "week";
      let sick = 0, calmDays = 0, hurt = false, since = 0;
      const why = now ? [["Then he ticks the slip.", "So it loads the right orders."], ["He isn't late, so today's paper is the right one.", "Again, the task reads the right day."], ["Slip and day are the same, so nobody notices that something is wrong with your note.", "Nobody can see yet that something is wrong with this task."], ["So far, your note works well.", "It works as long as every run is on time."], ["Still no accident, and still no mistake.", "Still no failure, and still no mistake."], ["That was the last slip.", "That was the last run."]]
        : [["Then he ticks the slip.", "Then it's recorded as done."], ["The slip, the paper and the picture all belong to the same day.", "What it reads and what it writes both belong to its day."], ["He doesn't even have to know which day it is today.", "The task never asks what day it is now."], ["Late or not, he would do just the same.", "Late or not, it would do just the same."], ["It's the same work for every slip, only with another day.", "It's the same code for every run, only with another day."], ["That was the last slip.", "That was the last run."]];
      // the same for the days on time that come after a wrong picture
      const after = [["He's on time today, so today's paper is the right one.", "This run is on time, so it reads the right day."], ["This one is right again. But what went wrong before stays wrong.", "This one is right again. But what went wrong before stays wrong."], ["On days like this, nobody notices that something is wrong with your note.", "On days like this, nobody can see that something is wrong with this task."], ["That was the last slip.", "That was the last run."]];
      for (let t = 0; t < 6; t++) {
        st.day = t; st.cur = null; for (let s = 0; s <= t; s++) if (st.slips[s] !== "done") st.slips[s] = "open";
        const day = DAY[t], D = LONG[t], waiting = st.slips.filter(x => x === "open").length;
        if (ill.includes(day)) { add([11, 12, 13, 14], st, sick++ ? `${D}. He's ill again. Now ${NUM[waiting]} slip${waiting === 1 ? " is" : "s are"} waiting, and the papers lie in the hall.` : `${D}. Oskar is ill, so nobody does the slip. It stays on the table, and the newspaper lies in the hall.`, `${D}: ${c(`"${day}" in off`)}, so nothing runs. ${c("todo")} has ${NUM[waiting]} open run${waiting === 1 ? "" : "s"} now. The orders of the day are still there.`); continue; }
        W.log.filter(x => x.t === t).forEach((x, i, L) => {
          const { s, from, place, old, open } = x, late = s < t, again = seen[s], S = LONG[s], first = i === 0, head = first ? `${D}. ` : "", good = from === s, copies = st.album.filter(v => v === from).length, lines = [...(first ? [11, 12, 13] : []), 15, 16, 6, 7, 17, ...(open ? [18] : [19])];
          st.cur = { s, from, place, old }; st.album[place] = from; st.slips[s] = open ? "open" : "done"; seen[s] = true;
          let e, k, q = null;
          if (again) {
            const was = `The slip for ${S} has no tick, so he does it again`;
            q = once("again", { q: { e: `The picture for ${S} is in the album already, but the slip has no tick. What does Oskar do with this slip?`, c: `The run for ${DAY[s]} did its work, but nobody recorded it. What happens to this run now?` }, opts: [{ e: "Nothing: the picture is there", c: "Nothing: its rows are in the table" }, { e: "He only adds the tick", c: "It's only recorded as done" }, { e: "He does the whole slip again", c: "It runs once more, from the beginning" }], a: 2,
              why: { e: "He goes only by the ticks. A slip without a tick isn't done, whatever the album looks like.", c: "The scheduler knows only what has been recorded. That's why every task must be able to run twice." } });
            if (good) { e = box ? `${head}${was}. ${Up(say(from))} goes in the same box, in place of the old one. Nothing has changed, and that's what you want.` : `${head}${was}. It's the right picture, but in a new place. Now ${say(from)} is there twice.`;
              k = box ? `The run for ${DAY[s]} isn't recorded, so it runs again. ${c(wr(s))} gets the same value as before. A second run changes nothing: the task is <b>idempotent</b>.` : `The run for ${DAY[s]} isn't recorded, so it runs again, and ${c("append")} adds the ${ROWS[from]} orders a second time.`; }
            else { e = box ? `${head}${was}, with today's paper. ${Up(say(from))} goes in the box for ${S}, in place of ${say(old)}. A right picture is gone.` : `${head}${was}, with today's paper. So ${say(from)} is in the album now, before its own slip has been done.`;
              k = box ? `The run for ${DAY[s]} runs again, but ${c("today")} is ${day} now. So ${c(wr(s))} changes from ${ROWS[old]} to ${ROWS[from]}. A right value is gone, and no error tells you.` : `The run for ${DAY[s]} runs again, but ${c("today")} is ${day} now. It adds the ${ROWS[from]} orders of ${day}, and they don't belong to this run.`; }
          } else if (late) {
            q = once("late", { q: { e: `Oskar is well again and takes the slip for ${S}. Your note says: ${now ? "today's paper" : "the paper from the day on the slip"}. Which picture does he cut out?`, c: `It's ${day}, and the run for ${DAY[s]} starts at last. The task reads ${c(now ? "orders[today]" : "orders[ds]")}. Which day does it load?` },
              opts: [{ e: `${Up(say(s))}: the slip is for ${S}`, c: `${DAY[s]}: that's the day this run is for` }, { e: `${Up(say(t))}: today is ${D}`, c: `${day}: that's the day on which it runs` }, { e: `None: ${S} is over`, c: `None: ${DAY[s]} is over` }], a: now ? 1 : 0,
              why: { e: now ? `Your note doesn't speak of the day on the slip. "Today" is the day on which he does it, whatever the slip says.` : "The slip names its day, and the old papers are still in the pile. So it makes no difference that he's late.", c: now ? `${c("today")} is the day on which the code runs. The task never looks at ${c("ds")} to choose what it reads.` : `${c("ds")} belongs to the run, not to the clock. And the orders of that day are still there.` } });
            const old2 = t - s === 1 ? "from yesterday" : `${NUM[t - s]} days old`;
            if (now) { e = copies ? `${head}The slip for ${S} is ${old2}, but he takes today's paper again. So ${say(from)} is in the album ${TIMES[copies + 1]} now, and ${say(s)} stays in the hall.` : `${head}The slip for ${S} is ${old2}, but your note says today's paper. So he cuts out ${say(from)}${box ? ` and glues it in the box for ${S}` : ""}. ${Up(say(s))} stays in the hall.`;
              k = `The run for ${DAY[s]} starts on ${day}, and ${c("orders[today]")} gives it the ${ROWS[from]} orders of ${day}.${box ? ` They go into ${c(wr(s))}, where nobody expects them.` : ""} The ${ROWS[s]} orders of ${DAY[s]} are never loaded.`; }
            else { e = seen.late ? `${head}The slip for ${S}: he takes ${paper(s, t)} and finds ${say(from)}. It comes late, but it's the right picture.` : `${head}The slip for ${S} is ${old2}. That's no problem: he takes ${paper(s, t)}, cuts out ${say(from)} and glues it ${put(s)}.`;
              k = `The run for ${DAY[s]} starts on ${day}, but ${c("ds")} is still ${DAY[s]}. So it loads the ${ROWS[from]} orders of ${DAY[s]}, only later than planned.`; seen.late = true; }
          } else {
            const start = first ? head : `Then the slip for ${S}. `, dup = copies > 0, plain = `He cuts ${say(from)} out of ${paper(s, t)} and glues it ${!box && st.album.length < 2 ? "in the first free place" : put(s)}.`;
            if (open) { e = `${start}He glues ${say(from)} in, but then the phone rings, and he forgets the tick. So this slip stays on the table.`; k = `The run for ${day} writes its ${ROWS[from]} orders, and then the machine stops. The work is done, but it isn't recorded, so the run stays in ${c("todo")}.`; }
            else if (dup) { e = `${start}Today's paper is the right one this time. But now ${say(from)} is in the album ${TIMES[copies + 1]}.`; k = `The run for ${day}, on ${day}: ${c("today")} and ${c("ds")} are the same. But these ${ROWS[from]} orders are in the table already.`; }
            else { const [we, wc] = hurt ? after[since++] : why[calmDays++]; e = `${start}${plain} ${we}`; k = now ? `The run for ${day}, on ${day}: ${c("today")} and ${c("ds")} are the same. ${wc}` : `The run for ${day} loads the ${ROWS[from]} orders of ${day} into ${c(wr(s))}. ${wc}`; }
          }
          if (!good) hurt = true;
          add(lines, st, e, k, q);
        });
      }
      st.cur = null; st.day = 6; st.end = true;
      const J = judge(W.album), many = L => L.length > 1, extra = [7, 6, 5, 4, 3, 2].map(k => [k, J.twice.filter(d => J.n(d) === k)]).filter(x => x[1].length).map(([k, L], i) => `${list(L, THE)}${i ? "" : many(L) ? " are there" : " is there"} ${TIMES[k]}`), gone = J.miss.length ? `${list(J.miss, THE)} ${many(J.miss) ? "are" : "is"} missing` : "", late = W.log.some(x => x.s < x.t), quiet = !late && !forgot.length, f = at(forgot[0]);
      const Q = J.right ? use === "slip" && box ? { q: { e: "Oskar does all six slips once more. What happens to the album?", c: "You run all six days once more, as a backfill. What happens to the table?" }, opts: [{ e: "Every picture is there twice", c: "Every day is in it twice" }, { e: "Nothing: it looks the same", c: "Nothing: it stays the same" }, { e: "Every box shows Saturday's picture", c: "Every day gets Saturday's orders" }], a: 1, why: { e: "Each slip leads to the same paper and the same box as before. So he can do it again as often as you like.", c: "Each run reads the same day and replaces the same place. That's why a backfill can't do any harm here." } }
          : { q: { e: "The album is right. Is your note good, too?", c: "The table is right. Is the task good, too?" }, opts: [{ e: "Yes: the album proves it", c: "Yes: the table proves it" }, { e: now ? "No: a single late slip would spoil the album" : "No: a slip that's done twice would spoil it", c: now ? "No: a single late run would spoil the table" : "No: a run that's repeated would spoil it" }], a: 1, why: { e: now ? "\"Today's paper\" is only right as long as he does every slip on its day. Nobody can promise you that." : "The next free place is only right as long as he does every slip once. Nobody can promise you that.", c: now ? `${c("today")} is only right as long as every run starts on its day. Nobody can promise you that.` : `${c("append")} is only right as long as every run happens once. Nobody can promise you that.` } }
        : J.miss.length ? { q: { e: `${Up(gone)}. ${box ? "What would have made the story right" : `What would have saved ${J.miss.length > 1 ? "them" : "it"}`}?`, c: `The orders of ${list(J.miss, DAY)} are missing. What would have ${box ? "made the table right" : "saved them"}?` }, opts: [{ e: "Line 1: the paper from the day on the slip", c: "Line 1: orders[ds]" }, { e: box ? "Line 2: the next free place" : "Line 2: a box for each day", c: box ? "Line 2: append" : "Line 2: table[ds] = rows" }, { e: "Only an Oskar who has no accidents", c: "Only a system that never fails" }], a: 0, why: { e: "All the old papers are still in the hall. With the day on the slip, he would have found the right one, even days later.", c: `The orders of every day are still there. With ${c("ds")}, each run would have found its own day, even days later.` } }
          // today's paper, the next free place, and only forgotten ticks: one line alone isn't enough
          : now ? { q: { e: `${Up(and(extra))}. What would have made the story right?`, c: `The orders of ${list(J.twice, DAY)} are in the table more than once. What would have made it right?` }, opts: [{ e: "Line 1 alone: the paper from the day on the slip", c: "Line 1 alone: orders[ds]" }, { e: "Line 2 alone: a box for each day", c: "Line 2 alone: table[ds] = rows" }, { e: "Both lines together", c: "Both lines together" }], a: 2, why: { e: `With line 1 alone, ${THE[f]} would be there twice. With line 2 alone, ${THE[f + 1]} would take the place of ${THE[f]}. He needs the right paper and a fixed place.`, c: `With line 1 alone, ${DAY[f]} would be in the table twice. With line 2 alone, the orders of ${DAY[f + 1]} would replace those of ${DAY[f]}. The task must read and write the day of its run.` } }
          : { q: { e: `${Up(and(extra))}. What would have helped?`, c: `The orders of ${list(J.twice, DAY)} are in the table more than once. What would have helped?` }, opts: [{ e: "Line 1: today's paper", c: "Line 1: orders[today]" }, { e: "Line 2: a box for each day", c: "Line 2: table[ds] = rows" }, { e: "Only an Oskar who never forgets a tick", c: "Only a system that never loses a record" }], a: 1, why: { e: "With a box for each day, the second picture takes the place of the first. Then doing a slip twice does no harm.", c: "With a place for each day, the second run replaces what the first one wrote. Then a repeated run does no harm." } };
      add(null, st, J.right ? quiet ? `All slips are ticked, and the story is right: six pictures, each one once. But nothing has gone wrong this week.` : `All slips are ticked, and the story is right: six pictures, each one once. The accidents have done no harm.`
        : `All slips are ticked, but the story is wrong. ${extra.length ? Up(and(extra)) + "." : ""}${extra.length && gone ? " " : ""}${gone ? Up(gone) + "." : ""}`,
        J.right ? `All runs are recorded as done, and the table has each day once, ${ROWS.reduce((a, b) => a + b, 0)} orders in all. ${quiet ? "But nothing has failed this week." : "The failures have done no harm."}` : `All runs are recorded as done, and the table is wrong: ${W.album.reduce((a, d) => a + ROWS[d], 0)} orders instead of ${ROWS.reduce((a, b) => a + b, 0)}. ${J.miss.length ? `${list(J.miss, DAY)} ${many(J.miss) ? "are" : "is"} missing. ` : ""}${J.twice.length ? `${and(J.twice.map(d => `${DAY[d]} is there ${TIMES[J.n(d)]}`))}.` : ""}`, Q);
      return box ? Object.fromEntries(W.album.map((d, s) => [DAY[s], ROWS[d]])) : W.album.map(d => ROWS[d]);
    },
    draw(s, { inp, code }) {
      const { ill, forgot, write } = inp, W = week(inp), box = write === "box", n = Math.max(6, W.album.length), X = i => 35 + 58 * i, gap = Math.min(58, 350 / n), P = i => 180 + (i - (n - 1) / 2) * gap, pw = Math.min(40, gap - 4), nodes = [], edges = [], J = s.end ? judge(W.album) : null, u = s.cur;
      // four rows: the days, the newspapers, the slips, the album
      for (let d = 0; d < 6; d++) {
        const ahead = s.phase === "week" && d > s.day, z = s.slips[d], cls = u && u.from === d ? "on" : J && J.miss.includes(d) ? "bad" : ahead ? "dim" : "";
        nodes.push({ k: "day" + d, x: X(d), y: 18, box: true, bw: 52, v: DAY[d], sub: ill.includes(DAY[d]) ? code ? "no run" : "ill" : forgot.includes(DAY[d]) ? code ? "not saved" : "no tick" : "", tap: d < 5 ? "d" + d : null, lbl: code ? `${LONG[d]}: change what happens to its run` : `${LONG[d]}: change what happens to Oskar`, cls: d === s.day ? "on" : "" });
        nodes.push({ k: "p" + d, x: X(d), y: 78, ...(code ? { box: true, bw: 44 } : { pic: PIC[d], pw: 40 }), v: code ? ROWS[d] : "", cls });
        nodes.push({ k: "s" + d, x: X(d), y: 146, box: true, bw: 54, v: (code ? "ds: " : "for ") + DAY[d], cls: u && u.s === d ? "on" : z === "done" ? "ok" : z === "open" ? "wait" : ahead ? "dim" : "" });
      }
      for (let i = 0; i < n; i++) {
        const v = s.album[i], has = v !== undefined && v !== null, wrong = J && has && (box ? v !== i : s.album.indexOf(v) < i || s.album.slice(0, i).some(x => x > v)), cls = J ? wrong ? "bad" : has ? "ok" : "dim" : u && u.place === i ? "on" : has ? "seen" : "dim";
        nodes.push({ k: "a" + i, x: P(i), y: 214, ...(code ? { box: true, bw: pw + 2, v: has ? ROWS[v] : "", sub: box ? DAY[i] : i } : { pic: has ? PIC[v] : "frame", pw, v: box ? DAY[i] : i + 1 }), cls });
      }
      if (u) { nodes.push({ k: "f1", x: X(u.from), y: 101, hide: true }, { k: "t1", x: X(u.s), y: 127, hide: true }, { k: "f2", x: X(u.s), y: 166, hide: true }, { k: "t2", x: P(u.place), y: 214 - (code ? 17 : pw / 2) - 2, hide: true }); edges.push({ k: "e1", a: "f1", b: "t1", dir: true, cls: "on" }, { k: "e2", a: "f2", b: "t2", dir: true, cls: "on" }); }
      const L1 = inp.use === "today" ? { e: "1. Cut the picture out of today's paper.", c: "rows = orders[today]" } : { e: "1. Cut the picture out of the paper from the day on the slip.", c: "rows = orders[ds]" }, L2 = box ? { e: "2. Glue it in the box for that day. Take off what's there.", c: "table[ds] = rows" } : { e: "2. Glue it in the next free place.", c: "table.append(rows)" };
      if (box && inp.use === "today") L2.e = "2. Glue it in the box for the day on the slip. Take off what's there.";
      return [
        { t: "graph", k: "hall", h: 256, mw: 480, can: code ? "Press a day, or a line of the task" : "Press a day, or a line of the note", cap: code ? "The days, orders, the runs, the table" : "The days, the papers, the slips, the album", alt: code ? "The orders of each day, the runs, and the table" : "The newspaper of each day, the slips, and the album", nodes, edges },
        { t: "lines", k: "note", prose: !code, cap: code ? "The task" : "Your note for Oskar", items: [{ k: "use", v: code ? L1.c : L1.e, tap: "use", lbl: code ? "Change what the task reads" : "Change line 1" }, { k: "write", v: code ? L2.c : L2.e, tap: "write", lbl: code ? "Change how the task writes" : "Change line 2" }] },
        { t: "table", k: "log", more: true, cap: code ? "The log of all runs" : "What Oskar has done", cols: code ? ["ds", "today", "read", "wrote"] : ["Slip", "Done on", "Paper", "Place"], empty: code ? "no run yet" : "nothing yet", rows: W.log.filter(x => s.end || x.t < s.day || x.t === s.day && u && W.log.indexOf(x) <= W.log.findIndex(y => y.t === s.day && y.s === u.s)).map((x, i) => ({ k: i, cells: [DAY[x.s], DAY[x.t], DAY[x.from], box ? DAY[x.place] : x.place + (code ? 0 : 1)], cls: x.from !== x.s ? "bad" : "" })) },
      ];
    },
    tap(k, s, inp) {
      if (k === "use") inp.use = inp.use === "today" ? "slip" : "today"; else if (k === "write") inp.write = inp.write === "next" ? "box" : "next";
      else { const d = DAY[+k.slice(1)], out = L => L.filter(x => x !== d), sorted = L => DAY.filter(x => L.includes(x)); if (inp.ill.includes(d)) { inp.ill = out(inp.ill); if (inp.forgot.length < 2) inp.forgot = sorted([...inp.forgot, d]); } else if (inp.forgot.includes(d)) inp.forgot = out(inp.forgot); else inp.ill = sorted([...inp.ill, d]); }
      return { inp };
    },
    goals: [
      { n: { e: "He is ill for two days and forgets a tick, and still the story is right", c: "Two days without a run, one run not recorded, and still the table is right" }, ok: x => x.end && x.inp.ill.length >= 2 && x.inp.forgot.length >= 1 && judge(week(x.inp).album).right, by: { inp: made("slip", "box", ["Tue", "Wed"], ["Fri"]) } },
      { n: { e: "Keep line 2 as it was (next free place), and get the story right although he's ill for two days", c: "Keep line 2 as it was (append), and get the table right although nothing runs on two days" }, ok: x => x.end && x.inp.write === "next" && x.inp.ill.length >= 2 && judge(week(x.inp).album).right, by: { inp: made("slip", "next", ["Tue", "Wed"], []) } },
      { n: { e: "With a single accident, make him replace a picture that was right", c: "With a single failure, make a run replace a value that was right" }, ok: x => x.end && x.inp.ill.length + x.inp.forgot.length === 1 && week(x.inp).log.some(y => y.old !== null && y.old === y.place && y.from !== y.place && x.inp.write === "box"), by: { inp: made("today", "box", [], ["Fri"]) } },
    ],
    think: ["Ask of every job: what happens if it runs three days late? What happens if it runs twice?", "Every run is <b>for</b> a day. Give it that day, and let it never look at the clock to choose its data.", "Replace the part that belongs to the run, don't add to it. Then a repetition does no harm.", "Keep the raw data of every day. A late run can only load what is still there."],
    life: ["\"Water the flowers today\" on a note that was found three days later: which day does it mean?", "A box for pills with a place for each day shows you at once what has been taken, and what hasn't.", "You were ill for a week. \"Do today's homework\" doesn't help you to catch up. A list with a date for each task does."],
    map: [["A slip with the name of a day", "A run and its logical date, <code>ds</code>"], ["Your note with the two lines", "The task: the code that every run executes"], ["The pile of old newspapers", "The source data of every day, which is kept"], ["Oskar is ill, and slips stay on the table", "Runs that are missed"], ["He does the open slips later", "Catchup, or a backfill"], ["He forgets the tick and does it again", "A task that ran, but wasn't recorded, is started again"], ["A box for each day, the new picture replaces the old one", "Overwriting a partition: idempotent"], ["The next free place", "Append: every new run adds rows"]],
    limit: "Oskar would soon notice that he has three owls. A program doesn't. Here an open slip always waits for the next day. Airflow can start a failed task again after a few minutes, if you set retries. Whether missed runs are made up for is a setting, too (catchup), and the runs of several days can go on at the same time. Many daily runs start only when their day is over: the run for Monday then starts early on Tuesday. The numbers of orders are invented.",
    pre: "",
    py: ({ ill, forgot }) => `week(${JSON.stringify(ill)}, ${JSON.stringify(forgot)})
RESULT = table`,
  });
})();
// ==== data.quality ====
// What happens to a row that fails a check: added anyway, thrown away, or put aside and named in the report. A village adds up its wood from notes, some of them strange.
(() => {
  const HOUSES = ["Ada", "Ben", "Cora", "Dan", "Eva", "Hugo"], MOST = 12, STATES = ["ok", "empty", "twice", "slip", "wrong"], RULES = ["load", "drop", "quarantine"];
  const co = t => `<code>${t}</code>`, sum = L => L.reduce((a, b) => a + b, 0), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const num = n => ["no", "one", "two", "three", "four", "five", "six", "seven", "eight"][n] || String(n), notesN = n => `${num(n)} ${n === 1 ? "note" : "notes"}`, are = n => n > 1 ? "are" : "is", bk = n => `${n} ${n === 1 ? "basket" : "baskets"}`, up = t => t[0].toUpperCase() + t.slice(1);
  // what a house writes: the true number, nothing, a zero too many (two after a 1), or a number that is wrong but possible
  const writes = (r, h) => h === "empty" ? null : h === "slip" ? (r === 1 ? 100 : r * 10) : h !== "wrong" ? r : r > MOST ? MOST : r + 3 <= MOST ? r + 3 : r - 3;
  const notesOf = ({ wood, how }) => { const L = wood.map((r, i) => ({ k: i + "a", i, house: HOUSES[i], v: writes(r, how[i]), wrong: how[i] === "wrong" })); return L.concat(L.filter(n => how[n.i] === "twice").map(n => ({ ...n, k: n.i + "b", copy: true }))); };
  // the same three functions as in the code
  const check = (n, seen) => n.sure ? null : n.v === null ? "empty" : seen.includes(n.house) ? "twice" : n.v > MOST ? "huge" : null;
  const report = (notes, rule) => { let total = 0; const seen = [], ask = [], rows = notes.map(n => { const why = check(n, seen), put = !why || rule === "load"; seen.push(n.house); if (put) total += n.v || 0; else if (rule === "quarantine") ask.push([n.house, why]); return { ...n, why, put }; }); return { total, ask, rows }; };
  const decide = (R, need) => R.total >= need ? "keep the tree" : R.ask.length ? "ask first" : "cut the tree";
  // somebody asks: an empty or a very big number is corrected or confirmed, a copy is taken away
  const answered = (R, wood) => R.rows.filter(n => n.why !== "twice").map(n => n.why ? { ...n, v: wood[n.i], sure: true } : n);
  // why the number on the board isn't the wood in the sheds
  function gaps(R, { wood, how }) {
    const got = i => sum(R.rows.filter(n => n.i === i && n.put).map(n => n.v || 0)), open = i => R.ask.some(a => a[0] === HOUSES[i]), G = { lost: [], twice: [], wrong: [], open: [] };
    wood.forEach((r, i) => { const v = got(i); if (v === r) return; (/wrong|slip/.test(how[i]) && v ? G.wrong : v > r ? G.twice : open(i) ? G.open : G.lost).push(i); });
    return G;
  }
  const own = (L, f = "") => and(L.map(i => HOUSES[i] + "'s" + (f ? " " + f(i) : "")));

  PLAY({
    id: "data.quality",
    name: x => ({ e: sum(x.wood) >= x.need && decide(report(notesOf(x), x.rule), x.need) === "cut the tree" ? "There was enough wood. Why is the old tree gone?" : "Can the village trust the number on the board?", c: "A row fails a check: load it, drop it or quarantine it?" }),
    story: { e: "Snow will close the road until spring. Each house writes down its wood. If it's too little, the old tree is cut down.", c: "Three checks look at every row of " + co("notes") + ". One setting decides what happens to a row that fails." },
    task: { e: "Press Next: what happens to strange notes, and to the tree? Then choose another rule for them.", c: "Press Next: what happens to rows that fail a check? Then choose another value for ON_STRANGE." },
    press: { e: "Press a rule to choose it. Press a note: its house writes nothing, two notes, or a wrong number.", c: "Press a rule to set ON_STRANGE. Press a note to make it None, a duplicate, or wrong." },
    watch: { e: "The board: what does it say about the notes that aren't in the sum?", c: "The report: what does it say about the rows that aren't in <code>total</code>?" },
    got: { e: "Behind a strange note there may be real wood. If you throw the note away, the sum looks complete, and nobody asks. So put it aside, write down why, and say on the board that something is open.", c: "A row that fails a check may still stand for something real. If you drop it, <code>total</code> looks complete, and nobody asks. So keep it with the reason, and let the report say what is open." },
    quiz: { q: "A weather station sends 41 °C. It has never been that hot there, so a program deletes the value. What can go wrong?",
      opts: ["The hottest day ever is lost, and nobody notices", "Nothing: a value like that is always a mistake", "Nothing: one value in thousands doesn't matter"], a: 0,
      why: "It may be a mistake, or the most important value of the year. A program can't tell which. So it should put the value aside, say so, and let somebody look." },
    start: { rule: "drop", need: 50, wood: [6, 7, 9, 8, 5, 24], how: ["ok", "ok", "empty", "twice", "ok", "ok"] },
    inputs: [
      { k: "rule", n: { e: "A strange note", c: "ON_STRANGE" }, t: "pick", opts: [["load", { e: "Add it anyway", c: "load" }], ["drop", { e: "Throw it away", c: "drop" }], ["quarantine", { e: "Put it aside", c: "quarantine" }]] },
      { k: "need", n: { e: "Baskets needed for the winter", c: "NEEDED" }, t: "range", min: 20, max: 80, step: 5 },
      { k: "wood", n: { e: "What the six houses really have", c: "The real baskets (no program sees them)" }, t: "list" },
    ],
    check: ({ wood }) => Array.isArray(wood) && wood.length === 6 && wood.every(v => Number.isInteger(v) && v >= 0 && v <= 40) ? "" : "Give six whole numbers from 0 to 40, one for each house.",
    tries: [
      { n: { e: "Put strange notes aside", c: "quarantine" }, inp: { rule: "quarantine", need: 50, wood: [6, 7, 9, 8, 5, 24], how: ["ok", "ok", "empty", "twice", "ok", "ok"] } },
      { n: { e: "Add them all anyway", c: "load" }, inp: { rule: "load", need: 50, wood: [6, 7, 9, 8, 5, 24], how: ["ok", "ok", "empty", "twice", "ok", "ok"] } },
      { n: { e: "Two houses hand it in twice", c: "Two duplicates, loaded" }, inp: { rule: "load", need: 50, wood: [6, 7, 9, 8, 5, 6], how: ["ok", "ok", "twice", "twice", "ok", "ok"] } },
    ],
    random(r) {
      const pick = L => L[Math.floor(r() * L.length)], wood = HOUSES.map(() => 3 + Math.floor(r() * 9)), how = HOUSES.map(() => "ok"), some = HOUSES.map((_, i) => i).sort((a, b) => ((a * 7 + 3) % 6) - ((b * 7 + 3) % 6)), at = Math.floor(r() * 6), I = k => some[(at + k) % 6];
      how[I(0)] = "empty"; how[I(1)] = pick(["twice", "twice", "ok"]); how[I(2)] = pick(["ok", "ok", "wrong", "twice"]); if (r() < .6) wood[I(3)] = 14 + Math.floor(r() * 12); else how[I(3)] = "slip";
      return { rule: pick(["drop", "drop", "load", "quarantine", "quarantine"]), need: Math.max(20, Math.min(80, 5 * Math.round(sum(wood) * pick([.8, .9, 1.15]) / 5))), wood, how };
    },
    hint: { e: "Press a rule or a note in the picture, or change the numbers here. A shed holds 12 baskets, but somebody can have a barn, too.", c: "Press a rule or a note in the picture, or change the numbers here. A value over <code>MOST</code> can still be true." },
    code: ({ rule, need }) => `NEEDED, MOST = ${need}, ${MOST}
ON_STRANGE = "${rule}"  # or ${RULES.filter(x => x !== rule).map(x => `"${x}"`).join(", ")}

def check(note, seen):
    if note.get("confirmed"): return None
    if note["baskets"] is None: return "empty"
    if note["house"] in seen: return "twice"
    if note["baskets"] > MOST: return "huge"

def make_report(notes):
    total, to_ask, seen = 0, [], set()
    for note in notes:
        reason = check(note, seen)
        seen.add(note["house"])
        if reason is None or ON_STRANGE == "load":
            total += note["baskets"] or 0
        elif ON_STRANGE == "quarantine":
            to_ask.append((note["house"], reason))
    return {"total": total, "to_ask": to_ask}

def decide(report):
    if report["total"] >= NEEDED: return "keep the tree"
    if report["to_ask"]: return "ask first"
    return "cut the tree"`,
    run(inp, add) {
      const { rule, need, wood, how } = inp, real = sum(wood), notes = notesOf(inp), R1 = report(notes, rule), d1 = decide(R1, need), k = R1.rows.filter(n => n.why).length, out = R1.rows.filter(n => !n.put).length;
      const s = { rows: R1.rows.map(n => ({ k: n.k, i: n.i, v: n.v, at: "row", why: "" })), total: 0, now: [], board: null, tree: "", real: false, asked: false };
      const row = n => s.rows.find(x => x.k === n.k), seenKind = {}, asked = {}, once = (key, q) => asked[key] ? null : (asked[key] = 1, q);
      add(null, s, `Tonight you add up the notes for the board in the square. About each one you ask: is there a number, is it the first note from this house, and can it be true? A shed holds ${MOST} baskets.`,
        `Tonight ${co("make_report")} reads the ${notes.length} rows of ${co("notes")}. For each row, ${co("check")} asks three things: is there a value, is the house new in ${co("seen")}, and is the value at most ${co("MOST")}?`);
      let first = true;
      for (let j = 0; j < R1.rows.length;) {
        const n = R1.rows[j];
        // notes with nothing strange: up to three in one step
        if (!n.why) {
          const G = []; while (j < R1.rows.length && !R1.rows[j].why && G.length < 3) G.push(R1.rows[j++]);
          for (const g of G) { Object.assign(row(g), { at: "sum" }); s.total += g.v; } s.now = G.map(g => g.k);
          const W = G.find(g => how[g.i] === "wrong"), Z = G.find(g => g.v === 0), who = and(G.map(g => g.house)), one = G.length === 1;
          const extra = W ? { e: ` ${W.house} really has ${wood[W.i]}, but ${W.v} is possible, too. So nothing shows that it's wrong.`, c: ` ${W.house} really has ${wood[W.i]}, but ${W.v} is a possible value. No check can see that it's wrong.` } : Z ? { e: ` A 0 is a number, too: ${Z.house} has no wood.`, c: ` 0 is a value, too, and not the same as ${co("None")}.` } : { e: "", c: "" };
          add([12, 13, 14, 15, 16], s, (first ? `${and(G.map(g => g.house + "'s"))} ${one ? "note passes" : "notes pass"}: a number, a first note, and it can be true. Nothing is strange here, so ${one ? "it goes" : "they go"} into the sum.` : `${who} ${one ? "passes" : "pass"} all three questions, so ${one ? "this number goes" : "these numbers go"} into the sum.`) + extra.e,
            (first ? `${co("check")} finds nothing strange about ${who} and returns ${co("None")}. So ${co("reason")} is None, and ${one ? "the value is" : "the values are"} added to ${co("total")}.` : `${who}: ${co("reason")} is None, so ${one ? "the value is" : "the values are"} added to ${co("total")}.`) + extra.c);
          first = false; continue;
        }
        // a strange note: what happens depends on the rule
        j++; const x = row(n), H = n.house, again = seenKind[n.why]; seenKind[n.why] = true; s.now = [n.k]; x.why = n.why; x.at = n.put ? "sum" : "out"; if (n.put) s.total += n.v || 0;
        const L = [12, 13, { empty: 6, twice: 7, huge: 8 }[n.why], 14, 15, ...(rule === "load" ? [16] : rule === "drop" ? [17] : [17, 18])];
        if (n.why === "empty") {
          if (rule === "drop") add(L, s, again ? `${H}'s note is empty, too, and goes into the bin. One more house is missing from the sum, and the sum doesn't show it.` : `There's no number on ${H}'s note, and you can't add up an empty note. So it goes into the bin, and from now on nobody thinks of ${H}'s wood.`,
            again ? `${H}: ${co('"empty"')} again, and the row is dropped. That's one more house that isn't in ${co("total")}.` : `${co("reason")} is ${co('"empty"')}, and with ${co('"drop"')} no branch runs. The row is gone: no error, no trace.`,
            once("empty", { q: { e: `${H}'s note has no number, and you throw it away. What kind of sum do you get?`, c: `This row has no value, and it's dropped. How good is total now?` }, opts: [{ e: "One that looks fine, but a house is missing", c: "It looks fine, but a house is missing" }, { e: "A clean one, because the bad note is gone", c: "It's clean, because the bad row is gone" }], a: 0, why: { e: "The note is gone, but the house isn't. And the sum looks just as good as a complete one.", c: "The row is gone, but what it stood for is still there. The number looks as good as a complete one." } }));
          else if (rule === "load") add(L, s, again ? `${H}'s note is empty, too. One more house counts as 0 baskets, and the sum still looks fine.` : `An empty note adds nothing. So ${H}'s wood counts as 0 baskets, and the sum doesn't show that a number is missing.`,
            again ? `${H}: ${co("None or 0")} is 0 again. One more missing value counts as 0.` : `${co("None or 0")} is 0, so the row counts as 0. In SQL it's much the same: ${co("SUM")} skips a NULL without an error.`,
            wood[n.i] ? once("empty", { q: { e: `There's no number on ${H}'s note, and you add it anyway. What happens to the sum?`, c: `baskets is None, and the row is loaded anyway. What happens to total?` }, opts: [{ e: "It can't be worked out any more", c: "The program stops with an error" }, { e: "It stays right: no number means no wood", c: "It stays right: no value means no wood" }, { e: "This wood counts as 0, and nothing shows it", c: "This row counts as 0, and nothing shows it" }], a: 2, why: { e: "An empty note adds nothing. You see no mistake and no question mark, only a smaller number.", c: `${co("or 0")} turns the missing value into 0. There is no error, only a smaller number.` } }) : null);
          else add(L, s, again ? `${H}'s note is empty, too, so it goes to the others with a reason next to it. That's one more house to ask.` : `No number, but the note still tells you something: ${H}'s wood isn't in the sum yet. So you put it aside and write down why.`,
            again ? `${H}: ${co('"empty"')} again, so ${co("to_ask")} gets one more row with its reason.` : `${co("reason")} is ${co('"empty"')}, so the row goes into ${co("to_ask")} together with the reason. ${co("total")} stays as it is, and nothing is lost.`,
            once("empty", { q: { e: `There's no number on ${H}'s note. Is it still worth anything?`, c: `This row has no value. Is it worth keeping?` }, opts: [{ e: "Yes: it shows whose number is missing", c: "Yes: it shows whose value is missing" }, { e: "No: a note without a number says nothing", c: "No: a row without a value says nothing" }], a: 0, why: { e: "An empty note isn't nothing. It names a house, and that's where you can ask.", c: "The row still names a house. So you know that something is missing, and whom to ask." } }));
        } else if (n.why === "huge") {
          const q = once("huge", { q: { e: `${H} writes ${n.v}, but a shed holds ${MOST}. What do you know now?`, c: `${H}'s value is ${n.v}, and MOST is ${MOST}. What do you know now?` }, opts: [{ e: "It's a mistake: a shed can't hold that much", c: "It's wrong: the value is over the limit" }, { e: "It's strange, but it may still be true", c: "It's unusual, but it may still be true" }], a: 1, why: { e: `It may be a mistake in writing. Or there may be more wood somewhere else. Only ${H} can say which.`, c: "A check finds values that are unusual, not values that are wrong. Only the source can say which it is." } });
          if (rule === "drop") add(L, s, again ? `${n.v} is more than a shed can hold, too, so this note goes into the bin as well. Nobody asks ${H}, either.` : `More than a shed can hold: that must be a mistake, you think, and throw it away. But you don't know it, and you haven't asked.`,
            again ? `${n.v} is over ${co("MOST")}, too, so ${H}'s row is dropped as well.` : `${n.v} is over ${co("MOST")}, so ${co("reason")} is ${co('"huge"')} and the row is dropped. Nobody has asked whether the value is true.`, q);
          else if (rule === "load") add(L, s, again ? `${n.v} is more than a shed can hold, too, and you add it all the same. One more big number in the sum that is only a hope.` : `More than a shed can hold. You add it anyway and hope that it's true. If it's a mistake in writing, the whole sum is worthless.`,
            again ? `${n.v} is over ${co("MOST")}, too, and it's added all the same.` : `${co("reason")} is ${co('"huge"')}, but with ${co('"load"')} the value is added all the same. One wrong value of this size is enough to spoil ${co("total")}.`);
          else add(L, s, again ? `${n.v} is more than a shed can hold, too. Only ${H} knows if it's true, so this note waits as well.` : `More than a shed can hold. It may be a mistake in writing, or it may be true. You can't know, so you put the note aside.`,
            again ? `${n.v} is over ${co("MOST")}, too, so ${H}'s row waits in ${co("to_ask")} as well.` : `${co("reason")} is ${co('"huge"')}. The value may be wrong or true, so the row waits in ${co("to_ask")} until somebody has looked.`, q);
        } else {
          const lost = !R1.rows.find(q => q.i === n.i && !q.copy).put;   // the first note of this house isn't in the sum either
          if (rule === "drop") add(L, s, lost ? `${H}'s first note is in the bin already, and the second one follows. Two notes about this wood, and none of it is in the sum.` : `${H}'s ${n.v} ${are(n.v)} in the sum already, so the second note goes into the bin. That does no harm, if it's really just a copy.`,
            lost ? `${co("seen")} also remembers houses whose first row was dropped. So this one is ${co('"twice"')} and is dropped, too: now nothing of ${H} is left.` : `${H} is already in ${co("seen")}, so ${co("reason")} is ${co('"twice"')} and the row is dropped. That's fine for an exact copy, and only then.`);
          else if (rule === "load") add(L, s, !n.v ? `A second note from ${H}. It says 0 again, so this time it does no harm.` : again ? `${H}'s ${n.v} ${are(n.v)} in the sum twice now, too. You saw that it was a second note, and you added it all the same.` : `Now ${H}'s ${n.v} ${are(n.v)} in the sum twice. But a second note doesn't put more wood into the shed.`,
            !n.v ? `${H} is already in ${co("seen")}, and the 0 is added again. This time that changes nothing.` : again ? `${H} is in ${co("seen")}, too, and the ${n.v} ${are(n.v)} added again.` : `${H} is already in ${co("seen")}, but with ${co('"load"')} the ${n.v} ${are(n.v)} added again: ${bk(n.v)} that ${n.v > 1 ? "don't" : "doesn't"} exist.`,
            !n.v ? null : once("twice", { q: { e: `Another note: ${H}, ${bk(n.v)}. Is anything wrong with it?`, c: `The next row: ${H}, ${n.v}. Is anything wrong with it?` }, opts: [{ e: "No: a name, and a number that can be true", c: "No: a name and a possible value" }, { e: `Yes: ${H}'s wood is in the sum already`, c: `Yes: ${H} is in total already` }], a: 1, why: { e: "By itself it's a perfect note. You only see the mistake when you compare it with the notes before it.", c: "The row by itself is fine. To find a duplicate, a check has to compare it with the other rows." } }));
          else add(L, s, lost ? `${H}'s second note says the same as the first one. That doesn't make it true, so it has to wait, too.` : again ? `A second note from ${H}, too. It waits with the others until somebody has asked.` : `Another note from ${H}. Is it a copy, or has ${H} found more wood? You can't tell, so you put it aside${s.rows.filter(r => r.at === "out").length > 1 ? ", too" : ""}.`,
            lost ? `${H} is in ${co("seen")}, although the first row is still waiting. So this one waits as ${co('"twice"')}: two equal rows don't prove a value.` : again ? `${H} is in ${co("seen")}, too, so this row waits as well.` : `${H} is already in ${co("seen")}, so this row waits with the reason ${co('"twice"')}. It may be a copy, or a new value.`);
        }
      }
      // the board, and what the village does with it
      const T1 = R1.total, open = R1.ask.length; s.now = ["board"]; s.board = { total: T1, ask: open };
      add([19], s, open ? `You write two things on the board: the sum, and that ${notesN(open)} still ${open === 1 ? "has" : "have"} to be asked about. You'll be asleep when the village reads it, so the board has to say it for you.`
        : out ? `You write ${T1} on the board and go to bed. It looks like any other sum. You'll be asleep when the village reads it, and nothing on it says that ${notesN(out)} ${out === 1 ? "is" : "are"} in the bin.`
          : k ? `You write ${T1} on the board and go to bed. It looks like any other sum. You'll be asleep when the village reads it, and nothing on it says that ${notesN(k)} ${k === 1 ? "was" : "were"} strange.`
            : `You write ${T1} on the board and go to bed. No note was strange.${how.includes("wrong") ? " But that doesn't prove that they're all right." : ""}`,
        open ? `The report has two parts: ${co("total")}, and the ${open} ${open === 1 ? "row" : "rows"} in ${co("to_ask")} that ${open === 1 ? "isn't" : "aren't"} in it. Tomorrow's readers can't see ${co("notes")}, so the report has to say it.`
          : out ? `The report says ${T1}, and ${co("to_ask")} is empty. It looks exactly like the report of a night without any problem.`
            : k ? `The report says ${T1}, and ${co("to_ask")} is empty. The ${k === 1 ? "strange row is" : `${k} strange rows are`} in ${co("total")}, and nobody is told.`
              : `The report says ${T1}. No row failed a check.${how.includes("wrong") ? " That doesn't prove that every value is right." : ""}`);
      const cut = { e: "Cut down the tree", c: "cut the tree" };
      s.now = ["tree"]; s.tree = d1;
      const qDay = d1 === "ask first" ? { q: { e: `It's morning. The board says ${T1}, and that ${notesN(open)} ${open === 1 ? "is" : "are"} open. ${need} are needed. What does the village do?`, c: `total is ${T1}, NEEDED is ${need}, and to_ask has ${open} ${open === 1 ? "row" : "rows"}. What does decide return?` }, opts: [cut, { e: "Ask before they decide", c: "ask first" }], a: 1, why: { e: `The board tells them that ${T1} isn't the end. One more line on it, and the saw has to wait.`, c: "The report says that it isn't complete. So whoever reads it can wait before doing something that can't be undone." } }
        : d1 === "cut the tree" && out ? { q: { e: `It's morning. The board says ${T1}, and ${need} are needed. What does the village do?`, c: `total is ${T1}, NEEDED is ${need}, and to_ask is empty. What does decide return?` }, opts: [cut, { e: "Ask if a note is missing", c: "ask first" }], a: 0, why: { e: "Why should they ask? A sum with nothing next to it looks complete.", c: "Nothing in the report says that rows are missing. So nobody has a reason to ask." } } : null;
      add(d1 === "keep the tree" ? [22] : d1 === "ask first" ? [22, 23] : [22, 23, 24], s,
        d1 === "keep the tree" ? open ? `${T1} baskets are in the sum already, and ${need} are needed. That's enough, whatever the open ${open === 1 ? "note says" : "notes say"}. So the tree stays.` : `The board says ${T1}, and ${need} are needed. That's enough, so nobody asks any questions and the tree stays.`
          : d1 === "ask first" ? `${T1} would be too little. But the board says that ${notesN(open)} ${are(open)} still open. So the saw has to wait, and they go from door to door first.`
            : `${T1} is less than ${need}${out ? ", and the board says nothing about missing notes" : ""}. So they get the saw, and the old tree falls.`,
        d1 === "keep the tree" ? `${co("total")} is at least ${co("NEEDED")}, so ${co("decide")} says keep.${open ? ` The ${open === 1 ? "open row" : "open rows"} can wait: more wood wouldn't change the answer.` : " Nobody asks how the number was made."}`
          : d1 === "ask first" ? `${co("total")} is too small, but ${co("to_ask")} isn't empty. So whoever uses the report waits, and asks the houses first.`
            : `${co("total")} is below ${co("NEEDED")}, and ${co("to_ask")} is empty. So nothing speaks against cutting the tree. That can't be undone.`, qDay);
      let R2 = R1, d2 = d1;
      if (d1 === "ask first") {
        const fixed = answered(R1, wood), of = w => R1.rows.filter(n => n.why === w).map(n => n.i), E = of("empty"), B = of("huge").filter(i => how[i] !== "slip"), Z = of("huge").filter(i => how[i] === "slip"), D = of("twice"), F = E.length + B.length + Z.length;
        R2 = report(fixed, rule); d2 = decide(R2, need); s.asked = true;
        for (const n of R1.rows) if (n.why) Object.assign(row(n), n.why === "twice" ? { at: "copy" } : { at: "sum", v: wood[n.i], sure: true }); s.total = R2.total; s.board = { total: R2.total, ask: 0 }; s.tree = d2; s.now = [];
        const E1 = E.filter(i => wood[i]), E0 = E.filter(i => !wood[i]);
        const says = [E1.length && `${and(E1.map(i => HOUSES[i]))} forgot to write down ${and(E1.map(i => String(wood[i])))}.`, E0.length && `${and(E0.map(i => HOUSES[i]))} wrote nothing because there's no wood.`, ...Z.map(i => `${HOUSES[i]} wrote ${writes(wood[i], "slip")} and meant ${wood[i]}.`), B.length && `${and(B.map(i => HOUSES[i]))} really ${B.length > 1 ? "have" : "has"} ${and(B.map(i => String(wood[i])))}: ${B.length > 1 ? "they have barns" : "there's a barn"}, too.`, D.length && `${own(D)} second ${D.length > 1 ? "notes are copies" : "note is a copy"}.`].filter(Boolean).join(" ");
        add([11, 12, 13, 5, 14, 15, 16, 19, ...(d2 === "keep the tree" ? [22] : [22, 23, 24])], s, `${says} You correct the notes and add them up again: ${R2.total}. ${d2 === "keep the tree" ? "The tree stays." : "It's still too little, so the tree has to go. But now no note is open any more."}`,
          `Somebody asks the houses. ${[F ? `Now ${F === 1 ? "that row has" : "those rows have"} the right value and ${F === 1 ? "is" : "are"} marked ${co("confirmed")}` : "", D.length ? `${F ? "the" : "The"} ${D.length > 1 ? "copies are" : "copy is"} deleted` : ""].filter(Boolean).join(", and ")}. ${co("make_report")} runs again and says ${R2.total}, so ${co("decide")} says ${d2 === "keep the tree" ? "keep" : "cut"}.`);
      }
      // what was really in the sheds, and why the board said something else
      const T = R2.total, G = gaps(R2, inp), bare = !G.lost.length && !G.twice.length && !G.wrong.length, right = T === real, kept = d2 === "keep the tree", enough = real >= need, bin = rule === "drop", left = R2.ask.length;
      s.now = []; s.real = true;
      const wrongE = G.wrong.length ? and(G.wrong.map(i => `${HOUSES[i]} wrote ${writes(wood[i], how[i])} instead of ${wood[i]}`)) + "." : "", wrongC = G.wrong.length ? `${own(G.wrong)} ${G.wrong.length > 1 ? "values were" : "value was"} wrong${G.wrong.every(i => how[i] === "wrong") ? ", and no check could see it" : ""}.` : "";
      const barn = G.lost.filter(i => bin && wood[i] > MOST && writes(wood[i], how[i]) === wood[i]);   // a big number that was true, and is in the bin
      const gapE = [G.lost.length && (bin ? `You threw away ${own(G.lost)} ${G.lost.length > 1 ? "notes" : "note"}, but not the wood${barn.length ? `, and ${own(barn, i => wood[i])} were true: ${barn.length > 1 ? "they have barns" : "there's a barn"}, too` : ""}.` : `${own(G.lost, i => bk(wood[i]))} counted as 0.`), G.twice.length && `${own(G.twice, i => wood[i])} ${G.twice.length > 1 || wood[G.twice[0]] > 1 ? "were" : "was"} counted twice.`, wrongE].filter(Boolean).join(" ");
      const gapC = [G.lost.length && (bin ? `${up(num(G.lost.length))} ${G.lost.length > 1 ? "houses are" : "house is"} missing from ${co("total")}, and there was no error.` : `${own(G.lost)} ${co("None")} counted as 0.`), G.twice.length && `${own(G.twice)} rows were added twice.`, wrongC].filter(Boolean).join(" ");
      // mistakes in opposite directions: they hide each other, nearly or in part
      const off = wood.map((r, i) => sum(R2.rows.filter(n => n.i === i && n.put).map(n => n.v || 0)) - r), over = sum(off.filter(x => x > 0)), under = -sum(off.filter(x => x < 0)), both = !left && over && under, near = Math.abs(over - under) * 3 <= Math.min(over, under);
      const more = off.filter(x => x).length > 2, hidE = !both ? "" : near ? ` ${more ? "The mistakes nearly hid each other" : "One mistake nearly hid the other"}. That was luck.` : more ? " In part, the mistakes hid each other." : " One mistake hid part of the other.", hidC = !both ? "" : near ? " The mistakes nearly cancel out." : " The mistakes partly cancel out.";
      const fine = "The wood lasts until spring, and the tree is still there.", odd = R1.rows.filter(n => n.why), many = odd.length > 1, copies = odd.every(n => n.why === "twice");
      const luckE = !odd.length ? "" : !bin ? ` ${many ? "The strange notes were" : "The strange note was"} all right this time, but that was luck.` : copies ? ` ${many ? "The notes in the bin were" : "The note in the bin was"} really just ${many ? "copies" : "a copy"}.` : ` The ${many ? "notes" : "note"} in the bin changed nothing this time, but that was luck.`;
      const luckC = !odd.length ? "No row was strange, and no value was wrong." : !bin ? `The strange ${many ? "rows were" : "row was"} all right this time, but that was luck.` : copies ? `The dropped ${many ? "rows were exact copies, so they" : "row was an exact copy, so it"} did no harm.` : `The dropped ${many ? "rows" : "row"} changed nothing this time, but that was luck.`;
      add(null, s, kept && enough ? left ? `${fine} There were ${bk(real)}. The board said ${T}, and that ${notesN(left)} ${left === 1 ? "was" : "were"} open, so everybody knew that the number could still change.${wrongE ? ` But nobody knew this: ${wrongE}` : ""}`
          : bare ? s.asked ? `The board said that something was open, so the village asked before it decided. Now the number is right: ${bk(real)}. ${fine}` : `${fine} The number on the board is right: ${bk(real)}.${luckE}`
            : right ? `${fine} The number is right, too, but only by luck, because the mistakes cancel out. ${gapE}` : `${fine} But the board was wrong: there were ${bk(real)}, not ${T}. ${gapE}${hidE}`
        : kept ? `In February the last basket is empty, and it's cold in every house. The board said ${T}, but there were only ${bk(real)}. ${gapE}`
          : enough ? `Later they look into every shed: there were ${bk(real)}, not ${T}. ${gapE} The tree is gone for nothing.`
            : bare ? `There were really only ${bk(real)}, so the tree had to go. That's sad, but the decision was right, because the number on the board was true.` : `There were really only ${bk(real)}, so the tree had to go. The decision was right, ${right ? "but the number was true only by luck." : `but the board was wrong: it said ${T}.`} ${gapE}`,
        kept && enough ? left ? `The real number is ${real}, and ${co("total")} is ${T}. ${co("to_ask")} says which ${left === 1 ? "row isn't" : "rows aren't"} in it${wrongC ? `. But it couldn't say this: ${wrongC}` : ", so nobody was misled."}`
          : bare ? `The real number is ${real}, and so is ${co("total")}. ${s.asked ? "The report named its gaps, so they were closed before anybody did something that can't be undone." : luckC}`
            : right ? `${co("total")} is right, but only because the mistakes cancel out. ${gapC}` : `The decision is right, but ${co("total")} isn't: ${T} instead of ${real}. ${gapC}${hidC}`
        : kept ? `${co("total")} was ${T}, but the real number is ${real}. ${gapC} There was never an error message.`
          : enough ? `${co("total")} was ${T}, but the real number is ${real}. ${gapC} ${!G.lost.length ? "Only somebody who looks into the sheds can find that." : bin ? "Comparing the number of rows with the source (reconciliation) would have shown the gap." : `${co("check")} had found ${co("None")}, but the report didn't say so.`}`
            : bare ? `The real number is ${real}, and so is ${co("total")}. It's too little, so ${co("decide")} was right.` : `The real number is ${real}, and ${co("total")} was ${T}. ${co("decide")} was right all the same, but only by luck. ${gapC}`);
      return [{ total: R1.total, to_ask: R1.ask }, d1, { total: R2.total, to_ask: R2.ask }, d2];
    },
    draw(s, { inp, code: C }) {
      const { rule, need, wood } = inp, real = sum(wood), n = s.rows.length, pitch = Math.min(50, 308 / (n - 1)), X = i => 173 + (i - (n - 1) / 2) * pitch, S = [], rect = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
      const small = (k, x, y, v) => S.push({ s: "dot", k, x, y: y + 5, r: .01, v }), oval = (x, y, a, b) => Array.from({ length: 24 }, (_, i) => [x + a * Math.cos(i * Math.PI / 12), y + b * Math.sin(i * Math.PI / 12)]), wooden = p => `color-mix(in srgb,var(--warn) ${p}%,var(--card));fill-opacity:1`;
      // the tray that belongs to the chosen rule, with the three rules as tabs on top of it
      const at = RULES.indexOf(rule), tab = i => [i * 117, i * 117 + 112], [a, b] = tab(at), T0 = 100, T1 = 167;
      S.push({ s: "text", k: "ask", x: 173, y: 55, v: C ? "A row fails a check. ON_STRANGE =" : "What do you do with a strange note?" });
      S.push({ s: "poly", k: "tray", cls: "seen", pts: [[a, T0], [0, T0], [0, T1], [346, T1], [346, T0], [b, T0]], open: true });
      RULES.forEach((r, i) => { const [x, z] = tab(i), on = i === at, name = C ? `"${r}"` : { load: "add anyway", drop: "throw away", quarantine: "put aside" }[r];
        S.push({ s: "poly", k: "r" + r, tap: "r" + r, lbl: `${C ? "ON_STRANGE = " + name : "A strange note: " + name}${on ? ", chosen" : ""}`, cls: on ? "on" : "", pts: rect(x, 66, z, on ? T0 : 96) }, { s: "circle", k: "d" + r, x: x + 13, y: 81, r: 4.5, cls: on ? "on" : "", fill: on ? "var(--ac)" : "var(--card)" }, { s: "text", k: "t" + r, x: (x + z) / 2 + 8, y: 81, v: name }); });
      if (!s.rows.some(r => r.at === "out" || r.at === "copy")) S.push({ s: "dot", k: "none", x: 173, y: 142, r: .01, v: C ? (s.asked ? "to_ask is empty again" : "no row is left out") : s.asked ? "all of them are clear now" : rule === "load" ? "no note is left out" : rule === "drop" ? "the bin is still empty" : "nothing here yet" });
      // the notes: in the row above when they count, in the tray when they don't
      s.rows.forEach((r, i) => {
        const x = X(i), y = r.at === "out" || r.at === "copy" ? 126 : 21, now = s.now.includes(r.k), H = HOUSES[r.i], cls = r.at === "row" ? "" : now ? "on" : r.at === "copy" ? "dim" : r.at === "out" ? (rule === "drop" ? "bad" : "wait") : r.sure ? "ok" : r.why ? "bad" : "seen";
        S.push({ s: "poly", k: "n" + r.k, x, y, tap: "n" + r.i + r.k[1], cls, lbl: `${H}'s ${r.k[1] === "b" ? "second " : ""}note: ${r.v === null ? "no number" : r.v}. Press to change it`, pts: [[x - 18, y - 20], [x + 9, y - 20], [x + 18, y - 11], [x + 18, y + 20], [x - 18, y + 20]] });
        if (r.v === null && !C) S.push({ s: "poly", k: "e" + r.k, x, y, cls: "wait", fill: "transparent", pts: rect(x - 9, y - 13, x + 9, y) }); else S.push({ s: "text", k: "v" + r.k, x, y: y - 6, v: r.v === null ? "None" : String(r.v) });
        small("h" + r.k, x, y + 14, H);
        if (y > 100) small("w" + r.k, x, 160, r.at === "copy" ? "a copy" : C ? r.why : { empty: "empty", twice: "again", huge: "so big?" }[r.why]);
      });
      // your sum on a sheet, then the board in the square
      const B = s.board, A0 = 46, A1 = 216, first = report(notesOf(inp), rule), max = Math.max(need, real, first.total, report(answered(first, wood), rule).total) * 1.04, W = v => A0 + (A1 - A0) * v / max, nx = Math.max(76, Math.min(186, W(need)));
      const frame = "color-mix(in srgb,var(--warn) 58%,var(--card));stroke-width:5";
      if (B) S.push({ s: "line", k: "leg1", a: [40, 243], b: [40, 251], line: frame }, { s: "line", k: "leg2", a: [190, 243], b: [190, 251], line: frame });
      S.push({ s: "poly", k: "sign", cls: B ? "" : "wait", pts: rect(5, 176, 225, 242), fill: B ? "var(--soft);fill-opacity:1" : "transparent", ...(B ? { line: frame } : {}) }, { s: "pic", k: "bpic", pic: C ? (B ? "chart" : "terminal") : B ? "sign" : "paper", x: 25, y: 200, r: 26 });
      S.push({ s: "text", k: "bt", x: 131, y: 188, v: C ? (B ? `report["total"]: ${B.total}` : `total: ${s.total}`) : B ? `On the board: ${bk(B.total)}` : `Your sum so far: ${s.total}` });
      const bar = (k, y, v, fill) => S.push({ s: "poly", k: k + "o", cls: "dim", pts: rect(A0, y, A1, y + 10), fill: "var(--card)" }, v ? { s: "poly", k, pts: rect(A0, y, W(v), y + 10), fill: fill + ";fill-opacity:1", line: "var(--inbd)" } : null);
      bar("bar", 198, B ? B.total : s.total, "var(--acline)");
      S.push({ s: "line", k: "need", a: [W(need), 194], b: [W(need), 212], cls: "on" }); small("needt", nx, 219, C ? `NEEDED: ${need}` : `${need} needed`);
      if (B && B.ask) S.push({ s: "text", k: "open", x: 115, y: 232, v: C ? `report["to_ask"]: ${B.ask} ${B.ask === 1 ? "row" : "rows"}` : `and ${B.ask} ${B.ask === 1 ? "note" : "notes"} still to ask about` });
      // what was really there
      S.push({ s: "pic", k: "barn", pic: "barn", x: 25, y: 273, r: 26 }); small("rt", 131, 265, s.real ? (C ? `the source: ${real}` : `really there: ${bk(real)}`) : C ? "the source: not compared" : "really there: nobody has looked");
      bar("real", 273, s.real ? real : 0, "color-mix(in srgb,var(--ok) 45%,var(--card))"); if (s.real) S.push({ s: "line", k: "need2", a: [W(need), 269], b: [W(need), 287], cls: "on" });
      // the tree
      const cold = s.real && s.tree === "keep the tree" && real < need, tl = C ? (s.tree || "the old tree") : cold ? "cold in February" : { "": "the old tree", "keep the tree": "the tree stays", "ask first": "the saw waits", "cut the tree": "cut down" }[s.tree];
      if (s.tree === "cut the tree") S.push({ s: "poly", k: "stump", pts: [[266, 247], [275, 239], [277, 219], [307, 219], [309, 239], [318, 247], [302, 245], [292, 250], [282, 245]], fill: wooden(42), line: "var(--ink)" }, { s: "poly", k: "top", pts: oval(292, 219, 15, 5.5), fill: wooden(16), line: "var(--ink)" }, { s: "poly", k: "ring", pts: oval(292, 219, 8, 2.8), fill: "transparent", line: "var(--ink)" });
      else S.push({ s: "pic", k: "tree", pic: "tree", x: 292, y: 213, r: 68 });
      if (cold) S.push({ s: "pic", k: "snow1", pic: "snow", x: 249, y: 195, r: 22 }, { s: "pic", k: "snow2", pic: "snow", x: 334, y: 187, r: 22 });
      small("treet", 292, 265, tl);
      const list = rule === "quarantine" ? s.rows.filter(r => r.at === "out") : [];
      return [{ t: "scene", k: "wood", can: "Press a note or a rule to change it", alt: C ? "The rows of notes, the rows left out, the report and the decision" : "The notes, the notes left out, the board in the square and the old tree", x: [0, 346], y: [0, 288], down: true, h: 302, shapes: S.filter(Boolean) },
        { t: "table", k: "list", more: true, cap: C ? "to_ask: what a reader needs to find out more" : "Your list: whom to ask, and why", cols: C ? ["house", "baskets", "reason"] : ["house", "the note says", "why it waits"], rows: list.map(r => ({ k: r.k, cells: [HOUSES[r.i], r.v === null ? (C ? null : "nothing") : r.v, C ? r.why : { empty: "no number", twice: "second note", huge: `over ${MOST}` }[r.why]] })), empty: rule === "drop" ? (C ? "empty: a dropped row isn't kept anywhere" : "no list: a note in the bin is forgotten") : rule === "load" ? (C ? "empty: every row was loaded" : "no list: every note is in the sum") : C ? "empty" : "nobody at the moment" }];
    },
    tap(k, s, inp) {
      if (k[0] === "r") inp.rule = k.slice(1);
      else { const i = +k[1], others = inp.how.filter((h, j) => j !== i && h === "twice").length; let j = STATES.indexOf(inp.how[i]); do j = (j + 1) % STATES.length; while (STATES[j] === "twice" && others > 1 || STATES[j] === "slip" && !inp.wood[i]); inp.how[i] = STATES[j]; }
      return { inp };
    },
    goals: [
      { n: { e: "Get the right number onto the board, although one note is empty and one comes twice", c: "Get the right total, although one note is empty and one comes twice" }, ok: x => x.end && x.inp.how.includes("empty") && x.inp.how.includes("twice") && x.result[2].total === sum(x.inp.wood) && !x.result[2].to_ask.length, by: { inp: { rule: "quarantine", need: 50, wood: [6, 7, 9, 8, 5, 24], how: ["ok", "ok", "empty", "twice", "ok", "ok"] } } },
      { n: { e: "Make the village believe that there's enough wood when there isn't", c: "Make decide return \"keep the tree\", although the real number is below NEEDED" }, ok: x => x.end && x.result[3] === "keep the tree" && sum(x.inp.wood) < x.inp.need, by: { inp: { rule: "load", need: 65, wood: [6, 7, 9, 8, 5, 24], how: ["ok", "ok", "ok", "twice", "ok", "ok"] } } },
      { n: { e: "With \"put aside\", get a wrong number on the board although no note looks strange", c: "With quarantine, get a wrong total although no row fails a check" }, ok: x => x.end && x.inp.rule === "quarantine" && x.steps.every(t => t.s.rows.every(r => !r.why)) && x.result[2].total !== sum(x.inp.wood), by: { inp: { rule: "quarantine", need: 50, wood: [6, 7, 9, 8, 5, 12], how: ["ok", "ok", "ok", "ok", "wrong", "ok"] } } },
    ],
    think: ["Ask first who will act on the number, and what a wrong one would cost. The more it costs, the more you have to check before you publish.", "A failed check is <b>a question, not an answer</b>. Keep the row, write down the reason, and let somebody find out.", "Before you publish: does the number say what is <b>not</b> in it? Nobody can ask about something they don't know is missing.", "If half of all rows fail at once, look at the source first: something has probably changed there. Stop, and publish nothing new."],
    life: ["In many countries, a ballot paper that nobody can read isn't thrown away. It goes on a pile of its own, people decide about it, and the number of such papers is published, too.", "A doctor doesn't ignore a strange blood value. Often the test is done again, because it may be a mistake in the lab, or something important.", "In 1983, a passenger plane ran out of fuel in the air, because the fuel had been worked out in pounds instead of kilograms. The number looked normal, so nobody noticed in time. The pilots landed without engine power, and everybody survived."],
    map: [["A note from a house", "A row in <code>notes</code>"], ["The three questions about each note", "The checks: there is a value, it's the first, it's in range"], ["The bin", "<code>\"drop\"</code>: the row is gone, and nobody knows"], ["Put aside, with the reason", "<code>\"quarantine\"</code>: the row waits in <code>to_ask</code>"], ["The board in the square", "The report or the dashboard"], ["\"3 notes still to ask about\"", "What the report says about its own gaps"], ["The village reads it while you're asleep", "People and programs that use your data"], ["The wood in the sheds", "The real world, which no program can see"]],
    limit: "You can ask six houses in a morning, but not a million rows. There, people group the rows by reason, and one repair at the source often puts thousands right. Here the board is always written, but when too many rows fail, a good pipeline publishes nothing new. The numbers are invented.",
    pre: `def ask(notes, real):
    fixed, seen = [], set()
    for n in notes:
        reason = check(n, seen)
        seen.add(n["house"])
        if reason != "twice":
            fixed.append({**n, "baskets": real[n["house"]], "confirmed": True} if reason else n)
    return fixed`,
    py: inp => `real = dict(zip(${JSON.stringify(HOUSES)}, ${JSON.stringify(inp.wood)}))
notes = [${notesOf(inp).map(n => `{"house": "${n.house}", "baskets": ${n.v === null ? "None" : n.v}}`).join(", ")}]
first = last = make_report(notes)
if decide(first) == "ask first": last = make_report(ask(notes, real))
RESULT = [first, decide(first), last, decide(last)]`,
  });
})();
// ==== data.warehouse ====
// One small table stored twice, row by row and column by column: how many pages must be opened to add a friend, to read one answer of everybody, and to read everything about one friend.
(() => {
  const WHO = ["Ada", "Ben", "Cleo", "Mia"], ASK = ["food", "animal", "hobby", "weather"], ALL = [0, 1, 2, 3], NEW = 3;
  const FULL = ["what everybody likes to eat", "everybody's favourite animal", "what everybody likes to do", "everybody's favourite weather"];
  const co = t => `<code>${t}</code>`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const num = n => ["no", "one", "two", "three", "four"][n], up = t => t[0].toUpperCase() + t.slice(1), names = F => and(F.map(i => WHO[i])), asks = Q => and(Q.map(i => ASK[i]));
  const PART = ["", "a quarter of a page", "half a page", "three quarters of a page"];
  // press something that is chosen, and it is left out. The last one can't be left out: then all four are chosen
  const turn = (L, i) => { const M = L.includes(i) ? L.filter(x => x !== i) : L.concat(i); return M.length ? M.sort((a, b) => a - b) : ALL.slice(); };
  // the same function as in the code
  const read = (store, blocks, inside) => blocks.map(b => { const block = store[b]; return inside.map(i => block[i]); });
  const ANSWERS = [["pizza", "dog", "ball", "sun"], ["salad", "owl", "kite", "snow"], ["pizza", "cat", "music", "sun"], ["cake", "fish", "book", "rain"]];
  const day = (ask, who) => ({ ask, who, rows: ANSWERS });

  PLAY({
    id: "data.warehouse",
    name: { e: "Two books, the same answers. Why keep both?", c: "Row store and column store: which reads less, and when?" },
    story: { e: "Your friends have filled in two books with the same answers. You and your aunt are in town, and your brother has both books.", c: "The same values are stored twice: row by row, and column by column. Then a report and a lookup read them." },
    task: { e: "Find out which book is good for which wish. Then press pages to change what you two want to know.", c: "Find out which store is good for which query. Then press blocks to change the two queries." },
    press: { e: "A friend's page: your aunt wants to know all about them. A question's page: you want it from everybody.", c: "A block of row_store: the lookup reads this row. A block of column_store: the report reads this column." },
    watch: { e: "The answers in a frame. Do they stand together on one page, or one here and one there?", c: "The values in a frame. Do they lie together in one block, or spread over all of them?" },
    got: { e: "What stands on the same page is found together. One thing about everybody is quick in the question book, everything about one friend in the friends book. No order is good for both, so people keep two.", c: "Values in the same block are read together. Columns suit reports: few columns, all rows. Rows suit an app: one row, all columns. No order suits both, so many companies keep two copies." },
    quiz: { q: { e: "Next time you ask for everybody's four answers, just in case, but then you only use the food. How many pages of the question book stay shut?", c: "Somebody writes SELECT * but then uses only one column. How many columns does the column store leave unread?" },
      opts: [{ e: "None: you asked for all of them", c: "None: * asks for all of them" }, { e: "Three: you only use the food", c: "All the others: only one is used" }, { e: "The more friends, the more pages stay shut", c: "The more rows, the more columns stay unread" }], a: 0,
      why: { e: "The question book saves only the pages of questions that you don't ask. Ask for everything, and there is nothing left to save. So say what you need.", c: "A column store saves only the columns that nobody asks for. With SELECT * there are none. So name the columns you need, above all in a wide table." } },
    start: day([0], [1]),
    inputs: [
      { k: "ask", n: { e: "You want this from everybody", c: "columns of the report" }, t: "many", opts: ASK.map((a, i) => [i, { e: up(a), c: i + " " + a }]) },
      { k: "who", n: { e: "Your aunt wants to know all about", c: "people: rows of the lookup" }, t: "many", opts: WHO.map((w, i) => [i, { e: w, c: i + " " + w }]) },
    ],
    fix(n) { for (const k of ["ask", "who"]) n[k] = n[k].length ? n[k].slice().sort((a, b) => a - b) : ALL.slice(); return n; },
    check: ({ ask, who }) => ask.length && who.length ? "" : "Choose at least one question and one friend.",
    tries: [
      { n: { e: "You want all four answers, just in case", c: "The report is SELECT *" }, inp: day(ALL, [1]) },
      { n: { e: "Your aunt needs two presents", c: "The lookup reads two rows" }, inp: day([0], [1, 3]) },
      { n: { e: "Your aunt needs four presents", c: "The lookup reads every row" }, inp: day([1], ALL) },
    ],
    random(r) {
      const pick = L => L[Math.floor(r() * L.length)], some = n => { const L = ALL.slice(); while (L.length > n) L.splice(Math.floor(r() * L.length), 1); return L; };
      const FOOD = ["pizza", "salad", "bread", "cheese", "cake", "fruit"], ANIMAL = ["dog", "cat", "bird", "fish", "owl", "lion", "fox"], HOBBY = ["ball", "music", "kite", "skis", "book", "game", "puzzle"], WEATHER = ["sun", "snow", "rain", "wind"];
      return { ask: some(pick([1, 1, 1, 2, 2, 3, 4])), who: some(pick([1, 1, 1, 2, 3, 4])), rows: WHO.map(() => [pick(FOOD), pick(ANIMAL), pick(HOBBY), pick(WEATHER)]) };
    },
    hint: { e: "Press one page and watch the numbers. If you take away the last one, your brother takes it as: all four.", c: "Press one block and watch the numbers. An empty choice counts as all four." },
    code: `def read(store, blocks, inside):
    found = []
    for b in blocks:
        block = store[b]         # always the whole block
        found.append([block[i] for i in inside])
    return found                 # one part for each block

def compare(table, new, columns, people):
    row_store = [list(row) for row in table]
    column_store = [list(column) for column in zip(*table)]

    row_store.append(new)
    for column, value in zip(column_store, new):
        column.append(value)

    every_row = range(len(row_store))
    every_column = range(len(column_store))
    report = [len(read(row_store, every_row, columns)),
              len(read(column_store, columns, every_row))]
    lookup = [len(read(row_store, people, every_column)),
              len(read(column_store, every_column, people))]

    alone = [report[0] + lookup[0], report[1] + lookup[1]]
    both = min(report) + min(lookup)
    return report, lookup, alone, both`,
    run({ ask: Q, who: F, rows: T }, add) {
      const q = Q.length, f = F.length, BODY = [2, 3, 4, 5], columnStore = ALL.map(a => T.map(row => row[a])), one = f === 1, them = one ? names(F) : "them", rowsOf = `row${one ? "" : "s"} ${and(F.map(String))}`;
      const report = [read(T, ALL, Q).length, read(columnStore, Q, ALL).length], lookup = [read(T, F, ALL).length, read(columnStore, ALL, F).length], alone = [report[0] + lookup[0], report[1] + lookup[1]], both = Math.min(...report) + Math.min(...lookup);
      const st = { mia: 0, need: null, open: [[], []], tool: null, row: null, n: { f: [], q: [], b: [] } };
      const go = (o, ...rest) => { Object.assign(st, o); add(rest[0], st, ...rest.slice(1)); };

      go({}, [9, 10], `Three friends have answered four questions. In the friends book, every friend has a page. In the question book, every question has a page. The answers are the same.`,
        `${co("row_store")} keeps each row together in one block. ${co("zip(*table)")} turns the table round, so ${co("column_store")} keeps each column together. The values are the same. As on a disk, only whole blocks are read and written.`);

      st.n.f[0] = 1;
      go({ mia: 1, open: [[NEW], []], tool: "pencil", row: "f" }, [12], `Mia is new. In the friends book, Mia takes a fresh page and writes down all four answers. One page, and that's it.`,
        `A new row arrives. ${co("row_store.append(new)")} writes its four values side by side into one block. That's typical of an app: many small writes, one row at a time (OLTP).`);

      st.n.q[0] = 4;
      go({ mia: 2, open: [[], ALL], row: "q" }, [13, 14], `Mia writes the food on the food page, the animal on the animal page, and so on. That's four pages for one friend. Now every answer is written down twice, once in each book.`,
        `${co("column.append(value)")} runs once for each column, so one new row changes all 4 blocks. That's why warehouses are usually loaded with many rows at once: the same 4 blocks can take them all in one go.`,
        { q: { e: "Mia's four answers have to go into the question book, too. How many pages are opened for that?", c: "The same row goes into column_store, too. How many blocks does that change?" },
          opts: [{ e: "1: a fresh page for Mia", c: "1: a new block for the row" }, { e: "3: one for each friend in it", c: "3: one for each old row" }, { e: "4: one for each answer", c: "4: one for each value" }], a: 2,
          why: { e: "In this book, a page belongs to a question and not to a friend. So each of the four answers goes on another page.", c: "Here, a block belongs to a column and not to a row. So each of the four values goes into another block." } });

      go({ need: "ask", open: [[], []], tool: null, row: null }, [18],
        q === 1 ? `You are in the shop and phone your brother. You want to know ${FULL[Q[0]]}. That's 4 of the 16 answers, the ones in a frame.`
          : q < 4 ? `You are in the shop and phone your brother. You want to know ${num(q)} things about everybody: ${asks(Q)}. That's ${4 * q} of the 16 answers, the ones in a frame.`
            : `You are in the shop and phone your brother. Just in case, you want to know everything about everybody: all 16 answers.`,
        q < 4 ? `A report asks for ${q === 1 ? co(ASK[Q[0]]) : num(q) + " columns"} of every row, ${4 * q} of the 16 values. In SQL: ${co(`SELECT ${Q.map(i => ASK[i]).join(", ")} FROM friends`)}. All rows, but only some columns: that's typical of analytics (OLAP).`
          : `A report asks for every column of every row, all 16 values. In SQL: ${co("SELECT * FROM friends")}.`);

      st.n.f[1] = 1;
      go({ open: [[0], []], tool: "magnifier", row: "f" }, BODY,
        q < 4 ? `Your brother opens Ada's page. There are four answers on it, and you need ${q === 1 ? "only one" : num(q)}. But nobody can open ${PART[q]}.` : `Your brother opens Ada's page. There are four answers on it, and this time you want all of them.`,
        q < 4 ? `${co("block = store[b]")} reads block 0, the whole row of Ada. The report keeps ${q} of its 4 values. The rest was read for nothing.` : `${co("block = store[b]")} reads block 0, the whole row of Ada. This time the report keeps all 4 values.`,
        { q: { e: "Your brother takes the friends book. How many pages does he have to open for you?", c: "How many blocks of row_store does this report read?" },
          opts: [q > 1 && q < 4 ? { e: `${q}: one for each thing you want`, c: `${q}: one for each column` } : { e: q === 1 ? "1: you want only one thing" : "1: the right page is enough", c: q === 1 ? "1: it needs only one column" : "1: the right block is enough" }, { e: "4: one for each friend", c: "4: one for each row" }, { e: "16: one for each answer", c: "16: one for each value" }], a: 1,
          why: { e: "Every friend has a page, and you want to know something about every friend. So he can't leave out a single page.", c: "Every row lies in a block of its own, and the report needs something from every row. So it can't skip a single block." } });

      st.n.f[1] = 4;
      go({ open: [ALL, []] }, [3, 4, 5],
        q < 4 ? `Then he does the same for Ben, Cleo and Mia. That's 4 pages with 16 answers on them, just to find ${4 * q}.` : `Then he does the same for Ben, Cleo and Mia. That's 4 pages with 16 answers, and you wanted them all.`,
        q === 1 ? `Then the same for the other rows: 4 blocks with 16 values, to get 4. In a table with 40 columns, 39 of every 40 values would be read for nothing.`
          : q < 4 ? `Then the same for the other rows: 4 blocks with 16 values, and the report uses ${4 * q} of them.` : `Then the same for the other rows: 4 blocks with 16 values, and the report wanted them all.`);

      st.n.q[1] = q;
      go({ open: [[], Q], row: "q" }, [19].concat(BODY),
        q === 1 ? `In the question book, the same 4 answers stand together on the ${ASK[Q[0]]} page. One page is enough, and you need every answer on it.`
          : q < 4 ? `In the question book, your answers fill ${num(q)} pages, and nothing else stands on them. The other ${q === 3 ? "page stays" : num(4 - q) + " pages stay"} shut.`
            : `In the question book, your brother has to open four pages as well. It saves you only the pages of questions that you don't ask. This time there are none.`,
        q === 1 ? `In ${co("column_store")}, all values of ${co(ASK[Q[0]])} lie in one block. The report reads 1 block, uses every value in it, and never touches the other 3 columns.`
          : q < 4 ? `In ${co("column_store")}, these columns fill ${q} blocks. The report uses every value in them and never touches the other ${q === 3 ? "column" : 4 - q + " columns"}.`
            : `In ${co("column_store")}, all 4 blocks are read as well. It saves only the columns that nobody asks for, and with ${co("*")} there are none.`);

      go({ need: "who", open: [[], []], tool: null, row: null }, [20],
        `Now your aunt phones. She is looking for ${one ? "a present" : "presents"} for ${f === 4 ? "all four friends" : names(F)}, so she wants to know everything about ${them}: all ${4 * f} answers.`,
        f < 4 ? `Now a lookup, as when an app shows ${one ? "one customer" : num(f) + " customers"}: every column of ${rowsOf} (${names(F)}). That's ${4 * f} of the 16 values.` : `Now a lookup of every row with every column: all 16 values.`);

      st.n.f[2] = f;
      go({ open: [F, []], tool: "magnifier", row: "f" }, BODY,
        f === 4 ? `In the friends book, that's all four pages, and your aunt needs every answer on them.` : `In the friends book, ${one ? "one page is" : num(f) + " pages are"} enough, and your aunt needs every answer on ${one ? "it" : "them"}.`,
        one ? `${co("row_store")} has the whole row in one block. The lookup reads 1 block and uses all 4 values.` : `${co("row_store")} has each row in one block. The lookup reads ${f} blocks and uses all ${4 * f} values.`,
        { q: { e: "In which book does your brother have to open fewer pages for her?", c: "Which store reads fewer blocks for this lookup?" },
          opts: [{ e: "The friends book", c: "row_store" }, { e: "The question book", c: "column_store" }, { e: "It makes no difference", c: "It makes no difference" }], a: f < 4 ? 0 : 2,
          why: f === 4 ? { e: "She wants everything about everybody. So he has to open every page, whichever book he takes.", c: "The lookup wants every value. So every block is read, whichever store it uses." }
            : { e: one ? `Everything about ${names(F)} stands on one page of the friends book. In the question book, every page has one answer from ${names(F)}.` : `Everything about them stands on ${num(f)} pages of the friends book. In the question book, every page has something about them.`,
              c: one ? "The whole row lies in one block of row_store. In column_store, its values are spread over all the blocks." : `These rows lie in ${f} blocks of row_store. In column_store, their values are spread over all the blocks.` } });

      st.n.q[2] = 4;
      go({ open: [[], ALL], row: "q" }, [21].concat(BODY),
        one ? `In the question book, ${names(F)}'s answers are spread out, one on every page. So your brother opens all four, and three out of four answers are about somebody else.`
          : f < 4 ? `In the question book, their answers are spread out, ${num(f)} on every page. So your brother opens all four, and ${f === 2 ? "half of the answers are" : "one answer out of four is"} about somebody else.`
            : `In the question book, your brother opens all four pages as well. When somebody wants everything, it makes no difference how the answers are sorted.`,
        f < 4 ? `In ${co("column_store")}, every block has ${one ? "one value" : num(f) + " values"} of ${rowsOf}. So all 4 blocks are read, and ${16 - 4 * f} of the 16 values belong to other rows.` : `${co("column_store")} reads all 4 blocks as well. When every value is needed, the order makes no difference.`);

      st.n.f[3] = alone[0]; st.n.q[3] = alone[1]; st.n.b = [5, Math.min(...report), Math.min(...lookup), both];
      go({ need: "end", open: [F, Q], tool: null, row: "b" }, [23, 24, 25],
        q < 4 && f < 4 ? `For the two wishes, your brother opens ${alone[0]} pages with only the friends book, and ${alone[1]} with only the question book. With both, ${both} are enough. The price: Mia had to write everything twice.`
          : q === 4 && f === 4 ? `You both want everything about everybody. Then he opens 4 pages for each of you, 8 in all, whichever book he takes. A second book would only mean more writing.`
            : q === 4 ? `You want everything, so the question book saves you nothing. The friends book alone needs ${alone[0]} pages, no more than both together. A second book would only mean more writing.`
              : `Your aunt wants everything, so the friends book saves her nothing. The question book alone needs ${alone[1]} pages, no more than both together. A second book would only mean more writing.`,
        q < 4 && f < 4 ? `${co("row_store")} alone reads ${alone[0]} blocks, ${co("column_store")} alone ${alone[1]}. With both, ${both} are enough, if each query goes to the store that fits. So the app keeps its rows, and a job copies them into a warehouse that stores columns.`
          : q === 4 && f === 4 ? `Both queries want everything. Then each store alone reads 8 blocks, and a second copy saves nothing.`
            : q === 4 ? `The report wants every column, so ${co("column_store")} saves nothing. ${co("row_store")} alone reads ${alone[0]} blocks, no more than both together. Here a second copy would only be more work.`
              : `The lookup wants every row, so ${co("row_store")} saves nothing. ${co("column_store")} alone reads ${alone[1]} blocks, no more than both together. Here a second copy would only be more work.`);
      return [report, lookup, alone, both];
    },
    draw(st, { inp, code }) {
      const W = 80, H = 88, TOP = [23, 143], X = i => 1 + i * 88, S = [], { ask: Q, who: F, rows: T } = inp, end = st.need === "end";
      const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], small = (k, x, y, v) => S.push({ s: "dot", k, x, y: y + 5, r: .01, v });
      const COVER = ["color-mix(in srgb,var(--warn) 26%,var(--card))", "color-mix(in srgb,var(--ac) 24%,var(--card))"];
      [0, 1].forEach(b => {
        S.push({ s: "poly", k: "cover" + b, pts: box(-3, TOP[b] - 5, 352, H + 10), fill: COVER[b] + ";fill-opacity:1", line: "none" });
        S.push({ s: "text", k: "title" + b, x: 173, y: TOP[b] - 15, v: code ? ["row_store: one block for each row", "column_store: one block for each column"][b] : ["Friends book: a page for each friend", "Question book: a page for each question"][b] });
        ALL.forEach(i => {
          const x = X(i), y = TOP[b], there = b || i < NEW || st.mia, open = st.open[b].includes(i), on = (b ? Q : F).includes(i), name = b ? ASK[i] : WHO[i];
          const wanted = (r, a) => st.need === "ask" ? Q.includes(a) : st.need === "who" ? F.includes(r) : end ? (b ? Q.includes(a) : F.includes(r)) : false;
          const lbl = code ? b ? `Block ${i} of column_store, ${name}: ${on ? "take it out of the report" : "the report reads it, too"}` : `Block ${i} of row_store, ${name}: ${on ? "take it out of the lookup" : "the lookup reads it, too"}`
            : b ? `The ${name} page: ${on ? "you don't need it any more" : "you want to know this about everybody"}` : `${name}'s page: ${on ? "your aunt doesn't need it any more" : "your aunt wants to know all about " + name}`;
          S.push({ s: "poly", k: `p${b}${i}`, pts: box(x, y, W, H), fill: there ? "var(--card);fill-opacity:1" : "var(--card);fill-opacity:.35", line: there ? undefined : "var(--inbd);stroke-dasharray:5 4", cls: !open ? "" : end ? "ok" : "on", tap: (b ? "Q" : "F") + i, lbl });
          const cells = (b ? T.map((row, r) => [r, i, row[i]]) : T[i].map((v, a) => [i, a, v])).filter(([r]) => r < NEW || (b ? st.mia > 1 : st.mia)), quiet = st.need && !open, late = [];
          const cell = ([r, a, v], bright) => {
            const n = b ? r : a, key = `${b}${r}${a}`;
            if (code) {
              const cx = x + W / 2, cy = y + 28 + n * 16;
              if (bright) S.push({ s: "poly", k: "r" + key, pts: box(cx - 31, cy - 7.5, 62, 15), fill: "var(--acsoft);fill-opacity:1", line: "var(--ac);stroke-width:1.5" }, { s: "text", k: "v" + key, x: cx, y: cy, v }); else small("v" + key, cx, cy, v);
            } else {
              const cx = x + (b ? 26 : 21) + (n % 2) * 38, cy = y + 34 + (n >> 1) * 34;
              if (bright) S.push({ s: "poly", k: "r" + key, pts: box(cx - (b ? 23.5 : 16), cy - 15.5, b ? 37 : 32, 31), fill: "var(--acsoft);fill-opacity:1", line: "var(--ac);stroke-width:2" });
              S.push({ s: "pic", k: "v" + key, pic: v, x: cx, y: cy, r: b ? 23 : 26 }); if (b) S.push({ s: "text", k: "w" + key, x: cx - 17, y: cy, v: WHO[r][0] });
            }
          };
          if (there || code) S.push({ s: "text", k: `h${b}${i}`, x: x + W / 2, y: y + 10, v: there ? code ? `${i} · ${name}` : up(name) : "" });
          cells.forEach(L => (st.need && wanted(L[0], L[1]) ? late : [0]).push(L) && !(st.need && wanted(L[0], L[1])) && cell(L, false));
          if (quiet) S.push({ s: "poly", k: `q${b}${i}`, pts: box(x + 2, y + 2, W - 4, H - 4), fill: "var(--soft);fill-opacity:.55", line: "none" });
          late.forEach(L => cell(L, true));
        });
      });
      if (st.tool && !code) { const b = st.open[0].length ? 0 : 1, i = st.open[b][st.open[b].length - 1]; S.push({ s: "pic", k: "tool", pic: st.tool, x: X(i) + W - 3, y: TOP[b] + 1, r: 22 }); }
      const q = Q.length, f = F.length, line = (k, name) => ({ k, cells: [name, ...[0, 1, 2, 3].map(i => st.n[k][i] === undefined ? "·" : String(st.n[k][i]))], cls: st.row !== k ? "" : end ? "ok" : "on" });
      return [
        { t: "scene", x: [0, 346], y: [0, 230], down: true, h: 244, shapes: S, can: code ? "Press blocks to change the two queries" : "Press pages to change the two wishes", alt: code ? "The same values in two stores, four blocks each" : "The same answers in two books, four pages each" },
        { t: "table", cols: code ? ["blocks", "new row", "report", "lookup", "all reads"] : ["Pages to open", "Mia writes", `You: ${q === 1 ? ASK[Q[0]] : q === 4 ? "all" : q + " things"}`, `Aunt: ${f === 1 ? WHO[F[0]] : f === 4 ? "all" : f + " friends"}`, "You + aunt"],
          rows: code ? [line("f", "row_store"), line("q", "column_store"), line("b", "both")] : [line("f", "Friends book"), line("q", "Question book"), line("b", "Both books")] },
      ];
    },
    tap(k, st, inp) { const f = k[0] === "F" ? "who" : "ask"; return { inp: { ...inp, [f]: turn(inp[f], +k[1]) } }; },
    goals: [
      { n: { e: "Change the wishes so that the question book alone needs 2 more open pages than the friends book alone", c: "Change the queries so that column_store alone reads 2 blocks more than row_store alone" }, ok: x => x.result[2][1] - x.result[2][0] === 2, by: { inp: day([0, 1, 2], [1]) } },
      { n: { e: "Change the wishes so that one book alone is as good as both together", c: "Change the queries so that one store alone reads no more blocks than both together" }, ok: x => Math.min(...x.result[2]) === x.result[3], by: { inp: day(ALL, [1]) } },
      { n: { e: "Find wishes for which your brother opens 6 pages with both books, and more than 6 with either book alone", c: "Find queries that read 6 blocks with both stores, and more than 6 with either store alone" }, ok: x => x.result[3] === 6 && Math.min(...x.result[2]) > 6, by: { inp: day([0, 1, 2], [0, 1, 3]) } },
    ],
    think: [
      "First ask how the data will be used: a few things about very many, or everything about one? Only then decide how to store it.",
      "What is needed together should lie together. That rule works for a kitchen cupboard, for a book and for a database.",
      "A second copy is worth the work if it answers questions that the first one answers badly. But somebody has to keep it up to date.",
      "In an interview, name the two kinds of work: small reads and writes of single rows (OLTP), and reports over a few columns of very many rows (OLAP).",
    ],
    life: [
      "Many schools write the same marks down twice: each teacher has a list for one subject, and your report shows all the subjects of one pupil.",
      "The till of a shop saves each sale at once, as one row. Later the sales are copied into a warehouse, and a report reads only the columns it needs.",
      "At a sports day, every child often has a card with all their own results, and next to the long jump hangs one list with everybody's jumps.",
    ],
    map: [
      ["Friends book: a page for each friend", "Row store: a block holds whole rows"],
      ["Question book: a page for each question", "Column store: a block holds values of one column"],
      ["Opening a page", "Reading or writing a block"],
      ["Your brother", "The database, which finds the blocks and reads them"],
      ["Mia writes four answers", "INSERT of one row"],
      ["You: one thing about everybody", "A report: few columns of all rows (OLAP)"],
      ["Your aunt: everything about Ben", "A lookup: all columns of one row (OLTP)"],
    ],
    limit: "A real block usually has a fixed size: it holds many rows, and a long column fills many blocks. Many column stores first cut a table into groups of rows and then store each group by column. They also compress the columns, so a report reads even less than here. And with an index, a row store can answer some reports without reading every row.",
    pre: "",
    py: ({ ask, who, rows }) => `compare(${JSON.stringify(rows.slice(0, NEW))}, ${JSON.stringify(rows[NEW])}, ${JSON.stringify(ask)}, ${JSON.stringify(who)})`,
  });
})();
// ==== data.star ====
// What happens to old facts when a row of a dimension table changes: boxes of honey lead to the cards of the beehives, one hive moves, and you cross out the place (type 1) or write a new card (type 2).
(() => {
  const NAMES = ["Ada", "Mia", "Kim", "Lou"], HOME = ["field", "forest", "field", "forest"], FIRST = 5, EVER = 99, MONTH = { 5: "May", 6: "June", 7: "July", 8: "August" };
  const co = t => `<code>${t}</code>`, other = p => p === "field" ? "forest" : "field", cap = t => t[0].toUpperCase() + t.slice(1), jars = n => `${n} ${n === 1 ? "jar" : "jars"}`;
  // the same functions as in the code: which card is valid in a month, and what the card of every box says today
  const keyFor = (cards, h, month) => cards.findIndex(c => c.h === h && c.from <= month && month < c.to) + 1;
  const count = (cards, boxes) => boxes.reduce((t, b) => { t[cards[b.no - 1].place] += b.n; return t; }, { field: 0, forest: 0 });
  // no program sees this: where the bees really found the honey
  const really = (h, month, { who, why, when }) => h !== who ? HOME[h] : why === "mistake" || month >= when ? other(HOME[h]) : HOME[h];
  const every = ({ boxes, late, who }) => boxes.map(([h, n], i) => [h, FIRST + (i >> 1), n]).concat([[who, FIRST, late]]);
  const truth = inp => every(inp).reduce((t, [h, month, n]) => { t[really(h, month, inp)] += n; return t; }, { field: 0, forest: 0 });
  const wrong = x => { const last = x.result[0][x.result[0].length - 1]; return Math.abs(last[0] - truth(x.inp).field); };   // all wrong jars go the same way
  const oldJars = ({ who, when, boxes }) => boxes.reduce((sum, [h, n], i) => h === who && FIRST + (i >> 1) < when ? sum + n : sum, 0);
  const BOXES = [[2, 5], [1, 4], [2, 3], [0, 2], [3, 3], [2, 4], [0, 4], [1, 1]], make = (why, rule, who = 2, when = 7, late = 2) => ({ why, rule, who, when, late, boxes: BOXES });

  PLAY({
    id: "data.star",
    name: x => ({ e: x.why === "mistake" ? `${NAMES[x.who]}'s card is wrong. What is in the old jars?` : x.rule === "cross" && oldJars(x) ? `Nobody has touched the jars. Why is it ${other(HOME[x.who])} honey now?` : `${NAMES[x.who]}'s hive moves. What is in the old jars?`, c: "Overwrite the row or add one: type 1 or type 2?" }),
    story: { e: "Your bees make field honey and forest honey. Which one is in a box? The card with the same number says where the hive stands.", c: "Facts hold jars and a key. The place is only in dim_hive. Then a hive's place changes: overwrite the row, or add one?" },
    task: x => ({ e: x.why === "mistake" ? `${NAMES[x.who]}'s card was wrong. Choose what you do with it, so that every jar is sold as the right honey.` : `${NAMES[x.who]}'s hive moves. Choose what you do with its card, so that every jar is sold as the right honey.`, c: x.why === "mistake" ? "A place was never right. Choose a value for KEEP_HISTORY, so that the report becomes right." : "A place changes. Choose a value for KEEP_HISTORY, so that the report stays right about the past." }),
    press: { e: "Press what has happened, and what you do about it. Press a card to choose another hive.", c: "Press what has happened, or a value of KEEP_HISTORY. Press a row to choose another hive." },
    watch: { e: "The small flower or tree next to each old box. Does it change, although nobody has touched the box?", c: "The place that each old fact gets from dim_hive. Does it change, although no fact has changed?" },
    got: { e: "A box only leads to a card. Change the card, and all its old boxes change with it. So a mistake is crossed out. But when something really changes and its past matters, keep the old card and write a new one.", c: "A fact only holds a key. Overwrite its row, and all the old facts change with it: right for mistakes (type 1). For real changes whose past matters, add a row with its own key (type 2)." },
    quiz: { q: "A shop has written a customer's street wrong: Lake Road, but it's Lane Road. How should it be put right?",
      opts: [{ e: "Cross it out: it was never true", c: "Overwrite it (type 1): it was never true" }, { e: "A new card: the old one was true until today", c: "Add a row (type 2): the old one was true until today" }, { e: "Not at all: old orders must stay as they are", c: "Not at all: old facts must stay as they are" }], a: 0,
      why: { e: "The customer has never lived in Lake Road, so nobody needs to remember it. A real move would be different: then the old address was true, and it has to stay.", c: "The customer has never lived in Lake Road, so no report needs it. A real move would be different: then the old address was true, and type 2 keeps it." } },
    start: make("change", "cross"),
    inputs: [
      { k: "why", n: { e: "What has happened?", c: "The place in the row" }, t: "pick", opts: [["change", { e: "The hive moves", c: "has changed" }], ["mistake", { e: "The card was wrong from the start", c: "was never right" }]] },
      { k: "rule", n: { e: "What do you do with the card?", c: "KEEP_HISTORY" }, t: "pick", opts: [["cross", { e: "Cross out the place", c: "False" }], ["new", { e: "Write a new card", c: "True" }]] },
      { k: "who", n: { e: "Whose card?", c: "name" }, t: "pick", num: true, opts: NAMES.map((n, i) => [i, n]) },
      { k: "when", n: { e: "On the first day of", c: "month" }, t: "pick", num: true, opts: [6, 7, 8].map(m => [m, { e: MONTH[m], c: String(m) }]) },
      { k: "late", n: { e: "Jars in the box that turns up later", c: "jars of the late fact" }, t: "range", min: 1, max: 6 },
    ],
    tries: [
      { n: { e: "Write a new card", c: "Type 2: add a row" }, inp: make("change", "new") },
      { n: { e: "The card was wrong from the start", c: "A mistake, type 1" }, inp: make("mistake", "cross") },
      { n: { e: "A mistake, but a new card", c: "A mistake, type 2" }, inp: make("mistake", "new") },
      { n: { e: "Lou's hive moves and has no old boxes", c: "No old facts yet, type 1" }, inp: make("change", "cross", 3) },
    ],
    random(r) {
      const R = (a, b) => a + Math.floor(r() * (b - a + 1)), boxes = [];
      for (let m = 0; m < 4; m++) { const a = R(0, 3), b = (a + R(1, 3)) % 4; boxes.push([a, R(1, 6)], [b, R(1, 6)]); }
      return { why: r() < .6 ? "change" : "mistake", rule: r() < .5 ? "cross" : "new", who: boxes[R(0, 3)][0], when: R(6, 8), late: R(1, 6), boxes };
    },
    hint: { e: "There are four cases: a move or a mistake, crossed out or with a new card. In which two is the count right? And how many old boxes a hive has depends on when it moves.", c: "There are four cases: a change or a mistake, type 1 or type 2. In which two is the report right? And how many old facts a row has depends on the month." },
    code: ({ rule }) => `KEEP_HISTORY = ${rule === "new" ? "True " : "False"}       # True: add a row (type 2)
dim_hive, facts = {}, []

def new_row(name, place, month):
    key = len(dim_hive) + 1        # the surrogate key
    dim_hive[key] = dict(name=name, place=place,
                         valid_from=month, valid_to=99)

def key_for(name, month):
    for key, row in dim_hive.items():
        valid = row["valid_from"] <= month < row["valid_to"]
        if row["name"] == name and valid:
            return key

def add_fact(name, month, jars):
    facts.append((key_for(name, month), month, jars))

def change_place(name, place, month):
    row = dim_hive[key_for(name, month)]
    if KEEP_HISTORY:
        row["valid_to"] = month    # type 2
        new_row(name, place, month)
    else:
        row["place"] = place       # type 1

def jars_by_place():
    total = {"field": 0, "forest": 0}
    for key, month, jars in facts:
        place = dim_hive[key]["place"]
        total[place] += jars
    return total`,
    run(inp, add) {
      const { why, rule, who, when, late, boxes } = inp, N = NAMES[who], old = HOME[who], now = other(old), no = who + 1, cross = rule === "cross", real = why === "change", before = oldJars(inp), boards = [];
      const olds = boxes.filter(([h], i) => h === who && FIRST + (i >> 1) < when).length, pl = (one, more) => olds === 1 ? one : more, prev = MONTH[when - 1];   // pl: one old box or several
      const st = { cards: NAMES.map((_, h) => ({ h, place: HOME[h], from: FIRST, to: EVER })), boxes: [], sum: { field: 0, forest: 0 }, month: 0, see: null }, LOAD = [16, 10, 11, 12, 13], SUM = [28, 29, 30];
      const recount = () => { st.sum = count(st.cards, st.boxes); st.boxes.forEach(b => { b.place = st.cards[b.no - 1].place; }); boards.push([st.sum.field, st.sum.forest]); };
      const put = (h, month, n, k) => { st.boxes.push({ k, h, month, n, no: keyFor(st.cards, h, month) }); }, sums = t => `${jars(t.field)} of field honey and ${t.forest} of forest honey`, csums = t => `field ${t.field}, forest ${t.forest}`;

      add([5, 6, 7], st, "Four beehives, each named after its queen. Each has a card with a number and the place: field for Ada's and Kim's, forest for Mia's and Lou's. On a box of honey you write the month and the number. The place stays on the card.",
        `${co("dim_hive")} describes the hives, one row for each, and ${co("valid_to")} 99 means: no end yet. One row in ${co("facts")} will be one box of honey (the grain): a key, a month and a number of jars. The place is only in ${co("dim_hive")}.`);

      const change = () => {
        const card = st.cards[no - 1]; st.month = when; st.see = "card";
        if (cross) { card.was = old; card.place = now; } else { card.to = when; st.cards.push({ h: who, place: now, from: when, to: EVER }); }
        add(cross ? [19, 20, 24] : [19, 20, 21, 22, 5, 6, 7], st,
          (real ? `1 ${MONTH[when]}: the bees find more in the ${now} now, so you carry ${N}'s hive there. ` : `1 ${MONTH[when]}: you notice a mistake. ${N}'s hive has stood in the ${now} from the start, but the card says ${old}. `)
            + (cross ? `You cross out "${old}"${real ? " on its card" : ""} and write "${now}".` : `You write "until ${prev}" on card ${no} and keep it. ${N}'s hive gets a new card, number 5.`),
          (real ? `Month ${when}: ${N}'s hive moves to the ${now}. ` : `Month ${when}: somebody notices that the place in row ${no} was never right. `)
            + (cross ? `${co("KEEP_HISTORY")} is False, so ${co('row["place"]')} is overwritten. Nothing in the row shows that it ever said ${old}: type 1.` : `${co("KEEP_HISTORY")} is True. Row ${no} gets ${co("valid_to")} = ${when}, the first month in which it no longer counts, and a new row with key 5 starts: type 2.`));
        st.see = "old"; recount();
        const moved = cross && before;
        add(SUM, st,
          !before ? `Nothing has changed, because there is no box from ${N}'s hive yet. ${cross ? real ? "So far, crossing out has done no harm." : "But from now on, the card is right." : real ? `If an old box turns up later, card ${no} is still there.` : "But the wrong card is still there."}`
            : cross ? `On paper, ${jars(before)} of ${old} honey ${before === 1 ? "has" : "have"} become ${now} honey. ` + (real ? `Nobody has touched ${before === 1 ? "it" : "them"}: ${N}'s old ${pl("box leads", "boxes lead")} to card ${no}, and that says ${now} now.` : `That's right, because ${N}'s hive never stood in the ${old}. One correction on the card, and all its old boxes are right.`)
              : real ? `The same as in ${prev}. ${N}'s old ${pl("box still has", "boxes still have")} the number ${no}, and card ${no} still says ${old}. That's where the bees found this honey.` : `The same as in ${prev}, and that's wrong. ${N}'s old ${pl("box still has", "boxes still have")} the number ${no}, and card ${no} still says ${old}. But ${N}'s hive never stood in the ${old}.`,
          !before ? `Nothing has changed: there is no fact with key ${no} yet. ${cross ? real ? "So far, type 1 has done no harm." : "But from now on, the row is right." : `${real ? "Row" : "But the wrong row"} ${no} is still there, for the months before month ${when}.`}`
            : cross ? `No fact has changed, but ${jars(before)} went from ${old} to ${now}. ${N}'s old ${pl("fact has", "facts have")} key ${no}, and ${co(`dim_hive[${no}]`)} says ${now}. ${real ? "So a report about the past has changed." : "One correction, and every old fact is right."}`
              : `Nothing has changed. ${N}'s old ${pl("fact still has", "facts still have")} key ${no}, and ${co(`dim_hive[${no}]`)} still says ${old}. ${real ? `That was the place in ${pl("that month", "those months")}.` : "But that was never true, so the report is still wrong."}`,
          { q: { e: "Nobody has touched a box. You look up the card of every box once more and add up. What do you get?", c: `No new facts yet. jars_by_place() runs again at the start of month ${when}. What does it return?` },
            opts: [{ e: `The same as in ${prev}`, c: `The same as in month ${when - 1}` }, { e: `Less ${old} honey, more ${now} honey`, c: `Less for ${old}, more for ${now}` }, { e: `The same ${old} honey, more ${now} honey`, c: `The same for ${old}, more for ${now}` }], a: moved ? 1 : 0,
            why: moved ? { e: `The place isn't on the boxes. ${N}'s ${pl("box only leads", "boxes only lead")} to card ${no}, and you have changed this card.`, c: `The facts don't hold the place. They only hold a key, and the row with key ${no} has changed.` }
              : cross ? { e: `There is no box from ${N}'s hive yet. So no box leads to the card that you have changed.`, c: `No fact has key ${no} yet. So nobody looks up the row that has changed.` }
                : before ? { e: `${N}'s old ${pl("box has", "boxes have")} the number ${no}, and on card ${no} the place is still the same.`, c: `${N}'s old ${pl("fact has", "facts have")} key ${no}, and in this row the place is still the same.` } : { e: `There is no box from ${N}'s hive yet. And card ${no} still says the same as before.`, c: `No fact has key ${no} yet. And this row still has the same place.` } });
      };

      let told = false;   // why the hive's honey counts for the new place is said once
      for (let m = FIRST; m <= 8; m++) {
        if (m === when) change();
        const j = 2 * (m - FIRST), [a, x] = boxes[j], [b, y] = boxes[j + 1], moved = m >= when && !told && (a === who || b === who);
        st.month = m; st.see = "month"; put(a, m, x, j); put(b, m, y, j + 1); recount();
        if (moved) told = true;
        const fill = `End of ${MONTH[m]}: ${NAMES[a]}'s hive gives ${jars(x)}, ${NAMES[b]}'s ${y}. `, load = `Month ${m}: ${NAMES[a]}'s hive gives ${x}, ${NAMES[b]}'s ${y}. `;
        if (m === FIRST) add(LOAD.concat(SUM), st, `${fill}On ${NAMES[a]}'s box you write ${a + 1}, the number of ${NAMES[a]}'s card. Card ${a + 1} says ${HOME[a]}, so it counts as ${HOME[a]} honey.`,
          `${load}${co("key_for")} finds the row of ${NAMES[a]} that is valid in month ${m}, so the fact is (${a + 1}, ${m}, ${x}). The report gets the place from ${co(`dim_hive[${a + 1}]`)}: ${HOME[a]}. In SQL, that's a JOIN.`);
        else if (moved) add(LOAD.concat(SUM), st, `${fill}${cross ? `${N}'s new box leads to card ${no}, and that says ${now} now. ${real ? "For this honey, that's right." : "That's right."}` : `${N}'s new box gets the number 5, because this card is valid now. It says ${now}, so this is ${now} honey.`}`,
          `${load}${cross ? `The new fact of ${N} has key ${no}, and this row says ${now} now. ${real ? "For this month, that's right." : "That's right."}` : `The new fact of ${N} gets key 5, because this row is valid now. It says ${now}, and that's right.`}`);
        else add(LOAD.concat(SUM), st, `${fill}You look up the card of every box and add up: ${sums(st.sum)}.`,
          `${load}${co("jars_by_place")} looks up the row of every fact and adds up: ${csums(st.sum)}.`);
      }

      st.see = "late"; put(who, FIRST, late, 8); recount();
      add(LOAD.concat(SUM), st,
        `In the cellar you find one more box, with "${N}, May" on it and ${jars(late)} in it. ` + (cross ? real ? `It's ${old} honey. But there is only one card for this hive, and it says ${now}. So it counts as ${now} honey${before ? ", too" : ""}.` : `There is only one card for this hive, and it says ${now}. That's right for every month.`
          : real ? `What counts is the month of the honey, not the day on which you find it. In May, card ${no} was valid, so it's ${old} honey.` : `In May, card ${no} was valid, so it counts as ${old} honey. But ${N}'s hive never stood in the ${old}.`),
        `A fact of month 5 arrives late. ` + (cross ? `There is only one row for ${N}, so it gets key ${no}, and this row says ${now}. ${real ? `The honey is from the ${old}, but no row knows that any more.` : "That's right for every month."}`
          : `${co("key_for")} is asked for month 5, not for today, so it finds key ${no} and the place ${old}. ${real ? "Taking the newest row is a common mistake here." : "But this row was never right."}`),
        cross ? { q: { e: `In August you find one more box in the cellar, with "${N}, May" on it and ${jars(late)} in it. What does it count as?`, c: `A fact of month 5 arrives late: ${jars(late)} from ${N}'s hive. Which place does it count for?` },
          opts: [{ e: `${cap(now)} honey: the card says so now`, c: `${now}: the row says so now` }, { e: `${cap(old)} honey: the card said so in May`, c: `${old}: the row said so in month 5` }, { e: "Neither: May has been counted already", c: "Neither: month 5 is closed" }], a: 0,
          why: { e: "You can only look at the card as it is now. The old place is crossed out, and nothing on the card says when.", c: "The report can only read the row as it is now. The old value has been overwritten, and no date says when." } }
          : !real ? { q: { e: `In August you find one more box in the cellar, with "${N}, May" on it and ${jars(late)} in it. You go by the dates on the cards. What does it count as?`, c: `A fact of month 5 arrives late: ${jars(late)} from ${N}'s hive. Which place does it count for?` },
            opts: [{ e: `${cap(now)} honey: the new card is right`, c: `${now}: row 5 is right` }, { e: `${cap(old)} honey: card ${no} was valid in May`, c: `${old}: row ${no} was valid in month 5` }], a: 1,
            why: { e: `The new card only counts from ${MONTH[when]} on. For May, you still look at card ${no}, and that's the wrong one.`, c: `key_for only compares the dates. Row 5 starts in month ${when}, so for month 5 it finds row ${no}, the wrong one.` } }
          : { q: { e: `In August you find one more box in the cellar, with "${N}, May" on it and ${jars(late)} in it. Which card number do you write on it?`, c: `A fact of month 5 arrives late: ${jars(late)} from ${N}'s hive. Which key does it get?` },
            opts: [{ e: `5: the newest card of ${N}'s hive`, c: `5: the newest row of ${N}'s hive` }, { e: `${no}: the card that was valid in May`, c: `${no}: the row that was valid in month 5` }], a: 1,
            why: { e: "The honey is from May, so you need the card that was valid in May. That's what the dates on the cards are for.", c: "The fact is about month 5, so it needs the row that was valid in month 5. That's what valid_from and valid_to are for." } });

      st.see = "end"; const t = truth(inp), s = st.sum, bad = Math.abs(s.field - t.field);
      add([31], st,
        `You take ${sums(s)} to the market. ` + (cross ? real ? `But really it's ${t.field} and ${t.forest}. One word is crossed out on a card, and ${jars(bad)} ${bad === 1 ? "is" : "are"} sold as the wrong honey.` : `That's right, because ${N}'s hive never stood in the ${old}. What was never true may be crossed out: then the old boxes are right, too.`
          : real ? `Every jar is sold as what it really is. The old card says what was true then, the new one what is true now.` : `But really it's ${t.field} and ${t.forest}, because ${N}'s hive never stood in the ${old}. The mistake lives on in the old card.`),
        cross ? real ? `The report says ${csums(s)}. But the honey was found like this: ${csums(t)}. With type 1, a report shows the past with today's values. That's how last year's sales by city can change when a customer moves.` : `The report says ${csums(s)}, and that's right. A value that was never true needs no history. So type 1 is the right choice for corrections.`
          : real ? `The report says ${csums(s)}, and that's right. Each fact leads to the row that was valid in its month. But ${N} has two rows now, so to count the hives, count names and not rows.` : `The report says ${csums(s)}, but really it's ${csums(t)}. Type 2 has kept a value that was never true. For corrections, overwrite it: type 1.`);
      return [boards, st.boxes.map(x => x.no), st.cards.map(x => [NAMES[x.h], x.place, x.from, x.to])];
    },
    draw(st, { inp, code }) {
      const S = [], box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], text = (k, x, y, v) => S.push({ s: "text", k, x, y, v }), small = (k, x, y, v) => S.push({ s: "dot", k, x, y: y + 9, r: .01, v });   // small grey words, centred on y like the others
      const TINT = { field: "color-mix(in srgb,var(--warn) 22%,var(--card));fill-opacity:1", forest: "color-mix(in srgb,var(--ok) 20%,var(--card));fill-opacity:1" }, PIC = { field: "flower", forest: "tree" }, WHITE = "var(--card);fill-opacity:1", { who, when, why, rule } = inp, end = st.see === "end", t = truth(inp);
      const short = m => MONTH[m].slice(0, 3), badge = (k, x, y, v) => { S.push({ s: "circle", k: "o" + k, x, y, r: 8.5, fill: WHITE, line: "var(--ink);stroke-width:1.5" }); text("n" + k, x, y, v); };
      // the cards of the hives
      st.cards.forEach((q, i) => {
        const x = .5 + i * 70, w = 65, cx = x + w / 2, name = NAMES[q.h], hot = st.see === "card" && q.h === who;
        S.push({ s: "poly", k: "card" + i, pts: box(x, 3, w, 68), fill: TINT[q.place], cls: hot ? "on" : "", ...(i < 4 ? { tap: "c" + i, lbl: code ? `Row ${i + 1}, ${name}, ${q.place}: make it about this hive` : `Card ${i + 1}, ${name}'s hive, ${q.place}: make it about this hive` } : {}) });
        badge("c" + i, x + 12.5, 15, String(i + 1)); text("cn" + i, x + 41, 15, name);
        const y = q.was || q.to < EVER || q.from > FIRST ? 39 : 43;
        if (!code) S.push({ s: "pic", k: "cp" + i, pic: "bee", x: x + (q.was ? 11 : 19), y, r: q.was ? 17 : 20 });
        if (q.was) {   // the old place is crossed out, the new one stands next to it (or under it)
          if (code) { small("cw" + i, cx, 31, q.was); text("ct" + i, cx, 44, q.place); S.push({ s: "line", k: "cx" + i, a: [cx - 16, 34], b: [cx + 16, 28], line: "var(--bad);stroke-width:2.5" }); }
          else S.push({ s: "pic", k: "cw" + i, pic: PIC[q.was], x: x + 30, y, r: 18 }, { s: "pic", k: "ct" + i, pic: PIC[q.place], x: x + 51, y, r: 24 }, { s: "line", k: "cx" + i, a: [x + 21, y + 7], b: [x + 39, y - 7], line: "var(--bad);stroke-width:3" });
        } else if (code) text("ct" + i, cx, 38, q.place); else S.push({ s: "pic", k: "ct" + i, pic: PIC[q.place], x: x + 45, y, r: 26 });
        const date = code ? `${q.from} to ${q.to}` : q.to < EVER ? `until ${MONTH[q.to - 1]}` : q.from > FIRST ? `from ${MONTH[q.from]}` : "";
        if (date) { S.push({ s: "poly", k: "cb" + i, pts: box(x + 2, 53, w - 4, 16), fill: WHITE, line: "none" }); small("cd" + i, cx, 61, date); }
      });
      // the boxes, one column for each month
      [5, 6, 7, 8].forEach(m => { const x = (m - FIRST) * 88 + 31, v = code ? "month " + m : MONTH[m]; if (m === st.month && !end) text("d" + m, x, 85, v); else small("d" + m, x, 85, v); });
      if (st.month >= when) S.push({ s: "line", k: "cut", a: [(when - FIRST) * 88 - 3.5, 78], b: [(when - FIRST) * 88 - 3.5, 178], line: "var(--mute);stroke-dasharray:4 4" });
      st.boxes.forEach(q => {
        const x = (q.month - FIRST) * 88 + .5, y = 96 + (q.k === 8 ? 2 : q.k % 2) * 28, mine = q.h === who, ok = really(q.h, q.month, inp) === q.place, late = q.k === 8;
        const cls = st.see === "month" ? (q.month === st.month ? "on" : "") : st.see === "old" ? (mine && q.month < when ? (ok ? "ok" : "bad") : "") : st.see === "late" ? (late ? "on" : "") : end && !ok ? "bad" : "";
        S.push({ s: "poly", k: "box" + q.k, pts: box(x, y, code ? 40 : 61, 24), fill: WHITE, cls }); badge("s" + q.k, x + 12.5, y + 12, String(q.no));
        text("sv" + q.k, x + (code ? 30 : 31), y + 12, String(q.n));
        if (code) text("st" + q.k, x + 61, y + 12, q.place); else S.push({ s: "pic", k: "sj" + q.k, pic: "jar", x: x + 47, y: y + 12, r: 19 }, { s: "pic", k: "st" + q.k, pic: PIC[q.place], x: x + 72, y: y + 12, r: 19 });
      });
      // the count
      const max = every(inp).reduce((n, q) => n + q[2], 0);
      ["field", "forest"].forEach((p, i) => {
        const y = 196 + i * 25, n = st.sum[p], X = v => 68 + 176 * v / max;
        if (code) text("bn" + p, 32, y, p); else { S.push({ s: "pic", k: "bi" + p, pic: PIC[p], x: 11, y, r: 20 }); text("bn" + p, 43, y, p); }
        S.push({ s: "poly", k: "b0" + p, pts: box(68, y - 8, 176, 16), fill: WHITE, line: "var(--inbd);stroke-width:1.5" });
        if (n) S.push({ s: "poly", k: "b1" + p, pts: box(68, y - 8, X(n) - 68, 16), fill: `color-mix(in srgb,var(--${i ? "ok" : "warn"}) 52%,var(--card));fill-opacity:1`, line: "none" });
        text("bv" + p, 259, y, String(n));
        if (end) { S.push({ s: "line", k: "bt" + p, a: [X(t[p]), y - 11], b: [X(t[p]), y + 11], line: "var(--ink);stroke-width:3" }); small("bl" + p, 304, y, `really ${t[p]}`); }
      });
      // what has happened, and what is done about it
      const tab = (k, i, y, v, on, lbl) => { const x = i ? 176 : .5; S.push({ s: "poly", k: "tab" + k, pts: box(x, y, 170, 30), fill: WHITE, cls: on ? "on" : "", tap: k, lbl: lbl + (on ? ", chosen" : "") }, { s: "circle", k: "tr" + k, x: x + 14, y: y + 15, r: 5, fill: on ? "var(--ac)" : WHITE, line: "var(--ac);stroke-width:1.5" }); text("tt" + k, x + 93, y + 15, v); };
      tab("change", 0, 243, code ? "place has changed" : `${NAMES[who]}'s hive moves`, why === "change", code ? "The place has changed" : `${NAMES[who]}'s hive moves`);
      tab("mistake", 1, 243, code ? "place was never right" : "the card was wrong", why === "mistake", code ? "The place was never right" : "The card was wrong from the start");
      tab("cross", 0, 278, code ? "KEEP_HISTORY = False" : "cross out the place", rule === "cross", code ? "KEEP_HISTORY = False" : "Cross out the place");
      tab("new", 1, 278, code ? "KEEP_HISTORY = True" : "write a new card", rule === "new", code ? "KEEP_HISTORY = True" : "Write a new card");
      return [
        { t: "scene", x: [0, 346], y: [0, 310], down: true, h: 324, shapes: S, can: code ? "Press a choice or a row to change it" : "Press a choice or a card to change it", alt: code ? "Rows of dim_hive, the facts of four months, and the report" : "The cards of the beehives, the boxes of four months, and the jars of both kinds of honey" },
        { t: "table", more: true, cap: code ? "dim_hive" : "All the cards", cols: code ? ["key", "name", "place", "valid_from", "valid_to"] : ["No.", "Hive", "Place", "From", "Until"], rows: st.cards.map((q, i) => ({ k: i, cls: st.see === "card" && q.h === who ? "on" : "", cells: code ? [String(i + 1), NAMES[q.h], q.place, String(q.from), String(q.to)] : [String(i + 1), NAMES[q.h], q.place, MONTH[q.from], q.to < EVER ? MONTH[q.to - 1] : "today"] })) },
      ];
    },
    tap(k, st, inp) { return { inp: k === "change" || k === "mistake" ? { ...inp, why: k } : k === "cross" || k === "new" ? { ...inp, rule: k } : { ...inp, who: +k[1] } }; },
    goals: [
      { n: { e: "Sell every jar as the right honey, although a hive moves", c: "Get a report that is right about the past, although a place changes" }, ok: x => x.inp.why === "change" && !wrong(x), by: { inp: make("change", "new") } },
      { n: { e: "Find a case in which crossing out the place is right", c: "Find a case in which type 1 gives the right report" }, ok: x => x.inp.rule === "cross" && !wrong(x), by: { inp: make("mistake", "cross") } },
      { n: { e: "Choose so badly that exactly 16 jars are sold as the wrong honey", c: "Choose so badly that exactly 16 jars count for the wrong place" }, ok: x => wrong(x) === 16, by: { inp: make("change", "cross", 2, 8, 4) } },
    ],
    think: [
      "Before you change something, ask: was it never true, or is it only no longer true? A mistake is overwritten. After a real change, keep the old row if anybody will ask about the past.",
      "Ask what else depends on the thing you change. One new word on a card counts for all its boxes, and there may be hundreds of them.",
      "With a new card, one hive has two cards. So if you want to know how many hives there are, count the names and not the cards.",
      "In an interview, say for each column whether its past matters. A customer's city may need type 2, so that last year's sales by city stay the same after a move. For a corrected spelling, type 1 is enough.",
    ],
    life: [
      "An old school report shows the class you were in then. Nobody writes your new class on it when you move up.",
      "An invoice shows the price and the address of the day on which it was written. If it showed today's, last year's sums would change.",
      "When a friend gets a new phone number, you write over the old one. That's a real change, too, but nobody will ever need the old number again.",
    ],
    map: [
      ["A box of honey", "A fact: key, month, jars"],
      ["The card of a beehive", "A row in the dimension table"],
      ["The number on the card", "The surrogate key"],
      ["The hive's name", "The natural key: the same in both rows"],
      ["\"Kim, May\" on the box from the cellar", "What the source knows: a name and a date, but no key"],
      ["Crossing out the place", "Type 1: overwrite, no history"],
      ["A new card, and \"until June\" on the old one", "Type 2: a new row, and valid_to in the old one"],
      ["Looking up every card and adding up", "A report: join the facts to the dimension, then group by place"],
    ],
    limit: "In a real star, several tables stand around the facts: customers, products, days, shops. You could also write the place on every box. But a customer table can have 30 columns, and then you would copy all of them into every sale. The numbers are invented, and real bees don't stop at the edge of a forest.",
    pre: "",
    py: ({ rule, who, when, boxes, late }) => `dim_hive.clear(); facts.clear()
for name, place in ${JSON.stringify(NAMES.map((n, i) => [n, HOME[i]]))}: new_row(name, place, ${FIRST})
boards, boxes = [], ${JSON.stringify(boxes.map(([h, n]) => [NAMES[h], n]))}
def note(): t = jars_by_place(); boards.append([t["field"], t["forest"]])
for month in range(${FIRST}, 9):
    if month == ${when}:
        change_place("${NAMES[who]}", "${other(HOME[who])}", month)
        note()
    for name, jars in boxes[2 * month - 10:2 * month - 8]: add_fact(name, month, jars)
    note()
add_fact("${NAMES[who]}", ${FIRST}, ${late})
note()
RESULT = [boards, [f[0] for f in facts], [[r["name"], r["place"], r["valid_from"], r["valid_to"]] for r in dim_hive.values()]]`,
  });
})();
