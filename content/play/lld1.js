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
        was === "IDLE" ? `<code>insert(${n})</code> adds the coin to <code>paid</code> and moves the state from <code>IDLE</code> to <code>HAS_MONEY</code>.` : `<code>paid</code> now adds up to ${T}. The state was <code>HAS_MONEY</code> already.${full ? " (The buttons stop at 8 coins.)" : ""}`);
    } else if (key === "x") {
      if (!s.paid.length) { note(s, "cancel", null, "Nothing to give back", "refund []"); s.tray = null; add([31, 32], s, "You press cancel, but none of your money is inside. So nothing happens.", "<code>paid</code> is an empty list, so the refund is empty too, and the state stays <code>IDLE</code>."); return; }
      const L = s.paid; s.tray = L.map((v, k) => ({ v, k: "c" + s.ids[k] })); s.paid = []; s.ids = []; s.state = "IDLE"; s.via = "cancel"; note(s, "cancel", null, "Your money back: " + sum(L), "refund " + py(L), "ok"); s.back = L;
      add([31, 32], s, `You press cancel. The machine never mixed your coins with its own, so the very same ones come back: ${some(L)}.`, `<code>paid</code> goes back as it is and becomes empty. No <code>change()</code> is needed, so a refund can't fail.`);
    } else if (key === "refill") {
      s.tray = null; s.stock = [3, 3, 3]; s.box = [0, 3, 3, 3]; note(s, "refill", null, "Filled up again", "refilled");
      add(null, s, "Someone comes with a key. Now there are three of everything on the shelves, and its coin box holds three of every small coin and no 100s.", "Refilling is an admin job, kept outside this class. It replaces <code>stock</code> and <code>box</code>, and only when the state is <code>IDLE</code>.");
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
      add([28, 29], s, `The sale is over, and the machine is <b>waiting</b> again. ${sum(s.stock) ? q2 ? "Nothing moved before your money, the shelf and the change had all been checked." : "It keeps your coins, and the next sale can begin." : "All its shelves are empty now."}`, `<code>paid</code> is empty and the state is <code>IDLE</code> again. The caller gets the item and the change.`, q2);
    }
  }
  const outOf = s => [s.said, s.state, Object.fromEntries(P.map((p, i) => [p, s.stock[i]])), s.box, s.paid];
  const list = (L, n, ok) => Array.isArray(L) && L.length === n && L.every(ok), same = x => ["stock", "prices", "box"].every(k => JSON.stringify(x.inp[k]) === JSON.stringify(START[k]));
  PLAY({
    id: "lld.vending",
    name: { e: "What does a snack machine do when you press a button?", c: "A vending machine as a state machine" },
    aim: { e: "See why a machine first checks everything, and only then moves anything.", c: "Build a state machine that checks everything before it changes anything." },
    link: { e: "Waiting, holding your money and giving out are the states. Coins and buttons are the events that lead from one state to the next. Nothing moves before every check is fine.", c: "state says which calls are allowed, and insert(), select() and cancel() lead to the next one. Every refusal returns before the first change to stock, box or paid." },
    story: { e: "It depends on what happened before. This one takes coins, and prices are in cents.", c: "It's always in one <b>state</b>, and nothing changes until every check has passed." },
    task: { e: "Work out what the machine still has to check before anything moves.", c: "Work out which check or which state comes next." },
    press: { e: "Press a snack or the water to choose it. You put in coins with the buttons.", c: "Press a product to call select() on it. The buttons call insert() and cancel()." },
    watch: { e: "The marked picture at the top. What has to be fine before it moves on to \"Giving out\"?", c: "The marked state. Which checks have to pass before it becomes <code>DISPENSING</code>?" },
    got: { e: "What a button does depends on what the machine is doing: waiting, holding your money or giving out. And nothing moves until money, shelf and change are all fine. So a \"no\" never costs you a coin.", c: "What <code>select()</code> does depends on <code>self.state</code>. And every check comes before the first change to <code>stock</code>, <code>box</code> or <code>paid</code>, so a refusal leaves everything as it was." },
    quiz: { q: { e: "The crisps are there, and you pay exactly the price. But the machine has no coins of its own at all. What happens?", c: "The item is in stock, <code>paid</code> adds up to exactly the price, and <code>box</code> is empty. What does <code>select()</code> do?" },
      opts: [{ e: "It says no: it can't give change", c: "It returns \"can't make change\"" }, { e: "It waits until it gets some coins", c: "It raises an error: box is empty" }, { e: "You get the crisps", c: "It sells the item" }], a: 2,
      why: { e: "It owes you nothing, so it needs no coins to give back. All the other checks are fine too. An empty coin box only matters when the machine owes you something.", c: "It owes 0, so <code>change(0, pool)</code> takes no coin and returns <code>[]</code>, which isn't <code>None</code>. With <code>if not back</code> instead of <code>if back is None</code>, every exact payment would be refused." } },
    start: START,
    inputs: [
      { k: "stock", n: { e: "On the shelves", c: "stock" }, t: "list", max: 12 },
      { k: "prices", n: { e: "Prices", c: "prices" }, t: "list", max: 16 },
      { k: "box", n: { e: "Its 100s, 25s, 10s, 5s", c: "box: 100, 25, 10, 5" }, t: "list", max: 16 },
    ],
    check: n => !list(n.stock, 3, x => Number.isInteger(x) && x >= 0 && x <= 9) ? "Shelves: give three whole numbers from 0 to 9, for crisps, water and nuts." : !list(n.prices, 3, x => Number.isInteger(x) && x >= 5 && x <= 200 && x % 5 === 0) ? "Prices: give three numbers from 5 to 200 that end in 0 or 5. The smallest coin is a 5." : !list(n.box, 4, x => Number.isInteger(x) && x >= 0 && x <= 9) ? "Coins: give four whole numbers from 0 to 9, for its 100s, 25s, 10s and 5s." : "",
    turn: { inp: { ...START, first: ["c25", "c25", "p1", "c25", "p1"] }, e: "This time you want water for 70, and you begin with two 25s. What does the machine do each time?", c: "Two 25s go in, and then water for 70 is selected. What does each call do?" },
    tries: [
      { n: { e: "It has no small coins", c: "Empty coin box" }, inp: { stock: [2, 1, 1], prices: [65, 70, 90], box: [0, 0, 0, 0], first: ["c100", "p0"] } },
      { n: { e: "Biggest coin first goes wrong", c: "Greedy change fails" }, inp: { stock: [2, 1, 1], prices: [65, 70, 90], box: [0, 1, 3, 0], first: ["c100", "p1"] } },
      { n: { e: "Only a 25", c: "Not enough money" }, inp: { stock: [2, 1, 1], prices: [65, 70, 90], box: [0, 2, 2, 2], first: ["c25", "p0"] } },
      { n: { e: "Empty shelf", c: "Out of stock" }, inp: { stock: [2, 0, 1], prices: [65, 70, 90], box: [0, 2, 2, 2], first: ["c25", "c25", "c25", "p1", "x"] } },
    ],
    random(r) { const n = k => Math.floor(r() * k); return { stock: [n(4), n(4), n(4)], prices: [5 + 5 * n(20), 5 + 5 * n(20), 5 + 5 * n(20)], box: [n(2), n(4), n(4), n(4)], first: [["c100", "c25"][n(2)], "p" + n(3)] }; },
    hint: { e: "The buttons with a plus put in a coin. Smaller coins are under More actions. Press a product in the picture to choose it.", c: "Press a product to call <code>select()</code>. The buttons under the picture call <code>insert()</code> and <code>cancel()</code>." },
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
      add([11, 12], s, `The machine is waiting. It has ${snacks > 1 ? num(snacks) + " things" : snacks ? "one thing" : "nothing"} to sell, and ${sum(s.box) ? sum(s.box) === 1 ? "one coin" : num(sum(s.box)) + " coins" : "no coins"} of its own for giving change.`, `A new machine is <code>IDLE</code>, and <code>paid</code> is empty. <code>box</code> holds its own coins, and there are only that many.`);
      for (const k of inp.first) press(s, k, add, inp);
      return outOf(s);
    },
    act(s, key, add, inp, o) {   // o.skipped: they pressed before the example or the sale had finished playing
      let E = !o || !o.skipped ? "" : s.log.length <= inp.first.length ? "The example was played to its end first. " : "First the machine finished the sale it was busy with. ";
      press(s, key, (l, st, e, c, q) => { add(l, st, E + e, E + c, q); E = ""; }, inp);
    },
    acts: (s, { code }) => { const coin = (c, more) => ({ k: "c" + c, more, n: { e: "Put in " + c, c: `insert(${c})` }, ic: code ? "" : "plus", off: s.paid.length >= 8 }); return [...[100, 25].map(c => coin(c)), { k: "x", n: { e: "Cancel", c: "cancel()" }, ic: code ? "" : "close" }, ...[10, 5].map(c => coin(c, true)), { k: "refill", more: true, n: { e: "Refill it", c: "refill" }, ic: code ? "" : "sync", off: s.state !== "IDLE" }]; },
    draw(s, { inp, code }) {
      const at = s.state, on = k => s.via === k ? "on" : "", node = (k, x, y) => ({ k, x, y, v: k, box: true, bw: 94, cls: k === at ? "on" : "" }), T = sum(s.paid);
      const art = (k, x, y, v, pic, lab) => ({ k, x, y, v, pic, lab, cls: k === at ? "on" : "" });
      return [
        !code ? { t: "graph", h: 196, mw: 440, cap: "What the machine is doing", alt: "Three states and what moves the machine from one to the next", nodes: [art("IDLE", 56, 70, "Waiting", "hourglass", "top"), art("HAS_MONEY", 304, 70, at === "HAS_MONEY" ? `Has your ${T}` : "Has your money", "coins", "top"), art("DISPENSING", 180, 144, "Giving out", "bag")],
          edges: [{ a: "IDLE", b: "HAS_MONEY", v: "coin", dir: true, cls: on("coin") }, { a: "HAS_MONEY", b: "IDLE", k: "back", bend: 46, v: "cancel", dir: true, cls: on("cancel") }, { a: "HAS_MONEY", b: "DISPENSING", v: "choose, ok", dir: true, cls: on("sold") }, { a: "DISPENSING", b: "IDLE", v: "done", dir: true, cls: on("done") }] } :
        { t: "graph", h: 154, mw: 440, cap: "state", alt: "Three states and what moves the machine from one to the next", nodes: [node("IDLE", 54, 66), node("HAS_MONEY", 306, 66), node("DISPENSING", 180, 134), { k: "turn", x: 180, y: 12, v: "", r: 1, cls: on("cancel") }],
          edges: [{ a: "IDLE", b: "HAS_MONEY", v: "insert", dir: true, cls: on("coin") }, { a: "HAS_MONEY", b: "turn", v: "cancel", cls: on("cancel") }, { a: "turn", b: "IDLE", dir: true, cls: on("cancel") }, { a: "HAS_MONEY", b: "DISPENSING", v: "select, ok", dir: true, cls: on("sold") }, { a: "DISPENSING", b: "IDLE", v: "done", dir: true, cls: on("done") }] },
        { t: "text", more: true, cap: code ? "returned" : "Display", v: code ? s.msg.c || "…" : s.msg.e, cls: code && !s.msg.c ? "" : s.look },
        { t: "cells", k: "shelf", half: true, cap: code ? T ? `stock and prices (paid: ${T})` : "stock and prices" : "Price in cents, and how many are left", can: code ? "Press a product to select() it" : "Press a product to choose it", items: P.map((p, i) => ({ v: code ? p : cap(p), sub: `${inp.prices[i]} · ${s.stock[i]} left`, tap: "p" + i, lbl: `${code ? "Select" : "Choose"} ${p}, ${inp.prices[i]}, ${s.stock[i]} left`, cls: s.pick === i ? s.look === "bad" ? "bad" : "on" : s.stock[i] ? "" : "dim" })) },
        { t: "cells", k: "box", half: true, more: true, cap: s.use ? (code ? "pool = box + paid" : "Coins it can use, yours too") : code ? "box" : "The machine's own coins", items: COINS.map((c, k) => ({ v: c, sub: s.use ? (s.use[k] ? `take ${s.use[k]} of ${s.pool[k]}` : "×" + s.pool[k]) : "×" + s.box[k], cls: s.use && s.use[k] ? (s.short ? "wait" : "on") : "" })) },
        { t: "list", kind: "plain", half: true, more: true, cap: s.tray ? (code ? "handed out" : "In the tray, yours to take") : code ? "paid" : "Your coins, kept apart", items: s.tray ? s.tray.map(x => ({ ...x, cls: "ok" })) : s.paid.map((v, k) => ({ v, k: "c" + s.ids[k] })), empty: code ? "[]" : "none" },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Get refused because it has no change. Then get that product anyway, without pressing Cancel", c: "Make select() return \"can't make change\", then buy that item without cancel()" }, hint: { e: "It can't pay back what it owes you. Which amount of money would be easy for it to give back?", c: "change() returns None for 35. Which amount owed could it pay with the coins in paid?" }, how: { e: "It adds 65 to the 100. Now the machine owes you exactly 100, and it can give your own 100 coin back. Nothing was lost by the first \"no\".", c: "It inserts 65 more, so owed is 100. The pool contains your own 100 coin, so change() works. The refusal before it changed nothing." },
        ok: x => { const L = x.s.log, e = L[L.length - 1]; if (!e || e.k !== "sold" || x.s.state !== "IDLE") return false; for (let j = L.length - 2; j >= 0 && !["sold", "cancel"].includes(L[j].k); j--) if (L[j].k === "nochange" && L[j].i === e.i) return true; return false; }, by: { inp: { stock: [2, 1, 1], prices: [65, 70, 90], box: [0, 0, 0, 0], first: ["c100", "p0"] }, acts: ["c25", "c25", "c10", "c5", "p0"] } },
      { n: { e: "From the start, sell everything without a refill and without a single \"no\"", c: "From the start, sell all the stock: no refill, and no refused select()" }, hint: { e: "Each time it gives change, its small coins get fewer. For which product could you pay the exact price?", c: "Each change() takes small coins out of box. Which price can you pay exactly?" }, how: { e: "It pays exactly 65 for the crisps, so the machine needs no change there. Then it still has the coins to give back 30 for the water and 10 for the nuts.", c: "It pays exactly 65 for the crisps, so change(0) takes nothing. Then box still has the coins for 30 (water) and 10 (nuts)." },
        ok: x => same(x) && !sum(x.s.stock) && x.s.state === "IDLE" && x.s.log.every(e => ["coin", "sold", "cancel"].includes(e.k)), by: { acts: ["c25", "c25", "c10", "c5", "p0", "c100", "p1", "c100", "p2"] } },
      { n: { e: "Choose a sold-out product with money in, and still get your very own coins back", c: "Call select() for an item with stock 0 while HAS_MONEY, then get the full refund" }, hint: { e: "One pack of crisps is left. What happens to your money if you choose a product that's gone?", c: "stock[\"crisps\"] is 1. What happens to paid when select() returns \"sold out\"?" }, how: { e: "It buys the last crisps, then puts in 25 and 10 and chooses crisps again: sold out. Cancel gives back the same two coins, because they were kept apart.", c: "It buys the last crisps, then inserts 25 and 10. select() returns \"sold out\" and leaves paid alone, so cancel() gives back exactly those two coins." },
        ok: x => { const L = x.s.log, n = L.length; return n > 2 && L[n - 1].k === "cancel" && L[n - 2].k === "soldout" && x.acts.length > 0; }, by: { acts: ["c100", "p0", "c25", "c10", "p0", "x"] } },
    ],
    think: ["Write down the <b>states</b> first. Then ask for each one: what may every button do here, and where does it lead?", "<b>Check everything, then change everything.</b> If a \"no\" can still come, nothing may have moved yet.", "Keep other people's money apart until the deal is done. Then undoing it means giving it back.", "When every method begins with checks on the state, give each state its own class. That's the State pattern."],
    life: ["A washing machine keeps its door locked while it runs. The same handle works or doesn't, depending on the state.", "An online order goes from placed to paid to shipped. You can usually cancel it until it's shipped.", "Some machines light up \"exact change only\" when they run low on coins: that's the \"no change\" check, done early."],
    map: [["What the machine is doing now", "<code>self.state</code>"], ["Putting in a coin, choosing, pressing cancel", "The events <code>insert</code>, <code>select</code>, <code>cancel</code>"], ["Your coins, kept apart", "The list <code>paid</code>"], ["The machine's own coins", "<code>box</code>, a <code>Counter</code>"], ["\"I can't give you change\"", "<code>change()</code> returns <code>None</code>"], ["The snack drops only after every check", "All <code>return</code>s with a refusal come before the first change"]],
    limit: "Here, everything you buy really drops. In a real machine it can get stuck, or the power can fail half way. So many machines check with a sensor that something fell, and a careful design writes down each step, to finish or undo it later.",
    pre: "from collections import Counter\ndef refill(m):\n    m.stock = dict.fromkeys(m.stock, 3)\n    m.box = Counter({25: 3, 10: 3, 5: 3})\n    return 'refilled'",
    py: (inp, acts) => `m = Vending({${P.map((p, i) => `"${p}": ${inp.stock[i]}`).join(", ")}}, {${P.map((p, i) => `"${p}": ${inp.prices[i]}`).join(", ")}}, Counter({${COINS.map((c, i) => c + ": " + inp.box[i]).join(", ")}}))\nlog = []\n` + inp.first.concat(acts).map(k => `log.append(${k === "x" ? "m.cancel()" : k === "refill" ? "refill(m)" : k[0] === "c" ? `m.insert(${k.slice(1)})` : `m.select("${P[+k.slice(1)]}")`})`).join("\n") + `\nRESULT = [log, m.state, m.stock, [m.box[c] for c in (100, 25, 10, 5)], m.paid]`,
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
}
// ==== lld.oop ====
{
// One Pay button and several things to pay with: each one does its own work, and the gift card guards its own number.
(() => {
  const KIND = { card: { e: "Bank card", c: "Card" }, wallet: { e: "Gift card", c: "Wallet" }, phone: { e: "Phone", c: "Phone" } }, X = { card: 60, wallet: 180, phone: 300 };
  // what pay() of each kind gives back
  const PAYS = { card: (s, n) => `the bank pays ${n}`, phone: (s, n) => `asked for ${n}`, wallet: (s, n) => { if (n > s.bal) return "not enough"; s.bal -= n; return `paid, ${s.bal} left`; } };
  const ask = (s, k, q) => { if (s.asked.includes(k)) return null; s.asked.push(k); return q; };
  const put = (s, e, c, cls) => s.log.push({ e, c, cls, k: s.n });
  function go(s, k, add, inp) {
    const p = inp.price; s.n++; s.send = null; s.top = ""; s.door = ""; s.at = "";
    if (KIND[k]) {
      const E = KIND[k].e.toLowerCase(), C = KIND[k].c, first = !s.used.includes(k), low = p > s.bal; if (first) s.used.push(k);
      s.at = k; s.send = k; s.phase = "send";
      add(inp.phone ? [26, 5] : [23, 5], s, k === "phone" ? `The seller presses the <b>same button</b> for the phone. Nobody had to change it, because it only ever says "pay ${p}".` : first && s.used.length === 1 ? `The seller presses Pay for the ${E}. The button sends the same words to everything: "pay ${p}".` : `The button says "pay ${p}" to the ${E}, just like to everything else.`,
        `<code>checkout</code> calls <code>method.receipt(${p})</code>, and that calls <code>self.pay(${p})</code>. Neither line asks what kind of object it has.`,
        k === "phone" ? ask(s, "new", { q: { e: "Phones are new here. What must change about the seller's Pay button?", c: "<code>Phone</code> is a new class. What must change in <code>checkout</code>?" }, opts: [{ e: "It needs a rule: if it's a phone, do this", c: "It needs one more if, for Phone" }, { e: "Nothing at all", c: "Nothing" }, { e: "It needs a second button, only for phones", c: "It needs a second function, checkout_phone" }], a: 1, why: { e: "The button only says \"pay\". Whatever keeps that promise can be used with it.", c: "checkout only relies on what Payment promises. A new kind is a new class, not an edit." } }) : null);
      const q = ask(s, "who", { q: { e: `How does the button know what a ${E} has to do?`, c: `Which <code>pay()</code> runs for this <code>${C}</code>?` }, opts: [{ e: "It checks what it is, and picks the right steps", c: "An if chooses it by the type" }, { e: "It does the same steps for everything", c: "The one in Payment" }, { e: `It doesn't. The ${E} knows that itself`, c: `The one in class ${C}` }], a: 2, why: { e: "The button only says what it wants. How it's done is written on the thing itself.", c: `Python looks in the object's own class first. That's polymorphism: one call, and each class does it its own way.` } });
      const q2 = k === "wallet" && low && s.bal > 0 ? ask(s, "low", { q: { e: `The gift card holds ${s.bal}, and the price is ${p}. What will the gift card do?`, c: `<code>_balance</code> is ${s.bal} and <code>amount</code> is ${p}. What does <code>pay()</code> do?` }, opts: [{ e: `It pays, and then holds ${s.bal - p}`, c: `Sets _balance to ${s.bal - p}` }, { e: `It says no, and still holds ${s.bal}`, c: `Refuses, and _balance stays ${s.bal}` }, { e: "It pays what it has, and the bank pays the rest", c: `Pays ${s.bal} and sets _balance to 0` }], a: 1, why: { e: "The gift card checks before it takes anything. The seller doesn't have to remember to look.", c: "The check sits next to the data, inside the class. No caller can forget it." } }) : k === "wallet" && !low && !first ? ask(s, "enough", { q: { e: `The gift card holds ${s.bal} now, and the button says "pay ${p}" again. What will the gift card do?`, c: `<code>_balance</code> is ${s.bal} and <code>amount</code> is ${p}. What does <code>pay()</code> do?` }, opts: [{ e: `It pays, and then holds ${s.bal - p}`, c: `Pays, and sets _balance to ${s.bal - p}` }, { e: "It pays, but the number stays the same", c: `Pays, and _balance stays ${s.bal}` }, { e: "It says no: it was used before", c: "Refuses: it was called before" }], a: 0, why: { e: `${s.bal} is enough for ${p}. So the gift card takes ${p} away itself, as often as the number on it allows.`, c: `The test finds ${p} isn't more than ${s.bal}, so the method lowers _balance itself.` } }) : null;
      const was = s.bal, r = PAYS[k](s, p); s.send = null; s.phase = "do";
      const L = !inp.phone || k !== "phone" ? { card: [9], wallet: low ? [19] : [19, 20, 21] }[k] : [24];
      const slip = s.used.length === 1 && first; if (!slip) put(s, `${KIND[k].e}: ${r}`, `${C}: ${r}`, k === "wallet" && low ? "bad" : "ok");
      add(L.concat(slip ? [] : [5]), s, k === "wallet" ? (low ? `The gift card looks at its own number first. ${was} isn't enough for ${p}, so it refuses and takes nothing.` : `The gift card needs no bank. It checks its own number, ${was}, and takes ${p} away <b>itself</b>.`) : k === "card" ? `The bank card sends the job on to the bank. The seller never sees how, and doesn't have to.` : `The phone does it in a third way: it shows a question, and you press yes.`,
        k === "wallet" ? (low ? `<code>Wallet.pay</code> tests <code>${p} &gt; ${was}</code> before it changes anything, so <code>_balance</code> stays ${was}.` : `<code>Wallet.pay</code> tests its own <code>_balance</code>, then lowers it from ${was} to ${s.bal}. The data and its rule are in one place: <b>encapsulation</b>.`) : `<code>${C}.pay</code> runs, because <code>self</code> is a <code>${C}</code>. ${k === "card" ? "The caller only knows <code>pay()</code> and none of the details: that's <b>abstraction</b>." : "Same call, third behaviour."}`, q2 || q);
      if (slip) { put(s, `${KIND[k].e}: ${r}`, `${C}: ${r}`, k === "wallet" && low ? "bad" : "ok"); s.top = "receipt"; s.phase = "slip"; add(5, s, `The slip is printed. The ${E} has no rule for slips: that rule is written <b>once</b>, at the top, for every way to pay.`, `<code>${C}</code> has no <code>receipt()</code>. It gets it from <code>Payment</code>, so the code exists only once: <b>inheritance</b>.`, ask(s, "slip", { q: { e: `Now a slip comes out. Where does the ${E} get the rule for slips from?`, c: `Back in <code>receipt()</code>. Where is that code written?` }, opts: [{ e: "From the list for every way to pay", c: "Once, in Payment" }, { e: `It's written on the ${E}`, c: `In ${C}` }, { e: "Each one has a copy", c: "In each class, as a copy" }], a: 0, why: { e: "What is the same for all is written in one place. Change it there, and all slips change.", c: "Subclasses use the parent's method. There is no copy, so a change there counts for all." } })); }
    } else if (k === "write") {
      s.at = "wallet"; s.door = "no"; put(s, "Gift card: that does nothing", "AttributeError", "bad");
      add(null, s, `Kim writes 500 on the gift card with a pen. The number that counts is inside, and it's still <b>${s.bal}</b>.`, `<code>wallet.balance = 500</code> raises an <code>AttributeError</code>. <code>balance</code> is a property for reading only, so <code>_balance</code> stays ${s.bal}.`,
        s.bal === 500 ? null : ask(s, "write", { q: { e: "A customer called Kim takes a pen and writes \"500\" on the gift card. What does it hold now?", c: "Someone runs <code>wallet.balance = 500</code>. What happens?" }, opts: [{ e: "500", c: "_balance becomes 500" }, { e: `${s.bal}, as before`, c: "An error, and nothing changes" }, { e: "Nothing: the card is spoiled for good", c: `Nothing yet, but the next pay() uses 500` }], a: 1, why: { e: "You can read the number, but only paying and topping up can change it.", c: "The property has a getter and no setter. Changes have to go through pay() and top_up()." } }));
    } else if (k === "up" || k === "down") {
      s.at = "wallet"; const n = k === "up" ? 40 : -40;
      if (n > 0) { s.bal += n; s.door = "yes"; add([16, 17], s, `Topping up is one of the two proper ways to change the number. 40 is a sensible amount, so the gift card now holds ${s.bal}.`, `<code>top_up(40)</code> passes the test, and the method itself changes <code>_balance</code> to ${s.bal}.`); }
      else { s.door = "no"; put(s, "Gift card: only more than 0", "ValueError: must be above 0", "bad"); add(16, s, `The top-up counter is allowed to change the number, but it has a rule: more than 0, please. The gift card still holds ${s.bal}.`, `<code>top_up(-40)</code> raises a <code>ValueError</code> before <code>_balance</code> is touched. A method can say no. A plain attribute can't.`); }
    } else if (k === "force") {
      const was = s.bal; s.at = "wallet"; s.bal = -20; s.door = "broken";
      add(null, s, `The gift card is broken open, and someone sets the number to <b>-20</b>. Only a sticker said "please don't", and now it holds something that makes no sense.`, `<code>wallet._balance = -20</code> just works. The underscore is a <b>request</b> to other programmers, not a lock. It was ${was}, and no rule was asked.`,
        ask(s, "force", { q: { e: "Now someone wants to break the gift card open and change the number inside. What stops them?", c: "Now someone writes <code>wallet._balance = -20</code>, with the underscore. What stops them?" }, opts: [{ e: "The card notices and refuses", c: "An AttributeError" }, { e: "The rule of the top-up counter", c: "The test in top_up()" }, { e: "Only a sticker: please don't open", c: "Nothing, only good manners" }], a: 2, why: { e: "Whoever breaks it open goes past every rule. So nobody should, and everyone can see that they did.", c: "Python hides nothing. The _ says: this is internal, use the methods. In a review, such a line stands out." } }));
    } else {
      s.top = "pay"; s.phase = "top"; put(s, "That's no way to pay", "TypeError", "bad");
      add(null, s, `This list only says what every way to pay must be able to do. You can't hand a list to the seller: you need a real card or phone.`, `<code>Payment()</code> raises a <code>TypeError</code>. Its <code>pay()</code> is abstract: it says <b>what</b>, and each class has to say <b>how</b>.`);
    }
  }
  // the everyday picture: things to pay with, the list above them, and the button below
  function easy(s, inp, KS, top) {
    const nodes = top.slice(), edges = [], PIC = { card: "card", wallet: "gift", phone: "phone" };
    const does = { card: "asks the bank", wallet: s.door === "no" ? `still ${s.bal}` : `holds ${s.bal}`, phone: "asks you" }, W = { no: "on", yes: "ok", broken: "bad" };
    for (const k of KS) {
      nodes.push({ k, x: X[k], y: 122, pic: PIC[k], v: KIND[k].e, sub: does[k], tap: k, lbl: `Pay with: ${KIND[k].e}, ${does[k]}`, cls: s.at !== k ? "" : k === "wallet" && s.door ? W[s.door] : "on" }, { k: k + "do", x: X[k], y: 180, v: "", hide: true });
      edges.push({ k: "u" + k, a: k, b: k === "phone" || k === s.at && s.top === "receipt" ? "trec" : "tpay", cls: s.top === "receipt" && s.at === k ? "on" : "dim", dir: true }, { k: "t" + k, a: "till", b: k + "do", cls: s.send === k ? "on" : "" });
    }
    if (!inp.phone) nodes.push({ k: "new", x: X.phone, y: 122, pic: "phone", v: "+ add phones", tap: "new", lbl: "Add a new way to pay: phones", cls: "wait" });
    nodes.push({ k: "till", x: 180, y: 236, box: true, bw: 150, v: `Pay button: ${inp.price}`, cls: s.send ? "on" : "" });
    return { nodes, edges, msgs: s.send ? [{ k: "m" + s.n, a: "till", b: s.send + "do", v: `pay ${inp.price}`, stop: .6 }] : [] };
  }
  PLAY({
    id: "lld.oop",
    name: { e: "One Pay button for everything", c: "The four pillars at a checkout" },
    aim: { e: "See why one Pay button works for every card, and how a card guards its own number.", c: "See all four pillars at work in one method call." },
    link: { e: "The list at the top is the shared class. \"Pay\" works differently on each card: polymorphism. Slips come from the list: inheritance. The gift card guards its number: encapsulation.", c: "One call reaches the right pay(): polymorphism. receipt() is inherited, _balance has its rule beside it (encapsulation), and the caller sees no details (abstraction)." },
    story: { e: "A noodle van has one Pay button for every way to pay.", c: "<code>checkout</code> calls the same method on any <code>Payment</code>, and each class answers in its own way." },
    task: { e: "Find out what each card does when the button says \"pay\".", c: "Find out which pay() runs each time, and what it does." },
    press: ({ phone }) => ({ e: phone ? "Press a card or the phone to pay with it. You can even try the list at the top." : "Press a card to pay with it, or the dashed phone to add it. You can even try the list at the top.", c: phone ? "Press a class to pay with an object of it. You can even try Payment itself." : "Press a class to pay with it, or + class Phone to add it. You can even try Payment itself." }),
    watch: { e: "The words that go out from the Pay button. Who knows what to do with them?", c: "The call that goes out from <code>checkout</code>. Which class decides what happens next?" },
    got: ({ phone }) => phone ? { e: "Phones can join without any change to the Pay button. It only says \"pay\", and each thing does that in its own way. The rule for slips is the same for all, so it's written once, at the top.", c: "<code>Phone</code> can join without any change to <code>checkout</code>, which only relies on what <code>Payment</code> promises. <code>receipt()</code> is written once, in <code>Payment</code>, and every class inherits it." }
      : { e: "The button only says \"pay\". How that's done is each thing's own job. The gift card also guards its own number: it checks before it pays, so no seller can forget the rule.", c: "<code>checkout</code> makes one call, and each class answers with its own <code>pay()</code>: polymorphism. <code>Wallet</code> keeps <code>_balance</code> and its rule together, so no caller can forget the check: encapsulation." },
    quiz: { q: { e: "Ten people can change the heating, and it must never go above 25 degrees. Where does that rule belong?", c: "Ten functions change <code>heater.temp</code>, and it must never go above 25. Where does the check belong?" },
      opts: [{ e: "On a note for all ten people", c: "In each of the ten functions" }, { e: "In the heating itself", c: "In a method of Heater that sets it" }, { e: "With the person who uses it most", c: "In the function that is called most" }], a: 1,
      why: { e: "Every change goes through the heating, so it can say no each time. With a note, one person who forgets it is enough to break the rule.", c: "When every change goes through one method, the check can't be forgotten. With ten copies, one missing copy is enough to let a wrong value in." } },
    start: { price: 30, bal: 50, phone: false, first: ["card", "wallet", "write", "wallet"] },
    inputs: [
      { k: "price", n: { e: "Price of the noodles", c: "amount" }, t: "range", min: 10, max: 100, step: 10 },
      { k: "bal", n: { e: "On the gift card at first", c: "Wallet(balance)" }, t: "range", min: 0, max: 200, step: 10 },
    ],
    turn: { inp: { price: 20, bal: 50, phone: false, first: ["wallet", "card", "wallet", "write"] }, e: "The noodles cost 20 now, and the gift card pays first. Which number does it hold each time?", c: "amount is 20, and the Wallet pays first. What is _balance after each call?" },
    tries: [
      { n: { e: "Phones can pay too", c: "Add a class" }, inp: { price: 30, bal: 50, phone: true, first: ["phone", "wallet", "card"] } },
      { n: { e: "Price: all that's on it", c: "amount == _balance" }, inp: { price: 50, bal: 50, phone: false, first: ["wallet", "wallet"] } },
    ],
    random(r) { const n = k => Math.floor(r() * k), phone = r() < .5, K = ["card", "wallet", "wallet", "write", "up", "down", phone ? "phone" : "card"]; return { price: 10 + 10 * n(10), bal: 10 * n(21), phone, first: ["card", "wallet"].slice(n(2)).concat([0, 1, 2].map(() => K[n(7)])) }; },
    hint: { e: "Press a card in the picture to pay with it. The phone with the plus adds a new way to pay.", c: "Press a class to pay with an object of it. The box with the plus adds a class." },
    code: ({ phone }) => R`class Payment(ABC):
    @abstractmethod
    def pay(self, amount): ...
    def receipt(self, amount):
        return type(self).__name__ + ": " + self.pay(amount)

class Card(Payment):
    def pay(self, amount):
        return f"the bank pays {amount}"

class Wallet(Payment):
    def __init__(self, balance): self._balance = balance
    @property
    def balance(self): return self._balance
    def top_up(self, amount):
        if amount <= 0: raise ValueError("must be above 0")
        self._balance += amount
    def pay(self, amount):
        if amount > self._balance: return "not enough"
        self._balance -= amount
        return f"paid, {self._balance} left"
` + (phone ? R`class Phone(Payment):
    def pay(self, amount):
        return f"asked for {amount}"
` : "") + R`def checkout(method, amount):
    print(method.receipt(amount))`,
    run(inp, add) {
      const s = { bal: inp.bal, log: [], used: [], asked: [], at: "", send: null, top: "", door: "", phase: "", n: 0 };
      if (inp.first[0] === "phone") add(null, s, "Somebody wants to pay with a phone. That's new here, but the phone brings its own instructions along.", "The code has a new class, <code>Phone</code>, with a <code>pay()</code> of its own. It keeps the promise made in <code>Payment</code>.");
      else add(null, s, "The list at the top is a promise: every way to pay can pay, and gets a slip. The cards below keep that promise.", "<code>Payment</code> is the shared interface: <code>pay()</code> is only promised there, <code>receipt()</code> is already written. The classes below fill in <code>pay()</code>.");
      for (const k of inp.first) go(s, k, add, inp);
      s.at = ""; s.send = null; s.top = ""; s.door = ""; s.phase = "";
      add(null, s, `The button only ever said "pay ${inp.price}", and each thing did its own work. The gift card looked after its own number, and holds ${s.bal} now.`, `<code>checkout</code> made the same call for every class. <code>_balance</code> is ${s.bal} now: only <code>pay()</code> and <code>top_up()</code> are meant to change it, and both check first.`);
    },
    draw(s, { inp, code }) {
      const v = x => code ? x.c : x.e, slips = { t: "lines", k: "log", more: true, cap: code ? "Printed, or the error" : "The slips, and what was refused", items: s.log.slice(-4).map(x => ({ k: "l" + x.k, v: v(x), cls: x.cls })), empty: code ? "nothing yet" : "no slip yet" }, nodes = [], edges = [], KS = inp.phone ? ["card", "wallet", "phone"] : ["card", "wallet"];
      nodes.push({ k: "top", x: 180, y: 18, box: true, bw: 252, v: code ? "class Payment(ABC)" : "Every way to pay", tap: "top", lbl: code ? "Create a Payment()" : "Hand over the list itself", cls: s.top === "pay" ? "bad" : "" });
      nodes.push({ k: "tpay", x: 117, y: 52, box: true, bw: 126, v: code ? "pay(): only what" : "can pay", cls: s.top === "pay" ? "on" : code ? "wait" : "" }, { k: "trec", x: 243, y: 52, box: true, bw: 126, v: code ? "receipt()" : "prints a slip", cls: s.top === "receipt" ? "on" : "" });
      const DO = { card: { e: "asks the bank", c: "pay(): bank" }, wallet: { e: "checks itself", c: "pay(): balance" }, phone: { e: "asks you", c: "pay(): phone" } };
      for (const k of KS) {
        const on = s.at === k && s.phase === "do" && !s.door;
        nodes.push({ k, x: X[k], y: 122, box: true, bw: 112, v: v(KIND[k]), tap: k, lbl: code ? `checkout with ${KIND[k].c}` : `Pay with: ${KIND[k].e}`, cls: s.at === k && !s.door ? "on" : "" }, { k: k + "do", x: X[k], y: 156, box: true, bw: 112, v: v(DO[k]), cls: on ? "on" : "" });
        edges.push({ k: "u" + k, a: k, b: k === "phone" || k === s.at && s.top === "receipt" ? "trec" : "tpay", cls: s.top === "receipt" && s.at === k ? "on" : "dim", dir: true });
        edges.push({ k: "t" + k, a: "till", b: k === "wallet" ? "bal" : k + "do", cls: s.send === k ? "on" : "" });
      }
      if (!code) return [{ t: "graph", h: 256, mw: 440, alt: "A pay button, the ways to pay, and the list of what each of them can do", ...easy(s, inp, KS, nodes.slice(0, 3)) }, slips];
      nodes.push({ k: "bal", x: 180, y: 190, box: true, bw: 112, v: code ? `_balance ${s.bal}` : s.door === "no" ? `still ${s.bal}` : `holds ${s.bal}`, cls: s.door === "no" ? "on" : s.door === "yes" ? "ok" : s.door === "broken" ? "bad" : s.at === "wallet" && s.phase === "do" ? "on" : "" });
      if (!inp.phone) nodes.push({ k: "new", x: X.phone, y: 122, box: true, bw: 112, v: code ? "+ class Phone" : "+ add phones", tap: "new", lbl: code ? "Add the class Phone" : "Add a new way to pay: phones", cls: "wait" });
      nodes.push({ k: "till", x: 180, y: 258, box: true, bw: 150, v: `checkout(…, ${inp.price})`, cls: s.send ? "on" : "" });
      return [
        { t: "graph", h: 280, mw: 500, alt: "checkout(), the classes and the interface they share", nodes, edges, msgs: s.send ? [{ k: "m" + s.n, a: "till", b: s.send === "wallet" ? "bal" : s.send + "do", v: `pay ${inp.price}`, stop: s.send === "wallet" ? .8 : .55 }] : [] },
        slips,
      ];
    },
    acts: (s, { code }) => [
      { k: "write", n: code ? "balance = 500" : "Write 500 on it", ic: "write" }, { k: "down", n: code ? "top_up(-40)" : "Top up -40", ic: "minus" },
      { k: "force", n: code ? "_balance = -20" : "Force it open", ic: "tool" }, { k: "up", more: true, n: code ? "top_up(40)" : "Top up 40", ic: "plus" }],
    act: (s, k, add, inp) => go(s, k, add, inp),
    tap(k, s, inp) { return k === "new" ? { inp: { ...inp, phone: true, bal: Math.min(200, Math.max(0, s.bal)), first: ["phone"] } } : { act: k }; },
    goals: [
      { n: { e: "Start over, then use up the gift card to exactly 0 without breaking it open", c: "From the start, bring _balance to exactly 0 without touching _balance yourself" }, hint: { e: "20 is left, and each payment takes 30. Which button puts money on the card in a proper way?", c: "_balance is 20, and each pay() takes 30. Which method may raise it?" }, how: { e: "It tops up 40, so the gift card holds 60. Then it pays twice: 60 - 30 - 30 = 0. Both are proper ways, so the card allows them.", c: "top_up(40) makes _balance 60. Then pay(30) runs twice: 60 - 30 - 30 = 0. Every change went through a method." },
        ok: x => x.inp.price === 30 && x.inp.bal === 50 && x.acts.length > 0 && !x.acts.includes("force") && x.s.bal === 0, by: { acts: ["up", "wallet", "wallet"] } },
      { n: { e: "Get a number below 0 onto the gift card. Only one way works", c: "Get a negative _balance. Only one way works" }, hint: { e: "Writing and topping up both have to follow the card's rules. Which button goes past them?", c: "balance = 500 and top_up(-40) are both checked. Which line asks nobody?" }, how: { e: "It tries the pen and a top-up of -40, and both fail. Then it forces the card open and writes -20: that works, because nobody asks the card's rules any more.", c: "The property and top_up(-40) both raise an error. _balance = -20 works, because the underscore is only a request. Python locks nothing." },
        ok: x => x.s.bal < 0, by: { acts: ["write", "down", "force"] } },
      { n: { e: "Add a new way to pay, then pay with all three", c: "Add a class, then run checkout with all three kinds" }, hint: { e: "The phone with the dashed edge isn't a way to pay yet. Begin there.", c: "The dashed box isn't a class yet. Begin there." }, how: { e: "It adds the phone, then pays with the gift card and the bank card. The Pay button stayed the same all the time: each thing knows itself how to pay.", c: "It adds Phone, then runs checkout with a Wallet and a Card. checkout() has no new line: each class brings its own pay()." },
        ok: x => x.inp.phone && x.inp.first.length === 1 && ["phone", "card", "wallet"].every(k => x.s.used.includes(k)), by: { inp: { price: 30, bal: 50, phone: true, first: ["phone"] }, acts: ["wallet", "card"] } },
    ],
    think: ["When you see <code>if kind == \"card\" ... elif kind == \"wallet\"</code>, give each kind its own class with the same method. Then one call replaces the chain.", "Ask which rule must <b>always</b> be true, such as \"never below 0\". Put the data and that rule in one class, and let changes go only through its methods.", "Inherit only if you can say \"a Card <b>is a</b> Payment\". A car isn't an engine, it <b>has</b> one: then keep the other object in an attribute."],
    life: ["The brake and the accelerator of a petrol car and an electric car work the same for the driver, although the parts under them are different.", "The Play button starts a song, a film or a podcast. Each one knows how to play itself.", "In a bank app you can read your balance, but you can't type in a new one. Only payments change it."],
    map: [["The list of what every way to pay can do", "The abstract class <code>Payment</code>"], ["One button, and each thing does its own work", "Polymorphism: <code>method.receipt()</code> reaches the right <code>pay()</code>"], ["The seller doesn't see how it's done", "Abstraction"], ["The rule for slips, written once at the top", "Inheritance: <code>receipt()</code>"], ["The gift card checks and changes its own number", "Encapsulation: <code>_balance</code>, <code>top_up()</code>"], ["The sticker \"please don't open\"", "The underscore in <code>_balance</code>"]],
    limit: "A real gift card usually keeps its number in the shop's computer, not in the plastic. And a real bank can say no: here, the bank card always works, so that the differences stay easy to see.",
    pre: `from abc import ABC, abstractmethod
out = []
def print(x): out.append(x)
def trial(f):
    try: f()
    except (AttributeError, ValueError, TypeError) as e: out.append(type(e).__name__ + (": " + str(e) if type(e) is ValueError else ""))`,
    py: (inp, acts) => `card, wallet, phone = Card(), Wallet(${inp.bal}), ${inp.phone ? "Phone()" : "None"}
${inp.first.concat(acts).map(k => k === "write" ? "trial(lambda: setattr(wallet, 'balance', 500))" : k === "up" ? "wallet.top_up(40)" : k === "down" ? "trial(lambda: wallet.top_up(-40))" : k === "force" ? "wallet._balance = -20" : k === "top" ? "trial(Payment)" : `checkout(${k}, ${inp.price})`).join("\n")}
RESULT = [out, wallet._balance]`,
    out: R => { const s = R.steps[R.steps.length - 1].s; return [s.log.map(x => x.c), s.bal]; },
  });
})();
}
// ==== lld.solid ====
{
// Five changes hit a small pizzeria. Each design is run before and after a repair, and the picture counts what every change drags along.
(() => {
  // e: the same part in the everyday picture, with a drawing: { pic, x, y, j } (j: where its first job stands), and eh is the height of that picture
  // a part of a design: k, place, width, names, its jobs [everyday, code, extra], what the change does to it (m: "changed" or "new")
  const part = (k, x, y, w, e, c, jobs, m, o) => ({ k, x, y, w, n: { e, c }, jobs: jobs || [], m: m || "", ...o });
  const PLAN = (x, y, m = "changed", e) => part("main", x, y, 108, "Morning plan", "main()", [], m, { e }), T = (e, c) => ({ e, c });
  const STAFF = pic => ({ pic, y: 106, j: 169 }), SIDE = (x, pic) => ({ pic, pw: 40, lab: "right", x: x - 30, y: 95, j: 135 });
  const FIX = {
    D: { v: T("A plug instead of a fixed wire", "Hand the object in from outside"), when: T("one thing is fixed to another", "a class builds its own helper"), name: "Dependency inversion" },
    L: { v: T("On a list only if it keeps the promise", "Subclasses keep the promise"), when: T("something can't do what its list promises", "a subclass can't do what its parent promises"), name: "Liskov substitution" },
    S: { v: T("One job for each person", "One job for each class"), when: T("one person has many different jobs", "one class has many different jobs"), name: "Single responsibility" },
    I: { v: T("Several short lists, not one long one", "Several small interfaces"), when: T("people must sign for jobs they never do", "classes must write methods they never use"), name: "Interface segregation" },
    O: { v: T("New things come as an extra card", "New rules come as an extra class"), when: T("every new idea is squeezed into the same sheet", "every new rule grows the same if chain"), name: "Open/closed" },
  };
  const MAILS = R`class OldMail:
    def send(self, text):
        return "old mail: " + text
class NewMail:  # new
    def send(self, text):
        return "new mail: " + text

`, SELL = R`    def sell(self, item):
        return self.mail.send("sold " + item)
    def refund(self, item):
        return self.mail.send("refund for " + item)

`, OVEN = part("new", 120, 142, 112, "New oven", "NewMail", [], "new", { e: { pic: "fire", y: 148 } });
  const CASES = {
    S: {
      news: T("The bills get a new look. Whoever writes them needs a morning to learn it.", "The text on the invoice changes: it must now start with \"TO PAY\"."), out: () => ["TO PAY: 21"],
      bad: { h: 82, eh: 110, parts: [part("rosa", 180, 26, 330, "Rosa", "class Invoice", [["cooks", "total()"], ["writes bills", "text()"], ["cleans", "send()"]], "changed", { e: { pic: "woman", y: 27, j: 90 } })], edges: [],
        now: T("Rosa does everything: the cooking, the bills and the cleaning. It has worked fine so far.", "<code>Invoice</code> adds up, makes the text and sends it. That's three jobs in one class."),
        hit: T("Only the bills are new, but Rosa is the one who has to learn them. So Rosa is away all morning.", "Only the text is new, but it lives in <code>Invoice</code>, so that class is edited."),
        risk: T("While Rosa learns, nobody cooks and nobody cleans. Jobs that have nothing to do with bills stand still too.", "Everything in the edited class has to be tested again. Adding up and sending didn't change, but they share the class and its data."),
        code: R`class Invoice:
    def __init__(self, prices):
        self.prices = prices
    def total(self):
        return sum(self.prices)
    def text(self):
        # changed: "TO PAY" is new
        return f"TO PAY: {self.total()}"
    def send(self, outbox):
        outbox.append(self.text())

def main():
    outbox = []
    Invoice([9, 12]).send(outbox)
    print(outbox[0])` , run: ["outbox = []", "Invoice([9", "self.prices = prices", "return f\"TO", "return sum", "outbox.append", "print("] },
      good: { h: 82, eh: 110, parts: [part("rosa", 62, 26, 112, "Rosa", "Invoice", [["cooks", "total()"]], "", { e: { pic: "woman", y: 27, j: 90 } }), part("ben", 180, 26, 112, "Ben", "InvoicePrinter", [["writes bills", "text()"]], "changed", { e: { pic: "man", y: 27, j: 90 } }), part("ada", 298, 26, 112, "Ada", "InvoiceSender", [["cleans", "send()"]], "", { e: { pic: "person", y: 27, j: 90 } })], edges: [],
        now: T("Now there are three people with one job each.", "Now there are three classes with one job each."),
        hit: T("Ben writes the bills, so only Ben has something to learn.", "Only <code>InvoicePrinter</code> knows what the text looks like, so only that class is edited."),
        risk: T("Rosa goes on cooking and Ada goes on cleaning. A change to the bills can't reach them.", "One method has to be tested again. <code>Invoice</code> and <code>InvoiceSender</code> have no new line, so they can't have a new mistake."),
        code: R`class Invoice:
    def __init__(self, prices):
        self.prices = prices
    def total(self):
        return sum(self.prices)
class InvoicePrinter:
    def text(self, invoice):
        # changed: "TO PAY" is new
        return f"TO PAY: {invoice.total()}"
class InvoiceSender:
    def send(self, text, outbox):
        outbox.append(text)

def main():
    invoice, outbox = Invoice([9, 12]), []
    text = InvoicePrinter().text(invoice)
    InvoiceSender().send(text, outbox)
    print(outbox[0])`, run: ["invoice, outbox", "self.prices = prices", "text = Inv", "return f\"TO", "return sum", "InvoiceSender().", "outbox.append", "print("] },
      q: { q: T("Only the bills are new. Which work stands still while Rosa learns?", "Only <code>text()</code> was edited. What has to be tested again?"), opts: [T("Only the bills", "Only text()"), T("Everything Rosa does", "Everything in Invoice"), T("Nothing at all", "Nothing")], a: 1, why: T("There is only one Rosa. When one person has three jobs, all three stop together.", "Methods of one class share its data. A slip in one of them can break the others.") },
      sum: "A class should have one reason to change",
    },
    D: {
      news: T("The old oven is worn out. A new one from another maker arrives today.", "The mail service changes: from now on, <code>NewMail</code> must be used."), out: () => ["new mail: sold pizza"],
      bad: { h: 166, eh: 192, parts: [part("shop", 180, 26, 240, "The counter", "class Shop", [["holds the till", "sell()"], ["cools drinks", "refund()"]], "changed"), OVEN], edges: [["shop", "new", T("built in", "NewMail()")]],
        now: T("The oven is built into the counter. The till and the drinks are part of the same counter.", "<code>Shop</code> creates its own mail object inside <code>__init__</code>. So it always uses that one."),
        hit: T("The oven's wires run inside the counter, so the counter has to be opened up to swap it.", "The name of the mail class is written inside <code>Shop</code>, so <code>Shop</code> is edited."),
        risk: T("With the counter open, the till and the fridge are off too. They have nothing to do with baking.", "<code>sell()</code> and <code>refund()</code> have to be tested again. And a simple test of <code>sell()</code> would send a real mail."),
        code: MAILS + R`class Shop:
    def __init__(self):
        self.mail = NewMail()  # changed
` + SELL + R`def main():
    print(Shop().sell("pizza"))`, run: ["print(", "self.mail = N", "\"sold", "return \"new", "print("] },
      good: { h: 166, eh: 192, parts: [part("shop", 180, 26, 240, "The counter", "class Shop", [["holds the till", "sell()"], ["cools drinks", "refund()"]]), OVEN, PLAN(290, 142, "changed", { pic: "checklist", y: 148 })], edges: [["shop", "new", T("socket", "self.mail")], ["main", "new", T("", "")]],
        now: T("Now the counter has a socket on the outside. It takes any oven with a plug.", "Now <code>Shop</code> gets a mail object in <code>__init__</code>. It takes any object that has <code>send()</code>."),
        hit: T("Pull one plug out, push the other one in. The counter stays closed.", "<code>Shop</code> isn't touched. Only <code>main()</code>, where the parts are put together, names another class."),
        risk: T("The till and the fridge never went off. You could even plug in a toy oven to practise.", "Nothing old has to be tested again. For a test, hand in a fake mail object that only remembers the text."),
        code: MAILS + R`class Shop:
    def __init__(self, mail):
        self.mail = mail
` + SELL + R`def main():
    shop = Shop(NewMail())  # changed
    print(shop.sell("pizza"))`, run: ["shop = Shop(", "self.mail = mail", "print(", "\"sold", "return \"new", "print("] },
      q: { q: T("The counter is open. What else is switched off?", "One line in <code>Shop.__init__</code> was edited. What has to be tested again?"), opts: [T("The till and the fridge", "sell() and refund()"), T("Nothing, only the oven", "Nothing, only NewMail"), T("Everything in the house", "Only OldMail")], a: 0, why: T("They share one closed box with the oven. Opening it stops all of them.", "Both use the object that this line creates, so both now work with something new.") },
      sum: "Depend on what an object can do, and get it from outside",
    },
    O: {
      news: T("A new offer starts: 20% off on Mondays.", "A new discount is added: 20% off on Mondays."), out: () => ["to pay: " + (40 - Math.max(4, 5, 8))],
      bad: { h: 116, eh: 144, parts: [part("sheet", 180, 26, 330, "The sheet at the till", "class Checkout", [["students", "\"student\""], ["families", "\"family\""], ["adding up", "total()"], ["Mondays", "\"monday\"", "new"]], "changed", { e: { pic: "paper", y: 27, j: 90 } })], edges: [],
        now: T("All offers stand on one sheet, one after the other, in a long \"if this, or else that\".", "<code>total()</code> has one <code>if</code> branch for each kind of discount."),
        hit: T("There is no other place for it, so the sheet is rewritten with the new offer in the middle.", "The only way to add a kind is another <code>elif</code>, inside code that already works."),
        risk: T("One slip of the pen, and students pay the wrong price. So every old offer has to be checked again.", "The old branches are in the edited method, so they are tested again. The next discount will do the same."),
        code: R`class Checkout:
    def total(self, price, kind):
        if kind == "student":
            return price - price // 10
        elif kind == "family":
            return price - 5
        elif kind == "monday":  # changed
            return price - price // 5
        return price

def main():
    to_pay = Checkout().total(40, "monday")
    print(f"to pay: {to_pay}")`, run: ["to_pay = ", "\"student", "\"family", "\"monday", "price // 5", "print("] },
      good: { h: 172, eh: 200, parts: [part("sheet", 110, 26, 190, "The till", "class Checkout", [["takes the best offer", "total()"]]), PLAN(300, 60, "changed", { pic: "checklist", y: 40 }), part("stu", 62, 148, 112, "Student card", "Student", [], "", { e: { pic: "idcard", y: 152 } }), part("fam", 180, 148, 112, "Family card", "Family", [], "", { e: { pic: "people", y: 152 } }), part("mon", 298, 148, 112, "Monday card", "Monday", [], "new", { e: { pic: "calendar", y: 152 } })], edges: [["sheet", "stu"], ["sheet", "fam"], ["sheet", "mon"]],
        now: T("Now each offer is a card in a box. The till looks through the cards and takes the best one.", "Now each discount is a class with <code>discount()</code>. <code>Checkout</code> only loops over a list of them."),
        hit: T("Write one new card and put it in the box. Nobody touches the old cards or the till.", "<code>Monday</code> is a new class, and it joins the list in <code>main()</code>. The old classes stay closed."),
        risk: T("The old offers can't be wrong now, because nobody had a pen near them.", "Nothing old has to be tested again: <b>open</b> for new rules, <b>closed</b> for edits."),
        code: R`class Student:
    def discount(self, price):
        return price // 10
class Family:
    def discount(self, price):
        return 5
class Monday:  # new
    def discount(self, price):
        return price // 5

class Checkout:
    def __init__(self, rules):
        self.rules = rules
    def total(self, price):
        offers = [r.discount(price) for r in self.rules]
        return price - max(offers)

def main():
    # changed: one more in the list
    rules = [Student(), Family(), Monday()]
    print(f"to pay: {Checkout(rules).total(40)}")`, run: ["rules = [", "print(", "self.rules = ", "offers = [", "price // 10", "return 5", "price // 5", "return price - max", "print("] },
      q: { q: T("The new offer is on the sheet. Which offers have to be checked again?", "The new <code>elif</code> is in. Which discounts have to be tested again?"), opts: [T("Only the new one", "Only \"monday\""), T("The old ones too", "The old ones too"), T("None, it's only one more line", "None, nothing was deleted")], a: 1, why: T("Somebody wrote on the sheet where they all stand. A smudge can hit any of them.", "The branches are tried in order in one method. A wrong test or a missing return can change what the others do.") },
      sum: "Open for extension, closed for modification",
    },
    I: {
      news: T("The pizzeria will also deliver. So there is a new duty: driving.", "There is a new kind of work: <code>drive()</code>. And a new class <code>Driver</code> that does it."), out: () => ["pizza driven"],
      bad: { h: 212, eh: 222, parts: [part("list", 180, 19, 336, "The one contract for everybody", "class Worker(ABC)", [["cook", "cook()"], ["serve", "serve()"], ["drive", "drive()", "new"]], "changed", { abs: 1 }), part("cook", 62, 93, 112, "Cook", "Cook", [["cook", "cook()"], ["serve?", "serve: pass"], ["drive?", "drive: pass", "new"]], "changed", { e: SIDE(62, "cook") }), part("wait", 180, 93, 112, "Waiter", "Waiter", [["cook?", "cook: pass"], ["serve", "serve()"], ["drive?", "drive: pass", "new"]], "changed", { e: SIDE(180, "man") }), part("driver", 298, 93, 112, "Driver", "Driver", [["cook?", "cook: pass"], ["serve?", "serve: pass"], ["drive", "drive()"]], "new", { e: SIDE(298, "worker") })], edges: [],
        now: T("Everybody signs the same contract with all the duties on it, even those they never do.", "Every class inherits from <code>Worker</code>, so it must have every method that is listed there."),
        hit: T("\"Drive\" goes on the contract, so the cook and the waiter have to sign for driving too.", "<code>drive()</code> is abstract in <code>Worker</code>. Without it, <code>Cook()</code> and <code>Waiter()</code> would raise a <code>TypeError</code>, so both get an empty one."),
        risk: T("Whoever reads the contract thinks that the cook drives. The promises with a question mark aren't true.", "An empty <code>drive()</code> looks real to anyone who calls it. These methods only exist to keep the big interface happy."),
        code: R`class Worker(ABC):
    @abstractmethod
    def cook(self): ...
    @abstractmethod
    def serve(self): ...
    @abstractmethod
    def drive(self): ...  # changed

class Cook(Worker):
    def cook(self): return "pizza baked"
    def serve(self): pass
    def drive(self): pass  # changed
class Waiter(Worker):
    def cook(self): pass
    def serve(self): return "table served"
    def drive(self): pass  # changed
class Driver(Worker):  # new
    def cook(self): pass
    def serve(self): pass
    def drive(self): return "pizza driven"

def main():
    print(Driver().drive())`, run: ["print("] },
      good: { h: 170, eh: 184, parts: [part("l1", 62, 26, 112, "Kitchen list", "CanCook", [], "", { abs: 1 }), part("l2", 180, 26, 112, "Table list", "CanServe", [], "", { abs: 1 }), part("l3", 298, 26, 112, "Driving list", "CanDrive", [], "new", { abs: 1 }), part("cook", 62, 112, 112, "Cook", "Cook", [["cook", "cook()"]], "", { e: { pic: "cook", y: 100, j: 163 } }), part("wait", 180, 112, 112, "Waiter", "Waiter", [["serve", "serve()"]], "", { e: { pic: "man", y: 100, j: 163 } }), part("driver", 298, 112, 112, "Driver", "Driver", [["drive", "drive()"]], "new", { e: { pic: "worker", y: 100, j: 163 } })], edges: [["cook", "l1"], ["wait", "l2"], ["driver", "l3"]],
        now: T("Now there is a short list for each kind of work. People sign only what they really do.", "Now each ability is an interface of its own, and a class takes only what it can do."),
        hit: T("Driving gets a list of its own, and the new driver signs it. Nobody else is asked.", "<code>CanDrive</code> and <code>Driver</code> are new. <code>Cook</code> and <code>Waiter</code> never hear about it."),
        risk: T("Every name on a list is a true promise. Someone who does two jobs signs two lists.", "No empty methods and nothing old to test. A class with two abilities inherits from two small interfaces."),
        code: R`class CanCook(ABC):
    @abstractmethod
    def cook(self): ...
class CanServe(ABC):
    @abstractmethod
    def serve(self): ...
class CanDrive(ABC):  # new
    @abstractmethod
    def drive(self): ...

class Cook(CanCook):
    def cook(self): return "pizza baked"
class Waiter(CanServe):
    def serve(self): return "table served"
class Driver(CanDrive):  # new
    def drive(self): return "pizza driven"

def main():
    print(Driver().drive())`, run: ["print("] },
      q: { q: T("The cook signed for driving. What is that signature worth?", "<code>Cook</code> now has a <code>drive()</code>. What is it good for?"), opts: [T("The cook can help out with driving", "Cook can now drive"), T("It protects the driver's job", "It makes Driver safer"), T("Nothing: it's an empty promise", "Nothing: it's only a stub")], a: 2, why: T("The cook only signed because the contract is all or nothing. Now it says something untrue.", "Its body is only pass, so it returns None. Code that trusts Worker.drive() gets nothing, and no error tells it why.") },
      sum: "Many small interfaces are better than one big one",
    },
    L: {
      news: T("There is a pick-up desk now. Some guests want to collect their orders themselves.", "Some orders are now picked up by the guests. A new class <code>Desk</code> takes care of them."), out: ok => ok ? ["A delivered", "C delivered", "B picked up"] : ["A delivered", "NotImplementedError"],
      bad: { h: 166, eh: 190, parts: [part("send", 121, 26, 230, "Gives each driver an order", "send_out(drivers, orders)"), part("d1", 62, 112, 112, "Driver Sam", "Driver", [["order A", "order A"]], "", { e: STAFF("worker") }), part("desk", 180, 112, 112, "Pick-up desk", "Desk(Driver)", [["order B", "order B"]], "new", { e: STAFF("table") }), part("d2", 298, 112, 112, "Driver Lou", "Driver", [["order C", "order C"]], "", { e: STAFF("worker") }), PLAN(298, 26)], edges: [["send", "d1"], ["send", "desk"], ["send", "d2"]],
        now: T("Orders go down the list of drivers: one each. The list promises that everyone on it delivers.", "<code>send_out</code> calls <code>deliver()</code> on each <code>Driver</code>. It trusts that every one of them can."),
        hit: T("No old part has to be changed. The desk also deals with orders, so someone wrote it on the list, between Sam and Lou.", "No old class is edited. <code>Desk</code> is a subclass of <code>Driver</code>, but its <code>deliver()</code> only raises an error."),
        risk: T("The desk gets an order like any driver. But a desk doesn't drive.", "<code>send_out</code> has no idea that one of its drivers is different, and it shouldn't need to know."),
        code: R`class Driver:
    def deliver(self, order):
        print(order + " delivered")
class Desk(Driver):  # new
    def deliver(self, order):
        raise NotImplementedError("pick-up only")

def send_out(drivers, orders):
    for driver, order in zip(drivers, orders):
        driver.deliver(order)

def main():
    # changed: the desk joins the team
    team = [Driver(), Desk(), Driver()]
    send_out(team, ["A", "B", "C"])`, run: ["team = ", "send_out(team", "for driver", "driver.deliver", "\" delivered", "for driver", "driver.deliver", "raise Not"] },
      good: { h: 166, eh: 190, parts: [part("send", 121, 26, 230, "Gives each driver an order", "send_out(drivers, orders)"), part("d1", 62, 112, 112, "Driver Sam", "Driver", [["order A", "order A"]], "", { e: STAFF("worker") }), part("d2", 180, 112, 112, "Driver Lou", "Driver", [["order C", "order C"]], "", { e: STAFF("worker") }), part("desk", 298, 112, 112, "Pick-up desk", "Desk", [["order B", "order B"]], "new", { e: STAFF("table") }), PLAN(298, 26)], edges: [["send", "d1"], ["send", "d2"], ["main", "desk"]],
        now: T("Only those who really deliver are on the list of drivers. A new helper needs that ability to get on it.", "Only classes that keep the promise of <code>deliver()</code> may inherit from <code>Driver</code>."),
        hit: T("The desk isn't written on the drivers' list. The morning plan sends pick-up orders straight to it.", "<code>Desk</code> is a class of its own with <code>hand_over()</code>. <code>main()</code> calls it for pick-up orders."),
        risk: T("Whoever hands out orders can trust the list again. No need to ask \"but can you drive?\" every time.", "<code>send_out</code> stays as it is and can trust every <code>Driver</code>. No <code>try</code> and no type check is needed."),
        code: R`class Driver:
    def deliver(self, order):
        print(order + " delivered")
class Desk:  # new
    def hand_over(self, order):
        print(order + " picked up")

def send_out(drivers, orders):
    for driver, order in zip(drivers, orders):
        driver.deliver(order)

def main():
    send_out([Driver(), Driver()], ["A", "C"])
    Desk().hand_over("B")  # changed`, run: ["send_out([", "for driver", "driver.deliver", "\" delivered", "for driver", "driver.deliver", "\" delivered", "Desk().", "\" picked"] },
      q: { q: T("Order B goes to the desk, and the desk says: \"I don't drive.\" What happens to order C?", "<code>Desk.deliver()</code> raises an error for order B. What happens to order C?"), opts: [T("Lou delivers it as usual", "The next Driver delivers it"), T("It stays where it is", "It's never sent"), T("Sam takes it, after order A", "The first Driver takes it")], a: 1, why: T("Orders are given out one by one, and nobody expected a no. The work stops at B.", "Nobody catches the error, so it ends the loop. C comes after B.") },
      sum: "A subclass must work wherever its parent does",
    },
  };
  const DAYS = ["S", "D", "O", "I", "L"], ROWS = Object.keys(FIX), solved = fix => DAYS.filter(d => fix[d] === d).length, design = i => CASES[i.day][i.fix[i.day] === i.day ? "good" : "bad"];
  const lines = d => { const L = d.code.split("\n"); return d.run.map(t => L.findIndex(l => l.includes(t) && !/^ *def /.test(l)) + 1); };
  // what a change drags along: every job inside an old part that had to be opened
  const count = d => { const open = d.parts.filter(p => p.m === "changed" && p.k !== "main"); return { open: open.length, plan: d.parts.some(p => p.k === "main" && p.m), fresh: d.parts.filter(p => p.m === "new").length, jobs: open.filter(p => !p.abs).reduce((a, p) => a + p.jobs.filter(j => j[2] !== "new").length, 0) }; };
  // the demonstration plays the day twice: first as it was, then repaired (only for a day that has its right repair)
  const both = i => !!i.show && i.fix[i.day] === i.day;
  const FIXED = T("A tidy way of working costs something too: more people, cards and lists to keep in mind.", "More classes also mean more places to read."), NONE = { S: "", D: "", O: "", I: "", L: "" };
  // repairs that come close: day + repair
  const NEAR = {
    DS: T("The till and the drinks could move out, but the oven would still be built into something. Swapping it would stay just as hard.", "You could split <code>Shop</code>, but one of the new classes would still create <code>NewMail()</code> itself."),
    IO: T("That's close: the new duty had to go into the old contract. But as long as everybody signs for everything, each new duty reaches them all. So look at the contract itself.", "That's close: <code>Worker</code> had to be opened for something new. But the cause is that it asks every class for everything, so each new ability reaches them all."),
    IL: T("That's close: the cook can't keep the promise to drive. But the cook does belong on a list, so look at the list itself.", "That's close: the empty <code>drive()</code> breaks a promise too. But the cause is <code>Worker</code>, which asks every class for everything."),
    LI: T("That's close: the desk is down for a job that it never does. But the drivers' list has only one job on it, so there's nothing to split.", "That's close, but <code>Driver</code> has only one method, so there's nothing to split."),
  };
  PLAY({
    id: "lld.solid",
    name: { e: "Why does one small change upset the whole place?", c: "SOLID: what does a change drag along?" },
    aim: { e: "See how to share out work so that one change doesn't upset everybody.", c: "Find the SOLID principle that keeps a change in one place." },
    link: { e: "People and things are the classes, their jobs are the methods. Each of the five days breaks one of the five SOLID rules, and the right repair is that rule.", c: "Each of the five changes meets a design that breaks one SOLID principle. Filled classes must be edited, dashed methods tested again. The right principle keeps both low." },
    story: ({ day }) => ({ e: "A small pizzeria gets something new each day, for five days. Today: " + { S: "the bills get a new look.", D: "a new oven.", O: "a new offer for Mondays.", I: "the pizzeria starts to deliver.", L: "a desk where guests pick up their orders." }[day], c: "Five changes hit five small designs. This one: " + { S: "a new text on the invoice.", D: "another mail service.", O: "one more discount.", I: "a new kind of worker.", L: "a new subclass." }[day] }),
    task: { e: "Find out what this change upsets, and which repair keeps the trouble small.", c: "Find out which old code this change touches, and which principle keeps that small." },
    press: { e: "The list of repairs comes at the end. Press one to try it, and again to take it back.", c: "The list of principles comes at the end. Press one to try it, and again to undo it." },
    watch: ({ day }) => day === "L" ? { e: "Order C. It has nothing to do with the desk. Does it get delivered?", c: "Order C. It has nothing to do with <code>Desk</code>. Does it get delivered?" }
      : { e: "Which boxes get a dashed edge, and whether they had anything to do with what's new.", c: "Which boxes get a dashed edge, and whether they had anything to do with the change." },
    // the repair isn't named before it has been found: the list below the picture still asks for it
    got: ({ day, fix }) => fix[day] === day ? {
      S: T("With one job each, a change stays with one person. The others go on working as if nothing had happened.", "With one job per class, a change to the text stays in one class: single responsibility, <b>one reason to change</b>. The others have no new line, so there's nothing to test again."),
      D: T("The counter only has a socket, so it takes any oven with a plug. A new oven no longer means opening the counter.", "<code>Shop</code> takes any object with <code>send()</code> and gets it from outside: dependency inversion. The mail service can change, and a test can hand in a fake."),
      O: T("A new offer is one more card in the box. Nobody writes on the old cards or opens the till, so there's nothing old to check again.", "A new discount is one more class in the list. <code>Checkout</code> and the old classes aren't edited: open for extension, closed for modification."),
      I: T("With a short list for each kind of work, people sign only for what they really do. A new duty doesn't reach anybody else.", "With small interfaces, a class has only the methods it really needs. A new ability gets its own interface, and the old classes stay as they are: interface segregation."),
      L: T("A list is a promise: everyone on it can do the job. Keep it true, and whoever hands out the work never has to ask first.", "A subclass must keep the promises of its parent: Liskov substitution. <code>Desk</code> can't deliver, so it isn't a <code>Driver</code>, and <code>send_out</code> can trust all of them."),
    }[day] : day === "L" ? T("Nobody changed an old part, and still the evening went wrong. A new thing can spoil old work just by being put where it doesn't fit.", "No old class was edited, and still old code stopped half way. A new class can break code that never changed, just by being used where it doesn't fit.")
      : T("The change was small, but it upset work that had nothing to do with it. How the work is shared out decides what a change costs.", "The change was small, but it reached old code that could have stayed as it was. How the work is split into classes decides what a change costs."),
    quiz: { q: T("One change is a single word on a sheet that five people work from. The other is a big new machine that nobody uses yet. Which can upset more old work?", "One change edits a word in a class that five others use. The other adds a class of 80 lines that nothing uses yet. Which can break more old code?"),
      opts: [T("The big new machine", "The class with 80 new lines"), "Both the same", T("The single word", "The one edited word")], a: 2,
      why: T("What counts is how much depends on the thing you change, not how big the change is. Five people work from that sheet. Nobody works with the new machine yet.", "What counts is how much depends on the thing you change, not how long the change is. Five classes use the edited one. Nothing old calls the new one yet.") },
    start: { day: "S", fix: { ...NONE, S: "S" }, show: true },
    inputs: [{ k: "day", n: { e: "What's new today?", c: "The change" }, t: "pick", opts: [["S", T("New bills", "Invoice text")], ["D", T("New oven", "Mail service")], ["O", T("New offer", "Discount")], ["I", T("New duty", "Driver class")], ["L", T("Pick-up desk", "Desk class")]] }],
    turn: { inp: { day: "D", fix: { ...NONE, D: "D" }, show: true }, e: "Another day: a new oven arrives. What does it upset, and which repair keeps the trouble small?", c: "Another change: a new mail service. What does it drag along, and which principle helps?" },
    tries: [
      { n: { e: "The wrong repair", c: "The wrong principle" }, inp: { day: "D", fix: { ...NONE, D: "S" } } },
      { n: { e: "A repair that works", c: "A design that's fixed" }, inp: { day: "O", fix: { ...NONE, O: "O" } } },
    ],
    random(r) { const n = k => Math.floor(r() * k); return { day: DAYS[n(5)], show: r() < .3, fix: Object.fromEntries(DAYS.map(d => [d, r() < .45 ? d : r() < .5 ? "" : DAYS[n(5)]])) }; },
    hint: { e: "At the last step, press a repair. Press it again to take it back. Repairs of the other days are kept.", c: "At the last step, press a principle to change the design and its code. Press it again to undo it." },
    code: i => design(i).code,
    run(inp, add) {
      const C = CASES[inp.day], two = both(inp); let d = two ? C.bad : design(inp), f = two ? "" : inp.fix[inp.day], ok = f === inp.day, n = count(d); const s = { p: 0, out: [], crash: false, before: two }, all = solved(inp.fix) === 5, wrong = f && !ok;
      const F = f && FIX[f], no = wrong && (NEAR[inp.day + f] || T(`That repair helps when ${F.when.e}, and that isn't the trouble here.`, `<b>${F.name}</b> helps when ${F.when.c}, and that isn't the trouble here.`));
      add(null, s, wrong ? `Nothing changed. ${no.e}` : d.now.e, wrong ? `The code stays as it was. ${no.c}` : d.now.c);
      s.p = 1; add(null, s, C.news.e, C.news.c + (two ? " The picture shows the old design first. The code shown here is the repaired one, which comes after it." : " The code already shows the change: look for <code># changed</code> and <code># new</code>."));
      const how = () => {
      s.p = 2; const nums = ["None", "1", n.open === 3 ? "3" : "2"];
      add(null, s, d.hit.e, d.hit.c, { q: { e: `How many <b>old</b> people or things have to change for this? (Not counting ${d.parts.some(p => p.k === "main") ? "the morning plan" : "new ones"}.)`, c: `How many old classes have to be edited for this?${d.parts.some(p => p.k === "main") ? " (<code>main()</code> doesn't count.)" : ""}` }, opts: nums, a: nums.indexOf(n.open ? String(n.open) : "None"), why: { e: n.open === 3 ? "The contract itself, and everybody who had signed it already." : n.open ? "Look for who holds the thing that is new. That's where the change has to go." : "The new thing comes as an extra part, next to the old ones.", c: n.open === 3 ? "Worker itself, and the two classes that inherit from it." : n.open ? "Look for the class that holds the line in question." : "The new behaviour is in a class of its own. No old class is opened." } });
      s.p = 3; add(null, s, d.risk.e, d.risk.c, ok || inp.day === "L" ? null : C.q);
      s.p = 4; s.out = C.out(ok); s.crash = !ok && inp.day === "L";
      add(s.before ? null : lines(d), s, s.crash ? "Sam delivers A. The desk refuses B, and the work stops there: C, which had nothing to do with the desk, never leaves." : `The evening goes well${n.jobs > 1 ? `. But one small change disturbed ${n.jobs} old jobs` : ""}. ${{ S: "The new bill says: to pay, 21.", D: "The pizza comes out of the new oven.", O: "A pizza for 40 costs 32 on a Monday.", I: "The first pizza is delivered.", L: "A and C are delivered, B is picked up." }[inp.day]}`,
        s.crash ? "<code>NotImplementedError</code> for order B, and nobody catches it. The loop ends and C is never sent, although <code>send_out</code> has no mistake in it." : `The program works and prints <code>${s.out[s.out.length - 1]}</code>. ${ok ? "And no more was touched than the change really needs." : "The trouble isn't the result. It's the price of getting there."}`, inp.day === "L" && !ok ? C.q : null);
      };
      how();
      if (two) {
        const was = n.jobs, K = ["S", "D", "O", "I", "L"].filter(k => k !== inp.day), A = [K[1], K[3]]; A.splice(inp.day === "S" ? 1 : 2, 0, inp.day);
        d = C.good; f = inp.day; ok = true; n = count(d); s.before = false; s.p = 1; s.out = []; s.crash = false;
        add(null, s, `Now the same day once more, but repaired. The repair: "${FIX[f].v.e}". ${d.now.e}`, `Now the same change with a better design. The principle: <b>${FIX[f].name}</b>. ${d.now.c}`, { q: { e: "Which repair would have helped on this day?", c: "Which principle would have helped here?" }, opts: A.map(k => ({ e: FIX[k].v.e, c: FIX[k].name })), a: A.indexOf(inp.day), why: { e: `It helps when ${FIX[f].when.e}. That was the trouble here.`, c: `It helps when ${FIX[f].when.c}. That was the trouble here.` } });
        how(); s.p = 5;
        add(null, s, `${inp.day === "L" ? "Before the repair, order C never left. Now every order gets where it should." : `Before the repair, this small change disturbed ${was} old jobs. Now it's ${n.jobs ? `only ${n.jobs}, the one that is really about it` : "none at all"}.`} So ask it of every plan: if this changes, who else has to change?`, `${C.sum}. ${inp.day === "L" ? "Before, order C was never sent. Now every order is." : `Old methods to test again: ${was} before, ${n.jobs} now.`} The question behind all five principles: if this changes, what else do I have to open?`);
        return { open: n.open, plan: n.plan, fresh: n.fresh, jobs: n.jobs, out: s.out };
      }
      s.p = 5; add(null, s, ok ? `${d.hit.e} ${all ? "All five days are repaired: well done." : ""}` : wrong ? `${no.e} Try another repair.` : "Which repair would have helped on this day? Press one in the list.",
        ok ? `<b>${FIX[f].name}</b>. ${C.sum}. ${all ? "All five designs are fixed." : ""}` : wrong ? `${no.c} Try another principle.` : "Which principle does this design break? Press one in the list.",
        ok ? { q: { e: "It worked. Should everything be done like this from the first day on?", c: "It worked. Should every class be built like this from the start?" }, opts: [T("Yes, always, to be safe", "Yes, always: it's a law"), T("No, it was only luck", "No, it only helps in big companies"), T("Only where changes really come", "Only where changes are likely")], a: 2, why: { e: FIXED.e + " It's worth it where something changes often.", c: FIXED.c + " An interface for a class that will only ever have one version is noise. These are guidelines, not laws." } } : null);
      return { open: n.open, plan: n.plan, fresh: n.fresh, jobs: n.jobs, out: s.out };
    },
    draw(s, { inp, code }) {
      const d = s.before ? CASES[inp.day].bad : design(inp), fix = s.before ? { ...inp.fix, [inp.day]: "" } : inp.fix, v = x => code ? x.c : x.e, n = count(d), nodes = [], edges = [], hit = s.p >= 2, L = inp.day === "L";
      for (const p of d.parts) {
        const fresh = p.m === "new"; if (fresh && s.p < 1) continue;
        const edit = hit && p.m === "changed";
        const E = !code && p.e, look = fresh ? "ok" : edit ? "on" : "";
        nodes.push(E ? { k: p.k, x: E.x || p.x, y: E.y, pic: E.pic, pw: E.pw, lab: E.lab, v: p.n.e, cls: look } : { k: p.k, x: p.x, y: p.y, box: true, bw: p.w, v: v(p.n), cls: look });
        const J = p.jobs.filter(j => j[2] !== "new" || hit), row = p.w > 200;
        p.jobs.forEach((j, i) => {
          if (!J.includes(j)) return;
          const per = p.jobs.length === 2 ? 2 : 3, w = row && p.jobs.length > 1 ? p.w / per : p.w, x = row && p.jobs.length > 1 ? i < per ? p.x - p.w / 2 + w * (i + .5) : p.x : p.x, y = (E && E.j ? E.j : p.y + 34) + 34 * (row && p.jobs.length > 1 ? Math.floor(i / per) : i);
          let t = v({ e: j[0], c: j[1] }), cls = fresh ? "" : edit && s.p >= 3 && !p.abs ? j[2] === "new" ? "ok" : "wait" : j[2] === "new" ? "ok" : "";
          if (L && s.p >= 4) { const bad = s.crash && p.k !== "d1"; t = p.k === "desk" ? s.crash ? "B: refused" : "B: picked up" : p.k === "d1" ? "A: delivered" : s.crash ? "C: never sent" : "C: delivered"; cls = bad ? "bad" : "ok"; }
          nodes.push({ k: p.k + i, x, y, box: true, bw: w, v: t, cls });
        });
      }
      const has = k => nodes.some(x => x.k === k), low = k => { const p = d.parts.find(x => x.k === k), q = p.jobs.length; return q === 1 ? k + "0" : k; };
      for (const [a, b, t] of d.edges) if (has(a) && has(b)) { const p = d.parts.find(x => x.k === a), up = p.y > d.parts.find(x => x.k === b).y; edges.push({ k: a + b, a: up ? a : inp.day === "D" && a === "shop" ? "shop0" : low(a), b: code && a === "main" && b === "desk" ? "desk0" : b, v: t && v(t) || undefined, dir: true, cls: s.p >= 2 && t && t.e === "built in" ? "on" : "" }); }
      const f = fix[inp.day];
      return [
        { t: "graph", h: code ? d.h : d.eh, mw: 480, cap: s.p < 2 ? (code ? "The classes and their methods" : "Who does what") : [n.open || n.plan ? code ? "Filled: edited" : "Filled: changed" : "", n.jobs && s.p >= 3 ? code ? "Dashed: test again" : "Dashed: disturbed" : "", L && s.p >= 4 ? "Tick: new or done" : n.fresh || inp.day === "O" ? "Tick: new" : ""].filter(Boolean).join(". "), alt: "The parts of the design and what the change does to them", nodes, edges },
        { t: "vars", more: true, items: [[code ? "old classes edited" : "Old parts changed", s.p < 2 ? "?" : n.open, s.p === 2 ? "on" : ""], [code ? "to test again" : "Jobs disturbed", s.p < 3 ? "?" : n.jobs, s.p === 3 ? "on" : ""]] },
        { t: "lines", k: "fix", more: s.p < 5 && !(f && f !== inp.day), can: code ? "Press a principle to try it" : "Press a repair to try it", prose: true, cap: `${code ? "Which principle?" : "Which repair?"} (${solved(fix)} of 5 ${code ? "designs" : "days"} solved)`, items: ROWS.map(k => ({ k, v: v(FIX[k].v), sub: (code ? k : "") + (f !== k ? "" : (code ? ": " : "") + (k === inp.day ? "helps" : "no help")) || undefined, tap: k, lbl: `${f === k ? "Take back" : "Try"}: ${v(FIX[k].v)}`, cls: f !== k ? "" : k === inp.day ? "ok" : "bad" })) },
      ];
    },
    tap(k, s, inp) { inp.fix[inp.day] = inp.fix[inp.day] === k ? "" : k; inp.show = false; return { inp }; },
    // no buttons, but with acts every new day and every repair is told from its first step
    acts: () => [], act() {},
    goals: [
      { n: { e: "One new thing changes no old person or thing, and still ruins the evening. Repair that day", c: "One new class breaks old code that nobody edited. Fix that design" }, hint: { e: "Look at the day with the pick-up desk. Was it right to put the desk on that list?", c: "Look at the change with Desk. Was it right to make it a subclass of Driver?" }, how: { e: "It takes the desk off the drivers' list, because a desk can't deliver. Now everyone on the list keeps its promise, and order C leaves as planned.", c: "It applies Liskov substitution: Desk can't deliver, so it isn't a Driver. send_out() can trust every Driver again, and order C is sent." },
        ok: x => x.end && x.inp.day === "L" && x.inp.fix.L === "L", by: { inp: { day: "L", fix: { ...NONE, L: "L" } } } },
      { n: { e: "One change makes people promise things they never do. Repair that day", c: "One change forces classes to write empty methods. Fix that design" }, hint: { e: "Look at the day with the new duty. Who signs for driving, and who really drives?", c: "Look at the change with Driver. Which classes get a drive() that only says pass?" }, how: { e: "It gives each kind of work a short list of its own. The cook signs only for cooking, so the new duty reaches nobody but the driver.", c: "It applies interface segregation: CanCook, CanServe and CanDrive. Each class takes only what it can do, so no empty method is left." },
        ok: x => x.end && x.inp.day === "I" && x.inp.fix.I === "I", by: { inp: { day: "I", fix: { ...NONE, I: "I" } } } },
      { n: { e: "Find the right repair for all five days", c: "Fix all five designs" }, hint: { e: "Look for the cause each day: many jobs, a fixed wire, one sheet, one contract, or a promise that isn't true?", c: "Look for the cause: many jobs, a built-in helper, an if chain, a big interface, or a broken promise?" }, how: { e: "It uses each repair once: one job each for the bills, a plug for the oven, cards for the offers, short lists for the duty, and an honest list for the desk.", c: "It uses each principle once: S for the invoice, D for the mail service, O for the discount, I for the worker and L for the desk." },
        ok: x => x.end && solved(x.inp.fix) === 5, by: { inp: { day: "O", fix: { S: "S", D: "D", O: "O", I: "I", L: "L" } } } },
    ],
    think: ["Take one change that is likely to come and ask: <b>which old code would I have to open?</b> If the answer is more than one place, or a class with other jobs, look for a split.", "Learn the smells: a class that does everything, an <code>if</code> chain that grows, \"not supported\" in a subclass, empty methods, <code>self.db = PostgresDB()</code>.", "Don't build for changes that nobody expects. Write it, and split when the second kind really comes."],
    life: ["A wall socket: the lamp and the power station know nothing about each other, only the shape of the plug.", "Games with extra card packs: new cards join the old ones, and the old cards stay as they were printed.", "A driving licence has separate classes for cars, motorbikes and lorries. Nobody has to pass the lorry test to drive a car."],
    map: [["One job for each person", "<b>S</b>ingle responsibility: one reason to change"], ["A new card, and the old ones stay", "<b>O</b>pen/closed: add a class, don't edit the chain"], ["On the drivers' list only if it drives", "<b>L</b>iskov substitution: a subclass works wherever its parent does"], ["Short lists of duties", "<b>I</b>nterface segregation: small interfaces"], ["A socket instead of a fixed wire", "<b>D</b>ependency inversion: get the object from outside"], ["The morning plan", "<code>main()</code>, the one place that puts the parts together"]],
    limit: "Real changes often touch several principles at once, and the counts here are only a rough sign of the work. Two people with one job each also have to talk to each other, and so do classes: a split has a price.",
    pre: `import re
from abc import ABC, abstractmethod
out = []
def print(x): out.append(x)
def look(src):   # reads the shown code: which old parts were edited, and what else is in them
    top, edited, new, jobs = "", [], [], {}
    for l in src.split("\\n"):
        m = re.match(r"(?:class|def) (\\w+)", l)
        if m: top = m[1]; jobs[top] = 0
        if "# changed" in l and top not in edited: edited.append(top)
        if "# new" in l: new.append(top)
        d, b = re.match(r" +def (\\w+)", l), re.search(r'kind == "', l)
        jobs[top] = jobs.get(top, 0) + bool(d and d[1][0] != "_" and "): ..." not in l and "# changed" not in l or b and "# changed" not in l)
    old = [k for k in edited if k != "main"]
    return {"open": len(old), "plan": "main" in edited, "fresh": len(new), "jobs": sum(jobs[k] for k in old)}
def evening(main):
    try: main()
    except NotImplementedError as e: out.append(type(e).__name__)`,
    py: i => `evening(main)\nRESULT = {**look(${JSON.stringify(design(i).code)}), "out": out}`,
  });
})();
}
// ==== lld.uml ====
{
// Class diagram: the line between House and each other class decides who is still there after the house is gone.
(() => {
  const KINDS = ["room", "person", "painter"], NEXT = { owns: "has", has: "uses", uses: "owns" }, TRUE = { room: "owns", person: "has", painter: "uses" };
  const X = { room: 62, person: 180, painter: 298 }, PIC = { room: "door", person: "people", painter: "brush" }, WHO = { "kitchen, bath": "door", Mia: "woman", Omar: "man", Lee: "worker" }, BOX = { room: ["Rooms", "Room"], person: ["People", "Person"], painter: ["Painter", "Painter"] }, FIELD = { room: "rooms", person: "people", painter: "painter" };
  const LINE = { owns: { e: "belongs to it", c: "composition", g: "◆" }, has: { e: "stays in it", c: "aggregation", g: "◇" }, uses: { e: "only visits", c: "dependency", g: "" } };
  const says = (k, t) => k === "painter" ? LINE[t].e : { owns: "belong to it", has: "stay in it", uses: "only visit" }[t];
  const names = (k, n) => k === "room" ? ["kitchen", "bath"] : k === "person" ? ["Mia", "Omar"].slice(0, n) : ["Lee"];
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], cap = w => w[0].toUpperCase() + w.slice(1);
  const each = (k, n) => k === "room" ? ["the rooms"] : names(k, n), the = (k, n) => and(each(k, n)), code1 = x => `<code>${x}</code>`;
  // the Python that belongs to this diagram, and on which line each part of it stands
  function build(inp) {
    const out = [], at = {}, put = (t, tag) => { out.push(t); if (tag) (at[tag] = at[tag] || []).push(out.length); }, is = t => KINDS.filter(k => inp[k] === t);
    const make = k => k === "painter" ? 'Painter("Lee")' : "[" + names(k, inp.n).map(x => `${BOX[k][1]}("${x}")`).join(", ") + "]";
    put("class House:"); put(`    def __init__(${["self", ...is("has").map(k => FIELD[k])].join(", ")}):`);
    for (const k of KINDS) if (inp[k] !== "uses") put(`        self.${FIELD[k]} = ${inp[k] === "owns" ? make(k) : FIELD[k]}`, "init");
    if (is("uses").length === 3) put("        pass", "init");
    for (const k of is("uses")) { const f = FIELD[k]; put(`    def ${{ room: "borrow", person: "invite", painter: "paint" }[k]}(self, ${f}):`); put(k === "painter" ? "        painter.work(self)" : `        for x in ${f}: x.visit(self)`, "use"); }
    put(""); put("def one_life():");
    for (const k of KINDS) if (inp[k] !== "owns") put(`    ${FIELD[k]} = ${make(k)}`, "before");
    put(`    house = House(${is("has").map(k => FIELD[k]).join(", ")})`, "new");
    for (const k of is("uses")) put(`    house.${{ room: "borrow", person: "invite", painter: "paint" }[k]}(${FIELD[k]})`, "call");
    put("    kept = list(vars(house))", "kept"); put("    del house", "del"); put("    return kept, still_there()", "end");
    return { src: out.join("\n"), at };
  }
  const VERDICT = {
    room: {
      owns: ["That fits. A kitchen is a piece of this house: it's built with it, and it can't move out.", "Fits. <code>House</code> creates its rooms itself, so nobody else holds them, and they go with it: composition."],
      has: ["Odd. The kitchen was there before the house, and it's still standing around without one. A kitchen <b>belongs to</b> its house.", "Odd. The rooms were passed in, so they outlive the house. A <code>Room</code> without its <code>House</code> makes no sense: that calls for composition."],
      uses: ["Odd. The rooms only dropped by, so the house stood there with no rooms of its own. They should <b>belong to</b> it.", "Odd. The rooms were only a parameter, so no field held them: a house without rooms. That calls for composition."],
    },
    person: {
      owns: ["Wrong. In your drawing the people came with the house and ended with it. Real people were there before, and they <b>move out</b>.", "Wrong. <code>House</code> created its people, so they ended with it. A <code>Person</code> exists without a house: that calls for aggregation."],
      has: ["That fits. The house had its people on the list, but it never owned them. They find another home.", "Fits. The people were passed in and only stored, so the caller still holds them: aggregation."],
      uses: ["Odd. They came for a moment and left, so nobody ever lived here. The house should <b>keep them on its list</b>.", "Odd. A parameter is forgotten when the method ends, so the house had no people. To remember them, store them: aggregation."],
    },
    painter: {
      owns: ["Wrong. Every new house would bring its own painter, who would be gone with it. Lee just <b>does a job</b> and goes on to the next house.", "Wrong. Every <code>House</code> would create its own painter. One job needs only a parameter: dependency."],
      has: ["It works, but it's too much. Lee painted for one day, and the house kept Lee on its list for good. A <b>visit</b> is enough.", "Nothing is lost, but the field <code>painter</code> ties two classes together for good. One job needs only a parameter: dependency."],
      uses: ["That fits. Lee did the job and left. The house needs no painter to be a house.", "Fits. <code>paint()</code> gets a painter, uses them and stores nothing: dependency, the loosest line."],
    },
  };
  PLAY({
    id: "lld.uml",
    name: { e: "The house is knocked down. What's left?", c: "Owns, has or uses: a class diagram" },
    aim: { e: "Tell three kinds of line apart by asking what is left when the house is gone.", c: "Tell composition, aggregation and dependency apart by who survives del house." },
    link: { e: "Boxes are classes, lines say how they belong together. \"Belongs to it\" is composition ◆, \"stays in it\" is aggregation ◇, and \"only visits\" is a dashed arrow.", c: "◆ parts are created in __init__. ◇ parts are passed in and stored. A dashed arrow means only a parameter. So the line tells you who survives del house." },
    story: { e: "Your drawing says how a house is tied to its rooms, its people and a painter.", c: "Each line is a promise about lifetime: which objects are still there after <code>del house</code>?" },
    task: { e: "Find out who is still there after the house is gone, and which line says so.", c: "Find out which objects survive del house, and which line says so." },
    press: { e: "Press the rooms, the people or the painter: each press gives them the next kind of line.", c: "Press Room, Person or Painter: each press gives it the next kind of line." },
    watch: { e: "When each card under the drawing appears, and which ones say \"gone\" at the end.", c: "When each object first appears, and which ones are left after <code>del house</code>." },
    got: { e: "The kind of line decides what's left. What belongs to the house comes with it and goes with it. Someone who stays in it is only on its list, and a visitor isn't even that: both live on.", c: "The line decides who outlives <code>del house</code>. ◆ parts are created in <code>__init__</code> and die with the house. ◇ parts are passed in and stored, a dependency is never stored: both live on." },
    quiz: { q: { e: "Somebody deletes a meeting in a calendar app, and its guests vanish from the address book too. Which line did the makers draw?", c: "Deleting a <code>Meeting</code> also deletes its guests from the address book. Which relationship was built between them?" },
      opts: [{ e: "They belong to the meeting", c: "Composition" }, { e: "They are only on its list", c: "Aggregation" }, { e: "They only visit for a moment", c: "Dependency" }], a: 0,
      why: { e: "Gone together: that's what \"belongs to it\" means. Guests exist without a meeting, so they should only be on its list.", c: "Parts that die with the whole: that's composition. Guests exist without the meeting, so aggregation is right: stored, but not owned." } },
    start: { room: "owns", person: "has", painter: "uses", n: 2 },
    inputs: [{ k: "n", n: { e: "People in the house", c: "Number of Person objects" }, t: "range", min: 0, max: 2 }],
    turn: { inp: { room: "owns", person: "owns", painter: "uses", n: 2 }, e: "The same house, but now the people are drawn as a part of it, like the rooms. Who is left at the end?", c: "Now Person has a filled diamond too. Who survives del house, and is that right?" },
    tries: [
      { n: { e: "Everything belongs to it", c: "Only composition" }, inp: { room: "owns", person: "owns", painter: "owns", n: 2 } },
      { n: { e: "Everything only visits", c: "Only dependencies" }, inp: { room: "uses", person: "uses", painter: "uses", n: 2 } },
    ],
    random(r) { const t = () => ["owns", "has", "uses"][Math.floor(r() * 3)]; return { room: t(), person: t(), painter: t(), n: Math.floor(r() * 3) }; },
    hint: { e: "Press the rooms, the people or the painter. Each press gives the next kind of line: belongs to it, stays in it, only visits.", c: "Press a class to go through composition ◆, aggregation ◇ and dependency (dashed arrow)." },
    code: inp => build(inp).src,
    run(inp, add) {
      const at = build(inp).at, is = t => KINDS.filter(k => inp[k] === t && names(k, inp.n).length), who = L => and(L.flatMap(k => each(k, inp.n))), many = L => L.length > 1 || (L[0] && names(L[0], inp.n).length > 1);
      const own = is("owns"), has = is("has"), use = is("uses"), none0 = !inp.n && inp.person !== "owns", s = { home: null, at: {}, look: {}, now: [] };
      for (const k of KINDS) s.at[k] = inp[k] === "owns" ? "none" : "out";
      const out = [...has, ...use];
      add(at.before || null, s, `The house isn't built yet. ${out.length ? `${cap(who(out)).replace("Lee", "Lee the painter")} ${many(out) ? "are" : "is"} already there, because your drawing doesn't make ${many(out) ? "them" : out[0] === "painter" || out[0] === "person" ? "them" : "it"} part of the house.` : none0 ? "Nobody is waiting to move in, and nobody will drop by." : "And nothing else is there either: in your drawing, everything comes with the house."}`,
        out.length ? `Every class without a filled diamond exists on its own, so ${code1("one_life()")} creates those objects first.` : none0 ? `Only the list ${code1("people")} is made first, and it's empty. ${code1("House")} creates the rest.` : `With only filled diamonds there is nothing to create beforehand. ${code1("House")} makes it all.`);
      s.home = true; for (const k of KINDS) { if (inp[k] !== "uses") s.at[k] = "in"; } s.now = [...own, ...has];
      add([...at.new, ...at.init], s, `The house is built. ${own.length ? `${cap(who(own))} ${many(own) ? "come" : "comes"} into being with it. ` : ""}${has.length ? `${cap(who(has))} ${many(has) ? "were" : "was"} there before and only ${many(has) ? "move" : "moves"} in.` : own.length ? "Nothing else holds on to them." : "It's empty: nothing belongs to it, and nobody stays."}`,
        `${own.length ? `◆ The objects are created <b>inside</b> ${code1("__init__")}, so only the house holds them. ` : ""}${has.length ? `◇ The objects are <b>passed in</b>, so the caller holds them too.` : own.length ? "" : inp.person === "uses" ? `${code1("__init__")} stores nothing.` : `${code1("__init__")} stores only an empty list, ${code1("people")}.`}`);
      if (use.length) {
        for (const k of use) s.at[k] = "in"; s.now = use; const p = use.length === 1 && use[0] === "painter";
        add(at.call.flatMap((l, i) => [l, at.use[i]]), s, p ? "Lee comes to paint the walls. The house needs a painter only for this one job." : `${cap(who(use))} ${many(use) ? "come" : "comes"} by. The house needs them only for this moment.`, `${p ? code1("house.paint(painter)") : "The method"} gets ${many(use) ? "the objects" : "the object"} as a parameter. Nothing is written to ${code1("self")}.`);
        for (const k of use) s.at[k] = "out"; s.now = [];
        add(at.kept, s, `${cap(who(use))} ${many(use) ? "leave" : "leaves"} again. ${[...own, ...has].length ? `On the house's own list: ${who([...own, ...has])}.` : "The house has nothing on its own list."}`, `When a method ends, its parameters are gone. ${code1("vars(house)")} shows the fields it kept: ${code1("[" + KINDS.filter(k => inp[k] !== "uses").map(k => `"${FIELD[k]}"`).join(", ") + "]")}.`,
          { q: { e: `${p ? "The painting is done" : "The visit is over"}. Will the house still know ${who(use)}?`, c: `The method has ended. Which field of house holds the ${p ? "painter" : "visitors"}?` }, opts: [{ e: "Yes, anyone who came in stays on the list", c: "A new field, made by the call" }, { e: "Only if they come twice", c: "The field with the same name" }, { e: "No, a visit leaves no trace", c: "None of them" }], a: 2, why: { e: "This line only means: needed for a moment. To be remembered, something has to stay in the house or belong to it.", c: "Being a parameter isn't being stored. The house only keeps what one of its fields holds: that would be aggregation." } });
      } else { s.now = []; add(at.kept, s, `On the house's own list: ${who([...own, ...has])}. From the list alone you can't tell what belongs to it and what only stays in it.`, `${code1("vars(house)")} lists the fields: ${code1("[" + KINDS.filter(k => inp[k] !== "uses").map(k => `"${FIELD[k]}"`).join(", ") + "]")}. From inside, ◆ and ◇ look the same: both are stored references.`); }
      s.home = false; for (const k of KINDS) s.at[k] = inp[k] === "owns" ? "gone" : "out";
      const f = inp.n ? "person" : "room", W = f === "person" ? the(f, inp.n) : "the kitchen", lost = inp[f] === "owns";
      add(at.del, s, `${own.length ? `The house is gone, and ${who(own)} with it: ${many(own) ? "they were" : (own[0] === "painter" ? "Lee" : names(own[0], inp.n)[0]) + " was"} drawn as a piece of the house.` : "The house is gone, and nothing else with it."} ${out.length ? `${cap(who(out))} ${many(out) ? "are" : "is"} still there.` : "Nothing is left."}`,
        `${own.length ? `Python removes an object when nobody holds it any more. Only the house held its ◆ parts.` : `No object was held by the house alone, so ${code1("del house")} removes only the house.`} ${out.length ? "The caller's variables still hold the rest." : ""}`,
        { q: { e: `The house is knocked down. Going by <b>your drawing</b>, what happens to ${W}?`, c: `<code>del house</code> removes the last reference to the house. Do its ${BOX[f][1]} objects survive?` }, opts: [{ e: "Still there, without a house", c: "Yes, another variable holds them" }, { e: "Gone together with the house", c: "No, only the house held them" }], a: lost ? 1 : 0,
          why: lost ? { e: `"Belongs to it" means: made with the house, gone with the house.${f === "person" ? " Is that true for people?" : ""}`, c: "They were created in __init__ and stored nowhere else. A filled diamond says exactly this: the parts die with the whole." } : { e: f === "person" ? "They were there before the house, so they don't need it to exist." : "It was there before the house, so it doesn't need the house to exist.", c: "They came from outside, and that variable still points at them." } });
      for (const k of KINDS) {
        const ok = inp[k] === TRUE[k], none = k === "person" && !inp.n; s.look[k] = ok ? "ok" : "bad"; s.now = [k]; const t = VERDICT[k][inp[k]];
        add(at.end && k === "painter" ? at.end : null, s, none ? ok ? "Nobody lived here, and the house was still a house. This line allows any number of people, even none." : `Nobody lived here, so nothing went wrong this time. But put someone in: people should <b>stay in</b> a house, not ${inp[k] === "owns" ? "belong to" : "only visit"} it.` : (k === "room" ? "Now compare the drawing with real life. " : "") + t[0],
          none ? ok ? `Fits. The end of the line says ${code1("0..*")}: any number, also none.` : `With no ${code1("Person")} objects the mistake doesn't show. It should still be aggregation.` : t[1],
          k === "person" && !ok && !none ? { q: { e: `So ${inp[k] === "owns" ? "they are gone" : "nobody ever lived here"}. Which kind of line would be true for people?`, c: "Which line should join House and Person?" }, opts: [{ e: "They only visit", c: "Dependency, dashed arrow" }, { e: "They stay in it, but could live elsewhere", c: "Aggregation, hollow diamond" }, { e: "They belong to it, like a wall", c: "Composition, filled diamond" }], a: 1, why: { e: "The house knows who lives there, and still they can leave. That takes both: on the list, and not owned.", c: "House stores its people, but doesn't create or own them. Stored and independent: that's aggregation." } } : null);
      }
      const bad = KINDS.filter(k => inp[k] !== TRUE[k]); s.now = [];
      add(null, s, bad.length ? `${bad.length === 1 ? "One line doesn't" : `${cap(["", "", "two", "three"][bad.length])} lines don't`} fit real life: ${and(bad.map(k => BOX[k][0]))}. ${bad.length === 1 ? "Another kind of line would be true there" : "Other kinds of line would be true there"}.` : `All three lines are true to life: the rooms belong to the house, people stay in it, and Lee only visits. A good drawing also says how many: no people is fine, no rooms isn't.`,
        bad.length ? `Still wrong: ${and(bad.map(k => code1(BOX[k][1])))}. Another relationship would be right there, and the Python would change with it.` : `The diagram is right: composition, aggregation, dependency. ${code1("1..*")} means at least one room, ${code1("0..*")} means any number of people.`,
        bad.length ? null : { q: { e: "Can a house have no people? And no rooms?", c: "The line to Room says 1..*, the line to Person says 0..*. Which house is not allowed?" }, opts: [{ e: "Both are fine", c: "One with ten rooms and nobody in it" }, { e: "No people is fine, no rooms isn't", c: "One with two people and no room" }, { e: "It needs at least one of each", c: "One with one room and ten people" }], a: 1, why: { e: "An empty house is still a house. So a good drawing also says how many there must be.", c: "The first number is the fewest, and * means no upper limit. So 1..* asks for at least one room, and 0..* allows an empty house." } });
      return [KINDS.filter(k => inp[k] !== "uses").map(k => FIELD[k]), KINDS.filter(k => inp[k] !== "owns").flatMap(k => names(k, inp.n)).sort()];
    },
    draw(s, { inp, code }) {
      const over = s.home === false, col = (n, W, empty, cls) => ({ n, empty, cls, items: KINDS.filter(k => W.includes(s.at[k])).flatMap(k => (k === "room" ? ["kitchen, bath"] : names(k, inp.n)).map(x => { const gone = s.at[k] === "gone"; return { v: x, k: x, pic: code ? undefined : WHO[x], sub: !over ? code ? BOX[k][1] : k === "painter" ? "the painter" : undefined : gone ? code ? "removed" : "gone" : code ? "held by caller" : "still there", cls: gone ? s.look[k] === "bad" ? "bad" : "dim" : s.now.includes(k) ? "on" : "" }; })) });
      return [
        !code ? { t: "graph", h: 184, mw: 440, alt: "A house at the top, joined to rooms, people and a painter", can: "Press one to change its line",
          nodes: [{ k: "house", x: 180, y: 28, v: "House", pic: "house", lab: "right", cls: s.home ? "seen" : "dim" }, ...KINDS.map(k => ({ k, x: X[k], y: 122, v: BOX[k][0], pic: PIC[k], tap: k, sub: says(k, inp[k]), lbl: `${BOX[k][0]}: ${says(k, inp[k])}. Press for the next kind of line`, cls: s.look[k] || (s.now.includes(k) ? "on" : "") }))],
          edges: KINDS.map(k => ({ a: "house", b: k, k: "l" + k, dir: inp[k] === "uses", cls: inp[k] === "uses" ? "wait" : "" })) } :
        { t: "graph", h: 158, mw: 480, cap: "Class diagram", can: "Press a class to change its line", alt: "House at the top, joined to rooms, people and a painter",
          nodes: [{ k: "house", x: 180, y: 20, v: "House", box: true, bw: 340, cls: s.home ? "seen" : "dim" },
            ...KINDS.flatMap(k => [{ k: "d" + k, x: X[k], y: 45, v: LINE[inp[k]].g, r: .1 }, { k: "s" + k, x: X[k], y: inp[k] === "uses" ? 38 : 51, v: "", r: .1 }]),
            ...KINDS.map(k => ({ k, x: X[k], y: 114, v: BOX[k][1], box: true, bw: 88, tap: k, sub: LINE[inp[k]].c, lbl: `${BOX[k][1]}: ${LINE[inp[k]].c}. Press for the next kind of line`, cls: s.look[k] || (s.now.includes(k) ? "on" : "") }))],
          edges: KINDS.map(k => ({ a: "s" + k, b: k, k: "l" + k, dir: inp[k] === "uses", cls: inp[k] === "uses" ? "wait" : "", v: inp[k] === "uses" || k === "painter" ? undefined : k === "room" ? "1..*" : "0..*" })) },
        { t: "buckets", cap: code ? "The objects, and who holds them" : "Where they are", cols: [
          col(code ? "Held by house" : "At the house", ["in"], over ? "no house" : s.home ? "empty" : "not built yet", s.home ? "on" : ""),
          col(code ? "Not held by house" : over ? "Without the house" : "Not at the house", ["out", "gone"], code ? "no objects" : "nobody")] },
      ];
    },
    tap(k, s, inp) { inp[k] = NEXT[inp[k]]; return { inp }; },
    goals: [
      { n: { e: "Change only the line of the rooms, so that the kitchen is still there when the house is gone", c: "Change only the line of Room, so that the Room objects survive del house" }, hint: { e: "Which kind of line lets the kitchen exist before the house is built?", c: "Which line stores a Room that was created outside House?" }, how: { e: "It gives the rooms the line \"stays in it\". So the house doesn't make the kitchen, and the kitchen isn't gone with it. The picture then says why that's odd in real life.", c: "It makes Room an aggregation. The rooms are passed in, so another variable still holds them after del house. As a model of real rooms, that's odd." },
        ok: x => x.end && x.inp.room !== "owns" && x.inp.person === "has" && x.inp.painter === "uses", by: { inp: { room: "has", person: "has", painter: "uses", n: 2 } } },
      { n: { e: "Draw it so that nobody and nothing gets lost, but the house still knew them all", c: "Every object survives del house, although every one was stored in a field" }, hint: { e: "Two kinds of line keep things safe, but only one of them also puts them on the house's list.", c: "Two of the lines let an object survive. Which one also stores it in a field?" }, how: { e: "It draws all three as \"stays in it\". Everybody is on the house's own list, but the house didn't make them, so they are all still there when it's gone.", c: "It makes all three an aggregation: stored in a field, but created outside. So vars(house) lists them all, and they survive del house." },
        ok: x => x.end && KINDS.every(k => x.inp[k] === "has") && x.inp.n > 0, by: { inp: { room: "has", person: "has", painter: "has", n: 2 } } },
    ],
    think: ["Ask two questions about every pair. <b>Is it remembered</b> when the job is over? <b>Is it still there</b> when the other one is gone?", "Remembered but gone with it: ◆. Remembered and still there: ◇. Not remembered: a dashed arrow. If it only knows the other one and nobody is a part, draw a plain line.", "\"A car <b>is a</b> vehicle\" is a different line, with a hollow triangle ▷. If you'd say \"has a\", never use the triangle.", "Write how many at the end of the line. \"Can an order have no items?\" is best asked before the code exists."],
    life: ["Delete an online order and its item list goes too. The products it listed stay in the shop.", "Close a class group at school: its timetable is gone, the pupils join other groups.", "Delete a playlist: the songs are still in your music app."],
    map: [["Belongs to it: made with the house, gone with it", "Composition ◆, created in <code>__init__</code>"], ["Stays in it, but could live elsewhere", "Aggregation ◇, passed in and stored"], ["Only visits for a job", "Dependency, a parameter of one method"], ["The house is knocked down", "<code>del house</code>"], ["How many people a house may have", "Multiplicity: <code>0..*</code>, <code>1..*</code>"]],
    limit: "Python has no ◆ or ◇: it only counts who still holds an object. If other code also keeps a room, that room survives, whatever you drew. So the diagram is a promise that the people writing the code have to keep.",
    pre: `import weakref
ALL = []
class Thing:
    def __init__(self, name):
        self.name = name
        ALL.append(weakref.ref(self))
    def visit(self, house): pass
    def work(self, house): pass
class Room(Thing): pass
class Person(Thing): pass
class Painter(Thing): pass
def still_there():
    return sorted(r().name for r in ALL if r())`,
    py: () => "one_life()",
  });
})();
}
// ==== lld.composition ====
{
// Composition over inheritance: every combination as its own class, against one Robot with parts you can swap.
(() => {
  const M = ["Walk", "Fly", "Swim", "Roll"], T = ["Claw", "Laser", "Magnet", "Net"];   // class names of the parts
  const DO = { Walk: "walks", Fly: "flies", Swim: "swims", Roll: "rolls", Claw: "grabs", Laser: "zaps", Magnet: "pulls", Net: "catches" };
  const EM = ["Legs", "Wings", "Fins", "Wheels"], ET = ["claw", "laser", "magnet", "net"];
  const num = n => ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][n] || String(n), jobs = n => n + (n === 1 ? " job" : " jobs"), cls = (m, t) => M[m] + T[t] + "Robot", code1 = x => `<code>${x}</code>`;
  const ask = (s, k, q) => { if (s.asked.includes(k)) return null; s.asked.push(k); return q; };
  const count = s => [s.nm * s.nt, s.nm + s.nt + 1];

  function press(s, key, add) {
    s.fresh = null; s.did = null;
    if (key === "job") {
      s.jobs++; s.one.jobs++; const d = [DO[M[s.m]], DO[T[s.t]]]; s.did = d.join(", ") ; s.said.push(d.join(" and ")); s.max = Math.max(s.max, s.one.jobs);
      const first = s.jobs === 1;
      add([5, 6], s, `The robot does a job: it ${d[0]} and ${d[1]}. ${first ? 'The body only says "go". Each part does its own bit.' : `Your snap-on robot has now done ${jobs(s.jobs)}, the one-piece robot ${jobs(s.one.jobs)}.`}`, first ? `${code1("act()")} asks ${code1("self.mover")} and ${code1("self.tool")}, whatever they are. Passing the work on like this is called <b>delegation</b>.` : `The very same lines of ${code1("act()")} now give ${code1(d.join(" and "))}. ${code1("Robot")} doesn't know which parts it holds, and doesn't need to.`);
    } else if (key === "mover" || key === "tool") {
      const mv = key === "mover", n = mv ? s.nm : s.nt;
      if (n >= 4) { add(null, s, `There are four ${mv ? "ways to move" : "tools"} already. That's all this toy shop has. Press a square to use one of them.`, `All four ${mv ? "movement" : "tool"} classes exist already. Press a square to use one of them.`); return; }
      const other = mv ? s.nt : s.nm, was = count(s); if (mv) s.nm++; else s.nt++; s.fresh = { mv, i: n }; const now = count(s), nm = mv ? M[n] : T[n];
      add(null, s, `${mv ? EM[n] : "A " + ET[n]} ${mv ? "are" : "is"} new in the shop. Snap-on: one more thing to design. In one piece: ${other === 1 ? "one more whole robot" : num(other) + " more whole robots"}, one for every ${mv ? "tool" : "way to move"}.`, `One new class, ${code1(nm)}: ${was[1]} becomes ${now[1]}. With inheritance it takes ${num(other)} more ${other === 1 ? "subclass" : "subclasses"}, ${was[0]} becomes ${now[0]}. The code of ${code1("Robot")} stays as it is.`,
        other > 1 && n > 1 && ask(s, "grow", { q: { e: `The shop wants ${mv ? EM[n].toLowerCase() : "a " + ET[n]} too, for every kind of robot. How many new things must the "all in one piece" maker design?`, c: `A new class ${nm} is needed, in every combination. How many new subclasses does the inheritance design need?` }, opts: [{ e: "Just one", c: "1" }, { e: `One for each ${mv ? "tool" : "way to move"}: ${other}`, c: `${other}, one per ${mv ? "tool" : "movement"}` }, { e: `One for each robot there is: ${was[0]}`, c: `${was[0]}, one per existing subclass` }], a: 1, why: { e: `The new one has to be built together with every ${mv ? "tool" : "way to move"} there is. That's a whole new ${mv ? "column" : "row"} of squares.`, c: `Every pair is its own class, so a whole ${mv ? "column" : "row"} appears. Composition adds one part class.` } }));
    } else {
      const [m, t] = key.slice(1).split("-").map(Number);
      if (m >= s.nm || t >= s.nt) { add(null, s, "That robot isn't in the shop yet. Add the new part first, with the buttons below.", "That class doesn't exist yet. Add the part first, with the buttons below."); return; }
      if (m === s.m && t === s.t) { add(null, s, "The robot has these parts on already. Press another square, or let it do a job.", `${code1("self.mover")} and ${code1("self.tool")} are these already. Press another square, or call ${code1("act()")}.`); return; }
      const dm = m !== s.m, dt = t !== s.t, lost = s.one.jobs, old = cls(s.m, s.t); s.m = m; s.t = t; s.one = { no: s.one.no + 1, jobs: 0 }; s.swaps++; s.fresh = { swap: true, dm, dt };
      add(dm && dt ? [9, 10, 11, 12] : dm ? [9, 10, 11] : [9, 11, 12], s,
        `You snap on ${dm ? EM[m].toLowerCase() : ""}${dm && dt ? " and " : ""}${dt ? "the " + ET[t] : ""}. It's still the same robot, and it remembers ${s.jobs ? jobs(s.jobs) : "everything"}. In one piece you need <b>another robot</b>, and that one starts at 0.`,
        `${code1(dm ? "robot.mover" : "robot.tool")} ${dm && dt ? `and ${code1("robot.tool")} now point` : "now points"} at ${dm && dt ? "new parts" : "a new part"}; the robot and its ${code1("jobs")} stay. With inheritance you need a new object, a ${code1(cls(m, t))}${lost ? `, and the old ${code1("jobs")} count of ${lost} is lost unless you copy it` : ""}.`,
        ask(s, "swap", { q: { e: `You need ${dm ? EM[m].toLowerCase() : "the " + ET[t]} now. What can you do with the robot that is made in one piece?`, c: `The robot is an object of class ${old}. How does it become a ${cls(m, t)}?` }, opts: [{ e: "Put it away and take another robot", c: "Create a new object of the other class" }, { e: `Snap ${dm ? "them" : "it"} on, like with the other one`, c: "Set its mover and tool attributes" }, { e: "Teach it, it learns quickly", c: "Call act() with the class name" }], a: 0, why: { e: "Its parts were fixed on the day it was made. A different robot is a different toy, and it knows nothing about the jobs of the first one.", c: "Its class was chosen when the object was created, and the behaviour comes with the class. Another behaviour means another class, so another object." } }));
    }
  }
  const outOf = s => [s.said, s.jobs, M[s.m], T[s.t], count(s)];
  PLAY({
    id: "lld.composition",
    name: { e: "One robot with parts, or a robot for everything?", c: "Swap a part, or write another subclass" },
    aim: { e: "See why parts that snap on need fewer designs than one whole robot for every mix.", c: "See why parts add up, while subclasses for every combination multiply." },
    link: { e: "A robot in one piece is inheritance: every mix is a class of its own. A body with parts that snap on is composition: it holds the parts and passes the work on to them.", c: "Inheritance needs one subclass for every pair. Composition has one Robot that holds a mover and a tool, and act() passes the work on to them." },
    story: { e: "Two toy makers. One makes every robot in one piece. The other sells one body, and parts that snap on.", c: "Inheritance needs a class for every pair. Composition gives one <code>Robot</code> a <code>mover</code> and a <code>tool</code>." },
    task: { e: "Find out what one new part costs each toy maker.", c: "Find out how many classes one new part takes in each design." },
    press: { e: "Press a square to turn your robot into that one.", c: "Press a square to swap the mover and the tool of the robot." },
    watch: ({ first }) => first.includes("mover") || first.includes("tool") ? { e: "The two numbers above the squares. How much does each one grow when a new part comes?", c: "The two numbers of classes above the squares. How much does each one grow with a new part?" }
      : { e: "The number of jobs on the body. Does it start again when the parts change?", c: "<code>jobs</code> in <code>Robot</code>. Does it start again when a part is swapped?" },
    got: { e: "Made in one piece, every combination is a robot of its own: the numbers multiply. With parts, something new is only one more part. And the same robot can change its parts and still remember everything.", c: "With inheritance, every combination is a class of its own: the numbers multiply. With composition, something new is one more class. And a part is only an attribute: swap it, and the object keeps its state." },
    quiz: { q: { e: "Now every robot also gets one of 5 voices. With 4 ways to move and 4 tools, how many whole robots must the one-piece maker design to offer every mix?", c: "Now every robot also gets one of 5 voices. With 4 movements and 4 tools, how many subclasses cover every combination?" },
      opts: ["21", "80", "13"], a: 1,
      why: { e: "Each choice multiplies again: 4 × 4 × 5 = 80. With parts it's 4 + 4 + 5 parts and one body, so 14 things.", c: "A third choice multiplies again: 4 × 4 × 5 = 80. With composition it's 4 + 4 + 5 small classes and <code>Robot</code>, so 14." } },
    start: { nm: 2, nt: 2, first: ["job", "c1-0", "job", "mover", "c2-1", "job"] },
    inputs: [],
    turn: { inp: { nm: 3, nt: 2, first: ["job", "c0-1", "tool", "c2-2", "job"] }, e: "Three ways to move now, and this time the shop gets a new tool. What does it cost each toy maker?", c: "Three movements now, and the new class is a tool. What does it cost each design?" },
    tries: [
      { n: { e: "Four of each", c: "4 movements, 4 tools" }, inp: { nm: 4, nt: 4, first: ["job", "c3-2", "job"] } },
      { n: { e: "Only one tool", c: "Only one tool" }, inp: { nm: 3, nt: 1, first: ["job", "c2-0", "job"] } },
    ],
    random(r) { const n = k => Math.floor(r() * k), nm = 2 + n(3), nt = 1 + n(4); return { nm, nt, first: ["job", `c${1 + n(nm - 1)}-${n(nt)}`, "job"] }; },
    hint: { e: "Each square is one kind of robot. Press one to get it. The buttons with a plus add new parts to the shop.", c: "Press a square to set <code>robot.mover</code> and <code>robot.tool</code>. The buttons call <code>act()</code> or add a class." },
    code: R`class Robot:
    def __init__(self, mover, tool):
        self.mover, self.tool, self.jobs = mover, tool, 0
    def act(self):
        self.jobs += 1
        return f"{self.mover.move()} and {self.tool.use()}"

def swap(robot, mover=None, tool=None):
    if mover:
        robot.mover = mover
    if tool:
        robot.tool = tool

class Walk:
    def move(self): return "walks"
class Fly:
    def move(self): return "flies"
class Claw:
    def use(self): return "grabs"
class Laser:
    def use(self): return "zaps"`,
    run(inp, add) {
      const s = { nm: inp.nm, nt: inp.nt, m: 0, t: 0, jobs: 0, one: { no: 1, jobs: 0 }, swaps: 0, max: 0, fresh: null, did: null, said: [], asked: [] }, [a, b] = count(s);
      add([3], s, `Your robot has legs and a claw. For ${num(s.nm)} ways to move and ${num(s.nt)} ${s.nt === 1 ? "tool" : "tools"}, one maker designs ${a} whole robots. The other designs ${b} things: ${num(b - 1)} parts and a body.`, `${code1("Robot(Walk(), Claw())")}: the parts are passed in. ${s.nm} × ${s.nt} = ${a} subclasses, or ${s.nm} + ${s.nt} + 1 = ${b} classes with ${code1("Robot")}.${b > a ? " So far, parts don't save anything." : ""}`);
      for (const k of inp.first) press(s, k, add);
      const [x, y] = count(s);
      s.fresh = null; add(null, s, `${y < x ? `${x} whole robots against ${y} things with parts. Each new part makes the gap wider.` : x === y ? `${x} against ${y}: the same number of things to make. But from here on, each new part makes the gap wider. And only the snap-on robot remembers all its jobs.` : `With so few parts, making them in one piece is less work: ${x} against ${y}. That changes when there are more of them.`}`, `${s.nm} × ${s.nt} = ${x} subclasses, ${s.nm} + ${s.nt} + 1 = ${y} classes with parts. One side multiplies, the other adds.`);
      return outOf(s);
    },
    act(s, key, add, inp, o) {   // they pressed before the example had finished playing
      let E = o && o.skipped ? "First the example was played to its end. " : "";
      press(s, key, (l, st, e, c, q) => { add(l, st, E + e, E + c, q); E = ""; });
    },
    acts: (s, { code }) => [{ k: "job", n: { e: "Do a job", c: "act()" }, ic: code ? "" : "play" }, ...(s.nm > 3 && s.nt > 3 ? [] : [{ k: "mover", n: { e: "New way to move", c: "New movement" }, ic: "plus", off: s.nm > 3 }, { k: "tool", n: { e: "New tool", c: "New tool" }, ic: "plus", off: s.nt > 3 }])],
    draw(s, { code }) {
      const [a, b] = count(s), f = s.fresh || {}, air = code || a > 6 ? "" : "\u00a0\u00a0",   // room between the short names for the hand signs
        name = m => code ? M[m] : EM[m], tn = t => code ? T[t] : ET[t][0].toUpperCase() + ET[t].slice(1);
      return [
        { t: "grid", cap: code ? `${a} subclasses, or ${b} classes with parts` : `To design: ${a} ${a === 1 ? "robot" : "robots"}, or ${b} snap-on things`, can: code ? "Press a square to swap the parts" : "Press a square to get that robot", cols: M.slice(0, s.nm).map((_, m) => air + name(m) + air), rows: T.slice(0, s.nt).map((_, t) => tn(t)),
          cells: T.slice(0, s.nt).map((_, t) => M.slice(0, s.nm).map((_, m) => { const me = m === s.m && t === s.t, nu = f.i !== undefined && (f.mv ? m === f.i : t === f.i); return { pic: code ? undefined : "robot", v: !code ? "" : me ? "robot" : nu ? "new" : "class", tap: `c${m}-${t}`, cls: me ? "on" : nu ? "wait" : "", lbl: code ? `Swap to ${M[m]} and ${T[t]}` : `${me ? "Yours: robot" : nu ? "New: robot" : "Robot"} with ${EM[m].toLowerCase()} and ${ET[t]}` }; })) },
        { t: "bars", half: true, more: true, cap: code ? "Classes to write" : "Things to design", max: 16, items: [{ k: "a", n: code ? "Inheritance" : "In one piece", v: a, cls: a > b ? "bad" : "" }, { k: "b", n: code ? "Composition" : "Snap-on", v: b, cls: "on" }] },
        { t: "cells", half: true, cap: code ? "robot, with its parts" : "Your snap-on robot", items: [{ k: "body", v: code ? "Robot" : "Body", sub: code ? "jobs = " + s.jobs : jobs(s.jobs) }, { k: "m" + s.m, v: name(s.m), sub: s.did ? s.did.split(", ")[0] : code ? "mover" : "to move", cls: f.dm || s.did ? "on" : "seen" }, { k: "t" + s.t, v: tn(s.t), sub: s.did ? s.did.split(", ")[1] : "tool", cls: f.dt || s.did ? "on" : "seen" }] },
        { t: "cells", half: true, more: true, cap: code ? "With a subclass instead" : "Your one-piece robot", items: [{ k: "one" + s.one.no, v: code ? cls(s.m, s.t) : `${EM[s.m]} + ${ET[s.t]}`, sub: code ? `object ${s.one.no}, jobs = ${s.one.jobs}` : `robot number ${s.one.no}, ${jobs(s.one.jobs)}`, cls: f.swap ? "bad" : "" }] },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "After the example, add just one new part, so that the one-piece maker needs 2 designs more than the other", c: "After the example, add one class, so that inheritance needs 2 classes more than composition" }, hint: { e: "A new tool is made once for each way to move. A new way to move is made once for each tool. Which is more?", c: "A new tool needs a subclass per movement, a new movement one per tool. Which is more?" }, how: { e: "It adds a tool. In one piece that means 3 new robots, one for each way to move: 9 in all. With parts it's only 1 new thing: 7 in all.", c: "It adds a tool. Inheritance needs 3 new subclasses, one per movement: 9 in all. Composition needs 1 new class: 7 in all." },
        ok: x => { const [a, b] = count(x.s); return x.inp.nm === 2 && x.inp.nt === 2 && x.acts.filter(k => k === "mover" || k === "tool").length === 1 && a - b === 2; }, by: { acts: ["tool"] } },
      { n: { e: "Do three more jobs with your snap-on robot, while no one-piece robot ever gets past one job", c: "Raise robot.jobs by 3 yourself without one subclass object ever passing jobs = 1" }, hint: { e: "You get another one-piece robot whenever you need other parts, and its jobs start at 0. When must that happen?", c: "A swap means a new object in the inheritance design, with jobs = 0. When must that happen?" }, how: { e: "It changes a part before every job. In one piece that's another robot each time, so none of them does more than one job. Your own robot goes on counting.", c: "It swaps a part before every act(). With inheritance that's a new object each time, so none gets past jobs = 1. Your Robot keeps its count." },
        ok: x => x.acts.filter(k => k === "job").length >= 3 && x.s.max <= 1, by: { acts: ["c0-0", "job", "c1-0", "job", "c0-1", "job"] } },
    ],
    think: ["Say it aloud. \"A robot <b>is a</b> laser\" sounds wrong, \"a robot <b>has a</b> laser\" sounds right. Has a: make it a part.", "Look for <b>things that change separately</b>. Two of them in one family of classes, and the numbers multiply.", "Must it change while the program runs? An object can't easily change its class, but it can always hold another part.", "Two kinds, one difference, and it never changes? Then a simple subclass is fine. Parts aren't free either."],
    life: ["A camera with lenses you can change: one body, and every new lens works with it.", "A vacuum cleaner has one motor and many heads. Nobody buys a second machine for the sofa.", "In many games a character holds a weapon object. Picking up another one keeps the same character, with its points."],
    map: [["The body", "The class <code>Robot</code>"], ["Legs, wings, claw, laser", "Small classes: <code>Walk</code>, <code>Fly</code>, <code>Claw</code>, <code>Laser</code>"], ["Snapping on another part", "<code>robot.mover = Fly()</code>"], ["The body says \"go\", the parts do it", "Delegation: <code>self.mover.move()</code>"], ["A robot made in one piece", "A subclass such as <code>FlyClawRobot</code>"], ["A robot for every combination", "Class explosion"]],
    limit: "Real parts have to fit: a snap-on part needs the same plug, and a movement class needs the same method, <code>move()</code>. And counting classes is only a rough measure. The bigger gain is that a change in one part doesn't touch the others.",
    pre: `class Swim:
    def move(self): return "swims"
class Roll:
    def move(self): return "rolls"
class Magnet:
    def use(self): return "pulls"
class Net:
    def use(self): return "catches"`,
    py(inp, acts) {
      let nm = inp.nm, nt = inp.nt, a = 0, b = 0; const L = [`robot, said = Robot(Walk(), Claw()), []`];
      for (const k of inp.first.concat(acts)) {
        if (k === "job") L.push("said.append(robot.act())"); else if (k === "mover") nm = Math.min(4, nm + 1); else if (k === "tool") nt = Math.min(4, nt + 1);
        else { const [m, t] = k.slice(1).split("-").map(Number); if (m < nm && t < nt) { L.push(`swap(robot${m !== a ? `, mover=${M[m]}()` : ""}${t !== b ? `, tool=${T[t]}()` : ""})`); a = m; b = t; } }
      }
      return L.join("\n") + `\nmovers, tools = ${JSON.stringify(M.slice(0, nm))}, ${JSON.stringify(T.slice(0, nt))}\nRESULT = [said, robot.jobs, type(robot.mover).__name__, type(robot.tool).__name__, [len([(m, t) for m in movers for t in tools]), len(movers + tools + ["Robot"])]]`;
    },
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
}
// ==== lld.creational ====
{
// Three ways of getting an object at one sandwich counter: by name (factory), piece by piece (builder), always the same one (singleton).
(() => {
  const TEXT = ["Tea is free", "Open until 8"], WHO = { noor: "Noor", tom: "Tom" }, VAR = { noor: "a", tom: "b" }, FACE = { noor: "woman", tom: "man" }, FILL = ["cheese", "egg", "salad"], BREAD = ["white", "rye"];
  const code1 = x => `<code>${x}</code>`, cap = w => w[0].toUpperCase() + w.slice(1), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const ask = (s, k, q) => { if (s.asked.includes(k)) return null; s.asked.push(k); return q; };
  const flow = s => "builder" + s.fill.map(f => `.add("${f}")`).join("") + (s.bread ? `.on("${s.bread}")` : "");

  function press(s, key, add) {
    const [k, v] = key.split(":"); s.on = key; s.fresh = false; s.no = false; s.log.push(key);
    if (k === "menu") {
      if (!s.menu.includes(v)) {
        s.menu.push(v); add(null, s, `The kitchen writes a recipe for tuna, and it gets <b>one line on the menu</b>. The person at the counter has nothing new to learn: customers say a name, as before.`, `${code1('REGISTRY["tuna"] = Tuna')}: one new class, one new entry. ${code1("make()")} and everyone who calls it stay as they are.`); return;
      }
      const again = s.made.some(x => x.v === v); s.made.push({ v, no: s.made.length + 1 }); s.fresh = true;
      add([3, 5], s, `You say "${v}" and get a sandwich. ${again ? "It's a <b>new one</b>, made from the same recipe. Bite into it, and the first one stays whole." : "You don't know the recipe or who made it. The name was enough."}`,
        again ? `Every call runs ${code1(cap(v) + "()")} again. That gives a <b>new object</b> each time: ${code1(`make("${v}") is make("${v}")`)} is ${code1("False")}.` : `${code1(`make("${v}")`)} looks the class up in ${code1("REGISTRY")} and calls it. The caller never writes the name ${code1(cap(v))}: that's a <b>factory</b>.`,
        again ? ask(s, "again", { q: { e: `You say "${v}" once more. What do you get?`, c: `make("${v}") is called a second time. What does it return?` }, opts: [{ e: "The sandwich you already have", c: "The same object as before" }, { e: "Another one, made the same way", c: "A new object of the same class" }, { e: "Nothing, it's used up", c: "None" }], a: 1, why: { e: "A name on the menu stands for a recipe, not for one sandwich.", c: "The registry holds classes, not finished objects. REGISTRY[kind]() creates one on every call." } }) : null);
    } else if (k === "bread") {
      const was = s.bread; s.bread = v;
      add([11, 12], s, was === v ? `It is ${v} bread already, so nothing changes.` : `${cap(v)} bread${was ? ` instead of ${was}: nothing is made yet, so you can still change your mind` : ""}. ${s.fill.length && !was ? "You chose it after the filling, and that's fine: the order you say it in doesn't matter." : was ? "" : "Still no sandwich, only a note of what you want."}`,
        `${code1(`on("${v}")`)} ${was && was !== v ? `replaces ${code1(was)}` : "only notes the bread"} and returns ${code1("self")}, so the next call can follow at once: ${code1(flow(s))}.`);
    } else if (k === "fill") {
      if (s.fill.length >= 4) { s.no = true; add(null, s, "Four fillings are as much as fits. Say \"make it\", then you can start another one.", `The buttons here stop at four fillings. Call ${code1("build()")}, then start another one.`); return; }
      s.fill.push(v);
      add([14, 15], s, `${cap(v)} goes on your list. You name one thing at a time, so nobody has to answer ten questions at once.`, `${code1(`add("${v}")`)} says by name what it does. Compare one long call such as ${code1('Sandwich("rye", None, None, True)')}: which ${code1("None")} was which?`);
    } else if (k === "build") {
      if (!s.bread) {
        s.no = true;
        add([17], s, `"No bread chosen." You get nothing, ${s.fill.length ? `but your list still says ${and(s.fill)}` : "and your list is still empty"}. Choose a bread and say it again.`, `${code1("build()")} checks everything <b>once, at the end</b>. It raises ${code1("ValueError")}, and the builder stays as it was, so you can go on.`,
          ask(s, "nobread", { q: { e: "You say \"make it\", but you never chose a bread. What should happen?", c: "build() is called, but bread is still None. What's the best thing to do?" }, opts: [{ e: "Hand over the filling without bread", c: "Return the half-finished object" }, { e: "Throw the list away and start again", c: "Reset the builder and return None" }, { e: "Say what's missing and keep the list", c: "Raise an error and change nothing" }], a: 2, why: { e: "Half a sandwich helps nobody. Better to hear now what's missing than to find out at the table.", c: "Then a broken object never exists. Every sandwich that leaves build() is a valid one." } })); return;
      }
      const ready = s.asked.includes("nobread") || !s.fill.length ? null : ask(s, "ready", { q: { e: `Your list says ${s.bread} bread and ${and(s.fill)}, and you say "make it". What happens?`, c: `<code>bread</code> is ${s.bread} and <code>fillings</code> holds ${and(s.fill)}. What does <code>build()</code> do?` }, opts: [{ e: "You hear that something is missing", c: "It raises a ValueError" }, { e: "You get a new sandwich, made from the list", c: "It returns a new object, made from the parts" }, { e: "You get the last sandwich once more", c: "It returns the last object again" }], a: 1, why: { e: "Bread and filling are there, so the check is fine. Only now the sandwich is made.", c: "The check passes, so the object is created now, complete and in one go." } });
      const f = s.fill; s.made.push({ v: s.bread, no: s.made.length + 1, fill: f }); s.fresh = true; s.bread = null; s.fill = [];
      add([17, 18], s, `Bread is there, so <b>now</b> the sandwich is made${f.length ? ` with ${and(f)}` : ", with nothing on it: that's allowed"}. The list is empty again for the next one.`, `Only here the ${code1("Custom")} object is created, complete and checked. Then we start a fresh ${code1("Builder()")} for the next one.`, ready);
    } else if (k === "noor" || k === "tom") {
      const o = k === "noor" ? "tom" : "noor", first = !s.board, had = s.holds[k]; s.board = true; s.holds[k] = true;
      add(first ? [23, 24, 25, 26] : [23, 26], s, first ? `${WHO[k]} needs the notice board. There's none yet, so one is hung up. It says "${TEXT[s.text]}".` : had ? `${WHO[k]} asks again and is sent to the same board. However often you ask, there is only one.` : `${WHO[k]} is sent to the <b>same board</b>. Both helpers now look at one thing, not at two that are alike.`,
        first ? `${code1("_instance")} is ${code1("None")}, so ${code1("Board()")} creates the object and remembers it on the class.` : had ? `${code1("Board()")} returns ${code1("_instance")} again. ${code1(VAR[k])} points where it pointed before.` : `${code1("Board()")} finds ${code1("_instance")} and returns it: ${code1("a is b")} is ${code1("True")}. That's a <b>singleton</b>.`,
        !first && !had ? ask(s, "same", { q: { e: `Now ${WHO[k]} needs a notice board too. What does ${WHO[k]} get?`, c: "Board() is called a second time. What comes back?" }, opts: [{ e: `The one ${WHO[o]} uses`, c: `The very object ${VAR[o]} points at` }, { e: "A new one, still empty", c: "A new Board without text" }, { e: "A copy with the same words", c: "A new Board with the same text" }], a: 0, why: { e: "The shop has one wall with one board. Asking for it doesn't make a second one.", c: "__new__ creates an object only when _instance is None. After that it hands out the stored one." } }) : null);
    } else {
      if (!s.holds.noor) { s.no = true; add(null, s, "Noor hasn't got the board yet. Let Noor ask for it first.", `${code1("a")} isn't set yet. Call ${code1("a = Board()")} first.`); return; }
      s.text = 1 - s.text; const both = s.holds.tom;
      add(null, s, `Noor writes "${TEXT[s.text]}". ${both ? "Tom didn't do anything, and still the text in front of Tom has changed. Handy for news, bad if Noor was only trying something out." : "Whoever asks for the board from now on will read this too."}`, `${code1(`a.text = "${TEXT[s.text]}"`)}. ${both ? `${code1("b.text")} changed as well: it's one object. If two tests share it like this, one can break the other.` : "The next caller of " + code1("Board()") + " gets this text, without knowing who wrote it."}`,
        both ? ask(s, "leak", { q: { e: `Noor wipes the board and writes "${TEXT[s.text]}". What does Tom read when he looks up?`, c: `a.text = "${TEXT[s.text]}" runs. What is b.text now?` }, opts: [{ e: `Still "${TEXT[1 - s.text]}"`, c: `Still "${TEXT[1 - s.text]}"` }, { e: `Also "${TEXT[s.text]}"`, c: `Also "${TEXT[s.text]}"` }, { e: "Both notices, one under the other", c: "An error: b wasn't told" }], a: 1, why: { e: "There is only one board. A change by one person is a change for everybody.", c: "a and b are two names for one object. That's the price of a singleton: it behaves like a global variable." } }) : null);
    }
  }
  const outOf = s => [s.made.map(x => x.fill ? `${x.v}: ${x.fill.join(", ")}` : x.v), s.made.length, s.bread, s.fill, s.holds.noor && s.holds.tom, s.board ? TEXT[s.text] : null];
  PLAY({
    id: "lld.creational",
    name: { e: "By name, piece by piece, or always the same one?", c: "Factory, Builder and Singleton" },
    aim: { e: "Tell three ways to get a thing apart: by name, piece by piece, or always the same one.", c: "Tell Factory, Builder and Singleton apart by what comes back: a new object or a shared one." },
    link: { e: "You say a name and get a sandwich: that's a factory. You put a list together, and it's checked at the end: a builder. Everybody shares one notice board: a singleton.", c: "make() picks the class by name: a factory. Builder collects parts, and build() checks them. Board() always returns the same object: a singleton." },
    story: { e: "A sandwich counter. You can order by name or piece by piece, and there is a notice board.", c: "<code>make()</code> picks a class, a <code>Builder</code> collects parts, and <code>Board()</code> gives you one shared object." },
    task: { e: "Find out each time: is it a new one, or the one from before?", c: "Find out each time: a new object, or the one from before?" },
    press: { e: "Press a name to get it, bread or filling to put it on your list, or a person to show them the board.", c: "Press a kind to call make(), a part to call on() or add(), or a variable to call Board()." },
    watch: ({ first }) => first.every(k => k.startsWith("menu:")) ? { e: "The menu. What does it take before you can get a sandwich just by saying its name?", c: "<code>REGISTRY</code>. What does it take before <code>make()</code> can give you a kind of sandwich?" }
      : first.every(k => ["noor", "tom", "write"].includes(k)) ? { e: "The words on the board. Who reads them after Noor has written something new?", c: "The text of the board. Who sees it after <code>a.text</code> has changed?" }
      : !first.some(k => ["noor", "tom"].includes(k)) ? { e: "The number of sandwiches made. When does it go up, and when does it stay?", c: "The number of objects made. When does it go up, and when does it stay?" }
      : { e: "Count the sandwiches and count the boards. Which number goes up when somebody asks again?", c: "Count the sandwiches and count the boards. Which number goes up with one more call?" },
    got: ({ first }) => first.every(k => k.startsWith("menu:")) ? { e: "You only say a name. The menu leads to the recipe, and you get a new sandwich each time. One more kind means one more line on the menu, and everybody orders as before.", c: "<code>make()</code> looks the class up by name and gives a new object each time, so callers never name a class. A new kind is one class and one entry in <code>REGISTRY</code>: <code>make()</code> stays as it is." }
      : first.every(k => ["noor", "tom", "write"].includes(k)) ? { e: "However many people ask, there is only one board. What one of them writes, all of them read. That's handy for news, and bad when somebody only wants to try something.", c: "<code>Board()</code> creates one object and then always returns that one. A change by one holder is a change for all, as with a global variable: that's why tests can disturb each other." }
      : !first.some(k => ["noor", "tom"].includes(k)) ? { e: "You can say a name, or put a sandwich together piece by piece. Either way you get a new one each time. Your own list is checked before anything is made, so nobody gets half a sandwich.", c: "<code>make()</code> picks a class by name. A <code>Builder</code> collects the parts, and <code>build()</code> checks them before it creates anything. Both give you a new object each time, never a half-finished one." }
      : { e: "Each order gives you a new sandwich: by name from the menu, or from your own list, which is checked first. The board is different. There's only one, so what one person writes, everybody reads.", c: "<code>make()</code> picks a class by name, <code>build()</code> checks the parts, and both give a new object each time. <code>Board()</code> always gives the same object, so a change by one holder is a change for all." },
    quiz: { q: { e: "A bakery hands out tickets with the numbers 1, 2, 3 and so on. What goes wrong if two helpers each start a roll of their own?", c: "<code>IdMaker()</code> hands out the ids 1, 2, 3 and so on. Two parts of a program each create their own. What goes wrong?" },
      opts: [{ e: "The numbers run out sooner", c: "The second IdMaker() raises an error" }, { e: "Nothing, each roll counts correctly", c: "Nothing, each one counts correctly" }, { e: "Two people hold the same number", c: "Two things get the same id" }], a: 2,
      why: { e: "Both rolls begin at 1. Here everybody has to share one roll. But share only what must be shared, because a change by one person reaches all.", c: "Both begin at 1, so here one shared object is right. Create it once and pass it to both parts: then a test can still pass in its own." } },
    start: { first: ["menu:cheese", "menu:cheese", "fill:egg", "build", "bread:rye", "build", "noor", "tom", "write"] },
    inputs: [],
    turn: { inp: { first: ["tom", "menu:egg", "fill:salad", "bread:white", "build", "menu:egg", "noor", "write"] }, e: "Now Tom asks for the board first, and you choose other things. What is new each time, and what is shared?", c: "Other calls, in another order. Which of them give you a new object?" },
    tries: [
      { n: { e: "Only the menu", c: "Only the factory" }, inp: { first: ["menu:egg", "menu:tuna", "menu:tuna"] } },
      { n: { e: "Only the notice board", c: "Only the singleton" }, inp: { first: ["noor", "write", "tom", "write"] } },
    ],
    random(r) { const A = ["menu:cheese", "menu:egg", "menu:tuna", "fill:cheese", "fill:egg", "fill:salad", "bread:white", "bread:rye", "build", "noor", "tom"]; return { first: Array.from({ length: 6 }, () => A[Math.floor(r() * A.length)]) }; },
    hint: { e: "Press a name on the menu to get it. Press a bread or a filling to put it on your list, then \"Make it\".", c: "Press a kind to call <code>make()</code>. Press a bread or a filling to call the builder, then <code>build()</code>." },
    code: R`REGISTRY = {"cheese": Cheese, "egg": Egg}
def make(kind):
    if kind not in REGISTRY:
        raise ValueError("unknown sandwich: " + kind)
    return REGISTRY[kind]()

class Builder:
    def __init__(self):
        self.bread, self.fillings = None, []
    def on(self, bread):
        self.bread = bread
        return self
    def add(self, filling):
        self.fillings.append(filling)
        return self
    def build(self):
        if not self.bread: raise ValueError("no bread")
        return Custom(self.bread, self.fillings)

class Board:
    _instance = None
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance.text = "Tea is free"
        return cls._instance`,
    run(inp, add) {
      const s = { menu: ["cheese", "egg"], bread: null, fill: [], made: [], board: false, text: 0, holds: { noor: false, tom: false }, on: "", fresh: false, no: false, log: [], asked: [] };
      add([9], s, "Nothing is made yet, and no board hangs on the wall. Everything here comes into being only when somebody asks for it.", `${code1("REGISTRY")} knows two classes, a new ${code1("Builder")} is empty, and ${code1("Board._instance")} is ${code1("None")}. No sandwich exists yet.`);
      for (const k of inp.first) press(s, k, add);
      s.on = ""; s.fresh = false; s.no = false;
      add(null, s, `${s.made.length > 1 ? "Every sandwich was a new one. " : ""}${s.board ? "There's one board, however many people ask. " : ""}${s.made.length || s.board ? "So always ask: do I get a new one, or the one that everybody shares?" : "Nothing was ordered, so nothing was made."}`, `${s.made.length > 1 ? "Factory and builder: a new object every time. " : ""}${s.board ? "Singleton: one object, shared by all. " : ""}So always ask: is it a new object, or the one that everybody shares?`);
      return outOf(s);
    },
    act(s, key, add, inp, o) {   // they pressed before the example had finished playing
      let E = o && o.skipped ? "First the example was played to its end. " : "";
      press(s, key, (l, st, e, c, q) => { add(l, st, E + e, E + c, q); E = ""; });
    },
    acts: (s, { code }) => [{ k: "build", n: { e: "Make it", c: "build()" }, ic: code ? "" : "check" }, { k: "write", n: { e: "Noor writes", c: "a.text = ..." }, ic: code ? "" : "write", off: !s.holds.noor }],
    draw(s, { inp, code }) {
      const hit = k => s.on === k ? "on" : "", art = code ? {} : { cheese: "cheese", egg: "egg", tuna: "fish", salad: "leaf" }, Y = code ? [22, 92, 166] : [27, 104, 184], nodes = [];
      const say = (y, ...L) => L.forEach((v, i) => nodes.push({ k: "t" + y + i, x: 42, y: y + (i - (L.length - 1) / 2) * 15, v, r: .1 }));
      const put = (n, x, y, o) => nodes.push({ x, y, ...(art[n] ? { pic: art[n], pw: 44 } : { box: true, bw: 54 }), ...o });
      // three rows: say a name, put it together, ask for the board
      say(Y[0], ...(code ? ["make(kind)"] : ["The menu:", "say a name"])); say(Y[1], ...(code ? ["Builder()"] : ["Piece", "by piece"])); say(Y[2], ...(code ? ["Board()"] : ["Ask for", "the board"]));
      [...s.menu, ...(s.menu.includes("tuna") ? [] : ["+ tuna"])].forEach((x, i) => { const n = x.replace("+ ", ""); put(n, 131 + 82 * i, Y[0], { k: "m" + n, v: x, bw: 62, tap: "menu:" + n, lbl: x === n ? code ? `make("${n}")` : `Say ${n}` : code ? "Register Tuna" : "Put tuna on the menu", cls: x !== n ? "wait" : hit("menu:" + n) }); });
      [...BREAD, ...FILL].forEach((x, i) => { const b = i < 2; put(x, 108 + 56 * i, Y[1], { k: x, v: x, bw: 50, sub: b ? "bread" : undefined, tap: (b ? "bread:" : "fill:") + x, lbl: code ? `${b ? "on" : "add"}("${x}")` : b ? `${x} bread` : `Add ${x}`, cls: hit((b ? "bread:" : "fill:") + x) }); });
      for (const [k, x] of [["noor", 108], ["tom", 332]]) nodes.push({ k, x, y: Y[2], v: code ? VAR[k] : WHO[k], r: 21, pw: 44, pic: code ? undefined : FACE[k], tap: k, lbl: code ? `${VAR[k]} = Board()` : `Show ${WHO[k]} the board`, cls: hit(k) || (s.holds[k] ? "seen" : "") });
      nodes.push({ k: "board", x: 220, y: Y[2], v: s.board ? TEXT[s.text] : code ? "None" : "no board yet", box: true, bw: 122, cls: !s.board ? "dim" : s.on === "write" && !s.no ? "on" : "" });
      // while the example plays, the two rows it isn't about stand back
      const row = { menu: 0, bread: 1, fill: 1, build: 1, noor: 2, tom: 2, write: 2 }[s.on.split(":")[0]];
      if (row !== undefined && s.log.length <= inp.first.length) for (const n of nodes) if (Math.abs(n.y - Y[row]) > 20) n.cls = "dim";
      // under the counter, the simple view shows only what the last press was about
      const kind = s.on.split(":")[0], list = ["bread", "fill"].includes(kind) || kind === "build" && s.no;
      return [
        { t: "graph", h: code ? 196 : 224, mw: 460, alt: code ? "The three ways to get an object" : "The menu, the bread and fillings, and the notice board", can: code ? "Press a kind, a part or a variable" : "Press a sandwich, a part or a person", nodes, edges: ["noor", "tom"].filter(k => s.holds[k]).map(k => ({ a: k, b: "board", dir: true, cls: s.on === k ? "on" : "" })) },
        { t: "list", k: "yours", kind: "plain", half: true, more: !list, cap: code ? "builder (no sandwich yet)" : "Your list (no sandwich yet)", items: [...(s.bread ? [{ k: "bread", v: s.bread, sub: "bread", cls: "seen" }] : s.fill.length ? [{ k: "bread", v: code ? "None" : "no bread", cls: s.no && s.on === "build" ? "bad" : "wait" }] : []), ...s.fill.map((v, i) => ({ k: "f" + i, v }))], empty: s.no && s.on === "build" ? code ? "ValueError: no bread" : "no bread chosen" : "empty" },
        { t: "list", k: "made", kind: "plain", half: true, more: list, cap: code ? `Objects made: ${s.made.length}` : `Sandwiches made: ${s.made.length}`, items: s.made.slice(-3).map((x, i, L) => ({ k: "s" + x.no, v: `${x.no}. ${x.v}`, sub: x.fill && x.fill.length ? x.fill.length > 2 ? x.fill.length + " fillings" : x.fill.join(", ") : undefined, cls: s.fresh && i === L.length - 1 ? "on" : "" })), empty: "none yet" },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Get a tuna sandwich just by saying its name", c: "Get a Tuna object from make(), without a change to make()" }, hint: { e: "The kitchen has no recipe for tuna yet. What must happen before the name can work?", c: "REGISTRY has no class for \"tuna\" yet. What must happen before make() can find it?" }, how: { e: "It puts tuna on the menu first, and then the name is enough. The person at the counter learns nothing new: only the menu got longer.", c: "It adds Tuna to REGISTRY, then calls make(\"tuna\"). make() itself has no new line: that's what a factory is good for." },
        ok: x => x.acts.includes("menu:tuna") && x.s.made.some(m => m.v === "tuna"), by: { acts: ["menu:tuna", "menu:tuna"] } },
      { n: { e: "Get refused once, then save that same order with only two more presses", c: "Make build() raise, then get that sandwich with only two more calls" }, hint: { e: "Which one thing does every sandwich need? Leave it out the first time.", c: "Which part does build() check? Leave it out the first time." }, how: { e: "It asks for salad without bread and is refused. But the list still says salad, so one press for the bread and one for \"Make it\" are enough.", c: "It calls build() without a bread and gets a ValueError. The builder still holds the salad, so on() and one more build() are enough." },
        ok: x => { const A = x.acts, n = A.length; return n > 3 && A[n - 1] === "build" && A[n - 2].startsWith("bread:") && A[n - 3] === "build" && A[n - 4].startsWith("fill:") && x.s.made.length > 0 && !x.s.bread; }, by: { acts: ["fill:salad", "build", "bread:white", "build"] } },
      { n: { e: "After the example, change what Tom reads without asking Tom for anything", c: "After the example, change b.text without using b" }, hint: { e: "Tom and Noor look at the same board. Who can write on it?", c: "a and b are the same object. Which of them has a button?" }, how: { e: "It lets Noor write. There is only one board, so Tom reads the new words at once. That's the good side and the danger of sharing.", c: "It changes a.text. Because a is b, b.text has changed too. That's why a singleton behaves like a global variable." },
        ok: x => x.s.holds.tom && x.acts.includes("write") && !x.acts.includes("tom"), by: { acts: ["write"] } },
    ],
    think: ["The same <b>if kind is this, else that</b> in many places? Move the choice to one spot: a factory.", "Many settings, most of them optional? In Python first try <b>arguments with names and defaults</b>. Take a builder when it needs steps and a check at the end.", "\"There must be only one\" is rarely true for ever. Create one at the start and <b>pass it in</b>: then a test can pass in its own."],
    life: ["Ordering dish number 12: you say a number, the kitchen knows the recipe. That's a factory.", "A form in several steps that is checked when you press Send. That's a builder.", "The one clock in a station hall. If someone sets it wrong, everybody is late: that's the risk of a singleton."],
    map: [["The menu", "<code>REGISTRY</code>: a dict from name to class"], ["Saying a name", "The factory, <code>make(kind)</code>"], ["Your list, piece by piece", "<code>Builder</code> with <code>on()</code> and <code>add()</code>"], ["\"Make it\", and the check for bread", "<code>build()</code>"], ["The one notice board", "The singleton <code>Board</code>"], ["Noor and Tom read the same board", "<code>a is b</code>"]],
    limit: "A shop with one wall really has one board. A program could easily have two, one for real work and one for a test, and a singleton forbids exactly that. In Python, one object created in a module does the same with less code.",
    pre: `class Custom:
    def __init__(self, bread, fillings):
        self.name = bread + ": " + ", ".join(fillings)
class Cheese:
    name = "cheese"
class Egg:
    name = "egg"
class Tuna:
    name = "tuna"`,
    py(inp, acts) {
      const L = ["made, a, b, builder = [], None, None, Builder()"], menu = ["cheese", "egg"]; let n = 0, t = 0, a = false;
      for (const key of inp.first.concat(acts)) {
        const [k, v] = key.split(":");
        if (k === "menu") { if (menu.includes(v)) L.push(`made.append(make("${v}"))`); else { menu.push(v); L.push('REGISTRY["tuna"] = Tuna'); } }
        else if (k === "bread") L.push(`builder.on("${v}")`);
        else if (k === "fill") { L.push(`if len(builder.fillings) < 4: builder.add("${v}")`); }
        else if (k === "build") L.push("try:\n    made.append(builder.build()); builder = Builder()\nexcept ValueError: pass");
        else if (k === "noor") { L.push("a = Board()"); a = true; } else if (k === "tom") L.push("b = Board()");
        else if (a) { t = 1 - t; L.push(`a.text = "${TEXT[t]}"`); }
      }
      return L.join("\n") + "\nRESULT = [[x.name for x in made], len(set(map(id, made))), builder.bread, builder.fillings, a is not None and a is b, (a or b).text if a or b else None]";
    },
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
}
// ==== lld.strategy ====
{
// Strategy: one map app, one slot for a rule card. The app's own code never changes; the rule in the slot decides what "best" means.
(() => {
  const K = ["motorway", "river", "village"], NAME = { motorway: "Motorway", river: "River road", village: "Village road" }, JAM = 20;
  const ROADS = { motorway: { minutes: 25, km: 38, toll: 4 }, river: { minutes: 35, km: 30, toll: 0 }, village: { minutes: 42, km: 22, toll: 0 } };
  const RULES = { fastest: ["Fastest", 2, r => r.minutes], shortest: ["Shortest", 4, r => r.km], no_tolls: ["No tolls", 6, r => r.toll ? null : r.minutes], my_rule: ["My rule", 8, (r, w) => r.minutes + w * r.toll] };
  const IDEA = { fastest: ["This card looks only at the minutes.", "Its cost is <code>r[\"minutes\"]</code>."], shortest: ["This card looks only at the kilometres.", "Its cost is <code>r[\"km\"]</code>."], no_tolls: ["This card says \"never\" to a road with a toll, and counts minutes on the others.", "A road with a toll costs <code>inf</code>, so it can never be the lowest."] };
  const PIC = { fastest: "clock", shortest: "ruler", no_tolls: "coins", my_rule: "pencil" };
  const idea = s => s.rule !== "my_rule" ? IDEA[s.rule] : [s.w ? `For this card, 1 coin of toll is as bad as ${s.w} ${s.w === 1 ? "minute" : "minutes"}.` : "Toll counts for nothing now, so this card works just like Fastest.", `Its cost is <code>r["minutes"] + ${s.w} * r["toll"]</code>${s.w ? "" : ", the same as <code>fastest</code>"}.`];
  const obj = s => s.rule === "my_rule" ? `my_rule(${s.w})` : s.rule, min = (s, k) => ROADS[k].minutes + (s.jam.includes(k) ? JAM : 0);
  const cost = (s, k) => RULES[s.rule][2]({ ...ROADS[k], minutes: min(s, k) }, s.w), unit = s => s.rule === "shortest" ? "km" : s.rule === "my_rule" ? "points" : "min";
  const best = s => { let b = null; for (const k of K) { const c = cost(s, k); if (c !== null && (b === null || c < cost(s, b))) b = k; } return b; };
  const done = s => { s.pick = best(s); s.now = null; s.asked = K.slice(); s.log.push({ rule: s.rule, w: s.w, jam: s.jam.slice(), pick: s.pick }); };

  // one trip planned slowly: the app asks the rule about each road
  const slow = (s, add) => {
    s.asked = []; s.pick = null; let b = null;
    for (const k of K) {
      const c = cost(s, k), r = RULES[s.rule], win = c !== null && (b === null || c < cost(s, b)), old = b; s.now = k; s.asked.push(k); if (win) b = k; s.lead = b;
      const road = NAME[k].toLowerCase(), first = k === K[0], ans = c === null ? "never" : c + " " + unit(s), keep = old && NAME[old].toLowerCase();
      add(win ? [18, r[1], 19, 20] : [18, r[1], 19], s, first ? (win ? `The app shows the ${road} to the card and gets ${ans} back. It doesn't know how the card got that number.` : "The app shows the first road to the card, and the card says \"never\". The app doesn't ask why.") : win ? (old ? `The ${road} gets ${ans}, which is lower than ${cost(s, old)}. So the app forgets the ${keep} and remembers this one.` : `The ${road} gets ${ans}. It's the first one the card accepts, so the app remembers it.`) : `The ${road} gets ${ans}, which isn't lower than ${cost(s, old)}. So the app still remembers the ${keep}.`,
        `<code>self.strategy(r)</code> calls <code>${obj(s)}</code> and gets ${c === null ? "<code>inf</code>" : c}. ${first ? (win ? "The loop sees only a number, not the reason for it." : "That isn't below <code>low</code>, so <code>best</code> stays <code>None</code>.") : win ? (old ? `That is below ${cost(s, old)}, so <code>best</code> changes.` : "Anything is below <code>inf</code>, so <code>best</code> is set.") : `That isn't below ${cost(s, old)}, so <code>best</code> stays.`}`);
    }
    done(s);
  };
  function press(s, key, add, ex) {
    const fast = !ex, j = key[0] === "j" ? K[+key[1]] : null;
    if (j) {
      const on = !s.jam.includes(j), was = s.pick, q = ex && on && s.rule === "no_tolls" && j === "river" && !s.jam.length ? { q: { e: "Now there's a traffic jam on the river road: it takes 55 minutes. The card is still No tolls. What will the app say now?", c: "river now takes 55 minutes, and self.strategy is still no_tolls. What will plan() return?" }, opts: [{ e: "Still the river road", c: "Still \"river\"" }, { e: "The motorway: it has the fewest minutes", c: "\"motorway\": the fewest minutes" }, { e: "The village road", c: "\"village\"" }], a: 2, why: { e: "The card still says \"never\" to the motorway. Of the other two, the village road is faster now: 42 against 55.", c: "motorway still costs inf. Of the other two, village is lower now: 42 against 55." } } : ex && on && s.rule === "shortest" ? { q: { e: `There's a traffic jam on the motorway. The card in the app is still Shortest. What will the app say now?`, c: `The motorway's minutes go up by 20, and self.strategy is still shortest. What will plan() return?` }, opts: [{ e: "It puts in the Fastest card by itself", c: "It swaps to fastest by itself first" }, { e: "The village road, as before", c: "\"village\", as before" }, { e: "The river road", c: "\"river\"" }], a: 1, why: { e: "This card never looks at minutes, and the app never picks a card on its own. You choose the card.", c: "shortest reads only km. With Strategy the caller chooses the rule. An object that changes its own behaviour is the State pattern." } } : null;
      s.jam = on ? K.filter(k => k === j || s.jam.includes(k)) : s.jam.filter(k => k !== j); done(s); s.lead = s.pick;
      const sees = s.rule !== "shortest", same = was === s.pick, no = s.rule === "no_tolls" && ROADS[j].toll;
      add([16, 17, 18, RULES[s.rule][1], 19, 20, 21], s, `${on ? `A jam makes the ${NAME[j].toLowerCase()} 20 minutes slower.` : `The jam on the ${NAME[j].toLowerCase()} is gone.`} The app asks the same card again: ${same ? "same answer" : `now it's the ${NAME[s.pick].toLowerCase()}`}. ${!sees ? "This card never looks at minutes." : no ? "This card never takes the motorway anyway." : same ? `For this card, the ${NAME[s.pick].toLowerCase()} is still the best.` : "The card is the same, but the roads aren't."}`,
        `<code>routes["${j}"]["minutes"]</code> is now ${min(s, j)}. <code>plan()</code> runs again with <code>${obj(s)}</code> and returns <code>"${s.pick}"</code>. ${!sees ? "That strategy doesn't read minutes." : no ? "The motorway costs <code>inf</code> there, jam or no jam." : same ? "The lowest cost is still on the same road." : "Same strategy, new data."}`, q);
      return;
    }
    const same = s.rule === (key === "more" || key === "less" ? "my_rule" : key), was = s.pick;
    if (key === "more" || key === "less") { s.w = Math.max(0, Math.min(9, s.w + (key === "more" ? 1 : -1))); s.rule = "my_rule"; } else s.rule = key;
    const [e, c] = idea(s), first = key === "my_rule" && !s.met; if (s.rule === "my_rule") s.met = true;
    if (fast) {
      done(s); s.lead = s.pick;
      add([14, 16, 17, 18, RULES[s.rule][1], 19, 20, 21], s, `${same && key === s.rule ? "That card is in the app already. " : key !== s.rule && !same ? "You change your own card, and it goes into the app. " : ""}${e} ${was === s.pick ? `The app still says ${NAME[s.pick]}.` : `So now the app says ${NAME[s.pick]}, and only the card was changed.`}`,
        `<code>app.use(${obj(s)})</code>. ${c} The same <code>plan()</code> now returns <code>"${s.pick}"</code>.`,
        first ? { q: { e: "The app was built long before you wrote your own card. Can it use the card?", c: "MapApp was written before my_rule. Can plan() use it?" }, opts: [{ e: "Yes, if the card gives a number for each road", c: "Yes, if it takes a road and returns a number" }, { e: "Not until someone changes the app", c: "Not without a new elif in plan()" }, { e: "Only if you throw one of the old cards away", c: "Only if it replaces one of the old functions" }], a: 0, why: { e: "The app asks every card the same question. Any card that can answer it fits in the slot.", c: "plan() only calls self.strategy(r). Everything that can be called that way fits, so you add code and don't edit any." } } : null);
      return;
    }
    s.asked = []; s.pick = null; s.lead = null; s.now = null;
    add([14], s, `You take the old card out and put ${RULES[s.rule][0]} in. ${e}`, `<code>app.use(${obj(s)})</code> replaces one attribute. ${c}`, ex && (key === "shortest" || key === "no_tolls") ? { q: { e: `Now you want ${key === "shortest" ? "the shortest way" : "a way without tolls"}. What has to change inside the app?`, c: `Now you want ${key === "shortest" ? "the shortest route" : "a route without tolls"}. What has to change in MapApp?` }, opts: [{ e: "The part that compares the roads", c: "The loop in plan()" }, { e: "The list of roads", c: "The routes it gets" }, { e: "Only the card in its slot", c: "Only the value of self.strategy" }], a: 2, why: { e: "Comparing works the same for every rule: the lowest number wins. Only the numbers come from somewhere else.", c: "The loop only looks for the lowest cost. How a cost is worked out is the strategy's business." } } : null);
    slow(s, add); finish(s, add);
  }
  const pickq = s => s.rule !== "no_tolls" ? null : { q: { e: `The river road gets ${cost(s, "river")}, the village road ${cost(s, "village")}, and the card says "never" to the motorway. Which road will the app show?`, c: `The costs are inf, ${cost(s, "river")} and ${cost(s, "village")}. What does plan() return?` }, opts: [{ e: "The motorway", c: "\"motorway\"" }, { e: "The river road", c: "\"river\"" }, { e: "The village road", c: "\"village\"" }], a: K.indexOf(s.pick), why: { e: "The app only looks for the lowest number. \"Never\" can't be the lowest.", c: "The loop keeps the lowest cost, and inf is never lower than a number." } };
  const finish = (s, add) => add([21], s, `${RULES[s.rule][0]} likes the ${NAME[s.pick].toLowerCase()} best. The app only picked the lowest number.`, `<code>plan()</code> returns <code>"${s.pick}"</code>. There is no <code>if</code> about fast or short anywhere in <code>MapApp</code>.`, pickq(s));
  // pressed before the example was over: it is finished first, and the learner is told so
  const after = add => { let n = 0; return (l, s, e, c, q) => add(l, s, (n ? "" : "First the example went on to its end. ") + e, (n++ ? "" : "First the example ran to its end. ") + c, q); };
  const outOf = s => s.log.map(x => x.pick), tried = s => s.log.filter(x => x.jam.join() === s.jam.join());
  PLAY({
    id: "lld.strategy",
    name: { e: "Who decides which way is best?", c: "Swap the strategy, keep the caller" },
    aim: { e: "See how one app can choose by different rules, without any change to the app itself.", c: "Swap one function, and the same plan() chooses by another rule." },
    link: { e: "Each card is a strategy: one way to say how good a road is. The app is the caller: it only asks the card in its slot. And you choose the card, from outside.", c: "Each function is a strategy: it takes a road and returns a cost. MapApp is the caller, and app.use() swaps the strategy from outside." },
    story: { e: "Three roads go from home to the lake. The map app has a slot for one <b>rule card</b>, and the card says what \"best\" means.", c: "<code>MapApp</code> holds one <b>strategy</b>: a function that takes a road and returns its cost. <code>plan()</code> keeps the lowest." },
    task: { e: "Find out which road each card chooses, and why.", c: "Find out which road plan() returns with each strategy, and why." },
    press: { e: "Press a card to put it in the app. Press a road to start a traffic jam there, again to end it.", c: "Press a strategy to call app.use(). Press a road to add 20 minutes, again to take them away." },
    watch: { e: "When the app picks another road, look for what has changed: the card, a road, or the app?", c: "When <code>plan()</code> returns another road, look for what has changed: the strategy, the data or <code>MapApp</code>?" },
    got: { e: "The app only asks the card for a number and keeps the lowest. What \"best\" means is written on the card. Swap the card, and the same app chooses by another rule.", c: "<code>plan()</code> only calls <code>self.strategy(r)</code> and keeps the lowest cost. What \"best\" means is in the function you pass in. A new rule is a new function, and <code>MapApp</code> stays as it is." },
    quiz: { q: { e: "You want the shortest road, but never one with a toll. How do you get it without changing the app?", c: "You want the shortest road, but never one with a toll. How do you get it without editing <code>MapApp</code>?" },
      opts: [{ e: "Write one card that says both", c: "Write one function that does both" }, { e: "Put in Shortest, and then No tolls", c: "Call use(shortest), then use(no_tolls)" }, { e: "You can't: it needs a second slot", c: "You can't: plan() needs one more if" }], a: 0,
      why: { e: "The new card says \"never\" to a toll and gives the kilometres of every other road. Two cards don't add up: the second one only pushes out the first.", c: "<code>lambda r: inf if r[\"toll\"] else r[\"km\"]</code> takes a road and returns a number, like the others. <code>use()</code> keeps one strategy, so a second call only replaces the first." } },
    start: { first: ["shortest", "j0"] },
    turn: { inp: { first: ["no_tolls", "j1"] }, e: "Now you don't want to pay any toll, and the jam is on another road. Which road does the app choose each time?", c: "Now the strategy is no_tolls, and river gets slower. What does plan() return each time?" },
    tries: [
      { n: { e: "Straight to No tolls", c: "Swap to no_tolls" }, inp: { first: ["no_tolls"] } },
      { n: { e: "Jams on two roads", c: "Two slow roads" }, inp: { first: ["j0", "j1", "no_tolls"] } },
    ],
    hint: { e: "Press a card to put it in the app. Press a road to start or end a traffic jam there.", c: "Press a strategy to call <code>app.use()</code>. Press a road to add 20 minutes, or take them away." },
    code: R`def fastest(r):
    return r["minutes"]
def shortest(r):
    return r["km"]
def no_tolls(r):
    return inf if r["toll"] else r["minutes"]
def my_rule(weight):
    return lambda r: r["minutes"] + weight * r["toll"]

class MapApp:
    def __init__(self, strategy):
        self.strategy = strategy
    def use(self, strategy):
        self.strategy = strategy
    def plan(self, routes):
        best, low = None, inf
        for name, r in routes.items():
            cost = self.strategy(r)
            if cost < low:
                best, low = name, cost
        return best`,
    run({ first }, add) {
      const s = { rule: "fastest", w: 2, jam: [], asked: [], now: null, lead: null, pick: null, log: [], met: false };
      add([12], s, "The Fastest card is in the app. The app itself has no idea what \"fast\" means: it can only ask the card.", "<code>app = MapApp(fastest)</code>. The function itself is stored, without calling it: no brackets after its name.");
      slow(s, add); finish(s, add);
      first.forEach((k, i) => press(s, k, add, true));
      add(null, s, "In all this, the app itself never changed. It only asked the card in its slot, and kept the road with the lowest number.", "In all this, <code>MapApp</code> never changed. <code>plan()</code> only called <code>self.strategy(r)</code> and kept the lowest cost.");
      return outOf(s);
    },
    act: (s, key, add, inp, { skipped }) => press(s, key, skipped ? after(add) : add, false),
    acts: s => [{ k: "less", more: true, n: { e: "My rule: 1 min less", c: "weight - 1" }, off: s.w === 0 }, { k: "more", more: true, n: { e: "My rule: 1 min more", c: "weight + 1" }, off: s.w === 9 }],
    draw(s, { code }) {
      const at = s.now || s.pick, L = k => s.pick === k || s.now === k ? "on" : s.pick ? "dim" : "", top = Math.max(...K.map(k => cost(s, k) || 0));
      const node = (k, y) => ({ k, x: 180, y, v: code ? k : NAME[k], box: true, bw: 100, tap: "j" + K.indexOf(k), lbl: `${NAME[k]}: ${s.jam.includes(k) ? "end the traffic jam" : "start a traffic jam"}`, sub: `${min(s, k)} min${s.jam.includes(k) ? " (jam)" : ""} · ${ROADS[k].km} km${ROADS[k].toll ? ` · toll ${ROADS[k].toll}${code ? "" : " coins"}` : ""}`, cls: L(k) === "on" ? "on" : "" });
      return [
        { t: "cells", can: code ? "Press a strategy to use it" : "Press a card to put it in the app", cap: code ? `app.strategy = ${obj(s)}` : `Rule cards. In the app now: ${RULES[s.rule][0]}`, items: Object.keys(RULES).map(k => ({ v: code ? k : RULES[k][0], k, pic: code ? undefined : PIC[k], tap: k, lbl: `Put in the app: ${RULES[k][0]}`, sub: k === "my_rule" ? (code ? `weight ${s.w}` : `coin = ${s.w} min`) : k === "fastest" ? "minutes" : k === "shortest" ? "km" : code ? "toll: inf" : "toll: never", cls: s.rule === k ? "on" : "" })) },
        { t: "graph", can: code ? "Press a road for 20 minutes more" : "Press a road for a traffic jam", cap: code ? "routes" : "Three roads to the lake", h: 180, mw: 470, alt: "Three roads from home to the lake", nodes: [{ k: "home", x: 34, y: 82, v: code ? "home" : "Home", box: true, pic: code ? undefined : "house" }, { k: "lake", x: 326, y: 82, v: code ? "lake" : "Lake", box: true, pic: code ? undefined : "lake" }, node("motorway", 22), node("river", 82), node("village", 142), ...[["m", 22], ["v", 142]].flatMap(([n, y]) => [["1", 92], ["2", 268]].map(([i, x]) => ({ k: n + i, x, y, v: "", r: 1 })))],
          edges: K.flatMap(k => (k === "river" ? ["home", k, "lake"] : ["home", k[0] + "1", k, k[0] + "2", "lake"]).map((a, i, A) => ({ a, b: A[i + 1], cls: L(k) })).slice(0, -1)) },
        { t: "bars", more: true, cap: code ? `cost from ${obj(s)}: the lowest wins` : `What the card answers${s.rule === "my_rule" ? " (minutes + toll)" : ""}: the lowest wins`, max: Math.max(65, top), items: K.map(k => { const c = cost(s, k), known = s.asked.includes(k); return { k, n: code ? k : NAME[k], v: known ? c || 0 : 0, show: !known ? "not asked" : c === null ? (code ? "inf" : "never") : c + " " + unit(s), cls: s.pick === k ? "ok" : s.now === k ? "on" : s.lead === k ? "seen" : "" }; }) },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "With no jams at all, get each of the three roads chosen once. Change only the card", c: "With no jams, make plan() return all three roads, one after another" }, hint: { e: "End the jam on the motorway first. Which road is best for each of the three cards?", c: "Take the 20 minutes off the motorway first. What does each strategy return then?" }, how: { e: "It ends the jam and tries the cards. Shortest takes the village road, No tolls the river road, and Fastest the motorway: three cards, three answers.", c: "It ends the jam and swaps the strategy: shortest returns village, no_tolls returns river, fastest returns motorway. MapApp is never edited." },
        ok: x => x.acts.length > 0 && !x.s.jam.length && new Set(tried(x.s).map(e => e.pick)).size === 3, by: { acts: ["j0", "no_tolls", "fastest"] } },
      { n: { e: "Make Fastest, Shortest and No tolls agree on the same road, and try all three", c: "Set the jams so that fastest, shortest and no_tolls return the same road. Run all three" }, hint: { e: "Shortest always takes the village road. How could that road be the best in minutes, too?", c: "shortest always returns village. How could village have the fewest minutes, too?" }, how: { e: "It adds a jam on the river road. Now the village road has the fewest minutes (42), the fewest kilometres and no toll, so all three cards choose it.", c: "It slows down river, too. Now village has the fewest minutes (42), the fewest km and no toll, so all three functions make it the lowest." },
        ok: x => { const L = tried(x.s).filter(e => e.rule !== "my_rule"); return x.acts.length > 0 && new Set(L.map(e => e.rule)).size === 3 && new Set(L.map(e => e.pick)).size === 1; }, by: { acts: ["j1", "fastest", "no_tolls"] } },
      { n: { e: "Jam on the river road only: find where My rule just stops taking the motorway", c: "Jam on river only: find the lowest weight at which my_rule avoids the motorway" }, hint: { e: "Press \"My rule: 1 min more\" and compare the motorway's points with the 42 of the village road.", c: "Press weight + 1 and compare the motorway's cost with the 42 of village." }, how: { e: "It moves the jam, then makes toll count more. At 4 minutes a coin, the motorway gets 25 + 4 × 4 = 41. At 5 it gets 45, and the village road with 42 wins.", c: "It moves the jam, then raises the weight. At 4 the motorway costs 25 + 4 * 4 = 41. At 5 it costs 45, so village with 42 is lower." },
        ok: x => { const s = x.s, L = tried(s).filter(e => e.rule === "my_rule"); return s.jam.join() === "river" && s.rule === "my_rule" && s.pick !== "motorway" && L.some(e => e.w === s.w - 1 && e.pick === "motorway"); }, by: { acts: ["j0", "j1", "more", "more", "more"] } },
    ],
    think: ["Listen for \"there are <b>different ways</b> to do this, and more will come\": prices, sorting, choosing a parking spot.", "Split it in two: the part that is <b>always the same</b> (compare, keep the lowest) and the part that <b>changes</b> (what counts as good).", "All the rules must take the same thing and give back the same kind of thing. Then the caller never has to ask which rule it has.", "In Python a function is often enough. To choose by name, keep the functions in a dict. Use a class when a rule needs several methods."],
    life: ["Map apps let you avoid tolls or motorways for the same trip.", "Online shops sort the same products by price, by rating or by newest.", "<code>sorted(words, key=len)</code> in Python: <code>sorted</code> does the work, and your function says what counts."],
    map: [["The app", "<code>MapApp</code>, the caller"], ["The slot", "<code>self.strategy</code>"], ["A rule card", "A strategy: here, a function"], ["Swapping the card", "<code>app.use(shortest)</code>"], ["The number the card gives for a road", "<code>cost = self.strategy(r)</code>"], ["How bad a toll is for you", "<code>weight</code>, fixed when the strategy is made"]],
    limit: "A real map app doesn't have three finished roads to compare. It searches a network of millions of small ones, but the rule for what a road costs can be swapped in the same way. The minutes here are made up.",
    pre: `from math import inf\nroutes = ${JSON.stringify(ROADS)}\njams = set()\ndef jam(k):\n    routes[k]["minutes"] += -${JAM} if k in jams else ${JAM}\n    jams.symmetric_difference_update({k})`,
    py: ({ first }, acts) => { let w = 2; return `app = MapApp(fastest)\nRESULT = [app.plan(routes)]\n` + first.concat(acts).map(k => { if (k[0] === "j") return `jam("${K[+k[1]]}")`; if (k === "more" || k === "less") w = Math.max(0, Math.min(9, w + (k === "more" ? 1 : -1))); return `app.use(${k in RULES && k !== "my_rule" ? k : `my_rule(${w})`})`; }).map(l => l + "\nRESULT.append(app.plan(routes))").join("\n"); },
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
}
// ==== lld.observer ====
// Observer: a baker with a phone list. Press people to join or leave, then ring everyone, and see who breaks the round for the others.
(() => {
  // everyday name, name in code, what is special about them
  const WHO = { A: ["Ana", "email", "", ""], B: ["Ben", "sms", "bad phone", "raises"], C: ["Cho", "once", "once only", "once only"], D: ["Dev", "push", "", ""] }, IDS = Object.keys(WHO);
  const FACE = { A: "woman", B: "man", C: "person", D: "boss" };
  const E = k => WHO[k][0], C = k => `<code>${WHO[k][1]}</code>`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], cd = (k, n) => k + (n === 1 ? "" : "s");
  // line numbers in the two versions of the code: loop, call, bodies of the four observers
  const LN = { simple: { loop: [9], call: [10], A: 14, B: 16, C: [18, 19], D: 21 }, careful: { loop: [9], call: [10, 11], fail: [12, 13], A: 17, B: 19, C: [21, 22], D: 24 } };
  const START = ["A", "pub", "B", "D", "pub"];

  function press(s, key, add, inp, ex) {
    const safe = inp.how === "careful", L = LN[inp.how]; s.msgs = null; s.i = null; s.copy = null; s.now = null; s.miss = [];
    if (key !== "pub") {
      const on = s.subs.includes(key), end = s.subs[s.subs.length - 1] === key, late = ex && !on && s.n === 1 && s.subs.length === 1;
      s.subs = on ? s.subs.filter(k => k !== key) : s.subs.concat(key); s.now = key;
      add(on ? [7] : [5], s, on ? `${E(key)} crosses their name off the list. ${!s.subs.length ? "Now the list is empty." : end ? "The others stay where they are." : "Everyone after that moves up one place."}` : `${E(key)} writes their number on the list, in place ${s.subs.length}. ${late ? "Too late for this morning's bread: only calls from now on count." : key === "B" ? "The baker can't see that this phone is broken." : key === "C" ? "Cho wants one call only, and will cross the name off then." : "That's all the baker needs to know."}`,
        on ? `<code>unsubscribe(${WHO[key][1]})</code> takes the function out of <code>self.subs</code>. ${!s.subs.length ? "The list is empty now." : end ? "It was the last one, so no index changes." : "Later ones move up one index."}` : `<code>subscribe(${WHO[key][1]})</code> adds the function to <code>self.subs</code>. ${late ? "Past events aren't stored, so it only gets new ones." : key === "B" ? "Nobody checks whether it works." : key === "C" ? "It will unsubscribe itself when it's called." : "The publisher knows nothing else about it."}`,
        late ? { q: { e: `The bread came out before ${E(key)} joined. Will ${E(key)} still hear about it?`, c: `The first publish() is over. What does ${WHO[key][1]} get when it subscribes now?` }, opts: [{ e: "Yes, the baker catches up at once", c: "The first event, right away" }, { e: "Yes, together with the next news", c: "Both events, at the next publish()" }, { e: "No, only later news", c: "Only events from now on" }], a: 2, why: { e: "The list says who to call next time. It doesn't remember what was said before.", c: "publish() calls whoever is in the list at that moment, and keeps no history." } } : null);
      return;
    }
    s.n++; const all = s.subs.slice(), got = []; s.last = { all, got, how: inp.how };
    if (safe) s.copy = all;
    if (!all.length) { add(L.loop, s, "Fresh bread, but the list is empty. The baker calls nobody, and that's no problem at all.", "<code>self.subs</code> is empty, so the loop does nothing. A publisher works with no observers too."); return; }
    add(L.loop, s, `Fresh bread! The baker ${safe ? "takes a photo of the list and works from the photo" : "goes down the list with a finger"}. ${all.length === 1 ? "One name is on it." : `${all.length} names are on it.`}`, safe ? `<code>list(self.subs)</code> makes a copy, so changes to <code>self.subs</code> can't disturb this loop.` : `<code>publish()</code> loops over <code>self.subs</code> itself, not over a copy.`,
      ex && !safe && all.length === 1 && all[0] === "D" ? { q: { e: "The bread is ready, and only Dev is on the list. Ana, Ben and Cho like warm bread too. Who will the baker call?", c: "self.subs holds only push. email, sms and once exist, too. What does publish() call?" }, opts: [{ e: "All four", c: "All four functions" }, { e: "Only Dev", c: "Only push" }, { e: "Nobody, one name isn't enough", c: "Nothing, one observer isn't enough" }], a: 1, why: { e: "The baker goes by the list and by nothing else. Whoever wants a call has to sign up.", c: "The loop runs over self.subs and knows nothing else. Whoever wants the event has to subscribe." } } : null);
    let shifted = null;
    for (let i = 0; i < (safe ? all : s.subs).length; i++) {
      const k = (safe ? all : s.subs)[i], next = (safe ? all : s.subs)[i + 1]; s.i = i; s.now = k; s.msgs = [{ k: `m${s.n}-${i}`, a: "pub", b: k, cls: k === "B" ? "bad" : "", stop: k === "B" ? .6 : undefined }];
      const skip = shifted ? [`The finger goes on to place ${i + 1}, so ${E(shifted)} is passed over. `, `Index ${i} comes next, so ${C(shifted)} is skipped. `] : ["", ""]; shifted = null;
      if (k === "B") {
        const q = ex && !safe && !next && got.length > 1 ? { q: { e: `Next is Ben, and Ben's phone is broken. Ben is the last on the list. Who misses the news this time?`, c: `sms is next, and it raises an exception. It is the last one in self.subs. Who doesn't get the event this time?` }, opts: [{ e: "Everyone on the list", c: "All the observers" }, { e: `${and(got.map(E))}`, c: and(got.map(x => WHO[x][1])) }, { e: "Only Ben", c: "Only sms" }], a: 2, why: { e: `${and(got.map(E))} had their call before the baker stopped. Nobody comes after Ben.`, c: "The calls before it have been made already, and nothing comes after it." } } : ex && next ? { q: { e: `Next is Ben, and Ben's phone is broken. ${E(next)} comes after Ben. What happens to ${E(next)}?`, c: `sms is next, and it raises an exception. What happens to ${WHO[next][1]}, which comes after it?` }, opts: safe ? [{ e: `${E(next)} is called as usual`, c: "It is called as usual" }, { e: `${E(next)} waits until Ben's phone works`, c: "It waits until sms works" }, { e: `${E(next)} isn't called`, c: "It is never called" }] : [{ e: `${E(next)} gets the call instead of Ben`, c: "It is called twice" }, { e: `${E(next)} is called as usual`, c: "It is called as usual" }, { e: `${E(next)} isn't called`, c: "It is never called" }], a: safe ? 0 : 2, why: safe ? { e: "The baker writes down that it failed and dials the next number. One bad phone is nobody else's problem.", c: "The exception is caught inside the loop, so the loop goes on with the next observer." } : { e: "This baker has no plan for a failed call and stops. One bad phone spoils it for everyone after it.", c: "Nothing catches the exception, so it leaves the loop and publish() too." } } : null;
        if (safe) { s.sent.push("sms failed"); add([...L.call, L.B, ...L.fail], s, skip[0] + "Ben's phone only crackles. The baker makes a note of it and goes on with the next name.", skip[1] + "<code>sms</code> raises an error. <code>except</code> catches it here, one observer at a time, and the loop goes on.", q); continue; }
        s.sent.push("stopped"); s.miss = s.subs.filter(x => !got.includes(x)); const rest = s.subs.slice(i + 1);
        add([...L.call, L.B], s, `${skip[0]}Ben's phone only crackles. The baker has no plan for that and stops${rest.length ? `, so <b>${and(rest.map(E))}</b> never ${rest.length > 1 ? "hear" : "hears"} about the bread` : ". Luckily nobody came after Ben"}.`,
          `${skip[1]}<code>sms</code> raises, nothing catches it, and <code>publish()</code> ends in the middle. ${rest.length ? `<b>${and(rest.map(x => WHO[x][1]))}</b> ${rest.length > 1 ? "are" : "is"} never called.` : "It was the last one, so nobody else is hurt."}`, q); return;
      }
      got.push(k); s.got[k]++; s.sent.push(WHO[k][1]);
      if (k === "C") {
        s.subs = s.subs.filter(x => x !== "C"); if (!safe && next) shifted = next;
        add([...L.call, ...L.C], s, `${skip[0]}Cho is told, and crosses the name off at once. ${safe ? "The photo stays as it was, so nobody gets lost." : next ? `Everyone after that moves up: ${E(next)} is now in place ${i + 1}, where the finger is.` : "Nobody comes after, so nothing else moves."}`, `${skip[1]}<code>once</code> unsubscribes itself while the loop is running. ${safe ? "Only <code>self.subs</code> gets shorter. The loop reads its copy." : next ? `The list gets shorter, and ${C(next)} slides to index ${i}.` : "It was the last one, so nothing slides."}`);
      } else add([...L.call, L[k]], s, `${skip[0]}${E(k)} hears about the bread. ${s.got[k] > 1 ? "Whoever stays on the list is called every time." : k === "A" ? "What Ana does with the news is up to Ana." : "The baker says the same words to everyone."}`, `${skip[1]}<code>fn(event)</code> calls ${C(k)}. ${s.got[k] > 1 ? "It stays subscribed, so it gets every event." : k === "A" ? "The publisher doesn't know that this one sends mail." : "Same call for everyone: no <code>if</code> about who it is."}`);
    }
    s.now = null; s.msgs = null; s.i = safe ? null : s.subs.length; s.miss = all.filter(k => !got.includes(k)); if (safe) s.copy = null;
    const m = s.miss.filter(k => k !== "B" || !safe);
    add(L.loop, s, m.length ? `The finger is past the end of the list. <b>${and(m.map(E))}</b> moved up a place at the wrong moment and never got a call.` : s.miss.length ? "The round is finished. Everyone on the list with a working phone knows." : `The round is finished. The baker never had to know who they are or what they do with the news.`,
      m.length ? `The loop is over. ${and(m.map(C))} was in the list the whole time and was still <b>skipped</b>. Looping over a copy prevents that.` : s.miss.length ? "Every observer was called. One failed, and the others didn't notice." : `The loop is over. New observers can join without a change to <code>Publisher</code>.`,
      shifted ? { q: { e: `Cho's name is gone and ${E(shifted)} moved up into that place. Who does the baker call next?`, c: `once removed itself, and ${WHO[shifted][1]} slid into its index. Who is called next?` }, opts: [{ e: `${E(shifted)}, of course`, c: WHO[shifted][1] }, { e: "Nobody: the finger moves on", c: "Nobody: the loop goes to the next index" }, { e: "Cho again", c: "once, a second time" }], a: 1, why: { e: `The finger goes to the next place, and ${E(shifted)} is already one place before it.`, c: `The loop counts indexes. It is done with this one, and ${WHO[shifted][1]} now sits there.` } } : null);
  }
  // pressed before the example was over: it is finished first, and the learner is told so
  const after = add => { let n = 0; return (l, s, e, c, q) => add(l, s, (n ? "" : "First the example went on to its end. ") + e, (n++ ? "" : "First the example ran to its end. ") + c, q); };
  const outOf = s => [s.sent, s.subs.map(k => WHO[k][1])], tail = `
shop, sent = Publisher(), []
def email(event):
    sent.append("email")
def sms(event):
    raise RuntimeError("provider is down")
def once(event):
    sent.append("once")
    shop.unsubscribe(once)
def push(event):
    sent.append("push")`;
  const head = R`class Publisher:
    def __init__(self):
        self.subs = []
    def subscribe(self, fn):
        self.subs.append(fn)
    def unsubscribe(self, fn):
        self.subs.remove(fn)
    def publish(self, event):
`;
  PLAY({
    id: "lld.observer",
    name: { e: "How does everyone hear about the fresh bread?", c: "One publisher, many observers" },
    aim: { e: "See how a sender reaches everyone who signed up, without knowing them.", c: "See how publish() reaches every function on a list, and what one failing observer does." },
    link: { e: "The baker is the publisher, the people on the list are the observers, and signing up is subscribing. The baker only goes down the list and never knows what they do with the news.", c: "Publisher holds a list of functions. subscribe() adds one, and publish() calls each of them. When an observer joins, the publisher's code stays the same." },
    story: { e: "The baker has a list of people who want warm bread. When it comes out of the oven, the baker calls them in order.", c: "<code>Publisher</code> keeps a list of functions, and <code>publish()</code> calls each of them. One of the four fails, one unsubscribes itself." },
    task: { e: "Find out who hears about the bread each time, and who doesn't.", c: "Find out which functions get the event each time, and which don't." },
    press: { e: "Press a person to put them on the list or take them off. Press the baker to call the list.", c: "Press an observer to subscribe or unsubscribe it. Press shop to call publish()." },
    watch: ({ first }) => first[0] === "pub" ? { e: "What does the baker do when the bread is ready and nobody is on the list?", c: "What does <code>publish()</code> do while <code>self.subs</code> is still empty?" }
      : { e: "The finger on the list. Does everyone whose name is there get a call?", c: "The pointer <code>fn</code> under the list. Does every function in it get its call?" },
    got: ({ how, first }) => first[0] === "pub" ? { e: "A list with nobody on it is no problem: the baker calls nobody. Anyone can join later, without any change to the baker, and then hears what is new from that moment on.", c: "An empty list is no problem: the loop runs zero times. Any function can subscribe later, without any change to <code>Publisher</code>, and then gets only new events." }
      : how === "careful" ? { e: "The baker only needs a list, so anyone can join or leave. A failed call is noted, and the round follows a copy of the list. So one person's trouble never costs another person the news.", c: "<code>publish()</code> only needs a list of functions. It loops over a copy and catches errors one call at a time. So an observer that fails or leaves can't take the event away from the others." }
      : first.includes("B") ? { e: "The baker only needs a list, so anyone can join without any change to the baker. But one failed call ends the round for everyone after it, unless the baker has a plan for that.", c: "<code>publish()</code> only needs a list of functions, so new ones can join without any change to it. But one exception ends the loop for all that come after, unless it's caught for each call." }
      : { e: "The baker only needs a list, so anyone can join or leave. But if someone leaves in the middle of a round, the next one is passed over, unless the baker works from a copy of the list.", c: "<code>publish()</code> only needs a list of functions. But if one unsubscribes during the loop, the next slides into its index and is skipped, unless the loop runs over a copy." },
    quiz: { q: { e: "Ten names are on the list. The third person talks to the baker for 20 minutes. What does that mean for the seven who come next?", c: "Ten functions are subscribed to this <code>publish()</code>. The third one needs 5 seconds. What does that mean for the seven after it?" },
      opts: [{ e: "Nothing: each has their own phone", c: "Nothing: each one runs on its own" }, { e: "They are left out this time", c: "They are skipped this time" }, { e: "They hear it 20 minutes later", c: "They are called 5 seconds later" }], a: 2,
      why: { e: "The baker makes one call after the other, so a long call holds up everyone behind it. With a written message for each person, nobody would have to wait for anybody.", c: "The loop makes one call after the other and waits until each one returns. Larger systems put the event in a queue, so a slow observer holds up only itself." } },
    start: { how: "simple", first: START },
    inputs: [{ k: "how", n: { e: "The baker", c: "publish()" }, t: "pick", opts: [["simple", { e: "Just calls", c: "Simple" }], ["careful", { e: "Is careful", c: "Careful" }]] }],
    turn: { inp: { how: "simple", first: ["D", "pub", "A", "B", "pub"] }, e: "Now Dev signs up first, and Ben comes last on the list. Who hears about the bread?", c: "Now push subscribes first, and sms is the last one in the list. Who gets the event?" },
    tries: [
      { n: { e: "Cho leaves in the middle", c: "Unsubscribe mid-loop" }, inp: { how: "simple", first: ["C", "D", "pub"] } },
      { n: { e: "Careful, with all four", c: "Careful, all four" }, inp: { how: "careful", first: ["A", "B", "C", "D", "pub"] } },
      { n: { e: "Empty list", c: "No observers" }, inp: { how: "simple", first: ["pub", "A"] } },
    ],
    hint: { e: "Press a person to put them on the list or take them off. Press Fresh bread to call.", c: "Press an observer to subscribe or unsubscribe it. Then call <code>publish()</code>." },
    code: ({ how }) => head + (how === "careful" ? R`        for fn in list(self.subs):
            try:
                fn(event)
            except Exception:
                sent.append(fn.__name__ + " failed")
` : R`        for fn in self.subs:
            fn(event)
`) + tail,
    run(inp, add) {
      const s = { subs: [], got: { A: 0, B: 0, C: 0, D: 0 }, sent: [], n: 0, i: null, now: null, copy: null, msgs: null, miss: [], last: null };
      add([3], s, "Nobody is on the list yet. The baker won't go looking for people: whoever wants news has to sign up.", "<code>self.subs</code> starts empty. Observers have to come to the publisher, not the other way round.");
      for (const k of inp.first) press(s, k, add, inp, true);
      if (s.sent[s.sent.length - 1] === "stopped") { s.msgs = null; s.now = null; add(null, s, "So anyone can join the list, and the baker works as before. But one failed call ends the round for everybody after it.", "So any function can join the list, and <code>Publisher</code> stays as it is. But one exception that nobody catches ends the loop for all that come after."); }
      return outOf(s);
    },
    act: (s, key, add, inp, { skipped }) => press(s, key, skipped ? after(add) : add, inp, false),
    acts: () => [{ k: "pub", n: { e: "Fresh bread!", c: "publish()" }, ic: "speak" }],
    draw(s, { code }) {
      const nm = k => WHO[k][code ? 1 : 0], Y = code ? { A: 22, B: 82, C: 142, D: 202 } : { A: 26, B: 80, C: 134, D: 188 }, on = k => s.subs.includes(k), list = s.copy || s.subs;
      const calls = k => [WHO[k][code ? 3 : 2], s.miss.includes(k) && !(s.copy && k === "B") ? "missed it" : `${s.got[k]} ${cd("call", s.got[k])}`].filter(Boolean).join(", ");
      return [
        { t: "graph", can: code ? "Press one to subscribe or unsubscribe it" : "Press a person to add them or take them off", h: code ? 240 : 218, mw: 470, alt: "The publisher and four people who can sign up", nodes: [{ k: "pub", x: 56, y: code ? 112 : 104, v: code ? "shop" : "Baker", box: true, bw: 74, pic: code ? undefined : "cook", pw: 56, tap: "pub", lbl: code ? "Call publish()" : "Fresh bread: call the list", cls: s.i !== null && s.now ? "on" : "" },
          ...IDS.map(k => ({ k, x: code ? 262 : 226, y: Y[k], v: nm(k), box: true, bw: 88, pic: code ? undefined : FACE[k], pw: 44, lab: "right", sub: calls(k), tap: k, lbl: `${on(k) ? "Take off the list" : "Put on the list"}: ${nm(k)}`, cls: s.miss.includes(k) ? "bad" : s.now === k ? "on" : on(k) ? "seen" : "" }))],
          edges: IDS.filter(k => on(k) || s.now === k && s.msgs).map(k => ({ a: "pub", b: k, dir: true, cls: s.now === k ? "on" : "" })), msgs: (s.msgs || []).map(m => ({ ...m, v: code ? "event" : "bread" })) },
        s.copy ? { t: "cells", k: "copy", half: true, cap: code ? "list(self.subs), the copy" : "The photo of the list", idx: code, items: s.copy.map(k => ({ v: nm(k), k: "c" + k, cls: s.now === k ? "on" : "" })), ptr: { [code ? "fn" : "finger"]: s.i } } : null,
        { t: "cells", k: "subs", half: !!s.copy, more: !!s.copy, cap: code ? "self.subs" : "The list, in the order people joined", idx: code, items: s.subs.map(k => ({ v: nm(k), k, cls: s.miss.includes(k) ? "bad" : s.now === k ? "on" : "" })), ptr: s.copy ? undefined : { [code ? "fn" : "finger"]: s.i !== null && s.i <= s.subs.length ? s.i : null }, empty: code ? "[]" : "nobody" },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Get the news to Dev although Ben comes before Dev on the list", c: "Get the event to push although sms comes before it in self.subs" }, hint: { e: "Ben's phone stays broken. What must the baker do differently?", c: "sms will always raise. What must publish() do with the exception?" }, how: { e: "It makes the baker careful. The failed call to Ben is noted, and the baker goes on with the next name. So Dev hears the news too.", c: "It switches to the careful version. except catches the error of sms inside the loop, so the loop goes on and push is called." },
        ok: x => { const l = x.s.last; return !!l && x.s.sent[x.s.sent.length - 1] !== "stopped" && l.all.includes("B") && l.all.indexOf("B") < l.all.indexOf("D") && l.got.includes("D"); }, by: { inp: { how: "careful", first: START } } },
      { n: { e: "The baker just calls, and all four are on the list. Still, let Ana, Cho and Dev all hear the news", c: "Simple version, all four subscribed: get email, once and push all called" }, hint: { e: "A failed call harms only the people who come after it. Where on the list does Ben do the least harm?", c: "An exception harms only the observers after it. Where in self.subs does sms do the least harm?" }, how: { e: "It takes Ben off the list and puts Ben back at the very end, behind Cho. Nobody comes after Ben now, so the other three have their call.", c: "It moves sms to the end, behind once. Nothing comes after sms now, so email, push and once have all been called." },
        ok: x => { const l = x.s.last; return !!l && l.how === "simple" && l.all.length === 4 && l.got.length === 3; }, by: { acts: ["B", "C", "B", "pub"] } },
      { n: { e: "The baker just calls, and Ben is not on the list. Make somebody miss the news anyway", c: "Simple version without sms: make an observer in the list get skipped" }, hint: { e: "Cho leaves the list during the round. What happens to the place of the next person?", c: "once removes itself during the loop. What happens to the index of the next function?" }, how: { e: "It puts Cho in front of Dev. Cho is called and leaves, so Dev moves up to the place where the finger already is. The finger goes on, and Dev gets no call.", c: "It puts once before push. once removes itself, so push slides to an index the loop has done already, and is skipped." },
        ok: x => { const l = x.s.last; return !!l && l.how === "simple" && !l.all.includes("B") && l.got.length < l.all.length && x.s.miss.length > 0; }, by: { acts: ["B", "D", "C", "D", "pub"] } },
    ],
    think: ["Ask: would the sender have to be changed each time <b>somebody new</b> wants to know? Then let them sign up instead.", "Before you add an observer, ask what happens if it <b>fails</b>, if it is <b>slow</b>, and if it <b>leaves</b> while you are calling.", "Don't build on the order of the list. An observer that needs another one to go first isn't independent.", "Whoever signs up must be able to sign off. Forgotten observers stay in memory and keep getting calls."],
    life: ["Following a video channel: it announces a new video once, and doesn't know what you do with that.", "A button on a web page: several parts of the page can listen for the same click.", "Webhooks: a payment service sends a message to the addresses that signed up for it."],
    map: [["The baker", "The publisher (subject)"], ["The list of numbers", "<code>self.subs</code>"], ["A person on the list", "An observer: here, a function"], ["\"Fresh bread!\"", "<code>publish(event)</code>"], ["Noting a failed call and going on", "<code>try</code> / <code>except</code> inside the loop"], ["Working from a photo of the list", "<code>for fn in list(self.subs)</code>"]],
    limit: "Here a call takes no time. In this simple form a slow observer makes everyone after it wait, just as a long phone call would. Larger systems put the news in a queue, and each observer works at its own speed.",
    pre: "def step(f, *a):\n    try:\n        f(*a)\n    except RuntimeError:\n        sent.append('stopped')",
    py: ({ first }, acts) => { const out = []; for (const k of first.concat(acts)) out.push(k === "pub" ? "step(shop.publish, 'bread')" : `(shop.unsubscribe if ${WHO[k][1]} in shop.subs else shop.subscribe)(${WHO[k][1]})`); return "shop = Publisher()\n" + out.join("\n") + "\nRESULT = [sent, [f.__name__ for f in shop.subs]]"; },
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
