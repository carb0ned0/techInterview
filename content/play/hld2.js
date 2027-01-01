// ==== hld.blob ====
{
// Object storage: the office only writes a pass with an end time. The pieces go straight to the hall, and a failed trip costs one piece.
(() => {
  const TOTAL = 600, VALID = 15, MINE = "videos/2";
  const SRC = R`def sign(method, key, until):               # your server
    text = f"{method} {key} {until}".encode()
    return hmac.new(SECRET, text, "sha256").hexdigest()

def make_link(key, now):
    until = now + 15                        # minutes
    return key, until, sign("PUT", key, until)

def create_upload(owner, now):
    key = f"videos/{len(rows) + 1}"
    rows[key] = {"owner": owner, "status": "PENDING"}
    return make_link(key, now)

def put_part(link, n, data, now):           # the storage
    key, until, signature = link
    if signature != sign("PUT", key, until) or now > until:
        return 403
    parts[key][n] = data
    return 200

def complete(key, count):                   # the storage
    if len(parts[key]) < count:
        return 400
    objects[key] = join(parts[key])
    rows[key]["status"] = "READY"           # event: all there
    return 200`;
  const code = t => `<code>${t}</code>`, clock = t => `${10 + Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`, each = s => TOTAL / s.n, mins = s => 12 / s.n, word = n => ["no", "one", "two", "three", "four", "five", "six"][n];
  const once = (s, k, q) => s.asked[k] ? null : (s.asked[k] = 1, q), left = s => Array.from({ length: s.n }, (_, i) => i + 1).filter(p => !s.there.includes(p));
  const it = (s, p) => s.n === 1 ? { e: "the whole stage", c: "the whole file" } : { e: `piece ${p}`, c: `part ${p}` }, cap1 = t => t[0].toUpperCase() + t.slice(1), pieces = (s, n) => s.n === 1 ? "the whole stage" : `${word(n)} ${n === 1 ? "piece" : "pieces"}`;

  function send(s, p, add, lose, lead = ["", ""]) {
    const w = it(s, p), late = s.t > s.until; s.last = p; s.how = "";
    s.note = "";
    const A = [`${lead[0]}It's ${clock(s.t)}. `, `${lead[1]}${code(`now = ${s.t}`)}. `];
    if (late) {
      s.how = "late"; s.went.push(403); const k = s.there.length;
      return add([15, 16, 17], s, `${A[0]}Your pass ended at ${clock(s.until)}, so the guard doesn't let ${w.e} in. ${k ? `The ${k === 1 ? "piece" : k + " pieces"} on the shelf can stay.` : "Your shelf is still empty."}`, `${A[1]}The link was good until ${s.until}: ${code("403")}. ${k ? k === 1 ? "The part that is already stored stays there." : `The ${k} parts already stored stay there.` : "Nothing is stored."}`,
        once(s, "late", { q: { e: `It's ${clock(s.t)} and your pass says "until ${clock(s.until)}". Will the guard let you in?`, c: `now is ${s.t}, and until is ${s.until}. What does put_part return?` }, opts: [{ e: "Yes, they know you by now", c: "200, the upload has already started" }, { e: "No, the time on the pass is over", c: "403, the link has run out" }, { e: "Yes, but only for a short visit", c: "200, with a warning" }], a: 1, why: { e: "The guard doesn't know anyone. They only look at the pass, and that's what makes a lost or stolen pass harmless after a while.", c: "The storage knows no users, it only checks the link. A leaked link is worthless after a few minutes." } }));
    }
    s.t += mins(s); s.moved += each(s);
    if (lose) {
      s.how = "lost"; s.lost++; s.went.push("lost");
      return add(null, s, `The road is closed, and you have to turn around with ${w.e}. ${mins(s)} minutes and a trip with ${each(s)} kg for nothing.`, `The connection breaks while ${w.c} is on its way. ${each(s)} MB were sent, but nothing of it is stored.`);
    }
    s.how = "in"; s.there.push(p); s.there.sort((a, b) => a - b); s.went.push(200);
    const all = s.there.length === s.n;
    add([15, 16, 18, 19], s, `${A[0]}The guard checks the pass, and ${w.e} goes on your shelf. ${all ? "Everything is there now, but the office doesn't know that yet." : s.there.length > 1 && p < Math.max(...s.there) ? "The order doesn't matter, because the pieces have numbers." : s.there.length === 1 ? "They don't have to call the office for that." : ""}`, `${A[1]}Signature and time are fine, so ${w.c} is stored: ${code("200")}. ${all ? `All parts are there. Now call ${code("complete")}.` : s.there.length > 1 && p < Math.max(...s.there) ? "Parts may arrive in any order: each has a number." : s.there.length === 1 ? "The storage can check that alone, without asking your server." : ""}`,
      once(s, "who", { q: { e: "You arrive at the hall. How does the guard know that you may come in?", c: "Part 1 arrives at the storage. How does it know that this is allowed?" }, opts: [{ e: "They call the office each time", c: "It asks your server each time" }, { e: "They read the pass, that's enough", c: "It checks the link, that's enough" }, { e: "They have a list with your name", c: "It looks up the user's account" }], a: 1, why: { e: "Shelf, time and stamp are all on the pass. So the office has nothing to do with each trip, however many people come.", c: "Key, end time and signature are all in the link. So your server has nothing to do with each part, however many people upload." } }));
  }

  PLAY({
    id: "hld.blob",
    name: { e: "A pass for the storage hall", c: "Pre-signed links and uploads in parts" },
    story: { e: "Your theatre group stores its stage in a hall. The office only writes a pass for one shelf. You drive the stage there yourself.", c: "You upload a video of 600 MB. <b>Your server</b> only signs a link for it. The file goes straight to the <b>object storage</b>." },
    task: { e: "See what a closed road costs you. Then get the whole stage on your shelf, and the notebook to \"ready\".", c: "See what a broken connection costs. Then get the whole file stored, and the status to <code>READY</code>." },
    press: ({ n }) => n === 1 ? { e: "Press the stage to drive it to the hall.", c: "Press the file to send it to the storage." } : { e: "Press a piece at home to drive it to the hall.", c: "Press a part that isn't stored yet to send it." },
    watch: ({ n }) => n === 1 ? { e: "The kilos that you have moved, when the road is closed for a while.", c: "The megabytes that the client has sent, when the connection breaks." } : { e: "The pieces on your shelf. What happens to them when the road is closed, or when the pass is over?", c: "The parts in the storage. What happens to them when the connection breaks, or when the link has run out?" },
    got: ({ n }) => n === 1 ? { e: "The office only writes a pass, so it carries nothing, however heavy the stage is. But in one piece it's all or nothing: after a closed road, the full weight has to go again.", c: "Your server only signs a link, so no byte of the file goes through it. But one big upload is all or nothing: after a broken connection, everything has to be sent again." }
      : { e: "The office only writes a pass, so it carries nothing, however heavy the stage is. And a stage in pieces loses little on a bad road: what's on the shelf stays there, and only one piece goes again.", c: "Your server only signs a link, so no byte of the file goes through it. And a <b>multipart upload</b> loses little on a bad line: stored parts stay stored, and only the lost part is sent again." },
    quiz: { q: { e: "On Saturday, 100 theatre groups bring their stages at the same time. What does that mean for the office?", c: "100 people upload a video of 600 MB at the same time. What does that mean for your server?" },
      opts: [{ e: "It has to carry 100 stages", c: "It has to take in 60,000 MB" }, { e: "It has to check each piece at the door", c: "It has to check each part that arrives" }, { e: "It has to write 100 passes", c: "It has to sign links for 100 uploads" }], a: 2,
      why: { e: "Everybody drives their own stage, and the guard reads the passes. So the work of the office grows with the number of passes, and not with the weight.", c: "The files go straight to the storage, and the storage checks the links by itself. Your server only does the paperwork: a row and some links for each upload. No byte of a file goes through it, however big the files are." } },
    start: { n: 6, bad: 3 },
    inputs: [
      { k: "n", n: { e: "The stage comes apart into", c: "Parts" }, t: "pick", num: true, opts: [[1, { e: "1 piece", c: "1" }], [2, "2"], [3, "3"], [6, { e: "6 pieces", c: "6" }]] },
      { k: "bad", n: { e: "The road is closed on trip", c: "Connection breaks at part" }, t: "range", min: 1, max: 6 },
    ],
    fix: v => { v.bad = Math.min(v.bad, v.n); return v; },
    check: v => v.bad > v.n ? "There are fewer pieces than that. Choose more pieces first." : "",
    restart: true,
    tries: [{ n: { e: "Everything in one trip", c: "One big upload" }, inp: { n: 1, bad: 1 } }, { n: { e: "The last piece fails", c: "The last part fails" }, inp: { n: 6, bad: 6 } }],
    random: r => { const n = [1, 2, 3, 6][Math.floor(r() * 4)]; return { n, bad: 1 + Math.floor(r() * n) }; },
    hint: { e: "Press a piece at home to drive it to the hall. With fewer pieces, each trip carries more.", c: "Press a part to upload it. With fewer parts, each request carries more." },
    code: SRC,
    run({ n, bad }, add) {
      const s = { n, t: 0, until: null, there: [], last: null, how: "", moved: 0, lost: 0, went: [], status: "", other: 0, links: 0, note: "", asked: {} };
      add(null, s, `The stage weighs 600 kg${n > 1 ? ` and comes apart into ${word(n)} pieces of ${each(s)} kg` : " and stays in one piece"}. Moving 100 kg takes 2 minutes. First you go to the office.`, `A file of 600 MB${n > 1 ? `, cut into ${n} parts of ${each(s)} MB` : ", sent in one piece"}. 100 MB take 2 minutes. First the client asks your server.`);
      s.until = VALID; s.status = "PENDING"; s.links = 1; s.note = "pass";
      add([10, 11, 12, 6, 7, 2, 3], s, `The office writes "shelf 2, waiting" in its notebook. Then it gives you a stamped pass: only for shelf 2, only until ${clock(VALID)}.`, `The server adds a row with status ${code("PENDING")} and returns a link. It's signed for one method, one key (${code(MINE)}) and one end time.`);
      for (let p = 1; p < bad; p++) send(s, p, add);
      send(s, bad, add, true);
      s.t += 5; s.how = "wait";
      const all = n === 1;
      add(null, s, `You wait 5 minutes until the road is open. ${s.there.length ? `The ${s.there.length === 1 ? "piece" : s.there.length + " pieces"} on the shelf ${s.there.length === 1 ? "is" : "are"} safe, so only ${it(s, bad).e} has to go again.` : all ? "Nothing is on the shelf, so all 600 kg have to go again." : `Nothing is on the shelf yet, but only the trip with ${it(s, bad).e} was for nothing.`}`, `The network is back after 5 minutes. ${all ? "Nothing is stored, so all 600 MB have to be sent again." : `Only part ${bad} is missing, so only part ${bad} is sent again: ${each(s)} MB, not ${bad * each(s)}.`}`,
        { q: { e: "What do you have to bring again?", c: "What does the client have to send again?" }, opts: all ? [{ e: "The whole stage", c: "The whole file" }, { e: "Only the last bit of it", c: "Only the last few MB" }] : [{ e: bad > 1 ? "Everything, from piece 1 on" : "All the pieces", c: bad > 1 ? "Everything, from part 1 on" : "The whole file" }, { e: `Only piece ${bad}`, c: `Only part ${bad}` }, { e: `Half of piece ${bad}`, c: `The second half of part ${bad}` }], a: all ? 0 : 1,
          why: all ? { e: "In one piece it's all or nothing. That's why big things are taken apart first.", c: "One upload is all or nothing. At 95%, you would still start again from zero. That's why big files are cut into parts." } : { e: "Each piece arrives or doesn't arrive. The ones on the shelf don't care about a closed road.", c: "Each part is its own request. What was answered with 200 is safe." } });
      for (let p = bad; p <= n; p++) { send(s, p, add); if (s.how === "late") break; }
      s.how = "";
      add(null, s, `${s.there.length ? "One piece is still at home." : "The whole stage is still at home."} What do you need now? Press a button and try.`, `Status: still ${code("PENDING")}. What does the client need to finish? Press a button and try.`);
      return s.went;
    },
    acts: s => [
      { k: "send", n: { e: s.n === 1 ? "Drive there" : "Next piece", c: s.n === 1 ? "Send the file" : "Send next part" }, ic: "upload", off: !left(s).length },
      { k: "lose", n: { e: "Road closed", c: "Lose a part" }, ic: "wrong", off: !left(s).length || s.t > s.until, more: true },
      { k: "link", n: { e: "New pass", c: "New link" }, ic: "link", off: s.status === "READY" },
      { k: "finish", n: { e: "\"That's all\"", c: "Complete" }, ic: "check", off: s.status === "READY" },
      { k: "other", n: { e: "Try Ben's shelf", c: "Try videos/1" }, ic: "lock", more: true },
      { k: "wait", n: { e: "Wait 10 min", c: "Wait 10 min" }, ic: "clock", off: s.t > 200, more: true },
    ],
    act(s, key, add) {
      s.how = s.note = ""; s.last = null; s.other = 0;
      const L = left(s), k = s.there.length;
      if (key === "wait") { s.t += 10; return add(null, s, `Ten minutes later: ${clock(s.t)}. ${s.t > s.until ? "Your pass is just paper now." : `Your pass is still good until ${clock(s.until)}.`}`, `${code(`now = ${s.t}`)}. The link ${s.t > s.until ? "has run out" : `still works until ${s.until}`}.`); }
      if (key === "link") { const old = s.t > s.until; s.until = s.t + VALID; s.links++; s.note = "pass";
        return add([6, 7, 2, 3], s, `The office stamps a new pass for the same shelf, good until ${clock(s.until)}. ${k ? "Your things there haven't moved." : ""}`, `A new link for the same key, good until ${s.until}. ${k ? "The stored parts are still there." : "Nothing else changes."}`, old && k ? once(s, "stay", { q: { e: `You get a new pass. What about ${k === 1 ? "the piece that is" : "the pieces that are"} already in the hall?`, c: `You get a new link. What about the ${k === 1 ? "part that is" : k + " parts that are"} already stored?` }, opts: [{ e: "Still there, you go on from here", c: "Still stored, you go on from here" }, { e: "Thrown out with the old pass", c: "Deleted together with the old link" }], a: 0, why: { e: "The pass only opens the door. What is on the shelf belongs to you, pass or no pass.", c: "The link is only permission to send. The parts belong to the upload, not to the link." } }) : null); }
      if (key === "finish") {
        if (k < s.n) { s.went.push(400); return add([22, 23], s, `You say "that's all". But the hall counts: only ${k} of ${s.n} there. The notebook keeps saying "waiting".`, `Stored so far: ${k} of ${s.n}. So the answer is ${code("400")}. The status stays ${code("PENDING")}, so nobody gets half a file.`); }
        s.status = "READY"; s.went.push(200); s.note = "all";
        return add([22, 24, 25, 26], s, `The hall counts: all there. It tells the office, which writes "ready" in the notebook. ${s.moved > TOTAL ? `You moved ${s.moved} kg for a stage of 600 kg.` : "No trip was for nothing."} The office carried 0 kg.`, `The storage ${s.n === 1 ? "keeps the file as" : "joins the parts into"} one object and tells your server: ${code("READY")}. ${s.moved} MB were sent, and 0 MB of the file went through your server.`);
      }
      if (key === "other") { s.other = 1; s.went.push(403); return add([15, 16, 17], s, "You try Ben's shelf. The guard reads the pass: it says shelf 2, and with another number written on it the stamp would be wrong. No entry.", `The client puts ${code("videos/1")} into the link. But the signature was made for ${code(MINE)}, so it doesn't match: ${code("403")}.`); }
      if (!L.length) return add(null, s, s.status === "READY" ? "Everything is stored and written down. Open <b>Change it</b>, and choose another number of pieces." : "Nothing is left at home. Now say \"that's all\" at the hall.", s.status === "READY" ? "The upload is complete. Open <b>Change it</b>, and choose another number of parts." : `No part is left to send. Now call ${code("complete")}.`);
      const p = key[0] === "p" ? +key.slice(1) : L[0];
      if (s.there.includes(p)) return add(null, s, `Piece ${p} is on the shelf already. Press one that is still at home.`, `Part ${p} is stored already. Press one that isn't.`);
      send(s, p, add, key === "lose" && s.t <= s.until);
    },
    tap: k => ({ act: k }),
    draw(s, { code: C }) {
      const nm = p => s.n === 1 ? (C ? "the file" : "The stage") : `${C ? "part" : "Piece"} ${p}`;
      // on top the words: the pass, and "all there". Below them the pieces, which never come near the office. Each piece has its place at home and in the hall
      const six = s.n > 3, bw = six ? 50 : 110, x = (p, hall) => six ? (hall ? 221 : 27) + 62 * ((p - 1) % 2) : hall ? 253 : 57, y = p => 100 + 37 * (six ? (p - 1) >> 1 : p - 1), mid = 100 + 18.5 * ((six ? 3 : s.n) - 1), all = Array.from({ length: s.n }, (_, i) => i + 1);
      const no = s.how === "late" || s.other ? (C ? "403" : "no entry") : s.how === "lost" ? (C ? "broken" : "closed") : "", road = { a: "r1", b: "r2", dir: true, cls: no ? "bad" : s.how === "in" ? "on" : "" };
      // the clock shows the moment the sentence speaks of: the guard looks at the pass before the drive is over
      const at = s.how === "in" ? s.t - mins(s) : s.t, over = s.until !== null && at > s.until;
      const piece = p => { const now = p === s.last && s.how, there = s.there.includes(p); return { k: "p" + p, x: x(p, there), y: y(p), box: true, bw, v: nm(p), cls: now === "lost" || now === "late" ? "bad" : now ? "on" : there ? "seen" : "", ...(s.until === null || there ? {} : { tap: "p" + p, lbl: `${nm(p)}: ${C ? "send it" : "drive it to the hall"}` }) }; };
      const words = no ? { k: "no" + s.went.length, a: "r1", b: "r2", v: no, cls: "bad", stop: .5 } : s.note === "pass" ? { k: "pass" + s.links, a: "office", b: "w1", v: C ? "link" : "pass" } : s.note ? { k: "all", a: "hall", b: "w2", v: C ? "event" : "all there" } : null;
      return [
        { t: "graph", w: 310, h: mid * 2 - 78, mw: 470, alt: C ? "The client, your server and the storage, with the parts" : "Home, the office and the hall, with the pieces of the stage", nodes: [
          { k: "home", x: 38, y: 24, pic: C ? "laptop" : "house", pw: 40, v: C ? "client" : "home", sub: C ? `sent ${s.moved} MB` : `${s.moved} kg moved` }, { k: "office", x: 155, y: 24, pic: C ? "server" : "office", pw: 40, v: C ? "your server" : "office", sub: C ? "sent 0 MB" : "0 kg moved" }, { k: "hall", x: 272, y: 24, pic: C ? "disk" : "warehouse", pw: 40, v: C ? "storage" : "hall", sub: C ? MINE : "your shelf: 2" },
          { k: "w1", x: 83, y: 24, v: "", hide: true }, { k: "w2", x: 200, y: 24, v: "", hide: true }, { k: "r1", x: 117, y: mid, v: "", hide: true }, { k: "r2", x: 193, y: mid, v: "", hide: true },
          ...all.filter(p => !s.there.includes(p)).map(p => ({ k: "free" + p, x: x(p, true), y: y(p), box: true, bw, v: "", cls: "dim" })), ...all.map(piece)],
          edges: [{ a: "office", b: "home" }, { a: "hall", b: "office" }, road], msgs: words ? [words] : [] },
        { t: "cells", items: [{ k: "t", pic: C ? undefined : "clock", v: C ? at : clock(at), sub: C ? "now" : "time" }, { k: "p", pic: C ? undefined : "ticket", v: s.until === null ? "none" : C ? `until ${s.until}` : `until ${clock(s.until)}`, sub: C ? "link" : "your pass", cls: over ? "bad" : "" },
          { k: "n", pic: C ? undefined : "notebook", v: s.status ? (C ? s.status : s.status === "READY" ? "ready" : "waiting") : C ? "no row" : "empty", sub: C ? "status" : "office notebook", cls: s.status === "READY" ? "ok" : "" }] },
      ];
    },
    goals: [
      { n: { e: "Get the notebook to \"ready\", with only one trip for nothing", c: "Get the status to READY with only one lost part" }, ok: x => x.s.status === "READY" && x.s.lost === 1, by: { acts: ["link", "send", "finish"] } },
      { n: { e: "Let two trips go wrong, get to \"ready\", and still move 800 kg or less in all", c: "Lose two parts, get to READY, and still send 800 MB or less" }, ok: x => x.s.status === "READY" && x.s.lost === 2 && x.s.moved <= 800, by: { acts: ["link", "lose", "send", "finish"] } },
      { n: { e: "Leave the stage in one piece, and still get it to \"ready\"", c: "Send the file in one piece, and still get to READY" }, ok: x => x.s.n === 1 && x.s.status === "READY", by: { inp: { n: 1, bad: 1 }, acts: ["link", "send", "finish"] } },
    ],
    think: ["Ask <b>who has to touch the bytes</b>. If your server only passes them on, give the client a way around it.", "A good pass is narrow: <b>one action, one place, a short time</b>. Then it does little harm in the wrong hands.", "Cut big jobs into pieces that succeed or fail alone. Then a failure costs one piece, not everything.", "Files go to the storage. What you search and sort by (owner, size, status, key) goes into the database."],
    life: ["Photo and video apps commonly upload straight to object storage such as S3, Google Cloud Storage or Azure Blob.", "A shared download link that stops working after some days is often a signed link with an end time.", "A big download that goes on where it stopped works the same way: only the missing pieces are fetched.", "A parking ticket behind the windscreen: one car park, until 14:30. The guard only reads the ticket."],
    map: [["The office", "Your server"], ["The notebook", "The row in the database, <code>status</code>"], ["The storage hall", "Object storage (S3, GCS, Azure Blob)"], ["Shelf 2", "The key, <code>videos/2</code>"], ["The stamped pass", "The pre-signed link: key, <code>until</code>, signature"], ["A piece of the stage", "A part of a multipart upload"], ["\"That's all\"", "<code>complete()</code>, then an event to your server"]],
    limit: "The sizes and minutes are made up, and a failed trip here always costs the whole piece. Real clients send several parts at the same time. In S3, for example, every part gets its own signed link, your server usually makes the last call, and the parts are put together into one object. To change it later, you normally replace all of it. A real piece of a stage is gone from home once it's on the shelf. A file is copied.",
    pre: R`import hmac
from collections import defaultdict
SECRET = b"a word that only the server and the storage know"
rows, parts, objects = {"videos/1": {"owner": "Ben", "status": "READY"}}, defaultdict(dict), {}
def join(p): return [p[n] for n in sorted(p)]
class World:
    def __init__(self, n, bad):
        self.n, self.now, self.sent, self.went = n, 0, 0, []
        self.url = create_upload("you", 0)
        for p in range(1, bad): self.put(p)
        self.lost()
        self.now += 5
        for p in range(bad, n + 1): self.put(p)
    def key(self): return self.url[0]
    def home(self): return [p for p in range(1, self.n + 1) if p not in parts[self.key()]]
    def put(self, p):
        r = put_part(self.url, p, f"data {p}", self.now); self.went.append(r)
        if r == 200: self.now += 12 // self.n; self.sent += 600 // self.n
    def lost(self): self.went.append("lost"); self.now += 12 // self.n; self.sent += 600 // self.n
    def one(self, p):
        if p in self.home(): self.put(p)
    def send(self): self.home() and self.put(self.home()[0])
    def lose(self):
        if self.home(): self.lost() if self.now <= self.url[1] else self.send()
    def link(self): self.url = make_link(self.key(), self.now)
    def finish(self): self.went.append(complete(self.key(), self.n))
    def wait(self): self.now += 10
    def other(self): self.went.append(put_part(("videos/1",) + self.url[1:], 1, "x", self.now))
    def report(self): return [self.went, self.now, self.sent, sorted(parts[self.key()]), rows[self.key()]["status"]]`,
    py: ({ n, bad }, acts) => [`w = World(${n}, ${bad})`, ...acts.map(a => /^p\d$/.test(a) ? `w.one(${a[1]})` : `w.${a}()`), "RESULT = w.report()"].join("\n"),
    out: r => { const s = r.steps[r.steps.length - 1].s; return [s.went, s.t, s.moved, s.there, s.status]; },
  });
})();
}
// ==== hld.cap ====
{
// CAP and PACELC: two copies of one balance, a line that can be cut, and two rules the learner chooses.
(() => {
  const NE = ["North", "South"], NC = ["London", "Frankfurt"], WHO = ["Ana", "Ben"], TAKE = 80, ADD = 50, FIRST = 100;
  const co = t => `<code>${t}</code>`, m = v => (v < 0 ? "-£" : "£") + Math.abs(v), times = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const opt = (...L) => L.map(([e, c]) => ({ e, c: c === undefined ? e : c }));
  const same = s => s.b[0].bal === s.b[1].bal, notes = s => s.b[0].un.length + s.b[1].un.length;
  const once = (s, k, q) => s.asked[k] ? null : (s.asked[k] = 1, q);
  const log = (s, i, e, c, ans, cls) => { s.log.push({ k: s.n++, e, c, ans, cls }); s.now = i; s.out.push(ans.c); };
  const settle = s => { for (const i of [0, 1]) { for (const v of s.b[i].un) s.b[1 - i].bal += v; s.b[i].un = []; } };

  function change(s, i, amount, add, inp) {
    const me = s.b[i], ot = s.b[1 - i], N = NE[i], O = NE[1 - i], C = NC[i], D = NC[1 - i], P = WHO[i], out = amount < 0, v = Math.abs(amount), old = me.bal;
    const wantE = out ? `${P} wants to take ${m(v)} at ${N}` : `${P} pays in ${m(v)} at ${N}`, ask = out ? "take " + v : "pay in " + v;
    s.msgs = []; s.call = null;
    const say = (ans, cls) => { log(s, i, `${N}: ${ask}`, `${C}: change(${amount})`, ans, cls); s.msgs = [{ k: "r" + s.n, a: "n" + i, b: "p" + i, v: cls === "ok" ? "yes" : "no", cls }]; };
    if (!s.up && inp.cut === "refuse") {
      s.refused++; s.no++; say({ e: "no", c: "refused: no connection" }, "bad");
      return add([8, 9], s, `${wantE}. ${out ? `The book says ${m(old)}, but ${N} can't ask if ${O} has just paid some of it out.` : `Even that isn't written down, because ${O} couldn't be told.`} So ${P} is turned away.`, `${co("link_up")} is False and the rule is ${co('"refuse"')}. ${C} can't reach the other copy, so it gives an error instead of risking two different balances.`,
        out ? once(s, "refuse", { q: { e: `${wantE}. The book there says ${m(old)}, and the line is dead. What does ${N} do?`, c: `${C} holds ${m(old)}, the link is down and ON_CUT is "refuse". What does change(${amount}) return?` }, opts: opt([`Pays: the book says ${m(old)}`, "ok"], ["Turns them away", "refused: no connection"], [`Pays half of it`, "refused: not enough"]), a: 1, why: { e: `${m(old)} is only what ${N} knows. ${O} could be paying out the same money at this moment.`, c: "The local copy may no longer be the latest. Consistency means: no answer is better than a wrong one." } }) : null);
    }
    if (out && old + amount < 0) { s.refused++; say({ e: "no", c: "refused: not enough" }, "bad"); return add([8, 10, 11], s, `${wantE}, but the book at ${N} says ${m(old)}. That isn't enough, so the answer is no.${old !== s.truth ? ` (Really it's ${m(s.truth)}, but ${N} hasn't heard that.)` : ""}`, `${co(`${old} - ${v}`)} is below 0, so it's refused. This check only looks at ${C}'s own copy.`); }
    const before = s.truth; me.bal += amount; s.truth += amount;
    if (s.up && inp.fine === "wait") {
      s.waited++; s.now = i; s.call = i; s.msgs = [{ k: "c" + s.n, a: "n" + i, b: "n" + (1 - i), v: (amount > 0 ? "+" : "") + amount }];
      add([8, 10, 12, 13], s, `${wantE}. ${N} writes it down and phones ${O} first. ${P} has to wait until ${O} has written it down too.`, `${C} changes its own copy, then sends the change to ${D}. With ${co('"wait"')} the customer gets no answer yet: that's the latency you pay.`);
      ot.bal += amount; s.call = null; say({ e: "yes, after a call", c: "ok" }, "ok");
      return add([14, 17], s, `${O} has it as well. Now both books say ${m(me.bal)}, and only now does ${P} hear "done".`, `${D}'s copy has the change too, so ${co("ok")} goes back. Whoever reads next, on either side, sees ${m(me.bal)}.`);
    }
    const over = before >= 0 && s.truth < 0; me.un.push(amount); if (s.up && over) s.overFine = true; if (!s.up) s.cutBy[i] = true; s.differ = s.differ || !s.up && !same(s); say({ e: "yes, at once", c: "ok" }, "ok");
    const second = !s.up && out && ot.un.some(x => x < 0);
    add([8, 10, 12, 13, 16, 17], s, `${wantE}. ${out ? `The book there says ${m(old)}, so the answer is yes, at once.` : `${N} writes it in its own book, and the answer is yes, at once.`} ${over ? `But together the two branches have now given away more than there was.` : s.up ? `${N} will phone ${O} a bit later.` : `${N} keeps a note for ${O}, for when the line works again.`}`,
      `${out ? `${C} checks only its own copy (${m(old)})` : `${C} changes only its own copy`} and answers ${co("ok")} at once. ${co(`${amount}`)} goes into ${co("unsent")}: ${D} doesn't know about it yet.${over ? " The true balance is now below zero, and neither side can see it." : ""}`,
      second && old >= v ? once(s, "second", { q: { e: `${P} wants ${m(v)} at ${N}. A moment ago, ${WHO[1 - i]} took ${m(TAKE)} at ${O}. What does ${N} do?`, c: `${D} has just paid out ${TAKE}. Now ${C} gets change(${amount}). What does it return?` }, opts: opt([`It says no: not enough is left`, "refused: not enough"], [`It asks ${O} first`, "Nothing until the link is back"], [`It pays: its own book still says ${m(old)}`, "ok"]), a: 2, why: { e: `Nobody could tell ${N} about the first ${m(TAKE)}. Its rule is to keep serving with what it knows.`, c: `${C}'s copy still says ${m(old)}. The rule is "serve", so it answers from that copy.` } }) : null);
  }
  function read(s, i, add, inp) {
    const me = s.b[i], N = NE[i], O = NE[1 - i], C = NC[i], P = WHO[i], old = me.bal !== s.truth; s.msgs = []; s.call = null;
    const say = (ans, cls, v) => { log(s, i, `${N}: how much is there?`, `${C}: read()`, ans, cls); s.msgs = [{ k: "r" + s.n, a: "n" + i, b: "p" + i, v, cls }]; };
    if (!s.up && inp.cut === "refuse") { s.refused++; s.no++; say({ e: "can't say", c: "refused: no connection" }, "bad", "no"); return add([19, 20], s, `${P} asks ${N} how much is there. ${N} can't check with ${O}, so it says: "Sorry, I can't tell you right now."`, `The link is down and the rule is ${co('"refuse"')}. ${co("read")} gives an error, because the number might be old.`); }
    say({ e: m(me.bal) + (old ? ", old" : ""), c: String(me.bal) }, old ? "bad" : "ok", m(me.bal));
    const Q = s.up && s.b[1 - i].un.length ? once(s, "read", { q: { e: `${P} asks ${N}: "How much is there?" ${O} hasn't phoned yet. What does ${N} say?`, c: `The other side's change is still on its way. What does ${C}.read() return?` }, opts: opt([m(s.truth), String(s.truth)], [m(me.bal), String(me.bal)], ["Please wait", "Nothing, it waits"]), a: 1, why: { e: `${N} reads from its own book, and nobody has told it about the change. The line is fine, the answer is still old.`, c: "It answers from its own copy at once. That's fast, and it's stale: even without a partition you trade latency for consistency." } }) : null;
    add([19, 21], s, old ? `${P} asks how much is there. ${N} says ${m(me.bal)}, but really it's ${m(s.truth)}. ${N} isn't lying: it hasn't heard the news.` : `${P} asks how much is there. ${N} looks in its own book and says ${m(me.bal)}. That's right${s.up && inp.fine === "wait" ? `, because ${O} always phones before saying "done"` : s.up ? "" : `, but with a dead line ${N} can't be sure`}.`,
      old ? `${C} returns its own copy: ${me.bal}. The latest value is ${s.truth}, so this is a <b>stale read</b>.` : `${C} returns its own copy: ${me.bal}. It's the latest value${s.up && inp.fine === "wait" ? ", because no write is confirmed before both copies have it" : s.up ? "" : ", but during a partition it has no way to know"}.`, Q);
  }
  function tick(s, add) {
    const n = notes(s), L = [0, 1].flatMap(i => s.b[i].un.length ? [s.b[i].un.reduce((a, b) => a + b, 0)].map(v => ({ k: "t" + s.n++, a: "n" + i, b: "n" + (1 - i), v: (v > 0 ? "+" : "") + v })) : []).slice(0, 4); settle(s); s.msgs = L; s.now = null; s.out.push("sync");
    add(n ? [23, 24, 23] : [23, 23], s, n ? `Now the branches phone each other. Both books say the same again: ${m(s.b[0].bal)}.${s.b[0].bal < 0 ? " That's below zero: both paid out from the same money." : " Until this call, whoever asked at the wrong branch got an old number."}` : "The branches phone each other, but there's nothing new to tell.", n ? `${co("sync")} sends the ${co("unsent")} changes. Both copies say ${s.b[0].bal}: they are <b>eventually</b> the same.` : `${co("unsent")} is empty on both sides, so ${co("sync")} has nothing to do.`);
  }
  function link(s, add, inp) {
    s.msgs = []; s.call = null; s.now = null;
    if (s.up) { s.up = false; s.cutBy = [false, false]; s.no = 0; s.differ = !same(s); s.out.push("cut"); return add(null, s, `The phone line breaks. Both branches are open, but neither can hear the other. ${inp.cut === "refuse" ? "Their rule: no call, no deal." : "Their rule: keep serving with what your own book says."}`, `A <b>network partition</b>: both nodes run, but no message gets through. Now ${co("ON_CUT")} decides: ${inp.cut === "refuse" ? "refuse and stay consistent (CP)" : "answer and stay available (AP)"}.`); }
    const n = notes(s), was = s.b.map(b => b.bal), L = [0, 1].filter(i => s.b[i].un.length).map(i => { const v = s.b[i].un.reduce((a, b) => a + b, 0); return { k: "t" + s.n++, a: "n" + i, b: "n" + (1 - i), v: (v > 0 ? "+" : "") + v }; });
    settle(s); s.up = true; const served = s.cutBy[0] || s.cutBy[1], no = s.no; s.mended = { both: s.cutBy[0] && s.cutBy[1], ok: s.truth >= 0, kept: !s.differ && no > 0 }; s.msgs = L; s.out.push("mend");
    const v = s.b[0].bal, Q = n && was[0] === was[1] && was[0] !== v ? once(s, "mend", { q: { e: `Both books say ${m(was[0])}. The line works again and they tell each other everything. What do the books say then?`, c: `Both copies say ${was[0]}, each with changes in unsent. What do they say after sync()?` }, opts: opt([m(was[0])], [m(v)], [m(2 * was[0] - v)]), a: 1, why: { e: "They said the same only by chance. Each branch was missing what the other had done, and now that is added.", c: "Equal numbers don't mean that the copies agree. Each one still had to apply the other's changes." } }) : !n && no ? once(s, "price", { q: { e: "The line works again. How much work is it to make the two books equal?", c: "The link is back. What does sync() have to do on the two copies?" }, opts: opt(["The two books must be compared, page by page", "Compare the copies and pick one"], ["The money that was asked for must be taken off", "Apply the refused changes now"], ["None: they are still the same", "Nothing: unsent is empty on both sides"]), a: 2, why: { e: "Nobody was served, so nothing changed. The customers paid the price, not the books.", c: "A refused request changes nothing. CP pays during the partition, so there's nothing to repair after it." } }) : null;
    add(n ? [23, 24, 23] : [23, 23], s, `The line works again. ${n ? v < 0 ? `They swap notes, and both books say ${m(v)}. <b>More was paid out than there was</b>, though each branch looked in its book first.` : served ? `They swap notes, and both books say ${m(v)}. This time serving during the cut did no harm.` : `They pass on the news from before the cut, and both books say ${m(v)}.` : `There's nothing to pass on, because no book was changed.${no ? ` The price: ${no === 1 ? "once" : no === 2 ? "twice" : no + " times"}, a customer went away with nothing.` : " This cut did no harm."}`}${s.your ? "" : " Now it's your turn: cut the line again or change the rule."}`,
      n ? `${co("sync")} applies the changes on both sides: ${v}. ${v < 0 ? "Every single answer was allowed, but together they broke the rule \"never below 0\". Somebody must now repair that." : served ? "The changes could be added up, and nobody went below 0." : "These changes were accepted before the partition began."}` : `Both copies are still equal, so ${co("sync")} has nothing to do.${no ? ` The price of consistency was availability: ${times(no, "request")} refused.` : ""}`, Q);
  }
  const press = (s, k, add, inp) => k === "cut" ? link(s, add, inp) : k === "tick" ? (s.up ? tick(s, add) : add(null, s, "The line is dead, so no news can get through. Mend it first.", "No message gets through during a partition. Mend the link first.")) : k[0] === "r" ? read(s, +k[1], add, inp) : change(s, +k[1], k[0] === "t" ? -TAKE : ADD, add, inp);
  const script = inp => ["a0", "r1", ...(inp.fine === "later" ? ["tick"] : []), "cut", "t0", "t1", "cut"];
  const outOf = s => [s.out, s.b.map(b => b.bal), s.b.map(b => b.un)];

  PLAY({
    id: "hld.cap",
    name: { e: "The phone line is dead. Do you still pay out?", c: "CAP and PACELC with two replicas" },
    story: { e: "Ana and Ben share one account with £100. Each bank branch keeps its own book and phones the other about every change.", c: "One balance is kept on two nodes. The link between them can break." },
    task: { e: "Watch what goes wrong when the phone line is cut. Then cut it yourself, and try the other rule.", c: "Watch the copies split while the link is cut. Then cut it yourself, and try ON_CUT = refuse." },
    press: { e: "Press the line to cut or mend it. Press a branch to ask how much is there.", c: "Press the link to cut or mend it. Press a node to read from it." },
    watch: ({ cut, fine }) => fine === "later" ? { e: "The numbers under the two branches, also while the line still works. When are they different?", c: "The two balances, also while the link still works. When are they different?" }
      : cut === "refuse" ? { e: "The numbers under the two branches while the line is cut. Do they stay the same, and at what price?", c: "The two balances while the link is cut. Do they stay the same, and at what price?" }
        : { e: "The number under each branch while the line is cut. Which payments does it count, and which not?", c: "The number under each node while the link is cut. Which changes does it include, and which not?" },
    got: ({ cut, fine }) => cut === "refuse" ? fine === "wait" ? { e: "Both branches said no while the line was cut, so their books never went apart and nothing has to be repaired. The price was paid at once, by the people who needed their money.", c: "While the link was down, no write was accepted that the other copy couldn't see. So the copies never differed, and there's nothing to repair. The price is availability: errors, although both nodes run." }
        : { e: "Saying no kept the books safe while the line was cut. But before that, on a good day, Ben got an old number, because the call comes later. Good days need a rule of their own.", c: "<code>ON_CUT</code> only decides what happens during a partition. This one was safe (CP), but before it, on a healthy network, a read was stale (EL). That's why PACELC has a second half." }
      : fine === "wait" ? { e: "While the line is cut, a branch can say no, or say yes without knowing everything. Here both said yes. Each answer was right for its own book, and together they were wrong.", c: "During a partition, a node can refuse, or answer without the other side's writes. Here both answered (AP). Each check was right for its own copy, and together they broke \"never below 0\"." }
        : { e: "Nobody has to wait, and nobody is sent away because of a dead line. The price: a book can be out of date on any normal day, not only when the line is cut.", c: "No request waits and none is refused because of the link (AP and EL). The price is consistency: a copy can be stale on a healthy network too, not only during a partition." },
    quiz: { q: { e: "An account has £200, and both books say so. Then the line is cut. Which rule lets both branches go on paying, but never more than £200 together?", c: "The balance is 200 on both nodes. Then the link is cut. Which rule lets both nodes accept withdrawals, but never brings the true balance below 0?" },
      opts: [{ e: "Each branch pays out at most £100 in total", c: "Each node pays out at most 100 in total" }, { e: "Each branch looks in its own book before it pays", c: "Each node checks its own copy before it pays" }, { e: "Only the branch that is asked first pays", c: "Only the node that is asked first pays" }], a: 0,
      why: { e: "The branches can't ask each other, so the limits must be fixed before the cut: £100 and £100 is never more than £200. A branch's own book doesn't show what the other one paid, and nobody knows who was asked first.", c: "No node sees the other's withdrawals, so the limits must be fixed before the cut: 100 + 100 is never more than 200. A node's own copy doesn't show what the other one paid, and no node knows who was asked first." } },
    start: { cut: "serve", fine: "wait" },
    inputs: [
      { k: "cut", n: { e: "When the line is dead", c: "ON_CUT" }, t: "pick", opts: [["serve", { e: "Keep serving", c: "serve (AP)" }], ["refuse", { e: "Say no", c: "refuse (CP)" }]] },
      { k: "fine", n: { e: "When the line works", c: "ON_FINE" }, t: "pick", opts: [["wait", { e: "Phone first", c: "wait (EC)" }], ["later", { e: "Phone later", c: "later (EL)" }]] },
    ],
    restart: true,
    tries: [
      { n: { e: "The same day, but say no", c: "The same requests with CP" }, inp: { cut: "refuse", fine: "wait" } },
      { n: { e: "Never make anyone wait", c: "AP and low latency" }, inp: { cut: "serve", fine: "later" } },
    ],
    random: r => ({ cut: r() < .5 ? "serve" : "refuse", fine: r() < .5 ? "wait" : "later" }),
    hint: { e: "Press the line to cut or mend it. Press a branch to ask how much is there. A new rule replays the same day.", c: "Press the link to cut or mend it. Press a node to read from it. A new rule replays the same requests." },
    code: ({ cut, fine }) => `ON_CUT = "${cut}"${cut === "serve" ? "      # or refuse" : "     # or serve"}
ON_FINE = "${fine}"${fine === "wait" ? "      # or later" : "     # or wait"}

class Replica:
    def __init__(self, balance):
        self.balance, self.unsent = balance, []
    def change(self, amount, other, link_up):
        if not link_up and ON_CUT == "refuse":
            return "refused: no connection"
        if amount < 0 and self.balance + amount < 0:
            return "refused: not enough"
        self.balance += amount
        if link_up and ON_FINE == "wait":
            other.balance += amount
        else:
            self.unsent.append(amount)
        return "ok"
    def read(self, link_up):
        if not link_up and ON_CUT == "refuse":
            return "refused: no connection"
        return self.balance
    def sync(self, other):
        while self.unsent:
            other.balance += self.unsent.pop(0)`,
    run(inp, add) {
      const s = { up: true, b: [{ bal: FIRST, un: [] }, { bal: FIRST, un: [] }], truth: FIRST, n: 1, now: null, call: null, msgs: [], log: [], out: [], refused: 0, waited: 0, asked: {}, cutBy: [false, false], mended: null, overFine: false, differ: false, no: 0, your: false };
      add(null, s, `Both books say £100, and the line works. ${inp.fine === "wait" ? "The rule: phone the other branch before you tell the customer \"done\"." : "The rule: answer the customer at once and phone the other branch later."}`, `Two replicas, both with ${co("balance = 100")}. ${inp.fine === "wait" ? "A write is confirmed only when both have it." : "A write is confirmed at once, and copied afterwards."}`);
      for (const k of script(inp)) press(s, k, add, inp);
      s.your = true;
      return outOf(s);
    },
    acts: (s, { inp }) => [
      { k: "t0", n: { e: "North: take 80", c: "London -80" }, ic: "minus" }, { k: "t1", n: { e: "South: take 80", c: "Frankfurt -80" }, ic: "minus" },
      { k: "a0", more: true, n: { e: "North: add 50", c: "London +50" }, ic: "plus", off: s.truth > 900 }, { k: "a1", more: true, n: { e: "South: add 50", c: "Frankfurt +50" }, ic: "plus", off: s.truth > 900 },
      { k: "cut", n: s.up ? { e: "Cut the line", c: "Cut the link" } : { e: "Mend the line", c: "Mend the link" }, ic: s.up ? "close" : "tool" },
      ...(inp.fine === "later" ? [{ k: "tick", more: true, n: { e: "Phone now", c: "sync()" }, ic: "sync", off: !s.up }] : []),
    ],
    act: (s, k, add, inp) => { s.your = true; press(s, k, add, inp); },
    tap: k => ({ act: k }),
    draw(s, { code: C }) {
      const N = C ? NC : NE, X = [76, 284], nodes = [], edges = [{ a: "n0", b: "n1", k: "line", v: !s.up ? "cut" : s.msgs.some(x => x.b[0] === "n") ? undefined : C ? "link" : "phone", tap: "cut", lbl: s.up ? "The line works. Press to cut it" : "The line is cut. Press to mend it", cls: s.up ? (s.call !== null ? "on" : "") : "bad" }];
      for (const i of [0, 1]) {
        const b = s.b[i], un = b.un.length ? `${C ? "unsent" : "to pass on"}: ${b.un.length > 2 ? b.un.length + " changes" : b.un.map(v => (v > 0 ? "+" : "") + v).join(", ")}` : "";
        nodes.push({ k: "p" + i, x: X[i], y: 30, pic: i ? "man" : "woman", lab: "right", v: WHO[i], cls: s.now === i ? "on" : "" }, { k: "n" + i, x: X[i], y: 152, pic: C ? "database" : "bank", pw: 62, v: `${N[i]}: ${m(b.bal)}`, sub: un, cls: s.now === i ? "on" : "", tap: "r" + i, lbl: `${N[i]}: ${m(b.bal)}${un ? ", " + un : ""}. Press to ask how much is there` });
        edges.push({ a: "p" + i, b: "n" + i, k: "w" + i, cls: "dim" });
      }
      return [
        { t: "graph", h: 222, mw: 480, alt: C ? "Two replicas and the link between them" : "Two bank branches, their books and the line between them", nodes, edges, msgs: s.msgs },
        { t: "vars", items: [C ? ["latest value", notes(s) ? "not on both sides" : m(s.truth), !notes(s) && s.truth < 0 ? "bad" : ""] : ["Really left", notes(s) ? "nobody knows" : m(s.truth), !notes(s) && s.truth < 0 ? "bad" : ""]] },
        { t: "vars", more: true, items: C ? [["refused", s.refused], ["waited for a copy", s.waited]] : [["Got a no", s.refused], ["Had to wait", s.waited]] },
        { t: "lines", more: true, prose: true, cap: C ? "Last requests" : "The last customers", items: s.log.slice(-3).map(x => ({ k: x.k, v: C ? x.c : x.e, sub: C ? x.ans.c : x.ans.e, cls: x.cls === "bad" ? "bad" : "" })), empty: C ? "none yet" : "nobody yet" },
      ];
    },
    goals: [
      { n: { e: "Let somebody ask for money during a cut, and keep the two books the same until the line is mended", c: "Get a request during a partition, and keep the two copies equal until the link is mended" }, ok: x => x.end && x.s.up && !!x.s.mended && x.s.mended.kept, by: { inp: { cut: "refuse", fine: "wait" } } },
      { n: { e: "Keep serving: say yes at both branches during a cut, and mend it with £0 or more left", c: "AP: accept writes on both sides of a cut, and mend it with a balance of 0 or more" }, ok: x => x.inp.cut === "serve" && !!x.s.mended && x.s.mended.both && x.s.mended.ok && x.s.up, by: { inp: { cut: "serve", fine: "wait" }, acts: ["cut", "a0", "a1", "cut"] } },
      { n: { e: "Pay out more than there is while the line works", c: "Get the true balance below 0 without a partition" }, ok: x => x.s.overFine && x.acts.length > 0, by: { inp: { cut: "serve", fine: "later" }, acts: ["a0", "a0", "tick", "t0", "t1"] } },
    ],
    think: ["Lines do break, so \"no cuts\" isn't something you can choose. Ask instead: <b>what should each side do while they can't talk?</b>", "Decide for each kind of request. Paying in can be added up later. Paying out can't be taken back.", "Ask what's worse: <b>an error, or a wrong answer</b>? For money and seats it's the wrong answer. For likes it's the error.", "Even on a good day, \"wait for the other copy\" is slower and \"tell it later\" can be out of date."],
    life: ["Two people share a shopping list on their phones. Without a signal both can add things, and the lists are joined later.", "Selling the last seat of a show at two desks: without contact, one desk has to stop selling.", "Like counts may differ for a while between two people looking at the same post. Nobody is harmed by that."],
    map: [["A branch with its own book", "A replica with its own <code>balance</code>"], ["The phone line breaks", "A network partition (P)"], ["Say no", "Consistency (CP): <code>ON_CUT = \"refuse\"</code>"], ["Keep serving", "Availability (AP): <code>ON_CUT = \"serve\"</code>"], ["Phone first, the customer waits", "Else, consistency (EC): more latency"], ["Phone later", "Else, latency (EL): stale reads are possible"], ["Notes to pass on", "<code>unsent</code>, applied by <code>sync</code>"]],
    limit: "There are only two copies here, so neither side has a majority and both must refuse. With three or more, the side that still reaches most of them can go on. Real banks don't work exactly like this either: some let cash machines pay small sums without a connection and sort it out later.",
    py: (inp, acts) => `b = [Replica(${FIRST}), Replica(${FIRST})]
up, out = True, []
for k in ${JSON.stringify(script(inp).concat(acts))}:
    if k == "cut": up = not up
    if k in ("cut", "tick"):
        if up: b[0].sync(b[1]); b[1].sync(b[0])
        if k == "cut" or up: out.append("sync" if k == "tick" else "mend" if up else "cut")
        continue
    me, other = b[int(k[1])], b[1 - int(k[1])]
    out.append(str(me.read(up)) if k[0] == "r" else me.change(-${TAKE} if k[0] == "t" else ${ADD}, other, up))
RESULT = [out, [x.balance for x in b], [x.unsent for x in b]]`,
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
}
// ==== hld.consistenthash ====
{
// Consistent hashing: which parcel firm serves which house on a ring road, and how many houses change when a firm opens or closes.
(() => {
  const ALL = ["A", "B", "C", "D", "E"], KEYS = ["ivy", "hal", "vera", "oli", "dee", "gia", "sue", "ugo", "cho", "wes"], N = KEYS.length;
  const h = t => { let c = -1; for (const ch of t) { c ^= ch.charCodeAt(0); for (let k = 0; k < 8; k++) c = c & 1 ? c >>> 1 ^ 0xEDB88320 : c >>> 1; } return ((c ^ -1) >>> 0) % 100; };
  const HOUSE = KEYS.map(h), nameAt = Object.fromEntries(HOUSE.map((n, i) => [n, KEYS[i]]));          // 5, 15, 21, 32 ... 95
  const src = R`def h(text):  # a place from 0 to 99
    return crc32(text.encode()) % 100

def by_modulo(key, servers):
    return servers[h(key) % len(servers)]

class Ring:
    def __init__(self, vnodes):
        self.vnodes = vnodes
        self.points = []  # sorted (place, server)

    def add(self, s):
        for i in range(1, self.vnodes + 1):
            place = h(f"cache-server-{s}#{i}")
            insort(self.points, (place, s))

    def remove(self, s):
        self.points = [p for p in self.points if p[1] != s]

    def owner(self, key):
        i = bisect_left(self.points, (h(key),))
        # past the last point? then start again at the first
        return self.points[i % len(self.points)][1]`;
  const at = (...T) => T.map(t => src.split("\n").findIndex(l => l.includes(t)) + 1);
  const MOD = at("return servers["), ADD = at("for i in range", "place = h(", "insort("), DEL = at("if p[1] != s"), OWN = at("i = bisect_left", "return self.points[");
  const code = t => `<code>${t}</code>`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], houses = n => n === 1 ? "1 house" : n + " houses", keys = n => n === 1 ? "1 key" : n + " keys";
  const points = (up, vn) => up.flatMap(s => Array.from({ length: vn }, (_, i) => [h(`cache-server-${s}#${i + 1}`), s, i + 1])).sort((a, b) => a[0] - b[0]);
  const byMod = up => HOUSE.map(n => up[n % up.length]);
  const byRing = (up, vn) => { const P = points(up, vn); return HOUSE.map(n => (P.find(p => p[0] >= n) || P[0])[1]); };
  const own = s => s.rule === "mod" ? s.mod : s.ring;
  const differ = (a, b) => a.filter((x, i) => x !== b[i]).length;
  // one change: work both rules out again and count who has a new firm
  function change(s, up, vn) {
    const m = byMod(up), r = byRing(up, vn);
    if (s.mod) { s.was = { mod: s.mod, ring: s.ring }; s.moves = [differ(m, s.mod), differ(r, s.ring)]; }
    s.up = up; s.vn = vn; s.mod = m; s.ring = r; s.walk = null; s.log.push([m, r]);
  }
  const load = (s, f) => own(s).filter(x => x === f).length, full = s => s.up.reduce((b, f) => load(s, f) > load(s, b) ? f : b, s.up[0]);
  const count = (s, f) => { const n = {}; const w = s.was[s.rule === "mod" ? "mod" : "ring"], o = own(s); o.forEach((x, i) => { if (w[i] === f && x !== f) n[x] = (n[x] || 0) + 1; }); return n; };

  // ---------- places in the picture ----------
  const RX = 102, RY = 64, CX = 180, CY = 137, rad = p => p / 100 * 2 * Math.PI, spot = (p, a, b) => [CX + a * Math.sin(rad(p)), CY - b * Math.cos(rad(p))];
  const SIDE = { 95: 97, 15: 14, 21: 22 }, place = n => SIDE[n] || n;          // three houses stand a little aside, so that no two overlap
  // shops that would lie on each other are moved apart a little. None ever passes another shop or a house: the picture has to show the real owner
  function apart(P, r) {
    const q = P.map(p => p[0]), L = q.length, lim = P.map(([p]) => { const a = HOUSE.filter(n => n <= p), b = HOUSE.find(n => n > p); return [a.length ? place(a[a.length - 1]) : place(95) - 100, b ? place(b) : place(5) + 100]; });
    for (let t = 0; t < 300 && L > 1; t++) {
      for (let i = 0; i < L; i++) {
        const j = (i + 1) % L, gap = (q[j] - q[i] + 200) % 100, m = rad(q[i] + gap / 2), need = (2 * r + 1) / (rad(1) * Math.hypot(RX * Math.cos(m), RY * Math.sin(m)));
        if (gap < need && gap < 50) { q[i] -= (need - gap) / 2; q[j] += (need - gap) / 2; }
      }
      lim.forEach(([a, b], i) => { q[i] = Math.min(b - 1, Math.max(a + 1, q[i])); });
    }
    return q;
  }

  const RULE = "Switch the rule", SHOPS = { e: "1 or 3 shops", c: "1 or 3 vnodes" };

  PLAY({
    id: "hld.consistenthash",
    name: { e: "Which parcel firm serves your house?", c: "Consistent hashing against modulo" },
    story: { e: "A rule says which parcel firm serves each house on a ring road. When a house changes firm, its waiting parcels must be moved.", c: "A rule spreads ten <b>keys</b> over a few <b>cache servers</b>. A key that moves to another server is a cache miss." },
    task: { e: "Say how many houses change firm when one firm opens or closes. Then open and close firms yourself.", c: "Say how many keys move when one server joins or leaves. Then add and remove servers yourself." },
    press: { e: "Press a firm's card to close it. Press a closed one to open it.", c: "Press a server's card to remove it. Press one that is off to add it." },
    watch: { e: "Two rules are tried. With each one: how many houses get an arrow, like A→B? It means a new firm.", c: "Two rules are tried. With each one: how many keys get an arrow, like A→B? It means a new server." },
    got: { e: "When one firm opens or closes, counting off gives most houses a new firm. On the ring, only the houses right before its shop get a new one. With many small shops for each firm, several others share that change.", c: `When one server comes or goes, ${code("h(key) % N")} moves most keys. On a <b>hash ring</b>, only the keys right before the new or lost point move. With many <b>virtual nodes</b> for each server, the other servers share that change.` },
    quiz: { q: { e: "In another town, no firm ever opens or closes. Which rule is the better choice there?", c: "The number of servers never changes. Which rule is the better choice then?" },
      opts: [{ e: "The ring: all firms get equally many houses", c: "The ring: it spreads the keys more evenly" }, { e: "The ring: every house gets the nearest shop", c: "The ring: it finds the server in fewer steps" }, { e: "Counting off: it's easier", c: "h(key) % N: it's simpler" }], a: 2,
      why: { e: "The ring is good for one thing: few houses change when a firm comes or goes. If that never happens, the easy rule is enough. A ring doesn't give equal shares by itself, and the next shop clockwise isn't always the nearest.", c: "The ring pays off when N changes, because few keys move then. With a fixed N, one modulo is enough. The ring has to search a sorted list, and its arcs share out the keys less evenly than a good hash with <code>% N</code> does." } },
    start: {},
    hint: { e: "Both rules are counted at every change. Open <b>Details</b> to compare the two numbers.", c: "Both rules are counted at every change. Open <b>Details</b> to compare the two numbers." },
    code: src,
    run(_, add) {
      const s = { up: [], vn: 1, rule: "mod", log: [] };
      change(s, ["A", "B", "C"], 1);
      add(at("return crc32").concat(MOD), s, `Three firms share the houses by counting off: number 0 is A, 1 is B, 2 is C, 3 is A again, and so on. The letter under each house is its firm.`, `Ten keys, each shown as its hash ${code("h(key)")}. The rule is ${code("h(key) % 3")}: 0 is server A, 1 is B, 2 is C.`);
      change(s, ["A", "B", "C", "D"], 1);
      add(MOD, s, `Count off with four letters and nearly every number lands on another one. ${s.moves[0]} of 10 houses have a new firm, although only one firm came.`, `${code("% 3")} became ${code("% 4")}, so ${s.moves[0]} of 10 keys now belong to another server. For a cache, that's ${s.moves[0]} of 10 lookups that find nothing.`,
        { q: { e: "Firm D opens. The houses are counted off again, now with four letters. How many of the 10 houses get a different firm?", c: "Server D is added, so the rule is now h(key) % 4. How many of the 10 keys change server?" }, opts: ["2 or 3", "About half", "Almost all"], a: 2, why: { e: "A fair share for D would be 2 or 3 houses. But counting off with four letters shifts nearly everybody, also between the old firms.", c: "A key stays only if h % 3 and h % 4 are the same number. That's true for only 3 numbers out of every 12, and the share shrinks when there are more servers." } });
      s.rule = "ring"; change(s, ["A", "B", "C"], 1); s.moves = s.was = null;
      add(OWN, s, "Now a new rule, again with three firms. Each has one parcel shop on the road. From your house you walk clockwise, and the first shop you meet is yours.", `Now the ring. Every server gets a place too, ${code("h(\"cache-server-A#1\") = 59")}. A key belongs to the first server clockwise from it.`);
      s.walk = 64;
      add(OWN, s, "From house 64, you meet no shop until B at 90. A at 59 is much closer, but it lies behind you, and nobody walks backwards.", `${code("bisect_left")} finds the first point that isn't smaller than 64: that's (90, B). Distance doesn't matter, only the direction.`,
        { q: { e: "The shops are A at 59, B at 90 and C at 25. Who serves house 64?", c: `Points: (25, C), (59, A), (90, B). What does owner("ugo") return, with h("ugo") = 64?` }, opts: [{ e: "Firm A", c: "A" }, { e: "Firm B", c: "B" }, { e: "Firm C", c: "C" }], a: 1, why: { e: "Always clockwise. A is only 5 numbers away, but on the wrong side.", c: "The rule is \"next one clockwise\", not \"nearest\"." } });
      s.walk = 95;
      add(OWN, s, "From house 95, you meet no shop up to 99. But the road is a ring, so you walk on past 0 and reach C at 25.", `No point is 95 or more, so ${code("i")} is 3. ${code("3 % 3 = 0")} leads back to the first point: C.`);
      change(s, ["A", "B", "C", "D"], 1);
      add(ADD.concat(OWN), s, `D's shop stands at 12. Only people from the houses between B and D meet it first: ${s.moves[1]} houses. Everyone else still walks to the same shop as before.`, `D lands at 12 and takes only the keys between B (90) and itself: ${s.moves[1]} of 10. With ${code("% N")}, the same change moved ${s.moves[0]}.`,
        { q: { e: "Now D opens again, with a shop at 12. How many houses change this time?", c: "Now D joins the ring at 12. How many keys move this time?" }, opts: ["9, like before", "2", "None"], a: 1, why: { e: "A new shop can only catch people who walk past it: here, those between B at 90 and D at 12.", c: "A new point cuts one arc in two. Keys on all other arcs keep their owner." } });
      change(s, ["A", "B", "D"], 1);
      add(DEL.concat(OWN), s, `The people from C's houses just walk on, and the next shop is A for all of them. Now A serves ${load(s, "A")} of 10 houses.`, `C's keys all go to the next point, A. That's few moves, but A now holds ${load(s, "A")} of 10 keys. In a real cache, A might break next.`,
        { q: { e: "C closes. Who gets C's houses?", c: "C is removed. Which server gets its keys?" }, opts: [{ e: "A gets them all", c: "A gets them all" }, { e: "A, B and D share them", c: "A, B and D share them" }, { e: "All houses are given out again", c: "All keys are mapped again" }], a: 0, why: { e: "Everybody walks on to the next shop. With one shop for each firm, that's the same one for all of them.", c: "One point for each server means one neighbour, and that neighbour takes everything." } });
      change(s, ["A", "B", "C", "D"], 1); change(s, ["A", "B", "C", "D"], 3); s.moves = s.was = null;
      add(ADD.concat(OWN), s, "C is back, and every firm now runs 3 small shops in different places. The stretches of road are shorter and more mixed, so each firm gets 2 or 3 houses.", `C is back, and each server now has 3 <b>virtual nodes</b>: A#1, A#2, A#3 and so on. Many small arcs even out the load: 2 or 3 keys each.`);
      change(s, ["A", "B", "D"], 3);
      add(DEL.concat(OWN), s, `C closes again. This time its houses are split between ${and(Object.keys(count(s, "C")).sort())}, and nobody has more than ${load(s, full(s))}. Your turn: press a firm to close or open it.`, `C leaves again, but its 3 arcs have different neighbours, so ${and(Object.keys(count(s, "C")).sort())} share its keys. The fullest server holds ${load(s, full(s))}. Your turn: press a server.`);
      return s.log;
    },
    acts: s => [
      s.rule === "ring" ? { k: "mod", n: RULE, ic: "repeat" } : { k: "ring", n: RULE, ic: "repeat" },
      s.vn === 1 ? { k: "vn3", n: SHOPS, ic: "sliders" } : { k: "vn1", n: SHOPS, ic: "sliders" },
    ],
    tap: k => ({ act: k }),
    act(s, k, put, inp, o) {   // o.skipped: they pressed before the example had finished playing
      const E0 = o && o.skipped ? "The example was played to its end first. " : "", add = (l, st, e, c) => put(l, st, E0 + e, E0 + c);
      const ringOnly = s.rule === "mod" ? { e: " It makes no difference while the houses are counted off.", c: " As long as modulo decides, it changes nothing." } : { e: "", c: "" };
      s.walk = null;
      if (k === "mod" || k === "ring") {
        s.rule = k; s.was = s.moves = null; const f = full(s);
        return add(k === "mod" ? MOD : OWN, s, k === "mod" ? `Back to counting off: ${s.up.join(", ")}. Firm ${f} is the fullest, with ${houses(load(s, f))}. With thousands of houses, the shares would be fair. Now open or close a firm.` : `Now the next shop clockwise counts. Firm ${f} is the fullest, with ${houses(load(s, f))}. Now open or close a firm.`,
          k === "mod" ? `Now ${code(`h(key) % ${s.up.length}`)} decides. With thousands of keys the load would be even; here ${f} has the most, ${keys(load(s, f))}. Add or remove a server and count the moves.` : `Now ${code("ring.owner(key)")} decides. Server ${f} holds the most: ${keys(load(s, f))}. Add or remove one and count the moves.`);
      }
      if (k === "vn1" || k === "vn3") {
        const n = +k[2]; change(s, s.up, n); const f = full(s);
        return add(ADD.concat(OWN), s, (n === 3 ? "Every firm now runs 3 small shops along the road." : "Every firm is back to one shop.") + (ringOnly.e || ` The fullest is ${f}, with ${houses(load(s, f))}. ${s.moves[1] ? `This moves ${houses(s.moves[1])} too, so a town should choose the number at the start.` : "No house had to change."}`),
          `${n === 3 ? "Three virtual nodes" : "One point"} for each server.` + (ringOnly.c || ` The most loaded is ${f}, with ${keys(load(s, f))}. ${s.moves[1] ? `Changing the number moves keys as well (${s.moves[1]} here), so choose it at the start.` : "No key moved."}`));
      }
      const f = k[1], open = s.up.includes(f);     // "+D" opens firm D, "-D" closes it
      if (open === (k[0] === "+")) { s.was = s.moves = null; return add(null, s, `${f} is already ${open ? "open" : "closed"} there. Press ${f} again if you want to ${open ? "close" : "open"} it.`, `${f} is already ${open ? "on" : "off"} there. Press ${f} again to ${open ? "remove" : "add"} it.`); }
      if (open && s.up.length === 1) { s.was = s.moves = null; return add(null, s, `${f} is the only firm left. If it closes, nobody brings parcels at all. Open another one first.`, `${f} is the last server. Without it, every key has no owner. Add another server first.`); }
      const before = load(s, f), L0 = s.up.length;
      change(s, open ? s.up.filter(x => x !== f) : s.up.concat(f), s.vn);
      const [m, r] = s.moves, w = count(s, f), heirs = Object.keys(w).sort(), mod = s.rule === "mod", mine = load(s, f);
      if (mod) add(MOD, s, `${f} ${open ? "closes" : "opens"}, so the houses are counted off with ${s.up.length === 1 ? "1 letter" : s.up.length + " letters"} instead of ${L0}. ${m ? `${houses(m)} of 10 ${m === 1 ? "has" : "have"} a new firm, ${m === (open ? before : mine) ? `exactly those ${open ? `that were with ${f}` : `that ${f} got`}. There's no third firm to mix up` : `though ${open ? `only ${before} ${before === 1 ? "was" : "were"} with ${f}` : `${f} got only ${mine}`}`}.` : "By luck, nobody has to change."}`, `${code(`% ${L0}`)} becomes ${code(`% ${s.up.length}`)}: ${keys(m)} of 10 moved. ${m === (open ? before : mine) ? `This time that's no more than needed, since no other server is there to be mixed up.` : open ? `Only ${keys(before)} ${before === 1 ? "was" : "were"} on ${f}; the rest moved for nothing.` : `${f} received only ${mine}; the rest moved between old servers.`}`);
      else if (open) add(DEL.concat(OWN), s, before ? `${f} closes. From its ${before === 1 ? "house" : before + " houses"}, people walk on to the next shop: ${heirs.length === 1 ? `${heirs[0]}${before > 1 ? " gets them all" : ""}` : and(heirs) + " share them"}. Counting off would have moved ${m}.` : `${f} closes. It served nobody, so nobody has to change. Counting off would have moved ${houses(m)}.`, before ? `${f} leaves, and only its own ${keys(before)} ${before === 1 ? "moves" : "move"}, to ${and(heirs)}. ${code("% N")} would have moved ${m}.` : `${f} held no keys, so nothing moves. ${code("% N")} would have moved ${m}.`);
      else add(ADD.concat(OWN), s, r ? `${f} opens. For ${houses(r)}, ${s.vn > 1 ? "one of its shops" : "its shop"} is the next one now. All the others keep their firm. Counting off would have moved ${m}.` : `${f} opens, but nobody meets ${s.vn > 1 ? "any of its shops" : "its shop"} first, so it has nothing to do. With so few houses, that's chance.`, r ? `${f} joins and takes ${keys(r)} from the next points clockwise. Nothing else moves. ${code("% N")} would have moved ${m}.` : `${f} joins, but no key lies just before ${s.vn > 1 ? "its points" : "its point"}. More virtual nodes make such bad luck rarer.`);
    },
    draw(s, { code: C }) {
      const O = own(s), W = s.was && s.was[s.rule], ring = s.rule === "ring", P = points(s.up, s.vn), r = s.vn > 1 ? 10 : 15, q = apart(P, r), nodes = [], edges = [];
      // the road, in 40 short pieces. An arrow now and then shows the way
      for (let i = 0; i < 40; i++) { const [x, y] = spot(i * 2.5, RX, RY); nodes.push({ k: "r" + i, x, y, hide: true, v: "" }); edges.push({ a: "r" + i, b: "r" + (i + 1) % 40, dir: ring && i % 10 === 4, cls: ring ? "" : "dim" }); }
      if (ring) P.forEach((p, i) => { const [x, y] = spot(q[i], RX, RY); nodes.push({ k: p[1] + p[2], x, y, r, v: p[1], cls: "seen" }); });
      HOUSE.forEach((n, i) => { const [x, y] = spot(place(n), 157, 120), moved = W && W[i] !== O[i]; nodes.push({ k: "h" + n, x, y, ...(C ? { r: 14 } : { pic: "house", pw: 28 }), v: n, sub: moved ? `${W[i]}→${O[i]}` : O[i], cls: s.walk === n ? "on" : moved ? "bad" : "" }); });
      if (s.walk !== null && s.walk !== undefined && ring) {
        const j = Math.max(0, P.findIndex(p => p[0] >= s.walk)), from = place(s.walk), to = (q[j] - from + 200) % 100 - 5.5, n = Math.max(2, Math.round(to / 3));
        for (let i = 0; i <= n; i++) { const [x, y] = spot(from + to * i / n, RX, RY); nodes.push({ k: "w" + i, x, y, hide: true, v: "" }); if (i) edges.push({ a: "w" + (i - 1), b: "w" + i, cls: "on", dir: i === n }); }
      }
      nodes.push({ k: "mid", x: CX, y: CY, box: true, v: ring ? (C ? "next clockwise" : "walk clockwise") : C ? `h(key) % ${s.up.length}` : `count off ${s.up.join(" ")}`, cls: "wait" });
      const M = s.moves;
      return [
        { t: "graph", h: 290, mw: 500, alt: C ? "Keys and servers on a hash ring from 0 to 99" : "Ten houses and the parcel shops on a ring road", nodes, edges },
        { t: "cells", half: true, can: C ? "Press a server to add or remove it" : "Press a firm to open or close it", cap: C ? "Keys on each server" : "Houses of each firm", items: ALL.map(f => { const up = s.up.includes(f), n = load(s, f); return { k: f, pic: C ? "server" : "truck", v: f, sub: up ? n : C ? "off" : "closed", cls: !up ? "wait" : n > 4 ? "bad" : "seen", tap: (up ? "-" : "+") + f, lbl: `${C ? "Server" : "Firm"} ${f}, ${up ? (C ? keys(n) : houses(n)) : "closed"}. Press to ${up ? (C ? "remove" : "close") : C ? "add" : "open"} it` }; }) },
        { t: "bars", half: true, more: true, cap: C ? "Keys that moved at the last change" : "Houses that changed firm, last time", max: N, items: [{ k: "m", n: C ? "h(key) % N" : "Count off", v: M ? M[0] : 0, show: M ? `${M[0]} of 10` : "–", cls: ring ? "" : "on" }, { k: "r", n: C ? "Ring" : "Clockwise", v: M ? M[1] : 0, show: M ? `${M[1]} of 10` : "–", cls: ring ? "on" : "" }] },
      ];
    },
    goals: [
      { n: { e: "Walking clockwise: close one firm so that its houses are shared by three others", c: "On the ring: remove one server so that three others share its keys" }, ok: x => { const f = (x.acts[x.acts.length - 1] || "")[1]; return x.s.rule === "ring" && !!x.s.was && /^-/.test(x.acts[x.acts.length - 1] || "") && !x.s.up.includes(f) && Object.keys(count(x.s, f)).length > 2; }, by: { acts: ["+E", "-A"] } },
      { n: { e: "Give one single firm 6 houses or more, while at least three others are open", c: "Load one server with 6 keys or more while at least three others are up" }, ok: x => x.acts.length > 0 && x.s.up.length > 3 && load(x.s, full(x.s)) >= 6, by: { acts: ["+E", "vn1"] } },
      { n: { e: "All five firms open, and none has more than 3 houses. Walking clockwise only", c: "All five servers on the ring, and none holds more than 3 keys" }, ok: x => x.acts.length > 0 && x.s.rule === "ring" && x.s.up.length === 5 && load(x.s, full(x.s)) <= 3, by: { acts: ["+C", "+E"] } },
    ],
    think: ["Ask of every way to share things out: <b>what moves when the number of helpers changes?</b> A rule that is fair today can be terrible on the day you grow.", "Put the things and the helpers <b>on the same line or ring</b>. Then a newcomer only touches its neighbours.", "One place for each helper leaves the sizes to luck. <b>Many small places</b> even out the luck, and a stronger helper can have more of them."],
    life: ["Cassandra, a database that runs on many machines, uses a ring like this to decide which machine keeps which rows.", "Many clients for the cache Memcached choose the server this way, so one lost server doesn't empty the whole cache.", "Some load balancers use it so that most users stay with the same server, even when servers come and go."],
    map: [["A house", "A key, placed at <code>h(key)</code>"], ["A parcel firm", "A cache server"], ["A shop on the road", "A point on the ring: <code>(place, server)</code>"], ["Counting off", "<code>by_modulo</code>: hash % N"], ["Walking clockwise to the next shop", "<code>Ring.owner</code>"], ["Three small shops for one firm", "Virtual nodes, <code>vnodes=3</code>"], ["Carrying parcels to a new firm", "A cache miss, or data that must be copied"]],
    limit: "Real rings have far more than 100 places, and many systems give each server between ten and a few hundred virtual nodes. So the shares come out much more even than with 10 houses. Databases also keep copies of each key on the next two or three different servers clockwise. Houses and shops that would overlap are drawn slightly apart.",
    pre: R`from zlib import crc32
from bisect import bisect_left, insort
KEYS = "${KEYS.join(" ")}".split()
class Town:
    def __init__(self): self.up, self.vn, self.log = [], 1, []
    def snap(self):
        ring = Ring(self.vn)
        for s in self.gone + self.up: ring.add(s)
        for s in self.gone: ring.remove(s)
        self.gone = []
        self.log.append([[by_modulo(k, self.up) for k in KEYS], [ring.owner(k) for k in KEYS]])
    gone = []
    def to(self, up, vn=None):
        self.gone = [s for s in self.up if s not in up]
        self.up, self.vn = list(up), vn or self.vn
        self.snap()
    def press(self, k):
        if k in ("mod", "ring"): [by_modulo(x, self.up) for x in KEYS]; r = Ring(1); r.add("A"); r.owner("x")
        elif k[0] == "v": self.to(self.up, int(k[2]))
        elif (k[0] == "-") != (k[1] in self.up): pass
        elif k[0] == "+": self.to(self.up + [k[1]])
        elif len(self.up) > 1: self.to([s for s in self.up if s != k[1]])`.replace("${KEYS.join(\" \")}", KEYS.join(" ")),
    py: (_, acts) => ["t = Town()", ...["ABC", "ABCD", "ABC", "ABCD", "ABD", "ABCD"].map(u => `t.to("${u}")`), `t.to("ABCD", 3)`, `t.to("ABD")`, ...acts.map(a => `t.press("${a}")`), "RESULT = t.log"].join("\n"),
    out: r => r.steps[r.steps.length - 1].s.log,
  });
})();
}
// ==== hld.datamodel ====
// Data modelling: the same twelve messages, stored under different keys. Which partitions does each question open, and how many rows does it read?
(() => {
  // time, chat, sender, random id. The last three arrive while you watch
  const ROWS = [[1, "art", "Ben", "q"], [2, "chess", "Ana", "c"], [3, "music", "Cho", "x"], [4, "chess", "Ben", "h"], [5, "art", "Ana", "u"], [6, "music", "Ben", "b"], [7, "chess", "Cho", "m"], [8, "art", "Cho", "t"], [9, "music", "Ana", "e"], [10, "chess", "Ben", "k"], [11, "art", "Ana", "w"], [12, "music", "Ben", "f"]]
    .map(([time, chat, sender, id]) => ({ time, chat, sender, id, type: "msg" }));
  const PARTS = { type: ["msg"], chat: ["chess", "art", "music"], sender: ["Ana", "Ben", "Cho"] }, OLD = 9, WANT = 2, SIGN = { chess: "knight", art: "brush", music: "music" };
  const cap = w => w[0].toUpperCase() + w.slice(1), co = t => `<code>${t}</code>`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const pics = n => n === 1 ? "1 photo" : n + " photos", rowsN = n => n === 1 ? "1 row" : n + " rows", SET = { type: "all in one box", chat: "by club", sender: "by person" };
  const part = (n, pk, sk, p) => ROWS.slice(0, n).filter(r => r[pk] === p).sort((a, b) => a[sk] < b[sk] ? -1 : 1);
  const boxName = (pk, p) => pk === "type" ? "the big box" : `${cap(p)}'s box`, boxE = (pk, p) => pk === "chat" ? `the ${cap(p)} box` : boxName(pk, p);
  PLAY({
    id: "hld.datamodel",
    name: { e: "How should you sort the photos?", c: "Choosing partition and sort keys" },
    story: ({ hot }) => ({ e: `A school keeps photos of its clubs in boxes. A higher number is newer. ${hot > 5 ? "Most people ask: \"The newest 2 of my club, please.\"" : hot < 5 ? "Most people ask for the newest 2 of one person." : "Half of the people ask about a club, half about a person."}`,
      c: `A chat app stores messages: the <b>partition key</b> decides where, the <b>sort key</b> in which order. ${hot > 5 ? "Most queries want a chat's newest 2." : hot < 5 ? "Most queries want a sender's newest 2." : "Half the queries are by chat, half by sender."}` }),
    task: ({ pk, hot }) => ({ e: `Guess how many ${pk === "type" ? "photos must be looked at" : "boxes must be opened"}. Then open <b>Change it</b>, and ${hot === 5 ? "make both kinds of question quick" : `sort ${pk === "type" ? "them" : "the photos"} for the most common question`}.`, c: `Say how many ${pk === "type" ? "rows" : "partitions"} each query reads. Then open <b>Change it</b>, and ${hot === 5 ? "make both queries cheap" : "pick keys that fit the most common query"}.` }),
    press: { e: "Press a photo: the questions are then about its club and about its person.", c: "Press a message: the queries are then about its chat and its sender." },
    watch: { e: "How many photos somebody has to look at before the newest 2 are found.", c: "How many rows each query reads before it has the newest 2." },
    got: ({ pk, sk, copy }) => sk === "id" && pk === "type" && copy === "none" ? { e: "One box for everybody, and no order inside: so every question means looking at every photo. Two things would help: labels that say which box to open, and an order that says where the newest are.", c: "One partition for all, and a random order inside: so every query reads every row. Two things would help: a partition key that says where to look, and a sort key that keeps the newest together." }
      : sk === "id" ? { e: "The label on a box tells you which one to open. But with no order inside, you have to look at everything in it: the newest photo could be anywhere. You need both, the right box and the right order.", c: "The partition key tells you which partition to read. But ordered by a random <code>id</code>, every row in it is read: the newest could be anywhere. You need both, a key for the place and a key for the order." }
      : copy !== "none" ? { e: "A second set, sorted another way, makes another kind of question quick. The price is paid earlier: every new photo is put away twice, and somebody must keep the two sets the same.", c: "A second table with another key makes another query cheap. You pay when you write: every row is stored twice, and something must keep the two tables in sync. That's denormalising on purpose." }
      : pk === "type" ? { e: "In one big box, everybody's photos lie together. So every question goes past the photos of all the others, and each new club makes that longer. Boxes help when the label is what people ask for.", c: "If all rows have the same partition key, it rules nothing out: a query reads past the rows of all other chats, and every write goes to one hot partition. Pick a key that the queries ask for." }
      : { e: "The label on a box makes one kind of question quick: one box, a few photos, done. For a question that names no box, all of them are opened. So find out first what people ask most, and sort for that.", c: "The partition key makes one query cheap: one partition, a few rows, done. A query by another field reads all partitions, unless it gets an index or a copy. So list the queries first, then pick the keys." },
    quiz: { q: { e: "The boxes are sorted by club, the newest photo last in each. Now somebody wants the newest 2 of the whole school. How many boxes must be opened?", c: "The partition key is <code>chat</code>, the sort key is <code>time</code>. A new screen shows the 2 newest messages in the whole app. How many partitions are read?" },
      opts: [{ e: "One: the newest photos are last", c: "One: the rows are ordered by time" }, { e: "Two, one for each photo", c: "Two, one for each message" }, { e: "All of them", c: "All of them" }], a: 2,
      why: { e: "Each box is in order, but only on the inside. Any of them could hold the newest photo, and no label says which one. If many people ask this, one big box in the order of the numbers would be better.", c: "The order by <code>time</code> holds only inside one partition, and any of them can hold the newest row. So all are read, and the finds are merged. If this query is common, it needs a copy with keys of its own." } },
    start: { pk: "sender", sk: "time", copy: "none", hot: 9, chat: "chess", sender: "Ana" },
    inputs: [
      { k: "pk", n: { e: "Boxes", c: "Partition key" }, t: "pick", opts: [["sender", { e: "By person", c: "sender" }], ["chat", { e: "By club", c: "chat" }], ["type", { e: "One big box", c: "type" }]] },
      { k: "sk", n: { e: "Inside a box", c: "Sort key" }, t: "pick", opts: [["time", { e: "By number", c: "time" }], ["id", { e: "Mixed up", c: "id (random)" }]] },
      { k: "copy", n: { e: "Second set of prints", c: "Second table, keyed by" }, t: "pick", opts: [["none", { e: "None", c: "none" }], ["chat", { e: "By club", c: "chat" }], ["sender", { e: "By person", c: "sender" }]] },
      { k: "hot", n: { e: "Questions about a club", c: "Queries by chat" }, t: "range", min: 0, max: 10, fmt: v => v + " of 10" },
    ],
    fix(n, k) { if (k === "pk" && n.pk === n.copy) n.copy = "none"; return n; },
    check: n => n.pk === n.copy ? "The first set is sorted that way already. Choose another order for the second one." : "",
    tries: [
      { n: { e: "Everything in one box", c: "One partition for all" }, inp: { pk: "type", sk: "time", copy: "none", hot: 9, chat: "chess", sender: "Ana" } },
      { n: { e: "Right box, mixed up inside", c: "Right partition, random order" }, inp: { pk: "chat", sk: "id", copy: "none", hot: 9, chat: "chess", sender: "Ana" } },
    ],
    random(r) { const p = L => L[Math.floor(r() * L.length)], pk = p(["type", "chat", "sender"]); return { pk, sk: p(["time", "time", "id"]), copy: p(["none", "none", "chat", "sender"].filter(x => x !== pk)), hot: Math.floor(r() * 11), chat: p(PARTS.chat), sender: p(PARTS.sender) }; },
    hint: { e: "Press a photo to ask about its club and its person. Then try other boxes: the same questions are asked again.", c: "Press a message to query its chat and its sender. Then change the keys: the same queries run again." },
    code: R`def put(tables, row, sk):
    for pk, table in tables.items():
        part = table[row[pk]]
        insort(part, row, key=itemgetter(sk))

def newest(tables, sk, field, value, n):
    pk = field if field in tables else next(iter(tables))
    parts = tables[pk].values()
    if pk == field:
        parts = [tables[pk][value]]
    found, read = [], 0
    for part in parts:
        hits = []
        for row in reversed(part):
            read += 1
            if row[field] == value:
                hits.append(row)
            if sk == "time" and len(hits) == n:
                break
        found += hits
    found.sort(key=itemgetter("time"), reverse=True)
    return found[:n], read`,
    run(inp, add) {
      const { pk, sk, copy, hot } = inp, sets = copy === "none" ? [pk] : [pk, copy];
      const s = { n: OLD, set: null, parts: [], open: null, read: [], hits: [], done: [], fresh: false, total: null };
      const order = sk === "time" ? "inside each box the newest is last" : "inside each box they lie in no order";
      add([2, 3, 4], s, `Nine photos are put away ${SET[pk]}, and ${order.replace("each", pk === "type" ? "the" : "each")}. ${copy === "none" ? "Will that help with the questions people ask?" : `There is also a second set of prints, ${SET[copy]}.`}`, `Nine rows are stored. ${co(pk)} is the partition key, so rows with the same ${co(pk)} are kept together, ordered by ${co(sk)}.${copy === "none" ? "" : ` A second table holds the same rows under ${co(copy)}.`}`);
      s.n = ROWS.length; s.fresh = true;
      add([2, 3, 4].concat(sets.length > 1 ? [2, 3, 4] : []), s, `Three new photos arrive. ${sets.length > 1 ? "Each is put away <b>twice</b>, once in each set. If someone forgets one, the two sets no longer match." : pk === "type" ? "All of them go into the same box. If many people come at once, they all stand in front of this one." : "Each goes straight to its box."}`,
        `${co("put")} runs for three new messages. ${sets.length > 1 ? "Each is written <b>twice</b>, once per table: that's the price of a copy, and something must keep the two in sync." : pk === "type" ? `Every row has the same ${co("type")}, so one partition takes all the writes. That's a <b>hot partition</b>.` : `The value of ${co(pk)} says where each one goes.`}`,
        sets.length > 1 ? { q: { e: "3 new photos arrive, and there are two sets. How many times must somebody put a photo away?", c: "3 new messages arrive, and there are two tables. How many writes is that?" }, opts: ["3", "6", { e: "3 now, the rest when someone asks", c: "3 now, the rest at the first read" }], a: 1, why: { e: "Every photo belongs in both sets. Finding gets easier because putting away got harder.", c: "Each table needs its own copy of the row. You pay at write time to save at read time." } } : null);
      s.fresh = false;
      const res = {};
      for (const field of ["chat", "sender"]) {
        const value = inp[field], set = sets.includes(field) ? field : pk, P = PARTS[set], hit = set === field, parts = hit ? [value] : P, X = cap(value), rec = { field, value, set, parts: parts.length, read: 0 };
        Object.assign(s, { set, parts, open: null, read: [], hits: [] });
        const again = field === "sender", other = set !== pk;
        const ask = P.length < 2 || hit && again && s.done[0].parts === 1 ? null : hit
          ? { q: { e: `Now someone asks for the newest 2 photos of ${X}. How many boxes must be opened?`, c: `The next query: the newest 2 with ${field} = "${value}". How many partitions does it read?` }, opts: ["3", "1", "2"], a: 1, why: { e: `${other ? "The second set is" : "The boxes are"} sorted ${SET[set]}. The question names the box, so nobody has to search.`, c: `${field} is the partition key of ${other ? "the second" : "this"} table, so the value itself says where to look.` } }
          : { q: { e: `${again ? "Now someone" : "Someone"} asks for the newest 2 photos of ${X}. The boxes are sorted ${SET[set]}. How many must be opened?`, c: `The query: the newest 2 with ${field} = "${value}". The partition key is ${set}. How many partitions does it read?` }, opts: ["1", "2", "3"], a: 2, why: { e: `Photos of ${X} can be in any box, and no label says in which.`, c: `Rows with this ${field} can be in any partition. The key says nothing about ${field}, so all of them are asked.` } };
        add([7, 8, 9].concat(hit ? [10] : [], [11]), s, `"The newest 2 of ${X}, please." ${hit ? `${sets.length > 1 ? `${other ? "The second" : "The first"} set has` : "There is"} a box with exactly that name. The others stay closed.` : pk === "type" ? sets.length > 1 ? `Neither set is sorted ${SET[field]}, so it has to be the big box with everybody's photos.` : "There is only one box, with everybody's photos in it." : "But the boxes are sorted by something else, so every one of them has to be opened."}`,
          `${co(`newest(tables, "${sk}", "${field}", "${value}", 2)`)}: ${hit ? `${co(field)} is a partition key, so ${co("parts")} is one single partition.` : pk === "type" ? sets.length > 1 ? `no table has ${co(field)} as its partition key. The first one is read, and its only partition holds every chat.` : "there is only one partition, and it holds every chat." : `no table has ${co(field)} as its partition key, so ${co("parts")} is all three partitions.`}`, ask);
        let found = [];
        parts.forEach((p, j) => {
          const L = part(s.n, set, sk, p).reverse(), hits = []; let read = 0, stop = false;
          for (const r of L) { read++; s.read.push(r.time); if (r[field] === value) hits.push(r.time); if (sk === "time" && hits.length === WANT) { stop = true; break; } }
          s.open = p; s.hits.push(...hits); found.push(...hits); rec.read += read; const last = j === parts.length - 1, n = hits.length;
          const q = hit && !(again && s.done[0].parts === 1 && s.done[0].set === "chat") ? { q: { e: `The ${set === "chat" ? X + " box" : "box of " + X} holds ${pics(L.length)}, ${sk === "time" ? "sorted by number" : "all mixed up"}. How many must you look at to be sure of the newest 2?`, c: `This partition holds ${rowsN(L.length)}, ordered by ${sk}. How many are read to get the newest 2?` }, opts: L.length > 2 ? ["2", `All ${L.length}`, { e: "Only 1", c: "Only 1" }] : ["2", "1"], a: stop && read === 2 ? 0 : 1, why: sk === "time" ? { e: "The newest are at the end. Take two from there and stop.", c: "The sort key puts them next to each other at the end: read two rows backwards and stop." } : { e: "Without an order, the newest one could be anywhere, even at the very end of the pile.", c: "The order by id says nothing about time, so the newest row can be anywhere in the partition." } } : null;
          const lines = [12, 13, 14, 15, 16].concat(n ? [17] : [], [18], stop ? [19] : [], [20], last ? [21, 22] : []);
          const end = !last ? "" : parts.length === 1 && stop ? ` That's the answer.` : ` Now compare all ${found.length} finds: the newest are number ${and(found.sort((a, b) => b - a).slice(0, WANT))}.`;
          add(lines, (last ? s.done.push(rec) : 0, s), `${cap(boxE(set, p))}: ${hit && stop ? "take 2 from the new end and stop, whatever else is in there." : stop ? `start at the new end. After ${pics(read)}, 2 of ${X} are found, and older ones don't matter.` : sk === "id" ? `with no order inside, all ${read} must be looked at.` : `all ${read} are looked at, and ${n ? n + (n === 1 ? " is" : " are") : "none is"} of ${X}.`}${end}`,
            `Partition ${co(p)}: ${rowsN(read)} read, ${n} match${n === 1 ? "es" : ""}. ${stop ? `The rows are ordered by ${co("time")}, so it can stop after two matches.` : sk === "id" ? `Ordered by ${co("id")}, so it can't stop early.` : "It reached the end of the partition."}${last && parts.length > 1 ? ` Then the finds of all three are merged and sorted.` : ""}`, q);
        });
        res[field] = [found.sort((a, b) => b - a).slice(0, WANT), rec.read];
      }
      const [a, b] = s.done, total = hot * a.read + (10 - hot) * b.read, bad = [a, b].filter((x, i) => x.read > WANT && (i ? 10 - hot : hot) > 0);
      Object.assign(s, { set: null, parts: [], open: null, read: [], hits: [], total });
      const worst = bad.length > 1 ? (hot * a.read >= (10 - hot) * b.read ? a : b) : bad[0] || a, kind = f => f === "chat" ? "club" : "person", split = sets.length > 1 && hot % 10;
      const even = bad.length > 1 && hot * a.read === (10 - hot) * b.read;   // then neither of them is most of the work
      const rest = !bad.length || sk === "id" ? null : [a, b].find((x, i) => x !== worst && x.read === WANT && (i ? 10 - hot : hot) > 5);   // the common question is quick, only the rare one is not
      const goodE = split ? "Both kinds are quick, because each has its own set. The price is putting every photo away twice." : `The question people ask is as quick as it can be.${sets.length > 1 ? " But is the second set worth the work of putting every photo away twice?" : " Now change how often each is asked."}`;
      const goodC = split ? "Each query has a table made for it. Every write now goes to two tables." : `The query that is really asked is one short range read.${sets.length > 1 ? " Every write still goes to two tables: is that worth it?" : ""}`;
      add(null, s, `Ten questions, ${hot} of them about a club: ${hot}\u00a0×\u00a0${a.read} + ${10 - hot}\u00a0×\u00a0${b.read} = ${total} photos looked at. ${!bad.length ? goodE : rest ? `Questions about a ${kind(rest.field)} are quick now. The rarer ones about a ${kind(worst.field)} still take ${worst.read} each: is that a fair price?` : sk === "id" ? `Try putting them in order inside the ${pk === "type" && copy === "none" ? "box" : "boxes"}.` : even ? "Both kinds of question cost the same work. Can you sort the photos so that at least one kind gets easy?" : `Most of that work comes from questions about a ${kind(worst.field)}. Can you sort the photos so that these get easy?`}${pk === "type" && copy === "none" ? " Every other club that joins makes the search longer." : ""}`,
        `${hot} × ${a.read} + ${10 - hot} × ${b.read} = ${total} rows read for ten queries. ${!bad.length ? goodC : rest ? `The queries by ${co(rest.field)} are one short range read each. Those by ${co(worst.field)} still read ${worst.read} rows: is that fine, because they are rare?` : sk === "id" ? `Try ${co("time")} as the sort key.` : even ? "Both queries cost the same. Which key would make at least one of them a single short read?" : `Most of it comes from the queries by ${co(worst.field)}. Which key would make them a single short read?`}`,
        total > 40 ? { q: { e: "All in all, a lot of photos were looked at. What would help most?", c: "All in all, many rows were read. What would help most?" }, opts: [{ e: "Faster hands", c: "A faster server" }, { e: "More boxes, sorted the same way", c: "More partitions, the same key" }, { e: "Sorting for the question asked most", c: "Keys that fit the hottest query" }], a: 2, why: { e: "Speed only shortens the search. Sorting for the common question makes the search disappear.", c: "Hardware makes each row cheaper. The right key means that most rows are never read at all." } } : null);
      return { chat: res.chat, sender: res.sender, total, writes: 3 * sets.length };
    },
    draw(s, { inp, code }) {
      const { sk } = inp, v = p => code ? p : p === "msg" ? "Photos" : cap(p), two = inp.copy !== "none", H = code ? 58 : two ? 67 : 74, TOP = code || !two ? 24 : 21;   // two sets have to fit one phone screen
      const rack = (pk, second) => {
        const act = s.set === pk, nodes = [], edges = [];
        const line = (p, L, y, lab) => { if (lab) nodes.push({ k: "b" + p, x: 32, y: y + lab.dy, ...(code ? { box: true, bw: 60, sub: "partition" } : { pic: "box", pw: two ? 40 : 46 }), v: v(p), cls: !act ? "" : !s.parts.includes(p) ? "dim" : s.open === p ? "on" : s.parts.length === 1 ? "on" : "wait" });
          L.forEach((r, i) => { const got = act && s.hits.includes(r.time), rd = act && s.read.includes(r.time); nodes.push({ k: "r" + r.time, x: 92 + i * (pk === "type" ? 74 : 58), y, ...(code ? { box: true, bw: 46 } : { pic: SIGN[r.chat], pw: two ? 32 : 38 }), v: r.time, sub: pk === "chat" ? r.sender : (pk === "type" ? r.sender + " " : "") + (code ? r.chat : cap(r.chat)), cls: got ? "ok" : rd ? "seen" : act && !s.parts.includes(p) ? "dim" : s.fresh && r.time > OLD ? "on" : "", tap: "r" + r.time, lbl: `${code ? "Message" : "Photo"} ${r.time}: ${r.sender}, ${r.chat}${got ? ", found" : rd ? (code ? ", read" : ", looked at") : ""}. Press to ask about ${r.sender} and ${r.chat}` }); }); };
        if (pk === "type") { const L = part(s.n, pk, sk, "msg"); for (let i = 0; i < 3; i++) line("msg", L.slice(i * 4, i * 4 + 4), TOP + i * H, i === 0 && { dy: H }); }
        else PARTS[pk].forEach((p, j) => line(p, part(s.n, pk, sk, p), TOP + j * H, { dy: 0 }));
        return { t: "graph", k: second ? "two" : "one", half: inp.copy !== "none", h: code ? 180 : two ? 204 : 224, mw: 480, can: code ? "Press a message to change the queries" : "Press a photo to change the questions", cap: code ? `partition key ${pk}, sort key ${sk}` : cap(`${second ? "second set: " : two ? "first set: " : ""}${pk === "type" ? "one big box" : "sorted " + SET[pk]}, ${sk === "time" ? "the newest last" : "mixed up inside"}`), alt: code ? "Partitions and their rows" : "Boxes and the photos in them", nodes, edges };
      };
      const D = s.done, n = i => i ? 10 - inp.hot : inp.hot;
      return [rack(inp.pk), inp.copy === "none" ? null : rack(inp.copy, true),
        { t: "table", more: true, cap: s.total === null ? "" : code ? `${s.total} rows read for 10 queries` : `${s.total} photos looked at for 10 questions`, cols: code ? ["newest 2 of", "partitions", "rows read", "asked"] : ["Newest 2 of", "Boxes", "Looked at", "Asked"],
          rows: ["chat", "sender"].map((f, i) => ({ k: f, cells: [v(inp[f]), D[i] ? D[i].parts : "…", D[i] ? D[i].read : "…", n(i) + "×"], cls: D[i] ? (D[i].read === WANT ? "ok" : "") : "" })) }];
    },
    tap(k, s, inp) { const r = ROWS.find(x => "r" + x.time === k); inp.chat = r.chat; inp.sender = r.sender; return { inp }; },
    goals: [
      { n: { e: "Open one box for the club question and look at only 2 photos", c: "Answer the chat query with 1 partition and 2 rows" }, ok: x => x.end && x.result.chat[1] === 2 && x.s.done[0].parts === 1, by: { inp: { pk: "chat", sk: "time", copy: "none", hot: 9, chat: "chess", sender: "Ana" } } },
      { n: { e: "Both questions are asked equally often. Get to 20 photos for all ten", c: "Set 5 of 10 queries by chat. Get to 20 rows read in all" }, ok: x => x.end && x.inp.hot === 5 && x.result.total === 20, by: { inp: { pk: "chat", sk: "time", copy: "sender", hot: 5, chat: "chess", sender: "Ana" } } },
      { n: { e: "Go straight to the right box, and still have to look at everything in it", c: "Read one partition for the chat query, but all of its rows" }, ok: x => x.end && x.inp.sk === "id" && x.s.done[0].parts === 1 && x.s.done[0].set === "chat", by: { inp: { pk: "chat", sk: "id", copy: "none", hot: 9, chat: "chess", sender: "Ana" } } },
    ],
    think: ["Write down the <b>questions first</b>, and how often each is asked. Only then decide how to store things.", "What you search <b>by</b> becomes the partition key. What you want it <b>ordered by</b> becomes the sort key.", "If two common questions need different orders, keep a copy. Then decide who keeps the copy up to date."],
    life: ["A phone's contact list is sorted by name. To see at once whose number is calling, it needs a second list, sorted by number.", "A library sorts its shelves by subject, and its catalogue also lets you search by author and title.", "Chat apps often keep the messages of one chat together, ordered by time, because that's the screen people open."],
    map: [["A photo", "A row: one message"], ["The label on a box", "The partition key"], ["A box", "A partition"], ["The order inside a box", "The sort key"], ["Looking at a photo", "Reading a row"], ["A second set of prints", "A second table with other keys (denormalised)"], ["Putting each photo away twice", "Writing every copy, and keeping them in sync"]],
    limit: "Twelve rows are quick to read in any order. With millions, the same difference decides if a screen opens at once. Real databases put many partitions on each server and read whole blocks, not single rows. They can also keep the second order for you, as a secondary index.",
    pre: "from bisect import insort\nfrom operator import itemgetter\nfrom collections import defaultdict\nROWS = [dict(zip((\"time\", \"chat\", \"sender\", \"id\", \"type\"), r)) for r in " + JSON.stringify(ROWS.map(r => [r.time, r.chat, r.sender, r.id, r.type])) + "]",
    py: i => `T = {k: defaultdict(list) for k in ${JSON.stringify(i.copy === "none" ? [i.pk] : [i.pk, i.copy])}}
for k in T:
    for p in ${JSON.stringify(PARTS)}[k]: T[k][p]
for r in ROWS: put(T, r, "${i.sk}")
a, ra = newest(T, "${i.sk}", "chat", "${i.chat}", 2)
b, rb = newest(T, "${i.sk}", "sender", "${i.sender}", 2)
RESULT = {"chat": [[r["time"] for r in a], ra], "sender": [[r["time"] for r in b], rb], "total": ${i.hot} * ra + ${10 - i.hot} * rb, "writes": 3 * len(T)}`,
  });
})();
// ==== hld.geo ====
// Finding what is near: the map is cut into named squares, and only my square and the 8 around it are searched.
(() => {
  const SIDE = 16, P = { A: [6, 7], B: [8, 6], C: [3, 0], D: [11, 1], E: [4, 14], F: [15, 12], G: [9, 11], H: [14, 8] }, N = Object.keys(P);
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], code = t => `<code>${t}</code>`;
  const cell = (x, y, digits) => { let name = "", left = 0, low = 0, size = SIDE; for (let d = 0; d < digits; d++) { size /= 2; const r = x >= left + size, u = y >= low + size; name += 2 * r + u; left += r * size; low += u * size; } return name; };
  const corner = name => { let left = 0, low = 0, size = SIDE; for (const d of name) { size /= 2; left += (+d >> 1) * size; low += (+d & 1) * size; } return [left, low, size]; };
  const dist = (x, y, n) => Math.hypot(x - P[n][0], y - P[n][1]), f1 = v => v.toFixed(1), steps = v => `${+f1(v)} ${f1(v) === "1.0" ? "step" : "steps"}`;
  const best = (x, y, L) => L.length ? L.reduce((a, b) => dist(x, y, b) < dist(x, y, a) ? b : a) : null, QN = ["bottom left", "top left", "bottom right", "top right"];
  const src = own => R`def cell(x, y, digits):
    name, left, low, size = "", 0, 0, 16
    for _ in range(digits):
        size //= 2
        right = x >= left + size
        upper = y >= low + size
        name += str(2 * right + upper)    # 0, 1, 2 or 3
        left += right * size
        low += upper * size
    return name

def nearest(me, index, places, digits):
    x, y = me
    size = 16 // 2 ** digits
    close = list(index.get(cell(x, y, digits), []))
` + (own ? R`    # the 8 neighbours are not searched
` : R`    for dx in (-size, 0, size):
        for dy in (-size, 0, size):
            nx, ny = x + dx, y + dy
            if (dx or dy) and 0 <= nx < 16 and 0 <= ny < 16:
                close += index.get(cell(nx, ny, digits), [])
`) + R`    return min(close, default=None,
               key=lambda p: math.dist(me, places[p]))`;
  const start = { x: 7, y: 6, digits: 3, ring: "nine" };
  PLAY({
    id: "hld.geo",
    name: { e: "Where is the nearest bike pump?", c: "Cells with names: how a geohash finds what is near" },
    story: { e: "Mira has a flat tyre. The town's 8 pumps are on cards, sorted by map square. Must Mira measure the way to all 8?", c: "A cell gets its name by cutting the map into quarters, like a <b>geohash</b>. <code>index</code> stores each place under its cell name." },
    task: { e: "Say which pump is nearest, and which ones Mira has to measure. Then press the map to move Mira.", c: "Say which place is nearest, and which ones have to be measured. Then press the map to move me." },
    press: { e: "Press a spot on the map to put Mira there.", c: "Press a spot on the map to move me there." },
    watch: { e: "Which pumps turn pale at the end. Nobody had to measure the way to those.", c: "Which places turn pale at the end. <code>math.dist</code> was never called for those." },
    got: ({ ring }) => ring === "nine" ? { e: "The name of a square leads straight to the pumps in it, without measuring any other. But its edge is just a line on paper: the nearest pump can be right behind it. So the squares around it count too.", c: "The cell name is a cheap filter: only the places in <code>close</code> are measured. But a near place can lie just across a border, under a name that starts differently. So the 8 neighbours are searched too." }
      : { e: "One square is quick to look up, but its edge is just a line on paper. A pump a few steps behind it is easily missed. So a good search also looks into the squares around it.", c: "One lookup is cheap, but the border of a cell is arbitrary: a place just across it isn't in <code>close</code>, however near it is. So a good search looks up the 8 neighbours too." },
    quiz: { q: { e: "Another time, there is a pump 1 step away, and the edge of the square is 3 steps away on every side. Does Mira still need the squares around it?", c: "The best place so far is at distance 1, and every border of the own cell is 3 away. Are the 8 neighbours still needed?" },
      opts: [{ e: "Yes, a search always needs nine squares", c: "Yes, a search always needs nine cells" }, { e: "No, nothing outside can be nearer", c: "No, nothing outside can be nearer" }, { e: "Only if there are pumps in them", c: "Only if there are places in them" }], a: 1,
      why: { e: "Everything outside is at least 3 steps away, so it can't beat 1 step. The squares around it only matter when the edge is closer than the best pump so far.", c: "Every point outside is at least 3 away, so it can't beat 1. The neighbours only matter while the border is closer than the best place so far. That is also how a search knows when it may stop." } },
    start,
    inputs: [
      { k: "ring", n: { e: "Mira looks in", c: "Cells searched" }, t: "pick", opts: [["own", { e: "Mira's square only", c: "Own cell only" }], ["nine", { e: "And the 8 around it", c: "And 8 neighbours" }]] },
      { k: "digits", n: { e: "Cut the map into quarters", c: "digits" }, t: "range", min: 1, max: 3, step: 1, fmt: (v, c) => c ? v : v === 1 ? "once" : v + " times" },
      { k: "x", n: { e: "Mira: from the left", c: "x" }, t: "range", min: 0, max: 15, step: 1 },
      { k: "y", n: { e: "Mira: from the bottom", c: "y" }, t: "range", min: 0, max: 15, step: 1 },
    ],
    tries: [
      { n: { e: "Only Mira's square", c: "Only the own cell" }, inp: { ...start, ring: "own" } },
      { n: { e: "Big squares", c: "Big cells" }, inp: { ...start, digits: 1 } },
      { n: { e: "A lonely spot", c: "Far from every place" }, inp: { ...start, x: 1, y: 7, digits: 2 } },
    ],
    random: r => ({ x: Math.floor(r() * 16), y: Math.floor(r() * 16), digits: 1 + Math.floor(r() * 3), ring: r() < .7 ? "nine" : "own" }),
    hint: { e: "Press the map to move Mira.", c: "Press the map to move the search point." },
    code: ({ ring }) => src(ring === "own"),
    run({ x, y, digits, ring }, add) {
      const s = { name: "", nine: null, close: [], shown: [], win: null, end: false }, mine = cell(x, y, digits), size = SIDE / 2 ** digits, own = ring === "own", inCell = c => N.filter(n => cell(...P[n], digits) === c);
      add([13, 14], s, `Every letter is a pump. The cards are sorted by the name of the square, so the first question is: what is the name of Mira's square?`, `${code("index")} maps a cell name to the places in it. First the search needs the name of its own cell.`);
      for (let d = 0; d < digits; d++) {
        const c = cell(x, y, d + 1), q = +c[d]; s.name = c;
        const ask = d === 1 ? { q: { e: "That quarter is cut into quarters again. Which number comes next?", c: `The name is "${c.slice(0, 1)}" so far. Which digit comes next?` }, opts: ["0", "1", "2", "3"], a: q, why: { e: `Inside this quarter, Mira is at the ${QN[q]}. That's always number ${q}, on every level.`, c: `right is ${q >> 1 ? "True" : "False"}, upper is ${q & 1 ? "True" : "False"}: 2 * ${q >> 1} + ${q & 1} = ${q}.` } } : null;
        add([...(d ? [] : [15, 3]), 4, 5, 6, 7, 8, 9], s, d ? `Cut again: ${QN[q]}, so the next number is ${q}. ${d === 1 ? "Squares whose names start alike lie in the same bigger square." : "Each number makes the square four times smaller."}` : `Cut the map into quarters. Mira is ${QN[q]}, so the name ${digits > 1 ? "starts with" : "is"} ${q}.`, `${code(`right = ${q >> 1 ? "True" : "False"}`)}, ${code(`upper = ${q & 1 ? "True" : "False"}`)}, so the digit is ${q}. ${d === 1 ? `Cells with the prefix "${c[0]}" all lie in the same quarter.` : d ? "One digit more, a quarter of the area." : "One digit stands for one quarter."}`, ask);
      }
      const all = best(x, y, N), O = inCell(mine), o = best(x, y, O); s.close = O.slice(); s.shown = [mine];
      add([10, 15], s, `Mira looks at the cards of square ${mine}. ${O.length ? `${O.length > 1 ? "Pumps" : "Pump"} ${and(O)} ${O.length > 1 ? "are" : "is"} there.` : "There is no pump in it."}`, `${code(`index.get("${mine}")`)} gives ${O.length ? `${and(O.map(code))}` : "nothing"}. One lookup, and no distance has been measured yet.`);
      // steps to the closest spot outside these squares: only a pump farther away than that can be beaten from there
      const gap = cells => { let g = 99; for (let a = 0; a < SIDE; a++) for (let b = 0; b < SIDE; b++) if (!cells.includes(cell(a, b, digits))) g = Math.min(g, Math.hypot(a - x, b - y)); return g; };
      if (!own) {
        const cs = []; for (let dy = size; dy >= -size; dy -= size) for (let dx = -size; dx <= size; dx += size) { const a = x + dx, b = y + dy; cs.push(a >= 0 && a < SIDE && b >= 0 && b < SIDE ? cell(a, b, digits) : null); }
        const others = cs.filter(c => c && c !== mine), far = others.filter(c => c[0] !== mine[0]), show = far.find(c => inCell(c).length) || far[0], L = N.filter(n => others.includes(cell(...P[n], digits))), sure = o && dist(x, y, all) === dist(x, y, o), order = []; for (let dx = -size; dx <= size; dx += size) for (let dy = -size; dy <= size; dy += size) if (dx || dy) { const c = x + dx >= 0 && x + dx < SIDE && y + dy >= 0 && y + dy < SIDE && cell(x + dx, y + dy, digits); if (c) order.push(...inCell(c)); }
        s.nine = cs; s.shown = [mine, ...others]; s.close = O.concat(order);
        add([16, 17, 18, 19, 20], s, `Now the squares around it${L.length ? `, with pump${L.length > 1 ? "s" : ""} ${and(L)}` : ". They have no pump"}. ${digits === 1 ? "Together, these squares are the whole town." : show ? `Square ${show} is a neighbour, but its name starts with ${show[0]}: the map's middle line is in between.` : "Here all the names start with the same number."}`,
          `The neighbours of ${code(mine)}. ${digits === 1 ? "Together, these cells are the whole map." : show ? `${code(show)} is near, but has another prefix, so searching by prefix alone would miss it.` : "Here they all share the first digit."} ${L.length ? `Added: ${and(L.map(code))}.` : "Nothing is added."}`,
          o && dist(x, y, o) <= gap([mine]) ? null : { q: { e: o ? `Pump ${o} is in Mira's own square. Can a pump in another square be nearer?` : "Mira's square has no pump. Does that mean there is none near?", c: o ? `${o} is in the same cell. Can a place in another cell be nearer?` : "The own cell is empty. Does that mean nothing is near?" }, opts: o ? [{ e: "No, the same square is always nearer", c: "No, the same cell is always nearer" }, { e: "Yes, Mira may stand near the edge", c: "Yes, the point may be near an edge" }] : [{ e: "Yes, there is none near", c: "Yes, nothing is near" }, { e: "No, one may be just over the edge", c: "No, it may be just over the edge" }], a: 1, why: { e: `The edge of a square is only a line on paper. ${o && !sure ? `Pump ${all} is nearer here, though it's in another square.` : "Someone near the edge has to look over it."}`, c: `The cell border is arbitrary. ${o && !sure ? `Here ${all} is nearer, in cell ${cell(...P[all], digits)}.` : "A place across it can be very near."}` } });
      }
      const C = s.close, w = best(x, y, C); s.win = w; s.dist = true;
      const n = C.length, line = own ? [17, 18] : [21, 22];
      if (n) add(line, s, `Only now does Mira measure: ${n} of 8 pumps. ${n === 8 ? "That's all of them, so the squares saved no work at all." : "The others have cards in other squares, so nobody looks at them."}`, `${code("min")} works out ${n} of 8 distances. ${n === 8 ? "With cells this big, nothing was left out." : `The other ${8 - n} places were never touched.`}`);
      s.end = true;
      const dw = w && dist(x, y, w), wrong = w && dist(x, y, all) < dw, twin = w && N.find(n => n !== w && dist(x, y, n) === dw);   // twin: another pump, just as near
      add(n ? null : line, s, !w ? `No pump in ${own ? "this square" : "these squares"}. Open <b>Change it</b> and ${own ? "add the 8 squares around it" : "cut the map fewer times"}, so that Mira searches a bigger part of the town.` : wrong ? `Mira goes to pump ${w}. But pump ${all} is nearer, ${+f1(dist(x, y, all))} instead of ${steps(dw)}, in a square ${own ? "Mira never looked at" : "outside the nine"}. ${own ? "Open <b>Change it</b> and add the 8 squares around it." : "Bigger squares would help: open <b>Change it</b> and cut the map fewer times."}` : `${!dw ? `Mira stands right next to pump ${w}.` : twin ? `Pumps ${w} and ${twin} are the nearest, both ${steps(dw)} away.` : `Pump ${w} is the nearest, ${steps(dw)} away.`}${dw > gap(s.shown) ? " That was luck: a square Mira didn't look at could have had a nearer one." : ""}${n === 8 ? " Smaller squares would need less measuring." : ""} Press the map to move Mira.`,
        !w ? `Returns ${code("None")}. A real search now goes on with ${own ? "the neighbours" : "larger cells: one digit less"}.` : wrong ? `Returns ${code(w)}, but ${code(all)} is nearer and lies outside the cells searched. ${own ? "That's why the neighbours are needed." : `Only distances up to the cell size, ${size}, are safe.`}` : `Returns ${code(w)}, at distance ${f1(dw)}. ${twin ? `${code(twin)} is just as near${C.includes(twin) ? `, but ${code("min")} keeps the first one` : ""}. ` : ""}${!dw ? "Nothing can be nearer than that." : n === 8 ? "All the places were measured, so this is certain." : own ? dw > gap(s.shown) ? "Right this time, but the neighbours were not checked, so it was luck." : "Here no other cell can be nearer, but closer to an edge the neighbours would matter." : dw <= gap(s.shown) ? "No spot outside the nine cells is closer than that, so this is certain." : "Cells outside the nine start closer than that, so a careful search would also try larger cells."}`);
      return w;
    },
    draw(s, { inp, code }) {
      const { x, y, digits } = inp, size = SIDE / 2 ** digits, sq = ([l, b, z], o) => ({ s: "poly", pts: [[l, b], [l + z, b], [l + z, b + z], [l, b + z]], ...o }), lines = [];
      const known = s.shown.length, cut = known ? size : SIDE / 2 ** Math.max(1, s.name.length), [l, b, z] = corner(s.name);
      if (s.name || s.end) for (let q = cut; q < SIDE; q += cut) lines.push({ s: "line", a: [q, 0], b: [q, SIDE], cls: q === 8 ? "" : "dim", k: "v" + q }, { s: "line", a: [0, q], b: [SIDE, q], cls: q === 8 ? "" : "dim", k: "h" + q });
      const at = (n, i) => i === 0 ? P[n][0] + .5 : P[n][1] + .5, last = s.name && corner(s.name.slice(0, -1)), H = s.nine && [0, 1, 2].map(r => s.nine.slice(r * 3, r * 3 + 3));
      // the name of a square with its pumps, all equally wide, so that the nine look like the nine on the map
      const tag = c => { const L = s.close.filter(n => cell(...P[n], digits) === c); return c + (L.length ? ": " + L.join(" ") : ""); }, most = H ? Math.max(...s.nine.map(c => c ? tag(c).length : 1)) : 0, wide = t => "\u00a0".repeat((most - t.length) >> 1) + t + "\u00a0".repeat((most - t.length + 1) >> 1);
      // the map is drawn to scale: a step to the side is as long as a step up (about 20 units), so what looks nearest is nearest
      // on a pump, the bike stands beside it, in the same square
      const there = N.some(n => !dist(x, y, n)), my = y + .5 + (there ? y % 2 ? -1 : 1 : 0);
      // the number of a quarter stands in its middle, or beside it when Mira or a pump is there
      const far = (p, a, b, d) => Math.hypot(p[0] - a, p[1] - b) > d, free = (l, b, z) => { const m = [l + z / 2, b + z / 2], L = []; for (let i = .5; i < z; i += .5) for (let j = .5; j < z; j += .5) L.push([l + i, b + j]); return L.sort((p, q) => Math.hypot(p[0] - m[0], p[1] - m[1]) - Math.hypot(q[0] - m[0], q[1] - m[1])).find(p => far(p, x + .5, y + .5, .89) && far(p, x + .5, my, .73) && N.every(n => far(p, at(n, 0), at(n, 1), .69))) || m; };
      const dg = s.name && !known ? [0, 1, 2, 3].map(q => { const z = last[2] / 2, p = free(last[0] + (q >> 1) * z, last[1] + (q & 1) * z, z); return { s: "text", k: "q" + q, x: p[0], y: p[1], v: q, cls: +s.name.slice(-1) === q ? "on" : "" }; }) : [];
      return [
        { t: "scene", k: "map", x: [-.76, SIDE + .76], y: [0, SIDE], h: 330, mw: 440, tap: true, can: code ? "Press the map to move me" : "Press the map to move Mira", alt: code ? "Map with 8 places, and me" : "Map of the town with 8 pumps, and Mira with her bike", shapes: [
          sq([0, 0, SIDE], { k: "all" }), ...s.shown.slice(1).map(c => sq(corner(c), { k: "c" + c, cls: "seen" })), s.name ? sq([l, b, z], { k: "mine", cls: "on" }) : null, ...lines,
          ...(s.dist ? s.close.map(n => ({ s: "line", k: "d" + n, a: [x + .5, y + .5], b: [at(n, 0), at(n, 1)], cls: n === s.win ? "ok" : "wait" })) : []), { s: "dot", k: "ring", x: x + .5, y: y + .5, r: 12, fill: "var(--acsoft)", cls: "on" },
          ...N.map(n => ({ s: "dot", k: "p" + n, x: at(n, 0), y: at(n, 1), r: 9, fill: n === s.win ? "var(--okbg)" : undefined, cls: n === s.win ? "ok" : s.close.includes(n) ? "wait" : s.dist ? "dim" : "" })), ...N.map(n => ({ s: "text", k: "t" + n, x: at(n, 0), y: at(n, 1), v: n, cls: s.dist && !s.close.includes(n) ? "dim" : "" })), ...dg,
          { s: "pic", k: "me", pic: code ? "person" : "bike", x: x + .5, y: my, r: 19 }] },
        s.nine ? { t: "grid", k: "nine", half: true, cap: code ? "The nine cells and their places" : "The nine squares and their pumps", cells: H.map(r => r.map(c => ({ v: wide(c ? tag(c) : "–"), cls: !c ? "dim" : c === s.name ? "on" : s.close.some(n => cell(...P[n], digits) === c) ? "seen" : "" }))) }
          : { t: "vars", k: "nm", half: true, items: [[code ? "name" : "Name of the square", s.name || "?", "on"], ...(known ? [[code ? "close" : "Pumps in it", s.close.join(", ") || "none"]] : [])] },
        s.dist && s.close.length ? { t: "bars", k: "ds", half: true, more: true, cap: (code ? "math.dist(me, place)" : "How far? (map steps)") + (s.close.length > 3 ? ", the 3 nearest" : ""), max: 16, items: s.close.slice().sort((a, b) => dist(x, y, a) - dist(x, y, b)).slice(0, 3).map(n => ({ k: n, n: (code ? "" : "Pump ") + n, v: dist(x, y, n), show: f1(dist(x, y, n)), cls: n === s.win ? "ok" : "" })) } : null,
      ];
    },
    tap(k, s, inp, xy) { if (!xy) return null; inp.x = Math.max(0, Math.min(15, Math.floor(xy[0]))); inp.y = Math.max(0, Math.min(15, Math.floor(xy[1]))); return { inp }; },
    goals: [
      { n: { e: "Find a spot where Mira's small square and all those around it have no pump", c: "Find a point whose cell and neighbours are all empty, with 3 digits" }, ok: x => x.end && x.inp.digits === 3 && x.inp.ring === "nine" && x.result === null, by: { inp: { ...start, x: 12, y: 4 } } },
      { n: { e: "Search nine small squares, and still go to the wrong pump", c: "Search nine cells with 3 digits, and still get the wrong place" }, ok: x => x.end && x.inp.ring === "nine" && x.result && dist(x.inp.x, x.inp.y, x.result) > dist(x.inp.x, x.inp.y, best(x.inp.x, x.inp.y, N)), by: { inp: { ...start, x: 11, y: 8 } } },
    ],
    think: ["Don't measure everything. First throw away what can't be near, with something cheap: a cell name. Then measure the few that are left.", "Near a border, look at <b>both sides</b>. It's true for map squares, and also for days, price groups and age groups.", "Squares too big: much to measure. Too small: often empty. A <b>quadtree</b> cuts only where there are many places."],
    life: ["Looking up a street in a paper town map: the index says square D4.", "Apps that show drivers, shops or friends near you.", "Redis stores places by geohash. Uber's H3 uses hexagons, because all six neighbours are about equally far away."],
    map: [["A map square and its name", "A cell; the name works like a geohash"], ["Cards sorted by square", "<code>index</code>: cell name to places"], ["The first numbers of a name", "The prefix: a bigger cell"], ["The 8 squares around", "The neighbour cells"], ["Measuring the way", "<code>math.dist</code>, only for <code>close</code>"]],
    limit: "The town is flat and has only 8 pumps, and the way is a straight line, without streets. On the real Earth, distance needs a formula for a ball, such as haversine. A real geohash also halves the map again and again, but it writes 5 halvings (left or right, down or up, in turn) as one letter or digit, so its names look like gcpvj, a part of London.",
    pre: "import math",
    py: ({ x, y, digits, ring }) => `idx = {}\nplaces = ${JSON.stringify(P)}\nfor n, p in places.items(): idx.setdefault(cell(*p, ${digits}), []).append(n)\nRESULT = nearest((${x}, ${y}), idx, places, ${digits})`,
  });
})();
// ==== hld.kafka ====
{
// Kafka: notes go to the end of one of three notebooks, chosen by order number; every team has its own bookmarks.
(() => {
  const BOOK = ["A", "B", "C"], TEAM = ["Ida", "Jon", "Kit", "Lou"], STAGE = ["new", "paid", "sent"], ORD = [5, 6, 7, 8], PLANT = { 5: "flower", 6: "leaf", 7: "tree", 8: "bush" };
  const crc = t => { let c = -1; for (const ch of t) { c ^= ch.charCodeAt(0); for (let k = 0; k < 8; k++) c = c & 1 ? c >>> 1 ^ 0xEDB88320 : c >>> 1; } return (c ^ -1) >>> 0; };
  const part = o => crc("order-" + o) % 3;
  const src = R`class Topic:
    def __init__(self, partitions):
        self.logs = [[] for _ in range(partitions)]

    def send(self, key, value):
        p = crc32(key.encode()) % len(self.logs)
        self.logs[p].append((key, value))  # at the end

class Group:
    def __init__(self, topic, size):
        self.topic, self.size = topic, size
        self.offset = [0] * len(topic.logs)

    def poll(self, member):
        for p, log in enumerate(self.topic.logs):
            if p % self.size != member:
                continue  # another member has it
            if self.offset[p] < len(log):
                record = log[self.offset[p]]
                self.offset[p] += 1  # log stays as it is
                return record

    def seek(self, p, offset):
        self.offset[p] = offset`;
  const at = (...T) => T.map(t => src.split("\n").findIndex(l => l.includes(t)) + 1);
  const SEND = at("p = crc32", "append("), READ = at("if self.offset[p] <", "record = log", "+= 1", "return record"), SHARE = at("if p % self.size"), SEEK = at("self.offset[p] = offset");
  const code = t => `<code>${t}</code>`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], notes = n => n === 1 ? "1 note" : n + " notes", recs = n => n === 1 ? "1 record" : n + " records";
  const say = r => `"${r[0]} ${r[1]}"`, lag = (s, g) => s.logs.reduce((a, l, p) => a + l.length - s[g][p], 0), next = (s, o) => STAGE[s.logs[part(o)].filter(r => r[0] === o).length];
  // one member reads one note: the first unread one in the notebooks that are theirs
  function poll(s, g, size, m) {
    for (let p = 0; p < 3; p++) if (p % size === m && s[g][p] < s.logs[p].length) { const r = s.logs[p][s[g][p]]; s[g][p]++; s.now.push([p, s[g][p] - 1]); s[g + "Read"].push(r); return [p, r]; }
    return null;
  }
  const mine = (size, m) => [0, 1, 2].filter(p => p % size === m);

  function send(s, o, add, ask) {
    const v = next(s, o), p = part(o); s.now = [];
    if (!v) return add(null, s, `Order ${o} is on its way, so there's no more news about it. Take another order, or let a team read.`, `${code("order-" + o)} has sent all its events. Pick another key, or poll.`);
    const L = s.logs[p], same = L.filter(r => r[0] === o).length, other = L.some(r => r[0] !== o);
    L.push([o, v]); s.now = [[p, L.length - 1]];
    add(SEND, s, `"Order ${o} is ${v}" goes to the end of notebook ${BOOK[p]}. ${same ? `All news about order ${o} is in there, so everyone who reads along sees "${STAGE[same - 1]}" first and "${v}" after it.` : other ? "Another order uses this notebook too. That's fine, each one still has its own order." : `The number decides the notebook, and it will be ${BOOK[p]} every time.`}`,
      `${code(`crc32("order-${o}") % 3 = ${p}`)}, so it's appended to partition ${p} at offset ${L.length - 1}. ${same ? "The same key gives the same partition, so its events stay in order." : other ? "Several keys can share a partition." : "The key alone decides, not how full a partition is."}`, ask);
  }
  function mails(s, add, ask) {
    s.now = []; const got = [], idle = [];
    for (let m = 0; m < s.size; m++) { const r = poll(s, "mail", s.size, m); if (r) got.push([m, ...r]); else idle.push(m); }
    const never = idle.filter(m => !mine(s.size, m).length), left = lag(s, "mail");
    if (!got.length) return add(SHARE, s, "The text team has read everything there is. They wait at their bookmarks until somebody writes a new note.", `Every offset is at the end of its log, so ${code("poll")} returns None. The lag is 0.`);
    const E = got.map(([m, p, r]) => `${TEAM[m]} reads ${say(r)} in ${BOOK[p]}`), C = got.map(([m, p, r]) => `c${m} gets ${say(r)} from p${p}`);
    add(READ, s, `${and(E)}. ${never.length ? `${TEAM[never[0]]} has no notebook and only watches.` : left === 0 ? "Now this team has read everything." : got.length > 1 ? "They work at the same time, each in their own notebook." : "Only the bookmark moves on. The note stays in the notebook."}`,
      `${and(C)}. ${never.length ? `c${never[0]} has no partition, so it's idle.` : left === 0 ? "The group's lag is now 0." : got.length > 1 ? "Each member has its own partitions, so they can work in parallel." : `${code("offset")} moves on, but the record stays in the log.`}`, ask);
  }
  function stats(s, add, ask) {
    s.now = []; const again = s.statRead.slice(), r = poll(s, "stat", 1, 0);
    if (!r) return add(at("if self.offset[p] <"), s, "The sales team has read every note. Press any note in the notebooks to put their bookmark back there.", `The group ${code("stats")} has lag 0. Press a record to ${code("seek")} back to it.`);
    const twice = again.some(x => x[0] === r[1][0] && x[1] === r[1][1]), mailHas = s.mail[r[0]] >= s.stat[r[0]];
    add(READ, s, `The sales team reads ${say(r[1])} in ${BOOK[r[0]]}${twice ? " once more. The note was never thrown away, so reading it again is easy." : mailHas ? ". The text team has read it already, and that changes nothing: every team has its own bookmarks." : ". The text team hasn't come that far. Nobody has to wait for anybody."}`,
      `${code("stats")} gets ${say(r[1])} from p${r[0]}${twice ? " a second time. That's a replay" : ""}. ${twice ? "Code that reads events has to cope with seeing one twice." : mailHas ? `${code("email")} was here before, but each group has its own offsets.` : `${code("email")} isn't that far yet. The groups don't wait for each other.`}`, ask);
  }
  function seek(s, p, i, add, ask) {
    s.now = []; const old = s.stat[p];
    if (i >= s.logs[p].length) return add(null, s, "That note isn't written yet at this point. Press one that is there.", "That offset doesn't exist yet. Press a record that is in the log.");
    if (i === old) return add(null, s, "The sales team's bookmark is already there. Press another note, further left or right.", `${code("stats")} is already at offset ${i} in p${p}. Press another record.`);
    const again = i < old && s.logs[p].slice(i, old).every(r => s.statRead.some(q => q[0] === r[0] && q[1] === r[1])) ? " again" : "";
    s.stat[p] = i; s.now = [[p, i]]; const n = Math.abs(old - i);
    add(SEEK, s, i < old ? `The sales team puts its bookmark back to ${say(s.logs[p][i])} in ${BOOK[p]} and will read ${notes(n)}${again}. The text team's bookmark doesn't move, so no customer gets a second text.` : `The sales team's bookmark jumps ahead over ${notes(n)}. The team won't read ${n === 1 ? "it" : "them"} now, but nothing is lost: the bookmark can always go back.`,
      i < old ? `${code(`seek(${p}, ${i})`)} moves only the offset of ${code("stats")}. It will get ${recs(n)}${again}, and ${code("email")} notices nothing.` : `${code(`seek(${p}, ${i})`)} skips ${recs(n)}. ${n === 1 ? "It's" : "They're"} still in the log, but ${code("stats")} won't get ${n === 1 ? "it" : "them"} unless it seeks back.`, ask);
  }
  function resize(s, n, add, ask) {
    const up = n > s.size; s.size = n; s.now = [];
    const E = [0, 1, 2, 3].slice(0, n).map(m => mine(n, m).length ? `${TEAM[m]} has ${and(mine(n, m).map(p => BOOK[p]))}` : `${TEAM[m]} has none`), C = [0, 1, 2, 3].slice(0, n).map(m => `c${m}: ${mine(n, m).map(p => "p" + p).join(", ") || "idle"}`);
    add(SHARE, s, `${n === 1 ? "Ida is alone again" : `The text team ${up ? "grows" : "shrinks"} to ${n}`}: ${E.join(", ")}. ${n > 3 ? "Two people in one notebook would mix up the order, so a fourth one can't help." : "The bookmarks stay in the notebooks, so whoever takes over goes on at the right place."}`,
      `${C.join(". ")}. ${n > 3 ? "One partition has at most one reader in a group, so 3 partitions keep 3 consumers busy." : "This is a rebalance. Offsets belong to the group, so the new reader goes on where the old one stopped."}`, ask);
  }

  PLAY({
    id: "hld.kafka",
    name: { e: "Same notes, separate bookmarks", c: "Kafka: partitions, groups and offsets" },
    story: { e: "A plant shop writes news about orders in three notebooks. One team texts customers, one adds up sales. Each has its own bookmarks.", c: `One topic, three <b>partitions</b>. The order is the <b>key</b>. ${code("email")} and ${code("stats")} are two <b>consumer groups</b>, each with its own <b>offsets</b>.` },
    task: { e: "Say where a note is written and who can read it. Then write notes yourself and let the two teams read.", c: "Say which partition a record goes to and which group gets it. Then send and poll yourself." },
    press: { e: "Press an order to write its next note. Press a note to put the sales team's bookmark there.", c: "Press a key to send its next event. Press a record to put the offset of stats there." },
    watch: { e: "The bookmarks T and S. What moves them on, and what happens to a note when a team has read it?", c: "The offsets E and S. What moves them on, and what happens to a record that was read?" },
    got: { e: "Reading takes no note away. Each team only moves its own bookmarks, so it reads at its own speed and can go back. All news about one order goes to one notebook, and that keeps it in order.", c: "Reading removes no record. Each <b>consumer group</b> moves only its own <b>offsets</b>, so it reads at its own speed and can replay. Events with the same key go to the same <b>partition</b>, and that keeps them in order." },
    quiz: { q: { e: "Two notes are in two different notebooks. One was written a minute before the other. Which one will a team read first?", c: "order-5 sends \"paid\". A minute later, order-6 sends \"paid\" to another partition. Which one does a group read first?" },
      opts: [{ e: "The older one, as it came first", c: "order-5, because it was sent first" }, { e: "It can be either of them", c: "It can be either of them" }, { e: "The newer one, as it counts more", c: "order-6, because the newest comes first" }], a: 1,
      why: { e: "Inside one notebook, the order is fixed. Between two notebooks there is none: a team can be far ahead in one and behind in the other. Notes that must be read in order belong in the same notebook.", c: "Kafka keeps the order inside a partition, not between two. A group can be far ahead in one and behind in the other. Events that must stay in order need the same key." } },
    start: {},
    hint: { e: "Press an order to write its next note. Press a note to put the sales team's bookmark there, forwards or backwards.", c: "Press a key to send its next event. Press a record to seek the group stats to it." },
    code: src,
    run(_, add) {
      const s = { logs: [[], [], []], mail: [0, 0, 0], stat: [0, 0, 0], size: 1, mailRead: [], statRead: [], now: [] };
      add(at("self.logs = [[]", "self.topic, self.size", "self.offset = [0]"), s, `Three empty notebooks. T marks where the text team reads next, S where the sales team does. The text team is only Ida for now, so all three are for Ida.`, `One topic with 3 partitions, and every offset is 0. E is the offset of ${code("email")}, S of ${code("stats")}. Consumer c0 is alone in ${code("email")}, so it reads all partitions.`);
      send(s, 5, add); send(s, 6, add);
      send(s, 5, add, { q: { e: "Order 5 is paid now. Notebook C is still empty. Where is the note written?", c: "Next: send(\"order-5\", \"paid\"). Partition 2 is still empty. Where does the record go?" }, opts: [{ e: "Notebook A", c: "Partition 0" }, { e: "Notebook B", c: "Partition 1" }, { e: "Notebook C, it has room", c: "Partition 2, it's empty" }], a: 1, why: { e: "The order number decides, not the free space. That way, all news about one order stands in one place, in the right order.", c: "Same key, same hash, same partition. Only inside one partition does Kafka promise an order." } });
      send(s, 7, add); send(s, 8, add);
      mails(s, add);
      stats(s, add, { q: { e: "Ida has read \"6 new\". The sales team's bookmark is still at the start of notebook A. What do they read there now?", c: "email has read \"6 new\" from p0. The offset of stats in p0 is still 0. What does stats get when it polls now?" }, opts: [{ e: "Nothing, Ida took it", c: "Nothing, it was consumed" }, { e: "Only notes written from now on", c: "Only records sent from now on" }, { e: "The same note, \"6 new\"", c: "The same record, \"6 new\"" }], a: 2, why: { e: "Reading takes nothing away. Ida only moved her own team's bookmark.", c: "A log isn't a queue: reading removes nothing. Each group has its own offsets." } });
      resize(s, 3, add);
      mails(s, add);
      seek(s, 0, 0, add, { q: { e: "The sales team made a mistake and puts its bookmark in A back to the start. Who reads \"6 new\" again?", c: "stats had a bug and calls seek(0, 0). Who gets \"6 new\" again?" }, opts: [{ e: "Both teams", c: "Both groups" }, { e: "Only the sales team", c: "Only stats" }, { e: "Nobody, the note is used up", c: "Nobody, the record is gone" }], a: 1, why: { e: "The bookmarks belong to the team. One team can start again without the other one noticing.", c: "Offsets are kept for each group and partition. A replay in one group doesn't touch the others." } });
      stats(s, add);
      add(null, s, "Your turn. Write notes by pressing an order, let the teams read, or press any note to move the sales team's bookmark.", "Your turn. Press a key to send, let the groups poll, or press any record to move the offset of <code>stats</code>.");
      return [s.logs, s.mail, s.stat, s.mailRead, s.statRead];
    },
    acts: s => [
      { k: "mail", n: { e: "Text team reads", c: "email: poll" }, ic: "read" },
      { k: "stat", n: { e: "Sales team reads", c: "stats: poll" }, ic: "read" },
      { k: "more", n: { e: "1 more texter", c: "email: add 1" }, ic: "plus", off: s.size > 3, more: true },
      { k: "less", n: { e: "1 texter less", c: "email: remove 1" }, ic: "minus", off: s.size < 2, more: true },
    ],
    tap: k => ({ act: k }),
    act(s, k, put, inp, o) {   // o.skipped: they pressed before the example had finished playing
      const E0 = o && o.skipped ? "The example was played to its end first. " : "", add = (l, st, e, c, q) => put(l, st, E0 + e, E0 + c, q);
      if (k === "mail") mails(s, add);
      else if (k === "stat") stats(s, add);
      else if (k === "more" || k === "less") resize(s, s.size + (k === "more" ? 1 : -1), add);
      else if (k[0] === "o") send(s, +k.slice(1), add);
      else seek(s, +k[1], +k.slice(3), add);
    },
    draw(s, { code: C }) {
      const X = j => 58 + 46 * j, Y = p => (C ? 54 : 38) + p * 84, N = [], E = [], hit = (p, j) => s.now.some(x => x[0] === p && x[1] === j);
      if (C) for (let j = 0; j < 7; j++) N.push({ k: "i" + j, x: X(j), y: -4, r: .1, v: "", sub: j });
      for (let p = 0; p < 3; p++) {
        const m = [0, 1, 2, 3].find(q => q < s.size && p % s.size === q);
        N.push({ k: "l" + p, x: 36, y: Y(p), hide: true, v: "" }, { k: "z" + p, x: 357, y: Y(p), hide: true, v: "" }, { k: "b" + p, x: 17, y: Y(p), ...(C ? { box: true, bw: 30 } : { pic: "notebook", pw: 34 }), v: C ? "p" + p : BOOK[p], sub: C ? "c" + m : TEAM[m], cls: C ? "wait" : "" });
        E.push({ a: "l" + p, b: "z" + p, cls: "dim" });
        s.logs[p].forEach((r, j) => N.push({ k: `n${p}-${j}`, x: X(j), y: Y(p), box: true, bw: 44, v: r.join(" "), cls: hit(p, j) ? "on" : "", tap: `n${p}-${j}`, lbl: `${r.join(" ")}. Press to put the ${C ? "offset of stats" : "sales team's bookmark"} here` }));
        N.push({ k: "t" + p, x: X(s.mail[p]), y: Y(p) - 26, r: 9.5, v: C ? "E" : "T", cls: "seen" }, { k: "c" + p, x: X(s.stat[p]), y: Y(p) + 26, r: 9.5, v: "S", cls: "seen" });
      }
      // what T and S mean, at the right end of the first row: only order 6 is written there, so nothing ever comes that far
      N.push({ k: "lt", x: 284, y: Y(0) - 36, r: .1, v: "", sub: C ? "E: offset of email" : "T: text team's bookmark" }, { k: "ls", x: 284, y: Y(0) + 16, r: .1, v: "", sub: C ? "S: offset of stats" : "S: sales team's bookmark" });
      const spare = s.size > 3 ? " (1 idle)" : "";
      return [
        { t: "cells", cap: C ? "Keys, and the next event of each" : "", items: ORD.map(o => { const v = next(s, o); return { k: o, ...(C ? {} : { pic: PLANT[o] }), v: (C ? "key " : "Order ") + o, sub: v ? (C ? v : "next: " + v) : C ? "done" : "finished", cls: v ? "" : "dim", tap: "o" + o, lbl: `Order ${o}, ${v ? "next: " + v : "finished"}. Press to ${C ? "send" : "write it"}` }; }) },
        { t: "graph", h: C ? 260 : 255, mw: 560, can: C ? "Press a record to put offset S there" : "Press a note to put bookmark S there", alt: "Three rows of notes with the bookmarks of two teams", nodes: N, edges: E },
        { t: "vars", half: true, more: true, items: C ? [["E lag", lag(s, "mail")], ["S lag", lag(s, "stat")], ["email members", s.size + spare]] : [["T unread", lag(s, "mail")], ["S unread", lag(s, "stat")], ["Texters", s.size + spare]] },
        { t: "list", kind: "plain", half: true, more: true, cap: C ? "stats has read (last 5)" : "The sales team has read (last 5)", items: s.statRead.map((r, i) => ({ v: r.join(" "), k: i })).slice(-5), empty: "nothing yet" },
      ];
    },
    goals: [
      { n: { e: "Get one texter to stand around idle while there are still unread notes for the text team", c: "Have an idle consumer in email although its lag is above 0" }, ok: x => x.s.size > 3 && lag(x.s, "mail") > 0, by: { acts: ["more"] } },
      { n: { e: "Text team: everything read. Sales team: 6 or more notes unread. Both at the same moment", c: "email has lag 0 while stats has a lag of 6 or more" }, ok: x => lag(x.s, "mail") === 0 && lag(x.s, "stat") >= 6, by: { acts: ["o6", "o7", "mail", "mail"] } },
      { n: { e: "Make the sales team read that an order is paid, without ever reading that it was new", c: "Make stats read a \"paid\" whose \"new\" it never read" }, ok: x => x.s.statRead.some((r, i) => r[1] === "paid" && !x.s.statRead.slice(0, i).some(q => q[0] === r[0] && q[1] === "new")), by: { acts: ["n1-1", "stat"] } },
    ],
    think: ["Ask: <b>is it a job to be done once, or news that many want to know?</b> For news, don't hand it over. Write it down and let everyone keep their own place.", "Ask <b>which events must stay in order</b>. Give those the same key. All others may run side by side.", "Want more speed? Count the partitions first. More readers than partitions don't help."],
    life: ["Companies send clicks, orders and payments through Kafka, and several systems read the same events, each at its own speed.", "Streams of measurements from cars or machines are stored this way, so that a new program can start with last week's data.", "A TV series on a streaming service: everyone in the family has their own place in it, and watching it doesn't use it up."],
    map: [["The three notebooks", "One topic with 3 partitions"], ["A note", "A record: <code>(key, value)</code>"], ["The order number", "The key: it decides the partition"], ["A team", "A consumer group"], ["One person of the text team", "A consumer, <code>member</code>"], ["A bookmark", "The offset of a group in one partition"], ["Unread notes", "Lag"], ["Putting the bookmark back", "<code>seek</code>, a replay"]],
    limit: "Here each reader takes one note at a time and moves the bookmark at once. Real consumers fetch many records together, and they should commit the offset after the work is done, or a crash skips events. Kafka also keeps copies of each partition on several machines and throws old records away after a set time. Which hash function picks the partition depends on the client library. When you add partitions, a key can move to another one. And with the usual settings, a new group starts at the end of the log, not at offset 0.",
    pre: R`from zlib import crc32
class Shop:
    def __init__(self):
        self.t = Topic(3); self.mail, self.stat = Group(self.t, 1), Group(self.t, 1); self.got, self.seen = [], []
    def press(self, k):
        logs = self.t.logs
        if k == "mail": self.got += [r for r in [self.mail.poll(m) for m in range(self.mail.size)] if r]
        elif k == "stat": self.seen += [r for r in [self.stat.poll(0)] if r]
        elif k in ("more", "less"):
            self.mail.size += 1 if k == "more" else -1
            Group(self.t, self.mail.size).poll(0)
        elif k[0] == "o":
            key = "order-" + k[1:]; n = sum(r[0] == key for l in logs for r in l)
            if n < 3: self.t.send(key, ["new", "paid", "sent"][n])
        else:
            p, i = map(int, k[1:].split("-"))
            if i < len(logs[p]) and i != self.stat.offset[p]: self.stat.seek(p, i)
    def report(self):
        f = lambda L: [[int(k[6:]), v] for k, v in L]
        return [[f(l) for l in self.t.logs], self.mail.offset, self.stat.offset, f(self.got), f(self.seen)]`,
    py: (_, acts) => `s = Shop()\nfor k in ${JSON.stringify(["o5", "o6", "o5", "o7", "o8", "mail", "stat", "more", "more", "mail", "n0-0", "stat", ...acts])}: s.press(k)\nRESULT = s.report()`,
    out: r => { const s = r.steps[r.steps.length - 1].s; return [s.logs, s.mail, s.stat, s.mailRead, s.statRead]; },
  });
})();
}
// ==== hld.microservices ====
{
// One app or several services: one order goes through the same three parts, with or without a network in between.
(() => {
  const K = ["stock", "pay", "ideas"], HOP = 5, WORK = 10, SLOW = 200, X = { stock: 62, pay: 180, ideas: 298 };
  const NM = { stock: ["Oven", "stock"], pay: ["Drinks", "pay"], ideas: ["Balloons", "ideas"] }, GET = { stock: "the pizza", pay: "the drink", ideas: "the balloon" }, PIC = { stock: ["oven", "pizza"], pay: ["bottle", "cup"], ideas: ["balloon", "balloon"] };
  const code = t => `<code>${t}</code>`, sec = n => n + " seconds", NEXT = { ok: "slow", slow: "down", down: "ok" };
  const ms = st => st === "slow" ? SLOW : WORK;
  // the same order in either plan, without the pictures: used for the comparison at the end
  function sim(inp, plan) {
    let took = 0; const done = [];
    for (const k of K) {
      const st = inp[k];
      if (plan === "one") { if (st === "down") return ["down", took]; took += ms(st); continue; }
      const need = 2 * HOP + ms(st), ok = st !== "down" && need <= inp.limit; took += ok ? need : inp.limit;
      if (ok) done.push(k); else if (k !== "ideas") { for (const d of done.reverse()) took += 2 * HOP + ms(inp[d]); return ["cancelled", took]; }
    }
    return ["done", took];
  }
  const ONE = R`STEPS = ["stock", "pay", "ideas"]

# One program. app.run(name) is a normal function call:
# it returns the ms it took. If a part crashes, the
# whole program ends.
def place_order(app):
    took = 0
    with app.db.transaction():    # all or nothing
        for name in STEPS:
            took += app.run(name)
    return "done", took`;
  const MANY = R`HOP = 5    # ms over the network, one way
# (service, can we do without it?)
STEPS = [("stock", False), ("pay", False), ("ideas", True)]

def call(service, limit):
    took = HOP + service.ms + HOP
    if service.down or took > limit:
        return False, limit    # waited, but no answer
    return True, took

def place_order(services, limit):
    took, done = 0, []
    for name, optional in STEPS:
        ok, ms = call(services[name], limit)
        took += ms
        if ok:
            done.append(name)
        elif not optional:
            for earlier in reversed(done):    # undo
                took += call(services[earlier], limit)[1]
            return "cancelled", took
    return "done", took`;
  const start = { plan: "many", limit: 1000, stock: "ok", pay: "ok", ideas: "slow" };
  PLAY({
    id: "hld.microservices",
    name: { e: "One big kitchen, or a row of small stalls?", c: "One order in a monolith and in microservices" },
    story: { e: "A festival meal is a pizza, a drink and a free balloon. Either one kitchen makes it all, or Sam fetches it from three stalls.", c: "An order needs <code>stock</code> and <code>pay</code>; <code>ideas</code> is an extra. One program does all three, or three services, over the network." },
    task: ({ plan }) => plan === "one" ? { e: "Say what one slow or broken part does to the whole meal. Then press a part to make it slow or blow the fuse.", c: "Say what one slow or broken part does to the whole order. Then press a part to slow it down or crash it." }
      : { e: "Say what one slow stall does to the whole meal. Then press a stall to slow it down or cut its power.", c: "Say what one slow service does to the whole order. Then press a service to slow it down or crash it." },
    press: ({ plan }) => plan === "one" ? { e: "Each press changes a part of the kitchen: first slow, then it blows the fuse, then fine again.", c: "Each press changes a part of the program: first slow, then it crashes, then healthy again." }
      : { e: "Each press changes a stall: first slow, then without power, then fine again.", c: "Each press changes a service: first slow, then down, then healthy again." },
    watch: { e: "What is on the tray already, and what the whole meal is still waiting for.", c: "How <code>took</code> grows, and which part the whole order is waiting for." },
    got: ({ plan }) => plan === "one" ? { e: "One kitchen saves all the walking, so a single meal is quick. But all parts share one fuse: when one of them blows it, everything stops. And a slow part holds up the whole meal here too.", c: "One program needs no network between its parts, and a transaction undoes a half-finished order. But all share one process: when one part crashes it, all are gone. And a slow part holds up the whole order here too." }
      : { e: "Three stalls don't make a meal faster: each costs a walk, and each can be slow or lose its power. One without power doesn't have to stop everything, if Sam has a plan: how long to wait, what to leave out, what to undo.", c: "Services don't make one order faster: every call crosses the network, and each service can be slow or down. One failure doesn't have to stop everything, if every call has a timeout and a plan for no answer." },
    quiz: { q: { e: "A bigger meal needs 10 stalls instead of 3. Now and then a stall has no power, each on its own days. How often does the meal fail now?", c: "An order now needs 10 services instead of 3. Now and then a service is down, each at its own times. How often does the order fail now?" },
      opts: [{ e: "Less often, more stalls share the risk", c: "Less often, more services share the risk" }, { e: "Just as often as before", c: "Just as often as before" }, { e: "More often, any of them can stop it", c: "More often, any of them can stop it" }], a: 2,
      why: { e: "The meal needs every one of the ten, so each further stall is one more thing that can go wrong. That's why it helps to know what a meal can do without.", c: "The order needs every one of the ten, so each further call is one more thing that can fail. That's why it helps to know what an order can do without." } },
    start,
    inputs: [
      { k: "plan", n: { e: "Built as", c: "Architecture" }, t: "pick", opts: [["one", { e: "One kitchen", c: "Monolith" }], ["many", { e: "Three stalls", c: "Microservices" }]] },
      { k: "limit", n: { e: "Sam gives up on a stall after", c: "Timeout for a call" }, t: "pick", num: true, opts: [[10, { e: "10 s", c: "10 ms" }], [50, { e: "50 s", c: "50 ms" }], [1000, { e: "1000 s", c: "1000 ms" }]] },
    ],
    tries: [
      { n: { e: "Sam is in a hurry", c: "A very short timeout" }, inp: { ...start, limit: 10, ideas: "ok" } },
      { n: { e: "One kitchen, slow drinks", c: "Monolith, pay is slow" }, inp: { ...start, plan: "one", pay: "slow", ideas: "ok" } },
      { n: { e: "All is well, three stalls", c: "All healthy, services" }, inp: { ...start, ideas: "ok" } },
    ],
    random(r) { const p = () => ["ok", "ok", "slow", "down"][Math.floor(r() * 4)]; return { plan: r() < .4 ? "one" : "many", limit: [10, 50, 1000][Math.floor(r() * 3)], stock: p(), pay: p(), ideas: p() }; },
    hint: { e: "Press the oven, the drinks or the balloons, and see what the change does to both ways.", c: "Press a part to change its health, and see what that does to both designs." },
    code: ({ plan }) => plan === "one" ? ONE : MANY,
    run(inp, add) {
      const one = inp.plan === "one", s = { at: null, go: null, done: [], bars: [], took: 0, n: 0, dark: false, late: [], end: null, both: null };
      const L = one ? { a: [7, 8] } : { a: [12] }, ill = K.filter(k => inp[k] !== "ok"), alive = K.filter(k => inp[k] !== "down"), pen = (k, d, cls) => { s.bars.push({ a: s.took, b: s.took + d, v: k, cls }); s.took += d; };
      const about = ill.length ? ill.map(k => `The ${NM[k][0].toLowerCase()} ${inp[k] === "slow" ? `need${k === "stock" ? "s" : ""} ${SLOW} seconds today instead of ${WORK}` : one ? "will blow the fuse" : `ha${k === "stock" ? "s" : "ve"} no power`}`).join(". ") + "." : "All three are fine today.";
      const aboutC = ill.length ? ill.map(k => `${code(k)} ${inp[k] === "slow" ? `is slow: ${SLOW} ms instead of ${WORK}` : one ? "is about to crash" : "is down"}`).join(", ") + "." : "All parts are healthy.";
      add(L.a, s, one ? `One kitchen, one fuse. Everything is within reach. ${about}` : `Three stalls, each with its own power. Sam fetches the meal, one stall after the other. ${about}`, one ? `One program, so a call is only a function call. ${aboutC}` : `Three programs. ${code("place_order")} calls one after the other. ${aboutC}`);
      let end = "done";
      for (const k of K) {
        const st = inp[k], [e, c] = NM[k], need = 2 * HOP + ms(st); s.at = k; s.go = { k: ++s.n, a: "desk", b: k };
        if (one) {
          if (st === "down") {
            const ask = { q: { e: `The fuse blows at the ${e.toLowerCase()}. What still works in this kitchen?`, c: `${c} crashes. Which parts of the program still run?` }, opts: [{ e: `Everything but the ${e.toLowerCase()}`, c: `All but ${c}` }, { e: "Nothing", c: "None" }, { e: "Only what was finished before", c: "Only the parts before it" }], a: 1, why: { e: "One kitchen has one fuse. When it blows, everybody stands in the dark.", c: "All parts share one process. When the process ends, all of them end." } };
            s.dark = true; s.go = null; end = "down";
            add([9, 10, 8], s, `The fuse blows, and the whole kitchen is dark${k === "ideas" ? ", all because of a balloon" : ""}. Nobody gets anything now, and this meal is given up.`, `The program ends inside ${code(`app.run("${c}")`)}. Every part is gone, not only ${code(c)}. The transaction leaves no half-finished order behind.`, ask);
            break;
          }
          pen(k, ms(st), st === "slow" ? "wait" : "seen"); s.done.push(k);
          add([9, 10], s, st === "slow" ? `The ${e.toLowerCase()} ${k === "stock" ? "takes" : "take"} ${SLOW} seconds, and the meal has to wait. One kitchen doesn't make slow work faster.` : k === "stock" ? `One turn, ${sec(WORK)}, done. In one kitchen nobody has to walk.` : `One step to the side and ${sec(WORK)} of work. The whole meal stays in one room.`, `${code(c)} returns after ${ms(st)} ms. ${st === "slow" ? "A slow function holds up its caller, also in one program." : k === "stock" ? "A function call itself costs next to nothing." : "Still the same program, so no message can get lost on the way."}`);
          continue;
        }
        add([13, 14, 6], s, `Sam walks to the ${e.toLowerCase()}, ${sec(HOP)} each way. ${k === "stock" ? "In one kitchen this walk wouldn't exist." : k === "pay" ? "Every stall costs a walk." : "That's the third walk for one meal."}`, `A request to ${code(c)}: ${HOP} ms there, ${HOP} ms back. ${k === "stock" ? "In one program this would be a plain function call." : k === "pay" ? "Every call pays for the network again." : "The calls run one after the other, so all the waiting adds up."}`);
        const ok = st !== "down" && need <= inp.limit; s.go = null;
        if (ok) {
          const ask = st === "slow" ? { q: { e: `The ${e.toLowerCase()} ${k === "stock" ? "is" : "are"} slow today. Sam waits up to ${sec(inp.limit)}. What happens to the whole meal?`, c: `${c} needs ${SLOW} ms, the timeout is ${inp.limit} ms. What happens to the order?` }, opts: [{ e: `It goes out without ${GET[k]}`, c: `It continues without ${c}` }, { e: "All of it waits", c: "All of it waits" }, { e: "Another stall helps out", c: "Another service takes over" }], a: 1, why: { e: `Sam stands there until ${GET[k]} is ready. ${k === "ideas" ? "The pizza gets cold because of a little extra." : "One slow stall holds up everything after it."}`, c: "The calls run one after the other, so their times add up. One slow service is enough to make the whole order slow." } } : null;
          pen(k, need, st === "slow" ? "wait" : "seen"); s.done.push(k);
          add([7, 9, 15, 16, 17], s, st === "slow" ? `${GET[k][0].toUpperCase() + GET[k].slice(1)} took ${sec(SLOW)}, and Sam had to stand there all that time. ${K.every(q => q === k || inp[q] === "ok") ? "The other stalls are fine, but this meal is late." : "One slow stall holds up the whole meal."}` : `${GET[k][0].toUpperCase() + GET[k].slice(1)} is on the tray: ${sec(WORK)} of work, ${sec(2 * HOP)} of walking.`, st === "slow" ? `${need} ms is below the timeout of ${inp.limit} ms, so the call waits it out. One slow service makes the whole chain slow.` : `${code(c)} answers after ${need} ms: ${WORK} ms of work, ${2 * HOP} ms of network.`, ask);
          continue;
        }
        pen(k, inp.limit, "bad"); s.late.push(k);
        const healthy = st === "ok", why = healthy ? [`Sam gives up after ${sec(inp.limit)}, but the walk and the work take ${need}. Nothing is wrong at this stall: Sam is too impatient.`, `The timeout of ${inp.limit} ms is shorter than a healthy answer, ${need} ms. A timeout like this breaks working services.`] : st === "slow" ? [`${sec(inp.limit)} are over, and Sam stops waiting.`, `${need} ms would be over the timeout of ${inp.limit} ms, so the call gives up.`] : [`No answer comes. Sam waits ${sec(inp.limit)} and gives up. ${alive.length ? "The stalls with power carry on." : "No other stall has power either."}`, `${code(c)} doesn't answer, and the caller can't know whether it's down or only slow. The timeout ends the wait after ${inp.limit} ms. ${alive.length ? "The services that are up still run." : "The others are down too."}`];
        const ask = k === "pay" && s.done.length ? { q: { e: `${st === "down" ? "No drink today" : "No drink in time"}, so this meal can't be sold. What about the pizza on the tray?`, c: "pay gives no answer, and stock has already put the items aside. What now?" }, opts: [{ e: "It goes away by itself", c: "The database undoes it" }, { e: "Sam has to take it back", c: "A second call has to undo it" }, { e: "The guest gets it for free", c: "The order goes through anyway" }], a: 1, why: { e: "At the oven, nobody knows about the drinks. Somebody has to walk back and tell them.", c: "Each service has its own data, so no single transaction covers both. An extra call has to undo the first step. That is a saga." } } : k === "ideas" ? { q: { e: `${st === "down" ? "The balloons have no power" : "No balloon in time"}. What does Sam do with the pizza and the drink?`, c: "ideas gives no answer. What happens to the order?" }, opts: [{ e: "Hand them over", c: "It goes through" }, { e: "Take both back", c: "It is cancelled" }, { e: "Start again at the oven", c: "It starts again" }], a: 0, why: { e: "Nobody orders a meal for the balloon. A good plan knows what can be left out.", c: "ideas is optional. The page then shows no suggestions: that is a fallback." } } : null;
        add(k === "ideas" ? [7, 8, 15, 16, 18] : [7, 8, 15, 16, 18], s, `${why[0]}${k === "ideas" ? " The balloon is only an extra, so the meal goes out without it." : ""}`, `${why[1]}${k === "ideas" ? ` ${code("ideas")} is optional, so the order goes on without it.` : k === "pay" && st === "slow" ? " Careful: the payment may still have happened." : ""}`, ask);
        if (k !== "ideas") {
          for (const d of s.done.slice().reverse()) { s.at = d; s.go = { k: ++s.n, a: "desk", b: d }; pen(d, 2 * HOP + ms(inp[d]), "bad"); s.done = s.done.filter(q => q !== d); add([19, 20], s, `Sam carries ${GET[d]} back to the ${NM[d][0].toLowerCase()}. Another walk, only to undo something.`, `Compensation: another call tells ${code(d)} to release what it had put aside. In one program, the transaction would do that.`); }
          end = "cancelled"; break;
        }
      }
      s.at = null; s.go = null; s.end = end;
      const E = { done: s.done.length < 3 ? `The meal goes out after ${sec(s.took)}, only without a balloon.` : `The meal is complete, after ${sec(s.took)}.`, cancelled: `No meal for this guest, after ${sec(s.took)}. ${alive.length ? "But the stalls with power can still serve other guests." : "And no stall has power today."}`, down: "No meal, and nobody else gets one either until the power is back." }[end];
      const C = { done: `Returns ${code(`"done", ${s.took}`)}${s.done.length < 3 ? ", without suggestions" : ""}.`, cancelled: `Returns ${code(`"cancelled", ${s.took}`)}. ${alive.length ? "The services that are up can still do their part for others." : "All three services are down."}`, down: "No return value: the program is gone. Every page of the shop is down until it is started again." }[end];
      add(end === "done" ? (one ? [11] : [22]) : end === "cancelled" ? [21] : null, s, E, C);
      const a = sim(inp, "one"), b = sim(inp, "many"); s.both = [a, b]; const fine = a[0] === "done" && b[0] === "done";
      const cmp = a[0] === "down" ? b[0] === "done" ? ["One blown fuse stops the whole kitchen. The stalls still get this meal out.", "The crash takes the whole monolith down. The services finish the order."] : !alive.length ? ["Neither gets this meal out. When everything is without power, three stalls are no better than one kitchen.", "Both lose this order. When every service is down, splitting up doesn't help."] : ["Neither gets this meal out. But the kitchen is dark for everybody, and the stalls with power can go on selling.", "Both lose this order. The monolith is down for everyone, while the services that are up keep running."]
        : b[0] !== "done" ? ["The kitchen manages this meal. The stalls don't, because Sam gives up too early.", "The monolith finishes. The services don't, because the timeout ends a needed call."]
          : b[1] > a[1] ? [`Same food, same work. The stalls need ${sec(b[1] - a[1])} more, for walking.`, `The same work. The services need ${b[1] - a[1]} ms more, all of it network.`] : [`The kitchen waits for everything. Sam doesn't wait for the slow balloons and saves ${sec(a[1] - b[1])}.`, `The monolith waits for the slow part. The timeout and a fallback save the services ${a[1] - b[1]} ms.`];
      const vs = [a[1], b[1]], ask = fine && vs[0] !== vs[1] ? { q: { e: "The same meal on the same day: which way is quicker?", c: "The same order: which way is faster?" }, opts: [{ e: "One kitchen", c: "Monolith" }, { e: "Three stalls", c: "Microservices" }, { e: "No difference", c: "No difference" }], a: a[1] < b[1] ? 0 : 1, why: a[1] < b[1] ? { e: "The cooks work just as fast, but nobody has to walk between them. Splitting up doesn't make one meal faster.", c: "The work is the same, but function calls don't cross a network. Splitting up doesn't make one request faster." } : { e: "Only because Sam may leave the balloon out. The walking still costs time.", c: "Only because of the timeout and the fallback. The network still costs time." } } : null;
      add(null, s, `${cmp[0]} ${one ? "Press a part to make it slow or blow the fuse" : "Press a stall to slow it down or cut its power"}, and compare again.`, `${cmp[1]} Press a ${one ? "part" : "service"} to change its health and compare again.`, ask);
      return [end, s.took];
    },
    draw(s, { inp, code }) {
      const one = inp.plan === "one", v = code ? 1 : 0, u = code ? " ms" : " s", names = { stock: code ? "stock" : "pizza", pay: code ? "pay" : "drink", ideas: code ? "ideas" : "balloon" }, box = (n, x0, y0, x1, y1) => [[[n + 1, x0, y0], [n + 2, x1, y0], [n + 3, x1, y1], [n + 4, x0, y1]].map(([k, x, y]) => ({ k, x, y, v: "", hide: true })), [1, 2, 3, 4].map(q => ({ a: n + q, b: n + (q % 4 + 1), cls: s.dark ? "bad" : "seen" }))];
      const [bn, be] = one ? code ? box("w", 6, 10, 354, 194) : box("w", 4, 4, 356, 240) : [[], []], wd = { ok: ["fine", "healthy"], slow: ["slow", "slow"], down: ["no power", "down"] };
      // everyday: the tray on top, below it Sam (or the cook), who goes to a stall and comes back, and the three stalls
      const tray = s.dark ? [] : s.done, TX = { stock: 101, pay: 185, ideas: 268 }, end = s.dark ? "bad" : s.end === "done" ? "ok" : s.end ? "bad" : "";
      const nodes = [...(code ? [{ k: "desk", x: 180, y: 46, v: "place_order", box: true, cls: end }] : [{ k: "desk", x: 180, y: 60, v: "", hide: true }, { k: "t0", x: tray.length ? 43 : 60, y: 27, v: "", hide: true }, { k: "t1", x: tray.length ? 44 : 61, y: 27, v: "", hide: true }, ...tray.map(k => ({ k: "on-" + k, x: TX[k], y: 27, v: names[k], pic: PIC[k][1], pw: 36, lab: "right" }))]),
        ...K.map(k => ({ k, x: X[k], y: code ? 150 : 182, v: NM[k][v], ...(code ? { box: true, bw: 86 } : { pic: PIC[k][0], pw: 48 }), tap: k, lbl: `${NM[k][v]}, ${wd[inp[k]][v]}: make it ${{ slow: "slow", down: "fail", ok: "work again" }[NEXT[inp[k]]]}`, sub: one && inp[k] === "down" && !s.dark ? (code ? "will crash" : "bad fuse") : s.dark ? (code ? "gone" : "dark") : inp[k] === "down" ? wd.down[v] : (inp[k] === "slow" ? "slow, " : "") + ms(inp[k]) + u, cls: s.dark || inp[k] === "down" && !one ? "bad" : k === s.at ? "on" : inp[k] === "slow" ? "wait" : s.done.includes(k) ? "seen" : "" })),
        ...(code ? [] : [{ k: "who", x: s.go ? X[s.go.b] : 180, y: s.go ? 127 : 76, v: one ? "Cook" : "Sam", pic: one ? "cook" : "person", pw: 38, lab: !one && s.go && s.go.b === "stock" ? "left" : "right", cls: end }])];
      const tm = Math.max(40, s.took);
      return [
        { t: "graph", h: code ? 202 : 246, mw: 500, cap: code ? one ? "One program, one process" : "Three programs, one network" : one ? "One kitchen with one fuse" : "Three stalls, each with its own power", alt: code ? one ? "One program with three parts" : "Three separate programs, and calls to them" : one ? "One kitchen with an oven, drinks, balloons and a cook" : "Three stalls, and Sam who walks to them",
          nodes: nodes.concat(bn), edges: (one && !code ? [] : K.map(k => ({ a: "desk", b: k, v: one || !code && k === "pay" && s.go && s.go.b === k ? undefined : `${HOP}${u}`, cls: k === s.at ? "on" : "" }))).concat(code ? [] : [{ a: "t0", b: "t1", v: tray.length ? "On the tray" : "The tray is empty" }], be), msgs: code && s.go ? [{ k: s.go.k, a: s.go.a, b: s.go.b, v: "call" }] : [] },
        s.both ? { t: "bars", k: "both", cap: code ? "The same order in both designs (ms)" : "The same meal, both ways (seconds)", items: s.both.map((r, i) => ({ k: "p" + i, n: i ? (code ? "Services" : "Stalls") : code ? "Monolith" : "Kitchen", v: r[1], show: r[0] === "done" ? r[1] + u : r[0] === "down" ? (code ? "app down" : "all dark") : code ? "cancelled" : "no meal", cls: r[0] !== "done" ? "bad" : (inp.plan === "one") === !i ? "on" : "" })) }
          : { t: "time", k: "time", left: 8, max: tm, tick: tm > 1500 ? 500 : tm > 700 ? 200 : tm > 300 ? 100 : tm > 100 ? 50 : 10, cap: code ? `took = ${s.took} ms` : `Time so far: ${sec(s.took)}`, lanes: [{ n: "", bars: s.bars.map((b, i) => ({ ...b, k: i, v: names[b.v] })) }] },
        code ? { t: "list", kind: "plain", more: true, cap: one ? "Finished parts" : "done", items: tray.map(k => ({ v: k, k, cls: k === s.at ? "on" : "" })), empty: s.dark ? "rolled back" : "[]" } : null,
      ];
    },
    tap(k, s, inp) { inp[k] = NEXT[inp[k]]; return { inp }; },
    goals: [
      { n: { e: "The balloons are slow. Still get the meal out in under 100 seconds", c: "ideas is slow. Still finish the order in under 100 ms" }, ok: x => x.end && x.inp.ideas === "slow" && x.result[0] === "done" && x.result[1] < 100, by: { inp: { ...start, limit: 50 } } },
      { n: { e: "Make Sam carry a pizza back", c: "Make the order undo its call to stock" }, ok: x => x.end && x.result[0] === "cancelled" && x.inp.pay !== "ok" && x.steps.some(t => t.l.includes(20)), by: { inp: { ...start, limit: 50, pay: "down", ideas: "ok" } } },
      { n: { e: "Lose a pizza and a drink because of a balloon", c: "Lose a paid order because ideas fails" }, ok: x => x.end && x.result[0] === "down" && x.inp.ideas === "down" && x.inp.stock !== "down" && x.inp.pay !== "down", by: { inp: { ...start, plan: "one", ideas: "down" } } },
    ],
    think: ["Start with <b>one app with clear parts inside</b>. Split a part off when there is a reason: its own team, its own release days, or a very different load.", "For every call to another service ask: how long do we wait, and what do we do without an answer?", "Ask of every part whether the order needs it. What is only nice to have must never stop what is needed.", "Each service keeps its own data. Three services on one database are still tied together."],
    life: ["A department store under one roof, or a street of small shops.", "Large companies like Amazon and Netflix split their systems so that many teams can release on their own.", "A product page that still opens when the \"you may also like\" row is empty."],
    map: [["One kitchen with one fuse", "A monolith: one process"], ["Stalls with their own power", "Microservices"], ["Sam's walk", "A network call, <code>HOP</code>"], ["How long Sam waits", "The timeout, <code>limit</code>"], ["Leaving out the balloon", "A fallback"], ["Carrying the pizza back", "Compensation in a saga"]],
    limit: "This is a small model with made-up times. In a real monolith many errors only hurt one request; here \"down\" means a crash of the whole program, and you would usually run several copies. Sam could see that a stall is dark, but a program often only notices that no answer comes. The picture also leaves out the main reason to split: many teams that want to release without waiting for each other.",
    pre: `from types import SimpleNamespace as NS
from contextlib import nullcontext
class Crash(Exception): pass
class App:
    def __init__(self, parts):
        self.parts, self.clock, self.db = parts, 0, NS(transaction=nullcontext)
    def run(self, name):
        if self.parts[name].down: raise Crash()
        self.clock += self.parts[name].ms
        return self.parts[name].ms
def attempt(app):
    try: return place_order(app)
    except Crash: return "down", app.clock`,
    py: inp => { const p = `{${K.map(k => `"${k}": NS(ms=${ms(inp[k])}, down=${inp[k] === "down" ? "True" : "False"})`).join(", ")}}`; return inp.plan === "one" ? `attempt(App(${p}))` : `place_order(${p}, ${inp.limit})`; },
  });
})();
}
// ==== hld.queues ====
{
// A message queue: notes on a rail, helpers who take them, a crash before the acknowledgement, a second delivery and a dead-letter queue.
(() => {
  const co = t => `<code>${t}</code>`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], cnt = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`, H = i => "Helper " + (i + 1), W = i => "worker " + (i + 1);
  const opt = (...L) => L.map(([e, c]) => ({ e, c }));
  const once = (s, k, q) => s.asked[k] ? null : (s.asked[k] = 1, q);
  const src = ddp => R`class Queue:
    def __init__(self):
        self.waiting, self.taken, self.dead = deque(), {}, []
    def receive(self, now):
        msg = self.waiting.popleft()
        msg.tries += 1
        self.taken[msg.id] = (msg, now + 3)  # hidden
        return msg
    def ack(self, msg):
        del self.taken[msg.id]
    def put_back(self, msg):
        del self.taken[msg.id]
        full = msg.tries >= 3
        (self.dead if full else self.waiting).append(msg)
    def check(self, now):
        for msg, until in list(self.taken.values()):
            if now >= until:
                self.put_back(msg)

def handle(msg, done):
` + (ddp ? R`    if msg.id in done:
        return "seen before"
    charge(msg)      # ValueError if it can't be read
    done.add(msg.id)
    return "charged"` : R`    charge(msg)      # ValueError if it can't be read
    return "charged"`);
  const id2 = n => "m" + n;   // the name of a message in the code
  const name = (s, id) => String(id);
  function arrive(s, n, bad, add) {
    s.fresh = []; for (let k = 0; k < n; k++) { const id = s.next++; s.m[id] = { tries: 0, bad: !!bad }; s.waiting.push(id); s.fresh.push(id); }
    const L = s.fresh.map(i => name(s, i)), one = n === 1;
    add(null, s, bad ? `A new note, number ${L[0]}, is so smudged that nobody can read it. The customer has left, so nobody can ask, and it hangs with the others.` : one ? `One customer writes a note, hangs it on the rail and leaves. ${cnt(s.waiting.length, "note")} now ${s.waiting.length === 1 ? "waits" : "wait"}.` : `Three customers hang up their notes and leave at once. A rush only makes the row of notes longer.`,
      bad ? `Message ${co("m" + L[0])} is malformed: ${co("charge")} will raise ${co("ValueError")} each time. That's a <b>poison message</b>, but nobody knows yet.` : `The web server is the <b>producer</b>: it adds ${one ? `message ${co("m" + L[0])}` : `messages ${and(L.map(x => co("m" + x)))}`} to ${co("waiting")} and answers its user${one ? "" : "s"} at once. Queue depth: ${s.waiting.length}.`,
      n > 1 ? once(s, "rush", { q: { e: `Three customers come at once, and the shop has ${cnt(s.w.length, "helper")}. How long does the third one stand in the shop?`, c: `Three orders arrive at once, and there ${s.w.length === 1 ? "is 1 worker" : `are ${s.w.length} workers`}. How long does the third HTTP request take?` }, opts: opt(["Until a helper is free", "Until a worker is free"], ["Until their flowers are on the way", "Until the card is charged"], ["Only as long as it takes to hang up a note", "As long as it takes to add a message"]), a: 2, why: { e: "The note does the waiting, not the customer. That's the point of the rail.", c: "The producer hands off the work and returns. The message waits, not the user." } }) : null);
  }
  const back = (s, id) => { s.taken = s.taken.filter(x => x.id !== id); const m = s.m[id]; if (m.tries >= 3) { s.dead.push(id); return true; } s.waiting.push(id); return false; };
  function minute(s, add, inp) {
    const ddp = inp.list === "yes", acks = [], sentLine = ddp ? [21, 23, 24, 25] : [21, 22], E = [], C = [], L = [], did = []; let q = null;
    s.t++; s.fresh = [];
    s.w.forEach((w, i) => {
      if (!w.up || w.msg === null) return; const id = w.msg, m = s.m[id], n = name(s, id);
      if (w.phase === "done") { L.push(10); s.taken = s.taken.filter(x => x.id !== id); s.acked.push(id); if (m.early && m.sent === 1) s.safe = true; w.msg = null; acks.push([i, n]); C.push(`${W(i)} calls ${co("ack")}: ${co("m" + n)} is deleted.`); return; }
      if (m.bad) {
        const last = back(s, id); w.msg = null; L.push(21, ...(ddp ? [23] : []), 12, 13, 14); s.fresh.push(id);
        E.push(last ? `${H(i)} can't read note ${n}. That's the third try, so it goes into a box of its own, for a person to look at.` : `${H(i)} can't read note ${n} and hangs it back at the end. That was try ${m.tries}.`);
        C.push(last ? `${co("m" + n)} fails for the third time: ${co("put_back")} moves it to ${co("dead")}, the <b>dead-letter queue</b>.` : `${co("charge")} raises ${co("ValueError")}. ${co("m" + n)} goes back into ${co("waiting")} with ${co("tries = " + m.tries)}.`);
        if (last) q = once(s, "dead", { q: { e: `Note ${n} came back twice already. This is its third try, and nobody can read it. What should happen now?`, c: `${id2(n)} came back twice already, and now charge() fails on its third try. What should the queue do?` }, opts: opt(["Hang it back until somebody can read it", "Retry until it works"], ["Put it aside, for someone to look at later", "Move it aside, where a person can look at it"], ["Throw it away", "Delete it"]), a: 1, why: { e: "It would come back for ever and steal time from the good notes. Thrown away, the customer would never get an answer.", c: "Endless retries waste workers, and deleting loses the order. A dead-letter queue does neither." } });
        return;
      }
      w.phase = "done";
      if (ddp && m.sent) { s.skips++; L.push(21, 22); E.push(`${H(i)} looks at the list first: order ${n} was already sent. No second bouquet.`); C.push(`${co("m" + n)} is in ${co("done")}, so ${co("handle")} skips the charge. That's an <b>idempotent</b> consumer.`); }
      else { m.sent = (m.sent || 0) + 1; if (!s.sent.includes(id)) s.sent.push(id); L.push(...sentLine); E.push(m.sent > 1 ? `${H(i)} sends the flowers for note ${n}, for the ${m.sent === 2 ? "second" : m.sent === 3 ? "third" : m.sent + "th"} time. The note doesn't say that it was done before.` : `${H(i)} sends the flowers for note ${n}.`); if (m.sent > 1) C.push(`${W(i)} charges ${co("m" + n)} <b>again</b>. At-least-once delivery means that this can happen.`); else did.push([i, n]); }
      if (m.sent && m.tries > 1 && (m.sent > 1 || ddp)) q = q || once(s, "dup", { q: { e: `${H(i)} now has note ${n}. Its flowers were sent before, but it was never crossed off. ${ddp ? "This shop keeps a list of what was sent." : "The helpers don't keep a list."} What happens?`, c: `Worker ${i + 1} got ${id2(n)}, which was charged once but never acknowledged. ${ddp ? "handle() checks done." : "handle() has no check."} What happens?` }, opts: opt(["The customer gets a second bouquet", "The card is charged again"], ["Nothing is sent this time", "The charge is skipped"], ["The note disappears by itself", "The queue drops the copy"]), a: ddp ? 1 : 0, why: ddp ? { e: "One look at the list is enough. Doing the same note twice now does no harm.", c: "The queue may deliver twice. The consumer makes it harmless by remembering the IDs." } : { e: "To the helper it looks like any other note. The rail can't know that the flowers are already gone.", c: "The queue only knows that no ack came. It can't tell \"not done\" from \"done, but not acknowledged\"." } });
    });
    if (did.length) C.push(did.length < 2 ? `${W(did[0][0])} runs ${co("handle")}: ${co("m" + did[0][1])} is charged, but not acknowledged yet.` : `${and(did.map(([i, n]) => `${W(i)} charges ${co("m" + n)}`))}. No ${co("ack")} has been sent yet.`);
    const up = f => f && f[0].toUpperCase() + f.slice(1); let any = false;
    const Two = (e, c) => { any = true; return [e, c]; };
    if (acks.length) E.unshift(`${and(acks.map(([i, n]) => `${H(i)} crosses off note ${n}`))}. Only now ${acks.length > 1 ? "are they" : "is it"} really gone.`);
    if (E.length) add(L, s, ...Two(E.join(" "), C.map(up).join(" ")), q);
    const late = s.taken.filter(x => s.t >= x.until).map(x => x.id);
    if (late.length) {
      s.fresh = [];
      const L2 = [], gone = []; for (const id of late) { L2.push(16, 17, 18, 12, 13, 14); if (back(s, id)) gone.push(id); s.fresh.push(id); }
      const id = late[0], n = and(late.map(x => name(s, x))), one = late.length === 1, sent = s.m[id].sent;
      add(L2, s, ...Two(`Note${one ? "" : "s"} ${n} ${one ? "was" : "were"} taken 3 minutes ago and never crossed off. ${gone.length ? `${gone.length === late.length ? "It had" : "Some had"} three tries already, so ${gone.length === 1 ? "it goes" : "they go"} into the box for problems.` : `So ${one ? "it counts" : "they count"} as free again and ${one ? "goes" : "go"} to the end of the row.`}`, `${co("check")} finds that the time for ${late.map(x => co("m" + name(s, x))).join(" and ")} is up without an ${co("ack")} (the <b>visibility timeout</b>). ${gone.length ? `After three tries it goes to ${co("dead")}.` : `${one ? "It goes" : "They go"} back into ${co("waiting")} and will be delivered again.`}`));
    }
    const T = [], L3 = [];
    s.w.forEach((w, i) => { if (!w.up || w.msg !== null || !s.waiting.length) return; const id = s.waiting.shift(), m = s.m[id]; m.tries++; w.msg = id; w.phase = "took"; s.taken.push({ id, until: s.t + 3, w: i }); T.push([i, name(s, id)]); L3.push(5, 6, 7, 8); });
    if (T.length) s.fresh = [], add(L3, s, ...Two(`${and(T.map(([i, n]) => `${H(i)} takes note ${n}`))}. ${T.length > 1 ? "The notes aren't" : "The note isn't"} crossed off yet: until then, ${T.length > 1 ? "they are" : "it is"} only reserved.`, `${up(and(T.map(([i, n]) => `${W(i)} receives ${co("m" + n)}`)))}. ${T.length > 1 ? "Both kinds of bookkeeping" : "It moves"}`.replace("Both kinds of bookkeeping", "They move") + ` to ${co("taken")}, hidden from the others until minute ${s.t + 3}, but not deleted.`));
    if (!any) { const ill = s.w.every(w => !w.up), open = s.waiting.length + s.taken.length, own = s.taken.filter(x => s.w[x.w].msg !== x.id)[0], left = own && cnt(own.until - s.t, "more minute"); add(null, s, ill ? `A minute goes by. No helper is here${open ? ", but the notes don't get lost. They wait" : ", and there are no open notes"}.` : own ? `A minute goes by. Note ${own.id} stays reserved for ${left}, because nobody knows yet that its helper went home.` : "A minute goes by. No note is open, so there's nothing to do. Hang up a new order.", ill ? `One minute passes. All workers are down, ${open ? `but the queue keeps ${cnt(open, "message")} for them` : "and there are no open messages"}.` : own ? `One minute passes. ${co(id2(own.id))} stays hidden for ${left}: the queue doesn't know that its worker crashed.` : `One minute passes: ${co(`now = ${s.t}`)}. The queue is empty, so the workers are idle.`); }
  }
  function toggle(s, i, add) {
    const w = s.w[i]; s.fresh = [];
    if (!w) return add(null, s, "That helper doesn't work here any more. Press one you can see.", "That worker doesn't exist. Press one you can see.");
    if (!w.up) {
      if (s.taken.some(x => x.w === i)) return add(null, s, `${H(i)} has only just gone home. Let a few minutes pass and see what happens to the note.`, `Restarting takes a while here. Let the time run until the message times out.`);
      w.up = true; return add(null, s, `${H(i)} is back and will take the next note. Nobody has to explain anything: all the work hangs on the rail.`, `${W(i)[0].toUpperCase() + W(i).slice(1)} is up again. It needs no hand-over, because all open work is in the queue.`);
    }
    const id = w.msg, m = s.m[id]; w.up = false; w.msg = null;
    if (id !== null && w.phase === "took" && !m.sent) m.early = true;
    const did = m && m.sent, n = m && name(s, id), o = m && s.taken.find(x => x.id === id), left = o ? cnt(o.until - s.t, "minute") : "";
    const q = m && !m.bad ? once(s, "out", { q: { e: `${H(i)} has to go home now and hasn't crossed off note ${n}. What will happen to the note?`, c: `Worker ${i + 1} received ${id2(n)} and crashes before the ack. What will happen to the message?` }, opts: opt(["It's lost with the helper", "It's lost with the worker"], ["After a while, it's free again", "After a timeout, it's delivered again"], [did ? "It counts as done, the flowers are gone" : "It waits for the same helper", did ? "It counts as done, the card was charged" : "It waits for the same worker"]), a: 1, why: { e: "A note only leaves for good when it's crossed off. So nothing gets lost, but something may be done twice.", c: "Only an ack deletes a message. That's at-least-once delivery: nothing is lost, but there can be duplicates." } }) : null;
    add(null, s, id === null ? `${H(i)} feels ill and goes home. They had no note, so nothing is left half done.` : w.phase === "took" ? `${H(i)} feels ill and goes home. Note ${name(s, id)} was taken, but nothing was done for it this time. In ${left}, it counts as free again.` : `${H(i)} feels ill and goes home, <b>after</b> dealing with note ${name(s, id)}, but <b>before</b> crossing it off. In ${left}, the note counts as free again.`,
      `${W(i)[0].toUpperCase() + W(i).slice(1)} crashes. ${id === null ? "It had no message, so nothing is open." : w.phase === "took" ? `${co("m" + name(s, id))} was received, but ${co("handle")} hadn't run in this try.` : `${co("handle")} had finished for ${co("m" + name(s, id))}, but the ${co("ack")} was never sent. The queue can't see the difference.`}`, q);
  }
  const press = (s, k, add, inp) => k === "min" ? minute(s, add, inp) : k === "one" ? arrive(s, 1, false, add) : k === "rush" ? arrive(s, 3, false, add) : k === "bad" ? arrive(s, 1, true, add) : toggle(s, +k[1], add);
  const script = inp => ["rush", "min", "min", "w0", "min", "min", ...(inp.n === 1 ? ["w0", "min", "min", "min", "min"] : []), "min", "min"];
  const outOf = s => [s.waiting.map(id2), s.taken.map(x => id2(x.id)), s.dead.map(id2), s.sent.map(id => [id2(id), s.m[id].sent])];
  const X = { 1: [180], 2: [92, 268], 3: [62, 180, 298] };

  PLAY({
    id: "hld.queues",
    name: { e: "Who sends the flowers if the helper goes home?", c: "A queue with acks, retries and a DLQ" },
    story: { e: "In a flower shop, orders hang as notes on a rail. A helper takes one, sends the flowers, then crosses it off.", c: "Orders are <b>messages</b> on a queue. A worker receives one, charges the card, then sends an <b>ack</b>. Only the ack deletes it." },
    task: ({ list }) => list === "yes" ? { e: "Say what the list of flowers sent is good for. Then run the shop, and try to send an order twice.", c: "Say what <code>done</code> is good for. Then run the queue, and try to charge an order twice." }
      : { e: "Say what happens to a note when its helper goes home. Then run the shop, and try to lose an order.", c: "Say what happens to a message when its worker crashes. Then run the queue, and try to lose an order." },
    press: { e: "Press a helper to send them home. Press again to bring them back.", c: "Press a worker to crash it. Press it again to restart it." },
    watch: { e: "The note of the helper who goes home. Who takes it next, and what does the customer get?", c: "The message of the worker that crashes. Who receives it next, and what happens to the card?" },
    got: ({ list }) => list === "yes" ? { e: "A note that was never crossed off comes back, even if the flowers are long gone. So every helper looks at the list of flowers sent first. Then it does no harm if the same note comes twice.", c: "If no <code>ack</code> came, the queue delivers again, even if the card was charged: it can't know. So the worker checks <code>done</code> first. For such an <b>idempotent</b> consumer, a second delivery changes nothing." }
      : { e: "A note is gone only when it's crossed off. So a helper can go home at any moment, and no order gets lost. The price: if the flowers were sent already, the note still comes back, and they are sent again.", c: "Only an <code>ack</code> deletes a message, so a crash loses nothing: <b>at-least-once</b> delivery. The price: after a crash between the charge and the <code>ack</code>, the message comes back, and the card is charged again." },
    quiz: { q: { e: "To avoid second bouquets, the helpers now cross a note off first, and then send the flowers. One goes home in between. What happens?", c: "To avoid double charges, the workers now send the ack first, and then charge the card. One crashes in between. What happens?" },
      opts: [{ e: "The customer gets no flowers", c: "The card is never charged" }, { e: "The customer still gets two bouquets", c: "The card is still charged twice" }, { e: "Another helper sends them a bit later", c: "Another worker charges it a bit later" }], a: 0,
      why: { e: "The note is gone, so nobody knows that the flowers are missing. You can choose what may go wrong: an order too often, or an order lost. Too often is easier to repair: one look at a list is enough.", c: "The message is gone, so nobody knows that the charge is missing. That's <b>at-most-once</b> delivery: never twice, but sometimes not at all. A repeat is easier to make harmless than a loss." } },
    start: { n: 2, list: "no" },
    inputs: [
      { k: "n", n: { e: "Helpers", c: "Workers" }, t: "pick", num: true, opts: [[1, "1"], [2, "2"], [3, "3"]] },
      { k: "list", n: { e: "Check a list of what was sent", c: "Remember handled IDs" }, t: "pick", opts: [["no", { e: "No", c: "no" }], ["yes", { e: "Yes", c: "yes" }]] },
    ],
    restart: true,
    tries: [
      { n: { e: "The same day, with a list", c: "An idempotent consumer" }, inp: { n: 2, list: "yes" } },
      { n: { e: "Only one helper", c: "One worker" }, inp: { n: 1, list: "no" } },
    ],
    random: r => ({ n: 1 + Math.floor(r() * 3), list: r() < .5 ? "no" : "yes" }),
    hint: { e: "Press a helper to send them home, or to bring them back. The moment matters: before or after the flowers are sent?", c: "Press a worker to crash or restart it. The moment matters: before or after the charge?" },
    code: ({ list }) => src(list === "yes"),
    run(inp, add) {
      const s = { t: 0, next: 1, m: {}, waiting: [], taken: [], dead: [], sent: [], acked: [], fresh: [], w: Array.from({ length: inp.n }, () => ({ up: true, msg: null, phase: "" })), asked: {}, skips: 0, safe: false };
      add([3], s, `The rail is empty and ${inp.n === 1 ? "one helper is" : inp.n + " helpers are"} ready. For each order, a helper takes the note, sends the flowers a minute later, and then crosses the note off.`, `An empty queue and ${cnt(inp.n, "worker")}. For each message: ${co("receive")}, then ${co("handle")}, then ${co("ack")}, one minute each.`);
      for (const k of script(inp)) press(s, k, add, inp);
      const dup = s.sent.find(id => s.m[id].sent > 1);
      add(null, s, dup ? `Order ${dup} was sent twice, though nobody made a mistake. Now it's your shop: hang up an order, let minutes go by, and send a helper home at the worst moment.` : s.skips ? "The note came back, but the customer got only one bouquet. Now it's your shop: hang up orders, let minutes go by, and send helpers home." : "Nothing is lost, even though a helper went home. Now run the shop yourself and see what happens to the note that came back.", dup ? `${co("m" + dup)} was charged twice: the work was done, but its ${co("ack")} never came. Now it's your queue: add a message, let time pass, and crash a worker at the worst moment.` : s.skips ? "Delivered twice, charged once. Now it's your queue: add messages, let time pass, and crash workers." : "The message survived the crash. Now it's your queue: let the time run and see what happens to it.");
      return outOf(s);
    },
    acts: s => { const full = s.waiting.length + s.taken.length > 11; return [
      { k: "min", n: { e: "1 minute", c: "1 minute" }, ic: "clock" }, { k: "one", n: { e: "1 order", c: "1 message" }, ic: "plus", off: full }, { k: "rush", more: true, n: { e: "3 at once", c: "3 at once" }, ic: "plus", off: full }, { k: "bad", more: true, n: { e: "Smudged note", c: "Poison message" }, ic: "plus", off: full }]; },
    act: (s, k, add, inp) => press(s, k, add, inp),
    tap: k => ({ act: k }),
    draw(s, { inp, code: C }) {
      const N = [{ k: "a", x: 6, y: 8, hide: true }, { k: "z", x: 354, y: 8, hide: true }], x = X[s.w.length], nm = id => (C ? "m" : "") + id + (s.m[id].bad ? "?" : ""), note = (id, x, y, cls, sub) => N.push({ k: "m" + id, x, y, box: true, bw: 34, v: nm(id), cls, sub });
      const max = s.waiting.length > 9 ? 8 : 9; s.waiting.slice(0, max).forEach((id, i) => note(id, 28 + i * 38, 26, s.fresh.includes(id) ? "on" : "wait"));
      if (s.waiting.length > 9) N.push({ k: "more", x: 332, y: 26, box: true, bw: 34, v: "+" + (s.waiting.length - 8), cls: "wait" });
      s.w.forEach((w, i) => N.push({ k: "w" + i, x: x[i], y: 150, pic: C ? "server" : w.up ? ["woman", "man", "person"][i] : "house", v: (C ? "worker " : "Helper ") + (i + 1), sub: !w.up ? (C ? "crashed" : "went home") : w.msg === null ? (C ? "idle" : "free") : w.phase === "took" ? (C ? "received" : "just took it") : C ? "handled, no ack" : "flowers sent", cls: !w.up ? "bad" : w.msg !== null ? "seen" : "", tap: "w" + i, lbl: `${C ? "Worker" : "Helper"} ${i + 1}. Press to ${w.up ? (C ? "crash it" : "send them home") : C ? "restart it" : "bring them back"}` }));
      for (const o of s.taken) { const own = s.w[o.w].msg === o.id; note(o.id, x[o.w], 82, own ? "on" : "wait", own ? "" : o.until > s.t ? `${C ? "timeout" : "free"} in ${o.until - s.t} min` : "time is up"); }
      const ddp = inp.list === "yes", D = s.dead.slice(-2), S = s.sent.slice(D.length - 5), aside = (S.length < s.sent.length ? ` (last ${S.length})` : "") + (D.length ? C ? ", and dead (dead-letter queue)" : ", and the box for problems" : "");   // one row on a phone
      return [
        { t: "graph", h: 210, mw: 460, cap: C ? `waiting (${s.waiting.length}), minute ${s.t}` : `Notes on the rail, minute ${s.t}`, alt: C ? "The queue and its workers" : "The rail with notes, and the helpers", nodes: N, edges: [{ a: "a", b: "z", cls: "dim" }] },
        { t: "cells", cap: (C ? ddp ? "Charged, and every ID is in done" : "Charged" : ddp ? "The list of flowers sent" : "What the customers got") + aside, empty: C ? "none yet" : "nothing yet",
          items: S.map(id => ({ k: id, pic: C ? "card" : "flower", v: nm(id), sub: s.m[id].sent + (C ? "×" : s.m[id].sent === 1 ? " time" : " times"), cls: s.m[id].sent > 1 ? "bad" : s.acked.includes(id) ? "ok" : "" })).concat(D.map(id => ({ k: "d" + id, pic: "box", v: nm(id), sub: "3 tries", cls: "wait" }))) },
      ];
    },
    goals: [
      { n: { e: "Let a note come back after the flowers were sent, without sending a second bouquet", c: "Get a second delivery of a charged message without a second charge" }, ok: x => x.s.skips > 0, by: { inp: { n: 2, list: "yes" } } },
      { n: { e: "Without the list: send a helper home with a note, and still have its flowers sent exactly once", c: "Without remembering IDs: crash a worker that holds a message, and still charge it exactly once" }, ok: x => x.inp.list === "no" && x.s.safe, by: { inp: { n: 2, list: "no" }, acts: ["w0", "one", "min", "w0", "min", "min", "min", "min", "min", "min"] } },
      { n: { e: "Get a smudged note into the box for problems, with no other note left open", c: "Get a poison message into the DLQ, with nothing else waiting or taken" }, ok: x => x.s.dead.some(id => x.s.m[id].bad) && !x.s.waiting.length && !x.s.taken.length, by: { inp: { n: 2, list: "no" }, acts: ["bad", "min", "min", "min", "min", "min", "min", "min"] } },
    ],
    think: ["Ask: <b>does the person have to wait for this?</b> If not, hang it on a queue and answer at once.", "Imagine a crash after every single line. The worst spot is between doing the work and saying that it's done.", "Expect each message to arrive more than once. Make the second time harmless.", "Watch how long the row gets. If it grows all day, you need more or faster workers, not a longer rail."],
    life: ["A shop's website says \"thank you\" at once, and the confirmation email comes a little later.", "Video sites accept an upload first and prepare the video for all screen sizes afterwards.", "A restaurant's order rail: the waiter hangs up the order and goes back to the guests."],
    map: [["A note on the rail", "A message in <code>waiting</code>"], ["The customer who hangs it up", "The producer"], ["A helper", "A consumer (worker)"], ["Crossing the note off", "<code>ack</code>: only now it's deleted"], ["Free again after 3 minutes", "The visibility timeout"], ["The list of what was sent", "<code>done</code>: an idempotent consumer"], ["The box for problem notes", "<code>dead</code>: the dead-letter queue"]],
    limit: "The three minutes and three tries are made up for this model. Real queues let you set both, and good workers wait longer after each failure. Many queues also delete a message that has waited for several days. A helper could also go home between sending the flowers and writing it on the list. Real systems save both together, or give the payment service the message ID so that it can ignore repeats.",
    pre: R`from collections import deque
from types import SimpleNamespace as Msg
charged = {}
def charge(msg):
    if msg.bad: raise ValueError("unreadable")
    charged[msg.id] = charged.get(msg.id, 0) + 1
class World:
    def __init__(self, q, n, handle):
        self.q, self.handle, self.now, self.next, self.done = q, handle, 0, 1, set()
        self.w = [[True, None, False] for _ in range(n)]
        charged.clear()
    def add(self, bad=False):
        self.q.waiting.append(Msg(id=f"m{self.next}", tries=0, bad=bad)); self.next += 1
    def toggle(self, i):
        w, held = self.w[i], [x[0].id for x in self.q.taken.values()]
        if w[0]: w[0], w[1], w[3:] = False, None, [w[1]]
        elif not (w[3] and w[3].id in held and all(o[1] is not w[3] for o in self.w)): w[0] = True
    def minute(self):
        self.now += 1
        for w in self.w:
            if not w[0] or not w[1]: continue
            if w[2]: self.q.ack(w[1]); w[1] = None; continue
            try: self.handle(w[1], self.done); w[2] = True
            except ValueError: self.q.put_back(w[1]); w[1] = None
        self.q.check(self.now)
        for w in self.w:
            if w[0] and not w[1] and self.q.waiting: w[1], w[2] = self.q.receive(self.now), False`,
    py: (inp, acts) => `w = World(Queue(), ${inp.n}, handle)
for k in ${JSON.stringify(script(inp).concat(acts))}:
    if k == "min": w.minute()
    elif k[0] == "w": w.toggle(int(k[1]))
    else: [w.add(k == "bad") for _ in range(3 if k == "rush" else 1)]
RESULT = [[m.id for m in w.q.waiting], list(w.q.taken), [m.id for m in w.q.dead], [[k, v] for k, v in charged.items()]]`,
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
}
