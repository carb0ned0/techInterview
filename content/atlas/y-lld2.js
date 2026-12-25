// Low-level design lessons, part 2 (classic design problems and structural patterns), made easier to
// learn: objectives (obj), the idea in plain words with a concrete scenario (lead), the simplest case
// traced step by step (ex0), common mistakes (pit), check-yourself questions (chk), and extra
// interview questions (q).
{
const tr = (head, rows) => `<table class="trace"><tr>${head.map(h => `<th>${h}</th>`).join("")}</tr>${rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join("")}</tr>`).join("")}</table>`;

MORE({id:"lld.vending",
obj:["Model a vending machine as states (idle, has money, dispensing) and events","Return change with the fewest coins from a limited coin stock","Keep money and stock consistent when an action fails halfway"],
lead:`<p>A vending machine is a state machine you can hold. It sits <b>idle</b>; you insert money and it <b>has money</b>; you pick a product and it checks price and stock, <b>dispenses</b>, and returns change; at any point before dispensing you can cancel and get your money back.</p>
<p>The interesting parts are the rules at each step: refuse to dispense if the product is sold out, refuse if you haven't paid enough, and refuse (or ask for exact money) if the machine can't make change from the coins it holds. A good design changes stock and coins only once the whole sale is certain.</p>`,
ex0:[{t:"Change from a limited coin stock",h:`<p>Price 65, paid 100, change 35. The machine holds 25 ×1, 10 ×0, 5 ×4.</p>${tr(["Coin","Take","Still owed"],[["25","1","10"],["10","0 (none left)","10"],["5","2","0 ✓"]])}<p>If it had only one 5 coin, it couldn't make 35 and must refuse the sale before taking any stock.</p>`,code:R`def change(amount, stock):
    """Greedy from the biggest coin; returns coins used or None. stock: coin -> count."""
    used = {}
    for coin in sorted(stock, reverse=True):
        n = min(stock[coin], amount // coin)
        if n:
            used[coin] = n
            amount -= n * coin
    return used if amount == 0 else None

print(change(35, {25: 1, 10: 0, 5: 4}))   # {25: 1, 5: 2}
print(change(35, {25: 1, 10: 0, 5: 1}))   # None: refuse the sale`,run:true}],
pit:["Dispensing first and then discovering you can't give change.","Booleans like has_coin and is_dispensing instead of one state.","Greedy change can fail with odd coin sets even when an answer exists; real machines use standard coins or a small search."],
chk:[{k:"pick",q:"The user cancels after inserting 50. What should happen?",o:["Keep the money","Return 50 and go back to idle","Dispense the cheapest item"],a:1,why:"Before a product is dispensed, cancel refunds everything."},
{k:"pick",q:"Product price 70, paid 100, but the machine can't make 30 in change. What's correct?",o:["Dispense and give no change","Refuse the sale, return 100, and stay consistent","Dispense and owe the change"],a:1,why:"Check that change is possible before committing the sale."}],
q:[{q:"Which design pattern fits the vending machine and why?",a:"The State pattern: each state (Idle, HasMoney, Dispensing, OutOfService) is a class with insert_coin(), select(), cancel(), and each method either acts or refuses and sets the next state. It removes big if/elif blocks on the current state and makes illegal actions obvious."}]});

MORE({id:"lld.locker",
obj:["Assign the smallest free locker that fits a package","Generate and check one-time pickup codes safely","Expire uncollected packages and free their lockers"],
lead:`<p>A package locker station has lockers of a few sizes. When a courier drops off a parcel, the system picks the <b>smallest free locker that fits</b>, stores the parcel, and sends the customer a <b>one-time code</b>. The customer types the code, the locker opens, and it becomes free again.</p>
<p>The design questions are about fairness and safety: don't waste large lockers on small parcels, make codes unguessable and single-use, limit wrong-code attempts, and return parcels that sit uncollected past a deadline so lockers don't stay blocked forever.</p>`,
ex0:[{t:"Drop off, pick up, and a wrong code",h:`${tr(["Action","Result"],[["drop small parcel","locker S1, code 481920"],["drop medium parcel","no medium free → M? none → L1, code 120771"],["pick up with 000000","wrong code (attempt 1 of 3)"],["pick up with 481920","S1 opens, S1 free, code deleted"]])}`,code:R`import secrets

ORDER = ["S", "M", "L"]

class Station:
    def __init__(self, lockers):
        self.free = set(lockers)            # e.g. {"S1", "L1"}
        self.codes = {}                     # code -> locker
    def drop(self, size):
        options = [l for l in self.free if ORDER.index(l[0]) >= ORDER.index(size)]
        if not options:
            return None
        locker = min(options, key=lambda l: (ORDER.index(l[0]), l))
        self.free.remove(locker)
        code = "%06d" % secrets.randbelow(10**6)   # unguessable, not random.random
        self.codes[code] = locker
        return locker, len(code)
    def pick_up(self, code):
        locker = self.codes.pop(code, None)          # single use
        if locker:
            self.free.add(locker)
        return locker

st = Station({"S1", "L1"})
print(st.drop("S"), st.drop("M"), st.drop("S"))
print(st.pick_up("not-a-code"))`,run:true}],
pit:["Sequential or predictable codes (1001, 1002...).","Never expiring parcels, so lockers fill up permanently.","Two couriers being assigned the same free locker at the same moment."],
chk:[{k:"pick",q:"Free lockers: S2, M1, L3. A medium parcel arrives. Which locker?",o:["S2","M1","L3"],a:1,why:"The smallest free locker that fits a medium parcel is M1."},
{k:"pick",q:"Why use <code>secrets</code> instead of <code>random</code> for pickup codes?",o:["It's faster","Its numbers can't be predicted from earlier ones","random can't make 6 digits"],a:1,why:"random is predictable; secrets is meant for security tokens."}],
q:[{q:"How do you stop someone guessing pickup codes?",a:"Use long random codes from a secure generator, tie each code to one locker station (so a guess only works there), allow a few wrong attempts per locker and per station before a cooldown, expire codes with the parcel, and delete a code once used."}]});

