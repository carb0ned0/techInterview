// ==== hld.scheduler ====
HZ("xd42",
"Schedulers hand out due jobs with leases: a claim is valid until now + lease, and once it lapses another worker may take the job. A worker that lost its lease must not report completion, and failed jobs come back later with exponential backoff.",
"A lease is expired when <code>until &lt;= now</code>. Take at most <code>limit</code> jobs from the sorted due list. The new lease ends at <code>now + self.lease</code>. After the first attempt the wait should be base × 2⁰, so the exponent is attempts − 1.",
"Fill <code>&lt;=</code>, <code>limit</code>, <code>lease</code> and <code>1</code>.");
HZ("lh26",
"A job that starts at start and repeats every few seconds runs at start + k·every; the next run is the smallest such time at or after now.",
"If now ≤ start, return start. Otherwise k is the ceiling of (now − start) / every, computed with integer arithmetic.",
"<code>k = -(-(now - start) // every)</code>; <code>return start + k * every</code>.");
HZ("sd58",
"A lease (like an SQS visibility timeout) lets a crashed worker's job be claimed again once the lease runs out; a completion after the lease expired must be rejected.",
"Track per job: done, holder and claim time. A claim takes the lowest-numbered job that's not done and either unheld or expired (at + lease ≤ t) and logs (worker, job or None). A done event completes the job the worker holds only if its lease is still live (at + lease &gt; t).",
"<code>if not s[\"done\"] and (s[\"holder\"] is None or s[\"at\"] + lease &lt;= t)</code>; <code>if s[\"holder\"] == w and not s[\"done\"] and s[\"at\"] + lease &gt; t</code>; return the log and sorted done jobs.");
HZ("bhld-scheduler-1",
"Due jobs come out of a min-heap by run time; a counter as the second tuple element keeps jobs with equal times in the order they were added.",
"<code>add</code> pushes (run_at, counter, job). <code>due</code> pops while the earliest run_at is ≤ now and returns the jobs in order.",
"<code>heapq.heappush(self.heap, (run_at, self.n, job))</code>; <code>while self.heap and self.heap[0][0] &lt;= now: out.append(heapq.heappop(self.heap)[2])</code>.");
HZ("sd57",
"A scheduler keeps jobs in a heap ordered by next run time; it repeatedly pops the earliest, records it, and pushes it back at its next time.",
"Build a heap of (first_run, name, interval) and heapify. While the earliest time is ≤ until, pop it, record (time, name) and push (time + interval, name, interval). Ties are broken by name because tuples compare element by element.",
"<code>heapq.heapify(heap)</code>; <code>while heap and heap[0][0] &lt;= until</code>; <code>heapq.heappush(heap, (t + interval, name, interval))</code>.");
HZ("bhld-scheduler-2",
"A recurring job is re-added after each run at its scheduled time plus the interval, so lateness doesn't accumulate; runs already in the past are skipped so it fires once per due() call.",
"Remember each recurring job's interval. In <code>due</code>, after popping a job, compute next = run_at + every and keep adding every while next ≤ now, then re-add it.",
"<code>nxt = run_at + self.every[job]</code>; <code>while nxt &lt;= now: nxt += self.every[job]</code>; <code>super().add(job, nxt)</code>.");
HZ("bhld-scheduler-3",
"Leases ensure one worker runs a job at a time: a claim succeeds if the job isn't done and has no live lease; only the current holder may finish it.",
"Store holder = (worker, claimed_at). <code>claim</code> fails for done jobs or while now &lt; claimed_at + lease, otherwise records the new holder. <code>finish</code> succeeds only for the holding worker of an unfinished job.",
"<code>if h is not None and now &lt; h[1] + self.lease: return False</code>; <code>if job in self.done or h is None or h[0] != worker: return False</code>.");
HZ("lh69",
"Cron fields expand to sets of allowed values. The next run is the first minute after the given time that matches every field; when both day fields are restricted, either one matching is enough.",
"Parse each field into a set (*, lists, ranges, steps). Start at the next whole minute and loop: if the month or day doesn't match, jump to the next midnight; if the hour doesn't, jump to the next hour; if the minute doesn't, add a minute; otherwise return.",
"<code>wd = (t.weekday() + 1) % 7</code> for Sunday = 0; <code>t = (t + timedelta(days=1)).replace(hour=0, minute=0)</code>; <code>b = hi if step &gt; 1 else a</code> for \"5/10\".");
// ==== hld.crawler ====
HZ("xd30",
"A crawler is breadth-first search with three guards: robots.txt prefixes say what's off-limits, a per-host \"next allowed time\" keeps it polite, and a seen set (marked when a URL is queued) means no URL enters the frontier twice. Depth limits keep it out of endless link chains.",
"<code>allowed</code> tests whether the path starts with any disallowed prefix. After a fetch the host's next allowed time is now + delay. Links are expanded only while depth is below max_depth, so a page at max_depth is fetched but not expanded. New links are checked against <code>seen</code>.",
"Fill <code>startswith</code>, <code>delay</code>, <code>&gt;=</code> and <code>seen</code>.");
HZ("lh18",
"robots.txt matching: among the rules whose prefix matches the path, the longest prefix wins; Allow wins a tie; no match means allowed; an empty prefix matches nothing.",
"Collect (prefix length, is_allow) for the matching non-empty prefixes. If there are none, allow. Otherwise the maximum tuple gives the longest prefix, with Allow (True) beating Disallow (False) on ties.",
"<code>matches = [(len(p), kind == \"Allow\") for kind, p in rules if p and path.startswith(p)]</code>; <code>return max(matches)[1]</code> or True.");
HZ("bhld-crawler-1",
"Link extraction finds href values, resolves relative links against the page URL, drops fragments, and keeps only http(s) links, without duplicates.",
"Use a regular expression for <code>href=\"...\"</code>, <code>urljoin(base, href)</code>, then <code>urldefrag</code>; check the scheme and append if not already present.",
"<code>re.findall(r'href=\"([^\"]*)\"', html)</code>; <code>urldefrag(urljoin(base, href))[0]</code>; <code>url.startswith((\"http://\", \"https://\"))</code>.");
HZ("zh22",
"URL normalisation maps equivalent URLs to one form: lower-case scheme and host, drop default ports and fragments, \"/\" for an empty path, and remove tracking parameters while sorting the rest.",
"Split with <code>urlsplit</code>, rebuild the host with a non-default port, filter and sort the query pairs from <code>parse_qsl(..., keep_blank_values=True)</code>, and join with <code>urlunsplit</code> and an empty fragment. <code>unique</code> keeps the first occurrence of each normalised URL.",
"<code>DEFAULT = {\"http\": 80, \"https\": 443}</code>; <code>urlencode(sorted(...))</code>; a seen set plus an output list for <code>unique</code>.");
HZ("bhld-crawler-2",
"A breadth-first frontier tracks each URL's depth; it visits at most max_pages and doesn't expand pages at max_depth. A failed fetch still counts as visited.",
"Queue (url, depth) pairs starting with (start, 0) and a seen set. Pop, record the visit, and if the page exists and depth is below the limit, enqueue its unseen links at depth + 1.",
"<code>deque([(start, 0)])</code>; skip expansion when <code>html is None or depth == max_depth</code>; reuse <code>links(html, url)</code>.");
HZ("bhld-crawler-3",
"Content fingerprints detect duplicate pages under different URLs: normalise the text (case, whitespace) and hash it.",
"Fingerprint each page, group URLs by fingerprint, keep groups of two or more, sort each group and then the groups by their first URL.",
"<code>\" \".join(html.lower().split())</code>; <code>hashlib.sha1(...).hexdigest()[:12]</code>; <code>sorted((sorted(g) for g in groups.values() if len(g) &gt; 1), key=lambda g: g[0])</code>.");
HZ("sd45",
"A crawler does breadth-first search from the seeds with a seen set, skipping URLs blocked by the host's robots.txt prefixes, and stops after max_pages fetches.",
"Parse the host and path from each URL; filter the seeds; then pop from a deque, record the fetch, and enqueue each unseen, allowed link (marking it seen when queued).",
"Helper <code>allowed(url, disallow)</code> with <code>url.split(\"/\", 3)</code>; <code>deque</code> plus <code>seen</code>; loop <code>while q and len(out) &lt; max_pages</code>.");
HZ("lh58",
"Politeness with several fetchers: each second up to <code>workers</code> URLs start, each the first queued URL whose host is ready (its last fetch started at least delay seconds ago). If nothing is ready, time jumps to the next ready moment.",
"Scan the queue in priority order, starting fetches for ready hosts until the workers are used, updating each host's ready time and removing the URL. Then advance time by one, or jump to the earliest ready time if nothing started.",
"<code>ready.get(host, 0) &lt;= t</code>; <code>ready[host] = t + delay</code>; <code>t = min(ready[h] for h, _ in queue)</code> when no fetch started; finish time is the last start + 1.");
// ==== hld.typeahead ====
HZ("xd31",
"Autocomplete is precomputed: an offline job scores queries from the logs (with time decay so recent searches count more) and stores, for every prefix, the best k queries. Serving is then one dictionary lookup.",
"The weight halves every <code>half_life</code> days. For a query of length n the prefixes are <code>q[:1]</code> … <code>q[:n]</code>. Sorting by <code>(-score, query)</code> ranks by score with alphabetical ties. A missing prefix returns an empty list.",
"Fill <code>half_life</code>, <code>i</code>, <code>q</code> and <code>[]</code>.");
HZ("lh19",
"Debouncing waits for the user to pause: a request is sent wait ms after a keystroke only if no other keystroke follows within wait ms. The last keystroke always triggers one.",
"Walk the keystrokes with their index. A keystroke sends if it's the last one, or the gap to the next keystroke is at least wait; the send time is t + wait.",
"<code>if i == len(times) - 1 or times[i + 1] - t &gt;= wait: out.append(t + wait)</code>.");
HZ("zh23",
"Time decay makes suggestions follow what people search now: each search's weight halves every half_life days, so a search from today counts 1 and one from a week ago counts 0.5.",
"Lower-case the prefix once. For each search whose query starts with it (case-insensitively) and whose day is not in the future, add <code>0.5 ** ((now - day) / half_life)</code> to that query's score. Then sort by score descending, ties alphabetical, and keep k.",
"<code>score[q] = score.get(q, 0) + 0.5 ** ((now - day) / half_life)</code>; <code>sorted(score, key=lambda q: (-score[q], q))[:k]</code>.");
HZ("bhld-typeahead-1",
"A trie stores words character by character; a marker key (here <code>\"$\"</code>) at the last node holds the word's count. All words with a prefix live in the subtree under the prefix's node.",
"<code>add</code> walks or creates nodes for each character and adds to the <code>\"$\"</code> count. <code>words</code> finds the prefix's node (or nothing), then walks its subtree depth-first, collecting <code>(path, count)</code> at every <code>\"$\"</code>.",
"<code>node = node.setdefault(ch, {})</code>; <code>node[\"$\"] = node.get(\"$\", 0) + count</code>; a recursive <code>walk(node, path)</code>; return <code>sorted(out)</code>.");
HZ("bhld-typeahead-2",
"Without a cache, top-k under a prefix means collecting every word in the subtree and picking the best: correct, but the cost grows with the subtree.",
"Reuse <code>trie.words(prefix)</code>, sort by count descending with alphabetical ties, take k and keep only the words.",
"<code>sorted(trie.words(prefix), key=lambda wc: (-wc[1], wc[0]))[:k]</code>, then <code>[w for w, _ in ...]</code>.");
HZ("sd46",
"Autocomplete stores queries in a trie and caches the best K completions at every node, so a suggestion is a walk down the prefix with no search of the subtree. Each add must refresh the cache on every node along the query's path.",
"Keep a dict of total counts. In <code>add</code>, update the count, then walk from the root through each character, and at each node (root included) remove the query's old entry from <code>top</code>, add <code>(-count, query)</code>, sort and keep K. <code>suggest</code> walks the prefix and returns the first k queries of the node's cache.",
"Node shape <code>{\"kids\": {}, \"top\": []}</code>; entries <code>(-count, query)</code> sort by count descending then alphabetically; return <code>[]</code> when a child is missing.");
HZ("bhld-typeahead-3",
"Caching the top k at each node trades memory and update work for O(prefix length) reads: after every add, only the nodes on the added word's path can change their top k.",
"Store the cache under a <code>\"#\"</code> key in each node, so the subtree walk must skip it. After <code>super().add</code>, for every prefix of the word (including the empty one) recompute <code>top(self, prefix, k)</code> and store it. <code>fast_top</code> walks the prefix and reads the cache.",
"Override <code>words</code> to ignore <code>\"#\"</code>; <code>for i in range(len(word) + 1): self._node(word[:i])[\"#\"] = top(self, word[:i], self.k)</code>; <code>node.get(\"#\", [])</code>.");
HZ("lh59",
"Typo tolerance needs an edit-distance test, but only \"within one edit\", which is a single linear scan: walk both strings, allow one mismatch, and skip a character in the longer string when the lengths differ.",
"<code>within_one</code>: lengths may differ by at most 1; make a the shorter; on a mismatch count an edit, advance both pointers if the lengths are equal, otherwise only the longer one's; leftover characters count as edits. <code>suggest</code>: exact prefix matches first, then words whose first n−1, n or n+1 characters are within one edit of the prefix, each group sorted by (−count, word).",
"<code>exact = [w for w in counts if w.startswith(prefix)]</code>; fuzzy excludes exact ones and tests <code>within_one(prefix, w[:m])</code> for m in (n − 1, n, n + 1) with m ≥ 0; return <code>(sorted(exact, key=key) + sorted(fuzzy, key=key))[:k]</code>.");
// ==== hld.dropbox ====
HZ("xd32",
"Sync servers name chunks by content hash (so identical chunks are stored and sent once) and keep each file version as an ordered list of hashes. An upload must say which version it was based on; if the file has moved on since, it's a conflict, never a silent overwrite.",
"Only <code>base == version</code> is safe: an older base means someone else's edit would be lost. Chunk i covers bytes <code>i * size</code> to <code>(i + 1) * size</code>, not <code>i</code> to <code>i + size</code>. The chunk list is in file order, so join it as stored.",
"Use <code>if base != version</code>; store <code>data[i * self.size:(i + 1) * self.size]</code>; join <code>self.blobs[h] for h in hashes</code> without sorting.");
HZ("bhld-dropbox-1",
"A snapshot maps each path to its content hash; comparing two snapshots tells you what to sync.",
"Added = paths only in new; removed = only in old; modified = in both with different hashes. Dict key views support set operations.",
"<code>sorted(new.keys() - old.keys())</code>, <code>sorted(old.keys() - new.keys())</code>, and <code>sorted(p for p in old.keys() &amp; new.keys() if old[p] != new[p])</code>.");
HZ("lh20",
"Comparing per-chunk hashes tells a client which parts of a file changed without comparing the bytes themselves.",
"Hash each size-character slice (encoded to bytes) and keep the first 8 hex characters. A position changed if it's beyond the old list or the hashes differ.",
"<code>hashlib.sha256(data[i:i + size].encode()).hexdigest()[:8]</code>; <code>[i for i, h in enumerate(new) if i &gt;= len(old) or old[i] != h]</code>.");
HZ("sd48",
"Optimistic concurrency: each upload says which version it was based on. If the server has moved on, the upload is a conflict and is saved as a conflicted copy, never a silent overwrite.",
"Start at version 1 with content \"v1\". For each upload, if base equals the current version, bump the version and take the content; otherwise append a conflicted-copy name with the content.",
"<code>if base == version: version += 1; content = new</code> else <code>copies.append((f\"file ({device}'s conflicted copy)\", new))</code>.");
HZ("bhld-dropbox-2",
"Three-way sync compares local and remote with the last synced base: whoever differs from the base changed it. Both changed, differently, is a conflict.",
"For every path in the union, get b, l, r (None if missing). Equal l and r: nothing. l unchanged from base: the remote changed it, so download (or delete locally if r is None). r unchanged: upload (or delete remote if l is None). Otherwise conflict.",
"<code>for p in sorted(base.keys() | local.keys() | remote.keys())</code>; check <code>l == r</code>, then <code>l == b</code>, then <code>r == b</code>.");
HZ("bhld-dropbox-3",
"Conflicts keep both versions: the losing edit is saved under a name that says whose copy it is, with the tag before the file's extension.",
"Split off the folder with <code>rpartition(\"/\")</code>, then the extension from the file name only with <code>rpartition(\".\")</code>. If there is a dot and a non-empty stem, insert the tag before the extension; otherwise append it.",
"<code>tag = \" (\" + device + \"'s conflicted copy \" + date + \")\"</code>; <code>stem + tag + \".\" + ext if dot and stem else name + tag</code>; rejoin with the folder.");
HZ("sd47",
"Sync clients name chunks by content hash and upload only chunks the server doesn't have; the manifest (the ordered hash list) describes the file.",
"Hash each slice of size bytes with SHA-256. Turn the server's hashes into a set; walk the manifest and record the index of every hash not in the set, adding it so a chunk repeated within the file is uploaded once.",
"<code>[hashlib.sha256(data[i:i + size]).hexdigest() for i in range(0, len(data), size)]</code>; <code>if h not in have: upload.append(i); have.add(h)</code>.");
HZ("lh60",
"Content-defined chunking cuts where a hash of the last few characters hits a pattern, so cut points move with the content: an insert near the start changes one chunk instead of shifting all of them.",
"Track the current chunk's start. At each position compute its size and the window sum of ord() over the last w characters (clipped at 0). Cut when size ≥ lo and (sum % m == 0 or size ≥ hi). Append any leftover at the end. <code>reused</code> counts new chunks present in the old set.",
"<code>h = sum(map(ord, data[max(0, i - w + 1):i + 1]))</code>; <code>if size &gt;= lo and (h % m == 0 or size &gt;= hi)</code>; <code>return sum(1 for c in new if c in have), len(new)</code>.");
// ==== hld.docs ====
HZ("xd43",
"Operational transformation lets everyone edit at once: the server puts operations in one order and rewrites each incoming operation against the operations its author hadn't seen, so applying it to the current text has the effect the author intended.",
"An insert sequenced earlier at a position at or before ours moves our position right by the length of its text (<code>&lt;=</code> gives the earlier operation the tie). Two deletes of the same character must not delete twice, so the second becomes <code>None</code>. The client had seen the first <code>version</code> operations, so transform against <code>self.log[version:]</code>.",
"Fill <code>&lt;=</code>, <code>parg</code>, <code>None</code> and <code>version</code>.");
HZ("bhld-docs-1",
"An operation is an insert of text at a position or a deletion of a length starting at a position; applying it is string slicing.",
"Unpack (kind, pos, arg). Insert: <code>doc[:pos] + arg + doc[pos:]</code>. Delete: <code>doc[:pos] + doc[pos + arg:]</code>.",
"Return the new string; strings are immutable, so nothing is modified in place.");
HZ("lh27",
"Edits are positional operations applied in order: an insert splices text in before a position, a delete removes a run of characters.",
"For each operation slice the text: insert is <code>text[:pos] + s + text[pos:]</code>; delete is <code>text[:pos] + text[pos + n:]</code>.",
"Loop <code>for kind, pos, arg in ops</code> and branch on kind.");
HZ("bhld-docs-2",
"Two concurrent inserts conflict only through positions: the one applied first shifts the other right if it's earlier in the text, and a fixed rule (a_wins) breaks ties at the same position.",
"If both are inserts and b's position is before a's, or equal and a doesn't win the tie, return a with its position increased by len(b's text). Otherwise, and for deletes, return a unchanged.",
"<code>if b[1] &lt; a[1] or (b[1] == a[1] and not a_wins): return (\"ins\", a[1] + len(b[2]), a[2])</code>.");
HZ("zh28",
"A last-writer-wins map is a CRDT: for each key the entry with the larger (timestamp, replica id) wins, so merging is commutative, associative and idempotent. Deletions are tombstones (value None) that take part in merging.",
"Copy a; for each key in b, take b's entry if the key is new or its (timestamp, replica) pair is larger. <code>visible</code> drops tombstones.",
"<code>if k not in out or (e[1], e[2]) &gt; (out[k][1], out[k][2]): out[k] = e</code>; <code>{k: e[0] for k, e in m.items() if e[0] is not None}</code>.");
HZ("sd59",
"Operational transformation adjusts an operation for one applied before it. For two concurrent inserts, the one that lands earlier in the text (or wins the tie by site id) pushes the other right by its length.",
"<code>apply</code> slices the text in at pos. <code>transform(a, b)</code> shifts a right by len(b's text) if b's position is before a's, or equal with a smaller site id; otherwise a is unchanged.",
"<code>doc[:pos] + text + doc[pos:]</code>; <code>if pb &lt; pa or (pb == pa and sb &lt; sa): return (\"ins\", pa + len(tb), ta, sa)</code>.");
HZ("bhld-docs-3",
"With deletes, transformation has four cases (ins/ins, ins/del, del/ins, del/del). Convergence means both sites end with the same text after applying their own operation and then the other's transformed one.",
"Insert vs delete: at or after the range end shift left by its length; strictly inside, move to its start. Delete vs insert: if the insert is at or before the delete's start, shift right. Delete vs delete: subtract the overlap from a's length and shift a left by the part of b before a's start. <code>converge</code> compares the two orders.",
"<code>overlap = max(0, min(a_end, b_end) - max(a1, b1))</code>; <code>before = max(0, min(a1, b_end) - b1)</code>; <code>(\"del\", a1 - before, a[2] - overlap)</code>; compare <code>apply(apply(doc, a), transform(b, a, False))</code> with the other order.");
// ==== hld.ticketmaster ====
HZ("xd33",
"A booking system never sells a seat twice by moving it through free → held → sold, with every step checked against the current state. Holds carry an expiry time so abandoned checkouts give their seats back without anyone cleaning up.",
"A hold is possible only if the requested seats are a subset of the free set (all-or-nothing). It expires at now + ttl. Confirming needs a live hold (release has already removed expired ones), and its seats join the sold set, never the free set again.",
"Fill <code>free</code>, <code>self.ttl</code>, <code>holds</code> and <code>seats</code>.");
HZ("sd49",
"A virtual waiting room admits users in arrival order at a fixed rate per minute, so the booking service sees a steady flow instead of the whole crowd at once.",
"Track the current minute and how many were admitted in it. If a user arrives after the current minute, jump to their arrival minute with a fresh count. If the minute is full, move to the next one. Admit them there.",
"<code>if arrived &gt; minute: minute, used = arrived, 0</code>; <code>if used == rate: minute, used = minute + 1, 0</code>; <code>out[user] = minute; used += 1</code>.");
HZ("bhld-ticketmaster-1",
"A waiting room is a first-come queue: each user gets one place, and joining again keeps the original place.",
"Append the user only if they aren't already queued; the position is the 1-based index.",
"<code>if user not in self.queue: self.queue.append(user)</code>; <code>return self.queue.index(user) + 1</code>; position returns None for unknown users.");
HZ("sd50",
"Read-then-write in two steps oversells: two requests both read \"1 left\" and both sell. An atomic conditional decrement checks the current value at write time.",
"Remember what each request read. In naive mode a write sets remaining to its stale read − 1 and sells if that read was positive. In atomic mode a write sells only if remaining is positive right now, and decrements it.",
"<code>seen[req] = remaining</code> on read; naive: <code>if seen[req] &gt; 0: remaining = seen[req] - 1; sold += 1</code>; atomic: <code>if remaining &gt; 0: remaining -= 1; sold += 1</code>.");
HZ("bhld-ticketmaster-2",
"Admission happens in batches: every tick the gate lets the first n waiting users in and remembers when each was admitted.",
"Split the queue into the first n (the batch) and the rest, record each batch user's admission time, and return the batch. Positions of those still waiting shift down automatically.",
"<code>batch, self.queue = self.queue[:n], self.queue[n:]</code>; <code>self.admitted[u] = now</code>.");
HZ("bhld-ticketmaster-3",
"Admitted users get a limited purchase window, so a slow or absent user can't keep their turn (and their seats) forever.",
"<code>can_buy</code> is true only for admitted users whose window hasn't passed. <code>expired</code> lists admitted users whose window has passed, sorted, so their seats can go back on sale.",
"<code>t = self.admitted.get(user)</code>; <code>t is not None and now - t &lt; window</code>; <code>sorted(u for u, t in self.admitted.items() if now - t &gt;= window)</code>.");
HZ("lh61",
"Seat holds are all-or-nothing reservations with an expiry: a hold succeeds only if every seat is free, and an unconfirmed hold simply stops counting after its TTL.",
"<code>status</code> returns sold, held (some unexpired hold contains the seat) or free. <code>hold</code> refuses if any seat is unknown or not free, else stores <code>(user, set(seats), now + ttl)</code> under the next id. <code>confirm</code> pops the hold and sells its seats only if now is before its expiry.",
"<code>any(seat in s and now &lt; exp for _, s, exp in self.holds.values())</code>; <code>self.n += 1</code>; <code>if h is None or now &gt;= h[2]: return False</code>.");
// ==== hld.payment ====
HZ("xd34",
"A payment service must be safe to retry (an idempotency key returns the first result instead of charging again) and must keep money exact (integer cents, double entry: every payment's entries sum to zero).",
"<code>/</code> produces a float fee such as 29.97; use <code>//</code>. The merchant must receive cents − fee, otherwise the entries add up to +fee instead of 0. The result must be stored under the idempotency key, the thing the next request is checked against.",
"Use <code>cents * self.fee_pct // 100</code>, credit <code>cents - fee</code> to the merchant, and store <code>self.results[key]</code>.");
HZ("sd52",
"Reconciliation compares your records with the provider's settlement report to find payments only one side knows about and amounts that disagree.",
"Turn both dicts' keys into sets. Missing at the provider = ours − theirs; missing in ours = theirs − ours; mismatches = ids in both with different amounts. Sort every list.",
"<code>sorted(a - b)</code>, <code>sorted(b - a)</code>, <code>sorted(k for k in a &amp; b if ours[k] != theirs[k])</code>.");
HZ("bhld-payment-1",
"An idempotency key makes a retry safe: the first request with a key does the work and stores the result; later ones return the stored result.",
"Store results in a dict by key. On a new key, create the next charge id from the number of stored results and save <code>(charge_id, amount)</code>. Always return the stored entry.",
"<code>if key not in self.results: self.results[key] = (\"ch\" + str(len(self.results) + 1), amount)</code>; <code>count</code> is <code>len(self.results)</code>.");
HZ("sd51",
"A double-entry ledger records every transfer as a debit and a matching credit, in integer cents, so all entries sum to zero. Repeating a transaction id must not move money again.",
"Check, in order: a seen txn_id returns \"duplicate\"; a non-integer or non-positive amount returns \"invalid\"; a non-external source without enough balance returns \"insufficient\". Otherwise append both entries and remember the id.",
"<code>self.entries += [(txn_id, src, -amount), (txn_id, dst, amount)]</code>; balance sums an account's entries; check sums all of them and compares with 0.");
HZ("bhld-payment-2",
"Reusing an idempotency key for a different request is a client bug; silently returning the old result would hide it, so reject it.",
"Look up the stored result for the key. If it exists and its amount differs, raise ValueError; otherwise defer to the parent's charge.",
"<code>prev = self.results.get(key)</code>; <code>if prev is not None and prev[1] != amount: raise ValueError(...)</code>; <code>return super().charge(key, amount)</code>.");
HZ("bhld-payment-3",
"Double entry: every transfer is two entries, −amount for the source and +amount for the destination, so the ledger always sums to zero.",
"Reject non-positive amounts with ValueError; append both entries; a balance sums one account's entries; check sums all entries.",
"<code>self.entries += [(src, -amount), (dst, amount)]</code>; <code>sum(d for a, d in self.entries if a == account)</code>; <code>sum(d for _, d in self.entries) == 0</code>.");
HZ("lh62",
"Webhooks arrive late, out of order and more than once. Deduplicate by event id, let a payment's status only move forward, and post each money movement exactly once.",
"Skip seen event ids. Update the status only if the new type ranks higher than the current one. For captured and refunded, post +amount or −amount once per (payment, type), tracked in a set, whatever order the events arrive in.",
"<code>RANK = {\"created\": 0, \"authorized\": 1, \"captured\": 2, \"refunded\": 3}</code>; <code>if pid not in status or RANK[typ] &gt; RANK[status[pid]]</code>; <code>posted.add((pid, typ))</code>.");
// ==== hld.leaderboard ====
HZ("xd35",
"Streaming top-K keeps counts in time buckets: adding a view touches one bucket, old buckets fall out of the window whole, and the answer merges the live buckets and takes the k largest.",
"<code>add</code> increments by n. A bucket at minute m is outside the window once <code>m &lt;= now - window</code>. <code>Counter.update(other)</code> adds counts. Sorting by <code>(-count, item)</code> gives the order with alphabetical ties.",
"Fill <code>n</code>, <code>window</code>, <code>update</code> and <code>kv[0]</code>.");
HZ("lh21",
"With competition ranking, ties share a rank: your rank is 1 plus the number of players with a strictly higher score.",
"Read the player's score and count the scores greater than it.",
"<code>1 + sum(1 for s in scores.values() if s &gt; me)</code>.");
HZ("zh24",
"Competition ranking (\"1224\"): a player's rank is 1 + the number of strictly higher scores, so tied players share a rank and the next rank skips.",
"Sort players by (−points, name). Compute each player's rank by counting higher scores. Find the player's index and return the slice from k above to k below, as (rank, player, points).",
"<code>order = sorted(scores, key=lambda p: (-scores[p], p))</code>; <code>rank[p] = 1 + sum(1 for v in pts if v &gt; scores[p])</code>; <code>order[max(0, i - k):i + k + 1]</code>.");
HZ("bhld-leaderboard-1",
"Top-k doesn't need a full sort: a heap selects the k best in O(n log k).",
"Order by score descending, ties by name: use <code>heapq.nsmallest</code> with the key (−score, name).",
"<code>heapq.nsmallest(k, scores.items(), key=lambda kv: (-kv[1], kv[0]))</code>.");
HZ("bhld-leaderboard-2",
"A live board accumulates points per player and answers top-k queries from the current totals.",
"Keep a dict of scores; <code>add</code> adds to the player's total, <code>score</code> returns it (0 if unknown), <code>top</code> reuses <code>top_k</code>.",
"<code>self.scores[player] = self.scores.get(player, 0) + points</code>; <code>return top_k(self.scores, k)</code>.");
HZ("bhld-leaderboard-3",
"\"Players around me\" is a window of the ranked list centred on the player, which is how games show a rank among millions without listing them all.",
"Rank everyone by (−score, name), find the player's index, and slice from n above to n below, numbering positions from 1 with <code>enumerate(..., lo)</code>.",
"<code>lo = max(0, i - n)</code>; <code>[(j + 1, p, s) for j, (p, s) in enumerate(ranked[lo:i + n + 1], lo)]</code>; attach with <code>Board.around = around</code>.");
HZ("sd53",
"A leaderboard needs fast updates, top-k and rank. Keeping a sorted list of <code>(-score, player)</code> means top-k is a slice and rank is a binary search; an update removes the old entry and inserts the new one.",
"In <code>add</code>, if the player exists, find their old tuple with <code>bisect_left</code> and delete it; update the score; <code>insort</code> the new tuple. <code>top</code> slices and negates. <code>rank</code> is the bisect position + 1, or None.",
"<code>del self.order[bisect.bisect_left(self.order, old)]</code>; <code>bisect.insort(self.order, (-self.scores[player], player))</code>; <code>bisect.bisect_left(self.order, key) + 1</code>.");
HZ("lh63",
"A huge leaderboard can be split by score range: a player's rank is the number of players in all higher shards plus those above them in their own shard.",
"Find a score's shard with <code>bisect_right(bounds, s) - 1</code>. <code>add</code> removes an existing score from its old shard (bisect_left + pop) and insorts the new one. <code>rank</code> adds the sizes of higher shards to the count of larger scores in its own shard.",
"<code>higher = sum(len(x) for x in self.shards[i + 1:]) + len(sh) - bisect.bisect_right(sh, s)</code>; return <code>higher + 1</code>.");
