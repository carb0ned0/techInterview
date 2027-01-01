// Ladder problems for the low-level design lessons (part 1: Warm-ups and Core). Each lesson gets a
// Warm-up (Easy), a Core (Medium) and a Challenge (Hard); these fill the missing steps.

// ---------- Warm-ups (Easy) ----------
P({id:"lo1",tp:"lld",c:"lld.creational",t:"A shape factory",d:"E",pr:1,p:`Write classes <code>Circle(r)</code>, <code>Square(s)</code> and <code>Rect(w, h)</code>, each with an <code>area()</code> method, and a factory <code>make(spec)</code> that builds one from a string: <code>"circle:2"</code>, <code>"square:3"</code> or <code>"rect:2x5"</code> (numbers are floats). An unknown shape raises <code>ValueError</code>. Use a dict from name to builder, not an if/elif chain.`,
sig:"make(spec)",st:R`import math

class Circle:
    pass

class Square:
    pass

class Rect:
    pass

def make(spec):
    pass`,
setup:R`def err(f):
    try:
        f()
        return "no error"
    except Exception as e:
        return type(e).__name__`,
T:[["round(make('circle:1').area(), 2)","3.14"],["type(make('square:3')).__name__","'Square'"],["make('rect:2x5').area()","10.0"],["err(lambda: make('hex:1'))","'ValueError'"]],
h:["BUILDERS = {'circle': lambda a: Circle(float(a)), 'rect': lambda a: Rect(*map(float, a.split('x'))), ...}.","kind, arg = spec.split(':')."],
sol:R`import math

class Circle:
    def __init__(self, r): self.r = r
    def area(self): return math.pi * self.r ** 2

class Square:
    def __init__(self, s): self.s = s
    def area(self): return self.s ** 2

class Rect:
    def __init__(self, w, h): self.w, self.h = w, h
    def area(self): return self.w * self.h

BUILDERS = {
    "circle": lambda a: Circle(float(a)),
    "square": lambda a: Square(float(a)),
    "rect": lambda a: Rect(*map(float, a.split("x"))),
}

def make(spec):
    kind, arg = spec.split(":")
    if kind not in BUILDERS:
        raise ValueError("unknown shape: " + kind)
    return BUILDERS[kind](arg)`,
why:`Callers never name a class; adding a triangle is one class and one dict entry.`,
w:["if kind == 'circle': ... elif ... in every place that creates shapes.","One factory with a registry dict.",["Split the spec","Look up the builder","Raise for unknown kinds"],"Returning None for an unknown kind hides the bug until much later."]});

P({id:"lo2",tp:"lld",c:"lld.observer",t:"A newsletter with subscribers",d:"E",pr:1,p:`Write a class <code>Newsletter</code> with <code>subscribe(fn)</code>, <code>unsubscribe(fn)</code> and <code>publish(text)</code>. publish calls every subscriber with the text, in subscription order, and returns how many were called. Subscribing the same function twice has no extra effect; unsubscribing one that isn't subscribed does nothing.`,
sig:"Newsletter",st:R`class Newsletter:
    pass`,
setup:R`def demo(steps):
    n, got = Newsletter(), []
    fns = {name: (lambda name: lambda t: got.append(name + ":" + t))(name) for name in "abc"}
    counts = []
    for op, arg in steps:
        if op == "sub": n.subscribe(fns[arg])
        elif op == "unsub": n.unsubscribe(fns[arg])
        else: counts.append(n.publish(arg))
    return counts, got`,
T:[["demo([('sub', 'a'), ('sub', 'b'), ('pub', 'hi')])","([2], ['a:hi', 'b:hi'])"],["demo([('sub', 'a'), ('sub', 'a'), ('pub', 'x')])","([1], ['a:x'])"],["demo([('sub', 'a'), ('sub', 'b'), ('unsub', 'a'), ('unsub', 'c'), ('pub', 'y')])","([1], ['b:y'])"],["demo([('pub', 'nobody')])","([0], [])"]],
h:["Keep a list; check 'if fn not in self.subs' before appending.","publish loops over a copy of the list."],
sol:R`class Newsletter:
    def __init__(self):
        self.subs = []
    def subscribe(self, fn):
        if fn not in self.subs:
            self.subs.append(fn)
    def unsubscribe(self, fn):
        if fn in self.subs:
            self.subs.remove(fn)
    def publish(self, text):
        for fn in list(self.subs):
            fn(text)
        return len(self.subs)`,
why:`The newsletter knows nothing about what subscribers do: that's the point of Observer.`,
w:["The newsletter calls email, SMS and log code directly.","Keep a list of callbacks and call them all.",["List of subscribers","Ignore duplicates","Call each on publish"],"A set loses the subscription order."]});

