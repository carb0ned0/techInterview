// Build-ups for the low-level design lessons (part 2: the classic design problems). Each series
// takes a familiar system somewhere the single problems don't: a new feature, a new constraint.

SER("blld.parking", {c:"lld.parking", tp:"lld", sn:"An EV charging garage"}, [
{id:"blld-parking-1",d:"E",t:"How long will the car charge?",p:`Write <code>minutes_to_charge(kwh, kw)</code>: the whole minutes needed to put <code>kwh</code> into a car on a charger of <code>kw</code> kilowatts, rounded up.`,
sig:"minutes_to_charge(kwh, kw)",st:R`import math

def minutes_to_charge(kwh, kw):
    pass`,
T:[["minutes_to_charge(50, 50)","60"],["minutes_to_charge(10, 7)","86"],["minutes_to_charge(0, 22)","0"]],
h:["math.ceil(kwh / kw * 60)."],
sol:R`import math

def minutes_to_charge(kwh, kw):
    return math.ceil(kwh / kw * 60)`,
w:["-","Energy / power = time.",["Hours = kWh / kW","× 60, round up"],"Rounding down: the car leaves short of charge."]},
{id:"blld-parking-2",d:"M",t:"Assign cars to chargers",p:`Cars arrive as <code>(arrive_minute, plate, kwh)</code>, sorted by arrival; chargers is a list of kW ratings. Write <code>schedule(cars, chargers)</code>: when a car arrives it takes the fastest charger that is free (ties: lowest index). If none is free, it waits for the charger that frees up first (ties: the fastest, then lowest index). Return a dict plate → <code>(charger_index, start, end)</code>. Cars are served in arrival order.`,
sig:"schedule(cars, chargers)",st:R`def schedule(cars, chargers):
    pass`,
setup:R`CARS = [(0, "EV1", 50), (5, "EV2", 20), (10, "EV3", 30), (12, "EV4", 10)]`,
T:[["schedule(CARS, [50, 22])","{'EV1': (0, 0, 60), 'EV2': (1, 5, 60), 'EV3': (0, 60, 96), 'EV4': (1, 60, 88)}"],["schedule([(0, 'A', 11)], [7, 11, 11])","{'A': (1, 0, 60)}"],["schedule([], [50])","{}"]],
h:["free_at = [0] * len(chargers).","free = [i for i in range(n) if free_at[i] <= arrive]; pick max by (kW, −i). Otherwise t = min(free_at) and pick among those free at t."],
sol:R`def schedule(cars, chargers):
    free_at = [0] * len(chargers)
    plan = {}
    for arrive, plate, kwh in cars:
        free = [i for i in range(len(chargers)) if free_at[i] <= arrive]
        if not free:
            t = min(free_at)
            free = [i for i in range(len(chargers)) if free_at[i] == t]
        i = max(free, key=lambda i: (chargers[i], -i))
        start = max(arrive, free_at[i])
        end = start + minutes_to_charge(kwh, chargers[i])
        free_at[i] = end
        plan[plate] = (i, start, end)
    return plan`,
w:["Give every car the first charger in the list.","Track when each charger frees up.",["Free chargers now?","Else the earliest to free","Fastest wins ties","Record start and end"],"Starting a waiting car at its arrival time instead of when the charger frees."]},
{id:"blld-parking-3",d:"M",t:"Charging bills with idle fees",p:`Write <code>invoice(cars, chargers, leaves, price, idle_per_min, grace=10)</code>: leaves maps plate → the minute the driver comes back. Each car pays kwh × price plus idle_per_min for every minute between charging ending and the driver's return beyond the grace minutes. (A valet unplugs finished cars, so they never block a charger.) Return plate → cost rounded to 2 decimals.`,
sig:"invoice(cars, chargers, leaves, price, idle_per_min, grace=10)",st:R`def invoice(cars, chargers, leaves, price, idle_per_min, grace=10):
    pass`,
T:[["invoice(CARS, [50, 22], {'EV1': 60, 'EV2': 200, 'EV3': 90, 'EV4': 120}, 0.4, 0.5)","{'EV1': 20.0, 'EV2': 73.0, 'EV3': 12.0, 'EV4': 15.0}"],["invoice([(0, 'A', 10)], [10], {'A': 65}, 0.3, 1)","{'A': 3.0}"],["invoice([(0, 'A', 10)], [10], {'A': 71}, 0.3, 1)","{'A': 4.0}"]],
h:["idle = max(0, leaves[plate] − end − grace)."],
sol:R`def invoice(cars, chargers, leaves, price, idle_per_min, grace=10):
    plan = schedule(cars, chargers)
    out = {}
    for arrive, plate, kwh in cars:
        end = plan[plate][2]
        idle = max(0, leaves[plate] - end - grace)
        out[plate] = round(kwh * price + idle * idle_per_min, 2)
    return out`,
w:["Recompute the schedule logic inside the billing code.","Reuse schedule(), then price energy and idle time.",["Get each car's end","Idle minutes after grace","Energy + idle"],"Charging idle time from arrival instead of from the end of charging."]}]);

SER("blld.library", {c:"lld.library", tp:"lld", sn:"Searching the catalogue"}, [
{id:"blld-library-1",d:"E",t:"Split a title into words",p:`Write <code>tokenize(title)</code>: lower-case the title, treat anything that isn't a letter or digit as a separator, and return the list of words.`,
sig:"tokenize(title)",st:R`import re

def tokenize(title):
    pass`,
T:[["tokenize('Harry Potter & the Goblet of Fire')","['harry', 'potter', 'the', 'goblet', 'of', 'fire']"],["tokenize(\"Ender's Game (1985)\")","['ender', 's', 'game', '1985']"],["tokenize('  ')","[]"]],
h:["re.findall(r'[a-z0-9]+', title.lower())."],
sol:R`import re

def tokenize(title):
    return re.findall(r"[a-z0-9]+", title.lower())`,
w:["title.split(' ') keeps punctuation and capitals.","A regex for runs of letters and digits.",["Lower-case","Find word runs"],"'Potter' and 'potter' becoming different words."]},
{id:"blld-library-2",d:"M",t:"Index the library's titles",p:`Write <code>build_index(books)</code>, where books maps id → title, returning a dict word → sorted list of book ids whose title contains that word (each id once per word).`,
sig:"build_index(books)",st:R`def build_index(books):
    pass`,
setup:R`BOOKS = {1: "Harry Potter and the Philosopher's Stone", 2: "The Hobbit", 3: "Harry Potter and the Chamber of Secrets",
         4: "Dune", 5: "The Stone Diaries", 6: "Harriet the Spy"}`,
T:[["build_index(BOOKS)['harry']","[1, 3]"],["build_index(BOOKS)['the']","[1, 2, 3, 5, 6]"],["[build_index(BOOKS).get('stone'), build_index({1: 'a a a'})]","[[1, 5], {'a': [1]}]"]],
h:["index.setdefault(word, set()).add(book_id), then sort each set."],
sol:R`def build_index(books):
    index = {}
    for book_id, title in books.items():
        for word in tokenize(title):
            index.setdefault(word, set()).add(book_id)
    return {w: sorted(ids) for w, ids in index.items()}`,
w:["Scan every title for every search.","Map each word to the books containing it, once.",["Tokenize each title","Add the id per word","Sort"],"Listing a book twice because a word repeats in its title."]},
{id:"blld-library-3",d:"M",t:"Search as you type",p:`Write <code>search(index, query)</code>: every query word must match (AND). All words but the last must match exactly; the last one may be a prefix (so people can search as they type). Return the sorted list of ids. An empty query returns [].`,
sig:"search(index, query)",st:R`def search(index, query):
    pass`,
T:[["search(build_index(BOOKS), 'harry pot')","[1, 3]"],["search(build_index(BOOKS), 'har')","[1, 3, 6]"],["[search(build_index(BOOKS), 'the sto'), search(build_index(BOOKS), 'hobbit dune'), search(build_index(BOOKS), '')]","[[1, 5], [], []]"]],
h:["For the last word, union the ids of every index key that startswith it.","Intersect sets word by word."],
sol:R`def search(index, query):
    words = tokenize(query)
    if not words:
        return []
    result = None
    for i, w in enumerate(words):
        if i == len(words) - 1:
            ids = set()
            for key, vals in index.items():
                if key.startswith(w):
                    ids.update(vals)
        else:
            ids = set(index.get(w, []))
        result = ids if result is None else result & ids
    return sorted(result)`,
w:["Substring search over every title.","Intersect posting lists; prefix only for the last word.",["Exact words","Prefix for the last","Intersect"],"OR instead of AND: 'hobbit dune' would match both books."]}]);

