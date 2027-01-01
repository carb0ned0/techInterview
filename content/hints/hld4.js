// ==== hld.metrics ====
HZ("xd40",
"Monitoring systems store latency as histograms because bucket counts from many servers can simply be added, and percentiles are then read from the merged counts. Percentiles from separate servers can't be combined.",
"A bucket holds values up to and including its bound, so the test is <code>ms &lt;= b</code>. Merging adds each server's count <code>c</code> into the same bucket. A quantile is reached when the running count is at least q × total. Good requests are the buckets whose bound is within the SLO.",
"Fill <code>&lt;=</code>, <code>c</code>, <code>total</code> and <code>slo_ms</code>.");
HZ("zh27",
"Downsampling keeps long histories affordable: group raw points into fixed time buckets and keep a few summary numbers per bucket.",
"The bucket start is <code>t // step * step</code>. Group values by bucket, then for each bucket in order produce (start, min, max, average rounded to 2, count).",
"<code>groups.setdefault(t // step * step, []).append(v)</code>; <code>[(b, min(vs), max(vs), round(sum(vs) / len(vs), 2), len(vs)) for b, vs in sorted(groups.items())]</code>.");
HZ("bhld-metrics-1",
"A counter only increases, except when its process restarts and it resets to 0. A rate is the total increase divided by the elapsed time, treating any drop as a reset.",
"With fewer than 2 samples return 0.0. For each consecutive pair add v1 − v0, or v1 itself if the value dropped. Divide by last time − first time.",
"<code>inc += v1 - v0 if v1 &gt;= v0 else v1</code> over <code>zip(samples, samples[1:])</code>; <code>round(inc / (samples[-1][0] - samples[0][0]), 2)</code>.");
HZ("sd34",
"The nearest-rank percentile is the value at rank ceil(p × n / 100) in sorted order (multiply first, so that floats don't push 7 to 7.000000000000001). An SLO report counts good requests (no error and under the latency target) and compares the bad fraction with the error budget, 1 − target.",
"<code>percentile</code> sorts and indexes rank − 1 (at least 0). <code>slo_report</code> counts good requests with zip over latencies and errors, computes the ratio, and budget_left = 1 − (1 − ratio) / (1 − target).",
"<code>s[max(0, math.ceil(p * len(s) / 100) - 1)]</code>; <code>sum(1 for l, e in zip(latencies_ms, errors) if not e and l &lt; slo_ms)</code>; round good_ratio to 4 and budget_left to 2.");
HZ("bhld-metrics-2",
"A histogram counts observations per bucket; exported buckets are cumulative (count of observations ≤ bound) plus the total, with a running sum and count.",
"Keep per-bucket counts. <code>observe</code> adds to sum and count and increments the first bucket whose bound is ≥ the value. <code>buckets</code> accumulates the counts into a dict by bound and adds \"inf\" → count.",
"<code>for i, b in enumerate(self.bounds): if v &lt;= b: self.counts[i] += 1; break</code>; <code>running += c; out[b] = running</code>; <code>out[\"inf\"] = self.count</code>.");
HZ("bhld-metrics-3",
"Prometheus scrapes a text format: one line per cumulative bucket with an <code>le</code> label (\"+Inf\" for the total), then the sum and count lines.",
"Loop over the buckets dict; the label is \"+Inf\" for \"inf\", otherwise str(bound). Build <code>name_bucket{le=\"B\"} N</code>, then append <code>name_sum S</code> and <code>name_count C</code>.",
"<code>lines.append(name + '_bucket{le=\"' + label + '\"} ' + str(n))</code>; <code>name + \"_sum \" + str(hist.sum)</code>; <code>name + \"_count \" + str(hist.count)</code>.");
HZ("lh67",
"Percentiles can't be averaged across servers, but cumulative histogram buckets can be summed. Read the quantile from the summed buckets, interpolating linearly within the bucket where the rank falls.",
"Sum the buckets per bound, sort bounds with \"inf\" last, and compute rank = q × total. Walk the bounds: in the first bucket whose count ≥ rank, return the highest finite bound if it's \"inf\", otherwise interpolate between the previous bound and count and this one. The wrong way averages each server's own quantile.",
"<code>prev_b + (le - prev_b) * (rank - prev_c) / (c - prev_c)</code> rounded to 3 (return le if c == prev_c); <code>sum(quantile(q, [s]) for s in servers) / len(servers)</code>.");
// ==== hld.kvstore ====
HZ("xd22",
"N replicas per key; a write succeeds with at least W acks; a read collects R answers and the highest <b>version</b> wins. Read repair copies that newest version onto the stale replicas it saw, so replicas converge.",
"<code>put</code> compares with <code>&gt;</code>, so exactly W acks counts as a failure. <code>get</code> picks the maximum by value (<code>v[0]</code>), so \"pear\" beats the newer \"apple\". The repair loop writes each replica's own old copy back instead of the latest one.",
"Return <code>acks &gt;= self.W</code>; use <code>key=lambda v: v[1]</code>; write <code>self.nodes[i][key] = latest</code>.");
HZ("bhld-kvstore-1",
"An LSM tree buffers writes in an in-memory table (memtable) and flushes it as a sorted immutable table when it fills. Deletes are writes of a tombstone (None).",
"<code>put</code> and <code>delete</code> share one write path: store in the memtable, and when it holds limit keys, append its sorted items to the tables list and start a new memtable.",
"A helper <code>_write(key, value)</code>; <code>self.tables.append(sorted(self.mem.items()))</code>; <code>get</code> returns <code>self.mem.get(key)</code> for now.");
HZ("sd28",
"A quorum read needs answers from at least r replicas; among the copies returned, the highest version is the latest. Read repair writes that latest copy back to every replica that answered.",
"Split the replicas into reachable and down. Too few reachable → error. If none of the reachable ones has the key → None. Otherwise pick the copy with the largest version and build the repaired list.",
"<code>up = [x for x in replicas if x != \"down\"]</code>; check <code>len(up) &lt; r</code>; <code>latest = max(copies, key=lambda c: c[1])</code>; <code>repaired = [x if x == \"down\" else latest for x in replicas]</code>.");
HZ("lh13",
"On a consistent-hash ring, a key's replicas are the first n <b>distinct</b> nodes clockwise from the key's position; virtual nodes mean a physical node can appear several times.",
"Binary-search the sorted positions for the first one at or after h, then walk the ring from there (wrapping with modulo), skipping nodes already chosen, until you have n.",
"<code>i = bisect.bisect_left([p for p, _ in ring], h)</code>; loop k over the ring length; <code>node = ring[(i + k) % len(ring)][1]</code>; append if new; stop at n.");
HZ("bhld-kvstore-2",
"Reads in an LSM tree check the memtable first, then the flushed tables from newest to oldest; the first hit wins, and a tombstone means the key is deleted.",
"Each table is a sorted list of (key, value), so binary search finds a key quickly. Stop at the first table that has the key and return its value, even if it's None.",
"In <code>get</code>: return from <code>self.mem</code> if present; loop <code>reversed(self.tables)</code>; <code>i = bisect.bisect_left(table, (key,))</code>; check <code>table[i][0] == key</code>; return None at the end.");
HZ("bhld-kvstore-3",
"Compaction merges tables, keeping only the newest value of each key and dropping keys whose newest value is a tombstone, which reclaims space and speeds up reads.",
"Apply the tables from oldest to newest into one dict so newer values overwrite older ones, then keep the non-None entries, sorted. The number removed is the total entries before minus the entries left.",
"<code>before = sum(len(t) for t in self.tables)</code>; <code>merged.update(table)</code> in order; <code>live = sorted(... if v is not None)</code>; <code>self.tables = [live] if live else []</code>; return the difference.");
HZ("zh17",
"Anti-entropy compares replicas without sending every key: hash each bucket of keys, combine the hashes in a Merkle tree, and look only inside buckets whose hashes differ.",
"Assign keys to buckets by their SHA-256 value modulo the bucket count. A leaf hash covers the sorted <code>key=value</code> lines of its bucket. The root pairs hashes level by level. For the diff, find buckets with different leaves, then compare the keys in those buckets only.",
"Helpers <code>h</code> and <code>bucket</code>; <code>leaves</code> builds groups and hashes <code>\"\\n\".join(sorted(g))</code>; <code>root</code> loops while more than one hash, carrying an odd one up; <code>diff</code> collects keys of both dicts in bad buckets and keeps those whose value or presence differs.");
// ==== hld.idgen ====
HZ("xd23",
"A Snowflake ID is time | machine | sequence in fixed bit fields. The time in the high bits makes IDs sort by time; the sequence separates IDs within one millisecond, and the generator must never reuse a (time, sequence) pair, so it refuses a clock that went backwards and waits when the sequence runs out.",
"Raise only when <code>ms &lt; self.last</code> (equal is the same millisecond). Masking with 0xFFF wraps the sequence after 4,095, which triggers the wait. The time is shifted past 10 + 12 = 22 bits, and parsing masks the machine field with 10 ones.",
"Fill <code>&lt;</code>, <code>0xFFF</code>, <code>22</code> and <code>0x3FF</code>.");
HZ("bhld-idgen-1",
"Base 62 encodes a number with 62 symbols; each divmod by 62 yields the next digit from the right.",
"Loop at least once (so 0 becomes \"0\"): divmod, put the digit in front of the string, stop when the quotient is 0. Decoding multiplies the running value by 62 and adds each symbol's index.",
"<code>while True: n, r = divmod(n, 62); s = ALPHABET[r] + s; if n == 0: return s</code>; <code>unb62</code> loops with <code>n = n * 62 + ALPHABET.index(c)</code>.");
HZ("sd30",
"Base 62 is ordinary base conversion with the digits 0-9, a-z, A-Z: repeated divmod by 62 gives the digits from least significant up, and decoding multiplies by 62 and adds each digit.",
"Encode by collecting remainders until n is 0, then reverse them (special-case 0). Decode by scanning the string left to right with <code>n = n * 62 + index</code>.",
"<code>while n: n, r = divmod(n, 62); out.append(ALPHABET[r])</code>, return the reversed join or \"0\"; decode with <code>ALPHABET.index(ch)</code>.");
HZ("bhld-idgen-2",
"Time-sortable IDs put the timestamp first and use fixed-width, zero-padded fields, so every ID has the same length and IDs line up by time before the random part breaks ties.",
"Encode the timestamp in base 62 and left-pad it to 8 characters with \"0\", then append the random part padded to 4.",
"<code>b62(ms).rjust(8, \"0\") + b62(rand).rjust(4, \"0\")</code>.");
HZ("bhld-idgen-3",
"A ticket server hands out blocks of IDs so app servers don't make a round trip per ID; each server uses its block until it runs out, then fetches the next one from a shared counter.",
"Keep per server its next ID and block end. When they're equal (or the server is new), take <code>[counter, counter + block)</code>, advance the shared counter and count the handout. Return the next ID and move the pointer.",
"<code>nxt, end = self.cur.get(server, (0, 0))</code>; on <code>nxt == end</code> grab a block; <code>self.cur[server] = (nxt + 1, end)</code>; <code>blocks_handed</code> returns the counter of handouts.");
HZ("sd29",
"A Snowflake ID packs fields with bit shifts: milliseconds shifted left by 22, the machine by 12, then the sequence. Masks (0x3FF for 10 bits, 0xFFF for 12) unpack them.",
"<code>make_id</code> ORs the shifted fields; <code>parse_id</code> shifts right and masks. The generator remembers the last millisecond: the same millisecond increments the sequence, a new one resets it.",
"<code>(ms &lt;&lt; 22) | (machine &lt;&lt; 12) | seq</code>; <code>(i &gt;&gt; 22, (i &gt;&gt; 12) &amp; 0x3FF, i &amp; 0xFFF)</code>; in <code>next</code> compare ms with <code>self.last</code>.");
HZ("lh51",
"A Snowflake generator must never repeat an ID: same millisecond → next sequence; sequence exhausted → wait for the next millisecond; clock earlier than the last used → refuse. The bit widths are parameters.",
"Read the clock, compare with the last timestamp: lower raises, equal increments the masked sequence (and spins on the clock if it wrapped to 0), higher resets the sequence. Pack <code>(ts − epoch)</code>, worker and sequence with shifts computed from the bit widths.",
"Mask <code>(1 &lt;&lt; seq_bits) - 1</code>; <code>while ts &lt;= self.last: ts = self.clock()</code> on wrap; return <code>((ts - epoch) &lt;&lt; (wb + sb)) | (worker &lt;&lt; sb) | seq</code>; <code>parse</code> reverses it and adds the epoch back.");
// ==== hld.chat ====
HZ("xd25",
"The chat service is the single authority for order: it deduplicates retries by the client's message ID, gives each conversation its own sequence, stores the message, then fans it out to online members' gateways and sends push notifications to the rest. Clients catch up with \"everything after seq N\", and read receipts are a per-user high-water mark.",
"The next seq is the number of stored messages plus one. Online members are the ones in the <code>online</code> registry. <code>sync</code> returns messages strictly after the client's last seq. <code>read</code> keeps the larger of the stored and new values, so a late receipt can't move it back.",
"Fill <code>+</code>, <code>self.online</code>, <code>&gt;</code> and <code>max</code>.");
HZ("lh15",
"Unread counts come from two numbers per chat: the newest sequence and the user's last read sequence; the difference is the unread count.",
"For every chat compute <code>latest − read</code> (read defaults to 0, never below 0), keep only chats with a positive count, and sum them for the badge.",
"Dict comprehension with <code>max(0, s - read.get(c, 0))</code>, filter out zeros, return <code>(per, sum(per.values()))</code>.");
HZ("bhld-chat-1",
"Each chat keeps its own sequence numbers, 1, 2, 3 …, which define the order every client shows; history requests ask for messages after the last seq a client has.",
"Store messages as (seq, sender, text) in a list; the next seq is the list length + 1. History filters by seq &gt; after.",
"<code>self.msgs.append((len(self.msgs) + 1, sender, text))</code>; return the new length; <code>[m for m in self.msgs if m[0] &gt; after]</code>.");
HZ("sd38",
"Clients display messages in sequence order: anything arriving early waits in a buffer until the gap is filled, and duplicates (seq already shown or buffered) are ignored.",
"Track the next expected seq. On receive, ignore duplicates, buffer the message, then release consecutive messages starting at the expected seq. Unread counts the shown messages above the read marker.",
"State <code>next_seq = 1</code>, <code>buffer</code>, <code>shown</code>; <code>while self.next_seq in self.buffer</code> pop and append; <code>unread</code> sums <code>s &gt; read_up_to</code>.");
HZ("sd39",
"Group fan-out: online members get the message immediately, offline members get it in an inbox that is flushed when they come online; senders don't receive their own messages.",
"Process events in order while maintaining the online set. A message loops over the group's members (skipping the sender) and appends to either received or inbox. Coming online moves the inbox into received.",
"Initialise <code>got</code> and <code>inbox</code> for every member; <code>(got if u in online else inbox)[u].append(text)</code>; on \"online\" extend got with the inbox and clear it; on \"offline\" discard from the set.");
HZ("bhld-chat-2",
"Phones retry sends, so each message carries a client ID; the server remembers (sender, client ID) → seq and answers a retry with the original seq instead of storing a duplicate.",
"Before sending, look up the key; if it's known return its seq. Otherwise send normally through the parent class and remember the seq (only when a client ID was given).",
"<code>key = (sender, client_id)</code>; <code>super().send(sender, text)</code>; <code>self.seen[key] = seq</code>.");
HZ("bhld-chat-3",
"Read receipts are a per-user \"read up to seq\" marker that only moves forward; a message is seen by every user whose marker is at or past its seq.",
"<code>read</code> stores the maximum of the old and new marker (create the dict on first use). <code>seen_by</code> filters users whose marker is ≥ seq and sorts them.",
"<code>self.read_upto[user] = max(self.read_upto.get(user, 0), seq)</code>; <code>sorted(u for u, s in ... if s &gt;= seq)</code>; attach both functions to <code>SafeChat</code>.");
HZ("lh53",
"Sync after reconnecting pulls an event log in pages: each page is events after a cursor, the cursor advances to the last seq received, and edits and deletes are just later events for the same message ID.",
"<code>page</code> filters seq &gt; since, takes limit, and says whether more remain after the new cursor. <code>sync</code> loops pages, applying events to the local dict (None deletes), counting round trips until nothing more remains.",
"<code>nxt = events[-1][0] if events else since</code>; <code>has_more = any(e[0] &gt; nxt for e in log)</code>; apply with <code>local.pop(mid, None)</code> or <code>local[mid] = text</code>.");
// ==== hld.feed ====
HZ("xd26",
"Hybrid fan-out: push a normal author's posts into followers' precomputed feeds (bounded lists), skip the push for celebrities and merge their posts at read time. Pages are fetched with a cursor (\"older than ts\") and the newest n items win.",
"<code>is_celebrity</code> compares the follower count with <code>&gt;</code>. After inserting at the front, delete everything from index <code>self.cap</code> on. In <code>read</code>, keep items strictly older than the cursor and pick the n largest (ts, id) pairs.",
"Fill <code>&gt;</code>, <code>self.cap</code>, <code>&lt;</code> and <code>nlargest</code>.");
HZ("sd41",
"With push, every post costs one feed write per follower. With the hybrid, authors above the threshold aren't pushed (their posts are pulled at read time), so their followers cost nothing at write time.",
"Sum follower counts over all posts for push; sum only over posts by authors at or below the threshold for the hybrid; collect the distinct authors above it.",
"<code>sum(followers[a] for a in posts)</code>; the same with <code>if followers[a] &lt;= threshold</code>; <code>sorted({a for a in posts if followers[a] &gt; threshold})</code>.");
HZ("bhld-feed-1",
"Fan-out on write copies each new post id into every follower's inbox at posting time, so reading is a simple lookup; the cost is one write per follower.",
"Process posts newest first so each inbox ends up ordered newest first; for every follower of the author, append the post id and count a write.",
"<code>for ts, author, pid in sorted(posts, reverse=True)</code>; <code>inboxes.setdefault(f, []).append(pid)</code>; return <code>(inboxes, writes)</code>.");
HZ("bhld-feed-2",
"Fan-out on read builds the feed when it's requested: look at the posts of everyone the user follows and take the newest; the cost is one timeline read per followed author.",
"Filter posts to the followed authors, sort newest first, and take k ids. The read count is the number of followed authors.",
"<code>authors = following.get(user, [])</code>; <code>sorted((p for p in posts if p[1] in authors), reverse=True)</code>; return the first k ids and <code>len(authors)</code>.");
HZ("bhld-feed-3",
"The hybrid pushes posts from normal authors and pulls celebrity posts (authors with more than threshold followers) at read time, then merges both, newest first.",
"Find the celebrities, push only the other authors' posts (reusing <code>push</code>, which also counts the writes), then combine the user's pushed posts with the celebrity posts of authors they follow and sort.",
"<code>celebs = {a for a, f in followers.items() if len(f) &gt; threshold}</code>; <code>push([...non-celebrity posts...], followers)</code>; merge with the pulled posts, <code>sorted(..., reverse=True)[:k]</code>.");
HZ("sd40",
"Fan-out on read merges the followed users' timelines, each already sorted newest first. A k-way merge with a heap yields the overall newest items one at a time without sorting everything.",
"Push the head of each non-empty timeline onto a heap keyed by negative timestamp (so the newest pops first), remembering which user and index it came from. Each pop outputs one post and pushes that user's next post.",
"Heap entries <code>(-ts, user, index)</code>; loop while the heap isn't empty and fewer than n are collected; after popping, push <code>timelines[u][i + 1]</code> if it exists.");
HZ("lh54",
"A feed page is a k-way merge of authors' timelines with filters: muted authors are skipped, a cursor (\"before ts\") skips newer items, and reposts are deduplicated by their original post id.",
"Start each followed, unmuted author's pointer at the first post older than the cursor and push it on a heap (newest first, ties by author name). Pop until the page is full, skipping keys already shown, and push each author's next post. The next cursor is the last shown ts if anything remains.",
"Heap of <code>(-ts, author, index)</code>; <code>key = orig or pid</code> in a seen set; track <code>last</code>; return <code>(out, last if heap else None)</code>.");
// ==== hld.youtube ====
HZ("xd27",
"The ladder never upscales but does include the source height. Segments cover the whole video, so their count is a ceiling. Adaptive bitrate is cautious: when even the budget can't cover any rendition, the safest choice is the smallest one.",
"<code>renditions</code> uses <code>&lt;</code>, dropping the source height (a 1080p upload gets no 1080p). <code>jobs</code> uses floor division, so a trailing partial segment is never transcoded. <code>pick</code> falls back to the highest bitrate, the worst possible choice on a weak connection.",
"Use <code>h &lt;= source_height</code>; <code>n = math.ceil(duration / seg)</code> (import math); fall back to <code>min(...)</code>.");
HZ("bhld-youtube-1",
"A rendition ladder lists the qualities to produce; you never upscale beyond the source, but always produce at least the lowest rung.",
"Filter the rungs by the source height and fall back to the lowest rung when none qualifies.",
"<code>[r for r in RUNGS if r &lt;= source_height] or [240]</code>.");
HZ("lh16",
"Videos are cut into fixed-length segments for transcoding and streaming; the last segment is whatever is left.",
"Walk start times from 0 in steps of seg while below the duration; each segment ends at the smaller of start + seg and the duration.",
"Loop with <code>while start &lt; duration</code>; append <code>(start, round(min(duration, start + seg), 3))</code>; <code>start += seg</code>.");
HZ("zh19",
"A transcoding ladder never upscales: produce only the rungs at or below the source height (but at least the lowest). Storage adds up the bitrates of all renditions over the video's length.",
"Filter the ladder by height, falling back to [360]. For storage, sum the Mbit/s of the chosen renditions, multiply by the duration in seconds, then convert megabits to gigabytes (÷ 8 ÷ 1000).",
"<code>[h for h, _ in LADDER if h &lt;= source_height] or [360]</code>; <code>rate = dict(LADDER)</code>; <code>round(mbit / 8 / 1000, 2)</code>.");
HZ("sd42",
"Adaptive bitrate picks each segment's quality from a budget: a share of measured throughput (smaller when the buffer is low). Simulating playback means tracking the buffer: downloads drain it, finished segments add to it, and running dry is a stall.",
"<code>pick</code> computes the budget and returns the highest bitrate within it (or the lowest). <code>simulate</code> starts with an empty buffer; for each throughput it picks, computes the download time, adds any shortfall to the stall total, then adds a segment's worth of buffer.",
"Download time <code>b * segment_s / t</code>; if it exceeds the buffer, <code>stall += dl - buf</code> and the buffer drops to 0, else subtract; then <code>buf += segment_s</code>; round the stall to 1.");
HZ("bhld-youtube-2",
"Splitting a video into segments turns transcoding into many independent jobs, one per segment and rendition, which can run in parallel.",
"The segment count is the ceiling of duration / seg. Generate jobs segment by segment, and within each segment, rendition by rendition from the ladder (highest first).",
"<code>[(video, i, r) for i in range(math.ceil(duration / seg)) for r in ladder(height)]</code>.");
HZ("bhld-youtube-3",
"An HLS master playlist lists each rendition with its bandwidth (bits per second) and resolution, followed by the URI of that rendition's own playlist.",
"Start with <code>#EXTM3U</code>; for each height compute the 16:9 width, write the stream-info line with <code>kbps × 1000</code>, then the playlist path.",
"<code>w = h * 16 // 9</code>; build <code>\"#EXT-X-STREAM-INF:BANDWIDTH=\" + ... + \",RESOLUTION=\" + ...</code> and <code>str(h) + \"p/index.m3u8\"</code>.");
HZ("lh55",
"Player simulation: the first segment is fetched at the lowest bitrate (startup delay); afterwards a low buffer forces the lowest bitrate, otherwise pick the highest within safety × the last measured throughput. Downloads drain the buffer; a shortfall is rebuffering; each finished segment adds seg seconds.",
"Loop over the bandwidth samples with the index. Choose the rate, compute <code>dt = rate * seg / bw</code>; for i = 0 record startup, otherwise drain the buffer or add the shortfall to rebuffering. Then add seg to the buffer and remember bw as the last throughput.",
"State: choices, buffer, rebuffer, startup, last. Return <code>(choices, round(rebuffer, 2), round(startup, 2))</code>.");
// ==== hld.uber ====
HZ("xd28",
"A grid index buckets drivers by cell so a search looks at 9 cells instead of every driver. Cells must round down (floor) so negative coordinates land correctly. Matching must be atomic: check the driver is available and claim them in one step, and a finished trip frees the driver.",
"<code>cell</code> uses <code>math.floor</code> for both coordinates. <code>nearby</code> loops dy over the same three offsets as dx. <code>reserve</code> refuses when the status is anything other than \"available\". <code>finish</code> sets the status back to \"available\".",
"Fill <code>floor</code>, <code>(-1, 0, 1)</code>, <code>!=</code> and <code>\"available\"</code>.");
HZ("bhld-uber-1",
"A grid index buckets a position into a cell by dividing each coordinate by the cell size and rounding down; floor (not int) keeps negative coordinates in the right cell.",
"Divide latitude and longitude by the size and floor each.",
"<code>return math.floor(lat / size), math.floor(lon / size)</code>.");
HZ("zh20",
"Surge pricing compares demand and supply per zone: the ratio of requests to drivers (at least 1 driver to avoid dividing by zero) drives a capped multiplier.",
"For each zone with requests, compute the ratio; up to 1 means no surge, otherwise grow by 0.5 per unit of excess ratio, capped at 3.0, rounded to 1 decimal.",
"<code>ratio = r / max(drivers.get(z, 0), 1)</code>; <code>1.0 if ratio &lt;= 1 else round(min(3.0, 1 + 0.5 * (ratio - 1)), 1)</code>.");
HZ("sd43",
"Dispatch keeps a set of available drivers with positions. A ride takes the nearest available driver (straight-line distance, ties by id) and makes them busy; a finished trip makes the driver available at the new position.",
"Process events in order: \"driver\" and \"done\" put the driver into the available dict; \"ride\" picks the minimum by (distance, id), removes it and records the match, or records None when nobody is available.",
"<code>min(available, key=lambda k: (math.hypot(ax - x, ay - y), k))</code>; <code>del available[d]</code>; append <code>(rider, d)</code>.");
HZ("bhld-uber-2",
"A live grid index maps cells to drivers and drivers to their cell, so an update can remove the driver from the old cell; a nearby search unions the point's cell and its 8 neighbours.",
"<code>update</code> first removes the driver (if known), then adds them to the new cell and records it. <code>remove</code> pops the driver's cell and discards them from it. <code>nearby</code> loops dx and dy over -1, 0, 1.",
"<code>self.cells</code> cell → set, <code>self.where</code> driver → cell; <code>found |= self.cells.get((cx + dx, cy + dy), set())</code>; return sorted.");
HZ("bhld-uber-3",
"Grid cells give candidates; the final ranking uses actual distance. To rank, the grid must also remember each driver's exact position.",
"Override <code>update</code> so it also stores the position in <code>self.pos</code>. <code>closest</code> takes the nearby drivers and sorts them by squared distance, then name, keeping k.",
"In <code>__init__</code> call the parent's and set <code>self.pos = {}</code>; in <code>update</code> call <code>super().update(driver, lat, lon)</code> and record the position; sort with <code>key=lambda n: (d2(n), n)</code>.");
HZ("lh56",
"Greedy matching gives each rider in turn the nearest free driver, which can leave later riders far from anyone. Trying every assignment (for small inputs) finds the minimum total distance.",
"Greedy: keep a set of free driver indices, pick the minimum by (distance, index) per rider. Best: loop over <code>permutations(range(len(drivers)), len(riders))</code>, compute each total, keep the first strictly smaller one.",
"Manhattan helper <code>_d</code>; both return <code>(total, {rider_index: driver_index})</code>; for <code>best</code> build the dict with <code>dict(enumerate(perm))</code>.");
// ==== hld.notification ====
HZ("xd29",
"Notification pipelines dedupe by key, respect preferences and quiet hours (a window that can cross midnight), drain urgent queues before bulk ones, and park messages whose retries are exhausted in a dead-letter queue instead of losing them.",
"The overnight branch uses <code>and</code>: no hour is both ≥ 22 and &lt; 7, so quiet hours never apply. <code>next</code> checks \"normal\" first, so login codes wait behind marketing. <code>deliver</code> reports \"dlq\" but never puts the message there, so failed messages vanish.",
"Use <code>hour &gt;= start or hour &lt; end</code>; loop <code>(\"critical\", \"normal\")</code>; add <code>self.dlq.append(msg)</code> before returning \"dlq\".");
HZ("bhld-notification-1",
"Templates hold named placeholders like <code>{name}</code>; <code>str.format_map</code> fills them from a dict and raises KeyError for a missing one.",
"Call <code>format_map</code> with the data dict; the error behaviour comes for free.",
"<code>return template.format_map(data)</code>.");
HZ("lh17",
"A quiet window is start (inclusive) to end (exclusive); if start &gt; end it crosses midnight, and if they're equal there is no quiet time.",
"Handle the three cases: equal → False; start &lt; end → a simple range check; otherwise the hour is quiet if it's after the start or before the end.",
"<code>start &lt;= hour &lt; end</code> for the normal case; <code>hour &gt;= start or hour &lt; end</code> across midnight.");
HZ("bhld-notification-2",
"Channel preferences are looked up per notification kind with fallbacks (the user's default list, then email), and some kinds, like security notices, override user choices.",
"Fetch the user's dict, take the list for the kind or their default or <code>[\"email\"]</code> (copy it), and append email for security notices if it's missing.",
"<code>chosen = list(p.get(kind, p.get(\"default\", [\"email\"])))</code>; add <code>\"email\"</code> when <code>kind == \"security\"</code>.");
HZ("bhld-notification-3",
"Deduplication by time window: a (user, kind) notification is dropped if the same pair was sent less than window seconds earlier.",
"Remember the last kept time per (user, kind). For each event, skip it if it's too close to the last kept one; otherwise keep it and update the time.",
"<code>if key in last and t - last[key] &lt; window: continue</code>; then <code>last[key] = t</code> and append.");
HZ("zh21",
"A digest batches a user's notifications: the first event opens a window, events inside it join, and the digest is sent when the window ends.",
"Keep an open window per user (start, count, first text). An event inside the window increments the count; otherwise close the old window (emit it) and open a new one. At the end emit every open window, then sort by send time and user.",
"<code>open_[user] = [t, 1, text]</code>; join if <code>t &lt; w[0] + window</code>; emit <code>(w[0] + window, user, w[1], w[2])</code>; <code>sorted(out, key=lambda x: (x[0], x[1]))</code>.");
HZ("sd44",
"Retries with exponential backoff wait base × 2^(attempt − 1) seconds (capped) after each failure; after the last allowed attempt fails, the message goes to the dead-letter queue.",
"For each message, simulate attempts from 1 to max_attempts with a clock starting at 0. A success records (\"sent\", t). A failure on the last attempt records (\"dlq\", t); otherwise advance the clock by the capped backoff.",
"<code>ok = attempt &lt;= len(results) and results[attempt - 1] == \"ok\"</code>; <code>t += min(cap, base * 2 ** (attempt - 1))</code>.");
HZ("lh57",
"Provider failover: each second, waiting messages go to providers in priority order up to each one's capacity, skipping providers that are down; leftovers wait. Delay is send time minus arrival time.",
"Simulate time from the first arrival: add arrivals up to now to the waiting list; if nothing waits, jump to the next arrival. Otherwise give each available provider up to its capacity, record delays and counts, then move to the next second.",
"Keep <code>waiting</code> oldest first; <code>k = min(cap, len(waiting))</code>; <code>delays += [t - s for s in waiting[:k]]</code>; return <code>(counts, max(delays, default=0))</code>.");