P({id:"lo3",tp:"lld",c:"lld.state",t:"A traffic light state machine",d:"E",pr:1,p:`A light starts at "red". On "timer" it goes red → green → yellow → red. On "fault" it goes to "flashing" from any state. In "flashing", only "reset" works (back to "red"); "timer" is ignored there. Any event not allowed in the current state leaves it unchanged. Write <code>run_light(events)</code> returning the list of states after each event. Use a transition table.`,
sig:"run_light(events)",st:R`def run_light(events):
    pass`,
T:[["run_light(['timer', 'timer', 'timer'])","['green', 'yellow', 'red']"],["run_light(['timer', 'fault', 'timer', 'reset'])","['green', 'flashing', 'flashing', 'red']"],["run_light(['reset'])","['red']"],["run_light([])","[]"]],
h:["T = {('red', 'timer'): 'green', ...}; fault handled for every state.","state = T.get((state, e), state)."],
sol:R`T = {("red", "timer"): "green", ("green", "timer"): "yellow", ("yellow", "timer"): "red",
     ("flashing", "reset"): "red"}

def run_light(events):
    state, out = "red", []
    for e in events:
        if e == "fault":
            state = "flashing"
        else:
            state = T.get((state, e), state)
        out.append(state)
    return out`,
why:`A table makes every allowed transition visible and everything else impossible.`,
w:["Nested ifs on state and event.","A (state, event) → next-state table.",["Handle the global fault event","Look up the table","Default: stay"],"Letting 'timer' move a flashing light."]});

P({id:"lo4",tp:"lld",c:"lld.concurrency",t:"Replay a race step by step",d:"E",pr:1,p:`Two threads both run <code>counter += 1</code>, which is really two steps: <b>R</b> (read the counter into a private copy) and <b>W</b> (write copy + 1 back). <code>schedule</code> is a string like <code>"ABAB"</code>: each letter runs that thread's next step, alternating R, W, R, W, ... for that thread. Write <code>replay(schedule)</code> returning the final counter (it starts at 0). Assume each thread appears an even number of times.`,
sig:"replay(schedule)",st:R`def replay(schedule):
    pass`,
T:[["replay('AABB')","2"],["replay('ABAB')","1"],["replay('ABBA')","1"],["replay('AAAABB')","3"],["replay('')","0"]],
h:["Keep per thread: whether its next step is R or W, and its private copy.","On R: copy[t] = counter. On W: counter = copy[t] + 1."],
sol:R`def replay(schedule):
    counter, copy, next_is_read = 0, {}, {}
    for t in schedule:
        if next_is_read.get(t, True):
            copy[t] = counter
            next_is_read[t] = False
        else:
            counter = copy[t] + 1
            next_is_read[t] = True
    return counter`,
why:`"ABAB" runs four steps and adds 1 twice, yet the result is 1: both threads read 0 before either wrote. A lock makes R and W one step, so no other thread can run in between.`,
w:["Assume += is a single step.","Model each increment as read then write.",["Track each thread's next step","R copies the counter","W writes copy + 1"],"Thinking 'two increments always give 2'."]});

P({id:"lo5",tp:"lld",c:"lld.parking",t:"The entrance display board",d:"E",pr:1,p:`Each spot is <code>(floor, size, occupied)</code>. Write <code>free_by_floor(spots)</code> returning a dict floor → number of free spots, with an entry for every floor that has spots (0 if full).`,
sig:"free_by_floor(spots)",st:R`def free_by_floor(spots):
    pass`,
T:[["free_by_floor([(1, 'M', False), (1, 'S', True), (2, 'L', False), (2, 'M', False)])","{1: 1, 2: 2}"],["free_by_floor([(3, 'M', True)])","{3: 0}"],["free_by_floor([])","{}"]],
h:["out.setdefault(floor, 0); add 1 when not occupied."],
sol:R`def free_by_floor(spots):
    out = {}
    for floor, size, occupied in spots:
        out.setdefault(floor, 0)
        if not occupied:
            out[floor] += 1
    return out`,
why:`In a real lot you'd keep these counters updated on park and unpark instead of recounting.`,
w:["Recount every spot each time the board refreshes.","Count per floor (and later keep counters).",["Make an entry per floor","Count free spots"],"Leaving full floors out of the board."]});