SER("blld.vending", {c:"lld.vending", tp:"lld", sn:"Running a vending machine for a day"}, [
{id:"blld-vending-1",d:"E",t:"Make change from the coin box",p:`The machine holds coins: <code>box</code> maps coin value (cents) → count. Write <code>make_change(box, amount)</code>: give change greedily, largest coins first, never using more coins than the box has. Return a dict coin → count used (only coins actually used), or None if greedy can't make the exact amount. Don't change box.`,
sig:"make_change(box, amount)",st:R`def make_change(box, amount):
    pass`,
T:[["make_change({25: 4, 10: 5, 5: 5}, 65)","{25: 2, 10: 1, 5: 1}"],["make_change({25: 1, 10: 0, 5: 1}, 15)","None"],["[make_change({25: 2}, 0), make_change({10: 3, 5: 0}, 25)]","[{}, None]"]],
h:["for coin in sorted(box, reverse=True): n = min(box[coin], amount // coin)."],
sol:R`def make_change(box, amount):
    used = {}
    for coin in sorted(box, reverse=True):
        n = min(box[coin], amount // coin)
        if n:
            used[coin] = n
            amount -= n * coin
    return used if amount == 0 else None`,
w:["Assume the machine has unlimited coins.","Greedy within the coins actually in the box.",["Largest first","Cap by stock","Fail if anything is left"],"Handing out a coin the box doesn't have."]},
{id:"blld-vending-2",d:"M",t:"One purchase, all or nothing",p:`Write <code>buy(stock, prices, box, item, coins)</code>. The customer inserts <code>coins</code> (a list; a coin can have a value that the box doesn't list yet). If the item is unknown or sold out, or the coins don't cover the price, or change can't be made, return <code>("refund", coins)</code> and change nothing. Otherwise add the inserted coins to the box first (they can be used for change), take the change out, take one item out of stock, and return <code>("ok", sorted change coins, largest first)</code>.`,
sig:"buy(stock, prices, box, item, coins)",st:R`def buy(stock, prices, box, item, coins):
    pass`,
setup:R`def machine():
    return {"cola": 2, "gum": 0}, {"cola": 65, "gum": 30}, {25: 0, 10: 1, 5: 0}

def run(purchases):
    stock, prices, box = machine()
    out = [buy(stock, prices, box, it, cs) for it, cs in purchases]
    return out, stock, box`,
T:[["run([('cola', [25, 25, 25])])","([('ok', [10])], {'cola': 1, 'gum': 0}, {25: 3, 10: 0, 5: 0})"],["run([('cola', [25, 25, 25, 25])])","([('ok', [25, 10])], {'cola': 1, 'gum': 0}, {25: 3, 10: 0, 5: 0})"],["run([('gum', [25, 5]), ('cola', [25, 25]), ('cola', [25, 25, 10, 5])])","([('refund', [25, 5]), ('refund', [25, 25]), ('ok', [])], {'cola': 1, 'gum': 0}, {25: 2, 10: 2, 5: 1})"]],
h:["Work on a copy of the box with the inserted coins added; only commit it if make_change succeeds.","Change list: [coin for coin, n in sorted(used.items(), reverse=True) for _ in range(n)]."],
sol:R`def buy(stock, prices, box, item, coins):
    paid = sum(coins)
    if item not in prices or stock.get(item, 0) == 0 or paid < prices[item]:
        return ("refund", coins)
    trial = dict(box)
    for c in coins:
        trial[c] = trial.get(c, 0) + 1
    used = make_change(trial, paid - prices[item])
    if used is None:
        return ("refund", coins)
    for c, n in used.items():
        trial[c] -= n
    box.clear()
    box.update(trial)
    stock[item] -= 1
    return ("ok", [c for c, n in sorted(used.items(), reverse=True) for _ in range(n)])`,
w:["Take the item, then discover you can't give change.","Check everything on a trial copy, then commit.",["Validate item and payment","Trial box with inserted coins","Make change","Commit"],"Selling the item and keeping the money when change fails."]},
{id:"blld-vending-3",d:"M",t:"A vending machine's daily report",p:`Write <code>day_report(purchases)</code>, which runs the purchases on a fresh machine (from <code>machine()</code>) and returns <code>{"sold": {item: count}, "refunds": n, "revenue": cents, "box_total": cents in the box}</code>. Revenue is the price of every item sold.`,
sig:"day_report(purchases)",st:R`def day_report(purchases):
    pass`,
T:[["day_report([('cola', [25, 25, 25]), ('cola', [25, 25, 10, 5]), ('cola', [25, 25, 25])])","{'sold': {'cola': 2}, 'refunds': 1, 'revenue': 130, 'box_total': 140}"],["day_report([('gum', [25, 5])])","{'sold': {}, 'refunds': 1, 'revenue': 0, 'box_total': 10}"],["day_report([])","{'sold': {}, 'refunds': 0, 'revenue': 0, 'box_total': 10}"]],
h:["Count results with status 'ok'; revenue += prices[item] for them."],
sol:R`def day_report(purchases):
    stock, prices, box = machine()
    sold, refunds, revenue = {}, 0, 0
    for item, coins in purchases:
        status, _ = buy(stock, prices, box, item, coins)
        if status == "ok":
            sold[item] = sold.get(item, 0) + 1
            revenue += prices[item]
        else:
            refunds += 1
    return {"sold": sold, "refunds": refunds, "revenue": revenue, "box_total": sum(c * n for c, n in box.items())}`,
w:["Keep separate counters inside buy().","Derive the report from buy()'s results.",["Fresh machine","Run purchases","Count and total"],"Counting inserted money as revenue: change goes back out."]}]);

SER("blld.locker", {c:"lld.locker", tp:"lld", sn:"Sizing lockers from parcel dimensions"}, [
{id:"blld-locker-1",d:"E",t:"Does the parcel fit, turned any way?",p:`Parcels and locker boxes are <code>(a, b, c)</code> dimensions. A parcel may be rotated. Write <code>fits(parcel, box)</code>: True if, after sorting both, every parcel side is ≤ the matching box side.`,
sig:"fits(parcel, box)",st:R`def fits(parcel, box):
    pass`,
T:[["fits((30, 10, 20), (15, 35, 25))","True"],["fits((40, 10, 10), (30, 30, 30))","False"],["fits((10, 10, 10), (10, 10, 10))","True"]],
h:["all(p <= b for p, b in zip(sorted(parcel), sorted(box)))."],
sol:R`def fits(parcel, box):
    return all(p <= b for p, b in zip(sorted(parcel), sorted(box)))`,
w:["Compare volumes (a long thin parcel has small volume but won't fit).","Sort both and compare side by side.",["Sort dimensions","Compare pairwise"],"Using volume alone."]},
{id:"blld-locker-2",d:"M",t:"The smallest box that fits",p:`Write <code>smallest_box(parcel, boxes)</code>, where boxes maps a box name → dimensions. Return the name of the box with the smallest volume that fits (ties: name), or None.`,
sig:"smallest_box(parcel, boxes)",st:R`def smallest_box(parcel, boxes):
    pass`,
setup:R`BOXES = {"S": (10, 30, 40), "M": (20, 30, 40), "L": (40, 40, 60), "TUBE": (10, 10, 90)}`,
T:[["[smallest_box(p, BOXES) for p in [(5, 5, 5), (15, 25, 35), (8, 8, 80), (50, 50, 50)]]","['TUBE', 'M', 'TUBE', None]"],["smallest_box((10, 30, 40), BOXES)","'S'"],["smallest_box((1, 1, 1), {})","None"]],
h:["Candidates: names whose box fits; min by (a*b*c, name)."],
sol:R`def smallest_box(parcel, boxes):
    ok = [n for n, d in boxes.items() if fits(parcel, d)]
    if not ok:
        return None
    return min(ok, key=lambda n: (boxes[n][0] * boxes[n][1] * boxes[n][2], n))`,
w:["Always the biggest box.","Smallest volume among the boxes that fit.",["Filter by fits","Min by volume, then name"],"Giving a short wide parcel the long thin tube."]},
{id:"blld-locker-3",d:"M",t:"Fill a locker station",p:`A station has a limited number of each box: <code>counts</code> maps box name → how many. Write <code>pack(parcels, boxes, counts)</code>: in order, give each parcel the smallest box type that fits and still has a free box. Return <code>(assignments, left)</code>: assignments is a list of box names (None for a parcel that couldn't be placed) and left maps each box name in <code>counts</code> (no others) → boxes still free.`,
sig:"pack(parcels, boxes, counts)",st:R`def pack(parcels, boxes, counts):
    pass`,
T:[["pack([(5, 5, 5), (6, 6, 6), (15, 25, 35)], BOXES, {'S': 1, 'M': 1, 'L': 1, 'TUBE': 0})","(['S', 'M', 'L'], {'S': 0, 'M': 0, 'L': 0, 'TUBE': 0})"],["pack([(50, 50, 50), (8, 8, 80)], BOXES, {'S': 3, 'M': 0, 'L': 1, 'TUBE': 1})","([None, 'TUBE'], {'S': 3, 'M': 0, 'L': 1, 'TUBE': 0})"],["pack([], BOXES, {'S': 2})","([], {'S': 2})"]],
h:["For each parcel call smallest_box on only the box types with free boxes left."],
sol:R`def pack(parcels, boxes, counts):
    left = dict(counts)
    out = []
    for p in parcels:
        available = {n: d for n, d in boxes.items() if left.get(n, 0) > 0}
        name = smallest_box(p, available)
        out.append(name)
        if name:
            left[name] -= 1
    return out, left`,
w:["Give up as soon as the best box type is full.","Fall back to the next size up that still has room.",["Filter to free box types","Reuse smallest_box","Count down"],"Changing the caller's counts dict."]}]);

SER("blld.elevator", {c:"lld.elevator", tp:"lld", sn:"Elevator rules: direction, boarding, energy"}, [
{id:"blld-elevator-1",d:"E",t:"Which way does the elevator go next?",p:`Write <code>next_direction(floor, direction, requests)</code> for a LOOK elevator: keep going in the current direction ("up" or "down") while some requested floor lies ahead; otherwise turn around if there are requests the other way; return "idle" when there are no requests (ignore a request for the current floor).`,
sig:"next_direction(floor, direction, requests)",st:R`def next_direction(floor, direction, requests):
    pass`,
T:[["next_direction(5, 'up', [7, 2])","'up'"],["next_direction(5, 'up', [2, 3])","'down'"],["[next_direction(5, 'down', [5]), next_direction(0, 'down', [9])]","['idle', 'up']"]],
h:["ahead = any(r > floor for r in requests) when going up."],
sol:R`def next_direction(floor, direction, requests):
    up = any(r > floor for r in requests)
    down = any(r < floor for r in requests)
    if direction == "up":
        return "up" if up else ("down" if down else "idle")
    return "down" if down else ("up" if up else "idle")`,
w:["Go towards the nearest request each time (starves far floors).","Continue while there's work ahead, then turn.",["Requests above / below","Prefer the current direction"],"Turning around while requests remain ahead."]},
{id:"blld-elevator-2",d:"M",t:"Boarding with a weight limit",p:`Write <code>board(load, capacity, queue)</code>: people board in queue order (each is a weight in kg) while they fit under capacity. Boarding is strictly first come, first served: if the next person doesn't fit, nobody behind them boards. Return <code>(new_load, boarded, still_waiting)</code>.`,
sig:"board(load, capacity, queue)",st:R`def board(load, capacity, queue):
    pass`,
T:[["board(0, 300, [80, 90, 100, 70])","(270, [80, 90, 100], [70])"],["board(250, 300, [60, 40])","(250, [], [60, 40])"],["board(0, 300, [])","(0, [], [])"]],
h:["Walk the queue; stop at the first person for whom load + w > capacity."],
sol:R`def board(load, capacity, queue):
    i = 0
    while i < len(queue) and load + queue[i] <= capacity:
        load += queue[i]
        i += 1
    return load, queue[:i], queue[i:]`,
w:["Let lighter people behind jump the queue.","Strict FIFO until someone doesn't fit.",["Walk in order","Stop at the first that doesn't fit"],"Skipping over the heavy person (unfair, and not what people expect)."]},
{id:"blld-elevator-3",d:"M",t:"Which stop order saves energy?",p:`Going up costs 3 per floor, going down 1 per floor, and each stop costs 2. Write <code>energy(start, stops)</code> for visiting stops in order, and <code>compare(start, requests)</code> returning <code>(best, fcfs_cost, look_cost)</code>, where FCFS visits requests in the given order and LOOK goes up first through the requests at or above start (ascending), then down through the rest (descending). best is "look" or "fcfs" (ties: "look").`,
sig:"energy(start, stops) / compare(start, requests)",st:R`def energy(start, stops):
    pass

def compare(start, requests):
    pass`,
T:[["energy(0, [3, 1])","15"],["compare(5, [2, 8, 6, 1, 9])","('look', 62, 30)"],["compare(5, [6, 7])","('look', 10, 10)"]],
h:["Each hop: 3 × floors up or 1 × floors down, plus 2 for the stop.","look order: sorted(r for r in requests if r >= start) + sorted((r for r in requests if r < start), reverse=True)."],
sol:R`def energy(start, stops):
    cost, cur = 0, start
    for f in stops:
        cost += 3 * (f - cur) if f > cur else (cur - f)
        cost += 2
        cur = f
    return cost

def compare(start, requests):
    look = sorted(r for r in requests if r >= start) + sorted((r for r in requests if r < start), reverse=True)
    fcfs_cost, look_cost = energy(start, requests), energy(start, look)
    return ("look" if look_cost <= fcfs_cost else "fcfs", fcfs_cost, look_cost)`,
w:["Assume up and down cost the same.","A cost model per hop, then compare orders.",["Cost per hop","Two orders","Pick the cheaper"],"Counting floors without the direction-dependent cost."]}]);