MORE({id:"lld.elevator",
obj:["Model elevators, floors, requests and a dispatcher","Serve stops in SCAN order: keep going in one direction, then turn","Choose which elevator answers a hall call by estimated arrival"],
lead:`<p>An elevator controller must decide where to go next. Going to requests in the order they were made sends the car zig-zagging. Real elevators use something like the <b>SCAN</b> (elevator) algorithm: keep moving in the current direction, stopping at every requested floor on the way, and turn around only when there are no more requests ahead.</p>
<p>With several cars, a <b>dispatcher</b> decides who answers a hall call (someone pressing "up" on floor 7): typically the car that can get there soonest, preferring cars already moving toward the floor in the same direction.</p>`,
ex0:[{t:"SCAN order from floor 5 going up",h:`<p>Requests: 2, 8, 6, 1, 9.</p>${tr(["Phase","Floors served"],[["going up from 5","6, 8, 9"],["no more above → turn","-"],["going down","2, 1"]])}`,code:R`def scan_order(current, requests, direction):
    up = sorted(f for f in requests if f >= current)
    down = sorted((f for f in requests if f < current), reverse=True)
    return up + down if direction == "up" else down + up

print(scan_order(5, [2, 8, 6, 1, 9], "up"))    # [6, 8, 9, 2, 1]
print(scan_order(5, [2, 8, 6, 1, 9], "down"))  # [2, 1, 6, 8, 9]`,run:true}],
pit:["Serving requests first-come-first-served (lots of wasted travel).","Putting all the logic in one Elevator class instead of separating cars from the dispatcher.","Forgetting door, weight and emergency states."],
chk:[{k:"out",q:"Car at floor 3 going up; requests 1, 4, 7. In SCAN, what order are they served?",a:"4, 7, 1",why:"Finish going up (4, 7), then turn and go down (1)."},
{k:"pick",q:"A hall call for 'up' at floor 6. Which car is usually best?",o:["The car at floor 9 going up","The car at floor 4 going up","The idle car at floor 0"],a:1,why:"It's below floor 6 and already heading up, so it can stop on the way."}],
q:[{q:"What's the difference between SCAN and LOOK?",a:"SCAN travels all the way to the end of the building before turning; LOOK turns as soon as there are no more requests in the current direction. Real elevators behave like LOOK, which saves needless travel."},
{q:"How would you model the elevator's states?",a:"States such as Idle, MovingUp, MovingDown, DoorsOpening, DoorsOpen, DoorsClosing and OutOfService, with events like call, arrived_at_floor, door_timer and emergency. A transition table makes rules explicit, for example the car can't move unless the doors are closed."}]});

MORE({id:"lld.snake",
obj:["Model a board game with Board, Player, Dice and Game classes","Apply snakes and ladders as a jump map from square to square","Compute the minimum number of rolls with breadth-first search"],
lead:`<p>Snakes and Ladders looks trivial but tests clean modelling. The <b>Board</b> knows its size and a single map of jumps (a ladder 3 → 22 and a snake 27 → 5 are both just "if you land on x, go to y"). <b>Players</b> have positions. <b>Dice</b> produce rolls (make it injectable so tests can fix the rolls). The <b>Game</b> runs turns until someone reaches the last square.</p>
<p>A favourite follow-up is "what's the fewest rolls to win?". Treat squares as nodes and each roll 1–6 as an edge to the square you'd end up on after jumps; breadth-first search finds the shortest path.</p>`,
ex0:[{t:"Turns with fixed dice",h:`<p>Board of 30, ladder 3 → 22, snake 27 → 5. Rolls: 3, 5, 2.</p>${tr(["Roll","From","Lands on","After jumps"],[["3","0","3","22 (ladder)"],["5","22","27","5 (snake)"],["2","5","7","7"]])}`,code:R`JUMPS = {3: 22, 27: 5}
SIZE = 30

def play(rolls):
    pos, path = 0, []
    for r in rolls:
        if pos + r <= SIZE:                 # overshooting the end: stay put
            pos = JUMPS.get(pos + r, pos + r)
        path.append(pos)
        if pos == SIZE:
            break
    return path

print(play([3, 5, 2]))   # [22, 5, 7]`,run:true}],
pit:["Separate code paths for snakes and ladders when one jump map does both.","Calling random inside the game logic, so you can't test it: inject the dice.","Forgetting the rule for overshooting the last square."],
chk:[{k:"val",q:"Jumps {4: 14, 9: 2}. A player on square 1 rolls 3. Where do they end up?",a:"14",why:"1 + 3 = 4, and the ladder takes them to 14."},
{k:"pick",q:"Which algorithm gives the minimum number of rolls to finish?",o:["Depth-first search","Breadth-first search","Greedy: always roll 6"],a:1,why:"Every roll costs one; BFS finds the fewest steps in an unweighted graph."}],
q:[{q:"How do you make the game testable?",a:"Inject the dice (pass an object or a list of rolls), keep the rules (board, jumps, overshoot rule) as data, and make play_turn return what happened (from, roll, to, jumped). Tests can then script exact games and check outcomes without randomness."}]});

