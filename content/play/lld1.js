// ==== lld.vending ====
{
// A snack machine as a state machine: the same button does different things in different states, and nothing moves until every check is fine.
(() => {
  const P = ["crisps", "water", "nuts"], COINS = [100, 25, 10, 5], cap = w => w[0].toUpperCase() + w.slice(1);
  const START = { stock: [2, 1, 1], prices: [65, 70, 90], box: [0, 2, 2, 2], first: ["c100", "p0"] };
  const sum = L => L.reduce((a, b) => a + b, 0), py = L => "[" + L.join(", ") + "]", plus = L => L.join(" + ");
  // "one 25 and two 5s", for the texts
  const N = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"], num = n => N[n] || String(n), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const some = L => and(COINS.map(c => [c, L.filter(x => x === c).length]).filter(x => x[1]).map(([c, n]) => num(n) + " " + c + (n > 1 ? "s" : "")));
  // biggest coin first, only with the coins that are really there
  const change = (amount, pool) => { const back = []; COINS.forEach((c, i) => { const n = Math.min(Math.floor(amount / c), pool[i]); for (let k = 0; k < n; k++) back.push(c); amount -= c * n; }); return { back, left: amount }; };
  // is there any way at all to pay this amount with these coins? The machine doesn't look for it, but the text says when it missed one
  const other = (amount, pool, i = 0) => { if (!amount) return []; if (i > 3) return null; for (let n = Math.min(Math.floor(amount / COINS[i]), pool[i]); n >= 0; n--) { const r = other(amount - n * COINS[i], pool, i + 1); if (r) return Array(n).fill(COINS[i]).concat(r); } return null; };
  const ask = (s, k, q) => { if (s.asked.includes(k)) return null; s.asked.push(k); return q; };
  const note = (s, k, i, e, c, look) => { s.log.push({ k, i }); s.said.push(c); s.msg = { e, c }; s.look = look || ""; s.busy = false; };

  function press(s, key, add, inp) {
    const i = +key.slice(1), it = P[i]; s.via = ""; s.use = null; s.pick = null;
    if (key[0] === "c") {
      const was = s.state, n = i; s.tray = null; s.paid.push(n); s.ids.push(s.next++); s.state = "HAS_MONEY"; s.via = was === "IDLE" ? "coin" : "";
      const T = sum(s.paid), full = s.paid.length === 8; note(s, "coin", null, "Paid so far: " + T, "balance " + T);
      add([14, 15, 16], s, was === "IDLE" ? `You put in ${n}. The machine is no longer waiting: now it <b>has your money</b>. It keeps your coins apart from its own until you get something.` : `You put in ${n} more, which makes ${T}. ${full ? "Eight coins is as many as it takes in one go." : "It still has your money, so nothing else changes."}`,
        was === "IDLE" ? `<code>insert(${n})</code> adds the coin to <code>paid</code> and moves the state from <code>IDLE</code> to <code>HAS_MONEY</code>.` : `<code>paid</code> now adds up to ${T}. The state was <code>HAS_MONEY</code> already.${full ? " (The buttons here stop at 8 coins.)" : ""}`);
    } else if (key === "x") {
      if (!s.paid.length) { note(s, "cancel", null, "Nothing to give back", "refund []"); s.tray = null; add([31, 32], s, "You press cancel, but none of your money is inside. So nothing happens.", "<code>paid</code> is an empty list, so the refund is empty too, and the state stays <code>IDLE</code>."); return; }
      const L = s.paid; s.tray = L.map((v, k) => ({ v, k: "c" + s.ids[k] })); s.paid = []; s.ids = []; s.state = "IDLE"; s.via = "cancel"; note(s, "cancel", null, "Your money back: " + sum(L), "refund " + py(L), "ok"); s.back = L;
      add([31, 32], s, `You press cancel. The machine never mixed your coins with its own, so the very same ones come back: ${some(L)}.`, `<code>paid</code> goes back as it is and becomes empty. No <code>change()</code> is needed, so a refund can't fail.`);
    } else if (key === "refill") {
      s.tray = null; s.stock = [3, 3, 3]; s.box = [0, 3, 3, 3]; note(s, "refill", null, "Filled up again", "refilled");
      add(null, s, "Someone comes with a key. Now there are three of every snack, and its coin box holds three of every small coin and no 100s.", "Refilling is an admin job, kept outside this class. It replaces <code>stock</code> and <code>box</code>, and only when the state is <code>IDLE</code>.");
    } else {
      s.pick = i; const have = s.stock[i], T = sum(s.paid), cost = inp.prices[i], owed = T - cost, N1 = cap(it), full = s.paid.length === 8;
      if (s.state === "IDLE") { s.tray = null; note(s, "nomoney", i, "Put in money first", "insert money first", "bad"); add([18], s, `You press ${N1}, but the machine is only waiting for a coin. The same button will do its job once your money is in.`, `The state is <code>IDLE</code>, so <code>select("${it}")</code> is refused in its first line. Nothing else is looked at.`); return; }
      if (!have) { note(s, "soldout", i, N1 + ": sold out", it + " sold out", "bad"); add([18, 19], s, `You press ${N1}, but that shelf is empty. Your ${T} stays yours: choose something else, or press cancel.`, `<code>stock["${it}"]</code> is 0, so <code>select</code> stops here. <code>paid</code> and the state stay as they are.`); return; }
      s.busy = true; s.msg = { e: "Checking…", c: "" }; s.look = "";
      add([18, 19], s, `You press ${N1}. The machine has your money, and ${have === 1 ? "one is left" : num(have) + " are left"} on the shelf. So it goes on checking.`, `The state is <code>HAS_MONEY</code> and <code>stock["${it}"]</code> is ${have}, so the first two checks pass.`);
      if (owed < 0) {
        const q = ask(s, "more", { q: { e: `You put in ${T}, and it costs ${cost}. What happens to your ${T}?`, c: `paid adds up to ${T} and the price is ${cost}. What happens to paid?` }, opts: [{ e: "It falls back into the tray at once", c: "It is refunded at once" }, { e: "It stays in and waits for more", c: "It stays as it is" }, { e: "The machine keeps it for good", c: "It moves into box" }], a: 1, why: { e: "Too little money is no reason to start again. You can add coins, choose something cheaper, or cancel.", c: "This check only returns a message. It changes nothing, so the next insert() goes on from here." } });
        note(s, "more", i, full ? `Costs ${cost}: ${-owed} too little` : `Costs ${cost}: put in ${-owed} more`, `need ${-owed} more`, "bad");
        add([20, 21], s, `Not enough yet: it costs ${cost} and you put in ${T}. ${full ? "Your money stays in. No more coins fit, so choose something cheaper or press cancel." : `Your money stays in, and the machine waits for ${-owed} more.`}`, `<code>owed = ${T} - ${cost} = ${owed}</code>. It's below 0, so the message says how much is missing. The state stays <code>HAS_MONEY</code>.`, q); return;
      }
      s.msg = { e: `Paid ${T}, costs ${cost}`, c: "" };
      add([20, 21], s, owed ? `You put in ${T} and it costs ${cost}. That's enough, and the machine <b>owes you ${owed}</b>. So far it has only looked, not moved anything.` : `You put in exactly ${cost}. That's enough, and there's nothing to give back.`, `<code>owed = ${T} - ${cost} = ${owed}</code>, which isn't below 0. Up to here nothing was changed.`);
      const pool = s.box.map((n, k) => n + s.paid.filter(c => c === COINS[k]).length), { back, left } = change(owed, pool), alt = left ? other(owed, pool) : null;
      const q = left ? ask(s, "nochange", { q: { e: `It owes you ${owed}, but its search for the right coins is going to fail. What should it do then?`, c: `change(${owed}, pool) is going to return None. What should select() do?` }, opts: [{ e: `Drop the ${it} and keep the rest`, c: "Dispense, and give what it can" }, { e: `Refuse, and leave everything where it is`, c: "Return a message and change nothing" }, { e: "Take your money and go out of order", c: "Empty paid and go to IDLE" }], a: 1, why: { e: `If it dropped the ${it} first, it could never put things right. So it checks the change before anything moves.`, c: "All or nothing: find out that change is possible first, then change stock, box and paid together." } })
        : owed ? ask(s, "check", { q: { e: `The ${it} ${it === "water" ? "is" : "are"} there and you paid enough. What must the machine still make sure of?`, c: "It's in stock and paid for. What must select() still find out before it changes anything?" }, opts: [{ e: "That you won't press cancel", c: "That cancel() isn't called" }, { e: `That one more is left for the next person`, c: "That stock is at least 2" }, { e: `That it really has the coins to give ${owed} back`, c: `That box and paid can make ${owed}` }], a: 2, why: { e: "It can't print money. If the right coins aren't inside, it has to refuse before anything drops.", c: "The coins are limited. If change() returns None after the item has dropped, it's too late." } }) : null;
      s.use = COINS.map(c => back.filter(x => x === c).length); s.pool = pool; s.short = left;
      s.msg = { e: !owed ? "Nothing to give back" : left ? (back.length ? `${left} of the ${owed} is missing` : `No coin fits ${owed}`) : `${owed} = ${plus(back)}`, c: "" };
      add([22, 23, 2, 3, 4, 5, 6, 7], s, !owed ? "It owes you 0, so it needs no coins at all. Paying the exact price always works." : left ? (back.length ? `Biggest coin first, it can take ${some(back)}. Then ${left} is still missing, and none of the coins that are left fits.` : `It looks for ${owed} among all the coins inside, yours too. Not one of them fits.`) + (alt ? ` ${cap(some(alt))} would have worked, but it never goes back to try.` : "") : `Now it looks for ${owed} among all the coins inside, yours too, biggest first: <b>${some(back)}</b>. It has them.`,
        !owed ? "<code>change(0, pool)</code> takes no coin and returns <code>[]</code>. An empty list isn't <code>None</code>, so the sale can go on." : left ? `<code>change(${owed}, pool)</code> takes <code>${py(back)}</code>, and ${left} is left over: it returns <code>None</code>.${alt ? ` <code>${py(alt)}</code> would work, but greedy never tries it.` : ""}` : `<code>pool</code> is <code>box</code> plus the coins in <code>paid</code>. Greedy takes the biggest coin that fits, as often as it can: <code>${py(back)}</code>.`, q);
      if (left) {
        s.use = null; note(s, "nochange", i, full ? "No change. Please cancel" : "No change. Add coins or cancel", "can't make change", "bad");
        add([24], s, `So it says no <b>before</b> anything moves. The ${it} ${it === "water" ? "stays" : "stay"} on the shelf and your ${T} is still yours. ${full ? "Choose" : "Add coins, choose"} something else, or cancel.`, `<code>back is None</code>, so <code>select</code> returns before the lines that change things. <code>stock</code>, <code>box</code>, <code>paid</code> and the state are untouched.`); return;
      }
      s.use = null; s.state = "DISPENSING"; s.via = "sold"; s.stock[i]--; s.box = pool.map((n, k) => n - back.filter(c => c === COINS[k]).length); s.tray = [{ v: it, k: "t" + s.next }].concat(back.map((v, k) => ({ v, k: "b" + s.next + "-" + k }))); s.next++;
      s.msg = { e: owed ? `Take your ${it} and ${owed}` : `Take your ${it}`, c: "" }; s.look = "ok";
      add([24, 25, 26, 27], s, `Every check is fine, so <b>only now</b> things move. The ${it} ${it === "water" ? "drops" : "drop"}${owed ? `, your ${owed} falls into the tray` : ""}, and your ${T} joins the machine's coins.`, `From here nothing can fail. The state is <code>DISPENSING</code>, <code>stock["${it}"]</code> drops to ${s.stock[i]}, and <code>box</code> is ${owed ? `the pool without <code>${py(back)}</code>` : "the whole pool: its own coins and yours"}.`);
      const q2 = ask(s, "next", { q: { e: `You have your ${it}. What does the machine do next?`, c: "Which state comes after DISPENSING?" }, opts: [{ e: "It gets one more ready for you", c: "DISPENSING again" }, { e: "It still has money of yours, so it lets you choose again", c: "HAS_MONEY" }, { e: "It waits for the next coin", c: "IDLE" }], a: 2, why: { e: "The money has been used and the change is given. The next person starts from the beginning.", c: "paid is empty after a sale, so the machine is back where it started: IDLE." } });
      s.pick = null; s.paid = []; s.ids = []; s.state = "IDLE"; s.via = "done"; note(s, "sold", i, owed ? `Take your ${it} and ${owed}` : `Take your ${it}`, `dispense ${it}, change ${py(back)}`, "ok");
      add([28, 29], s, `The sale is over, and the machine is <b>waiting</b> again. ${sum(s.stock) ? q2 ? "Now it's your turn: put in a coin." : "It keeps your coins, and the next sale can begin." : "All its shelves are empty now."}`, `<code>paid</code> is empty and the state is <code>IDLE</code> again. The caller gets the item and the change.`, q2);
    }
  }
  const outOf = s => [s.said, s.state, Object.fromEntries(P.map((p, i) => [p, s.stock[i]])), s.box, s.paid];
  const list = (L, n, ok) => Array.isArray(L) && L.length === n && L.every(ok), same = x => ["stock", "prices", "box"].every(k => JSON.stringify(x.inp[k]) === JSON.stringify(START[k]));
  PLAY({
    id: "lld.vending",
    name: { e: "What does a snack machine do when you press a button?", c: "A vending machine as a state machine" },
    story: { e: "It depends on what happened before. Press Next to watch one purchase. After that the machine is yours: put in coins (all prices are in cents), choose, cancel, and try to make it go wrong.", c: "The machine is always in one <b>state</b>: <code>IDLE</code>, <code>HAS_MONEY</code> or <code>DISPENSING</code>. Each method checks the state first, and changes stock and coins only when nothing can fail any more." },
    start: START,
    inputs: [
      { k: "stock", n: { e: "On the shelves", c: "stock" }, t: "list", max: 12 },
      { k: "prices", n: { e: "Prices", c: "prices" }, t: "list", max: 16 },
      { k: "box", n: { e: "Its 100s, 25s, 10s, 5s", c: "box: 100, 25, 10, 5" }, t: "list", max: 16 },
    ],
    check: n => !list(n.stock, 3, x => Number.isInteger(x) && x >= 0 && x <= 9) ? "Shelves: give three whole numbers from 0 to 9, for crisps, water and nuts." : !list(n.prices, 3, x => Number.isInteger(x) && x >= 5 && x <= 200 && x % 5 === 0) ? "Prices: give three numbers from 5 to 200 that end in 0 or 5. The smallest coin is a 5." : !list(n.box, 4, x => Number.isInteger(x) && x >= 0 && x <= 9) ? "Coins: give four whole numbers from 0 to 9, for its 100s, 25s, 10s and 5s." : "",
    tries: [
      { n: { e: "It has no small coins", c: "Empty coin box" }, inp: { stock: [2, 1, 1], prices: [65, 70, 90], box: [0, 0, 0, 0], first: ["c100", "p0"] } },
      { n: { e: "Biggest coin first goes wrong", c: "Greedy change fails" }, inp: { stock: [2, 1, 1], prices: [65, 70, 90], box: [0, 1, 3, 0], first: ["c100", "p1"] } },
      { n: { e: "Only a 25", c: "Not enough money" }, inp: { stock: [2, 1, 1], prices: [65, 70, 90], box: [0, 2, 2, 2], first: ["c25", "p0"] } },
      { n: { e: "Empty shelf", c: "Out of stock" }, inp: { stock: [2, 0, 1], prices: [65, 70, 90], box: [0, 2, 2, 2], first: ["c25", "c25", "c25", "p1", "x"] } },
    ],
    random(r) { const n = k => Math.floor(r() * k); return { stock: [n(4), n(4), n(4)], prices: [5 + 5 * n(20), 5 + 5 * n(20), 5 + 5 * n(20)], box: [n(2), n(4), n(4), n(4)], first: [["c100", "c25"][n(2)], "p" + n(3)] }; },
    hint: { e: "The buttons with a plus put in a coin. Press a product in the picture to choose it.", c: "Press a product to call <code>select()</code>. The buttons under the picture call <code>insert()</code> and <code>cancel()</code>." },
    code: R`def change(amount, box):
    back = []
    for coin in (100, 25, 10, 5):
        n = min(amount // coin, box[coin])
        back += [coin] * n
        amount -= coin * n
    return back if amount == 0 else None

class Vending:
    def __init__(self, stock, prices, box):
        self.stock, self.prices, self.box = stock, prices, box
        self.state, self.paid = "IDLE", []
    def insert(self, coin):
        self.paid.append(coin)
        self.state = "HAS_MONEY"
        return f"balance {sum(self.paid)}"
    def select(self, item):
        if self.state == "IDLE": return "insert money first"
        if self.stock[item] == 0: return f"{item} sold out"
        owed = sum(self.paid) - self.prices[item]
        if owed < 0: return f"need {-owed} more"
        pool = self.box + Counter(self.paid)
        back = change(owed, pool)
        if back is None: return "can't make change"
        self.state = "DISPENSING"
        self.stock[item] -= 1
        self.box = pool - Counter(back)
        self.paid, self.state = [], "IDLE"
        return f"dispense {item}, change {back}"
    def cancel(self):
        back, self.paid, self.state = self.paid, [], "IDLE"
        return f"refund {back}"`,
    run(inp, add) {
      const s = { state: "IDLE", stock: inp.stock.slice(), box: inp.box.slice(), paid: [], ids: [], next: 1, tray: null, use: null, pool: null, pick: null, short: 0, via: "", busy: false, msg: { e: "Put in a coin", c: "" }, look: "", log: [], said: [], asked: [] };
      const snacks = sum(s.stock);
      add([11, 12], s, `The machine is waiting. It has ${snacks === 1 ? "one snack" : num(snacks) + " snacks"} on its shelves and ${sum(s.box) ? sum(s.box) === 1 ? "one coin" : num(sum(s.box)) + " coins" : "no coins"} of its own for giving change.`, `A new machine is <code>IDLE</code>, and <code>paid</code> is empty. <code>box</code> holds its own coins, and there are only that many.`);
      for (const k of inp.first) press(s, k, add, inp);
      return outOf(s);
    },
    act(s, key, add, inp, o) {   // o.skipped: they pressed before the example or the sale had finished playing
      let E = !o || !o.skipped ? "" : s.log.length <= inp.first.length ? "The example was played to its end first. " : "First the machine finished the sale it was busy with. ";
      press(s, key, (l, st, e, c, q) => { add(l, st, E + e, E + c, q); E = ""; }, inp);
    },
    acts: (s, { code }) => [...[5, 10, 25, 100].map(c => ({ k: "c" + c, n: { e: c + "", c: `insert(${c})` }, ic: code ? "" : "plus", off: s.paid.length >= 8 })), { k: "x", n: { e: "Cancel", c: "cancel()" }, ic: code ? "" : "close" }, { k: "refill", n: { e: "Refill it", c: "refill" }, ic: code ? "" : "sync", off: s.state !== "IDLE" }],
    draw(s, { inp, code }) {
      const at = s.state, on = k => s.via === k ? "on" : "", node = (k, x, y, e) => ({ k, x, y, v: code ? k : e, box: true, bw: 94, cls: k === at ? "on" : "" });
      return [
        { t: "graph", h: 154, mw: 440, cap: code ? "state" : "What the machine is doing", alt: "Three states and what moves the machine from one to the next", nodes: [node("IDLE", 54, 66, "Waiting"), node("HAS_MONEY", 306, 66, "Has money"), node("DISPENSING", 180, 134, "Giving out"), { k: "turn", x: 180, y: 12, v: "", r: 1, cls: on("cancel") }],
          edges: [{ a: "IDLE", b: "HAS_MONEY", v: code ? "insert" : "coin", dir: true, cls: on("coin") }, { a: "HAS_MONEY", b: "turn", v: "cancel", cls: on("cancel") }, { a: "turn", b: "IDLE", dir: true, cls: on("cancel") }, { a: "HAS_MONEY", b: "DISPENSING", v: code ? "select, ok" : "choose, ok", dir: true, cls: on("sold") }, { a: "DISPENSING", b: "IDLE", v: "done", dir: true, cls: on("done") }] },
        { t: "text", cap: code ? "returned" : "Display", v: code ? s.msg.c || "…" : s.msg.e, cls: code && !s.msg.c ? "" : s.look },
        { t: "cells", half: true, cap: code ? "stock and prices" : "Products (press one)", items: P.map((p, i) => ({ v: code ? p : cap(p), sub: `${inp.prices[i]} · ${s.stock[i]} left`, tap: "p" + i, lbl: `${code ? "Select" : "Choose"} ${p}, ${inp.prices[i]}, ${s.stock[i]} left`, cls: s.pick === i ? "on" : s.stock[i] ? "" : "dim" })) },
        { t: "cells", half: true, cap: s.use ? (code ? "pool = box + paid" : "Coins it can use, yours too") : code ? "box" : "The machine's own coins", items: COINS.map((c, k) => ({ v: c, sub: s.use ? (s.use[k] ? `take ${s.use[k]} of ${s.pool[k]}` : "×" + s.pool[k]) : "×" + s.box[k], cls: s.use && s.use[k] ? (s.short ? "wait" : "on") : "" })) },
        { t: "list", kind: "plain", half: true, cap: s.tray ? (code ? "handed out" : "In the tray, yours to take") : code ? "paid" : "Your coins, kept apart", items: s.tray ? s.tray.map(x => ({ ...x, cls: "ok" })) : s.paid.map((v, k) => ({ v, k: "c" + s.ids[k] })), empty: code ? "[]" : "none" },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Get refused because it has no change. Then get that product anyway, without pressing Cancel", c: "Make select() return \"can't make change\", then buy that item without cancel()" }, ok: x => { const L = x.s.log, e = L[L.length - 1]; if (!e || e.k !== "sold" || x.s.state !== "IDLE") return false; for (let j = L.length - 2; j >= 0 && !["sold", "cancel"].includes(L[j].k); j--) if (L[j].k === "nochange" && L[j].i === e.i) return true; return false; }, by: { inp: { stock: [2, 1, 1], prices: [65, 70, 90], box: [0, 0, 0, 0], first: ["c100", "p0"] }, acts: ["c25", "c25", "c10", "c5", "p0"] } },
      { n: { e: "From the start, sell everything without a refill and without a single \"no\"", c: "From the start, sell all the stock: no refill, and no refused select()" }, ok: x => same(x) && !sum(x.s.stock) && x.s.state === "IDLE" && x.s.log.every(e => ["coin", "sold", "cancel"].includes(e.k)), by: { acts: ["c25", "c25", "c10", "c5", "p0", "c100", "p1", "c100", "p2"] } },
      { n: { e: "Choose a sold-out product with money in, and still get your very own coins back", c: "Call select() for an item with stock 0 while HAS_MONEY, then get the full refund" }, ok: x => { const L = x.s.log, n = L.length; return n > 2 && L[n - 1].k === "cancel" && L[n - 2].k === "soldout" && x.acts.length > 0; }, by: { acts: ["c100", "p0", "c25", "c10", "p0", "x"] } },
    ],
    think: ["Write down the <b>states</b> first. Then ask for each one: what may every button do here, and where does it lead?", "<b>Check everything, then change everything.</b> If a \"no\" can still come, nothing may have moved yet.", "Keep other people's money apart until the deal is done. Then undoing it is simply giving it back.", "When every method begins with checks on the state, give each state its own class. That's the State pattern."],
    life: ["A washing machine keeps its door locked while it runs. The same handle works or doesn't, depending on the state.", "An online order goes from placed to paid to shipped. You can usually cancel it until it's shipped.", "Some machines light up \"exact change only\" when they run low on coins: that's the \"no change\" check, done early."],
    map: [["What the machine is doing now", "<code>self.state</code>"], ["Putting in a coin, choosing, pressing cancel", "The events <code>insert</code>, <code>select</code>, <code>cancel</code>"], ["Your coins, kept apart", "The list <code>paid</code>"], ["The machine's own coins", "<code>box</code>, a <code>Counter</code>"], ["\"I can't give you change\"", "<code>change()</code> returns <code>None</code>"], ["The snack drops only after every check", "All <code>return</code>s with a refusal come before the first change"]],
    limit: "Here, a snack always drops. In a real machine it can get stuck, or the power can fail half way. So real machines watch the tray with a sensor and write down each step, to finish or undo it later.",
    pre: "from collections import Counter\ndef refill(m):\n    m.stock = dict.fromkeys(m.stock, 3)\n    m.box = Counter({25: 3, 10: 3, 5: 3})\n    return 'refilled'",
    py: (inp, acts) => `m = Vending({${P.map((p, i) => `"${p}": ${inp.stock[i]}`).join(", ")}}, {${P.map((p, i) => `"${p}": ${inp.prices[i]}`).join(", ")}}, Counter({${COINS.map((c, i) => c + ": " + inp.box[i]).join(", ")}}))\nlog = []\n` + inp.first.concat(acts).map(k => `log.append(${k === "x" ? "m.cancel()" : k === "refill" ? "refill(m)" : k[0] === "c" ? `m.insert(${k.slice(1)})` : `m.select("${P[+k.slice(1)]}")`})`).join("\n") + `\nRESULT = [log, m.state, m.stock, [m.box[c] for c in (100, 25, 10, 5)], m.paid]`,
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
}
