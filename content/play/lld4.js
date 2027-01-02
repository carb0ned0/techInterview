// ==== lld.chess ====
{
// A chess referee: first how a piece moves, then the rule every piece shares. A move is played on a copy, and refused if the own king stands under attack there.
(() => {
  const N = 6, ST = [[1, 0], [-1, 0], [0, 1], [0, -1]], SL = [[1, 1], [1, -1], [-1, 1], [-1, -1]], JU = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
  const KIND = { K: ["King", ST.concat(SL), false, "one step in any direction"], R: ["Rook", ST, true, "straight, as far as the way is free"], B: ["Bishop", SL, true, "slanted, as far as the way is free"], N: ["Knight", JU, false, "two squares straight and one to the side, and it may jump"] };
  const POS = {
    pin: { board: { 52: "WK", 32: "WR", 45: "WN", "02": "BR", 24: "BB", "05": "BK" }, first: ["52", "32", "34", "22"] },
    check: { board: { 50: "WK", 22: "WB", 13: "WR", 55: "BR", 20: "BN", "05": "BK" }, first: ["50"] },
    last: { board: { 20: "WK", 35: "WR", "00": "BK" }, first: ["35"] },
  };
  const SIDE = { W: "White", B: "Black" }, foe = c => c === "W" ? "B" : "W", nm = p => KIND[p[1]][0].toLowerCase(), full = p => SIDE[p[0]].toLowerCase() + " " + nm(p), Up = t => t[0].toUpperCase() + t.slice(1);
  const sq = k => "abcdef"[k[1]] + (N - k[0]), py = k => `(${k[0]}, ${k[1]})`, pyL = L => "[" + L.map(py).join(", ") + "]", and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const where = (b, p) => Object.keys(b).find(k => b[k] === p);
  const moves = (b, k) => { const [, D, slides] = KIND[b[k][1]], out = []; for (const [dr, dc] of D) { let y = +k[0] + dr, x = +k[1] + dc; while (y >= 0 && y < N && x >= 0 && x < N) { const o = b["" + y + x]; if (o && o[0] === b[k][0]) break; out.push("" + y + x); if (o || !slides) break; y += dr; x += dc; } } return out.sort(); };
  const attackers = (b, c) => { const K = where(b, c + "K"); return Object.keys(b).filter(k => b[k][0] !== c && moves(b, k).includes(K)).map(k => b[k]); };
  const after = (b, a, z) => { const n = { ...b }; delete n[a]; n[z] = b[a]; return n; };
  const legal = (b, k) => moves(b, k).filter(z => !attackers(after(b, k, z), b[k][0]).length);
  const stuck = (b, c) => !Object.keys(b).some(k => b[k][0] === c && legal(b, k).length);
  const ask = (s, k, q) => { if (s.asked.includes(k)) return null; s.asked.push(k); return q; };
  const out = s => s.log;

  function press(s, key, add) {
    s.trial = null; s.fresh = "";
    if (key === "undo") {
      s.sel = ""; s.can = []; s.no = null;
      if (!s.past.length) { s.log.push("nothing"); s.say = ["Nothing to take back", "nothing to undo", ""]; add(null, s, "No move has been made yet, so there's nothing to take back. Press a piece to begin.", "The history is empty. Press one of the pieces whose turn it is."); return; }
      const [b, t] = s.past.pop(); s.board = b; s.turn = t; s.over = ""; s.log.push("undo"); s.say = [`${SIDE[t]} to move`, `turn "${t}"`, ""];
      add(null, s, `The last move is taken back. It's ${SIDE[t]}'s turn again.`, `Every move made a new board, so the old one is still there. Going back is just using it again.`); return;
    }
    const p = s.board[key], T = s.turn, P = SIDE[T];
    if (p && p[0] === T) {
      s.sel = key; s.can = moves(s.board, key); s.no = null; const n = s.can.length, L = legal(s.board, key), bad = n - L.length, king = p[1] === "K", cls = KIND[p[1]][0];
      s.log.push([s.can.map(k => [+k[0], +k[1]]), L.map(k => [+k[0], +k[1]])]); s.say = n ? [`${n} ${n === 1 ? "square" : "squares"} by its own rule`, `moves: ${n}`, ""] : ["It can't go anywhere", "moves: 0", "bad"];
      add(n ? [4, 5, 6, 7, 9] : [4], s, `The ${full(p)} moves ${KIND[p[1]][3]}. ${n ? `This is only its <b>own</b> rule. It says nothing yet about ${king ? "danger on those squares" : "keeping the king safe"}.` : "But every way is blocked, so it has to stay."}`, `<code>${cls}.moves()</code> gives ${n} ${n === 1 ? "square" : "squares"}. The loop is the same for every piece, only <code>DIRS</code> and <code>SLIDES</code> differ.`);
      if (!n) return;
      const opts = [0, bad, n].filter((v, i, a) => a.indexOf(v) === i), o = opts.length === 3 ? opts : bad === n ? [0, 1, n].filter((v, i, a) => a.indexOf(v) === i) : [0, n];
      const q = bad && o.length > 1 ? ask(s, king ? "king" : "other", { q: { e: `The ${full(p)} can reach ${n} ${n === 1 ? "square" : "squares"}. How many of them will the referee refuse?`, c: `moves() gave ${n} ${n === 1 ? "square" : "squares"}. For how many does try_move() return None?` }, opts: o.map(v => v === 0 ? { e: "None, it moves correctly", c: "0, they all come from moves()" } : v === n ? `All ${n}` : `${v} of them`), a: o.indexOf(bad), why: !king && attackers(s.board, T).length ? { e: "The king is under attack right now. Only a move that ends the attack is allowed.", c: "The king is in check already. A move is legal only if in_check() is False after it: block, or capture." } : king ? { e: "A king may never step onto a square that the other side attacks.", c: "in_check() looks at the board after the step. If an enemy piece can reach the king there, the step is illegal." } : { e: "This piece also protects its king. If it leaves the line, the way to the king is open.", c: "The piece is pinned. Its own moves() can't see that, so the shared check has to find it." } }) : null;
      s.no = s.can.filter(k => !L.includes(k)); s.say = [L.length ? `${L.length} allowed, ${bad} refused` : "No move is allowed", `legal: ${L.length} of ${n}`, L.length ? "" : "bad"];
      add([26, 27, 28, 18, 19], s, bad ? `The referee tries each square in their head and asks: is the ${full(T + "K")} under attack <b>afterwards</b>? ${bad === n ? "It always is, so nothing here is allowed." : `On ${bad} of them it is, so ${bad === 1 ? "that one is" : "those are"} crossed out.`}${king || attackers(s.board, T).length ? "" : ` There, the ${nm(p)} no longer stands between the king and the ${full(attackers(after(s.board, key, s.no[0]), T)[0])}.`}` : `The referee tries each square in their head. The ${full(T + "K")} is safe after every one of them, so all are allowed.`,
        `<code>try_move()</code> plays each one on a copy and calls <code>in_check()</code>. ${bad ? `It returns <code>None</code> for ${pyL(s.no)}.` : "None of them leaves the own king attacked."}`, q);
      return;
    }
    if (!s.sel && s.over) { s.log.push("nothing"); add(null, s, `The game is over: ${P} has no allowed move left. Take the last move back, or press a ${P.toLowerCase()} piece to see why.`, `<code>can_move()</code> is <code>False</code> for <code>"${T}"</code>, so no call of <code>move()</code> can succeed. Undo the last move, or press a piece to check it.`); return; }
    if (!s.sel) { s.log.push("nothing"); s.say = [`${P} to move`, `turn "${T}"`, ""]; add(null, s, p ? `That's a ${full(p)}, but it's ${P}'s turn. Press a ${P.toLowerCase()} piece first.` : `Press a ${P.toLowerCase()} piece first. Then press the square it should go to.`, `The game has <code>turn == "${T}"</code>. Choose a piece of that colour before you choose a square.`); return; }
    const a = s.sel, me = s.board[a], cls = KIND[me[1]][0];
    if (!moves(s.board, a).includes(key)) { s.log.push("can't move like that"); s.say = ["Refused: it can't go there", "can't move like that", "bad"]; s.fresh = key; add([30, 31], s, `A ${nm(me)} moves ${KIND[me[1]][3]}. It can't get to ${sq(key)}, so the referee refuses at once.`, `<code>${py(key)}</code> isn't among <code>${cls}.moves()</code>, so <code>move()</code> stops here. Nobody has to look at the king.`); return; }
    const b2 = after(s.board, a, key), A = attackers(b2, T);
    if (A.length) {
      s.trial = b2; s.fresh = key; s.say = ["Just trying it out…", "after = a copy", ""];
      const king = me[1] === "K";
      add([30, 32, 26, 27, 28, 18, 19], s, `The referee imagines the ${nm(me)} on ${sq(key)}. ${king ? `There the ${and(A.map(full))} could take it` : `Then the ${and(A.map(full))} could take the king`}.`, `<code>after</code> is a copy with the ${nm(me)} on <code>${py(key)}</code>. There <code>in_check(after, "${T}")</code> is <code>True</code>, because of the ${and(A.map(full))}.`);
      const q = ask(s, "back", { q: { e: `So this move is refused. Where is the ${nm(me)} now?`, c: `try_move() returns None. Where is the ${nm(me)} in self.board?` }, opts: [{ e: `On ${sq(key)}, and ${P} loses a turn`, c: `On ${py(key)}, and the turn changes` }, { e: "Off the board, as a punishment", c: "Gone: pop() removed it" }, { e: `Still on ${sq(a)}, it never really moved`, c: `Still on ${py(a)}, only the copy changed` }], a: 2, why: { e: "The referee only imagined the move. The real board was never touched, so there's nothing to put right.", c: "after is a copy. Try moves on the real board and forget to undo one, and the game is broken." } });
      s.trial = null; s.fresh = ""; s.log.push("own king in check"); s.say = ["Refused: your king would be attacked", "own king in check", "bad"];
      add([33], s, `Refused. The ${nm(me)} stays on ${sq(a)}, and it's still ${P}'s turn. ${stuck(s.board, T) ? "But no move is left at all, so the game is over. Take the last move back" : `${P} can choose a square with a tick, or another piece`}.`, `<code>after</code> is <code>None</code>, so <code>move()</code> returns before it changes <code>board</code> or <code>turn</code>.`, q); return;
    }
    const got = s.board[key], F = foe(T), chk = attackers(b2, F), end = stuck(b2, F), mate = end && chk.length, res = mate ? "checkmate" : end ? "stalemate" : chk.length ? "check" : "next";
    const q = end && !mate ? ask(s, "stale", { q: { e: `After this move ${SIDE[F]}'s king isn't attacked, but ${SIDE[F]} has no allowed move at all. Who wins?`, c: `check is False and can_move() is False for ${F}. What does move() return?` }, opts: [{ e: `${P} wins, ${SIDE[F]} is stuck`, c: "\"checkmate\"" }, { e: "Nobody, it's a draw", c: "\"stalemate\"" }, { e: `${SIDE[F]} just misses a turn`, c: "\"next\", and the turn passes" }], a: 1, why: { e: "To win, the king must be under attack. Stuck without an attack is a draw, and many beginners lose a sure win like this.", c: "Both endings mean no legal moves. Only in_check() tells them apart." } }) : null;
    s.past.push([s.board, T]); s.board = b2; s.turn = F; s.sel = ""; s.can = []; s.no = null; s.fresh = key; s.over = end ? res : ""; s.log.push(res); s.did.push({ p: me, res, from: s.past.length });
    s.say = mate ? [`Checkmate: ${P} wins`, "checkmate", "ok"] : end ? ["Stalemate: a draw", "stalemate", "ok"] : chk.length ? [`Check! ${SIDE[F]} must save the king`, "check", "bad"] : [`Allowed. ${SIDE[F]} to move`, "next", ""];
    add([30, 32, 26, 27, 28, 18, 19, 33, 34, 35, 18, 19, 36].concat(end ? [37] : []), s, `The ${full(me)} goes to ${sq(key)}${got ? ` and takes the ${full(got)}` : ""}. ${mate ? `${SIDE[F]}'s king is attacked, and no move of theirs can stop it. That's <b>checkmate</b>.` : end ? `${SIDE[F]} isn't attacked but can't move either. That's <b>stalemate</b>, a draw.` : chk.length ? `Now ${SIDE[F]}'s king is under attack. ${SIDE[F]} must end that with the very next move.` : `The ${full(T + "K")} is safe, so the move stands.`}`,
      `<code>after</code> isn't <code>None</code>, so it becomes the real <code>board</code>. ${mate ? `<code>check</code> is <code>True</code> and no legal move is left: checkmate.` : end ? "No legal move is left, but <code>check</code> is <code>False</code>: stalemate." : `<code>turn</code> is <code>"${F}"</code>${chk.length ? " and <code>check</code> is <code>True</code>" : ""}. <code>can_move()</code> tried their moves in the same way and found a legal one.`}`, q);
  }

  PLAY({
    id: "lld.chess",
    name: { e: "Why does the referee refuse that chess move?", c: "Chess: a piece's moves and the king check" },
    aim: { e: "See why each piece knows only its own moves, while one referee guards every king.", c: "See how each piece class gives its moves, and how one shared check guards the king." },
    link: { e: "The referee is the game. Each kind of piece is a class that knows its own moves. The rule about the king stands in one place, so a new kind of piece needs no new rule.", c: "Each <code>Piece</code> class gives candidate moves. <code>Game</code> tries a move on a copy and refuses it if the own king is attacked there. That rule is shared, so no subclass repeats it." },
    story: { e: "Two friends play chess on a small board. You win by attacking the other king so that nothing can save it.", c: "A <code>Piece</code> knows how it moves. <code>Game</code> adds one rule for all: never leave your own king in check." },
    task: { e: "Find out which moves the referee refuses, and why.", c: "Find out which moves try_move() refuses, and why." },
    press: { e: "Press a piece to see where it may go. Then press a square, also one with a cross.", c: "Press a piece to call moves(), then a square to call move(at, to)." },
    watch: ({ pos }) => pos === "check" ? { e: "The king is attacked. What do all the squares with a tick have in common?", c: "White is in check. What do all the squares that <code>try_move()</code> allows have in common?" }
      : pos === "last" ? { e: "The black king. How many squares can it still go to after your rook has moved?", c: "The black king. Which legal moves does it have left after your <code>move()</code>?" }
      : { e: "The ticks and the crosses. What does the referee look at that the piece itself can't know?", c: "The ticks and the crosses. What does <code>try_move()</code> find out that <code>moves()</code> can't know?" },
    got: ({ pos }) => pos === "check" ? { e: "An attacked king needs no rule of its own. The referee asks the same as always: is the king safe afterwards? So only moves that end the attack are left, and any of your pieces may make one.", c: "Being in check needs no extra rule. <code>try_move()</code> asks the same as always: is the own king attacked afterwards? So only moves that end the attack are left: step away, block or capture." }
      : pos === "last" ? { e: "Every move of this rook is allowed: it can go there, and its own king is safe afterwards. That doesn't make it a good move. What counts now is what the black king can still do.", c: "Each move of this rook is legal: it's in <code>moves()</code>, and on the copy its own king is safe. What <code>move()</code> returns depends on the other side: is it in check, and does it have a legal move left?" }
      : { e: "A piece knows only how it moves. The rule about the king is the same for every piece, so one person checks it: the referee. They try each move in their head first, and refuse it if the king could then be taken.", c: "<code>moves()</code> knows only how one piece moves. The rule for all is in one place: <code>try_move()</code> plays the move on a copy and looks at the king. So a refused move never touches the real board." },
    quiz: { q: { e: "You add a new piece, the camel: it jumps three squares straight and one to the side. Which extra rule stops it from leaving its king open to attack?", c: "You add <code>class Camel(Piece)</code> with its own <code>DIRS</code> and <code>SLIDES</code>. What else is needed so that a pinned camel can't move away?" },
      opts: [{ e: "One of its own: guard your king", c: "A check of the king in Camel.moves()" }, { e: "None, the referee's rule covers it", c: "Nothing, try_move() covers it" }, { e: "One for each line that it has to guard", c: "A new branch for Camel in in_check()" }], a: 1,
      why: { e: "How it moves is the camel's own business. Whether the king is safe afterwards is the referee's question, and it's the same for every piece, also for a new one.", c: "<code>try_move()</code> moves whatever stands there, on a copy. <code>in_check()</code> then asks the enemy pieces for their <code>moves()</code>. Neither asks what kind of piece was moved, so a new class needs nothing else." } },
    start: { pos: "pin", ...POS.pin },
    inputs: [{ k: "pos", n: { e: "Situation", c: "Position" }, t: "pick", opts: [["pin", { e: "A guard", c: "Pin" }], ["check", { e: "King attacked", c: "Check" }], ["last", { e: "Last move", c: "Mate or not" }]] }],
    restart: true,
    fix(n, k) { if (k === "pos" && POS[n.pos]) Object.assign(n, POS[n.pos]); return n; },
    turn: { inp: { pos: "pin", board: { 51: "WK", 24: "WB", "02": "WR", 45: "BR", 15: "BB", 30: "BK" }, first: ["51", "24", "13", "33"] }, e: "Other places, and now a bishop guards the king. Which of its moves does the referee refuse?", c: "Another board: now a bishop is pinned. Which of its moves does try_move() refuse?" },
    tries: [
      { n: { e: "A move it can't make", c: "Not in moves()" }, inp: { pos: "pin", board: POS.pin.board, first: ["45", "35"] } },
      { n: { e: "The rook takes the rook", c: "Capture gives check" }, inp: { pos: "pin", board: POS.pin.board, first: ["32", "02", "05"] } },
    ],
    random(r) {
      for (let t = 0; t < 200; t++) { const all = Array.from({ length: N * N }, (_, i) => "" + Math.floor(i / N) + i % N), b = {}; for (const p of ["WK", "BK", "WR", "WN", "BR", "BB"]) b[all.splice(Math.floor(r() * all.length), 1)[0]] = p;
        const W = Object.keys(b).filter(k => b[k][0] === "W"); if (attackers(b, "B").length || stuck(b, "W")) continue; const k = W[Math.floor(r() * 3)], m = moves(b, k); return { pos: "", board: b, first: m.length ? [k, m[Math.floor(r() * m.length)]] : [k] }; }
      return { pos: "pin", ...POS.pin };
    },
    hint: { e: "Press a piece to see where it may go. Then press a square, also one with a cross, to see why it's refused.", c: "Press a piece to call <code>moves()</code>, then a square to call <code>move(at, to)</code>. Crossed squares show why they fail." },
    code: R`class Piece:
    def __init__(self, colour): self.colour = colour
    def moves(self, board, r, c):
        for dr, dc in self.DIRS:
            y, x = r + dr, c + dc
            while 0 <= y < 6 and 0 <= x < 6:
                p = board.get((y, x))
                if p and p.colour == self.colour: break
                yield y, x
                if p or not self.SLIDES: break
                y, x = y + dr, x + dc
class King(Piece): DIRS, SLIDES = STRAIGHT + SLANTED, False
class Rook(Piece): DIRS, SLIDES = STRAIGHT, True
class Bishop(Piece): DIRS, SLIDES = SLANTED, True
class Knight(Piece): DIRS, SLIDES = JUMPS, False

def in_check(board, colour):
    king = find_king(board, colour)
    return any(king in p.moves(board, *at)
           for at, p in board.items() if p.colour != colour)

class Game:
    def __init__(self, board):
        self.board, self.turn = board, "W"
    def try_move(self, at, to):
        after = dict(self.board)
        after[to] = after.pop(at)
        return None if in_check(after, self.turn) else after
    def move(self, at, to):
        if to not in self.board[at].moves(self.board, *at):
            return "can't move like that"
        after = self.try_move(at, to)
        if after is None: return "own king in check"
        self.board, self.turn = after, OTHER[self.turn]
        check = in_check(self.board, self.turn)
        if can_move(self): return "check" if check else "next"
        return "checkmate" if check else "stalemate"`,
    run(inp, add) {
      const chk = attackers(inp.board, "W"), s = { board: { ...inp.board }, turn: "W", sel: "", can: [], no: null, trial: null, fresh: "", past: [], did: [], log: [], over: "", asked: [], say: chk.length ? ["Check! White must save the king", "check", "bad"] : ["White to move", "turn \"W\"", ""] };
      add(null, s, chk.length ? `White moves next, and the white king is under attack by the ${and(chk.map(full))}. White has to stop that now: no other move is allowed.` : "White moves next. The referee asks two things about every move: can this piece move like that, and is its own king safe afterwards?", `<code>board</code> maps a square <code>(row, column)</code> to a <code>Piece</code>, and <code>turn</code> is <code>"W"</code>.${chk.length ? " White is in check already." : " Empty squares aren't in it at all."}`);
      for (const k of inp.first) press(s, k, add);
      const no = s.log.includes("own king in check"), odd = s.log.includes("can't move like that"), hit = attackers(s.board, s.turn).length;
      if (!s.over) add(null, s, no ? "So each piece knows how it moves, but not that its king would be in danger. That question is the referee's. It's the same one for every piece." : odd ? "This move broke the piece's own rule. So the referee didn't even have to think about the king." : hit ? `${SIDE[s.turn]}'s king is still under attack, and only a move that ends the attack is allowed. Any ${SIDE[s.turn].toLowerCase()} piece may make it, not only the king.` : s.sel ? "All of these moves are allowed. But not all are equally good: that depends on where the other king can still go." : `The move stands, and ${SIDE[s.turn]} is next. The referee will ask the same question about ${SIDE[s.turn]}'s king.`,
        no ? "So <code>moves()</code> knows one piece, and <code>try_move()</code> asks about the king. That check is written once, for every class." : odd ? "The square wasn't among <code>moves()</code>, so <code>try_move()</code> was never called." : hit ? `<code>in_check(board, "${s.turn}")</code> is <code>True</code>. Only moves after which it's <code>False</code> are legal, whichever piece makes them.` : s.sel ? "All of these moves are legal. What <code>move()</code> returns still depends on the other side: is it in check, and can it move?" : `The move is made, and <code>turn</code> is <code>"${s.turn}"</code>. The same <code>try_move()</code> now guards the other king.`);
      return out(s);
    },
    act(s, key, add) { press(s, key, add); },
    acts: s => [{ k: "undo", n: { e: "Take it back", c: "Undo" }, ic: "back", off: !s.past.length }],
    draw(s, { code }) {
      const ART_OF = { K: "chessking", R: "rook", B: "bishop", N: "knight" }, b = s.trial || s.board, nodes = [], edges = [], dy = code ? 53 : 60, at = k => ({ x: 30 + k[1] * 60, y: (code ? 28 : 24) + k[0] * dy }), A = c => attackers(b, c), T = s.turn;
      const cls = k => s.trial ? "" : s.can.includes(k) ? s.no ? s.no.includes(k) ? "bad" : "ok" : "seen" : s.fresh === k && !b[k] ? "bad" : "";
      const word = k => cls(k) === "ok" ? ", allowed" : cls(k) === "bad" ? ", refused" : "";
      const hot = A(T), K = where(b, T + "K"), way = k => hot.some(p => { const q = where(b, p), y = K[0] - q[0], x = K[1] - q[1], a = k[0] - q[0], c = k[1] - q[1]; return y * c === x * a && a * (K[0] - k[0]) >= 0 && c * (K[1] - k[1]) >= 0; });
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const k = "" + r + c; if (!b[k]) nodes.push({ k: "s" + k, ...at(k), box: true, bw: 54, v: code ? `${r},${c}` : sq(k), tap: k, lbl: `${sq(k)}, empty${word(k)}`, cls: cls(k) || (s.trial && k === s.sel ? "wait" : way(k) ? "" : "dim") }); }
      for (const k of Object.keys(b)) { const p = b[k], hit = p === T + "K" && hot.length; nodes.push({ k: p, ...at(k), ...(code ? { box: true, bw: 54, ic: p[0] === "W" ? "sun" : "moon", v: KIND[p[1]][0] } : { pic: ART_OF[p[1]], pw: 40, v: p[0] + " " + nm(p) }), tap: k, lbl: `${Up(full(p))} on ${sq(k)}${hit ? ", under attack" : ""}${word(k)}`, cls: (!s.trial && k === s.sel) || k === s.fresh ? "on" : hit ? "bad" : cls(k) || (hot.includes(p) ? "wait" : "") }); }
      for (const p of hot) edges.push({ a: p, b: T + "K", dir: true, cls: "bad" });
      return [{ t: "graph", w: 360, h: code ? 321 : 364, mw: 400, can: "Press a piece, then a square", cap: s.trial ? (code ? "after (the copy)" : "Only in the referee's head") : code ? "self.board (sun: W, moon: B)" : "W is White, B is Black", alt: "A small chess board, six by six", nodes, edges },
        { t: "text", more: true, cap: code ? "result" : "The referee", v: code ? s.say[1] : s.say[0], cls: s.say[2] }];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "In \"King attacked\", save the king without moving the king", c: "In the check position, get out of check with a piece that isn't the king" },
        hint: { e: "Which squares lie between the black rook and your king? Which white piece can get there?", c: "Which squares lie between the rook and the king? Which piece has one of them in its moves()?" }, how: { e: "It puts the rook on d1, between the black rook and the king. That ends the attack, so the referee allows it, and the king didn't have to move.", c: "It moves the rook to (5, 3), between the black rook and the king. On the copy, <code>in_check()</code> is now False, so the move is legal." },
        ok: x => x.inp.pos === "check" && x.s.did.length > 0 && x.s.did[0].p !== "WK", by: { inp: { pos: "check", ...POS.check }, acts: ["13", "53"] } },
      { n: { e: "In \"Last move\", win at once", c: "Mate in one in the last position" },
        hint: { e: "Attack the black king, and leave it no safe square next to it. Your own king guards two of them already.", c: "Look for a move after which Black is in check and has no legal move." }, how: { e: "It puts the rook on f6, in the black king's row. Your king guards the two squares below, so no move can end the attack: checkmate.", c: "It moves the rook to (0, 5). Black is in check on row 0, and the white king covers row 1. No legal move is left, so it's checkmate." },
        ok: x => x.inp.pos === "last" && x.s.over === "checkmate" && x.s.past.length === 1, by: { inp: { pos: "last", ...POS.last }, acts: ["05"] } },
      { n: { e: "In \"Last move\", throw the win away: leave Black stuck but not attacked", c: "In the last position, make move() return \"stalemate\"" },
        hint: { e: "Don't attack the black king itself. Attack only the squares it could go to.", c: "Black must not be in check, but every square in the king's moves() must be attacked." }, how: { e: "It puts the rook on b3. Rook and king guard all three squares around the black king, but nobody attacks the king itself. So it's a draw.", c: "It moves the rook to (3, 1). The black king isn't in check, but each of its three moves would put it in check. So <code>move()</code> returns stalemate." },
        ok: x => x.inp.pos === "last" && x.s.over === "stalemate", by: { inp: { pos: "last", ...POS.last }, acts: ["31"] } },
    ],
    think: ["Split the rules: what <b>one kind of thing</b> knows about itself, and what holds for <b>everyone</b>. The second part belongs in one place.", "If it's hard to tell whether an action is allowed, do it on a copy and look at the result.", "A new piece should mean one new small class, not a change to a long list of ifs."],
    life: ["Chess apps show dots on the squares where a piece may go. That's the list of allowed moves.", "A bank checks a transfer against the balance you would have afterwards, not only the one you have now.", "\"Preview\" before you save: you see the result on a copy, and the original is untouched."],
    map: [["How a rook, a bishop, a knight moves", "The subclasses with <code>DIRS</code> and <code>SLIDES</code>"], ["Squares it can reach by its own rule", "<code>moves()</code>, the candidate moves"], ["The referee imagines the move", "<code>try_move()</code> on <code>dict(self.board)</code>"], ["\"Your king would be attacked\"", "<code>in_check(after, self.turn)</code>"], ["A piece that guards its king", "A pinned piece"], ["Attacked and stuck, or only stuck", "<code>\"checkmate\"</code> or <code>\"stalemate\"</code>"]],
    limit: "Real chess has 8 × 8 squares, queens and pawns, and special moves such as castling. They fit the same plan: more subclasses, and a few rules in <code>Game</code>. <code>find_king()</code> and <code>can_move()</code> are short helpers that aren't shown here.",
    pre: `STRAIGHT = ((1, 0), (-1, 0), (0, 1), (0, -1))
SLANTED = ((1, 1), (1, -1), (-1, 1), (-1, -1))
JUMPS = ((1, 2), (2, 1), (-1, 2), (-2, 1), (1, -2), (2, -1), (-1, -2), (-2, -1))
OTHER = {"W": "B", "B": "W"}
def find_king(board, colour):
    return next(at for at, p in board.items() if type(p) is King and p.colour == colour)
def can_move(g):
    return any(g.try_move(at, to) for at, p in list(g.board.items()) if p.colour == g.turn for to in p.moves(g.board, *at))
def play(b, keys):
    kinds = {"K": King, "R": Rook, "B": Bishop, "N": Knight}
    g = Game({(int(k[0]), int(k[1])): kinds[v[1]](v[0]) for k, v in b.items()})
    log, sel, past = [], None, []
    for k in keys:
        if k == "undo":
            sel = None
            if past: g.board, g.turn = past.pop(); log.append("undo")
            else: log.append("nothing")
            continue
        at = (int(k[0]), int(k[1])); p = g.board.get(at)
        if p and p.colour == g.turn:
            sel = at; can = sorted(p.moves(g.board, *at))
            log.append([[list(t) for t in can], [list(t) for t in can if g.try_move(at, t)]])
        elif sel is None: log.append("nothing")
        else:
            old = (g.board, g.turn); res = g.move(sel, at); log.append(res)
            if g.board is not old[0]: past.append(old); sel = None
    return log`,
    py: (inp, acts) => `play(${JSON.stringify(inp.board)}, ${JSON.stringify(inp.first.concat(acts))})`,
    out: R => out(R.steps[R.steps.length - 1].s),
  });
})();
}
// ==== lld.splitwise ====
// Shared costs: one number for each person instead of a web of small debts, then the biggest debtor pays the biggest creditor until all are at zero.
(() => {
  const P = ["Ana", "Ben", "Cho", "Dev"], WHAT = ["Hotel", "Taxi", "Food"], sum = L => L.reduce((a, b) => a + b, 0);
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], cents = t => Math.round(+t * 100);
  const m = c => (Math.abs(c) / 100).toFixed(2), sg = c => c > 0 ? "+" + m(c) : c < 0 ? "−" + m(c) : "0", key = p => p.toLowerCase();
  const split = (c, who) => { const base = Math.floor(c / who.length), extra = c % who.length; return who.map((_, i) => base + (i < extra ? 1 : 0)); };
  const biggest = (bal, sign) => P.filter(p => bal[p] * sign > 0).sort((a, b) => Math.abs(bal[b]) - Math.abs(bal[a]) || (a < b ? -1 : 1));
  const four = (right, wrong) => { const o = [right, ...new Set(wrong.filter(x => x !== right))].slice(0, 3).sort((a, b) => typeof a === "number" ? a - b : a < b ? -1 : 1); return { opts: o, a: o.indexOf(right) }; };
  const duo = (o, f) => ({ ...o, opts: o.opts.map(v => ({ e: f(v), c: "" + v })) });
  const START = { cost: ["100", "60", "90"], paid: ["Ana", "Ben", "Cho"], who: [["Ana", "Ben", "Cho"], P, ["Cho", "Dev"]] };
  PLAY({
    id: "lld.splitwise",
    name: { e: "Four friends, three bills: who pays whom?", c: "Expense sharing: net balances, then settle up" },
    aim: { e: "See how a whole trip of bills becomes one number per person, and then a few payments.", c: "See how expenses become one balance per person, and how settle() needs few payments." },
    link: { e: "The number next to a name is that person's balance: with plus they get money, with minus they owe. Nobody tracks who owes whom. The payments at the end bring every balance to 0.", c: "<code>balances</code> has one number per person, in cents, and together they always make 0. <code>settle()</code> matches the largest debtor with the largest creditor, so each round finishes someone." },
    story: { e: "Ana, Ben, Cho and Dev are on a trip. They keep <b>one number</b> for each person instead of a list of debts.", c: "<code>balances</code> has one number for each person, in cents. Above 0 they get money, below 0 they owe." },
    task: { e: "Find out who must pay whom in the end, and how much.", c: "Find out which two people settle() takes next, and how much is paid." },
    press: { e: "Press a mark to add or remove someone. Press a name under \"paid\" and the next person pays.", c: "Press a mark to change people. Press a name under \"payer\" to change who paid." },
    watch: { e: "The payments at the end. How many people reach 0 with each of them?", c: "The rounds of <code>settle()</code>. How many balances reach 0 in each of them?" },
    got: { e: "A whole trip leaves just one number for each person, and only these count in the end. Whoever owes the most pays whoever is owed the most: the smaller of the two amounts. So each payment brings at least one of them to 0.", c: "<code>balances</code> keeps one number for each person, and <code>settle()</code> looks at nothing else. The largest debtor pays the largest creditor the smaller of the two amounts, so each round brings at least one of them to 0." },
    quiz: { q: { e: "Ten friends come home from a long trip with 200 shared bills. They settle up in the same way. What is the largest number of payments they can need?", c: "10 people have shared 200 expenses. What is the largest number of payments that <code>settle()</code> can return?" },
      opts: ["9", "10", "45", "200"], a: 0,
      why: { e: "The 200 bills have turned into ten numbers. Each payment brings at least one person to 0, and the last one brings two. So it's never more than nine, however many bills there were.", c: "Only the 10 balances count, not the 200 expenses. Each round brings at least one person to 0, and the last round brings two. So it's never more than n − 1, which is 9 here." } },
    start: START,
    inputs: [{ k: "cost", n: { e: "Hotel, taxi, food", c: "Amounts" }, t: "list", raw: true, max: 24 }],
    check: n => !Array.isArray(n.cost) || n.cost.length !== 3 || !n.cost.every(x => /^\d{1,3}(\.\d{1,2})?$/.test(x) && +x >= 1) ? "Give three amounts from 1 to 999.99, for the hotel, the taxi and the food." : n.who.some(w => !w.length) ? "Someone has to share each bill. Add another person to it first, then take this one out." : "",
    turn: { inp: { cost: ["120", "30", "50"], paid: ["Dev", "Cho", "Cho"], who: [["Ana", "Cho", "Dev"], ["Ben", "Cho", "Dev"], ["Ana", "Ben"]] }, e: "Other bills, and this time Dev pays the most. Who has to pay whom in the end?", c: "Other expenses, paid by dev and cho. Which payments does settle() return now?" },
    tries: [
      { n: { e: "Ana pays everything", c: "One creditor" }, inp: { cost: ["100", "60", "90"], paid: ["Ana", "Ana", "Ana"], who: [P, P, P] } },
      { n: { e: "Two pay, two don't", c: "Two pairs, 2 payments" }, inp: { cost: ["80", "40", "20"], paid: ["Ana", "Ben", "Ana"], who: [["Ana", "Cho"], ["Ben", "Dev"], ["Ana", "Cho"]] } },
      { n: { e: "Prices with cents", c: "Leftover cents" }, inp: { cost: ["100.03", "10", "1.99"], paid: ["Dev", "Ben", "Cho"], who: [P, ["Ana", "Ben", "Cho"], P] } },
    ],
    random(r) { const n = k => Math.floor(r() * k); return { cost: [0, 1, 2].map(() => "" + (5 + n(120)) + ["", "", ".50", ".99"][n(4)]), paid: [0, 1, 2].map(() => P[n(4)]), who: [0, 1, 2].map(() => { const L = P.filter(() => r() < .65); return L.length ? L : [P[n(4)]]; }) }; },
    hint: { e: "In the table, press a square to add or remove someone from a bill. Press the name under \"paid\" to let the next person pay it.", c: "Press a square to change who is in <code>people</code>. Press the name under \"payer\" to change it." },
    code: R`def equal_split(cents, people):
    base, extra = divmod(cents, len(people))
    return {p: base + (1 if i < extra else 0)
            for i, p in enumerate(people)}

def add_expense(balances, payer, cents, shares):
    if sum(shares.values()) != cents: raise ValueError(shares)
    balances[payer] += cents
    for person, share in shares.items():
        balances[person] -= share

def settle(bal):
    creditors = [(-v, p) for p, v in bal.items() if v > 0]
    debtors = [(v, p) for p, v in bal.items() if v < 0]
    heapify(creditors); heapify(debtors)
    payments = []
    while creditors and debtors:
        c, creditor = heappop(creditors)
        d, debtor = heappop(debtors)
        amt = min(-c, -d)
        payments.append((debtor, creditor, amt))
        if -c > amt: heappush(creditors, (c + amt, creditor))
        if -d > amt: heappush(debtors, (d + amt, debtor))
    return payments`,
    run({ cost, paid, who }, add) {
      const bal = Object.fromEntries(P.map(p => [p, 0])), s = { bal, bill: -1, shares: null, side: null, pays: [], pair: [], done: false };
      const single = sum(who.map((w, i) => w.filter(p => p !== paid[i]).length)); let asked = false;
      add(null, s, "The trip begins, and everybody is at 0. What you pay for the group counts as plus, your own part of a bill as minus.", "Every balance is 0. All amounts are whole cents, because a float can't hold most amounts exactly.");
      cost.forEach((x, i) => {
        const c = cents(x), w = who[i], S = split(c, w), extra = c % w.length, at = w.indexOf(paid[i]), own = at < 0 ? 0 : S[at], W = WHAT[i].toLowerCase(), p = paid[i];
        s.bill = i; s.shares = null; let q = null, q2 = null;
        if (extra && !asked) { asked = true; const b = m(Math.floor(c / w.length)); q = { q: { e: `${m(c)} for ${w.length} people is ${b} each, and ${extra === 1 ? "one cent is" : extra + " cents are"} left. What do you do with ${extra === 1 ? "it" : "them"}?`, c: `divmod(${c}, ${w.length}) leaves extra = ${extra}. Where ${extra === 1 ? "does that cent" : "do those cents"} go?` }, opts: [{ e: "Forget it, nobody misses a cent", c: "Dropped: every share is base" }, { e: extra === 1 ? "One person pays one cent more" : `${extra} people pay one cent more each`, c: extra === 1 ? "The first person gets one cent more" : "The first people get one cent more each" }, { e: "Write down more digits", c: "Use floats, they keep the fraction" }], a: 1, why: { e: `If you forget it, the parts don't add up to ${m(c)} any more. Someone would lose money on every bill.`, c: `The shares must add up to ${c}, or add_expense() refuses them. A simple fixed rule says who gets the extra cent.` } }; }
        s.shares = S;
        const parts = extra ? `${m(S[0])} for ${and(w.slice(0, extra))}, ${m(S[S.length - 1])} for ${and(w.slice(extra))}` : `${m(S[0])} each`;
        add([2, 3], s, `The ${W} costs ${m(c)}${w.length === 1 ? ` and is only for ${w[0]}` : `, shared by ${and(w)}: ${parts}`}.${extra ? ` ${extra === 1 ? "One cent was" : extra + " cents were"} left over, so ${and(w.slice(0, extra))} ${extra === 1 ? "pays" : "pay"} one cent more.` : ""}`, `<code>equal_split(${c}, …)</code> gives <code>base</code> ${Math.floor(c / w.length)} and <code>extra</code> ${extra}. ${extra ? `The first ${extra === 1 ? "person takes" : extra + " people take"} one cent more.` : "Nothing is left over."}`, q);
        const before = bal[p];
        if (i === 1 && own && w.length > 1) { const o = duo(four(before + c - own, [before + c, before - own, before - c]), sg); q2 = { q: { e: `${p} stands at ${sg(before)} and now pays the ${W}: ${m(c)}. ${p}'s own part is ${m(own)}. Where does ${p} stand after that?`, c: `balances["${key(p)}"] is ${before}. After payer += ${c} and -= ${own}, what is it?` }, ...o, why: { e: `${p} put in ${m(c)}, but ${m(own)} of that was for ${p}. Only the rest counts as money for others.`, c: `The payer is in shares too. So the net change is ${c} - ${own} = ${c - own} cents.` } }; }
        w.forEach((n, k) => { bal[n] -= S[k]; }); bal[p] += c;
        const others = w.filter(n => n !== p);
        add([7, 8, 9, 10], s, !others.length ? `${p} paid for something only ${p} used. So nothing changes for anyone.` : `${p} paid it, so ${p} goes up by ${m(c)}${own ? `, less their own ${m(own)}` : ""}. ${others.length === 1 ? others[0] + " goes" : and(others) + " go"} down by their part.`,
          `The shares add up to ${c}, so they are accepted. The payer gets <code>+${c}</code> and everyone in <code>shares</code> loses their share, so the balances still add up to 0.`, q2);
      });
      s.bill = -1; s.shares = null; const first = { ...bal }, G = biggest(bal, 1), O = biggest(bal, -1); s.side = { ...bal }; s.count = single;
      const out = [];
      if (!G.length) { s.done = true; add([13, 14, 15, 16, 17, 24], s, "Everyone is at 0 already, so nobody has to pay anybody.", "No creditors and no debtors, so <code>settle()</code> returns an empty list."); return [first, out]; }
      add([13, 14, 15, 16], s, `All bills are in. ${and(O)} ${O.length > 1 ? "are" : "is"} below 0 and must pay, ${and(G)} ${G.length > 1 ? "are" : "is"} above 0 and must get money. How it came to that doesn't matter any more.`, `Two heaps: <code>creditors</code> and <code>debtors</code>. The amounts are stored as negative numbers, so the smallest entry is the largest amount.`);
      while (biggest(bal, 1).length) {
        const G1 = biggest(bal, 1), O1 = biggest(bal, -1), g = G1[0], o = O1[0], owed = bal[g], owes = -bal[o], a = Math.min(owed, owes); let q = null;
        if (!out.length && G1.length > 1 && O1.length > 1 && bal[g] > bal[G1[1]] && bal[o] < bal[O1[1]]) { const right = `${o} pays ${g}`, w = []; for (const x of O1) for (const y of G1) w.push(`${x} pays ${y}`); w.push(`${g} pays ${o}`); q = { q: { e: "Their rule: the one who owes the most pays the one who is owed the most. Who goes first?", c: "Which pair comes off the two heaps first?" }, ...four(right, w), why: { e: `${o} owes the most and ${g} is owed the most. If the two amounts are the same, one payment finishes both. That's how this rule saves payments.`, c: `heappop() gives the largest debtor and the largest creditor. Each round brings at least one of them to 0, or both if the amounts are equal.` } }; }
        else if (out.length === 1 && owed !== owes) { const f = duo(four(a, [Math.max(owed, owes), Math.abs(owed - owes)]), m); if (f.opts.length > 2) q = { q: { e: `${o} still owes ${m(owes)}, and ${g} should still get ${m(owed)}. How much does ${o} pay ${g}?`, c: `d is ${-owes} and c is ${-owed}. What is amt?` }, ...f, why: { e: "The smaller of the two. More would leave someone with too much, less would need another payment.", c: "min(-c, -d): one of the two reaches exactly 0, and the rest goes back on its heap." } }; }
        bal[o] += a; bal[g] -= a; s.pays.push([o, g, a]); s.pair = [o, g]; out.push([key(o), key(g), a]);
        const zero = [o, g].filter(p => !bal[p]), rest = [o, g].find(p => bal[p]);
        add([17, 18, 19, 20, 21, 22, 23], s, `${G1.length + O1.length > 2 ? `${o} owes the most, ${g} is owed the most, so` : `Only ${o} and ${g} are left, so`} ${o} pays ${g} ${m(a)}. ${zero.length > 1 ? "Now both are done." : `${zero[0]} is done, ${rest} still ${bal[rest] > 0 ? "gets" : "owes"} ${m(bal[rest])}.`}`, `<code>amt = min(${owed}, ${owes})</code> = ${a}. ${zero.length > 1 ? "Both reach 0, so neither goes back." : `<code>${key(zero[0])}</code> reaches 0, <code>${key(rest)}</code> goes back on its heap with ${Math.abs(bal[rest])} left.`}`, q);
      }
      s.pair = []; s.done = true; const n = out.length, left = G.length + O.length - 1;
      add([17, 24], s, `All are at 0 after ${n} ${n === 1 ? "payment" : "payments"}. ${single > n ? `Paying back every bill by itself would take ${single}.` : "Paying back every bill by itself takes just as many here."} Only the one number per person counted.`, `Both heaps are empty after ${n} ${n === 1 ? "payment" : "payments"}. ${G.length + O.length} people weren't at 0, each payment finishes at least one and the last finishes two: never more than ${left}.`);
      return [first, out];
    },
    draw(s, { inp, code }) {
      const nm = p => code ? key(p) : p, ref = s.side || s.bal, col = p => Math.sign(ref[p]), byCol = [-1, 0, 1].map(c => P.filter(p => col(p) === c).sort((a, b) => Math.abs(ref[b]) - Math.abs(ref[a]) || (a < b ? -1 : 1))), B = s.bill, now = B >= 0 ? inp.who[B] : [];
      const PIC = { Ana: "woman", Ben: "man", Cho: "person", Dev: "worker" }, step = code ? 46 : 62, rows = Math.max(byCol[0].length, byCol[2].length), Z = byCol[1].length, low = s.side && Z && Z < 4, off = low ? step / 2 : 0;   // people at 0 stand in the middle, and below the others once lines run across
      const b = P.map(() => 0), most = Math.max(...inp.cost.map((x, i) => { split(cents(x), inp.who[i]).forEach((v, j) => { b[P.indexOf(inp.who[i][j])] -= v; }); b[P.indexOf(inp.paid[i])] += cents(x); const n = b.filter(v => !v).length, r = Math.max(b.filter(v => v > 0).length, b.filter(v => v < 0).length); return n === 4 ? 1 : i === 2 ? r + (n ? 1 : 0) : Math.max(r, n); })), mid = (code ? 20 : 22) + (most - 1) / 2 * step;   // rows needed at any step, so the height never jumps
      const nodes = P.map(p => { const c = col(p), L = byCol[c + 1], i = L.indexOf(p); return { k: p, x: c ? 180 + c * 126 : Z === 4 || low ? 180 + (i - (Z - 1) / 2) * 90 : 180, y: c || !(Z === 4 || low) ? mid - off + (i - (L.length - 1) / 2) * step : Z === 4 ? mid : mid - off + (rows + 1) / 2 * step, ...(code ? { box: true, bw: c ? 100 : 84 } : { pic: PIC[p], pw: 40 }), v: `${nm(p)} ${code ? s.bal[p] : sg(s.bal[p])}`, cls: s.pair.includes(p) ? "on" : s.side && !s.bal[p] ? "ok" : B >= 0 && inp.paid[B] === p ? "on" : now.includes(p) ? "seen" : "" }; });
      const edges = s.pays.map(([a, b, v], i) => ({ a, b, k: "p" + i, dir: true, v: code ? v : m(v), cls: s.pair.length && i === s.pays.length - 1 ? "on" : "" }));
      return [
        { t: "graph", h: (most - 1) * step + (code ? 42 : 66), mw: 430, cap: code ? "balances in cents (below 0 left, above 0 right)" : "Must pay: left. Gets money: right.", alt: "Each person with how much they owe or are owed", nodes, edges },
        { t: "vars", more: true, items: s.shares ? [[code ? "cents" : WHAT[B], code ? cents(inp.cost[B]) : m(cents(inp.cost[B]))], [code ? "shares" : "Parts", s.shares.map(x => code ? x : m(x)).join(" + ")]] : s.side ? [[code ? "len(payments)" : "Payments", s.pays.length, s.done ? "ok" : ""], [code ? "without balances" : "If paid bill by bill", s.count]] : [[code ? "sum(balances)" : "All together", sum(P.map(p => s.bal[p]))]] },
        { t: "grid", k: "bills", can: code ? "Press a square to change an expense" : "Press a square to change a bill", cap: code ? "expenses: who is in people, who paid" : "Who shares each bill, and who paid it", cols: P.map(nm).concat(code ? "payer" : "paid"), rows: WHAT.map((w, i) => { const t = `${code ? key(w) : w} ${inp.cost[i]}`; return t.length > 9 ? t.split(" ")[0] : t; }),
          cells: WHAT.map((w, i) => P.map((p, j) => { const inn = inp.who[i].includes(p); return { v: inn ? "✓" : "–", tap: `w${i}${j}`, lbl: `${w}: ${p} ${inn ? "shares it, press to leave out" : "doesn't share it, press to add"}`, cls: inn ? (i === B ? "seen" : "") : "dim" }; }).concat({ v: nm(inp.paid[i]), tap: "p" + i, lbl: `${w}: ${inp.paid[i]} paid, press for the next person`, cls: i === B ? "on" : "" })) },
      ];
    },
    tap(k, s, inp) {
      const i = +k[1]; if (k[0] === "p") inp.paid[i] = P[(P.indexOf(inp.paid[i]) + 1) % 4];
      else { const p = P[+k[2]], L = inp.who[i]; inp.who[i] = L.includes(p) ? (L.filter(x => x !== p)) : P.filter(x => x === p || L.includes(x)); }
      return { inp };
    },
    goals: [
      { n: { e: "Three different people pay, every bill is shared, and still nobody owes anything", c: "Three payers, every split has 2 or more people, and settle() returns []" },
        hint: { e: "Everyone must put in as much as they use. Three equal prices make that easier.", c: "Each payer's amount must equal the sum of their own shares. Equal amounts help." }, how: { e: "Every bill is 60 for two people, so each part is 30. Ana, Ben and Cho each pay 60 and share two bills: 2 × 30 = 60. So all of them stand at 0.", c: "Each expense is 6000 cents for two people, 3000 each. Every payer gets +6000 and two shares of −3000. All balances are 0, so <code>settle()</code> returns an empty list." },
        ok: x => x.end && !x.result[1].length && new Set(x.inp.paid).size === 3 && x.inp.who.every(w => w.length > 1), by: { inp: { cost: ["60", "60", "60"], paid: ["Ana", "Ben", "Cho"], who: [["Ana", "Ben"], ["Ben", "Cho"], ["Ana", "Cho"]] } } },
      { n: { e: "Three different people pay, every bill is shared, and one single payment settles it all", c: "Three payers, every split has 2 or more people, and one payment is enough" },
        hint: { e: "At the end, only one person may be below 0, and only one above 0.", c: "At the end, only one balance may be below 0, and only one above 0." }, how: { e: "Each part is 30 again. Ben and Cho pay 60 and use 60. Ana pays 60 but uses 30, and Dev pays nothing and uses 30. So Dev gives Ana 30, and that's all.", c: "Ben and Cho end at 0. Ana has +3000 and Dev −3000: one debtor, one creditor and equal amounts, so one round empties both heaps." },
        ok: x => x.end && x.result[1].length === 1 && new Set(x.inp.paid).size === 3 && x.inp.who.every(w => w.length > 1), by: { inp: { cost: ["60", "60", "60"], paid: ["Ana", "Ben", "Cho"], who: [["Ana", "Ben"], ["Ben", "Cho"], ["Cho", "Dev"]] } } },
      { n: { e: "Find a price where three people have to take one cent more", c: "Find an amount and people so that extra is 3" },
        hint: { e: "Three cents must be left over when you share the price. How many people do you need for that?", c: "extra must be 3, so you need more than 3 people." }, how: { e: "The hotel costs 100.03 for four people. Everyone pays 25.00, which makes 100.00. Three cents are left, so three people pay one cent more.", c: "<code>divmod(10003, 4)</code> gives 2500 and a remainder of 3. So <code>extra</code> is 3, and the first three people get one cent more." },
        ok: x => x.inp.cost.some((c, i) => cents(c) % x.inp.who[i].length === 3), by: { inp: { cost: ["100.03", "60", "90"], paid: START.paid, who: [P, P, P] } } },
    ],
    think: ["Many small debts? Ask what you really need in the end. Here it's one number for each person.", "Look for something that must always hold: <b>all balances add up to 0</b>. If they don't, there's a mistake.", "Count money in whole cents, and decide with a fixed rule who gets the leftover cent.", "How a bill is split and how it's recorded are two jobs. A split by percent is one more function that returns <code>shares</code>."],
    life: ["Apps for shared flats and trips keep one balance for each person and suggest a few payments.", "Banks set off what they owe each other during the day and move only the difference.", "Four people play cards and write down points: at the end only the totals are paid out."],
    map: [["The number next to a name", "<code>balances[person]</code>, in cents"], ["A bill", "<code>add_expense(balances, payer, cents, shares)</code>"], ["Everyone's part, down to the cent", "<code>equal_split()</code>"], ["The parts must add up to the price", "<code>raise ValueError</code> if they don't"], ["Those who must pay, those who get money", "The heaps <code>debtors</code> and <code>creditors</code>"], ["Who pays whom at the end", "<code>payments</code>"]],
    limit: "With four people this way always finds the fewest payments. In a bigger group it can miss them: if two owe 3 each, one owes 5, and two should get 6 and 5, it makes 4 payments where 3 are enough. A real app also splits by exact amounts or percent.",
    pre: "from heapq import heapify, heappop, heappush",
    py: ({ cost, paid, who }) => `b = dict.fromkeys(${JSON.stringify(P)}, 0)\n` + cost.map((c, i) => `add_expense(b, "${paid[i]}", ${cents(c)}, equal_split(${cents(c)}, ${JSON.stringify(who[i])}))`).join("\n") + `\nRESULT = [dict(b), [[d.lower(), c.lower(), a] for d, c, a in settle(b)]]`,
  });
})();
// ==== lld.movie ====
{
// Cinema seats: free, held for a few minutes, booked. A hold covers all the seats or none, runs out by itself, and must be one single step.
(() => {
  const N = ["Ana", "Ben"], U = ["ana", "ben"], SEATS = 5;
  const SAFE = ["=A23", "h", "t1", "=B34", "h", "t5", "h", "=A23", "p", "=B34", "p"], RACE = ["=A23", "h", "=B34", "h", "=A23", "h", "=B34", "h", "t1", "=A23", "p"];
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], seat = L => (L.length > 1 ? "seats " : "seat ") + and(L);
  const clock = t => "7:" + String(Math.round(t / 60)).padStart(2, "0"), mins = n => n === 1 ? "1 minute" : n + " minutes", py = L => "[" + L.map(x => `"A${x}"`).join(", ") + "]", c = t => `<code>${t}</code>`;
  const free = (x, now) => x.st === "FREE" || x.st === "HELD" && x.until <= now;
  const ask = (s, k, q) => { if (!s.quiz || s.asked.includes(k)) return null; s.asked.push(k); return q; };
  const cap = t => t[0].toUpperCase() + t.slice(1);
  // the lines of the shown code, for both ways of holding
  const L = way => { const d = way === "one" ? 0 : -2; return { look: way === "one" ? [12, 13, 8, 9] : [12, 8, 9], no: way === "one" ? [14] : [], take: way === "one" ? [15, 16, 17] : [14, 15], pay: [19, 20, 21, 22].map(x => x + d), other: 23 + d, late: 24 + d, book: [25, 26, 27].map(x => x + d) }; };

  function press(s, k, add, inp) {
    const H = inp.hold * 60, one = inp.way === "one", ln = L(inp.way);
    if (k[0] === "=") { s.on = k[1] === "A" ? 0 : 1; s.want[s.on] = [...k.slice(2)].map(Number); return; }
    s.mark = {}; s.back = null;
    if (k === "A" || k === "B") {
      s.on = k === "A" ? 0 : 1; const w = s.want[s.on];
      return add(null, s, `Now ${N[s.on]} is at the desk. ${w.length ? `${N[s.on]} still wants ${seat(w)}.` : "Press the seats they want."}`, `The next calls come from ${c(`"${U[s.on]}"`)}${w.length ? `, with ${c(`seats = ${py(w)}`)}` : ". Press the seats for the call"}.`);
    }
    const u = s.on, me = N[u], id = U[u], w = s.want[u];
    if (k[0] === "s") {
      const n = +k.slice(1), had = w.includes(n), x = s.seats[n - 1], ok = free(x, s.now);
      s.want[u] = had ? w.filter(y => y !== n) : w.concat(n).sort(); s.saw[u] = "";
      return add(null, s, had ? `${me} doesn't want seat ${n} any more. Nothing on the plan changes: only the desk writes there.` : `${me} points at seat ${n}. ${ok ? "That alone keeps nobody else away from it: it has to be written on the plan." : "It isn't free, but pointing is allowed. The desk will look at the plan."}`, `${c(`seats = ${py(s.want[u])}`)}, only on the phone of ${c(id)} so far. ${c("state")} doesn't change, so nobody else can see it.`);
    }
    if (k[0] === "t") {
      if (s.now >= 2700) return add(null, s, "The film starts soon, so the clock stops here. Go on with the seats, or open <b>Change it</b> and press Start over.", "The picture has no later time than this. Go on with the calls, or open <b>Change it</b> and press Start over.");
      const m = +k.slice(1), old = s.now; s.now += m * 60; const out = s.seats.map((x, i) => x.st === "HELD" && x.until > old && x.until <= s.now ? i + 1 : 0).filter(Boolean), who = out.length ? N[s.seats[out[0] - 1].u] : "", keep = s.seats.map((x, i) => x.st === "HELD" && x.until > s.now ? i + 1 : 0).filter(Boolean);
      const q = out.length ? ask(s, "out", { q: { e: `It's ${clock(s.now)} now. ${who}'s marks were good until ${clock(s.seats[out[0] - 1].until)}, and no money has come. What happens on the plan?`, c: `The hold on ${and(out.map(n => "A" + n))} has run out. What changes in state at that moment?` }, opts: [{ e: "Somebody rubs the marks out", c: "A timer sets them to FREE" }, { e: "Nothing: the marks stay, but no longer count", c: "Nothing at all" }, { e: "The marks turn into pen", c: "They become BOOKED" }], a: 1, why: { e: "Nobody has to watch the clock. Whoever looks at the mark next reads the time on it and sees that it's over.", c: "The expiry time is stored with the hold. _free() compares it with now, so no background timer is needed." } }) : null;
      return add(null, s, out.length ? `It's ${clock(s.now)}. The ${out.length > 1 ? "marks" : "mark"} on ${seat(out)} ${out.length > 1 ? "are" : "is"} still there, but ${out.length > 1 ? "their" : "its"} time is over. From now on ${out.length > 1 ? "they <b>don't count</b>" : "it <b>doesn't count</b>"}.` : `It's ${clock(s.now)}. ${keep.length ? `The pencil mark${keep.length > 1 ? "s" : ""} on ${seat(keep)} still count${keep.length > 1 ? "" : "s"}.` : "No mark is waiting for money."}`, out.length ? `${c(`now = ${s.now}`)}. ${and(out.map(n => c("A" + n)))} still say${out.length > 1 ? "" : "s"} ${c("HELD")}, but ${c("expires <= now")}, so ${c("_free")} returns True for ${out.length > 1 ? "them" : "it"}.` : `${c(`now = ${s.now}`)}. No code runs when time passes. The next call compares ${c("expires")} with it.`, q);
    }
    if (!w.length) { s.back = { e: "Which seats?", c: "no seats" }; s.mark = {}; return add(null, s, `${me} hasn't chosen anything yet. Press one or more seats on the plan first.`, `${c("seats")} is empty for ${c(id)}. Press one or more seats first.`); }
    if (k === "h") {
      const sure = !one && s.saw[u] === w.join(), taken = w.filter(n => !free(s.seats[n - 1], s.now)), old = w.filter(n => !taken.includes(n) && s.seats[n - 1].st === "HELD"), n0 = taken[0], x = n0 && s.seats[n0 - 1], ok = w.filter(n => !taken.includes(n)), own = taken.filter(n => s.seats[n - 1].st === "HELD" && s.seats[n - 1].u === u);
      const put = () => { for (const n of w) s.seats[n - 1] = { st: "HELD", u, until: s.now + H }; s.mark = Object.fromEntries(w.map(n => [n, "on"])); s.back = { e: `Kept until ${clock(s.now + H)}`, c: one ? "True" : "None", ok: 1 }; };
      if (sure) {
        const paid = taken.filter(n => s.seats[n - 1].st === "BOOKED"), over = taken.filter(n => s.seats[n - 1].u !== u), them = over.length ? N[1 - u] : "";
        s.calls.push(["take", w.slice(), id, s.now]); put(); s.saw[u] = ""; s.log.push({ k: "take", u, seats: w.slice() });
        const q = over.length ? ask(s, "over", { q: { e: `${me} was told "free", and now wants the mark. But ${them} has been faster. What does the desk do?`, c: `look() said True for ${id} earlier. Now take() runs, but ${U[1 - u]} was faster. What happens?` }, opts: [{ e: `It notices ${them}'s name and says no`, c: "It returns False" }, { e: `It writes ${me} over ${them}`, c: `It overwrites the entry of ${U[1 - u]}` }, { e: "It keeps both names", c: "It stores both users" }], a: 1, why: { e: "The desk looked before, and doesn't look again. What it saw was true then, but not any more.", c: "take() trusts an old answer. Between look() and take(), the state has changed." } }) : null;
        return add(ln.take, s, over.length ? `The desk trusts its first look and writes <b>over ${them}'s ${paid.length === over.length ? "pen" : paid.length ? "name" : "pencil"}</b> on ${seat(over)}. ${them} knows nothing about it.` : `The desk writes ${me} on ${seat(w)}, without looking again. This time nobody was faster.`, over.length ? `${c("take")} doesn't check anything. It replaces what ${c("state")} said about ${c(U[1 - u])}: a <b>race condition</b>, check first and act later.` : `${c("take")} writes ${c(`("HELD", "${id}", ${s.now + H})`)} without a check. It went well only because nobody else wrote in between.`, q);
      }
      s.calls.push([one ? "hold" : "look", w.slice(), id, s.now]); s.mark = Object.fromEntries(w.map(n => [n, taken.includes(n) ? "bad" : "ok"]));
      if (taken.length) {
        s.log.push({ k: "no", u, n: w.length, bad: taken.length, ok }); s.back = { e: "No, sorry", c: "False" }; s.saw[u] = "";
        const q = ok.length && x.u !== u ? ask(s, "all", { q: { e: `${me} asks for ${seat(w)}. ${cap(seat(taken))} ${taken.length > 1 ? "have" : "has"} ${N[x.u]}'s name. What does ${me} get?`, c: `hold(${py(w).replace(/"/g, "'")}, "${id}") runs, and A${n0} is taken. What is held for ${id}?` }, opts: [{ e: cap(seat(ok)) + ", which " + (ok.length > 1 ? "are" : "is") + " free", c: "Only " + and(ok.map(n => "A" + n)) }, { e: `${cap(seat(w))}: ${N[x.u]} hasn't paid yet`, c: "All, because nobody has paid" }, { e: "No seat at all", c: "Nothing" }], a: 2, why: { e: "People who come together want to sit together. All or nothing, and nothing is kept for no reason.", c: "All or none. The check goes over every seat before the first one is changed." } }) : null;
        return add([...ln.look, ...ln.no], s, own.includes(n0) ? own.length === w.length ? `${cap(seat(own))} already ${own.length > 1 ? "have" : "has"} ${me}'s own mark, and it still counts. ${me} can pay now, no new mark is needed.` : `${cap(seat(own))} already ${own.length > 1 ? "have" : "has"} ${me}'s own mark. The desk keeps all or nothing, so it writes <b>nothing new</b>. Pay for ${seat(own)} alone first, then ask for the rest.` : `Seat ${n0} is ${x.st === "BOOKED" ? `sold to ${N[x.u]}` : `kept for ${N[x.u]} until ${clock(x.until)}`}, so the desk says no${ok.length ? `. It's all or none, so nothing is written, and ${seat(ok)} stay${ok.length > 1 ? "" : "s"} open for others` : ""}.`, `${c("_free")} is False for ${c("A" + n0)}, so ${c("all(…)")} is False and the call returns before any seat changes.${own.includes(n0) ? ` It doesn't ask who holds the seat.` : ok.length ? ` ${and(ok.map(n => c("A" + n)))} ${ok.length > 1 ? "were" : "was"} free, but a group gets all its seats or none.` : ""}`, q);
      }
      const late = old.length ? `${cap(seat(old))} still show${old.length > 1 ? " old pencil marks, but their" : "s a pencil mark, but its"} time is over. So ${w.length > 2 ? "all of them are" : w.length > 1 ? "both are" : "it is"} free` : `${me} wants ${seat(w)}. ${w.length > 2 ? "All of them are" : w.length > 1 ? "Both are" : "It is"} free`, lateC = old.length ? `${and(old.map(n => c("A" + n)))} say${old.length > 1 ? "" : "s"} ${c("HELD")}, but ${c("expires <= now")}. That counts as free` : `Every seat in ${c(py(w))} is free`;
      s.back = one ? { e: "Let me look…", c: "…" } : { e: "Yes, free", c: "True", ok: 1 };
      const q = old.length ? ask(s, "again", { q: { e: `${me} asks once more for ${seat(w)}. ${cap(seat(old))} still show${old.length > 1 ? "" : "s"} the old pencil mark. Does ${me} get them now?`, c: `state still has "HELD" for A${old[0]}, with an expiry in the past. What does hold() do for ${id}?` }, opts: [{ e: `No, the mark must be rubbed out first`, c: "It returns False: the seat is HELD" }, { e: "Yes, that mark's time is over", c: "It takes all the seats" }, { e: `Only the seats without a mark`, c: "It takes only the FREE ones" }], a: 1, why: { e: "A mark counts until the time written next to it, and not a minute longer.", c: "_free() is also True for a hold whose time has run out." } }) : null;
      if (!one) { s.saw[u] = w.join(); s.log.push({ k: "look", u }); return add(ln.look, s, `${late}, and the desk says so. But <b>nothing is written yet</b>. ${me} thinks about it for a moment.`, `${lateC}, so ${c("look")} returns True. That's true now. Nothing keeps it true until ${c("take")} is called.`, q); }
      add(ln.look, s, `${late}. Nobody else is served while the desk looks.`, `${lateC}. ${c("self.lock")} is still held, so no other call can change ${c("state")} now.`, q);
      put(); s.log.push({ k: "hold", u, seats: w.slice() });
      return add(ln.take, s, `So the desk writes ${me} on ${seat(w)} in <b>pencil</b>, with a time: ${clock(s.now + H)}. Until then, nobody else can have ${w.length > 1 ? "them" : "it"}.`, `Each seat becomes ${c(`("HELD", "${id}", ${s.now + H})`)}. Checking and writing were <b>one step</b> under the lock.`);
    }
    // pay
    s.calls.push(["confirm", w.slice(), id, s.now]); s.saw[u] = "";
    const n = w.find(z => { const x = s.seats[z - 1]; return x.st !== "HELD" || x.u !== u || x.until <= s.now; }), x = n && s.seats[n - 1];
    if (n) {
      const late = x.st === "HELD" && x.u === u, lost = x.st === "HELD" && x.u !== u; s.mark = { [n]: "bad" }; s.back = { e: "Keep your money", c: "False" }; s.log.push({ k: "refused", u, seats: w.slice() });
      const q = late ? ask(s, "late", { q: { e: `At ${clock(s.now)}, ${me} comes with the money. The time was up at ${clock(x.until)}. What should the desk do first?`, c: `confirm() for ${id} at now = ${s.now}. The hold expired at ${x.until}. What must happen first?` }, opts: [{ e: "Look at the plan, before touching the money", c: "Check user and expiry, before charging" }, { e: "Take the money, then look for the seats", c: "Charge the card, then check the seats" }, { e: "Rub out everybody else's marks", c: "Set the seats back to HELD for " + id }], a: 0, why: { e: "The seats may belong to somebody else by now. Whoever takes the money first has to give it back.", c: "Charging first means refunds. The check comes first: still HELD, by this user, and not expired." } }) : null;
      return add([...ln.pay, late ? ln.late : ln.other], s, late ? `The mark on seat ${n} is still ${me}'s, but it ran out at ${clock(x.until)}. The desk takes <b>no money</b>. ${me} can ask for a new mark, if the seats are still free.` : lost ? `Seat ${n} says ${N[x.u]}, not ${me}. The desk takes no money${!s.log.some(g => g.k === "take" && g.u === u && g.seats.includes(n)) ? "." : ", and " + me + ", who had been promised it, goes home."}` : x.st === "BOOKED" ? `Seat ${n} is ${x.u === u ? `${me}'s already, and paid for` : "sold to " + N[x.u]}. The desk takes no money.` : `Seat ${n} has no mark for ${me}. First ask the desk to keep it, then pay.`, `${c("A" + n)} is ${c(x.st === "FREE" ? `("FREE", None, 0)` : `("${x.st}", "${U[x.u]}", ${x.st === "HELD" ? x.until : 0})`)}. ${late ? `The user is right, but ${c("expires <= now")}` : `That isn't ${c(`("HELD", "${id}")`)}`}, so ${c("confirm")} returns False and the card isn't charged.`, q);
    }
    const was = s.seats[w[0] - 1].until; for (const z of w) s.seats[z - 1] = { st: "BOOKED", u, until: 0 };
    const twice = w.filter(z => s.sold.some(t => t.seats.includes(z) && t.u !== u)); s.sold.push({ u, seats: w.slice() }); s.want[u] = []; s.mark = Object.fromEntries(w.map(z => [z, twice.includes(z) ? "bad" : "ok"])); s.back = { e: "Here are your tickets", c: "True", ok: 1 }; s.log.push({ k: "sold", u, seats: w.slice(), twice: twice.length });
    add([...ln.pay, ln.late, ...ln.book], s, twice.length ? `${me} pays and gets a ticket. Now <b>two people have paid for ${seat(twice)}</b>, and one of them will find somebody sitting there.` : `${me} pays in time, and the name on ${seat(w)} is written over in <b>pen</b>. Pen never runs out.`, twice.length ? `${c("confirm")} finds ${c(`("HELD", "${id}")`)} and is happy. But ${and(twice.map(z => c("A" + z)))} had been ${c("BOOKED")} before: sold twice, because ${c("take")} never checked.` : `Still ${c("HELD")}, by ${c(id)}, and not expired: the entries become ${c("BOOKED")}. That state has no expiry.`, twice.length ? null : ask(s, "paid", { q: { e: `It's ${clock(s.now)}, and ${me} comes with the money. The name on ${seat(w)} was good until ${clock(was)}. What does the desk do?`, c: `confirm() for ${id} at now = ${s.now}. The hold runs until ${was}. What does it return?` }, opts: [{ e: "It says no, the time is up", c: "False, the hold has expired" }, { e: "It asks for the seats once more", c: "False, hold() has to run again" }, { e: "It takes the money and writes in pen", c: "True, and the seats are BOOKED" }], a: 2, why: { e: `${clock(s.now)} is before ${clock(was)}, so the mark still counts and the seats are really kept for ${me}.`, c: `It's still HELD, by ${id}, and ${was} is later than ${s.now}. So nothing speaks against it.` } }));
  }
  const fresh = quiz => ({ now: 0, seats: Array.from({ length: SEATS }, () => ({ st: "FREE", u: 0, until: 0 })), on: 0, want: [[], []], saw: ["", ""], sold: [], mark: {}, back: null, log: [], calls: [], asked: [], quiz });
  PLAY({
    id: "lld.movie",
    name: { e: "Who gets seat 3?", c: "Holding cinema seats while someone pays" },
    aim: { e: "See how a seat is kept for someone who is paying, and why it doesn't stay blocked forever.", c: "See how a hold with an expiry time keeps a seat, and why check and write must be one step." },
    link: ({ way }) => way === "one" ? { e: "A name in pencil is a hold: it keeps the seat until the time next to it. A name in pen means booked. The desk looks and writes in one step, so only one person can win a free seat.", c: "Each seat has its own status for this show. A hold carries an expiry time, so no clean-up is needed. <code>hold()</code> checks and writes under one lock, so only one user can win." }
      : { e: "A name in pencil is a hold, a name in pen means booked. But this desk looks first and writes later. In that gap, two people can both hear that the same seat is free.", c: "<code>look()</code> and <code>take()</code> are two steps. In the gap between them another call can change <code>state</code>: a race condition. That's how a seat gets sold twice." },
    story: { e: "One row of a cinema, on paper. A name in <b>pencil</b> keeps a seat for a few minutes. A name in <b>pen</b> means sold.", c: "Each seat is <code>FREE</code>, <code>HELD</code> until a time, or <code>BOOKED</code>. A call gets all its seats or none." },
    task: ({ way }) => way === "one" ? { e: "Find out who gets the seats, and for how long.", c: "Find out what each call returns, and what it changes in state." } : { e: "Find the mistake this desk makes.", c: "Find out what goes wrong between look() and take()." },
    press: { e: "Press a seat to choose it. Press Ana or Ben to say who is at the desk.", c: "Press seats for the next call. Press ana or ben to change the user." },
    watch: ({ way }) => way === "one" ? { e: "The time next to each name in pencil. Who looks at it, and when?", c: "The expiry time of each hold. Which line of code looks at it, and when?" }
      : { e: "The gap between the desk's \"yes\" and the moment when it writes the name. What happens in it?", c: "The gap between <code>look()</code> and <code>take()</code>. Which calls come in between?" },
    got: ({ way }) => way === "one" ? { e: "A name in pencil keeps a seat only until the time next to it. Nobody has to rub it out: whoever looks next sees that it's over. And the desk looks and writes in one step, so nobody gets in between.", c: "A hold carries its own expiry time. No timer has to clean up, because the next call compares <code>expires</code> with <code>now</code>. And <code>hold()</code> checks and writes under one lock, so no other call gets in between." }
      : { e: "\"It's free\" is only true at the moment when the desk looks. If it writes later, somebody else can come first, and then it writes over their name. So looking and writing must be one step.", c: "What <code>look()</code> returns is only true at the moment when it looks. Until <code>take()</code> runs, another call can change <code>state</code>, and <code>take()</code> writes over it: a race condition. The check and the write must be one step." },
    quiz: { q: { e: "A cinema has two desks and one plan. Each desk looks, says \"free\", and writes the name just one second later. Can two people still end up with the same seat?", c: "<code>take()</code> now runs right after <code>look()</code>, only a millisecond later. Can two users still end up with the same seat?" },
      opts: [{ e: "No, nobody is as quick as that", c: "No, a millisecond is far too short" }, { e: "Yes, one second is enough", c: "Yes, a call can come in between" }, { e: "Only if the marks last too long", c: "Only if HOLD is too long" }], a: 1,
      why: { e: "If both desks look within the same second, both say \"free\", and two people believe they have the seat. A shorter gap only makes that rarer. Looking and writing in one step leaves no gap at all.", c: "If another <code>look()</code> comes in that gap, both return True, and both calls of <code>take()</code> write. A short gap makes that rarer, not impossible. A lock around both, or one conditional update, closes it." } },
    start: { way: "one", hold: 5, first: SAFE },
    inputs: [
      { k: "way", n: { e: "Looking and writing", c: "Check and hold" }, t: "pick", opts: [["one", { e: "In one go", c: "One step: hold()" }], ["two", { e: "Look now, write later", c: "Two: look(), take()" }]] },
      { k: "hold", n: { e: "A pencil mark lasts", c: "HOLD" }, t: "range", min: 1, max: 10, fmt: (v, code) => code ? v * 60 + " s" : v + " min" },
    ],
    restart: true,
    fix(n, k) { if (k === "way") n.first = n.way === "one" ? SAFE : RACE; return n; },
    turn: { inp: { way: "one", hold: 3, first: ["=B45", "h", "t1", "=A34", "h", "=A23", "h", "=B45", "p", "t5", "=A23", "p"] }, e: "Now Ben is first, and a name in pencil lasts only 3 minutes. Who pays in time?", c: "Now ben calls first, and HOLD is only 180 seconds. Who pays in time?" },
    tries: [
      { n: { e: "Look now, write later", c: "Check first, hold later" }, inp: { way: "two", hold: 5, first: RACE } },
      { n: { e: "Marks last only 1 minute", c: "HOLD = 60" }, inp: { way: "one", hold: 1, first: ["=A123", "h", "t1", "p", "h", "p"] } },
    ],
    random(r) { const n = k => Math.floor(r() * k), pair = () => { const a = 1 + n(4); return `${a}${a + 1}`; }, a = pair(), b = pair(), way = r() < .6 ? "one" : "two"; return { way, hold: 1 + n(8), first: way === "one" ? ["=A" + a, "h", "t1", "=B" + b, "h", r() < .5 ? "t1" : "t5", "=A" + a, "p"] : ["=A" + a, "h", "=B" + b, "h", "h", "=A" + a, "h", "p"] }; },
    hint: { e: "Press Ana or Ben, press the seats they want, then use the buttons.", c: "Press a user, press the seats for the call, then use the buttons." },
    code: ({ way, hold }) => `HOLD = ${hold * 60}` + R`   # seconds
class Show:
    def __init__(self, seats):
        # seat -> (status, user, expires)
        self.state = {s: ("FREE", None, 0) for s in seats}
        self.lock = Lock()
    def _free(self, s, now):
        status, _, expires = self.state[s]
        return status == "FREE" or (
            status == "HELD" and expires <= now)
` + (way === "one" ? R`    def hold(self, seats, user, now):
        with self.lock:
            if not all(self._free(s, now) for s in seats):
                return False
            for s in seats:
                self.state[s] = ("HELD", user, now + HOLD)
            return True
` : R`    def look(self, seats, now):
        return all(self._free(s, now) for s in seats)
    def take(self, seats, user, now):       # trusts look()
        for s in seats:
            self.state[s] = ("HELD", user, now + HOLD)
`) + R`    def confirm(self, seats, user, now):
        with self.lock:
            for s in seats:
                status, who, expires = self.state[s]
                if (status, who) != ("HELD", user):
                    return False
                if expires <= now: return False
            for s in seats:
                self.state[s] = ("BOOKED", user, 0)
            return True`,
    run(inp, add) {
      const s = fresh(true);
      add([5, 6], s, `It's 7:00, and the plan for tonight's film is empty. ${inp.way === "one" ? `The desk looks and writes a name in one go. Whoever asks gets <b>all their seats or none</b>, and a name in pencil is good for ${mins(inp.hold)}.` : `This desk looks when asked, but writes only when the person comes back.`}`, `One ${c("Show")} has its own ${c("state")}: the same chair is free again at the next show. ${inp.way === "one" ? `${c("hold")} checks and writes under one lock.` : `Here the check (${c("look")}) and the write (${c("take")}) are two separate calls.`}`);
      for (const k of inp.first) press(s, k, add, inp);
      s.mark = {}; s.back = null; s.on = 0; s.want = [[], []]; s.saw = ["", ""];
      const open = s.seats.map((x, i) => free(x, s.now) ? i + 1 : 0).filter(Boolean);
      const both = s.sold.flatMap(t => t.seats).find((n, i, a) => a.indexOf(n) < i), gone = s.seats.map((x, i) => x.st === "BOOKED" ? i + 1 : 0).filter(Boolean), old = open.filter(n => s.seats[n - 1].st === "HELD");
      add(null, s, both ? `Two people paid for seat ${both}. The desk had looked before, but wrote only later, and in that gap the other one was faster.` : inp.way === "two" ? "This desk looks first and writes later. In between, somebody else can be faster." : `${gone.length ? `In the end, ${seat(gone)} ${gone.length > 1 ? "are" : "is"} sold in pen. ` : ""}${old.length ? `${cap(seat(old))} ${old.length > 1 ? "are" : "is"} free for anyone again, because the time next to the name is over. Nobody had to clean up.` : "A name in pencil lasts only until the time next to it."}`,
        both ? `${c("A" + both)} was paid for twice. ${c("look()")} told the truth, but ${c("take()")} acted on it later: a race condition.` : inp.way === "two" ? `Between ${c("look()")} and ${c("take()")}, any other call can change ${c("state")}.` : `${gone.length ? `${and(gone.map(n => c("A" + n)))} ${gone.length > 1 ? "are" : "is"} ${c("BOOKED")} for good. ` : ""}${old.length ? `${and(old.map(n => c("A" + n)))} still say${old.length > 1 ? "" : "s"} ${c("HELD")}, but count${old.length > 1 ? "" : "s"} as free, because ${c("expires <= now")}.` : `A hold counts only while ${c("expires")} is later than ${c("now")}.`}`);
      s.quiz = false;
      return [s.calls.length, s.seats.map(x => x.st)];
    },
    act(s, k, add, inp, o) {
      s.quiz = false; let E = o && o.skipped ? "The example was finished first. " : "";
      press(s, k, (l, st, e, d, q) => { add(l, st, E + e, E + d, q); E = ""; }, inp);
    },
    acts(s, { inp, code }) {
      const two = inp.way !== "one", sure = two && s.want[s.on].length && s.saw[s.on] === s.want[s.on].join();
      return [
        { k: "h", n: two ? sure ? { e: "Write it down", c: "take()" } : { e: "Is it free?", c: "look()" } : { e: "Keep the seats", c: "hold()" }, ic: code ? "" : "write" },
        { k: "p", n: { e: "Pay", c: "confirm()" }, ic: code ? "" : "check" },
        { k: "t1", more: true, n: { e: "1 min later", c: "now += 60" }, ic: code ? "" : "clock" },
        { k: "t5", n: { e: "5 min later", c: "now += 300" }, ic: code ? "" : "clock" },
      ];
    },
    tap: k => ({ act: k }),
    draw(s, { code }) {
      const w = s.want[s.on];
      return [
        { t: "cells", big: true, cap: code ? `state (status, user, expires) at now = ${s.now}` : `The seat plan at ${clock(s.now)}`, idx: s.seats.map(x => x.st === "FREE" ? "\u00a0" : code ? U[x.u] + (x.st === "HELD" ? " " + x.until : "") : N[x.u] + (x.st === "HELD" ? " " + clock(x.until) : "")),
          items: s.seats.map((x, i) => { const n = i + 1, over = x.st === "HELD" && x.until <= s.now, e = x.st === "FREE" ? "free" : x.st === "BOOKED" ? "pen" : over ? "time over" : "pencil"; return { pic: code ? undefined : "seat", v: code ? "A" + n : n, sub: code ? x.st : e, tap: "s" + n, lbl: `Seat ${n}, ${e}. ${w.includes(n) ? "Don't choose it" : "Choose it"} for ${N[s.on]}`, cls: s.mark[n] || (w.includes(n) ? "on" : x.st === "BOOKED" ? "seen" : over ? "dim" : x.st === "HELD" ? "wait" : "") }; }) },
        { t: "text", more: true, cap: code ? "returned" : "The desk says", v: s.back ? (code ? s.back.c : s.back.e) : code ? "nothing yet" : "Good evening", cls: s.back && s.back.ok ? "ok" : s.back && /No|Keep|False/.test(s.back.e + s.back.c) ? "bad" : "" },
        { t: "cells", k: "who", half: true, cap: code ? "user and seats" : "At the desk", items: N.map((v, i) => ({ pic: code ? undefined : i ? "man" : "woman", v: code ? U[i] : v, sub: s.want[i].length ? (code ? s.want[i].map(n => "A" + n).join(" ") : "wants " + s.want[i].join(", ")) : code ? "[ ]" : "no wish yet", tap: "AB"[i], lbl: `${v} is at the desk`, cls: i === s.on ? "on" : "" })) },
        { t: "vars", half: true, more: true, items: [[code ? "now" : "Time", code ? s.now : clock(s.now)]] },
        { t: "list", kind: "plain", half: true, more: true, cap: code ? "tickets paid for" : "Tickets sold", items: s.sold.map((t, i) => ({ v: code ? U[t.u] : N[t.u], sub: t.seats.map(n => code ? "A" + n : n).join(", "), k: "t" + i, cls: s.sold.some((z, j) => j !== i && z.seats.some(n => t.seats.includes(n))) ? "bad" : "" })), empty: "none" },
      ];
    },
    goals: [
      { n: { e: "Get a \"no\" for three seats because of just one. Then keep the other two for the same person", c: "Get False for 3 seats because of one of them. Then hold the other two for the same user" },
        hint: { e: "Which seats are taken now? Ask for one of them together with two free ones.", c: "Which seats are BOOKED now? Put one of them in a call with two free ones." }, how: { e: "It asks for seats 1, 2 and 3. Seat 3 is Ben's, so Ana gets none of them. Without seat 3 nothing is in the way, and the desk keeps seats 1 and 2.", c: "It calls <code>hold()</code> for A1, A2 and A3. A3 is BOOKED, so the answer is False and nothing changes. Without A3, all seats are free, and it returns True." },
        ok: x => { const G = x.s.log, h = G[G.length - 1]; return !!h && h.k === "hold" && G.some(g => g.k === "no" && g.u === h.u && g.n === 3 && g.bad === 1 && g.ok.join() === h.seats.join()); }, by: { acts: ["s1", "s2", "s3", "h", "s3", "h"] } },
      { n: { e: "Come too late to pay, and still get those same seats in the end", c: "Let a hold expire so that confirm() fails, then book the same seats for the same user" },
        hint: { e: "Keep some seats and let too much time pass before you pay. What can you ask for after the no?", c: "Hold, let now pass expires, and confirm. Which call helps after the False?" }, how: { e: "It waits 5 minutes, so the mark on seats 1 and 2 is over and the desk takes no money. But nobody else wanted them. Ana asks again and pays at once.", c: "At <code>now = expires</code> the hold no longer counts, so <code>confirm()</code> returns False. Nobody else took the seats, so a new <code>hold()</code> and <code>confirm()</code> work." },
        ok: x => { const G = x.s.log, z = G[G.length - 1]; return !!z && z.k === "sold" && x.acts.length > 0 && G.some(g => g.k === "refused" && g.u === z.u && g.seats.join() === z.seats.join()); }, by: { acts: ["s1", "s2", "h", "t5", "p", "h", "p"] } },
      { n: { e: "\"Look now, write later\": sell the same seat to two people", c: "With look() and take(): book one seat for both users" },
        hint: { e: "Both people must hear that the seat is free before the desk writes the first name.", c: "Both calls of look() must come before the first take()." }, how: { e: "Ana and Ben both ask while seat 1 is free. Ana's name is written, and Ana pays. Then the desk writes Ben over it without looking again, and Ben pays too.", c: "Both calls of <code>look()</code> return True. Then ana takes A1 and confirms. Ben's <code>take()</code> doesn't check again and overwrites it, so ben can confirm too." },
        ok: x => x.s.log.some(g => g.k === "sold" && g.twice), by: { inp: { way: "two", hold: 5, first: RACE }, acts: ["s1", "h", "B", "s1", "h", "A", "h", "p", "B", "h", "p"] } },
    ],
    think: ["Ask what belongs to the <b>thing</b> and what to the <b>event</b>. The chair is always there. Free or sold belongs to one show.", "Whenever someone can reserve and walk away, write down <b>until when</b>. Then nobody has to clean up.", "Looking and taking must be <b>one step</b>. In between, somebody else can come. In a database, that's one update with a condition.", "Check that the hold still counts <b>before</b> you take money."],
    life: ["Ticket shops for concerts and flights show a countdown while you pay. When it ends, the seats go back on sale.", "A library keeps a reserved book on a shelf for some days. After that, the next person can have it.", "Some online shops keep the last item for you for a few minutes at the checkout."],
    map: [["The plan for tonight", "One <code>Show</code> with its <code>state</code> per seat"], ["A name in pencil, with a time", "<code>(\"HELD\", user, expires)</code>"], ["A name in pen", "<code>(\"BOOKED\", user, 0)</code>"], ["The desk serves one person at a time", "<code>with self.lock</code>"], ["\"Its time is over\"", "<code>expires <= now</code>"], ["All seats together, or none", "<code>all(…)</code> before the first write"]],
    limit: "One lock works only inside one program. A real site runs on many servers, so the seats live in a shared database, and one conditional update or a unique constraint does the job of the lock. Real payments also take time and can fail half way.",
    pre: "from threading import Lock",
    py(inp, acts) {
      const s = fresh(false), no = () => {}; for (const k of inp.first) press(s, k, no, inp); s.on = 0; s.want = [[], []]; s.saw = ["", ""]; for (const k of acts) press(s, k, no, inp);
      return `show = Show(["A1", "A2", "A3", "A4", "A5"])\n${s.calls.map(([f, w, u, t]) => `show.${f}(${py(w)}, ${f === "look" ? "" : `"${u}", `}${t})`).join("\n")}\nRESULT = [[a, b or "", c] for a, b, c in show.state.values()]`;
    },
    out: R => R.steps[R.steps.length - 1].s.seats.map(x => [x.st, x.st === "FREE" ? "" : U[x.u], x.until]),
  });
})();
}
// ==== lld.hotel ====
{
// A guest house sells nights: a stay needs every night from arrival up to the night before leaving, or it gets none.
(() => {
  const DAY = ["Thu", "Fri", "Sat", "Sun", "Mon", "Tue"], LONG = ["Thursday", "Friday", "Saturday", "Sunday", "Monday", "Tuesday"], RATE = [100, 150, 150, 150, 100, 100], WHO = ["Ana", "Ben", "Cho", "Dev", "Eli", "Fay", "Gus", "Hal"];
  const c = t => `<code>${t}</code>`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], N = n => ["no", "one", "two", "three", "four", "five", "six"][n], sum = L => L.reduce((a, b) => a + b, 0);
  const nights = (a, b, rule) => { const L = []; for (let d = a; rule === "open" ? d < b : d <= b; d++) L.push(d); return L; };
  const names = L => and(L.map(d => LONG[d])), ngt = L => names(L) + (L.length > 1 ? " nights" : " night");
  const ask = (s, k, q) => { if (!s.quiz || s.asked.includes(k)) return null; s.asked.push(k); return q; };
  const guests = (s, d, rule) => s.res.filter(r => nights(r.a, r.b, rule).includes(d));

  function book(s, a, b, add, inp) {
    const open = inp.rule === "open", L = nights(a, b, inp.rule), sleep = nights(a, b, "open"); s.pick = null; s.bill = []; s.mark = {}; s.back = null; s.fresh = "";
    if (s.res.length > 5) { s.req = null; return add(null, s, "This page of the diary has space for six guests. Press a guest to cancel their stay first.", "The picture has space for six reservations. Press one to call <code>cancel()</code> first."); }
    let w = s.turn; while (s.res.some(r => r.g === WHO[w % 8])) w++; const g = WHO[w % 8]; s.turn = w + 1; s.req = { g, a, b, cls: "wait" };
    const q1 = ask(s, "nights", { q: { e: `${g} arrives on ${LONG[a]} and leaves on ${LONG[b]}. ${open ? "Which nights must be free?" : "This desk counts the leaving day too. Which nights does it want?"}`, c: `Which days does nights(${12 + a}, ${12 + b}) yield, with ${open ? "start < end" : "start <= end"}?` },
      opts: [nights(a, b, "shut"), sleep, sleep.slice(1)].map(O => ({ e: O.length ? names(O) : "None at all", c: O.length ? and(O.map(d => 12 + d)) : "Nothing" })), a: open ? 1 : 0, why: { e: open ? `On ${LONG[b]}, ${g} goes home in the morning. Nobody sleeps there that night, at least not ${g}.` : `${g} won't sleep there on ${LONG[b]}. The desk blocks that night all the same.`, c: open ? "The end isn't included: [start, end). The last night is the one before check-out." : `With <= the end is included, so check-out day ${12 + b} is yielded as a night.` } });
    add(null, s, `${g} wants to come on ${LONG[a]} and leave on ${LONG[b]}. ${open ? `That's ${L.length > 1 ? N(L.length) + " nights" : "one night"}: ${names(L)}.${s.log.length ? "" : ` ${LONG[b]} night isn't needed, because ${g} goes home that morning.`}` : `${g} will sleep there ${["", "once", "twice"][b - a] || N(b - a) + " times"}, but the desk writes down ${N(L.length)} nights.`}`, `${c(`book("${g}", ${12 + a} March, ${12 + b} March)`)}. ${c("nights")} yields ${and(L.map(d => 12 + d))}. ${open ? `Day ${12 + b} isn't a night of this stay.` : `Day ${12 + b} is in there by mistake.`}`, q1);
    const bad = L.find(d => s.cnt[d] >= inp.rooms), seen = bad === undefined ? L : nights(a, bad, "shut"), touch = s.res.find(r => r.b === a), who = touch && touch.g;
    s.bill = seen.map(d => ({ d, bad: d === bad })); s.mark = Object.fromEntries(seen.map(d => [d, d === bad ? "bad" : "ok"]));
    const fits = !sleep.some(d => guests(s, d, "open").length >= inp.rooms), part = L.some(d => s.cnt[d] < inp.rooms), real = guests(s, bad, "open").length;
    const turn = touch ? { q: { e: `${who} leaves on ${LONG[a]}, and ${g} arrives on ${LONG[a]}. Does the desk see a clash?`, c: `${who} has end = ${12 + a}, ${g} has start = ${12 + a}. Does available() see a clash?` }, opts: [{ e: `Yes, ${LONG[a]} belongs to ${who}`, c: `Yes, day ${12 + a} is in both` }, { e: "No, one is gone before the other comes", c: "No, it's only in one of them" }, { e: "Only if they meet at the door", c: "Only if both stays are equally long" }], a: open ? 1 : 0, why: { e: open ? `${who} leaves in the morning and ${g} comes in the afternoon. They share a day, but not a night.` : `The desk kept the night of ${LONG[a]} for ${who}, who won't be there. The house loses a guest for nothing.`, c: open ? `The overlap test start1 < end2 and start2 < end1 has ${12 + a} < ${12 + a} in it, which is False.` : `Because of <=, booked already counts day ${12 + a} for ${who}. That's the bug.` } } : null;
    if (bad !== undefined) {
      const B = guests(s, bad, inp.rule), r = B[0], q = !fits || !turn || bad !== a ? part && L.length > 1 ? ask(s, "part", { q: { e: `${g} wants ${ngt(L)}. The diary says ${and(B.map(z => z.g))} for ${LONG[bad]}. What does ${g} get?`, c: `${g} needs ${L.length} nights, and ${12 + bad} March is full. What does book() do for ${g}?` }, opts: [{ e: "Only the nights that are free", c: "It adds 1 to the free nights only" }, { e: "Every night, a bed will turn up", c: "It adds 1 to every night" }, { e: "Nothing at all", c: "Nothing, it returns False" }], a: 2, why: { e: "Half a stay helps nobody. Every night must be free, or nothing is written down.", c: "All or nothing. available() looks at every night before the first booked[d] changes." } }) : null : ask(s, "touch", turn);
      s.req.cls = "bad"; s.back = { e: `Sorry, ${LONG[bad]} night is full`, c: "False" }; s.log.push({ k: "no", a, b, full: L.filter(d => s.cnt[d] >= inp.rooms).length, n: L.length, wrong: fits }); s.calls.push(["book", g, a, b]); s.said.push(false);
      return add([17, 14, 2, 3], s, fits ? `The desk says no because of ${LONG[bad]}. But <b>every night ${g} would sleep there is free</b>! Counting the leaving day costs the house a guest.` : `${LONG[bad]} night is full, so the desk says no and writes <b>nothing</b>. ${L.length > 1 ? "One full night is enough to refuse the whole stay." : "Another date might work."}`,
        fits ? `${bad >= b ? `${12 + bad} March is ${g}'s check-out day, not a night of this stay` : `${c("booked")} for ${12 + bad} March is ${s.cnt[bad]}, but ${!real ? "nobody sleeps" : `only ${N(real)} guest${real > 1 ? "s" : ""} sleep${real > 1 ? "" : "s"}`} there`}. With ${c("start < end")} this stay would fit: the overlap test needs ${c("&lt;")} too.` : `${c("booked")} for ${12 + bad} March is ${s.cnt[bad]}, not below ${c("rooms")}. ${open ? `Same as the overlap test with ${r.g}: ${c(`${12 + a} &lt; ${12 + r.b}`)} and ${c(`${12 + r.a} &lt; ${12 + b}`)}.` : "Nothing is changed."}`, q);
    }
    add([17, 14, 2, 3], s, `The desk looks at ${L.length > 1 ? "every one of those nights" : "that night"} first. ${touch && open ? `${who} leaves on ${LONG[a]} morning, before ${g} arrives, so there's <b>no clash</b>.` : L.length > 1 ? "There's a room on each of them, so nothing stands in the way." : "There's a room."}`, `${c("available")} is True: ${c("booked[d] &lt; rooms")} for ${L.length > 2 ? `all ${L.length} nights` : L.length > 1 ? "both nights" : "that night"}. ${touch && open ? `${who}'s end is ${12 + a} and ${g}'s start is ${12 + a}, and ${c(`${12 + a} &lt; ${12 + a}`)} is False: no overlap.` : "Nothing has changed yet."}`, touch && open ? ask(s, "touch", turn) : null);
    const cost = sum(L.map(d => RATE[d])), flat = RATE[a] * L.length, alt = open ? cost + RATE[b] : sum(sleep.map(d => RATE[d])), q2 = new Set([cost, flat, alt]).size === 3 ? ask(s, "price", { q: { e: `Friday, Saturday and Sunday nights cost 150, the others 100. What does ${g} pay?`, c: `rate() is 150 from Friday to Sunday, else 100. What does book() return for ${g}?` }, opts: [flat, cost, alt].map(String), a: 1, why: { e: `Every night has its own price: ${L.map(d => RATE[d]).join(" + ")}. The price of the first night says nothing about the others.${open ? "" : " One of them is never slept in."}`, c: `One rate(d) for each night: ${L.map(d => RATE[d]).join(" + ")}. Taking the first night's rate for all of them is a common mistake.` } }) : null;
    L.forEach(d => s.cnt[d]++); s.res.push({ g, a, b }); s.req = null; s.bill = L.map(d => ({ d, v: RATE[d] })); s.mark = {}; s.fresh = g; s.back = { e: `Welcome! That's ${cost}`, c: String(cost), ok: 1 }; s.log.push({ k: "yes", a, b }); s.calls.push(["book", g, a, b]); s.said.push(cost);
    add([18, 2, 3, 19, 20, 21, 7], s, s.res.length > 1 ? `${g} is in the diary too and pays ${cost}. The house has now sold ${sum(s.cnt)} of its ${5 * inp.rooms + (open ? 0 : inp.rooms)} nights on this page.` : `Now ${g} is in the diary for ${L.length > 1 ? "all the nights at once" : "that night"}. The bill is ${L.length > 1 ? L.map(d => RATE[d]).join(" + ") + " = " : ""}${cost}. Friday to Sunday nights cost 150, the others 100.`, `${L.length > 1 ? "Every night" : "That night"} gets ${c("booked[d] += 1")}. The price is ${c(L.map(d => RATE[d]).join(" + ") + (L.length > 1 ? " = " + cost : ""))}, one ${c("rate(d)")} per night.`, q2);
  }
  function press(s, k, add, inp) {
    if (k[0] === "b") return book(s, +k[1], +k[2], add, inp);
    if (k === "undo") k = s.res.length ? "x" + s.res[s.res.length - 1].g : "x";
    s.fresh = ""; if (k === "clear" || k[0] === "d") { s.req = null; s.mark = {}; s.bill = []; s.back = null; }
    if (k === "clear") { s.pick = null; return add(null, s, "All right, start again: press the day the next guest arrives.", "The choice is empty again. Press a day for <code>start</code>."); }
    if (k[0] === "d") {
      const d = +k[1];
      if (s.pick !== null && d > s.pick) return book(s, s.pick, d, add, inp);
      if (d === 5) return add(null, s, `This page ends on Tuesday, so nobody can arrive then. ${s.pick === null ? "Press an earlier day." : ""}`, `17 March is the last day in the picture. It can be an ${c("end")}, but not a ${c("start")}.`);
      const same = s.pick === d; s.pick = d;
      return add(null, s, same ? `Arriving and leaving on ${LONG[d]} would be no night at all. Press a later day for leaving.` : `Someone arrives on ${LONG[d]}. Now press the day they leave.`, same ? `${c(`nights(${12 + d}, ${12 + d})`)} yields nothing, so there would be nothing to book. Press a later day for ${c("end")}.` : `${c(`start = ${12 + d} March`)}. Now press the day for ${c("end")}.`);
    }
    s.req = null; s.mark = {}; s.bill = []; s.back = null; s.pick = null;
    const r = s.res.find(z => z.g === k.slice(1)); if (!r) return add(null, s, "That guest isn't in the diary any more. Press two days to write in a new one.", "That reservation isn't in <code>res</code> any more. Press two days to call <code>book()</code>.");
    const L = nights(r.a, r.b, inp.rule); L.forEach(d => s.cnt[d]--); s.res = s.res.filter(z => z !== r); s.log.push({ k: "off", g: r.g }); s.calls.push(["cancel", r.g]); s.said.push(null); s.back = { e: `${r.g} isn't coming`, c: "None" };
    add([23, 24, 2, 3, 25], s, `${r.g} cancels. ${L.length > 1 ? `${L.length > 2 ? "All " + N(L.length) : "Both"} nights are` : "The night is"} for sale again, so a guest who heard "no" may fit now.`, `${c("res.pop")} finds the dates, and ${c("booked[d] -= 1")} gives back exactly the nights that ${c("book")} took.`);
  }
  const fresh = quiz => ({ cnt: [0, 0, 0, 0, 0, 0], res: [], req: null, pick: null, turn: 0, mark: {}, bill: [], back: null, fresh: "", log: [], calls: [], said: [], asked: [], quiz });
  const wrap = first => ({ rooms: 1, rule: "open", first });
  PLAY({
    id: "lld.hotel",
    name: { e: "One leaves on Sunday, one arrives on Sunday", c: "Hotel bookings: nights, not days" },
    aim: { e: "See why a hotel counts nights, not days, and why a stay gets all its nights or none.", c: "See why end isn't a night of the stay, and why book() takes all nights or none." },
    link: ({ rule }) => rule === "open" ? { e: "Each bed between two days is one night on the calendar. Every bed of a stay must be free. The leaving day needs no bed, so two stays that meet there don't overlap.", c: "<code>booked</code> counts rooms per night, not room numbers. <code>start</code> is a night, <code>end</code> isn't: start1 &lt; end2 and start2 &lt; end1. And it's all nights or none." }
      : { e: "Each bed between two days is one night on the calendar. This desk also counts the leaving day as a night, so two stays that only meet on that day seem to overlap.", c: "With <code>&lt;=</code>, <code>nights()</code> also yields <code>end</code>. So two stays that only touch seem to overlap, and a night is blocked when nobody sleeps there." },
    story: { e: "A small guest house rents rooms by the night. Guests come in the afternoon and leave in the morning.", c: "<code>booked</code> counts the rooms taken for each night in March. <code>book</code> takes every night of a stay or none." },
    task: { e: "Find out who gets a room, who doesn't, and why.", c: "Find out what book() returns for each guest, and why." },
    press: { e: "Press the day someone arrives, then the day they leave. Press a guest to cancel their stay.", c: "Press two days to call book(). Press a guest to call cancel()." },
    watch: ({ rule }) => rule === "open" ? { e: "The beds between the days. Which of them does a stay need, and what about the day of leaving?", c: "The numbers between the days. Which of them does a stay need, and what about <code>end</code>?" }
      : { e: "Beds that count as taken although nobody sleeps in them. Who hears a \"no\" because of them?", c: "Nights that <code>booked</code> counts although nobody sleeps there. Who gets <code>False</code> because of them?" },
    got: ({ rule }) => rule === "open" ? { e: "You book nights, not days. The day of leaving needs no night, so the next guest can arrive on that same day. And a stay needs all its nights: if one of them is full, the desk writes nothing down.", c: "<code>nights()</code> includes <code>start</code> but not <code>end</code>, so one stay can start on the day another one ends. And <code>book()</code> checks every night before it changes any: if one is full, nothing is booked." }
      : { e: "This desk also blocks the night after a guest has left. That guest pays for a night spent at home, and others can hear \"no\" while a bed is empty. A stay ends with its last night, not with the day of leaving.", c: "With <code>&lt;=</code>, <code>nights()</code> also yields the day of leaving. So <code>booked</code> counts a night when nobody sleeps there, the guest pays for it, and other stays can be refused for nothing. <code>end</code> must stay out." },
    quiz: { q: { e: "A guest has a room from Monday to Thursday. Now she wants to stay until Friday. Which extra night does she really need?", c: "A stay runs from 10 to 13 March. Now the guest wants to leave on the 14th. Which extra night does she really need?" },
      opts: [{ e: "Friday night", c: "The night of the 14th" }, { e: "Thursday night", c: "The night of the 13th" }, { e: "Thursday and Friday nights", c: "The nights of the 13th and the 14th" }], a: 1,
      why: { e: "Until now, her last night was Wednesday, because she was leaving on Thursday morning. Now she sleeps there on Thursday too. On Friday morning she goes home, so Friday night is free for others.", c: "The stay <code>[10, 13)</code> becomes <code>[10, 14)</code>, and only the 13th is new: <code>nights()</code> from 13 to 14 yields the 13th and nothing else. The 14th is <code>end</code>, so it stays free for others." } },
    start: wrap(["b03", "b24", "b35"]),
    inputs: [
      { k: "rule", n: { e: "The day a guest leaves", c: "In nights()" }, t: "pick", opts: [["open", { e: "Is free again", c: "start < end" }], ["shut", { e: "Counts as taken", c: "start <= end" }]] },
      { k: "rooms", n: { e: "Rooms in the house", c: "rooms" }, t: "range", min: 1, max: 3 },
    ],
    restart: true,
    turn: { inp: wrap(["b13", "b02", "b35"]), e: "The same house, but other dates. Who gets a room now, and what does it cost?", c: "The same house, other dates. What does book() return for each guest now?" },
    tries: [
      { n: { e: "The leaving day counts too", c: "The <= bug" }, inp: { rooms: 1, rule: "shut", first: ["b03", "b24", "b35"] } },
      { n: { e: "One full night in the middle", c: "One full night in the middle" }, inp: wrap(["b23", "b05"]) },
      { n: { e: "Two rooms", c: "rooms = 2" }, inp: { rooms: 2, rule: "open", first: ["b03", "b24", "b14"] } },
    ],
    random(r) { const n = k => Math.floor(r() * k), one = () => { const a = n(4); return "b" + a + (a + 1 + n(Math.min(3, 5 - a))); }; return { rooms: 1 + n(2), rule: r() < .7 ? "open" : "shut", first: [one(), one(), one()] }; },
    hint: { e: "Press the day someone arrives, then the day they leave. Press a guest to cancel their stay.", c: "Press two days to call <code>book()</code>. Press a reservation to call <code>cancel()</code>." },
    code: ({ rule }) => R`def nights(start, end):
    while start ${rule === "open" ? "<" : "<="} end:
        yield start
        start += timedelta(days=1)

def rate(d):    # Friday, Saturday, Sunday: 150
    return 150 if d.weekday() >= 4 else 100

class Hotel:
    def __init__(self, rooms):
        self.rooms = rooms
        self.booked, self.res = Counter(), {}
    def available(self, start, end):
        return all(self.booked[d] < self.rooms
                   for d in nights(start, end))
    def book(self, guest, start, end):
        if not self.available(start, end): return False
        for d in nights(start, end):
            self.booked[d] += 1
        self.res[guest] = (start, end)
        return sum(rate(d) for d in nights(start, end))
    def cancel(self, guest):
        start, end = self.res.pop(guest)
        for d in nights(start, end):
            self.booked[d] -= 1`,
    run(inp, add) {
      const s = fresh(true);
      add([11, 12], s, `The diary for these days is empty, and the house has ${N(inp.rooms)} ${inp.rooms > 1 ? "rooms" : "room"}. ${inp.rule === "open" ? "What it sells is <b>nights</b>, not days." : "This desk keeps a room for the leaving day too. Watch what that costs."}`, `${c("booked")} is an empty ${c("Counter")}: 0 rooms taken on every night. ${inp.rule === "open" ? "It counts rooms of one type, not room numbers." : `Look at ${c("nights")}: it says ${c("start &lt;= end")} now.`}`);
      for (const k of inp.first) press(s, k, add, inp);
      s.req = null; s.mark = {}; s.bill = []; s.back = null; s.turn = 0; s.fresh = "";
      const free = s.cnt.map((n, d) => n < inp.rooms && d < 5 ? d : -1).filter(d => d >= 0);
      const meet = s.res.map(r => [s.res.find(z => z.b === r.a), r]).find(x => x[0]), lost = s.log.some(g => g.wrong);
      add(null, s, `${and(s.res.map(r => r.g))} ${s.res.length > 1 ? "have" : "has"} a room. ${inp.rule === "open" ? `${meet ? `${meet[0].g} leaves and ${meet[1].g} arrives on ${LONG[meet[1].a]}, and they still don't share a night. ` : ""}${free.length ? `${ngt(free)} ${free.length > 1 ? "have" : "has"} space.` : inp.rooms > 1 ? "Every room is sold on every night." : "Every night is sold, and none of them twice."}` : lost ? "Somebody else heard a no, although their bed would have been empty. That's the price of counting the leaving day." : "Each of them also pays for a night at home, because this desk counts the leaving day."}`,
        inp.rule === "open" ? `${meet ? `${meet[0].g}'s ${c("end")} is ${meet[1].g}'s ${c("start")}, and that's no overlap. ` : ""}${free.length ? `${c("booked")} still has room on ${and(free.map(d => 12 + d))}.` : `${c("booked")} is ${inp.rooms} on every night, and never more.`}` : `${c("start &lt;= end")} counted a night that nobody uses${lost ? ", and so a stay that fits was refused" : ""}. One sign too many: ${c("&lt;")} is right.`);
      s.quiz = false;
      return [s.said, s.cnt];
    },
    act(s, k, add, inp, o) { s.quiz = false; let E = o && o.skipped ? "The example was finished first. " : ""; press(s, k, (l, st, e, d, q) => { add(l, st, E + e, E + d, q); E = ""; }, inp); },
    acts: (s, { code }) => [{ k: "undo", n: { e: "Cancel newest", c: "cancel newest" }, ic: code ? "" : "close", off: !s.res.length }, { k: "clear", n: { e: "Choose again", c: "clear the choice" }, ic: code ? "" : "sync", off: s.pick === null }],
    tap: k => ({ act: k }),
    draw(s, { inp, code }) {
      const open = inp.rule === "open", L = s.res.map(r => ({ ...r, cls: r.g === s.fresh ? "on" : "seen" })).concat(s.req || []), rows = Math.max(3, L.length), h = 114 + rows * 36, nn = open ? 5 : 6, W = open ? 60 : 54, X = i => 28 + W * i;
      return [
        { t: "graph", h, mw: 520, can: "Press two days, or a guest", cap: code ? "days in March, and booked[d] of rooms" : "The diary: days, and a bed for each night", alt: "Six days, the nights between them, and below them one bar for each guest",
          nodes: [...DAY.map((v, d) => ({ k: "d" + d, x: X(d), y: 20, box: true, bw: code ? 53 : 50, v: code ? v + " " + (12 + d) : v, tap: "d" + d, lbl: `${LONG[d]}, ${s.cnt[d]} of ${inp.rooms} rooms taken for the night. Press to ${s.pick === null || d <= s.pick ? "arrive" : "leave"}`, cls: s.pick === d ? "on" : "" })),
            ...DAY.slice(0, nn).map((_, d) => ({ k: "n" + d, x: X(d) + W / 2, y: 66, ...(code ? { box: true, bw: 46 } : { pic: "bed", pw: 38 }), v: code ? `${s.cnt[d]} of ${inp.rooms}` : s.cnt[d] >= inp.rooms ? "full" : inp.rooms - s.cnt[d] + " free", cls: s.mark[d] || (s.cnt[d] >= inp.rooms ? "seen" : "") })),
            ...DAY.map((_, d) => ({ k: "z" + d, x: X(d), y: h - 2, r: 1, v: "", cls: "dim" })),
            ...L.map((r, i) => { const x0 = X(r.a) + 7, x1 = open ? X(r.b) - 7 : X(r.b) + 47; return { k: "g" + r.g, x: (x0 + x1) / 2, y: 128 + i * 36, box: true, bw: x1 - x0, v: r.g, cls: r.cls, tap: r === s.req ? undefined : "x" + r.g, lbl: `${r.g}, from ${LONG[r.a]} to ${LONG[r.b]}. Press to cancel` }; })],
          edges: DAY.map((_, d) => ({ a: "d" + d, b: "z" + d, cls: "dim" })) },
        { t: "text", half: true, more: true, cap: code ? "returned" : "The desk says", v: s.back ? (code ? s.back.c : s.back.e) : s.pick !== null ? (code ? `start = ${12 + s.pick}, end = ?` : `From ${LONG[s.pick]} until…?`) : s.req ? (code ? "…" : "Let me look…") : code ? "nothing yet" : "When would you like to come?", cls: s.back ? (s.back.ok ? "ok" : s.back.c === "False" ? "bad" : "") : "" },
        { t: "list", kind: "plain", half: true, more: true, cap: s.bill.length && s.bill[0].v ? (code ? "rate(d) for each night" : "The bill, night by night") : code ? "available(): night by night" : "Looking at each night", items: s.bill.map(b => ({ v: code ? 12 + b.d : DAY[b.d], sub: b.v ? b.v : b.bad ? "full" : "free", k: "n" + b.d, cls: b.bad ? "bad" : b.v ? "" : "ok" })), empty: code ? "no call" : "nothing to look at" },
      ];
    },
    goals: [
      { n: { e: "One room: get three guests in, with every night from Thursday to Monday sold", c: "rooms = 1, start < end: three reservations and no night free from 12 to 16" },
        hint: { e: "One of the guests has two nights. Could two people share them out?", c: "One reservation has two nights. Could two shorter stays take them?" }, how: { e: "It cancels Cho, who has Sunday and Monday nights. Then one guest takes Sunday night and another one Monday night. With Ana, that makes three.", c: "It cancels Cho's stay from 15 to 17. Then one stay runs from 15 to 16 and one from 16 to 17. They touch but don't overlap, so both fit." },
        ok: x => x.inp.rooms === 1 && x.inp.rule === "open" && x.s.res.length === 3 && x.s.cnt.slice(0, 5).every(n => n === 1), by: { inp: wrap(["b03", "b24", "b35"]), acts: ["undo", "d3", "d4", "d4", "d5"] } },
      { n: { e: "Get a \"no\" for three or more nights because of only one. Then make that very stay possible", c: "Get False for 3+ nights with only one full. Then cancel someone and book those dates" },
        hint: { e: "Ask for a long stay across one full night. Who sleeps there on that night?", c: "Ask for a long stay across one full night. Whose reservation is it?" }, how: { e: "Only Saturday night is full, because of Ana, but the long stay needs it. So the desk said no. When Ana cancels, every night is free, and the same dates work.", c: "Only the 14th is full, because of Ana, and one full night is enough for False. <code>cancel()</code> gives it back, so the same call now succeeds." },
        ok: x => { const G = x.s.log, z = G[G.length - 1]; if (!z || z.k !== "yes" || !x.acts.length) return false; const i = G.findIndex(g => g.k === "no" && g.a === z.a && g.b === z.b && g.full === 1 && g.n >= 3); return i >= 0 && G.slice(i).some(g => g.k === "off"); }, by: { inp: wrap(["b23", "b05"]), acts: ["xAna", "d0", "d5"] } },
      { n: { e: "\"Counts as taken\": send your own guest away though the room is empty every night they'd sleep", c: "With <=: get False for a stay of your own that start < end would accept" },
        hint: { e: "Ana has gone home on one of these days, but the desk still counts that night. Try to arrive then.", c: "Ana's end day still counts as a night. Try a stay that starts on it." }, how: { e: "Ana goes home on Sunday, but this desk still counts Sunday night as taken. So a guest who comes on Sunday hears no, and the bed stays empty.", c: "Ana's <code>end</code> is the 15th, and <code>&lt;=</code> counts it as a night. So a stay from 15 to 16 gets False, although nobody sleeps there." },
        ok: x => { const G = x.s.log, z = G[G.length - 1]; return x.inp.rule === "shut" && x.acts.length > 0 && !!z && z.k === "no" && z.wrong; }, by: { inp: { rooms: 1, rule: "shut", first: ["b03", "b24", "b35"] }, acts: ["d3", "d4"] } },
    ],
    think: ["Ask what is really sold or used up. Here it's the <b>night</b>, not the day and not the room number.", "Write a time span as <b>start included, end not included</b>. Then one can begin exactly where the other ends.", "Two spans overlap when <b>each starts before the other ends</b>: <code>a.start < b.end and b.start < a.end</code>.", "Check every part first, then take all of them. One full night means nothing is taken."],
    life: ["Meeting rooms: a meeting from 9 to 10 and one from 10 to 11 don't clash in a calendar.", "Rental cars: one customer brings the car back, and the next one can take it the same day.", "Python itself: <code>range(3, 6)</code> gives 3, 4, 5. The end isn't included."],
    map: [["A night in the diary", "One day <code>d</code> in <code>booked</code>"], ["How many rooms are taken that night", "<code>booked[d]</code>"], ["Arriving in the afternoon, leaving in the morning", "<code>start</code> included, <code>end</code> not"], ["Looking at every night first", "<code>available()</code>"], ["The bill, night by night", "<code>sum(rate(d) …)</code>"], ["A guest cancels", "<code>cancel()</code> gives the nights back"]],
    limit: "The prices are made up. A real hotel has several room types, chooses the room itself at check-in, and may keep a fee when someone cancels late. And when two websites book at the same moment, checking and writing must be one transaction, or the last room is sold twice.",
    pre: "from collections import Counter\nfrom datetime import date, timedelta\ndef D(d): return date(2026, 3, d)",
    py(inp, acts) { const s = fresh(false), no = () => {}; for (const k of inp.first) press(s, k, no, inp); s.turn = 0; s.pick = null; for (const k of acts) press(s, k, no, inp);
      return `h = Hotel(${inp.rooms})\nlog = []\n${s.calls.map(([f, g, a, b]) => `log.append(h.${f}("${g}"${f === "book" ? `, D(${12 + a}), D(${12 + b})` : ""}))`).join("\n")}\nRESULT = [log, [h.booked[D(d)] for d in range(12, 18)], [[g, a.day - 12, b.day - 12] for g, (a, b) in h.res.items()]]`; },
    out: R => { const s = R.steps[R.steps.length - 1].s; return [s.said, s.cnt, s.res.map(r => [r.g, r.a, r.b])]; },
  });
})();
}
// ==== lld.ratelimiter ====
// A guard at a rope bridge: about 3 people in 6 seconds. Three ways to keep count, and the same people for all of them.
(() => {
  const LIM = 3, WIN = 6, RATE = .5, END = 18, T0 = [4, 5, 5, 5, 6, 6, 6, 11], c = t => `<code>${t}</code>`;
  const word = n => ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"][n] || String(n), people = n => n === 1 ? "one person" : word(n) + " people", secs = n => n === 1 ? "1 second" : n + " seconds";
  // how many got in during the busiest 6 seconds
  const most = P => Math.max(0, ...P.map(p => P.filter(q => q <= p && q > p - WIN).length));
  const half = n => Number.isInteger(n) ? String(n) : (n > 1 ? Math.floor(n) : "") + "½", bowl = n => n === 0 ? "empty" : n < 1 ? "half a token" : half(n) + (n > 1 ? " tokens" : " token");
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const row = t => Math.floor(t / WIN) * WIN;
  PLAY({
    id: "lld.ratelimiter",
    name: { e: "How does a guard keep a bridge from filling up?", c: "Rate limiter: 3 requests per 6 seconds" },
    aim: { e: "Find out how many people may come at once, and how many in the long run.", c: "See what capacity and rate decide in a token bucket, and where a fixed window fails." },
    link: ({ algo }) => algo === "bucket" ? { e: "Each person is a request, and the bowl is the bucket. Its size says how many may come at once. The refill says how many may come in the long run.", c: "Each key has a bucket of its own. <code>capacity</code> says how many requests may come at once, <code>rate</code> how many in the long run. A False means: too many, try later." }
      : algo === "fixed" ? { e: "Each person is a request. The page is a fixed window: a count that starts again at 0. It's cheap, but when the page turns, too many can get through.", c: "A fixed window is one counter that starts again at 0. It needs one number per key, but up to twice the limit can pass around a boundary." }
      : { e: "Each person is a request. The notebook is a sliding log: it always looks back over the last 6 seconds. That's exact, but every time has to be stored.", c: "A sliding log stores the time of each request that passed and always looks back 6 seconds. That's exact, but it costs memory for every request." },
    story: { e: "An old rope bridge can take about 3 people every 6 seconds. A guard says yes or no to everyone who comes.", c: `${c("allow(key)")} says True or False to each request. The three ways to count don't let the same ones through.` },
    task: { e: "Find out who gets in, who doesn't, and why.", c: "Find out what allow() returns each time, and why." },
    press: { e: "Press a second to send one more person then. The fifth press empties it.", c: "Press a second to add a request then. The fifth press empties it." },
    watch: ({ algo }) => algo === "fixed" ? { e: "The page with the marks. What does the guard still know once it has been turned?", c: "The count of the window. What does it still know about earlier requests when a new window starts?" }
      : algo === "log" ? { e: "The entries in the notebook. Which of them still count when the next person comes?", c: "The times in <code>q</code>. Which of them still count when the next request comes?" }
      : { e: "The tokens in the bowl. How many are there after a crowd, and how many after a quiet time?", c: "The number in <code>tokens</code>. What is it after a burst, and what after a quiet time?" },
    got: ({ algo }) => algo === "fixed" ? { e: "A clean page knows nothing of the people who have just gone in. So the guard can follow the rule on every page, and the bridge can still get too full.", c: "Each window has a <code>count</code> of its own, and nothing is carried over. So <code>allow()</code> can keep the limit in every window, and too many requests can still pass within 6 seconds." }
      : algo === "log" ? { e: "This guard looks back from the very moment when somebody comes. So the limit holds for any 6 seconds, wherever you start to count. There's no turn of a page where a crowd can slip through.", c: "<code>allow()</code> looks back from <code>now</code>, not from the start of a window. So the limit holds for any 6 seconds, wherever you start to count. There's no boundary where two counts add up." }
      : { e: "A full bowl lets a small crowd in at once. After that, people get in only as fast as tokens come back. The guard works that out when the next person comes, so nobody has to fill the bowl in between.", c: "A full bucket lets a burst of <code>capacity</code> requests pass at once. After that, <code>rate</code> decides. The tokens are worked out when a request comes, so no timer has to run." },
    quiz: ({ algo }) => algo === "fixed" ? { q: { e: "You may choose when the guard turns the page. Which of these rules can this guard keep exactly?", c: "You may choose <code>limit</code> and <code>window</code>. Which of these limits does <code>FixedWindow</code> keep exactly?" },
      opts: [{ e: "3 free coffees in any 30 days", c: "500 requests in any 24 hours" }, { e: "3 people in a lift at the same time", c: "500 requests running at the same time" }, { e: "3 free coffees per calendar month", c: "500 requests per calendar day in UTC" }], a: 2,
      why: { e: "The calendar starts again on the 1st, just like the page, so nothing gets lost at the turn. \"Any 30 days\" looks back across it. And for a lift, you must also count the people who get out.", c: "With Unix time and a <code>window</code> of 86,400 seconds, <code>slot</code> changes at midnight UTC, just like the limit. \"Any 24 hours\" looks back across midnight. And for running requests, you must also count those that finish." } }
      : algo === "log" ? { q: { e: "A bigger bridge can take 1,000 people an hour, and its guard keeps a notebook like this one. What must be in it at a busy time?", c: "The same class with <code>limit=1000</code> and <code>window=3600</code>. What does <code>q</code> hold for one busy key?" },
      opts: [{ e: "One number, how many went in", c: "One count for the whole hour" }, { e: "Up to 1,000 entries", c: "Up to 1,000 timestamps" }, { e: "Only the last 3 entries", c: "Never more than 3 timestamps" }], a: 1,
      why: { e: "One entry for each person who went in during the last hour. A number alone can't tell how many of them went in more than an hour ago. That's the price for being exact.", c: "One timestamp for each request that passed in the last hour. A count alone can't tell how many of them are too old by now. With many keys, that memory is the price for being exact." } }
      : { q: { e: "The bowl gets room for 6 tokens instead of 3. As before, half a token comes back every second. What changes?", c: "<code>capacity</code> goes from 3 to 6, and <code>rate</code> stays 0.5. What changes?" },
      opts: [{ e: "A bigger crowd can get in at once", c: "A bigger burst can pass at once" }, "The maximum per hour doubles too", { e: "Nothing, the refill decides it all", c: "Nothing, rate alone sets the limit" }], a: 0,
      why: { e: "The size of the bowl decides how big a crowd can be after a quiet time. Over a whole hour, it's the tokens coming back that count, and they come as slowly as before.", c: "<code>capacity</code> is the biggest burst, and <code>rate</code> limits the average over a long time. They're two separate promises, so you can change one and keep the other." } },
    start: { algo: "bucket", times: [0, 0, 0, 1, 2, 10, 10, 10, 10] },
    inputs: [
      { k: "algo", n: { e: "How the guard counts", c: "Algorithm" }, t: "pick", opts: [["fixed", { e: "Clean page", c: "Fixed window" }], ["log", { e: "Notebook", c: "Sliding log" }], ["bucket", { e: "Tokens", c: "Token bucket" }]] },
      { k: "times", n: { e: "People come at second", c: "Requests at second" }, t: "list", max: 40 },
    ],
    fix(n) { if (Array.isArray(n.times)) n.times = n.times.slice().sort((a, b) => a - b); return n; },
    check(n) {
      const L = n.times; if (!Array.isArray(L) || !L.length) return "Somebody has to come. Press another second first, or type one from 0 to 17.";
      if (!L.every(t => Number.isInteger(t) && t >= 0 && t < END)) return "Use whole seconds from 0 to 17.";
      if (L.some(t => L.filter(x => x === t).length > 4)) return "Four in one second is the most that fits in a box.";
      return L.length > 12 ? "Twelve is the most here. Press a second with four in it to empty it, or open Change it and take some out." : "";
    },
    turn: { inp: { algo: "bucket", times: [3, 3, 6, 7, 7, 8, 12] }, e: "The same bowl, but people come at other times. How many tokens are in it when they come?", c: "The same bucket, other times. How many tokens are there at each call?" },
    tries: [
      { n: { e: "Clean page: a crowd comes", c: "Fixed window: a burst at the boundary" }, inp: { algo: "fixed", times: T0 } },
      { n: { e: "Notebook: the same crowd", c: "Sliding log: the same requests" }, inp: { algo: "log", times: T0 } },
      { n: { e: "Tokens: one every 2 seconds", c: "Token bucket: steady requests" }, inp: { algo: "bucket", times: [0, 2, 4, 6, 8, 10, 12, 14] } },
    ],
    random(r) { const n = k => Math.floor(r() * k), L = []; while (L.length < 9) { const t = n(3) ? 3 + n(6) : n(END); if (L.filter(x => x === t).length < 4) L.push(t); } return { algo: ["fixed", "log", "bucket"][n(3)], times: L.sort((a, b) => a - b) }; },
    hint: { e: "Press a second to send one more person then. The fifth press empties it.", c: "Press a second to add a request then. The fifth press empties it." },
    code: ({ algo }) => algo === "fixed" ? R`class FixedWindow:
    def __init__(self, limit, window, clock):
        self.limit, self.window = limit, window
        self.clock = clock
        self.count = {}    # (key, window number) -> count
    def allow(self, key):
        slot = (key, self.clock() // self.window)
        used = self.count.get(slot, 0)
        if used < self.limit:
            self.count[slot] = used + 1
            return True
        return False

limiter = FixedWindow(limit=3, window=6, clock=clock)` : algo === "log" ? R`class SlidingLog:
    def __init__(self, limit, window, clock):
        self.limit, self.window = limit, window
        self.clock = clock
        self.log = defaultdict(deque)    # key -> times
    def allow(self, key):
        now, q = self.clock(), self.log[key]
        while q and q[0] <= now - self.window:
            q.popleft()
        if len(q) < self.limit:
            q.append(now)
            return True
        return False

limiter = SlidingLog(limit=3, window=6, clock=clock)` : R`class TokenBucket:
    def __init__(self, capacity, rate, clock):
        self.cap, self.rate = capacity, rate
        self.clock = clock
        self.state = {}    # key -> (tokens, last time)
    def allow(self, key):
        now = self.clock()
        tokens, last = self.state.get(key, (self.cap, now))
        earned = (now - last) * self.rate
        tokens = min(self.cap, tokens + earned)
        ok = tokens >= 1
        if ok:
            tokens -= 1
        self.state[key] = (tokens, now)
        return ok

limiter = TokenBucket(capacity=3, rate=0.5, clock=clock)`,
    run({ algo, times }, add) {
      const s = { now: null, res: [], mem: algo === "bucket" ? LIM : [], wait: 0, end: false }, asked = [], ask = (k, q) => { if (asked.includes(k)) return null; asked.push(k); return q; };
      const yn = (a, e, d, x) => ({ opts: [{ e: "Yes", c: "True" }, { e: "No", c: "False" }, x], a, why: { e, c: d } }), pass = () => times.filter((_, i) => s.res[i]);
      add(algo === "fixed" ? [3, 4, 5] : algo === "log" ? [3, 4, 5] : [3, 4, 5], s,
        algo === "fixed" ? "This guard has a page with room for 3 marks. Every 6 seconds, at 0, 6 and 12, they turn to a <b>clean page</b>." : algo === "log" ? "This guard writes down the <b>second</b> at which each person went in. After 6 seconds, an entry gets crossed out." : "This guard has a bowl with 3 <b>tokens</b>, and each person who goes in takes one out. Every second, half a token comes back, until there are 3 again.",
        algo === "fixed" ? `One counter for each key and window. Window 0 is seconds 0 to 5, window 1 is 6 to 11. In between, nothing is carried over.` : algo === "log" ? `${c("log")} keeps a queue of times for each key. Only requests that pass go in, and those 6 seconds old or more leave at the next call.` : `${c("state")} keeps two numbers for each key: the tokens and the last time. Rate 0.5 means 3 tokens in 6 seconds.`);
      times.forEach((t, i) => {
        const P = pass(), near = P.filter(p => p > t - WIN).length, was = s.now, gap = was === null ? 0 : t - was, again = i > 0 && !s.res[i - 1]; let ok, q = null; s.now = t;
        if (algo === "fixed") {
          const w = Math.floor(t / WIN), used = was !== null && Math.floor(was / WIN) === w ? s.mem.length : 0, clean = was !== null && Math.floor(was / WIN) !== w; ok = used < LIM;
          if (ok && near >= LIM) q = ask("edge", { q: { e: `Second ${t}. In the last few seconds, ${people(near)} went in. Does the guard let one more in?`, c: `now = ${t}, and ${near} requests passed in the last 6 seconds. What does allow() return?` }, ...yn(0, `The guard only counts the marks on this page. Whoever went in on the page before is forgotten.`, `slot is (key, ${w}), with a counter of its own. The count of window ${w - 1} is never looked at.`, { e: "Yes, but only after a wait", c: "It waits, then returns True" }) });
          else if (!ok) q = ask("rule", { q: { e: `The page has 3 marks, and one more person comes at second ${t}. What does the guard do?`, c: `used is 3 when the next request comes at now = ${t}. What happens to it?` }, opts: [{ e: "Starts a new page right now", c: "A new window starts at once" }, { e: "Sends them away", c: "It's refused" }, { e: `Lets them in and marks it on the next page`, c: `It passes and counts for window ${w + 1}` }], a: 1, why: { e: "A new page only starts at 6, 12 and so on. Until then the answer is no, and they can come again.", c: "used < limit is False. A web service answers 429 and says when to try again." } });
          s.mem = Array(used + (ok ? 1 : 0)).fill("x"); s.wait = ok ? 0 : (w + 1) * WIN - t; s.res.push(ok);
          add(ok ? [7, 8, 9, 10, 11] : [7, 8, 9, 12], s, ok ? near >= LIM ? `${used ? "The page isn't full yet, so one more goes in" : "The page is clean, so the answer is yes"}. That's <b>${word(near + 1)} people</b> within 6 seconds, ${near === 5 ? "<b>twice</b> as many as the bridge is meant for" : "on a bridge meant for 3"}.` : clean ? "A new page has started, so there's space for a mark again." : `${used ? "There's still space on the page." : "The page is empty."} This person gets mark ${used + 1} of 3, and in they go.` : `${gap > 2 ? `Nobody came for a while, but it's still the same page, and it's full.` : "The page is full."} This person has to wait for the next page, at second ${(w + 1) * WIN}.`,
            ok ? near >= LIM ? `${c("slot")} is ${c(`(key, ${w})`)}, where ${c("used")} is only ${used}. So ${near + 1} requests pass within 6 seconds: the <b>burst at the boundary</b>.` : `${c(`${t} // 6 = ${w}`)}, and ${c("used")} is ${used}. The count of window ${w} goes up to ${used + 1}.` : `${c("used")} is 3 in window ${w}, so ${c("allow")} returns False. The next window starts at ${(w + 1) * WIN}: that's what ${c("Retry-After")} can say.`, q);
        } else if (algo === "log") {
          const old = s.mem.filter(p => p <= t - WIN), keep = s.mem.filter(p => p > t - WIN); ok = keep.length < LIM;
          if (!ok && row(t) > row(keep[0])) q = ask("still", { q: { e: `Second ${t}. The notebook says ${keep.join(", ")}. Does this person get in?`, c: `now = ${t} and q is [${keep.join(", ")}]. What does allow() return?` }, ...yn(1, `All three went in less than 6 seconds ago. It doesn't matter that the clock has reached ${t}.`, `Nothing is as old as ${t} - 6 = ${t - WIN}, so nothing leaves q. len(q) is 3, the limit.`, { e: `Yes, a new count began at ${row(t)}`, c: `True: the count started again at ${row(t)}` }) });
          else if (old.length) q = ask("gone", { q: { e: `Second ${t}. The notebook says ${s.mem.join(", ")}. How many of these still count?`, c: `now = ${t} and q is [${s.mem.join(", ")}]. How many are left after the while loop?` }, ...(() => { const O = [...new Set([keep.length, s.mem.length, (keep.length + 1) % 4, (keep.length + 2) % 4])].slice(0, 3).sort(); return { opts: O.map(String), a: O.indexOf(keep.length) }; })(), why: { e: `${t} minus 6 is ${t - WIN}. Everything from second ${t - WIN} or before is crossed out.`, c: `q[0] <= ${t} - 6 removes the times up to ${t - WIN}. They are in order, so it only has to look at the front.` } });
          s.mem = ok ? keep.concat(t) : keep; s.wait = ok ? 0 : keep[0] + WIN - t; s.res.push(ok);
          add([7, 8].concat(old.length ? [9] : [], ok ? [10, 11, 12] : [10, 13]), s, ok ? old.length ? `${old.length > 1 ? "The entries" : "The entry"} from second ${and([...new Set(old)])} ${old.length > 1 ? "are" : "is"} 6 seconds old or more, so ${old.length > 1 ? "they no longer count" : "it no longer counts"}. That makes space.` : `${keep.length ? `Only ${people(keep.length)} went in during the last 6 seconds.` : "The notebook is empty."} The guard writes down ${t}.` : again ? `Still the same three, so it's no until second ${keep[0] + WIN}. A "no" isn't written down, so asking again doesn't make the wait longer.` : `Three people went in during the last 6 seconds. The first of them stops counting at second ${keep[0] + WIN}, so it's no until then.`,
            ok ? `${old.length ? `${c("popleft()")} removes ${and([...new Set(old)])}. ` : keep.length ? `Nothing in ${c("q")} is old enough to leave. ` : `${c("q")} is empty. `}${c("len(q)")} is ${keep.length}, below the limit, so ${c(t)} is appended.` : `${c("len(q)")} is 3, so the answer is False and ${c(t)} isn't stored. A place opens at ${c(`${keep[0]} + 6 = ${keep[0] + WIN}`)}.`, q);
        } else {
          const raw = s.mem + (was === null ? 0 : (t - was) * RATE), tok = Math.min(LIM, raw); ok = tok >= 1;
          if (tok > 0 && tok < 1) q = ask("half", { q: { e: `Second ${t}. There's half a token in the bowl. Does this person get in?`, c: `tokens is 0.5 at now = ${t}. What does allow() return?` }, ...yn(1, "Going in costs one whole token. The half isn't lost: it grows to a whole one in a second.", "tokens >= 1 is False. The 0.5 is kept in state and goes on growing.", { e: "Yes, with half a token left to pay", c: "True, and tokens becomes -0.5" }) });
          else if (gap > 2) { const O = [...new Set([s.mem, tok, raw > tok ? raw : tok + 1])]; if (O.length === 3) q = ask("fill", { q: { e: `At second ${was}, the bowl was ${s.mem ? "down to " + bowl(s.mem) : "empty"}. Now it's second ${t}. What's in it?`, c: `state says (${s.mem}, ${was}), and now = ${t}. What is tokens before this request?` }, opts: O.map(n => ({ e: half(n), c: String(n) })), a: 1, why: { e: raw > tok ? `Half a token a second would make ${half(raw)}, but the bowl holds 3. A long quiet time doesn't save up more.` : `${gap} seconds bring ${half(gap * RATE)} back${s.mem ? `, on top of the ${half(s.mem)} that was left` : ""}.`, c: `min(3, ${s.mem} + ${gap} * 0.5) = ${tok}. No timer ran in between: it's worked out when a request comes.` } }); }
          else if (ok && near >= LIM) q = ask("more", { q: { e: `Second ${t}. ${people(near)[0].toUpperCase() + people(near).slice(1)} went in during the last 6 seconds. Now there ${tok > 1 ? "are" : "is"} ${bowl(tok)} in the bowl. Does this person get in?`, c: `now = ${t}, tokens is ${tok}, and ${near} requests passed in the last 6 seconds. What does allow() return?` }, ...yn(0, "The guard looks only into the bowl. One whole token is enough.", "Only tokens >= 1 counts. How many passed before is already in the number of tokens.", { e: "Only if somebody comes back first", c: "It waits, then returns True" }) });
          s.mem = ok ? tok - 1 : tok; s.wait = ok ? 0 : (1 - tok) / RATE; s.res.push(ok);
          const got = gap * RATE;
          add([7, 8, 9, 10, 11].concat(ok ? [12, 13] : [12], [14, 15]), s, `${gap ? raw > LIM ? "The bowl has filled up again, and more than 3 don't fit. " : `${half(got)} ${got > 1 ? "tokens have" : "token has"} come back since second ${was}. ` : ""}${ok ? near >= LIM ? `There's a token, so the answer is yes. ${s.mem ? bowl(s.mem)[0].toUpperCase() + bowl(s.mem).slice(1) + (s.mem > 1 ? " are" : " is") + " left." : "Now the bowl is empty again."}` : `This person takes one token, so ${s.mem ? bowl(s.mem) + (s.mem > 1 ? " are" : " is") + " left" : "the bowl is empty"}.` : `The bowl ${tok ? "has only half a token" : "is empty"}, so it's no. ${tok ? "Going in costs a whole one. The half stays there and goes on growing." : again ? "Being refused costs no token, so the wait doesn't get longer." : "A crowd got in quickly, and now everyone waits for tokens."}`}`,
            `${gap ? `${c(`min(3, ${raw - got} + ${gap} * 0.5) = ${tok}`)}, worked out only now. ` : was === null ? "A new key starts with a full bucket. " : ""}${ok ? `One token is taken, ${c(s.mem)} ${s.mem === 1 ? "is" : "are"} left.` : `${c(`${tok} >= 1`)} is False. One whole token is there in ${secs(s.wait)}: a good ${c("Retry-After")}.`}`, q);
        }
      });
      const m = most(pass()), no = s.res.filter(x => !x).length; s.end = true; s.wait = 0;
      add(null, s, `${no ? `${people(no)[0].toUpperCase() + people(no).slice(1)} got a "no".` : "Everyone got in."} In the busiest 6 seconds, <b>${word(m)}</b> went in${m > LIM ? ", and the bridge is meant for 3" : ""}. ${algo === "bucket" ? "A full bowl lets three in at once. After that, it's one person every 2 seconds, as fast as the tokens come back." : algo === "log" ? "That's never more than 3. But the guard has to write down every time." : m > LIM ? "This guard forgets everything when the page is turned." : "This time, no crowd came just when the page was turned."}`,
        `${algo === "fixed" ? "Cheap: one number per key. But up to twice the limit can pass around a boundary." : algo === "log" ? "Exact: never more than 3 in any 6 seconds. The price is one stored time per request." : "Two numbers per key: short bursts up to the capacity, and 0.5 per second on average."}`);
      return s.res;
    },
    draw(s, { inp, code }) {
      const T = inp.times, n = s.res.length, P = T.filter((_, i) => s.res[i]), m = most(P), last = s.res[n - 1], inWin = t => s.now !== null && !s.end && (inp.algo === "fixed" ? row(t) === row(s.now) && t <= s.now : inp.algo === "log" ? t <= s.now && t > s.now - WIN : false);
      const cell = t => { const I = T.map((x, i) => x === t ? i : -1).filter(i => i >= 0), v = I.map(i => i >= n ? "?" : s.res[i] ? "✓" : "×").join(""), y = I.filter(i => i < n && s.res[i]).length, x = I.filter(i => i < n && !s.res[i]).length; return { k: "s" + t, x: 35 + 58 * (t % 6), y: 20 + 58 * Math.floor(t / 6), box: true, bw: 53, v, sub: t, tap: "t" + t, lbl: `Second ${t}: ${I.length} came${y ? `, ${y} in` : ""}${x ? `, ${x} refused` : ""}. Press to ${I.length > 3 ? "empty it" : "add one"}`, cls: t === s.now && !s.end ? "on" : inWin(t) ? "seen" : I.length ? "" : "dim" }; };
      const slots = [0, 1, 2].map(i => inp.algo === "bucket" ? (x => ({ pic: code ? undefined : "coin", v: x >= 1 ? 1 : x > 0 ? "½" : "–", sub: x >= 1 ? "token" : x > 0 ? "growing" : "empty", cls: x >= 1 ? "seen" : "dim" }))(Math.max(0, s.mem - i)) : inp.algo === "log" ? { pic: code ? undefined : "person", v: s.mem[i] === undefined ? "–" : s.mem[i], sub: s.mem[i] === undefined ? "empty" : "went in", cls: s.mem[i] === undefined ? "dim" : "seen" } : { ...(code ? { v: s.mem[i] ? "I" : "–", sub: s.mem[i] ? "used" : "free" } : { pic: "person", v: s.mem[i] ? "mark" : "free" }), cls: s.mem[i] ? "seen" : "dim" });
      const w = row(s.now || 0);
      return [
        { t: "graph", h: 176, mw: 480, can: code ? "Press a second to add a request" : "Press a second to send one more person", cap: code ? "Requests: ? waiting, ✓ True, × False" : "Each second: ? comes, ✓ got in, × sent away", alt: "Eighteen seconds, and who came in each of them", nodes: Array.from({ length: END }, (_, t) => cell(t)), edges: [] },
        { t: "cells", half: true, cap: inp.algo === "fixed" ? (code ? `count of window ${w / WIN}` : `The page for seconds ${w} to ${w + 5}`) : inp.algo === "log" ? (code ? "q, oldest first" : "The notebook: who went in when") : code ? `tokens = ${s.mem}` : "The bowl", items: slots },
        { t: "text", half: true, more: true, cap: code ? "allow() returned" : "The guard says", v: s.end ? (code ? `${P.length} True, ${n - P.length} False` : `${P.length} in, ${n - P.length} sent away`) : !n ? (code ? "no call yet" : "Good morning") : last ? (code ? "True" : "Go ahead") : code ? `False (Retry-After: ${s.wait})` : `Not now. Try in ${secs(s.wait)}`, cls: s.end || !n ? "" : last ? "ok" : "bad" },
        { t: "bars", more: true, cap: code ? "Most passed in any 6 seconds (limit 3)" : "Most let in within any 6 seconds", items: [{ n: code ? "passed" : "went in", v: m, show: m, cls: m > LIM ? "bad" : "" }, { n: code ? "limit" : "meant for", v: LIM, show: LIM }], max: 8 },
      ];
    },
    tap(k, s, inp) { const t = +k.slice(1), n = inp.times.filter(x => x === t).length; inp.times = n > 3 ? inp.times.filter(x => x !== t) : inp.times.concat(t).sort((a, b) => a - b); return { inp }; },
    goals: [
      { n: { e: "Clean page: find a moment later than second 6 when six people get in within two seconds", c: "Fixed window: at a later boundary than 6, let 6 requests pass within two seconds" },
        hint: { e: "Under \"How the guard counts\", choose \"Clean page\". After second 6, when is the page turned again?", c: "Choose \"Fixed window\". Where does the window after 6 to 11 begin?" }, how: { e: "The page is turned at second 12. Three people fill the old page at second 11, and three more come right after the turn. So six go in within two seconds.", c: "Window 2 begins at 12. Three requests at 11 use up window 1, three at 12 use window 2. Each count stays at 3, but all 6 pass." },
        ok: x => { const P = x.inp.times.filter((_, i) => x.end && x.result[i]); return x.inp.algo === "fixed" && P.filter(q => q === 11 || q === 12).length >= 6; }, by: { inp: { algo: "fixed", times: [11, 11, 11, 12, 12, 12] } } },
      { n: { e: "Notebook: send nine people or more, and nobody is sent away", c: "Sliding log: 9 or more requests, and every one returns True" },
        hint: { e: "Choose \"Notebook\". Three may go in at once. When do their entries stop counting?", c: "Choose \"Sliding log\". After how many seconds does a time leave q?" }, how: { e: "Three people come at second 0, three at 6 and three at 12. An entry stops counting after 6 seconds, so the notebook is empty for each group.", c: "Three requests each at 0, 6 and 12. Times that are 6 seconds old leave <code>q</code>, so it's empty for each group, and nobody gets False." },
        ok: x => x.end && x.inp.algo === "log" && x.result.length >= 9 && x.result.every(Boolean), by: { inp: { algo: "log", times: [0, 0, 0, 6, 6, 6, 12, 12, 12] } } },
      { n: { e: "Tokens: get five people in within 6 seconds, and nobody is sent away", c: "Token bucket: 5 pass within 6 seconds, and no request is refused" },
        hint: { e: "Use up the full bowl first. Then wait until a whole token is back. How long does that take?", c: "Use up the full bucket first. How long until tokens is 1 again?" }, how: { e: "Three people use up the bowl at second 0. A whole token needs 2 seconds, so one more goes in at second 2 and one at second 4: five people.", c: "Three requests empty the bucket at 0. After 2 seconds, <code>tokens</code> is 1 again, so one passes at 2 and one at 4. That's 5 within 6 seconds." },
        ok: x => x.end && x.inp.algo === "bucket" && x.result.every(Boolean) && most(x.inp.times) >= 5, by: { inp: { algo: "bucket", times: [0, 0, 0, 2, 4] } } },
    ],
    think: ["Say exactly what the limit means: in <b>any</b> 6 seconds, or from one full 6 to the next? Those are different rules.", "Test a rule <b>at its edges</b>: just before and just after the count starts again.", "Ask what must be remembered: one number, a list of times, or two numbers. Exact costs more memory.", "Nothing needs to run while nobody comes. <b>Work out the past when the next one arrives</b>."],
    life: ["Websites that slow you down after several wrong passwords in a row.", "Services on the internet that sell a plan with so many requests per minute, and answer 429 when you go over it.", "Traffic lights at some motorway ramps let one car through every few seconds, so the road doesn't fill up."],
    map: [["A person at the bridge", "A request with a <code>key</code>"], ["The guard says yes or no", "<code>allow(key)</code>"], ["The page with 3 marks", "<code>FixedWindow</code>: one count per window"], ["The notebook with seconds", "<code>SlidingLog</code>: a <code>deque</code> of times"], ["The bowl with tokens", "<code>TokenBucket</code>: <code>(tokens, last)</code>"], ["\"Try in 2 seconds\"", "Status 429 with <code>Retry-After</code>"]],
    limit: "The bridge has one count for everybody. A real limiter keeps a separate one for each user, API key or address. Real requests also come at the same moment on many servers, so the counts live in a shared store and change in one atomic step.",
    pre: "from collections import deque, defaultdict\nclock = lambda: 0",
    py: ({ algo, times }) => `t = [0]\nlimiter.__init__(3, ${algo === "bucket" ? .5 : WIN}, lambda: t[0])\nRESULT = []\nfor t[0] in ${JSON.stringify(times)}:\n    RESULT.append(limiter.allow("u1"))`,
  });
})();
// ==== lld.logger ====
{
// A logger at a summer camp: every note has a level from 1 to 4. The leader's rule filters first, then each place has its own rule.
(() => {
  const LV = ["DEBUG", "INFO", "WARNING", "ERROR"], up = n => n === 3 ? "only 4" : `from ${n + 1} up`, sg = n => n === 3 ? "4" : n + 1 + "+";
  // the four notes: level, button, what is said (everyday, code)
  const EV = { D: [0, "1 Lost sock", "A sock is lost", "cache hit"], I: [1, "2 Lake trip", "Back from the lake", "paid 20"], W: [2, "3 Loose step", "A step is loose", "bank is slow"], E: [3, "4 Fever", "Sam has a fever", "bank is down"] };
  const NM = { pay: ["Leader", "app.pay"], app: ["Office", "app"], file: ["Diary", "file"], screen: ["Board", "screen"], alert: ["Phone", "alert"] };
  const the = { file: "the diary", screen: "the notice board", alert: "the director's phone" }, OUT = ["file", "screen", "alert"], cap = w => w[0].toUpperCase() + w.slice(1), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const START = { first: ["D", "I", "E"], pay: 1, app: 2, file: 0, screen: 1, alert: 3 };
  const CODE = R`LEVELS = {"DEBUG": 10, "INFO": 20, "WARNING": 30, "ERROR": 40}

def full(r): return f"{r['level']} {r['name']}: {r['msg']}"
def short(r): return r["msg"]

class Handler:
    def __init__(self, level, fmt):
        self.level = LEVELS[level]
        self.fmt, self.out = fmt, []
    def emit(self, r):
        if LEVELS[r["level"]] < self.level: return
        self.out.append(self.fmt(r))

class Logger:
    def __init__(self, name, level, parent=None):
        self.name, self.level = name, LEVELS[level]
        self.parent, self.handlers = parent, []
    def log(self, level, msg):
        if LEVELS[level] < self.level: return
        r = {"name": self.name, "level": level, "msg": msg}
        node = self
        while node:
            for h in node.handlers: h.emit(r)
            node = node.parent`;
  const ln = t => CODE.split("\n").findIndex(l => l.includes(t)) + 1;
  const L = { gate: ln("if LEVELS[level] <"), rec: ln("r = {"), node: ln("node = self"), loop: ln("while node"), each: ln("for h in"), test: ln("if LEVELS[r["), out: ln("self.out.append"), up: ln("node = node.parent") };
  const wr = (k, ev) => k === "file" ? [`${ev[0] + 1}, cabin: ${ev[2]}`, `${LV[ev[0]]} app.pay: ${ev[3]}`] : [ev[2], ev[3]];
  const once = (s, k, q) => { if (!s.quiz || s.asked.includes(k)) return null; s.asked.push(k); return q; };

  function press(s, key, add) {
    s.msgs = []; s.at = []; s.no = []; s.ev = null;
    if (NM[key]) {   // press a box: its rule gets one stricter, and after 4 it starts again at 1
      const was = s.lv[key], v = s.lv[key] = (was + 1) % 4, n = NM[key]; s.at = [key]; s.hist = []; s.changes.push(key);
      const e = v === 3 ? "only level 4" : v ? `level ${v + 1} and up` : "everything";
      add(null, s, key === "pay" ? `The leader now passes on ${e}. This is the first rule every note meets, so it counts for <b>all three places</b>.` : key === "app" ? `The office rule is now: ${e}. It's only for notes that <b>start in the office</b>. Notes from the cabin have passed the leader's rule already.` : `${cap(the[key])} now takes ${e}. The other places don't notice.${v < s.lv.pay ? ` But the leader stops everything below ${s.lv.pay + 1}, so nothing below that arrives.` : ""}`,
        key === "pay" ? `<code>app.pay</code> now has the level <code>${LV[v]}</code>. <code>log()</code> checks it first, so it counts for every handler.` : key === "app" ? `<code>app</code> now has the level <code>${LV[v]}</code>. Only <code>app.log()</code> looks at it. Records that come up from <code>app.pay</code> go straight to the handlers.` : `The handler <code>${n[1]}</code> now has the level <code>${LV[v]}</code>. No other handler changes.${v < s.lv.pay ? ` But <code>app.pay</code> drops everything below <code>${LV[s.lv.pay]}</code> earlier.` : ""}`);
      return;
    }
    const ev = EV[key], lv = ev[0], n = ++s.n, nr = lv + 1, name = LV[lv], ok = k => lv >= s.lv[k]; s.ev = key;
    const m = (a, b, good) => ({ k: `${n}${a}${b}`, a, b, v: { e: "" + nr, c: name }, cls: good ? "" : "bad", stop: good ? (a === "src" || b === "app" ? .5 : .62) : .4 });
    const q1 = lv < 2 && !s.lv.file && !ok("pay") ? once(s, "gate", { q: { e: `"${ev[2]}" is level ${nr}, and the leader's rule is "${sg(s.lv.pay)}". The diary takes everything. Will this news be in the diary?`, c: `app.pay is set to ${LV[s.lv.pay]}, its handler file to ${LV[s.lv.file]}. Will this ${name} record be in the file?` }, opts: [{ e: "Yes, the diary takes everything", c: "Yes, the handler accepts it" }, { e: "No, it never gets to the diary", c: "No, it never gets to the handler" }, { e: "No, only the board shows it", c: "No, only screen prints it" }], a: 1, why: { e: `The leader's rule comes first, and it says "${sg(s.lv.pay)}". What the leader drops, no place can take.`, c: "The logger's level is checked before any handler is asked. A handler can only filter what gets through." } }) : null;
    s.at = ["pay"]; s.no = ok("pay") ? [] : ["pay"]; s.msgs = [m("src", "pay", ok("pay"))];
    if (!ok("pay")) {
      s.hist.push({ k: key, to: [], gate: true });
      add([L.gate], s, `"${ev[2]}" is only level ${nr}, and the leader passes on ${s.lv.pay === 3 ? "level 4" : `level ${s.lv.pay + 1} and up`}. So it ends here: nobody writes anything, and nobody loses time.`, `<code>${name}</code> is below <code>${LV[s.lv.pay]}</code>, so <code>log()</code> returns in its first line. No record is made and nothing is formatted: that's cheap.`, q1); return;
    }
    add([L.gate, L.rec], s, s.met ? `"${ev[2]}" is level ${nr}, so it gets past the leader. Now it's up to each place.` : `"${ev[2]}." That's level ${nr}, and the leader passes on ${s.lv.pay ? "level " + (s.lv.pay + 1) + (s.lv.pay < 3 ? " and up" : "") : "everything"}. So it goes on, but no place has taken it yet.`, s.met ? `<code>${name}</code> gets past the first check, and <code>log()</code> makes a new record. The same walk begins again.` : `<code>${name}</code> isn't below <code>${LV[s.lv.pay]}</code>, so <code>log()</code> makes a record <code>r</code>. Now the handlers decide, one by one.`, q1);
    const had = s.out.file.length, got = [], put = k => { if (!ok(k)) { s.no.push(k); return; } got.push(k); s.count[k]++; s.out[k].push({ k: k + n, v: { e: wr(k, ev)[0], c: wr(k, ev)[1] } }); };
    s.no = []; put("file"); s.at = ["file"]; s.msgs = [m("pay", "file", ok("file"))];
    add([L.node, L.loop, L.each, L.test, ...(ok("file") ? [L.out] : []), L.each], s, ok("file") ? had ? `The diary writes this one down too. Later, someone can read there what happened <b>before</b>.` : `The cabin's own diary takes ${s.lv.file ? up(s.lv.file) : "everything"}. It writes the <b>whole line</b>: the level, who said it, and what happened.` : `The cabin's own diary only takes ${s.lv.file === 3 ? "level 4" : `level ${s.lv.file + 1} and up`}, so it leaves this one out. That's only the diary's own answer: the office will still be asked.`,
      ok("file") ? had ? `<code>file</code> accepts it as well. With full lines you can see later what came before an <code>ERROR</code>.` : `<code>file</code> belongs to <code>app.pay</code> and accepts it. Its formatter is <code>full</code>, so the line has the level and the logger's name too.` : `<code>file</code> is set to <code>${LV[s.lv.file]}</code>, so <code>emit()</code> returns. The loop goes on: one handler's no is only for itself.`);
    s.met = true;
    const low = lv < s.lv.app, q2 = low ? once(s, "up", { q: { e: `The office's own rule is "${sg(s.lv.app)}", and this note is a ${nr}. Does it still get to the board and the phone?`, c: `The parent app is set to ${LV[s.lv.app]}, and this record is ${name}. Do app's handlers still see it?` }, opts: [{ e: "No, the office stops it", c: "No, app.level stops it" }, { e: "Yes, they are both asked", c: "Yes, both handlers are asked" }, { e: "Only the phone is asked", c: "Only alert is asked" }], a: 1, why: { e: "The office rule is for notes that start in the office. This one has passed the leader's rule, and that's enough.", c: "The loop goes from node to node and never looks at node.level again. Python's logging module works like this too." } }) : null;
    s.no = []; s.at = ["app"]; s.msgs = [m("pay", "app", true)];
    add([L.up, L.loop], s, `The leader also hands the note up to the office. ${low ? `The office rule says ${up(s.lv.app)}, but that's only for its own notes.` : "There can be many cabins, but the board and the phone are needed only once."}`, `<code>node = node.parent</code> moves up to <code>app</code>. ${low ? `Its level is <code>${LV[s.lv.app]}</code>, but nobody checks it here.` : "So <code>screen</code> and <code>alert</code> are set up once, for every logger below <code>app</code>."}`, q2);
    const two = [ok("screen"), ok("alert")], q3 = two[0] !== two[1] && s.lv.screen > s.lv.alert ? once(s, "one", { q: { e: `This news is level ${nr}. The board's rule is "${sg(s.lv.screen)}", the phone's is "${sg(s.lv.alert)}". Who in the office hears about it?`, c: `The record is ${name}. screen has the level ${LV[s.lv.screen]}, alert has ${LV[s.lv.alert]}. Who writes it?` }, opts: [{ e: "Both the board and the phone", c: "Both of them" }, { e: "Only the phone", c: "Only alert" }, { e: "Nobody: the board's no comes first", c: "Neither: screen returns first" }], a: 1, why: { e: "Each place compares the level with its own rule. The board's no counts only for the board.", c: "Each handler checks its own level in emit(). One handler's return doesn't end the loop." } }) : key === "E" && s.lv.screen === 1 && s.lv.alert === 3 ? once(s, "both", { q: { e: "A fever is level 4. Who in the office hears about it?", c: "The screen takes INFO and up, alert only ERROR. Who gets this ERROR record?" }, opts: [{ e: "Only the phone: it's for level 4", c: "Only alert, the closest match" }, { e: "Only the board, it comes first", c: "Only screen, the first match" }, { e: "Both the board and the phone", c: "Both of them" }], a: 2, why: { e: "\"2+\" includes 4. Every place decides for itself, and one yes doesn't end the round.", c: "A level is a lowest limit, not a drawer to sort into. The loop asks every handler." } }) : null;
    s.at = ["screen", "alert"]; put("screen"); put("alert"); s.msgs = [m("app", "screen", ok("screen")), m("app", "alert", ok("alert"))]; s.hist.push({ k: key, to: got });
    const A = ok("screen"), B = ok("alert"), y = k => ok(k) ? [L.test, L.out, L.each] : [L.test, L.each];
    add([L.each, ...y("screen"), ...y("alert"), L.up, L.loop], s, (A && B ? "Both take it. The board shows it to everyone, and the director's phone rings." : A ? `The board takes it. The phone stays silent: it rings ${s.lv.alert === 3 ? "only for level 4, so people still jump up when it does" : `for level ${s.lv.alert + 1} and up, and this is only a ${nr}`}.` : B ? "The board leaves it out, but the director's phone rings. Each place follows its own rule." : got.length ? "The board and the phone both leave it out. It's in the diary, for whoever looks later." : "Nobody in the office takes it either. The leader passed it on, and still it's written nowhere."),
      (A && B ? "<code>screen</code> and <code>alert</code> both accept it. There's no parent above <code>app</code>, so the loop ends." : A ? `<code>screen</code> accepts it and prints only the message: its formatter is <code>short</code>. <code>alert</code> is set to <code>${LV[s.lv.alert]}</code> and returns.` : B ? `<code>screen</code> is set to <code>${LV[s.lv.screen]}</code> and returns. <code>alert</code> accepts the record.` : got.length ? "Both handlers return without writing. The record is in <code>file</code> only." : "Every handler said no. The record was made for nothing: raising the logger's level would be cheaper."), q3);
  }
  const outOf = s => [...OUT.map(k => s.out[k].map(x => x.v.c)), ["pay", "app", ...OUT].map(k => 10 * s.lv[k] + 10)];
  const lastTo = (s, k) => { const h = s.hist.filter(x => x.k === k); return h.length ? h[h.length - 1] : null; };
  PLAY({
    id: "lld.logger",
    name: { e: "Which news from the cabin reaches whom?", c: "One logger, its parent and three handlers" },
    aim: { e: "See what the logger decides about a message: is it important enough, and where does it go?", c: "See which level filters for every handler, and which only for one." },
    link: { e: "The leader is the logger, and the rule is its level. The diary, the board and the phone are the handlers: each has a level of its own and decides where a message is written.", c: "The logger's level filters first, for all handlers. Each handler then has its own level (where it goes) and its own formatter (how it looks)." },
    story: { e: "At a summer camp, news has a level from 1 (tiny) to 4 (emergency). The leader hears it first and may pass it on.", c: "<code>app.pay</code> writes to <code>file</code>. Its parent <code>app</code> has two handlers: <code>screen</code> and <code>alert</code>." },
    task: { e: "Find out where each piece of news ends up.", c: "Find out which handlers write each record." },
    press: { e: "Press a picture to make its rule stricter. After \"4\" it starts again with \"1+\".", c: "Press a logger or a handler to raise its level. After ERROR it starts again with DEBUG." },
    watch: { e: "The rule under each picture. Which rule counts for everybody, and which only for one place?", c: "The level in each box. Which one counts for every handler, and which only for one?" },
    got: { e: "The first rule counts for everybody: what the leader stops, no place ever sees. After that, each place decides for itself, and a no from one changes nothing for the others.", c: "<code>log()</code> checks the level of its own logger first. What it drops never reaches a handler. After that, each handler compares the record with its own level, and its no counts only for itself." },
    quiz: { q: { e: "The leader now has the director's number too, just like the office. How often does the phone ring for one fever?", c: "<code>alert</code> is now a handler of <code>app.pay</code> as well as of <code>app</code>. How often does it write one ERROR record?" },
      opts: [{ e: "Twice, once for each of them", c: "Twice, once for each logger" }, { e: "Once, because it's the same phone", c: "Once, because it's the same handler" }, { e: "Once, the leader comes first", c: "Once, the closest logger wins" }], a: 0,
      why: { e: "The leader calls the phone, then hands the note up, and the office calls it again. Nobody asks whether it has rung already. It's enough if one of them has the number.", c: "The loop asks the handlers of <code>app.pay</code>, then those of <code>app</code>, and nobody remembers who has the record already. That's a common reason for log lines that appear twice. Add a handler in one place only." } },
    start: START,
    turn: { inp: { first: ["I", "W", "E"], pay: 2, app: 3, file: 0, screen: 3, alert: 2 }, e: "Other rules this time, and the leader is stricter. Where does each piece of news end up now?", c: "Other levels this time, and app.pay is stricter. Which handlers write each record now?" },
    tries: [
      { n: { e: "Everything goes everywhere", c: "All levels at DEBUG" }, inp: { first: ["D", "I"], pay: 0, app: 0, file: 0, screen: 0, alert: 0 } },
      { n: { e: "A strict leader", c: "Logger at ERROR" }, inp: { first: ["W", "E"], pay: 3, app: 0, file: 0, screen: 0, alert: 0 } },
      { n: { e: "Passed on, written nowhere", c: "No handler accepts" }, inp: { first: ["D"], pay: 0, app: 0, file: 2, screen: 2, alert: 3 } },
    ],
    random(r) { const n = () => Math.floor(r() * 4); return { first: [0, 0].map(() => "DIWE"[n()]), pay: Math.floor(r() * 3), app: n(), file: n(), screen: n(), alert: n() }; },
    hint: { e: "Press the leader, the office or a place to make its rule stricter. After \"4\" it starts again with \"1+\".", c: "Press a logger or a handler to raise its level. After <code>ERROR</code> it starts again with <code>DEBUG</code>." },
    code: CODE,
    run(inp, add) {
      const s = { lv: { pay: inp.pay, app: inp.app, file: inp.file, screen: inp.screen, alert: inp.alert }, out: { file: [], screen: [], alert: [] }, count: { file: 0, screen: 0, alert: 0 }, n: 0, ev: null, at: [], no: [], msgs: [], hist: [], changes: [], asked: [], met: false, quiz: true };
      add(null, s, `The cabin sends its news to the leader. From there it can get to three places: the diary, the board and the phone. Everyone has a rule. "2+" means: levels 2, 3 and 4 are fine, a 1 is not.`, "Each box shows its level, the lowest one it lets through. <code>file</code> keeps full lines, <code>screen</code> and <code>alert</code> only the message.");
      inp.first.forEach(k => press(s, k, add));
      const shut = [...new Set(s.hist.filter(h => h.gate).map(h => h.k))], one = shut.length === 1; s.msgs = []; s.at = []; s.no = []; s.ev = null;
      add(null, s, shut.length ? `${and(shut.map(k => `"${EV[k][2]}"`))} never got past the leader, so no place saw ${one ? "it" : "them"}.${s.hist.length > shut.length ? " The rest went to every place, and each place followed its own rule." : ""}` : "All the news got past the leader. After that, every place was asked, and each one followed its own rule.",
        shut.length ? `${and(shut.map(k => `"${EV[k][3]}"`))} ${one ? "was" : "were"} dropped by the level of <code>app.pay</code>, before any handler.${s.hist.length > shut.length ? " For the rest, each handler compared its own level." : ""}` : "Every record got past <code>app.pay</code>. After that, each handler compared its own level.");
      return outOf(s);
    },
    act(s, key, add, inp, { skipped }) { let E = skipped ? ["First the news before this one was passed on. ", "First the call before this one ran to its end. "] : ["", ""]; s.quiz = false; press(s, key, (l, st, e, c, q) => { add(l, st, E[0] + e, E[1] + c, q); E = ["", ""]; }); },
    acts: () => Object.keys(EV).map(k => ({ k, more: k === "W", n: { e: EV[k][1], c: "log " + LV[EV[k][0]] } })),
    tap: k => ({ act: k }),
    draw(s, { code }) {
      const c = code ? 1 : 0, PIC = { pay: "worker", app: "office", file: "notebook", screen: "sign", alert: "phone" }, AT = { pay: [126, 82], app: [220, 82], file: [232, 178], screen: [322, 30], alert: [322, 130] }, node = (k, x, y, bw) => ({ k, x: code ? x : AT[k][0], y: code ? y : AT[k][1], v: NM[k][c] + ": " + (code ? LV[s.lv[k]] : sg(s.lv[k])), ...(code ? { box: true, bw } : { pic: PIC[k] }), tap: k, lbl: `${NM[k][c]}, ${code ? "from " + LV[s.lv[k]] : up(s.lv[k])}. Change it`, cls: s.no.includes(k) ? "bad" : s.at.includes(k) ? "on" : "" }), to = x => s.msgs.some(m => m.a + m.b === x) ? "on" : "";
      return [
        { t: "graph", h: code ? 192 : 230, mw: 480, can: "Press one to change its rule", cap: code ? "Two loggers and three handlers" : "Who hears the news, and their rules", alt: "A logger, its parent and three places that take messages",
          nodes: [node("app", 62, 44, 120), node("pay", 62, 110, 120), node("screen", 292, 20, 126), node("alert", 292, 65, 126), node("file", 292, 110, 126), { k: "src", ...(code ? { x: 62, y: 172, v: "log(…)", box: true, bw: 88 } : { x: 32, y: 82, v: "Cabin", pic: "house" }), cls: s.ev && s.at[0] === "pay" ? "on" : "" }],
          edges: [["src", "pay"], ["pay", "app"], ["pay", "file"], ["app", "screen"], ["app", "alert"]].map(([a, b]) => ({ a, b, dir: true, cls: to(a + b) })), msgs: s.msgs.map(m => ({ ...m, v: code ? m.v.c : m.v.e })) },
        { t: "buckets", more: true, cap: code ? "handler.out, the last two lines of each" : "What is written there (the last two)", cols: OUT.map(k => ({ n: `${NM[k][c]}: ${s.count[k]}`, empty: code ? "[]" : "nothing", items: s.out[k].slice(-2).map(x => ({ k: x.k, v: code ? x.v.c : x.v.e, cls: s.ev && x.k === k + s.n && s.at.includes(k) ? "on" : "" })) })) },
      ];
    },
    goals: [
      { n: { e: "Get a level 1 note into the diary", c: "Get a DEBUG record into the file" },
        hint: { e: "The diary takes everything, so who stops the sock before it gets there? After \"4\" a rule goes back to \"1+\".", c: "file accepts everything, so which level drops the record before? After ERROR it starts again with DEBUG." }, how: { e: "It presses the leader three times: \"3+\", \"4\", then \"1+\". Now the leader passes on everything. The diary's own rule was \"1+\" all along, so the sock is written down.", c: "It raises <code>app.pay</code> three times, until it starts again at DEBUG. Now <code>log()</code> makes a record, and <code>file</code> is set to DEBUG, so it writes it." },
        ok: x => { const h = lastTo(x.s, "D"); return !!h && x.s.changes.length > 0 && h.to.includes("file"); }, by: { acts: ["pay", "pay", "pay", "D"] } },
      { n: { e: "The lake trip goes into the diary only, but a fever still reaches all three", c: "With one setting: INFO goes to file only, ERROR to all three" },
        hint: { e: "Only one place in the office still takes a level 2. Which one?", c: "Which handler of app still accepts INFO?" }, how: { e: "It presses the board once, so its rule is \"3+\". The lake trip is a 2, so only the diary takes it. A fever is a 4, and that's enough for all three rules.", c: "It raises <code>screen</code> to WARNING. INFO is below that, and <code>alert</code> wants ERROR anyway. An ERROR is high enough for all three." },
        ok: x => { const a = lastTo(x.s, "I"), b = lastTo(x.s, "E"); return !!a && !!b && a.to.join() === "file" && b.to.length === 3; }, by: { acts: ["screen", "I", "E"] } },
      { n: { e: "Stop all level 2 news for every place, by making only one rule stricter. Then send one to prove it", c: "Drop INFO for every handler by raising only one level. Then log one to prove it" },
        hint: { e: "Which rule does all the news meet first?", c: "Which level does every record meet first?" }, how: { e: "It presses the leader once, so the rule is \"3+\". The lake trip is a 2, so it ends there. The places keep their own rules, but they never see it.", c: "It raises <code>app.pay</code> to WARNING. INFO is dropped in the first line of <code>log()</code>, so no handler is asked, whatever its own level is." },
        ok: x => { const h = lastTo(x.s, "I"); return x.s.changes.length > 0 && !!h && !!h.gate; }, by: { acts: ["pay", "I"] } },
    ],
    think: ["Ask three questions separately: <b>keep it or not</b>, <b>what does it look like</b>, <b>where does it go</b>. Each gets a part you can swap.", "Put the cheap check first. What will be thrown away anyway shouldn't cost any work.", "\"I can't see my message\": walk its way from the start, and check the rule at every stop.", "Ring the alarm only for what someone must act on now. If it rings for everything, nobody runs any more."],
    life: ["Python's <code>logging</code> module has the same parts: loggers with names like <code>app.pay</code>, handlers, formatters and levels.", "Your phone: some apps may ring, others only show a silent message in the list.", "A shop's servers write a lot to files, and wake up a person only for errors."],
    map: [["The cabin leader", "The logger <code>app.pay</code>"], ["The office", "Its parent, the logger <code>app</code>"], ["Level 1 to 4", "<code>DEBUG</code>, <code>INFO</code>, <code>WARNING</code>, <code>ERROR</code>"], ["Diary, notice board, phone", "Handlers: <code>file</code>, <code>screen</code>, <code>alert</code>"], ["Whole line, or only the news", "The formatters <code>full</code> and <code>short</code>"], ["Handing the note up to the office", "<code>node = node.parent</code>"]],
    limit: "Here writing takes no time. Real files and networks are slow, so big systems put the records in a queue, and a helper writes them while the app goes on. Real files also need <b>rotation</b>: start a new one, delete the oldest, or the disk fills up.",
    pre: "def raise_level(x):\n    x.level = x.level % 40 + 10",
    py: (inp, acts) => { const q = k => `"${LV[inp[k]]}"`, v = { pay: "pay", app: "app", file: "f", screen: "s", alert: "a" }; return `f, s, a = Handler(${q("file")}, full), Handler(${q("screen")}, short), Handler(${q("alert")}, short)\napp = Logger("app", ${q("app")})\npay = Logger("app.pay", ${q("pay")}, app)\napp.handlers = [s, a]\npay.handlers = [f]\n` + inp.first.concat(acts).map(k => v[k] ? `raise_level(${v[k]})` : `pay.log("${LV[EV[k][0]]}", "${EV[k][3]}")`).join("\n") + "\nRESULT = [f.out, s.out, a.out, [x.level for x in (pay, app, f, s, a)]]"; },
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
}
// ==== lld.atm ====
{
// A cash machine: three states, notes planned before the account is touched, and the money put back when the notes get stuck.
(() => {
  const NOTES = [100, 50, 20], AMOUNTS = [60, 80, 100, 120], sum = L => L.reduce((a, b) => a + b, 0);
  const N = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"], and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const some = P => and(NOTES.map((n, i) => P[i] ? N[P[i]] + " " + n + (P[i] > 1 ? "s" : "") : "").filter(Boolean)), dict = P => `{${NOTES.map((n, i) => n + ": " + P[i]).join(", ")}}`;
  // biggest note first, only with the notes that are there
  const planOf = (amount, have) => { const p = NOTES.map((n, i) => { const k = Math.min(Math.floor(amount / n), have[i]); amount -= k * n; return k; }); return { p, left: amount }; };
  // any way at all? The machine doesn't look for it, but the text says when it missed one
  const other = (amount, have, i = 0) => { if (!amount) return [0, 0, 0]; if (i > 2) return null; for (let k = Math.min(Math.floor(amount / NOTES[i]), have[i]); k >= 0; k--) { const r = other(amount - k * NOTES[i], have, i + 1); if (r) { r[i] += k; return r; } } return null; };
  const CODE = R`def plan_notes(amount, notes):
    plan = {}
    for note in (100, 50, 20):
        plan[note] = min(amount // note, notes[note])
        amount -= note * plan[note]
    return plan if amount == 0 else None

class ATM:
    def __init__(self, bank, drawer):
        self.bank, self.drawer = bank, drawer
        self.state = "IDLE"
    def insert(self, card):
        if self.state != "IDLE": return "busy"
        self.card, self.state, self.tries = card, "CARD", 0
        return "enter PIN"
    def pin(self, code):
        if self.state != "CARD": return "not now"
        if self.bank.verify(self.card, code):
            self.state = "AUTH"
            return "choose an amount"
        self.tries += 1
        if self.tries < 3: return "wrong PIN"
        self.state = "IDLE"
        return "card kept"
    def withdraw(self, amount):
        if self.state != "AUTH": return "not now"
        plan = plan_notes(amount, self.drawer.notes)
        if plan is None: return "can't pay this out"
        paid = self.bank.debit(self.card, amount)
        if not paid: return "not enough money"
        if self.drawer.give(plan): return f"take {amount}"
        self.bank.credit(self.card, amount)
        return "jammed, not charged"
    def eject(self):
        self.state = "IDLE"
        return "take your card"`;
  const codeOf = inp => inp.undo === "yes" ? CODE : CODE.replace("self.bank.credit(self.card, amount)", "# nobody tells the bank").replace("jammed, not charged", "jammed, sorry");
  const L = t => CODE.split("\n").findIndex(l => l.includes(t)) + 1;
  const PLAN = [L("plan = plan_notes"), 2, 3, 4, 5, 3, 4, 5, 3, 4, 5, 6];
  // which story the first presses tell: only PINs, a visit without a jam, or a jam before the notes come out
  const scene = ({ first }) => !first.includes("ok") ? "pin" : first.includes("jam") ? "jam" : "look";
  const ask = (s, k, q) => { if (s.asked.includes(k)) return null; s.asked.push(k); return q; };

  // something travels: a card, a yes from the bank, money
  const move = (s, a, b, v, bad) => { s.mv = { k: "m" + ++s.n, a, b, v, bad }; };

  function press(s, key, add, inp) {
    s.via = ""; s.mv = null; s.was = s.state; s.use = null; s.gave = false; s.want = null; const old = s.look; s.look = "";
    const log = (k, c, e, look) => { s.log.push(k); s.said.push(c); s.msg = { e, c }; s.look = look || ""; };
    if (key === "in") {
      if (s.state !== "IDLE") { log("no", "busy", "One card at a time", "bad"); add([L("return \"busy\"")], s, "There's already a card inside, so the slot stays shut. One visit has to end before the next begins.", "The state isn't <code>IDLE</code>, so <code>insert()</code> returns in its first line."); return; }
      const nu = s.kept; s.kept = false; s.state = "CARD"; s.tries = 0; s.via = "in"; log("in", "enter PIN", "Enter your PIN"); move(s, "you", "atm", "card");
      add([L("return \"busy\""), L("self.tries = card"), L("return \"enter PIN\"")], s, (nu ? "The bank has sent you a new card, and you put it in. " : "You put your card in. ") + "The machine knows <b>which</b> account this is, but not yet that it's really you.", `<code>insert()</code> moves the state from <code>IDLE</code> to <code>CARD</code> and sets <code>tries</code> to 0. A card alone allows nothing but <code>pin()</code>.`);
    } else if (key === "out") {
      if (s.state === "IDLE") { s.msg = { e: "No card inside", c: "" }; add(null, s, "There's no card inside, so nothing comes out.", "The state is <code>IDLE</code>: there's no card to eject, so nothing is called."); return; }
      s.state = "IDLE"; s.via = "out"; log("out", "take your card", "Take your card"); move(s, "atm", "you", "card");
      add([L("def eject") + 1, L("def eject") + 2], s, "Your card comes out and the machine is waiting again. The next person starts from the beginning, with their own card and PIN.", "<code>eject()</code> goes back to <code>IDLE</code> from any state. After that, <code>withdraw()</code> is refused until someone has signed in again.");
    } else if (key === "ok" || key === "bad") {
      const g = L("return \"not now\""), v = L("self.bank.verify");
      if (s.state !== "CARD") { log("no", "not now", s.state === "IDLE" ? "Insert your card" : "Choose an amount", "bad"); add([g], s, s.state === "IDLE" ? "A PIN without a card means nothing: the machine wouldn't know whose it is. Put your card in first." : "Your PIN was right already, so the machine isn't asking for one. Choose an amount, or take your card back.", `<code>pin()</code> works only in the state <code>CARD</code>. Now it's <code>${s.state}</code>, so the first line refuses.`); return; }
      if (key === "ok") { s.state = "AUTH"; s.via = "ok"; log("ok", "choose an amount", "Choose an amount"); move(s, "bank", "atm", "yes"); add([g, v, v + 1, v + 2], s, "The bank says the PIN is right. Only now may you do something with the money.", "<code>verify()</code> returns <code>True</code>, so the state becomes <code>AUTH</code>. The bank compares the PIN: the machine itself never stores it."); return; }
      s.tries++;
      if (s.tries < 3) { const left = 3 - s.tries; log("bad", "wrong PIN", `Wrong PIN. ${left === 1 ? "1 try" : left + " tries"} left`, "bad"); move(s, "bank", "atm", "no", 1); add([g, v, v + 3, v + 4], s, `Wrong. Anyone can mistype, so you may try again, but the machine <b>counts</b>.${left === 1 ? " One more mistake and the card is gone." : ""}`, `<code>tries</code> is now ${s.tries}. The state stays <code>CARD</code>, so <code>pin()</code> may be called again.`); return; }
      s.state = "IDLE"; s.via = "kept"; s.kept = true; log("kept", "card kept", "Card kept", "bad"); move(s, "bank", "atm", "no", 1);
      add([g, v, v + 3, v + 4, v + 5, v + 6], s, "Three wrong tries, so the machine <b>keeps the card</b>. Someone who found it could otherwise go on guessing until a PIN fits.", "<code>tries</code> is 3, so the state goes back to <code>IDLE</code> and the card stays inside. Without this limit, 10,000 guesses would open any 4-digit PIN.");
    } else if (key === "jam") {
      s.jam = !s.jam; if (s.jam) s.look = old; else s.msg = { e: "Ready again", c: "" };
      add(null, s, s.jam ? "Now a note is stuck in the slot. The machine doesn't know it yet: it finds out only when it tries to push notes out." : "The slot is repaired. The next notes can come out.", s.jam ? "From now on <code>drawer.give()</code> returns <code>False</code>. Nothing else has changed, so the next <code>withdraw()</code> starts as usual." : "<code>drawer.give()</code> works again.");
    } else {
      const a = +key.slice(1), g = L("def withdraw") + 1; s.want = a;
      if (s.state !== "AUTH") { log("no", "not now", s.state === "IDLE" ? "Insert your card" : "Enter your PIN first", "bad"); add([g], s, s.state === "IDLE" ? `You ask for ${a}, but no card is inside. The machine doesn't even look at the notes.` : `You ask for ${a}, but the machine is still waiting for your PIN. The card alone could be stolen.`, `<code>withdraw(${a})</code> needs the state <code>AUTH</code>. Now it's <code>${s.state}</code>, so the first line refuses.`); return; }
      const { p, left } = planOf(a, s.notes), alt = left ? other(a, s.notes) : null; s.use = p; s.short = left; s.msg = { e: "Checking…", c: "" };
      const q = ask(s, "first", { q: { e: `The PIN is right and you ask for ${a}. What should the machine look at first?`, c: `State AUTH, withdraw(${a}). What should happen first?` }, opts: [{ e: `Take ${a} off the account`, c: "bank.debit()" }, { e: "Can my own notes make that amount?", c: "plan_notes()" }, { e: "Push the notes out quickly", c: "drawer.give()" }], a: 1, why: { e: "Looking changes nothing, so it comes first. If the notes don't fit, nobody has lost anything.", c: "It's a check without side effects. Never debit before you know that the amount can be paid out." } });
      if (left) {
        log(alt ? "missed" : "cant", "can't pay this out", `I can't pay out ${a}`, "bad");
        add([g, ...PLAN, PLAN[0] + 1], s, `Biggest note first: ${sum(p) ? `it could give ${some(p)}, and then ${left} is missing` : "it has no note that fits"}. So it says no <b>before</b> touching your account.${alt ? ` (${some(alt).replace(/^./, c => c.toUpperCase())} would have worked, but it never goes back to try.)` : ""}`, `<code>plan_notes(${a}, …)</code> ends with ${left} left over and returns <code>None</code>. ${alt ? `<code>${dict(alt)}</code> would fit, but greedy never tries it.` : "So <code>withdraw</code> returns, and nothing was changed."}`, q); return;
      }
      add([g, ...PLAN], s, s.jam ? `${some(p).replace(/^./, c => c.toUpperCase())} would make ${a}, so the plan is fine. The machine can't see that the slot is blocked, because nothing has been pushed out yet.` : `Before it touches your account, it only looks: with ${some(p)} it can make ${a}. It takes the biggest notes first. If they didn't fit, it would say no, and nothing would be lost.`, `<code>plan_notes(${a}, …)</code> returns <code>${dict(p)}</code>. Each kind of note takes as many as it can and passes on the rest, like a chain.`, q);
      if (s.bal < a) { log("poor", "not enough money", "Not enough money", "bad"); move(s, "bank", "atm", "no", 1); add([PLAN[0] + 1, PLAN[0] + 2, PLAN[0] + 3], s, `The notes are there, but only ${s.bal} is on your account. The bank says no, and the notes stay where they are.`, `<code>debit()</code> returns <code>False</code> and takes nothing: the bank checks the balance itself.`); return; }
      s.bal -= a; s.msg = { e: "Please wait…", c: "" }; move(s, "bank", "atm", a);
      add([PLAN[0] + 1, PLAN[0] + 2, PLAN[0] + 3], s, s.jam ? `The bank takes ${a} off your account. Now you have neither that money nor the notes, and the slot is blocked.` : `The bank takes ${a} off your account. For a moment you have <b>neither that money nor the notes</b>, so together it's too little.`, `<code>debit()</code> has worked, <code>give()</code> hasn't run yet. In this gap the bank and the drawer disagree.`, ask(s, "gap", { q: { e: `Your account says ${s.bal + a}, and ${s.cash ? s.cash + " is" : "nothing is"} in your hand. Now the bank takes ${a} off, and no notes are out yet. What do both make together?`, c: `balance is ${s.bal + a}, given is ${s.cash}. Now debit() takes ${a}, and give() hasn't run yet. What is the sum?` }, opts: [s.bal + s.cash, s.bal + s.cash + a, s.bal + s.cash + 2 * a].map(String), a: 0, why: { e: `The account is ${a} lower, but your hand has nothing new. So for a moment ${a} is missing.`, c: "One side has changed, the other hasn't. That gap is why a failure here needs a reversal." } }));
      if (!s.jam) { s.notes = s.notes.map((n, i) => n - p[i]); s.cash += a; s.gave = true; log("paid", "take " + a, `Take your ${a}`, "ok"); move(s, "atm", "you", a); const back = s.log.filter(k => k === "back").length, out = s.from - s.bal; add([PLAN[0] + 4], s, `The notes come out. What left the account is now in your hand${s.lost ? `, but the ${s.lost} from before is still missing` : ", so it adds up again"}.`, `<code>give(plan)</code> returns <code>True</code>. The debit and the notes match, and the state stays <code>AUTH</code>.`, back ? ask(s, "once", { q: { e: `You asked for ${a} twice. The first time the notes got stuck, now they come out. How much has left your account in the end?`, c: `withdraw(${a}) was called twice: first give() failed, now it works. How much lower is the balance in the end?` }, opts: [0, out, 2 * out].map(String), a: 1, why: { e: `The first ${a} went back to your account. So you paid only for the notes that came out.`, c: "credit() undid the first debit(). Only the second one stays." } }) : null); return; }
      const yes = inp.undo === "yes", q2 = yes ? ask(s, "jam", { q: { e: `The notes are stuck inside, and ${a} is already off your account. What should the machine do?`, c: `debit() has worked, but give() returns False. What should withdraw() do?` }, opts: [{ e: `Tell the bank to put ${a} back`, c: `credit() the same ${a}` }, { e: `Take another ${a} and try once more`, c: "Call debit() and give() again" }, { e: "Give the card back and end the visit", c: "Call eject() and return" }], a: 0, why: { e: "The notes can't be forced out, but the other half can be undone. Then it's as if you had never asked.", c: "Undoing a finished step with an opposite step is called a compensation. A second debit would charge twice." } }) : null;
      s.msg = { e: "The notes are stuck", c: "" }; s.look = "bad"; s.stuck = true; move(s, "atm", "you", "stuck", 1);
      add([PLAN[0] + 4], s, "The motor turns, but nothing comes out. The machine only notices <b>now</b>, after your account was charged.", "<code>give(plan)</code> returns <code>False</code>: the notes stay in the drawer. Asking earlier wouldn't help, it can jam at any moment."); s.stuck = false;
      if (yes) { s.bal += a; log("back", "jammed, not charged", "Sorry, you weren't charged", ""); move(s, "atm", "bank", a); add([PLAN[0] + 5, PLAN[0] + 6], s, `So it takes the first step back: the bank puts ${a} on your account again. No notes, but no money lost either.`, `<code>credit()</code> reverses the debit with the same amount. Now the bank and the drawer agree again.`, q2); }
      else { s.lost += a; s.mv = null; log("lost", "jammed, sorry", "Sorry", "bad"); add([PLAN[0] + 6], s, `And that's where this machine stops. You have no notes, and <b>${a} is missing</b> from your account.`, `Without <code>credit()</code> the method just returns. The balance is ${a} too low, and only a person can find out.`); }
    }
  }
  const outOf = s => [s.said, s.state, s.bal, s.cash, s.notes];
  PLAY({
    id: "lld.atm",
    name: { e: "What if the cash machine charges you but gives no notes?", c: "An ATM: states, a note plan and a reversal" },
    aim: { e: "See why a cash machine looks first and pays last, and how it undoes a step that fails.", c: "See why the ATM plans before it debits, and how credit() undoes a debit when give() fails." },
    link: { e: "The machine is always in one state: it waits for a card, for the PIN or for an amount. Money leaves the account only if notes come out. If not, the bank puts it back.", c: "<code>state</code> says which calls are allowed: that's a state machine. Bank and drawer can't change together, so a failed <code>give()</code> needs a <code>credit()</code>." },
    story: { e: "You want cash from a machine. Your account plus the notes in your hand should always add up to the same.", c: "An ATM plans the notes, debits the account, then gives the notes. If that fails, it must undo the debit." },
    task: { e: "Find out when your account and your hand together have too little, and what the machine does about it.", c: "Find out when \"sum\" is too low, and which call puts that right." },
    press: { e: "Press the cash machine to make its notes get stuck, and again to repair it.", c: "Press the drawer to jam it, and again to repair it." },
    watch: inp => ({ pin: { e: "The words under the cash machine. What may you do next, and what gets a no?", c: "The <code>state</code> under the ATM. Which calls does it allow next?" },
      look: { e: "The number under your account. What does the machine check before that number changes?", c: "The <code>balance</code> under the bank. What gets checked before that number changes?" },
      jam: { e: "The numbers under your account and your hand. Which one changes first, and can the other always follow?", c: "The numbers under bank and drawer. Which one changes first, and can the other always follow?" } })[scene(inp)],
    got: inp => ({ pin: { e: "In each situation the machine allows only a few things and refuses the rest. So a card alone brings no money, and neither does a PIN without a card. Wrong PINs are counted, because guessing must have an end.", c: "<code>insert()</code>, <code>pin()</code> and <code>withdraw()</code> look at <code>state</code> first and refuse what isn't allowed there. So a card alone brings no money. And <code>tries</code> counts the wrong PINs, because guessing must have an end." },
      look: { e: "Checking changes nothing, so it comes before the first step that costs something. When the machine says no at that point, nobody has lost anything, and nothing has to be put back.", c: "<code>plan_notes()</code> only looks, so it runs before <code>debit()</code>. And <code>debit()</code> takes nothing when the balance is too low. A no at this point needs no undoing." },
      jam: inp.undo === "yes" ? { e: "Your account and the notes can't change at the same moment. So the machine first checks what it can without changing anything. And if the notes still don't come out, it undoes the step before: the money goes back.", c: "<code>debit()</code> and <code>give()</code> can't happen at the same moment. So <code>plan_notes()</code> checks first, because it changes nothing. And if <code>give()</code> still fails, <code>credit()</code> undoes the debit." }
        : { e: "Your account and the notes can't change at the same moment. If the notes get stuck after the bank has taken the money, someone must take that step back. This machine doesn't, so the money stays missing.", c: "<code>debit()</code> and <code>give()</code> can't happen at the same moment. If <code>give()</code> fails, the debit has to be undone. Here nobody calls <code>credit()</code>, so the balance stays too low." } })[scene(inp)],
    quiz: inp => scene(inp) === "pin" ? { q: { e: "When the card comes out, this machine counts again from 0. What can someone with a stolen card do?", c: "<code>insert()</code> sets <code>tries</code> back to 0. What can someone with a stolen card do?" },
      opts: [{ e: "Guess two PINs at a time, for ever", c: "Try two PINs, eject(), and repeat" }, { e: "Nothing, three wrong ones are the end", c: "Nothing, the third wrong one ends it" }, { e: "Get money without any PIN", c: "Call withdraw() without any PIN" }], a: 0,
      why: { e: "After two wrong tries the card comes out, goes in again, and the machine has forgotten them. That's why real banks keep the count on the card or at the bank, not in the machine.", c: "<code>eject()</code> and <code>insert()</code> bring <code>tries</code> back to 0 before the third mistake. So the count has to live on the card or at the bank, not in this one visit." } }
      : { q: { e: "Another machine gives you the notes first and asks the bank afterwards. The bank answers \"not enough money\". What now?", c: "Someone swaps the steps: <code>give()</code> hands out the notes, and only then <code>debit()</code> returns False. What can <code>withdraw()</code> do now?" },
      opts: [{ e: "No harm done, nobody was charged", c: "Just return, nothing has changed yet" }, { e: "The machine takes that step back", c: "Undo give(), as credit() undoes debit()" }, { e: "Too late, the notes are gone", c: "Nothing, the notes are gone" }], a: 2,
      why: { e: "Notes in someone's hand can't be taken back, but a change on an account can. So the step that can be undone goes first, and the one that can't be undone goes last.", c: "Handing out notes has no opposite step, but <code>debit()</code> has one: <code>credit()</code>. So the step that can be undone goes first, and the one that can't be undone goes last." } },
    start: { undo: "yes", bal: 400, notes: [1, 2, 3], first: ["in", "bad", "ok", "w120", "jam", "w100"] },
    inputs: [
      { k: "undo", n: { e: "If the notes get stuck", c: "If give() fails" }, t: "pick", opts: [["yes", { e: "Put the money back", c: "credit()" }], ["no", { e: "Just say sorry", c: "only return" }]] },
      { k: "bal", n: { e: "On your account", c: "balance" }, t: "num", min: 0, max: 900, step: 20 },
      { k: "notes", n: { e: "Its 100s, 50s, 20s", c: "notes: 100, 50, 20" }, t: "list", max: 10 },
    ],
    check: n => !Number.isInteger(n.bal) || n.bal < 0 || n.bal > 900 ? "The account needs a whole number from 0 to 900." : !Array.isArray(n.notes) || n.notes.length !== 3 || !n.notes.every(x => Number.isInteger(x) && x >= 0 && x <= 9) ? "Give three whole numbers from 0 to 9: how many 100s, 50s and 20s are inside." : "",
    turn: { inp: { undo: "yes", bal: 300, notes: [2, 0, 5], first: ["in", "ok", "jam", "w80", "jam", "w80"] }, e: "This time the slot is blocked first and repaired later. What happens to your money?", c: "This time the drawer is jammed first and repaired later. What happens to the balance?" },
    tries: [
      { n: { e: "Three wrong PINs", c: "Three wrong PINs" }, inp: { undo: "yes", bal: 400, notes: [1, 2, 3], first: ["in", "bad", "bad", "bad", "w100"] } },
      { n: { e: "The wrong notes inside", c: "Greedy finds no way" }, inp: { undo: "yes", bal: 400, notes: [1, 1, 4], first: ["in", "ok", "w80"] } },
      { n: { e: "Only 40 on the account", c: "Balance too low" }, inp: { undo: "yes", bal: 40, notes: [1, 2, 3], first: ["in", "ok", "w100"] } },
    ],
    random(r) { const n = k => Math.floor(r() * k), w = () => "w" + AMOUNTS[n(4)]; return { undo: r() < .7 ? "yes" : "no", bal: 20 * n(30), notes: [n(3), n(4), n(5)], first: ["in", ...(r() < .5 ? ["bad"] : []), "ok", w(), ...(r() < .5 ? ["jam"] : []), w()] }; },
    hint: { e: "Press the machine to make the notes get stuck, and again to repair it. <b>Details</b> has more amounts to ask for.", c: "Press the drawer to jam or repair it. <b>Details</b> has more amounts for <code>withdraw()</code>." },
    code: codeOf,
    run(inp, add) {
      const s = { state: "IDLE", bal: inp.bal, from: inp.bal, notes: inp.notes.slice(), cash: 0, lost: 0, tries: 0, jam: false, stuck: false, kept: false, via: "", was: "IDLE", gave: false, use: null, want: null, short: 0, msg: { e: "Insert your card", c: "" }, look: "", mv: null, n: 0, log: [], said: [], asked: [] };
      add([L("def __init__") + 1, L("def __init__") + 2], s, "The machine is waiting for a card. In each situation it allows only a few things, and everything else gets a polite no.", "A new <code>ATM</code> starts in <code>IDLE</code>. It talks to a <code>bank</code> and a <code>drawer</code>, two objects of their own, so each can be swapped or tested.");
      inp.first.forEach(k => press(s, k, add, inp));
      const all = s.bal + s.cash, k = s.log, z = s.lost ? [`Together, ${s.lost} is missing. Your account was charged, no notes came out, and nobody told the bank.`, `The sum is ${s.lost} too low: <code>debit()</code> worked, <code>give()</code> didn't, and there was no <code>credit()</code>.`]
        : k.includes("back") ? [`Together it's still ${all}, as at the start. When the notes got stuck, the bank put the money back. So your account only paid for notes that you really got.`, `The sum is still ${all}. Every <code>debit()</code> has either a <code>give()</code> that worked or a <code>credit()</code> that undid it.`]
        : k.includes("paid") ? [`Together it's still ${all}, as at the start. What left your account is now in your hand.`, `The sum is still ${all}: what <code>debit()</code> took, <code>give()</code> handed out.`]
        : [`Together it's still ${all}. The machine didn't move any money, because one of its checks said no first.`, `The sum is still ${all}. No <code>debit()</code> went through, because the checks come first.`];
      s.via = ""; s.mv = null; s.want = null; s.use = null; add(null, s, z[0], z[1]);
      return outOf(s);
    },
    act(s, key, add, inp, { skipped }) { let E = skipped ? ["First the machine finished what it was doing. ", "First the calls before this one ran to their end. "] : ["", ""]; press(s, key, (l, st, e, c, q) => { add(l, st, E[0] + e, E[1] + c, q); E = ["", ""]; }, inp); },
    // the simple view offers what makes sense now, and asking for money too early
    acts: s => [{ k: "in", n: { e: "Card in", c: "insert(card)" }, more: s.state !== "IDLE" }, { k: "ok", n: { e: "Right PIN", c: "pin(right)" }, more: s.state !== "CARD" }, { k: "bad", n: { e: "Wrong PIN", c: "pin(wrong)" }, more: s.state !== "CARD" }, { k: "w100", n: { e: "Ask for 100", c: "withdraw(100)" } }, { k: "out", n: { e: "Card back", c: "eject()" }, off: s.state === "IDLE", more: s.state !== "AUTH" }],
    tap: k => ({ act: k }),
    draw(s, { code }) {
      const all = s.bal + s.cash, fine = all === s.from, on = k => s.via === k ? "on" : "", node = (k, x, e) => ({ k, x, y: 62, v: code ? k : e, box: true, bw: 78, cls: s.state === k ? "on" : "" });
      const m = s.mv, gone = code && m && (m.a === "you" || m.v === "card");
      return [
        { t: "graph", k: "money", h: code ? 74 : 98, mw: 480, alt: code ? "The bank, the ATM and the drawer" : "Your account, the cash machine and your hand",
          nodes: code ? [{ k: "bank", x: 48, y: 34, v: "bank", box: true, bw: 78, sub: "balance " + s.bal }, { k: "atm", x: 180, y: 34, v: "ATM", box: true, bw: 90, sub: "state " + s.state, cls: m && !gone ? "on" : "" }, { k: "you", x: 312, y: 34, v: "drawer", box: true, bw: 78, sub: s.jam ? "jammed" : "given " + s.cash, tap: "jam", lbl: s.jam ? "The drawer is jammed. Repair it" : "Jam the drawer", cls: s.jam ? "bad" : "" }]
            : [{ k: "bank", x: 48, y: 34, pic: "bank", v: "Your account", sub: s.bal }, { k: "atm", x: 180, y: 34, pic: "atm", v: s.jam ? "Jammed" : "Cash machine", sub: s.msg.e, tap: "jam", lbl: s.jam ? "The cash machine is jammed. Repair it" : "Jam the cash machine", cls: s.jam ? "bad" : m ? "on" : "" }, { k: "you", x: 312, y: 34, pic: "wallet", v: "In your hand", sub: s.cash }],
          edges: [{ a: "bank", b: "atm" }, { a: "atm", b: "you" }], msgs: m && !gone ? [{ k: m.k, a: m.a, b: m.b, v: m.v, stop: .5, cls: m.bad ? "bad" : "" }] : [] },
        { t: "vars", k: "sum", items: [[code ? "sum" : "Together", fine ? all : `${all} (${s.from - all} missing)`, fine ? "ok" : "bad"]] },
        { t: "graph", k: "state", more: true, h: 116, mw: 460, cap: code ? "state" : "What the machine is waiting for", alt: "Three states and what moves the machine from one to the next", nodes: [node("IDLE", 42, "A card"), node("CARD", 180, "The PIN"), node("AUTH", 318, "Your wish"), { k: "t", x: 180, y: 12, v: "", r: 1, cls: on("out") }],
          edges: [{ a: "IDLE", b: "CARD", dir: true, v: code ? "insert" : "in", cls: on("in") }, { a: "CARD", b: "AUTH", dir: true, v: code ? "pin" : "PIN", cls: on("ok") }, { a: "AUTH", b: "t", cls: s.was === "AUTH" ? on("out") : "" }, { a: "CARD", b: "t", cls: s.was === "CARD" ? on("out") : "" }, { a: "t", b: "IDLE", dir: true, v: code ? "eject" : "back", cls: on("out") }, { a: "CARD", b: "IDLE", dir: true, bend: -46, v: "3 wrong", cls: on("kept") }] },
        { t: "text", k: "said", more: true, cap: code ? "returned" : "Screen", v: code ? s.msg.c || "…" : s.msg.e, cls: code && !s.msg.c ? "" : s.look },
        { t: "cells", k: "amount", more: true, half: true, cap: code ? "withdraw(…)" : "Ask for", items: AMOUNTS.map(a => ({ v: a, tap: "w" + a, lbl: `Take out ${a}`, cls: s.want === a ? "on" : "" })) },
        { t: "cells", k: "notes", more: true, half: true, cap: code ? "drawer.notes" : "Notes inside", items: NOTES.map((n, i) => ({ v: n, k: "n" + n, sub: s.use && s.use[i] ? `${s.use[i]} of ${s.notes[i] + (s.gave ? s.use[i] : 0)}` : "×" + s.notes[i], cls: s.use && s.use[i] ? (s.short ? "wait" : "on") : s.notes[i] ? "" : "dim" })).concat({ v: code ? "give()" : "Slot", k: "slot", sub: s.jam ? "jammed" : "works", tap: "jam", lbl: s.jam ? "Repair the slot" : "Jam the slot", cls: s.jam ? "bad" : "" }) },
      ];
    },
    goals: [
      { n: { e: "Make the machine keep your card", c: "Get \"card kept\"" },
        hint: { e: "Start a new visit with the card. How many wrong PINs does the machine accept?", c: "Call eject() and insert() first. How high may tries get?" }, how: { e: "It starts a new visit and enters a wrong PIN three times. Then the machine keeps the card. Otherwise a thief could go on guessing until a PIN fits.", c: "It calls <code>eject()</code>, <code>insert()</code> and then <code>pin()</code> with three wrong codes. At <code>tries</code> 3, the state goes back to IDLE and the card stays inside." },
        ok: x => x.acts.includes("bad") && x.s.kept, by: { acts: ["out", "in", "bad", "bad", "bad"] } },
      { n: { e: "Change the notes inside, then ask for an amount they could make, and still get a no", c: "Change the notes, then get None from plan_notes(), although another mix would fit" },
        hint: { e: "The machine takes the biggest note that fits and never goes back. Which note could be in the way of 100?", c: "plan_notes() is greedy and never goes back. Which note could be in the way of 100?" }, how: { e: "Inside are one 50 and five 20s. Five 20s would make 100. But the machine takes the 50 first, then two 20s, and 10 is missing. So it says no.", c: "<code>notes</code> is 0, 1, 5. Five 20s would fit, but greedy takes the 50 first, then two 20s. 10 is left over, so it returns None." },
        ok: x => x.s.log[x.s.log.length - 1] === "missed" && x.acts.length > 0, by: { inp: { undo: "yes", bal: 400, notes: [0, 1, 5], first: ["in", "bad", "ok", "w120", "jam", "w100"] }, acts: ["w100"] } },
      { n: { e: "Make at least 200 disappear. Which one setting allows it?", c: "Make the sum at least 200 too low. Which line has to be missing?" },
        hint: { e: "The notes get stuck, and the account is lower. Under \"If the notes get stuck\", what leaves it like that?", c: "give() fails after debit(). Which choice under \"If give() fails\" leaves the balance too low?" }, how: { e: "It chooses \"Just say sorry\". The notes get stuck twice. Each time the bank has taken 100 already, and nobody tells it to put them back. So 200 is missing.", c: "It leaves out <code>credit()</code>. Two calls of <code>withdraw(100)</code> debit the account, <code>give()</code> fails both times, and nothing undoes it: 200 is missing." },
        ok: x => x.end && x.s.lost >= 200, by: { inp: { undo: "no", bal: 400, notes: [1, 2, 3], first: ["in", "bad", "ok", "w120", "jam", "w100"] }, acts: ["w100"] } },
    ],
    think: ["Write down the <b>states</b>, and for each one what is allowed. Everything else gets a clear no.", "<b>Look first, then change.</b> Do all checks that change nothing before the first step that costs something.", "When two things must agree and can't change at the same moment, plan how to undo the first one if the second fails.", "Find a number that must always stay the same, and watch it. Here it's account plus notes."],
    life: ["An online shop charges your card, then finds the last item is gone. It has to refund you.", "Booking a trip: the flight is booked, the hotel is full. The flight has to be cancelled again.", "Phones lock for a while after several wrong PINs, for the same reason as here."],
    map: [["What the machine is waiting for", "<code>self.state</code>"], ["Your bank", "<code>bank</code>: <code>verify</code>, <code>debit</code>, <code>credit</code>"], ["Working out the notes, biggest first", "<code>plan_notes()</code>, a chain of notes"], ["Putting the money back", "<code>bank.credit()</code>: the reversal"], ["The slot", "<code>drawer.give()</code>"], ["Keeping the card after three wrong PINs", "<code>self.tries</code>"]],
    limit: "Here either all notes come out or none, and the bank always answers. Real machines also write every step down, so that a power cut in the middle can be sorted out later. And here the count starts again when the card comes out: real banks keep counting on the card or at the bank, or a thief could go on two guesses at a time.",
    pre: R`class Bank:
    def __init__(self, bal): self.bal = bal
    def verify(self, card, code): return code == "right"
    def debit(self, card, amount):
        if self.bal < amount: return False
        self.bal -= amount
        return True
    def credit(self, card, amount): self.bal += amount
class Drawer:
    def __init__(self, notes): self.notes, self.jam, self.given = notes, False, 0
    def give(self, plan):
        if self.jam: return False
        for n, k in plan.items():
            self.notes[n] -= k
            self.given += n * k
        return True`,
    py: (inp, acts) => `d = Drawer({${NOTES.map((n, i) => n + ": " + inp.notes[i]).join(", ")}})\nb = Bank(${inp.bal})\nm = ATM(b, d)\nlog = []\n` + inp.first.concat(acts).map(k => k === "jam" ? "d.jam = not d.jam" : k === "out" ? "if m.state != 'IDLE': log.append(m.eject())" : `log.append(${k === "in" ? "m.insert('card')" : k === "ok" ? "m.pin('right')" : k === "bad" ? "m.pin('wrong')" : `m.withdraw(${k.slice(1)})`})`).join("\n") + "\nRESULT = [log, m.state, b.bal, d.given, [d.notes[n] for n in (100, 50, 20)]]",
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
}
// ==== lld.notify ====
{
// A pizza shop's message desk: one note per way of reaching you, quiet hours, three tries, and a list of what has already been sent.
(() => {
  const WAYS = ["push", "sms", "email"], E = { push: "App", sms: "Text", email: "Email" }, up = w => w[0].toUpperCase() + w.slice(1), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const T = { door: { push: "At your door", sms: "Pizza at your door", email: "Hello, your pizza is here." }, menu: { push: "New pizza", sms: "New pizza to try", email: "Hello, try our new pizza." } };
  const the = { push: "the app message", sms: "the text", email: "the email" };
  const CODE = R`URGENT, RINGS = {"door"}, {"push", "sms"}

class Notifier:
    def __init__(self, channels, prefs, quiet):
        self.channels, self.prefs = channels, prefs
        self.quiet, self.queue = quiet, []
        self.sent, self.failed = set(), []
    def notify(self, key, event):
        for name in self.prefs:
            self.queue.append((key, event, name, 1))
    def run(self, night):
        jobs, self.queue = deque(self.queue), []
        while jobs:
            key, event, name, attempt = job = jobs.popleft()
            if name not in self.prefs: continue
            if (key, name) in self.sent: continue
            hush = night and self.quiet and name in RINGS
            if hush and event not in URGENT:
                self.queue.append(job)
                continue
            text = TEMPLATES[event, name]
            if self.channels[name].send(text):
                self.sent.add((key, name))
            elif attempt < 3:
                jobs.append((key, event, name, attempt + 1))
            else:
                self.failed.append((key, name))`;
  const at = t => CODE.split("\n").findIndex(l => l.includes(t)) + 1;
  const L = { notify: at("for name in"), job: at("name, 1))"), start: at("jobs, self.queue"), loop: at("while jobs"), pop: at("jobs.popleft"), pref: at("not in self.prefs"), dup: at("in self.sent: continue"), hush: at("hush ="), urg: at("if hush"), keep: at("self.queue.append(job)"), text: at("text ="), send: at(".send(text)"), ok: at("self.sent.add"), again: at("elif attempt"), re: at("attempt + 1"), fail: at("self.failed.append") };
  const ask = (s, k, q) => { if (s.asked.includes(k)) return null; s.asked.push(k); return q; };
  const nm = j => `${E[j.name]} ${j.key.split("-")[1]}`;
  const msg = (s, a, b, v, bad) => { s.msgs = [{ k: "m" + ++s.n, a, b, v, cls: bad ? "bad" : "", stop: bad ? .45 : .6 }]; };

  // the desk goes through its notes, as run(night) does
  function work(s, add) {
    let jobs = s.queue; const old = new Set(jobs.filter(j => j.held).map(j => j.id)); s.queue = []; const drop = [];
    const show = () => { s.wait = jobs.concat(s.queue); };
    const flush = () => { if (!drop.length) return; const same = drop.filter(d => d.why === "sent"), off = drop.filter(d => d.why === "off"), lines = [...new Set(drop.flatMap(d => [L.loop, L.pop, L.pref, ...(d.why === "sent" ? [L.dup] : [])]))]; s.now = null; s.msgs = [];
      if (off.length) s.flags.push("optout"); if (off.some(d => d.held)) s.flags.push("late");
      const q = same.length > 1 && !off.length ? ask(s, "dup", { q: { e: `The shop reported the same news twice by mistake. How many more messages will you get?`, c: `notify() was called again with the key ${same[0].key}. What does run() send?` }, opts: [{ e: "The same ones once more", c: "Both messages again" }, { e: "Only one, as a reminder", c: "One of them" }, { e: "None", c: "Nothing" }], a: 2, why: { e: "The desk writes down what has gone out. It's the same news, so it throws the new notes away.", c: "Both pairs (key, name) are already in sent. The key says that it's the same event, not a new one." } }) : null;
      add(lines, s, (same.length ? `The desk looks at its list: this news has <b>already gone out</b> by ${and([...new Set(same.map(d => the[d.name].slice(4)))])}. ${same.length > 1 ? "Those notes go" : "That note goes"} into the bin, and you aren't bothered twice.` : "") + (off.length ? `${same.length ? " " : ""}You don't want the ${and([...new Set(off.map(d => the[d.name].slice(4)))])} any more, so what was still waiting is thrown away.` : ""),
        (same.length ? `${and([...new Set(same.map(d => `<code>("${d.key}", "${d.name}")</code>`))])} ${new Set(same.map(d => d.key + d.name)).size > 1 ? "are" : "is"} already in <code>sent</code>, so <code>continue</code> skips the sending.` : "") + (off.length ? `${same.length ? " " : ""}<code>${off[0].name}</code> is no longer in <code>prefs</code>. The wish is checked when sending, not only when the job was made.` : ""), q);
      drop.length = 0; };
    while (jobs.length) {
      const j = jobs[0]; jobs = jobs.slice(1); s.now = j.name; const n = j.key.split("-")[1], base = [L.loop, L.pop, L.pref];
      if (!s.prefs.includes(j.name)) { drop.push({ ...j, why: "off" }); show(); continue; }
      if (s.sent.includes(j.key + "|" + j.name)) { if (j.held) s.flags.push("twice"); drop.push({ ...j, why: "sent" }); show(); continue; }
      const rings = j.name !== "email", hush = s.night && s.quiet && rings;
      if (hush && j.event !== "door") {
        j.held = true; s.queue.push(j); show(); if (old.has(j.id)) continue; flush(); s.now = j.name; s.msgs = []; show();
        add([...base, L.dup, L.hush, L.urg, L.keep], s, s.asked.includes("night") ? `${up(the[j.name])} waits for the morning too. This news isn't urgent.` : `It's 23:00 and you asked for quiet. A new pizza can wait, so ${the[j.name]} <b>stays at the desk</b> until morning.`, `<code>hush</code> is true for <code>${j.name}</code>, and <code>menu</code> isn't in <code>URGENT</code>. The job goes back into <code>self.queue</code> instead of being sent.`, ask(s, "night", { q: { e: `It's 23:00 and you want quiet at night. What happens to ${the[j.name]} about the new pizza?`, c: `run(night=True), quiet is on. What happens to the ${j.name} job for menu?` }, opts: [{ e: "It rings now, news is news", c: "It is sent now" }, { e: "It waits until morning", c: "It is kept for later" }, { e: "It's thrown away", c: "It is dropped" }], a: 1, why: { e: "Quiet doesn't mean never. The news isn't urgent, so it waits, and nothing is lost.", c: "Quiet hours delay a message, they don't cancel it. The job is kept, and a later run() sends it." } }));
        continue;
      }
      flush(); s.now = j.name;
      const before = [...base, L.dup, L.hush, L.urg, L.text, L.send], f = s.fails[j.name];
      if (f) {
        if (f < 9) s.fails[j.name] = f - 1;
        msg(s, "desk", j.name, n, true);
        if (j.attempt < 3) { jobs = jobs.concat({ ...j, attempt: j.attempt + 1 }); show(); add([...before, L.again, L.re], s, `${j.attempt === 1 && hush ? `The pizza is at the door <b>now</b>, so this can't wait, and ${the[j.name]} may ring at night. But it` : up(the[j.name])} doesn't get through. ${j.attempt === 1 ? "That's often over in a moment, so the note goes to the end of the line for <b>another try</b>." : "Two tries have failed. One more is allowed."}`, `<code>send()</code> returned <code>False</code> on attempt ${j.attempt}. A new job with attempt ${j.attempt + 1} joins the end, so the other channels don't have to wait.`,
          j.attempt === 1 ? ask(s, "retry", { q: { e: `${up(the[j.name])} is about to fail. What should the desk do then?`, c: `channels["${j.name}"].send() is about to return False. What should run() do?` }, opts: [{ e: "Start again with all the messages", c: "Call notify() again for all channels" }, { e: "Give up, you'll notice anyway", c: "Drop the job" }, { e: "Try only this one again later", c: "Queue this one job again" }], a: 2, why: { e: "The others are fine. Sending everything again would bother you twice with the same news.", c: "One job per channel means a retry touches only the channel that failed. The rest isn't sent twice." } }) : null); }
        else { s.failed.push(j.key + "|" + j.name); s.got.push({ k: "j" + j.id, v: "Never got through", name: j.name, n, bad: true }); show(); add([...before, L.again, L.fail], s, `Three tries, and still nothing. The desk <b>gives up</b> on this way and writes it down, so that someone can look at it.`, `Attempt 3 failed too, so the pair goes into <code>failed</code>. Without a limit, a dead channel would keep the loop busy for ever.`); }
        continue;
      }
      s.sent.push(j.key + "|" + j.name); msg(s, "desk", j.name, n, false); if (s.failed.includes(j.key + "|" + j.name)) s.flags.push("rescued");
      s.got.push({ k: "j" + j.id, v: T[j.event][j.name], name: j.name, n }); show();
      const first = !s.seen.includes(j.name); if (first) s.seen.push(j.name);
      add([...before, L.ok], s, j.attempt > 1 ? `Try ${j.attempt} works. Only this message was sent again, so nothing arrives twice.` : j.held && !s.night ? `It's morning, so ${the[j.name]} may go now. It's a bit late, but it didn't wake you.` : j.event === "door" && s.night && s.quiet && rings ? `It's night, but the pizza is at the door <b>now</b>. That's urgent, so ${the[j.name]} may ring.` : s.night && rings && !s.quiet ? `It's 23:00 and ${the[j.name]} <b>rings</b>. You haven't asked for quiet, so the desk holds nothing back.` : j.name === "email" ? (s.night && j.event === "menu" ? "The email goes out at once: it makes no noise, so quiet hours don't matter for it. You read it when you like." : `The email goes out. It has room for a whole sentence${first ? ", so its wording is a little longer" : ""}.`) : `${up(the[j.name])} goes out. ${j.name === "push" ? "It has the shortest wording, because it has to fit on a locked screen." : "Its wording is short, and it reaches any phone."}`,
        j.attempt > 1 ? `Attempt ${j.attempt} returns <code>True</code>, so <code>("${j.key}", "${j.name}")</code> goes into <code>sent</code> now, and only now.` : j.held && !s.night ? `<code>night</code> is false now, so <code>hush</code> is false. The kept job is sent like any other.` : j.event === "door" && s.night && s.quiet && rings ? `<code>hush</code> is true, but <code>door</code> is in <code>URGENT</code>. So it's sent anyway.` : s.night && rings && !s.quiet ? `<code>self.quiet</code> is false, so <code>hush</code> is false too, even at night. The job is sent as in the daytime.` : j.name === "email" && s.night && j.event === "menu" ? `<code>email</code> isn't in <code>RINGS</code>, so <code>hush</code> is false. The text comes from <code>TEMPLATES["menu", "email"]</code>.` : `The wording comes from <code>TEMPLATES["${j.event}", "${j.name}"]</code>. After sending, the pair of key and channel goes into <code>sent</code>.`,
        j.attempt === 1 && j.event === "door" && s.night && s.quiet && rings ? ask(s, "urgent", { q: { e: `It's 23:00 and you want quiet at night. But the pizza is at your door. What happens to ${the[j.name]}?`, c: `run(night=True), quiet is on. What happens to the ${j.name} job for door?` }, opts: [{ e: "It waits until morning", c: "It is kept for later" }, { e: "It rings now", c: "It is sent now" }, { e: "It goes out as an email", c: "It is moved to email" }], a: 1, why: { e: "By morning the pizza would be cold. Quiet hours hold back only news that can wait.", c: "door is in URGENT, so hush alone doesn't keep the job back." } }) : null);
    }
    flush();
  }
  function press(s, key, add) {
    s.now = null; s.msgs = []; const none = () => { s.wait = s.queue; };
    if (key === "door" || key === "menu" || key === "again") {
      if (key === "again" && !s.last) { add(null, s, "The shop hasn't reported anything yet, so there's nothing to repeat. Press one of the news buttons first.", "There's no key to repeat yet. Call <code>notify()</code> with <code>door</code> or <code>menu</code> first."); return; }
      const rep = key === "again"; if (!rep) { s.count++; s.last = [`${key}-${s.count}`, key]; }
      const [k, ev] = s.last, n = k.split("-")[1], add1 = s.prefs.map(name => ({ id: ++s.ids, key: k, event: ev, name, attempt: 1, held: false }));
      s.queue = s.queue.concat(add1); s.wait = s.queue; msg(s, "shop", "desk", n, false);
      const c = s.prefs.length;
      add([L.notify, ...(c ? [L.job] : [])], s, !c ? "The shop has news, but you've switched off all three ways. So the desk writes no notes, and nobody bothers you." : rep ? `Something went wrong at the shop, and it reports news ${n} <b>again</b>. The desk writes ${c > 1 ? "the notes" : "a note"} once more, without looking.` : `News ${n}: ${ev === "door" ? "the pizza is at your door" : "there's a new pizza on the menu"}. The shop only says what happened. The desk writes one note for ${c > 1 ? "<b>each way</b> you want" : "the one way you want"}.`,
        !c ? "<code>prefs</code> is empty, so the loop adds no job." : rep ? `<code>notify("${k}", "${ev}")</code> runs a second time with the <b>same key</b>. That happens when a background job is retried.` : `<code>notify("${k}", "${ev}")</code> adds one job per channel in <code>prefs</code>. The caller knows nothing about channels.`);
      work(s, add); return;
    }
    if (key === "clock") {
      s.night = !s.night; none(); const h = s.queue.length;
      add([L.start], s, s.night ? `Now it's 23:00. ${s.quiet ? "Until morning, only urgent news may ring." : "You haven't asked for quiet, so the night changes nothing."}` : `Now it's 9:00. ${h ? "The desk looks at what it kept back." : "Nothing was waiting at the desk."}`, s.night ? `From now on it's <code>run(night=True)</code>. ${s.quiet ? "Only jobs that may ring are affected." : "<code>quiet</code> is off, so <code>hush</code> stays false."}` : `<code>run(night=False)</code> starts with ${h === 1 ? "the one job" : h ? `the ${h} jobs` : "no job"} in <code>self.queue</code>.`);
      work(s, add); return;
    }
    if (key === "quiet") {
      s.quiet = !s.quiet; none(); add(null, s, s.quiet ? "You want quiet at night. News that can wait won't ring between evening and morning." : `You don't need quiet at night any more. ${s.queue.length ? "So what was waiting may go now." : "From now on everything may ring at any hour."}`, `<code>quiet</code> is now <code>${s.quiet ? "True" : "False"}</code>. ${s.quiet ? "It counts for every job that hasn't been sent yet." : "<code>hush</code> can't become true any more."}`); work(s, add); return;
    }
    if (key[0] === "p") {
      const w = key.slice(1), on = s.prefs.includes(w); s.prefs = WAYS.filter(x => x === w ? !on : s.prefs.includes(x)); none();
      add(null, s, on ? `You don't want ${the[w]} any more. Nobody at the shop has to know: only the desk looks at your wishes.` : `From now on you want ${the[w]}. It counts from the next news on.`, `<code>prefs</code> is now <code>[${s.prefs.map(x => `"${x}"`).join(", ")}]</code>. ${on ? "The code that calls <code>notify()</code> doesn't change." : "The next <code>notify()</code> adds a job for it."}`); work(s, add); return;
    }
    const w = key.slice(1), f = s.fails[w] = s.fails[w] === 0 ? 1 : s.fails[w] < 9 ? 9 : 0; none();
    add(null, s, f === 1 ? `Sending by ${E[w].toLowerCase()} will fail once and then work again. That happens every day: a busy line, a short break.` : f ? `Now sending by ${E[w].toLowerCase()} is really broken, until you repair it. The other two ways don't notice.` : `Sending by ${E[w].toLowerCase()} works again. ${s.failed.some(p => !s.sent.includes(p)) ? "But what never got through doesn't come back by itself: someone has to report that news again." : "The next news can go out this way."}`, f === 1 ? `The next <code>${w}.send()</code> returns <code>False</code>, the ones after it <code>True</code>.` : f ? `Every <code>${w}.send()</code> now returns <code>False</code>. The other channel objects aren't touched.` : `<code>${w}.send()</code> returns <code>True</code> again. A pair in <code>failed</code> is sent only if <code>notify()</code> is called with the same key.`);
    work(s, add);
  }
  const outOf = s => [s.got.filter(g => !g.bad).map(g => [g.name, g.v]), s.queue.map(j => [j.key, j.name, j.attempt]), s.sent.slice().sort(), s.failed];
  PLAY({
    id: "lld.notify",
    name: { e: "Who may wake you up at 23:00?", c: "One Notifier, three channels, one job each" },
    aim: { e: "See how one desk decides who gets a message, how and when, and never sends it twice.", c: "See how one Notifier sends, keeps, skips or retries each job on its own." },
    link: { e: "The desk is the one class that all news goes through. App, Text and Email are small classes with the same method, send. A list of what has gone out stops repeats.", c: "<code>notify()</code> only says what happened. Each channel is a small class with the same <code>send()</code>. The pair (key, channel) in <code>sent</code> stops repeats." },
    story: { e: "A pizza shop has news for you. Its message desk knows how you want to hear it, and when you want quiet.", c: "<code>notify()</code> adds one job per channel. <code>run()</code> decides what happens to each job." },
    task: { e: "Find out what happens to each note: sent now, kept, tried again or thrown away.", c: "Find out what run() does with each job: send, keep, skip or try again." },
    press: { e: "Press App, Text or Email. First it's busy for one try, then it's broken, then it works again.", c: "Press a channel: it fails once, then it's down, then it's up again." },
    watch: ({ prefs }) => prefs.length ? { e: "The notes at the desk. How many does one piece of news make, and which of them must wait?", c: "The jobs still to do. How many does one <code>notify()</code> add, and which of them must wait?" }
      : { e: "The desk between the shop and you. What does it do with news that you don't want?", c: "The jobs still to do. What does <code>notify()</code> add when <code>prefs</code> is empty?" },
    got: ({ prefs }) => prefs.length ? { e: "The shop only says what happened. The desk writes one note for each way you want and decides about each one alone: send it, keep it or try it again. So trouble with one way doesn't touch the others.", c: "The caller only says what happened. <code>notify()</code> adds one job per channel, and <code>run()</code> decides about each job alone: send it, keep it, skip it or try it again. So a broken channel doesn't touch the others." }
      : { e: "The shop says what happened and never hears that you want no messages. Only the desk knows your wishes. So you can change them in one place, and nothing changes for the shop.", c: "<code>notify()</code> finds <code>prefs</code> empty and adds no job. The caller never notices. The wishes live in one place, so they can change without touching the code that reports the events." },
    quiz: { q: { e: "The desk writes down the number of each piece of news it sends. The shop reports the same pizza twice, with two different numbers. How many texts do you get?", c: "A background job runs twice and calls <code>notify()</code> with a new random key each time. <code>sms</code> is in <code>prefs</code>. How many SMS go out?" },
      opts: [{ e: "One, the pizza is the same", c: "One, the event is the same" }, { e: "Two, both numbers look new", c: "Two, both keys look new" }, { e: "One, the desk compares the words", c: "One, run() compares the texts" }], a: 1,
      why: { e: "The desk only looks for the number in its list, and a new number is never there. So the shop has to use the same number each time it means the same news.", c: "<code>run()</code> looks for the pair <code>(key, name)</code> in <code>sent</code>, and a new key is never in it. So the key has to be made once, when the event happens, and every retry must use that same key." } },
    start: { prefs: ["sms", "email"], quiet: true, night: true, fails: { push: 0, sms: 1, email: 0 }, first: ["menu", "door", "again", "clock"] },
    turn: { inp: { prefs: ["push", "email"], quiet: true, night: true, fails: { push: 0, sms: 0, email: 1 }, first: ["door", "menu", "clock", "again"] }, e: "Now you want the app and the email, and the pizza comes first. Which notes have to wait?", c: "Now prefs has push and email, and door comes first. Which jobs are kept?" },
    tries: [
      { n: { e: "Texts are broken", c: "sms is down" }, inp: { prefs: ["push", "sms"], quiet: true, night: false, fails: { push: 0, sms: 9, email: 0 }, first: ["door"] } },
      { n: { e: "No quiet hours", c: "quiet = False" }, inp: { prefs: ["push", "sms", "email"], quiet: false, night: true, fails: { push: 0, sms: 0, email: 0 }, first: ["menu"] } },
      { n: { e: "You want nothing", c: "Empty prefs" }, inp: { prefs: [], quiet: true, night: false, fails: { push: 0, sms: 0, email: 0 }, first: ["menu", "door"] } },
    ],
    random(r) { const n = k => Math.floor(r() * k), ev = () => ["door", "menu"][n(2)]; return { prefs: WAYS.filter(() => r() < .7), quiet: r() < .7, night: r() < .6, fails: Object.fromEntries(WAYS.map(w => [w, [0, 0, 1, 9][n(4)]])), first: [ev(), ["again", ev()][n(2)], "clock"] }; },
    hint: { e: "Press App, Text or Email to break it or repair it. <b>Details</b> has your wishes, and a button for reporting the same news twice.", c: "Press a channel to break or repair it. <b>Details</b> has <code>prefs</code>, <code>quiet</code> and a second call with the same key." },
    code: CODE,
    run(inp, add) {
      const s = { prefs: inp.prefs.slice(), quiet: inp.quiet, night: inp.night, fails: { ...inp.fails }, queue: [], wait: [], sent: [], failed: [], got: [], seen: [], flags: [], asked: [], count: 0, ids: 0, n: 0, last: null, now: null, msgs: [] };
      add([5, 6, 7], s, `It's ${s.night ? "23:00" : "9:00"}. ${s.prefs.length ? `You want ${and(s.prefs.map(w => the[w]))}${s.quiet ? ", and quiet at night" : ""}` : "You don't want any messages"}. Soon the shop will have news for you.`, "The channels sit behind one interface: each has a <code>send(text)</code>. The <code>Notifier</code> doesn't know how an SMS works, so a new channel is just one more object.");
      inp.first.forEach(k => press(s, k, add));
      s.now = null; s.msgs = [];
      const n = s.sent.length, bad = s.failed.length;
      add(null, s, !s.prefs.length ? "You got no message, because you don't want any. The shop didn't have to know that." : `You got ${n === 1 ? "one message" : n + " messages"}${n > 1 ? ", and none of them twice" : ""}. ${bad ? "One way was broken, and it didn't hold up the others." : "The desk decided about each note alone: send it now, keep it, try it again or throw it away."}`,
        !s.prefs.length ? "Nothing was sent, because <code>prefs</code> is empty. The caller didn't have to know that." : `${n === 1 ? "One pair is" : n + " pairs are"} in <code>sent</code>${bad ? ` and ${bad} in <code>failed</code>. The broken channel didn't hold up the others.` : ". Each job was decided alone: send, keep, skip or try again."}`);
      return outOf(s);
    },
    act(s, key, add, inp, { skipped }) { let P = skipped ? ["First the desk finished its work. ", "First the calls before this one ran to their end. "] : ["", ""]; press(s, key, (l, st, e, c, q) => { add(l, st, P[0] + e, P[1] + c, q); P = ["", ""]; }); },
    acts: () => [{ k: "door", n: { e: "Pizza at door", c: "notify door" } }, { k: "menu", n: { e: "New on menu", c: "notify menu" } }, { k: "again", n: { e: "Same news again", c: "same key again" }, more: true }, { k: "clock", n: { e: "Day or night", c: "flip night" }, ic: "clock" }],
    tap: k => ({ act: k }),
    draw(s, { code }) {
      const st = w => s.fails[w] === 0 ? (code ? "up" : "works") : s.fails[w] < 9 ? (code ? "fails once" : "busy") : (code ? "down" : "broken"), nice = w => code ? w : E[w], PIC = { push: "phone", sms: "chat", email: "letter" };
      return [
        { t: "graph", h: code ? 148 : 160, mw: 480, alt: "The shop, the message desk and three ways to reach you", nodes: [{ k: "shop", x: 38, y: code ? 74 : 76, v: code ? "caller" : "Shop", ...(code ? { box: true, bw: 62 } : { pic: "shop" }) }, { k: "desk", x: code ? 144 : 152, y: code ? 74 : 76, v: code ? "Notifier" : "Desk", box: true, bw: 82, sub: s.night ? "23:00, night" : "9:00, day", cls: s.now || s.msgs.length ? "on" : "" }, ...WAYS.map((w, i) => ({ k: w, x: code ? 300 : 264, y: (code ? 22 : 23) + i * (code ? 52 : 56), v: code ? `${w}: ${st(w)}` : E[w], ...(code ? { box: true, bw: 116 } : { pic: PIC[w], pw: 42, lab: "right", sub: st(w) }), tap: "b" + w, lbl: `${nice(w)}: ${st(w)}. Change it`, cls: s.fails[w] >= 9 ? "bad" : s.now === w ? "on" : s.prefs.includes(w) ? "" : "dim" }))],
          edges: [{ a: "shop", b: "desk", dir: true }, ...WAYS.map(w => ({ a: "desk", b: w, dir: true, cls: s.prefs.includes(w) ? s.now === w ? "on" : "" : "dim" }))], msgs: s.msgs },
        { t: "buckets", cols: [
          { n: code ? "Jobs still to do" : "Notes at the desk", empty: code ? "[]" : "none", items: (s.wait.length > 3 ? [{ v: `${s.wait.length - 2} more`, k: "more" }] : []).concat(s.wait.slice(s.wait.length > 3 ? -2 : 0).map(j => ({ v: code ? `${j.key} ${j.name}` : nm(j), k: "j" + j.id, sub: j.held ? (code ? "kept" : "for the morning") : j.attempt > 1 ? `try ${j.attempt}` : undefined, cls: j.held ? "wait" : "" }))) },
          { n: `${code ? "Delivered" : "You got"}${s.got.length > 2 ? ", last 2" : ""}`, empty: "nothing yet", items: s.got.slice(-2).map(g => ({ k: g.k, v: `${nice(g.name)} ${g.n}`, sub: g.v, cls: g.bad ? "bad" : "seen" })) }] },
        { t: "cells", more: true, cap: code ? "prefs, and quiet" : "Your wishes", items: WAYS.map(w => { const on = s.prefs.includes(w); return { v: nice(w), k: w, sub: on ? "on" : "off", tap: "p" + w, lbl: `${nice(w)} is ${on ? "on" : "off"}. Switch it`, cls: on ? "ok" : "dim" }; }).concat({ v: code ? "quiet" : "Quiet at night", k: "quiet", sub: s.quiet ? "on" : "off", tap: "quiet", lbl: `Quiet at night is ${s.quiet ? "on" : "off"}. Switch it`, cls: s.quiet ? "ok" : "dim" }) },
      ];
    },
    goals: [
      { n: { e: "A message never got through. Repair the way and get only the missing one", c: "Get a pair from failed delivered later, without sending the others twice" },
        hint: { e: "Break one way before the news comes. After the repair, press \"Same news again\".", c: "Take one channel down before notify(). After the repair, press \"same key again\"." }, how: { e: "Texts are broken, so the pizza text fails three times. After the repair, the shop reports the same news again. The email is on the list already, so only the text goes out.", c: "<code>sms</code> fails three times and lands in <code>failed</code>. The second call has the same key: <code>email</code> is in <code>sent</code> and is skipped, <code>sms</code> isn't." },
        ok: x => x.s.flags.includes("rescued"), by: { acts: ["bsms", "bsms", "door", "bsms", "again"] } },
      { n: { e: "At night, the same news is reported twice. Get its text only once in the morning", c: "Keep the same job twice at night, and have run() send it only once by day" },
        hint: { e: "It has to be night, and the news must be something that can wait. \"Same news again\" reports it twice.", c: "You need night, an event that isn't urgent, and a second call with the same key." }, how: { e: "Two notes for the same text wait at the desk. In the morning, the first one goes out and is put on the list. So the desk throws the second one away.", c: "Two jobs with the same key wait in <code>queue</code>. By day, the first is sent and its pair goes into <code>sent</code>. The second finds it there and is skipped." },
        ok: x => x.s.flags.includes("twice") && !x.s.night, by: { acts: ["clock", "menu", "again", "clock"] } },
      { n: { e: "A text waits for the morning. Change your mind, so that it never comes", c: "Have a kept job dropped because its channel left prefs" },
        hint: { e: "It has to be night, and a text about the new pizza must be waiting. Then look at \"Your wishes\".", c: "Keep an sms job at night. Then take sms out of prefs." }, how: { e: "It's night, so the text about the new pizza waits. Then \"Text\" is switched off. The desk checks your wishes again before it sends, so the note is thrown away.", c: "The <code>menu</code> job waits at night. Then <code>sms</code> leaves <code>prefs</code>. <code>run()</code> looks at <code>prefs</code> again before sending, so it drops the job." },
        ok: x => x.s.flags.includes("late"), by: { acts: ["clock", "menu", "psms"] } },
    ],
    think: ["Let the rest of the program only say <b>what happened</b>. One place decides who hears it, how and when.", "Give every piece of news a <b>name of its own</b>. Then \"have I sent this already?\" is a simple look-up.", "Make one small job per way of sending. If one fails, only that one is tried again.", "Ask about every rule: does it <b>delay</b> or <b>cancel</b>? Quiet hours delay, switching off cancels."],
    life: ["A phone's \"do not disturb\" mode keeps messages silent, and lets chosen callers through.", "Online shops send one order update by app, text and email, each worded differently.", "Many apps let you switch off advertising, but still send you codes for signing in."],
    map: [["The message desk", "<code>Notifier</code>"], ["App, text, email", "Channel objects with the same <code>send(text)</code>"], ["Your wishes", "<code>prefs</code> and <code>quiet</code>"], ["A note at the desk", "A job: <code>(key, event, name, attempt)</code>"], ["The list of what went out", "The set <code>sent</code> of <code>(key, name)</code>"], ["A different wording for each way", "<code>TEMPLATES[event, name]</code>"]],
    limit: "Here a new try follows at once. Real services wait longer each time (backoff), keep the jobs in a queue that survives a restart, and limit how many adverts a person gets a day. And if a message arrives but the \"yes\" gets lost on the way back, even this list can't stop a second one.",
    pre: `from collections import deque\nTEMPLATES = {${Object.keys(T).flatMap(e => WAYS.map(w => `("${e}", "${w}"): ${JSON.stringify(T[e][w])}`)).join(", ")}}\nLOG = []\nclass Channel:\n    def __init__(self, name, fails): self.name, self.fails = name, fails\n    def send(self, text):\n        if self.fails:\n            if self.fails < 9: self.fails -= 1\n            return False\n        LOG.append([self.name, text])\n        return True\n    def press(self): self.fails = 1 if self.fails == 0 else 9 if self.fails < 9 else 0\ndef flip(n, w): n.prefs = [x for x in ("push", "sms", "email") if (x in n.prefs) != (x == w)]`,
    py(inp, acts) {
      let night = inp.night, count = 0, last = null; const b = x => x ? "True" : "False";
      return `LOG.clear()\nch = {${WAYS.map(w => `"${w}": Channel("${w}", ${inp.fails[w]})`).join(", ")}}\nn = Notifier(ch, ${JSON.stringify(inp.prefs)}, ${b(inp.quiet)})\n` + inp.first.concat(acts).map(k => {
        let d = ""; if (k === "door" || k === "menu") { last = [`${k}-${++count}`, k]; }
        if (["door", "menu", "again"].includes(k)) { if (!last) return "pass"; d = `n.notify("${last[0]}", "${last[1]}")`; } else if (k === "clock") { night = !night; d = "pass"; } else if (k === "quiet") d = "n.quiet = not n.quiet"; else d = k[0] === "p" ? `flip(n, "${k.slice(1)}")` : `ch["${k.slice(1)}"].press()`;
        return `${d}\nn.run(${b(night)})`;
      }).join("\n") + `\nRESULT = [LOG, [[j[0], j[2], j[3]] for j in n.queue], sorted("|".join(p) for p in n.sent), ["|".join(p) for p in n.failed]]`;
    },
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
}
