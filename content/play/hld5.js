// ==== hld.crawler ====
// A polite crawler: with one long queue every fetcher waits behind the host at its head. With a queue for each host, the pause of one host is time for the others.
(() => {
  const WHO = ["Olga", "Karl", "Rosa", "Theo"], SHE = ["she", "he", "she", "he"], HER = ["her", "him", "her", "him"], HOST = ["a.com", "b.org", "c.net", "d.org"], FACE = ["oldwoman", "oldman", "woman", "man"], KID = ["Ivy", "Raj", "Lee", "Mo"];
  const TALE = [["flood", "bear", "snow", "ring", "goose"], ["fire", "race", "ghost", "train", "storm"], ["circus", "twins", "goat", "piano", "bread"], ["boat", "gold", "owl", "comet", "cave"]];
  const N0 = [4, 3, 2, 2], X = [42, 134, 226, 318], PY = 34;
  const co = t => `<code>${t}</code>`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], sum = L => L.reduce((a, b) => a + b, 0), num = n => ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"][n] || String(n);
  const clock = t => `${10 + Math.floor(t / 6)}:${t % 6}0`, dur = t => { const h = Math.floor(t / 6), m = t % 6 * 10; return [h ? h + (h > 1 ? " hours" : " hour") : "", m ? m + " minutes" : ""].filter(Boolean).join(" "); }, short = t => `${Math.floor(t / 6)} h ${t % 6}0`, ticks = n => n === 1 ? "1 tick" : n + " ticks";
  const url = u => `${HOST[u[0]]}/${u[1] + 1}`, tale = u => `${WHO[u[0]]}'s ${TALE[u[0]][u[1]]}`, list = L => `[${L.map(u => u ? `"${url(u)}"` : "None").join(", ")}]`;
  // what a story leads to: the first one of each person to all their others, to a story of the person before, and to the next person. The others lead back to the first one
  const links = (n, [p, i]) => i ? [[p, 0]] : [...Array.from({ length: n[p] - 1 }, (_, j) => [p, j + 1]), ...(p && n[p - 1] > 1 ? [[p - 1, 1]] : []), ...(p < 3 ? [[p + 1, 0]] : [])];

  // the whole crawl, tick by tick. After each tick: who tells what, who rests until when, and what is still on the lists
  function crawl(n, kids, pause, each) {
    const lists = new Map(), seen = new Set(), free = [0, 0, 0, 0], told = [0, 0, 0, 0], out = []; let turn = Array.from({ length: kids }, (_, i) => i);
    const add = u => { const k = url(u); if (seen.has(k)) return false; seen.add(k); const key = each ? u[0] : "all"; if (!lists.has(key)) lists.set(key, []); lists.get(key).push(u); return true; };
    const next = t => { for (const q of lists.values()) if (q.length && free[q[0][0]] <= t) { free[q[0][0]] = t + 1 + pause; return q.shift(); } return null; };
    const left = () => [...lists.values()].flat(), busy = new Array(kids).fill(null);
    const shot = (t, x) => ({ t, each, lists: [...lists].map(([k, q]) => [k, q.slice()]), free: free.slice(), told: told.slice(), got: [], who: [], added: [], again: [], head: null, before: [], ...x });
    add([0, 0]); const start = shot(0);
    for (let t = 0; left().length; t++) {
      const now = busy.map(() => next(t)), got = now.filter(Boolean), before = left(), who = turn.slice(0, got.length), added = [], again = [], head = each || got.length === kids ? null : before[0] || null;
      turn = turn.slice(got.length).concat(who); for (const u of got) told[u[0]]++;
      for (const u of got) for (const l of links(n, u)) (add(l) ? added : again).push(l);
      out.push(shot(t, { now, got, who, before, added, again, head }));
    }
    return { start, out, T: out.length, log: out.map(x => x.now.map(u => u && url(u))) };
  }
  const time = (n, kids, pause, each) => crawl(n, kids, pause, each).T;

  // lines of the program: a day begins, a link is new, one tick with v visits
  const SEED = [18, 6, 7, 8, 9, 19], tickLines = x => [20, 21, ...x.got.flatMap(() => [12, 13, 14, 15]), ...(x.got.length < x.now.length ? x.before.length ? [12, 13] : [12] : []), 22, 23, 24, ...(x.added.length ? [25, 6, 7, 8, 9] : x.again.length ? [25, 6] : []), 26], DONE = [20, 27];

  // one tick in words, for any village
  function say(x, kids) {
    const V = x.got, idle = kids - V.length, names = L => [...new Set(L.map(u => u[0]))], N = P => and(P.map(p => WHO[p])), H = P => and(P.map(p => HOST[p])), pl = (P, one, more) => P.length > 1 ? more : one;
    const lines = names(x.before), free = lines.filter(p => x.free[p] <= x.t), tell = lines.filter(p => V.some(u => u[0] === p)), rest = lines.filter(p => !free.includes(p) && !tell.includes(p));
    const who = `${clock(x.t)}: ${V.length ? and(V.map((u, j) => `${KID[x.who[j]]} hears about ${tale(u)}`)) : "nobody can go anywhere"}`, now = `Tick ${x.t}: ${co("now")} is ${co(list(x.now))}`, m = x.added.length;
    const found = m ? [`${V.length > 1 ? "That" : "It"} leads to ${num(m)} more ${m > 1 ? "stories" : "story"}.`, `${V.length > 1 ? "The pages link" : "The page links"} to ${m} new ${m > 1 ? "URLs" : "URL"}.`] : null, top = x.each ? null : x.before[0], out = (e, c) => ({ e: `${who}. ${e}`.trim(), c: `${now}. ${c}`.trim() });
    if (top) {
      const h = top[0], F = free.filter(p => p !== h), busy = tell.includes(h), until = `${SHE[h]} rests until ${clock(x.free[h])}`, others = idle > 1 ? "the others wait" : "the other child waits", though = F.length ? `, although ${N(F)} ${pl(F, "has", "have")} time` : "";
      if (!V.length) return { e: `${who}, because the top line is ${WHO[h]}'s and ${until}.${F.length ? ` ${N(F)} ${pl(F, "has", "have")} time, but ${F.length > 1 ? "their lines are" : F[0] % 2 ? "his line is" : "her line is"} further down.` : ""}`, c: `${now}, because ${co(url(top))} is at the head of the queue and ${HOST[h]} rests until tick ${x.free[h]}.${F.length ? ` ${H(F)} ${pl(F, "is", "are")} free, but ${co("next_url")} never looks behind the head.` : ""}` };
      if (idle) return out(`The next line is ${WHO[h]}'s${busy ? " too" : `, and ${until}`}, so ${others}${though}.`, `The next head is ${co(url(top))}, and ${HOST[h]} rests until tick ${x.free[h]}, so the ${idle > 1 ? "others get" : "other one gets"} None${F.length ? `, although ${H(F)} ${pl(F, "is", "are")} free` : ""}.`);
      if (x.free[h] <= x.t) return out(`The next line is ${WHO[h]}'s, and ${SHE[h]} has time too, but ${kids > 1 ? "every child is busy" : "Ivy can't be in two places at once"}.`, `The next head is ${co(url(top))}, and ${HOST[h]} is free as well, but ${kids > 1 ? "every fetcher" : "the fetcher"} is busy.`);
      return out(`The next line is ${WHO[h]}'s${busy ? `, and ${SHE[h]} needs a break first` : `, and ${until}`}.`, `The next head is ${co(url(top))}, and ${HOST[h]} rests until tick ${x.free[h]}.`);
    }
    if (!V.length) return rest.length > 1 ? out(`${N(rest)} have more to tell, but ${rest.length > 2 ? "they're all" : "both are"} on a break.`, `${H(rest)} have URLs left, but ${rest.length > 2 ? "all of them" : "both"} must rest.`) : out(`Only ${N(rest)} has a line left, and ${SHE[rest[0]]} rests until ${clock(x.free[rest[0]])}.`, `Only ${H(rest)} has a URL left, and it rests until tick ${x.free[rest[0]]}.`);
    if (idle && rest.length) return out(`${N(rest)} ${pl(rest, "has", "have")} more to tell, but ${rest.length > 1 ? "they're" : SHE[rest[0]] + "'s"} on a break.`, `${H(rest)} ${pl(rest, "has", "have")} more URLs, but must rest, so the ${idle > 1 ? "others get" : "other one gets"} None.`);
    if (!idle && free.length) return out(`${N(free)} ${pl(free, "has", "have")} time too, but ${kids > 1 ? "every child is busy" : "Ivy can't be in two places at once"}.`, `${H(free)} ${pl(free, "is", "are")} free as well, but ${kids > 1 ? "every fetcher" : "the fetcher"} is busy.`);
    if (rest.length) return out(`${N(rest)} ${pl(rest, "is", "are")} on a break, and that costs no time.`, `${H(rest)} must rest, and that costs no time.`);
    if (tell.length) return out(`${N(tell)} ${pl(tell, "has", "have")} more to tell, but ${pl(tell, "needs", "need")} a break first.`, `${H(tell)} ${pl(tell, "has", "have")} more URLs, but must rest first.`);
    return found ? out(...found) : out(x.lists.some(q => q[1].length) ? "" : "That was the last line.", x.lists.some(q => q[1].length) ? "" : "That was the last URL.");
  }

  // how long it takes with one long list, with a list for each, and with another number of children
  const bars = ({ n, kids, pause }, on, count = 3) => [[false, kids, "one"], [true, kids, "each"], [true, kids > 1 ? 1 : 2, "other"]].slice(0, count).map(([each, k, key]) => ({ e: `${each ? "List for each" : "Long list"}, ${k}\u00a0${k > 1 ? "children" : "child"}`, c: `${each ? "per host" : "one queue"}, ${k}\u00a0${k > 1 ? "fetchers" : "fetcher"}`, v: time(n, k, pause, each), on: key === on }));

  // the demonstration: one long list, then the same morning again with a list for each person, then with one child
  function first(inp, add) {
    const { n, kids, pause } = inp, M = crawl(n, kids, pause, false), U = crawl(n, kids, pause, true), W = crawl(n, 1, pause, true), N = sum(n), st = (k, x) => ({ kids: k, ...x });
    const end = (R, k, on, count) => ({ ...st(k, R.out[R.T - 1]), t: R.T, got: [], who: [], head: null, over: true, bars: bars(inp, on, count) });
    add(SEED, st(kids, M.start), "Three children collect the old stories of their village for a book. Telling one takes ten minutes and a lot of breath, so after each story the teller gets a break of 20 minutes.", `Three fetchers crawl four hosts. A visit takes one tick, and after it that host rests for ${co("PAUSE")} = 2 ticks: that's politeness, because requests without a pause can be too much for a small site.`);
    add(tickLines(M.out[0]), st(kids, M.out[0]), "There was only one line on the list, so only Ivy could go: Olga told her about the flood. That leads to three more stories of Olga's, and then to Karl's fire. All four are on the list now.", `${co("a.com/1")} links to three more pages of its own site, and then to ${co("b.org/1")}. That's normal, because a page often has links to the rest of its site.`);
    add(tickLines(M.out[1]), st(kids, M.out[1]), "Nobody can go anywhere. The top line is Olga's and she's on her break, so all three children sit and wait, although Karl is at home and has time.", `${co("now")} is ${co(list(M.out[1].now))}, because ${co("a.com/2")} is at the head of the queue and a.com rests until tick 3. b.org is free, but ${co("next_url")} never looks behind the head.`,
      { q: { e: "10:10. Olga is on her break. The list says Olga, Olga, Olga, Karl, and the rule is: always the top line first. How many of the three children can hear a story now?", c: `Tick 1. a.com rests until tick 3. The queue is a.com/2, a.com/3, a.com/4, b.org/1. How many of the three fetchers get a URL?` }, opts: [{ e: "None of them", c: "None of them" }, { e: "One: somebody goes to Karl", c: "One: it takes b.org/1" }, { e: "All three", c: "All three" }], a: 0,
        why: { e: "The top line decides, and it's Olga's. Karl has time, but his line is at the bottom, and nobody has got that far.", c: `Only the head of the queue counts, and its host must rest. The free host is three places behind it.` } });
    add(tickLines(M.out[3]), st(kids, M.out[3]), "At 10:30 Olga's break is over and Raj hears about the bear. The next line is hers again, so the other two go on waiting.", `Tick 3: ${co("now")} is ${co(list(M.out[3].now))}. After ${co("a.com/2")} the head is ${co("a.com/3")}, the same host again, so the other two fetchers get None.`);
    add(tickLines(M.out[9]), st(kids, M.out[9]), "Olga's last story comes at 11:30, and only now is Karl's line at the top. He has had time since ten o'clock, but nobody came.", `Tick 9: ${co("now")} is ${co(list(M.out[9].now))}. b.org has been free the whole time, but its first page only gets its turn when no URL of a.com is in front of it any more.`);
    add(DONE, end(M, kids, "one", 1), `At ${clock(M.T)} all ${num(N)} stories are in the book. It took ${dur(M.T)}, and for most of that time all three children sat waiting for one person's break.`, `${M.T} ticks for ${N} pages. In ${M.out.filter(x => !x.got.length).length} of them every fetcher got None, because the host at the head of the queue had to rest.`);
    add([...SEED, ...tickLines(U.out[0])], st(kids, U.out[0]), "Back to 10:00, but now each person has a list of their own. A child with nothing to do takes the top line of somebody who isn't on a break. So Ivy begins with Olga's flood again.", `The same crawl from the start, now with ${co("PER_HOST")} = True: there's a queue for each host. ${co("next_url")} looks at the head of every queue and takes the first one whose host is free.`);
    add(tickLines(U.out[1]), st(kids, U.out[1]), "Olga is on her break, but that stops nobody from going to Karl: Raj is with him. The bear isn't written down again, because it's on a list already.", `Tick 1: a.com rests, but the queue of b.org has a head of its own. The link to ${co("a.com/2")} is dropped: it went into ${co("seen")} when it joined its queue.`,
      { q: { e: "10:10. Raj hears about Karl's fire. Karl says: \"Ask Olga about the bear!\" That's on Olga's list, but nobody has heard it yet. What do they do?", c: `${co("b.org/1")} links to ${co("a.com/2")}. That URL is waiting in a queue, but it hasn't been fetched yet. What does ${co("add")} do?` }, opts: [{ e: "Write it down again: nobody has heard it", c: "Adds it: it hasn't been fetched" }, { e: "Leave it: it's written down already", c: "Nothing: it's in seen already" }, { e: "Put it on Karl's list", c: "Adds it to the queue of b.org" }], a: 1,
        why: { e: "What's on a list will be told. Written down twice, it would be told twice, and that costs Olga time and another break.", c: "A URL counts as seen as soon as it joins a queue. If it only counted after the fetch, it could join twice and be fetched twice." } });
    add(tickLines(U.out[2]), st(kids, U.out[2]), "At 10:20 Lee is with Rosa. Olga and Karl are both on a break, but there's still somebody to visit.", `Tick 2: a.com and b.org must rest, and ${co("next_url")} finds ${co("c.net/1")} at the head of the third queue.`);
    add(tickLines(U.out[3]), st(kids, U.out[3]), "At 10:30 Olga is back, and Theo has time too, so two children hear a story at the same moment. Olga's break cost nothing, because Karl and Rosa filled it.", `Tick 3: ${co("now")} is ${co(list(U.out[3].now))}. The pause of a.com was filled with b.org and c.net, so it cost nothing.`);
    add(tickLines(U.out[7]), st(kids, U.out[7]), "It goes on like that: until 11:10 somebody begins a story every ten minutes. Now only Olga has a line left, and she rests until 11:30.", `It goes on like that: in each of the ticks 4 to 7 at least one fetcher gets a URL. Now only the queue of a.com has one left, and a.com rests until tick 9.`);
    add([...tickLines(U.out[9]), ...DONE], end(U, kids, "each", 2), `Olga's last story begins at 11:30, and at ${clock(U.T)} the book is full: ${dur(U.T)} instead of ${dur(M.T)}. And nobody's break was any shorter.`, `${U.T} ticks instead of ${M.T}, and just as polite: each host still rests for 2 ticks after each visit. Here the host with the most pages decides when it's over.`);
    add(DONE, end(W, 1, "other"), `Ivy alone needs ${dur(W.T)}, much less than three children with the long list: while one person rests, she's with the next.`, `One fetcher needs ${W.T} ticks with a queue per host, and three needed ${M.T} with one queue. More fetchers don't help while the free hosts are stuck behind the head.`,
      { q: { e: `What if only Ivy had time that day, with a list for each person? Three children needed ${dur(U.T)}. How long would she need alone?`, c: `The same hosts with a queue for each, but only one fetcher. Three fetchers needed ${U.T} ticks. How many does one need?` }, opts: [{ e: `${dur(3 * U.T)}: three times as long`, c: `${3 * U.T}: three times as many` }, { e: `About ${dur(W.T)}: only a little longer`, c: `About ${W.T}: only a few more` }, { e: `${dur(M.T)}, as with the long list`, c: `${M.T}, as many as with one queue` }], a: 1,
        why: { e: "With a list for each there was hardly ever work for more than one child. The breaks decide how long it takes, much more than the number of children.", c: "Most of the time only one host was free, so the other two fetchers were idle. The pauses set the speed, much more than the number of fetchers." } });
    return [M.log, U.log, W.log];
  }

  // the question before the second visit: who can be visited now?
  function next(x, kids) {
    const all = x.got.concat(x.before), L = [...new Set(all.map(u => u[0]))].sort(), rest = L.filter(p => x.free[p] > x.t && !x.got.some(u => u[0] === p)), W = ["None", "One", "Two", "Three", "Four"], g = x.got.length, B = all.slice(0, 5), more = all.length > 5;
    return { q: { e: `${clock(x.t)}. ${x.each ? `${and(L.map(p => WHO[p]))} ${L.length > 1 ? "have" : "has"} stories left` : `The list says ${B.map(u => WHO[u[0]]).join(", ")}${more ? " and so on" : ""}`}, and ${rest.length ? `${and(rest.map(p => WHO[p]))} ${rest.length > 1 ? "are" : "is"} on a break` : "nobody is on a break"}. How many of the ${num(kids)} children can hear a story now?`,
      c: `Tick ${x.t}. ${x.each ? `${and(L.map(p => HOST[p]))} ${L.length > 1 ? "have" : "has"} URLs left` : `The queue holds ${B.map(u => HOST[u[0]]).join(", ")}${more ? " and so on" : ""}`}, and ${rest.length ? `${and(rest.map(p => HOST[p]))} must rest` : "no host must rest"}. How many of the ${num(kids)} fetchers get a URL?` },
      opts: W.slice(0, kids + 1), a: g, why: x.each ? { e: "Each person has a list, so a child can go to anybody who has a story left and isn't on a break. But each person tells only one story at a time.", c: "Each host has a queue, so a fetcher can take a URL from any host that isn't resting. But each host gets only one visit at a time." } : { e: "Always the top line comes next. If that person is on a break, nobody looks further down the list.", c: "Always the head of the queue comes next. If that host must rest, nothing behind it is looked at." } };
  }

  // one morning with the learner's own village
  function own(inp, add) {
    const { n, kids, pause } = inp, each = inp.each === "each", R = crawl(n, kids, pause, each), N = sum(n), T = R.T, st = x => ({ kids, ...x }), many = kids > 1;
    add(SEED, st(R.start), each ? `Each person has a list of their own. Telling a story takes ten minutes, and then that person has a break of ${pause * 10} minutes. A child with nothing to do takes the top line of somebody who isn't resting. No story is written down twice.` : `There's one long list, and always the top line comes next. Telling a story takes ten minutes, and then that person has a break of ${pause * 10} minutes. Nobody visits them before it's over.`, `${co("PER_HOST")} is ${each ? "True: there's a queue for each host" : "False: there's one queue for all hosts"}. After each visit that host rests for ${ticks(pause)}.`);
    // the first ticks one by one (of several empty ones in a row only the first), the rest in one step
    const show = R.out.filter((x, i) => x.got.length || i && R.out[i - 1].got.length), few = show.slice(0, show.length > 8 ? 6 : 8), last = R.out[T - 1];
    few.forEach((x, i) => { const S = say(x, kids); add(tickLines(x), st(x), S.e, S.c, i === 1 && many ? next(x, kids) : null); });
    if (few.length < show.length) {
      const a = few[few.length - 1].t + 1, X = R.out.slice(a), m = sum(X.map(x => x.got.length)), gaps = X.filter(x => !x.got.length).length;
      add(tickLines(last), st(last), `From ${clock(a)} to ${clock(T)} ${many ? "they hear" : "Ivy hears"} the other ${num(m)} stories. ${gaps ? `For ${dur(gaps)} of that time nobody can go anywhere${each ? "" : ", because the person at the top of the list is on a break"}` : "There's somebody to visit all the time"}.`, `Ticks ${a} to ${T - 1} fetch the other ${m} pages. ${gaps ? `In ${gaps} of them ${many ? "every fetcher" : "the fetcher"} gets None${each ? "" : ", because the host at the head of the queue must rest"}` : "There's a free host in each of them"}.`);
    }
    const A = time(n, kids, pause, false), B = time(n, kids, pause, true), big = Math.max(...n), top = n.indexOf(big), crit = last.got.map(u => u[0]).sort((p, q) => n[q] - n[p])[0], more = kids < 4 && time(n, kids + 1, pause, each) < T;
    const held = each && !more && R.out.some(x => x.before.some(u => x.free[u[0]] <= x.t));
    const same = big === 1 ? ["with one story each, nobody has to be visited twice", "no host has to be visited twice"] : [`${WHO[top]} needs the longest, and those in front of ${HER[top]} know only one story each`, `${HOST[top]} needs the longest, and the hosts in front of it have only one page each`];
    const e = `After ${dur(T)} all ${num(N)} stories are in the book` + (A === B ? `. ${each ? "One long list would be" : "A list for each person would be"} just as quick here: ${same[0]}.` : each ? `; with one long list it would take ${dur(A)}. ${more ? "A second child would help: now and then two people have time at once." : n[crit] > 1 ? `More children wouldn't help: ${WHO[crit]} has ${num(n[crit])} stories and needs a break after each.` : `More children wouldn't help: only ${WHO[crit - 1]} can tell them about ${WHO[crit]}.`}` : `. With a list for each person it would take ${dur(B)}, because then nobody waits behind somebody else's break.`);
    const c = `${ticks(T)} for ${N} pages` + (A === B ? `. ${each ? "One queue" : "A queue per host"} would be just as quick here: ${same[1]}.` : each ? `; with one queue it would take ${A}. ${more ? "A second fetcher would help: now and then two hosts are free at once." : n[crit] > 1 ? `More fetchers wouldn't help: ${HOST[crit]} has ${n[crit]} pages and must rest after each.` : `More fetchers wouldn't help: only ${HOST[crit - 1]} has a link to ${HOST[crit]}.`}` : `. With a queue per host it would take ${B}, because then no host waits behind the pause of another.`);
    const Q = kids > 3 ? { q: { e: "They're nearly done. Would three children have needed longer than four?", c: "Nearly done. Would three fetchers have needed longer than four?" }, opts: ["Yes", "No, just as long"], a: 1, why: { e: "At every moment at least two of the four sat and waited. It's the breaks that take the time.", c: "In every tick at least two of the four fetchers got None. It's the pauses that take the time." } }
      : { q: { e: `${many ? "They're" : "She's"} nearly done. Would it have gone quicker with ${num(kids + 1)} children?`, c: `Nearly done. Would ${num(kids + 1)} fetchers have been quicker?` }, opts: ["Yes", "No, just as long"], a: more ? 0 : 1, why: more ? each ? { e: "Now and then two people had time at once, and Ivy can't be in two places. Then a second child helps.", c: "Now and then two hosts were free at once, and there was only one fetcher. Then a second one helps." } : { e: "Now and then the next line was of somebody who had time, but Ivy was still busy. Then a second child helps.", c: "Now and then the host at the head of the queue was free, but the only fetcher was busy. Then a second one helps." }
        : held ? { e: `Now and then somebody had to wait for Ivy, but never ${WHO[crit]}, and ${SHE[crit]} takes the longest.`, c: `Now and then a free host had to wait for the fetcher, but never ${HOST[crit]}, and that one takes the longest.` } : each ? { e: "Whenever somebody could be visited, a child was free to go. It's the breaks that take the time.", c: "Whenever a host was free, a fetcher was free too. It's the pauses that take the time." } : { e: "Whenever the person at the top of the list had time, a child was free to go. It's the breaks that take the time.", c: "Whenever the host at the head of the queue was free, a fetcher was free too. It's the pauses that take the time." } };
    add(DONE, { ...st(last), t: T, got: [], who: [], head: null, over: true, bars: bars(inp, inp.each) }, e, c, Q);
    return R.log;
  }

  PLAY({
    id: "hld.crawler",
    name: { e: "Olga needs a break. Must everybody wait?", c: "A polite crawler: one queue, or one per host?" },
    aim: { e: "Find out how many can work at once although each person needs a break.", c: "Find out how a crawler stays quick although each host needs a pause." },
    link: { e: "The people are websites, their stories are pages, the children are the crawler's workers. A list for each person is a queue per host, the break is politeness.", c: "The crawler keeps the URLs it still has to fetch in one queue per host. A host that was visited rests for PAUSE ticks, and seen keeps any page from being fetched twice." },
    story: { e: "Three children collect the old stories of a village. Each story leads to others: \"Ask Karl about the fire!\"", c: "Each page links to more pages. Between two visits to the same host a crawler has to pause: that's politeness." },
    task: { e: "Find out how long the children need, and who they visit during a break.", c: "Find out how many ticks the crawl takes, and what fetchers do during a pause." },
    press: { e: "Press a person, and they know one more story. After five it starts again at one.", c: "Press a host, and it has one more page. After five it starts again at one." },
    watch: { e: "How many children sit and wait, and who would have time for them at that moment.", c: "How many fetchers are idle, and which hosts are free at that moment." },
    got: { e: "One person's break needn't stop anybody. With one long list, everybody waits behind the person at the top. With a list for each, one person's break is time for the others, and it's just as polite.", c: "One host's pause needn't stop the others. With one queue, all fetchers wait behind the host at its head. With a queue per host, they go to one that has rested, and are just as polite." },
    quiz: { q: { e: "Only Olga's stories are left: 30, and she can tell one every half hour. Ten children come to help. How long does it take?", c: "1,000 URLs are left, all on one host that allows one request per second. You have 100 fetchers. How long does it take?" },
      opts: [{ e: "About 15 hours", c: "About 1,000 seconds" }, { e: "About an hour and a half", c: "About 10 seconds" }, { e: "About 3 hours", c: "About 100 seconds" }], a: 0,
      why: { e: "There's only one Olga, and she needs her breaks. More children only help when more people have time.", c: "Politeness counts for each host, so this one gives one page per second. More fetchers only help when there are more hosts." } },
    start: { each: "each", kids: 3, pause: 2, n: N0, first: false },
    turn: { inp: { each: "one", kids: 3, pause: 2, n: N0, first: false }, e: "The same stories, but now all of them stand on one long list. What do the children do during Olga's break?", c: "The same pages, but now with one queue for all hosts. What do the fetchers do while a.com rests?" },
    inputs: [
      { k: "each", n: { e: "Lists", c: "PER_HOST" }, t: "pick", opts: [["one", { e: "One long list", c: "False" }], ["each", { e: "One for each person", c: "True" }]] },
      { k: "kids", n: { e: "Children", c: "fetchers" }, t: "range", min: 1, max: 4 },
      { k: "pause", n: { e: "Break after a story", c: "PAUSE" }, t: "range", min: 1, max: 3, fmt: (v, code) => code ? ticks(v) : v * 10 + " min" },
      { k: "n", n: { e: "Stories of Olga, Karl, Rosa and Theo", c: "Pages of a.com, b.org, c.net and d.org" }, t: "list", max: 14 },
    ],
    fix(n) { n.first = false; return n; },
    check: ({ n }) => n.length !== 4 ? "Write four numbers, such as 4, 3, 2, 2." : n.some(x => !Number.isInteger(x) || x < 1 || x > 5) ? "Use whole numbers from 1 to 5." : "",
    tries: [
      { n: { e: "Both ways, one after the other", c: "Both ways, one after the other" }, inp: { each: "each", kids: 3, pause: 2, n: N0, first: true } },
      { n: { e: "The long list with a fourth child", c: "One queue, a fourth fetcher" }, inp: { each: "one", kids: 4, pause: 2, n: N0, first: false } },
      { n: { e: "Olga knows five, the others one", c: "One host with most of the pages" }, inp: { each: "each", kids: 3, pause: 2, n: [5, 1, 1, 1], first: false } },
    ],
    random: r => ({ each: r() < .65 ? "each" : "one", kids: 1 + Math.floor(r() * 4), pause: 1 + Math.floor(r() * 3), n: [0, 1, 2, 3].map(() => 1 + Math.floor(r() * 5)), first: false }),
    hint: { e: "Press a person on the last step, and see at once how the times change. Open <b>Details</b> to see who told a story when.", c: "Press a host on the last step, and see at once how the times change. Open <b>Details</b> to see which host was visited when." },
    code: ({ each, pause, first }) => `PER_HOST = ${first ? "False  # the second time: True" : each === "each" ? "True  # False: one queue for all hosts" : "False  # True: one queue for each host"}
PAUSE = ${pause}  # ticks of rest after each visit
queues, seen, free_at = {}, set(), {}

def add(url):
    if url not in seen:
        seen.add(url)
        key = host(url) if PER_HOST else "all"
        queues.setdefault(key, deque()).append(url)

def next_url(t):  # looks at the head of each queue only
    for q in queues.values():
        if q and free_at.get(host(q[0]), 0) <= t:
            free_at[host(q[0])] = t + 1 + PAUSE
            return q.popleft()

def crawl(seed, fetchers):
    add(seed)
    t, log = 0, []
    while any(queues.values()):
        now = [next_url(t) for _ in range(fetchers)]
        log.append(now)
        for url in now:
            for link in fetch(url):  # None has no links
                add(link)
        t += 1
    return log`,
    run: (inp, add) => inp.first ? first(inp, add) : own(inp, add),
    tap(k, s, inp) { const p = +k.slice(1); inp.n = inp.n.map((x, i) => i === p ? x % 5 + 1 : x); inp.first = false; return { inp }; },
    draw(s, { inp, code: C }) {
      const { n } = inp, N = sum(n), all = !s.each, R = all ? crawl(n, s.kids, inp.pause, false).out : null;
      const rows = all ? Math.max(3, ...R.map(x => x.lists[0][1].length)) : Math.max(inp.first ? 3 : 2, Math.max(...n) - 1), waits = new Set(s.lists.flatMap(q => q[1]).map(u => u[0])), who = s.got.map(u => u[0]), Y = i => 118 + i * 37, H = s.over ? 82 : all ? Y(rows - 1) + 26 : Y(rows) + 22;
      const people = WHO.map((w, p) => {
        const j = who.indexOf(p), u = s.got[j], rest = s.free[p] > s.t && !s.over, done = s.told[p] === n[p];
        const sub = u ? C ? "fetching /" + (u[1] + 1) : TALE[p][u[1]] : done ? C ? `${n[p]} ${n[p] > 1 ? "pages" : "page"}` : `${n[p]} ${n[p] > 1 ? "stories" : "story"}` : rest ? C ? `rests to ${s.free[p]}` : `rests to ${clock(s.free[p])}` : waits.has(p) ? C ? "free" : "has time" : "";
        return { k: "p" + p, x: X[p], y: PY, pic: C ? "server" : FACE[p], pw: 40, v: C ? HOST[p] : w, sub, cls: u ? "on" : done ? "seen" : rest ? "wait" : "", tap: "p" + p, lbl: `${C ? HOST[p] : w}${sub ? ", " + sub : ""}. ${C ? `${n[p]} ${n[p] > 1 ? "pages" : "page"}. Press for one more` : `Knows ${n[p]} ${n[p] > 1 ? "stories" : "story"}. Press for one more`}` };
      });
      const cards = s.over ? [] : s.lists.flatMap(([, q]) => q.map((u, i) => ({ k: "u" + url(u), box: true, bw: all ? 106 : 80, x: all ? 63 : X[u[0]], y: Y(i), v: C ? all ? url(u) : "/" + (u[1] + 1) : all ? `${WHO[u[0]]}: ${TALE[u[0]][u[1]]}` : TALE[u[0]][u[1]], cls: all && !i && s.head ? "bad" : "" })));
      // the children: next to the person they listen to, or on the bench (beside the long list, or under the short ones)
      const kids = KID.slice(0, s.kids).map((_, i) => i), goes = C ? s.got.map((_, j) => j) : s.who, idle = kids.filter(i => !goes.includes(i)), by = all ? Y(0) : Y(rows), hd = s.head && s.head[0];
      const tokens = s.over ? [] : kids.map(i => { const j = goes.indexOf(i), v = C ? "f" + (i + 1) : KID[i], me = { k: "c" + i, pic: C ? "robot" : "child", pw: 27, v }; return j >= 0 ? { ...me, x: X[who[j]] + (who[j] === 3 ? -36 : 36), y: PY + 7 } : all ? { ...me, x: 152 + idle.indexOf(i) * 56, y: by + 42, lab: "right" } : { ...me, x: 124 + idle.indexOf(i) * 60, y: by, lab: "right" }; });
      const bench = s.over || !idle.length ? [] : [{ k: "bench", x: all ? 152 : 22, y: by, pic: "hourglass", pw: 27, lab: "right", v: all && s.head ? C ? `waiting for ${HOST[hd]}` : `waiting for ${WHO[hd]}` : C ? "idle" : "waiting", sub: all && s.head ? C ? `until tick ${s.free[hd]}` : `until ${clock(s.free[hd])}` : "" }];
      const cap = C ? `Tick ${s.t}, ${all ? "one queue" : "a queue per host"}. ${sum(s.told)} of ${N} pages` : `${clock(s.t)}, ${all ? "one long list" : "a list for each person"}. ${sum(s.told)} of ${N} stories`;
      return [
        { t: "graph", k: "village", can: C ? "Press a host for one more page" : "Press a person for one more story", h: H, mw: 480, cap, alt: C ? "Four hosts, their queues and the fetchers" : "Four people of the village, the lists with their stories and the children", nodes: [...people, ...cards, ...tokens, ...bench], edges: [] },
        s.bars ? { t: "bars", k: "times", cap: C ? `Ticks for all ${N} pages` : `Time for all ${N} stories`, max: Math.max(...bars(inp).map(b => b.v)), items: s.bars.map((b, i) => ({ k: "b" + i, n: C ? b.c : b.e, v: b.v, show: C ? ticks(b.v) : short(b.v), cls: b.on ? "on" : "" })) } : null,
        lanes(s, inp, C),
      ];
    },
    goals: [
      { n: { e: "Find a village with 8 stories or more where one long list is just as quick as a list for each", c: "Find hosts with 8 pages or more where one queue is just as quick as one per host" }, hint: { e: "With one long list, others wait behind the top line. When is nobody waiting behind it?", c: "With one queue, others wait behind its head. When is nobody waiting behind it?" }, how: { e: "Only Theo, the last one, knows more than one story. Nobody stands behind his lines on the long list, so it costs no extra time.", c: "Only the last host has more than one page. No other host is behind its URLs in the queue, so one queue costs no extra time." }, ok: x => x.end && !x.inp.first && sum(x.inp.n) >= 8 && time(x.inp.n, x.inp.kids, x.inp.pause, false) === time(x.inp.n, x.inp.kids, x.inp.pause, true), by: { inp: { each: "each", kids: 3, pause: 2, n: [1, 1, 1, 5], first: false } } },
      { n: { e: "Ivy goes alone, with breaks of 20 minutes. Find 12 stories or more so that she never has to wait", c: "One fetcher, PAUSE = 2: find 12 pages or more so that it's never idle" }, hint: { e: "After each story, two other people must have time. So nobody may know too many more than the others.", c: "After each page, two other hosts must be free. So no host may have too many more than the others." }, how: { e: "Olga and Karl know 4 stories each, Rosa 3 and Theo 1. While one of them rests, Ivy is always with another, so she never waits.", c: "Two hosts have 4 pages, the others 3 and 1. While one rests, the fetcher is always with another, so it's never idle." }, ok: x => x.end && !x.inp.first && x.inp.kids === 1 && x.inp.pause === 2 && x.inp.each === "each" && sum(x.inp.n) >= 12 && x.result.length === sum(x.inp.n), by: { inp: { each: "each", kids: 1, pause: 2, n: [4, 4, 3, 1], first: false } } },
      { n: { e: "Share out 11 stories so that three children are done by 11:30, with breaks of 20 minutes", c: "Spread 11 pages so that 3 fetchers need only 9 ticks, with PAUSE = 2" }, hint: { e: "Whoever knows the most stories decides how long it takes. How low can that number be?", c: "The host with the most pages decides how long it takes. How low can that number be?" }, how: { e: "Nobody knows more than 3 stories now, so nobody needs more than two breaks. The children are done at 11:30, not at 11:40.", c: "No host has more than 3 pages now, so none needs more than two pauses. The crawl takes 9 ticks, not 10." }, ok: x => x.end && !x.inp.first && x.inp.kids === 3 && x.inp.pause === 2 && x.inp.each === "each" && sum(x.inp.n) === 11 && x.result.length <= 9, by: { inp: { each: "each", kids: 3, pause: 2, n: [3, 3, 3, 2], first: false } } },
    ],
    think: ["Don't ask \"what's next on the list?\" but \"<b>who may be visited now?</b>\" A queue for each host answers that at once.", "Know the limit. With 1,000 hosts and one visit a second to each, you get at most 1,000 pages a second. Below that, more fetchers help. At the limit, only more hosts do.", "Count a URL as seen when it joins a queue, not when it's fetched. Otherwise two pages can both add it in the meantime.", "Couldn't you skip the lines of a host that is resting? That's what the queues are for. In one long list you might have to read past a million lines of the same site each time."],
    life: ["While the dough rests, you cut the vegetables. A break for one thing is time for another.", "At a market with one queue for cheese, fish and bread, one long cheese order holds up everybody. With a queue for each, it only holds up those who want cheese.", "On a road with one lane, a car that waits to turn holds up all the cars behind it. That's why there are lanes for turning."],
    map: [["A person in the village", "A host, one website"], ["A story", "A page with its URL"], ["\"Ask Karl about the fire!\"", "A link on the page"], ["A child", "A fetcher"], ["The break after each story", "Politeness: <code>PAUSE</code> and <code>free_at</code>"], ["One long list", "The frontier as one queue for all hosts"], ["A list for each person", "The frontier with a queue per host: <code>queues</code>"], ["It's written down already", "The URL is in <code>seen</code>"]],
    limit: "With four people and a list for each, a third child never helps. A real crawler knows millions of hosts, so some of them have always rested, and then more fetchers do help. It also reads each site's robots.txt, puts important pages first, and stops after a number of pages per host, because some sites never end. The times are invented.",
    pre: `from collections import deque
def host(url): return url.split("/")[0]
def fetch(url): return WEB.get(url, [])`,
    py: inp => `global_web = ${JSON.stringify(Object.fromEntries(inp.n.flatMap((k, p) => Array.from({ length: k }, (_, i) => [url([p, i]), links(inp.n, [p, i]).map(url)]))))}
WEB = global_web
out = []
for per_host, fetchers in ${inp.first ? "[(False, 3), (True, 3), (True, 1)]" : `[(${inp.each === "each" ? "True" : "False"}, ${inp.kids})]`}:
    PER_HOST = per_host
    queues.clear(); seen.clear(); free_at.clear()
    out.append(crawl("a.com/1", fetchers))
RESULT = ${inp.first ? "out" : "out[0]"}`,
  });

  // who was visited when: one lane for each person
  function lanes(s, inp, C) {
    const kids = s.kids, R = crawl(inp.n, kids, inp.pause, s.each), to = s.over ? R.T : s.t + 1, L = WHO.map((w, p) => ({ n: C ? HOST[p] : w, bars: R.out.slice(0, to).flatMap(x => x.got.filter(u => u[0] === p).flatMap(u => [{ a: x.t, b: x.t + 1, v: u[1] + 1, cls: "on", k: "v" + u[1] }, ...(u[1] + 1 < inp.n[p] ? [{ a: x.t + 1, b: x.t + 1 + inp.pause, cls: "dim", k: "r" + u[1] }] : [])])) }));
    return { t: "time", k: "lanes", more: true, cap: C ? "Visits, with the page number, and pauses (dashed)" : "Stories, with their number, and breaks (dashed)", max: R.T, lanes: L, now: s.over ? null : s.t };
  }
})();
// ==== hld.typeahead ====
{
// Autocomplete: a trie finds the prefix, but who ranks what lies below it, and when? At every keystroke, or once at night, with the best K kept at every node. And what a list from last night can't know.
(() => {
  const WORDS = { car: 90, cat: 48, cap: 7, cup: 75, cut: 22, cow: 36, cod: 13 }, KEYS = Object.keys(WORDS), FORKS = ["c", "ca", "cu", "co"], ADD = 20;
  const PLACE = { car: "castle", cat: "cave", cap: "barn", cup: "lake", cut: "bridge", cow: "hut", cod: "well" }, IN = { car: "in the castle", cat: "in the cave", cap: "in the barn", cup: "at the lake", cut: "under the bridge", cow: "in the hut", cod: "at the well" };
  const FORK = { c: "car park", ca: "hill", cu: "river", co: "wood" }, AT = { c: "at the car park", ca: "on the hill", cu: "at the river", co: "in the wood" };
  const PIC = { car: "castle", cat: "cave", cap: "barn", cup: "lake", cut: "bridge", cow: "house", cod: "well", c: "car", ca: "mountain", cu: "water", co: "tree" };
  const XY = { c: [48, 200], ca: [160, 58], cu: [160, 161], co: [160, 245], car: [262, 20], cat: [262, 58], cap: [262, 96], cup: [262, 142], cut: [262, 180], cow: [262, 226], cod: [262, 264] };
  const co = t => `<code>${t}</code>`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], many = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`, up = t => t[0].toUpperCase() + t.slice(1);
  const NUM = ["no", "one", "two", "three", "four", "five", "six", "seven"], places = L => and(L.map(w => PLACE[w])), words = L => and(L.map(w => `"${w}"`)), list = L => `[${L.map(w => `"${w}"`).join(", ")}]`, the = w => "the " + PLACE[w];
  const below = p => KEYS.filter(w => w.startsWith(p)), nodes = p => below(p).length + (p === "c" ? 4 : 1), home = w => w.slice(0, 2);
  const best = (n, p, k) => below(p).map(w => [n[w], w]).sort((a, b) => b[0] - a[0] || (a[1] < b[1] ? 1 : -1)).slice(0, k).map(x => x[1]);
  const all = (n, k) => Object.fromEntries(FORKS.map(p => [p, best(n, p, k)])), same = (a, b) => a.join() === b.join();
  const old = s => s.stored ? FORKS.filter(p => !same(s.top[p], best(s.n, p, s.k))) : [];
  const fav = k => k === 1 ? "the most visited place" : `the ${NUM[k]} most visited places`;

  const CODE = (k, line) => `K = ${k}
${line}

class Node:
    def __init__(self):
        self.kids, self.count, self.top = {}, 0, []

root = Node()

def log(query, times):  # somebody searched for it
    node = root
    for ch in query:
        node = node.kids.setdefault(ch, Node())
    node.count += times

def best_below(node, query):  # visits everything below
    found = [(node.count, query)] if node.count else []
    for ch, kid in node.kids.items():
        found += best_below(kid, query + ch)
    best = sorted(found, reverse=True)[:K]
    if STORED:
        node.top = best
    return best

def suggest(prefix):
    node = root
    for ch in prefix:
        node = node.kids.get(ch, Node())
    best = node.top if STORED else best_below(node, prefix)
    return [query for count, query in best]`;
  // lines of the program: a search is logged; one node is entered; it goes into a child; a node is finished; a suggestion
  const LOG = [11, 12, 13, 14], IN_ = [17, 18], KID = 19, END = [20, 21, 23], KEEP = [20, 21, 22, 23], ASK = [26, 27, 28, 29], OUT = 30;

  const still = s => Object.assign(s, { on: [], seen: [], ok: [], bad: [], way: [], msgs: [], show: null });
  // somebody asks at a fork: one look at the board, or a walk to every book behind it
  function ask(s, p) {
    const real = best(s.n, p, s.k), ans = s.stored ? s.top[p].slice() : real, books = s.stored ? 0 : below(p).length;
    if (s.stored) s.looks++; else s.wait += books;
    s.out.push([ans, s.stored ? 0 : nodes(p)]); s.at = p; s.ans = ans; s.real = real; s.books = books; s.right = same(ans, real);
    return { ans, real, books, right: s.right };
  }
  const visit = (s, w, n) => { s.n[w] += n; if (s.stored) s.fresh += n; };
  // the round at night: every book is read once, every board is written
  function round(s) { const was = s.stored ? s.top : null; s.stored = true; s.top = all(s.n, s.k); s.fresh = 0; s.night += KEYS.length; s.changed = was ? FORKS.filter(p => !same(was[p], s.top[p])) : FORKS.slice(); return s.changed; }

  // a question at a fork, as one step
  function askStep(s, p, add, q, tail) {
    still(s); const A = ask(s, p), n = below(p).length; s.show = "ask"; s.on = s.stored ? [] : [p]; if (s.stored) (A.right ? s.ok : s.bad).push(p); else { s.seen = below(p).filter(w => !A.ans.includes(w)); s.ok = A.ans.slice(); s.way = [...(p === "c" ? ["ca", "cu", "co"] : []), ...below(p)]; if (p === "c") s.on.push("ca", "cu", "co"); }
    const T = tail || {};
    if (s.stored) add([...ASK, OUT], s, T.e || (A.right ? `One look at the board ${AT[p]}: ${places(A.ans)}. ${s.fresh ? "People have been out since it was written, but the order is still the same." : "Nobody has to open a book for that."}` : `The board ${AT[p]} says ${places(A.ans)}. In the books it's ${places(A.real)} by now, but a board can't see that.`),
      T.c || (A.right ? `${co(`suggest("${p}")`)} walks ${p.length > 1 ? "two letters" : "one letter"} and returns the finished list. ${s.fresh ? "Some counts have changed since the rebuild, but the order is still right." : "Nothing below is visited."}` : `${co(`suggest("${p}")`)} returns ${co(list(A.ans))}, but ranking the counts now would give ${co(list(A.real))}. The list is as old as the last rebuild.`), q);
    else add([...ASK, ...IN_, KID, ...IN_, ...END, OUT], s, T.e || `No board, so somebody has to read ${n === 7 ? "all seven" : `the ${NUM[n]}`} books behind this fork. Now they know: ${places(A.ans)}, and that's right today.`,
      T.c || `Nothing is stored, so ${co("best_below")} visits ${nodes(p)} nodes for this one answer: ${co(list(A.ans))}. It's right, because it reads today's counts.`, q);
    return A;
  }
  // people go to a place
  function visitStep(s, w, n, add, tail) {
    still(s); visit(s, w, n); s.show = "go"; s.on = [w]; s.way = [w]; s.msgs = [{ k: "v" + s.k2++, a: home(w), b: w, v: "+" + n, stop: .5 }]; const O = old(s), T = tail || {};
    add(LOG, s, T.e || `${n} more people go to ${the(w)}, so ${s.n[w]} have signed the book there. ${!s.stored ? "There are no boards, so whoever asks next will read that number." : O.length ? `Now the ${O.length > 1 ? "boards" : "board"} ${and(O.map(p => AT[p]))} ${O.length > 1 ? "are" : "is"} out of date.` : "What the boards say is still right."}`,
      T.c || `${co(`log("${w}", ${n})`)}: its ${co("count")} is ${s.n[w]} now. ${!s.stored ? "Nothing is stored, so the next search will read it." : O.length ? `The ${O.length > 1 ? "lists" : "list"} of ${words(O)} ${O.length > 1 ? "are" : "is"} out of date now: ${co("log")} doesn't touch them.` : "All stored lists are still right."}`);
  }
  function nightStep(s, add, q, tail) {
    const had = s.stored; still(s); const C = round(s), T = tail || {}; s.show = "night"; s.seen = KEYS.slice(); s.on = C.slice(); s.way = ["ca", "cu", "co", ...KEYS]; s.msgs = [{ k: "m" + s.k2++, a: "co", b: "c", v: "Mara", stop: .5 }];
    add([...IN_, KID, ...IN_, KID, ...IN_, KID, ...IN_, ...KEEP], s, T.e || (!had ? `Mara reads all seven books once and hangs a board at every fork. From now on, one look is enough.` : `Mara reads all seven books and writes new boards. ${C.length ? `${up(AT[C[0]])} the board now says ${places(s.top[C[0]])}${C[1] ? `, and ${AT[C[1]]} ${places(s.top[C[1]])}` : ""}.` : "But they say the same as before: the most visited places haven't changed."}`),
      T.c || `${co('best_below(root, "")')} visits every node once and keeps a list at each. ${!had ? `${co("STORED")} is True from now on.` : C.length ? `New ${C.length > 1 ? "lists" : "list"}: ${C.map(p => `${co(`"${p}"`)} ${co(list(s.top[p]))}`).join(", ")}.` : "The lists come out the same as before."}`, q);
    return C;
  }

  // the whole story: no boards, the first round at night, one look, then something new happens
  function first(s, inp, add) {
    const N = s.n, w = inp.place, n = inp.people;
    still(s); s.show = "start";
    add(LOG, s, "All walks start at the car park, and every path ends at a place with a visitors' book. The numbers show how many people have signed it.", `This is a trie: each node adds one letter to the prefix. The number behind a word is its ${co("count")}: how often people have searched for it.`);
    still(s); s.show = "walk"; s.at = "c"; s.books = 3; s.calls = 5; s.on = ["c", "ca", "car", "cat", "cap"]; s.way = ["ca", "car", "cat", "cap"]; s.msgs = [{ k: "f" + s.k2++, a: "c", b: "ca", v: "family", stop: .5 }];
    add([...ASK, ...IN_, KID, ...IN_, KID, ...IN_, ...END], s, `There are no boards, so somebody has to walk to the books. On the hill the castle leads with ${N.car}, but the river and the wood could still have more.`, `The trie finds ${co('"c"')} in one step, but it doesn't know which words below are popular, so ${co("best_below")} has to visit them all. Under ${co('"ca"')}, car leads with ${N.car}.`,
      { q: { e: "A family at the car park asks: which two places do most people go to from here? How many of the seven books must they read?", c: `Nothing is stored yet. ${co('suggest("c")')} needs the best 2 of the 7 words below. How many counts must it read?` }, opts: [{ e: "2: only the favourites", c: "2: only the best ones" }, { e: "3: one for each path", c: "3: one for each branch" }, "7: all of them"], a: 2,
        why: { e: "Any book could have the highest number. You only know that it hasn't when you've opened it.", c: "Any word below could be the best one. You only know that it isn't when you've read its count." } });
    still(s); const A = ask(s, "c"); s.show = "ask"; s.on = ["c", "cu", "co"]; s.ok = A.ans.slice(); s.seen = ["ca", ...KEYS.filter(x => !A.ans.includes(x))]; s.way = ["cu", "co", "cup", "cut", "cow", "cod"];
    add([KID, ...IN_, KID, ...IN_, ...END, OUT], s, `The river has ${N.cup} and ${N.cut}, the wood ${N.cow} and ${N.cod}, so now they know: ${places(A.ans)}. That was a walk to seven books, and the next family will ask the same.`, `After ${nodes("c")} nodes it's certain: ${co(list(A.ans))}. The shortest prefix has the most below it, and it's the one that everybody types first.`);
    // the first round, fork by fork
    still(s); s.stored = true; s.top = { ca: best(N, "ca", 2) }; s.show = "night"; s.night = 3; s.on = ["ca"]; s.seen = below("ca"); s.way = ["ca", ...below("ca")]; s.msgs = [{ k: "m" + s.k2++, a: "c", b: "ca", v: "Mara", stop: .5 }];
    add([...IN_, KID, ...IN_, KID, ...IN_, KID, ...IN_, ...KEEP], s, "Mara looks after the paths. At night she walks round once, reads the books and hangs a board with the answer at every fork. On the hill that's castle and cave: there's only room for two.", `Now ${co("STORED")} is True: ${co('best_below(root, "")')} runs once, before anybody types, and keeps its result at every node. For ${co('"ca"')} that's car and cat: K is 2, so cap isn't on the list.`);
    still(s); s.top.cu = best(N, "cu", 2); s.top.co = best(N, "co", 2); s.show = "night"; s.night = 7; s.on = ["cu", "co"]; s.seen = KEYS.slice(); s.way = ["cu", "co", "cup", "cut", "cow", "cod"]; s.msgs = [{ k: "m" + s.k2++, a: "c", b: "co", v: "Mara", stop: .5 }];
    add([KID, ...IN_, KID, ...IN_, ...KEEP, KID, ...IN_, KID, ...IN_, ...KEEP], s, "At the river she writes lake and bridge, in the wood hut and well. A board only names what lies behind it: whoever stands in the wood isn't on the way to the castle any more.", `${co('"cu"')} keeps cup and cut, ${co('"co"')} keeps cow and cod. A list only ranks what lies below its prefix: whoever has typed "co" can't be looking for "car" any more.`);
    still(s); s.top.c = best(N, "c", 2); s.show = "night"; s.on = ["c"]; s.way = ["ca", "cu", "co"]; s.seen = KEYS.slice(); s.msgs = [{ k: "m" + s.k2++, a: "ca", b: "c", v: "castle", vc: "car", stop: .5 }, { k: "m" + s.k2++, a: "cu", b: "c", v: "lake", vc: "cup", stop: .5 }];
    add(KEEP, s, "Of the six places on the three boards, castle and lake have the most people, so she writes these two. The cave isn't on this board, but walkers will find it on the next one.", `${co("found")} only gets the lists of the three children, not every word below them. The best two of these are car and cup.`,
      { q: { e: "Now the board at the car park. Which places does Mara still have to compare for it?", c: `Now the list for ${co('"c"')}. Which words does ${co("best_below")} still have to compare for it?` }, opts: [{ e: "Every place behind it", c: "Every word below it" }, { e: "Only those on the three boards", c: "Only those in its children's lists" }, { e: "Only those on the hill's board", c: `Only those in the list of "ca"` }], a: 1,
        why: { e: "Each place lies on one path only. If two places there have more people, it can't be among the two best of all. With a hundred places on each path, she would still compare only six.", c: "Each word is below one child only. If two words there have higher counts, it can't be among the best two here. With a hundred words under each child, it would still compare only six." } });
    askStep(s, "c", add, null, { e: "In the morning the next family needs one look at the board to know it: castle and lake. The walk was done before they came.", c: `This time ${co('suggest("c")')} walks one letter and returns the finished list. ${co("best_below")} did its work before anybody typed.` });
    askStep(s, "ca", add, null, { e: "On the hill they look again: castle and cave. At the car park the lake was ahead of the cave, but it isn't up this hill, so here it no longer counts.", c: `One more letter, another finished list: car and cat. For ${co('"c"')}, cup was ahead of cat (${N.cup} to ${N.cat}), but "cup" doesn't start with "ca".` });
    visitStep(s, w, n, add, { e: `Kittens in the barn! ${n} people go there today. With ${N.cap + n} in its book, it's now ahead of every other place.`, c: `A new hit: ${co(`log("${w}", ${n})`)}. Now ${co("count")} is ${N.cap + n} for "cap", more than for any other word.` });
    askStep(s, "c", add, { q: { e: "The next family asks at the car park. What does the board say?", c: `What does ${co('suggest("c")')} return now?` }, opts: [{ e: "barn, castle", c: list(["cap", "car"]) }, { e: "castle, lake", c: list(["car", "cup"]) }], a: 1,
      why: { e: "Mara wrote it last night, and nobody has touched it since. Reading a board is quick because nobody opens a book for it. That's also why it can be wrong.", c: `${co("log")} changed one ${co("count")}. The list in ${co("node.top")} was made before that, and nothing has made it again.` } },
      { e: "The board still says castle and lake. That's wrong today, but nobody at the car park can know that: the news is only in the book in the barn.", c: `It still returns ${co(list(["car", "cup"]))}. ${co("suggest")} is quick because it doesn't look at the counts, and that's why it can't see the new one.` });
    nightStep(s, add, askChange(s, w), { e: "Both boards on the way to the barn now say barn and castle. There's only room for two, so the lake and the cave had to go, although their numbers are the same as before.", c: `The lists of ${co('"c"')} and ${co('"ca"')} change, because "cap" starts with these: both have cap and car now. K is 2, so cup and cat had to go, although their counts are the same as before.` });
  }
  // how many boards will be different after the night? Asked before the round, for any input
  function askChange(s, w) {
    const h = home(w), now = all(s.n, s.k), C = FORKS.filter(p => !same(s.top[p], now[p])), a = C.length, way = `${AT.c} and ${AT[h]}`, own = C.includes(h);
    const e = a === 2 ? `Only the boards on the way to ${the(w)} count its visitors: ${way}. The other two have nothing new.` : `Only the boards on the way to ${the(w)} can change: ${way}. ${a ? own ? `${up(AT[h])} it moves up. ${up(AT.c)} other places still have more visitors.` : `${up(AT[h])} it keeps its place, but ${AT.c} it moves up.` : s.top.c.includes(w) ? "It was named on both already, and it keeps its place." : s.top[h].includes(w) ? `${up(AT[h])} it keeps its place, and ${AT.c} other places still have more visitors.` : "But other places still have more visitors."}`;
    const c = a === 2 ? `Only the lists of its own prefixes, "c" and "${h}", rank "${w}". The other two have nothing new.` : `Only the lists of its own prefixes, "c" and "${h}", can change. ${a ? own ? `It moves up in "${h}", but for "c" other words still have higher counts.` : `In "${h}" it keeps its place, but in "c" it moves up.` : s.top.c.includes(w) ? "It was in both already, and it keeps its place." : s.top[h].includes(w) ? `In "${h}" it keeps its place, and for "c" other words still have higher counts.` : "But other words still have higher counts."}`;
    return { q: { e: "At night Mara does her round again. How many of the four boards will say something new?", c: `${co('best_below(root, "")')} runs again. How many of the four lists in the picture will be different?` }, opts: ["None", "1", "2", "All 4"], a, why: { e, c } };
  }
  // the same day again, with another place, other numbers, or without boards
  function again(s, inp, add) {
    const w = inp.place, n = inp.people, N = s.n, k = s.k;
    if (s.stored) {
      s.top = all(N, k); s.night = 7; still(s); s.show = "start";
      add([...LOG, ...IN_, KID, ...IN_, KID, ...IN_, ...KEEP], s, `The boards are from last night, and each names ${fav(k)} behind it${k === 3 ? ", if there are so many" : ""}. So nobody has to walk to the books any more.`, `${co('best_below(root, "")')} ran last night with K = ${k}. Every node keeps its best ${k === 1 ? "word" : k + " words"}, so nothing below has to be visited.`);
    } else {
      still(s); s.show = "start";
      add(LOG, s, "Today there are no boards at the forks. Whoever asks has to walk to every book behind the place where they stand.", `${co("STORED")} is False: no list is kept. Every ${co("suggest")} has to visit everything below its prefix.`);
    }
    const before = askStep(s, "c", add).ans;
    if (!s.stored) askStep(s, "ca", add, { q: { e: "The family walks on to the hill and asks the same question there. Is that more or less work than at the car park?", c: `The next letter is typed: ${co('suggest("ca")')}. Is that more or less work than for ${co('"c"')}?` }, opts: [{ e: "Less: only the books on the hill", c: "Less: fewer words are below it" }, { e: "The same: all seven books", c: "The same: every word is visited" }, { e: "More: they are further away", c: "More: the prefix is longer" }], a: 0,
      why: { e: "The further they have walked, the fewer places are still possible. So without boards the first question is the longest walk, and everybody asks it.", c: "The longer the prefix, the fewer words are still possible. So without stored lists the first letter is the most work, and everybody types it." } },
      { e: `On the hill there are only three books to read, and the answer is ${places(best(N, "ca", k))}. Without boards, the first question is the longest walk, and it's the one that everybody asks.`, c: `${co("best_below")} visits ${nodes("ca")} nodes instead of ${nodes("c")}: ${co(list(best(N, "ca", k)))}. As long as nothing is stored, the first letter is the most work, and everybody types it.` });
    const m = N[w] + n, more = KEYS.filter(x => x !== w && N[x] > m).sort((a, b) => N[a] - N[b])[0], lead = !KEYS.some(x => N[x] > N[w]);
    visitStep(s, w, n, add, { e: `Kittens ${IN[w]}! ${n} people go there today, and now ${m} have signed the book. ${lead ? "It was the most visited place already." : more ? `${up(the(more))} still has more: ${N[more]}.` : "No other place has so many."}`, c: `A new hit: ${co(`log("${w}", ${n})`)}. Now its ${co("count")} is ${m}. ${lead ? "It was the most searched word already." : more ? `"${more}" still has more: ${N[more]}.` : "No other word has so many."}` });
    const now = best(s.n, "c", k), wrong = !same(before, now), Q = wrong ? { q: { e: "The next family asks at the car park. What do they find out?", c: `What does ${co('suggest("c")')} return now?` }, opts: [{ e: places(now), c: list(now) }, { e: places(before), c: list(before) }], a: s.stored ? 1 : 0,
      why: s.stored ? { e: "The board was written last night, and nobody has touched it since. Reading it is quick because nobody opens a book. That's also why it can be wrong.", c: `${co("log")} changed one ${co("count")}. The list in ${co("node.top")} was made before that, and nothing has made it again.` } : { e: "They walk to the books, and the books have today's numbers. Without boards an answer is slow, but never old.", c: "It reads today's counts, because nothing is stored. Without stored lists an answer is slow, but never old." } } : null;
    if (s.stored) { askStep(s, "c", add, Q, wrong ? { e: `The board still says ${places(before)}. By the books it would be ${places(now)}, but nobody at the car park can see that.`, c: `It still returns ${co(list(before))}. By today's counts it would be ${co(list(now))}, but ${co("suggest")} doesn't look at the counts.` } : { e: `The board says ${places(now)}, and that's still right: ${s.top.c.includes(w) ? "the order is the same as last night" : `too few people have been to ${the(w)}`}. An old board isn't always wrong.`, c: `It returns ${co(list(now))}, and that's still right: ${s.top.c.includes(w) ? "the order is the same as before" : `the count of "${w}" is too low for this list`}. An old list isn't always wrong.` }); nightStep(s, add, askChange(s, w)); }
    else askStep(s, "c", add, Q, { e: `They walk to all seven books again, and the answer is ${places(now)}. ${same(before, now) ? "That's right today" : "Today's visitors are counted already"}, but it was the same long walk as before.`, c: `It visits all ${nodes("c")} nodes again and returns ${co(list(now))}. That's right by today's counts, but it was just as much work as the first time.` });
  }
  function sumUp(s, add) {
    still(s); s.show = "end";
    if (s.stored) add(null, s, "By day one look is enough, because somebody walked at night, but a board can't know what came later.", "Reading is one lookup, because the ranking was done before, but a list is as old as the last rebuild.");
    else add(null, s, `Always right, and always a long walk: ${s.wait} books for three questions. With boards: three looks, and one round at night.`, `Always right, and always slow: for three requests ${co("best_below")} visited ${s.out.reduce((n, x) => n + x[1], 0)} nodes. With stored lists: three lookups, and one rebuild.`);
  }
  const press = (s, key, add) => {
    const [a, x] = key.split(":");
    if (a === "ask") askStep(s, x, add); else if (a === "go") visitStep(s, x, ADD, add); else nightStep(s, add);
  };
  // the same day as a list of calls, for the check in Python
  const script = ({ first, stored, place, people }) => first ? ["ask:c", "night", "ask:c", "ask:ca", `log:${place}:${people}`, "ask:c", "night"] : stored === "yes" ? ["night", "ask:c", `log:${place}:${people}`, "ask:c", "night"] : ["ask:c", "ask:ca", `log:${place}:${people}`, "ask:c"];
  const outOf = s => [s.out, s.n, s.stored ? s.top : null];

  PLAY({
    id: "hld.typeahead",
    name: ({ place, stored }) => ({ e: `Kittens ${IN[place]}! ${stored === "no" ? "Who hears about it today?" : "Why doesn't the board know?"}`, c: stored === "no" ? "Autocomplete: ranking again at every keystroke" : "Autocomplete: the best K, kept at every prefix" }),
    aim: { e: "See how the best places can be known at every fork with a single look.", c: "See how a search box can offer the best words after every letter at once." },
    link: { e: "The paths are a trie (a prefix tree): each fork is a letter you have typed, each place is a whole search. The boards are the top answers, worked out in advance.", c: "A trie has one node per letter. A rebuild stores the best K words at every prefix, so a request only reads a finished list. That list is as old as the rebuild." },
    story: { e: "All walks start at one car park. At every fork, where the path splits, people ask: where do most walkers go from here?", c: "For any prefix, " + co("suggest") + " has to return the words that people search for most. Where does it get them so quickly?" },
    task: ({ stored }) => stored === "no" ? { e: "Find out how much people have to read when there are no boards.", c: "Find out how many nodes a request visits when nothing is stored." } : { e: "Find out what a board at a fork saves, and what it can't know.", c: "Find out what a stored list saves, and what it can't know." },
    press: { e: "Press a fork to ask there. Press a place, and 20 more people go there.", c: "Press a prefix to call <code>suggest</code>. Press a word to log 20 more searches for it." },
    watch: { e: "How many books somebody has to read for one answer, and how old that answer is.", c: "How many nodes are visited for one answer, and how old that answer is." },
    got: { e: "Without boards, every question is a walk to all the books behind the fork. With boards, one person walks once, at night, and every answer is one look. The price: a board can't know what has happened since.", c: "A trie finds the prefix, but ranking what's below means visiting all of it. With the best K kept at each node, a rebuild does that once, not every request. The price: a list is as old as its rebuild." },
    quiz: { q: { e: "There's a board at every fork. Now ten times as many places are opened. How much longer does a family at the car park need for an answer?", c: "The best K are stored at every node. Now there are ten times as many words. How much slower is <code>suggest(\"ca\")</code>?" },
      opts: [{ e: "Ten times as long: there are more books", c: "Ten times slower: there's more to rank" }, { e: "No longer: it's still one look", c: "About the same: two letters, one list" }, { e: "Twice as long: the board is fuller", c: "Twice as slow: the lists are longer" }], a: 1,
      why: { e: "There are more books to read, but that's the work of the night round. The family still reads one board with two names.", c: "More words mean a longer rebuild and more memory. A request still walks down its letters and returns one finished list of K words." } },
    start: { stored: "yes", place: "cap", people: 100, k: 2, first: true },
    turn: { inp: { stored: "yes", place: "cup", people: 60, k: 2, first: false }, e: "Now the kittens are at the lake, and 60 people go there. Which boards are wrong until the night?", c: "Now 60 people search for cup. Which stored lists are out of date until the rebuild?" },
    inputs: [
      { k: "stored", n: { e: "Boards at the forks", c: "STORED" }, t: "pick", opts: [["yes", { e: "Yes", c: "True" }], ["no", { e: "No, people walk", c: "False" }]] },
      { k: "place", n: { e: "Where are the kittens?", c: "The new hit" }, t: "pick", opts: KEYS.map(w => [w, { e: PLACE[w], c: w }]) },
      { k: "people", n: { e: "How many go there today", c: "New searches for it" }, t: "range", min: 20, max: 120, step: 20 },
      { k: "k", n: { e: "Places on a board", c: "K" }, t: "pick", num: true, opts: [[1, "1"], [2, "2"], [3, "3"]] },
    ],
    fix(n) { n.first = false; return n; },
    tries: [
      { n: { e: "Kittens in the castle", c: "The top word gets a push" }, inp: { stored: "yes", place: "car", people: 100, k: 2, first: false } },
      { n: { e: "The same day without boards", c: "The same, nothing stored" }, inp: { stored: "no", place: "cap", people: 100, k: 2, first: false } },
    ],
    random: r => ({ stored: r() < .75 ? "yes" : "no", place: KEYS[Math.floor(r() * 7)], people: 20 * (1 + Math.floor(r() * 6)), k: 1 + Math.floor(r() * 3), first: false }),
    hint: { e: "Press a place or a fork in the picture. Open <b>Details</b> to compare all the boards with the books.", c: "Press a word or a prefix in the picture. Open <b>Details</b> to compare all the lists with today's counts." },
    code: ({ k, stored, first }) => CODE(k, first ? "STORED = False  # True from step 4 on" : stored === "yes" ? "STORED = True  # keep every list" : "STORED = False  # until the first rebuild"),
    run(inp, add) {
      const s = { n: { ...WORDS }, k: inp.k, stored: !inp.first && inp.stored === "yes", top: null, fresh: 0, out: [], wait: 0, looks: 0, night: 0, k2: 1, at: null, ans: [], real: [], books: 0, calls: 0, right: true, changed: [] };
      if (inp.first) first(s, inp, add); else again(s, inp, add);
      sumUp(s, add);
      return outOf(s);
    },
    acts: () => [
      { k: "night", n: { e: "Night round", c: "Rebuild lists" }, ic: "moon" }, { k: "ask:c", n: { e: "A family asks", c: 'suggest("c")' }, ic: "search" },
    ],
    act: (s, k, add) => press(s, k, add),
    tap: k => ({ act: k }),
    draw(s, { code: C }) {
      const cls = x => s.bad.includes(x) ? "bad" : s.ok.includes(x) ? "ok" : s.on.includes(x) ? "on" : s.seen.includes(x) ? "seen" : "", has = p => s.stored && s.top[p];
      const forks = FORKS.map(p => { const T = has(p) ? s.top[p] : null, says = T ? T.map(w => C ? w : PLACE[w]).join(", ") : "", b = { k: p, x: XY[p][0], y: XY[p][1], cls: cls(p), tap: "ask:" + p, sub: says };
        return C ? { ...b, r: 20, v: p, lbl: `Prefix ${p}${T ? ", stored: " + says : ""}. Call suggest` } : { ...b, pic: T ? "signpost" : PIC[p], pw: 40, v: FORK[p], lbl: `${up(FORK[p])}${T ? ", the board says " + says : ", no board"}. Ask here` }; });
      const ends = KEYS.map(w => { const b = { k: w, x: XY[w][0], y: XY[w][1], cls: cls(w), tap: "go:" + w };
        return C ? { ...b, x: 292, box: true, bw: 82, v: `${w}: ${s.n[w]}`, lbl: `${w}, count ${s.n[w]}. Log ${ADD} more searches` } : { ...b, pic: PIC[w], pw: 32, lab: "right", v: PLACE[w], sub: many(s.n[w], "person").replace("persons", "people"), lbl: `${up(PLACE[w])}, ${s.n[w]} people. Send ${ADD} more` }; });
      const edges = [...["ca", "cu", "co"].map(p => ["c", p]), ...KEYS.map(w => [home(w), w])].map(([a, b]) => ({ a, b, cls: s.way.includes(b) ? "on" : "" }));
      const say = L => L.length ? C ? list(L) : L.map(w => PLACE[w]).join(", ") : "?", st = C ? [["STORED", s.stored ? "True" : "False"]] : [], read = n => many(n, "book");
      const total = C ? [["best_below, all requests", many(s.out.reduce((n, x) => n + x[1], 0), "node")]] : [["Read by day", [s.wait ? read(s.wait) : "", s.looks ? many(s.looks, "board") : ""].filter(Boolean).join(", ") || "nothing"], ["Read at night", s.night ? read(s.night) : "nothing"]];
      const row = s.show === "walk" ? C ? [...st, [`suggest("${s.at}")`, "?"], ["best_below visited", s.calls + " nodes so far"]] : [["Answer", "?"], ["Read for it", read(s.books) + " so far"]]
        : s.show === "ask" ? [...st, [C ? `suggest("${s.at}")` : "Answer", say(s.ans), s.right ? "ok" : "bad"], ...(s.right ? [[C ? "best_below visited" : "Read for it", C ? many(s.out[s.out.length - 1][1], "node") : s.books ? read(s.books) : "1 board"]] : [[C ? "by today's counts" : "Today's books say", say(s.real)]])]
        : s.show === "night" ? [...st, [C ? "lists kept" : "Boards written", `${Object.keys(s.top).length} of 4`], ...(C ? [] : [["Read tonight", s.top.c ? "7 books" : read(s.night)]])]
        : s.show === "go" ? [...st, [C ? "lists" : "Boards", s.stored ? C ? "from the last rebuild" : "from last night" : "none"], ...(s.stored ? [[C ? "searches since" : "Visitors since then", s.fresh]] : [])]
        : s.show === "end" ? [...st, ...total] : [...st, [C ? "lists" : "Boards", s.stored ? C ? "from the last rebuild" : "from last night" : "none"]];
      return [
        { t: "graph", can: C ? "Press a prefix or a word" : "Press a fork or a place", h: 300, mw: 460, alt: C ? "A trie with seven words and their counts" : "Paths from the car park to seven places, with a fork on the hill, at the river and in the wood", nodes: [...forks, ...ends], edges, msgs: s.msgs.map(m => ({ ...m, v: C ? m.vc || (m.v === "Mara" || m.v === "family" ? "visit" : m.v) : m.v })) },
        { t: "vars", k: "now", items: row },
        { t: "table", k: "cmp", more: true, wrap: true, cap: C ? "Stored lists and today's counts" : "Boards and today's books", cols: C ? ["prefix", "node.top", "by count now"] : ["Fork", "The board says", "The books say"], rows: FORKS.map(p => { const T = has(p) ? s.top[p] : null, R = best(s.n, p, s.k), v = L => L.map(w => C ? w : PLACE[w]).join(", "); return { k: p, cells: [C ? `"${p}"` : FORK[p], T ? v(T) : C ? "nothing" : "no board", v(R)], cls: T && !same(T, R) ? "bad" : "" }; }) },
        s.show === "end" ? null : { t: "vars", k: "sum", more: true, cap: C ? "So far" : "All in all", items: total },
      ];
    },
    goals: [
      { n: { e: "Two places on a board: get the barn onto the hill's board, but not onto the one at the car park", c: "With K = 2, get \"cap\" into the list of \"ca\", but not into the list of \"c\"" }, hint: { e: "Compare the barn with the places on both boards. It must beat one on the hill, but not the lake.", c: "Compare cap with both lists. It must beat one word of \"ca\", but not \"cup\"." }, how: { e: "60 people go to the barn, so it has 67. That beats the cave with 48 on the hill, but not the lake with 75 at the car park.", c: "cap gets 60 more, so it has 67. That beats cat with 48 in the list of \"ca\", but not cup with 75 in the list of \"c\"." }, ok: x => x.inp.k === 2 && x.s.stored && !!x.s.top.c && x.s.top.ca.includes("cap") && !x.s.top.c.includes("cap"), by: { inp: { stored: "yes", place: "cap", people: 60, k: 2, first: false } } },
      { n: { e: "Use a place in the wood to make the board at the car park wrong, while the other three stay right", c: "Use a word below \"co\" to make the list of \"c\" wrong, while the other three lists stay right" }, hint: { e: "The hut and the well are both on the wood's board already. So that board may stay as it is.", c: "cow and cod are both in the list of \"co\" already. So that list may stay as it is." }, how: { e: "40 people go to the hut, so it has 76, one more than the lake. Only the car park's board has to change, because in the wood the hut led already.", c: "cow gets 40 more, so it has 76, one more than cup. Only the list of \"c\" has to change, because cow led in \"co\" already." }, ok: x => { const s = x.s; return s.stored && !!s.top.c && old(s).join() === "c" && best(s.n, "c", s.k).some(w => home(w) === "co" && !s.top.c.includes(w)); }, by: { inp: { stored: "yes", place: "cow", people: 40, k: 2, first: false }, at: 2 } },
      { n: { e: "Get the well onto the board at the car park, although only 40 more people go there", c: "Get \"cod\" into the list of \"c\" with only 40 more searches" }, hint: { e: "The well would have 53 then. How many places have more than that?", c: "cod would have 53 then. How many words have more than that?" }, how: { e: "It makes room for three places on each board. The well has 53 then, and only the castle and the lake have more, so it gets third place.", c: "It sets K to 3. cod has 53 then, and only car and cup have more, so it gets third place in the list." }, ok: x => x.s.stored && !!x.s.top.c && x.s.n.cod === WORDS.cod + 40 && x.s.top.c.includes("cod"), by: { inp: { stored: "yes", place: "cod", people: 40, k: 3, first: false } } },
    ],
    think: ["Two questions hide in a search box. \"What starts like this?\" is easy for a trie. \"<b>Which of those are the best?</b>\" needs all of them. So keep the second answer too.", "Ask <b>who waits for the work</b>. Somebody who is typing shouldn't. A job at night can take its time.", "Every kept answer has an age. Say how old it may be. If news can't wait for the next rebuild, count the last few minutes in a second, tiny list and mix it in when somebody asks.", "Why not correct the boards at every visit? Because then every visitor, wherever they go, has to stop at the first board. Counting now and writing later is much cheaper."],
    life: ["A bookshop hangs up last week's ten best-selling books. Nobody counts receipts when you ask.", "A sports page works out the league table once after each match, not again for every reader.", "The weather app shows a forecast that a big computer worked out hours ago. That's why it opens at once."],
    map: [["The car park and the forks after it", "Nodes of the trie: the prefix typed so far"], ["Walking on to the next fork", "Typing one more letter"], ["A place at the end of a path", "A complete query"], ["People in the visitors' book", "<code>count</code>, from the logs of all searches"], ["The board at a fork", "<code>node.top</code>, the best <code>K</code> below this prefix"], ["Mara's round at night", "<code>best_below(root, \"\")</code>, the offline rebuild"], ["No board: walking to every book", "<code>best_below</code> again for every keystroke"], ["Kittens in the barn", "A trending query"]],
    limit: "Seven words are a toy, and the numbers are invented. In the code the root and each word keep a list too: the picture only shows the four that matter here. A big search site has many millions of prefixes, spread over several machines. It also lets old searches count less and filters out what shouldn't be suggested. The browser waits for a pause in the typing and keeps answers, so that most letters never reach a server.",
    py: (inp, acts) => `STORED, out, calls = False, [], [0]
real = best_below
def best_below(node, query):
    calls[0] += 1
    return real(node, query)
def at(prefix):
    node = root
    for ch in prefix: node = node.kids[ch]
    return node
for q, n in ${JSON.stringify(WORDS)}.items(): log(q, n)
for k in ${JSON.stringify(script(inp).concat(acts))}:
    what, *x = k.split(":")
    if what == "ask":
        calls[0] = 0
        out.append([suggest(x[0]), calls[0]])
    elif what == "log": log(x[0], int(x[1]))
    elif what == "go": log(x[0], ${ADD})
    else:
        STORED = True
        best_below(root, "")
RESULT = [out, {q: at(q).count for q in ${JSON.stringify(KEYS)}}, {p: [q for n, q in at(p).top] for p in ${JSON.stringify(FORKS)}} if STORED else None]`,
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
}
// ==== hld.ticketmaster ====
// Why a big sale needs a waiting room: a crowd that gets in all at once keeps everybody from paying before their hold is over, and a helper at the door prevents that.
(() => {
  const PEOPLE = 24, KITES = 8, LAST = 15, SOLD = 999, DOOR = [24, 6, 4, 3, 2, 1], NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "13", "14", "15"];
  const co = t => `<code>${t}</code>`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], cap = t => t[0].toUpperCase() + t.slice(1), many = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const clock = m => "10:" + String(m).padStart(2, "0"), range = n => [...Array(n).keys()], people = n => n === 1 ? "one person" : (NUM[n] || n) + " people", times = n => n === 1 ? "once" : n === 2 ? "twice" : (NUM[n] || n) + " times";
  // the first in line has a name, the others have the number of their place
  const folk = L => { const r = L.filter(u => u > 1), n = r.length ? `number${r.length > 1 ? "s" : ""} ${and(r)}` : ""; return L.includes(1) ? n ? `Nia and ${n}` : "Nia" : n; }, users = L => `user${L.length > 1 ? "s" : ""} ${and(L)}`;

  // one minute of the sale. queue: [wants to pay?, who]. line: the same people as they stood before their turn, with what they got: r
  const open = () => ({ now: -1, out: range(PEOPLE).map(i => i + 1), queue: [], back: [], line: [], seats: range(KITES).map(() => [0, 0]), sold: [], yes: 0, no: 0, late: 0, long: [] });
  const arrive = (g, { door }) => { g.now++; g.queue.push(...g.back.map(u => [true, u]), ...g.out.splice(0, door).map(u => [false, u])); g.back = []; g.line = g.queue.map(([pay, u]) => ({ u, pay })); g.long.push(g.queue.length); };
  const serve = (g, { speed, ttl }) => {
    for (const x of g.line.slice(0, speed)) {
      const [pay, u] = g.queue.shift(), i = pay ? g.seats.findIndex(([who, till]) => who === u && g.now < till) : -1;
      if (i >= 0) { g.seats[i] = [u, SOLD]; g.sold.push(u); x.r = "paid"; continue; }
      const j = g.seats.findIndex(([, till]) => till <= g.now); x.r = pay ? "late" : j < 0 ? "no" : "yes"; if (pay) g.late++;
      if (j < 0) { g.queue.push([false, u]); g.no++; } else { g.seats[j] = [u, g.now + ttl]; g.back.push(u); g.yes++; x.got = j; }
    }
  };
  const over = g => g.sold.length === KITES || g.now === LAST, copy = x => JSON.parse(JSON.stringify(x));
  // the whole sale, minute by minute
  const sale = inp => { const g = open(), M = []; while (!over(g)) { arrive(g, inp); const at = copy(g); serve(g, inp); M.push([at, copy(g)]); } return M; };
  const best = inp => DOOR.map(door => { const M = sale({ ...inp, door }); return [door, M.length - 1, M[M.length - 1][1].sold.length]; }).filter(x => x[2] === KITES).sort((a, b) => a[1] - b[1] || a[0] - b[0])[0];
  const L_IN = [20, 21], L_BACK = [18, 19], L_GET = [22, 23, 24, 26, 4, 5, 6, 7, 27], L_NO = [22, 23, 24, 26, 4, 5, 8, 28, 29], L_PAY = [22, 23, 24, 11, 12, 13, 14, 25], L_LATE = [22, 23, 24, 11, 12, 15, 26];

  PLAY({
    id: "hld.ticketmaster",
    name: { e: "24 people and 8 kites. Can Nia pay for hers in time?", c: "A waiting room in front of seat holds" },
    aim: { e: "See why only a few people at a time may come in, although everybody wants to buy.", c: "See why a waiting room in front of the booking helps people to pay in time." },
    link: { e: "The kites are the seats, trying one is a hold that ends after five minutes. Emil at the door is the waiting room. Rosa gives each kite to only one person at a time.", c: "hold looks for a free seat and takes it in one step, so no seat is sold twice. ADMIT says how many users leave the waiting room per minute." },
    story: { e: "Rosa sells 8 kites in an old bus. You get in at the back and out at the front. Nia is the first of 24 people at the door.", c: "24 users want 8 seats at the same moment. The booking service handles only a few requests a minute." },
    task: { e: "Find out how many people stand in front of Nia when she comes back to pay.", c: "Find out how many requests are in front of a pay, and if it comes in time." },
    press: { e: "Press Emil, and he lets in fewer people a minute. After one a minute, it's everybody at once again.", c: "Press the door to lower <code>ADMIT</code>. After 1, it's 24 again." },
    watch: { e: "How many people stand between Rosa and those who already have a kite?", c: "How many requests are in front of a <code>pay</code>, and how long does the hold still last?" },
    got: { e: "A crowd in the line keeps those who have a kite from paying in time. So let in only as many as Rosa can serve, and count every visit: one for the kite, one to pay. The others wait outside.", c: "The crowd's requests make every <code>pay</code> wait until its hold is over. A waiting room admits only as many users as the service can handle, and one user means several requests." },
    quiz: { q: { e: "Rosa never gives one kite to two people. Why does she still need somebody at the door?", c: "<code>hold</code> is one atomic step, so no seat is sold twice. Why does the sale still need a waiting room?" },
      opts: [{ e: "So that two people can't pay for the same kite", c: "So that two users can't get the same seat" }, { e: "So that those who want to pay can get to her in time", c: "So that a payment comes through before the hold is over" }, { e: "So that everybody who waits gets a kite in the end", c: "So that everybody who waits gets a seat in the end" }], a: 1,
      why: { e: "These are two different jobs. Rosa takes care that no kite is sold twice. The door takes care that people can get to her in time. It doesn't make more kites: most of those who wait get none.", c: "Two different jobs: the atomic hold prevents double booking, and the waiting room keeps the queue short enough to pay in time. It doesn't make more seats: most of those who wait get none." } },
    start: { door: 1, speed: 2, ttl: 5 },
    turn: { inp: { door: 24, speed: 2, ttl: 5 }, e: "Now Emil lets in everybody at once. Can Nia still pay before her five minutes are over?", c: "Now all 24 users leave the waiting room at once. Does user 1 still pay before the hold is over?" },
    inputs: [
      { k: "door", n: { e: "People Emil lets in per minute", c: "ADMIT (users per minute)" }, t: "pick", num: true, opts: [[1, "1"], [2, "2"], [3, "3"], [4, "4"], [6, "6"], [24, { e: "all at once", c: "24" }]] },
      { k: "speed", n: { e: "People Rosa serves per minute", c: "SPEED (requests per minute)" }, t: "range", min: 1, max: 4 },
      { k: "ttl", n: { e: "Minutes you may keep a kite before you pay", c: "TTL (minutes a hold lasts)" }, t: "range", min: 3, max: 15 },
    ],
    tries: [
      { n: { e: "Rosa gets help: four people a minute", c: "A service that is twice as fast" }, inp: { door: 24, speed: 4, ttl: 5 } },
      { n: { e: "Two a minute at the door", c: "ADMIT = 2, the same as SPEED" }, inp: { door: 2, speed: 2, ttl: 5 } },
      { n: { e: "Two a minute, but only three minutes to try", c: "ADMIT = 2 and TTL = 3" }, inp: { door: 2, speed: 2, ttl: 3 } },
    ],
    random(r) { return { door: DOOR[Math.floor(r() * 6)], speed: [1, 2, 2, 3, 4][Math.floor(r() * 5)], ttl: [3, 4, 5, 5, 6, 8, 10, 12, 15][Math.floor(r() * 9)] }; },
    hint: { e: "Press Emil at the door. Or change how many people Rosa serves, and how long you may keep a kite.", c: "Press the door. Or change how fast the service is, and how long a hold lasts." },
    code: ({ door, speed, ttl }) => R`ADMIT, SPEED, TTL = ${door}, ${speed}, ${ttl}

def hold(user, now):  # look and take in one step
    for seat in seats:
        if seats[seat][1] <= now:
            seats[seat] = (user, now + TTL)
            return True
    return False

def pay(user, now):
    for seat in seats:
        if seats[seat][0] == user and now < seats[seat][1]:
            seats[seat] = (user, SOLD)
            return True
    return False

def minute(now):
    requests.extend(back)  # they want to pay
    back.clear()
    for _ in range(min(ADMIT, len(waiting))):  # the door
        requests.append(("hold", waiting.popleft()))
    for _ in range(min(SPEED, len(requests))):
        kind, user = requests.popleft()
        if kind == "pay" and pay(user, now):
            sold.append(user)
        elif hold(user, now):
            back.append(("pay", user))  # a minute later
        else:
            requests.append(("hold", user))  # asks again`,
    run(inp, add) {
      const { door: D, speed: S, ttl: T } = inp, M = sale(inp), end = M.length - 1, all = D >= PEOPLE, left = S * (T - 1), Z = M[end][1];
      const at = m => M[m][1], got = (m, r) => at(m).line.filter(x => x.r === r).map(x => x.u), s_ = L => L.length > 1 ? "" : "s", first = r => M.findIndex(([, g]) => g.line.some(x => x.r === r) && g.sold.length < KITES);
      const front = at(1).line.findIndex(x => x.u === 1), nia = M.findIndex(([, g], m) => m && g.line.some(x => x.u === 1 && x.r)), none = first("no"), late = first("late"), text = {};

      add(null, open(), `You try a kite in the wind first, and then you come back to pay. If you haven't paid after ${NUM[T]} minutes, you must give it back, and somebody else may have it. Rosa sells until ${clock(LAST)}.`,
        `A buyer sends two requests: ${co("hold")} keeps a seat for ${T} minutes (${co("TTL")}), and ${co("pay")} must be handled before they're over. The service handles ${S === 1 ? "one request" : S + " requests"} a minute, and the sale ends at minute ${LAST}.`);
      add(L_IN, M[0][0], all ? `10:00. Emil opens the door, and everybody gets in at once. The aisle in the bus is so narrow that nobody can pass anybody.` : `10:00. Emil lets in ${people(D)} a minute. The others wait outside, where they're in nobody's way.`,
        all ? `Minute 0: ${co("ADMIT")} is 24, so all users leave ${co("waiting")} at once. Now ${co("requests")} is 24 long, and the first request is handled first.` : `Minute 0: ${co("ADMIT")} is ${D}, so ${D === 1 ? "one user gets" : D + " users get"} in. The others stay in ${co("waiting")} and send no requests yet.`);
      const G = got(0, "yes");
      add(L_GET, at(0), `Rosa can serve ${people(S)} a minute, so ${folk(G)} ${G.length > 1 ? "get a kite each and go" : "gets a kite and goes"} out at the front to try it. ${G.length > 1 ? "Nia" : "She"} must pay before ${clock(T)}.`,
        `${co("hold(1, 0)")} finds a free seat and takes it in the same step, so a seat can never go to two users. User 1 must pay before minute ${T}.`);

      // Nia comes back
      if (front < S) text[1] = [L_PAY, `10:01. Nia likes her kite and comes back to pay. ${front ? `Only ${people(front)} ${front > 1 ? "are" : "is"}` : "Nobody is"} in front of her, so it's her turn at once, and the first kite is sold.`,
        `Minute 1: the ${co("pay")} of user 1 ${front ? `has only ${many(front, "request")} in front of it` : "is first in the queue"}, so it's handled in the same minute. The hold is still good: the first seat is sold.`];
      else {
        const no = nia < 0 || nia >= T;
        text[1] = [L_BACK, `10:01. Nia likes her kite and gets in at the back again to pay, behind ${people(front)}. In the ${NUM[T - 1]} minutes that she has left, Rosa serves ${no ? "only " : ""}${left}.`,
          `Minute 1: user 1 sends ${co("pay")}, and it goes to the end of ${co("requests")}, behind ${front} other${front > 1 ? "s" : ""}. Until the hold is over, the service handles ${no ? "only " : ""}${left}.`,
          { q: { e: "Nia comes back to pay, with her kite in her hand. Whom does Rosa serve before her?", c: `User 1 already holds a seat and sends ${co("pay")}. Which requests are handled before it?` },
            opts: [{ e: "Nobody: she already has her kite", c: "None: this user already holds a seat" }, { e: "Everybody who is in the bus already", c: "All that are in the queue already" }, { e: "Only people who want to pay as well", c: "Only other payments" }], a: 1,
            why: { e: "Nobody can pass in the narrow aisle. And until you're at her table, Rosa doesn't know if you want a kite or want to pay for one.", c: `${co("requests")} is first in, first out. A payment waits like every other request, because nobody looks at it before its turn.` } }];
        if (!no) text[nia] = [L_PAY, `${clock(nia)}. It's Nia's turn, ${many(T - nia, "minute")} before her time is over. She pays, and the first kite is sold.`, `Minute ${nia}: the service gets to the ${co("pay")} of user 1, ${many(T - nia, "minute")} before the hold is over. The first seat is sold.`];
      }

      // not everybody at once: does the line stay short?
      if (!all && 2 * D <= S && end > 2) text[2] = [L_PAY.concat(L_GET), `10:02. And so it goes on: ${folk(got(2, "paid"))} pay${s_(got(2, "paid"))}, and ${folk(got(2, "yes"))} get${s_(got(2, "yes"))} a kite. Nobody has to wait in the bus.`, `Minute 2: ${users(got(2, "paid"))} pay${s_(got(2, "paid"))}, and ${users(got(2, "yes"))} get${s_(got(2, "yes"))} a seat to hold. Every request is handled in the minute in which it comes.`,
        2 * D + 2 <= S ? { q: { e: `Rosa could serve ${people(S)} a minute. How many new people a minute could Emil let in at most, so that nobody has to wait in the bus?`, c: `The service handles ${S} requests a minute. What is the highest ${co("ADMIT")} with which no request has to wait?` },
          opts: [{ e: "One, as now", c: "1, as now" }, { e: "Two", c: "2" }, { e: "Four, as many as Rosa serves", c: "4, the same as SPEED" }], a: 1,
          why: { e: "Everybody comes to Rosa twice, once for a kite and once to pay. So two new people a minute make four visits a minute, and that's just what she can do.", c: `Each user sends a ${co("hold")} and a ${co("pay")}. So two new users a minute send four requests a minute, and that's just what the service can handle.` } }
        : { q: { e: `Rosa could serve ${people(S)} a minute. Why does Emil let in only ${NUM[D]}?`, c: `The service handles ${S} requests a minute. Why is ${co("ADMIT")} only ${D}?` },
          opts: [{ e: "The kites have to last until 10:15", c: "The seats have to last until minute 15" }, { e: "More people don't fit into the bus", c: "The queue has no room for more" }, { e: "Everybody comes to Rosa twice", c: "Each user sends two requests" }], a: 2,
          why: 2 * D === S ? { e: `Once for a kite, and once to pay. So ${D === 1 ? "one new person a minute makes" : NUM[D] + " new people a minute make"} ${NUM[2 * D]} visits a minute, and that's just what Rosa can do.`, c: `A ${co("hold")} and a ${co("pay")}. So ${D === 1 ? "one new user" : D + " new users"} a minute send${D === 1 ? "s" : ""} ${2 * D} requests a minute, and that's just what the service can handle.` }
            : { e: `Once for a kite, and once to pay. So one new person a minute makes two visits a minute. Two new people would make four, and that's too many for Rosa.`, c: `A ${co("hold")} and a ${co("pay")}. So one new user a minute sends two requests a minute. Two new users would send four, and that's too many.` } }];
      const grow = [4, 3, 2].find(m => m < end && !text[m] && m !== none && m !== late && D * (m + 1) <= PEOPLE);   // while new people still come
      if (!all && 2 * D > S && grow) { const n = at(grow).line.length, same = D <= S, all_in = D * (grow + 1) === PEOPLE;   // all_in: nobody is outside any more
        text[grow] = [L_BACK.concat(L_IN), `${clock(grow)}. ${cap(people(n))} are in the bus now. Every minute Emil ${all_in ? "let" : "lets"} in ${NUM[D]} more, and those who want to pay come back as well, but Rosa serves only ${NUM[S]}.`, `Minute ${grow}: ${co("requests")} is ${n} long now. Every minute ${all_in ? "brought" : "brings"} ${D === 1 ? "one new user" : D + " new users"}, and those who hold a seat want to pay as well, but only ${S === 1 ? "one request is" : S + " requests are"} handled.`,
          same ? { q: { e: `Emil lets in ${people(D)} a minute, and Rosa serves ${D === S ? "just as many" : NUM[S]}. Does the line stay short?`, c: `${co("ADMIT")} is ${D} and ${co("SPEED")} is ${S}. Does ${co("requests")} stay short?` },
            opts: [{ e: D === S ? "Yes: as many are served as get in" : "Yes: more are served than get in", c: D === S ? "Yes: as many are handled as come in" : "Yes: more are handled than come in" }, { e: "It even gets shorter: whoever has paid goes home", c: "It even gets shorter: whoever has paid sends nothing more" }, { e: "No: people come back to pay, so it gets longer", c: "No: users come back to pay, so it gets longer" }], a: 2,
            why: { e: `Everybody comes to Rosa twice, once for a kite and once to pay. So ${D === 1 ? "one new person" : NUM[D] + " new people"} a minute can make ${NUM[2 * D]} visits a minute.`, c: `Each user sends two requests, a ${co("hold")} and a ${co("pay")}. So ${D === 1 ? "one new user" : D + " new users"} a minute can send ${2 * D} requests a minute.` } } : null]; }

      // no kite is free
      if (none > 0 && !text[none]) { const L = got(none, "no");
        text[none] = [L_NO, `${clock(none)}. ${cap(folk(L))} want${s_(L)} a kite, but none is free. A no takes Rosa as long as a yes, and then ${L.length > 1 ? "they line" : "that person lines"} up again, because a kite may come back.`,
          `Minute ${none}: ${co("hold")} finds no free seat for ${users(L)}. Saying no is work for the service too, and ${L.length > 1 ? "they ask" : "this user asks"} again at once, so ${co("requests")} doesn't get shorter.`,
          all ? { q: { e: "Now no kite is free. What does Rosa do until one comes back?", c: `Now no seat is free. What does the service do with the next ${co("hold")} requests?` },
            opts: [{ e: "She says no to one person after the other", c: "It handles them, and refuses one after the other" }, { e: "She has a break: there's nothing to hand out", c: "Nothing: it waits until a seat is free" }, { e: "She serves those who want to pay first", c: "It handles the payments first" }], a: 0,
            why: { e: "They stand in front of those who want to pay, so it's their turn first. And she has to listen to each of them before she can say no.", c: "They are in front of the payments, so it's their turn first. And even a refusal has to be worked out: is any seat free?" } } : null]; }

      // Nia's time is over while she is still in line
      if ((nia < 0 || nia > T) && T <= end) { const f = at(T).line.findIndex(x => x.u === 1), [who, till] = at(T).seats[0], other = who !== 1 && till > T;
        text[T] = [other ? L_GET : null, `${clock(T)}. Nia's ${NUM[T]} minutes are over, so her kite goes from hand to hand to the front${other ? `, and number ${who} gets it` : ", and it's free again"}. She's still in line with her money, behind ${f === 1 ? "one person" : f + " people"}.`,
          `Minute ${T}: the hold of user 1 is over${other ? `, so ${co(`hold(${who}, ${T})`)} takes the seat` : ""}. The ${co("pay")} of user 1 is still in ${co("requests")}, behind ${f === 1 ? "one other" : f + " others"}.`]; }

      // too late
      if (late > 0) { const L = got(late, "late"), n = at(late).line.length, [who, till] = at(late - 1).seats[0], g = at(late).line.find(x => x.r === "late").got, other = who !== 1 && till > late;
        text[late] = L.includes(1) ? [L_LATE, `${clock(late)}. Nia is at the table with her money, but ${other ? `number ${who} has her kite now` : `her time was over at ${clock(T)}`}. ${g === undefined ? "And no kite is free, so she has to line up and ask again." : `So she has to start again: try ${other ? "another" : "a"} kite, and line up to pay.`}`,
            `Minute ${late}: ${co(`pay(1, ${late})`)} returns False, because the hold was over at minute ${T}. ${g === undefined ? "And no seat is free, so the user has to ask again." : `So the user starts again with a new hold, and the next ${co("pay")} goes to the end of the queue.`}`]
          : [L_LATE, `${clock(late)}. ${cap(folk(L))} want${s_(L)} to pay, but ${L.length > 1 ? "their" : "the"} ${NUM[T]} minutes are over. ${n > left ? `${cap(people(n))} are in the bus now, and in ${NUM[T - 1]} minutes Rosa serves only ${left}.` : "The line was too long when they got in."}`,
            `Minute ${late}: ${co("pay")} returns False for ${users(L)}, because the hold is over. ${n > left ? `${co("requests")} is ${n} long now, and in ${T - 1} minutes the service handles only ${left}.` : `${co("requests")} was too long when they came back.`}`]; }

      // the end of the sale
      const n = Z.sold.length, now = got(end, "paid"), longest = Math.max(...Z.long), quick = sale({ ...inp, speed: Math.min(4, 2 * S) }), help = !n && all && S <= 2 && !quick[quick.length - 1][1].sold.length && !!best(inp);
      const served = S === 1 ? "one person" : NUM[S] + " people", close = n === KITES
        ? [L_PAY, `${clock(end)}. ${cap(folk(now))} pay${s_(now)}: all 8 kites are sold. ` + (Z.late ? `But ${times(Z.late)} somebody was too late and had to start again, because the line had grown to ${longest} people.`
            : 2 * D <= S ? "Nobody had to wait in the bus, so everybody could pay in time: the waiting was outside, where it did no harm."
            : all ? `${cap(NUM[T])} minutes were enough to get through the whole line, but with more than ${left} people in the bus, somebody would have been too late.`
            : `Nobody was too late, but the line had grown to ${longest} people, and in a longer sale it would get too long sooner or later.`),
          `Minute ${end}: ${users(now)} pay${s_(now)}, and all 8 seats are sold. ` + (Z.late ? `But ${times(Z.late)} a payment came too late, because ${co("requests")} had grown to ${longest}.`
            : 2 * D <= S ? `Every request was handled in the minute in which it came, because the rest stayed in ${co("waiting")}, so no hold ran out.`
            : all ? `The hold was long enough for the whole queue, but with more than ${left} requests in the queue, a payment would have come too late.`
            : `No payment came too late, but ${co("requests")} had grown to ${longest}, and in a longer sale it would get too long sooner or later.`)]
        : [null, `10:15. The sale is over, and ${n ? `only ${n} of the 8 kites ${n === 1 ? "is" : "are"}` : "not one kite is"} sold. ` + (!n ? `Rosa served ${served} in every single minute, but those who wanted to pay were stuck behind the crowd.`
            : Z.late ? `${cap(times(Z.late))}, somebody was too late to pay, because the line was so long.` : `Nobody was too late, but with ${served} a minute, there wasn't enough time to sell them all.`),
          `Minute 15: the sale is over, and ${n ? `only ${n} of the 8 seats ${n === 1 ? "is" : "are"}` : "no seat is"} sold. ` + (!n ? `The service handled ${S === 1 ? "a request" : S + " requests"} in every single minute, but every ${co("pay")} was stuck behind the crowd's requests.`
            : Z.late ? `${cap(times(Z.late))}, a payment came too late, because ${co("requests")} was so long.` : `No payment was too late, but with ${S === 1 ? "one request" : S + " requests"} a minute, there wasn't enough time to sell them all.`)];
      text[end] = close.concat([help ? { q: { e: "What would have helped most?", c: "What would have helped most?" },
        opts: [{ e: "Somebody who helps Rosa, so that they serve twice as many", c: "A service that is twice as fast" }, { e: "More kites", c: "More seats" }, { e: "Somebody who lets in only a few people at a time", c: "Letting in only a few users at a time" }], a: 2,
        why: { e: `Twice as fast would still be too slow for a line of ${PEOPLE}, and more kites would go out and come back unpaid as well. But with a short line, everybody can pay in time.`, c: `Twice as fast is still too slow for ${PEOPLE} requests at once, and with more seats, only more holds would run out. But with a short queue, every ${co("pay")} is handled in time.` } } : null]);

      for (const m of Object.keys(text).map(Number).filter(m => m <= end).sort((a, b) => a - b)) { const [lines, e, c, q] = text[m]; add(lines, at(m), e, c, q || null); }
      return [M.map(([, g]) => [g.out.length, g.queue.map(([pay, u]) => [pay ? "pay" : "hold", u]), g.sold]), Z.seats.map(x => x[0] || null)];
    },
    tap(k, s, inp) { return { inp: { ...inp, door: DOOR[(DOOR.indexOf(inp.door) + 1) % DOOR.length] } }; },
    draw(s, { inp, code }) {
      const { door: D, speed: S, ttl: T } = inp, left = S * (T - 1), name = u => u === 1 && !code ? "Nia" : String(u), now = Math.max(0, s.now), X = i => [82 + (i % 10) * 28.9, 116 + Math.floor(i / 10) * 48];
      const kite = ([u, till], i) => { const sold = till === SOLD, free = !sold && till <= now, fresh = s.line.some(x => x.got === i || x.r === "paid" && x.u === u); return { k: "s" + i, x: 24 + i * 44.6, y: 20, pw: 34, pic: code ? "seat" : "kite", v: free ? "free" : name(u), sub: free ? "" : sold ? "sold" : code ? "until " + till : clock(till), cls: sold ? "ok" : free ? "" : fresh ? "on" : "seen" }; };
      const inLine = (x, i) => { const [a, b] = X(i), gone = x.pay && !s.seats.some(([u, till]) => u === x.u && till > now), cls = x.r === "yes" ? "on" : x.r === "paid" ? "ok" : x.r || gone ? "bad" : x.pay ? "seen" : ""; return { k: "p" + x.u, x: a, y: b, v: name(x.u), cls, ...(x.pay ? { pic: code ? "card" : "kite", pw: 27 } : { r: 12.5 }) }; };
      const word = (k, x, y, v) => ({ k, x, y, r: Object(0), v }), dot = (k, x, y) => ({ k, x, y, hide: true, v: "" }), wheel = (k, x) => [10, 3].map(r => ({ k: k + r, x, y: 246, r, v: "" }));
      // Object(0) in word(): a circle of radius 0 isn't drawn at all, so only the word is left
      return [
        { t: "graph", k: "bus", h: 326, mw: 480, cap: `${s.now < 0 ? code ? "Before the sale" : "Before ten" : code ? "now = " + s.now : clock(s.now)}. ${code ? "Seats sold" : "Kites sold"}: ${s.sold.length} of ${KITES}`, alt: code ? "The seats, the queue of requests in front of the service, and the users in the waiting room" : "The kites, the line in the bus in front of Rosa, and the people outside with Emil",
          edges: [["c1", "c2"], ["c2", "c3"], ["c3", "c4"], ["c4", "c1"]].map(([a, b]) => ({ a, b, k: a })), nodes: [
          dot("c1", 3, 76), dot("c2", 357, 76), dot("c3", 357, 246), dot("c4", 3, 246), ...(code ? [] : [...wheel("w1", 38), ...wheel("w2", 248)]), ...s.seats.map(kite),
          { k: "rosa", x: 32, y: 118, pw: 44, pic: code ? "server" : "woman", v: code ? "service" : "Rosa", sub: `${S} a minute` },
          word("t1", 212, 87, code ? `requests: ${s.line.length}` : `In the bus: ${s.line.length}`), ...s.line.map(inLine),
          { k: "emil", x: 326, y: 274, pw: 44, pic: code ? "gate" : "man", v: code ? "the door" : "Emil", sub: D === 24 ? "lets all in" : `${D} a minute`, tap: "door", lbl: `${code ? "ADMIT = " + D : `Emil lets in ${D === 24 ? "everybody at once" : D + " a minute"}`}. Press for fewer people` },
          word("t2", 169, 270, code ? `waiting: ${s.out.length}` : `Outside: ${s.out.length}`), ...s.out.map((u, i) => ({ k: "p" + u, x: 285 - (i % 12) * 23, y: 290 + Math.floor(i / 12) * 20, r: 7, v: "" })),
        ] },
        { t: "plot", k: "len", more: true, half: true, h: 170, cap: code ? `Length of requests. ${left > PEOPLE ? `In the ${T - 1} minutes that a new pay has left, the service handles ${left}` : `Dashed: how many are handled in the ${T - 1} minutes that a new pay has left`}` : `People in the bus. ${left > PEOPLE ? `In the ${NUM[T - 1]} minutes you have left to pay, Rosa serves ${left}` : `Dashed: how many Rosa serves in the ${NUM[T - 1]} minutes you have left to pay`}`, x: [0, LAST], y: [0, PEOPLE], xt: [0, 5, 10, LAST], yt: [0, 8, 16, PEOPLE], xn: "minute", lines: [{ pts: s.long.map((n, m) => [m, n]).concat(s.long.length === 1 ? [[.2, s.long[0]]] : []), cls: "on" }, ...(left > PEOPLE ? [] : [{ pts: [[0, left], [LAST, left]], cls: "seen" }])] },
        { t: "vars", k: "sum", more: true, items: code ? [["holds given", s.yes], ["refused", s.no], ["paid too late", s.late], ["sold", s.sold.length]] : [["Kites handed out", s.yes], ["None free", s.no], ["Too late", s.late], ["Sold", s.sold.length]] },
      ];
    },
    goals: [
      { n: { e: "Let everybody in at once, and still sell all 8 kites", c: "ADMIT = 24, and still all 8 seats are sold" }, hint: { e: "The line is long then. What gives people more time, and what makes the line shorter?", c: "The queue is long then. What gives a hold more time, and what makes the queue shorter?" }, how: { e: "Rosa serves four people a minute, and everybody may keep a kite for 8 minutes. That's enough to get through the whole line and pay.", c: "The service handles 4 requests a minute, and a hold lasts 8 minutes. That's enough for a pay to get through the whole queue." }, ok: x => x.end && x.inp.door === 24 && x.s.sold.length === KITES, by: { inp: { door: 24, speed: 4, ttl: 8 } } },
      { n: { e: "Let in only one person a minute, and still somebody is too late to pay", c: "ADMIT = 1, and still a payment comes too late" }, hint: { e: "Everybody comes to Rosa twice. How many visits a minute are that, and how many can she manage?", c: "Each user sends two requests. How many a minute are that, and how many can be handled?" }, how: { e: "One person a minute means two visits a minute, but Rosa only manages one now. So the line grows, and some come too late to pay.", c: "One user a minute means two requests a minute, but the service handles only one now. So the queue grows, and some pay too late." }, ok: x => x.end && x.inp.door === 1 && x.s.late > 0, by: { inp: { door: 1, speed: 1, ttl: 5 } } },
      { n: { e: "Sell all 8 kites by 10:04", c: "Sell all 8 seats by minute 4" }, hint: { e: "8 kites are 16 visits. How many visits a minute must Rosa manage, and how many people may come in?", c: "8 seats are 16 requests. How many a minute must be handled, and how many users may come in?" }, how: { e: "Emil lets in two people a minute, and Rosa serves four. Two get a kite and two pay, every minute, so nobody waits in the bus.", c: "ADMIT is 2, and the service handles 4 requests a minute. Two are holds and two are pays, every minute, so the queue stays empty." }, ok: x => x.end && x.s.sold.length === KITES && x.s.now <= 4, by: { inp: { door: 2, speed: 4, ttl: 5 } } },
    ],
    think: ["Ask what one buyer costs: how many requests until the ticket is paid? What the service can handle, divided by that number, is how many you may let in.", "Compare two times: <b>how long is the line, and how long does a hold last?</b> If the line takes longer, nobody can pay, however fast you hand out seats.", "Saying no is work too. A crowd that asks again and again can keep a service busy with nothing else.", "Two problems, two tools: a hold that looks and takes in one step prevents double booking, and the waiting room keeps the crowd away. You need both."],
    life: ["On the first day of a sale, a small shop lets in a few people at a time. Those inside can get to the till.", "On some motorways, a traffic light lets cars in one by one, so that the traffic on the motorway keeps moving.", "A busy hotline puts you in a waiting line with music. If it took all calls at once, nobody would get help."],
    map: [["A kite", "A seat in <code>seats</code>"], ["Trying a kite before you pay", "<code>hold()</code> with a time limit, <code>TTL</code>. In a database: one conditional update"], ["The line in the narrow aisle", "<code>requests</code>: first in, first out"], ["Rosa serves two people a minute", "<code>SPEED</code>: what the booking service can handle"], ["\"None is free\", and back into the line", "A refused request that is sent again (a retry)"], ["People outside, with Emil at the door", "The waiting room: <code>waiting</code> and <code>ADMIT</code>"], ["Your time is over", "The hold has expired: <code>pay()</code> returns False"]],
    limit: "The numbers are small and invented. In a real sale the crowd is thousands of times bigger, and a buyer sends many more than two requests. Rosa always works at the same speed, but a real service can get slower when too many requests come at once. Here everybody who tries a kite wants to buy it. Many real buyers just leave, so a very long hold would block seats for the others. A real service can also let payments go first. And some waiting rooms draw lots among those who came before the start, so that being early by a second doesn't matter.",
    pre: `from collections import deque
SOLD = float("inf")
seats = {i: (None, 0) for i in range(1, ${KITES + 1})}
waiting = deque(range(1, ${PEOPLE + 1}))
requests, back, sold = deque(), [], []`,
    py: () => `trace = []
for now in range(${LAST + 1}):
    minute(now)
    trace.append([len(waiting), [list(r) for r in requests], list(sold)])
    if len(sold) == ${KITES}: break
RESULT = [trace, [user for user, _ in seats.values()]]`,
  });
})();
// ==== hld.payment ====
// A book that adds up to 0 can still be wrong: every line has the same amount with minus and with plus. What is missing, double or wrong shows up only against somebody else's list, number by number.
(() => {
  // one sale: its number, who buys, the price, and what you may hear in the wind: another price or another name
  const SALES = [[12, "Ida", 2, 3, "Ada"], [15, "Ben", 4, 5, "Jen"], [16, "Ada", 3, 2, "Ida"], [20, "Ida", 3, 2, "Ada"], [23, "Ben", 4, 5, "Jen"]].map(([n, who, price, price2, who2]) => ({ n, who, price, price2, who2 }));
  const WAYS = ["heard", "twice", "lost", "price", "name", "half"], KIDS = ["Ida", "Ada", "Ben", "Jen"], ALL = SALES.reduce((a, x) => a + x.price, 0);
  const co = t => `<code>${t}</code>`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], cap = t => t[0].toUpperCase() + t.slice(1), sg = v => v < 0 ? "−" + -v : v > 0 ? "+" + v : "0", low = t => t.toLowerCase(), sum = L => L.reduce((a, b) => a + b, 0);
  const way = (inp, x) => inp["w" + x.n], num = L => `number${L.length > 1 ? "s" : ""} ${and(L)}`, txn = L => `txn${L.length > 1 ? "s" : ""} ${and(L)}`, s_ = L => L.length > 1 ? "" : "s";

  // the lines that one sale leaves in the book. A line: number, who gives, how much. half: only one side was written, so it doesn't count
  const linesOf = (inp, x) => { const w = way(inp, x), l = { n: x.n, who: w === "name" ? x.who2 : x.who, amt: w === "price" ? x.price2 : x.price }; return w === "lost" ? [] : w === "twice" ? [l, { ...l }] : w === "half" ? [{ ...l, half: true }] : [l]; };
  const booked = (lines, n) => sum(lines.filter(l => l.n === n && !l.half).map(l => l.amt)), pays = (lines, who) => sum(lines.filter(l => l.who === who && !l.half).map(l => l.amt)), owes = who => sum(SALES.filter(x => x.who === who).map(x => x.price));
  const day = inp => SALES.flatMap(x => linesOf(inp, x)), diffs = lines => SALES.map(x => [x.n, x.price - booked(lines, x.n)]).filter(d => d[1]);
  const sale = n => SALES.find(x => x.n === n), swapped = inp => SALES.filter(x => way(inp, x) === "name");

  // "number 15 isn't in the book and number 20 is in the book twice"
  const wrong = (inp, c, past) => {
    const by = (...w) => SALES.filter(x => w.includes(way(inp, x))).map(x => x.n), who = L => c ? txn(L) : num(L), one = (L, a, b) => L.length > 1 ? b : a, book = c ? "ledger" : "book", miss = c ? by("lost", "half") : by("lost"), part = c ? [] : by("half"), two = by("twice"), other = by("price");
    const groups = [[miss, `${past ? one(miss, "wasn't", "weren't") : one(miss, "isn't", "aren't")} in the ${book}`], [part, `${past ? "had" : one(part, "has", "have")} only half a line`], [two, `${past ? one(two, "was", "were") : one(two, "is", "are")} in the ${book} twice`], [other, `${past ? "had" : one(other, "has", "have")} another ${c ? "amount" : "price"}`]];
    return and(groups.filter(g => g[0].length).sort((a, b) => a[0][0] - b[0][0]).map(([L, t]) => `${who(L)} ${t}`));
  };
  // "Ada pays for Ida's ice cream", "a payment of ida is on ada's account"
  const forOther = (inp, c) => { const M = {}; for (const x of swapped(inp)) (M[x.who2 + ">" + x.who] = M[x.who2 + ">" + x.who] || []).push(x.n); return and(Object.entries(M).map(([k, L]) => { const [a, b] = k.split(">"), two = L.length > 1; return c ? `${two ? "two payments" : "a payment"} of ${low(b)} ${two ? "are" : "is"} on ${low(a)}'s account` : `${a} pays for ${two ? "two of " : ""}${b}'s ice cream${two ? "s" : ""}`; })); };

  const L_POST = [20, 21, 4, 6, 7, 8], L_HALF = [20, 21, 4, 5], L_SUM = [22], L_ROLL = (some, any) => [23, 11, 12, 13, ...(any ? [14] : []), 15, ...(some ? [16] : []), 17], L_FIX = [24, 25, 26, 4, 6, 7, 8];

  PLAY({
    id: "hld.payment",
    name: { e: "It adds up to 0. Why does Ida still pay too much?", c: "A balanced ledger can still be wrong" },
    aim: { e: "Find out which mistakes a balanced book can't show, and what finds them.", c: "Find out which mistakes a balanced ledger can't show, and what finds them." },
    link: { e: "This is the book part of the lesson. Each line says who gave and who got: that's a double-entry ledger. Comparing it with the till's roll is called reconciliation.", c: "post writes two entries that add up to 0: a double-entry ledger. reconcile compares it with the provider's report, id by id. Corrections are new entries." },
    story: { e: "At the sailing school nobody carries money. Theo sells ice cream, calls each sale across the water, and you write it in a book.", c: "A provider charges the cards and tells you by webhook. You record every payment in a double-entry ledger." },
    task: { e: "Find out which of the two checks finds the mistake of the day.", c: "Find out which of the two checks finds the mistake." },
    press: { e: "Press a call: you hear it twice, not at all, with another price or name, or you write only half of it.", c: "Press an event: it comes twice or never, or your code books a wrong amount, a wrong account or only half." },
    watch: { e: "Which mistakes does the sum of the book show? And which ones can you see only on the till's paper roll?", c: "Which mistakes does the sum of the ledger show? And which ones can you see only in the provider's report?" },
    got: { e: "Every line is 0 by itself, so the sum can't show a sale that is missing, double or wrong. Only a second list can, number by number. And no list shows what isn't on it, like the names here.", c: "Every transaction is 0 by itself, so the sum can't show a payment that is missing, double or wrong. The provider's report can, id by id. But it can't show a wrong account, because it doesn't know your accounts." },
    quiz: { q: { e: "Every line adds up to 0, and so does the whole book. What do you know for certain?", c: "Every transaction adds up to 0, and so does the whole ledger. What do you know for certain?" },
      opts: [{ e: "All sales of the day are in the book", c: "All payments of the day are in the ledger" }, { e: "No line has only one side", c: "No payment was booked by half" }, { e: "Every child pays the right price", c: "Every account has the right balance" }], a: 1,
      why: { e: "A missing line, a second one or a wrong price leaves the sum at 0, because each line has the same number with minus and with plus. The sum only rules out half a line.", c: "A missing, a double or a wrong transaction leaves the sum at 0, because its entries cancel each other out. The sum only rules out half a payment." } },
    start: { w12: "heard", w15: "heard", w16: "heard", w20: "twice", w23: "heard" },
    turn: { inp: { w12: "heard", w15: "lost", w16: "heard", w20: "heard", w23: "heard" }, e: "Another day: this time one call never reaches you. Which check notices it, and how do you put it right?", c: "Another day: this time one webhook never arrives. Which check notices it, and how do you correct it?" },
    inputs: SALES.map(x => ({ k: "w" + x.n, n: { e: `Number ${x.n}: ${x.who}, ${x.price} euros`, c: `txn ${x.n}: ${low(x.who)}, ${x.price * 100}` }, t: "pick", opts: [["heard", { e: "heard", c: "once" }], ["twice", "twice"], ["lost", "lost"], ["price", { e: "price", c: "amount" }], ["name", { e: "name", c: "account" }], ["half", "half"]] })),
    tries: [
      { n: { e: "A stormy day: five sales, five mistakes", c: "Five events, five kinds of mistakes" }, inp: { w12: "price", w15: "lost", w16: "name", w20: "twice", w23: "half" } },
      { n: { e: "Somebody calls you away after half a line", c: "Only one of the two entries" }, inp: { w12: "heard", w15: "half", w16: "heard", w20: "heard", w23: "heard" } },
      { n: { e: "You hear every call well", c: "Every event comes once and is booked right" }, inp: { w12: "heard", w15: "heard", w16: "heard", w20: "heard", w23: "heard" } },
    ],
    random(r) { const inp = {}, bad = [0, 1, 2, 3, 4].map(i => [r(), i]).sort((a, b) => a[0] - b[0]).slice(0, 1 + Math.floor(r() * 3)).map(x => x[1]); SALES.forEach((x, i) => { inp["w" + x.n] = bad.includes(i) ? WAYS[1 + Math.floor(r() * 5)] : "heard"; }); return inp; },
    hint: { e: "Press one of Theo's calls. Or choose here how each one reaches you.", c: "Press an event. Or choose here what goes wrong with each one." },
    code: R`ledger = []

def post(txn_id, entries):
    if sum(amount for _, amount in entries) != 0:
        return False  # never write half a payment
    for account, amount in entries:
        ledger.append((txn_id, account, amount))
    return True

def reconcile(report):
    found = []
    for txn_id, charged in report:
        booked = sum(amount for t, account, amount in ledger
                     if t == txn_id and account == "shop")
        if booked != charged:
            found.append((txn_id, charged - booked))
    return found

def run_day(events, report, payments):
    for txn_id, entries in events:  # one for each webhook
        post(txn_id, entries)
    assert sum(amount for _, _, amount in ledger) == 0
    found = reconcile(report)
    for txn_id, diff in found:
        who = payments[txn_id]  # saved before the charge
        post(txn_id, [(who, -diff), ("shop", diff)])
    return found`,
    run(inp, add) {
      const s = { phase: "day", at: [], done: 0, lines: [], fresh: 0 }, cents = v => sg(v * 100), put = L => { s.fresh = s.lines.length; s.lines.push(...L); }, call = (w, p) => `post(${w}, [${p}])`;
      add(null, s, `Theo types each sale into the till at his kiosk, and then he calls it across to you. Each line in your book has two sides, because what one gives, the other gets. The children pay at the end of the week.`,
        `The provider charges a card, and then it sends you a webhook. Each webhook becomes one transaction with two entries: minus for the customer's account, plus for the shop's account. ${co("post")} writes them only if they add up to 0.`);

      // the day: calls that arrive well and come one after the other share a step
      let told = false;
      for (let i = 0; i < SALES.length; i++) {
        const x = SALES[i], w = way(inp, x), P = x.price; s.at = [i];
        if (w === "heard") {
          if (told) while (i + 1 < SALES.length && way(inp, SALES[i + 1]) === "heard") s.at.push(++i);
          const G = s.at.map(j => SALES[j]), N = G.map(g => g.n); put(G.flatMap(g => linesOf(inp, g))); s.done = i + 1;
          if (!told) add(L_POST, s, `Number ${x.n}: ${x.who} buys an ice cream for ${P} euros. You write −${P} for ${x.who} and +${P} for the kiosk, so the line adds up to 0.`,
            `${co(`post(${x.n}, …)`)} gets ${low(x.who)} ${cents(-P)} and shop ${cents(P)}. They add up to 0, so both entries go into ${co("ledger")}.`);
          else add(L_POST, s, `${cap(num(N))}: one line${N.length > 1 ? " each" : ""}, with the same price on both sides. So ${N.length > 1 ? "every line" : "this line"} is 0 by itself.`,
            `${cap(txn(N))}: two entries${N.length > 1 ? " each" : ""} with the same amount, one with minus and one with plus. So ${N.length > 1 ? "every transaction" : "this transaction"} is 0 by itself.`);
          told = true; continue;
        }
        put(linesOf(inp, x)); s.done = i + 1;
        if (w === "twice") add(L_POST, s, `Theo calls number ${x.n} twice, because he isn't sure that you heard him. You write it twice, and the second line adds up to 0 like the first.`,
          `The webhook for txn ${x.n} comes twice, because the provider got no answer to the first one. ${co("post")} writes two entries again, and they add up to 0 like the first two.`);
        if (w === "lost") add(null, s, `Number ${x.n} gets lost in the wind, so you write nothing. The book looks fine: nobody can see a line that isn't there.`,
          `The webhook for txn ${x.n} never arrives, so nobody calls ${co("post")}. The ledger looks fine: nobody can see an entry that isn't there.`);
        if (w === "price") add(L_POST, s, `Number ${x.n} costs ${P} euros, but you hear ${x.price2}. You write ${x.price2} on both sides, so the line adds up to 0 all the same.`,
          `The card was charged ${P * 100} for txn ${x.n}, but a bug in your code makes ${x.price2 * 100} of it. Both entries get the same wrong amount, so they add up to 0 all the same.`);
        if (w === "name") add(L_POST, s, `Number ${x.n} is for ${x.who}, but you hear ${x.who2}. The price is right and the line adds up to 0, but it stands under the wrong name.`,
          `Txn ${x.n} was paid by ${low(x.who)}, but a bug in your code posts it to ${low(x.who2)}. The amount is right and the entries add up to 0, but the account is wrong.`);
        if (w === "half") add(L_HALF, s, `Number ${x.n}: you write −${P} for ${x.who}, and then somebody calls you away. One side alone isn't 0, and a line that isn't 0 doesn't count.`,
          `A bug makes only one entry of txn ${x.n}. ${co(call(x.n, `("${low(x.who)}", -${P * 100})`))} returns False, because one entry alone doesn't add up to 0. So the ledger never holds half a payment.`);
      }

      // the evening: the sum, then the other list
      const slip = SALES.find(x => !["heard", "half"].includes(way(inp, x))), sw = slip && way(inp, slip), D = diffs(s.lines), hidden = slip && { twice: ["is in it twice", "is in it twice"], lost: ["is missing", "is missing"], price: ["has a wrong price", "has a wrong amount"], name: ["has a wrong name", "is on a wrong account"] }[sw];
      s.phase = "sum"; s.at = []; s.fresh = s.lines.length;
      const cut = s.lines.some(l => l.half), each = cut ? "every whole line" : "every line";
      add(L_SUM, s, `Evening, first check: the whole book adds up to 0. ${slip ? `That was to be expected: ${each} is 0 by itself, so one too many, a missing one or a wrong one changes nothing.` : cut ? "The half line doesn't count, and every whole line is 0 by itself." : "That was to be expected, because every line is 0 by itself."}`,
        `First check: all amounts in ${co("ledger")} add up to 0. ${slip ? "That was to be expected: every transaction is 0 by itself, so one too many, a missing one or a wrong one changes nothing." : cut ? `${co("post")} has written whole transactions only, and each of them is 0 by itself.` : "That was to be expected, because every transaction is 0 by itself."}`,
        slip ? { q: { e: `In the evening you add up the whole book. Will the sum show that number ${slip && slip.n} ${hidden && hidden[0]}?`, c: `At night you add up the whole ledger. Will the sum show that txn ${slip && slip.n} ${hidden && hidden[1]}?` },
          opts: ["Yes, it will be more than 0", "Yes, it will be less than 0", "No, it will be 0 all the same"], a: 2,
          why: { e: "Each line has the same number twice, once with minus and once with plus. So each line is 0, whether it's right or wrong.", c: "Each transaction has the same amount twice, once with minus and once with plus. So each one is 0, whether it's right or wrong." } } : null);

      const kiosk = sum(SALES.map(x => booked(s.lines, x.n))), [n1, d1] = D[0] || [], x1 = n1 && sale(n1), a1 = Math.abs(d1), same = D.length && kiosk === ALL, fair = same && KIDS.every(k => pays(s.lines, k) === owes(k));
      s.phase = "roll";
      add(L_ROLL(D.length, s.lines.some(l => !l.half)), s, `Second check: you lay the till's paper roll beside the book. ${!D.length ? "Every number is on both, with the same price." : same ? `${fair ? "Every child's sum is right" : `The kiosk's side and the roll both add up to ${ALL}`}, but number by number you see it: ${wrong(inp)}.` : `${cap(wrong(inp))}${D.length > 1 ? "" : { twice: `, so ${x1.who} would pay ${a1} euros too much`, lost: ", so nobody would pay for it", half: ", so nobody would pay for it", price: `, so ${x1.who} would pay ${a1} euro too ${d1 < 0 ? "much" : "little"}` }[way(inp, x1)]}.`}`,
        `Second check: ${co("reconcile")} compares the ledger with the provider's report. ${!D.length ? "Every txn is in both, with the same amount." : same ? `${fair ? "Every balance is right" : `The shop's side and the report both add up to ${ALL * 100}`}, but id by id you see it: ${wrong(inp, true)}.` : `${cap(wrong(inp, true))}${D.length > 1 ? "" : `: ${booked(s.lines, n1) * 100} is booked, but ${x1.price * 100} was charged`}.`}`,
        { q: { e: "The book adds up to 0. How do you find out if it's also true?", c: "The ledger adds up to 0. How do you find out if it's also true?" },
          opts: [{ e: "Add it all up once more, slowly", c: "Add it all up once more" }, { e: "Compare it with the till's own list", c: "Compare it with the provider's own list" }, "No need, because 0 means that all is right"], a: 1,
          why: { e: "The till prints each sale before Theo calls it, so the wind can't change anything there. Two lists that were made in different ways rarely have the same mistake.", c: "The provider wrote down the same payments itself, without any webhook and without your code. Two lists that were made in different ways rarely have the same mistake." } });

      // every difference gets a new line. Nothing is rubbed out
      D.forEach(([n, d], j) => {
        const x = sale(n), w = way(inp, x), a = Math.abs(d), miss = w === "lost" || w === "half"; s.at = [SALES.indexOf(x)]; put([{ n, who: x.who, amt: d, fix: true }]);
        const e = w === "half" ? `The half line still says who it was, so the whole line is written now: −${a} for ${x.who}, +${a} for the kiosk.` : miss ? `The roll has no names, so you ask who had number ${n}. It was ${x.who}, and the line is written now: −${a} for ${x.who}, +${a} for the kiosk.`
          : w === "twice" ? `Nothing is ever rubbed out in this book. A new line takes the second one back: +${a} for ${x.who}, −${a} for the kiosk.`
          : `The ${x.price2} stays in the book. A new line ${d < 0 ? "gives the difference back" : "adds what is missing"}: ${sg(-d)} for ${x.who}, ${sg(d)} for the kiosk.`;
        const c = miss ? `The report doesn't say whose payment txn ${n} was. But ${co(`payments[${n}]`)} does, so the entries are posted now: ${low(x.who)} ${cents(-d)}, shop ${cents(d)}.`
          : w === "twice" ? `Entries are never changed or deleted. Two new entries take the second pair back: ${low(x.who)} ${cents(-d)}, shop ${cents(d)}.`
          : `The old entries stay as they are. Two new entries correct the difference: ${low(x.who)} ${cents(-d)}, shop ${cents(d)}.`;
        add(L_FIX, s, e, c, j || w === "half" ? null : miss ? { q: { e: `Number ${n} isn't in the book. How do you find out who has to pay for it?`, c: `Txn ${n} isn't in the ledger. How do you find out whose payment it was?` },
          opts: [{ e: "The roll says it", c: "The report says it" }, { e: "You have to ask who had it", c: "Look at the row you saved before the charge" }, { e: "The sum of the book shows it", c: "The sum of the ledger shows it" }], a: 1,
          why: { e: "The till knows numbers and prices, but no names. A second list can only tell you what is on it.", c: "The report knows ids and amounts, but not your accounts. That's why you save every payment, with its customer, before you call the provider." } }
          : { q: w === "twice" ? { e: `Number ${n} is in the book twice. How do you put it right?`, c: `Txn ${n} is in the ledger twice. How do you put it right?` } : { e: `The book says ${x.price2} for number ${n}, the roll says ${x.price}. How do you put it right?`, c: `The ledger says ${x.price2 * 100} for txn ${n}, the report says ${x.price * 100}. How do you put it right?` },
            opts: w === "twice" ? [{ e: "Write a new line that takes it back", c: "Post two new entries that take it back" }, { e: "Rub out the second line", c: "Delete the second pair of entries" }, { e: "Rub out both and write it once again", c: "Delete both pairs and post it once again" }]
              : [{ e: "Write a new line with the difference", c: "Post two new entries with the difference" }, { e: `Turn the ${x.price2} into a ${x.price}`, c: `Change ${x.price2 * 100} to ${x.price * 100} in both entries` }, { e: "Rub out the line and write it again", c: "Delete the two entries and post them again" }], a: 0,
            why: { e: "If lines can change or vanish, the book proves nothing. With a new line, everybody can see later what went wrong and how it was put right.", c: "If entries can change or vanish, the ledger proves nothing. With new entries, anybody can see later what went wrong and how it was corrected." } });
      });

      // what is left at the end
      const names = swapped(inp).length, many = D.length > 2 && ["three", "four", "five"][D.length - 3], lines = D.length > 1, stay = D.filter(([n]) => ["twice", "price"].includes(way(inp, sale(n)))).length, only = cut ? "" : "only ", halfOnly = D.length && D.every(([n]) => way(inp, sale(n)) === "half");
      s.phase = "end"; s.at = []; s.fresh = s.lines.length;
      add(null, s, names ? D.length ? `The roll showed ${many ? `${many} mistakes, and they're` : `that ${wrong(inp, false, true)}, and that's`} put right now. But there are no names on it, so nobody has noticed that ${forOther(inp)}.`
          : `Both checks are fine, and still ${forOther(inp)}. There are no names on the roll, so nobody notices it until the children read the lines under their own names.`
        : halfOnly ? `Half a line isn't 0, so it never counted. In the evening, the roll showed that ${num(D.map(d => d[0]))} needed a whole ${lines ? "line each" : "one"}.`
        : D.length ? `The sum was 0 all the time, and ${only}the roll showed ${many ? `the ${many} mistakes` : `that ${wrong(inp, false, true)}`}. Now every child pays the right price${stay ? `, and the old mistake${stay > 1 ? "s" : ""} can still be seen` : ""}.`
        : "Both checks are fine, and every child pays the right price. But it's the roll that proves it, not the sum: with a call heard twice, the sum would be 0 too.",
        names ? D.length ? `The report showed ${many ? `${many} mistakes, and they're` : `that ${wrong(inp, true, true)}, and that's`} corrected now. But it doesn't know your accounts: only a comparison with ${co("payments")} would show that ${forOther(inp, true)}.`
          : `Both checks are fine, and still ${forOther(inp, true)}. The report has ids and amounts, but it doesn't know your accounts: only a comparison with ${co("payments")} would show it.`
        : halfOnly ? `One entry alone isn't 0, so ${co("post")} refused it at once. The report showed that ${txn(D.map(d => d[0]))} ${lines ? "were" : "was"} still missing.`
        : D.length ? `The ledger added up to 0 all the time, and ${only}the report showed ${many ? `the ${many} mistakes` : `that ${wrong(inp, true, true)}`}. Now every balance is right${stay ? ", and the old entries are still there, so anybody can see what happened" : ""}.`
        : "Both checks are fine, and every balance is right. But it's the report that proves it, not the sum: with a webhook booked twice, the sum would be 0 too.");
      const ledger = s.lines.filter(l => !l.half).flatMap(l => [[l.n, low(l.who), -l.amt * 100], [l.n, "shop", l.amt * 100]]);
      return [ledger, D.map(([n, d]) => [n, d * 100]), KIDS.map(k => 0 - pays(s.lines, k) * 100)];
    },
    tap(k, s, inp) { return { inp: { ...inp, [k]: WAYS[(WAYS.indexOf(inp[k]) + 1) % WAYS.length] } }; },
    draw(s, { inp, code }) {
      const P = 21, T = 124, late = s.phase === "roll" || s.phase === "end", f = v => sg(code ? v * 100 : v), m = v => String(code ? v * 100 : v), nm = t => code ? low(t) : t, kiosk = code ? "shop" : "kiosk";
      // the picture keeps its size: count the rows of the last step
      const first = day(inp), rows = sum(SALES.map(x => way(inp, x) === "twice" ? 2 : 1)) + diffs(first).length, yS = T + rows * P + 5, y = k => T + k * P;
      // by day the lines stand one below the other. When the roll lies beside the book, the same numbers stand side by side
      const at = {}, roll = {}, gaps = []; let k = 0;
      if (late) { for (const x of SALES) { const L = s.lines.map((l, j) => [l, j]).filter(([l]) => l.n === x.n && !l.fix); roll[x.n] = k; if (!L.length) gaps.push([x, k++]); for (const [, j] of L) at[j] = k++; } s.lines.forEach((l, j) => { if (l.fix) at[j] = k++; }); } else s.lines.forEach((l, j) => at[j] = j);
      const none = Object(0);   // a circle of radius 0 isn't drawn at all, so only the word is left
      const word = (key, x, yy, v, cls) => ({ k: key, x, y: yy, r: none, v, cls }), small = (key, x, yy, t) => ({ k: key, x, y: yy - 10, r: none, v: "", sub: t }), mark = (key, x, yy, ok) => ({ k: key, x, y: yy, r: none, v: "", cls: ok ? "ok" : "bad" }), dot = (key, x, yy) => ({ k: key, x, y: yy, hide: true, v: "" });
      const box = (p, x0, x1, y1) => [dot(p + 1, x0, 86), dot(p + 2, x1, 86), dot(p + 3, x1, y1), dot(p + 4, x0, y1), dot(p + 5, x0, yS - 13), dot(p + 6, x1, yS - 13)], frame = p => [[1, 2], [2, 3], [3, 4], [4, 1], [5, 6]].map(([a, b]) => ({ a: p + a, b: p + b, k: p + a + b }));
      const how = x => ({ heard: code ? "once" : "heard", twice: "twice", lost: "lost", price: "as " + m(x.price2), name: "as " + nm(x.who2), half: "half" })[way(inp, x)];
      const row = (l, j) => { const yy = y(at[j]), cls = j >= s.fresh ? "seen" : l.half ? "dim" : ""; return [word("n" + j, 21, yy, l.n, cls), word("a" + j, 84, yy, `${nm(l.who)} ${f(-l.amt)}`, cls), word("b" + j, 172, yy, l.half ? code ? "refused" : "nothing" : `${kiosk} ${f(l.amt)}`, cls)]; };
      // a cross stays where the mistake was. The new line that puts it right gets a tick
      const marks = [...s.lines.map((l, j) => l.half ? mark("m" + j, 250, y(at[j]), false) : late && mark("m" + j, 250, y(at[j]), !!l.fix || l.amt === sale(l.n).price && s.lines.findIndex(q => q.n === l.n) === j)), ...gaps.map(([x, g]) => mark("g" + x.n, 250, y(g), false))];
      const total = sum(s.lines.filter(l => !l.half).map(l => l.amt)), kids = KIDS.filter(q => owes(q) || pays(s.lines, q) || first.some(l => l.who === q && !l.half));
      return [
        { t: "graph", k: "book", h: yS + 48, mw: 480, cap: code ? "Events, the ledger and the report" : "Theo's calls, your book and the till's paper roll", alt: code ? "Five events from the provider, the entries in the ledger and the provider's report beside them" : "Five calls from the kiosk, the lines in your book and the paper roll of the till beside them",
          edges: [...frame("f"), ...(late ? frame("r") : [])], nodes: [
            { k: "theo", x: 25, y: 38, pw: 40, pic: code ? "card" : "man", v: code ? "provider" : "Theo" },
            ...SALES.flatMap((x, i) => [small("c" + x.n, 90 + i * 60, 10, code ? "txn " + x.n : "no. " + x.n), { k: "w" + x.n, x: 90 + i * 60, y: 38, box: true, bw: 54, v: `${nm(x.who)} ${m(x.price)}`, sub: how(x), cls: s.at.includes(i) ? "on" : i < s.done ? "seen" : "", tap: "w" + x.n, lbl: `${code ? "Transaction" : "Number"} ${x.n}, ${nm(x.who)} ${m(x.price)}: ${how(x)}. Press to change ${code ? "what happens to it" : "how it reaches you"}` }]),
            ...box("f", 4, 236, yS + 13), ...(late ? box("r", 264, 356, yS + 13) : []),
            small("h1", 84, 102, code ? "customer" : "gives"), small("h2", 172, 102, code ? "merchant" : "gets"), ...s.lines.flatMap(row), ...marks.filter(Boolean),
            word("s0", 21, yS, "sum"), word("s1", 84, yS, f(-total)), word("s2", 172, yS, f(total)), { k: "zero", x: 218, y: yS, r: 11, v: "0", cls: s.phase === "day" ? "" : s.phase === "sum" ? "on" : "seen" },
            ...(late ? [small("h3", 310, 102, code ? "the report" : "the till's roll"), ...SALES.flatMap(x => [word("r" + x.n, 288, y(roll[x.n]), x.n), word("v" + x.n, 330, y(roll[x.n]), m(x.price))]), word("rs", 330, yS, m(ALL)), mark("ms", 250, yS, total === ALL)] : [{ k: "roll", x: 310, y: 138, pw: 44, pic: "paper", v: code ? "the report" : "the till's roll", sub: code ? "once a day" : "in the evening" }]),
            small("p0", 26, yS + 35, code ? "balance" : "to pay"), ...kids.flatMap((q, i) => { const v = code ? `${low(q)} ${f(-pays(s.lines, q))}` : `${q} ${pays(s.lines, q)}`; return [word("p" + q, 84 + i * 76, yS + 35, v), ...(s.phase === "end" ? [mark("q" + q, 84 + i * 76 + v.length * 3 + 13, yS + 35, pays(s.lines, q) === owes(q))] : [])]; }),
          ] },
        { t: "table", k: "kids", more: true, cap: code ? "Balances, and what was really paid" : "What each child pays, and what they really bought", cols: code ? ["account", "balance", "really paid", "difference"] : ["Child", "In the book", "Really bought", "Difference"], rows: KIDS.map(q => { const a = pays(s.lines, q), b = owes(q), seen = s.done === SALES.length; return { k: q, cells: [nm(q), code ? f(-a) : a, code ? m(b) : b, seen ? f(a - b) : "–"], cls: seen && a !== b ? "bad" : "" }; }) },
      ];
    },
    goals: [
      { n: { e: "Both checks find nothing, and still somebody pays for another child", c: "Both checks find nothing, and still one account has another customer's payment" }, hint: { e: "The roll only has numbers and prices. What could be wrong that it can't show?", c: "The report only has ids and amounts. What could be wrong that it can't show?" }, how: { e: "You hear the wrong name for number 16. The sum is 0, and number and price are on the roll too, so neither check notices it.", c: "The code books txn 16 to the wrong account. The sum is 0, and id and amount are in the report too, so neither check notices it." }, ok: x => x.end && !x.result[1].length && swapped(x.inp).length > 0, by: { inp: { w12: "heard", w15: "heard", w16: "name", w20: "heard", w23: "heard" } } },
      { n: { e: "The roll shows two mistakes, but before you put them right, book and roll have the same sum", c: "The report shows two mistakes, but before the correction, ledger and report have the same sum" }, hint: { e: "One mistake adds money to the book, one takes money away. Which two have the same price?", c: "One mistake adds money, one takes it away. Which two payments have the same amount?" }, how: { e: "Number 16 is missing and number 20 is written twice. Both cost 3 euros, so the book has the same sum as the roll, but two wrong lines.", c: "Txn 16 is missing and txn 20 is booked twice. Both are 300, so the totals are equal, but two transactions are wrong." }, ok: x => x.end && x.result[1].length === 2 && sum(x.result[1].map(d => d[1])) === 0, by: { inp: { w12: "heard", w15: "heard", w16: "lost", w20: "twice", w23: "heard" } } },
      { n: { e: "The roll shows two mistakes, although every child's sum was already right", c: "The report shows two mistakes, although every balance was already right" }, hint: { e: "The same child must have both mistakes, one up and one down. Who has two equal prices?", c: "The same account must have both mistakes, one up and one down. Who has two equal amounts?" }, how: { e: "Ben's number 15 is missing, and his number 23 is written twice. Both cost 4 euros, so he would pay the right sum, for the wrong sales.", c: "Ben's txn 15 is missing, and his txn 23 is booked twice. Both are 400, so his balance is right, but two transactions are wrong." }, ok: x => x.end && x.result[1].length === 2 && KIDS.every(k => pays(day(x.inp), k) === owes(k)), by: { inp: { w12: "heard", w15: "lost", w16: "heard", w20: "heard", w23: "twice" } } },
    ],
    think: ["Ask of every check: <b>which mistakes can't it see?</b> If every line adds up to 0, that only rules out half a payment.", "Look for a second list that was made without you, and compare it line by line. In a sum, two mistakes can hide each other.", "Never change an old line. A new one puts it right, and later everybody can see what happened.", "Stop at the door what you can: a sale that is already in the book isn't written a second time. But only the comparison finds a sale that never arrived."],
    life: ["When a big parcel comes, you tick off each thing on the list. Counting isn't enough: one shirt too many hides one pair of socks too few.", "In many shops, somebody counts the money in the till every evening and compares it with the till's own list.", "Read your bank statement. The bank's books can be right to the last cent and still show a payment that you never made, and only you can know that."],
    map: [["A sale at the kiosk", "A payment that the provider has charged"], ["Theo's call across the water", "A webhook: it can come twice, or never"], ["A line with two sides", "<code>post()</code>: two entries that add up to 0"], ["The number of the sale", "<code>txn_id</code>"], ["The till's paper roll", "<code>report</code>: the provider's settlement report"], ["Book and roll side by side", "<code>reconcile()</code>: compare id by id"], ["A new line instead of rubbing out", "The ledger is append-only: a correction is two new entries"], ["Asking who had number 15", "<code>payments</code>: the rows you saved before the charge"]],
    limit: "Sales, prices and mistakes are invented, and five mistakes in one day would be a lot. A real system has more protection: it doesn't book the same event twice, and it compares the ledger with its own <code>payments</code> too, which finds a wrong account. Its check also looks for payments that only the ledger has, and a correction gets an id of its own. The provider keeps a fee, which is one more entry. And a payment from late at night may only be on the next day's report, so not every difference is a mistake.",
    py: inp => `events = [${day(inp).map(l => `(${l.n}, [("${low(l.who)}", ${-l.amt * 100})${l.half ? "" : `, ("shop", ${l.amt * 100})`}])`).join(", ")}]
report = [${SALES.map(x => `(${x.n}, ${x.price * 100})`).join(", ")}]
payments = {${SALES.map(x => `${x.n}: "${low(x.who)}"`).join(", ")}}
found = run_day(events, report, payments)
balances = [sum(a for _, who, a in ledger if who == kid) for kid in ${JSON.stringify(KIDS.map(low))}]
RESULT = [[list(e) for e in ledger], [list(f) for f in found], balances]`,
  });
})();
// ==== hld.leaderboard ====
// A place in a game is counted, not stored: every part of the path ahead gives one number, and only your own part is looked at one by one. So overtaking ten players changes two numbers.
(() => {
  // the path has 48 squares, 12 in a row. FIELD: where the other players stand; with n others, the first n of them play. The squares on which Pia can land are left out, so nobody shares a square
  const POSTS = 48, ME = 8, SIZES = [2, 3, 4, 6, 12, 24, POSTS], JUMPS = [2, 6, 11, 17, 25, 34, 39];
  const FIELD = [29, 11, 3, 16, 6, 38, 31, 34, 40, 20, 13, 18, 17, 30, 0, 15, 43, 45, 24, 32, 9, 23, 2, 7, 39, 4, 26, 37, 12, 36, 27, 35, 41, 22, 44, 5, 1, 46, 21, 28];
  const co = t => `<code>${t}</code>`, sum = L => L.reduce((a, b) => a + b, 0), upTo = n => [...Array(n).keys()], and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], many = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`, plus = L => L.length > 1 ? `${L.join(" + ")} = ${sum(L)}` : String(sum(L));
  const others = inp => FIELD.slice(0, inp.n), part = (p, z) => Math.floor(p / z), counts = (L, z) => upTo(POSTS / z).map(i => L.filter(p => part(p, z) === i).length);
  // what rank() looks at: the numbers of the parts ahead (nums, together x), and the others on the same part (own, those ahead: over)
  const ask = (L, me, z) => { const c = counts(L, z), home = part(me, z), up = upTo(c.length).filter(i => i > home), nums = up.map(i => c[i]), own = L.filter(p => part(p, z) === home).sort((a, b) => a - b), over = own.filter(p => p > me), x = sum(nums), all = x + over.length; return { up, nums, x, own, over, all, place: all + 1, cost: up.length + own.length }; };
  const total = (L, to, z) => ask(L, ME, z).cost + ask(L, to, z).cost, next = (L, v) => L[(L.indexOf(v) + 1) % L.length];

  PLAY({
    id: "hld.leaderboard",
    name: { e: "Pia overtakes ten players. How many numbers change?", c: "A rank is counted, not stored" },
    aim: { e: "See how Pia finds out her place without asking every single player.", c: "See how a rank can be counted without comparing every single score." },
    link: { e: "The squares are the points, the parts of the path are ranges of points. Each helper keeps one count ready, as on the small boxes of the lesson. A place is a rank.", c: "The scores are cut into shards by points. rank adds the lengths of all higher shards and compares only the scores in the player's own shard." },
    story: { e: "A giant board game in a garden: the players are the pieces. Pia can't see over the hedges. How many players are ahead of her?", c: "A game has too many players for one sorted set, so the scores are cut into ranges. How does one player get a rank?" },
    task: { e: "Find out how many answers Pia needs to know her place.", c: "Find out how many values rank() has to read." },
    press: { e: "Press Pia: she goes further. Press the helper: each gets more squares. After the highest number, it's 2 again.", c: "Press <code>pia</code> for more points. Press the shard for wider shards. After the highest number, it's 2 again." },
    watch: { e: "Which numbers change when Pia overtakes others? And who has to answer when she asks for her place?", c: "Which counts change when a player overtakes others? And what does <code>rank()</code> have to read?" },
    got: { e: "Nobody writes down a place. It's counted when somebody asks: every part ahead gives one number, and you look at single players only on your own part. So one move changes two numbers at most.", c: "No rank is stored. It's counted when somebody asks: every higher shard gives one number, and only the scores in the player's own shard are compared. So one update changes two shards at most." },
    quiz: { q: { e: "5,000 people run through a town, and all of them want to know their place at any moment. What should the helpers keep up to date?", c: "A game has millions of players, and any of them can ask for their rank after a match. What do you keep up to date?" },
      opts: [{ e: "The place of every runner", c: "The rank of every player, in a column" }, { e: "How many runners are on each part of the road", c: "How many players there are in each range of scores" }, { e: "A list of all runners, from first to last", c: "A list of all players, sorted again after each match" }], a: 1,
      why: { e: "Whenever somebody overtakes, places change and the list is wrong. But a number changes only when a runner comes to the next part, and a place can be counted from the numbers when somebody asks.", c: "One match can change thousands of ranks, and sorting again touches everybody, but at most two counts change. A sorted set keeps such counts inside, for groups of groups, so an update and a rank both take O(log n)." } },
    start: { size: 6, jump: 17, n: 27 },
    turn: { inp: { size: 12, jump: 25, n: 20 }, e: "Fewer players, and each helper has 12 squares now. How many answers does Pia need?", c: "Fewer players, and each shard covers 12 points now. How many values does rank() read?" },
    inputs: [
      { k: "size", n: { e: "Squares for each helper", c: "WIDTH (points per shard)" }, t: "pick", num: true, opts: SIZES.map(z => [z, { e: z === POSTS ? "all 48" : String(z), c: String(z) }]) },
      { k: "jump", n: { e: "Pia goes on (squares)", c: "New points for pia" }, t: "pick", num: true, opts: JUMPS.map(j => [j, String(j)]) },
      { k: "n", n: { e: "Other players", c: "Other players" }, t: "range", min: 6, max: FIELD.length },
    ],
    tries: [
      { n: { e: "Many more helpers: one for every 2 squares", c: "Many small shards: WIDTH = 2" }, inp: { size: 2, jump: 17, n: 27 } },
      { n: { e: "One helper for all squares", c: "One shard for everybody" }, inp: { size: POSTS, jump: 17, n: 27 } },
      { n: { e: "40 other players instead of 27", c: "40 other players instead of 27" }, inp: { size: 6, jump: 17, n: 40 } },
    ],
    random(r) { const one = L => L[Math.floor(r() * L.length)]; return { size: one([2, 3, 4, 4, 6, 6, 12, 12, 24, POSTS]), jump: one(JUMPS.slice(1)), n: 10 + Math.floor(r() * 31) }; },
    hint: { e: "Press Pia or the helper in the picture. Or change how many others play.", c: "Press pia or the shard in the picture. Or change how many others play." },
    code: ({ size }) => R`WIDTH = ${size}  # points per shard
shards = [set() for _ in range(48 // WIDTH)]
score = {}

def join(player, points):
    score[player] = points
    shards[points // WIDTH].add(player)

def add(player, points):
    shards[score[player] // WIDTH].remove(player)
    join(player, score[player] + points)

def rank(player):
    mine, home = score[player], score[player] // WIDTH
    higher = 0
    for shard in shards[home + 1:]:
        higher += len(shard)  # one number per shard
    for other in shards[home] - {player}:
        if score[other] > mine:
            higher += 1
    return higher + 1`,
    run(inp, add) {
      const { size: z, jump, n } = inp, L = others(inp), to = ME + jump, A = ask(L, ME, z), B = ask(L, to, z), home = part(ME, z), goal = part(to, z), moved = home !== goal, one = z === POSTS, C = counts([...L, ME], z), D = counts([...L, to], z), past = L.filter(p => p > ME && p < to), k = past.length, pia = co("pia"), P = POSTS / z;
      const s = { me: ME, nums: false, up: [], own: [], walk: false, signs: false, place: null, first: null, second: null, changed: null };
      const u = A.up.length, w = A.own.length, h = A.over.length, say = (x, y) => x && y ? `${x} + ${y} = ${x + y}` : String(x + y), are = m => m === 1 ? "is" : "are", every = m => m === 2 ? "both" : "all", range = w === 1 ? `${A.x + 1} or ${A.x + 2}` : `between ${A.x + 1} and ${A.x + 1 + w}`;

      add(null, s, `Pia stands on square ${ME} until it's her turn, and tall hedges hide the others. To find out her place, she could call to all ${n} of them, and each would have to say which square they're on.`,
        `${n + 1} players have between 0 and 47 points, and ${pia} has ${ME}. From the scores alone, a program would have to compare all ${n} others with hers each time she asks for her rank.`);
      s.nums = true;
      add([6, 7], s, `${one ? "The whole path is one part, with one helper." : `The path is cut into parts of ${z} squares, and every part has a helper.`} The helper keeps one number up to date: how many players are on this part.`,
        one ? `With ${co("WIDTH = 48")} there is only one shard, a set with all players in it. Its ${co("len()")} is one number that is always ready.` : `The scores are cut into ranges of ${z} points. Every range is a shard, a set with its players, and its ${co("len()")} is one number that is always ready.`);

      // first question: the parts ahead, then her own part
      if (u) {
        s.up = A.up; s.first = u;
        add([14, 15, 16, 17], s, `${u === 1 ? `The one helper ahead calls out the number ${A.x}` : u < 8 ? `The ${u} helpers ahead call out their numbers: ${plus(A.nums)}` : `The ${u} helpers ahead call out their numbers, and together that's ${A.x}`}. So ${A.x} players are ahead for sure, ${w ? `and with ${w === 1 ? "one other" : `${w} others`} on Pia's own part, her place must be ${range}` : "and it doesn't matter who they are"}.`,
          `Everybody in a higher shard has more points, so ${co("len(shard)")} is enough: ${u === 1 ? `it's ${A.x}` : u < 8 ? plus(A.nums) : `${u} numbers, together ${A.x}`}, and not one score was read. ${w ? `With ${w === 1 ? "one other" : `${w} others`} in her own shard, her rank must be ${range}.` : `It doesn't matter who these players are.`}`);
      }
      if (w) {
        const mixed = h && h < w, list = h > 4 ? `${h} of them are` : h ? `${and(A.over)} ${are(h)}` : null;
        s.own = A.own; s.first = A.cost;
        add([...(u ? [] : [14, 15, 16]), 18, 19, ...(h ? [20] : [])], s, `${one ? `The number ${n + 1} doesn't say who is ahead of Pia` : `On her own part, a number isn't enough, because ${mixed ? "some are ahead of Pia and some are behind" : "it doesn't say who is ahead of Pia"}`}. So ${w === 1 ? "the one other player there calls out a square" : `the ${w} others${one ? "" : " there"} call out their squares`}: ${list ? `${list} ahead of` : `${and(A.own)} ${are(w)} behind`} Pia's ${ME}.`,
          `${one ? `${co("len()")} only says that there are ${n + 1} players, not who has more points` : `In her own shard, ${co("len()")} isn't enough, because ${mixed ? "some have more points and some have fewer" : "it doesn't say who has more points"}`}. So the loop compares ${w === 1 ? "the one other score" : `the ${w} other scores`} with ${co("mine")}, which is ${ME}: ${list ? `${list} higher` : `${and(A.own)} ${are(w)} lower`}.`,
          { q: { e: `${w === 1 ? "One other player is" : `${w} others are`} on Pia's own part. What does she do about ${w === 1 ? "this one" : "them"}?`, c: `${w === 1 ? "One other player is" : `${w} others are`} in the same shard as ${pia}. What does ${co("rank()")} do about ${w === 1 ? "this one" : "them"}?` },
            opts: [{ e: "She counts everybody there: they are ahead, too", c: "It adds the length of this shard as well" }, { e: "She leaves out everybody there: only parts ahead count", c: "It skips this shard: only higher shards count" }, { e: "She asks everybody there: they can be ahead or behind", c: "It compares the scores: they can be higher or lower" }], a: 2,
            why: { e: "On the parts ahead, everybody is ahead, so one number is enough. Her own part is the only one where it can be both, so she has to look at single players only there.", c: "In a higher shard, everybody has more points, so one number is enough. Her own shard is the only one where it can be both, so scores are compared only there." } });
      }
      s.place = A.place; s.first = A.cost;
      add([...(w ? [] : [18]), 21], s, `${w ? `${say(A.x, h)} players are ahead, so Pia is in place ${A.place}.` : `Nobody else is on her own part, so it stays at ${A.x}, and Pia is in place ${A.place}.`} That took ${A.cost} answers${A.cost > n ? `, and without the helpers it would have been only ${n}.` : A.cost === n ? `, just as many as without ${one ? "the helper" : "helpers"}.` : w ? `, ${u} from ${u === 1 ? "a helper" : "helpers"} and ${w} from ${w === 1 ? "a player" : "players"}, and not ${n}.` : `, all from helpers, and not ${n}.`}`,
        `${w ? `${co("higher")} is ${say(A.x, h)}` : `Nobody else is in her own shard and ${co("higher")} stays ${A.x}`}, so ${co(`rank("pia")`)} returns ${A.place}. That took ${A.cost} values${A.cost > n ? `, and without shards it would have been only ${n}.` : A.cost === n ? ", just as many as without shards." : w ? `, ${many(u, "count")} and ${many(w, "score")}, and not ${n} scores.` : `, all of them counts, and not ${n} scores.`}`);

      // she moves on
      const thru = goal - home + 1, wrong = (moved ? [thru > 2 && [thru, `${thru}: on every part she comes through`, `${thru}: every shard on the way`], [k + 1, `${k + 1}: one for each player whose place changes`, `${k + 1}: one for each player whose rank changes`], [1, "1: only where she arrives", "1: only the shard she joins"]] : [[k + 1, `${k + 1}: one for each player whose place changes`, `${k + 1}: one for each player whose rank changes`], [1, "1: the helper of her part", "1: her own shard"]]).filter((x, i, W) => x && x[0] !== (moved ? 2 : 0) && W.findIndex(y => y && y[0] === x[0]) === i).slice(0, 2);
      const opts = [...wrong, moved ? [2, "2: where she leaves and where she arrives", "2: the shard she leaves and the shard she joins"] : [0, "None: she's still on the same part", "None: she's still in the same shard"]].sort((a, b) => a[0] - b[0]);
      Object.assign(s, { me: to, walk: true, up: [], own: [], place: null, changed: moved ? 2 : 0 });
      add([10, 11, 6, 7], s, `${k > 1 ? `Pia goes on ${jump} squares, past ${k} players.` : `A card lets Pia go on ${jump} squares, ${k ? "and she overtakes one player" : "but she overtakes nobody"}.`} ${moved ? `Only two helpers change their number: ${C[home]} becomes ${D[home]} where she leaves, and ${C[goal]} becomes ${D[goal]} where she arrives.` : `She's still with the same helper, so no number changes.`}`,
        `${co(`add("pia", ${jump})`)}: ${pia} overtakes ${k ? k === 1 ? "one player" : k + " players" : "nobody"}. ${moved ? `Only two shards change: ${C[home]} becomes ${D[home]} in the one she leaves, and ${C[goal]} becomes ${D[goal]} in the one she joins.` : `She stays in the same shard, so no count changes.`}`,
        k > 1 ? { q: { e: `A card lets Pia go on ${jump} squares, and she overtakes ${k} players. How many helpers have to change their number?`, c: `${co(`add("pia", ${jump})`)}: she overtakes ${k} players. In how many shards does ${co("len()")} change?` },
          opts: opts.map(([, e, c]) => ({ e, c })), a: opts.findIndex(x => x[0] === (moved ? 2 : 0)),
          why: moved ? { e: "A helper only counts how many are there. Those she overtakes stay where they are, and on a part in between she comes and goes again.", c: `A shard only knows who is in it. The overtaken players stay in their shards, and ${co("add()")} never touches the shards in between.` } : { e: "A helper only counts how many are there, not who is in front. She's still there, and so are the others.", c: `A shard only knows who is in it, not in which order. ${co("pia")} leaves it and joins it again.` } } : null);

      // second question
      const u2 = B.up.length, w2 = B.own.length, h2 = B.over.length;
      Object.assign(s, { walk: false, up: B.up, second: u2 });
      add([14, 15, 16, ...(u2 ? [17] : [])], s, `Pia wants to know her place again. ${!u2 ? one ? `The only helper still says ${n + 1}, and that still doesn't tell her who is ahead.` : "Now no part is ahead of hers, so no helper has to answer." : u2 === 1 ? `${moved ? "Now only" : "Still"} one part is ahead of hers, and the helper there says ${B.x}.` : `${moved ? "Now" : "Still"} ${u2} parts are ahead of hers, and the helpers there say ${u2 < 8 ? plus(B.nums) : `${B.x} in all`}.`}`,
        `${co(`rank("pia")`)} again: ${!u2 ? one ? `there is no higher shard, so ${co("higher")} is still 0.` : `now no shard is higher, so ${co("higher")} stays 0.` : u2 === 1 ? `${moved ? "now only" : "still"} one shard is higher, and its ${co("len()")} is ${B.x}.` : `${moved ? "now" : "still"} ${u2} shards are higher, and their lengths add up${u2 < 8 ? `: ${plus(B.nums)}` : ` to ${B.x}`}.`}`);
      Object.assign(s, { own: B.own, place: B.place, second: B.cost });
      add([18, ...(w2 ? [19] : []), ...(h2 ? [20] : []), 21], s, `${!w2 ? "Nobody else is on her own part." : w2 === 1 ? `The other player on her own part is ${h2 ? "ahead" : "behind"}.` : h2 === 0 || h2 === w2 ? `The ${w2} others on her own part are ${every(w2)} ${h2 ? "ahead" : "behind"}.` : `On her own part, ${h2} of the ${w2} others ${are(h2)} ahead.`} So ${B.all ? `${say(B.x, h2)} ${B.all === 1 ? "player is" : "players are"} ahead, and Pia is in place ${B.place}` : "nobody is ahead, and Pia is in place 1"}, ${B.cost ? `after ${many(B.cost, "answer")}` : "without a single answer"}.`,
        `${!w2 ? "Nobody else is in her own shard." : w2 === 1 ? `The other score in her own shard is ${h2 ? "higher" : "lower"} than ${to}.` : h2 === 0 || h2 === w2 ? `The ${w2} other scores in her own shard are ${every(w2)} ${h2 ? "higher" : "lower"} than ${to}.` : `In her own shard, ${h2} of the ${w2} other scores ${are(h2)} higher than ${to}.`} So ${co("higher")} is ${say(B.x, h2)} and the rank is ${B.place}, ${B.cost ? `after ${many(B.cost, "value")}` : "and nothing had to be read"}.`);

      // the other way: everybody's place is written down
      const T = SIZES.map(v => [total(L, to, v), v]).sort((a, b) => a[0] - b[0])[0], all = A.cost + B.cost;
      Object.assign(s, { signs: true, up: [], own: [] });
      add(null, s, `If everybody held up a sign with their place, ${k ? `${k + 1} signs` : "no sign"} would have to change now, ${k ? `and the helpers changed ${moved ? "only 2 numbers" : "nothing"}` : `because Pia overtook nobody, and the helpers changed ${moved ? "2 numbers" : "nothing"}`}. ${all > 2 * n ? `But asking took ${A.cost} and ${B.cost} answers, and with only ${n} others it would be quicker to ask everybody.` : all - T[0] > 4 ? `But Pia needed ${all} answers in all, because ${z < T[1] ? "so many helpers have to answer" : "so many players are on her own part"}: with a helper for every ${T[1]} squares, it would have been ${T[0]}.` : "A place isn't written down anywhere: it's counted when somebody wants to know it."}`,
        `With a ${co("rank")} column, ${k ? `${k + 1} rows` : "no row"} would have to change now, ${k ? `and here ${moved ? "only two shards" : "no count"} changed` : `because nobody was overtaken, and here ${moved ? "two shards" : "no count"} changed`}. ${all > 2 * n ? `But the two ranks took ${A.cost} and ${B.cost} values, and with only ${n} others it would be quicker to compare all scores.` : all - T[0] > 4 ? `But the two ranks took ${all} values in all, because ${z < T[1] ? "there are so many shards" : "so many players are in her own shard"}: with ${co(`WIDTH = ${T[1]}`)}, it would have been ${T[0]}.` : "A rank isn't stored anywhere: it's counted when somebody asks for it."}`,
        k > 1 && k < n ? { q: { e: "Imagine that every player holds up a sign with their own place. How many signs are wrong after this move?", c: `Imagine a ${co("rank")} column with everybody's rank instead. How many rows are wrong after this ${co("add()")}?` },
          opts: [{ e: "1: only Pia's", c: "1: only the row of pia" }, { e: `${k + 1}: Pia's, and one for each player she overtook`, c: `${k + 1}: pia, and each player she overtook` }, { e: `${n + 1}: everybody's`, c: `${n + 1}: all rows` }], a: 1,
          why: { e: `Everybody she overtook is one place further back now, and Pia is ${k} places further on. The others keep their place.`, c: `Everybody she overtook has a rank that is worse by one now, and ${co("pia")} is ${k} ranks better. The others keep their rank.` } } : null);
      return [A.place, C, B.place, D];
    },
    tap(k, s, inp) { return { inp: k === "pia" ? { ...inp, jump: next(JUMPS, inp.jump) } : { ...inp, size: next(SIZES, inp.size) } }; },
    draw(s, { inp, code }) {
      const { size: z, jump, n } = inp, L = others(inp), me = s.me, home = part(ME, z), goal = part(ME + jump, z), C = counts([...L, ME], z), N = counts([...L, me], z), nodes = [], edges = [];
      const row = p => Math.floor(p / 12), X = p => row(p) % 2 ? 334 - 28 * (p % 12) : 26 + 28 * (p % 12), Y = r => 276 - 62 * r, turn = r => r % 2 ? 8 : 352;   // even rows run to the right, odd rows back to the left
      const at = (x, y) => { const k = `h${nodes.length}`; nodes.push({ k, x, y, hide: true, v: "" }); return k; }, line = (k, x1, y1, x2, y2, o = {}) => edges.push({ k, a: at(x1, y1), b: at(x2, y2), ...o });
      const word = (k, x, y, v) => ({ k, x, y, r: Object(0), v });   // Object(0): a circle of radius 0 isn't drawn at all, so only the word is left

      // the path, and the hedges between its rows
      for (const r of upTo(4)) { line("p" + r, r ? turn(r - 1) : 26, Y(r), r < 3 ? turn(r) : 26, Y(r)); if (r < 3) { line("t" + r, turn(r), Y(r), turn(r), Y(r + 1), { dir: true }); if (!code) line("g" + r, r % 2 ? 24 : 3, Y(r) - 43, r % 2 ? 357 : 336, Y(r) - 43, { cls: "ok" }); } }
      // the way she just went
      if (s.walk) for (const r of upTo(4)) { const a = row(ME), b = row(me); if (r >= a && r <= b) line("w" + r, r === a ? X(ME) : turn(r - 1), Y(r), r === b ? X(me) : turn(r), Y(r), { cls: "on" }); if (r >= a && r < b) line("v" + r, turn(r), Y(r), turn(r), Y(r + 1), { cls: "on" }); }
      // one line with one number over each part of the path. A part of 24 or 48 squares goes round the corner
      if (s.nums) for (const i of upTo(POSTS / z)) {
        const a = row(i * z), b = row(i * z + z - 1), y = r => Y(r) - 27, cls = s.up.includes(i) || s.walk && home !== goal && (i === home || i === goal) ? "on" : "", v = s.walk && C[i] !== N[i] ? `${C[i]} → ${N[i]}` : String(N[i]);
        if (a === b) { const xs = [X(i * z), X(i * z + z - 1)]; line("n" + i, Math.min(...xs) - 10, y(a), Math.max(...xs) + 10, y(a), { v, cls }); }
        else for (let r = a; r <= b; r++) { const end = q => q % 2 ? 12 : 348, from = r === a ? r % 2 ? 344 : 16 : end(r - 1), to = r === b ? r % 2 ? 16 : 344 : end(r); line(r === a ? "n" + i : `n${i}-${r}`, from, y(r), to, y(r), r === a ? { v, cls } : { cls }); if (r < b) line(`c${i}-${r}`, end(r), y(r), end(r), y(r + 1), { cls }); }
      }

      const place = p => 1 + L.filter(q => q > p).length + (me > p ? 1 : 0), past = p => p > ME && p < me;
      const piece = (p, i) => ({ k: "o" + i, x: X(p), y: Y(row(p)), r: 10, v: s.signs ? place(p) : s.own.includes(p) ? p : "", cls: s.signs ? past(p) ? "on" : "" : s.own.includes(p) && p > me || s.up.includes(part(p, z)) || s.walk && past(p) ? "seen" : "" });
      nodes.push(...upTo(POSTS).filter(p => p !== me && !L.includes(p)).map(p => ({ k: "q" + p, x: X(p), y: Y(row(p)), r: 3, v: "" })), ...L.map(piece),
        { k: "pia", x: X(me), y: Y(row(me)), r: 15, v: code ? "pia" : "Pia", cls: "on", tap: "pia", lbl: code ? `pia gets ${jump} points. Press for more` : `Pia goes on ${jump} squares. Press for more` },
        word("start", code ? 38 : 26, 300, code ? "0 points" : "start"), ...(code ? [word("fin", 42, 34, "47 points")] : [{ k: "fin", x: 24, y: 26, pw: 34, pic: "flag", lab: "right", v: "finish" }]),
        { k: "help", x: 196, y: 26, pw: 40, pic: code ? "database" : "person", lab: "right", v: code ? "1 shard" : "1 helper", sub: code ? `for every ${z} points` : z === POSTS ? "for all 48 squares" : `for every ${z} squares`, tap: "size", lbl: code ? `One shard for every ${z} points. Press for wider shards` : `One helper for every ${z} squares. Press for more squares` });
      const know = v => v === null ? "?" : v, read = s.second === null ? know(s.first) : `${s.first}, then ${s.second}`;
      return [
        { t: "graph", k: "path", h: 308, mw: 480, cap: code ? `score["pia"] is ${me}, rank("pia") is ${know(s.place)}` : s.signs ? `Everybody's place. Pia is in place ${s.place} of ${n + 1}` : `Pia is on square ${me}. Her place: ${s.place ? `${s.place} of ${n + 1}` : "?"}`, alt: code ? "The scores from 0 to 47 in four rows, cut into shards, with the number of players in each" : "The winding path with the players on it, and the number of players on each part", nodes, edges },
        { t: "vars", k: "sum", items: code ? [["values read", read], ["without shards", n], ["counts changed", know(s.changed)]] : [["Answers", read], ["Without helpers", n], ["Numbers changed", know(s.changed)]] },
      ];
    },
    goals: [
      { n: { e: "With two helpers or more, overtake at least 8 players, and no number changes", c: "With two shards or more, overtake at least 8 players, and no count changes" }, hint: { e: "A number changes only when Pia leaves her part. How long must a part be?", c: "A count changes only when pia leaves her shard. How wide must a shard be?" }, how: { e: "Each helper has 24 squares now. Pia goes from 8 to 19 and passes 8 others, but stays on the same part, so no number changes.", c: "Each shard covers 24 points now. pia goes from 8 to 19 and overtakes 8 others, but stays in the same shard, so no count changes." }, ok: x => x.end && x.inp.size < POSTS && x.s.changed === 0 && others(x.inp).filter(p => p > ME && p < x.s.me).length >= 8, by: { inp: { size: 24, jump: 11, n: 40 } } },
      { n: { e: "With 27 other players or more, find out both of Pia's places with at most 12 answers in all", c: "With 27 other players or more, let both calls of rank() read at most 12 values in all" }, hint: { e: "The second time, she needs fewer answers if fewer parts are ahead of her.", c: "The second call reads fewer values if fewer shards are higher." }, how: { e: "Pia goes on 34 squares to 42. Then only very few are ahead of her or on her part, so the second time takes at most 2 answers.", c: "pia gets 34 more points, so 42. Then only very few are higher or in her shard, so the second call reads at most 2 values." }, ok: x => x.end && x.inp.n >= 27 && x.s.first + x.s.second <= 12, by: { inp: { size: 6, jump: 34, n: 27 } } },
      { n: { e: "Make the helpers useless: the first time Pia asks, it takes more answers than there are other players", c: "Make the shards useless: the first rank() reads more values than there are other players" }, hint: { e: "Many helpers and few players: then the helpers alone have more to say than the players would.", c: "Many shards and few players: then reading the counts alone takes longer than reading the scores." }, how: { e: "Each helper has only 3 squares, and there are only 12 other players. So 13 helpers ahead call out a number, more than all players.", c: "Each shard covers only 3 points, and there are only 12 other players. So 13 counts are read, more than there are scores." }, ok: x => x.end && x.s.first > x.inp.n, by: { inp: { size: 3, jump: 17, n: 12 } } },
    ],
    think: ["Ask what one change does to all the others. A new score changes one player, but also the rank of everybody they overtake. <b>So store the score, and count the rank when somebody asks.</b>", "Count in groups. A group that is completely ahead of you needs only one number, however many are in it.", "Look for a good size. Small groups mean many numbers to add up, and big groups mean many single players to look at.", "Groups of groups need even fewer steps. A sorted set works like this inside, so as long as the whole board fits on one server, it does all of this for you."],
    life: ["A car park shows how many spaces are free on each floor. When a car comes or goes, only the sign of that floor changes.", "On a school trip, each bus counts its own children. If a child changes to another bus, two numbers change, and the total is still easy to add up.", "At an airport, the queue winds between ropes. To know how many are ahead of you, take the full rows, and count single people only in your own row."],
    map: [["A player's square", "<code>score[player]</code>: the points of a player"], ["A part of the path with one helper", "A shard: one range of scores, <code>WIDTH</code> points wide. In a real system, each shard is a sorted set of its own"], ["The helper's number", "<code>len(shard)</code>. For a sorted set in Redis: <code>ZCARD</code>"], ["Pia goes on to another part", "<code>add()</code>: out of the old shard, into the new one"], ["Pia finds out her place", "<code>rank()</code>: the counts of the higher shards, plus the position within the player's own shard. Inside one sorted set: <code>ZREVRANK</code>"], ["What Pia knows before anybody on her own part answers", "An approximate rank, from the counts alone. Far down the board, that's often good enough"], ["A sign with everybody's place", "A <code>rank</code> column: one new score can change thousands of rows"]],
    limit: "The numbers are small and invented. A real shard holds a great many players and is a sorted set itself, so even there nobody looks at every player. Here nobody shares a square. In a game, many players have the same score, so you need a rule: the same rank for all of them, or a tie-break. Many players can also crowd into one range, so real ranges aren't all equally wide. And the others play on, so a rank is soon out of date.",
    pre: `FIELD = [${FIELD.join(", ")}]`,
    py: ({ jump, n }) => `for i, points in enumerate(FIELD[:${n}]):
    join("p" + str(i + 1), points)
join("pia", ${ME})
first, before = rank("pia"), [len(shard) for shard in shards]
add("pia", ${jump})
RESULT = [first, before, rank("pia"), [len(shard) for shard in shards]]`,
  });
})();
// ==== hld.docs ====
// Operational transformation: two people change their own copies at the same moment. A position only holds for the text its sender saw, so it is moved before it is used.
(() => {
  const BASE = "rdaxr", MAX = 7, NAME = { a: "Ana", b: "Ben" }, SHE = { a: "she", b: "he" }, HER = { a: "her", b: "his" }, BRINGS = { a: "a", b: "r" };
  const PIC = { r: "moon", d: "bell", a: "sun", x: "leaf" }, A = { r: "a moon", d: "the bell", a: "a sun", x: "the leaf" };
  const co = t => `<code>${t}</code>`, big = t => t[0].toUpperCase() + t.slice(1), no = w => w === "a" ? "b" : "a", txt = row => row.map(x => x.v).join(""), the = v => `the ${PIC[v]}`;
  const opt = (...L) => L.map(([e, c]) => ({ e, c: c === undefined ? e : c })), once = (s, k, q) => s.asked[k] ? null : (s.asked[k] = 1, q);
  const beads = () => [...BASE].map((v, i) => ({ k: "s" + i, v }));
  // an operation as Python shows it, as the message says it, and as it stands on its small card
  const py = o => `("${o.kind}", ${o.pos}, "${o.kind === "ins" ? o.v : ""}")`, msg = o => o.kind === "ins" ? `I put in ${A[o.v]}, as number ${o.pos + 1}` : `I took out number ${o.pos + 1}`;
  const card = (o, C, who) => who + (C ? py(o) : o.kind === "ins" ? `${PIC[o.v]} in at ${o.pos + 1}` : o.kind === "del" ? `number ${o.pos + 1} out` : "nothing to do");

  // the two functions of the program, on rows of beads, and the lines they run
  const apply = (row, o) => o.kind === "ins" ? [...row.slice(0, o.pos), { k: o.k, v: o.v }, ...row.slice(o.pos)] : o.kind === "del" ? row.filter((_, i) => i !== o.pos) : row.slice();
  const transform = (op, by) => {
    const o = { ...op };
    if (by.kind === "ins") { if (by.pos < o.pos || by.pos === o.pos && (o.kind === "del" || by.v < o.v)) o.pos++; }
    else if (by.pos < o.pos) o.pos--;
    else if (by.pos === o.pos && o.kind === "del") o.kind = "noop";
    return o;
  };
  const APPLY = { ins: [2, 3, 4], del: [2, 3, 5, 6], noop: [2, 3, 5, 7] };
  const MOVE = (op, by) => by.kind === "ins" ? [11, 12, 13, 14, 15, ...(transform(op, by).pos > op.pos ? [16] : []), 21] : [11, 12, 13, 17, ...(by.pos < op.pos ? [18] : [19, ...(transform(op, by).kind === "noop" ? [20] : [])]), 21];

  // somebody changes their own row: it happens at once, and a message goes off
  function change(s, w, kind, i, add, lead) {
    const N = NAME[w], O = NAME[no(w)], row = s.row[w], n = row.length, v = kind === "ins" ? BRINGS[w] : row[i].v, op = { kind, pos: i, v, k: kind === "ins" ? "n" + ++s.n : row[i].k };
    if (!s.op.a && !s.op.b) s.base = row.slice();
    s.row[w] = apply(row, op); s.op[w] = op; s.card[w] = { op, at: 96 }; s.hit = null; s.res = ""; s.last = null; s.ev.push(["op", w, [kind, i, kind === "ins" ? v : ""]]);
    const back = kind === "ins" ? n - i : n - i - 1, rest = back ? `the ${back === 1 ? "number of the bead behind it goes" : `numbers of the ${back} beads behind it go`} ${kind === "ins" ? "up" : "down"} by one` : "";
    const next = lead !== undefined ? "" : s.op[no(w)] ? " Now both messages are on their way." : ` Change ${O}'s row too, or let the message arrive.`;
    add(APPLY[kind], s, `${lead || ""}${N} ${kind === "ins" ? `puts in ${A[v]}. It's number ${i + 1} now, and ${rest}` : `takes out number ${i + 1}, ${A[v]}${rest ? `, and ${rest}` : ""}`}. ${big(HER[w])} message: "${msg(op)}."${next}`,
      `${lead || ""}${N}'s own copy changes at once: ${co(`apply(text, ${py(op)})`)} gives ${co(txt(s.row[w]))}. ${lead ? `${O}'s copy doesn't know about it.` : `Then the operation is sent to ${O}.`}`);
  }

  // w reads the other's message and follows it: just as it is, or after counting again
  function read(s, w, ops, add) {
    const o = no(w), N = NAME[w], O = NAME[o], she = SHE[w], her = HER[w], She = big(she), Her = big(her), op = ops[o], mine = ops[w], count = s.rule === "count", row = s.row[w];
    const t = mine ? transform(op, mine) : op, use = count ? t : op, p = op.pos + 1, u = use.pos + 1, tp = t.pos + 1, up = t.pos > op.pos, moved = t.pos !== op.pos, gone = t.kind === "noop";
    const hit = use.kind === "del" ? row[use.pos] : null, own = mine && mine.kind === "ins" ? mine.k : "", tie = !!mine && op.kind === "ins" && mine.kind === "ins" && op.pos === mine.pos, too = w === "b" ? ", too" : "";
    const good = txt(apply(row, use)) === txt(apply(row, t)), luck = !count && moved && good; s.f[w] = { gone, luck, tie, none: use.kind === "del" && !hit, own: !!hit && !count && hit.k === own };
    const all = [...(count && mine ? [24, 25, ...MOVE(op, mine)] : [24]), 26, ...APPLY[use.kind]], cut = all.lastIndexOf(26);
    const tell = `${O}'s message says: "${msg(op)}."`, took = mine ? `${N} has ${mine.kind === "ins" ? `put in ${A[mine.v]}, as number ${mine.pos + 1}` : `taken out number ${mine.pos + 1}`}` : "", beh = mine && mine.pos > op.pos ? "was behind it" : "wasn't in front of it";
    const mineC = mine ? `${N}'s own ${mine.kind === "ins" ? "insert" : "delete"} at ${mine.pos}` : "", dir = up ? "up" : "down", less = up ? "more" : "less";
    s.log.push({ k: s.log.length, e: card(op, false, O + ": "), c: `${N.toLowerCase()}: theirs = ${py(op)}`, se: use.kind === "noop" ? "nothing to do" : `${use.kind === "del" && !hit ? "nothing taken out" : count && moved ? `is ${u} here` : `followed as ${u}`}${good ? "" : ", wrong"}`, sc: use.kind === "noop" ? "no change" : `${use.kind === "del" && !hit ? "nothing deleted" : `applied at ${use.pos}`}${good ? "" : ", wrong"}`, bad: !good });
    s.args = { w, mine, theirs: op, used: use };
    // look: the bead that will be taken out is marked. put: the message is followed
    const show = () => { s.card[o] = { op: use, at: w === "a" ? 79 : 113, here: count && (moved || gone) }; };
    const look = (lines, e, c, q) => { show(); s.hit = { w, k: hit.k }; add(lines, s, e, c, q); };
    const put = (lines, e, c, q) => { s.row[w] = apply(s.row[w], use); show(); s.hit = use.kind === "ins" ? { w, k: use.k } : null; add(lines, s, e, c, q); s.card[o] = null; s.hit = null; s.args = null; };
    const which = (kind, end) => ({ q: { e: `${tell} ${took}. Which number does ${she} use, now that ${she} counts again?`, c: `${N} has already applied ${co(py(mine))}. What does ${co("transform")} make of ${co(py(op))}?` }, opts: opt(...[p - 1, p, p + 1].filter(x => x > 0).map(x => [`Number ${x}`, `("${kind}", ${x - 1}, "${end}")`])), a: (p > 1 ? 1 : 0) + (up ? 1 : -1), why: { e: `${up ? "One bead more in front means one number more." : "One bead less in front means one number less."} So what ${O} calls number ${p} is number ${u} here.`, c: `${up ? "One character more in front of it: 1 is added." : "One character less in front of it: 1 is taken away."} So position ${op.pos} is position ${use.pos} here.` } });
    const stay = { q: { e: `${tell} ${took}. Does ${she} have to change the number${too}?`, c: `${N} has applied ${co(py(mine || op))}. Does ${co("transform")} have to change ${co(py(op))}?` }, opts: opt([`No, it stays ${p}`, `No, it stays ${op.pos}`], ["Yes, by one on both sides"]), a: 0, why: { e: `${Her} own change ${beh}. Only what happens in front of a place gives it another number.`, c: "Only what happens in front of a position moves it." } };

    if (op.kind === "del") {
      const M = op.v, H = hit && (hit.k === own ? `${her} own new ${PIC[hit.v]}` : A[hit.v]);
      if (gone && count) return put(all, `${O} means the bead that ${N} has taken out as well. It's gone already, so nothing is left to do. If ${she} followed the number anyway, the next bead would be gone, too.`, `Both deleted the same character. So ${co("transform")} turns the operation into ${co('"noop"')}, and ${co("apply")} leaves the text as it is.`,
        once(s, "gone", { q: { e: `${tell} But ${N} has just taken out the same bead. What does ${she} do now?`, c: `${co(py(op))} arrives, but ${N} has deleted the same character. What should ${co("transform")} return?` }, opts: opt([`${She} takes out number ${p}`, `${py(op)}: the same position`], [`${She} takes out number ${p > 1 ? p - 1 : p + 1}`, `("del", ${op.pos ? op.pos - 1 : 1}, ""): moved by one`], ["Nothing: that bead is gone", `("noop", ${op.pos}, ""): nothing to do`]), a: 2, why: { e: `Whatever is number ${p} now is another bead, and nobody wants to lose that one.`, c: "The character is gone. Deleting anything else would lose a character that nobody deleted." } }));
      if (!hit) return put(all, gone ? `${O} means the bead that ${N} took out as well. ${Her} row has no number ${p} any more, so nothing happens. This time that's right.` : `${N} looks for number ${p}, but ${her} row has only ${row.length} ${row.length === 1 ? "bead" : "beads"} now. ${O} means ${A[M]}, and that's number ${tp} here. So nothing is taken out.`, `Position ${op.pos} is behind the end of ${N}'s text, so ${co("apply")} takes nothing out. ${gone ? "Here that's right, because the character is gone already." : `The ${co(M)} that ${O} means is at position ${t.pos} now.`}`);
      if (!count && (moved || gone)) {
        const like = hit.v === M && !gone, second = gone && w === "b" && s.f.a.gone;
        look([24, 26, 2], gone ? `${tell} But ${N} has taken out the same one. In ${her} row, number ${p} is ${H} now, and nobody wants to lose that.` : like ? `${N} counts to ${p} in ${her} row and finds ${H}. ${O} means another ${PIC[M]}, number ${tp} here. They look the same, so nobody will notice.` : `${N} counts to ${p} in ${her} row and finds ${H}. But ${O} means ${A[M]}. ${mine.kind === "ins" ? `${N}'s new ${PIC[mine.v]} is in front of it and has moved it up by one` : `${N} has taken one out in front of it, so it has moved down by one`}: it's number ${tp} here.`,
          gone ? `${N} has deleted that character as well. With ${co("recount=False")} the position is used as it is, and ${co(hit.v)} is at position ${op.pos} now.` : `${co("recount")} is False, so ${co(py(op))} is applied as it is. In ${N}'s text, ${co(hit.v)} is at position ${op.pos}. The ${co(M)} that ${O} means is at ${t.pos}, because ${mineC} is in front of it.`,
          gone || like ? null : once(s, "which", { q: { e: `${tell} Which bead does ${N} take out?`, c: `${co(py(op))} arrives, and ${co("recount")} is False. Which character does ${N}'s copy lose?` }, opts: opt([`${big(A[M])}: that's what ${O} means`, `${M}: that's what ${O} means`], [`${big(H)}: number ${p} in ${her} row`, `${hit.v}: position ${op.pos} in ${N}'s copy`], [`None: ${she} asks ${O} first`, "None: the position is checked first"]), a: 1, why: { e: `${She} can only count in ${her} own row. There, number ${p} is another bead by now.`, c: `${co("apply")} knows nothing but the number, and ${N}'s copy has changed since ${O} counted.` } }));
        return put([3, 5, 6], `${She} takes out number ${p}, as the message says. ${second ? `Now ${her} row has lost two beads as well.` : gone ? "Now two beads are gone, though both friends meant the same one." : like ? "It's the wrong one of two that look the same. The row comes out right, but only by luck." : `${hit.k === own ? big(H) : big(the(hit.v))} is gone, which nobody wanted, and ${A[M]} is still there.`}`,
          `${N}'s copy is ${co(txt(apply(row, use)))} now. ${gone ? "Two characters are gone, though both people deleted the same one." : like ? "It lost the wrong one of two equal characters, so nobody can see it." : `It lost ${co(hit.v)}, and the ${co(M)} is still there.`}`);
      }
      if (count && moved) {
        look(all.slice(0, cut), `${O} said ${p}, but ${SHE[o]} couldn't know what ${N} had done. ${mine.kind === "ins" ? `${N}'s new ${PIC[mine.v]} is in front of it and has moved it up by one` : `${N} has taken one out in front of it, so it has moved down by one`}. So ${she} counts one ${less}: number ${u}, ${H}.`, `${co("transform")}: ${mineC} is in front of it, so ${co("pos")} goes ${dir} by 1. ${co(py(op))} becomes ${co(py(t))}, and that's the ${co(M)} that ${O} means.`, once(s, "num", which("del", "")));
        return put(all.slice(cut), `${N} takes out number ${u}. Now ${the(M)} that ${O} meant is gone.`, `${co("apply")} takes out position ${use.pos}. ${N}'s copy is ${co(txt(apply(row, use)))} now, without the ${co(M)} that ${O} meant.`);
      }
      return put(all, !mine ? `${N} takes out number ${p}, ${A[M]}. ${She} hasn't changed anything in the meantime, so the number is still right.` : count ? `${N} counts again${too}. But ${her} own change ${beh}, so number ${p} is still ${A[M]}, and ${she} takes it out.` : `${N} takes out number ${p}, ${A[M]}. That's the one ${O} means, because ${her} own change ${beh}.`,
        !mine ? `${co("mine")} is None: ${N} has changed nothing that ${O} doesn't know. So the position is still right.` : `${mineC} ${beh.replace("was", "is")}, so ${count ? `${co("transform")} leaves the operation as it is` : "the position is still right"}. The ${co(M)} is gone.`, mine && count ? once(s, "stay", stay) : null);
    }

    const V = op.v, m = mine && PIC[mine.v];
    if (!count && moved) return put(all, tie ? `${N} puts ${A[V]} in at number ${p}, as the message says. That's where ${her} own new ${m} is, so ${the(V)} lands in front of it.` : `${N} puts ${A[V]} in at number ${p}, as the message says. But ${mine.kind === "ins" ? `${her} own new ${m} is in front of that place` : `${she} has taken one out in front of that place`}, so ${the(V)} lands one place too far ${up ? "left" : "right"}.${luck ? " The bead next to it looks the same, so nobody will notice." : ""}`,
      `${co("recount")} is False, so the ${co(V)} goes in at position ${op.pos} as it is. ${tie ? `${N}'s own ${co(mine.v)} is there, and the ${co(V)} lands in front of it.` : `But ${mineC} is in front of it, so the right position is ${t.pos} now.${luck ? " Its neighbour is the same character, so nobody can see it." : ""}`}`,
      tie || luck ? null : once(s, "which", { q: { e: `${tell} ${took}. Where does ${the(V)} land in ${her} row?`, c: `${co(py(op))} arrives, and ${co("recount")} is False. ${N} has applied ${co(py(mine))}. Where does the ${co(V)} land?` }, opts: opt([`Where ${O} wants it`], ["One place too far left"], ["One place too far right"]), a: up ? 1 : 2, why: { e: `There's one bead ${less} in front of it, so the place that ${O} means has another number here.`, c: `There's one character ${less} in front of it, so the place that ${O} means has another position here.` } }));
    if (count && moved) return put(all, tie ? `Both picked number ${p}. For that they've agreed: a sun goes before a moon. So ${N} puts ${the(V)} in behind ${her} ${m}, at number ${u}.` : `${O} said ${p}, but ${SHE[o]} couldn't know what ${N} had done. ${mine.kind === "ins" ? `${Her} new ${m} is in front of that place` : `${She} has taken one out in front of that place`}, so ${she} counts one ${less} and puts ${the(V)} in at number ${u}.`,
      tie ? `The same position twice: ${co(`"${mine.v}" &lt; "${V}"`)}, so ${N}'s own character goes first and ${co("pos")} goes up by 1. Any fixed rule will do that gives both sides the same order.` : `${co("transform")}: ${mineC} is in front of it, so ${co("pos")} goes ${dir} by 1. ${co(py(op))} becomes ${co(py(t))}.`,
      tie ? once(s, "tie", { q: { e: `Both have picked number ${p}. How can both rows get the same order?`, c: `Both inserted at position ${op.pos}. How do both copies get the same order?` }, opts: opt(["Each puts the other's bead first", "Each puts the other's character first"], ["By a fixed rule: the sun goes first", "By a fixed rule, such as a before r"], ["Whoever was quicker goes first"]), a: 1, why: { e: "Any rule will do that gives both rows the same order. Who was quicker doesn't help: neither of them can know for sure.", c: "Any fixed rule will do that gives both sides the same order. Who was quicker doesn't help: neither side can know that for sure." } }) : once(s, "num", which("ins", V)));
    return put(all, !mine ? `${N} puts ${A[V]} in at number ${p}. ${She} hasn't changed anything in the meantime, so the number is still right.` : tie ? (count ? `${N} has picked number ${p}, too. But a sun goes before a moon, so ${the(V)} stays number ${p}, in front of ${her} ${m}.` : `${N} puts ${the(V)} in at number ${p}, as the message says. ${Her} own new ${m} is there, so ${the(V)} lands in front of it.`) : count ? `${N} counts again${too}. But ${her} own change ${beh}, so nothing has moved: ${the(V)} goes in at number ${p}.` : `${N} puts ${A[V]} in at number ${p}. That's the right place, because ${her} own change ${beh}.`,
      !mine ? `${co("mine")} is None: ${N} has changed nothing that ${O} doesn't know. So the position is still right.` : tie ? (count ? `The same position twice, and ${co(`"${mine.v}" &lt; "${V}"`)} is False. So the ${co(V)} keeps position ${op.pos} and goes first here, too.` : `${co("recount")} is False: the ${co(V)} goes in at position ${op.pos}, in front of ${N}'s own ${co(mine.v)}.`) : `${mineC} ${beh.replace("was", "is")}. So ${count ? `${co("transform")} leaves the operation as it is` : "the position is still right"}: the ${co(V)} goes in at ${op.pos}.`,
      mine && count && !tie ? once(s, "stay", stay) : null);
  }

  // the messages arrive, then the two rows are held next to each other
  function deliver(s, add, end) {
    const ops = { ...s.op }, count = s.rule === "count", two = !!(ops.a && ops.b), who = NAME[ops.a ? "a" : "b"]; s.f = { a: {}, b: {} }; s.ev.push(["go", +count]);
    for (const w of ["a", "b"]) if (ops[no(w)]) read(s, w, ops, add);
    s.last = end ? null : { ops, base: s.base }; s.op = { a: null, b: null }; s.card = { a: null, b: null }; if (end) s.your = true;
    const { a, b } = s.f, ta = txt(s.row.a), tb = txt(s.row.b), same = ta === tb, i = [...ta].findIndex((v, k) => v !== tb[k]), d = i < 0 ? ta.length : i, x = ta[d], y = tb[d], lost = same && !count && !!a.gone && !!b.gone && !a.none, luck = same && two && (a.luck || b.luck), right = same && two && !count && !lost; s.res = same ? "same" : "diff"; s.out.push([ta, tb]);
    if (s.your) { if (a.own) s.did.own = true; if (lost) s.did.lost = true; if (right) s.did.right = true; }
    const has = (v, N) => v ? `is ${A[v]} for ${N}` : `is missing for ${N}`, tail = ["", ""];
    const q = lost ? once(s, "lost", { q: { e: "The two rows look the same now. Is everything all right?", c: "The two copies are equal now. Is everything all right?" }, opts: opt(["Yes, that's all that counts"], ["No, one bead too many is gone", "No, one character too many is gone"]), a: 1, why: { e: "Both wanted to lose the same bead, and only that one. But then the number meant the next bead, in both rows.", c: "Both deleted the same character, and only that one. But then the position meant the next one, in both copies." } })
      : !count && a.tie ? once(s, "order", { q: { e: "Both picked the same place, and each has followed the other's message. Do the rows match?", c: "Both inserted at the same position, and each has applied the other's operation. Are the copies equal?" }, opts: opt(["No: the sun and the moon are in another order", "No: the two are in another order"], ["Yes: both have a new sun and a new moon there", "Yes: both have the same two new characters"]), a: 0, why: { e: "Each has put the other's bead in front of their own. So it's moon, sun for Ana and sun, moon for Ben.", c: "Each side puts the other's character in front of its own. So the order is different on the two sides." } })
      : !count && !same && two ? once(s, "match", { q: { e: "Each of them has made both changes now: their own, and the one from the message. Do the two rows match?", c: "Both copies have applied both operations now. Are they equal?" }, opts: opt(["Yes: both changes are in both rows", "Yes: both operations are in both copies"], ["No: a number meant another bead in the other row", "No: a position meant another character there"], ["No: one message got lost", "No: one operation got lost"]), a: 1, why: { e: "The first change moved some beads, so the number in a message no longer fitted in one of the rows.", c: "The first edit moved some characters, so a position no longer fitted in one of the copies." } }) : null;
    add(null, s, !same ? `${a.tie ? "Both picked the same place, and each put the other's bead first." : `Each of them ${a.none || b.none ? "went by the number in the message" : "did exactly what the message said"}.`} Still, number ${d + 1} ${has(x, "Ana")} and ${has(y, "Ben").replace(/^is /, "")}. From now on, a number can mean two different beads.`
      : lost ? "The rows match. But two beads are gone, though both friends took out the same one. So rows that match can still be wrong."
      : !two ? `Both rows match. Only ${who} had changed something, so the number still meant the same bead.${tail[0]}`
      : count ? `${a.gone ? "Both rows match, and only the bead that both meant is gone" : "Both rows match, and both changes are in"}. Nobody had to wait until the other was done.${tail[0]}`
      : luck ? "The rows match, but only by luck: the beads that got mixed up look the same." : "Both rows match. This time there was no bead with that number any more, so no other one was lost.",
      !same ? `Both copies have applied both operations, and still they are ${co(ta)} and ${co(tb)}. They have <b>diverged</b>: from now on, a position can mean two different characters.`
      : lost ? `The copies are equal, ${co(ta)}. But two characters are gone, although both people deleted the same one. Equal isn't always right.`
      : !two ? `Both copies are ${co(ta)}. Only ${who} had changed something, so there was nothing to transform.${tail[1]}`
      : count ? `Both copies are ${co(ta)}: they have <b>converged</b>. Nobody had to lock the text.${tail[1]}`
      : luck ? `Both copies are ${co(ta)}, but only by luck: the characters that got mixed up are the same.` : `Both copies are ${co(ta)}. This time the position was behind the end, so nothing else was lost.`, q);
  }

  // the rule changes. Right after a round, the same two changes are made once more
  function rule(s, add, first) {
    s.rule = s.rule === "count" ? "as" : "count"; const c = s.rule === "count", again = !!s.last && !s.op.a && !s.op.b;
    if (again) {
      const { ops, base } = s.last; s.base = base; s.op = { ...ops }; s.last = null; s.res = ""; s.ev.push(["set", txt(base)]);
      for (const w of ["a", "b"]) { s.row[w] = ops[w] ? apply(base, ops[w]) : base.slice(); s.card[w] = ops[w] ? { op: ops[w], at: 96 } : null; if (ops[w]) s.ev.push(["op", w, [ops[w].kind, ops[w].pos, ops[w].kind === "ins" ? ops[w].v : ""]]); }
    }
    add(null, s, `${again ? `The old row again, and the same ${s.op.a && s.op.b ? "two changes" : "change"}. ` : ""}${c ? `${again ? "But now they" : first ? "Both messages are on their way. Ana and Ben" : "From now on they"} have a rule: before you follow a number, <b>count again</b>. What have I put in or taken out in front of it, that the other couldn't know about?` : `${again ? "But now they" : first ? "Both messages are on their way. Ana and Ben" : "From now on they"} follow each number as it stands there, without counting again.`}`,
      `${again ? "The same text and the same operations again. " : ""}${c ? `Now ${co("recount")} is True: before ${co("receive")} applies an operation, ${co("transform(theirs, mine)")} moves its position past the change that its sender didn't know about.` : `Now ${co("recount")} is False: ${co("receive")} applies each operation just as it was sent.`}`);
  }

  function press(s, key, add) {
    s.hit = null;
    if (key === "go") return s.op.a || s.op.b ? deliver(s, add) : add(null, s, "No message is on its way. Press a bead first.", "No operation is on its way. Press a character first.");
    if (key === "rule") return rule(s, add);
    if (key === "put") { s.put = !s.put; return add(null, s, s.put ? "Now a press puts a bead in: it goes in front of the one you press. Ana has suns, Ben has moons." : "Now a press takes a bead out.", s.put ? `Now a press inserts a character in front of the one you press. Ana types ${co("a")}, Ben types ${co("r")}.` : "Now a press deletes a character."); }
    if (key === "new") { const r = beads(); s.row = { a: r, b: r.slice() }; s.op = { a: null, b: null }; s.card = { a: null, b: null }; s.res = "same"; s.last = null; s.ev.push(["set", BASE]); return add(null, s, "Two equal rows, as at the beginning.", `Both copies are ${co(BASE)} again.`); }
    const w = key[0], N = NAME[w], O = NAME[no(w)], [n, k] = key.slice(1).split("."), row = s.row[w], j = row.findIndex(x => x.k === k), i = j < 0 ? Math.min(+n, row.length - 1) : j, wait = s.op[no(w)];
    if (s.res === "diff") return add(null, s, "The rows are different, so a number doesn't mean the same bead for both any more. Take two equal rows first.", "The copies have diverged, so a position doesn't mean the same character in both any more. Take two equal copies first.");
    if (s.op[w]) return add(null, s, `${N}'s message is still on its way, and ${SHE[w]} sends only one at a time. Let it arrive first.`, `${N} has an operation that ${O} hasn't seen yet, and each side sends only one at a time. Let it arrive first.`);
    if (s.put && row.length + (wait && wait.kind === "ins" ? 1 : 0) >= MAX) return add(null, s, `The string is full: ${MAX} beads are the most. Take some out first.`, `${MAX} characters are the most that fit into the picture. Delete some first.`);
    if (!s.put && row.length - (wait && wait.kind === "del" ? 1 : 0) < 2) return add(null, s, "The last bead stays on the string. Put some in first.", "The last character stays. Insert some first.");
    change(s, w, s.put ? "ins" : "del", i, add);
  }

  function play(inp, add) {
    const r = beads(), s = { n: 0, row: { a: r, b: r.slice() }, base: r, op: { a: null, b: null }, card: { a: null, b: null }, f: { a: {}, b: {} }, args: null, last: null, rule: inp.rule === "count" ? "as" : "count", put: false, hit: null, res: "same", log: [], out: [], ev: [], asked: {}, did: {}, your: false };
    const plan = (w, C) => { const k = inp[w + "k"], p = inp[w + "p"]; return `${NAME[w]} wants to ${k === "ins" ? C ? `insert ${co(BRINGS[w])} at ${p - 1}` : `put in ${A[BRINGS[w]]}` : C ? `delete the ${co(BASE[p - 1])} at ${p - 1}` : `take out number ${p}, ${the(BASE[p - 1])}`}`; };
    const mend = inp.ak === "ins" && inp.ap === 2 && inp.bk === "del" && inp.bp === 4, both = inp.ak === "del" && inp.bk === "del" && inp.ap === inp.bp;
    add(null, s, `Ana and Ben have the same row${mend ? ", and it should look the same from both ends. So Ana wants one more sun on the left, and Ben wants the leaf out" : `, bead for bead. ${both ? `Both want to take out number ${inp.ap}, ${the(BASE[inp.ap - 1])}` : `${plan("a")}, and ${plan("b")}`}`}. Neither of them knows about the other.`,
      `Two copies of one text, ${co(BASE)}. ${mend ? `The word should be ${co("radar")}: Ana sees that an ${co("a")} is missing at 1, and Ben sees an ${co("x")} too many at 3.` : both ? `Both want to delete the ${co(BASE[inp.ap - 1])} at ${inp.ap - 1}.` : `${plan("a", 1)}, and ${plan("b", 1)}.`} Positions start at 0.`);
    change(s, "a", inp.ak, inp.ap - 1, add, ""); change(s, "b", inp.bk, inp.bp - 1, add, "At the same moment, "); rule(s, add, true); deliver(s, add, true);
    return s;
  }
  const replay = (inp, acts) => { const add = () => {}, s = play(inp, add); for (const k of acts) press(s, k, add); return s; };
  const ends = s => [s.out, txt(s.row.a), txt(s.row.b)], START = { ak: "ins", ap: 2, bk: "del", bp: 4, rule: "count" };

  PLAY({
    id: "hld.docs",
    name: { e: "Two changes at once. How do both bracelets stay the same?", c: "Operational transformation: move the position first" },
    aim: { e: "Find out how two rows stay the same although both are changed at once.", c: "Find out how two copies stay equal although both are edited at once." },
    link: { e: "The row is the shared text, each bead is a letter, its number is the position. Working out a position anew before you use it is operational transformation, OT.", c: "An operation names a position in the text that its sender saw. transform moves that position past the edits the sender didn't know about, then apply uses it." },
    story: { e: "Ana and Ben live far apart, and they want the same bracelet. One evening both change a bead, and their messages cross.", c: "Two people edit their own copies of one text at the same moment. Each edit goes to the other side as an operation." },
    task: { e: "Find out which bead each message means, and which number it has in the other row.", c: "Find out which character each operation means, and where it stands in the other copy." },
    press: { e: "Press a bead: its owner takes it out, or puts a new one in front of it. A button switches between the two.", c: "Press a character: its owner deletes it, or inserts one in front of it. A button switches between the two." },
    watch: { e: "Which bead does the message mean? And which number does that bead have in the other row?", c: "Which character does the operation mean? And which position does it have in the other copy?" },
    got: { e: "A number is only right for the row that its sender saw. A new bead in front of it moves it up by one, a missing one moves it down. Count again first, and both rows end up the same, though nobody has to wait.", c: "A position is only right for the text that its sender saw. <code>transform</code> moves it past the edits that the sender didn't know about. Then the copies converge, and nobody has to lock the text." },
    quiz: { q: { e: "You write to a friend: \"There's a mistake in line 20.\" She has just put two new lines in at the top. Which line should she look at?", c: "A client has just inserted 2 characters at position 5. Now <code>(\"del\", 20, \"\")</code> arrives from somebody who didn't know. What is applied?" },
      opts: opt(["Line 18", '("del", 18, "")'], ["Line 20", '("del", 20, "")'], ["Line 22", '("del", 22, "")']), a: 2,
      why: { e: "You counted in the text that you saw. In hers, two more lines stand in front, so your line 20 is her line 22.", c: "Two characters more stand in front of the one that is meant, so its position is 22 here. At 20 there's another character now." } },
    start: START,
    turn: { inp: { ak: "del", ap: 1, bk: "ins", bp: 4, rule: "as" }, e: "Two other changes, and now nobody counts again. Do the two rows still match at the end?", c: "Two other edits, and now each position is used as it was sent. Are the copies still equal?" },
    inputs: [
      { k: "rule", n: { e: "Before they follow a number", c: "recount" }, t: "pick", opts: [["count", { e: "they count again", c: "True" }], ["as", { e: "they don't count", c: "False" }]] },
      { k: "ak", n: { e: "Ana", c: "ana: kind" }, t: "pick", opts: [["ins", { e: "puts a sun in", c: "ins" }], ["del", { e: "takes one out", c: "del" }]] },
      { k: "ap", n: { e: "Ana's number", c: "ana: pos" }, t: "range", min: 1, max: 5, fmt: (v, C) => C ? v - 1 : v },
      { k: "bk", n: { e: "Ben", c: "ben: kind" }, t: "pick", opts: [["ins", { e: "puts a moon in", c: "ins" }], ["del", { e: "takes one out", c: "del" }]] },
      { k: "bp", n: { e: "Ben's number", c: "ben: pos" }, t: "range", min: 1, max: 5, fmt: (v, C) => C ? v - 1 : v },
    ],
    restart: true,
    tries: [
      { n: { e: "Both take out the same bead", c: "Both delete the same character" }, inp: { ak: "del", ap: 3, bk: "del", bp: 3, rule: "count" } },
      { n: { e: "Both put one in at the same place", c: "Both insert at the same position" }, inp: { ak: "ins", ap: 3, bk: "ins", bp: 3, rule: "count" } },
      { n: { e: "Ben's place comes first", c: "Ben's position comes first" }, inp: { ak: "ins", ap: 5, bk: "del", bp: 2, rule: "count" } },
      { n: { e: "The first example, but nobody counts again", c: "The first example with recount=False" }, inp: { ...START, rule: "as" } },
    ],
    random(r) { const kind = () => r() < .5 ? "ins" : "del", at = () => 1 + Math.floor(r() * 5), ap = at(); return { ak: kind(), ap, bk: kind(), bp: r() < .2 ? ap : at(), rule: r() < .6 ? "count" : "as" }; },
    hint: { e: "Press a bead to change a row. The buttons under the picture let the messages arrive and change the rule.", c: "Press a character to change a copy. The buttons under the picture let both sides receive and change <code>recount</code>." },
    code: `def apply(text, op):
    kind, pos, new = op
    if kind == "ins":
        return text[:pos] + new + text[pos:]
    if kind == "del":
        return text[:pos] + text[pos + 1:]
    return text        # "noop": nothing to do

def transform(op, against):
    """Move op, so that it still fits after against."""
    kind, pos, new = op
    akind, apos, anew = against
    if akind == "ins":
        first = kind == "del" or anew < new
        if apos < pos or (apos == pos and first):
            pos += len(anew)
    elif apos < pos:
        pos -= 1
    elif apos == pos and kind == "del":
        kind = "noop"  # both deleted the same one
    return kind, pos, new

def receive(text, mine, theirs, recount):
    if recount and mine:
        theirs = transform(theirs, mine)
    return apply(text, theirs)`,
    run: (inp, add) => ends(play(inp, add)),
    acts(s) {
      const c = s.rule === "count", again = !!s.last && !s.op.a && !s.op.b, fresh = { k: "new", n: { e: "Take two equal rows", c: "Take two equal copies" }, ic: "reset" };
      const swap = { k: "rule", n: again ? c ? { e: "The same, without counting", c: "The same, recount=False" } : { e: "The same, but count again", c: "The same, recount=True" } : c ? { e: "Follow the number as it is", c: "Set recount=False" } : { e: "Count again first", c: "Set recount=True" }, ic: again ? "repeat" : "sync" };
      if (s.res === "diff") return [swap, fresh];
      return [{ k: "go", n: { e: "Messages arrive", c: "Both sides receive" }, ic: "download", off: !s.op.a && !s.op.b }, { k: "put", n: s.put ? { e: "Take beads out instead", c: "Delete instead" } : { e: "Put beads in instead", c: "Insert instead" }, ic: s.put ? "minus" : "plus" }, swap, { ...fresh, more: true }];
    },
    act: (s, key, add) => press(s, key, add),
    tap: k => ({ act: k }),
    draw(s, { code: C }) {
      const Y = { a: 30, b: 146 }, nodes = [], edges = [], msgs = [], T = { a: txt(s.row.a), b: txt(s.row.b) }, count = s.rule === "count", g = s.args;
      for (const w of ["a", "b"]) {
        const y = Y[w], N = NAME[w], mine = s.op[w], c = s.card[w], x = w === "a" ? 116 : 270, [y0, y1] = w === "a" ? [60, 132] : [132, 60];
        nodes.push({ k: "who" + w, x: 22, y, pic: w === "a" ? "woman" : "man", pw: 36, v: N }, { k: "f" + w, x, y: y0, hide: true }, { k: "t" + w, x, y: y1, hide: true });
        if (!C) { nodes.push({ k: "l" + w, x: 44, y, hide: true }, { k: "r" + w, x: 358, y, hide: true }); edges.push({ k: "string" + w, a: "l" + w, b: "r" + w }); }
        s.row[w].forEach((b, i) => {
          const cls = s.hit && s.hit.w === w && s.hit.k === b.k ? "on" : s.res === "diff" && T.a[i] !== T.b[i] ? "bad" : mine && mine.kind === "ins" && mine.k === b.k ? "seen" : "";
          const it = { k: w + b.k, x: 70 + 44 * i, y, cls, tap: `${w}${i}.${b.k}`, lbl: C ? `${N}, position ${i}: ${b.v}. Press to ${s.put ? "insert in front of it" : "delete it"}` : `${N}'s number ${i + 1}: ${PIC[b.v]}. Press to ${s.put ? "put one in front of it" : "take it out"}` };
          nodes.push(C ? { ...it, box: true, bw: 36, v: b.v, sub: i } : { ...it, pic: PIC[b.v], pw: 36, v: i + 1 });
        });
        // the card travels from its sender's row to the other one. It starts 6 px behind the first point and would end 13 px before the second
        if (c) { const d = y1 > y0 ? 1 : -1, p = y0 + 6 * d, q = y1 - 13 * d; msgs.push({ k: `${w}${c.op.k}-${s.ev.filter(e => e[0] === "set").length}`, a: "f" + w, b: "t" + w, v: card(c.op, C, c.here ? C ? "theirs: " : "here: " : C ? N.toLowerCase() + ": " : N + ": "), cls: c.here ? "ok" : "", stop: (c.at - p) / (q - p) }); }
      }
      if (s.res && !msgs.length) nodes.push({ k: "res", x: 192, y: 96, box: true, bw: 172, v: C ? s.res === "same" ? "both copies are equal" : "the copies differ" : s.res === "same" ? "both rows match" : "the rows don't match", cls: s.res === "same" ? "ok" : "bad" });
      return [
        { t: "graph", k: "rows", h: 188, mw: 520, can: C ? s.put ? "Press a character to insert before it" : "Press a character to delete it" : s.put ? "Press a bead to put one in front of it" : "Press a bead to take it out", cap: C ? `recount = ${count ? "True" : "False"}` : `Their rule: ${count ? "count again, then follow the number" : "follow the number as it is"}`, alt: C ? "Ana's copy and Ben's copy of the text, and the operations between them" : "Ana's row and Ben's row of beads, and the messages between them", nodes, edges, msgs },
        C && { t: "vars", k: "args", more: true, cap: "What receive() is given", items: [["text", g ? NAME[g.w].toLowerCase() + "'s copy" : "-"], ["mine", g ? g.mine ? py(g.mine) : "None" : "-"], ["theirs", g ? py(g.theirs) : "-"], ["after transform", g && count && g.mine ? py(g.used) : "-"]] },
        { t: "lines", k: "log", more: true, prose: true, cap: C ? "Operations received so far" : "Messages read so far", items: s.log.slice(-4).map(x => ({ k: x.k, v: C ? x.c : x.e, sub: C ? x.sc : x.se, cls: x.bad ? "bad" : "" })), empty: "none yet" },
      ];
    },
    goals: [
      { n: { e: "Follow the numbers as they are, and make Ana take out the sun that she has just put in", c: "recount=False: make Ana's copy lose the character that she has just inserted" }, hint: { e: "Ana's new sun must get the number that Ben's message names.", c: "Ana's new character must be at the position that Ben's operation names." }, how: { e: "Ana puts in a sun, and it's number 3. Ben takes out his own number 3, the bell. Ana follows that number, and her number 3 is the new sun.", c: "Ana inserts at 2, and Ben deletes his own position 2. Ana's copy uses that position as it is, and there stands her new character." }, ok: x => !!x.s.did.own, by: { inp: START, acts: ["rule", "put", "a2", "put", "b2", "go"] } },
      { n: { e: "Follow the numbers as they are, and get two rows that match, but with one bead too many gone", c: "recount=False: get two equal copies in which one character too many is gone" }, hint: { e: "What happens if both want to lose the very same bead?", c: "What happens if both delete the very same character?" }, how: { e: "Both take out number 2, the same sun. Then each follows the other's message too, and by now number 2 is the next bead. So two are gone.", c: "Both delete position 1. Then each applies the other's operation too, and by now another character is there. So two are gone." }, ok: x => !!x.s.did.lost, by: { inp: START, acts: ["rule", "a1", "b1", "go"] } },
      { n: { e: "Follow the numbers as they are, change both rows, and still get the right row on both sides", c: "recount=False: edit both copies at once, and still get the right text on both sides" }, hint: { e: "A wrong place does no harm if the bead next to it looks the same. Where are two equal ones?", c: "A wrong position does no harm if its neighbour is the same. Where could that be?" }, how: { e: "Ana's new sun goes next to another sun. In Ben's row it lands one place too far right, but both beads look the same, so the rows match by luck.", c: "Ana's new a goes next to another a. In Ben's copy it lands one position too far right, but both characters are equal, so the copies match by luck." }, ok: x => !!x.s.did.right, by: { inp: START, acts: ["rule", "put", "a3", "put", "b0", "go"] } },
    ],
    think: ["Ask of every number that you send: <b>which version did I count in?</b> Without that, a number means nothing.", "What changes in front of a place moves it. What changes behind it doesn't. For the very same place you need a fixed rule that both sides know.", "Check two things: do all copies match, and is every change in them? Copies can match and still be wrong.", "Or don't count at all: give every letter a name of its own that never changes. That's how CRDTs for text work."],
    life: ["The table of contents says \"page 40\". Then two pages are added near the start of the book, and somebody has to count again.", "You tell a friend that you are number 5 in the queue. Then two people in front of you leave, and number 5 is somebody else.", "In a shared spreadsheet, somebody adds a row above yours. The program moves your cursor down with your row, or you'd type into the wrong one."],
    map: [["The row that each friend has", "<code>text</code>: every user has a copy"], ["\"I took out number 4\"", "An operation, <code>(\"del\", 3, \"\")</code>"], ["Two messages that cross", "Concurrent operations: neither side knew the other's"], ["Count again before you follow a number", "<code>transform(theirs, mine)</code>"], ["A sun goes before a moon", "The tie-break <code>anew &lt; new</code>"], ["Both rows match", "The copies converge"], ["Nobody waits for the other", "No lock on the text"]],
    limit: "Here two people swap one message each. With more people, messages arrive in many different orders, and rules that work for all of them are hard to find. So such editors usually send every change to one server: it puts them into one order, and each side only has to count again against the server. Beads have numbers from 1, positions in the code start at 0.",
    py: (inp, acts) => `text, mine, out = {}, {}, []
for e in ${JSON.stringify([["set", BASE], ...replay(inp, acts).ev])}:
    if e[0] == "set": text, mine = {"a": e[1], "b": e[1]}, {"a": None, "b": None}
    if e[0] == "op": mine[e[1]] = tuple(e[2]); text[e[1]] = apply(text[e[1]], mine[e[1]])
    if e[0] == "go":
        if mine["b"]: text["a"] = receive(text["a"], mine["a"], mine["b"], bool(e[1]))
        if mine["a"]: text["b"] = receive(text["b"], mine["b"], mine["a"], bool(e[1]))
        mine = {"a": None, "b": None}; out.append([text["a"], text["b"]])
RESULT = [out, text["a"], text["b"]]`,
    out: R => ends(R.steps[R.steps.length - 1].s),
  });
})();
// ==== hld.ratelimiter ====
{
// One limit for many servers: each counts alone, all read and then write one shared number, or all add 1 in a single step. You send the requests, also while others are still being worked on.
(() => {
  const BAR = ["pool bar", "beach bar", "garden bar", "roof bar"], PIC = ["water", "umbrella", "flower", "sun"], MOST = 10, RULE = { alone: "alone", type: "get, then set", plus: "incr" };
  const co = t => `<code>${t}</code>`, big = t => t[0].toUpperCase() + t.slice(1), word = n => ["none", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][n] || String(n), Word = n => big(word(n)), th = n => ["", "first", "second", "third", "fourth", "fifth", "sixth"][n];
  const some = (n, w) => `${word(n)} ${w}${n === 1 ? "" : "s"}`, are = n => n === 1 ? "is" : "are", opt = (...L) => L.map(([e, c]) => ({ e, c: c === undefined ? e : c }));
  const key = s => "ann:" + s.day, now = (o, s) => o[key(s)] || 0, full = s => s.got.length + s.bars.filter(x => x !== null).length;
  const send = (s, a, b, e, c, cls = "") => s.msgs.push({ k: "m" + s.n++, a, b, e, c, cls });
  const answer = (s, i, n, yes) => { send(s, "b" + i, "you", yes ? `yes, number ${n}` : "no", yes ? "200" : "429", yes ? "ok" : "bad"); s.log.push({ k: s.n++, i, n, yes }); };

  // the program itself: start() and finish() of one gateway. Both give back the lines that run
  function begin(s, i) {
    const k = key(s), own = s.own[i]; s.ev.push(["b", i]); s.at = s.on = i;
    if (s.rule === "alone") { s.bars[i] = own[k] = (own[k] || 0) + 1; return [14, 15, 5, 6]; }
    if (s.rule === "type") { const r = s.store[k] || 0; send(s, "scr", "b" + i, String(r), `GET: ${r}`); s.bars[i] = r + 1; return [14, 16, 17]; }
    s.bars[i] = s.store[k] = (s.store[k] || 0) + 1; send(s, "b" + i, "scr", "+1", `INCR: ${s.bars[i]}`); return [14, 16, 19, 5, 6];
  }
  function finish(s, i) {
    const n = s.bars[i], k = key(s); s.bars[i] = null; s.ev.push(["e", i]); s.at = s.on = i;
    if (n > s.L) { answer(s, i, n, false); s.out.push(429); return [23, 24]; }
    if (s.rule === "type") { s.store[k] = n; send(s, "b" + i, "scr", String(n), `SET ${n}`); }
    answer(s, i, n, true); s.out.push(200); s.got.push(n);
    return s.rule === "type" ? [23, 25, 26, 27] : [23, 25, 27];
  }
  const order = (s, i) => { s.msgs = []; const a = begin(s, i); s.msgs = []; return [...a, ...finish(s, i)]; };
  function dawn(s, rule) { s.day++; s.rule = rule; s.bars = s.bars.map(() => null); s.got = []; s.msgs = []; s.on = null; s.ev.push(["new", RULE[rule]]); }

  // the learner presses a bar: it takes the order, or it has just finished
  function press(s, i, add) {
    const B = "The " + BAR[i], G = "gw" + (i + 1), L = s.L, busy = s.bars.filter((x, j) => x !== null && j !== i), was = now(s.store, s); s.msgs = [];
    if (s.bars[i] !== null) {
      const n = s.bars[i], lines = finish(s, i), g = s.got.length;
      if (s.rule === "plus") return add(lines, s, `${B} gives you number ${n}. The screen doesn't change, because this smoothie was counted before it was mixed.`, `${G} answers 200. The counter doesn't change, because this request was counted at the start.`);
      if (n < was) s.did.down = true;
      if (g >= 2 * L) s.did.twice = true;
      if (n < was) return add(lines, s, `${B} types ${n}, because that's what it worked out before. So the screen goes down from ${was} to ${n}, though you've had ${word(g)} by now.`, `${G} writes the ${n} that it worked out from its old GET. So the counter goes down from ${was} to ${n}, though ${g} requests have got through.`);
      if (n === was) return add(lines, s, `${B} gives you a number ${n} as well and types ${n} once more. The screen doesn't go up, so this one isn't counted. You've had ${word(g)}.`, `${G} writes ${n} over the ${n}, so this request isn't counted. ${g} have got through by now.`);
      return add(lines, s, `${B} gives you number ${n} and types ${n}. ${g === n ? `That's right: you've had ${word(g)}.` : `But really you've had ${word(g)}.`}`, `${G} answers 200 and writes ${n}. ${g === n ? `That's right: ${g} ${g === 1 ? "has" : "have"} got through.` : `But really ${g} have got through.`}`);
    }
    if (full(s) >= MOST) return add(null, s, `${Word(MOST)} smoothies are enough for one day. Start a new day, or try another rule.`, `${MOST} requests are the most that fit into this picture. Start a new minute, or try another rule.`);
    const a = begin(s, i), n = s.bars[i];
    if (s.rule === "alone") {
      const lines = [...a, ...finish(s, i)], g = s.got.length, open = s.own.some(o => now(o, s) < L), pair = s.bars.length === 2;
      return n <= L ? add(lines, s, `${B} makes a mark. ${n === 1 ? "It's your first one there" : `That makes ${word(n)}`}, so the answer is yes.${g > L ? ` You've had ${word(g)} by now, but no list shows that.` : ""}`, `${G} counts ${n} in its own memory, so it answers 200.${g > L ? ` ${g} have got through by now, but no gateway can see that.` : ""}`)
        : add(lines, s, `${B} makes a mark: that's ${word(n)} now, and only ${word(L)} ${are(L)} free. So the answer is no${open ? `, but the other ${pair ? "list doesn't" : "lists don't"} know about it` : `. ${pair ? "The other list is" : "All the other lists are"} full, too, and you've had ${word(g)}`}.`, `${G} counts ${n}, above ${co("LIMIT")}: 429. ${open ? `The other ${pair ? "gateway doesn't" : "gateways don't"} know about it.` : `${pair ? "The other one is" : "All the others are"} at the limit, too, and ${g} have got through.`}`);
    }
    if (n > L) {
      if (s.rule === "plus" && !s.got.length) s.did.early = true;
      const g = s.got.length, lines = [...a, ...finish(s, i)];
      if (s.rule === "type") return add(lines, s, `${B} reads ${n - 1} on the screen. One more would be too many, so the answer is no.${g > L ? ` But you've had ${word(g)} by now.` : ""}`, `${G} reads ${n - 1}, so this would be number ${n}, above ${co("LIMIT")}: 429. Nothing is written.${g > L ? ` But ${g} have got through by now.` : ""}`);
      if (n > L + 1) return add(lines, s, `${B} presses plus and sees ${n}: no again. The number goes up even for a no. That does no harm, because tomorrow it starts at 0.`, `INCR returns ${n} to ${G}: 429 again. Refused requests are counted as well. That does no harm, because the next minute has a new key.`);
      return add(lines, s, `${B} presses plus and sees ${n}. That's one too many, so the answer is no. ${busy.length ? `You've had ${g ? `only ${word(g)}` : "none"} so far, but what is being mixed has been counted already.` : `You've had ${word(g)}, and that's all for today.`}`, `INCR returns ${n} to ${G}, above ${co("LIMIT")}: 429. ${busy.length ? `${g ? `Only ${g} ${g === 1 ? "is" : "are"}` : "None is"} done so far, but the others have their numbers already.` : `${g} ${g === 1 ? "has" : "have"} got through, and that's all for this minute.`}`);
    }
    if (s.rule === "plus") return add(a, s, `${B} presses plus, and the screen shows ${n}. That's the number of this smoothie, and no other one can get it.${busy.length ? "" : " While it's mixing, run to another bar."}`, `INCR returns ${n} to ${G}. That's the number of this request, and no other one can get it.${busy.length ? "" : " Send the next one before this one is done."}`);
    add(a, s, busy.includes(n) ? `${B} reads ${n - 1} as well, so it mixes a number ${n}, too. What is being mixed elsewhere isn't on the screen yet.` : busy.length ? `${B} reads ${n - 1}, so yours will be number ${n}. What is being mixed elsewhere isn't on the screen yet.` : `${B} reads ${n - 1}, so yours will be number ${n}. Until you have it, the screen stays at ${n - 1}. Run to another bar, or wait for it: press this one again.`,
      busy.includes(n) ? `${G} reads ${n - 1} as well, so its request is number ${n}, too. A request that isn't done hasn't written anything yet.` : busy.length ? `${G} reads ${n - 1}, so this is number ${n}. A request that isn't done hasn't written anything yet.` : `${G} reads ${n - 1}, so this is number ${n}. Until it's done, the counter stays at ${n - 1}. Press another gateway, or this one again to let it finish.`);
  }
  const TELL = {
    alone: ["Each bar has a list of its own again, and all lists are empty.", `Rule ${co('"alone"')}: every gateway counts in its own ${co("self.own")}.`],
    type: ["All bars share the screen, and it starts at 0. They read the number, mix, and type the new number afterwards.", `Rule ${co('"get, then set"')}: GET the shared number, handle the request, SET the new number.`],
    plus: ["All bars share the screen, and it starts at 0. They press plus first, and mix afterwards.", `Rule ${co('"incr"')}: INCR adds 1 to the shared number and returns the new one.`],
  };
  function fresh(s, rule, add) {
    const left = s.bars.some(x => x !== null); dawn(s, rule); const T = TELL[rule];
    add(null, s, `A new day. ${T[0]}${left ? " Nobody comes back for what was still being mixed." : ""}`, `A new minute, so the key is ${co(`"${key(s)}"`)}. ${T[1]}${left ? " Requests that weren't done are dropped." : ""}`);
  }

  // the demonstration: one day with one of the three rules, and the same trick each time
  function play({ free: L, bars: B, rule: way }, add) {
    const s = { L, day: 0, rule: way, store: {}, own: Array.from({ length: B }, () => ({})), bars: Array(B).fill(null), got: [], at: 0, on: null, msgs: [], n: 0, ev: [], out: [], log: [], did: {}, your: false }, P = L - 1, few = (n, i) => { let l; for (let j = 0; j < n; j++) l = order(s, i === undefined ? j % B : i); return l; };
    dawn(s, way); let l;
    if (way === "alone") {
    add(null, s, `Each bar has a list of its own. For every order, the helper makes a mark next to your name and counts the marks. ${L > 1 ? `Up to ${word(L)}, the answer is yes.` : "If it's the only one, the answer is yes."}`, `${Word(B)} gateways, and ${co("LIMIT")} is ${L} for each user and minute. Rule ${co('"alone"')}: every gateway counts in its own memory, in ${co("self.own")}.`);
    l = few(L, 0);
    add(l, s, L > 1 ? `You order ${L === 2 ? "twice" : word(L) + " times"} at the pool bar. That makes ${word(L)} marks and ${word(L)} smoothies, ${L === 2 ? "both" : "all"} of them free.` : "You order one at the pool bar. One mark, one smoothie, and it's free.", L > 1 ? `${Word(L)} requests land on gw1, and ${co("incr(self.own, key)")} counts up to ${L}. None of the numbers is above ${co("LIMIT")}, so each request gets 200.` : `One request lands on gw1, and ${co("incr(self.own, key)")} gives 1. That isn't above ${co("LIMIT")}, so it gets 200.`);
    s.msgs = []; l = [...begin(s, 0), ...finish(s, 0)];
    add(l, s, `One more at the pool bar makes ${word(L + 1)} marks. That's one too many, so the answer is no. For a single bar, a list is enough.`, `One more on gw1 gets number ${L + 1}. That's above ${co("LIMIT")}, so the answer is 429. For a single server, its own memory is enough.`);
    s.msgs = []; l = [...begin(s, 1), ...finish(s, 1)];
    add(l, s, `The beach bar hasn't seen you today. One mark on its list, and you get your ${th(L + 1)} smoothie. With ${word(B)} bars you could get ${word(L * B)}, though only ${word(L)} ${are(L)} free.`, `gw2 has a ${co("self.own")} of its own, and there this request is number 1: 200. With ${B} gateways, one user can get ${B} times ${L} = ${L * B} requests a minute through.`,
      { q: { e: "The pool bar has said no. Now you run to the beach bar and order there. What does the helper say?", c: "gw1 has just answered 429. The next request of the same user lands on gw2. What does gw2 answer?" }, opts: opt(["No: you've had enough today", "429: this user is over the limit"], ["Yes: it's number 1 on that list", "200: it's number 1 in gw2's memory"], ["The helper asks the pool bar first", "Nothing yet: it asks gw1 first"]), a: 1, why: { e: "A bar knows only what's on its own list, and there you have no mark yet.", c: "A gateway knows only its own memory, and there this user hasn't sent anything yet." } });
    } else if (way === "type") {
    add(null, s, "All bars share one screen that says how many you've had. The rule: read the number, mix, give you the smoothie, and then type the new number.", `All gateways share one counter in a store such as Redis. Rule ${co('"get, then set"')}: read the number with GET, handle the request, then write the new number with SET. A new minute has a new key.`);
    if (P) { l = few(P); add(l, s, P > 1 ? `You order ${word(P)}, at different bars, and wait for each one. Every bar can read what the last one has typed. The screen says ${P}: so far it works.` : "You order one and wait until you have it. The screen says 1, and every bar can read that: so far it works.", `${P > 1 ? `${Word(P)} requests, one after the other. Each one reads what the last one has written, so the counter says ${P}.` : "One request: the counter says 1, and whoever comes next can read that."} One at a time, GET and SET are enough.`); }
    s.msgs = []; l = begin(s, 0);
    add(l, s, `The pool bar reads ${P}, so yours will be number ${L}, the last free one. Now the helper mixes it. The ${L} will be typed only when you have it.`, `gw1 reads ${P}, so this request is number ${L}, the last one that's allowed. gw1 will SET the ${L} only when the request is done.`);
    s.msgs = []; l = begin(s, 1);
    add(l, s, `The beach bar reads ${P} as well, so it mixes a number ${L}, too. Both helpers keep to the rule, and both think that theirs is the last free one.`, `gw2 reads ${P} as well, so its request is number ${L}, too. Both have read before one of them has written. That's a <b>race</b>.`,
      { q: { e: `The pool bar is still mixing number ${L}. You run to the beach bar and order one more. What does the helper there do?`, c: `gw1 is still busy with number ${L}. Now a request of the same user lands on gw2. What does gw2 do?` }, opts: opt([`Says no: number ${L} is taken`, `Answers 429: number ${L} is taken`], [`Mixes a number ${L} as well`, `Handles it as number ${L} as well`], ["Waits until the pool bar has typed", "Waits until gw1 has done its SET"]), a: 1, why: { e: `The screen still says ${P}. Nothing on it shows that the pool bar has started, so the helper can't know.`, c: `gw1 hasn't written anything yet, so GET still returns ${P}. gw2 can't know that gw1 has started.` } });
    s.msgs = []; l = finish(s, 0);
    add(l, s, `Back at the pool bar you get number ${L}, and the helper types ${L}. You've had ${word(L)}, and ${word(L)} ${are(L)} free. Nothing looks wrong yet.`, `gw1 is done: it writes ${L} and answers 200. That's ${some(L, "request")} so far, and ${word(L)} ${are(L)} allowed. Nothing looks wrong yet.`);
    s.msgs = []; l = finish(s, 1);
    add(l, s, `The beach bar gives you its number ${L} and types ${L} as well. You've had ${word(L + 1)}, but the screen says ${L}. Nobody can see that one is missing there.`, `gw2 writes ${L} over the ${L}, so one update is lost. ${L + 1} requests got 200, but the counter says ${L}.`,
      { q: { e: `The beach bar is done, too. It gives you your ${th(L + 1)} smoothie and types its number. What does the screen say then?`, c: `gw2 is done, too. It's request number ${L + 1} that gets through. What does the counter say after its SET?` }, opts: opt([String(L)], [String(L + 1)], [String(L + 2)]), a: 0, why: { e: `Typing doesn't add anything. The helper types the number from before the mixing, and that was ${L}.`, c: `SET doesn't add anything. It writes the number that gw2 worked out from its old GET, and that was ${L}.` } });
    } else {
    add(null, s, `All bars share one screen with a plus button. For each order, the helper presses plus first. The number goes up by one, and that's the number of your smoothie. Up to ${L}, the helper mixes it. Above that, the answer is no.`, `All gateways share one counter in a store such as Redis. Rule ${co('"incr"')}: INCR adds 1 and returns the new number in a single step. Redis does nothing else in between.`);
    if (P) { l = few(1); add(l, s, `You order at the pool bar. The helper presses plus, the screen shows 1, and you get smoothie number 1.`, `The first request lands on gw1. INCR returns 1, which isn't above ${co("LIMIT")}, so it gets 200.`); }
    if (P > 1) { for (let j = 1; j < P; j++) { s.msgs = []; l = order(s, j % B); } add(l, s, `You run to the next bar${P > 2 ? ", and so on" : ""}. Every bar presses plus on the same screen, so it doesn't matter where you order. Now it shows ${P}.`, `The next request${P > 2 ? "s land" : " lands"} on other gateways. All of them use the same counter, so it says ${P} now.`); }
    s.msgs = []; l = begin(s, 0);
    add(l, s, `The pool bar presses plus, and the screen shows ${L}. That's your number, and it's the last free one. The helper still has to mix it, but the ${L} is there already.`, `gw1 sends INCR and gets ${L}, the last number that's allowed. The request isn't done yet, but the counter says ${L} already.`);
    s.msgs = []; l = [...begin(s, 1), ...finish(s, 1)];
    add(l, s, `Plus, and the screen shows ${L + 1}. That's one too many, so the answer is no. You've had ${P ? `only ${word(P)}` : "none"} so far, but the one at the pool bar has been counted already.`, `INCR returns ${L + 1}, and that's above ${co("LIMIT")}: 429. ${P ? `Only ${P} ${are(P)}` : "None is"} done so far, but number ${L} belongs to gw1 already.`,
      { q: { e: `The pool bar is still mixing number ${L}. You run to the beach bar, and the helper there presses plus. What do you hear?`, c: `gw1 is still busy with number ${L}. Now a request lands on gw2, which sends INCR. What does gw2 answer?` }, opts: opt([`Yes: you've had ${P ? `only ${word(P)}` : "none"} so far`, `200: ${P ? `only ${P} ${are(P)}` : "none is"} done so far`], [`Yes: it's number ${L} as well`, `200: it gets number ${L} as well`], [`No: the screen shows ${L + 1}`, `429: it gets number ${L + 1}`]), a: 2, why: { e: "The pool bar has pressed plus before mixing. So its smoothie is on the screen already, and no number comes twice.", c: "gw1 has already added its 1, though it isn't done. So gw2 gets the next number, and no number comes twice." } });
    s.msgs = []; l = finish(s, 0);
    add(l, s, `The pool bar gives you number ${L}. ${L > 1 ? `${Word(L)} smoothies with ${word(L)} different numbers` : "You get only this one"}, and the one too many got a no. No bar had to wait for another.`, `gw1 answers 200. ${L > 1 ? "Every request got a number of its own" : "Only one got through"}, and the one too many got 429. No gateway had to wait for another.`);
    }
    s.your = true;
    return s;
  }
  const act = (s, k, add) => k === "day" ? fresh(s, s.rule, add) : RULE[k] ? fresh(s, k, add) : press(s, +k[1], add);
  const replay = (inp, acts) => { const add = () => {}, s = play(inp, add); for (const k of acts) act(s, k, add); return s; };
  const pairs = o => Object.entries(o).sort((a, b) => a[0] < b[0] ? -1 : 1), ends = s => [s.out, pairs(s.store), s.own.map(pairs)];

  PLAY({
    id: "hld.ratelimiter",
    name: ({ free: L }) => ({ e: `${Word(L)} free smoothie${L > 1 ? "s" : ""} a day. Who stops number ${L + 1}?`, c: "One limit, many gateways: who hands out the numbers?" }),
    aim: { e: "See how three bars together can keep one limit, even if you run from bar to bar.", c: "See how several gateways keep one limit together, even for requests at the same time." },
    link: { e: "The smoothies are requests, the bars are gateways, the screen is one shared counter. Pressing plus adds one and shows the number in a single step: that's INCR.", c: "One counter in a shared store serves all gateways. INCR adds 1 and returns the new number in one atomic step, so no two requests get the same number." },
    story: ({ free: L, bars: B }) => ({ e: `A water park has ${word(B)} smoothie bars, and ${some(L, "smoothie")} a day ${are(L)} free. You run from bar to bar and try to get one more.`, c: `Each user may send ${some(L, "request")} a minute. A load balancer spreads the requests over ${word(B)} gateways.` }),
    task: { e: "Find out which number each smoothie gets, and when a bar says no.", c: "Find out which number each request gets, and when the answer is 429." },
    press: { e: "Press a bar to order there. While it's mixing, press it again to get your smoothie.", c: "Press a gateway to send it a request. With a shared counter, press it again to let it finish." },
    watch: { e: "Which number does each smoothie get? Can two of them get the same one?", c: "Which number does each request get? Can two of them get the same one?" },
    got: { e: "If each bar counts alone, the limit holds for the bar, not for you. A shared number helps only if reading and adding are one step. Otherwise two bars can read the same number, and both say yes.", c: "If each of N servers counts alone, a user can get N times <code>LIMIT</code>. A shared counter helps only if reading and adding are one atomic step, like INCR. With GET, then SET, two gateways can get the same number." },
    quiz: { q: { e: "A hall holds 100 people. At two doors, helpers read 99 on the same screen at once. Each lets one person in and then types 100. How many are inside?", c: "LIMIT is 100 and the counter says 99. Two gateways GET it at the same moment, both answer 200, and both SET 100. How many got through?" },
      opts: ["100", "101", "102"], a: 1, why: { e: "99 were inside, and each door let in one more: 101. The screen says 100, because both helpers typed what they had worked out from the same 99.", c: "99 were through, and each gateway let in one more: 101. The counter says 100, because both worked it out from the same 99. With INCR, one of them would have got 101 and said no." } },
    start: { free: 3, bars: 3, rule: "plus" },
    turn: { inp: { free: 2, bars: 3, rule: "type" }, e: "Two are free now, and the helpers type the new number only after mixing. Can you get a third?", c: "LIMIT is 2, and gateways GET the number first and SET it later. Does a third one get through?" },
    inputs: [
      { k: "rule", n: { e: "How the bars count", c: "rule" }, t: "pick", opts: [["plus", { e: "press plus first", c: "incr" }], ["type", { e: "read first, type later", c: "get, then set" }], ["alone", { e: "each on its own list", c: "alone" }]] },
      { k: "free", n: { e: "Free smoothies a day", c: "LIMIT" }, t: "range", min: 1, max: 5 },
      { k: "bars", n: { e: "Smoothie bars", c: "Gateways" }, t: "range", min: 2, max: 4 },
    ],
    fix(n, k) { if (n.free * n.bars > MOST) { if (k === "bars") n.free = Math.floor(MOST / n.bars); else n.bars = Math.floor(MOST / n.free); } return n; },
    restart: true,
    tries: [
      { n: { e: "One free, four bars", c: "LIMIT = 1, four gateways" }, inp: { free: 1, bars: 4, rule: "plus" } },
      { n: { e: "Five free, two bars", c: "LIMIT = 5, two gateways" }, inp: { free: 5, bars: 2, rule: "plus" } },
      { n: { e: "Each bar has a list of its own", c: "Every gateway counts alone" }, inp: { free: 3, bars: 3, rule: "alone" } },
    ],
    random(r) { const bars = 2 + Math.floor(r() * 3); return { bars, free: 1 + Math.floor(r() * Math.min(5, Math.floor(MOST / bars))), rule: ["plus", "type", "alone"][Math.floor(r() * 3)] }; },
    hint: { e: "Press a bar to order. The buttons under the picture start a new day or change the rule. With a shared screen, order somewhere else while the first bar is still mixing.", c: "Press a gateway to send a request. The buttons start a new minute or change the rule. With a shared counter, send the next request before the first one is done." },
    code: ({ free }) => `LIMIT = ${free}
store = {}   # Redis: one for all

def incr(counts, key):   # stands for INCR: one step
    counts[key] = counts.get(key, 0) + 1
    return counts[key]

class Gateway:
    def __init__(self):
        self.own = {}    # own memory

    # a request comes in
    def start(self, key, rule):
        if rule == "alone":
            self.number = incr(self.own, key)
        elif rule == "get, then set":
            self.number = store.get(key, 0) + 1
        else:
            self.number = incr(store, key)

    # a moment later: the answer
    def finish(self, key, rule):
        if self.number > LIMIT:
            return 429
        if rule == "get, then set":
            store[key] = self.number
        return 200`,
    run: (inp, add) => ends(play(inp, add)),
    acts: s => [
      ...["alone", "type", "plus"].filter(r => r !== s.rule).map(r => ({ k: r, ...{ alone: { n: { e: "Rule: each bar has its own list", c: 'rule = "alone"' }, ic: "note" }, type: { n: { e: "Rule: read first, type later", c: 'rule = "get, then set"' }, ic: "keys" }, plus: { n: { e: "Rule: press plus first", c: 'rule = "incr"' }, ic: "plus" } }[r] })),
      { k: "day", n: { e: "A new day", c: "A new minute" }, ic: "clock" },
    ],
    act: (s, k, add) => act(s, k, add),
    tap: k => ({ act: k }),
    draw(s, { code: C }) {
      const B = s.bars.length, L = s.L, X = { 2: [100, 260], 3: [62, 180, 298], 4: [46, 135, 225, 314] }[B], Y = 94, nodes = [], edges = [], g = s.got.length, alone = s.rule === "alone", scr = now(s.store, s);
      if (alone) X.forEach((x, i) => nodes.push({ k: "l" + i, x, y: 20, pic: C ? "memory" : "notebook", pw: 34, v: C ? `own: ${now(s.own[i], s)}` : some(now(s.own[i], s), "mark").replace("none", "no"), cls: s.on === i ? "on" : "" }));
      else nodes.push({ k: "scr", x: 180, y: 22, pic: C ? "database" : "desktop", pw: 36, lab: "right", v: C ? s.store[key(s)] ? `"${key(s)}": ${scr}` : `no "${key(s)}" yet` : `the screen: ${scr}` });
      X.forEach((x, i) => {
        const n = s.bars[i], name = C ? "gw" + (i + 1) : big(BAR[i]);
        nodes.push({ k: "b" + i, x, y: Y, pic: C ? "server" : PIC[i], pw: 40, v: name, sub: n === null ? "" : C ? `number = ${n}` : `mixing number ${n}`, cls: s.on === i ? "on" : n !== null ? "wait" : "", tap: "b" + i, lbl: `${name}${n === null ? "" : C ? `, number ${n} isn't done yet` : `, mixing number ${n}`}. Press to ${n === null ? C ? "send it a request" : "order there" : C ? "let it finish" : "get it"}` });
        if (!alone) edges.push({ k: "w" + i, a: "scr", b: "b" + i, cls: "dim" });
        if (C) edges.push({ k: "c" + i, a: "b" + i, b: "you", cls: "dim" });
      });
      nodes.push({ k: "you", x: C ? 180 : X[s.at], y: 188, pic: C ? "laptop" : "runner", pw: 34, lab: !C && s.at === B - 1 ? "left" : "right", v: C ? "ann" : "you" }, { k: "ear", x: X[s.at], y: 172, hide: true });
      // what you got: one circle for each, with its number. The free places come first
      const at = j => 60 + 28 * j + (j < L ? 0 : 12), last = Math.max(g, L), low = 254;
      nodes.push(C ? { k: "cup", x: 23, y: 229, box: true, bw: 38, v: "200" } : { k: "cup", x: 23, y: 229, pic: "bottle", pw: 32, v: "yours" });
      for (let j = 0; j < last; j++) nodes.push({ k: "c" + j, x: at(j), y: 229, r: 13, v: s.got[j] === undefined ? "" : s.got[j], cls: j >= L ? "bad" : j < g ? "seen" : "dim" });
      nodes.push({ k: "f0", x: at(0) - 13, y: low, hide: true }, { k: "f1", x: at(L - 1) + 13, y: low, hide: true }); edges.push({ k: "free", a: "f0", b: "f1", v: C ? "LIMIT" : "free" });
      if (g > L) { nodes.push({ k: "x0", x: at(L) - 13, y: low, hide: true }, { k: "x1", x: Math.max(at(g - 1) + 13, at(L) + 59), y: low, hide: true }); edges.push({ k: "extra", a: "x0", b: "x1", v: "too many", cls: "bad" }); }
      return [
        { t: "graph", k: "park", h: 268, mw: 480, can: C ? "Press a gateway to send it a request" : "Press a bar to order there", cap: C ? `rule = "${RULE[s.rule]}", key = "${key(s)}"` : `Day ${s.day}. ${{ alone: "The rule: each bar has its own list", type: "The rule: read, mix, then type", plus: "The rule: press plus, then mix" }[s.rule]}`, alt: C ? "A client, the gateways and their counters" : "You, the smoothie bars and their lists or the shared screen", nodes, edges, msgs: s.msgs.filter(m => !(alone && (m.a === "scr" || m.b === "scr"))).map(m => ({ k: m.k, a: m.a, b: !C && m.b === "you" ? "ear" : m.b, v: C ? m.c : m.e, cls: m.cls })) },
        { t: "lines", k: "log", more: true, prose: true, cap: C ? "The last answers" : "Your last orders", items: s.log.slice(-4).map(x => ({ k: x.k, v: C ? `gw${x.i + 1}: number ${x.n}` : `${big(BAR[x.i])}: number ${x.n}`, sub: C ? x.yes ? "200" : "429" : x.yes ? "yes" : "no", cls: x.yes ? "" : "bad" })), empty: "none yet" },
      ];
    },
    goals: [
      { n: { e: "Read first, type later: make the number on the screen go down", c: 'rule = "get, then set": make the shared counter go down' }, hint: { e: "A helper types the number worked out before mixing. What if that was a long time ago?", c: "A gateway writes the number worked out from its GET. What if that was long ago?" }, how: { e: "The pool bar reads 0 and mixes very long. Meanwhile, the beach bar types 1 and 2. Then the pool bar types its old 1.", c: "gw1 reads 0 and takes very long. Meanwhile, gw2 writes 1 and 2. Then gw1 writes its old 1." }, ok: x => !!x.s.did.down, by: { inp: { free: 3, bars: 3, rule: "plus" }, acts: ["type", "b0", "b1", "b1", "b1", "b1", "b0"] } },
      { n: { e: "Read first, type later: in one day, get twice as many smoothies as are free", c: 'rule = "get, then set": get twice LIMIT requests through in one minute' }, hint: { e: "Two bars that read the same number count two smoothies as one.", c: "Two gateways that read the same number count two requests as one." }, how: { e: "Each time, you order at two bars before either has typed. Both type the same number, so every two smoothies count as one: six, not three.", c: "Each time, two gateways read before either has written. Both write the same number, so every two requests count as one: six get through, not three." }, ok: x => !!x.s.did.twice, by: { inp: { free: 3, bars: 3, rule: "plus" }, acts: ["type", "b0", "b1", "b0", "b1", "b0", "b1", "b0", "b1", "b0", "b1", "b0", "b1"] } },
      { n: { e: "Change the numbers. Then hear a no with \"press plus first\" before you've had a smoothie that day", c: 'Change the numbers. Then get a 429 with rule = "incr" before the first 200' }, hint: { e: "The no comes as soon as the number is too high. How few may be free for that?", c: "The 429 comes as soon as the number is too high. How low must LIMIT be for that?" }, how: { e: "Only one smoothie is free. The pool bar presses plus and still mixes it. The beach bar sees 2, so you hear a no before you have a smoothie.", c: "LIMIT is 1. gw1 gets number 1 and isn't done yet. gw2 gets 2, so it answers 429 before any request got a 200." }, ok: x => !!x.s.did.early, by: { inp: { free: 1, bars: 4, rule: "plus" }, acts: ["day", "b0", "b1"] } },
    ],
    think: ["Ask: <b>who can see the whole number?</b> If every place counts only what it sees itself, the limit holds for each place, not for the person.", "Look for the gap between reading and writing. What if somebody else reads in that gap? Add first and decide by the number that comes back: then there's no gap.", "Decide beforehand what happens when the shared screen is dark. A smoothie too many does no harm, so say yes. For tries at a password, say no.", "Every look at the shared number costs time. So each place can take a few numbers at once and give them out alone. The price: a no may come a bit too early."],
    life: ["The ticket machine at a bakery never gives two waiting people the same number, however many come at once. It counts first, and you wait afterwards.", "Two people share a dog. Both read \"not fed yet\" on the note on the fridge, and each writes \"fed\" only afterwards. The dog eats twice.", "A site allows five wrong passwords. If each of its servers counts alone, somebody who guesses gets five tries on every server."],
    map: [["You", "One client: the user in <code>key</code>"], ["A smoothie bar", "A gateway server"], ["So many a day are free", "<code>LIMIT</code> requests in each window"], ["A list of its own", "A counter in the server's memory, <code>self.own</code>"], ["The screen that all bars share", "A shared store, such as Redis"], ["Read the number, type the new one later", "GET, then SET: a race"], ["Press plus first", "INCR: add and read in one atomic step"], ["A new day starts at 0", "A new window has a new key"]],
    limit: "Here one person orders, and one thing happens after the other. A real gateway handles many requests at once. The gap between GET and SET is far shorter than the time to mix a smoothie, but a client that sends many requests at once still hits it again and again. The function incr only stands for INCR: in Python, its lines aren't one single step. A real counter also gets an expiry, so that old keys disappear. And if the rule needs more than one number, as a token bucket does, the whole calculation usually runs inside Redis as one Lua script.",
    py: (inp, acts) => `bars, out, day, rule = [Gateway() for _ in range(${inp.bars})], [], 0, ""
for e in ${JSON.stringify(replay(inp, acts).ev)}:
    if e[0] == "new": day, rule = day + 1, e[1]
    if e[0] == "b": bars[e[1]].start(f"ann:{day}", rule)
    if e[0] == "e": out.append(bars[e[1]].finish(f"ann:{day}", rule))
RESULT = [out, sorted(store.items()), [sorted(b.own.items()) for b in bars]]`,
    out: R => ends(R.steps[R.steps.length - 1].s),
  });
})();
}
// ==== hld.llmapp ====
// A context builder with a token budget: what is always in, what fits, and what the model never sees. The history grows by one message a day, and you pin the messages that must not fall out.
(() => {
  const COVER = 10, LAST = 7, PAGES = [10, 20, 25, 10, 25, 10, 25], FACT = { 0: "the nuts", 3: "the tooth", 5: "the meat" }, SAYS = [0, 3, 5];
  const TEXT = [["No nuts, they make her ill", "no nuts, they make me ill"], ["Slept badly, two stories", "slept badly, two stories"], ["Visit from five friends", "five friends were here"], ["Loose tooth: no hard food", "loose tooth: no hard food"], ["The X-ray looks good", "the X-ray looks good"], ["No meat any more", "no meat any more"], ["Walked to the window", "walked to the window"]];
  const MENU = [["salad with nuts", "no nuts", "salad"], ["crunchy toast", "no hard food", "bread"], ["meat soup", "no meat", "bowl"], ["plain pasta", "no pasta", "pasta"]];
  const WHO = ["woman", "man", "oldwoman", "oldman", "person", "cook"], they = s => s.h % 2 ? "she" : "he", co = t => `<code>${t}</code>`, big = t => t[0].toUpperCase() + t.slice(1), H = s => "Helper " + s.h, hi = i => co(`history[${i}]`);
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], pages = L => `page${L.length > 1 ? "s" : ""} ${and(L.map(i => i + 1).sort((a, b) => a - b))}`, opt = (...L) => L.map(([e, c]) => ({ e, c: c === undefined ? e : c }));
  const word = n => ["no", "one", "two", "three", "four", "five", "six"][n], dish = d => MENU[d][0], says = d => `"${MENU[d][1]}"`;

  // build() and model(), one page at a time. Each part gives back the lines that run
  function open(s) {
    s.h++; s.ev.push([s.day, s.pins.slice()]); s.seg = [{ i: -1, a: 0, w: COVER }]; s.used = COVER; s.cut = null; s.lunch = null; s.over = false; s.now = null;
    for (const i of s.pins) { s.seg.push({ i, a: s.used, w: s.size[i] }); s.used += s.size[i]; }
    return [8, 9, 10];
  }
  function turn(s, i) {
    if (s.pins.includes(i)) return [11, 12, 13];
    if (s.used + s.size[i] > s.secs) { s.cut = { i, a: s.used, w: s.size[i] }; s.now = null; return [11, 12, 14, 15]; }
    s.seg.push({ i, a: s.used, w: s.size[i] }); s.used += s.size[i]; s.now = i; return [11, 12, 14, 16, 17];
  }
  const seen = s => s.seg.map(x => x.i).filter(i => i >= 0);
  function serve(s) {
    const R = seen(s), d = [0, 1, 2, 3].find(k => !R.includes(SAYS[k])), p = SAYS[d], miss = SAYS.filter(i => i < s.day && !R.includes(i));
    s.lunch = d; s.bad = d < 3 && p < s.day ? p : -1; s.over = true; s.sum += s.used; s.out.push([dish(d), s.used]); s.rest = Array.from({ length: s.day }, (_, i) => i).filter(i => !R.includes(i));
    if (s.your) { if (s.day === LAST && s.bad < 0) s.did.seven = true; if (miss.length === 1 && miss[0] === s.day - 1) s.did.fresh = true; if (s.secs <= 40 && s.day > 5 && s.bad < 0) s.did.short = true; }
    return [18, 21, ...Array(d + 1).fill([22, 23]).flat(), 24];
  }
  function visit(s) { const l = open(s); for (let i = s.day - 1; i >= 0 && !s.cut; i--) l.push(...turn(s, i)); if (!s.cut) l.push(11); return [...l, ...serve(s)]; }
  // a visit that is only told, not shown: this helper reads as well, so the seconds count
  const quiet = (s, day) => { let t = COVER + s.pins.reduce((a, i) => a + s.size[i], 0); for (let i = day - 1; i >= 0; i--) if (!s.pins.includes(i)) { if (t + s.size[i] > s.secs) break; t += s.size[i]; } s.sum += t; };
  const close = s => { s.seg = []; s.used = 0; s.cut = null; s.lunch = null; s.over = false; s.now = null; };

  // what the helper found out, and what that means for the lunch
  function tell(s, add, lines, lead = ["", ""], end = ["", ""]) {
    const R = seen(s), own = R.filter(i => !s.pins.includes(i)), deep = own.length ? Math.min(...own) : -1, she = they(s), d = s.lunch, know = SAYS.filter(i => R.includes(i)), L = s.rest, fresh = L.includes(s.day - 1);
    const far = s.rest.length ? deep < 0 ? "has time for nothing but the cover" : `gets as far as page ${deep + 1}` : "reads the whole file", back = deep < 0 ? "holds only SYSTEM and what is pinned" : `goes back to ${hi(deep)}`;
    if (s.bad >= 0) return add(lines, s, `${lead[0]}${H(s)} ${far}. Page ${s.bad + 1} isn't read, so ${she} knows nothing about ${FACT[s.bad]} and brings ${dish(d)}.${end[0]}`, `${lead[1]}The context ${back}. ${hi(s.bad)} is left out, so the model doesn't see ${co(says(d))} and answers ${co(`"${dish(d)}"`)}.${end[1]}`);
    const rest = !L.length ? "" : fresh ? " But the newest page isn't read: the cover takes too long." : ` ${big(pages(L))} ${L.length > 1 ? "aren't" : "isn't"} read, but nobody misses ${L.length > 1 ? "them" : "it"}.`;
    add(lines, s, `${lead[0]}${H(s)} ${far} and knows about ${and(know.map(i => FACT[i]))}, so ${dish(d)} is right.${rest}${end[0]}`, `${lead[1]}${s.used} of ${s.secs} tokens are used, and ${and(know.map(i => co(says(SAYS.indexOf(i)))))} ${know.length > 1 ? "are" : "is"} in the context. So ${co(`"${dish(d)}"`)} is right.${!L.length ? "" : fresh ? " But the newest message is left out: what is pinned takes too much." : ` Left out: ${and(L.slice().sort((a, b) => a - b).map(hi))}.`}${end[1]}`);
  }

  function press(s, k, add) {
    if (k === "again") { s.day = 1; s.pins = []; s.h = 0; s.sum = 0; const l = visit(s); return tell(s, add, l, ["Day 1 again: a file with one page. ", "Back to a history with one message. "]); }
    if (k === "day") {
      if (s.day === LAST) return add(null, s, "After seven days, Mia may go home. Go back to day 1, or change the numbers.", "Seven messages are the most that fit into this picture. Start again, or change the numbers.");
      const i = s.day++, l = visit(s); return tell(s, add, l, [`Day ${s.day}: ${{ 4: "Mia has a loose tooth", 6: "Mia doesn't want meat any more" }[s.day] || "a new page on top"}. `, `A new message, ${hi(i)}. `]);
    }
    const i = +k[1]; if (i >= s.day) return add(null, s, "That page isn't in the file yet.", "That message isn't in the history yet.");
    if (s.pins.includes(i)) { s.pins = s.pins.filter(x => x !== i); const l = visit(s); return tell(s, add, l, [`Page ${i + 1} is off the cover. `, `${hi(i)} isn't pinned any more. `]); }
    const need = COVER + [...s.pins, i].reduce((a, x) => a + s.size[x], 0);
    if (need > s.secs) return add(null, s, `The cover alone would take ${need} seconds then, and there are only ${s.secs}. Take another page off the cover first.`, `SYSTEM and the pinned messages would take ${need} tokens then, more than the ${co("BUDGET")} of ${s.secs}. Unpin another one first.`);
    s.pins.push(i); const l = visit(s); tell(s, add, l, [`Page ${i + 1} is on the cover now. `, `${hi(i)} is pinned now. `]);
  }

  // the demonstration: days go by until page 1 is no longer reached. Then it goes on the cover
  function play(inp, add) {
    const s = { secs: inp.secs, size: inp.pages, day: 1, pins: [], h: 0, seg: [], used: 0, cut: null, lunch: null, bad: -1, over: false, now: null, rest: [], sum: 0, out: [], ev: [], did: {}, your: false }, T = s.secs, z = s.size;
    let l; close(s); s.h = 1;
    add(null, s, `Every day another helper brings Mia's lunch, and nobody tells them anything about her. They have only this file, and ${T} seconds to read it. Then the next bed is waiting.`, `The model keeps nothing between two requests. So with every question, the app builds a new context from the history. ${T} tokens are the most that fit in.`);
    s.h = 0; l = visit(s);
    add(l, s, `${H(s)} reads the cover and page 1: nuts make Mia ill. So the first dish on the menu, the salad with nuts, is out. She takes the next one: crunchy toast.`, `The context holds SYSTEM and ${hi(0)}, so ${co('"no nuts"')} is in it. The model leaves out the first dish and answers with the next one: ${co('"crunchy toast"')}.`);
    let k = 2; for (; k < LAST; k++) if (COVER + z.slice(0, k).reduce((a, b) => a + b, 0) > T) break;
    for (let d = 2; d < k; d++) quiet(s, d); s.day = k; s.h = k; close(s);
    add(null, s, `${big(word(k - 1))} more day${k > 2 ? "s" : ""}, ${word(k - 1)} more page${k > 2 ? "s" : ""}. New pages go on top, and after the cover the helpers read the newest one first: what happened last usually matters most.`, `${big(word(k - 1))} more message${k > 2 ? "s" : ""}. After SYSTEM, ${co("build")} takes the newest one first, because it usually matters most, and goes back from there.`);
    s.h = k - 1; l = open(s); l.push(...turn(s, k - 1));
    add(l, s, `${H(s)} begins with the cover: ${COVER} seconds. Then comes the newest page, ${z[k - 1]} more. That makes ${s.used} of ${T}.`, `SYSTEM takes ${COVER} tokens, and ${hi(k - 1)}, the newest message, takes ${z[k - 1]}. That makes ${s.used} of ${T}.`);
    // everything that still fits in one step, then the page that doesn't
    let i = k - 2; const fit = [], more = []; for (; i >= 0; i--) { l = turn(s, i); if (s.cut) break; fit.push(i); more.push(...l); }
    if (fit.length) { const cut = s.cut, took = fit.reduce((a, x) => a + z[x], 0); s.cut = null; s.now = fit[fit.length - 1]; add(more, s, `There's still time for ${pages(fit)}: ${took} seconds. That makes ${s.used} of ${T}.`, `${and(fit.map(hi))} still fit${fit.length > 1 ? "" : "s"}: ${took} tokens. That makes ${s.used} of ${T}.`); s.cut = cut; s.now = null; }
    const left = T - s.used, few = left ? `only ${left} ${left === 1 ? "is" : "are"} left` : "no time is left", then = s.used; l.push(...serve(s));
    add(l, s, `Page ${i + 1} needs ${z[i]} seconds, and ${few}. So ${H(s).toLowerCase()} closes the file${i ? " without having seen page 1" : ""} and brings the first dish on the menu, the salad with nuts. ${T > 60 ? "More time has only put this off." : "Luckily, Mia looks before she eats."}`, `${hi(i)} needs ${z[i]} tokens, and ${left ? few : "nothing is left"}: ${co("break")}. So ${co('"no nuts"')} isn't in the context, and the model answers with the first dish: ${co('"salad with nuts"')}.${T > 60 ? " A bigger budget has only put this off." : ""}`,
      { q: { e: `${then} of ${T} seconds are gone, and page ${i + 1} needs ${z[i]}. What does ${H(s).toLowerCase()} bring?`, c: `${then} of ${T} tokens are used, and ${hi(i)} needs ${z[i]}. What does the model answer?` }, opts: opt(["Something without nuts: it's in the file", "A dish without nuts: it's in the history"], ["The salad with nuts", "salad with nuts"], [`${big(they(s))} asks Mia first`, "It asks back first"]), a: 1, why: { e: `Page 1 isn't reached any more. ${big(they(s))} doesn't even know that something is missing, so why should ${they(s)} ask?`, c: `${hi(0)} no longer fits. The model can't see that something is missing, and it doesn't remember the last request.` } });
    const before = seen(s); s.pins = [0]; close(s); s.h++;
    add(null, s, `Page 1 is still in the file, but that's no help if nobody gets that far. So you copy it onto the cover, where every helper begins. Now helper ${s.h} gets the file, to find a better lunch.`, `${hi(0)} is still saved, but it wasn't in the last context. So you pin it: what is pinned goes into every context, right behind SYSTEM. Then the app asks again.`);
    s.h--; l = visit(s);
    const lost = before.filter(i => !seen(s).includes(i)), top = COVER + z[0], ends = k < 4 ? ["", ""] : null, go = () => { s.your = true; return s.bad >= 0 ? [" So one page on the cover isn't enough.", " So one pinned message isn't enough."] : [" What nobody may miss stands on the cover. The rest is read as long as there's time.", " What must never be missed is pinned. The rest goes in as long as there's room."]; };
    const price = lost.length ? { q: { e: `"No nuts" is on the cover now and takes ${z[0]} seconds. What's the price?`, c: `${hi(0)} is pinned now and takes ${z[0]} tokens. What's the price?` }, opts: opt(["The helpers read for longer now", "The budget grows by that much"], ["There is none: now everything is read", "There is none: now everything fits"], [`${big(pages(lost))} ${lost.length > 1 ? "aren't" : "isn't"} read any more`, `${and(lost.slice().sort((a, b) => a - b).map(i => `history[${i}]`))} ${lost.length > 1 ? "no longer fit" : "no longer fits"}`]), a: 2, why: { e: `There are still only ${T} seconds. What the cover takes is missing at the other end.`, c: `The budget is still ${T} tokens. What is pinned leaves less room for the rest.` } } : null;
    const dishQ = { q: { e: `"No nuts" is on the cover now, and ${H(s).toLowerCase()} reads the newest pages first. Page 4 says "no hard food". The menu begins with salad with nuts, crunchy toast, meat soup. What does ${H(s).toLowerCase()} bring?`, c: `"no nuts" is pinned now, and the newest messages go in first. history[3] says "no hard food". The dishes in order: salad with nuts, crunchy toast, meat soup. What does the model answer?` }, opts: opt(["The salad with nuts", "salad with nuts"], ["Crunchy toast", "crunchy toast"], ["Meat soup", "meat soup"]), a: Math.min(2, s.lunch), why: { e: "Each helper takes the first dish that fits everything they have read.", c: "The model takes the first dish that fits everything in its context." } };
    if (s.bad < 0 && lost.length && k < 4) add(l, s, `${H(s)} knows about the nuts right from the cover, so ${dish(s.lunch)} is right. But the cover takes ${top} seconds now, and there's no time left for ${pages(lost)}. That's the price.`, `${co('"no nuts"')} is in the context now, so ${co(`"${dish(s.lunch)}"`)} is right. But ${top} tokens are gone before the loop begins, and ${and(lost.slice().sort((a, b) => a - b).map(hi))} no longer ${lost.length > 1 ? "fit" : "fits"}. That's the price.`, price);
    else { const E = ends || go(); let done = false; tell(s, (a, b, e, c) => { done = true; add(a, b, e, c, k < 4 ? price : dishQ); }, l, undefined, E); }
    if (k < 4) {
      if (k < 3) { quiet(s, 3); s.h++; }
      s.day = 4; close(s); s.h++;
      add(null, s, `Day 4${k < 3 ? ", two new pages" : ", and a new page on top"}: Mia has a loose tooth, so no hard food.`, `${k < 3 ? "Two new messages. The last one is" : "A new message,"} ${hi(3)}: ${co('"no hard food"')}. Toast is no longer a good answer.`);
      s.h--; l = visit(s); const got = seen(s).includes(3), E = go();
      const ask = { q: { e: "The newest page is about the tooth. Does it have to go on the cover for today's helper?", c: `The newest message says ${co('"no hard food"')}. Does it have to be pinned for this request?` }, opts: opt(["No, the newest page is read first", "No, the newest message goes in first"], ["Yes, or this helper won't see it", "Yes, or the model won't see it"]), a: 0, why: { e: "It comes right after the cover. It gets lost only when enough new pages lie on top of it.", c: "It comes right behind what is pinned. It gets lost only when enough new messages have come after it." } };
      if (got && s.bad < 0) add(l, s, `${H(s)} reads page 4 right after the cover, because it's the newest. No nuts and nothing hard: meat soup is right.${E[0]}`, `${hi(3)} is the newest message, so it goes in first. ${co('"no nuts"')} and ${co('"no hard food"')} are both in the context: ${co('"meat soup"')} is right.${E[1]}`, ask);
      else tell(s, add, l, undefined, E);
    }
    s.your = true; return s;
  }
  const replay = (inp, acts) => { const add = () => {}, s = play(inp, add); for (const k of acts) press(s, k, add); return s; };

  PLAY({
    id: "hld.llmapp",
    name: { e: "Page 1 says \"no nuts\". Why are there nuts in the salad?", c: "Context builder: what fits into the token budget?" },
    aim: { e: "Find out why a helper can miss something that is still in the file.", c: "Find out why a model can miss something that is still in the chat." },
    link: { e: "The helpers are the model, which remembers nothing. The file is the whole chat, the seconds are the tokens it may read. A page on the cover is pinned: it's sent each time.", c: "The model sees only the context that build puts together for this request: SYSTEM, pinned messages, then the newest ones until BUDGET is used up." },
    story: ({ secs: T }) => ({ e: `Mia is in hospital with a broken leg. Every day another helper brings her lunch, after ${T} seconds with her file.`, c: `Mia has been chatting with an assistant for days. Each request to the model holds ${T} tokens at most.` }),
    task: { e: "Find out how far each helper gets, and what they never find out.", c: "Find out which messages fit into the budget, and what the model never sees." },
    press: { e: "Press a page to put it on the cover, or to take it off. Then the next helper reads the file.", c: "Press a message to pin it or to unpin it. Then the app asks the model again." },
    watch: { e: "How far does a helper get before the time is up? What does that helper never find out?", c: "Which messages still fit into the budget? What does the model never see?" },
    got: { e: "Every helper starts from nothing and knows only what fits into the time. New pages push old ones out, though they're still in the file. What nobody may miss belongs on the cover, and it costs time every day.", c: "About this chat, the model knows only what's in the context, and that has a limit. New messages push old ones out, though they're still saved. Pin what must never be missed, and no more: it costs tokens every time." },
    quiz: { q: { e: "You told a chat assistant your name in your first message. 300 messages later it asks for your name, though you can still see that message. Why?", c: "BUDGET is 4,000 tokens. The system prompt takes 500, and each message takes 100. The chat has 300 messages. How many does the model see?" },
      opts: opt(["The app no longer sends that message along", "35"], ["The assistant has deleted it from the chat", "40"], ["The assistant knows it, but wants to be polite", "300"]), a: 0,
      why: { e: "With every question, the app sends one text of limited length. Your screen shows the whole chat, but the assistant gets only what still fits.", c: "4,000 - 500 leaves 3,500 tokens for messages, and 3,500 / 100 = 35. The other 265 are still saved, but they aren't sent." } },
    start: { secs: 60, pages: PAGES },
    turn: { inp: { secs: 70, pages: PAGES }, e: "Now each helper has 70 seconds. Does that save page 1? And what does the last helper bring?", c: "Now the budget is 70 tokens. Does that save the first message? And what is the last answer?" },
    inputs: [
      { k: "secs", n: { e: "Seconds for the file", c: "BUDGET" }, t: "range", min: 40, max: 90, step: 5, fmt: (v, C) => C ? v : v + " s" },
      { k: "pages", n: { e: "Seconds for pages 1 to 7", c: "Tokens of messages 1 to 7" }, t: "list", max: 40 },
    ],
    check(n) {
      const L = n.pages; if (!Array.isArray(L) || L.length !== LAST || !L.every(x => Number.isInteger(x) && x >= 5 && x <= 30)) return "Type seven whole numbers from 5 to 30.";
      if (COVER + SAYS.reduce((a, i) => a + L[i], 0) > n.secs) return `Numbers 1, 4 and 6 together may be ${n.secs - COVER} at most, or no right lunch is possible at the end. Make them smaller, or raise the limit.`;
      return COVER + L.reduce((a, b) => a + b, 0) <= n.secs ? "With these numbers everything fits in, so nothing gets lost. Make some of them bigger." : "";
    },
    restart: true,
    tries: [
      { n: { e: "Give them 90 seconds", c: "BUDGET = 90" }, inp: { secs: 90, pages: PAGES } },
      { n: { e: "Only 40 seconds", c: "BUDGET = 40" }, inp: { secs: 40, pages: PAGES } },
      { n: { e: "Long pages", c: "Long messages" }, inp: { secs: 60, pages: [10, 30, 30, 10, 30, 10, 30] } },
    ],
    random(r) { const five = (a, b) => 5 * (a + Math.floor(r() * (b - a + 1))); return { secs: five(8, 15), pages: Array.from({ length: LAST }, (_, i) => FACT[i] ? five(1, 2) : five(3, 6)) }; },
    hint: { e: "Press a page to put it on the cover or to take it off again. The button under the picture adds a day.", c: "Press a message to pin or unpin it. The button under the picture adds a message." },
    code: ({ secs }) => `BUDGET = ${secs}
SYSTEM = ("Suggest one lunch for Mia.", ${COVER})
MENU = {"salad with nuts": "no nuts",
        "crunchy toast": "no hard food",
        "meat soup": "no meat", "plain pasta": "no pasta"}

def build(history, pinned):
    context = [SYSTEM] + pinned
    used = sum(tokens for text, tokens in context)
    recent = []
    for message in reversed(history):
        if message in pinned:
            continue
        if used + message[1] > BUDGET:
            break  # older ones stay out
        recent.insert(0, message)
        used += message[1]
    return context + recent

def model(context):  # knows only this
    text = " ".join(text for text, tokens in context)
    for dish, against in MENU.items():
        if against not in text:
            return dish`,
    run: (inp, add) => play(inp, add).out,
    acts: s => [
      { k: "day", n: { e: "One more day", c: "One more message" }, ic: "plus", off: s.day === LAST },
      { k: "again", n: { e: "Back to day 1", c: "Back to one message" }, ic: "reset" },
    ],
    act: (s, k, add) => press(s, k, add),
    tap: k => ({ act: k }),
    draw(s, { code: C }) {
      const n = s.day, X0 = 8, u = 310 / s.secs, R = seen(s), nodes = [], edges = [], unit = C ? "tokens" : "seconds", num = i => C ? `[${i}]` : String(i + 1);
      nodes.push({ k: "who", x: 26, y: 24, pic: C ? "chip" : WHO[(s.h - 1) % WHO.length], pw: 36, lab: "right", v: C ? `request ${s.h}` : `helper ${s.h}`, sub: `${s.used} of ${s.secs} ${unit}` });
      nodes.push(s.lunch === null ? { k: "lunch", x: 206, y: 24, pic: "tray", pw: 36, lab: "right", v: C ? "no answer yet" : "no lunch yet", cls: "dim" } : { k: "lunch", x: 206, y: 24, pic: MENU[s.lunch][2], pw: 36, lab: "right", v: dish(s.lunch), sub: s.bad < 0 ? "right" : `wrong, see ${C ? num(s.bad) : `page ${s.bad + 1}`}`, cls: s.bad < 0 ? "ok" : "bad" });
      // the time for the file: everything that is read lies in this bar, as long as it takes
      nodes.push({ k: "frame", x: X0 + 155, y: 63, box: true, bw: 310, v: s.seg.length ? "" : C ? `the context: ${s.secs} tokens at most` : `${s.secs} seconds to read`, cls: s.seg.length ? "dim" : "" });
      for (const [k, y] of [["e0", 41], ["e1", 85], ["e2", 101]]) nodes.push({ k, x: X0 + 310, y, hide: true });
      edges.push({ k: "end", a: "e0", b: "e1" }, { k: "end2", a: "e1", b: "e2", v: C ? String(s.secs) : `${s.secs} s` });
      const seg = ({ i, a, w }, cls) => { const b = Math.min(a + w, (356 - X0) / u), px = (b - a) * u; nodes.push({ k: "g" + i, x: X0 + (a + b) / 2 * u, y: 63, box: true, bw: px - 2, v: i < 0 ? px > 40 ? C ? "system" : "cover" : px > 26 ? C ? "sys" : "c" : "" : px > 46 && !C ? `page ${i + 1}` : num(i), cls }); };
      for (const x of s.seg) seg(x, x.i >= 0 && x.i === s.now && !s.over ? "on" : "seen"); if (s.cut) seg(s.cut, "bad");
      const row = i => 101 + 27 * (n - i), sign = (i, y, v) => { const w = v.length * 7.5 + 10; nodes.push({ k: "a" + i, x: 320 - w / 2, y, hide: true }, { k: "z" + i, x: 320 + w / 2, y, hide: true }); edges.push({ k: "t" + i, a: "a" + i, b: "z" + i, v, cls: "dim" }); };
      nodes.push({ k: "cover", x: 20, y: row(n), pic: C ? "gear" : "folder", pw: 24, lab: "right", v: C ? `SYSTEM: "Suggest one lunch for Mia." (${COVER})` : `Cover: Mia, room 7, one lunch (${COVER} s)`, cls: s.seg.length ? "seen" : "" });
      for (let i = 0; i < n; i++) {
        const pin = s.pins.includes(i), read = R.includes(i), out = s.over && !read, y = row(i);
        nodes.push({ k: "p" + i, x: 20, y, pic: pin ? "tag" : "paper", pw: 24, lab: "right", v: `${num(i)} ${TEXT[i][+C]} (${s.size[i]}${C ? "" : " s"})`, cls: read ? i === s.now && !s.over ? "on" : "seen" : out ? "dim" : "", tap: "p" + i, lbl: `${C ? `history[${i}]` : `Page ${i + 1}`}: ${TEXT[i][+C]}, ${s.size[i]} ${unit}${pin ? C ? ", pinned" : ", on the cover" : out ? C ? ", left out" : ", not read" : ""}. Press to ${pin ? C ? "unpin it" : "take it off the cover" : C ? "pin it" : "put it on the cover"}` });
        if (pin || out) sign(i, y, pin ? C ? "pinned" : "cover" : C ? "left out" : "not read");
      }
      const known = new Set(R.map(i => SAYS.indexOf(i)));
      return [
        { t: "graph", k: "file", h: 118 + 27 * Math.max(n, 4), mw: 520, can: C ? "Press a message to pin it" : "Press a page to put it on the cover", cap: C ? `Filling the context from history (${n} message${n > 1 ? "s" : ""})` : `Day ${n}: the time to read, and Mia's file`, alt: C ? "The context as a bar, and the messages in the history" : "The time as a bar, and the pages of the file", nodes, edges },
        { t: "lines", k: "menu", more: true, prose: true, cap: C ? "MENU: the first dish that nothing speaks against" : "The menu: they take the first dish that fits", items: MENU.map(([v, no], i) => ({ k: i, v, sub: s.over && known.has(i) ? `out: "${no}"` : s.lunch === i ? C ? "the answer" : "today's lunch" : "", cls: s.lunch === i ? "on" : s.over && known.has(i) ? "dim" : "" })) },
        { t: "vars", more: true, items: [[C ? "tokens sent in all requests so far" : "seconds read by all helpers so far", s.sum]] },
      ];
    },
    goals: [
      { n: { e: "Get a right lunch on day 7", c: "Get a right answer with 7 messages in the history" }, hint: { e: "Which pages change what Mia may eat? Only these must never be missed.", c: "Which messages change the right answer? Only these must never be missed." }, how: { e: "Only three pages matter for lunch: nuts, tooth and meat. Each goes on the cover when newer pages would hide it. The others may be missed.", c: "Only three messages matter for the answer. Each one is pinned when newer ones would push it out. The others may be left out." }, ok: x => !!x.s.did.seven, by: { inp: { secs: 60, pages: PAGES }, acts: ["day", "day", "p3", "day", "p5"] } },
      { n: { e: "Get a wrong lunch only because the newest page isn't read", c: "Get a wrong answer only because the newest message is left out" }, hint: { e: "The cover is read first. What happens if there is too much on it?", c: "Pinned messages go in first. What happens if too much is pinned?" }, how: { e: "It also puts page 5 on the cover, which nobody needs for lunch. Now the cover takes all the time, and the new page about the meat isn't read.", c: "It also pins history[4], which isn't needed. Now the pinned messages use up the budget, and the newest message, about the meat, is left out." }, ok: x => !!x.s.did.fresh, by: { inp: { secs: 60, pages: PAGES }, acts: ["day", "day", "p3", "p4"] } },
      { n: { e: "Give the helpers only 40 seconds, and get a right lunch on day 6 or 7", c: "Set BUDGET to 40, and get a right answer with 6 or 7 messages" }, hint: { e: "There's room for the cover and very little else. Which page must go on it after page 1?", c: "There's room for what is pinned and very little else. What must be pinned after history[0]?" }, how: { e: "On day 5 the tooth goes on the cover too. On day 6 there is time for the cover and the short new page about the meat, and that's enough.", c: "It pins \"no hard food\" too. With 6 messages, the budget still holds the short newest one about the meat, and that's enough." }, ok: x => !!x.s.did.short, by: { inp: { secs: 40, pages: PAGES }, acts: ["day", "p3", "day"] } },
    ],
    think: ["Ask first: <b>what does the one who answers really get to see?</b> Not what is saved somewhere, and not what is on your own screen.", "Sort everything into three heaps: always needed, needed now, nice to have. Give away the room in this order.", "What falls out can stay as a short version: two lines instead of ten pages. But somebody has to write it, and details get lost.", "More room only puts the problem off. And a longer text has to be read again every single time: that costs money, and the answer begins later."],
    life: ["In many hospitals, an allergy is written on the front of the file, or on a band around the wrist. Nobody should have to turn pages for that.", "A teacher who stands in for one day finds a single sheet on the desk: who can't hear well, and who may leave early. The rest of the year isn't on it.", "You ring a shop about your broken lamp for the third time. Somebody new answers, reads the last note and knows nothing about the first two."],
    map: [["Mia's file", "<code>history</code>: every message, saved by the app"], ["Every day another helper", "The model: it keeps nothing between two requests"], ["The seconds for the file", "<code>BUDGET</code>: the tokens that fit into one request"], ["The cover: name, room, one lunch", "<code>SYSTEM</code>, the system prompt: always in"], ["A page that you copy onto the cover", "A pinned message: always in"], ["The newest page first, until the time is up", "The loop in <code>build</code>"], ["What the helper has read", "The context"], ["The lunch", "The answer of <code>model</code>"]],
    limit: "The helpers here choose from only four dishes, and so does model in the code. A real model writes its answer piece by piece, and it can overlook something even if it's in the context. Seconds and tokens are invented here: real limits are thousands of tokens and more, and usually the answer needs room in there as well. Your question always has to go in, too: here it's part of the cover. The bar shows the messages in the order in which they are taken. The code puts the recent ones back into their old order before it sends them.",
    py: (inp, acts) => `texts = ${JSON.stringify(TEXT.map(t => t[1]))}
history, out = list(zip(texts, ${JSON.stringify(inp.pages)})), []
for day, pinned in ${JSON.stringify(replay(inp, acts).ev)}:
    context = build(history[:day], [history[i] for i in pinned])
    out.append([model(context), sum(tokens for _, tokens in context)])
RESULT = out`,
    out: R => R.steps[R.steps.length - 1].s.out,
  });
})();
