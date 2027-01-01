// ==== dist.quorum ====
{
// Quorums: tell W of N friends, ask R of them. The learner picks who, and tries to miss the news.
(() => {
  const P5 = ["Ana", "Ben", "Cleo", "Dev", "Eli"], OLD = "8:00", NEW = "9:00";
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], code = t => `<code>${t}</code>`;
  const ways = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return k > n ? 0 : Math.round(r); };
  const people = n => n + (n === 1 ? " friend" : " friends"), names = L => and(L.slice().sort().map(i => P5[i])), nodes = L => and(L.slice().sort().map(i => code("n" + i)));
  // keep the two lists as long as W and R say, with friends who can be reached
  const fix = q => {
    q.w = Math.min(q.w, q.n); q.r = Math.min(q.r, q.n); q.away = q.away.filter(i => i < q.n); if (q.away.length >= q.n) q.away.pop();
    const up = [...Array(q.n).keys()].filter(i => !q.away.includes(i));
    const fill = (L, len, pool) => { L = L.filter(i => up.includes(i)); while (L.length > len) L.shift(); for (const i of pool) if (L.length < len && !L.includes(i)) L.push(i); return L; };
    q.told = fill(q.told, q.w, up); q.asked = fill(q.asked, q.r, up.slice().reverse()); return q;
  };
  const S = (n, w, r, away = [], told = [], asked = []) => fix({ n, w, r, away, told, asked });
  const FACE = ["woman", "man", "person", "man", "person"], few = q => q.n - q.away.length < Math.max(q.w, q.r);   // too few can be reached: for you, or for Mia
  PLAY({
    id: "dist.quorum",
    name: { e: "How many friends must know the new time?", c: "Quorums: N replicas, W acks, R answers" },
    story: { e: "The trip now starts at 9:00, not at 8:00. You phone some friends to tell them. Later Mia asks a few of them about it.", c: "A value is kept on N <b>replicas</b>. A write waits for W of them. A read asks R of them and takes the highest version." },
    task: q => few(q) ? { e: "Not everyone can be reached. See what that stops. Then press a friend who is away to bring them back.", c: "Not every replica is up. See what that stops. Then press one that is down to bring it back." }
      : { e: "Guess whether Mia will hear the new time. Then press squares and try to make it turn out the other way.", c: "Guess whether the read returns version 2. Then press cells and try to make it turn out the other way." },
    press: { e: "Press a square to choose who is told or asked. Press a friend to send them away or bring them back.", c: "Press a cell to choose which replicas answer. Press a replica to take it down or bring it back." },
    watch: q => few(q) ? { e: "Who is away. Can you still tell as many as you want? And can Mia still ask enough?", c: "What is down. Are there still enough acks for the write, and enough answers for the read?" }
      : { e: "The lines in the picture. Is there a friend with two of them, one from you and one to Mia?", c: "The lines in the picture. Is there a replica with two, one from the writer and one to the reader?" },
    got: q => few(q) ? { e: "The more friends you insist on, the fewer may be missing. If you insist on everybody, a single friend who is away stops you. So choose a number that leaves some room.", c: "W and R also decide how many replicas may be down: N - W for writes, N - R for reads. If you wait for every replica, a single one that is down stops you." }
      : { e: "Add up how many are told and how many are asked. If that is more than the whole group, somebody is in both, and Mia hears the news. If it isn't, Mia can miss it and not even notice.", c: "If W + R &gt; N, every read set shares a replica with every write set, and the highest version wins. With less, a read can miss the write, and nothing warns you: a stale answer looks like any other." },
    quiz: { q: { e: "You tell 3 of 5 friends and Mia asks 3, so Mia always hears the news. Two more friends join. You still tell 3, and Mia still asks 3. What now?", c: "N = 5, W = 3, R = 3: every read meets the latest write. Now you add two replicas and leave W and R as they are. What happens?" },
      opts: [{ e: "Mia can now miss the news", c: "A read can now be stale" }, { e: "Nothing changes: 3 and 3 is still enough", c: "Nothing changes: W and R are the same" }, { e: "It gets safer: there are more friends to ask", c: "Reads get safer: there are more copies" }], a: 0,
      why: { e: "Now 4 of the 7 don't know the news, and Mia may ask 3 of just those. When the group grows, you have to tell more friends, or Mia has to ask more.", c: "W + R = 6 is not more than N = 7. Up to 4 replicas can be behind, and a read may ask 3 of just those. When N grows, W or R has to grow too." } },
    start: S(5, 3, 2, [], [0, 1, 2], [3, 4]),
    inputs: [
      { k: "w", n: { e: "Friends you tell", c: "W: acks a write waits for" }, t: "range", min: 1, max: 5 },
      { k: "r", n: { e: "Friends Mia asks", c: "R: answers a read waits for" }, t: "range", min: 1, max: 5 },
      { k: "n", n: { e: "Friends in the group", c: "N: replicas" }, t: "pick", num: true, opts: [[3, "3"], [4, "4"], [5, "5"]] },
    ],
    fix,
    check: q => q.no || "",
    tries: [
      { n: { e: "Tell 1, ask 1", c: "N=3, W=1, R=1" }, inp: S(3, 1, 1, [], [0], [2]) },
      { n: { e: "Tell 2 of 3, ask 2 of 3", c: "N=3, W=2, R=2" }, inp: S(3, 2, 2, [], [0, 1], [1, 2]) },
      { n: { e: "Tell all, but one is away", c: "W=N, one replica down" }, inp: S(3, 3, 1, [1]) },
    ],
    random(r) { const d = k => Math.floor(r() * k), n = 3 + d(3), mix = () => P5.map((_, i) => [r(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]); return S(n, 1 + d(n), 1 + d(n), r() < .3 ? [d(n)] : [], mix(), mix()); },
    hint: { e: "Press a square in the table to choose who is told and who is asked. Try to make Mia miss the news. Press a friend in the picture to send them away.", c: "Press a cell to choose which replicas answer the write and the read. Press a replica to take it down or bring it back." },
    code: R`# each replica holds (version, value)
class Store:
    def __init__(self, n, w, r):
        self.w, self.r = w, r
        self.replicas = [(1, "8:00")] * n

    def write(self, new, answering):
        acks = 0
        for i in answering:
            self.replicas[i] = new
            acks += 1
            if acks == self.w:
                return True
        return False    # too few acks

    def read(self, answering):
        answers = []
        for i in answering:
            answers.append(self.replicas[i])
            if len(answers) == self.r:
                return max(answers)  # newest
        return None    # too few answers`,
    run({ n, w, r, away, told, asked }, add) {
      const s = { vals: Array(n).fill(1), told: [], asked: [], now: null, msg: null, by: null, got: 0, done: false, fail: false }, up = n - away.length, safe = w + r > n;
      const gone = away.length ? [` ${names(away)} can't be reached.`, ` ${nodes(away)} ${away.length > 1 ? "are" : "is"} down.`] : ["", ""];
      add([4, 5], s, `All ${n} friends remember plan 1: ${OLD}. Plan 2 is ${NEW}, and you want ${w === n ? "every one of them" : w === 1 ? "one of them" : w + " of them"} to know it before you stop phoning.${gone[0]}`, `${code(`N = ${n}, W = ${w}, R = ${r}`)}. Every replica holds version 1, ${OLD}.${gone[1]}`);
      told.forEach((i, k) => {
        s.vals[i] = 2; s.told.push(i); s.now = i; s.by = "you"; s.msg = { k: "w" + k, a: "you", b: "p" + i, e: "plan 2: " + NEW, c: "write v2" };
        const full = k + 1 === w, left = w - k - 1;
        add((k ? [] : [8]).concat(9, 10, 11, 12, full ? 13 : []), s,
          full ? `${P5[i]} knows${k ? " too" : " now"}. ${w === n ? "Everyone has heard it now." : `That's ${w === 1 ? "one" : w}, so you stop. ${people(n - w)} still ${n - w === 1 ? "believes" : "believe"} ${OLD}.`}` : k ? `${P5[i]} has heard it now. You still want ${left} more, in case some of them can't be asked later.` : `${P5[i]} repeats it: "Plan 2, at ${NEW}." So you can be sure that it arrived. ${left} more to go.`,
          full ? `${code(`acks == ${w}`)}, so ${code("write")} returns True${n - w ? " without waiting for the others" : ""}. ${n - w ? `${n - w === 1 ? "One replica is" : n - w + " replicas are"} still on version 1.` : "No replica is on version 1 any more."}` : `${code("n" + i)} stores version 2 and confirms: ${code(`acks = ${k + 1}`)}. The write isn't finished before W confirm.`);
      });
      if (told.length < w) {
        s.fail = true; s.msg = null; s.now = null;
        add([9, 14], s, `You wanted ${w} friends to know, but only ${up} can be reached. So you can't call it settled, although ${names(told)} already ${told.length > 1 ? "have" : "has"} the new time.`, `Only ${up} of the ${w} acks came, so ${code("write")} returns False. It isn't undone: ${nodes(told)} still ${told.length > 1 ? "hold" : "holds"} version 2.`,
          { q: { e: `You have ${told.length} of the ${w} you wanted, and nobody else can be reached. Is the new time settled?`, c: `No more replicas answer: ${told.length} of ${w} acks. What does write return?` }, opts: [{ e: "Yes, the rest will hear it later", c: "True, the rest will follow" }, { e: "No, not yet", c: "False" }, { e: "No, and the others forget it again", c: "False, and version 1 is put back" }], a: 1, why: { e: `Waiting for ${w} out of ${n} means that ${n - w === 0 ? "a single missing friend is enough to stop you" : `${n - w} may be missing, not more`}.`, c: `A write survives N - W = ${n - w} ${n - w === 1 ? "replica that is" : "replicas that are"} down. Those that stored the value keep it.` } });
      }
      asked.forEach((i, k) => {
        s.asked.push(i); s.now = i; s.by = "mia"; const nw = s.vals[i] === 2, tt = nw ? NEW : OLD; s.msg = { k: "r" + k, a: "p" + i, b: "mia", e: `plan ${s.vals[i]}: ${tt}`, c: `v${s.vals[i]} ${tt}` };
        const first = !s.asked.some(j => j !== i && s.vals[j] === s.vals[i]), short = asked.length < r;   // nobody has given this answer before; there will be too few answers
        const need = n - w + 1, o = [...new Set([need, need - 1 || need + 1, need + 1 <= n ? need + 1 : n - 1])].filter(x => x > 0 && x <= n).sort((a, b) => a - b);
        add((k ? [] : [17]).concat(18, 19, 20), s, nw ? first ? `${P5[i]} says ${NEW}, and that it's plan 2. ${short ? `The higher number is the newer plan. But Mia wants ${r} answers, to be sure.` : "One friend who knows is enough, because the higher number is the newer plan."}` : `${P5[i]} knows plan 2 as well. ${short ? `Mia still wants ${r - k - 1} more.` : "One of them would have been enough."}` : !first ? `${P5[i]} says ${OLD} too. Hearing it more than once makes it sound right, but that proves nothing.` : `${P5[i]} says ${OLD}, and means it. Nobody who missed the news knows that they missed it.`,
          nw ? `${code("n" + i)} answers ${code(`(2, "${NEW}")`)}${first ? ". The version number says how new it is." : short ? ` as well. But ${code("read")} waits for ${r} answers.` : " as well. One such answer is enough."}` : !first ? `${code("n" + i)} answers ${code(`(1, "${OLD}")`)} as well. Agreement among stale replicas is still stale.` : `${code("n" + i)} answers ${code(`(1, "${OLD}")`)}. A stale replica can't tell that it is stale.`,
          !k && !s.fail && n > w && o.length > 1 ? { q: { e: `${w} of ${n} ${w === 1 ? "knows" : "know"} the news. How many must Mia ask to be sure, whoever they are${away.length ? ", even once everybody is back" : ""}?`, c: `W = ${w}, N = ${n}. What is the smallest R that always meets the newest version${away.length ? ", even once all replicas are up" : ""}?` }, opts: o.map(String), a: o.indexOf(need), why: { e: `${people(n - w)} missed it. Ask one more than that, and at least one answer must be the new one.`, c: `${n - w} ${n - w === 1 ? "replica has" : "replicas have"} the old version, so R must be ${n - w} + 1. That is the rule R + W &gt; N.` } } : null);
      });
      const both = s.asked.filter(i => s.told.includes(i)), all = ways(up, r), miss = ways(up - told.length, r), none = asked.length < r;
      s.done = true; s.msg = null; s.now = null; s.got = none ? 0 : Math.max(...s.asked.map(i => s.vals[i]));
      const mixed = both.length && both.length < asked.length, odds = miss ? `Of the ${all} ways to choose ${r} of the ${up}${up < n ? " who can be reached" : ""}, ${miss} ${miss === 1 ? "misses" : "miss"} it.` : "", oddsC = odds.replace("who can be reached", "that are up");
      const q = none ? null : mixed ? { q: { e: `Mia has heard ${OLD} and ${NEW}. Which one does Mia believe?`, c: `The answers hold versions 1 and 2. Which one does read return?` }, opts: [{ e: "The one heard most often", c: "The most common one" }, { e: "The one heard last", c: "The last one that arrived" }, { e: "The one from the newest plan", c: "The one with the highest version" }], a: 2, why: { e: "Several friends can be out of date together. The number of the plan settles it, not a vote.", c: "Stale replicas can be in the majority. Python compares tuples by the first item, so max picks the highest version." } }
        : both.length ? null : { q: { e: "Both plans exist, but what does Mia notice?", c: "What does read return, and does it notice a problem?" }, opts: [{ e: `Nothing. Mia comes at ${OLD}`, c: `Version 1, without any warning` }, { e: "That the answers are old, and asks on", c: "It sees that they are stale and asks another replica" }, { e: "That something is missing", c: "None, since version 2 is missing" }], a: 0, why: { e: "Everyone Mia asked agrees. An old answer looks exactly like a good one.", c: "All answers are version 1, so max is version 1. A stale read is not an error." } };
      const press = [" Now try other squares.", " Now press other cells."], later = told.length + r > n, back = away.length > 1 ? "are back" : "is back";   // later: is it certain, too, when everybody is back?
      add(none ? [18, 22] : [21], s,
        none ? `Mia wants ${r} answers and can reach only ${up}. So Mia has no answer yet, and waits until ${r - up < n - up ? "enough of them are" : names(away) + (away.length > 1 ? " are" : " is")} back. That is the price of wanting so many.`
          : both.length ? `Mia trusts the newest plan: ${NEW}. ${safe && !s.fail ? `${w} told and ${r} asked is more than ${n}, so somebody is always in both groups. This time: ${names(both)}. Can you find squares that miss?` : `This time ${names(both)} knew. ${miss ? odds + press[0] : s.fail && later ? `${told.length} told and ${r} asked is more than ${n}, so nobody can miss it, even once ${names(away)} ${back}.` : `Nobody can miss it while ${names(away)} ${away.length > 1 ? "are" : "is"} away. ${s.fail ? `But ${told.length} told and ${r} asked is not more than ${n}, so that can change later.` : "Bring them back and try again."}`}`}`
            : `Mia comes at ${OLD}, an hour early, because everyone Mia asked had missed the news. ${odds} Press other squares, or open <b>Change it</b> and let Mia ask more.`,
        none ? `Only ${up} of ${r} answers came, so ${code("read")} returns None. Reads survive N - R = ${n - r} ${n - r === 1 ? "replica that is" : "replicas that are"} down.`
          : both.length ? `${code("max(answers)")} is ${code(`(2, "${NEW}")`)}. ${safe && !s.fail ? `W + R = ${w + r} is more than ${n}, so every read set shares a replica with every write set. Here: ${nodes(both)}.` : s.fail ? later ? `${code("write")} returned False, but ${told.length} replicas have it, and ${told.length} + ${r} is more than ${n}. So no read can miss it, even once ${nodes(away)} ${back}.` : `No read can miss it while ${nodes(away)} ${away.length > 1 ? "are" : "is"} down. But the write failed, and ${told.length} + ${r} is not more than ${n}: later, a read can be stale.` : `Lucky: ${nodes(both)} had it. ${miss ? oddsC + press[1] : `No read can miss it while ${nodes(away)} ${away.length > 1 ? "are" : "is"} down, but the setting doesn't promise it.`}`}`
            : `A <b>stale read</b>: version 1. ${s.fail ? "The write had failed, so it promised nothing." : `W + R = ${w + r} is not more than ${n}, so the two sets can miss each other.`} ${oddsC}`, q);
      return [told.length === w, none ? null : [s.got, s.got === 2 ? NEW : OLD], s.vals.map(v => [v, v === 2 ? NEW : OLD])];
    },
    draw(s, { inp, code: C }) {
      const { n, w, r, away, told, asked } = inp, X = i => 180 + (i - (n - 1) / 2) * (n > 4 ? 70 : 82), both = s.asked.filter(i => s.told.includes(i));
      const ids = [...Array(n).keys()], nm = i => C ? "n" + i : P5[i], rows = C ? ["write", "read"] : ["You tell", "Mia asks"], holds = i => away.includes(i) ? (C ? "down" : "away") : (C ? `v${s.vals[i]} ` : "") + (s.vals[i] === 2 ? NEW : OLD);
      const cell = (i, plan, did, t, word) => ({ v: away.includes(i) ? holds(i) : plan.includes(i) ? word : "-", tap: t + i, lbl: `${rows[t === "t" ? 0 : 1]} ${nm(i)}: ${plan.includes(i) ? "chosen, press to swap" : away.includes(i) ? holds(i) : "press to choose"}`, cls: away.includes(i) ? "dim" : !plan.includes(i) ? "" : s.got === 2 && both.includes(i) ? "ok" : did.includes(i) ? "seen" : "wait" });
      return [
        { t: "graph", h: 190, mw: 520, alt: C ? "Two clients and the replicas" : "You, Mia and the friends", nodes: [
          { k: "you", x: 90, y: 27, pic: C ? "laptop" : "person", pw: 46, lab: "left", v: C ? "writer" : "You", cls: s.fail ? "bad" : s.by === "you" && !s.done ? "on" : "" },
          { k: "mia", x: 270, y: 27, pic: C ? "laptop" : "woman", pw: 46, lab: "right", v: C ? "reader" : "Mia", cls: s.done ? (s.got === 2 ? "ok" : "bad") : s.by === "mia" ? "on" : "" },
          ...ids.map(i => ({ k: "p" + i, x: X(i), y: 131, pic: C ? "database" : FACE[i], pw: 46, v: nm(i), tap: "a" + i, lbl: `${nm(i)}, ${holds(i)}: ${away.includes(i) ? "press to bring back" : C ? "press to take down" : "press to send away"}`, sub: holds(i), cls: away.includes(i) ? "dim" : i === s.now ? "on" : s.got === 2 && both.includes(i) ? "ok" : s.vals[i] === 2 ? "seen" : "" }))],
          edges: [...s.told.map(i => ({ a: "you", b: "p" + i, k: "w" + i, cls: s.by === "you" && i === s.now ? "on" : "seen" })), ...s.asked.map(i => ({ a: "p" + i, b: "mia", k: "r" + i, cls: s.by === "mia" && i === s.now ? "on" : "seen" }))],
          msgs: s.msg ? [{ k: s.msg.k, a: s.msg.a, b: s.msg.b, v: C ? s.msg.c : s.msg.e, stop: .55 }] : [] },
        { t: "grid", can: C ? "Press a cell to choose who answers" : "Press a square to choose who", rows, cols: ids.map(nm), cells: [ids.map(i => cell(i, told, s.told, "t", C ? "W" : "yes")), ids.map(i => cell(i, asked, s.asked, "q", C ? "R" : "yes"))] },
        { t: "vars", more: true, items: [[C ? "W + R" : "Told + asked", `${w} + ${r} = ${w + r}`, w + r > n ? "ok" : ""], [C ? "N" : "Friends", n], [C ? "in both sets" : "In both groups", s.done ? both.length ? both.slice().sort().map(nm).join(", ") : C ? "none" : "nobody" : "?", s.done ? both.length ? "ok" : "bad" : ""]] },
      ];
    },
    tap(k, s, q) {
      const t = k[0], i = +k.slice(1);
      if (t === "a") { if (!q.away.includes(i) && q.away.length + 1 >= q.n) q.no = "Somebody has to be there. Bring another one back first."; q.away = q.away.includes(i) ? q.away.filter(x => x !== i) : q.away.concat(i); return { inp: q.no ? q : fix(q) }; }
      const f = t === "t" ? "told" : "asked", L = q[f];
      if (q.away.includes(i)) q.no = "This one can't be reached. Press the drawing above to bring them back.";
      else if (L.includes(i)) { const o = [...Array(q.n).keys()].find(x => !L.includes(x) && !q.away.includes(x)); if (o === undefined) q.no = "Everyone who can be reached is already chosen. To choose fewer, open Change it."; else q[f] = L.filter(x => x !== i).concat(o); }
      else q[f] = L.slice(1).concat(i);
      return { inp: q };
    },
    goals: [
      { n: { e: "One friend is away. Still tell and ask enough so that Mia can't miss the news, even once that friend is back", c: "With one replica down, let write and read succeed, and let no read be stale even once it is back" }, ok: x => x.end && x.inp.away.length > 0 && x.result[0] && !!x.result[1] && x.inp.w + x.inp.r > x.inp.n, by: { inp: S(5, 3, 3, [4]) } },
      { n: { e: "Tell 4 of 5 friends, and Mia still gets the old time", c: "Get a stale read with N = 5 and W = 4" }, ok: x => x.end && x.inp.n === 5 && x.inp.w === 4 && !!x.result[1] && x.result[1][0] === 1, by: { inp: S(5, 4, 1, [], [0, 1, 2, 3], [4]) } },
      { n: { e: "Tell only 1 friend, and make it impossible to miss the news", c: "Use W = 1 so that no read can be stale" }, ok: x => x.end && x.inp.w === 1 && x.result[0] && !!x.result[1] && x.inp.r === x.inp.n, by: { inp: S(3, 1, 3) } },
    ],
    think: ["Ask: <b>how many could have missed it?</b> Then ask one more. That is the whole rule R + W &gt; N.", "You can move the work: tell many and ask few, or tell few and ask many. Choose by what happens more often.", "Then count who may be missing: N - W when writing, N - R when reading. Waiting for everybody means that one missing server stops you.", "Overlap only helps if you can see which answer is newer, so every value needs a <b>version number</b>."],
    life: ["Some databases that keep copies on several servers, such as Cassandra, let you choose how many must answer each write and each read.", "Clusters that elect a leader by vote need votes from more than half of all members. Two majorities always share a member, so there can't be two winners in one round.", "Many clubs and parliaments may only decide when enough members are in the room. That number is called a quorum too."],
    map: [["A friend who remembers the time", "A replica"], ["You, phoning around", "The write: it waits for W acks"], ["Mia, asking around", "The read: it waits for R answers"], ["Plan 1, plan 2", "The version number"], ["A friend who was told and is asked", "The overlap of the two sets"], ["A friend who is away", "A replica that is down"]],
    limit: "Real systems send a write to all replicas at once and go on after the first W confirm. The others usually get it a moment later, and repair jobs fix the rest. The rule alone is also not enough when two people write at the same time, or when stand-in servers accept writes.",
    py: ({ n, w, r, told, asked }) => `s = Store(${n}, ${w}, ${r})\nok = s.write((2, "${NEW}"), ${JSON.stringify(told)})\ngot = s.read(${JSON.stringify(asked)})\nRESULT = [ok, got, s.replicas]`,
  });
})();
}