MORE({id:"lld.tictactoe",
obj:["Model Board, Player and Game for an n × n grid","Detect a win in O(1) per move with row, column and diagonal counters","Generalise to Connect Four's drop-and-check rules"],
lead:`<p>Checking the whole board after every move works for 3 × 3 but is O(n²). A neat trick: keep a counter for every row, every column and both diagonals. Player X adds +1, player O adds −1. After a move at (r, c), only that row, that column and maybe a diagonal changed; if any of them reaches +n or −n, someone just won.</p>
<p>Connect Four changes two rules: pieces drop to the lowest empty cell in a column, and you need four in a row anywhere. Check only the lines through the piece just dropped, counting outward in each of four directions.</p>`,
ex0:[{t:"O(1) win check with counters",h:`<p>3 × 3. X = +1, O = −1.</p>${tr(["Move","rows","cols","diag","Win?"],[["X (0,0)","[1,0,0]","[1,0,0]","1","no"],["O (1,1)","[1,-1,0]","[1,-1,0]","0","no"],["X (0,1)","[2,-1,0]","[1,0,0]","0","no"],["O (2,2)","[2,-1,-1]","[1,0,-1]","-1","no"],["X (0,2)","[3,-1,-1]","[1,0,0]","-1","row 0 = 3 → X wins"]])}`,code:R`class Game:
    def __init__(self, n=3):
        self.n, self.rows, self.cols = n, [0] * n, [0] * n
        self.diag = self.anti = 0
    def move(self, r, c, player):
        v = 1 if player == "X" else -1
        self.rows[r] += v
        self.cols[c] += v
        if r == c: self.diag += v
        if r + c == self.n - 1: self.anti += v
        target = v * self.n
        return player if target in (self.rows[r], self.cols[c], self.diag, self.anti) else None

g = Game()
moves = [(0, 0, "X"), (1, 1, "O"), (0, 1, "X"), (2, 2, "O"), (0, 2, "X")]
print([g.move(*m) for m in moves])   # [None, None, None, None, 'X']`,run:true}],
pit:["Scanning the full board after every move.","Not rejecting a move on an occupied cell or after the game ended.","Hard-coding 3 everywhere so a 4 × 4 variant needs a rewrite."],
chk:[{k:"pick",q:"Which cells lie on the anti-diagonal of an n × n board?",o:["r == c","r + c == n − 1","r == 0"],a:1,why:"Top-right to bottom-left: row plus column equals n − 1."},
{k:"val",q:"On a 4 × 4 board using ±1 counters, what value means X has filled a row?",a:"4",why:"Four X moves of +1 in the same row."}],
q:[{q:"How does minimax make an unbeatable tic-tac-toe player?",a:"It explores every possible future move: positions where X wins score +1, O wins −1, draws 0. On X's turn pick the move with the maximum score, on O's the minimum, assuming the opponent plays perfectly. Tic-tac-toe is small enough to search fully; alpha-beta pruning and memoising positions make it fast."},
{q:"How would you check a Connect Four win after a drop?",a:"From the new piece, for each of the four directions (horizontal, vertical, two diagonals) count matching pieces stepping forward and backward; if 1 + forward + backward ≥ 4, it's a win. That's O(1) work per move instead of scanning the board."}]});

MORE({id:"lld.splitwise",
obj:["Model users, groups, expenses and splits (equal, exact, percent)","Track balances as one net number per person","Settle debts with few payments by matching biggest creditors and debtors"],
lead:`<p>In an expense-sharing app, every expense says who paid and how it's split. Instead of storing "Ann owes Bob 10, Bob owes Ann 4...", keep one <b>net balance</b> per person: positive means the group owes you, negative means you owe. Each expense adds the full amount to the payer and subtracts each person's share.</p>
<p>To settle up, repeatedly match the person who is owed the most with the person who owes the most and record a payment of the smaller amount. This greedy method settles everyone in at most n − 1 payments (finding the true minimum is NP-hard).</p>`,
ex0:[{t:"Net balances and settling up",h:`<p>Ann paid 90 for dinner split 3 ways; Bob paid 30 for taxi split 3 ways.</p>${tr(["Person","Paid","Share","Net"],[["Ann","90","30 + 10","+50"],["Bob","30","30 + 10","−10"],["Cy","0","30 + 10","−40"]])}<p>Settle: Cy pays Ann 40, Bob pays Ann 10.</p>`,code:R`from collections import defaultdict

def balances(expenses):
    net = defaultdict(int)
    for payer, amount, people in expenses:
        share = amount // len(people)            # equal split, whole units
        net[payer] += amount
        for p in people:
            net[p] -= share
    return dict(net)

def settle(net):
    pays, net = [], dict(net)
    while True:
        creditor = max(net, key=net.get)
        debtor = min(net, key=net.get)
        amt = min(net[creditor], -net[debtor])
        if amt <= 0:
            return pays
        pays.append((debtor, creditor, amt))
        net[creditor] -= amt
        net[debtor] += amt

b = balances([("ann", 90, ["ann", "bob", "cy"]), ("bob", 30, ["ann", "bob", "cy"])])
print(b, settle(b))`,run:true}],
pit:["Floating-point money: use integer cents (or Decimal) and decide who gets leftover cents.","Storing a pairwise debt matrix that has to be kept in sync.","Percent splits that don't add up to 100 being accepted silently."],
chk:[{k:"val",q:"Ann paid 60 split equally among Ann, Bob and Cy. What is Ann's net balance?",a:"40",why:"She paid 60 and her share is 20: 60 − 20 = 40."},
{k:"pick",q:"Why keep one net balance per person?",o:["It's required by law","Settling only depends on how much each person is up or down","It uses floats"],a:1,why:"Who owes whom can be worked out from net balances alone."}],
q:[{q:"How do you split 100 cents three ways fairly?",a:"Give each person 33 and distribute the remaining 1 cent deterministically (for example to the payer, or rotate it), so the shares always add up exactly to the total. Never use floats like 33.333."}]});

