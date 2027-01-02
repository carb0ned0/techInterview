// ==== net.handshake ====
{
// A TCP connection from the first SYN to the end of TIME_WAIT: two state machines and a network that loses what the learner presses.
(() => {
  // (my state, what arrives) -> (new state, answers). The first nine are shown in the code, the rest is REPEATS
  const RULES = {
    "LISTEN SYN": ["SYN_RCVD", ["SYN+ACK"]], "SYN_SENT SYN+ACK": ["ESTABLISHED", ["ACK", "data"]], "SYN_RCVD ACK": ["ESTABLISHED", []],
    "ESTABLISHED data": ["ESTABLISHED", ["ACK"]], "ESTABLISHED ACK": ["ESTABLISHED", ["FIN"]], "ESTABLISHED FIN": ["CLOSE_WAIT", ["ACK", "FIN"]],
    "FIN_WAIT_1 ACK": ["FIN_WAIT_2", []], "FIN_WAIT_2 FIN": ["TIME_WAIT", ["ACK"]], "LAST_ACK ACK": ["CLOSED", []],
    "SYN_RCVD SYN": ["SYN_RCVD", ["SYN+ACK"]], "SYN_RCVD data": ["ESTABLISHED", ["ACK"]], "ESTABLISHED SYN+ACK": ["ESTABLISHED", ["ACK"]],
    "FIN_WAIT_1 FIN": ["TIME_WAIT", ["ACK"]], "TIME_WAIT FIN": ["TIME_WAIT", ["ACK"]], "LAST_ACK FIN": ["LAST_ACK", ["ACK"]],
    "CLOSED SYN": ["CLOSED", ["RST"]], "CLOSED FIN": ["CLOSED", ["RST"]], "SYN_SENT RST": ["CLOSED", []], "LAST_ACK RST": ["CLOSED", []],
  };
  const OTHER = { client: "server", server: "client" };
  // plays the whole conversation; every segment sent becomes one event
  function talk({ lost, home, stay }) {
    const st = { client: "SYN_SENT", server: home ? "LISTEN" : "CLOSED" }, timer = {}, last = {}, tries = { client: 0, server: 0 }, ev = [];
    let wire = [["client", "SYN"]], order = [], gave = null;
    while (ev.length < 40) {
      let again = false;
      if (!wire.length) { const who = order[0]; if (!who) break; if (tries[who] === 3) { gave = who; break; } again = true; wire.push([who, timer[who]]); }
      const [who, seg] = wire.shift(), to = OTHER[who], had = ev.some(x => x.who === who && x.seg === seg && !x.lost);
      if (seg === "FIN") st[who] = { ESTABLISHED: "FIN_WAIT_1", CLOSE_WAIT: "LAST_ACK" }[st[who]] || st[who];
      if (seg !== "ACK" && seg !== "RST") { tries[who] = last[who] === seg ? tries[who] + 1 : 1; last[who] = timer[who] = seg; order = order.filter(x => x !== who).concat(who); }
      const from = st[who], x = { who, to, seg, again, had, lost: lost.includes(ev.length + 1), before: st[to], n: 0 };
      if (seg === "ACK" && !stay && st[who] === "TIME_WAIT") st[who] = "CLOSED";
      x.from = from;
      if (!x.lost) { const [nw, ans] = RULES[st[to] + " " + seg]; x.n = ans.length; if (nw !== st[to]) order = order.filter(z => z !== to); st[to] = nw; wire = wire.concat(ans.map(a => [to, a])); }
      x.st = { ...st }; ev.push(x);
    }
    return { ev, gave, st };
  }
  const code = t => `<code>${t}</code>`, WHO = { client: "Ana", server: "Ben" };
  const SEG = { SYN: "Can you hear me?", "SYN+ACK": "Yes. Hear me?", ACK: "Yes, I heard you", data: "Soup is at six", FIN: "Bye from me", RST: "What talk?" };
  const STATE = { LISTEN: "radio on", SYN_SENT: "calls Ben", SYN_RCVD: "heard a call", ESTABLISHED: "ready to talk", FIN_WAIT_1: "said goodbye", FIN_WAIT_2: "Ben may still talk", CLOSE_WAIT: "Ana is done", LAST_ACK: "said goodbye", TIME_WAIT: "still listening", CLOSED: "radio off" };
  const word = (x) => x.seg === "ACK" ? (x.from === "ESTABLISHED" && x.who === "client" ? "Yes, I can" : x.before === "ESTABLISHED" ? "Got it" : "OK, bye") : x.seg === "RST" && x.who === "server" ? "No Ben here" : SEG[x.seg];
  // what an arriving message means: [everyday, code]
  const MEAN = {
    "LISTEN SYN": ["Ben hears Ana. So her voice reaches him, but she can't know that yet.", "The SYN brings the client's first <b>sequence number</b>, from which its bytes are counted. The server notes it and answers with its own."],
    "SYN_SENT SYN+ACK": ["Now Ana knows two things: Ben hears her, and she hears him. Ben still doesn't know whether his own voice arrives.", "The ACK half confirms the client's number, the SYN half brings the server's. Now the client is <code>ESTABLISHED</code>."],
    "SYN_RCVD ACK": ["Now Ben knows it too. That is what the third message is for: both directions have been tested.", "The server's number is confirmed as well, so the server is <code>ESTABLISHED</code> too. That is the three-way handshake."],
    "ESTABLISHED data": ["The first real words. Before them came a whole \"there and back\" of testing.", "The first data. Even with no loss it had to wait for one round trip. For a tiny request that is about half of the time, and more with TLS, so programs keep connections open and reuse them."],
    "SYN_RCVD data": ["Ana already talks about soup, so she must have heard his question. The \"Yes\" that got lost isn't needed any more.", "Every segment after the SYN carries an ACK, this one too. So it confirms the server's number, and the lost ACK is never repeated."],
    "ESTABLISHED ACK": ["Ana knows that the words arrived and can stop worrying. She has nothing more to say.", "The data is confirmed, so its timer stops. The client's program has nothing more to send, so it closes its direction."],
    "ESTABLISHED FIN": ["Ben hears that Ana has nothing more to say. He confirms it at once, so that she needn't say it again.", "The server confirms at once, even if its own program isn't ready to close. Until it is, the state is <code>CLOSE_WAIT</code>."],
    "FIN_WAIT_1 ACK": ["Ana's goodbye has arrived. She keeps listening, because Ben hasn't said his.", "The client's FIN is confirmed. In <code>FIN_WAIT_2</code> it can still receive data."],
    "FIN_WAIT_2 FIN": ["Ben is done too. Ana will confirm it, and then all that can be said has been said.", "The other direction closes too. The client confirms and goes to <code>TIME_WAIT</code>, because it was the first to close."],
    "FIN_WAIT_1 FIN": ["Ben says goodbye, so he must have heard hers. The \"OK, bye\" that got lost isn't needed any more.", "This FIN carries an ACK as well, so it also confirms the client's FIN. <code>FIN_WAIT_2</code> is skipped."],
    "LAST_ACK ACK": ["Ben has his answer and switches off at once. Ana was the first to say goodbye, so she is the one who stays on.", "The server is <code>CLOSED</code> and forgets the connection. Only the side that closed first has to wait."],
    "SYN_RCVD SYN": ["Now Ben can tell that his answer got lost, so he gives it once more.", "So the server's answer was lost. It answers again and stays in <code>SYN_RCVD</code>."],
    "ESTABLISHED SYN+ACK": ["So he never heard Ana's \"Yes\", and she says it once more.", "It never got the ACK, so the client confirms again and stays <code>ESTABLISHED</code>."],
    "TIME_WAIT FIN": ["Good that Ana's radio is still on! Ben missed her \"OK, bye\", and now she can say it again.", "This is what <code>TIME_WAIT</code> is for. The last ACK was lost, and the client is still there to send it again."],
    "LAST_ACK FIN": ["So she never heard Ben's answer, and he gives it once more.", "So the server's ACK was lost, and the server sends it once more."],
    "CLOSED SYN": ["Someone does pick up, but it isn't Ben. That's a clear answer, so Ana won't have to guess.", "The machine is there, but no program listens on this port. Its answer is a RST."],
    "SYN_SENT RST": ["Ana knows at once that she can stop. A clear \"no\" is quicker than silence.", "A RST ends it at once. The program sees <b>connection refused</b>: the machine is up, but nobody listens on that port."],
    "CLOSED FIN": ["But Ana has already forgotten the talk and can't make sense of it.", "The client went to <code>CLOSED</code> without waiting. It knows nothing of this connection, so it answers with a RST."],
    "LAST_ACK RST": ["Ben is confused: did Ana hear his goodbye or not? It ended badly, although all the words had arrived.", "The server's connection ends with a reset instead of a clean close, although all the data had arrived."],
  };
  const LOST = {
    SYN: ["Only crackling. Ben has no idea that someone called.", "The SYN is lost. The server knows nothing about it, and the client gets no error."],
    "SYN+ACK": ["Ana hears only crackling. For her it's the same as if Ben had never answered.", "The SYN+ACK is lost. To the client that looks just like a lost SYN."],
    data: ["The words about the soup are gone. Ben can't miss what he never knew about.", "The data is lost. The server can't ask for it: it doesn't know that it was sent."],
    FIN: ["The goodbye is lost. The other one still thinks that the talk goes on.", "The FIN is lost. The other side stays in its old state."],
    RST: ["The answer is lost in the noise. The caller still hears nothing.", "The RST is lost, so the other side keeps waiting."],
    ack1: ["The \"Yes\" is lost. Ana doesn't notice, because she doesn't wait for an answer to it. She just goes on.", "The ACK is lost. Nobody confirms an ACK, so the client doesn't notice. It is <code>ESTABLISHED</code> and goes on."],
    ack2: ["Ben did hear the words, but Ana can't know that. Lost words and a lost \"Got it\" sound the same to her: silence.", "The data did arrive, but its ACK is lost. To the client, lost data and a lost ACK look the same."],
    ack3: ["Ben did hear the goodbye, but his answer is lost.", "The FIN did arrive, but its ACK is lost."],
    ack4: ["The very last answer is lost. Ben can't know whether Ana heard his goodbye.", "The last ACK is lost. The server is left in <code>LAST_ACK</code>, and its timer runs."],
  };
  const lines = x => { const L = x.again ? [23, 25] : []; if (x.lost) return L; const nw = x.st[x.to] !== x.before; L.push(15, 16); if (nw) L.push(17); L.push(18, 19); for (let i = 0; i < x.n; i++) L.push(20, 19); return L; };

  PLAY({
    id: "net.handshake",
    name: { e: "Two radios and a lot of noise", c: "A TCP connection, from SYN to TIME_WAIT" },
    aim: { e: "See why three messages are needed before two computers can be sure that they hear each other.", c: "See what SYN, SYN-ACK and ACK are for, and what happens when one of them is lost." },
    link: { e: "Ana is the client, the other radio is the server. \"Can you hear me?\" is the SYN, \"Yes. Hear me?\" the SYN-ACK, \"Yes, I can\" the ACK. Only then come the data: the soup.", c: "Each side sends a SYN and needs an ACK for it. The server puts its ACK and its SYN into one segment, so there are three. They cost one round trip before the first data." },
    story: { e: "Ana is on a hill. She wants to tell Ben one thing by walkie-talkie, but the line crackles and some words get lost.", c: "Two machines open a connection, send one piece of data and close it. Each knows only its own <b>state</b> and what arrives." },
    task: ({ home }) => home ? { e: "Find out why they need three messages before the first real words.", c: "Find out why it takes three segments before the first data." }
      : { e: "Find out how Ana learns that Ben isn't there.", c: "Find out how the client learns that nobody listens on the port." },
    press: ({ home }) => ({ e: `Press a message to lose it in the noise, or to let it through. Press ${home ? "Ben to put somebody else there" : "the other one to bring Ben back"}.`, c: `Press a segment to drop it, or to let it through. Press the server to ${home ? "stop" : "start"} its program.` }),
    watch: ({ home, lost }) => home ? lost.length ? { e: "What is each message before the soup good for? And who notices when one gets lost?", c: "What is each segment before the first <code>data</code> good for? And who notices when one gets lost?" }
      : { e: "What is each message before the soup good for? Could one of them be left out?", c: "What is each segment before the first <code>data</code> good for? Could one of them be left out?" }
      : { e: "The answer that Ana gets. How soon does she know that she can stop?", c: "The answer that the client gets. How soon does it know that it can stop?" },
    got: ({ home }) => home ? { e: "Neither can see the other, so each is sure only of what an answer has shown. Each needs one answer, and Ben's is also his question: that makes at least three messages. After a silence they can only ask again.", c: "Neither side can see the other, so each is sure only of what an ACK has shown. Each SYN needs one, and the server's ACK travels with its own SYN: at least three segments. After a silence they can only send again." }
      : { e: "A clear \"no\" is worth a lot. After one answer Ana knows that the radio works and that Ben isn't there. With no answer at all she could only ask again, and she would never know why.", c: "A RST is a clear \"no\". After one round trip the client knows that the machine is up and that no program listens there. With no answer at all it could only try again, and it would never know why." },
    quiz: { q: { e: "You send a friend a text message: \"Please bring bread.\" No answer comes. What do you know for sure?", c: "The client sends its data, and no ACK comes back. What does it know for sure?" },
      opts: [{ e: "Your message got lost on the way", c: "The data got lost on the way" }, { e: "Your friend has read it and said nothing", c: "The server has crashed or was switched off" }, { e: "Only that no answer has reached you", c: "Only that no ACK has reached it" }], a: 2,
      why: { e: "Perhaps your message got lost, perhaps the answer did, or your friend is asleep. From your side all three look the same. So you ask again, and it does no harm if your friend gets it twice.", c: "The data may be lost, or its ACK, or the server may be down. From the client's side all three look the same. So its timer sends the data again, and by the sequence number the server can tell a copy." } },
    start: { lost: [2], home: 1, stay: 1 }, keep: true,
    turn: { inp: { lost: [8], home: 1, stay: 1 }, e: "The line is better today, but one message near the end gets lost. Who notices it, and what happens?", c: "Now another segment is lost, near the end. Who notices it, and what happens?" },
    inputs: [
      { k: "home", n: { e: "At the other radio", c: "Server port" }, t: "pick", num: true, opts: [[1, { e: "Ben", c: "A program listens" }], [0, { e: "Somebody else", c: "Nobody listens" }]] },
      { k: "stay", n: { e: "After the goodbye, Ana", c: "After the last ACK" }, t: "pick", num: true, opts: [[1, { e: "listens a bit longer", c: "TIME_WAIT" }], [0, { e: "leaves at once", c: "Close at once" }]] },
    ],
    tries: [
      { n: { e: "A clear line", c: "Nothing lost" }, inp: { lost: [], home: 1, stay: 1 } },
      { n: { e: "The last \"OK\" gets lost", c: "Last ACK lost" }, inp: { lost: [9], home: 1, stay: 1 } },
      { n: { e: "Somebody else answers", c: "Connection refused" }, inp: { lost: [], home: 0, stay: 1 } },
    ],
    random(r) { const lost = []; for (let i = 0; i < 1 + Math.floor(r() * 3); i++) { const k = 1 + Math.floor(r() * 9); if (!lost.includes(k)) lost.push(k); } return { lost: lost.sort((a, b) => a - b), home: r() < .85 ? 1 : 0, stay: r() < .7 ? 1 : 0 }; },
    hint: { e: "Press a message to lose it in the noise, and again to let it through. Press Ben to put somebody else there.", c: "Press a segment to drop it, and again to deliver it. Press the server to stop its program." },
    code: R`RULES = {  # (my state, what arrives): (new state, answers)
    ("LISTEN", "SYN"): ("SYN_RCVD", ["SYN+ACK"]),
    ("SYN_SENT", "SYN+ACK"): ("ESTABLISHED", ["ACK", "data"]),
    ("SYN_RCVD", "ACK"): ("ESTABLISHED", []),
    ("ESTABLISHED", "data"): ("ESTABLISHED", ["ACK"]),
    ("ESTABLISHED", "ACK"): ("ESTABLISHED", ["FIN"]),
    ("ESTABLISHED", "FIN"): ("CLOSE_WAIT", ["ACK", "FIN"]),
    ("FIN_WAIT_1", "ACK"): ("FIN_WAIT_2", []),
    ("FIN_WAIT_2", "FIN"): ("TIME_WAIT", ["ACK"]),
    ("LAST_ACK", "ACK"): ("CLOSED", []),
    **REPEATS,  # copies are answered again, RST ends it
}

def receive(me, seg):
    new, answers = RULES[me.state, seg]
    if new != me.state:
        me.timer = None    # progress: stop the clock
    me.state = new
    for answer in answers:
        send(me, answer)

def timer_rings(me):
    if me.tries == 3:
        return give_up(me)
    send(me, me.timer)`,
    run(inp, add) {
      const T = talk(inp), s = { msgs: [], st: { client: "CLOSED", server: inp.home ? "LISTEN" : "CLOSED" }, end: "" }, asked = {};
      const once = (k, q) => asked[k] ? null : (asked[k] = 1, q);
      add(null, s, inp.home ? "Ben has his radio on. Ana can't see him, so first she has to find out whether they can hear each other." : "This time Ben has lent his radio to somebody else. Ana doesn't know that.", inp.home ? "The server's program listens on its port. The client knows nothing yet, except the server's address." : "The server's machine is on, but no program listens on this port.");
      T.ev.forEach((x, i) => {
        const pure = x.seg === "ACK", kind = !pure ? x.seg : x.who === "client" ? (x.from === "ESTABLISHED" ? "ack1" : "ack4") : x.before === "ESTABLISHED" ? "ack2" : "ack3", W = WHO[x.who], prev = T.ev[i - 1];
        let [e, c] = x.lost ? LOST[kind] : MEAN[x.before + " " + x.seg];
        if (!x.lost && x.seg === "data" && x.had) { e = "Ben knows about the soup already. He doesn't cook twice, but says \"Got it\" again, because Ana clearly missed it."; c = "The sequence number shows that this is a copy. The server throws it away, but confirms it again."; }
        if (x.lost && x.seg === "FIN") e = `${W}'s goodbye is lost. ${WHO[x.to]} can't know that ${W} is done.`;
        if (!inp.stay && !x.lost && x.seg === "FIN" && x.to === "client" && x.before !== "CLOSED") { e = "Ben is done too. Ana gives her last answer and forgets the whole talk in the same moment."; c = "The other direction closes too. The client sends its last ACK and is <code>CLOSED</code> at once, without <code>TIME_WAIT</code>."; }
        if (!inp.stay && kind === "ack4" && !x.lost) { e = "Ben has his answer and switches off. This time it got through, so nobody misses Ana."; c = "The ACK arrived, so the server is <code>CLOSED</code> too. Nobody needed the client any more."; }
        if (x.again) { e = `${W} has heard nothing for too long and says "${word(x)}" again. ` + e; c = `The ${x.who}'s timer rings, so it sends ${code(x.seg)} again. ` + c; }
        let q = null;
        if (x.again && prev && prev.lost) q = once("lost", { q: { e: "Something got lost. How does the talk go on?", c: "A segment was lost. How does the connection go on?" }, opts: [{ e: `${WHO[x.to]} says that something is missing`, c: `The ${x.to} reports the missing segment` }, { e: `${W} hears no answer and tries again`, c: `The ${x.who}'s timer rings and it sends again` }, { e: "The radio beeps to warn them", c: "The network returns an error" }], a: 1, why: { e: "Only the one who waits for an answer can notice the silence. Nobody else knows that anything is missing.", c: "A dropped packet leaves no trace. Here nothing else is on its way, so only the side that waits for an ACK can notice, by its timer." } });
        else if (kind === "ack1") q = once("ack", { q: { e: "Ana has heard Ben's answer. Why does she have to say one more thing?", c: "The client is ESTABLISHED. Why does it send a third segment?" }, opts: [{ e: "To say who starts talking", c: "To say how much data will come" }, { e: "To check that Ben is still there", c: "To check that the server is still up" }, { e: "Ben doesn't know yet that she hears him", c: "The server's own number isn't confirmed yet" }], a: 2, why: { e: "Ben asked a question too. Until she answers, he only knows that he can hear her.", c: "Both sides send a SYN, and each SYN needs its ACK. The middle two travel together, so it's three and not four." } });
        else if (kind === "ack3") q = once("fin", { q: { e: "Ana has said goodbye. May Ben still tell her something?", c: "The client has sent its FIN. May the server still send data?" }, opts: [{ e: "Yes, Ana only stops talking herself", c: "Yes, a FIN closes one direction" }, { e: "No, a goodbye ends the talk for both", c: "No, a FIN closes the connection" }], a: 0, why: { e: "Her goodbye means \"I'm done\", not \"I'm gone\". That's why each of them says goodbye.", c: "Each direction is closed by its own FIN. That's why closing often takes four segments." } });
        else if (kind === "ack4" && inp.stay) q = once("tw", { q: { e: "Ana now says her last \"OK, bye\". May she switch off right after it?", c: "The client sends the last ACK. May it forget the connection right after it?" }, opts: [{ e: "Yes, everything has been said", c: "Yes, both FINs have arrived" }, { e: "No, Ben has to answer it first", c: "No, that ACK needs an ACK too" }, { e: "No, this one could get lost", c: "No, the ACK could get lost" }], a: 2, why: { e: "If it gets lost, Ben says goodbye again, and somebody has to be there to answer.", c: "Nothing confirms the last ACK. If it is lost, the FIN comes again, and someone must still know what it means." } });
        s.st = x.st; s.msgs = s.msgs.concat({ who: x.who, seg: x.seg, w: word(x), lost: x.lost, again: x.again });
        const L = lines(x); add(L.length ? L : null, s, e, c, q);
      });
      const n = T.ev.length, lastE = T.ev[n - 1]; let res;
      if (T.gave) {
        const who = T.gave, o = OTHER[who], os = T.st[o]; s.st = { ...T.st, [who]: "CLOSED" }; s.end = res = "timed out";
        const left = who === "client" ? (os === "LISTEN" || os === "CLOSED" ? ["", ""] : os === "SYN_RCVD" ? [" Ben heard a call and still waits for her \"Yes\".", " The server is half open: still in <code>SYN_RCVD</code>, with memory set aside."] : os === "LAST_ACK" ? [" Ben has said goodbye too, and he still waits for an answer.", " The server is still in <code>LAST_ACK</code> and waits for an answer that won't come."] : [" Ben still thinks that they are talking. He can't see that she is gone.", ` The server is still in ${code(os)}: nobody told it. Regular "keepalive" checks find such dead connections.`]) : os === "CLOSED" || os === "TIME_WAIT" ? [" Ana had heard everything, but he will never know.", ""] : ["", ""];
        add([23, 24], s, `Three times, and never an answer. ${WHO[who]} gives up, without knowing why it stayed silent.${left[0]}`, `Three tries without an answer: <b>timed out</b>. Unlike "refused", this doesn't say why: the machine may be off, or a firewall drops everything.${left[1]}`);
      } else if (lastE.seg === "RST") {
        res = lastE.before === "SYN_SENT" ? "refused" : "reset"; s.end = res;
        add(null, s, res === "refused" ? "It's over quickly, because Ana got a clear answer. With nothing but silence, she would have asked three times." : "Ana saved a little time, and Ben pays for it. If she had listened a bit longer, the same lost message would have done no harm.", res === "refused" ? "Refused takes one round trip. With no answer at all it would be a timeout: three tries and a long wait." : "Without <code>TIME_WAIT</code> one lost ACK turned a clean end into a reset. With it, the same lost ACK would have done no harm.");
      } else {
        res = "closed"; s.st = { client: "CLOSED", server: "CLOSED" }; s.end = res;
        add(null, s, inp.stay ? `Nothing more comes, so Ana switches off. It took ${n} messages to say one thing about soup. All the others only make sure that both can hear and that nothing is missing.` : "Ana left right after her last word, and this time it did no harm. If that word had got lost, Ben would have found nobody to ask.", inp.stay ? `After ${code("2 * MSL")}, about a minute on Linux, no old packet can still turn up. ${n} segments for one piece of data: that's why an open connection is used many times.` : "No <code>TIME_WAIT</code>, and this time nothing went wrong. If the last ACK had got lost, the server would have got a RST.");
      }
      return [res, T.ev.map(x => `${x.who} ${x.seg}`)];
    },
    draw(s, { inp, code: C }) {
      // room for the whole talk from the start, so that nothing jumps while it grows
      const M = s.msgs, all = Math.max(4, talk(inp).ev.length), rh = Math.max(20, Math.min(29, 330 / all)), y0 = 74, H = y0 + all * rh + 4, N = [], E = [];
      const side = w => ({ k: w, x: w === "client" ? 34 : 296, y: 28, pic: C ? (w === "client" ? "laptop" : "server") : w === "client" ? "woman" : inp.home ? "man" : "person", lab: w === "client" ? "right" : "left", v: C ? w : w === "client" ? "Ana" : inp.home ? "Ben" : "Not Ben", sub: C ? s.st[w] : w === "server" && !inp.home ? "somebody else" : s.st[w] === "CLOSED" && !M.length ? "wants to call" : STATE[s.st[w]], cls: s.end ? (s.end === "closed" ? "ok" : "bad") : M.length && M[M.length - 1].who === w ? "on" : "", ...(w === "server" ? { tap: "home", lbl: C ? "Start or stop the server's program" : "Give the radio to somebody else, or back to Ben" } : {}) });
      N.push(side("client"), side("server"));
      for (const [k, x] of [["L", 34], ["R", 296]]) { N.push({ k: k + "0", x, y: 58, hide: true }, { k: k + "9", x, y: H, hide: true }); E.push({ a: k + "0", b: k + "9", k: k + "l", cls: "dim" }); }
      M.forEach((m, i) => { const y = y0 + i * rh, a = m.who === "client", A = a ? 36 : 294, Z = m.lost ? (a ? 254 : 76) : a ? 294 : 36, t = C ? m.seg : m.w; N.push({ k: "a" + i, x: A, y: y, hide: true }, { k: "b" + i, x: Z, y: y + 9, hide: true, v: "" });
        E.push({ a: "a" + i, b: "b" + i, k: "m" + i, dir: true, v: t + (m.lost ? " (lost)" : m.again ? " (again)" : ""), cls: m.lost ? "bad" : i === M.length - 1 ? "on" : "seen", tap: "m" + (i + 1), lbl: `Message ${i + 1}, ${t}: ${m.lost ? "lost, press to let it through" : "arrived, press to lose it"}` }); });
      return [{ t: "graph", w: 330, h: H, mw: 440, can: C ? "Press any segment to drop it" : "Press any message to lose it", alt: C ? "Segments between client and server, in time from top to bottom" : "What Ana and Ben say, from top to bottom", nodes: N, edges: E }];
    },
    tap(k, s, inp) {
      if (k === "home") inp.home = inp.home ? 0 : 1;
      else { const n = +k.slice(1); inp.lost = inp.lost.includes(n) ? inp.lost.filter(x => x !== n) : inp.lost.concat(n).sort((a, b) => a - b); }
      const n = talk(inp).ev.length; inp.lost = inp.lost.filter(x => x <= n);   // forget losses that no longer happen
      return { inp };
    },
    goals: [
      { n: { e: "Lose exactly one message, so that still nobody has to say anything twice", c: "Drop exactly one segment without causing any retransmission" }, ok: x => x.end && x.inp.home && x.inp.lost.length === 1 && x.result[0] === "closed" && x.s.msgs.filter(m => m.lost).length === 1 && !x.s.msgs.some(m => m.again), by: { inp: { lost: [3], home: 1, stay: 1 } },
        hint: { e: "You only say something again if you wait for an answer. Which message needs no answer?", c: "Only a segment that waits for an ACK is sent again. Which one doesn't wait?" }, how: { e: "It loses Ana's \"Yes, I can\". She waits for no answer to it and goes on with the soup. So Ben can tell that she heard him, and needn't ask again.", c: "It drops the third segment. An ACK gets no ACK, so no timer runs for it. The data that follows carries an ACK too, and that confirms the server's SYN." } },
      { n: { e: "Make Ana give up before she can say anything about soup", c: "Make the client time out while it is still in SYN_SENT" }, ok: x => x.end && x.result[0] === "timed out" && !x.s.msgs.some(m => m.seg === "data"), by: { inp: { lost: [1, 2, 3], home: 1, stay: 1 } },
        hint: { e: "Ana gives up after three tries. What must never reach Ben?", c: "The client gives up after three tries. Which segment must never arrive?" }, how: { e: "It loses Ana's first call three times in a row. Ben hears nothing, so he can't answer. After three tries without an answer, Ana gives up.", c: "It drops the SYN three times. The server never hears of it, so nothing comes back. After three tries, the client gives up: timed out." } },
      { n: { e: "Let the talk end badly for Ben, although all the words about soup arrived", c: "End the server's side with a RST although the data arrived" }, ok: x => x.end && x.result[0] === "reset", by: { inp: { lost: [9], home: 1, stay: 0 } },
        hint: { e: "Ben waits for one last answer. Who could repeat it if it gets lost? Look at \"After the goodbye, Ana\".", c: "The server waits for one last ACK. Who can send it again? Look at \"After the last ACK\"." }, how: { e: "Ana leaves at once, and her last \"OK, bye\" gets lost. So Ben says goodbye again, but she has forgotten the talk. Her answer only confuses him.", c: "The client skips TIME_WAIT, and its last ACK is lost. The server sends its FIN again, but the client knows nothing of it any more and answers with a RST." } },
    ],
    think: ["For each side ask: <b>what does it know for sure?</b> Only what an answer has shown it. The third message exists because the server needs its proof too.", "Silence has many causes: a lost question, a lost answer, nobody there. The only thing to do is ask again, so a repeated message must do no harm.", "Count the round trips before the first useful byte. If that is most of the time, keep the connection open and use it again."],
    life: ["\"Connection refused\" means that a machine did answer, but no program was listening. \"Connection timed out\" means that no answer came at all.", "Browsers and apps keep connections to a server open for a while, so that the next request can skip the handshake.", "A busy program that opens a new connection for every request can run out of free ports: many are still in <code>TIME_WAIT</code>."],
    map: [["Ana calls first", "The client sends <code>SYN</code>"], ["\"Yes. Hear me?\"", "<code>SYN+ACK</code>: an answer and a question in one"], ["\"Yes, I can\"", "The third step, <code>ACK</code>"], ["\"Bye from me\"", "<code>FIN</code>, one for each direction"], ["Ana keeps her radio on for a while", "<code>TIME_WAIT</code>"], ["\"No Ben here\"", "<code>RST</code>: connection refused"], ["Saying it again after a silence", "The timer sends the segment again"]],
    limit: "Real TCP sends many segments at once and counts every byte; here one message is on its way at a time. It usually tries more often than three times and waits longer each time. When a connection closes, the server's ACK and its FIN often travel in one segment. A firewall can send a RST too, so \"refused\" doesn't always come from the machine itself. TIME_WAIT has a second job that isn't shown: old packets that arrive late must not end up in a new connection with the same addresses and ports.",
    pre: R`OTHER = {"client": "server", "server": "client"}
REPEATS = {("SYN_RCVD", "SYN"): ("SYN_RCVD", ["SYN+ACK"]), ("SYN_RCVD", "data"): ("ESTABLISHED", ["ACK"]), ("ESTABLISHED", "SYN+ACK"): ("ESTABLISHED", ["ACK"]),
 ("FIN_WAIT_1", "FIN"): ("TIME_WAIT", ["ACK"]), ("TIME_WAIT", "FIN"): ("TIME_WAIT", ["ACK"]), ("LAST_ACK", "FIN"): ("LAST_ACK", ["ACK"]),
 ("CLOSED", "SYN"): ("CLOSED", ["RST"]), ("CLOSED", "FIN"): ("CLOSED", ["RST"]), ("SYN_SENT", "RST"): ("CLOSED", []), ("LAST_ACK", "RST"): ("CLOSED", [])}
class Side:
    def __init__(self, name, state):
        self.name, self.state, self.timer, self.tries, self.last, self.since = name, state, None, 0, None, 0
def send(me, seg): wire.append((me.name, seg))
def give_up(me):
    me.state = "CLOSED"
    return "timed out"
def talk(lost, home, stay):
    global wire
    side = {"client": Side("client", "SYN_SENT"), "server": Side("server", "LISTEN" if home else "CLOSED")}
    wire, log, end = [("client", "SYN")], [], "closed"
    while True:
        if not wire:
            waiting = sorted((x for x in side.values() if x.timer), key=lambda x: x.since)
            if not waiting: break
            if timer_rings(waiting[0]): return ["timed out", log]
        who, seg = wire.pop(0)
        me, to = side[who], side[OTHER[who]]
        log.append(who + " " + seg)
        if seg == "FIN": me.state = {"ESTABLISHED": "FIN_WAIT_1", "CLOSE_WAIT": "LAST_ACK"}.get(me.state, me.state)
        if seg not in ("ACK", "RST"):
            me.tries = me.tries + 1 if me.last == seg else 1
            me.timer = me.last = seg
            me.since = len(log)
        if seg == "ACK" and not stay and me.state == "TIME_WAIT": me.state = "CLOSED"
        if len(log) in lost: continue
        if seg == "RST": end = "refused" if to.state == "SYN_SENT" else "reset"
        receive(to, seg)
    return [end, log]`,
    py: ({ lost, home, stay }) => `talk(${JSON.stringify(lost)}, ${home ? "True" : "False"}, ${stay ? "True" : "False"})`,
  });
})();
}
// ==== net.tls ====
// TLS in small numbers: a key exchange that may be watched, and a certificate check that stops the one who swaps it.
(() => {
  const P = 23, G = 5, MID = 13, Y = [246, 205, 72], LETTER = "PAY LEA";
  const COL = { 6: ["red", [214, 60, 60]], 9: ["pink", [236, 128, 178]], 4: ["brown", [128, 84, 50]], 15: ["blue", [40, 130, 220]], 7: ["green", [52, 150, 84]], 10: ["purple", [128, 72, 188]], 13: ["grey", [96, 100, 108]] };
  const pow = (b, e) => { let v = 1; for (let i = 0; i < e; i++) v = v * b % P; return v; };
  const mix = (...k) => "#" + [0, 1, 2].map(i => Math.round(k.reduce((s, x) => s * COL[x][1][i], Y[i]) ** (1 / (k.length + 1))).toString(16).padStart(2, "0")).join("");   // yellow and the secret colours in equal parts
  const pure = k => "#" + COL[k][1].map(v => v.toString(16).padStart(2, "0")).join("");
  const shift = (t, k) => t.replace(/[A-Z]/g, c => String.fromCharCode(65 + (c.charCodeAt(0) - 65 + k + 26) % 26));   // the toy cipher
  const code = t => `<code>${t}</code>`, name = k => COL[k][0];
  const REAL = { name: ["Bank", "bank.example.com"], ca: ["city office", "Trust CA"] };
  const ID = {
    name: { name: ["Max's Café", "cafe.example.com"], ca: REAL.ca, fail: 0, why: "wrong name" },
    ca: { name: REAL.name, ca: ["home-made", "Café CA"], fail: 1, why: "unknown issuer" },
    copy: { name: REAL.name, ca: REAL.ca, fail: 2, why: "no proof" },
  };

  PLAY({
    id: "net.tls",
    name: { e: "A secret, agreed in front of everybody", c: "TLS: key exchange plus certificate" },
    aim: { e: "See how two strangers agree on a secret in public, and why the ID has to be checked as well.", c: "See how both sides get a key that was never sent, and what the certificate adds to that." },
    link: { e: "The secret mix is the key that hides what Ana writes. The ID is the certificate. Its stamp comes from an office that browsers trust, and the signature shows whose pot it is.", c: "TLS first makes a key that is never sent: the key exchange. The certificate and the signature show who is at the other end. Only then does the first real data go out." },
    story: { e: "Ana sits in a café and wants to write to her bank. All post goes through the hands of Max, who runs the café.", c: "A browser talks to <code>bank.example.com</code> through a café's Wi-Fi. Whoever runs it can read every packet and change it." },
    task: ({ wire, check }) => wire === "look" ? { e: "Find out how the two agree on a secret, although Max sees everything they send.", c: "Find out how both get the same key, although the café sees everything they send." }
      : check ? { e: "Max swaps the pots. Find out where Ana catches him.", c: "The café swaps the key shares. Find out which check stops it." }
      : { e: "Ana doesn't look at the ID. Find out if somebody else can read her letter.", c: "The certificate isn't checked. Find out if somebody else can read the message." },
    press: ({ wire, check }) => ({ e: `Press Max to let him ${wire === "swap" ? "only look" : "swap the pots"}, a line of the ID to fake that line, or Ana to ${check ? "stop her from checking" : "make her check"}.`, c: `Press the café to ${wire === "swap" ? "let it just listen" : "swap the numbers"}, a line of the certificate to fake it, or the browser to ${check ? "stop" : "start"} its check.` }),
    watch: ({ wire, check }) => wire === "look" ? { e: "Which pots pass through Max's hands, and which colours he never gets to see.", c: "Which numbers the café gets to see, and which ones are never sent." }
      : check ? { e: "The three lines of the ID. Which one catches Max?", c: "The three lines of the certificate. Which one catches the café?" }
      : { e: "The secret mixes at the end. Which of them have the same colour?", c: "The keys at the end. Which of them are the same?" },
    got: ({ wire, check }) => wire === "look" ? { e: "Two strangers can agree on a secret while somebody looks on: the pots may be seen, the secret colours never leave home. But is it really the bank's pot? Only the ID and the signature can show that.", c: "Two sides can agree on a key while somebody listens: <code>A</code> and <code>B</code> may be seen, <code>a</code> and <code>b</code> are never sent. But is <code>B</code> really the bank's? Only the certificate and the signature can show that." }
      : check ? { e: "A secret is worth nothing if you share it with the wrong one. Name, stamp and signature each stop another trick. Even a perfect copy of the ID doesn't help Max, because he can't sign like the bank.", c: "Encryption is worth nothing if you share the key with the wrong one. Name, issuer and signature each stop another trick. Even a copy of the real certificate is useless without its private key." }
      : { e: "Ana shares a secret with Max, and the bank shares another one with him. Nothing looks different, so nobody notices. Only the ID and the signature could have shown whose pot it was.", c: "The browser shares a key with the café, and the bank shares another one with it. Nothing looks different, so nobody notices. Only the certificate and the signature could have shown it." },
    quiz: { q: { e: "Somebody phones you and says: \"I'm from your bank.\" The two of you agree on a secret word. What do you know for sure?", c: "An app encrypts everything, but it never checks the certificate. What does it know for sure?" },
      opts: [{ e: "That you are talking to your bank", c: "That it talks to the right server" }, { e: "Only that you both know the word", c: "Only that both ends share a key" }, { e: "That nobody can do harm with the word", c: "That nobody in between can read along" }], a: 1,
      why: { e: "A secret keeps all the others out. It doesn't say who the other one is, and that may be the very person you want to keep out. So you need a proof of who it is as well.", c: "Encryption keeps all the others out. It doesn't say who is at the other end, and that may be the one in between. So the certificate and the signature have to be checked as well." } },
    start: { wire: "look", check: 1, card: "name", a: 6, b: 15 }, restart: true,
    turn: { inp: { wire: "swap", check: 1, card: "ca", a: 9, b: 7 }, e: "This time Max swaps the pots, and shows an ID for \"Bank\" that he made at home. Does Ana notice?", c: "Now the café swaps the key shares and sends a certificate it signed itself. What does the browser notice?" },
    inputs: [
      { k: "wire", n: { e: "Max", c: "On the way" }, t: "pick", opts: [["look", { e: "only looks", c: "Only listens" }], ["swap", { e: "swaps the pots", c: "Swaps the key shares" }]] },
      { k: "card", n: { e: "The ID Max shows", c: "Fake certificate" }, t: "pick", opts: [["name", { e: "His own", c: "Wrong name" }], ["ca", { e: "Home-made", c: "Unknown issuer" }], ["copy", { e: "Copy of the bank's", c: "Copied" }]] },
      { k: "check", n: { e: "Ana checks the ID", c: "check" }, t: "pick", num: true, opts: [[1, { e: "Yes", c: "True" }], [0, { e: "No", c: "False" }]] },
      { k: "a", n: { e: "Ana's secret colour", c: "Browser's secret a" }, t: "pick", num: true, opts: [6, 9, 4].map(k => [k, { e: name(k), c: String(k) }]) },
      { k: "b", n: { e: "The bank's secret colour", c: "Bank's secret b" }, t: "pick", num: true, opts: [15, 7, 10].map(k => [k, { e: name(k), c: String(k) }]) },
    ],
    fix(inp, k) { if (k === "card") inp.wire = "swap"; return inp; },
    tries: [
      { n: { e: "Max shows his own ID", c: "Certificate of the café" }, inp: { wire: "swap", check: 1, card: "name", a: 6, b: 15 } },
      { n: { e: "Two other colours", c: "Two other secrets" }, inp: { wire: "look", check: 1, card: "name", a: 9, b: 7 } },
    ],
    random(r) { const one = L => L[Math.floor(r() * L.length)]; return { wire: r() < .3 ? "look" : "swap", check: r() < .65 ? 1 : 0, card: one(["name", "ca", "copy"]), a: one([6, 9, 4]), b: one([15, 7, 10]) }; },
    hint: { e: "Press Max to let him swap the pots. Press a line of the ID to let him fake that line. Press Ana to switch her check off or on.", c: "Press the café to let it swap the key shares. Press a line of the certificate to fake that line. Press the browser to switch its check off or on." },
    code: R`P, G = 23, 5     # public, and far too small for real use
TRUSTED = {"Trust CA"}

def find_problem(cert, sig, seen):
    if cert["name"] != "bank.example.com":
        return "wrong name"
    if cert["signed_by"] not in TRUSTED:
        return "unknown issuer"
    if not verify(cert["public_key"], sig, seen):
        return "no proof"

def connect(a, net, check=True):
    A = pow(G, a, P)
    B, cert, sig = net(A)
    if check:
        problem = find_problem(cert, sig, (A, B))
        if problem:
            return "closed: " + problem
    key = pow(B, a, P)
    return key

def server(b, A):
    B = pow(G, b, P)
    sig = sign(BANK_KEY, (A, B))
    session["key"] = pow(A, b, P)
    return B, CERT, sig`,
    run({ wire, check, card, a, b }, add) {
      const swap = wire === "swap", m = MID, A = pow(G, a), B = pow(G, b), M = pow(G, m), F = ID[card], id = swap ? F : REAL;
      const s = { A: 0, B: 0, M: 0, kb: 0, ka: 0, seen: 0, id: null, chk: ["", "", ""], arr: [], let: null, end: "" };
      const got = swap ? M : B, bankGot = swap ? M : A, ka = pow(got, a), kb = pow(bankGot, b);
      const col = name(a);
      add(null, s, `Ana and the bank have never met, so they have no secret yet. Each picks a colour that nobody else gets to see. Yellow is the one that everybody knows.`, `They share no secret yet. The browser picks ${code(`a = ${a}`)}, the bank ${code(`b = ${b}`)}, and neither ever sends it. ${code("G = 5")} and ${code("P = 23")} are known to everybody.`);
      s.A = 1; s.arr = [["a", "m", 0]];
      add([13], s, `Ana mixes ${col} into yellow and sends the pot. Anyone may see it: mixing is easy, but nobody can take the ${col} out again.`, `${code(`A = ${G} ** ${a} % ${P} = ${A}`)} goes out in the open. With real, huge numbers it would take far too long to get from ${code("A")} back to ${code("a")}.`);
      s.seen = 1; s.B = 1; if (swap) s.M = 1; s.arr = [["m", "b", 0]];
      if (swap) add([14, 23], s, `Max keeps Ana's pot and passes on one of his own: yellow with ${name(m)}. The bank can't tell, and mixes a pot for its answer.`, `The café keeps ${code(`A = ${A}`)} and sends its own ${code(`M = ${M}`)} on. The bank believes that it came from the browser and works out ${code(`B = ${B}`)}.`);
      else add([14, 23], s, `Max looks into the pot, learns nothing useful and passes it on. The bank mixes its own ${name(b)} into yellow for the answer.`, `The café copies ${code(`A = ${A}`)} and passes it on. The bank works out ${code(`B = ${G} ** ${b} % ${P} = ${B}`)}.`);
      s.kb = 1; s.arr = [["b", "m", 0]]; s.seen = 2;
      add([24, 25, 26], s, `The bank stirs ${name(b)} into the pot it got. That is its secret mix, and it stays there. Its own pot goes back with its ID, and with its signature on the pot.`, `The bank keeps ${code(`key = ${bankGot} ** ${b} % ${P} = ${kb}`)}. It sends ${code("B")}, its certificate and a signature over both numbers: the one it got and its own.`,
        swap ? { q: { e: `The bank stirs ${name(b)} into the pot it got. Who can make the same mix?`, c: `The bank got ${M} and works out its key from it. Who can get the same key?` }, opts: [{ e: "Ana", c: "The browser" }, { e: "Max", c: "The café" }, { e: "Nobody", c: "Nobody" }], a: 1, why: { e: `That pot came from Max. He knows the ${name(m)} in it, and Ana doesn't.`, c: "M came from the café, and only the café knows the secret behind it." } } : null);
      s.id = { name: id.name, ca: id.ca }; s.arr = [["m", "a", swap ? 1 : 0]];
      const sent = { name: "He adds his own ID, with a real stamp from the city office.", ca: "He adds an ID for \"Bank\" that he made at home.", copy: "He adds a perfect copy of the bank's ID, and signs the pot himself." }[card], sentC = { name: "It adds a real certificate, but for its own name.", ca: "It adds a certificate for the bank's name that it signed itself.", copy: "It adds a copy of the bank's real certificate. Certificates are public, but the private key stays at the bank." }[card];
      if (swap) add(null, s, `Max keeps the bank's pot and gives Ana his own. ${sent}`, `The café keeps ${code("B")} and answers with its own ${code(`M = ${M}`)}. ${sentC}`);
      else add(null, s, `Max has now looked into both pots. He passes the second one on too, with the bank's ID and signature.`, `The café has copied both ${code("A")} and ${code("B")}. The browser gets ${code("B")}, the certificate and the signature.`);
      let stop = "";
      if (!check) { s.chk = ["skipped", "skipped", "skipped"]; add([15], s, `Ana finds the ID a nuisance and doesn't look at it. She just believes that the pot comes from the bank.`, `${code("check=False")}: the certificate isn't looked at. Whoever sent this key share is taken for the bank.`); }
      else {
        const OK = [["Ana checks three things on the ID. First the name: it's the bank's. But anyone can write a name on a card.", `The certificate is for ${code("bank.example.com")}. That alone proves nothing: anyone can write that name.`], ["Second, the stamp: it's the city office's, and Ana trusts that office. So what the card says is true.", `${code("Trust CA")} is in ${code("TRUSTED")}, the list that came with the browser. So the certificate is real.`], ["Third, the signature: the one on this pot matches the one on the card. Only the bank can sign like that, so the pot is the bank's.", `The signature fits the public key in the certificate and both numbers. Only the owner of the private key can make it, so ${code("B")} is the bank's.`]];
        const BAD = [["Ana checks the name first. It's a real ID, but it says \"Max's Café\". Ana wanted the bank, so she stops here.", "A valid certificate, but for another name. It proves who sent it: not the bank."], ["Second, the stamp: it's home-made. Ana doesn't know that office, so the name on the card is worth nothing.", `The name is right, but ${code("Café CA")} isn't in ${code("TRUSTED")}. Anyone can sign a certificate for any name.`], ["Third, the signature. The card is the bank's, but the signature on the pot isn't. Max can copy a card, but he can't sign like the bank.", "The certificate is real, but the signature doesn't fit its public key. The café has no private key to sign with."]];
        const Q = [{ q: { e: "This ID has a real stamp from the city office. Is that enough for Ana?", c: "This certificate is signed by a trusted CA. Is that enough?" }, opts: [{ e: "Yes, a real stamp makes it a real ID", c: "Yes, a trusted CA has signed it" }, { e: "No, the name must be right too", c: "No, the name must match too" }], a: 1, why: { e: "The stamp only says that the card is real. The card can still be somebody else's.", c: "A CA signs certificates for anyone, each for their own name. The name must be the one you wanted." } },
          { q: { e: "The name is right. Can Ana trust this ID?", c: "The name matches. Can the browser trust this certificate?" }, opts: [{ e: "No, first see who stamped it", c: "No, first see who signed it" }, { e: "Yes, it says \"Bank\"", c: "Yes, it says bank.example.com" }], a: 0, why: { e: "Max can write any name he likes. It only counts if somebody she trusts has checked it.", c: "The name is just text. It counts only when a CA that the browser trusts vouches for it." } },
          { q: { e: "Name and stamp are right: it's an exact copy of the bank's ID. Does Max get away with it?", c: "Name and issuer are right: it's the bank's real certificate, copied. Does the café get away with it?" }, opts: [{ e: "Yes, the ID is in order", c: "Yes, the certificate is valid" }, { e: "No, his signature won't match", c: "No, it can't sign the numbers" }, { e: "No, copies look different", c: "No, a certificate can't be copied" }], a: 1, why: { e: "An ID may be seen by anyone, so it can be copied. The signature has to be made fresh on this very pot.", c: "The bank sends its certificate to everybody. What proves it is the bank is a fresh signature, made with the private key." } }];
        for (let i = 0; i < 3 && !stop; i++) {
          const bad = swap && F.fail === i; s.chk[i] = bad ? "wrong" : "fits"; if (bad) stop = F.why; s.arr = [];
          const L = [[15, 16, 5], [7], [9]][i].concat(bad ? [[6], [8], [10]][i].concat(17, 18) : i === 2 ? [17] : []);
          if (bad) s.end = "closed";
          const [e, c] = (bad ? BAD : OK)[i];
          add(L, s, e, c + (bad ? ` ${code("connect")} stops.` : ""), bad ? Q[i] : null);
        }
      }
      if (stop) {
        add(null, s, "The check comes before the first real word. So no letter was written, and Max has nothing to read.", `Nothing private was sent: the check comes before the first real data. A browser shows an error page now instead of the site.`);
        return ["closed: " + stop, kb];
      }
      s.ka = 1; s.arr = [];
      if (swap) add([19, 20], s, `Ana stirs her ${col} into the pot she got, which was Max's. So she has the same mix as Max. The bank has another one, and also shares it with Max.`, `${code(`key = ${got} ** ${a} % ${P} = ${ka}`)}. The café gets the same from ${code(`${A} ** ${m} % ${P}`)}. With the bank it shares another key, ${kb}.`, { q: { e: "Ana is about to stir up her secret mix. Who will have the same one?", c: "The browser works out its key. Who will have the same one?" }, opts: [{ e: "The bank", c: "The bank" }, { e: "Max", c: "The café" }, { e: "Nobody", c: "Nobody" }], a: 1, why: { e: "She stirs her colour into Max's pot. A secret mix is shared with whoever made the pot.", c: "The key is shared with whoever made the key share. The exchange itself doesn't say who that is." } });
      else add([19, 20], s, `Ana stirs her ${col} into the bank's pot. Yellow, ${name(b)}, ${col}: the bank has the same three in its pot, only stirred in another order.`, `${code(`key = ${got} ** ${a} % ${P} = ${ka}`)}, the bank's number too. Both are ${code(`${G} ** (${a} * ${b}) % ${P}`)}, and the key itself was never sent.`, { q: { e: `Ana stirs her ${col} into the bank's pot. What does she get?`, c: "The browser works out B ** a % P. What does it get?" }, opts: [{ e: "Another mix: she and the bank used different secrets", c: "Another number: a and b are different" }, { e: "The bank's secret colour", c: "The bank's secret b" }, { e: "The same mix as the bank", c: "The same key as the bank" }], a: 2, why: { e: "It doesn't matter in which order you stir. Both pots end up with yellow and both secret colours.", c: "(G ** b) ** a and (G ** a) ** b are the same number, because a * b = b * a." } });
      const c1 = shift(LETTER, ka), c2 = shift(LETTER, kb); s.let = { a: LETTER, m: swap ? LETTER : c1, b: LETTER, w1: c1, w2: c2 }; s.arr = swap ? [["a", "m", 1], ["m", "b", 1]] : [["a", "b", 1]];
      if (swap) add(null, s, `Ana locks her letter with the mix, so it's safe from everybody except Max. He reads it and locks it again for the bank, and neither Ana nor the bank notices.`, `The browser encrypts with ${ka}, the café decrypts, reads, and encrypts again with ${kb}. Both ends see a working connection.`);
      else add(null, s, `Now the secret mix is their key. Ana locks her letter with it, and only the same mix opens it again. Max sees nothing but nonsense.`, `From here on both use the key for fast encryption. The café sees only ${code(c1)}. Real TLS also notices if one letter was changed on the way.`, { q: { e: "Max has seen both pots, and he has yellow too. Can he read the letter?", c: "The café knows P, G, A and B. With numbers as big as in real life, can it work out the key?" }, opts: [{ e: "Yes, he stirs the two pots together", c: "Yes, it multiplies A and B" }, { e: "No, he lacks a secret colour", c: "No, it needs a or b" }], a: 1, why: { e: "Both pots together contain yellow twice, and that's another colour. He would need the pure secret of one of them.", c: "A * B is G ** (a + b), not G ** (a * b). It needs a or b. With 23 it could try them all. With real sizes that would take far too long." } });
      s.end = swap ? "read" : "safe"; s.arr = [];
      add(null, s, swap ? "A secret is worth nothing if it's shared with the wrong one. If Ana had looked at the ID, she would have noticed that the pot wasn't the bank's." : check ? "Max saw everything that was sent, and it didn't help him: the secret mix was never sent. And thanks to the ID, Ana knows that she shares it with the bank." : "It works without checking too, and that's the trap: nothing looks different. If Max had swapped the pots, Ana wouldn't have noticed.", swap ? `This is what happens without the check: encrypted, but for the wrong one. With ${code("check=True")} the connection would have stopped before the first real data.` : check ? "Listening isn't enough to get the key, because the key was never sent. And the certificate shows that it's shared with the bank." : `With ${code("check=False")} everything still works, so nobody notices the hole. If the café had swapped the key shares, the browser wouldn't have noticed.`);
      return [ka, kb];
    },
    draw(s, { inp, code: C }) {
      const swap = inp.wire === "swap", { a, b, check } = inp, m = MID, X = { a: 48, m: 173, b: 298 }, S = [], v = (e, c) => C ? c : e;
      // from top to bottom: who, their own colours, what is sent, the secret mixes, the letters
      const R = { who: 16, own: 92, sent: 146, mix: 200, post: 240 };
      const who = (k, pic, t, cls, tap, lbl) => S.push({ s: "pic", k: "who" + k, pic, x: X[k], y: R.who, r: 34, cls, tap, lbl }, { s: "text", k: "t" + k, x: X[k], y: R.who + 34, v: t });
      const pot = (k, x, y, fill, t, cls) => S.push({ s: "circle", k, x, y, r: 14, fill, v: t, cls: cls || "" });
      who("a", v("woman", "browser"), v(check ? "Ana checks" : "Ana trusts", check ? "browser checks" : "browser trusts"), s.end === "read" ? "bad" : s.end ? "ok" : "", "ana", v(check ? "Ana checks the ID. Press so that she doesn't" : "Ana doesn't check the ID. Press so that she does", check ? "The browser checks the certificate. Press to switch the check off" : "The browser doesn't check the certificate. Press to switch the check on"));
      who("b", v("bank", "server"), v("Bank", "bank"), ""); who("m", v("man", "router"), v(swap ? "Max swaps" : "Max looks", swap ? "café swaps" : "café listens"), "on", "mid", v(swap ? "Max swaps the pots. Press to let him only look" : "Max only looks. Press to let him swap the pots", swap ? "The café swaps the key shares. Press to let it only listen" : "The café only listens. Press to let it swap the key shares"));
      pot("pa", X.a, R.own, pure(a), v("secret: " + name(a), "a = " + a)); pot("pb", X.b, R.own, pure(b), v("secret: " + name(b), "b = " + b));
      if (swap) pot("pm", X.m, R.own, pure(m), v("own", "m=" + m));
      if (s.seen > 0) pot("sa", X.m - 43, R.own, mix(a), v("Ana's", "A=" + pow(G, a)));
      if (s.seen > 1) pot("sb", X.m + 43, R.own, mix(b), v("bank's", "B=" + pow(G, b)));
      if (!s.A) pot("y", X.m, R.sent, mix(), v("yellow for all", "P = 23, G = 5"));
      if (s.A) pot("A", X.a, R.sent, mix(a), v("sent", "A = " + pow(G, a)));
      if (s.B) pot("B", X.b, R.sent, mix(b), v("sent", "B = " + pow(G, b)));
      if (s.M) pot("M", X.m, R.sent, mix(m), v("sent", "M = " + pow(G, m)));
      const kA = pow(pow(G, a), swap ? m : b), kB = pow(pow(G, b), swap ? m : a);
      if (s.ka) pot("ka", X.a, R.mix, swap ? mix(a, m) : mix(a, b), v("secret mix", "key = " + kA));
      if (s.kb) pot("kb", X.b, R.mix, swap ? mix(b, m) : mix(a, b), v("secret mix", "key = " + kB));
      if (swap && s.ka) { pot("k1", X.m - 26, R.mix, mix(a, m), v("Ana's", "" + kA)); pot("k2", X.m + 26, R.mix, mix(b, m), v("bank's", "" + kB)); }
      if (!swap && s.ka) S.push({ s: "text", k: "no", x: X.m, y: R.mix, v: v("can't mix it", "no key") });
      for (const [f, t, w] of s.arr) { const d = X[t] > X[f] ? 1 : -1, y = s.let ? R.post : R.sent, off = s.let ? 0 : 1, g = k => k === "m" ? (s.M && off ? 20 : 6) : off ? 20 : 6; S.push({ s: "arrow", k: "ar" + f + t + y, a: [X[f] + d * g(f), y], b: [X[t] - d * g(t), y], v: s.let ? (f === "m" ? s.let.w2 : s.let.w1) : undefined, cls: w && swap ? "bad" : "on" }); }
      const T = ["name", "ca", "sig"], say = { fits: v("checked: right", "ok"), wrong: v("checked: wrong!", "fails!"), skipped: v("not checked", "not checked"), "": s.id ? v("not checked yet", "to check") : "not here yet" };
      const val = i => i === 2 ? "" : ": " + (s.id ? s.id[T[i]][C ? 1 : 0] : "?"), nm = [v("Name", "name"), v("Stamp", "signed_by"), v("Signature on the pot", "signature over A and B")];
      return [
        { t: "scene", h: 262, x: [0, 346], y: [0, 248], down: true, mw: 450, alt: v("Ana, Max and the bank with their paint pots", "Browser, café and bank with the numbers each one has"), shapes: S },
        s.let ? { t: "lines", k: "let", prose: !C, cap: v("The letter", "The first message"), items: [
            { k: "a", pic: v("woman", "browser"), v: `${v("Ana writes", "browser sends")}: ${s.let.a}` },
            { k: "m", pic: v("man", "router"), v: `${v("Max sees", "café sees")}: ${s.let.m}`, sub: swap ? v("he can read it", "can read it") : v("nonsense", "no key"), cls: swap ? "bad" : "ok" },
            { k: "b", pic: v("bank", "server"), v: `${v("Bank reads", "bank reads")}: ${s.let.b}` }] }
          : { t: "lines", k: "id", prose: !C, cap: v(check ? "The ID that comes with the pot" : "The ID that comes with the pot. Ana won't look", check ? "Certificate and signature" : "Certificate and signature, check=False"), items: T.map((k, i) => ({ k, pic: C ? undefined : ["idcard", "certificate", "pencil"][i], v: nm[i] + val(i), sub: say[s.chk[i]], cls: s.chk[i] === "fits" ? "ok" : s.chk[i] === "wrong" ? "bad" : s.chk[i] === "skipped" ? "dim" : "", tap: "f" + ["name", "ca", "copy"][i], lbl: `${nm[i]}${val(i)}, ${say[s.chk[i]]}. ${v("Press to let Max cheat here", "Press to let the café cheat here")}` })) },
      ];
    },
    tap(k, s, inp) { if (k === "ana") inp.check = inp.check ? 0 : 1; else if (k === "mid") inp.wire = inp.wire === "swap" ? "look" : "swap"; else { inp.wire = "swap"; inp.card = k.slice(1); } return { inp }; },
    goals: [
      { n: { e: "Let Max read the letter, without Ana or the bank noticing", c: "Let the café read the message while both ends see a working connection" }, ok: x => x.end && x.s.end === "read", by: { inp: { wire: "swap", check: 0, card: "ca", a: 6, b: 15 } },
        hint: { e: "Max has to do more than look. And there is one thing Ana must not do.", c: "Listening isn't enough. And what must the browser leave out?" }, how: { e: "Max swaps the pots, and Ana doesn't check the ID. So she shares a secret mix with him, and the bank shares another one. He reads the letter and passes it on.", c: "The café swaps the key shares, and the certificate isn't checked. So it shares one key with each side, decrypts the message and encrypts it again." } },
      { n: { e: "Max shows an ID with the right name and a real stamp. Catch him all the same", c: "Name and issuer are right. Make the connection close all the same" }, ok: x => x.end && x.result[0] === "closed: no proof", by: { inp: { wire: "swap", check: 1, card: "copy", a: 6, b: 15 } },
        hint: { e: "Look at \"The ID Max shows\". Which one has the right name and a real stamp?", c: "Look at \"Fake certificate\". Which one has the right name and a trusted issuer?" }, how: { e: "Max shows a copy of the bank's ID, and Ana checks. Name and stamp are right, but he can't sign like the bank. So the signature on the pot gives him away.", c: "The café sends a copy of the real certificate. Name and issuer are right, but without the private key it can't make a signature that fits." } },
      { n: { e: "Ana doesn't check, and still nobody else can read the letter", c: "Switch the check off and still keep the message private" }, ok: x => x.end && !x.inp.check && x.s.end === "safe", by: { inp: { wire: "look", check: 0, card: "copy", a: 6, b: 15 } },
        hint: { e: "The check protects Ana from a swapped pot. So what may Max do here, and what not?", c: "The check protects against a swapped key share. So what may the café do here?" }, how: { e: "Max only looks. So Ana gets the bank's own pot, and he can't make their mix. But it was luck: if he had swapped the pots, she wouldn't have noticed.", c: "The café only listens, so both sides share a key it can't work out. But it was luck: without the check, a swap would have gone unnoticed." } },
    ],
    think: ["Ask two questions about every protected line: <b>can anyone read it</b>, and <b>who is at the other end</b>? A good answer to the first says nothing about the second.", "Expect that everything on the way is seen and copied. A proof must be something that can't be reused, such as a fresh signature on this one message.", "Try what happens when someone cheats, not only when all goes well. A check that is switched off looks fine on every normal day."],
    life: ["The <code>https</code> in a web address: your browser does this before it sends anything you type.", "A full-page warning about a certificate means that a check like these failed: often a wrong name, an unknown issuer or a date that has passed.", "A web address you never meant to visit can have a valid certificate too. It proves the name in the address, not that the people behind it are honest."],
    map: [["Yellow, which everybody has", "The public numbers <code>P</code> and <code>G</code>"], ["A secret colour", "A private number: <code>a</code> or <code>b</code>, new for every connection"], ["The pot that is sent", "A key share: <code>A</code> or <code>B</code>"], ["The secret mix", "The session key, the same at both ends"], ["Max", "Whoever controls the network in between"], ["The ID with its stamp", "The certificate, signed by a CA"], ["The bank's signature on its ID", "The public key in the certificate: anyone can compare with it"], ["The signature on the pot", "Proof of the private key (CertificateVerify)"]],
    limit: "The numbers are tiny so that you can follow them: with 23 anyone can try every secret. The letters are just shifted along the alphabet by the key. A signature on paper can be imitated. A digital one can't be made without the private key, and here it is only a stand-in. A real certificate doesn't just name its CA: it carries the CA's signature, and the browser checks that too, along with dates and chains of certificates. In TLS 1.3 the server signs the whole exchange so far, and the certificate itself is already encrypted.",
    pre: R`BANK_KEY, CAFE_KEY, session = "bank-private", "cafe-private", {}
PAIR = {"bank-public": BANK_KEY, "cafe-public": CAFE_KEY}
def sign(private, data): return (private, data)
def verify(public, sig, data): return sig == (PAIR[public], data)
CERT = {"name": "bank.example.com", "signed_by": "Trust CA", "public_key": "bank-public"}
FAKE = {"name": {"name": "cafe.example.com", "signed_by": "Trust CA", "public_key": "cafe-public"},
        "ca": {"name": "bank.example.com", "signed_by": "Café CA", "public_key": "cafe-public"}, "copy": CERT}
def look(b): return lambda A: server(b, A)
def swap(b, card):
    def net(A):
        M = pow(G, 13, P)
        server(b, M)
        return M, FAKE[card], sign(CAFE_KEY, (A, M))
    return net`,
    py: ({ wire, check, card, a, b }) => `got = connect(${a}, ${wire === "swap" ? `swap(${b}, "${card}")` : `look(${b})`}, ${check ? "True" : "False"})\nRESULT = [got, session["key"]]`,
  });
})();
// ==== net.proxy ====
{
// Proxies: one helper on the clients' side, one on the servers' side. Who is hidden, who chooses, and who sees whom.
(() => {
  const N = { ana: ["Ana", "ana"], ben: ["Ben", "ben"], fwd: ["Camp office", "fwd-proxy"], rev: ["Front desk", "rev-proxy"], w0: ["Kim", "app-1"], w1: ["Lou", "app-2"], out: ["Sweet shop", "games site"] };
  const ITEM = { list: ["price list", "/prices", "the price list", "list"], order: ["toy order", "/order", "the toy", "toy"], sweets: ["sweets order", "/play", "sweets"] };
  const the = k => ({ fwd: "the camp office", rev: "the front desk", out: "the sweet shop" }[k] || N[k][0]), Up = t => t[0].toUpperCase() + t.slice(1), code = t => `<code>${t}</code>`, cn = k => code(N[k][1]);
  const XF = code("X-Forwarded-For");
  const hasF = p => p === "both" || p === "fwd", hasR = p => p === "both" || p === "rev";

  function send(s, me, item, { place }, add) {
    const f = hasF(place), r = hasR(place), W = N[me][0], [ie, ic, got] = ITEM[item], nth = ++s.n, once = (k, q) => s.asked[k] ? null : (s.asked[k] = 1, q);
    const go = (a, b, e, c, cls) => { s.msg = { k: ++s.sent, a, b, e, c, cls }; s.at = b; };
    const shop = item !== "sweets", lt = { who: me, from: me, to: shop ? "shop" : "out", item, note: null }; s.letter = lt;
    const askS = shop ? null : once("sweets", { q: { e: "Ana writes to the sweet shop. Where does this letter end up?", c: "ana asks for a page on games.example.com. Where does the request end up?" }, opts: [{ e: "At the sweet shop", c: "At the games site" }, { e: "Back with Ana, unsent", c: "Nowhere: it's refused on the way" }, { e: "At the front desk of the toy shop", c: "At the reverse proxy" }], a: f ? 1 : 0, why: f ? { e: "The camp office sees where a letter is going before it leaves the camp, and the camp allows no sweets.", c: "All of ana's traffic leaves through the forward proxy, so that is where rules for clients can be applied." } : { e: "Without the camp office, nobody looks at letters that leave the camp. The front desk only knows letters to the toy shop.", c: "No forward proxy, no filter for clients. A reverse proxy only sees requests for its own servers." } });
    // who reads the letter, and what is written on it by then
    const askW = w => once("who", { q: { e: `${W}'s letter is about to reach ${N[w][0]}. Who is the sender on it by now?`, c: `The request is about to reach ${N[w][1]}. What is request.sender by now?` }, opts: ["ana", "fwd", "rev"].map(k => ({ e: N[k][0], c: N[k][1] })), a: r ? 2 : f ? 1 : 0, why: r ? { e: "Each helper writes a new letter in its own name. A worker only ever sees the last one who wrote.", c: "A proxy opens a connection of its own, so the server sees the address of the nearest proxy." } : f ? { e: "The camp office writes every letter again in its own name. So nobody outside the camp sees who asked.", c: "The forward proxy opens its own connection, so the server sees the proxy and not the client." } : { e: "Nobody stands in between, so the letter arrives as Ana wrote it.", c: "There's no proxy, so the server sees the client directly." } });
    let from = me;
    const back = (last, e, c, lines, cls = "ok", ask = null) => { go(f ? "fwd" : last, me, e[0], c[0], cls); add(lines, s, e[1], c[1], ask); };
    if (f) {
      go(me, "fwd", ie, ic); add([4], s, nth === 1 ? `${W} asks for the price list. The letter goes to the camp office first, like everything that leaves the camp.` : shop ? `${W} ${item === "list" ? "asks for the price list" : "orders a toy"}. The camp office reads where the letter is going: the toy shop is allowed.` : `Now ${W} wants sweets. This letter goes to the camp office first, like all the others.`, `${code(me)} is set up to use the forward proxy. ${nth === 1 ? `It gets the request and looks at ${code("request.host")}.` : `${code("request.host")} is ${code(shop ? "shop.example.com" : "games.example.com")}: is it in ${code("BLOCKED")}?`}`);
      if (!shop) { back("fwd", ["not allowed", `The camp's rule: no sweets. ${W} gets the letter back, and the sweet shop never hears of it.`], ["403", `${code("games.example.com")} is in ${code("BLOCKED")}, so the answer is 403. The site itself is never contacted.`], [5], "bad", askS); return; }
      from = lt.from = "fwd";
    }
    if (!shop) {
      go(me, "out", ie, ic); add(null, s, `${W}'s letter goes straight to the sweet shop. Nobody at the camp looks at it.`, `${code("games.example.com")} gets the request directly, sent by ${code(me)}. No forward proxy, no filter.`, askS);
      return back("out", ["sweets", `The sweet shop answers ${W} directly. It also knows now where ${W} is.`], ["200", `The site answers and knows the address of ${code(me)}.`], null);
    }
    if (!r) {
      const q = askW("w0") || once("idle", { q: { e: `${W} wants the price list too. Who has to work on this letter?`, c: `${me} asks for /prices as well. Which server builds the answer?` }, opts: [{ e: "Kim", c: "app-1" }, { e: "Lou", c: "app-2" }, { e: "Neither of them", c: "Neither" }], a: 0, why: { e: "People know only Kim's address. There's no front desk that could pick Lou or keep a copy.", c: "Clients only know the address of app-1. No reverse proxy is there to pick a server or to keep a copy." } }), ok = s.up[0]; go(from, "w0", ie, ic, ok ? "" : "bad");
      if (ok) s.book.push(["w0", item, from, null]);
      if (!ok) { s.lost++; return add(f ? [6, 7] : null, s, `Kim is the only one of the shop with a known address, and Kim is ill. The letter lies there, and ${W} waits for nothing.${s.up[1] ? " Lou would have had time." : ""}`, `Clients only know the address of ${code("app-1")}, and it's down. ${s.up[1] ? `${code("app-2")} is up, but nobody sends anything there.` : ""} The result: "no answer".`); }
      add(f ? [6, 7] : null, s, nth === 1 ? `${f ? "The camp office writes the letter again, in its own name. It" : "The letter"} goes to Kim, the one address everybody knows. ${f ? `Kim never learns who ${W} is.` : `Kim sees that it's from ${W}.`}` : nth === 2 ? `Kim again. ${f ? "The sender is the camp office again, so Kim can't tell that this is somebody else." : `Kim knows that this one is from ${W}.`} Lou has nothing to do, because nobody knows their address.` : `Kim gets this one, too. ${f ? `To Kim, it's one more letter from the camp office.` : `With nobody in between, Kim sees that it's from ${W}.`}`, `${f ? `The forward proxy sends a request of its own, so the sender is now ${code("fwd-proxy")}.` : `No proxy: ${code("app-1")} sees ${code(me)} as the sender.`} ${nth === 2 ? `${code("app-2")} is idle: clients only know ${code("app-1")}.` : nth === 1 ? "Clients must know the address of a server." : "Nothing spreads the requests."}`, q);
      return back(f ? "fwd" : "w0", [got.replace("the ", ""), f ? `Kim answers the camp office, and the office passes ${got} on to ${W}.` : `Kim sends ${got} to ${W} directly. Both know exactly who they are dealing with.`], ["200", f ? `The answer goes to the proxy, which hands it to ${code(me)}.` : `${code("app-1")} answers ${code(me)} directly. Each knows the other's address.`], null);
    }
    go(from, "rev", ie, ic); const hit = item === "list" && s.cache, know = nth > 1 && !hit && item === "order";
    add(f ? [6, 7, 13] : [13], s, know ? `${f ? "The camp office writes it again in its own name. " : ""}The front desk opens the order. There's no copy that could help here: every order is different.` : hit ? `${f ? `To the front desk, this letter looks the same as any other from the camp office.` : `The front desk opens the letter. Somebody has asked this before.`}` : f ? `The camp office writes the letter again, in its own name, and sends it to the shop. The front desk opens it and never learns about ${W}.` : `The letter goes to the toy shop. The front desk opens everything that arrives there. ${W} thinks that this is the shop.`, know ? `${f ? `The sender is ${code("fwd-proxy")} again. ` : ""}${code("/order")} isn't in ${code("cache")}: an answer to one order is no use to anybody else.` : hit ? `${f ? `The sender is ${code("fwd-proxy")}, whoever asked. ` : ""}Is ${code("/prices")} in ${code("cache")}?` : f ? `The sender is now ${code("fwd-proxy")}. The shop's address belongs to the reverse proxy, which looks in its ${code("cache")} first.` : `The shop's public address belongs to the reverse proxy. It looks in its ${code("cache")} for ${code(ic)} first.`);
    const lead = f ? "fwd" : "rev";
    if (hit) {
      const dead = !s.up[0] && !s.up[1]; if (dead) s.saved++;
      const q = once("hit", { q: { e: `${W} wants the price list too. Who has to work on this letter now?`, c: `${me} asks for /prices as well. Which server builds the answer?` }, opts: [{ e: "Kim", c: "app-1" }, { e: "Lou", c: "app-2" }, { e: "Neither of them", c: "Neither" }], a: 2, why: { e: "The price list is the same for everybody, so the front desk kept a copy from the first time.", c: "/prices is in the reverse proxy's cache, so no server is asked." } });
      go(lead, me, ie, "200", "ok");
      return add([14], s, `The front desk still has a copy of the price list and sends that. ${dead ? "Both workers are ill, and nobody outside notices." : "No worker has to do anything."}`, `${code("/prices")} is in ${code("cache")}, so the answer comes from there. ${dead ? "Both servers are down, and the client doesn't notice." : "The servers have less to do."}`, q);
    }
    const up = [0, 1].filter(i => s.up[i]);
    if (!up.length) { s.lost++; return back("rev", ["sorry", `Both workers are ill, and an order can't be answered from a copy. The front desk can only say sorry.`], ["503", `${code("up")} is empty and ${code(ic)} isn't cached. All the reverse proxy can do is answer 503.`], [15, 16, 17], "bad"); }
    const i = up[s.turn % up.length], w = "w" + i, q = askW(w), sender = lt.from; s.turn++;
    lt.note = sender; lt.from = "rev"; go("rev", w, ie, ic); s.book.push([w, item, "rev", sender]);
    add([15, 16, 18, 19, 20, 21, 22], s, `The front desk picks ${N[w][0]}${up.length < 2 ? `, because ${N["w" + (1 - i)][0]} is ill` : s.turn > 1 ? ": they take turns" : ""}. It writes a new letter in its own name, with a note: "came from ${the(sender)}".`, `${code("up")} has ${up.length} server${up.length > 1 ? "s" : ""}, and it's the turn of ${cn(w)}. The sender becomes ${code("rev-proxy")}, and the old one, ${cn(sender)}, goes into ${XF}.`, q);
    if (item === "list") s.cache = true;
    back("rev", [got.replace("the ", ""), `${N[w][0]} gives ${got} to the front desk${item === "list" ? ", which keeps a copy" : ""}. ${f ? `Through the camp office it reaches ${W}, who has never heard of ${N[w][0]}.` : `${W} gets it from "the shop" and never hears of ${N[w][0]}.`}`], ["200", `${cn(w)} answers the reverse proxy${item === "list" ? `, which puts ${code("/prices")} into ${code("cache")}` : ""}. ${code(me)} only sees ${f ? "its own proxy" : "the address of the reverse proxy"}, never ${cn(w)}.`], item === "list" ? [23, 24, 25] : [23, 25]);
  }

  PLAY({
    id: "net.proxy",
    name: { e: "Who opens your letter before it arrives?", c: "Forward proxy and reverse proxy" },
    aim: { e: "See who knows about whom when somebody stands in between, and whose side each helper is on.", c: "See whom a forward proxy hides, whom a reverse proxy hides, and what each of them can decide." },
    link: { e: "The camp office is the forward proxy: it speaks for Ana and Ben, the clients. The front desk is the reverse proxy: it speaks for Kim and Lou, the servers.", c: "What counts is not where a proxy stands, but whose side it is on. Each proxy sends a request of its own, so the next one only sees the proxy and not who asked first." },
    story: { e: "Ana and Ben are at a holiday camp and write to a toy shop. Helpers can handle their letters: one at the camp, one at the shop.", c: "A <b>forward proxy</b> works for the clients, a <b>reverse proxy</b> for the servers. Both stand in between, but who hides whom?" },
    task: { e: "Find out whose name is on the letter each time it arrives somewhere.", c: "Find out what <code>request.sender</code> is each time the request arrives somewhere." },
    press: { e: "Press a helper to send it away or bring it back, Kim or Lou to make them ill, Ana or Ben to order a toy.", c: "Press a proxy to take it out or put it back, a server to stop or start it, <code>ana</code> or <code>ben</code> to send an order." },
    watch: { e: "The sender on the letter, below the picture. Can the one who gets it still tell which child wrote it?", c: "The <code>sender</code> below the picture. Can the one who gets the request still tell which client sent it?" },
    got: ({ place }) => ({
      both: { e: "A helper writes each letter again in its own name. The camp office works for the children, so the shop never learns who asked. The front desk works for the shop, so nobody outside learns who answered.", c: "A proxy sends a request of its own. The forward proxy acts for the clients: servers see its address, not theirs. The reverse proxy acts for the servers: clients see one address, however many servers share the work." },
      fwd: { e: "The camp office works for the children. It hides who asked and decides where letters may go. It does nothing for the shop: there, every letter still lands on the one worker whose address people know.", c: "The forward proxy acts for the clients: it hides their addresses and filters where their requests may go. It doesn't help the servers: every request still goes to the one address that clients know." },
      rev: { e: "The front desk works for the shop. Everybody writes to one address, and behind it the workers share the letters. But it sees only letters to its own shop, so nobody checks what else the children send.", c: "The reverse proxy acts for the servers: one public address, a cache, and requests shared out among the servers. It sees only requests for its own servers, so it can't filter what the clients do elsewhere." },
      none: { e: "With nobody in between, both sides see each other's name. That's easy, but nobody checks where letters go, and the whole shop hangs on the one worker whose address people know.", c: "Without a proxy, client and server see each other's address. That's easy, but nothing filters the clients' requests, and nothing shares them out: they all go to the one server that clients know." },
    }[place]),
    quiz: { q: { e: "Your class orders pizza. Nia collects all the orders and writes to the restaurant in the name of the class. Which helper is Nia like?", c: "All computers in a library go online through one machine. It keeps copies of pages that many people open. What is it?" },
      opts: [{ e: "The front desk: all orders go through one person", c: "A reverse proxy: it keeps copies of the answers" }, { e: "The camp office: Nia works for those who ask", c: "A forward proxy: it works for the clients" }, { e: "Both: Nia stands between the two sides", c: "Both: it stands between the two sides" }], a: 1,
      why: { e: "What counts is who a helper works for, not where it stands. Nia writes for the children who order, and the restaurant sees only one name. A front desk would work for the restaurant.", c: "Both kinds can keep copies, so that doesn't decide it. This one acts for the computers in the library, and websites see its address instead of theirs. A reverse proxy acts for the other side: the servers that answer." } },
    start: { place: "both" },
    turn: { inp: { place: "fwd" }, e: "Now the shop has no front desk. Whose name is on the letters, and who has to answer them?", c: "The same requests without the reverse proxy. Who is the sender now, and which server gets the work?" },
    inputs: [{ k: "place", n: { e: "Helpers", c: "Proxies" }, t: "pick", opts: [["both", { e: "Both", c: "Both" }], ["fwd", { e: "Camp office", c: "Forward" }], ["rev", { e: "Front desk", c: "Reverse" }], ["none", { e: "None", c: "None" }]] }],
    tries: [
      { n: { e: "Only the front desk", c: "Only the reverse proxy" }, inp: { place: "rev" } },
      { n: { e: "No helpers at all", c: "No proxy at all" }, inp: { place: "none" } },
    ],
    random: r => ({ place: ["both", "fwd", "rev", "none"][Math.floor(r() * 4)] }),
    hint: { e: "Press the camp office or the front desk to send it away or bring it back: the same letters are sent again. Press Kim or Lou to make them ill. Press Ana or Ben to order a toy.", c: "Press a proxy to take it out or put it back: the same requests run again. Press a server to stop or start it. Press ana or ben to send an order." },
    code: R`# request: sender, host, path, headers
class ForwardProxy:  # works for the clients
    def handle(self, request):
        if request.host in BLOCKED:
            return "403 blocked"
        request.sender = "fwd-proxy"
        return route(request).handle(request)

class ReverseProxy:  # works for the servers
    def __init__(self, servers):
        self.servers, self.turn, self.cache = servers, 0, {}
    def handle(self, request):
        if request.path in self.cache:
            return self.cache[request.path]
        up = [s for s in self.servers if s.is_up()]
        if not up:
            return "503 no server"
        server = up[self.turn % len(up)]
        self.turn += 1
        request.headers["X-Forwarded-For"] = request.sender
        request.sender = "rev-proxy"
        answer = server.handle(request)
        if request.path == "/prices":  # same for all
            self.cache[request.path] = answer
        return answer`,
    run(inp, add) {
      const s = { up: [true, true], turn: 0, cache: false, book: [], letter: null, msg: null, sent: 0, at: null, asked: {}, lost: 0, saved: 0, n: 0 }, p = inp.place;
      add(null, s, { both: "Two helpers: the camp office works for Ana and Ben, the front desk works for the toy shop. The camp has one rule: no letters to the sweet shop.", fwd: "Only the camp office is there. It works for Ana and Ben. Its one rule: no letters to the sweet shop. At the toy shop, letters go straight to a worker.", rev: "Only the front desk is there. It works for the toy shop. Ana and Ben post their letters themselves.", none: "Nobody stands in between. Ana and Ben write to a worker of the shop, and the worker writes back." }[p],
        { both: "Two proxies: the forward proxy acts for the clients, the reverse proxy for the servers. The forward proxy blocks <code>games.example.com</code>.", fwd: "Only the forward proxy, on the clients' side. It blocks <code>games.example.com</code>. The servers are open to the outside.", rev: "Only the reverse proxy, on the servers' side. The clients connect to the outside directly.", none: "No proxy. Clients talk to a server directly." }[p]);
      send(s, "ana", "list", inp, add); send(s, "ben", "list", inp, add); send(s, "ana", "order", inp, add); send(s, "ana", "sweets", inp, add);
      s.msg = null; s.at = null; s.letter = null;
      add(null, s, { both: "Each helper hides its own side. Because of the camp office, the shop never learned about Ana and Ben. Because of the front desk, they never learned about Kim and Lou.", fwd: "The camp office hides Ana and Ben, so the shop never learned about them. But it does nothing for the shop: every letter went to Kim, and Lou had nothing to do.", rev: "The front desk hides Kim and Lou, so Ana and Ben never heard of them. But nobody hides Ana and Ben: the shop knows who wrote.", none: "Everyone sees everyone. Nobody checked the letters, and every one for the toy shop went to Kim. If Kim gets ill, nobody answers." }[p],
        { both: `The forward proxy hides the clients, the reverse proxy hides the servers. Each one put its own name into ${code("sender")}.`, fwd: `The servers only see ${code("fwd-proxy")}, but clients need the address of ${code("app-1")}. All the requests went there, and ${code("app-2")} had nothing to do.`, rev: `Thanks to ${XF}, the servers know the client. The clients only know the reverse proxy.`, none: `The servers see every client, and clients depend on one server. If ${code("app-1")} stops, nobody answers them.` }[p]);
      return s.book;
    },
    acts: s => [
      { k: "ana:list", n: { e: "Ana: price list", c: "ana: /prices" }, ic: "fwd" },
      { k: "ana:order", more: true, n: { e: "Ana: a toy", c: "ana: /order" }, ic: "fwd" },
      { k: "ben:order", more: true, n: { e: "Ben: a toy", c: "ben: /order" }, ic: "fwd" },
      { k: "ana:sweets", more: true, n: { e: "Ana: sweets", c: "ana: games" }, ic: "fwd" },
      { k: "w0", more: true, n: s.up[0] ? { e: "Kim gets ill", c: "Stop app-1" } : { e: "Kim is well", c: "Start app-1" }, ic: s.up[0] ? "close" : "check" },
      { k: "w1", more: true, n: s.up[1] ? { e: "Lou gets ill", c: "Stop app-2" } : { e: "Lou is well", c: "Start app-2" }, ic: s.up[1] ? "close" : "check" },
    ],
    act(s, key, add, inp) {
      if (key.includes(":")) { const [me, item] = key.split(":"); return send(s, me, item, inp, add); }
      const i = +key[1], r = hasR(inp.place), n = N[key][0], c = N[key][1]; s.up[i] = !s.up[i]; s.msg = null; s.letter = null; s.at = null;
      if (s.up[i]) return add(null, s, `${n} is well again. ${r ? "The front desk notices at once and gives them letters again." : i ? "But letters only ever go to Kim." : "Letters to the shop are answered again."}`, `${code(c)} is up again. ${r ? `${code("is_up()")} is True, so it gets requests again.` : i ? `Clients still only know ${code("app-1")}.` : "Clients can reach it again."}`);
      add(null, s, `${n} is ill today. ${r ? "The front desk knows, because it works in the same house. Nobody outside is told. Send an order and see." : i ? "Without a front desk, all letters go to Kim anyway." : "Ana and Ben don't know that, and Kim's address is the only one they have. Order a toy and see."}`, `${code(c)} is down. ${r ? `The reverse proxy asks ${code("is_up()")} before it picks a server. Clients aren't told. Send an order and see.` : i ? `No client uses it: they only know ${code("app-1")}.` : `The clients don't know, and it's the only address they have. Send an order and see.`}`);
    },
    tap(k, s, inp) {
      if (k === "fwd" || k === "rev") { const f = hasF(inp.place) !== (k === "fwd"), r = hasR(inp.place) !== (k === "rev"); inp.place = f && r ? "both" : f ? "fwd" : r ? "rev" : "none"; return { inp }; }
      return { act: k[0] === "w" ? k : k + ":order" };
    },
    draw(s, { inp, code: c }) {
      const f = hasF(inp.place), r = hasR(inp.place), x = c ? 1 : 0, n = k => N[k][x], m = s.msg, L = s.letter, S = k => k === "shop" ? (c ? "shop" : "Toy shop") : n(k);
      // a helper that works stands in the way of the letters, with its name to the right. One that was sent away stands aside
      const node = (k, px, y, pic, o) => ({ k, x: px, y, pic, lab: "right", v: n(k), cls: m && s.at === k ? (m.cls === "bad" ? "bad" : m.cls === "ok" ? "ok" : "on") : "", ...o }), away = c ? "not used" : "not there";
      const P = [...["ana", "ben"].map((k, i) => node(k, i ? 240 : 100, 30, c ? "laptop" : "child", { tap: k, lbl: `${n(k)}: send an order` })),
        node("fwd", f ? 180 : 326, 112, c ? "server" : "tent", { tap: "fwd", lbl: `${n("fwd")}: ${f ? "take it out" : "bring it in"}`, sub: f ? (c ? "for clients" : "for Ana and Ben") : away, ...(f ? {} : { cls: "dim", lab: "left" }) }),
        node("rev", r ? 100 : 181, r ? 194 : 184, c ? "server" : "counter", { tap: "rev", lbl: `${n("rev")}: ${r ? "take it out" : "bring it in"}`, sub: r ? (c ? "for servers" : "for the shop") : away, ...(r ? {} : { cls: "dim", lab: undefined }) }),
        ...[0, 1].map(i => node("w" + i, i ? 142 : 38, 276, c ? "server" : "worker", { tap: "w" + i, lbl: `${n("w" + i)}: ${s.up[i] ? "make unavailable" : "bring back"}`, sub: s.up[i] ? "" : c ? "down" : "ill", ...(s.up[i] ? {} : { cls: "bad" }) })),
        node("out", 326, 276, c ? "game" : "shop", { lab: "left" })];
      const E = [], hot = (a, b) => m && (m.a === a && m.b === b || m.a === b && m.b === a) ? "on" : "", line = (a, b) => E.push({ a, b, cls: hot(a, b) }), src = f ? ["fwd"] : ["ana", "ben"];
      if (f) { line("ana", "fwd"); line("ben", "fwd"); } for (const a of src) { line(a, r ? "rev" : "w0"); if (!f && a === "ben") continue; line(a, "out"); } if (r) { line("rev", "w0"); line("rev", "w1"); }
      const names = { from: c ? "sender" : "Sender", to: c ? "host" : "To", note: c ? "X-Forwarded-For" : "Note: came from" };
      return [
        { t: "graph", h: 306, mw: 480, alt: c ? "Clients, proxies and servers" : "Ana and Ben, the helpers and the shop", nodes: P, edges: E, msgs: m ? [{ k: m.k, a: m.a, b: m.b, v: c ? m.c : m.e, cls: m.cls, stop: .55 }] : [] },
        { t: "vars", cap: L ? `${n(L.who)}'s ${c ? "request" : "letter"} now says` : "", items: L ? [[names.from, n(L.from), "on"], [names.to, S(L.to)], [names.note, L.note ? n(L.note) : c ? "none" : "no note"]] : [[c ? "request" : "Letter", c ? "none" : "none on the way"]] },
        { t: "table", more: true, cap: c ? "The servers' log (XFF: X-Forwarded-For)" : "The workers' book: what they know", cols: c ? ["server", "path", "sender", "XFF"] : ["Who", "What", "Sender", "Came from"], rows: s.book.slice(-4).map((b, i) => ({ k: Math.max(0, s.book.length - 4) + i, cells: [n(b[0]), ITEM[b[1]][c ? 1 : 3], n(b[2]), b[3] ? n(b[3]) : "-"], cls: i === Math.min(4, s.book.length) - 1 && m && m.b === b[0] && m.cls !== "bad" ? "seen" : "" })), empty: c ? "no requests yet" : "no letters yet" },
      ];
    },
    goals: [
      { n: { e: "Kim is ill. Let an order arrive at Lou all the same", c: "app-1 is down. Get an order answered by app-2 all the same" }, ok: x => !x.s.up[0] && x.s.letter && x.s.letter.item === "order" && x.s.book[x.s.book.length - 1][0] === "w1", by: { acts: ["w0", "ana:order"] },
        hint: { e: "Press Kim to make them ill. Who decides which worker gets the next order?", c: "Stop app-1. Who decides which server gets the next order?" }, how: { e: "Kim is ill, and Ana orders a toy. The front desk knows who is well and gives the order to Lou. Ana doesn't notice any of this.", c: "It stops app-1 and sends an order. The reverse proxy asks is_up() first, so only app-2 is left to choose. The client doesn't notice." } },
      { n: { e: "Kim is ill, Lou is well: lose a letter all the same", c: "app-1 is down, app-2 is up: lose a request all the same" }, ok: x => x.s.lost > 0 && !x.s.up[0] && x.s.up[1], by: { inp: { place: "fwd" }, acts: ["w0", "ana:order"] },
        hint: { e: "Kim is ill. Who passes letters on to Lou? And what if that helper isn't there?", c: "app-1 is down. Who sends requests to app-2? And what if that proxy isn't there?" }, how: { e: "It sends the front desk away and makes Kim ill. Ana only knows Kim's address, so her order lies there unread, although Lou would have time.", c: "It takes the reverse proxy out and stops app-1. Clients only know that address, so the request gets no answer, although app-2 is up." } },
      { n: { e: "Both workers are ill, and Ana still gets a good answer", c: "Both servers are down, and ana still gets a good answer" }, ok: x => x.s.saved > 0, by: { acts: ["w0", "w1", "ana:list"] },
        hint: { e: "Which letter can be answered without any worker?", c: "Which request can be answered without any server?" }, how: { e: "Kim and Lou are ill, and Ana asks for the price list. The front desk has kept a copy of it, so it can answer alone. With an order that wouldn't work.", c: "Both servers are down, and ana asks for /prices. That is in the cache of the reverse proxy, so no server is needed. An order would get a 503." } },
    ],
    think: ["Don't ask where the helper stands, ask <b>who it works for</b>. For the one who asks: forward. For the one who answers: reverse.", "At every stop, ask what the next one can see. Only the last sender is certain, everything else is a note that someone wrote.", "One address in front of many workers means that the workers can change without anyone outside noticing."],
    life: ["Companies and schools often send all web traffic through one forward proxy, which blocks some sites.", "Big websites put a reverse proxy in front of their servers. nginx, HAProxy and Envoy are well-known ones.", "An API gateway is a reverse proxy that also checks who is asking, and how often.", "At a doctor's practice you ring one number. The person at the desk decides who can see you."],
    map: [["The camp office", "The forward proxy"], ["The front desk", "The reverse proxy"], ["Kim and Lou", "The servers behind it"], ["The sender on the letter", "The address that the next one sees"], ["The note \"came from\"", "The <code>X-Forwarded-For</code> header"], ["The copy of the price list", "The proxy's <code>cache</code>"], ["No sweets", "The <code>BLOCKED</code> list"], ["Taking turns, and not to someone ill", "Load balancing with a health check"]],
    limit: "Anyone can write a false note. So a server should only trust what its own proxies wrote into X-Forwarded-For, and not what was there before. Real proxies add the address to a list, both kinds can keep copies, and a reverse proxy often handles encryption, too. When traffic is encrypted, a forward proxy usually sees only which site it goes to. With several proxies, one that breaks doesn't stop everything.",
    pre: `BLOCKED, BOOK = {"games.example.com"}, []
class Request:
    def __init__(self, sender, host, path): self.sender, self.host, self.path, self.headers = sender, host, path, {}
class Server:
    def __init__(self, name): self.name, self.up = name, True
    def is_up(self): return self.up
    def handle(self, q):
        if not self.up: return "no answer"
        BOOK.append([self.name, q.path, q.sender, q.headers.get("X-Forwarded-For")])
        return "ok " + q.path
A, B, GAMES = Server("app-1"), Server("app-2"), Server("games")
REV = None
def route(q): return GAMES if q.host != "shop.example.com" else REV or A`,
    py({ place }, acts) {
      const L = [`REV = ${hasR(place) ? "ReverseProxy([A, B])" : "None"}`, "GOT = []"];
      for (const a of ["ana:list", "ben:list", "ana:order", "ana:sweets", ...acts]) { const [me, item] = a.split(":"); L.push(item ? `q = Request("${me}", "${item === "sweets" ? "games" : "shop"}.example.com", "${ITEM[item][1]}"); GOT.append(${hasF(place) ? "ForwardProxy()" : "route(q)"}.handle(q))` : `${me === "w0" ? "A" : "B"}.up = not ${me === "w0" ? "A" : "B"}.up`); }
      return L.concat(`RESULT = [[b for b in BOOK if b[0] != "games"], sum(g in ("no answer", "503 no server") for g in GOT)]`).join("\n");
    },
    out: R => { const s = R.steps[R.steps.length - 1].s; return [s.book.map(b => [N[b[0]][1], ITEM[b[1]][1], N[b[2]][1], b[3] ? N[b[3]][1] : null]), s.lost]; },
  });
})();
}
// ==== net.troubleshoot ====
{
// Troubleshooting: every test reaches a certain depth. What it passes is proven fine, what it can't pass is suspect.
(() => {
  const RIGHT = ["0142", "192.0.2.10"], OLD = ["0107", "198.51.100.7"], H = "shop.example.com";
  // the parts of the way, in order
  const PART = [["Number", "DNS"], ["Line", "Network"], ["Cake desk", "Port 443"], ["Licence", "TLS"], ["Kitchen", "App"]];
  const PIC = ["book", "call", "counter", "certificate", "cook"];
  const FULL = [["the number in the book", "DNS"], ["the line to the bakery", "the network"], ["the cake desk", "the port"], ["the shop licence", "the certificate"], ["the kitchen", "the app behind the web server"]];
  // what can be broken: which part, name, what it was
  const FAULT = {
    none: [0, "No number", "No DNS record", "the book has no number for the bakery", "the name has no DNS record"],
    old: [0, "Old number", "Old DNS record", "the book has an old number", "DNS gives an old address"],
    drop: [1, "Dead line", "Packets dropped", "the line to the bakery is dead", "a firewall drops the packets"],
    closed: [2, "Empty desk", "Nothing listens", "nobody sits at the cake desk", "nothing listens on port 443"],
    cert: [3, "Expired licence", "Cert expired", "the shop licence ran out yesterday", "the certificate expired yesterday"],
    app: [4, "Kitchen is out", "App crashed", "the kitchen doesn't answer the desk", "the web server gets no answer from the app"],
  };
  const KEYS = Object.keys(FAULT), DEAL = ["closed", "old", "app", "drop", "cert", "none"];
  const TOOL = {
    dig: ["Look in the book", `dig +short $H`, 0], ping: ["Test ring", `ping $H`, 1], nc: ["Ring the cake desk", `nc -vz $H 443`, 2],
    tls: ["Ask for the licence", `openssl s_client ...`, 3], curl: ["Order a cake", `curl -v https://$H`, 4],
  };
  const code = t => `<code>${t}</code>`, plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;

  // one test in a world: how far it gets, whether that was all fine, and what one hears. Worked out from what is broken
  function probe(tool, w) {
    const part = FAULT[w.fault][0], deep = TOOL[tool][2];
    if (tool === "dig") return w.fault === "none" ? { ok: false, at: 0, id: "none", e: "The bakery isn't in the book.", c: "(prints nothing)" } : w.fault === "old" ? { ok: false, at: 0, id: "old", e: `The book says ${OLD[0]}.`, c: OLD[1] } : { ok: true, at: 0, id: "right", e: `The book says ${RIGHT[0]}.`, c: RIGHT[1] };
    if (w.fault === "none") return { ok: false, at: 0, id: "nonum", e: "You have no number to ring.", c: "could not resolve host" };
    if (w.fault === "old" || w.fault === "drop") return { ok: false, at: 1, id: "silent", e: "It rings and rings. Nothing.", c: tool === "ping" ? "100% packet loss" : "connection timed out" };
    if (tool === "ping") return w.ping ? { ok: true, at: 1, id: "ring", e: "A machine says: \"Line works.\"", c: "64 bytes from " + RIGHT[1] } : { ok: false, at: 1, id: "silent", e: "It rings and rings. Nothing.", c: "100% packet loss" };
    if (part <= deep) return { ok: false, at: part, id: w.fault, ...{ 2: { e: "A voice: \"Nobody works at that desk.\"", c: "connection refused" }, 3: { e: "\"Our licence? It ran out yesterday.\"", c: "certificate has expired" }, 4: { e: "The desk: \"The kitchen doesn't answer me.\"", c: "HTTP/1.1 502 Bad Gateway" } }[part] };
    return { ok: true, at: deep, id: "fine", ...{ nc: { e: "\"Cake desk, hello!\"", c: "port 443 open" }, tls: { e: "\"Valid until next year.\"", c: "Verify return code: 0 (ok)" }, curl: { e: "\"One cake, coming up.\"", c: "HTTP/1.1 200 OK" } }[tool] };
  }
  const worlds = KEYS.flatMap(fault => [true, false].map(ping => ({ fault, ping })));
  // which faults fit everything heard so far, and which parts are proven to work
  const suspects = log => [...new Set(worlds.filter(w => log.every(l => probe(l.tool, w).id === l.id)).map(w => w.fault))];
  const proven = log => { let n = 0; for (const l of log) n = Math.max(n, l.ok ? l.at + 1 : l.tool !== "dig" && !["silent", "nonum"].includes(l.id) ? l.at : 0); return n; };
  const partsOf = F => [...new Set(F.map(f => FAULT[f][0]))];

  function test(s, tool, add, ask, lines = null) {
    const p = probe(tool, s.w), was = suspects(s.log).length; s.log = s.log.filter(l => l.tool !== tool).concat({ tool, id: p.id, ok: p.ok, at: p.at }); s.n++; s.used++;
    s.msg = { k: ++s.sent, to: p.at, ok: p.ok, tool, id: p.id };
    const S = suspects(s.log), P = proven(s.log), left = partsOf(S), only = left.length === 1, listen = s.hid && !s.solved;
    const T = {
      right: [`The bakery's van has the same number on it. So the book is right${!only ? ", and you look further along" : S[0] === "drop" ? ", and only a dead line explains the silence" : ""}.`, `That's the server's real address, so DNS is fine.${!only ? " Next part." : S[0] === "drop" ? " Only dropped packets explain the timeout." : ""}`],
      old: [`But the bakery's van says ${RIGHT[0]}. The book is out of date, so every call goes to an empty house.`, `The server is at ${RIGHT[1]}. An old record sends everybody to a machine that is gone.`],
      none: ["Without a number, no other test can even start. That's why you look here first.", "The name has no address, so no other tool can even start. Without +short, dig would say NXDOMAIN: no such name."],
      nonum: ["So nothing after that can even be tested. The trouble is right at the start.", "The tool couldn't send the server anything: the name has no address."],
      ring: ["Somebody's machine answered, so the number and the line are both fine.", "The host answers, so DNS and the network are fine. It says nothing about port 443."],
      silent: tool === "ping" ? [P > 1 ? "The line can't be dead: another test got through. This place doesn't answer test rings." : "This proves nothing yet: many places don't answer test rings. The next test has to be the desk itself.", P > 1 ? "The network is fine, another test got through. This host just doesn't answer ping." : "This proves nothing yet: many networks block ping. Test the port itself."] : [S.length > 1 ? "Not even a \"no\". Either the line is dead, or you rang an old number. Look in the book." : S[0] === "old" ? "No wonder: you rang the old number." : "Not even a \"no\". The number is right, so the line must be dead.", S.length > 1 ? "Not even a refusal: packets vanish. A firewall may drop them, or DNS gave an old address. Check with dig." : S[0] === "old" ? "No wonder: the packets went to the old address." : "Not even a refusal: packets vanish. The address is right, so a firewall or the route drops them."],
      closed: ["Somebody picked up, so the number and the line are fine. Only the desk is empty.", "\"Refused\" is an answer: the host is there, but nothing listens on this port."],
      cert: ["You got through to the desk. But with an expired licence you can't be sure who that is, so you don't order.", "The connection works, but the certificate expired. A browser stops here with a warning."],
      app: ["The desk itself talks to you, so everything up to it works. The trouble is behind it.", "The web server answered, so DNS, network, port and TLS all work. The app behind it doesn't."],
      fine: [tool === "nc" ? "Somebody picks up, so number, line and desk are all fine. One call has cleared three parts." : "That works too, and so does everything on the way to it.", tool === "nc" ? "The connection opens, so DNS, network and port are all fine: one test, three parts." : "The certificate is good. Whatever is wrong comes after it."],
    }[p.id];
    const e = T[0], c = T[1];
    add(lines, s, `${p.id === "nonum" ? "" : { dig: "", ping: "You try a test ring. ", nc: "You ring the cake desk. ", tls: "You ask for the shop licence. ", curl: "You order a cake. " }[tool]}${p.e} ${e}${listen && only && p.id !== "silent" ? " Now press the broken part." : ""}`, `Output of ${code(tool === "tls" ? "openssl" : tool)}: ${code(p.c)}. ${c}${listen && only && p.id !== "silent" ? " Now press the broken part." : ""}`, ask);
    return { p, was };
  }
  const LN = { dig: [2, 3], nc: [5, 6], tls: [10], curl: [12, 13], ans: { 0: [4], 1: [7], 2: [8, 9], 3: [11], 4: [14] } };
  const path = f => { const k = FAULT[f][0], L = [...LN.dig]; if (k > 0) L.push(...LN.nc); if (k > 2) L.push(8, ...LN.tls); if (k > 3) L.push(...LN.curl); return L.concat(LN.ans[k]); };

  PLAY({
    id: "net.troubleshoot",
    name: { e: "The bakery can't be reached. What is broken?", c: "Finding the broken layer" },
    aim: { e: "Find a broken part by testing one after the other, without guessing.", c: "Find the broken layer from the bottom up, and read what \"refused\" and \"timed out\" tell you." },
    link: { e: "The number is DNS, the line the network, the desk the port, the licence the certificate, the kitchen the app. A voice that says no is \"refused\", silence is a timeout.", c: "Each layer needs the ones below it. So a test that gets through clears all of them at once. A refusal comes from somebody who is there, a timeout means that nothing came back." },
    story: { e: "You want to order a cake by phone, and it doesn't work. Five things have to be right for that, and exactly one of them isn't.", c: `"The site is down." Five layers have to work, from DNS to the app, and one of them is broken. <b>diagnose</b> looks from the bottom up.` },
    task: { e: "Find the broken part. After each test, see which parts can still be the broken one.", c: "Find the broken layer. After each tool, see which layers can still be the broken one." },
    press: { e: "Press a part to break it. In a mystery, do your tests first, then press the part that you think is broken.", c: "Press a layer to break it. In a mystery, run tools first, then press the layer that you think is broken." },
    watch: ({ fault }) => fault === "drop" ? { e: "The question marks. Two tests end in silence: which one of them tells you something?", c: "The question marks. Two tools get no reply: which one of them tells you something?" }
      : FAULT[fault][0] ? { e: "The ticks. Each one means \"this part works\". How many new ones can a single test bring?", c: "The ticks. Each one means \"this layer works\". How many new ones can a single tool bring?" }
      : { e: "The very first part. While it is broken, what would all the later tests tell you?", c: "DNS comes first. While it is broken, what would all the later tools tell you?" },
    got: ({ fault }) => ({
      none: { e: "Every later test needs a number. Without one, you can't even start them, so they tell you nothing about the other parts. That's why you look in the book first.", c: "Every later tool needs an address. Without one, it can't send the server anything, so it tells you nothing about the other layers. That's why <code>diagnose</code> starts with DNS." },
      old: { e: "Every later test depends on the right number. With the old one, all of them fail, although the line and the bakery are fine. So a short look in the book first saves a long search in the wrong place.", c: "Every later tool uses the address from DNS. If that leads to a machine that is gone, they usually time out, as if packets were dropped. So comparing the address first saves a long search in the wrong layer." },
      drop: { e: "Silence says little: the line may be dead, or the number may be old. But you had looked in the book first, so only the line was left. That's how you find a part that can't say anything itself.", c: "A timeout says little: nothing came back. The address may be wrong, or packets are dropped. But <code>dig</code> had already shown the right address, so only the network was left." },
      closed: { e: "A \"no\" is good news: somebody has to be there to say it. So the line works, and the book was right, too. Only the desk is left. Silence would have told you much less.", c: "A refusal is an answer, and something had to send it. So the network works, and <code>dig</code> had already shown the right address. Only the port is left. A timeout would have told you much less." },
    }[fault] || { e: "A test that gets through proves that every part on its way works. So the fault can only come after that, and you go on until one part is left. A bad answer helps too: somebody had to be there to give it.", c: "A test that gets through proves that its layer and all layers below work. So the fault can only be higher up, and you go on until one is left. An error from the server helps too: something had to send it." }),
    quiz: { q: { e: "No water comes out of the shower. In the kitchen, on the same pipe, it runs as always. What do you know for sure now?", c: "<code>curl</code> prints <code>404 Not Found</code>. Somebody says: \"So the server can't be reached.\" What do you know for sure?" },
      opts: [{ e: "The pipe into the house is fine", c: "You did reach a web server" }, { e: "The shower head is blocked", c: "The app behind the web server has crashed" }, { e: "Nothing: the kitchen has its own tap", c: "The network drops packets on the way" }], a: 0,
      why: { e: "Water gets as far as the kitchen, so everything up to there works. The fault comes later: it's the shower head or the last piece of pipe. Find out which one before you buy a new shower head.", c: "404 is an answer, and a web server had to send it. So the name gave an address, and the network and the port work. Now look at the path that you asked for, not at the network." } },
    start: { fault: "app", deal: 0 },
    turn: { inp: { fault: "cert", deal: 0 }, e: "Another day, and again no cake. This time, something else is broken. Which parts can you rule out?", c: "The site is down again, for another reason. Which layers can you rule out, and when?" },
    inputs: [{ k: "fault", n: { e: "Break this", c: "Break this" }, t: "pick", opts: KEYS.map(k => [k, { e: FAULT[k][1], c: FAULT[k][2] }]) }],
    tries: [
      { n: { e: "The old number", c: "The old DNS record" }, inp: { fault: "old", deal: 0 } },
      { n: { e: "Dead line", c: "Packets dropped" }, inp: { fault: "drop", deal: 0 } },
      { n: { e: "Empty desk", c: "Nothing listens" }, inp: { fault: "closed", deal: 0 } },
    ],
    random: r => ({ fault: KEYS[Math.floor(r() * 6)], deal: Math.floor(r() * 6) }),
    hint: { e: "Press a part in the picture to break it. In a mystery, choose tests, then press the part that you think is broken.", c: "Press a layer to break it. In a mystery, run tools, then press the layer that you think is broken." },
    code: R`def diagnose(net, host, right_ip):
    ip = net.dig(host)
    if ip != right_ip:
        return "DNS"  # no record, or an old one
    port = net.nc(host, 443)
    if port == "timed out":
        return "Network"  # packets dropped on the way
    if port == "refused":
        return "Port 443"  # nothing listens there
    if net.openssl(host) != "ok":
        return "TLS"  # certificate expired
    status = net.curl(host)
    if status in (502, 503):
        return "App"  # web server can't reach it
    return "all fine"`,
    run({ fault, deal }, add) {
      const s = { w: { fault, ping: false }, hid: false, solved: false, named: null, log: [], out: [], n: 0, used: 0, cases: 0, deal, wins: [], wrong: 0, sent: 0, msg: null }, k = FAULT[fault][0];
      add(null, s, `This time, ${FAULT[fault][3]}. You don't know that yet: you only notice that you get no cake. So you test one part after the other, and begin with the phone book.`, `The fault: ${FAULT[fault][4]}. ${code("diagnose")} doesn't know that, and starts at the bottom, with DNS.`);
      test(s, "dig", add, null, k ? LN.dig : LN.dig.concat(4));
      if (k) {
        test(s, "ping", add, { q: { e: "Next, a test ring. If nobody answers it, what do you know?", c: "Next, ping. If no reply comes back, what do you know?" }, opts: [{ e: "The line is dead", c: "The host is down" }, { e: "Nothing for sure", c: "Nothing for sure" }, { e: "The number is wrong", c: "DNS is wrong" }], a: 1, why: { e: "Many places ignore test rings on purpose. Only an answer tells you something, silence doesn't.", c: "Many networks block ping (ICMP). A reply proves something, silence doesn't. That's why diagnose doesn't use it." } });
        const N = { q: { e: "Now you ring the cake desk. You hear nothing at all, or a voice says \"nobody works at that desk\". Which one means that the line works?", c: "Now nc tries port 443. It can say \"timed out\" or \"refused\". Which one means that the host was reached?" }, opts: [{ e: "Hearing nothing", c: "Timed out" }, { e: "The voice", c: "Refused" }, { e: "Neither", c: "Neither" }], a: 1, why: { e: "A \"no\" is an answer too. Somebody at the other end must be there to say it.", c: "A refusal is a packet that came back. A timeout means that nothing came back." } };
        test(s, "nc", add, N, k === 1 ? LN.nc.concat(7) : k === 2 ? LN.nc.concat(8, 9) : LN.nc);
        if (k > 2) test(s, "tls", add, null, k === 3 ? [8, 10, 11] : [8, 10]);
        if (k > 3) test(s, "curl", add, { q: { e: "Now you order. The kitchen doesn't answer anybody. Who can tell you that?", c: "Port and certificate are fine. curl will now say 502. Who writes that answer?" }, opts: [{ e: "The kitchen", c: "The crashed app" }, { e: "The person at the desk", c: "The web server in front of the app" }, { e: "Nobody, you hear nothing", c: "The firewall" }], a: 1, why: { e: "The kitchen can't say anything. If the desk tells you about it, then the desk and everything before it must work.", c: "A crashed app can't write anything. A 502 comes from the server or proxy in front, which got no good answer from it." } }, [12, 13, 14]);
      }
      const askD = k === 1 ? null : k ? { q: { e: "That call went wrong. Which parts are fine for sure, all the same?", c: "That tool failed. Which layers are fine for sure, all the same?" },
        opts: [{ 2: { e: "None: you got no cake", c: "None: it failed" }, 3: { e: "Only the cake desk", c: "Only the port" }, 4: { e: "All five", c: "All five" } }[k], { 2: { e: "Number and line", c: "DNS and network" }, 3: { e: "All but the kitchen", c: "All but the app" }, 4: { e: "All but the kitchen", c: "All but the app" } }[k], { 2: { e: "Number, line and desk", c: "DNS, network and port" }, 3: { e: "Number, line and desk", c: "DNS, network and port" }, 4: { e: "Only the cake desk", c: "Only the port" } }[k]], a: k === 3 ? 2 : 1,
        why: { e: "Somebody spoke to you. So everything works that is needed to get as far as that.", c: "An answer came back. So every layer below the one that failed works." } } : { q: { e: "What if you hadn't looked in the book, and rung the cake desk at once. What would you hear?", c: "What if you had skipped dig and run nc at once. What would it print?" }, opts: [{ e: "\"Nobody works at that desk\"", c: "connection refused" }, { e: "It rings and nobody picks up", c: "connection timed out" }, { e: "Nothing: there's no number to ring", c: "could not resolve host" }], a: fault === "old" ? 1 : 2, why: fault === "old" ? { e: "The old number rings in an empty house. That sounds just like a dead line, so it's good that you looked in the book first.", c: "The old address doesn't answer. That looks just like dropped packets, so checking the address first saves a long search." } : { e: "You can't ring without a number. No other test can tell you anything here.", c: "Without an address, nc can't send the server anything. The message says that looking up the name failed." } };
      s.solved = true; s.named = k;
      add(null, s, `Found: ${FULL[k][0]}. ${k > 1 ? "Everything before it was checked, so there's no guessing." : k ? "The book was right, and nobody at all could be reached." : "No need to look further before this is repaired."}`, `${code("diagnose")} returns ${code(`"${PART[k][1]}"`)}. ${k > 0 ? "Every layer before it was tested, so this is no guess." : "Every later test needs the right address, so repair this first."}`, askD);
      return PART[k][1];
    },
    acts: () => [
      { k: "next", n: { e: "Mystery", c: "Mystery" }, ic: "search" },
      { k: "dig", n: { e: "Look in book", c: "dig" }, ic: "lesson" },
      { k: "curl", n: { e: "Order a cake", c: "curl" }, ic: "speak" },
      { k: "ping", more: true, n: { e: "Test ring", c: "ping" }, ic: "alarm" },
      { k: "nc", more: true, n: { e: "Ring the desk", c: "nc" }, ic: "phone" },
      { k: "tls", more: true, n: { e: "Ask for licence", c: "openssl" }, ic: "lock" },
    ],
    act(s, key, add) {
      if (key === "next") {
        const open = s.hid && !s.solved, i = s.deal + s.cases, was = s.w.fault; s.cases++;
        Object.assign(s, { w: { fault: DEAL[i % 6], ping: i % 2 === 1 }, hid: true, solved: false, named: null, log: [], out: [], used: 0, wrong: 0, msg: null });
        return add(null, s, `${open ? `The last one stays unsolved: ${FAULT[was][3]}. ` : ""}Mystery ${s.cases}: again you can't get your cake, and exactly one part is broken. Which test tells you the most?`, `${open ? `The last one was: ${FAULT[was][4]}. ` : ""}Mystery ${s.cases}: "the site is down", and exactly one layer is broken. Which tool tells you the most?`);
      }
      if (TOOL[key]) return void test(s, key, add, null);
      const k = +key.slice(4), S = suspects(s.log), P = proven(s.log), left = partsOf(S), real = FAULT[s.w.fault][0], up = t => t[0].toUpperCase() + t.slice(1); s.msg = null;
      if (s.solved || !s.hid) return add(null, s, "This one is solved already. Press Mystery for a new one.", "This one is solved already. Press Mystery for a new one.");
      if (k === real) {
        const sure = left.length === 1, other = left.find(x => x !== real && !s.out.includes(x)); s.solved = true; s.named = k; s.wins.push({ used: s.used, sure, wrong: s.wrong, quiet: s.log.some(l => l.tool === "ping" && l.id === "silent") && P > 1, part: k }); s.wrong = 0;
        return add(path(s.w.fault), s, `Right: ${FAULT[s.w.fault][3]}. ${sure ? `You could prove it, with ${plural(s.used, "test")}.` : other === undefined ? "But a wrong guess had to help. One more test would have told you the same." : `But that was luck: ${FULL[other][0]} would have fitted just as well.`} Press Mystery for the next one.`, `Right: ${FAULT[s.w.fault][4]}. ${sure ? `Proven with ${plural(s.used, "test")}.` : other === undefined ? "But a wrong guess had to help. One more tool would have told you the same." : `But you guessed: with these results, it could also have been ${FULL[other][1]}.`} ${code("diagnose")} takes the marked lines to the same answer.`);
      }
      s.wrong++; s.out = s.out.concat(k);
      add(null, s, k < P ? `${up(FULL[k][0])} can't be it: one of your tests got past that already. Look at the parts without a tick.` : !left.includes(k) ? `${up(FULL[k][0])}? What you heard doesn't fit that. Look at the parts with a "?".` : `No, ${FULL[k][0]} is fine. It was possible, but not proven. Do one more test before you point at something.`, k < P ? `${up(FULL[k][1])} can't be it: one of your tests got past that layer. Look at the layers without a tick.` : !left.includes(k) ? `${up(FULL[k][1])}? The output doesn't fit that. Look at the layers with a "?".` : `No, ${FULL[k][1]} is fine. It was possible, but not proven. Run one more tool before you decide.`);
    },
    tap(k, s, inp) {
      const i = +k[1]; if (s.hid) return { act: "name" + i };
      inp.fault = i ? KEYS[i + 1] : inp.fault === "none" ? "old" : "none"; return { inp };
    },
    draw(s, { code: c }) {
      const x = c ? 1 : 0, S = partsOf(suspects(s.log)).filter(i => !s.out.includes(i)), P = proven(s.log), X = [152, 98, 172, 246, 324], Y = 142, m = s.msg, open = s.hid && !s.solved;
      const nodes = PART.map((p, i) => {
        const bad = s.named === i || !s.hid && S.length === 1 && S[0] === i && s.log.length > 0 && !s.log[s.log.length - 1].ok, ok = i < P || (i === 0 && s.log.some(l => l.id === "right")), may = !ok && s.log.length > 0 && S.includes(i);
        const name = p[x] + (!bad && !ok && may ? "?" : "");
        return { k: "p" + i, x: X[i], y: i ? Y : 34, ...(c ? { r: 21, v: i + 1, sub: name } : { pic: PIC[i], pw: 46, v: name }), cls: bad ? "bad" : ok ? "ok" : may ? "wait" : "", tap: "p" + i, lbl: open ? `${p[x]}: say that this is broken` : s.hid ? `${p[x]}: solved, press Mystery for a new one` : `${p[x]}: break this` };
      });
      for (const i of [1, 2, 3, 4]) nodes.push({ k: "a" + i, x: 27, y: Y - 46, hide: true, v: "" }, { k: "b" + i, x: X[i] + 13, y: Y - 46, hide: true, v: "" });
      nodes.push({ k: "you", x: 27, y: Y, ...(c ? { r: 19, v: "you", cls: "on" } : { pic: "person", pw: 46, v: "You" }) });
      const chain = ["you", "p1", "p2", "p3", "p4"], to = m ? m.to : -1, short = m && (m.ok ? "ok" : m.id === "silent" ? (c ? "timeout" : "silence") : m.id === "nonum" || m.id === "none" ? (c ? "no IP" : "no number") : m.id === "old" ? (c ? "old IP" : "old") : m.id === "closed" ? (c ? "refused" : "\"nobody\"") : m.id === "cert" ? "expired" : c ? "502" : "no kitchen");
      const E = [{ a: "you", b: "p0", cls: to === 0 ? "on" : "" }, ...chain.slice(1).map((k, i) => ({ a: chain[i], b: k, cls: to > i ? "on" : "" }))];
      const L = s.log.map(l => { const o = probe(l.tool, s.w); return { k: l.tool, v: c ? "$ " + TOOL[l.tool][1] : TOOL[l.tool][0] + ": " + o.e, ...(c ? { sub: o.c } : {}), cls: m && m.tool === l.tool ? "on" : "" }; });
      const names = S.map(i => PART[i][x]).join(", ");
      return [
        { t: "graph", h: 190, mw: 520, alt: c ? "You, DNS, and the layers up to the app" : "You, the phone book, and the way to the kitchen", nodes, edges: E, msgs: m ? [{ k: m.k, a: "you", b: "p" + to, v: short, cls: m.ok ? "ok" : "bad", stop: .5 }].map(q => to ? { ...q, a: "a" + to, b: "b" + to, stop: undefined } : q) : [] },
        { t: "vars", more: true, items: [...(s.hid ? [] : [[c ? "fault" : "Broken", FAULT[s.w.fault][x + 1]]]), [c ? "server is at" : "On the van", c ? RIGHT[1] : RIGHT[0]], [c ? "tools used" : "Tests", s.used], ...(open ? [[c ? "could be" : "Could be", s.log.length || s.out.length ? names : c ? "any layer" : "anything", "wait"]] : [])] },
        { t: "lines", more: true, cap: c ? `Terminal, with H=${H}` : "What you tried, and what you heard", prose: !c, items: L, empty: c ? "nothing run yet" : "nothing yet" },
      ];
    },
    goals: [
      { n: { e: "Solve a mystery with proof, and with only 1 test", c: "Solve a mystery with proof, using only 1 tool" }, ok: x => x.s.wins.some(w => w.sure && !w.wrong && w.used === 1), by: { acts: ["next", "curl", "name2"] },
        hint: { e: "Which test needs the most parts to work? Its answer tells you the most.", c: "Which tool needs the most layers to work? Its output tells you the most." }, how: { e: "It orders a cake at once. A voice says that nobody works at that desk. So somebody was there to speak: number and line are fine, and only the desk is left.", c: "It runs curl at once and gets \"refused\". Something had to send that, so DNS and network are fine. Only the port is left." } },
      { n: { e: "Hear nothing at a test ring, prove that the line is fine all the same, and solve it", c: "Get no reply to ping, prove that the network is fine all the same, and solve it" }, ok: x => x.s.wins.some(w => w.quiet), by: { acts: ["next", "ping", "nc", "name2"] },
        hint: { e: "You need two buttons: \"Test ring\" and \"Ring the desk\". What does a voice prove that silence doesn't?", c: "You need two buttons: \"ping\" and \"nc\". What does a refusal prove that silence doesn't?" }, how: { e: "The test ring brings only silence. Then it rings the desk, and a voice says that nobody works there. A voice can only come over a line that works, so it's the desk.", c: "ping gets no reply, but nc is refused. A refusal has to come back over the network, so the network works, and only the port is left." } },
      { n: { e: "Solve 3 mysteries with proof, without one wrong guess", c: "Solve 3 mysteries with proof, without one wrong guess" }, ok: x => { const L = x.s.wins; return L.some((_, i) => i > 1 && L.slice(i - 2, i + 1).every(w => w.sure && !w.wrong)); }, by: { acts: ["next", "curl", "name2", "next", "nc", "dig", "name0", "next", "curl", "name4"] },
        hint: { e: "Begin with the test that needs the most parts. If you only hear silence, look in the book.", c: "Begin with the tool that needs the most layers. If it times out, compare the address with dig." }, how: { e: "The first order meets an empty desk. Next, there's only silence, and the book shows an old number. Then the desk says that the kitchen is out. So it never had to guess.", c: "First curl is refused: the port. Then nc times out, and dig shows an old address: DNS. Then curl says 502: the app. Every answer is proven." } },
    ],
    think: ["Ask of every test: <b>if it works, what does that clear? If it fails, what's still possible?</b> A good test clears a lot, whatever it says.", "Silence and \"no\" are different clues. A \"no\" comes from somebody, so the way there works.", "Point at something only when nothing else fits. Then change one thing at a time, and test again."],
    life: ["\"The website is down\": people who run websites go through these same layers, with these same tools.", "A lamp stays dark: try another lamp in the same socket. One test tells you if it's the lamp or the power.", "A doctor asks and tests until one cause is left, instead of treating the first guess."],
    map: [["The number in the book", "The DNS record, checked with <code>dig</code>"], ["A test ring", "<code>ping</code>"], ["Ringing the cake desk", "<code>nc -vz host 443</code>"], ["It rings for ever", "A timeout: packets are dropped"], ["\"Nobody works at that desk\"", "Connection refused"], ["The shop licence", "The TLS certificate, checked with <code>openssl s_client</code>"], ["\"The kitchen doesn't answer me\"", "502 Bad Gateway"]],
    limit: "This is a model with six possible faults, and exactly one at a time. The output is shortened. In real life two things can be broken at once, an old answer can still sit in a cache, a firewall can also refuse, and the result may depend on where you test from.",
    pre: `RIGHT, OLD = "${RIGHT[1]}", "${OLD[1]}"
class Net:
    def __init__(self, fault): self.f = fault
    def dig(self, host): return {"none": None, "old": OLD}.get(self.f, RIGHT)
    def nc(self, host, port): return "timed out" if self.f in ("old", "drop") else "refused" if self.f == "closed" else "open"
    def openssl(self, host): return "expired" if self.f == "cert" else "ok"
    def curl(self, host): return 502 if self.f == "app" else 200`,
    py({ fault, deal }, acts) {
      // the learner's own right answers are compared with what diagnose says about the same fault
      const L = ["RESULT = []"], go = f => L.push(`RESULT.append(diagnose(Net("${f}"), "${H}", RIGHT))`); go(fault);
      let n = 0, open = null; for (const a of acts) { if (a === "next") open = DEAL[(deal + n++) % 6]; else if (a.startsWith("name") && open && FAULT[open][0] === +a.slice(4)) { go(open); open = null; } }
      return L.join("\n");
    },
    out: R => [R.result, ...R.steps[R.steps.length - 1].s.wins.map(w => PART[w.part][1])],
  });
})();
}
// ==== net.http2 ====
{
// HTTP versions: one numbered list for all packets (TCP) or a list for each file (QUIC), and what one lost packet holds up.
(() => {
  const RTT = 4, SIZE = { a: 2, b: 4, c: 2, d: 3 }, F = Object.keys(SIZE), WHO = { a: "Ana", b: "Ben", c: "Cleo", d: "Dev" }, FILE = { a: "css", b: "app", c: "logo", d: "photo" };
  const ALL = F.flatMap(f => Array.from({ length: SIZE[f] }, (_, i) => f + (i + 1)));
  const VN = { 1: { e: "Order by order", c: "HTTP/1.1" }, 2: { e: "Mixed, one list", c: "HTTP/2" }, 3: { e: "Mixed, own lists", c: "HTTP/3" } };
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], code = t => `<code>${t}</code>`;
  const box = k => `${WHO[k[0]]}'s box ${k[1]}`, pk = k => `${FILE[k[0]]} ${k[1]}`, min = n => `${n} minute${n === 1 ? "" : "s"}`, boxes = n => `${n} box${n === 1 ? "" : "es"}`;
  // the order things are sent in when these files are asked for together: a piece of each in turn
  const mixed = g => { const o = []; for (let i = 1; i <= 4; i++) for (const f of g) if (i <= SIZE[f]) o.push(f + i); return o; };
  const groups = v => v === 1 ? F.map(f => [f]) : [F];
  const place = v => Object.fromEntries(groups(v).flatMap(g => mixed(g).map((k, i) => [k, v === 3 ? +k[1] : i + 1])));   // the number the counter goes by
  const laneOf = (v, k) => v === 3 ? k[0] : "tcp";

  // what comes off the belt, minute by minute, and what the counter does with it
  function sim(v, lost) {
    const ev = [], done = {}, no = place(v), held0 = []; let now = 0;
    for (const g of groups(v)) {
      const todo = mixed(g), again = [], held = new Set(), next = {}; let t = now + RTT; ev.push({ t: now, ask: g });
      while (todo.length || again.length) {
        const re = again.length && again[0][0] <= t, k = re ? again.shift()[1] : todo.shift();
        if (!k) { t++; continue; }
        if (!re && lost.includes(k)) { again.push([t + RTT, k]); ev.push({ t: t++, k, lost: true }); continue; }
        const L = laneOf(v, k), out = []; held.add(L + no[k]); let n = next[L] || 1;
        while (held.has(L + n)) { held.delete(L + n); out.push(mixed(g).find(x => laneOf(v, x) === L && no[x] === n)); n++; }
        next[L] = n; if (!out.length) held0.push(k);
        for (const x of out) if (+x[1] === SIZE[x[0]]) done[x[0]] = t;
        ev.push({ t, k, re, out, miss: out.length ? null : n }); now = t++;
      }
    }
    return { ev, done, held: held0, total: Math.max(...Object.values(done)) };
  }
  const setup = v => v === 3 ? RTT : 2 * RTT;

  PLAY({
    id: "net.http2",
    name: { e: "One box fell off the belt. Who has to wait?", c: "HTTP/1.1, HTTP/2 and HTTP/3 with a lost packet" },
    aim: { e: "See who has to wait when one packet gets lost, and what HTTP/3 does better than HTTP/2.", c: "See how HTTP/2 mixes files on one connection, and why one lost packet can hold up all of them." },
    link: { e: "The belt is the connection, each order is a file, and its boxes are the packets. One order at a time is HTTP/1.1, one shared list is HTTP/2, own lists are HTTP/3.", c: "HTTP/1.1 loads one file after another. HTTP/2 mixes them, but TCP hands over in one order. HTTP/3 numbers each file by itself, so a gap stops only one of them." },
    story: { e: "Four friends ordered furniture in boxes. The boxes come on one belt to a counter, which hands them out strictly by number.", c: "Four files travel in packets. <b>HTTP/1.1</b> sends one after another, <b>HTTP/2</b> mixes them, <b>HTTP/3</b> also numbers each file by itself." },
    task: { e: "Find out who gets their boxes when, and who has to wait for a lost one.", c: "Find out when each packet can be used, and what has to wait for a lost one." },
    press: { e: "Press a box to let it fall off the belt. Press it again, and it stays on.", c: "Press a packet to lose it on the way. Press it again, and it gets through." },
    watch: ({ v }) => v === 1 ? { e: "The last column: the minute when each friend has everything. Why is there so much time in between?", c: "The last column: the time when each file is complete. Why is there so much time in between?" }
      : { e: "Boxes marked <b>held</b> are here, but can't go out. Are there any, and whose box do they wait for?", c: "Packets marked <b>held</b> are here, but can't be used. Are there any, and which file do they wait for?" },
    // what they saw depends on the way and on the luck: with one shared list, only a gap at the very end holds up nobody
    got: ({ v, lost }) => v === 1 ? { e: "Nobody can order before the friend in front has everything. So the belt runs empty again and again, and the last friend waits for all the others.", c: "With HTTP/1.1, a browser has one request at a time on a connection: the next one leaves only when the answer before is complete. So every file costs a round trip, and the last one waits for all the others." }
      : v === 3 ? lost.length ? { e: "A lost box holds up nobody but its owner. The belt is shared, but the lists aren't: a gap in one friend's list is no gap in anybody else's.", c: "A lost packet stops only its own file. The files share one connection, but every stream has its own numbers, so a gap in one is no gap in the others. QUIC does that, and HTTP/3 runs on it." }
        : { e: "Nothing was lost, so no box was held back. And if one does get lost, only its owner has to wait, because every friend has a list of their own.", c: "Nothing was lost, so nothing was held back. And if a packet does get lost, only its own file has to wait, because every stream has its own numbers." }
      : sim(v, lost).held.length ? { e: "A gap stops even the boxes of friends who have nothing to do with it. Those boxes are here already, but on one shared list nobody can go ahead of a missing number.", c: "A gap holds back even files that it doesn't belong to. HTTP/2 mixes them on one TCP connection, and TCP hands everything over in one order, so whatever comes behind the gap waits: head-of-line blocking." }
        : { e: "No box was held back this time, because none stood behind a gap on the shared list. As soon as one does, it has to wait, whoever it belongs to.", c: "Nothing was held back this time, because no packet stood behind a gap. As soon as one does, TCP holds it back, whatever file it belongs to." },
    quiz: ({ v }) => v === 1 ? { q: { e: "Ten friends order one box each, one by one or all with one call. A call and the trip take 4 minutes. How much of that waiting is there in all?", c: "Ten small files come over one open connection, one at a time or all at once. A round trip takes 50 ms. How much time goes into round trips in all?" },
      opts: [{ e: "4 minutes in both cases: it's the same belt", c: "50 ms in both cases: it's the same connection" }, { e: "40 minutes in both cases: ten boxes, ten trips", c: "500 ms in both cases: ten files, ten trips" }, { e: "40 minutes one by one, 4 with one call", c: "500 ms one at a time, 50 ms all at once" }], a: 2,
      why: { e: "One by one, each order needs a call and a trip of its own: ten times 4 minutes. With one call for everybody, all ten orders share a single wait.", c: "One at a time, each file needs a request and a round trip of its own: ten times 50 ms. If all ten are asked for at once, they share a single round trip." } }
      : { q: { e: "A hundred friends order together, and one box falls off the belt. How many friends can that hold up, with one shared list and with own lists?", c: "A page loads 100 files at once, and one packet with a piece of one file gets lost. How many files can that hold up, with HTTP/2 and with HTTP/3?" },
      opts: [{ e: "1 both times: only the box's owner waits", c: "1 both times: only its own file waits" }, { e: "100 with one list, 1 with own lists", c: "100 with HTTP/2, 1 with HTTP/3" }, { e: "100 both times: there is only one belt", c: "100 both times: they share one connection" }], a: 1,
      why: { e: "On one shared list, every box behind the gap waits, whoever it belongs to. With own lists, the gap is on one list only, and nothing on the other 99 has to wait for it.", c: "TCP puts the whole connection into one row, so everything behind the gap waits. QUIC numbers the data of each stream by itself, so the gap is in one stream, and the other 99 files go on." } },
    start: { v: 2, lost: ["a2"] },
    turn: { inp: { v: 2, lost: ["b3"] }, e: "The same four orders, but another box falls off the belt, and much later. Who has to wait this time?", c: "The same files on HTTP/2, but another packet gets lost, and later. What has to wait this time?" },
    inputs: [{ k: "v", n: { e: "How it works", c: "Version" }, t: "pick", num: true, opts: [[1, VN[1]], [2, VN[2]], [3, VN[3]]] }],
    tries: [
      { n: { e: "Own lists, Cleo's box falls", c: "HTTP/3, logo 1 lost" }, inp: { v: 3, lost: ["c1"] } },
      { n: { e: "Order by order, nothing lost", c: "HTTP/1.1, nothing lost" }, inp: { v: 1, lost: [] } },
      { n: { e: "Lose two boxes", c: "Lose two packets" }, inp: { v: 2, lost: ["a2", "b3"] } },
    ],
    random: r => ({ v: 1 + Math.floor(r() * 3), lost: ALL.filter(() => r() < .14).slice(0, 3) }),
    check: ({ lost }) => lost.length > 3 ? "Three lost ones are enough. Press a lost one to bring it back." : "",
    hint: { e: "Press a box in the table to let it fall off the belt, and press it again to save it.", c: "Press a packet in the table to lose it, and press it again to let it through." },
    code: R`# net.send(files) gives the packets in the order they arrive:
# time, name, part (of this file), seq (of everything sent)

def requests(http, files):
    if http == 1:
        return [[f] for f in files]  # one after another
    return [files]  # all at once

def receive(http, packets):
    held, expected, ready = {}, {}, []
    for time, name, part, seq in packets:
        lane, no = (name, part) if http == 3 else ("tcp", seq)
        held[lane, no] = (name, part)
        n = expected.get(lane, 1)
        while (lane, n) in held:
            ready.append((time, held.pop((lane, n))))
            n += 1
        expected[lane] = n
    return ready

def load(http, files, net):
    ready = []
    for group in requests(http, files):
        ready += receive(http, net.send(group))
    return ready`,
    run({ v, lost }, add) {
      const S = sim(v, lost), no = place(v), s = { t: 0, no, st: {}, at: {}, rel: {}, fell: {}, done: {}, now: null, fresh: [], end: false }, once = {}, ready = [];
      const E = { 1: "One belt, and one order at a time: the next one is phoned in when the last is complete.", 2: "All boxes share one belt and one list of numbers, 1 to 11. The counter never skips a number.", 3: "All boxes share one belt, but every friend has a list of their own. The counter only looks at that friend's numbers." };
      const C = { 1: `One request at a time on a TCP connection: ${code("requests")} gives four groups of one file.`, 2: `One TCP connection for everything. ${code("seq")} numbers all 11 packets, and TCP hands them over in that order only.`, 3: `QUIC runs over UDP. Every file is a stream with its own numbers, so the ${code("lane")} is the file's ${code("name")}.` };
      add([22].concat(v === 1 ? [23, 5, 6] : [23, 5, 7]), s, E[v], C[v]);
      const arr = S.ev.filter(e => e.k); let seen = 0, gapQ = false, fullQ = false;
      for (const e of S.ev) {
        s.t = e.t; s.fresh = []; s.now = e.k || null;
        if (e.ask) {
          const f = e.ask[0], prev = v === 1 && f !== "a" ? F[F.indexOf(f) - 1] : null;
          const ask = prev && !once.idle ? (once.idle = 1, { q: { e: `${WHO[prev]}'s order is complete. What comes off the belt in the next minute?`, c: `${FILE[prev]} is complete. What arrives in the next unit of time?` }, opts: [{ e: `${WHO[f]}'s box 1`, c: pk(f + 1) }, { e: "Nothing", c: "Nothing" }, { e: "One box for each friend", c: "One packet of every file" }], a: 1, why: { e: `${WHO[f]}'s order is only phoned in now. The call and the trip take ${RTT} minutes, and the belt runs empty.`, c: `The request for ${FILE[f]} is only sent now. A whole round trip goes by with nothing on the line.` } }) : null;
          add([24], s, v === 1 ? `${prev ? "Only now is" : "First,"} ${WHO[f]}'s order ${prev ? "" : "is "}phoned in. The belt stays empty for ${RTT} minutes until the first box is here.` : `All four orders are phoned in with one call. After ${RTT} minutes the first box is here.`, v === 1 ? `Request for ${code(FILE[f])}. A round trip of ${RTT} passes before its first packet arrives, and nothing else may use the connection.` : `Four requests at once, on one connection. They share a single round trip of ${RTT}.`, ask);
          continue;
        }
        const { k } = e, W = WHO[k[0]], N = no[k], last = +k[1] === SIZE[k[0]]; seen++; s.at[k] = e.t;
        const mixQ = seen === 2 && v !== 1 && !lost.includes("a1") ? { q: { e: "Ana's box 1 is out. What comes off the belt next?", c: "css 1 has arrived. Which packet comes next?" }, opts: [{ e: "Ana's box 2", c: "css 2" }, { e: "Ben's box 1", c: "app 1" }, { e: `Nothing for ${RTT} minutes`, c: "Nothing for one round trip" }], a: 1, why: { e: "The orders take turns on the belt, so a small one doesn't wait behind a big one.", c: "Packets of all streams are mixed on one connection. That's multiplexing." } } : null;
        if (e.lost) {
          s.st[k] = "lost"; s.fell[k] = e.t;
          add(null, s, `${box(k)} falls off the belt. The depot has to send it again, and that takes ${RTT} minutes.`, `Packet ${code(pk(k))} is lost on the way. It's sent again and arrives about one round trip later.`, mixQ); continue;
        }
        const pre = [11, 12, 13, 14], ls = pre.concat(e.out.flatMap(() => [15, 16, 17]), e.out.length ? [] : [15], [18]);
        if (!e.out.length) {
          s.st[k] = "held"; const missing = arr.find(x => x.lost && laneOf(v, x.k) === laneOf(v, k) && no[x.k] === e.miss && (v !== 1 || x.k[0] === k[0])).k, same = missing[0] === k[0];
          const ask = !gapQ ? (gapQ = true, { q: { e: `${box(k)} comes off the belt in one piece. Does ${W} get it now?`, c: `${pk(k)} arrives undamaged. Can the browser use it now?` }, opts: [{ e: "Yes, it's their box", c: "Yes, it's complete" }, { e: `No, it stays behind the counter`, c: "No, it's held back" }, { e: "No, it goes back to the depot", c: "No, it must be sent again" }], a: 1, why: same ? { e: "It's the same friend's list, and a number is missing there. The counter waits for it.", c: "An earlier packet of the same file is missing, and a file must come in order." } : { e: `Number ${e.miss} is missing on the shared list. The counter doesn't look whose box that is.`, c: `TCP only knows one row of numbers, and ${e.miss} is missing. It can't tell that this is another file.` } }) : null;
          add(ls, s, `${box(k)} is number ${N}, but number ${e.miss} is still missing${same ? "" : `, and that's ${WHO[missing[0]]}'s`}. ${last && !same ? `${W}'s last box lies there, in plain sight, and stays behind the counter.` : "So it stays behind the counter."}`,
            `${code(pk(k))} goes into ${code("held")}: ${v === 3 ? "its stream" : "TCP"} still expects number ${e.miss}. ${same ? "Later parts of a file can't be used before earlier ones." : `The missing packet belongs to ${code(FILE[missing[0]])}, yet ${code(FILE[k[0]])} has to wait.`}`, ask || mixQ); continue;
        }
        for (const x of e.out) { s.st[x] = "ok"; s.rel[x] = e.t; ready.push([e.t, FILE[x[0]], +x[1]]); if (+x[1] === SIZE[x[0]]) s.done[x[0]] = e.t; }
        s.fresh = e.out; const more = e.out.slice(1), full = e.out.filter(x => +x[1] === SIZE[x[0]]);
        if (e.re) {
          const stuck = F.flatMap(f => ALL.filter(x => x[0] === f && s.st[x] === "held" && laneOf(v, x) === laneOf(v, k)));
          const ask = more.length && !fullQ ? (fullQ = true, { q: { e: `The lost box is here at last. How many boxes go over the counter now?`, c: `The missing packet arrives. How many packets does the while loop hand over?` }, opts: ["Only 1", String(e.out.length), "None yet"], a: 1, why: { e: `This one, and then the ${more.length === 1 ? "one that was" : more.length + " that were"} only waiting for it.`, c: `The gap is closed, so the loop goes on through everything in held that follows it.` } }) : null;
          add(ls, s, `${box(k)} arrives after all. ${more.length ? `The gap is closed, so ${and(more.map(box))} ${more.length > 1 ? "go" : "goes"} out with it.` : stuck.length ? `But number ${no[e.out[0]] + 1} is missing, too, so ${boxes(stuck.length)} must go on waiting.` : v === 3 ? `Nobody but ${W} had to wait for it.` : "No other box was waiting behind it."}`, `The new copy of ${code(pk(k))} arrives. ${more.length ? `The ${code("while")} loop now also hands over ${and(more.map(x => code(pk(x))))}.` : stuck.length ? `But ${code("expected")} is now ${no[e.out[0]] + 1}, and that one is missing, too. The rest stays in ${code("held")}.` : v === 3 ? `Only the ${code(FILE[k[0]])} stream had to wait.` : "Nothing was held behind it."}`, ask); continue;
        }
        const other = v === 3 && Object.values(s.st).includes("lost"), once1 = q => once[q] ? false : (once[q] = 1);
        const askO = other && !gapQ ? (gapQ = true, { q: { e: `${box(k)} comes off the belt in one piece. Does ${W} get it now?`, c: `${pk(k)} arrives undamaged. Can the browser use it now?` }, opts: [{ e: "No, a box is missing", c: "No, a packet is missing" }, { e: "Yes, at once", c: "Yes, at once" }, { e: "Only when their order is complete", c: "Only when the file is complete" }], a: 1, why: { e: `The missing box is on somebody else's list. On ${W}'s list, number ${N} is the next one.`, c: `The gap is in another stream. In this one, ${N} is exactly what is expected.` } }) : null;
        add(ls, s, full.length ? `${W}'s last box, handed over at once. ${W} can go home and start building.` : other ? `A box is missing, but not on ${W}'s list. So ${W} gets theirs without waiting.` : once1("n1") ? `Number ${N}${v === 3 ? ` on ${W}'s list` : ""} is the next one the counter expects, so ${W} gets the box at once.` : once1("n2") ? (v === 1 ? `Only ${W}'s boxes are on the belt. Nobody else's order is under way at the moment.` : `Now a box for ${W}. The friends take turns on the belt, so everybody's order gets going.`) : `No gap${v === 3 ? ` on ${W}'s list` : ""}, no wait: ${W} gets box ${k[1]}.`,
          full.length ? `The last packet of ${code(FILE[k[0]])}: the browser can use the whole file at time ${e.t}.` : other ? `Another stream has a gap, but ${code("expected")} for ${code(FILE[k[0]])} is ${N}. It's handed over at once.` : once.c1 ? (v === 1 ? `Number ${N}, as expected. The other files wait for their turn on the connection.` : `Number ${N} is expected ${v === 3 ? `in stream ${code(FILE[k[0]])}` : "on the connection"}, so ${code("ready")} grows by one.`) : (once.c1 = 1, `${code(pk(k))} has number ${N}, and ${code("expected")} says ${N}. It goes straight to ${code("ready")}.`), askO || mixQ);
      }
      const T = Object.fromEntries([1, 2, 3].map(x => [x, sim(x, lost)])), h = S.held, wh = F.filter(f => h.some(k => k[0] === f));
      s.now = null; s.fresh = []; s.end = true; s.cmp = T;
      add([25], s, v === 1 ? `Everything is here. Much of the time the belt ran empty, waiting for the next call.` : h.length ? `${boxes(h.length)} had to wait behind a gap, for ${and(wh.map(f => WHO[f]))}. ${v === 2 ? "One lost box was enough, because all of them stand on one list.".replace("One lost box was", lost.length > 1 ? "A few lost boxes were" : "One lost box was") : "But only the owner of the lost box had to wait."}` : lost.length ? `Something was lost, but nobody else had to wait: ${v === 3 ? "every friend has a list of their own" : "no other box came after the gap"}.` : "Nothing was lost, so nobody had to wait for a missing box.",
        v === 1 ? `Every file costs its own round trip, and nothing arrives in the meantime.` : h.length ? `${h.length} packet${h.length > 1 ? "s" : ""} sat in ${code("held")}${v === 2 ? ": head-of-line blocking in TCP. HTTP/2 can't avoid it, because it happens one layer below." : ", but only from the file that had the gap."}` : lost.length ? `Nothing was held up behind the loss: ${v === 3 ? "every stream has its own numbers" : "no other packet came after the gap"}.` : `Without a loss, ${code("held")} is always emptied at once.`);
      return { ready, held: h, done: S.done };
    },
    draw(s, { inp, code: c }) {
      const nm = f => c ? FILE[f] : WHO[f], cls = { ok: "ok", lost: "bad", held: "wait" }, far = sim(inp.v, inp.lost).total + 1;
      return [
        { t: "grid", can: c ? "Press a packet to lose it" : "Press a box to lose it", cap: c ? `Packets with their number ${inp.v === 3 ? "in the stream" : inp.v === 2 ? "on the TCP connection" : "in this request"}, and the time when all are there` : `Boxes with their number on ${inp.v === 3 ? "their own list" : inp.v === 2 ? "the shared list" : "this order's list"}, and the minute when all are there`, rows: F.map(nm), cols: ["1", "2", "3", "4", c ? "done" : "all at"],
          cells: F.map(f => [1, 2, 3, 4].map(i => { const k = f + i, st = s.st[k], L = inp.lost.includes(k); return i > SIZE[f] ? { v: "", cls: "dim" } : { pic: c ? undefined : "parcel", v: st === "held" ? s.no[k] + " held" : st === "lost" ? s.no[k] + " lost" : L && !st ? s.no[k] + (c ? " drops" : " falls") : s.no[k], cls: cls[st] || (k === s.now ? "on" : ""), tap: k, lbl: `${c ? pk(k) : box(k)}: ${L ? "will be lost, press to save it" : "press to lose it"}` }; }).concat([{ v: s.done[f] === undefined ? "" : s.done[f], cls: s.done[f] === undefined ? "dim" : "seen" }])) },
        { t: "time", more: true, cap: c ? "When packets arrive (held ones are longer)" : "Minutes on the clock (held boxes are longer)", max: far, tick: 5, left: 44, rh: 25, mw: 520, now: s.t + (s.now || s.end ? 1 : 0),
          lanes: F.map(f => ({ n: nm(f), bars: ALL.filter(k => k[0] === f).flatMap(k => { const L = []; if (s.st[k] === undefined) return L; const t = s.at[k], first = inp.lost.includes(k);
            if (first && s.st[k] === "lost") L.push({ k: k + "x", a: t, b: t + 1, v: "x", cls: "bad" });
            else { if (first) L.push({ k: k + "x", a: s.fell[k], b: s.fell[k] + 1, v: "x", cls: "bad" }); const next = ALL.filter(q => q[0] === f).flatMap(q => [s.at[q], s.fell[q]]).filter(z => z > t); L.push({ k, a: t, b: Math.max(t + 1, Math.min(s.rel[k] === undefined ? s.t + 1 : s.rel[k], ...next)), v: k[1], cls: s.st[k] === "held" ? "wait" : s.rel[k] > t ? "wait" : "seen" }); }
            return L; }) })) },
        s.end ? { t: "bars", k: "sum", more: true, cap: c ? `Total time: connecting + files, and packets held` : `Minutes: saying hello + boxes, and boxes held back`, items: [1, 2, 3].map(v => ({ k: v, n: c ? VN[v].c : VN[v].e, v: s.cmp[v].total + setup(v), show: `${setup(v)} + ${s.cmp[v].total}, ${s.cmp[v].held.length} held`, cls: v === inp.v ? "on" : "" })) }
          : { t: "vars", k: "sum", more: true, items: [[c ? "time" : "Minute", s.t], [c ? "held" : "Held back now", Object.values(s.st).filter(x => x === "held").length], [c ? "handed over" : "Handed over", `${Object.values(s.st).filter(x => x === "ok").length} of ${ALL.length}`]] },
      ];
    },
    tap(k, s, inp) { inp.lost = inp.lost.includes(k) ? inp.lost.filter(x => x !== k) : ALL.filter(x => x === k || inp.lost.includes(x)); return { inp }; },
    goals: [
      { n: { e: "Lose Ana's box 2 again, but this time nobody else may wait for it", c: "Lose css 2 again, but without holding up any other file" }, ok: x => x.end && x.inp.lost.includes("a2") && !x.result.held.length, by: { inp: { v: 3, lost: ["a2"] } },
        hint: { e: "A gap stops everybody on the same list. Look at \"How it works\".", c: "A gap stops everything with the same row of numbers. Look at \"Version\"." }, how: { e: "It gives every friend a list of their own. Ana's box 2 is missing only on Ana's list, so Ben, Cleo and Dev get their boxes at once.", c: "It takes HTTP/3. css 2 is missing only in the css stream. The other streams have their own numbers, so nothing of theirs is held back." } },
      { n: { e: "One shared list: find the one box you can lose without holding up any other", c: "HTTP/2: find the one packet you can lose without holding up any other" }, ok: x => x.end && x.inp.v === 2 && x.inp.lost.length === 1 && !x.result.held.length, by: { inp: { v: 2, lost: ["b4"] } },
        hint: { e: "Only a box that comes after the gap has to wait. Which box has none after it?", c: "Only a packet that comes after the gap is held. Which packet has none after it?" }, how: { e: "It loses Ben's box 4, the last number on the list. No box comes after it, so none is held back. Only Ben has to wait for it.", c: "It loses app 4, the last packet on the connection. Nothing comes after it, so held stays empty. Only app is complete later." } },
      { n: { e: "Own lists: lose one box so that another box is held back all the same", c: "HTTP/3: lose one packet so that another one is held all the same" }, ok: x => x.end && x.inp.v === 3 && x.inp.lost.length === 1 && x.result.held.length > 0, by: { inp: { v: 3, lost: ["b3"] } },
        hint: { e: "With own lists, a gap only stops later boxes of the same friend. Who still has a box to come soon after?", c: "In HTTP/3, a gap only stops later packets of the same file. Which file still has one to come soon after?" }, how: { e: "It loses Ben's box 3. Ben's box 4 is here before the new box 3, but on Ben's list it can't go first. So it's held back.", c: "It loses app 3. app 4 arrives before the new copy of app 3, but inside one stream the order counts. So app 4 is held." } },
    ],
    think: ["When something is slow, ask <b>what is waiting for what</b>. A thing can be here already and still be stuck behind something it has nothing to do with.", "Strict order is only needed inside one thing. If jobs have nothing to do with each other, don't put them in one numbered row.", "Look one layer down. HTTP/2 stopped requests from waiting for each other, but TCP below it still made them wait."],
    life: ["Web pages with many small files: over HTTP/2 the browser asks for them together instead of one by one.", "On a shaky mobile connection packets get lost more often. That is where HTTP/3 helps most.", "One slow customer at the only till holds up everyone behind them, whatever they came to buy."],
    map: [["A friend's order", "A file, sent as one stream"], ["A box", "A packet"], ["The belt", "The connection"], ["The counter that never skips a number", "TCP's in-order delivery"], ["One shared list", "HTTP/2: one TCP connection for all streams"], ["A list for each friend", "HTTP/3: QUIC streams"], ["Phoning in one order at a time", "HTTP/1.1: one request per connection at a time"], ["Everybody waits for one box", "Head-of-line blocking"]],
    limit: "This is a small model: one packet per unit of time, a round trip of 4 units, and exactly one packet per box. Connecting takes two round trips with TCP and TLS 1.3, and one with QUIC. The times show the pattern and are no measurements. Browsers also open about six HTTP/1.1 connections at once, so there a loss only stops one of them. Real connections slow down after a loss, too.",
    pre: `RTT = ${RTT}
class Network:
    def __init__(self, sizes, lost): self.sizes, self.lost, self.now = sizes, lost, 0
    def send(self, files):
        order = [(f, i) for i in range(1, 9) for f in files if i <= self.sizes[f]]
        todo, again, t = list(enumerate(order, 1)), [], self.now + RTT
        got = []
        while todo or again:
            if again and again[0][0] <= t: seq, p = again.pop(0)[1]
            elif todo:
                seq, p = todo.pop(0)
                if p in self.lost:
                    again.append((t + RTT, (seq, p))); t += 1; continue
            else: t += 1; continue
            got.append((t, p[0], p[1], seq)); self.now = t; t += 1
        return got`,
    py: ({ v, lost }) => `load(${v}, ["css", "app", "logo", "photo"], Network({"css": 2, "app": 4, "logo": 2, "photo": 3}, {${lost.map(k => `("${FILE[k[0]]}", ${k[1]})`).join(", ") || "0"}}))`,
    out: r => r.result.ready.map(([t, f, p]) => [t, [f, p]]),
  });
})();
}
// ==== net.sockets ====
{
// Sockets: one main number, a line of its own for every caller, and what happens to the others while somebody waits for one of them.
(() => {
  const WHO = { ana: { n: "Ana", y: 94, pic: "woman", w: ["tea", "cake"] }, ben: { n: "Ben", y: 178, pic: "man", w: ["butter", "milk"] }, cho: { n: "Cho", y: 262, pic: "person", w: ["corn", "bread"] } };
  const CALLS = x => x === "b" ? ["cho", "ana", "ana", "ana", "xcho"] : ["ana", "ana", "ben", "ben", "ben", "xana"];   // who calls, speaks (named again) and hangs up (x) in the first run
  const code = t => `<code>${t}</code>`, b = t => code(`b"${t}"`), FULL = 4;
  const OPEN = R`def start(port):
    server = socket.socket()
    server.bind(("", port))
    server.listen()
    return server

`, TALK = R`def talk(conn):
    while True:
        data = conn.recv(1024)  # waits for bytes
        if not data:  # b"": they hung up
            break
        conn.sendall(b"ok " + data)
    conn.close()

`;
  const SRC = {
    one: OPEN + TALK + R`def serve(server):
    while True:
        conn, addr = server.accept()  # waits
        talk(conn)`,
    threads: OPEN + TALK + R`def serve(server):
    while True:
        conn, addr = server.accept()  # waits
        Thread(target=talk, args=[conn]).start()`,
    loop: OPEN + R`def serve(server):
    socks = [server]
    while True:
        ready, _, _ = select(socks, [], [])  # waits
        for sock in ready:
            if sock is server:
                conn, addr = server.accept()
                socks.append(conn)
                continue
            data = sock.recv(1024)
            if data:
                sock.sendall(b"ok " + data)
            else:  # b"": hung up
                socks.remove(sock)
                sock.close()`,
  };
  const ln = (m, ...L) => L.map(t => SRC[m].split("\n").findIndex(l => l.includes(t)) + 1);
  const once = (s, k, q) => s.asked[k] ? null : (s.asked[k] = 1, q);
  const cur = (s, who) => s.conns.find(c => c.who === who && !c.closed), get = (s, id) => s.conns.find(c => c.id === id);
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  // where the caller's words go: to their own line, or on the tape of a call that nobody has taken yet
  const send = (s, who, v, cls) => { s.msg = { k: ++s.sent, who, v, cls }; };

  // the shop goes on until there is nothing left to do but wait
  function serve(s, m, add) {
    for (let guard = 0; guard < 30; guard++) {
      const c = m === "one" && s.on ? get(s, s.on) : s.conns.find(x => !x.closed && x.line && (x.buf || x.hung)), free = m !== "one" || !s.on;
      if (free && s.queue.length) {                                      // accept()
        const x = get(s, s.queue.shift()), N = WHO[x.who].n; x.line = ++s.lines; s.msg = null; s.hot = x.id; if (m === "one") s.on = x.id;
        const q = once(s, "accept", { q: { e: `Kim picks up ${N}'s call on the main number. What happens to the main number?`, c: `accept() takes ${N}'s connection. What does it return?` }, opts: [{ e: `It's busy until ${N} hangs up`, c: `The same socket, now tied to ${N}` }, { e: `${N}'s call moves to another line, so it's free again`, c: `A new socket, only for ${N}` }, { e: `Everyone who calls now joins ${N}'s call`, c: `${N}'s first message` }], a: 1, why: { e: "The main number only takes calls, nobody talks on it. That's why the next caller can get through.", c: "The listening socket stays as it is and only accepts. Talking happens on a new socket, one for each client." } })
          || (m === "threads" ? once(s, "helper", { q: { e: `${WHO[s.conns[0].who].n} is still on the line. Who talks to ${N}?`, c: `The first thread is still waiting in recv(). Who serves ${N}?` }, opts: [{ e: `Kim, so ${WHO[s.conns[0].who].n} has to wait`, c: "The main thread, so it stops accepting" }, { e: `Nobody, until ${WHO[s.conns[0].who].n} hangs up`, c: `Nobody, until ${WHO[s.conns[0].who].n} closes` }, { e: "A second helper", c: "A second thread" }], a: 2, why: { e: "Every caller gets their own helper. A silent caller only holds up one of them.", c: "talk() runs in its own thread for each client. If one recv() waits, only that thread waits." } })
            : m === "loop" ? once(s, "lights", { q: { e: `${WHO[s.conns[0].who].n} is on the line and silent. Does ${N} have to wait?`, c: `${WHO[s.conns[0].who].n}'s socket is open, but no bytes have come. Does ${N} have to wait?` }, opts: [{ e: `Yes, until ${WHO[s.conns[0].who].n} says something`, c: `Yes, recv() waits for ${WHO[s.conns[0].who].n}` }, { e: `No, ${WHO[s.conns[0].who].n}'s light is off, so Kim has time`, c: "No, only sockets that are ready are touched" }, { e: `Yes, until ${WHO[s.conns[0].who].n} hangs up`, c: `Yes, until ${WHO[s.conns[0].who].n}'s socket is closed` }], a: 1, why: { e: "Kim never sits and listens to silence. They only pick up a line when its light is on.", c: "select() waits for all sockets at once. recv() is only called on one that already has bytes, so it never waits." } }) : null);
        const left = x.hung && !x.buf, late = x.buf ? ` ${N} has already spoken while nobody listened, and that is on the tape.` : "", latec = x.buf ? ` ${b(x.buf)} is already in its buffer.` : "";
        add(m === "loop" ? ln(m, "ready, _", "if sock is server", "server.accept()", "append(conn)") : m === "threads" ? ln(m, "server.accept()", "Thread(") : ln(m, "server.accept()", "        talk(conn)"), s,
          (m === "one" ? x.buf ? `At last, Kim moves ${N} to line ${x.line}.` : left ? `Kim moves ${N} to line ${x.line}. But ${N} got tired of waiting and has already hung up.` : `Kim moves ${N} to line ${x.line} and stays on it, waiting for ${N} to speak.` : m === "threads" ? `Kim moves ${N} to line ${x.line} and gives it to a new helper. Then Kim goes straight back to the main number.` : `The main number's light was on, so Kim moves ${N} to line ${x.line}. Kim doesn't stay on it: they look at all the lights again.`) + late,
          (m === "one" ? `${code("accept")} returns a new socket, conn ${x.line}. ${code("talk(conn)")} starts${x.buf ? "." : left ? `, although ${N} has already closed.` : ", "}${x.buf || left ? "" : `and its ${code("recv")} waits for bytes from ${N}.`}` : m === "threads" ? `${code("accept")} returns conn ${x.line}, and a new thread runs ${code("talk(conn)")}. The main thread is back in ${code("accept")} at once.` : `${code("select")} says the listening socket is ready, so ${code("accept")} won't wait. conn ${x.line} joins ${code("socks")}.`) + latec, q);
      } else if (c && c.buf) {                                           // recv() returns bytes
        const N = WHO[c.who].n, w = c.buf, glued = c.n > 1, T = c.words, who = m === "threads" ? `Helper ${c.line}` : "Kim"; c.buf = ""; c.n = 0; c.words = []; c.heard++; s.heard[c.who].push(w); s.log.push([c.who, w]); s.msg = null; s.hot = c.id;
        const q = glued ? once(s, "glue", { q: { e: `${N} said "${T[0]}" and then "${T[1]}". What does ${who} hear on the tape?`, c: `${N} sent b"${T[0]}" and then b"${T[1]}". What does recv(1024) return?` }, opts: [{ e: `Only "${T[0]}"`, c: `b"${T[0]}"` }, { e: `"${T[0]}", a pause, "${T[1]}"`, c: `Two messages, one after the other` }, { e: `"${w}"`, c: `b"${w}"` }], a: 2, why: { e: "The tape keeps the words in order, but no pauses. Where one order ends and the next begins is lost.", c: "TCP carries a stream of bytes, not messages. recv() returns what is there, however many sends it came from." } }) : null;
        add(m === "loop" ? ln(m, "ready, _", "data = sock.recv", "sock.sendall") : ln(m, "data = conn.recv", "conn.sendall"), s,
          glued ? `${who} hears "${w}" and writes down one order. ${N} wanted ${T.length} things${T.length === 2 ? `: ${T.join(" and ")}` : ""}. They should have agreed on a word that ends each order.` : `${who} hears "${w}" and writes it down. ${m === "one" ? `Then they listen to line ${c.line} again, and to nothing else.` : m === "threads" ? "Each helper has one line, so nobody else is held up." : "Then they look at all the lights again."}`,
          glued ? `One ${code("recv")} returns ${b(w)}, but it was ${T.length} sends. Real protocols mark where a message ends, with a newline or a length in front.` : `${code("recv")} returns ${b(w)}, and ${code("sendall")} answers. ${m === "one" ? `The loop goes back to ${code("recv")} on conn ${c.line}, not to ${code("accept")}.` : m === "threads" ? "Only this thread was woken up." : `${code("select")} had said that bytes were there, so this ${code("recv")} didn't wait.`}`, q);
      } else if (c && c.hung) {                                          // recv() returns b""
        const N = WHO[c.who].n, who = m === "threads" ? `Helper ${c.line}` : "Kim"; c.closed = true; s.log.push([c.who, ""]); s.hot = null; s.msg = null; if (m === "one") s.on = null;
        const q = once(s, "bye", { q: { e: `${N} has hung up. How does ${who} find out?`, c: `${N} has closed the connection. What does recv() do now?` }, opts: [{ e: "Not at all, and waits on", c: "It waits for ever" }, { e: "The line goes dead", c: "It returns b\"\", an empty result" }, { e: `${N} has to say goodbye first`, c: "It returns the text \"bye\"" }], a: 1, why: { e: "A dead line isn't the same as a silent one. The phone can tell the two apart.", c: "Empty bytes mean that the other side has closed. If there's just no data yet, recv() waits instead." } });
        add(m === "loop" ? ln(m, "ready, _", "data = sock.recv", "socks.remove", "sock.close") : ln(m, "data = conn.recv", "            break", "conn.close"), s,
          `The line is dead, so ${who} puts line ${c.line} down. ${m === "one" ? s.queue.length ? "Now Kim can look at the main number again." : "Kim goes back to the main number." : m === "threads" ? "This helper is done." : "There's one light less to watch."}`,
          `${code("recv")} returns ${code('b""')}: the other side has closed. ${m === "one" ? `${code("talk")} closes conn ${c.line} and returns, and only now does ${code("serve")} reach ${code("accept")} again.` : m === "threads" ? `The thread closes conn ${c.line} and ends.` : `conn ${c.line} leaves ${code("socks")} and is closed.`}`, q);
      } else return;
    }
  }
  function press(s, k, m, add) {
    const two = k === "ana2", bye = k[0] === "x", who = bye ? k.slice(1) : two ? "ana" : k, P = WHO[who], N = P.n; let c = cur(s, who);
    s.msg = null; s.hot = null; const busy = s.on ? WHO[get(s, s.on).who].n : "";
    if (!c && (bye || two)) return add(null, s, `${N} isn't on the phone. Let ${N} call first.`, `${N} has no connection. ${N} has to connect first.`);
    if (!c) {
      c = { id: s.conns.length + 1, who, buf: "", n: 0, words: [], hung: false, closed: false, line: 0, heard: 0 }; s.conns.push(c); s.queue.push(c.id); send(s, who, ["ring", "connect"]); s.hot = c.id;
      const q = m === "one" && busy ? once(s, "wait", { q: { e: `${busy} is on the line and says nothing. Now ${N} calls. What does ${N} get?`, c: `The server waits in recv() for ${busy}. Now ${N} calls connect(). What happens?` }, opts: [{ e: "A busy tone", c: "It fails: connection refused" }, { e: `Kim leaves ${busy} and picks up`, c: `accept() interrupts recv()` }, { e: "The call goes through, but nobody talks", c: "It works, but nobody serves it" }], a: 2, why: { e: "The phone system takes the call and lets it wait. From outside, all looks well, but Kim is still listening to someone else.", c: "The operating system completes the connection and puts it in the backlog. The program only sees it at the next accept()." } }) : null;
      add(null, s, m === "one" && busy ? `${N}'s call goes through and waits at the main number. Kim can't take it: they are listening to ${busy}, who says nothing.` : `${N} dials the main number, the only one that people outside know.`, m === "one" && busy ? `${code("connect")} succeeds, because the system answers for the program. The connection waits in the backlog until ${code("accept")} is called.` : `${N}'s program makes a socket and calls ${code("connect")} with the server's address and port 8000.`, q);
    } else if (c.hung) return add(null, s, `${N} has just hung up, but Kim hasn't noticed yet: they are busy with ${busy}. Let ${busy} hang up first.`, `${N}'s socket is closed, but the server hasn't read that yet: it waits for ${busy}. Close ${busy}'s connection first.`);
    else if (bye) { c.hung = true; send(s, who, ["hangs up", "close"], "bad"); s.hot = c.id; add(null, s, `${N} hangs up${m === "one" && s.on !== c.id ? "" : " without another word"}.${m === "one" && s.on !== c.id ? ` Kim doesn't notice: they are listening to ${busy}.` : m === "loop" ? ` That switches the light of line ${c.line} on, too.` : ""}`, `${N}'s program calls ${code("close")}, which tells the other side that no more bytes will come.${m === "one" && s.on !== c.id ? ` The server is waiting for ${busy} and reads that later.` : ""}`); }
    else {
      if (c.n >= FULL - (two ? 1 : 0)) return add(null, s, `The tape of ${N}'s call is full, because nobody has listened to it. Let ${busy} hang up, so that Kim gets to it.`, `${N}'s buffer is full in this model. In a real system, ${code("send")} itself would start to wait. Close ${busy}'s connection first.`);
      const W = two ? P.w : [P.w[s.said[who]++ % 2]]; for (const w of W) { c.buf += w; c.n++; c.words.push(w); } send(s, who, two ? ["tea, cake", "2 sends"] : [W[0], W[0]]); s.hot = c.id;
      const lost = m === "one" && s.on !== c.id;
      add(null, s, lost ? two ? `Ana says "tea" and "cake", but nobody listens. The phone system records both on the tape of this call.` : c.n > 1 ? `${N} goes on: "${W[0]}". The tape has room, so ${N} notices nothing. Only an answer never comes.` : `${N} says "${W[0]}", but nobody listens. The phone system records it on the tape of this call.` : two ? `Ana says "tea" and "cake" very quickly, before anyone can listen to the first word.` : `${N} says "${W[0]}"${m === "loop" ? `, so the light of line ${c.line} goes on` : `, and ${m === "one" ? "Kim" : `Helper ${c.line}`} is on this line`}.`,
        lost ? two ? `Ana sends ${b("tea")} and ${b("cake")}. The program doesn't call ${code("recv")}, so the bytes wait in a buffer of the operating system.` : c.n > 1 ? `${N} sends ${b(W[0])} too. ${code("send")} works: the bytes wait in the receive buffer of this connection.` : `${N} sends ${b(W[0])}. The program doesn't call ${code("recv")}, so the bytes wait in a buffer of the operating system.` : two ? `Two calls of ${code("send")}, right after each other. Both arrive before the server reads.` : `${N}'s program calls ${code(`send(b"${W[0]}")`)}. The bytes arrive in the buffer of conn ${c.line}.`);
    }
    serve(s, m, add);
  }

  PLAY({
    id: "net.sockets",
    name: { e: "One phone number, three callers: who gets heard?", c: "A socket server and its clients" },
    aim: { e: "See why one silent caller can hold up all the others, and why two words can arrive as one.", c: "See what accept() and recv() wait for, and how a server looks after more than one client." },
    link: { e: "The main number is the listening socket: it only takes calls. Each line is a socket of its own, for one client. The words come in order, but nothing marks where a message ends.", c: "One socket listens, and accept() returns a new one for each client. TCP is a stream of bytes: the order is kept, but where one message ends is not." },
    story: { e: "Kim takes orders for a small cafe by phone. Everyone calls the same main number, and Kim moves each call to a line of its own.", c: "The main number is the <b>listening socket</b>, and <code>accept()</code> returns a new socket for each client." },
    task: { e: "Find out who gets heard, who has to wait, and what happens to their words meanwhile.", c: "Find out who gets an answer, who has to wait, and what happens to the bytes meanwhile." },
    press: { e: "Press a caller: the first press calls, each one after that says a word. The buttons let them hang up.", c: "Press a client: the first press connects, each one after that sends bytes. The buttons close the connection." },
    watch: ({ mode }) => ({
      one: { e: "The line that leads to Kim. Does it change when somebody else wants to order?", c: "The line that leads to <code>thread</code>. Does it change when another client sends something?" },
      threads: { e: "The people on the right. How many does the cafe need, and how many of them have something to do?", c: "The threads on the right. How many are there, and how many of them have something to do?" },
      loop: { e: "The lights. When does one go on, and does Kim ever wait for a line that is dark?", c: "The sockets in the middle. When does one light up, and does the thread ever wait for a silent one?" },
    }[mode]),
    got: ({ mode }) => ({
      one: { e: "One person can only listen to one line. Waiting for a silent caller holds up all the others, although nobody is working. What they say is kept, but the breaks between their orders are lost.", c: "One thread can only wait in one <code>recv()</code>. So a silent client holds up all the others, although the program isn't working. Their bytes are kept, but as one stream: nothing marks where a message ends." },
      threads: { e: "With a helper for every call, a silent caller only holds up one helper. That's easy to organise, but the cafe needs as many helpers as there are calls, even if most callers say nothing.", c: "With a thread for each client, a waiting <code>recv()</code> only holds up its own thread. That's easy to write, but the server needs as many threads as clients, even if most of them are silent." },
      loop: { e: "One person can look after many lines, if a light shows where something has happened. Then nobody waits for a silent caller. But every order has to be quick, because there's still only one person.", c: "One thread can look after many sockets, because <code>select()</code> says which ones are ready. So no silent client holds up the others. But the work for each message has to be short: it's still one thread." },
    }[mode]),
    quiz: ({ mode }) => ({
      one: { q: { e: "A friend reads out two door codes, digit by digit. The tape keeps no pauses: 1 2 3 4 5. What do you know for sure?", c: "A client calls <code>send(b\"12\")</code> and then <code>send(b\"5\")</code>. What can the server rely on?" },
        opts: [{ e: "What both codes are", c: "The first recv(1024) returns b\"12\"" }, { e: "The digits and their order", c: "The order of the bytes: 1, 2, 5" }, { e: "How many digits each code has", c: "One recv(1024) returns all three bytes" }], a: 1,
        why: { e: "The order is kept, the border is lost: it could be 1 and 2345, or 1234 and 5. It helps to say first how long a code is, or to end each one with a word that isn't a digit.", c: "TCP keeps the order of the bytes, not the borders between sends. <code>recv()</code> may return <code>b\"12\"</code>, <code>b\"125\"</code> or only <code>b\"1\"</code>. A newline after each message, or its length in front, shows where it ends." } },
      threads: { q: { e: "A helper for every call: 1,000 people are on the phone, and about 10 of them speak at any moment. How many helpers does the cafe need?", c: "A server starts a thread for each client. 1,000 are connected, and about 10 of them send something at any moment. How many of these threads are there?" },
        opts: [{ e: "About 10, one for each person who speaks", c: "About 10, one for each client that sends" }, { e: "One, because they all call the same number", c: "One, because they all use the same port" }, { e: "1,000, one for each call", c: "1,000, one for each client" }], a: 2,
        why: { e: "A helper stays with a call, even while it's silent. So about 990 of them only wait. One person who watches lights could look after all these lines, as long as every order is quick.", c: "A thread belongs to its client, even while <code>recv()</code> waits. So about 990 threads take up memory and do nothing. An event loop can look after all these clients with one thread." } },
      loop: { q: { e: "Kim watches the lights of 100 lines. One caller wants to hear the whole menu, and that takes ten minutes. What about the other callers?", c: "An event loop with one thread serves 100 clients. The answer for one of them takes 2 seconds of calculating. What about the other 99?" },
        opts: [{ e: "Nobody is heard until Kim has finished", c: "Nobody gets an answer until it's done" }, { e: "No problem, the lights tell Kim who is next", c: "No problem, select() switches to them" }, { e: "Only the next caller has to wait", c: "Only the next client has to wait" }], a: 0,
        why: { e: "Lights save waiting, not work. While Kim reads out the menu, nobody looks at the lights. A long job like this should go to somebody else, so that Kim is free again.", c: "<code>select()</code> saves waiting, not work. While the only thread calculates, it can't call <code>select()</code> or <code>recv()</code>. Long calculations belong outside the loop, for example in another process." } },
    }[mode]),
    start: { mode: "one" }, restart: true,
    turn: { inp: { mode: "one", calls: "b" }, e: "Another day: Cho calls first and never says a word. Then Ana calls. What happens to Ana's words?", c: "This time Cho connects first and sends nothing. Then Ana connects and sends. What does recv() return?" },
    inputs: [{ k: "mode", n: { e: "How the cafe works", c: "Server" }, t: "pick", opts: [["one", { e: "One call at a time", c: "One thread" }], ["threads", { e: "A helper per call", c: "Thread per client" }], ["loop", { e: "Kim watches lights", c: "Event loop" }]] }],
    tries: [{ n: { e: "A helper for every call", c: "Thread per client" }, inp: { mode: "threads" } }, { n: { e: "Kim alone, with lights", c: "Event loop with select" }, inp: { mode: "loop" } }],
    random: r => ({ mode: ["one", "threads", "loop"][Math.floor(r() * 3)] }),
    hint: { e: "Press a caller in the picture: the first press calls, each one after that says a word. Change how the cafe works, and the same calls come again.", c: "Press a client in the picture: the first press connects, each one after that sends. A new server gets the same clients again." },
    code: ({ mode }) => SRC[mode],
    run({ mode: m, calls }, add) {
      const s = { conns: [], queue: [], on: null, lines: 0, heard: { ana: [], ben: [], cho: [] }, said: { ana: 0, ben: 0, cho: 0 }, log: [], asked: {}, sent: 0, msg: null, hot: null, up: 0 };
      add(ln(m, "socket.socket()", "server.bind"), s, "The cafe gets a phone with a number. Without a fixed number, nobody would know where to call.", `${code("socket")} makes the endpoint, ${code("bind")} gives it port 8000. Clients need a fixed port, because they have to know it before they connect.`);
      s.up = 1;
      add(ln(m, "server.listen()").concat(ln(m, m === "loop" ? "ready, _" : "server.accept()")), s, m === "loop" ? "Kim switches the phone on. Every line has a light that goes on when something happens there, and Kim waits for any of them." : "Kim switches the phone on, and calls can come in. Kim waits at the main number.", m === "loop" ? `${code("listen")} lets clients in. ${code("select")} waits for all sockets together. So far there is only one.` : `${code("listen")} lets clients in. ${code("accept")} waits until one is there, and this thread does nothing else.`);
      for (const k of CALLS(calls)) press(s, k, m, add);
      const [A, B] = s.conns.map(c => WHO[c.who].n), last = m === "one" ? [`${B} had to wait until ${A} hung up, although ${A} didn't say a word in all that time. Kim wasn't busy, Kim was only waiting.`, `${B} waited for ${A}'s ${code("close")}, not for work: the only thread was stuck in ${code("recv")}.`] : m === "threads" ? ["Nobody waited this time. The price: one helper for every call, and most of them listen to silence.", "Nobody waited. The price is a thread with its own memory for each client, and most of them only wait."] : ["Nobody waited, and Kim did it all alone. That works as long as each order is quick.", "Nobody waited, with a single thread. That works as long as the work for each message is short."];
      s.msg = null; s.hot = null; add(null, s, ...last);
      return s.log;
    },
    acts: s => {
      const on = k => { const c = cur(s, k); return c && !c.hung; }, L = Object.keys(WHO).map(k => ({ k, n: on(k) ? { e: `${WHO[k].n}: "${WHO[k].w[s.said[k] % 2]}"`, c: `${WHO[k].n}: ${WHO[k].w[s.said[k] % 2]}` } : { e: WHO[k].n + " calls", c: WHO[k].n + " connects" }, ic: on(k) ? "speak" : "phone", more: true }));
      if (on("ana")) L.push({ k: "ana2", n: { e: "Ana: tea, cake", c: "Ana: 2 sends" }, ic: "quick", more: true });
      return L.concat(Object.keys(WHO).filter(on).map(k => ({ k: "x" + k, n: { e: WHO[k].n + " hangs up", c: WHO[k].n + " closes" }, ic: "close" })));
    },
    act(s, k, put, { mode }, o) {
      let pre = o && o.skipped;   // pressed while something was still playing
      press(s, k, mode, (l, st, e, c, q) => { put(l, st, (pre ? "The calls before this were finished first. " : "") + e, (pre ? "The steps before this were finished first. " : "") + c, q); pre = false; });
    },
    tap: k => ({ act: k }),
    draw(s, { inp, code: C }) {
      const m = inp.mode, crew = m === "threads", lamps = m === "loop", at = s.on ? get(s, s.on) : null, look = p => ({ box: true, pw: 42, pic: C ? undefined : p });
      const hold = s.queue.map(i => WHO[get(s, i).who].n).join(", "), off = s.up ? "" : "still switched off";
      // "in": the corner where a call on hold turns towards the main number. "stop": where its words come to rest, just before that corner
      const N = [{ k: "main", x: 186, y: 27, ...look(lamps ? "bulb" : "phone"), lab: crew ? "" : "right", v: C ? "server" : "Main number", sub: C ? hold ? "backlog: " + hold : s.up ? "port 8000" : "bound, no calls yet" : hold && !crew ? "on hold: " + hold : off, cls: hold ? lamps ? "on" : "wait" : "" }, { k: "in", x: 92, y: 27, v: "", hide: true }, { k: "stop", x: 92, y: 43, v: "", hide: true }], E = hold ? [{ a: "in", b: "main", cls: "wait" }] : [];
      const kim = { k: "kim", x: 308, y: crew ? 27 : 178, ...look("counter"), v: C ? "thread" : "Kim" }; N.push(kim);
      kim.cls = s.hot && get(s, s.hot).line && !get(s, s.hot).buf ? "on" : "";
      kim.sub = !s.up ? "" : m === "one" ? (at ? `${C ? "recv:" : "listens to"} ${WHO[at.who].n}` : C ? "in accept()" : "waits for calls") : lamps ? (C ? "in select()" : "watches lights") : C ? "in accept()" : "";
      if (s.up && !at) { if (C && !crew) { N.push({ k: "up", x: 308, y: 27, v: "", hide: true }); E.push({ a: "kim", b: "up", cls: "seen" }, { a: "up", b: "main", cls: "seen" }); } else E.push({ a: "kim", b: "main", cls: "seen" }); }
      for (const [k, p] of Object.entries(WHO)) {
        // what is on the tape, and hasn't been heard yet: below the caller while the call is on hold, then below the line
        const c = cur(s, k), wait = c && !c.line, tape = !c || !c.n ? "" : C ? `${c.buf.length} unread bytes` : wait || c.n > 1 || !s.msg ? `${c.n} word${c.n > 1 ? "s" : ""} on tape` : "";
        N.push({ k, x: 50, y: p.y, r: 21, ...look(p.pic), box: false, v: p.n, sub: wait ? tape : "", tap: k, lbl: !c ? `${p.n}: ${C ? "connect" : "call the cafe"}` : `${p.n}: ${C ? "send" : "say"} ${p.w[s.said[k] % 2]}`, cls: wait ? "wait" : c ? "seen" : "" });
        if (wait) { N.push({ k: "p" + k, x: 92, y: p.y, v: "", hide: true }); E.push({ a: k, b: "p" + k, cls: "wait" }, { a: "p" + k, b: "in", cls: "wait" }); }
        if (c && c.line) {
          N.push({ k: "l" + c.id, x: 186, y: p.y, ...look(lamps ? "bulb" : "call"), v: (C ? "conn " : "Line ") + c.line, cls: (lamps ? c.buf || c.hung : s.hot === c.id) ? "on" : "seen", sub: tape });
          E.push({ a: k, b: "l" + c.id, cls: s.msg && s.msg.who === k ? "on" : "" });
          if (crew) { N.push({ k: "h" + c.id, x: 308, y: p.y, ...look("person"), v: (C ? "thread " : "Helper ") + c.line, cls: s.hot === c.id && !c.buf ? "on" : "" }); E.push({ a: "h" + c.id, b: "l" + c.id, cls: "seen" }); }
          else if (lamps || s.on === c.id) E.push({ a: "kim", b: "l" + c.id, cls: "seen" });
        }
      }
      const M = s.msg && cur(s, s.msg.who), way = M && (M.line ? { a: s.msg.who, b: "l" + M.id, stop: .55 } : { a: "p" + s.msg.who, b: "stop" });
      return [
        { t: "graph", h: C ? 304 : 316, mw: 500, alt: C ? "Clients, sockets and threads" : "Callers, phone lines and the people in the cafe", nodes: N, edges: E, msgs: way ? [{ k: s.msg.k, ...way, v: s.msg.v[C ? 1 : 0], cls: s.msg.cls }] : [] },
        { t: "table", more: true, cols: C ? ["client", "unread bytes", "returned by recv()"] : ["Caller", "On the tape", "Written down"], rows: Object.entries(WHO).map(([k, p]) => { const c = cur(s, k), h = s.heard[k], q = v => C ? `b"${v}"` : v; return { k, cells: [p.n, c && c.buf ? q(c.buf) : "", (h.length > 2 ? "... " : "") + h.slice(-2).map(q).join(", ")], cls: c && s.hot === c.id ? "seen" : "" }; }) },
      ];
    },
    goals: [
      { n: { e: "One call at a time: let two callers wait on hold, both with an order on the tape", c: "One thread: two clients in the backlog, both with unread bytes" }, ok: x => x.inp.mode === "one" && x.s.queue.length > 1 && x.s.queue.every(i => get(x.s, i).buf), by: { acts: ["cho", "cho", "ana", "ana"] },
        hint: { e: "Kim is still listening to Ben. What happens to everyone who calls now?", c: "The thread is still in recv() for Ben. What happens to everyone who connects now?" }, how: { e: "Ben is still on the line, so Kim listens to nobody else. Cho and Ana call and say one word each. Both calls wait, and the words are on their tapes.", c: "Ben's connection is still open, so the thread waits there. Cho and Ana connect and send. Both stay in the backlog, with their bytes in the buffer." } },
      { n: { e: "Without helpers: all three on a line at once, and each of them heard", c: "Only one thread: three open connections, and bytes read from each" }, ok: x => x.inp.mode !== "threads" && x.s.conns.filter(c => !c.closed && c.line && c.heard).length === 3, by: { inp: { mode: "loop" }, acts: ["ana", "ana", "cho", "cho"] },
        hint: { e: "How could Kim know which line has something new? Look at \"How the cafe works\".", c: "Who could tell one thread which socket has bytes? Look at \"Server\"." }, how: { e: "Kim watches lights. Ana and Cho call as well and say one word each. A light shows who has spoken, so Kim never waits at a silent line.", c: "It uses the event loop. Ana and Cho connect and send. select() says which sockets are ready, so the one thread never waits for a silent client." } },
      { n: { e: "A helper for each call, and still two orders become one word", c: "Thread per client, and still one recv() returns two sends" }, ok: x => x.inp.mode === "threads" && x.s.heard.ana.includes("teacake"), by: { inp: { mode: "threads" }, acts: ["ana", "ana2"] },
        hint: { e: "Two words become one if nobody listens in between. Let Ana call again, and look at her buttons.", c: "Two sends become one if nobody reads in between. Let Ana connect again, and look at her buttons." }, how: { e: "Ana calls again and says \"tea\" and \"cake\" before her helper listens. The tape keeps no pause between the words, so the helper hears \"teacake\".", c: "Ana connects again and sends twice before her thread reads. TCP doesn't mark where a send ends, so one recv() returns b\"teacake\"." } },
    ],
    think: ["When something is slow, ask: <b>is it working, or only waiting?</b> You can wait for many things at once, but work on only one.", "Keep the door apart from the talk: one place that only lets people in, and one place for each of them.", "Whenever data comes as a stream, ask <b>how the reader knows where a message ends</b>. If nobody agreed on that, it's a bug waiting to happen."],
    life: ["Web servers do this: they listen on a port and get a new socket for each TCP connection.", "nginx and Node.js use event loops, so a few threads look after thousands of connections.", "WebSockets, used for chats and live scores, usually run on top of a normal TCP socket."],
    map: [["The main number", "The listening socket: <code>bind</code>, <code>listen</code>"], ["Calling", "<code>connect</code>"], ["Picking up and moving to a line", "<code>accept</code>, which returns a new socket"], ["Callers on hold", "The backlog"], ["The tape of a line", "The receive buffer"], ["A helper for each call", "One thread for each client"], ["Watching the lights", "<code>select</code> or <code>epoll</code>"], ["The dead line", "<code>recv</code> returns <code>b\"\"</code>"]],
    limit: "Here every word arrives whole and at once. A real network may also cut one message into pieces, even when the server is quick, so every program has to mark where messages end. Big servers use something like epoll (on Linux) instead of select, because select gets slow with thousands of sockets.",
    // a pretend network: when every thread waits, the next thing a client does happens
    pre: R`import sys, threading
WORDS = {"ana": ["tea", "cake"], "ben": ["butter", "milk"], "cho": ["corn", "bread"]}
class Over(BaseException): pass
class Net:
    def __init__(self, keys):
        self.keys, self.cur, self.said, self.log, self.backlog = keys, {}, {}, [], []
        self.tasks, self.over = [[threading.Event(), None]], False
        self.now = self.tasks[0]
    def press(self, k):
        two, bye = k == "ana2", k[0] == "x"
        who = k[1:] if bye else "ana" if two else k
        c = self.cur.get(who)
        if c is None or c.closed:
            if not (two or bye): self.cur[who] = c = Conn(who); self.backlog.append(c)
        elif c.hung: pass
        elif bye: c.hung = True
        elif c.n + two < 4:
            i = self.said.get(who, 0)
            if two: c.buf += "teacake"; c.n += 2
            else: c.buf += WORDS[who][i % 2]; c.n += 1; self.said[who] = i + 1
    def switch(self, t):
        me = self.now
        if t is me: return
        self.now = t; me[0].clear(); t[0].set()
        if me in self.tasks: me[0].wait()
        if self.over: raise Over
    def wait(self, ready):
        self.now[1] = ready
        while True:
            t = next((t for t in self.tasks if t[1]()), None)
            if t: self.switch(t); return
            if not self.keys:
                self.over = True
                for t in self.tasks[1:]: t[0].set()
                if self.now is not self.tasks[0]: self.tasks[0][0].set()
                raise Over
            self.press(self.keys.pop(0))
class Conn:
    def __init__(self, who): self.who, self.buf, self.n, self.hung, self.closed = who, "", 0, False, False
    def ready(self): return bool(self.buf or self.hung)
    def take(self):
        net.wait(self.ready); w, self.buf, self.n = self.buf, "", 0
        net.log.append([self.who, w]); return w.encode()
    def sendall(self, data): pass
    def close(self): self.closed = True
class Server:
    def bind(self, a): self.a = a
    def listen(self): pass
    def ready(self): return bool(net.backlog)
    def take(self): net.wait(self.ready); return net.backlog.pop(0), None
def choose(socks): net.wait(lambda: any(s.ready() for s in socks)); return [s for s in socks if s.ready()], [], []
class socket: socket = Server
class Thread:
    def __init__(self, target, args): self.f, self.args = target, args
    def start(self):
        me, trace = [threading.Event(), lambda: True], sys.gettrace(); net.tasks.append(me)
        def go():
            me[0].wait()
            if net.over: return
            sys.settrace(trace)
            try: self.f(*self.args)
            except Over: return
            finally: sys.settrace(None)
            net.tasks.remove(me)
            try: net.wait(lambda: False)
            except Over: pass
        threading.Thread(target=go, daemon=True).start()
# as if part of the program, so that the line that made the call is reported again when the call comes back
exec(compile("\n" * 900 + """def recv(self, n): return self.take()
def accept(self): return self.take()
def select(r, w, x): return choose(r)""", "<shown>", "exec"), globals())
Conn.recv, Server.accept = recv, accept
def play(serve, start, keys):
    global net
    net = Net(keys)
    try: serve(start(8000))
    except Over: pass
    return net.log`,
    py: ({ calls }, acts) => `play(serve, start, ${JSON.stringify([...CALLS(calls), ...acts])})`,
    out: R => R.steps[R.steps.length - 1].s.log,
  });
})();
}
// ==== net.nat ====
// NAT: a camp with one postal address. The office rewrites the sender on every letter out and looks the box up for every letter in.
(() => {
  const PEOPLE = {
    ana: { n: ["Ana", "laptop"], at: ["Hut 1", "192.168.1.20:51000"], sub: ["Hut 1", "…1.20:51000"], to: "gran", row: 0, pic: "woman" },
    ben: { n: ["Ben", "phone"], at: ["Hut 2", "192.168.1.31:51000"], sub: ["Hut 2", "…1.31:51000"], to: "gran", row: 1, pic: "man" },
    cho: { n: ["Cho", "console"], at: ["Hut 3", "192.168.1.42:51000"], sub: ["Hut 3", "…1.42:51000"], to: "club", row: 2, pic: "person" },
  };
  const OUT = {
    gran: { n: ["Gran", "web"], at: ["Gran", "198.51.100.5:443"], the: ["Gran", "the web server"], row: 0, pic: "oldwoman" },
    club: { n: ["Chess club", "game"], at: ["Chess club", "198.51.100.77:443"], the: ["the chess club", "the game server"], row: 1, pic: "knight" },
    odd: { n: ["Stranger", "stranger"], at: ["Stranger", "192.0.2.66:9000"], the: ["a stranger", "a stranger"], row: 2, pic: "walker" },
  };
  const BASE = 40000, FIX = 8080, TICK = 60, code = t => `<code>${t}</code>`, big = t => t[0].toUpperCase() + t.slice(1), days = n => n + (n === 1 ? " day" : " days");
  const box = p => p === FIX ? "Box 80" : "Box " + (p - BASE + 1), pub = p => "203.0.113.7:" + p, camp = p => "Pine Camp, " + box(p);
  const own = P => [P.at[0], ":" + P.at[1].split(":")[1]];   // the label on a letter between a hut and the office
  const SRC = R`PUBLIC_IP = "203.0.113.7"
table = {}      # (device, server): public port
used = {}       # the same key: when it was last used
forwards = {}   # rules made by hand, port: device
free_port = count(40000)

def outbound(device, server, now):
    key = (device, server)
    if key not in table:
        table[key] = next(free_port)
    used[key] = now
    return PUBLIC_IP, table[key]  # new sender

def inbound(sender, port, now):
    for (device, server), public in table.items():
        if public == port and server == sender:
            used[device, server] = now
            return device
    return forwards.get(port)  # None: drop

def expire(now):
    for key in list(table):
        if now - used[key] >= TIMEOUT:
            del table[key]`;
  const ln = (...L) => L.map(t => SRC.split("\n").findIndex(l => l.includes(t)) + 1);
  const once = (s, k, q) => s.asked[k] ? null : (s.asked[k] = 1, q);
  const clear = s => Object.assign(s, { msg: null, env: null, on: null, hot: null, end: null });
  const move = (s, a, b, v, cls, stop) => { s.msg = { k: ++s.sent, a, b, v, cls, stop }; };

  function send(s, who, add) {
    const P = PEOPLE[who], o = P.to, W = P.n[0], T = OUT[o], old = s.table.find(r => r.who === who);
    clear(s); s.on = who; s.env = { from: P.at, to: T.at }; move(s, who, "nat", own(P));
    add(ln("key = (device"), s, s.asked.first ? `${W} writes to ${T.the[0]}. The sender on it is ${P.at[0]}, which means nothing outside the camp, so the office can't send it on like this.` : `${W} writes to ${T.the[0]}. The letter goes to the camp office, and the sender on it is ${P.at[0]}. The post outside couldn't find that: thousands of camps have a ${P.at[0]}.`, s.asked.first ? `The ${P.n[1]} sends a packet to ${code(T.at[1])}. Every device may use port 51000 on its own address, so that number alone can't tell them apart.` : `The ${P.n[1]} sends a packet to ${code(T.at[1])}. Its own address is private: millions of homes use the same ones, so no reply could find it.`);
    s.asked.first = 1;
    const other = s.table.find(r => r.to === o && r.who !== who), port = old ? old.port : s.next;
    const q = !old && !s.table.length ? once(s, "sender", { q: { e: `The office sends the letter on. Which sender will ${T.the[0]} see on it?`, c: "The router sends the packet on. Which source address will the server see?" }, opts: [{ e: P.at[0], c: P.at[1] }, { e: "No sender at all", c: "No source address" }, { e: camp(port), c: pub(port) }], a: 2, why: { e: "The office crosses out the hut and writes the camp's address with a box number. An answer can find that.", c: "The router replaces the private source with its public address and a port it has picked. A reply can reach that." } })
      : !old && other ? once(s, "same", { q: { e: `${PEOPLE[other.who].n[0]} already has ${box(other.port)} for letters to ${T.the[0]}. Which sender goes on ${W}'s letter?`, c: `The ${PEOPLE[other.who].n[1]} already uses port ${other.port} to this server. Which source does the ${P.n[1]} get?` }, opts: [{ e: camp(other.port) + " too", c: pub(other.port) + " too" }, { e: `Pine Camp, ${W}`, c: "203.0.113.7:51000, its own port" }, { e: camp(port), c: pub(port) }], a: 2, why: { e: "With the same box for both, the office couldn't tell whose answer it is. So everyone gets their own box.", c: "The public port is the only thing that tells two devices apart when the replies come back. So each entry gets its own." } })
      : old ? once(s, "again", { q: { e: `${W} has written to ${T.the[0]} before. What does the office do now?`, c: `The ${P.n[1]} has already sent to this server. What happens in the table?` }, opts: [{ e: "Gives a new box", c: "A new entry with a new port" }, { e: `Uses ${box(port)} again`, c: `The entry with port ${port} is used again` }], a: 1, why: { e: "The same two people keep the same box, and its time starts again.", c: "The key is already in the table. Only its last-used time changes." } }) : null;
    if (old) old.last = s.now; else { s.table.push({ who, to: o, port, last: s.now }); s.next++; }
    s.env = { from: [camp(port), pub(port)], to: T.at, hot: "from" }; s.on = "nat"; s.hot = port; s.mail[o].push({ port, done: false }); s.log.push(["out", port]); move(s, "nat", o, [box(port), ":" + port], "ok");
    add(old ? ln("used[key] = now", "return PUBLIC_IP") : ln("table[key] = next", "used[key] = now", "return PUBLIC_IP"), s, old ? `${W} already has ${box(port)}, so the office uses it again. Its time starts from the beginning: ${days(s.keep)}.` : other ? `${box(port)} goes on the envelope and into the book. From outside, both letters come from the same camp. Only the box number keeps the answers apart.` : `The office writes the camp's address and ${box(port)} on it, and notes in its book: ${box(port)} is ${W}, for answers from ${T.the[0]}.`,
      old ? `The key is known, so port ${code(port)} is used again. Every packet starts the timeout again: ${code(`used = ${s.now * TICK}`)}.` : other ? `Same server, but another device, so it's a new key with a new port: ${code(pub(port))}. The server sees one address with two ports.` : `New key, new port: the source becomes ${code(pub(port))}. The table remembers who that is, because the packet itself no longer says so.`, q);
  }
  function answer(s, o, add) {
    const T = OUT[o], L = s.mail[o]; clear(s);
    if (o !== "odd" && !L.length) return add(null, s, `${big(T.the[0])} has had no letter from the camp yet, so there's no address to answer to. Press someone in the camp first.`, `${big(T.the[1])} has seen no packet yet, so it knows no address to reply to. Press a device first.`);
    const m = L.find(x => !x.done) || L[L.length - 1];
    const port = o === "odd" ? (s.fixed ? FIX : s.table.length ? s.table[0].port : BASE) : m.port;
    if (m) m.done = true;
    const row = s.table.find(r => r.port === port), hit = row && row.to === o ? row.who : port === FIX && s.fixed ? "cho" : null;
    s.on = o; s.env = { from: T.at, to: [camp(port), pub(port)] }; move(s, o, "nat", [box(port), ":" + port]);
    add(ln("in table.items()"), s, o === "odd" ? `Someone nobody has written to sends a letter to ${camp(port)}. ${s.fixed ? "That box number hangs on the notice board, for everyone to read." : "Box numbers are easy to guess."}` : `${big(T.the[0])} answers. On the envelope is the only address ${T.the[0]} has seen: ${camp(port)}. The office looks into its book.`,
      o === "odd" ? `An uninvited packet for port ${code(port)}. ${s.fixed ? "That port was opened by hand." : "Anyone can try port numbers."} The router goes through its table.` : `${big(T.the[1])} replies to the source address it saw: ${code(pub(port))}. The router looks for that port in its table.`);
    let q = null;
    if (o === "odd" && !s.fixed && row) q = once(s, "stranger", { q: { e: `${box(port)} is in the book, and it belongs to ${PEOPLE[row.who].n[0]}. What does the office do with the stranger's letter?`, c: `Port ${port} is in the table, and it belongs to the ${PEOPLE[row.who].n[1]}. What happens to the stranger's packet?` }, opts: [{ e: `Takes it to ${PEOPLE[row.who].at[0]}`, c: `It goes to the ${PEOPLE[row.who].n[1]}` }, { e: "Throws it away", c: "It is dropped" }, { e: "Sends it to everyone", c: "It goes to every device" }], a: 1, why: { e: `The book says: ${box(port)} is for answers from ${OUT[row.to].the[0]}. This letter is from someone else.`, c: `The entry only matches replies from ${OUT[row.to].the[1]}. This sender is another one, so nothing matches.` } });
    else if (o !== "odd" && !hit) q = once(s, "late", { q: { e: `The answer is for ${box(port)}, but that page of the book is gone. Where does the letter go?`, c: `The reply is for port ${port}, but that entry has expired. Where does it go?` }, opts: [{ e: "To the hut that had the box last", c: "To the device that had it last" }, { e: `Back to ${T.the[0]}`, c: `Back to ${T.the[1]}` }, { e: "Into the bin", c: "Nowhere: it is dropped" }], a: 2, why: { e: "Without the note, nobody in the office knows whose box it was. Not even a real answer gets through.", c: "Without the entry, the router can't tell which device it was. Neither side is told, which is why idle connections die silently." } });
    else if (hit && o !== "odd" && s.table.length > 1) q = once(s, "who", { q: { e: `The envelope says ${box(port)}. Who gets the letter?`, c: `The reply is for port ${port}. Which device gets it?` }, opts: Object.values(PEOPLE).map(p => ({ e: p.n[0], c: "The " + p.n[1] })), a: Object.keys(PEOPLE).indexOf(hit), why: { e: `The book says so: ${box(port)} was given out for a letter from ${PEOPLE[hit].n[0]}. ${big(T.the[0])} can't know the hut.`, c: `The table maps ${port} back to ${PEOPLE[hit].at[1]}. The server never saw that address.` } });
    s.log.push(["in", hit]); s.hot = hit ? port : null; s.on = "nat"; s.last = { o, port, hit };
    if (hit) {
      const P = PEOPLE[hit], rule = port === FIX;
      if (row) row.last = s.now;
      s.env = { from: T.at, to: rule ? [P.at[0], "192.168.1.42:51000"] : P.at, hot: "to" }; s.end = hit; move(s, "nat", hit, own(P), "ok");
      return add(rule ? ln("forwards.get") : ln("if public ==", "used[device, server]", "return device"), s, rule ? `The notice board says: everything for Box 80 goes to Cho. So even a stranger's letter gets in. That's good for a chess club, and a risk too.` : `The office finds ${box(port)}, writes ${P.at[0]} on the envelope and takes it there. ${P.n[0]} never notices that the address was changed twice.`,
        rule ? `No entry matches, but ${code(`forwards[${FIX}]`)} exists: <b>port forwarding</b>. The packet goes to the console, whoever sent it.` : `Port and sender both match, so the destination is changed back to ${code(P.at[1])}. The ${P.n[1]} never notices any of it.`, q);
    }
    s.env = null; s.end = "lost"; move(s, o, "nat", [box(port), ":" + port], "bad");
    add(ln("forwards.get"), s, o === "odd" ? row ? `${box(port)} is only for answers from ${OUT[row.to].the[0]}, so the letter is thrown away. Nobody in the camp ever hears of it.` : `There is no ${box(port)} in the book, so nobody can say whose letter this is. It is thrown away.` : `The office wiped that page, because nobody used ${box(port)} for ${days(s.keep)}. So the letter is thrown away, and ${T.the[0]} never hears why.`,
      o === "odd" ? row ? `Port ${code(port)} exists, but its entry is for another sender. No rule either, so ${code("forwards.get")} returns None: dropped.` : `No entry and no rule for port ${code(port)}, so ${code("forwards.get")} returns None: dropped.` : `The entry was idle for ${s.keep * TICK} s or more and is gone. A true reply gets the same treatment as an uninvited packet: None, dropped.`, q);
  }

  PLAY({
    id: "net.nat",
    name: { e: "One address for a whole camp: who gets the letter?", c: "A NAT table with ports and timeouts" },
    aim: { e: "See how many devices share one address, and why answers get in but strangers don't.", c: "See how a router rewrites addresses and ports, and what its table lets in again." },
    link: { e: "The camp is your home, the office is the router. A hut is a private address, Pine Camp is the public one. The box number is the port, and the book is the router's table.", c: "Out: the router puts its own address and a port on the packet and notes both. In: port and sender must match a note, otherwise the packet is dropped." },
    story: { e: "Three friends at Pine Camp share one postal address. The office changes the sender on each letter they write, and keeps a book.", c: "Three devices share the public address <code>203.0.113.7</code>. The router changes the source of each outgoing packet and keeps a <code>table</code>." },
    task: { e: "Find out what the office does with each letter, and how an answer finds the right hut.", c: "Find out what the router does with each packet, and how a reply finds the right device." },
    press: { e: "Press anyone to make them write: the friends in the camp on the left, or the others outside on the right.", c: "Press a device on the left, or a machine outside on the right: each of them sends a packet." },
    watch: { e: "The address on the moving letter. What does it say before the office, and what after it?", c: "The label on the moving packet. What does it say before the router, and what after it?" },
    got: { e: "Many can share one address if somebody changes the sender and notes who got which box number. An answer finds its way in through this note. A letter that matches no note is thrown away.", c: "Many devices can share one public address: the router puts it and a port on each outgoing packet, and notes the port in its <code>table</code>. What comes in and matches no entry and no rule is dropped." },
    quiz: { q: { e: "One of the three friends sends the chess club a rude letter. From now on, the club throws away all letters from Pine Camp. Who has a problem now?", c: "Three devices share the public address 203.0.113.7. A website blocks this address, because one of them sent too much. Who is locked out?" },
      opts: [{ e: "Only the one who wrote it", c: "Only the device that sent too much" }, { e: "Nobody, because the next letter gets a new box", c: "None of them, because the port changes" }, { e: "All three friends", c: "All three devices" }], a: 2,
      why: { e: "From outside, every letter comes from Pine Camp. So the club hits everyone who shares this address. A new box number changes nothing: the camp stays the same.", c: "The website sees one address for all of them, so the block hits everybody behind it. A new port changes nothing. In a mobile network, one address can stand for very many people." } },
    start: { keep: 2 },
    turn: { inp: { keep: 2, mail: "b" }, e: "All three write today, and the chess club answers first. Which hut does the answer belong to?", c: "All three devices send, and the game server replies first. Which device does the reply belong to?" },
    inputs: [{ k: "keep", n: { e: "A box is wiped if unused for", c: "TIMEOUT" }, t: "range", min: 1, max: 4, fmt: (v, c) => c ? v * TICK + " s" : days(v) }],
    tries: [
      { n: { e: "Boxes wiped after 1 day", c: "TIMEOUT = 60" }, inp: { keep: 1 } },
      { n: { e: "Boxes kept for 4 days", c: "TIMEOUT = 240" }, inp: { keep: 4 } },
    ],
    random: r => ({ keep: 1 + Math.floor(r() * 4) }),
    hint: { e: "Press a person: those in the camp write a new letter, Gran and the chess club answer the ones they got.", c: "Press a device to send a packet out. Press a server to make it reply to a packet it got." },
    code: SRC,
    run({ keep, mail }, add) {
      const s = { now: 0, keep, table: [], next: BASE, mail: { gran: [], club: [], odd: [] }, fixed: false, log: [], sent: 0, asked: {}, last: null, msg: null, env: null, on: null, hot: null, end: null };
      add(null, s, "The camp has three huts but only one address: Pine Camp. The office stands between the huts and the world, and its book is still empty.", `The router has a private side and one public address. ${code("table")} is empty: nobody has sent anything yet.`);
      if (mail === "b") { send(s, "ana", add); send(s, "cho", add); send(s, "ben", add); answer(s, "club", add); }   // the second example
      else { send(s, "ana", add); send(s, "ben", add); s.mail.gran.reverse(); answer(s, "gran", add); }
      answer(s, "odd", add);
      return s.log;
    },
    acts: s => [
      { k: "ana", n: { e: "Ana writes", c: "Laptop sends" }, ic: "write", more: true },
      { k: "gran", n: { e: "Gran answers", c: "Web replies" }, ic: "reply", more: true },
      { k: "odd", n: { e: "Stranger writes", c: "Stranger sends" }, ic: "speak", more: true },
      { k: "day", n: { e: "1 day passes", c: "Wait 60 s" }, ic: "clock" },
      { k: "fix", n: s.fixed ? { e: "Close Box 80", c: "Close 8080" } : { e: "Box 80 for Cho", c: "Forward 8080" }, ic: s.fixed ? "lock" : "pin", more: true },
    ],
    act(s, k, put, inp, o) {
      let pre = o && o.skipped;   // pressed while something was still playing
      const add = (l, st, e, c, q) => { put(l, st, (pre ? "The letters before this were finished first. " : "") + e, (pre ? "The packets before this were handled first. " : "") + c, q); pre = false; };
      if (PEOPLE[k]) return send(s, k, add);
      if (OUT[k]) return answer(s, k, add);
      clear(s);
      if (k === "fix") {
        s.fixed = !s.fixed; s.hot = s.fixed ? FIX : null;
        return add(null, s, s.fixed ? "Cho wants to play chess by post with anyone. So the office puts up a notice that never runs out: letters for Box 80 go to Cho, whoever wrote them." : "The notice comes down. From now on only answers get in again.", s.fixed ? `A rule made by hand: ${code(`forwards[${FIX}]`)} is the console. It never expires and doesn't check the sender. That's how people reach a server at home.` : `${code(`forwards[${FIX}]`)} is deleted. Only replies that match an entry get in.`);
      }
      s.now++;
      const gone = s.table.filter(r => s.now - r.last >= s.keep); s.table = s.table.filter(r => !gone.includes(r));
      const names = gone.map(r => box(r.port)).join(", ").replace(/, (?=[^,]*$)/, " or ");
      add(gone.length ? ln("for key in list", "if now - used", "del table") : s.table.length ? ln("for key in list", "if now - used") : ln("for key in list"), s, gone.length ? `A day passes. Nobody used ${names} for ${days(s.keep)}, so the office wipes ${gone.length > 1 ? "them" : "it"}. A late answer would find nothing.` : s.table.length ? "A day passes. Every box in the book was used recently enough, so all of them stay." : "A day passes. There was no box in the book that could run out.",
        gone.length ? `${code(`now = ${s.now * TICK}`)}. Idle for ${s.keep * TICK} s or more: port${gone.length > 1 ? "s" : ""} ${gone.map(r => code(r.port)).join(", ")}. ${gone.length > 1 ? "The entries are" : "The entry is"} deleted, and no device is told.` : s.table.length ? `${code(`now = ${s.now * TICK}`)}. No entry has been idle for ${s.keep * TICK} s, so nothing is deleted.` : `${code(`now = ${s.now * TICK}`)}. The table is empty already.`);
    },
    tap: k => ({ act: k }),
    draw(s, { code: C }) {
      const c = C ? 1 : 0, Y = row => C ? 28 + 62 * row : 30 + 70 * row, look = p => ({ box: true, pw: 40, pic: C ? undefined : p }), N = [{ k: "nat", x: 172, y: Y(1), ...look("tent"), v: C ? "router" : "Office", sub: C ? "203.0.113.7" : "Pine Camp", cls: s.on === "nat" ? "on" : "" }];
      for (const [k, p] of Object.entries(PEOPLE)) N.push({ k, x: 44, y: Y(p.row), ...look(p.pic), v: C ? p.n[1] : p.n[0] + ", " + p.sub[0], sub: C ? p.sub[1] : "", tap: k, lbl: C ? `Send a packet from the ${p.n[1]}` : `${p.n[0]} writes to ${OUT[p.to].the[0]}`, cls: s.end === k ? "ok" : s.on === k ? "on" : "" });
      for (const [k, p] of Object.entries(OUT)) N.push({ k, x: 312, y: Y(p.row), ...look(p.pic), bw: 72, v: p.n[c], sub: C ? ["…100.5:443", "…100.77:443", "…2.66:9000"][Object.keys(OUT).indexOf(k)] : "", tap: k, lbl: C ? `Send a packet from ${p.the[1]}` : `Letter from ${p.the[0]}`, cls: s.on === k ? "on" : "" });
      const E = s.env, m = s.msg, left = r => s.keep - (s.now - r.last);
      return [
        { t: "graph", h: C ? 190 : 209, mw: 500, alt: C ? "Private devices, the router and the outside" : "The camp, its office and the world outside", nodes: N, edges: [...Object.keys(PEOPLE), ...Object.keys(OUT)].map(k => ({ a: k, b: "nat", cls: m && (m.a === k || m.b === k) ? (m.cls === "bad" ? "bad" : "on") : "" })), msgs: m ? [{ k: m.k, a: m.a, b: m.b, v: m.v[c], cls: m.cls, stop: m.b === "nat" ? .6 : .4 }] : [] },
        { t: "vars", more: true, cap: C ? "Packet header" : "On the envelope", items: E ? [[C ? "source" : "From", E.from[c], E.hot === "from" ? "on" : ""], [C ? "destination" : "To", E.to[c], E.hot === "to" ? "on" : ""]] : [[C ? "packet" : "Letter", s.end === "lost" ? (C ? "dropped" : "in the bin") : "none right now"]] },
        { t: "table", cap: C ? `table, now = ${s.now * TICK}` : `The office's book, day ${s.now + 1}`, cols: C ? ["port", "device", "only from", "left"] : ["Box", "Goes to", "Only from", "Time left"],
          rows: s.table.map(r => ({ k: r.port, cells: [C ? r.port : box(r.port), PEOPLE[r.who].n[c], OUT[r.to].n[c], C ? left(r) * TICK + " s" : days(left(r))], cls: r.port === s.hot ? "on" : "" })).concat(s.fixed ? [{ k: FIX, cells: [C ? FIX : "Box 80", PEOPLE.cho.n[c], "anyone", C ? "fixed" : "for good"], cls: s.hot === FIX ? "on" : "seen" }] : []), empty: C ? "no entries" : "the book is empty" },
      ];
    },
    goals: [
      { n: { e: "Make a true answer from Gran end up in the bin", c: "Get a genuine reply from the web server dropped" }, ok: x => !!x.s.last && x.s.last.o === "gran" && !x.s.last.hit, by: { acts: ["day", "day", "gran"] },
        hint: { e: "A box only works while it's in the book. What makes the office wipe it?", c: "A reply only gets in while its entry is in the table. What deletes an entry?" }, how: { e: "Two days pass, and nobody uses the boxes, so the office wipes them. Then Gran answers. The letter is a true answer, but no note says whose it is.", c: "It waits 120 s without a packet, so both entries expire. Then the web server replies. The reply is genuine, but its port is in no entry any more." } },
      { n: { e: "Let the stranger's letter reach someone in the camp", c: "Let the stranger's packet reach a device" }, ok: x => !!x.s.last && x.s.last.o === "odd" && !!x.s.last.hit, by: { acts: ["fix", "odd"] },
        hint: { e: "A stranger can only get in through a box that is open to everyone. Is there a button for one?", c: "A stranger only gets in through a port that somebody opened by hand. Is there a button for that?" }, how: { e: "Box 80 is opened for Cho by hand. For this box it doesn't matter who writes, so the stranger's letter is taken to Cho as well.", c: "It adds a rule: port 8080 goes to the console. A rule doesn't check the sender, so the stranger's packet gets in too. That's port forwarding." } },
      { n: { e: "Boxes wiped after 2 days: keep Box 1 in the book until day 5, then let Ana get an answer to it", c: "TIMEOUT 120: keep port 40000 alive until now = 240, then get a reply to the laptop through it" }, ok: x => x.inp.keep === 2 && x.s.now >= 4 && !!x.s.last && x.s.last.hit === "ana" && x.s.last.port === BASE && x.s.end === "ana", by: { acts: ["day", "ana", "day", "ana", "day", "ana", "day", "gran"] },
        hint: { e: "A box is wiped after 2 days without a letter. Who can write in time, so that it stays?", c: "An entry expires after 120 s without a packet. Which device can send in time?" }, how: { e: "Ana writes again after each day that passes. Every letter starts the time of Box 1 again, so it's still in the book when Gran answers on day 5.", c: "The laptop sends after every 60 s. Each packet sets used to now, so port 40000 never expires, and the reply at 240 s still finds it." } },
    ],
    think: ["When many share one address, ask: <b>what tells their answers apart?</b> Here it's a number that someone has to write down.", "Every note takes space, so notes get wiped. Ask <b>what happens to a late answer</b>, and send a small sign of life in time.", "Is a door closed on purpose, or only because nobody wrote a rule? Only the first is a protection you can count on."],
    life: ["At home, your laptop, phone and TV share one public IPv4 address. The box from your internet provider changes their packets on the way out and back.", "People who run a game server at home set up port forwarding, so that friends can connect.", "Chat apps send a tiny packet now and then, so that the entry stays alive.", "Many mobile networks put lots of customers behind one address. Blocking that address blocks all of them."],
    map: [["A hut", "A private address and port"], ["Pine Camp", "The public IP address"], ["The office", "The NAT router"], ["A box number", "The public port"], ["The office's book", "The translation <code>table</code>"], ["A box wiped after some days", "<code>TIMEOUT</code> for idle entries"], ["The notice for Box 80", "Port forwarding, <code>forwards</code>"]],
    limit: "The times are made up: real routers wait from some seconds to hours, depending on the kind of traffic. Many routers keep one port for a device, whichever server it writes to, and some let in any sender on this port. Calls between two homes use that: both sides send first, so that each router lets the other one in (hole punching). When it fails, a relay in the middle helps (TURN). NAT isn't a firewall, and IPv6 mostly works without it.",
    pre: "from itertools import count",
    py({ keep, mail }, acts) {
      const L = [`TIMEOUT = ${keep * TICK}`, "now, RESULT = 0, []", `def S(o, *a): RESULT.append(["out", outbound(*a, now)[1]]); mail[o].append([RESULT[-1][1], 0])
def A(o, port): RESULT.append(["in", inbound(o, port, now)])
def G(o):
    if mail[o]:
        m = next((m for m in mail[o] if not m[1]), mail[o][-1]); m[1] = 1; A(o, m[0])
def X(): A("odd", 8080 if forwards else next(iter(table.values()), 40000))
mail = {"gran": [], "club": []}`];
      const one = k => PEOPLE[k] ? `S("${PEOPLE[k].to}", "${k}", "${PEOPLE[k].to}")` : k === "odd" ? "X()" : OUT[k] ? `G("${k}")` : k === "day" ? "now += 60; expire(now)" : `forwards.pop(${FIX}) if forwards else forwards.update({${FIX}: "cho"})`;
      return L.concat(mail === "b" ? ["ana", "cho", "ben", "club"].map(one) : [...["ana", "ben"].map(one), "mail['gran'].reverse()", one("gran")], ["odd", ...acts].map(one)).join("\n");
    },
    out: R => R.steps[R.steps.length - 1].s.log,
  });
})();
// ==== net.routing ====
// Routing: a parcel finds its way with nothing but the signs at each crossing. The most exact sign wins, and road times decide what the signs say.
(() => {
  // the crossings: place in the picture, side of the name (so that no road runs through it), name in both views, drawing. A place has the name of the sign that ends there
  const POS = {
    A: [30, 102, "", "start", "start", "warehouse"], B: [126, 26, "left", "North county", "10/8", "barn"], C: [126, 178, "left", "", "", "signpost"],
    D: [228, 26, "right", "Milltown", "10.1/16", "city"], E: [228, 178, "right", "The whole world", "0/0", "world"], F: [322, 102, "", "Oak Street", "10.1.2/24", "house"],
  };
  const ROADS = { "A-B": 2, "A-C": 1, "B-C": 2, "B-D": 5, "C-E": 3, "D-E": 1, "D-F": 2, "E-F": 4 }, SLOW = 5;
  // the signs: who stands at the end of each, and what they say. Same order as in the program
  const NETS = [
    { k: "0", net: "0.0.0.0/0", len: 0, at: "E", e: "The whole world" },
    { k: "8", net: "10.0.0.0/8", len: 8, at: "B", e: "North county" },
    { k: "16", net: "10.1.0.0/16", len: 16, at: "D", e: "Milltown" },
    { k: "24", net: "10.1.2.0/24", len: 24, at: "F", e: "Oak Street, Milltown" },
  ];
  const DEST = {
    oak: { ip: "10.1.2.9", n: "24", e: "5 Oak Street, Milltown, North county", s: "Oak Street" },
    elm: { ip: "10.1.7.1", n: "16", e: "9 Elm Street, Milltown, North county", s: "Elm Street" },
    farm: { ip: "10.9.9.9", n: "8", e: "Hill Farm, North county", s: "Hill Farm" },
    far: { ip: "8.8.8.8", n: "0", e: "a town in another country", s: "Another country" },
  };
  const N = Object.fromEntries(NETS.map(n => [n.k, n])), code = t => `<code>${t}</code>`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const fitsNet = (d, n) => n.len <= N[DEST[d].n].len;   // the four nets lie inside each other, so an address fits its own net and every wider one
  const cost = (roads, e) => ROADS[e] + (roads[e] === 1 ? SLOW : 0);
  const near = (roads, at) => Object.keys(ROADS).filter(e => roads[e] !== 2 && e.includes(at)).map(e => [e[0] === at ? e[2] : e[0], cost(roads, e)]);
  // Dijkstra, as in first_hops(): for every crossing that can be reached, the first step of the quickest way
  function firstHops(roads, start) {
    const hops = {}, far = {}, heap = [[0, start, start]];
    while (heap.length) {
      heap.sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : a[2] < b[2] ? -1 : 1));
      const [c, node, hop] = heap.shift(); if (node in hops) continue;
      hops[node] = hop; far[node] = c;
      for (const [f, p] of near(roads, node)) heap.push([c + p, f, node === start ? f : hop]);
    }
    return { hops, far };
  }
  // how a journey ends, for the text on the end card
  function ending({ to, down, roads }) {
    for (let at = "A", n = 0; n < 9; n++) {
      const { hops } = firstHops(roads, at), best = NETS.filter(x => !down.includes(x.k) && x.at in hops && fitsNet(to, x)).pop();   // the most exact one comes last
      if (!best) break;
      if (hops[best.at] === at) return best.k !== DEST[to].n ? "wrong" : to === "far" ? "far" : Object.values(roads).some(Boolean) ? "roads" : "ok";
      at = hops[best.at];
    }
    return "lost";
  }
  const OPEN = Object.fromEntries(Object.keys(ROADS).map(e => [e, 0]));
  const start = (to, down, roads) => ({ to, down: down || [], roads: { ...OPEN, ...roads } });
  const SRC = R`# owner[net]: the router at the end of a route
# first_hops: Dijkstra on graph (link costs)
def routing_table(router):
    hops = first_hops(graph, router)
    table = {}
    for net, target in owner.items():
        if target in hops:
            table[net] = hops[target]
    return table

def next_hop(table, ip):
    fits = [net for net in table if ip in net]
    if not fits:
        return None  # no route: drop it
    best = max(fits, key=lambda net: net.prefixlen)
    return table[best]

def send(ip, at):
    path = [at]
    while True:
        hop = next_hop(routing_table(at), ip)
        if hop in (None, at):
            return path
        path.append(hop)
        at = hop`;
  const ln = (...L) => L.map(t => SRC.split("\n").findIndex(l => l.includes(t)) + 1);
  PLAY({
    id: "net.routing",
    name: { e: "How does a parcel arrive when nobody knows the way?", c: "Longest-prefix match, hop by hop" },
    aim: { e: "See how a parcel gets there although each crossing only knows the next step.", c: "See how every router picks the next hop, and why the longest matching prefix wins." },
    link: { e: "The crossings are routers, the parcel is a packet, and the signs are the routing table. The most exact sign that fits wins: that's the longest matching prefix.", c: "Each router compares the address with its own table and asks: who is next? Shortest paths fill the tables. Of all rows that match, the longest prefix counts." },
    story: { e: "Ravi drives a parcel and has no map. The signs at each crossing only name the next crossing. Which sign counts?", c: "Crossings are <b>routers</b>, signs are rows of a <b>routing table</b>. Shortest paths (Dijkstra, as in OSPF) fill the tables." },
    task: { e: "Find out which sign Ravi follows at each crossing, and why it is that one.", c: "Find out which row each router uses, and why it is that one." },
    press: { e: "Press a road: first a traffic jam, then closed, then open again. Press a place to take its sign down.", c: "Press a link: first a higher cost, then cut, then restored. Press B, D, E or F to withdraw its route." },
    watch: { e: "The signs below the picture. Which ones fit the address, and which of them gets the word \"best\"?", c: "The rows below the picture. Which ones match the address, and which of them is marked \"longest\"?" },
    got: inp => ({
      ok: { e: "Nobody has to know the whole way. Each crossing only names the next one, and when several signs fit, the most exact one wins. As long as the signs are right, that's enough to find the way.", c: "No router has to know the whole path. Each one only names the next hop, from the row with the longest prefix that matches. As long as the tables are right, that's enough to find the way." },
      roads: { e: "When a road is slow or closed, nobody has to draw a new plan. Each crossing works out where its signs point now, and the most exact one still wins. As long as a way is left, the signs show it.", c: "When a link gets a higher cost or is cut, nobody has to plan a new path. Each router works out its next hops again, and the longest matching prefix still wins. As long as a path is left, the tables show it." },
      far: { e: "A crossing doesn't need a sign for every place in the world. One sign for \"the whole world\" catches whatever no other sign names, and at its end somebody else's signs take over.", c: "A router doesn't need a row for every network in the world. One default route, <code>0.0.0.0/0</code>, covers whatever matches nothing else, and at its end the provider's routers take over." },
      wrong: { e: "Without the most exact sign, the parcel isn't stopped: the next wider sign still fits, so it wins. The parcel ends up in the wrong place, and no crossing on the way has noticed a mistake.", c: "Without the longest prefix, the packet isn't stopped: the next shorter one still matches, so it wins. The packet ends up in the wrong network, and for the routers that isn't an error." },
      lost: { e: "Where no sign fits, nobody guesses: the parcel stays where it is. That's why a sign for \"the whole world\" is so useful. It fits every address.", c: "Where no prefix matches, a router doesn't guess: it drops the packet. That's why a default route is so useful: <code>0.0.0.0/0</code> matches every address." },
    }[ending(inp)]),
    quiz: { q: { e: "A new sign goes up at every crossing: \"5 Oak Street, Milltown\". By mistake, it leads to another town. What happens to parcels for this house?", c: "Router B announces 10.1.2.0/25 by mistake, and all the others believe it. F still has 10.1.2.0/24. Where do packets for 10.1.2.9 go?" },
      opts: [{ e: "They end up in the other town", c: "To B" }, { e: "Nothing changes, the old signs were there first", c: "To F, because that route was there first" }, { e: "Half of them arrive, because two signs fit", c: "Half to B and half to F" }], a: 0,
      why: { e: "The new sign names the house, the old one only the street. So the new one says more about the address and wins, whoever put it up. Somebody has to check who may put up signs.", c: "10.1.2.9 is in both networks, and /25 is longer than /24. The longest prefix wins, whoever announces it. On the internet, that's how a BGP hijack can pull traffic away." } },
    start: start("oak"),
    turn: { inp: start("elm"), e: "Now the parcel goes to Elm Street, and no crossing has a sign for that. Does it arrive all the same?", c: "Now the address is in no /24 of the tables. Which row wins, and where does the packet end up?" },
    inputs: [{ k: "to", n: { e: "Send it to", c: "Destination" }, t: "pick", opts: Object.keys(DEST).map(k => [k, { e: DEST[k].s, c: DEST[k].ip }]) }],
    tries: [
      { n: { e: "Hill Farm, without its sign", c: "10.9.9.9, and the /8 route is withdrawn" }, inp: start("farm", ["8"]) },
      { n: { e: "Road from C to E closed", c: "Link C-E down" }, inp: start("oak", [], { "C-E": 2 }) },
      { n: { e: "Another country", c: "Only the default route fits" }, inp: start("far") },
    ],
    random(r) { const roads = {}; for (const e in ROADS) { const x = r(); roads[e] = x < .6 ? 0 : x < .8 ? 1 : 2; } return start(Object.keys(DEST)[Math.floor(r() * 4)], NETS.filter(() => r() < .15).map(n => n.k), roads); },
    hint: { e: "Press a road for a traffic jam, again to close it, and once more to open it. Press a place to take its sign down at every crossing, and again to put it back.", c: `Press a link to add ${SLOW} to its cost, again to cut it, and once more to restore it. Press a router with a network to withdraw its route everywhere, and again to restore it.` },
    code: SRC,
    run({ to, down, roads }, add) {
      const D = DEST[to], path = ["A"], s = { at: "A", path, rows: null, best: null, end: null, next: null }, asked = {}, home = N[D.n];
      const once = (k, q) => asked[k] ? null : (asked[k] = 1, q);
      add(ln("path = [at]"), s, `The parcel is for ${D.e}. Ravi stands at crossing A without a map and can only read the signs.`, `A packet for ${code(D.ip)} is at router A. No router stores the whole path. Each one only answers one question: who gets it next?`);
      for (let n = 0; n < 9; n++) {
        const at = s.at, { hops, far } = firstHops(roads, at), T = NETS.filter(x => !down.includes(x.k) && x.at in hops), fits = T.filter(x => fitsNet(to, x)), best = fits.length ? fits.reduce((a, b) => b.len > a.len ? b : a) : null;
        s.rows = NETS.map(x => ({ k: x.k, hop: T.includes(x) ? hops[x.at] : null, fit: fits.includes(x) })); s.best = null; s.next = null;
        let ask = null;
        if (best && hops[best.at] !== at && n) {
          const hop = hops[best.at], direct = near(roads, at).find(([f]) => f === best.at), opts = near(roads, at).map(x => x[0]).sort();
          if (direct && direct[1] > far[best.at] && opts.length > 1) ask = once("way", { q: { e: `There is a road from ${at} straight to ${best.at}. Where will the sign for "${best.e}" point?`, c: `${at} has a direct link to ${best.at}. Which next hop is in the row for ${best.net}?` }, opts: opts.slice(0, 5).map(x => "To " + x), a: opts.indexOf(hop), why: { e: `Straight to ${best.at} takes ${direct[1]} minutes, over ${hop} only ${far[best.at]}. Signs show the quickest way, not the one with the fewest crossings.`, c: `The direct link costs ${direct[1]}, the way over ${hop} costs ${far[best.at]}. Dijkstra adds up costs, it doesn't count hops.` } });
        }
        const why = { oak: "Oak Street is in Milltown, Milltown is in North county, and North county is in the world.", elm: "Elm Street is in Milltown, Milltown is in North county, and North county is in the world.", farm: "The farm is in North county, and North county is in the world.", far: "" }[to];
        add(ln("hops = first", "table = {}", "return table", "fits = ["), s, n ? [`Crossing ${at} has its own signs, and Ravi starts reading again. How the parcel got here doesn't matter.`, `The names on the signs are the same at every crossing, but at ${at} they point to other roads. Each crossing works out its signs from where it stands.`, `Nobody told crossing ${at} that a parcel was coming. It doesn't have to know: its signs are the same for everyone.`, `One more crossing, ${at}, and the same question again: which sign says the most about this address?`][Math.min(n, 4) - 1]
          : !T.length ? "No sign at A leads anywhere now. Ravi looks around and finds nothing to follow." : fits.length > 1 ? `${fits.length} signs at A fit this address, and ${fits.length === 2 ? "both" : "all"} of them are true. ${why}` : !fits.length ? "The signs at A still lead somewhere, but this address isn't in any of those places." : T.length > 1 ? "Only 1 sign at A fits this address. The rest is for places that it isn't in." : "Only 1 sign at A still leads somewhere, and it fits this address.",
          `${n ? `Router ${at} uses its own table` : `${code("first_hops")} finds the cheapest way from A to each router it can reach, and only its first step goes into ${code("table")}`}. ${T.length ? `${fits.length} of ${T.length} ${T.length === 1 ? "prefix" : "prefixes"} ${fits.length === 1 ? "contains" : "contain"} ${code(D.ip)}.` : "No route leads anywhere now, so the table is empty."}${n === 1 ? " The path so far plays no part." : n === 2 ? " Same prefixes, but its own next hops." : ""}`, ask);
        s.best = best ? best.k : "none";
        if (!best) {
          s.end = "lost";
          const back = down.some(k => N[k].at in hops && fitsNet(to, N[k]));   // would a sign help, or only a road?
          add(ln("if not fits", "return None", "if hop in", "return path"), s, `No sign fits, so Ravi can't go on. The parcel stays here. ${back ? "The sign that would have fitted was taken down." : "No open road leads to the right place."}`, `No prefix matches, not even a default route. The router drops the packet and usually sends back "destination unreachable". ${back ? "The route that would have matched was withdrawn." : "No link that is up leads there."}`);
          break;
        }
        const hop = hops[best.at], here = hop === at;
        // questions: which sign wins, does the direct road win, does the wider sign stop it
        let q = null;
        if (here) {
          if (best.k !== D.n) q = once("wrong", { q: { e: `The best sign says "${best.e}: here". The sign for ${home.e} is missing. What happens?`, c: `The best match is ${best.net}, and it ends at ${at}. The route for ${home.net} is missing. What happens?` }, opts: [{ e: "Ravi asks the last crossing for help", c: "The last router tries another way" }, { e: `The parcel ends at ${at}, in the wrong place`, c: `The packet ends at ${at}, in the wrong network` }, { e: "Ravi turns round and drives home", c: "The packet goes back to A" }], a: 1, why: { e: "A wider sign still fits, so the parcel follows it without any warning. Nobody notices until the end.", c: "The next longest prefix still matches, so the packet goes there. A missing route is not an error for the router." } });
        } else if (n === 0 && fits.length > 1) {
          const L = fits.slice();
          q = once("best", { q: { e: `${L.length} signs fit. Which one does Ravi follow?`, c: `${L.length} prefixes match ${D.ip}. Which row is used?` }, opts: L.map(x => ({ e: x.e, c: x.net })), a: L.indexOf(best), why: { e: "The sign that says the most about the address wins. The others are true too, but they say less.", c: `The longest prefix wins: /${best.len} fixes ${best.len} bits of the address. The order of the rows doesn't matter.` } });
        }
        if (!q && !here && n && fits.some(x => x !== best && x.at === at)) {
          const w = fits.find(x => x !== best && x.at === at);
          q = once("inside", { q: { e: `One sign at ${at} says "${w.e}: here". Another says "${best.e}: ${hop}". What does Ravi do?`, c: `At ${at}, the route ${w.net} ends right here, and ${best.net} goes on to ${hop}. Which one wins?` }, opts: [{ e: "Stops, the parcel is there", c: `${w.net}, because it ends here` }, { e: `Drives on to ${hop}`, c: `${best.net}, so the packet goes to ${hop}` }, { e: "Either, both signs are true", c: "Either, both match" }], a: 1, why: { e: `"${best.e}" says more about the address than "${w.e}". Being close by doesn't count.`, c: `/${best.len} is longer than /${w.len}, so it wins. It doesn't matter that the other route ends right here.` } });
        }
        s.next = here ? null : hop;
        if (here) s.end = best.k === D.n ? "ok" : "wrong"; else { s.at = hop; path.push(hop); }
        if (here) {
          const ok = s.end === "ok";
          add(ln("best = max", "return table[best]", "if hop in", "return path"), s, ok && to === "far" ? `The sign says "here": the motorway starts at ${at}, and other people's signs take over from there.` : ok ? `The best sign says "here", so the parcel has arrived. It took ${path.length} ${path.length === 1 ? "crossing" : "crossings"}, and each one only knew the next step.` : `"${best.e}" is the best sign that is left, and it says "here". But ${D.s} isn't at this crossing, so the parcel is lost. ${down.includes(D.n) ? `The sign for "${home.e}" was taken down.` : "No open road leads to the right place."}`,
            ok && to === "far" ? `The default route ends at ${at}, the edge of this network. The provider's routers go on from there, with their own tables.` : ok ? `${code(best.net)} is attached to ${at}: delivered. The path ${code(path.join(", "))} was never stored anywhere before.` : `${code(best.net)} is the longest match left, and it ends at ${at}. No machine here has the address ${code(D.ip)}, so nobody answers. ${down.includes(D.n) ? "Its route was withdrawn." : "Its router can't be reached."}`, q);
          break;
        }
        const lens = fits.length > 1;
        add(ln("best = max", "return table[best]", "path.append", "at = hop"), s, `${lens ? n ? `Again "${best.e}" is the most exact sign.` : `"${best.e}" says the most about this address, so it wins.` : n ? "Again only one sign fits." : `Only "${best.e}" fits.`} ${hop === best.at ? `It points to ${hop}, and that is where this sign ends.` : `It points to ${hop}: from ${at} that is the start of the quickest way, ${far[best.at]} minutes in all.`}`, `${lens ? `${code("/" + best.len)} is the longest match.` : `Only ${code(best.net)} matches.`} Its next hop is ${code(hop)}${hop === best.at ? ", and that is where this route ends." : `, the first step of the cheapest way to ${best.at} (cost ${far[best.at]}).`}`, q);
      }
      return path.slice();
    },
    draw(s, { inp, code: C }) {
      const D = DEST[inp.to], on = new Set(s.path.slice(1).map((x, i) => [s.path[i], x].sort().join("-"))), last = s.next && s.path.length > 1 ? s.path.slice(-2).sort().join("-") : "";
      const reader = s.next && s.rows ? s.path[s.path.length - 2] : s.at, ends = Object.fromEntries(NETS.map(x => [x.at, x]));
      return [
        { t: "graph", h: 203, mw: 480, can: C ? "Press a link or a router" : "Press a road or a place", cap: C ? "Routers and link costs" : "Minutes for each road", alt: C ? "Six routers and their links" : "Six crossings and their roads",
          nodes: Object.entries(POS).map(([k, [x, y, lab, e, net, pic]]) => { const g = ends[k], off = g && inp.down.includes(g.k); return { k, x, y, lab, pw: 38, pic: C ? "router" : k === s.at ? "truck" : pic, v: k, sub: C ? net : e, ...(g && { tap: "s" + g.k, lbl: `${off ? "Put back" : "Take down"}: ${C ? g.net : g.e}` }), cls: k === s.at ? (s.end === "ok" ? "ok" : s.end ? "bad" : "on") : s.path.includes(k) ? "seen" : off ? "wait" : "" }; }),
          edges: Object.keys(ROADS).map(e => { const z = inp.roads[e], n = z === 2 ? "closed" : z === 1 ? "slow" : "open"; return { a: e[0], b: e[2], v: z === 2 ? "closed" : cost(inp.roads, e), tap: "r" + e, lbl: `${C ? "Link" : "Road"} ${e[0]} to ${e[2]}, ${n}. Press to ${z === 0 ? "slow it down" : z === 1 ? "close it" : "open it"}`, cls: z === 2 ? "dim" : e === last ? "on" : on.has(e) ? "seen" : z === 1 ? "wait" : "" }; }) },
        { t: "vars", more: true, items: [[C ? "destination" : "For", C ? D.ip : D.e.replace(", North county", "").replace("a town in a", "a")], [C ? "path" : "Path", s.path.join(" ")]] },
        { t: "table", cap: C ? `Packet for ${D.ip}. Routing table of ${reader}:` : `Parcel for ${D.e.replace("Milltown, North county", "Milltown").replace("a town in a", "a")}. Signs at ${reader}:`, cols: C ? ["prefix", "next hop", "match"] : ["Sign says", "Go to", "Fits?"],
          rows: NETS.map((x, i) => { const off = inp.down.includes(x.k), r = s.rows && s.rows[i], b = s.best === x.k; return { k: x.k, cells: [C ? x.net : x.e, off ? (C ? "withdrawn" : "gone") : !r ? "" : !r.hop ? (C ? "no way" : "no road") : r.hop === reader ? "here" : r.hop, off || !r || !r.hop ? "" : !r.fit ? "no" : b ? (C ? "longest" : "best") : "yes"], cls: off ? "dim" : b ? "on" : r && r.fit ? "seen" : "" }; }) },
      ];
    },
    tap(k, s, inp) {
      const x = k.slice(1);
      if (k[0] === "r") inp.roads[x] = (inp.roads[x] + 1) % 3;
      else inp.down = inp.down.includes(x) ? inp.down.filter(y => y !== x) : NETS.map(n => n.k).filter(y => y === x || inp.down.includes(y));
      return { inp };
    },
    goals: [
      { n: { e: "Without touching a road, make the Oak Street parcel end in the wrong place", c: "Without touching a link, make 10.1.2.9 end in the wrong network" }, ok: x => x.end && x.inp.to === "oak" && x.s.end === "wrong" && Object.values(x.inp.roads).every(v => !v), by: { inp: start("oak", ["24"]) },
        hint: { e: "Which sign did Ravi follow all the way? See what happens without it.", c: "Which row won at every router? See what happens without it." }, how: { e: "It takes down the sign for Oak Street. Now \"Milltown\" is the most exact sign that fits, so the parcel ends at D. On the way, nobody notices a mistake.", c: "It withdraws the /24 route. Now the /16 is the longest match, so the packet ends at D. For the routers that isn't an error." } },
      { n: { e: "Get the Oak Street parcel to F over B, with no road closed", c: "Get 10.1.2.9 to F over B by changing costs only, no link down" }, ok: x => x.end && x.inp.to === "oak" && x.s.end === "ok" && x.result.includes("B") && !x.inp.down.length && Object.values(x.inp.roads).every(v => v < 2), by: { inp: start("oak", [], { "C-E": 1 }) },
        hint: { e: "Ravi goes over C because it's quicker. On which road would a traffic jam change that?", c: "The path goes over C because it's cheaper. On which link would a higher cost change that?" }, how: { e: "A traffic jam between C and E adds 5 minutes. Over C the trip now takes 12 minutes, over B only 9. So the best sign at A points to B.", c: "It adds 5 to the cost of C-E. Over C the path now costs 12, over B only 9. So the next hop at A becomes B." } },
      { n: { e: "Leave Ravi at A without any sign that fits", c: "Make router A drop a packet: no route" }, ok: x => x.end && x.result.length === 1 && x.s.end === "lost", by: { inp: start("far", ["0"]) },
        hint: { e: "Look for an address that only one sign fits. What if that sign is gone?", c: "Look for an address that only one row matches. What if that row is gone?" }, how: { e: "The parcel goes to another country. Only \"The whole world\" fits that address, and this sign is taken down. So no sign at A fits, and Ravi stays there.", c: "It sends to 8.8.8.8 and withdraws the default route. Nothing else matches that address, so router A drops the packet." } },
    ],
    think: ["When a way is too long for one plan, ask: <b>what does each point need to know?</b> Often only the next step.", "When several rules fit, let the <b>most exact</b> one win. Then one wide rule can cover everything, and small ones handle the exceptions.", "Ask who fills in the signs, and what happens when one is missing. Often there is no alarm: things just end up somewhere else."],
    life: ["Your packets often cross routers of several companies on the way to a website. <code>traceroute</code> lists the hops it can see.", "Your home router usually has one row for your own network and a default route to the provider for everything else.", "In 2021 a large company's routes disappeared from the internet by mistake, and its services were gone within minutes."],
    map: [["A crossing", "A router"], ["The signs at a crossing", "Its routing table"], ["What a sign says", "A prefix, such as <code>10.1.2.0/24</code>"], ["The most exact sign", "The longest matching prefix"], ["\"The whole world\"", "The default route <code>0.0.0.0/0</code>"], ["Minutes for a road", "The cost of a link"], ["Taking a sign down everywhere", "Withdrawing a route"]],
    limit: "This is one network that follows the lowest cost. Between companies, BGP puts business rules before the shortest way. Real routers also don't run Dijkstra for each packet: they work the table out when a link changes, which takes a moment, and they count down a TTL so that nothing circles for ever.",
    pre: R`from heapq import heappush, heappop
from ipaddress import ip_address, ip_network
def first_hops(graph, start):
    hops, heap = {}, [(0, start, start)]
    while heap:
        cost, node, hop = heappop(heap)
        if node in hops: continue
        hops[node] = hop
        for near, price in graph[node].items():
            heappush(heap, (cost + price, near, near if node == start else hop))
    return hops`,
    py({ to, down, roads }) {
      const g = Object.fromEntries(Object.keys(POS).map(k => [k, Object.fromEntries(near(roads, k))]));
      return `graph = ${JSON.stringify(g)}\nowner = {${NETS.filter(n => !down.includes(n.k)).map(n => `ip_network("${n.net}"): "${n.at}"`).join(", ")}}\nRESULT = send(ip_address("${DEST[to].ip}"), "A")`;
    },
  });
})();