SER("blld.snake", {c:"lld.snake", tp:"lld", sn:"Designing a fair Snakes and Ladders board"}, [
{id:"blld-snake-1",d:"E",t:"Check a Snakes and Ladders board",p:`Write <code>problems(jumps, size)</code> for a board of squares 1..size with jumps (start → end). Return a sorted list of messages: <code>"S: start out of range"</code> if start isn't in 2..size−1, <code>"S: end out of range"</code> if end isn't in 1..size, <code>"S: goes nowhere"</code> if start == end, and <code>"S: chain"</code> if the end is itself the start of another jump (S is the start square).`,
sig:"problems(jumps, size)",st:R`def problems(jumps, size):
    pass`,
T:[["problems({3: 22, 27: 5}, 30)","[]"],["problems({30: 2, 1: 9, 4: 4, 6: 40}, 30)","['1: start out of range', '30: start out of range', '4: goes nowhere', '6: end out of range']"],["problems({3: 10, 10: 2}, 30)","['3: chain']"]],
h:["Check each rule separately and collect strings; sort at the end."],
sol:R`def problems(jumps, size):
    out = []
    for s, e in jumps.items():
        if not 2 <= s <= size - 1:
            out.append(str(s) + ": start out of range")
        if not 1 <= e <= size:
            out.append(str(s) + ": end out of range")
        if s == e:
            out.append(str(s) + ": goes nowhere")
        if e in jumps and e != s:
            out.append(str(s) + ": chain")
    return sorted(out)`,
w:["Trust the board designer.","Validate every jump against every rule.",["Range checks","Self loops","Chains"],"Flagging a self-loop as a chain too."]},
{id:"blld-snake-2",d:"M",t:"Squares a player can stand on",p:`Write <code>standable(jumps, size)</code>: the sorted list of squares a player can end a turn on, starting from 0 with rolls 1–6 (no overshoot past size; landing on a jump start moves you to its end, so jump starts are never standable).`,
sig:"standable(jumps, size)",st:R`def standable(jumps, size):
    pass`,
T:[["standable({2: 8, 5: 1}, 9)","[1, 3, 4, 6, 7, 8, 9]"],["len(standable({}, 20))","20"],["standable({2: 7, 3: 7, 4: 8, 5: 9, 6: 9}, 9)","[1, 7, 8, 9]"]],
h:["BFS from 0 over rolls 1..6; the landing square is jumps.get(n, n)."],
sol:R`def standable(jumps, size):
    seen, stack = {0}, [0]
    while stack:
        pos = stack.pop()
        for r in range(1, 7):
            n = pos + r
            if n > size:
                break
            n = jumps.get(n, n)
            if n not in seen:
                seen.add(n)
                stack.append(n)
    return sorted(seen - {0})`,
w:["Assume every square is reachable.","Graph search over squares.",["Start at 0","Try rolls 1–6","Follow jumps"],"Counting a ladder's bottom as a place you can stand."]},
{id:"blld-snake-3",d:"M",t:"Statistics over many games",p:`Write <code>stats(jumps, size, games)</code>: each game is one player's list of rolls, played from 0 with no overshoot, stopping when the player reaches size. Return <code>{"finished": n, "avg_rolls": average rolls used by finished games (rounded to 2, or None), "jump_uses": {start: times used}}</code>, counting jump uses across all games, finished or not.`,
sig:"stats(jumps, size, games)",st:R`def stats(jumps, size, games):
    pass`,
T:[["stats({3: 9, 8: 2}, 10, [[3, 1], [2, 6, 2], [1, 1]])","{'finished': 1, 'avg_rolls': 2.0, 'jump_uses': {3: 1, 8: 1}}"],["stats({}, 6, [[6], [3, 3], [5, 2, 1]])","{'finished': 3, 'avg_rolls': 2.0, 'jump_uses': {}}"],["stats({2: 5}, 5, [])","{'finished': 0, 'avg_rolls': None, 'jump_uses': {}}"]],
h:["Play each game: pos, used = 0, 0; for r in rolls: used += 1; move if pos + r <= size; count the jump; stop at size."],
sol:R`def stats(jumps, size, games):
    finished, total, uses = 0, 0, {}
    for rolls in games:
        pos = 0
        for used, r in enumerate(rolls, 1):
            if pos + r <= size:
                pos += r
                if pos in jumps:
                    uses[pos] = uses.get(pos, 0) + 1
                    pos = jumps[pos]
            if pos == size:
                finished += 1
                total += used
                break
    return {"finished": finished, "avg_rolls": round(total / finished, 2) if finished else None, "jump_uses": uses}`,
w:["Eyeball a few games.","Simulate many games and measure.",["Play each game","Count jump uses","Average finished games"],"Dividing by all games, including unfinished ones."]}]);

SER("blld.tictactoe", {c:"lld.tictactoe", tp:"lld", sn:"A general n-in-a-row game engine"}, [
{id:"blld-tictactoe-1",d:"E",t:"k in a row on any board",p:`The board is a list of equal-length strings ("X", "O", "."). Write <code>winners(board, k)</code>: the sorted list of players with at least k of their marks in a row horizontally, vertically or diagonally (either diagonal).`,
sig:"winners(board, k)",st:R`def winners(board, k):
    pass`,
T:[["winners(['XXXX.', 'OO...', '.....'], 4)","['X']"],["winners(['X..O', '.X.O', '..XO', '...O'], 3)","['O', 'X']"],["winners(['...', '...'], 2)","[]"]],
h:["For each cell and each direction (0,1), (1,0), (1,1), (1,−1), check the k cells starting there."],
sol:R`def winners(board, k):
    rows, cols = len(board), len(board[0]) if board else 0
    found = set()
    for r in range(rows):
        for c in range(cols):
            p = board[r][c]
            if p == ".":
                continue
            for dr, dc in [(0, 1), (1, 0), (1, 1), (1, -1)]:
                cells = [(r + i * dr, c + i * dc) for i in range(k)]
                if all(0 <= rr < rows and 0 <= cc < cols and board[rr][cc] == p for rr, cc in cells):
                    found.add(p)
    return sorted(found)`,
w:["Hard-code 3×3 lines.","Check k cells from every start in four directions.",["Each start cell","Four directions","All k match"],"Forgetting the anti-diagonal (1, −1)."]},
{id:"blld-tictactoe-2",d:"M",t:"A tic-tac-toe game with rules",p:`Write <code>Game(rows, cols, k)</code>. X moves first. <code>move(r, c)</code> places the current player's mark and returns "X wins", "O wins", "draw" (board full) or "next X"/"next O". It raises <code>ValueError</code> for a cell off the board, an occupied cell, or any move after the game ended. The error messages are exactly "off the board", "occupied" and "game over"; check for "game over" first.`,
sig:"Game(rows, cols, k)",st:R`class Game:
    pass`,
setup:R`def play(rows, cols, k, moves):
    g, out = Game(rows, cols, k), []
    for r, c in moves:
        try:
            out.append(g.move(r, c))
        except ValueError as e:
            out.append("error: " + str(e))
    return out`,
T:[["play(3, 3, 3, [(0, 0), (1, 0), (0, 1), (1, 1), (0, 2), (2, 2)])","['next O', 'next X', 'next O', 'next X', 'X wins', 'error: game over']"],["play(2, 2, 2, [(0, 0), (0, 0), (5, 5), (1, 1), (0, 1)])","['next O', 'error: occupied', 'error: off the board', 'next X', 'X wins']"],["play(1, 2, 2, [(0, 0), (0, 1)])","['next O', 'draw']"]],
h:["Store the board as a list of lists; reuse winners() on [''.join(row) for row in grid].","Keep self.over so later moves raise."],
sol:R`class Game:
    def __init__(self, rows, cols, k):
        self.grid = [["."] * cols for _ in range(rows)]
        self.k, self.turn, self.over, self.moves = k, "X", False, 0

    def move(self, r, c):
        if self.over:
            raise ValueError("game over")
        if not (0 <= r < len(self.grid) and 0 <= c < len(self.grid[0])):
            raise ValueError("off the board")
        if self.grid[r][c] != ".":
            raise ValueError("occupied")
        self.grid[r][c] = self.turn
        self.moves += 1
        if self.turn in winners(["".join(row) for row in self.grid], self.k):
            self.over = True
            return self.turn + " wins"
        if self.moves == len(self.grid) * len(self.grid[0]):
            self.over = True
            return "draw"
        self.turn = "O" if self.turn == "X" else "X"
        return "next " + self.turn`,
w:["Let callers pass the player and trust them.","The game owns turn order and rules.",["Validate the move","Place","Win, draw or next"],"Switching turns after an invalid move."]},
{id:"blld-tictactoe-3",d:"M",t:"Spot the winning moves",p:`Write <code>threats(board, k, player)</code>: the sorted list of empty cells <code>(r, c)</code> where player would win immediately by playing there. A simple bot can use this: win if you can, otherwise block the opponent's threats.`,
sig:"threats(board, k, player)",st:R`def threats(board, k, player):
    pass`,
T:[["threats(['XX.', 'OO.', '...'], 3, 'X')","[(0, 2)]"],["threats(['XX.', 'OO.', '...'], 3, 'O')","[(1, 2)]"],["threats(['X.X', '.O.', 'X.O'], 3, 'X')","[(0, 1), (1, 0)]"]],
h:["Try each empty cell: put the mark in a copy of the board and call winners()."],
sol:R`def threats(board, k, player):
    out = []
    for r, row in enumerate(board):
        for c, ch in enumerate(row):
            if ch == ".":
                trial = list(board)
                trial[r] = row[:c] + player + row[c + 1:]
                if player in winners(trial, k):
                    out.append((r, c))
    return out`,
w:["Special-case every line shape.","Try each move and reuse the win check.",["Each empty cell","Place in a copy","Check for a win"],"Modifying the board you were given."]}]);

