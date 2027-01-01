// ==== mobile.intro ====
// Old versions of an app stay on the phones: six elephants know the way to a waterhole by heart, the water moves, and what helps those who never learn the new way is only what you do at your own end.
(() => {
  const ALL = ["ayo", "kito", "zuri", "momo", "tula", "nuru"], N = { ayo: "Ayo", kito: "Kito", zuri: "Zuri", momo: "Momo", tula: "Tula", nuru: "Nuru" }, SHE = ["zuri", "tula", "nuru"];
  const NUM = ["none", "one", "two", "three", "four", "five", "six"], NTH = ["", "first", "second", "third", "fourth", "fifth"], V1 = "/v1/events", V2 = "/v2/events", LATER = 10;
  const co = t => `<code>${t}</code>`, big = t => t[0].toUpperCase() + t.slice(1), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], opt = (...L) => L.map(([e, c]) => ({ e, c }));
  // names of elephants and of phones, with the right form of the verb
  const all = L => L.length === ALL.length, names = L => all(L) ? "all six" : and(L.map(k => N[k])), v = (L, one, many) => L.length === 1 ? one : many, him = L => L.length > 1 ? "them" : SHE.includes(L[0]) ? "her" : "him";
  const phones = (L, led) => all(L) ? led ? "all six" : "all six phones" : L.length === 1 ? `${N[L[0]]}'s phone` : `the phones of ${names(L)}`;

  // ---------- who goes where, and is there water? ----------
  // version 1 knows the old way, 2 the old way and the bell, 3 the new way and the bell. A keeper takes all six to the same place
  const place = (s, k) => s.led ? s.tell : s.ver[k] >= 2 && s.bell ? s.bell : s.ver[k] === 3 ? "new" : "old";
  const code = (s, at) => at === "new" || s.old === "pipe" ? s.pump ? 200 : 500 : s.old === "on" ? 200 : 404;
  const at = (s, p) => ALL.filter(k => place(s, k) === p), dry = s => ALL.filter(k => code(s, place(s, k)) !== 200), bells = s => ALL.filter(k => s.ver[k] >= 2), deaf = s => ALL.filter(k => s.ver[k] < 2);
  function evening(s) {   // everybody goes to drink. The same evening can be played again with something changed
    s.out = true; const r = ALL.map(k => code(s, place(s, k))), n = r.filter(x => x !== 200).length, last = s.log[s.log.length - 1];
    if (last && last.d === s.day) last.n = n; else if (s.day) s.log.push({ d: s.day, n }); s.all.push(r);
  }
  const once = (s, k, q) => s.asked.includes(k) ? null : (s.asked.push(k), q);

  // ---------- the program that is shown ----------
  const program = led => `BUILT_IN = {1: "${V1}",
            2: "${V1}",
            3: "${V2}"}

def answer(server, path):
    state = server.get(path)
    if state == "forward":    # old path, new code
        return answer(server, "${V2}")
    if state == "broken":
        return 500
    return 200 if state == "on" else 404

def open_app(version, server, config):
    path = BUILT_IN[version]
    if version >= 2:          # version 1 never asks
        path = config.get("path", path)
    return answer(server, path)

${led ? `def one_week(visitors, page, server, config):
    answers = []
    for visitor in visitors:
        version = page        # loaded on every visit
        answers.append(
            open_app(version, server, config))
    return answers` : `def one_week(phones, week, server, config):
    answers = []
    for phone in phones:
        if phone["updates"] == week:
            phone["version"] = 3
        version = phone["version"]
        answers.append(
            open_app(version, server, config))
    return answers`}

server = {"${V1}": "on",
          "${V2}": "on"}
config = {}`;
  // the lines that a step is about, in the order in which they run for one phone
  const LINES = led => { const L = program(led).split("\n"), f = (...T) => T.map(t => L.findIndex(l => l.includes(t)) + 1), set = led ? "version = page" : `phone["version"] = 3`;
    return { way: f("path = BUILT_IN"), answer: f("path = BUILT_IN", "state = server.get", "else 404"), state: f("state = server.get", "else 404"), crash: f("state = server.get", `== "broken"`, "return 500"), pass: f(`== "forward"`, "return answer(server, \""), ask: f("if version >= 2", "config.get"), never: f("if version >= 2"), look: f(`phone["updates"] ==`), update: f(`phone["updates"] ==`, set), page: f("version = page", "path = BUILT_IN") }; };

  // ---------- the demonstration ----------
  function play(inp, add) {
    const led = inp.kind === "led", L = LINES(led), never = ALL.filter(k => inp.never.includes(k)), learn = ALL.filter(k => !never.includes(k)), day = Object.fromEntries(learn.map((k, i) => [k, Math.max(1, i)]));
    const s = { led, day: 0, ver: Object.fromEntries(ALL.map(k => [k, inp.bell.includes(k) ? 2 : 1])), old: "on", bell: "", pump: true, tell: "old", made: false, out: true, fresh: [], log: [], all: [], asked: [] };
    if (led) return playLed(s, L, add);
    evening(s);
    add(L.way, s, "Every evening, six elephants walk to the old waterhole. Each one knows the way by heart. A pump fills it, and that pump burns a lot of fuel.", `Six phones have your app. Every version so far calls ${co(V1)}: that path is built into it. It answers with 200, which means OK. But the old code behind it costs you a lot of time.`);
    s.out = false; const B = bells(s);
    add(B.length ? L.ask : L.never, s, B.length ? `${big(names(B))} ${v(B, "has", "have")} learnt one thing more: when a bell rings at a waterhole, ${v(B, SHE.includes(B[0]) ? "she goes" : "he goes", "they go")} to that one. So far, the bell hangs on its hook.` : "There's a bell, too. But none of the six has ever learnt what it means, so it hangs on its hook.",
      B.length ? `${big(phones(B))} ${v(B, "has", "have")} version 2. It asks your server for a config before each call. The config is still empty, so version 2 uses the old path, too.` : "There's a config on your server, too. But all six phones have version 1, and version 1 never asks for it.");
    s.made = true;
    add(null, s, "You make a new waterhole behind the hill, and its pump runs on sunlight. Whoever comes past it learns the way, and what the bell means. But you can't explain it to an elephant.", `The new code answers on ${co(V2)}. Version 3 of your app calls it, and asks for the config, too. The store has checked that version, so people can update now.`);
    s.day = 1; s.fresh = learn.filter(k => day[k] === 1); for (const k of s.fresh) s.ver[k] = 3; const F = s.fresh, rest = ALL.filter(k => s.ver[k] < 3);
    add(F.length ? L.update : L.look, s, F.length ? `The first day. ${big(names(F))} came past the new waterhole, so now ${v(F, SHE.includes(F[0]) ? "she knows" : "he knows", "they know")} the way. The others only know the old one.` : "The first day. None of the six came past the new waterhole, so all of them only know the old one.",
      F.length ? `Week 1. ${big(phones(F))} ${v(F, "has", "have")} updated to version 3. The others still run an old version.` : "Week 1. Not one phone has updated. All six still run an old version.");
    s.old = "dry"; s.fresh = []; evening(s);
    const third = rest.some(k => s.ver[k] === 2) ? [["Only those who don't know the bell", "Only those that never ask for the config"]] : F.length ? [["All six, because the pump is off for everybody", "All six, because the path is gone for everybody"]] : [];
    add(L.answer, s, `${big(NUM[rest.length])} elephants stand at a dry waterhole, although there's plenty of water behind the hill. They took the only way that they know.`, `${big(NUM[rest.length])} phones get a 404, which means "not found". The old path is built into their version, and you can't change the code on somebody else's phone.`,
      { q: { e: "The old pump burns too much fuel, so you turn it off tonight. Who finds no water?", c: `The old code costs too much time, so you delete ${V1} tonight. Which phones get an error?` },
        opts: opt(["Nobody, because the new waterhole is ready", "None, because version 3 is in the store"], ...third, ["All those who don't know the new way yet", "All those that still have an old version"]), a: third.length + 1,
        why: { e: "A new waterhole doesn't change what an elephant has in its head. And the bell still hangs on its hook.", c: "A new version in the store doesn't change what is on a phone. And the config is still empty." } });
    for (let d = 2; learn.some(k => day[k] === d); d++) {
      const k = learn.find(k => day[k] === d), n = ALL.filter(x => s.ver[x] < 3 && x !== k).length; s.day = d; s.ver[k] = 3; s.fresh = [k]; evening(s);
      add(L.update.concat(L.way), s, `The ${NTH[d]} evening. ${N[k]} has come past the new waterhole and drinks there. ${n ? `${big(NUM[n])} still ${n === 1 ? "stands" : "stand"} at the dry one.` : "Nobody stands at the dry one any more."}`, `Week ${d}. ${N[k]}'s phone has updated. ${n ? `${big(NUM[n])} ${n === 1 ? "phone still gets" : "phones still get"} a 404.` : "No phone gets a 404 any more."}`);
    }
    s.fresh = [];
    if (never.length) {
      s.day += LATER; evening(s);
      add(L.answer, s, `Ten evenings later, ${names(never)} still ${v(never, "stands", "stand")} at the dry waterhole. ${v(never, SHE.includes(never[0]) ? "She never comes" : "He never comes", "They never come")} past the new one, and no waiting changes that.`, `Ten weeks later, ${phones(never)} still ${v(never, "gets", "get")} a 404. ${v(never, "It never updates", "They never update")}, and no waiting changes that.`,
        { q: { e: `Tonight, ${all(never) ? "all six" : NUM[never.length]} ${v(never, "stands", "stand")} at the dry waterhole. You wait ten more evenings. Can you be sure that nobody stands there then?`, c: `Now, ${all(never) ? "all six phones" : `${NUM[never.length]} ${v(never, "phone", "phones")}`} ${v(never, "gets", "get")} a 404. You wait ten more weeks. Can you be sure that no phone gets one then?` },
          opts: opt(["No, some may never come past the new one", "No, some phones may never update"], ["Yes, in the end everybody finds the new one", "Yes, by then everybody has updated"], ["Yes, thirst makes them look for it", "Yes, the error makes people update"]), a: 0,
          why: { e: "Some elephants live at the other end of the park and never come this way. More time only helps those who get there one day.", c: "Some people switch updates off, and some phones are too old for them. More time only helps the phones that update one day." } });
      add(null, s, `You can't explain the new way to ${him(never)}. But the old waterhole and the bell belong to you. Press them, until all six can drink.`, `You can't change the code on ${all(never) ? "their phones" : phones(never)}. But the old path and the config are on your own server. Press them, until all six get a 200.`);
    } else add(null, s, "This time, all six came past the new waterhole in the end, so nobody needs the old one. Now press the new one: what if its pump breaks down?", `This time, all six phones have updated in the end, so nobody calls the old path. Now press ${co(V2)}: what if the new code breaks down?`);
    return s;
  }
  // the other way: a keeper leads all six and asks for the way every evening, as a website is loaded on every visit
  function playLed(s, L, add) {
    evening(s);
    add(L.page, s, "Here, a keeper leads the six elephants to the old waterhole. Every evening, the keeper asks you for the way. A pump fills the waterhole, and it burns a lot of fuel.", `Six people use your website. On every visit, their browser loads the page from your server. The page calls ${co(V1)}, and the old code behind it costs you a lot of time.`);
    s.out = false; s.made = true; s.tell = "new"; s.day = 1;
    add(null, s, "You make a new waterhole behind the hill, and its pump runs on sunlight. You tell it to one person only: the keeper.", `The new code answers on ${co(V2)}. You put a new page on your server, version 3, and it calls that path.`);
    s.old = "dry"; evening(s);
    add(L.page, s, "All six drink at the new waterhole, on the very first evening. Nobody had to learn a new way: the keeper asks you each time.", "All six get a 200, in the very first week. Nobody had to update anything: every visit loads the page that is on your server now.",
      { q: { e: "The old pump burns too much fuel, so you turn it off tonight. Who finds no water?", c: `The old code costs too much time, so you delete ${V1} tonight. Which visitors get an error?` },
        opts: opt(["Nobody", "None of them"], ["A few: it takes days until everybody knows the way", "A few: it takes weeks until everybody has the new page"], ["All six", "All six"]), a: 0,
        why: { e: "Only one person has to know the new way, and that person asks you every evening.", c: "The page isn't kept on the phones. Every visit loads what is on your server at that moment." } });
    add(null, s, "So you can fill in the old waterhole at once. But what if the new pump breaks down? Press the new waterhole, and then help all six.", `So you can delete the old code at once. But what if the new code breaks down? Press ${co(V2)}, and then help all six.`);
    return s;
  }

  // ---------- the learner's own changes ----------
  const NEXT = { on: "pipe", pipe: "dry", dry: "on" }, RING = { "": "new", new: "old", old: "" };
  const askBell = { q: { e: "You hang the bell at the new waterhole. Who comes there now?", c: `You write "path": "${V2}" into the config. Which phones use the new path now?` }, opts: opt(["All of them, because they are thirsty", "All of them, because it's on the server"], ["All those who have learnt what it means", "All those whose version asks for the config"], ["Only those who know the new way", "Only those that have version 3"]), a: 1, why: { e: "Those who know the new way come here anyway. For the others, a bell is only a noise, unless they learnt it in time.", c: "Version 3 uses the new path anyway. An older version follows the config only if that was built in from the start." } };
  const askPump = { q: { e: "Nobody can repair the new pump tonight. How do you still help those who take the new way?", c: "Nobody can repair it before tomorrow. How do you help the phones with version 3 now?" }, opts: opt(["Teach them the old way again", "A version 4 that calls the old path"], ["Not at all: the new way is in their heads", "Not at all: the path is built in"], ["With the bell", "With the config"]), a: 2, why: { e: "Learning a way takes days. But whoever knows the bell follows it tonight.", c: "A new version has to get through the store, and then people have to update. The config counts as soon as the app asks for it." } };
  function press(s, key, add) {
    const L = LINES(s.led), ph = T => phones(T, s.led), before = Object.fromEntries(ALL.map(k => [k, place(s, k)])), put = (l, e, c, q) => add(l, s, e, c, q); s.fresh = [];
    if (key === "old") {
      s.old = NEXT[s.old]; evening(s); const O = at(s, "old"), W = at(s, "new"), n = O.length, off = !s.pump && W.length;
      if (s.old === "on") return put(n ? L.state : null, n ? `You turn the old pump on again, so ${names(O)} ${v(O, "drinks", "drink")} there. ${n > 3 ? "It works, but it burns as much fuel as before." : `It works, but now a whole pump runs for ${NUM[n]} ${n === 1 ? "elephant" : "elephants"}.`}${off ? ` At the new waterhole, ${names(W)} still ${v(W, "finds", "find")} no water.` : ""}` : `You turn the old pump on again, but nobody comes here. It burns fuel for nothing.${off ? " And at the new waterhole, there's still no water." : ""}`,
        n ? `You put the old code back, so ${ph(O)} ${v(O, "gets", "get")} a 200 again. ${n > 3 ? "It works, but it costs as much time as before." : `It works, but now you look after old code for ${NUM[n]} ${n === 1 ? "phone" : "phones"}.`}${off ? ` ${W.length === 1 ? `${phones(W)} still gets` : "The others still get"} a 500 from ${co(V2)}.` : ""}` : `You put the old code back, but nothing calls ${co(V1)}. It runs for nobody.${off ? ` And ${co(V2)} still gives a 500.` : ""}`);
      if (s.old === "pipe") {
        const e = "You turn the old pump off and lay a pipe from the new one to the old waterhole.", c = `You throw the old code away, but keep its path: ${co(V1)} passes every request on to the new code.`;
        return put(n ? L.pass : null, !n ? `${e} But nobody comes here, so nobody needs it.` : s.pump ? `${e} So ${names(O)} ${v(O, "drinks", "drink")} at the old place, and ${v(O, "doesn't", "don't")} even notice.` : `${e} But the new pump is broken, so nothing comes out. A pipe is only as good as the pump behind it.`,
          !n ? `${c} But nothing calls it.` : s.pump ? `${c} So ${ph(O)} ${v(O, "gets", "get")} a 200, and ${v(O, "doesn't", "don't")} even notice.` : `${c} But that's broken, so ${ph(O)} ${v(O, "gets", "get")} a 500.`);
      }
      if (!n && !s.pump) return put(null, "You take the pipe away. It makes no difference: all six are at the new waterhole, and its pump is broken.", `You delete the old path. It makes no difference: ${ph(W)} call ${co(V2)}, and that's broken.`);
      return put(n ? L.state : null, n ? `You take the pipe away. The old waterhole is dry again, and ${names(O)} ${v(O, "stands", "stand")} in front of it.` : "You take the pipe away. The old waterhole is dry, and nobody comes here any more. That's the right moment to fill it in.", n ? `You delete the old path, so ${ph(O)} ${v(O, "gets", "get")} a 404.` : "You delete the old path, and nothing calls it any more. That's the right moment: when nobody asks, nobody misses it.");
    }
    if (key === "new") {
      s.pump = !s.pump; evening(s); const W = at(s, "new"), O = at(s, "old"), T = W.concat(s.old === "pipe" ? O : []), P = ALL.filter(k => T.includes(k)), pipe = s.old === "pipe" && O.length;
      if (s.pump) return put(L.state, P.length ? `The new pump is repaired. ${big(names(P))} ${v(P, "drinks", "drink")} again.` : "The new pump is repaired. But tonight, all six are at the old waterhole.", P.length ? `The new code is repaired. ${big(ph(P))} ${v(P, "gets", "get")} a 200 again.` : `The new code is repaired. But right now, nothing calls it.`);
      const tail = !P.length ? s.old === "on" ? [" But all six are at the old waterhole, and that one has its own pump.", " But everything calls the old path right now, and the old code still runs."] : [" It makes no difference: all six stand at the dry waterhole.", " It makes no difference: everything calls the old path, and that's gone."] : [` ${big(names(P))} ${v(P, "finds", "find")} no water.${pipe ? " The pipe is empty as well." : ""}${s.old === "on" && O.length ? " Only the old pump still runs." : ""}`, ` ${big(ph(P))} ${v(P, "gets", "get")} a 500.${pipe ? " The old path only passes that on." : ""}${s.old === "on" && O.length ? " Only the old code still runs." : ""}`];
      put(P.length ? L.crash : null, `This evening, the new pump breaks down.${tail[0]}`, `This week, the new code breaks down, and ${co(V2)} gives a 500.${tail[1]}`);
      if (!s.led && W.length && W.every(k => s.ver[k] === 3)) { const q = once(s, "pump", askPump); if (q) put(null, "The bell works tonight, for everyone who has learnt it. But there has to be water at the place where it rings.", "The config works at once, for every version that asks for it. But the path that it names has to work.", q); }
      return;
    }
    if (s.led) {
      s.tell = s.tell === "new" ? "old" : "new"; evening(s); const p = s.tell, r = code(s, p);
      const w = r === 200 ? ["All six follow, and all six drink.", "Everybody gets it on the next visit, and all six get a 200."] : [`All six follow, but there's no water. ${p === "old" && s.old === "dry" ? "The old pump is still off." : "The new pump is still broken."}`, `Everybody gets it on the next visit, and all six get a ${r}: ${p === "old" && s.old === "dry" ? "the old path is gone" : "the new code is still broken"}.`];
      return put(L.page, `You tell the keeper: tonight, go to the ${p} waterhole. ${w[0]}`, `You put the ${p === "old" ? "old" : "new"} page on your server. It calls ${co(p === "old" ? V1 : V2)}. ${w[1]}`);
    }
    s.bell = RING[s.bell]; evening(s); const B = bells(s), D = deaf(s), O = at(s, "old"), W = at(s, "new"), moved = ALL.filter(k => place(s, k) !== before[k]);
    if (!B.length) return put(L.never, `You ${s.bell ? `hang the bell at the ${s.bell} waterhole` : "hang the bell back on its hook"}. But none of the six has ever learnt what it means, so nothing changes.`, `You ${s.bell ? `write ${co(`"path": "${s.bell === "new" ? V2 : V1}"`)} into the config` : "empty the config"}. But all six phones have version 1. It never asks for the config, so nothing changes.`);
    if (s.bell === "new") {
      const q = D.length && moved.length ? once(s, "bell", askBell) : null, no = s.pump ? ["", ""] : [" But there's no water here tonight.", ` But that's broken, so ${v(moved, "it gets", "they get")} a 500.`];
      return put(L.ask, `You hang the bell at the new waterhole. ${moved.length ? `${big(names(moved))} ${v(moved, "knows", "know")} what it means and ${v(moved, "comes", "come")} here now.` : "Whoever knows it comes here anyway."}${no[0]}${D.length ? ` ${big(names(D))} never learnt it, so nothing changes for ${him(D)}.` : ""}`,
        `You write ${co(`"path": "${V2}"`)} into the config. ${moved.length ? `${big(phones(moved))} ${v(moved, "asks", "ask")} for it and ${v(moved, "uses", "use")} the new path now.` : "Whoever asks for it uses that path anyway."}${no[1]}${D.length ? ` ${big(phones(D))} ${v(D, "has", "have")} version 1, and that never asks.` : ""}`, q);
    }
    if (s.bell === "old") {
      const r = code(s, "old"), w = r === 200 ? s.old === "pipe" ? [`So all six drink here, and the water comes through the pipe.`, "So all six phones call it, get passed on, and get a 200."] : ["So all six drink here, and the old pump has a lot to do.", "So all six phones call it and get a 200, from the old code."] : r === 404 ? ["But there's no water. A bell is quick, and so is a mistake with it.", "But that path is gone, so all six get a 404. A config is quick, and so is a mistake in it."] : ["But the new pump is broken, so nothing comes out of the pipe.", "But it only passes them on to the broken code, so all six get a 500."];
      return put(L.ask, `You hang the bell at the old waterhole. Everyone who knows it comes here, whatever way they have in their heads. ${w[0]}`, `You write ${co(`"path": "${V1}"`)} into the config. Every version that asks for it uses the old path now, whatever is built in. ${w[1]}`);
    }
    const both = W.length && O.length, none = dry(s).length === ALL.length;
    return put(L.ask, `You hang the bell back on its hook. Now each one takes the way that it knows: ${both ? `${names(O)} to the old waterhole, ${names(W)} to the new one.` : `all six go to the ${O.length ? "old" : "new"} waterhole.`}${none ? both ? " But neither has water tonight." : " But there's no water tonight." : ""}`, `You empty the config. Now each version uses its own path again: ${both ? `${phones(O)} ${v(O, "calls", "call")} the old one, ${W.length === 1 ? phones(W) : "the others"} the new one.` : `all six call the ${O.length ? "old" : "new"} one.`}${none ? both ? " But neither works this week." : " But that one doesn't work this week." : ""}`);
  }
  const ends = s => [s.all, s.led ? s.tell : ALL.map(k => s.ver[k])];

  PLAY({
    id: "mobile.intro",
    name: { e: "The waterhole has moved. Who still goes to the old one?", c: "The new version is out. Who still calls the old API?" },
    story: ({ kind }) => kind === "led" ? { e: "Six elephants drink at the old waterhole. A keeper leads them there every evening. Then the water moves to a better place.", c: `People visit your website. Its page calls ${co(V1)}. Now you want to move everything to ${co(V2)}.` }
      : { e: "Six elephants drink at the old waterhole. Each one knows the way by heart. Then the water moves to a better place.", c: `Your app is on six phones. The old versions call ${co(V1)}. Now you want to move everything to ${co(V2)}.` },
    task: ({ kind }) => kind === "led" ? { e: "See who finds no water when the old pump is off. Then break the new pump, and help all six.", c: "See who gets an error when the old path is gone. Then break the new code, and help all six." }
      : { e: "See who finds no water when the old pump is off. Then help all six, without explaining anything to them.", c: "See who gets an error when the old path is gone. Then help all six phones, without touching an app." },
    press: ({ kind }) => kind === "led" ? { e: "Press the old waterhole or the keeper to change what happens. Press the new one to break its pump.", c: "Press /v1 or the page to change it. Press /v2 to break the new code." }
      : { e: "Press the old waterhole or the bell to change what happens. Press the new one to break its pump.", c: "Press /v1 or the config to change it. Press /v2 to break the new code." },
    watch: ({ kind }) => kind === "led" ? { e: "Where do the six go on the first evening after the move? And who has to know the way?", c: "Which path do the six call in the first week after the move? And who has to change something?" }
      : { e: "How many find no water, evening after evening? Does the number ever get down to zero?", c: "How many phones get an error, week after week? Does the number ever get down to zero?" },
    got: ({ kind, never }) => kind === "led" ? { e: "Only the keeper has to know the way, and asks you every evening. So you change it once, and all six go to the new place. Nobody walks about with an old way in their head.", c: "The page comes from your server on every visit. You change it once, and everybody has the new version. No old copy stays behind on a phone." }
      : never.length ? { e: "You can't change what's in their heads: each one has to learn the new way, and some never do. What you can change is your own end: the old waterhole, and a bell, for those who learnt it in time.", c: "You can't change old copies: each phone has to update, and some never do. What you can change is your own end: what the old path answers, and a config, for the versions that ask for it." }
        : { e: "Each elephant had to learn the new way, one by one. You couldn't do it for them. Until the last one had learnt it, somebody stood at a dry waterhole.", c: "Each phone had to update, one by one. You couldn't do it for them. Until the last one had the new version, somebody got a 404." },
    quiz: { q: { e: "You get a new phone number. The old one is on cards in many people's wallets. When can you give up the old number?", c: `Version 3 of your app calls ${co("/v2/orders")}. When can you delete ${co("/v1/orders")}?` },
      opts: opt(["As soon as the new cards are printed", "As soon as version 3 is in the store"], ["After a year: by then the old cards are gone", "After a year: by then everybody has updated"], ["When hardly anybody rings it any more", "When the logs show hardly any calls to it"]), a: 2,
      why: { e: "You can't look into other people's wallets, but you can count the calls. Until hardly any come, let the old number pass each call on to the new one.", c: "In the store doesn't mean on the phones, and some phones never update. So count the calls. Until hardly any come, keep the old path, or let it pass requests on to the new code." } },
    start: { kind: "alone", never: ["tula", "nuru"], bell: ["kito", "momo", "tula"] },
    restart: true,
    inputs: [
      { k: "kind", n: { e: "The elephants", c: "What people use" }, t: "pick", opts: [["alone", { e: "go alone", c: "an app from a store" }], ["led", { e: "follow a keeper", c: "a website" }]] },
      { k: "never", n: { e: "Who never comes past the new waterhole? (if they go alone)", c: "Whose phone never updates? (only with an app)" }, t: "many", opts: ALL.map(k => [k, N[k]]) },
      { k: "bell", n: { e: "Who knows the bell from the start? (if they go alone)", c: "Who has version 2 at the start, not 1? (only with an app)" }, t: "many", opts: ALL.map(k => [k, N[k]]) },
    ],
    tries: [
      { n: { e: "A keeper leads them", c: "A website, not an app" }, inp: { kind: "led", never: ["tula", "nuru"], bell: ["kito", "momo", "tula"] } },
      { n: { e: "Nobody finds the new one", c: "Nobody updates" }, inp: { kind: "alone", never: ALL.slice(), bell: ["kito", "momo", "tula"] } },
      { n: { e: "Everybody finds it", c: "Everybody updates" }, inp: { kind: "alone", never: [], bell: ["kito", "momo", "tula"] } },
    ],
    random(r) { const some = p => ALL.filter(() => r() < p); return { kind: r() < .12 ? "led" : "alone", never: some(.4), bell: some(.5) }; },
    hint: { e: "Whoever knows the bell from the start can still be reached later. So choose that first, then who never finds the new waterhole.", c: "A phone whose version asks for the config can still be reached later. So choose that first, then whose phone never updates." },
    code: ({ kind }) => program(kind === "led"),
    run: (inp, add) => ends(play(inp, add)),
    acts: s => [
      { k: "old", n: { on: { e: "Old pump off, lay a pipe", c: "Pass /v1 on to the new code" }, pipe: { e: "Take the pipe away", c: "Delete /v1" }, dry: { e: "Turn the old pump on", c: "Put the old code back" } }[s.old], ic: s.old === "pipe" ? "minus" : "plus" },
      s.led ? { k: "bell", n: s.tell === "new" ? { e: "Keeper, take the old way", c: "Put the old page back" } : { e: "Keeper, take the new way", c: "Put the new page back" }, ic: "speak" }
        : { k: "bell", n: { "": { e: "Bell to the new waterhole", c: "config: use /v2" }, new: { e: "Bell to the old waterhole", c: "config: use /v1" }, old: { e: "Bell back on its hook", c: "Empty the config" } }[s.bell], ic: "pin" },
      { k: "new", n: s.pump ? { e: "The new pump breaks down", c: "/v2 breaks down" } : { e: "Repair the new pump", c: "Repair /v2" }, ic: s.pump ? "warn" : "tool" },
    ],
    act: (s, k, add) => press(s, k, add),
    tap: k => ({ act: k }),
    draw(s, { code: C }) {
      const nodes = [], edges = [], n = dry(s).length, line = (k, x0, y0, x1, y1, more) => { nodes.push({ k: k + "a", x: x0, y: y0, hide: true }, { k: k + "b", x: x1, y: y1, hide: true }); edges.push({ k, a: k + "a", b: k + "b", ...more }); };
      const old = { on: ["pump runs", "200"], pipe: [s.pump ? "piped water" : "pipe is empty", s.pump ? "200, from /v2" : "500, from /v2"], dry: ["dry", "deleted: 404"] }[s.old], wet = s.old === "on" || s.old === "pipe" && s.pump;
      nodes.push({ k: "old", x: 68, y: 36, pic: C ? "server" : "lake", v: C ? V1 : "old waterhole", sub: old[+C], tap: "old", cls: wet ? "seen" : "", lbl: C ? `${V1}, ${old[1]}. Press to change it` : `Old waterhole, ${old[0]}. Press to change it` });
      if (s.made) nodes.push({ k: "new", x: 292, y: 36, pic: C ? "server" : "lake", v: C ? V2 : "new waterhole", sub: s.pump ? C ? "200" : "pump runs" : C ? "broken: 500" : "pump broken", tap: "new", cls: s.pump ? "seen" : "", lbl: C ? `${V2}, ${s.pump ? "works" : "broken"}. Press to ${s.pump ? "break" : "repair"} it` : `New waterhole, pump ${s.pump ? "runs" : "broken"}. Press to ${s.pump ? "break" : "repair"} it` });
      if (s.led) nodes.push({ k: "bell", x: 180, y: 32, pw: 40, pic: C ? "browser" : "worker", v: C ? "your page" : "the keeper", sub: C ? `calls ${s.tell === "new" ? "/v2" : "/v1"}` : `to the ${s.tell} one`, tap: "bell", lbl: C ? `The page on your server calls ${s.tell === "new" ? V2 : V1}. Press to change it` : `The keeper goes to the ${s.tell} waterhole. Press to change that` });
      else nodes.push({ k: "bell", x: { "": 180, new: 226, old: 134 }[s.bell], y: 32, pw: 40, pic: C ? "file" : "bell", v: C ? "config" : "bell", sub: s.bell ? C ? `use /v${s.bell === "new" ? 2 : 1}` : "rings" : C ? "empty" : "on its hook", tap: "bell", cls: s.bell ? "on" : "", lbl: C ? `config, ${s.bell ? "path: " + (s.bell === "new" ? V2 : V1) : "empty"}. Press to change it` : `Bell, ${s.bell ? `at the ${s.bell} waterhole` : "on its hook"}. Press to hang it somewhere else` });
      if (s.old === "pipe") line("pipe", 292, 99, 68, 99, { dir: true, v: C ? "forward" : "pipe", cls: s.pump ? "on" : "dim" });
      // the elephants: by day above their own box, or at the new waterhole when they come past it. In the evening at the water
      const slot = { old: 0, new: 0 };
      ALL.forEach((k, i) => {
        const x = 31 + i * 59.6, up = s.out || !C && s.fresh.includes(k), p = s.out ? place(s, k) : "new", j = up ? slot[p]++ : 0, r = code(s, p);
        nodes.push({ k, x: up ? (p === "old" ? 68 : 292) + (j % 3 - 1) * 46 : x, y: up ? 132 + 62 * Math.floor(j / 3) : 194, pw: 40, pic: C ? "phone" : "elephant", v: N[k], cls: s.out ? r === 200 ? "ok" : "bad" : "" });
        if (!s.led) nodes.push({ k: "h-" + k, x, y: 279, box: true, bw: 54, v: N[k], sub: C ? `version ${s.ver[k]}` : `${s.ver[k] === 3 ? "new" : "old"}${s.ver[k] > 1 ? " + bell" : ""}`, cls: s.fresh.includes(k) ? "on" : "" });
      });
      line("head", 4, 247, 356, 247, { cls: "dim", v: s.led ? C ? "loaded from your server on every visit" : "who has to know the way" : C ? "what is installed on each phone" : "what each one knows by heart" });
      if (s.led) nodes.push({ k: "h-all", x: 180, y: 279, box: true, bw: 250, v: C ? `the page: version ${s.tell === "new" ? 3 : 2}, calls /v${s.tell === "new" ? 2 : 1}` : "only the keeper", sub: C ? "" : "asks you every evening" });
      const drink = ALL.length - n, cap = C ? s.out ? s.day ? `Week ${s.day}: ${drink} ${drink === 1 ? "gets" : "get"} a 200, ${n} ${n === 1 ? "gets" : "get"} an error` : "Before the move: all six get a 200" : s.day ? `Week ${s.day}` : "Before the move" : s.out ? s.day ? `Evening ${s.day}: ${drink} ${drink === 1 ? "drinks" : "drink"}, ${n} ${n === 1 ? "finds" : "find"} no water` : "Before the move: all six drink" : s.day ? `Day ${s.day}` : "Before the move";
      return [
        { t: "graph", k: "park", h: 315, mw: 500, cap, alt: cap, nodes, edges },
        { t: "bars", k: "log", more: true, max: 6, cap: C ? "Phones that got an error, week by week" : "How many found no water, evening by evening", items: s.log.length ? s.log.map(x => ({ k: x.d, n: `${C ? "Week" : "Evening"} ${x.d}`, v: x.n, cls: x.d === s.day ? "on" : "" })) : [{ k: 0, n: C ? "Week 0" : "Evening 0", v: 0 }] },
      ];
    },
    goals: [
      { n: { e: "Let all six drink from the new pump, while only one of them still comes to the old waterhole", c: "Give all six phones a 200 from the new code, while only one of them still calls /v1" }, ok: x => x.s.out && x.s.pump && x.s.old === "pipe" && !dry(x.s).length && at(x.s, "old").length === 1, by: { inp: { kind: "alone", never: ["tula", "nuru"], bell: ["kito", "momo", "tula"] }, acts: ["old", "old", "bell"] } },
      { n: { e: "The new pump breaks down. Let all six drink all the same", c: "/v2 breaks down. Give all six phones a 200 all the same" }, ok: x => x.s.out && !x.s.pump && !dry(x.s).length, by: { inp: { kind: "alone", never: ["tula", "nuru"], bell: ["kito", "momo", "tula"] }, acts: ["new", "old", "bell", "bell"] } },
      { n: { e: "Nobody ever finds the new waterhole, and the old one stays dry, without a pipe. Still, all six drink", c: "Nobody ever updates, and /v1 stays deleted. Still, all six phones get a 200" }, ok: x => x.inp.kind === "alone" && x.inp.never.length === ALL.length && x.s.out && x.s.old === "dry" && !dry(x.s).length, by: { inp: { kind: "alone", never: ALL.slice(), bell: ALL.slice() }, acts: ["bell"] } },
    ],
    think: ["Before you change something on your server, ask: <b>what happens to a copy that somebody installed two years ago?</b>", "Adding is safe, taking away isn't. A new path hurts nobody. A path that is deleted or renamed breaks every old copy that still calls it.", "Build the switch in before you need it: the very first version should ask for a config, and be able to say \"please update\".", "In an interview, say how fast each way is: a switch works the next time the app asks for it. A repaired version has to get through the store and onto each phone, and some phones never get it."],
    life: ["You move house and ask the post to send your letters on for a while, because your aunt's address book still has the old address.", "When television became digital, the stations couldn't change the old sets in people's living rooms. In many countries, both signals were sent side by side for years.", "A street gets a new name. In some towns, the old sign hangs next to it for a while, crossed out, so that people with old maps find it."],
    map: [["An elephant that goes alone", "A phone with your app on it"], ["The way in its head", `<code>BUILT_IN[version]</code>: the path that this version calls`], ["It comes past the new waterhole and learns the way", "The phone updates to version 3"], ["The old and the new waterhole", `${co(V1)} and ${co(V2)} on your server`], ["The pipe from the new pump", `<code>"forward"</code>: the old path passes requests on to the new code`], ["The bell", "<code>config</code>: a remote config. Feature flags work like this"], ["No water", "An error: 404 (not found) or 500 (broken)"], ["A keeper who asks you every evening", "A website, loaded anew on every visit"]],
    limit: "Real elephants follow each other, phones don't. How many people update, and how fast, is invented here: it's different for each app, and many phones update by themselves. A real app often asks for its config only now and then, not before each call. Some toolkits can load new code without the store, but only into versions that were built for it. That's like the bell. Passing a request on is often more work than laying a pipe: the old path has to answer in the old form, because the old app can't read any other. And a website can have old copies too, for example a page that has been open since yesterday.",
    pre: `V1, V2 = "${V1}", "${V2}"`,
    py: (inp, acts) => `never, bell, names = ${JSON.stringify(inp.never)}, ${JSON.stringify(inp.bell)}, ${JSON.stringify(ALL)}
learn = [n for n in names if n not in never]
phones = [{"version": 2 if n in bell else 1, "updates": max(1, learn.index(n)) if n in learn else None} for n in names]
led, page, out = ${inp.kind === "led" ? "True" : "False"}, 2, []
def play(week): out.append(one_week(names, page, server, config) if led else one_week(phones, week, server, config))
play(0)
del server[V1]
if led:
    page = 3; play(1)
else:
    last = max([1] + [p["updates"] for p in phones if p["updates"]])
    for week in range(1, last + 1): play(week)
    if never: play(last + ${LATER})
for a in ${JSON.stringify(acts)}:
    if a == "old":
        now = server.pop(V1, None)
        if now != "forward": server[V1] = "forward" if now == "on" else "on"
    elif a == "new": server[V2] = "broken" if server[V2] == "on" else "on"
    elif led: page = 5 - page
    else:
        now = config.pop("path", None)
        if now != V1: config["path"] = V1 if now == V2 else V2
    play(-1)
RESULT = [out, ("new" if page == 3 else "old") if led else [p["version"] for p in phones]]`,
    out: R => ends(R.steps[R.steps.length - 1].s),
  });
})();
// ==== mobile.pwa ====
{
// A new service worker waits until no page of the old one is open: in a choir, a fresh sheet is the old song again, even for the last singer in the room, because the old sheet is given back only when the next one is in the hand.
(() => {
  const K = ["a", "b", "c", "d"], N = { a: "you", b: "Omar", c: "Priya", d: "Tim" }, MY = { a: "your", b: "his", c: "her", d: "his" }, PIC = { a: "person", b: "man", c: "woman", d: "child" };
  const co = t => `<code>${t}</code>`, big = t => t[0].toUpperCase() + t.slice(1), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], opt = (...L) => L.map(([e, c]) => ({ e, c })), SW = co("sw.js");
  const tab = k => "tab " + k.toUpperCase(), ver = v => `${v + 2} verses`, V = v => "version " + v, NUM = ["no", "one", "two", "three", "four"];
  // "you" and several people need another form of the verb than one other person
  const v = (L, many, one) => L.length > 1 || L[0] === "a" ? many : one, ppl = L => and(L.map(k => N[k])), tabs = L => L.length < 2 ? L.map(tab).join("") : "tabs " + and(L.map(k => k.toUpperCase()));

  const program = way => `# 1 stands for version 1, and so on
class Browser:
    def __init__(self, tabs):
        self.active = 1
        self.waiting = None
        self.tabs = {tab: 1 for tab in tabs}

    def load(self, tab):
        # the old page is still open
        page = self.active
        # only now has it gone
        self.tabs[tab] = page
        newest = self.waiting or self.active
        if server["sw.js"] != newest:
            self.waiting = server["sw.js"]
            if SKIP_WAITING:
                self.activate()

    def close(self, tab):
        del self.tabs[tab]
        if self.waiting and not self.tabs:
            self.activate()

    def activate(self):
        self.active = self.waiting
        self.waiting = None

server = {"sw.js": 1}
SKIP_WAITING = ${way === "skip" ? "True" : "False"}`;
  const L = (() => { const P = program("wait").split("\n"), f = (...T) => T.map(t => P.findIndex(l => l.includes(t)) + 1), on = [f("self.active = self.waiting")[0], P.lastIndexOf("        self.waiting = None") + 1];
    return { init: f("self.active = 1", "self.waiting = None", "for tab in tabs"), page: f("page = self.active", "self.tabs[tab] = page"), same: f("newest =", "!= newest"), found: f("newest =", "!= newest", "self.waiting = server"), jump: f("if SKIP_WAITING", "self.activate()").concat(on), close: f("del self.tabs", "if self.waiting and"), last: f("del self.tabs", "if self.waiting and").concat([P.lastIndexOf("            self.activate()") + 1], on), on }; })();

  // ---------- what the browser does, as in the program ----------
  const note = (s, e, c) => { s.hist.push([s.active, s.waiting, s.tabs.map(t => [t.k.toUpperCase(), t.v])]); s.log.push([e, c]); };
  const old = (s, but) => s.tabs.filter(t => t.v < s.active && t.k !== but).map(t => t.k), rest = (s, but) => s.tabs.filter(t => t.k !== but).map(t => t.k);
  const next = s => K.find(k => !s.tabs.some(t => t.k === k)), once = (s, k, q) => s.asked.includes(k) ? undefined : (s.asked.push(k), q);

  // a fresh sheet, or somebody comes in: load(tab). say: other words for one of the two steps
  function load(s, k, add, say = {}) {
    const others = L => { const x = [...new Set(L.map(k => s.tabs.find(t => t.k === k).v))], n = x.length < 2 && x[0]; return [`${L.length > 1 ? "the others" : ppl(L)} ${n ? `only ${n + 2}` : "fewer"}`, `${L.length > 1 ? "the others" : tabs(L)} ${n ? V(n) : "older ones"}`]; };
    const t = s.tabs.find(t => t.k === k), had = t ? t.v : 0, A = s.active, W = s.waiting, S = s.server, me = [k], M = big(ppl(me)), T = big(tab(k)); let e, c;
    if (t) t.v = A; else s.tabs.push({ k, v: A });
    s.n++; s.at = k; s.msg = { k: "s" + s.n, a: "w" + A, b: k, e: ver(A), c: V(A) };
    const O = old(s, k), R = rest(s, k), mix = O.length ? [` But ${ppl(O)} still ${v(O, "have", "has")} ${O.length > 1 ? "older sheets" : "an older sheet"}, so different songs are sung in one room.`, ` But ${tabs(O)} still ${O.length > 1 ? "show older pages" : "shows an older page"}, so different versions run side by side.`] : null;
    if (!had) {
      const come = `${M} ${v(me, "come", "comes")} in and ${v(me, "get", "gets")} ${ver(A)}`, open = `${T} opens and gets ${V(A)}`;
      if (A === S) { e = `${come} from the box at the door.${mix ? mix[0] : " That's the newest song."}`; c = `${open}, from the copies of the service worker in charge.${mix ? mix[1] : " That's the newest version."}`; }
      else if (W) { e = `${come}, although the song has ${S + 2} by now. As long as anybody in the room holds an old sheet, the helper on the bench waits. And now there's one more.`; c = `${open}, although ${V(S)} is out. As long as any tab shows an old page, ${V(W)} waits. And now there's one more.`; }
      else { e = `${come}, although the song has ${S + 2} by now. The box at the door was filled before the change, and nobody has called the composer since.`; c = `${open}, although ${V(S)} is out. The copies were stored before the release. Since then, nobody has loaded a page, so the browser hasn't looked for a new ${SW}.`; }
    } else if (had < A) {
      const again = s.told === A; s.told = A;   // the reason only once
      e = `${M} ${v(me, "ask", "asks")} for a fresh sheet${again ? ", too," : ""} and ${v(me, "get", "gets")} ${ver(A)}${again ? "" : ", because there's a newer box at the door now"}.${mix ? again ? mix[0].split(", so")[0] + "." : mix[0] : R.length ? " Now everybody in the room has the same song." : ""}`;
      c = `${T} ${again ? "is reloaded, too," : "reloads"} and gets ${V(A)}${again ? "" : ", because a newer service worker is in charge now"}.${mix ? again ? mix[1].split(", so")[0] + "." : mix[1] : R.length ? " Now every tab shows the same version." : ""}`;
    } else if (W) {
      e = R.length ? `${big(ver(A))} again. As long as anybody in the room holds an old sheet, the helper on the bench waits. Otherwise ${ppl(me)} would sing ${ver(W)} now, and ${others(R)[0]}.`
        : `${big(ver(A))} again. ${M} ${v(me, "give", "gives")} the old sheet back only when the next one is in ${MY[k]} hand. So the room is never without an old sheet, and the helper on the bench goes on waiting.`;
      c = R.length ? `${big(V(A))} again. As long as any tab shows an old page, ${V(W)} waits. Otherwise ${tab(k)} would run ${V(W)} now, and ${others(R)[1]}.`
        : `${big(V(A))} again. The browser keeps the old page until the new one has arrived. So even during a reload, an old page is always open, and ${V(W)} goes on waiting.`;
    } else if (S > A) {
      e = `${big(ver(A))}, like before. The helper takes the sheet out of the box at the door, and that was filled before the change. It's quick, because nobody has to ask the composer first.`;
      c = `${big(V(A))}, like before. The service worker in charge takes the page from its own copies, and they were stored before the release. It's quick, because nobody has to ask the server first.`;
    } else {
      e = `${big(ver(A))}, like before. After that, the helper calls the composer: has the song changed? It hasn't, so nobody else comes.`;
      c = `${big(V(A))}, like before. After that, the browser looks at ${SW} on your server. It hasn't changed, so there's nothing to install.`;
    }
    const isNew = S !== (W || A), jump = isNew && s.way === "skip";
    if (isNew) { s.waiting = S; if (jump) { s.active = S; s.waiting = 0; s.how = "skip"; } }
    const after = { active: s.active, waiting: s.waiting }; s.active = A; s.waiting = W;   // the picture of the first step: the answer has come, nobody has looked at the server yet
    const done = () => note(s, `${M}: ${ver(A)}`, `load("${k.toUpperCase()}"): ${V(A)}`); if (!isNew) done();
    add(isNew || S > A ? L.page : L.page.concat(L.same), s, say.e || e, say.c || c, say.q); if (!isNew) return;
    Object.assign(s, after); done();
    s.n++; s.at = ""; s.msg = { k: "c" + s.n, a: "top", b: "w" + S, e: "new box", c: V(S) }; const H = s.tabs.map(t => t.k);
    if (jump) add(L.found.concat(L.jump), s, say.e2 || `After that, the helper calls the composer: the song has changed. Another helper comes with a new box and doesn't wait: this one takes the place at the door at once. But ${ppl(H)} still ${v(H, "hold", "holds")} ${H.length > 1 ? "the old sheets" : "the old sheet"}.`, say.c2 || `After that, the browser looks at ${SW}. It has changed, so ${V(S)} is installed. It calls ${co("skipWaiting()")} and takes over at once. But the ${H.length > 1 ? "open pages stay" : "open page stays"} as ${H.length > 1 ? "they were" : "it was"} loaded.`, say.q2);
    else if (W) add(L.found, s, `After that, the helper calls the composer: the song has changed again. Another helper comes with the newest box and gets the place on the bench. The one who sat there goes home, and nobody will ever sing those ${ver(W)}.`, `After that, the browser looks at ${SW} again. It has changed once more. So ${V(S)} is installed and takes the place of ${V(W)}, which has never answered a single page.`);
    else add(L.found, s, `After that, the helper calls the composer: has the song changed? It has. So another helper comes with a box full of new sheets, sits down on the bench and waits.`, `After that, the browser looks at ${SW} on your server: has it changed? It has. So ${V(S)} is installed, with its own copies. Then it waits.`, say.q2);
  }
  // the last n of them go home: close(tab)
  function leave(s, n, add, say = {}) {
    const go = []; let taken = false; for (let i = 0; i < n; i++) { const t = s.tabs.pop(); go.unshift(t.k); if (!s.tabs.length) { s.emptied = true; if (s.waiting) { s.active = s.waiting; s.waiting = 0; s.how = "empty"; taken = true; } } note(s, `${big(ppl([t.k]))} ${v([t.k], "go", "goes")} home`, `close("${t.k.toUpperCase()}")`); }
    s.at = ""; s.msg = null; s.left = true; const R = s.tabs.map(t => t.k), W = s.waiting, G = `${big(ppl(go))} ${v(go, "go", "goes")} home`, C = `${big(tabs(go))} ${go.length > 1 ? "are" : "is"} closed`; let e, c, l = L.close;
    if (R.length && W) { e = `${G}. But ${ppl(R)} still ${v(R, "hold", "holds")} ${R.length > 1 ? "old sheets" : "an old sheet"}, so the helper on the bench goes on waiting.`; c = `${C}. But ${tabs(R)} still ${R.length > 1 ? "show old pages" : "shows an old page"}, so ${V(W)} goes on waiting.`; }
    else if (R.length) { e = `${G}. Nobody is on the bench, so nothing else changes.`; c = `${C}. No other version is waiting, so nothing else changes.`; }
    else if (taken) { l = L.last; e = `${G}, and nobody in the room holds an old sheet any more. So the helper at the door goes home, too, and the one from the bench takes the place.`; c = `${C}, and no old page is open any more. So ${V(s.active)} takes over. Now its code can delete the old copies.`; }
    else if (s.server > s.active) { e = `${G}, and the room is empty. But nobody is on the bench: since the change, nobody has asked for a sheet, so nobody has called the composer.`; c = `${C}, so no page is open. But no version is waiting: since the release, nobody has loaded a page, so the browser hasn't looked for a new ${SW}.`; }
    else { e = `${G}, and the room is empty. The helper stays at the door, and that's fine: this box has the newest song.`; c = `${C}, so no page is open. The service worker stays in charge, and that's fine: it has the newest version.`; }
    add(l, s, say.e || e, say.c || c, say.q);
  }
  function publish(s, add, say = {}) {
    s.server++; s.at = ""; s.msg = null; s.left = s.emptied = false; note(s, `The composer: ${ver(s.server)}`, `release ${V(s.server)}`);
    add(null, s, say.e || `The composer adds one more verse: ${ver(s.server)} now. Down here, nobody notices. The helper only calls her after handing out a sheet.${s.waiting ? " So the box on the bench is out of date already." : ""}`, say.c || `You release ${V(s.server)}, and ${SW} on your server has changed. The browser doesn't notice yet: it looks again after the next page that it loads.${s.waiting ? " So the version that is waiting is out of date already." : ""}`);
  }
  const askSkip = one => ({ q: { e: `The helper on the bench takes over at the door now. What ${one ? "do you" : "do the people in the room"} sing after that?`, c: `The waiting version takes over now. What ${one ? "does the open tab" : "do the open tabs"} show after that?` },
    opts: opt(["The new song: there's a new helper", "The new version: it's in charge now"], ["Nothing: the old sheets are taken away", "An error: the old service worker is gone"], ["The old song, until there's a fresh sheet", "The old page, until it's reloaded"]), a: 2,
    why: { e: "A helper only hands out sheets. What people already hold doesn't change by itself.", c: "A page is loaded once, and then it runs. The new service worker only answers what the page asks for from now on." } });
  function skip(s, add) {
    s.active = s.waiting; s.waiting = 0; s.how = "skip"; s.at = ""; s.msg = null; note(s, "The new helper takes over", "skipWaiting()");
    add(L.on, s, "You tell the helper on the bench not to wait, and the place at the door changes hands at once. But the sheets in the room stay as they are: only a fresh one brings the new song.", `You tell ${V(s.active)} to call ${co("skipWaiting()")}, and it takes over at once. But the open pages stay as they were loaded: only a reload brings the new version.`, once(s, "skip", askSkip(s.tabs.length === 1)));
  }

  // ---------- the demonstration ----------
  const SHEET = { q: { e: "You ask for a fresh sheet now. How many verses does it have?", c: "You reload tab A now. Which version does it show?" }, opts: opt(["4: a fresh sheet has the newest song", "Version 2: a reload asks the server"], ["None: you wait until a new one has been fetched", "None: the page waits until version 2 has arrived"], ["3, like the old one", "Version 1, like before"]), a: 2,
    why: { e: "A sheet is only as new as the box that it comes from. And nobody has brought a new box yet.", c: "A reload asks the service worker first, not your server. And a copy is only as new as the moment when it was stored." } };
  const WHEN = { q: { e: "The new sheets are on the bench now. What has to happen before anybody gets one?", c: "Version 2 is installed now. What has to happen before a tab gets it?" }, opts: opt(["Nobody holds an old sheet any more", "No tab shows an old page any more"], ["You ask once more", "One more reload"], ["The first box is empty", "The old copies run out of date"]), a: 0,
    why: { e: "Everybody in the room should sing the same song. So the new sheets wait until the last old one has gone.", c: "An old page may still ask for its own files. So the new version waits until the last old page has gone. And copies have no end date." } };
  const ALONE = n => ({ q: { e: `${n > 1 ? "You're alone in the room now" : "The new sheets are on the bench, and you're alone in the room"}. You ask once more. How many verses do you get?`, c: `${n > 1 ? "Only tab A is open now" : "Version 2 is waiting, and only tab A is open"}. You reload it once more. Which version does it show?` }, opts: opt(["4: there's nobody else to wait for", "Version 2: there's no other tab to wait for"], ["3 again", "Version 1 again"], ["3 now, and 4 if you ask twice", "Version 1 now, and version 2 if you reload twice"]), a: 1,
    why: { e: "The helper waits for a moment without any old sheet in the room. And while you ask, you're still holding one.", c: "Version 2 waits for a moment without any old page. And the page that you reload is an old page itself." } });
  const BACK = { q: { e: "The next morning, you're the first one back. How many verses does your sheet have?", c: "The next morning, you open the app in tab A. Which version does it show?" }, opts: opt(["3, like yesterday", "Version 1, like yesterday"], ["4: the room was empty all night", "Version 2: no tab was open all night"], ["None: the old box has been thrown away", "None: the old copies have run out of date"]), a: 0,
    why: { e: "An empty room only helps if there's somebody on the bench. And another helper only comes after a call to the composer.", c: "Closing all tabs only helps if a new version is waiting. And the browser looks for one when it loads a page, not when you release it." } };
  const JUMP = n => ({ q: { e: `The helper calls the composer and hears of the change. Another helper comes with a new box and takes over at the door at once. How many verses ${n > 1 ? "does everybody" : "do you"} sing now?`, c: `The browser finds the new sw.js and installs version 2, which calls skipWaiting(). So it takes over at once. What ${n > 1 ? "do the open tabs" : "does the open tab"} show now?` }, opts: opt(["3, as before", "Version 1, as before"], ["4: there's a new helper at the door", "Version 2: it's in charge now"], ...(n > 1 ? [["Some 3 and some 4", "Some version 1, some version 2"]] : [])), a: 0,
    why: { e: "A helper only hands out sheets. What people already hold doesn't change by itself.", c: "A service worker only answers what a page asks for. And a page that is running already doesn't ask for itself again." } });
  // what happens, in short: Python gets the same list
  const EVENTS = ({ n, way, asks }) => { const R = (x, k) => Array(k).fill(x), more = K.slice(1, n).map(k => "ask:" + k);
    return way === "wait" ? asks === "yes" ? ["pub", "ask:a", "ask:a", ...(n > 1 ? [...R("leave", n - 1), "ask:a"] : []), "leave", "come", "pub"] : ["pub", ...R("leave", n), "come", "leave", "come", "pub"]
      : asks === "yes" ? ["pub", "ask:a", "ask:a", ...more, "pub"] : ["pub", ...R("leave", n), "come", "ask:a", ...(n > 1 ? ["come"] : []), "pub"]; };
  function play(inp, add) {
    const { n, way, asks } = inp, all = K.slice(0, n), s = { way, server: 1, active: 1, waiting: 0, tabs: all.map(k => ({ k, v: 1 })), at: "", msg: null, how: "", left: false, emptied: false, n: 0, hist: [], log: [], asked: [] };
    note(s, "Everybody has 3 verses", `Browser([${all.map(k => `"${k.toUpperCase()}"`).join(", ")}])`);
    add(L.init, s, `${big(ppl(all))} have a song with 3 verses. The helper at the door hands out the sheets from a box. So nobody has to walk up to the composer, and it even works when the path is closed.`, `${n > 1 ? `${big(NUM[n])} tabs show` : "One tab shows"} version 1 of your app. The service worker answers from its own copies. So nothing has to come from your server, and it even works without a network.`);
    publish(s, add, { e: "The composer adds one more verse, so the song has 4 now. Down here, nobody knows it yet.", c: `You release version 2: ${SW} and the other files on your server are new. The open ${n > 1 ? "tabs don't" : "tab doesn't"} know it yet.` });
    const turn = () => publish(s, add, { e: "The composer adds one more verse: 5 now. It's your turn: get that song to everybody in the room. Press somebody for a fresh sheet, send people home, or let them come in.", c: `You release version 3. It's your turn: get it into every open tab. Press a tab to reload it, close tabs, or open new ones.` });
    if (asks === "yes") {
      load(s, "a", add, way === "wait" ? { q: SHEET } : { q: SHEET, q2: JUMP(n), e2: `Still 3 verses. The helper at the door is a new one, with a new box. But ${ppl(all)} still ${v(all, "hold", "holds")} the ${n > 1 ? "old sheets, and nobody comes to swap them" : "old sheet, and nobody comes to swap it"}.`, c2: `Still version 1. The service worker in charge is a new one, with new copies. But the open ${n > 1 ? "pages were" : "page was"} loaded before that, and nothing loads ${n > 1 ? "them" : "it"} again by itself.` });
      if (way === "skip") { load(s, "a", add); for (const k of all.slice(1)) load(s, k, add); return turn(), s; }
      if (n > 1) { load(s, "a", add, { q: WHEN }); leave(s, n - 1, add); }
      load(s, "a", add, { q: ALONE(n) }); leave(s, 1, add);
      load(s, "a", add, { e: "You come back and get 4 verses: the new song. No fresh sheet could do that. One moment with an empty room could.", c: "You open the app again and get version 2. No reload could do that. One moment without an open page could." });
      return turn(), s;
    }
    leave(s, n, add); load(s, "a", add, { q: BACK });
    if (way === "skip") { load(s, "a", add); if (n > 1) load(s, "b", add); return turn(), s; }
    leave(s, 1, add); load(s, "a", add, { e: "You come back once more, and now you get 4 verses. The first time, you only made the helper call the composer.", c: `You open the app once more, and now you get version 2. The first time, you only made the browser look at ${SW}.` });
    return turn(), s;
  }
  function press(s, k, add) {
    if (k === "pub") return publish(s, add); if (k === "skip") return skip(s, add); if (k === "leave") return leave(s, 1, add);
    load(s, k === "come" ? next(s) : k.slice(4), add);
  }
  const newest = s => s.tabs.every(t => t.v === s.server);

  PLAY({
    id: "mobile.pwa",
    name: { e: "You ask for a fresh sheet. Why is it the old song again?", c: "You reload. Why is it still the old version?" },
    story: { e: "Your choir is singing. A helper at the door hands out the sheets from a box. Then the composer, up on the hill, changes the song.", c: "Your web app is open in some tabs. A service worker answers them from its own copies. Then you release a new version." },
    task: { e: "Get the new song to everybody in the room. Press somebody: they ask for a fresh sheet.", c: "Get the new version into every open tab. Press a tab to reload it." },
    press: { e: "Press somebody for a fresh sheet, the composer for a new verse, or the helper on the bench to end the wait.", c: "Press a tab to reload it, the server for a new release, or the waiting version to let it take over." },
    watch: ({ way, asks }) => way === "skip" ? { e: "The new helper doesn't wait. What happens to the sheets that people already hold?", c: "The new version doesn't wait. What happens to the pages that are already open?" }
      : asks === "no" ? { e: "Everybody goes home. Is that enough to get the new song the next time?", c: "All tabs are closed. Is that enough to get the new version the next time?" }
        : { e: "How many verses does each fresh sheet have? And what does the helper on the bench wait for?", c: "Which version comes with each reload? And what does the waiting version wait for?" },
    got: ({ n, way, asks }) => way === "skip" ? { e: `The new helper was at the door at once. But nobody's sheet changed by itself: each one had to ask again.${n > 1 && asks === "yes" ? " Until the last one had, different songs were sung in one room." : ""}`, c: `The new version was in charge at once. But no page changed by itself: each one had to be loaded again.${n > 1 && asks === "yes" ? " Until the last tab was, two versions ran side by side." : ""}` }
      : asks === "no" ? { e: "The first visit after the change only made the helper call the composer. You had to leave the room empty once more, and come back, to get the new song.", c: "The first visit after the release only made the browser look for a new version. You had to close the app once more, and open it again, to get it." }
        : { e: "A fresh sheet doesn't bring the new song. The new box waits until the room is empty, and you never give your old sheet back before you hold the next one.", c: "A reload doesn't bring the new version. It waits until no old page is open, and during a reload the old page is still there. So all tabs have to be closed at the same time." },
    quiz: { q: { e: "Friends are playing a board game. In the middle of it, somebody brings a new book with better rules. When should they start to use it?", c: "After your release, users reload your PWA again and again, and still see the old version. What do you do?" },
      opts: opt(["From the next move on", "Tell them to reload twice: the second one counts"], ["When this game is over", "Show a button: skipWaiting(), then a reload"], ["Each of them decides alone", "Let the old copies run out after an hour"]), a: 1,
      why: { e: "In the middle of a game, old moves and new rules don't fit together. So the new book waits until nothing depends on the old one.", c: "The new version is on the device already. It only waits. The button lets it take over, and the reload brings its page. A reload alone never closes the last old page." } },
    start: { n: 2, way: "wait", asks: "yes" },
    restart: true,
    inputs: [
      { k: "n", n: { e: "People in the room", c: "Open tabs at the start" }, t: "range", min: 1, max: 4 },
      { k: "way", n: { e: "A helper with a new box", c: "A new version" }, t: "pick", opts: [["wait", { e: "waits on the bench", c: "waits" }], ["skip", { e: "takes over at once", c: "calls skipWaiting()" }]] },
      { k: "asks", n: { e: "After the change", c: "After the release" }, t: "pick", opts: [["yes", { e: "you ask for a sheet", c: "tab A reloads" }], ["no", { e: "everybody goes home first", c: "all tabs are closed first" }]] },
    ],
    tries: [
      { n: { e: "Only you in the room", c: "Only one tab" }, inp: { n: 1, way: "wait", asks: "yes" } },
      { n: { e: "The new helper doesn't wait", c: "With skipWaiting" }, inp: { n: 3, way: "skip", asks: "yes" } },
      { n: { e: "Everybody goes home first", c: "Close all tabs first" }, inp: { n: 2, way: "wait", asks: "no" } },
    ],
    random: r => ({ n: 1 + Math.floor(r() * 4), way: r() < .4 ? "skip" : "wait", asks: r() < .35 ? "no" : "yes" }),
    hint: { e: "Change one thing at a time: first whether the new helper waits, then whether everybody goes home first.", c: "Change one thing at a time: first whether the new version waits, then whether all tabs are closed first." },
    code: ({ way }) => program(way),
    run: (inp, add) => play(inp, add).hist,
    acts: s => { const last = s.tabs[s.tabs.length - 1], nx = next(s); return [
      { k: "leave", n: last ? { e: `${big(N[last.k])} ${last.k === "a" ? "go" : "goes"} home`, c: `Close ${tab(last.k)}` } : { e: "Nobody is here", c: "No tab is open" }, ic: "minus", off: !last },
      { k: "come", n: nx ? { e: `${big(N[nx])} ${nx === "a" ? "come" : "comes"} in`, c: `Open ${tab(nx)}` } : { e: "The room is full", c: "Four tabs are enough" }, ic: "plus", off: !nx },
      { k: "skip", n: { e: "New helper, don't wait", c: "skipWaiting()" }, ic: "skip", off: !s.waiting },
      { k: "pub", n: { e: "The composer adds a verse", c: `Release version ${s.server + 1}` }, ic: "write", more: true, off: s.server > 8 },
    ]; },
    act: (s, k, add) => press(s, k, add),
    // an older picture may show a helper who isn't on the bench any more
    tap: (k, s) => k === "pub" && s.server > 8 || k === "skip" && !s.waiting ? null : { act: k },
    draw(s, { code: C }) {
      const X = [52, 138, 224, 310], S = s.server, who = w => w % 2 ? "woman" : "man", mixed = new Set(s.tabs.map(t => t.v)).size > 1, W = s.waiting;
      const nodes = [
        { k: "top", x: 138, y: 28, pw: 44, lab: "left", pic: C ? "server" : "oldwoman", v: C ? "your server" : "composer", sub: C ? `sw.js: ${V(S)}` : ver(S), tap: "pub", lbl: C ? `Your server, ${V(S)}. Press to release a new version` : `The composer, ${ver(S)}. Press to add a verse` },
        { k: "w" + s.active, x: 138, y: 106, pw: 46, lab: "left", pic: C ? "gear" : who(s.active), v: C ? "active" : "at the door", sub: C ? V(s.active) : `box: ${ver(s.active)}`, cls: "seen" },
        W ? { k: "w" + W, x: 232, y: 106, pw: 46, lab: "right", pic: C ? "gear" : who(W), v: C ? "waiting" : "on the bench", sub: C ? V(W) : `box: ${ver(W)}`, cls: "wait", tap: "skip", lbl: C ? `Waiting: ${V(W)}. Press to let it take over` : `The helper on the bench, ${ver(W)}. Press to let this one take over` }
          : { k: "bench", x: 232, y: 106, pw: 46, lab: "right", pic: C ? "gear" : "chair", v: C ? "waiting" : "bench", sub: C ? "None" : "empty", cls: "dim" },
        { k: "la", x: 4, y: 150, hide: true }, { k: "lm", x: 250, y: 150, hide: true }, { k: "lb", x: 356, y: 150, hide: true },
      ];
      if (s.tabs.length) s.tabs.forEach(t => nodes.push({ k: t.k, x: X[K.indexOf(t.k)], y: 202, pw: 46, pic: C ? "browser" : PIC[t.k], v: C ? tab(t.k) : N[t.k], sub: C ? V(t.v) : ver(t.v), cls: t.v === S ? "ok" : mixed ? "bad" : s.at === t.k ? "on" : "", tap: "ask:" + t.k, lbl: C ? `${tab(t.k)}, ${V(t.v)}. Press to reload it` : `${big(N[t.k])}, ${ver(t.v)}. Press for a fresh sheet` }));
      else nodes.push({ k: "none", x: 180, y: 206, box: true, bw: 170, v: C ? "no tab is open" : "nobody is here", cls: "dim" });
      const edges = [{ k: "room0", a: "la", b: "lm", cls: "dim" }, { k: "room", a: "lm", b: "lb", cls: "dim", v: C ? "open tabs" : "in the room" }], has = k => nodes.some(n => n.k === k), m = s.msg && has(s.msg.a) && has(s.msg.b) ? s.msg : null;
      if (m) edges.push({ k: "way", a: m.a, b: m.b, dir: true, cls: "on" });
      const count = [...new Set(s.tabs.map(t => t.v))].sort((a, b) => b - a).map(x => { const k = s.tabs.filter(t => t.v === x).map(t => t.k), one = k.length === 1; return C ? `${k.length} ${one ? "shows" : "show"} ${V(x)}` : `${k.length} ${one ? "sings" : "sing"} ${ver(x)}`; }).join(", ");
      const cap = s.tabs.length ? C ? `Open tabs: ${count}` : `In the room: ${count}` : C ? "No tab is open" : "The room is empty";
      return [
        { t: "graph", k: "g", h: 256, mw: 480, cap, alt: cap, nodes, edges, msgs: m ? [{ k: m.k, a: m.a, b: m.b, v: C ? m.c : m.e }] : [] },
        { t: "lines", k: "log", more: true, cap: s.log.length > 7 ? "What has happened, the last seven things" : "What has happened so far", items: s.log.slice(-7).map((x, i) => ({ k: "l" + (s.log.length - Math.min(7, s.log.length) + i), v: x[+C], cls: i === Math.min(7, s.log.length) - 1 ? "on" : "" })) },
      ];
    },
    goals: [
      { n: { e: "Get the newest song to two people or more, and let every new helper wait for an empty room", c: "Show the newest version in two tabs or more, without skipWaiting()" }, ok: x => x.inp.way === "wait" && x.s.tabs.length > 1 && newest(x.s) && x.s.how === "empty", by: { inp: { n: 2, way: "wait", asks: "yes" }, acts: ["ask:a", "leave", "come", "come"] } },
      { n: { e: "Two people or more get the newest song, and nobody goes home for it", c: "Show the newest version in two tabs or more, without closing a tab for it" }, ok: x => x.s.server > 2 && x.s.tabs.length > 1 && newest(x.s) && !x.s.left, by: { inp: { n: 2, way: "wait", asks: "yes" }, acts: ["come", "skip", "ask:a", "ask:b"] } },
      { n: { e: "After the last change, everybody goes home. Still, whoever comes in next gets an old song", c: "After the last release, close every tab. Still, the next one that opens shows an old version" }, ok: x => x.s.server > 2 && x.s.emptied && x.s.tabs.length > 0 && x.s.tabs.every(t => t.v < x.s.server), by: { inp: { n: 2, way: "wait", asks: "yes" }, acts: ["leave", "come"] } },
    ],
    think: ["After a release, ask two things: <b>who answers the page now, and what has to happen before somebody else does?</b>", "A reload isn't the same as closing and opening: the old page stays until the new one has arrived. And an installed app that people leave is often still open in the background.", "Do you want to switch at once? Show a button \"New version\": the waiting version calls <code>skipWaiting()</code>, and then the page reloads itself. Without the reload, an old page talks to a new service worker.", "In an interview, name the phases: install, wait, activate. Then say what the waiting is good for: no old page has to work with files of the new version."],
    life: ["A shop changes its price tags at night. During the day, somebody could take a thing at one price and find another one at the till.", "Your phone loads a big update while you go on using it. It only runs the new one after a restart.", "A new train timetable starts in the middle of the night, when few trains are running. So hardly any of them sets off by the old one and arrives by the new one."],
    map: [["The composer up on the hill", "Your server, with <code>sw.js</code> and the other files"], ["The helper at the door, with a box", "<code>self.active</code>: the service worker in charge, with its own copies"], ["The helper on the bench", "<code>self.waiting</code>: installed, but not in charge yet"], ["Somebody in the room, with a sheet", "An open tab with a page: <code>self.tabs</code>"], ["Asking for a fresh sheet", "<code>load(tab)</code>: a reload"], ["The call to the composer", "The browser checks whether <code>sw.js</code> has changed"], ["The room is empty for a moment", "All tabs are closed: <code>close(tab)</code> calls <code>activate()</code>"], ["\"Don't wait\"", "<code>skipWaiting()</code>"]],
    limit: "In a real choir, everybody would see the new box and ask for it. An open page knows nothing about it, unless your code listens for it. All this is only about what the service worker answers from its own copies: a page that it fetches from the server each time is new at once. On the very first visit, there's no service worker yet, so the page comes straight from the server. The browser also looks for a new <code>sw.js</code> at other moments, and your page can ask it to look. A tab that goes on to another site counts as closed. And if a release changes neither <code>sw.js</code> nor a script that it imports, nothing new is found at all.",
    py: (inp, acts) => `browser, hist = Browser(list("ABCD"[:${inp.n}])), []
def note(): hist.append([browser.active, browser.waiting or 0, [[t, x] for t, x in browser.tabs.items()]])
note()
for a in ${JSON.stringify([...EVENTS(inp), ...acts])}:
    if a == "pub": server["sw.js"] += 1
    elif a == "skip": browser.activate()
    elif a == "leave": browser.close(list(browser.tabs)[-1])
    elif a == "come": browser.load(next(t for t in "ABCD" if t not in browser.tabs))
    else: browser.load(a[4:].upper())
    note()
RESULT = hist`,
    out: R => R.steps[R.steps.length - 1].s.hist,
  });
})();
}
// ==== mobile.ios ====
{
// Why a closed screen stays in memory: a café closes only when nobody is inside, and its musician plays inside for as long as it's open, so a closure that self keeps and that holds self never lets go, while [weak self] or a closure that runs only once does.
(() => {
  const NUM = ["no", "one", "two", "three", "four", "five", "six"], MAX = 6, WAYS = ["strong", "weak", "once", "onceWeak"];
  const co = t => `<code>${t}</code>`, big = t => t[0].toUpperCase() + t.slice(1), opt = (...L) => L.map(([e, c]) => ({ e, c })), WS = co("[weak self]"), OT = co("onTap"), DL = co("download"), SELF = co("self"), NIL = co("nil");
  const PROGRAM = `enum Way { case strong, weak, once, onceWeak }
final class Screen {
  var title = "Photos"
  var onTap: (() -> Void)?
  init(_ way: Way) {
    switch way {
    case .strong:
      onTap = { self.title = "Liked" }
    case .weak:
      onTap = { [weak self] in
        self?.title = "Liked"
      }
    // download keeps a closure
    // until it has run once
    case .once:
      download { self.title = "Loaded" }
    case .onceWeak:
      download { [weak self] in
        self?.title = "Loaded"
      }
    }
  }
}

var stack: [Screen] = []
stack.append(Screen(way))  // open: way is your choice
stack.last?.onTap = nil
stack.removeLast()         // close`;
  const ROW = PROGRAM.split("\n"), line = (t, from = 0) => ROW.findIndex((l, i) => i >= from && l.includes(t)) + 1, CASE = Object.fromEntries(WAYS.map(w => [w, line(`case .${w}:`)]));
  const L = { stack: [line("var stack"), line("stack.append")], open: w => [line("stack.append"), CASE[w], CASE[w] + 1], self: w => [CASE[w] + 1, ...(w === "weak" || w === "onceWeak" ? [CASE[w] + 2] : [])], off: [line("onTap = nil")], home: [line("removeLast")], keep: [line("var onTap"), CASE.strong + 1] };

  // ---------- who is inside? the number of strong references ----------
  const holds = c => c.her === "here" && (c.way === "strong" || c.way === "once"), count = c => (c.you ? 1 : 0) + (holds(c) ? 1 : 0), song = c => c.her === "here" && (c.way === "once" || c.way === "onceWeak");
  const cur = s => s.cafes[s.cafes.length - 1], note = (s, ...more) => s.hist.push([s.cafes.map(count), ...more]), left = s => s.cafes.filter(c => c.open && !c.you);
  const once = (s, k, q) => s.asked.includes(k) ? undefined : (s.asked.push(k), q);
  function settle(c, by) { if (c.open && !count(c)) { c.open = false; c.by = by; if (c.way === "weak" && c.her) c.her = "gone"; } }

  // ---------- questions, each at the first moment when people guess wrong ----------
  const Q = {
    strong: { q: { e: "You go home now. What does the café do?", c: "You close the screen now. What happens to it?" }, opts: opt(["It closes: the last guest has gone", "It's freed: the screen is closed"], ["It closes, and she plays on in the dark", "It's freed, and the closure lives on alone"], ["It stays open: she's still inside", "It stays in memory: the closure holds it"]), a: 2,
      why: { e: "The rule doesn't ask who is a guest and who works there. It only counts who is inside.", c: "Swift doesn't know what \"closed\" means. It only counts who holds the object." } },
    ring: { q: { e: "She plays as long as the café is open. So when will it close?", c: "The screen keeps the closure, and the closure holds the screen. So when are they freed?" }, opts: opt(["Never", "Never"], ["Late at night, when nobody listens any more", "Later, when Swift looks for unused objects"], ["When she's the only one left", "When the count has gone down to 1"]), a: 0,
      why: { e: "Late at night it's still open, because she's still inside. And she's still inside, because it's still open.", c: "Swift never goes looking for unused objects, as a garbage collector does. It only counts, and neither count gets to 0." } },
    many: n => ({ q: { e: `You go home from Café ${n}, too. How many cafés stay open tonight?`, c: `You close screen ${n}, too. How many screens are in memory now?` }, opts: opt([`One: only Café ${n}`, `One: the new one takes the place of the old one`], [big(NUM[n]), big(NUM[n])], ["None: you're at home", "None: no screen is open"]), a: 1,
      why: { e: "Each café has a musician of its own, and none of them has a reason to leave.", c: "Each time, you open a new object with a closure of its own. None of the old ones lets go." } }),
    weak: { q: { e: "She plays outside at the window. You go home now. What does the café do?", c: `This closure holds the screen only weakly. You close the screen now. What happens to it?` }, opts: opt(["It closes at once", "It's freed at once"], ["It stays open: she's still playing", "It stays in memory: the closure is still there"], ["It closes when her song is over", "It's freed when the closure has run"]), a: 0,
      why: { e: "The rule only counts who is inside, and she's at the window. Music alone doesn't keep a café open.", c: "With a weak reference, the closure can find the screen for as long as it's there. But it doesn't count, so nothing holds the screen now." } },
    once: { q: { e: "She waits inside for her one song, at ten. You go home now. When does the café close?", c: "The closure holds the screen, and a download keeps the closure. You close the screen now. When is it freed?" }, opts: opt(["At once", "At once"], ["Never: she's inside", "Never: the closure holds it"], ["When she has played her song", "When the closure has run"]), a: 2,
      why: { e: "She's booked for one song, not for as long as the café is open. So this time, somebody can leave first.", c: "The download throws the closure away as soon as it has run. So this time, one of the two can go first." } },
  };

  // ---------- what is said about it: the first time, and shorter the next times ----------
  const N1 = "So the number at the door says 1", N2 = "So the number at the door says 2", ALONE = ["You go home, and nobody is inside any more. So this café closes at once, too.", "You close the screen, and nothing holds it any more. So Swift frees this one at once, too."];
  const SAY = {
    "come strong": [[`She plays as long as the café is open, and she sits inside. ${N2}.`, `Its closure is kept in ${OT} and uses ${SELF}, so it holds the screen, too: the count is 2.`], [`She, too, sits inside and plays as long as it's open. ${N2}.`, `Its closure, too, is kept in ${OT} and holds the screen. So the count is 2.`]],
    "come weak": [["She plays as long as the café is open, but she sits outside at the window. There, she isn't counted: the number at the door says 1.", `Its closure is kept in ${OT}, but with ${WS} it doesn't hold the screen. So the count is 1.`], [`She, too, sits outside at the window and plays as long as it's open. ${N1}.`, `Its closure, too, is kept in ${OT}, but doesn't hold the screen. So the count is 1.`]],
    "come once": [[`She's booked for one song, at ten o'clock, and waits inside. ${N2}.`, `It has given its closure to a ${DL}, which keeps it until it has run once. The closure uses ${SELF}, so it holds the screen: the count is 2.`], [`She, too, waits inside for her one song. ${N2}.`, `Its closure, too, is kept by a ${DL} and holds the screen. So the count is 2.`]],
    "come onceWeak": [["She's booked for one song, at ten o'clock, and waits outside at the window. There, she isn't counted: the number at the door says 1.", `It has given its closure to a ${DL}, which keeps it until it has run once. With ${WS}, the closure doesn't hold the screen: the count is 1.`], [`She, too, waits outside for her one song. ${N1}.`, `Its closure, too, is kept by a ${DL}, but doesn't hold the screen. So the count is 1.`]],
    "home weak": [["You go home, and the number at the door goes down to 0. So the café closes at once. And outside, the musician sees the lights go out, packs up and leaves, too.", "You close the screen, and the count goes down to 0. So Swift frees it at once. And its closure goes with it, because nothing else keeps it."], ["You go home, and nobody is inside any more. So this café closes at once, too, and the musician outside packs up.", "You close the screen, and nothing holds it any more. So Swift frees this one at once, too, and its closure goes with it."]],
    "home once": [["You go home, and the number at the door goes down to 1: the musician is still inside. So the café stays open, but not for ever. It doesn't keep her, and at ten she's done.", `You close the screen, and the count goes down to 1: the closure still holds it. But the screen doesn't keep the closure. Only the ${DL} does, until it's done.`], ["You go home, and the musician is still inside. So this café, too, stays open until she has played her song.", `You close the screen, and the closure still holds it. So this one, too, stays in memory until the ${DL} is done.`]],
    "home onceWeak": [["You go home, and the number at the door goes down to 0. So the café closes at once, although the musician is still waiting outside for ten o'clock.", `You close the screen, and the count goes down to 0. So Swift frees it at once, although the ${DL} still keeps the closure.`], ["You go home, and nobody is inside any more. So this café closes at once, too, and the musician still waits outside.", `You close the screen, and nothing holds it any more. So Swift frees this one at once, too, and the ${DL} still keeps the closure.`]],
    "alone strong": [["You go home, and the number at the door goes down to 0. The musician left before you did, so nobody waits for anybody: the café closes at once.", "You close the screen, and the count goes down to 0. The closure went before the screen did, so nothing goes round in a circle: Swift frees the screen at once."], ALONE],
    "alone weak": [["You go home, and the number at the door goes down to 0. So the café closes at once.", "You close the screen, and the count goes down to 0. So Swift frees it at once."], ALONE],
    "alone once": [["You go home, and the number at the door goes down to 0. The musician has played her one song and left, so the café closes at once.", "You close the screen, and the count goes down to 0. The closure has run and is gone, so Swift frees the screen at once."], ALONE],
    "song once": [["Ten o'clock: she plays her song for you, and then she goes. So the number at the door says 1 again.", `The ${DL} is done. The closure runs once and is thrown away. So it lets go of the screen, and the count is 1 again.`], ["Ten o'clock: this musician, too, plays her song for you and goes. So the number at the door says 1 again.", `The ${DL} is done. This closure, too, runs once and is thrown away. So the count is 1 again.`]],
    "late once": [["Ten o'clock: she plays her song to an empty room, and then she goes. Now nobody is inside, so the café closes: late, but it closes.", `The ${DL} is done. The closure runs once and is thrown away. Now nothing holds the screen any more, so Swift frees it: late, but that isn't a leak.`], ["Ten o'clock: she plays her song and goes. So this café closes as well, again a little late.", `The ${DL} is done, and the closure runs and is thrown away. So Swift frees this screen as well, again a little late.`]],
    "song onceWeak": [["Ten o'clock: she plays her song at the window, and then she goes. She was never counted, so the number at the door still says 1.", `The ${DL} is done, and the closure runs. The screen is still there, so it gets its new title. The count was 1 all the time.`], ["Ten o'clock: this musician, too, plays her song at the window and goes. The number at the door still says 1.", `The ${DL} is done, and the closure runs. This screen gets its new title, too. The count is still 1.`]],
    "late onceWeak": [["Ten o'clock: she looks through the window, and it's dark. There's nobody to play for, so she goes home.", `The ${DL} is done, and the closure runs. But the screen is gone, so ${SELF} is ${NIL} now. Because of the ${co("?")}, nothing happens, and nothing crashes.`], ["Ten o'clock: she looks through the window. It's dark here, too, so she goes home.", `The ${DL} is done, and the closure runs. This screen is gone, too, so ${SELF} is ${NIL}, and nothing happens.`]],
    "off strong": [["You thank the musician and send her home. So the number at the door says 1 again: only you are inside.", `You set ${OT} to ${NIL}, so nothing keeps the closure any more. It goes, and lets go of the screen: the count is 1 again.`], ["You send this musician home, too. So the number at the door says 1 again.", `Again, you set ${OT} to ${NIL}. The closure goes, and the count is 1.`]],
    "off weak": [["You thank the musician and send her home. The number at the door still says 1, because she was never counted.", `You set ${OT} to ${NIL}, so the closure goes. The count is still 1: this closure never held the screen.`], ["You send this musician home, too. The number at the door still says 1.", `Again, you set ${OT} to ${NIL}, and the closure goes. The count is still 1.`]],
  };
  SAY["alone onceWeak"] = SAY["alone weak"];
  const say = (s, k) => { const again = s.said.includes(k); if (!again) s.said.push(k); return SAY[k][+again]; };

  // ---------- what can happen ----------
  const older = s => { const k = s.cafes.slice(0, -1).filter(c => c.open), i = s.cafes.indexOf(k[0]) + 1; return !k.length ? ["", ""] : k.length === 1 ? [` Down the street, Café ${i} is still open.`, ` And screen ${i} is still in memory.`] : [` Down the street, ${NUM[k.length]} cafés are still open.`, ` And ${NUM[k.length]} older ones are still in memory.`]; };
  const full = s => s.cafes.length === MAX && !cur(s).you && !song(cur(s)) ? [" That was the last café in this street. To start over, press Again.", " That was the last screen here. To start over, press Again."] : ["", ""], more = (s, t) => t.map((x, i) => x + full(s)[i]);
  function open(s, way, add) {
    if (s.cafes.length && song(cur(s))) play(s, add);   // a song that is still to come is played before the next evening
    const c = { way, you: true, her: "", open: true, by: "", mine: s.turn }, first = !s.cafes.length; s.cafes.push(c); s.look = -1; const i = s.cafes.length, [e, d] = say(s, "come " + way);
    if (first) { add(L.stack, s, "You go to Café 1, and it opens for you. The number at the door says how many people are inside: 1. There's one rule in this street: as soon as nobody is inside, a café closes.", `You open a screen. The stack holds it while it's shown, so its count is 1: one strong reference leads to it. As soon as the count is 0, Swift frees the object. This is called ARC, automatic reference counting.`); }
    c.her = "here"; note(s);
    if (first) return add(L.open(way), s, `A musician comes, too. ${e}`, way === "strong" ? `In its ${co("init")}, the screen has made a closure, a piece of code for later, and keeps it in ${OT}. The closure uses ${SELF}, so it holds the screen, too: the count is 2.` : way === "weak" ? `In its ${co("init")}, the screen has made a closure, a piece of code for later, and keeps it in ${OT}. With ${WS}, the closure can find the screen, but doesn't hold it. So the count is still 1.`
      : `In its ${co("init")}, the screen has given a closure, a piece of code for later, to a ${DL}. The ${DL} keeps it until it has run once. ${way === "once" ? `The closure uses ${SELF}, so it holds the screen, too: the count is 2.` : `With ${WS}, the closure doesn't hold the screen: the count is still 1.`}`);
    const [oe, od] = older(s); add(L.open(way), s, `${s.turn ? "You go" : "The next evening, you go"} to Café ${i}, and another musician comes. ${e}${oe}`, `You open the screen again: that's a new object. ${d}${od}`);
  }
  function home(s, add) {
    const c = cur(s), i = s.cafes.length, w = c.way, here = c.her === "here"; c.you = false; settle(c, "home"); s.look = -1; note(s);
    if (w !== "strong" || !here) return add(L.home, s, ...more(s, say(s, `${here ? "home" : "alone"} ${w}`)), here && Q[w] ? once(s, w, Q[w]) : undefined);
    if (s.asked.includes("ring")) {   // not the first time: how many are there by now?
      const n = left(s).length; return add(L.home, s, ...more(s, [`You go home, and the musician stays, because she's still inside. ${n > 1 ? `Now ${NUM[n]} cafés are open, and nobody is listening.` : "So this café stays open, too."}`,
        `You close the screen, and it stays in memory, because its closure still holds it. ${n > 1 ? `Now ${NUM[n]} screens are in memory, and nobody can see them.` : "So this one leaks, too."}`]), i === 2 && !s.turn ? once(s, "many", Q.many(2)) : undefined);
    }
    add(L.home, s, "You go home, and the number at the door goes down to 1. The musician is still inside, so the café stays open. And because it's open, she goes on playing.", "You close the screen, and the stack lets go of it. The count goes down to 1, but not to 0: the closure still holds the screen. So Swift doesn't free it.", once(s, "strong", Q.strong));
    s.asked.push("ring"); add(L.keep, s, ...more(s, ["Each waits for the other: the musician for the café to close, and the café for her to leave. Neither can be first, so this goes on all night, and every night.", "This is called a retain cycle: each of the two keeps the other's count at 1. Nobody else needs them, but they stay in memory for as long as the app runs."]), Q.ring);
  }
  function play(s, add) {   // ten o'clock: a closure that runs once
    const c = cur(s), was = c.open; c.her = "gone"; settle(c, "song"); s.look = -1; note(s, was ? "found" : "nil");
    add(L.self(c.way), s, ...more(s, say(s, `${c.you ? "song" : "late"} ${c.way}`)));
  }
  function off(s, add) { const c = cur(s); c.her = "gone"; s.look = -1; note(s); add(L.off, s, ...say(s, "off " + c.way)); }
  function look(s, i, add) {
    const c = s.cafes[i], n = i + 1; s.look = i;
    if (c.you) return add(null, s, `Café ${n} is open: you're inside right now.`, `Screen ${n} is in memory: it's open right now, and the stack holds it.`);
    if (!c.open) return add(null, s, `Café ${n} is dark. ${c.by === "song" ? "It closed after the song" : "It closed when you went home"}, because then nobody was inside any more.`, `Screen ${n} has been freed. Its count got to 0 ${c.by === "song" ? "when the closure had run" : "when you closed it"}.`);
    if (song(c)) return add(null, s, `Café ${n} is still open, because the musician is waiting for ten o'clock. After her song, it will close by itself.`, `Screen ${n} is still in memory, because its ${DL} isn't done yet. After that, it will be freed by itself.`);
    return add(null, s, `Café ${n} is still open, and its musician plays to an empty room. But you're gone, and nobody else knows about it. So nobody will ever send her home.`, `Screen ${n} is still in memory. But none of your variables leads to it any more. So you can't even set its ${OT} to ${NIL}.`);
  }

  // ---------- the demonstration ----------
  const EVENTS = ({ way, n, done }) => { const w1 = way === "strong" || way === "weak", one = [`open:${way}`, ...(done === "yes" ? [w1 ? "off" : "song"] : []), "home", ...(done === "no" && !w1 ? ["song"] : [])]; return Array.from({ length: n }, () => one).flat(); };
  const press = (s, k, add) => k === "home" ? home(s, add) : k === "off" ? off(s, add) : k === "song" ? play(s, add) : k.startsWith("look:") ? look(s, +k.slice(5), add) : open(s, k.slice(5), add);
  function run(inp, add) {
    const s = { cafes: [], turn: false, look: -1, asked: [], said: [], hist: [] }, { way, n } = inp; for (const k of EVENTS(inp)) press(s, k, add);
    s.turn = true; const k = left(s).length, eve = `${big(NUM[n])} ${n === 1 ? "evening" : "evenings"}`, times = n === 1 ? "once" : n === 2 ? "twice" : NUM[n] + " times";
    add(null, s, k ? `${eve}, and ${NUM[k]} ${k === 1 ? "café stays" : "cafés stay"} open all night for nobody. Your turn: go to the next one, but change something, so that it closes behind you.` : `${eve}, and no café is left open. Your turn: go to the next one, but let the musician do it another way. Does that one close, too?`,
      k ? `You've opened and closed the screen ${times}, and ${NUM[k]} ${k === 1 ? "copy is" : "copies are"} still in memory. Your turn: open it again, but with another closure, so that it's freed.` : `You've opened and closed the screen ${times}, and nothing is left in memory. Your turn: open it again, but with another closure. Is that one freed, too?`);
    return s;
  }
  const mine = (s, f) => s.cafes.filter(c => c.mine && f(c));

  PLAY({
    id: "mobile.ios",
    name: { e: "You've gone home. Why is the café still open?", c: "The screen is closed. Why is it still in memory?" },
    story: { e: "In this street, a café closes as soon as nobody is inside. Every evening you go to another one, and a musician plays there.", c: `Your app opens a screen and closes it again. Swift frees an object as soon as nothing holds it. So is the screen gone?` },
    task: { e: "Go home from a café so that it closes behind you. You choose what the musician does.", c: "Close a screen so that it's freed. You choose which closure it gets." },
    press: { e: "Press a café in the street to see how it's doing.", c: "Press a screen in the row to see how it's doing." },
    watch: { e: "What does the number at the door say when you've gone? And how many cafés stay open?", c: "What is the count when the screen is closed? And how many screens stay in memory?" },
    got: ({ way, n, done }) => done === "yes" ? { e: "The musician left before you did. So nobody was inside when you went home, and the café closed at once.", c: "The closure was gone before the screen was closed. So nothing else held the screen, and Swift freed it at once." }
      : way === "strong" ? { e: "The café waits for the musician to leave, and she waits for it to close. So both wait for ever. And every evening like this adds one more open café.", c: "The screen keeps the closure, and the closure holds the screen. So neither count gets to 0. And every time you open the screen like this, one more stays in memory." }
        : way === "weak" ? { e: "She sat outside. She saw everything, but she wasn't counted. So nobody was inside when you had gone, and the café closed at once.", c: "The closure held the screen only weakly, so it didn't count. When the stack let go, the count was 0, and Swift freed the screen at once." }
          : way === "once" ? { e: "She was inside, but only for one song. So the café closed after you had gone, a little later. That's no problem: it isn't for ever.", c: "The closure held the screen, but nothing kept the closure after it had run. So the screen was freed a little later. That isn't a leak." }
            : { e: "She waited outside, so the café closed as soon as you had gone. At ten, she looked in, found it dark and went home. Nobody waited for anybody.", c: `The closure didn't hold the screen, so Swift freed it at once. When the closure ran, self was nil, and nothing happened.` },
    quiz: { q: { e: "Two friends are on the phone. Each has promised to hang up only after the other. How long do they talk?", c: "All three closures use self. Which of them needs [weak self]?" },
      opts: opt(["Until nobody else is listening", "The one that runs once, when a download is done"], ["For ever, unless one breaks the promise", "The one that self keeps in a property"], ["Until the one who called hangs up", "The one that you give to map or filter"]), a: 1,
      why: { e: "Each waits for the other, so nobody can be first. It's enough if one of the two stops waiting.", c: "Only there do the two hold each other. The other closures are thrown away after they have run, and then they let go of self." } },
    start: { way: "strong", n: 3, done: "no" },
    restart: true,
    inputs: [
      { k: "way", n: { e: "The musician plays", c: "The closure" }, t: "pick", opts: [["strong", { e: "inside, as long as it's open", c: "kept in onTap, uses self" }], ["weak", { e: "outside, as long as it's open", c: "kept in onTap, [weak self]" }], ["once", { e: "inside, one song", c: "runs once, uses self" }], ["onceWeak", { e: "outside, one song", c: "runs once, [weak self]" }]] },
      { k: "n", n: { e: "Evenings", c: "Times you open the screen" }, t: "range", min: 1, max: 3 },
      { k: "done", n: { e: "When you go home", c: "When you close the screen" }, t: "pick", opts: [["no", { e: "she's still there", c: "the closure is still there" }], ["yes", { e: "she has left already", c: "the closure is gone already" }]] },
    ],
    tries: [
      { n: { e: "She plays outside", c: "With [weak self]" }, inp: { way: "weak", n: 2, done: "no" } },
      { n: { e: "Inside, but one song only", c: "A closure that runs once" }, inp: { way: "once", n: 2, done: "no" } },
      { n: { e: "She leaves before you do", c: "onTap = nil before closing" }, inp: { way: "strong", n: 2, done: "yes" } },
    ],
    random: r => ({ way: WAYS[Math.floor(r() * 4)], n: 1 + Math.floor(r() * 3), done: r() < .3 ? "yes" : "no" }),
    hint: { e: "Change one thing at a time, and each time ask: who could leave first?", c: "Change one thing at a time, and each time ask: could the screen or the closure go first?" },
    code: PROGRAM, lang: "text", pane: "Swift",
    run: (inp, add) => run(inp, add).hist,
    acts: (s, { code: C } = {}) => { const c = cur(s), end = s.cafes.length >= MAX; if (!c) return [];
      if (c.you) return [{ k: "home", n: { e: "Go home", c: "Close the screen" }, ic: C ? "close" : "moon" }, ...(c.her !== "here" ? [] : song(c) ? [{ k: "song", n: { e: "Ten o'clock: her song", c: "The download is done" }, ic: C ? "download" : "clock" }] : [{ k: "off", n: { e: "Send the musician home", c: "onTap = nil" }, ic: "stop" }])];
      return [{ k: "open:strong", n: { e: "Go out: music inside", c: "Open: closure uses self" }, ic: "plus", off: end }, { k: "open:weak", n: { e: "Go out: music outside", c: "Open: with [weak self]" }, ic: "plus", off: end },
        song(c) ? { k: "song", n: { e: "Ten o'clock: her song", c: "The download is done" }, ic: C ? "download" : "clock" } : { k: "open:once", n: { e: "Go out: one song inside", c: "Open: closure runs once" }, ic: "plus", off: end }, { k: "open:onceWeak", n: { e: "Go out: one song outside", c: "Open: runs once, [weak self]" }, ic: "plus", more: true, off: end }];
    },
    act: (s, k, add) => press(s, k, add),
    tap: k => ({ act: k }),
    draw(s, { code: C }) {
      const c = cur(s), i = s.cafes.length, n = count(c), id = "cafe" + i, her = "her" + i, here = c.her === "here", loose = c.way === "weak" || c.way === "onceWeak", booked = song(c), kept = here && !booked && c.open;
      const nodes = [
        { k: "you", x: 40, y: 88, pw: 46, pic: C ? "books" : c.you ? "person" : "bed", v: C ? "stack" : "you", sub: c.you ? C ? "holds it" : "inside" : C ? "empty" : "at home" },
        { k: "num", x: 166, y: 24, box: true, bw: 96, v: C ? `count: ${n}` : `${n} inside`, cls: n ? "on" : "dim" },
        { k: id, x: 166, y: 88, pw: 50, pic: C ? "phone" : "cup", v: C ? `screen ${i}` : `Café ${i}`, sub: c.open ? C ? "in memory" : "open" : C ? "freed" : "closed", cls: c.open ? "seen" : "dim" },
      ], edges = [];
      if (c.you) edges.push({ k: "in" + i, a: "you", b: id, dir: true, cls: "on", v: C ? "holds" : "inside" });
      if (here) nodes.push({ k: her, x: 316, y: 88, pw: 46, pic: C ? "code" : "music", v: C ? "closure" : "musician", sub: loose ? C ? "weak" : "outside" : C ? "strong" : "inside" });
      if (here) edges.push({ k: "self" + i, a: her, b: id, dir: true, bend: kept ? 34 : 0, cls: loose ? "dim" : "on", v: loose ? C ? "weak self" : "looks in" : C ? "self" : "inside" });
      if (kept) edges.push({ k: "keep" + i, a: id, b: her, dir: true, bend: 34, cls: "on", v: C ? "onTap" : "keeps her" });
      if (booked) { nodes.push({ k: "book" + i, x: 316, y: 20, pw: 36, lab: "left", pic: C ? "cloud" : "calendar", v: C ? "download" : "one song", sub: C ? "" : "at ten" }); edges.push({ k: "bk" + i, a: "book" + i, b: her, dir: true, cls: "on" }); }
      const all = s.cafes.length, lit = s.cafes.filter(x => x.open).length, cap = c.you ? C ? `Screen ${i} is open` : `Evening: you're in Café ${i}` : C ? `Screen ${i} is closed` : `Night: you've gone home from Café ${i}`;
      return [
        { t: "graph", k: "g", h: 150, mw: 500, cap, alt: `${cap}. ${C ? "Count" : "Inside"}: ${n}`, nodes, edges },
        { t: "cells", k: "st", can: C ? "Press a screen to see how it's doing" : "Press a café to see how it's doing", cap: `${C ? "Screens in memory" : "Cafés that are open"}: ${lit} of ${all}`, items: s.cafes.map((x, j) => ({ k: "c" + j, v: j + 1, pic: C ? "phone" : x.open ? "lamp" : "moon", sub: x.open ? C ? "held" : "open" : C ? "gone" : "dark", cls: s.look === j ? "on" : !x.open ? "ok" : x.you ? "seen" : song(x) ? "wait" : "bad", tap: "look:" + j, lbl: C ? `Screen ${j + 1}, ${x.open ? "in memory" : "freed"}. Press to look at it` : `Café ${j + 1}, ${x.open ? "open" : "dark"}. Press to look at it` })) },
      ];
    },
    goals: [
      { n: { e: "The musician plays inside, and still the café closes at the very moment when you go home", c: "Use a closure that holds self, and still get the screen freed at the very moment when you close it" }, ok: x => mine(x.s, c => c.by === "home" && (c.way === "strong" || c.way === "once")).length > 0, by: { inp: { way: "strong", n: 3, done: "no" }, acts: ["open:strong", "off", "home"] } },
      { n: { e: "Go out three more times, each time with another way of playing, and let all three cafés close", c: "Open three more screens, each with another kind of closure, and get all three freed" }, ok: x => new Set(mine(x.s, c => !c.open).map(c => c.way)).size > 2 && !mine(x.s, c => c.open).length, by: { inp: { way: "strong", n: 3, done: "no" }, acts: ["open:weak", "home", "open:once", "home", "song", "open:strong", "off", "home"] } },
      { n: { e: "Ten o'clock comes, and the musician looks into a café that's dark already", c: "Let a closure run when its screen is gone already, so that self is nil" }, ok: x => mine(x.s, c => c.way === "onceWeak" && c.by === "home" && c.her === "gone").length > 0, by: { inp: { way: "strong", n: 3, done: "no" }, acts: ["open:onceWeak", "home", "song"] } },
    ],
    think: ["Don't ask \"is the screen closed?\". Ask: <b>who still holds it?</b> Swift doesn't know what you still need. It only counts.", "Don't write <code>[weak self]</code> everywhere. Ask who keeps the closure. If self keeps it, directly or through something that it owns, you need it. If the closure runs once and is then thrown away, you don't.", "With a weak reference, always say what happens when the object is gone: <code>self?.title = …</code>, or <code>guard let self else { return }</code>.", "How do you find such a leak? Do the same as here: open and close the screen a few times, and look at Xcode's memory graph. Is there still one copy for each time? Or put a <code>print</code> into <code>deinit</code>: if its line never comes, the screen was never freed."],
    life: ["Two people stand at a door. Each holds it open for the other and says \"after you\". Nobody gets in.", "The last one to leave the office switches off the light. That works well, unless somebody has fallen asleep inside: then it burns all night.", "Two neighbours each leave their light on until the other one's window is dark. Both lights burn until morning."],
    map: [["A café in the street", "An object of the class <code>Screen</code>"], ["The number at the door", "How many strong references lead to the object"], ["You, inside", "The <code>stack</code> holds the screen while it's shown"], ["The musician", "A closure"], ["She plays as long as the café is open", "The screen keeps the closure in <code>onTap</code>"], ["She sits inside, or outside at the window", "The closure uses <code>self</code>, or <code>[weak self]</code>"], ["She's booked for one song", "A <code>download</code> keeps the closure until it has run once"], ["The café closes", "Swift frees the object"]],
    limit: "A real musician gets tired and goes home. A leaked screen stays for as long as the app runs. In a real app, more things can hold a screen, for example a timer or another object. Swift may also hold an object for a moment while it works with it. So don't look at the number itself: ask whether the object is freed. SwiftUI views are structs, and those aren't counted. But the same thing happens to the classes behind them, such as your models. The download here is a function that you've written yourself. With any other function, look up whether it keeps your closure, and for how long.",
    pre: `import gc, sys, weakref
def hold(screen, text):
    def closure(): screen.title = text; return "found"
    return closure
def look(screen, text):
    me = weakref.ref(screen)
    def closure():
        screen = me()
        if screen is None: return "nil"
        screen.title = text; return "found"
    return closure
class Screen:
    def __init__(self, way, jobs):
        self.title, self.on_tap = "Photos", None
        if way == "strong": self.on_tap = hold(self, "Liked")
        elif way == "weak": self.on_tap = look(self, "Liked")
        elif way == "once": jobs.append(hold(self, "Loaded"))
        else: jobs.append(look(self, "Loaded"))
def count(ref): return 0 if ref() is None else sys.getrefcount(ref()) - 1`,
    // the real reference counts of Python, without its garbage collector: like ARC
    py: (inp, acts) => `gc.disable()
stack, jobs, refs, hist = [], [], [], []
def note(*more): hist.append([[count(r) for r in refs], *more])
def song(): job = jobs.pop(0); found = job(); del job; note(found)
for a in ${JSON.stringify([...EVENTS(inp), ...acts])}:
    if a.startswith("open:"):
        if jobs: song()
        stack.append(Screen(a[5:], jobs)); refs.append(weakref.ref(stack[-1])); note()
    elif a == "home": stack.pop(); note()
    elif a == "off": stack[-1].on_tap = None; note()
    elif a == "song": song()
gc.enable()
RESULT = hist`,
    out: R => R.steps[R.steps.length - 1].s.hist,
  });
})();
}
// ==== mobile.rn ====
{
// A long list in which only the rows near the screen exist: one worker scrolls and waits for nobody, the other one makes the rows. Everyday: three children on cushions, because the floor is lava.
(() => {
  const ROWS = 14, SCREEN = 3, END = ROWS - SCREEN, ALL = END, co = t => `<code>${t}</code>`, NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const Up = t => t[0].toUpperCase() + t.slice(1), pn = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`, nw = (n, w) => `${NUM[n]} ${w}${n === 1 ? "" : "s"}`, who = n => n === 1 ? "one of them is" : n === 2 ? "two of them are" : "all three of them are";
  const rowsOf = L => { const a = L.slice().sort((x, y) => x - y), z = a[a.length - 1]; return a.length === 1 ? `row ${z}` : a.length > 2 && z - a[0] === a.length - 1 ? `rows ${a[0]} to ${z}` : `rows ${a.slice(0, -1).join(", ")} and ${z}`; }, be = L => L.length === 1 ? "is" : "are";
  const CODE = ({ ahead, per }) => `ROWS, SCREEN = ${ROWS}, ${SCREEN}
AHEAD = ${ahead}  # rows kept ready, above and below
PER_TICK = ${per}  # rows JavaScript can make in a tick

class Feed:
    def __init__(self):
        self.top, self.made, self.empty = 0, [], 0
        while self.missing():  # before you see it
            self.javascript()

    def far(self, row):  # 0: it's on the screen
        bottom = self.top + SCREEN - 1
        return max(self.top - row, row - bottom, 0)

    def missing(self):  # the screen comes first
        new = [r for r in range(ROWS) if r not in self.made]
        new = [r for r in new if self.far(r) <= AHEAD]
        return sorted(new, key=self.far)

    def javascript(self):  # the JS thread
        keep = [r for r in self.made if self.far(r) <= AHEAD]
        self.made = keep + self.missing()[:PER_TICK]

    def scroll(self, rows):  # the UI thread
        self.top = max(0, min(self.top + rows, ROWS - SCREEN))
        screen = range(self.top, self.top + SCREEN)
        self.empty += len(set(screen) - set(self.made))

    def tick(self, rows, busy=False):
        if not busy:
            self.javascript()
        self.scroll(rows)  # busy or not`;
  const SRC = CODE({ ahead: 2, per: 1 }).split("\n"), ln = t => SRC.findIndex(l => l.includes(t)) + 1;
  const MAKE = ["keep = [", "self.made = keep"].map(ln), OPEN = [ln("self.top, self.made"), ln("while self"), ln("self.javascript()"), ...MAKE], SCROLL = ["self.scroll(rows)", "self.top = max", "screen = range", "self.empty +="].map(ln), JS = [ln("if not busy") + 1, ...MAKE];

  const far = (s, r) => Math.max(s.top - r, r - s.top - SCREEN + 1, 0), holes = s => [0, 1, 2].map(k => s.top + k).filter(r => !s.made.includes(r));
  const lead = (s, top) => { let k = top + SCREEN; while (s.made.includes(k)) k++; return k - top - SCREEN; }; // rows ready below the screen, without a gap
  const javascript = (s, inp) => {
    const kept = s.made.filter(r => far(s, r) <= inp.ahead), gone = s.made.filter(r => !kept.includes(r));
    const neu = [...Array(ROWS).keys()].filter(r => far(s, r) <= inp.ahead && !kept.includes(r)).sort((a, b) => far(s, a) - far(s, b) || a - b).slice(0, inp.per);
    s.made = kept.concat(neu); for (const r of neu) if (!s.ever.includes(r)) s.ever.push(r); return [neu, gone];
  };

  // what you did before they moved on: was = the tile of the last child then, h = how many of them stood in the lava
  const did = (s, was, h, neu, gone) => {
    const v = neu.filter(r => r >= was && r < was + SCREEN).length, a = neu.filter(r => r >= was + SCREEN).length, n = neu.length - v, front = s.way === "back" ? n - a : a, at = front === n ? "" : front ? " around them" : " behind them", L = [];
    if (v) L.push(`put ${v < h ? `a cushion under ${NUM[v]} of them` : h === 1 ? "a cushion under the child in the lava" : `cushions under ${h === 2 ? "the two in the lava" : "all three"}`}${n ? ` and ${NUM[n]} more${at || " ahead"}` : ""}`);
    else if (n) L.push(`put ${n === 1 ? "the next cushion" : `${NUM[n]} more cushions`} down${at}`);
    if (gone.length && (!s.told || !L.length)) { L.push(`pick up the ${NUM[gone.length]} ${(s.way === "back" ? gone[0] < was : gone[0] > was) ? "too far ahead of" : "behind"} them`); s.told = true; }
    return L.length ? `You ${L.join(", and ")}` : "Everything near them is covered, so you have time";
  };
  const didC = (neu, gone) => neu.length ? `JavaScript makes ${rowsOf(neu)}${gone.length ? ` and removes ${rowsOf(gone)}` : ""}` : gone.length ? `JavaScript removes ${rowsOf(gone)}` : "All the rows near the screen exist, so JavaScript has time";

  function open(s, inp, add) {
    const A = inp.ahead; while (javascript(s, inp)[0].length) s.wait++;
    s.most = s.made.length; s.neu = s.made.slice(); const n = ROWS - s.made.length;
    add(OPEN, s, A === ALL ? `You want to be on the safe side, so you put a cushion on every tile of the hall. The children have to wait for that: ${pn(s.wait, "beat")}.` : `Before the music starts, you put a cushion under each child${A ? `, and ${NUM[A]} more ahead: that's your lead` : ", and none ahead of them"}. The ${n === 1 ? "last tile stays" : `other ${n} tiles stay`} bare: nobody needs ${n === 1 ? "it" : "them"} yet.`,
      A === ALL ? `${co("AHEAD")} reaches over the whole list, so JavaScript makes all ${ROWS} rows before you see anything: ${pn(s.wait, "tick")}. ${co("map()")} in a ${co("ScrollView")} does the same.` : `Before you see anything, JavaScript makes the ${NUM[SCREEN]} rows on the screen${A ? ` and ${NUM[A]} more: that's the lead` : ", and none below"}. The ${n === 1 ? "last one doesn't" : `other ${n} don't`} exist yet: there's only ${n === 1 ? "its" : "their"} data.`);
  }

  const DO = { walk: [1], run: [3], back: [-3], rest: [0], call: [1, true] }, SCRIPT = ["walk", "walk", "run", "run", "run"], COUNT = [["None", "None"], ["One", "One"], ["Two", "Two"], ["All three", "All three"]].map(([e, c]) => ({ e, c }));
  function tick(s, inp, add, kind) {
    const [rows, busy] = DO[kind], was = s.top, h = holes(s).length, A = inp.ahead, P = inp.per, all = A === ALL, k = s.n[kind] = (s.n[kind] || 0) + 1, before = lead(s, was);
    const [neu, gone] = busy ? [[], []] : javascript(s, inp); s.top = Math.max(0, Math.min(was + rows, END)); const miss = holes(s), m = miss.length, step = Math.abs(s.top - was), T = nw(step, "tile"), R = nw(step, "row");
    s.empty += m; s.from = was; s.most = Math.max(s.most, s.made.length); s.neu = neu; s.gone = gone; s.miss = miss; s.busy = !!busy; s.kind = kind; if (m && rows === 1 && !h) s.slow = true; s.rings = busy && !m ? s.rings + 1 : 0;
    // left: what lies ready ahead now; done: that's all the way to the end; onto: they stand on exactly those that you've just put down
    const left = lead(s, s.top), done = left === END - s.top, onto = neu.length === SCREEN && neu.every(r => r >= s.top && r < s.top + SCREEN), first = k === 1 && s.demo;
    const up = s.way === "back", turn = up && rows > 0, They = v => `They ${turn ? "turn round again and " : ""}${v}`, List = turn ? "the list scrolls down again" : "the list scrolls on", D = did(s, was, h, neu, gone), J = didC(neu, gone), W = Up(who(m)), RM = m ? rowsOf(miss) : "", are = be(miss);
    let e, c, q = null;
    if (kind === "walk") {
      e = first ? `They start to walk, one tile with every beat. ${m ? `${W} in the lava at once, because nothing lay ready ahead.` : "Nobody looks whether there's a cushion: the music tells them when to go."}`
        : m && !A ? `${D}. ${They("walk on")}, and ${who(m)} in the lava again: you never get ahead of them.`
        : `${D}. ${They("walk on")} by one tile, ${m ? `and ${who(m)} in the lava.` : neu.length && !h && !turn ? "and you keep up: at this pace, one cushion per beat is enough." : "and nobody is in the lava."}`;
      c = first ? `The list scrolls on by one row. ${m ? `You see an empty place at once: with ${co("AHEAD = 0")}, the next row is never ready.` : "The UI thread does that alone: it doesn't ask JavaScript whether the row is there."}`
        : `${J}. Meanwhile ${List} by one row, ${m ? `and ${RM} ${are} empty${A ? "" : ": JavaScript never gets ahead"}.` : neu.length && !h && !turn ? "and JavaScript keeps up: one row per tick is enough." : "and nothing is empty."}`;
    } else if (kind === "run") {
      const lost = k === 3 && s.demo && P < 3 && h && m === SCREEN;
      e = first ? `Now they run: ${T} with one beat. ${m ? `${W} in the lava, because you haven't got that far, and they don't wait for you.` : all ? "Nobody is in the lava, because there's a cushion on every tile." : P < 3 ? "Enough cushions lay ready, so nobody is in the lava. But you put down one per beat, and they need three." : "Enough cushions lay ready, so nobody is in the lava. And you put down three per beat, as many as they need."}`
        : all ? `${They("run on")} by ${T}. With a cushion on every tile, they can be as fast as they like.`
        : lost ? `${D}, ${h === SCREEN ? "and the same thing happens" : "but now all three are in it"}. They run three tiles per beat, and you put down one: you can't catch up.`
        : m && h ? `${D}. ${turn ? "They turn round again and run on," : "But they've run on,"} and ${who(m)} in the lava${m === SCREEN || turn ? "" : " again"}.`
        : m ? `${D}. ${turn ? "They turn round again and" : "But they"} run on by ${T}, ${turn ? "and" : A ? "so your lead is used up:" : "and nothing lies ready ahead:"} ${who(m)} in the lava.`
        : `${D}. ${They("run on")} by ${T}, ${done || turn ? "and nobody is in the lava" : onto ? "right onto the new ones: you're as fast as they are" : !left ? "and nobody is in the lava, but now no cushion lies ahead of them any more" : left < before ? `and nobody is in the lava, but your lead is down to ${nw(left, "cushion")}` : `and your lead ${left > before ? "grows" : "stays as long as it was"}`}.`;
      c = first ? `Now you fling the list: ${R} in one tick. ${m ? `The UI thread doesn't wait for JavaScript, and ${RM} ${are}n't made yet. So you see ${m === 1 ? "an empty place" : "empty places"}.` : all ? "Nothing is empty, because all the rows exist." : P < 3 ? "Enough rows were ready, so nothing is empty. But JavaScript makes one per tick, and the list needs three." : "Enough rows were ready, so nothing is empty. And JavaScript makes three per tick, as many as the list needs."}`
        : all ? `${Up(List)} by ${R}. All the rows exist, so you can be as fast as you like.`
        : lost ? `JavaScript makes ${rowsOf(neu)}, ${h === SCREEN ? `and the same thing happens: ${RM} are empty` : `but now the whole screen is empty, ${RM}`}. The list needs three rows per tick, and JavaScript makes one.`
        : m && h ? `${J}. But meanwhile the list has scrolled ${turn ? "down again" : "on"}, and ${RM} ${are} empty.`
        : m ? `${J}. ${turn ? "Meanwhile" : "But"} ${List} by ${R}, ${turn ? "and" : A ? "so the lead is used up:" : "and nothing is ready below:"} ${RM} ${are} empty.`
        : `${J}. ${onto && !turn && !done ? "The list scrolls right onto the new ones: JavaScript is as fast as the list" : `${Up(List)} by ${R}, ${done || turn ? "and nothing is empty" : !left ? "and nothing is empty, but now no row is ready below any more" : left < before ? `and nothing is empty, but the lead is down to ${nw(left, "row")}` : `and the lead ${left > before ? "grows" : "stays as long as it was"}`}`}.`;
      const ready = lead(s, was);
      if (first) q = { q: { e: "Now they start to run: three tiles with one beat. What happens?", c: "Now you fling the list: three rows in one tick. What do you see?" }, opts: [{ e: "They wait until you have put enough cushions down", c: "The list waits until the rows are made" }, { e: "They run on, and somebody is in the lava", c: "The list scrolls on, with empty places" }, { e: "They run on, and everybody is on a cushion", c: "The list scrolls on, and every row is there" }], a: m ? 1 : 2,
        why: m ? { e: "The music sets the pace, not you. They run on, whether a cushion lies there or not.", c: "The UI thread scrolls without JavaScript. A row that isn't made yet can't hold it up." } : { e: `They don't wait for you in any case. But ${all ? "there's a cushion on every tile" : `${nw(ready, "tile")} ahead of them were covered`}, so this time it goes well.`, c: `The UI thread doesn't wait in any case. But ${all ? "all the rows exist" : `${nw(ready, "row")} below were ready`}, so this time nothing is empty.` } };
      if (k === 2 && s.demo && !all) {
        const v = neu.filter(r => r < was + SCREEN).length, a = neu.length - v;
        q = { q: { e: "They run three more tiles, and you do what you can. How many of them are in the lava then?", c: "The list scrolls three more rows, and JavaScript does what it can. How many places on the screen are empty then?" }, opts: COUNT, a: m,
          why: v && m ? { e: `${v === 1 ? "Your next cushion goes" : "Your next cushions go"} where somebody is in the lava now. ${a ? `Only ${NUM[a]} more ${a === 1 ? "is" : "are"} left for the tiles ahead.` : `When ${v === 1 ? "it lies" : "they lie"} there, the children are three tiles further on.`}`, c: `JavaScript first makes what is on the screen now. ${a ? `Only ${NUM[a]} more ${a === 1 ? "row is" : "rows are"} left for what comes next.` : "When that's done, the list is three rows further on."}` }
            : m ? { e: `Of the next three tiles, only ${NUM[3 - m]} ${m === 2 ? "is" : "are"} covered then, with your new cushion.`, c: `Of the next three rows, only ${NUM[3 - m]} ${m === 2 ? "exists" : "exist"} then, with the new one.` }
              : { e: `The next three tiles are covered ${before < 3 ? "just in time" : "already"}. What counts is what lies there when they come.`, c: `The next three rows ${before < 3 ? "are made just in time" : "exist already"}. What counts is what is there when you arrive.` } };
      }
    } else if (kind === "rest") {
      e = m ? first ? `They stop to catch their breath. ${D}. ${m === 1 ? "The other one has" : "The others have"} to wait: you put down only one per beat.` : `${D}. ${m === 1 ? "The last one is" : "The others are"} still in the lava.` : h ? `${D}. Now everybody is safe again. ${s.demo ? "You only caught up because they stopped." : "While they stand still, you can catch up."}` : neu.length || gone.length ? `They stand still, and you use the time. ${D}.` : "They stand still, and everything near them is covered. There's nothing left to do.";
      c = m ? first ? `The fling is over. JavaScript makes ${rowsOf(neu)} first. The rest of the screen has to wait: JavaScript makes only one row per tick.` : `${J}. ${Up(RM)} ${are} still empty.` : h ? `${J}. The screen is complete again. ${s.demo ? "JavaScript only caught up because the scrolling has stopped." : "While nobody scrolls, it can catch up."}` : neu.length || gone.length ? `Nobody scrolls, so JavaScript can use the time. ${J.replace("JavaScript", "It")}.` : "Nobody scrolls, and all the rows near the screen exist. There's nothing left to do.";
    } else if (kind === "back") {
      const had = miss.filter(r => s.ever.includes(r)), never = miss.filter(r => !s.ever.includes(r));
      e = `${up ? "They run back" : "They turn round and run back"}${!up && s.demo ? ", the way they have just come" : ` by ${T}`}. ${m ? `${W} in the lava: ${!never.length ? "you have picked up what lay here" : !had.length ? "you never got as far as here" : "you've picked up what lay here, or never got this far"}.` : all ? "There's still a cushion on every tile." : "Nobody is in the lava: you always keep some tiles behind them covered, too."}`;
      c = `You scroll ${up ? "further up" : "back up"}${!up && s.demo ? " to where you've just been" : ` by ${R}`}. ${m ? !never.length ? `${Up(RM)} ${are} empty: what was too far from the screen was removed, and has to be made again.` : !had.length ? `${Up(RM)} ${are} empty: the list was too fast here, so ${m === 1 ? "it was" : "they were"} never made.` : `${Up(RM)} are empty: ${rowsOf(had)} ${had.length === 1 ? "was" : "were"} removed after you had scrolled past, and ${rowsOf(never)} ${never.length === 1 ? "was" : "were"} never made.` : all ? "All the rows still exist." : `Nothing is empty: ${co("AHEAD")} counts for the rows above the screen, too.`}`;
      if (s.demo) q = { q: { e: "Now they turn round and run back, the way they have just come. Is everybody on a cushion then?", c: "Now you scroll back up to where you've just been. Is every row still there?" }, opts: [{ e: "Yes, the tiles behind them are still covered", c: "Yes, the rows above the screen still exist" }, { e: "No, only the cushions close to them stay", c: "No, only the rows close to the screen stay" }], a: m ? 1 : 0,
        why: m ? { e: "They have been here, but that doesn't help. A cushion they have left behind is picked up again, because it's needed ahead.", c: "You have seen this place, but that doesn't help. A row far from the screen is removed again, so that memory doesn't fill up." } : { e: all ? "Every tile is covered, so they can run where they like." : `You keep ${nw(A, "tile")} covered on both sides of them, because they can turn round at any time.`, c: all ? "All the rows exist, so you can scroll where you like." : `${Up(nw(A, "row"))} ${A === 1 ? "is" : "are"} kept on both sides of the screen, because people scroll back, too.` } };
    } else {
      e = `Your phone rings, so you can't put anything down. ${They("walk on")} all the same, ${m ? `and ${who(m)} in the lava.` : turn || !A ? "but nobody is in the lava." : "but the next cushion lay ready: that's what your lead is good for."}`;
      c = `JavaScript has to sort something, so it can't make any rows. ${Up(List)} all the same, ${m ? `and ${RM} ${are} empty.` : turn || !A ? "but nothing is empty." : "but the next row was ready: that's what the lead is good for."}`;
    }
    if (step) s.way = kind === "back" ? "back" : "on";
    add(busy ? SCROLL : [...JS, ...SCROLL], s, e, c, q);
  }

  PLAY({
    id: "mobile.rn",
    name: { e: "The floor is lava! How many cushions do you need?", c: "A long list: which rows exist, and who makes them?" },
    story: { e: "Three children walk through a long hall. The floor is lava, so you put cushions under them. A child in the lava costs a point.", c: "A feed has 14 posts, and the screen shows 3 rows of it. JavaScript makes the rows, and your finger scrolls." },
    task: { e: "Find out how many cushions must lie ready ahead, so that nobody is in the lava when they run.", c: "Find out how many rows must be ready ahead, so that nothing is empty when you scroll fast." },
    watch: { e: "Who waits for whom? And how many tiles of the hall have a cushion at the same time?", c: "Who waits for whom? And how many rows of the list exist at the same time?" },
    got: ({ ahead, per }) => ahead === ALL ? { e: "With a cushion on every tile, nobody can be in the lava. But everybody had to wait until the last one lay there, and you need as many cushions as tiles. Think of a hall with 5,000 tiles.", c: "If all rows exist, no place is ever empty. But JavaScript had to make every one of them before you saw the first, and all of them take up memory. Think of a feed with 5,000 posts." }
      : !ahead ? { e: "You only put cushions where the children stand, and they wait for nobody. So you always come one beat too late, however quick you are.", c: "JavaScript only makes the rows that are on the screen, and the UI thread doesn't wait for them. So it always comes one tick too late, however quick it is." }
      : { e: `Only tiles near the children have a cushion, and the children wait for nobody. ${per > 1 ? ahead < 3 ? "You're quick enough, but your lead must be as long as one run: three tiles." : "You're as fast as they are, so a short lead is enough, however long the hall is." : ahead > 6 ? "Your lead was long enough for this short hall. In a longer one, running would use it up." : "A lead helps for a moment, but running soon uses it up. Cushions that you can put down quickly help more."}`,
          c: `Only rows near the screen exist, and the UI thread scrolls without waiting for them. ${per > 1 ? ahead < 3 ? "JavaScript is quick enough, but the lead must cover what you can scroll in one tick: three rows." : "JavaScript is as fast as the list, so a short lead is enough, however long the list is." : ahead > 6 ? "The lead was long enough for this short list. In a longer one, a long fling would use it up." : "A lead helps for a moment, but a long fling uses it up. Rows that are quick to make help more."}` },
    quiz: { q: { e: "A hall has 5,000 tiles. You keep two tiles ready ahead of the three children, and two behind them. How many cushions do you need?", c: "A feed has 5,000 posts, and the screen shows three. The list keeps two rows ready above it and two below. How many rows exist at the same time, at most?" },
      opts: ["3", "7", "5,000"], a: 1,
      why: { e: "Three under the children, two ahead and two behind. What they leave behind goes to the front again, so a longer hall doesn't need more.", c: "Three on the screen, two above, two below. A row that gets further away is removed, so a longer list doesn't need more rows at the same time." } },
    start: { ahead: 2, per: 1 },
    inputs: [
      { k: "ahead", n: { e: "Cushions ready ahead", c: "AHEAD" }, t: "range", min: 0, max: ALL, fmt: v => v === ALL ? "all" : String(v) },
      { k: "per", n: { e: "Cushions", c: "Rows" }, t: "pick", num: true, opts: [[1, { e: "big: 1 per beat", c: "heavy: 1 per tick" }], [3, { e: "small: 3 per beat", c: "light: 3 per tick" }]] },
    ],
    keep: true,
    tries: [
      { n: { e: "A cushion on every tile", c: "All rows at the start" }, inp: { ahead: ALL, per: 1 } },
      { n: { e: "Nothing ready ahead", c: "Only what's on the screen" }, inp: { ahead: 0, per: 1 } },
    ],
    random: r => ({ ahead: Math.floor(r() * 9), per: r() < .6 ? 1 : 3 }),
    hint: { e: "Change one thing at a time: first how many lie ready ahead, then how big they are. Which of the two works with fewer cushions?", c: "Change one thing at a time: first AHEAD, then how heavy a row is. Which of the two works with fewer rows?" },
    code: CODE,
    run(inp, add) {
      const s = { top: 0, from: 0, way: "on", kind: "", made: [], ever: [], neu: [], gone: [], miss: [], empty: 0, most: 0, wait: 0, rings: 0, slow: false, told: false, busy: false, demo: true, n: {} };
      open(s, inp, add);
      for (const k of SCRIPT) tick(s, inp, add, k);
      while (holes(s).length) tick(s, inp, add, "rest");
      tick(s, inp, add, "back");
      const x = s.empty, A = inp.ahead, many = s.most > 10; s.demo = false;
      add(null, s, A === ALL ? `No point is lost. But before the music could start, everybody had to wait ${pn(s.wait, "beat")}, and all ${ROWS} cushions are in use. In a longer hall, both get worse.`
        : x ? `${pn(x, "point")} ${x === 1 ? "is" : "are"} lost, with at most ${s.most} cushions down at a time. What helps more: more cushions ready ahead, or smaller ones? Open <b>Change it</b>.`
          : many ? `No point is lost, but ${s.most === ROWS ? `all ${ROWS}` : `up to ${s.most} of the ${ROWS}`} tiles had a cushion at the same time. Can you do it with fewer? Open <b>Change it</b>.` : `No point is lost, with at most ${s.most} cushions down at a time. A short lead is enough if you're quick. Now it's your turn: let them run.`,
        A === ALL ? `Nothing was ever empty. But you had to wait ${pn(s.wait, "tick")} for the first picture, and all ${ROWS} rows take up memory. With a longer list, both get worse.`
          : x ? `A place was empty ${x === 1 ? "once" : `${x} times`}, with at most ${s.most} rows at a time. What helps more: more rows ready ahead, or quicker ones? Open <b>Change it</b>.`
            : many ? `Nothing was ever empty, but ${s.most === ROWS ? `all ${ROWS}` : `up to ${s.most} of the ${ROWS}`} rows existed at the same time. Can you do it with fewer? Open <b>Change it</b>.` : `Nothing was ever empty, with at most ${s.most} rows at a time. A short lead is enough if a row is quick to make. Now it's your turn: scroll.`);
      return [s.top, s.made.slice().sort((a, b) => a - b), s.empty];
    },
    acts: s => [
      { k: "run", n: { e: "Run on", c: "Scroll down fast" }, ic: "quick", off: s.top === END }, { k: "back", n: { e: "Run back", c: "Scroll up fast" }, ic: "reset", off: s.top === 0 },
      { k: "call", n: { e: "Your phone rings", c: "Keep JavaScript busy" }, ic: "phone", off: s.top === END },
      { k: "walk", more: true, n: { e: "Walk on", c: "Scroll down slowly" }, ic: "slow", off: s.top === END }, { k: "rest", more: true, n: { e: "Stand still", c: "Don't scroll" }, ic: "pause" },
    ],
    act: (s, k, add, inp) => tick(s, inp, add, k),
    draw(s, { code: C }) {
      const TH = 26, X0 = 112, X1 = 234, MID = 173, sh = [], y = r => r * TH, rect = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]], cut = (a, b, c, d, q = 6) => [[a + q, b], [c - q, b], [c, b + q], [c, d - q], [c - q, d], [a + q, d], [a, d - q], [a, b + q]];
      const last = s.neu.length ? s.neu[s.neu.length - 1] : s.top + 1, moved = Math.abs(s.top - s.from);
      for (let r = 0; r < ROWS; r++) {
        const made = s.made.includes(r), hole = s.miss.includes(r), neu = s.neu.includes(r);
        if (C) {
          sh.push({ s: "poly", pts: rect(X0, y(r) + 2, X1, y(r) + TH - 2), cls: hole ? "bad" : neu ? "on" : made ? "seen" : "dim" });
          if (made || hole) sh.push({ s: "text", x: MID, y: y(r) + TH / 2, v: hole ? "empty" : `row ${r}` });
        } else {
          sh.push({ s: "poly", pts: rect(X0, y(r), X1, y(r) + TH), cls: hole ? "bad" : made ? "" : "dim" });
          if (made) sh.push({ s: "poly", pts: cut(MID - 46, y(r) + 3, MID + 46, y(r) + TH - 3), cls: neu ? "on" : "seen" });
          if (hole) for (const d of [-1, 1]) sh.push({ s: "pic", pic: "fire", x: MID + d * 34, y: y(r) + TH / 2, r: 22 });
        }
      }
      if (C) sh.push({ s: "poly", pts: rect(X0 - 5, y(s.top) - 2, X1 + 5, y(s.top + SCREEN) + 2), cls: "on", fill: "none" }, { s: "pic", k: "ui", pic: "phone", x: 50, y: y(s.top) + 30, r: 34 }, { s: "text", k: "uin", x: 50, y: y(s.top) + 58, v: "UI thread" });
      else [0, 1, 2].forEach(k => sh.push({ s: "pic", k: "kid" + k, pic: "child", x: MID, y: y(s.top + k) + TH / 2 - 2, r: 34 }));
      if (moved) sh.push({ s: "arrow", a: [X0 - 14, y(s.from) + 40], b: [X0 - 14, y(s.top) + 40], cls: "on" }); if (moved && !C) sh.push({ s: "text", k: "speed", x: 60, y: y((s.top + s.from) / 2) + 40, v: pn(moved, "tile") });
      sh.push({ s: "pic", k: "you", pic: s.busy ? C ? "chart" : "call" : C ? "chip" : "person", x: 260, y: y(last) + TH / 2, r: 34 }, { s: "text", k: "youn", x: C ? 313 : 293, y: y(last) + TH / 2, v: C ? "JS thread" : "you" });
      return [
        { t: "scene", k: "hall", cap: C ? `empty so far: ${s.empty}, rows that exist: ${s.made.length}` : `points lost: ${s.empty}, cushions down: ${s.made.length}`, h: ROWS * TH + 14, mw: 440, down: true, x: [0, 346], y: [0, ROWS * TH], shapes: sh, alt: C ? "The list, the screen over it, and the two threads" : "The hall from above, with the cushions, the three children and you" },
        { t: "vars", k: "sum", more: true, items: C ? [["ticks before the first picture", s.wait], ["most rows at a time", s.most]] : [["beats before the start", s.wait], ["most cushions at a time", s.most]] },
      ];
    },
    goals: [
      { n: { e: "Lose no point, with at most 9 cushions down at any time", c: "Show no empty place, with at most 9 rows at any time" }, ok: x => x.end && !x.s.empty && x.s.most <= 9, by: { inp: { ahead: 3, per: 3 } } },
      { n: { e: "Get a child into the lava, although they only walk", c: "Get an empty place, although you only scroll slowly" }, ok: x => x.s.slow, by: { inp: { ahead: 2, per: 1 }, acts: ["rest", "rest", "rest", "call", "call", "call"] } },
      { n: { e: "Your phone rings three times in a row, and nobody is in the lava", c: "JavaScript is busy three times in a row, and no place is empty" }, ok: x => x.s.rings >= 3, by: { inp: { ahead: 3, per: 3 }, acts: ["call", "call", "call"] } },
    ],
    think: ["Ask two questions about every long list: <b>how many rows exist at the same time, and who makes them?</b>", "An empty place means that JavaScript came too late. If the scrolling itself stutters, it's the UI thread that has too much to do.", "While the list is faster than JavaScript, a longer lead only delays the first gap. So before you raise <code>windowSize</code>, measure how long one row takes, and why.", "A row that is removed forgets what it kept itself, such as an open menu or a ticked box. What has to stay belongs in the data."],
    life: ["Move a map on your phone very fast, and you see grey squares for a moment: the map moves at once, its pictures come later.", "In many computer games, trees appear out of nowhere in the distance. Only what is near you is really there.", "A café with 40 cups serves 200 guests in a day: a cup that comes back is washed, and goes out to the next table."],
    map: [["a tile of the hall", "one entry of the list's data"], ["a cushion on it", "a row that exists: native views, which take up memory"], ["the three tiles with the children", "the rows on the screen"], ["the children go when the music says so", "the UI thread scrolls, whatever JavaScript is doing"], ["you, with only two hands", "the JS thread, which makes one row after the other"], ["a child in the lava", "an empty place while you scroll"], ["how many cushions lie ready ahead", "<code>AHEAD</code>: in a <code>FlatList</code>, <code>windowSize</code> decides this"], ["big or small cushions", "rows with many parts or with few"]],
    limit: "How many rows fit into one tick is invented: it depends on the row and on the phone. The two threads work at the same time, not in turns as here, and the last bit of making a row, putting its native views in place, happens on the UI thread. A <code>FlatList</code> counts what it keeps ready in screens, not in rows. It shows its first rows before the ones below are ready, and it never removes them. All others it throws away and makes again, while FlashList fills an old row with new content, as you do with the cushions.",
    py: (inp, acts) => `f = Feed()
STEP = {"walk": 1, "run": 3, "back": -3, "rest": 0, "call": 1}
for k in ${JSON.stringify(SCRIPT)}: f.tick(STEP[k])
while any(r not in f.made for r in range(f.top, f.top + SCREEN)): f.tick(0)
f.tick(-3)
for k in ${JSON.stringify(acts)}: f.tick(STEP[k], k == "call")
RESULT = [f.top, sorted(f.made), f.empty]`,
    out: R => { const s = R.steps[R.steps.length - 1].s; return [s.top, s.made.slice().sort((a, b) => a - b), s.empty]; },
  });
})();
}
// ==== mobile.flutter ====
// Which widgets setState builds again: the one that runs it and all that lies below, whether it shows the number or not. Everyday: a call goes through a house, room behind room, because one more comes to dinner.
(() => {
  const co = t => `<code>${t}</code>`, SHOWS = ["Count", "Price"], LOCK = ["Header", "Tips"], KIDS = { Page: ["Header", "Order"], Header: ["Logo", "Title"], Order: ["Count", "Tips", "Price"], Tips: ["Photo"] };
  const kids = n => KIDS[n] || [], below = n => kids(n).flatMap(k => [k, ...below(k)]), pn = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`, both = s => SHOWS.every(n => s[n] === 6);
  const CODE = ({ at, doors, way }) => `class Widget:
    def __init__(self, name):
        self.name = name

TREE = {"Page": ["Header", "Order"],
        "Header": ["Logo", "Title"],
        "Order": ["Count", "Tips", "Price"],
        "Tips": ["Photo"]}
SHOWS = ["Count", "Price"]  # these two need the number
CONST = ${doors === "shut" ? `{n: Widget(n) for n in ["Header", "Tips"]}` : "{}  # no const widgets"}
tree, screen, built = {}, {}, []

def build(name, number):
    built.append(name)
    if name in SHOWS:
        screen[name] = number
    for child in TREE.get(name, []):
        widget = CONST.get(child) or Widget(child)
        if widget is tree.get(child):
            continue  # the same object: skip it
        tree[child] = widget
        build(child, number)

def main():
    build("Page", 5)  # the first time: all of it
    built.clear()
${way === "message" ? `    for name in SHOWS:  # only those that listen
        build(name, 6)` : `    build("${at}", 6)  # setState in ${at}`}
    return built, screen`;

  // the rooms: name, drawing (app: of the widget), place in the picture, and what you see there before and after
  const ROOM = {
    Page: { v: "hall", the: "the hall", pic: "door", app: "phone", x: 162, y: 30, sub: ["", "you call"] }, Header: { v: "upstairs", the: "the stairs", pic: "cat", app: "sign", x: 72, y: 108, sub: ["asleep", "runs off"] }, Order: { v: "corridor", the: "the corridor", pic: "bird", app: "basket", x: 252, y: 108, sub: ["asleep", "awake"] },
    Logo: { v: "nursery", the: "the nursery", pic: "bed", app: "pizza", x: 36, y: 186, sub: ["asleep", "awake"] }, Title: { v: "study", the: "the study", pic: "woman", app: "tag", x: 108, y: 186, sub: ["working", "looks up"] }, Count: { v: "kitchen", the: "the kitchen", pic: "cook", app: "tally", x: 180, y: 186, sub: ["5 pizzas", "6 pizzas"] },
    Tips: { v: "living room", the: "the living room", pic: "oldwoman", app: "bulb", x: 252, y: 186, sub: ["reading", "looks up"] }, Price: { v: "terrace", the: "the terrace", pic: "child", app: "coins", x: 324, y: 186, sub: ["5 plates", "6 plates"] }, Photo: { v: "garden", the: "the garden", pic: "dog", app: "photo", x: 252, y: 300, sub: ["asleep", "barks"] },
  };
  // you go into this room and call it out there: [with open doors, with two shut doors]
  const CALL = {
    Page: { e: ["You stay in the hall and call: \"Six for dinner!\" All the doors are open, so it goes up the stairs and along the corridor.", "You stay in the hall and call: \"Six for dinner!\" The way into the corridor is open, but the door to upstairs is shut."],
      c: ["setState runs in Page: the number becomes 6, and Page is built again. Its build method makes a new Header and a new Order.", "setState runs in Page: the number becomes 6, and Page is built again. Its build method makes a new Order, but Header is const."] },
    Header: { e: ["You go upstairs, shut the door behind you, and call it out there. The cat jumps up and runs off.", "You go upstairs and call it out there. The shut door only helps against calls from outside, so the cat jumps up and runs off."],
      c: ["The number is kept in Header now, so setState runs there, and Header is built again. Page above it isn't.", "The number is kept in Header now. Header is const, but that only helps when Page is built again. Its own setState still builds it."] },
    Logo: { e: ["You go into the nursery, shut the door, and tell the baby. It wakes up, but it can't do anything with a six."], c: ["The number is kept in Logo now. setState runs there, and only Logo is built again, because nothing lies below it."] },
    Title: { e: ["You go into the study, shut the door, and tell Mum. She looks up from her work, but the number changes nothing for her."], c: ["The number is kept in Title now. setState runs there, and only Title is built again, because nothing lies below it."] },
    Order: { e: ["You go into the corridor, shut the door to the hall behind you, and call it out. The bird wakes up in its cage."], c: ["The number is kept in Order now, so setState runs there, and Order is built again. Page above it isn't."] },
    Count: { e: ["You go into the kitchen, shut the door, and tell only Dad. He makes a sixth pizza."], c: ["The number is kept in Count now. setState runs there, and only Count is built again. It shows a 6."] },
    Tips: { e: ["You go into the living room, shut the door behind you, and tell Grandma. She looks up from her book."], c: ["The number is kept in Tips now, so setState runs there, and Tips is built again.", "The number is kept in Tips now. Tips is const, but that only helps when Order is built again. Its own setState still builds it."] },
    Price: { e: ["You go out to the terrace, shut the door, and tell only Tom. He lays a sixth plate."], c: ["The number is kept in Price now. setState runs there, and only Price is built again. It shows the price of 6 pizzas."] },
    Photo: { e: ["You go out into the garden and tell the dog. It barks, but it can't lay a table."], c: ["The number is kept in Photo now. setState runs there, and only Photo is built again, because nothing lies below it."] },
  };
  // the call has come through an open door
  const HEARD = {
    Header: { e: "The door to upstairs is open, so it goes up the stairs. The cat jumps up and runs off.", c: "Page has made a new Header widget. Header doesn't need the number, but it's a new object, so it's built again." },
    Logo: { e: "The baby wakes up. It doesn't need the number, but a call doesn't ask who needs it.", c: "Header has made a new Logo, so Logo is built again as well. It looks the same as before." },
    Title: { e: "Mum looks up from her work and thinks: does this change anything for me? It doesn't.", c: "Title is built again, too, and comes to the same text as before." },
    Order: { e: ["It goes along the corridor, too, and the bird wakes up in its cage.", "But it goes along the corridor, and the bird wakes up in its cage."], c: "Order is built again. It doesn't show the number itself: it hands it on to Count and Price." },
    Count: { e: "Dad hears it and makes a sixth pizza. This time, somebody needed the call.", c: "Count is built again and shows a 6. This time, something changes on the screen." },
    Tips: { e: "The door to the living room is open as well. Grandma looks up from her book, and reads on.", c: "Order has made a new Tips as well, so it's built again. Nothing in it depends on the number." },
    Photo: { e: "Behind the living room lies the garden. The dog wakes up and barks.", c: "Photo lies below Tips, so it's built again as well." },
    Price: { e: "Tom hears it and lays a sixth plate. Now both of them know.", c: "Price is built again, this time for 6 pizzas. Now both of them are right." },
  };
  const SHUT = {
    Header: { e: "The door to upstairs is shut. The cat, the baby and Mum hear nothing.", c: "Header is const, so Page puts in the same object as last time. Flutter sees that, and skips it with everything below it." },
    Tips: { e: "The door to the living room is shut. Grandma reads on, and the dog in the garden behind it sleeps on, too.", c: "Tips is const: the same object as last time. So Flutter skips it, and never gets to Photo." },
  };
  const POST = {
    Count: { e: "Dad has asked you for a message. He reads it and makes a sixth pizza. Nobody on the way there has heard anything.", c: `Count listens to the number, for example with ${co("context.watch")} from Provider. It has changed, so Count is built again.` },
    Price: { e: "Tom has asked for one, too. He reads it and lays a sixth plate.", c: "Price listens, too, so it's built again. Page and Order above it aren't." },
  };

  PLAY({
    id: "mobile.flutter",
    name: { e: "One more for dinner! Why does the dog bark?", c: "setState: which widgets are built again?" },
    story: { e: "A friend stays for dinner, so you're six, not five. Dad in the kitchen and Tom on the terrace have to know.", c: "On an order page, Count shows the number of pizzas, and Price what they cost. You press +, and 5 becomes 6." },
    task: { e: "Find the best place to call it out: both must know, and as few others as possible should hear it.", c: "Find the best place for setState: both must get the 6, and as few others as possible are built again." },
    press: { e: "Press a room: you call it out there, and it goes into every room behind it.", c: "Press a widget: the number is kept there, and its setState runs." },
    watch: { e: "Which rooms hear it? And in how many of them does somebody need it?", c: "Which widgets are built again? And how many of them look different afterwards?" },
    got: ({ way }) => way === "message" ? { e: "A message goes straight to those who asked for it, so nobody else is disturbed. A call goes on from room to room, whether somebody needs it there or not.", c: "When widgets listen to the number, only they are built again. setState builds everything below it again, whether it needs the number or not." }
      : { e: "A call goes on from room to room, whether somebody needs it there or not. So go in as far as you can before you call, but leave out nobody who needs it. Behind a shut door, it stays quiet.", c: "setState builds a widget and all that's below it again, whether it needs the number or not. So keep the number as low as you can, but high enough for all that need it. A const widget is skipped, with its whole branch." },
    quiz: { q: { e: "A hotel has 500 rooms. One guest wants to hear the time every minute. Where should somebody call it out?", c: "A page has 500 widgets. One of them, a small clock, shows the seconds. In which widget do you keep them?" },
      opts: [{ e: "In the entrance hall, so that nobody can miss it", c: "In the page, so that every widget can use them" }, { e: "In the corridor in front of the guest's room", c: "In the widget right above the clock" }, { e: "In the guest's room", c: "In the clock itself" }], a: 2,
      why: { e: "Nobody else needs the time, so nobody else should hear it. In the entrance hall, it would disturb 500 rooms every minute.", c: "Nothing else shows the seconds, so nothing else has to be built again. In the page, every second would reach all that isn't const." } },
    start: { at: "Page", doors: "open", way: "call" },
    inputs: [
      { k: "way", n: { e: "How they get to know it", c: "How they get the number" }, t: "pick", opts: [["call", { e: "you call it out", c: "setState" }], ["message", { e: "you write to those who asked", c: "they listen (Provider)" }]] },
      { k: "doors", n: { e: "The doors to upstairs and to the living room", c: "Header and Tips" }, t: "pick", opts: [["open", { e: "open", c: "new objects" }], ["shut", { e: "shut", c: "const" }]] },
    ],
    restart: true,
    tries: [
      { n: { e: "Tell only Dad", c: "Keep the number in Count" }, inp: { at: "Count", doors: "open", way: "call" } },
      { n: { e: "Shut two doors first", c: "Make Header and Tips const" }, inp: { at: "Page", doors: "shut", way: "call" } },
    ],
    random(r) { const L = ["Page", "Order", "Order", "Header", "Tips", "Count", "Price", "Logo"]; return { at: L[Math.floor(r() * L.length)], doors: r() < .5 ? "open" : "shut", way: r() < .12 ? "message" : "call" }; },
    hint: { e: "First try the rooms with all the doors open. How far in can you go, so that both still hear you? Then shut the two doors.", c: "First try the widgets without const. Which is the lowest one that's still above both? Then make Header and Tips const." },
    code: CODE,
    run(inp, add) {
      const { at, doors, way } = inp, shut = doors === "shut", post = way === "message", SRC = CODE(inp).split("\n"), ln = t => SRC.findIndex(l => l.includes(t)) + 1, last = SRC.length - 1;
      const BODY = n => [ln("built.append"), ln("if name in"), ...(SHOWS.includes(n) ? [ln("screen[name] =")] : [])], LOOP = [ln("for child"), ln("widget = CONST"), ln("if widget is")];
      const s = { heard: [], cur: "", from: "", door: "", skip: [], num: { Count: 5, Price: 5 }, over: false }, open = way === "call" && !shut, top = at === "Page", wide = way === "call" && (top || at === "Order");
      add([ln("build(\"Page\", 5)"), ...BODY("Count")], s,
        `Dinner for five: Dad makes 5 pizzas, and Tom lays 5 plates. Each line is a door from room to room. ${shut ? "Two of them are shut." : "All of them are open."}`,
        `The page is built for the first time: Count shows a 5, and Price the price of 5 pizzas. ${shut ? "Header and Tips are const, so each of them is made only once." : "Nothing is const."}`);

      const first = () => {
        if (post) return { q: { e: "This time you write a message to Dad and Tom, who have asked you for one. Who notices it besides them?", c: "Count and Price listen to the number. Are Page and Order built again as well, because they lie above?" }, opts: [{ e: "Everybody on the way there", c: "Yes, everything on the way down" }, { e: "Nobody else", c: "No, only the two that listen" }], a: 1,
          why: { e: "A message doesn't go from room to room. It goes straight to the one who asked for it.", c: "Flutter marks the listeners directly. What lies above them isn't touched." } };
        if (!wide) return null;
        if (shut) return { q: { e: `Two doors are shut, and you call it out in ${ROOM[at].the}. In how many rooms is it heard?`, c: `Header and Tips are const, and setState runs in ${at}. How many widgets are built again?` }, opts: top ? ["2", "4", "9"] : ["2", "3", "5"], a: 1,
          why: { e: `In ${top ? "the hall, the corridor" : "the corridor"}, the kitchen and on the terrace. It stops at ${top ? "both shut doors" : "the shut door"}, and ${top ? "what lies behind them" : "what lies behind it"} stays quiet.`, c: `${top ? "Page, Order" : "Order"}, Count and Price. ${top ? "Header and Tips are skipped, and so is all that's" : "Tips is skipped, and so is what's"} below them.`.replace("what's below them", "what's below it") } };
        return { q: { e: `You call it out in ${ROOM[at].the}, and all the doors are open. Who hears it?`, c: `setState runs in ${at}, and nothing is const. Which widgets are built again?` },
          opts: [{ e: "Only Dad and Tom, who need it", c: "Only Count and Price, which need the number" }, top ? { e: "Everybody in the house", c: "Page and everything below it" } : { e: "Everybody along the corridor, and the dog", c: "Order and everything below it" }, top ? { e: "Everybody but the dog, who is outside", c: "Page, Header and Order, but nothing further down" } : { e: "Everybody in the house", c: "The whole tree, from Page down" }], a: 1,
          why: { e: `A call goes into every room behind ${ROOM[at].the}, and on into the rooms behind those. It doesn't ask who needs it.`, c: "Each build method makes new widgets for what's below, and each new widget is built again: all the way down." } };
      };
      const visit = (n, from) => {
        s.cur = n; s.from = from; s.heard.push(n); if (SHOWS.includes(n)) s.num[n] = 6;
        const t = post ? POST[n] : from ? HEARD[n] : CALL[n], pick = v => Array.isArray(v) ? v[shut && v[1] ? 1 : 0] : v;
        add([...(from ? [...LOOP, ln("tree[child] ="), ln("build(child")] : post ? [last - 1, last] : [last]), ...BODY(n)], s, pick(t.e), pick(t.c), from || n === "Price" && post ? null : first());
        for (const k of post ? [] : kids(n)) {
          if (!shut || !LOCK.includes(k)) { visit(k, n); continue; }
          s.cur = ""; s.from = n; s.door = k; s.skip.push(k, ...below(k));
          add([...LOOP, ln("continue")], s, SHUT[k].e, SHUT[k].c, k !== "Tips" ? null : { q: { e: "The door to the living room is shut, but the one from there to the garden is open. Does the dog hear the call?", c: "Tips is const, but Photo below it isn't. Is Photo built again?" }, opts: [{ e: "Yes, because its own door is open", c: "Yes, because it isn't const itself" }, { e: "No, because the call doesn't get that far", c: "No, because nobody makes a new Photo" }], a: 1,
            why: { e: "The call would have to go through the living room first, and it doesn't get in there.", c: "Only the build method of Tips makes a new Photo, and that doesn't run." } });
          s.door = "";
        }
      };
      if (post) for (const n of SHOWS) visit(n, ""); else visit(at, "");

      const old = SHOWS.filter(n => s.num[n] === 5), n = s.heard.length; s.cur = s.from = ""; s.over = true;
      if (old.length) {
        const dad = old.includes("Count"), one = old.length === 1;
        add(null, s, one ? dad ? "Nobody has told Dad. He makes 5 pizzas, and Tom lays 6 plates." : "Nobody has told Tom. He lays 5 plates, and Dad makes 6 pizzas." : "Nobody has told Dad or Tom. There will be 5 pizzas and 5 plates for six people.",
          one ? dad ? "Count hasn't been built again. The page shows 5 pizzas, and the price of 6." : "Price hasn't been built again. The page shows 6 pizzas, and the price of 5." : "Count and Price haven't been built again. Both still show the old number.",
          { q: { e: dad ? one ? "Tom knows it now. How many pizzas does Dad make?" : "How many pizzas does Dad make now?" : "Dad knows it now. How many plates does Tom lay?", c: dad ? one ? "Price works with 6 now. Which number does Count show?" : "Which number does Count show now?" : "Count shows a 6 now. Which number does Price work with?" }, opts: ["5", "6"], a: 0,
            why: { e: `Nobody has told him. ${dad ? "The kitchen" : "The terrace"} ${at === "Header" ? "isn't up there" : `doesn't lie behind ${ROOM[at].the}`}, so he can't hear you.`, c: `${dad ? "Count" : "Price"} doesn't lie below ${at}, so it isn't built again.` } });
        add(null, s, `${one ? "The two numbers don't fit together any more." : `${pn(n, "room")} ${n === 1 ? "has" : "have"} heard it, but not the two that matter.`} You need a place that has both of them behind it. Press another room.`,
          `${one ? "Two widgets show two different numbers." : `${pn(n, "widget")} ${n === 1 ? "was" : "were"} built again, but not the two that need the number.`} Keep the number in a widget that's above both of them: press another one.`);
      } else add(null, s,
        post ? "Your message has only reached the 2 rooms that need it. No door and no corridor made a difference." : n === 9 ? "9 rooms have heard it, but only 2 of them needed it. Where can you call, so that fewer are disturbed? Press a room." : n === 5 ? "5 rooms have heard it: if you go further in, they won't both hear you. But can you leave Grandma and the dog in peace, too? Open <b>Change it</b>." : n === 4 ? "Only 4 rooms have heard it, although you called from the hall. Behind each shut door, a whole part of the house has stayed quiet." : "Only 3 rooms have heard it: the corridor, and the two who need it. Is there a way to disturb nobody else at all? Open <b>Change it</b>.",
        post ? "Only the 2 widgets that need the number were built again. What lies above them made no difference." : n === 9 ? "9 widgets were built again, and only 2 of them look different. Where can you keep the number, so that fewer are built again? Press a widget." : n === 5 ? "5 widgets were built again: Order is the lowest one that's above both Count and Price. But can you leave out Tips and Photo, too? Open <b>Change it</b>." : n === 4 ? "Only 4 widgets were built again, although setState ran at the very top. With each const widget, a whole branch was skipped." : "Only 3 widgets were built again: Order, and the two that need the number. Is there a way to leave out Order, too? Open <b>Change it</b>.",
        open && wide ? { q: { e: `${n} rooms have heard it. In how many of them does somebody need it?`, c: `${n} widgets were built again. How many of them look different now?` }, opts: ["2", top ? "5" : "3", String(n)], a: 0, why: { e: "Only in the kitchen and on the terrace. All the others have looked up for nothing.", c: "Only Count and Price. All the others were built again and look the same as before." } } : null);
      return [s.heard.slice(), { ...s.num }];
    },
    tap: (key, s, inp) => ({ inp: { ...inp, at: key, way: "call" } }),
    draw(s, { inp, code: C }) {
      const shut = inp.doors === "shut", names = Object.keys(ROOM), heard = n => s.heard.includes(n), nodes = [], edges = [], num = s.num;
      for (const n of names) {
        const R = ROOM[n], show = SHOWS.includes(n), inner = kids(n).length > 0, cls = s.cur === n ? "on" : show && s.over ? num[n] === 6 ? "ok" : "bad" : heard(n) ? show ? "ok" : "seen" : s.skip.includes(n) ? "dim" : "";
        nodes.push({ k: n, x: R.x, y: R.y, tap: n, cls, v: C ? n : R.v, pic: C ? R.app : R.pic, sub: C ? show ? `${n === "Price" ? "price of" : "shows"} ${num[n]}` : [shut && LOCK.includes(n) ? "const" : "", heard(n) ? "built" : ""].filter(Boolean).join(", ") : R.sub[heard(n) ? 1 : 0],
          lbl: C ? `Run setState in ${n}` : `Call it out: ${R.v}`, ...(n === "Tips" || !inner && n !== "Photo" ? {} : { lab: "right" }) });
        if (n === "Tips") nodes.push({ k: "low", x: R.x, y: R.y + 61, hide: true });   // the line to the garden starts under the words
        for (const k of kids(n)) edges.push({ k: n + k, a: n === "Tips" ? "low" : n, b: k, v: !C && shut && LOCK.includes(k) ? "shut" : undefined, cls: s.door === k || s.cur === k && s.from === n ? "on" : heard(k) && heard(n) ? "seen" : s.skip.includes(k) ? "dim" : "" });
      }
      const from = s.from || (inp.way === "message" && s.cur ? "Page" : ""), m = s.heard.filter(n => SHOWS.includes(n)).length;
      return [
        { t: "graph", k: "house", h: 336, mw: 460, cap: C ? `built again: ${s.heard.length}${s.over ? `, look different: ${m}` : ""}` : `${inp.way === "message" ? "read" : "heard"} in ${pn(s.heard.length, "room")}${s.over ? `, needed in ${m}` : ""}`, can: C ? "Press a widget: its setState runs" : "Press a room and call it out there", alt: C ? "The widget tree" : "The house: rooms behind rooms, joined by doors", nodes, edges, msgs: from && s.cur ? [{ k: "m" + s.heard.length, a: from, b: s.cur, v: !C ? "six!" : inp.way === "message" ? "6" : "build" }] : [] },
        { t: "list", k: "order", more: true, kind: "plain", cap: C ? "built, in this order" : "Who heard it, in this order", items: s.heard.map(n => ({ k: n, v: C ? n : ROOM[n].v })), empty: C ? "empty" : "nobody yet" },
      ];
    },
    goals: [
      { n: { e: "Call it out so that both of them know it, and only 3 rooms hear you", c: "Run setState so that both get the 6, and only 3 widgets are built again" }, ok: x => x.end && x.inp.way === "call" && both(x.result[1]) && x.result[0].length === 3, by: { inp: { at: "Order", doors: "shut", way: "call" } } },
      { n: { e: "Shut the two doors, and wake the baby all the same", c: "Make Header const, and get Logo built again all the same" }, ok: x => x.end && x.inp.doors === "shut" && x.result[0].includes("Logo"), by: { inp: { at: "Header", doors: "shut", way: "call" } } },
      { n: { e: "Let the two who need it know, and disturb nobody else", c: "Build the two widgets that need the number, and no other" }, ok: x => x.end && both(x.result[1]) && x.result[0].length === 2, by: { inp: { at: "Page", doors: "open", way: "message" } } },
    ],
    think: ["Before you write <code>setState</code>, look down from there: <b>which of the widgets below really show this value?</b>", "The best place is the lowest widget that still reaches everything that shows the value. If only one widget shows it, that's the one. Any lower, and something on the screen stays old.", "If that place is far up, don't hand the value down through ten levels. Let the few widgets that show it listen to it.", "<code>const</code> is one short word, and a whole branch is skipped. It works wherever nothing depends on a value that changes."],
    life: ["One train is late, and the loudspeakers say it in the whole station. Hundreds of people look up, and twenty of them needed it.", "Two people arrange to meet, but they do it in a group chat with 30 members: 28 phones buzz for nothing.", "The blue shoes are back, and the shop writes only to those who have asked for them, not to all its customers."],
    map: [["the rooms, one behind the other", "the widget tree"], ["the place where you call it out", "the widget that keeps the number and runs <code>setState</code>"], ["everybody behind it stops and listens", "<code>build()</code> runs for all the widgets below"], ["the number of pizzas and plates", "<code>Count</code> and <code>Price</code>, the widgets that need the number"], ["a shut door", "<code>const</code>: the same object as last time, so Flutter skips the branch"], ["somebody who still plans for five", "a widget that shows an old value"], ["a message to those who asked for it", "Provider, Riverpod or Bloc: only the widgets that listen are built again"]],
    limit: "Nine builds instead of three do no harm: building a widget is cheap, and the heavy render objects only change where something is really different. It matters with thousands of widgets, or when it happens for every frame. <code>setState</code> doesn't build at once, but for the next frame. And when a listener is built again, so is everything below it that isn't <code>const</code>.",
    py: () => "main()",
  });
})();
// ==== mobile.sd ====
{
// Two people change their own copies of one record without a network: whose change survives when the copies meet? Everyday: two maps in two pockets, and a big one at the camp.
(() => {
  const F = ["NW", "NE", "SW", "SE"], PLACE = { NW: "top left", NE: "top right", SW: "bottom left", SE: "bottom right" }, MAPS = ["big", "you", "alma"], DEV = { you: "phone", alma: "laptop" }, END = 20, co = t => `<code>${t}</code>`, Up = t => t[0].toUpperCase() + t.slice(1);
  const T = t => `${Math.floor(t)}:${String(Math.round(t % 1 * 60)).padStart(2, "0")}`, and = L => L.length < 2 ? L[0] || "" : `${L.slice(0, -1).join(", ")} and ${L[L.length - 1]}`, be = L => L.length === 1 ? "is" : "are", has = L => L.length === 1 ? "has" : "have";
  const FINDS = ["well", "castle", "lake", "pyramid", "barn", "tree", "house", "gate", "ship", "ladder", "bush", "flower", "cave", "bridge"];
  const CODE = ({ rule, watch }) => `server = {"NW": ("", 8), "NE": ("", 8),  # value, time
          "SW": ("tent", 8), "SE": ("", 8)}
${rule === "record" ? `
def newest(record):
    return max(time for value, time in record.values())
` : ""}
class Device:
    def __init__(self, fast):  # hours its clock is fast
        self.fast, self.local, self.outbox = fast, {}, {}

    def edit(self, field, value, now):  # needs no network
        self.local[field] = (value, now + self.fast)
        self.outbox[field] = self.local[field]

    def push(self):  # the newest ${rule === "record" ? "record wins" : "change of each field wins"}
${rule === "record" ? `        if newest(self.local) > newest(server):
            server.update(self.local)` : `        for field, change in self.outbox.items():
            if change[1] > server[field][1]:
                server[field] = change`}

    def sync(self):
        if self.outbox:
            self.push()
            self.outbox = {}
        self.local = dict(server)  # pull

phone, laptop = Device(fast=${watch === "fast" ? 3 : 0}), Device(fast=0)`;

  // ---------- the model: every map holds the numbers of the finds in its squares ----------
  const begin = () => { const m = () => ({ NW: null, NE: null, SW: 0, SE: null }); return { now: 8, finds: [{ v: "tent", by: "", f: "SW", at: 8, t: 8, old: null, over: false }], big: m(), you: m(), alma: m(), list: { you: [], alma: [] }, gone: { big: {}, you: {}, alma: {} }, hot: {}, camp: ["you", "alma"], way: [], used: 0, wrong: false, asked: false }; };
  const stamp = (s, id) => id === null ? 8 : s.finds[id].t, truly = (s, id) => id === null ? 8 : s.finds[id].at, newest = (s, m, by = stamp) => Math.max(...F.map(f => by(s, s[m][f])));
  const onMaps = (s, id) => MAPS.filter(m => F.some(f => s[m][f] === id)).length, lost = s => s.finds.map((x, id) => id).filter(id => id && !s.finds[id].over && !onMaps(s, id)), knew = (s, id, was) => { for (let x = id; x !== null; x = s.finds[x].old) if (x === was) return true; return false; };
  const put = (s, m, f, id) => { const old = s[m][f]; if (old === id) return; s[m][f] = id; if (id === null) s.gone[m][f] = s.finds[old].v; else delete s.gone[m][f]; (s.hot[m] = s.hot[m] || []).push(f); };
  function edit(s, inp, who, f, v) {
    const old = s[who][f], id = s.finds.length, L = s.list[who], k = L.findIndex(x => s.finds[x].f === f); s.hot = {}; s.camp = []; s.way = [];
    if (old !== null) s.finds[old].over = true;
    s.finds.push({ v, by: who, f, at: s.now, t: s.now + (who === "you" && inp.watch === "fast" ? 3 : 0), old, over: false }); put(s, who, f, id); if (k < 0) L.push(id); else L[k] = id;
    return id;
  }
  // what the big map takes over. wrong: the clocks say it the other way round than it was
  function push(s, inp, who) {
    s.hot = {}; s.camp = [who];
    if (inp.rule === "record") {
      const mine = newest(s, who), big = newest(s, "big"), ok = mine > big, wrong = ok !== newest(s, who, truly) > newest(s, "big", truly), miss = ok ? F.filter(f => s.big[f] !== null && !knew(s, s[who][f], s.big[f])).map(f => s.big[f]) : [];
      if (ok) for (const f of F) put(s, "big", f, s[who][f]);
      s.way = [who, "in", ok ? { e: "whole map", c: "whole record" } : { e: "not newer", c: "not newer" }, ok]; return { mine, big, ok, wrong, miss };
    }
    const all = s.list[who].map(id => { const x = s.finds[id], was = s.big[x.f], ok = x.t > stamp(s, was), wrong = was !== null && ok !== x.at > s.finds[was].at; if (ok) put(s, "big", x.f, id); if (wrong) s.wrong = true; return { id, was, ok, wrong }; }), n = all.length, took = all.filter(a => a.ok).length;
    s.way = [who, "in", !took ? { e: "not newer", c: "not newer" } : took < n ? { e: `${took} of ${n}`, c: `${took} of ${n}` } : n > 1 ? { e: `${n} squares`, c: `${n} fields` } : { e: s.finds[all[0].id].v, c: s.finds[all[0].id].f }, took > 0]; return all;
  }
  function pull(s, who) {
    const d = { add: [], swap: [], del: [] }, before = lost(s); s.hot = {}; s.camp = [who]; s.list[who] = []; s.way = [who, "out", { e: "whole map", c: "whole record" }, true];
    for (const f of F) { const a = s[who][f], b = s.big[f]; if (a === b) continue; put(s, who, f, b); (a === null ? d.add : b === null ? d.del : d.swap).push([a, b]); }
    d.lost = lost(s).filter(id => !before.includes(id)); return d;
  }

  // ---------- the sentences ----------
  const own = (s, id, who) => { const x = s.finds[id]; return x.by === "" ? "the tent" : x.by === "you" ? `your ${x.v}` : who === "alma" ? `her ${x.v}` : `Alma's ${x.v}`; }, the = (s, id) => "the " + s.finds[id].v;
  const owns = (s, L, who) => { const w = L.map(id => own(s, id, who)), p = w.map(t => t.split(" ")[0]); return L.length > 1 && p.every(t => t === p[0]) ? `${p[0]} ${and(L.map(id => s.finds[id].v))}` : and(w); };   // "your well and lake"
  function editStep(s, inp, who, f, v, add, lines, demo) {
    const id = edit(s, inp, who, f, v), x = s.finds[id], you = who === "you", fast = x.t !== x.at, d = DEV[who], t = T(s.now), old = x.old, over = s.now >= END;
    let e = `${t}: ${you ? "you find" : "Alma finds"} a ${v} and ${you ? "draw" : "draws"} it ${PLACE[f]} on ${you ? "your" : "her"} map.${old === null ? "" : ` ${you ? "You rub" : "She rubs"} out ${own(s, old, who)} to make room.`} ${over ? "It's getting dark, so that was the last find for today." : fast ? `Your watch says ${T(x.t)}, so you write that down.` : `It's only there until ${you ? "you come" : "she comes"} to the camp.`}`;
    let c = `${t}: ${co("edit()")} writes a ${v} into ${co(f)} on the ${d}${old === null ? "" : `, in place of ${the(s, old)}`}. ${over ? "The day in this example is over now." : fast ? `Its clock is fast, so the change gets the time ${T(x.t)}.` : `Until the next ${co("sync()")}, it's only there.`}`;
    if (demo && you) [e, c] = [`10:00: you find a cave and draw it top left on your map. ${fast ? `Your watch is 3 hours fast, so you write down ${T(x.t)}.` : "You're far from the camp, so it goes on the list of what you still have to hand in."}`, `10:00, no network: ${co("edit()")} writes the cave into the phone's own copy${fast ? `. Its clock is 3 hours fast, so the change gets the time ${T(x.t)}.` : ", and into the outbox. From there, it will be sent later."}`];
    if (demo && !you) [e, c] = ["11:00: Alma finds a bridge and draws it top right on her map. She can't know about your cave, because there's no signal here.", `11:00: the laptop is offline, too. ${co("edit()")} writes a bridge into its own copy, which can't know about the cave: the phone hasn't sent it yet.`];
    add(lines("self.local[field] =", "self.outbox[field] ="), s, e, c);
  }

  function recordText(s, who, r, first) {
    const you = who === "you", d = DEV[who], t = T(s.now), yours = you ? "yours" : "hers", miss = r.miss, a = T(r.mine), b = T(r.big), S = co("push()"), wo = miss.length ? `, without ${owns(s, miss, you ? "you" : "")}` : "", woC = miss.length ? `, without ${and(miss.map(id => the(s, id)))}` : "", quick = ", because your watch is fast";
    const E = `${t}: ${first ? "you're back at the camp. The" : "the"} newest ${r.fast ? "time" : "drawing"} on ${you ? "your" : "Alma's"} map is ${r.fast ? "" : "from "}${a}`, e = `${E}, on the big one ${r.fast ? "" : "from "}${b}`, c = `${t}, ${co(d + ".sync()")}: the newest time in the ${d}'s record is ${a}, on the server ${b}`;
    if (r.ok) return r.wrong ? [`${E}${quick}, and on the big one ${b}. So ${yours} counts as newer, and the big map becomes a copy of it${wo}.`, `${t}: the newest time on the ${d} is ${a}, because its clock is fast, and on the server ${b}. So ${S} replaces the whole record${woC}.`]
      : [`${e}. So the big map becomes a copy of ${yours}${wo}.`, `${c}. So ${S} replaces the whole record${woC}.`];
    if (r.mine === r.big) return [`${t}: ${you ? "you hand in your" : "Alma hands in her"} map. The newest time is ${a} on both${r.wrong ? quick : ""}. So ${yours} ${r.wrong ? "doesn't count as" : "isn't"} newer, and nothing of it is taken over.`, `${t}: the newest time is ${a} on the ${d} and on the server${r.wrong ? ", because the phone's clock is fast. So this record doesn't count as newer" : ". So this record isn't newer"}, and ${S} changes nothing.`];
    return r.wrong ? [`${e}${quick}. So ${yours} counts as older, and nothing of it is taken over.`, `${t}: the newest time in the ${d}'s record is ${a}, but on the server it's ${b}, from a clock that is fast. So ${S} changes nothing.`]
      : [`${e}. So ${yours} is older, and nothing of it is taken over.`, `${c}. So ${S} changes nothing: this record is older.`];
  }
  function fieldText(s, who, all, first) {
    const you = who === "you", d = DEV[who], t = T(s.now), n = all.length, hand = you ? "you hand in only" : "Alma hands in only", her = you ? "your" : "her", sync = `${t}, ${co(d + ".sync()")}`;
    if (n > 1) {
      const yes = all.filter(a => a.ok), no = all.filter(a => !a.ok), bad = all.filter(a => a.wrong), nm = L => and(L.map(a => the(s, a.id))), fs = L => and(L.map(a => co(s.finds[a.id].f))), one = no.length === 1, unseen = yes.filter(a => a.was !== null && !knew(s, a.id, a.was)).map(a => a.was), won = bad.map(a => a.ok ? a.was : a.id);
      return [`${t}: ${hand.replace(" only", "")} the ${n} squares from ${her} list. ${!no.length ? `${n === 2 ? "Both" : "All of them"} ${bad.length ? "say a later time" : "are newer"} than what's there, so they go in.` : !yes.length ? `${n === 2 ? "Neither" : "None of them"} ${bad.length ? "says a later time" : "is newer"} than what's there, so nothing changes.` : `${Up(nm(yes))} ${yes.length === 1 ? "goes" : "go"} in, but ${nm(no)} ${bad.length ? `${one ? "doesn't" : "don't"} say a later time` : `${one ? "isn't" : "aren't"} newer`} than what's there.`}${bad.length ? ` With a right watch, ${owns(s, won, who)} would have won.` : unseen.length ? ` ${Up(owns(s, unseen, who))} ${has(unseen)} to go.` : ""}`,
        `${sync}: ${co("push()")} sends the ${n} fields from the outbox. ${!no.length ? "Their times are later than the server's, so it takes them all." : !yes.length ? "None of their times is later than the server's, so nothing changes." : `The server takes ${fs(yes)}, but in ${fs(no)} the ${one ? "time isn't" : "times aren't"} later than its own.`}${bad.length ? ` With a right clock, ${and(won.map(id => the(s, id)))} would have won.` : ""}`];
    }
    const { id, was, ok, wrong } = all[0], x = s.finds[id], w = was === null ? null : s.finds[was], X = Up(the(s, id)), W = was === null ? "" : own(s, was, who), fc = co(x.f), eq = w && w.t === x.t, from = y => y.t === y.at ? ` from ${T(y.t)}` : "", place = w && `On the big map, ${W}${from(w) || `, which says ${T(w.t)},`} is in that square.`;
    if (!w) return [first ? `12:00: you're back at the camp, and you hand in only what's on your list: the ${x.v}. That square of the big map is still empty, so it goes in.` : `${t}: ${hand} what's on ${her} list: the ${x.v}. That square of the big map is still empty, so it goes in.`, `${sync}: ${co("push()")} sends only ${fc}. Its time is ${T(x.t)}, the server's is 8:00, so the server takes it.`];
    if (ok) return [wrong ? `${t}: ${hand} the ${x.v}. It says ${T(x.t)}, because your watch is fast. So it takes the place of ${W}, although that was drawn later.` : `${t}: ${hand} the ${x.v}. ${place} ${X} is newer, so it takes its place.`,
      `${sync}: ${co("push()")} sends only ${fc}, with the time ${T(x.t)}. The server has ${T(w.t)} there, so it takes the ${x.v}${wrong ? ". But that clock is fast: in truth, the other change came later." : ` in place of ${the(s, was)}.`}`];
    return [eq ? `${t}: ${hand} the ${x.v}. It says ${T(x.t)}, but so does ${W} in that square. So the ${x.v} doesn't count as newer, and it isn't taken over.` : wrong ? `${t}: ${hand} the ${x.v}. But ${W} in that square says ${T(w.t)}, because your watch is fast. So the ${x.v} counts as older, although it was drawn later.` : `${t}: ${hand} the ${x.v}. ${place} ${X}${from(x)} isn't newer, so it isn't taken over.`,
      `${sync}: ${co("push()")} sends only ${fc}, with the time ${T(x.t)}. The server has ${T(w.t)} there${eq ? ", too" : ""}, so it keeps ${the(s, was)}${wrong ? ". But that time comes from a clock that is fast." : "."}`];
  }
  function pullText(s, who, d, only) {
    const you = who === "you", me = you ? "you" : "her", dv = DEV[who], t = T(s.now), O = L => owns(s, L, who), Q = L => and(L.map(id => the(s, id))), add = d.add.map(a => a[1]), del = d.del.map(a => a[0]), nu = d.swap.map(a => a[1]), old = d.swap.map(a => a[0]), join = L => L.length < 3 ? L.join(", and ") : `${L[0]}, ${L[1]}, and ${L[2]}`;
    const E = [], C = []; if (add.length) { E.push(`${O(add)} ${be(add)} new for ${me}`); C.push(`${Q(add)} ${be(add)} new there`); } if (nu.length) { E.push(`${O(nu)} ${has(nu)} taken the place of ${O(old)}`); C.push(`${Q(nu)} ${has(nu)} replaced ${Q(old)}`); } if (del.length) { E.push(`${O(del)} ${be(del)} gone from ${you ? "your" : "her"} map`); C.push(`${Q(del)} ${be(del)} gone`); }
    const L = d.lost, over = s.now >= END, many = add.length + nu.length + del.length; if (many > 2 && add.length < many) { E.splice(0, 9, `${many} squares on ${you ? "your" : "her"} map look different`); C.splice(0, 9, `${many} fields are different`); }
    return [`${only ? `${t}: ${you ? "you've" : "Alma has"} nothing to hand in, so ${you ? "you only copy" : "she only copies"}` : `Then ${you ? "you copy" : "Alma copies"} the big map`}. ${E.length ? Up(join(E)) + "." : `There's nothing new on ${only ? "the big map" : "it"} for ${me}.`}${L.length ? ` Now ${Q(L)} ${be(L)} on no map any more.` : over ? " It's getting dark, so that's all for today." : ""}`,
      `${only ? `${t}: the ${dv}'s outbox is empty, so ${co("sync()")} only pulls` : `Then the ${dv} empties its outbox and pulls the whole record`}. ${C.length ? Up(join(C)) + "." : "Nothing in it is new."}${L.length ? ` Now no copy has ${Q(L).replace(" and ", " or ")} any more.` : over ? " The day in this example is over now." : ""}`];
  }

  // one of you comes to the camp: hand in, then copy. say: other sentences and a question, for the demonstration
  function visit(s, inp, who, add, lines, say = {}) {
    const rec = inp.rule === "record", some = s.list[who].length > 0, you = who === "you";
    if (some) {
      const r = push(s, inp, who); let q = say.q || null, L;
      if (rec) { r.fast = inp.watch === "fast"; L = ["if self.outbox", "self.push()", "if newest", ...(r.ok ? ["server.update"] : [])]; }
      else {
        L = ["if self.outbox", "self.push()", ...r.flatMap(a => ["for field, change", "if change[1]", ...(a.ok ? ["server[field] ="] : [])])];
        const a = r[0], x = s.finds[a.id], w = a.was === null ? null : s.finds[a.was];
        if (r.length === 1 && w && w.by && w.by !== who && w.t !== x.t && !knew(s, a.id, a.was) && !s.asked) {   // both have drawn in this square, and neither could know
          s.asked = true; const mine = y => ({ e: `${y.by === "you" ? "Your" : "Alma's"} ${y.v}, which says ${T(y.t)}`, c: `The ${y.v} from the ${DEV[y.by]}, with the time ${T(y.t)}` }), both = [mine(x), mine(w)].sort((p, q) => p.e < q.e ? 1 : -1);
          q = { q: { e: `You've both drawn something ${PLACE[x.f]}. Which drawing is on the big map after ${you ? "you have" : "Alma has"} handed hers in?`.replace("you have handed hers", "you've handed yours"), c: `Both devices have changed ${co(x.f)} without knowing of each other. Which value is on the server after this ${co("sync()")}?` }, opts: [...both, { e: "Both of them", c: "Both of them" }], a: both.findIndex(o => o.e === mine(a.ok ? x : w).e),
            why: { e: a.wrong ? "The later time counts, and your watch is fast. So your drawing wins, although Alma drew hers later." : "There's room for only one drawing in a square, and the later time counts.", c: a.wrong ? "The later time counts, and the phone's clock is fast. So its change wins, although the laptop's was made later." : "A field has only one value, and the change with the later time counts." } };
        }
      }
      const t = say.push || (rec ? recordText : fieldText)(s, who, r, say.first); add(lines(...L), s, t[0], t[1], q);
    }
    const d = pull(s, who), t = say.pull || pullText(s, who, d, !some);
    add(some ? lines("self.outbox = {}", "self.local = dict") : lines("if self.outbox", "self.local = dict"), s, t[0], t[1], say.q2 || null);
  }

  const SCRIPT = [["edit", "you", "NW", "cave", 10], ["edit", "alma", "NE", "bridge", 11], ["go", "you", 12], ["go", "alma", 13], ["go", "you", 14]];
  const next = s => { const used = MAPS.flatMap(m => F.map(f => s[m][f])).filter(id => id !== null).map(id => s.finds[id].v); while (used.includes(FINDS[s.used % FINDS.length])) s.used++; return FINDS[s.used++ % FINDS.length]; };
  const linesOf = inp => { const src = CODE(inp).split("\n"); return (...L) => L.map(t => src.findIndex(l => l.includes(t)) + 1); };
  const rows = s => MAPS.map(m => Object.fromEntries(F.map(f => [f, s[m][f] === null ? ["", 8] : [s.finds[s[m][f]].v, s.finds[s[m][f]].t]])));

  PLAY({
    id: "mobile.sd",
    name: { e: "You drew the cave on the map. Why has it vanished?", c: "Two devices offline: whose change survives?" },
    story: { e: "You and Alma explore an island without a signal. Each of you has a small map to draw on. A big one hangs at the camp.", c: "A map app also works without a network, on your phone and on your laptop. The map is one record with four fields." },
    task: { e: "Find a way to hand in your maps so that no drawing gets lost.", c: "Find a way to sync both devices so that no change gets lost." },
    press: { e: "Press a square on one of the two small maps: something new is drawn there.", c: "Press a field on the phone or on the laptop: a new value is written there." },
    watch: { e: "What does each of you hand in at the camp? And does anybody notice when a drawing is gone?", c: "What does each device send? And does anybody get an error when a change is gone?" },
    got: ({ rule, watch }) => rule === "record" ? watch === "fast" ? { e: "The map with the newest time counts as a whole. Your watch was fast, so your older cave won, and Alma's bridge is gone without a warning. If each square counts on its own, both drawings can stay.", c: "The record with the newest time wins as a whole. The phone's clock was fast, so the older change won, and the newer one is gone without an error. If each field counts on its own, both changes can stay." }
      : { e: "The newest map counts as a whole, with its empty squares, too. So it wipes out what somebody else has drawn, and nobody gets a warning. If each square counts on its own, both drawings can stay.", c: "The newest record wins as a whole, with the fields that nobody touched, too. So it wipes out a change from another device, without an error. If each field counts on its own, both changes can stay." }
      : { e: "Each square counts on its own, so drawings in different squares don't get in each other's way. The same square still needs a rule. If that's the time, a wrong watch can make the older drawing win.", c: "Each field counts on its own, so changes to different fields don't get in each other's way. The same field still needs a rule. If that's the time, a wrong clock can make the older change win." },
    quiz: { q: { e: "Two copies of a class list. One gets a new phone number at 9:00, the other a new address at 10:00. Then the newer list replaces the older one. What's left?", c: "A contact is on two devices. One changes the phone number at 9:00, the other the address at 10:00. The newest record wins. What's left on the server?" },
      opts: ["Both changes", "Only the new address", "Only the new phone number"], a: 1,
      why: { e: "The newer list has the new address, but still the old phone number. All of it counts, so the old number comes back.", c: "The newer record has the new address, but still the old phone number. All of it counts, so the old number comes back." } },
    start: { rule: "record", watch: "right" },
    inputs: [
      { k: "rule", n: { e: "What counts at the camp", c: "What the server compares" }, t: "pick", opts: [["record", { e: "the newest map", c: "whole records" }], ["field", { e: "each square on its own", c: "each field on its own" }]] },
      { k: "watch", n: { e: "Your watch", c: "The phone's clock" }, t: "pick", opts: [["right", { e: "is right", c: "is right" }], ["fast", { e: "is 3 hours fast", c: "is 3 hours fast" }]] },
    ],
    restart: true,
    tries: [
      { n: { e: "Each square on its own", c: "Each field on its own" }, inp: { rule: "field", watch: "right" } },
      { n: { e: "Your watch is fast", c: "The phone's clock is fast" }, inp: { rule: "record", watch: "fast" } },
    ],
    random: r => ({ rule: r() < .5 ? "record" : "field", watch: r() < .5 ? "right" : "fast" }),
    hint: { e: "First make only your watch fast: which drawing is missing now? Then let each square count on its own, and compare.", c: "First make only the phone's clock fast: which change is missing now? Then let each field count on its own, and compare." },
    code: CODE,
    run(inp, add) {
      const s = begin(), lines = linesOf(inp), rec = inp.rule === "record", fast = inp.watch === "fast";
      s.way = ["", "out", { e: "whole map", c: "whole record" }, true];
      add(lines("if self.outbox", "self.local = dict"), s, "8:00: you and Alma copy the big map at the camp. So far, only your tent is on it. Then each of you goes a different way.", `8:00: both devices run ${co("sync()")}. Their outboxes are empty, so they only pull: each one gets a copy of the whole record.`);
      const Q1 = { q: { e: "13:00: Alma comes to the camp and hands in her map. What is on the big map after that?", c: `13:00: the laptop runs ${co("sync()")}. What is in the server's record after that?` }, opts: ["The tent, the cave and the bridge", "The tent and the bridge", "The tent and the cave"], a: rec ? fast ? 2 : 1 : 0,
        why: !rec ? { e: "Alma hands in only her bridge, and each square counts on its own. Nobody touches the square with your cave.", c: `The laptop sends only ${co("NE")}, and each field is compared on its own. Nothing touches ${co("NW")}.` }
          : fast ? { e: "Your watch is fast, so the big map says 13:00, and Alma's only 11:00. Hers counts as older, although she drew after you.", c: "The phone's clock is fast, so the server's record says 13:00, and the laptop's only 11:00. It counts as older, although the bridge came later." }
            : { e: "The newest drawing is on Alma's map, so it replaces the big one. The square top left is empty on hers, so now it's empty on the big map, too.", c: `The laptop's record has the latest time, so it replaces the server's. Its ${co("NW")} is empty, so now it's empty on the server, too.` } };
      const off = `It disappears${fast ? "" : ", too"}`, STAY = [{ e: "It stays, because it was drawn there", c: "It stays, because it was written there" }, { e: off, c: off }, { e: "It stays, and you two get a warning", c: `It stays, and ${co("sync()")} reports an error`.replace(/<\/?code>/g, "") }];
      const say = [null, null, { first: true, pull: ["Then you copy the big map. Nobody else has been here since 8:00, so there's nothing new for you.", "Then the phone empties its outbox and pulls the whole record. No other device has sent anything, so nothing in it is new."] },
        rec ? fast ? { q: Q1, pull: ["Then she copies the big map. Your cave is new for her, but her own bridge is gone, and nobody tells her why.", "Then the laptop pulls the whole record. The cave is new there, but its own bridge is gone, and there's no error."], q2: { q: { e: "Now Alma copies the big map. What happens to the bridge on her own map?", c: "Now the laptop pulls the record. What happens to the bridge in its own copy?" }, opts: STAY, a: 1, why: { e: "The big map has no bridge, and she copies it as it is. The rule doesn't ask what was on her own map before.", c: "The server has no bridge, and the laptop takes over the record as it is. Nothing compares the two, so there's no error." } } }
          : { q: Q1, pull: ["Then she copies the big map. It looks exactly like her own, so she can't see that something is missing.", "Then the laptop pulls the whole record. It's the same as its own, so nothing there shows that something is missing."] }
          : { q: Q1, push: ["13:00: Alma hands in only what's on her list: the bridge. That square is still empty, so it goes in, and your cave stays where it is.", `13:00, ${co("laptop.sync()")}: ${co("push()")} sends only ${co("NE")}. Its time is 11:00, the server's is 8:00, so the server takes it. ${co("NW")} stays as it is.`], pull: ["Then she copies the big map, so now she has your cave as well.", "Then the laptop pulls the whole record, so now it has the cave as well."] },
        !rec ? { pull: ["14:00: you've nothing to hand in, so you only copy. Now you have the bridge as well, and all three maps are the same.", `14:00: the phone's outbox is empty, so ${co("sync()")} only pulls. Now it has the bridge as well, and all three copies are the same.`], q2: { q: { e: "14:00: you pass the camp again, with nothing new to hand in. Is it worth stopping there?", c: `14:00: the phone is online again, with an empty outbox. Does ${co("sync()")} still do anything useful?` }, opts: [{ e: "No, the bridge gets onto your map by itself", c: "No, the bridge gets onto the phone by itself" }, { e: "No, because you have nothing to hand in", c: "No, because there's nothing to send" }, { e: "Yes, because you can copy the bridge", c: "Yes, because it pulls the bridge" }], a: 2, why: { e: "Handing in is only one half. Alma's bridge has been on the big map since 13:00, but it only gets onto yours when you copy.", c: `Pushing is only one half of ${co("sync()")}. The server has had the bridge since 13:00, but the phone only gets it when it pulls.` } } }
          : fast ? { pull: ["14:00: you've nothing to hand in, so you only copy. There's nothing new on the big map: you never hear about Alma's bridge.", `14:00: the phone's outbox is empty, so ${co("sync()")} only pulls. Nothing is new: the phone never learns about the bridge.`] }
            : { pull: ["14:00: you've nothing to hand in, so you only copy. Now the cave is gone from your own map, too: it's on no map any more.", `14:00: the phone's outbox is empty, so ${co("sync()")} only pulls. Now the cave is gone from the phone, too: no copy has it any more.`], q2: { q: { e: "14:00: you pass the camp again, with nothing new to hand in. What happens to the cave on your own map?", c: "14:00: the phone syncs again, with an empty outbox. What happens to the cave in its own copy?" }, opts: STAY, a: 1, why: { e: "You copy the big map as it is, and there's no cave on it any more. It isn't on your list either: you handed it in at 12:00.", c: "The phone takes over the server's record as it is, and there's no cave in it any more. The outbox is empty: the cave was sent at 12:00." } } } ];
      SCRIPT.forEach(([k, who, ...a], i) => { if (k === "edit") { s.now = a[2]; editStep(s, inp, who, a[0], a[1], add, lines, true); } else { s.now = a[0]; visit(s, inp, who, add, lines, say[i]); } });
      s.hot = {}; s.way = []; s.camp = [];
      add(null, s, rec ? fast ? "The bridge is lost, although Alma drew it after your cave: the map with the wrong time has won. Would a better rule help? Open <b>Change it</b>." : "The cave is lost, and nobody got a warning. And yet there was room for both drawings: is there a better rule? Open <b>Change it</b>."
        : fast ? "Nothing is lost: you two drew in different squares, so your wrong watch did no harm. When would it? Draw on the small maps, and hand them in." : "Nothing is lost, and all three maps are the same. Now it's your turn: draw on the small maps, and hand them in. Can a drawing still get lost?",
      rec ? fast ? "The bridge is lost, although it was added after the cave: the record with the wrong time has won. Would a better rule help? Open <b>Change it</b>." : "The cave is lost, without an error anywhere. And yet the two changes were in different fields: is there a better rule? Open <b>Change it</b>."
        : fast ? "Nothing is lost: the two changes were in different fields, so the wrong clock did no harm. When would it? Write into the fields, and sync the devices." : "Nothing is lost, and all three copies are the same. Now it's your turn: write into the fields, and sync the devices. Can a change still get lost?");
      return rows(s);
    },
    acts: s => [{ k: "go:you", n: { e: "You hand in", c: "phone.sync()" }, ic: "sync", off: s.now >= END }, { k: "go:alma", n: { e: "Alma hands in", c: "laptop.sync()" }, ic: "sync", off: s.now >= END }],
    tap: key => ({ act: key }),
    act(s, key, add, inp) {
      const [a, b] = key.split(":"), lines = linesOf(inp); if (s.now >= END) return; s.now += .25;
      if (a === "go") visit(s, inp, b, add, lines); else editStep(s, inp, a, b, next(s), add, lines);
    },
    draw(s, { inp, code: C }) {
      const rec = inp.rule === "record", fast = inp.watch === "fast", Z = 60, X = { big: 113, you: 3, alma: 223 }, Y = { big: 34, you: 206, alma: 206 }, sh = [], box = [], name = C ? { big: "server", you: "phone", alma: "laptop" } : { big: "big map at the camp", you: "your map", alma: "Alma's map" };
      for (const m of MAPS) {
        const mid = X[m] + Z;
        F.forEach((f, i) => {
          const x = X[m] + i % 2 * Z, y = Y[m] + (i > 1 ? Z : 0), cx = x + Z / 2, cy = y + Z / 2, id = s[m][f], gone = s.gone[m][f], hot = (s.hot[m] || []).includes(f), wait = m !== "big" && id !== null && s.list[m].includes(id);
          box.push({ s: "poly", k: m + f, pts: [[x, y], [x + Z, y], [x + Z, y + Z], [x, y + Z]], cls: gone ? "bad" : hot ? "on" : wait ? "wait" : "", ...(m === "big" || s.now >= END ? {} : { tap: `${m}:${f}`, lbl: C ? `Write into ${f} on the ${name[m]}` : `Draw something new ${PLACE[f]} on ${name[m]}` }) });
          if (gone) sh.push({ s: "text", x: cx, y: cy - 9, v: gone }, { s: "text", x: cx, y: cy + 8, v: "gone" });
          else if (id !== null) sh.push({ s: "pic", pic: s.finds[id].v, x: cx, y: cy - (rec ? 9 : 16), r: rec ? 36 : 26 }, { s: "text", x: cx, y: cy + (rec ? 19 : 5), v: s.finds[id].v });
          if (!rec && (id !== null || C && !gone)) sh.push({ s: "text", x: cx, y: cy + 20, v: T(stamp(s, id)), cls: id === null ? "dim" : "" });
        });
        sh.push({ s: "text", x: mid, y: Y[m] - (rec ? 26 : 11), v: name[m] }); if (rec) sh.push({ s: "text", x: mid, y: Y[m] - 11, v: `newest: ${T(newest(s, m))}` });
        if (m === "big") continue;
        const L = s.list[m], at = s.camp.includes(m), left = m === "you", py = at && !C ? 74 : 140, side = d => left ? d : 346 - d;
        sh.push({ s: "text", x: mid, y: 337, v: C ? `outbox: ${!L.length ? "empty" : L.length > 2 ? L.length + " fields" : L.map(id => s.finds[id].f).join(", ")}` : !L.length ? "nothing to hand in" : `to hand in: ${L.length > 1 ? L.length : s.finds[L[0]].v}` });
        sh.push({ s: "pic", k: m, pic: C ? name[m] : left ? "person" : "woman", x: side(38), y: py, r: 40 }, { s: "text", k: m + "n", x: side(C ? 86 : 78), y: py, v: C ? at ? "online" : "offline" : left ? "you" : "Alma" });
        if (left && fast) sh.push({ s: "text", k: "clock", x: 50, y: py - 32, v: `${C ? "clock" : "watch"}: ${T(s.now + 3)}` });
      }
      const [who, dir, what, ok] = s.way;
      if (dir) {
        for (const m of who === "" ? ["you", "alma"] : [who]) { const p = m === "you" ? [[127, 258], [151, 160]] : [[219, 258], [195, 160]]; if (dir === "out") p.reverse(); sh.push({ s: "arrow", a: p[0], b: p[1], cls: ok ? "on" : "bad" }); }
        sh.push({ s: "text", x: 173, y: 276, v: C ? dir === "in" ? "push" : "pull" : dir === "in" ? "hand in" : "copy" }, { s: "text", x: 173, y: 292, v: C ? what.c : what.e });
      }
      const L = lost(s), where = id => { const n = onMaps(s, id); return n ? `on ${n} of 3` : s.finds[id].over ? "replaced" : "lost"; };
      return [
        { t: "scene", k: "maps", cap: `${T(s.now)}, lost so far: ${!L.length ? "nothing" : L.length > 2 ? L.length + (C ? " changes" : " drawings") : L.map(id => s.finds[id].v).join(", ")}`, h: 360, mw: 440, down: true, x: [0, 346], y: [0, 346], can: C ? "Press a field on the phone or the laptop" : "Press a square on a small map to draw", shapes: [...box.filter(b => !b.cls), ...box.filter(b => b.cls), ...sh], alt: C ? "The record on the server, on the phone and on the laptop" : "The big map at the camp, your map and Alma's map" },
        { t: "table", k: "finds", more: true, cap: C ? "All the changes" : "All the drawings", cols: C ? ["value", "true time", "its time", "copies"] : ["what", "drawn at", "it says", "maps"], rows: s.finds.map((x, id) => ({ k: "f" + id, cells: [x.v, T(x.at), T(x.t), where(id)], cls: where(id) === "lost" ? "bad" : "" })).slice(1).slice(-8) },
      ];
    },
    goals: [
      { n: { e: "Get a new drawing by each of you onto all three maps, although the newest map counts as a whole", c: "Get a new change from each device into all three copies, although whole records are compared" }, ok: x => x.end && x.inp.rule === "record" && ["you", "alma"].every(w => x.s.finds.some((y, id) => y.by === w && y.at > 14 && onMaps(x.s, id) === 3)), by: { inp: { rule: "record", watch: "right" }, acts: ["you:SE", "go:you", "go:alma", "alma:NW", "go:alma", "go:you"] } },
      { n: { e: "Lose a drawing, although each square counts on its own", c: "Lose a change, although each field is compared on its own" }, ok: x => x.end && x.inp.rule === "field" && lost(x.s).length > 0, by: { inp: { rule: "field", watch: "right" }, acts: ["you:SE", "alma:SE", "go:you", "go:alma", "go:you"] } },
      { n: { e: "Let an older drawing beat a newer one, although each square counts on its own", c: "Let an older change beat a newer one, although each field is compared on its own" }, ok: x => x.inp.rule === "field" && x.s.wrong, by: { inp: { rule: "field", watch: "fast" }, acts: ["you:SE", "alma:SE", "go:you", "go:alma"] } },
    ],
    think: ["Ask about every rule for conflicts: <b>what gets lost, and who finds out?</b> Last-writer-wins drops a change without a word.", "The smaller the pieces you compare, the less often two people change the same one. But keep together what belongs together, such as a street and its postcode.", "A device's clock can be wrong. Better: the server numbers its versions, and each change says which one it started from. Then the server sees when a copy was out of date.", "Sometimes last-writer-wins is all you need: for the volume or the dark mode, nobody misses the older choice."],
    life: ["Two people each fill in half of a form, and each has a copy of their own. If the office keeps only the one that comes in last, half of the answers are missing.", "You play on two devices without a network. Later, some games ask you which of the two saves you want to keep: better to ask than to guess.", "In a shared online document, two people can write at the same time. That works because small changes are sent, not the whole page."],
    map: [["the map in your pocket", "the local database: the app reads and writes here first"], ["the list of what you still have to hand in", "the outbox"], ["the big map at the camp", "the record on the server"], ["a square", "a field of the record"], ["hand in, then copy", "<code>sync()</code>: push, then pull"], ["the newest map counts", "last-writer-wins for whole records"], ["each square counts on its own", "last-writer-wins for each field"], ["your watch is fast", "a device's clock is wrong, so its changes look newer than they are"]],
    limit: "There's only one record here, and every message arrives. A real app gives each change an ID of its own, so that sending it twice does no harm, and it asks only for what is new since the last time. Deleted things need a mark of their own, or nobody can tell \"deleted\" from \"never seen\". The times and the three hours are invented.",
    py(inp, acts) {
      const s = begin(), L = ["phone.sync(); laptop.sync()"], quiet = () => {}, lines = linesOf(inp), go = who => { visit(s, inp, who, quiet, lines); L.push(`${DEV[who]}.sync()`); }, ed = (who, f, v) => { edit(s, inp, who, f, v); L.push(`${DEV[who]}.edit("${f}", "${v}", ${s.now})`); };
      for (const [k, who, ...a] of SCRIPT) if (k === "edit") { s.now = a[2]; ed(who, a[0], a[1]); } else { s.now = a[0]; go(who); }
      for (const key of acts) { const [a, b] = key.split(":"); s.now += .25; if (a === "go") go(b); else ed(a, b, next(s)); }
      return L.join("\n") + "\nRESULT = [server, phone.local, laptop.local]";
    },
    out: R => rows(R.steps[R.steps.length - 1].s),
  });
})();
}
// ==== mobile.android ====
{
// What is still there when the phone is turned, and what when Android closes the app: three places to keep something. Everyday: a street artist with one board, a notebook and the guard's hut.
(() => {
  const co = t => `<code>${t}</code>`, times = n => n === 1 ? "once" : n === 2 ? "twice" : `${["", "", "", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][n] || n} times`;
  // artists come and go. Each one is a process of the same app: they all draw equally well, but a new one knows nothing
  const WHO = [["Mila", "woman", "she", "her", "her"], ["Oskar", "man", "he", "him", "his"], ["Lin", "woman", "she", "her", "her"], ["Amir", "man", "he", "him", "his"], ["Rosa", "woman", "she", "her", "her"], ["Jon", "man", "he", "him", "his"]];
  const who = s => WHO[(s.n - 1) % 6], up1 = t => t[0].toUpperCase() + t.slice(1), NEXT = { board: "book", book: "hut", hut: "board" };
  // the places by their names in the code. The hut stands for two things: a slip is the saved state, a drawing is a row in a database
  const KEPT = { wish: { board: "remember", book: "view model", hut: "saved state" }, castle: { board: "remember", book: "view model", hut: "database" } };
  const WISH = "\"With a dog, please!\"", START = { wish: "board", castle: "book" };
  // is it still noted, after the board was wiped (turn) or after another artist has come (long)?
  const lives = (place, what) => what === "turn" ? place !== "board" : place === "hut";
  const note = (s, inp, k) => { if (inp[k] !== "board" && !s[inp[k]].includes(k)) s[inp[k]].push(k); };

  function first(s, inp, add) {
    const { wish: W, castle: C } = inp, kw = co(KEPT.wish[W]), kc = co(KEPT.castle[C]);
    add([6, 7, 8], s, "Mila has drawn you with chalk. She draws one person after another, so she keeps nothing in her head: what isn't noted anywhere is gone as soon as the board is wiped.",
      `The app opens with an empty screen. It can keep things in three places: in the activity with ${co("remember")}, in the ${co("view model")}, or outside the app.`);
    s.said = 1; s.see.wish = true; s.hot = "wish"; note(s, inp, "wish");
    add([9, 12, 13, 14, 15], s, `You say: ${WISH} ${W === "board" ? "Mila draws it at once, but she doesn't note it anywhere. So your wish is only on the board." : W === "book" ? "Mila writes that in her notebook, and then she draws it." : "Mila writes that on a slip and leaves it in the guard's hut, for whoever draws you next. Then she draws it."}`,
      `The user types a message. ${W === "board" ? `The text field holds it with ${kw}, so this draft exists only in this activity.` : W === "book" ? `It goes into the ${kw}, and the text field shows what's in there.` : `It goes into the ${kw}, for example with ${co("rememberSaveable")}: when the user leaves, Android keeps a copy of that outside the app.`}`);
    s.walks = 1; s.see.castle = true; s.hot = "castle"; note(s, inp, "castle");
    add([16, 17, 18, 19], s, `The castle stands on a hill outside the town, so Mila has to walk up there. ${C === "board" ? "She draws it straight onto the board, and nowhere else." : C === "book" ? "She draws it in her notebook, and then copies it onto the board." : "She draws it on a sheet of paper, copies it onto the board and leaves the sheet in the guard's hut."}`,
      `The messages are on a server, so the app has to ask for them: that's the first request. ${C === "board" ? `The screen holds them with ${kc}${W === "board" ? " too" : ""}.` : C === "book" ? `The ${kc} keeps them, and the screen shows them from there.` : `The app writes them into a ${kc} on the phone, and the screen shows them from there.`}`);
  }

  // somebody draws the picture again, only from what is noted. What is missing then has to be said or fetched again
  function redraw(s, inp, add, what) {
    const { wish: W, castle: C } = inp, w = lives(W, what), c = lives(C, what), [A, , she, her, hers] = who(s), turn = what === "turn", dr = co("draft"), me = co("messages");
    const once = (k, q) => s.asked[k] ? null : (s.asked[k] = 1, q);
    const Q = {
      q: turn ? { e: `The board is empty. What can ${A} draw now, without asking you and without a walk?`, c: "The new activity opens. What can it show, without typing and without a request?" }
        : { e: `You come back, and the guard calls another artist: ${A}. What can ${she} draw, without asking you and without a walk?`, c: "The user comes back, and Android starts the app again. What can it show, without typing and without a request?" },
      opts: [{ e: "You, the dog and the castle", c: "The draft and the messages" }, { e: "You and the castle", c: "Only the messages" }, { e: "You and the dog", c: "Only the draft" }, { e: "Only you", c: "Neither of them" }], a: w && c ? 0 : c ? 1 : w ? 2 : 3,
      why: turn ? {
        e: w && c ? "The board only shows them. Both are noted somewhere else, and nothing is wiped there." : w ? "Your wish is noted. But the castle was on the board and nowhere else, so it was wiped too." : c ? "The castle is noted. But the dog was on the board and nowhere else, so nothing says that it was ever there." : "Both were on the board and nowhere else. So nothing says that they were ever there.",
        c: w && c ? `Only ${co("remember")} belongs to the old activity. Both are kept somewhere else, and that stays.` : w ? `The draft is in the ${co(KEPT.wish[W])}, and that stays. The messages were held with ${co("remember")}, so they went with the old activity.` : c ? `The messages are in the ${co(KEPT.castle[C])}, and that stays. The draft was held with ${co("remember")}, so it went with the old activity.` : `Both were held with ${co("remember")}. That belongs to the old activity, and the new one doesn't get it.`,
      } : {
        e: w && c ? "The notebook has gone home, but nobody needs it now: the guard's hut has both." : w ? `Your slip is in the guard's hut. The castle was ${C === "book" ? "in the notebook, and that has gone home" : "only on the board, and that was wiped"}.` : c ? `The castle is in the guard's hut. Your wish was ${W === "book" ? "in the notebook, and that has gone home" : "only on the board, and that was wiped"}.` : W === C ? W === "board" ? "Both were only on the board, and that was wiped once more." : "The notebook helped when the board was turned. But now it has gone home with its owner." : `The ${W === "book" ? "dog" : "castle"} was in the notebook, and that has gone home. The ${W === "book" ? "castle" : "dog"} was only on the board.`,
        c: w && c ? "The process is gone, with everything in its memory. But both are kept outside of it." : w ? `Android has kept the saved state. The messages were in the ${C === "book" ? co("view model") : "activity"}, and so in the memory of the old process.` : c ? `The database is a file on the phone. The draft was in the ${W === "book" ? co("view model") : "activity"}, and so in the memory of the old process.` : W === C ? W === "board" ? `Both were held with ${co("remember")}, and the activity has ended with its process.` : `On a rotation, Android hands the ${co("view model")} on to the new activity. But it lives in the memory of the process, and this time the process has ended.` : `The ${co("view model")} survives a rotation, but not the end of its process. And the ${W === "book" ? "messages were" : "draft was"} only held with ${co("remember")}.`,
      } };
    s.see = { you: true, wish: w, castle: c }; s.miss = { wish: !w, castle: !c }; s.hot = "notes"; s.here = true;
    const looks = W === "book" ? C === "book" ? `in ${hers} notebook` : `in ${hers} notebook and at the drawing in the guard's hut` : C === "book" ? `at your slip in the guard's hut and in ${hers} notebook` : "at your slip and at the drawing in the guard's hut";
    add(turn ? [23, 12, 13] : [28, 12, 13], s,
      turn ? w && c ? `${A} looks ${looks}, and draws it all again. You don't have to say anything, and nobody has to go up to the castle.` : w ? `${A} draws you again, and the dog, because that's ${W === "book" ? `in ${hers} notebook` : "on your slip in the guard's hut"}. But the castle is missing: it was only on the board.`
        : c ? `${A} draws you again, and the castle, because ${C === "book" ? `that's in ${hers} notebook` : "there's a drawing of it in the guard's hut"}. But the dog is missing: it was only on the board, and nothing tells ${her} about it.` : `${A} can only draw you again. The dog and the castle were on the board and nowhere else.`
        : `You come back, and the guard calls another artist: ${A}, with a new, empty notebook. ${w && c ? `But the guard gives ${her} your slip and the drawing of the castle, so ${she} draws it all again.` : w ? `The guard gives ${her} your slip, so ${she} draws you and the dog. But what does the castle look like?` : c ? `The guard gives ${her} the drawing of the castle. But nothing says that you wanted a dog.` : `The guard has nothing for ${her}, so ${she} can only draw you.`}`,
      turn ? w && c ? `The new activity looks for both, and both are still there. So ${co("gone")} is empty, and the user sees the same as before.` : w ? `The ${co(KEPT.wish[W])} still has ${dr}, so the new activity shows it at once. But ${me} are gone: only the old activity had them.`
        : c ? `The ${co(KEPT.castle[C])} still has ${me}, so the new activity shows them at once. But ${dr} is gone: only the old activity had it.` : `${co("gone")} holds both names. The old activity had ${dr} and ${me}, and nobody else had them.`
        : `The user comes back, and Android starts the app again: a new process, with an empty ${co("view model")}. ${w && c ? `But ${dr} is in the saved state and ${me} in the database, so ${co("gone")} is empty.` : w ? `Android hands it the saved state, so ${dr} is there at once, and only ${me} are missing.` : c ? `The database on the phone still has ${me}, but ${dr} is gone.` : `${dr} and ${me} are both gone.`}`, once(what, Q));
    if (w && c) return;
    s.said += !w; s.walks += !c; s.see = { you: true, wish: true, castle: true }; s.miss = {}; s.hot = !w && !c ? "both" : !w ? "wish" : "castle"; if (!w) note(s, inp, "wish"); if (!c) note(s, inp, "castle");
    add([14, ...(w ? [] : [15]), 16, ...(c ? [] : [17]), 18, 19], s,
      !w && !c ? `So you have to say it again: ${WISH} And ${A} has to walk up to the castle${turn || A === "Mila" ? " again" : ", as Mila did"}.` : !w ? `So you have to say it again: ${WISH}${turn && s.said === 2 ? " And yet you only wanted the board turned." : ` You've said it ${times(s.said)} now.`}` : `So ${A} has to walk up to the castle${turn ? " again" : ""}. You don't have to say anything, you only have to wait until ${she}'s back.`,
      !w && !c ? `So the user has to type the message again, and the app asks the server again: ${co("typed")} is ${s.said}, ${co("requests")} is ${s.walks}.` : !w ? `So the user has to type the message again: ${co("typed")} is ${s.said}.${turn && s.said === 2 ? " And yet they only turned the phone." : ""}` : `So the app asks the server again: ${co("requests")} is ${s.walks}. The user doesn't have to do anything, but the list takes a moment.`,
      !w && !c ? once("back", { q: { e: `The dog and the castle are missing. What can ${A} get back without your help?`, c: `${dr} and ${me} are gone. What can the app get back without the user?` },
        opts: [{ e: "The castle, because it's still up there", c: "The messages, because the server has them" }, { e: "The dog, because it was there before", c: "The draft, because it was on the screen" }, { e: "Both, with a second walk", c: "Both, with a second request" }], a: 0,
        why: { e: "Anybody can go and look at the castle. But that you want a dog, nobody knows except you.", c: "The server can be asked again at any time. But what the user has typed was never there: only the user knows it." } }) : null);
  }

  function turn(s, inp, add) {
    const [A] = who(s), W = s.wide = !s.wide; s.turns++; s.view++; s.see = {}; s.miss = {}; s.hot = "board";
    add([22], s, s.turns === 1 ? `Now you want the picture ${W ? "wide, not tall" : "tall, not wide"}. If ${A} only turned the board, you would lie on your side. So it has to be wiped first.` : `Now you want it ${W ? "wide" : "tall"} again. So ${A} wipes the board and turns it.`,
      s.turns === 1 ? `The user turns the phone, so Android throws the activity away and builds a new one for the ${W ? "wide" : "tall"} screen. What the old one held with ${co("remember")} is gone, but the process goes on.` : `The user turns the phone again. That's one more new activity, and ${co("remember")} is empty again.`);
    redraw(s, inp, add, "turn");
  }
  function long(s, inp, add) {
    const [A, , , , hers] = who(s), again = s.longs + s.shorts > 0; s.here = false; s.hot = "away"; s.miss = {};
    add(null, s, again ? `You go and get another ice cream. ${s.last === "long" ? "The queue is long again" : "This time, the queue is long"}.` : "You're hungry, so you go and get an ice cream. There's a long queue.",
      again ? "The user goes to another app once more, and this one is in the background." : "The user goes to another app. This one is in the background now: its process is still there, but Android may end it.");
    s.last = "long"; s.longs++; s.n++; s.view++; s.work = false; s.see = {}; s.book = []; s.hot = "gone";
    add([26, 27], s, s.longs === 1 ? `Meanwhile, a band needs room on the square. You aren't there, so the guard sends ${A} home. ${up1(hers)} notebook goes too, and the board is wiped.` : `Again somebody needs room, and you aren't there. So ${A} has to go home with ${hers} notebook, and the board is wiped.`,
      s.longs === 1 ? `Meanwhile, Android needs memory for another app, so it closes this one. The whole process ends, with everything in its memory: the activity and the ${co("view model")}.` : `Android needs memory again, so this process ends too. The activity and the ${co("view model")} are gone.`);
    s.work = true; redraw(s, inp, add, "long");
  }
  function short(s, inp, add) {
    const [A, , , , hers] = who(s), safe = inp.wish === "hut" && inp.castle === "hut"; s.here = false; s.hot = "away"; s.miss = {}; s.shorts++;
    add(null, s, `You go and get another ice cream. ${s.last === "short" ? "Again" : "This time"}, there's hardly any queue.`, "The user goes to another app, but only for a moment.");
    s.last = "short"; s.here = true; s.hot = null;
    add(null, s, `You come back, and ${A} is still there with your picture: nobody needed ${hers} place. ${safe ? "So nothing is missing. With the slip and the drawing in the guard's hut, it would be the same after a long queue." : "So nothing is missing, wherever it was noted. That was luck."}`,
      "The user comes back, and the process is still there, because Android had enough memory. So nothing is missing, wherever it was kept. If you only test this, you never see what happens when the process ends.");
  }
  const DO = { turn, long, short }, SCRIPT = ["turn", "long"];

  PLAY({
    id: "mobile.android",
    name: { e: "The same picture, only wide. Where's the dog?", c: "Rotation and process death: what is still there?" },
    story: { e: "Mila draws people with chalk, and she has only one board. You want a dog next to you, and the castle behind you.", c: "A chat app shows a message that you're typing, and a list from the server. Each of them is kept in one of three places." },
    task: { e: "Find the right place to note your wish, so that you have to say it only once.", c: "Find the right place for the draft, so that the user has to type it only once." },
    press: { e: "Press the dog or the castle to have it noted in another place.", c: "Press the draft or the messages to keep them in another place." },
    watch: { e: "What is missing after the turn? And what is missing after your long break?", c: "What is missing after the rotation? And what after Android has closed the app?" },
    got: { e: "Every turn wipes the board, and the notebook goes home with the artist. So what only you can say needs a place that is safe from both. The castle can be looked at again.", c: "A rotation ends the activity, and <code>remember</code> with it. The ViewModel survives that, but not the end of the process. So what the user typed belongs in the saved state. A list can be loaded again." },
    quiz: {
      q: { e: "There's room for one more thing on your slip in the guard's hut. What should go on it?", c: "A quiz app shows question 7 of 20. Android closes it in the background. What belongs in the saved state?" },
      opts: [{ e: "How many towers the castle has", c: "The 20 questions, so that they're there at once" }, { e: "The name that you want under the picture", c: "The number 7, and the answers so far" }, { e: "Nothing more, because the notebook is enough", c: "Nothing, because the ViewModel keeps it all" }],
      a: 1,
      why: { e: "The castle will still be there, so a new artist can look again. But nobody except you knows the name, and the notebook goes home with the artist.", c: "The questions can be loaded again, and the saved state is meant for small things. But only the user knows the answers, and the ViewModel ends with the process." },
    },
    start: START,
    inputs: [
      { k: "wish", n: { e: "Where your wish is noted", c: "Where the draft is kept" }, t: "pick", opts: [["board", { e: "only on the board", c: "remember" }], ["book", { e: "in the notebook", c: "view model" }], ["hut", { e: "in the guard's hut", c: "saved state" }]] },
      { k: "castle", n: { e: "Where the castle is noted", c: "Where the messages are kept" }, t: "pick", opts: [["board", { e: "only on the board", c: "remember" }], ["book", { e: "in the notebook", c: "view model" }], ["hut", { e: "in the guard's hut", c: "database" }]] },
    ],
    keep: true,
    tries: [
      { n: { e: "Both in the notebook", c: "Both in the view model" }, inp: { wish: "book", castle: "book" } },
      { n: { e: "Both only on the board", c: "Both with remember" }, inp: { wish: "board", castle: "board" } },
    ],
    random: r => { const p = () => ["board", "book", "hut"][Math.floor(r() * 3)]; return { wish: p(), castle: p() }; },
    hint: { e: "Go to the last step, then press the dog: you see at once how often you would have to say your wish.", c: "Go to the last step, then press the draft: you see at once how often it would have to be typed." },
    code: ({ wish, castle }) => `PLACE = {"draft": "${KEPT.wish[wish]}", "messages": "${KEPT.castle[castle]}"}
VALUE = {"draft": "Hi Bo", "messages": ["Hi!", "Lunch?"]}

class Phone:
    def __init__(self):
        self.kept = {"remember": {}, "view model": {},
                     "saved state": {}, "database": {}}
        self.typed, self.requests = 0, 0
        self.open_screen()

    def open_screen(self):
        gone = [name for name, place in PLACE.items()
                if name not in self.kept[place]]
        if "draft" in gone:
            self.typed += 1  # by the user
        if "messages" in gone:
            self.requests += 1  # to the server
        for name in gone:
            self.kept[PLACE[name]][name] = VALUE[name]

    def turn(self):  # a new activity
        self.kept["remember"].clear()
        self.open_screen()

    def close(self):  # the process ends
        self.kept["remember"].clear()
        self.kept["view model"].clear()
        self.open_screen()`,
    run(inp, add) {
      // n: which artist (process), view: which activity. see and miss: on the board. book and hut: what is noted there
      const s = { wide: false, n: 1, view: 1, here: true, work: true, see: { you: true }, miss: {}, book: [], hut: [], said: 0, walks: 0, turns: 0, longs: 0, shorts: 0, last: null, hot: null, asked: {} };
      first(s, inp, add);
      for (const k of SCRIPT) DO[k](s, inp, add);
      const { wish: W, castle: C } = inp, you = `You had to say your wish ${times(s.said)}.`, typed = `The user had to type the message ${times(s.said)}.`; s.hot = null;
      add(null, s,
        W === "board" ? `${you} On the board it's gone after every turn. Press the dog to have it noted in another place.` : W === "book" ? `${you} The notebook was good enough for the turn, but not for your break. Press the dog to try another place.`
          : `You said your wish only once, because the slip has survived the turn and your break. ${C === "hut" ? "There was only one walk, too. But if the castle gets a new flag, the drawing in the hut doesn't show it." : C === "book" ? "The castle was lost in your break, but anybody can go and look at it again." : "The castle has cost three walks. Press it to have it noted somewhere."}`,
        W === "board" ? `${typed} What's held with ${co("remember")} is gone after every rotation. Press the draft to keep it in another place.` : W === "book" ? `${typed} The ${co("view model")} survives a rotation, but not the end of its process. Press the draft to try another place.`
          : `The user typed the message only once, because the saved state survives both. ${C === "hut" ? "There was only one request, too. But the copy in the database gets old, so a real app also asks the server what's new." : C === "book" ? "The messages were lost with the process, but the app can load them again by itself." : "The messages have cost three requests. Press them to keep them somewhere else."}`);
      return [s.said, s.walks];
    },
    acts: () => [
      { k: "turn", n: { e: "Turn the board", c: "Turn the phone" }, ic: "repeat" }, { k: "long", n: { e: "Take a long break", c: "Leave: app is closed" }, ic: "clock" },
      { k: "short", more: true, n: { e: "Take a short break", c: "Leave for a moment" }, ic: "quick" },
    ],
    act: (s, k, add, inp) => DO[k](s, inp, add),
    tap: (k, s, inp) => ({ inp: { ...inp, [k]: NEXT[inp[k]] } }),
    draw(s, { inp, code: C }) {
      const { wide: L, see: V, miss: M, hot: H } = s, sh = [], rect = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]], text = (x, y, v, cls) => sh.push({ s: "text", x, y, v, cls });
      const round = (a, b, c, d) => [[a + 9, b], [c - 9, b], [c - 3, b + 3], [c, b + 9], [c, d - 9], [c - 3, d - 3], [c - 9, d], [a + 9, d], [a + 3, d - 3], [a, d - 9], [a, b + 9], [a + 3, b + 3]];
      const NAME = { wish: C ? "draft" : "dog", castle: C ? "messages" : "castle", you: "you" }, PIC = { wish: C ? "pencil" : "dog", castle: C ? "chat" : "castle", you: "person" };
      const AT = C ? { castle: L ? [46, 66] : [82, 38], wish: L ? [118, 66] : [82, 100] } : { castle: L ? [34, 66] : [82, 32], you: L ? [82, 66] : [58, 98], wish: L ? [130, 66] : [107, 98] };
      const box = L ? [6, 24, 158, 124] : C ? [34, 6, 130, 142] : [28, 6, 136, 142], where = k => ({ board: C ? "with remember" : "only on the board", book: C ? "in the view model" : "in the notebook", hut: C ? `in the ${KEPT[k].hut}` : "in the guard's hut" });
      // what belongs to the artist (the process) stands inside one line: it all goes at once
      sh.push({ s: "poly", k: "own", pts: [[0, 0], [346, 0], [346, 86], [168, 86], [168, 184], [0, 184]], fill: "none", cls: H === "gone" ? "wait" : "dim" });
      if (!C) for (const d of [-1, 1]) sh.push({ s: "line", a: [82 + d * 32, box[3]], b: [82 + d * 40, 160] });
      sh.push({ s: "poly", k: "board", pts: C ? round(...box) : rect(...box), cls: H === "board" ? "on" : "" });
      if (H === "board" || H === "gone") text(82, 74, C ? H === "gone" ? "closed" : "new and empty" : "wiped");
      for (const k of ["castle", "you", "wish"]) {
        const [x, y] = AT[k] || []; if (x === undefined) continue;
        if (V[k]) sh.push({ s: "pic", k: "on-" + k, pic: PIC[k], x, y, r: k === "you" ? 34 : 28, cls: H === k || H === "both" && k !== "you" ? "on" : "", ...(k === "you" ? {} : { tap: k, lbl: `${NAME[k]}, ${C ? "kept" : "noted"} ${where(k)[inp[k]]}. Press to ${C ? k === "wish" ? "keep it" : "keep them" : "have it noted"} ${where(k)[NEXT[inp[k]]]}` }) });
        else if (M[k]) { sh.push({ s: "poly", pts: rect(x - 19, y - 19, x + 19, y + 19), cls: "bad" }); text(x, y, "?"); } else continue;
        text(x, y + 32, NAME[k]);
      }
      if (C) text(82, 158, s.work ? "activity " + s.view : "no activity");
      text(82, 174, s.here ? C ? "in the foreground" : "you're here" : C ? "in the background" : "you're away", H === "away" ? "on" : "");
      // the two other places, with what is noted there
      const place = (y, title, id, on) => {
        sh.push({ s: "poly", k: "p-" + id, pts: rect(226, y, 340, y + 74), cls: on ? "" : "dim" }); text(283, y + 12, title);
        ["wish", "castle"].forEach((k, i) => { if (s[id].includes(k)) sh.push({ s: "pic", k: id + "-" + k, pic: PIC[k], x: 256 + i * 54, y: y + 38, r: 20, v: NAME[k], cls: H === "notes" || H === k || H === "both" ? "seen" : "" }); });
      };
      if (s.work) sh.push({ s: "pic", k: "who" + s.n, pic: C ? "chip" : who(s)[1], x: 197, y: 34, r: 32, v: C ? `process ${s.n}` : who(s)[0] });
      place(6, s.work ? C ? "view model" : "notebook" : C ? "process ended" : "gone home", "book", s.work);
      sh.push({ s: "pic", k: "guard", pic: C ? "phone" : "worker", x: 197, y: 132, r: 32, v: C ? "Android" : "guard" });
      place(104, C ? "outside the app" : "guard's hut", "hut", true);
      const seen = [s.turns > 0, s.longs > 0], row = (n, a, b) => [n, ...[a, b].map((x, i) => !seen[i] ? "?" : x ? "kept" : "gone")];
      return [
        { t: "scene", k: "square", h: 200, mw: 480, down: true, x: [0, 346], y: [0, 186], shapes: sh, can: C ? "Press the draft or the messages" : "Press the dog or the castle",
          alt: C ? "The screen of the phone, and the two other places where the app can keep things" : "The board, and the two other places where something can be noted" },
        { t: "vars", k: "sum", items: C ? [["typed", s.said], ["requests", s.walks]] : [["you said it", s.said ? times(s.said) : "not yet"], ["walks", s.walks]] },
        { t: "table", k: "lives", more: true, cap: "Is it still there afterwards?", cols: C ? ["kept in", "rotation", "closed"] : ["noted", "a turn", "a long break"],
          rows: [row(C ? "remember" : "only on the board", false, false), row(C ? "view model" : "in the notebook", true, false), row(C ? "outside" : "in the guard's hut", true, true)].map((cells, i) => ({ k: "r" + i, cells })) },
      ];
    },
    goals: [
      { n: { e: "Take two long breaks, say your wish only once, and need no more than three walks", c: "Let Android close the app twice, type the draft only once, and need no more than three requests" }, ok: x => x.end && x.s.longs >= 2 && x.s.said === 1 && x.s.walks <= 3, by: { inp: { wish: "hut", castle: "book" }, acts: ["long"] } },
      { n: { e: "Dog only on the board, castle in the notebook: say your wish 6 times, with only 3 walks", c: "Draft in remember, messages in the view model: get typed to 6 and requests to 3" }, ok: x => x.end && x.inp.wish === "board" && x.inp.castle === "book" && x.s.said === 6 && x.s.walks === 3, by: { inp: START, acts: ["turn", "turn", "long"] } },
      { n: { e: "Take three long breaks, with only one walk to the castle in all", c: "Let Android close the app three times, with only one request in all" }, ok: x => x.end && x.s.longs >= 3 && x.s.walks === 1, by: { inp: { wish: "hut", castle: "hut" }, acts: ["long", "long"] } },
    ],
    think: ["Ask about each thing on the screen: <b>how long does it have to live?</b> As long as this screen, as long as the app runs, or longer?", "Then ask: <b>who else knows it?</b> What the server has can be loaded again. What the user has typed is nowhere else.", "Not everything has to be saved. If a menu was open and is closed after a turn, hardly anybody minds.", "Test both: turn the phone, and let Android close the app in the background. An app can pass the first test and fail the second."],
    life: ["Nurses write everything important on the patient's chart. What they only had in their heads would go home with them at the end of the shift.", "A phone number on the back of your hand is gone as soon as you wash your hands. On paper it lasts longer.", "On a whiteboard in an office, somebody writes \"please don't wipe\". That's a sign that it should have been noted in another place."],
    map: [["the board", "the activity: what you see, and what " + co("remember") + " holds"], ["the board is wiped and turned", "the phone is turned, and Android builds a new activity"], ["Mila with her notebook", "the app's process with its " + co("ViewModel")], ["the guard sends Mila home, and later calls Oskar", "Android ends the process in the background to free memory, and later starts a new one"], ["the slip in the guard's hut", "the saved state: " + co("rememberSaveable") + " or " + co("SavedStateHandle")], ["the castle in the guard's hut", "a database on the phone, for example with Room"], ["your wish, which only you know", "what the user has typed"], ["a walk to the castle", "a request to the server"]],
    limit: "Mila could copy the old board before she wipes it. A new activity can't look at the old one. An app may also tell Android that it handles a turn itself: then the activity stays, but the app can still be closed in the background. And the slip is thrown away when you close the screen for good. What has to last longer belongs in a database.",
    py: (inp, acts) => `p = Phone()
for k in ${JSON.stringify(SCRIPT.concat(acts))}:
    if k == "turn": p.turn()
    if k == "long": p.close()
RESULT = [p.typed, p.requests, sorted(p.kept["view model"]), sorted([*p.kept["saved state"], *p.kept["database"]])]`,
    out: R => { const s = R.steps[R.steps.length - 1].s, names = L => L.map(k => k === "wish" ? "draft" : "messages").sort(); return [s.said, s.walks, names(s.book), names(s.hut)]; },
  });
})();
}
// ==== mobile.lifecycle ====
{
// What a timer does while the user is away: an app that counts stands still, a saved end time stays right, and only the system can ring on time. Everyday: a cake that needs ten songs, and you fall asleep on the sofa.
(() => {
  const NEED = 10, LAST = 15, co = t => `<code>${t}</code>`, up1 = t => t[0].toUpperCase() + t.slice(1);
  const W = "no one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen".split(" "), TH = ". first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth thirteenth fourteenth fifteenth".split(" ");
  const songs = (n, more = "") => `${W[n]} ${more}song${n === 1 ? "" : "s"}`, mins = n => `${n} minute${n === 1 ? "" : "s"}`, clock = t => t === 15 ? "5:00" : "4:" + String(4 * t).padStart(2, "0");
  const LEFT = co("left"), MIN = co("minute()"), look = n => n < 13 ? "too dark" : "burnt";

  function run(inp, add) {
    const { plan: P } = inp, count = P === "count", lost = inp.ended === "yes", asleep = n => inp.away.includes(n), once = {}, ask = (k, q) => once[k] ? null : (once[k] = 1, q);
    // t: songs that are over. left: what you think is still to go. see: what is written into the box of each song. naps: how often you've fallen asleep
    const s = { t: 0, left: null, see: {}, on: [1, 0], awake: true, gone: false, out: null, step: "start", naps: 0, tired: 0 };
    const play = (to, val) => { s.on = [s.t + 1, to]; for (let n = s.t + 1; n <= to; n++) s.see[n] = val(n); s.t = to; };
    const RUNS = count ? [29, 11, 12, 15] : [29, 11, 14, 15], off = lost ? "isn't running" : "is suspended";
    add([18], s, `The cake goes into the oven at 4:00. Each song on the radio takes 4 minutes, so after ten songs, at 4:40, it's perfect. ${inp.away.length ? `You'll sleep through the song${inp.away.length > 1 ? "s" : ""} marked zzz, but you don't know that yet.` : "A few songs later, it's burnt."}`,
      `The user sets the timer to 10 minutes, so it has to ring at minute 10. Each box is one minute. ${inp.away.length ? `In ${inp.away.length === 1 ? "one" : inp.away.length === LAST ? "all" : "some"} of them, the user is away, in another app.` : "This time, the user stays in the app."}`);
    s.step = "plan"; s.left = NEED;
    add([8, ...(count ? [] : [19, 20])], s, count ? "You lie on the sofa and count down in your head: ten songs to go. After each song, it's one less."
      : P === "end" ? "You write on a piece of paper: out at 4:40. After each song you look at the clock, and so you know how many songs are still to go."
        : "You write down when it's ready: 4:40. And you ask Grandpa, who's doing a crossword in the kitchen: \"Please take the cake out at 4:40!\"",
      count ? `The app keeps one number in its memory: ${co("self.left")} is 10. Once a minute, ${MIN} takes 1 away from it.`
        : P === "end" ? `The app writes to the disk when the timer ends: ${co("disk[\"end\"]")} is 10. Once a minute, ${MIN} works out what is left: the end minus ${co("now")}.`
          : "The app writes the end to the disk, and it also gives it to the system: ring at minute 10, please. That's an alarm, and from now on it's the system's job.");
    s.step = "run";

    // Grandpa (the system) does it when song 10 ends, whether you're awake or not
    function byHelper(sleeping) {
      const q = sleeping ? ask("help", { q: { e: "It's nearly 4:40, and you're asleep. Who takes the cake out?", c: `Minute 10 is near, and the app ${off}. Who makes sure that it rings?` },
        opts: [{ e: "Grandpa", c: "The system" }, { e: "Nobody, because you're asleep", c: "Nobody, because the app doesn't run" }, { e: "You, as soon as you wake up", c: "The app, as soon as the user comes back" }], a: 0,
        why: { e: "You've given him the whole job. He's awake, and he looks at the clock, so it doesn't matter that you're asleep.", c: `The app has handed the job over. The system goes on running and sees when it's minute 10, so it doesn't matter that the app ${off}.` } }) : null;
      play(NEED, n => sleeping ? "z" : NEED - n); if (!sleeping) s.left = 0; s.out = NEED;
      add([21, 22, 23], s, sleeping ? "It's 4:40. Grandpa gets up and takes the cake out, while you sleep on." : "It's 4:40. Grandpa gets up and takes the cake out. You don't even have to leave the sofa.",
        `Minute 10: the system sees that the alarm is due, so the phone rings. ${sleeping ? `The app ${off}, but that doesn't matter.` : "The app is open, but the alarm doesn't need that."}`, q);
    }

    function sleep(a, b) {
      const again = s.naps++ > 0, L = lost ? [24, 25, 26, 27] : [24, 25, 27]; s.awake = false; s.gone = lost;
      const falls = again ? "you fall asleep again" : "you fall asleep", leaves = `the user leaves${again ? " again" : ""}, and the system ${lost ? "ends" : "suspends"} the app`;
      if (a < NEED) {
        const to = Math.min(b, NEED - 1), n = to - a + 1, it = n === 1 ? "it" : "them"; play(to, () => "z");
        add(L, s, `${up1(falls)}, and ${songs(n, again ? "more " : "")} ${n === 1 ? "goes" : "go"} by. ${count ? `You don't hear ${it}, so you don't count ${it}.` : P === "end" ? "That doesn't change your note: it still says 4:40." : "But Grandpa isn't asleep. He looks at the clock from time to time."}`,
          `${again ? `The app is suspended again: ${mins(n)} without ${MIN}.` : lost ? `${a === 1 ? "The user leaves at once, so" : "Now"} the app is in the background, and the system suspends it: for ${mins(n)}, none of its code runs.` : `${a === 1 ? "The user leaves at once, so" : "Now"} the app is in the background. To save the battery, the system suspends it${count ? `: it stays in memory, but none of its code runs. For ${mins(n)}, nobody calls ${MIN}.` : `, so for ${mins(n)} none of its code runs.`}`}${lost ? " Then the system needs the memory, so it ends the app. The app isn't told." : count ? "" : P === "end" ? " But the end on the disk stays right." : " But the system has the alarm."}`);
      }
      if (P === "alarm" && b >= NEED) return byHelper(true);
      if (a <= NEED && b >= NEED) {
        const fresh = a === NEED, q = count ? null : ask("note", { q: { e: "It's nearly 4:40, and you're asleep. What does your note do?", c: `Minute 10 is near, and the app ${off}. What does the end on the disk do?` },
          opts: [{ e: "It wakes you up", c: "It wakes the app" }, { e: "Nothing, it only lies there", c: "Nothing, it's only a number" }, { e: "It's wrong now, because you've slept", c: "It's wrong now, because of the break" }], a: 1,
          why: { e: "The time on it is still right. But a note only helps somebody who's awake and looks at it.", c: "The number is still right. But it only helps when some code runs and looks at it. Right now, none of the app's code runs." } });
        play(NEED, () => "z");
        add(L, s, `${fresh ? `Just now, ${falls}. ` : ""}The tenth song ends: it's 4:40, and the cake is perfect. ${count ? "But you're asleep, and nobody else knows about it." : "Your note is right, but a note can't wake you."}`,
          `${fresh ? `Just now, ${leaves}. ` : ""}Minute 10: the timer should ring. ${count ? `But the app ${off}, and nobody else knows about it.` : `The end on the disk is right, but the app ${off}, so nobody looks at it.`}`, q);
      }
      if (b > NEED) {
        const n = b - s.t, fresh = a > NEED; play(b, () => "z");
        add(L, s, `${fresh ? `${up1(falls)}, and ${songs(n, "more ")} ${n === 1 ? "goes" : "go"} by.` : `You sleep on, for ${songs(n, "more ")}.`} In the oven, the cake gets darker all the time.`, `${fresh ? `${up1(leaves)}.` : lost ? "The app still isn't running." : "The app is still suspended."} The timer is ${mins(s.t - NEED)} late now.`);
      }
    }

    function awake(a, b) {
      const woke = !s.awake, first = s.t === 0; s.awake = true; s.gone = false;
      if (woke && count) {
        const old = s.left, real = NEED - s.t; if (lost) s.left = NEED; s.on = [1, 0]; s.look = true;
        const nums = [...new Set([old, NEED, ...(real > 0 ? [real] : [])])].sort((x, y) => x - y);
        add([28, ...(lost ? [8] : [])], s, lost ? s.naps > 1 ? "You wake up, and your number is gone again. So you start from ten once more." : "You wake up, and your number is gone. How many songs have there been? You don't know, so you start again from ten."
            : `You wake up, and you still know your number: ${W[old]} to go. ${real > 0 ? `But the radio didn't wait for you. Really, it's only ${W[real]}.` : real ? "But the cake has been ready for a while." : "But the cake is ready right now."}`,
          lost ? `The user opens the app again. The system has ended the old one, so this is a new ${co("App()")}, and its ${LEFT} is 10${s.naps > 1 ? " once more" : " again"}.`
            : `The user comes back, and the app goes on where it stopped: ${LEFT} is ${old}. ${real > 0 ? `Really, only ${mins(real)} ${real === 1 ? "is" : "are"} left. The app hasn't noticed how much time has passed.` : "It hasn't noticed how much time has passed."}`,
          nums.length < 2 ? null : ask("wake", { q: { e: "You wake up. How many songs do you think are still to go?", c: `The user comes back. Which number is in ${LEFT} now?` }, opts: nums.map(n => ({ e: up1(W[n]), c: String(n) })), a: nums.indexOf(s.left),
            why: lost ? { e: "You've slept so deeply that the number is gone. So all you can do is start again from ten.", c: `The number was only in the app's memory, and that went when the system ended the app. A new ${co("App()")} starts with 10.` } : { e: "Nobody counts while you're asleep, so your number stood still. Only the radio went on.", c: "A suspended app runs no code, so nobody took anything away. The number stood still." } }));
        s.look = false;
      }
      while (s.t < b && s.out === null) {
        const from = s.t, was = s.left, back = woke && !count && from === a - 1, one = first && from === 0;
        if (P === "alarm" && from === NEED - 1) return byHelper(false);
        // the song after which you get up, and the song after which this step ends
        const end = count ? from + was : Math.max(NEED, from + 1), stop = Math.min(b, end, one || back ? from + 1 : b, from >= NEED ? b : P === "alarm" ? NEED - 1 : NEED), n = stop - from;
        let q = null;
        if (count && from === NEED) {
          const last = Math.min(NEED + was, LAST + 1), all = last > LAST || was > 1 && was % 2 ? [NEED, NEED + Math.ceil(was / 2), last] : [NEED, last, LAST + 1];   // the right one isn't always at the end
          q = ask("ring", { q: { e: `The cake is perfect now, but you think: ${W[was]} to go. If you stay awake, after which song do you take it out?`, c: `It's minute 10, and ${LEFT} is ${was}. If the user stays in the app now, when does it ring?` },
            opts: all.map(m => m > LAST ? { e: "Not in these fifteen songs", c: "Not in these 15 minutes" } : { e: `After song ${m}`, c: `At minute ${m}` }), a: all.indexOf(last),
            why: lost ? { e: "You stay on the sofa until your number is zero. It started again from ten when you woke up, so that takes too long.", c: `The app rings when ${LEFT} is 0. It started again from 10 with the new app, so that takes too long.` } : { e: "You stay on the sofa until your number is zero. Each song that you've slept through makes the cake one song late.", c: `The app rings when ${LEFT} is 0. Each minute in which it was suspended makes it one minute late.` } });
        }
        play(stop, k => count ? was - (k - from) : NEED - k); s.left = count ? was - n : NEED - stop;
        const done = s.left <= 0, real = NEED - s.t, now = clock(s.t), late = -real; if (done) s.out = s.t;
        const yawn = done || back || stop < b || b === LAST ? ["", ""] : s.tired++ ? [" You're still tired.", " Then the next message arrives."] : [" The sofa is soft, and your eyes are closing.", " Then a message arrives, and the user switches to the chat."];
        const more = from > 0 ? "more " : "", N = up1(songs(n, more)), M = `${up1(W[n])} ${more}minute${n === 1 ? "" : "s"}`, forgot = "You wake up, and you've even forgotten the cake.", LR = back ? [28, ...(lost ? [8] : []), ...RUNS] : RUNS;
        let E, C;
        if (count) {
          if (done) { E = `${N}, and you say: zero! So you go to the kitchen and open the oven.`; C = `${M}, and ${LEFT} is 0. So the app rings, at minute ${s.t}.`; }
          else if (s.t === NEED) { E = `The tenth song ends: the cake is perfect now. But you think there ${s.left === 1 ? "is one" : `are ${W[s.left]}`} to go, so you stay on the sofa.${yawn[0]}`; C = `Minute 10: the timer should ring now. But ${LEFT} is still ${s.left}, so nothing happens.${yawn[1]}`; }
          else if (s.t > NEED) { E = `${N}: ${W[s.left]} to go, you think. The cake gets darker all the time.${yawn[0]}`; C = `${LEFT} is ${s.left}, so the app doesn't ring. It's ${mins(late)} late already.${yawn[1]}`; }
          else if (one) { E = `The first song ends, so you say: nine to go. You've heard every song, so your number is right.${yawn[0]}`; C = `The app is in the foreground, so ${MIN} runs, and ${LEFT} is 9. That's right: nine minutes are really left.${yawn[1]}`; }
          else if (real === s.left) { E = `${N}: ${W[s.left]} to go.${yawn[0]}`; C = `${M}: ${LEFT} is ${s.left}.${yawn[1]}`; }
          else { E = `${N}: ${W[s.left]} to go, you think. Really, it's ${W[real]}.${yawn[0]}`; C = `${M}: ${LEFT} is ${s.left}. But really, ${mins(real)} ${real === 1 ? "is" : "are"} left.${yawn[1]}`; }
        } else if (done && late) {
          E = back && lost ? `${forgot} Then you see your note: 4:40! The clock says ${now}, so you run to the kitchen.` : `You wake up, and when the song ends, you look at the clock: ${now}. But your note says 4:40! You run to the kitchen.`;
          C = lost ? `The user opens the app again. It's a new ${co("App()")}, but the end is on the disk: 10 - ${s.t} is ${real}. That's below 0, so it rings at once, ${mins(late)} late.` : `The user comes back, and ${MIN} runs again: 10 - ${s.t} is ${real}. That's below 0, so the app rings at once, ${mins(late)} late.`;
        } else if (done) {
          E = back && lost ? `${forgot} But there's your note: 4:40. The clock says the same, so you take the cake out.` : `${back ? "You wake up just in time. " : ""}The clock says 4:40, the same as your note. So you go to the kitchen and take the cake out.`;
          C = back && lost ? `The user opens the app again, just in time. It's a new ${co("App()")}, but the end is on the disk: 10 - 10 is 0, so it rings.` : `${back ? "The user comes back just in time. " : ""}At minute 10, ${LEFT} is 10 - 10, so 0. The app rings.`;
        } else {
          E = back ? lost ? `${forgot} But there's your note: 4:40. And when the song ends, the clock says ${now}: ${songs(real)} to go.` : `You wake up, and when the song ends, you look at the clock: ${now}. So it's ${songs(real, "more ")}, however long you've slept.`
            : one ? `The first song ends, and you look at the clock: ${now}. Until 4:40, that's nine more songs.${yawn[0]}` : `${N}, and the clock says ${now}: ${W[real]} to go.${yawn[0]}`;
          C = back ? lost ? `The user opens the app again. It's a new ${co("App()")}, but the end is on the disk, so ${MIN} still gets it right: 10 - ${s.t} is ${real}.` : `The user comes back, and ${MIN} runs again. It doesn't count, it asks the clock: 10 - ${s.t} is ${real}. That's right, whatever it has missed.`
            : one ? `The app is in the foreground, so ${MIN} runs. It asks the clock: 10 - 1 is 9.${yawn[1]}` : `At minute ${s.t}, ${LEFT} is 10 - ${s.t}, so ${real}.${yawn[1]}`;
        }
        add(done ? [...LR, 30] : LR, s, E, C, q);
      }
    }
    for (let a = 1; a <= LAST && s.out === null;) { let b = a; while (b < LAST && asleep(b + 1) === asleep(a)) b++; asleep(a) ? sleep(a, b) : awake(a, b); a = b + 1; }

    // the last step has the result, the reason and the next thing to try: after a press, people only see this one
    const late = s.out === null ? null : s.out - NEED, other = P === "count" ? ["Press another plan.", "Press another plan."] : ["Press Grandpa.", "Press the alarm."]; s.on = [1, 0]; s.step = "end";
    if (s.out === null) add([21], s, `Fifteen songs are over, and the cake is still in the oven, burnt. ${s.awake ? `And you still think there ${s.left === 1 ? "is" : "are"} ${songs(s.left)} to go.` : "And you're still asleep."} ${other[0]}`,
      `After 15 minutes, the timer still hasn't rung. ${s.awake ? `${LEFT} is ${s.left}, so the app thinks that there's time.` : lost ? "The app isn't running any more." : "The app is still suspended."} ${other[1]}`);
    else if (P === "alarm") add(null, s, "The cake is perfect. With Grandpa, it doesn't matter when you sleep, or for how long. Press more songs and see.", "The timer rings on time. The app may be suspended at that moment, or even ended: the alarm is with the system. Press more minutes and see.");
    else if (late && count) add(null, s, `The cake is ${look(s.out)}: it was in the oven for ${songs(s.out)}. ${lost ? "When you woke up, you had to start again from ten." : late === 1 ? "That's one too many, because you slept through one." : `That's ${W[late]} too many: exactly as many as you slept through.`} ${other[0]}`,
      `The timer rings ${mins(late)} late. ${lost ? "The old number was only in memory, so it was lost when the system ended the app." : "That's exactly as long as the app was suspended."} ${other[1]}`);
    else if (late) add(null, s, `The cake is ${look(s.out)}. Your note was right all the time, but at 4:40 you were asleep, so nobody looked at it. ${other[0]}`, `The timer rings ${mins(late)} late. The number was right all the time, but at minute 10, none of the app's code was running. ${other[1]}`);
    else if (count) add(null, s, "The cake is perfect, because you were awake the whole time. But what if you miss a few songs? Press them.", "The timer rings on time, because the user never left the app. On your own desk, it always looks like this. Press a few minutes to let the user leave.");
    else add(null, s, `The cake is perfect: ${s.naps ? "a time on paper stays right, even while you sleep" : "the clock and your note have told you when"}. But what if you're asleep at 4:40? Press the tenth song.`, `The timer rings on time${s.naps ? ": the end on the disk stays right, however long the app is suspended" : ", because the app has asked the clock each time"}. But what if the user is away in minute 10? Press it.`);
    return s.out;
  }

  const PLANS = [["count", { e: "only count", c: "count" }, { e: "brain", c: "memory" }], ["end", { e: "note the time", c: "end" }, { e: "paper", c: "disk" }], ["alarm", { e: "ask Grandpa", c: "alarm" }, { e: "oldman", c: "phone" }]];
  const ALL = Array.from({ length: LAST }, (_, i) => i + 1);

  PLAY({
    id: "mobile.lifecycle",
    name: { e: "You counted ten songs. Why is the cake burnt?", c: "The user leaves. Why does the timer ring too late?" },
    story: { e: "The oven's bell is broken. The cake needs ten songs on the radio, and you're lying on a very soft sofa.", c: "A timer app has to ring after ten minutes. But for some of them, the user is in another app." },
    task: { e: "Choose a plan that gets the cake out in time, even if you fall asleep.", c: "Choose a plan that makes the timer ring at minute 10, even if the user leaves the app." },
    press: { e: "Press a song to sleep through it, or to stay awake. Press a plan to try it.", c: "Press a minute to let the user leave, or stay. Press a plan to try it." },
    watch: { e: "How many songs are really still to go, and how many do you think?", c: "How many minutes are really left, and what does the app think?" },
    got: { e: "While you're asleep, you don't count, but time goes on. A note with the time stays right. And if something has to happen at 4:40, it needs somebody who's awake then.", c: "A suspended app runs no code, so its own count stands still. A saved end time stays right. And what has to happen at a certain time needs the system: a suspended app can't do it." },
    quiz: {
      q: { e: "Your friend counts songs, too, and her cakes are always perfect. What does she do differently?", c: "On your desk, your timer app always rings on time. Users say that it rings too late. Why?" },
      opts: [{ e: "She counts more slowly", c: "Their phones count more slowly" }, { e: "She stays awake the whole time", c: "They use other apps while they wait" }, { e: "She counts on her fingers", c: "They set the timer to the wrong time" }], a: 1,
      why: { e: "Counting isn't wrong. But it needs somebody who hears every single song. After one nap, her cake would be too dark as well.", c: "On your desk, you look at the app all the time, so it's never suspended. Users switch to another app, and then it stops counting." },
    },
    start: { plan: "count", away: [4, 5, 6, 7, 8], ended: "no" },
    inputs: [
      { k: "plan", n: { e: "Your plan", c: "PLAN" }, t: "pick", opts: PLANS.map(p => [p[0], p[1]]) },
      { k: "away", n: { e: "Songs that you sleep through", c: "Minutes in which the user is away" }, t: "many", num: true, opts: ALL.map(n => [n, String(n)]) },
      { k: "ended", n: { e: "When you wake up", c: "While the user is away" }, t: "pick", opts: [["no", { e: "you still know the number", c: "the app is only suspended" }], ["yes", { e: "you've forgotten it", c: "the app is ended as well" }]] },
    ],
    tries: [
      { n: { e: "Never asleep", c: "The user never leaves" }, inp: { plan: "count", away: [], ended: "no" } },
      { n: { e: "Asleep when it's ready", c: "Away at minute 10" }, inp: { plan: "end", away: [9, 10, 11, 12, 13], ended: "no" } },
      { n: { e: "You forget the number", c: "The system ends the app" }, inp: { plan: "count", away: [3, 4], ended: "yes" } },
    ],
    random: r => {
      const p = r(), a = 1 + Math.floor(r() * 7), n = 2 + Math.floor(r() * 4), c = a + n + 1 + Math.floor(r() * 3), m = r() < .5 ? 0 : 1 + Math.floor(r() * 4);
      return { plan: p < .35 ? "count" : p < .75 ? "end" : "alarm", away: ALL.filter(k => k >= a && k < a + n || k >= c && k < c + m), ended: r() < .3 ? "yes" : "no" };
    },
    hint: { e: "Sleep through song 10, and then try the three plans one after the other.", c: "Let the user be away in minute 10, and then try the three plans one after the other." },
    code: ({ plan, away, ended }) => `PLAN = "${plan}"
AWAY = [${away.join(", ")}]
ENDED = ${ended === "yes" ? "True" : "False"}  # does the system end the app, too?
disk = {}

class App:
    def __init__(self):
        self.left = 10  # in memory

    def minute(self, now):  # once a minute, if it runs
        if PLAN == "count":
            self.left -= 1
        else:
            self.left = disk["end"] - now
        return self.left <= 0

def rings_at():
    app = App()
    if PLAN != "count":
        disk["end"] = 10  # the end of the timer
    for now in range(1, 16):
        if PLAN == "alarm" and now == disk["end"]:
            return now  # the system takes care of it
        if now in AWAY:  # suspended: none of its code runs
            if ENDED:
                app = None
            continue
        app = app or App()  # opened again, if it was ended
        if app.minute(now):
            return now`,
    run,
    tap: (k, s, inp) => k[0] === "p" ? { inp: { ...inp, plan: k.slice(2) } } : { inp: { ...inp, away: ALL.filter(n => n === +k ? !inp.away.includes(n) : inp.away.includes(n)) } },
    draw(s, { inp, code: C }) {
      const sh = [], rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], text = (x, y, v, cls) => sh.push({ s: "text", x, y, v, cls }), P = inp.plan, real = NEED - s.t, late = s.out === null ? null : s.out - NEED;
      for (const n of ALL) {
        const x = (n - 1) % 5 * 48, y = 16 + Math.floor((n - 1) / 5) * 60, z = inp.away.includes(n), over = n <= s.t, now = n >= s.on[0] && n <= s.on[1], v = s.see[n];
        text(x + 22, y - 9, n === 1 ? C ? "minute 1" : "song 1" : n === NEED ? C ? "10 due" : "10 ready" : String(n));
        sh.push({ s: "poly", k: "b" + n, pts: rect(x, y, 44, 34), cls: s.out === n ? n === NEED ? "ok" : "bad" : now ? "on" : over ? "seen" : z ? "dim" : "", tap: String(n), lbl: C ? `Minute ${n}: the user is ${z ? "away. Press to let them stay" : "in the app. Press to let them leave"}` : `Song ${n}: you're ${z ? "asleep. Press to stay awake" : "awake. Press to sleep through it"}` });
        text(x + 22, y + 17, over && v !== "z" ? v < 0 && !C ? "late" : String(v) : z ? C ? "away" : "zzz" : "", over || !z ? "" : "dim");
      }
      // on the right: what you think, what the clock says, and what is true
      const X = 299, right = (i, k, pic, v, cls) => { sh.push({ s: "pic", k, pic, x: X, y: 16 + i * 60, r: 28, cls }); text(X, 43 + i * 60, v); };
      right(0, "you" + (s.awake ? 1 : 0), C ? "chip" : s.awake ? "person" : "bed", s.step === "start" ? C ? "the app" : "you" : s.awake ? C ? `left = ${s.left}` : s.left > 0 ? `"${s.left} to go"` : s.left ? "\"too late!\"" : "\"zero!\"" : C ? s.gone ? "ended" : "suspended" : "asleep", s.look ? "seen" : "");
      right(1, "clock", "clock", C ? `now = ${s.t}` : clock(s.t));
      right(2, "oven", C ? "bell" : late === null ? "oven" : "cake", late !== null ? C ? late ? `rings ${late} late` : "rings on time" : late ? look(s.out) : "perfect" : C ? real > 0 ? `due in ${real}` : real ? `${-real} late` : "due now" : real > 0 ? `${real} to go` : real ? look(s.t) : "ready now", late !== null ? late ? "bad" : "ok" : s.look ? "seen" : "");
      const pl = [], has = { count: s.gone ? "gone" : C ? `left = ${s.left}` : `${Math.max(0, s.left)} to go`, end: C ? "end = 10" : "4:40", alarm: C ? "ring at 10" : "at 4:40" };
      PLANS.forEach(([k, n, p], i) => {
        const x = 58 + i * 115, me = P === k;
        pl.push({ s: "pic", k: "p" + k, pic: C ? p.c : p.e, x, y: 21, r: 32, cls: me ? "on" : "", tap: "p-" + k, lbl: `${C ? n.c : n.e}${me ? ", chosen" : ""}` }, { s: "text", x, y: 54, v: C ? n.c : n.e });
        if (me && s.step !== "start") pl.push({ s: "text", x, y: 69, v: has[k], cls: "on" });
      });
      const goes = n => n > 0 ? `${n} to go` : n ? `${-n} too late` : "ready";
      return [
        { t: "scene", k: "songs", h: 190, mw: 460, down: true, x: [0, 346], y: [0, 176], shapes: sh, can: C ? "Press a minute: is the user away?" : "Press a song: asleep or awake?", alt: C ? "Fifteen minutes, the app, the clock and the bell" : "Fifteen songs, you, the clock and the oven" },
        { t: "scene", k: "plans", cap: C ? `PLAN = "${P}"` : `Your plan: ${PLANS.find(p => p[0] === P)[1].e}`, h: 88, mw: 460, down: true, x: [0, 346], y: [0, 74], shapes: pl, alt: C ? "Three plans: count, end, alarm" : "Three plans: only count, note the time, ask Grandpa" },
        { t: "vars", k: "sum", more: true, items: C ? [["now", s.t], ["left", s.left === null || s.gone ? "-" : s.left], ["really left", real]] : [["songs played", s.t], ["you think", s.left === null ? "-" : s.awake ? goes(s.left) : "(asleep)"], ["really", goes(real)]] },
      ];
    },
    goals: [
      { n: { e: "Sleep through all of the first ten songs, and still get a perfect cake", c: "Let the user be away in all of the first ten minutes, and still ring on time" }, ok: x => x.end && x.inp.away.filter(n => n <= NEED).length === NEED && x.result === NEED, by: { inp: { plan: "alarm", away: ALL.slice(0, 10), ended: "no" } } },
      { n: { e: "Sleep through nine of the first ten songs, ask nobody, and still get a perfect cake", c: "Be away in nine of the first ten minutes, and still ring on time without an alarm" }, ok: x => x.end && x.inp.plan !== "alarm" && x.inp.away.filter(n => n <= NEED).length === NEED - 1 && x.result === NEED, by: { inp: { plan: "end", away: ALL.slice(0, 9), ended: "no" } } },
      { n: { e: "Sleep through only one single song, and still get a burnt cake", c: "Let the user be away for only one minute, and make the timer three minutes late or more" }, ok: x => x.end && x.inp.away.length === 1 && (x.result === null || x.result >= 13), by: { inp: { plan: "count", away: [4], ended: "yes" } } },
    ],
    think: ["Ask about everything that takes time: <b>who does it while nobody looks at the app?</b> Counting, waiting, asking again and again: all of that stops when the app is suspended.", "Write down facts, not a running count. \"Ready at 4:40\" stays right. \"Seven to go\" is wrong as soon as you miss one song.", "A note can't wake anybody. What has to happen at a certain time needs the system: an alarm, or a notification that's planned in advance.", "Test it the way people use it: start the timer, go to another app, and come back ten minutes later."],
    life: ["On a carton of milk there's a date, and not \"good for six more days\". So it's right whenever you look at it.", "The ticket from a parking machine shows the time when you have to be back. Nobody has to stand next to the car and count the minutes.", "In long swimming races, a helper at the edge of the pool counts the lengths. The swimmer only has to swim.", "Before you fall asleep on a train, you set an alarm. Counting the stations doesn't work with your eyes closed."],
    map: [["you on the sofa", "the app"], ["you're awake", "active: the app is on the screen, and its code runs"], ["you're asleep", "suspended: still in memory, but none of its code runs"], ["you've forgotten the number", "the system has ended the app, and its memory is gone"], ["the number in your head", co("self.left") + ", in memory"], ["the note: out at 4:40", co("disk[\"end\"]") + ", a time that was saved on the disk"], ["the clock on the wall", co("now") + ": the phone's clock, which never stops"], ["Grandpa takes the cake out", "the system makes the phone ring, because the app has asked for an alarm"]],
    limit: "The cake's numbers are made up, and in a real kitchen, the smell would tell you long before. A real app often gets a few more seconds before it's suspended, and on Android sometimes much more, but you can't count on that. When you come back, it looks at the clock at once, not only at the next full minute. If it was ended and had only counted in memory, it wouldn't even know that there was a timer: here, it starts again from 10. On the iPhone, the alarm can be a notification that's planned in advance: the system shows it by itself. On Android, it's an exact alarm of AlarmManager, which needs a permission: the system wakes a small piece of your app, and that piece rings. For a job that only has to run at some time, such as a backup, WorkManager is the better choice.",
    py: () => "rings_at()",
  });
})();
}
