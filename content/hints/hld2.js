// ==== hld.cap ====
HZ("xd12",
"A quorum system tunes CAP: writes wait for W replicas and reads for R out of N. If W + R &gt; N, any read set overlaps any write set, so reads see the latest acknowledged write. If too few replicas are reachable, a consistent system refuses instead of answering wrongly.",
"<code>strong</code> compares <code>self.w + self.r</code> with <code>self.n</code>. A write needs at least <code>self.w</code> live replicas and updates <code>up[:self.w]</code>. A read asks <code>up[-self.r:]</code>, takes the <code>max</code> of their <code>(version, value)</code> tuples and writes that back to all of them.",
"Blanks in order: <code>self.w + self.r &gt; self.n</code>; <code>self.w</code>; <code>:self.w</code>; <code>-self.r:</code>; <code>max</code>.");
HZ("lh7",
"In a CP system only a group holding a strict majority of all nodes may accept writes; two groups can never both have one, which prevents two conflicting histories.",
"For each group, compare its size with <code>total // 2</code>: strictly more than half of the total is a majority.",
"Return <code>[len(g) &gt; total // 2 for g in groups]</code>.");
HZ("bhld-cap-1",
"Quorums: with N replicas, a write waits for W acknowledgements and a read asks R replicas. If W + R &gt; N, every read set shares at least one replica with every write set (pigeonhole), so reads see the latest write.",
"The overlap condition is a single comparison between W + R and N.",
"Return <code>w + r &gt; n</code>.");
HZ("bhld-cap-2",
"A write that needs W acknowledgements still succeeds while N − W replicas are down; a read that needs R replies survives N − R failures. That is the availability side of the quorum trade-off.",
"Compute both differences.",
"Return <code>(n - w, n - r)</code>.");
HZ("bhld-cap-3",
"A quorum read takes the first R replies and returns the value with the highest version. Read repair then sends that newest value to the replicas that answered with an older version, so the copies converge.",
"Take <code>replies[:r]</code>, find the reply with the largest version, and collect the replicas among those first r whose version is lower.",
"<code>first = replies[:r]</code>; <code>top = max(first, key=lambda x: x[1])</code>; return <code>(top[2], sorted(rep for rep, v, _ in first if v &lt; top[1]))</code>.");
HZ("zh11",
"With N replicas, waiting for R replies means the read finishes when the R-th fastest replica answers. R + W &gt; N guarantees a read overlaps the latest write (strong); W &gt; N/2 guarantees two writes can't both succeed on disjoint replicas.",
"<code>read_latency</code> sorts the latencies and takes the (r − 1)-th. <code>options</code> tries every r and w from 1 to n, keeps those with <code>w &gt; n // 2</code>, and records (r, w, read latency, r + w &gt; n). Sort by read latency, then r, then w.",
"<code>read_latency</code>: <code>sorted(latencies)[r - 1]</code>. <code>options</code>: a comprehension over r and w with the filter, then <code>sorted(..., key=lambda o: (o[2], o[0], o[1]))</code>.");
HZ("zh10",
"During a partition a system chooses: CP keeps one consistent side (the majority, L here) and makes the other side answer errors; AP lets both sides keep accepting their own writes and reconciles on heal (here: the latest write by time wins).",
"Keep each replica's value and the time it was written, and a flag for \"partitioned\". Without a partition, writes update both sides. With one: in CP mode any op on R yields \"error\" for reads (and is ignored for writes); in AP mode a write updates only its own side. On heal, copy the newer side's value and time to both.",
"Loop over ops handling partition, heal, the CP-minority case, writes (both sides or one) and reads (append the side's value). Return the list of read results.");
HZ("lh41",
"A version vector maps node → counter. a descends from b if every counter in b is ≤ the same counter in a (missing counts as 0). If neither descends from the other, the versions are concurrent siblings that must both be kept.",
"<code>descends</code>: check all of b's counters against a's. In <code>merge</code>, drop a version if some other version descends from it and is not identical (compare vectors with zero entries removed), and keep only the first of several identical vectors. The remaining values are the siblings.",
"Write a helper that removes zero counters; for each version compute <code>dominated</code> and <code>duplicate</code> as described; keep the values of the rest; return them sorted.");
// ==== hld.queues ====
HZ("xd13",
"At-least-once delivery means duplicates: an idempotent consumer remembers processed ids and skips repeats. Retries use exponential backoff (doubling waits, capped). A poison message must leave the queue after a fixed number of failures.",
"<code>backoff</code> multiplies by 2 × attempt (linear) instead of raising 2 to the attempt. The DLQ test uses <code>&gt;</code>, which allows one failure too many. And nothing ever skips a message whose id is already in <code>seen</code>.",
"Use <code>base * 2 ** attempt</code>; change the test to <code>tries &gt;= max_tries</code>; right after popping, <code>if mid in seen: continue</code>.");
HZ("sd15",
"At-least-once delivery can repeat a message; an idempotent consumer makes repeats harmless by remembering which message ids it has already applied.",
"Keep a set of processed ids. For each message, skip it if its id is in the set; otherwise add it and apply the amount to the account's balance.",
"<code>seen</code> set and <code>bal</code> dict; loop, <code>continue</code> on duplicates, <code>bal[acct] = bal.get(acct, 0) + amount</code>; return <code>bal</code>.");
HZ("sd16",
"A queue absorbs bursts: each second the backlog grows by the arrivals and shrinks by what the consumers can process (workers × rate), never below zero. After arrivals stop, the remaining backlog drains at full capacity.",
"Simulate second by second with <code>q = max(0, q + a - cap)</code>, tracking the largest q. Then count how many extra seconds of draining it takes to reach 0.",
"<code>cap = workers * rate</code>; loop arrivals updating q and the peak; then a while loop reducing q by cap and counting seconds. Return <code>(peak, extra)</code>.");
HZ("bhld-queues-1",
"A FIFO queue hands out messages in the order they were sent. <code>collections.deque</code> gives O(1) <code>append</code> and <code>popleft</code>.",
"Keep a counter for ids and a deque of (id, msg). <code>send</code> builds the next id and appends; <code>receive</code> pops from the left (None if empty); <code>__len__</code> is the deque's length.",
"Implement the three methods with <code>self.n += 1</code>, <code>\"m\" + str(self.n)</code>, <code>append</code>, <code>popleft</code> and <code>len</code>.");
HZ("bhld-queues-2",
"With acknowledgements, receiving a message only hides it for a visibility timeout; it is deleted only on ack. If the consumer dies, the message becomes visible again: at-least-once delivery.",
"Store each item as [id, msg, visible_from]. <code>receive(now)</code> scans in order for the first item visible at now, sets its visible_from to now + timeout and returns it. <code>ack</code> removes the item. Length counts every unacked item, hidden or not.",
"Subclass, keep a list instead of a deque, override <code>send</code> to store <code>[mid, msg, 0]</code>; implement <code>receive</code> and <code>ack</code> as described; the inherited <code>__len__</code> still works.");
HZ("bhld-queues-3",
"Exponential backoff doubles the wait after each failed attempt (base × 2<sup>attempt</sup>) and caps it, so retries don't hammer a struggling service.",
"<code>backoff</code> is a min of the cap and the doubled wait. <code>schedule</code> lists the waits for attempts 0 to fail_count − 1 and sums them.",
"<code>backoff</code>: <code>min(cap, base * 2 ** attempt)</code>. <code>schedule</code>: a list comprehension over <code>range(fail_count)</code> and <code>sum</code>; return both.");
HZ("lh42",
"Queues like SQS hide a received message for a visibility timeout; if it isn't deleted (a crash), it reappears. After a maximum number of receives it moves to a dead-letter queue. Each message's outcomes list says what happens on its 1st, 2nd, … receive.",
"Keep, per message, its id, the time it becomes visible and its receive count. Each step take the first visible message in queue order, count a receive, look up the outcome (missing = crash), log it, then delete it (ok), move it to the DLQ (crash at the limit), or hide it until t + timeout. If nothing is visible, jump t to the earliest reappearance.",
"<code>queue = [[mid, 0, 0] ...]</code>; loop while the queue isn't empty; find ready messages; handle the empty case; apply the outcome; advance t by 1 per receive. Return <code>(log, dlq)</code>.");
// ==== hld.api ====
HZ("xd15",
"Status codes are part of the contract: 201 for a created resource, 4xx for client mistakes. An idempotency key identifies one logical request, so a retry replays the stored response, but reusing the key for a different request is an error. A cursor means \"after this id\".",
"<code>create</code> answers 200 instead of 201. When the key is known it replays the response without checking the body, so a different body never gets 422. <code>list</code> uses <code>&gt;=</code>, so each page repeats the previous page's last item (and with the cursor loop it never ends).",
"Return <code>(201, order)</code>; on a known key compare the stored body and return the stored response or <code>(422, {...})</code>; filter with <code>o[\"id\"] &gt; after</code>.");
HZ("bhld-api-1",
"Offset pagination: page p of size s starts at index (p − 1) × s. The number of pages is the item count divided by the size, rounded up.",
"Slice from the start index for size items, and compute <code>math.ceil(len(items) / size)</code>.",
"Return <code>(items[start:start + size], math.ceil(len(items) / size))</code> with <code>start = (page - 1) * size</code>.");
HZ("lh8",
"Routing compares paths segment by segment. A <code>{name}</code> segment matches any value and captures it as a parameter; other segments must match exactly. Strip slashes first so a trailing slash doesn't matter.",
"Split the request path once. For each route with the same method and the same number of segments, walk the pairs of segments, capturing parameters and stopping at the first mismatch. The first route that matches completely wins.",
"Use <code>path.strip(\"/\").split(\"/\")</code>; loop routes; a <code>for ... else</code> (or a flag) returns <code>(handler, params)</code> on a full match; return <code>(None, {})</code> at the end.");
HZ("sd19",
"Cursor pagination returns items after the last one the client saw, instead of skipping N rows. It's stable when rows are inserted and maps to an indexed <code>WHERE id &gt; cursor</code> query.",
"Filter the items with id &gt; cursor (all of them when the cursor is None), take the first <code>limit</code>, and return a next cursor (the page's last id) only if more items remain beyond the page.",
"<code>rest = [x for x in items if cursor is None or x[\"id\"] &gt; cursor]</code>; <code>chunk = rest[:limit]</code>; <code>nxt = chunk[-1][\"id\"] if len(rest) &gt; limit else None</code>.");
HZ("bhld-api-2",
"Cursor pagination returns items after the last id the client has, so inserted rows don't shift pages; the response carries the next cursor, or None at the end.",
"Keep items with id &gt; after (all when after is None), take the first size, and set the next cursor to the last returned id only if more items remain.",
"<code>rest</code> by filter; <code>page = rest[:size]</code>; return <code>(page, page[-1][\"id\"] if page and len(rest) &gt; size else None)</code>.");
HZ("sd20",
"An idempotency key lets the server recognise a retried POST: the first request does the work and stores the response under the key; a retry with the same key gets the stored response; reusing a key for a different request is an error (422).",
"Keep a dict key → (body, response). On a known key, compare bodies and return the stored response or the error. Otherwise create the payment with the next id, store it, and return it.",
"<code>self.count</code> and <code>self.seen</code>; in <code>post</code> check the key first, then increment, build <code>{\"id\": f\"pay_{self.count}\", \"amount\": ...}</code>, store and return.");
HZ("bhld-api-3",
"An opaque cursor hides the paging details from clients: encode the position as JSON, then URL-safe base64. Base64 padding (<code>=</code>) can be stripped and re-added: the length must be a multiple of 4.",
"<code>encode</code>: JSON-dump {\"after\": after}, base64url-encode, decode to str, strip <code>=</code>. <code>decode</code>: add back <code>-len % 4</code> padding characters, base64url-decode, parse JSON; anything that fails, or isn't a dict with \"after\", raises ValueError.",
"Use <code>base64.urlsafe_b64encode</code>/<code>urlsafe_b64decode</code> and <code>json</code>; wrap decoding in <code>try/except Exception</code> and raise <code>ValueError</code>; check the shape and return <code>data[\"after\"]</code>.");
HZ("lh44",
"ETags version a resource. A GET with <code>If-None-Match</code> equal to the current ETag needs no body (304). A PUT must say which version it is replacing with <code>If-Match</code>: missing → 428; stale → 412; this stops lost updates between concurrent editors.",
"Build the current ETag from the version (with the quotes). For GET compare If-None-Match. For PUT check presence, then compare with the ETag or <code>*</code>, then store the body, bump the version and return the new ETag. Anything else is 405.",
"Compute <code>etag = '\"v' + str(version) + '\"'</code>; branch on the method; return <code>(status, body, etag)</code> tuples as listed.");
// ==== hld.blob ====
HZ("xd17",
"A pre-signed URL is safe only if the signature covers everything that limits it: method, object key and expiry. Expiry is a hard boundary, and multipart byte ranges must stay inside the file.",
"<code>sign</code> leaves the method out of the signed string, so a GET URL also works for PUT. <code>check</code> uses <code>&gt;</code>, so the URL still works at the exact expiry second. <code>parts</code> lets the last range run past the end of the file.",
"Sign <code>method + \"\\n\" + key + \"\\n\" + str(expires)</code>; reject when <code>now &gt;= expires</code>; end each part at <code>min(start + part_size, size)</code>.");
HZ("lh9",
"A multipart plan is a list of byte ranges with end exclusive; consecutive ranges touch, and the last one ends at the file size.",
"Walk start positions <code>0, part_size, 2·part_size, …</code> below size, number them from 1, and cap each end at size. Treat size 0 as a special case with one empty part.",
"Return <code>[(1, 0, 0)]</code> when size is 0; otherwise <code>[(i, s, min(size, s + part_size)) for i, s in enumerate(range(0, size, part_size), 1)]</code>.");
HZ("bhld-blob-1",
"A pre-signed URL carries an HMAC signature computed with a secret only your server knows, over the details it authorises: method, path and expiry.",
"Build the exact message string with newlines between the fields, then compute HMAC-SHA256 with the secret as key and keep the first 16 hex digits.",
"<code>hmac.new(secret.encode(), msg.encode(), hashlib.sha256).hexdigest()[:16]</code> where <code>msg = method + \"\\n\" + path + \"\\n\" + str(expires)</code>.");
HZ("sd22",
"Multipart uploads cut a file into fixed-size parts numbered from 1; the last part may be shorter. Resuming means uploading only the parts not yet confirmed.",
"The number of parts is the ceiling of file_size / part_size. Part i covers bytes <code>(i − 1) × part_size</code> up to <code>i × part_size</code>, capped at the file size. Skip part numbers in <code>uploaded</code>.",
"Compute <code>n = -(-file_size // part_size)</code>; loop i from 1 to n; if i isn't uploaded, append <code>(i, start, min(i * part_size, file_size))</code>.");
HZ("zh13",
"Content addressing: name each blob by a hash of its bytes (SHA-256), so identical content gets the same key and is stored once. A reference count tracks how many uploads still point at it.",
"<code>put</code> hashes the data and either bumps the count of an existing blob or stores it with count 1. <code>delete</code> decrements and removes at zero. Stored bytes count each blob once; logical bytes multiply by the count.",
"Keep <code>digest → [data, count]</code>; use <code>hashlib.sha256(data).hexdigest()</code>; <code>stats</code> sums <code>len(b)</code> and <code>len(b) * n</code>.");
HZ("bhld-blob-2",
"Verifying a signed URL means checking expiry first, then recomputing the signature and comparing in constant time (<code>hmac.compare_digest</code>) so timing doesn't leak how many characters matched.",
"If now has reached expires, it's expired. Otherwise recompute <code>sign(...)</code> from the request's fields and compare it with the given signature.",
"Return \"expired\" when <code>now &gt;= expires</code>, \"bad signature\" when <code>compare_digest</code> fails, else \"ok\".");
HZ("bhld-blob-3",
"Before signing an upload, validate what the client asks for: allowed content types, a sensible size limit, and a safe file name (no path tricks like \"/\" or \"..\"). Object keys are built by the server, never taken raw from the client.",
"Check in the stated order and return the first problem: type, then size (0 or above max), then name length and forbidden sequences. The key combines the user, a counter and the lower-cased name.",
"Three <code>if</code> checks returning \"type\", \"size\", \"name\", then \"ok\"; <code>object_key</code> returns <code>\"uploads/\" + user + \"/\" + str(n) + \"-\" + filename.lower()</code>.");
HZ("lh46",
"Lifecycle rules move objects to cheaper storage classes (or delete them) as they age. When several rules match, the one with the largest age threshold applies. Colder classes cost less to store but more to read.",
"For each object, find matching rules (prefix and age) and keep the one with the largest <code>days</code>; add its size times the class price unless it's deleted. For <code>cheapest</code>, compare storage plus retrieval cost across classes.",
"Price and read tables as dicts; track <code>best = (days, action)</code> per object; default class \"standard\"; round the total to 2. <code>cheapest</code>: <code>min(PRICE, key=lambda c: size_gb * PRICE[c] + gb_read * READ[c])</code>.");
// ==== hld.ratelimit ====
HZ("xd21",
"A token bucket allows bursts up to its capacity and an average of <code>rate</code> requests a second. Refill is computed lazily from the time since the last request, capped at the capacity. Over the limit, answer 429 with Retry-After. Limit by API key where you can, by IP otherwise.",
"<code>key_for</code> falls back to the IP only when there's no key, which is what Python's <code>or</code> does. The refill takes the smaller of the capacity and the refilled amount. The wait is the missing fraction of a token divided by the refill rate, and the status for a limited request is 429.",
"Fill <code>or</code>, <code>min</code>, <code>self.rate</code> and <code>429</code>.");
HZ("lh12",
"With a sliding window log, a new request is allowed when fewer than <code>limit</code> accepted requests fall in the last window. If the window is full, a slot frees up when the oldest relevant request leaves it.",
"Keep only the times inside <code>(now − window, now]</code>. If fewer than limit remain, the answer is 0. Otherwise the request that has to expire is the one <code>limit</code> places from the end of that list; it expires at its time + window.",
"<code>recent = [t for t in times if t &gt; now - window]</code>; return 0 when <code>len(recent) &lt; limit</code>, else <code>recent[len(recent) - limit] + window - now</code>.");
HZ("bhld-ratelimit-1",
"A fixed window counter splits time into windows numbered <code>t // window</code> and allows up to limit requests in each.",
"Keep a count per window number. A request is allowed if its window's count is below the limit; only allowed requests increase the count.",
"<code>w = t // window</code>; <code>ok = counts.get(w, 0) &lt; limit</code>; if ok increment; append ok.");
HZ("sd27",
"The sliding window counter estimates the last window's traffic from two fixed-window counts: all of the current window plus the overlapping share of the previous one, <code>prev × (1 − elapsed/window)</code>.",
"Track the current window number and its count, plus the previous window's count. When t moves into a new window, the old current becomes previous if it was the adjacent window, otherwise previous is 0. Then compute the estimate and allow if it's below the limit.",
"In <code>allow</code>: <code>w = t // window</code>; on a change set <code>prev = cur if w == win + 1 else 0</code>, <code>cur = 0</code>; <code>elapsed = (t % window) / window</code>; if <code>cur + prev * (1 - elapsed) &lt; limit</code> increment cur and return True.");
HZ("bhld-ratelimit-2",
"A sliding window log stores the times of allowed requests and counts the ones in the last window <code>(t − window, t]</code>; it has no edge bursts.",
"Use a deque: before each decision, drop times at or before <code>t − window</code> from the left. Allow if fewer than limit remain, and record the time only when allowed.",
"<code>while log and log[0] &lt;= t - window: log.popleft()</code>; <code>ok = len(log) &lt; limit</code>; append t if ok.");
HZ("bhld-ratelimit-3",
"A token bucket holds up to <code>capacity</code> tokens, refills <code>rate</code> per second and spends one per allowed request, so it allows bursts but caps the average.",
"Start full. For each request, add the tokens earned since the previous request (capped), then allow and spend one if at least one is available.",
"<code>tokens = min(capacity, tokens + (t - last) * rate)</code> when there is a previous time; <code>ok = tokens &gt;= 1</code>; subtract 1 if ok; update last.");
HZ("sd26",
"A fixed window counts requests per clock window <code>[k·window, (k+1)·window)</code>, which lets up to twice the limit through around a boundary. A sliding log keeps the times of allowed requests and counts only those in <code>(t − window, t]</code>.",
"For \"fixed\", key a counter by <code>t // window</code> and allow while it's below the limit. For \"sliding\", keep a deque of allowed times, drop the ones that have left the window, and allow if fewer than the limit remain.",
"Return a list of booleans. Fixed: dict window → count. Sliding: <code>while log and log[0] &lt;= t - window: log.popleft()</code>, then append t only when allowed (rejected requests aren't recorded).");
HZ("lh50",
"Two token buckets in series: a request needs a token from its user's bucket and from the shared global bucket. Buckets refill continuously from the elapsed time, capped at their capacity, and a rejected request takes nothing from either.",
"For each request, first refill the global bucket from its last update and the user's bucket from that user's last update (a new user starts full). Allow only if both have at least one token, then take one from each.",
"Keep <code>g_tokens, g_last</code> and a dict user → (tokens, last). Refill with <code>min(cap, tokens + (t - last) * rate)</code>; decide; always store the user's refilled tokens and time.");
// ==== hld.url ====
HZ("xd24",
"Short codes are base 62 of a unique counter: divmod produces the least significant digit first, so each new digit goes in front. Uniqueness comes from the counter moving on after every link. A 302 redirect is temporary, so browsers come back each time and every click is counted.",
"<code>b62</code> appends digits at the end, so multi-digit codes come out reversed (1000 gives \"8g\"). <code>shorten</code> never increments the counter, so every link gets the same code and overwrites the previous one. <code>redirect</code> answers 301, which browsers may cache permanently.",
"Prepend: <code>s = ALPHABET[r] + s</code>; add <code>self.next_id += 1</code> after making the code; return <code>302, url</code>.");
HZ("lh14",
"Validating a custom alias means checking rules in a fixed order and reporting the first failure: length, allowed characters, reserved words, and existing aliases, the last two case-insensitively.",
"Check the length range, then a full regular-expression match on letters, digits, hyphen and underscore, then compare the lower-cased alias with the reserved list and with the lower-cased taken aliases.",
"<code>re.fullmatch(r\"[A-Za-z0-9_-]+\", alias)</code>; <code>low = alias.lower()</code>; <code>low in {t.lower() for t in taken}</code>; return \"ok\" at the end.");
HZ("bhld-url-1",
"URL normalisation makes equivalent URLs identical before hashing or deduplicating: case-insensitive scheme and host, default ports removed, fragments removed, and a consistent trailing slash.",
"Split the URL with <code>urlsplit</code>, lower-case the scheme and host, keep the port only if it isn't the scheme's default, default the path to \"/\" and strip a trailing slash from longer paths, then rebuild without the fragment.",
"<code>p = urlsplit(url)</code>; <code>p.hostname</code>, <code>p.port</code>; <code>urlunsplit((scheme, host, path, p.query, \"\"))</code>.");
HZ("zh18",
"Click analytics is an aggregation: group clicks by code, then count by day (the date part of the ISO timestamp) and by referrer (empty means \"direct\").",
"One pass with a Counter per code for days and one for referrers. Afterwards build each code's summary; the top referrer is the most common, with ties broken alphabetically.",
"<code>days.setdefault(code, Counter())[ts[:10]] += 1</code>; same for <code>ref or \"direct\"</code>; <code>min(r, key=lambda x: (-r[x], x))</code> picks the top referrer.");
HZ("bhld-url-2",
"Hash-based codes take the first characters of a hash of the normalised URL; different URLs can collide, so you retry with a salted input until the code is free.",
"Compute MD5 of the text as an integer and write it in base 62, cut to length. In <code>assign</code>, normalise each URL, skip duplicates, and while the code is taken by another URL retry with <code>url + \"#\" + str(attempt)</code>.",
"Helper <code>_b62_of(text, length)</code>; table code → url and a set of seen URLs; attempt counter from 1 (with a safety limit).");
HZ("bhld-url-3",
"The redirect endpoint answers 404 for unknown codes, 410 Gone for expired ones, and otherwise 301 (permanent, cacheable) or 302 (temporary, every click counted).",
"Check existence, then expiry (now at or past the stored time), then pick the status from the permanent flag.",
"Return <code>(404, None)</code>, <code>(410, None)</code>, or <code>((301 if permanent else 302), table[code])</code>.");
HZ("sd37",
"A URL shortener maps codes to entries (url, created time, ttl, clicks). Generated codes are base 62 of a counter; custom aliases must be free; the same URL shortened again without an alias returns its existing code; links expire at created + ttl.",
"<code>shorten</code>: with an alias, reject a taken one; without, reuse the URL's code or make a new one from the counter and remember it per URL. <code>resolve</code>: unknown or expired → None; otherwise count the click.",
"Keep <code>codes</code> and <code>by_url</code> dicts and <code>next_id = 1000</code>; expiry check <code>e[\"ttl\"] is not None and now &gt;= e[\"created\"] + e[\"ttl\"]</code>; <code>clicks</code> returns 0 for unknown codes.");
HZ("lh52",
"Codes come from a base-62 counter but must skip codes already in use (aliases can occupy them). Expired links free their code. Only plain links (no alias, no ttl) are deduplicated by URL.",
"Use <code>resolve</code> as the single \"is this code live?\" check, deleting expired entries as it goes. For an alias, raise if it's live. For a generated code, increment the counter until the encoded code isn't live. Store (url, expiry).",
"<code>plain = alias is None and ttl is None</code>; reuse <code>by_url</code> for plain links; loop <code>self.n += 1; code = self._encode(self.n)</code> until free; store <code>(url, now + ttl if ttl else None)</code>.");
// ==== hld.sharding ====
HZ("xd9",
"Hash partitioning spreads keys evenly only if the whole key goes into the hash; a first-letter rule is range-like and clusters. Logical shards make growth cheap: only the shard → node table changes, and it should be replaced, not edited in place.",
"<code>logical_shard</code> must use the MD5 of the key. <code>scatter</code> must append to a list per node, not replace it. <code>add_node</code> must copy the mapping before changing it, or the caller's old mapping changes too.",
"Return <code>int(hashlib.md5(key.encode()).hexdigest()[:8], 16) % LOGICAL</code>; use <code>out.setdefault(node, []).append(k)</code>; start with <code>new = dict(mapping)</code>.");
HZ("bhld-sharding-1",
"Hash sharding: hash the key to a big number and take it modulo the number of shards. MD5 is stable across runs (Python's built-in <code>hash</code> of a string is not).",
"Hex digest of <code>md5(key.encode())</code>, first 8 characters, <code>int(..., 16)</code>, then <code>% n</code>.",
"Return <code>int(hashlib.md5(key.encode()).hexdigest()[:8], 16) % n</code>.");
HZ("sd12",
"Skew measures imbalance: the busiest shard's load divided by the average load. A skew near 1 is even; a high skew means one hot shard limits the whole cluster.",
"Count requests per shard using the given <code>shard_of(key, n)</code>, find the shard with the highest count (lowest index on ties), and divide its count by len(requests) / n.",
"<code>counts = [0] * n</code>, increment per request; <code>top = max(range(n), key=lambda s: counts[s])</code>; return <code>(top, round(counts[top] / (len(requests) / n), 2))</code>.");
HZ("sd11",
"With modulo sharding a key's shard is h(key) mod n. When n becomes n + 1, a key stays only if both remainders agree, which is rare, so most keys move.",
"Count the keys whose <code>h(k) % n</code> differs from <code>h(k) % (n + 1)</code> and divide by the number of keys.",
"<code>moved = sum(1 for k in keys if h(k) % n != h(k) % (n + 1))</code>; return <code>round(moved / len(keys), 2)</code>.");
HZ("bhld-sharding-2",
"Range sharding gives each shard a contiguous key range defined by sorted lower bounds. Finding the shard is a binary search: the last bound that is ≤ the key. <code>bisect.bisect_right</code> returns the insertion point after any equal bound.",
"Lower-case the key, find <code>bisect_right(bounds, key)</code>, and subtract one to get the index of the last bound ≤ key.",
"Return <code>bisect.bisect_right(bounds, key.lower()) - 1</code>.");
HZ("bhld-sharding-3",
"A multi-key read (or any query without the shard key) must go to every shard that holds one of the keys and merge the results: scatter-gather. Its cost grows with the number of shards touched.",
"Group the keys by <code>hash_shard(k, n)</code> into lists, sort each list and return the groups in shard order. The fan-out is the number of groups.",
"<code>out.setdefault(hash_shard(k, n), []).append(k)</code>; return <code>{s: sorted(v) for s, v in sorted(out.items())}</code>; <code>fanout</code> returns <code>len(scatter(keys, n))</code>.");
HZ("lh39",
"Rebalancing logical shards: each node should end with q or q + 1 shards (q = total // nodes, r = total % nodes nodes get the +1). Minimal movement means only removed nodes and over-full nodes give up shards, and freed shards fill under-full nodes.",
"Collect shards from removed nodes into a pool. Give the r extra slots to the nodes currently holding the most (ties by name) to minimise moves. Over-full nodes push their highest-numbered shards into the pool. Then hand the pool out in increasing shard order to the first under-full node in name order, recording each move.",
"Sort nodes; compute q, r; pool from removed nodes; <code>cap</code> per node from an ordering by (−current size, name); pop extras into the pool; sort the pool; assign and log <code>(shard, src, dst)</code>. Return the sorted assignment and the moves.");
// ==== hld.replication ====
HZ("xd10",
"Followers apply the leader's log in order, so a follower's state is \"the first <i>pos</i> entries\". Synchronous replication brings every follower up to date before acknowledging; asynchronous followers lag. Read-your-writes means reading only from a copy that has reached your write's position.",
"In sync mode set each follower's position to the log length. <code>catch_up</code> caps the new position at the log length. <code>value</code> scans the first <code>upto</code> entries. <code>read</code> accepts a follower whose position is at least <code>min_pos</code>. Failover loses the gap between the log length and the new leader's position.",
"Blanks in order: <code>self.sync</code>; <code>len(self.log)</code>; <code>min</code>; <code>:upto</code>; <code>&gt;=</code>; <code>len(self.log) - self.applied[best]</code>.");
HZ("lh5",
"Replication lag can be measured in log entries: leader position minus follower position. Followers too far behind shouldn't serve reads, because their data is too stale.",
"Compute each follower's lag with a dict comprehension, then keep the followers whose lag is at most max_lag, sorted by name.",
"<code>lag = {f: leader_pos - pos for f, pos in followers.items()}</code>; return <code>(lag, sorted(f for f, l in lag.items() if l &lt;= max_lag))</code>.");
HZ("bhld-replication-1",
"Single-leader replication: every write goes to the leader's log and data; followers apply the same log entries later, in order. A follower's state is fully described by how many entries it has applied.",
"<code>write</code> appends to the log, updates the leader's data and returns the new log length. <code>sync(name, n)</code> applies the next entries from the follower's position, capped at the log's end, then advances the position. <code>read_from</code> reads that node's data dict.",
"Keep <code>log</code>, <code>data = {\"leader\": {}, f: {}…}</code> and <code>pos = {f: 0}</code>; in sync slice <code>self.log[pos:end]</code> with <code>end = min(len(log), pos + n)</code>.");
HZ("zh8",
"Read-your-writes by routing: a user who wrote recently reads from the leader, because replicas may not have their write yet. \"Recently\" means within the maximum replication lag.",
"Remember each user's last write time. For each read, route to the leader if that user has written and <code>t - last &lt; lag</code>, otherwise to a replica. Only reads produce output.",
"<code>last = {}</code>; loop events; write → <code>last[user] = t</code>; read → append \"leader\" or \"replica\". Return the list.");
HZ("bhld-replication-2",
"Read-your-writes with log positions: a client remembers where its last write landed, and any copy that has applied at least that much is fresh enough for it.",
"Check followers in order and return the first whose position is ≥ min_pos together with its value for the key; if none qualifies, read from the leader.",
"Loop <code>for f, p in self.pos.items()</code>, return <code>(f, self.data[f].get(key))</code> when <code>p &gt;= min_pos</code>; after the loop return <code>(\"leader\", ...)</code>. Attach as <code>Cluster.read</code>.");
HZ("bhld-replication-3",
"On failover you promote the follower with the most of the log, to lose as little as possible. With asynchronous replication some writes may still be lost: the entries it never applied.",
"Take the follower with the maximum position (<code>max</code> returns the first on ties) and compute the log length minus its position.",
"<code>best = max(self.pos, key=self.pos.get)</code>; return <code>(best, len(self.log) - self.pos[best])</code>. Attach as <code>Cluster.promote</code>.");
HZ("sd13",
"A replica applies each write lag seconds after the leader, so at time t it has the writes made up to t − lag. Read-your-writes sends a read to the leader when its key was written recently (within lag), so the reader can't see an older value.",
"A helper returns a key's latest value among writes made at or before a given time. Replica reads use t − lag; the read-your-writes version uses t when any write to that key happened less than lag seconds ago, else t − lag.",
"Collect writes as (key, value, time); <code>_latest(writes, key, cutoff)</code> scans them; in each function append <code>_latest(...)</code> with the right cutoff for every read.");
HZ("lh40",
"Safe failover needs a majority of the whole cluster (followers plus the dead leader) to agree, which prevents split brain. The new leader should be the reachable follower with the most of the log; anything beyond its position is lost, and nodes ahead of it must truncate.",
"Count reachable followers; if fewer than <code>total // 2 + 1</code>, return the no-majority result. Pick the reachable follower with the highest index (ties by name). Lost = leader_end − its index; acknowledged lost = max(0, commit − index); truncate every follower (reachable or not) whose index is above it.",
"<code>up = {f: i for f, (i, ok) in followers.items() if ok}</code>; check the majority; <code>new = min(up, key=lambda f: (-up[f], f))</code>; build the sorted truncate list of <code>(f, i - idx)</code>; return the four values.");