SER("blld.splitwise", {c:"lld.splitwise", tp:"lld", sn:"A group expense ledger"}, [
{id:"blld-splitwise-1",d:"E",t:"Who owes what in a group",p:`Expenses are <code>(payer, amount_cents, participants)</code>, split equally among participants with leftover cents going to the first participants (one each). Write <code>balances(expenses)</code>: a dict person → net cents (positive: they are owed money; negative: they owe). Include everyone who appears.`,
sig:"balances(expenses)",st:R`def balances(expenses):
    pass`,
T:[["balances([('ann', 3000, ['ann', 'bo', 'cy'])])","{'ann': 2000, 'bo': -1000, 'cy': -1000}"],["balances([('ann', 1000, ['ann', 'bo', 'cy']), ('bo', 600, ['bo', 'cy'])])","{'ann': 666, 'bo': -33, 'cy': -633}"],["sum(balances([('a', 1001, ['a', 'b', 'c']), ('c', 7, ['a', 'b'])]).values())","0"]],
h:["bal[payer] += amount; each participant's share is subtracted from them.","base, extra = divmod(amount, len(participants))."],
sol:R`def balances(expenses):
    bal = {}
    for payer, amount, people in expenses:
        bal[payer] = bal.get(payer, 0) + amount
        base, extra = divmod(amount, len(people))
        for i, p in enumerate(people):
            bal[p] = bal.get(p, 0) - (base + (1 if i < extra else 0))
    return bal`,
w:["Track who owes whom for every pair.","One net number per person.",["Credit the payer","Debit each share","Shares sum exactly"],"Floats that leave a cent unaccounted for."]},
{id:"blld-splitwise-2",d:"M",t:"Shared expenses in several currencies",p:`Expenses are <code>(payer, amount, participants, currency)</code>; a 3-tuple means the base currency. <code>rates</code> maps currency → how many base cents one unit (cent) of it is worth. Write <code>balances_fx(expenses, rates)</code>: convert each amount to base cents with <code>round(amount * rate)</code> before splitting, then return each person's net cents, as <code>balances</code> does.`,
sig:"balances_fx(expenses, rates)",st:R`def balances_fx(expenses, rates):
    pass`,
T:[["balances_fx([('ann', 1000, ['ann', 'bo'], 'EUR')], {'EUR': 1.1})","{'ann': 550, 'bo': -550}"],["balances_fx([('ann', 1000, ['ann', 'bo']), ('bo', 2000, ['ann', 'bo'], 'JPY')], {'JPY': 0.0067})","{'ann': 493, 'bo': -493}"],["balances_fx([], {})","{}"]],
h:["Normalise each expense to (payer, base_amount, people) and call balances()."],
sol:R`def balances_fx(expenses, rates):
    base = []
    for e in expenses:
        if len(e) == 4:
            payer, amount, people, cur = e
            amount = round(amount * rates[cur])
        else:
            payer, amount, people = e
        base.append((payer, amount, people))
    return balances(base)`,
w:["Add up amounts in mixed currencies.","Convert first, then reuse the same balance logic.",["Detect currency","Convert to base cents","Reuse balances()"],"Converting after splitting, so rounding happens per person."]},
{id:"blld-splitwise-3",d:"M",t:"One person's expense statement",p:`Write <code>statement(expenses, person)</code> (base-currency expenses only): for each expense in order that involves person (as payer or participant), a line <code>(index, effect, running_total)</code> where effect is how that expense changed their balance in cents.`,
sig:"statement(expenses, person)",st:R`def statement(expenses, person):
    pass`,
T:[["statement([('ann', 900, ['ann', 'bo', 'cy']), ('bo', 400, ['bo', 'cy']), ('cy', 300, ['ann', 'cy'])], 'cy')","[(0, -300, -300), (1, -200, -500), (2, 150, -350)]"],["statement([('ann', 900, ['ann', 'bo', 'cy']), ('bo', 400, ['bo', 'cy'])], 'ann')","[(0, 600, 600)]"],["statement([('x', 5, ['x'])], 'nobody')","[]"]],
h:["effect = balances([expense]).get(person, 0); skip expenses that don't mention person."],
sol:R`def statement(expenses, person):
    out, running = [], 0
    for i, e in enumerate(expenses):
        if e[0] != person and person not in e[2]:
            continue
        effect = balances([e]).get(person, 0)
        running += effect
        out.append((i, effect, running))
    return out`,
w:["Recompute the whole history with special code.","Apply balances() to one expense at a time.",["Filter relevant expenses","Effect of each","Running total"],"Showing expenses the person had nothing to do with."]}]);

SER("blld.movie", {c:"lld.movie", tp:"lld", sn:"Cinema pricing and scheduling"}, [
{id:"blld-movie-1",d:"E",t:"Cinema ticket prices",p:`Write <code>price(row, hour, age)</code> in cents: rows A–C cost 800, D–H 1200, any later row 1000. Shows starting before 17:00 (hour &lt; 17) are 20% off; children under 12 then pay half of that. Round down to whole cents.`,
sig:"price(row, hour, age)",st:R`def price(row, hour, age):
    pass`,
T:[["[price('A', 20, 30), price('E', 20, 30), price('K', 20, 30)]","[800, 1200, 1000]"],["price('E', 14, 30)","960"],["price('E', 14, 8)","480"]],
h:["Compute base, then apply the matinee factor, then the child factor; int() at the end."],
sol:R`def price(row, hour, age):
    base = 800 if row <= "C" else (1200 if row <= "H" else 1000)
    if hour < 17:
        base = base * 80 // 100
    if age < 12:
        base = base // 2
    return base`,
w:["A lookup table for every combination.","Base price, then discounts in a fixed order.",["Row tier","Matinee","Child"],"Applying the child discount before the matinee rounding."]},
{id:"blld-movie-2",d:"M",t:"A ticket cart with a promotion",p:`Write <code>cart_total(tickets, promo=None)</code>, where tickets are <code>(row, hour, age)</code>. With promo "4for3", every group of 4 tickets gets its cheapest one free (sort prices high to low and make every 4th one free). Return the total in cents.`,
sig:"cart_total(tickets, promo=None)",st:R`def cart_total(tickets, promo=None):
    pass`,
T:[["cart_total([('E', 20, 30), ('E', 20, 8), ('A', 20, 30)])","2600"],["cart_total([('E', 20, 30), ('E', 20, 30), ('A', 20, 30), ('A', 20, 8)], '4for3')","3200"],["cart_total([('K', 14, 30)] * 9, '4for3')","5600"]],
h:["prices = sorted((price(*t) for t in tickets), reverse=True); free = prices[3::4]."],
sol:R`def cart_total(tickets, promo=None):
    prices = sorted((price(*t) for t in tickets), reverse=True)
    total = sum(prices)
    if promo == "4for3":
        total -= sum(prices[3::4])
    return total`,
w:["Give the most expensive ticket free.","Sort high to low; every 4th is the cheapest of its group.",["Price each ticket","Sort descending","Discount every 4th"],"Making the first ticket free instead of the cheapest in each group."]},
{id:"blld-movie-3",d:"M",t:"Schedule a cinema screen",p:`Write <code>schedule(open_, close, films, cleanup=15)</code>: one screen, times as "HH:MM", films a list of <code>(title, minutes)</code> shown in rotation. The first show starts at open_; each next show starts at the first quarter hour (:00, :15, :30, :45) at or after the previous end + cleanup. A show is only scheduled if it ends by close, and the day is over at the first film that doesn't fit, even if a shorter one comes next. Return a list of "HH:MM title" strings.`,
sig:"schedule(open_, close, films, cleanup=15)",st:R`def schedule(open_, close, films, cleanup=15):
    pass`,
T:[["schedule('10:00', '18:00', [('Dune', 155), ('Up', 96)])","['10:00 Dune', '13:00 Up', '15:00 Dune']"],["schedule('20:00', '23:00', [('Long', 200)])","[]"],["schedule('09:10', '12:00', [('Short', 40)])","['09:10 Short', '10:15 Short', '11:15 Short']"]],
h:["Work in minutes; next start = ceil((end + cleanup) / 15) * 15 = −(−x // 15) * 15.","Stop as soon as a show would end after close."],
sol:R`def to_min(s):
    h, m = s.split(":")
    return int(h) * 60 + int(m)

def schedule(open_, close, films, cleanup=15):
    t, end_of_day, out, i = to_min(open_), to_min(close), [], 0
    while films:
        title, length = films[i % len(films)]
        if t + length > end_of_day:
            break
        out.append("%02d:%02d %s" % (t // 60, t % 60, title))
        t = -(-(t + length + cleanup) // 15) * 15
        i += 1
    return out`,
w:["Hand-typed showtimes that drift as films change.","Generate from opening time, lengths and rules.",["Rotate films","Round up to the quarter hour","Stop at closing"],"Rounding the start down, so cleaning time is cut short."]}]);

SER("blld.ratelimiter", {c:"lld.ratelimiter", tp:"lld", sn:"Three more rate-limiting algorithms"}, [
{id:"blld-ratelimiter-1",d:"E",t:"Sliding window counter",p:`The sliding window counter estimates the last <code>window</code> seconds from two fixed windows: estimate = previous window's count × (fraction of the previous window still inside the sliding window) + current window's count. Write <code>sliding_counter(times, limit, window)</code> (times sorted, in seconds): allow a request if estimate &lt; limit, counting only allowed requests. Return the list of booleans.`,
sig:"sliding_counter(times, limit, window)",st:R`def sliding_counter(times, limit, window):
    pass`,
T:[["sliding_counter([0, 1, 2, 3], 3, 10)","[True, True, True, False]"],["sliding_counter([1, 2, 3, 11, 12, 18], 3, 10)","[True, True, True, True, False, True]"],["sliding_counter([], 1, 5)","[]"]],
h:["cur = t // window; overlap = 1 − (t % window) / window; estimate = counts.get(cur − 1, 0) * overlap + counts.get(cur, 0)."],
sol:R`def sliding_counter(times, limit, window):
    counts, out = {}, []
    for t in times:
        cur = t // window
        overlap = 1 - (t % window) / window
        est = counts.get(cur - 1, 0) * overlap + counts.get(cur, 0)
        ok = est < limit
        if ok:
            counts[cur] = counts.get(cur, 0) + 1
        out.append(ok)
    return out`,
w:["Store every timestamp (sliding log): exact but memory-hungry.","Two counters and a weighted estimate.",["Current and previous window","Weight the previous by overlap","Compare with limit"],"Counting rejected requests, which locks busy clients out longer."]},
{id:"blld-ratelimiter-2",d:"M",t:"Leaky bucket",p:`Write <code>leaky_bucket(times, capacity, rate)</code>: the bucket is a queue that drains <code>rate</code> requests per second (continuously). A request arriving when the queue holds fewer than capacity requests (after draining) is accepted and joins the queue; otherwise it's dropped. Return the booleans.`,
sig:"leaky_bucket(times, capacity, rate)",st:R`def leaky_bucket(times, capacity, rate):
    pass`,
T:[["leaky_bucket([0, 0, 0, 0], 3, 1)","[True, True, True, False]"],["leaky_bucket([0, 0, 0, 1, 1, 5], 3, 1)","[True, True, True, True, False, True]"],["leaky_bucket([0, 0.5, 1, 1.5], 1, 2)","[True, True, True, True]"]],
h:["Keep level (float) and last time; level = max(0, level − (t − last) * rate)."],
sol:R`def leaky_bucket(times, capacity, rate):
    level, last, out = 0.0, None, []
    for t in times:
        if last is not None:
            level = max(0.0, level - (t - last) * rate)
        last = t
        if level + 1 <= capacity:
            level += 1
            out.append(True)
        else:
            out.append(False)
    return out`,
w:["-","A level that drains over time.",["Drain since last request","Accept if room","Drop otherwise"],"Draining in whole steps only, so a half-second gap frees nothing."]},
{id:"blld-ratelimiter-3",d:"M",t:"Daily quotas in local time",p:`Write <code>daily_quota(events, limit, offsets)</code>: events are <code>(user, utc_hour)</code> where utc_hour counts hours from a fixed start (it can exceed 24). offsets maps user → UTC offset in hours. Each user may make <code>limit</code> requests per local calendar day (local hour = utc_hour + offset; day = local hour // 24). Return the booleans.`,
sig:"daily_quota(events, limit, offsets)",st:R`def daily_quota(events, limit, offsets):
    pass`,
T:[["daily_quota([('ann', 20), ('ann', 23), ('ann', 26)], 2, {'ann': 0})","[True, True, True]"],["daily_quota([('ann', 20), ('ann', 23), ('ann', 26)], 2, {'ann': 5})","[True, True, False]"],["daily_quota([('ann', 1), ('bo', 1), ('ann', 2)], 1, {'ann': 0, 'bo': -3})","[True, True, False]"]],
h:["key = (user, (utc_hour + offsets[user]) // 24)."],
sol:R`def daily_quota(events, limit, offsets):
    used, out = {}, []
    for user, hour in events:
        key = (user, (hour + offsets[user]) // 24)
        used[key] = used.get(key, 0) + 1
        out.append(used[key] <= limit)
    return out`,
w:["Reset everyone's quota at UTC midnight (the middle of the day for some users).","Bucket by the user's local day.",["Local hour","Local day","Count per (user, day)"],"Using the server's time zone for everyone."]}]);