P({id:"lo6",tp:"lld",c:"lld.library",t:"Late fines with a cap",d:"E",pr:1,p:`A loan lasts <code>loan_days</code> from the borrow day. Write <code>fine(borrow_day, return_day, loan_days=14, per_day=1, cap=20)</code>: per_day for every day after the due day, but never more than cap.`,
sig:"fine(borrow_day, return_day, loan_days=14, per_day=1, cap=20)",st:R`def fine(borrow_day, return_day, loan_days=14, per_day=1, cap=20):
    pass`,
T:[["fine(1, 10)","0"],["fine(1, 18)","3"],["fine(1, 100)","20"],["fine(5, 26, loan_days=7, per_day=2, cap=50)","28"]],
h:["due = borrow_day + loan_days; late = max(0, return_day − due)."],
sol:R`def fine(borrow_day, return_day, loan_days=14, per_day=1, cap=20):
    late = max(0, return_day - (borrow_day + loan_days))
    return min(cap, late * per_day)`,
why:`Keeping the rule's numbers as parameters makes the policy easy to change and test.`,
w:["Hard-code 14 and 1 inside the function.","Parameters with defaults.",["Due day","Days late","Cap it"],"A negative fine for early returns."]});

P({id:"lo7",tp:"lld",c:"lld.vending",t:"Select a product",d:"E",pr:1,p:`Write <code>select(stock, prices, item, paid)</code> returning <code>(status, money_back)</code>: "unknown" if the item isn't sold, "sold out" if stock is 0, "not enough" if paid &lt; price (all of those return the money paid), otherwise "ok" with the change, and decrease the item's stock by 1 (modify stock in place). An item with a price but no entry in stock is sold out.`,
sig:"select(stock, prices, item, paid)",st:R`def select(stock, prices, item, paid):
    pass`,
setup:R`def demo(stock, item, paid):
    prices = {"cola": 120, "chips": 90}
    r = select(stock, prices, item, paid)
    return r, stock`,
T:[["demo({'cola': 2, 'chips': 0}, 'cola', 200)","(('ok', 80), {'cola': 1, 'chips': 0})"],["demo({'cola': 2, 'chips': 0}, 'chips', 200)","(('sold out', 200), {'cola': 2, 'chips': 0})"],["demo({'cola': 2, 'chips': 0}, 'cola', 100)","(('not enough', 100), {'cola': 2, 'chips': 0})"],["demo({'cola': 2, 'chips': 0}, 'gum', 50)","(('unknown', 50), {'cola': 2, 'chips': 0})"]],
h:["Check unknown, then sold out, then not enough, in that order."],
sol:R`def select(stock, prices, item, paid):
    if item not in prices:
        return ("unknown", paid)
    if stock.get(item, 0) == 0:
        return ("sold out", paid)
    if paid < prices[item]:
        return ("not enough", paid)
    stock[item] -= 1
    return ("ok", paid - prices[item])`,
why:`Change stock only when the sale is certain.`,
w:["Take stock first and undo on failure.","Check every condition, then change state once.",["Unknown","Sold out","Not enough","Sell"],"Decreasing stock before checking payment."]});

P({id:"lo8",tp:"lld",c:"lld.locker",t:"Pick the right locker",d:"E",pr:1,p:`Lockers are named by size letter and number, like "S1", "M2", "L1" (S &lt; M &lt; L). Write <code>pick(free, size)</code> returning the smallest free locker whose size is at least <code>size</code> (ties: the smaller number), or None.`,
sig:"pick(free, size)",st:R`def pick(free, size):
    pass`,
T:[["pick(['L1', 'M2', 'M1', 'S3'], 'M')","'M1'"],["pick(['L1', 'S3'], 'M')","'L1'"],["pick(['S1', 'S2'], 'L')","None"],["pick(['M10', 'M9'], 'S')","'M9'"]],
h:["rank = 'SML'.index(name[0]); number = int(name[1:]).","min over the lockers that fit, by (rank, number)."],
sol:R`def pick(free, size):
    order = "SML"
    fits = [l for l in free if order.index(l[0]) >= order.index(size)]
    if not fits:
        return None
    return min(fits, key=lambda l: (order.index(l[0]), int(l[1:])))`,
why:`Sort numbers as numbers: as strings, "M10" comes before "M9".`,
w:["First free locker in the list.","Smallest size that fits, then lowest number.",["Filter lockers that fit","Rank by size then number"],"Comparing 'M10' and 'M9' as strings."]});

P({id:"lo9",tp:"lld",c:"lld.elevator",t:"How far does the car travel?",d:"E",pr:1,p:`Write <code>travel(start, stops)</code>: the total number of floors an elevator moves when it starts at <code>start</code> and visits <code>stops</code> in the given order.`,
sig:"travel(start, stops)",st:R`def travel(start, stops):
    pass`,
T:[["travel(5, [2, 8, 6, 1, 9])","24"],["travel(5, [6, 8, 9, 2, 1])","12"],["travel(0, [])","0"],["travel(3, [3, 3])","0"]],
h:["Sum abs(next − current), updating current."],
sol:R`def travel(start, stops):
    total, cur = 0, start
    for f in stops:
        total += abs(f - cur)
        cur = f
    return total`,
why:`Compare the first two tests: SCAN order travels far less than request order.`,
w:["-","Add the distance of each hop.",["Track the current floor","Add |next − current|"],"Adding floor numbers instead of distances."]});