MORE({id:"lld.movie",
obj:["Model cinemas, screens, shows, seats and bookings","Hold seats for a few minutes during payment and release them on timeout","Prevent two users booking the same seat"],
lead:`<p>A ticket-booking system's hard part is the seat. Between choosing seats and paying, a user needs them <b>held</b> so nobody else can take them, but a held seat that's never paid for must be <b>released</b> automatically. So a seat for a show moves through states: free → held (with an expiry time) → booked, or held → free on timeout.</p>
<p>The race is two users holding the same seat at the same moment. The hold must be atomic: one conditional update ("set held if it's free or its hold has expired") that only one user can win.</p>`,
ex0:[{t:"Holds that expire",h:`<p>Holds last 5 minutes.</p>${tr(["Time","Event","Seat A1"],[["0","Ann holds A1","held by Ann until 5"],["2","Ben tries A1","refused (held)"],["6","Ben tries A1","Ann's hold expired → held by Ben until 11"],["7","Ann pays","refused: her hold is gone"]])}`,code:R`HOLD = 5
seats = {}                                   # seat -> (user, until) or ("BOOKED", None)

def hold(seat, user, now):
    cur = seats.get(seat)
    if cur is None or (cur[0] != "BOOKED" and cur[1] <= now):
        seats[seat] = (user, now + HOLD)
        return True
    return False

def pay(seat, user, now):
    cur = seats.get(seat)
    if cur and cur[0] == user and cur[1] > now:
        seats[seat] = ("BOOKED", None)
        return True
    return False

print(hold("A1", "ann", 0), hold("A1", "ben", 2), hold("A1", "ben", 6), pay("A1", "ann", 7), pay("A1", "ben", 8))`,run:true}],
pit:["Checking 'is it free?' and then holding in a separate step (a race).","Holds that never expire, so abandoned carts block seats.","Charging the card before confirming the hold is still yours."],
chk:[{k:"pick",q:"Ann's hold on A1 expired at minute 5; she pays at minute 6. What should happen?",o:["Booking succeeds","Payment is refused (or refunded) because the hold is gone","The seat is booked for both"],a:1,why:"Only a valid, unexpired hold can be turned into a booking."},
{k:"pick",q:"What makes a hold safe against two users at once?",o:["Checking availability in the UI","One atomic conditional update in the database","A longer hold time"],a:1,why:"Only one update can win the 'if free' condition."}],
q:[{q:"How would you implement seat holds across many app servers?",a:"Keep the hold in a shared store: a row per (show, seat) updated with <code>UPDATE … SET holder = ?, until = ? WHERE show = ? AND seat = ? AND (holder IS NULL OR until &lt; now)</code>, or Redis <code>SET seat:… user NX PX 300000</code>. Booking checks the holder and expiry in the same atomic step."},
{q:"How do you hold several seats together?",a:"Treat the group as all-or-nothing: in one database transaction, conditionally update every seat and roll back if any update affected zero rows; or in Redis use a Lua script or MULTI with checks. Never leave some seats held after the group failed."}]});

MORE({id:"lld.ratelimiter",
obj:["Implement a token bucket: tokens refill at a steady rate up to a capacity","Compare fixed window, sliding log, sliding window counter and token bucket","Design per-user limits with different plans"],
lead:`<p>A rate limiter answers "may this request go through?". The <b>token bucket</b> is the most common design: each user has a bucket holding up to <code>capacity</code> tokens, refilled at <code>rate</code> tokens per second. Each request takes one token; if the bucket is empty, the request is rejected (HTTP 429).</p>
<p>It allows short bursts (up to the capacity) while keeping the average at the rate. You don't need a background timer: when a request arrives, add the tokens earned since the last request, then try to take one.</p>`,
ex0:[{t:"Token bucket: capacity 3, refill 1 per second",h:`${tr(["Time","Tokens before","Refill","Allowed?","Tokens after"],[["0","3","-","yes","2"],["0","2","-","yes","1"],["0","1","-","yes","0"],["0","0","-","no","0"],["2","0","+2","yes","1"]])}`,code:R`class TokenBucket:
    def __init__(self, capacity, rate):
        self.capacity, self.rate = capacity, rate
        self.tokens, self.last = capacity, 0.0
    def allow(self, now):
        self.tokens = min(self.capacity, self.tokens + (now - self.last) * self.rate)
        self.last = now
        if self.tokens >= 1:
            self.tokens -= 1
            return True
        return False

b = TokenBucket(3, 1)
print([b.allow(t) for t in [0, 0, 0, 0, 2]])   # [True, True, True, False, True]`,run:true}],
pit:["A fixed one-minute window lets 2× the limit through around the window boundary.","Running a timer per user to refill buckets: compute the refill lazily.","Keeping buckets in one server's memory when requests are spread over many servers."],
chk:[{k:"val",q:"Capacity 10, refill 2 per second, empty at t = 0. How many tokens at t = 3 (no requests in between)?",a:"6",why:"3 seconds × 2 = 6, below the capacity of 10."},
{k:"pick",q:"What does a token bucket allow that a strict fixed rate doesn't?",o:["Unlimited requests","Short bursts up to the bucket capacity","Requests without identification"],a:1,why:"A full bucket can be spent at once, then the rate takes over."}],
q:[{q:"How does a sliding window counter approximate a sliding log cheaply?",a:"Keep counts for the current and previous fixed windows. Estimate the requests in the last window as current + previous × (fraction of the previous window still inside the sliding window). It uses two counters per user instead of a timestamp per request, with small error."},
{q:"Which headers should a rate-limited API return?",a:"429 Too Many Requests with a Retry-After header when blocked, and on normal responses limit headers such as RateLimit-Limit, RateLimit-Remaining and RateLimit-Reset (or the X-RateLimit-* versions) so clients can slow down before hitting the limit."}]});

