// Low-level design, continued: lesson exercises (fill the blanks / fix the bugs) and 3-level hints
// (what to know → how it connects → the plan) for the problems in the later low-level design lessons.
{
P({id:"xc17",tp:"lld",c:"lld.locker",t:"Lockers with one-time codes (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A locker <code>Station</code> gets its code generator from outside (real stations pass a secure generator; tests pass a fixed one). <code>deposit(size, now)</code> takes the smallest free locker that fits, lowest id first, and returns a new code (or <code>None</code>). A code is valid until <code>now + ttl</code> hours, inclusive. <code>pickup(code, now)</code> returns the locker id and frees it, deleting the code; <code>"expired"</code> after the deadline; <code>"invalid"</code> for an unknown code; and after 3 wrong codes in a row the station answers <code>"locked"</code>. Fill the four blanks.`,
sig:"Station(sizes, make_code, ttl=72)",
st:R`class Station:
    RANK = {"S": 0, "M": 1, "L": 2}

    def __init__(self, sizes, make_code, ttl=72):
        self.sizes, self.make_code, self.ttl = sizes, make_code, ttl
        self.used, self.codes, self.fails = set(), {}, 0

    def deposit(self, size, now):
        fit = [i for i in self.sizes if i not in self.used and self.RANK[self.sizes[i]] >= self.RANK[size]]
        if not fit:
            return None
        i = min(fit, key=lambda i: (self.RANK[self.sizes[i]], i))
        self.used.add(i)
        code = self.make_code()
        self.codes[code] = (i, now + self.___)
        return code

    def pickup(self, code, now):
        if self.fails >= 3:
            return "locked"
        if code not in self.codes:
            self.fails ___ 1
            return "invalid"
        i, expires = self.codes[code]
        if now > ___:
            return "expired"
        del self.codes[code]
        self.used.___(i)
        self.fails = 0
        return i`,
setup:R`def counter_codes():
    n = iter(range(1000, 10000))
    return lambda: str(next(n))

SIZES = {"a": "S", "b": "M", "c": "L"}`,
T:[["(lambda s: (s.deposit('M', 0), sorted(s.used)))(Station(SIZES, counter_codes()))","('1000', ['b'])"],["(lambda s: (s.deposit('S', 0), s.pickup('1000', 5), sorted(s.used))[1:])(Station(SIZES, counter_codes()))","('a', [])"],["(lambda s: (s.deposit('S', 0), s.pickup('1000', 73), s.pickup('1000', 72)))(Station(SIZES, counter_codes()))[1:]","('expired', 'a')"],["(lambda s: (s.deposit('S', 0), s.pickup('1000', 1), s.pickup('1000', 2)))(Station(SIZES, counter_codes()))[1:]","('a', 'invalid')"],["(lambda s: [s.pickup('0', 1) for _ in range(4)])(Station(SIZES, counter_codes()))","['invalid', 'invalid', 'invalid', 'locked']"],["(lambda s: (s.deposit('S', 0), s.deposit('S', 0), s.deposit('L', 0)))(Station({'a': 'S'}, counter_codes()))","('1000', None, None)"]],
h:["The deadline is the deposit time plus the time-to-live.","Each wrong code adds one to the failure count.","Freeing the locker removes it from the set of used lockers."],
hz:["A one-time code maps to (locker, deadline) and is deleted when used. Wrong attempts are counted so guessing gets locked out. Injecting the code generator lets tests predict codes while the real station uses <code>secrets</code>.","<code>deposit</code> stores the deadline as <code>now</code> plus the station's time-to-live. <code>pickup</code> increments the failure counter for an unknown code, compares <code>now</code> with the stored deadline, and on success removes the locker from <code>used</code>.","Blanks in order: <code>ttl</code>, <code>+=</code>, <code>expires</code>, <code>discard</code> (or <code>remove</code>)."],
sol:R`class Station:
    RANK = {"S": 0, "M": 1, "L": 2}

    def __init__(self, sizes, make_code, ttl=72):
        self.sizes, self.make_code, self.ttl = sizes, make_code, ttl
        self.used, self.codes, self.fails = set(), {}, 0

    def deposit(self, size, now):
        fit = [i for i in self.sizes if i not in self.used and self.RANK[self.sizes[i]] >= self.RANK[size]]
        if not fit:
            return None
        i = min(fit, key=lambda i: (self.RANK[self.sizes[i]], i))
        self.used.add(i)
        code = self.make_code()
        self.codes[code] = (i, now + self.ttl)
        return code

    def pickup(self, code, now):
        if self.fails >= 3:
            return "locked"
        if code not in self.codes:
            self.fails += 1
            return "invalid"
        i, expires = self.codes[code]
        if now > expires:
            return "expired"
        del self.codes[code]
        self.used.discard(i)
        self.fails = 0
        return i`,
why:`Deleting the code on success makes it one-time; storing the deadline with the code makes expiry a simple comparison; counting failures turns brute-force guessing into a lockout. An expired parcel keeps its locker until staff clear it.`,
w:["Keep a fixed code per locker and check it forever.","Code → (locker, deadline), deleted on use; count failures.",["deadline = now + ttl","unknown code: fails += 1, 'invalid'","now > deadline: 'expired'","success: delete the code, free the locker, reset fails"],"Freeing the locker but forgetting to delete the code, so the same code later opens the locker for someone else's parcel."]});

P({id:"xc18",tp:"lld",c:"lld.elevator",t:"Fix the LOOK elevator",d:"E",pr:1,kind:"bug",
p:`<code>step()</code> moves the car to its next stop in LOOK order and returns that floor, or returns <code>None</code> and becomes <code>"idle"</code> when there are no stops. An idle car heads up if any stop is above it, otherwise down. A moving car keeps its direction while a stop lies ahead and reverses when none does. It always goes to the <b>nearest</b> stop in its direction, and a served stop is removed. The code has <b>three bugs</b>. Find and fix them.`,
sig:"Elevator(floor=0)",
st:R`class Elevator:
    def __init__(self, floor=0):
        self.floor, self.direction, self.stops = floor, "idle", set()

    def request(self, floor):
        if floor != self.floor:
            self.stops.add(floor)

    def step(self):
        if not self.stops:
            self.direction = "idle"
            return None
        up = [f for f in self.stops if f > self.floor]
        down = [f for f in self.stops if f < self.floor]
        if self.direction == "idle":
            self.direction = "up" if up else "down"
        if self.direction == "up" and not down:
            self.direction = "down"
        if self.direction == "down" and not down:
            self.direction = "up"
        nxt = max(up) if self.direction == "up" else max(down)
        self.floor = nxt
        return nxt`,
setup:R`def run(e, floors, steps, direction=None):
    if direction:
        e.direction = direction
    for f in floors:
        e.request(f)
    return [e.step() for _ in range(steps)]`,
T:[["run(Elevator(), [5, 2, 8], 4)","[2, 5, 8, None]"],["run(Elevator(5), [7, 3, 9], 3, 'up')","[7, 9, 3]"],["run(Elevator(6), [8, 4, 1], 3, 'down')","[4, 1, 8]"],["(lambda e: (run(e, [7, 2], 1), e.request(9), e.step(), e.step()))(Elevator(5))","([7], None, 9, 2)"],["(lambda e: (run(e, [3], 2), e.direction))(Elevator())","([3, None], 'idle')"],["run(Elevator(4), [4], 1)","[None]"]],
h:["A car going up should turn around when there's nothing left above it.","Going up, the next stop is the closest one above.","After arriving at a floor, it's no longer a stop."],
hz:["LOOK: keep the current direction while stops remain ahead, otherwise reverse. Moving up, the next stop is the smallest floor above; moving down, the largest floor below. Served stops must leave the set, or the car keeps visiting them.","The first reversal check looks at the wrong list: an upward car should reverse when there are no stops <i>above</i> it. Choosing <code>max(up)</code> skips every stop between here and the top request. And nothing removes the floor the car just reached.","Change the first check to <code>if self.direction == \"up\" and not up</code>; use <code>min(up)</code>; add <code>self.stops.discard(nxt)</code> before returning."],
sol:R`class Elevator:
    def __init__(self, floor=0):
        self.floor, self.direction, self.stops = floor, "idle", set()

    def request(self, floor):
        if floor != self.floor:
            self.stops.add(floor)

    def step(self):
        if not self.stops:
            self.direction = "idle"
            return None
        up = [f for f in self.stops if f > self.floor]
        down = [f for f in self.stops if f < self.floor]
        if self.direction == "idle":
            self.direction = "up" if up else "down"
        if self.direction == "up" and not up:
            self.direction = "down"
        if self.direction == "down" and not down:
            self.direction = "up"
        nxt = min(up) if self.direction == "up" else max(down)
        self.floor = nxt
        self.stops.discard(nxt)
        return nxt`,
why:`With the fixes, the car at 5 with stops 7 and 2 goes up to 7, picks up the new request for 9 on the way, and only then turns around for 2: the LOOK behaviour that avoids zig-zagging.`,
w:["Serve requests in the order they arrived.","Keep direction while stops lie ahead; nearest stop in that direction; remove it.",["idle: up if anything above, else down","up with nothing above: reverse","next = min(up) or max(down)","discard the served floor"],"Picking max(up): the car flies to the top request and passes the floors in between."]});

P({id:"xc19",tp:"lld",c:"lld.snake",t:"Board, dice and turns (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`The <code>Board</code> knows its size and one jump map for snakes and ladders. <code>move(pos, roll)</code> returns the new square: overshooting the last square means staying put, and landing on a jump start follows it. The <code>Game</code> gets its dice from outside (a function that returns a roll), so tests can fix the rolls. Players take turns from a queue. <code>play_turn()</code> returns <code>(player, position)</code>, records the winner on reaching the last square, and raises <code>ValueError</code> once the game is over. Fill the four blanks.`,
sig:"Board(size, jumps), Game(board, players, dice)",
st:R`from collections import deque

class Board:
    def __init__(self, size, jumps):
        self.size, self.jumps = size, jumps

    def move(self, pos, roll):
        nxt = pos + roll
        if nxt > self.size:
            return pos
        return self.jumps.get(nxt, ___)

class Game:
    def __init__(self, board, players, dice):
        self.board, self.dice = board, dice
        self.turns = deque(players)
        self.pos = {p: 0 for p in players}
        self.winner = None

    def play_turn(self):
        if self.winner:
            raise ValueError("game over")
        p = self.turns.___()
        self.pos[p] = self.board.move(self.pos[p], self.___())
        if self.pos[p] == self.board.size:
            self.winner = p
        self.turns.___(p)
        return p, self.pos[p]`,
setup:R`def fixed(*rolls):
    it = iter(rolls)
    return lambda: next(it)

J = {3: 22, 5: 8, 11: 26, 20: 29, 27: 1, 21: 9, 17: 4, 19: 7}

def over():
    g = Game(Board(3, {}), ["a", "b"], fixed(3))
    g.play_turn()
    try:
        g.play_turn()
    except ValueError:
        return True
    return False`,
T:[["(lambda b: (b.move(0, 3), b.move(25, 6), b.move(26, 1), b.move(12, 2)))(Board(30, J))","(22, 25, 1, 14)"],["(lambda g: [g.play_turn() for _ in range(3)])(Game(Board(30, J), ['ana', 'bo'], fixed(3, 2, 4)))","[('ana', 22), ('bo', 2), ('ana', 26)]"],["(lambda g: (g.play_turn(), list(g.turns)))(Game(Board(30, J), ['ana', 'bo'], fixed(1)))","(('ana', 1), ['bo', 'ana'])"],["(lambda g: (g.play_turn(), g.play_turn(), g.winner))(Game(Board(10, {}), ['a'], fixed(4, 6)))","(('a', 4), ('a', 10), 'a')"],["over()","True"]],
h:["With no jump on the square, you stay where you landed.","The player whose turn it is comes off the front of the queue.","Ask the injected dice for the roll, then put the player at the back."],
hz:["Snakes and ladders are one jump map: <code>jumps.get(square, square)</code> follows a jump if there is one. A deque gives fair turns (take from the front, put back at the end). Injected dice are just a function the game calls.","<code>move</code> falls back to the landing square when it isn't a jump start. <code>play_turn</code> takes the current player from the left of the deque, calls <code>self.dice()</code> for the roll, and appends the player again at the right.","Blanks in order: <code>nxt</code>, <code>popleft</code>, <code>dice</code>, <code>append</code>."],
sol:R`from collections import deque

class Board:
    def __init__(self, size, jumps):
        self.size, self.jumps = size, jumps

    def move(self, pos, roll):
        nxt = pos + roll
        if nxt > self.size:
            return pos
        return self.jumps.get(nxt, nxt)

class Game:
    def __init__(self, board, players, dice):
        self.board, self.dice = board, dice
        self.turns = deque(players)
        self.pos = {p: 0 for p in players}
        self.winner = None

    def play_turn(self):
        if self.winner:
            raise ValueError("game over")
        p = self.turns.popleft()
        self.pos[p] = self.board.move(self.pos[p], self.dice())
        if self.pos[p] == self.board.size:
            self.winner = p
        self.turns.append(p)
        return p, self.pos[p]`,
why:`The board owns the movement rules, the game owns turns and winning, and the dice come from outside. Because of that every test above is exact: no randomness, no retries.`,
w:["One function with random rolls and an if statement per snake.","Jump map on the board, deque of players, injected dice.",["move: overshoot → stay; else jumps.get(nxt, nxt)","popleft the current player","roll with self.dice()","append the player back; record a winner at size"],"Calling random.randint inside play_turn, which makes the game impossible to test exactly."]});

P({id:"xc20",tp:"lld",c:"lld.tictactoe",t:"Fix the O(1) tic-tac-toe",d:"E",pr:1,kind:"bug",
p:`<code>TicTacToe(n)</code> keeps a counter per row and column and one per diagonal: X adds +1, O adds −1, so a line is full for one player when its counter reaches <b>+n or −n</b>. X moves first. <code>move(r, c)</code> raises <code>ValueError</code> for a cell off the board or already taken, and returns <code>"X wins"</code>/<code>"O wins"</code> or <code>"next X"</code>/<code>"next O"</code>. The code has <b>three bugs</b>. Find and fix them.`,
sig:"TicTacToe(n=3)",
st:R`class TicTacToe:
    def __init__(self, n=3):
        self.n = n
        self.rows, self.cols = [0] * n, [0] * n
        self.diag = self.anti = 0
        self.taken, self.turn = set(), "X"

    def move(self, r, c):
        if (r, c) in self.taken or not (0 <= r < self.n and 0 <= c < self.n):
            raise ValueError("bad move")
        d = 1 if self.turn == "X" else -1
        self.rows[r] += d
        self.cols[c] += d
        if r == c:
            self.diag += d
        if r == self.n - c:
            self.anti += d
        if self.n in (self.rows[r], self.cols[c], self.diag, self.anti):
            return self.turn + " wins"
        self.turn = "O" if self.turn == "X" else "X"
        return "next " + self.turn`,
setup:R`def play(g, moves):
    return [g.move(r, c) for r, c in moves]

def raises(moves):
    g = TicTacToe()
    try:
        play(g, moves)
    except ValueError:
        return True
    return False`,
T:[["play(TicTacToe(), [(0, 0), (1, 0), (0, 1), (1, 1), (0, 2)])[-1]","'X wins'"],["play(TicTacToe(), [(0, 0), (0, 2), (1, 0), (1, 2), (2, 1), (2, 2)])[-1]","'O wins'"],["play(TicTacToe(), [(0, 2), (0, 0), (1, 1), (0, 1), (2, 0)])[-1]","'X wins'"],["raises([(1, 1), (1, 1)])","True"],["raises([(3, 0)])","True"],["play(TicTacToe(4), [(0, 0), (1, 1)])","['next O', 'next X']"]],
h:["A move into a cell that was already played should be refused.","Which cells lie on the anti-diagonal? Try (0, 2) on a 3 × 3 board.","O's lines go negative."],
hz:["Each line has a running sum: +1 per X, −1 per O. A player has filled a line when its absolute value reaches n. The anti-diagonal is the set of cells with <code>r + c == n - 1</code>. Validation needs a record of the cells already played.","The code checks <code>taken</code> but never adds to it, so a cell can be played twice. The anti-diagonal test doesn't match (0, 2), (1, 1), (2, 0). And comparing raw counters with <code>n</code> can never detect O's win, whose counters reach <code>-n</code>.","Add <code>self.taken.add((r, c))</code> after validation; use <code>if r + c == self.n - 1</code>; compare <code>abs(...)</code> of each counter with <code>self.n</code>."],
sol:R`class TicTacToe:
    def __init__(self, n=3):
        self.n = n
        self.rows, self.cols = [0] * n, [0] * n
        self.diag = self.anti = 0
        self.taken, self.turn = set(), "X"

    def move(self, r, c):
        if (r, c) in self.taken or not (0 <= r < self.n and 0 <= c < self.n):
            raise ValueError("bad move")
        self.taken.add((r, c))
        d = 1 if self.turn == "X" else -1
        self.rows[r] += d
        self.cols[c] += d
        if r == c:
            self.diag += d
        if r + c == self.n - 1:
            self.anti += d
        if self.n in (abs(self.rows[r]), abs(self.cols[c]), abs(self.diag), abs(self.anti)):
            return self.turn + " wins"
        self.turn = "O" if self.turn == "X" else "X"
        return "next " + self.turn`,
why:`Every move touches at most four counters, so the win check is O(1) for any n. A counter can only reach ±n if all n cells in that line belong to one player, because the cells can't be played twice.`,
w:["Rescan the whole board after each move.","±1 counters per line; win when |counter| == n; remember the taken cells.",["record (r, c) in taken","anti-diagonal: r + c == n - 1","compare abs(counter) with n"],"Forgetting abs(), so only X can ever win."]});

P({id:"xc21",tp:"lld",c:"lld.splitwise",t:"Split strategies and settling up (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Split types are functions <code>split(amount, data)</code> that return per-person shares in integer cents. <code>equal</code> gives the leftover cents one each to the first people; <code>exact</code> must add up to the amount. <code>Ledger.add(payer, amount, split, data)</code> keeps one net balance per person (positive = is owed). <code>settle()</code> repeatedly matches the biggest creditor with the biggest debtor (ties by name), pays the smaller of the two amounts and drops anyone who reaches zero. It returns the payments as <code>(from, to, cents)</code>. Fill the four blanks.`,
sig:"equal(amount, people), exact(amount, shares), Ledger()",
st:R`def equal(amount, people):
    base, extra = divmod(amount, len(people))
    return {p: base + (1 if i < ___ else 0) for i, p in enumerate(people)}

def exact(amount, shares):
    if sum(shares.values()) != amount:
        raise ValueError("shares must add up to the amount")
    return dict(shares)

class Ledger:
    def __init__(self):
        self.net = {}

    def add(self, payer, amount, split, data):
        shares = split(amount, data)
        self.net[payer] = self.net.get(payer, 0) + ___
        for p, s in shares.items():
            self.net[p] = self.net.get(p, 0) - s

    def settle(self):
        bal = {p: v for p, v in self.net.items() if v}
        out = []
        while bal:
            c = min(bal, key=lambda p: (-bal[p], p))
            d = min(bal, key=lambda p: (bal[p], p))
            x = min(bal[c], ___)
            out.append((d, c, x))
            for p, delta in ((c, -x), (d, x)):
                bal[p] += delta
                if bal[p] == 0:
                    ___ bal[p]
        return out`,
setup:R`def bad_exact():
    try:
        exact(100, {"a": 60, "b": 30})
    except ValueError:
        return True
    return False`,
T:[["equal(100, ['a', 'b', 'c'])","{'a': 34, 'b': 33, 'c': 33}"],["bad_exact()","True"],["(lambda L: (L.add('ana', 6000, equal, ['ana', 'bo', 'cy']), L.net)[1])(Ledger())","{'ana': 4000, 'bo': -2000, 'cy': -2000}"],["(lambda L: (L.add('ana', 6000, equal, ['ana', 'bo', 'cy']), L.settle())[1])(Ledger())","[('bo', 'ana', 2000), ('cy', 'ana', 2000)]"],["(lambda L: (L.add('ana', 9000, equal, ['ana', 'bo', 'cy']), L.add('bo', 3000, exact, {'cy': 3000}), L.settle())[2])(Ledger())","[('cy', 'ana', 6000)]"],["(lambda L: (L.add('x', 100, lambda a, d: {'y': a}, None), L.settle())[1])(Ledger())","[('y', 'x', 100)]"]],
h:["The first people, up to the number of leftover cents, pay one extra.","The payer is credited with the whole amount they paid.","A debtor's balance is negative; the payment is the smaller of what's owed each way. Anyone at zero leaves the table."],
hz:["Money in integer cents with leftover cents assigned to specific people keeps totals exact. Net balances: the payer gains the amount, each participant loses their share. Greedy settle-up: biggest creditor and biggest debtor, pay <code>min(credit, debt)</code>, repeat.","<code>equal</code> compares each person's index with the leftover count. <code>add</code> credits the payer with the full amount. In <code>settle</code> the debtor's balance is negative, so what they owe is its negation; a person whose balance reaches zero is removed from the dict so the loop ends.","Blanks in order: <code>extra</code>, <code>amount</code>, <code>-bal[d]</code>, <code>del</code>."],
sol:R`def equal(amount, people):
    base, extra = divmod(amount, len(people))
    return {p: base + (1 if i < extra else 0) for i, p in enumerate(people)}

def exact(amount, shares):
    if sum(shares.values()) != amount:
        raise ValueError("shares must add up to the amount")
    return dict(shares)

class Ledger:
    def __init__(self):
        self.net = {}

    def add(self, payer, amount, split, data):
        shares = split(amount, data)
        self.net[payer] = self.net.get(payer, 0) + amount
        for p, s in shares.items():
            self.net[p] = self.net.get(p, 0) - s

    def settle(self):
        bal = {p: v for p, v in self.net.items() if v}
        out = []
        while bal:
            c = min(bal, key=lambda p: (-bal[p], p))
            d = min(bal, key=lambda p: (bal[p], p))
            x = min(bal[c], -bal[d])
            out.append((d, c, x))
            for p, delta in ((c, -x), (d, x)):
                bal[p] += delta
                if bal[p] == 0:
                    del bal[p]
        return out`,
why:`The ledger never looks inside a split: any function returning shares works, which is why the last test can pass a brand-new rule as a lambda. Net balances let Bob's 3000 cancel out completely, so settling takes one payment instead of two.`,
w:["Store \"who owes whom\" pairs and pay each one.","Split strategies → shares; one net balance each; greedy matching.",["equal: extra cent for index < extra","payer += amount, participants -= share","pay min(bal[c], -bal[d]) from d to c","del anyone at zero"],"Using floats (10.00 / 3), so balances never quite reach zero and the settle loop runs forever."]});

// lld.locker
PX("ld18",{hz:[
"Best fit: of the free lockers whose size rank is at least the parcel's, take the minimum by (rank, id). A code maps to (locker, time deposited); an f-string builds it from the locker id and a counter.",
"deposit filters free fitting lockers, picks the best, marks it used, increments the counter and stores the code. pickup checks the code exists, then the age: over 72 hours is \"expired\" and the locker stays occupied. Otherwise delete the code, free the locker and return its id.",
"State: <code>used</code> set, <code>codes</code> dict, counter <code>n</code>. deposit: <code>code = f\"C{i}-{self.n}\"</code>. pickup: unknown → \"invalid\"; <code>now - t &gt; 72</code> → \"expired\"; else <code>del self.codes[code]</code>, <code>self.used.discard(i)</code>, return i."]});
PX("zl15",{hz:[
"Track occupied lockers in a dict locker → (package, day). The lowest free number is the first number from 1 to n not in the dict. Expiry finds old entries first and only then removes them, because a dict can't change size while you loop over it.",
"deposit scans 1..n for the first free locker. pickup pops the locker and returns its package. expire collects every locker whose package is more than <code>days</code> old, pops them all and returns their packages sorted.",
"deposit: <code>free = [i for i in range(1, n + 1) if i not in used]</code>; None if empty. pickup: <code>self.used.pop(locker)[0]</code>. expire: <code>old = [k for k, (_, d) in self.used.items() if today - d &gt; days]</code>; return <code>sorted(self.used.pop(k)[0] for k in old)</code>."]});
PX("lo8",{hz:[
"A locker name has a size letter and a number. Comparing sizes is easiest with their position in the string <code>\"SML\"</code>. Use <code>int</code> for the number so \"M10\" comes after \"M2\".",
"Keep the free lockers whose size position is at least the requested one. Among those, take the minimum by (size position, number).",
"<code>order = \"SML\"</code>; <code>fits = [l for l in free if order.index(l[0]) &gt;= order.index(size)]</code>; return None if empty, else <code>min(fits, key=lambda l: (order.index(l[0]), int(l[1:])))</code>."]});
PX("lo39",{hz:[
"Two levels of choice: first the station (closest by |position − near|, then name), then the locker inside it (smallest size, then number). Codes map to (station, locker, day) so pickup and the sweep can find and free lockers.",
"assign walks the stations in distance order and stops at the first that has a free fitting locker, takes the best one there, issues the next code and records it. pickup pops the code and frees its locker. sweep finds codes older than 3 days and picks them up.",
"Sort stations with <code>key=lambda s: (abs(stations[s][0] - near), s)</code>. Mark lockers used as <code>(station, locker)</code> pairs. Rank lockers by <code>(\"SML\".index(l[0]), int(l[1:]))</code>. sweep: <code>old = [c for c, p in packages.items() if day - p[2] &gt; 3]</code>, call pickup for each, return old."]});
PX("blld-locker-1",{hz:[
"A box can be rotated, so the order of its sides doesn't matter. Sorting both triples pairs the smallest side with the smallest, the middle with the middle and the largest with the largest.",
"After sorting, the parcel fits if each of its sides is at most the matching box side.",
"<code>return all(p &lt;= b for p, b in zip(sorted(parcel), sorted(box)))</code>."]});
PX("blld-locker-2",{hz:[
"Filter, then choose: keep the boxes the parcel fits (part 1), then take the minimum by (volume, name).",
"Volume is the product of the three sides. If nothing fits, return None.",
"<code>ok = [n for n, d in boxes.items() if fits(parcel, d)]</code>; return None if empty, else <code>min(ok, key=lambda n: (boxes[n][0] * boxes[n][1] * boxes[n][2], n))</code>."]});
PX("blld-locker-3",{hz:[
"Process parcels in order with a copy of the counts. For each parcel, only box types with free boxes are candidates, and part 2 already picks the smallest that fits.",
"For each parcel, build the dict of box types that still have a free box, ask <code>smallest_box</code> for the best, record the result (possibly None) and decrement that type's count.",
"<code>left = dict(counts)</code>; loop: <code>available = {n: d for n, d in boxes.items() if left.get(n, 0) &gt; 0}</code>; <code>name = smallest_box(p, available)</code>; append; if name, <code>left[name] -= 1</code>. Return <code>(out, left)</code>."]});
// lld.elevator
PX("ld19",{hz:[
"SCAN serves every request ahead in the current direction in order, then reverses. Split the distinct requests into those above, below and at the current floor.",
"A request at the current floor comes first. Going up: floors above in ascending order, then floors below in descending order. Going down: the reverse.",
"<code>reqs = sorted(set(requests))</code>; <code>same</code>, <code>up = [f for f in reqs if f &gt; start]</code>, <code>down = [f for f in reqs if f &lt; start][::-1]</code>. Return <code>same + (up + down if direction == \"up\" else down + up)</code>."]});
PX("zl16",{hz:[
"Dispatching is choosing the minimum of a cost function, with ties broken by id. The cost rewards cars already heading toward the call in the requested direction and penalises cars heading away.",
"For each car compute the distance. If it moves in the call's direction and toward the floor (up and at or below it, or down and at or above it), cost = distance; idle cars cost distance + 1; everything else distance + 10.",
"Define <code>cost(e)</code> as above with <code>toward = (d == \"up\" and floor &lt;= call_floor) or (d == \"down\" and floor &gt;= call_floor)</code>. Return <code>min(elevators, key=lambda e: (cost(e), e[0]))[0]</code>."]});
PX("lo9",{hz:[
"Distance between two floors is the absolute difference. Total travel is the sum over consecutive pairs of positions.",
"Keep the current floor, add the distance to each stop in turn, and move the current floor to that stop.",
"<code>total, cur = 0, start</code>; for f in stops: <code>total += abs(f - cur)</code>; <code>cur = f</code>. Return total."]});
PX("lo40",{hz:[
"A time-step simulation: each tick, apply the steps in the exact order given. Pending floors are a set; arrivals come from the time-sorted request list using an index pointer.",
"Each tick: add newly arrived calls; if the car is at a pending floor, record the stop and clear it; if nothing is pending, either finish (no calls left to arrive) or wait; otherwise reverse when nothing pending lies ahead, then move one floor. Time advances every tick.",
"<code>d = 1</code> or <code>-1</code>. A floor f is ahead when <code>(f - floor) * d &gt; 0</code>. Loop: add arrivals while <code>reqs[i][0] &lt;= t</code>; stop check; idle check (<code>return stops</code> if <code>i &gt;= len(reqs)</code>, else <code>t += 1; continue</code>); reverse if needed; <code>floor += d; t += 1</code>."]});
PX("blld-elevator-1",{hz:[
"LOOK keeps going while a request lies ahead, otherwise turns around if there's work the other way, otherwise goes idle. Two booleans, requests above and requests below, are all you need.",
"Compute whether any request is above and whether any is below the current floor (a request at the floor counts as neither). Then apply the rule for the current direction.",
"<code>up = any(r &gt; floor ...)</code>, <code>down = any(r &lt; floor ...)</code>. Going up: <code>\"up\" if up else (\"down\" if down else \"idle\")</code>; going down: the mirror."]});
PX("blld-elevator-2",{hz:[
"Strict first come, first served means you stop at the first person who doesn't fit, even if someone behind them would. Slicing a list at an index gives the boarded and waiting parts.",
"Walk the queue with an index while the next person's weight still fits under capacity, adding it to the load. The index then splits the queue.",
"<code>i = 0</code>; <code>while i &lt; len(queue) and load + queue[i] &lt;= capacity: load += queue[i]; i += 1</code>. Return <code>load, queue[:i], queue[i:]</code>."]});
PX("blld-elevator-3",{hz:[
"Energy is a sum over moves with different costs up (3 per floor) and down (1 per floor), plus 2 per stop. Comparing strategies means computing the same cost for two visiting orders.",
"<code>energy</code> walks the stops, adding the direction-dependent travel cost and the stop cost. The LOOK order is requests at or above start in ascending order, then the rest descending. Compare the two costs, preferring LOOK on a tie.",
"energy: <code>cost += 3 * (f - cur) if f &gt; cur else (cur - f)</code>, then <code>cost += 2</code>. compare: build <code>look</code> with two sorted lists; return <code>(\"look\" if look_cost &lt;= fcfs_cost else \"fcfs\", fcfs_cost, look_cost)</code>."]});
// lld.snake
PX("ld20",{hz:[
"Turns rotate through players with <code>i % n_players</code>. Snakes and ladders are one jump map, followed with <code>jumps.get(square, square)</code>. Overshooting means not moving at all.",
"For each roll, find whose turn it is. If the move stays within 100, move and follow any jump. If that player is now on 100, they win immediately.",
"<code>pos = [0] * n_players</code>; for <code>i, r in enumerate(rolls)</code>: <code>p = i % n_players</code>; if <code>pos[p] + r &lt;= 100</code>: <code>pos[p] = jumps.get(pos[p] + r, pos[p] + r)</code>; if 100 return <code>(p, pos)</code>. After the loop return <code>(None, pos)</code>."]});
PX("zl17",{hz:[
"The snake is a deque of cells (head at the left) plus a set of the same cells for O(1) collision checks. Moving is \"add a new head, drop the tail\", except when eating, when the tail stays.",
"Compute the new head; a wall hit ends the game. Decide whether this move eats the next food. If not, remove the tail first (so moving into the cell the tail is leaving is allowed). Then a collision with the body ends the game; otherwise add the head and, if it ate, advance the food and the score.",
"<code>STEP = {\"U\": (-1, 0), ...}</code>. <code>eat = self.food and self.food[0] == (r, c)</code>. If not eat: <code>tail = self.body.pop()</code>, discard from cells. If <code>(r, c) in self.cells</code>: return -1. <code>appendleft</code>, add; if eat: <code>popleft</code> the food, <code>score += 1</code>. Return score."]});
PX("lo10",{hz:[
"Simulate one player: a roll past the end is ignored; a landing square may be the start of a jump. Stop as soon as the player is exactly on the last square.",
"For each roll, move only if you stay within the board, then follow a jump if there is one. Break out once you reach size.",
"<code>pos = 0</code>; for r in rolls: if <code>pos + r &lt;= size</code>: <code>pos = jumps.get(pos + r, pos + r)</code>; if <code>pos == size</code>: break. Return pos."]});
PX("lo41",{hz:[
"Fewest rolls is a shortest path where every move costs 1, so BFS from square 0. To get the lexicographically smallest list among the shortest, try rolls 1 to 6 in order and record each square's parent the first time you see it.",
"BFS over squares: from each square try rolls 1..6 (stop once a roll passes size), follow jumps, and the first time you reach a square remember (previous square, roll). When size comes off the queue, walk the parents back to rebuild the rolls.",
"<code>parent = {0: None}</code>, <code>q = deque([0])</code>. For r in 1..6: <code>nxt = pos + r</code>; break if <code>nxt &gt; size</code>; <code>nxt = jumps.get(nxt, nxt)</code>; if new, <code>parent[nxt] = (pos, r)</code> and enqueue. On reaching size, follow parents and reverse. Return None if the queue empties."]});
PX("blld-snake-1",{hz:[
"Validation is a list of independent checks per jump, each adding a message. Python's chained comparison <code>2 &lt;= s &lt;= size - 1</code> checks a range in one go.",
"For every (start, end): start must be in 2..size−1, end in 1..size, start and end must differ, and the end must not itself be the start of another jump. Collect all messages and sort them.",
"Loop over <code>jumps.items()</code>; append <code>str(s) + \": start out of range\"</code> and so on for each failed check (the chain check is <code>e in jumps and e != s</code>). Return <code>sorted(out)</code>."]});
PX("blld-snake-2",{hz:[
"Reachability is a graph search: squares are nodes and each roll (followed by any jump) is an edge. Any search (DFS or BFS) with a visited set finds every square you can end a turn on.",
"Start from 0. From each square try rolls 1..6 without passing size, follow jumps, and add unseen squares. Jump starts are never stood on because you always follow the jump. Exclude the start square 0 from the answer.",
"<code>seen, stack = {0}, [0]</code>; pop a square, for r in 1..6: <code>n = pos + r</code>, break if past size, <code>n = jumps.get(n, n)</code>, push if new. Return <code>sorted(seen - {0})</code>."]});
PX("blld-snake-3",{hz:[
"Simulate each game separately and aggregate: a count, a running total for the average, and a dict counting how often each jump start was used. <code>enumerate(rolls, 1)</code> numbers the rolls from 1.",
"For each game, play rolls until the player reaches size (no overshoot). Each landing on a jump start counts that jump, finished or not. A finished game adds 1 to the count and its number of rolls to the total.",
"Inner loop: if <code>pos + r &lt;= size</code>: <code>pos += r</code>; if <code>pos in jumps</code>: count it, <code>pos = jumps[pos]</code>. If <code>pos == size</code>: update finished and total, break. Average: <code>round(total / finished, 2) if finished else None</code>."]});
// lld.tictactoe
PX("ld21",{hz:[
"Instead of scanning the board, keep a running sum per row, per column and for both diagonals: +1 for player 1 and −1 for player 2. A line is complete for one player exactly when its absolute sum is n.",
"Each move updates its row and column, the main diagonal if <code>row == col</code>, and the anti-diagonal if <code>row + col == n - 1</code>. Then check whether any of those four sums has absolute value n.",
"<code>d = 1 if player == 1 else -1</code>; update the counters; <code>if self.n in (abs(self.rows[row]), abs(self.cols[col]), abs(self.diag), abs(self.anti)): return player</code>; else return 0."]});
PX("ld22",{hz:[
"Gravity: a height per column tells you which row the next piece lands in. Only lines through the new piece can be new wins, so count matching pieces from it both ways along four directions.",
"For each move: work out whose turn it is, refuse a full column, place the piece at <code>height[c]</code> and increment the height. For each direction (0, 1), (1, 0), (1, 1), (1, −1), start the count at 1 and walk outwards both ways while cells match.",
"<code>p = 1 if i % 2 == 0 else 2</code>; full column → -1. For each <code>(dr, dc)</code> and each sign <code>s</code> in (1, -1): step <code>rr, cc = r + dr * s, c + dc * s</code> while in bounds and equal to p. If count ≥ 4 return p. After all moves return 0."]});
PX("lo11",{hz:[
"A 3 × 3 board has 8 lines: 3 rows, 3 columns, 2 diagonals. Build each line as a 3-character string and compare it with \"XXX\" and \"OOO\".",
"The rows are the board strings. Build the columns with <code>\"\".join</code> over the rows, and the two diagonals with indexes (i, i) and (i, 2 − i).",
"<code>lines = list(board)</code> + columns + <code>\"\".join(board[i][i] ...)</code> + <code>\"\".join(board[i][2 - i] ...)</code>. Return <code>line[0]</code> for the first line in <code>(\"XXX\", \"OOO\")</code>, else None."]});
PX("lo42",{hz:[
"Minimax: a position's value for the player who just moved is the negative of the best value the opponent can get next. Scoring a win as 10 minus depth prefers faster wins and slower losses. <code>functools.lru_cache</code> memoises positions given as strings.",
"Write a recursive <code>value(board, mover, depth)</code>: if the previous player has won, return 10 − depth; if the board is full, 0; otherwise the negative of the best child value. <code>best_move</code> tries each empty cell in index order and keeps the highest score (strictly greater, so ties keep the lowest index).",
"List the 8 lines as index triples. In <code>value</code>: <code>return -max(value(b[:i] + mover + b[i+1:], other, depth + 1) for empty i)</code>. In <code>best_move</code>: <code>s = value(board[:i] + player + board[i+1:], other, 1)</code>; update when <code>best is None or s &gt; best</code>."]});
PX("blld-tictactoe-1",{hz:[
"On any board, a line of k starts at some cell and goes in one of four directions: right, down, down-right, down-left. Checking every start cell in those four directions finds every run of k.",
"For each non-empty cell and each direction, build the k cells of the run and check they're all on the board and hold the same mark. Collect the players found in a set.",
"Loop r, c; skip \".\"; for <code>(dr, dc)</code> in the four directions: <code>cells = [(r + i * dr, c + i * dc) for i in range(k)]</code>; if all in bounds and equal to p, add p. Return <code>sorted(found)</code>."]});
PX("blld-tictactoe-2",{hz:[
"A Game object holds the grid, whose turn it is, the move count and whether the game is over. Validate in order (game over, off the board, occupied) before changing anything, and reuse <code>winners</code> from part 1 for the win check.",
"move places the current mark and counts the move. If the current player is now among the winners, end the game. If the board is full, it's a draw. Otherwise switch turns and report who's next.",
"Raise ValueError for the three invalid cases. After placing, <code>if self.turn in winners([\"\".join(row) for row in self.grid], self.k)</code> → over, return <code>self.turn + \" wins\"</code>; if <code>moves == rows * cols</code> → \"draw\"; else switch and return <code>\"next \" + self.turn</code>."]});
PX("blld-tictactoe-3",{hz:[
"A threat is an empty cell where playing would win immediately. Try it on a copy: place the mark, ask <code>winners</code> from part 1, and leave the original board untouched.",
"For every empty cell, build a copy of the board with the player's mark in that cell (strings are immutable, so rebuild that row) and check whether the player wins. Visiting cells in row order gives a sorted list.",
"For r, row and c, ch: if <code>ch == \".\"</code>: <code>trial = list(board)</code>; <code>trial[r] = row[:c] + player + row[c + 1:]</code>; if <code>player in winners(trial, k)</code>, append <code>(r, c)</code>."]});
// lld.splitwise
PX("ld23",{hz:[
"Turn the expenses into one net balance per person (paid minus share). Then settle greedily: repeatedly pair the person owed the most with the person who owes the most, and pay the smaller of the two amounts. Use a small threshold (0.005) to ignore float dust.",
"Build balances: the payer gains the amount, each participant loses <code>amount / len(people)</code>. Loop: sort creditors by (−balance, name) and debtors by (balance, name); stop when either list is empty; pay <code>round(min(credit, −debt), 2)</code> from the debtor to the creditor and update both.",
"<code>cred = sorted((p for p in bal if bal[p] &gt; 0.005), key=lambda p: (-bal[p], p))</code>, <code>debt</code> similarly with <code>&lt; -0.005</code>. Append <code>(d, c, x)</code>; <code>bal[c] -= x</code>; <code>bal[d] += x</code>. Return the list when either side is empty."]});
PX("zl18",{hz:[
"Each split type turns an amount into per-person shares that must add up exactly. Integer cents with <code>divmod</code> handle equal splits; exact and percent splits validate their input and raise ValueError when it doesn't add up.",
"A helper <code>_shares(amount, split)</code> handles the three kinds. add credits the payer with the amount and debits each share. balances returns the non-zero nets.",
"equal: <code>base, extra = divmod(amount, len(data))</code>, extra cent for <code>i &lt; extra</code>. exact: check <code>sum == amount</code>. percent: check <code>sum == 100</code>, share <code>amount * pct // 100</code>. balances: <code>{p: v for p, v in self.net.items() if v}</code>."]});
PX("lo12",{hz:[
"<code>divmod(amount, n)</code> gives the equal base share and how many cents are left over. Giving the leftover cents one each to the first people makes the shares add up exactly.",
"Every person gets the base share, and the first <code>extra</code> people (by position in the list) get one more cent.",
"<code>base, extra = divmod(amount, len(people))</code>; <code>return {p: base + (1 if i &lt; extra else 0) for i, p in enumerate(people)}</code>."]});
PX("blld-splitwise-1",{hz:[
"A net balance is what a person paid minus what they owe. Each expense adds its amount to the payer and subtracts each participant's share, where shares are equal with leftover cents going to the first participants.",
"For each expense, credit the payer, compute the base share and the leftover count with divmod, and debit each participant their share. Use <code>get(p, 0)</code> so everyone who appears gets an entry.",
"<code>bal[payer] = bal.get(payer, 0) + amount</code>; <code>base, extra = divmod(amount, len(people))</code>; for <code>i, p</code>: <code>bal[p] = bal.get(p, 0) - (base + (1 if i &lt; extra else 0))</code>. Return bal."]});
PX("blld-splitwise-2",{hz:[
"Convert first, then reuse: change every expense to base cents and pass the converted list to <code>balances</code> from part 1. A 4-tuple carries a currency; a 3-tuple is already in base cents.",
"For each expense, if it has a currency, multiply the amount by that currency's rate and round to whole cents. Build a list of 3-tuples and hand it to <code>balances</code>.",
"Loop: <code>if len(e) == 4: payer, amount, people, cur = e; amount = round(amount * rates[cur])</code>, else unpack 3. Append <code>(payer, amount, people)</code>; <code>return balances(base)</code>."]});
PX("blld-splitwise-3",{hz:[
"Reuse part 1: the effect of one expense on a person is just <code>balances([expense])</code> for that person. A running total accumulates the effects in order.",
"Walk the expenses with their index and skip those where the person is neither the payer nor a participant. For the others, compute the effect, add it to the running total and record (index, effect, running total).",
"<code>if e[0] != person and person not in e[2]: continue</code>; <code>effect = balances([e]).get(person, 0)</code>; <code>running += effect</code>; append <code>(i, effect, running)</code>."]});
P({id:"xc22",tp:"lld",c:"lld.movie",t:"Seat holds that expire (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Each seat of a show has a status <code>(state, user, expires)</code> with state <code>"free"</code>, <code>"held"</code> or <code>"booked"</code>. A hold lapses at its expiry minute, and <code>_state</code> turns a lapsed hold back into free when the seat is looked at. <code>hold(user, seats, now)</code> is all or nothing: it holds every seat for <code>hold_minutes</code> only if all are free. <code>pay(user, seats, now)</code> books the seats only if every one is still held by that user. Fill the four blanks.`,
sig:"Show(seats, hold_minutes=10)",
st:R`class Show:
    def __init__(self, seats, hold_minutes=10):
        self.status = {s: ("free", None, 0) for s in seats}
        self.mins = hold_minutes

    def _state(self, seat, now):
        state, user, exp = self.status[seat]
        if state == "held" and now >= ___:
            self.status[seat] = ("free", None, 0)
        return self.status[seat]

    def hold(self, user, seats, now):
        if any(self._state(s, now)[0] != ___ for s in seats):
            return False
        for s in seats:
            self.status[s] = ("held", user, now + self.mins)
        return True

    def pay(self, user, seats, now):
        if not all(self._state(s, now)[:2] == ("held", ___) for s in seats):
            return False
        for s in seats:
            self.status[s] = (___, user, 0)
        return True

    def free_seats(self, now):
        return sorted(s for s in self.status if self._state(s, now)[0] == "free")`,
setup:R`SEATS = ["A1", "A2", "A3"]`,
T:[["(lambda s: (s.hold('ana', ['A1', 'A2'], 0), s.hold('bo', ['A2', 'A3'], 1), s.free_seats(1)))(Show(SEATS))","(True, False, ['A3'])"],["(lambda s: (s.hold('ana', ['A1'], 0), s.pay('ana', ['A1'], 5), s.free_seats(20)))(Show(SEATS))","(True, True, ['A2', 'A3'])"],["(lambda s: (s.hold('ana', ['A1'], 0), s.pay('ana', ['A1'], 10), s.hold('bo', ['A1'], 10)))(Show(SEATS))","(True, False, True)"],["(lambda s: (s.hold('ana', ['A1'], 0), s.pay('bo', ['A1'], 1)))(Show(SEATS))","(True, False)"],["(lambda s: (s.hold('ana', ['A1'], 0), s.pay('ana', ['A1'], 1), s.hold('bo', ['A1'], 50)))(Show(SEATS))","(True, True, False)"]],
h:["A hold stops counting at its expiry minute.","Only free seats can be held.","Paying needs the seats held by the same user, and turns them into bookings."],
hz:["A seat in a show moves free → held (with an expiry) → booked. Expiry can be applied lazily: whenever a seat is looked at, a lapsed hold becomes free. Group holds are all or nothing: check every seat before changing any.","<code>_state</code> compares <code>now</code> with the stored expiry. <code>hold</code> refuses if any seat isn't <code>\"free\"</code>. <code>pay</code> requires each seat's (state, user) to be (\"held\", this user), then sets each one to the booked state.","Blanks in order: <code>exp</code>, <code>\"free\"</code>, <code>user</code>, <code>\"booked\"</code>."],
sol:R`class Show:
    def __init__(self, seats, hold_minutes=10):
        self.status = {s: ("free", None, 0) for s in seats}
        self.mins = hold_minutes

    def _state(self, seat, now):
        state, user, exp = self.status[seat]
        if state == "held" and now >= exp:
            self.status[seat] = ("free", None, 0)
        return self.status[seat]

    def hold(self, user, seats, now):
        if any(self._state(s, now)[0] != "free" for s in seats):
            return False
        for s in seats:
            self.status[s] = ("held", user, now + self.mins)
        return True

    def pay(self, user, seats, now):
        if not all(self._state(s, now)[:2] == ("held", user) for s in seats):
            return False
        for s in seats:
            self.status[s] = ("booked", user, 0)
        return True

    def free_seats(self, now):
        return sorted(s for s in self.status if self._state(s, now)[0] == "free")`,
why:`Every rule sits in one place: expiry in <code>_state</code>, all-or-nothing in <code>hold</code>, "only the holder can pay" in <code>pay</code>. Ana paying one minute too late is refused, and the seat is immediately available to Bo.`,
w:["Mark seats booked as soon as they're selected.","free → held (expires) → booked; check everything before changing anything.",["_state: held and now >= exp → free","hold: all seats must be 'free'","pay: all seats ('held', user)","set them to ('booked', user, 0)"],"Holding the free seats of a partly taken group, leaving the user with seats they didn't ask for."]});

P({id:"xc23",tp:"lld",c:"lld.ratelimiter",t:"Fix the per-user token bucket",d:"E",pr:1,kind:"bug",
p:`Each user has a bucket <code>(tokens, last_time)</code> that starts full. On every call, <code>allow(user, now)</code> refills <code>(now − last) × rate</code> tokens, <b>never above capacity</b>, and records <code>now</code> as the last update, whether or not the request is allowed. A request needs at least one whole token: it returns <code>(True, 0)</code> and spends it, or <code>(False, retry_after)</code> with the seconds until one token exists, rounded to 2 decimals. The code has <b>three bugs</b>. Find and fix them.`,
sig:"RateLimiter(capacity, rate)",
st:R`class RateLimiter:
    def __init__(self, capacity, rate):
        self.capacity, self.rate = capacity, rate
        self.buckets = {}          # user -> (tokens, last_time)

    def allow(self, user, now):
        tokens, last = self.buckets.get(user, (self.capacity, now))
        tokens = tokens + (now - last) * self.rate
        if tokens > 1:
            self.buckets[user] = (tokens - 1, now)
            return True, 0
        self.buckets[user] = (tokens, last)
        return False, round((1 - tokens) / self.rate, 2)`,
T:[["(lambda L: [L.allow('a', 0) for _ in range(4)])(RateLimiter(3, 1))","[(True, 0), (True, 0), (True, 0), (False, 1.0)]"],["(lambda L: [L.allow('a', t)[0] for t in (0, 0, 0, 2.5, 2.5, 2.5)])(RateLimiter(3, 1))","[True, True, True, True, True, False]"],["(lambda L: [L.allow('a', t)[0] for t in (0, 100, 100, 100, 100)])(RateLimiter(3, 1))","[True, True, True, True, False]"],["(lambda L: ([L.allow('a', 0) for _ in range(3)], L.allow('b', 0))[1])(RateLimiter(3, 1))","(True, 0)"],["(lambda L: (L.allow('a', 0), L.allow('a', 1), L.allow('a', 1.5)))(RateLimiter(1, 0.5))","((True, 0), (False, 1.0), (False, 0.5))"]],
h:["A bucket can't hold more than its capacity, however long it sat idle.","Exactly one token is enough for a request.","A refused request has already been refilled up to now; record that time."],
hz:["Token bucket: refill lazily from the time since the last update, cap at capacity, spend one token per allowed request. The stored (tokens, time) pair must always describe the same moment, or the next refill counts the same seconds twice.","The refill has no cap, so a long-idle user gets an unlimited burst. The comparison refuses a request when exactly one token is available. And a refused request stores the refilled tokens with the old time, so the next call adds that refill again.","Use <code>min(self.capacity, tokens + (now - last) * self.rate)</code>; use <code>tokens &gt;= 1</code>; store <code>(tokens, now)</code> on refusal."],
sol:R`class RateLimiter:
    def __init__(self, capacity, rate):
        self.capacity, self.rate = capacity, rate
        self.buckets = {}          # user -> (tokens, last_time)

    def allow(self, user, now):
        tokens, last = self.buckets.get(user, (self.capacity, now))
        tokens = min(self.capacity, tokens + (now - last) * self.rate)
        if tokens >= 1:
            self.buckets[user] = (tokens - 1, now)
            return True, 0
        self.buckets[user] = (tokens, now)
        return False, round((1 - tokens) / self.rate, 2)`,
why:`Capacity limits the burst, the rate limits the average, and the retry-after value tells clients exactly when one token will be available, so a client that waits that long succeeds.`,
w:["Count requests per minute and reset on the minute.","Lazy refill, capped; one token per request; keep tokens and time in sync.",["tokens = min(capacity, tokens + elapsed × rate)","allowed if tokens >= 1","on refusal store (tokens, now)","retry_after = (1 − tokens) / rate"],"Storing the old time on refusal: the next call counts the same elapsed seconds again and lets extra requests through."]});

P({id:"xc24",tp:"lld",c:"lld.logger",t:"Logger, handlers and lazy formatting (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A <code>Logger</code> drops records below its own level <b>before</b> building the message (so <code>log.info("%d items", n)</code> costs almost nothing when INFO is off), then passes a record dict to every handler. Each <code>ListHandler</code> has its own level and a format string with <code>{name}</code>, <code>{level}</code> and <code>{msg}</code> fields, and collects formatted lines. Fill the four blanks.`,
sig:"Logger(name, level='WARNING'), ListHandler(level='DEBUG', fmt=...)",
st:R`LEVELS = {"DEBUG": 10, "INFO": 20, "WARNING": 30, "ERROR": 40}

class ListHandler:
    def __init__(self, level="DEBUG", fmt="[{level}] {name}: {msg}"):
        self.level, self.fmt, self.lines = level, fmt, []

    def handle(self, record):
        if LEVELS[record["level"]] >= LEVELS[self.___]:
            self.lines.append(self.fmt.format(**___))

class Logger:
    def __init__(self, name, level="WARNING"):
        self.name, self.level, self.handlers = name, level, []

    def add(self, handler):
        self.handlers.append(handler)
        return self

    def log(self, level, msg, *args):
        if LEVELS[level] < LEVELS[self.level]:
            return
        record = {"name": self.name, "level": level, "msg": msg % args if args else msg}
        for h in self.___:
            h.___(record)

    def info(self, msg, *args):
        self.log("INFO", msg, *args)

    def error(self, msg, *args):
        self.log("ERROR", msg, *args)`,
setup:R`def two():
    console, alerts = ListHandler(), ListHandler("ERROR")
    log = Logger("app", "INFO").add(console).add(alerts)
    log.info("started")
    log.error("fail %d", 3)
    return console.lines, alerts.lines`,
T:[["(lambda h, log: (log.add(h), log.info('hi'), log.error('boom'), h.lines)[3])(ListHandler(), Logger('app'))","['[ERROR] app: boom']"],["two()","(['[INFO] app: started', '[ERROR] app: fail 3'], ['[ERROR] app: fail 3'])"],["(lambda h: (Logger('db', 'DEBUG').add(h).info('%s rows', 5), h.lines)[1])(ListHandler(fmt='{level}|{name}|{msg}'))","['INFO|db|5 rows']"],["(lambda h: (Logger('a').add(h).info('%d items', 'oops'), h.lines)[1])(ListHandler())","[]"]],
h:["Compare with the handler's own level.","The format string's fields come from the record dict.","Send the record to every handler the logger has."],
hz:["Logging filters twice: the logger's level decides whether a record exists at all, and each handler's level decides whether that handler wants it. Formatting the message only after the logger's check keeps filtered calls cheap. <code>str.format(**d)</code> fills named fields from a dict.","<code>handle</code> compares the record's level with the handler's own <code>level</code> and formats with the record's fields. <code>log</code> loops over the logger's list of handlers and calls each one's <code>handle</code> method.","Blanks in order: <code>level</code>, <code>record</code>, <code>handlers</code>, <code>handle</code>."],
sol:R`LEVELS = {"DEBUG": 10, "INFO": 20, "WARNING": 30, "ERROR": 40}

class ListHandler:
    def __init__(self, level="DEBUG", fmt="[{level}] {name}: {msg}"):
        self.level, self.fmt, self.lines = level, fmt, []

    def handle(self, record):
        if LEVELS[record["level"]] >= LEVELS[self.level]:
            self.lines.append(self.fmt.format(**record))

class Logger:
    def __init__(self, name, level="WARNING"):
        self.name, self.level, self.handlers = name, level, []

    def add(self, handler):
        self.handlers.append(handler)
        return self

    def log(self, level, msg, *args):
        if LEVELS[level] < LEVELS[self.level]:
            return
        record = {"name": self.name, "level": level, "msg": msg % args if args else msg}
        for h in self.handlers:
            h.handle(record)

    def info(self, msg, *args):
        self.log("INFO", msg, *args)

    def error(self, msg, *args):
        self.log("ERROR", msg, *args)`,
why:`The last test shows lazy formatting: <code>"%d" % "oops"</code> would raise, but the record is dropped by the level check first, so the message is never built. The second test shows one logger feeding two handlers with different levels.`,
w:["print() everywhere, edited by hand to turn it off.","Logger filters and builds records; handlers filter again and format.",["handler: record level >= handler level","format with fmt.format(**record)","logger: for each handler","call handle(record)"],"Formatting the message before the level check, which wastes time and can raise on calls that would have been dropped."]});

P({id:"xc25",tp:"lld",c:"lld.atm",t:"Fix the ATM session",d:"E",pr:1,kind:"bug",
p:`The ATM goes <code>"idle"</code> → <code>"card"</code> → <code>"authed"</code>. Three wrong PINs in a row keep the card (<code>"retained"</code>) and return the machine to idle. <code>withdraw(amount)</code> works only when authenticated; it refuses amounts above the balance, plans the notes from the cassettes (largest first, never more notes than the machine holds), and <b>debits the account only if the notes can be paid</b>, then removes them from the cassettes and returns the plan. The code has <b>three bugs</b>. Find and fix them.`,
sig:"ATM(notes, bank)",
st:R`class ATM:
    def __init__(self, notes, bank):
        self.notes, self.bank = dict(notes), bank      # bank: card -> balance
        self.state, self.card, self.tries = "idle", None, 0

    def insert(self, card):
        if self.state != "idle":
            return "busy"
        self.state, self.card, self.tries = "card", card, 0
        return "enter pin"

    def pin(self, ok):
        if self.state != "card":
            return "no card"
        if ok:
            self.state = "authed"
            return "ok"
        self.tries += 1
        if self.tries > 3:
            self.state, self.card = "idle", None
            return "retained"
        return "wrong"

    def _plan(self, amount):
        out = {}
        for note in sorted(self.notes, reverse=True):
            k = amount // note
            if k:
                out[note] = k
                amount -= k * note
        return out if amount == 0 else None

    def withdraw(self, amount):
        if self.state != "authed":
            return "no session"
        if amount > self.bank[self.card]:
            return "insufficient"
        self.bank[self.card] -= amount
        plan = self._plan(amount)
        if plan is None:
            return "cannot dispense"
        for note, k in plan.items():
            self.notes[note] -= k
        return plan`,
setup:R`def session(notes, balance=1000):
    a = ATM(notes, {"c": balance})
    a.insert("c")
    a.pin(True)
    return a`,
T:[["(lambda a: (a.withdraw(270), a.bank['c'], a.notes))(session({100: 5, 50: 2, 20: 5}))","({100: 2, 50: 1, 20: 1}, 730, {100: 3, 50: 1, 20: 4})"],["session({100: 1, 20: 10}).withdraw(300)","{100: 1, 20: 10}"],["(lambda a: (a.withdraw(30), a.bank['c']))(session({50: 1}))","('cannot dispense', 1000)"],["(lambda a: (a.insert('c'), [a.pin(False) for _ in range(3)], a.state))(ATM({100: 1}, {'c': 500}))[1:]","(['wrong', 'wrong', 'retained'], 'idle')"],["(lambda a: (a.insert('c'), a.withdraw(100)))(ATM({100: 1}, {'c': 500}))[1]","'no session'"],["session({100: 9}, 200).withdraw(300)","'insufficient'"]],
h:["Count the wrong PINs: the third one should keep the card.","A cassette can't pay out notes it doesn't have.","What happens to the account if the notes can't be paid?"],
hz:["An ATM session is a state machine with a PIN try limit. Dispensing must respect limited cassettes. Debit and dispense must stay consistent: check that the cash can be paid <i>before</i> taking money from the account.","<code>tries &gt; 3</code> allows a fourth guess. <code>_plan</code> takes <code>amount // note</code> notes even when the cassette holds fewer. And <code>withdraw</code> debits the account before knowing whether the notes can be paid, so a \"cannot dispense\" loses the customer's money.","Use <code>if self.tries == 3</code> (or <code>&gt;= 3</code>); use <code>k = min(self.notes[note], amount // note)</code>; move <code>self.bank[self.card] -= amount</code> to after the <code>plan is None</code> check."],
sol:R`class ATM:
    def __init__(self, notes, bank):
        self.notes, self.bank = dict(notes), bank      # bank: card -> balance
        self.state, self.card, self.tries = "idle", None, 0

    def insert(self, card):
        if self.state != "idle":
            return "busy"
        self.state, self.card, self.tries = "card", card, 0
        return "enter pin"

    def pin(self, ok):
        if self.state != "card":
            return "no card"
        if ok:
            self.state = "authed"
            return "ok"
        self.tries += 1
        if self.tries >= 3:
            self.state, self.card = "idle", None
            return "retained"
        return "wrong"

    def _plan(self, amount):
        out = {}
        for note in sorted(self.notes, reverse=True):
            k = min(self.notes[note], amount // note)
            if k:
                out[note] = k
                amount -= k * note
        return out if amount == 0 else None

    def withdraw(self, amount):
        if self.state != "authed":
            return "no session"
        if amount > self.bank[self.card]:
            return "insufficient"
        plan = self._plan(amount)
        if plan is None:
            return "cannot dispense"
        self.bank[self.card] -= amount
        for note, k in plan.items():
            self.notes[note] -= k
        return plan`,
why:`With the fixes, every way a withdrawal can fail (no session, no funds, no notes) leaves both the account and the cassettes unchanged. Only a fully planned withdrawal moves money. Greedy planning can still miss some amounts; the exact (dynamic-programming) version is in the ladder.`,
w:["Debit first and hope the cash comes out.","State checks first; plan the notes within stock; debit only when the plan exists.",["retain the card on the third wrong PIN","k = min(stock, amount // note)","plan before debiting","debit, then remove the notes"],"Debiting before planning: when the plan fails, the money is gone but no cash comes out."]});

P({id:"xc26",tp:"lld",c:"lld.notify",t:"Channels, preferences and duplicates (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Every channel class has a <code>name</code> and a <code>send(user, text)</code> method (here they record what they sent). The <code>Notifier</code> looks channels up by name, sends to each channel in the user's preferences (default <code>["email"]</code>), holds back everything except email during quiet hours (the window can cross midnight, e.g. 22 to 7), and skips an event id it has already handled. <code>notify</code> returns the channels used. Fill the four blanks.`,
sig:"Notifier(channels, prefs, quiet=(22, 7))",
st:R`class Channel:
    name = "base"

    def __init__(self):
        self.sent = []

    def send(self, user, text):
        self.sent.append((user, text))

class Email(Channel):
    name = "email"

class SMS(Channel):
    name = "sms"

class Push(Channel):
    name = "push"

class Notifier:
    def __init__(self, channels, prefs, quiet=(22, 7)):
        self.channels = {c.___: c for c in channels}
        self.prefs, self.quiet = prefs, quiet
        self.seen = set()

    def _quiet(self, hour):
        start, end = self.quiet
        return hour >= start ___ hour < end

    def notify(self, event_id, user, text, hour):
        if event_id in self.seen:
            return []
        self.seen.___(event_id)
        used = []
        for name in self.prefs.get(user, ["email"]):
            if name != "email" and self._quiet(hour):
                continue
            self.channels[name].___(user, text)
            used.append(name)
        return used`,
setup:R`def make():
    chans = [Email(), SMS(), Push()]
    return chans, Notifier(chans, {"ana": ["email", "sms"], "bo": ["push"]})`,
T:[["make()[1].notify('e1', 'ana', 'hi', 12)","['email', 'sms']"],["(lambda c, n: (n.notify('e1', 'ana', 'hi', 12), n.notify('e1', 'ana', 'hi', 12), c[0].sent, c[1].sent)[1:])(*make())","([], [('ana', 'hi')], [('ana', 'hi')])"],["(lambda c, n: [n.notify('e2', 'ana', 'late', 23), n.notify('e3', 'bo', 'x', 3), n.notify('e4', 'bo', 'y', 7)])(*make())","[['email'], [], ['push']]"],["(lambda c, n: (n.notify('e5', 'cy', 'hey', 12), c[0].sent))(*make())","(['email'], [('cy', 'hey')])"]],
h:["Each channel object knows its own name.","Quiet hours that cross midnight: late evening <i>or</i> early morning.","Remember the event id, then call the channel's sending method."],
hz:["Channels behind one interface: the notifier only knows <code>name</code> and <code>send</code>. Idempotency: remember handled event ids and skip repeats. A time window that crosses midnight is the union of two ranges: hour ≥ start or hour &lt; end.","The channel dict is keyed by each channel's <code>name</code>. <code>_quiet</code> joins the two comparisons with <code>or</code>. <code>notify</code> adds the event id to <code>seen</code> before sending, then calls each chosen channel's <code>send</code>.","Blanks in order: <code>name</code>, <code>or</code>, <code>add</code>, <code>send</code>."],
sol:R`class Channel:
    name = "base"

    def __init__(self):
        self.sent = []

    def send(self, user, text):
        self.sent.append((user, text))

class Email(Channel):
    name = "email"

class SMS(Channel):
    name = "sms"

class Push(Channel):
    name = "push"

class Notifier:
    def __init__(self, channels, prefs, quiet=(22, 7)):
        self.channels = {c.name: c for c in channels}
        self.prefs, self.quiet = prefs, quiet
        self.seen = set()

    def _quiet(self, hour):
        start, end = self.quiet
        return hour >= start or hour < end

    def notify(self, event_id, user, text, hour):
        if event_id in self.seen:
            return []
        self.seen.add(event_id)
        used = []
        for name in self.prefs.get(user, ["email"]):
            if name != "email" and self._quiet(hour):
                continue
            self.channels[name].send(user, text)
            used.append(name)
        return used`,
why:`Adding WhatsApp is now one new subclass with <code>name = "whatsapp"</code>; the notifier doesn't change. The retried event e1 sends nothing the second time, and Bo's 3 a.m. push waits (a real service would queue it until 7).`,
w:["An if/elif per channel in every place that notifies.","One Channel interface; preferences, quiet hours and idempotency in the notifier.",["channels keyed by c.name","quiet: hour >= start or hour < end","seen.add(event_id) before sending","channel.send(user, text)"],"Using and instead of or for a window that crosses midnight: no hour is ever both ≥ 22 and < 7, so quiet hours never apply."]});

// lld.movie
PX("ld24",{hz:[
"A hold is (user, expiry). A seat is free for a user if it isn't booked and either has no hold, is held by that same user, or its hold has expired. Holding a group is all or nothing: check every seat first.",
"Write a <code>_free(seat, user, now)</code> helper. hold checks all seats with it, then records <code>(user, now + minutes)</code> for each. confirm turns this user's unexpired holds into bookings. available lists seats free for nobody in particular.",
"State: <code>booked</code> dict and <code>holds</code> dict. <code>_free</code>: not booked and (<code>h is None or h[0] == user or now &gt;= h[1]</code>). confirm: <code>mine = [s for s, (u, exp) in holds.items() if u == user and now &lt; exp]</code>; book them, delete the holds, return sorted."]});
PX("zl19",{hz:[
"Scan every possible block: for each row and each starting column, the block is free if that slice of the row string equals <code>\".\" * k</code>. Choose the minimum by a tuple (distance, row, column).",
"Work out the centre row and column as floats. For each free block, its middle is <code>first_col + (k - 1) / 2</code>; its score is the row distance plus the column distance from the centre. Keep the smallest (score, r, c).",
"<code>cr, cc = (rows - 1) / 2, (cols - 1) / 2</code>; loop <code>c in range(cols - k + 1)</code>; if <code>line[c:c + k] == \".\" * k</code>: <code>score = (abs(r - cr) + abs(c + (k - 1) / 2 - cc), r, c)</code>. Return <code>(best[1], best[2])</code> or None."]});
PX("lo13",{hz:[
"Row letters come from <code>chr(ord(\"A\") + r)</code> and seat numbers start at 1, so a label is a letter plus <code>str(c + 1)</code>. A set makes \"is it booked?\" fast.",
"Put the booked labels in a set. For each row build a string, character by character: \"X\" if that seat's label is in the set, otherwise \".\".",
"<code>taken = set(booked)</code>; return <code>[\"\".join(\"X\" if chr(ord(\"A\") + r) + str(c + 1) in taken else \".\" for c in range(cols)) for r in range(rows)]</code>."]});
PX("blld-movie-1",{hz:[
"Row letters compare alphabetically, so <code>row &lt;= \"C\"</code> means rows A–C. Integer cents and <code>//</code> round down. Apply discounts in the stated order: matinee first, then child.",
"Choose the base price from the row band, take 20% off for shows before 17:00, then halve it for children under 12.",
"<code>base = 800 if row &lt;= \"C\" else (1200 if row &lt;= \"H\" else 1000)</code>; if <code>hour &lt; 17</code>: <code>base = base * 80 // 100</code>; if <code>age &lt; 12</code>: <code>base //= 2</code>. Return base."]});
PX("blld-movie-2",{hz:[
"\"Every 4th ticket free, cheapest in each group\" means: sort prices from high to low, and the tickets at positions 3, 7, 11, … are free. Slicing with a step, <code>prices[3::4]</code>, picks exactly those.",
"Price every ticket with part 1, sort the prices descending and sum them. With the promotion, subtract the sum of every 4th price.",
"<code>prices = sorted((price(*t) for t in tickets), reverse=True)</code>; <code>total = sum(prices)</code>; if <code>promo == \"4for3\"</code>: <code>total -= sum(prices[3::4])</code>."]});
PX("blld-movie-3",{hz:[
"Work in minutes since midnight. Rounding up to the next quarter hour is ceiling division: <code>-(-x // 15) * 15</code>. Films rotate with an index modulo the list length.",
"Start at opening time. Repeatedly take the next film in rotation; stop if it would end after closing; otherwise record it and move the clock to the end time plus cleanup, rounded up to a quarter hour.",
"<code>to_min(\"HH:MM\")</code> helper. Loop: <code>title, length = films[i % len(films)]</code>; break if <code>t + length &gt; end</code>; append <code>\"%02d:%02d %s\" % (t // 60, t % 60, title)</code>; <code>t = -(-(t + length + cleanup) // 15) * 15</code>; <code>i += 1</code>."]});
// lld.ratelimiter
PX("ld25",{hz:[
"Token bucket: tokens refill continuously at <code>rate</code> per second, capped at <code>capacity</code>. Refill lazily: on each call add <code>elapsed × rate</code> since the last call. A request spends one whole token.",
"Start full with no last time. On each call, if there was a previous call, refill (capped), then remember the time. If at least one token is available, spend it and allow.",
"<code>if self.last is not None: self.tokens = min(self.capacity, self.tokens + (now - self.last) * self.rate)</code>; <code>self.last = now</code>; if <code>tokens &gt;= 1</code>: subtract 1, return True; else False."]});
PX("zl20",{hz:[
"A sliding log keeps the timestamps of each user's allowed requests in a deque. Before deciding, drop timestamps that have fallen out of the window from the left. Plans just change the limit and window.",
"Look up the plan's (limit, window). Remove log entries with <code>t - entry &gt;= window</code>. If fewer than limit remain, record t and allow; otherwise refuse (and record nothing).",
"<code>log = self.logs.setdefault(user, deque())</code>; <code>while log and t - log[0] &gt;= window: log.popleft()</code>; <code>if len(log) &lt; limit: log.append(t); return True</code>; return False."]});
PX("lo14",{hz:[
"Fixed windows: integer division <code>t // w</code> gives the window number. Count requests per window in a dict.",
"For each request, increase its window's count and allow it if the count is still within the limit.",
"<code>k = t // w</code>; <code>counts[k] = counts.get(k, 0) + 1</code>; <code>out.append(counts[k] &lt;= limit)</code>."]});
PX("lo43",{hz:[
"One token bucket per (user, endpoint), stored as (tokens, last time) and created full on first use. Rules come from the endpoint, with \"*\" as the default. Retry-after is how long the missing tokens take to refill.",
"Look up (capacity, rate). Refuse immediately with None if the cost can never fit. Otherwise refill since the last update (capped), and either spend the cost and allow, or store the refilled level and return the wait time.",
"<code>cap, rate = self.rules.get(endpoint, self.rules[\"*\"])</code>; <code>tokens, last = self.b.get(key, (cap, now))</code>; refill with <code>min</code>; success → store <code>(tokens - cost, now)</code>, <code>(True, 0)</code>; else store <code>(tokens, now)</code>, return <code>(False, round((cost - tokens) / rate, 2))</code>."]});
PX("blld-ratelimiter-1",{hz:[
"The sliding window counter keeps a count per fixed window and estimates the last full window as: previous window's count × the fraction of it still inside the sliding window, plus the current window's count.",
"For each request, find the current window, the overlap fraction <code>1 - (t % window) / window</code> and the estimate. Allow if the estimate is below the limit, and only then count the request.",
"<code>cur = t // window</code>; <code>est = counts.get(cur - 1, 0) * overlap + counts.get(cur, 0)</code>; <code>ok = est &lt; limit</code>; if ok, increment <code>counts[cur]</code>; append ok."]});
PX("blld-ratelimiter-2",{hz:[
"A leaky bucket is a queue whose level drains at a constant rate. Like the token bucket, drain lazily from the time since the last request, never below zero.",
"For each arrival, drain <code>(t - last) × rate</code> from the level, then accept the request if one more fits under capacity (raising the level), otherwise drop it.",
"<code>level, last = 0.0, None</code>; if last is not None: <code>level = max(0.0, level - (t - last) * rate)</code>; <code>last = t</code>; if <code>level + 1 &lt;= capacity</code>: <code>level += 1</code>, True; else False."]});
PX("blld-ratelimiter-3",{hz:[
"Quotas reset per local day, so the counter key is (user, local day). Local hour = UTC hour + offset; the day is local hour // 24 (floor division also handles negative offsets).",
"For each event, compute the user's local day, increase that (user, day) counter, and allow while the count is within the limit.",
"<code>key = (user, (hour + offsets[user]) // 24)</code>; <code>used[key] = used.get(key, 0) + 1</code>; <code>out.append(used[key] &lt;= limit)</code>."]});
// lld.logger
PX("ld26",{hz:[
"Map level names to numbers so they compare (DEBUG 10 … ERROR 40). Handlers are any objects with an <code>emit(line)</code> method (duck typing). Shortcut methods just call <code>log</code> with a fixed level.",
"log checks the message's level against the logger's level, builds one formatted line and passes it to every handler. info and error delegate to log; set_level replaces the level.",
"<code>if self.LEVELS[level] &gt;= self.LEVELS[self.level]: line = f\"[{level}] {self.name}: {msg}\"</code>; then <code>for h in self.handlers: h.emit(line)</code>."]});
PX("zl21",{hz:[
"Size-based rotation: before writing a line that would push the current file past the limit, shift the backups (app.log.1 → app.log.2, …, dropping the oldest), move app.log to app.log.1 and start an empty app.log. Shift from the oldest end so nothing is overwritten.",
"Track the current file's size in bytes (line length + 1). On write, rotate first if the file isn't empty and the new line wouldn't fit, then append. files returns the non-empty entries.",
"<code>_rotate</code>: <code>for i in range(backups - 1, 0, -1)</code> move <code>app.log.{i}</code> to <code>app.log.{i + 1}</code>; if backups: <code>f[\"app.log.1\"] = f[\"app.log\"]</code>; reset app.log and size. write: <code>if self.size and self.size + n &gt; self.max: self._rotate()</code>."]});
PX("lo15",{hz:[
"Give the levels numbers so they compare. The level name sits between the first \"[\" and the first \"]\" of the line.",
"For each line, extract its level with slicing up to <code>line.index(\"]\")</code> and keep the line if its rank is at least the requested level's.",
"<code>RANK = {\"DEBUG\": 10, \"INFO\": 20, \"WARNING\": 30, \"ERROR\": 40}</code>; <code>return [l for l in lines if RANK[l[1:l.index(\"]\")]] &gt;= RANK[level]]</code>."]});
PX("lo44",{hz:[
"This mirrors Python's logging: loggers form a tree by dotted name, a logger with level None inherits its parent's effective level, and records propagate up through the handlers until a logger with propagate False. The level is checked once, at the logger where the call happens.",
"<code>get</code> creates a logger and, recursively, its parent (\"a.b.c\" → \"a.b\" → \"a\" → \"\"). <code>effective</code> walks up until a level is found. <code>log</code> returns 0 if below the effective level, otherwise walks up appending the line to every handler and counting, stopping after a non-propagating logger.",
"Logging stores loggers in a dict with the root under \"\". Parent name: <code>name.rsplit(\".\", 1)[0] if \".\" in name else \"\"</code>. In log: <code>lg = self</code>; loop while lg: append to its handlers; <code>if not lg.propagate: break</code>; <code>lg = lg.parent</code>."]});
PX("blld-logger-1",{hz:[
"<code>str.format_map(mapping)</code> looks fields up in the mapping, and a dict subclass with <code>__missing__</code> decides what a missing key returns.",
"Define a dict subclass whose <code>__missing__</code> returns \"-\", wrap the record in it, and format the pattern with format_map.",
"<code>class Default(dict): def __missing__(self, key): return \"-\"</code>; <code>return pattern.format_map(Default(record))</code>."]});
PX("blld-logger-2",{hz:[
"<code>shlex.split</code> splits like a shell: spaces separate parts, but double-quoted text stays together with the quotes removed. Each part is then key=value.",
"Split the line with shlex, split each part at the first \"=\", and convert values made only of digits to int.",
"<code>for part in shlex.split(line): k, v = part.split(\"=\", 1); out[k] = int(v) if v.isdigit() else v</code>."]});
PX("blld-logger-3",{hz:[
"Reuse <code>parse</code> from part 2. <code>**where</code> collects keyword filters into a dict; a record matches if every filter equals the record's field. <code>dict.get</code> returns None for a missing field.",
"query parses all lines and keeps records where all <code>r.get(k) == v</code>. count_by parses each line and counts the value of the field (None when absent).",
"query: <code>[r for r in recs if all(r.get(k) == v for k, v in where.items())]</code>. count_by: <code>v = parse(l).get(field)</code>; <code>out[v] = out.get(v, 0) + 1</code>."]});
// lld.atm
PX("ld27",{hz:[
"Greedy fails with limited notes, so use dynamic programming over amounts: for each note type, extend every reachable total by 0..count of that note, keeping the combination with the fewest notes for each total.",
"Keep <code>best</code>: total → combination dict, starting with {0: {}}. For each note (any order works), build a new table by trying k = 0..count of it on top of each existing total, stopping when the total passes the amount, and keeping the fewer-notes combination for each total.",
"<code>for note in sorted(notes, reverse=True)</code>: <code>new = {}</code>; for made, combo, for k in range(count + 1): <code>total = made + k * note</code>; break if over; <code>c = dict(combo)</code> plus <code>c[note] = k</code> if k; keep if new or fewer notes. <code>best = new</code>. Return <code>best.get(amount)</code>."]});
PX("zl22",{hz:[
"A small state machine: the current card, whether it's authenticated, and the count of wrong tries. Retained cards go into a set so they are refused for good.",
"insert refuses retained cards and resets the session. pin authenticates on the right PIN; a wrong one increments tries, and the third retains the card and ejects. withdraw needs authentication, then checks the balance. eject resets.",
"In pin: <code>self.tries += 1</code>; <code>if self.tries &gt;= 3: self.retained.add(self.card); self.eject(); return \"retained\"</code>. In withdraw: <code>if not self.authed: return \"no session\"</code>; insufficient check; subtract and return the new balance."]});
PX("lo16",{hz:[
"Walk through the entries counting wrong ones; return as soon as the outcome is decided (a correct PIN or the try limit).",
"For each entry: correct → \"ok\". Otherwise count it, and if the count has reached max_tries → \"retained\". If the entries run out first, the machine is still waiting.",
"<code>wrong = 0</code>; for e: <code>if e == correct: return \"ok\"</code>; <code>wrong += 1</code>; <code>if wrong &gt;= max_tries: return \"retained\"</code>. After the loop <code>return \"waiting\"</code>."]});
PX("lo45",{hz:[
"Dynamic programming over totals with a deterministic tie-break: for each reachable total keep (number of notes, counts per note from largest to smallest). Fewer notes wins; on a tie, more of the larger notes wins, which you can express by comparing the negated counts.",
"Process notes from largest to smallest. For each existing (total, (n, counts)), try k = 0..stock of this note, append k to the counts tuple, and keep the better candidate for each new total. At the end, read the counts for the amount.",
"<code>best = {0: (0, ())}</code>; candidate <code>(n + k, use + (k,))</code>; better if <code>(cand[0], [-x for x in cand[1]]) &lt; (old[0], [-x for x in old[1]])</code>. Return <code>{d: k for d, k in zip(notes, best[amount][1]) if k}</code> or None."]});
PX("blld-atm-1",{hz:[
"Validation in a fixed order, returning the first failure. <code>amount % 10</code> is non-zero when the amount isn't a multiple of 10.",
"Check the amount is positive and a multiple of 10, then that the balance covers it, then that today's total plus this amount stays within the daily limit.",
"<code>if amount &lt;= 0 or amount % 10: return \"bad amount\"</code>; <code>if amount &gt; balance: return \"insufficient funds\"</code>; <code>if used_today + amount &gt; daily_limit: return \"daily limit\"</code>; <code>return \"ok\"</code>."]});
PX("blld-atm-2",{hz:[
"Keep a running balance and a dict day → amount withdrawn successfully that day (so the limit resets each day). Reuse <code>check</code> from part 1 for withdrawals.",
"Deposits always add to the balance. Withdrawals ask check() with that day's used amount; only an \"ok\" changes the balance and the day's total. Record every transaction with its result.",
"<code>result = check(balance, amount, used.get(day, 0), daily_limit)</code>; if \"ok\": <code>balance -= amount</code>, <code>used[day] = used.get(day, 0) + amount</code>. Append <code>(day, kind, amount, result)</code>; return <code>balance, lines</code>."]});
PX("blld-atm-3",{hz:[
"Expected count per note = starting count − everything the machine says it paid out. The difference that matters is counted − expected; notes may appear in only one of the dicts.",
"Subtract every dispensed dict from a copy of the start counts. Then, for every note in either expected or counted, compute the difference and keep the non-zero ones, sorted by note value descending.",
"<code>expected[note] = expected.get(note, 0) - n</code> for each dispensed entry; <code>for note in set(expected) | set(counted)</code>: <code>diff = counted.get(note, 0) - expected.get(note, 0)</code>. Return <code>dict(sorted(out.items(), reverse=True))</code>."]});
// lld.notify
PX("ld28",{hz:[
"Two filters before sending: the user must accept the channel, and must be under the per-user cap. <code>template.format(**data)</code> fills <code>{name}</code> fields from a dict.",
"Go through the events in order. Skip those whose channel the user doesn't accept, and those for users who already got max_per_user messages. Otherwise render, record and count.",
"<code>if channel not in users.get(user, set()): continue</code>; <code>if count.get(user, 0) &gt;= max_per_user: continue</code>; append <code>(user, channel, template.format(**data))</code>; increment the count."]});
PX("zl23",{hz:[
"Rendering is separate from sending: fill the template first (<code>str.format</code> raises KeyError for a missing field), then apply each channel's rules. Truncation to a limit L keeps <code>L − 3</code> characters and adds \"...\".",
"For email, find the first \".\" and split the text into a subject (up to and including it, or everything) and the full body. For sms and push, return the text if it fits the limit, otherwise the cut text.",
"<code>LIMITS = {\"sms\": 160, \"push\": 60}</code>; <code>text = template.format(**data)</code>; email: <code>i = text.find(\".\")</code>, subject <code>text[:i + 1] if i &gt;= 0 else text</code>. Otherwise <code>text if len(text) &lt;= limit else text[:limit - 3] + \"...\"</code>."]});
PX("lo17",{hz:[
"<code>re.sub</code> can take a function as the replacement: it receives each match and returns the text to put in its place. <code>\\{\\{(\\w+)\\}\\}</code> captures the name between double braces.",
"Match every {{name}} placeholder, look the captured name up in data, and replace it with the string value, or an empty string if it's missing.",
"<code>return re.sub(r\"\\{\\{(\\w+)\\}\\}\", lambda m: str(data.get(m.group(1), \"\")), template)</code>."]});
PX("lo46",{hz:[
"Several rules applied in order per event: duplicate suppression with a set of (user, kind, text), a per-user cap counted delivery by delivery, and quiet hours that delay push and SMS (never email). A stable sort by hour keeps the original order for equal hours.",
"Skip seen events. For each of the user's channels for that kind (default email): stop once the user hits the cap, count the delivery, and if it's quiet hours and the channel is push or sms, move the hour to the end of the quiet window (today if before end, otherwise tomorrow: end + 24).",
"<code>quiet = hour &gt;= s or hour &lt; e</code>; <code>when = e if hour &lt; e else e + 24</code> for delayed channels. Append <code>(when, user, ch, text)</code>; return <code>sorted(out, key=lambda d: d[0])</code>."]});
PX("blld-notify-1",{hz:[
"Retry then fall back: an outer loop over channels in order, an inner loop over attempts. Missing results count as failures, so check the index against the list length.",
"Count every attempt. For each channel, try up to <code>tries</code> times; if result i exists and is \"ok\", return the channel and the attempt count. If every channel fails, return None with the total attempts.",
"<code>for ch in channels</code>: <code>results = outcomes.get(ch, [])</code>; <code>for i in range(tries)</code>: <code>attempts += 1</code>; <code>if i &lt; len(results) and results[i] == \"ok\": return (ch, attempts)</code>. End: <code>(None, attempts)</code>."]});
PX("blld-notify-2",{hz:[
"Digests batch low-priority messages per user in a time window that opens with the first low event. Keep an open window per user as (start, texts); a later event outside the window closes it (deliver at start + window) and opens a new one.",
"High events are delivered at once. For a low event: if the user's open window has ended (minute ≥ start + window), flush it; if no window is open, open one at this minute; then add the text. At the end flush every open window and sort by (minute, user).",
"<code>open_ = {}</code>; flush with <code>out.append((start + window, user, texts))</code>. After the loop, flush the rest. Return <code>sorted(out, key=lambda d: (d[0], d[1]))</code>."]});
PX("blld-notify-3",{hz:[
"Local hour = (UTC hour + offset) mod 24. If it's inside [start, end), send now. Otherwise the wait until the next start o'clock is <code>(start − local) mod 24</code>, which works whether it's late evening or early morning.",
"Compute the local hour; if it's within the allowed window, return the UTC hour unchanged; otherwise add the waiting hours.",
"<code>local = (utc_hour + offset) % 24</code>; <code>if start &lt;= local &lt; end: return utc_hour</code>; <code>return utc_hour + (start - local) % 24</code>."]});
}