P({id:"lo10",tp:"lld",c:"lld.snake",t:"Where does the player end up?",d:"E",pr:1,p:`A player starts at 0 on a board of <code>size</code> squares. <code>jumps</code> maps a square to where a snake or ladder takes you. For each roll: if pos + roll is beyond size, stay put; otherwise move there and follow a jump if there is one. Stop early when the player reaches size exactly. Write <code>final_square(rolls, jumps, size)</code>.`,
sig:"final_square(rolls, jumps, size)",st:R`def final_square(rolls, jumps, size):
    pass`,
T:[["final_square([3, 5, 2], {3: 22, 27: 5}, 30)","7"],["final_square([6, 6, 6, 6, 6, 6], {}, 30)","30"],["final_square([4, 6], {4: 28}, 30)","28"],["final_square([2], {2: 30}, 30)","30"]],
h:["if pos + r <= size: pos = jumps.get(pos + r, pos + r); if pos == size: break."],
sol:R`def final_square(rolls, jumps, size):
    pos = 0
    for r in rolls:
        if pos + r <= size:
            pos = jumps.get(pos + r, pos + r)
        if pos == size:
            break
    return pos`,
why:`Snakes and ladders are the same thing in code: one jump map.`,
w:["Separate lists for snakes and ladders.","One dict of jumps.",["Check overshoot","Move and jump","Stop at the end"],"Moving past the last square."]});

P({id:"lo11",tp:"lld",c:"lld.tictactoe",t:"Who won?",d:"E",pr:1,p:`A board is 3 strings of 3 characters ("X", "O" or "."). Write <code>winner(board)</code> returning "X" or "O" if that player has three in a row (row, column or diagonal), else None.`,
sig:"winner(board)",st:R`def winner(board):
    pass`,
T:[["winner(['XXX', 'OO.', '...'])","'X'"],["winner(['XO.', 'XO.', '.O.'])","'O'"],["winner(['X.O', '.XO', '..X'])","'X'"],["winner(['XOX', 'XOO', 'OXX'])","None"],["winner(['..O', '.O.', 'O..'])","'O'"]],
h:["Build all 8 lines as strings: rows, columns, two diagonals.","A line wins if it is 'XXX' or 'OOO'."],
sol:R`def winner(board):
    lines = list(board)
    lines += ["".join(board[r][c] for r in range(3)) for c in range(3)]
    lines.append("".join(board[i][i] for i in range(3)))
    lines.append("".join(board[i][2 - i] for i in range(3)))
    for line in lines:
        if line in ("XXX", "OOO"):
            return line[0]
    return None`,
why:`Listing the 8 lines once is clearer than 8 hand-written comparisons.`,
w:["Eight separate if statements.","Generate the lines, then check each.",["Rows","Columns","Diagonals"],"Counting '...' as a win."]});

P({id:"lo12",tp:"lld",c:"lld.splitwise",t:"Split a bill in cents",d:"E",pr:1,p:`Write <code>shares(amount, people)</code>: split <code>amount</code> (integer cents) equally among the list <code>people</code>; the first <code>amount % len(people)</code> people pay one extra cent so the shares add up exactly. Return a dict.`,
sig:"shares(amount, people)",st:R`def shares(amount, people):
    pass`,
T:[["shares(100, ['ann', 'bob', 'cy'])","{'ann': 34, 'bob': 33, 'cy': 33}"],["shares(90, ['ann', 'bob', 'cy'])","{'ann': 30, 'bob': 30, 'cy': 30}"],["shares(5, ['a', 'b'])","{'a': 3, 'b': 2}"],["sum(shares(1001, ['a', 'b', 'c', 'd']).values())","1001"]],
h:["base, extra = divmod(amount, len(people))."],
sol:R`def shares(amount, people):
    base, extra = divmod(amount, len(people))
    return {p: base + (1 if i < extra else 0) for i, p in enumerate(people)}`,
why:`Money in integer cents with a clear leftover rule never "loses" a cent.`,
w:["amount / 3 as a float (33.333…).","Integer division plus the remainder handed out.",["divmod","Give extras to the first few"],"Shares that add up to 99 instead of 100."]});

P({id:"lo13",tp:"lld",c:"lld.movie",t:"Draw the seat map",d:"E",pr:1,p:`Rows are letters from A, seats are numbered from 1. Write <code>seat_map(rows, cols, booked)</code> returning a list of strings, one per row, with "X" for a booked seat and "." for a free one. booked is a list of labels like "A1" or "B10".`,
sig:"seat_map(rows, cols, booked)",st:R`def seat_map(rows, cols, booked):
    pass`,
T:[["seat_map(2, 3, ['A1', 'B3'])","['X..', '..X']"],["seat_map(1, 12, ['A10', 'A12'])","['.........X.X']"],["seat_map(2, 2, [])","['..', '..']"]],
h:["label = chr(ord('A') + r) + str(c + 1)."],
sol:R`def seat_map(rows, cols, booked):
    taken = set(booked)
    return ["".join("X" if chr(ord("A") + r) + str(c + 1) in taken else "." for c in range(cols))
            for r in range(rows)]`,
why:`Turning labels into a set makes each seat check O(1).`,
w:["Parse every label for every seat.","Build the label for each seat and look it up.",["Set of booked labels","Label per seat","X or ."],"Parsing 'A10' as row A seat 1."]});

