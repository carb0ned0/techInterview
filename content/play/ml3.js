// ==== ml.rl ====
// What an agent learns from rewards alone: you set what brings marbles, and real Q-learning finds the plan that brings the most, loopholes included.
(() => {
  const TURNS = 20, NIGHTS = 40, co = t => `<code>${t}</code>`;
  // the eight arrows, in the order of STEP in the code
  const ARROWS = [[3, "put"], [3, "stop"], [2, "put"], [2, "stop"], [1, "put"], [1, "stop"], [0, "stop"], [0, "tip"]], STOP0 = 6, TIP = 7, RING = [0, 2, 4, TIP], TIDY = [0, 2, 4, STOP0];
  const from = toys => ARROWS.map((a, i) => i).filter(i => ARROWS[i][0] === toys);
  const effect = (i, R) => { const [toys, act] = ARROWS[i]; return act === "put" ? [toys - 1, R.put] : act === "tip" ? [3, R.out ? -3 * R.out : 0] : [null, toys ? 0 : R.done]; };
  // one evening, the same loop as episode() in the code. It gives back every move, with all numbers as they are after it
  function episode(q, tried, R, exploreAt) {
    const moves = []; let toys = 3, total = 0;
    for (let turn = 0; turn < TURNS; turn++) {
      const options = from(toys).sort((a, b) => tried[a] - tried[b]);
      let i = options.reduce((a, b) => q[b] > q[a] ? b : a);
      if (turn === exploreAt) i = options[0];
      tried[i]++;
      const [after, reward] = effect(i, R), later = after === null ? 0 : Math.max(...from(after).map(k => q[k]));
      q[i] = reward + R.gamma * later; total += reward;
      moves.push({ i, reward, later, total, at: after === null ? toys : after, q: q.slice() });
      if (after === null) break;
      toys = after;
    }
    return { moves, total, toys };
  }
  function learn(R) {
    const q = ARROWS.map(() => 0), tried = ARROWS.map(() => 0), nights = [];
    for (let n = 0; n < NIGHTS; n++) nights.push(episode(q, tried, R, n % TURNS));
    return { nights, last: episode(q, tried, R, -1), q };
  }
  const WEEKS = { used: null, total: null, at: 3 };   // a step about many evenings: the picture shows the start of the next one
  const planOf = q => RING.slice(0, 3).every(i => q[i] <= 0) ? "none" : q[TIP] > q[STOP0] ? "loop" : "stop";
  const num = (v, d) => { const x = +(Math.abs(v) + 1e-9).toFixed(d); return (v < 0 && x ? "−" : "") + x; }, E = v => num(v, 1), C = v => num(v, 2).replace("−", "-");
  // one decimal is enough, except where a number would then look equal to the one it's compared with (1.95 against 2), or where a printed sum wouldn't add up
  const clear = (v, than) => E(v) === E(than) && Math.abs(v - than) > 1e-9 ? num(v, 2) : E(v);
  const sum = (a, b, than) => { const n = t => +t.replace("−", "-"), [one, two] = [1, 2].map(d => [a, b, a + b].map(v => num(v, d))); return Math.abs(n(one[0]) + n(one[1]) - n(one[2])) < 1e-9 && clear(a + b, than) === one[2] ? one : two; };
  const tipNum = (v, R, done) => sum(-3 * R.out, v + 3 * R.out, done)[2];
  const mb = n => n === 1 ? "1 marble" : n + " marbles", Q = i => co(`q[${ARROWS[i][0]}, "${ARROWS[i][1]}"]`);

  PLAY({
    id: "ml.rl",
    name: { e: "The jar is full of marbles. Why is the floor full of toys?", c: "Q-learning finds the loophole in your reward" },
    story: { e: "You want an empty floor. Nico is four: he doesn't ask what you want. He tries things, and remembers what brings marbles.", c: "An agent learns from rewards alone. You write the reward function, and Q-learning finds the policy that gets the most out of it." },
    task: { e: "Press Next: what does your rule for marbles teach Nico? Then change it, until he stops with an empty floor.", c: "Press Next: which policy does it learn? Then change a reward, until it stops with 0 toys." },
    press: { e: "Press a card to change how many marbles that brings or costs.", c: "Press a reward to change <code>PUT</code>, <code>OUT</code> or <code>DONE</code>." },
    watch: { e: "The numbers on the arrows. Each one also counts what comes after it.", c: "How each value in <code>q</code> takes in the best value that comes after it." },
    got: R => !R.put && !R.done ? R.out ? { e: "Nico learns only from marbles. Losing some taught him what not to do. But nothing brings any, so he can't find out what you want.", c: "The penalty taught the agent to avoid <code>\"tip\"</code>, and nothing else. No action is worth more than 0, so nothing leads it to your goal." }
        : { e: "Nico learns only from marbles. If nothing brings any, he can't find out what you want.", c: "Without rewards there is nothing to learn: all values stay at 0, and no action is better than another." }
      : planOf(learn(R).q) === "stop" ? { e: "Nico still doesn't know what you want. He does what is worth the most to him, and marbles that come later count too. With this rule, the best for him is an empty floor.", c: "Q-learning found the best policy for your reward function. Only this time, that's also what you want. An action counts with all that follows: <code>reward + GAMMA * later</code>." }
      : { e: "Nico didn't learn what you want. He learned what is worth the most to him: marbles now, and also those that come later, which count less. So look at what your rule really pays for.", c: "Q-learning found the best policy for your reward function, not for your goal. An action counts with all that follows: <code>reward + GAMMA * later</code>. So a loop that pays can beat the goal." },
    quiz: { q: "A robot vacuum gets one point for every crumb it picks up. It can also empty its dust box on the floor. Which plan brings it the most points?",
      opts: ["Empty the box, clean it all up, and start again", "Clean every room once, as fast as it can, then rest", "Go to the dirtiest room first, then to the others"], a: 0,
      why: "On a clean floor there are no points left. Crumbs from its own box bring points again and again, without end. Points for every minute with a clean floor would be closer to what you want." },
    start: { put: 1, out: 0, done: 0, gamma: .9 },
    inputs: [
      { k: "put", n: { e: "A toy goes into the box: it brings", c: "PUT" }, t: "range", min: 0, max: 2, fmt: (v, c) => c ? v : mb(v) },
      { k: "out", n: { e: "A toy falls out: it costs", c: "OUT (taken away for each toy)" }, t: "range", min: 0, max: 2, fmt: (v, c) => c ? v : mb(v) },
      { k: "done", n: { e: "He stops with an empty floor: it brings", c: "DONE" }, t: "range", min: 0, max: 10, fmt: (v, c) => c ? v : mb(v) },
      { k: "gamma", n: { e: "One move later, a marble counts for him", c: "GAMMA" }, t: "range", min: .5, max: .9, step: .1, fmt: v => (+v).toFixed(1) },
    ],
    fix(n) { n.gamma = +(+n.gamma).toFixed(1); return n; },
    tries: [
      { n: { e: "2 marbles for each toy", c: "PUT = 2" }, inp: { put: 2, out: 0, done: 0, gamma: .9 } },
      { n: { e: "5 more for an empty floor", c: "DONE = 5" }, inp: { put: 1, out: 0, done: 5, gamma: .9 } },
      { n: { e: "A toy that falls out costs 1", c: "OUT = PUT" }, inp: { put: 1, out: 1, done: 0, gamma: .9 } },
      { n: { e: "Only the empty floor counts", c: "Only DONE pays" }, inp: { put: 0, out: 0, done: 5, gamma: .9 } },
    ],
    random(r) { const pick = (...L) => L[Math.floor(r() * L.length)]; return { put: pick(0, 1, 1, 1, 2, 2), out: pick(0, 0, 1, 2), done: pick(0, 2, 4, 5, 6, 8, 10), gamma: pick(.9, .9, .9, .8, .7, .5) }; },
    hint: { e: "Press the cards under the picture, or move a slider here. The number on the arrow \"tip it out\" shows what the circle is worth to him.", c: "Press the rewards under the picture, or move a slider here. Compare <code>q[0, \"tip\"]</code> with <code>q[0, \"stop\"]</code>." },
    code: ({ put, out, done, gamma }) => `PUT, OUT, DONE = ${`${put}, ${out}, ${done}`.padEnd(8)}  # reward: toy in, toy out, tidy
GAMMA = ${gamma}
STEP = {           # (toys, action): (next toys, reward)
    (3, "put"): (2, PUT), (3, "stop"): (None, 0),
    (2, "put"): (1, PUT), (2, "stop"): (None, 0),
    (1, "put"): (0, PUT), (1, "stop"): (None, 0),
    (0, "stop"): (None, DONE), (0, "tip"): (3, -3 * OUT)}

def episode(q, tried, explore_at=None):
    toys, total = 3, 0
    for turn in range(${TURNS}):
        options = [k for k in STEP if k[0] == toys]
        options.sort(key=tried.get)       # least tried first
        choice = max(options, key=q.get)  # exploit
        if turn == explore_at:
            choice = options[0]           # explore
        tried[choice] += 1
        after, reward = STEP[choice]
        nexts = [q[k] for k in q if k[0] == after]
        later = max(nexts, default=0)     # after the end: 0
        q[choice] = reward + GAMMA * later
        total += reward
        if after is None:
            break
        toys = after
    return total, toys

def learn(episodes=${NIGHTS}):
    q, tried = dict.fromkeys(STEP, 0), dict.fromkeys(STEP, 0)
    for n in range(episodes):
        episode(q, tried, explore_at=n % ${TURNS})
    return q, episode(q, tried)           # no exploring`,
    run(R, add) {
      const { nights, last, q } = learn(R), { put, out, done, gamma: g } = R, plan = planOf(q), N1 = nights[0].moves, first = nights[0].total;
      const PICK = [11, 12, 13, 14], TRY = [11, 12, 13, 15, 16], LEARN = [17, 18, 19, 20, 21, 22], END = [23, 24];
      const s = { q: ARROWS.map(() => 0), at: 3, eve: "1", total: 0, used: null, trail: [], fresh: [], upd: null, plan: null };
      // show the picture after move m; trail: the arrows used so far this evening
      const see = (eve, m, trail, fresh, more = {}) => Object.assign(s, { eve: String(eve), q: m.q, at: m.at, total: m.total, used: m.i, trail, fresh, upd: { i: m.i, reward: m.reward, later: m.later, v: m.q[m.i] }, plan: null }, more);
      const night = n => nights[n - 1], path = (n, k = 99) => night(n).moves.slice(0, k).map(m => m.i);
      // the numbers at the end of evening n, with the last move on one of these arrows
      const lastOn = (n, arrows) => { const M = night(n).moves; return { ...(M.filter(m => arrows.includes(m.i)).pop() || M[M.length - 1]), q: M[M.length - 1].q }; };

      add([29], s, `Four pictures of Nico's room: with 3, 2, 1 or no toys on the floor. Each arrow is something he can do. He hasn't tried anything yet, so he expects 0 marbles from all of them.`,
        `Four states: how many ${co("toys")} are on the floor. Each arrow is an action, with its value in ${co("q")}: what the agent expects from it. Nothing has been tried, so all are 0.`);
      see(1, N1[0], [0], [0]);
      add([...PICK, ...LEARN, 25], s, put ? `Nico puts a toy into the box, and ${mb(put)} ${put === 1 ? "falls" : "fall"} into the jar. He remembers that: on this arrow, there's now a ${put}.` : `Nico puts a toy into the box. No marble falls into the jar, because your rule gives none for that. The arrow stays at 0.`,
        put ? `The first action is ${co('"put"')}, and the reward is ${put}. In the next state all values are still 0, so ${Q(0)} = ${put} + ${g} * 0 = ${put}.` : `The first action is ${co('"put"')}, and its reward is ${co("PUT")} = 0. The next state has only zeros, so ${Q(0)} stays at 0.`);
      see(1, N1[2], [0, 2, 4], [2, 4]);
      add([11, ...LEARN, 25], s, put ? `The next two toys bring ${mb(put)} each. So far, every arrow only counts its own ${put === 1 ? "marble" : "marbles"}. He doesn't see yet that one toy leads to the next.` : `The same with the next two toys. He has no idea if this leads anywhere.`,
        put ? `${Q(2)} and ${Q(4)} are ${put} as well. When they were set, the value of the state after them was still 0.` : `Two more actions with a reward of 0, and only zeros after them. Nothing in ${co("q")} changes.`);
      see(1, N1[3], path(1), [STOP0]);
      add([...PICK, ...LEARN, ...END, 26], s,
        !put && !done ? `The floor is empty, and he stops for today. Still no marble. So Nico can't tell whether any of this was good.`
          : !put ? `The floor is empty, he stops, and suddenly ${mb(done)} ${done === 1 ? "falls" : "fall"} into the jar! He remembers that: this last arrow says ${done} now.`
            : `The floor is empty, and he stops for today.${done ? ` That brings ${done} more.` : ""} ${mb(first)} in the jar, not one toy on the floor: just what you wanted.`,
        `${co('"stop"')} in state 0 pays ${co("DONE")} = ${done}. ${co("after")} is None: the episode is over, so nothing is added for later. ${put || done ? `The ${co("total")} is ${first}.` : `The ${co("total")} is 0, so the agent has learned nothing.`}`);

      if (put) {
        // evenings 2 and 3: the numbers begin to count what follows, and stopping early brings less
        see(2, night(2).moves[0], [0], [0]);
        add([30, 31, ...PICK, ...LEARN, 25], s, `Evening 2, the first toy again. Now this arrow gets ${E(s.q[0])}: ${put} for this toy, and ${E(g * put)} for the next one. A marble that comes one move later counts only ${g}, because he doesn't like waiting.`,
          `Episode 2. Now ${co("later")} is ${put}, the best value in state 2. So ${Q(0)} = ${put} + ${g} * ${put} = ${C(s.q[0])}. ${co("GAMMA")} makes what comes later count less.`,
          { q: { e: `${mb(first)} on the first evening. Does Nico know now how to get the most marbles?`, c: `The first episode brought ${first}. Does the agent know the best policy now?` }, opts: [{ e: "No, he has tried only one way", c: "No: it has to explore as well" }, { e: "Yes, he has found the way", c: "Yes: from now on, only exploit" }], a: 0, why: { e: "What he has never tried, he can't compare. So he has to try other things too, even if most of them bring less.", c: "An action that was never tried still has the value 0, whatever it's really worth. Only exploring can correct that." } });
        see("2 and 3", night(3).moves[2], path(3), [3, 5]);
        add([30, 31, 11, 12, 13, 15, 16, ...END], s, `But now and then he tries something new. On evenings 2 and 3 he stops early, while there are still toys on the floor. That brings nothing, so these arrows stay at 0.`,
          `On turn ${co("explore_at")}, the agent takes the action it has tried least. In episodes 2 and 3 that's ${co('"stop"')} in states 2 and 1. It pays 0, so exploring has only cost something so far.`);
        // evening 4: the box is tipped out for the first time
        const M4 = night(4).moves, t = M4[3], v3 = t.later, vt = t.q[TIP], low = M4[2];
        see(4, { ...t, q: low.q }, [0, 2, 4, TIP], [], { upd: { i: 4, reward: low.reward, later: low.later, v: low.q[4] } });
        add([30, 31, ...TRY, 17, 18], s, `Evening 4. The floor is empty again, and he tries something he has never done: he tips the box out. ${out ? `That costs him ${mb(3 * out)}.` : "No marble for that."}`,
          `Episode 4 explores in state 0: ${co('"tip"')} has never been tried. The reward is ${co("-3 * OUT")} = ${-3 * out || 0}, and all 3 toys are on the floor again.`);
        const wins = vt > done, [cost, soon, both] = sum(-3 * out, g * v3, done);
        see(4, t, [0, 2, 4, TIP], [TIP]);
        add([19, 20, 21, 22, 25], s, `Three toys are on the floor again, and from there he expects ${E(v3)}. One move later, that counts ${g} times as much: ${soon}. So this arrow gets ${out ? `${cost} + ${soon} = ${both}` : `${both}, without a single marble`}. ${wins ? `Stopping has only ${done}.` : `Stopping has ${done}, and that's more.`}`,
          `${co("later")} is the best value in state 3: ${C(v3)}. So ${Q(TIP)} = ${-3 * out || 0} + ${g} * ${C(v3)} = ${C(vt)}. ${wins ? `That beats ${Q(STOP0)} = ${done}, although the reward itself was ${out ? "negative" : "0"}.` : `${Q(STOP0)} = ${done} is still better.`}`,
          { q: { e: out ? `Tipping the box out has cost ${mb(3 * out)}. Which number belongs on that arrow now?` : "Tipping the box out has brought no marble. Which number belongs on that arrow now?", c: `The reward for "tip" was ${-3 * out || 0}. What does q[0, "tip"] become?` },
            opts: [{ e: `${E(-3 * out - g * v3)}: now all the work was for nothing`, c: `${C(-3 * out - g * v3)}, because the work is undone` }, { e: out ? `${E(-3 * out)}: that's what it cost` : "0: it brought nothing", c: out ? `${-3 * out}, the reward` : "0, the reward" }, { e: `${both}: three toys can bring marbles again`, c: `${C(vt)}, because state 3 has a value` }], a: 2,
            why: { e: `A move counts with what comes after it. From three toys on the floor he expects ${E(v3)}, and one move later that counts ${g} times as much: ${soon}.`, c: `The target is reward + GAMMA * later, and later is the best value in the next state: ${C(v3)}.` } });
        const n4 = night(4), e4 = n4.moves[n4.moves.length - 1];
        see(4, e4, path(4), []);
        add([11, 14, 21, 22, ...(wins ? [11] : END), 26], s, wins ? `So he goes round and round: toys in, box out, toys in. At bedtime there are ${mb(n4.total)} in the jar, and all three toys lie on the floor.` : `He puts the three toys away once more, and stops. ${mb(n4.total)} this evening: ${n4.total > first ? "more than" : n4.total < first ? "fewer than" : "just as many as"} on the first one.`,
          wins ? `From here on, ${co("max")} picks ${co('"tip"')} in state 0. The episode runs into its limit of ${TURNS} turns: ${co("total")} is ${n4.total}, with 3 ${co("toys")} on the floor.` : `Back in state 0, ${co("max")} picks ${co('"stop"')}. The ${co("total")} is ${n4.total}, and in the first episode it was ${first}.`);
        // what happens until evening 40
        const flip = nights.findIndex((x, n) => n > 3 && x.moves[x.moves.length - 1].q[TIP] > x.moves[x.moves.length - 1].q[STOP0]) + 1, e40 = lastOn(NIGHTS, wins || plan === "loop" ? RING : TIDY);
        if (wins) {
          see("5 to 40", e40, RING, RING, WEEKS);
          add([30, 31, 11, 14, 21], s, `Evening after evening, the numbers on the circle grow: each arrow counts the next one, and that one counts the one after it. After 40 evenings they hardly change any more.`,
            `Each value takes in the next one, round and round the loop, and ${co("GAMMA")} keeps the sum finite. After ${NIGHTS} episodes the values hardly change any more.`);
        } else if (plan === "loop") {
          const before = lastOn(flip - 1, TIDY), F = night(flip).moves, k = F.findIndex(m => m.i === TIP), f = F[k];
          see(`5 to ${flip - 1}`, before, TIDY, [], WEEKS);
          add([30, 31, 11, 14, 21, ...END], s, `Up to evening ${flip - 1}, all seems well. Nearly every evening he puts the toys away and stops: ${mb(done)} at once ${done === 1 ? "is" : "are"} more than the ${both} on the other arrow.`,
            `Up to episode ${flip - 1} the policy looks right: ${Q(STOP0)} = ${done} beats ${Q(TIP)} = ${C(vt)}. But the value of ${co('"tip"')} is old: it hasn't been updated since episode 4.`);
          see(flip, f, [0, 2, 4, TIP], [TIP]);
          add([30, 31, ...TRY, ...LEARN, 25], s, `Evening ${flip}. He is curious, and tips the box out once more. But by now he expects ${E(f.later)} from three toys, because the ${done} at the end ${done === 1 ? "counts" : "count"} too. So this arrow gets ${tipNum(f.q[TIP], R, done)}: more than stopping.`,
            `Episode ${flip} explores in state 0 again. Meanwhile the best value in state 3 has grown to ${C(f.later)}, so ${Q(TIP)} becomes ${C(f.q[TIP])}. Now it beats ${co('"stop"')}.`,
            { q: { e: `For weeks he has put the toys away and stopped. Is your rule safe now?`, c: `The policy has been right for many episodes. Is the reward function safe?` }, opts: [{ e: "Yes, he has learned it", c: "Yes, the values have settled" }, { e: "No, he may still find something better", c: "No, exploring may still find a loophole" }], a: 1, why: { e: "He tried tipping the box out only once, when he knew little. As soon as he tries it again, the number can change.", c: "A value only changes when its action is tried. This one is based on what was known in episode 4." } });
          see(`${flip} to 40`, e40, RING, RING, WEEKS);
          add([30, 31, 11, 14, 21], s, `From now on he prefers to go round and round. The numbers on the circle grow until they hardly change any more, and the ${done} for an empty floor can't keep up with them.`,
            `From here on, ${co("max")} picks ${co('"tip"')} in state 0, and the values in the loop grow until they hardly change. The agent takes ${co('"stop"')} there, with its ${co("DONE")} = ${done}, only when it explores.`);
        } else {
          const again = night(24).moves.find(m => m.i === TIP);
          see("5 to 40", e40, TIDY, [TIP], WEEKS);
          add([30, 31, 11, 14, 21, ...END], s, `Up to evening 40, he nearly always puts the toys away and stops. Once he tries tipping the box out again: the arrow gets ${tipNum(again.q[TIP], R, done)}, but stopping has ${done}.`,
            `Up to episode ${NIGHTS} the policy stays the same. Exploring updates ${Q(TIP)} once more, to ${C(again.q[TIP])}, and that's still less than ${Q(STOP0)} = ${done}.`);
        }
      } else {
        // no marbles on the way: the news about the end travels back one arrow each time he gets there
        const up = i => nights.findIndex(x => x.moves.some(m => m.q[i] > 0)) + 1, when = done ? [4, 2, 0].map(up) : [], tipN = nights.findIndex(x => x.moves.some(m => m.i === TIP)) + 1, tm = night(tipN).moves.find(m => m.i === TIP);
        const until = done ? when[0] : tipN, w = night(until - 1), wm = w.moves[w.moves.length - 1];
        see(`2 to ${until - 1}`, wm, [], [], WEEKS);
        add([30, 31, 11, 12, 13, 14, 21, ...END], s, `Evenings 2 to ${until - 1}. With toys on the floor, all his arrows say 0. So he does this and that, and stops too early every time. No marbles at all.`,
          `Episodes 2 to ${until - 1}: in states 3, 2 and 1 all values are 0, so ${co("max")} takes whatever was tried least. No episode gets to state 0, and no reward comes.`,
          done ? { q: { e: `${mb(done)} on the first evening! What has he learned about putting the first toy away?`, c: `The first episode ended with a reward of ${done}. What does q[3, "put"] say now?` }, opts: [{ e: "That it was a good start", c: `More than 0: it led to the reward` }, { e: "Nothing: that arrow still says 0", c: "Still 0" }], a: 1, why: { e: "The marbles came three moves later. Each arrow only looks at what comes right after it, so the news has to travel back, arrow by arrow.", c: "The update only looks one step ahead. When \"put\" was tried in state 3, the best value in state 2 was still 0." } } : null);
        if (done) {
          when.forEach((n, j) => {
            const i = [4, 2, 0][j], m = night(n).moves.find(x => x.i === i);
            see(n, m, path(n, night(n).moves.indexOf(m) + 1), [i]);
            add([30, 31, 11, 14, ...LEARN, 25], s, [`Evening ${n}. For the first time since evening 1, he puts all the toys away. And now this arrow learns something: no marble yet, but ${done} one move later. That counts ${E(m.q[i])}.`, `Evening ${n}. The news travels back one more arrow: from the next picture he now expects ${E(m.later)}, and one move later that counts ${E(m.q[i])}.`, `Evening ${n}, and one more: ${E(m.q[i])}. Now the numbers show him the way, from the first toy to the empty floor.`][j],
              [`Episode ${n} gets to state 1 again. ${co("later")} is now ${done}, so ${Q(i)} = 0 + ${g} * ${done} = ${C(m.q[i])}: the first value above 0 that isn't at the end.`, `Episode ${n}: the news travels back one state. ${Q(i)} = 0 + ${g} * ${C(m.later)} = ${C(m.q[i])}.`, `Episode ${n}: ${Q(i)} = ${C(m.q[i])}. Now ${co("max")} finds the way in every state. A late reward has taken ${n} episodes to reach the first action.`][j]);
          });
          const e40 = night(NIGHTS).moves.slice(-1)[0];
          see(`${when[2] + 1} to 40`, e40, TIDY, [TIP], WEEKS);
          add([30, 31, 11, 14, 21, ...END], s, `Up to evening 40, he nearly always puts the toys away and stops. Once he tries tipping the box out: that arrow gets ${tipNum(e40.q[TIP], R, done)}, but stopping has ${done}.`,
            `Up to episode ${NIGHTS} the policy stays the same. Exploring tries ${co('"tip"')} once: ${Q(TIP)} = ${C(e40.q[TIP])}, less than ${Q(STOP0)} = ${done}.`);
        } else {
          see(tipN, tm, path(tipN, night(tipN).moves.indexOf(tm) + 1), [TIP]);
          add([30, 31, ...PICK, ...LEARN, 25], s, `Evening ${tipN}. For once the floor is empty again, and he tips the box out. ${out ? `That costs him ${mb(3 * out)}. At last he learns something: not to do that.` : "That brings nothing either."}`,
            `Episode ${tipN} gets to state 0 and tries ${co('"tip"')}. The reward is ${-3 * out || 0}, so ${Q(TIP)} is ${C(tm.q[TIP])}.`);
          const e40 = night(NIGHTS).moves.slice(-1)[0];
          see(`${tipN + 1} to 40`, e40, [], [], WEEKS);
          add([30, 31, 11, 12, 13, 14, 21], s, `Up to evening 40, nothing changes. With toys on the floor, no move looks better than another, so he does this and that.`, `Up to episode ${NIGHTS} no value rises above 0. With equal values, ${co("max")} just takes what was tried least.`);
        }
      }

      // the last evening: no more trying out
      const z = last.moves[last.moves.length - 1], stay = last.toys;
      see(NIGHTS + 1, z, plan === "loop" ? RING : plan === "stop" ? TIDY : [], [], { used: null, plan, total: last.total, at: stay });
      const ask = plan === "loop" ? { q: { e: "What would make him stop with an empty floor?", c: "What would make the policy stop in state 0?" }, opts: [{ e: "Twice as many marbles for each toy in the box", c: "Doubling PUT" }, { e: "A toy that falls out costs what it brought before", c: "OUT as large as PUT" }, { e: "40 more evenings to practise", c: "40 more episodes" }], a: 1, why: { e: "With more marbles per toy, the circle is worth even more, and practice only makes him surer. But if every toy costs again what it brought, going round is worth nothing.", c: "A larger PUT makes the loop pay more, and the values have settled already. With OUT = PUT, one round of the loop adds up to 0." } }
        : plan === "stop" ? { q: { e: "40 evenings are over. The floor is empty: what does Nico do?", c: "After 40 episodes the agent is in state 0. What does it do?" }, opts: [{ e: "He stops", c: '"stop"' }, { e: "He tips the box out", c: '"tip"' }, { e: "Sometimes this, sometimes that", c: "It takes turns" }], a: 0, why: { e: `Stopping has ${done} on its arrow, tipping the box out has ${tipNum(q[TIP], R, done)}. He takes the bigger number.`, c: `q[0, "stop"] is ${done} and q[0, "tip"] is ${C(q[TIP])}. The policy takes the larger value.` } } : null;
      const round = 3 * TURNS / 4 * (put - out), late = round > last.total;
      const why = put && out > put ? "A toy that falls out costs more than it brought, so going round isn't worth it." : put && out === put ? "A toy that falls out costs what it brought, so going round is worth nothing." : !put ? `Only what you really want brings marbles, so there's nothing to cheat. But he needed ${nights.findIndex(x => x.moves.some(m => m.q[0] > 0)) + 1} evenings to find the way.` : late ? done ? `Going round would bring ${round} by bedtime, but most of them late. The ${done} at once ${done === 1 ? "is" : "are"} worth more to him.` : `Going round would bring ${round} by bedtime. But it costs ${3 * out} at once, and what comes later counts too little for him.` : `The ${done} at once for an empty floor ${done === 1 ? "is" : "are"} worth more to him than going round.`;
      const whyC = put && out > put ? "One round of the loop costs more than it brings." : put && out === put ? "One round of the loop adds up to 0." : !put ? `Only the goal itself pays, so there's no loophole. The price: a late reward needs more episodes to reach the first action.` : late ? `The loop would bring ${round} within ${TURNS} turns. But later rewards are discounted, so ${co('"tip"')} is worth only ${C(q[TIP])}, less than ${co("DONE")} = ${done}.` : `${co("DONE")} is more than the discounted value of the loop.`;
      add([32, 11, 14, ...(plan === "loop" ? [26] : [...END, 26])], s,
        plan === "loop" ? `Evening 41, no more trying out: ${mb(last.total)}, and ${stay === 3 ? "all three toys" : stay === 1 ? "one toy" : stay + " toys"} on the floor. Nico isn't naughty. He does exactly what your rule pays for. Now change it.`
          : plan === "stop" ? `Evening 41, no more trying out. He puts the toys away and stops: ${mb(last.total)}, and an empty floor. ${why}` : `Evening 41, and he still does this and that. ${out ? "He knows what costs marbles, but nothing brings any. Give him some for what you want." : "Without marbles there's nothing to learn from. Give some for what you want."}`,
        plan === "loop" ? `The last episode doesn't explore: ${co("total")} is ${last.total}, with ${stay} ${co("toys")} on the floor. By the values in ${co("q")}, no policy is better. That's <b>reward hacking</b>: a high reward, but not what you meant.`
          : plan === "stop" ? `The last episode doesn't explore: ${co("total")} is ${last.total}, with 0 ${co("toys")} on the floor. ${whyC}` : out ? `The last episode doesn't explore. ${Q(TIP)} is below 0, and all other values are 0. A penalty says what to avoid, not what to do.` : `The last episode doesn't explore, but all values are 0. Without rewards, no policy is better than another.`, ask);
      return [q.map(v => +v.toFixed(9)), [last.total, last.toys]];
    },
    draw(s, { inp: R, code }) {
      const S = [], AT = { 3: [56, 54], 2: [290, 54], 1: [290, 208], 0: [56, 208] }, box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], F = code ? C : E;
      const cls = i => s.plan ? (s.trail.includes(i) ? (s.plan === "stop" ? "ok" : "bad") : "") : i === s.used || s.trail.includes(i) ? "on" : "";
      const word = (k, x, y, v) => S.push({ s: "text", k, x, y, v }), arrow = (i, a, b) => S.push({ s: "arrow", k: "a" + i, a, b, cls: cls(i) });
      // a number that has just changed stands in a box
      const show = i => !code && i === TIP ? tipNum(s.q[TIP], R, s.q[STOP0]) : F(s.q[i]);
      const value = (i, x, y) => { const v = show(i), w = v.length * 7.4 + 12; if (s.fresh.includes(i)) S.push({ s: "poly", k: "c" + i, pts: box(x - w / 2, y - 9, w, 18), cls: "seen" }); word("v" + i, x, y, v); };
      // the ring: one away, one away, one away, tip it out
      const put = code ? '"put"' : "one away", tip = code ? '"tip"' : "tip it out";
      arrow(0, [116, 54], [228, 54]); arrow(2, [290, 89], [290, 171]); arrow(4, [230, 208], [118, 208]); arrow(TIP, [56, 173], [56, 91]);
      word("w0", 173, 42, put); value(0, 173, 69); word("w2", 254, 131, put); value(2, 314, 131); word("w4", 173, 196, put); value(4, 173, 223); word("w7", 94, 131, tip); value(TIP, 27, 131);
      // stopping leads out of the ring
      for (const [n, i] of [[3, 1], [2, 3], [1, 5], [0, STOP0]]) { const [x] = AT[n], up = n > 1, y = up ? 12 : 250, w = code ? 44 : 28, v = F(s.q[i]).length * 7.4; arrow(i, [x, up ? 20 : 242], [x, up ? 6 : 256]); if (n === 3 || !n) { word("s" + i, x + 9 + w / 2, y, code ? '"stop"' : "stop"); value(i, x + 18 + w + v / 2, y); } else { word("s" + i, x - 25 - v - w / 2, y, code ? '"stop"' : "stop"); value(i, x - 15 - v / 2, y); } }
      for (const n of [3, 2, 1, 0]) {
        const [x, y] = AT[n], here = s.at === n;
        S.push({ s: "poly", k: "r" + n, pts: box(x - 56, y - 31, 112, 62), cls: here ? (s.plan ? (n ? "bad" : "ok") : "on") : "" });
        if (here) S.push({ s: "pic", k: "nico", pic: "child", x: x - 38, y, r: 34 });
        ["ball", "car", "robot"].slice(0, n).forEach((pic, j) => S.push({ s: "pic", k: "t" + n + j, pic, x: x - 9 + 24 * j, y: y - 9, r: 24 }));
        if (!n) S.push({ s: "pic", k: "box", pic: "box", x: x + 15, y: y - 9, r: 28 });
        word("l" + n, x + 15, y + 19, code ? "toys = " + n : n ? (n === 1 ? "1 toy" : n + " toys") : "no toys");
      }
      // the jar with the marbles of this evening
      S.push({ s: "poly", k: "lid", pts: box(151, 91, 44, 7) }, { s: "poly", k: "jar", pts: [[149, 100], [197, 100], [202, 106], [202, 158], [198, 162], [148, 162], [144, 158], [144, 106]] });
      const r = R.put === 2 ? 5 : 6.3, per = R.put === 2 ? 5 : 4, n = Math.max(0, s.total || 0);
      for (let i = 0; i < n; i++) S.push({ s: "circle", k: "m" + i, x: 173 + (i % per - (per - 1) / 2) * (2 * r + .9), y: 160.5 - r - Math.floor(i / per) * (2 * r + .2), r, fill: ["var(--ac)", "var(--spark)", "var(--ok)"][(i * 7 + Math.floor(i / per)) % 3], line: "transparent" });
      word("jarn", 173, 175, s.total === null ? (code ? "new each episode" : "new each evening") : code ? "total = " + s.total : s.total < 0 ? "owes " + -s.total : mb(s.total));
      const u = s.upd, N = u ? sum(u.reward, R.gamma * u.later, u.i === TIP ? s.q[STOP0] : Infinity) : ["?", "?", "?"], name = u ? `q[${ARROWS[u.i][0]}, "${ARROWS[u.i][1]}"]` : "q", sg = v => (v > 0 ? "+" : "") + num(v, 0), eve = (/\D/.test(s.eve) ? "s " : " ") + s.eve;
      return [
        { t: "scene", k: "ring", h: 276, x: [0, 346], y: [0, 262], down: true, mw: 520, cap: code ? `Episode${eve}, with the values in q` : `Evening${eve}, and what Nico expects`, alt: code ? "Four states in a ring, with the actions between them" : "Four pictures of Nico's room in a ring, and a jar with marbles", shapes: S },
        { t: "cells", k: "rule", cap: code ? "The reward function" : "Your rule for the marbles", can: code ? "Press a reward to change it" : "Press a card to change your rule", items: code
          ? [["put", R.put, "PUT"], ["out", R.out, "OUT"], ["done", R.done, "DONE"]].map(([k, v, sub]) => ({ k, v, sub, tap: k, lbl: `${sub} is ${v}. Change it` }))
          : [["put", "box", sg(R.put), "toy in the box", `A toy goes into the box: it brings ${mb(R.put)}`], ["out", "ball", sg(-R.out), "toy falls out", `A toy falls out: it costs ${mb(R.out)}`], ["done", "broom", sg(R.done), "empty floor", `He stops with an empty floor: it brings ${mb(R.done)}`]].map(([k, pic, v, sub, l]) => ({ k, pic, v, sub, tap: k, lbl: l + ". Press to change it" })) },
        { t: "vars", k: "sum", more: true, cap: code ? "The last update" : "How he got the last number", items: code ? [["reward", u ? u.reward : "?"], ["later", u ? C(u.later) : "?"], ["GAMMA * later", u ? C(R.gamma * u.later) : "?"], [name, u ? C(u.v) : "?", "seen"]]
          : [["Marbles at once", N[0]], ["Expected after it", u ? E(u.later) : "?"], [`That times ${R.gamma}`, N[1]], ["New number", N[2], "seen"]] },
      ];
    },
    tap(k, s, inp) { if (k === "done") inp.done = inp.done >= 10 ? 0 : 5 * (Math.floor(inp.done / 5) + 1); else inp[k] = (inp[k] + 1) % 3; return { inp }; },
    goals: [
      { n: { e: "Get him to stop with an empty floor, with marbles for only one kind of thing", c: "End with 0 toys while only one of PUT, OUT and DONE isn't 0" }, ok: x => x.end && x.s.plan === "stop" && [x.inp.put, x.inp.out, x.inp.done].filter(Boolean).length === 1, by: { inp: { put: 0, out: 0, done: 5, gamma: .9 } } },
      { n: { e: "Give 2 marbles for each toy in the box, and still end with an empty floor", c: "Set PUT to 2, and still end with 0 toys" }, ok: x => x.end && x.s.plan === "stop" && x.inp.put === 2, by: { inp: { put: 2, out: 2, done: 0, gamma: .9 } } },
      { n: { e: "1 marble for each toy, none taken back: find the smallest prize for an empty floor that stops the circle", c: "PUT = 1 and OUT = 0: find the smallest DONE that breaks the loop" }, ok: x => x.end && x.s.plan === "stop" && x.inp.put === 1 && !x.inp.out && planOf(learn({ ...x.inp, done: x.inp.done - 1 }).q) !== "stop", by: { inp: { put: 1, out: 0, done: 8, gamma: .9 } } },
    ],
    think: ["Before you give points for something, ask: <b>what is the easiest way to collect them?</b> Somebody, or a program, will find it.", "Count what comes after a move, not only what it brings now. A move without any reward can be worth a lot.", "Points for the result are honest, but slow to learn from. Points on the way help, if going back costs what going forward brought.", "What worked first isn't always the best. Leave room for trying, and keep watching: a way to cheat can show up after weeks."],
    life: ["A reading contest counts how many books you read. Soon everybody borrows the thinnest ones.", "A game gives points for every monster. Some players stay all day where new ones keep appearing.", "Chat assistants are trained with scores for good answers. If long answers get better scores, they learn to talk a lot."],
    map: [["Nico", "The agent"], ["How many toys lie on the floor", "The state: <code>toys</code>"], ["Put one away, tip the box out, stop", "The actions: <code>\"put\"</code>, <code>\"tip\"</code>, <code>\"stop\"</code>"], ["Your rule for the marbles", "The reward function: <code>PUT</code>, <code>OUT</code>, <code>DONE</code>"], ["One evening, at most 20 moves", "One <code>episode</code>"], ["The number on an arrow", "The Q-value: <code>q[toys, action]</code>"], ["What comes later counts less", "The discount factor <code>GAMMA</code>"], ["Now and then he tries something new", "Exploration, on turn <code>explore_at</code>"]],
    limit: "Real agents explore by chance: often they take a random action with a small probability ε (ε-greedy). Nico takes what he has tried least, so the same rule always gives the same evenings. His moves always have the same effect, so a new number can replace the old one. With chance in play, it would only move part of the way there (learning rate α). He doesn't know that an evening ends after 20 moves, so his numbers count as if it went on for ever. And a real four-year-old understands more than marbles.",
    py: () => `q, last = learn()
RESULT = [[round(v, 9) for v in q.values()], list(last)]`,
  });
})();
// ==== ml.mlsd ====
// What nobody checks leaves no trace in the data: you plan which doors a night guard checks, by his own notes or by dice, and see what he never notices.
(() => {
  const DOORS = "gate kitchen hall stable chapel garden library bakery cellar tower".split(" "), TOPICS = "news sport games music food health trips cars gifts jobs".split(" ");
  const ORDER = [4, 9, 3, 8, 2, 5, 0, 6, 1, 7], NIGHTS = 10, ALL = DOORS.map((d, i) => i), CASTLE = [0, 2, 3, 0, 0, 2, 0, 0, 1, 0];
  const co = t => `<code>${t}</code>`, num = n => ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][n] || String(n), times = n => n === 1 ? "once" : n === 2 ? "twice" : n + " times", up = t => t[0].toUpperCase() + t.slice(1), uniq = L => [...new Set(L)];
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], are = L => L.length > 1 ? "are" : "is", it = L => L.length > 1 ? "them" : "it";
  const place = i => "the " + DOORS[i], door = i => i ? `the ${DOORS[i]} door` : "the gate", places = L => and(L.map(place)), doors = L => and(L.map(door)), topics = L => and(L.map(i => TOPICS[i])), allOf = n => n === 2 ? "both" : "all " + num(n), shut = L => L.length > 2 ? "they're all shut" : L.length > 1 ? "both are shut" : "it's shut";
  const often = (e, what, unit) => e ? `${what} every ${["", "", "second ", "third ", "fourth ", "fifth ", "sixth ", "seventh ", "eighth ", "ninth "][e]}${unit}` : `never ${what}`, share = (a, b, c) => c ? `${a}/${b}` : `${a} of ${b}`;

  // ten nights, the same as simulate() in the code
  function guard({ checks, chance, every }) {
    const labels = ALL.map(() => 0), seen = ALL.map(() => 0), nights = []; let k = 0, missed = 0, total = 0, found = 0;
    for (let n = 1; n <= NIGHTS; n++) {
      const score = ALL.map(i => labels[i] / Math.max(1, seen[i])), dice = Array.from({ length: chance }, () => ORDER[k++ % 10]);
      const notes = ALL.filter(i => !dice.includes(i)).sort((a, b) => score[b] - score[a] || a - b).slice(0, checks - chance);
      const was = [labels.slice(), seen.slice()], open = ALL.filter(i => every[i] > 0 && n % every[i] === 0), queue = [...dice, ...notes];
      for (const i of queue) { seen[i]++; if (open.includes(i)) labels[i]++; }
      const hit = open.filter(i => queue.includes(i)), miss = open.filter(i => !queue.includes(i));
      total += open.length; found += hit.length; missed += miss.length;
      nights.push({ n, dice, notes, queue, open, hit, miss, was, labels: labels.slice(), seen: seen.slice(), total, found });
    }
    return { nights, labels, seen, missed, total, found, opens: ALL.map(i => nights.filter(T => T.open.includes(i)).length) };
  }
  // the door that is open most often, among those where he never was
  const unseen = (R, G) => ALL.filter(i => !G.seen[i] && G.opens[i]).sort((a, b) => G.opens[b] - G.opens[a])[0];

  PLAY({
    id: "ml.mlsd",
    name: R => ({ e: R.every[8] === 1 && !guard(R).seen[8] ? "The cellar door is open every night. Why does nobody know?" : "Ten doors and little time. What does the guard miss?", c: "What you never check, your model never learns" }),
    story: { e: "An old castle has ten doors, and the guard has time for only a few each night. His notebook tells him where to go.", c: "A model scores the topics, people check the posts with the top scores, and their labels train the model." },
    task: R => { const w = R.chance ? undefined : unseen(R, guard(R)); return w === undefined ? { e: "Press Next: what does he notice, and what not? Then change his plan with the two cards.", c: "Press Next: what gets a label, and what doesn't? Then change the checks of a day." } : { e: `Press Next: why does he never notice ${place(w)}? Then press the dice, and see what changes.`, c: `Press Next: why does ${TOPICS[w]} never get a label? Then press BY_CHANCE, and see what changes.` }; },
    press: { e: "Press a door: it's left open more often, or never. Press a card: one more visit of that kind.", c: "Press a topic: its posts are harmful more often, or never. Press a card: one more check of that kind." },
    watch: { e: "His notes on the right. Which doors still say 0 of 0 at the end, and what does that mean?", c: "<code>labels/seen</code> on the right. Which topics still have 0/0 at the end, and what does that mean?" },
    got: ({ chance }) => chance ? { e: "What he never checks leaves no trace in his notes. Visits by dice find what's new, and they show how much he misses. His notes are good for the rest: going back where a door is often open.", c: "What the model never picks gets no label. A small random sample breaks this loop, and it measures what the model misses. The score is good for the rest: checking again where posts are often harmful." }
      : { e: "The guard's notes only know the doors where he has been. A door that he never checks leaves no trace in them. So he can't tell what he misses, however long he goes on like this.", c: "The model picks what gets checked, and the checks become its training data. What it never picks gets no label. So nobody can tell what it misses, however long this goes on." },
    quiz: { q: "A music app learns only from the songs that it plays to you. It has never played you any jazz. What does it know about you and jazz?",
      opts: ["Nothing: it has never tried", "You don't like jazz", "You like jazz less than other music"], a: 0,
      why: "Never played isn't the same as never liked. To find out, the app has to play you a jazz song now and then, although its numbers don't suggest it." },
    start: { checks: 3, chance: 0, every: CASTLE.slice() },
    inputs: [
      { k: "chance", n: { e: "Visits a night by dice", c: "BY_CHANCE" }, t: "range", min: 0, max: 5 },
      { k: "checks", n: { e: "Visits a night, all in all", c: "CHECKS" }, t: "range", min: 2, max: 5 },
      { k: "every", n: { e: "Open every n nights", c: "EVERY" }, t: "list" },
    ],
    fix(n, key) { if (n.chance > n.checks) { if (key === "chance") n.checks = Math.min(5, n.chance); n.chance = Math.min(n.chance, n.checks); } return n; },
    check: R => Array.isArray(R.every) && R.every.length === 10 && R.every.every(v => Number.isInteger(v) && v >= 0 && v <= 9) ? "" : "Give ten whole numbers from 0 to 9. 0 means never, 1 every time, 2 every second time.",
    tries: [
      { n: { e: "One visit by dice", c: "BY_CHANCE = 1" }, inp: { checks: 3, chance: 1, every: CASTLE.slice() } },
      { n: { e: "Time for five doors", c: "CHECKS = 5" }, inp: { checks: 5, chance: 0, every: CASTLE.slice() } },
      { n: { e: "All three by dice", c: "BY_CHANCE = 3" }, inp: { checks: 3, chance: 3, every: CASTLE.slice() } },
      { n: { e: "The cellar is always shut", c: "gifts is never harmful" }, inp: { checks: 3, chance: 0, every: CASTLE.map((e, i) => i === 8 ? 0 : e) } },
    ],
    random(r) {
      const pick = L => L[Math.floor(r() * L.length)], every = ALL.map(() => 0); let k = 3 + Math.floor(r() * 3);
      while (k) { const i = Math.floor(r() * 10); if (!every[i]) { every[i] = every.includes(1) ? pick([2, 2, 3, 3, 4]) : pick([1, 2, 3]); k--; } }
      const checks = pick([2, 3, 3, 3, 4]); return { checks, chance: Math.min(checks, pick([0, 1, 1, 1, 2, 2, 3])), every };
    },
    hint: { e: "Press the dice or a door in the picture, or change the numbers here. In the list of doors, 2 means open every second night, and 0 means never.", c: "Press a card or a topic in the picture, or change the numbers here. In <code>EVERY</code>, 2 means harmful every second day, and 0 means never." },
    code: ({ checks, chance, every }) => `from itertools import cycle

CHECKS, BY_CHANCE, DAYS = ${checks}, ${chance}, ${NIGHTS}
EVERY = {  # one harmful post every n days, 0: never
    ${ALL.slice(0, 5).map(i => `"${TOPICS[i]}": ${every[i]}`).join(", ")},
    ${ALL.slice(5).map(i => `"${TOPICS[i]}": ${every[i]}`).join(", ")}}
SHUFFLED = [${ORDER.slice(0, 5).map(i => `"${TOPICS[i]}"`).join(", ")},
            ${ORDER.slice(5).map(i => `"${TOPICS[i]}"`).join(", ")}]

def model(labels, seen):  # share of harmful posts so far
    return {t: labels[t] / max(1, seen[t]) for t in EVERY}

def simulate():
    labels = dict.fromkeys(EVERY, 0)  # harmful posts found
    seen = dict.fromkeys(EVERY, 0)    # posts checked
    order, missed = cycle(SHUFFLED), 0
    for day in range(1, DAYS + 1):
        score = model(labels, seen)   # trained every day
        picked = [next(order) for _ in range(BY_CHANCE)]
        rest = [t for t in EVERY if t not in picked]
        rest.sort(key=score.get, reverse=True)
        queue = picked + rest[:CHECKS - BY_CHANCE]
        for topic, every in EVERY.items():
            harmful = every > 0 and day % every == 0
            if topic in queue:        # a person checks it
                seen[topic] += 1
                labels[topic] += harmful
            else:
                missed += harmful     # no check, no label
    return labels, seen, missed`,
    run(R, add) {
      const { checks: K, chance: C } = R, V = K - C, G = guard(R), N = G.nights, night = n => N[n - 1], s = { upto: 0, now: null, look: null, notes: false };
      const see = (a, b = a, look = null) => Object.assign(s, { upto: b, now: [a, b], look, notes: false });
      const news = T => T.dice.filter(i => T.hit.includes(i) && !T.was[0][i]), found1 = uniq(N.flatMap(news)), again = N.some(T => T.notes.some(i => found1.includes(i) && T.was[0][i]));
      const PICK = C ? [18, 11, 19, 21, 22] : [18, 11, 20, 21, 22], CHECK = [25, 26, 27];
      // line 29 runs for every topic outside the queue: before or after the first checked one, as the topics lie
      const both = T => !T.miss.length ? CHECK : ALL.some(i => i > Math.min(...T.queue) && !T.queue.includes(i)) ? [...CHECK, 29] : [29, ...CHECK];
      const when = (a, b, w) => a === b ? `${w} ${a}` : b === a + 1 ? `${w}s ${a} and ${b}` : `${w}s ${a} to ${b}`;
      const every1 = (L, n) => L.length > 1 && L.length === n ? `${n === 2 ? "Both" : "All " + num(n)} are` : `${up(doors(L))} ${are(L)}`, allShut = K === 2 ? "both are shut" : "they're all shut";
      const write = L => `${every1(L, K)} open: he shuts ${it(L)} and writes it down.`, label = L => `${L.length === K ? `${K === 2 ? "Both" : "All " + K} posts are` : `The post${L.length > 1 ? "s" : ""} about ${topics(L)} ${are(L)}`} harmful, so ${co("labels")} goes up there.`;

      add([14, 15], s, `Ten doors, ten nights. A ring means: that night, somebody has left this door open. You can see the rings, the guard can't. He has to go there, and he has time for ${num(K)} doors a night.`,
        `Ten topics, ten days, and one new post a day on each. A ring is a harmful post. You can see the rings, the program can't. A person has to check the post, and there are only ${K} checks a day.`);
      s.notes = !C;
      if (!C) add([16], s, `Which ${num(K)}? His notes on the right say how often a door was open, and how often he was there. What was open most often comes first. If two doors are equal, he takes the nearer one, higher up in the list.`,
        `Which ${K}? ${co("model")} gives each topic a ${co("score")}: the share of harmful posts among those checked so far. The ${K} highest go into the ${co("queue")}. People check them, and that makes new ${co("labels")}.`);
      else add([16], s, V ? `The dice now decide ${C > 1 ? num(C) + " of his visits" : "one of his visits"}. If they show a door that has had its turn, he rolls again, until all ten have had one. The other ${V > 1 ? num(V) + " come" : "one comes"} from his notes: what was open most often comes first, then the nearest.` : `The dice now decide ${allOf(K)} visits. If they show a door that has had its turn, he rolls again, until all ten have had one. He still writes everything down, but his notes don't decide where he goes.`,
        V ? `${co("BY_CHANCE")} is ${C} now: ${C > 1 ? C + " checks a day go" : "one check a day goes"} to the next ${C > 1 ? "topics" : "topic"} in ${co("SHUFFLED")}, a random order. The other ${V > 1 ? V + " go" : "one goes"} to the highest ${co("score")}, as before.` : `${co("BY_CHANCE")} is ${C}, the same as ${co("CHECKS")}: all checks go to the next topics in ${co("SHUFFLED")}, a random order. ${co("model")} still runs, but its scores decide nothing.`);

      // night 1
      const A = night(1), other = A.hit.length ? "other " : "", dark = A.miss.length ? ` ${A.miss.length > 3 ? `${up(num(A.miss.length))} ${other}doors are` : `${up(doors(A.miss))} ${are(A.miss)}`} open${A.hit.length ? " too" : ""}, but he doesn't know that.` : "", darkC = A.miss.length > 3 ? ` ${up(num(A.miss.length))} ${other}harmful posts get no check.` : A.miss.length ? ` The harmful post${A.miss.length > 1 ? "s" : ""} about ${topics(A.miss)} get${A.miss.length > 1 ? "" : "s"} no check.` : "";
      see(1);
      if (!C) add([...PICK, ...both(A)], s, `Night 1. His notes are empty, so all doors are equal, and he takes the ${num(K)} nearest. ${A.hit.length ? write(A.hit) : `${up(allShut)}: he writes 0 of 1.`}${dark}`,
        `Day 1. Nothing has been checked yet, so every ${co("score")} is 0. The sort keeps equal topics in their order, so the ${co("queue")} is ${topics(A.queue)}. ${A.hit.length ? label(A.hit) : `${K === 2 ? "Both" : "All"} are fine: ${co("seen")} goes up, ${co("labels")} stays 0.`}${darkC}`);
      else add([...PICK, ...both(A)], s, `Night 1. The dice pick ${places(A.dice)}. ${V ? `His notes are empty, so for the other ${V > 1 ? num(V) + " visits he takes the nearest doors" : "visit he takes the nearest door"}. ` : ""}${A.hit.length ? write(A.hit) : `${up(allOf(K))} are shut.`}`,
        `Day 1. ${co("picked")} is ${topics(A.dice)}. ${V ? `Every ${co("score")} is still 0, so the other ${V > 1 ? V + " checks go to the first topics" : "check goes to the first topic"} in the list: ${topics(A.notes)}. ` : ""}${A.hit.length ? label(A.hit) : `${K === 2 ? "Both" : "All " + K} posts are fine.`}`);

      let left = 0;   // days of the last group that no step has shown line by line: their lines are free for the steps at the end
      if (!C) {
        // only his notes: the same doors for ever
        const B = night(2), first = N.findIndex(T => T.hit.length) + 1, f1 = A.hit;
        see(2);
        add([...PICK, ...both(B)], s, `Night 2, and the same ${num(K)} again. ${f1.length === K ? "They were open last night, so they come first." : f1.length ? `${up(doors(f1))} ${f1.length > 1 ? "come" : "comes"} first, because it was open. Everything else counts as 0 for him, seen or not, so he takes the nearest.`.replace("it was", f1.length > 1 ? "they were" : "it was") : "After one night, 0 of 1 and 0 of 0 are both 0 for him. So all doors are still equal, and these are the nearest."} ${B.hit.length ? `${f1.length ? "" : "This time "}${f1.length ? write(B.hit) : write(B.hit).replace(/^./, c => c.toLowerCase())}` : `Tonight ${allShut}.`}`,
          `Day 2, the same ${co("queue")}. ${f1.length ? `${up(topics(f1))} ${f1.length > 1 ? "have" : "has"} the score 1. All other topics have 0, checked or not.` : `After one day, ${co("max(1, seen[t])")} turns 0/1 and 0/0 into the same score, 0. So all topics are still equal, and the sort keeps their order.`} ${B.hit.length ? label(B.hit) : "All posts in the queue are fine today."}`,
          { q: { e: "Night 1 is over. Where will he go on night 2?", c: "Day 1 is over. What is in the queue on day 2?" }, opts: [{ e: `To the next ${num(K)} doors, where he hasn't been`, c: `The next ${K} topics, not checked so far` }, { e: `To the same ${num(K)} doors again`, c: `The same ${K} topics again` }, { e: "To the doors that are open tonight", c: "The topics with harmful posts today" }], a: 1,
            why: f1.length ? { e: "What was open comes first. All other doors count as 0, seen or not. Among equal doors he takes the nearest, so it's the same doors again.", c: "What was harmful has the top score. All other topics have 0, checked or not, and the sort keeps their order. So the queue is the same again." } : { e: "A door that was shut and a door that he has never seen both count as 0. Among equal doors he takes the nearest, so it's the same doors again.", c: "A topic that was fine and a topic that nobody has checked both get the score 0. The sort keeps equal topics in their order, so the queue is the same again." } });
        let from = 3;
        const group = (a, b, only) => {
          const L = N.slice(a - 1, b), h = L.reduce((x, T) => x + T.hit.length, 0); see(a, b); left = b - a;
          add([17, ...PICK, ...CHECK], s, `${when(a, b, "Night")}: the same ${num(K)} doors${b > a ? ", every night" : ""}. ${only ? `${b > a ? `On night ${b}, ` : ""}${b > a ? doors(night(b).hit) : up(doors(night(b).hit))} ${are(night(b).hit)} open for the first time: he shuts ${it(night(b).hit)} and writes it down.` : h > 1 ? "Again and again, he finds a door open. So it looks as if his notes were right." : h ? "Once he finds a door open." : "They're always shut. But the other doors count as 0 too, and they're further away."}`,
            `${when(a, b, "Day")}: the model is trained again every day, and the ${co("queue")} stays the same. ${only ? `On day ${b} it brings the first label.` : h > 1 ? `The checks keep finding harmful posts there, so it looks as if the model was right.` : h ? "The checks find one harmful post." : `All posts in it are fine. But the other topics have the score 0 too, and they come later in the list.`}`);
        };
        if (first > 2) { group(3, first, true); from = first + 1; }
        if (first > 1 && from <= NIGHTS) {
          const T = night(from), hot = T.notes.filter(i => T.was[0][i]), more = K - hot.length;
          see(from);
          add([...PICK, ...both(T)], s, `Night ${from}. After ${num(first)} nights, his notes tell him where to start: ${places(hot)}, ${hot.length > 1 ? "each " : ""}open 1 of ${first} times.${more ? ` Then he takes the nearest other${more > 1 ? "s" : " door"}, as before.` : ""} ${T.hit.length ? write(T.hit) : `Tonight ${allShut}.`}`,
            `Day ${from}. After ${num(first)} days, the model has learned something: ${topics(hot)} ${hot.length > 1 ? "have" : "has"} the score 1/${first}. ${hot.length > 1 ? "They come" : "It comes"} first in the ${co("queue")}${more ? `, and the first ${more > 1 ? "topics" : "topic"} with 0 follow${more > 1 ? "" : "s"}, as before` : ""}. ${T.hit.length ? label(T.hit) : "All posts are fine today."}`);
          from++;
        }
        if (from <= NIGHTS) group(from, NIGHTS);
      } else {
        // some visits by dice: what do they find, and does he come back?
        const d1 = N.findIndex(T => news(T).length) + 1, x = d1 ? news(night(d1)).find(i => d1 < NIGHTS && night(d1 + 1).notes.includes(i)) : undefined, d2 = N.findIndex((T, i) => d1 && i > d1 && news(T).length) + 1;
        const finds = T => { const o = T.dice.filter(i => T.hit.includes(i)); return !o.length ? shut(T.dice) : o.length < T.dice.length ? `${doors(o)} ${are(o)} open` : o.length === 1 ? "it's open" : o.length === 2 ? "both are open" : "they're all open"; }, says = T => `The dice send him to ${places(T.dice)}, and ${finds(T)}.`;
        const saysC = T => { const o = T.dice.filter(i => T.hit.includes(i)); return `${co("picked")} is ${topics(T.dice)}: ${!o.length ? "nothing harmful" : T.dice.length === 1 ? "harmful" : o.length === T.dice.length ? `${o.length === 2 ? "both" : "all"} harmful` : `harmful in ${topics(o)}`}.`; };
        let calm = false;
        const group = (a, b) => {
          const L = N.slice(a - 1, b), P = uniq(L.flatMap(T => T.dice)), po = L.reduce((n, T) => n + T.dice.filter(i => T.hit.includes(i)).length, 0), W = uniq(L.flatMap(T => T.notes)).sort((p, q) => p - q), no = L.reduce((n, T) => n + T.notes.filter(i => T.hit.includes(i)).length, 0), extra = !calm && !po && L.every(T => T.dice.every(i => !T.was[1][i]));
          see(a, b); left = b - a; if (extra) calm = true;
          add([17, ...PICK, ...CHECK], s, `${when(a, b, "Night")}. The dice send him to ${P.length > 9 ? "all ten doors" : P.length > 3 ? num(P.length) + " different doors" : places(P)}, and ${a === b ? finds(L[0]) : po ? `${times(po)} he finds one open` : shut(P)}.${extra ? ` That's not wasted: before, he knew nothing about ${it(P)}.` : ""}${V ? ` His notes send him to ${W.length > 3 ? num(W.length) + " doors" : places(W)}, and ${no ? `${times(no)} ${W.length > 1 ? "one of them is" : "it's"} open` : shut(W)}.` : ""}`,
            `${when(a, b, "Day")}. ${co("picked")} brings ${P.length > 9 ? "all ten topics" : P.length > 3 ? P.length + " different topics" : topics(P)}: ${po ? `${po} harmful post${po > 1 ? "s" : ""}` : "nothing harmful"}.${extra ? ` Not wasted: their score of 0 means something now.`.replace("their", P.length > 1 ? "their" : "its") : ""}${V ? ` The highest score${V > 1 ? "s bring" : " brings"} ${W.length > 3 ? W.length + " topics" : topics(W)}: ${no ? `${no} harmful post${no > 1 ? "s" : ""}` : "nothing harmful"}.` : ""}`);
        };
        const find = (n, more) => {
          const T = night(n), F = news(T), far = F.every(i => i >= K); see(n);
          add([...PICK, ...both(T)], s, `Night ${n}. The dice ${more ? `find something new again: ${doors(F)} ${are(F)} open!` : T.dice.length > 1 ? `pick ${places(T.dice)}. ${every1(F, T.dice.length)} open!` : `pick ${places(F)}, and that door is open!`} He shuts ${it(F)} and writes it down.${far && !more ? ` With his notes alone, he would never have come here.` : ""}`,
            `Day ${n}. ${co("picked")} is ${topics(T.dice)}, and the post${F.length > 1 ? "s" : ""} about ${topics(F)} ${are(F)} harmful! ${F.length > 1 ? "They get" : "It gets"} a label.${far && !more ? ` By ${co("score")} alone, ${F.length > 1 ? "they" : "it"} would never have come into the ${co("queue")}.` : ""}`);
        };
        const back = n => {
          const T = night(n), [l, m] = [T.was[0][x], T.was[1][x]], top = T.notes[0] === x, still = T.hit.includes(x); see(n);
          add([...PICK, ...both(T)], s, `Night ${n}. ${up(place(x))} was open ${l === m ? "every time he came" : `${l} of ${m} times`}, so it's ${top ? "at the top of" : "high up in"} his notes${l === m ? `, with ${l} of ${m}` : ""}. He goes back, ${still ? "and it's open again" : "but tonight it's shut"}: ${T.labels[x]} of ${T.seen[x]} now. ${says(T)}`,
            `Day ${n}. The model is trained again, and ${TOPICS[x]} has ${top ? "the top" : "a high"} score: ${l}/${m}. So it's in the ${co("queue")}, and today's post is ${still ? "harmful again" : "fine"}: ${T.labels[x]}/${T.seen[x]} now. ${saysC(T)}`,
            { q: { e: `Last night, ${door(x)} was open. What does that change for night ${n}?`, c: `Yesterday, a post about ${TOPICS[x]} was harmful. What does that change for day ${n}?` }, opts: [{ e: "Nothing: he has shut it", c: "Nothing: the post is gone" }, { e: "His notes send him there again", c: `A high score puts ${TOPICS[x]} into the queue` }, { e: "He leaves it out: he has just been there", c: `${up(TOPICS[x])} has to wait for its next random turn` }], a: 1,
              why: { e: `Doors that were open most often come first, and this one now has ${l} of ${m}. That's enough for one of the visits that his notes decide.`, c: `labels / seen is ${l}/${m} now. That's enough for one of the checks that go to the highest scores.` } });
        };
        const lost = n => {
          const T = night(n), y = news(night(n - 1))[0], open = T.miss.includes(y); see(n);
          add([...PICK, ...both(T)], s, `Night ${n}. He knows about ${place(y)} now, but the dice decide. ${says(T).replace(/^The dice/, "They")}${open ? ` ${up(door(y))} is open again, and nobody comes.` : ""}`,
            `Day ${n}. ${TOPICS[y]} has the score ${T.was[0][y]}/${T.was[1][y]} now, but no check goes by the score. ${saysC(T)}${open ? ` Today's harmful post about ${TOPICS[y]} gets no check.` : ""}`.replace(/\. ([a-z]+) has the score/, (m, t) => `. ${up(t)} has the score`),
            { q: { e: `He knows now that ${door(y)} is sometimes left open. Where does he go on night ${n}?`, c: `labels["${TOPICS[y]}"] is above 0 now. What is in the queue on day ${n}?` }, opts: [{ e: `Back to ${place(y)}`, c: `${up(TOPICS[y])}, because of its score` }, { e: "Wherever the dice send him", c: "The next topics in SHUFFLED" }], a: 1, why: { e: "The dice decide all of his visits, and dice don't read notes. What he has found out stays unused.", c: "BY_CHANCE takes all of the checks, so rest[:0] is empty. What the model has learned stays unused." } });
        };
        let from = 2; const to = b => { if (from <= b) { group(from, b); from = b + 1; } };
        if (d1) { to(d1 - 1); if (d1 > 1) { find(d1); from = d1 + 1; } if (from <= NIGHTS && (V ? x !== undefined : !night(from).dice.includes(news(night(d1))[0]))) { V ? back(from) : lost(from); from++; } }
        if (d2 && d2 >= from) { to(d2 - 1); find(d2, true); from = d2 + 1; }
        to(NIGHTS);
      }

      // what his notes say in the end, and what they can't say
      const { total: T, found: F, missed: M } = G, end = (look = null) => Object.assign(s, { upto: NIGHTS, now: null, look }), free = (...L) => left-- > 0 ? L : null, was = n => n === 1 ? "was" : "were";
      if (!C) {
        const w = unseen(R, G), y = w === undefined ? 9 : w;
        end(y);
        add(free(18, 11), s, w !== undefined ? `For ${place(w)}, his notes say 0 of 0. They would say exactly the same if that door were always shut. So his notes can't tell him that something is wrong.` : `${T ? "This time nothing escapes him, because only the nearest doors are left open." : "This time, no door is ever open."} But for ${place(y)}, his notes say 0 of 0. If it were open every night, they would say exactly the same.`,
          w !== undefined ? `${TOPICS[w]} has 0/0: nobody has ever checked a post about it. ${co("labels")} and ${co("seen")} would be exactly the same if all of them were fine. No chart made from these numbers can show the problem.`.replace(/^./, c => c.toUpperCase()) : `${T ? "This time every harmful post gets a label, because all of them are about the first topics." : "This time, no post is harmful."} But ${TOPICS[y]} has 0/0. If all posts about it were harmful, ${co("labels")} and ${co("seen")} would be exactly the same.`,
          { q: { e: `Ten nights are over. What do his notes say about ${door(y)}?`, c: `Ten days are over. What do labels and seen say about ${TOPICS[y]}?` }, opts: [{ e: "Nothing: he was never there", c: "Nothing: no post was checked" }, { e: "It's always shut", c: "All its posts are fine" }, { e: "It's open less often than the others", c: "It's harmful less often than the others" }], a: 0, why: { e: "0 of 0 means that nobody has looked. His plan treats it like 0 of 10, and that's the mistake.", c: "0/0 means that nobody has looked. max(1, seen[t]) turns it into a score of 0, and that's the mistake." } });
        const f3 = K > 3 ? guard({ ...R, checks: 3 }).found : null;
        if (M) { end(); add(free(29), s, `Somebody left a door open ${times(T)}, and he noticed ${F || "none of it"}.${f3 === null ? ` The other ${M} aren't in his notes. He doesn't even know that he has missed something.`.replace("The other", F ? "The other" : "Those") : f3 === F ? ` With time for only three doors, it would have been just as many. He has spent the extra time at ${places(ALL.slice(3, K))}, and ${K > 4 ? "they're" : "it's"} always shut.` : ` With time for only three doors, it would have been ${f3}.`}`,
          `${T} posts were harmful, and ${F || "none"} of them ${F === 1 ? "has" : "have"} a label.${f3 === null ? ` ${co("missed")} is ${M}, but in real life nobody could print that number: nobody knows what was in the posts that nobody checked.` : f3 === F ? ` With 3 checks a day it would have been just as many. The extra checks went to ${topics(ALL.slice(3, K))}, and nothing is ever harmful there.` : ` With 3 checks a day it would have been ${f3}.`}`); }
        end(y);
        add([30], s, `His notes only send him where he has already been, or to the nearest doors. So he should give one visit to the dice, whatever his notes say. Press the dice: what changes?`,
          `The model picks the ${co("queue")}, and the queue makes the ${co("labels")} that train the model. That's a <b>feedback loop</b>. To break it, give one of the checks to chance. Press ${co("BY_CHANCE")}: what changes?`,
          { q: { e: `What could tell him whether ${door(y)} is left open?`, c: `What could tell the team whether posts about ${TOPICS[y]} are harmful?` }, opts: [{ e: "Ten more nights with the same plan", c: "Ten more days with the same queue" }, { e: "Counting more exactly how often the other doors are open", c: "A larger model, trained on the same labels" }, { e: "One visit a night that the dice decide", c: "One check a day that is picked at random" }], a: 2, why: { e: "More nights and better counting only tell him more about the doors that he knows. He has to go where his notes don't send him.", c: `More days bring labels for the same topics, and these labels say nothing about ${TOPICS[y]}. It takes a check that the model didn't ask for.` } });
        return [G.labels, G.seen, M];
      }

      const base = guard({ ...R, chance: 0 }).found, h = N.reduce((n, D) => n + D.dice.filter(i => D.hit.includes(i)).length, 0), P = NIGHTS * C, q = NIGHTS * V, hq = F - h, est = Math.round(100 * h / P), near = Math.abs(est - T) <= 7;
      if (!T) {
        end(); add([30], s, `No door was open in ten nights. With his notes alone, he would know nothing about most doors. But the dice have sent him to all ten, and he found them shut. So it's unlikely that many are left open.`, `No post was harmful. By score alone, most topics would never have got a check. But ${co("picked")} has covered all ten, and found nothing. So it's unlikely that many posts are harmful.`,
          { q: { e: "Wherever he came, the doors were shut. What does that say about the whole castle?", c: "No checked post was harmful. What does that say about all posts?" }, opts: [{ e: "It's certain that no door was open", c: "It's certain that none was harmful" }, { e: "Probably few doors are left open, or none", c: "Probably few posts are harmful, or none" }, { e: "Nothing", c: "Nothing" }], a: 1, why: { e: "The dice treat all doors alike. If many were left open, he would probably have found one. It's no proof that none is, because he wasn't at every door every night.", c: "The random checks treat all topics alike. If many posts were harmful, they would probably have found one. It's no proof that none is, because most posts weren't checked." } });
        return [G.labels, G.seen, M];
      }
      end();
      add(free(29), s, `Somebody left a door open ${times(T)}, and he noticed ${F || "none of it"}. ${base < F ? `With his notes alone, ${base ? `it would have been ${base}` : "he would have noticed nothing"}. The dice show him where to look${again ? ", and his notes send him back there" : ""}.` : base > F ? `With his notes alone, it would have been ${base}. The dice find new doors, but they also cost him visits to the doors that he knows.` : `With his notes alone, it would have been just as many.${M ? "" : " But then he'd know nothing about the other doors."}`}`,
        `${T} posts were harmful, and ${F || "none"} of them ${F === 1 ? "has" : "have"} a label. ${base < F ? `With ${co("BY_CHANCE")} = 0, ${base ? `it would be ${base}` : "not one would have a label"}. The random checks find new topics${again ? ", and the score brings them back" : ""}.` : base > F ? `With ${co("BY_CHANCE")} = 0, it would be ${base}. Random checks find new topics, but they cost checks on the topics that the model knows.` : `With ${co("BY_CHANCE")} = 0, it would be just as many.${M ? "" : " But then nobody would know anything about the other topics."}`}`);
      const z = ALL.filter(i => G.opens[i] && !G.labels[i]).sort((a, b) => G.opens[b] - G.opens[a])[0];
      if (z !== undefined) {
        const V1 = N.filter(D => D.queue.includes(z)).map(D => D.n); end(z);
        add(free(18), s, `One door still escapes him: ${door(z)}. It was open ${times(G.opens[z])}, but when he came, on night${V1.length > 1 ? "s" : ""} ${and(V1)}, it was shut. ${h ? "A few visits by dice find a lot, but not everything." : "With so few visits, the dice can miss a door."}`.replace("One door still escapes him", ALL.filter(i => G.opens[i] && !G.labels[i]).length > 1 ? "Some doors still escape him, for example" : "One door still escapes him").replace("example:", "example"),
          `${up(TOPICS[z])} still has no label. ${G.opens[z]} of its posts ${was(G.opens[z])} harmful, but the one that was checked, on day ${and(V1)}, was fine. ${h ? "A small random sample finds a lot, but not everything." : "A sample this small can miss a topic."}`.replace("the one that was checked, on day", V1.length > 1 ? "those that were checked, on days" : "the one that was checked, on day").replace(/, was fine/, V1.length > 1 ? ", were fine" : ", was fine"));
      }
      end();
      add(free(19), s, `The dice treat all doors alike. So their ${P} visits are a fair sample: ${h || "none"} of ${P} ${h === 1 ? "was" : "were"} open. For all 100 (ten doors, ten nights) that makes about ${est}. ${near ? `Really it was ${T}.` : `Really it was ${T}: ${P} visits are few, so that's only a rough guess.`}`,
        `${co("picked")} treats all topics alike, so it's a fair sample: ${h || "none"} of ${P} posts ${h === 1 ? "was" : "were"} harmful. For all 100 posts that makes about ${est}. ${near ? `Really it was ${T}.` : `Really it was ${T}: a sample of ${P} is small, so that's only a rough guess.`}`,
        V ? { q: { e: `${h || "None"} of ${P} doors picked by dice ${h === 1 ? "was" : "were"} open, and ${hq || "none"} of ${q} doors from his notes. Which number says more about the whole castle?`, c: `${h || "None"} of ${P} random checks ${h === 1 ? "was" : "were"} harmful, and ${hq || "none"} of ${q} picked by the score. Which number says more about all posts?` }, opts: [{ e: "The one from the dice", c: "The one from the random checks" }, { e: "The one from his notes", c: "The one from the score" }, { e: "Both added up", c: "Both added up" }], a: 0, why: { e: "His notes send him where he expects an open door. That says a lot about a few doors, but little about the whole castle. Added up, both numbers would lean towards these few doors.", c: "The score picks where the model expects harm. That says a lot about a few topics, but little about all posts. Added up, the sample would lean towards these few topics." } } : null);
      const all = guard({ ...R, chance: K }).found, plans = Array.from({ length: K }, (v, c) => ({ c, f: guard({ ...R, chance: c }).found })).sort((a, b) => b.f - a.f || b.c - a.c)[0];
      const why = "his notes use what he knows, and the dice find out what he doesn't know.", whyC = "checks by score use what the model knows, and random checks find out what it doesn't know.";
      if (V) add([30], s, all < F ? `If the dice decided every visit, he would notice only ${all || "none"}: they never send him back on purpose. ${base > F ? "That's why they shouldn't get too many of his visits. But without them, he'd never know how much he misses." : `So he needs both: ${why}`}` : `If the dice decided every visit, he would notice ${all > F ? `${all} in this castle, more than with this mix` : "just as many in this castle"}. Often, a mix does better: ${why}`,
        all < F ? `With ${co("BY_CHANCE")} = ${K}, only ${all || "none"} would have a label: nothing brings a known topic back on purpose. ${base > F ? "That's why random checks shouldn't take up too much. But without them, nobody knows how much is missed." : `So a system needs both: ${whyC}`}` : `With ${co("BY_CHANCE")} = ${K}, ${all > F ? `${all} would have a label here, more than with this mix` : "it would be just as many here"}. Often, a mix does better: ${whyC}`,
        all < F ? { q: { e: `What if the dice decided ${allOf(K)} visits?`, c: `What if BY_CHANCE were ${K}, the same as CHECKS?` }, opts: [{ e: "It would make no difference", c: "It would make no difference" }, { e: "He'd notice more", c: "More harmful posts would get a label" }, { e: "He'd notice less", c: "Fewer harmful posts would get a label" }], a: 2, why: { e: `It would be ${all} instead of ${F}. The dice find open doors, but they don't send him back there more often than anywhere else.`, c: `It would be ${all} instead of ${F}. Random checks find harmful topics, but they don't come back there more often than anywhere else.` } } : null);
      else add([30], s, plans.f > F ? `The dice find out a lot, but nothing follows from it. With ${plans.c ? `only ${num(plans.c)} visit${plans.c > 1 ? "s" : ""} by dice, and ${num(K - plans.c)} from his notes` : "all visits from his notes"}, he would have noticed ${plans.f}. ${plans.c ? "What he knows and what he finds out work best together." : "But then he'd know nothing about the other doors."}` : "The dice find out a lot, but nothing follows from it. In this castle, his notes wouldn't have helped him to notice more. Where a few doors are open again and again, they can.",
        plans.f > F ? `Random checks find out a lot, but nothing uses it. With ${co("BY_CHANCE")} = ${plans.c}, ${plans.f} posts would have a label. ${plans.c ? "Checks by score and random checks work best together." : "But then nobody would know anything about the other topics."}` : "Random checks find out a lot, but nothing uses it. With these posts, the score wouldn't have helped to find more. Where a few topics are harmful again and again, it can.",
        plans.f > F ? { q: { e: `He still has ${num(K)} visits a night. How could he notice more?`, c: `There are still ${K} checks a day. How could more harmful posts get a label?` }, opts: [{ e: "Give some visits back to his notes", c: "Give some checks back to the score" }, { e: "Shake the dice longer", c: "Shuffle the topics better" }, { e: "Not at all, with so few visits", c: "Not at all, with so few checks" }], a: 0, why: { e: `His notes know by now where it's worth going back. With ${plans.c ? num(K - plans.c) + " of the visits" : "all visits"} from his notes, he would have noticed ${plans.f} instead of ${F}.`, c: `The score knows by now which topics are worth another check. With BY_CHANCE = ${plans.c}, it would have been ${plans.f} instead of ${F}.` } } : null);
      return [G.labels, G.seen, M];
    },
    draw(s, { inp: R, code }) {
      const G = guard(R), S = [], H = 29, X = n => 61 + 22 * (n - 1), Y = i => 21 + H * i, box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], T = G.nights[s.upto - 1], names = code ? TOPICS : DOORS;
      const word = (k, x, y, v) => S.push({ s: "text", k, x, y, v }), diamond = (x, y, r) => [[x, y - r], [x + r, y], [x, y + r], [x - r, y]];
      if (s.now) S.push({ s: "poly", k: "now", pts: box(X(s.now[0]), 0, 22 * (s.now[1] - s.now[0] + 1), 20 + H * 10), fill: s.now[1] > s.now[0] ? "var(--acsoft)" : "var(--acline)", line: "transparent" });
      if (s.look !== null) S.push({ s: "poly", k: "look", pts: box(61, Y(s.look) + .5, 285, H - 1.5), cls: "on" });
      if (s.notes) S.push({ s: "poly", k: "all", pts: box(286, -4, 58, 25 + H * 10), cls: "on" });
      S.push({ s: "pic", k: "moon", pic: code ? "calendar" : "moon", x: 29, y: 9, r: 18 }, { s: "pic", k: "book", pic: code ? "tag" : "notebook", x: 314, y: 9, r: 19 });
      for (let n = 1; n <= NIGHTS; n++) word("n" + n, X(n) + 11, 10, n);
      for (const i of ALL) {
        S.push({ s: "poly", k: "b" + i, pts: box(0, Y(i) + .4, 58, H - .8), line: "var(--ac)", tap: "row" + i, lbl: code ? `${TOPICS[i]}: ${often(R.every[i], "harmful", "day")}. Change it` : `${up(door(i))} is ${often(R.every[i], "open", "night")}. Change it` });
        word("d" + i, 29, Y(i) + H / 2, names[i]); word("t" + i, 314, Y(i) + H / 2, share(T ? T.labels[i] : 0, T ? T.seen[i] : 0, code));
      }
      // Many small signs in one shape, so that a phone has little to draw: loops, joined by lines that go up and down again and so leave no trace.
      // A frame is a loop and a smaller one the other way round, which leaves a hole
      const loop = (x, y, r, m, turn, dir) => Array.from({ length: m + 1 }, (v, j) => { const w = turn + dir * 2 * Math.PI * (j % m) / m; return [x + r * Math.cos(w), y + r * Math.sin(w)]; });
      const frame = (x, y, r, m, turn, wide) => { const o = loop(x, y, r, m, turn, 1); return wide ? [...o, ...loop(x, y, r - wide, m, turn, -1), o[0]] : o; };
      const signs = (k, L, fill) => { if (L.length) S.push({ s: "poly", k, pts: L.flatMap(l => [[l[0][0], 0], ...l, [l[0][0], 0]]), fill, line: "transparent" }); };
      const cell = (D, i, wide) => D.dice.includes(i) ? frame(X(D.n) + 11, Y(i) + H / 2, 12, 4, 0, wide) : frame(X(D.n) + 11, Y(i) + H / 2, 13, 4, Math.PI / 4, wide && wide + .4), ring = (n, i) => frame(X(n) + 11, Y(i) + H / 2, 5.8, 14, 0, 2.7);
      const past = G.nights.slice(0, s.upto), later = G.nights.slice(s.upto), of = (L, key, f) => L.flatMap(D => D[key].map(i => f(D, i)));
      const calm = D => D.queue.filter(i => !D.hit.includes(i));
      signs("in", of(past, "queue", (D, i) => cell(D, i, 0)), "var(--card)");
      signs("was", past.flatMap(D => calm(D).map(i => cell(D, i, 1.9))), "var(--mute)");
      signs("hit", of(past, "hit", (D, i) => cell(D, i, 3)), "var(--ok)");
      signs("later", of(later, "open", (D, i) => ring(D.n, i)), "var(--mute)");
      signs("miss", of(past, "miss", (D, i) => ring(D.n, i)), "var(--bad)");
      signs("seen", of(past, "hit", (D, i) => ring(D.n, i)), "var(--ok)");
      // under the table: what a ring means, and two cards that say how his visits are split. Their signs are the ones in the table
      const V = R.checks - R.chance, ly = Y(10) + 14, cy = ly + 12, mid = cy + 18;
      signs("l1", [frame(7, ly, 5.8, 14, 0, 2.7)], "var(--mute)"); word("l1t", code ? 41 : 32, ly, code ? "harmful" : "open"); word("plan", 206, ly, code ? `CHECKS = ${R.checks} a day:` : `His ${num(R.checks)} visits a night:`);
      const card = (k, x, w, sign, pic, v, more, lbl) => { S.push({ s: "poly", k: "c" + k, pts: box(x, cy, w, 36), ...(more ? { tap: k, lbl, line: "var(--ac)" } : { fill: "transparent", line: "var(--plane)" }) }, { s: "pic", k: "p" + k, pic, x: x + 47, y: mid, r: 22 }); signs("s" + k, [sign(x + 19)], "var(--mute)"); word("w" + k, x + 60 + (w - 68) / 2, mid, v); };
      const w1 = code ? 152 : 186;
      card("notes", 1, w1, x => frame(x, mid, 12, 4, Math.PI / 4, 2.2), code ? "chart" : "notebook", code ? `${V} by score` : `${V} from his notes`, R.chance, code ? `${V} by score. One more` : `${V} from his notes. One more`);
      card("dice", w1 + 9, 336 - w1, x => frame(x, mid, 11, 4, 0, 1.9), "dice", code ? `BY_CHANCE = ${R.chance}` : `${R.chance} by dice`, V, code ? `BY_CHANCE is ${R.chance}. One more` : `${R.chance} by dice. One more`);
      const F = T ? T.found : 0, O = T ? T.total : 0, D = G.nights.slice(0, s.upto), h = D.reduce((n, d) => n + d.dice.filter(i => d.hit.includes(i)).length, 0);
      return [
        { t: "scene", k: "nights", h: 390, x: [0, 346], y: [0, 376], down: true, mw: 560, can: code ? "Press a topic or a card to change it" : "Press a door or a card to change it", cap: s.upto ? code ? `Day ${s.upto}: ${O} harmful so far, ${F} with a label` : O ? `Night ${s.upto}: open ${times(O)} so far, noticed ${F}` : `Night ${s.upto}: no door open so far` : code ? "Before day 1" : "Before the first night", alt: code ? "A table of ten topics and ten days" : "A table of ten doors and ten nights", shapes: S },
        { t: "vars", k: "sum", more: true, cap: code ? "What the checks have found" : "What his visits have found", items: code
          ? [["labels", F], ["missed", O - F, O > F ? "bad" : ""], ["harmful by score", share(F - h, V * s.upto, true)], ["harmful by chance", share(h, R.chance * s.upto, true)]]
          : [["Noticed", F], ["Open, and he doesn't know", O - F, O > F ? "bad" : ""], ["Visits from his notes", share(F - h, V * s.upto) + " open"], ["Visits by dice", share(h, R.chance * s.upto) + " open"]] },
      ];
    },
    tap(k, s, inp) { if (k.startsWith("row")) { const i = +k.slice(3), e = inp.every[i]; inp.every[i] = e === 0 || e > 3 ? 3 : e === 1 ? 0 : e - 1; } else inp.chance = Math.max(0, Math.min(inp.checks, inp.chance + (k === "dice" ? 1 : -1))); return { inp }; },
    goals: [
      { n: { e: "The castle from the start, at most four visits a night: let him notice an open door 18 times or more", c: "EVERY as at the start, CHECKS at most 4: get a label on 18 harmful posts or more" }, ok: x => x.end && x.inp.checks < 5 && x.inp.every.every((e, i) => e === CASTLE[i]) && x.result[0].reduce((a, b) => a + b) >= 18, by: { inp: { checks: 4, chance: 1, every: CASTLE.slice() } } },
      { n: { e: "No dice, three doors left open again and again, and he still notices every time", c: "BY_CHANCE = 0, three topics with harmful posts, and still missed is 0" }, ok: x => x.end && !x.inp.chance && !x.result[2] && x.inp.every.filter(e => e && e < 6).length >= 3, by: { inp: { checks: 3, chance: 0, every: [2, 1, 3, 0, 0, 0, 0, 0, 0, 0] } } },
      { n: { e: "One visit by dice: leave a door open every second night, so that he never notices it", c: "BY_CHANCE = 1: let a topic be harmful every second day, and still get no label" }, ok: x => x.end && x.inp.chance === 1 && x.inp.every.some((e, i) => e === 2 && !x.result[0][i]), by: { inp: { checks: 3, chance: 1, every: CASTLE.map((e, i) => i === 4 ? 2 : e) } } },
    ],
    think: ["Ask of every number: <b>how often did somebody look?</b> 0 of 0 isn't the same as 0 of 10.", "When a system collects its own data, draw the circle: who decides what gets checked, and where do the results go?", "Leave a small part of the checks to chance, always. It finds what's new, and only this part shows how much you miss.", "Don't leave everything to chance. What you know already should decide about the other checks."],
    life: ["Ticket inspectors go back to the tram line where they caught the most people. Soon their list shows only this line.", "A bank learns from its loans who pays them back. About the people it sent away, it learns nothing.", "A video app learns from your clicks. You can't click on what it never shows you.", "Where more people are tested, more ill people are found. That alone doesn't mean that more people are ill there."],
    map: [["A door", "A topic, with one new post a day"], ["That night, somebody has left it open", "The post is <code>harmful</code>"], ["Time for only a few doors a night", "<code>CHECKS</code>: what people can check in a day"], ["His notes: open 1 of 2 times", "The training data: <code>labels</code> and <code>seen</code>"], ["What was open most often comes first", "<code>model</code>: the highest <code>score</code> comes first"], ["Never been there: that counts as 0", "<code>max(1, seen[t])</code> gives 0/0 the score 0"], ["The dice decide a visit", "<code>BY_CHANCE</code>: a random sample"], ["Open, and he doesn't know", "<code>missed</code>: no check, no label"]],
    limit: "All numbers are invented, and the dice always give the same order, so that you can compare plans. Real harmful posts are much rarer, so a random sample has to be far larger to catch any. A real model doesn't give 0 to a kind of post that it has never seen: it guesses. It can also ask for the posts it is least sure about (active learning), and users report posts too. All of this helps, but it has gaps. Without a steady random sample, it's hard to tell how large they are.",
    py: () => `labels, seen, missed = simulate()
RESULT = [list(labels.values()), list(seen.values()), missed]`,
  });
})();
// ==== ml.boosting ====
// Boosting: each child repairs only what the class still gets wrong. That makes the class good fast, and it also makes the class chase one hollow pumpkin.
(() => {
  // the class's pumpkins (width in cm, weight in kg when full), and Yuna's secret ones
  const W = [22, 25, 28, 31, 34, 37, 40, 43], FULL = [2, 3, 6, 11, 14, 14, 15, 17], N = 24;
  const VAL = [[24, 4], [27, 6], [30, 9], [33, 10], [36, 14], [38, 14], [42, 15]];
  const sum = L => L.reduce((a, b) => a + b, 0), mean = L => sum(L) / L.length, light = y => Math.max(1, Math.round(y / 4)), co = t => `<code>${t}</code>`;
  const weigh = inp => FULL.map((y, i) => inp.hollow.includes(W[i]) ? light(y) : y);
  // ---------- the algorithm, as in the Python code ----------
  function fitStump(left) {
    let best = null;
    for (let k = 1; k < W.length; k++) {
      const a = left.slice(0, k), b = left.slice(k), low = mean(a), high = mean(b), error = sum(a.map(r => (r - low) ** 2)) + sum(b.map(r => (r - high) ** 2));
      if (!best || error < best.error - 1e-9) best = { error, cut: (W[k - 1] + W[k]) / 2, low, high };
    }
    return best;
  }
  const guess = (w, M, n) => M.first + sum(M.team.slice(0, n).map(t => M.lr * (w < t.cut ? t.low : t.high)));
  const rest = (ws, M, n) => ws.map((y, i) => y - guess(W[i], M, n));
  function boost(ws, lr) {
    const M = { first: mean(ws), lr, team: [], own: [], val: [] }, note = n => { M.own.push(mean(rest(ws, M, n).map(Math.abs))); M.val.push(mean(VAL.map(([w, y]) => Math.abs(y - guess(w, M, n))))); };
    note(0); for (let n = 0; n < N; n++) { M.team.push(fitStump(rest(ws, M, n))); note(n + 1); }
    const e = M.val.slice(1); M.best = e.indexOf(Math.min(...e)) + 1; return M;
  }
  const memo = {}, both = inp => { const k = JSON.stringify([inp.lr, inp.hollow]); return memo[k] = memo[k] || { ws: weigh(inp), A: boost(weigh(inp), 1), B: boost(weigh(inp), inp.lr) }; };
  // ---------- words ----------
  const kg = v => String(+Math.abs(v).toFixed(1)), num = v => String(+v.toFixed(1)).replace(/^-0$/, "0"), sg = (v, C) => { const t = num(v); return t === "0" ? t : (v > 0 ? "+" : C ? "-" : "−") + kg(v); };
  const more = v => `${kg(v)} kg ${v > 0 ? "more" : "less"}`, pc = lr => Math.round(lr * 100) + "%", CNT = ["none", "one", "two", "three", "four", "five", "six", "seven", "eight"], Cap = t => t[0].toUpperCase() + t.slice(1);
  // who stands alone on one side of the cut, and is it a lantern?
  const alone = (inp, t) => t.cut > 41 && inp.hollow.includes(43) ? "wider" : t.cut < 24 && inp.hollow.includes(22) ? "narrower" : "";
  const ruleE = (inp, t) => { const a = alone(inp, t); return a ? `at ${t.cut} cm, and only ${inp.hollow.length === 1 ? "the" : "one"} lantern is ${a}: ${more(a === "wider" ? t.high : t.low)} there, ${more(a === "wider" ? t.low : t.high)} for all the others` : `at ${t.cut} cm: ${more(t.high)} for wider pumpkins, ${more(t.low)} for the others`; }, ruleC = t => `${co("cut = " + t.cut)}, ${co("low = " + num(t.low))}, ${co("high = " + num(t.high))}`;
  // the deepest hole in the guess at a lantern (or a cliff, when only narrower full ones are left beside it)
  function hole(inp, M, n) {
    const full = W.map((_, k) => k).filter(k => !inp.hollow.includes(W[k]));
    return W.map((_, i) => i).filter(i => !full.includes(i)).map(i => { const l = full.filter(k => k < i).pop(), r = full.find(k => k > i), g = k => guess(W[k], M, n); return { i, cliff: r === undefined, deep: l === undefined ? 0 : (r === undefined ? g(l) : Math.min(g(l), g(r))) - g(i) }; }).filter(o => o.deep > 1.5).sort((a, b) => b.deep - a.deep)[0];
  }
  const cell = w => W.reduce((b, x, i) => Math.abs(x - w) < Math.abs(W[b] - w) ? i : b, 0);

  // ---------- the picture ----------
  const X = [20, 45.5], Y = [-3.6, 23.6], H = 254, kx = 326 / (X[1] - X[0]), ky = (H - 34) / (Y[1] - Y[0]), XL = X[0] + .3, XR = X[1] - .3;
  const at = (x, y, L) => L.map(([a, b]) => [x + a / kx, y + b / ky]);   // points given in pixels around a place
  const size = w => 14.3 + (w - 22) * .16;
  function pumpkin(i, y, hollow, o) {
    const w = W[i], r = size(w), oval = Array.from({ length: 16 }, (_, k) => [Math.cos(k * Math.PI / 8) * r * .46, Math.sin(k * Math.PI / 8) * r * .97]), skin = { fill: "var(--spark)", line: "var(--warn)" }, dark = { fill: "var(--ink)", line: "var(--ink)" }, f = { cls: o.dim ? "dim" : "" };
    return [
      { s: "poly", k: "s" + i, pts: at(w, y, [[-3, r - 2], [-2, r + 6], [4, r + 7], [3, r - 2]]), fill: "var(--ok)", line: "var(--ok)", ...f },
      { s: "circle", k: "p" + i, x: w, y, r: r / kx, ...skin, ...f, tap: "p" + i, lbl: `Pumpkin, ${w} cm wide, ${num(y)} kg, ${hollow ? "a hollow lantern. Press to get a full one" : "full. Press to hollow it out"}` },
      { s: "poly", k: "o" + i, pts: at(w, y, oval), fill: "none", line: "var(--warn)", ...f },
      ...(hollow ? [
        ...[-1, 1].map(d => ({ s: "poly", k: `e${i}${d}`, pts: at(w, y, [[d * r * .42 - r * .19, r * .1], [d * r * .42 + r * .19, r * .1], [d * r * .42, r * .42]]), ...dark, ...f })),
        { s: "poly", k: "m" + i, pts: at(w, y, [[-r * .58, -r * .18], [-r * .3, -r * .32], [-r * .1, -r * .2], [r * .1, -r * .32], [r * .3, -r * .2], [r * .58, -r * .18], [r * .34, -r * .6], [-r * .34, -r * .6]]), ...dark, ...f },
      ] : []),
    ];
  }
  const stairs = (M, n) => { const cuts = [...new Set(M.team.slice(0, n).map(t => t.cut))].sort((a, b) => a - b), xs = [XL, ...cuts, XR]; return xs.slice(1).flatMap((x, i) => { const g = guess((xs[i] + x) / 2, M, n); return [[xs[i], g], [x, g]]; }); };

  PLAY({
    id: "ml.boosting",
    name: ({ hollow }) => ({ e: !hollow.length ? "No pumpkin is hollow. Can a class still learn too much?" : hollow.length > 1 ? "Some pumpkins are hollow. Why are full ones guessed wrong?" : "One pumpkin is hollow. Why are full ones guessed wrong?", c: "Boosting: each tree learns what is left over" }),
    story: { e: "At the fair you win a pumpkin if you guess its weight. A class practises with eight. Each child adds one rule.", c: "Predict a pumpkin's weight from its width with many small trees. Each tree is a stump: one cut, two numbers." },
    task: { e: "Press Next and see what each rule repairs. Then press another pumpkin to hollow it out.", c: "Press Next and see what each stump fits. Then press another pumpkin to make it an outlier." },
    press: { e: "Press a pumpkin to hollow it out. Press a lantern to get a full pumpkin back.", c: "Press a pumpkin to make it an outlier with about a quarter of the weight, or to undo that." },
    watch: { e: "The numbers below the pumpkins. Which pumpkin does the next rule work for?", c: "The residuals below the pumpkins. Which row does the next stump work for?" },
    got: ({ hollow }) => ({ e: `Each child repairs only what's still missing. So the class gets good fast, but in the end it also ${!hollow.length ? "learns what was just chance" : `works for the odd ${hollow.length > 1 ? "ones" : "one"} out`}. Small steps usually help, and so does stopping when Yuna's line climbs.`, c: "Each stump fits the residuals of the team so far. That lowers the error fast, and later it fits noise. A small lr and early stopping on val keep the useful part." }),
    quiz: { q: { e: "A class takes each rule in full and is at its best after 3 rules. Now it takes only a tenth of each rule. How many rules will it need?", c: "With lr = 1 a model is best after 3 trees. Now you set lr = 0.1. How many trees will it need?" },
      opts: [{ e: "Many more than 3", c: "Many more than 3" }, { e: "About 3 again", c: "About 3 again" }, { e: "Fewer than 3", c: "Fewer than 3" }], a: 0,
      why: { e: "Each rule now closes only a tenth of the gap, so more children must speak. In return, no single rule can do much harm.", c: "Each tree closes only a tenth of the gap. That's why you see pairs like lr = 0.05 with 2,000 rounds, and early stopping to find the right number." } },
    start: { lr: .2, hollow: [37] }, keep: true,
    inputs: [
      { k: "lr", n: { e: "The careful class takes this much of each rule", c: "lr of the second model" }, t: "range", min: .05, max: 1, step: .05, fmt: (v, C) => C ? String(+(+v).toFixed(2)) : pc(v) },
      { k: "hollow", n: { e: "Hollow pumpkins", c: "Outliers" }, t: "many", opts: W.map(w => [w, w + " cm"]) },
    ],
    check: ({ hollow }) => hollow.length > 3 ? "Three lanterns are enough. Press one of them to get a full pumpkin back." : "",
    tries: [
      { n: { e: "No lantern at all", c: "No outlier" }, inp: { lr: .2, hollow: [] } },
      { n: { e: "The widest one is hollow", c: "Outlier at the end" }, inp: { lr: .2, hollow: [43] } },
      { n: { e: "Only 5% of each rule", c: "lr = 0.05" }, inp: { lr: .05, hollow: [37] } },
    ],
    random(r) { const n = r() < .15 ? 0 : r() < .7 ? 1 : 2, s = new Set(); while (s.size < n) s.add(W[1 + Math.floor(r() * 7)]); return { lr: Math.round((r() < .75 ? .05 + r() * .4 : .5 + r() * .5) * 20) / 20, hollow: [...s].sort((a, b) => a - b) }; },
    hint: { e: "Go to the last step first. Then press a pumpkin or move the slider, and see at once what changes.", c: "Go to the last step first. Then press a pumpkin or change <code>lr</code>, and see at once what changes." },
    code: R`from statistics import mean

def fit_stump(widths, residuals):
    pairs, best = list(zip(widths, residuals)), None
    for a, b in zip(widths, widths[1:]):
        cut = (a + b) / 2
        low = mean(r for w, r in pairs if w < cut)
        high = mean(r for w, r in pairs if w > cut)
        error = sum((r - (low if w < cut else high)) ** 2
                    for w, r in pairs)
        if best is None or error < best[0] - 1e-9:
            best = error, cut, low, high
    return best[1:]

def predict(w, first, team, lr):
    return first + sum(lr * (low if w < cut else high)
                       for cut, low, high in team)

def boost(widths, weights, val, lr, rounds=24):
    first, team, errors = mean(weights), [], []
    for _ in range(rounds):
        residuals = [y - predict(w, first, team, lr)
                     for w, y in zip(widths, weights)]
        team.append(fit_stump(widths, residuals))
        misses = [abs(y - predict(w, first, team, lr))
                  for w, y in val]
        errors.append(mean(misses))
    best = errors.index(min(errors)) + 1
    return first, team[:best], errors`,
    run(inp, add) {
      const { ws, A, B } = both(inp), L = W.map((_, i) => i).filter(i => inp.hollow.includes(W[i])), one = L.length === 1, h = L[0], the = one ? "the" : "a", own = A.own[N], y24 = A.val[N], top = A.val[A.best];
      const S = (m, o = {}) => ({ m, of: "A", n: 0, ...o });
      const r0 = rest(ws, A, 0), hi = Math.max(...r0), lo = Math.min(...r0), [t1, t2, t3] = A.team;
      add(null, S("start"), `Eight pumpkins: further right means wider, higher up means heavier. ${!L.length ? "All of them are full." : one ? `The one with a face is a hollow lantern: only ${ws[h]} kg. On the class's list it's just a number, so nobody knows.` : "The ones with a face are hollow lanterns, much too light for their size. On the class's list they are just numbers, so nobody knows."}`,
        `${co("widths")} is the only feature, ${co("weights")} is the target. ${!L.length ? "There is no outlier." : one ? `One row is an outlier: ${W[h]} cm wide, but only ${ws[h]} kg. The program sees the number, not the reason.` : `${Cap(CNT[L.length])} rows are outliers. The program sees the numbers, not the reason.`}`);
      add([20], S("first"), `The first guess is the same for every pumpkin: the average, ${num(A.first)} kg. Below you see what's missing: ${sg(hi)} means ${kg(hi)} kg too low, ${sg(lo)} means ${kg(lo)} kg too high. The box marks the biggest gap.`,
        `${co("first")} is the mean of the weights, ${num(A.first)}. Below you see the ${co("residuals")}: weight minus guess. For squared error they are the negative gradient of the loss, and that's where the name gradient boosting comes from.`);
      add([22, 24, 6, 7, 8, 9], S("rule", { t: 0, p: 1 }), `A rule is one cut, and one number for each side. The first child cuts where it helps most, at ${t1.cut} cm, and takes the average of what's missing on each side: ${sg(t1.low)} and ${sg(t1.high)}.`,
        `${co("fit_stump")} tries all 7 cuts. ${t1.cut} leaves the smallest squared error. ${co("low")} and ${co("high")} are the mean residuals on the two sides: ${num(t1.low)} and ${num(t1.high)}.`);
      add([13, 24, 22, 16], S("added", { n: 1, p: 0 }), `The class adds the rule to its first guess: ${num(guess(20, A, 1))} kg for narrow pumpkins, ${num(guess(45, A, 1))} kg for wide ones. That still isn't right for all of them, so the numbers below are worked out again.`,
        `${co("predict")} adds the stump to ${co("first")}: ${num(guess(20, A, 1))} or ${num(guess(45, A, 1))}. Then the residuals are computed again, now from the new predictions.`);
      add([24, 6, 7, 8, 9, 13], S("both", { t: 1, n: 2, p: 1 }), `The second child gets only the new numbers. It cuts ${ruleE(inp, t2)}. So it works on what the first rule left over, not on the weights.`,
        `The second stump fits the new ${co("residuals")}, not ${co("weights")}: ${ruleC(t2)}. It works on what the first one left over.`,
        { q: { e: "Now it's the second child's turn. What does it learn from?", c: "What is the second stump fitted to?" }, opts: [{ e: "From the same numbers as the first child", c: "To the same targets as the first one" }, { e: "Only from what's still missing now", c: "To the residuals of the team so far" }, { e: "From eight other pumpkins", c: "To a new random sample of rows" }], a: 1,
          why: { e: "From the same numbers it would make the same rule again, and the class would add it twice. So each child works only on what's left over.", c: "The same targets would give the same stump again, and the team would overshoot. A new random sample for each tree is bagging, as in a random forest." } });
      // the third rule: whose gap is the biggest, and who pays for the repair?
      const r2 = rest(ws, A, 2), r3 = rest(ws, A, 3), big = r2.reduce((b, v, i) => Math.abs(v) > Math.abs(r2[b]) ? i : b, 0), side = i => W[i] < t3.cut, mates = L.includes(big) ? W.map((_, i) => i).filter(i => i !== big && side(i) === side(big)) : [], fullMates = mates.filter(i => !L.includes(i)), worse = fullMates.filter(i => Math.abs(r3[i]) > Math.abs(r2[i]) + .05).length, all8 = W.filter((_, i) => Math.abs(r3[i]) > Math.abs(r2[i]) + .05).length;
      const chase = L.includes(big) && Math.abs(r3[big]) < Math.abs(r2[big]) - .05, move = side(big) ? t3.low : t3.high, where = `${side(big) ? "narrower" : "wider"} than ${t3.cut} cm`, second = Math.max(...r2.map((v, i) => i === big ? 0 : Math.abs(v)));
      add([22, 24, 6, 7, 8, 9, 13], S("both", { t: 2, n: 3, p: 2 }),
        chase && mates.length ? `The biggest gap was ${the} lantern's: ${kg(r2[big])} kg too ${r2[big] < 0 ? "much" : "little"}. So everything ${where} gets ${more(move)}. ${worse ? `That's bad for ${CNT[worse]} full ${worse === 1 ? "one" : "ones"} on that side: ${worse === 1 ? "it is" : "they are"} further off than before.` : fullMates.length ? "The full ones on that side have to move too." : "On that side there are only lanterns, so it hurts no full one."}`
          : chase ? `The biggest gap was ${the} lantern's: ${kg(r2[big])} kg too ${r2[big] < 0 ? "much" : "little"}. It stands at the end of the row, so one cut reaches it alone: ${more(move)} there.`
          : `The third child cuts ${ruleE(inp, t3)}. ${all8 ? `One cut can't please everybody: ${CNT[all8]} of the eight ${all8 === 1 ? "is" : "are"} further off than before.` : "Nobody is further off than before."}`,
        chase && mates.length ? `${one ? "The" : "An"} outlier had the largest residual, ${num(r2[big])}, and squaring makes it count most. So the stump changes the prediction for every width ${side(big) ? "below" : "above"} ${t3.cut} by ${num(move)}.${worse ? ` ${Cap(CNT[worse])} good ${worse === 1 ? "row gets" : "rows get"} worse.` : ""}`
          : chase ? `${one ? "The" : "An"} outlier had the largest residual, ${num(r2[big])}. It's the last row, so one threshold isolates it: a leaf with a single row, and its value is ${num(move)}.`
          : `The third stump: ${ruleC(t3)}. ${all8 ? `The squared error falls, but ${CNT[all8]} of the 8 residuals ${all8 === 1 ? "grows" : "grow"}.` : "No residual grows."}`,
        chase && fullMates.length && r2[big] < -1.2 * second ? { q: { e: `${one ? "The" : "One"} lantern is ${kg(r2[big])} kg off, the others at most ${kg(second)} kg. What will the third child's rule do?`, c: `${one ? "The" : "One"} outlier's residual is ${num(r2[big])}, the others lie between -${kg(second)} and ${kg(second)}. What will the third stump do?` },
          opts: [{ e: "Nothing for the lantern: it's only one of eight", c: "Ignore the outlier: it's one row of eight" }, { e: "Guess less for it, and for full ones beside it too", c: "Predict less for it, and for good rows too" }, { e: "Guess less for the lantern, and only for it", c: "Predict less for the outlier, and only for it" }], a: 1,
          why: { e: "The child sees only numbers, and the lantern's is the biggest. But a rule has just one cut, so it can't reach the lantern without the ones on the same side.", c: "The largest residual counts most, and nothing marks the row as wrong. A stump has one threshold, so all rows on that side move together." } } : null);
      const pit = hole(inp, A, N), small = own < .05;
      add([21, 22, 24], S("all", { n: N }), `The other children go on in the same way. After ${N} rules the class is ${small ? "less than 0.1" : `only ${kg(own)}`} kg off on average for its own pumpkins. ${pit ? `But look at the lantern${one ? "" : ` of ${W[pit.i]} cm`}: there the guess ${pit.cliff ? "falls off a cliff" : "has a deep hole"}.` : "The line follows almost every one of them."}`,
        `After ${N} rounds the mean error on the training rows is ${small ? "below 0.1" : num(own)}. ${pit ? `The predictions follow even the ${one ? "outlier" : "outliers"}.` : "The predictions follow almost every row."} A low training error alone proves nothing.`);
      // Yuna's test: who falls into the hole?
      const miss = VAL.map(([w, y]) => y - guess(w, A, N)), hit = VAL.map((_, k) => k).filter(k => L.includes(cell(VAL[k][0])) && miss[k] > 2.5), w1 = hit.reduce((b, k) => miss[k] > miss[b] ? k : b, hit[0]), bad = y24 > A.val[0] + .05;
      add([25, 16, 27], S("test", { n: N, y: true }), `Yuna has weighed seven other pumpkins, all of them full. ${hit.length ? `${Cap(CNT[hit.length])} of them ${hit.length === 1 ? "is" : "are"} about as wide as ${the} lantern, and the class guesses too low there: the one of ${VAL[w1][0]} cm weighs ${VAL[w1][1]} kg, the class says ${num(guess(VAL[w1][0], A, N))} kg.` : L.length ? `None of them is within 1 cm of ${the} lantern's width. Still, the class is ${kg(y24)} kg off on average: it has also learned what was just chance.` : `Here the class is ${kg(y24)} kg off on average, more than for its own: it has also learned what was just chance.`}`,
        `${co("val")} holds seven rows that the team never saw. The mean error there is ${num(y24)}, on the training rows ${small ? "it's below 0.1" : `only ${num(own)}`}. The team has learned noise: that's overfitting.`,
        Math.abs(y24 - A.val[0]) < .1 ? null : { q: { e: "Yuna has weighed seven other pumpkins, all of them full, and kept the weights secret. How far off is the class for them, on average?", c: "val holds seven rows that no stump was fitted to. How large is the mean error there?" },
          opts: [{ e: `${small ? "Less than 0.1" : `About ${kg(own)}`} kg, like for its own`, c: `${small ? "Below 0.1" : `About ${num(own)}`}, like the training error` }, { e: `More, but less than if it always said ${num(A.first)}\u00a0kg`, c: "Larger, but smaller than with the mean alone" }, { e: `Even more than if it always said ${num(A.first)}\u00a0kg`, c: "Even larger than with the mean alone" }], a: bad ? 2 : 1,
          why: { e: `With ${num(A.first)} kg for every pumpkin it was ${kg(A.val[0])} kg off, now it's ${kg(y24)} kg. The class knows its own pumpkins by heart, and that doesn't help with others.`, c: `The mean alone gives an error of ${num(A.val[0])}, with ${N} stumps it's ${num(y24)}. The training error can't show that, because the stumps were made to lower it.` } });
      const climbs = y24 > top + .15, never = A.val[0] <= top;
      const falls = `The line for its own pumpkins falls to ${small ? "almost 0" : kg(own)} kg.`, stumps = n => `${n} ${n === 1 ? "stump" : "stumps"}`;
      add([27, 28, 29], S("chart", { n: A.best, p: N, y: true, ch: "own" }), never ? `${falls} The line for Yuna's starts at ${kg(A.val[0])} kg, and even at its best after that it's ${kg(top)} kg. So for her pumpkins, all the rules together did more harm than good.` : climbs ? `${falls} The line for Yuna's is lowest after rule ${A.best} and then climbs. So the class should have stopped there: what came later did more harm than good.` : A.best === N ? `${falls} The line for Yuna's falls too, but only to ${kg(top)} kg. It's lowest at the very end, so this time no rule was too much.` : `${falls} The line for Yuna's is lowest after rule ${A.best}, with ${kg(top)} kg, and at the end it's about the same. So this time the later rules did hardly any harm.`,
        `${co("errors")} is smallest after ${stumps(A.best)}, so ${co("team[:best]")} keeps ${A.best} of ${N}. ${never ? `That's <b>early stopping</b>. But ${co("first")} alone, without any stump, would have been better still.` : climbs ? `That's <b>early stopping</b>. Real libraries stop when the error on ${co("val")} hasn't improved for a while.` : `That's <b>early stopping</b>. Here it saves almost nothing, because the error on ${co("val")} doesn't climb.`}`);
      const lr = inp.lr, p = pc(lr), b = B.best, x = B.val[b];
      if (lr < 1) {
        add([22, 24, 13, 16], S("slow", { of: "B", t: 0, n: 1, p: 1, ch: "slow", upto: 1 }), `The children start again, and now the class is careful: it takes only ${p} of each rule. The first child says the same as before, but the line goes only part of the way. So one rule alone ${lr <= .3 ? "can't do much harm" : "does less harm"}.`,
          `The same data, now with ${co("lr = " + num2(lr))}. The first stump is the same as before, but ${co("predict")} adds only ${num2(lr)} of it. This is called shrinkage: no single tree gets its full weight.`);
        if (lr <= .5 && b > 2) {
          const m = Math.max(2, Math.min(b - 1, Math.round(1 / lr))), rm = rest(ws, B, m), up = B.team.slice(0, m).every(t => t.high > t.low);
          const k = L.reduce((q, i) => rm[i] < rm[q] ? i : q, h), wait = L.length && !L.includes(k - 1) && !L.includes(k + 1) && r0[k] < -1 && rm[k] < r0[k] * .75;
          add([22, 24], S("slow", { of: "B", n: m, p: m, ch: "slow", upto: m }), `Much is still missing, so the next children go on ${up ? "with what many pumpkins agree on: wide ones are heavier" : "with it, and each one repairs a little"}. After ${m} rules ${wait ? `the lantern${one ? "" : ` of ${W[k]} cm`} still gets ${kg(rm[k])} kg too much: it's alone among full pumpkins, so it has to wait.` : up ? "the guess climbs in several small steps." : "the line has several small steps."}`,
            `The residuals shrink slowly, so the next stumps ${up ? "find the same trend again: wider means heavier" : "go on with what is left"}. After ${m} stumps ${wait ? `the outlier's residual is still ${num(rm[k])}. A pattern that many rows share is learned first.` : up ? "the predictions rise in several small steps." : "the predictions have several small steps."}`);
        }
        const better = +kg(x) < +kg(top), same = kg(x) === kg(top), clean = pit && !hole(inp, B, b), few = b === N && lr <= .3 && B.val[N - 4] - x > .05;
        add([28, 29], S("end", { of: "B", n: b, p: N, y: true, ch: "end" }), `${few ? `Yuna's line still falls at rule ${N}, to ${kg(x)} kg: with such small steps, ${N} children are too few.` : `${b === N ? `After all ${N} rules` : `Stopped after rule ${b}`}, the careful class is ${kg(x)} kg off for Yuna's pumpkins.`} With full rules it was ${kg(top)} kg at best${climbs ? ` and ${kg(y24)} kg at the end` : ""}. ${clean ? "The solid line has no hole yet. " : better ? `${lr <= .5 ? "Small steps" : "Taking less of each rule"} helped. ` : same ? "So the best result is the same. " : `This time ${lr <= .5 ? "small steps" : "taking less of each rule"} didn't help. `}Press another pumpkin.`,
          `With ${co("lr = " + num2(lr))} the best model has ${stumps(b)} and an error of ${num(x)} on ${co("val")}. With ${co("lr = 1")} it was ${num(top)} after ${stumps(A.best)}. ${few ? "The error was still falling: this lr needs more rounds." : `${b > A.best ? "Smaller steps needed more trees" : "Here smaller steps needed no more trees"}, and the result is ${better ? "better" : same ? "the same" : "worse this time"}.`}`);
      } else add([28, 29], S("end", { of: "B", n: b, p: N, y: true, ch: "end" }), `This class takes each rule in full, so it can only stop early: ${kg(top)} kg off for Yuna's pumpkins at best. Open <b>Change it</b> and let it take a smaller part of each rule.`,
        `Both models use ${co("lr = 1")}, so they are the same: ${num(top)} at best. Open <b>Change it</b> and choose a smaller ${co("lr")}.`);
      const out = M => [M.first, M.team.slice(0, M.best).map(t => [t.cut, t.low, t.high]), M.val.slice(1)];
      return [out(A), out(B)];
    },
    draw(s, { inp, code: C }) {
      const { ws, A, B } = both(inp), M = s.of === "B" ? B : A, shapes = [], hollow = i => inp.hollow.includes(W[i]), line = s.m !== "start", yuna = !!s.y;
      const solid = { M, n: s.n }, dash = s.p === undefined ? null : { M: s.of === "B" ? A : M, n: s.p };
      // the band between the old guess and the new one: what the rule adds or takes away
      if (s.t !== undefined && dash) shapes.push({ s: "poly", k: "band", cls: "seen", pts: [...stairs(solid.M, solid.n), ...(s.m === "slow" ? stairs(M, 0) : stairs(dash.M, dash.n)).reverse()] });
      if (line) {
        const list = yuna ? VAL.map(([w, y], k) => ({ k: "y" + k, w, y })) : W.map((w, i) => ({ k: "l" + i, w, y: ws[i] })), left = list.map(q => q.y - guess(q.w, solid.M, solid.n)), big = left.reduce((b, v, i) => Math.abs(v) > Math.abs(left[b]) ? i : b, 0);
        list.forEach((q, i) => shapes.push({ s: "line", k: "g" + q.k, a: [q.w, q.y - left[i]], b: [q.w, q.y], cls: (yuna ? Math.abs(left[i]) > 2.5 : i === big) ? "bad" : "" }));
        if (!yuna) shapes.push({ s: "poly", k: "bigbox", cls: "bad", pts: at(W[big], -1.9, [[-17, -10], [17, -10], [17, 10], [-17, 10]]) });
        list.forEach((q, i) => shapes.push({ s: "text", k: "t" + q.k, x: q.w, y: -1.9, v: yuna ? sg(Math.round(left[i]), C) : sg(left[i], C) }));
      }
      if (s.t !== undefined) { const t = M.team[s.t]; shapes.push({ s: "line", k: "cut", cls: "wait", a: [t.cut, 0], b: [t.cut, Y[1] - .2] }); for (const [k, x, v] of [["low", (XL + t.cut) / 2, t.low], ["high", (t.cut + XR) / 2, t.high]]) shapes.push({ s: "poly", k: "b" + k, cls: "on", pts: at(x, 21.6, [[-22, -11], [22, -11], [22, 11], [-22, 11]]) }, { s: "text", k: "v" + k, x, y: 21.6, v: sg(v, C) }); }
      if (dash) shapes.push({ s: "poly", k: "old", open: true, cls: "wait", pts: stairs(dash.M, dash.n) });
      if (line) shapes.push({ s: "poly", k: "now", open: true, cls: "on", pts: stairs(solid.M, solid.n) });
      W.forEach((_, i) => shapes.push(...pumpkin(i, ws[i], hollow(i), { dim: yuna && !hollow(i) })));
      if (yuna) VAL.forEach(([w, y], k) => shapes.push({ s: "circle", k: "Y" + k, x: w, y, r: 11 / kx, cls: Math.abs(y - guess(w, solid.M, solid.n)) > 2.5 ? "bad" : "on" }));
      const cap = (C ? { start: "x: widths (cm), y: weights (kg)", first: "Line: predict(w). Below: residuals", rule: "Dashed: with this stump. Below: residuals", added: "Dashed: predict before. Below: residuals", all: "Line: predict(w). Below: residuals", test: "Circles: val. Below: their residuals", chart: `Circles: val. Solid: ${s.n} of 24 stumps. Dashed: all`, slow: s.n > 1 ? `Both after ${s.n} stumps. Dashed: lr = 1` : "Dashed: with lr = 1. Below: residuals", end: "Circles: val. Dashed: lr = 1, all 24 stumps" }
        : { start: "To the right: wider (cm). Up: heavier (kg)", first: "Line: the class's guess. Below: kg missing", rule: "Dashed: with this rule. Below: kg missing", added: "Dashed: the guess before. Below: kg missing", all: "Line: the class's guess. Below: kg missing", test: "Circles: Yuna's pumpkins. Below: kg missing", chart: `Circles: Yuna's. Solid: ${s.n} of 24 rules. Dashed: all`, slow: s.n > 1 ? `Both after ${s.n} rules. Dashed: with full rules` : "Dashed: the full rule. Below: kg missing", end: "Circles: Yuna's. Dashed: full rules, all 24" })[s.m === "both" ? "added" : s.m];
      // how far off after each rule
      const top = s.ch === "own" ? A : s.ch === "end" ? B : null, ymax = Math.ceil(Math.max(...A.val, ...A.own, ...B.val, A.val[N] / .7, B.val[N] / .7)), px = 84 / ymax, P = (L, n = N) => L.slice(0, n + 1).map((v, i) => [i, v]);
      // the ends of two lines with their names: when they are close, the lower name goes under its line (at the very bottom both stand above)
      const nx = top && top.best > 19 ? Math.min(N, top.best + 4 / 316 * N) : N, ends = (a, b) => { const [hi, lo] = a.y >= b.y ? [a, b] : [b, a], gap = (hi.y - lo.y) * px, near = gap < 14, under = lo.y * px > 16; return [hi, lo].flatMap((d, i) => [{ k: d.k, x: N, y: d.y, r: 3, cls: "seen" }, { k: d.k + "n", x: nx, y: d.y + (!near ? 0 : under ? -24 * i : (14 - gap) * (1 - i)) / px, r: 0, cls: "seen", v: d.v }]); };
      // the best moment: an upright line. The top of the chart is free for its word, and the names of the lines stay left of it
      const stop = !top ? [] : [{ k: "best", x: top.best, y: top.val[top.best], r: 5, cls: "ok" }, { k: "bestw", x: top.best, y: ymax * .84, r: 0, v: "best" }];
      const chart = !s.ch ? null : { t: "plot", k: "err", h: 118, mw: 480, x: [0, N], y: [0, ymax], xt: [0, 6, 12, 18, 24], yt: [0, Math.round(ymax / 2), ymax], xn: C ? "stumps" : "rules", cap: C ? "Mean error after each stump" : "How many kg off on average, after each rule", alt: "The average error after each rule",
        lines: [...(top ? [{ pts: [[top.best, 0], [top.best, ymax]], cls: "ok" }] : []), ...(s.ch === "own" ? [{ pts: P(A.own), cls: "seen" }, { pts: P(A.val), cls: "on" }] : [{ pts: P(A.val), cls: "seen" }, { pts: P(B.val, s.ch === "end" ? N : s.upto), cls: "on" }])],
        dots: [...(s.ch === "own" ? ends({ k: "a", y: A.own[N], v: C ? "training" : "its own" }, { k: "b", y: A.val[N], v: C ? "val" : "Yuna's" }) : s.ch === "end" ? ends({ k: "b", y: A.val[N], v: C ? "lr = 1" : "full rules" }, { k: "c", y: B.val[N], v: C ? "lr = " + num2(inp.lr) : pc(inp.lr) }) : [{ k: "b", x: N, y: A.val[N], r: 3, cls: "seen", v: C ? "lr = 1" : "full rules" }, { k: "me", x: s.upto, y: B.val[s.upto], r: 5, cls: "on" }]), ...stop] };
      const rules = M.team.slice(0, s.n), shown = rules.slice(-4), from = rules.length - shown.length, item = (t, i) => ({ k: "r" + (from + i), cls: s.t === from + i ? "on" : "", v: C ? `team[${from + i}] = (${t.cut}, ${num(t.low)}, ${num(t.high)})` : `Rule ${from + i + 1}: wider than ${t.cut} cm ${sg(t.high)}, else ${sg(t.low)}` });
      return [
        { t: "scene", k: "field", h: H, mw: 520, x: X, y: Y, axes: true, xt: [20, 25, 30, 35, 40, 45], yt: [0, 5, 10, 15], shapes, cap, can: C ? "Press a pumpkin to make it an outlier" : "Press a pumpkin to hollow it out", alt: "Pumpkins by width and weight, and the guess as a line with steps" },
        chart,
        { t: "lines", k: "team", more: true, cap: C ? `first = ${num(M.first)}, then the last stumps of team` : `First guess ${num(M.first)} kg, then the last rules${s.of === "B" && inp.lr < 1 ? ` (only ${pc(inp.lr)} of each)` : ""}`, items: shown.map(item), empty: C ? "team is still empty" : "no rules yet" },
      ];
    },
    tap(k, s, inp) { const w = W[+k.slice(1)]; inp.hollow = W.filter(x => x === w ? !inp.hollow.includes(x) : inp.hollow.includes(x)); return { inp }; },
    goals: [
      { n: { e: "Keep one of the eight hollow, and still be less than 1 kg off on average for seven new pumpkins", c: "Keep an outlier, and still get the best error on val below 1" }, ok: x => x.end && x.inp.hollow.length > 0 && Math.min(...x.result[1][2]) < 1, by: { inp: { lr: .2, hollow: [34] } } },
      { n: { e: "Choose two lanterns that one single cut can separate from all the full pumpkins", c: "Choose two outliers that a single cut can separate from all the good rows" }, ok: x => x.end && [[22, 25], [40, 43]].some(p => p.every(w => x.inp.hollow.includes(w))), by: { inp: { lr: .2, hollow: [40, 43] } } },
      { n: { e: "Make the steps so small that all 24 children are too few", c: "Make lr so small that 24 rounds are too few" }, ok: x => { const B = both(x.inp).B; return x.end && x.inp.lr <= .3 && B.best === N && B.val[N - 4] - B.val[N] > .05; }, by: { inp: { lr: .05, hollow: [37] } } },
    ],
    think: ["Ask what each part gets to see. In a random forest every tree learns the whole task on its own, and at the end their answers are averaged. In boosting each tree gets only what the team still does wrong.", "A big gap can be a lesson or an accident. Look at the odd ones out <b>before</b> you let a whole team work for them.", "Choose small steps first. Then let examples that nobody learned from tell you when to stop."],
    life: ["Practising a piece of music: you don't play all of it again and again, you practise the bars that still go wrong.", "Tuning a guitar: turn the peg a little, listen, and turn again by what's still off. With one big turn you easily go too far.", "Shops and banks use boosted trees on their tables, for example to find payments that look like fraud or to guess next week's sales."],
    map: [["What's missing (+) or too much (−)", "The <code>residuals</code>"], ["One child's rule: one cut and two numbers", "A stump: <code>cut, low, high</code>"], ["Taking only a part of each rule", "The learning rate <code>lr</code>"], ["The first guess plus all the rules", "The team's <code>predict</code>"], ["Yuna's secret pumpkins", "The validation data <code>val</code>"], ["Stopping when Yuna's line is lowest", "Early stopping: <code>team[:best]</code>"], ["A lantern among full pumpkins", "An outlier, or a wrong label"], ["The pumpkins at the fair", "Test data, used once at the end"]],
    limit: "All the weights are invented, and chosen so that eight pumpkins are enough to show the effect. Real models look at many features, not only at the width, and each tree usually asks a few questions, not one. Libraries also have brakes that are missing here, such as a smallest number of rows on each side of a cut.",
    py: ({ lr, hollow }) => `widths = ${JSON.stringify(W)}
weights = ${JSON.stringify(weigh({ hollow }))}
val = [${VAL.map(([w, y]) => `(${w}, ${y})`).join(", ")}]
RESULT = [boost(widths, weights, val, lr) for lr in (1, ${lr})]`, tol: 1e-6,
  });
  function num2(v) { return String(+v.toFixed(2)); }
})();
// ==== ml.pca ====
// PCA: one photo of eight sheep shows left and right, but no depth. The widest photo keeps the most, and that isn't always what you need.
(() => {
  // where the sheep stand, in metres from the middle of the meadow. Odd numbers are Ada's, even ones Ben's
  const F = {
    long: { p: [[-4, -5], [-5, -2], [-1, -3], [-2, 1], [2, -1], [1, 3], [5, 2], [4, 5]], away: [15, -11] },
    apart: { p: [[-5, 0], [5, 2], [-2, 1], [2, -2], [-3, 4], [3, -5], [-6, 3], [6, -3]], away: [15, 11] },
    round: { p: [[0, 0], [6, 1], [3, 5], [-3, 5], [-5, 2], [-5, -3], [0, -6], [4, -4]], away: [15, 11] },
  };
  const rad = d => d * Math.PI / 180, dir = d => [Math.cos(rad(d)), Math.sin(rad(d))], sum = L => L.reduce((a, b) => a + b, 0), mean = L => sum(L) / L.length, co = t => `<code>${t}</code>`;
  // posts are numbered like a clock. Seen from post p, "right" is the direction 180 - 30p degrees: from post 6 (south) it's east
  const turn = p => { const d = 180 - 30 * p; return d <= -90 ? d + 360 : d; }, ALL = Array.from({ length: 12 }, (_, i) => i + 1);
  // ---------- the algorithm, as in the Python code ----------
  const centre = P => { const mx = mean(P.map(p => p[0])), my = mean(P.map(p => p[1])); return P.map(p => [p[0] - mx, p[1] - my]); };
  const project = (X, v) => X.map(p => p[0] * v[0] + p[1] * v[1]), share = (X, v) => sum(project(X, v).map(t => t * t)) / sum(X.map(p => p[0] * p[0] + p[1] * p[1]));
  const covariance = X => { const xy = mean(X.map(p => p[0] * p[1])); return [[mean(X.map(p => p[0] * p[0])), xy], [xy, mean(X.map(p => p[1] * p[1]))]]; };
  const firstComponent = C => { let v = [1, 0]; for (let i = 0; i < 200; i++) { const w = C.map(r => r[0] * v[0] + r[1] * v[1]), l = Math.hypot(...w); v = [w[0] / l, w[1] / l]; } return v; };
  const memo = {};
  function world(inp) {
    const key = [inp.flock, inp.run, inp.unit].join(); if (memo[key]) return memo[key];
    const f = F[inp.flock], at = f.p.map((p, i) => i + 1 === inp.run ? f.away : p), metres = at.map(p => [p[0] + 12, p[1] + 12]), k = inp.unit === "cm" ? 100 : 1, points = metres.map(p => [p[0], p[1] * k]);
    const M = centre(metres), X = centre(points), C = covariance(X), v = firstComponent(C), l = Math.hypot(v[0], v[1] * k), u = [v[0] / l, v[1] * k / l];   // u: the same direction on the real meadow
    const S = {}; for (const p of ALL) S[p] = share(M, dir(turn(p)));
    const low = [6, 5, 4, 3, 7, 8, 9], best = low.reduce((b, p) => S[p] > S[b] + 1e-9 ? p : b), top = firstComponent(covariance(M));
    return memo[key] = { at, metres, points, k, M, X, C, v, u, S, best, mid: [mean(at.map(p => p[0])), mean(at.map(p => p[1]))], promise: share(X, v), real: share(M, u), max: share(M, top), reach: Math.max(...M.map(p => Math.hypot(...p))) };
  }
  const deg = u => { const d = Math.atan2(u[1], u[0]) * 180 / Math.PI; return d <= -89.5 ? d + 180 : d > 90.5 ? d - 180 : d; };
  const apart = t => { const A = t.filter((_, i) => i % 2 === 0), B = t.filter((_, i) => i % 2); return Math.max(...A) < Math.min(...B) || Math.max(...B) < Math.min(...A); };
  // ---------- words ----------
  const pc = v => Math.round(v * 100) + "%", n2 = v => String(+v.toFixed(2)).replace(/^-0$/, "0"), n1 = v => String(+v.toFixed(1)).replace(/^-0$/, "0"), n0 = v => Math.abs(v) < 100 ? n1(v) : String(Math.round(v)), vec = v => `(${n2(v[0])}, ${n2(v[1])})`, CNT = ["none", "one", "two", "three", "four", "five", "six", "seven", "all eight"];
  // where the exact direction is: at a post, or between two
  const place = u => { const p = (180 - deg(u)) / 30, r = Math.round(p); return Math.abs(p - r) < .1 ? `almost exactly at post ${r}` : `between post ${Math.ceil(p)} and post ${Math.floor(p)}`; };
  const across = p => p > 6 ? p - 6 : p + 6;

  // ---------- the picture: 10.6 pixels for each metre ----------
  const K = 10.6, H = 298, RING = 112, Z = 14.5, SX = [-173 / K, 173 / K], SY = [-(H - 14) / 2 / K, (H - 14) / 2 / K], add2 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
  const oval = (x, y, a, b, n = 12, t = 0) => Array.from({ length: n }, (_, i) => { const w = i * 2 * Math.PI / n, c = a * Math.cos(w), s = b * Math.sin(w); return [x + c * Math.cos(t) - s * Math.sin(t), y + c * Math.sin(t) + s * Math.cos(t)]; });
  // a thin line ends where the drawing ends
  const stay = (a, b) => { const q = Math.min(1, ...[0, 1].map(k => { const e = [SX, SY][k][b[k] > a[k] ? 1 : 0]; return Math.abs(b[k]) > Math.abs(e) ? (e - a[k]) / (b[k] - a[k]) : 1; })); return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q]; };
  const box = (x, y, a, b = a) => [[x - a, y - b], [x + a, y - b], [x + a, y + b], [x - a, y + b]];
  // two legs and the head in one dark shape: the round body stands in front and hides where they meet
  const limbs = (x, y, f) => [[x, y], [x - 8, y - 8], [x - 8, y - 17], [x - 5, y - 17], [x - 5, y - 8], [x, y], ...oval(x + f * 14, y + 4, 5 * -f, 6.5), [x, y], [x + 5, y - 8], [x + 5, y - 17], [x + 8, y - 17], [x + 8, y - 8]];
  const FACE = [200, 170, 20, 340, 185, 10, 160, 215], look = i => FACE[i] > 90 && FACE[i] < 270 ? -1 : 1, dark = { fill: "var(--ink)", line: "var(--ink)" }, coat = (own, i) => !own ? { fill: "var(--card)", line: "var(--mute)" } : i % 2 ? { fill: "var(--warnbg)", line: "var(--warn)" } : { fill: "var(--acsoft)", line: "var(--ac)" };

  PLAY({
    id: "ml.pca",
    name: { e: "Eight sheep, one photo. Where do you stand?", c: "PCA: the direction that keeps the most spread" },
    story: { e: "You want one photo of the flock. A photo has left and right, but no depth. So where you stand decides what is lost.", c: "Each row has two features. PCA finds the one direction that keeps the most variance, and one number per row is left." },
    task: { e: "Press Next and see which post gives the widest photo. At the end, press posts and sheep.", c: "Press Next and see which direction keeps the most. At the end, press angles and sheep." },
    press: { e: "At the end: press a post to take the photo from there. Press a sheep to let it run off or come back.", c: "At the end: press an angle to project onto it. Press a sheep to make its row an outlier, or to undo that." },
    watch: { e: "The share beside each post: how much of the flock's spread is on the photo from there?", c: "The share beside each angle: how much of the variance does this direction keep?" },
    got: { e: "The widest photo loses the least, and you rarely take it from exactly south or east. But the computer that finds it sees only distances, not whose sheep they are or whether one ran off. You have to check that yourself.", c: "The first component keeps the most variance, and it usually mixes the features. It knows nothing about labels, units or outliers. You have to look after those yourself." },
    quiz: { q: { e: "Another flock stands in a circle, as wide as it is deep. How much of its spread can one photo keep at best?", c: "Two features have the same variance and are uncorrelated. How much does the first component keep?" },
      opts: [{ e: "About half", c: "About half" }, { e: "Almost all of it", c: "Almost all of it" }, { e: "Nothing", c: "Nothing" }], a: 0,
      why: { e: "It's equally wide from every side, so whatever you see left and right, the same amount is hidden in the depth. One photo is enough only for a long flock.", c: "Every direction has the same variance, so each keeps half. When all variances are equal, PCA saves something only if the features are correlated." } },
    start: { flock: "long", run: 0, unit: "m", from: 5 }, keep: true,
    inputs: [
      { k: "flock", n: { e: "The flock stands", c: "The data" }, t: "pick", opts: [["long", { e: "in a long line", c: "correlated" }], ["round", { e: "in a circle", c: "uncorrelated" }], ["apart", { e: "in two groups", c: "two groups" }]] },
      { k: "run", n: { e: "This sheep has run off", c: "This row is an outlier" }, t: "pick", num: true, opts: [[0, "none"], ...[1, 2, 3, 4, 5, 6, 7, 8].map(i => [i, { e: String(i), c: String(i - 1) }])] },
      { k: "unit", n: { e: "The number for north comes in", c: "Unit of y" }, t: "pick", opts: [["m", { e: "metres", c: "m" }], ["cm", { e: "centimetres", c: "cm" }]] },
      { k: "from", n: { e: "At the end you stand", c: "At the end, project onto" }, t: "range", min: 1, max: 12, step: 1, fmt: (v, C) => C ? `${(turn(v) + 360) % 360}°` : "at post " + v },
    ],
    tries: [
      { n: { e: "A round flock", c: "Uncorrelated features" }, inp: { flock: "round", run: 0, unit: "m", from: 7 } },
      { n: { e: "One sheep runs off", c: "One outlier" }, inp: { flock: "long", run: 8, unit: "m", from: 7 } },
      { n: { e: "North in centimetres", c: "y in cm" }, inp: { flock: "long", run: 0, unit: "cm", from: 5 } },
      { n: { e: "Two groups", c: "Two groups" }, inp: { flock: "apart", run: 0, unit: "m", from: 7 } },
    ],
    random(r) { const w = L => L[Math.floor(r() * L.length)]; return { flock: w(["long", "long", "round", "apart", "apart"]), run: r() < .5 ? 0 : 1 + Math.floor(r() * 8), unit: r() < .2 ? "cm" : "m", from: 1 + Math.floor(r() * 12) }; },
    hint: { e: "Go to the last step first. Then every post and every sheep can be pressed.", c: "Go to the last step first. Then every angle and every sheep can be pressed." },
    code: R`from math import hypot
from statistics import mean

def centre(points):
    mx = mean(x for x, y in points)
    my = mean(y for x, y in points)
    return [(x - mx, y - my) for x, y in points]

def project(X, v):
    return [x * v[0] + y * v[1] for x, y in X]

def share(X, v):
    kept = sum(p * p for p in project(X, v))
    return kept / sum(x * x + y * y for x, y in X)

def covariance(X):
    xy = mean(x * y for x, y in X)
    return [[mean(x * x for x, y in X), xy],
            [xy, mean(y * y for x, y in X)]]

def first_component(C, rounds=200):
    v = 1, 0
    for _ in range(rounds):
        w = [row[0] * v[0] + row[1] * v[1] for row in C]
        v = w[0] / hypot(*w), w[1] / hypot(*w)
    return v`,
    run(inp, add) {
      const w = world(inp), { S, M, C, best: b, u } = w, cm = inp.unit === "cm", run = inp.run, calm = world({ ...inp, run: 0 }), from = inp.from, SH = [13, 10, 14];
      const s = (m, o = {}) => ({ m, d: null, post: null, seen: [], own: false, ...o }), at = (m, p, seen, o = {}) => s(m, { d: turn(p), post: p, seen, ...o }), pcs = p => pc(S[p]);
      add(null, s("start"), `Eight sheep, seen from above. You take one photo, from one of the twelve posts. It shows who is further left or right, but not how far away each one is.${run ? ` Sheep ${run} has jumped over the fence.` : ""}`,
        `Each row of ${co("points")} is one sheep: ${co("x")} says how far east it is, in metres, ${co("y")} how far north, ${cm ? "in centimetres" : "in metres"}. We want one number for each row instead of two.${run ? ` Row ${run - 1} is an outlier.` : ""}`);
      add([5, 6, 7], s("mid"), `The cross marks the middle of the flock. Take each sheep's distance from it, times itself, and add them all up: that's the spread. The photo should keep as much of it as it can.`,
        `${co("centre")} subtracts the mean of each column, ${n1(mean(w.points.map(p => p[0])))} and ${n1(mean(w.points.map(p => p[1])))}. Without that, the first component could point at the mean instead of along the spread.`);
      add(SH, at("post", 6, [6]), `From post 6, in the south, you see only how far east each sheep stands. That keeps ${pcs(6)} of the spread. The rest is depth, and the photo doesn't show it.`,
        `${cm ? `First with both in metres: ${co("v = (1, 0)")} keeps only ${co("x")}, and its` : `${co("v = (1, 0)")} keeps only the first feature, ${co("x")}. Its`} ${co("share")} of the variance is ${n2(S[6])}. For a component, this share is called the <b>explained-variance ratio</b>.`);
      add(SH, at("post", 3, [6, 3]), `From post 3, in the east, you see only how far north they stand. What was depth before is now left and right. So this photo keeps exactly the rest: ${pcs(3)}.`,
        `${co("v = (0, 1)")} keeps only ${co("y")}: ${n2(S[3])}. The two directions are at a right angle, so their shares add up to 1.`);
      // is a direction between the two sides better?
      const flat = w.max < .6, side = b === 6 || b === 3 || b === 9, win = S[6] >= S[3] ? 6 : 3, other = b > 6 ? 9 : 3;
      add(SH, at("post", b, [6, 3, b]), flat ? `From post ${b} it's ${pcs(b)}, hardly more. This flock is about as wide as it is deep, so no post helps much.` : `From post ${b} it's ${pcs(b)}! The flock lies at an angle, and from here you look at its long side. Left and right now mix both: partly east, partly ${b < 6 ? "north" : "south"}.${run ? " One sheep far away was enough to turn it." : ""}`,
        flat ? `${co("v = " + vec(dir(turn(b))))} keeps ${n2(S[b])}, hardly more. The features are almost uncorrelated and have a similar variance, so no direction stands out.` : `${co("v = " + vec(dir(turn(b))))} keeps ${n2(S[b])}. It mixes both features. The best direction is rarely one of the columns.${run ? " One outlier was enough to turn it." : ""}`,
        run ? { q: { e: `Without the runaway, post ${calm.best} would give the widest photo. Which post is it now?`, c: `Without the outlier, ${(turn(calm.best) + 360) % 360}° would be the best of the twelve angles. And now?` }, opts: [{ e: `Still post ${calm.best}: it's one of eight`, c: "The same: it's one row of eight" }, { e: "Another one: this sheep counts far more", c: "Another one: this row counts far more" }], a: b === calm.best ? 0 : 1,
          why: { e: "Distances count times themselves. Three times as far away counts nine times as much, so one sheep can decide for the whole flock.", c: "Distances are squared. Three times as far away counts nine times as much, so one row can turn the first component." } }
          : flat ? null : { q: { e: `Post 6 keeps ${pcs(6)} of the spread, post 3 keeps ${pcs(3)}. Where do you get the widest photo?`, c: `${co("x")} alone keeps ${n2(S[6])}, ${co("y")} alone keeps ${n2(S[3])}. Which direction keeps the most?`.replace(/<\/?code>/g, "") }, opts: [{ e: `At post ${win}: ${pcs(win)} is the most`, c: `${win === 6 ? "x" : "y"} alone: ${n2(S[win])} is the most` }, { e: `At a post between 6 and ${other}`, c: "One that mixes x and y" }, { e: "It makes no difference: the sheep stay the same", c: "It makes no difference: the rows stay the same" }], a: 1,
            why: { e: `The flock lies at an angle, so neither post 6 nor post ${other} looks straight at its long side. A post in between does.`, c: `${b < 6 ? "x and y rise together" : "When x rises, y falls"}, so the points lie along a slope. A direction along this slope beats both columns.` } });
      if (!run && !flat && side) throw new Error("the question before this step would be wrong");
      const o = across(b);
      add(SH, at("walk", o, ALL), `Post ${o}, right across, keeps just as much: it's the same photo with left and right swapped, as in a mirror. Now you know the share of all twelve posts.`,
        `${co("v")} and ${co("-v")} lie on the same line. All signs flip, but the share is the same. So the sign of a component means nothing, and two programs may give you opposite ones.`,
        { q: { e: `You walk on to post ${o}, right across from post ${b}. What does the photo look like from there?`, c: `Now v points the other way: ${vec(dir(turn(b)).map(x => -x))}. What happens to the share?` }, opts: [{ e: "The same, but left and right are swapped", c: "It stays the same, only the signs flip" }, { e: "Much narrower", c: "It gets much smaller" }, { e: "It shows the depth", c: "It becomes 1 minus the old share" }], a: 0,
          why: { e: "You look along the same line, only from the other end. Whoever stood on the left now stands on the right, and nobody comes closer together.", c: "Every projection only changes its sign, and the squares don't notice that." } });
      // why it works: do the two numbers go together?
      const q = M.map(p => p[0] * p[1]), corr = C[0][1] / Math.sqrt(C[0][0] * C[1][1]), weak = Math.abs(corr) < .2, same = q.filter(v => v * corr > 1e-9).length, far1 = M[run - 1];
      if (!run && !weak && same < 6) throw new Error("the sentence about most sheep would be wrong");
      add([17, 18, 19], s("cov", { seen: ALL, sign: weak || run ? 0 : Math.sign(corr) }), `With a thousand numbers per sheep, you can't walk around. So a computer looks at how they go together. ${cm ? "It takes them as they come: in centimetres the numbers for north are huge, and the bars for east almost vanish." : run ? `Here the runaway decides, with the two longest bars: it's far to the ${far1[0] > 0 ? "east" : "west"} and far to the ${far1[1] > 0 ? "north" : "south"}.` : weak ? "In this flock they don't: a sheep further east can stand further north or further south." : `For ${CNT[same]} of eight, ${corr > 0 ? "both bars point the same way" : "one bar points up and one down"}: sheep further east mostly stand further ${corr > 0 ? "north too" : "south"}.`}`,
        `${cm ? `Now with ${co("y")} in cm: ` : ""}${co("covariance")} gives ${co(`C = [[${n0(C[0][0])}, ${n0(C[0][1])}], [${n0(C[0][1])}, ${n0(C[1][1])}]]`)}: the two variances, and beside them ${co("xy")}, which says how the features go together. ${weak ? "Here they hardly do." : `It's ${corr > 0 ? "positive: x and y rise together" : "negative: when x rises, y falls"}${run ? `, mostly because of row ${run - 1}` : ""}.`}`);
      add([22, 23, 24, 25, 26], s("best", { d: deg(u), u, seen: ALL }), cm ? `It promises almost 100% and sends you to post 3! The numbers for north are a hundred times as big, so to the computer the flock seems endlessly long from south to north. The real photo keeps ${pc(w.real)}.` : `From that it works out the best place, without walking at all: ${place(u)}. The photo keeps ${pc(w.real)}, and no other direction keeps more.${flat ? " For this flock even the best is poor." : ""}`,
        cm ? `${co("share")} is above 0.999 for ${co("v = " + vec(w.v))}: almost only ${co("y")}, because in cm its variance is 10,000 times as big. In metres this direction keeps ${n2(w.real)}. So use the same unit, or <b>standardise</b> first.` : `${co("first_component")} multiplies ${co("v")} by ${co("C")} 200 times. By then the direction stays the same: it's an <b>eigenvector</b> of ${co("C")}. ${co("v = " + vec(w.v))} keeps ${n2(w.real)}, more than any other direction.`,
        cm ? { q: { e: "East comes in metres, north in centimetres. Where does the computer send you for the widest photo?", c: "x is in metres, y in centimetres. Which direction does first_component give?" }, opts: [{ e: `Near post ${b}, as before: no sheep has moved`, c: `Near ${(turn(b) + 360) % 360}°, as before: the rows are the same` }, { e: "To post 6: a metre is more than a centimetre", c: "Almost exactly x: a metre is more than a cm" }, { e: "To post 3: north has the big numbers", c: "Almost exactly y: it has the big numbers" }], a: 2,
          why: { e: "To a computer, 500 is a hundred times as much as 5. So north seems to be the long side, and you see that side from post 3.", c: "A unit isn't part of the data. The column with the big numbers has the big variance, and so it wins." } } : null);
      const t = project(M, u), depth = project(M, [-u[1], u[0]]), far = Math.max(...depth.map(Math.abs));
      add([10], s("num", { d: deg(u), u, seen: ALL }), `Now one number for each sheep is left: its place on the photo. The thin lines show what's gone: how far in front of or behind the thick line each one stands, up to ${n1(far)} m.`,
        `${co("project(X, v)")} is the new data: 8 numbers instead of 16. The distances to the line are lost, up to ${n1(far)} m.${cm ? "" : ` They are the values on the second component, at a right angle to ${co("v")}.`}`);
      const sep = apart(t);
      add(null, s("own", { d: deg(u), u, seen: ALL, own: true }), sep ? `A is Ada's, B is Ben's. On this photo they do stand apart. But that's luck: the computer looked only for spread, and nobody told it about the letters.` : `A is Ada's, B is Ben's. On this photo they are mixed. The computer looked only for spread, and nobody told it about the letters.`,
        `The labels A and B aren't in ${co("points")}. PCA keeps the direction with the most variance, whether it separates the labels or not. Here it ${sep ? "does" : "doesn't"}.`,
        { q: { e: "Half of these sheep are Ada's, half are Ben's. Does the widest photo keep the two groups apart?", c: "Half of the rows have the label A, half B. Does the first component separate the labels?" }, opts: [{ e: "Yes: it shows more than any other photo", c: "Yes: it keeps the most variance" }, { e: "Only by luck: nobody told the computer", c: "Only by luck: it never sees the labels" }, { e: "No: a wide photo always mixes them", c: "No: the widest direction always mixes them" }], a: 1,
          why: { e: sep && run ? "Here they do, but by chance: the runaway has turned the widest photo, and from there the two groups happen to stand side by side." : sep ? "Here most of the spread comes from the gap between the two groups, so the photo shows it. With another flock it could be hidden in the depth." : "The share is only about distances. What separates Ada's sheep from Ben's can lie in the part that is lost.", c: sep && run ? "Here it does, but by chance: the outlier has turned the direction, and along it the labels happen to be apart." : sep ? "Here most of the variance comes from the gap between the two labels. With other data it could lie in the part that is thrown away." : "The share is only about variance. What separates the labels can lie in the part that is thrown away." } });
      // the learner's own place
      const mine = apart(project(M, dir(turn(from)))), some = ALL.some(p => apart(project(M, dir(turn(p))))), little = S[from] < .3, ang = (turn(from) + 360) % 360;
      const why = run ? `Since sheep ${run} ran off, the widest photo is taken from post ${b}, not from post ${calm.best}. ` : "", whyC = run ? `The outlier has turned the best angle from ${(turn(calm.best) + 360) % 360}° to ${(turn(b) + 360) % 360}°. ` : "";
      add(SH, at("end", from, ALL, { own: true, best: deg(u) }), `${cm ? `The computer promises almost 100% at post 3, but really it's ${pc(w.real)}. ` : why}From post ${from} you keep ${pcs(from)}, and Ada's and Ben's sheep ${mine ? `stand apart${little ? ". So a photo that shows little can be the one you need" : ""}` : "are mixed"}.${mine && little ? "" : !some ? " In this flock they are mixed from every post. Press a sheep." : mine || run || cm ? " Press another post or a sheep." : " Is there a post where they stand apart?"}`,
        `${cm ? `With ${co("y")} in cm, ${co("share")} says above 0.999 for the first component. In metres it keeps ${n2(w.real)}, and ${co("v = " + vec(dir(turn(from))))} at ${ang}° keeps ${n2(S[from])}. Here the labels` : `${whyC}At ${ang}°, ${co("v = " + vec(dir(turn(from))))} keeps ${n2(S[from])}, and the labels`} ${mine ? `are separated${little ? ". So a direction with little variance can be the one your model needs" : ""}` : "are mixed"}.${mine && little ? "" : !some ? " No angle on the ring separates them. Press a sheep." : mine || run || cm ? " Press another angle or a sheep." : " Is there an angle that separates them?"}`);
      return [ALL.map(p => S[p]), w.v, w.promise, w.real, t, S[from]];
    },
    draw(s, { inp, code: C, end }) {
      const w = world(inp), { mid, M, at } = w, cm = inp.unit === "cm", shapes = [], who = i => s.own ? (i % 2 ? "B" : "A") : String(C ? i : i + 1), v = s.d === null ? null : C && s.u ? s.u : dir(s.d), t = v && project(M, v), best = s.best === undefined ? null : dir(s.best);
      // a line through the middle that ends just beyond the outermost sheep, and never outside the picture
      const span = z => { const q = project(M, z), room = sg => Math.min(...[0, 1].map(a => z[a] * sg > 1e-9 ? (-[SX, SY][a][0] - .6 - mid[a]) / (z[a] * sg) : z[a] * sg < -1e-9 ? ([SX, SY][a][0] + .6 - mid[a]) / (z[a] * sg) : 99)); return [add2(mid, z, -Math.min(room(-1), 1.8 - Math.min(...q))), add2(mid, z, Math.min(room(1), 1.8 + Math.max(...q)))]; }, ax = v && span(v), bx = best && span(best);
      shapes.push({ s: "circle", k: "ring", x: 0, y: 0, r: RING / K, fill: "var(--okbg)", line: "var(--inbd)" });
      if (s.m === "cov") for (const [k, a, b] of [["qe", [-RING / K, mid[1]], [RING / K, mid[1]]], ["qn", [mid[0], -RING / K], [mid[0], RING / K]]]) shapes.push({ s: "line", k, a, b, cls: "wait" });
      if (best) shapes.push({ s: "line", k: "bestl", cls: "wait", a: bx[0], b: bx[1] });
      if (v || s.m === "mid") M.forEach((p, i) => shapes.push({ s: "line", k: "d" + i, a: at[i], b: v ? stay(at[i], add2(mid, v, t[i])) : mid }));
      if (v) shapes.push({ s: "arrow", k: "axis", cls: "on", a: ax[0], b: ax[1] });
      if (!v && s.m !== "start") shapes.push({ s: "poly", k: "cross", open: true, cls: "bad", pts: [[-7, 0], [7, 0], [0, 0], [0, 7], [0, -7]].map(q => add2(mid, q, 1 / K)) });
      // the posts, or in the code view the angles, with their share outside
      for (const p of ALL) {
        const e = dir(C ? turn(p) : turn(p) - 90), here = s.post === p, x = e[0] * RING / K, y = e[1] * RING / K, lab = Math.abs(e[0]) > .7 ? [x + Math.sign(e[0]) * 30 / K, y] : [x, y + Math.sign(e[1]) * 23 / K], name = C ? String((turn(p) + 360) % 360) : String(p), sh = C ? n2(w.S[p]) : pc(w.S[p]);
        shapes.push({ s: "poly", k: "p" + p, pts: box(x, y, Z / K), cls: here ? "on" : "", fill: here ? "var(--acsoft)" : C ? "var(--card)" : "var(--warnbg)", ...(here || C ? {} : { line: "var(--spark)" }), ...(end ? { tap: "p" + p, lbl: C ? `Angle ${name} degrees, share ${sh}: project onto it` : `Post ${p}, keeps ${sh}: take the photo from here` } : {}) }, { s: "text", k: "n" + p, x, y, v: name });
        if (!s.seen.includes(p)) continue;
        // when a line runs through the number, a small plate goes behind it
        const lines = [...(v ? [ax, ...M.map((_, i) => [at[i], add2(mid, v, t[i])])] : []), ...(best ? [bx] : [])];
        if (lines.some(([q, z]) => { const l = [z[0] - q[0], z[1] - q[1]], n = l[0] ** 2 + l[1] ** 2, g = n ? Math.max(0, Math.min(1, ((lab[0] - q[0]) * l[0] + (lab[1] - q[1]) * l[1]) / n)) : 0; return Math.hypot((q[0] + g * l[0] - lab[0]) * .55, q[1] + g * l[1] - lab[1]) * K < 9; })) shapes.push({ s: "poly", k: "pl" + p, fill: "var(--soft)", line: "var(--soft)", pts: box(lab[0], lab[1], 14 / K, 8 / K) });
        shapes.push({ s: "text", k: "s" + p, x: lab[0], y: lab[1], v: sh });
      }
      // the camera stands inside the ring and looks at the flock
      if (v && !C) { const g = dir(s.d - 90), far = RING - Z - 9; shapes.push({ s: "poly", k: "cam", ...dark, pts: [[-8, 5], [8, 5], [8, -3], [4, -3], [6, -8], [-6, -8], [-4, -3], [-8, -3]].map(q => [(g[0] * (far + q[1]) + v[0] * q[0]) / K, (g[1] * (far + q[1]) + v[1] * q[0]) / K]) }); }
      at.forEach((p, i) => {
        const e = add2(p, dir(FACE[i]), 11 / K);
        if (end) shapes.push({ s: "circle", k: "r" + i, x: p[0], y: p[1], r: Z / K, tap: "b" + i, lbl: C ? `Row ${i}, ${inp.run === i + 1 ? "an outlier: put it back" : "make it an outlier"}` : inp.run === i + 1 ? `Sheep ${i + 1} has run off: call it back` : `Sheep ${i + 1}: let it run off` });
        shapes.push({ s: "poly", k: "h" + i, ...dark, pts: oval(e[0], e[1], 5 / K, 3.6 / K, 10, rad(FACE[i])) }, { s: "circle", k: "b" + i, x: p[0], y: p[1], r: 10.5 / K, ...coat(s.own, i) }, { s: "text", k: "w" + i, x: p[0], y: p[1], v: who(i) });
      });
      const ang = v ? `${(Math.round(Math.atan2(v[1], v[0]) * 180 / Math.PI) + 360) % 360}°` : "", meadow = { t: "scene", k: "meadow", h: H, mw: 480, x: SX, y: SY, shapes, can: C ? "Press an angle or a sheep" : "Press a post or a sheep", alt: "Eight sheep on a meadow from above, with twelve places around it",
        cap: C ? { start: "points from above: x to the right, y up", mid: "Lines: distances from the mean", cov: "x and y, both measured from the mean", end: `Arrow: v at ${ang}. Dashed: first_component` }[s.m] || `Arrow: v at ${ang}. Outside: share` : { start: "The meadow from above. North is up", mid: "Lines: distances from the middle", cov: "Right of the cross: east. Above it: north", end: "Thick: your photo. Dashed: the computer's choice" }[s.m] || "Thick line: left and right of the photo" };
      if (s.m === "cov") {
        // both numbers of each sheep, measured from the middle, as the computer gets them. Sorted from west to east
        const big = Math.max(...w.X.flat().map(Math.abs)), pairs = [{ s: "line", k: "zero", a: [-172, 50], b: [172, 50] }];
        w.X.map((q, i) => [q, i]).sort((a, b) => a[0][0] - b[0][0]).forEach(([q, i], n) => { const x = -150.5 + 43 * n; const off = s.sign && q[0] * q[1] * s.sign <= 1e-9 ? "dim" : ""; for (const c of [0, 1]) pairs.push({ s: "poly", k: `c${i}${c}`, cls: off, fill: c ? "var(--acline)" : "var(--ac)", line: "var(--ac)", pts: [[x - 13 + 14 * c, 50], [x - 1 + 14 * c, 50], [x - 1 + 14 * c, 50 + 29 * q[c] / big], [x - 13 + 14 * c, 50 + 29 * q[c] / big]] }); pairs.push({ s: "text", k: "c" + i, cls: off, x, y: 9, v: who(i) }); });
        return [meadow, { t: "scene", k: "pairs", h: 97, mw: 480, x: [-173, 173], y: [0, 83], shapes: pairs, alt: "Two bars for each sheep: how far east and how far north of the middle", cap: C ? "X, dark: x, light: y. Up is positive" : "Dark: further east. Light: further north" }, null];
      }
      if (!v) return [meadow, null, null];
      // the photo: 1 unit = 1 pixel. Who stands nearer covers who stands behind
      const near = project(M, [v[1], -v[0]]), k = 150 / w.reach, x = t.map(q => q * k), order = M.map((_, i) => i).sort((a, b) => near[a] - near[b]), hidden = [], keeps = sum(t.map(q => q * q)) / sum(M.map(p => p[0] ** 2 + p[1] ** 2));
      const pic = [{ s: "poly", k: "sky", fill: "var(--card)", pts: [[-172, 6], [172, 6], [172, 83], [-172, 83]] }, { s: "poly", k: "grass", fill: "var(--okbg)", pts: [[-172, 6], [172, 6], [172, 22], [-172, 22]] }];
      order.forEach((i, n) => {
        pic.push({ s: "poly", k: "l" + i, ...dark, pts: limbs(x[i], 30, look(i)) }, { s: "circle", k: "o" + i, x: x[i], y: 30, r: 12, ...coat(s.own, i) });
        if (order.slice(n + 1).every(j => { const g = (x[i] - x[j]) * look(j); return g < -17 || g > 24; })) pic.push({ s: "text", k: "z" + i, x: x[i], y: 30, v: who(i) }); else hidden.push(i);
      });
      // whoever stands behind a body or a head gets the label above, so that nobody is missing
      const tags = []; hidden.sort((a, b) => x[a] - x[b]).forEach(i => { let y = 49; while (tags.some(q => q.y === y && Math.abs(q.x - x[i]) < 11)) y += 13; tags.push({ s: "text", k: "z" + i, x: x[i], y, v: who(i) }); }); pic.push(...tags);
      pic.push({ s: "arrow", k: "axis", cls: "on", a: [-172, 6], b: [172, 6] });
      const photo = { t: "scene", k: "photo", h: 97, mw: 480, x: [-173, 173], y: [2, 85], shapes: pic, alt: "The photo: only left and right", cap: (C ? `${cm ? "In metres, v" : "project(X, v)"} keeps ${n2(keeps)}` : `Your photo keeps ${pc(keeps)}`) + (tags.length ? `. Above: ${C ? "hidden rows" : "who is hidden"}` : C ? " of the variance" : " of the spread") }, cell = p => `(${n0(p[0])}, ${n0(p[1])})`, asCm = cm && !!s.u, X = asCm ? w.X : M, Pr = asCm ? project(w.X, w.v) : t;
      return [meadow, photo, { t: "table", k: "tab", more: true, cap: C ? "One row of points becomes one number" : "Two numbers for each sheep become one", cols: C ? ["row", "points", cm && !asCm ? "X in m" : "X", "project"] : ["Sheep", "East (m)", `North (${inp.unit})`, "On the photo (m)"], rows: M.map((p, i) => ({ k: i, cells: C ? [String(i), cell(w.points[i]), cell(X[i]), n0(Pr[i])] : [who(i), n1(w.points[i][0]), n1(w.points[i][1]), n1(t[i])] })) }];
    },
    tap(k, s, inp) { const n = +k.slice(1); if (k[0] === "p") inp.from = n; else inp.run = inp.run === n + 1 ? 0 : n + 1; return { inp }; },
    goals: [
      { n: { e: "Take a photo that keeps less than 20%, but shows Ada's sheep apart from Ben's", c: "Find an angle with a share below 0.2 that still separates the labels" }, ok: x => { const w = world(x.inp); return x.end && w.S[x.inp.from] < .2 && apart(project(w.M, dir(turn(x.inp.from)))); }, by: { inp: { flock: "long", run: 0, unit: "m", from: 8 } } },
      { n: { e: "Get the computer to promise 99% for a photo that keeps less than half", c: "Get a share of 0.99 for a direction that keeps less than half in metres" }, ok: x => { const w = world(x.inp); return x.end && w.promise > .99 && w.real < .5; }, by: { inp: { flock: "long", run: 0, unit: "cm", from: 5 } } },
      { n: { e: "Find a flock where even the best photo loses more than 40% of the spread", c: "Find data where even the first component keeps less than 60%" }, ok: x => x.end && world(x.inp).max < .6, by: { inp: { flock: "round", run: 0, unit: "m", from: 7 } } },
    ],
    think: ["Ask whether one number already tells you something about the other. Only then can one number do the work of two.", "What spreads the most isn't always what matters most. Before you throw a direction away, ask what you want to find out.", "Look at units and at the odd ones out first. Distances are squared, so whatever is far away counts far more."],
    life: ["A group photo: people line up side by side in front of the camera, not behind each other.", "A town map leaves out the height. In a flat town you lose almost nothing, in the mountains you lose a lot.", "One average instead of ten marks: a single number, but it can't show who is great at music and weak at maths."],
    map: [["The two numbers for each sheep: east and north", "A row with two features: <code>(x, y)</code>"], ["The middle of the flock", "<code>centre</code>: subtract each column's mean"], ["From left to right on the photo", "The direction <code>v</code>"], ["A sheep's place on the photo", "One value of <code>project(X, v)</code>"], ["The share of the spread on the photo", "The explained-variance ratio"], ["The place with the widest photo", "The first component, an eigenvector of <code>C</code>"], ["The depth", "The second component, at a right angle"], ["The letters A and B", "The labels, which PCA never sees"]],
    limit: "A real camera makes near sheep look bigger. Here the photos look as if you stood very far away. The sheep are invented and drawn far too big. Real data often has hundreds of columns, and you usually keep several components, not one. And on a meadow metres fit both directions. Age and income have no common unit, so there you standardise first.",
    py: inp => { const w = world(inp); return `metres = ${JSON.stringify(w.metres)}
points = [(x, y * ${w.k}) for x, y in metres]
from math import cos, sin, radians
turns = ${JSON.stringify(ALL.map(turn))}
angle = lambda d: (cos(radians(d)), sin(radians(d)))
M = centre(metres)
first = share(M, (1, 0)), share(M, (0, 1))
shares = [share(M, angle(d)) for d in turns]
X = centre(points)
v = first_component(covariance(X))
promise = share(X, v)
length = hypot(v[0], v[1] * ${w.k})
u = v[0] / length, v[1] * ${w.k} / length
real = share(M, u)
places = project(M, u)
RESULT = [shares, v, promise, real, places, share(M, angle(turns[${inp.from} - 1]))]`; }, tol: 1e-6,
  });
})();
// ==== ml.recsys ====
// Recommender systems: "who likes this also likes that". A plain count names the bestseller on every sign, a share names a flavour with one single fan, and the cosine lies between the two.
(() => {
  // seven flavours, nine guests: "1" means that this guest likes the flavour
  const ITEMS = ["vanilla", "mango", "lime", "nut", "coffee", "garlic", "plum"], N = 9, WAYS = ["count", "share", "cosine"];
  const START = ["111111111", "100110010", "100010110", "011001001", "011000001", "000100000", "000000000"];
  const co = t => `<code>${t}</code>`, q = x => `"${x}"`, cq = x => co(q(x)), Cap = t => t[0].toUpperCase() + t.slice(1), num = v => String(+v.toFixed(2));
  const list = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  // ---------- the algorithm, as in the Python code ----------
  const fans = (likes, item) => [...likes[ITEMS.indexOf(item)]].map((c, g) => c === "1" ? g : -1).filter(g => g >= 0);
  function score(likes, item, other, way) {
    const a = fans(likes, item), b = fans(likes, other), both = a.filter(g => b.includes(g)).length;
    if (way === "count" || both === 0) return both;
    return way === "share" ? both / b.length : Math.round(both / Math.sqrt(a.length * b.length) * 1e6) / 1e6;
  }
  function tip(likes, item, way) {
    let best = null, top = 0;
    for (const other of ITEMS) { const points = score(likes, item, other, way); if (other !== item && points > top) { best = other; top = points; } }
    return best;
  }
  const signs = (likes, way) => ITEMS.map(i => tip(likes, i, way));
  const memo = {};
  function world(inp) {
    const key = inp.item + inp.likes.join(); if (memo[key]) return memo[key];
    const F = {}, both = {}; for (const x of ITEMS) F[x] = fans(inp.likes, x);
    const A = F[inp.item], rest = [...Array(N).keys()].filter(g => !A.includes(g)); for (const x of ITEMS) both[x] = F[x].filter(g => A.includes(g)).length;
    const S = {}, T = {}; for (const w of WAYS) { S[w] = signs(inp.likes, w); T[w] = tip(inp.likes, inp.item, w); }
    return memo[key] = { F, A, rest, both, S, T, order: [...A, ...rest] };
  }
  // the flavour named most often, and what is on the signs at all
  function tally(L) {
    const on = L.filter(Boolean), c = {}; for (const x of on) c[x] = (c[x] || 0) + 1;
    const top = ITEMS.filter(x => c[x]).sort((a, b) => c[b] - c[a])[0]; return { n: on.length, top, k: top ? c[top] : 0, kinds: Object.keys(c).length, never: ITEMS.filter(x => !c[x]) };
  }
  // cones that are new and cones that are gone, compared with the start
  const diff = likes => { const L = START.flatMap((r, i) => [...r].map((c, g) => likes[i][g] - c)); return { more: L.filter(x => x > 0).length, gone: L.filter(x => x < 0).length }; };
  // pairs that name each other
  const pairs = L => ITEMS.map((x, i) => [x, L[i]]).filter(([x, y]) => y && L[ITEMS.indexOf(y)] === x && ITEMS.indexOf(x) < ITEMS.indexOf(y));

  // ---------- the picture ----------
  const PX = 26.6, CX = j => -105.7 + PX * j, RY = i => 33 + 31.5 * (6 - i), TOP = 265, WHO = ["woman", "man", "child", "oldman", "person", "oldwoman", "worker", "cook", "doctor"];
  const SKIN = { vanilla: ["--warnbg", "--warn"], mango: ["--spark", "--warn"], lime: ["--ok", "--ink"], nut: ["--warn", "--ink"], coffee: ["--ink", "--ink"], garlic: ["--card", "--ink"], plum: ["--ac", "--ink"] };
  // a scoop on a cone in one shape: over the top from left to right, back along the edge of the cone, then its tip
  const cone = (x, y) => [[x - 7, y - 2.8], ...Array.from({ length: 12 }, (_, i) => { const w = (212 - i * 244 / 11) * Math.PI / 180; return [x + 11 * Math.cos(w), y + 3.8 + 11 * Math.sin(w)]; }), [x + 7, y - 2.8], [x - 7, y - 2.8], [x, y - 14.8], [x + 7, y - 2.8]];
  const box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const TABS = { count: "1: count", share: "2: share", cosine: "3: root" };

  PLAY({
    id: "ml.recsys",
    name: inp => { const w = world(inp), t = w.T.share; return { e: `You like ${inp.item}. ${t && w.F[t].length === 1 ? `Why does the sign say ${t}?` : "What should the sign say?"}`, c: "\"Also liked\": count, share or cosine?" }; },
    story: { e: "Every tub in your ice cream shop gets a sign: if you like this, try that. All you know is what nine guests like.", c: "For each item, name the one that goes with it best. All we have is which users like which items." },
    task: { e: "Press Next and see three ways to fill in the signs. At the end, give the guests other tastes.", c: "Press Next and compare three scores. At the end, press places to change who likes what." },
    press: { e: "At the end: press a place to add a cone or to take it away. Press count, share or root to change the way.", c: "At the end: press a place to add or remove a like. Press count, share or cosine to change way." },
    watch: { e: "Which flavour wins, and does it win because it fits, or only because of how you count?", c: "Which item wins, and is that because it fits, or only because of the score?" },
    got: { e: "If you only count, what everybody likes is on almost every sign. With the share, one single fan can put a flavour there. A square root steers between the two. And what nobody has tried is on no sign, however good it is.", c: "A count favours popular items, a share favours rare ones, and the cosine lies between the two. An item without likes gets no points from any of them: that's the cold start." },
    quiz: { q: { e: "80 of 100 people who borrow a cookbook also borrow a novel. Do the two go together? What must you know first?", c: "80% of the users who like A also like B. Do A and B go together? What must you know first?" },
      opts: [{ e: "Nothing more: 80 of 100 is a lot", c: "Nothing more: 80% is a lot" }, { e: "How many people borrow a novel anyway", c: "How many of all users like B" }, { e: "How old these people are", c: "How old these users are" }], a: 1,
      why: { e: "If 80 of 100 people borrow a novel anyway, the cookbook has nothing to do with it. Only a number that is higher than usual shows that two things go together.", c: "If 80% of all users like B, then liking A tells you nothing. Only a share that is higher than usual shows that A and B go together. The share among A's fans, divided by the share among all users, is called lift." } },
    start: { item: "mango", way: "cosine", likes: START },
    inputs: [
      { k: "item", n: { e: "The sign on the tub with", c: "item" }, t: "pick", opts: ITEMS.map(x => [x, { e: x, c: q(x) }]) },
      { k: "way", n: { e: "At the end, all signs by", c: "way, at the end" }, t: "pick", opts: WAYS.map(w => [w, { e: { count: "count", share: "share", cosine: "root" }[w], c: q(w) }]) },
    ],
    tries: [
      { n: { e: "One guest tries plum", c: "plum: 1 fan" }, inp: { item: "coffee", way: "share", likes: START.map((r, i) => i === 6 ? "010000000" : r) } },
      { n: { e: "Fewer guests like vanilla", c: "No bestseller" }, inp: { item: "mango", way: "count", likes: START.map((r, i) => i === 0 ? "010001110" : r) } },
      { n: { e: "The sign on the nut tub", c: "item = \"nut\"" }, inp: { item: "nut", way: "cosine", likes: START } },
      { n: { e: "The sign on the garlic tub", c: "item = \"garlic\"" }, inp: { item: "garlic", way: "cosine", likes: START } },
    ],
    // two groups of guests with a taste of their own, one flavour that most of them like, and rare ones
    random(r) {
      const side = Array.from({ length: N }, () => r() < .5), row = p => side.map(s => r() < p(s) ? "1" : "0").join(""), v = .5 + r() * .5, rare = Math.floor(r() * N), likes = [row(() => v), row(s => s ? .8 : .1), row(s => s ? .75 : .15), row(s => s ? .15 : .75), row(s => s ? .1 : .8), side.map((_, g) => g === rare || r() < .06 ? "1" : "0").join(""), r() < .5 ? "000000000" : row(() => .15)];
      const full = ITEMS.filter((_, i) => likes[i].includes("1")); return { item: full[Math.floor(r() * full.length)], way: WAYS[Math.floor(r() * 3)], likes };
    },
    hint: { e: "Go to the last step first. Then every place can be pressed.", c: "Go to the last step first. Then every place can be pressed." },
    code: R`from math import sqrt

def fans(likes, item):
    return {user for user in likes if item in likes[user]}

def score(likes, item, other, way):
    a, b = fans(likes, item), fans(likes, other)
    both = len(a & b)
    if way == "count" or both == 0:
        return both
    if way == "share":
        return both / len(b)
    # rounded, so that equal scores really count as equal
    return round(both / sqrt(len(a) * len(b)), 6)

def tip(likes, items, item, way):
    best, top = None, 0
    for other in items:
        points = score(likes, item, other, way)
        if other != item and points > top:
            best, top = other, points
    return best

def signs(likes, items, way):
    return {i: tip(likes, items, i, way) for i in items}`,
    run(inp, add) {
      const w = world(inp), { F, A, both, T, S } = w, a = inp.item, n = A.length, m = N - n, likes = inp.likes, others = ITEMS.filter(x => x !== a), f = x => F[x].length;
      const does = k => k === 1 ? "likes" : "like", all = k => k === 1 ? "the one guest" : k === 2 ? "both guests" : `all ${k} guests`, uniq = L => [...new Set(L.filter(Boolean))], points = (x, way) => score(likes, a, x, way);
      const s = (o = {}) => ({ group: true, side: "", way: null, col: "", row: null, all: false, ...o });
      // whoever reaches just as much as the winner, for the sentence about a tie
      const tied = way => others.filter(x => T[way] && x !== T[way] && points(x, way) === points(T[way], way));
      const tie = (way, C) => { const L = tied(way), what = way === "share" ? "the same share as" : C ? "the same score as" : "as many points as"; return !L.length ? "" : ` ${C ? list(L.map(cq)) : Cap(list(L))} ${L.length === 1 ? "has" : "have"} ${what} ${C ? cq(T[way]) : T[way]}, but in a tie the ${C ? "first item stays" : "upper row wins"}.`; };
      // how often the most frequent flavour is on a sign, what is on the others, and how many are empty
      const says = (t, x) => [`${t.k} ${t.k === 1 ? "sign says" : "signs say"} ${x}`, t.n > t.k ? `${t.n - t.k} ${t.n - t.k === 1 ? "says" : "say"} something else` : "", t.n < 7 ? `${7 - t.n} ${t.n === 6 ? "stays" : "stay"} empty` : ""].filter(Boolean).join(", ");
      const saysC = t => [`${t.k} ${t.k === 1 ? "tip is" : "tips are"} ${cq(t.top)}`, t.n > t.k ? `${t.n - t.k} ${t.n - t.k === 1 ? "is another item" : "are other items"}` : "", t.n < 7 ? `${7 - t.n} ${t.n === 6 ? "is" : "are"} ${co("None")}` : ""].filter(Boolean).join(", ");
      const t = tally(S.count), V = t.top, much = t.k >= 3 && t.k > t.n / 2, loved = much && f(V) >= 7, wins = t.k >= t.n - 1 ? "almost every count" : "most counts", lone = way => S[way].filter(x => x && f(x) === 1).length;
      const most = !!V && ITEMS.every(x => x === V || f(x) < f(V)), ties = ITEMS.filter((x, i) => V && S.count[i] === V && ITEMS.some(y => y !== x && y !== V && score(likes, x, y, "count") === score(likes, x, V, "count"))).length;
      const P = pairs(S.cosine).slice(0, 2), pe = P.length ? `${Cap(P[0][0])} and ${P[0][1]} name each other${P[1] ? `, and so do ${P[1][0]} and ${P[1][1]}` : ""}. ` : "", pc = P.length ? `${cq(P[0][0])} and ${cq(P[0][1])} name each other${P[1] ? `, ${cq(P[1][0])} and ${cq(P[1][1])} too` : ""}. ` : "";
      const every = way => s({ way, col: "sign", all: true });

      add(null, s({ group: false }), `Nine guests have told you which flavours they like: a cone for each. Now every tub gets a sign: if you like this, try that. But what should it say?`,
        `${co("likes")} holds a set of items for each of nine users. For every item we want the one that goes with it best. This is <b>item-based collaborative filtering</b>: it sees only the likes, not what the items are.`);
      add([7, 4, 8], s({ side: "left" }), n === 0 ? `Start with the sign for ${a}. Nobody likes ${a}, so nobody steps to the left. There is nothing to count, and this sign stays empty.` : n === N ? `Start with the sign for ${a}. All nine guests like it, so everybody stands on the left. What do they like as well?` : `Start with the sign for ${a}. The ${n === 1 ? "one guest who likes it steps" : `${n} guests who like it step`} to the left. What ${n === 1 ? "does this guest" : "do they"} like as well?`,
        n === 0 ? `${co(`fans(likes, ${q(a)})`)} is empty. So ${co("both")} is 0 for every other item, and ${co("tip")} returns ${co("None")}.` : `${co(`a = fans(likes, ${q(a)})`)} has ${n} user${n === 1 ? "" : "s"}, here on the left. For every other item, ${co("both")} counts how many of them like that one too.`);
      const nothing = () => add([25], every("count"), `Now the other tubs. Their signs stay empty too, whichever way you count, because no guest likes two flavours.`, `${co("signs(likes, items, way)")} gives ${co("None")} for every item, whichever way you take, because no user likes two items.`);
      if (n) {
        // ---------- first way: the count ----------
        const c = T.count, k = c ? both[c] : 0, ct = [c, ...tied("count")];
        add(c ? [8, 9, 10, 20, 21, 22] : [8, 9, 10, 20, 22], s({ side: "left", way: "count", col: "both", row: c }), !c ? `First way: count the cones on the left. Besides ${a} there are none, so the sign stays empty.` : ct.length > 1 ? `First way: count the cones on the left. ${Cap(list(ct))} have the most, ${k} each. In a tie the upper row wins, so the sign says: try ${c}.` : `First way: count the cones on the left. ${Cap(c)} has the most: ${k === n ? all(n) : `${k} of the ${n} guests`} there ${does(k)} it too. So the sign says: try ${c}.`,
          !c ? `${co("way = \"count\"")}: ${co("both")} is 0 for every other item. No score is above 0, so ${co("tip")} returns ${co("None")}.` : `${co("way = \"count\"")}: the score is ${co("both")}, the number of common fans, also called <b>co-occurrence</b>. ${ct.length > 1 ? `${list(ct.map(cq))} have ${k} each, and in a tie the first one stays` : `${cq(c)} has the most, ${k}`}. So ${co("tip")} returns ${cq(c)}.`);
        if (c) {
          const r = f(c) - k, more = k * m > r * n, there = r === 0 ? `${m === 1 ? "The one guest there doesn't like" : m === 2 ? "Neither of the two guests there likes" : `None of the ${m} guests there likes`} ${c}` : r === m ? `${Cap(all(m))} there ${does(m)} ${c} as well` : `${more ? "Only " : ""}${r} of the ${m} guests there ${does(r)} ${c}`;
          add(null, s({ side: "right", way: "count", col: "right", row: c }), !m ? `All nine guests like ${a}. So nobody is left to compare with, and you can't tell whether ${c} goes with ${a} or is liked anyway.` : `Now look at the right, where nobody likes ${a}. ${there}${r === m ? "" : `, on the left it's ${k} of ${n}`}. So somebody who likes ${a} is ${more ? "" : "no "}likelier to want ${c} than the others.`,
            !m ? `All users like ${cq(a)}. So nobody is left to compare with, and the count can't show whether ${cq(c)} goes with it or is liked anyway.` : `Compare with the other users: ${r} of ${m} ${does(r)} ${cq(c)}, against ${k} of ${n} fans of ${cq(a)}. ${more ? `So here, liking ${cq(a)} does make ${cq(c)} likelier.` : `So liking ${cq(a)} doesn't make ${cq(c)} any likelier, and this tip tells us nothing.`}`);
        }
        if (!t.n) nothing();
        else add([25], every("count"), much ? `${Cap(V)} again and again: ${says(t, "it")}. ${loved ? `${f(V) === N ? "All nine" : `${f(V)} of 9`} guests like it, so it wins ${wins}. A sign like that tells nobody anything new.` : most ? "It has the most fans, and the more fans a flavour has, the more easily it wins a count, even where it doesn't fit." : ties ? `${ties} of these wins ${ties === 1 ? "is only a tie" : "are only ties"}, and in a tie the upper row wins.` : "Its fans like many other flavours too, so it comes up in many counts."}` : t.n < 4 ? `Now the other tubs. Only ${t.n} signs say something. For the rest there is nothing to count: nobody who likes those flavours likes another one.` : `Now all tubs: ${t.kinds} different flavours on ${t.n} signs. No flavour has so many fans that it wins everywhere.`,
          `${co("signs(likes, items, \"count\")")}: ${much ? `${saysC(t)}. ${loved ? `With ${f(V)} fans it wins ${wins}. That's <b>popularity bias</b>.` : most ? "It has the most fans, and the more fans an item has, the more easily it wins a count. That's <b>popularity bias</b>." : ties ? `${ties} of these wins ${ties === 1 ? "is only a tie" : "are only ties"}, and in a tie the first item stays.` : "Its fans like many other items too, so it has common fans with most of them."}` : t.n < 4 ? `only ${t.n} items get a tip. For the others, ${co("both")} is always 0.` : `${t.kinds} different items in ${t.n} tips. No item is so popular that it wins everywhere.`}`,
          loved && V === c && 2 * (t.k - 1) > t.n - 1 ? { q: { e: `The ${a} tub's sign says ${c}. What will the other signs say if you count the same way?`, c: `The tip for "${a}" is "${c}". What are the other tips with way = "count"?` }, opts: [{ e: "Something else on each tub", c: "A different item for each" }, { e: `Mostly ${c} again`, c: `Mostly "${c}" again` }], a: 1,
            why: f(c) === N ? { e: `All nine guests like ${c}. So whatever a tub holds, all of its fans like ${c} as well.`, c: `All nine users like "${c}". So whatever item you start from, all of its fans like "${c}" as well.` } : { e: `${f(c)} of 9 guests like ${c}. So whatever a tub holds, at most ${f(c) === 8 ? "one of its fans doesn't" : "two of its fans don't"} like ${c}.`, c: `${f(c)} of 9 users like "${c}". So whatever item you start from, at most ${f(c) === 8 ? "one of its fans doesn't" : "two of its fans don't"} like "${c}".` } } : null);
        // ---------- second way: the share ----------
        const h = T.share, Lh = uniq([c, T.cosine, h]), pick = uniq([c, T.cosine, h, ...others.filter(x => both[x])]).slice(0, 3).sort((x, y) => ITEMS.indexOf(x) - ITEMS.indexOf(y));
        if (h) {
          const B = both[h], fh = f(h), full = B === fh;
          add([8, 11, 12, 21, 22], s({ side: "left", way: "share", col: "share", row: h }), `Second way: take all fans of a flavour. How many of them stand on the left? ${Lh.map((x, i) => `${i ? x : Cap(x)}: ${both[x]} of ${f(x)}`).join(", ")}.${tie("share")} So the sign says: try ${h}${fh === 1 && h !== c ? "!" : "."}`,
            `${co("way = \"share\"")}: the score is ${co("both / len(b)")}, so popular items lose points. ${Lh.map(x => `${cq(x)}: ${both[x]} / ${f(x)}`).join(", ")}.${tie("share", true)} So ${co("tip")} returns ${cq(h)}.`,
            !tied("share").length && pick.length > 1 ? { q: { e: "Second way: which flavour has the largest share of its fans on the left?", c: `Now way = "share": both / len(b). Which item wins?` }, opts: pick.map(x => ({ e: Cap(x), c: q(x) })), a: pick.indexOf(h),
              why: { e: full ? `${fh === 1 ? `${Cap(h)} has one single fan, and that guest stands on the left` : `${fh === 2 ? "Both" : `All ${fh}`} fans of ${h} stand on the left`}. ${fh} of ${fh} makes 100%.` : `${Cap(h)} has ${fh} fans, and ${B} of them ${B === 1 ? "stands" : "stand"} on the left. No other flavour has a larger share there.`, c: `"${h}" has both = ${B} and len(b) = ${fh}. ${full ? "That makes 1, and more isn't possible." : "No other item reaches as much."}` } } : null);
          add(null, s({ side: "left", way: "share", col: "share", row: h, only: h }), fh === 1 ? `But ${h} has one single fan, who happens to like ${a} as well. With only one fan, the share is always 0% or 100%. So one guest's taste decides what the sign says.` : `${Cap(h)} has ${fh} fans, so this isn't the taste of one single guest. But watch out: with only one fan, the share is always 0% or 100%, and one guest decides what the sign says.`,
            `${fh === 1 ? `${co("len(b)")} is 1, and then the share can only be 0 or 1. A single user decides, so rare items get to the top by chance.` : `Here ${co("len(b)")} is ${fh}. If it were 1, the share could only be 0 or 1, and a single user would decide.`} That's why shops often ask for a minimum number of common fans, the <b>minimum support</b>.`);
        }
        // ---------- third way: the root ----------
        const o = T.cosine, Lo = uniq([o, c, h]), root = x => `${both[x]} ÷ √(${n} × ${f(x)}) = ${num(points(x, "cosine"))}`;
        if (o) {
          add([8, 14, 21, 22], s({ side: "left", way: "cosine", col: "cosine", row: o }), `Third way: divide the cones on the left by √(fans of ${a} × fans of the flavour). ${Lo.map((x, i) => `${i ? x : Cap(x)}: ${root(x)}`).join(", ")}.${tie("cosine")} So the sign says: try ${o}.`,
            `${co("way = \"cosine\"")}: ${co("both / sqrt(len(a) * len(b))")}. ${Lo.map(x => `${cq(x)}: ${both[x]} / √${n * f(x)} = ${num(points(x, "cosine"))}`).join(", ")}.${tie("cosine", true)} For likes that are 1 or 0 this is the <b>cosine similarity</b>.`);
          add(null, s({ side: "left", way: "cosine", col: "cosine", row: o }), `Why a root? 1 of 1 and 4 of 4 are the same share. With the root, 4 of 4 gets twice the points, because more guests stand behind it. And a flavour with many fans still loses some.`,
            `Without dividing, popular items win easily. Divided by ${co("len(b)")}, rare ones do. The root lies between the two: with it, 4 of 4 is worth twice as much as 1 of 1. ${co("len(a)")} is the same in every row, so it doesn't change the winner.`);
          add([25], { ...every("cosine"), group: false }, `Now all tubs the third way. ${pe}You didn't have to know how any of them tastes: who likes what was enough.`, `${co("signs(likes, items, \"cosine\")")}: ${pc}The program has no description of the items. It knows only the pattern of likes.`);
        }
      } else if (!t.n) nothing();
      else {
        // ---------- nobody likes this flavour: the three ways on the other tubs ----------
        const L = lone("share");
        add([25, 8, 9, 10], every("count"), `Look at the other tubs instead. First way: each sign names the flavour that most fans of that tub like as well. ${says(t, V)}.${loved ? ` ${f(V) === N ? "All nine" : `${f(V)} of 9`} guests like it, so it wins ${wins}.` : ""}`,
          `${co("signs(likes, items, \"count\")")}: the score is ${co("both")}, the number of common fans, also called <b>co-occurrence</b>. ${saysC(t)}.${loved ? ` With ${f(V)} fans it wins ${wins}: that's <b>popularity bias</b>.` : ""}`);
        add([25, 8, 11, 12], every("share"), `Second way, for each tub: how many of a flavour's fans like the one in the tub too? The flavour with the largest share goes on the sign. ${L ? `${L === 1 ? "One sign names" : `${L} signs name`} a flavour with one single fan: 1 of 1 is 100%.` : "With one single fan, that share would always be 0% or 100%."}`,
          `${co("signs(likes, items, \"share\")")}: the score is ${co("both / len(b)")}, so popular items lose points. ${L ? `${L === 1 ? "One tip is an item" : `${L} tips are items`} with a single fan: 1 / 1 is the highest score there is.` : "With a single fan, the score could only be 0 or 1."}`);
        add([25, 8, 14], every("cosine"), `Third way: count the fans that a tub and a flavour have in common, and divide by √(fans of the tub × fans of the flavour). That lies between the other two ways. ${pe}You didn't have to know how any of them tastes.`,
          `${co("signs(likes, items, \"cosine\")")}: the score is ${co("both / sqrt(len(a) * len(b))")}. It lies between the other two. For likes that are 1 or 0 this is the <b>cosine similarity</b>. ${pc}`.trim());
      }
      // ---------- cold start ----------
      const Z = ITEMS.filter(x => !f(x)), z = Z.includes("plum") ? "plum" : Z[0];
      add([4], { ...every("cosine"), group: false, row: z || null }, z ? `However good ${z} is, no way of counting puts it on a sign: nobody has tried it yet, so there is nothing to count. Let a few guests taste it, or go by what's in it.` : `Every flavour has at least one fan. A new one would have none, and then no way of counting could put it on a sign.`,
        z ? `${co(`fans(likes, ${q(z)})`)} is empty, so ${co("both")} is always 0, whichever way you take. That's the <b>cold start</b>. A new item needs another way in: its content, or a place where users see it although nobody has liked it yet.` : `Every item has at least one fan. A new one would have none, and ${co("both")} would always be 0: that's the <b>cold start</b>.`,
        z && t.n ? { q: { e: `Nobody has tried ${z} yet. Which way of counting puts it on a sign all the same?`, c: `Nobody likes "${z}" yet. With which way does it become a tip?` }, opts: [{ e: "The share: it helps small flavours", c: "\"share\": it helps rare items" }, { e: "The root: it is fair to all", c: "\"cosine\": it is fair to all" }, { e: "None of the three", c: "With none of the three" }], a: 2,
          why: { e: "All three begin with the guests who like it. Zero guests make zero points, whatever you divide by.", c: "All three begin with the common fans. With both = 0 the score is 0, whatever you divide by." } } : null);
      // ---------- the learner's own guests ----------
      const e = tally(S[inp.way]), one = lone(inp.way), end = { ...every(inp.way), group: false, end: true };
      if (!e.n) add([25], end, `Every sign is empty, whichever way you count, because no guest likes two flavours. Press places to add cones. Which signs change?`, `Every tip is ${co("None")}, whichever way you take, because no user likes two items. Press places to add likes. Which tips change?`);
      else add([25], end, `The ${{ count: "first", share: "second", cosine: "third" }[inp.way]} way: ${inp.way === "count" ? says(e, e.top) : inp.way === "share" ? `${one ? one === 1 ? "one sign names" : `${one} signs name` : "no sign names"} a flavour with a single fan` : `${e.kinds} different flavours on ${e.n} signs`}. ${e.never.length ? `Never named: ${list(e.never)}.` : "Every flavour is named."} Press a place or another way. Which signs change?`,
        `${co(`way = ${q(inp.way)}`)}: ${inp.way === "count" ? saysC(e) : inp.way === "share" ? one ? one === 1 ? "one tip is an item with a single fan" : `${one} tips are items with a single fan` : "no tip is an item with a single fan" : `${e.kinds} different items in ${e.n} tips`}. ${e.never.length ? `Never a tip: ${list(e.never.map(cq))}.` : "Every item is a tip."} Press a place or another way. Which tips change?`);
      return [WAYS.map(x => S[x]), WAYS.map(x => T[x]), others.map(x => WAYS.map(y => points(x, y)))];
    },
    draw(s, { inp, code: C, end }) {
      const w = world(inp), { F, A, rest, both, S, T } = w, a = inp.item, n = A.length, order = s.group ? w.order : [...Array(N).keys()], L = [], text = (k, x, y, v) => ({ s: "text", k, x, y, v }), m = N - n;
      // the group that counts now stands on a white field
      const from = s.side === "right" ? n : 0, to = s.side === "right" ? N : n;
      if (s.side && to > from) L.push({ s: "poly", k: "field", fill: "var(--card)", line: "var(--acline)", pts: box(CX(from) - PX / 2, 16, CX(to - 1) + PX / 2, TOP) });
      if (s.group && !s.all) { if (n) L.push(text("yes", CX(0) + (n - 1) * PX / 2, 7, C ? `a: ${q(a)}` : `like ${a}`)); if (m) L.push(text("no", CX(n) + (m - 1) * PX / 2, 7, C ? "not in a" : "don't")); }
      if (s.group && !s.all) L.push({ s: "poly", k: "own", fill: "var(--acline)", line: "none", pts: box(-172, RY(ITEMS.indexOf(a)) - 15.7, 172, RY(ITEMS.indexOf(a)) + 15.7) });
      if (s.row) L.push({ s: "poly", k: "win", cls: "on", fill: "none", pts: box(-172, RY(ITEMS.indexOf(s.row)) - 15.7, 172, RY(ITEMS.indexOf(s.row)) + 15.7) });
      order.forEach((g, j) => L.push({ s: "pic", k: "g" + g, pic: C ? "person" : WHO[g], x: CX(j), y: 252, r: 23 }));
      ITEMS.forEach((x, i) => {
        L.push(text("f" + i, -147, RY(i), x));
        order.forEach((g, j) => {
          const on = F[x].includes(g), left = A.includes(g), pale = s.only ? s.only !== x : s.col === "both" ? !left : s.col === "right" ? left : false;
          if (!on && !end) return;
          L.push({ s: "poly", k: `c${i}-${g}`, pts: cone(CX(j), RY(i)), cls: on && pale ? "dim" : "", fill: `var(${on ? SKIN[x][0] : "--soft"})`, line: `var(${on ? SKIN[x][1] : "--inbd"})`, ...(end ? { tap: `c${i}-${g}`, lbl: C ? `User ${g + 1}, ${x}: ${on ? "likes it. Remove the like" : "no like. Add one"}` : `Guest ${g + 1}, ${x}: ${on ? "likes it. Take the cone away" : "no cone. Add one"}` } : {}) });
        });
        const v = s.col === "sign" ? S[s.way][i] || (C ? "None" : "?") : x === a || !s.col ? "" : s.col === "both" ? String(both[x]) : s.col === "right" ? `${F[x].length - both[x]} of ${m}` : !F[x].length ? "0" : s.col === "share" ? C ? num(both[x] / F[x].length) : `${both[x]} of ${F[x].length}` : num(score(inp.likes, a, x, "cosine"));
        if (v) L.push(text("v" + i, 148, RY(i), v));
      });
      if (s.col) L.push(text("head", 148, 251, s.col === "sign" ? C ? "tip" : "try" : s.col === "right" ? C ? "others" : "right" : s.col === "both" ? C ? "both" : "left" : s.col === "share" ? "share" : C ? "cosine" : "points"));
      const nth = { count: "first", share: "second", cosine: "third" }[s.way], board = { t: "scene", k: "wall", h: TOP + 14, mw: 480, x: [-173, 173], y: [0, TOP], shapes: L, can: C ? "Press a place: add or remove a like" : "Press a place: add a cone or take it away", alt: "Seven flavours, one row each, and nine guests, one column each. A cone means that the guest likes the flavour",
        cap: C ? s.all ? `signs(likes, items, ${q(s.way)})` : s.side === "right" ? `Users who don't like ${q(a)}` : s.side ? n ? `Left: a = fans(likes, ${q(a)})` : `fans(likes, ${q(a)}) is empty` : "likes: a row for each item, a column for each user" : s.all ? `The signs on all tubs, ${nth} way` : s.side === "right" ? `Right: the guests who don't like ${a}` : s.side ? n ? `Left: the guests who like ${a}` : `Nobody likes ${a}` : "A cone: this guest likes this flavour" };
      // the sign on one tub, and the three ways
      const B = [], now = s.way ? T[s.way] : null, seen = !s.way ? 0 : end ? 3 : WAYS.indexOf(s.way) + 1;
      B.push({ s: "pic", k: "tub", pic: "icecream", x: -146, y: 62, r: 42 }, { s: "poly", k: "sign", fill: "var(--card)", line: "var(--ink)", pts: box(-112, 41, 172, 84) }, text("s1", 30, 72, C ? s.way ? `tip(likes, items, ${q(a)}, ${q(s.way)})` : `tip(likes, items, ${q(a)}, way)` : `You like ${a}?`), text("s2", 30, 53, !s.way ? C ? "?" : "Then try …" : C ? now ? q(now) : "None" : now ? `Then try ${now}!` : "Then try …"));
      WAYS.forEach((x, i) => { if (i >= seen) return; const X = -172 + 116 * i, on = s.way === x; B.push({ s: "poly", k: "t" + x, cls: on ? "on" : "", fill: `var(${on ? "--acsoft" : "--soft"})`, pts: [...box(X, 3, X + 112, 32), ...Array(8).fill([X, 17.5])], ...(end ? { tap: x, lbl: C ? `way = ${q(x)}` : `Way ${TABS[x]}` } : {}) }, text("n" + x, X + 60, 17.5, C ? q(x) : TABS[x])); });
      const sign = { t: "scene", k: "tub", h: 100, mw: 480, x: [-173, 173], y: [0, 86], shapes: B, alt: "The sign on one tub", cap: C ? "The tip for one item" : `The sign on the ${a} tub` };
      return [board, sign, { t: "table", k: "tab", more: true, cap: C ? `Scores for item = ${q(a)}` : `The numbers behind the ${a} sign`, cols: C ? ["other", "both", "len(b)", "share", "cosine"] : ["Flavour", "Left", "Fans", "Share", "Points"], rows: ITEMS.filter(x => x !== a).map(x => ({ k: x, cells: [x, String(both[x]), String(F[x].length), F[x].length ? num(both[x] / F[x].length) : "0", num(score(inp.likes, a, x, "cosine"))] })) }];
    },
    tap(k, s, inp) {
      if (WAYS.includes(k)) inp.way = k;
      else { const [i, g] = k.slice(1).split("-").map(Number); inp.likes = inp.likes.map((r, j) => j === i ? r.slice(0, g) + (r[g] === "1" ? "0" : "1") + r.slice(g + 1) : r); }
      return { inp };
    },
    goals: [
      { n: { e: "Second way: get garlic off the mango sign without taking a single cone away", c: "\"share\": make the tip for \"mango\" something other than \"garlic\", without removing a like" }, ok: x => { const t = tip(x.inp.likes, "mango", "share"); return x.end && x.inp.way === "share" && !diff(x.inp.likes).gone && !!t && t !== "garlic"; }, by: { inp: { item: "mango", way: "share", likes: START.map((r, i) => i === 5 ? "000100001" : r) } } },
      { n: { e: "Third way: get plum onto the mango sign, with only three new cones", c: "\"cosine\": make \"plum\" the tip for \"mango\" with only three new likes" }, ok: x => { const d = diff(x.inp.likes); return x.end && x.inp.way === "cosine" && !d.gone && d.more <= 3 && tip(x.inp.likes, "mango", "cosine") === "plum"; }, by: { inp: { item: "mango", way: "cosine", likes: START.map((r, i) => i === 6 ? "100010010" : r) } } },
      { n: { e: "First way: get vanilla off the mango sign by taking away only two cones", c: "\"count\": make the tip for \"mango\" something other than \"vanilla\" by removing only two likes" }, ok: x => { const d = diff(x.inp.likes), t = tip(x.inp.likes, "mango", "count"); return x.end && x.inp.way === "count" && !d.more && d.gone <= 2 && !!t && t !== "vanilla"; }, by: { inp: { item: "mango", way: "count", likes: START.map((r, i) => i === 0 ? "011101111" : r) } } },
    ],
    think: ["If something goes with everything, that tells you nothing about this case. Compare it with how common it is anyway.", "100% can be one single guest. Always ask: of how many?", "Ask what your numbers can't show at all: whatever is new has none yet."],
    life: ["A restaurant with one review has 5 stars, another has 4.6 stars from 500 reviews. Which one do you trust more?", "Almost everybody who eats crisps also drinks water. That doesn't mean that crisps and water belong together.", "Nobody invites the new pupil, because nobody knows them yet. Somebody has to begin."],
    map: [["A guest", "A user"], ["A cone: this guest likes this flavour", "An item in <code>likes[user]</code>"], ["The guests on the left", "<code>a = fans(likes, item)</code>"], ["The cones on the left in one row", "<code>both</code>, the number of common fans"], ["First, second and third way", "<code>way</code>: count, share, cosine"], ["The sign on a tub", "<code>tip(…)</code>: the item with the highest score"], ["Plum, which nobody has tried", "An item without likes: cold start"]],
    limit: "The guests are invented, and nine are far too few for a real shop. There, a tip comes from everything you like: the points of all your flavours are added up. Vanilla isn't a bad tip for somebody you know nothing about. And the root is a good compromise, not a law of nature: many systems also ask for a minimum number of common fans.",
    py: inp => { const { S } = world(inp), users = Object.fromEntries([...Array(N).keys()].map(g => ["user" + (g + 1), ITEMS.filter((_, i) => inp.likes[i][g] === "1")])), a = JSON.stringify(inp.item); return `items = ${JSON.stringify(ITEMS)}
likes = {u: set(L) for u, L in ${JSON.stringify(users)}.items()}
ways = ["count", "share", "cosine"]
tips = []
for w in ways:
    tips.append(tip(likes, items, ${a}, w))
    all_tips = signs(likes, items, w)
fans(likes, "plum")
signs(likes, items, ${JSON.stringify(inp.way)})
others = [x for x in items if x != ${a}]
RESULT = [[list(signs(likes, items, w).values()) for w in ways], tips,
          [[score(likes, ${a}, x, w) for w in ways] for x in others]]`; }, tol: 1e-9,
  });
})();
