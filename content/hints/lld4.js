// ==== lld.chess ====
HZ("xc31",
"Polymorphism through data: the shared algorithm lives in the base class, and subclasses only provide class attributes (directions and whether they slide). Sliding pieces repeat a direction until something stops them.",
"Loop over the piece's own <code>dirs</code>. A square holding a piece of the same <code>color</code> blocks the direction. After adding a square, stop if it held an enemy or if the piece doesn't <code>slides</code>. A king uses the queen's eight directions without sliding.",
"Blanks in order: <code>dirs</code>, <code>color</code>, <code>slides</code>, <code>Queen.dirs</code>.");
HZ("lo20",
"A knight has 8 possible jumps (±1, ±2 and ±2, ±1). Convert the square to numbers, try each jump and keep those that stay on the board.",
"Compute file and rank indexes, add each offset, check both are within 0..7, and convert back to a square name.",
"<code>f, r = ord(square[0]) - ord(\"a\"), int(square[1]) - 1</code>; for each <code>(df, dr)</code>: if on the board, append <code>chr(ord(\"a\") + nf) + str(nr + 1)</code>. Return sorted.");
HZ("blld-chess-1",
"A FEN row mixes piece letters with digits that stand for runs of empty squares. <code>str.isdigit</code> tells them apart.",
"Go through the characters: a digit adds that many \".\" entries; a letter adds itself.",
"<code>for ch in row: if ch.isdigit(): out += [\".\"] * int(ch) else: out.append(ch)</code>.");
HZ("blld-chess-2",
"The first FEN field lists rows from rank 8 down to rank 1, separated by \"/\". Reuse the given expand for each row and name squares by file letter and rank number.",
"Split off the first field, split it into rows, and for row i (rank 8 − i) go through the expanded squares, recording each non-empty one.",
"<code>for i, row in enumerate(fen.split()[0].split(\"/\"))</code>: <code>rank = 8 - i</code>; <code>for f, piece in enumerate(expand(row))</code>: if not \".\", <code>out[\"abcdefgh\"[f] + str(rank)] = piece</code>.");
HZ("blld-chess-3",
"Material: a value table by lower-case letter; uppercase pieces count positive, lowercase negative. Pawn attacks: diagonally forward one rank, where forward depends on colour.",
"material sums value × sign over all pieces. pawn_attacks finds that colour's pawns, and for each adds the two diagonal squares one rank ahead that are on the board; return them sorted.",
"<code>VAL = {\"p\": 1, \"n\": 3, \"b\": 3, \"r\": 5, \"q\": 9, \"k\": 0}</code>. Pawn and step: <code>(\"P\", 1)</code> for white, <code>(\"p\", -1)</code> for black; for <code>df in (-1, 1)</code> check <code>0 &lt;= nf &lt; 8 and 1 &lt;= nr &lt;= 8</code>.");
HZ("ld33",
"Convert squares to coordinates (file = letter − \"a\", rank = digit − 1). Knights jump by fixed offsets; rooks, bishops and queens slide along direction vectors until the edge or a piece.",
"Knight: try the 8 jumps and keep on-board squares not occupied by your own pieces. Sliders: for each direction, step until off the board; stop before your own piece; add an enemy square and then stop; otherwise add and continue.",
"Rook directions <code>[(1, 0), (-1, 0), (0, 1), (0, -1)]</code>, bishop the four diagonals, queen both. Inner loop: <code>if sq in own: break</code>; <code>out.append(sq)</code>; <code>if sq in enemy: break</code>. Return sorted.");
HZ("zl27",
"Reverse the question: instead of generating every enemy move, check each enemy piece against the king's square with its attack pattern. Sliding attacks also need the squares between to be empty.",
"Find the king. For each opposing piece compute (dx, dy) to the king: a knight attacks if {|dx|, |dy|} = {1, 2}; a pawn if |dx| = 1 and dy is its forward direction; a king if both are at most 1; rooks/queens along a line and bishops/queens along a diagonal if the path is clear.",
"Step for sliders: <code>((dx &gt; 0) - (dx &lt; 0), (dy &gt; 0) - (dy &lt; 0))</code>. <code>clear</code> walks from the attacker towards the king, returning False on any occupied square before reaching it. White pawns attack with <code>dy == 1</code>, black with <code>dy == -1</code>.");
// ==== lld.splitwise ====
HZ("xc21",
"Money in integer cents with leftover cents assigned to specific people keeps totals exact. Net balances: the payer gains the amount, each participant loses their share. Greedy settle-up: biggest creditor and biggest debtor, pay <code>min(credit, debt)</code>, repeat.",
"<code>equal</code> compares each person's index with the leftover count. <code>add</code> credits the payer with the full amount. In <code>settle</code> the debtor's balance is negative, so what they owe is its negation; a person whose balance reaches zero is removed from the dict so the loop ends.",
"Blanks in order: <code>extra</code>, <code>amount</code>, <code>-bal[d]</code>, <code>del</code>.");
HZ("lo12",
"<code>divmod(amount, n)</code> gives the equal base share and how many cents are left over. Giving the leftover cents one each to the first people makes the shares add up exactly.",
"Every person gets the base share, and the first <code>extra</code> people (by position in the list) get one more cent.",
"<code>base, extra = divmod(amount, len(people))</code>; <code>return {p: base + (1 if i &lt; extra else 0) for i, p in enumerate(people)}</code>.");
HZ("blld-splitwise-1",
"A net balance is what a person paid minus what they owe. Each expense adds its amount to the payer and subtracts each participant's share, where shares are equal with leftover cents going to the first participants.",
"For each expense, credit the payer, compute the base share and the leftover count with divmod, and debit each participant their share. Use <code>get(p, 0)</code> so everyone who appears gets an entry.",
"<code>bal[payer] = bal.get(payer, 0) + amount</code>; <code>base, extra = divmod(amount, len(people))</code>; for <code>i, p</code>: <code>bal[p] = bal.get(p, 0) - (base + (1 if i &lt; extra else 0))</code>. Return bal.");
HZ("zl18",
"Each split type turns an amount into per-person shares that must add up exactly. Integer cents with <code>divmod</code> handle equal splits; exact and percent splits validate their input and raise ValueError when it doesn't add up.",
"A helper <code>_shares(amount, split)</code> handles the three kinds. add credits the payer with the amount and debits each share. balances returns the non-zero nets.",
"equal: <code>base, extra = divmod(amount, len(data))</code>, extra cent for <code>i &lt; extra</code>. exact: check <code>sum == amount</code>. percent: check <code>sum == 100</code>, share <code>amount * pct // 100</code>, then hand out what is left over, one cent each. balances: <code>{p: v for p, v in self.net.items() if v}</code>.");
HZ("blld-splitwise-2",
"Convert first, then reuse: change every expense to base cents and pass the converted list to the given <code>balances</code>. A 4-tuple carries a currency; a 3-tuple is already in base cents.",
"For each expense, if it has a currency, multiply the amount by that currency's rate and round to whole cents. Build a list of 3-tuples and hand it to <code>balances</code>.",
"Loop: <code>if len(e) == 4: payer, amount, people, cur = e; amount = round(amount * rates[cur])</code>, else unpack 3. Append <code>(payer, amount, people)</code>; <code>return balances(base)</code>.");
HZ("blld-splitwise-3",
"Use balances: the effect of one expense on a person is just <code>balances([expense])</code> for that person. A running total accumulates the effects in order.",
"Walk the expenses with their index and skip those where the person is neither the payer nor a participant. For the others, compute the effect, add it to the running total and record (index, effect, running total).",
"<code>if e[0] != person and person not in e[2]: continue</code>; <code>effect = balances([e]).get(person, 0)</code>; <code>running += effect</code>; append <code>(i, effect, running)</code>.");
HZ("ld23",
"Turn the expenses into one net balance per person (paid minus share). Then settle greedily: repeatedly pair the person owed the most with the person who owes the most, and pay the smaller of the two amounts. Use a small threshold (0.005) to ignore float dust.",
"Build balances: the payer gains the amount, each participant loses <code>amount / len(people)</code>. Loop: sort creditors by (−balance, name) and debtors by (balance, name); stop when either list is empty; pay <code>round(min(credit, −debt), 2)</code> from the debtor to the creditor and update both.",
"<code>cred = sorted((p for p in bal if bal[p] &gt; 0.005), key=lambda p: (-bal[p], p))</code>, <code>debt</code> similarly with <code>&lt; -0.005</code>. Append <code>(d, c, x)</code>; <code>bal[c] -= x</code>; <code>bal[d] += x</code>. Return the list when either side is empty.");
// ==== lld.movie ====
HZ("xc22",
"A seat in a show moves free → held (with an expiry) → booked. Expiry can be applied lazily: whenever a seat is looked at, a lapsed hold becomes free. Group holds are all or nothing: check every seat before changing any.",
"<code>_state</code> compares <code>now</code> with the stored expiry. <code>hold</code> refuses if any seat isn't <code>\"free\"</code>. <code>pay</code> requires each seat's (state, user) to be (\"held\", this user), then sets each one to the booked state.",
"Blanks in order: <code>exp</code>, <code>\"free\"</code>, <code>user</code>, <code>\"booked\"</code>.");
HZ("lo13",
"Row letters come from <code>chr(ord(\"A\") + r)</code> and seat numbers start at 1, so a label is a letter plus <code>str(c + 1)</code>. A set makes \"is it booked?\" fast.",
"Put the booked labels in a set. For each row build a string, character by character: \"X\" if that seat's label is in the set, otherwise \".\".",
"<code>taken = set(booked)</code>; return <code>[\"\".join(\"X\" if chr(ord(\"A\") + r) + str(c + 1) in taken else \".\" for c in range(cols)) for r in range(rows)]</code>.");
HZ("blld-movie-1",
"Row letters compare alphabetically, so <code>row &lt;= \"C\"</code> means rows A–C. Integer cents and <code>//</code> round down. Apply discounts in the stated order: matinee first, then child.",
"Choose the base price from the row band, take 20% off for shows before 17:00, then halve it for children under 12.",
"<code>base = 800 if row &lt;= \"C\" else (1200 if row &lt;= \"H\" else 1000)</code>; if <code>hour &lt; 17</code>: <code>base = base * 80 // 100</code>; if <code>age &lt; 12</code>: <code>base //= 2</code>. Return base.");
HZ("zl19",
"Scan every possible block: for each row and each starting column, the block is free if that slice of the row string equals <code>\".\" * k</code>. Choose the minimum by a tuple (distance, row, column).",
"Work out the centre row and column as floats. For each free block, its middle is <code>first_col + (k - 1) / 2</code>; its score is the row distance plus the column distance from the centre. Keep the smallest (score, r, c).",
"<code>cr, cc = (rows - 1) / 2, (cols - 1) / 2</code>; loop <code>c in range(cols - k + 1)</code>; if <code>line[c:c + k] == \".\" * k</code>: <code>score = (abs(r - cr) + abs(c + (k - 1) / 2 - cc), r, c)</code>. Return <code>(best[1], best[2])</code> or None.");
HZ("blld-movie-2",
"\"Every 4th ticket free, cheapest in each group\" means: sort prices from high to low, and the tickets at positions 3, 7, 11, … are free. Slicing with a step, <code>prices[3::4]</code>, picks exactly those.",
"Price every ticket with price, sort the prices descending and sum them. With the promotion, subtract the sum of every 4th price.",
"<code>prices = sorted((price(*t) for t in tickets), reverse=True)</code>; <code>total = sum(prices)</code>; if <code>promo == \"4for3\"</code>: <code>total -= sum(prices[3::4])</code>.");
HZ("blld-movie-3",
"Work in minutes since midnight. Rounding up to the next quarter hour is ceiling division: <code>-(-x // 15) * 15</code>. Films rotate with an index modulo the list length.",
"Start at opening time. Repeatedly take the next film in rotation; stop if it would end after closing; otherwise record it and move the clock to the end time plus cleanup, rounded up to a quarter hour.",
"<code>to_min(\"HH:MM\")</code> helper. Loop: <code>title, length = films[i % len(films)]</code>; break if <code>t + length &gt; end</code>; append <code>\"%02d:%02d %s\" % (t // 60, t % 60, title)</code>; <code>t = -(-(t + length + cleanup) // 15) * 15</code>; <code>i += 1</code>.");
HZ("ld24",
"A hold is (user, expiry). A seat is free for a user if it isn't booked and either has no hold, is held by that same user, or its hold has expired. Holding a group is all or nothing: check every seat first.",
"Write a <code>_free(seat, user, now)</code> helper. hold checks all seats with it, then records <code>(user, now + minutes)</code> for each. confirm turns this user's unexpired holds into bookings. available lists seats free for nobody in particular.",
"State: <code>booked</code> dict and <code>holds</code> dict. <code>_free</code>: not booked and (<code>h is None or h[0] == user or now &gt;= h[1]</code>). confirm: <code>mine = [s for s, (u, exp) in holds.items() if u == user and now &lt; exp]</code>; book them, delete the holds, return sorted.");
// ==== lld.hotel ====
HZ("xc32",
"Stays are half-open: <code>range(check_in, check_out)</code> is exactly the nights used. Validate input before doing any work, and make cancellation idempotent by removing the booking record.",
"Booking (and cancelling) uses <code>check_out + 1</code>, so the departure day is treated as a night and back-to-back stays clash. A stay with <code>check_out &lt;= check_in</code> isn't refused, and <code>min()</code> over an empty range raises. <code>cancel</code> reads the booking but leaves it in place, so a second cancel releases the nights again.",
"Use <code>range(check_in, check_out)</code> everywhere (and pass <code>check_out</code> to <code>free</code>); start <code>book</code> with <code>if check_out &lt;= check_in: return None</code>; use <code>self.bookings.pop(bid)</code> and <code>range(a, b)</code> in cancel.");
HZ("blld-hotel-1",
"A filter with three statuses: checkout rooms always need cleaning, stay rooms only when enough days have passed, vacant rooms never.",
"Keep the room numbers whose status is \"checkout\", or \"stay\" with <code>today - last &gt;= every</code>, and sort them.",
"<code>return sorted(n for n, (status, last) in rooms.items() if status == \"checkout\" or (status == \"stay\" and today - last &gt;= every))</code>.");
HZ("lo21",
"<code>date.fromisoformat</code> parses \"YYYY-MM-DD\"; adding <code>timedelta(days=1)</code> moves to the next day and handles month ends. A stay is half-open: up to, not including, check-out.",
"Start at the check-in date and keep adding one day while the date is before check-out, recording each one in ISO form.",
"<code>d, end = date.fromisoformat(check_in), date.fromisoformat(check_out)</code>; <code>while d &lt; end: out.append(d.isoformat()); d += timedelta(days=1)</code>.");
HZ("blld-hotel-2",
"Priority then preference: serve guests who need accessible rooms first, then the rest, each in their original order. For each guest, filter rooms that satisfy the hard requirement, prefer those on the wanted floor, and take the lowest number.",
"Keep the free rooms sorted. For each guest (accessible-needing ones first), list rooms that are accessible if needed, narrow to the wanted floor if any match, and take the first; record it (or None) and remove it from the free list.",
"Order: <code>[g for g in guests if g[2]] + [g for g in guests if not g[2]]</code>. <code>ok = [r for r in free if r[2] or not need]</code>; <code>pref = [r for r in ok if r[1] == floor]</code>; <code>pick = (pref or ok or [None])[0]</code>.");
HZ("blld-hotel-3",
"Ranking with a tuple key: higher tier first (negate it), then earlier booking. Everyone after the first <code>capacity</code> in that order is walked.",
"Sort the arrivals by (−tier, booked_day), slice off the first capacity guests, and return the remaining names sorted.",
"<code>ranked = sorted(arrivals, key=lambda a: (-a[1], a[2]))</code>; <code>return sorted(a[0] for a in ranked[capacity:])</code>.");
HZ("zl28",
"Price night by night, applying multipliers in the stated order (weekend first, then high occupancy), then apply any whole-stay discount and round at the end.",
"Walk the nights and occupancies together with zip. Each night starts at base, gets ×1.25 on Fri/Sat and ×1.2 when occupancy ≥ 80. Sum them; stays of 7+ nights get ×0.9.",
"<code>for day, occ in zip(nights, occupancy)</code>: <code>p = base</code>; <code>if day in (\"Fri\", \"Sat\"): p *= 1.25</code>; <code>if occ &gt;= 80: p *= 1.2</code>; <code>total += p</code>. Then the long-stay discount and <code>round(total, 2)</code>.");
HZ("ld34",
"Bookings are half-open intervals [check_in, check_out); two overlap if <code>a_in &lt; b_out and b_in &lt; a_out</code>. Keep a list of bookings per room and try rooms of the right type in number order.",
"book walks the rooms sorted by number, skips other types, and takes the first whose bookings all don't overlap the new stay. cancel finds the booking with that check-in day in that room and removes it.",
"<code>if all(not (check_in &lt; o and i &lt; check_out) for i, o in self.bookings[r])</code>: append and return r. cancel: loop <code>self.bookings.get(room, [])</code>; on <code>b[0] == check_in</code> remove it and return True.");
HZ("lo50",
"Hotels sell nights of a room type: keep a counter of rooms used per (type, date). A booking is all or nothing: check every night first, then reserve them all. Friday and Saturday are <code>weekday()</code> 4 and 5.",
"available is the minimum free count over the stay's nights. book checks that no night is full, increments every night, prices each night (weekend or weekday rate), stores the booking under the next id and returns (id, total). cancel decrements its nights.",
"A <code>nights</code> generator over dates. book: <code>if any(self.used.get((kind, d), 0) &gt;= self.rooms[kind] for d in ns): return None</code>; total <code>sum(weekend if d.weekday() in (4, 5) else weekday for d in ns)</code>. cancel: <code>pop</code> the booking and decrement each night.");
// ==== lld.ratelimiter ====
HZ("xc23",
"Token bucket: refill lazily from the time since the last update, cap at capacity, spend one token per allowed request. The stored (tokens, time) pair must always describe the same moment, or the next refill counts the same seconds twice.",
"The refill has no cap, so a long-idle user gets an unlimited burst. The comparison refuses a request when exactly one token is available. And a refused request stores the refilled tokens with the old time, so the next call adds that refill again.",
"Use <code>min(self.capacity, tokens + (now - last) * self.rate)</code>; use <code>tokens &gt;= 1</code>; store <code>(tokens, now)</code> on refusal.");
HZ("lo14",
"Fixed windows: integer division <code>t // w</code> gives the window number. Count requests per window in a dict.",
"For each request, increase its window's count and allow it if the count is still within the limit.",
"<code>k = t // w</code>; <code>counts[k] = counts.get(k, 0) + 1</code>; <code>out.append(counts[k] &lt;= limit)</code>.");
HZ("oc4",
"Remember, per message, the earliest time it may be printed again. A dict from message to that time is enough.",
"A message may print if the current timestamp has reached its allowed time (or it was never printed). When it prints, its next allowed time becomes timestamp + 10.",
"Keep <code>next_ok = {}</code>. If <code>timestamp &gt;= next_ok.get(message, 0)</code>, set <code>next_ok[message] = timestamp + 10</code> and return True; otherwise return False.");
HZ("blld-ratelimiter-1",
"The sliding window counter keeps a count per fixed window and estimates the last full window as: previous window's count × the fraction of it still inside the sliding window, plus the current window's count.",
"For each request, find the current window, the overlap fraction <code>1 - (t % window) / window</code> and the estimate. Allow if the estimate is below the limit, and only then count the request.",
"<code>cur = t // window</code>; <code>est = counts.get(cur - 1, 0) * overlap + counts.get(cur, 0)</code>; <code>ok = est &lt; limit</code>; if ok, increment <code>counts[cur]</code>; append ok.");
HZ("blld-ratelimiter-2",
"A leaky bucket is a queue whose level drains at a constant rate. Like the token bucket, drain lazily from the time since the last request, never below zero.",
"For each arrival, drain <code>(t - last) × rate</code> from the level, then accept the request if one more fits under capacity (raising the level), otherwise drop it.",
"<code>level, last = 0.0, None</code>; if last is not None: <code>level = max(0.0, level - (t - last) * rate)</code>; <code>last = t</code>; if <code>level + 1 &lt;= capacity</code>: <code>level += 1</code>, True; else False.");
HZ("blld-ratelimiter-3",
"Quotas reset per local day, so the counter key is (user, local day). Local hour = UTC hour + offset; the day is local hour // 24 (floor division also handles negative offsets).",
"For each event, compute the user's local day, increase that (user, day) counter, and allow while the count is within the limit.",
"<code>key = (user, (hour + offsets[user]) // 24)</code>; <code>used[key] = used.get(key, 0) + 1</code>; <code>out.append(used[key] &lt;= limit)</code>.");
HZ("ld25",
"Token bucket: tokens refill continuously at <code>rate</code> per second, capped at <code>capacity</code>. Refill lazily: on each call add <code>elapsed × rate</code> since the last call. A request spends one whole token.",
"Start full with no last time. On each call, if there was a previous call, refill (capped), then remember the time. If at least one token is available, spend it and allow.",
"<code>if self.last is not None: self.tokens = min(self.capacity, self.tokens + (now - self.last) * self.rate)</code>; <code>self.last = now</code>; if <code>tokens &gt;= 1</code>: subtract 1, return True; else False.");
HZ("zl20",
"A sliding log keeps the timestamps of each user's allowed requests in a deque. Before deciding, drop timestamps that have fallen out of the window from the left. Plans just change the limit and window.",
"Look up the plan's (limit, window). Remove log entries with <code>t - entry &gt;= window</code>. If fewer than limit remain, record t and allow; otherwise refuse (and record nothing).",
"<code>log = self.logs.setdefault(user, deque())</code>; <code>while log and t - log[0] &gt;= window: log.popleft()</code>; <code>if len(log) &lt; limit: log.append(t); return True</code>; return False.");
HZ("lo43",
"One token bucket per (user, endpoint), stored as (tokens, last time) and created full on first use. Rules come from the endpoint, with \"*\" as the default. Retry-after is how long the missing tokens take to refill.",
"Look up (capacity, rate). Refuse immediately with None if the cost can never fit. Otherwise refill since the last update (capped), and either spend the cost and allow, or store the refilled level and return the wait time.",
"<code>cap, rate = self.rules.get(endpoint, self.rules[\"*\"])</code>; <code>tokens, last = self.b.get(key, (cap, now))</code>; refill with <code>min</code>; success → store <code>(tokens - cost, now)</code>, <code>(True, 0)</code>; else store <code>(tokens, now)</code>, return <code>(False, round((cost - tokens) / rate, 2))</code>.");
// ==== lld.logger ====
HZ("xc24",
"Logging filters twice: the logger's level decides whether a record exists at all, and each handler's level decides whether that handler wants it. Formatting the message only after the logger's check keeps filtered calls cheap. <code>str.format(**d)</code> fills named fields from a dict.",
"<code>handle</code> compares the record's level with the handler's own <code>level</code> and formats with the record's fields. <code>log</code> loops over the logger's list of handlers and calls each one's <code>handle</code> method.",
"Blanks in order: <code>level</code>, <code>record</code>, <code>handlers</code>, <code>handle</code>.");
HZ("lo15",
"Give the levels numbers so they compare. The level name sits between the first \"[\" and the first \"]\" of the line.",
"For each line, extract its level with slicing up to <code>line.index(\"]\")</code> and keep the line if its rank is at least the requested level's.",
"<code>RANK = {\"DEBUG\": 10, \"INFO\": 20, \"WARNING\": 30, \"ERROR\": 40}</code>; <code>return [l for l in lines if RANK[l[1:l.index(\"]\")]] &gt;= RANK[level]]</code>.");
HZ("blld-logger-1",
"<code>str.format_map(mapping)</code> looks fields up in the mapping, and a dict subclass with <code>__missing__</code> decides what a missing key returns.",
"Define a dict subclass whose <code>__missing__</code> returns \"-\", wrap the record in it, and format the pattern with format_map.",
"<code>class Default(dict): def __missing__(self, key): return \"-\"</code>; <code>return pattern.format_map(Default(record))</code>.");
HZ("blld-logger-2",
"<code>shlex.split</code> splits like a shell: spaces separate parts, but double-quoted text stays together with the quotes removed. Each part is then key=value.",
"Split the line with shlex, split each part at the first \"=\", and convert values made only of digits to int.",
"<code>for part in shlex.split(line): k, v = part.split(\"=\", 1); out[k] = int(v) if v.isdigit() else v</code>.");
HZ("zl21",
"Size-based rotation: before writing a line that would push the current file past the limit, shift the backups (app.log.1 → app.log.2, …, dropping the oldest), move app.log to app.log.1 and start an empty app.log. Shift from the oldest end so nothing is overwritten.",
"Track the current file's size in bytes (line length + 1). On write, rotate first if the file isn't empty and the new line wouldn't fit, then append. files returns the non-empty entries.",
"<code>_rotate</code>: <code>for i in range(backups - 1, 0, -1)</code> move <code>app.log.{i}</code> to <code>app.log.{i + 1}</code>; if backups: <code>f[\"app.log.1\"] = f[\"app.log\"]</code>; reset app.log and size. write: <code>if self.size and self.size + n &gt; self.max: self._rotate()</code>.");
HZ("blld-logger-3",
"Reuse the given <code>parse</code>. <code>**where</code> collects keyword filters into a dict; a record matches if every filter equals the record's field. <code>dict.get</code> returns None for a missing field.",
"query parses all lines and keeps records where all <code>r.get(k) == v</code>. count_by parses each line and counts the value of the field (None when absent).",
"query: <code>[r for r in recs if all(r.get(k) == v for k, v in where.items())]</code>. count_by: <code>v = parse(l).get(field)</code>; <code>out[v] = out.get(v, 0) + 1</code>.");
HZ("ld26",
"Map level names to numbers so they compare (DEBUG 10 … ERROR 40). Handlers are any objects with an <code>emit(line)</code> method (duck typing). Shortcut methods just call <code>log</code> with a fixed level.",
"log checks the message's level against the logger's level, builds one formatted line and passes it to every handler. info and error delegate to log; set_level replaces the level.",
"<code>if self.LEVELS[level] &gt;= self.LEVELS[self.level]: line = f\"[{level}] {self.name}: {msg}\"</code>; then <code>for h in self.handlers: h.emit(line)</code>.");
HZ("lo44",
"This mirrors Python's logging: loggers form a tree by dotted name, a logger with level None inherits its parent's effective level, and records propagate up through the handlers until a logger with propagate False. The level is checked once, at the logger where the call happens.",
"<code>get</code> creates a logger and, recursively, its parent (\"a.b.c\" → \"a.b\" → \"a\" → \"\"). <code>effective</code> walks up until a level is found. <code>log</code> returns 0 if below the effective level, otherwise walks up appending the line to every handler and counting, stopping after a non-propagating logger.",
"Logging stores loggers in a dict with the root under \"\". Parent name: <code>name.rsplit(\".\", 1)[0] if \".\" in name else \"\"</code>. In log: <code>lg = self</code>; loop while lg: append to its handlers; <code>if not lg.propagate: break</code>; <code>lg = lg.parent</code>.");
// ==== lld.atm ====
HZ("xc25",
"An ATM session is a state machine with a PIN try limit. Dispensing must respect limited cassettes. Debit and dispense must stay consistent: check that the cash can be paid <i>before</i> taking money from the account.",
"<code>tries &gt; 3</code> allows a fourth guess. <code>_plan</code> takes <code>amount // note</code> notes even when the cassette holds fewer. And <code>withdraw</code> debits the account before knowing whether the notes can be paid, so a \"cannot dispense\" loses the customer's money.",
"Use <code>if self.tries == 3</code> (or <code>&gt;= 3</code>); use <code>k = min(self.notes[note], amount // note)</code>; move <code>self.bank[self.card] -= amount</code> to after the <code>plan is None</code> check.");
HZ("blld-atm-1",
"Validation in a fixed order, returning the first failure. <code>amount % 10</code> is non-zero when the amount isn't a multiple of 10.",
"Check the amount is positive and a multiple of 10, then that the balance covers it, then that today's total plus this amount stays within the daily limit.",
"<code>if amount &lt;= 0 or amount % 10: return \"bad amount\"</code>; <code>if amount &gt; balance: return \"insufficient funds\"</code>; <code>if used_today + amount &gt; daily_limit: return \"daily limit\"</code>; <code>return \"ok\"</code>.");
HZ("lo16",
"Walk through the entries counting wrong ones; return as soon as the outcome is decided (a correct PIN or the try limit).",
"For each entry: correct → \"ok\". Otherwise count it, and if the count has reached max_tries → \"retained\". If the entries run out first, the machine is still waiting.",
"<code>wrong = 0</code>; for e: <code>if e == correct: return \"ok\"</code>; <code>wrong += 1</code>; <code>if wrong &gt;= max_tries: return \"retained\"</code>. After the loop <code>return \"waiting\"</code>.");
HZ("ld27",
"Greedy fails with limited notes, so use dynamic programming over amounts: for each note type, extend every reachable total by 0..count of that note, keeping the combination with the fewest notes for each total.",
"Keep <code>best</code>: total → combination dict, starting with {0: {}}. For each note (any order works), build a new table by trying k = 0..count of it on top of each existing total, stopping when the total passes the amount, and keeping the fewer-notes combination for each total.",
"<code>for note in sorted(notes, reverse=True)</code>: <code>new = {}</code>; for made, combo, for k in range(count + 1): <code>total = made + k * note</code>; break if over; <code>c = dict(combo)</code> plus <code>c[note] = k</code> if k; keep if new or fewer notes. <code>best = new</code>. Return <code>best.get(amount)</code>.");
HZ("blld-atm-2",
"Keep a running balance and a dict day → amount withdrawn successfully that day (so the limit resets each day). Reuse the given <code>check</code> for withdrawals.",
"Deposits always add to the balance. Withdrawals ask check() with that day's used amount; only an \"ok\" changes the balance and the day's total. Record every transaction with its result.",
"<code>result = check(balance, amount, used.get(day, 0), daily_limit)</code>; if \"ok\": <code>balance -= amount</code>, <code>used[day] = used.get(day, 0) + amount</code>. Append <code>(day, kind, amount, result)</code>; return <code>balance, lines</code>.");
HZ("blld-atm-3",
"Expected count per note = starting count − everything the machine says it paid out. The difference that matters is counted − expected; notes may appear in only one of the dicts.",
"Subtract every dispensed dict from a copy of the start counts. Then, for every note in either expected or counted, compute the difference and keep the non-zero ones, sorted by note value descending.",
"<code>expected[note] = expected.get(note, 0) - n</code> for each dispensed entry; <code>for note in set(expected) | set(counted)</code>: <code>diff = counted.get(note, 0) - expected.get(note, 0)</code>. Return <code>dict(sorted(out.items(), reverse=True))</code>.");
HZ("zl22",
"A small state machine: the current card, whether it's authenticated, and the count of wrong tries. Retained cards go into a set so they are refused for good.",
"insert refuses retained cards and resets the session. pin authenticates on the right PIN; a wrong one increments tries, and the third retains the card and ejects. withdraw needs authentication, then checks the balance. eject resets.",
"In pin: <code>self.tries += 1</code>; <code>if self.tries &gt;= 3: self.retained.add(self.card); self.eject(); return \"retained\"</code>. In withdraw: <code>if not self.authed: return \"no session\"</code>; insufficient check; subtract and return the new balance.");
HZ("lo45",
"Dynamic programming over totals with a deterministic tie-break: for each reachable total keep (number of notes, counts per note from largest to smallest). Fewer notes wins; on a tie, more of the larger notes wins, which you can express by comparing the negated counts.",
"Process notes from largest to smallest. For each existing (total, (n, counts)), try k = 0..stock of this note, append k to the counts tuple, and keep the better candidate for each new total. At the end, read the counts for the amount.",
"<code>best = {0: (0, ())}</code>; candidate <code>(n + k, use + (k,))</code>; better if <code>(cand[0], [-x for x in cand[1]]) &lt; (old[0], [-x for x in old[1]])</code>. Return <code>{d: k for d, k in zip(notes, best[amount][1]) if k}</code> or None.");
// ==== lld.notify ====
HZ("xc26",
"Channels behind one interface: the notifier only knows <code>name</code> and <code>send</code>. Idempotency: remember handled event ids and skip repeats. A time window that crosses midnight is the union of two ranges: hour ≥ start or hour &lt; end.",
"The channel dict is keyed by each channel's <code>name</code>. <code>_quiet</code> joins the two comparisons with <code>or</code>. <code>notify</code> adds the event id to <code>seen</code> before sending, then calls each chosen channel's <code>send</code>.",
"Blanks in order: <code>name</code>, <code>or</code>, <code>add</code>, <code>send</code>.");
HZ("lo17",
"<code>re.sub</code> can take a function as the replacement: it receives each match and returns the text to put in its place. <code>\\{\\{(\\w+)\\}\\}</code> captures the name between double braces.",
"Match every {{name}} placeholder, look the captured name up in data, and replace it with the string value, or an empty string if it's missing.",
"<code>return re.sub(r\"\\{\\{(\\w+)\\}\\}\", lambda m: str(data.get(m.group(1), \"\")), template)</code>.");
HZ("blld-notify-1",
"Retry then fall back: an outer loop over channels in order, an inner loop over attempts. Missing results count as failures, so check the index against the list length.",
"Count every attempt. For each channel, try up to <code>tries</code> times; if result i exists and is \"ok\", return the channel and the attempt count. If every channel fails, return None with the total attempts.",
"<code>for ch in channels</code>: <code>results = outcomes.get(ch, [])</code>; <code>for i in range(tries)</code>: <code>attempts += 1</code>; <code>if i &lt; len(results) and results[i] == \"ok\": return (ch, attempts)</code>. End: <code>(None, attempts)</code>.");
HZ("ld28",
"Two filters before sending: the user must accept the channel, and must be under the per-user cap. <code>template.format(**data)</code> fills <code>{name}</code> fields from a dict.",
"Go through the events in order. Skip those whose channel the user doesn't accept, and those for users who already got max_per_user messages. Otherwise render, record and count.",
"<code>if channel not in users.get(user, set()): continue</code>; <code>if count.get(user, 0) &gt;= max_per_user: continue</code>; append <code>(user, channel, template.format(**data))</code>; increment the count.");
HZ("zl23",
"Rendering is separate from sending: fill the template first (<code>str.format</code> raises KeyError for a missing field), then apply each channel's rules. Truncation to a limit L keeps <code>L − 3</code> characters and adds \"...\".",
"For email, find the first \".\" and split the text into a subject (up to and including it, or everything) and the full body. For sms and push, return the text if it fits the limit, otherwise the cut text.",
"<code>LIMITS = {\"sms\": 160, \"push\": 60}</code>; <code>text = template.format(**data)</code>; email: <code>i = text.find(\".\")</code>, subject <code>text[:i + 1] if i &gt;= 0 else text</code>. Otherwise <code>text if len(text) &lt;= limit else text[:limit - 3] + \"...\"</code>.");
HZ("blld-notify-2",
"Digests batch low-priority messages per user in a time window that opens with the first low event. Keep an open window per user as (start, texts); a later event outside the window closes it (deliver at start + window) and opens a new one.",
"High events are delivered at once. For a low event: if the user's open window has ended (minute ≥ start + window), flush it; if no window is open, open one at this minute; then add the text. At the end flush every open window and sort by (minute, user).",
"<code>open_ = {}</code>; flush with <code>out.append((start + window, user, texts))</code>. After the loop, flush the rest. Return <code>sorted(out, key=lambda d: (d[0], d[1]))</code>.");
HZ("blld-notify-3",
"Local hour = (UTC hour + offset) mod 24. If it's inside [start, end), send now. Otherwise the wait until the next start o'clock is <code>(start − local) mod 24</code>, which works whether it's late evening or early morning.",
"Compute the local hour; if it's within the allowed window, return the UTC hour unchanged; otherwise add the waiting hours.",
"<code>local = (utc_hour + offset) % 24</code>; <code>if start &lt;= local &lt; end: return utc_hour</code>; <code>return utc_hour + (start - local) % 24</code>.");
HZ("lo46",
"Several rules applied in order per event: duplicate suppression with a set of (user, kind, text), a per-user cap counted delivery by delivery, and quiet hours that delay push and SMS (never email). A stable sort by hour keeps the original order for equal hours.",
"Skip seen events. For each of the user's channels for that kind (default email): stop once the user hits the cap, count the delivery, and if it's quiet hours and the channel is push or sms, move the hour to the end of the quiet window (today if before end, otherwise tomorrow: end + 24).",
"<code>quiet = hour &gt;= s or hour &lt; e</code>; <code>when = e if hour &lt; e else e + 24</code> for delayed channels. Append <code>(when, user, ch, text)</code>; return <code>sorted(out, key=lambda d: d[0])</code>.");