P({id:"lo14",tp:"lld",c:"lld.ratelimiter",t:"Fixed-window rate limiting",d:"E",pr:1,p:`Requests arrive at times <code>times</code> (sorted, in seconds). Time is split into windows [0, w), [w, 2w), ... and each window allows the first <code>limit</code> requests. Write <code>fixed_window(times, limit, w)</code> returning a list of booleans.`,
sig:"fixed_window(times, limit, w)",st:R`def fixed_window(times, limit, w):
    pass`,
T:[["fixed_window([0, 1, 2, 3], 2, 10)","[True, True, False, False]"],["fixed_window([9, 9, 10, 10], 2, 10)","[True, True, True, True]"],["fixed_window([], 1, 5)","[]"],["fixed_window([0, 5, 5, 11], 1, 5)","[True, True, False, True]"]],
h:["window = t // w; count per window in a dict."],
sol:R`def fixed_window(times, limit, w):
    counts, out = {}, []
    for t in times:
        k = t // w
        counts[k] = counts.get(k, 0) + 1
        out.append(counts[k] <= limit)
    return out`,
why:`Test 2 shows the weakness: 4 requests in 2 seconds pass because they straddle a window boundary.`,
w:["-","Count requests per window number.",["Window = t // w","Count","Allow while count ≤ limit"],"Counting rejected requests isn't a bug here, but the boundary burst is."]});

P({id:"lo15",tp:"lld",c:"lld.logger",t:"Filter log lines by level",d:"E",pr:1,p:`Lines look like <code>"[LEVEL] message"</code> with levels DEBUG &lt; INFO &lt; WARNING &lt; ERROR. Write <code>at_least(lines, level)</code> returning the lines whose level is at least <code>level</code>, in order.`,
sig:"at_least(lines, level)",st:R`def at_least(lines, level):
    pass`,
T:[["at_least(['[DEBUG] a', '[INFO] b', '[ERROR] c'], 'INFO')","['[INFO] b', '[ERROR] c']"],["at_least(['[WARNING] w', '[INFO] i'], 'ERROR')","[]"],["at_least([], 'DEBUG')","[]"]],
h:["RANK = {'DEBUG': 10, 'INFO': 20, 'WARNING': 30, 'ERROR': 40}.","The level is between '[' and ']'."],
sol:R`RANK = {"DEBUG": 10, "INFO": 20, "WARNING": 30, "ERROR": 40}

def at_least(lines, level):
    return [l for l in lines if RANK[l[1:l.index("]")]] >= RANK[level]]`,
why:`Levels are ordered numbers, not just labels: that's what makes thresholds work.`,
w:["Compare level names as strings ('ERROR' < 'INFO' alphabetically!).","Map names to numbers.",["Parse the level","Compare ranks"],"Alphabetical comparison of level names."]});

P({id:"lo16",tp:"lld",c:"lld.atm",t:"PIN attempts",d:"E",pr:1,p:`Write <code>check_pin(entries, correct, max_tries=3)</code>: go through the entered PINs; return "ok" at the first correct one, "retained" as soon as max_tries wrong entries have been made (the card is kept), or "waiting" if the entries run out first.`,
sig:"check_pin(entries, correct, max_tries=3)",st:R`def check_pin(entries, correct, max_tries=3):
    pass`,
T:[["check_pin(['1111', '1234'], '1234')","'ok'"],["check_pin(['1', '2', '3', '1234'], '1234')","'retained'"],["check_pin(['1'], '1234')","'waiting'"],["check_pin([], '1234')","'waiting'"]],
h:["Count wrong entries; check the limit right after each wrong one."],
sol:R`def check_pin(entries, correct, max_tries=3):
    wrong = 0
    for e in entries:
        if e == correct:
            return "ok"
        wrong += 1
        if wrong >= max_tries:
            return "retained"
    return "waiting"`,
why:`The 4th entry in test 2 is never checked: after 3 wrong tries the card is already gone.`,
w:["Unlimited tries.","Count wrong attempts and stop at the limit.",["Correct → ok","Wrong → count","Limit → retained"],"Accepting the right PIN after the card should have been retained."]});