SER("blld.logger", {c:"lld.logger", tp:"lld", sn:"Structured logs: write, parse, query"}, [
{id:"blld-logger-1",d:"E",t:"Format a log record",p:`Write <code>fmt(record, pattern)</code>: pattern uses <code>{name}</code> fields like <code>"{time} [{level}] {msg}"</code>; fill them from the record dict, using "-" for missing fields. (Use <code>str.format_map</code> with a dict subclass whose <code>__missing__</code> returns "-".)`,
sig:"fmt(record, pattern)",st:R`class Default(dict):
    pass

def fmt(record, pattern):
    pass`,
T:[["fmt({'time': '12:00', 'level': 'INFO', 'msg': 'up'}, '{time} [{level}] {msg}')","'12:00 [INFO] up'"],["fmt({'msg': 'hi'}, '{time} {msg} user={user}')","'- hi user=-'"],["fmt({}, 'plain')","'plain'"]],
h:["class Default(dict): def __missing__(self, key): return '-'."],
sol:R`class Default(dict):
    def __missing__(self, key):
        return "-"

def fmt(record, pattern):
    return pattern.format_map(Default(record))`,
w:["Replace each field by hand with str.replace.","format_map with a forgiving dict.",["Dict subclass","__missing__ returns '-'"],"A KeyError crash because one record lacks a field."]},
{id:"blld-logger-2",d:"M",t:"Parse key=value log lines",p:`Structured logs often look like <code>level=INFO msg="user logged in" user=7</code>. Write <code>parse(line)</code> returning a dict; values in double quotes may contain spaces; values made of digits become ints. Use <code>shlex.split</code>.`,
sig:"parse(line)",st:R`import shlex

def parse(line):
    pass`,
T:[["parse('level=INFO msg=\"user logged in\" user=7')","{'level': 'INFO', 'msg': 'user logged in', 'user': 7}"],["parse('level=ERROR msg=\"disk full\" path=/var')","{'level': 'ERROR', 'msg': 'disk full', 'path': '/var'}"],["parse('')","{}"]],
h:["for part in shlex.split(line): k, v = part.split('=', 1)."],
sol:R`import shlex

def parse(line):
    out = {}
    for part in shlex.split(line):
        k, v = part.split("=", 1)
        out[k] = int(v) if v.isdigit() else v
    return out`,
w:["line.split(' ') breaks quoted messages apart.","A shell-style splitter that respects quotes.",["shlex.split","Split on the first '='","Convert digits"],"Splitting on every '=' (a value could contain one)."]},
{id:"blld-logger-3",d:"M",t:"Query structured logs",p:`Write <code>query(lines, **where)</code> returning the parsed records whose fields equal all the given values, and <code>count_by(lines, field)</code> returning a dict value → count (records without the field are counted under None).`,
sig:"query(lines, **where) / count_by(lines, field)",st:R`def query(lines, **where):
    pass

def count_by(lines, field):
    pass`,
setup:R`LINES = ['level=INFO msg=start user=1', 'level=ERROR msg="db down" user=2', 'level=ERROR msg=retry user=1',
         'level=INFO msg=done']`,
T:[["query(LINES, level='ERROR', user=1)","[{'level': 'ERROR', 'msg': 'retry', 'user': 1}]"],["count_by(LINES, 'level')","{'INFO': 2, 'ERROR': 2}"],["[count_by(LINES, 'user'), query(LINES, level='DEBUG')]","[{1: 2, 2: 1, None: 1}, []]"]],
h:["recs = [parse(l) for l in lines]; keep r if all(r.get(k) == v for k, v in where.items())."],
sol:R`def query(lines, **where):
    recs = [parse(l) for l in lines]
    return [r for r in recs if all(r.get(k) == v for k, v in where.items())]

def count_by(lines, field):
    out = {}
    for l in lines:
        v = parse(l).get(field)
        out[v] = out.get(v, 0) + 1
    return out`,
w:["grep for strings and hope the format never changes.","Parse once into records, then filter and group.",["Parse","Filter by fields","Group and count"],"Comparing user='1' (text) with the parsed int 1."]}]);

SER("blld.atm", {c:"lld.atm", tp:"lld", sn:"ATM limits, statements and reconciliation"}, [
{id:"blld-atm-1",d:"E",t:"Can this withdrawal go ahead?",p:`Write <code>check(balance, amount, used_today, daily_limit=500)</code> returning "ok", or the first failing reason: "bad amount" (not a positive multiple of 10), "insufficient funds", or "daily limit".`,
sig:"check(balance, amount, used_today, daily_limit=500)",st:R`def check(balance, amount, used_today, daily_limit=500):
    pass`,
T:[["check(1000, 200, 0)","'ok'"],["[check(1000, 25, 0), check(100, 200, 0), check(1000, 200, 400)]","['bad amount', 'insufficient funds', 'daily limit']"],["[check(1000, 0, 0), check(50, 60, 490)]","['bad amount', 'insufficient funds']"]],
h:["Check in the order given and return at the first failure."],
sol:R`def check(balance, amount, used_today, daily_limit=500):
    if amount <= 0 or amount % 10:
        return "bad amount"
    if amount > balance:
        return "insufficient funds"
    if used_today + amount > daily_limit:
        return "daily limit"
    return "ok"`,
w:["Return a bare False, so the screen can't say why.","Ordered checks with a reason each.",["Valid amount","Funds","Daily limit"],"Checking the limit before the amount is even valid."]},
{id:"blld-atm-2",d:"M",t:"A day-by-day bank statement",p:`Write <code>statement(balance, txns, daily_limit=500)</code>: txns are <code>(day, kind, amount)</code> with kind "deposit" or "withdraw", in time order. Deposits always succeed. Withdrawals use check(), with the daily total resetting each new day (only successful withdrawals count). Return <code>(final_balance, [(day, kind, amount, result)])</code> where result is "ok" or the reason.`,
sig:"statement(balance, txns, daily_limit=500)",st:R`def statement(balance, txns, daily_limit=500):
    pass`,
T:[["statement(1000, [(1, 'withdraw', 300), (1, 'withdraw', 300), (2, 'withdraw', 300)])","(400, [(1, 'withdraw', 300, 'ok'), (1, 'withdraw', 300, 'daily limit'), (2, 'withdraw', 300, 'ok')])"],["statement(50, [(1, 'withdraw', 100), (1, 'deposit', 80), (1, 'withdraw', 100)])","(30, [(1, 'withdraw', 100, 'insufficient funds'), (1, 'deposit', 80, 'ok'), (1, 'withdraw', 100, 'ok')])"],["statement(0, [])","(0, [])"]],
h:["used = {} keyed by day; used.get(day, 0)."],
sol:R`def statement(balance, txns, daily_limit=500):
    used, lines = {}, []
    for day, kind, amount in txns:
        if kind == "deposit":
            balance += amount
            result = "ok"
        else:
            result = check(balance, amount, used.get(day, 0), daily_limit)
            if result == "ok":
                balance -= amount
                used[day] = used.get(day, 0) + amount
        lines.append((day, kind, amount, result))
    return balance, lines`,
w:["One running daily total that never resets.","Track usage per day.",["Deposits add","Withdrawals checked","Per-day usage"],"Counting failed withdrawals towards the limit."]},
{id:"blld-atm-3",d:"M",t:"Reconcile the cash cassettes",p:`Each night the bank counts the notes. Write <code>reconcile(start, dispensed, counted)</code>: start and counted map note → count; dispensed is a list of dicts (note → count) the machine says it paid out. Return a dict note → difference (counted − expected) for notes that don't match, where expected = start − total dispensed.`,
sig:"reconcile(start, dispensed, counted)",st:R`def reconcile(start, dispensed, counted):
    pass`,
T:[["reconcile({50: 100, 20: 200}, [{50: 2, 20: 1}, {20: 5}], {50: 98, 20: 193})","{20: -1}"],["reconcile({50: 10}, [{50: 3}], {50: 7})","{}"],["reconcile({50: 10, 10: 5}, [{10: 1}], {50: 11})","{50: 1, 10: -4}"]],
h:["expected = dict(start); subtract every dispensed count; compare with counted.get(note, 0)."],
sol:R`def reconcile(start, dispensed, counted):
    expected = dict(start)
    for d in dispensed:
        for note, n in d.items():
            expected[note] = expected.get(note, 0) - n
    out = {}
    for note in set(expected) | set(counted):
        diff = counted.get(note, 0) - expected.get(note, 0)
        if diff:
            out[note] = diff
    return dict(sorted(out.items(), reverse=True))`,
w:["Compare only the totals in money (hides swapped notes).","Compare note by note.",["Expected per note","Difference","Report mismatches"],"Ignoring notes that appear in only one of the two counts."]}]);

