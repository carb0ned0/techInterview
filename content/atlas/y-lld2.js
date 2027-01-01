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
chk:[{k:"pick",q:"A new button sells a sandwich and a drink together. Your code runs the usual sale for the sandwich, with all its checks, and then the usual sale for the drink. What can go wrong?",o:["Nothing: you get both of them, or neither","You get both, but the stock counts only one","You get the sandwich, but not the drink"],a:2,why:"Each sale by itself is all or nothing, but the two together aren't. If the drinks are sold out, the sandwich has fallen already, and nobody can put it back. So the new button has to ask all its questions before anything falls, and for both things: are they there, is it enough money, is there change?"},
{k:"pick",q:"Product price 70, paid 100, but the machine can't make 30 in change. What's correct?",o:["Dispense the item and keep the 30","Refuse the sale and return the 100","Dispense the item and still owe 30"],a:1,why:"Check that change is possible before committing the sale."}],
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
chk:[{k:"pick",q:"A station has 60 lockers. About 10 parcels arrive each day, and most people come the next day. A year later, 55 lockers are full. Which rule is missing?",o:["Each parcel gets the smallest locker that fits","Each parcel has a last day, then it goes back","Each code opens a door only once"],a:1,why:"For 10 parcels a day, about 20 lockers should be enough. The others hold parcels that nobody has fetched, and without a last day they stay there for ever. The smallest locker that fits saves the large ones for large parcels, but it doesn't empty any."},
{k:"pick",q:"Why use <code>secrets</code> instead of <code>random</code> for pickup codes?",o:["Its numbers are spread more evenly over the range","Its numbers can't be predicted from earlier ones","Its numbers don't come up a second time"],a:1,why:"<code>random</code> is predictable; <code>secrets</code> is meant for security tokens. Both spread their numbers evenly, and with both the same number can come up again."}],
q:[{q:"The parcel station has lost its internet connection, and a customer types in the right code. Does the door open?",a:R`<p>It should, so the station must be able to decide alone. It keeps a list: for each full locker the hash of the code and the last day. The server sends both before the parcel arrives.</p>
<p>When the customer types the code, the station checks its list, opens the door, deletes the entry and writes a note: "locker 17 emptied, 18:02". When the connection is back, it sends its notes. Each one has an id, so it counts only once, even if it arrives twice.</p>
<p>The price: for a while, the two know different things. The server still believes that locker 17 is full, which does no harm. But if it blocks a code in this time, perhaps because a phone was stolen, the station doesn't hear of it and opens the door. I'd take that risk. The other choice is a wall of lockers that stays shut for everybody.</p>`,f:[["The server gives locker 17 to a new parcel, but it's still full. Who is right?","The station, because it knows which doors have been opened. So the server shouldn't choose a number at all. It only asks for a locker of size M, and the station picks one and reports which."],["Can a courier drop off a new parcel while the station is offline?","Yes, if the server announced the parcel before the line broke: then the station already has the hash of its code. But the customer can't get the message yet. It goes out when the connection is back, so the days until the deadline should count from that moment."]]}]});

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
chk:[{k:"pick",q:"A hall call for 'up' at floor 6. Which car is usually best?",o:["The car at floor 9 going up","The car at floor 4 going up","The idle car at floor 0"],a:1,why:"It's below floor 6 and already heading up, so it can stop on the way."},
{k:"out",q:"Car at floor 3 going up; requests 1, 4, 7. In SCAN, what order are they served?",a:"4, 7, 1",why:"Finish going up (4, 7), then turn and go down (1)."}],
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
chk:[{k:"pick",q:"The board keeps its jumps in a dict, such as <code>{3: 22, 27: 5}</code>. You want to add a snake from 24 down to 9, but you type it the wrong way round: <code>9: 24</code>. What does the board have now?",o:["A ladder from 9 up to 24","A snake from 24 down to 9","An entry that stops the program"],a:0,why:"The dict only says: whoever lands on the left number goes on to the right one. If that leads up, people call it a ladder, if it leads down, a snake. The program doesn't know these words, so it can't notice the mistake. But for the same reason, one dict and one line of code are enough for both."},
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
chk:[{k:"pick",q:"On a 15 × 15 board, 15 in a row wins. X takes a square in the top row, right next to a corner. What does the program have to check at least, to know if X has won?",o:["This row, this column and both diagonals","This row and this column","All rows, all columns and both diagonals"],a:1,why:"Only a line through the new X can be full now, and this square lies on one row and one column. The two diagonals end in the corners, so nothing has changed there. Looking at all 32 lines finds a win too, but 30 of them are the same as before."},
{k:"val",q:"On a 4 × 4 board using ±1 counters, what value means X has filled a row?",a:"4",why:"Four X moves of +1 in the same row."}],
q:[{q:"You play tic-tac-toe on a 10 × 10 board, and ten in a row wins. How can the game notice early that nobody can win any more?",a:R`<p>By counting the X's and the O's of each line separately. The usual counter adds 1 for X and takes 1 away for O. But then a 0 can mean "empty" or "one X and one O". An empty line can still be won, a mixed one never.</p>
<p>So each line gets two numbers, and when both are above 0, the line is <b>dead</b>. A move can only kill its own row, its column and perhaps a diagonal, so that's still O(1). I count the dead lines. When all 22 are dead (10 rows, 10 columns, 2 diagonals), it's a draw.</p>
<p>On 3 × 3, this saves one move at most. On 10 × 10 with random moves, the draw is typically clear after about 65 of 100 moves. It doesn't find every draw: a line can still be open when too few moves are left to fill it.</p>`,f:[["The players want an undo button. What do you have to change?","Keep the moves on a stack. Undo takes the last one off, empties the cell, lowers the numbers of the same lines, clears the result and gives the turn back. If a dead line has only one kind of mark left, it's alive again, so the count of dead lines goes down. That's O(1) too."],["What if five in a row are enough on this board?","Then two numbers per line are too few. Count for each group of five cells in a straight line instead: there are 192, and each cell belongs to 20 of them at most. When all 192 are dead, it's a draw."]]},
{q:"In a variant of Connect Four, you may also take out one of your own pieces at the bottom, and the column drops by one. What changes in your win check?",a:R`<p>The shortcut "only the new piece can complete a line" is gone. When a piece leaves at the bottom, all those above it drop by one. With the usual six rows, up to five pieces stand in a new place at once.</p>
<p>So I check every piece left in this column, across and along both slopes. The vertical line can't bring anything new, because the pieces keep their order. That's 5 × 3 = 15 lines at most. But the whole board has only 69 groups of four, so checking them all is fast enough too, and easier to get right.</p>
<p>Two more things change. One move can now give both players four in a row. So the check returns all winners, and I ask what the rules say then. And a full board is no longer the end: whoever has a piece in the bottom row can still move.</p>`,f:[["How do you store the board now, so that a column can drop?","As one list per column, with the bottom piece first. Then <code>column.pop(0)</code> takes out the bottom piece, and all the others stand one row lower, without any more code. In a grid, I'd have to copy each piece down by one."],["The two players go round in circles, and the game never ends. How does the program notice?","It counts in a dict how often each position has come up. The key is the whole board as a string, together with whose turn it is. If the same position comes up for the third time, the program can call it a draw, if that's the rule you've agreed on."]]}]});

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
chk:[{k:"pick",q:"Why keep one net balance per person?",o:["It shows who paid for each expense and when","It's all you need to work out who pays whom","It keeps the debt of each pair of people separate"],a:1,why:"Settling only depends on how much each person is up or down overall, so the payments follow from the net balances alone."},
{k:"val",q:"Ann paid 60 split equally among Ann, Bob and Cy. What is Ann's net balance?",a:"40",why:"She paid 60 and her share is 20: 60 − 20 = 40."}],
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
chk:[{k:"pick",q:"A cinema holds chosen seats for 5 minutes, so that people have time to pay. Now it makes that 60 minutes, so that nobody has to hurry. What will happen more often?",o:["Seats look taken, but nobody pays for them","Two people pay for one and the same seat","People lose their seat while they are paying"],a:0,why:"Many people choose seats and then close the page. Their seats now stay blocked for an hour instead of 5 minutes, and others go away. Whether a seat can be sold twice depends on how a hold is taken, not on how long it lasts. And with more time, fewer people lose their seat while they pay. So make a hold long enough to pay, but no longer."},
{k:"pick",q:"What makes a hold safe against two users at once?",o:["A check in the app just before the update","One conditional update that only one user can win","A hold time that's long enough for both payments"],a:1,why:"Both updates say \"hold it if it's free\". The database runs them one after the other, so only the first one still finds the seat free."}],
q:[{q:"A cinema cancels a show, and 200 tickets are already sold. What happens in your booking system?",a:R`<p>First I close the show, then I give the money back. One update sets the show to <code>CANCELLED</code>. Holding and paying both check this status, so from that moment nobody can buy another ticket.</p>
<p>Then each booking gets its own small job in a queue: refund the money, and set the booking to <code>REFUNDED</code>. I wouldn't pay everybody back in one long request. If the payment service fails half way, it's hard to know where to go on. With one job each, only the failed ones are tried again. And each refund has a fixed <b>idempotency key</b>, for example <code>refund-812</code> for booking 812, so a second try doesn't pay twice.</p>
<p>Everybody gets a message at once, because the money can take days. Until the payment service confirms the refund, the booking says <code>REFUND_PENDING</code>, so the support team can see who's still waiting.</p>`,f:[["Somebody is paying at this moment. What happens to them?","Saving a booking reads the show's status and locks that row, all in one transaction. So either the booking is saved before the cancellation and gets its refund like the others. Or it sees <code>CANCELLED</code>: then it isn't saved, and the payment goes back at once."],["The show isn't cancelled, but moved to a smaller screen. What's harder now?","Seats belong to a screen, so every booking needs new ones. Give them out group by group, the biggest group first, so that people stay together. Those who don't fit choose between a refund and another show."]]},
{q:"The card has been charged, and then your server crashes before it marks the seats as booked. How does the customer get the tickets?",a:R`<p>Through the booking, because I saved it before the payment: "number 812, seats F7 and F8, waiting for payment". The payment service got the same number. So after the crash, both sides still know what belongs together.</p>
<p>Two things finish the booking. The payment service sends a message when somebody has paid, and tries again for a while if nobody answers. And every minute, a job looks for bookings that have waited too long, and asks: "What happened to 812?"</p>
<p>Paid, and the seats are still there: I book them, and the tickets go out. Paid, but the seats are gone: the money goes back. Not paid: I cancel the payment, and the seats are free again.</p>
<p>Message and job may come at the same moment, so each changes the booking only if it's still waiting. The second one changes 0 rows and stops, so the seats aren't booked twice.</p>`,f:[["The payment service doesn't answer either. When do you give the seats away?","Not at once, because the money may have been taken. I make the hold longer and go on asking. But not for ever: after a fixed time, say 30 minutes, the seats are free again. If it turns out later that the customer has paid, the money goes back."],["Next time, the server crashes after it has booked the seats, but before it sends the tickets. What then?",R`The same idea helps: the booking gets a mark "tickets sent", and the job also looks for booked ones without this mark. If the crash comes right after the email, the customer gets it twice. That does no harm: both emails show the same ticket, and at the door it counts only once.`]]}]});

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
chk:[{k:"pick",q:"What does a token bucket allow that a strict fixed rate doesn't?",o:["A steady flow that's faster than the refill rate","Short bursts, up to the bucket's capacity","Extra requests after the bucket has run empty"],a:1,why:"A full bucket can be spent at once, then the rate takes over."},
{k:"val",q:"Capacity 10, refill 2 per second, empty at t = 0. How many tokens at t = 3 (no requests in between)?",a:"6",why:"3 seconds × 2 = 6, below the capacity of 10."}],
q:[{q:"How does a sliding window counter approximate a sliding log cheaply?",a:"Keep counts for the current and previous fixed windows. Estimate the requests in the last window as current + previous × (fraction of the previous window still inside the sliding window). It uses two counters per user instead of a timestamp per request, with small error."},
{q:"A customer gets 429 again and again, so at noon they buy the bigger plan: 1,000 requests a minute, not 100. When do they feel the difference?",a:R`<p>That depends on where the limit is stored. If each token bucket got its size and rate when it was made, they notice nothing. The bucket stays small until it's deleted, and with a busy customer, that hardly ever happens.</p>
<p>So a bucket should keep only what changes: the tokens and the time of the last request. Size and rate belong to the plan, and I look them up at each request. Then it works at once: about 17 tokens a second come back, not 1.7.</p>
<p>But asking the database for the plan each time is slow. So each server remembers it for, say, 30 seconds, and that's the longest the customer has to wait. If that's too long, a message "plan changed" goes to all the servers, and they forget the old one.</p>
<p>I'd also test the way back to the small plan. In this design, it needs no extra code.</p>`,f:[["They go back to the small plan, with 900 tokens in the bucket. What happens?","The next request works out <code>min(capacity, tokens)</code> as always, but now the capacity is 100. So 800 tokens are gone, and the small plan counts at once. If we've promised that the big plan lasts until the end of the month, I store that date with the plan, and not only its name."],["Their export at night uses up the whole limit, and their own website gets 429. What can you offer?","A limit for each API key, not only one for the whole account. Then the export and the website each get a key and a share of the 1,000, for example 300 and 700. The export takes longer, but at night nobody waits for it. The sum still protects my system."]]}]});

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
chk:[{k:"pick",q:"A logger has two handlers: one writes to a file, the other to the team's chat. You give the handler for the file a new formatter, which makes JSON lines. What does the chat show from now on?",o:["JSON lines, like the file","Lines that look the same as before","Nothing, until it gets a new one too"],a:1,why:"Each handler has a formatter of its own, so a change at one of them doesn't touch the other. The logger hands the same record to both, and each of them turns it into a line in its own way. So the file can suit a search tool, and the people in the chat notice nothing. If the logger made the text itself, the file and the chat would get the same lines."},
{k:"pick",q:"Why write <code>log.debug('user %s', user)</code> instead of an f-string?",o:["An f-string would be logged even if DEBUG is off","The string is only built if DEBUG is enabled","The string is built faster with <code>%s</code> than with an f-string"],a:1,why:"Lazy formatting skips the work when the message is filtered out. An f-string is built first, even if it's then thrown away."}],
q:[{q:"Your web server runs as four processes, and all of them write to the same <code>app.log</code>. What can go wrong?",a:R`<p>Lines get lost when the file rotates. As long as the four only add lines at the end, it mostly goes well. But when the file is full, process 1 renames it to <code>app.log.1</code> and starts a new <code>app.log</code>. The other three don't notice. They still have the old file open and go on writing into it. Then each of them rotates too, and renames or deletes files that the others have just filled.</p>
<p>The lock in the handler doesn't help. It keeps threads apart, but each process has a lock of its own.</p>
<p>So only <b>one</b> program may write the file. The four send it their records through a queue. Or they print to standard output, and the system around them collects the lines.</p>
<p>The simplest way is one file for each process. The price: to see what happened, I have to put four files together.</p>`,f:[["You have one file for each process now. How do you read them as one story?","Merge them by the time at the start of each line, like sorted lists. Within one process the order is certain, between two it's only as good as the clock. So give each request an id, and then you can pick out all its lines, whichever file they're in."],["You switch one logger to DEBUG while the server is running, but only about one request in four shows details. Why?","The level lives in the memory of each process, and your command only reached one of the four. Keep it in a place that all of them look at, for example every 30 seconds. And let DEBUG switch itself off after ten minutes, because somebody will forget it."]]},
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
chk:[{k:"pick",q:"In the evening, the bank's list says that a cash machine has paid out 4,000 today. But the notes that have left it add up to only 3,900. What has most likely happened?",o:["The bank took 100 from an account, but no notes came out","The machine gave out 100, but no account paid for it","A customer asked for 100, but the bank said no"],a:0,why:"The bank has taken 100 more than the machine has given out. So somebody stood there without notes, and the balance went down all the same. If the machine had given out 100 that nobody paid for, the notes would add up to more than the list says. A no from the bank changes neither number. A withdrawal is right only if both things happen, or neither: the balance goes down, and the notes come out."},
{k:"pick",q:"Which pattern fits 'give 500s, pass the rest to the 200s, then the 100s'?",o:["Chain of Responsibility","Template Method with hooks","State machine"],a:0,why:"Each dispenser handles what it can and passes the remainder on to the next one. A Template Method fixes the steps in one base class, and a state machine says which action is allowed next."}],
q:[{q:"Why must the bank take or block the money before the ATM gives out the notes, and not afterwards?",a:R`<p>Because a debit can be taken back, and notes can't. Once the cash is in the customer's hand, the machine can't undo that step. So it comes last.</p>
<p>Say something fails in the middle. Debit first, then the dispenser jams: the ATM sends a reversal, and the customer has the money back. Notes first, then the connection breaks or the balance is too low: the customer walks away with money that nobody has paid for.</p>
<p>Before both come the checks that change nothing: is the PIN right, and can the notes inside make this amount? Some banks only block the amount at first (a hold), and finish the debit when the notes are out.</p>
<p>The price: if the machine fails in between, the customer has neither money nor notes until the reversal arrives. So the ATM repeats it until the bank confirms, and the bank books it only once.</p>`,f:[["The notes are in the slot, but the customer walks away. What now?","After a timeout, some machines pull the notes back in and keep them in a separate box, and log the transaction id. Let a person count them before the money goes back to the account, because some may be missing."],["Where else do you use this rule?","Wherever one step can't be taken back. A shop reserves the payment before it sends the parcel. A program saves the order before it sends the email."]]},
{q:"What happens if the network drops after the bank debits but before the ATM hears back?",a:R`<p>The machine doesn't know what happened: perhaps the bank has taken the money, perhaps the request never got there. So it gives out nothing, because notes can't be taken back.</p>
<p>Then it puts things right. Before the request, it wrote the number of the withdrawal into its journal, say 4711. Now it sends the bank a reversal: "Undo 4711." It repeats that until the bank confirms it, even after a restart.</p>
<p>This does no harm, because the bank remembers the numbers. If 4711 was booked, the money goes back once, however often the message comes. If 4711 never arrived, there's nothing to undo. But the bank keeps the number and refuses a request that turns up late.</p>
<p>The same message helps when the bank has said yes and the notes get stuck. And in the evening, the counted notes are compared with the bank's list, in case something was missed.</p>`,f:[["Why does the machine send a reversal? It could ask whether the money was taken.",R`Because the answer may be out of date a second later: the request can still be on its way. "Not booked", says the bank, and a moment later it's booked. A reversal settles it, because after that the bank refuses this number for good.`]]}]});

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
chk:[{k:"pick",q:"Order 17 has left the warehouse. Kim, who ordered it, wants news by SMS and in Spanish. What should the class <code>Orders</code> tell the notification service?",o:["That Kim gets an SMS in Spanish about order 17","That this Spanish text goes to Kim's phone number","That order 17 of the customer Kim has been shipped"],a:2,why:"<code>Orders</code> says what has happened, and to whom, and that is enough. If it asked for an SMS in Spanish, it would have to know the wishes of every customer. So would every other class that has news for somebody, and a new kind of wish would mean changes in all of them. How Kim hears about the parcel is not its job."},
{k:"pick",q:"How do you stop a retried event from texting a user twice?",o:["Wait longer and longer between the retries","Record the event, user and channel, and skip repeats","Give each attempt a new key and record all of them"],a:1,why:"The same event, user and channel give the same key on each retry, so a repeat is noticed. Such an idempotency key makes retries safe."}],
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
chk:[{k:"pick",q:"A friend's LRU cache has only a dict: for each key the value and the time of its last use. It is full, with 50,000 entries. Which call has to look at all of them?",o:["Reading a key that is there","Reading a key that isn't there","Storing a key that is there","Storing a key that isn't there"],a:3,why:"A new key needs room, so the entry that hasn't been used for the longest time has to go. To find it, the program must compare the times of all 50,000 entries. The other calls find their key in the dict, or see at once that it isn't there. That's what the linked list is for: it keeps the entries in the order of last use, so the next one to go stands at its end."},
{k:"pick",q:"Why a doubly (not singly) linked list?",o:["To remove a node in O(1) you need its previous node","To find a node in O(1) you need links in both directions","To add a node at the front in O(1) you need the last node"],a:0,why:"With <code>prev</code> pointers you can unlink any node given only the node. Finding it is the dict's job, and adding at the front needs only the head."}],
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
chk:[{k:"pick",q:"Ten games inherit from <code>Game</code>. Its method <code>play()</code> calls <code>start()</code>, then <code>turn()</code> again and again, then <code>end()</code>. Now every game should save the score after each turn. Where does that go?",o:["Into <code>play()</code>, right after the call of <code>turn()</code>","Into <code>turn()</code>, as its last line in each of the games","Into <code>end()</code>, which every game has already"],a:0,why:"<code>play()</code> stands only once, in the parent, and every game goes through it. One new line there reaches all ten games, and the eleventh too. In <code>turn()</code> you would have to write it ten times, and one day somebody forgets it."},
{k:"pick",q:"What is a hook?",o:["An abstract step that every subclass has to provide","An optional step that has a default in the base class","The fixed order of the steps in the base class"],a:1,why:"Subclasses may override it, but don't have to."}],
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
chk:[{k:"pick",q:"A club has 3 members of its own and 2 groups with 4 members each. All of them have <code>count()</code>, and a member answers 1. Which of them does the club itself ask when you call its <code>count()</code>?",o:["All 11 members, one by one","Only the 2 groups, which ask the rest","Its 3 members and its 2 groups"],a:2,why:"A group asks its own parts and adds up what they say: 1 + 1 + 1 + 4 + 4 = 11. Each 4 comes from a group that has asked its own members. The club doesn't have to find all 11 members itself, so its code stays the same when the groups get groups of their own."},
{k:"pick",q:"Why use <code>yield from</code> in walk()?",o:["It hands over the child's generator as one single item","It passes on each node from the child as it comes","It lets a method call itself, which a plain <code>yield</code> can't"],a:1,why:"The caller gets the nodes one by one, without building lists. A plain <code>yield child.walk()</code> would hand over the generator itself instead of its nodes."}],
q:[{q:"A user moves a folder with 100,000 files into another folder. What has to change in your file tree?",a:R`<p>Only the link to that one folder: it leaves the old parent's children, goes into the new one's, and gets a new <code>parent</code>. The 100,000 files stay attached to it. Their paths are right at once, because a path isn't stored: it's worked out from the parents. If folders remember their size, I correct it for the old and the new parents.</p>
<p>That's a choice. If each file stored its full path, opening it would be a single lookup. But a move would change 100,000 entries.</p>
<p>Two checks come first. Does the target lie inside the folder? Then the folder would hang below itself, and nobody could reach it from the root. So I walk up from the target, and refuse if I meet the folder. Does the target have an entry with this name? Then I ask the user, because the dict would replace it without a word.</p>`,f:[["Two people move folders at the same moment: one drags A into B, the other B into A. What can go wrong?","Each check says yes, because the other move hasn't happened yet. Afterwards A is in B and B is in A, and nobody can reach them from the root. So check and move must be one step, under one lock for all moves in this tree."],["And if the target folder is on another disk?","Then a new parent isn't enough: the files have to be copied. That takes time and can fail half way. So delete the original only when the copy is complete."]]}]});