P({id:"lo17",tp:"lld",c:"lld.notify",t:"Fill in a template",d:"E",pr:1,p:`Templates use <code>{{name}}</code> placeholders. Write <code>render(template, data)</code> replacing each placeholder with <code>str(data[name])</code>, or with an empty string if the name is missing.`,
sig:"render(template, data)",st:R`import re

def render(template, data):
    pass`,
T:[["render('Hi {{name}}, your order {{id}} shipped', {'name': 'Ann', 'id': 42})","'Hi Ann, your order 42 shipped'"],["render('Hello {{name}}!', {})","'Hello !'"],["render('no placeholders', {'x': 1})","'no placeholders'"],["render('{{a}}{{a}}', {'a': 'z'})","'zz'"]],
h:["re.sub(r'\\{\\{(\\w+)\\}\\}', lambda m: str(data.get(m.group(1), '')), template)."],
sol:R`import re

def render(template, data):
    return re.sub(r"\{\{(\w+)\}\}", lambda m: str(data.get(m.group(1), "")), template)`,
why:`One template per channel and language, filled with the same data, keeps channel code simple.`,
w:["str.replace for each known key (misses unknown placeholders).","One regex with a replacement function.",["Find {{name}}","Look it up","Default to ''"],"Leaving '{{name}}' visible to the user."]});

P({id:"lo18",tp:"lld",c:"lld.lru",t:"Trace an LRU cache",d:"E",pr:1,p:`Simulate an LRU cache with <code>capacity</code>. Ops are <code>("put", k, v)</code> and <code>("get", k)</code>. A get returns the value (or −1) and marks the key as recently used; a put adds or updates the key, marks it recently used, and evicts the least recently used key if the cache is over capacity. Write <code>lru_trace(capacity, ops)</code> returning the results of the gets.`,
sig:"lru_trace(capacity, ops)",st:R`from collections import OrderedDict

def lru_trace(capacity, ops):
    pass`,
T:[["lru_trace(2, [('put', 'a', 1), ('put', 'b', 2), ('get', 'a'), ('put', 'c', 3), ('get', 'b'), ('get', 'c')])","[1, -1, 3]"],["lru_trace(1, [('put', 'a', 1), ('put', 'a', 5), ('get', 'a')])","[5]"],["lru_trace(2, [('get', 'z')])","[-1]"],["lru_trace(2, [('put', 'a', 1), ('put', 'b', 2), ('put', 'a', 9), ('put', 'c', 3), ('get', 'b'), ('get', 'a')])","[-1, 9]"]],
h:["OrderedDict: move_to_end(k) on every use; popitem(last=False) evicts."],
sol:R`from collections import OrderedDict

def lru_trace(capacity, ops):
    d, out = OrderedDict(), []
    for op in ops:
        if op[0] == "get":
            if op[1] in d:
                d.move_to_end(op[1])
                out.append(d[op[1]])
            else:
                out.append(-1)
        else:
            d[op[1]] = op[2]
            d.move_to_end(op[1])
            if len(d) > capacity:
                d.popitem(last=False)
    return out`,
why:`Test 4: updating a counts as a use, so b is evicted, not a.`,
w:["A list scanned on every get (O(n)).","OrderedDict keeps usage order in O(1).",["get: move to end","put: set, move to end","Evict from the front"],"Not refreshing the order on an update."]});

P({id:"lo19",tp:"lld",c:"lld.composite",t:"Price a menu tree",d:"E",pr:1,p:`A menu node is either an item <code>(name, price)</code> or a group <code>(name, [children])</code>. Write <code>total(node)</code> returning the price of everything under it.`,
sig:"total(node)",st:R`def total(node):
    pass`,
T:[["total(('coffee', 3))","3"],["total(('combo', [('burger', 5), ('fries', 2)]))","7"],["total(('menu', [('drinks', [('tea', 2), ('juice', 3)]), ('cake', 4), ('empty', [])]))","9"]],
h:["If the second part is a list, sum total(child) over it; otherwise it's a price."],
sol:R`def total(node):
    name, rest = node
    if isinstance(rest, list):
        return sum(total(child) for child in rest)
    return rest`,
why:`Items and groups answer the same question, so nesting works to any depth.`,
w:["Loops nested as deep as you expect the menu to go.","Recursion: a group's total is its children's totals.",["Item → price","Group → sum of children"],"An empty group should be 0, not an error."]});