MORE({id:"lld.logger",
obj:["Design a logger with levels, handlers and formatters","Filter messages by level at the logger and at each handler","Keep logging from slowing the app (buffering, async handlers, rotation)"],
lead:`<p>A logging framework has three jobs: decide <b>whether</b> to record a message (levels: DEBUG &lt; INFO &lt; WARNING &lt; ERROR), decide <b>how</b> it looks (a formatter adds time, level and logger name), and decide <b>where</b> it goes (handlers: console, file, network). Python's <code>logging</code> module is exactly this design.</p>
<p>A logger can have several handlers, each with its own level: everything INFO and up goes to a file, only ERROR goes to an alerting channel. Handlers are a classic use of the Strategy and Observer ideas: the logger doesn't care what each one does.</p>`,
ex0:[{t:"Levels at the logger and at each handler",h:`<p>Logger level INFO; console handler level INFO; alert handler level ERROR.</p>${tr(["Message","Passes logger?","Console","Alert"],[["DEBUG cache miss","no","-","-"],["INFO user login","yes","printed","-"],["ERROR db down","yes","printed","sent"]])}`,code:R`LEVELS = {"DEBUG": 10, "INFO": 20, "WARNING": 30, "ERROR": 40}

class Handler:
    def __init__(self, name, level):
        self.name, self.level, self.out = name, LEVELS[level], []
    def handle(self, level, msg):
        if LEVELS[level] >= self.level:
            self.out.append(f"[{level}] {msg}")

class Logger:
    def __init__(self, level, handlers):
        self.level, self.handlers = LEVELS[level], handlers
    def log(self, level, msg):
        if LEVELS[level] < self.level:
            return                              # cheap early exit
        for h in self.handlers:
            h.handle(level, msg)

console, alert = Handler("console", "INFO"), Handler("alert", "ERROR")
log = Logger("INFO", [console, alert])
for lvl, m in [("DEBUG", "cache miss"), ("INFO", "user login"), ("ERROR", "db down")]:
    log.log(lvl, m)
print(console.out, alert.out)`,run:true}],
pit:["Building expensive messages before checking the level (use lazy formatting: <code>log.debug('x=%s', x)</code>).","Writing to a file synchronously on every request in a hot path.","Logging secrets such as passwords, tokens and card numbers."],
chk:[{k:"pick",q:"Logger level WARNING. Which call produces output?",o:["log.info(...)","log.debug(...)","log.error(...)"],a:2,why:"Only WARNING and above pass; ERROR is above WARNING."},
{k:"pick",q:"Why write <code>log.debug('user %s', user)</code> instead of an f-string?",o:["f-strings are banned","The string is only built if DEBUG is enabled","It's shorter"],a:1,why:"Lazy formatting skips the work when the message is filtered out."}],
q:[{q:"How do you keep logging from slowing down a busy service?",a:"Filter early by level, use lazy formatting, put records on an in-memory queue and let a background thread write them (Python's QueueHandler/QueueListener), batch writes, sample very frequent debug logs, and rotate files by size or time."},
{q:"What is structured logging and why use it?",a:"Logging key-value data (usually JSON) instead of free text: {'event': 'login', 'user_id': 42, 'ms': 31}. Log systems can then filter, aggregate and alert on fields reliably, and you can attach request ids to follow one request across services."}]});

MORE({id:"lld.atm",
obj:["Model an ATM session: card, PIN, account choice, transaction, eject","Dispense cash with a chain of note dispensers","Handle failures so the bank and the cash drawer never disagree"],
lead:`<p>An ATM is a state machine wrapped around money. A session goes: insert card → enter PIN (a few tries, then keep the card) → choose a transaction → the bank approves → cash is dispensed → card ejected. Each step can fail, so each state lists what's allowed.</p>
<p>Dispensing is a nice <b>Chain of Responsibility</b>: a 500 dispenser gives as many 500s as it can and passes the rest to the 200 dispenser, then the 100 dispenser. And the money rule: the bank should only <b>finalise</b> the debit after the ATM confirms the cash came out; if dispensing fails, the hold is reversed. (A bank that debits at once works too, as long as a failed payout triggers a credit back.)</p>`,
ex0:[{t:"Dispensing 1,800 through a chain",h:`<p>Notes available: 500 ×2, 200 ×10, 100 ×10.</p>${tr(["Dispenser","Gives","Left to pay"],[["500","2 (only 2 in stock)","800"],["200","4","0"],["100","0","0 ✓"]])}`,code:R`class Dispenser:
    def __init__(self, note, count, nxt=None):
        self.note, self.count, self.next = note, count, nxt
    def plan(self, amount):
        n = min(self.count, amount // self.note)
        rest = amount - n * self.note
        if rest == 0:
            return {self.note: n} if n else {}
        if self.next is None:
            return None                         # can't make the amount
        tail = self.next.plan(rest)
        return None if tail is None else ({self.note: n, **tail} if n else tail)

chain = Dispenser(500, 2, Dispenser(200, 10, Dispenser(100, 10)))
print(chain.plan(1800))   # {500: 2, 200: 4}
print(chain.plan(150))    # None: not a multiple of 100`,run:true}],
pit:["Debiting the account before knowing the cash can be dispensed.","Unlimited PIN attempts.","Mixing UI, bank communication and hardware control in one class."],
chk:[{k:"pick",q:"The bank approved a withdrawal but the dispenser jammed. What should happen?",o:["Keep the debit","Reverse the hold/debit and log the incident","Ask the user to try another ATM, keeping the debit"],a:1,why:"Money must only leave the account when cash leaves the machine."},
{k:"pick",q:"Which pattern fits 'give 500s, pass the rest to the 200s, then the 100s'?",o:["Chain of Responsibility","Singleton","Observer"],a:0,why:"Each dispenser handles what it can and passes the remainder on."}],
q:[{q:"How does an ATM work with many banks?",a:"The ATM talks to its own bank (the acquirer), which routes the request through a card network to the card's issuing bank. The ATM software only needs one interface, 'authorise this withdrawal for this card', with an adapter per network; the issuer checks PIN, balance and limits and returns approve or decline."},
{q:"What happens if the network drops after the bank debits but before the ATM hears back?",a:"The ATM treats the outcome as unknown, does not dispense, and sends a reversal (with the same transaction id) until acknowledged. The bank's processing is idempotent by transaction id, so a reversal or a retry can't double-apply. End-of-day reconciliation catches anything left."}]});