MORE({id:"lld.proxy",
obj:["Put a stand-in object in front of a real one to control access (protection, caching, lazy loading)","Share immutable common state between many objects (Flyweight)","Explain when a proxy is better than putting the logic in the service"],
lead:`<p>A <b>Proxy</b> has the same interface as the real object and sits in front of it. A caching proxy answers repeated requests from memory; a protection proxy checks permissions before forwarding; a lazy proxy creates an expensive object (a huge image) only when it's first used. Callers use all three just like the real object.</p>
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
chk:[{k:"pick",q:"In 30 places, a program calls <code>weather.get(city)</code>, and each call goes over the network. You put a caching proxy in front. What changes in the 30 places?",o:["Nothing, they call <code>get(city)</code> as before","They ask the proxy first, then the service","They tell the proxy what to remember"],a:0,why:"A proxy has the same methods as the real object, so a caller can't tell which of the two it holds. The proxy itself looks into its memory, and it asks the service only if the answer is missing. If the callers had to do that, the same lines would stand in 30 places."},
{k:"pick",q:"In a Flyweight, what is stored per object?",o:["The state that all objects share, such as the texture","The state that differs, such as the position","The complete state, so that each object stands alone"],a:1,why:"The state that differs is called extrinsic and stays with the object. The shared, intrinsic state is stored once, in the flyweight."}],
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
chk:[{k:"pick",q:"In your chess program, the queen, the rook and the bishop jump over other pieces. The knight and the king move correctly. Where do you look for the mistake?",o:["In each of the three classes, one by one","In the game, which checks every move","In the code that these three share"],a:2,why:"Three pieces make the same mistake, so look where all three pass through: the helper that walks in a direction, square by square, until it meets the edge or a piece. The knight and the king take single steps, so they don't need it. And what the game checks is the same for every piece: a mistake there would hit the knight and the king as well."},
{k:"pick",q:"Where should the 'king would be in check' test live?",o:["In each Piece subclass, while it generates its moves","In the Game, after a piece has generated its moves","In the Player class, before a move is chosen"],a:1,why:"It needs the whole board; pieces only know their movement pattern."}],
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
chk:[{k:"pick",q:R`For each night, a program counts how many double rooms are taken. Ola wants one for Thursday, Friday and Saturday. The program adds 1 to Thursday and to Friday, then it sees that Saturday is full. It says "no room" and stops. What is wrong now?`,o:["Nothing: Ola has her answer, and the numbers are right","Saturday counts one room more than the hotel really has","Thursday and Friday each count a room that nobody booked"],a:2,why:R`The answer for Ola is right, but two of the numbers are wrong now. Thursday and Friday have gone up, although nobody will sleep in these rooms. So the next guest may hear "no room" while one is empty. A stay takes all of its nights or none: if one night is full, the program must take back what it has added. In a database, a rollback does that.`},
{k:"val",q:"Rates: weekday 100, weekend 150. A stay covers nights Thu, Fri, Sat. Fri and Sat are weekend. What's the total?",a:"400",why:"100 + 150 + 150."}],
q:[{q:"A guest has your last double room from 10 to 14 March and wants to move the stay to 12 to 16 March. Your program says that no room is free. What's wrong?",a:R`<p>The program counts the guest's own booking. On the nights of the 12th and 13th, all double rooms are taken, but one of them is theirs. If I check the four new nights like a new booking, I find two full ones and say no.</p>
<p>So I compare the old nights with the new ones. The 10th and 11th are given back. Only the 14th and 15th are new, so only these two need a free room. The 12th and 13th stay as they are. All of it goes into one transaction. If one of the new nights is full, nothing changes, and the guest keeps the old booking.</p>
<p>The quick repair is dangerous: cancel in one step, and book again in a second one. If a new night is full, or somebody else is faster, the guest has lost the old room and gets no new one.</p>`,f:[["What does the guest pay for the new stay?","A fair rule: the nights of the 12th and 13th keep their old price, and the 14th and 15th cost what they cost today. For that, the reservation must store the price of each night, and not only the total."],["Two such changes run at the same moment, and each waits for the other. How can that happen?","One has changed the 14th and now wants the 10th. The other has changed the 10th and now wants the 14th. Each holds a row that the other one needs: a deadlock. So always change the nights in the same order, by date."]]}]});
}
