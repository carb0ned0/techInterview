// ==== lld.parking ====
HZ("xc14",
"Smallest fit: filter the free spots whose size rank is at least the vehicle's, then take the minimum by (size rank, id). Strategy: the lot calls the pricing function it was given. <code>dict.pop</code> removes a key and returns its value.",
"The filter compares each spot's rank with the rank of the requested <code>size</code>. The <code>min</code> key orders by spot size first and spot id second. <code>leave</code> removes the plate's entry (which frees the spot) and passes the minutes to the pricing function.",
"Blanks in order: <code>size</code>, <code>s</code>, <code>pop</code>, <code>pricing</code>.");
HZ("blld-parking-1",
"Energy (kWh) divided by power (kW) gives hours; multiply by 60 for minutes. \"Whole minutes, rounded up\" is <code>math.ceil</code>.",
"Compute the charging time in minutes as a float, then round it up.",
"<code>return math.ceil(kwh / kw * 60)</code>.");
HZ("lo5",
"Counting into a dict: <code>setdefault(key, 0)</code> makes sure every key exists, even when its count stays at zero.",
"Every floor that appears must be in the result, so create its entry first; then add one only when the spot isn't occupied.",
"<code>out = {}</code>; for each <code>(floor, size, occupied)</code>: <code>out.setdefault(floor, 0)</code>; if not occupied, <code>out[floor] += 1</code>. Return out.");
HZ("zl12",
"A pricing rule with three parts: a free grace period, an hourly rate per started hour, and a daily cap. <code>divmod(minutes, 1440)</code> splits the stay into full days and the rest; <code>math.ceil</code> counts started hours.",
"Stays of 15 minutes or less are free. Otherwise each full day costs the cap, and the leftover part costs started hours × rate but never more than the cap. Unknown vehicles raise.",
"RATES = {\"car\": (3, 20), \"bike\": (1, 8), \"truck\": (6, 45)}. If minutes ≤ 15 return 0; <code>days, rest = divmod(minutes, 1440)</code>; return <code>days * cap + min(cap, math.ceil(rest / 60) * rate)</code>.");
HZ("blld-parking-2",
"Simulate chargers with an array of \"free at\" times. Choosing among candidates uses <code>max</code>/<code>min</code> with a tuple key: fastest first, then lowest index (use <code>-i</code> inside a max).",
"For each car in arrival order: the chargers free at its arrival are candidates; if none, the candidates are the chargers that free up earliest. Pick the fastest candidate (ties: lowest index); it starts at the later of arrival and free time and ends after the charging time.",
"<code>free_at = [0] * len(chargers)</code>. free = indexes with <code>free_at[i] &lt;= arrive</code>, else those with <code>free_at[i] == min(free_at)</code>. <code>i = max(free, key=lambda i: (chargers[i], -i))</code>; start, end; update <code>free_at[i]</code>; record <code>plan[plate] = (i, start, end)</code>.");
HZ("blld-parking-3",
"Reuse the the given schedule for end times; the bill is energy cost plus an idle fee. Idle time beyond a grace period is <code>max(0, return - end - grace)</code>.",
"For each car, find when its charging ended in the plan, work out how long it sat after that beyond the grace minutes, and add energy cost and idle cost.",
"<code>plan = schedule(cars, chargers)</code>; for each car: <code>idle = max(0, leaves[plate] - plan[plate][2] - grace)</code>; <code>out[plate] = round(kwh * price + idle * idle_per_min, 2)</code>.");
HZ("ld15",
"Smallest-fit assignment: rank sizes (S &lt; M &lt; L), keep the free spots whose rank is at least the vehicle's, and take the minimum by (rank, id). A fee \"per started hour\" is a ceiling division with a minimum of 1.",
"Track which spots are taken and, per plate, its spot and arrival time. park filters free fitting spots and picks the best; leave looks the plate up, frees the spot and charges for the time parked.",
"park: <code>free = [s for s in spots if s not in taken and RANK[spots[s]] &gt;= RANK[size]]</code>; <code>spot = min(free, key=lambda s: (RANK[spots[s]], s))</code>. leave: unknown plate → None; pop the record, free the spot, fee <code>2 * max(1, ceil((now - start) / 60))</code>.");
HZ("lo37",
"Different vehicles need different allocation rules: single spots ordered by (size rank, floor, index) for motos and cars, and a run of 5 consecutive free L spots on one floor for buses. Store which spots each plate holds so leaving frees all of them.",
"For moto/car, collect free spots whose size is allowed and take the minimum by (rank, floor, index). For a bus, scan each floor for 5 consecutive free L spots and take the first run. Record the taken spots per plate; a plate parked twice raises.",
"FITS = {\"moto\": \"SML\", \"car\": \"ML\"}. Candidates: <code>(RANK[s], f, i)</code> for free allowed spots. Bus: for each floor and start index, check <code>all(row[j] == \"L\" and free)</code> for j in start..start+4. Labels <code>f\"{f + 1}-{i + 1}\"</code>. leave: pop the plate's spots, free them, return how many (0 if unknown).");
// ==== lld.library ====
HZ("xc15",
"A title's copies are a count to add to, a loan limit is \"at most\" (so compare with <code>&gt;=</code>), and a fair waiting list is FIFO: <code>append</code> to the back and <code>popleft</code> from the front of a deque.",
"<code>add_copies</code> overwrites the count instead of adding to it. <code>borrow</code> lets a member take one book too many because of an off-by-one comparison. <code>give_back</code> takes the newest waiter from the back instead of the oldest from the front.",
"Use <code>self.copies.get(title, 0) + n</code>; change the check to <code>len(mine) &gt;= self.limit</code>; use <code>popleft()</code>.");
HZ("lo6",
"Days late is how far the return day is past the due day (borrow day + loan length), but never negative. A cap is a <code>min</code>.",
"Compute the due day, the days late (0 if on time), multiply by the daily fine, and limit the result to the cap.",
"<code>late = max(0, return_day - (borrow_day + loan_days))</code>; <code>return min(cap, late * per_day)</code>.");
HZ("blld-library-1",
"<code>re.findall</code> with a character class returns every run of matching characters, so anything else acts as a separator. Lower-case first so matching is simple.",
"Lower-case the title, then pull out every run of letters and digits.",
"<code>return re.findall(r\"[a-z0-9]+\", title.lower())</code>.");
HZ("blld-library-2",
"An inverted index maps each word to the set of documents containing it. A set avoids duplicates when a word appears twice in one title.",
"Tokenize every title and add its id to the set for each of its words; at the end turn every set into a sorted list.",
"<code>index = {}</code>; for each id and title, for each word in <code>tokenize(title)</code>: <code>index.setdefault(word, set()).add(book_id)</code>. Return <code>{w: sorted(ids) for w, ids in index.items()}</code>.");
HZ("blld-library-3",
"AND search intersects the id sets of all query words. Prefix matching for the last word means taking the union of the sets of every index word that starts with it.",
"Tokenize the query (empty → []). For every word except the last, use its exact set; for the last, union every key starting with it. Intersect them all.",
"Loop with <code>enumerate</code>: last word → <code>set().union(*(v for k, v in index.items() if k.startswith(w)))</code>; others → <code>set(index.get(w, []))</code>. <code>result = ids if result is None else result &amp; ids</code>. Return sorted.");
HZ("ld16",
"Two pieces of state: available copies per ISBN, and each member's current loans with their borrow days. The rules (limit of 3, 14-day loans, 0.5 per late day) are checked in the methods that change state.",
"borrow checks the member's limit first, then availability; on success it takes a copy and records (isbn, day). give_back finds that loan, removes it, puts the copy back and computes the fine from the days past the due day.",
"add: <code>available[isbn] = available.get(isbn, 0) + copies</code>. borrow: limit → \"limit\"; none left → \"unavailable\"; else decrement and append. give_back: find the loan index (None if missing), pop it, increment available, return <code>0.5 * max(0, day - (start + 14))</code>.");
HZ("zl13",
"Reservations are a FIFO queue per title (<code>collections.deque</code>): append at the back, take from the front. A returned copy goes to the first person waiting instead of back on the shelf.",
"borrow lends a copy if one is free, otherwise queues the member (once). give_back hands the copy to the front of the queue and returns who got it; if nobody waits, the copy goes back to the shelf.",
"<code>free = dict(copies)</code>, <code>wait = {t: deque() for t in copies}</code>. borrow: if free &gt; 0 decrement, \"loaned\"; else append if not already waiting, \"waiting\". give_back: if queue, <code>popleft()</code>; else increment free and return None.");
HZ("lo38",
"Holds have three places a copy can be: on the shelf, set aside for a specific member with a deadline, or out on loan. Expiry must be processed lazily: every call first expires set-aside copies whose deadline has passed, passing each to the next person in the queue.",
"When a copy comes back, give it to the first queued member (deadline day + 3) or put it on the shelf. Expiring a set-aside copy releases it the same way, starting the next person's 3 days the day after the old deadline. borrow succeeds if a copy is set aside for this member or one is on the shelf.",
"Keep <code>free</code>, <code>queue</code> and <code>ready</code> (list of (member, deadline)) per book. <code>_expire(book, day)</code>: repeatedly take the earliest late entry, remove it and release the copy as of its deadline. Every public method calls <code>_expire</code> first; status returns (free, members with copies set aside, queue).");
// ==== lld.vending ====
HZ("xc16",
"A vending machine is a state machine (idle ↔ has_money) with one rule above all: check everything before changing anything. Work on a copy of the coin box and commit it only if the exact change can be made.",
"After a coin the state must be <code>\"has_money\"</code>. <code>_change</code> succeeded once the remaining amount is 0, so that's the moment to replace the real box with the trial box. The change due is the balance minus the item's price. Cancel returns the machine to its starting state.",
"Blanks in order: <code>\"has_money\"</code>, <code>box</code>, <code>price</code>, <code>\"idle\"</code>.");
HZ("blld-vending-1",
"Greedy change: go through coins from largest to smallest and use as many of each as fit, limited by how many the box holds. If something is left over at the end, greedy failed.",
"For each coin, the number to use is the smaller of what's in the box and <code>amount // coin</code>. Record it if it's more than zero and reduce the amount. Don't modify the box itself.",
"<code>used = {}</code>; for coin in <code>sorted(box, reverse=True)</code>: <code>n = min(box[coin], amount // coin)</code>; if n: record and subtract. Return <code>used if amount == 0 else None</code>.");
HZ("lo7",
"Validate in order and return early: each failed check returns the money paid. Only the success path changes the stock dict (in place).",
"Check the item is sold, then that it's in stock, then that enough was paid. If all pass, take one from stock and return the change.",
"<code>if item not in prices: return (\"unknown\", paid)</code>; <code>if stock.get(item, 0) == 0: return (\"sold out\", paid)</code>; <code>if paid &lt; prices[item]: return (\"not enough\", paid)</code>; <code>stock[item] -= 1</code>; <code>return (\"ok\", paid - prices[item])</code>.");
HZ("zl14",
"A small state machine with a balance: only some coins are accepted, and select either refuses (sold out, not enough) or completes the sale and resets. Items are stored as mutable lists so stock can be decremented.",
"insert rejects coins outside the accepted set. select looks up the item: zero stock → (\"sold out\",); balance below price → (\"insufficient\", missing amount); otherwise take one from stock, compute change, reset the balance and return (\"dispense\", name, change).",
"COINS = {5, 10, 25, 100}. select: <code>name, price, stock = items[code]</code>; check stock, then balance; <code>items[code][2] -= 1</code>; <code>change, self.balance = self.balance - price, 0</code>. cancel: return the balance and set it to 0.");
HZ("blld-vending-2",
"All or nothing: validate everything on a trial copy of the coin box, and only copy the result back into the real box when the whole purchase succeeds. The inserted coins can be used for change.",
"Refund straight away for an unknown or sold-out item or too little money. Otherwise copy the box, add the inserted coins, try to make change; if that fails, refund with nothing changed. On success remove the change coins from the trial box, write it back, take the item.",
"<code>trial = dict(box)</code>, add coins; <code>used = make_change(trial, paid - price)</code>; None → (\"refund\", coins). Subtract used from trial; <code>box.clear(); box.update(trial)</code>; <code>stock[item] -= 1</code>; return (\"ok\", the change coins expanded and sorted largest first).");
HZ("blld-vending-3",
"A report runs the existing <code>buy</code> on a fresh machine and aggregates the outcomes: counts per item, number of refunds, revenue, and the value left in the coin box.",
"Create the machine with <code>machine()</code>, then process each purchase in order. Each success counts the item and adds its price to revenue; each refund adds one to refunds. Finally sum coin × count over the box.",
"<code>stock, prices, box = machine()</code>; loop <code>status, _ = buy(...)</code>; update <code>sold</code>, <code>refunds</code>, <code>revenue</code>. Return the dict with <code>\"box_total\": sum(c * n for c, n in box.items())</code>.");
HZ("ld17",
"Change-making from a limited coin box: take the largest coins first, but be ready to go back. If the rest can't be made from the smaller coins, take one large coin fewer and try again. The coins leave the box only when the whole amount works (all or nothing).",
"insert adds to the balance and the box. select checks, in order: unknown code, sold out, not enough money, then tries to make change; only when change works does it take the item, reset the balance and return the coins. cancel gives back the balance as coins.",
"<code>_change(amount)</code>: a helper <code>pay(i, left)</code> tries n = min(left // coin, how many are there), then n − 1, … down to 0 of the i-th largest coin and asks <code>pay(i + 1, …)</code> for the rest; it returns a list, or None if nothing fits. Take the coins out of the box only at the end. select returns (\"error\", reason) in that order; on success decrement stock, set balance 0, return (\"ok\", change). cancel: make change for the balance and reset.");
// ==== lld.lru ====
HZ("xc27",
"A hash map finds a node in O(1); a doubly linked list keeps usage order and lets you unlink any node in O(1) because it knows both neighbours. Sentinel head and tail nodes mean you never special-case an empty list or the ends.",
"<code>_unlink</code> makes the previous node point forward to the next one, and the next node point back to the previous one. <code>_push_front</code> finishes by making <code>head.next</code> the new node. Eviction takes <code>tail.prev</code> and removes its key from the map.",
"Blanks in order: <code>prev</code>, <code>node</code>, <code>prev</code>, <code>key</code>.");
HZ("blld-lru-1",
"Replay the trace through an OrderedDict used as an LRU cache. A key already in the cache is a hit (refresh it); a new key is a miss (insert it, evicting the oldest if over capacity).",
"Count hits as you go; misses are the rest of the trace.",
"<code>if k in d: hits += 1; d.move_to_end(k)</code>; else <code>d[k] = True</code> and <code>if len(d) &gt; capacity: d.popitem(last=False)</code>. Return <code>hits, len(trace) - hits</code>.");
HZ("lo18",
"<code>OrderedDict</code> remembers insertion order and can move a key to the end in O(1) (<code>move_to_end</code>) and remove the oldest (<code>popitem(last=False)</code>). The end is the most recent.",
"For a get: if present, move it to the end and record its value, otherwise record −1. For a put: set the value, move it to the end, and if the size is over capacity remove the oldest.",
"Loop over ops; <code>if op[0] == \"get\"</code>: hit → <code>d.move_to_end(k)</code>, append <code>d[k]</code>; miss → append -1. Else <code>d[k] = v</code>, <code>d.move_to_end(k)</code>, <code>if len(d) &gt; capacity: d.popitem(last=False)</code>.");
HZ("x2",
"An LRU cache needs O(1) lookup by key and O(1) updates to usage order. In Python, <code>OrderedDict</code> gives both: <code>move_to_end</code> marks a key as most recent and <code>popitem(last=False)</code> removes the least recent.",
"get: a missing key returns −1; otherwise move it to the end and return its value. put: if the key exists, move it to the end; set the value; if the size passes capacity, remove the oldest entry.",
"<code>self.data = OrderedDict()</code>. get: <code>self.data.move_to_end(key)</code>, return the value. put: <code>self.data[key] = value</code> (after moving an existing key); <code>if len(self.data) &gt; self.cap: self.data.popitem(last=False)</code>.");
HZ("blld-lru-2",
"FIFO evicts by insertion order and ignores hits, so a deque for order plus a set for membership is enough. Comparing policies is running both on the same trace.",
"In fifo_stats, a hit only counts; a miss appends the key and, when over capacity, removes the oldest from both the deque and the set. better compares the hit counts from both functions.",
"<code>order.append(k)</code>; <code>inside.add(k)</code>; <code>if len(order) &gt; capacity: inside.discard(order.popleft())</code>. better: <code>\"lru\" if l &gt; f else (\"fifo\" if f &gt; l else \"tie\")</code>.");
HZ("blld-lru-3",
"Combine LRU order with expiry: store each key's insertion time as its value in the OrderedDict. Expiry is checked first on every lookup and doesn't depend on recency.",
"On each lookup, delete every entry with <code>t - inserted &gt;= ttl</code> (collect them first, then delete). Then a present key is a hit (refresh recency, keep its insertion time); a missing key is inserted with time t, evicting the LRU entry if needed.",
"<code>for old in [x for x, at in d.items() if t - at &gt;= ttl]: del d[old]</code>; hit → <code>d.move_to_end(k)</code>, \"hit\"; miss → <code>d[k] = t</code>, evict with <code>popitem(last=False)</code> if over capacity, \"miss\".");
HZ("ld29",
"LFU evicts the key used least often, breaking ties by least recent use. For O(1), group keys by frequency: frequency → an OrderedDict of keys in recency order, and track the minimum frequency present.",
"Every get or put of an existing key \"touches\" it: move it from its frequency group to the next one, bumping the minimum frequency if its old group emptied and was the minimum. A new key goes into group 1 (the minimum becomes 1), after evicting the oldest key of the minimum group if the cache is full.",
"State: <code>vals</code>, <code>freq</code>, <code>groups = defaultdict(OrderedDict)</code>, <code>minf</code>. Evict with <code>self.groups[self.minf].popitem(last=False)</code>, then delete it from vals and freq. Handle <code>capacity == 0</code> by doing nothing.");
// ==== lld.decorator ====
HZ("xc8",
"Decorator pattern: a wrapper has the same interface as what it wraps and delegates to it. The outer layer runs first, so the order of stacking changes behaviour. Function decorators return a replacement function; <code>functools.wraps</code> copies the original's name.",
"<code>Cached</code> fills its cache by calling the inner object's <code>get</code>. <code>Logged</code> records the key, then must return whatever the inner object returns. <code>shout</code> decorates <code>wrapper</code> with wraps and gives the wrapper back.",
"Blanks in order: <code>get</code>, <code>self.inner.get(key)</code>, <code>wraps</code>, <code>wrapper</code>.");
HZ("blld-decorator-1",
"A decorator object has the same method as what it wraps (<code>lines()</code>) and delegates to it. <code>str.splitlines</code> and <code>str.strip</code> do the text work.",
"Text produces its lines; Strip asks its inner object for lines and returns them with surrounding spaces removed.",
"Text.lines: <code>self.text.splitlines()</code>. Strip stores inner; lines: <code>[l.strip() for l in self.inner.lines()]</code>.");
HZ("ld9",
"Decorator pattern: every add-on wraps a drink and has the same methods (<code>cost</code>, <code>desc</code>), adding its own part and delegating the rest. A shared base class removes the repetition.",
"An add-on stores the drink it wraps. Its cost is the inner drink's cost plus its price; its description is the inner description plus \", \" and its name. Because add-ons look like drinks, they can wrap each other.",
"Coffee: cost 2.0, desc \"coffee\". AddOn(drink) with class attributes price and name; <code>cost = drink.cost() + price</code>; <code>desc = drink.desc() + \", \" + name</code>. Milk, Sugar and Whip only set price and name.");
HZ("blld-decorator-2",
"More wrappers with the same <code>lines()</code> method; each filters or transforms its inner object's lines. <code>enumerate(..., 1)</code> numbers from 1.",
"SkipBlank keeps non-empty lines, Numbered prefixes each line with its position, Grep keeps lines containing the word. Because each works on whatever its inner object gives it, the stacking order decides the result.",
"SkipBlank: <code>[l for l in inner.lines() if l]</code>. Numbered: <code>[str(i) + \": \" + l for i, l in enumerate(inner.lines(), 1)]</code>. Grep(inner, word): <code>[l for l in inner.lines() if word in l]</code>.");
HZ("blld-decorator-3",
"Build a decorator stack from data: a dict from step name to wrapper class, applied in order so each new wrapper goes around the previous stack. <code>name, *args = step</code> separates a name from its arguments.",
"Start from the plain Text. For each step (a bare string or a tuple), look up its class (ValueError if unknown) and wrap the current stream in it, passing any extra arguments. Return the final stream's lines.",
"WRAPPERS = {\"strip\": Strip, \"skip\": SkipBlank, \"number\": Numbered, \"grep\": Grep}. <code>stream = Text(text)</code>; for each step: turn a string into a 1-tuple, unpack, check, <code>stream = WRAPPERS[name](stream, *args)</code>. Return <code>stream.lines()</code>.");
HZ("zl6",
"Decorators with the same interface (<code>write</code>, <code>read</code>) wrap a store and transform data on the way in and out. <code>base64.b64encode</code> works on bytes, so encode/decode text with UTF-8 around it.",
"Each wrapper transforms data before passing it to its inner store on write, and reverses the transformation on what the inner store returns on read. Stacked wrappers apply their writes outside-in and their reads inside-out, so the original comes back.",
"Base64.write: <code>inner.write(b64encode(data.encode()).decode())</code>; read: <code>b64decode(inner.read()).decode()</code>. Reverse.write: <code>inner.write(data[::-1])</code>; read: <code>inner.read()[::-1]</code>.");
HZ("lo32",
"Function decorators: a decorator factory (a function taking options) returns the real decorator, which returns a wrapper. <code>functools.wraps</code> keeps the name; a bare <code>raise</code> re-raises the current exception; a dict can cache results keyed by the argument tuple.",
"retry loops up to times, returning as soon as a call succeeds; it catches only the listed exceptions and re-raises on the last attempt; others pass straight through. memo looks the arguments up in its cache and calls the function only on a miss.",
"retry: <code>for attempt in range(times): try: return fn(...) except exceptions: if attempt == times - 1: raise</code>. memo: <code>cache = {}</code>, wrapper returns <code>cache[args]</code> after filling it on a miss, and set <code>wrapper.cache_clear = cache.clear</code>.");
// ==== lld.state ====
HZ("xc9",
"A state machine has a start state, a transition table, and a rule for events that aren't in the table: refuse them and change nothing.",
"Check the start state against the spec; look at what happens when the lookup finds nothing (it silently breaks the machine); and look at what's assigned after a valid transition (the event, not the next state).",
"Start in <code>\"locked\"</code>; when <code>nxt is None</code>, <code>raise ValueError(...)</code> without touching the state; after recording history, set <code>self.state = nxt</code>.");
HZ("lo3",
"A transition table with a default: <code>dict.get((state, event), state)</code> returns the current state when the event isn't allowed. One event (fault) works from every state, so handle it before the lookup.",
"Walk through the events, keeping the current state. A fault always goes to flashing; any other event is looked up and leaves the state unchanged if missing. Record the state after each event.",
"T = {(\"red\", \"timer\"): \"green\", (\"green\", \"timer\"): \"yellow\", (\"yellow\", \"timer\"): \"red\", (\"flashing\", \"reset\"): \"red\"}. Loop: <code>state = \"flashing\" if e == \"fault\" else T.get((state, e), state)</code>; append state.");
HZ("blld-state-1",
"A transition table whose values carry a condition: (state, action) → (role allowed, next state). <code>dict.get</code> returns None for missing pairs.",
"Look up the rule for this state and action. It applies only if it exists and the role matches; then return the next state, otherwise None.",
"RULES as in the statement. step: <code>rule = RULES.get((state, action))</code>; <code>return rule[1] if rule and rule[0] == role else None</code>.");
HZ("ld10",
"A state machine as a transition table: a dict from (state, action) to the next state. Anything not in the table is invalid and must leave the state unchanged.",
"Every public method (pay, ship, deliver, cancel) does the same thing with a different action name, so route them all through one helper that looks up the transition and either moves or raises.",
"T = {(\"new\", \"pay\"): \"paid\", (\"paid\", \"ship\"): \"shipped\", (\"shipped\", \"deliver\"): \"delivered\", (\"new\", \"cancel\"): \"cancelled\", (\"paid\", \"cancel\"): \"cancelled\"}. <code>_go(action)</code>: look up, raise ValueError if None, else set state. Each method calls <code>_go</code>.");
HZ("zl7",
"A transition table can hold more than the next state: here each (state, action) maps to (required role, next state). Different failures get different exceptions: ValueError for an impossible move, PermissionError for the wrong role.",
"Look up the rule for the current state and action first; if there's none, the action isn't allowed here. If there is one but the role doesn't match, it's a permission problem. Otherwise move and return the new state.",
"RULES = {(\"draft\", \"submit\"): (\"author\", \"review\"), …}. act: <code>rule = RULES.get((self.state, action))</code>; None → ValueError; <code>need, nxt = rule</code>; <code>role != need</code> → PermissionError; set and return nxt.");
HZ("blld-state-2",
"Replay is a fold over the actions: keep the current state, apply each action with <code>step</code>, and remember the positions that failed. <code>enumerate</code> gives the indexes.",
"Start in draft. For each (action, role) try a step; if it returns None, record the index and stay; otherwise move to the new state.",
"<code>state, rejected = \"draft\", []</code>; for <code>i, (action, role)</code>: <code>nxt = step(state, action, role)</code>; append i if None, else <code>state = nxt</code>. Return <code>(state, rejected)</code>.");
HZ("blld-state-3",
"The State pattern: one class per state, each with <code>handle(doc, action, role)</code> returning the next state object (or itself). The document delegates to its current state and never branches on it.",
"Draft moves to Review on submit by an author. Review only listens to editors: approve publishes; reject increments the document's rejection count and goes back to Draft, or to Archived after more than 2. Published archives on admin archive; Archived ignores everything. Doc.do asks the state and records changes.",
"Each class has a <code>name</code>. Doc: <code>state = Draft()</code>, <code>rejections = 0</code>, <code>history = []</code>. do: <code>nxt = self.state.handle(self, action, role)</code>; if <code>nxt is self.state</code> return False; else set state, append <code>nxt.name</code>, return True.");
HZ("lo33",
"A state machine with guards: the table maps (state, event) to a handler method; the handler checks its condition (raising ValueError if it fails) and returns the next state. A custom exception class marks transitions that aren't in the table.",
"fire looks up the handler; none means InvalidTransition. Call it with the event's data; because a failed guard raises before anything is assigned, the state stays unchanged. Only after it succeeds, record (from, event, to) and move.",
"Map each pair to a bound method (<code>_pay</code>, <code>_ship</code>, <code>_deliver</code>, <code>_cancel</code>, <code>_return</code>). <code>_pay(amount)</code> checks it equals total; <code>_ship</code> needs an address; <code>_deliver(day)</code> stores the day; <code>_cancel</code> sets refund if it was paid; <code>_return(day)</code> checks day − delivered_day ≤ 30 and sets refund. fire: <code>new = action(**data)</code>, append history, set state.");
// ==== lld.adapter ====
HZ("xc10",
"Adapter: a class with the interface your code expects that translates each call into the library's interface. Facade: one simple method that coordinates several objects. Once both channels are adapted, they share <code>send</code>.",
"SmsAdapter turns <code>send(to, text)</code> into the legacy <code>dispatch</code> call. MailAdapter builds the message dict the client wants, with the recipient under <code>\"rcpt\"</code>. The facade stores an adapter per channel and calls the same method on each.",
"Blanks in order: <code>dispatch</code>, <code>to</code>, <code>MailAdapter</code>, <code>send</code>.");
HZ("blld-adapter-1",
"An adapter offers the method the new code expects (<code>read_c</code>) and translates it into the old object's method (<code>read_f</code>), converting units.",
"Store the legacy sensor. read_c asks it for Fahrenheit and converts to Celsius.",
"<code>return round((self.sensor.read_f() - 32) * 5 / 9, 1)</code>.");
HZ("ld11",
"Adapter: a class with the interface your code expects (<code>charge(dollars)</code>) that converts each call to the legacy interface and converts the result back. Store money as integer cents to avoid float errors.",
"charge turns dollars into cents, calls <code>make_payment</code>, and translates the string answer: \"SUCCESS:&lt;id&gt;\" becomes ok with that id; anything else is a failure.",
"<code>res = self.legacy.make_payment(round(amount_dollars * 100))</code>; if <code>res.startswith(\"SUCCESS:\")</code> return <code>{\"ok\": True, \"id\": res.split(\":\", 1)[1]}</code>; else <code>{\"ok\": False, \"id\": \"\"}</code>.");
HZ("zl8",
"One adapter per vendor, all offering the same <code>reading()</code> method in Celsius. Each converts its vendor's format: Fahrenheit, Kelvin, or a text string to parse.",
"FahrenheitAdapter converts with (F − 32) × 5/9; KelvinAdapter subtracts 273.15; StringAdapter pulls the number out of \"T=21.5C\". All round to 1 decimal.",
"Fahrenheit: <code>round((s.get_temp_f() - 32) * 5 / 9, 1)</code>. Kelvin: <code>round(s.kelvin - 273.15, 1)</code>. String: <code>round(float(s.read().split(\"=\")[1].rstrip(\"C\")), 1)</code>.");
HZ("blld-adapter-2",
"Adapting a data format: <code>xml.etree.ElementTree.fromstring</code> parses XML; <code>element.get(\"attr\")</code> reads an attribute and <code>findtext(\"tag\")</code> reads a child's text (None if missing).",
"get fetches the XML from the legacy service, parses it, and builds the dict your code expects, converting id and age to ints and leaving missing children as None.",
"<code>root = ET.fromstring(self.service.fetch_xml(user_id))</code>; <code>age = root.findtext(\"age\")</code>; return <code>{\"id\": int(root.get(\"id\")), \"name\": root.findtext(\"name\"), \"age\": int(age) if age is not None else None}</code>.");
HZ("blld-adapter-3",
"<code>__getattr__</code> is called only when normal attribute lookup fails, so an adapter can forward any attribute it doesn't define. <code>getattr(obj, name)</code> fetches an attribute by name.",
"Keep the wrapped object and the mapping of new names to old names. When an unknown attribute is requested, translate its name through the mapping if it's there, otherwise use it unchanged, and fetch it from the wrapped object.",
"<code>__init__</code>: <code>self._obj, self._names = obj, names</code>. <code>__getattr__(self, name)</code>: <code>return getattr(self._obj, self._names.get(name, name))</code>.");
HZ("lo24",
"Adapters as small functions in a dict, one per provider, each turning that provider's response into the same shape (ok, amount_cents, ref). <code>round(x * 100)</code> turns units into cents.",
"Look the provider up (ValueError if unknown) and apply its adapter. alpha: status and units; beta: a 1/0 flag and cents already; gamma: a tuple with the amount as text.",
"ADAPTERS = {\"alpha\": lambda r: (r[\"status\"] == \"succeeded\", round(r[\"amount\"] * 100), r[\"id\"]), \"beta\": lambda r: (r[\"result\"] == 1, r[\"value_cents\"], r[\"txn\"]), \"gamma\": lambda r: (r[0] == \"OK\", round(float(r[1]) * 100), r[2])}.");
HZ("lo34",
"First adapt every provider's format to (start_minute, end_minute) pairs, then solve one problem: find gaps between merged busy intervals. Sorting intervals by start lets one sweep find the gaps.",
"Collect all busy intervals from every calendar through its adapter and sort them. Sweep with a cursor starting at the day's start: each interval's start minus the cursor is a gap (keep it if long enough), then move the cursor to the max of itself and the interval's end. Finish with the gap up to the day's end.",
"<code>to_min(\"HH:MM\")</code> and <code>fmt(m)</code> helpers; ADAPTERS for \"g\" (parse start/end) and \"o\" (start, start + duration). Loop over <code>busy + [(end, end)]</code>: clamp s to the day end; if <code>s - cur &gt;= min_len</code> add <code>fmt(cur) + \"-\" + fmt(s)</code>; <code>cur = max(cur, e)</code>.");
// ==== lld.proxy ====
HZ("xc30",
"A caching proxy needs the age of each entry (now − stored time) and must invalidate a key whenever the data behind it changes. A flyweight factory hands out one shared object per key, creating it only the first time.",
"<code>at - now</code> is never positive, so entries never expire. <code>put</code> updates the service but leaves the old value in the cache, so the next <code>get</code> returns stale data. And <code>plant</code> creates a new TreeType on every call, so nothing is shared.",
"Use <code>now - at &lt; self.ttl</code>; add <code>self.cache.pop(key, None)</code> in <code>put</code>; only create the TreeType <code>if key not in self.types</code>.");
HZ("ld32",
"A caching proxy exposes the same method as the service and stores (value, time fetched) per key. An entry is fresh while <code>now - fetched &lt; ttl</code>.",
"If the key is cached and fresh, count a hit and return it. Otherwise count a miss, call the real service, store the value with the current time, and return it.",
"<code>if key in self.cache and now - self.cache[key][1] &lt; self.ttl</code>: <code>self.hits += 1</code>, return the cached value. Else <code>self.misses += 1</code>; <code>value = self.service.fetch(key)</code>; <code>self.cache[key] = (value, now)</code>.");
HZ("blld-proxy-1",
"A virtual (lazy) proxy creates the expensive thing on first use. A <code>@property</code> lets callers write <code>.data</code> while your code decides when to load.",
"Store the path and loader, with no data yet. <code>data</code> loads on the first access and caches the result; <code>loaded</code> reports whether that has happened.",
"<code>self._data = None</code>. <code>loaded</code>: <code>return self._data is not None</code>. <code>data</code>: <code>if self._data is None: self._data = self.loader(self.path)</code>; return it.");
HZ("zl26",
"A protection proxy checks permissions before forwarding, with the same methods as the real object plus the user. A table action → allowed roles keeps the rules in one place; <code>getattr(obj, action)</code> forwards to the right method.",
"A shared <code>_call(user, action, doc_id)</code> looks up the user's role, records the attempt in the audit log (allowed or not), raises PermissionError if not allowed, and otherwise calls the real method.",
"<code>NEEDS = {\"read\": {\"viewer\", \"editor\", \"admin\"}, \"delete\": {\"admin\"}}</code>; <code>ok = self.roles.get(user) in self.NEEDS[action]</code>; append to audit; raise if not ok; <code>return getattr(self.docs, action)(doc_id)</code>.");
HZ("blld-proxy-2",
"<code>__getattr__</code> is called only for attributes the proxy doesn't have itself, which makes it a natural forwarding point. Wrap callables in a function that counts and then calls through.",
"Store the wrapped object and a calls dict normally. In <code>__getattr__</code>, fetch the attribute from the wrapped object; return plain values as they are, and for methods return a wrapper that increments the count for that name and calls the real method.",
"<code>attr = getattr(self._obj, name)</code>; <code>if not callable(attr): return attr</code>; <code>def wrapper(*args, **kwargs): self.calls[name] = self.calls.get(name, 0) + 1; return attr(*args, **kwargs)</code>; return wrapper.");
HZ("blld-proxy-3",
"To block attribute writes, override <code>__setattr__</code> to raise, and set the proxy's own fields with <code>object.__setattr__</code>. <code>str.startswith</code> accepts a tuple of prefixes.",
"In <code>__init__</code>, store the object and the write prefixes with <code>object.__setattr__</code>. In <code>__getattr__</code>, refuse names starting with any write prefix, otherwise forward. <code>__setattr__</code> always raises PermissionError.",
"<code>object.__setattr__(self, \"_writes\", tuple(writes))</code>; <code>if name.startswith(self._writes): raise PermissionError(name + \" is not allowed\")</code>; <code>return getattr(self._obj, name)</code>.");
HZ("lo49",
"Caching proxy with an injected clock (so tests control time), per-key (value, time) entries, expiry by age, invalidation, and counters. If the service raises, the exception simply propagates before anything is stored.",
"get: fresh cached entry → hit; otherwise miss, call the service (an error stops here, uncached), store with the current time. invalidate pops the key if present. stats reports the counters and cache size.",
"<code>now = self.clock()</code>; fresh if <code>now - self.cache[key][1] &lt; self.ttl</code>. invalidate: <code>self.cache.pop(key, None)</code>. stats: <code>{\"hits\": self.hits, \"misses\": self.misses, \"size\": len(self.cache)}</code>.");