P({id:"lo20",tp:"lld",c:"lld.chess",t:"Knight moves",d:"E",pr:1,p:`Squares are named "a1" to "h8" (file letter, rank number). Write <code>knight_moves(square)</code> returning the sorted list of squares a knight can reach from it on an empty board.`,
sig:"knight_moves(square)",st:R`def knight_moves(square):
    pass`,
T:[["knight_moves('b1')","['a3', 'c3', 'd2']"],["knight_moves('d4')","['b3', 'b5', 'c2', 'c6', 'e2', 'e6', 'f3', 'f5']"],["len(knight_moves('h8'))","2"]],
h:["f = ord(square[0]) − ord('a'), r = int(square[1]) − 1; jumps (±1, ±2) and (±2, ±1).","Keep squares with 0 ≤ f, r < 8."],
sol:R`def knight_moves(square):
    f, r = ord(square[0]) - ord("a"), int(square[1]) - 1
    out = []
    for df, dr in [(1, 2), (2, 1), (2, -1), (1, -2), (-1, -2), (-2, -1), (-2, 1), (-1, 2)]:
        nf, nr = f + df, r + dr
        if 0 <= nf < 8 and 0 <= nr < 8:
            out.append(chr(ord("a") + nf) + str(nr + 1))
    return sorted(out)`,
why:`A list of offset vectors replaces eight hand-written cases, and the same trick works for every piece.`,
w:["Write out each of the 8 cases.","Loop over offset vectors and stay on the board.",["Square → coordinates","Apply offsets","Back to names"],"Off-by-one between rank '1' and row 0."]});

P({id:"lo21",tp:"lld",c:"lld.hotel",t:"Which nights does a stay use?",d:"E",pr:1,p:`Dates are ISO strings like "2024-03-10". Write <code>nights(check_in, check_out)</code> returning the list of nights (as ISO dates) a stay uses: from check_in up to but not including check_out.`,
sig:"nights(check_in, check_out)",st:R`from datetime import date, timedelta

def nights(check_in, check_out):
    pass`,
T:[["nights('2024-03-10', '2024-03-13')","['2024-03-10', '2024-03-11', '2024-03-12']"],["nights('2024-02-28', '2024-03-02')","['2024-02-28', '2024-02-29', '2024-03-01']"],["nights('2024-05-01', '2024-05-01')","[]"]],
h:["d = date.fromisoformat(check_in); step with timedelta(days=1) while d < end."],
sol:R`from datetime import date, timedelta

def nights(check_in, check_out):
    d, end = date.fromisoformat(check_in), date.fromisoformat(check_out)
    out = []
    while d < end:
        out.append(d.isoformat())
        d += timedelta(days=1)
    return out`,
why:`The check-out day isn't a night you sell: half-open ranges again. Test 2 crosses a leap day.`,
w:["String arithmetic on the day number (breaks at month ends).","Real dates with timedelta.",["Parse","Step one day at a time","Stop before check-out"],"Including the check-out date."]});

// ---------- Core (Medium) ----------
P({id:"lo22",tp:"lld",c:"lld.composition",t:"A notifier assembled from parts",d:"M",pr:2,p:`Write small part classes and compose them: formatters <code>Upper()</code> and <code>Prefix(p)</code> with <code>format(text)</code>; senders <code>ListSender()</code> (keeps a list <code>sent</code>) and <code>CountingSender(inner)</code> (counts calls in <code>count</code> and forwards to inner). Then <code>Notifier(formatters, sender)</code> whose <code>notify(text)</code> runs the text through every formatter in order and sends the result.`,
sig:"Notifier",st:R`class Upper:
    pass

class Prefix:
    pass

class ListSender:
    pass

class CountingSender:
    pass

class Notifier:
    pass`,
setup:R`def demo():
    inbox = ListSender()
    counter = CountingSender(inbox)
    n = Notifier([Prefix("[shop] "), Upper()], counter)
    n.notify("order shipped")
    n.notify("thanks")
    return inbox.sent, counter.count`,
T:[["demo()","(['[SHOP] ORDER SHIPPED', '[SHOP] THANKS'], 2)"],["(lambda s: (Notifier([], s).notify('plain'), s.sent)[1])(ListSender())","['plain']"],["(lambda s: (Notifier([Upper(), Prefix('> ')], s).notify('hi'), s.sent)[1])(ListSender())","['> HI']"]],
h:["Notifier keeps the list of formatters and the sender it was given.","for f in self.formatters: text = f.format(text); self.sender.send(text)."],
sol:R`class Upper:
    def format(self, text): return text.upper()

class Prefix:
    def __init__(self, p): self.p = p
    def format(self, text): return self.p + text

class ListSender:
    def __init__(self): self.sent = []
    def send(self, text): self.sent.append(text)

class CountingSender:
    def __init__(self, inner): self.inner, self.count = inner, 0
    def send(self, text):
        self.count += 1
        self.inner.send(text)

class Notifier:
    def __init__(self, formatters, sender):
        self.formatters, self.sender = formatters, sender
    def notify(self, text):
        for f in self.formatters:
            text = f.format(text)
        self.sender.send(text)`,
why:`Order of parts changes the result (tests 1 and 3), and no subclass was needed for any combination.`,
w:["UpperPrefixedCountingNotifier and friends: one subclass per combination.","Small parts, combined at construction.",["Formatter parts","Sender parts (one wraps another)","Notifier runs them"],"Hard-coding which formatters a notifier uses."]});

