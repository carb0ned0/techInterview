// ==== hld.consistenthash ====
HZ("xd11",
"Consistent hashing puts nodes and keys on a ring of hash values; a key belongs to the first node clockwise, and replicas go to the next distinct nodes. Virtual nodes give each server many points so the arcs even out.",
"Points are labelled <code>node + \"#\" + str(i)</code>. Removing keeps every point whose node isn't the one leaving. The walk starts at the first point ≥ the key's hash and continues with <code>% len(self.points)</code> so it wraps; a node goes into the answer only the first time you meet it, until you have k.",
"Blanks in order: <code>node + \"#\" + str(i)</code>; <code>p[1] != node</code>; <code>% len(self.points)</code>; <code>node not in out</code>.");
HZ("lh6",
"A key on a hash ring belongs to the first server at a position ≥ the key's position; past the last server it wraps to the first one. Binary search finds that position in a sorted list.",
"Extract the positions, use <code>bisect.bisect_left(positions, h)</code> to get the index of the first position ≥ h, and wrap an index equal to the length back to 0 with modulo.",
"<code>positions = [p for p, _ in ring]</code>; <code>i = bisect.bisect_left(positions, h)</code>; return <code>ring[i % len(ring)][1]</code>.");
HZ("bhld-consistenthash-1",
"A ring needs a stable hash (MD5 here, never Python's per-process <code>hash()</code>), a sorted list of (position, node) points, and a clockwise lookup: first position ≥ the key's hash, wrapping around.",
"Hash <code>node + \"#\" + str(i)</code> for each node and each i below vnodes, and sort those pairs. To look up a key, bisect its hash in the list of positions and take the point at that index modulo the list length.",
"<code>h</code> returns <code>int(md5(s.encode()).hexdigest()[:8], 16)</code>; the constructor builds <code>self.ring = sorted(...)</code>; <code>node_for</code> uses <code>bisect_left</code> on the positions and returns <code>self.ring[i % len(self.ring)][1]</code>.");
HZ("bhld-consistenthash-2",
"Adding or removing a node only changes the points of that node; the moved fraction compares each key's owner on two rings. With consistent hashing it should be about 1/N, not almost everything.",
"<code>add</code> merges the new node's vnode points into the ring and re-sorts; <code>remove</code> drops its points. <code>moved</code> counts keys whose <code>node_for</code> differs between the two rings and divides by the number of keys.",
"Define <code>add</code> and <code>remove</code> as functions and attach them to <code>Ring</code>; <code>moved</code> returns <code>round(sum(before.node_for(k) != after.node_for(k) for k in keys) / len(keys), 2)</code>.");
HZ("bhld-consistenthash-3",
"Load balance is measured by how many keys each node owns. Imbalance = the busiest node's count ÷ the average count; with one point per node it is often far above 1, and virtual nodes bring it close to 1.",
"<code>spread</code> counts <code>ring.node_for(k)</code> over the keys. For the average, divide the number of keys by the number of distinct nodes on the ring (taken from the ring's points, so a node that got no keys still counts).",
"Count into a dict; <code>nodes = {n for _, n in ring.ring}</code>; return <code>round(max(s.values()) / (len(keys) / len(nodes)), 2)</code>.");
HZ("zh9",
"On a ring, a key's owner is the first ring position ≥ the key, wrapping to the smallest position. Removing a node only changes the owner of keys that the node owned.",
"Write <code>owner</code> with the sorted positions and <code>bisect_left</code> plus modulo. For <code>moved</code>, build the ring without that node, compute each key's owner before and after, and record the keys whose owner changed with their new owner.",
"<code>owner</code>: <code>pos = sorted(ring)</code>, <code>i = bisect_left(pos, k) % len(pos)</code>, return <code>ring[pos[i]]</code>. <code>moved</code>: <code>rest = {p: n for p, n in ring.items() if n != node}</code>, loop keys, compare, fill the dict.");
HZ("sd14",
"A consistent-hash ring keeps (position, node) points in sorted order; a key belongs to the first point clockwise from its hash, wrapping at the end. Virtual nodes put each node at many positions (<code>h(f\"{node}#{i}\")</code>). <code>bisect.insort</code> keeps a list sorted; <code>bisect.bisect</code> finds where a value would go.",
"<code>add</code> inserts vnodes points for the node; <code>remove</code> filters out its points; <code>node_for</code> bisects for <code>(h(key), \"\")</code> to get the index of the first point at or after the key, and takes it modulo the number of points so a key past the last point wraps to the first.",
"Store <code>vnodes</code> and a sorted <code>points</code> list; the constructor calls <code>add</code> for each node; implement the three methods as described with <code>insort</code>, a list comprehension, and <code>bisect</code> + modulo.");
// ==== hld.kafka ====
HZ("xd14",
"Kafka partitions records by key so a key's records stay in order in one partition. A consumer group splits partitions among its members; each group tracks its own committed offsets, so groups read independently, and lag is what's left after the committed offset.",
"<code>send</code> takes the CRC modulo <code>len(self.parts)</code> and returns the new record's index (length − 1). <code>assign</code> uses <code>divmod</code> and gives the extra to consumers with index below the remainder. <code>poll</code> starts at <code>self.committed.get((group, partition), 0)</code>. Lag is the partition length minus that same committed offset.",
"Blanks in order: <code>% len(self.parts)</code>; <code>len(self.parts[p]) - 1</code>; <code>divmod</code>; <code>i &lt; extra</code>; <code>self.committed.get((group, partition), 0)</code>; <code>len(part) - self.committed.get((group, p), 0)</code>.");
HZ("sd18",
"Consumer lag per partition = end offset (next to be written) − committed offset (next to be read). It tells you how far behind a consumer group is.",
"Compute the lag for every partition, treating a missing commit as 0. Total lag is the sum; the worst partition is the one with the largest lag (smallest partition id on ties).",
"<code>per = {p: end[p] - committed.get(p, 0) for p in end}</code>; <code>worst = max(sorted(per), key=lambda p: per[p])</code>; return <code>(sum(per.values()), worst)</code>.");
HZ("bhld-kafka-1",
"A Kafka topic is a list of partitions, each an append-only log. The partition is chosen from the key's hash, so records with the same key go to the same partition; the offset is the record's index within it.",
"Compute <code>zlib.crc32(key.encode()) % len(self.parts)</code>, append (key, value) to that partition, and return the partition and the new record's index.",
"Store <code>self.parts</code> as a list of lists; <code>send</code> returns <code>(p, len(self.parts[p]) - 1)</code>.");
HZ("sd17",
"Kafka sends a message to partition hash(key) mod partitions. Within a consumer group, each partition is read by one consumer; range assignment hands out contiguous blocks, with the remainder going one each to the first consumers. Extra consumers get nothing.",
"First build a partition → consumer map: <code>divmod(partitions, consumers)</code> gives the base block size and how many consumers get one more. Then route each message to its partition's owner, keeping message order.",
"Loop consumers giving each <code>base + (1 if c &lt; extra else 0)</code> partitions; create an empty list for every consumer; append each value to <code>out[owner[h(key) % partitions]]</code>.");
HZ("bhld-kafka-2",
"Consumers read a partition from an offset; reading never deletes, so any number of consumers can read the same records. <code>enumerate(seq, start)</code> numbers items from a given start.",
"Slice the partition from offset to offset + max_records and pair each record with its offset.",
"<code>[(i, k, v) for i, (k, v) in enumerate(part[offset:offset + max_records], offset)]</code>; attach the function as <code>Topic.poll</code>.");
HZ("bhld-kafka-3",
"Each consumer group commits its own offset per partition (the next record it will read). Lag per partition = records written − committed offset.",
"Keep a dict (group, partition) → offset. <code>commit</code> stores the value; <code>lag</code> loops over every partition and subtracts the group's committed offset (0 when missing) from the partition length.",
"Create the dict lazily (or in a patched constructor); <code>lag</code> returns <code>{p: len(part) - commits.get((group, p), 0) for p, part in enumerate(self.parts)}</code>.");
HZ("lh43",
"Kafka's assignors: range assigns each topic separately in contiguous blocks (first n % c consumers get an extra), so with many topics the first consumers can get more; round robin deals every (topic, partition) in turn across consumers. Lag sums end − committed over a consumer's partitions.",
"Sort consumers. For range, loop topics in sorted order, compute <code>divmod</code> and give each consumer its block. For round robin, list all (topic, p) sorted and give item i to consumer i mod c. For lag, sum over each consumer's partitions using <code>committed.get(tp, 0)</code>.",
"Build <code>out = {c: []}</code>; implement both branches; <code>lag</code> is a dict comprehension with an inner <code>sum</code>.");
// ==== hld.realtime ====
HZ("xd16",
"Persistent connections make servers stateful: you need a registry of user → server to route pushes, sequence numbers so a reconnecting client can say what it already has, and heartbeats to detect connections that died silently.",
"<code>connect</code> replays messages strictly after the client's last seq. <code>prune</code> treats an age of exactly <code>timeout</code> as dead, and must remove the user from both the heartbeat table and the registry, or messages would still be routed to a dead socket. <code>publish</code> groups users under their server.",
"Use <code>&gt;</code> for the replay, <code>&gt;=</code> for the timeout, delete from <code>self.where</code>, and use <code>srv</code> as the grouping key.");
HZ("bhld-realtime-1",
"A short-polling client asks at interval, 2·interval, …, so the number of requests depends only on the window, and each message waits for the next poll at or after its arrival.",
"Requests = <code>duration // interval</code>. A message at time t is picked up at <code>ceil(t / interval) * interval</code>, so its delay is that minus t.",
"Use integer ceiling <code>-(-t // interval)</code>; average the delays, round to 2, and return 0.0 when there are no messages.");
HZ("zh12",
"Presence is derived from heartbeats: a user is online if their latest heartbeat at or before <code>now</code> is no more than <code>timeout</code> seconds old. Changes between checks are set differences.",
"Keep each user's latest heartbeat time up to now, then filter by age. For <code>changes</code>, compute the online set at each check time and compare with the previous set (starting from an empty one).",
"<code>online</code>: dict user → max t with t ≤ now; return sorted users with <code>now - t &lt;= timeout</code>. <code>changes</code>: loop the times, <code>cur = set(online(...))</code>, append <code>(sorted(cur - prev), sorted(prev - cur))</code>, then <code>prev = cur</code>.");
HZ("sd21",
"Short polling picks a message up at the first poll at or after it arrives, so its delay is the wait until the next multiple of the interval; the request count is fixed by the window. Long polling holds a request open until a message arrives (delivered at once) or the 30 s timeout passes.",
"For polling: count <code>duration // interval</code> polls and compute each delay from <code>ceil(a / interval) * interval</code>. For long polling, simulate a clock: each request ends at the next arrival if it comes within 30 s (all messages at that instant go together), otherwise after 30 s.",
"Polling: list of delays → average rounded to 1 (0 if none). Long polling: <code>t, reqs = 0, 0</code>; while <code>t &lt; duration</code> count a request, then jump to the next pending arrival (popping every message at that time) or add 30. Return both tuples in a dict.");
HZ("bhld-realtime-2",
"With long polling a request is answered as soon as a message arrives, or after the timeout with nothing; the client reconnects immediately either way. Messages arriving at the same moment share one answer.",
"Simulate time with an index into the sorted events. Each request starts at t: if the next event arrives before <code>t + timeout</code>, the request ends at that event (skip every event at that time); otherwise it ends at <code>t + timeout</code>.",
"Loop <code>while t &lt; duration</code>: count a request, then either move t to the event time and advance the index past events ≤ t, or add timeout. Return the count.");
HZ("bhld-realtime-3",
"Servers detect dead connections by the time since the last heartbeat: at least <code>timeout</code> seconds of silence means dead.",
"<code>dead</code> filters the dict by <code>now - last &gt;= timeout</code>. <code>prune</code> reuses it and deletes those clients from the dict, which is changed in place.",
"Return the sorted list from a comprehension; in <code>prune</code>, compute the list first, then <code>del last_seen[c]</code> for each (never delete while iterating the dict) and return its length.");
HZ("lh45",
"With many WebSocket servers you need: room membership, a registry of which server holds each connected user, and an ordered log per room with sequence numbers so a reconnecting user can get what they missed.",
"<code>connect</code> records the server and replays, for each of the user's rooms in sorted order, the log entries with seq above what the client says it has. <code>publish</code> appends to the room log and finds connected members of the room to produce (server, user) deliveries.",
"Store <code>log</code> room → list, <code>rooms</code> user → set, <code>where</code> user → server. Number entries with <code>enumerate(log, 1)</code>. <code>disconnect</code> pops from <code>where</code>. <code>publish</code> returns <code>sorted((where[u], u) for members that are connected)</code>.");
// ==== hld.search ====
HZ("xd18",
"An inverted index maps each term to its posting list (documents with counts). Text is analysed (case, stop words, plurals) the same way at index and query time. Intersecting from the shortest list keeps the work small, and TF-IDF ranks by how often a term appears in a document, weighted by how rare it is overall.",
"<code>analyze</code> must lower-case before matching. <code>add</code> increments the count for (term, doc). <code>search</code> sorts the posting dicts by their size so the smallest goes first, and ranks with the negated score so the highest comes first.",
"Use <code>lower</code>, <code>+</code>, <code>len</code> and <code>-score(d)</code>.");
HZ("bhld-search-1",
"An inverted index maps each word to the documents that contain it. Normalise first: lower-case and split into runs of letters and digits.",
"For each document, take the set of its words (so repeats count once) and add the document id to each word's set; turn the sets into sorted lists at the end.",
"<code>idx.setdefault(w, set()).add(d)</code> for <code>w in set(re.findall(...))</code>; return <code>{w: sorted(ids) for w, ids in idx.items()}</code>.");
HZ("lh10",
"Text analysis turns raw text into index terms: lower-case, tokenise, remove stop words, and normalise word forms (here a crude plural rule).",
"Tokenise with a regular expression on the lower-cased text, skip stop words, and strip one trailing \"s\" only from words longer than 3 letters, keeping the original order.",
"<code>re.findall(r\"[a-z0-9]+\", text.lower())</code>; loop, <code>continue</code> on stop words, <code>w = w[:-1]</code> when <code>len(w) &gt; 3 and w.endswith(\"s\")</code>, append.");
HZ("sd23",
"An inverted index maps each word to the documents containing it, with counts. An AND query intersects the posting lists; ranking here is by total occurrences of the query words.",
"<code>add</code> tokenises (lower-case, letters and digits) and increments <code>idx[word][doc]</code>. <code>search</code> tokenises the query, intersects the document sets of all words, and sorts by score descending, then id.",
"Use <code>defaultdict(dict)</code>; empty query → []; <code>docs = set(idx[w0])</code> then <code>&amp;=</code> for the rest; <code>sorted(docs, key=lambda d: (-score(d), d))</code>.");
HZ("bhld-search-2",
"An AND query is the intersection of the posting lists of its words. Starting from the smallest list keeps the intersection cheap.",
"Tokenise the query like the documents; look up each word (missing words give an empty set); intersect all the sets.",
"Return [] for an empty query; <code>sets = sorted((set(index.get(w, [])) for w in words), key=len)</code>; <code>sorted(set.intersection(*sets))</code>.");
HZ("bhld-search-3",
"TF-IDF scores a document by how often each query word appears in it (tf), weighted by how rare the word is across documents: ln(N / df).",
"Build the index to get df per word, then for each document count each query word's occurrences, multiply by its IDF and sum. Keep positive scores only.",
"<code>s = sum(toks.count(w) * math.log(n / len(idx[w])) for w in words if w in idx)</code>; collect scores &gt; 0; sort ids by <code>(-score, id)</code>.");
HZ("zh14",
"A positional index stores, for each word and document, the positions where it occurs. A phrase matches when the words appear at consecutive positions p, p+1, p+2, …",
"Build word → {doc: [positions]} with <code>enumerate</code> over the tokens. For a phrase, first intersect the documents containing every word, then check in each one whether some start position p has word i at p + i for every i.",
"Return [] if any word is missing; for each candidate doc make a set of positions per word; keep the doc if <code>any(all(p + i in sets[i] ...) for p in sets[0])</code>; return sorted ids.");
HZ("lh47",
"Typo tolerance uses edit distance; checking \"within one edit\" needs only a single pass with two pointers, not a full table. Fuzzy search then expands a word to all index terms within one edit.",
"If the lengths differ by more than one, it's False. Walk both strings; on the first mismatch, count an edit and advance the longer string's pointer (or both when the lengths are equal); a second mismatch means False. Leftover characters count as edits.",
"Swap so <code>a</code> is the shorter; loop with i, j and edits; finish with <code>edits + leftover &lt;= 1</code>. In <code>fuzzy</code>, use the exact term if present, else every term t with <code>within_one(word, t)</code>; union their doc sets.");
// ==== hld.geo ====
HZ("xd38",
"Location services bucket objects into grid cells so a proximity query reads only a few cells: the query's cell and its neighbours out to the radius. Moving objects must leave their old cell on every update, or stale copies show up in searches.",
"<code>math.floor</code> rounds toward minus infinity, so -0.3 becomes -1 (int would give 0). A set's <code>discard</code> removes an element. <code>range</code> excludes its end, so the upper bound needs <code>+ 1</code> to include the last cell. Distances at most the radius count, so the test is <code>&lt;=</code>.",
"Fill <code>floor</code> (twice), <code>discard</code>, <code>+ 1</code> (twice) and <code>&lt;=</code>.");
HZ("lh23",
"The haversine formula gives the great-circle distance between two points on a sphere from their latitudes and longitudes.",
"Convert to radians. a = sin²(Δlat / 2) + cos(lat1) cos(lat2) sin²(Δlon / 2); the distance is 2R asin(√a) with R = 6371 km.",
"<code>a = math.sin(dlat / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dlon / 2) ** 2</code>; <code>round(2 * 6371 * math.asin(math.sqrt(a)), 1)</code>.");
HZ("sd32",
"A grid index buckets drivers by cell, so a query reads only the rider's cell and its 8 neighbours instead of every driver.",
"Build a dict from cell (floor(x / cell), floor(y / cell)) to driver ids. Collect candidates from the 3 × 3 block around the rider's cell, sort by distance then id, and take k.",
"<code>grid.setdefault((math.floor(dx / cell), math.floor(dy / cell)), []).append(d)</code>; loop <code>i, j in (-1, 0, 1)</code>; <code>sorted(cand, key=lambda d: (dist(d), d))[:k]</code>.");
HZ("bhld-geo-1",
"Geohash encoding halves the longitude and latitude ranges alternately, longitude first; each step contributes one bit, and 5 bits make a base-32 character.",
"Alternate between the ranges. A value at or above the midpoint gives bit 1 (raise the lower bound), otherwise bit 0 (lower the upper bound). Every 5 bits, append <code>BASE32[bits]</code> and reset.",
"<code>mid = (rng[0] + rng[1]) / 2</code>; <code>bits = bits * 2 + 1</code> and <code>rng[0] = mid</code> when <code>val &gt;= mid</code>; <code>out += BASE32[bits]</code> after 5 bits.");
HZ("sd31",
"A geohash interleaves bits from longitude and latitude, starting with longitude: each bit says whether the value is in the upper or lower half of its current range. Every 5 bits become one base-32 character.",
"Keep ranges [−90, 90] and [−180, 180] and alternate between them. For each bit compare the value with the range's midpoint: at or above means bit 1 and the lower bound moves up; otherwise bit 0 and the upper bound moves down. After 5 bits, append a character and reset.",
"<code>rng, val = (lon_r, lon) if even else (lat_r, lat)</code>; <code>ch = ch * 2 + 1</code> or <code>ch * 2</code>; <code>out.append(BASE32[ch])</code> when bits reaches 5.");
HZ("bhld-geo-2",
"Decoding replays the encoding: each character gives 5 bits that halve the longitude and latitude ranges alternately. The cell's centre is the middle of the final ranges, and the error is half their size.",
"For each character take its index in BASE32 and read its bits from the highest (shift 4 down to 0). Bit 1 raises the lower bound to the midpoint, bit 0 lowers the upper bound. Alternate ranges, starting with longitude.",
"<code>for shift in range(4, -1, -1)</code>; <code>if (v &gt;&gt; shift) &amp; 1: rng[0] = mid else: rng[1] = mid</code>; round the centre and half-widths to 6 decimals.");
HZ("bhld-geo-3",
"Points in the same geohash cell share the whole hash at that precision; a longer common prefix means a smaller shared cell.",
"<code>nearby</code> encodes the query and returns the sorted names whose hash at the same precision matches. <code>shared</code> counts matching leading characters until the first difference.",
"<code>target = geohash(lat, lon, precision)</code>; <code>sorted(n for n, (a, b) in points.items() if geohash(a, b, precision) == target)</code>; loop over <code>zip(a, b)</code> and break on the first mismatch.");
HZ("lh65",
"A quadtree is a leaf until it holds more than cap points; then it splits into four quadrants and pushes its points down. Queries skip any quadrant whose box doesn't overlap the search rectangle.",
"Insert: if there are children, recurse into the right one; otherwise append, and if over capacity (and depth &lt; 8) create four children and reinsert the points. The child index is 1 for east plus 2 for north. Query: return if the boxes don't overlap, collect matching points, recurse into children. Height is the deepest leaf's depth.",
"<code>self.kids[(1 if x &gt;= mx else 0) + (2 if y &gt;= my else 0)]</code>; overlap test <code>rx1 &lt; x0 or rx0 &gt; x1 or ry1 &lt; y0 or ry0 &gt; y1</code>; <code>max(k.height() for k in self.kids)</code>.");
// ==== hld.microservices ====
HZ("xd19",
"A circuit breaker counts consecutive failures, opens to fail fast, and after a cooldown lets one trial call decide. A saga replaces a distributed transaction: each completed local step has a compensating action, run in reverse order when a later step fails.",
"On success the breaker sets the state but keeps the old failure count, so failures that weren't consecutive still open it. The saga records a step as done before its action succeeds, so the failed step gets \"undone\" too, and it runs the compensations forwards instead of backwards.",
"Reset <code>self.failures = 0</code> on success; append to <code>done</code> after <code>action()</code> succeeds; loop over <code>reversed(done)</code>.");
HZ("lh11",
"Deadline propagation: a request carries its remaining time budget down the call chain, and a service that can't finish in time is skipped instead of doing work nobody will wait for.",
"Walk the calls in order, tracking time used. Once one call doesn't fit in the remaining budget, it and every later call are skipped.",
"Keep <code>used</code>, <code>out</code> and a <code>stopped</code> flag; for each duration, if stopped or <code>budget - used &lt; d</code> mark skipped and set the flag, else add d and mark ok; return <code>(out, used)</code>.");
HZ("bhld-microservices-1",
"A breaker counts consecutive failures; reaching the threshold opens it. A success means the dependency is healthy again, so the count starts over.",
"<code>record(ok)</code> resets the count on success; on failure it increments and checks the threshold.",
"Initialise failures 0 and state \"closed\"; in <code>record</code>, <code>if ok: self.failures = 0</code>, else increment and set \"open\" when <code>failures &gt;= threshold</code>.");
HZ("zh15",
"Starting services in dependency order is a topological sort. Grouping into waves (Kahn's algorithm by levels) shows which services can start in parallel; if nothing can start, there's a cycle.",
"Collect every node, including those that only appear as dependencies. Repeatedly take all not-yet-started services whose dependencies are all started; that's the next wave.",
"<code>need = {n: set(deps.get(n, []))}</code>; loop until all are done: <code>wave = sorted(n for n in nodes if n not in done and need[n] &lt;= done)</code>; raise ValueError on an empty wave.");
HZ("sd24",
"A circuit breaker has three states: closed (calls pass, consecutive failures counted), open (fail fast until a cooldown passes) and half-open (one trial call decides whether to close or re-open).",
"When open, return \"fast-fail\" until <code>now - opened_at &gt;= cooldown</code>, then switch to half-open and try. Wrap fn in try/except: a failure in half-open, or reaching the threshold, opens it at now. A success closes it and resets the count.",
"Store state, failures and opened_at; in <code>call</code> handle the open state first, then <code>try: result = fn()</code>; on exception update and return \"error\"; on success set closed, failures 0, return result.");
HZ("bhld-microservices-2",
"After a cooldown an open breaker becomes half-open: it lets one trial call through, which closes the breaker on success or re-opens it (with a fresh cooldown) on failure.",
"While open, reject calls until <code>now - opened_at &gt;= cooldown</code>. The next call is the trial. In the closed state reuse <code>record</code>, and remember when it opens.",
"In <code>call</code>: open and too early → \"rejected\"; open and trial ok → closed, failures 0, \"ok\"; trial failed → <code>opened_at = now</code>, \"error\". Closed: <code>self.record(ok)</code>, set opened_at if it just opened, return \"ok\"/\"error\".");
HZ("bhld-microservices-3",
"A fallback keeps a feature working when a dependency fails or the breaker is open: serve stale cached data, clearly marked, or a default.",
"Call the breaker; anything other than \"ok\" (error or rejected) triggers the fallback, which depends on whether a cached value exists.",
"Return \"fresh\" on ok; else <code>cache + \" (stale)\"</code> if cache is not None, else \"unavailable\".");
HZ("lh48",
"A saga runs local steps in order. Steps before (and including) the pivot can be compensated: a failure there undoes completed steps in reverse. After the pivot succeeds there's no going back, so later steps are retried until they succeed.",
"Loop with the index. For i ≤ pivot, one try: success logs \"do\" and records it; failure logs \"fail\", logs \"undo\" for done steps in reverse, and returns rolled back. For later steps, go through the attempts until one succeeds; if none does, return stuck.",
"Use a <code>for ... else</code> over the attempts for the retry part: <code>break</code> on success, the <code>else</code> returns <code>(log, \"stuck\")</code>. End with <code>(log, \"committed\")</code>.");
// ==== hld.cqrs ====
HZ("xd39",
"In event sourcing the log is the truth and state is a replay of it. Snapshots are shortcuts: the balance after n events, so replay can start at n. Business rules run in the command, before an event is recorded.",
"After starting from the snapshot at <code>base</code>, replay only <code>events[base:n]</code>; replaying from the beginning counts the snapshot's events twice. \"Exceeds the balance\" means <code>amount &gt; balance</code>. The balance after n events belongs under key n, the length after the append.",
"Use <code>self.events[base:n]</code>, <code>if amount &gt; self.balance()</code>, and <code>self.snaps[len(self.events)] = ...</code>.");
HZ("lh24",
"Old events are never rewritten; an upcaster converts an old event version into the current shape when it is read.",
"If the event is an ItemAdded without a \"v\" key, return a new dict with v = 2 and qty = 1 added; otherwise return it unchanged. Don't mutate the input.",
"<code>return {**event, \"v\": 2, \"qty\": 1}</code> when <code>event.get(\"type\") == \"ItemAdded\" and \"v\" not in event</code>.");
HZ("bhld-cqrs-1",
"A cart's state is a fold of its events. Applying an event returns a new dict, so old states stay valid (handy for replay and testing).",
"\"clear\" returns an empty dict. Otherwise copy the cart; \"add\" increases the quantity; \"remove\" decreases it and drops the sku when it reaches 0 or less. <code>replay</code> folds from an empty cart.",
"<code>new = dict(cart)</code>; <code>left = new.get(sku, 0) - qty</code>; <code>new[sku] = left if left &gt; 0</code> else <code>new.pop(sku, None)</code>.");
HZ("zh26",
"Projections receive events late, duplicated and out of order. Version numbers make them safe: apply an event only when it is exactly the next version, buffer events from the future, and drop ones you have already seen.",
"For each event, skip it if its version ≤ the stored version. Otherwise put it in that account's pending buffer, then apply pending events while the next version (stored + 1) is there, updating balance and version each time.",
"<code>pending.setdefault(acc, {})[ver] = (kind, amount)</code>; <code>while have + 1 in pending[acc]: ... pop(have + 1) ...; have += 1</code>.");
HZ("sd33",
"Event sourcing stores only events; state is a fold over them. Replaying a prefix of the log gives the state at that point in time. A projection is a read model computed from many streams.",
"Start from balance 0, closed, 0 transactions. For each of the first upto events, update by kind: opened sets the balance and open, deposits and withdrawals change the balance and count, closed sets open to False. The projection replays each account and keeps open ones sorted by balance descending.",
"<code>for kind, amount in events[:upto]</code> (a None slice end means all); <code>rows.append((acct, s[\"balance\"]))</code> when open; <code>sorted(rows, key=lambda r: -r[1])</code>.");
HZ("bhld-cqrs-2",
"A read model answers one query cheaply. Here it's total items per user, built by replaying each user's events with the same apply function the write side uses.",
"Keep a cart per user; for each (user, event), apply it to that user's cart. Finally sum each cart's quantities.",
"<code>carts[user] = apply(carts.get(user, {}), e)</code>; <code>{u: sum(c.values()) for u, c in carts.items()}</code>.");
HZ("bhld-cqrs-3",
"Event delivery is at-least-once, so projectors must be idempotent: remember the position (last sequence number applied) and ignore anything at or before it.",
"<code>handle</code> returns early when seq ≤ position; otherwise it applies the event to that user's cart and moves the position to seq. <code>totals</code> sums each cart.",
"<code>if seq &lt;= self.position: return</code>; <code>self.carts[user] = apply(self.carts.get(user, {}), event)</code>; <code>self.position = seq</code>.");
HZ("lh66",
"Snapshots store the balance after every k events, so computing the balance at n replays only the events after the latest snapshot at or before n.",
"<code>snapshots</code> folds the events, saving the balance whenever the count is a multiple of every (plus 0 → 0). <code>balance_at</code> finds the largest snapshot index ≤ n, starts from its balance and applies <code>events[base:n]</code>, returning the balance and n − base.",
"<code>for i, e in enumerate(events, 1)</code>; <code>if i % every == 0: snaps[i] = b</code>; <code>base = max(i for i in snaps if i &lt;= n)</code>.");
// ==== hld.availability ====
HZ("xd20",
"Availability of required components multiplies (series). Redundant components fail together only if each one fails, so a parallel group's failure probability is the product of the individual failure probabilities. Downtime is (1 − availability) × the period. The error budget is (1 − SLO) × requests.",
"Recurse into the parts, then combine: <code>math.prod(vals)</code> for series and <code>1 - math.prod(1 - v ...)</code> for parallel. A day has 24 × 60 minutes. You may deploy only while failures are still under the budget.",
"Fill <code>vals</code>, <code>1 - v</code>, <code>24 * 60</code> and <code>&lt;</code>.");
HZ("bhld-availability-1",
"Allowed downtime = (1 − availability) × the length of the period, in minutes.",
"Compute the unavailable fraction once and multiply it by the minutes in a year (365 days), a month (30 days) and a week.",
"<code>down = 1 - avail</code>; return a dict with <code>round(down * days * 24 * 60, 1)</code> for 365, 30 and 7 days.");
HZ("zh16",
"An SLA percentage allows (1 − SLA) of the period as downtime. The remaining error budget is that allowance minus the outages so far.",
"Convert the period to minutes with a days table (year 365, month 30, week 7), multiply by <code>1 - sla / 100</code>, then subtract the incident minutes for the budget.",
"<code>DAYS[period] * 24 * 60 * (1 - sla_percent / 100)</code>, rounded to 1; <code>budget_left</code> subtracts <code>sum(incidents)</code> before rounding.");
HZ("bhld-availability-2",
"The error budget is the number of failures an SLO allows: (1 − SLO) × total requests. Floating-point products like 1,000,000 × 0.001 can come out as 999.9999…, so round before truncating.",
"Allowed = <code>int(round(total * (1 - slo), 6))</code>; remaining = allowed − failed (may be negative); burned = failed / allowed, with the zero-budget cases handled.",
"Return <code>(allowed, allowed - failed, burned)</code> where burned is <code>round(failed / allowed, 2)</code> if allowed, else 0.0 for no failures (or infinity otherwise).");
HZ("sd25",
"Required components in series multiply their availabilities. Redundant components in parallel fail only if all fail: 1 − the product of their failure probabilities. Downtime per year is (1 − a) × 525,600 minutes.",
"Recurse: a number is itself; for a tuple, compute each part's availability, then combine with the series or parallel rule. Round only the final result of each call.",
"<code>math.prod(vals)</code> for series, <code>1 - math.prod(1 - v for v in vals)</code> for parallel, rounded to 6; <code>downtime_minutes_per_year</code> returns <code>round((1 - a) * 365 * 24 * 60, 1)</code>.");
HZ("bhld-availability-3",
"Error-budget policy: if the budget is gone, freeze releases; if it's burning faster than time is passing in the window, slow down; otherwise ship.",
"Reuse <code>budget</code> for the remaining amount and burned fraction, and compare the burned fraction with the elapsed fraction of the window.",
"Return \"freeze\" when remaining ≤ 0; compute <code>elapsed = (days_in_window - days_left) / days_in_window</code>; return \"slow down\" if burned &gt; elapsed, else \"ship\".");
HZ("lh30",
"Series parts multiply availabilities; parallel parts multiply failure probabilities. Nesting the two describes a whole architecture (load balancers in parallel, then app tier, then database).",
"Write an unrounded recursive helper and round only at the end, so rounding errors don't pile up through the levels. Downtime uses the same helper.",
"<code>_avail</code>: number → itself; series → product of parts; parallel → 1 − product of (1 − part). <code>avail</code> rounds to 6; <code>downtime_minutes</code> rounds <code>(1 - _avail(spec)) * 525600</code> to 1.");
HZ("lh49",
"Burn rate = observed error rate ÷ allowed error rate (1 − SLO). Multi-window alerts fire only when both a long window (is it significant?) and a short window (is it still happening?) burn faster than the threshold.",
"For each minute and rule, compute the burn over the last <code>long</code> and <code>short</code> minutes (clipped at the start). Track which rules are active so you report only the minute an alert starts.",
"Helper <code>burn(t, w)</code> sums errors and requests over <code>series[max(0, t - w + 1):t + 1]</code>; loop t and rules; append <code>(t, name)</code> when on and not already active; update the active set.");