SER("blld.notify", {c:"lld.notify", tp:"lld", sn:"Reliable notifications: fallback, digests, local time"}, [
{id:"blld-notify-1",d:"E",t:"Retry, then fall back",p:`Write <code>deliver(channels, outcomes, tries=2)</code>: try channels in order; each gets up to <code>tries</code> attempts. outcomes maps channel → list of results ("ok" or "fail") for its attempts (missing results count as "fail"). Return <code>(channel_that_worked, attempts_made)</code>, or <code>(None, attempts_made)</code>.`,
sig:"deliver(channels, outcomes, tries=2)",st:R`def deliver(channels, outcomes, tries=2):
    pass`,
T:[["deliver(['push', 'sms', 'email'], {'push': ['fail', 'ok']})","('push', 2)"],["deliver(['push', 'sms', 'email'], {'push': ['fail', 'fail'], 'sms': ['fail', 'fail'], 'email': ['ok']})","('email', 5)"],["deliver(['push'], {}, tries=3)","(None, 3)"]],
h:["Two loops: channels, then attempt numbers; res = outcomes.get(ch, [])[i] if i < len(...) else 'fail'."],
sol:R`def deliver(channels, outcomes, tries=2):
    attempts = 0
    for ch in channels:
        results = outcomes.get(ch, [])
        for i in range(tries):
            attempts += 1
            if i < len(results) and results[i] == "ok":
                return (ch, attempts)
    return (None, attempts)`,
w:["Send on every channel at once (users get three copies).","Retry each channel, then move to the next.",["Loop channels","Retry each","Count attempts"],"Never falling back when push is down."]},
{id:"blld-notify-2",d:"M",t:"Batch messages into digests",p:`Write <code>digest(events, window)</code>: events are <code>(minute, user, priority, text)</code> in time order. "high" events go out immediately as <code>(minute, user, [text])</code>. "low" events are batched per user: the first low event opens a window, and everything low for that user within <code>window</code> minutes of it (minute &lt; start + window) goes out together at start + window. Return all deliveries sorted by (minute, user). Two deliveries to one user in the same minute can be in either order.`,
sig:"digest(events, window)",st:R`def digest(events, window):
    pass`,
T:[["digest([(0, 'ann', 'low', 'like'), (5, 'ann', 'low', 'like2'), (7, 'ann', 'high', 'login'), (30, 'ann', 'low', 'like3')], 10)","[(7, 'ann', ['login']), (10, 'ann', ['like', 'like2']), (40, 'ann', ['like3'])]"],["digest([(0, 'ann', 'low', 'a'), (1, 'bo', 'low', 'b'), (2, 'ann', 'low', 'c')], 60)","[(60, 'ann', ['a', 'c']), (61, 'bo', ['b'])]"],["digest([], 5)","[]"]],
h:["open = {user: (start, [texts])}; when a low event is outside the user's window, close it into the output and open a new one.","Close every remaining window at the end."],
sol:R`def digest(events, window):
    out, open_ = [], {}
    for minute, user, prio, text in events:
        if prio == "high":
            out.append((minute, user, [text]))
            continue
        if user in open_ and minute >= open_[user][0] + window:
            start, texts = open_.pop(user)
            out.append((start + window, user, texts))
        if user not in open_:
            open_[user] = (minute, [])
        open_[user][1].append(text)
    for user, (start, texts) in open_.items():
        out.append((start + window, user, texts))
    return sorted(out, key=lambda d: (d[0], d[1]))`,
w:["A notification for every like.","Batch low priority per user per window; send high at once.",["High: now","Low: open or join a window","Flush windows"],"Delaying security alerts along with likes."]},
{id:"blld-notify-3",d:"M",t:"Send at a decent local hour",p:`Write <code>local_send_time(utc_hour, offset, start=9, end=21)</code>: hours count from a fixed UTC start and may exceed 24. If the user's local hour (utc_hour + offset, mod 24) is within [start, end), send now; otherwise wait until the next local <code>start</code> o'clock. Return the UTC hour to send at.`,
sig:"local_send_time(utc_hour, offset, start=9, end=21)",st:R`def local_send_time(utc_hour, offset, start=9, end=21):
    pass`,
T:[["[local_send_time(12, 0), local_send_time(22, 0), local_send_time(3, 0)]","[12, 33, 9]"],["[local_send_time(12, -8), local_send_time(12, 9)]","[17, 24]"],["local_send_time(40, 5)","52"]],
h:["local = (utc_hour + offset) % 24; wait = (start − local) % 24 when outside the window."],
sol:R`def local_send_time(utc_hour, offset, start=9, end=21):
    local = (utc_hour + offset) % 24
    if start <= local < end:
        return utc_hour
    return utc_hour + (start - local) % 24`,
w:["Send at 9:00 server time for everyone.","Convert to local time, then wait for the window.",["Local hour","Inside? send now","Otherwise wait for start"],"Waking someone at 3 a.m. their time."]}]);

SER("blld.lru", {c:"lld.lru", tp:"lld", sn:"Comparing cache eviction policies"}, [
{id:"blld-lru-1",d:"E",t:"LRU hits and misses",p:`Write <code>lru_stats(trace, capacity)</code>: replay a list of keys through an LRU cache of that capacity (a miss inserts the key; a hit refreshes it). Return <code>(hits, misses)</code>.`,
sig:"lru_stats(trace, capacity)",st:R`from collections import OrderedDict

def lru_stats(trace, capacity):
    pass`,
T:[["lru_stats(['a', 'b', 'a', 'c', 'a', 'b'], 2)","(2, 4)"],["lru_stats(list('abcabc'), 3)","(3, 3)"],["lru_stats(list('abcabc'), 2)","(0, 6)"]],
h:["OrderedDict: if k in d: move_to_end; else insert and popitem(last=False) when over capacity."],
sol:R`from collections import OrderedDict

def lru_stats(trace, capacity):
    d, hits = OrderedDict(), 0
    for k in trace:
        if k in d:
            hits += 1
            d.move_to_end(k)
        else:
            d[k] = True
            if len(d) > capacity:
                d.popitem(last=False)
    return hits, len(trace) - hits`,
w:["-","OrderedDict as an LRU.",["Hit: refresh","Miss: insert, maybe evict"],"Not refreshing on a hit (that's FIFO)."]},
{id:"blld-lru-2",d:"M",t:"LRU against FIFO",p:`Write <code>fifo_stats(trace, capacity)</code> (evict the key inserted earliest; hits don't change the order) and <code>better(trace, capacity)</code> returning "lru", "fifo" or "tie" depending on which gets more hits.`,
sig:"fifo_stats(trace, capacity) / better(trace, capacity)",st:R`from collections import deque

def fifo_stats(trace, capacity):
    pass

def better(trace, capacity):
    pass`,
T:[["fifo_stats(['a', 'b', 'a', 'c', 'a', 'b'], 2)","(1, 5)"],["better(['a', 'b', 'a', 'c', 'a', 'b'], 2)","'lru'"],["[better(list('abcabc'), 2), better(list('abacb'), 2)]","['tie', 'fifo']"]],
h:["A deque for insertion order plus a set for membership."],
sol:R`from collections import deque

def fifo_stats(trace, capacity):
    order, inside, hits = deque(), set(), 0
    for k in trace:
        if k in inside:
            hits += 1
            continue
        order.append(k)
        inside.add(k)
        if len(order) > capacity:
            inside.discard(order.popleft())
    return hits, len(trace) - hits

def better(trace, capacity):
    l, f = lru_stats(trace, capacity)[0], fifo_stats(trace, capacity)[0]
    return "lru" if l > f else ("fifo" if f > l else "tie")`,
w:["Pick a policy by habit.","Measure policies on a real trace.",["FIFO with a deque","Compare hits"],"Assuming LRU always wins: the second test shows it doesn't."]},
{id:"blld-lru-3",d:"M",t:"LRU with expiry",p:`Write <code>ttl_lru(ops, capacity, ttl)</code>: ops are <code>(time, key)</code> lookups. An entry expires ttl seconds after it was inserted (hits don't extend it). On each lookup, first drop every expired entry, then: hit → refresh recency; miss → insert (evicting LRU if needed). Return the list of "hit"/"miss".`,
sig:"ttl_lru(ops, capacity, ttl)",st:R`def ttl_lru(ops, capacity, ttl):
    pass`,
T:[["ttl_lru([(0, 'a'), (5, 'a'), (10, 'a'), (11, 'a')], 2, 10)","['miss', 'hit', 'miss', 'hit']"],["ttl_lru([(0, 'a'), (1, 'b'), (2, 'a'), (3, 'c'), (4, 'b'), (5, 'a')], 2, 100)","['miss', 'miss', 'hit', 'miss', 'miss', 'miss']"],["ttl_lru([], 1, 1)","[]"]],
h:["OrderedDict key → inserted_at; expired if time − inserted_at >= ttl."],
sol:R`from collections import OrderedDict

def ttl_lru(ops, capacity, ttl):
    d, out = OrderedDict(), []
    for t, k in ops:
        for old in [x for x, at in d.items() if t - at >= ttl]:
            del d[old]
        if k in d:
            d.move_to_end(k)
            out.append("hit")
        else:
            d[k] = t
            if len(d) > capacity:
                d.popitem(last=False)
            out.append("miss")
    return out`,
w:["Never expire, so stale data lives forever.","LRU plus an insertion timestamp.",["Drop expired","Hit refreshes recency","Miss inserts"],"Letting hits push back the expiry (stale data kept forever on hot keys)."]}]);

