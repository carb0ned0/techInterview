// ==== lld.command ====
HZ("xc11",
"Command pattern: each action is an object with <code>do</code> and <code>undo</code>. Undo/redo use two stacks (lists with <code>append</code> and <code>pop</code>), and a new command makes the old redo history meaningless.",
"run empties the redo stack after recording. undo takes the latest command from the undo stack, reverses it, and moves it to redo. redo takes the latest undone command, executes it again, and moves that same command back to the undo stack.",
"Blanks in order: <code>clear</code>, <code>pop</code>, <code>do</code>, <code>cmd</code>.");
HZ("blld-command-1",
"Command pattern: an object with <code>execute()</code> and <code>undo()</code> that acts on a receiver (the light). To undo, a command must remember the state it overwrote.",
"Each command saves the light's current level before changing it, and undo restores that saved level.",
"Light stores name and level 0. On.execute: <code>self.prev = light.level; light.level = 100</code>; Off does the same with 0; undo: <code>light.level = self.prev</code>.");
HZ("blld-command-2",
"The invoker (a remote) stores commands in slots and keeps a history stack of the ones it ran, so it can undo several steps back in order.",
"press runs the command in a slot (False if the slot is empty) and pushes it onto the history; undo pops the most recent command and undoes it (False if there's nothing left).",
"<code>slots = {}</code>, <code>history = []</code>. set stores the command. press: check the slot, <code>execute()</code>, append, return True. undo: if history is empty return False; else <code>history.pop().undo()</code> and return True.");
HZ("ld13",
"Chain of Responsibility: each handler either handles the request or passes it to the next handler. A setter that returns its argument lets you write <code>a.set_next(b).set_next(c)</code>.",
"handle checks whether the severity is within this handler's limit; if so it returns its own name. Otherwise it forwards to the next handler, or reports \"unhandled\" at the end of the chain.",
"Store name, max_sev and next = None. <code>set_next(h)</code>: <code>self.next = h; return h</code>. <code>handle(sev)</code>: <code>return self.name if sev &lt;= self.max_sev else (self.next.handle(sev) if self.next else \"unhandled\")</code>.");
HZ("blld-command-3",
"Any command can be undone if it saves the previous state first. A Scene is a macro command: a command made of other commands, which runs them in order and undoes them in reverse.",
"Dim works like On/Off but with any level. Scene stores a list of commands; execute runs each one, undo undoes each one in reversed order, so a remote can treat a Scene like any single command.",
"Dim.execute: save <code>prev</code>, set level; undo restores it. Scene.execute: <code>for c in commands: c.execute()</code>; Scene.undo: <code>for c in reversed(commands): c.undo()</code>.");
HZ("ld12",
"Command pattern: record each edit as a small object (here a tuple (kind, pos, text)) that can be applied and inverted. Two stacks hold done and undone edits; a new edit clears the redo stack.",
"Insert and delete each build a command, apply it, push it on the undo stack and clear redo. Undo pops a command, applies its inverse and pushes it onto redo; redo does the reverse. A delete must remember the text it removed so its inverse can put it back.",
"<code>_apply</code>: insert or remove the text at pos. <code>_inverse</code>: swap \"ins\" and \"del\". delete records <code>text[pos:pos + n]</code>. undo: if undos, pop, apply inverse, push to redos. redo: if redos, pop, apply, push to undos.");
HZ("lo35",
"Command objects with <code>do(ed)</code> and <code>undo(ed)</code>; a Delete must remember what it removed. A Macro is a command made of commands (the Composite idea): do them in order, undo in reverse. Two stacks give undo and redo.",
"Insert splices its text in and out. Delete stores the removed slice in do and puts it back in undo. Macro loops forward in do and backward in undo. Editor.run does the command, pushes it and clears redo; undo and redo move commands between the stacks and report whether anything happened.",
"Delete.do: <code>self.removed = text[pos:pos + n]</code>, then cut it. Macro.undo: <code>for c in reversed(self.cmds): c.undo(ed)</code>. Editor: run → do, push undos, clear redos; undo → if empty False, else pop, undo, push redos, True; redo mirrors it.");
// ==== lld.template ====
HZ("xc28",
"Template Method: the base class owns the order of the steps; subclasses fill in steps and override hooks, never the template method itself. A hook's default should match the common case.",
"The <code>show_header</code> default hides every header, so SalesReport loses its header. The footer is appended before the rows. And StockReport overrides <code>render</code>, which drops its title and bypasses the skeleton.",
"Make <code>show_header</code> return True; move the footer line after the loop; delete <code>StockReport.render</code> and add <code>def show_header(self): return False</code> to StockReport.");
HZ("ld30",
"Template Method: the base class's <code>export</code> fixes the order (header, rows, footer) and calls steps that subclasses provide. A default <code>footer</code> returning \"\" is a hook; empty parts are skipped when joining.",
"export takes the keys from the first row, builds the header, one row line per dict (values as strings, in key order) and the footer, then joins the non-empty parts with newlines. Each subclass implements header and row.",
"Base: <code>parts = [self.header(keys)] + [self.row([str(r[k]) for k in keys]) for r in rows] + [self.footer()]</code>; <code>return \"\\n\".join(p for p in parts if p)</code>. Markdown header: <code>\"| \" + \" | \".join(keys) + \" |\\n\" + \"|\" + \"---|\" * len(keys)</code>.");
HZ("blld-template-1",
"The base class's <code>play</code> is the template method: setup once, then for each turn call the subclass's <code>take_turn</code> and check <code>winner</code>. Players rotate with <code>t % len(players)</code>.",
"play returns (winner, turns played) as soon as winner() returns someone, or (None, max_turns). CountTo keeps a running total and the index into the shared moves list, set up in setup; its winner is the last player to move once the total reaches the target.",
"Game: <code>for t in range(max_turns)</code>: <code>self.take_turn(self.players[t % len(self.players)])</code>; <code>w = self.winner()</code>; <code>if w is not None: return (w, t + 1)</code>. CountTo.setup: <code>self.total, self.i, self.last = 0, 0, None</code>.");
HZ("blld-template-2",
"A second game reuses the inherited skeleton unchanged; only the steps (setup, take_turn, winner) are new. Positions per player live in a dict created in setup.",
"setup puts every player at 0 and resets the roll index. take_turn moves the current player by the next roll. winner returns the first player (in player order) at or past the finish.",
"<code>self.pos = {p: 0 for p in self.players}</code>; <code>self.pos[player] += self.rolls[self.i]</code>; <code>self.i += 1</code>; winner loops over players and returns the first with <code>pos &gt;= length</code>.");
HZ("zl24",
"The template method <code>run</code> fixes the steps: parse, validate each row, clean it, count rejects. <code>parse</code> is abstract (raise NotImplementedError); <code>valid</code> and <code>clean</code> are hooks with defaults.",
"run loops over the parsed rows, keeping cleaned valid rows and counting the rest. The default valid checks for a non-empty email; clean returns a copy with the email stripped and lower-cased. Each importer only implements parse.",
"<code>valid</code>: <code>bool((row.get(\"email\") or \"\").strip())</code>; <code>clean</code>: <code>dict(row, email=row[\"email\"].strip().lower())</code>. CSV: zip the header with each line's fields. JSON lines: <code>json.loads(line)</code> for non-blank lines.");
HZ("blld-template-3",
"A hook is an optional step with a do-nothing default. Adding one to the skeleton (called after every turn) lets subclasses react without overriding <code>play</code>; existing subclasses are unaffected because they inherit the empty default.",
"Add <code>after_turn(self, player)</code> to Game with <code>pass</code>, and call it in play right after take_turn. LoggedRace extends Game: its setup puts everyone at 0 and creates an empty log; take_turn moves the player; its after_turn appends \"player: position\".",
"In play: <code>p = self.players[t % len(self.players)]</code>; <code>self.take_turn(p)</code>; <code>self.after_turn(p)</code>. LoggedRace.setup: <code>self.pos = {p: 0 for p in self.players}</code>; <code>self.log = []</code>. after_turn: <code>self.log.append(player + \": \" + str(self.pos[player]))</code>.");
HZ("lo47",
"A test runner is a template method: for each test, setUp → test → tearDown, with tearDown in a <code>finally</code> so it always runs. <code>dir(self)</code> lists method names; <code>getattr(self, name)</code> fetches one.",
"Find test method names in sorted order. For each: run setUp in its own try (an error there marks the test \"error\" and skips the rest); then run the test, catching AssertionError as \"fail\" and other exceptions as \"error\", with tearDown in finally.",
"<code>names = sorted(n for n in dir(self) if n.startswith(\"test\") and callable(getattr(self, n)))</code>. <code>assert_equal</code> raises <code>AssertionError(repr(a) + \" != \" + repr(b))</code>. Two try blocks per test; return the results dict.");
// ==== lld.composite ====
HZ("xc29",
"Composite: leaves and containers share one interface, and container methods recurse into children. A generator with <code>yield from</code> passes on every item of a child's generator, lazily.",
"<code>File.walk</code> yields its path with the file itself. <code>Folder.size</code> sums each child's <code>size()</code>. <code>Folder.walk</code> delegates to each child's generator with <code>yield from</code>. <code>find</code> keeps only nodes that are <code>File</code> instances.",
"Blanks in order: <code>self</code>, <code>size</code>, <code>from</code>, <code>File</code>.");
HZ("lo19",
"A tree written as nested tuples: an item is (name, price) and a group is (name, [children]). <code>isinstance(rest, list)</code> tells which one you have, and recursion sums a group.",
"Unpack the node. If its second part is a list, return the sum of total() over the children; otherwise it's a price, so return it.",
"<code>name, rest = node</code>; <code>if isinstance(rest, list): return sum(total(child) for child in rest)</code>; <code>return rest</code>.");
HZ("blld-composite-1",
"Product and Bundle share <code>price()</code>. A bundle asks each item for its price (product or bundle alike), sums them and applies its own discount; nesting works automatically.",
"Product returns its stored price. Bundle sums its items' prices, multiplies by (100 − discount) / 100 and rounds to 2 decimals.",
"<code>return round(sum(i.price() for i in self.items) * (100 - self.discount) / 100, 2)</code>.");
HZ("ld31",
"Composite: File and Folder share the methods <code>size()</code> and <code>paths()</code>. A folder answers by asking its children and combining their answers; the recursion handles any depth.",
"A file's size is its own; a folder's is the sum of its children's. A file's paths are just its prefixed name; a folder passes the prefix plus \"name/\" down to each child and concatenates their lists in order.",
"Folder.size: <code>sum(c.size() for c in self.children)</code>. Folder.paths: <code>for c in self.children: out.extend(c.paths(prefix + self.name + \"/\"))</code>. File.paths: <code>[prefix + self.name]</code>.");
HZ("blld-composite-2",
"A new operation over the tree without touching the classes: a recursive function that checks the node type and merges the children's results. Merging count dicts means adding counts key by key.",
"For a product, return {name: 1}. For a bundle, call contents on each child and add each name's count into one result dict.",
"<code>if isinstance(item, Product): return {item.name: 1}</code>; for each child and each <code>name, n</code> in <code>contents(child).items()</code>: <code>out[name] = out.get(name, 0) + n</code>.");
HZ("blld-composite-3",
"Printing a tree is a pre-order walk: the node's own line first, then its children one level deeper. <code>getattr(item, \"items\", [])</code> treats a product as having no children.",
"Build the line from two spaces per depth level, the name and the price. Then extend the list with the lines of each child at depth + 1.",
"<code>lines = [\"  \" * depth + item.name + \": \" + str(item.price())]</code>; <code>for child in getattr(item, \"items\", []): lines += tree(child, depth + 1)</code>; return lines.");
HZ("zl25",
"An org chart is a composite: Person is the leaf, Team the container, and both implement cost, headcount, depth and find. <code>max(..., default=0)</code> handles empty teams.",
"Team methods recurse: cost and headcount sum the members' answers; depth is 1 plus the deepest member (1 for an empty team); find checks the team's own name, then asks each member and returns the first hit.",
"Person: cost = salary, headcount = 1, depth = 1, find returns self on a name match. Team.depth: <code>1 + max((m.depth() for m in self.members), default=0)</code>. Team.find: own name → self; loop members, return the first non-None result.");
HZ("lo48",
"An expression tree is a composite: Num and Var are leaves, Add and Mul are containers, and all share eval, show and simplify. Simplification is bottom-up: simplify the children, then apply rules to the result.",
"eval recurses with the environment; show wraps Add and Mul in parentheses. In simplify, after simplifying both children: two numbers fold into one Num; for Add drop a 0 side; for Mul return Num(0) if either side is 0 and drop a 1 side; otherwise build a new node from the simplified children.",
"A helper <code>is_num(n, v=None)</code>: <code>isinstance(n, Num) and (v is None or n.v == v)</code>. Add.simplify: fold, then <code>if is_num(a, 0): return b</code>, <code>if is_num(b, 0): return a</code>, else <code>Add(a, b)</code>. Mul.simplify: fold, zero check, then the two one checks.");
// ==== lld.concurrency ====
HZ("xc13",
"Optimistic concurrency: read a version, write only if it's unchanged, and make every successful write change the version so other writers can tell. On a failed write, re-read and retry. Check-then-act must use the freshly read value.",
"The write keeps the old version, so a stale writer still matches and overwrites (a lost update). <code>buy</code> reads once, outside the loop, so every retry uses the same stale version and fails again. And nothing checks the stock, so quantities go negative.",
"In <code>write</code> store <code>(qty, ver + 1)</code>. In <code>buy</code>, move the read inside the loop and return False when <code>qty &lt; n</code> before trying to write.");
HZ("blld-concurrency-1",
"A wait-for graph has an edge from a waiting thread to the thread holding the lock it wants. Two dicts give you that directly: what each thread waits for, and who holds each lock.",
"For each waiting thread, look up who holds the lock it wants. Only include it if somebody actually holds that lock.",
"<code>return {t: holds[lock] for t, lock in waits.items() if lock in holds}</code>.");
HZ("lo4",
"<code>counter += 1</code> is two steps: read the shared value into a private copy, then write copy + 1. Interleaving those steps between two threads can lose an update.",
"Simulate exactly that: track, per thread, its private copy and whether its next step is a read or a write. Each letter runs that thread's next step and flips it.",
"<code>counter, copy, next_is_read = 0, {}, {}</code>. For each t: if <code>next_is_read.get(t, True)</code>: <code>copy[t] = counter</code>, mark next as write; else <code>counter = copy[t] + 1</code>, mark next as read. Return counter.");
HZ("ld14",
"Optimistic locking: store a version with each value; a write succeeds only if the caller saw the current version (compare-and-set), and every successful write increments it.",
"read returns (value, version), with (0, 0) for a missing key. write compares the expected version with the current one: different means someone else wrote first, so refuse; equal means store the new value with version + 1.",
"<code>d = {}</code>. read: <code>self.d.get(key, (0, 0))</code>. write: <code>_, ver = self.read(key)</code>; if <code>ver != expected_version</code> return False; <code>self.d[key] = (value, ver + 1)</code>; return True.");
HZ("blld-concurrency-2",
"A deadlock is a cycle in the wait-for graph. Because each thread waits on at most one other, following the chain from a thread either ends or loops back into a cycle.",
"From each start thread, walk the chain while there's a next thread and you haven't seen it on this path. If you stopped because you met a thread already on the path, everything from that thread onwards is a cycle.",
"<code>g = wait_for(holds, waits)</code>. For each start: <code>path, t = [], start</code>; while <code>t in g and t not in path</code>: append, <code>t = g[t]</code>. If <code>t in path</code>: add <code>path[path.index(t):]</code> to a set. Return it sorted.");
HZ("blld-concurrency-3",
"Two code paths that take the same two locks in opposite orders can deadlock. Record every ordered pair (x taken before y) from every path; a conflict is a pair whose reverse was also recorded.",
"For each path, every earlier lock comes before every later one, so add all those ordered pairs to a set. Then keep the pairs whose reversed pair is also in the set, normalised as (smaller, larger).",
"Build <code>before</code> with a double loop over <code>i &lt; j</code>. Return <code>sorted({tuple(sorted(p)) for p in before if (p[1], p[0]) in before})</code>.");
HZ("zl11",
"A read-write lock allows many readers or one writer. Writer preference means a new reader must also wait while any writer is queued, so writers don't starve. A FIFO queue (<code>deque</code>) of (kind, thread) records waiters.",
"acquire_read succeeds if there's no writer holding the lock and no writer waiting; acquire_write needs no writer and no readers. Otherwise queue the request. release frees the hold; if the lock is now completely free, grant the front of the queue: one writer alone, or every reader up to the next writer.",
"State: <code>readers</code> set, <code>writer</code>, <code>q</code>. release: clear writer or discard the reader; if <code>writer is None and not readers and q</code>: if <code>q[0]</code> is a writer, pop it and make it the writer; else pop readers while the front is a reader, adding each. Return the granted list.");
// ==== lld.locker ====
HZ("xc17",
"A one-time code maps to (locker, deadline) and is deleted when used. Wrong attempts are counted so guessing gets locked out. Injecting the code generator lets tests predict codes while the real station uses <code>secrets</code>.",
"<code>deposit</code> stores the deadline as <code>now</code> plus the station's time-to-live. <code>pickup</code> increments the failure counter for an unknown code, compares <code>now</code> with the stored deadline, and on success removes the locker from <code>used</code>.",
"Blanks in order: <code>ttl</code>, <code>+=</code>, <code>expires</code>, <code>discard</code> (or <code>remove</code>).");
HZ("blld-locker-1",
"A box can be rotated, so the order of its sides doesn't matter. Sorting both triples pairs the smallest side with the smallest, the middle with the middle and the largest with the largest.",
"After sorting, the parcel fits if each of its sides is at most the matching box side.",
"<code>return all(p &lt;= b for p, b in zip(sorted(parcel), sorted(box)))</code>.");
HZ("lo8",
"A locker name has a size letter and a number. Comparing sizes is easiest with their position in the string <code>\"SML\"</code>. Use <code>int</code> for the number so \"M10\" comes after \"M2\".",
"Keep the free lockers whose size position is at least the requested one. Among those, take the minimum by (size position, number).",
"<code>order = \"SML\"</code>; <code>fits = [l for l in free if order.index(l[0]) &gt;= order.index(size)]</code>; return None if empty, else <code>min(fits, key=lambda l: (order.index(l[0]), int(l[1:])))</code>.");
HZ("zl15",
"Track occupied lockers in a dict locker → (package, day). The lowest free number is the first number from 1 to n not in the dict. Expiry finds old entries first and only then removes them, because a dict can't change size while you loop over it.",
"deposit scans 1..n for the first free locker. pickup pops the locker and returns its package. expire collects every locker whose package is more than <code>days</code> old, pops them all and returns their packages sorted.",
"deposit: <code>free = [i for i in range(1, n + 1) if i not in used]</code>; None if empty. pickup: <code>self.used.pop(locker)[0]</code>. expire: <code>old = [k for k, (_, d) in self.used.items() if today - d &gt; days]</code>; return <code>sorted(self.used.pop(k)[0] for k in old)</code>.");
HZ("blld-locker-2",
"Filter, then choose: keep the boxes the parcel fits, then take the minimum by (volume, name).",
"Volume is the product of the three sides. If nothing fits, return None.",
"<code>ok = [n for n, d in boxes.items() if fits(parcel, d)]</code>; return None if empty, else <code>min(ok, key=lambda n: (boxes[n][0] * boxes[n][1] * boxes[n][2], n))</code>.");
HZ("blld-locker-3",
"Process parcels in order with a copy of the counts. For each parcel, only box types with free boxes are candidates, and smallest_box already picks the smallest that fits.",
"For each parcel, build the dict of box types that still have a free box, ask <code>smallest_box</code> for the best, record the result (possibly None) and decrement that type's count.",
"<code>left = dict(counts)</code>; loop: <code>available = {n: d for n, d in boxes.items() if left.get(n, 0) &gt; 0}</code>; <code>name = smallest_box(p, available)</code>; append; if name, <code>left[name] -= 1</code>. Return <code>(out, left)</code>.");
HZ("ld18",
"Best fit: of the free lockers whose size rank is at least the parcel's, take the minimum by (rank, id). A code maps to (locker, time deposited); an f-string builds it from the locker id and a counter.",
"deposit filters free fitting lockers, picks the best, marks it used, increments the counter and stores the code. pickup checks the code exists, then the age: over 72 hours is \"expired\" and the locker stays occupied. Otherwise delete the code, free the locker and return its id.",
"State: <code>used</code> set, <code>codes</code> dict, counter <code>n</code>. deposit: <code>code = f\"C{i}-{self.n}\"</code>. pickup: unknown → \"invalid\"; <code>now - t &gt; 72</code> → \"expired\"; else <code>del self.codes[code]</code>, <code>self.used.discard(i)</code>, return i.");
HZ("lo39",
"Two levels of choice: first the station (closest by |position − near|, then name), then the locker inside it (smallest size, then number). Codes map to (station, locker, day) so pickup and the sweep can find and free lockers.",
"assign walks the stations in distance order and stops at the first that has a free fitting locker, takes the best one there, issues the next code and records it. pickup pops the code and frees its locker. sweep finds codes older than 3 days and picks them up.",
"Sort stations with <code>key=lambda s: (abs(stations[s][0] - near), s)</code>. Mark lockers used as <code>(station, locker)</code> pairs. Rank lockers by <code>(\"SML\".index(l[0]), int(l[1:]))</code>. sweep: <code>old = [c for c, p in packages.items() if day - p[2] &gt; 3]</code>, call pickup for each, return old.");
// ==== lld.elevator ====
HZ("xc18",
"LOOK: keep the current direction while stops remain ahead, otherwise reverse. Moving up, the next stop is the smallest floor above; moving down, the largest floor below. Served stops must leave the set, or the car keeps visiting them.",
"The first reversal check looks at the wrong list: an upward car should reverse when there are no stops <i>above</i> it. Choosing <code>max(up)</code> skips every stop between here and the top request. And nothing removes the floor the car just reached.",
"Change the first check to <code>if self.direction == \"up\" and not up</code>; use <code>min(up)</code>; add <code>self.stops.discard(nxt)</code> before returning.");
HZ("lo9",
"Distance between two floors is the absolute difference. Total travel is the sum over consecutive pairs of positions.",
"Keep the current floor, add the distance to each stop in turn, and move the current floor to that stop.",
"<code>total, cur = 0, start</code>; for f in stops: <code>total += abs(f - cur)</code>; <code>cur = f</code>. Return total.");
HZ("blld-elevator-1",
"LOOK keeps going while a request lies ahead, otherwise turns around if there's work the other way, otherwise goes idle. Two booleans, requests above and requests below, are all you need.",
"Compute whether any request is above and whether any is below the current floor (a request at the floor counts as neither). Then apply the rule for the current direction.",
"<code>up = any(r &gt; floor ...)</code>, <code>down = any(r &lt; floor ...)</code>. Going up: <code>\"up\" if up else (\"down\" if down else \"idle\")</code>; going down: the mirror.");
HZ("ld19",
"SCAN serves every request ahead in the current direction in order, then reverses. Split the distinct requests into those above, below and at the current floor.",
"A request at the current floor comes first. Going up: floors above in ascending order, then floors below in descending order. Going down: the reverse.",
"<code>reqs = sorted(set(requests))</code>; <code>same</code>, <code>up = [f for f in reqs if f &gt; start]</code>, <code>down = [f for f in reqs if f &lt; start][::-1]</code>. Return <code>same + (up + down if direction == \"up\" else down + up)</code>.");
HZ("blld-elevator-2",
"Strict first come, first served means you stop at the first person who doesn't fit, even if someone behind them would. Slicing a list at an index gives the boarded and waiting parts.",
"Walk the queue with an index while the next person's weight still fits under capacity, adding it to the load. The index then splits the queue.",
"<code>i = 0</code>; <code>while i &lt; len(queue) and load + queue[i] &lt;= capacity: load += queue[i]; i += 1</code>. Return <code>load, queue[:i], queue[i:]</code>.");
HZ("zl16",
"Dispatching is choosing the minimum of a cost function, with ties broken by id. The cost rewards cars already heading toward the call in the requested direction and penalises cars heading away.",
"For each car compute the distance. If it moves in the call's direction and toward the floor (up and at or below it, or down and at or above it), cost = distance; idle cars cost distance + 1; everything else distance + 10.",
"Define <code>cost(e)</code> as above with <code>toward = (d == \"up\" and floor &lt;= call_floor) or (d == \"down\" and floor &gt;= call_floor)</code>. Return <code>min(elevators, key=lambda e: (cost(e), e[0]))[0]</code>.");
HZ("blld-elevator-3",
"Energy is a sum over moves with different costs up (3 per floor) and down (1 per floor), plus 2 per stop. Comparing strategies means computing the same cost for two visiting orders.",
"<code>energy</code> walks the stops, adding the direction-dependent travel cost and the stop cost. The LOOK order is requests at or above start in ascending order, then the rest descending. Compare the two costs, preferring LOOK on a tie.",
"energy: <code>cost += 3 * (f - cur) if f &gt; cur else (cur - f)</code>, then <code>cost += 2</code>. compare: build <code>look</code> with two sorted lists; return <code>(\"look\" if look_cost &lt;= fcfs_cost else \"fcfs\", fcfs_cost, look_cost)</code>.");
HZ("lo40",
"A time-step simulation: each tick, apply the steps in the exact order given. Pending floors are a set; arrivals come from the time-sorted request list using an index pointer.",
"Each tick: add newly arrived calls; if the car is at a pending floor, record the stop and clear it; if nothing is pending, either finish (no calls left to arrive) or wait; otherwise reverse when nothing pending lies ahead, then move one floor. Time advances every tick.",
"<code>d = 1</code> or <code>-1</code>. A floor f is ahead when <code>(f - floor) * d &gt; 0</code>. Loop: add arrivals while <code>reqs[i][0] &lt;= t</code>; stop check; idle check (<code>return stops</code> if <code>i &gt;= len(reqs)</code>, else <code>t += 1; continue</code>); reverse if needed; <code>floor += d; t += 1</code>.");
// ==== lld.snake ====
HZ("xc19",
"Snakes and ladders are one jump map: <code>jumps.get(square, square)</code> follows a jump if there is one. A deque gives fair turns (take from the front, put back at the end). Injected dice are just a function the game calls.",
"<code>move</code> falls back to the landing square when it isn't a jump start. <code>play_turn</code> takes the current player from the left of the deque, calls <code>self.dice()</code> for the roll, and appends the player again at the right.",
"Blanks in order: <code>nxt</code>, <code>popleft</code>, <code>dice</code>, <code>append</code>.");
HZ("lo10",
"Simulate one player: a roll past the end is ignored; a landing square may be the start of a jump. Stop as soon as the player is exactly on the last square.",
"For each roll, move only if you stay within the board, then follow a jump if there is one. Break out once you reach size.",
"<code>pos = 0</code>; for r in rolls: if <code>pos + r &lt;= size</code>: <code>pos = jumps.get(pos + r, pos + r)</code>; if <code>pos == size</code>: break. Return pos.");
HZ("blld-snake-1",
"Validation is a list of independent checks per jump, each adding a message. Python's chained comparison <code>2 &lt;= s &lt;= size - 1</code> checks a range in one go.",
"For every (start, end): start must be in 2..size−1, end in 1..size, start and end must differ, and the end must not itself be the start of another jump. Collect all messages and sort them.",
"Loop over <code>jumps.items()</code>; append <code>str(s) + \": start out of range\"</code> and so on for each failed check (the chain check is <code>e in jumps and e != s</code>). Return <code>sorted(out)</code>.");
HZ("ld20",
"Turns rotate through players with <code>i % n_players</code>. Snakes and ladders are one jump map, followed with <code>jumps.get(square, square)</code>. Overshooting means not moving at all.",
"For each roll, find whose turn it is. If the move stays within 100, move and follow any jump. If that player is now on 100, they win immediately.",
"<code>pos = [0] * n_players</code>; for <code>i, r in enumerate(rolls)</code>: <code>p = i % n_players</code>; if <code>pos[p] + r &lt;= 100</code>: <code>pos[p] = jumps.get(pos[p] + r, pos[p] + r)</code>; if 100 return <code>(p, pos)</code>. After the loop return <code>(None, pos)</code>.");
HZ("blld-snake-2",
"Reachability is a graph search: squares are nodes and each roll (followed by any jump) is an edge. Any search (DFS or BFS) with a visited set finds every square you can end a turn on.",
"Start from 0. From each square try rolls 1..6 without passing size, follow jumps, and add unseen squares. Jump starts are never stood on because you always follow the jump. Exclude the start square 0 from the answer.",
"<code>seen, stack = {0}, [0]</code>; pop a square, for r in 1..6: <code>n = pos + r</code>, break if past size, <code>n = jumps.get(n, n)</code>, push if new. Return <code>sorted(seen - {0})</code>.");
HZ("blld-snake-3",
"Simulate each game separately and aggregate: a count, a running total for the average, and a dict counting how often each jump start was used. <code>enumerate(rolls, 1)</code> numbers the rolls from 1.",
"For each game, play rolls until the player reaches size (no overshoot). Each landing on a jump start counts that jump, finished or not. A finished game adds 1 to the count and its number of rolls to the total.",
"Inner loop: if <code>pos + r &lt;= size</code>: <code>pos += r</code>; if <code>pos in jumps</code>: count it, <code>pos = jumps[pos]</code>. If <code>pos == size</code>: update finished and total, break. Average: <code>round(total / finished, 2) if finished else None</code>.");
HZ("zl17",
"The snake is a deque of cells (head at the left) plus a set of the same cells for O(1) collision checks. Moving is \"add a new head, drop the tail\", except when eating, when the tail stays.",
"Compute the new head; a wall hit ends the game (remember that in a flag: every later move answers -1). Decide whether this move eats the next food. If not, remove the tail first (so moving into the cell the tail is leaving is allowed). Then a collision with the body ends the game; otherwise add the head and, if it ate, advance the food and the score.",
"<code>STEP = {\"U\": (-1, 0), ...}</code>. <code>eat = self.food and self.food[0] == (r, c)</code>. If not eat: <code>tail = self.body.pop()</code>, discard from cells. If <code>(r, c) in self.cells</code>: set <code>self.over = True</code> and return -1. <code>appendleft</code>, add; if eat: <code>popleft</code> the food, <code>score += 1</code>. Return score.");
HZ("lo41",
"Fewest rolls is a shortest path where every move costs 1, so BFS from square 0. To get the lexicographically smallest list among the shortest, try rolls 1 to 6 in order and record each square's parent the first time you see it.",
"BFS over squares: from each square try rolls 1..6 (stop once a roll passes size), follow jumps, and the first time you reach a square remember (previous square, roll). When size comes off the queue, walk the parents back to rebuild the rolls.",
"<code>parent = {0: None}</code>, <code>q = deque([0])</code>. For r in 1..6: <code>nxt = pos + r</code>; break if <code>nxt &gt; size</code>; <code>nxt = jumps.get(nxt, nxt)</code>; if new, <code>parent[nxt] = (pos, r)</code> and enqueue. On reaching size, follow parents and reverse. Return None if the queue empties.");
// ==== lld.tictactoe ====
HZ("xc20",
"Each line has a running sum: +1 per X, −1 per O. A player has filled a line when its absolute value reaches n. The anti-diagonal is the set of cells with <code>r + c == n - 1</code>. Validation needs a record of the cells already played.",
"The code checks <code>taken</code> but never adds to it, so a cell can be played twice. The anti-diagonal test doesn't match (0, 2), (1, 1), (2, 0). And comparing raw counters with <code>n</code> can never detect O's win, whose counters reach <code>-n</code>.",
"Add <code>self.taken.add((r, c))</code> after validation; use <code>if r + c == self.n - 1</code>; compare <code>abs(...)</code> of each counter with <code>self.n</code>.");
HZ("ld21",
"Instead of scanning the board, keep a running sum per row, per column and for both diagonals: +1 for player 1 and −1 for player 2. A line is complete for one player exactly when its absolute sum is n.",
"Each move updates its row and column, the main diagonal if <code>row == col</code>, and the anti-diagonal if <code>row + col == n - 1</code>. Then check whether any of those four sums has absolute value n.",
"<code>d = 1 if player == 1 else -1</code>; update the counters; <code>if self.n in (abs(self.rows[row]), abs(self.cols[col]), abs(self.diag), abs(self.anti)): return player</code>; else return 0.");
HZ("lo11",
"A 3 × 3 board has 8 lines: 3 rows, 3 columns, 2 diagonals. Build each line as a 3-character string and compare it with \"XXX\" and \"OOO\".",
"The rows are the board strings. Build the columns with <code>\"\".join</code> over the rows, and the two diagonals with indexes (i, i) and (i, 2 − i).",
"<code>lines = list(board)</code> + columns + <code>\"\".join(board[i][i] ...)</code> + <code>\"\".join(board[i][2 - i] ...)</code>. Return <code>line[0]</code> for the first line in <code>(\"XXX\", \"OOO\")</code>, else None.");
HZ("blld-tictactoe-1",
"On any board, a line of k starts at some cell and goes in one of four directions: right, down, down-right, down-left. Checking every start cell in those four directions finds every run of k.",
"For each non-empty cell and each direction, build the k cells of the run and check they're all on the board and hold the same mark. Collect the players found in a set.",
"Loop r, c; skip \".\"; for <code>(dr, dc)</code> in the four directions: <code>cells = [(r + i * dr, c + i * dc) for i in range(k)]</code>; if all in bounds and equal to p, add p. Return <code>sorted(found)</code>.");
HZ("ld22",
"Gravity: a height per column tells you which row the next piece lands in. Only lines through the new piece can be new wins, so count matching pieces from it both ways along four directions.",
"For each move: work out whose turn it is, refuse a full column, place the piece at <code>height[c]</code> and increment the height. For each direction (0, 1), (1, 0), (1, 1), (1, −1), start the count at 1 and walk outwards both ways while cells match.",
"<code>p = 1 if i % 2 == 0 else 2</code>; full column → -1. For each <code>(dr, dc)</code> and each sign <code>s</code> in (1, -1): step <code>rr, cc = r + dr * s, c + dc * s</code> while in bounds and equal to p. If count ≥ 4 return p. After all moves return 0.");
HZ("blld-tictactoe-2",
"A Game object holds the grid, whose turn it is, the move count and whether the game is over. Validate in order (game over, off the board, occupied) before changing anything, and reuse the given <code>winners</code> for the win check.",
"move places the current mark and counts the move. If the current player is now among the winners, end the game. If the board is full, it's a draw. Otherwise switch turns and report who's next.",
"Raise ValueError for the three invalid cases. After placing, <code>if self.turn in winners([\"\".join(row) for row in self.grid], self.k)</code> → over, return <code>self.turn + \" wins\"</code>; if <code>moves == rows * cols</code> → \"draw\"; else switch and return <code>\"next \" + self.turn</code>.");
HZ("blld-tictactoe-3",
"A threat is an empty cell where playing would win immediately. Try it on a copy: place the mark, ask the given <code>winners</code>, and leave the original board untouched.",
"For every empty cell, build a copy of the board with the player's mark in that cell (strings are immutable, so rebuild that row) and check whether the player wins. Visiting cells in row order gives a sorted list.",
"For r, row and c, ch: if <code>ch == \".\"</code>: <code>trial = list(board)</code>; <code>trial[r] = row[:c] + player + row[c + 1:]</code>; if <code>player in winners(trial, k)</code>, append <code>(r, c)</code>.");
HZ("x1",
"Split responsibilities: a Board knows cells (place, full, win check), a Player is a name and a mark, and a Game runs turns. A win is a full row, column, main diagonal or anti-diagonal of one mark.",
"<code>Game.play</code> works in order: if the game is over, say so; try to place the current player's mark (out of range or taken means \"invalid move\" and the turn doesn't change); check for a win, then a full board; otherwise hand the turn to the other player.",
"Board: an n×n grid of None; <code>place</code> returns False on a bad cell; <code>has_won(mark)</code> checks rows, columns and both diagonals with <code>all</code>. Game keeps <code>players</code>, <code>turn</code> (0/1) and <code>over</code>; on a win set over and return f\"{name} wins\", on a full board set over and return \"draw\", else flip turn and return \"next\".");
HZ("lo42",
"Minimax: a position's value for the player who just moved is the negative of the best value the opponent can get next. Scoring a win as 10 minus depth prefers faster wins and slower losses. <code>functools.lru_cache</code> memoises positions given as strings.",
"Write a recursive <code>value(board, mover, depth)</code>: if the previous player has won, return 10 − depth; if the board is full, 0; otherwise the negative of the best child value. <code>best_move</code> tries each empty cell in index order and keeps the highest score (strictly greater, so ties keep the lowest index).",
"List the 8 lines as index triples. In <code>value</code>: <code>return -max(value(b[:i] + mover + b[i+1:], other, depth + 1) for empty i)</code>. In <code>best_move</code>: <code>s = value(board[:i] + player + board[i+1:], other, 1)</code>; update when <code>best is None or s &gt; best</code>.");
