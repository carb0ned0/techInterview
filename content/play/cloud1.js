// ==== cloud.iam ====
// How IAM decides about a request: one Deny is enough for a no, an SCP is only a limit, and without any Allow the answer is no. Everyday: a babysitter who goes only by the family's notes.
(() => {
  const co = t => `<code>${t}</code>`, and = (L, w = " and ") => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + w + L[L.length - 1], cap1 = t => t[0].toUpperCase() + t.slice(1);
  // five wishes, and the five requests they stand for: a: action, r: resource, kind: what the house rule would have to name, does: what the action is for
  const WISH = {
    berries: { kind: "food", does: "read a picture", the: "the berries", ask: "May I eat the berries?", pic: "berries", a: "s3:GetObject", r: "data/logo.png", cl: "logo.png", cp: "photo" },
    drums: { kind: "music", does: "send a message", the: "the drums", ask: "May I play the drums?", pic: "music", a: "sns:Publish", r: "news", cl: "news", cp: "megaphone" },
    "ice cream": { kind: "food", does: "read the keys", the: "the coffee ice cream", ask: "May I eat the coffee ice cream?", pic: "icecream", a: "s3:GetObject", r: "data/keys", cl: "keys", cp: "key" },
    bike: { kind: "a bike", does: "start a server", the: "Grandma's bike", ask: "May I ride Grandma's bike?", pic: "bike", a: "ec2:RunInstances", r: "instance/*", cl: "server", cp: "server" },
    cake: { kind: "food", does: "read the salaries", the: "the birthday cake", ask: "May I eat the big birthday cake?", pic: "cake", a: "s3:GetObject", r: "data/pay.csv", cl: "pay.csv", cp: "file" },
  };
  const WISHES = Object.keys(WISH);
  // Grandpa's note can say more or less: what is written on it, and the policy [effect, action, resource]
  const GRANDPA = { berries: ["eat the berries", ["Allow", "s3:GetObject", "data/logo.png"]], food: ["eat what you like", ["Allow", "s3:GetObject", "data/*"]], all: ["do what you like", ["Allow", "*", "*"]] }, NEXT = { food: "berries", berries: "none", none: "all", all: "food" };
  // the notes, in the order in which you read them
  const NOTE = {
    ice: { p: ["Deny", "s3:GetObject", "data/keys"], who: "the sticker on it", e: "On the ice cream: not for Finn!", pic: "tag", cp: "bucket" },
    cake: { p: ["Deny", "s3:GetObject", "data/pay.csv"], who: "the sticker on it", e: "On the cake: not today!", pic: "tag", cp: "bucket" },
    house: { e: "House rule: only food and music", pic: "house", cp: "office" },
    grandpa: { who: "Grandpa", pic: "paper", cp: "idcard" },
    bike: { p: ["Allow", "ec2:RunInstances", "*"], who: "Grandma", e: "Grandma: ride my bike", pic: "paper", cp: "idcard" },
  };
  const NOTES = Object.keys(NOTE), UP = ["ice", "cake", "house", "bike"], LIMIT = ["s3:*", "sns:*"];
  const fn = (t, p) => new RegExp("^" + p.split("*").map(x => x.replace(/[.]/g, "\\.")).join(".*") + "$").test(t);
  const isUp = (k, inp) => k === "grandpa" ? inp.grandpa !== "none" : inp.up.includes(k), pol = (k, inp) => k === "grandpa" ? GRANDPA[inp.grandpa][1] : NOTE[k].p;
  const scpOf = inp => inp.up.includes("house") ? LIMIT : ["*"], polOf = inp => NOTES.filter(k => k !== "house" && isUp(k, inp));
  // the real algorithm: which policies match, and what follows from them
  const decide = (w, inp) => {
    const W = WISH[w], hits = polOf(inp).filter(k => fn(W.a, pol(k, inp)[1]) && fn(W.r, pol(k, inp)[2])), has = e => hits.filter(k => pol(k, inp)[0] === e), no = has("Deny"), yes = has("Allow"), fits = scpOf(inp).find(p => fn(W.a, p));
    return { hits, no, yes, fits, ans: no.length ? "no: explicit deny" : !fits ? "no: outside the SCP" : yes.length ? "yes" : "no: default deny" };
  };
  const says = d => d.ans === "yes" ? "yes" : "no", START = { up: ["ice", "house", "bike"], grandpa: "food", wishes: WISHES };
  const of = (x, w) => { const i = x.inp.wishes.indexOf(w); return i < 0 || !x.result ? "" : x.result[i].slice(0, 2); };   // "ye", "no" or "" (not asked)

  PLAY({
    id: "cloud.iam",
    name: { e: "Nobody said no. Why can't Finn play the drums?", c: "Default deny, explicit deny, SCP: how IAM decides" },
    story: { e: "You're looking after Finn, who is six. His family is out, so you go only by their notes.", c: "A program works with a role. Every request is checked against all the policies that apply." },
    task: { e: "Say yes or no to each wish, going only by the notes. Then change the notes so that the cake is safe.", c: "Say how each request ends. Then change the policies so that the role can't read " + co("pay.csv") + "." },
    press: { e: "Press a note to take it down or put it up. Grandpa's note changes what it says.", c: "Press a policy to attach or detach it. The Allow for " + co("data/*") + " changes what it allows." },
    watch: { e: "Which notes speak about a wish? And when the answer is no, what is the reason?", c: "Which policies fit a request, and which line of the function decides?" },
    got: { e: "One no is enough, and if nobody says yes, the answer is no too. A house rule only says how far a yes may go. So more yes notes don't help when a no or the house rule is the reason.", c: "One matching Deny is enough, and without any Allow, the answer is no too. An SCP only limits what an Allow can give. So another Allow doesn't help when a Deny or the SCP is the reason." },
    quiz: { q: { e: "One note says yes to a wish, but the answer is still no. You write a second note that says yes. What happens?", c: "The role's policy allows a request, but it's refused. You give the role a second policy with the same Allow. What happens?" },
      opts: [{ e: "It's a yes now, because it's two against one", c: "It's allowed now, because it's two against one" }, { e: "Nothing, because there was a yes already", c: "Nothing, because the role had its Allow already" }, { e: "It's a yes now, because the newest note counts", c: "It's allowed now, because the newest policy counts" }], a: 1,
      why: { e: "A second yes adds nothing to the first. Somebody's no or the house rule must be the reason, and neither of them gives way to more yes notes. Look for that one first.", c: "A second Allow adds nothing to the first. Look for a Deny, or for a limit such as an SCP: neither of them gives way to more Allows." } },
    start: START,
    inputs: [
      { k: "grandpa", n: { e: "Grandpa's note", c: "The role's own policy" }, t: "pick", opts: [["berries", { e: "eat the berries", c: "data/logo.png" }], ["food", { e: "eat what you like", c: "data/*" }], ["all", { e: "do what you like", c: "* on *" }], ["none", { e: "no note", c: "none" }]] },
      { k: "up", n: { e: "Other notes that are up", c: "Other policies that apply" }, t: "many", opts: UP.map(k => [k, { e: NOTE[k].e, c: k === "house" ? "SCP: " + LIMIT.join(", ") : NOTE[k].p.join(" ") }]) },
      { k: "wishes", n: { e: "What Finn asks for", c: "Requests" }, t: "many", opts: WISHES.map(k => [k, { e: k, c: WISH[k].cl }]) },
    ],
    check: ({ wishes }) => wishes.length ? "" : "Choose at least one wish.",
    tries: [
      { n: { e: "Grandpa writes: \"Do what you like\"", c: "An administrator: Allow * on *" }, inp: { up: ["ice", "house", "bike"], grandpa: "all", wishes: WISHES } },
      { n: { e: "Nobody has left a note", c: "No policies at all" }, inp: { up: [], grandpa: "none", wishes: WISHES } },
    ],
    random(r) {
      for (let n = 0; n < 60; n++) {
        const up = UP.filter(() => r() < .6), grandpa = ["berries", "food", "food", "all"][Math.floor(r() * 4)], wishes = WISHES.filter(() => r() < .85), D = wishes.map(w => decide(w, { up, grandpa }).ans);
        if (wishes.length >= 3 && D.includes("yes") && new Set(D).size >= 3) return { up, grandpa, wishes };
      }
      return { up: ["cake", "house"], grandpa: "food", wishes: WISHES };
    },
    hint: { e: "Go to the last step first: there you see all the answers change at once.", c: "Go to the last step first: there you see all the answers change at once." },
    code: `from fnmatch import fnmatch as fits

def decide(action, resource, policies, scp):
    hits = []
    for effect, act, res in policies:
        if fits(action, act) and fits(resource, res):
            hits.append(effect)
    if "Deny" in hits:
        return "no: explicit deny"
    if not any(fits(action, a) for a in scp):
        return "no: outside the SCP"
    if "Allow" in hits:
        return "yes"
    return "no: default deny"

def check_all(requests, policies, scp):
    return [decide(*request, policies, scp)
            for request in requests]`,
    run(inp, add) {
      const s = { i: -1, told: false, done: {}, rule: false, end: false }, house = inp.up.includes("house"), asked = {}, L = inp.wishes, D = {}, P = polOf(inp), num = ["", "one", "two", "three", "four", "five"][L.length], wrote = k => k === "grandpa" ? GRANDPA[inp.grandpa][0] : NOTE[k].e.split(": ")[1];
      const once = (k, q) => asked[k] ? null : (asked[k] = 1, q), hit = r => co(`[${r.hits.map(k => `"${pol(k, inp)[0]}"`).join(", ")}]`), star = co(inp.grandpa === "all" ? "*" : "data/*");
      add(17, s, `Finn has ${num} ${L.length === 1 ? "wish" : "wishes"}, and you can't ask his family. ${P.length || house ? "So the notes decide, not you. For every wish, you read all of them." : "And there's no note at all. So what may he do?"}`,
        `The program makes ${num} ${L.length === 1 ? "request" : "requests"} with its role. ${P.length ? `${co("policies")} holds the policies of the role and of the bucket.` : `${co("policies")} is empty, because nobody has attached one.`} ${co("scp")} is a limit that the organisation sets for the whole account.`);
      L.forEach((w, i) => {
        const W = WISH[w], r = D[w] = decide(w, inp), first = L.slice(0, i).every(x => D[x].ans !== r.ans), ys = r.yes.map(k => NOTE[k].who), yes = ys.length > 1 ? `${and(ys)} say yes` : ys.length ? `${ys[0]} says yes` : "", quote = ys.length > 1 ? `${and(ys)} both say yes` : ys.length ? `${ys[0]} wrote "${wrote(r.yes[0])}", so that's a yes` : "";
        s.i = i; s.told = false;
        add(r.hits.length ? [4, 5, 6, 7] : P.length ? [4, 5, 6] : [4, 5], s,
          `Finn asks: "${W.ask}${!r.hits.length && first ? " Nobody said no!" : ""}" ${!r.hits.length ? `${first ? "That's true:" : "Again,"} no note speaks about ${W.the}.` : r.no.length ? `The sticker on it says no.${ys.length ? ` But ${quote}.` : " And nobody says yes."}` : `${quote}. And nobody says no.`}`,
          `The program wants to ${W.does}: ${co(W.a)} on ${co(W.r)}. ${!r.hits.length ? "No policy fits" : r.hits.length > 1 ? "Two policies fit" : `${co(pol(r.hits[0], inp)[2])} fits ${pol(r.hits[0], inp)[2] === "*" ? "every name" : pol(r.hits[0], inp)[2] === W.r ? "exactly" : "this name"}`}, so ${co("hits")} ${r.hits.length ? `is ${hit(r)}` : "stays empty"}.`);
        s.told = true; s.done[w] = r; if (r.ans === "no: default deny") s.rule = true;
        const q = r.ans === "no: default deny" ? once("def", { q: { e: `No note speaks about ${W.the}${house ? `, and ${W.kind} is in the house rule` : ""}. What do you say?`, c: `${co("hits")} is empty${house ? `, and ${co("scp")} has ${co(r.fits)}` : ""}. What does ${co("decide")} return?` },
          opts: [{ e: "Yes, because nobody has said no", c: "yes, because nothing denies it" }, ...(house ? [{ e: `Yes, because the house rule has ${W.kind} in it`, c: "yes, because the SCP allows it" }] : []), { e: "No, because nobody has said yes", c: "no, because nothing allows it" }], a: house ? 2 : 1,
          why: { e: "Silence isn't a yes. If somebody forgets a note, Finn only has to wait. If silence meant yes, everything that nobody thought of would be allowed.", c: "Silence isn't a yes. A forgotten Allow stops a program, and somebody notices it. If silence meant yes, everything that nobody thought of would be open." } })
          : r.no.length && r.yes.length ? once("deny", { q: { e: `${cap1(yes)}, the sticker says no. What counts?`, c: `${co("hits")} is ${hit(r)}. What counts?` },
            opts: [{ e: "The yes, because it's from his own grandpa", c: "The Allow, because it's the role's own policy" }, { e: "The no, because one is enough", c: "The Deny, because one is enough" }, { e: "The note that was written last", c: "The policy that was attached last" }], a: 1,
            why: { e: "Whoever wrote the no has a reason that the others may not know. The no has to hold, whatever anybody else writes.", c: "A Deny is there for what must never happen. Whoever writes it has to be able to rely on it, whatever other policies somebody adds later." } })
            : !r.no.length && !r.fits && r.yes.length ? once("scp", { q: { e: `${cap1(yes)}, and nobody says no. What do you say?`, c: `${co("hits")} is ${hit(r)}. What does ${co("decide")} return for ${co(W.a)}?` },
              opts: [{ e: `No, because ${W.kind} isn't in the house rule`, c: "no, because the SCP doesn't list it" }, { e: "Yes, because nobody says no", c: "yes, because there's no Deny" }, { e: `Yes, because ${ys.length > 1 ? "two people allow it" : ys[0] === "Grandma" ? "it's her own bike" : "he may do what he likes"}`, c: "yes, because the role's own policy allows it" }], a: 0,
              why: { e: "The house rule stands above the other notes. They can allow food and music, but nothing beyond that.", c: "An SCP stands above all the policies in the account. They can give the role what the SCP lists, but nothing beyond that." } })
              : r.ans === "yes" && w === "cake" ? once("wide", { q: { e: "The cake is for a party tomorrow, and Grandpa forgot about it. What do the notes say?", c: `Whoever wrote ${star} forgot about this file. What does ${co("decide")} return?` },
                opts: [{ e: "No, because no note names the cake", c: "no, because no policy names this file" }, { e: "No, because everybody knows what he meant", c: "no, because it's clear what was meant" }, { e: "Yes, because he may have what he likes", c: "yes, because the star stands for this file too" }], a: 2,
                why: { e: "A note says what is written on it, not what somebody had in mind. \"What you like\" is all that is there now, and all that comes in later.", c: "A policy means what is written in it, not what somebody had in mind. A star is everything that's there now, and everything that comes in later." } }) : null;
        const e = r.ans === "yes" ? w === "cake" ? "Yes. By the notes, he may eat all of it. Grandpa was thinking of a snack, but he wrote \"what you like\"." : `Yes. Nobody says no, ${house ? `${W.kind} is in the house rule` : "there's no house rule"}, and ${yes}.${first && house ? " It takes all three." : ""}`
          : r.no.length ? `No. One no is enough, however many say yes. ${w === "cake" ? "It was written by somebody who knows about the party tomorrow." : "It was written by somebody who knows: with coffee, Finn doesn't sleep."}`
            : !r.fits ? `No. The house rule stops at food and music, and no other note can go beyond it.${ys.length > 1 ? " So even two people who say yes don't change it." : ys.length ? " So this yes counts for nothing." : ""}`
              : first ? `No. Nobody has said yes, and silence isn't a yes.${house ? " The house rule isn't one either: it only says how far a yes may go." : ""}` : "No again: as long as nobody says yes, it stays a no.";
        const c = r.ans === "yes" ? `No ${co("Deny")}, ${house ? `${co(r.fits)} is in ${co("scp")}` : `${co("scp")} rules nothing out`}, and there is an ${co("Allow")}: ${co("yes")}.${w === "cake" ? ` Whoever wrote ${star} was ${inp.grandpa === "all" ? "in a hurry" : "thinking of pictures"}. It opens the salaries too.` : ""}`
          : r.no.length ? `${co('"Deny" in hits')} is asked first, so the function returns here. Whether there's an ${co("Allow")} too doesn't matter any more.`
            : !r.fits ? `Nothing in ${co("scp")} fits ${co(W.a)}, so the answer is no${ys.length ? `, although a policy allows it. An ${co("Allow")} can only give what the SCP leaves open` : ""}.`
              : `No ${co("Deny")}, but no ${co("Allow")} either: the last line answers.${house ? ` ${co("scp")} has ${co(r.fits)}, but an SCP gives nothing. It only sets the limit.` : ""}`;
        add(r.ans === "yes" ? [8, 10, 12, 13] : r.no.length ? [8, 9] : !r.fits ? [8, 10, 11] : [8, 10, 12, 14], s, e, c, q);
      });
      s.i = -1; s.end = true;
      const by = a => L.filter(w => D[w].ans === a), Y = by("yes"), dn = by("no: explicit deny"), sc = by("no: outside the SCP"), df = by("no: default deny"), E = (W, x) => and(W.map(w => "the " + w), x), C = (W, x) => and(W.map(w => co(WISH[w].cl)), x), save = Y.includes("cake");
      const why = [dn.length && `there's a no on ${E(dn)}`, sc.length && `${E(sc)} goes beyond the house rule`, df.length && `nobody has said yes to ${E(df, " or ")}`].filter(Boolean), whyC = [dn.length && `an explicit deny closes ${C(dn)}`, sc.length && `the SCP rules out ${C(sc)}`, df.length && `nothing allows ${C(df, " or ")}`].filter(Boolean);
      add(17, s, `Finn gets ${Y.length ? E(Y) : "nothing"}.${why.length ? ` ${cap1(and(why, ", and "))}.` : ""} ${save ? "Now press a note: can you save the cake?" : "Now press a note: which answers change?"}`,
        `Allowed: ${Y.length ? C(Y) : "nothing"}.${whyC.length ? ` ${cap1(and(whyC, ", and "))}.` : ""} ${save ? `Now press a policy: can you close ${co("pay.csv")}?` : "Now press a policy: which answers change?"}`);
      return L.map(w => D[w].ans);
    },
    draw(s, { inp, code: C }) {
      const w = s.i >= 0 ? inp.wishes[s.i] : null, r = w ? decide(w, inp) : null, G = GRANDPA[inp.grandpa], N1 = GRANDPA[NEXT[inp.grandpa]];
      const words = k => k === "house" ? C ? "scp: " + scpOf(inp).join(", ") : NOTE.house.e : k === "grandpa" ? C ? G ? G[1].join(" ") : "no policy of its own" : `Grandpa: ${G ? G[0] : "no note"}` : C ? NOTE[k].p.join(" ") : NOTE[k].e;
      const line = k => {
        const N = NOTE[k], on = isUp(k, inp); let cls = "", sub;
        if (C && k === "house" && !on) sub = "no limit";
        else if (!on) { cls = "dim"; sub = k === "grandpa" ? undefined : C ? "detached" : "not up"; }
        if (k === "house" && on && r && s.told && !r.no.length) { sub = r.fits ? "fits" : "stop"; cls = r.fits ? "seen" : "bad"; }
        if (r && r.hits.includes(k)) { const yes = pol(k, inp)[0] === "Allow"; sub = yes ? "yes" : "no"; cls = !s.told ? "on" : yes ? r.ans === "yes" ? "ok" : "" : "bad"; }
        const press = k === "grandpa" ? `Change it to: ${N1 ? C ? N1[1].join(" ") : N1[0] : C ? "no policy" : "no note"}` : on ? C ? "Detach it" : "Take it down" : C ? "Attach it" : "Put it up";
        return { k, pic: C ? N.cp : N.pic, v: words(k), sub, cls, tap: k, lbl: `${words(k)}${sub ? ", " + sub : ""}. ${press}` };
      };
      const show = NOTES.filter(k => s.end || isUp(k, inp) || C && k === "house"), dflt = r && s.told && r.ans === "no: default deny";
      return [
        { t: "cells", k: "wish", cap: C ? "requests" : "What Finn wants", items: inp.wishes.map(k => { const d = s.done[k]; return { k, pic: C ? WISH[k].cp : WISH[k].pic, v: d ? says(d) : "?", sub: C ? WISH[k].cl : k, cls: k === w && !s.told ? "on" : d ? d.ans === "yes" ? "ok" : "bad" : "" }; }) },
        { t: "lines", k: "notes", prose: !C, cap: C ? "policies and scp" : "The notes", empty: "no notes", items: show.map(line).concat(s.rule ? [{ k: "rule", pic: "hand", v: C ? "no Allow: default deny" : "Nobody says yes? Then no", sub: dflt ? "no" : undefined, cls: dflt ? "bad" : "" }] : []) },
        { t: "table", k: "why", more: true, cap: C ? "What decide looked at" : "What you looked at", cols: C ? ["request", "Deny", "scp", "Allow", "answer"] : ["Wish", "No?", "House", "Yes?", "Answer"], rows: inp.wishes.filter(k => s.done[k]).map(k => { const d = s.done[k]; return { k, cells: [C ? WISH[k].cl : k, d.no.length ? "yes" : "-", d.fits ? "fits" : "stop", d.yes.length ? "yes" : "-", says(d)] }; }), empty: "nothing yet" },
      ];
    },
    tap(k, s, inp) { if (k === "grandpa") inp.grandpa = NEXT[inp.grandpa]; else inp.up = UP.filter(x => x === k ? !inp.up.includes(x) : inp.up.includes(x)); return { inp }; },
    goals: [
      { n: { e: "Make the cake safe by changing only one note. Finn still gets his berries", c: "Close pay.csv by changing only one policy. logo.png stays allowed" }, ok: x => x.end && of(x, "berries") === "ye" && of(x, "cake") === "no" && UP.filter(k => START.up.includes(k) !== x.inp.up.includes(k)).length + (x.inp.grandpa !== START.grandpa) === 1, by: { inp: { up: ["ice", "house", "bike"], grandpa: "berries", wishes: WISHES } } },
      { n: { e: "Finn gets the berries and nothing else, although no note says no", c: "Only logo.png is allowed, although no policy has a Deny" }, ok: x => x.end && x.inp.wishes.length === 5 && of(x, "berries") === "ye" && WISHES.slice(1).every(w => of(x, w) === "no") && !x.inp.up.includes("ice") && !x.inp.up.includes("cake"), by: { inp: { up: ["house", "bike"], grandpa: "berries", wishes: WISHES } } },
      { n: { e: "Say yes to the bike, but no to the ice cream and the cake", c: "Allow ec2:RunInstances, but keep keys and pay.csv closed" }, ok: x => x.end && of(x, "bike") === "ye" && of(x, "ice cream") === "no" && of(x, "cake") === "no", by: { inp: { up: ["ice", "cake", "bike"], grandpa: "food", wishes: WISHES } } },
    ],
    think: ["Access denied? Ask three things in this order: <b>does something deny it, is there a limit above it, or has nobody allowed it?</b> Only the last one is repaired with another Allow for the role.", "Read every star as \"and all that comes in later\". Would you still sign it?", "Write a Deny for what must never happen, whatever others write. For everything else, leaving out the Allow is enough."],
    life: ["A road sign says 100. That's the most you may drive there, but it doesn't give you a driving licence.", "On a school trip to the pool, nobody swims without a signed form. And one note from a doctor is enough for a no.", "A new app on your phone can't use the camera until you have said yes. If you say nothing, it stays off."],
    map: [["Finn, who wants something", "The role that a program works with"], ["A wish", "A request: an action and a resource"], ["You, reading all the notes each time", "IAM: <code>decide</code> runs for every request"], ["A note for Finn", "A policy attached to the role"], ["A sticker on the thing itself", "A policy on the resource, here on the bucket"], ["The house rule: only this, nothing more", "The SCP: it limits, and gives nothing"], ["Nobody said yes", "Default deny"], ["One no is enough", "An explicit <code>Deny</code>"]],
    limit: "You would use your head and save the cake. IAM can't: it only compares names. They're shortened here, in full it's arn:aws:s3:::data/pay.csv. Real policies can also have conditions, and there are more limits than the SCP, for example a permission boundary. Many SCPs are written the other way round: they allow everything and deny a few things. And between two accounts, both sides have to say yes.",
    py: inp => `check_all(${JSON.stringify(inp.wishes.map(w => [WISH[w].a, WISH[w].r]))}, ${JSON.stringify(polOf(inp).map(k => pol(k, inp)))}, ${JSON.stringify(scpOf(inp))})`,
  });
})();
// ==== cloud.vm ====
// What containers share and what only a virtual machine separates, and what each new kernel costs. Everyday: five fish on a shelf with eight places, behind nets in one tank or in tanks of their own.
(() => {
  const co = t => `<code>${t}</code>`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], cap1 = t => t[0].toUpperCase() + t.slice(1), num = n => ["no", "one", "two", "three", "four", "five", "six", "seven", "eight"][n];
  // the five fish, and the five apps they stand for. The new one can't be trusted, the sea fish needs other water (another kernel)
  const FISH = [{ e: "Dot", c: "shop", pic: "cart" }, { e: "Zip", c: "blog", pic: "file" }, { e: "Pip", c: "mail", pic: "letter" }, { e: "the new fish", s: "new", c: "guest", pic: "terminal" }, { e: "the sea fish", s: "sea fish", c: "vpn", pic: "router", salt: true }];
  const NEW = 3, SEA = 4, HOST = 8, KIND = { big: [1, 40], tiny: [.1, 1] }, r1 = v => +v.toFixed(1);
  // tank 1 is running already. The others are numbered in the order of the fish that live in them
  const tidy = at => { const m = { 1: 1 }; let n = 1; return at.map(t => m[t] || (m[t] = ++n)); };
  const plan = at => { const T = [[5, []]]; at.forEach((t, i) => { T[t - 1] = T[t - 1] || [FISH[i].salt ? 6 : 5, []]; T[t - 1][1].push(i); }); return T; };
  // press a fish: tank 1, then every tank with others in it (in the order of these others), then a new one of its own, then tank 1 again.
  // The sea fish and the others never try each other's tank: it would be refused again, and the press would seem to do nothing
  const next = (at, i) => {
    const stops = [1]; at.forEach((t, j) => { if (j !== i && j !== SEA && i !== SEA && !stops.includes(t)) stops.push(t); });
    const p = stops.indexOf(at[i]);   // -1: it has a tank of its own
    return tidy(at.map((t, j) => j !== i ? t : p < 0 ? 1 : stops[p + 1] || 99));
  };
  const START = { at: [1, 1, 1, 1, 1], size: "big" };

  PLAY({
    id: "cloud.vm",
    name: { e: "Every fish has its own corner. Why are they all ill?", c: "VMs and containers: how far does a break-in get?" },
    story: { e: "Five fish, and they bite. So each one gets a corner behind a net, or a tank of its own. Your shelf has eight places.", c: "Five apps and a machine with 8 GB. Each app runs in a container: with others on one kernel, or in a VM of its own." },
    task: { e: "Find water for all five fish, so that only the new one is ill and nobody is left in a bag.", c: "Start all five apps, so that a break-in by " + co("guest") + " reaches no other app." },
    press: { e: "Press a fish to put it into the next tank, or into a new one of its own.", c: "Press an app to move it to the next virtual machine, or to a new one of its own." },
    watch: { e: "What stops at a net, and what stops only at the glass?", c: "What stops at the wall of a container, and what stops only at another kernel?" },
    got: { e: "A net holds a fish, but not the water. So corners are fine for fish that belong together. One that may be ill or needs other water gets a tank of its own, and that costs one more filter, and time.", c: "Containers don't see each other's processes, but they share one kernel. That's fine for apps that belong together. Code you don't trust, or that needs another kernel, gets a VM, which costs memory and time to boot." },
    quiz: {
      q: { e: "Your neighbour goes on holiday and brings you her two fish. All fish should stay healthy, with as few filters as possible. Where do hers go?", c: "A customer gives you two of its programs to run. You don't trust them. What's the cheapest way that's safe for your own apps?" },
      opts: [{ e: "In your tank, because nets keep them apart from yours", c: "Two containers next to your apps, because they're separate" }, { e: "Together in one extra tank, because they share water at home", c: "One VM for the two, because they belong together anyway" }, { e: "In two extra tanks, because every fish needs its own", c: "Two VMs, because every program needs a kernel of its own" }],
      a: 1,
      why: { e: "Her two have always shared their water, so a wall between them protects nobody. But they have never met yours. That's where the glass belongs, and a net isn't enough for that.", c: "Both programs belong to the same customer, so a wall between them protects little. The wall belongs between that customer and you, and a container isn't enough for that." },
    },
    start: START,
    inputs: [
      { k: "at", n: { e: "Tank of each fish", c: "VM of each app" }, t: "list" },
      { k: "size", n: { e: "Filters", c: "Kind of VM" }, t: "pick", opts: [["big", { e: "big filters", c: "normal VMs" }], ["tiny", { e: "tiny filters", c: "micro-VMs" }]] },
    ],
    fix(inp) { if (inp.at.length === 5 && inp.at.every(t => Number.isInteger(t) && t > 0)) inp.at = tidy(inp.at); return inp; },
    check: ({ at }) => at.length === 5 && at.every(t => Number.isInteger(t) && t > 0 && t < 7) ? "" : "Write five numbers from 1 to 6: one for each of the five, in the order of the picture.",
    tries: [
      { n: { e: "A tank for each fish", c: "A VM for each app" }, inp: { at: [1, 2, 3, 4, 5], size: "big" } },
      { n: { e: "All in one tank, with a tiny filter", c: "All in one micro-VM" }, inp: { at: [1, 1, 1, 1, 1], size: "tiny" } },
    ],
    random(r) { const at = tidy([0, 1, 2, 3, 4].map(i => r() < (i < NEW ? .55 : .3) ? 1 : 2 + Math.floor(r() * 4))); return { at: new Set(at).size < 2 ? [1, 1, 2, 2, 3] : at, size: r() < .65 ? "big" : "tiny" }; },
    hint: { e: "Go to the last step first. There you see what every change does at once.", c: "Go to the last step first. There you see what every change does at once." },
    code: ({ size }) => `HOST = 8                 # GB of memory on this machine
SYSTEM, BOOT = ${size === "tiny" ? "0.1, 1 " : "1, 40  "}  # GB and seconds for each system
APP, START = 1, 1        # GB and seconds for each app
NEEDS = {"vpn": 6}       # the other apps run on kernel 5

def start(vms):
    free, boot, ready = HOST, 0, 0  # one VM runs already
    running = []
    for kernel, apps in vms:
        if free < SYSTEM + APP:
            break
        free -= SYSTEM
        inside = []
        for app in apps:
            if NEEDS.get(app, 5) == kernel and free >= APP:
                free -= APP
                inside.append(app)
                ready = max(ready, boot + START)
        running.append(inside)
        boot = BOOT
    return running, free, ready

def reached(running, app):
    for inside in running:
        if app in inside:
            return inside            # they all use one kernel
    return []`,
    run(inp, add) {
      const [SYS, BOOT] = KIND[inp.size], tiny = inp.size === "tiny", T = plan(inp.at), asked = {}, once = (k, q) => asked[k] ? null : (asked[k] = 1, q);
      const s = { T: [], bag: [0, 1, 2, 3, 4], free: HOST, ready: 0, hot: [], fresh: -1, ill: null, sick: false }, E = L => and(L.map(i => FISH[i].e)), C = L => and(L.map(i => co(FISH[i].c))), one = (L, a, b) => L.length > 1 ? b : a;
      const used = () => { const v = r1(HOST - s.free); return v % 1 ? String(v) : num(v); }, gb = v => co(`${r1(v)} GB`), hours = h => h === 1 ? "one hour" : h === 2 ? "two hours" : `${h} hours`;
      const move = L => { for (const i of L) { s.bag = s.bag.filter(x => x !== i); s.T[s.T.length - 1][1].push(i); s.free -= 1; } s.hot = L; };
      let boot = 0, late = [];
      s.free -= SYS; s.T.push([5, []]);
      add([7, 8, 9, 10, 12, 13], s,
        `Five fish are waiting in bags, and your shelf has eight places. One tank is running already, with fresh water, and ${tiny ? "its tiny filter takes up hardly any room" : "its filter takes up one place"}.${T[0][1].length ? "" : " In your plan, nobody moves in there."}`,
        `${co("vms")} is your plan: a kernel and a list of apps for each virtual machine. The first one is running already. Its own system takes ${gb(SYS)} of the 8, before any app has started.`);
      T.forEach(([water, who], j) => {
        if (late.length) return;
        const own = who.filter(i => i < NEW), APPS = [14, 15, 16, 17, 18]; let lead = false;   // lead: the tank is set up and moved into in one step
        if (j) {
          const left = r1(s.free), rest = T.slice(j).flatMap(t => t[1]), sea = water === 6;
          if (s.free < SYS + 1) {
            late = rest; s.hot = rest; s.fresh = -1;
            add([9, 10, 11], s,
              `There's no room for another tank: it needs two places, one for the filter and one for a fish, and ${left ? "only one is" : "none is"} left. So ${E(rest)} ${one(rest, "has", "have")} to wait. The filters alone take up ${num(s.T.length)} places.`,
              `Another virtual machine doesn't fit: ${co("SYSTEM + APP")} is 2 GB, and ${co("free")} is ${left}. So the loop stops, and ${C(rest)} ${one(rest, "isn't", "aren't")} started. The systems alone take ${gb(s.T.length * SYS)}.`,
              once("room", { q: { e: `${cap1(E(rest))} ${one(rest, "is", "are")} left. Is there room for one more tank?`, c: `${C(rest)} ${one(rest, "is", "are")} left. Does one more virtual machine fit?` },
                opts: [{ e: "Yes, because there are eight places for five fish", c: "Yes, because 5 apps need only 5 of the 8 GB" }, { e: "No, because every filter has taken a place too", c: "No, because every system has taken memory too" }],
                a: 1, why: { e: "A fish in a tank of its own costs two places: one for the fish and one for its filter.", c: "An app in a VM of its own costs twice here: 1 GB for the app and 1 GB for its system." } }));
            return;
          }
          s.free -= SYS; s.T.push([water, []]); s.fresh = j; s.hot = []; boot = BOOT; lead = tiny || j > 1;
          if (!lead) add([19, 20, 9, 10, 12, 13], s, `A second tank for ${E(who)}${sea ? ", with salt water" : ""}. It needs a filter of its own, and that takes up a place. And the new water needs 40 hours until it's clean and warm.`,
            `The second virtual machine boots a system with a kernel of its own${sea ? ", and this time it's kernel 6" : ""}. That costs 1 GB, and ${co("boot")} is 40 seconds from now on.`);
        }
        const put = (L, e, c, q) => { move(L); s.ready = Math.max(s.ready, boot + 1); add(lead ? [9, 10, 12, 13, ...APPS] : APPS, s, e, c, q); lead = false; };
        const small = ["The filter is tiny, so it takes up hardly any room. And such a small tank is clean and warm after one hour.", `It's a micro-VM: ${co("SYSTEM")} is only 0.1 GB, and ${co("BOOT")} is 1 second.`];
        if (!j && own.length) {
          const [a, ...more] = own;
          put([a], `${FISH[a].e} moves in. That takes one more place, and one hour until ${FISH[a].e} has got used to the water. Filter and warm water are there already.`,
            `${C([a])} starts in a container. That's an ordinary process which sees only its own files and its own network. The kernel is running already, so this costs 1 GB and 1 second.`);
          if (more.length) put(more, `${E(more)} ${one(more, "moves", "move")} in too, behind ${one(more, "a net", "nets")}, because these fish bite. ${one(more, "It needs", "They need")} no filter of ${one(more, "its", "their")} own: one cleans the water for all of them.`,
            `${C(more)} ${one(more, "starts", "start")} too, ${one(more, "", "each ")}in a container of its own. ${one(more, "It needs", "They need")} no second system: all containers here use the kernel that's running.`);
        } else if (own.length) {
          const two = own.length > 1;
          put(own, !lead ? two ? `${E(own)} move in, with ${own.length > 2 ? "nets" : "a net"} in between. They share this filter and this water.` : `${E(own)} moves in. Nobody else is in this water, so no net is needed.`
            : j === 1 ? `A second tank for ${E(own)}. ${small[0]}` : tiny ? `One more tank for ${E(own)}. With a tiny filter, that costs hardly more than a corner.` : `One more tank for ${E(own)}: one more filter, and one more place for it. All tanks are filled at the same time, so it's still 40 hours.`,
          !lead ? two ? `${C(own)} start here, each in a container of its own. They share this system and its kernel.` : `${C(own)} starts here. No other app uses this kernel.`
            : j === 1 ? `A second virtual machine for ${C(own)}, with a kernel of its own. ${small[1]}` : tiny ? `One more micro-VM for ${C(own)}. A kernel of its own costs hardly more than a container now.` : `One more virtual machine for ${C(own)}: 1 GB more for its system. They all boot at the same time, so ${co("boot")} stays 40.`);
        }
        if (who.includes(NEW)) put([NEW], lead ? `${j === 1 ? "A second" : "One more"} tank for the new fish: it's from a market, and nobody knows if it's healthy. ${j === 1 ? small[0] : "Here it has the water for itself."}`
          : `The new fish is from a market, and nobody knows if it's healthy. ${own.length ? "It gets a corner like the others, with a net in between." : j ? "Here it has the water for itself." : "It gets the tank that's running, and nobody else is in there."}`,
        lead ? `${j === 1 ? "A second" : "One more"} virtual machine, for ${co("guest")}: code from a stranger that nobody has checked. ${j === 1 ? small[1] : "Here it has the kernel for itself."}`
          : `${co("guest")} is code from a stranger, and nobody has checked it. ${own.length ? "It gets a container like the others." : j ? "Here it has the kernel for itself." : "It starts in the VM that's running, and nobody else is in there."}`);
        if (who.includes(SEA)) {
          if (water === 6) put([SEA], lead ? `${j === 1 ? "A second" : "One more"} tank for the sea fish, with salt water. ${j === 1 ? small[0] : "The fresh water next door doesn't matter, because there's glass in between and not a net."}` : "The sea fish moves in. The fresh water next door doesn't matter, because there's glass in between and not a net.",
            lead ? `${j === 1 ? "A second" : "One more"} virtual machine for ${co("vpn")}, with kernel 6. ${j === 1 ? small[1] : "Kernel 5 next door doesn't matter: each virtual machine brings a kernel of its own."}` : `${co("vpn")} starts here. This machine now runs kernel 5 and kernel 6 at the same time, because each virtual machine brings its own.`);
          else {
            const here = who.filter(i => i !== SEA); s.hot = [SEA]; s.fresh = -1;
            if (here.length) add([14, 15], s, "The sea fish can't move in here. It needs salt water, and a net doesn't hold water back: it's the same in every corner of a tank. So the sea fish stays in its bag.",
              `${co("vpn")} needs kernel 6, and this virtual machine runs kernel 5. A container brings its own files, but no kernel. So ${co("vpn")} isn't started.`,
              once("salt", { q: { e: `${s.free < 1 ? "" : "There's still room on the shelf. "}Can the sea fish have a corner in this tank?`, c: `${s.free < 1 ? "" : "There's memory left. "}Can ${co("vpn")} run in a container here? It needs kernel 6.` },
                opts: [{ e: "Yes, with some salt in its corner", c: "Yes, because a container brings its own kernel" }, { e: "No, because all corners have the same water", c: "No, because all containers use the same kernel" }, { e: "Yes, because its corner is its own", c: "Yes, because a container runs anywhere" }],
                a: 1, why: { e: `Salt in one corner would soon be everywhere. And then ${E(here)} couldn't live here any more.`, c: "The kernel is the part that all containers of a system share. Another kernel needs another system, and so a virtual machine." } }));
            else add([14, 15], s, "The sea fish can't have the tank that's running. It needs salt water, and the water in there is fresh. So it stays in its bag.", `${co("vpn")} can't start in the VM that's running. It needs kernel 6, and a container brings its own files, but no kernel.`);
          }
        }
      });
      const inWater = s.T.flatMap(t => t[1]), n = inWater.length, tanks = s.T.length, all = n === 5 ? "All five" : cap1(num(n));
      s.hot = []; s.fresh = -1;
      add(late.length ? [21] : [19, 20, 21], s,
        tanks === 1 ? `${all} fish have water now. That took ${used()} places and only one hour, because they share one filter and water that was warm already.` : `${all} fish have water now, after ${hours(s.ready)}. ${tiny ? `The ${num(tanks)} filters together take up only ${r1(tanks * SYS)} places.` : `The filters alone take up ${num(tanks)} places. That's the price of separate water.`}`,
        tanks === 1 ? `${n} apps run, ${co("free")} is ${gb(s.free)}, and all are ready after 1 second. That's the strong side of containers: one system for all of them, and nothing to boot.` : `${n} apps run, and the last one is ready after ${s.ready} seconds. ${tiny ? `The ${tanks} systems together take only ${gb(tanks * SYS)}.` : `The ${tanks} systems alone take ${gb(tanks * SYS)}. That's the price of separate kernels.`}`);
      const home = s.T.find(t => t[1].includes(NEW)), ill = home ? home[1].slice() : [NEW], hit = ill.filter(i => i !== NEW), mates = E(hit), next = hit[hit.length - 1];
      s.sick = true; s.hot = [NEW]; s.ill = [NEW];
      if (home) {
        if (hit.length) add([24, 25], s, `Now the worst case: the new fish is ill. It can't get to ${mates}, because ${one(hit, "a net holds", "the nets hold")} it.`,
          `Now the worst case: ${co("guest")} attacks. It can't open the files of ${C(hit)} or stop ${one(hit, "its", "their")} processes. It doesn't even see them.`);
        s.ill = ill;
        add(hit.length ? [26] : [24, 25, 26], s,
          hit.length ? `But water flows through every net, and the illness is in the water. So ${mates} ${one(hit, "is", "are")} ill too, although ${one(hit, "it has", "each one has")} a corner of its own.` : "Now the worst case: the new fish is ill. But no other fish is in its water, and nothing gets through the glass.",
          hit.length ? `But ${one(hit, "both", "they all")} call the same kernel. If it has a hole, ${co("guest")} breaks through it and out of its container. Then it reaches everything on this kernel: ${C(hit)} too.` : `Now the worst case: ${co("guest")} breaks into its kernel. But no other app uses this one, so ${co("reached")} finds only ${co("guest")} itself.`,
          once("ill", hit.length ? {
            q: { e: "Who else gets ill?", c: `The kernel has a hole, and ${co("guest")} knows it. Which other apps can it reach?` },
            opts: [{ e: "Nobody, because the net holds the new fish", c: "None, because it's locked in its container" }, ...(hit.length > 1 ? [{ e: `Only ${FISH[next].e}, because ${FISH[next].e} is right next to it`, c: `Only ${FISH[next].c}, because it started just before` }] : [{ e: "Every fish on the shelf, in all the tanks", c: "Every app on this machine" }]), { e: `${mates}, because ${one(hit, "it has", "they have")} the same water`, c: `${and(hit.map(i => FISH[i].c))}, because ${one(hit, "it uses", "they use")} the same kernel` }],
            a: 2, why: { e: "A net is made to hold fish. It was never made to hold what is in the water.", c: "The walls between containers are built by the kernel itself. Whoever controls the kernel doesn't have to care about them." },
          } : {
            q: { e: "The new fish is ill. Who else gets ill?", c: `${co("guest")} breaks into its kernel. Which other apps can it reach?` },
            opts: [{ e: "Nobody, because no other fish has the same water", c: "None, because no other app uses this kernel" }, { e: "The fish in the next tank, because it's so close", c: "The apps in the next VM, because it's the same machine" }, { e: "Everybody, because it's one shelf", c: "All of them, because it's one machine" }],
            a: 0, why: { e: "It isn't about being close. What counts is who shares the water.", c: "The machine is shared, but each VM has a kernel of its own. The attacker would need a second hole, in the hypervisor." },
          }));
      } else add([24, 25, 27], s, "Now the worst case: the new fish is ill. It's still in its bag, so no other fish has the same water. But it can't stay in there for long.", `Now the worst case: ${co("guest")} is an attacker. It was never started, so it reaches nobody. But it doesn't do its job either.`);
      // the end: what is good about this plan, what isn't, and what to try
      s.hot = [];
      const sea = s.bag.includes(SEA) && !late.includes(SEA), solo = s.T.every(t => t[1].length < 2), good = !s.bag.length && !hit.length, places = r1(s.free);
      const bad = [hit.length ? [`${mates} ${one(hit, "is", "are")} ill, because ${one(hit, "it shares", "they share")} the water with the new fish${tiny ? ", and a tiny filter doesn't change that" : ""}.`, `A break-in by ${co("guest")} reaches ${C(hit)}, because they share a kernel${tiny ? ", and a small VM doesn't change that" : ""}.`] : home ? ["Only the new fish is ill.", `A break-in by ${co("guest")} reaches nobody else.`] : null,
        late.length ? [`${home && !hit.length ? "But " + E(late) : cap1(E(late))} ${one(late, "is still in its bag", "are still in their bags")}, because so many filters leave no room.`, `${home && !hit.length ? "But " : ""}${C(late)} ${one(late, "isn't", "aren't")} running, because so many systems leave no memory.`] : null,
        sea ? [`${home && !hit.length ? "But the" : "The"} sea fish is still in its bag, because there's no salt water for it.`, `${home && !hit.length ? "But " : ""}${co("vpn")} isn't running, because it needs another kernel.`] : null].filter(Boolean);
      const end = !good ? [bad.map(x => x[0]).join(" ") + " Press a fish to move it: which ones need their own water?", bad.map(x => x[1]).join(" ") + " Press an app to move it: which ones need their own kernel?"]
        : solo ? [`Only the new fish is ill, every fish has water of its own, and ${places} places are still free. With tiny filters, a tank costs hardly more than a corner.`, `Every app has a kernel of its own, and ${gb(s.free)} are still free. That's why AWS Lambda normally uses micro-VMs: thousands of strangers, and a wall around each of them.`]
          : s.T[0][1].includes(NEW) ? ["All five have water, and only the new fish is ill. It kept the old tank, and the others moved out. That works just as well: what counts is who shares the water.", `All five apps run, and a break-in by ${co("guest")} reaches nobody else. It kept the first VM, and the others moved out. That works just as well: what counts is who shares a kernel.`]
            : [`All five have water, and only the new fish is ill. Two have a good reason for a tank of their own: one may be ill, and one needs salt. ${tiny ? `And ${places} places are still free.` : "The others can share a filter."}`, `All five apps run, and a break-in by ${co("guest")} reaches nobody else. Two have a good reason for a VM of their own: one isn't trusted, and one needs another kernel. The others share.`];
      add(null, s, end[0], end[1], !tiny && !solo && !good ? once("each", { q: { e: "What if each of the five gets a tank of its own?", c: "What if each of the five gets a virtual machine of its own?" },
        opts: [{ e: "One stays in its bag, because of all the filters", c: "One doesn't start, because of all the systems" }, { e: "All five fit, because the shelf has eight places", c: "All five fit, because there are 8 GB" }, { e: "All five fit, it only takes longer", c: "All five fit, it only takes longer" }],
        a: 0, why: { e: "A fish and its filter take two places. Four of these tanks fill the shelf, and the fifth fish has to wait.", c: "An app and its system take 2 GB. Four of these machines fill the 8 GB, and the fifth app isn't started." } }) : null);
      const run = s.T.map(t => t[1].map(i => FISH[i].c));
      return [run, +s.free.toFixed(3), s.ready, home ? ill.map(i => FISH[i].c) : []];
    },
    draw(s, { inp, code: C }) {
      const P = 43, X0 = 1, [SYS] = KIND[inp.size], TOP = 14, WAT = 24, FLOOR = 88, mix = (c, p) => `color-mix(in srgb, ${c} ${p}%, var(--card))`, S = [], name = i => C ? FISH[i].c : FISH[i].s || FISH[i].e;
      const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tag = (k, x, y, v) => S.push({ s: "line", k, a: [x - 1, y + 7], b: [x + 1, y + 7], line: "transparent", v }), isIll = i => s.ill && s.ill.includes(i);
      // a place to press: a box whose hand sits in its lower right corner
      const press = (i, x, y, w, h) => S.push({ s: "poly", k: "tap" + i, pts: [[x, y], [x + w, y], ...Array(7).fill([x + w, y + h]), [x, y + h]], fill: "transparent", ...(s.hot.includes(i) ? { cls: "on" } : { line: "transparent" }), tap: "f" + i, lbl: `${name(i)}: ${C ? "move it to the next virtual machine" : "put it into the next tank"}` });
      S.push({ s: "poly", k: "board", pts: box(0, FLOOR + 1, 346, 8), fill: mix("#a9713a", 60), line: mix("#7a4d22", 80) });
      for (let k = 1; k < HOST; k++) S.push({ s: "line", k: "mark" + k, a: [X0 + k * P, FLOOR + 2], b: [X0 + k * P, FLOOR + 8], line: mix("#7a4d22", 80) });
      let x = X0; const alt = [];
      s.T.forEach(([water, who], j) => {
        const bare = SYS < 1 && !who.length, w = bare ? 22 : P * (SYS + who.length), a = x + 2.5, b = x + w - 2.5, bad = s.sick && s.ill.some(i => who.includes(i)) && (who.length < 2 || s.ill.length > 1), x1 = x + SYS * P;
        S.push({ s: "poly", k: "w" + j, pts: box(a, WAT, b - a, FLOOR - WAT), fill: bad ? mix("#8d8a12", 60) : water === 6 ? mix("#1d4f9e", 55) : mix("#2f9fd6", 45), line: "transparent" });
        S.push({ s: "poly", k: "g" + j, open: true, pts: [[a, TOP], [a, FLOOR], [b, FLOOR], [b, TOP]], ...(s.fresh === j ? { cls: "on" } : {}), line: s.fresh === j ? undefined : "var(--mute)" });
        if (SYS < 1) S.push({ s: "poly", k: "f" + j, pts: box(a + 1.5, 42, 4, 42), fill: "var(--mute)", line: "transparent" });
        else if (C) S.push({ s: "pic", k: "f" + j, pic: "gear", x: x + P / 2 + 1, y: 57, r: 28 });
        else S.push({ s: "poly", k: "f" + j, pts: box(x + 11, 48, 16, 37), fill: mix("#5b6670", 70), line: "var(--mute)" }, ...[[32, 44, 2.6], [29, 36, 2], [34, 31, 3]].map(([dx, y, r], i) => ({ s: "circle", k: `o${j}-${i}`, x: x + dx, y, r, line: "var(--mute)" })));
        if (SYS === 1) tag("fn" + j, x + P / 2, 111, C ? "system" : "filter");
        who.forEach((i, n) => {
          const cx = x1 + (n + .5) * P;
          press(i, x1 + n * P + (n ? 1 : 0) + 1, WAT - 3, P - 5, FLOOR - WAT + 2);
          if (n) S.push({ s: "line", k: "net" + i, cls: "wait", a: [x1 + n * P, TOP + 2], b: [x1 + n * P, FLOOR - 1], line: "var(--ink)" });
          S.push({ s: "pic", k: "p" + i, pic: C ? FISH[i].pic : "fish", x: cx, y: C ? 45 : 44, r: C ? 27 : 35 });
          S.push({ s: "text", k: "n" + i, x: cx, y: 109, v: name(i) });
          if (isIll(i)) { tag("i" + i, cx, 126, C ? i === NEW ? "attacks" : "hit" : "ill"); S.push({ s: "pic", k: "v" + i, pic: "virus", x: cx - 9, y: 74, r: 16 }); }
          if (n && bad) S.push({ s: "pic", k: "nv" + i, pic: "virus", x: x1 + n * P, y: 33, r: 16 });
        });
        const t = C ? `kernel ${water}` : water === 6 ? "salt water" : "fresh water"; if (w > 80) S.push({ s: "text", k: "t" + j, x: x + w / 2, y: 5, v: t }); else if (!bare || s.T.length < 2) tag("t" + j, Math.max(24, x + w / 2), 9, C ? t : t.split(" ")[0]);
        alt.push(`${t}: ${who.length ? who.map(i => name(i) + (isIll(i) ? C ? " (reached)" : " (ill)" : "")).join(", ") : "empty"}`);
        x += w;
      });
      for (let k = HOST - Math.floor(s.free + .001); k < HOST; k++) tag("free" + k, X0 + (k + .5) * P, 111, "free");
      // the ones that wait
      if (s.bag.length) tag("bags", 32, 164, C ? "not started" : s.bag.length > 1 ? "in their bags" : "in its bag");
      s.bag.forEach((i, n) => {
        const cx = 96 + n * 54, y = 134;
        if (!C) S.push({ s: "poly", k: "bag" + i, pts: [[cx - 5, y], [cx + 5, y], [cx + 3, y + 6], [cx + 17, y + 13], [cx + 20, y + 40], [cx + 14, y + 47], [cx - 14, y + 47], [cx - 20, y + 40], [cx - 17, y + 13], [cx - 3, y + 6]], fill: isIll(i) ? mix("#8d8a12", 60) : mix("#2f9fd6", 30), line: "var(--mute)" });
        press(i, cx - 23, y + 2, 46, 47);
        S.push({ s: "pic", k: "p" + i, pic: C ? FISH[i].pic : "fish", x: cx, y: y + 27, r: C ? 26 : 29 }, { s: "text", k: "n" + i, x: cx, y: y + 58, v: name(i) });
        if (isIll(i)) S.push({ s: "pic", k: "v" + i, pic: "virus", x: cx + 11, y: y + 17, r: 14 });
      });
      if (!s.bag.length) tag("bags", 173, 156, C ? "all five are started" : "nobody is waiting in a bag");
      if (s.bag.length) alt.push(`${C ? "not started" : "in a bag"}: ${s.bag.map(name).join(", ")}`);
      const used = r1(HOST - s.free), hurt = s.ill ? s.ill.length : 0;
      return [
        { t: "scene", k: "shelf", x: [0, 346], y: [0, 198], h: 212, down: true, mw: 480, can: C ? "Press an app to move it" : "Press a fish to move it", cap: C ? "The machine: 8 GB, and what runs on it" : "Your shelf with eight places", alt: alt.join(". "), shapes: S },
        { t: "vars", k: "sum", items: C ? [["free", `${r1(s.free)} GB`], ["ready", `${s.ready} s`], ["reached", s.sick ? String(s.bag.includes(NEW) ? 0 : hurt) : "?", s.sick && hurt > 1 ? "bad" : ""], ["not started", String(s.bag.length)]]
          : [["places used", `${used} of 8`], ["ready after", s.ready === 1 ? "1 hour" : `${s.ready} hours`], ["ill", s.sick ? String(hurt) : "?", s.sick && hurt > 1 ? "bad" : ""], ["in a bag", String(s.bag.length)]] },
      ];
    },
    tap: (k, s, inp) => ({ inp: { ...inp, at: next(inp.at, +k.slice(1)) } }),
    goals: [
      { n: { e: "Only the new fish gets ill, and nobody is left in a bag", c: "All five apps start, and guest reaches no other app" }, ok: x => x.end && x.result[0].flat().length === 5 && x.result[3].length === 1, by: { inp: { at: [1, 1, 1, 2, 3], size: "big" } } },
      { n: { e: "The new fish stays in the first tank. Still, nobody waits and nobody else gets ill", c: "guest stays in the first VM. Still, all five start and it reaches no other app" }, ok: x => x.end && x.result[0].flat().length === 5 && x.result[3].length === 1 && x.result[0][0].includes("guest"), by: { inp: { at: [2, 2, 2, 1, 3], size: "big" } } },
      { n: { e: "Every fish gets a tank of its own, and nobody is left in a bag", c: "Every app gets a VM of its own, and all five start" }, ok: x => x.end && x.result[0].flat().length === 5 && x.result[0].every(v => v.length < 2), by: { inp: { at: [1, 2, 3, 4, 5], size: "tiny" } } },
    ],
    think: ["Before you put two programs on one kernel, ask: <b>if somebody takes over the first one, what happens to the second?</b> If you can live with the answer, containers are enough.", "Draw a line around everything that belongs together: the same owner, the same data. A thick wall is worth its price on that line, and hardly ever inside it.", "Is the thick wall too expensive? Then make the wall thinner before you leave it out. That's the idea behind micro-VMs."],
    life: ["Many people with an aquarium keep a new fish in a small tank of its own for a few weeks, before it joins the others.", "In a big office, everybody has a desk of their own, but all breathe the same air. So one cold goes round the whole room.", "Big ships have walls across the hull, from the bottom upwards. A hole then fills one part with water, not the whole ship."],
    map: [["the shelf with eight places", co("HOST") + ": the memory of the machine"], ["a tank with its own water", "a virtual machine with its own kernel"], ["a filter", co("SYSTEM") + ": what the operating system of a VM needs"], ["a corner behind a net", "a container"], ["the water, which goes through every net", "the kernel, which all containers of a system share"], ["the new fish, which may be ill", co("guest") + ": code from a stranger"], ["salt water", "kernel 6, which " + co("vpn") + " needs"], ["a tiny filter", "a micro-VM"]],
    limit: "The numbers are invented, and a real new tank usually needs weeks before fish can move in. A hole in the kernel isn't the only way out of a container: the program that starts it can have one too, or somebody gives the container too many rights. And glass isn't perfect: now and then, a hole is found in a hypervisor as well.",
    py: inp => `running, free, ready = start([${plan(inp.at).map(([k, L]) => `(${k}, [${L.map(i => `"${FISH[i].c}"`).join(", ")}])`).join(", ")}])\nRESULT = [running, round(free, 3), ready, reached(running, "guest")]`,
  });
})();
// ==== cloud.docker ====
// Docker's build cache: a changed step and every step after it run again, so the order of the steps decides how long a build takes. Everyday: a hiker who refills one bottle and has to unpack all that lies on it.
(() => {
  const co = t => `<code>${t}</code>`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], cap1 = t => t[0].toUpperCase() + t.slice(1), num = n => ["no", "one", "two", "three", "four", "five", "six", "seven", "eight"][n], sum = L => L.reduce((a, b) => a + b, 0);
  // the things in the backpack and the steps they stand for. t: minutes (seconds) to pack it
  const T = {
    sb: { v: "sleeping bag", e: "the sleeping bag", pic: "bed", c: "apt-get install", kind: "RUN", cp: "gear", t: 8, step: "RUN apt-get update && apt-get install -y ffmpeg" },
    poles: { v: "tent poles", e: "the poles", many: true, pic: "skis", c: "requirements.txt", kind: "COPY", cp: "file", t: 1, step: "COPY requirements.txt ." },
    tent: { v: "tent", e: "the tent", pic: "tent", c: "pip install", kind: "RUN", cp: "parcel", t: 12, step: "RUN pip install -r requirements.txt" },
    bottle: { v: "water bottle", e: "the bottle", pic: "bottle", c: "app.py", kind: "COPY", cp: "code", t: 1, step: "COPY app.py ." },
    both: { v: "bottle + poles", e: "the bag with the bottle", pic: "bag", c: "both files", kind: "COPY . .", cp: "folder", t: 1, step: "COPY . ." },
  };
  const firstOf = L => L.includes("both") ? "both" : "poles";   // what has to be in before the tent
  // one press: a place higher. The one on top goes to the bottom. The tent never gets below its poles
  const lift = (L, k) => {
    const p = firstOf(L), i = L.indexOf(k), top = L.length - 1, without = (...x) => L.filter(y => !x.includes(y)), pair = L[top] === "tent" && L[top - 1] === p;
    if ((k === p || k === "tent") && pair) return [p, "tent", ...without(p, "tent")];
    if (k === "tent" && i === top) { const R = without("tent"); R.splice(R.indexOf(p) + 1, 0, "tent"); return R; }
    if (i === top) return [k, ...without(k)];
    const R = L.slice(); if (k === p && L[i + 1] === "tent") { R.splice(i, 3, L[i + 2], p, "tent"); return R; }
    [R[i], R[i + 1]] = [R[i + 1], R[i]]; return R;
  };
  const legal = one => { const K = one ? ["both", "tent", "sb"] : ["poles", "tent", "sb", "bottle"], out = [], go = (L, rest) => { if (!rest.length) out.push(L); rest.forEach(k => { if (k !== "tent" || L.includes(K[0])) go([...L, k], rest.filter(x => x !== k)); }); }; go([], K); return out; };
  const from = (L, k) => sum(L.slice(L.indexOf(k)).map(x => T[x].t));   // the changed step and all that comes after it
  const way = ({ order, b, i }) => order.includes("both") ? (b + i) * from(order, "both") : b * from(order, "bottle") + i * from(order, "poles");
  const START = { order: ["poles", "bottle", "tent", "sb"], b: 5, i: 1, one: "no" };

  PLAY({
    id: "cloud.docker",
    name: { e: "You only refill a bottle. Why is your tent on the grass?", c: "Docker's build cache: what does one changed line cost?" },
    story: { e: "You're on a long hike with a full backpack. It opens only at the top. At every spring on the way, you fill up your bottle.", c: "Each " + co("RUN") + " and " + co("COPY") + " in a Dockerfile makes one layer. You change " + co("app.py") + " again and again, and each time you build the image." },
    task: { e: "Find the packing order that costs you the least time on the way.", c: "Find the order of steps that makes all the builds after the first one as quick as possible." },
    press: { e: "Press a thing to pack it one place higher. The top one goes to the bottom, but the tent stays above its poles.", c: "Press a step to move it one place later. The last one goes first, but pip install stays after its file." },
    watch: { e: "What has to come out, although nothing is wrong with it?", c: "Which steps run again, although nothing in them has changed?" },
    got: { e: "To reach one thing, you take out all that lies on it, and then pack it again. So what you need often goes on top. What takes long and never changes goes to the bottom.", c: "A changed step runs again, and so does every step after it. So slow steps that hardly ever change go first, and your own code goes last." },
    quiz: {
      q: { e: "You also take a stove. Packing it takes 10 minutes, and you cook only on the last evening. Where does it go?", c: "You add a step that downloads a big file. It takes 10 minutes, and the file hardly ever changes. Where does the step go?" },
      opts: [{ e: "On top, because it takes the longest", c: "At the end, because it's the slowest step" }, { e: "Below the bottle, so that it can stay in", c: "Before your code, so that it comes from the cache" }, { e: "Anywhere, because it goes in only once", c: "Anywhere, because Docker keeps every layer" }],
      a: 1,
      why: { e: "What lies below the bottle never moves when you fill it up, however long it takes to pack. On top, the stove would cost you 10 minutes at every spring.", c: "What comes before the changed step is taken from the cache, however slow it is. After it, the download would run again with every change of your code." },
    },
    start: START,
    inputs: [
      { k: "b", n: { e: "Springs on the way", c: "Changes of app.py" }, t: "range", min: 1, max: 8, step: 1 },
      { k: "i", n: { e: "Broken tent poles", c: "Changes of requirements.txt" }, t: "range", min: 0, max: 3, step: 1 },
      { k: "one", n: { e: "Bottle and poles", c: "The two files" }, t: "pick", opts: [["no", { e: "apart", c: "two COPY steps" }], ["yes", { e: "in one bag", c: "one COPY . ." }]] },
    ],
    fix(inp) {
      const L = inp.order;
      if (inp.one === "yes" && !L.includes("both")) inp.order = L.filter(k => k !== "bottle").map(k => k === "poles" ? "both" : k);
      if (inp.one === "no" && L.includes("both")) inp.order = L.flatMap(k => k === "both" ? ["poles", "bottle"] : [k]);
      return inp;
    },
    tries: [
      { n: { e: "Bottle and poles in one bag", c: "COPY . . instead of two steps" }, inp: { order: ["both", "tent", "sb"], b: 5, i: 1, one: "yes" } },
      { n: { e: "Eight springs, and no broken pole", c: "app.py changes 8 times, nothing else" }, inp: { order: ["poles", "bottle", "tent", "sb"], b: 8, i: 0, one: "no" } },
    ],
    random(r) { const one = r() < .2, L = legal(one); return { order: L[Math.floor(r() * L.length)], b: 1 + Math.floor(r() * 8), i: Math.floor(r() * 4), one: one ? "yes" : "no" }; },
    hint: { e: "Go to the last step first. There you see at once what a new order costs.", c: "Go to the last step first. There you see at once what a new order costs." },
    code: ({ one }) => `COST = {   # seconds, made up. The FROM image is there already
    "RUN apt-get update && apt-get install -y ffmpeg": 8,
${one === "yes" ? `    "COPY . .": 1,` : `    "COPY requirements.txt .": 1,
    "COPY app.py .": 1,`}
    "RUN pip install -r requirements.txt": 12,
}

def build(dockerfile, files, cache):
    key, seconds = (), 0
    for step in dockerfile:
        key += (step, files.get(step))  # everything so far
        if key not in cache:
            cache.add(key)
            seconds += COST[step]
    return seconds

def build_all(dockerfile, changes):
    files, cache = {}, set()
    times = [build(dockerfile, files, cache)]
    for step in changes:
        files[step] = files.get(step, 1) + 1  # new version
        times.append(build(dockerfile, files, cache))
    return times`,
    run(inp, add) {
      const L = inp.order, one = L.includes("both"), { b, i } = inp, W = one ? "both" : "bottle", P = one ? "both" : "poles", o = one ? 0 : 1, N = (...x) => x.map(n => n + o);
      const E = K => and(K.map(k => T[k].e)), C = K => and(K.map(k => co(T[k].c))), pl = K => K.length > 1 || K.some(k => T[k].many), verb = (K, a, z) => pl(K) ? z : a, min = n => `${n} ${n === 1 ? "minute" : "minutes"}`, sec = n => `${n} ${n === 1 ? "second" : "seconds"}`;
      const s = { out: L.slice(), hot: [], done: [], stay: false, now: ["at home", "first build"], took: 0, times: [] };
      // the real build: a key for everything that went in so far. What isn't in the cache runs
      const files = {}, cache = new Set(), build = () => { let key = ""; return L.filter(k => { key += `${k}:${files[k] || 1}|`; return cache.has(key) ? false : cache.add(key); }); }, change = k => { files[k] = (files[k] || 1) + 1; };
      add(N(17), s, `What you pack first lies at the very bottom. The poles are long: once the tent is in, they don't fit any more. So ${one ? "the bag with the poles goes" : "they go"} in before it.`,
        `The Dockerfile has ${num(L.length)} steps after ${co("FROM")}. Each step puts a layer on the ones before it. ${co("pip install")} reads ${co("requirements.txt")}, so this file has to be copied first.`);
      const first = sum(build().map(k => T[k].t)); s.out = []; s.took = first; s.times.push(first);
      add(N(18, 8, 9, 10, 11, 12, 13, 14), s, `At home, everything has to go in once. That takes ${min(first)}, and the order makes no difference.`, `The first build: ${co("cache")} is still empty, so every step runs, and its layer is kept. That takes ${sec(first)}, in any order.`);
      // the first change of the bottle, step by step
      s.now = ["spring 1", "app.py, version 2"]; s.hot = [W]; s.took = 0; change(W);
      add(N(19, 20), s, `You come to the first spring. You want to fill up the bottle, and nothing else.${one ? " It's in one bag with the poles." : ""}`,
        `You change one line in ${co("app.py")} and build again. ${one ? `${co("COPY . .")} copies both files at once, so this step now has version 2.` : `So the step ${co("COPY app.py .")} now has version 2.`}`);
      const runs = build(), up = runs.slice(1), low = L.filter(k => !runs.includes(k)), refill = sum(runs.map(k => T[k].t)), down = up.slice().reverse(), it = T[W].e;
      s.out = runs.slice(); s.stay = true;
      add(N(21, 8, 9, 10, 11), s,
        up.length ? `${cap1(E(down))} ${verb(down, "comes", "come")} out first. Nothing is wrong with ${verb(down, "it", "them")}, but ${verb(down, "it lies", "they lie")} on ${it}.${low.length ? ` ${cap1(E(low))} can stay in.` : ""}` : `Nothing lies on the bottle. So you take it out, and all the rest stays in.`,
        up.length ? `${low.length ? `What comes before ${co(T[W].step)} is taken from ${co("cache")}. But from there on` : "From the first step on"}, every ${co("key")} has version 2 in it. None of these keys is in ${co("cache")}, so all these steps have to run.` : `Every step before it still has its old ${co("key")}, and that one is in ${co("cache")}. Only the last step has a new key.`,
        up.length ? { q: { e: "What has to come out of the backpack?", c: `Only ${co("app.py")} has changed. Which steps run again?` },
          opts: [{ e: `Only ${it}, because the rest is still fine`, c: "Only the step that copies it, because the rest is the same" }, { e: `${cap1(it)} and all that lies on it`, c: "That step and every step after it" }, { e: "Everything, because it's one backpack", c: "All steps, because it's one image" }],
          a: 1, why: { e: "The backpack opens only at the top. So whatever lies on it is in the way, even if it has nothing to do with water.", c: `A ${co("RUN")} step could have read ${co("app.py")}, and Docker doesn't know that this one doesn't care. So it runs every later step again.` } }
        : { q: { e: "Does the tent have to come out as well?", c: `Only ${co("app.py")} has changed. Does ${co("pip install")} run again?` },
          opts: [{ e: "Yes, because you pack anew at every spring", c: "Yes, because the whole image is built anew" }, { e: "No, because it has nothing to do with water", c: "No, because it has nothing to do with this file" }, { e: "No, because it lies lower than the bottle", c: "No, because it comes before this file" }],
          a: 2, why: { e: "What lies lower can stay where it is. If the tent lay on the bottle, it would have to come out, water or not.", c: `What comes earlier is taken from the cache. If ${co("pip install")} came later, it would run again, whether it uses the file or not.` } });
      s.out = up.slice(); s.done = [W]; s.took += T[W].t;
      add(N(12, 13), s, `The bottle is full and goes back in${one ? ", in the bag with the poles" : ""}: 1 minute.${up.length ? "" : " And you can go on."}`, `${co(T[W].step)} runs and makes a new layer: 1 second.${up.length ? "" : " And the image is ready."}`);
      up.forEach((k, n) => {
        const last = n === up.length - 1, t = T[k].t, them = T[k].many, end = last ? ` That makes ${refill} minutes for one full bottle.` : "", endC = last ? ` That makes ${refill} seconds for one changed line.` : "";
        s.out = up.slice(n + 1); s.hot = [k]; s.done.push(k); s.took += t;
        add(N(9, 10, 11, 12, 13), s,
          n ? `Then ${T[k].e}, for the same reason: ${min(t)} more.${end}` : `Now ${T[k].e} ${them ? "go" : "goes"} back in. ${them ? "They haven't" : "It hasn't"} changed, but ${k === "tent" ? "it only fits when it's rolled up tightly again" : `${them ? "they have" : "it has"} to be packed again all the same`}: ${min(t)}.${end}`,
          n ? `${co(T[k].c)} comes later too, so its key is new as well: ${sec(t)} more.${endC}` : `${k === "sb" ? `${co("apt-get install")} has nothing to do with ${co("app.py")}.` : k === "tent" ? `${co("pip install")} doesn't even look at ${co("app.py")}.` : `${co("requirements.txt")} is still the same.`} But ${co("key")} holds all that went in so far, so also version 2. The step runs again: ${sec(t)}.${endC}`);
      });
      s.hot = [W]; s.out = runs.slice(); s.done = []; s.times.push(refill);
      for (let n = 1; n < b; n++) { change(W); build(); s.times.push(refill); }
      if (b > 1) {
        s.now = [`spring ${b}`, `app.py, version ${b + 1}`];
        add(N(19, 20, 21, 14), s, up.length ? `It isn't quicker at the next spring, because the bottle lies under the same things again. ${b > 2 ? `Each of the other ${num(b - 1)} springs` : "The second spring"} costs you ${min(refill)} too.` : `${b > 2 ? `The other ${num(b - 1)} springs are` : "The second spring is"} just as quick: 1 minute${b > 2 ? " each" : ""}.`,
          up.length ? `The next build isn't quicker. The layers in ${co("cache")} were made with an older ${co("app.py")}, and now there's a new version again. So ${b > 2 ? `each of the other ${num(b - 1)} builds` : "it"} takes ${sec(refill)} too.` : `${b > 2 ? `The other ${num(b - 1)} builds are` : "The next build is"} just as quick: 1 second${b > 2 ? " each" : ""}. All the rest comes from ${co("cache")}.`,
          up.length ? { q: { e: "Is it quicker at the next spring?", c: `You change ${co("app.py")} once more. Is the build quicker this time?` },
            opts: [{ e: "Yes, because everything has just been packed", c: "Yes, because all the steps have just been cached" }, { e: "No, because the same things lie on the bottle again", c: "No, because the new version changes the keys again" }],
            a: 1, why: { e: "You've packed in the same order again. So the bottle is in the same bad place as before.", c: "A cached layer helps only if everything before it is the same again. And before it, there's a new version each time." } } : null);
      }
      if (i) {
        change(P); const R = build(), C2 = R.slice(1), stay = L.filter(k => !R.includes(k)), cost = sum(R.map(k => T[k].t)), sbUp = C2.includes("sb"), D = C2.slice().reverse();
        s.times.push(cost); for (let n = 1; n < i; n++) { change(P); build(); s.times.push(cost); }
        s.now = [i > 1 ? `pole ${i} breaks` : "a pole breaks", "requirements.txt"]; s.out = R.slice(); s.hot = [P]; s.took = cost;
        const lead = i > 1 ? `Then ${num(i)} poles break, one after the other. ` : "On the last day, a tent pole breaks. ", leadC = `Now ${co("requirements.txt")} changes, ${["", "once", "twice", "three times"][i]}. `;
        add(N(19, 20, 21, 14), s,
          lead + (one ? `The poles are in the same bag as the bottle, so it takes just as long: ${min(cost)}${i > 1 ? " each time" : ""}.` : `To put in a new one, you take out ${E(D)} as well: ${min(cost)}${i > 1 ? " each time" : ""}.${stay.length ? ` ${cap1(E(stay))} ${verb(stay, "stays", "stay")} in.` : ""}`),
          leadC + (one ? `It's copied by the same step as ${co("app.py")}, so this takes just as long: ${sec(cost)}${i > 1 ? " each time" : ""}.` : `Its own step runs again, and so ${verb(C2, "does", "do")} ${C(C2)}: ${sec(cost)}${i > 1 ? " each time" : ""}.${stay.length ? ` ${C(stay)} ${verb(stay, "comes", "come")} from ${co("cache")}.` : ""}`),
          one ? null : { q: { e: "A tent pole breaks. Does the sleeping bag have to come out?", c: `${co("requirements.txt")} changes. Does ${co("apt-get install")} run again?` },
            opts: [{ e: "Yes, because it lies higher than the poles", c: "Yes, because it comes after this file" }, { e: "No, because it has nothing to do with the tent", c: "No, because it has nothing to do with this file" }, { e: "No, because it lies lower than the poles", c: "No, because it comes before this file" }],
            a: sbUp ? 0 : 2, why: sbUp ? { e: "It isn't about what belongs together. What lies higher is in the way.", c: "It isn't about what belongs together. What comes later runs again." } : { e: "It isn't about what belongs together. What lies lower can stay where it is.", c: "It isn't about what belongs together. What comes earlier is taken from the cache." } });
      }
      // the end: what the whole way has cost, and where to look
      const all = way(inp), best = Math.min(...legal(one).map(order => way({ order, b, i }))), pole = i ? from(L, P) : 0;
      s.out = []; s.hot = []; s.stay = false; s.now = ["the whole way", "all after the first"]; s.took = all;
      const parts = i ? `: ${b * refill} for the bottle and ${i * pole} for the ${i > 1 ? "poles" : "pole"}` : ", all of them for the bottle", partsC = i ? `: ${b * refill} because of ${co("app.py")} and ${i * pole} because of ${co("requirements.txt")}` : `, all of them because of ${co("app.py")}`;
      add(N(22), s,
        all === best ? one ? `${min(all)} on the whole way, and no other order is quicker. But the tent has to come out at every spring, because its poles are in one bag with the bottle.` : `Only ${min(all)} on the whole way, and no other order is quicker. ${b > i ? "What you need most often lies on top." : `The bottle is on top, because it's quickly put aside when a pole breaks.`}${L[0] === "sb" ? " What takes long and never changes lies at the very bottom." : ""}`
          : `${min(all)} on the whole way${parts}. ${up.length ? `What really has to lie on ${it}?` : "And what really has to lie on the poles?"} Press a thing to pack it higher.`,
        all === best ? one ? `${sec(all)} for all the builds after the first one, and no other order is quicker. But ${co("pip install")} runs every time, because ${co("COPY . .")} brings in ${co("app.py")} before it.` : `Only ${sec(all)} for all the builds after the first one, and no other order is quicker. Your own code comes last.${L[0] === "sb" ? " The slow step that never changes comes first." : ""}`
          : `${sec(all)} for all the builds after the first one${partsC}. ${up.length ? `Which steps really need ${co(one ? "COPY . ." : "app.py")} before them?` : `And which steps really need ${co("requirements.txt")} before them?`} Press a step to move it.`);
      return s.times;
    },
    draw(s, { inp, code: C }) {
      const L = inp.order, FLOOR = 200, y = k => FLOOR - 25 - 46 * k, IN = 49, OUT = 229, unit = C ? "s" : "min";
      const thing = (k, n) => {
        const X = T[k], out = s.out.includes(k), again = s.done.includes(k), stays = s.stay && !out && !again && !s.hot.includes(k), time = stays ? C ? "cached" : "stays in" : `${again ? "+" : ""}${X.t} ${unit}`, v = C ? X.c : X.v;
        return { k, x: out ? OUT : IN, y: y(n), pic: C ? X.cp : X.pic, pw: 38, lab: "right", v, sub: C ? `${X.kind}, ${time}` : time, cls: s.hot.includes(k) ? "on" : stays ? "ok" : again ? "seen" : "", tap: k, lbl: `${v}, ${time}. ${C ? "Move it one step later" : "Pack it one place higher"}` };
      };
      const h = (k, x, yy) => ({ k, x, y: yy, hide: true });
      return [
        { t: "graph", k: "pack", h: 240, mw: 460, cap: C ? "The layers of the image, the first one at the bottom" : "Your backpack, and the grass beside it",
          alt: `${C ? "In the image" : "In the backpack"}, from the bottom: ${L.filter(k => !s.out.includes(k)).map(k => C ? T[k].c : T[k].v).join(", ") || "nothing"}. ${C ? "To run" : "On the grass"}: ${s.out.map(k => C ? T[k].c : T[k].v).join(", ") || "nothing"}.`,
          nodes: [h("a", 22, 12), h("d", 194, 12), h("g1", 208, FLOOR), h("g2", 356, FLOOR), ...(C ? [h("b", 22, FLOOR), h("c", 194, FLOOR), { k: "base", box: true, bw: 172, x: 108, y: FLOOR + 18, v: "FROM python:3.12-slim", cls: "seen" }]
            : [h("b", 22, FLOOR), h("b2", 36, FLOOR + 18), h("c", 194, FLOOR), h("c2", 180, FLOOR + 18), h("s1", 22, 54), h("s2", 22, 158)]), ...L.map(thing)],
          edges: [...[["a", "b"], ["c", "d"], ...(C ? [] : [["b", "b2"], ["c", "c2"]])].map(([a, b]) => ({ a, b, cls: C ? "" : "seen" })), ...(C ? [] : [{ a: "b2", b: "c2", v: "backpack", cls: "seen" }, { a: "s1", b: "s2", bend: 22, cls: "seen" }]), { a: "g1", b: "g2", cls: C ? "" : "ok", v: C ? "to run" : "grass" }] },
        { t: "vars", k: "clock", items: C ? [["build", s.now[1]], ["seconds", String(s.took)]] : [["now", s.now[0]], ["packing", `${s.took} min`]] },
        { t: "bars", k: "stops", more: true, cap: C ? "times: the seconds of every build" : "Minutes of packing: at home, and at every stop", items: s.times.map((v, n) => ({ k: n, n: n === 0 ? C ? "first" : "home" : n <= inp.b ? C ? "app.py" : `spring ${n}` : C ? "require…" : "pole", v })) },
      ];
    },
    tap: (k, s, inp) => ({ inp: { ...inp, order: lift(inp.order, k) } }),
    goals: [
      { n: { e: "Fill up the bottle in only 1 minute at every spring", c: "After a change of app.py, the build takes only 1 second" }, ok: x => x.end && x.result[1] === 1, by: { inp: { ...START, order: ["poles", "tent", "sb", "bottle"] } } },
      { n: { e: "A pole breaks, and you still need no more than 20 minutes on the whole way", c: "requirements.txt changes, and all builds after the first take 20 seconds at most" }, ok: x => x.end && x.inp.i > 0 && way(x.inp) <= 20, by: { inp: { ...START, order: ["sb", "poles", "tent", "bottle"] } } },
      { n: { e: "Bottle and poles in one bag: fill up the bottle in 13 minutes", c: "With one COPY . . for both files, a build takes 13 seconds" }, ok: x => x.end && x.inp.one === "yes" && x.result[1] === 13, by: { inp: { ...START, order: ["sb", "both", "tent"], one: "yes" } } },
    ],
    think: ["Ask about every step: <b>how often does it change?</b> What never changes goes first, and what changes all the time goes last.", "Is a build slow? Look for the first step that wasn't cached. All the steps after it only follow from that one.", "A step that copies two files counts as changed when one of them is. So give the file that a slow step needs a step of its own.", "On a new machine the cache is empty, and then every step runs. A good order helps only from the second build on."],
    life: ["A parcel van is loaded backwards: what is delivered first goes in last, right behind the door.", "A café prints its menu once a year and writes the soup of the day on a board. Otherwise it would have to print the whole menu every morning.", "In a wardrobe, the winter coats hang at the back all summer. What you wear every day hangs in front."],
    map: [["the backpack", co("FROM") + ": the base image"], ["packing one thing", "one " + co("RUN") + " or " + co("COPY") + " step of the Dockerfile, which makes one layer"], ["what stays in the backpack", "layers from the build cache"], ["the bottle, which you fill up at every spring", co("app.py") + ": your own code, which changes all the time"], ["the tent poles", co("requirements.txt") + ": the list of packages"], ["the tent, which can go in only after its poles", co("pip install") + ", which needs this list first"], ["the sleeping bag", co("apt-get install") + ": slow, and hardly ever changed"], ["bottle and poles in one bag", co("COPY . .") + ": both files in one step"]],
    limit: "The times are invented. You see at once that a tent has nothing to do with water. Docker can't tell whether a later step needs the changed file, so it normally runs all the later steps of this build stage again. And it doesn't just put the old result back: it really does the work once more.",
    py: ({ order, b, i, one }) => { const q = k => JSON.stringify(T[k].step), W = one === "yes" ? "both" : "bottle", P = one === "yes" ? "both" : "poles"; return `build_all([${order.map(q).join(", ")}], [${q(W)}] * ${b} + [${q(P)}] * ${i})`; },
  });
})();
// ==== cloud.intro ====
// Who does which job with a server of your own, IaaS, PaaS and SaaS: every day tests one job, and a job that is neither in the contract nor done by you is done by nobody.
(() => {
  const JOBS = ["hardware", "os", "app", "access", "settings"], TAKES = { own: 0, IaaS: 1, PaaS: 2, SaaS: 3 }, MODELS = Object.keys(TAKES), DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
  const co = t => `<code>${t}</code>`, NUM = ["none", "one", "two", "three", "four", "five"], big = t => t[0].toUpperCase() + t.slice(1), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  // [everyday, code]: the job, its drawing, who comes on its day, their drawing, how the basket is lost
  const J = {
    hardware: { n: ["fence", "hardware"], pic: ["gate", "server"], who: ["fox", "power cut"], wp: ["fox", "plug"], lost: ["ate it", "offline"] },
    os: { n: ["cover", "os"], pic: ["umbrella", "terminal"], who: ["birds", "bots"], wp: ["bird", "robot"], lost: ["ate it", "hacked"] },
    app: { n: ["plants", "app"], pic: ["flower", "code"], who: ["beetles", "bug"], wp: ["bug", "bug"], lost: ["ate it", "data leak"] },
    access: { n: ["keys", "access"], pic: ["key", "lock"], who: ["Tom", "old key"], wp: ["man", "key"], lost: ["took it", "data leak"] },
    settings: { n: ["sign", "settings"], pic: ["sign", "folder"], who: ["walkers", "stranger"], wp: ["people", "person"], lost: ["took it", "data leak"] },
  };
  const BED = { own: "own field", IaaS: "bare bed", PaaS: "covered bed", SaaS: "full bed" }, IS = { IaaS: "you rent a virtual machine", PaaS: "you hand in your code, and it runs on the provider's platform", SaaS: "you rent a finished shop program" };
  // The day of a job. come: somebody gets as far as this job. farmer, you: it has been done. nobody: the basket is lost (m: the contract).
  // had, left, why: the question "what if you had left that to the farmer?"
  const T = {
    hardware: {
      come: ["A fox walks along the fence and looks for a gap.", "The power fails at night, in the whole street."],
      farmer: ["A fox walks along the fence and looks for a gap. The farmer has closed all gaps, because every bed on the farm needs this fence.", `The power fails at night. The provider has generators for that: ${co("hardware")} is in the contract, because every customer needs it.`],
      you: ["A fox walks along the fence and looks for a gap. You've closed all gaps, so it goes home hungry.", "The power fails at night. You've connected the server and the router to a big battery, so the shop stays online."],
      nobody: () => ["It finds one behind the bushes. On your own field, a fence that you forget is forgotten.", "The server in your office has no battery, because nobody has thought of it. So the shop is offline until the morning."],
    },
    os: {
      come: ["Birds sit down on the cover and look for a hole.", "A security hole in the operating system becomes known. Bots all over the internet look for machines that still have it."],
      farmer: ["Birds look for a hole in the cover. The farmer repairs it every week, because the birds come to every bed.", `A security hole in the operating system becomes known. ${co("os")} is in the contract, so the provider installs the update for all customers.`],
      you: ["Birds look for a hole in the cover. You repaired it on Sunday, so they fly on.", "A security hole in the operating system becomes known. You've installed the update, so the bots don't get in."],
      nobody: m => m === "own" ? ["They find one, and nobody has repaired it. New holes keep coming, so this job is never finished.", "They find your server, because nobody has installed the update. New holes keep turning up, so this job is never finished."]
        : ["They find one. A bare bed comes with the fence only, so the farmer doesn't repair your cover.", "They find yours. You rent only the machine: the system on it is your part, and nobody has installed the update."],
      had: ["The birds are coming, and you've repaired the cover.", "A security hole in the operating system is known, and you've installed the update."], left: ["The birds would have found a hole", "The bots would have got in"],
      why: ["You've rented the bare bed, and that comes with the fence only. What stands on it is your part.", "With IaaS you rent a machine and nothing more. The provider doesn't change the system on it, because that's your part."],
    },
    app: {
      come: ["Beetles sit on your plants and start to eat.", "The shop's code has a bug: with a small trick, customers can see the orders of other people."],
      farmer: ["Beetles sit on the plants. In a full bed, the plants are the farmer's own, so she picks the beetles off.", `The shop's code has a bug. With SaaS it's the provider's code: ${co("app")} is in the contract, so the bug is repaired for all shops at once.`],
      you: ["Beetles sit on your plants. You pick them off every evening, so your strawberries stay whole.", "Your code has a bug that shows customers the orders of other people. You've found it with a test and repaired it."],
      nobody: m => m === "own" ? ["They eat a whole basket, because nobody picks them off.", "Nobody has tested the code, so nobody repairs the bug. The orders get out."]
        : ["They eat a whole basket. You've brought these plants yourself, so the farmer doesn't touch them.", "It's your code, so the provider doesn't look into it. Nobody repairs the bug, and the orders get out."],
      had: ["There were beetles on your plants, and you've picked them off.", "Your code had a bug, and you've repaired it."], left: ["The beetles would have eaten a basket", "The orders would have got out"],
      why: ["The farmer looks after what belongs to her, and these plants don't. How you treat them is up to you.", "Only you know what your code should do. The provider looks after what it runs on, but doesn't check the code itself."],
    },
    access: {
      come: ["Tom stands at your gate. He shared the strawberries with you last year, and he still has a key.", "Somebody logs in with Tom's key. Tom left the company in spring."],
      you: ["Tom shared the strawberries with you last year. You've asked him to give his key back, so your gate stays shut.", "Tom left the company in spring. You switched off his key on that day, so now it opens nothing."],
      nobody: m => m === "own" ? ["The key fits, so Tom takes a basket. A lock can't know that you don't share with him any more.", "The key is valid, so the server lets them in, and the customer list is copied. A server can't know that Tom has left."]
        : ["The key fits, so the farmer waves at him, and Tom takes a basket. Only you know that you don't share with him any more.", "The key is valid, so the provider lets them in, and the customer list is copied. Only you know that Tom has left."],
      had: ["Tom still had a key from last year, and you've asked him to give it back.", "Tom left in spring, and you've switched off his key."], left: ["Tom would have walked in", "The old key would still work"],
      why: ["The farmer would only have seen that the key fits. Only you know that Tom shouldn't have it any more.", "The provider would only have seen a valid key. Only you know that Tom has left."],
    },
    settings: {
      come: ["Walkers stop at your old sign: \"Please take some!\" You put it up last summer, before you went on holiday.", "A stranger finds your folder with the invoices. You opened it to everybody for a test, a long time ago."],
      you: ["Walkers come along the path. You've taken down last summer's sign, \"Please take some!\", so they walk on.", "A stranger tries to open your folder with the invoices. You closed it after the test, so the answer is: access denied."],
      nobody: m => m === "own" ? ["So they take some. A sign says the same thing until somebody takes it down.", "The setting says \"public\", so the server hands out every file. A setting stays until somebody changes it."]
        : ["So they take some. The farmer sees it, but it's your sign. Only you know that it doesn't count any more.", "The setting says \"public\", so the provider hands out every file. Only you know that the test is over."],
      had: ["Your sign from last summer said \"Please take some!\", and you've taken it down.", "A folder with invoices was open to everybody for a test, and you've closed it."], left: ["The walkers would have taken a basket", "A stranger could have read the invoices"],
      why: ["The farmer reads the same sign as the walkers. Only you know that it's from last summer.", "The provider only sees the setting \"public\". Only you know that the test is over."],
    },
  };
  const inContract = (k, model) => JOBS.indexOf(k) < TAKES[model], yoursAlone = k => k === "access" || k === "settings", opt = (...L) => L.map(([e, c]) => ({ e, c: c === undefined ? e : c }));
  const byWhom = (k, { model, mine }) => inContract(k, model) ? "provider" : mine.includes(k) ? "you" : "nobody", names = (L, code) => and(L.map(k => code ? co(k) : `the ${J[k].n[0]}`)), lost = r => JOBS.filter(k => r[k] === "nobody");

  // somebody stands before a job that nobody has done: who does people think will do it?
  const askNobody = (k, model) => k === "access" ? model === "own"
    ? { q: { e: "Tom puts his old key into the lock. What happens?", c: "Tom left in spring, and now somebody uses his key. What does the server do?" }, opts: opt(["It opens: the key fits", "It lets them in: the key is valid"], ["It stays shut: this year it's your field alone", "It blocks them: Tom has left"], ["It opens only when you're there", "It asks you before it lets them in"]), a: 0, why: { e: "A lock checks one thing only: does the key fit? And Tom's key hasn't changed since last year.", c: "The server checks the key, not who is holding it. And nobody has switched this one off." } }
    : { q: { e: "Tom puts his old key into the lock, and the farmer sees it. What does she do?", c: "Tom left in spring, and now somebody uses his key. What does the provider do?" }, opts: opt(["She lets him in: the key fits", "It lets them in: the key is valid"], ["She stops him: this year it's your bed alone", "It blocks them: Tom has left"], ["She calls you first", "It asks you first"]), a: 0, why: { e: "The right key looks right in every hand. With so many beds, she can't ask about every visitor.", c: "The provider checks the key, not who is holding it. And nobody has switched this one off." } }
    : k === "os" ? { q: { e: "The cover has a hole. Who repairs it?", c: "You rent the machine. Who installs the update for the operating system on it?" }, opts: opt(["The farmer: she owns the ground it stands on", "The provider: the machine belongs to them"], ["You, or nobody: the cover isn't in the contract", "You, or nobody: the system on it is yours"]), a: 1, why: { e: "You decide what stands on your bed, and how. That's why the farmer keeps her hands off it.", c: "You can log in to this machine and change everything on it. That's why the provider keeps its hands off it." } }
    : { q: { e: "There are beetles on your plants. Who picks them off?", c: `Your code runs on the provider's ${model === "PaaS" ? "platform" : "machine"}. Who repairs the bug in it?` }, opts: opt(["You, or nobody: you brought these plants", "You, or nobody: it's your code"], ["The farmer: she's at the beds every day", `The provider: it's their ${model === "PaaS" ? "platform" : "machine"}`]), a: 0, why: { e: T.app.why[0], c: T.app.why[1] } };
  const askLeft = k => ({ q: { e: `${T[k].had[0]} What if you had left that to the farmer?`, c: `${T[k].had[1]} What if you had left that to the provider?` }, opts: opt(["She would have done it", "It would have done it"], T[k].left), a: 1, why: { e: T[k].why[0], c: T[k].why[1] } });
  const askFirst = { q: { e: "On your own field, repairing the cover is your job. Which is the first contract that takes it off your hands?", c: "On a server of your own, updating the OS is your job. Which is the first model that takes it off your hands?" }, opts: opt(["The bare bed", "IaaS"], ["The covered bed", "PaaS"], ["The full bed", "SaaS"]), a: 1, why: { e: "The bare bed comes with the fence only. The cover comes with the next contract.", c: "With IaaS you only get the machine, and the system on it is yours. A platform (PaaS) comes with a system that the provider keeps up to date." } };
  // before the last step: would another contract have helped?
  function askEnd(L, { model }) {
    const H = L.filter(yoursAlone), n = L.length, own = model === "own", it = n === 1 ? "this basket" : "these two baskets";
    if (!n) return model === "SaaS" ? { q: { e: "Next year, the farmer offers to look after the keys and the sign, too. What would she still need from you?", c: "Next year, the provider offers to look after access and settings, too. What would it still need from you?" }, opts: opt(["To be told who may come in", "To be told who has left"], ["Nothing: then she does it all", "Nothing: then it does it all"], ["Only more money"]), a: 0, why: { e: "She can open and shut the gate for you. But she can't guess who you share your strawberries with.", c: "It can switch off a key for you. But that somebody has left, it can only know from you." } }
      : { q: { e: "Next year you take the full bed. Which jobs are left for you?", c: "Next year you move to SaaS. Which jobs are left for you?" }, opts: opt(["None: the farmer does them all", "None: the provider does them all"], ["The same as now"], ["The keys and the sign", "access and settings"]), a: 2, why: { e: "The fence, the cover and the plants go to the farmer. But she can't know who may come in and what a sign means.", c: "Hardware, OS and app go to the provider. But it can't know who may log in and what may be public." } };
    if (H.length === n) return { q: { e: `${own ? "" : "The farmer did all of her jobs. "}Which contract would have saved ${it}?`, c: `${own ? "" : "The provider did all of its jobs. "}Which model would have prevented ${n === 1 ? "this" : "both of these"}?` }, opts: opt(["One where the farmer does more", "One where the provider does more"], own ? ["The bare bed", "IaaS"] : ["Your own field, without a farmer", "A server of your own"], ["None of the four"]), a: 2, why: { e: "With every contract, keys and signs are your job: they need something that only you know.", c: "In every model, access and settings are your job: they need something that only you know." } };
    if (n === 1) { const k = L[0], right = { hardware: ["Any contract with a farmer", "Any model with a provider"], os: ["The covered bed or the full bed", "PaaS or SaaS"], app: ["Only the full bed", "Only SaaS"] }[k], wrong = k === "hardware" ? ["Only the full bed", "Only SaaS"] : model === "PaaS" || k === "os" && own ? ["The bare bed", "IaaS"] : k === "os" ? ["Your own field", "A server of your own"] : ["The covered bed", "PaaS"];
      return { q: { e: `Nobody looked after ${names(L)}. Which contract would have saved this basket?`, c: `Nobody took care of ${co(k)}. Which model would have prevented this?` }, opts: opt(right, wrong, ["None of the four"]), a: 0, why: { e: { hardware: "The fence is part of every contract with a farmer, even of the smallest one.", os: "The cover comes with the covered bed, and the full bed has it too. In the bare bed you only get the fence.", app: "Only in the full bed, the plants belong to the farmer. With all other contracts, you bring your own." }[k], c: { hardware: "Building and power are part of every model with a provider, even of IaaS.", os: "PaaS comes with an operating system that the provider updates, and so does SaaS. With IaaS you only get the machine.", app: "Only with SaaS, the program belongs to the provider. With all other models, it's your own code." }[k] } }; }
    const V = [...new Set([0, H.length, n, ...(H.length ? [] : [1])])].sort((a, b) => a - b), word = v => v === 5 ? "All five" : big(NUM[v]);
    return { q: { e: `${n === 5 ? "All five" : big(NUM[n])} baskets are gone. How many would you have lost with the full bed?`, c: `The shop was hurt on ${NUM[n]} days. On how many days with SaaS?` }, opts: V.map(word), a: V.indexOf(H.length), why: H.length ? { e: `In the full bed, the farmer looks after the fence, the cover and the plants. But ${names(H)} would still have been your job.`, c: `With SaaS, the provider takes over hardware, os and app. But ${names(H, 1)} would still have been your job.` } : { e: "In the full bed, the farmer looks after the fence, the cover and the plants. The other two jobs you've done yourself.", c: "With SaaS, the provider takes over hardware, os and app. The other two jobs you've done yourself." } };
  }

  PLAY({
    id: "cloud.intro",
    name: ({ model, mine }) => ({ e: model === "SaaS" && !["access", "settings"].every(k => mine.includes(k)) ? "The farmer does it all. Why are your strawberries gone?" : "Five visitors, five jobs. Who saves your strawberries?", c: "Shared responsibility: whose job is it?" }),
    story: ({ model }) => ({ e: `${model === "own" ? "You grow strawberries on a field of your own" : "You rent a strawberry bed on a farm"}. Five baskets of fruit are ripe, and each day somebody comes who would like one.`, c: "You run a small online shop. Each day something happens that could hurt it, and one job on the list would stop it." }),
    task: { e: "See which baskets you lose. Then press the jobs that nobody else will do for you.", c: "See on which days the shop is hurt. Then press the jobs that nobody else will do for you." },
    press: { e: "Press a job to do it yourself, or to leave it again. Press a contract to choose another one.", c: "Press a job to do it yourself, or to leave it again. Press a model to choose another one." },
    watch: { e: "Who does each job: the farmer, you, or nobody?", c: "Who does each job: the provider, you, or nobody?" },
    got: { e: "A farmer can take over what is the same at every bed: fence, cover, even the plants. But only you can know who may have a key and whether an old sign still counts. If you don't do these jobs, nobody does.", c: "The provider's part grows from the ground up: hardware (IaaS), then the OS (PaaS), then the app (SaaS). Who may log in and what is public stays with you every time, because only you can know it." },
    quiz: { q: { e: "You rent a locker in a hall with guards, cameras and strong walls. Which job can nobody there do for you?", c: "Your company moves its email to a finished service (SaaS). Which job stays with you?" },
      opts: opt(["Keep thieves out at night", "Install updates on the mail servers"], ["Notice that your key is in the wrong hands", "Close the account of somebody who leaves"], ["Repair the walls and the roof", "Replace a broken disk"]), a: 1,
      why: { e: "Walls and guards are the same for all lockers. But a key looks the same in every hand, and only you know who should have yours.", c: "Updates and disks are the same for all customers. But the provider can't know that somebody has left your company until you tell it." } },
    start: { model: "SaaS", mine: [] },
    inputs: [
      { k: "model", n: { e: "Your contract", c: "model" }, t: "pick", opts: MODELS.map(m => [m, { e: BED[m], c: m }]) },
      { k: "mine", n: { e: "Jobs that you do yourself", c: "mine" }, t: "many", opts: JOBS.map(k => [k, { e: J[k].n[0], c: k }]) },
    ],
    fix(n) { n.mine = JOBS.filter(k => n.mine.includes(k)); return n; },
    tries: [
      { n: { e: "A bare bed, and you do nothing", c: "IaaS, and you do nothing" }, inp: { model: "IaaS", mine: [] } },
      { n: { e: "A covered bed, keys and sign", c: "PaaS, access and settings" }, inp: { model: "PaaS", mine: ["access", "settings"] } },
      { n: { e: "Your own field, all five jobs", c: "Your own server, all five jobs" }, inp: { model: "own", mine: JOBS.slice() } },
    ],
    // near the right answer, with one or two mistakes: that's where it's interesting
    random(r) {
      const model = MODELS[Math.floor(r() * 4)], mine = new Set(JOBS.filter(k => !inContract(k, model)));
      for (let i = 0, n = 1 + Math.floor(r() * 2); i < n; i++) { const k = JOBS[Math.floor(r() * 5)]; if (mine.has(k)) mine.delete(k); else mine.add(k); }
      return { model, mine: JOBS.filter(k => mine.has(k)) };
    },
    hint: { e: "Press the jobs in the picture. Then try the same week with another contract.", c: "Press the jobs in the picture. Then try the same week with another model." },
    code: ({ model, mine }) => `JOBS = ["hardware", "os", "app",   # from the ground up
        "access", "settings"]
# how many of them the provider takes over
TAKES = {"own": 0, "IaaS": 1, "PaaS": 2, "SaaS": 3}

model = "${model}"
mine = [${mine.map(k => `"${k}"`).join(", ")}]

def week(model, mine):
    done_by = {}
    for job in JOBS:  # one job a day
        if JOBS.index(job) < TAKES[model]:
            done_by[job] = "provider"
        elif job in mine:
            done_by[job] = "you"
        else:
            done_by[job] = "nobody"
    return done_by`,
    run(inp, add) {
      const { model, mine } = inp, n = TAKES[model], own = model === "own", s = { day: null, done: {} }, has = JOBS.slice(0, n), waste = mine.filter(k => inContract(k, model));
      add(null, s, `${own ? "This field is your own, so there's no farmer who helps you." : `You've rented the ${BED[model]}, so the farmer looks after ${names(has)}.`} ${mine.length === 5 ? "You do all five jobs yourself." : mine.length ? `You do ${mine.length === 1 ? "one job" : NUM[mine.length] + " jobs"} yourself: ${names(mine)}.` : own ? "And you do none of the five jobs." : n === 3 ? "That sounds like everything, so you do nothing." : "You do nothing: there's a farmer, after all."}`,
        `${own ? "The shop runs on a server of your own, so there's no provider." : `${co(`model = "${model}"`)}: ${IS[model]}. The provider takes care of ${names(has, 1)}.`} ${mine.length === 5 ? `All five jobs are in ${co("mine")}.` : mine.length ? `You do what's in ${co("mine")}: ${names(mine, 1)}.` : `${co("mine")} is empty: you do nothing.`}`);
      let asked = false, twice = false;
      JOBS.forEach((k, i) => {
        const who = byWhom(k, inp), t = T[k], first = own && k === "os" ? askFirst : null, at = (...L) => (i ? [11, 12] : [10, 11, 12]).concat(L); s.day = i;
        if (who === "provider") {
          const e = !mine.includes(k) ? "" : twice ? " You did it as well, for nothing." : " You did the same job, so your work was for nothing.", c = !mine.includes(k) ? "" : twice ? ` It's in ${co("mine")} too, for nothing.` : ` It's in ${co("mine")} too, but the ${co("if")} is true already, so nobody looks there.`;
          twice = twice || mine.includes(k); s.done[k] = who; return add(at(13), s, t.farmer[0] + e, t.farmer[1] + c);
        }
        if (who === "you") { const q = first || (own || asked ? null : askLeft(k)); asked = true; s.done[k] = who; return add(at(14, 15), s, t.you[0], t.you[1], q); }
        add(at(14), s, t.come[0], t.come[1]);
        const q = first || (k === "access" || !asked && !own && !yoursAlone(k) ? askNobody(k, model) : null); asked = true; s.done[k] = who; add([16, 17], s, ...t.nobody(model), q);
      });
      const L = lost(s.done), H = L.filter(yoursAlone), K = 5 - L.length; s.day = null;
      const left = K ? `${big(NUM[K])} of five baskets ${K === 1 ? "is" : "are"} left.` : "All five baskets are gone.", hurt = `The shop was hurt on ${L.length === 5 ? "all" : NUM[L.length] + " of"} five days.`, next = MODELS[n + 1];
      const e = !L.length ? `All five baskets are yours${waste.length ? `. But the farmer looks after ${names(waste)} anyway, so that part of your work was for nothing.` : own ? ", but you had to do all five jobs. In the bare bed, the farmer would look after the fence." : model === "SaaS" ? ", and you did only two jobs. They stay with the one who knows who your friends are: you." : `, and you did ${NUM[mine.length]} jobs. In the ${BED[next]}, the farmer would look after ${names([JOBS[n]])}, too.`}`
        : waste.length ? `${left} You worked on ${names(waste)}, but the farmer does that anyway. And nobody looked after ${names(L)}.`
          : own ? `${left} Nobody looked after ${names(L)}, and without a farmer, every job is yours. Press a job to do it yourself.`
            : H.length === L.length ? `${left} The farmer did everything in the contract, but she can't know ${and([L.includes("access") && "who should still have a key", L.includes("settings") && "that your sign is an old one"].filter(Boolean))}. Press ${L.length === 1 ? "the job" : "a job"} to do it yourself.`
              : `${left} Nobody looked after ${names(L)}: that isn't in your contract, so it's your part. Press a job to do it yourself.`;
      const c = !L.length ? `Nothing hurt the shop all week${waste.length ? `. But ${names(waste, 1)} in ${co("mine")} changed nothing: that's the provider's part.` : own ? `, but you had to do all five jobs. With IaaS, the provider would take over ${co("hardware")}.` : model === "SaaS" ? `, and you did only two jobs. They stand at positions 3 and 4, and no number in ${co("TAKES")} is above 3: they're yours in every model.` : `, and you did ${NUM[mine.length]} jobs. With ${next}, the provider would take over ${co(JOBS[n])}, too.`}`
        : waste.length ? `${hurt} ${big(names(waste, 1))} in ${co("mine")} changed nothing: that's the provider's part. And ${co("done_by")} says ${co('"nobody"')} for ${names(L, 1)}.`
          : own ? `${hurt} ${co("done_by")} says ${co('"nobody"')} for ${names(L, 1)}: without a provider, every job is yours. Press a job to put it in ${co("mine")}.`
            : H.length === L.length ? `${hurt} ${big(names(L, 1))} ${L.length === 1 ? `stands at position ${JOBS.indexOf(L[0])}` : "stand at positions 3 and 4"}, and no number in ${co("TAKES")} is above 3. So ${L.length === 1 ? "it's" : "they're"} never the provider's part. Press ${L.length === 1 ? "the job" : "a job"} to put it in ${co("mine")}.`
              : `${hurt} ${co("done_by")} says ${co('"nobody"')} for ${names(L, 1)}: with ${model}, that's your part. Press a job to put it in ${co("mine")}.`;
      add([11, 18], s, e, c, askEnd(L, inp));
      return s.done;
    },
    draw(s, { inp, code: C }) {
      const { model, mine } = inp, v = C ? 1 : 0, n = TAKES[model], X = i => 38 + 71 * i, nodes = [], edges = [];
      const line = (k, a, b, t, cls) => { nodes.push({ k: k + "0", x: X(a) - 31, y: 91, hide: true }, { k: k + "1", x: X(b) + 31, y: 91, hide: true }); edges.push({ k, a: k + "0", b: k + "1", v: t, cls }); };
      if (n) line("theirs", 0, n - 1, C ? "provider" : "farmer", "seen");
      line("yours", n, 4, "your part", "");
      JOBS.forEach((k, i) => {
        const x = X(i), done = s.done[k], now = s.day === i, gone = done === "nobody", their = inContract(k, model), who = their ? mine.includes(k) ? "both" : C ? "provider" : "farmer" : mine.includes(k) ? "you" : done ? "nobody" : "?";
        nodes.push({ k: "job-" + k, x, y: 128, pw: 44, pic: J[k].pic[v], v: J[k].n[v], sub: who, tap: k, lbl: `${J[k].n[v]}, ${who === "?" ? "nobody so far" : who}. Press to ${mine.includes(k) ? "leave it" : "do it yourself"}`, cls: gone ? "bad" : now ? "on" : done ? "seen" : "" });
        nodes.push({ k: "who-" + k, x, y: gone ? 214 : 26, pw: 40, pic: J[k].wp[v], v: J[k].who[v], sub: gone ? J[k].lost[v] : DAYS[i], cls: gone ? "bad" : now ? "on" : done ? "dim" : "" });
        if (!gone) nodes.push({ k: "own-" + k, x, y: 214, pw: 40, pic: C ? "shop" : "basket", v: done ? C ? "fine" : "kept" : C ? "shop" : "basket", cls: done ? "ok" : "" });
      });
      return [
        { t: "cells", k: "model", cap: C ? "model: what the provider takes over" : "Your bed: what the farmer looks after", items: MODELS.map((m, i) => ({ k: m, v: C ? m : BED[m].replace(" bed", ""), sub: C ? ["nothing", "hardware", "+ os", "+ app"][i] : ["nothing", "fence", "+ cover", "+ plants"][i], tap: "m-" + m, lbl: `${C ? m : BED[m]}${m === model ? ", chosen" : ". Press to choose it"}`, cls: m === model ? "on" : "" })) },
        { t: "graph", k: "week", h: 266, mw: 520, cap: C ? "What comes, which job stops it, your shop" : "Who comes, which job stops them, your basket", alt: C ? "Five days: what comes, which job stops it, and the shop" : "Five days: who comes, which job stops them, and your basket", nodes, edges },
        { t: "grid", k: "all", more: true, cap: C ? "Every model: you, or them (the provider)" : "Who does what, in every contract", cols: MODELS.map(m => C ? m : BED[m].replace(/ (bed|field)/, "")), rows: JOBS.map(k => J[k].n[v]), cells: JOBS.map(k => MODELS.map(m => ({ v: inContract(k, m) ? C ? "them" : "farmer" : "you", cls: inContract(k, m) ? "seen" : m === model ? "on" : "" }))) },
      ];
    },
    tap(k, s, inp) { if (k.startsWith("m-")) inp.model = k.slice(2); else inp.mine = inp.mine.includes(k) ? inp.mine.filter(x => x !== k) : inp.mine.concat(k); return { inp }; },
    goals: [
      { n: { e: "Keep all five baskets, and do only two jobs yourself", c: "Get through the week unhurt, with only two jobs of your own" }, ok: x => x.end && !lost(x.result).length && x.inp.mine.length === 2, by: { inp: { model: "SaaS", mine: ["access", "settings"] } } },
      { n: { e: "Bring plants of your own, and keep all five baskets with as few jobs as possible", c: "Run code of your own, and get through the week unhurt with as few jobs as possible" }, ok: x => x.end && !lost(x.result).length && x.result.app === "you" && x.inp.mine.length === 3, by: { inp: { model: "PaaS", mine: ["app", "access", "settings"] } } },
      { n: { e: "Rent the full bed, do three jobs yourself, and still lose two baskets", c: "Take SaaS, do three jobs yourself, and still get hurt on two days" }, ok: x => x.end && x.inp.model === "SaaS" && x.inp.mine.length === 3 && lost(x.result).length === 2, by: { inp: { model: "SaaS", mine: ["hardware", "os", "app"] } } },
    ],
    think: ["Go through the jobs from the ground up and ask for each one: <b>who does this?</b> If the answer is \"they will, surely\", look it up in the contract.", "A provider can take over what is the same for all customers. What only you can know stays with you: who may come in, and what is meant for everybody.", "Choose the model by two questions: what must you be able to change yourself, and how many of these jobs do you really have time for?", "In an interview, give an example for both sides: \"The provider replaces a broken disk. We close the account of somebody who leaves.\""],
    life: ["At a swimming pool, the staff look after the water and the building. Nobody checks for you whether your locker is shut.", "A bank protects its cash machines. But if somebody has your card and your PIN, the machine can't see that it isn't you.", "A landlord repairs the roof. If it rains in through a window that you left open, that's your part."],
    map: [["The farmer", "The cloud provider"], ["Own field, bare bed, covered bed, full bed", "A server of your own, IaaS, PaaS, SaaS: <code>model</code>"], ["The fence around the whole farm", "<code>hardware</code>: buildings, power, machines"], ["The cover, which gets new holes again and again", "<code>os</code>: the operating system and its updates"], ["The plants: yours, or the farmer's", "<code>app</code>: your own code, or a finished program"], ["Who has a key to your gate", "<code>access</code>: who can log in, and what they may do"], ["The old sign \"Please take some!\"", "<code>settings</code>: a folder that is open to everybody"], ["A basket is gone", "The shop is offline, or data gets out"]],
    limit: "Here every job is done completely or not at all. Real contracts have more lines, and some jobs are shared: on many platforms, the provider looks after the programming language, but the libraries that you bring along are yours. Good providers also warn you about old keys and open folders. And the more they do for you, the less you can change yourself.",
    py: () => "week(model, mine)",
  });
})();
// ==== cloud.aws ====
// A function that makes a small copy of every new file starts itself when its copies land where its trigger looks: another place prevents the circle, a check inside only stops it later.
(() => {
  const WATCH = "uploads/", MAX = 7, PLACES = [WATCH, "uploads/small/", "small/"], SEAT = { [WATCH]: "table", "uploads/small/": "basket", "small/": "cupboard" };
  const co = t => `<code>${t}</code>`, NUM = ["none", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"], opt = (...L) => L.map(([e, c]) => ({ e, c: c === undefined ? e : c }));
  const sizes = inp => inp.copies === 2 ? ["s", "m"] : ["s"], inside = out => out.startsWith(WATCH), circle = inp => inside(inp.out) && inp.look === "no", times = n => n === 1 ? "once" : n === 2 ? "twice" : `${n < 10 ? NUM[n] : n} times`;
  const WHO = ["yours", "for a teddy", "for a mouse", "for a ladybird", "for an ant", "for a flea", "for a grain of sand", "for a speck of dust"], PW = { 1: [46, 40, 35, 31, 28, 26, 24, 23], 2: [42, 34, 28, 22] };

  // the four questions, each asked just before its answer can be seen
  const askNext = ({ out, copies, look }) => {
    const two = copies === 2, it = two ? "The small shirts lie" : "The small shirt lies", key = `${out}s-cat.jpg`;
    if (!inside(out)) return { q: { e: `${two ? "The small shirts are" : "The small shirt is"} in the cupboard. What does he do tomorrow?`, c: `${key} is a new file in the same bucket. Does it start the function, too?` }, opts: opt([two ? "He gets up and sews copies of the copies" : "He gets up and sews a copy of the copy", "Yes: every new file in the bucket does"], ["Nothing: there's no new shirt on the table", "No: its key begins with small/"]), a: 1, why: { e: "He only looks at the table. He doesn't notice what happens in the cupboard.", c: "The function starts only for keys that begin with uploads/. The bucket is the same, but the beginning isn't." } };
    if (look === "yes") return { q: { e: `${two ? "The small shirts have" : "The small shirt has"} his own label inside. Does he still get up for ${two ? "them" : "it"}?`, c: `The function now looks at the name first. Does ${key} still start it?` }, opts: opt(["Yes: to read the label, he has to get up", "Yes: the check is a line of the function"], ["No: he knows that it's his own work", "No: the check keeps it from starting"]), a: 0, why: { e: "The label is inside the shirt, so he can't see it from his armchair.", c: "To run this line, the function has to be running already. And you pay for every run." } };
    return out === WATCH ? { q: { e: `${it} on the table. What does Uncle Emil do tomorrow?`, c: `${key} is in the bucket now. What happens next?` }, opts: opt(["Nothing: his work is done", "Nothing: the function wrote it itself"], [two ? "He sews copies of the copies" : "He sews a copy of the copy", "It starts the function again"], ["He sews your shirt once more", "The photo is copied once more"]), a: 1, why: { e: `He looks for new shirts on the table, and ${two ? "these are" : "this one is"} new. Yours isn't new any more, so he doesn't sew that one again.`, c: "S3 only looks at how a new key begins, not at who wrote the file. The photo isn't new any more, so it isn't copied again." } }
      : { q: { e: `${it} in the basket, and the basket stands on the table. Does he get up again?`, c: `The new key is ${key}. Does it start the function again?` }, opts: opt(["Yes: what's in the basket is on the table, too", "Yes: it begins with uploads/, too"], ["No: the basket is another place than the table", "No: it's in another folder, small/"]), a: 0, why: { e: "Whoever looks at the table sees the basket, too. It's a part of the table, not a place far away from it.", c: "For S3, a key is one long text, and the rule only looks at how it begins." } };
  };
  const askThird = { q: { e: "On the second evening, he got up twice. How often will he get up on the third?", c: "In the second round there were two runs. How many are there in the third?" }, opts: opt(["Twice again", "Two again"], ["Three times", "Three"], ["Four times", "Four"]), a: 2, why: { e: "He has sewn two copies of each of the two shirts. That makes four new ones, and he gets up for each of them.", c: "Each of the two runs has written two files. That makes four new ones, and each of them starts a run." } };
  const askStop = { q: { e: "What would make him stop by himself?", c: "What would make the runs stop by themselves?" }, opts: opt(["You take your own shirt off the table", "Delete the photo that started it all"], ["He may sew only one shirt a week", "Allow only one run at a time"], ["His copies go somewhere off the table", "Write the copies outside of uploads/"]), a: 2, why: { e: "Your shirt was only the beginning, and one shirt a week only makes the circle slower. It ends when a copy no longer lies on the table.", c: "The photo was only the beginning, and one run at a time only makes the circle slower. It ends when a copy no longer starts a run." } };
  const askThree = ({ out, copies, look }) => {
    const per = inside(out) ? 1 + copies : 1, V = copies === 2 ? [3, 6, 9] : [3, 6, 0];
    return { q: { e: "Tomorrow, you leave three new shirts on the table. How often does he get up for them in all?", c: "Tomorrow, three photos are uploaded. How many runs is that in all?" }, opts: V.map(n => n ? { e: `${NUM[n][0].toUpperCase() + NUM[n].slice(1)} times`, c: `${n} runs` } : { e: "Again and again, without end", c: "More and more, without end" }), a: V.indexOf(3 * per),
      why: per === 1 ? { e: "He gets up only for new shirts on the table, and his own work goes into the cupboard.", c: "Only the photos begin with uploads/. What the function writes starts nothing." } : { e: `He gets up once for each shirt of yours, and once more for each small copy, to read the label.`, c: `Each photo starts one run, and so does each small copy: ${copies === 2 ? "3 + 6" : "3 + 3"}.` } };
  };

  PLAY({
    id: "cloud.aws",
    name: inp => ({ e: circle(inp) ? `You left one shirt on the table. Why are there ${inp.copies === 2 ? "fifteen" : "eight"} now?` : "One new shirt on the table: how often does he get up?", c: "One upload: how many runs of the function?" }),
    story: { e: "Whenever Uncle Emil sees a new shirt on the table, he sews a small copy of it. Today, you leave yours there.", c: "Whenever a new photo arrives in S3 (object storage), a Lambda function runs and saves a small copy of it." },
    task: { e: "See what his copies do to him. Then find a place for them where the sewing stops by itself.", c: "See what happens to the function's own files. Then find a place for them where the runs stop." },
    press: { e: "Press a place, and his copies go there. Press his label to choose: does he look for it before he sews?", c: "Press a place, and the copies go there (OUT). Press the check to add it to the function, or remove it." },
    watch: { e: "What makes him get up? And where does his own work end up?", c: "What starts the function? And where do its own files end up?" },
    got: { e: "He only sees that there's a new shirt on the table, not that he made it himself. So whatever a helper makes must end up where nobody takes it for a new job.", c: "The trigger sees how a key begins, not who wrote the file. If a function writes where its own trigger looks, it starts itself. Keys that begin in another way prevent that. A check inside costs one more run for each copy." },
    quiz: { q: { e: "An alarm hears a loud noise in the house and rings its bell for a minute. When does it never stop?", c: "A function starts for every new key that begins with in/. Where can it write without starting itself?" },
      opts: opt(["When the bell hangs outside in the garden", "in/done/"], ["When the bell hangs in the house, too", "out/"], ["When the first noise lasts two minutes", "in/out/"]), a: 1,
      why: { e: "It hears its own bell, and for the alarm that's a loud noise in the house like any other. So it rings again.", c: "Only out/ has another beginning. A key such as in/done/a.txt begins with in/, however long it goes on." } },
    start: { out: WATCH, copies: 1, look: "no" }, restart: true,
    inputs: [
      { k: "out", n: { e: "Where his copies go", c: "OUT" }, t: "pick", opts: [[WATCH, { e: "on the table", c: "uploads/" }], ["uploads/small/", { e: "in the basket on the table", c: "uploads/small/" }], ["small/", { e: "in the cupboard", c: "small/" }]] },
      { k: "copies", n: { e: "Copies of each shirt", c: "SIZES" }, t: "pick", num: true, opts: [[1, { e: "one: for a teddy", c: "s" }], [2, { e: "two: for a teddy and a doll", c: "s, m" }]] },
      { k: "look", n: { e: "Does he look for his own label first?", c: "Check the name first?" }, t: "pick", opts: [["no", "no"], ["yes", "yes"]] },
    ],
    tries: [
      { n: { e: "Into the basket on the table", c: "Into uploads/small/" }, inp: { out: "uploads/small/", copies: 1, look: "no" } },
      { n: { e: "Two copies of each shirt", c: "Two sizes of each photo" }, inp: { out: WATCH, copies: 2, look: "no" } },
      { n: { e: "He looks for his label first", c: "Check the name first" }, inp: { out: WATCH, copies: 1, look: "yes" } },
    ],
    // mostly the cases in which something goes wrong or costs more than you think
    random(r) { const out = PLACES[[0, 1, 1, 0, 2][Math.floor(r() * 5)]]; return { out, copies: 1 + Math.floor(r() * 2), look: r() < .5 ? "no" : "yes" }; },
    hint: { e: "Walk along the arrows with your finger. If you come back to where you started, only his label can stop him.", c: "Walk along the arrows with your finger. If you come back to where you started, only a check can stop the runs." },
    code: inp => `# a new file in here starts a run
WATCH = "uploads/"
OUT = "${inp.out}"
SIZES = [${sizes(inp).map(x => `"${x}"`).join(", ")}]
files, waiting = [], []

def put(key):
    files.append(key)
    if key.startswith(WATCH):
        waiting.append(key)

# one run of the function
def shrink(key):
    name = key.split("/")[-1]
${inp.look === "yes" ? `    if name.startswith(("s-", "m-")):
        return
` : ""}    for size in SIZES:
        put(OUT + size + "-" + name)

def upload(key):
    put(key)
    runs = 0
    # after 7 runs, we pull the plug
    while waiting and runs < 7:
        shrink(waiting.pop(0))
        runs += 1
    return runs, files`,
    run(inp, add) {
      const { out, copies, look } = inp, two = copies === 2, chk = look === "yes", d = chk ? 2 : 0, L = { append: 8, if: 9, wait: 10, name: 14, chk: 15, ret: 16, for: 15 + d, put: 16 + d, up: 19 + d, while: 22 + d, shrink: 23 + d, more: 24 + d, end: 25 + d };
      const s = { files: [], hand: [], runs: 0, ev: "", drop: "", off: false }, on = out === WATCH ? "there, too" : "into the cupboard", bk = out === "uploads/small/", them = two ? "them" : "it", waiting = [];
      const put = (key, g) => { const f = { key, g, now: "" }; s.files.push(f); return f; }, ring = f => { if (f.key.startsWith(WATCH)) { f.now = "new"; waiting.push(f); } };
      // one run: takes the oldest waiting file, and makes the copies
      const turn = () => { const f = waiting.shift(); f.now = "done"; s.runs++; return sizes(inp).map(z => ({ key: `${out}${z}-${f.key.split("/").pop()}`, g: f.g + 1 })); };
      const runTo = n => { while (waiting.length && s.runs < n) turn().forEach(x => ring(put(x.key, x.g))); };
      ring(put("uploads/cat.jpg", 0)); s.ev = "wait";
      add([L.up, L.append, L.if, L.wait], s, `You leave your shirt on the table. He'll sew ${two ? "two small copies" : "a small copy"} of it and put ${them} ${bk ? "into the basket, which stands on the table" : on}.`,
        `${co('put("uploads/cat.jpg")')}: a photo arrives. Its key begins with ${co("uploads/")}, so a run of the function is waiting for it now. The ${two ? "small copies" : "small copy"} will go to ${co(out)}.`);
      s.hand = turn(); s.ev = "on";
      add([L.while, L.shrink, L.name].concat(chk ? L.chk : []), s, `A new shirt on the table, so he gets up. ${chk ? "He looks for his own label and finds none, so he sews" : "He sews"} ${two ? "two small ones: one would fit a teddy, the other a doll" : "a small one, just right for a teddy"}.`,
        `Run 1: the function takes the name out of the key, ${co("cat.jpg")}. ${chk ? `It doesn't begin with ${co("s-")} or ${co("m-")}, so the function goes on. ` : ""}The new ${two ? `names are ${co("s-cat.jpg")} and ${co("m-cat.jpg")}` : `name is ${co("s-cat.jpg")}`}.`);
      const first = s.hand.map(x => put(x.key, x.g)); s.hand = []; s.ev = ""; s.drop = "on";
      add([L.for, L.put, L.append], s, `${chk ? `He sews his own label into ${two ? "each of them" : "it"}. Then he puts ${them}` : `He puts ${them}`} ${bk ? `into the basket. That looks tidy: only your shirt still lies around` : out === WATCH ? "on the table, next to yours" : "into the cupboard and shuts the door"}.`,
        `The ${two ? "copies are" : "copy is"} saved: ${two ? `${co(first[0].key)} and ${co(first[1].key)}` : co(first[0].key)}. ${bk ? "On the screen, that looks like a folder of its own." : out === WATCH ? "That's right next to the photo." : `The bucket is the same, but ${two ? "these keys begin" : "this key begins"} in another way.`}`);
      const q = askNext(inp); s.drop = "";
      if (!inside(out)) {
        first.forEach(f => f.now = "safe");
        add([L.if, L.more, L.while], s, "The next evening, he looks at the table. Only your shirt lies there, and he has done that one. So he stays in his armchair.", `${two ? `Neither of the new keys begins` : `${co(first[0].key)} doesn't begin`} with ${co("uploads/")}, so the ${co("if")} is false and nothing is waiting. The ${co("while")} ends after one run.`, q);
        add([L.end], s, `One new shirt, and he got up once. He looks for work in one place and puts his own work in another, so the arrows never lead him back.${chk ? " He hasn't needed the label." : ""}`, `One upload, one run${two ? " for both sizes" : ""}. ${co("OUT")} doesn't begin with ${co("WATCH")}, so what the function writes can't start it again.${chk ? " The check was never needed." : ""}`, askThree(inp));
      } else if (chk) {
        first.forEach((f, i) => {
          first.slice(i ? 1 : 0).forEach(x => { if (!x.now) ring(x); }); turn(); f.now = "own"; s.ev = "on";
          add(i ? [L.more, L.while, L.shrink, L.name, L.chk, L.ret] : [L.if, L.wait, L.more, L.while, L.shrink, L.name, L.chk, L.ret], s, i ? "The doll's shirt is new on the table, too. He gets up for it, finds his label, and sits down again." : `${bk ? "The basket is on the table, so something new is on the table, and he gets up." : "Something new is on the table, so he gets up."} Then he finds his own label in it, and sits down again.`,
            i ? `Run 3 for ${co(f.key)}: the function starts, looks at the name, and stops. Nothing is waiting any more.` : `The key begins with ${co("uploads/")}, so run 2 starts. But the name begins with ${co("s-")}: ${co("return")}, and no new file is written.`, i ? null : q);
        });
        s.ev = "";
        add([L.more, L.while, L.end], s, `Now he stops by himself. But for one new shirt he got up ${times(s.runs)}, and ${times(s.runs - 1)} for nothing. If his copies went into the cupboard, once would be enough.`, `The check ends the circle. But one upload has cost ${s.runs} runs, and ${s.runs - 1 === 1 ? "one of them has" : "two of them have"} done nothing. With ${co('OUT = "small/"')}, one run would be enough.`, askThree(inp));
      } else {
        first.forEach(ring); s.ev = s.drop = "on";
        if (two) {
          runTo(3); add([L.if, L.wait, L.while, L.shrink, L.put], s, `${bk ? "There are two new shirts on the table, even if they lie in a basket." : "For him, there are two new shirts on the table."} He gets up for each of them, and sews two copies each time. Now there are four new ones.`,
            `Both keys begin with ${co("uploads/")}, so S3 starts two runs. Each of them writes two files: now four are waiting.`, q);
          runTo(MAX); add([L.while, L.shrink, L.put, L.append, L.if, L.wait], s, "On the third evening, he gets up four times, and sews two copies each time. That's eight new shirts: twice as many as the evening before.", "Runs 4 to 7, one for each waiting file. They write eight new files: every round has twice as many as the one before.", askThird);
        } else {
          runTo(2); add([L.if, L.wait, L.while, L.shrink, L.put], s, bk ? "There's something new on the table, even if it lies in a basket. So he gets up, and the next copy would fit a mouse." : "For him, it's a new shirt on the table. It makes no difference that he made it himself, so he gets up. The next copy would fit a mouse.",
            `${co(first[0].key)} begins with ${co("uploads/")}, so S3 starts run 2. ${bk ? "The folder in between makes no difference." : "To S3, it's a new file like any other."} The next copy is called ${co("s-s-cat.jpg")}.`, q);
          runTo(3); add([L.while, L.shrink, L.put], s, `On the third evening, there's the mouse's shirt: new ${bk ? "in the basket, and so on the table" : "on the table"}. He gets up, and the next one would fit a ladybird.`, `Run 3, for ${co("s-s-cat.jpg")}. Each name gets one more ${co("s-")}, so you can read in it how often it has gone round.`);
          runTo(6); add([L.while, L.shrink, L.put], s, "Evenings four, five and six. He makes no mistake: each time, there really is a new shirt on the table. And each time, he has put it there himself.", "Runs 4, 5 and 6. No error appears anywhere, because every run does just what it should. And each one writes the file that starts the next.");
          runTo(MAX);
        }
        s.off = true; s.ev = s.drop = "";
        add([L.more, L.while], s, two ? "Now you take his needle away. Tomorrow he'd get up eight times, and the day after sixteen times." : "After the seventh evening, you take his needle away. The next new shirt is already there, so without you he'd go on.",
          `After run 7, ${co("runs &lt; 7")} is false: here we pull the plug. ${two ? "Eight files are waiting, and after them it would be sixteen." : `One more file is waiting already, so without this limit the ${co("while")} would never end.`}`);
        s.ev = s.drop = "bad";
        add([L.end], s, `One shirt from you, ${two ? "fourteen" : "seven"} from him. ${bk ? "The basket hasn't helped, because it stands on the table: the arrows still go round in a circle." : "He puts his copies where he looks for new shirts, so the arrows go round in a circle."} Press another place for his copies.`,
          `One upload, ${s.runs} runs, and ${two ? "eight files are" : "the next file is"} waiting already. ${bk ? `${co("OUT")} begins with ${co("WATCH")}, so the folder inside hasn't helped` : `${co("OUT")} is the same as ${co("WATCH")}, so the function starts itself`}. Press another place for the copies.`, askStop);
      }
      return [s.runs, s.files.map(f => f.key)];
    },
    draw(s, { inp, code: C }) {
      const { out, look, copies } = inp, nodes = [], edges = [], Y = 204, X = { [WATCH]: [14, 196], "uploads/small/": [210, 344], "small/": [252, 352] };
      // a frame around a place: four invisible corners, and lines between them
      const line = (k, x0, y0, x1, y1, more) => { nodes.push({ k: k + "a", x: x0, y: y0, hide: true }, { k: k + "b", x: x1, y: y1, hide: true }); edges.push({ k, a: k + "a", b: k + "b", ...more }); };
      const frame = (k, x0, y0, x1, y1, cls, v) => { line(k + 1, x0, y0, x1, y0, { cls }); line(k + 2, x1, y0, x1, y1, { cls }); line(k + 3, x0, y1, x1, y1, v ? { cls, v } : { cls }); line(k + 4, x0, y0, x0, y1, { cls }); };
      frame("all", 6, 132, 354, 310, "", C ? 'keys that begin with "uploads/"' : "all of this is on the table"); frame("bas", 204, 142, 346, 300, out === "uploads/small/" ? "seen" : ""); frame("cup", 244, 6, 354, 116, out === "small/" ? "seen" : "");
      if (!C) { line("leg1", 26, 310, 26, 326, {}); line("leg2", 334, 310, 334, 326, {}); }
      // the shirts lie in rows inside the place they belong to
      const at = { [WATCH]: { x: X[WATCH][0], y: Y, h: 0 }, "uploads/small/": { x: X["uploads/small/"][0], y: Y, h: 0 }, "small/": { x: X["small/"][0], y: C ? 71 : 60, h: 0 } };
      for (const f of s.files) {
        const p = f.key.slice(0, f.key.lastIndexOf("/") + 1), w = PW[copies][f.g], q = at[p]; if (q.x + w > X[p][1]) { q.y += q.h + 3; q.x = X[p][0]; q.h = 0; }
        nodes.push({ k: "f-" + f.key, x: q.x + w / 2, y: q.y + w / 2, pw: w, pic: C ? "photo" : "shirt", v: "", cls: f.now === "new" ? "on" : f.now === "safe" ? "ok" : f.now ? "seen" : "" }); q.x += w + 3; q.h = Math.max(q.h, w);
      }
      s.hand.forEach((x, i) => nodes.push({ k: "f-" + x.key, x: 185 + 34 * i, y: 36, pw: 32, pic: C ? "photo" : "shirt", v: "", cls: "on" }));
      const place = (p, x, y) => { const mine = p === out, name = C ? p : SEAT[p]; nodes.push(C ? { k: "p-" + p, x: x + 45, y, box: true, bw: p === "uploads/small/" ? 124 : 84, v: name, sub: mine ? p === WATCH ? "WATCH and OUT" : "OUT" : p === WATCH ? "WATCH" : "", tap: "p:" + p, lbl: `${p}. Press: the copies go there`, cls: mine ? "on" : "" } : { k: "p-" + p, x: x + 17, y, pw: 34, pic: SEAT[p], lab: "right", v: name, sub: mine ? "his copies" : "", tap: "p:" + p, lbl: `${name}. Press: his copies go there`, cls: mine ? "on" : "" }); };
      place(WATCH, 14, 162); place("uploads/small/", C ? 230 : 212, 166); place("small/", 254, 30);
      nodes.push({ k: "he", x: 140, y: 36, pw: 50, pic: C ? "code" : "man", lab: "left", v: C ? "shrink" : "Uncle Emil", sub: C ? `runs: ${s.runs}` : s.runs ? s.runs < 3 ? `got up ${times(s.runs)}` : `got up ${s.runs} times` : "in his armchair", cls: s.hand.length || s.ev === "on" ? "on" : "" });
      nodes.push({ k: "look", x: 42, y: 72, pw: 32, pic: C ? "magnifier" : "tag", v: C ? "check" : "his label", sub: look === "yes" ? C ? "on" : "looks first" : C ? "off" : "doesn't look", tap: "look", lbl: C ? `Check the name first: ${look}. Press to change it` : `Look for his own label first: ${look}. Press to change it`, cls: look === "yes" ? "on" : "" });
      // what makes him get up, and where his work goes
      const [tx, ty, lx, ly] = { [WATCH]: [186, 132, 194, 92], "uploads/small/": [240, 142, 180, 112], "small/": [244, 64, 202, 78] }[out];
      nodes.push({ k: "from", x: 106, y: 132, hide: true }, { k: "to", x: tx, y: ty, hide: true });
      edges.push({ k: "ev", a: "from", b: "he", dir: true, cls: s.ev }, { k: "drop", a: "he", b: "to", dir: true, cls: s.drop });
      line("say1", C ? 88 : 96, 90, C ? 88.1 : 96.1, 90, { v: C ? "event" : "new", cls: s.ev }); line("say2", lx, ly, lx + .1, ly, { v: C ? "put" : "copy", cls: s.drop });
      const last = s.files[s.files.length - 1], wait = s.files.filter(f => f.now === "new").length;
      return [
        { t: "graph", k: "room", h: 330, mw: 520, cap: C ? "What starts the function, and where its files go" : "What makes him get up, and where his copies go", alt: C ? `Three places for files and the function: ${s.files.length} files, ${s.runs} runs` : `The table with the basket on it, the cupboard and Uncle Emil: ${s.files.length} shirts`, nodes, edges },
        C && { t: "lines", k: "vals", items: [{ k: "key", v: `key = "${last.key}"`, cls: "seen" }, { k: "wait", v: `waiting: ${wait} ${wait === 1 ? "key" : "keys"}` }] },
        { t: "lines", k: "all", more: true, num: true, prose: !C, cap: C ? "files: every key, and the run it started" : "Every shirt, in the order in which it was made", items: s.files.map((f, i) => ({ k: f.key, v: C ? f.key : f.g === 1 && f.key.includes("/m-") ? "for a doll" : WHO[f.g], sub: f.now === "new" ? C ? "waiting" : "new on the table" : f.now === "own" ? C ? `run ${i + 1}: return` : "he got up for nothing" : f.now === "safe" ? C ? "no run" : "in the cupboard" : f.now ? C ? `run ${i + 1}` : "he got up" : "" })) },
      ].filter(Boolean);
    },
    tap(k, s, inp) { if (k === "look") inp.look = inp.look === "yes" ? "no" : "yes"; else inp.out = k.slice(2); return { inp }; },
    goals: [
      { n: { e: "Get two copies of your shirt, and let him get up only once", c: "Get both sizes, s and m, with a single run" }, ok: x => x.end && x.inp.copies === 2 && x.result[0] === 1, by: { inp: { out: "small/", copies: 2, look: "no" } } },
      { n: { e: "Leave his copies on the table, and let him stop by himself", c: "Keep the copies under uploads/, and let the runs stop by themselves" }, ok: x => x.end && inside(x.inp.out) && x.result[0] < MAX, by: { inp: { out: WATCH, copies: 1, look: "yes" } } },
      { n: { e: "Let him get up exactly three times, and then stop by himself", c: "Make it exactly 3 runs, and then let them stop by themselves" }, ok: x => x.end && x.result[0] === 3, by: { inp: { out: "uploads/small/", copies: 2, look: "yes" } } },
    ],
    think: ["Draw two arrows: <b>what starts this program</b>, and <b>where does it write</b>? If you can walk along them back to the start, it can go on without end.", "A folder inside a watched folder is watched, too. Look at how a name begins, not at how it ends.", "A check inside the program stops the circle, but the program has to start for it. Another place keeps it from starting at all.", "In an interview, one sentence is enough: \"The trigger only looks at uploads/, and the function writes to small/, so it can't start itself.\""],
    life: ["If a microphone is too close to its loudspeaker, it hears its own sound, which comes out louder and is heard again: that's the terrible whistle.", "A dog in the mountains barks at its echo. For the dog, that's another dog, so it barks back.", "Two automatic email replies can answer each other all night if they're badly set up: each reply is a new email for the other one."],
    map: [["Uncle Emil", "The function <code>shrink</code>, on AWS a Lambda function"], ["A new shirt on the table", "A new file whose key begins with <code>uploads/</code> (<code>WATCH</code>)"], ["He gets up", "One run. You pay for each of them"], ["His small copy", "A small picture (thumbnail), saved with <code>put</code>"], ["The basket on the table", "<code>uploads/small/</code>: it begins with <code>uploads/</code>, too"], ["The cupboard", "<code>small/</code>: another prefix. Another bucket works as well"], ["His own label inside the shirt", "The check of the name at the start of <code>shrink</code>"], ["You take his needle away", "<code>runs &lt; 7</code>: somebody pulls the plug"]],
    limit: "A person would notice after the second shirt. A function doesn't, unless somebody builds a check into it. In reality the runs don't wait for the next evening, and several run at once. Today, AWS usually notices a circle between S3 and Lambda and stops it after about 16 rounds. But this protection can be switched off, and it doesn't see a circle that leads through some other services. So don't rely on it: a second bucket for the copies is the safest way.",
    py: () => 'upload("uploads/cat.jpg")',
  });
})();
// ==== cloud.vpc ====
// Who may reach the database: one address, a whole range or a group. Machines are replaced and their addresses get new owners, so only the rule that names a group stays right.
(() => {
  const ID = { cap: "app-1", luca: "test-1", cook: "mail-1", cap2: "app-2" }, GROUP = { cap: "sg-app", cap2: "sg-app", luca: "sg-test", cook: "sg-mail" }, WHO = { cap: "the captain", luca: "Luca", cook: "the cook", cap2: "the second captain" }, HER = { cap: "her", luca: "Luca", cook: "the cook", cap2: "him" };
  const NTH = ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth"], NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"], LAST = 8, co = t => `<code>${t}</code>`, ip = n => "10.0.11." + n, big = t => t[0].toUpperCase() + t.slice(1), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const opt = (...L) => L.map(([e, c]) => ({ e, c: c === undefined ? e : c })), isCap = p => GROUP[p.k] === "sg-app", caps = s => s.ppl.filter(isCap), one = (s, k) => s.ppl.find(p => p.k === k);
  const may = (s, p) => s.kind === "all" || (s.kind === "cap" ? isCap(p) : s.nums.includes(p.n)), sources = s => s.kind === "all" ? ["10.0.0.0/16"] : s.kind === "cap" ? ["sg-app"] : s.nums.map(n => ip(n) + "/32");
  const cabins = L => L.length === 1 ? `cabin ${L[0]}` : `cabins ${and(L)}`, note = s => s.kind === "all" ? "everybody on board" : s.kind === "cap" ? "whoever wears a captain's cap" : cabins(s.nums);

  // ---------- what happens ----------
  const outside = s => { for (const p of s.ppl) p.in = null; };
  const knock = (s, ks) => { for (const p of s.ppl) if (!ks || ks.includes(p.k)) p.in = may(s, p); };
  // everybody has been at the door: was the note right?
  function judge(s) {
    const L = s.ppl.filter(p => p.in), ok = s.ppl.every(p => p.in === isCap(p)); s.ev.push(["visit"]); s.out.push(L.map(p => ID[p.k]));
    s.good = ok ? s.good.concat(s.good.includes(s.trip) ? [] : s.trip) : []; s.luck = ok && s.untouched && s.kind === "cabin" && s.trip > 2; s.ok = ok; s.log.push({ t: s.trip, n: note(s), src: sources(s), in: L.map(p => p.k), ok });
  }
  // the next trip: everybody gets the cabin of the one before them in the list
  const sail = s => { const L = s.ppl.map(p => p.n); s.ppl.forEach((p, i) => { p.n = L[(i + L.length - 1) % L.length]; }); s.trip++; outside(s); s.ev.push(["day"]); };
  const once = (s, k, q) => { if (s.asked.includes(k)) return null; s.asked.push(k); return q; };

  // ---------- questions ----------
  const askWho = s => ({ q: { e: `The captain sleeps in cabin ${one(s, "cap").n} now, and Luca in cabin ${one(s, "luca").n}. Who gets in?`, c: `app-1 has ${ip(one(s, "cap").n)} now, and test-1 has ${ip(one(s, "luca").n)}. Who reaches the database?` }, opts: opt(["The captain", "app-1"], ["Luca", "test-1"], ["Nobody", "Neither of them"]), a: 1, why: { e: `At the door, only the note counts, and the note says cabin ${s.nums[0]}.`, c: "The rule only compares addresses. It can't know that this one had another owner yesterday." } });
  const askWrong = { q: { e: "On the first trip, the note was right. So what's wrong with it?", c: "On the first day, the rule was right. So what's wrong with it?" }, opts: opt(["It names a cabin, but you mean a person", "It names an address, but you mean the app"], ["The number was wrong from the start", "The address was wrong from the start"], ["Luca has got the wrong cabin", "test-1 has got the wrong address"]), a: 0, why: { e: "You want the captain at the wheel, wherever she sleeps. A number only says who sleeps where on this one trip.", c: "You want the app servers to get in, wherever they are. An address only says where a machine is today." } };
  const askAll = { q: { e: "No stranger can get on board. So is it safe if everybody on board may come in?", c: "Nobody from the internet gets into this network. So is it safe to let in all of 10.0.0.0/16?" }, opts: opt(["No: Luca and the cook get to the wheel, too", "No: test-1 and mail-1 get in, too"], ["Yes: there are no strangers on the ship", "Yes: only our own machines are in there"]), a: 0, why: { e: "Only a captain can steer a ship. Being on board doesn't make anybody a captain.", c: "If somebody breaks into just one of your machines, the way to the database is open from there." } };
  const askSame = { q: { e: "New cabins for everybody. Who gets in now?", c: "New addresses for all machines. Who gets in now?" }, opts: opt(["Only the captain", "Only app-1"], ["Everybody, as before", "All of them, as before"]), a: 1, why: { e: "Every cabin is on board, so the note still fits everybody.", c: "Every address of the network is in the range, so the rule still fits all of them." } };
  const askNext = { q: { e: "New cabins for everybody. What do you have to change on the note?", c: "New addresses for all machines. What do you have to change in the rule?" }, opts: opt(["The number of the captain's cabin", "The address of app-1"], ["The names of the people on board", "The range of the network"], ["Nothing"]), a: 2, why: { e: "The note says nothing about cabins, so there's nothing on it that can be out of date.", c: "There's no address in the rule, so there's nothing in it that can be out of date." } };
  const askTrust = { q: { e: "What could still go wrong with this note?", c: "What could still go wrong with this rule?" }, opts: opt(["Somebody else puts on the cap", "Somebody puts the wrong machine into sg-app"], ["The captain gets another cabin", "app-1 gets another address"], ["A new cook comes on board", "mail-1 is replaced once more"]), a: 0, why: { e: "The note trusts the cap. So take care who gets one.", c: "The rule trusts the group. So take care who may put machines into it." } };
  const askSecond = s => s.kind === "cabin" ? { q: { e: "The second captain has just come on board. Does the door open for him?", c: "app-2 has just been started. Does it reach the database?" }, opts: opt(["Yes: he's a captain", "Yes: it's an app server"], ["No: his cabin isn't on the note", "No: its address isn't in the rule"]), a: 1, why: { e: "At the door, only the note counts. So for each new captain, somebody has to write one more cabin on it.", c: "With addresses, somebody has to add each new server to the rules, and take out each old one." } }
    : { q: { e: "The second captain has just come on board. Does the door open for him?", c: "app-2 has just been started. Does it reach the database?" }, opts: opt(["Yes: he wears a captain's cap", "Yes: it was started with the group sg-app"], ["No: nobody has written him down", "No: nobody has added its address yet"]), a: 0, why: { e: "The note doesn't count captains. Whoever has such a cap may come in, from the first minute.", c: "The rule doesn't count servers. Whatever is in the group gets in, from its first minute." } };

  // ---------- one sentence for everybody at the door ----------
  function verdict(s) {
    const C = caps(s), two = C.length > 1, IN = s.ppl.filter(p => p.in), OUT = C.filter(p => !p.in), of = k => k === "luca" ? "Luca's" : WHO[k] + "'s", row = s.good.length;
    if (s.kind === "all") return [`The door opens for everybody: for ${two ? "both captains" : "the captain"}, but for Luca and the cook, too. Nobody is locked out, but nobody is kept out, either.`, `All ${NUM[s.ppl.length]} addresses are in ${co("10.0.0.0/16")}, so all ${NUM[s.ppl.length]} machines get in. ${co("test-1")} and ${co("mail-1")} don't even need the database.`];
    if (s.kind === "cap") return [`${two ? "Both captains wear a captain's cap, so the door opens for them" : "The captain wears her cap, so the door opens for her"}. Luca and the cook have none, and their cabins don't count.${row > 1 ? ` The same note has been right on ${NUM[row]} trips now.` : ""}`, `${two ? `${co("app-1")} and ${co("app-2")} are in ${co("sg-app")}, so they get in` : `${co("app-1")} is in ${co("sg-app")}, so it gets in`}. The others are in other groups, and their addresses don't count.${row > 1 ? ` The same rule has been right on ${NUM[row]} days now.` : ""}`];
    if (s.luck) return [`The captain has ${cabins(s.nums)} again, so the door opens for her and for nobody else. But that's pure luck: you haven't touched the note.`, `${co("app-1")} has ${co(ip(s.nums[0]))} again, so the rule is right. But that's pure luck: nobody has touched it.`];
    if (s.ok) return [`The door opens for ${two ? "both captains" : "the captain"}, because ${two ? "their cabins are" : "her cabin is"} on the note. The others stay outside. So the note is right, for this trip.`, `${and(C.map(p => co(ID[p.k])))} ${two ? "have the addresses" : "has the address"} in the rule, so ${two ? "they get" : "it gets"} in, and the others don't. So the rule is right, for today.`];
    return [`${big(and(IN.map(p => `cabin ${p.n} is ${of(p.k)}`)))} now, so the door opens for ${IN.length > 1 ? "both" : HER[IN[0].k]}. ${OUT.length > 1 ? "Both captains stay outside" : `${big(WHO[OUT[0].k])} sleeps in cabin ${OUT[0].n} and stays outside`}.`,
      `${and(IN.map(p => `${co(ip(p.n))} belongs to ${co(ID[p.k])}`))} now, so ${IN.length > 1 ? "both get" : "it gets"} in. ${and(OUT.map(p => co(ID[p.k])))} ${OUT.length > 1 ? "have other addresses and are" : `has ${co(ip(OUT[0].n))} and is`} turned away.`];
  }
  const L = { day: [20, 21, 22] }, door = (s, got) => [13, 14, 7, s.kind === "cap" ? 8 : 9].concat(got ? 15 : []);
  // all at once, after the learner has pressed something
  const all = (s, add, q) => { knock(s); judge(s); add(door(s).concat(16), s, ...verdict(s), q); };

  // ---------- the demonstration: the same note on two trips ----------
  function play(inp, add) {
    const s = { trip: 1, kind: inp.note, nums: [inp.cabins[0]], untouched: true, wrote: inp.note === "cabin" ? 1 : 0, ppl: ["cap", "luca", "cook"].map((k, i) => ({ k, n: inp.cabins[i], in: null })), good: [], ok: null, luck: false, asked: [], ev: [], out: [], log: [] }, K = s.kind, n0 = s.nums[0], P = k => one(s, k);
    add(null, s, ...{ cabin: [`On the first trip, the captain sleeps in cabin ${n0}. So you write on the note: cabin ${n0} may come in.`, `On the first day, ${co("app-1")} has the address ${co(ip(n0))}. So the security group of the database gets a rule: port 5432, only from ${co(ip(n0) + "/32")}.`],
      all: ["You write on the note: everybody on board may come in. Then the captain gets in, no matter which cabin she has.", `The rule lets in ${co("10.0.0.0/16")}, the range of the whole network. Then ${co("app-1")} gets in, no matter which address it has.`],
      cap: ["You don't write a cabin on the note. It says: whoever wears a captain's cap may come in.", `The rule doesn't name an address, but a security group: ${co("sg-app")}. Every app server is started with this group.`] }[K]);
    knock(s, ["cap"]);
    add([12].concat(door(s, 1)), s, ...{ cabin: [`The captain sleeps in cabin ${n0}, so the door opens for her. She can steer the ship.`, `${co("app-1")}: its address is in ${co(ip(n0) + "/32")}, a range with just this one address. So it reaches the database.`],
      all: ["The captain is on board, so the door opens for her. She can steer the ship.", `${co("app-1")}: ${co(ip(n0))} is in ${co("10.0.0.0/16")}, so it reaches the database.`],
      cap: ["The captain wears her cap, so the door opens for her. She can steer the ship.", `${co("app-1")} is in the group ${co("sg-app")}, so it reaches the database. Nobody asks for its address.`] }[K]);
    knock(s, ["luca", "cook"]);
    add(door(s, K === "all"), s, ...{ cabin: [`Luca is six and sleeps in cabin ${P("luca").n}, the cook in cabin ${P("cook").n}. Neither cabin is on the note, so the door stays shut for both.`, `${co("test-1")} has ${co(ip(P("luca").n))}, and ${co("mail-1")} has ${co(ip(P("cook").n))}. Neither address is in the rule, so both are turned away.`],
      all: ["Luca is on board, and so is the cook. So the door opens for them, too, and Luca is only six.", `${co("test-1")} and ${co("mail-1")} have addresses in this range, too. So they reach the database, although they don't need it.`],
      cap: ["Luca is six and has no captain's cap, and the cook's hat is another one. So the door stays shut for both.", `${co("test-1")} is in ${co("sg-test")}, and ${co("mail-1")} is in ${co("sg-mail")}. The rule names neither of them, so both are turned away.`] }[K], K === "all" ? once(s, "all", askAll) : null);
    judge(s); sail(s);
    add([16].concat(L.day), s, "The second trip: everybody has drawn a new cabin. The note still hangs on the door.", "The next day, new machines have taken the place of all the old ones, for example for an update. They get addresses that have just become free. The rule stays as it is.");
    const q2 = K === "cabin" ? once(s, "who", askWho(s)) : K === "all" ? askSame : once(s, "next", askNext), n1 = P("cap").n; knock(s, ["cap"]);
    add(door(s, K !== "cabin"), s, ...{ cabin: [`The captain sleeps in cabin ${n1} now, so the door stays shut. The note says nothing about captains.`, `${co("app-1")} has ${co(ip(n1))} now, and that isn't the address in the rule. So the app can't reach its own database any more.`],
      all: [`The captain has cabin ${n1} now. For this note it makes no difference, so the door opens for her.`, `${co("app-1")} has ${co(ip(n1))} now. That's in the range as well, so it gets in.`],
      cap: [`The captain sleeps in cabin ${n1} now, but she wears the same cap. So the door opens, and nobody has touched the note.`, `${co("app-1")} has ${co(ip(n1))} now, but it has been started with the same group. So it gets in, and nobody has touched the rule.`] }[K], q2);
    knock(s, ["luca"]);
    add(door(s, K !== "cap"), s, ...{ cabin: [`Luca sleeps in cabin ${n0} now, just as the note says. So a six-year-old is at the wheel.`, `${co("test-1")} has got ${co(ip(n0))}, just as the rule says. So a test machine reaches the database with the data of your customers.`],
      all: ["Luca gets in again, too. Whoever is on board can steer, even a six-year-old.", `${co("test-1")} gets in again, too. Every machine in the network reaches the database with the data of your customers.`],
      cap: [`Luca has cabin ${n0} now, where the captain was. But he has no captain's cap, so that doesn't help him.`, `${co("test-1")} has got ${co(ip(n0))}, the old address of ${co("app-1")}. That doesn't help, because its group is still ${co("sg-test")}.`] }[K]);
    knock(s, ["cook"]);
    add(door(s, K === "all"), s, ...{ cabin: [`The cook has cabin ${P("cook").n} and stays outside. But on the next trip, cabin ${n0} can be the cook's.`, `${co("mail-1")} has ${co(ip(P("cook").n))} and is turned away. But tomorrow, ${co(ip(n0))} can be its address.`],
      all: ["And so does the cook. The note can't tell one person on board from another.", `And so does ${co("mail-1")}. The rule can't tell one machine in the network from another.`],
      cap: ["The cook stays outside, too. The cabin makes no difference.", `${co("mail-1")} is turned away, too. Its address makes no difference.`] }[K]);
    judge(s);
    add(16, s, ...{ cabin: ["The note names a cabin, and each time somebody else sleeps there. Press another note, or start the next trip.", "The rule was right for one day only. It names an address, and addresses get new owners. Press another source, or start the next day."],
      all: ["The captain is never locked out by this note. But it keeps nobody out who's on board. Press another note, or start the next trip.", `${co("app-1")} is never locked out by this rule. But it keeps out no machine in the network. Press another source, or start the next day.`],
      cap: ["The note was right on both trips. It says who somebody is, not where they sleep. Start the next trip, or bring a second captain on board.", "The rule was right on both days. It says what a machine does, not where it is. Start the next day, or one more app server."] }[K], K === "cabin" ? askWrong : K === "cap" ? askTrust : null);
    return s;
  }
  function press(s, k, add) {
    if (k === "trip") {
      if (s.trip >= LAST) return; sail(s);
      add([20, 21, 22], s, `Trip ${s.trip}: everybody draws a new cabin. The note stays as it is.`, `Day ${s.trip}: new machines, with addresses that have just become free. The rule stays as it is.`);
      return all(s, add, s.kind === "cap" ? once(s, "next", askNext) : s.kind === "cabin" && s.ppl.length < 4 && may(s, one(s, "luca")) ? once(s, "who", askWho(s)) : null);
    }
    if (k === "second") {
      if (s.ppl.length > 3) return; let n = 4; while (s.ppl.some(p => p.n === n)) n++; outside(s); s.ppl.push({ k: "cap2", n, in: null }); s.ev.push(["add"]);
      add(null, s, `The next trips are long, so a second captain comes on board. He wears a captain's cap, too, and gets cabin ${n}, which was free.`, `More customers, so one more app server is started: ${co("app-2")}. It's in the group ${co("sg-app")}, too, and gets the first free address: ${co(ip(n))}.`);
      return all(s, add, s.kind === "all" ? null : once(s, "second-" + s.kind, askSecond(s)));
    }
    // another note, or the same one with new numbers
    const kind = k.slice(5), nums = caps(s).map(p => p.n), two = nums.length > 1; if (kind === s.kind && (kind !== "cabin" || String(nums) === String(s.nums))) return add(null, s, "The note says that already, so nothing changes.", "The rule says that already, so nothing changes.");
    s.kind = kind; if (kind === "cabin") { s.nums = nums; s.wrote++; } s.untouched = false; const nth = kind === "cabin" && s.wrote > 1 ? NTH[s.wrote] || "next" : ""; s.good = []; outside(s); s.ev.push(["note", kind]);
    add(null, s, ...{ cabin: [`You ask the ${two ? "captains for their cabins" : "captain for her cabin"} and write a new note: ${cabins(nums)} may come in.${nth ? ` That's your ${nth} note with a number.` : ""}`, `You look up the ${two ? "addresses" : "address"} of ${and(caps(s).map(p => co(ID[p.k])))} and write ${two ? "them" : "it"} into the rule: ${and(nums.map(n => co(ip(n) + "/32")))}.${nth ? ` That's the ${nth} rule with an address.` : ""}`],
      all: ["You write a new note: everybody on board may come in.", `You put the range of the whole network into the rule: ${co("10.0.0.0/16")}.`], cap: ["You write a new note: whoever wears a captain's cap may come in.", `You put a security group into the rule, and no address: ${co("sg-app")}.`] }[kind]);
    all(s, add, kind === "all" ? once(s, "all", askAll) : null);
  }
  const ends = s => [s.out, s.ppl.map(p => ip(p.n)), sources(s)], replay = (inp, acts) => { const add = () => {}, s = play(inp, add); for (const k of acts) press(s, k, add); return s; };

  PLAY({
    id: "cloud.vpc",
    name: inp => ({ e: inp.note === "cabin" ? `Cabin ${inp.cabins[0]} may steer the ship. Who sleeps in cabin ${inp.cabins[0]} today?` : "The captain has a new cabin. Does the door still open?", c: "Allow an address, a range or a group?" }),
    story: { e: "On this ship, even the captain draws a new cabin for each trip. Only the note on the door of the wheel room says who may come in.", c: "Your machines are replaced often, and each new one gets a free address. One rule says who may reach the database." },
    task: { e: "See who steers on the second trip. Then find a note that is right on every trip.", c: "See who reaches the database on day 2. Then find a rule that is right every day." },
    press: { e: "Press a note to hang it on the door. The buttons start the next trip or bring a second captain.", c: "Press a source to put it into the rule. The buttons start the next day or one more app server." },
    watch: { e: "What is new on every trip, and what stays with a person?", c: "What is new every day, and what stays the same for an app server?" },
    got: { e: "A cabin number only says where somebody sleeps on this trip. A cap says who somebody is, and it moves along with them. So write down what you mean, not where it happens to be today.", c: "An address says where a machine is, and it gets new owners. A wide range lets in more than you mean. A security group moves along with the machines: new app servers are in it from the start." },
    quiz: { q: { e: "Who may have the key to the music room? Pupils come and go. Which rule needs no change?", c: "Tonight, 3 app servers become 12. Which rule of the database needs no change?" },
      opts: opt(["Ben and Ana may have it", "One rule for the address of each app server"], ["Whoever plays in the school band may have it", "A rule that names the group of the app servers"], ["Whoever sits in the second row may have it", "A rule for the address of the load balancer"]), a: 1,
      why: { e: "The band always knows who's in it. A list of names or a row of seats soon fits the wrong people.", c: "New servers start in the same group. Address rules would have to be written for each of them, and the load balancer doesn't talk to the database." } },
    start: { note: "cabin", cabins: [20, 7, 15] }, keep: true,
    inputs: [
      { k: "note", n: { e: "The first note says", c: "sources on the first day" }, t: "pick", opts: [["cabin", { e: "the captain's cabin", c: "the address of app-1" }], ["all", { e: "everybody on board", c: "10.0.0.0/16" }], ["cap", { e: "a captain's cap", c: "sg-app" }]] },
      { k: "cabins", n: { e: "First cabins: captain, Luca, cook", c: "Last part of the address: app-1, test-1, mail-1" }, t: "list" },
    ],
    check: ({ cabins: L }) => L.length !== 3 ? "Give three numbers, with commas between them." : L.some(n => typeof n !== "number" || n % 1 || n < 4 || n > 99) ? "Take whole numbers from 4 to 99." : new Set(L).size < 3 ? "Take three different numbers: each one can be given out only once." : "",
    tries: [
      { n: { e: "Everybody on board from the start", c: "The whole range from the start" }, inp: { note: "all", cabins: [20, 7, 15] } },
      { n: { e: "The captain's cap from the start", c: "The group from the start" }, inp: { note: "cap", cabins: [20, 7, 15] } },
      { n: { e: "The captain sleeps in cabin 8", c: "app-1 has 10.0.11.8" }, inp: { note: "cabin", cabins: [8, 31, 12] } },
    ],
    random(r) { const L = []; while (L.length < 3) { const n = 4 + Math.floor(r() * 60); if (!L.includes(n)) L.push(n); } return { note: ["cabin", "cabin", "all", "cap"][Math.floor(r() * 4)], cabins: L }; },
    hint: { e: "Try each note, and always start one more trip before you decide.", c: "Try each source, and always start one more day before you decide." },
    code: ({ cabins: L, note: k }) => `from ipaddress import ip_address, ip_network

GROUP = {"app-1": "sg-app", "app-2": "sg-app",
         "test-1": "sg-test", "mail-1": "sg-mail"}

def allowed(source, name, ip):
    if source.startswith("sg-"):
        return GROUP[name] == source
    return ip_address(ip) in ip_network(source)

def visitors(sources, machines):
    inside = []
    for name, ip in machines.items():
        if any(allowed(s, name, ip) for s in sources):
            inside.append(name)
    return inside

# new machines get addresses that have become free
def new_day(machines):
    ips = list(machines.values())
    ips = ips[-1:] + ips[:-1]
    return dict(zip(machines, ips))

# the first day
machines = {"app-1": "${ip(L[0])}", "test-1": "${ip(L[1])}",
            "mail-1": "${ip(L[2])}"}
sources = ["${k === "all" ? "10.0.0.0/16" : k === "cap" ? "sg-app" : ip(L[0]) + "/32"}"]`,
    run: (inp, add) => ends(play(inp, add)),
    acts: s => [
      { k: "trip", n: { e: "Next trip, new cabins", c: "Next day, new machines" }, ic: "fwd", off: s.trip >= LAST },
      { k: "second", n: { e: "A second captain comes", c: "Start one more app server" }, ic: "plus", off: s.ppl.length > 3 },
    ],
    act: (s, k, add) => press(s, k, add),
    tap: k => ({ act: k }),
    draw(s, { code: C }) {
      const n = s.ppl.length, X = n > 3 ? [48, 136, 224, 312] : [66, 180, 294], nodes = [], edges = [], now = caps(s).map(p => p.n), nums = s.kind === "cabin" ? s.nums : now, src = sources(s);
      const line = (k, x0, y0, x1, y1, more) => { nodes.push({ k: k + "a", x: x0, y: y0, hide: true }, { k: k + "b", x: x1, y: y1, hide: true }); edges.push({ k, a: k + "a", b: k + "b", ...more }); };
      line("top", 6, 14, 354, 14, { v: C ? "port 5432 of db-1" : "the wheel room" }); line("left", 6, 14, 6, 118, {}); line("right", 354, 14, 354, 118, {});
      line("door", 6, 118, 354, 118, { v: C ? `from ${src.join(" and ")}` : `${note(s)} may come in`, cls: "on" });
      nodes.push({ k: "wheel", x: 40, y: 62, pw: 44, pic: C ? "database" : "gear", v: C ? "db-1" : "wheel" }); let slot = 0;
      s.ppl.forEach((p, i) => {
        const x = X[i], cap = isCap(p);
        nodes.push({ k: "p-" + p.k, x: p.in ? 112 + 67 * slot++ : x, y: p.in ? 62 : 160, pw: !C && p.k === "luca" ? 38 : 44, pic: C ? "server" : cap ? "worker" : p.k === "cook" ? "cook" : "person", v: C ? ID[p.k] : { cap: "captain", luca: "Luca, six", cook: "cook", cap2: "captain 2" }[p.k], cls: p.in === null ? "" : p.in === cap ? cap ? "ok" : "seen" : "bad" });
        nodes.push({ k: "n-" + p.n, x, y: 222, box: true, bw: 84, v: C ? ip(p.n) : "cabin " + p.n, cls: s.kind === "cabin" && s.nums.includes(p.n) ? "on" : "" }, { k: "g-" + p.k, x, y: 262, box: true, bw: 84, v: C ? GROUP[p.k] : cap ? "cap" : "no cap", cls: s.kind === "cap" && cap ? "on" : "" });
      });
      const tile = (k, v, sub, lbl) => ({ k, v, sub, tap: "note-" + k, lbl, cls: s.kind === k ? "on" : "" });
      return [
        { t: "cells", k: "note", cap: C ? "source: who may come in on port 5432?" : "The note on the door: who may come in?", items: [
          tile("cabin", C ? ip(nums[0]) : nums.length > 1 ? `cabins ${nums.join(", ")}` : `cabin ${nums[0]}`, C ? nums.length > 1 ? `and ${ip(nums[1])}` : "/32" : nums.length > 1 ? "who's in them" : "whoever is in it", C ? "The present addresses of the app servers. Press to put them into the rule" : "The captain's present cabin. Press to write it on the note"),
          tile("all", C ? "10.0.0.0" : "everybody", C ? "/16" : "on board", C ? "The range of the whole network. Press to put it into the rule" : "Everybody on board. Press to write it on the note"),
          tile("cap", C ? "sg-app" : "the cap", C ? "a group" : "who wears it", C ? "The group of the app servers. Press to put it into the rule" : "Whoever wears a captain's cap. Press to write it on the note")] },
        { t: "graph", k: "ship", h: 286, mw: 520, cap: C ? `Day ${s.trip}: the machines and their addresses` : `Trip ${s.trip}: who's inside, and who stands outside`, alt: C ? `Day ${s.trip}: inside: ${s.ppl.filter(p => p.in).map(p => ID[p.k]).join(", ") || "nobody"}` : `Trip ${s.trip}: inside: ${s.ppl.filter(p => p.in).map(p => WHO[p.k]).join(", ") || "nobody"}`, nodes, edges },
        { t: "lines", k: "log", more: true, prose: !C, cap: C ? "What visitors() returned" : "Who got to the wheel so far", empty: "nobody has been at the door yet", items: s.log.map((x, i) => ({ k: i, v: C ? `day ${x.t}: ${x.in.map(k => ID[k]).join(", ")}` : `Trip ${x.t}: ${and(x.in.map(k => WHO[k]))}`, sub: C ? x.src.join(", ") : x.n, cls: x.ok ? "ok" : "bad" })) },
      ];
    },
    goals: [
      { n: { e: "Hang up a note that is right on three trips in a row, without rewriting it", c: "Find a rule that is right on three days in a row, without changing it" }, ok: x => x.s.good.length >= 3, by: { inp: { note: "cabin", cabins: [20, 7, 15] }, acts: ["note-cap", "trip", "trip"] } },
      { n: { e: "Get two captains to the wheel, and nobody else", c: "Let two app servers reach the database, and nobody else" }, ok: x => x.s.ppl.length === 4 && x.s.ok === true && x.s.ppl.every(p => p.in !== null), by: { inp: { note: "cabin", cabins: [20, 7, 15] }, acts: ["note-cap", "second"] } },
      { n: { e: "Start with a cabin number and never touch the note, until it's right again by pure luck", c: "Start with one address and never touch the rule, until it's right again by pure luck" }, ok: x => x.s.luck, by: { inp: { note: "cabin", cabins: [20, 7, 15] }, acts: ["trip", "trip"] } },
    ],
    think: ["Ask about every rule: <b>will it still be right when everything has been replaced?</b> If not, it describes the place, not the thing.", "Say in one sentence whom you mean: \"the app servers\". If the rule says something else, such as a number, somebody has to translate it again and again.", "A wide range is convenient. Count who else is in it, because each of these machines can be the one that somebody breaks into.", "In an interview: \"The database accepts port 5432 only from the security group of the app servers.\" Then say why: servers come and go, the group stays."],
    life: ["At a festival, your wristband opens the gate, not the number of your tent.", "A parking space \"for the doctor on duty\" fits every new doctor. One for a certain number plate has to be painted again.", "A lifeguard is whoever wears the red shirt today. Nobody has to learn new faces every morning."],
    map: [["The ship", "The VPC: a private network with the range <code>10.0.0.0/16</code>"], ["The wheel room and its door", "The database <code>db-1</code>, port 5432"], ["The note on the door", "<code>sources</code>: whom the security group of the database lets in"], ["A cabin number", "A private IP address, such as <code>10.0.11.20</code>"], ["A captain's cap", "The security group <code>sg-app</code>, which is given to every app server"], ["The next trip", "<code>new_day</code>: new machines take over, for example after an update"], ["A second captain", "<code>app-2</code>: one more app server, because there's more to do"]],
    limit: "Here, everybody gets the cabin of the one before them in the list. A real network gives a new machine any free address, so an old one can come back soon, late or never. A cap can be stolen. Which group a machine is in is decided in your cloud account, so take care who may change it there. And the note is only one protection: a database should also ask for a password, and it belongs in a private subnet. Then nobody from the internet gets as far as this door.",
    py: (inp, acts) => `out = []
for e in ${JSON.stringify(replay(inp, acts).ev)}:
    if e[0] == "visit": out.append(visitors(sources, machines))
    if e[0] == "day": machines = new_day(machines)
    if e[0] == "add": machines["app-2"] = next(a for a in (f"10.0.11.{n}" for n in range(4, 255)) if a not in machines.values())
    if e[0] == "note": sources = {"all": ["10.0.0.0/16"], "cap": ["sg-app"], "cabin": [ip + "/32" for name, ip in machines.items() if GROUP[name] == "sg-app"]}[e[1]]
RESULT = [out, list(machines.values()), sources]`,
    out: R => ends(R.steps[R.steps.length - 1].s),
  });
})();
// ==== cloud.cicd ====
// A canary release judged by two rules: a fixed number, or a comparison with the old version at the same time. Eggs travel in an old and a new box on the same truck; you choose the roads and the box.
(() => {
  const DAY = ["Monday", "Tuesday", "Wednesday"], SHARE = [5, 25, 50], EGGS = 2000, OLD = 1, LIMIT = 4, HOLES = 5;
  const co = t => `<code>${t}</code>`, num = n => String(n).replace(/\B(?=(\d{3})+$)/g, ","), opt = (...L) => L.map(([e, c]) => ({ e, c: c === undefined ? e : c }));
  // one day on the road: eggs in the new and in the old box, how many of 100 break, and how many that is
  const day = (inp, d) => { const bad = inp.bad.includes(d), f = bad ? HOLES : 1, nn = EGGS * SHARE[d] / 100, no = EGGS - nn; return { d, bad, nn, no, ro: OLD * f, rn: inp.box * f, bo: no * OLD * f / 100, bn: nn * inp.box * f / 100 }; };
  const allowed = (rule, x) => rule ? 2 * x.ro : LIMIT;
  // the day on which a rule takes the new box away; 3: never, it gets all the eggs
  const gone = (inp, rule) => { const d = [0, 1, 2].findIndex(d => { const x = day(inp, d); return x.rn > allowed(rule, x); }); return d < 0 ? 3 : d; };
  const told = d => d === 3 ? "promoted to 100%" : `rolled back at ${SHARE[d]}%`;
  const YOURS = [" Your turn: press a day to change its road, or open <b>Change it</b> for another box.", " Your turn: press a stage to slow down the database, or open <b>Change it</b> for another version."];

  PLAY({
    id: "cloud.cicd",
    name: { e: "Broken eggs! Is the new box to blame?", c: "A canary release: what do you compare it with?" },
    story: { e: "A truck takes 2,000 of your eggs to town every day. You have a new, cheaper kind of egg box. Is it as good as the old one?", c: "A new version goes to a few users first. Two rules decide if it may stay." },
    task: { e: "Watch two rules judge the new box. Then change the road and the box: which rule can you fool?", c: "Watch two rules judge the new version. Then change the conditions: which rule can you fool?" },
    press: { e: "Press a day: its road gets holes, or the holes are filled in.", c: "Press a stage: the database gets slow in it, or it's fine again." },
    watch: ({ bad }) => bad.length ? { e: "The eggs in the old box. What happens to them when the road is bad?", c: "The old version's errors. What happens to them when the database is slow?" }
      : { e: "The broken eggs in both boxes. How much worse may the new one be before a rule notices?", c: "The errors of both versions. How much worse may the new one be before a rule notices?" },
    got: { e: "A fixed number can't tell a bad box from a bad road. The old box can: it's on the same truck, so the road does the same to both. And while only a few eggs are in the new one, a bad box does little harm.", c: "A fixed limit can't tell a bad version from a bad moment. The old version can: it runs at the same time, so a slow database hits both. And with only a little traffic, a bad canary does little harm." },
    quiz: { q: { e: "Next time you put all eggs into a new box at once. More of them break than last week. Is it the box?", c: "Next time everybody gets the new version at once. There are more errors than last week. Is it the new version?" },
      opts: [{ e: "Yes: only the box has changed", c: "Yes: only the version has changed" }, { e: "Yes, if it's more than twice as many", c: "Yes, if it's more than twice as many" }, { e: "You can't tell from that", c: "You can't tell from that" }], a: 2,
      why: { e: "Last week's eggs had last week's road. Without an old box on the same truck, nothing shows you what the road did this week.", c: "Last week had last week's traffic and last week's database. Without an old version that runs at the same time, you can't tell a bad version from a bad moment." } },
    start: { box: 1, bad: [1] },
    inputs: [
      { k: "box", n: { e: "The new box: of 100 eggs, how many break on a good road?", c: "new: errors per 100 requests" }, t: "range", min: 0, max: 6 },
      { k: "bad", n: { e: "Holes in the road on", c: "The database is slow at" }, t: "many", opts: [0, 1, 2].map(d => [d, { e: DAY[d], c: SHARE[d] + "%" }]) },
    ],
    tries: [
      { n: { e: "4 of 100 break, good roads", c: "new = 4, a fast database" }, inp: { box: 4, bad: [] } },
      { n: { e: "6 of 100 break, good roads", c: "new = 6, a fast database" }, inp: { box: 6, bad: [] } },
      { n: { e: "Holes on all three days", c: "Slow in all stages" }, inp: { box: 1, bad: [0, 1, 2] } },
    ],
    random: r => ({ box: [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 6][Math.floor(r() * 11)], bad: [0, 1, 2].filter(() => r() < .35) }),
    hint: { e: "In the old box, 1 of 100 eggs always breaks on a good road. Holes make it five times as many, in both boxes.", c: "The old version always has 1 error per 100 requests. A slow database makes it five times as many, in both versions." },
    code: `SHARES = [5, 25, 50]     # % of the requests, by stage
LIMIT = 4                # errors per 100 requests

def measure(share, per_100, slow):   # your monitoring
    requests = 2000 * share // 100
    errors = requests * per_100 // 100
    if slow:             # the database, for everybody
        errors *= 5
    return 100 * errors / requests

def canary(new, slow_stages, rule):
    for stage, share in enumerate(SHARES):
        slow = stage in slow_stages
        old_rate = measure(100 - share, 1, slow)
        new_rate = measure(share, new, slow)
        if rule == "fixed":
            allowed = LIMIT
        else:            # rule == "baseline"
            allowed = 2 * old_rate
        if new_rate > allowed:
            return f"rolled back at {share}%"
    return "promoted to 100%"`,
    run(inp, add) {
      const s = { rule: -1, seen: [0, 0], out: [null, null], now: null, end: false }, B = inp.box, D = [0, 1, 2].map(d => day(inp, d)), G = [gone(inp, 0), gone(inp, 1)];
      // the lines that run for one stage: both versions are measured, then the rule is looked up
      const meas = x => [...(x.d ? [12] : []), 13, 14, 5, 6, 7, ...(x.bad ? [8] : []), 9, 15, 5, 6, 7, ...(x.bad ? [8] : []), 9, 16];
      const too = x => x.rn === x.ro ? ", too" : "", none = (n, w = "none") => n || w;
      add(null, s, "You've dropped the new box at home, and no egg broke. But your kitchen isn't a road. So on Monday only 100 of the 2,000 eggs go into it: if it's a bad box, the harm is small.",
        "The tests are green, but tests aren't real traffic. So at first only 5% of the 2,000 requests go to the new version: if it's a bad one, the harm is small.");
      s.rule = 0;
      add([12], s, "The other eggs are in the old box, on the same truck. Even there, 1 of 100 breaks on a good road. So a few broken eggs are normal, and your first rule allows 4 of 100 in the new box. If it's more, all eggs go back into the old one.",
        `The other requests go to the old version, at the same time. Even there, 1 of 100 fails. So a few errors are normal, and rule ${co('"fixed"')} allows ${co("LIMIT")} = 4 of 100 in the new version. If it's more, the new version is rolled back.`);
      for (const x of D) {
        const { d, bad, nn, ro, rn, bo, bn } = x, T = DAY[d], at = SHARE[d] + "%"; s.now = d; s.seen[0] = d + 1;
        const q = d ? null : { q: { e: `Monday evening: ${num(bo)} broken eggs in the old box, and ${none(bn)} in the new one. Which box has done better?`, c: `At 5%: ${num(bo)} errors in the old version, and ${none(bn)} in the new one. Which one has done better?` }, opts: opt(["The new one", "The new version"], ["The old one", "The old version"], ["Both are the same"]), a: rn < ro ? 0 : rn > ro ? 1 : 2,
          why: { e: `The old box carried 1,900 eggs, and the new one only 100. So count how many of 100 are broken: ${ro} in the old box, ${none(rn)} in the new one.`, c: `The old version had 1,900 requests, and the new one only 100. So compare the rates: ${ro} error${ro > 1 ? "s" : ""} per 100 requests in the old version, ${none(rn)} in the new one.` } };
        const mon = [`Monday${bad ? ", on a road full of holes" : ""}: in the new box, ${none(bn)} of the 100 eggs ${bn > 1 ? "are" : "is"} broken. In the old one it's ${bo} of 1,900, and that's ${ro} of 100${too(x)}.`,
          `At 5%${bad ? ", with a slow database" : ""}: ${none(bn)} of the 100 requests to the new version ${bn > 1 ? "fail" : "fails"}. In the old one it's ${bo} of 1,900, and that's ${ro} per 100${too(x)}.`];
        if (d !== G[0]) {
          add([...meas(x), 17, 20], s, d ? `${T}${bad ? ", on a road full of holes" : ""}: now ${num(nn)} eggs are in the new box, and ${rn ? rn + " of 100" : "none"} ${rn > 1 ? "are" : "is"} broken. In the old one it's ${ro} of 100. The new box isn't over the line: go on.` : `${mon[0]} The new box isn't over the line, so tomorrow it gets more eggs.`,
            d ? `At ${at}${bad ? ", with a slow database" : ""}: ${co("new_rate")} is ${rn}, and ${co("old_rate")} is ${ro}. ${rn} isn't above ${co("LIMIT")}: go on.` : `${mon[1]} The new version isn't above ${co("LIMIT")}: go on to 25%.`, q);
          continue;
        }
        add([...meas(x), 17], s, d ? `${T}: the road is full of holes. In the new box, ${rn} of 100 eggs are broken. That's over the line.` : `${mon[0]} The new box is over the line.`, d ? `At ${at}, the database is slow, and many requests take too long. The new version has ${rn} errors per 100 requests, more than ${co("LIMIT")}.` : `${mon[1]} The new version is above ${co("LIMIT")}.`, q);
        s.out[0] = d;
        add([20, 21], s, `The rule says: back to the old box. ` + (!bad ? `That's right, because only 1 of 100 broke there. Good that only 100 eggs were in the new one: with all 2,000, ${EGGS * rn / 100} would be broken now, and not ${bo + bn}.`
          : B === OLD ? `But there, ${ro} of 100 are broken as well. It was the road, so the rule has thrown out a good box.`
            : B === 2 ? `But even that one is over the line today, with ${ro} of 100. On a good road, the new box would stay.`
              : B > LIMIT ? `That's right: this box would be over the line on a good road, too. In the old one it's only ${ro} of 100, on the same truck.`
                : `That's right, but only by luck: today even the old one is over the line, with ${ro} of 100. This rule can't tell the box from the road.`),
        `${co("new_rate > allowed")}, so it's rolled back. ` + (!bad ? `That's right, because the old version has only 1. Good that you began with 5%: with all 2,000 requests, there would be ${EGGS * rn / 100} errors now, and not ${bo + bn}.`
          : B === OLD ? `But ${co("old_rate")} is ${ro} as well. It was the database, so the rule has thrown out a good version.`
            : B === 2 ? `But now even the old version is above ${co("LIMIT")}, with ${ro}. With a fast database, the new one would stay.`
              : B > LIMIT ? `That's right: this version would be above ${co("LIMIT")} with a fast database, too. The old one has only ${ro} at the same time.`
                : `That's right, but only by luck: now even the old version is above ${co("LIMIT")}, with ${ro}. This rule can't tell the version from the moment.`),
        { q: { e: `${rn} of 100, and the line is at 4. Is it the box, or is it the road? What can tell you?`, c: `new_rate is ${rn}, and LIMIT is 4. Is it the new version, or something else? What can tell you?` },
          opts: opt(d ? ["The new box's number from yesterday", "The new version's rate in the stage before"] : ["Your test at home", "Your tests before the release"], ["The old box from the same truck", "The old version's rate in the same stage"], ["How far it is over the line", "How far it is above LIMIT"]), a: 1,
          why: { e: `The old box had the same road on the same day. What the road did to it, it did to the new one, too. ${d ? "Yesterday's road was another one." : "At home there was no road."}`, c: `The old version ran at the same time, with the same database. If both get worse together, the cause is most likely something they share. ${d ? "The stage before was another moment." : "Your tests had no real traffic."}` } });
        break;
      }
      if (G[0] === 3) {
        s.out[0] = 3; s.now = null; const more = EGGS * (B - OLD) / 100;
        add([12, 22], s, `From Thursday on, all eggs go into the new box. ${B < OLD ? "It's better than the old one, so that's right." : B === OLD ? "It's as good as the old one, so that's right." : B === 2 ? `It's a bit worse than the old one: 2 of 100 break on a good road, not 1. But this rule allows up to 4.` : `But ${B} of 100 break in it, not 1: that's ${more} more broken eggs every day. The rule didn't notice, because it never looks into the old box.`}`,
          `Promoted: now everybody gets the new version. ${B < OLD ? "It's better than the old one, so that's right." : B === OLD ? "It's as good as the old one, so that's right." : B === 2 ? `It's a bit worse than the old one: 2 errors per 100 requests with a fast database, not 1. But this rule allows up to 4.` : `But it has ${B} errors per 100 requests, not 1: that's ${more} more in every 2,000. The rule didn't notice, because it never looks at ${co("old_rate")}.`}`);
      }
      s.rule = 1; s.now = null;
      add([12], s, "The same days once more, with another rule: back to the old box if more than twice as many eggs break in the new one. So there's no fixed line any more. Each day gets its own.",
        `The same stages once more, with rule ${co('"baseline"')}: roll back if ${co("new_rate")} is more than twice ${co("old_rate")}. So the limit isn't fixed any more. Each stage gets its own.`);
      const ask = G[1] === 3 && D.find(x => x.bad) ? D.find(x => x.bad).d : 0;
      for (const x of D) {
        const { d, bad, ro, rn } = x, over = d === G[1], T = DAY[d], at = SHARE[d] + "%", m = 2 * ro; s.now = d; s.seen[1] = d + 1; if (over) s.out[1] = d;
        const q = d === ask ? { q: { e: `${T} again: ${ro} of 100 eggs ${ro > 1 ? "are" : "is"} broken in the old box. How many may be broken in the new one?`, c: `${at} again: old_rate is ${ro}. How high may new_rate be?` }, opts: (bad ? [4, 5, 10] : [1, 2, 4]).map(n => ({ e: `At most ${n}`, c: `At most ${n}` })), a: bad ? 2 : 1, why: { e: "Twice as many as in the old box, on the same day. When the road is bad, more eggs break in both boxes, so the line goes up, too.", c: "allowed is 2 * old_rate, from the same stage. When the database is slow, both rates go up, and so does the limit." } } : null;
        const e = `${T}: ${ro} of 100 in the old box, so at most ${m} may break in the new one. `, c = `At ${at}, ${co("old_rate")} is ${ro}, so ${co("allowed")} is ${m}. `;
        if (over) { add([...meas(x), 19, 20, 21], s, `${e}But it's ${rn}: back to the old box. Only 100 eggs were in the new one, so that's just ${rn - ro} more broken eggs.`, `${c}${co("new_rate")} is ${rn}: rolled back. Only 100 requests went to the new version, so that's just ${rn - ro} more errors.`, q); break; }
        add([...meas(x), 19, 20], s, `${e}It's ${none(rn)}: go on.${bad && rn ? " The holes don't count against the new box, because they hit both." : ""}`, `${c}${co("new_rate")} is ${rn}: go on.${bad && rn ? " The slow database doesn't count against the new version, because it hits both." : ""}`, q);
      }
      s.now = null; s.end = true; s.out[1] = G[1];
      const [g, h] = G, on = DAY[g], at = SHARE[g] + "%", F = co('"fixed"'), L = co('"baseline"');
      add(h === 3 ? [12, 22] : null, s, (h === 3 ? g === 3 ? "Both rules give the new box all the eggs." : `The same box, the same roads: the first rule stops the new box on ${on}, and the second one gives it all the eggs.`
        : g === 3 ? "The first rule gives the new box all the eggs. The second one stops it on Monday." : g ? `The second rule stops the new box on Monday, the first one only on ${on}.` : "Both rules stop the new box on Monday.") + YOURS[0],
      (h === 3 ? g === 3 ? "Both rules promote the new version." : `The same version, the same conditions: ${F} rolls it back at ${at}, and ${L} promotes it.`
        : g === 3 ? `${F} promotes the new version. ${L} rolls it back at 5%.` : g ? `${L} rolls the new version back at 5%, ${F} only at ${at}.` : "Both rules roll the new version back at 5%.") + YOURS[1]);
      return G.map(told);
    },
    tap(k, s, inp) { const d = +k[1]; inp.bad = [0, 1, 2].filter(x => x === d ? !inp.bad.includes(x) : inp.bad.includes(x)); return { inp }; },
    draw(s, { inp, code: C }) {
      const sh = [], base = 132, U = 10, MOST = 12, up = n => base - Math.min(n, MOST) * U, X = [78, 186, 294], days = s.rule ? s.rule < 0 ? 0 : Math.max(...s.seen) : s.seen[0];
      const box = (k, a, b, y, z, fill, line, cls) => sh.push({ s: "poly", k, pts: [[a, y], [b, y], [b, z], [a, z]], fill, line, cls }), txt = (k, x, y, v) => sh.push({ s: "text", k, x, y, v });
      // a broken egg: once round it, then the crack across. One line, so one thing that moves
      const egg = (k, x, y, fill, line, whole) => sh.push({ s: "poly", k, open: true, fill, line, pts: Array.from({ length: 17 }, (_, i) => { const t = -Math.PI / 2 + i / 16 * 2 * Math.PI; return [x + 7.6 * Math.sin(t) * (1 - .16 * Math.cos(t)), y - 8.8 * Math.cos(t)]; }).concat(whole ? [] : [[x - 4, y - 3], [x - .5, y + 2.5], [x + 3.4, y - 3], [x + 7.6, y]]) });
      const pile = (k, x, n, fill, line) => { if (C) { if (n) box(k, x - 15, x + 15, up(n), base, fill, line); } else for (let i = 0; i < Math.min(n, MOST); i++) egg(k + "." + i, x + (i % 2 ? 8.7 : -8.7), base - U - (i >> 1) * 2 * U, fill, line); };
      sh.push({ s: "line", k: "base", a: [18, base], b: [346, base] });
      // before the first day: who is who, and who gets how much
      if (s.rule < 1 && !s.seen[0]) [["old", 1900, 5, "var(--card)"], ["new", 100, 1, "var(--acline)"]].forEach(([w, n, many, fill], i) => { const x = i ? 262 : 96; sh.push({ s: "pic", k: "w" + w, x: C ? x : x - 9 * many, y: 24, r: 42, pic: C ? "server" : "box" }); if (!C) for (let j = 0; j < many; j++) egg("we" + w + j, x - 9 * many + 32 + j * 17, 34, fill, "var(--ac)", true); txt("wt" + w, x, 57, C ? `${w} version` : `${w} box`); txt("wn" + w, x, 72, `${num(n)} ${C ? "requests" : "eggs"} at first`); });
      let cut = false;
      for (const d of [0, 1, 2]) {
        const x = day(inp, d), c = X[d], here = s.now === d, over = !s.end && here && s.rule >= 0 && x.rn > allowed(s.rule, x);
        if (d < days) { const l = here || s.end ? "var(--ac)" : "var(--acline)"; pile("o" + d, c - 21, x.ro, "var(--card)", l); pile("n" + d, c + 21, x.rn, over ? "var(--badbg)" : "var(--acline)", over ? "var(--bad)" : l); cut = cut || x.rn > MOST; }
        txt("ol" + d, c - 22, base + 10, d < days ? `old: ${x.ro}` : "old"); txt("nl" + d, c + 22, base + 10, d < days ? `new: ${x.rn}` : "new");
        sh.push({ s: "pic", k: "t" + d, x: c, y: base + 42, r: 30, pic: C ? "database" : "truck", tap: "d" + d, lbl: C ? `${SHARE[d]}%: the database is ${x.bad ? "slow. Press to make it fast" : "fast. Press to make it slow"}` : `${DAY[d]}: ${x.bad ? "holes in the road. Press to fill them in" : "a good road. Press to make holes in it"}`, cls: here ? "on" : C && x.bad ? "bad" : "" });
        if (C) txt("r" + d, c, base + 72, x.bad ? "slow" : "fast");
        else sh.push({ s: "poly", k: "r" + d, open: true, pts: x.bad ? Array.from({ length: 15 }, (_, i) => [c - 42 + i * 6, base + 67 + (i % 2 ? 6 : 0)]) : [[c - 42, base + 67], [c + 42, base + 67]], cls: x.bad ? "bad" : "" });
        // how much of the load the new one gets
        const w = 84 * SHARE[d] / 100; if (!C) txt("d" + d, c, base + 86, DAY[d]);
        box("la" + d, c - 42, c + 42, base + (C ? 84 : 96), base + (C ? 92 : 104), "var(--card)"); box("lb" + d, c - 42, c - 42 + w, base + (C ? 84 : 96), base + (C ? 92 : 104), "var(--ac)");
        txt("s" + d, c, base + (C ? 103 : 115), C ? `${SHARE[d]}% to new` : `new: ${num(x.nn)} eggs`);
      }
      if (s.rule === 0 || s.end) { sh.push({ s: "line", k: "lim", a: [18, up(LIMIT)], b: [346, up(LIMIT)], cls: s.end ? "wait" : "on" }); txt("limt", 8, up(LIMIT), String(LIMIT)); }
      if (s.rule === 1) for (let d = 0; d < s.seen[1]; d++) { const m = 2 * day(inp, d).ro; sh.push({ s: "line", k: "l" + d, a: [X[d] - 42, up(m)], b: [X[d] + 42, up(m)], cls: "on" }); txt("lt" + d, X[d] - 52, up(m), String(m)); }
      const cur = s.now === null ? null : day(inp, s.now), say = (k, g) => g === null ? s.rule !== k ? "later" : !s.seen[k] ? "starts" : cur && cur.rn > allowed(k, cur) ? C ? "too many errors" : "over the line" : "go on" : g === 3 ? C ? "promoted" : "gets all eggs" : C ? `rollback at ${SHARE[g]}%` : `stopped on ${DAY[g]}`;
      return [
        { t: "scene", k: "road", can: C ? "Press a stage to slow down the database" : "Press a day to change its road", h: C ? 256 : 268, mw: 470, down: true, x: [0, 346], y: [0, C ? 242 : 254], shapes: sh, cap: (C ? "Errors per 100 requests" : "Broken eggs of 100") + (cut ? `, drawn up to ${MOST}` : C ? ", old and new version" : ", in the old and the new box"), alt: C ? "Errors of both versions in three stages, and the limit" : "Broken eggs from both boxes on three days, the roads and the limit" },
        { t: "lines", k: "rules", prose: true, items: [[C ? '"fixed": over 4' : "Rule 1: over 4 of 100", 0], [C ? '"baseline": over 2 × old' : "Rule 2: over 2 × old box", 1]].map(([v, k]) => ({ k: "r" + k, v, sub: say(k, s.out[k]), cls: s.end ? "seen" : s.rule === k ? "on" : "" })) },
        { t: "table", k: "count", more: true, cap: C ? "What the monitoring counted" : "Counted in the evening", cols: C ? ["Stage", "Old: errors", "New: errors"] : ["Day", "Broken, old box", "Broken, new box"], rows: [0, 1, 2].slice(0, days).map(d => { const x = day(inp, d); return { k: "c" + d, cells: [C ? SHARE[d] + "%" : DAY[d], `${num(x.bo)} of ${num(x.no)}`, `${num(x.bn)} of ${num(x.nn)}`] }; }), empty: "nothing yet" },
      ];
    },
    goals: [
      { n: { e: "Make the first rule stop the new box on Wednesday, and not before", c: "Make \"fixed\" roll back at 50%, and not before" }, ok: x => x.end && gone(x.inp, 0) === 2, by: { inp: { box: 1, bad: [2] } } },
      { n: { e: "Make both rules stop the new box, but not on the same day", c: "Make both rules roll back, but not in the same stage" }, ok: x => x.end && gone(x.inp, 0) < 3 && gone(x.inp, 1) < 3 && gone(x.inp, 0) !== gone(x.inp, 1), by: { inp: { box: 3, bad: [2] } } },
      { n: { e: "Fool both rules: a box that is worse than the old one gets all the eggs", c: "Fool both rules: a version that is worse than the old one is promoted" }, ok: x => x.end && x.inp.box > OLD && gone(x.inp, 0) === 3 && gone(x.inp, 1) === 3, by: { inp: { box: 2, bad: [] } } },
    ],
    think: ["Before you blame the new thing, ask: <b>did the old one have the same trouble at the same time?</b>", "Compare shares, not counts. 19 broken eggs of 1,900 is the same as 1 of 100.", "Ask how many have tried it. If one of ten eggs breaks, that can be chance. Wait until there are enough.", "Choose the rule before you begin. Afterwards, everybody finds a reason why this number doesn't count."],
    life: ["You give a new plant food to two of your ten plants. If all ten hang their heads, don't blame the food.", "Apps often show a new look to a few people first. That's why your friend may see other buttons than you do.", "You try a new way to school. It takes longer, but it's snowing. How long did your brother need today, on the old way?"],
    map: [["An egg on its way to a customer", "A request"], ["A broken egg", "A request that ends in an error"], ["The old box, on the same truck", "The baseline: the old version, at the same time"], ["The new box", "The canary: the new version"], ["More eggs go into the new box each day", "<code>SHARES</code>: 5%, 25%, 50%, then all"], ["Holes in the road", "Trouble that hits both versions, such as a slow database"], ["All eggs go back into the old box", "Rollback"], ["Dropping the box at home", "The tests in the pipeline"]],
    limit: "The numbers are invented, and here the same share breaks every time. In reality chance plays along, so a good rule waits for enough requests before it decides, and it compares response times as well. A new version can also harm the old one, for example if it slows down the database for both. Then both look equally bad, and a comparison doesn't see it. So a fixed limit is still useful next to it: it stops the release when something is badly wrong, whatever the cause is.",
    py: ({ box, bad }) => `[canary(${box}, ${JSON.stringify(bad)}, "fixed"), canary(${box}, ${JSON.stringify(bad)}, "baseline")]`,
  });
})();
// ==== cloud.k8s ====
// A rolling update of four pods, with and without a readiness probe: people take over the ropes of a giant balloon, and the leader counts either everybody who stands there or only those who have called.
(() => {
  const N = 4, ROUNDS = 10, co = t => `<code>${t}</code>`, w = n => ["no", "one", "two", "three", "four", "five", "six"][n], up = t => t[0].toUpperCase() + t.slice(1), opt = (...L) => L.map(([e, c]) => ({ e, c: c === undefined ? e : c }));
  // "a tired person goes", "two tired people go"
  const folk = (n, what, one, many) => n === 1 ? `a ${what} person ${one}` : `${w(n)} ${what} people ${many}`, pods = (n, what, one, many) => n === 1 ? `one ${what} pod ${one}` : `${n} ${what} pods ${many}`;
  const TURN = [" Your turn: press the leader or the gloves, or open <b>Change it</b> for other numbers.", " Your turn: press the probe or the new version, or open <b>Change it</b> for other numbers."];
  const done = x => x.end && x.s.old === 0 && x.s.new.length === N && x.inp.gloves === "good", safe = x => x.s.hist.every(h => !h.bad);

  PLAY({
    id: "cloud.k8s",
    name: { e: "The team is tired. Who may let go of the rope first?", c: "A rolling update: Running isn't Ready" },
    story: { e: "Four tired people hold a giant balloon in a parade. Four rested ones take over, and the parade doesn't stop.", c: "A Deployment replaces four old pods with four new ones, and users don't stop sending requests." },
    task: { e: "Find a way to change the whole team without one slipping rope. Then try it with bad gloves.", c: "Find a way to replace all pods without one failed request. Then try it with a broken version." },
    press: { e: "Press the leader to count heads or calls. Press the gloves to make them good or slippery.", c: "Press the probe to switch it on or off. Press the new version to break it or to repair it." },
    watch: { e: "The people who have just come. Do they hold tight as soon as they stand there?", c: "The pods that have just started. Can they answer as soon as they are Running?" },
    got: { e: "Standing there isn't the same as holding tight. If the leader counts only those who have called, there are always enough hands that really hold. And if nobody calls, the change stops, and the balloon is still held.", c: "Running isn't the same as ready. With a readiness probe, a new pod counts only when it can answer, so there are always enough that do. And if a version never gets ready, the rollout stops, and old pods go on answering." },
    quiz: ({ count, gloves }) => count === "calls" && gloves === "bad" ? { q: { e: "A hospital at night. When may the nurse of the late shift go home?", c: "A rolling update with a readiness probe and max_unavailable = 0. When may an old pod go?" },
      opts: opt(["When the next nurse has come in", "When a new pod is Running"], ["When the next nurse says: I know my patients now", "When a new pod is ready"], ["When the shift is over, at ten sharp", "After a fixed number of seconds"]), a: 1,
      why: { e: "Somebody who has only just come in doesn't know the patients yet. Wait for the sign that the work can really go on.", c: "A pod that is Running may still be loading. The probe asks it again and again, and the pod counts as ready once it answers." } }
      : { q: { e: "Next time the new gloves are bad, and nobody may go before a call. What happens to the balloon?", c: "Next time the new version never gets ready. There's a readiness probe, and max_unavailable is 0. What do users notice?" },
        opts: opt(["It flies away: nobody can hold it", "Errors, until somebody goes back to the old version"], ["Nothing: the tired people go on holding it", "Nothing: the old pods go on answering"], ["Nothing: the leader brings the old gloves back", "Nothing: Kubernetes goes back to the old version by itself"]), a: 1,
        why: { e: "With bad gloves nobody calls. So no tired person may go, and the change stops before it does any harm. The leader only waits: somebody else must bring better gloves.", c: "The new pods never count as ready, so no old pod may go. The rollout is stuck, but it does no harm. Kubernetes reports that, and going back is up to you." } },
    start: { count: "heads", gloves: "good", surge: 1, free: 0 },
    inputs: [
      { k: "count", n: { e: "The leader counts", c: "readiness probe" }, t: "pick", opts: [["heads", { e: "heads", c: "no probe" }], ["calls", { e: "only who calls: \"I've got it!\"", c: "probe" }]] },
      { k: "gloves", n: { e: "The new gloves", c: "The new version" }, t: "pick", opts: [["good", { e: "good", c: "works" }], ["bad", { e: "slippery", c: "starts, but can't answer" }]] },
      { k: "surge", n: { e: "People who may be there on top of the four", c: "max_surge" }, t: "range", min: 0, max: 2 },
      { k: "free", n: { e: "Ropes that may hang free for a while", c: "max_unavailable" }, t: "range", min: 0, max: 2 },
    ],
    check: ({ surge, free }) => surge + free ? "" : "With 0 and 0 nobody can move first. Make one of the two numbers at least 1.",
    tries: [
      { n: { e: "Two at a time", c: "max_surge = 2" }, inp: { count: "heads", gloves: "good", surge: 2, free: 0 } },
      { n: { e: "Slippery gloves", c: "A broken version" }, inp: { count: "heads", gloves: "bad", surge: 1, free: 0 } },
      { n: { e: "Nobody extra, one rope free", c: "max_surge = 0, max_unavailable = 1" }, inp: { count: "heads", gloves: "good", surge: 0, free: 1 } },
    ],
    random: r => { const surge = Math.floor(r() * 3), free = Math.floor(r() * 3); return { count: r() < .5 ? "calls" : "heads", gloves: r() < .6 ? "good" : "bad", surge: surge + free ? surge : 1, free }; },
    hint: { e: "A pair of gloves takes two rounds. The leader looks once in each round, and then somebody may go or come.", c: "A new pod needs START_UP = 2 ticks until it can answer. In each tick, old pods may go first, then new ones may start." },
    code: `REPLICAS = 4
START_UP = 2     # ticks until a new pod can answer

def rollout(max_surge, max_unavailable, probe, works):
    old, new, failed = REPLICAS, [], []   # new: their ages
    for tick in range(1, 11):
        new = [age + 1 for age in new]
        able = [works and age >= START_UP for age in new]
        new_ready = sum(able) if probe else len(new)
        spare = old + new_ready - (REPLICAS - max_unavailable)
        old -= min(spare, old)
        room = REPLICAS + max_surge - old - len(new)
        new += [0] * min(room, REPLICAS - len(new))
        in_service = old + new_ready  # these get the requests
        bad = new_ready - sum(able)
        failed.append(round(100 * bad / in_service))
    return [old, len(new), failed]`,
    run(inp, add) {
      const { surge: S, free: U } = inp, calls = inp.count === "calls", works = inp.gloves === "good", need = N - U, most = N + S;
      const s = { t: 0, old: N, new: [], ropes: [0, 1, 2, 3], counted: N, hist: [], end: false };
      add(null, s, "Four people hold the balloon, and they're tired. Four rested ones will take over. But the parade goes on, so somebody must hold the balloon all the time.",
        "Four pods with the old version answer all requests. Four pods with the new one will take over. But users don't stop sending requests, so some pods must be ready all the time.");
      add([5], s, `The leader has two numbers: ${w(need)} people must hold, and ${w(most)} may be there at most. ${U ? S ? "So right at the start, tired people may go and rested ones may come." : `So first ${U > 1 ? "tired people have" : "a tired person has"} to go, and only then can ${U > 1 ? "rested ones" : "a rested one"} come.` : `So first ${S > 1 ? "rested people have" : "a rested person has"} to come, and only then can ${S > 1 ? "tired ones" : "a tired one"} go.`}`,
        `${co("max_unavailable")} is ${U}, so at least ${need} pods must be ready. ${co("max_surge")} is ${S}, so at most ${most} pods may exist. ${U ? S ? "So right at the start, old pods may go and new ones may start." : "So an old pod has to go before a new one can start." : "So a new pod has to start before an old one can go."}`);
      let over = false, quiet = 0;
      for (let t = 1; t <= ROUNDS; t++) {
        const was = { old: s.old, n: s.new.length };
        s.t = t; s.new = s.new.map(a => a + 1);
        const able = works ? s.new.filter(a => a >= 2).length : 0, ready = calls ? able : s.new.length, fresh = s.new.filter(a => a === 2).length;
        s.counted = s.old + ready;
        const go = Math.min(s.counted - need, s.old); s.old -= go;
        const come = Math.min(most - s.old - s.new.length, N - s.new.length); s.new.push(...Array(come).fill(0));
        // the ropes: tired people leave from the right, and whoever counts takes the free rope on the far right
        s.ropes = s.ropes.map((h, j) => h < N && h >= s.old ? -1 : h);
        for (let n = 0; n < ready; n++) if (!s.ropes.includes(N + n)) s.ropes[s.ropes.lastIndexOf(-1)] = N + n;
        const serve = s.old + ready, bad = ready - able, fail = Math.round(100 * bad / serve), tight = serve - bad, free = N - serve;
        s.hist.push({ bad, fail, old: s.old, n: s.new.length, counted: s.counted, was: was.old });
        const L = [6, ...(t > 1 ? [7, 8, 9] : []), 10, ...(go ? [11] : []), ...(come ? [12, 13] : []), ...(bad || over ? [14, 15, 16] : [])];
        const R = `Round ${t}: `, T = `Tick ${t}: `, last = s.old === 0 && was.old > 0, first = was.old === N, changed = go || come || (fresh && (works || t === 3)) || t < 3;
        // nothing moves any more: the rest is told in one step
        if (!changed && !(calls && works && ready < N)) { quiet = quiet || t; continue; }
        if (t === 1) {
          if (!go) add(L, s, `${R}the leader counts four people, and four are needed, so nobody may go. But there's room for ${w(come)} more: ${folk(come, "rested", "comes and puts on gloves", "come and put on gloves")}.`,
            `${T}4 pods are ready, and 4 must be, so ${co("spare")} is 0 and no old pod goes. But ${co("room")} is ${come}: ${pods(come, "new", "starts", "start")}.`);
          else add(L, s, `${R}the leader counts four people, but only ${w(need)} are needed. So ${folk(go, "tired", "goes", "go")} home, and ${folk(come, "rested", "comes and puts on gloves", "come and put on gloves")}. ${free === 1 ? "One rope hangs" : "Two ropes hang"} free now.`,
            `${T}4 pods are ready, but only ${need} must be, so ${co("spare")} is ${go}: ${pods(go, "old", "goes", "go")}. Then ${co("room")} is ${most - s.old}: ${pods(come, "new", "starts", "start")}. Only ${serve} pods answer now.`);
          continue;
        }
        const tired = last ? go === 1 ? "the last tired person goes home" : `the last ${w(go)} tired people go home` : go === 1 ? "another tired person goes home" : `${w(go)} more tired people go home`, oldgo = last ? go === 1 ? "the last old pod goes" : `the last ${go} old pods go` : go === 1 ? "another old pod goes" : `${go} more old pods go`;
        if (t === 2) {
          const one = was.n === 1, who = one ? "The rested person stands there, but the gloves are only half on." : "The rested people stand there, but their gloves are only half on.", what = one ? "The new pod has just started and can't answer yet." : "The new pods have just started and can't answer yet.";
          const q = { q: { e: `${who} The leader ${calls ? "waits for a call" : "counts heads"}. What happens next?`, c: `${what} There is ${calls ? "a" : "no"} readiness probe. What happens next?` },
            opts: opt([one ? "Nobody goes until the gloves are on" : "Nobody goes until gloves are on", "No old pod goes until a new one can answer"], [go > 1 ? "Tired people go home, and ropes slip" : "A tired person goes home, and a rope slips", "An old pod goes, and requests fail"], [`The leader sends the new ${one ? "one" : "ones"} away`, `Kubernetes starts the new ${one ? "one" : "ones"} again`]), a: calls ? 0 : 1,
            why: calls ? { e: "Nobody new has called, so the leader doesn't count anybody new. There are just enough others, so nobody may go.", c: "The probe hasn't passed, so a new pod isn't ready yet. Without it there are just enough pods, so no old one may go." }
              : { e: `The leader only sees heads, and ${w(s.counted)} are more than ${w(need)}. A look from far away doesn't show if somebody holds tight.`, c: "Without a probe, a pod counts as ready as soon as it has started. So there seem to be more ready pods than needed, and an old one goes." } };
          if (calls) add(L, s, `${R}the leader counts only people who have called "I've got it!". Nobody new has called yet, so it's still ${w(s.counted)}, and nobody goes.`,
            `${T}${one ? "the new pod is Running, but its probe hasn't" : "the new pods are Running, but their probes haven't"} passed. So ${co("new_ready")} is 0, ${co("spare")} is 0, and nothing changes.`, q);
          else add(L, s, `${R}the leader counts ${w(s.counted)} heads. Only ${w(need)} are needed, so ${last ? tired : `${folk(go, "tired", "goes", "go")} home`}. But ${one ? "the new one gets a rope and is" : "the new ones get ropes and are"} still putting on gloves: ${tight ? bad === 1 ? "that rope slips" : `${w(bad)} ropes slip` : "nobody holds the balloon"}.`,
            `${T}without a probe, a pod counts as ready as soon as it has started. So ${co("spare")} is ${s.counted - need}, and ${last ? oldgo : pods(go, "old", "goes", "go")}. But ${one ? "the new one can't" : "the new ones can't"} answer yet: ${fail}% of the requests fail.`, q);
          over = last; continue;
        }
        if (!calls && works) {
          const q = t === 3 ? { q: { e: `${fresh === 1 ? "The first rested person holds" : "The first rested people hold"} tight now. How many ropes slip in round 3?`, c: `${fresh === 1 ? "The first new pod" : "The first new pods"} can answer now. In tick 3, how many pods get requests but can't answer?` }, opts: opt(["0"], ["1"], ["2"]), a: bad,
            why: bad ? { e: "The leader counts everybody who stands there, also the next ones. So they get a rope before their gloves are on.", c: "Every pod counts as ready as soon as it has started, also the next ones. So they get requests before they can answer." } : { e: "They all came in the same round, so all the gloves are on in the same round. And nobody new comes.", c: "They all started in the same tick, so they are all ready in the same tick. And no new pod starts." } } : null;
          if (!bad) add(L, s, `${R}all the gloves are on, so all four ropes are tight.`, `${T}all 4 new pods can answer now. No request fails any more.`, q);
          else if (go && t === 3) add(L, s, `${R}the first gloves are on, and they hold. But ${bad === 1 ? "one more has come and is counted" : "two more have come and are counted"} at once. So ${tired}, and again ${bad === 1 ? "a rope slips" : "two ropes slip"}.`,
            `${T}${fresh === 1 ? "the first new pod" : `the first ${fresh} new pods`} can answer. But the next ${bad === 1 ? "one counts" : "2 count"} as ready at once, so ${oldgo}. Again ${fail}% of the requests fail.`, q);
          else if (go) add(L, s, `${R}${last ? "" : "the same again. "}${last ? tired : up(tired)} for somebody whose gloves aren't on yet, and that rope slips.`, `${T}${last ? "" : "the same again. "}${last ? oldgo : up(oldgo)} for a new one that can't answer yet, and ${fail}% of the requests fail.`);
          else add(L, s, `${R}nobody of the tired team is left. The last ${bad === 1 ? "rested person is counted and gets a rope" : "two rested people are counted and get ropes"} at once, but the gloves aren't on yet: ${bad === 1 ? "that rope slips" : "those ropes slip"}.`,
            `${T}no old pod is left. The last ${bad === 1 ? "new pod gets" : "2 new pods get"} requests at once, but can't answer yet: ${fail}% of the requests fail.`, q);
        } else if (!calls) {
          const slip = tight ? `Now ${w(bad)} of ${w(serve)} ropes ${bad === 1 ? "slips" : "slip"}.` : "Nobody holds tight: the balloon is flying away.", err = tight ? `Now ${fail}% of the requests fail.` : "Not one pod can answer: every request fails.";
          if (fresh && t === 3) add(L, s, `${R}${fresh === N ? "all the" : "the first"} gloves are on, but they're slippery. The leader doesn't notice: ${w(s.counted)} heads${go ? `, so ${tired}` : ", and that's enough"}. ${slip}`, `${T}${fresh === N ? "all 4 new pods are" : fresh > 1 ? "the first new pods are" : "the first new pod is"} up, but can't answer: the database password is wrong. ${co("new_ready")} is ${ready} all the same${go ? `, so ${oldgo}` : ""}. ${err}`);
          else add(L, s, `${R}${w(s.counted)} heads${go ? `, so ${tired}` : ", and that's enough"}. ${slip}`, `${T}${co("new_ready")} is ${ready}${go ? `, so ${oldgo}` : ""}. ${err}`);
        } else if (works) {
          const q = last ? { q: { e: "The leader waits for every call. What does that cost?", c: "Old pods have to wait for new ones that are ready. What does that cost?" }, opts: opt(["Time, because the change takes longer", "Time, because the rollout takes longer"], ["Now and then a rope slips", "Now and then a request fails"], ["More people have to be there", "More pods have to run"]), a: 0,
            why: { e: `If the leader counts heads, tired people can go earlier. That's faster, but then ropes slip. There are never more than ${w(most)} people, either way.`, c: `Without a probe, old pods can go earlier. That's faster, but then requests fail. There are never more than ${most} pods, either way.` } } : null;
          const next = come ? come === 1 ? "one more rested person comes" : `${w(come)} more rested people come` : "", start = come ? come === 1 ? "one more new pod starts" : `${come} more new pods start` : "";
          if (fresh && t === 3) add(L, s, `${R}"I've got it!" Now the leader counts ${w(s.counted)}, and ${w(need)} are enough. So ${first ? folk(go, "tired", "goes", "go") + " home" : tired}${next && ", and " + next}. No rope slips.`,
            `${T}${fresh === N ? "all" : "the first"} ${fresh === 1 ? "probe passes" : fresh + " probes pass"}, so ${co("new_ready")} is ${ready} and ${co("spare")} is ${s.counted - need}. So ${first ? pods(go, "old", "goes", "go") : oldgo}${start && ", and " + start}. No request fails.`, q);
          else if (fresh) add(L, s, go ? `${R}"I've got it!" ${last ? `${ready === N ? "That was the last call, so" : "Now"} ${tired}` : `The same again: ${tired}`}${next && ", and " + next}. No rope has slipped.` : `${R}"I've got it!" That was the last call, and nobody of the tired team is left. No rope has slipped.`,
            go ? `${T}${last && ready === N ? `the last ${fresh === 1 ? "probe passes" : `${fresh} probes pass`}, so ${oldgo}` : `the next probe passes: ${oldgo}`}${start && ", and " + start}. No request has failed.` : `${T}the last ${fresh === 1 ? "probe passes" : "probes pass"}, and no old pod is left. No request has failed.`, q);
          else if (!s.old) add(L, s, `${R}the last gloves are only half on. ${free === 1 ? "One rope still hangs" : "Two ropes still hang"} free, but no rope slips.`, `${T}the last ${N - ready === 1 ? "new pod is" : `${N - ready} new pods are`} still starting. Only ${ready} pods answer now, but no request fails.`);
          else add(L, s, t < 5 ? `${R}the next gloves are only half on. No call, so nobody may go. That takes time, but no rope slips.` : `${R}again everybody waits until the next gloves are on.`, t < 5 ? `${T}the next ${s.new.length - ready === 1 ? "pod is" : "pods are"} still starting. ${co("new_ready")} is still ${ready}, so ${co("spare")} is 0 and nothing changes. That takes time, but no request fails.` : `${T}again the old pods wait until the next new one is ready.`, q);
        } else {
          add(L, s, `${R}the gloves are on, but they're slippery. So nobody calls, the leader still counts ${w(s.counted)}, and nobody goes.`, `${T}${was.n === 1 ? "the new pod is up, but can't" : "the new pods are up, but can't"} answer: the database password is wrong. The probe fails, so ${co("new_ready")} is still 0, and no old pod goes.`,
            { q: { e: "The gloves are on, but they're slippery. The leader waits for a call. What do the tired people do?", c: "The new version is up, but it can't answer. There is a readiness probe. What happens to the old pods?" }, opts: opt(["Stay and hold on", "The old pods stay and go on answering"], ["Go home, because the gloves are on", "The old pods go, because the new version is up"], ["Let go, one after another", "The old pods stop, one after another"]), a: 0,
              why: { e: `Nobody calls, so the leader counts nobody new. ${up(w(need))} people are needed, and those are the tired ones.`, c: `The probe fails, so no new pod is ready. ${need} ready pods are needed, and those are the old ones.` } });
        }
        over = over || last;
      }
      if (calls && !works) add([6, 7, 8, 9, 10], s, `Rounds ${quiet} to ${ROUNDS}: nobody calls, so nobody goes. The change has stopped, but the ${w(s.old)} tired people still hold the balloon.`, `Ticks ${quiet} to ${ROUNDS}: the probe fails again and again, so nothing changes. The rollout is stuck, but the ${s.old} old pods still answer.`,
        { q: { e: "Nobody calls, round after round. What does the leader do?", c: "The new version doesn't get ready, tick after tick. What does Kubernetes do?" }, opts: opt(["Go on waiting", "Wait, and report that nothing moves"], ["Bring back the old gloves", "Go back to the old version"], ["Send the tired people home", "Stop the old pods"]), a: 0,
          why: { e: "The leader has only one rule: nobody goes before enough others have called. To bring better gloves, somebody else has to notice that nothing moves.", c: "After a deadline, the Deployment only reports that there's no progress. Going back is your decision, or the job of a tool that you've set up." } });
      s.end = true; const R = s.hist.filter(h => h.bad).length, more = Math.max(...s.hist.map(h => h.bad)) > 1;
      add([17], s, (!works ? calls ? `The change isn't done, but no rope has slipped.${U ? ` Only ${w(need)} people hold the balloon, and nobody can help them yet.` : ""} The leader only waits: somebody has to notice it and bring better gloves.` : "Four people stand there, and nobody holds the balloon. The leader still counts four heads and sees nothing wrong."
        : calls ? `The whole team has changed, and no rope has slipped. ${U ? `But for a while, only ${w(need)} people held the balloon.` : "The call took time, but it made sure that somebody held each rope."}` : `The whole team has changed, but in ${w(R)} round${R > 1 ? "s" : ""} ${more ? "ropes" : "a rope"} slipped. There were always enough people, but not enough who held tight.`) + TURN[0],
      (!works ? calls ? `The rollout is stuck${U ? `. No request has failed, but ${need} pods must carry the whole load. And` : ", and users notice nothing. But"} Kubernetes doesn't go back by itself: somebody must repair the version or run ${co("kubectl rollout undo")}.` : "All 4 new pods are Running, and every request fails. Kubernetes sees nothing wrong, because nobody has told it how to check."
        : calls ? `All pods are new, and no request has failed. ${U ? `But for a while, only ${need} pods had to carry the whole load.` : "The probe took time, but it made sure that enough pods could answer."}` : `All pods are new, but in ${R} tick${R > 1 ? "s" : ""} requests failed. There were always enough pods Running, but not enough that could answer.`) + TURN[1],
      !works && !calls ? { q: { e: "All four rested people are there, with slippery gloves. What does the leader think now?", c: "All four new pods have started, and none can answer. What does Kubernetes report?" },
        opts: opt(["All is well, because four are there", "4 of 4 pods are ready"], ["Danger, because nobody holds tight", "0 of 4 pods are ready"], ["The new gloves are bad", "The new version is broken"]), a: 0,
        why: { e: "The leader counts heads, and there are four. Nobody has asked them if they hold tight.", c: "Without a probe, nobody asks the pods if they can answer. They have started, so they count as ready." } }
      : works && !calls ? { q: { e: "What would have kept the ropes from slipping?", c: "What would have kept every request from failing?" }, opts: opt(["More rested people at a time", "More new pods at a time"], ["Waiting until somebody calls \"I've got it!\"", "A readiness probe"], ["Sending the tired ones home faster", "Stopping the old pods faster"]), a: 1,
        why: { e: "Then the leader counts new people only when their gloves are on. So nobody gets a rope who can't hold it yet.", c: "Then a new pod counts only when it can answer. So no request goes to a pod that can't answer yet." } } : null);
      return [s.old, s.new.length, s.hist.map(h => h.fail)];
    },
    tap: (k, s, inp) => { if (k === "count") inp.count = inp.count === "calls" ? "heads" : "calls"; else inp.gloves = inp.gloves === "good" ? "bad" : "good"; return { inp }; },
    draw(s, { inp, code: C }) {
      const sh = [], calls = inp.count === "calls", works = inp.gloves === "good", X = i => i < N ? 18 + i * 43 : 328 - (i - N) * 43, Y = 156, txt = (k, x, y, v) => sh.push({ s: "text", k, x, y, v });
      const holds = h => h < N || (works && s.new[h - N] >= 2), loose = s.ropes.map((h, j) => h < 0 || !holds(h) ? j : -1).filter(j => j >= 0), gone = s.end && loose.length === N;
      // the balloon: every loose rope lets its side go up
      const tilt = -loose.reduce((a, j) => a + (j - 1.5) * .075, 0), cy = 42 - loose.length * 4 - (gone ? 16 : 0), at = (x, y) => [168 + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt)], arc = (n, f) => Array.from({ length: n + 1 }, (_, i) => at(...f(i / n)));
      const from = j => C ? [128 + j * 30, 50] : at(-39 + j * 26, 26 * Math.sqrt(1 - ((-39 + j * 26) / 58) ** 2));
      if (C) { sh.push({ s: "poly", k: "svc", pts: [[112, 22], [234, 22], [234, 50], [112, 50]], line: "var(--ac)" }); txt("svct", 173, 36, "Service"); txt("svcu", 173, 10, "requests from users"); }
      s.ropes.forEach((h, j) => { const a = from(j), k = "rope" + j;
        if (h < 0) { if (!C) { sh.push({ s: "poly", k, open: true, pts: [0, 1, 2, 3, 4, 5].map(i => [a[0] + Math.sin(i * 1.3) * 3, a[1] + i * 6]) }); txt("free" + j, a[0], a[1] + 38, "free"); } return; }
        const b = [X(h), Y - 17], ok = holds(h);
        if (C) sh.push({ s: "arrow", k, a, b, cls: ok ? "on" : "bad" });
        else sh.push({ s: "poly", k, open: true, pts: Array.from({ length: 13 }, (_, i) => [a[0] + (b[0] - a[0]) * i / 12 + (ok ? 0 : Math.sin(i * 1.57) * 4.5), a[1] + (b[1] - a[1]) * i / 12]), cls: ok ? "on" : "bad" }); });
      if (!C) { sh.push({ s: "poly", k: "tail", pts: [at(53, 0), at(78, -18), at(73, -2), at(79, 13)], fill: "var(--acline)", line: "var(--ac)" }, { s: "poly", k: "body", pts: arc(28, t => [58 * Math.cos(t * 2 * Math.PI), 26 * Math.sin(t * 2 * Math.PI)]), fill: "var(--acline)", line: "var(--ac)" });
        const [ex, ey] = at(-34, -6); sh.push({ s: "poly", k: "eye", pts: Array.from({ length: 12 }, (_, i) => [ex + 3.3 * Math.cos(i * Math.PI / 6), ey + 3.3 * Math.sin(i * Math.PI / 6)]), fill: "var(--ac)", line: "var(--ac)" }, { s: "poly", k: "mouth", open: true, pts: arc(6, t => [-52 + t * 19, 6 + Math.sin(t * Math.PI) * 4]), line: "var(--ac)" }); }
      // two things to press: who counts, and what the new ones have on their hands
      sh.push({ s: "pic", k: "lead", x: 46, y: 22, r: 28, pic: C ? "magnifier" : calls ? "megaphone" : "boss", tap: "count", lbl: C ? `Readiness probe: ${calls ? "on. Press to switch it off" : "off. Press to switch it on"}` : calls ? "The leader waits for calls. Press to count heads" : "The leader counts heads. Press to wait for calls" });
      txt("leadt", 46, 52, C ? calls ? "probe: on" : "probe: off" : calls ? "waits for calls" : "counts heads"); txt("leadn", 46, 66, `counted ${s.counted}`); txt("leadm", 46, 80, `needs ${N - inp.free}`);
      sh.push({ s: "pic", k: "glove", x: 302, y: 22, r: 28, pic: C ? "parcel" : "hand", tap: "gloves", lbl: C ? `The new version ${works ? "works. Press to break it" : "is broken. Press to repair it"}` : `The new gloves are ${works ? "good. Press to make them slippery" : "slippery. Press to make them good"}` });
      txt("glovet", 302, 52, C ? works ? "v2 works" : "v2 can't answer" : works ? "good gloves" : "slippery gloves");
      for (let i = 0; i < 2 * N; i++) {
        const n = i - N, rope = s.ropes.includes(i), age = s.new[n]; if (i < N ? i >= s.old : n >= s.new.length) continue;
        sh.push({ s: "pic", k: "p" + i, x: X(i), y: Y, r: 28, pic: C ? i < N ? "box" : "parcel" : i < N ? "person" : "worker" });
        const v = i < N ? C ? "ready" : "holds" : rope ? holds(i) ? C ? "ready" : calls && age === 2 ? "got it!" : "holds" : C ? "fails" : "slips" : age < 2 ? C ? "starts" : "gloves" : C ? "ready" : "silent";
        if (C && !rope && age >= 2) txt("w" + i, X(i), Y + 21, "not"); txt("v" + i, X(i), Y + (C && i >= N && !rope && age >= 2 ? 34 : 25), v);
      }
      // who has gone, and who hasn't come yet
      const away = N - s.old, later = N - s.new.length;
      if (away) { const x = (X(s.old) + X(N - 1)) / 2; if (!C) sh.push({ s: "pic", k: "home", x, y: Y, r: 26, pic: "house" }); txt("homet", x, Y + 25, C ? away === 1 ? "gone" : `${away} gone` : away === N ? "all at home" : away === 1 ? "home" : `${away} at home`); }
      if (later) { const x = (X(2 * N - 1) + X(N + s.new.length)) / 2; if (!C) sh.push({ s: "pic", k: "come", x, y: Y, r: 26, pic: later === 1 ? "worker" : "people", cls: "dim" }); txt("comet", x, Y + 25, later === 1 ? "next" : C ? `${later} to start` : `${later} to come`); }
      txt("g0", 82, Y + (C ? 47 : 41), C ? "old version, v1" : "tired team"); txt("g1", 264, Y + (C ? 47 : 41), C ? "new version, v2" : "rested team");
      // round by round: how many ropes slip
      txt("ht", 173, Y + 68, C ? "requests that fail in each tick, in %" : "ropes that slip in each round");
      for (let i = 0; i < ROUNDS; i++) { const h = s.hist[i], x = 6 + i * 33.4, y = Y + 78, now = !s.end && i === s.t - 1; sh.push({ s: "poly", k: "h" + i, pts: [[x, y], [x + 31, y], [x + 31, y + 21], [x, y + 21]], ...(!h ? {} : h.bad ? { fill: "var(--badbg)", line: "var(--bad)" } : { fill: "var(--acsoft)", line: now ? "var(--ac)" : "var(--acline)" }) }); if (h) txt("hv" + i, x + 15.5, y + 10.5, String(C ? h.fail : h.bad)); txt("hr" + i, x + 15.5, y + 30, String(i + 1)); }
      return [
        { t: "scene", k: "parade", can: C ? "Press the probe or the new version" : "Press the leader or the gloves", h: Y + 128, mw: 470, down: true, x: [0, 346], y: [0, Y + 114], shapes: sh, cap: s.t ? C ? `Tick ${s.t}` : `Round ${s.t}` : C ? "Before the rollout" : "Before the change", alt: C ? "A Service, old and new pods, and which of them get requests" : "A balloon, a tired and a rested team, and who has which rope" },
        { t: "table", k: "log", more: true, cap: C ? "Tick by tick" : "Round by round", cols: C ? ["tick", "old", "new", "new_ready", "failed"] : ["Round", "Tired", "Rested", "Count", "Slip"], rows: s.hist.map((h, i) => ({ k: "t" + i, cells: [i + 1, h.old, h.n, C ? h.counted - h.was : h.counted, C ? h.fail + "%" : h.bad], cls: i === s.t - 1 && !s.end ? "on" : "" })), empty: "nothing yet" },
      ];
    },
    goals: [
      { n: { e: "Change the whole team, and no rope slips in any round", c: "Replace all pods, and no request fails in any tick" }, ok: x => done(x) && safe(x), by: { inp: { count: "calls", gloves: "good", surge: 1, free: 0 } } },
      { n: { e: "With slippery gloves, four people still hold tight in the last round", c: "With a broken version, 4 pods still answer in the last tick" }, ok: x => x.end && x.inp.gloves === "bad" && x.s.old === N, by: { inp: { count: "calls", gloves: "bad", surge: 1, free: 0 } } },
      { n: { e: "Change the whole team by round 5, with four tight ropes in every round", c: "Replace all pods by tick 5, with 4 pods that can answer in every tick" }, ok: x => done(x) && safe(x) && x.inp.free === 0 && x.inp.surge === 2, by: { inp: { count: "calls", gloves: "good", surge: 2, free: 0 } } },
    ],
    think: ["Ask what the word \"there\" means. <b>Being there isn't the same as being ready.</b>", "Before you change something that must keep running, choose two numbers: how many have to work at every moment, and how many may be there at most.", "Let go of the old only when the new has shown that it works.", "Then ask: what if the new one never works? The best answer is: the old ones go on working."],
    life: ["In a relay race, the first runner lets go of the stick only when the second one holds it tight.", "A supermarket opens another till. Nobody queues there until the light above it is on.", "You get a new phone. The old one stays in the drawer until the new one has all your photos."],
    map: [["The balloon that somebody must hold all the time", "The app that has to answer all the time"], ["One of the four ropes", "A place behind the <code>Service</code>, for one of <code>REPLICAS</code> pods"], ["A rope that slips", "Requests that fail"], ["Putting on the gloves", "Starting up, <code>START_UP</code> ticks long"], ["The call \"I've got it!\"", "The readiness probe passes"], ["More people than ropes", "<code>max_surge</code>, in Kubernetes <code>maxSurge</code>"], ["A rope that may hang free for a while", "<code>max_unavailable</code>, in Kubernetes <code>maxUnavailable</code>"], ["The leader, who looks and then sends somebody home", "The controller of the Deployment"]],
    limit: "Two rounds for the gloves is an invented number: real pods need seconds or minutes, and Kubernetes acts whenever something changes, not in ticks. Old pods also need a moment to finish their last requests, which is left out here. A person calls once, but Kubernetes asks every pod again and again: one that stops answering gets no more requests until it answers again. And a probe tests only what you've written into it: a version that answers with wrong prices passes.",
    py: ({ count, gloves, surge, free }) => `rollout(${surge}, ${free}, ${count === "calls" ? "True" : "False"}, ${gloves === "good" ? "True" : "False"})`,
  });
})();