SER("blld.template", {c:"lld.template", tp:"lld", sn:"A turn-based game skeleton"}, [
{id:"blld-template-1",d:"E",t:"A turn-based game skeleton",p:`Write a base class <code>Game(players)</code> whose template method <code>play(max_turns=100)</code> calls <code>self.setup()</code>, then for turn t = 0, 1, ... gives the turn to <code>players[t % len(players)]</code> via <code>self.take_turn(player)</code> and checks <code>self.winner()</code> after each turn. play returns <code>(winner, turns_played)</code>, or <code>(None, max_turns)</code>. setup does nothing by default, winner returns None by default, and take_turn raises <code>NotImplementedError</code>. Then write <code>CountTo(players, target, moves)</code>: a running total starts at 0; each turn adds the next number from the shared list moves; whoever brings the total to target or more wins.`,
sig:"Game(players) / CountTo(players, target, moves)",st:R`class Game:
    pass

class CountTo(Game):
    pass`,
T:[["CountTo(['ann', 'bo'], 10, [3, 3, 3, 3]).play()","('bo', 4)"],["CountTo(['ann', 'bo', 'cy'], 6, [1, 2, 3]).play()","('cy', 3)"],["CountTo(['ann'], 100, [1] * 5).play(max_turns=5)","(None, 5)"]],
h:["CountTo.setup: self.total = 0; self.i = 0; self.last = None.","winner(): return self.last if self.total >= self.target else None."],
sol:R`class Game:
    def __init__(self, players):
        self.players = players

    def setup(self):
        pass

    def take_turn(self, player):
        raise NotImplementedError

    def winner(self):
        return None

    def play(self, max_turns=100):
        self.setup()
        for t in range(max_turns):
            self.take_turn(self.players[t % len(self.players)])
            w = self.winner()
            if w is not None:
                return (w, t + 1)
        return (None, max_turns)

class CountTo(Game):
    def __init__(self, players, target, moves):
        super().__init__(players)
        self.target, self.moves = target, moves

    def setup(self):
        self.total, self.i, self.last = 0, 0, None

    def take_turn(self, player):
        self.total += self.moves[self.i]
        self.i += 1
        self.last = player

    def winner(self):
        return self.last if self.total >= self.target else None`,
w:["Copy the turn loop into every game.","The base class owns the loop; games fill in hooks.",["Template play()","Hooks with defaults","One concrete game"],"Putting the loop in the subclass, so each game re-implements turns."]},
{id:"blld-template-2",d:"M",t:"A race on the same skeleton",p:`Write <code>Race(players, length, rolls)</code>: each player has a position starting at 0; on their turn they move forward by the next roll from the shared rolls list; the first to reach length or more wins. Only the hooks change; play() is inherited untouched.`,
sig:"Race(players, length, rolls)",st:R`class Race(Game):
    pass`,
T:[["Race(['ann', 'bo'], 10, [6, 2, 5, 6]).play()","('ann', 3)"],["Race(['ann', 'bo'], 3, [1, 1, 1, 1, 1, 1]).play()","('ann', 5)"],["Race(['a', 'b'], 50, [1] * 10).play(max_turns=10)","(None, 10)"]],
h:["setup: self.pos = {p: 0 for p in self.players}."],
sol:R`class Race(Game):
    def __init__(self, players, length, rolls):
        super().__init__(players)
        self.length, self.rolls = length, rolls

    def setup(self):
        self.pos = {p: 0 for p in self.players}
        self.i = 0

    def take_turn(self, player):
        self.pos[player] += self.rolls[self.i]
        self.i += 1

    def winner(self):
        for p in self.players:
            if self.pos[p] >= self.length:
                return p
        return None`,
w:["A second copy of the loop, slightly different.","Reuse the skeleton; implement three hooks.",["setup","take_turn","winner"],"Overriding play() in the subclass."]},
{id:"blld-template-3",d:"M",t:"An optional hook for logging",p:`Write a base class <code>Game(players)</code> with a template method <code>play(max_turns=100)</code>: it calls <code>self.setup()</code>, then for turn t = 0, 1, … gives the turn to <code>players[t % len(players)]</code> via <code>self.take_turn(player)</code>, calls the optional hook <code>self.after_turn(player)</code>, and checks <code>self.winner()</code>. It returns <code>(winner, turns_played)</code>, or <code>(None, max_turns)</code>. By default setup and after_turn do nothing, winner returns None and take_turn raises <code>NotImplementedError</code>.<br>Then write <code>LoggedRace(players, length, rolls)</code>, a Game: everyone starts at 0 and moves forward by the next roll from the shared list; the first to reach length or more wins. It uses the hook to add <code>"player: position"</code> to <code>self.log</code> after every turn.`,
sig:"LoggedRace(players, length, rolls)",st:R`class Game:
    pass

class LoggedRace(Game):
    pass`,
setup:R`class Tick(Game):
    def take_turn(self, player):
        pass

def error(f):
    try:
        f()
    except NotImplementedError:
        return "NotImplementedError"`,
T:[["(lambda g: (g.play(), g.log))(LoggedRace(['ann', 'bo'], 5, [3, 1, 3]))","(('ann', 3), ['ann: 3', 'bo: 1', 'ann: 6'])"],["Tick(['x', 'y']).play(3)","(None, 3)"],["error(Game(['x']).play)","'NotImplementedError'"],["(lambda g: (g.play(max_turns=2), g.log))(LoggedRace(['a'], 9, [1, 1, 1]))","((None, 2), ['a: 1', 'a: 2'])"]],
h:["In play(): self.take_turn(p); self.after_turn(p); then check the winner."],
sol:R`class Game:
    def __init__(self, players):
        self.players = players

    def setup(self):
        pass

    def take_turn(self, player):
        raise NotImplementedError

    def after_turn(self, player):
        pass

    def winner(self):
        return None

    def play(self, max_turns=100):
        self.setup()
        for t in range(max_turns):
            p = self.players[t % len(self.players)]
            self.take_turn(p)
            self.after_turn(p)
            w = self.winner()
            if w is not None:
                return (w, t + 1)
        return (None, max_turns)

class LoggedRace(Game):
    def __init__(self, players, length, rolls):
        super().__init__(players)
        self.length, self.rolls = length, rolls

    def setup(self):
        self.pos = {p: 0 for p in self.players}
        self.i, self.log = 0, []

    def take_turn(self, player):
        self.pos[player] += self.rolls[self.i]
        self.i += 1

    def after_turn(self, player):
        self.log.append(f"{player}: {self.pos[player]}")

    def winner(self):
        for p in self.players:
            if self.pos[p] >= self.length:
                return p
        return None`,
w:["Add print statements inside Race.take_turn.","An optional hook with an empty default.",["Hook in the skeleton","Default does nothing","Subclass overrides it"],"Making after_turn abstract, which forces every game to implement it."]}]);

SER("blld.composite", {c:"lld.composite", tp:"lld", sn:"Product bundles inside bundles"}, [
{id:"blld-composite-1",d:"E",t:"Products and bundles",p:`Write <code>Product(name, price)</code> and <code>Bundle(name, items, discount=0)</code>, both with <code>price()</code>. A bundle costs the sum of its items' prices minus discount percent, rounded to 2 decimals. Bundles can contain bundles.`,
sig:"Product(name, price) / Bundle(name, items, discount=0)",st:R`class Product:
    pass

class Bundle:
    pass`,
setup:R`MOUSE, KEYS, CAM = Product("mouse", 20), Product("keyboard", 50), Product("webcam", 40)
DESK = Bundle("desk kit", [MOUSE, KEYS], 10)
OFFICE = Bundle("office", [DESK, CAM, Bundle("empty", [])], 5)`,
T:[["[MOUSE.price(), DESK.price()]","[20, 63.0]"],["OFFICE.price()","97.85"],["Bundle('none', []).price()","0.0"]],
h:["Product.price returns its price; Bundle.price sums item.price() for its items."],
sol:R`class Product:
    def __init__(self, name, price):
        self.name, self._price = name, price
    def price(self):
        return self._price

class Bundle:
    def __init__(self, name, items, discount=0):
        self.name, self.items, self.discount = name, items, discount
    def price(self):
        return round(sum(i.price() for i in self.items) * (100 - self.discount) / 100, 2)`,
w:["isinstance checks to price nested bundles.","Products and bundles answer price() the same way.",["Leaf price","Bundle sums children","Apply discount"],"Discounting only the top level, or every product twice."]},
{id:"blld-composite-2",d:"M",t:"What's in the bundle?",p:`Write a function <code>contents(item)</code> for the given <code>Product</code> and <code>Bundle</code>: for a Product it returns <code>{name: 1}</code>; for a Bundle it merges its children's contents, adding up the counts.`,
sig:"contents(item)",st:R`def contents(item):
    pass`,
T:[["contents(OFFICE)","{'mouse': 1, 'keyboard': 1, 'webcam': 1}"],["contents(Bundle('twins', [MOUSE, MOUSE, DESK]))","{'mouse': 3, 'keyboard': 1}"],["contents(CAM)","{'webcam': 1}"]],
h:["if isinstance(item, Product): return {item.name: 1}; otherwise merge the children's dicts."],
sol:R`def contents(item):
    if isinstance(item, Product):
        return {item.name: 1}
    out = {}
    for child in item.items:
        for name, n in contents(child).items():
            out[name] = out.get(name, 0) + n
    return out`,
w:["-","Recursive merge of counts.",["Leaf: itself","Bundle: merge children"],"Overwriting counts instead of adding them."]},
{id:"blld-composite-3",d:"M",t:"Print a bundle as a tree",p:`Write <code>tree(item, depth=0)</code> returning a list of lines: each item is shown as two spaces per depth level, then <code>"name: price"</code>, with bundles followed by their children one level deeper.`,
sig:"tree(item, depth=0)",st:R`def tree(item, depth=0):
    pass`,
T:[["tree(DESK)","['desk kit: 63.0', '  mouse: 20', '  keyboard: 50']"],["tree(OFFICE)","['office: 97.85', '  desk kit: 63.0', '    mouse: 20', '    keyboard: 50', '  webcam: 40', '  empty: 0.0']"],["tree(MOUSE, 2)","['    mouse: 20']"]],
h:["lines = ['  ' * depth + item.name + ': ' + str(item.price())]; for bundles, extend with tree(child, depth + 1)."],
sol:R`def tree(item, depth=0):
    lines = ["  " * depth + item.name + ": " + str(item.price())]
    for child in getattr(item, "items", []):
        lines += tree(child, depth + 1)
    return lines`,
w:["-","Pre-order traversal with depth.",["Line for this node","Children indented"],"Indenting by a fixed amount regardless of depth."]}]);

SER("blld.proxy", {c:"lld.proxy", tp:"lld", sn:"Proxies: lazy, counting, read-only"}, [
{id:"blld-proxy-1",d:"E",t:"A lazy-loading proxy",p:`Write <code>LazyImage(path, loader)</code>: it doesn't load anything when created. The first time <code>.data</code> is read it calls <code>loader(path)</code> and keeps the result; later reads reuse it. <code>loaded</code> tells whether it has loaded.`,
sig:"LazyImage(path, loader)",st:R`class LazyImage:
    pass`,
setup:R`CALLS = []
def load(path):
    CALLS.append(path)
    return "<" + path + " bytes>"`,
T:[["(CALLS.clear(), (lambda im: (im.loaded, len(CALLS)))(LazyImage('a.png', load)))[1]","(False, 0)"],["(CALLS.clear(), (lambda im: (im.data, im.data, im.loaded, list(CALLS)))(LazyImage('b.png', load)))[1]","('<b.png bytes>', '<b.png bytes>', True, ['b.png'])"],["(CALLS.clear(), [LazyImage(p, load) for p in 'xyz'], len(CALLS))[2]","0"]],
h:["Make data a property: if self._data is None: self._data = self.loader(self.path)."],
sol:R`class LazyImage:
    def __init__(self, path, loader):
        self.path, self.loader, self._data = path, loader, None

    @property
    def loaded(self):
        return self._data is not None

    @property
    def data(self):
        if self._data is None:
            self._data = self.loader(self.path)
        return self._data`,
w:["Load every image when the gallery opens.","Load on first use.",["Store path and loader","Load inside the property","Cache the result"],"Loading in __init__, which defeats the point."]},
{id:"blld-proxy-2",d:"M",t:"A call-counting proxy",p:`Write <code>Counting(obj)</code>: it behaves like obj (methods and attributes pass through) and counts how many times each method is called, in <code>calls</code> (method name → count). Use <code>__getattr__</code> and wrap callables.`,
sig:"Counting(obj)",st:R`class Counting:
    pass`,
setup:R`CALLS = []
def load(path):
    CALLS.append(path)
    return "<" + path + " bytes>"

class Store:
    def __init__(self): self.items, self.name = {}, "main"
    def put(self, k, v): self.items[k] = v
    def get(self, k): return self.items.get(k)`,
T:[["(lambda c: (c.put('a', 1), c.put('b', 2), c.get('a'), c.calls)[2:])(Counting(Store()))","(1, {'put': 2, 'get': 1})"],["Counting(Store()).name","'main'"],["Counting(Store()).calls","{}"]],
h:["def __getattr__(self, name): attr = getattr(self._obj, name); if not callable(attr): return attr; return a wrapper that counts then calls attr."],
sol:R`class Counting:
    def __init__(self, obj):
        self._obj, self.calls = obj, {}

    def __getattr__(self, name):
        attr = getattr(self._obj, name)
        if not callable(attr):
            return attr
        def wrapper(*args, **kwargs):
            self.calls[name] = self.calls.get(name, 0) + 1
            return attr(*args, **kwargs)
        return wrapper`,
w:["Add counters inside Store itself.","A transparent proxy that counts.",["Pass attributes through","Wrap methods","Count per name"],"Counting attribute reads as calls."]},
{id:"blld-proxy-3",d:"M",t:"A read-only proxy",p:`Write <code>ReadOnly(obj, writes=("put", "set", "delete", "clear"))</code>: reading attributes and calling other methods works, but calling a method whose name starts with any of <code>writes</code> raises <code>PermissionError</code>, and so does setting any attribute on the proxy. The name alone decides: a name with such a start raises <code>PermissionError</code> even if obj has no method with that name.`,
sig:"ReadOnly(obj, writes=...)",st:R`class ReadOnly:
    pass`,
setup:R`CALLS = []
def load(path):
    CALLS.append(path)
    return "<" + path + " bytes>"

class Store:
    def __init__(self): self.items, self.name = {}, "main"
    def put(self, k, v): self.items[k] = v
    def get(self, k): return self.items.get(k)

def err(f):
    try:
        return f()
    except Exception as e:
        return type(e).__name__`,
T:[["(lambda s: (s.put('a', 1), ReadOnly(s).get('a'))[1])(Store())","1"],["(lambda r: [err(lambda: r.put('a', 1)), err(lambda: setattr(r, 'name', 'x')), r.name])(ReadOnly(Store()))","['PermissionError', 'PermissionError', 'main']"],["(lambda r: err(lambda: r.put_many({})))(ReadOnly(Store()))","'PermissionError'"]],
h:["Set your own fields with object.__setattr__(self, ...), because your __setattr__ refuses everything.","__getattr__: if name.startswith(self._writes): raise PermissionError."],
sol:R`class ReadOnly:
    def __init__(self, obj, writes=("put", "set", "delete", "clear")):
        object.__setattr__(self, "_obj", obj)
        object.__setattr__(self, "_writes", tuple(writes))

    def __getattr__(self, name):
        if name.startswith(self._writes):
            raise PermissionError(name + " is not allowed")
        return getattr(self._obj, name)

    def __setattr__(self, name, value):
        raise PermissionError("read-only")`,
w:["Hand out the real object and trust callers.","A proxy that blocks writes.",["Block write methods","Block attribute setting","Pass reads through"],"Your own __init__ tripping over your __setattr__."]}]);

