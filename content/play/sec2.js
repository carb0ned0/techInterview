// ==== sec.hashing ====
// A ticket for 1 go-kart round goes to four gates: a code that anybody can make finds a changed text only if you forget to change the code too, a secret word stops your own codes, and only a list of used tickets stops ten copies of the real one.
(() => {
  const C = t => `<code>${t}</code>`, two = (e, c) => ({ e, c: c === undefined ? e : c }), num = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`, often = n => n === 1 ? "once" : n === 2 ? "twice" : n + " times";
  const KEY = "only the shop and the servers know this", PAID = 27, FALSE = 28;

  // SHA-256 for short texts, and HMAC with it: the same numbers as hashlib and hmac
  const K = [], H0 = []; for (let n = 2; K.length < 64; n++) { let i = 2; while (i * i <= n && n % i) i++; if (i * i <= n) continue; const f = x => (x % 1) * 4294967296 | 0; if (H0.length < 8) H0.push(f(Math.sqrt(n))); K.push(f(Math.cbrt(n))); }
  const rot = (x, n) => x >>> n | x << 32 - n, bytes = t => [...t].map(x => x.charCodeAt(0));
  const block = (h, m) => {
    const w = m.slice(); for (let i = 16; i < 64; i++) w[i] = w[i - 16] + (rot(w[i - 15], 7) ^ rot(w[i - 15], 18) ^ w[i - 15] >>> 3) + w[i - 7] + (rot(w[i - 2], 17) ^ rot(w[i - 2], 19) ^ w[i - 2] >>> 10) | 0;
    let [a, b, c, d, e, f, g, z] = h; for (let i = 0; i < 64; i++) { const x = z + (rot(e, 6) ^ rot(e, 11) ^ rot(e, 25)) + (e & f ^ ~e & g) + K[i] + w[i] | 0, y = (rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + (a & b ^ a & c ^ b & c) | 0; z = g; g = f; f = e; e = d + x | 0; d = c; c = b; b = a; a = x + y | 0; }
    return [a, b, c, d, e, f, g, z].map((x, i) => x + h[i] | 0);
  };
  const pack = (b, len) => { const w = Array(16).fill(0); b.forEach((x, i) => w[i >> 2] |= x << 24 - i % 4 * 8); if (len) { w[b.length >> 2] |= 128 << 24 - b.length % 4 * 8; w[15] = len * 8; } return w; };
  const hex = h => h.map(x => (x >>> 0).toString(16).padStart(8, "0")).join("");
  const sha = t => hex(block(H0, pack(bytes(t), t.length)));
  const mac = t => { const key = v => block(H0, pack(bytes(KEY)).map(x => x ^ v)); return hex(block(key(0x5c5c5c5c), block(key(0x36363636), pack(bytes(t), 64 + t.length)).concat(128 << 24, 0, 0, 0, 0, 0, 0, 96 * 8))); };
  // the everyday code: four digits, taken from the same hash
  const digits = h => String(1000 + parseInt(h.slice(0, 8), 16) % 9000), four = h => h.slice(0, 4) + "…";
  const bodyOf = (id, rounds) => `{"id": ${id}, "rounds": ${rounds}}`, REAL = bodyOf(PAID, 1);

  const CODE = R`import hashlib, hmac, json
KEY, used = b"only the shop and the servers know this", set()

def no_check(body, tag):
    return True

def plain_hash(body, tag):            # anybody can make it
    right = hashlib.sha256(body).hexdigest()
    return hmac.compare_digest(tag, right)

def with_key(body, tag):              # only with the KEY
    right = hmac.new(KEY, body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(tag, right)

def only_once(body, tag):             # and each id only once
    if not with_key(body, tag):
        return False
    number = json.loads(body)["id"]
    fresh = number not in used
    used.add(number)
    return fresh

def play(check, body, tag, times):
    total = 0
    for _ in range(times):
        if check(body, tag):
            total += json.loads(body)["rounds"]
    return total`;
  const T = CODE.split("\n"), line = (t, from = 0) => T.findIndex((l, i) => i >= from && l.includes(t)) + 1, KEYED = line("def with_key"), ONCE = line("def only_once");
  const ASK = [line("for _ in"), line("if check(")], ADD = line("total +="), END = line("return total"), HASH = line("right = hashlib"), SAME = line("compare_digest"), MAC = line("right = hmac"), SAME2 = line("compare_digest", KEYED);
  const GUARD = line("if not with_key"), NO = line("return False", ONCE), LIST = [line("number = json"), line("fresh = "), line("used.add"), line("return fresh")];

  // what was done to the ticket
  const kind = ({ id, rounds, code }) => { const real = id === PAID && rounds === 1; return code === "own" ? real ? "again" : "own" : real ? "real" : "old"; };

  PLAY({
    id: "sec.hashing",
    name: { e: "You paid for 1 round. Can you drive\u00a010?", c: "Hash or HMAC: which one notices the changed voucher?" },
    story: { e: "Four go-kart tracks ask you to test their tickets. You pay for 1 round, change the ticket at home, and try to drive more.", c: "A shop gives your browser a voucher for 1 round of a game. Four servers check it, each in its own way." },
    task: { e: "Follow your ticket to all four tracks. Then press a part of the ticket and try another trick.", c: "Follow your voucher to all four checks. Then press a part of it and try another trick." },
    press: { e: "Press a part of the ticket to change it: the number, the rounds, the code, or how often you show it.", c: "Press the <code>id</code>, the <code>rounds</code>, the <code>tag</code>, or how often you send it." },
    watch: { e: "From track 2 on, the gate makes its own code from your text. The kart only gets through if yours is the same.", c: "From <code>plain_hash</code> on, each check calculates <code>right</code> from your body. Your <code>tag</code> has to be the same." },
    got: inp => ({
      own: { e: "Anybody can make a new code for a changed text, so a code alone finds mistakes, but it doesn't stop you. A secret word does: only somebody who knows it can make the right code. But what about a copy of the real ticket?", c: "Anybody can hash a changed body again, so a plain hash in the <code>tag</code> finds errors, but it stops no attacker. An HMAC does: only somebody with the <code>KEY</code> can calculate it. But what about a copy of the real voucher?" },
      again: { e: "Your text is even true, but the gates with a secret word don't believe it. For them, the code doesn't only have to fit the text. It has to come from somebody who knows the secret word.", c: "Your body is even true, but <code>with_key</code> doesn't accept it. An HMAC doesn't only have to fit the body. It has to come from somebody who has the <code>KEY</code>." },
      old: { e: "Every code belongs to one text. Change a single digit of the text, and the old code doesn't fit any more, not even at the gate without a secret word.", c: "In practice, every hash belongs to one body. Change a single byte, and the old <code>tag</code> doesn't fit any more, with or without a <code>KEY</code>." },
      real: inp.times > 1 ? { e: "With a secret word in it, a right code says that the text comes from the till and wasn't changed. It doesn't say that the ticket is new. For that, the gate has to remember which numbers it has seen.", c: "A right HMAC says that the body comes from somebody with the <code>KEY</code>, and that nobody has changed it. It doesn't say that it's new. For that, the server has to remember each <code>id</code>." }
        : { e: "Nothing was changed, so every gate opens. With a secret word in the code, the gate even knows that the text comes from the till. But would it also notice a copy? Show the ticket more than once.", c: "Nothing was changed, so every check says yes. With the <code>KEY</code>, the server even knows that the body comes from the shop. But would it also notice a copy? Send it more than once." },
    }[kind(inp)]),
    quiz: {
      q: { e: "A website offers a game and, next to it, a code to check the file. Thieves get into the website and swap the game. Can you rely on the code?", c: "A site shows a file and, next to it, its SHA-256 hash. Attackers get into the site and swap the file. Can you rely on the hash?" },
      opts: [{ e: "Yes: the code doesn't fit the false game", c: "Yes: the hash doesn't fit the false file" }, { e: "No: they can swap the code as well", c: "No: they can swap the hash as well" }, { e: "Yes, if the code is long enough", c: "Yes, if the hash is long enough" }], a: 1,
      why: { e: "Whoever can change the game can also change what stands next to it, and anybody can make a code without a secret. It only helps if you get it from a place that the thieves can't reach.", c: "Whoever can change the file can also change what stands next to it, and anybody can calculate a hash. It only helps if you get it from a place that the attackers can't reach." },
    },
    start: { id: PAID, rounds: 10, code: "own", times: 1 },
    inputs: [
      { k: "id", n: { e: "Number on the ticket", c: "id in the body" }, t: "pick", num: true, opts: [[PAID, "27"], [FALSE, "28"]] },
      { k: "rounds", n: { e: "Rounds on the ticket", c: "rounds in the body" }, t: "range", min: 1, max: 10, step: 1 },
      { k: "code", n: { e: "The code on the ticket", c: "The tag" }, t: "pick", opts: [["till", { e: "from the till", c: "from the shop" }], ["own", { e: "from your own machine", c: "calculated by you, without the KEY" }]] },
      { k: "times", n: { e: "How often you show it", c: "How often you send it" }, t: "range", min: 1, max: 10, step: 1 },
    ],
    tries: [
      { n: { e: "Change only the rounds", c: "Change only the rounds" }, inp: { id: PAID, rounds: 10, code: "till", times: 1 } },
      { n: { e: "Show the real ticket twice", c: "Send the real voucher twice" }, inp: { id: PAID, rounds: 1, code: "till", times: 2 } },
      { n: { e: "A copy with a new number", c: "A copy with a new id" }, inp: { id: FALSE, rounds: 1, code: "till", times: 1 } },
    ],
    random: r => { const n = (a, b) => a + Math.floor(r() * (b - a + 1)), x = r(); return x < .35 ? { id: r() < .5 ? PAID : FALSE, rounds: n(2, 10), code: "own", times: n(1, 3) } : x < .6 ? { id: r() < .5 ? PAID : FALSE, rounds: n(2, 10), code: "till", times: n(1, 4) } : x < .9 ? { id: PAID, rounds: 1, code: "till", times: n(2, 10) } : { id: r() < .5 ? PAID : FALSE, rounds: 1, code: "own", times: n(1, 5) }; },
    hint: { e: "Press a part of the ticket, or choose here. On the last step, you see at once how far each kart gets.", c: "Press a part of the request, or choose here. On the last step, you see at once who says yes." },
    code: CODE,

    run({ id, rounds, code, times }, add) {
      const body = bodyOf(id, rounds), own = code === "own", what = kind({ id, rounds, code }), changed = body !== REAL, all = rounds * times, many = times > 1;
      const plain = sha(body), keyed = mac(body), tags = own ? [plain, plain, plain, plain] : [sha(REAL), sha(REAL), mac(REAL), mac(REAL)], d = digits, f = h => C(four(h)), R1 = n => num(n, "round");
      // each lane: where the kart is (0 waits, 1 at the gate, 2 through), what the gate has worked out, how many rounds
      const s = { cur: -1, tag: tags[0], knows: 0, lanes: [0, 1, 2, 3].map(() => ({ at: 0, right: "", ok: null, list: null, total: null, rest: 0 })) }, L = s.lanes;
      const sum = many ? ` each time, ${all} in all` : "", new_ = [id !== PAID && "number 28", rounds !== 1 && R1(rounds)].filter(Boolean).join(" and "), newC = many ? `, ${often(times)}` : "";

      add(null, s, `At the till of each track, you've paid for 1 round and got a ticket with the number 27. ${changed ? `At home, you print another one: it says ${new_}.` : own ? `At home, you print the same ticket yourself${newC}.` : many ? `You don't change anything on it, but you make ${times === 2 ? "a copy" : times - 1 + " copies"} of it.` : "You don't change anything on it."}${many && changed ? ` You print it ${often(times)}.` : ""}`,
        `The shop has sold you 1 round. The voucher is plain text in your browser: ${C(REAL)}. ${changed ? `You change it and send ${C(body)}${newC}.` : `You send it on without a change${newC}.`}`);
      s.knows = 1;
      add(null, s, `From track 2 on, a ticket also has a code. A small machine makes it from the text, and the same text always gives the same code. ${own ? `Anybody can buy this machine, and yours gives you ${d(plain)}.` : `You leave the code from the till as it is${changed ? ", although you've changed the text" : ""}.`}`,
        `A ${C("tag")} travels with the body. It's a hash, made from the body. ${own ? `Anybody can calculate SHA-256, so you do it yourself: ${f(plain)}.` : `You leave the ${C("tag")} from the shop as it is${changed ? ", although you've changed the body" : ""}.`}`);

      // track 1: whatever the ticket says
      s.cur = 0; Object.assign(L[0], { at: 2, total: all });
      add([...ASK, line("return True"), ADD, END], s, `The gate at track 1 only reads the text: ${R1(rounds)}. So it opens, and you drive ${rounds}${sum}. It believes ${changed || many ? "everything that's on the paper" : "the paper, and this time the paper is right"}.`,
        `${C("no_check")} doesn't look at the ${C("tag")}. It returns ${C("True")}, whatever the body says, so you get ${R1(rounds)}${sum}. The server believes ${changed || many ? "whatever your browser sends" : "your browser, and this time the browser is honest"}.`);

      // track 2: a code that anybody can make
      s.cur = 1; Object.assign(L[1], { at: 1, right: plain });
      add([...ASK, HASH], s, `The gate at track 2 doesn't know what the till has printed. So it puts the text of your ticket into the same kind of machine, and gets ${d(plain)}.`,
        `${C("plain_hash")} doesn't know what the shop has sent. So it hashes the body that has arrived, and gets ${f(plain)}.`, what === "old" ? {
        q: { e: "Now the gate at track 2 checks the code. Yours is really from the till. Does the gate open?", c: `Now ${C("plain_hash")} checks the ${C("tag")}. Yours is really from the shop. Does it say yes?` },
        opts: [{ e: "Yes: it's a real code from the till", c: "Yes: it's a real tag from the shop" }, { e: "No: it was made for another text", c: "No: it was made for another body" }, { e: "Yes: only a small part of the text is new", c: "Yes: only a few bytes are different" }], a: 1,
        why: { e: "The gate makes the code again, from the text that it sees. Even a small change gives a completely different code.", c: "The server hashes the body that has arrived. Even a small change gives a completely different hash." },
      } : what === "real" ? {
        q: { e: "At track 2, the till has put this text into its machine. Now the gate does it again. What comes out?", c: "For the second server, the shop has hashed this body. Now the server does it again. What comes out?" },
        opts: [{ e: "The same code as on the ticket", c: "The same hash as in the tag" }, { e: "A new code: each time another one", c: "A new hash: each time another one" }], a: 0,
        why: { e: "The same text always gives the same code. That's why the gate can check it without asking the till.", c: "The same body always gives the same hash. That's why the server can check it without asking the shop." },
      } : undefined);
      const fits2 = plain === tags[1]; Object.assign(L[1], fits2 ? { at: 2, ok: true, total: all } : { ok: false, total: 0 });
      add(fits2 ? [SAME, ADD, END] : [SAME, END], s, {
        own: `That's the code on your ticket, so the gate opens: ${R1(rounds)}${sum}. A right code only shows that it fits the text. It doesn't show who made it, and this one is yours.`,
        again: `That's the code on your ticket, so the gate opens. The same text always gives the same code, no matter whose machine makes it. So the gate can't see that this ticket isn't from the till.`,
        old: `Your ticket says ${d(tags[1])}. That's the code for number 27 and 1 round. Another text needs another code, so the gate stays shut.`,
        real: `That's the code on your ticket, so the gate opens: 1 round${sum}. ${many ? "A copy has the same text and the same code." : "It would also open for a code from your own machine, because that gives you the same."}`,
      }[what], {
        own: `Your ${C("tag")} is the same, so you get ${R1(rounds)}${sum}. A right hash only shows that it fits the body. It doesn't show who calculated it, and this time it was you.`,
        again: `Your ${C("tag")} is the same, so you get your round${many ? "s" : ""}. The same body always gives the same hash, no matter who calculates it. So the server can't see that this ${C("tag")} isn't from the shop.`,
        old: `Your ${C("tag")} is ${f(tags[1])}, the hash of the real voucher. Another body has another hash, so the answer is ${C("False")}.`,
        real: `Your ${C("tag")} is the same, so you get 1 round${sum}. ${many ? `Each copy has the same body and the same ${C("tag")}.` : `If you had calculated the ${C("tag")} yourself, it would look exactly like this one.`}`,
      }[what], own ? {
        q: { e: "The gate compares the two codes. Does it notice that you've printed this ticket yourself?", c: `Now the server compares. Does it notice that you've calculated the ${C("tag")} yourself?` },
        opts: [{ e: "Yes: a code shows every change", c: "Yes: a hash shows every change" }, { e: "No: your code fits your text", c: "No: your tag fits your body" }, { e: "Yes: it asks the till", c: "Yes: it asks the shop" }], a: 1,
        why: changed ? { e: "A code shows a change only if the old code is still there. You've replaced both, and the gate has nothing else to compare.", c: "A hash shows a change only if the old hash is still there. You've replaced both, and the server has nothing else to compare." }
          : { e: "The gate has only two things to compare: your code and its own. They're the same, so nothing looks wrong.", c: "The server has only two things to compare: your hash and its own. They're the same, so nothing looks wrong." },
      } : undefined);

      // track 3: the same machine with a secret word
      s.cur = 2; s.knows = 2; s.tag = tags[2]; Object.assign(L[2], { at: 1, right: keyed });
      add([...ASK, MAC], s, `At track 3, the till and the gate share a secret word. They put it into the machine together with the text, and that gives another code. ${own ? `For your text, it's ${d(keyed)} instead of ${d(plain)}.` : changed ? `For your text, the gate gets ${d(keyed)}. The till has made your code from the real text: ${d(tags[2])}.` : `Here, the till has printed ${d(keyed)} on your ticket, not ${d(plain)}. And the machine in the gate gives the same.`}`,
        `The shop and this server share a ${C("KEY")}. ${C("hmac.new")} mixes it into the hash, and that gives another one. ${own ? `For your body, it's ${f(keyed)} instead of ${f(plain)}.` : changed ? `For your body, the server gets ${f(keyed)}. The shop has made your ${C("tag")} from the real body: ${f(tags[2])}.` : `For this server, the shop has sent the ${C("tag")} ${f(keyed)}, not ${f(plain)}. And the server calculates the same.`}`);
      const fits3 = keyed === tags[2]; Object.assign(L[2], fits3 ? { at: 2, ok: true, total: all } : { ok: false, total: 0 });
      add(fits3 ? [SAME2, ADD, END] : [SAME2, END], s, {
        own: `Your code is ${d(plain)}, because your machine doesn't know the secret word. The machine is no secret, but the word is. So the gate stays shut.`,
        again: `Your code is ${d(plain)}, because your machine doesn't know the secret word. The text is true, but this gate wants to know who wrote it. It stays shut.`,
        old: `The code from the till fits the real text, not yours. For a new one you need the secret word, and nobody tells you. So the gate stays shut.`,
        real: many ? `The code is right on every copy, because nothing was changed. So the gate opens ${often(times)}, and you drive ${all} rounds, although you've paid for 1.` : "The two codes are the same, so the gate opens. Only somebody who knows the secret word can make this code. So the text comes from the till, and nobody has changed it.",
      }[what], {
        own: `Your ${C("tag")} is ${f(plain)}, because you don't have the ${C("KEY")}. Everybody knows how HMAC works, but that doesn't help without the ${C("KEY")}. The answer is ${C("False")}.`,
        again: `Your ${C("tag")} is ${f(plain)}, because you don't have the ${C("KEY")}. The body is true, but this server wants to know who wrote it. The answer is ${C("False")}.`,
        old: `The ${C("tag")} from the shop fits the real voucher, not yours. For a new one you need the ${C("KEY")}, and only the shop and the servers have it. The answer is ${C("False")}.`,
        real: many ? `The ${C("tag")} is right every time, because nothing was changed. So the server says ${C("True")} ${often(times)}, and you get ${all} rounds, although you've paid for 1.` : `Your ${C("tag")} is the same. Only somebody with the ${C("KEY")} can calculate it. So the body comes from the shop, and nobody has changed it.`,
      }[what], what === "old" ? {
        q: { e: "The code from the till was made with the right secret word. Does it fit your new text?", c: `The shop's ${C("tag")} was made with the right ${C("KEY")}. Does it fit your new body?` },
        opts: [{ e: "Yes: the secret word is right", c: "Yes: the KEY is right" }, { e: "No: that code belongs to the real text", c: "No: that tag belongs to the real body" }], a: 1,
        why: { e: "Text and secret word go into the machine together, and one code comes out. So you can't move the code to another text.", c: "Body and key go into the HMAC together, and one value comes out. So you can't move it to another body." },
      } : what === "real" ? many ? {
        q: { e: `You show the real ticket ${often(times)}. What does the gate at track 3 do?`, c: `You send the real voucher ${often(times)}. What does ${C("with_key")} say?` },
        opts: [{ e: "It opens once: a code works only once", c: "True once: a tag works only once" }, { e: "It opens every time", c: "True every time" }, { e: "It stays shut: copies have wrong codes", c: "False: copies have wrong tags" }], a: 1,
        why: { e: "A copy is exactly like the real ticket, so its code is right. The gate checks the text, and it doesn't remember what it has seen before.", c: "A copy is exactly like the first request, so its <code>tag</code> is right. The function checks the body, and it doesn't remember what it has seen before." },
      } : {
        q: { e: "The code with the secret word is right. What does the gate know now?", c: "The HMAC is right. What does the server know now?" },
        opts: [{ e: "That you are the one who has paid", c: "That you are the one who has paid" }, { e: "That the text comes from the till", c: "That the body comes from a holder of the KEY" }, { e: "That nobody has used this ticket before", c: "That nobody has sent this before" }], a: 1,
        why: { e: "Only the till and the gate know the secret word. But the code says nothing about who is holding the ticket, or how often it has been shown.", c: "Only a holder of the key can make this value. But it says nothing about who is sending the voucher, or how often it has been sent." },
      } : {
        q: { e: "You have the same machine as the gate. Is your code right at track 3, too?", c: `You know exactly how HMAC works. Is your ${C("tag")} right for ${C("with_key")}, too?` },
        opts: [{ e: "Yes: same text, same machine", c: "Yes: same body, same function" }, { e: "No: the secret word is missing", c: "No: the KEY is missing" }, { e: "No: the gate knows what you've paid for", c: "No: the server knows what you've paid for" }], a: 1,
        why: { e: "The gate doesn't know what you've paid for, it only compares codes. The secret word changes the code completely, and without it you can only guess.", c: "The server doesn't know what you've paid for, it only compares tags. The key changes the result completely, and without it you can only guess." },
      });

      // track 4: and every number only once
      s.cur = 3; s.tag = tags[3]; L[3].right = keyed; L[3].at = 1; L[3].list = "";
      if (!fits3) {
        Object.assign(L[3], { ok: false, total: 0 });
        add([...ASK, GUARD, MAC, SAME2, NO, END], s, id === PAID ? `The gate at track 4 also writes down the number of every ticket that was used. But first it checks the code, and yours is wrong for the same reason. So it stays shut.` : `The gate at track 4 also writes down the number of every ticket that was used. 28 isn't on its list, but that doesn't help you: the number is a part of the text, and your code doesn't fit this text.`,
          id === PAID ? `${C("only_once")} also remembers every ${C("id")}. But first it asks ${C("with_key")}, and your ${C("tag")} is wrong for the same reason. It doesn't even look for the ${C("id")}.` : `${C("only_once")} also remembers every ${C("id")}. 28 isn't in ${C("used")}, but that doesn't help you: the ${C("id")} is a part of the body, and your ${C("tag")} doesn't fit this body.`,
          id === PAID ? undefined : {
            q: { e: "The gate at track 4 has a list of used tickets. Your new number 28 isn't on it. Does the gate open?", c: `${C("only_once")} remembers every ${C("id")} that was used. Your new 28 isn't among them. Does it say yes?` },
            opts: [{ e: "Yes: number 28 is new", c: "Yes: 28 is new" }, { e: "No: the code has to fit the number, too", c: "No: the tag has to fit the id, too" }], a: 1,
            why: { e: "The code is made from the whole text, and the number is in there. So nobody can give a copy a new number.", c: "The HMAC is made from the whole body, and the id is in there. So nobody can give a copy a new id." },
          });
      } else {
        Object.assign(L[3], { at: 2, ok: true, total: 1, list: "27" });
        add([...ASK, GUARD, MAC, SAME2, ...LIST, ADD].concat(many ? [] : END), s, `The gate at track 4 also writes down the number of every ticket that was used. The code is right, and 27 isn't on the list yet. So you drive 1 round, and the gate writes down 27.`,
          `${C("only_once")} also remembers every ${C("id")}. The ${C("tag")} is right, and 27 isn't in ${C("used")} yet. So you get 1 round, and 27 goes into ${C("used")}.`);
        if (many) {
          Object.assign(L[3], { rest: times - 1 });
          add([...ASK, GUARD, MAC, SAME2, ...LIST, END], s, `The code is right again. But 27 is on the list now, so the gate stays shut${times > 2 ? `, ${often(times - 1)}` : ""}. You've driven 1 round here, just what you've paid for.`,
            `The ${C("tag")} is right again. But 27 is in ${C("used")} now, so the answer is ${C("False")}${times > 2 ? `, ${often(times - 1)}` : ""}. You get 1 round here, just what you've paid for.`, {
            q: { e: "Now you show a copy. What does the gate at track 4 do?", c: `Now you send a copy. What does ${C("only_once")} say?` },
            opts: [{ e: "It opens: the code is right", c: "True: the tag is right" }, { e: "It stays shut: 27 is on the list", c: "False: 27 is in used" }], a: 1,
            why: { e: "The code says that the ticket is real, and the list says that it has been used. You need both answers.", c: "The HMAC says that the voucher is real, and the set says that it has been used. You need both answers." },
          });
        }
      }
      const totals = L.map(l => l.total), t = `${totals.slice(0, 3).join(", ")} and ${totals[3]}`;
      add(null, s, {
        own: `You've driven ${t} rounds. Your code fits your text, and that's enough for track 2. But it was made without the secret word, so tracks 3 and 4 stay shut.`,
        again: `You've driven ${t} rounds. The text is true, and the code fits it. But it was made without the secret word, so tracks 3 and 4 don't believe you.`,
        old: `You've driven ${t} rounds. The code from the till belongs to number 27 and 1 round, and to no other text. Only track 1 doesn't look at it.`,
        real: many ? `You've driven ${t} rounds. Nothing was changed, so the code is right on every copy. Only track 4 remembers that number 27 was used.` : `You've driven ${t} rounds, just what you've paid for. A ticket that nobody has changed gets through everywhere.`,
      }[what], {
        own: `You've got ${t} rounds. Your ${C("tag")} fits your body, and that's enough for ${C("plain_hash")}. But it was made without the ${C("KEY")}, so the last two say no.`,
        again: `You've got ${t} rounds. The body is true, and the ${C("tag")} fits it. But it was made without the ${C("KEY")}, so the last two say no.`,
        old: `You've got ${t} rounds. The ${C("tag")} from the shop belongs to ${C(REAL)} and to no other body. Only ${C("no_check")} doesn't look at it.`,
        real: many ? `You've got ${t} rounds. Nothing was changed, so the ${C("tag")} is right every time. Only ${C("only_once")} remembers that 27 was used.` : `You've got ${t} rounds, just what you've paid for. A voucher that nobody has changed gets through everywhere.`,
      }[what]);
      return [totals, [plain, keyed], [sha(REAL), mac(REAL)]];
    },

    draw(s, { inp, code, i, end }) {
      const { id, rounds, times } = inp, own = inp.code === "own", d = code ? four : digits, NAMES = code ? ["no_check", "plain_hash", "with_key", "only_once"] : ["only reads", "the code", "+ secret", "+ list"], nodes = [], edges = [];
      s.lanes.forEach((L, j) => {
        const y = 28 + j * 65, cur = s.cur === j && !end, there = L.at === 2, gate = j > 0, GX = 177, FX = 290, tag = own ? s.lanes[1].right || s.tag : j < 2 ? sha(REAL) : mac(REAL);
        nodes.push({ k: "t" + j, x: 36, y, v: String(j + 1), sub: NAMES[j], box: true, bw: 34, cls: cur ? "on" : L.total !== null ? "seen" : "" });
        if (gate) nodes.push({ k: "g" + j, x: GX, y, v: L.right ? d(L.right) : "?", sub: code ? "right" : "its code", box: true, bw: 60, cls: L.ok === null ? cur ? "on" : "" : L.ok ? "ok" : "bad" });
        if (j === 3) nodes.push({ k: "list", x: GX + 58, y, pw: 34, pic: code ? "memory" : "checklist", v: L.list ? code ? "{27}" : "27" : code ? "set()" : "empty", cls: L.rest ? "bad" : L.list ? "seen" : "" });
        const chain = ["t" + j, gate && "g" + j, j === 3 && "list", "f" + j].filter(Boolean); chain.slice(1).forEach((b, q) => edges.push({ a: chain[q], b, k: "r" + j + q, cls: there ? "seen" : "" }));
        // the kart waits, stands at the gate, or is through. Then it takes the place of the flag
        const kart = { k: "k" + j, y, pic: code ? "file" : "car", pw: 40 };
        if (there) nodes.push({ ...kart, x: FX, v: num(L.total, "round"), cls: cur ? "on" : "seen" }, { k: "f" + j, x: FX, y, v: "", hide: true, pic: "flag", pw: 40 });
        else nodes.push({ k: "f" + j, x: FX, y, pic: code ? "game" : "flag", pw: 40, v: L.total === null ? " " : "0 rounds" }, { ...kart, x: L.at ? 121 : 91, v: gate && s.knows && (j < s.cur + 1 || own) ? d(tag) : " ", cls: cur ? "on" : "" });
        if (L.rest) nodes.push({ ...kart, k: "rest", x: 120, v: L.rest === 1 ? "copy" : L.rest + " copies" });
      });
      const real = [[1, REAL, PAID]].concat(bodyOf(id, rounds) === REAL ? [] : [[rounds, bodyOf(id, rounds), id]]);
      return [
        { t: "cells", cap: code ? "What you send. The shop's voucher: id 27, rounds 1" : "Your ticket. From the till: number 27, 1 round", can: code ? "Press a part of the request" : "Press a part of the ticket", items: [
          { k: "id", v: String(id), sub: code ? "id" : "number", tap: "id", lbl: `${code ? "id" : "Number"} ${id}. Press to change it to ${id === PAID ? FALSE : PAID}` },
          { k: "rounds", v: String(rounds), sub: code || rounds > 1 ? "rounds" : "round", tap: "rounds", lbl: `${num(rounds, "round")}. Press to change it to ${rounds === 1 ? 10 : 1}` },
          { k: "code", v: s.knows ? d(s.tag) : "?", sub: code ? own ? "your tag" : "shop's tag" : own ? "your code" : "till's code", tap: "code", lbl: code ? `The tag, ${own ? "calculated by you" : "from the shop"}. Press to change it` : `The code, ${own ? "from your own machine" : "from the till"}. Press to change it` },
          { k: "times", v: often(times), sub: code ? "sent" : "shown", tap: "times", lbl: `${code ? "Sent" : "Shown"} ${often(times)}. Press to change it to ${often(times === 1 ? 10 : 1)}` },
        ] },
        { t: "graph", cap: code ? "Four servers, four ways to check" : "Four tracks, four ways to check", w: 326, h: 260, nodes, edges },
        { t: "table", more: true, cap: code ? "What comes out of the functions (4 of 64 letters)" : "What comes out of the machine", cols: code ? ["id, rounds", "sha256", "HMAC"] : ["text on the ticket", "without the word", "with the word"], rows: real.map(([r, b, n]) => ({ k: b, cells: [code ? `${n}, ${r}` : `${n}, ${num(r, "round")}`, s.knows ? d(sha(b)) : "?", s.knows > 1 ? d(mac(b)) : "?"] })) },
      ];
    },

    tap: (key, s, inp) => ({ inp: { ...inp, [key]: { id: inp.id === PAID ? FALSE : PAID, rounds: inp.rounds === 1 ? 10 : 1, code: inp.code === "own" ? "till" : "own", times: inp.times === 1 ? 10 : 1 }[key] } }),

    goals: [
      { n: { e: "Drive 10 rounds at track 3, although you've paid for 1", c: "Get 10 rounds from <code>with_key</code>, although you've paid for 1" }, ok: x => x.end && x.result[0][2] >= 10, by: { inp: { id: PAID, rounds: 1, code: "till", times: 10 } } },
      { n: { e: "Make a ticket that tells only the truth, but that track 3 doesn't believe", c: "Send a body that tells only the truth, but that <code>with_key</code> doesn't accept" }, ok: x => x.end && x.inp.id === PAID && x.inp.rounds === 1 && !x.result[0][2], by: { inp: { id: PAID, rounds: 1, code: "own", times: 1 } } },
      { n: { e: "Get through at all four tracks, but nowhere drive more than you've paid for", c: "Get a yes from all four, but nowhere more rounds than you've paid for" }, ok: x => x.end && x.result[0].every(v => v === 1), by: { inp: { id: PAID, rounds: 1, code: "till", times: 1 } } },
    ],
    think: ["Ask of every check: <b>what does somebody have to know to get past it?</b> For a plain hash that travels with the message, nothing at all. So it finds accidents, but it doesn't stop anybody who wants to cheat. For an HMAC, they need the key.", "A right code shows that somebody with the key made this message. It doesn't show when. So put a number or the time into the message itself, where the code protects it, and remember what you've already had.", "Check first, then read. Calculate the code over exactly the bytes that have arrived, before your program believes anything in them.", "Choose by the question. Is the file broken? A hash. Does it come from somebody who shares my key? An HMAC. Should everybody be able to check it? A digital signature. Should nobody else read it? Encryption."],
    life: ["You pay in a web shop, and the payment service sends the shop a message: \"paid\". Anybody could send that. An HMAC shows that it's real, and the number of the payment makes sure that it counts only once.", "Early garage door openers sent the same signal every time. Whoever had recorded it could play it again and open the door. Newer ones send another code each time.", "Some concert tickets on a phone show a pattern that keeps changing. So a photo of it is soon worth nothing."],
    map: [["The text on the ticket", "<code>body</code>"], ["The code on the ticket", "<code>tag</code>"], ["The small machine that anybody can buy", "<code>hashlib.sha256</code>, the same for everybody"], ["The secret word of the till and the gate", "<code>KEY</code>"], ["The machine with the secret word in it", "<code>hmac.new(KEY, body, hashlib.sha256)</code>"], ["The list of used tickets", "<code>used</code>"], ["A gate", "A function that says <code>True</code> or <code>False</code>"], ["A copy of the ticket", "The same request, sent once more"]],
    limit: "A real code is 64 letters and digits long. With only 4 digits, you could try them all, and many texts would share a code. A secret word could be found, too: you have a real ticket, so your machine can try one word after the other until the code fits. That's why a real key isn't a word in the program, but something like 32 random bytes that are kept somewhere else. HMAC also does more than put the key in front of the text: with SHA-256, that alone would leave a gap. And many systems put the time into the text, so that the list can forget old numbers.",
    py: ({ id, rounds, code, times }) => `real, body = b'${REAL}', b'${bodyOf(id, rounds)}'
def plain(data): return hashlib.sha256(data).hexdigest()
def keyed(data): return hmac.new(KEY, data, hashlib.sha256).hexdigest()
tags = ${code === "own" ? "[plain(body)] * 4" : "[plain(real), plain(real), keyed(real), keyed(real)]"}
checks = no_check, plain_hash, with_key, only_once
RESULT = [[play(c, body, t, ${times}) for c, t in zip(checks, tags)],
          [plain(body), keyed(body)], [plain(real), keyed(real)]]`,
  });
})();
// ==== sec.publickey ====
// A letter to Kim goes through a slot that everybody can use, so it's secret but could be from anybody: only a torn strip behind your own window shows that it's yours, and a copied key helps only with the wagon that it belongs to.
(() => {
  const C = t => `<code>${t}</code>`, two = (e, c) => ({ e, c: c === undefined ? e : c }), FALSE = 175, SAME = [354, 355, 709];   // SAME: these three don't change when they are encrypted with such tiny keys

  // SHA-256 for short texts: the same numbers as hashlib
  const K = [], H0 = []; for (let n = 2; K.length < 64; n++) { let i = 2; while (i * i <= n && n % i) i++; if (i * i <= n) continue; const f = x => (x % 1) * 4294967296 | 0; if (H0.length < 8) H0.push(f(Math.sqrt(n))); K.push(f(Math.cbrt(n))); }
  const rot = (x, n) => x >>> n | x << 32 - n;
  const sha = t => {
    const w = Array(64).fill(0); [...t].forEach((x, i) => w[i >> 2] |= x.charCodeAt(0) << 24 - i % 4 * 8); w[t.length >> 2] |= 128 << 24 - t.length % 4 * 8; w[15] = t.length * 8;
    for (let i = 16; i < 64; i++) w[i] = w[i - 16] + (rot(w[i - 15], 7) ^ rot(w[i - 15], 18) ^ w[i - 15] >>> 3) + w[i - 7] + (rot(w[i - 2], 17) ^ rot(w[i - 2], 19) ^ w[i - 2] >>> 10) | 0;
    let [a, b, c, d, e, f, g, z] = H0; for (let i = 0; i < 64; i++) { const x = z + (rot(e, 6) ^ rot(e, 11) ^ rot(e, 25)) + (e & f ^ ~e & g) + K[i] + w[i] | 0, y = (rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + (a & b ^ a & c ^ b & c) | 0; z = g; g = f; f = e; e = d + x | 0; d = c; c = b; b = a; a = x + y | 0; }
    return [a, b, c, d, e, f, g, z].map((x, i) => (x + H0[i] >>> 0).toString(16).padStart(8, "0")).join("");
  };
  // RSA with tiny numbers: a key pair is n, the public power 17 and the private power d
  const E = 17, power = (m, e, n) => { let r = 1; for (m %= n; e; e = e >> 1) { if (e & 1) r = r * m % n; m = m * m % n; } return r; };
  const pair = (p, q) => { const phi = (p - 1) * (q - 1); let d = 1; while (d * E % phi !== 1) d++; return { n: p * q, d }; }, MY = pair(67, 83), KIM = pair(59, 71);
  const digest = (t, k) => [...sha(String(t))].reduce((r, c) => (r * 16 + parseInt(c, 16)) % k.n, 0);
  const encrypt = (k, m) => power(m, E, k.n), decrypt = (k, c) => power(c, k.d, k.n), sign = (k, t) => power(digest(t, k), k.d, k.n), turned = (k, s) => power(s, E, k.n), verify = (k, t, s) => turned(k, s) === digest(t, k);

  const TOP = R`my_public, my_private = pair(67, 83)   # toy RSA, tiny primes
kim_public, kim_private = pair(59, 71)

def encrypt(public, number):           # everybody can do this
    n, e = public
    return pow(number, e, n)

def decrypt(private, encrypted):       # only the owner can
    n, d = private
    return pow(encrypted, d, n)

def sign(private, text):               # only the owner can
    n, d = private
    return pow(digest(text) % n, d, n)   # digest: SHA-256

def verify(public, text, signature):   # everybody can do this
    n, e = public
    return pow(signature, e, n) == digest(text) % n

def letters(number, fake):`.split("\n");
  // what you, Ben and Kim do, line by line: it depends on where the letter goes, and on the key that Ben has
  const where = ({ slot }) => slot === "none" ? "window" : slot;
  // a letter behind the window isn't in a slot: the two controls follow each other
  const tidy = (inp, k) => { const { slot, win } = inp; if (k === "win") inp.slot = win === "letter" ? "none" : slot === "none" ? "kim" : slot; else if (k === "slot") inp.win = slot === "none" ? "letter" : win === "letter" ? "empty" : win; return inp; };
  const plan = inp => {
    const { win, key } = inp, to = where(inp), swap = to === "window" && key === "you", signed = win !== "empty" || key === "you", L = [], put = (id, t, who) => L.push([id, "    " + (who ? t.padEnd(48) + "# " + who : t)]);
    put("sent", to === "window" ? "sent = number" : `sent = encrypt(${to === "kim" ? "kim" : "my"}_public, number)`, "you");
    if (win !== "empty") put("sign", "signature = sign(my_private, sent)", "you");
    put("seen", key === "none" || to === "window" ? "ben_sees = sent" : `ben_sees = decrypt(${key === "you" ? "my" : "kim"}_private, sent)`, "Ben");
    put("trick", swap ? "sent = fake" : "trick = encrypt(kim_public, fake)", "Ben");
    if (key === "you") put("forge", `signature = sign(my_private, ${swap ? "sent" : "trick"})`, "Ben");
    put("first", to === "window" ? "first = sent" : "first = decrypt(kim_private, sent)", "Kim");
    if (!swap) put("second", "second = decrypt(kim_private, trick)", "Kim");
    if (signed) put("fit1", "first_ok = verify(my_public, sent, signature)", "Kim");
    if (signed && !swap) put("fit2", "second_ok = verify(my_public, trick, signature)", "Kim");
    put("end", "return " + ["ben_sees", "first", !swap && "second", signed && "first_ok", signed && !swap && "second_ok"].filter(Boolean).join(", "));
    return L;
  };
  const line = t => TOP.findIndex(l => l.includes(t)) + 1, body = t => [line(t) + 1, line(t) + 2], ENCRYPT = body("def encrypt"), DECRYPT = body("def decrypt"), SIGN = body("def sign"), VERIFY = body("def verify");

  PLAY({
    id: "sec.publickey",
    name: { e: "You wrote Kim one letter. Why are there two?", c: "Encrypt or sign: which of the four keys do you take?" },
    story: { e: "You live in a circus. Only Kim should learn which number opens the box with Ben's present. And Ben, the clown, loves tricks.", c: "You have a key pair, and so has Kim. Ben sees everything that you send, and he can send numbers, too." },
    task: { e: "Follow your letter to Kim. Then find a way to show Kim that it's from you.", c: "Follow your number to Kim. Then find a way to show Kim that it's from you." },
    press: { e: "Press a door to send the letter there, your window to hang something up, or Ben to give him a copy of a key.", c: "Press a door to encrypt with that pair, your window to sign, or Ben to give him a private key." },
    watch: { e: "Ask at every step: could somebody without a key do this, too?", c: "Ask at every step: is a public key enough for this, or does it take a private one?" },
    got: inp => {
      const { win, key } = inp, to = where(inp);
      return key === "you" ? { e: "Whoever has a copy of your key can speak for you, and nobody notices. But they can't read what was pushed through Kim's slot: for that, they'd need Kim's key.", c: "Whoever has a copy of <code>my_private</code> can sign for you, and nobody notices. But they can't read what was encrypted with <code>kim_public</code>: for that, they'd need <code>kim_private</code>." }
        : key === "kim" ? { e: "Whoever has a copy of Kim's key can read everything that was pushed through Kim's slot. But they can't hang anything behind your window: for that, they'd need your key.", c: "Whoever has a copy of <code>kim_private</code> can read everything that was encrypted for Kim. But they can't sign for you: for that, they'd need <code>my_private</code>." }
        : to === "own" ? { e: "Your own slot is safe, but for the wrong person: only you can take the letter out. What only Kim should read has to go through Kim's slot.", c: "Encrypted with your own public key, the number is safe, but only you can decrypt it. What only Kim should read has to be encrypted with <code>kim_public</code>." }
        : to === "window" ? { e: "Behind your window, everybody can read the letter, and everybody can see that it's from you. That's just right for a notice, but not for a secret.", c: "A number that is only signed can be read by everybody, and everybody can check that it's from you. That's just right for a notice, but not for a secret." }
        : win === "strip" ? { e: "Two jobs, two keys. Through Kim's slot, the letter is secret, because only Kim has the key to it. Behind your window, the strip shows who wrote it, because only you have the key.", c: "Two jobs, two key pairs. You encrypt with <code>kim_public</code>, so only Kim can read it. And you sign with <code>my_private</code>, so everybody can check that it's from you." }
        : { e: "Everybody can use the slot in Kim's door. So a letter in there is secret, but it could be from anybody. To show that it's from you, you have to do something that only your key can do.", c: "Everybody can encrypt with <code>kim_public</code>. So the number is secret, but it could be from anybody. To show that it's from you, you have to do something that only <code>my_private</code> can do." };
    },
    quiz: {
      q: { e: "Now Kim answers. Only you should be able to read the letter, and something in a window should prove that it's from Kim. Which slot and which window?", c: "Now Kim answers. Only you should be able to read it, and you want to be sure that it's from Kim. Which keys does Kim take?" },
      opts: [{ e: "Kim's slot and your window", c: "Encrypt with kim_public, sign with my_private" }, { e: "Your slot and your window", c: "Encrypt with my_public, sign with my_private" }, { e: "Your slot and Kim's window", c: "Encrypt with my_public, sign with kim_private" }], a: 2,
      why: { e: "The letter goes through the slot of the one who should read it. The proof hangs behind the window of the one who writes. For the answer, the two have changed places.", c: "You encrypt with the public key of the one who should read it. You sign with the private key of the one who writes. For the answer, the two have changed places." },
    },
    start: { slot: "kim", win: "empty", key: "none", number: 482 },
    inputs: [
      { k: "slot", n: { e: "The letter goes through the slot of", c: "Encrypted with" }, t: "pick", opts: [["kim", { e: "Kim's door", c: "kim_public" }], ["own", { e: "your own door", c: "my_public" }], ["none", { e: "no door", c: "no key" }]] },
      { k: "win", n: { e: "Behind your window hangs", c: "Signed with my_private" }, t: "pick", opts: [["empty", { e: "nothing", c: "no" }], ["letter", { e: "the whole letter", c: "yes, the number itself" }], ["strip", { e: "a strip of the letter", c: "yes, the encrypted number" }]] },
      { k: "key", n: { e: "Ben has a copy of", c: "Ben has a copy of" }, t: "pick", opts: [["none", { e: "no key", c: "no private key" }], ["kim", { e: "Kim's key", c: "kim_private" }], ["you", { e: "your key", c: "my_private" }]] },
      { k: "number", n: { e: "The number in your letter", c: "number" }, t: "num", min: 100, max: 999, step: 1 },
    ],
    fix: tidy,
    check: ({ number }) => !Number.isInteger(number) || number < 100 || number > 999 ? "Choose a whole number from 100 to 999." : SAME.includes(number) ? `Choose another number: ${number} doesn't work with the tiny keys of this example.` : "",
    tries: [
      { n: { e: "Hang the whole letter behind your window", c: "Only sign it" }, inp: { slot: "none", win: "letter", key: "none", number: 482 } },
      { n: { e: "Through your own slot, to be safe", c: "Encrypt it with your own key" }, inp: { slot: "own", win: "empty", key: "none", number: 482 } },
      { n: { e: "Ben has a copy of your key", c: "Ben has a copy of my_private" }, inp: { slot: "kim", win: "empty", key: "you", number: 482 } },
    ],
    random: r => { const pick = L => L[Math.floor(r() * L.length)]; let number = 100 + Math.floor(r() * 900); while (SAME.includes(number)) number++; return tidy({ slot: r() < .8 ? "kim" : "own", win: pick(["empty", "letter", "strip", "strip"]), key: pick(["none", "kim", "you"]), number }, "win"); },
    hint: { e: "Press a door, your window or Ben, or choose here. On the last step, you see at once what comes out.", c: "Press a door, your window or Ben, or choose here. On the last step, you see at once what comes out." },
    code: inp => TOP.concat(plan(inp).map(x => x[1])).join("\n"),

    run(inp, add) {
      const { win, key, number: N } = inp, to = where(inp), F = N === FALSE ? FALSE + 1 : FALSE, swap = to === "window" && key === "you", P = plan(inp), at = (id, ...more) => { const i = P.findIndex(x => x[0] === id); return [TOP.length + i + 1, ...more]; };
      const sent = to === "window" ? N : encrypt(to === "kim" ? KIM : MY, N), mine = win === "empty" ? null : sign(MY, sent), seen = key === "none" || to === "window" ? sent : decrypt(key === "you" ? MY : KIM, sent), trick = swap ? F : encrypt(KIM, F), sig = key === "you" ? sign(MY, trick) : mine;
      const first = swap ? F : to === "window" ? sent : decrypt(KIM, sent), second = swap ? null : decrypt(KIM, trick), fit1 = sig === null ? null : verify(MY, swap ? F : sent, sig), fit2 = sig === null || swap ? null : verify(MY, trick, sig);
      const s = { on: "", you: null, ben: null, kim: null, mine: null, bens: null, strip: null, open: false, held: null, fit: null, secret: null, sure: null, sent, trick, sig: mine, F };
      const all = () => Object.assign(s, { you: 34, ben: 160, kim: 286, on: "" }), alone = (who, x) => Object.assign(s, { you: null, ben: null, kim: null, on: "", [who]: x });

      // the two things that anybody can do, and the two that take the key
      all(); s.on = "doors";
      add(null, s, "You live in a wagon, and so does Kim. Each door has a slot: anybody can push something in, without a key. To take it out, you have to open the door, and only the owner should have the key to it.",
        `You have a key pair, and so has Kim. With the public key, everybody can ${C("encrypt")} a number. Only the private key of the same pair can ${C("decrypt")} it, and the owner should keep that one secret.`);
      s.on = "windows";
      add(null, s, "Each wagon also has a window. Everybody can read what hangs there, without a key. But to hang something behind the glass, you have to open the door with the key.",
        `With RSA, the same pair can do a second job. Only the private key can ${C("sign")} something. With the public key, everybody can ${C("verify")} the signature, so everybody can see if it fits.`);

      // you
      alone("you", to === "kim" ? 268 : 108); s.mine = to; s.on = to;
      add(at("sent", ...(to === "window" ? [] : ENCRYPT)), s, `The box with Ben's present opens with ${N}. You type that on a sheet for Kim, with your name under it${win === "strip" ? ", and tear a strip off the top. " : to === "own" ? ". " : ", and "}${{ kim: win === "strip" ? "Then you push the letter through the slot in Kim's door, without a key." : "push it through the slot in Kim's door. You don't need a key for that.", window: "hang it behind your own window. For that, you need your key.", own: "To keep the letter safe, you push it through the slot in your own door." }[to]}`,
        `You want to tell Kim the number ${N}. ${{ kim: `You take Kim's public key, which everybody has. ${C(`encrypt(kim_public, ${N})`)} gives ${sent}, and that's what you send.`, window: "You don't encrypt it, so it travels in the open.", own: `To keep it safe, you take your own public key. ${C(`encrypt(my_public, ${N})`)} gives ${sent}, and that's what you send.` }[to]}`);
      if (win === "strip") {
        alone("you", 108); s.strip = "mine"; s.on = "window";
        add(at("sign", ...SIGN), s, "Now you hang the strip behind your own window. For that, you need your key. Everybody can see the torn edge, but it doesn't say what's in the letter.",
          `You also sign what you send: ${C(`sign(my_private, ${sent})`)} gives ${mine}. Everybody may see this signature. It doesn't say which number is hidden in ${sent}.`);
      } else if (to === "window") {
        s.strip = "mine";
        add(at("sign", ...SIGN), s, "Your name under the letter isn't what counts, because everybody can type it. What counts is the place: only somebody with your key can hang something behind this glass.",
          `But you sign it: ${C(`sign(my_private, ${N})`)} gives ${mine}. You send this signature along. Only somebody with ${C("my_private")} can calculate it.`);
      }

      // Ben tries to read it
      alone("ben", { kim: 262, window: 40, own: 108 }[to]); s.on = to === "window" ? "" : to; s.secret = seen === N ? "read" : "safe";
      add(at("seen", ...(key === "none" || to === "window" ? [] : DECRYPT)), s, {
        kim: { none: "Ben is curious. But the letter lies behind Kim's door, and he doesn't have the key. You don't have it either, so not even you could get your letter back now.",
          you: "Ben has a copy of your key. He tries it on Kim's door, but your key only opens your own wagon. So he can't read the letter.",
          kim: `Ben has a copy of Kim's key. He opens the door, reads ${N}, and puts the letter back. Nobody notices it.` }[key],
        window: `Ben walks past your window and reads ${N}. ${key === "you" ? "He doesn't even need his copy of your key for that, because everybody can see what hangs there." : "He doesn't need a key for that. The glass keeps his hands off the letter, but not his eyes."}`,
        own: { none: "Ben can't read the letter, because it lies behind your door, and he doesn't have the key. But there's a problem: Kim doesn't have it either.",
          you: `Ben has a copy of your key. He opens your door, reads ${N}, and puts the letter back.`,
          kim: "Ben has a copy of Kim's key, but the letter lies behind your door, so he can't read it. There's a problem, though: Kim can't read it either." }[key],
      }[to], {
        kim: { none: `Ben sees ${sent} on its way. He has ${C("kim_public")}, like everybody, but that key can't undo what it has encrypted. Only ${C("kim_private")} can turn ${sent} back, so not even you can do it.`,
          you: `Ben has a copy of ${C("my_private")}. But ${sent} was encrypted for Kim, so he only gets nonsense: ${C(`decrypt(my_private, ${sent})`)} gives ${seen}.`,
          kim: `Ben has a copy of ${C("kim_private")}. So ${C(`decrypt(kim_private, ${sent})`)} gives him ${N}, just as it does for Kim. Nobody notices it.` }[key],
        window: `Ben sees ${N} on its way. ${key === "you" ? `He doesn't even need his copy of ${C("my_private")} for that, because a signature hides nothing.` : "A signature hides nothing: with it, Kim notices every change, but everybody can still read the number."}`,
        own: { none: `Ben sees ${sent}, but only ${C("my_private")} can turn it back, and he doesn't have that. But there's a problem: Kim doesn't have it either.`,
          you: `Ben has a copy of ${C("my_private")}. So ${C(`decrypt(my_private, ${sent})`)} gives him ${N}.`,
          kim: `Ben has a copy of ${C("kim_private")}. But ${sent} was encrypted with your key, so he gets ${seen}. There's a problem, though: Kim gets the same nonsense.` }[key],
      }[to], to === "window" ? {
        q: { e: "The letter hangs behind your window. Does Ben need a key to read it?", c: "The number is signed. Does Ben need a key to read it?" },
        opts: [{ e: "Yes: it hangs behind your locked door", c: "Yes: only you have my_private" }, { e: "No: everybody can see it", c: "No: it travels in the open" }], a: 1,
        why: { e: "The key decides who can hang something there. It doesn't decide who can look at it.", c: "The private key decides who can sign. It doesn't decide who can read. Signing and hiding are two different jobs." },
      } : to === "own" ? {
        q: { e: "Your letter lies behind your own door. Can Kim read it?", c: "Your number is encrypted with your own public key. Can Kim read it?" },
        opts: [{ e: "Yes: it's written to Kim", c: "Yes: it's meant for Kim" }, { e: "No: Kim doesn't have your key", c: "No: Kim doesn't have my_private" }, { e: "Yes: Kim has a key, too", c: "Yes: Kim has a private key, too" }], a: 1,
        why: { e: "Each key opens one door. Yours is the only one that opens your wagon, and you don't want to give it away.", c: "Only the private key of the same pair turns it back. That's yours, and you never give it away." },
      } : key === "you" ? {
        q: { e: "Ben has a copy of your key. Can he read your letter to Kim?", c: `Ben has a copy of ${C("my_private")}. Can he read what you've sent to Kim?` },
        opts: [{ e: "Yes: it's your letter and your key", c: "Yes: you have sent it" }, { e: "No: it lies behind Kim's door", c: "No: it's encrypted with kim_public" }], a: 1,
        why: { e: "It doesn't matter who wrote the letter. What counts is the door that it lies behind, and that one opens only with Kim's key.", c: "It doesn't matter who has sent it. What counts is the key that encrypted it. Only the private key of that pair can decrypt it." },
      } : key === "kim" ? {
        q: { e: "Ben has a copy of Kim's key. What can he do with it?", c: `Ben has a copy of ${C("kim_private")}. What can he do with it?` },
        opts: [{ e: "Read what is written to Kim", c: "Read what was encrypted for Kim" }, { e: "Hang letters behind your window", c: "Sign in your name" }, { e: "Read everything in both wagons", c: "Read everything that was encrypted" }], a: 0,
        why: { e: "Kim's key opens Kim's door, and no other one. Your window belongs to your wagon.", c: "A private key works only for its own pair. To sign in your name, he'd need yours." },
      } : win === "strip" ? {
        q: { e: "Why does the strip hang behind your window? You could have put it into Kim's wagon, too.", c: `Why do you sign with ${C("my_private")}, and not with ${C("kim_public")}?` },
        opts: [{ e: "Nobody but you can hang something there", c: "Nobody but you has this key" }, { e: "So that Ben can't see it", c: "So that Ben can't see the signature" }, { e: "So that Kim finds it faster", c: "It's faster with your own key" }], a: 0,
        why: { e: "Ben can push a strip through Kim's slot, too. A sign is only good as a proof if nobody else can make it.", c: "Ben has Kim's public key, too. A signature is only good as a proof if nobody else can make it." },
      } : undefined);

      // Ben plays a trick
      if (swap) {
        s.mine = null; s.bens = "window"; s.strip = "ben"; s.sig = sig; s.on = "window";
        add([...at("trick"), ...at("forge", ...SIGN)], s, `Then Ben opens your door with the copy, and takes your letter out of the window. He hangs another one there: ${F}, with your name under it.`,
          `Then Ben sends ${F} instead of your number. With the copy of ${C("my_private")} he signs it for you: ${C(`sign(my_private, ${F})`)} gives ${sig}.`, {
            q: { e: "Ben has a copy of your key. What can he do with your window?", c: `Ben has a copy of ${C("my_private")}. What can he do with it?` },
            opts: [{ e: "Hang there whatever he likes", c: "Sign whatever he likes in your name" }, { e: "Nothing: your name protects the letter", c: "Nothing: the signature protects you" }], a: 0,
            why: { e: "The key is all it takes. The window can't know whose hand turns it.", c: "The private key is all it takes. The calculation can't know who does it." },
          });
      } else {
        s.bens = "kim"; s.on = "kim"; s.ben = 262; const locked = win !== "empty" && key !== "you", torn = win === "strip" || key === "you";
        add(at("trick", ...ENCRYPT), s, `Now Ben plays a trick. He types ${F} on a sheet, with your name under it, ${torn ? "tears a strip off the top, and pushes the letter" : "and pushes it"} through Kim's slot.${locked ? " But he can't hang anything behind your window, because he doesn't have your key." : key === "you" ? "" : " He doesn't need a key for that, just like you."}`,
          `Now Ben plays a trick. He encrypts another number for Kim, ${C(`encrypt(kim_public, ${F})`)}, and sends ${trick} with your name next to it.${locked ? ` But he can't sign it for you, because he doesn't have ${C("my_private")}.` : key === "you" ? "" : " Everybody has this key, so everybody can do that."}`,
          key === "you" ? undefined : key === "kim" && win !== "empty" && to !== "kim" ? {
            q: { e: win === "letter" ? "Ben has a copy of Kim's key. Can he put another letter behind your window with it?" : "Ben has a copy of Kim's key. Can he hang a strip of his own behind your window with it?", c: `Ben has a copy of ${C("kim_private")}. Can he sign a number of his own in your name with it?` },
            opts: [{ e: "Yes: he has a real key now", c: "Yes: it's a real private key" }, { e: "No: for that, he needs your key", c: "No: for that, he needs my_private" }], a: 1,
            why: { e: "Kim's key opens Kim's door. What hangs behind your window is still safe.", c: `A signature made with ${C("kim_private")} doesn't fit ${C("my_public")}. Yours are still safe.` },
          } : key === "kim" ? undefined : {
            q: { e: "Can Ben push a letter into Kim's wagon, too, with your name under it?", c: "Can Ben send Kim an encrypted number, too, with your name next to it?" },
            opts: [{ e: "No: he doesn't have Kim's key", c: "No: he doesn't have kim_private" }, { e: "Yes: everybody can use the slot", c: "Yes: everybody has kim_public" }, { e: "No: your name shows who it's from", c: "No: your name shows who it's from" }], a: 1,
            why: { e: "The slot works without a key. That's good for you, and just as good for Ben. And everybody can type a name.", c: "You don't need a secret to encrypt. That's good for you, and just as good for Ben. And everybody can type a name." },
          });
        if (key === "you") {
          const had = s.strip; alone("ben", 108); s.strip = "ben"; s.sig = sig; s.on = "window";
          add(at("forge", ...SIGN), s, `With his copy of your key, he opens your door and hangs his strip behind your window${had ? ", in the place of yours" : ""}. Its torn edge fits only his letter.`,
            `With the copy of ${C("my_private")} he also signs it for you: ${C(`sign(my_private, ${trick})`)} gives ${sig}.${had ? " He sends this signature instead of yours." : ""}`);
        }
      }

      // Kim comes home
      if (swap) {
        alone("kim", 108); s.on = "window";
        add(at("first"), s, `Kim comes home and walks past your window. There hangs a letter: ${F}, with your name under it.`, `Kim gets ${F}, with your name and a signature. There's nothing to decrypt, because it was sent in the open.`);
      } else {
        alone("kim", 262); s.open = true; s.on = "kim";
        add([...at("first", ...(to === "window" ? [] : DECRYPT)), ...at("second", ...DECRYPT)], s, {
          kim: `Kim comes home, opens the door with the key and finds two letters: ${N} and ${F}. Both have your name under them.`,
          window: `Kim comes home and finds a letter behind the door: ${F}, with your name under it. But behind your window hangs another one: ${N}.`,
          own: `Kim comes home and finds a letter: ${F}, with your name under it. Yours isn't there: it lies in your own wagon.`,
        }[to], {
          kim: `Kim decrypts both with ${C("kim_private")}: ${sent} gives ${first}, and ${trick} gives ${second}. Your name stands next to both.`,
          window: `Kim gets ${N} in the open, and ${trick}. With ${C("kim_private")}, that gives ${second}. Your name stands next to both.`,
          own: `Kim decrypts ${trick} and gets ${second}. But ${C(`decrypt(kim_private, ${sent})`)} gives ${first}, and that's nonsense: it was encrypted for you, not for Kim.`,
        }[to]);
      }

      // Kim wants to know who wrote it
      const sum = x => `${C("my_public")} turns ${sig} into ${turned(MY, sig)}, and ${C(`digest(${x}) % n`)} is ${digest(x, MY)}`, sure = (v, m, e, c, l, ask) => { s.sure = v; Object.assign(s, m); add(l, s, e, c, ask); };
      alone("kim", 108);
      if (swap) sure("wrong", { fit: true, held: null, on: "window" }, "Kim thinks that only you can hang something there, and believes it. But the copy opens the door just as well as your own key, and nobody can see the difference.", `${sum(F)}, too. So it fits, and Kim believes ${F}. A signature shows which key was used. It can't show who used it.`, at("fit1", ...VERIFY));
      else if (to === "window") sure("yes", { fit: true, on: "window" }, `Only you can hang something behind your window. So Kim believes ${N}, and not the letter from the slot.`, `${sum(N)}, too. Only ${C("my_private")} can do that, so Kim believes ${N}. The signature doesn't fit ${trick}.`, [...at("fit1", ...VERIFY), ...at("fit2", ...VERIFY)]);
      else if (sig === null) sure(to === "own" ? "none" : "no", { on: "window" }, to === "own" ? `Kim looks at your window, because only you can hang something there. It's empty, so Kim can't know who wrote ${F}. And the right number never arrives.` : "Kim looks at your window, because only you can hang something there. It's empty. And your name under a letter proves nothing: everybody can type it.",
        to === "own" ? `Kim looks for a signature, because only you can make one. There is none, so Kim can't know who sent ${F}. And the right number never arrives.` : "Kim looks for a signature, because only you can make one. There is none. And your name next to a number proves nothing: everybody can type it.", null, to === "own" ? undefined : {
          q: { e: `One letter says ${N}, the other one ${F}. How does Kim find out which one is from you?`, c: `One number is ${N}, the other one ${F}. How does Kim find out which one is from you?` },
          opts: [{ e: "By the name under it", c: "By the name next to it" }, { e: "Kim can't find out", c: "Kim can't find out" }, { e: "It's the one that came first", c: "It's the one that came first" }], a: 1,
          why: { e: "Both came through the same slot, and both have your name under them. Nothing about them shows who pushed them in.", c: `Both were encrypted with ${C("kim_public")}, and both have your name next to them. Nothing about them shows who did it.` },
        });
      else if (to === "own") sure(fit2 ? "wrong" : "none", { held: "bens", fit: fit2, on: "" }, fit2 ? `Kim holds the letter under the strip behind your window. It fits, so Kim believes ${F}. But it was Ben who hung the strip there, with the copy of your key.` : `Kim holds the letter under the strip behind your window. It doesn't fit, so ${F} isn't from you. But the right number still lies in your wagon.`,
        fit2 ? `${sum(trick)}, too. So it fits, and Kim believes ${F}. But it was Ben who signed it, with the copy of ${C("my_private")}.` : `The signature fits ${sent}, but Kim can't decrypt that. It doesn't fit ${trick}, so ${F} isn't from you. Kim still doesn't know the right number.`, [...at("fit1", ...VERIFY), ...at("fit2", ...VERIFY)]);
      else {
        s.sure = null; Object.assign(s, { held: "mine", fit: fit1 });
        add(at("fit1", ...VERIFY), s, fit1 ? `Kim holds the letter with ${N} under the strip behind your window. The torn edges fit. Only you can hang a strip there, so this letter is from you.` : `Kim holds the letter with ${N} under the strip behind your window. It doesn't fit, although it's really from you. The strip there belongs to the other letter.`,
          fit1 ? `${sum(sent)}, too. So the signature fits. Only ${C("my_private")} can do that, so ${N} is from you.` : `${sum(sent)}. So it doesn't fit, although ${N} is really from you. Ben's signature belongs to the other number.`, fit1 ? key === "kim" ? {
            q: { e: "Ben can read your letter. Can Kim still find out which of the two is from you?", c: "Ben can read your number. Can Kim still find out which of the two is from you?" },
            opts: [{ e: "No: Ben has Kim's key", c: "No: Ben has kim_private" }, { e: "Yes: the strip fits only one of them", c: "Yes: the signature fits only one of them" }], a: 1,
            why: { e: "Reading and proving are two different jobs. Ben's copy opens Kim's door, but not yours, so he couldn't touch your strip.", c: `Reading and proving are two different jobs. With ${C("kim_private")}, Ben can read. To sign in your name, he'd need ${C("my_private")}.` },
          } : undefined : {
            q: { e: "Kim compares both letters with the strip. Which one will Kim believe?", c: "Kim checks the signature for both numbers. Which one will Kim believe?" },
            opts: [{ e: `Yours, with ${N}`, c: `Yours, ${N}` }, { e: `Ben's, with ${F}`, c: `Ben's, ${F}` }, { e: "Neither of them", c: "Neither of them" }], a: 1,
            why: { e: "Ben has hung the strip of his own letter there. Kim can see that somebody used your key, but not who it was.", c: "Ben has signed his own number. Kim can see that somebody used your private key, but not who it was." },
          });
        Object.assign(s, { held: "bens", fit: fit2 }); s.sure = fit2 ? "wrong" : "yes";
        add(at("fit2", ...VERIFY), s, fit2 ? `The letter with ${F} fits, so Kim believes it. The strip shows that somebody opened the door with your key. It can't show whose hand that was.` : `The letter with ${F} doesn't fit, because no two sheets tear in exactly the same way. So it isn't from you.`,
          fit2 ? `${sum(trick)}, too. So Kim believes ${F}. A signature shows which key was used. It can't show who used it.` : `${sum(trick)}. That's another number, so the signature doesn't fit, and ${F} isn't from you.`);
      }

      all(); Object.assign(s, { held: null, on: "", fit: s.fit });
      const T = key === "you" ? to === "kim" ? two("With a copy of your key, Ben can speak for you, and Kim believes him. But he still can't read what you write to Kim. For that, he'd need Kim's key.", `With a copy of ${C("my_private")}, Ben can sign for you, and Kim believes him. But he still can't read what you encrypt for Kim. For that, he'd need ${C("kim_private")}.`) : two("With a copy of your key, Ben can open your wagon. So he can read what lies in it, and he can hang what he likes behind your window.", `With a copy of ${C("my_private")}, Ben can read what was encrypted for you, and he can sign what he likes in your name.`)
        : to === "own" ? two("Only you can take out what lies behind your own door. A letter that Kim should read has to go through the slot in Kim's door.", `Only you can decrypt what was encrypted with ${C("my_public")}. A number that Kim should read has to be encrypted with ${C("kim_public")}.`)
        : to === "window" ? two("Kim knows that the letter is from you. But everybody else can read it, too. A window is good for things that everybody may know.", "Kim knows that the number is from you. But everybody else can read it, too. A signature alone is good for things that everybody may know.")
        : key === "kim" ? win === "strip" ? two("With a copy of Kim's key, Ben can read what is written to Kim. But he can't speak for you. For that, he'd need your key.", `With a copy of ${C("kim_private")}, Ben can read what was encrypted for Kim. But he can't sign for you. For that, he'd need ${C("my_private")}.`) : two("With a copy of Kim's key, Ben can read what is written to Kim. And Kim can't know who wrote the two letters, because everybody can use the slot.", `With a copy of ${C("kim_private")}, Ben can read what was encrypted for Kim. And Kim can't know who sent the two numbers, because everybody has ${C("kim_public")}.`)
        : win === "strip" ? two("Only Kim could read your letter, and Kim knows that it's from you. The slot in Kim's door did the first job, and your window did the second.", `Only Kim could read your number, and Kim knows that it's from you. ${C("kim_public")} did the first job, and ${C("my_private")} did the second.`)
        : two("Only Kim could read your letter. But Kim can't know which one is from you. Everybody can use the slot, so a letter behind Kim's door could be from anybody.", `Only Kim could read your number. But Kim can't know which one is from you. Everybody has ${C("kim_public")}, so an encrypted number could be from anybody.`);
      add(at("end"), s, T.e, T.c);
      return [seen, first, second, fit1, fit2].filter(x => x !== null);
    },

    draw(s, { inp, code, end }) {
      const { key, number: N } = inp, W = [2, 194], S = [], box = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]], text = (k, x, y, v, cls) => S.push({ s: "text", k, x, y, v, cls }), small = (k, x, y, v, cls) => S.push({ s: "dot", k, x, y: y + 9, r: .01, v, cls });
      // a torn edge: its teeth come from the digest, so every letter has its own
      const teeth = x => [...Array(9)].map((_, i) => 1 + parseInt(sha("edge" + x)[i], 16) % 4 * 2), edge = (x, a, y) => teeth(x).map((h, i) => [a + i * 5.5, y + h]);
      const torn = inp.win === "strip" || key === "you", mineEdge = inp.win === "strip", mine = s.sent, bens = s.trick, F = s.F, X = W[0] + (s.mine === "own" ? 8 : 27.5);   // X: the strip moves to the left when your own letter needs the room
      const sheet = (k, a, y, v, e, cls) => { S.push({ s: "poly", k, x: a, y, cls, fill: "var(--card);fill-opacity:1", line: cls ? "" : "var(--mute)", pts: [...(e ? edge(e, a, y) : [[a, y], [a + 44, y]]), [a + 44, y + 29], [a, y + 29]] }); text(k + "t", a + 22, y + 18, String(v), cls); };
      const strip = (a, y, e) => { S.push({ s: "poly", k: "strip", fill: "var(--card);fill-opacity:1", line: "var(--mute)", pts: code ? box(a, y, a + 44, y + 19) : [[a, y], [a + 44, y], ...edge(e, a, y + 11).reverse()] }); if (code) text("sig", a + 22, y + 9.5, String(s.sig)); };
      S.push({ s: "line", k: "ground", a: [0, 145], b: [346, 145] });
      W.forEach((x, w) => {
        const id = w ? "kim" : "own", lit = s.on === "doors" || s.on === id, glass = s.on === "windows" || !w && s.on === "window", open = w && s.kim !== null && s.open && !end;
        for (const q of [30, 120]) S.push({ s: "circle", k: "wh" + w + q, x: x + q, y: 134, r: 10 }, { s: "circle", k: "hub" + w + q, x: x + q, y: 134, r: 3 });
        S.push({ s: "poly", k: "body" + w, fill: "var(--card);fill-opacity:1", pts: box(x, 34, x + 150, 128) });
        for (let q = 0; q < 7; q++) S.push({ s: "poly", k: "roof" + w + q, fill: q % 2 ? "var(--card);fill-opacity:1" : "var(--ac);fill-opacity:.45", pts: [[x - 4 + q * 158 / 7, 36], [x + 10 + q * 130 / 7, 19], [x + 10 + (q + 1) * 130 / 7, 19], [x - 4 + (q + 1) * 158 / 7, 36]] });
        text("name" + w, x + 75, 9, code ? w ? "Kim's key pair" : "your key pair" : w ? "Kim's wagon" : "your wagon");
        S.push({ s: "poly", k: "win" + w, cls: glass ? "on" : "", fill: "var(--acsoft);fill-opacity:1", pts: [[x + 6, 43], ...Array(w ? 1 : 24).fill([x + 93, 43]), [x + 93, 88], [x + 6, 88]], ...(w ? {} : { tap: "win", lbl: code ? "Your signature. Press to change it" : "Your window. Press to change what hangs there" }) });
        S.push({ s: "poly", k: "door" + w, cls: lit ? "on" : "", pts: [[x + 99, 43], ...Array(14).fill([x + 123, 43]), [x + 147, 43], [x + 147, 128], [x + 99, 128]], tap: id, lbl: code ? `Encrypt with ${w ? "kim_public" : "my_public"}` : `Push the letter through the slot in ${w ? "Kim's" : "your own"} door` });
        if (code) { small("lk" + w, x + 123, 115, "encrypt"); if (w || !s.strip && s.mine !== "window") small("sg" + w, x + 49.5, 69, "sign"); }
        S.push({ s: "poly", k: "slot" + w, fill: "var(--ink)", pts: box(x + 109, 69, x + 137, 73) }, { s: "pic", k: "lock" + w, x: x + 123, y: 92, r: 20, pic: open ? "unlock" : "lock" });
      });
      // what hangs behind your window
      if (s.strip && !(s.mine === "window" || s.bens === "window")) strip(X, code ? 52 : 57, s.strip === "mine" ? mine : bens);
      if (s.mine === "window" || s.bens === "window") { const own = s.mine === "window"; sheet(own ? "mine" : "bens", W[0] + (code ? 8 : 28), 50, own ? N : F, null, s.fit && !end ? "on" : ""); if (code && s.sig !== null && s.strip) { S.push({ s: "poly", k: "strip", fill: "var(--card);fill-opacity:1", line: "var(--mute)", pts: box(W[0] + 54, 55, W[0] + 91, 74) }); text("sig", W[0] + 72.5, 64.5, String(s.sig)); } }
      // what lies behind the doors
      const opened = s.open, inside = (k, w, n, v, e) => { if (s.held !== k) sheet(k, W[w] + 3 + 50 * n, 94, v, code ? null : e, ""); };
      if (s.mine === "kim") inside("mine", 1, 0, code && !opened ? mine : N, mineEdge ? mine : null);
      if (s.mine === "own") inside("mine", 0, 1, code ? mine : N, mineEdge ? mine : null);
      if (s.bens === "kim") inside("bens", 1, s.mine === "kim" ? 1 : 0, code && !opened ? bens : F, torn ? bens : null);
      // Kim holds a letter under your strip
      if (s.held) { const own = s.held === "mine", y = code ? 76 : 70; sheet(own ? "mine" : "bens", X, y, code ? own ? mine : bens : own ? N : F, code ? null : own ? mine : bens, s.fit ? "ok" : "bad"); small("fit", X + 22, y + 40, code ? s.fit ? "True" : "False" : s.fit ? "fits" : "doesn't fit", s.fit ? "ok" : "bad"); }
      // the people, and who has which key
      const bensKey = key === "you" ? code ? "my_private" : "your key" : code ? "kim_private" : "Kim's key", who = (k, x, pic, v, more) => { if (x === null) return; S.push({ s: "pic", k, x, y: 170, r: 36, pic, v, ...more }); };
      who("you", s.you, "person", "You"); who("kim", s.kim, "woman", "Kim"); who("ben", s.ben, "man", "Ben", { tap: "ben", lbl: `Ben has ${key === "none" ? code ? "no private key" : "no key" : "a copy of " + bensKey}. Press to change it` });
      const has = (k, x, v) => { if (x !== null) S.push({ s: "pic", k, x, y: 178, r: 20, pic: "key", v }); };
      has("ky", s.you === null ? null : s.you + 32, ""); has("kk", s.kim === null ? null : s.kim + 32, ""); if (key !== "none") has("kb", s.ben === null ? null : s.ben + (code ? 58 : 52), bensKey);
      const A = s.secret === null ? null : s.secret === "safe" && where(inp) === "kim", B = s.sure === null ? null : s.sure === "yes", say = v => v === null ? "?" : v ? "yes" : "no", cl = v => v === null ? "" : v ? "ok" : "bad";
      return [
        { t: "scene", k: "circus", x: [0, 346], y: [0, 212], h: 226, down: true, mw: 520, can: "Press a door, your window or Ben", alt: code ? "Two key pairs, what is encrypted and signed with them, and who has which key" : "Two wagons, each with a window and a slot in the door, the letters in them, and the people in front of them", shapes: S },
        { t: "vars", k: "aims", items: [["only Kim can read it", say(A), cl(A)], ["Kim knows it's from you", say(B), cl(B)]] },
        { t: "table", k: "may", more: true, cap: code ? "Which key it takes, and who has that key" : "Who can do what, right now", cols: code ? ["function", "key", "who"] : ["What", "Who"], rows: [
          { k: "lock", cells: code ? ["encrypt", "kim_public", "everybody"] : ["Push a letter into Kim's wagon", "everybody"] },
          { k: "unlock", cells: code ? ["decrypt", "kim_private", key === "kim" ? "Kim, Ben" : "Kim"] : ["Take it out and read it", key === "kim" ? "Kim, Ben" : "Kim"], cls: key === "kim" ? "bad" : "" },
          { k: "sign", cells: code ? ["sign", "my_private", key === "you" ? "you, Ben" : "you"] : ["Hang a strip behind your window", key === "you" ? "you, Ben" : "you"], cls: key === "you" ? "bad" : "" },
          { k: "fits", cells: code ? ["verify", "my_public", "everybody"] : ["See if a letter fits it", "everybody"] },
        ] },
      ];
    },

    tap: (k, s, inp) => {
      if (k === "ben") inp.key = { none: "kim", kim: "you", you: "none" }[inp.key];
      else if (k === "win") { inp.win = { empty: "letter", letter: "strip", strip: "empty" }[inp.win]; tidy(inp, k); }
      else { inp.slot = k; tidy(inp, "slot"); }
      return { inp };
    },

    goals: [
      { n: { e: "Only Kim can read your letter, and Kim knows that it's from you", c: "Only Kim can read your number, and Kim knows that it's from you" }, ok: x => x.end && x.s.secret === "safe" && x.s.sure === "yes", by: { inp: { slot: "kim", win: "strip", key: "none", number: 482 } } },
      { n: { e: "Find the worst case: Ben reads your letter, and Kim believes his", c: "Find the worst case: Ben reads your number, and Kim believes his" }, ok: x => x.end && x.s.secret === "read" && x.s.sure === "wrong", by: { inp: { slot: "own", win: "strip", key: "you", number: 482 } } },
      { n: { e: "Give Ben a key that doesn't help him: he can't read your letter, and Kim sees that his isn't from you", c: "Give Ben a private key that doesn't help him: he can't read your number, and Kim sees that his isn't from you" }, ok: x => x.end && x.inp.key !== "none" && x.s.secret === "safe" && x.s.fit === false && x.s.sure !== "wrong", by: { inp: { slot: "own", win: "strip", key: "kim", number: 482 } } },
    ],
    think: ["First ask what you need. Should nobody else read it? Or should everybody be able to check who wrote it? These are two jobs, and each one takes a different key.", "To encrypt, take the public key of the one who should read it. To sign, take your own private key. <b>If your plan needs somebody else's private key, the plan is wrong.</b>", "Ask of every step: could a stranger do this, too? Encrypting and checking a signature: yes. Decrypting and signing: no. So only the last two show that somebody has the private key.", "Somebody has copied a private key? Then they can read what was encrypted for its owner, and sign in the owner's name. All the other key pairs stay safe."],
    life: ["You log in to a server with an SSH key. Your computer signs something with the private key, and the server checks it with the public one. The private key never leaves your computer.", "An update for your phone is signed by the people who made it. It doesn't have to be secret. But if somebody changes it on the way, the signature doesn't fit, and the phone refuses it.", "Many messengers encrypt every message for the receiver's phone. The company in the middle passes it on, but can't read it."],
    map: [["A wagon with its slot and its window", "A public key: everybody can use it"], ["The key to its door", "The private key of the same pair"], ["Push a letter through the slot", "<code>encrypt(public, number)</code>"], ["Open the door and take it out", "<code>decrypt(private, encrypted)</code>"], ["Hang a strip behind your window", "<code>sign(private, text)</code>"], ["Hold a letter under the strip", "<code>verify(public, text, signature)</code>"], ["Ben has a copy of a key", "A private key was stolen"]],
    limit: "The keys in the code are tiny: Kim's is 59 × 71 = 4189, and from that anybody can work out the private one. And there are only 900 numbers, so Ben could encrypt them all and compare. That's why real keys are far longer, and real programs mix in something random. They also send only a short key in this way, and encrypt the long letter with that key, because it's much faster. Here, you know whose wagon is whose. On the internet, something has to tell you whose key it is: for a website, that's a certificate. And here, one RSA pair does both jobs. Real systems should use a separate pair for each, and some methods, such as Ed25519, can only sign.",
    pre: "from hashlib import sha256\ndef pair(p, q, e=17):\n    n, phi = p * q, (p - 1) * (q - 1)\n    return (n, e), (n, pow(e, -1, phi))\ndef digest(text):\n    return int(sha256(str(text).encode()).hexdigest(), 16)\n",
    py: ({ number }) => `list(letters(${number}, ${number === FALSE ? FALSE + 1 : FALSE}))`,
  });
})();
// ==== sec.firewall ====
// First match wins: a list of rules is read from the top, so a "no" at the bottom comes too late for everybody whom a wider "yes" has let in already, until the learner moves it to the top.
(() => {
  const c = t => `<code>${t}</code>`, eq = (a, b) => JSON.stringify(a) === JSON.stringify(b), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const ALL = ["club", "all", "own", "none"];
  // the lines of the list: whom they fit, and [everyday, code] as they are shown
  const RULE = {
    club: { yes: true, fits: p => p.who === "club", v: ["Members: everywhere", "allow 10.1.0.0/16 any"], who: "office", py: `("allow", "10.1.0.0/16", ANY),    # the office` },
    all: { yes: true, fits: p => p.to === "terrace", v: ["Everybody: the terrace", "allow 0.0.0.0/0 443"], who: "everybody", py: `("allow", "0.0.0.0/0", 443),      # everybody: website` },
    own: { yes: true, fits: p => p.who === "own" && p.to === "dome", v: ["Juna: the dome", "allow 10.2.0.0/16 5432"], who: "app", py: `("allow", "10.2.0.0/16", 5432),   # app server: database` },
    none: { yes: false, fits: p => p.to === "dome", v: ["Nobody: the dome", "deny 0.0.0.0/0 5432"], who: "everybody", py: `("deny", "0.0.0.0/0", 5432),      # nobody: database` },
  };
  // who comes, in this order, and ok: whether they should get in
  const WHO = [
    { k: "ada", n: ["Ada", "phone"], pic: ["woman", "phone"], who: "guest", to: "terrace", ip: "203.0.113.9", port: 443, ok: true,
      e: "Ada is a guest. She'd like to look at the moon from the terrace.", c: "A phone on the internet, 203.0.113.9, asks for the website: port 443." },
    { k: "juna", n: ["Juna", "app"], pic: ["person", "server"], who: "own", to: "dome", ip: "10.2.0.5", port: 5432, ok: true,
      e: "Juna is the photographer, not a club member. She brings a second battery for the camera, and she can connect it in the dark.", c: "The app server, 10.2.0.5, needs the database: port 5432. Without it, the website has nothing to show." },
    { k: "max", n: ["Max", "laptop"], pic: ["man", "laptop"], who: "club", to: "dome", ip: "10.1.0.7", port: 5432, ok: false,
      e: "Max is a club member. He has left his scarf in the dome, and now he wants to look for it with a torch.", c: "An office laptop, 10.1.0.7, knocks at the database: port 5432. It has caught a virus." },
    { k: "leo", n: ["Leo", "admin"], pic: ["oldman", "desktop"], who: "club", to: "workshop", ip: "10.1.0.8", port: 22, ok: true,
      e: "Leo is a club member too. He wants to go to the workshop and repair a small telescope.", c: "The admin's computer, 10.1.0.8, wants to log in over SSH: port 22. The server needs an update." },
    { k: "ben", n: ["Ben", "scan"], pic: ["child", "magnifier"], who: "guest", to: "dome", ip: "198.51.100.4", port: 5432, ok: false,
      e: "Ben is a guest. He only wants to have a quick look at the big telescope in the dome.", c: "A scan from the internet, 198.51.100.4, tries the database: port 5432. Such scans try millions of addresses, and now it's your turn." },
    { k: "cem", n: ["Cem", "bot"], pic: ["boss", "robot"], who: "guest", to: "workshop", ip: "198.51.100.9", port: 22, ok: false,
      e: "Cem is a guest. He is looking for the toilet and wants to try the workshop. No line says anything about that.", c: "A bot on the internet, 198.51.100.9, wants to guess passwords over SSH: port 22. No rule says anything about that." },
  ];
  const ROOM = { terrace: { n: ["terrace", "web"], pic: ["moon", "browser"], x: 0, w: 80 }, workshop: { n: ["workshop", "SSH"], pic: ["tool", "terminal"], x: 86, w: 100 }, dome: { n: ["dome", "database"], pic: ["camera", "database"], x: 192, w: 154 } };
  const PORT = { terrace: 443, workshop: 22, dome: 5432 };
  // the real thing: the first line that fits decides, and without one the end of the list
  const decide = (p, L, end) => { const i = L.findIndex(k => RULE[k].fits(p)); return { i, yes: i < 0 ? end === "allow" : RULE[L[i]].yes }; };
  const answers = (L, end) => WHO.map(p => decide(p, L, end).yes ? "allow" : "deny"), RIGHT = WHO.map(p => p.ok ? "allow" : "deny");

  // what Femi says to somebody, and why: [everyday, code]
  function tell(p, i, L, end) {
    const n = i + 1, k = L[i], at = x => L.indexOf(x) + 1, club = at("club"), own = at("own"), none = at("none"), yes = end === "allow";
    const E = `No line fits, so the end of the list decides: ${yes ? "yes" : "no"}.`, D = `No rule matches, so ${c("DEFAULT")} decides: ${end}.`;
    if (p.k === "ada") return k ? [`Line ${n} fits: everybody may go to the terrace. So Femi says yes and stops reading.${n < L.length ? " What stands below doesn't matter for Ada." : ""}`, `${c("0.0.0.0/0")} is every address, and 443 is the right port. Rule ${n} matches, so ${c("return")} ends the loop.${n < L.length ? " The rules below aren't read." : ""}`]
      : yes ? [E + " On this list, everything is open that nobody has forbidden.", D + " Everything is open that no rule forbids."] : [E + " Ada goes home without having seen the moon.", D + " The website is up, but nobody on the internet can see it."];
    if (p.k === "juna") return k === "own" ? [`${n === 1 ? "Line 1 fits at once" : `${n === 2 ? "Line 1 doesn't" : n === 3 ? "Lines 1 and 2 don't" : "Lines 1 to 3 don't"} fit her. Line ${n} does`}, so she may go in. ${none > n ? `Line ${none} would say no, but Femi never gets that far.` : "The camera gets its battery."}`,
        `Rule ${n} matches: 10.2.0.5 is in ${c("10.2.0.0/16")}, and the port is right. It says allow. ${none > n ? `Rule ${none} would say deny, but the loop never gets there.` : "The website gets its data."}`]
      : k ? [`Line ${n} says nobody, and that means Juna too. So it's a no. ${own ? "Her own line comes further down, and Femi never gets there." : "No line makes an exception for her, and the camera gets no battery."}`,
        `Rule ${n} denies every address, and that includes the app server. ${own ? `Its own rule comes further down. It's <b>shadowed</b>: the loop never gets there.` : "No rule makes an exception for it, so the website has no data."}`]
      : yes ? [E + " Juna gets in, but only because nothing forbids it.", D + " The app server gets in, but only because nothing forbids it."] : [E + " Juna goes away again, and the camera gets no battery.", D + " The website has lost its database."];
    if (p.k === "max") return k === "club" ? [`Line ${n} fits: Max is a member, and members may go everywhere. So Femi says yes and stops reading. The torch lights up the dome, and the photo is ruined.`,
        `Rule ${n} matches: 10.1.0.7 is in ${c("10.1.0.0/16")}, and ${c("ANY")} fits every port. The loop ends with allow, and the virus can start to guess passwords.`]
      : k ? [`Line ${n} says nobody, so it's a no. ${club ? `Line ${club} would let Max in everywhere, but it comes too late.` : "The scarf has to wait until tomorrow."} The dome stays dark.`, `Rule ${n} says deny. ${club ? `Rule ${club} would let the office in everywhere, but it comes too late.` : "No rule above it lets the office in."} The virus doesn't reach the database.`]
      : yes ? [E + " The torch lights up the dome, and the photo is ruined.", D + " The virus can start to guess passwords."] : [E + " The dome stays dark.", D + " The virus doesn't reach the database."];
    if (p.k === "leo") return k ? [n === 1 ? `Line 1 fits Leo as well, and that's good: now he can repair the telescope.${yes ? "" : " So you can't just rub this line out."}` : `${n === 2 ? "Line 1 is" : "The lines above are"} about other people or another place. Line ${n} fits: Leo is a member, so he can repair the telescope.`,
        n === 1 ? `10.1.0.8 is in the office too, so rule 1 says allow, and the update can start.${yes ? "" : " So you can't just delete this rule."}` : `${n === 2 ? "Rule 1 doesn't" : "The rules above don't"} match. Rule ${n} does: 10.1.0.8 is in the office, so the update can start.`]
      : [E + (yes ? " Leo can repair the telescope." : " Without a line for members, the telescope stays broken."), D + (yes ? " The update can start." : " Without a rule for the office, nobody can update the server.")];
    if (p.k === "ben") return k ? [n === 1 ? "Line 1 says nobody, so Femi says no at once." : `Nothing above fits a guest who wants to see the dome. So Femi gets down to line ${n}: nobody. For Ben, this line does its job.`, n === 1 ? "Rule 1 matches at once and says deny." : `Nothing above matches a stranger at port 5432. So the loop gets down to rule ${n}: deny. For the scan, this rule does its job.`]
      : yes ? [E + " Ben switches on the light to see better, and that ruins the photo.", D + " The scan has found an open database, and more visitors will follow."] : [E + " Ben goes back to the terrace.", D + " The scan moves on to the next address."];
    return yes ? [E + " Now a stranger stands between the sharp tools, because nobody had thought of that.", D + " The bot can guess passwords all night, because nobody had thought of that."] : [E + " That's a good end: whatever you have forgotten stays closed.", D + " That's a good default: whatever you have forgotten stays closed."];
  }

  PLAY({
    id: "sec.firewall",
    name: { e: "The list says nobody. Why does Max get into the dome?", c: "First match wins: a rule that comes too late" },
    story: { e: "In the dome of an observatory, a camera takes one photo all night long. Light would ruin it. Femi has a list: who may go where?", c: "This firewall compares each packet with its rules, from the top. The first rule that matches decides. The rest isn't read." },
    task: { e: "See who gets into the dome. Then press lines to move them to the top, until only the photographer gets in.", c: "See who reaches the database. Then press rules to move them to the top, until only the app server gets in." },
    press: { e: "Press a line of the list to move it to the top.", c: "Press a rule to move it to the top." },
    watch: { e: "At which line does Femi stop reading, and which lines does he never get to?", c: "At which rule does the loop end, and which rules are never read?" },
    got: { e: "Femi stops at the first line that fits. What stands below isn't read, however important it is. So an exception has to stand above the wide line that it's an exception to.", c: "The first rule that matches decides, and what stands below isn't read. So an exception has to stand above the wide rule that it's an exception to. Below it, it's shadowed." },
    quiz: { q: { e: "You swap two lines that stand one above the other. When can you be sure that nobody gets a different answer?", c: "You swap two neighbouring rules. When can you be sure that no packet gets a different answer?" },
      opts: [{ e: "When both are about the same room", c: "When both are for the same port" }, { e: "When both say yes", c: "When both say allow" }, { e: "Never: the order always counts", c: "Never: the order always counts" }], a: 1,
      why: { e: "Whoever fits one of the two hears a yes, whichever comes first. With a yes and a no for the same room it's different: then the one on top wins.", c: "A packet that matches one of the two is allowed, whichever comes first. With an allow and a deny for the same port it's different: then the one on top wins." } },
    start: { order: ALL.slice(), on: ALL.slice(), end: "deny" },
    inputs: [
      { k: "on", n: { e: "Lines on the list", c: "RULES" }, t: "many", opts: ALL.map(k => [k, { e: RULE[k].v[0], c: RULE[k].v[1] }]) },
      { k: "end", n: { e: "If no line fits", c: "DEFAULT" }, t: "pick", opts: [["deny", { e: "no", c: "deny" }], ["allow", { e: "yes", c: "allow" }]] },
    ],
    // a line that comes back goes to the bottom, as people usually write it
    fix(n) { n.order = n.order.filter(k => n.on.includes(k)).concat(n.on.filter(k => !n.order.includes(k))); return n; },
    check: ({ on }) => on.length ? "" : "Leave at least one line on the list.",
    tries: [
      { n: { e: "The new line on top", c: "The new rule first" }, inp: { order: ["none", "club", "all", "own"], on: ALL.slice(), end: "deny" } },
      { n: { e: "No line for members", c: "No rule for the office" }, inp: { order: ["all", "own", "none"], on: ["all", "own", "none"], end: "deny" } },
    ],
    random(r) {
      const L = ALL.slice(); for (let i = 3; i; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; }
      if (r() < .25) L.splice(Math.floor(r() * 4), 1);
      return { order: L, on: ALL.filter(k => L.includes(k)), end: r() < .2 ? "allow" : "deny" };
    },
    hint: { e: "Press a line in the picture to move it to the top. Here you can take lines off the list. A line that comes back goes to the bottom.", c: "Press a rule in the picture to move it to the top. Here you can delete rules. A rule that comes back goes to the bottom." },
    code: ({ order, end }) => `from ipaddress import ip_address, ip_network
ANY = None
RULES = [  # read from the top
${order.map(k => "    " + RULE[k].py).join("\n")}
]
DEFAULT = "${end}"
hits = {rule: 0 for rule in RULES}

def firewall(src, port):
    for rule in RULES:
        action, net, p = rule
        inside = ip_address(src) in ip_network(net)
        if inside and p in (port, ANY):
            hits[rule] += 1
            return action
    return DEFAULT`,
    run({ order: L, end }, add) {
      const N = L.length, at = k => L.indexOf(k) + 1, club = at("club"), own = at("own"), none = at("none");
      // the lines that run for one visitor: the loop has begun when somebody arrives, so the first round starts below it
      const look = i => [...(i ? [9] : []), 10, 11, 12].map(x => x + N), last = i => i < N ? look(i).concat(13 + N, 14 + N) : [9 + N, 15 + N];
      const s = { now: null, place: {}, read: null, stop: null, hits: Object.fromEntries(L.map(k => [k, 0])), log: [], end: false };
      add(null, s, `It's Femi's first evening, so he goes strictly by the list: from the top, and the first line that fits decides.${none ? ` Line ${none} is new: nobody into the dome.` : ""}`,
        `The loop goes through ${c("RULES")} from the top, and the first rule that matches decides.${none ? ` Rule ${none} is new: nobody may reach the database.` : ""}`);
      for (const p of WHO) {
        const d = decide(p, L, end), stop = d.i < 0 ? N : d.i, k = L[d.i]; let q = null;
        s.now = p.k; s.read = null; s.stop = null; s.place[p.k] = "desk";
        add(9 + N, s, p.e, p.c);
        // for the first visitor, one step for each line that Femi reads
        if (p.k === "ada") for (let i = 0; i < stop; i++) {
          s.read = i; s.stop = null; const x = L[i], n = i + 1;
          add(look(i), s, x === "club" ? `Line ${n} is about club members. Ada is a guest, so it doesn't fit, and Femi reads on.` : x === "own" ? `Line ${n} is only about Juna. It doesn't fit Ada, so Femi reads on.` : `Line ${n} is about the dome, but Ada wants to go to the terrace. It doesn't fit, so Femi reads on.`,
            x === "none" ? `${c("0.0.0.0/0")} is every address, but the packet doesn't want port 5432. Rule ${n} doesn't match, so the loop goes on.` : `203.0.113.9 isn't in ${c(x === "club" ? "10.1.0.0/16" : "10.2.0.0/16")}, so ${c("inside")} is False. Rule ${n} doesn't match, and the loop goes on.`);
        }
        if (p.k === "juna" && own && none) {
          const first = own < none, why = { e: "Femi reads from the top and stops at the first line that fits. He doesn't compare lines, and he doesn't ask which one is stricter or more exact.", c: "The loop returns at the first match. Nothing compares the rules with each other, so it doesn't count which one is stricter or more exact." };
          q = first ? { q: { e: `Line ${own} says yes to Juna. Line ${none} says no to everybody. Which one counts?`, c: `Rule ${own} allows the app server. Rule ${none} denies everybody. Which one counts?` }, opts: [{ e: "The yes, because it comes first", c: "allow, because it comes first" }, { e: "The no, because a no is stronger", c: "deny, because a deny is stronger" }, { e: "The yes, because it's about her alone", c: "allow, because it's more exact" }], a: 0, why }
            : { q: { e: `Line ${none} says no to everybody. Line ${own} says yes to Juna. Which one counts?`, c: `Rule ${none} denies everybody. Rule ${own} allows the app server. Which one counts?` }, opts: [{ e: "The yes, because it's about her alone", c: "allow, because it's more exact" }, { e: "The no, because it comes first", c: "deny, because it comes first" }, { e: "The no, because a no is stronger", c: "deny, because a deny is stronger" }], a: 1, why };
        }
        if (p.k === "max" && club && none) q = club < none ? { q: { e: `Line ${none} says: nobody into the dome. What does Femi tell Max?`, c: `Rule ${none} denies everybody at port 5432. What does <code>firewall</code> return for the laptop?` },
            opts: [{ e: `No, because line ${none} is about exactly this room`, c: `deny, because rule ${none} is for exactly this port` }, { e: `Yes, because line ${club} fits him`, c: `allow, because rule ${club} matches` }, { e: `No, because line ${none} is the newest`, c: `deny, because rule ${none} is the newest` }], a: 1,
            why: { e: `Line ${club} is about members and every room, so it fits Max, and Femi stops there. Line ${none} is newer, and it's about exactly this room, but he never gets to it.`, c: `Rule ${club} is for the whole office and every port, so it matches, and the loop ends there. Rule ${none} is newer, and it's for exactly this port, but it isn't read.` } }
          : { q: { e: `Line ${club} says: members may go everywhere. What does Femi tell Max?`, c: `Rule ${club} allows the office to go everywhere. What does <code>firewall</code> return for the laptop?` }, opts: [{ e: "Yes, because he's a member", c: "allow, because it's in the office" }, { e: `No, because line ${none} fits him first`, c: `deny, because rule ${none} matches first` }], a: 1,
            why: { e: `Line ${none} means everybody, and Femi reads it first. So he never gets to the line that would let Max in.`, c: `Rule ${none} is for every address, and the loop reads it first. So it never gets to the rule that would allow the laptop.` } };
        s.read = stop; s.stop = stop; s.place[p.k] = d.yes ? "in" : "out"; if (k) s.hits[k]++;
        s.log.push([p.k, k ? stop + 1 : 0, d.yes]);
        add((p.k === "ada" ? [] : L.slice(0, stop).flatMap((_, i) => look(i))).concat(last(stop)), s, ...tell(p, d.i, L, end), q);
      }
      // the end: who is in the wrong place, and why
      s.now = null; s.read = null; s.stop = null; s.end = true;
      const res = answers(L, end), wrong = WHO.filter((p, i) => res[i] !== RIGHT[i]).map(p => p.k), has = k => wrong.includes(k), via = k => decide(WHO.find(p => p.k === k), L, end).i >= 0, one = wrong.length === 1;
      const why = has("max") ? via("max") ? none ? [`${one ? "he's" : "Max is"} a member, so Femi stops at line ${club} and never gets to line ${none}`, `for the office, the loop ends at rule ${club} and never gets to rule ${none}`] : [`line ${club} lets members in everywhere, and no line above it says no`, `rule ${club} lets the office in everywhere, and no rule above it says deny`] : ["no line fits them, and the end of the list says yes", "no rule matches them, and the default is allow"]
        : has("juna") && via("juna") ? own ? [`line ${none} means ${one ? "her" : "Juna"} too, and her own line ${own} comes too late`, `rule ${none} is for the app server too, and its own rule ${own} comes too late`] : [`line ${none} means ${one ? "her" : "Juna"} too, and no line makes an exception for her`, `rule ${none} is for the app server too, and no rule makes an exception for it`]
        : has("cem") ? ["no line fits him, and the end of the list says yes", "no rule matches it, and the default is allow"] : !one ? ["no line lets them in", "no rule lets them in"] : has("leo") ? ["no line lets members in any more, not even to the workshop", "no rule lets the office in any more, not even for updates"] : ["no line lets guests go to the terrace", "no rule lets people on the internet see the website"];
      const names = v => and(wrong.map(k => (v ? "the " : "") + WHO.find(p => p.k === k).n[v])), fine = !["juna", "max", "ben"].some(has), up = t => t[0].toUpperCase() + t.slice(1);
      const open = has("max") ? via("max") : has("juna"), next = end === "allow" ? [`${open ? "And the end of the list says yes, so even Cem gets in. " : ""}Open <b>Change it</b> to give the list another end.`, `${open ? "And the default is allow, so even the bot gets in. " : ""}Open <b>Change it</b> to change ${c("DEFAULT")}.`] : N < 4 ? ["Open <b>Change it</b> to put a line back.", "Open <b>Change it</b> to put a rule back."] : ["Now you: press a line to move it to the top.", "Now you: press a rule to move it to the top."];
      const sum = !wrong.length ? ["Everybody is in the right place, and the order did it: first Juna, the exception. Then nobody. And only then the wide line for the members.", "Every packet gets the right answer, and the order did it: first the exception, then the deny, and only then the wide rule for the office."]
        : eq(L, ["own"]) && end === "deny" ? ["For the dome, one line is enough, because the end of the list says no to everybody else. But Ada and Leo need a line too: so far, nothing lets them in.", `For the database, one rule is enough, because ${c("DEFAULT")} denies everybody else. But the phone and the admin need a rule too: so far, nothing lets them in.`]
        : [up(`${fine ? "the dome is fine, but " : one ? "only " : ""}${names(0)} ${one ? "is" : "are"} in the wrong place: ${why[0]}. ${next[0]}`), up(`${fine ? "the database is safe, but " : one ? "only " : ""}${names(1)} ${one ? "gets" : "get"} the wrong answer: ${why[1]}. ${next[1]}`)];
      // is there a line that you could rub out without changing anything?
      const idle = k => L.includes(k) && N > 1 && eq(answers(L.filter(x => x !== k), end), res);
      const Q = idle("none") ? { q: { e: `Suppose you rub out line ${none}, "Nobody: the dome". What would have been different this evening?`, c: `Suppose you delete rule ${none}, the deny. Which answers would have been different?` }, opts: [{ e: "Ben would have got into the dome", c: "The scan would have got through" }, { e: "Nothing at all", c: "None of them" }, { e: "Everybody would have got into the dome", c: "Everybody would have reached the database" }], a: 1,
          why: { e: `Whoever gets as far as line ${none} would hear the same no at the end of the list.${has("max") ? " And Max never gets that far." : ""} So at this place, the line changes nothing.`, c: `A packet that gets as far as rule ${none} would get the same deny from <code>DEFAULT</code>.${has("max") ? " And the laptop never gets that far." : ""} So at this place, the rule changes nothing.` } }
        : own > none && none ? { q: { e: `Suppose you rub out line ${own}, the one for Juna. What would have been different this evening?`, c: `Suppose you delete rule ${own}, the one for the app server. Which answers would have been different?` }, opts: [{ e: "Juna would have been sent away", c: "The app server would have been denied" }, { e: "Nothing at all", c: "None of them" }], a: 1,
          why: { e: `She was sent away anyway, at line ${none}. Femi never got to her own line, so it makes no difference whether it's there.`, c: `It was denied anyway, by rule ${none}. The loop never got to its own rule: <code>hits</code> is 0, so it makes no difference whether it's there.` } } : null;
      add(null, s, ...sum, Q);
      return [res, L.map(k => s.hits[k])];
    },
    draw(s, { inp: { order: L, end }, code: C }) {
      const v = C ? 1 : 0, times = n => C ? n === 1 ? "1 hit" : `${n} hits` : n === 0 ? "never used" : n === 1 ? "used once" : n === 2 ? "used twice" : `used ${n} times`;
      const sub = i => s.end ? i < L.length ? times(s.hits[L[i]]) : times(s.log.filter(x => !x[1]).length) : s.read === null ? !s.now && L[i] === "none" ? "new" : C && i < L.length ? RULE[L[i]].who : "" : i < s.read || i === s.read && s.stop === null ? C ? "no match" : "doesn't fit" : i === s.stop ? i < L.length ? C ? "matches" : "fits" : "decides" : s.stop === null ? "" : "not read";
      const cls = i => s.end ? (i < L.length ? s.hits[L[i]] : 1) ? "" : "dim" : s.read === null ? "" : i === s.stop ? "on" : i < s.read ? "seen" : i === s.read ? "on" : "dim";
      const items = L.map((k, i) => ({ k, ...(C ? {} : { pic: RULE[k].yes ? "door" : "hand" }), v: `${i + 1}. ${RULE[k].v[v]}`, sub: sub(i), cls: cls(i), tap: k, lbl: `${C ? "Move this rule" : "Move this line"} to the top: ${RULE[k].v[v]}` }));
      items.push({ k: "end", ...(C ? {} : { pic: end === "allow" ? "door" : "hand" }), v: C ? `DEFAULT = "${end}"` : `If no line fits: ${end === "allow" ? "yes" : "no"}`, sub: sub(L.length), cls: cls(L.length) });
      // the house: the desk, who was sent away, and three rooms
      const shapes = [], here = WHO.filter(p => s.place[p.k]), at = k => s.place[k], bad = p => at(p.k) !== "desk" && (at(p.k) === "in") !== p.ok, wants = WHO.find(p => p.k === s.now), away = here.filter(p => at(p.k) === "out");
      for (const [k, r] of Object.entries(ROOM)) shapes.push({ s: "poly", k: "r-" + k, pts: [[r.x, 78], [r.x + r.w, 78], [r.x + r.w, 158], [r.x, 158]], cls: wants && wants.to === k ? "on" : "" }, { s: "text", k: "t-" + k, x: r.x + r.w / 2, y: 90, v: r.n[v] + (C ? ` :${PORT[k]}` : "") });
      const lit = ["max", "ben"].some(k => at(k) === "in"), state = lit ? ["light!", "exposed"] : at("juna") === "out" ? ["no power", "cut off"] : ["dark", "safe"];
      shapes.push({ s: "pic", k: "f-terrace", pic: ROOM.terrace.pic[v], x: 20, y: 117, r: 26 }, { s: "pic", k: "f-workshop", pic: ROOM.workshop.pic[v], x: 106, y: 117, r: 26 }, { s: "pic", k: "f-dome", pic: ROOM.dome.pic[v], x: 216, y: 117, r: 26, v: state[v] });
      shapes.push({ s: "pic", k: "desk", pic: C ? "shield" : "counter", x: 20, y: 28, r: 30, v: C ? "firewall" : "Femi" }, { s: "line", k: "wall", a: [98, 0], b: [98, 66], cls: "dim" }, { s: "text", k: "awayt", x: 222, y: 4, v: C ? `denied${away.length ? "" : ": nobody"}` : `sent away${away.length ? "" : ": nobody"}` });
      const seat = { terrace: 57, workshop: 134, dome: 257 }, used = {};
      for (const p of here) { const w = at(p.k); let x = 70, y = 28; if (w === "out") { used.out = (used.out || 0) + 1; x = 80 + 39 * used.out; y = 30; } else if (w === "in") { used[p.to] = (used[p.to] || 0) + 1; x = seat[p.to] + 34 * (used[p.to] - 1); y = 117; } shapes.push({ s: "pic", k: "p-" + p.k, pic: p.pic[v], x, y, r: 24, v: p.n[v], cls: bad(p) ? "bad" : w === "desk" ? "on" : "" }); }
      const wrong = here.filter(bad).map(p => p.n[v]);
      return [
        { t: "lines", k: "list", prose: !C, can: C ? "Press a rule to move it to the top" : "Press a line to move it to the top", cap: C ? "RULES, from the top" : "Femi's list: who may go where", items },
        { t: "scene", k: "house", cap: s.end && !wrong.length ? C ? "Who got through: all as it should be" : "Who is where: all as it should be" : wrong.length ? `${C ? "Who got through" : "Who is where"}. Wrong: ${and(wrong)}` : C ? "Who got through" : "Who is where", x: [0, 346], y: [0, 160], h: 174, down: true, mw: 480, shapes,
          alt: `${here.map(p => `${p.n[v]}: ${at(p.k) === "desk" ? C ? "at the firewall" : "at the desk" : at(p.k) === "in" ? "in, " + ROOM[p.to].n[v] : C ? "denied" : "sent away"}`).join(". ") || "Nobody has come yet"}. The ${ROOM.dome.n[v]}: ${state[v]}` },
        { t: "table", k: "log", more: true, cap: C ? "The firewall's log" : "What Femi has said", cols: C ? ["src", "port", "rule", "answer"] : ["who", "wants to go to", "line", "answer"], empty: C ? "no packet yet" : "nobody yet",
          rows: s.log.map(([k, n, yes]) => { const p = WHO.find(x => x.k === k); return { k, cells: [C ? p.ip : p.n[0], C ? p.port : p.to, n || (C ? "DEFAULT" : "end"), C ? yes ? "allow" : "deny" : yes ? "yes" : "no"] }; }) },
      ];
    },
    tap(k, s, inp) { inp.order = [k].concat(inp.order.filter(x => x !== k)); return { inp }; },
    goals: [
      { n: { e: "Put the lines in an order that brings all six visitors to the right place", c: "Put the rules in an order that gives all six packets the right answer" }, ok: x => x.end && eq(x.result[0], RIGHT), by: { inp: { order: ["own", "none", "club", "all"], on: ALL.slice(), end: "deny" } } },
      { n: { e: "Get Cem into the workshop, although no line on the list is about him", c: "Get the bot through, although no rule matches it" }, ok: x => x.end && x.result[0][5] === "allow", by: { inp: { order: ALL.slice(), on: ALL.slice(), end: "allow" } } },
      { n: { e: "With a single line on the list, get the battery to the camera and keep the dome dark", c: "With a single rule, let the app server reach the database and nobody else" }, ok: x => x.end && x.inp.order.length === 1 && x.result[0][1] === "allow" && x.result[0][2] === "deny" && x.result[0][4] === "deny", by: { inp: { order: ["own"], on: ["own"], end: "deny" } } },
    ],
    think: ["For each new line, ask: <b>is there a wider line above it that fits the same people?</b> For them, the new line doesn't exist.", "Go from narrow to wide: first the exception, then the rule, and at the very end a no for everything else.", "If the end says no, you need a line that says no only when a yes is too wide. Often it's better to make that yes smaller.", "Test with somebody who must get in and with somebody who mustn't. A list that turns everybody away passes half of the tests."],
    life: ["A sign says: no dogs. Below it: guide dogs are welcome. People understand that as an exception. A machine that stops at the first line that fits doesn't.", "Rules that sort your mail often run from the top as well. A wide one, such as \"everything from school\", can swallow a message before the narrow one below gets its turn.", "Clubs, trains and shops have price lists with special cases. If the till asks \"Child?\" before \"School trip?\", no child on a school trip ever gets the special price for it."],
    map: [["Femi with his list", "The firewall with its <code>RULES</code>"], ["Somebody who wants to go into a room", "A packet: where it comes from (<code>src</code>) and the <code>port</code> it wants"], ["Members, everybody, Juna", "Ranges of addresses, such as <code>10.1.0.0/16</code>"], ["The first line that fits decides", "First match: <code>return action</code> ends the loop"], ["A line that Femi never gets to", "A shadowed rule: its <code>hits</code> stay at 0"], ["The end of the list says no", "Default deny: <code>DEFAULT = \"deny\"</code>"], ["A new line is written at the bottom", "A new rule is only appended"], ["\"Members: everywhere\"", "A rule that is much too wide"]],
    limit: "Femi only looks at who comes and where to. A real firewall also looks at the protocol, and most of them remember connections, so that the answer to your own request gets in without a rule of its own. And not all of them read like Femi. iptables on Linux and network ACLs in AWS do: there, the first rule that matches and says yes or no decides. In the Windows firewall, a rule that blocks normally beats one that allows, wherever it stands. A security group has only rules that allow, and one of them is enough. So look up first how yours decides.",
    pre: `PACKETS = ${JSON.stringify(WHO.map(p => [p.ip, p.port]))}`,
    py: () => "[[firewall(*p) for p in PACKETS], list(hits.values())]",
  });
})();
// ==== sec.ddos ====
// Reflection and amplification: a few cards with a false sender bring a crowd of honest singers to your hut, and sending them back at the top is too late, because their seats were used on the way up.
(() => {
  const c = t => `<code>${t}</code>`, SEATS = 24, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], num = n => ["No", "One", "Two", "Three", "Four", "Five"][n];
  // the choirs, and the servers they stand for: how many come, who sits in the seats, and the word that one singer brings (to your hut, to Nick), with the real cookie
  const CH = [
    { k: "dns-1", n: "Larks", one: "Lark", size: 9, pic: ["woman", "letter"], word: { you: ["candle", "6d9a"], nick: ["rocket", "a208"] } },
    { k: "dns-2", n: "Frogs", one: "Frog", size: 10, pic: ["child", "envelope"], word: { you: ["button", "55ae"], nick: ["pepper", "849b"] } },
    { k: "ntp-1", n: "Bees", one: "Bee", size: 15, pic: ["man", "parcel"], word: { you: ["teapot", "049f"], nick: ["marble", "7251"] } },
    { k: "dns-3", n: "Owls", one: "Owl", size: 12, pic: ["oldman", "paper"], word: { you: ["pillow", "40f5"], nick: ["basket", "36b6"] } },
    { k: "ntp-2", n: "Crows", one: "Crow", size: 14, pic: ["oldwoman", "ticket"], word: { you: ["ladder", "6a56"], nick: ["window", "bc80"] } },
  ];
  const ALL = CH.map(x => x.k), asked = inp => CH.slice(0, inp.cards), careful = inp => asked(inp).filter(x => inp.asks.includes(x.k));

  // what stands on the card for choir i: [everyday, code]
  const card = (i, own) => (own ? [
    ["This time, Nick writes his own house on the card for the first choir, the Larks: \"It's my birthday. Please sing for me!\"", `This time, the attacker writes his own address into ${c("src")}. The question is the same, and it goes to ${c("dns-1")}.`],
    ["The Frogs get the same card, with Nick's house on it again.", `The same question goes to ${c("dns-2")}, with his own address again.`],
    ["The Bees get one too: the biggest choir on his list.", `${c("ntp-1")} gets one too: it gives the longest answer on his list.`],
  ] : [
    ["Nick's first card goes to a choir called the Larks: \"It's my birthday. Please sing for me!\" As the sender, he writes your hut instead of his own house.", `The attacker sends a small question, only 1 unit long, to ${c("dns-1")} over UDP. As the sender, ${c("src")}, he writes your address instead of his own.`],
    ["The Frogs get the same card, again with your hut as the sender. It costs Nick one more card, and that's all.", `The same question goes to ${c("dns-2")}, again with your address as ${c("src")}. It costs the attacker one more small packet, and that's all.`],
    ["The Bees get one too. Nick is glad that he knows them: they're the biggest choir on his list.", `${c("ntp-1")} gets one too. Attackers look for servers like this: it gives the longest answer on the list.`],
  ])[i] || [i === 3 ? "Nick isn't done yet: the Owls get a card as well." : "The last card goes to the Crows.", i === 3 ? `The attacker isn't done yet: ${c("dns-3")} gets the question as well.` : `The last question goes to ${c("ntp-2")}.`];

  PLAY({
    id: "sec.ddos",
    name: { e: "Nobody has a birthday. Why is the cable car full of singers?", c: "Reflected and amplified: a flood from honest servers" },
    story: { e: "A pipe drips in your hut on a mountain. The plumber needs a seat in today's last cable car, and it has 24 seats.", c: "An attacker sends small questions to honest servers, with your address as the sender. Their big answers come to you." },
    task: { e: "See why Dara at the top can't help. Then press things in the picture until the plumber gets a seat.", c: "See why your own filter can't help. Then press things in the picture until the customer gets through." },
    press: { e: "Press Dara to move her, the card to change its sender, or a choir to make it ask first.", c: "Press the filter to move it, the packet to change src, or a server to make it ask first." },
    watch: { e: "Who decides where a choir goes? And when exactly is a seat gone?", c: "What decides where an answer goes? And when exactly is the line used?" },
    got: { e: "A choir goes to the sender on its card, and nobody has checked who wrote it. So a few cards can bring a crowd. Saying no at the top is too late: the seats were taken on the way up.", c: "A server answers to the sender in the packet, and over UDP nobody has checked it. So small questions can bring a flood of big answers. A filter behind the line is too late: the line is used already." },
    quiz: { q: { e: "You lead a choir yourself, and a card asks for a song. How do you make sure that nobody uses your choir for such a trick?", c: "You write a server that answers over UDP. How do you make sure that nobody uses it to flood others?" },
      opts: [{ e: "Check that somebody lives at this address", c: "Check that the sender's address exists" }, { e: "Send one singer with a word, then wait for a card with it", c: "Send a short code first, and wait until it comes back" }, { e: "Come quickly, and leave again quickly", c: "Answer as fast as possible" }], a: 1,
      why: { e: "Somebody does live there: you. But only a person who is really there hears the word and can write it on a second card. Until then, only one singer has set out, and not the whole choir.", c: "The address does exist: it's the victim's. But only somebody who is really there can read the code and send it back. Until then, your answer stays as small as the question." } },
    start: { cards: 3, src: "you", guard: "top", asks: [] },
    inputs: [
      { k: "cards", n: { e: "Cards that Nick writes", c: "servers asked" }, t: "range", min: 1, max: 5 },
      { k: "src", n: { e: "Sender on the cards", c: "src" }, t: "pick", opts: [["you", { e: "your hut", c: "you" }], ["nick", { e: "Nick's house", c: "attacker" }]] },
      { k: "guard", n: { e: "Dara stands", c: "FILTER_AT" }, t: "pick", opts: [["top", { e: "at the top", c: "server" }], ["valley", { e: "in the valley", c: "provider" }]] },
      { k: "asks", n: { e: "Choirs that ask first", c: "ASK_FIRST" }, t: "many", opts: CH.map(x => [x.k, { e: x.n, c: x.k }]) },
    ],
    fix(n) { n.asks = ALL.filter(k => n.asks.includes(k)); return n; },
    tries: [
      { n: { e: "Dara goes down to the valley", c: "The provider filters" }, inp: { cards: 3, src: "you", guard: "valley", asks: [] } },
      { n: { e: "Five cards, and every choir asks first", c: "Five servers, and all of them ask first" }, inp: { cards: 5, src: "you", guard: "top", asks: ALL.slice() } },
      { n: { e: "Nick is honest: his own house is on the cards", c: "src is the attacker's own address" }, inp: { cards: 3, src: "nick", guard: "top", asks: [] } },
    ],
    random(r) { return { cards: 3 + Math.floor(r() * 3), src: r() < .15 ? "nick" : "you", guard: r() < .25 ? "valley" : "top", asks: ALL.filter(() => r() < .45) }; },
    hint: { e: "Dara, the card and the choirs can also be pressed in the picture. The number of cards can only be changed here.", c: "The filter, the packet and the servers can also be pressed in the picture. The number of servers can only be changed here." },
    code: inp => { const L = asked(inp).map(x => `"${x.k}": ${x.size}`), F = careful(inp).map(x => `"${x.k}"`).join(", ");
      return `import hmac

LINE = 24              # what your line carries in a second
SIZES = {${L.slice(0, 3).join(", ")}${L.length > 3 ? ",\n         " + L.slice(3).join(", ") : ""}}
ASK_FIRST = [${F}]${F.length > 20 ? "" : " ".repeat(Math.max(2, 9 - F.length)) + "# servers that send a cookie first"}
FILTER_AT = "${inp.guard === "top" ? "server" : "provider"}"${inp.guard === "top" ? "   # behind the line" : " # in front of the line"}

def cookie(server, src):
    key, to = b"private-" + server.encode(), src.encode()
    return hmac.new(key, to, "sha256").hexdigest()[:4]

def answer(server, src, proof=None):
    if server in ASK_FIRST and proof != cookie(server, src):
        return 1, cookie(server, src)      # stores nothing
    return SIZES[server], None

def one_second(src):
    sent, line = {"you": 0, "attacker": 0}, []
    for server in SIZES:
        size, word = answer(server, src)   # a small question
        if word and src == "attacker":     # he can read it
            size += answer(server, src, word)[0]
        sent[src] += size                  # it goes to src
        if src == "you" and FILTER_AT != "provider":
            line += [server] * min(size, LINE - len(line))
    if len(line) < LINE:
        line.append("customer")
    kept = [p for p in line if p == "customer"]
    return sent, line, kept`; },
    run(inp, add) {
      const own = inp.src === "nick", low = inp.guard === "valley", L = asked(inp), K = L.length, A = careful(inp), N = K > 3 ? 1 : 0, at = (...x) => x.map(l => l + N);
      const s = { cards: 0, seats: [], ready: [], spot: [], nickNow: [], lost: 0, home: 0, nick: 0, twice: 0, second: 0, plumber: null, back: false, log: [], T: 0, end: false };
      const go = (n, w) => n === 1 ? `1 ${w}` : `${n} ${w}s`;
      add(null, s, `${low ? "Your friend Dara has gone down to the valley and stands in front of the cable car." : "Your friend Dara waits for the plumber at the top."} ${low ? "Nick" : "Down in the valley, Nick"} ${own ? "would like to hear some songs himself this time" : "wants to play a trick on you"}. He has some cards, and a list of choirs that sing for anybody.`,
        `${low ? "Your provider filters what comes to you, in front of your line." : "Your server filters what comes in through your line."} An attacker has a list of servers that answer anybody. ${own ? "This time, he asks for himself." : "He wants to keep your customers out."}`);
      L.forEach((x, i) => {
        const ask = A.includes(x), [we, wc] = x.word[inp.src], left = SEATS - s.seats.length, first = A[0] === x; let q = null;
        s.cards = i + 1; s.ready = Array.from({ length: x.size }, (_, j) => `${i}-${j}`); s.spot = []; s.nickNow = [];
        add(at(19, 20), s, ...card(i, own));
        // who sets out: the whole choir, or one singer with a word
        const send = (n, to) => {
          const who = s.ready.splice(0, n); s.T += n;
          if (to === "nick") { s.nick += n; s.nickNow = who; }
          else if (to === "home") { s.home += n; s.spot = who; }
          else { s.seats.push(...who.slice(0, left)); s.spot = who.slice(left); s.lost += s.spot.length; }
          s.log.push([i, n, to === "seat" ? Math.min(n, left) : 0, ask ? we : "", ask ? wc : ""]);
        };
        if (ask) {
          const rest = x.size - 1, no = "nobody up there has a birthday";
          if (first) add(at(14), s, `The ${x.n} want to be sure first. One singer sets out alone, with a word: "${we}". The others only come when a second card arrives with this word on it.`,
            `${c(x.k)} is in ${c("ASK_FIRST")}, and this question brings no cookie. So it sends only 1 unit, the cookie ${c(wc)}, and wants to see it again before the big answer. It stores nothing: it can work the cookie out again.`);
          if (first && !own && !low && left) q = { q: { e: `Nick wants the other ${rest} ${x.n} to come too. Why doesn't he write a second card with the word on it?`, c: "The attacker wants the big answer as well. Why doesn't he send the cookie back?" },
            opts: [{ e: "He has no more cards", c: "UDP packets can't carry a cookie" }, { e: "The word is told at your hut, not at his house", c: "The cookie is sent to you, not to him" }, { e: "The choir doesn't read a second card", c: "The server answers each address only once" }], a: 1,
            why: { e: "The singer goes where the card says, and says the word there. Nick would have to be at your hut to hear it.", c: "The cookie goes to the address in src. The attacker isn't there, so he never sees it. And a real cookie is too long to guess." } };
          if (own) { send(x.size, "nick"); s.twice = i + 1; s.second++; add(first ? at(22, 15, 23) : at(14, 22, 15, 23), s, first ? `Nick is at home and hears it. So he writes "${we}" on a second card. Now the ${x.n} know that the wish really comes from there, and all ${x.size} sing for him.` : `The ${x.n} ask first too, this time with "${we}". Nick writes it on a second card, and ${x.size} more people sing for him.`,
            first ? `The attacker is at ${c("src")}, so he can read the cookie and send it back. It's right, and now the big answer comes: ${x.size} units, to himself.` : `${c(x.k)} sends a cookie first too: ${c(wc)}. The attacker sends it back and gets the big answer: ${x.size} units, to his own address.`); }
          else if (low) { send(1, "home"); add(first ? at(23, 24) : at(14, 23, 24), s, first ? `Dara stops the ${x.one}${i ? " as well" : ""}: ${no}. So no seat is taken, and nobody hears the word.` : `The ${x.n} ask first too. Dara sends their one singer home as well.`, first ? `The filter in front of your line drops this unit${i ? " as well" : ""}. So nobody ever sees the cookie.` : `${c(x.k)} sends a cookie first too, and the filter drops this unit as well.`); }
          else { send(1, "seat"); add(first ? at(21, 23, 24, 25) : at(14, 21, 23, 24, 25), s, !left ? `${first ? `The ${x.one} comes to the station` : `One ${x.one} comes too, with the word "${we}"`}, but the cable car is full already. So nobody ever hears the word.` : first ? `The ${x.one} says the word at your door. Nick doesn't hear it, so no second card comes, and the other ${rest} stay at home. That took 1 seat, not ${x.size}.` : `The ${x.n} ask first too: one singer, this time with the word "${we}". Nick doesn't hear this one either. 1 seat, not ${x.size}.`,
            !left ? `${first ? "" : `${c(x.k)} sends a cookie first too. `}The line is full already, so even this unit gets lost.` : first ? `The cookie goes to ${c("src")}, and that's you. The attacker never sees it, so he can't send it back, and the big answer never comes. That's 1 unit, not ${x.size}.` : `${c(x.k)} sends a cookie first too: ${c(wc)}. It goes to you again, and the attacker never sees it. 1 unit, not ${x.size}.`, q); }
          return;
        }
        const n = x.size;
        if (own) { send(n, "nick"); add(at(15, 23), s, i ? `${n} more people sing for Nick. Your cable car stays empty.` : `The Larks go by the card, as always. This time, ${n} singers stand in front of Nick's own house. The cable car stays empty.`,
          i ? `${n} more units go to the attacker. Your line stays empty.` : `The server goes by ${c("src")}, as always. This time, ${n} units go back to the attacker himself. Your line stays empty.`); return; }
        if (!i) q = { q: { e: "The Larks have read the card. Where do they go to sing?", c: "dns-1 has read the packet. Where does it send its answer?" }, opts: [{ e: "To Nick's house, because he wrote it", c: "To the computer that sent the packet" }, { e: "To your hut, because that's what the card says", c: "To the address that stands in src" }, { e: "Nowhere, because nobody has a birthday", c: "Nowhere, because you didn't ask" }], a: 1,
          why: { e: "The card is all they have. They can't see who wrote it, so they believe what it says.", c: "The packet is all it has. With UDP, nothing shows where it really came from, so the server believes src." } };
        if (low) { send(n, "home"); add(at(15, 23, 24), s, i ? `${i === 1 ? `The ${n} ${x.n} don't get past Dara either. They go home too.` : `Dara says the same to the ${n} ${x.n}. Not one seat is taken.`}` : `The card names your hut, so ${n} singers come to the station. But there stands Dara, and she knows that nobody up there has a birthday. They go home again.`,
          i ? `The ${n} units from ${c(x.k)} don't get past the filter either.` : `${c("src")} is you, so ${n} units set out for you. But your provider filters in front of your line. You haven't asked this server anything, so it drops them.`, q); return; }
        send(n, "seat"); const fit = Math.min(n, left), rest = n - fit, used = s.seats.length;
        add(at(15, 23, 24, 25), s, !fit ? `${n} ${x.n} come to the station as well, but no seat is left. They all have to stay in the valley.` : rest ? `${n} ${x.n} come to the station, but only ${go(left, "seat")} ${left === 1 ? "is" : "are"} left. The other ${rest === 1 ? "one has" : rest + " have"} to stay in the valley.`
            : i === 0 ? `They can only go by the card, and it names your hut. So ${n} singers get into the cable car. One card, ${n} seats.` : i === 1 ? `${n} more seats are gone. The Frogs aren't angry with you: they really believe that it's your birthday.` : `${n} more seats are gone: ${used} of ${SEATS}.`,
          !fit ? `${n} more units, but the line is full. All of them get lost.` : rest ? `${n} units set out, but only ${left} still ${left === 1 ? "fits" : "fit"} on your line. The other ${rest === 1 ? "one gets" : rest + " get"} lost in front of it.`
            : i === 0 ? `The server can only go by ${c("src")}, so the answer goes to you. One small question, ${n} units on your line: that's <b>amplification</b>.` : i === 1 ? `${n} more units. This server means no harm: it does what it's there for, and answers a question.` : `${n} more units: ${used} of ${SEATS} are used.`, q);
      });

      // the plumber comes last
      const used = s.seats.length, free = SEATS - used; s.ready = []; s.spot = []; s.nickNow = [];
      s.plumber = free ? "in" : "out";
      add(free ? at(26, 27) : at(26), s, !free ? "Now the plumber comes with her tools, straight from another job. No seat is left. Whoever comes first gets in, important or not. So she has to stay, and the pipe drips on."
          : low && !own ? "Now the plumber comes. She doesn't want to sing, so Dara lets her in. All 24 seats are still free." : `Now the plumber comes with her tools, straight from another job. ${free === SEATS ? "All 24 seats are free" : `${go(free, "seat")} ${free === 1 ? "is" : "are"} still free`}, so she gets in.`,
        !free ? "Now the packet of a real customer comes. No place is left on the line. A line doesn't know which packet is important, so this one gets lost as well."
          : low && !own ? "Now the packet of a real customer comes. It isn't an answer that you never asked for, so the filter lets it through. The whole line is free." : `Now the packet of a real customer comes. ${free === SEATS ? "The whole line is" : `${go(free, "unit")} ${free === 1 ? "is" : "are"} still`} free, so it gets through.`);
      if (used) {
        s.back = true; if (free) s.plumber = "up";
        add(at(28), s, free ? `At the top, Dara sends ${used === 1 ? "the singer" : used === 2 ? "both singers" : `all ${used} singers`} back down. The plumber may stay, and soon the pipe stops dripping.` : "Dara sends all 24 singers back down. Now it's quiet up here. But this was the last ride up, and the plumber is still in the valley. Dara stands at the wrong end.",
          free ? `Your server drops ${used === 1 ? "the unit" : `the ${used} units`} that it never asked for. The customer's packet stays.` : "The filter at your server drops all 24 units. But they have used the line already, and the customer's packet is still missing. The filter is at the wrong end.",
          free ? null : { q: { e: "At the top, Dara tells every singer: no birthday here, please go back. Does that help the plumber?", c: "Your server drops every answer that it never asked for. Does that help the customer?" },
            opts: [{ e: "Yes: now there are free seats", c: "Yes: now the line is free" }, { e: "Only if Dara is quick", c: "Only if the server is fast" }, { e: "No: the seats were taken on the way up", c: "No: they have come through the line already" }], a: 2,
            why: { e: "Whoever stands in front of Dara has already used a seat. She can spare you the singing, but she can't bring the seat back.", c: "Whatever your server drops has already come through the line. That saves the server some work, but it can't bring the place on the line back." } });
      } else s.plumber = "up";

      // the end: what did it, and what now
      s.end = true; const T = s.T, names = and(A.map(x => "the " + x.n)).replace("t", "T"), codes = and(A.map(x => c(x.k))), each = A.length > 1 ? " each" : "", all = A.length === K, saved = A.reduce((a, x) => a + x.size - 1, 0), needed = L.reduce((a, x) => a + x.size, 0) >= SEATS;
      const sum = own ? [`${T} people sing for Nick, and the plumber has the cable car to herself. So such a trick only works with a false sender. ${A.length ? "And with the right one, you still get your song: it only takes a second card." : "Now you: press the card to change it."}`, `${T + s.second} units went back to the attacker, and your line is free. So such an attack only works with a false ${c("src")}. ${A.length ? "And with the right one, you still get your answer: it only takes a second question." : "Now you: press the packet to change it."}`]
        : low ? ["It's the same Dara, but now she stands in front of the cable car. So Nick can write as many cards as he likes. Only: you can't do this from your hut. Somebody has to stand in the valley for you.", "It's the same filter, but now it's in front of the line. More questions don't help the attacker, as long as your provider's own lines are big enough. Only: your own server can't do this. Your provider or a special service has to do it for you."]
        : !free ? [`${num(K)} cards brought ${T} people, and every one of them is honest.${A.length ? ` ${names} sent only one singer${each}, but the cable car still filled up.` : ""} Now you: press Dara, the card or a choir, until the plumber gets a seat.`, `${num(K)} small questions brought ${T} units. They come from honest servers and not from the attacker: that's <b>reflection</b>.${A.length ? ` ${codes} sent only ${A.length > 1 ? "their cookies" : "the cookie"}, but the line still filled up.` : ""} Now you: press the filter, the packet or a server.`]
        : all ? [`${K === 1 ? "The card has cost you only one seat." : "Each card has cost you only one seat."} To fill the cable car, Nick would have to write 24 cards. That's a lot of work for a trick.`, `Each question brings only 1 unit now. The attacker gets no more out of ${K === 1 ? "this server" : "these servers"} than he puts in, so ${K === 1 ? "it doesn't" : "they don't"} make his flood any bigger now.`]
        : A.length ? [`${names} sent only one singer${each}. That saved ${saved} seats, ${needed ? "and it was enough for the plumber" : "but with only two cards, the plumber would have got one anyway"}. ${K < 5 ? "Can Nick still fill the cable car? Open <b>Change it</b> and give him more cards." : "Which choir matters most? Press one to let all its singers go again."}`, `${codes} sent only ${A.length > 1 ? "their cookies" : "the cookie"}. That saved ${saved} units, ${needed ? "and it was enough for the customer" : "but with only two questions, the customer would have got through anyway"}. ${K < 5 ? "Can the attacker still fill the line? Open <b>Change it</b> and let him ask more servers." : "Which server matters most? Press one to let it answer at once again."}`]
        : [`${K === 1 ? "One card wasn't" : "Two cards weren't"} enough: ${go(free - 1, "seat")} stayed free. But a card is quickly written. Open <b>Change it</b> and give Nick more of them.`, `${K === 1 ? "One question wasn't" : "Two questions weren't"} enough: ${go(free - 1, "unit")} stayed free. But a question is quickly sent. Open <b>Change it</b> and let the attacker ask more servers.`];
      const Q = own ? A.length ? { q: { e: "This time, the sender on Nick's card is right, and still a choir asked first. What did that cost him?", c: "This time, src is right, and still a server asked first. What did that cost the sender?" }, opts: [{ e: "One more card, and some time", c: "One more packet, and one more trip there and back" }, { e: "The song", c: "The answer" }, { e: "Nothing at all", c: "Nothing at all" }], a: 0,
          why: { e: "He had to wait for the singer and write a second card. That's a small price, because a false sender gets nothing at all.", c: "The cookie has to travel to him, and his second question back. That's a small price, because a false sender gets nothing at all." } } : null
        : low ? { q: { e: "Dara says the same words as at the top. Why do they only help down here?", c: "It's the same filter at both places. Why does it only help here?" }, opts: [{ e: "Down here, the singers believe her", c: "The provider knows all attackers" }, { e: "Here she says them before anybody takes a seat", c: "Here it works before the line is used" }, { e: "Fewer singers come down here", c: "Fewer packets get as far as the provider" }], a: 1,
          why: { e: "What runs out are the seats. So a no only helps before anybody sits down. After that, it only tidies up.", c: "What runs out is the line. So a filter only helps in front of it. Behind it, it only tidies up." } }
        : !free ? { q: { e: "Dara has written down the name of everybody who came up. Is the one who played the trick on her list?", c: "Your log shows the sender of every unit that came in. Is the attacker among them?" }, opts: [{ e: "Yes: one of the singers did it", c: "Yes: one of these addresses is his" }, { e: "Yes: they all did it together", c: "Yes: all of these servers belong to him" }, { e: "No: he never came up", c: "No: he never sent anything to you" }], a: 2,
          why: { e: "They only did what a card said. If you ban these choirs, you punish honest people, and Nick writes to others.", c: "These servers only answered a question. If you block them, you lock out honest servers, and the attacker asks others." } }
        : all && K > 1 ? { q: { e: "Now every choir asks first. How many cards does Nick need to fill all 24 seats?", c: "Now every server asks first. How many questions does the attacker need to fill the line?" }, opts: ["3, as before", "24", "It can't be done at all"], a: 1,
          why: { e: "Each card brings one singer, so it takes 24 cards for 24 seats. Before, three cards were enough.", c: "Each question brings 1 unit, so it takes 24 questions for 24 units. Before, three were enough." } } : null;
      add(at(29), s, ...sum, Q);
      return [{ you: own ? 0 : T, attacker: own ? T + s.second : 0 }, s.seats.map(k => L[+k.split("-")[0]].k).concat(free ? ["customer"] : []), free ? ["customer"] : [], L.map(x => x.word[inp.src][1])];
    },
    draw(s, { inp, code: C }) {
      const v = C ? 1 : 0, own = inp.src === "nick", low = inp.guard === "valley", L = asked(inp), K = L.length, S = [], used = s.seats.length, up = s.plumber === "up", full = used + (s.plumber === "in" || up ? 1 : 0), each = n => s.log.length ? +(n / (s.log.length + s.second)).toFixed(1) : "none yet";
      const sub = (k, x, y, t) => S.push({ s: "circle", k, x, y: y + 5, r: 0, v: t }), pic = (k, p, x, y, r, t, o) => S.push({ s: "pic", k, pic: p, x, y, r, ...(t === undefined ? {} : { v: t }), ...o });
      const seat = i => [99 + 28 * (i % 6), 35 + 27 * Math.floor(i / 6)], cx = i => 346 / K * (i + .5), CY = 228, spot = [226, 158], crowd = [60, 21];
      // the cable car with its seats, and the rope: in the code view, your line
      if (!C) S.push({ s: "line", k: "rope", a: [68, 11], b: [282, -5], cls: "dim" }, { s: "line", k: "hang", a: [169, 4], b: [169, 18], cls: "dim" });
      if (!C) S.push({ s: "poly", k: "ground", open: true, pts: [[0, 206], [262, 206], [275, 149], [346, 149]], cls: "dim" });
      S.push({ s: "poly", k: "car", pts: [[82, 19], [256, 19], [256, 132], [82, 132]], cls: s.plumber === "out" ? "bad" : "" });
      for (let i = full; i < SEATS; i++) S.push({ s: "circle", k: "e" + i, x: seat(i)[0], y: seat(i)[1], r: 6, cls: "dim" });
      // singers: at their choir, in a seat, on the platform, or in front of Nick's house
      const one = (k, x, y) => pic("p" + k, L[+k.split("-")[0]].pic[v], x, y, 22);
      s.ready.forEach(k => one(k, cx(+k.split("-")[0]), CY)); s.spot.forEach(k => one(k, ...spot)); s.nickNow.forEach(k => one(k, ...crowd)); s.seats.forEach((k, i) => one(k, ...seat(i)));
      // the valley on the left: Nick and his card
      pic("nick", C ? "laptop" : "man", own ? 18 : 39, 21, 32, C ? "attacker" : "Nick");
      if (s.nick) pic("sing", C ? "parcel" : "people", ...crowd, 30, C ? `got ${s.nick + s.second}` : `${s.nick} sing`);
      L.forEach((x, i) => { const there = i < s.cards; pic("card" + i, "letter", there ? cx(i) - 34 : 39, there ? CY - 12 : 89, 17); if (own && inp.asks.includes(x.k)) pic("again" + i, "letter", i < s.twice ? cx(i) - 34 : 39, i < s.twice ? CY + 7 : 89, 17); });
      pic("card", "letter", 39, 89, 30, undefined, { tap: "src", lbl: C ? `Change src. Now it is ${own ? "the attacker" : "you"}` : `Change the sender on the cards. Now it is ${own ? "Nick's house" : "your hut"}` });
      sub("from", 39, 124, C ? "src" : "from"); S.push({ s: "text", k: "sender", x: 39, y: 134, v: C ? own ? "attacker" : "you" : own ? "Nick" : "your hut" });
      // the top on the right: your hut, Dara or an empty place for her, and the plumber when she has made it
      pic("hut", C ? "server" : "house", 304, 22, 42, C ? "your server" : "your hut"); if (!C) pic("drip", up ? "tool" : "water", 337, 24, up ? 18 : 16);
      const D = low ? [110, 158] : [284, 93], E = low ? [284, 98] : [110, 164];
      S.push({ s: "circle", k: "empty", x: E[0], y: E[1], r: 15, tap: "guard", lbl: C ? "Move the filter here" : "Dara should stand here", v: low ? "here?" : C ? "filter here?" : "Dara here?" });
      pic("dara", C ? "shield" : "woman", ...D, 28, C ? "filter" : "Dara", { tap: "guard", lbl: C ? `Move the filter. Now it is ${low ? "at your provider" : "at your server"}` : `Move Dara. Now she stands ${low ? "in the valley" : "at the top"}` });
      if (s.back) sub("sent", 304, 139, C ? `${used} dropped` : `${used} sent back`);
      if (s.plumber) { const [x, y] = up ? [329, 93] : s.plumber === "in" ? seat(used) : [168, 158], sits = s.plumber === "in"; pic("plumber", C ? "phone" : "worker", x, y, sits ? 22 : 26, sits ? undefined : C ? "customer" : "plumber", sits ? {} : { cls: up ? "ok" : "bad" }); if (s.plumber === "out") sub("none", 168, 201, C ? "lost" : "no seat"); }
      if (s.lost || s.home) pic("spot", C ? "parcel" : "people", ...spot, 28, s.home ? C ? `${s.home} dropped` : `${s.home} go home` : C ? `${s.lost} lost` : `${s.lost} stay here`);
      // the choirs
      L.forEach((x, i) => { const a = inp.asks.includes(x.k); pic("c" + i, C ? "database" : "people", cx(i), CY, 30, C ? x.k : x.n, { tap: x.k, cls: s.ready.length && s.cards === i + 1 ? "on" : "", lbl: C ? `${x.k}: ${a ? "asks first" : "answers at once"}. Change it` : `The ${x.n}: ${a ? "one singer asks first" : "they all go at once"}. Change it` });
        sub("n" + i, cx(i), 274, C ? `${x.size} units` : `${x.size} singers`); sub("r" + i, cx(i), 288, a ? K > 3 || C ? "asks first" : "one asks first" : C ? "answers" : K > 3 ? "all go" : "all go at once"); });
      return [
        { t: "scene", k: "pic", cap: C ? `Your line: ${full} of ${SEATS} units used` : s.back || up ? `The last cable car has left: ${full} of ${SEATS} seats used` : `Today's last cable car: ${full} of ${SEATS} seats taken`, can: C ? "Press the filter, the packet or a server" : "Press Dara, the card or a choir", x: [0, 346], y: [0, 292], h: 306, down: true, mw: 480, shapes: S,
          alt: C ? `Your line: ${full} of ${SEATS} units used. The filter is ${low ? "in front of the line" : "at your server"}. ${s.plumber === "out" ? "The customer's packet is lost" : up ? "The customer has got through" : ""}` : `The cable car: ${full} of ${SEATS} seats taken. Dara stands ${low ? "in the valley" : "at the top"}. ${s.plumber === "out" ? "The plumber has no seat" : up ? "The plumber is at your hut" : ""}` },
        { t: "vars", k: "gain", more: true, cap: C ? "What the attacker gets for his questions" : "What Nick gets for his cards", items: C ? [["questions", s.cards + s.second], ["units sent", s.T + s.second], ["units for each question", each(s.T + s.second)]] : [["cards", s.cards + s.second], ["people on their way", s.T], ["people for each card", each(s.T)]] },
        { t: "table", k: "log", more: true, cap: C ? "Who has sent what" : "Which choir has done what", cols: C ? ["server", "answers to", "units", "on your line", "cookie"] : ["choir", "goes to", "people", "seats", "word"], empty: C ? "no answer yet" : "nobody yet",
          rows: s.log.map(([i, n, got, we, wc]) => ({ k: "r" + i, cells: [C ? L[i].k : L[i].n, own ? C ? "attacker" : "Nick" : C ? "you" : "your hut", C && own && wc ? n + 1 : n, got, (C ? wc : we) || "none"] })) },
      ];
    },
    tap(k, s, inp) {
      if (k === "guard") inp.guard = inp.guard === "top" ? "valley" : "top"; else if (k === "src") inp.src = inp.src === "you" ? "nick" : "you";
      else inp.asks = inp.asks.includes(k) ? inp.asks.filter(x => x !== k) : ALL.filter(x => x === k || inp.asks.includes(x));
      return { inp };
    },
    goals: [
      { n: { e: "Three cards with your hut on them, Dara at the top, and only one choir asks first: get the plumber a seat", c: "Three questions with your address, the filter at your server, and only one server asks first: get the customer through" }, ok: x => x.end && x.inp.src === "you" && x.inp.guard === "top" && x.inp.cards >= 3 && careful(x.inp).length === 1 && x.result[2].length === 1, by: { inp: { cards: 3, src: "you", guard: "top", asks: ["ntp-1"] } } },
      { n: { e: "Five cards with your hut on them, and still not one singer in the cable car", c: "Five questions with your address, and still not one unit of the answers on your line" }, ok: x => x.end && x.inp.src === "you" && x.inp.cards === 5 && x.result[1].length === 1, by: { inp: { cards: 5, src: "you", guard: "valley", asks: [] } } },
      { n: { e: "Get Nick a song from all five choirs, although every one of them asks first", c: "Get the attacker the big answer from all five servers, although every one of them asks first" }, ok: x => x.end && x.inp.src === "nick" && x.inp.cards === 5 && x.inp.asks.length === 5, by: { inp: { cards: 5, src: "nick", guard: "top", asks: ALL.slice() } } },
    ],
    think: ["A sender's name is a claim, not a proof. Ask of every message: <b>how do I know that it really comes from there?</b>", "Compare the size of a question with the size of its answer. If the answer is much bigger, and nobody has checked the sender, somebody can use you to flood others.", "Look for the part that gets full. A defence helps in front of it. Behind it, it only tidies up.", "Does your service answer over UDP? Keep the answer small until the sender has sent something back that only somebody at this address could read. QUIC does it like this: until then, it sends at most three times as much data as it has received."],
    life: ["You sign up for a newsletter, and first you get an email with a link to press. Without this step, anybody could fill your inbox with emails that you never wanted.", "The number on your phone's display can be false, just like the sender on a card. So if somebody says that they're from your bank, hang up and call the number on your own bank card.", "An app sends a code to your phone before it believes that this is your number. Only somebody who can read this phone's messages can type it in."],
    map: [["A card that asks for a song", "A small question to a server, sent over UDP"], ["The sender on the card", "<code>src</code>: the sender's address in the packet. Nobody has checked it"], ["A choir that sings for anybody", "An open server that answers anybody, for example for DNS or NTP"], ["All its singers", "The big answer: <code>SIZES[server]</code>"], ["24 seats in the cable car", "<code>LINE</code>: what your line to the internet carries in a second"], ["The plumber", "The packet of a real customer"], ["Dara at the top, or in the valley", "<code>FILTER_AT</code>: your own server behind the line, or your provider in front of it"], ["One singer comes first, with a word", "<code>cookie(server, src)</code>: small, and only somebody at this address can read it"]],
    limit: "All sizes are invented. Real answers can be dozens of times as long as the question, and thousands of servers send them second after second. That can even fill the lines of a small provider, so big networks take such a flood in at many places at once. A provider can't know so exactly which answers you asked for: its filter goes by kind, size and number. Here the plumber always comes last. On a real line, all packets are mixed, so a few of the real ones get through by chance. A real cookie is longer and only counts for a short time. DNS servers can also say \"too long, ask again over TCP\": TCP begins with a handshake, and a false sender can't finish it. And at the very start, every provider could stop packets from its own customers that carry a foreign sender. Many do, but not all.",
    py: inp => `[*one_second("${inp.src === "you" ? "you" : "attacker"}"), [cookie(s, "${inp.src === "you" ? "you" : "attacker"}") for s in SIZES]]`,
  });
})();
// ==== sec.zerotrust ====
// Where a message comes from doesn't show who sends it: a stranger with Sam's lost phone gets the door code, Sam with a new number gets nothing, and the learner gives each of three things a better rule.
(() => {
  const c = t => `<code>${t}</code>`, num = n => ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven"][n], RU = ["all", "known", "ask", "not"];
  // the rules, and the three things that people ask for: [everyday, code]
  const RULE = { all: ["anybody", "public"], known: ["known numbers", "network"], ask: ["ask back first", "passkey"], not: ["ask back, not Sam", "passkey, hr"] };
  const TH = {
    dinner: { n: ["dinner time", "menu"], pic: ["pan", "plate"], tell: "Dinner is at seven." },
    code: { n: ["door code", "admin"], pic: ["door", "terminal"], tell: "The door code is 4071." },
    party: { n: ["Saturday", "salaries"], pic: ["gift", "coins"], tell: "A surprise party for Sam! Please bring balloons." },
  };
  // the phones: known: the number is in your phone's list. says: who it claims to be
  const PH = {
    sam1: { y: 34, known: true, name: "Sam", n: ["Sam's", "laptop-7"], says: "sam", ip: "10.1.0.7" }, kim: { y: 90, known: true, name: "Kim", n: ["Kim's", "laptop-9"], says: "kim", ip: "10.1.0.9" },
    sam2: { y: 168, known: false, name: "new number", n: ["new", "laptop-12"], says: "sam", ip: "203.0.113.5" }, own: { y: 224, known: false, name: "new number", n: ["new", "pc-1"], says: "sam", ip: "198.51.100.4" },
  };
  const NEW = "It's Sam, with a new number! What's the door code?";
  // the day: from which phone, who really writes, what they ask for, and ok: whether they should get it
  const DAY = [
    { at: "9:00", from: "sam1", by: "sam", th: "dinner", ok: true, v: "When is dinner?" },
    { at: "10:00", from: "sam1", by: "sam", th: "party", ok: false, v: "What's going on this Saturday?" },
    { at: "11:00", from: "kim", by: "kim", th: "party", ok: true, v: "What shall I bring on Saturday?" },
    { at: "12:10", from: "sam1", by: "thief", th: "code", ok: false, v: "I'm at the door. What's the code?" },
    { at: "14:00", from: "sam2", by: "sam", th: "code", ok: true, v: NEW },
    { at: "14:01", from: "own", by: "thief", th: "code", ok: false, v: NEW },
    { at: "15:00", from: "sam2", by: "sam", th: "dinner", ok: true, v: "And when is dinner?" },
  ];
  // the real thing: one decision for each message, with today's rule for what is asked for
  const decide = (m, inp, lost) => {
    const p = PH[m.from], r = inp[m.th];
    if (lost && m.from === "sam1") return { yes: false, why: "lost" };
    if (r === "all") return { yes: true, why: "all" };
    if (r === "known") return { yes: p.known, why: p.known ? "known" : "unknown" };
    if (r === "not" && p.says === "sam") return { yes: false, why: "not" };
    const right = m.by === p.says; return { yes: right, why: right ? "right" : "wrong", asked: true };
  };
  const LINES = { lost: [12, 13], all: [14, 15], known: [16, 17, 18], unknown: [16, 17, 18], not: [19, 20], right: [21], wrong: [21] };

  // what happens to each message, and why: [everyday, code]
  const SAY = [
    { in: ["Nine o'clock. Sam is out for a walk. She writes from her own phone and wants to know when dinner is.", "Nine o'clock. Sam is in a café. Through the VPN, her laptop has an address inside the network: 10.1.0.7. She opens the canteen's menu."],
      all: ["Anybody may know that, says your rule. So your phone answers at once. It does no harm if a stranger hears it too.", `The rule is ${c("public")}, so ${c("decide")} returns allow at once. A menu does no harm, whoever reads it.`],
      known: ["Your phone knows this number, so it answers. This time, that's fine.", "10.1.0.7 is inside the network, so it's allow. This time, that's fine."],
      right: ["Your phone asks something that only Sam and you know. She gives the right answer, so it's really her. That's a lot of fuss about a dinner time.", `The rule wants a ${c("passkey")}, so Sam puts her finger on the sensor. It's really her, so it's allow. That's a lot of fuss about a menu.`],
      not: ["Not for Sam, says your rule. So she doesn't hear when dinner is, and that helps nobody.", `The rule wants somebody from ${c("HR")}, and Sam isn't on that list. So she can't even see what's for lunch.`] },
    { in: ["Ten o'clock. Sam asks what's going on this Saturday. It's her birthday, and all of you are planning a surprise party for her.", "Ten o'clock. Sam is curious and opens the list of everybody's salaries. She's a developer, so that's none of her business."],
      all: ["Anybody may know that, says your rule. So your phone tells Sam about her own surprise party.", `The rule is ${c("public")}, so it's allow, and Sam reads what everybody earns.`],
      known: ["It really is Sam, on her own phone, and your phone knows the number. Still it's a mistake: now she knows about her own surprise party.", "It really is Sam, on her own laptop, inside the network. Still it's a mistake: now she knows what everybody earns."],
      right: ["Your phone asks first. Sam knows the answer, so it really is her. Still it's a mistake: now she knows about her own surprise party.", "Sam's passkey is right, so it really is her. Still it's a mistake: now she knows what everybody earns."],
      not: ["Not for Sam, says your rule, even if it really is her. So the party stays a surprise.", `This rule also asks: may Sam do this? She isn't in ${c("HR")}, so it's deny, even if it really is her. That's <b>least privilege</b>.`] },
    { in: ["Eleven o'clock. Kim is helping with the party. He wants to know what he should bring on Saturday.", "Eleven o'clock. Kim works in HR, the team for contracts and pay. He needs the list of salaries."],
      all: ["Anybody may know that, so Kim gets his answer.", `The rule is ${c("public")}, so it's allow, and Kim can do his work.`],
      known: ["Your phone knows Kim's number, so he gets his answer. That's right: he needs it.", "10.1.0.9 is inside the network, so it's allow. That's right: he needs the list."],
      right: ["Your phone asks something that only Kim and you know. He gives the right answer, so your phone tells him.", "Kim's passkey is right, so it's allow, and he can do his work."],
      not: ["Your phone asks something that only Kim and you know. He gives the right answer, and he isn't Sam. So your phone tells him.", `Kim is in ${c("HR")}, and his passkey is right. So it's allow, and he can do his work.`] },
    { in: ["The stranger writes to you from Sam's phone: \"I'm at the door. What's the code?\" On your phone, that's a message from Sam.", `The thief opens the old admin panel, the page from which all servers are run. The request comes from 10.1.0.7, and the user is "sam", because Sam is still logged in on this laptop.`],
      lost: ["This phone was reported lost, so it gets no answer any more. What counts is what's true now, not what was true this morning.", `laptop-7 is in ${c("stolen")}, so it's deny. ${c("decide")} runs anew for each request: what counts is what's known now, not what was right this morning.`],
      all: ["Anybody may know the door code, says your rule. So the stranger gets it.", `The rule is ${c("public")}, so it's allow, and the thief is in the admin panel.`],
      known: ["Your phone knows this number, so it tells him the code. But a number only shows which phone it is. It doesn't show who is holding it.", "10.1.0.7 is inside the network, so it's allow. But an address only shows where a request comes from. It doesn't show who is sitting there."],
      wrong: ["Your phone asks what you two fished out of the soup last night. Nothing on Sam's phone says that, so the stranger can't know it: no code for him.", "The rule wants a passkey. The thief has the laptop, but he doesn't have Sam's finger. So it's deny, although the address is inside."],
      not: ["Not for Sam, says your rule, so the stranger doesn't get the code. But what about the real Sam?", `The rule wants somebody from ${c("HR")}, and "sam" isn't on that list. So it's deny. But what about the real Sam?`] },
    { in: ["Two o'clock. Sam has bought a new phone, so her number is new. She's standing at the door and has forgotten the code.", "Two o'clock. Sam has got a new laptop and works at home. She needs the admin panel, and her address is 203.0.113.5. That's outside."],
      all: ["Anybody may know the code, so Sam gets in. And so does everybody else who asks.", `The rule is ${c("public")}, so Sam gets in. And so does everybody else who asks.`],
      right: ["Your phone asks about the soup. \"Your glasses!\", writes Sam. So she gets the code, although your phone has never seen this number.", "Sam confirms it with her finger on her phone, and the passkey is right. So it's allow, although the address is outside."],
      not: ["Not for Sam, says your rule, even if it really is her. So she has to wait at the door until you're back from swimming.", `The rule wants somebody from ${c("HR")}, and Sam isn't on that list. So she can't do her work.`] },
    { in: ["A minute later, the same words come from another new number. But this time it's the stranger, on his own phone.", `A minute later, the same request comes from 198.51.100.4: user "sam", with the right password. But it's the thief, on his own computer.`],
      all: ["Anybody may know the code, so the stranger gets it here too.", `The rule is ${c("public")}, so the thief gets in from here too.`],
      unknown: ["Your phone doesn't know this number either, so it says no. This time that's right. But the real Sam got the same answer: your rule can't tell the two apart.", `This address is outside as well, so it's deny. This time that's right. But the real Sam got the same answer: the rule can't tell the two apart.`],
      wrong: ["Your phone asks about the soup. \"No idea. I'm in a hurry!\", writes the stranger. That's not the right answer, so he gets no code.", "The thief has found the password on Sam's laptop, but he doesn't have the passkey. So it's deny."],
      not: ["Not for Sam, says your rule. So somebody who only claims to be Sam gets nothing either.", `The user is "sam", and "sam" isn't in ${c("HR")}. So it's deny.`] },
    { in: ["Three o'clock. Sam is hungry. She writes from her new number again and wants to know when dinner is.", "Three o'clock. Sam is still at home, and she wants to see tomorrow's menu."],
      all: ["Anybody may know that, so Sam gets her answer at once. No questions, no fuss, no harm.", `The rule is ${c("public")}, so it's allow at once. No questions, no fuss, no harm.`],
      unknown: ["Your phone doesn't know this number, so Sam doesn't even hear when dinner is. And what harm would it have done?", "The address is outside, so it's deny, even for a menu. And what harm would it have done?"],
      right: ["Your phone asks about the soup again. Sam knows it and gets her answer, but by now she's a bit annoyed.", "Sam has to use her passkey for a menu as well. It's allow, but by now she's a bit annoyed."],
      not: ["Not for Sam, says your rule. So she'll be late for dinner, and that helps nobody.", `The rule wants somebody from ${c("HR")}, so Sam can't see the menu, and that helps nobody.`] },
  ];

  PLAY({
    id: "sec.zerotrust",
    name: { e: "Your phone says it's Sam. Is it really Sam?", c: "Inside the network: is that a proof?" },
    story: { e: "Holiday with friends. You go swimming, and your phone answers messages for you. So far, it trusts every number that it knows.", c: "Three apps in a company. So far, each one trusts every request from inside the network, from the office or through the VPN." },
    task: { e: "Count the mistakes of your old rule. Then press dinner, door code and Saturday to give each a better one.", c: "Count the wrong answers of the old rule. Then press the apps to give each one a better rule." },
    press: { e: "Press dinner time, door code or Saturday for another rule. Press Sam's phone to report it lost.", c: "Press an app for another rule in POLICY. Press laptop-7 to report it stolen." },
    watch: { e: "Who gets an answer that they shouldn't have? And who needs one and gets nothing?", c: "Who gets an allow that they shouldn't have? And who needs one and gets a deny?" },
    got: { e: "A number shows which phone is writing, not who is holding it. So each thing needs its own rule: how sure must I be who this is? And may this person know it?", c: "An address shows where a request comes from, not who sends it. So each app gets its own rule, and each request is decided anew: who is it, with which device, and may this person do this?" },
    quiz: { q: { e: "\"Hi, it's me! My phone is broken, this is my new number. I need money, quickly!\" What do you do?", c: "A thief has taken over a printer in your office. From there, he tries to open the admin panel. Which rule stops him?" },
      opts: [{ e: "Send it: it sounds just like my friend, and it's urgent", c: "Only addresses from the office get in" }, { e: "Call the old number, or ask something only we two know", c: "Only an admin with a passkey gets in" }, { e: "Ask back: \"Is it really you?\"", c: "Only requests in working hours get in" }], a: 1,
      why: { e: "Words are easy to copy, and hurry is part of the trick. A yes to \"Is it really you?\" costs a liar nothing. But he can't know what only you two know.", c: "The printer is in the office, so its address is fine. And a thief can come at ten in the morning too. But there is no admin's passkey in a printer, so this rule stops him, wherever he comes from." } },
    start: { dinner: "known", code: "known", party: "known", lost: "no" },
    inputs: [
      ...["dinner", "code", "party"].map(k => ({ k, n: { e: TH[k].n[0][0].toUpperCase() + TH[k].n[0].slice(1), c: TH[k].n[1] }, t: "pick", opts: RU.map(r => [r, { e: RULE[r][0], c: RULE[r][1] }]) })),
      { k: "lost", n: { e: "Sam's phone is reported lost", c: "laptop-7 is reported stolen" }, t: "pick", opts: [["no", "no"], ["yes", "yes"]] },
    ],
    tries: [
      { n: { e: "Tell everybody everything", c: "Everything is public" }, inp: { dinner: "all", code: "all", party: "all", lost: "no" } },
      { n: { e: "Ask back, but only for the door code", c: "A passkey, but only for admin" }, inp: { dinner: "known", code: "ask", party: "known", lost: "no" } },
      { n: { e: "Ask back every time", c: "A passkey for everything" }, inp: { dinner: "ask", code: "ask", party: "ask", lost: "no" } },
    ],
    random(r) { const p = L => L[Math.floor(r() * L.length)]; return { dinner: p(RU.slice(0, 3)), code: p(RU), party: p(["known", "ask", "not"]), lost: r() < .3 ? "yes" : "no" }; },
    hint: { e: "You can also press the three things and Sam's phone in the picture. <b>Details</b> shows the whole day as a table.", c: "You can also press the apps and laptop-7 in the picture. <b>Details</b> shows the whole day as a log." },
    code: inp => `from ipaddress import ip_address, ip_network

INSIDE = ip_network("10.0.0.0/8")   # office and VPN
HR = {"kim"}                        # who works with salaries
POLICY = {"menu": "${RULE[inp.dinner][1]}",
          "admin": "${RULE[inp.code][1]}",
          "salaries": "${RULE[inp.party][1]}"}
stolen = set()                      # reported devices

def decide(req):                    # runs for each request
    rule = POLICY[req["app"]]
    if req["device"] in stolen:
        return "deny"
    if rule == "public":
        return "allow"
    if rule == "network":           # only asks: from where?
        inside = ip_address(req["ip"]) in INSIDE
        return "allow" if inside else "deny"
    if rule == "passkey, hr" and req["user"] not in HR:
        return "deny"               # who it is isn't enough
    return "allow" if passkey(req) else "deny"

def report(device):
    stolen.add(device)`,
    run(inp, add) {
      const s = { i: -1, noon: false, chat: [], marks: { sam1: [], kim: [], sam2: [], own: [] }, bad: 0, asked: 0, log: [], end: false }, lost = inp.lost === "yes", same = inp.dinner === inp.code && inp.code === inp.party;
      add(null, s, same ? `So far, you have one rule for everything: ${{ all: "anybody may know it", known: "the numbers that your phone knows get an answer, all others don't", ask: "your phone asks back every time", not: "your phone asks back, and Sam gets nothing" }[inp.code]}. Seven messages will come today.` : "Each of the three things has its own rule: who may know it? Your phone follows these rules exactly. Seven messages will come today.",
        `${same ? `So far, all three apps have the same rule: ${c(RULE[inp.code][1])}.` : `Each app has its own rule in ${c("POLICY")}.`} ${c("decide")} runs for each request. Seven of them will come today.`);
      const D = DAY.map((m, i) => decide(m, inp, lost && i > 2));
      DAY.forEach((m, i) => {
        if (i === 3) {
          s.noon = true; s.i = -1; s.chat = [];
          add(lost ? 24 : null, s, `Twelve o'clock. Sam has left her phone on the bus, and it wasn't locked. A stranger has it now. ${lost ? "But it's reported lost at once, and your phone hears about it." : "Your phone doesn't know anything about that."}`,
            `Twelve o'clock. Sam looks away for a moment, and a thief takes her laptop. It isn't locked, and the VPN is still connected. So its address is still 10.1.0.7. ${lost ? `But Sam reports it at once, and now it's in ${c("stolen")}.` : "Nobody has reported it."}`);
        }
        const d = D[i], p = PH[m.from], T = TH[m.th], S = SAY[i], kim = m.from === "kim", good = d.yes === m.ok; let q = null;
        s.i = i; s.chat = [{ k: i + "a", who: [p.name, p.ip], v: [m.v, `user ${p.says}: open ${T.n[1]}`] }];
        add(11, s, ...S.in);
        if (i === 3 && d.why === "known") q = { q: { e: "You know who is writing. Your phone goes by the number. What does it find out about this message?", c: "You know who is sitting there. The rule goes by the address. What does it find out about this request?" },
          opts: [{ e: "That it was written by Sam", c: "That it was sent by Sam" }, { e: "That it comes from Sam's number", c: "That it comes from inside the network" }, { e: "That it was written by a stranger", c: "That it was sent by a thief" }], a: 1,
          why: { e: "It looks the number up in its list and finds it, and that's all. Since this morning, another hand is holding the phone, but your rule never asks about that.", c: "It checks whether the address is inside, and it is. That's all. Since this morning, somebody else is sitting at the laptop, but the rule never asks about that." } };
        if (i === 3 && d.why === "lost") q = { q: { e: "The same phone, the same number, the same name as this morning. What does your phone do now?", c: "The same laptop, the same address, the same user as this morning. What does <code>decide</code> do now?" },
          opts: [{ e: "The same as this morning", c: "The same as this morning" }, { e: "It gives no answer, whatever the rule says", c: "It returns deny, whatever the rule says" }], a: 1,
          why: { e: "It looks at each message anew, with everything that it knows at this moment. And now it knows that this phone is lost.", c: "It looks at each request anew, with everything that is known at this moment. And now laptop-7 is in stolen." } };
        if (i === 4 && inp.code === "ask") q = { q: { e: "Your phone has never seen this number. Does Sam get the code?", c: "This address isn't inside the network. Does Sam get in?" }, opts: [{ e: "No: strange numbers can't be trusted", c: "No: outside is outside" }, { e: "Yes, if she answers the question", c: "Yes, if her passkey is right" }, { e: "Yes, because the message says it's Sam", c: "Yes, because the user is sam" }], a: 1,
          why: { e: "For this rule, the number doesn't count, neither for her nor against her. What counts is what only Sam and you know.", c: "For this rule, the address doesn't count, neither for her nor against her. What counts is what only Sam has." } };
        if (i === 5 && ["known", "all"].includes(inp.code)) q = { q: { e: "Two messages, word for word the same. What could show you which one is really from Sam?", c: "Two requests, with the same user and the same right password. What could show which one is really from Sam?" },
          opts: [{ e: "Sam's message came first", c: "Sam's request came first" }, { e: "A question that only Sam can answer", c: "Something that only Sam has, such as a passkey" }, { e: "One of the numbers looks strange", c: "One of the addresses looks strange" }], a: 1,
          why: { e: "Words can be copied, and a new number doesn't show who is writing. But what you two fished out of the soup last night, only Sam and you know.", c: "A password can be copied, and an address doesn't show who is sitting there. A passkey is a secret key on Sam's own devices: she can't even type it into a false page by mistake." } };
        // the answer
        if (d.asked) { s.asked++; s.chat = []; s.chat.push({ k: i + "q", me: true, v: [kim ? "First a question: what did we two break yesterday?" : "First a question: what did we two fish out of the soup last night?", "passkey, please"] }, { k: i + "r", who: [p.name, p.ip], v: d.yes ? [kim ? "The blue cup!" : "Your glasses!", "signed with the passkey"] : ["No idea. I'm in a hurry!", "no signature"] }); }
        s.chat.push({ k: i + "z", me: true, cls: good ? "" : "bad", v: d.yes ? [T.tell, "allow"] : [{ lost: "This phone was reported lost. No answer.", unknown: "I don't know this number. No answer.", not: "I can't tell you anything about that.", wrong: "Then I can't help you." }[d.why], "deny"] });
        s.marks[m.from].push([m.th, d.yes, good]); if (!good) s.bad++; s.log.push([i, d.yes, good]);
        const say = i === 4 && d.why === "unknown" ? D[3].yes ? ["Your phone doesn't know this number, so it says no. A stranger has got the code, and the real Sam is standing at the door.", "203.0.113.5 isn't inside the network, so it's deny. The thief is in the admin panel, and the real Sam is locked out."] : ["Your phone doesn't know this number, so it says no. The real Sam is standing at the door and can't get in.", "203.0.113.5 isn't inside the network, so it's deny. The real Sam is locked out, and she can't do her work."]
          : kim && inp.party === "not" ? S.not : S[d.why];
        add(kim && inp.party === "not" ? [19, 21] : LINES[d.why], s, ...say, q);
      });

      // the end: how many mistakes, and which one to repair first
      s.end = true; s.i = -1; s.chat = [];
      const n = s.bad, leak = D[3].yes || D[5].yes, shut = !D[4].yes, told = D[1].yes, hungry = !D[0].yes || !D[6].yes, one = n === 1, many = `${num(n)} ${one ? "mistake" : "mistakes"} in seven messages`, manyc = `${num(n)} wrong ${one ? "answer" : "answers"} to seven requests`, w = n > 1 ? "The worst one" : "It's this one";
      const sum = !n ? [`No mistake at all, and your phone asked back ${s.asked} times. Look at your rules: none of them asks for a known number any more.${s.asked > 3 ? " Can you do it with only three questions?" : " And your phone only asks when it matters."}`, `No wrong answer, and ${s.asked} times a passkey was needed. Look at ${c("POLICY")}: no rule asks for the address any more. That's the core idea of <b>zero trust</b>.${s.asked > 3 ? " Can you do it with only three passkeys?" : ""}`]
        : leak ? [`${many}. ${w}: your phone told a stranger the door code, ${inp.code === "all" ? "because anybody may know it" : "because it knew the number"}. Now you: press the door code to give it a better rule.`, `${manyc}. ${w}: the thief got into the admin panel, ${inp.code === "all" ? "because it's public" : "because his address was inside"}. Now you: press ${c("admin")} to give it a better rule.`]
        : shut ? [`${many}. ${w}: the real Sam didn't get the door code, ${inp.code === "known" ? "because her number is new" : "because your rule says: not for Sam"}. Now you: press the door code to give it a better rule.`, `${manyc}. ${w}: the real Sam didn't get into the admin panel, ${inp.code === "known" ? "because her address is outside" : `because she isn't in ${c("HR")}`}. Now you: press ${c("admin")} to give it a better rule.`]
        : told ? [`${many}. The door code is safe now. But Sam knows about her party, ${{ all: "because anybody may know it", known: "because your phone knows her number", ask: "because she could prove that she's Sam" }[inp.party]}. Now you: press Saturday to give it a better rule.`, `${manyc}. The admin panel is safe now. But Sam has read the salaries, ${{ all: "because they're public", known: "because her address was inside", ask: "because she could prove that she's Sam" }[inp.party]}. Now you: press ${c("salaries")} to give it a better rule.`]
        : [`${many}. The code and the party are safe now. But Sam didn't hear when dinner is, and that wouldn't have harmed anybody. Now you: press dinner time to give it a better rule.`, `${manyc}. The admin panel and the salaries are safe now. But Sam couldn't see the menu, and that wouldn't have harmed anybody. Now you: press ${c("menu")} to give it a better rule.`];
      const Q = n && ["known", "all"].includes(inp.party) ? { q: { e: "Suppose your phone asks back every single time. Which mistake is still there?", c: "Suppose every request needs a passkey. Which wrong answer is still there?" }, opts: [{ e: "A stranger hears the door code", c: "The thief gets into the admin panel" }, { e: "Sam finds out about her party", c: "Sam reads the salaries" }, { e: "None: asking back repairs everything", c: "None: a passkey repairs everything" }], a: 1,
          why: { e: "Sam can answer every question, because it really is her. But who she is doesn't tell you what she may know. That's a question of its own.", c: "Sam's passkey is right, because it really is her. But who she is doesn't say what she may do. These are two questions: authentication asks who you are, authorisation asks what you may do." } }
        : !n && s.asked > 3 ? { ...(inp.dinner === "ask" ? { q: { e: "Which question could your phone leave out, and nobody would be harmed?", c: "Which app could do without a passkey, and nobody would be harmed?" }, opts: [{ e: "The one before the door code", c: "admin" }, { e: "The one before dinner time", c: "menu" }, { e: "The one before Saturday", c: "salaries" }], a: 1 }
          : { q: { e: "Why doesn't your phone ask back before it says when dinner is?", c: "Why is the menu public, and not behind a passkey as well?" }, opts: [{ e: "Because a question costs time, and dinner is no secret", c: "Because a passkey costs time, and a menu is no secret" }, { e: "Because Sam would forget the answer", c: "Because a passkey wears out" }, { e: "Because strangers have to know about dinner", c: "Because strangers have to see the menu" }], a: 0 }),
          why: { e: "The more harm a mistake can do, the stronger the proof has to be. If you ask too often, people soon answer without thinking.", c: "The more harm a mistake can do, the stronger the proof has to be. If you ask too often, people soon confirm everything, without looking what it is." } } : null;
      add(null, s, ...sum, Q);
      return [D.map(d => d.yes ? "allow" : "deny"), s.asked];
    },
    draw(s, { inp, code: C }) {
      const v = C ? 1 : 0, S = [], m = DAY[s.i], lost = inp.lost === "yes" && s.noon, pic = (k, p, x, y, r, t, o) => S.push({ s: "pic", k, pic: p, x, y, r, ...(t === undefined ? {} : { v: t }), ...o }), text = (k, x, y, t) => S.push({ s: "text", k, x, y, v: t }), sub = (k, x, y, t) => S.push({ s: "circle", k, x, y: y + 5, r: 0, v: t });
      // the phones: those whose number you know are in a box
      S.push({ s: "poly", k: "box", pts: [[0, 12], [202, 12], [202, 130], [0, 130]] });
      text("t1", 101, 1, C ? "inside the network" : "numbers you know"); text("t2", 101, 141, C ? "outside" : "other numbers"); if (!s.noon) sub("nobody", 101, 172, C ? "no request yet" : "nobody yet");
      const seen = { sam1: true, kim: true, sam2: s.log.length > 4 || s.i === 4, own: s.log.length > 5 || s.i === 5 };
      for (const [k, p] of Object.entries(PH)) {
        if (!seen[k]) continue;
        pic("d-" + k, C ? k === "own" ? "desktop" : "laptop" : "phone", 26, p.y, 26, undefined, k === "sam1" ? { tap: "lost", cls: lost ? "bad" : "", lbl: C ? `laptop-7 is ${inp.lost === "yes" ? "" : "not "}reported as stolen. Change it` : `Sam's phone is ${inp.lost === "yes" ? "" : "not "}reported lost. Change it` } : {}); sub("l-" + k, 26, p.y + 34, k === "sam1" && lost ? C ? "stolen" : "lost" : p.n[v]);
        s.marks[k].forEach(([th, yes, good], i) => pic(`m-${k}-${i}`, yes ? TH[th].pic[v] : "hand", 112 + 36 * i, p.y, 19, good ? undefined : "wrong", good ? {} : { cls: "bad" }));
      }
      const at = k => PH[k].y, who = (k, p, y, t) => { pic(k, p, 70, y, 26, undefined, m && ({ sam: "sam", kim: "kim", thief: m.from === "own" ? "thief2" : "thief" })[m.by] === k ? { cls: "on" } : {}); sub("n" + k, 70, y + 34, t); };
      who("sam", "woman", s.noon ? at("sam2") : at("sam1"), "Sam"); who("kim", "man", at("kim"), "Kim");
      if (s.noon) who("thief", "thief", at("sam1"), C ? "thief" : "stranger"); if (seen.own) who("thief2", "thief", at("own"), C ? "thief" : "stranger");
      // the three things, each with its rule
      text("t3", 278, 1, C ? "POLICY" : "Who may know it?");
      Object.entries(TH).forEach(([k, t], i) => { const y = 40 + 84 * i; pic("th-" + k, t.pic[v], 230, y, 30, undefined, { tap: k, cls: m && m.th === k ? "on" : "", lbl: `${t.n[v]}: ${RULE[inp[k]][v]}. ${C ? "Change this rule" : "Change the rule"}` }); text("n-" + k, 304, y - 9, t.n[v]); sub("r-" + k, 304, y + 11, RULE[inp[k]][v]); });
      const items = s.chat.map((x, j) => ({ k: x.k, me: x.me, cls: x.cls, who: x.me ? j && s.chat.length > 2 ? "" : C ? "decide" : "your phone" : x.who[v], v: x.v[v] })), count = C ? `Wrong answers: ${s.bad}. Passkeys: ${s.asked}` : `Mistakes: ${s.bad}. Asked back: ${s.asked}`;
      return [
        { t: "scene", k: "pic", cap: s.log.length ? `${C ? "Request" : "Message"} ${s.end ? 7 : m ? s.i + 1 : s.log.length} of 7. ${count}` : C ? "No request yet" : "Nobody has written yet", can: C ? "Press an app or laptop-7" : "Press dinner, code, Saturday or Sam's phone", x: [0, 346], y: [0, 264], h: 278, down: true, mw: 480, shapes: S,
          alt: `${s.log.map(([i, yes, good]) => `${DAY[i].at}: ${{ sam: "Sam", kim: "Kim", thief: C ? "the thief" : "the stranger" }[DAY[i].by]}, ${TH[DAY[i].th].n[v]}: ${yes ? C ? "allow" : "answer" : C ? "deny" : "no answer"}${good ? "" : ", wrong"}`).join(". ") || "Nobody has asked yet"}` },
        ...(items.length ? [{ t: "chat", k: "chat", items }] : []),
        { t: "table", k: "log", more: true, cap: C ? "The log of the day" : "The whole day", cols: C ? ["from", "really", "app", "answer", "ok"] : ["time", "really from", "wants", "gets it", "right?"], empty: C ? "no request yet" : "no message yet",
          rows: s.log.map(([i, yes, good]) => { const x = DAY[i], by = { sam: "Sam", kim: "Kim", thief: C ? "thief" : "stranger" }[x.by]; return { k: "r" + i, cls: good ? "" : "bad", cells: C ? [PH[x.from].known ? "inside" : "outside", by, TH[x.th].n[1], yes ? "allow" : "deny", good ? "yes" : "no"] : [x.at, by, TH[x.th].n[0], yes ? "yes" : "no", good ? "right" : "wrong"] }; }) },
      ];
    },
    tap(k, s, inp) { if (k === "lost") inp.lost = inp.lost === "yes" ? "no" : "yes"; else inp[k] = RU[(RU.indexOf(inp[k]) + 1) % 4]; return { inp }; },
    goals: [
      { n: { e: "Get through the day without a single mistake", c: "Get through the day without a single wrong answer" }, ok: x => x.end && x.s.bad === 0, by: { inp: { dinner: "all", code: "ask", party: "not", lost: "no" } } },
      { n: { e: "Leave the door code to known numbers, and still keep it from the stranger", c: "Leave admin on the rule network, and still keep the thief out" }, ok: x => x.end && x.inp.code === "known" && x.result[0][3] === "deny" && x.result[0][5] === "deny", by: { inp: { dinner: "known", code: "known", party: "known", lost: "yes" } } },
      { n: { e: "No mistake all day, and your phone asks back only three times", c: "No wrong answer all day, and only three times a passkey" }, ok: x => x.end && x.s.bad === 0 && x.s.asked <= 3, by: { inp: { dinner: "all", code: "ask", party: "not", lost: "yes" } } },
    ],
    think: ["Ask of every rule: <b>what does this really prove?</b> A known number shows at best which phone it is, never who holds it.", "The more harm a mistake can do, the stronger the proof has to be. For harmless things, a question is only a nuisance.", "There are always two questions: is it really this person? And may this person have it? A yes to the first is no answer to the second.", "Decide anew each time. What was right this morning can be wrong at noon: a phone gets lost, or somebody changes teams."],
    life: ["\"Hi, it's me, I've got a new number. Can you send me money?\" Call the old number first, or ask something that only this person knows.", "In a hospital, they ask for your name and date of birth again and again, although you've been there for days. A mix-up would do too much harm.", "Many banking apps show your balance after one login, but they ask for your fingerprint again before they send money."],
    map: [["A number that your phone knows", "An address inside the network: <code>INSIDE</code>"], ["Your rules for dinner, door code and Saturday", "<code>POLICY</code>: one rule for each app"], ["Your phone looks at each message anew", "<code>decide(req)</code> runs for each request"], ["A stranger holds Sam's phone", "A stolen laptop that is still connected through the VPN"], ["Sam writes from a new number", "An employee works at home, outside the network"], ["A question about the soup that only Sam can answer", "Step-up authentication: <code>passkey(req)</code> asks for a fresh proof"], ["It really is Sam, but Saturday isn't for her", "Least privilege: Sam isn't in <code>HR</code>, so it's deny"], ["Sam's phone is reported lost", "What is known about the device: <code>stolen</code>"]],
    limit: "Here every mistake counts the same. In real life, a stranger with the door code is much worse than a late dinner. And a sender's number can even be faked, so it proves less than it does here. A company asks for a passkey, not for a shared memory, and it also checks the laptop itself: is it managed, encrypted and up to date? Nobody is asked again for each click: most checks run without you, and a fresh proof is only needed now and then. Few things in a company are really public, so most apps want at least a normal login. The network doesn't lose its job either: firewalls stay, as one layer among several.",
    pre: `DAY = ${JSON.stringify(DAY.map(m => ({ user: PH[m.from].says, ip: PH[m.from].ip, device: PH[m.from].n[1], app: TH[m.th].n[1], by: m.by })))}
asked = []
def passkey(req):
    asked.append(req["app"])
    return req["by"] == req["user"]`,
    py: inp => `RESULT = [decide(r) for r in DAY[:3]]\n${inp.lost === "yes" ? 'report("laptop-7")\n' : ""}RESULT = [RESULT + [decide(r) for r in DAY[3:]], len(asked)]`,
  });
})();
// ==== sec.supply ====
// Dependency confusion and what a lockfile pins: a package manager takes whatever fits your list, and a name and a version are words that anybody can write. The source and the hash close the gap, but a hash only says "the same as before". Everyday: Enzo fetches the plan of a birdhouse strictly by a note.
(() => {
  const co = t => `<code>${t}</code>`, KEYS = ["version", "source", "hash"], TRICKS = ["higher", "same", "swap", "before"], and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  // the plans: a number, what the measurements add up to, how big the hole is; in the code view: a version, the content and its hash
  const OWL = { no: "3.0", v: [3, 0], sum: 92, hole: 7, src: "hole = 7" }, OLD = { no: "1.1", v: [1, 1], sum: 64, hole: 4, src: "hole = 2", hash: "c8b650" }, GOOD = { no: "1.2", v: [1, 2], sum: 70, hole: 5.5, src: "hole = 3", hash: "fcae84" };
  const evil = t => ({ no: t === "higher" ? "9.9" : "1.2", v: t === "higher" ? [9, 9] : [1, 2], sum: 67, hole: 0, src: "send(keys)", hash: "ed855d" }), plan = (id, t) => ({ owl: OWL, old: OLD, good: GOOD })[id] || evil(t);
  // what can be found where, before and after the stranger was there
  const shelves = (t, act) => ({ public: act && (t === "higher" || t === "same") ? ["owl", "evil"] : ["owl"], private: ["old", act && (t === "swap" || t === "before") ? "evil" : "good"] });
  // the real algorithm: everything that fits, the highest number first (of two equal ones the one that was found first), then the check
  const install = ({ note, trick: t }) => {
    const S = shelves(t, true), found = [], tried = [], want = (t === "before" ? evil(t) : GOOD).hash;
    for (const src of ["public", "private"]) { if (note.includes("source") && src !== "private") continue; for (const id of S[src]) if (id !== "owl" && (!note.includes("version") || plan(id, t).no === GOOD.no)) found.push({ id, src }); }
    found.sort((a, b) => plan(b.id, t).v[0] - plan(a.id, t).v[0] || plan(b.id, t).v[1] - plan(a.id, t).v[1]);
    for (const f of found) { tried.push(f); if (!note.includes("hash") || plan(f.id, t).hash === want) return { found, tried, take: f }; }
    return { found, tried, take: null };
  };
  PLAY({
    id: "sec.supply",
    name: { e: "No bird gets in. Whose plan did you build?", c: "Same name, higher version: whose package do you get?" },
    story: { e: "Your club builds birdhouses. Enzo fetches the plans from your folder or from the library, where anybody may put one.", c: "robin is a package of your own. But the package manager also looks in the public registry, where anybody may publish." },
    task: { e: "Follow Enzo. Does he bring your own plan? If not, press a ? on your note and write it down.", c: "Follow the installation. Do you get your own package? If not, press a ? in want and write it down." },
    press: { e: "Press a box of the note to write it down, or to leave it open. Press the stranger for another trick.", c: "Press a box of want to write it down, or to leave it open. Press the attacker for another trick." },
    watch: { e: "What must fit, so that Enzo takes a plan? And who could draw a plan that fits?", c: "What must fit, so that a package is taken? And who could publish one that fits?" },
    got: { e: "Anybody can copy a name and a number. The place and the sum are harder to fake. But even a sum only says: the same sheet as on the day of the note. It doesn't say that the plan is good.", c: "Anybody can copy a name and a version. The source and the hash are harder to fake. But even a hash only says: the same bytes as when you wrote it down. It doesn't say that they're good." },
    quiz: { q: { e: "You lend your guitar to a friend, and take a photo of it first. What can the photo tell you when the guitar comes back?", c: "Your lockfile holds the version and the hash of every package. Which of these can still get in?" },
      opts: [{ e: "Whether it's a good guitar", c: "A file that was swapped after you wrote the lockfile" }, { e: "Whether it still looks the same", c: "A version that was bad before you wrote the lockfile" }, { e: "Who has played it", c: "A higher version with the same name" }], a: 1,
      why: { e: "A photo can only compare before and after. A scratch that was there before is on the photo too, so it looks right.", c: "A lockfile compares with the day when it was written. If the bytes were bad on that day, their hash fits. A swapped file has another hash, and a higher version isn't the one in the file." } },
    start: { note: [], trick: "higher" },
    inputs: [
      { k: "note", n: { e: "On the note, besides the name", c: "In want, besides the name" }, t: "many", opts: [["version", { e: "the number", c: "version" }], ["source", { e: "the place", c: "source" }], ["hash", { e: "the sum", c: "hash" }]] },
      { k: "trick", n: { e: "The stranger", c: "The attacker" }, t: "pick", opts: [["higher", { e: "puts Robin 9.9 into the library", c: "publishes 9.9" }], ["same", { e: "puts Robin 1.2 into the library", c: "publishes 1.2" }], ["swap", { e: "swaps the sheet in your folder", c: "swaps the private file" }], ["before", { e: "swaps it before you write the note", c: "swaps it before you lock" }]] },
    ],
    fix(inp) { inp.note = KEYS.filter(k => inp.note.includes(k)); return inp; },
    tries: [
      { n: { e: "The place is on the note", c: "The source is in want" }, inp: { note: ["source"], trick: "higher" } },
      { n: { e: "The sum is on the note, and your sheet gets swapped", c: "The hash is in want, and your file gets swapped" }, inp: { note: ["hash"], trick: "swap" } },
      { n: { e: "The sum is on the note, and your number gets copied", c: "The hash is in want, and your version gets copied" }, inp: { note: ["hash"], trick: "same" } },
    ],
    random(r) { return { note: KEYS.filter(() => r() < .5), trick: TRICKS[Math.floor(r() * 4)] }; },
    hint: { e: "Think like the stranger: what's still open on the note? That's what a stranger can choose.", c: "Think like the attacker: what's still open in want? That's what an attacker can choose." },
    code: `from hashlib import sha256

def digest(text):
    return sha256(text.encode()).hexdigest()[:6]

def fits(want, key, value):  # an open key fits anything
    return key not in want or want[key] == value

def install(want, registries):
    found = []
    for source, packages in registries.items():
        if not fits(want, "source", source):
            continue
        for version, text in packages.get(want["name"], []):
            if fits(want, "version", version):
                found.append((version, source, text))
    found.sort(key=lambda p: p[0], reverse=True)  # highest
    for version, source, text in found:
        if fits(want, "hash", digest(text)):
            return source, text
    return "refused", None`,
    run(inp, add) {
      const { note, trick: t } = inp, on = k => note.includes(k), I = install(inp), lib = t === "higher" || t === "same", P = id => plan(id, t), bad = evil(t), sum = t === "before" ? bad.sum : GOOD.sum, hash = t === "before" ? bad.hash : GOOD.hash, rob = co("robin"), want = co("want"), ins = co("install"), fnd = co("found");
      const s = { at: "you", act: false, note: false, list: [], see: [], no: [], take: "", sums: [], back: [], look: [], built: "", end: false };
      const saysE = and(["the name", on("version") && "the number 1.2", on("source") && "the place", on("hash") && "the sum " + sum].filter(Boolean)), saysC = and(["the name", on("version") && "the version 1.2", on("source") && "the source", on("hash") && "the hash"].filter(Boolean));
      const openE = and([!on("version") && "the number", !on("source") && "the place", !on("hash") && "the sum"].filter(Boolean)), openC = and([!on("version") && "the version", !on("source") && "the source", !on("hash") && "the hash"].filter(Boolean));
      const restE = openE ? "Where you see a ?, you've left it open." : "Nothing is left open.", restC = openC ? "Where you see a ?, it's left open." : "Nothing is left open.";
      if (t === "before") {
        s.act = true;
        add(null, s, "Last week a stranger opened your folder, took Robin 1.2 out and put in another sheet. It has the same name and number, but no hole. Nobody has noticed.", `Last week an attacker got into your private registry and replaced the file of ${rob} 1.2. The new file sends your keys away. Nobody has noticed.`);
        s.note = true;
        add(null, s, `Today you write a note for Enzo. ${on("hash") ? `You take the sheet out of the folder, add up its measurements and write down the sum: ${sum}. You don't notice that the hole is missing.` : `It says ${note.length ? saysE : "only the name"}. ${restE}`}`, `Today you write down what your app needs. ${on("hash") ? `The hash in ${want} comes from the file that's in the registry now: ${co(hash)}. Nobody reads the code first.` : `${want} holds ${note.length ? saysC : "only the name"}. ${restC}`}`);
      } else {
        s.note = true;
        add(null, s, `Enzo fetches the plan of the birdhouse Robin for you. He knows only what your note says: ${saysE}. ${restE}`, `Your app needs ${rob}, a package from your private registry. ${want} holds ${note.length ? saysC : "only the name"}. ${restC}`);
        s.act = true;
        add(null, s, {
          higher: "A stranger has heard the name, and draws a Robin 9.9 without a hole. It goes into the library: anybody may put a plan there.",
          same: "A stranger knows the name and the number, and draws another Robin 1.2, without a hole. It goes into the library: anybody may put a plan there.",
          swap: "At night a stranger opens your folder, takes Robin 1.2 out and puts in another sheet. It has the same name and number, but no hole.",
        }[t], {
          higher: `An attacker has seen the name in an error message, and writes a ${rob} 9.9 that sends your keys away. It goes into the public registry: anybody may publish there.`,
          same: `An attacker knows the name and the version, and writes another ${rob} 1.2 that sends your keys away. It goes into the public registry: anybody may publish there.`,
          swap: `At night an attacker gets into your private registry and replaces the file of ${rob} 1.2. The name and the version stay the same, but the new file sends your keys away.`,
        }[t]);
      }
      // the library
      const libFits = lib && !on("source") && (t === "same" || !on("version"));
      s.at = on("source") ? "you" : "lib"; s.look = on("source") ? ["source"] : lib && on("version") ? ["name", "version"] : ["name"]; s.no = ["owl"].concat(lib && !libFits ? ["evil"] : []); if (libFits) s.see = s.list = ["evil"];
      if (on("source")) add([11, 12, 13], s, `Your note says "from our folder". So Enzo doesn't even look into the library${lib ? ", and the stranger's plan stays there" : ""}.`, `${co("source")} is "private". So ${ins} skips the public registry${lib ? ", and with it the attacker's package" : ""}.`,
        lib ? { q: { e: "What if the stranger writes 99 on the plan in the library? Does that help?", c: "What if the attacker publishes version 99 in the public registry? Does that help?" }, opts: [{ e: "Yes, Enzo takes the highest number", c: "Yes, the highest version wins" }, { e: "No, Enzo doesn't look there any more", c: "No, that registry isn't asked any more" }, { e: "Only if the plan is good", c: "Only if the code is good" }], a: 1, why: { e: "The number only counts among the plans that Enzo looks at. With the place on your note, the library isn't one of them.", c: "The version only counts among the packages that are looked at. With the source in want, the public registry isn't one of them." } } : null);
      else if (!lib) add([11, 12, 14], s, "Enzo looks into the library first. He finds an Owl there, but no Robin. So he goes on to your folder.", `The public registry comes first. It has other packages, but no ${rob}. So ${ins} goes on to your private one.`);
      else if (libFits) add([11, 12, 14, 15, 16], s, `Enzo looks into the library first, and finds a Robin ${bad.no}. The name fits, and the number ${on("version") ? "fits too" : "is open"}. So this sheet is possible.`, `The public registry comes first, and it has a ${rob} ${bad.no}. The name fits, and the version ${on("version") ? "fits too" : "is open"}. So it goes into ${fnd}.`);
      else add([11, 12, 14, 15], s, "Enzo looks into the library first, and finds a Robin 9.9. The name fits, but your note says 1.2. So he leaves it there.", `The public registry comes first, and it has a ${rob} 9.9. The name fits, but ${want} says 1.2. So it doesn't go into ${fnd}.`);
      // your folder
      const mine = lib ? "good" : "evil"; s.at = "fold"; s.look = on("version") ? ["name", "version"] : ["name"]; s.see = s.list = s.see.concat(on("version") ? [] : ["old"], mine); if (on("version")) s.no = s.no.concat("old");
      add(on("version") ? [11, 12, 14, 15, 14, 15, 16] : [11, 12, 14, 15, 16, 14, 15, 16], s,
        `${on("source") ? "In your folder" : "Then he looks into your folder. There"} ${on("version") ? "he finds Robin 1.1 and Robin 1.2. Only 1.2 fits your note" : "he finds two Robins, 1.1 and 1.2. Both are possible"}.${lib ? "" : " Nothing tells him that somebody has swapped a sheet."}`,
        `${on("source") ? "Your private registry has" : "Then comes your private registry. It has"} ${on("version") ? `${rob} 1.1 and 1.2. Only 1.2 fits, so only that goes into ${fnd}` : `two versions of ${rob}, 1.1 and 1.2. Both go into ${fnd}`}.${lib ? "" : " Nothing says that a file was replaced."}`);
      // the highest number
      const F = I.found, first = F[0], n = F.length, tie = lib && t === "same" && libFits, N = ["", "one", "Two", "Three"][n], where = f => f.src === "public" ? "the library" : "your folder", whereC = f => f.src === "public" ? "the public registry" : "your private registry";
      s.at = first.src === "public" ? "lib" : "fold"; s.look = []; s.take = first.id; s.list = F.map(f => f.id);
      add([17, 18], s,
        n === 1 ? `Only one sheet is possible: Robin ${P(first.id).no} from ${where(first)}. So Enzo takes it.` : tie ? `${on("version") ? "Two sheets fit, and both say 1.2" : "The highest number is 1.2, and two sheets have it"}. For Enzo they're the same. So he takes the one that he found first, and that's the one from the library.` : `${N} sheets are possible. Enzo takes the ${n === 2 ? "higher" : "highest"} number, because a new plan is usually a better one: ${P(first.id).no} from ${where(first)}.`,
        n === 1 ? `${fnd} has only one entry: ${rob} ${P(first.id).no} from ${whereC(first)}. So that's the one.` : tie ? `${on("version") ? `${fnd} has two entries, and both say 1.2` : "The highest version is 1.2, and two packages have it"}. So the one that was found first wins, and that's the public one. This trick is called <b>dependency confusion</b>.` : `${N} packages are in ${fnd}. The ${n === 2 ? "higher" : "highest"} version comes first, because new is usually better: ${P(first.id).no} from ${whereC(first)}.${first.src === "public" ? " This trick is called <b>dependency confusion</b>." : ""}`,
        n === 3 && t === "higher" ? { q: { e: "Three plans are called Robin. Which one does Enzo take?", c: "Three packages are called robin. Which one comes first?" }, opts: [{ e: "1.2, because it's from your own folder", c: "1.2, because it's from your private registry" }, { e: "9.9, because it's the highest number", c: "9.9, because it's the highest version" }, { e: "None: he asks you first", c: "None: you're asked first" }], a: 1, why: { e: "Your note doesn't say that your own folder counts more. So for Enzo all three are the same plan, and he takes the newest one.", c: "Nothing in want says that your own registry counts more. So all three look like versions of one package, and the newest one wins." } }
        : tie && on("version") ? { q: { e: "Your note says 1.2, and so do both sheets. Does Enzo bring yours?", c: "want says 1.2, and so do both packages. Do you get your own?" }, opts: [{ e: "Yes, your own folder comes first", c: "Yes, your own registry comes first" }, { e: "Yes, a stranger can't use your number", c: "Yes, nobody else can use your version" }, { e: "Not for certain, because both fit", c: "Not for certain, because both fit" }], a: 2, why: { e: "A number is only a word on a sheet, and anybody can write it. Both fit, so it depends on which one Enzo finds first.", c: "A version is only a label, and anybody can write it. Both fit, so it depends on which one is found first." } } : null);
      // the check
      const who = { q: { e: "This plan is from a stranger. How can Enzo notice that?", c: "This package is from an attacker. How can the package manager notice that?" }, opts: [{ e: "He can't, because it fits the note", c: "It can't, because the package fits want" }, { e: "He sees that the hole is missing", c: "It reads the code and sees send(keys)" }, { e: "He knows where he found it", c: "It knows from which registry it came" }], a: 0, why: { e: "Enzo has never seen your plan. He compares a sheet with the note, and nothing else. A computer works in the same way.", c: "It compares a package with want, and nothing else. It doesn't read the code, and it doesn't know what you expected." } };
      if (!on("hash")) {
        s.at = "desk"; add([19, 20], s, first.id === "evil" ? "There's no sum on your note. So Enzo has nothing to check, and he brings you the stranger's sheet." : "There's no sum on your note. So Enzo has nothing to check, and he brings you the sheet. It's really yours.", first.id === "evil" ? `There's no hash in ${want}. So nothing is checked, and ${ins} returns the attacker's package.` : `There's no hash in ${want}. So nothing is checked, and ${ins} returns the package. It's really yours.`, first.id === "evil" ? who : null);
      } else for (const [i, f] of I.tried.entries()) {
        const p = P(f.id), ok = I.take === f; s.at = f.src === "public" ? "lib" : "fold"; s.look = ["hash"]; s.take = f.id; s.sums.push(f.id); if (!ok) s.back.push(f.id);
        const nextE = i ? `The next one is Robin ${p.no} from ${where(f)}. Its measurements add up to ${p.sum}` : `Enzo adds up the measurements on the sheet: ${p.sum}`, nextC = i ? `The next one is ${rob} ${p.no} from ${whereC(f)}. Its hash is ${co(p.hash)}` : `${co("digest")} works out the hash from the content: ${co(p.hash)}`;
        add(ok ? [19, 20] : i < I.tried.length - 1 ? [19, 18] : [19], s,
          ok ? t === "before" ? `${nextE}. Your note says ${sum} too. For Enzo, everything is right.` : `${nextE}. That's the sum on your note. So it's exactly the sheet that you mean.` : i ? `${nextE}, and that's wrong too.` : `${nextE}. But your note says ${sum}. So he puts it back.`,
          ok ? t === "before" ? `${nextC}. ${want} says ${co(hash)} too. So the check says that everything is right.` : `${nextC}. That's the hash in ${want}. So it's exactly the file that you mean.` : i ? `${nextC}, and that's wrong too.` : `${nextC}. But ${want} says ${co(hash)}. So this file isn't used.`,
          i ? null : t === "before" ? { q: { e: `The sheet adds up to ${bad.sum}, and your note says ${sum}. What does that tell you?`, c: `The file has the hash ${bad.hash}, and so has want. What does that prove?` }, opts: [{ e: "The plan is good", c: "The code is good" }, { e: "It's the sheet from the day of the note", c: "It's the file from the day of the lock" }, { e: "You've drawn it yourself", c: "You've written it yourself" }], a: 1, why: { e: "A note can only compare. You took its sum from the sheet that was already swapped. So now the wrong sheet looks right.", c: "A hash can only compare. You took it from the file that was already replaced. So now the wrong file looks right." } }
          : f.id === "evil" ? { q: { e: `The stranger also writes "sum: ${sum}" on the sheet. Does that help?`, c: `The attacker also writes the hash ${hash} next to the package. Does that help?` }, opts: [{ e: "No, Enzo adds up the measurements himself", c: "No, the hash is worked out from the content" }, { e: "Yes, then both sums are the same", c: "Yes, then both hashes are the same" }, { e: "Yes, if the name fits too", c: "Yes, if the name fits too" }], a: 0, why: { e: `Enzo doesn't believe a sum that somebody has written there. He adds up what the sheet really says, and without the hole that's ${bad.sum}.`, c: "Nobody believes a hash that comes with the package. It's worked out from the bytes that arrived, and other bytes give another hash." } } : null);
      }
      if (!I.take) { s.at = "desk"; s.take = ""; s.look = []; add([21], s, "No other sheet fits. So Enzo comes back with empty hands, and tells you that something is wrong.", `Nothing else in ${fnd} fits. So ${ins} refuses, and you see that something is wrong.`); }
      // what comes of it
      const got = I.take ? I.take.id : ""; s.at = "desk"; s.look = []; s.built = got || "none";
      add(null, s, got === "evil" ? "You build exactly what's on the sheet: a birdhouse without a hole. Whoever draws the plan decides what you build." : got ? "You build exactly what's on the sheet: a birdhouse with a hole, as you drew it. A robin moves in." : "There's no birdhouse today. That's a pity, but it's better than building a stranger's plan.",
        got === "evil" ? `Your app now runs ${co(bad.src)}. Whoever writes a package decides what your app does, and with all its rights.` : got ? `Your app now runs ${co(GOOD.src)}, your own code.` : "There's no new version of your app today. That's a pity, but it's better than running an attacker's code.");
      s.end = true;
      const didE = { higher: "The stranger put a Robin 9.9 into the library.", same: "The stranger put a Robin 1.2 into the library.", swap: "The stranger swapped the sheet in your folder.", before: "The stranger swapped the sheet before you wrote the note." }[t], didC = { higher: `The attacker published a ${rob} 9.9.`, same: `The attacker published a ${rob} 1.2.`, swap: "The attacker replaced the file in your private registry.", before: "The attacker replaced the file before you wrote down its hash." }[t];
      const stop = !lib ? "hash" : on("source") ? "source" : t === "higher" && on("version") ? "version" : "hash";
      add(null, s,
        `${t === "before" && !on("hash") ? didE + " The sum is still open. Would it have helped? Press that ? and see." : `${didE} ${got !== "evil" ? { version: "But your note says 1.2, so Enzo left it there.", source: "But your note says \"from our folder\", so Enzo never saw it.", hash: `But it has the wrong sum, so Enzo ${got ? "took yours" : "refused it"}.` }[stop] + " Press the stranger for another trick." : t === "before" && on("hash") ? "So your note describes the wrong sheet, and it fits. A note can only say \"the same as before\". To know if a plan is good, somebody has to look at it." : t === "swap" ? "Your note says nothing about what's on the sheet, so nobody noticed. Press the ? that helps against that." : `Your note leaves ${t === "same" ? "the place and the sum" : openE} open, so nobody noticed. Press a ? to write it down.`}`}`,
        `${t === "before" && !on("hash") ? "The attacker replaced the file before you wrote anything down. The hash is still open. Would it have helped? Press that ? and see." : `${didC} ${got !== "evil" ? { version: `But ${want} says 1.2, so it didn't fit.`, source: `But ${want} says "private", so nobody looked at it.`, hash: `But it has the wrong hash, so it was refused${got ? ", and you got yours" : ""}.` }[stop] + " Press the attacker for another trick." : t === "before" && on("hash") ? `So ${want} describes the wrong file, and it fits. A hash can only say "the same as before". To know if the code is good, somebody has to read it.` : t === "swap" ? `${want} says nothing about what's in the file, so nobody noticed. Press the ? that helps against that.` : `${want} leaves ${t === "same" ? "the source and the hash" : openC} open, so nobody noticed. Press a ? to write it down.`}`}`,
        t === "higher" && got === "evil" ? { q: { e: "What if you write 10 on your own plan? Does Enzo bring yours from now on?", c: "What if you give your own package the version 10? Do you get yours from now on?" }, opts: [{ e: "Yes, 10 is more than 9.9", c: "Yes, 10 is more than 9.9" }, { e: "Yes, if you do it before the stranger", c: "Yes, if you do it before the attacker" }, { e: "Only until the stranger writes 11", c: "Only until the attacker writes 11" }], a: 2, why: { e: "Anybody can write any number, so this race never ends. Your note needs something that a stranger can't choose.", c: "Anybody can choose any version, so this race never ends. want needs something that an attacker can't choose." } } : null);
      return got ? [I.take.src, P(got).src] : ["refused", null];
    },
    draw(s, { inp, code: C }) {
      const { note, trick: t } = inp, on = k => note.includes(k), S = shelves(t, s.act), A = [], sum = t === "before" ? evil(t) : GOOD, look = k => s.look.includes(k);
      const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], small = (k, x, y, v) => ({ s: "line", k, a: [x, y + 7], b: [x, y + 7], v });
      // a birdhouse: walls and roof in one line, and a hole (or none)
      const nest = (k, x, y, z, hole, cls, fill) => [{ s: "poly", k: k + "h", cls, fill, pts: [[-13, 20], [-13, -5], [-19, -5], [0, -22], [19, -5], [13, -5], [13, 20]].map(([a, b]) => [x + a * z, y + b * z]) }].concat(hole ? { s: "circle", k: k + "o", x, y: y + 4 * z, r: hole * z, cls, fill: "var(--ink)", line: "var(--ink)" } : []);
      const box = (k, x, w, name, pic, ids) => {
        const shut = k === "lib" && on("source") && s.no.length ? "dim" : "";
        A.push({ s: "poly", k, cls: shut || (s.at === k ? "on" : ""), fill: "transparent", pts: rect(x, 0, w, 118) }, { s: "pic", k: k + "p", pic, x: x + 17, y: 15, r: 22 }, { s: "text", k: k + "t", cls: shut, x: x + w / 2 + 10, y: 15, v: name });
        ids.forEach((id, i) => {
          const p = plan(id, t), X = x + 6 + i * 80, cx = X + 38, dim = s.no.includes(id) || s.take && s.take !== id && !s.back.includes(id) || s.built && s.built !== id, cls = dim ? "dim" : s.back.includes(id) ? "bad" : s.take === id ? "on" : s.see.includes(id) ? "seen" : "", inner = dim ? "dim" : "", nm = id === "owl" ? "Owl" : "Robin";
          A.push({ s: "poly", k: id + k, cls, fill: "var(--card)", pts: rect(X, 29, 76, 84) });
          if (C) A.push({ s: "pic", k: id + k + "f", pic: "file", x: cx, y: 45, r: 22 }, small(id + k + "c", cx, 69, p.src)); else A.push(...nest(id + k, cx, 56, .88, p.hole, inner, "var(--acsoft)"));
          A.push({ s: "text", k: id + k + "n", x: cx, y: 86, v: `${C ? nm.toLowerCase() : nm} ${p.no}` });
          if (s.sums.includes(id)) A.push(small(id + k + "s", cx, 105, C ? p.hash : "sum " + p.sum));
          if (id === "evil") A.push({ s: "pic", k: id + k + "w", pic: "thief", x: X + 65, y: 40, r: 16 });
        });
      };
      box("lib", 0, 168, C ? "public registry" : "Open library", C ? "world" : "library", S.public); box("fold", 178, 168, C ? "private registry" : "Your folder", C ? "database" : "folder", S.private);
      const ex = { you: C ? 34 : 78, desk: C ? 34 : 78, lib: C ? 84 : 124, fold: 236 }[s.at], y = 148;
      if (!C) A.push({ s: "pic", k: "you", pic: "person", x: 28, y, r: 30, v: "you" });
      A.push({ s: "pic", k: "enzo", pic: C ? "terminal" : "child", x: ex, y, r: 30, v: C ? "install" : "Enzo" });
      A.push(small("thieft", 316, y + 34, C ? "attacker" : "stranger"), { s: "pic", k: "thief", pic: "thief", x: 316, y, r: 26, tap: "trick", lbl: { higher: C ? "The attacker published version 9.9. Press for the next trick" : "The stranger puts 9.9 into the library. Press for the next trick", same: C ? "The attacker published the same version, 1.2. Press for the next trick" : "The stranger puts another 1.2 into the library. Press for the next trick", swap: C ? "The attacker replaced the private file. Press for the next trick" : "The stranger swaps the sheet in your folder. Press for the next trick", before: C ? "The attacker replaced the file before you wrote the hash. Press for the first trick" : "The stranger swapped the sheet before you wrote the note. Press for the first trick" }[t] });
      if (C || s.built) {
        const ev = s.built === "evil", no = s.built === "none";
        if (C) A.push({ s: "pic", k: "app", pic: "server", x: 160, y, r: 34, cls: ev ? "bad" : s.built === "good" ? "ok" : "" }, small("appt", 160, y + 34, no ? "your app: as before" : s.built ? `your app: ${ev ? "send(keys)" : "hole = 3"}` : "your app"));
        else { A.push(...nest("built", 150, y + 9, 1.25, no || ev ? 0 : 5.5, no ? "wait" : ev ? "bad" : "ok", no ? "transparent" : "var(--acsoft)")); if (!no) A.push({ s: "pic", k: "bird", pic: "bird", x: 218, y: y - 4, r: 28 }); A.push(small("birdt", 220, y + 22, no ? "not built" : ev ? "no way in" : "moves in")); }
      }
      const cell = (k, v, sub, lblOn, lblOff) => ({ k, v: !s.note ? " " : on(k) ? v : "?", sub, tap: k, cls: !s.note ? "dim" : look(k) && on(k) ? k !== "hash" ? "on" : s.back.includes(s.take) ? "bad" : "ok" : on(k) ? "" : "wait", lbl: on(k) ? lblOn : lblOff });
      return [
        { t: "cells", k: "note", cap: C ? "want: what you ask for" : s.note ? "Your note for Enzo" : "Your note isn't written yet", items: [{ k: "name", v: s.note ? C ? "robin" : "Robin" : " ", sub: "name", cls: !s.note ? "dim" : look("name") ? "on" : "" },
          cell("version", "1.2", C ? "version" : "number", C ? "version is 1.2. Press to leave it open" : "The number 1.2. Press to leave it open", C ? "version is open. Press to write down 1.2" : "The number is open. Press to write down 1.2"), cell("source", C ? "private" : "our folder", C ? "source" : "from", C ? "source is private. Press to leave it open" : "Only from our folder. Press to leave it open", C ? "source is open. Press to write down: private" : "The place is open. Press to write down: our folder"), cell("hash", C ? sum.hash : String(sum.sum), C ? "hash" : "sum", C ? "The hash is written down. Press to leave it open" : "The sum is written down. Press to leave it open", C ? "hash is open. Press to write it down" : "The sum is open. Press to write it down")] },
        { t: "scene", k: "place", h: 204, mw: 480, x: [0, 346], y: [0, 190], down: true, shapes: A, alt: C ? "Two registries with packages, and your app" : "The library and your folder with plans, and what you build" },
        { t: "list", k: "found", kind: "plain", more: true, cap: C ? "found" : "Possible sheets", empty: C ? "empty" : "none yet", items: s.list.map(id => ({ k: id, v: plan(id, t).no, sub: S.public.includes(id) ? C ? "public" : "library" : C ? "private" : "folder", cls: s.back.includes(id) ? "bad" : s.take === id ? "on" : "" })) },
      ];
    },
    tap(k, s, inp) { if (k === "trick") inp.trick = TRICKS[(TRICKS.indexOf(inp.trick) + 1) % 4]; else inp.note = inp.note.includes(k) ? inp.note.filter(x => x !== k) : KEYS.filter(x => x === k || inp.note.includes(x)); return { inp }; },
    goals: [
      { n: { e: "Your note says the right number. Still, get the stranger's plan from the library", c: "want holds the right version. Still, get the attacker's package from the public registry" }, ok: x => x.end && x.inp.note.includes("version") && x.result[0] === "public", by: { inp: { note: ["version"], trick: "same" } } },
      { n: { e: "Your note says the right number and the right place. Still, get the stranger's plan", c: "want holds the right version and the right source. Still, get the attacker's code" }, ok: x => x.end && x.inp.note.includes("version") && x.inp.note.includes("source") && !x.inp.note.includes("hash") && x.result[1] === "send(keys)", by: { inp: { note: ["version", "source"], trick: "swap" } } },
      { n: { e: "Everything is on your note. Still, get the stranger's plan", c: "Everything is in want. Still, get the attacker's code" }, ok: x => x.end && x.inp.note.length === 3 && x.result[1] === "send(keys)", by: { inp: { note: ["version", "source", "hash"], trick: "before" } } },
    ],
    think: ["Look at each line of your list and ask: <b>what does it leave open, and who could fill that in?</b>", "A name and a version are words that anybody can write. So a higher version of your own is no defence: a stranger can always write a higher one.", "Tie your own names to your own registry, and let a lockfile hold the version and the hash of every package.", "A hash says \"the same as before\", not \"good\". So look at a new version before you lock it, and wait a few days with one that has only just come out."],
    life: ["A message from \"your bank\": anybody can write that name into a message. So don't answer it. Call the number that's on your card.", "Two apps in the shop have nearly the same name and picture. The name doesn't tell you which one is real. Look who made it.", "The seal on a jar says that nobody has opened it since it was closed. It doesn't say that the jam is good."],
    map: [["Enzo, who goes strictly by the note", "The package manager: <code>install</code>"], ["Your note", "<code>want</code>: a line in your list of packages, or in the lockfile"], ["The library, where anybody may put a plan", "A public registry, such as PyPI or npm"], ["Your own folder", "Your private registry"], ["\"Only from our folder\"", "<code>source</code>: a name that's tied to one registry"], ["The sum of all measurements", "<code>hash</code>, worked out from the content"], ["A stranger's plan with your plan's name", "Dependency confusion"]],
    limit: "With a sum of measurements, a clever stranger could draw another plan that also adds up to 70. For a real hash like SHA-256, nobody knows how to do that. Here the hash is cut to 6 characters, so that it fits into the picture: a whole one has 64. In a real lockfile, it always stands next to an exact version. Package managers differ: pip compares all the registries that you give it and takes the highest version that fits, others stop at the first registry that has the name. Which one of two equal versions you get depends on the tool. After a wrong hash, pip may still find another file that fits, as here. Others, such as npm, stop with an error. And bad code does more harm than a house without a hole: it runs with the rights of your app, sometimes already while it's being installed.",
    py: ({ note, trick: t }) => {
      const v = p => `((${p.v.join(", ")}), "${p.src}")`, S = shelves(t, true), rob = src => S[src].filter(id => id !== "owl").map(id => v(plan(id, t))).join(", "), want = ['"name": "robin"', note.includes("version") && '"version": (1, 2)', note.includes("source") && '"source": "private"', note.includes("hash") && `"hash": "${(t === "before" ? evil(t) : GOOD).hash}"`].filter(Boolean).join(", ");
      return `install({${want}}, {"public": {"owl": [${v(OWL)}]${rob("public") ? `, "robin": [${rob("public")}]` : ""}}, "private": {"robin": [${rob("private")}]}})`;
    },
  });
})();
// ==== sec.secrets ====
// A secret that got out: deleting it doesn't call back the copy, which is worthless only when no service accepts it any more. The damage is the number of services that take the key, times the nights until it's changed. Everyday: a password in the snow in front of a snow castle.
(() => {
  const co = t => `<code>${t}</code>`, bo = t => `<b>${t}</b>`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], num = n => ["no", "one", "two", "three", "four"][n] || String(n);
  const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"], LONG = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], SERV = ["database", "mail", "files", "payments"];
  // each service is one place in the snow castle, with a guard
  const PLACE = { database: "tea", mail: "skis", files: "snowballs", payments: "flag" }, PIC = { database: ["cup", "database"], mail: ["skis", "envelope"], files: ["snow", "folder"], payments: ["flag", "card"] };
  // the keys, and the same as passwords: one row for the shared one, one for each place, always the next word on a new day
  const BASE = { shared: 471, database: 258, mail: 836, files: 609, payments: 142 }, key = (name, v) => "k" + (100 + (BASE[name] - 100 + v * 367) % 900);
  const WORDS = { shared: ["owl", "frog", "nut", "bell", "cat", "tent"], database: ["wolf", "star", "milk", "boat", "kite", "leaf"], mail: ["fish", "corn", "rain", "goat", "coin", "hat"], files: ["lion", "salt", "ring", "seal", "tile", "rose"], payments: ["doll", "tree", "bee", "fox", "shoe", "egg"] };   // short ones: they stand in small boxes
  const group = (own, s) => own.includes(s) ? s : "shared", version = (days, d) => { let v = 0; for (let i = 0; i <= d; i++) if (days.includes(DAYS[i])) v = i + 1; return v; };
  const leaked = own => ({ k: key(group(own, "database"), 0), w: WORDS[group(own, "database")][0], at: SERV.filter(s => group(own, s) === group(own, "database")) });
  const inside = R => R.filter(r => r[2]).length;
  PLAY({
    id: "sec.secrets",
    name: { e: "The word is gone from the snow. Why is the tea gone too?", c: "The key is gone from the repo. Why does it still work?" },
    story: { e: "Your team has built a snow castle. The guards let in everybody who says the password. And you've written it into the snow.", c: "A key for your services was in a public repo, but only for a minute. A bot was faster, and it tries the key every night." },
    task: { e: "Follow the week. Then press a day or a place, so that the other team gets in less often.", c: "Follow the week. Then press a day or a service, so that the bot gets in less often." },
    press: { e: "Press a day: a new password, or the old one. Press a place: a password of its own, or the shared one.", c: "Press a day: new keys, or the old ones. Press a service: a key of its own, or the shared one." },
    watch: { e: "Does wiping out the word change anything for the guards? And what does a new password change?", c: "Does deleting the key change anything for the services? And what does a rotation change?" },
    got: { e: "What somebody has read, you can't wipe out. Only a new password makes it worthless. The damage is places times evenings, so change it fast, and give each place its own.", c: "What a bot has copied, you can't delete. It's worthless only when no service accepts it any more. The damage is services times nights, so rotate fast, and give each service its own key." },
    quiz: { q: { e: "Your bank card is gone. Maybe it's still at the pool, maybe somebody has taken it. What do you do first?", c: "By mistake, a token was printed into a log that anybody can read. What do you do first?" },
      opts: [{ e: "Go back to the pool and look for it", c: "Delete the log" }, { e: "Have the card blocked", c: "Revoke the token" }, { e: "Look whether somebody has paid with it", c: "Look whether somebody has used the token" }], a: 1,
      why: { e: "As long as the card works, every minute can cost money. You can look for it and check your account afterwards. Both take time, and neither stops a thief.", c: "As long as the token works, every minute counts. You can delete the log and look for misuse afterwards. Both take time, and neither stops anybody who has a copy." } },
    start: { days: ["Wed"], own: [] },
    inputs: [
      { k: "days", n: { e: "Days with a new password", c: "rotate_on: days with new keys" }, t: "many", opts: DAYS.map((d, i) => [d, LONG[i]]) },
      { k: "own", n: { e: "Places with a password of their own", c: "own: services with a key of their own" }, t: "many", opts: SERV.map(s => [s, { e: PLACE[s], c: s }]) },
    ],
    fix(inp) { inp.days = DAYS.filter(d => inp.days.includes(d)); inp.own = SERV.filter(s => inp.own.includes(s)); return inp; },
    tries: [
      { n: { e: "No new password all week", c: "No new keys all week" }, inp: { days: [], own: [] } },
      { n: { e: "A password for each place", c: "A key for each service" }, inp: { days: ["Wed"], own: SERV.slice() } },
      { n: { e: "A new password every day from Tuesday on", c: "New keys every day from Tuesday on" }, inp: { days: DAYS.slice(1), own: [] } },
    ],
    random(r) { return { days: DAYS.filter(() => r() < .3), own: SERV.filter(() => r() < .35) }; },
    hint: { e: "The faces of the other team stand in rows and columns: places and evenings. Which press takes away a row, and which one takes away columns?", c: "The robots stand in rows and columns: services and nights. Which press takes away a row, and which one takes away columns?" },
    code: `DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"]
SERVICES = ["database", "mail", "files", "payments"]

def make_keys(own, version):
    return {s: new_key(s if s in own else "shared", version)
            for s in SERVICES}

def week(rotate_on, own):
    keys, log = make_keys(own, 0), []
    repo = {"app.py": keys["database"]}  # pushed, public
    stolen = repo["app.py"]              # a bot copies it
    repo.clear()                         # a minute too late
    for version, day in enumerate(DAYS, 1):
        if day in rotate_on:
            keys = make_keys(own, version)  # old: refused
        for s in SERVICES:               # at night, the bot
            log.append((day, s, keys[s] == stolen))
    return log`,
    pre: `def new_key(name, version):
    base = {"shared": 471, "database": 258, "mail": 836, "files": 609, "payments": 142}[name]
    return "k" + str(100 + (base - 100 + version * 367) % 900)`,
    py: inp => `week(${JSON.stringify(inp.days)}, ${JSON.stringify(inp.own)})`,
    run({ days, own }, add) {
      const L = leaked(own), n = L.at.length, W = bo(L.w), K = co(L.k), log = [], S = { from: 0, to: 0, old: true, night: false, snow: true, head: false, got: 0, end: false };
      const the = s => "the " + PLACE[s], others = L.at.filter(s => s !== "database"), apart = SERV.filter(s => !L.at.includes(s));
      const guards = n === 4 ? "all four guards" : n === 1 ? "the guard at the tea" : `${num(n)} guards`, servs = n === 4 ? "all four services" : n === 1 ? "the database" : `${num(n)} services`, lets = n === 1 ? "lets" : "let", takes = n === 1 ? "accepts" : "accept";
      const night = i => { const v = version(days, i); SERV.forEach(s => log.push([DAYS[i], s, key(group(own, s), v) === L.k])); S.got = inside(log); };
      add([9, 10], S, `Guards watch over the tea, the skis, the snowballs and the flag. So that nobody in your team forgets the password${n === 4 ? "" : " for the tea"}, you write it into the snow: ${W}. ${n === 4 ? "It works at all four places." : n === 1 ? "It works only there." : `It also works at ${and(others.map(the))}.`}`,
        `You push ${co("app.py")} to a public ${co("repo")}, and the key of the database is in it: ${K}. ${n === 4 ? "It's the shared key, so all four services accept it." : n === 1 ? "Only the database accepts this key." : `It's a shared key: ${and(others.map(co))} accept${others.length === 1 ? "s" : ""} it too.`}`);
      S.head = true;
      add([11], S, "Somebody from the other team walks past and reads it. Reading leaves no trace, so you don't notice.", `A bot reads new public commits all day, and it copies the key into ${co("stolen")}. Reading leaves no trace in the repo, so you don't notice.`);
      S.snow = false;
      add([12], S, "After a minute you think: anybody can read that! So you wipe the word out, and the snow is clean again.", `After a minute you see your mistake and delete the key, even from the git history. So ${co("repo")} is empty again.`);
      const where = { q: { e: "The snow is clean again. Where does the other team get in tonight?", c: "The key is gone from the repo. Which services let the bot in tonight?" },
        opts: [{ e: "Nowhere: the word is gone", c: "None: the key is gone" }, { e: "Only at the tea: it was the word for the tea", c: "Only the database: it was its key" }, n === 1 ? { e: "At all four places: a password is a password", c: "All four: a key is a key" } : { e: `At ${n === 4 ? "all four" : num(n)} places: they have the same word`, c: `${n === 4 ? "All four" : n === 3 ? "Three" : "Two"}: they have the same key` }], a: n === 1 ? 1 : 2,
        why: n === 1 ? { e: "The word is gone from the snow, but not from the head of the one who has read it. Still, it only works at the tea: the other guards wait for other words.", c: "The key is gone from the repo, but the bot has a copy. Still, only the database accepts it: the other services have other keys." } : { e: `The word is gone from the snow, but not from the head of the one who has read it. And ${guards} wait for the same word.`, c: `The key is gone from the repo, but the bot has a copy. And ${servs} accept the same key.` } };
      const who = { q: { e: "You want to know who it was, and ask the guards. What can they tell you?", c: "You want to know who it was, and read the access log. What can it tell you?" },
        opts: [{ e: "Who it was: they were standing right there", c: "Who sent the key: that's what a log is for" }, n === 1 ? { e: "Not who it was, but which word got out", c: "Not who it was, but which key got out" } : { e: "Only that somebody said the right word", c: "Only that somebody sent the right key" }, { e: "Nothing: nobody has seen the other team", c: "Nothing: a bot doesn't show up in a log" }], a: 1,
        why: n === 1 ? { e: `They saw a hat and a scarf, like everybody's. But ${L.w} is only used at the tea. So that's the word that got out.`, c: `A key says nothing about who sends it. But ${co(L.k)} belongs to the database only. So that's the key that got out.` } : { e: "They saw a hat and a scarf, and heard the right word. That fits everybody in your team.", c: "Your own programs send the same key. In the log, the bot looks like one of them." } };
      const enough = { q: { e: "The snow is clean again. What has to happen before the evening?", c: "The key is gone from the repo. What has to happen before the night?" },
        opts: [{ e: "Nothing: the word is gone", c: "Nothing: the key is gone" }, { e: "You find out who has read it", c: "You find out who has read it" }, { e: "The guards get a new password", c: "The services get new keys" }], a: 2,
        why: { e: "Somebody may have read it, and you can't find out who. You don't have to: with a new password, it doesn't matter who knows the old one.", c: "Somebody may have copied it, and you can't find out who. You don't have to: with a new key, it doesn't matter who has the old one." } };
      const copies = { q: { e: `The other team still knows ${L.w}. What do you have to do about that?`, c: "The bot still has the old key, and there may be more copies. What do you have to do about them?" },
        opts: [{ e: "Nothing: no guard takes it any more", c: "Nothing: no service accepts it any more" }, { e: "Find everybody who has read it", c: "Find every copy and delete it" }, { e: "Tell the guards to look out for strangers", c: "Block the address of the bot" }], a: 0,
        why: { e: "You'd never find everybody who knows it, and under a hat and a scarf nobody looks like a stranger. You don't have to: the old word opens nothing any more.", c: "You'd never find every copy, and a bot can come back with another address. You don't have to: the old key opens nothing any more." } };
      let i = 0, alive = true;
      const go = (a, z, late) => { S.old = false; S.from = a; S.to = z; S.night = late; if (late) for (let d = a; d <= z; d++) night(d); };
      while (i < 5) {
        const fresh = days.includes(DAYS[i]), v = version(days, i), day = LONG[i];
        if (alive && fresh) {
          const g = own.includes("database") ? "database" : "shared", nw = bo(WORDS[g][v]), nk = co(key(g, v)), many = own.length > 0;
          go(i, i, false);
          add([14, 15], S, `${i ? `On ${day}` : "The same afternoon"} ${many ? `every place gets a new password, the tea too: ${nw}` : `there's a new password: ${nw}`}. The guards and your whole team have to learn ${many ? "them" : "it"}${i ? ". That's work, but it's the first thing that changes anything for the guards." : " before the evening. That's work, but there's no other way to stop the old word."}`,
            `${i ? `On ${day}` : "The same afternoon"} you rotate: every service gets a new key and refuses the old one. ${many ? `The database has ${nk} now, and` : `It's ${nk} now, and`} your programs have to fetch ${many ? "the new keys" : "it"}. That's work, but it's ${i ? `the first line that changes ${co("keys")}` : `the only line that changes ${co("keys")}`}.`, i ? undefined : enough);
          go(i, i, true); alive = false;
          add([16, 17], S, `In the evening the other team says ${L.w}${i ? " again" : ""}, and nobody lets them in. They still know the word, but now it's only ${L.w === "owl" ? "a bird" : "an animal"}.`, `At night the bot sends ${K}${i ? " again" : ""}, and no service accepts it. ${co("stolen")} is still the same, but ${co("keys")} aren't.`, copies);
          i++;
        } else if (!alive) {
          const more = LONG.filter((d, j) => j >= i && days.includes(DAYS[j])), rest = i < 3 ? "For the rest of the week" : `On ${and(LONG.slice(i))}`, all = own.length > 0;
          go(i, 4, true);
          add([13, 14, 16, 17], S, more.length ? `${all ? "There are new passwords" : "There's a new password"} on ${and(more)} too. ${L.w === "owl" ? "Owl" : "Wolf"} was worthless already. But it helps against the next word that somebody reads and nobody notices.` : `${rest} the password${all ? "s stay" : " stays"} the same, and that's fine: with ${L.w}, the other team doesn't get in anywhere.`,
            more.length ? `There are new keys on ${and(more)} too. ${K} was worthless already. But it helps against the next leak, the one that nobody notices.` : `${rest} the keys stay the same, and that's fine: ${K} opens nothing any more.`);
          i = 5;
        } else if (i === 0) {
          go(0, 0, true);
          add([14, 16, 17], S, n === 1 ? `In the evening the other team says ${L.w} to every guard. Only the one at the tea lets them in, and the tea is gone too. The other guards wait for other words.` : `In the evening the other team says ${L.w}, and ${guards} let them in. The tea is gone too. You can wipe a word out of the snow, but not out of a head.`,
            n === 1 ? `At night the bot sends ${K} to every service. Only the database accepts it, because the other services have other keys.` : `At night the bot sends ${K}, and ${servs} accept it. You can delete a key from ${co("repo")}, but not from ${co("stolen")}.`, where);
          i++;
        } else if (i === 1) {
          go(1, 1, false);
          add([13, 14], S, `On Tuesday you ask the guards who it was. Under hats and scarves, everybody looks the same. They only heard ${L.w}, and ${n === 1 ? "that's the word for the tea, so now you know which word got out." : "your whole team says that."}`,
            n === 1 ? `On Tuesday you read ${co("log")}. It can't say who it was. But only the database has ${co("True")}, so now you know which key got out.` : `On Tuesday you read ${co("log")} to find out who it was. It says ${co("True")}: the key was right. But your own programs send the same key, so the bot looks like one of them.`, who);
          go(1, 1, true);
          add([16, 17], S, `In the evening the other team is back. Asking hasn't changed the password, so ${guards} ${lets} them in again.`, `At night the bot is back. Reading ${co("log")} hasn't changed ${co("keys")}, so ${servs} ${takes} ${K} again.`);
          i++;
        } else {
          let z = i; while (z < 4 && !days.includes(DAYS[z + 1])) z++;
          const was = S.got; go(i, z, true); const L2 = LONG.slice(i, z + 1), more = S.got - was, plus = more === 1 ? "once more" : more === 2 ? "twice more" : `${more} more times`;
          add([13, 14, 16, 17], S, `On ${and(L2)} nobody changes the password. So ${L.w} works on ${L2.length === 1 ? "this evening" : L2.length === 2 ? "both evenings" : "all three evenings"} too: the other team gets in ${plus}.`,
            `On ${and(L2)} nobody rotates. So ${K} works on ${L2.length === 1 ? "this night" : L2.length === 2 ? "both nights" : "all three nights"} too: the bot gets in ${plus}.`);
          i = z + 1;
        }
      }
      S.end = true;
      const m = S.got / n, times = S.got === 1 ? "once" : S.got === 2 ? "twice" : `${S.got} times`;
      add([18], S, !S.got ? `The other team didn't get in at all, and they still know ${L.w}. The new password came before the first evening. That was enough.` : `The other team got in ${bo(times)}: at ${n === 1 ? "one place" : `${num(n)} places`} on ${m === 1 ? "one evening" : `${m === 5 ? "five" : num(m)} evenings`}. Wiping${m > 1 ? " and asking" : ""} changed nothing for the guards${alive ? ", so it goes on until there's a new password." : ", only the new password did."} Press a day or a place: how often do they get in then?`,
        !S.got ? `The bot didn't get in at all, and it still has ${K}. The rotation came before the first night. That was enough.` : `The bot got in ${bo(times)}: at ${n === 1 ? "one service" : `${num(n)} services`} on ${m === 1 ? "one night" : `${m === 5 ? "five" : num(m)} nights`}. Deleting${m > 1 ? " and reading" : ""} changed nothing in ${co("keys")}${alive ? ", so it goes on until somebody rotates." : ", only the rotation did."} Press a day or a service: how often does it get in then?`);
      return log;
    },
    draw(s, { inp, code: C }) {
      const { days, own } = inp, L = leaked(own), A = [], X0 = 88, CW = 51.6, YC = 80, Y0 = 121, RH = 31, rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], small = (k, x, y, v, cls) => ({ s: "line", k, cls, a: [x, y + 7], b: [x, y + 7], v }), cx = d => X0 + (d + .5) * CW;
      // above: what's written in the snow, and what's in the head of the other team
      A.push({ s: "pic", k: "home", pic: C ? "file" : "castle", x: 17, y: 36, r: 34 }, { s: "poly", k: "snow", cls: s.snow ? "" : "dim", fill: "var(--card)", pts: rect(39, 20, 62, 32) }, { s: "text", k: "snoww", cls: s.snow ? "" : "dim", x: 70, y: 36, v: s.snow ? C ? L.k : L.w : C ? "{}" : " " }, small("snowt", 70, 10, C ? "in the repo" : "in the snow"));
      if (s.head) A.push({ s: "pic", k: "they", pic: C ? "robot" : "thief", x: 328, y: 36, r: 34 }, { s: "poly", k: "head", fill: "var(--card)", pts: rect(244, 20, 62, 32) }, { s: "text", k: "headw", x: 275, y: 36, v: C ? L.k : L.w }, small("headt", 275, 10, C ? "stolen" : "in a head"));
      if (s.got || s.end) A.push({ s: "text", k: "sum", x: 172, y: 28, v: !s.got ? "never got in" : s.got === 1 ? "got in once" : `got in ${s.got} times` }); if (s.end && s.got) A.push(small("sumt", 172, 50, `${L.at.length} ${C ? "service" : "place"}${L.at.length === 1 ? "" : "s"} \u00d7 ${s.got / L.at.length} ${C ? "night" : "evening"}${s.got === L.at.length ? "" : "s"}`));
      // the days: each one can bring a new password
      if (!s.end) A.push({ s: "poly", k: "now", cls: "on", fill: "transparent", pts: rect(X0 + s.from * CW - .5, 61, (s.to - s.from + 1) * CW + 1, Y0 + 4 * RH - 59) });
      DAYS.forEach((d, i) => {
        const nw = days.includes(d), now = !s.end && i >= s.from && i <= s.to;
        A.push({ s: "text", k: "d" + d, x: cx(i) - (now ? 8 : 0), y: 71, v: d }); if (now) A.push({ s: "pic", k: "t" + d, pic: s.night ? "moon" : "sun", x: cx(i) + 14, y: 71, r: 14 });
        A.push({ s: "poly", k: "c" + d, tap: "d:" + d, fill: nw ? "var(--acline)" : "var(--card)", line: "var(--ac)", pts: rect(X0 + i * CW + 2, YC, CW - 4, 36), lbl: `${LONG[i]}: ${C ? nw ? "new keys. Press to keep the old ones" : "the same keys. Press for new ones" : nw ? "a new password. Press to keep the old one" : "the same password. Press for a new one"}` });
        const what = C ? "keys" : "word"; A.push(...nw ? [{ s: "text", k: "n" + d, x: cx(i), y: YC + 11, v: "new" }, { s: "text", k: "w" + d, x: cx(i), y: YC + 25, v: what }] : [small("n" + d, cx(i), YC + 15, "same"), small("w" + d, cx(i), YC + 30, what)]);
      });
      // the places with their guards: which word do they wait for, and does the other team get in?
      SERV.forEach((p, j) => {
        const y = Y0 + j * RH, mine = own.includes(p);
        A.push({ s: "poly", k: "r" + p, tap: "p:" + p, fill: mine ? "var(--acline)" : "var(--card)", line: "var(--ac)", pts: rect(0, y + 1, X0 - 6, RH - 2), lbl: C ? `${p}: ${mine ? "a key of its own. Press for the shared one" : "the shared key. Press for one of its own"}` : `The ${PLACE[p]}: ${mine ? "a password of its own. Press for the shared one" : "the shared password. Press for one of its own"}` });
        A.push({ s: "pic", k: "i" + p, pic: PIC[p][C ? 1 : 0], x: 11, y: y + RH / 2, r: 16.5 }, { s: "text", k: "l" + p, x: 50.4, y: y + RH / 2, v: C ? p : PLACE[p] });
        DAYS.forEach((d, i) => {
          const seen = i <= s.to, v = s.old ? 0 : version(days, i), k = key(group(own, p), v), done = i < s.from || seen && s.night, open = k === L.k;
          A.push({ s: "poly", k: `q${j}-${i}`, cls: done && open ? "bad" : "", fill: done && open ? "var(--badbg)" : seen ? "var(--card)" : "transparent", line: done && open ? undefined : seen ? "var(--inbd)" : "var(--pbd)", pts: rect(X0 + i * CW + 2, y + 1, CW - 4, RH - 2) });
          if (seen) A.push({ s: "text", k: `v${j}-${i}`, x: cx(i) - (done ? 7.4 : 0), y: y + RH / 2, v: C ? k : WORDS[group(own, p)][v] });
          if (done) A.push({ s: "pic", k: `m${j}-${i}`, pic: open ? C ? "robot" : "thief" : C ? "lock" : "hand", x: cx(i) + 15.2, y: y + RH / 2, r: 14 });
        });
      });
      return [
        { t: "scene", k: "week", h: Y0 + 4 * RH + 6 + 14, mw: 480, x: [0, 346], y: [0, Y0 + 4 * RH + 6], down: true, shapes: A, can: C ? "Press a day or a service" : "Press a day or a place", alt: C ? "The key in the repo and the bot's copy. Below, five nights and four services" : "The word in the snow and in a head. Below, five evenings and four places with guards" },
        C ? { t: "vars", k: "now", more: true, items: [["repo", s.snow ? `{"app.py": "${L.k}"}` : "{}"]].concat(s.head ? [["stolen", L.k]] : [], s.old ? [] : [["day", DAYS[s.to]], ["log", `${4 * (s.night ? s.to + 1 : s.from)} entries, ${s.got} True`]]) } : null,
      ];
    },
    tap(k, s, inp) {
      const [t, v] = k.split(":"), f = t === "d" ? "days" : "own", has = inp[f].includes(v);
      return { inp: Object.assign({}, inp, { [f]: (t === "d" ? DAYS : SERV).filter(x => x === v ? !has : inp[f].includes(x)) }) };
    },
    goals: [
      { n: { e: "Only one new password in the whole week, and the other team never gets in", c: "Only one rotation in the whole week, and the bot never gets in" }, ok: x => x.inp.days.length === 1 && inside(x.result) === 0, by: { inp: { days: ["Mon"], own: [] } } },
      { n: { e: "No new password before Thursday, and the other team gets in only 3 times", c: "No rotation before Thursday, and the bot gets in only 3 times" }, ok: x => !x.inp.days.some(d => DAYS.indexOf(d) < 3) && inside(x.result) === 3, by: { inp: { days: ["Thu"], own: ["database"] } } },
      { n: { e: "Monday goes by without a new password, and the other team gets in only once", c: "Monday goes by without a rotation, and the bot gets in only once" }, ok: x => !x.inp.days.includes("Mon") && inside(x.result) === 1, by: { inp: { days: ["Tue"], own: ["database"] } } },
    ],
    think: [
      "When a secret gets out, ask two things: <b>how many doors does it open, and how long does it still work?</b> One times the other is the damage.",
      "First make the secret worthless. Then read the log, look what was done with it, and tidy up. All of that can wait for an hour. The attacker doesn't wait.",
      "Be ready for the leak that nobody notices: a secret for each service, and keys that stop working by themselves after a short time.",
      "Then fix the cause, or the new key gets out in the same way. It belongs in a secrets manager, and not in the code.",
    ],
    life: [
      "The key card of a hotel stops working on the day you leave. If somebody finds it a week later, it opens nothing.",
      "One password for everything: if one website loses it, strangers try it everywhere. A password for each website keeps the damage small.",
      "Somebody still has a key to your flat, and you don't know who. Then you don't search for the key. You change the lock.",
    ],
    map: [
      ["The word in the snow", `The key in ${co("repo")}: a secret in public code`],
      ["The head of somebody who has read it", `${co("stolen")}: a copy that you can't delete`],
      ["Wiping the word out", `${co("repo.clear()")}: it doesn't change ${co("keys")}`],
      ["A guard who only hears the word", "A service: it compares keys, and can't see who sends them"],
      ["The shared password", `${co('"shared"')}: one key for several services`],
      ["A password for one place", `A service in ${co("own")}`],
      ["A new password", "A rotation: new keys, and the old ones are refused"],
      ["Asking the guards", `Reading ${co("log")}, the access log`],
    ],
    limit: "In real life it's faster: a bot can find a key in a public repository within seconds and use it at once. So even a quick rotation can come too late: read the log afterwards, and look for users and keys that the attacker has made. Here a rotation does two things in one step. With many providers, the old key goes on working next to the new one until you revoke it. A real log also holds the calls of your own programs, with times and network addresses, so it knows more than these guards. And git isn't like snow: if you only delete the file, the old commit with the key stays in the history. Real keys are long and random. k471 is short, so that you can compare it by eye.",
  });
})();
