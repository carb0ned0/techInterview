// Low-level design, continued: lesson exercises (fill the blanks / fix the bugs). The hints are in content/hints/.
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

// lld.splitwise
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
p:`Every channel class has a <code>name</code> and a <code>send(user, text)</code> method (here they record what they sent). The <code>Notifier</code> looks channels up by name, sends to each channel in the user's preferences (default <code>["email"]</code>), holds back everything except email during quiet hours (the window always crosses midnight here, e.g. 22 to 7), and skips an event id it has already handled. <code>notify</code> returns the channels used. Fill the four blanks.`,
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
}