MORE({id:"lld.notify",
obj:["Design a notification service with channels (email, SMS, push) behind one interface","Respect user preferences, quiet hours and rate limits","Render one template per channel and language"],
lead:`<p>A notification service takes an event ("your order shipped") and turns it into messages on the right channels for each user. The core pieces: a <b>Channel</b> interface with <code>send(user, message)</code> and one class per channel; a <b>preference</b> check (Ann wants email but not SMS); <b>templates</b> per event, channel and language; and <b>rules</b> like quiet hours and "at most 3 marketing pushes a day".</p>
<p>Adding a new channel (WhatsApp, say) should mean adding one class and one set of templates, nothing else. That's the Strategy pattern for channels and the Observer pattern for events.</p>`,
ex0:[{t:"Choosing channels for one event",h:`<p>Event: order_shipped at 23:30. Ann prefers email and push; quiet hours 22:00–07:00 for push.</p>${tr(["Channel","Preferred?","Quiet hours?","Send now?"],[["email","yes","not affected","yes"],["sms","no","-","no"],["push","yes","yes","delay to 07:00"]])}`,code:R`PREFS = {"ann": {"email", "push"}}
QUIET = (22, 7)                     # push only

def plan(user, hour):
    out = []
    for ch in ["email", "sms", "push"]:
        if ch not in PREFS.get(user, set()):
            continue
        quiet = hour >= QUIET[0] or hour < QUIET[1]
        out.append((ch, "later" if ch == "push" and quiet else "now"))
    return out

print(plan("ann", 23))   # [('email', 'now'), ('push', 'later')]
print(plan("ann", 12))   # [('email', 'now'), ('push', 'now')]`,run:true}],
pit:["Sending synchronously inside the request that caused the event; queue it.","No deduplication, so a retried event sends the same SMS twice.","One giant template with if-statements for every channel and language."],
chk:[{k:"pick",q:"Where should 'Ann doesn't want SMS' be checked?",o:["In each channel class","In one preference step before choosing channels","In the template"],a:1,why:"One place for the rule keeps channels simple and behaviour consistent."},
{k:"pick",q:"How do you stop a retried event from texting a user twice?",o:["Hope it doesn't happen","Record a dedup key (event id + user + channel) and skip repeats","Send SMS only once a day"],a:1,why:"An idempotency key makes retries safe."}],
q:[{q:"How would you handle a channel provider being down?",a:"Send through a queue per channel with retries and exponential backoff; after N failures move the message to a dead-letter queue and alert. For important messages fall back to another channel (SMS if push fails). A circuit breaker stops hammering a provider that's clearly down."}]});

MORE({id:"lld.lru",
obj:["Implement get and put in O(1) with a hash map plus a doubly linked list","Explain why OrderedDict.move_to_end gives the same thing in Python","Compare LRU, LFU and TTL eviction"],
lead:`<p>An LRU (least recently used) cache holds up to <code>capacity</code> items; when it's full, it throws out the item that hasn't been used for the longest time. To do that in O(1) you need two things at once: find an item by key fast (a <b>dict</b>) and know the usage order, with cheap moves to the front and removal from the back (a <b>doubly linked list</b>).</p>
<p>In Python, <code>collections.OrderedDict</code> is exactly a dict plus a linked list: <code>move_to_end(key)</code> marks a key as most recently used and <code>popitem(last=False)</code> evicts the oldest. In an interview, be ready to build the linked list yourself too.</p>`,
ex0:[{t:"LRU cache with capacity 2",h:`${tr(["Operation","Order (oldest → newest)","Result"],[["put(a, 1)","a","-"],["put(b, 2)","a, b","-"],["get(a)","b, a","1"],["put(c, 3)","a, c","evicts b"],["get(b)","a, c","-1 (missing)"]])}`,code:R`from collections import OrderedDict

class LRU:
    def __init__(self, capacity):
        self.cap, self.d = capacity, OrderedDict()
    def get(self, key):
        if key not in self.d:
            return -1
        self.d.move_to_end(key)              # now the most recently used
        return self.d[key]
    def put(self, key, value):
        self.d[key] = value
        self.d.move_to_end(key)
        if len(self.d) > self.cap:
            self.d.popitem(last=False)       # evict the least recently used

c = LRU(2)
c.put("a", 1); c.put("b", 2)
print(c.get("a")); c.put("c", 3)
print(c.get("b"), list(c.d))   # -1 ['a', 'c']`,run:true}],
pit:["Forgetting that get() also counts as a use.","Using a plain list for the order (removal is O(n)).","Not updating the order when put() overwrites an existing key."],
chk:[{k:"pick",q:"Capacity 2: put a, put b, get a, put c. Which key is evicted?",o:["a","b","c"],a:1,why:"get(a) made a recent, so b is the least recently used."},
{k:"pick",q:"Why a doubly (not singly) linked list?",o:["To remove a node in O(1) you need its previous node","It uses less memory","Python requires it"],a:0,why:"With prev pointers you can unlink any node given only the node."}],
q:[{q:"What does @functools.lru_cache do and when is it a bad idea?",a:"It memoises a function's results in an LRU cache keyed by the arguments (which must be hashable). It's bad for functions with side effects, results that go stale (database reads), huge or unbounded argument spaces with maxsize=None, and methods, where it keeps self alive."}]});