SER("blld.chess", {c:"lld.chess", tp:"lld", sn:"Reading and scoring chess positions"}, [
{id:"blld-chess-1",d:"E",t:"Read one FEN row",p:`FEN describes a board row as letters for pieces (uppercase white, lowercase black) and digits for runs of empty squares: <code>"4P3"</code> is 4 empty, a white pawn, 3 empty. Write <code>expand(row)</code> returning the 8 squares as a list, with "." for empty.`,
sig:"expand(row)",st:R`def expand(row):
    pass`,
T:[["expand('rnbqkbnr')","['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r']"],["expand('4P3')","['.', '.', '.', '.', 'P', '.', '.', '.']"],["expand('8')","['.', '.', '.', '.', '.', '.', '.', '.']"]],
h:["For each character: if it's a digit, add that many '.', else add the character."],
sol:R`def expand(row):
    out = []
    for ch in row:
        if ch.isdigit():
            out += ["."] * int(ch)
        else:
            out.append(ch)
    return out`,
w:["-","Digits expand to dots.",["Digit → dots","Letter → piece"],"Treating '4' as one square."]},
{id:"blld-chess-2",d:"M",t:"Read a whole FEN board",p:`Write <code>board(fen)</code>: take the first field of a FEN string (rows from rank 8 down to rank 1, separated by "/") and return a dict square → piece for occupied squares only, with squares named "a1" to "h8".`,
sig:"board(fen)",st:R`def board(fen):
    pass`,
setup:R`START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
MID = "r3k2r/ppp2ppp/2n5/3qp3/3P4/2N5/PPP2PPP/R2QK2R b KQkq - 0 9"`,
T:[["(lambda b: (len(b), b['e1'], b['d8'], b.get('e4')))(board(START))","(32, 'K', 'q', None)"],["(lambda b: sorted(sq for sq, p in b.items() if p in 'Qq'))(board(MID))","['d1', 'd5']"],["board('8/8/8/8/8/8/8/4K3 w - - 0 1')","{'e1': 'K'}"]],
h:["placement = fen.split()[0]; for i, row in enumerate(placement.split('/')): rank = 8 − i.","Square name: 'abcdefgh'[file] + str(rank)."],
sol:R`def board(fen):
    out = {}
    for i, row in enumerate(fen.split()[0].split("/")):
        rank = 8 - i
        for f, piece in enumerate(expand(row)):
            if piece != ".":
                out["abcdefgh"[f] + str(rank)] = piece
    return out`,
w:["A hand-built 8×8 list for every test position.","Parse the standard notation.",["First FEN field","Row i is rank 8 − i","Name each square"],"Starting from rank 1 at the top (the board comes out upside down)."]},
{id:"blld-chess-3",d:"M",t:"Material and pawn attacks",p:`Write <code>material(b)</code>: white's material minus black's, with P=1, N=3, B=3, R=5, Q=9 (kings count 0), and <code>pawn_attacks(b, color)</code>: the sorted list of squares attacked by that colour's pawns, each square once ("w" pawns attack diagonally up, towards rank 8; "b" pawns diagonally down).`,
sig:"material(b) / pawn_attacks(b, color)",st:R`def material(b):
    pass

def pawn_attacks(b, color):
    pass`,
T:[["[material(board(START)), material(board(MID))]","[0, 0]"],["pawn_attacks(board('8/8/8/8/3P4/8/P7/8 w - - 0 1'), 'w')","['b3', 'c5', 'e5']"],["pawn_attacks(board('8/7p/8/8/8/8/8/8 b - - 0 1'), 'b')","['g6']"]],
h:["VAL = {'p': 1, 'n': 3, 'b': 3, 'r': 5, 'q': 9, 'k': 0}; sign by piece.isupper().","Attacks from file f, rank r: files f ± 1 on rank r + 1 (white) or r − 1 (black), kept on the board."],
sol:R`VAL = {"p": 1, "n": 3, "b": 3, "r": 5, "q": 9, "k": 0}

def material(b):
    return sum(VAL[p.lower()] * (1 if p.isupper() else -1) for p in b.values())

def pawn_attacks(b, color):
    pawn, step = ("P", 1) if color == "w" else ("p", -1)
    out = set()
    for sq, p in b.items():
        if p != pawn:
            continue
        f, r = "abcdefgh".index(sq[0]), int(sq[1])
        for df in (-1, 1):
            nf, nr = f + df, r + step
            if 0 <= nf < 8 and 1 <= nr <= 8:
                out.add("abcdefgh"[nf] + str(nr))
    return sorted(out)`,
w:["Count pieces by hand for each position.","Values per piece type, sign per colour.",["Piece values","Sum with signs","Pawn diagonals per colour"],"Letting an a-file pawn attack off the board."]}]);

SER("blld.hotel", {c:"lld.hotel", tp:"lld", sn:"Hotel operations: housekeeping, check-in, overbooking"}, [
{id:"blld-hotel-1",d:"E",t:"Which rooms need cleaning?",p:`rooms maps room number → <code>(status, last_cleaned_day)</code> with status "checkout", "stay" or "vacant". Write <code>to_clean(rooms, today, every=3)</code>: checkout rooms always; stay rooms when at least <code>every</code> days have passed since they were last cleaned; vacant rooms never. Return the sorted room numbers.`,
sig:"to_clean(rooms, today, every=3)",st:R`def to_clean(rooms, today, every=3):
    pass`,
T:[["to_clean({101: ('checkout', 9), 102: ('stay', 7), 103: ('stay', 8), 104: ('vacant', 1)}, 10)","[101, 102]"],["to_clean({201: ('stay', 0)}, 1, every=1)","[201]"],["to_clean({}, 5)","[]"]],
h:["status == 'checkout' or (status == 'stay' and today − last >= every)."],
sol:R`def to_clean(rooms, today, every=3):
    return sorted(n for n, (status, last) in rooms.items()
                  if status == "checkout" or (status == "stay" and today - last >= every))`,
w:["Clean every room every day.","Rules per status.",["Checkouts","Stays every few days","Skip vacant"],"Cleaning vacant rooms (wasted work)."]},
{id:"blld-hotel-2",d:"M",t:"Assign rooms at check-in",p:`Guests are <code>(name, floor_wanted or None, needs_accessible)</code>; free rooms are <code>(number, floor, accessible)</code>. Write <code>assign(guests, rooms)</code>: first serve guests who need an accessible room (in their order), then everyone else. Each guest gets the lowest-numbered free room that is accessible if they need it, and on their wanted floor if possible (if no room on that floor fits, any floor). Return name → room number or None.`,
sig:"assign(guests, rooms)",st:R`def assign(guests, rooms):
    pass`,
setup:R`ROOMS = [(101, 1, True), (102, 1, False), (201, 2, False), (202, 2, True), (301, 3, False)]`,
T:[["assign([('ann', 2, False), ('bo', None, True), ('cy', 1, True)], ROOMS)","{'bo': 101, 'cy': 202, 'ann': 201}"],["assign([('ann', 3, False), ('bo', 3, False), ('cy', 3, False)], ROOMS)","{'ann': 301, 'bo': 101, 'cy': 102}"],["assign([('a', None, True), ('b', None, True), ('c', None, True)], ROOMS)","{'a': 101, 'b': 202, 'c': None}"]],
h:["order = [g for g in guests if g[2]] + [g for g in guests if not g[2]].","ok = [r for r in free if (r[2] or not need)]; prefer those on the wanted floor."],
sol:R`def assign(guests, rooms):
    free = sorted(rooms)
    out = {}
    for name, floor, need in [g for g in guests if g[2]] + [g for g in guests if not g[2]]:
        ok = [r for r in free if r[2] or not need]
        pref = [r for r in ok if r[1] == floor]
        pick = (pref or ok or [None])[0]
        out[name] = pick[0] if pick else None
        if pick:
            free.remove(pick)
    return out`,
w:["First come, first served: accessible rooms go to whoever arrives first.","Serve hard constraints first, then preferences.",["Accessible guests first","Filter by need","Prefer the wanted floor"],"Giving the accessible rooms away before the guests who need them are served."]},
{id:"blld-hotel-3",d:"M",t:"Who gets walked when overbooked?",p:`Hotels overbook expecting no-shows. When more guests arrive than rooms, some are "walked" to a partner hotel. Write <code>walk(arrivals, capacity)</code>: arrivals are <code>(name, tier, booked_day)</code>, tier 0 (no status) to 3 (top loyalty). Keep the highest tiers; among equal tiers, the earliest bookings stay; if those are equal too, whoever arrived first stays. Return the sorted list of names who are walked.`,
sig:"walk(arrivals, capacity)",st:R`def walk(arrivals, capacity):
    pass`,
T:[["walk([('ann', 3, 5), ('bo', 0, 1), ('cy', 1, 9), ('di', 0, 3)], 2)","['bo', 'di']"],["walk([('a', 2, 9), ('b', 2, 1), ('c', 2, 5)], 1)","['a', 'c']"],["walk([('a', 0, 1)], 5)","[]"]],
h:["Sort by (−tier, booked_day); everyone after the first capacity is walked."],
sol:R`def walk(arrivals, capacity):
    ranked = sorted(arrivals, key=lambda a: (-a[1], a[2]))
    return sorted(a[0] for a in ranked[capacity:])`,
w:["Walk whoever arrives last at the desk.","A clear priority: loyalty, then booking date.",["Rank guests","Keep the first capacity","Walk the rest"],"Walking top-tier guests because they booked late."]}]);
