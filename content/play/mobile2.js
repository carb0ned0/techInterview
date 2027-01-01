// ==== mobile.push ====
// A push can get lost, come late or come twice, so three versions of an app show three different badges: one adds up, one copies the number, one asks the server. Everyday: a castle sends pigeons, and three cooks make sandwiches for its guests.
(() => {
  const DAYS = { wave: [1, 1, 1, -1, 1, -1], more: [1, 1, 1, 1, 1, 1], none: [1, 1, 1, -1, -1, -1] }, NUM = [1, 2, 3, 4, 5, 6], FATES = ["ok", "lost", "late", "twice"];
  const co = t => `<code>${t}</code>`, W = "no one two three four five six seven eight nine ten eleven twelve".split(" "), up1 = t => t[0].toUpperCase() + t.slice(1);
  const many = (n, what, whats = what + "s") => `${W[n]} ${n === 1 ? what : whats}`, flags = n => many(n, "flag"), guests = n => many(n, "guest"), sand = n => many(n, "sandwich", "sandwiches");
  const slip = p => `"${p.d > 0 ? "One more guest" : "One guest less"}, now ${p.n ? W[p.n] : "none"}."`, data = p => `change ${p.d}, unread ${p.n}`;
  const fate = (inp, k) => FATES.slice(1).find(f => inp[f].includes(k)) || "ok", list = a => a.join(", ");
  const A = co("add"), N = co("copy"), L = co("ask"), PUSH = co("on_push"), OPEN = co("on_open");
  // which of the three? The key is made of 0 and 1: Adam, Nora, Lea
  const WHO = { "000": ["Nobody", "None of them"], 100: ["Only Adam", "Only add"], "010": ["Only Nora", "Only copy"], "001": ["Only Lea", "Only ask"], 110: ["Adam and Nora", "add and copy"], 101: ["Adam and Lea", "add and ask"], "011": ["Nora and Lea", "copy and ask"], 111: ["All three", "All three"] };
  const ORDER = ["100", "010", "001", "110", "101", "011", "111", "000"];
  const choose = (right, others) => { const all = ORDER.filter(k => k === right || others.filter(o => o !== right).slice(0, 3).includes(k)); return { opts: all.map(k => ({ e: WHO[k][0], c: WHO[k][1] })), a: all.indexOf(right) }; };

  function run(inp, add) {
    const days = DAYS[inp.day], once = {}, ask = (k, q) => once[k] ? null : (once[k] = 1, q);
    // real: the flags on the castle. add, copy, ask: what the three have. bad: who's wrong. p: the slip that's in the picture, what: what happens to it
    const s = { real: 0, add: 0, copy: 0, ask: 0, bad: [0, 0, 0], what: "start", p: null, k: 0, looks: 0, rows: [], fine: 0, heal: 0, old: 0, rests: 0, lates: 0, dups: 0, t: 0, got: {}, how: "", floor: false };
    const judge = (name, c = name) => { s.bad = [s.add, s.copy, s.ask].map(v => +(v !== s.real)); s.rows.push([name, c, s.real, s.add, s.copy, s.ask, ...s.bad]); };
    const step = (lines, e, c, q) => { s.t++; add(lines, s, e, c, q); };

    step(null, "One flag flies on the castle for each guest. At noon, a cart takes the sandwiches up. By then, each cook needs the right number.",
      `The server knows how many messages are unread. Each time this number changes, it sends a push to the phone. The badge on the app's icon should always show the same number.`);
    s.what = "how";
    step(null, "Each pigeon brings a slip of paper, and all three read it. Adam makes one sandwich more or one less, and Nora makes as many as it says. For Lea, it only means \"look up!\": she counts the flags through her telescope.",
      `One push, three versions of the code. ${A} adds up the changes, and ${N} takes the number from the push. For ${L}, a push is only a hint: it asks the server.`);

    // a slip reaches the kitchen. how: "ok" (in time), "twice" (the same slip again) or "late"
    function land(p, how, lines) {
      const was = s.bad, clamp = s.add + p.d < 0; s.add = Math.max(0, s.add + p.d); s.copy = p.n; s.ask = s.real; s.looks++; s.what = s.how = how; s.p = p; s.got[p.k] = (s.got[p.k] || 0) + 1; if (clamp) s.floor = true;
      const honest = NUM.every(j => j > s.k || s.got[j] === 1);   // so far, every slip has come exactly once
      judge(p.k + { ok: "", late: " late", twice: " again" }[how]);
      const [a, n] = s.bad, key = s.bad.join(""), right = s.bad.map(x => 1 - x).join("");
      if (how === "ok") {
        if (was.join("") === "000" && !a) {
          const f = s.fine++, next = inp.twice.includes(p.k - 1);
          const E = [`${slip(p)} ${p.d > 0 ? "Adam makes a sandwich" : "Adam takes a sandwich away"}, Nora notes the number, and Lea counts ${flags(s.real)}. Three ways, and all three are right.`,
            `${slip(p)} All three are right again. As long as every pigeon lands once and on time, you can't see which way is the best.`,
            `${slip(p)} ${up1(flags(s.real))}, and all three have the right number.${next ? ` But the castle can't be sure: there was a strong wind when pigeon ${p.k - 1} set off, and no pigeon flies back.` : ""}`,
            `${slip(p)} ${p.d > 0 ? "A new flag goes up" : "One flag goes down"}, and all three cooks know about it.`,
            `${slip(p)} That's right for all three, once more.`, `The last pigeon lands: ${slip(p)} All three have the right number.`];
          const D = [`Push ${p.k} arrives: ${data(p)}. ${A} ${p.d > 0 ? "goes up" : "goes down"} by 1, ${N} takes the ${p.n} from the push, and ${L} gets a ${s.real} from the server. All three are right.`,
            `Push ${p.k} arrives: ${data(p)}. All three badges are right again. As long as every push arrives once and on time, you can't see which version is the best.`,
            `Push ${p.k} arrives: ${data(p)}. All three badges are right.${next ? ` But the server can't know that: for push ${p.k - 1}, it got no answer from the push service.` : ""}`,
            `Push ${p.k} arrives: ${data(p)}. ${p.d > 0 ? "A new message has come in" : "The user has read one message on a tablet"}, and all three badges know about it.`,
            `Push ${p.k} arrives: ${data(p)}. All three badges are right once more.`, `The last push arrives: ${data(p)}. All three badges are right.`];
          return step(lines, E[Math.min(f, 5)], D[Math.min(f, 5)]);
        }
        const gap = Math.abs(s.add - s.real), less = s.add < s.real, heal = was[1] && !n, nth = heal ? s.heal++ : 0;
        const gone = NUM.filter(j => j <= s.k && !s.got[j]).length, miss = less && !NUM.some(j => s.got[j] > 1);   // miss: his number is too low, and only because slips are missing
        const adam = clamp ? a ? ["Adam has no sandwich that he could take away.", `${A} is 0 already, so it stays there.`] : ["Adam has no sandwich that he could take away, and by pure luck, that's right.", `${A} is 0 already and stays there, and by pure luck, that's right.`]
          : !a ? honest ? ["Adam has counted every slip once, so he's right as well.", `${A} has counted every push once, so it's right as well.`] : ["Adam is right as well, but only by luck.", `${A} is right as well, but only by luck.`]
            : miss ? [`Adam still has ${W[gap]} too few: he can't know that ${gone === 1 ? "a slip is" : "slips are"} missing.`, `${A} is still ${gap} too low: it can't know that ${gone === 1 ? "a push is" : "pushes are"} missing.`]
              : [`Adam still has ${W[gap]} too ${less ? "few" : "many"}${heal ? ": he only changes his old number by one." : ", and no later slip will show him his mistake."}`, `${A} is still ${gap} too ${less ? "low" : "high"}${heal ? ": it only changes its old number by 1." : ", and no later push will correct it."}`];
        if (nth > 0) return step(lines, `${slip(p)} ${nth > 1 ? was[2] ? "Nora and Lea are right again." : "Nora is right again." : was[2] ? "Now Nora has the new total, and Lea has looked up, so both are right again." : "Now Nora has the new total, so she's right again."} ${a ? `Adam has ${W[gap]} too ${less ? "few" : "many"}.` : adam[0]}`,
          `Push ${p.k} arrives: ${data(p)}. ${nth > 1 ? was[2] ? `${N} and ${L} are right again.` : `${N} is right again.` : was[2] ? `Now ${N} has the new total, and ${L} has a fresh number, so both are right again.` : `Now ${N} has the new total, so it's right again.`} ${a ? `${A} is ${gap} too ${less ? "low" : "high"}.` : adam[1]}`);
        const only = s.looks === 1;   // the first slip that lands at all
        const E = heal ? only ? `For Nora, this one slip is enough, because it holds the new total. Lea looks up, so she's right as well. ${less && !clamp ? `Adam only makes one sandwich: he can't know that ${gone === 1 ? "a slip is" : "slips are"} missing.` : adam[0]}` : was[2] ? `Nora and Lea are right again: every slip brings Nora the new total, and it makes Lea look up. ${adam[0]}` : `Nora's mistake is gone, because every slip brings her the new total. ${adam[0]}` : was[2] ? `The slip makes Lea look up, so she's right again. ${adam[0]}` : `${slip(p)} Nora and Lea are right. ${adam[0]}`;
        const D = heal ? only ? `For ${N}, this one push is enough, because it holds the new total. ${L} asks the server, so it's right as well. ${less && !clamp ? `${A} only goes up by 1: it can't know that ${gone === 1 ? "a push is" : "pushes are"} missing.` : adam[1]}` : was[2] ? `${N} and ${L} are right again: every push brings the new total, and it's a reason to ask the server. ${adam[1]}` : `${N} is right again, because every push brings the new total. ${adam[1]}` : was[2] ? `For ${L}, the push is a sign to ask the server, so it's right again. ${adam[1]}` : `Push ${p.k} arrives: ${data(p)}. ${N} and ${L} are right. ${adam[1]}`;
        const q = heal ? ask("heal", { q: { e: `The next pigeon lands: ${slip(p)} Whose number is right after this?`, c: `Push ${p.k} arrives: ${data(p)}. Which badges are right after this?` }, ...choose(right, ["111", "001", "011", "101"]),
          why: a ? { e: "Nora gets the new total each time, so a mistake only lasts until the next slip. Adam goes on counting from a wrong number.", c: "copy gets the new total each time, so a mistake only lasts until the next push. add goes on counting from a wrong number." } : { e: "Nora gets the new total each time, so a mistake only lasts until the next slip. And Adam is right by pure luck.", c: "copy gets the new total each time, so a mistake only lasts until the next push. And add is right by pure luck." } }) : null;
        return step(lines, E, D, q);
      }
      const late = how === "late", same = p.n === s.real;
      const nth = s.old++, luck = was[0] && !a, odd = clamp || luck, dup = !late && s.dups++ > 0, back = same && was[1];   // nth: how many old slips have come before. dup: another one has come twice. back: the newest slip comes again after an old one
      if (late && s.lates++ > 0) return step(lines, `Pigeon ${p.k} lands late, too: ${clamp ? "nothing to take away" : p.d > 0 ? "one more" : "one less"} for Adam, and ${same ? "the right" : "an old"} number for Nora.${was[2] ? " Lea looks up, so she's right again." : ""}`, `Push ${p.k} arrives late, too: ${clamp ? `${A} stays at 0` : `${A} counts it`}, and ${N} takes ${same ? "the right" : "an old"} number.${was[2] ? ` ${L} asks the server, so it's right again.` : ""}`);
      const none = `Adam has no sandwich that he could take away${a ? "" : ", and by pure luck, that's right"}`, zero = `${A} is 0 already and stays there${a ? "" : ", and by pure luck, that's right"}`;
      const E = late || !nth ? [
        late && !clamp ? a ? "Adam counts the late slip now." : honest ? "Adam counts the late slip now, and he's right: the order doesn't matter to him." : "Adam counts the late slip now, and by pure luck, he's right."
          : clamp ? none + "." : luck ? `Adam had one too ${p.d > 0 ? "few" : "many"}, so by pure luck, counting the same guest twice makes him right.` : `Adam can't know that it's the same guest, so he ${p.d < 0 ? "takes a second sandwich away" : s.add > s.real ? "makes a sandwich for nobody" : "makes a second sandwich"}.`,
        same ? late ? "Nora gets the right number, only a bit later." : "Nora notes the same number again, and that does no harm." : late ? "Nora notes its number, but that's an old one by now." : "Nora notes a number that's already old.",
        was[2] ? "Lea looks up, so she's right again." : !late ? "Lea only looks up, and what she sees is never old." : ""]
        : [`The slip of pigeon ${p.k} comes twice${dup ? ", too" : ""}.`, `${clamp ? none : luck ? `Adam had one too ${p.d > 0 ? "few" : "many"}, so by pure luck, he's right now` : p.d < 0 ? "Adam takes one away for the same guest again" : s.add > s.real ? "Adam makes a sandwich for nobody" : "Adam makes a second sandwich for the same guest"}${odd ? "." : ", and"} ${back ? "Nora gets the newest number once more, so she's right again." : same ? "Nora notes the same number again, which does no harm." : "Nora has an old number again."}`, was[2] && !same && !odd ? "Lea looks up, so she's right again." : ""];
      const D = late || !nth ? [
        late && !clamp ? a ? `${A} counts the late push now.` : honest ? `${A} counts the late push now, and it's right: for a sum, the order doesn't matter.` : `${A} counts the late push now, and by pure luck, it's right.`
          : clamp ? zero + "." : luck ? `${A} was 1 too ${p.d > 0 ? "low" : "high"}, so by pure luck, counting the same push twice makes it right.` : `${A} can't know that it's the same push, so it counts it twice.`,
        same ? late ? `${N} gets the right number, only a bit later.` : `${N} takes the same number again, and that does no harm.` : late ? `${N} takes its number, but that's an old one by now.` : `${N} takes a number that's already old.`,
        was[2] ? `${L} asks the server, so it's right again.` : !late ? `${L} asks the server, and gets a fresh number.` : ""]
        : [`Push ${p.k} arrives twice${dup ? ", too" : ""}.`, `${clamp ? zero : luck ? `${A} was 1 too ${p.d > 0 ? "low" : "high"}, so by pure luck, it's right now` : `${A} counts it twice`}${odd ? "." : ", and"} ${back ? `${N} gets the newest number once more, so it's right again.` : same ? `${N} takes the same number again, which does no harm.` : `${N} has an old number again.`}`, was[2] && !same && !odd ? `${L} asks the server, so it's right again.` : ""];
      const one = p.d > 0 ? "\"One more\"" : "\"One less\"", now = `"${"now " + (p.n ? W[p.n] : "none")}"`, Now = up1(now.slice(1)).replace(/^/, "\"");
      const up = "\"look up!\" is right at any time.", hint = "a hint to ask the server is right at any time.";
      const reason = late ? a ? { e: `${one} is still true when it comes late, but Adam's number has another mistake in it. ${Now} is old already. And ${up}`, c: `A change still counts when it comes late, but add has another mistake in it. A number gets old. And ${hint}` }
          : { e: `${one} is still true when it comes late, but ${now} isn't. And ${up}`, c: `A change still counts when it comes late, but a number gets old. And ${hint}` }
        : a && !clamp ? same ? { e: `${one} may only be counted once. But if you note the same number twice, that does no harm. And ${up}`, c: `A change may only be counted once. But copying the same number twice does no harm. And ${hint}` }
            : { e: `${one} may only be counted once, and ${now} is only true for a while. But ${up}`, c: `A change may only be counted once, and a number is only true for a while. But ${hint}` }
          : { e: `${clamp ? `Adam has nothing left to take away, ${a ? "so his number stays wrong" : "and by pure luck, that's right"}` : `Adam had one too ${p.d > 0 ? "few" : "many"}, so by pure luck, counting twice makes him right`}. ${same ? "If you note the same number twice, that does no harm." : `But ${now} was only true for a while.`} And ${up}`,
            c: `${clamp ? `add is 0 already, so it can't go down, ${a ? "and it stays wrong" : "and by pure luck, that's right"}` : `add was 1 too ${p.d > 0 ? "low" : "high"}, so by pure luck, counting twice makes it right`}. ${same ? "Copying the same number twice does no harm." : "But a number is only true for a while."} And ${hint}` };
      const q = late && same ? null : ask("old", { q: late ? { e: `Only now, pigeon ${p.k} lands, after a long rest: ${slip(p)} Who has the wrong number after this?`, c: `Only now, push ${p.k} arrives, after a long wait: ${data(p)}. Which badges are wrong after this?` }
        : { e: `To be safe, the castle sends the slip of pigeon ${p.k} once more: ${slip(p)} Who has the wrong number after this?`, c: `To be safe, the server sends push ${p.k} once more: ${data(p)}. Which badges are wrong after this?` },
        ...choose(key, late ? ["100", "010", "110", "000"] : ["100", "110", "111", "000"]), why: reason });
      step(lines, E.filter(Boolean).join(" "), D.filter(Boolean).join(" "), q);
    }

    let wait = null;
    for (let i = 0; i < 6;) {
      const d = days[i], k = i + 1, f = fate(inp, k), was = s.bad; s.real += d; const p = { k, d, n: s.real }, keep = f === "late" || f === "twice"; s.k = k;
      if (f === "ok" || f === "twice") land(p, "ok", [17, 18, 19, 20, 21, 8, 9, 10, ...(keep && !wait ? [24] : [])]);
      else if (f === "late") {
        s.what = "wait"; s.p = p; judge(`${k} waits`);
        const rest = s.rests++;
        step([17, 18, 19, 20, ...(wait ? [] : [24])], rest ? `Pigeon ${k} has a rest as well, so the village has to wait for this news, too.` : `Pigeon ${k} sits down on a roof and has a rest. So nobody in the village knows yet that ${d > 0 ? "a guest has come" : "a guest has left"}.`,
          rest ? `Push ${k} has to wait as well, so the phone doesn't know about this change yet.` : `The phone has no network for a moment, and push ${k} has to wait. So the phone doesn't know yet that ${d > 0 ? "a new message has come in" : "a message has been read"}.`);
      } else {
        let m = k; while (!wait && m < 6 && fate(inp, m + 1) === "lost") { m++; s.real += days[m - 1]; }
        const n = m - k + 1, q0 = once.lost; s.what = "lost"; s.k = m; s.p = { k: m, d: days[m - 1], n: s.real, from: k }; judge(n > 1 ? `${k}-${m} lost` : `${k} lost`);
        const [a, nn, l] = s.bad, lucky = [was[0] && !a && ["Adam", A], was[1] && !nn && ["Nora", N], was[2] && !l && ["Lea", L]].filter(Boolean), are = lucky.length > 1 ? "are" : "is";
        const luck = [0, 1].map(i => lucky.length && `by pure luck, ${lucky.length > 2 ? "all three" : lucky.map(x => x[i]).join(" and ")} ${are} right again.`);
        const some = n === 2 ? `${k} and ${m}` : `${k} to ${m}`, again = !!q0;
        const E = n > 1 && again ? `Pigeons ${some} get lost, too. ${s.real ? `The castle has ${flags(s.real)} now` : "There are no flags on the castle any more"}, but nobody in the village looks up.`
          : n > 1 ? `${s.real ? `The castle has ${flags(s.real)} now` : "There are no flags on the castle any more"}, but no new slip has come. So nobody in the village has any reason to look up, not even Lea.`
          : !q0 ? `No slip comes. Lea can't watch the castle all the time, or she'd never finish a sandwich.${l ? luck[0] ? ` So now she's wrong, and ${luck[0]}` : " So now even she is wrong." : luck[0] ? " " + up1(luck[0]) : ""}` : `Pigeon ${k} gets lost, too: ${d > 0 ? "a flag goes up" : "a flag goes down"}, but nobody in the village looks up.`;
        const D = n > 1 && again ? `Pushes ${some} get lost, too. ${co("unread")} is ${s.real} now, but ${PUSH} doesn't run.`
          : n > 1 ? `${co("unread")} is ${s.real} now, but for these pushes, ${PUSH} hasn't run even once. So even ${L} has no reason to ask the server.`
          : !q0 ? `No push arrives, so ${PUSH} doesn't run. ${L} can't ask the server all the time, because that would empty the battery.${l ? luck[1] ? ` So now its badge is wrong, and ${luck[1]}` : " So now even its badge is wrong." : luck[1] ? " " + up1(luck[1]) : ""}` : `Push ${k} gets lost, too: ${co("unread")} is ${s.real} now, but ${PUSH} doesn't run.`;
        const lead = n > 1 ? [`Pigeons ${some} find a field of corn and stay there.`, `The phone is offline for a long time, and pushes ${some} expire.`] : [`${d > 0 ? "A new guest comes, and a flag goes up" : "A guest leaves, and a flag goes down"}. But pigeon ${k} finds a field of corn and stays there.`, `${d > 0 ? "A new message comes in" : "The user reads a message on a tablet"}. But the phone is offline, and push ${k} expires.`];
        const q = ask("lost", { q: { e: `${lead[0]} Who notices that ${n > 1 ? "slips are" : "a slip is"} missing?`, c: `${lead[1]} Which version notices that ${n > 1 ? "pushes are" : "a push is"} missing?` },
          ...choose("000", ["001", "011", "111"]), why: { e: "A pigeon that doesn't come makes no sound. For the cooks, it looks exactly as if nothing had happened.", c: "A push that doesn't come leaves no trace on the phone. It looks exactly as if nothing had happened." } });
        once.lost = 1;
        const tail = i => luck[i] && (n > 1 || again) ? " " + up1(luck[i]) : "";
        step([17, 18, 19, 20], E + tail(0), D + tail(1), q);
        i = m - 1;
      }
      if (wait) land(wait, fate(inp, wait.k), [22, 23, 8, 9, 10, ...(keep ? [24] : [])]);
      wait = keep ? p : null; i++;
    }
    if (wait) land(wait, fate(inp, wait.k), [25, 26, 8, 9, 10]);

    // noon: the user opens the app
    const was = s.ask, [a, n] = s.bad, still = a && n ? ["Adam and Nora don't know that anything is wrong.", `${A} and ${N} don't know that anything is wrong.`] : a ? ["Adam doesn't know that anything is wrong.", `${A} doesn't know that anything is wrong.`] : n ? ["Nora doesn't know that anything is wrong.", `${N} doesn't know that anything is wrong.`] : null;
    s.ask = s.real; s.looks++; s.what = "noon"; s.p = null; s.k = 7; judge("noon", "opened");
    const diff = s.real - was;
    step([27, 13], `Before the cart leaves at noon, Lea looks up once more and ${s.real ? "counts " + flags(s.real) : "sees no flag at all"}${diff > 0 ? `, so she quickly makes ${W[diff]}${was ? " more" : ""}` : diff ? `, so she takes ${sand(-diff)} away again` : ""}.${diff ? "" : " Her number was right, but she couldn't know that."}${still ? " " + still[0] : ""}`,
      `The user opens the app, so ${OPEN} runs. ${L} gets a ${s.real} from the server, ${diff ? "and its badge is right again" : "so its badge was right, but it couldn't know that"}.${still ? " " + still[1] : ""}`);

    // the last step has the result, the reason and the next thing to try: after a press, people only see this one
    const bad = 6 - NUM.filter(k => fate(inp, k) === "ok").length, none = inp.lost.length === 6, G = s.real ? up1(guests(s.real)) : "No guests are left", M = s.real ? s.real === 1 ? "1 message is unread" : `${s.real} messages are unread` : "Nothing is unread"; s.what = "end";
    const only = inp.lost.length + inp.twice.length === 0, num = (f, d) => NUM.filter(k => fate(inp, k) === f && days[k - 1] === d).length, dup = [num("twice", 1), num("twice", -1)], miss = [num("lost", 1), num("lost", -1)];
    // why Adam's number is wrong
    const reasons = [dup[0] && `he counted ${guests(dup[0])} twice`, dup[1] && `he took ${dup[1] === 1 ? "a second one" : "too many"} away for ${dup[1] === 1 ? "a guest" : "those"} who left`, miss[0] && `he never heard of ${guests(miss[0])}`, miss[1] && `he doesn't know that ${W[miss[1]]} ${miss[1] === 1 ? "has" : "have"} left`].filter(Boolean);
    const D2 = dup[0] + dup[1], M2 = miss[0] + miss[1];
    const tell = (he, him, one, more, n) => [D2 && `${he} counted ${D2 === 1 ? "one " + one : n(D2) + " " + more} twice`, M2 && `${!D2 ? M2 === 1 ? "one " + one : n(M2) + " " + more : M2 === 1 ? "another one" : n(M2) + " others"} never reached ${him}`].filter(Boolean).join(", and ");
    const why = reasons.length > 2 || s.floor && dup[1] ? tell("he", "him", "slip", "slips", n => W[n]) : reasons.join(", and "), whyC = tell("it", "it", "push", "pushes", String);
    const old = s.how === "ok" ? ["the newest slip never came", "the newest push never arrived"] : ["her last slip was an old one", "its last push was an old one"], as = s.add === s.copy ? " as well" : "";
    const chance = !s.got[6];   // Nora never got the newest slip: if her number is right, that's luck
    if (!a && !n) step([28], bad ? `${G}, and all three are right, although ${W[bad]} ${bad === 1 ? "pigeon" : "pigeons"} had bad luck. ${only ? "Adam got every slip once, and Nora got the newest one last." : `For Adam${chance ? " and Nora" : ""}, that was only luck${s.floor || chance ? "" : ": his mistakes make up for each other"}.`} ${bad < 6 ? "Can you do it with all six?" : "Which pigeon could still fool Nora?"}`
      : `${G}, and all three are right. On a good day, you'd never notice that two of these ways are risky. Now press a pigeon and give it bad luck.`,
      bad ? `${M}, and all three badges are right, although ${bad} ${bad === 1 ? "push" : "pushes"} went wrong. ${only ? `${A} got every push once, and ${N} got the newest one last.` : `For ${A}${chance ? ` and ${N}` : ""}, that was only luck${s.floor || chance ? "" : ": its mistakes make up for each other"}.`} ${bad < 6 ? "Can you do it with all six?" : `Which push could still fool ${N}?`}`
        : `${M}, and all three badges are right. On your own desk, it always looks like this, so you don't notice that two of these versions are risky. Now press a push and let it go wrong.`);
    else if (none) step([28], `${G}, but Adam and Nora haven't made a single sandwich: no slip has told them to. Lea is right, because she looks up at noon in any case. Press a pigeon to let it through.`,
      `${M}, but ${A} and ${N} show 0: no push has told them anything. ${L} is right, because it asks in any case when the user opens the app. Press a push to let it through.`);
    else if (a && n) step([28], `${G}, but Adam has ${sand(s.add)}: ${why}. Nora has ${W[s.copy]}${as}, because ${old[0]}. Press a pigeon: can you fool Lea, too?`,
      `${M}, but ${A} shows ${s.add}: ${whyC}. ${N} shows ${s.copy}${as}, because ${old[1]}. Press a push: can you fool ${L}, too?`);
    else if (a) step([28], `${G}, but Adam has ${sand(s.add)}: ${why}. Nora is right, ${chance ? "but only by luck: the newest slip never came" : "because her last slip was the newest one"}. Which pigeon could fool her, too?`,
      `${M}, but ${A} shows ${s.add}: ${whyC}. ${N} is right, ${chance ? "but only by luck: the newest push never arrived" : "because its last push was the newest one"}. Which push could fool it, too?`);
    else step([28], `${G}, but Nora has ${sand(s.copy)}, because ${old[0]}. ${only ? "Adam is right: he got every slip once, and the order doesn't matter to him." : "Adam is right, but only by luck."} Can you fool him, too?`,
      `${M}, but ${N} shows ${s.copy}, because ${old[1]}. ${only ? `${A} is right: it got every push once, and for a sum, the order doesn't matter.` : `${A} is right, but only by luck.`} Can you fool it, too?`);
    return [s.add, s.copy, s.ask, s.real];
  }

  const FATE = { ok: ["lands", "once"], lost: ["lost", "lost"], late: ["late", "late"], twice: ["twice", "2x"] };
  const opts = NUM.map(n => [n, String(n)]), only = (inp, k, f) => { const n = { ...inp }; for (const x of FATES.slice(1)) n[x] = NUM.filter(j => j === k ? x === f : inp[x].includes(j)); return n; };
  const faults = inp => inp.lost.length + inp.late.length + inp.twice.length;

  PLAY({
    id: "mobile.push",
    name: { e: "Two guests. Why does Adam make four sandwiches?", c: "Two unread messages. Why does the badge say 4?" },
    story: { e: "Three cooks in the village each make one sandwich for every guest at the castle. Pigeons tell them who comes and who goes.", c: "The server sends a push whenever a message arrives or is read elsewhere. Three versions of an app set the badge in three ways." },
    task: { e: "Say after each pigeon whose number is right. Then give pigeons bad luck: which cook can't you fool?", c: "Say after each push which badge is right. Then let pushes go wrong: which version can't you fool?" },
    press: { e: "Press a pigeon to choose: it arrives, it gets lost, it comes late, or its slip comes twice.", c: "Press a push to choose: it arrives, it gets lost, it comes late, or it comes twice." },
    watch: { e: "Compare the flags with the three numbers. Whose mistake goes away again, and when?", c: "Compare unread on the server with the three badges. Whose mistake goes away again, and when?" },
    got: { e: "Adam needs every slip, each exactly once. Nora needs the newest one to come last. Lea needs none of them: a slip only makes her look, and before it counts, she looks anyway.", c: "add needs every push, each exactly once. copy needs the newest one to come last. ask needs none of them: a push only makes it ask the server, and when the app is opened, it asks anyway." },
    quiz: {
      q: { e: "One of these messages does no harm when it comes twice or a day late. Which one?", c: "One of these pushes does no harm when it comes twice or a day late. Which one?" },
      opts: [{ e: "One more guest!", c: "{\"change\": 1}" }, { e: "Now it's three guests!", c: "{\"unread\": 3}" }, { e: "Look at the flags!", c: "{\"sync\": true}" }], a: 2,
      why: { e: "It holds no number that could be counted twice or get old. Whenever it comes, you look, and you see what's true at that moment.", c: "It holds no number that could be counted twice or get old. Whenever it comes, the app asks the server and gets what's true at that moment." },
    },
    start: { day: "wave", lost: [6], late: [], twice: [2] },
    inputs: [
      { k: "day", n: { e: "The guests", c: "CHANGES" }, t: "pick", opts: [["wave", { e: "come and go", c: "3 new, 1 read, 1 new, 1 read" }], ["more", { e: "only come", c: "6 new" }], ["none", { e: "three come, and all leave again", c: "3 new, 3 read" }]] },
      { k: "lost", n: { e: "Pigeons that get lost", c: "LOST" }, t: "many", num: true, opts },
      { k: "late", n: { e: "Pigeons that come late, after the next one", c: "LATE: arrives after the next one" }, t: "many", num: true, opts },
      { k: "twice", n: { e: "Pigeons whose slip comes twice", c: "TWICE: arrives again after the next one" }, t: "many", num: true, opts },
    ],
    fix: (inp, key) => { const n = { ...inp }; if (inp[key] instanceof Array) for (const f of FATES.slice(1)) if (f !== key) n[f] = inp[f].filter(k => !inp[key].includes(k)); return n; },
    tries: [
      { n: { e: "Every pigeon lands once", c: "Every push arrives once" }, inp: { day: "wave", lost: [], late: [], twice: [] } },
      { n: { e: "Only the last one lands", c: "Offline: only the newest arrives" }, inp: { day: "more", lost: [1, 2, 3, 4, 5], late: [], twice: [] } },
      { n: { e: "All guests have left", c: "A badge, but nothing is unread" }, inp: { day: "none", lost: [5, 6], late: [], twice: [] } },
      { n: { e: "Every slip comes twice", c: "Every push arrives twice" }, inp: { day: "more", lost: [], late: [], twice: NUM } },
    ],
    random: r => {
      const inp = { day: ["wave", "wave", "more", "none"][Math.floor(r() * 4)], lost: [], late: [], twice: [] }, n = 1 + Math.floor(r() * 3);
      for (let i = 0; i < n; i++) { const k = 1 + Math.floor(r() * 6); if (fate(inp, k) === "ok") inp[FATES[1 + Math.floor(r() * 3)]].push(k); }
      for (const f of FATES.slice(1)) inp[f].sort((a, b) => a - b); return inp;
    },
    hint: { e: "A lost \"one guest less\" leaves Adam with one sandwich too many. And for Nora, only the slip that lands last matters.", c: "A lost -1 leaves add one too high. And for copy, only the push that arrives last matters." },
    code: inp => `CHANGES = [${list(DAYS[inp.day])}]  # new or read
LOST, LATE, TWICE = [${list(inp.lost)}], [${list(inp.late)}], [${list(inp.twice)}]

server = {"unread": 0}
badge = {"add": 0, "copy": 0, "ask": 0}

def on_push(push):  # three ways to use the same push
    badge["add"] = max(0, badge["add"] + push["change"])
    badge["copy"] = push["unread"]
    badge["ask"] = server["unread"]  # a request

def on_open():  # the user opens the app
    badge["ask"] = server["unread"]

def day():
    waiting = None
    for number, change in enumerate(CHANGES, 1):
        server["unread"] += change
        push = {"change": change, "unread": server["unread"]}
        if number not in LOST + LATE:
            on_push(push)
        if waiting:
            on_push(waiting)  # after a newer one
        waiting = push if number in LATE + TWICE else None
    if waiting:
        on_push(waiting)
    on_open()
    return [*badge.values(), server["unread"]]`,
    run,
    tap: (k, s, inp) => ({ inp: only(inp, +k, FATES[(FATES.indexOf(fate(inp, +k)) + 1) % 4]) }),
    draw(s, { inp, code: C }) {
      const { p, what, real } = s, landed = ["ok", "late", "twice"].includes(what), on = c => c ? "on" : "", nodes = [], edges = [], msgs = [];
      nodes.push({ k: "src", x: 30, y: 34, pic: C ? "server" : "castle", lab: "right", v: C ? `unread = ${real}` : real === 1 ? "1 guest" : `${real} guests`, sub: C ? "on the server" : "one flag each" });
      for (let i = 0; i < real; i++) nodes.push({ k: "f" + i, x: 330 - i * 34, y: 28, pic: C ? "letter" : "flag", pw: 28, v: "" });
      if (!real) nodes.push({ k: "none", x: 312, y: 28, box: true, bw: 70, v: C ? "empty" : "no flags", cls: "dim" });
      nodes.push({ k: "eye", x: 312, y: 46, v: "", hide: true });
      const T = { start: C ? ["push service", "APNs or FCM"] : ["a pigeon", "brings a slip"], noon: C ? ["the app is opened", ""] : ["it's noon", "the cart is leaving"] }; T.how = T.start; T.end = T.noon;
      const say = p && (C ? `${p.d > 0 ? "+1" : "-1"}, unread ${p.n}` : `one ${p.d > 0 ? "more" : "less"}, now ${p.n}`), nm = p && (C ? "push " : "pigeon ") + p.k;
      const [v, sub] = p ? [p.from < p.k ? `${C ? "pushes" : "pigeons"} ${p.from} ${p.from === p.k - 1 ? "and" : "to"} ${p.k}` : say, what === "ok" ? `${nm} ${C ? "arrives" : "lands"}` : what === "late" ? `${nm} ${C ? "arrives" : "lands"} late` : what === "twice" ? `${nm} once more` : what === "wait" ? C ? `${nm} has to wait` : `${nm} has a rest` : p.from < p.k ? p.from === p.k - 1 ? "both lost" : "all lost" : `${nm} is lost`] : T[what];
      nodes.push({ k: "mid", x: 136, y: 108, pic: C ? p || T[what] === T.start ? "cloud" : "phone" : p || T[what] === T.start ? "bird" : "clock", lab: "right", v, sub, cls: what === "lost" ? "bad" : on(landed || what === "wait") });
      const judged = s.rows.length > 0, W3 = [["add", 54, C ? "add" : "Adam adds", s.add], ["copy", 180, C ? "copy" : "Nora notes", s.copy], ["ask", 306, C ? "ask" : "Lea looks", s.ask]];
      W3.forEach(([k, x, name, n], i) => nodes.push({ k, x, y: 206, pic: C ? "phone" : "cook", v: name, sub: C ? `badge ${n}` : n === 1 ? "1 sandwich" : `${n} sandwiches`, cls: judged ? s.bad[i] ? "bad" : "ok" : "" }));
      if (what !== "noon" && what !== "end") edges.push({ a: "src", b: "mid", dir: true, cls: on(p) }, ...["add", "copy", "ask"].map(b => ({ a: "mid", b, dir: true, cls: on(landed) })));
      edges.push({ a: "ask", b: "eye", dir: true, cls: on(landed || what === "noon") });
      if (landed) msgs.push({ k: "a" + s.t, a: "mid", b: "add", v: C ? p.d > 0 ? "+1" : "-1" : p.d > 0 ? "one more" : "one less" }, { k: "n" + s.t, a: "mid", b: "copy", v: C ? `unread ${p.n}` : `now ${p.n}` });
      if (landed || what === "noon") msgs.push({ k: "l" + s.t, a: "eye", b: "ask", v: C ? `gets ${real}` : `sees ${real}` });
      if (what === "lost" || what === "wait") msgs.push({ k: "x" + s.t, a: "src", b: "mid", v: what === "lost" ? "lost" : C ? "waits" : "rests", cls: what === "lost" ? "bad" : "", stop: .5 });
      let sum = 0;
      const cells = DAYS[inp.day].map((d, i) => { const k = i + 1, f = fate(inp, k), nx = FATE[FATES[(FATES.indexOf(f) + 1) % 4]][C ? 1 : 0]; sum += d;
        return { k: "c" + k, pic: C ? "letter" : "bird", v: d > 0 ? "+1" : "-1", sub: FATE[f][C ? 1 : 0], cls: s.k === k && what !== "end" || p && p.k === k ? "on" : k < s.k ? "seen" : "", tap: String(k), lbl: `${C ? "Push" : "Pigeon"} ${k}: ${C ? `change ${d}, unread ${sum}` : `one guest ${d > 0 ? "more" : "less"}, now ${sum}`}. Now: ${FATE[f][C ? 1 : 0]}. Press for: ${nx}` }; });
      return [
        { t: "graph", k: "g", h: 266, mw: 520, nodes, edges, msgs, alt: C ? "A server, the push service, and three versions of an app with their badges" : "A castle with its flags, a pigeon, and three cooks with their sandwiches" },
        { t: "cells", k: "c", can: C ? "Press a push: what happens to it?" : "Press a pigeon: what happens to it?", items: cells, idx: NUM.map(String) },
        { t: "grid", k: "h", more: true, cap: C ? "Badges after each push" : "Sandwiches after each pigeon", cols: C ? ["unread", "add", "copy", "ask"] : ["flags", "Adam", "Nora", "Lea"], rows: s.rows.map(r => C ? r[1] : r[0]), cells: s.rows.map(r => [{ v: r[2] }, ...[3, 4, 5].map(i => ({ v: r[i], cls: r[i + 3] ? "bad" : "ok" }))]) },
        { t: "vars", k: "v", more: true, items: C ? [["requests from ask", s.looks]] : [["how often Lea has looked up", s.looks]] },
      ];
    },
    goals: [
      { n: { e: "Let Adam make six sandwiches, although only two guests are there at noon", c: "Make add show 6 at the end, although only 2 messages are unread" }, ok: x => x.end && x.result[0] === 6 && x.result[3] === 2, by: { inp: { day: "wave", lost: [4, 6], late: [], twice: [2, 3] } } },
      { n: { e: "Give only one pigeon bad luck, so that Nora is wrong at noon, but Adam is right", c: "Let only one push go wrong, so that copy is wrong at the end, but add is right" }, ok: x => x.end && faults(x.inp) === 1 && x.result[0] === x.result[3] && x.result[1] !== x.result[3], by: { inp: { day: "wave", lost: [], late: [5], twice: [] } } },
      { n: { e: "Give all six pigeons bad luck, and still all three cooks are right at noon", c: "Let all six pushes go wrong, and still all three badges are right at the end" }, ok: x => x.end && faults(x.inp) === 6 && x.result[0] === x.result[3] && x.result[1] === x.result[3], by: { inp: { day: "wave", lost: [], late: NUM, twice: [] } } },
    ],
    think: ["Ask of every message: <b>what happens if it never comes, comes twice or comes too late?</b>", "\"One more\" only helps together with all the others. \"Now three\" helps alone, but it gets old. \"Look again\" can't be wrong.", "A lost message can't tell you that it's missing. So look again by yourself just before it counts: for an app, that's when somebody opens it.", "If a newer push may replace one that's still waiting (a collapse key does that), put the new total into it, and never only the change."],
    life: ["When the doorbell rings, you open the door and look who's there. Nobody counts the rings to find out how many guests have come.", "At the airport, you hear something about your gate, but you don't catch the number. That's enough: you look at the board.", "Your bank writes: there's a new message for you. The message itself stays at the bank, and you read it there."],
    map: [["the flags on the castle", co("server[\"unread\"]") + ": the truth"], ["a pigeon with a slip", "a push: " + co("{\"change\": 1, \"unread\": 3}")], ["the way through the air", "the push service (APNs or FCM): it does its best, but promises nothing"], ["the same slip a second time", "a push that your server sends again, because it got no answer"], ["Adam makes one more", co("badge[\"add\"]") + ": plus 1 for each push"], ["Nora believes the slip", co("badge[\"copy\"]") + ": the number in the push"], ["Lea looks up", co("badge[\"ask\"]") + ": a request to the server"], ["noon, just before the cart leaves", co("on_open()") + ": the user opens the app"]],
    limit: "The bad luck of the pigeons is invented. How many real pushes get lost depends on the phones and their networks. Looking has its price: a push to a million phones can bring a million requests to your server at once. That's why many apps show the number from the push first, and ask when they're opened. On an iPhone, a push can even set the badge by itself, without any code of the app: that's Nora's way. And for many pushes, the app's code doesn't run at all, so only asking on opening helps. If the pushes are numbered, an app can also notice gaps and doubles.",
    py: () => "day()",
  });
})();