MORE({id:"lld.template",
obj:["Fix an algorithm's steps in a base class and let subclasses fill in the variable parts","Use hooks: optional steps with a default","Explain the Hollywood principle: don't call us, we'll call you"],
lead:`<p>The <b>Template Method</b> pattern writes the skeleton of an algorithm once, in a base class method, and leaves certain steps to subclasses. An exporter always does: fetch rows → format header → format each row → write footer. A CsvExporter and an HtmlExporter only provide the formatting steps; the order can't be got wrong.</p>
<p>A <b>hook</b> is a step with a default that subclasses may override, such as <code>footer()</code> returning nothing. The base class calls the subclass, not the other way round: that's the Hollywood principle.</p>`,
ex0:[{t:"Two exporters, one algorithm",h:`${tr(["Step (base class)","CsvExporter","HtmlExporter"],[["header()","name,age","&lt;table&gt;"],["row(r) for each row","Ann,31","&lt;tr&gt;&lt;td&gt;Ann&lt;/td&gt;…"],["footer() hook","(default: nothing)","&lt;/table&gt;"]])}`,code:R`class Exporter:
    def export(self, rows):                  # the template method: fixed order
        out = [self.header()]
        out += [self.row(r) for r in rows]
        f = self.footer()
        if f:
            out.append(f)
        return "\n".join(out)
    def footer(self):                        # hook with a default
        return ""

class Csv(Exporter):
    def header(self): return "name,age"
    def row(self, r): return f"{r[0]},{r[1]}"

class Html(Exporter):
    def header(self): return "<table>"
    def row(self, r): return f"<tr><td>{r[0]}</td><td>{r[1]}</td></tr>"
    def footer(self): return "</table>"

rows = [("Ann", 31), ("Bob", 25)]
print(Csv().export(rows))
print(Html().export(rows))`,run:true}],
pit:["Subclasses overriding the template method itself and breaking the order.","Too many tiny abstract steps that every subclass must implement.","Using inheritance here when passing small functions (Strategy) would be simpler."],
chk:[{k:"pick",q:"In Template Method, who decides the order of the steps?",o:["Each subclass","The base class's template method","The caller"],a:1,why:"The skeleton lives in the base class."},
{k:"pick",q:"What is a hook?",o:["A required abstract step","An optional step with a default implementation","A global callback"],a:1,why:"Subclasses may override it, but don't have to."}],
q:[{q:"Template Method versus Strategy: when would you choose each?",a:"Template Method uses inheritance: the algorithm is fixed and subclasses vary steps, good when variants share a lot of structure. Strategy uses composition: the whole algorithm (or a step) is an object passed in, good when you want to swap behaviour at runtime or combine independent choices. Python often favours Strategy with plain functions."}]});

MORE({id:"lld.composite",
obj:["Treat single objects and groups of objects the same way (Composite)","Compute totals (sizes, prices) recursively over a tree","Walk a tree lazily with a generator (Iterator)"],
lead:`<p>A file system has files and folders; a folder can hold files and other folders. The <b>Composite</b> pattern gives both the same interface, such as <code>size()</code>: a file returns its own size, a folder returns the sum of its children's sizes. Callers don't need to know which one they have.</p>
<p>The same shape appears in menus with submenus, org charts, product bundles and UI layouts. Pair it with an <b>Iterator</b>, usually a Python generator that yields every node, so callers can loop over the whole tree without building a giant list.</p>`,
ex0:[{t:"Sizes added up a folder tree",h:`${tr(["Node","Children","size()"],[["a.txt","-","3"],["b.png","-","5"],["pics/","b.png","5"],["root/","a.txt, pics/","3 + 5 = 8"]])}`,code:R`class File:
    def __init__(self, name, size): self.name, self.sz = name, size
    def size(self): return self.sz
    def walk(self, path=""): yield path + self.name

class Folder:
    def __init__(self, name, children): self.name, self.children = name, children
    def size(self): return sum(c.size() for c in self.children)
    def walk(self, path=""):
        here = path + self.name + "/"
        yield here
        for c in self.children:
            yield from c.walk(here)          # lazy: one node at a time

root = Folder("root", [File("a.txt", 3), Folder("pics", [File("b.png", 5)])])
print(root.size())
print(list(root.walk()))`,run:true}],
pit:["Type checks (<code>if isinstance(node, Folder)</code>) everywhere instead of a shared interface.","Recursion that never ends because a folder contains itself (guard against cycles).","Building a full list of nodes when callers usually stop early."],
chk:[{k:"val",q:"A folder holds files of size 2 and 4 and a subfolder holding a file of size 7. What is its size()?",a:"13",why:"2 + 4 + 7."},
{k:"pick",q:"Why use <code>yield from</code> in walk()?",o:["It sorts the nodes","It passes through every item from the child's generator, lazily","It's required for recursion"],a:1,why:"The caller gets nodes one by one without building lists."}],
q:[{q:"How would you price a product bundle that can contain other bundles with a discount?",a:"Product.price() returns its price; Bundle.price() returns the sum of its items' price() times (1 − discount). Because bundles and products share price(), nesting works automatically. Cache totals if the tree is large and rarely changes."}]});

MORE({id:"lld.proxy",
obj:["Put a stand-in object in front of a real one to control access (protection, caching, lazy loading)","Share immutable common state between many objects (Flyweight)","Explain when a proxy is better than putting the logic in the service"],
lead:`<p>A <b>Proxy</b> has the same interface as the real object and sits in front of it. A caching proxy answers repeated requests from memory; a protection proxy checks permissions before forwarding; a lazy proxy creates an expensive object (a huge image) only when it's first used. Callers can't tell the difference.</p>
<p>A <b>Flyweight</b> saves memory when you have huge numbers of similar objects: a forest of a million trees stores the shared parts (mesh, texture, colour) once per tree type, and each tree keeps only its position.</p>`,
ex0:[{t:"A caching proxy in front of a slow service",h:`${tr(["Call","Proxy cache","Hits the real service?"],[["get(1)","miss → store","yes"],["get(1)","hit","no"],["get(2)","miss → store","yes"]])}`,code:R`class SlowService:
    def __init__(self): self.calls = 0
    def get(self, key):
        self.calls += 1
        return key * 10

class CachingProxy:
    def __init__(self, real):
        self.real, self.cache = real, {}
    def get(self, key):                      # same interface as the real service
        if key not in self.cache:
            self.cache[key] = self.real.get(key)
        return self.cache[key]

real = SlowService()
svc = CachingProxy(real)
print([svc.get(k) for k in [1, 1, 2, 1]], "real calls:", real.calls)   # real calls: 2`,run:true}],
pit:["A caching proxy that never invalidates, serving stale data forever.","A proxy that forgets to forward some methods.","Flyweights that hold mutable shared state, so changing one tree changes them all."],
chk:[{k:"pick",q:"An image viewer loads a large image only when it's scrolled into view. Which proxy?",o:["Protection proxy","Virtual (lazy) proxy","Caching proxy"],a:1,why:"It delays creating the expensive object until it's needed."},
{k:"pick",q:"In a Flyweight, what is stored per object?",o:["The shared texture","Only the unique state, such as position","Everything"],a:1,why:"Shared intrinsic state is stored once; per-object extrinsic state stays small."}],
q:[{q:"Proxy versus Decorator: they look the same in code. What's the difference?",a:"Both wrap an object with the same interface. A Decorator adds behaviour and is usually stacked by the client (milk, then sugar). A Proxy controls access to the object: caching, permissions, lazy creation or remote access, and often manages the real object's lifecycle itself."}]});