P({id:"lo23",tp:"lld",c:"lld.strategy",t:"Rank products by a chosen strategy",d:"M",pr:2,p:`Products are dicts with name, price, rating and sold. Write <code>rank(products, strategy)</code> returning names in order for strategy "cheapest" (price ascending), "rating" (rating descending), "popular" (sold descending) or "value" (rating / price descending). Ties always go by name. Unknown strategies raise <code>ValueError</code>. Keep the strategies in a dict of key functions.`,
sig:"rank(products, strategy)",st:R`def rank(products, strategy):
    pass`,
setup:R`PS = [{"name": "pen", "price": 2, "rating": 4.0, "sold": 500}, {"name": "pad", "price": 4, "rating": 4.5, "sold": 120},
      {"name": "ink", "price": 10, "rating": 4.5, "sold": 120}, {"name": "cap", "price": 2, "rating": 3.0, "sold": 50}]

def err(f):
    try:
        f()
        return "no error"
    except Exception as e:
        return type(e).__name__`,
T:[["rank(PS, 'cheapest')","['cap', 'pen', 'pad', 'ink']"],["rank(PS, 'rating')","['ink', 'pad', 'pen', 'cap']"],["rank(PS, 'popular')","['pen', 'ink', 'pad', 'cap']"],["rank(PS, 'value')","['pen', 'cap', 'pad', 'ink']"],["err(lambda: rank(PS, 'random'))","'ValueError'"]],
h:["KEYS = {'cheapest': lambda p: (p['price'], p['name']), 'rating': lambda p: (−p['rating'], p['name']), ...}."],
sol:R`KEYS = {
    "cheapest": lambda p: (p["price"], p["name"]),
    "rating": lambda p: (-p["rating"], p["name"]),
    "popular": lambda p: (-p["sold"], p["name"]),
    "value": lambda p: (-p["rating"] / p["price"], p["name"]),
}

def rank(products, strategy):
    if strategy not in KEYS:
        raise ValueError("unknown strategy: " + strategy)
    return [p["name"] for p in sorted(products, key=KEYS[strategy])]`,
why:`Each strategy is just a key function; adding "newest" is one line.`,
w:["An if/elif per strategy inside rank().","A dict of key functions.",["Look up the key","Sort","Return names"],"Forgetting the name tie-break gives unstable results."]});

P({id:"lo24",tp:"lld",c:"lld.adapter",t:"Normalise three payment providers",d:"M",pr:2,p:`Three providers report payments differently:<ul><li>"alpha": <code>{"status": "succeeded" | "failed", "amount": 12.5, "id": "a1"}</code> (amount in units)</li><li>"beta": <code>{"result": 1 | 0, "value_cents": 1250, "txn": "b7"}</code></li><li>"gamma": a tuple <code>("OK" | "ERR", "12.50", "g3")</code> (amount as text)</li></ul>Write <code>normalize(provider, response)</code> returning <code>(ok, amount_cents, ref)</code>, with one small adapter function per provider in a dict. Unknown providers raise <code>ValueError</code>.`,
sig:"normalize(provider, response)",st:R`def normalize(provider, response):
    pass`,
T:[["normalize('alpha', {'status': 'succeeded', 'amount': 12.5, 'id': 'a1'})","(True, 1250, 'a1')"],["normalize('beta', {'result': 0, 'value_cents': 1250, 'txn': 'b7'})","(False, 1250, 'b7')"],["normalize('gamma', ('OK', '0.10', 'g3'))","(True, 10, 'g3')"],["normalize('alpha', {'status': 'failed', 'amount': 19.99, 'id': 'a2'})","(False, 1999, 'a2')"]],
h:["Convert units to cents with round(x * 100), not int(x * 100): 19.99 * 100 is 1998.9999…","ADAPTERS = {'alpha': lambda r: (...), ...}."],
sol:R`ADAPTERS = {
    "alpha": lambda r: (r["status"] == "succeeded", round(r["amount"] * 100), r["id"]),
    "beta": lambda r: (r["result"] == 1, r["value_cents"], r["txn"]),
    "gamma": lambda r: (r[0] == "OK", round(float(r[1]) * 100), r[2]),
}

def normalize(provider, response):
    if provider not in ADAPTERS:
        raise ValueError("unknown provider: " + provider)
    return ADAPTERS[provider](response)`,
setup:R`def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
why:`The rest of the app sees one shape; a fourth provider is one more adapter.`,
w:["if provider == ... branches scattered through checkout code.","One adapter per provider, all returning the same shape.",["One adapter each","Convert to cents","Same tuple out"],"int(19.99 * 100) gives 1998."]});