MORE({id:"lld.chess",
obj:["Model Board, Square, Piece subclasses, Player, Move and Game","Generate moves per piece type with direction vectors","Check whether a move leaves your own king in check"],
lead:`<p>Chess is a test of clean polymorphism. Each <b>Piece</b> subclass knows how it moves: a rook slides along rows and columns, a bishop along diagonals, a queen does both, a knight jumps in L-shapes. Sliding pieces share one helper: walk in a direction until you hit the edge or a piece (you can capture an enemy piece, not your own).</p>
<p>The rule that trips people up: a move is only legal if, after making it, <b>your own king isn't attacked</b>. The usual approach is to generate pseudo-legal moves, try each on a copy of the board, and keep only those where the king is safe. Special moves (castling, en passant, promotion) are handled by the Game, which knows the history.</p>`,
ex0:[{t:"A rook's moves on a small board",h:`<p>Rook at (3, 3) on an 8 × 8 board; own piece at (3, 6), enemy piece at (1, 3).</p>${tr(["Direction","Squares","Stops because"],[["right","(3,4) (3,5)","own piece at (3,6)"],["left","(3,2) (3,1) (3,0)","edge"],["up","(2,3) (1,3) capture","enemy at (1,3)"],["down","(4,3) … (7,3)","edge"]])}`,code:R`def slide(pos, dirs, own, enemy, n=8):
    moves = []
    for dr, dc in dirs:
        r, c = pos[0] + dr, pos[1] + dc
        while 0 <= r < n and 0 <= c < n and (r, c) not in own:
            moves.append((r, c))
            if (r, c) in enemy:              # capture, then stop
                break
            r, c = r + dr, c + dc
    return moves

ROOK = [(0, 1), (0, -1), (1, 0), (-1, 0)]
m = slide((3, 3), ROOK, own={(3, 6)}, enemy={(1, 3)})
print(len(m), sorted(m)[:4])`,run:true}],
pit:["Putting all move logic in one huge function with a branch per piece type.","Forgetting the 'can't leave your king in check' rule (including pinned pieces).","Mutating the real board while testing moves instead of a copy (or make/undo)."],
chk:[{k:"val",q:"How many squares can a rook on an empty 8 × 8 board reach from any square?",a:"14",why:"7 along its row plus 7 along its column."},
{k:"pick",q:"Where should the 'king would be in check' test live?",o:["In each Piece subclass","In the Game/Board, after generating a piece's moves","In the Player class"],a:1,why:"It needs the whole board; pieces only know their movement pattern."}],
q:[{q:"How would you detect checkmate and stalemate?",a:"After a move, generate all legal moves for the side to play. If there are none: if their king is attacked it's checkmate, otherwise stalemate. Also track the 50-move rule and threefold repetition (by hashing positions) for draws."}]});

MORE({id:"lld.hotel",
obj:["Model hotels, room types, rooms, reservations and guests","Check availability for a date range with half-open intervals","Price a stay night by night with seasonal or weekend rates"],
lead:`<p>A hotel booking system sells <b>nights</b>, not rooms. A reservation for 10–14 March uses the nights of the 10th, 11th, 12th and 13th; the guest leaves on the 14th, so another guest can arrive that day. Treat stays as <b>half-open intervals</b> [check_in, check_out): two stays overlap if <code>a_in &lt; b_out and b_in &lt; a_out</code>.</p>
<p>Guests usually book a <b>room type</b> (deluxe, double) rather than room 412; the specific room is assigned at check-in. Availability is then "how many rooms of this type are free on every night of the stay", and price is the sum of each night's rate.</p>`,
ex0:[{t:"Overlap with half-open intervals",h:`${tr(["Existing stay","New stay","Overlap?"],[["[10, 14)","[14, 16)","no: one leaves as the other arrives"],["[10, 14)","[12, 15)","yes"],["[10, 14)","[8, 10)","no"]])}`,code:R`def overlaps(a, b):
    return a[0] < b[1] and b[0] < a[1]

def free_rooms(rooms, bookings, stay):
    busy = {room for room, s in bookings if overlaps(s, stay)}
    return sorted(set(rooms) - busy)

bookings = [("101", (10, 14)), ("102", (12, 15))]
print(overlaps((10, 14), (14, 16)), overlaps((10, 14), (12, 15)))
print(free_rooms(["101", "102", "103"], bookings, (14, 16)))   # ['101', '103']`,run:true}],
pit:["Treating check-out day as booked (closed intervals), so back-to-back stays look like clashes.","Pricing the whole stay at the check-in night's rate.","Assigning a specific room at booking time and getting stuck when rooms need maintenance."],
chk:[{k:"pick",q:"Stay A is [3, 6) and stay B is [6, 9). Do they clash?",o:["Yes","No"],a:1,why:"A leaves on day 6, exactly when B arrives."},
{k:"val",q:"Rates: weekday 100, weekend 150. A stay covers nights Thu, Fri, Sat. Fri and Sat are weekend. What's the total?",a:"400",why:"100 + 150 + 150."}],
q:[{q:"How would you store availability to answer 'is a deluxe room free from 10 to 14 March' fast?",a:"Keep an inventory table with one row per (hotel, room type, night) holding total and booked counts. A query checks that booked < total for every night in the range; a booking increments booked for those nights in one transaction with a condition, so concurrent bookings can't oversell."}]});
}
