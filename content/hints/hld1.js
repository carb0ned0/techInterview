// ==== hld.intro ====
HZ("xd1",
"The log is a timeline: each entry starts a stage that runs until the next entry (or the end of the interview). A dict with <code>get(key, 0)</code> accumulates totals per key.",
"The stop time of entry i is the start time of entry i + 1, except for the last entry, which stops at <code>end</code>. <code>review</code> checks the first stage's name, then compares each stage's total with zero and with twice its budget.",
"Blanks in order: <code>log[i + 1][0]</code> and <code>end</code>; <code>spent.get(stage, 0)</code>; the string <code>\"requirements\"</code>; <code>2 * BUDGET[stage]</code>.");
HZ("bhld-intro-1",
"Calls made one after another add their latencies. A generator expression inside <code>sum</code> adds one field of each tuple.",
"Each item is a <code>(name, ms)</code> pair; only the ms matters. An empty list should give 0, which <code>sum</code> already does.",
"Return <code>sum(ms for _, ms in calls)</code>.");
HZ("zh1",
"Latencies are given in microseconds; 1 ms = 1,000 µs. A request's total time is the sum over its steps of (latency of that kind × count). <code>max</code> with a <code>key</code> finds the item with the largest value.",
"Look up each step's per-operation cost in a dict, multiply by its count, add everything up and convert to milliseconds. For the slowest kind, compare steps by that same product (cost × count), not by cost alone.",
"Keep a dict kind → microseconds. <code>request_ms</code>: sum <code>US[kind] * n</code> over the steps, divide by 1000, round to 2. <code>slowest</code>: return the kind of the step with the largest <code>US[kind] * n</code>.");
HZ("bhld-intro-2",
"Inside a stage the calls run in parallel, so the stage lasts as long as its slowest call. Stages run one after another, so their times add. <code>max</code> takes <code>default=</code> for an empty sequence.",
"For each stage take the maximum ms over its calls (0 if the stage is empty), then add those maxima across stages.",
"<code>staged_ms</code>: <code>sum(max((ms for _, ms in stage), default=0) for stage in stages)</code>.");
HZ("bhld-intro-3",
"The critical path is the chain of calls that sets the total time: in each parallel stage, the slowest call. <code>max(items, key=...)</code> returns the first item with the largest key, which gives the tie rule.",
"<code>critical</code>: for every non-empty stage, the name of the call with the largest ms. <code>budget_left</code>: the budget minus the staged total you already compute, which can go negative.",
"Keep the earlier functions. <code>critical</code>: <code>[max(stage, key=lambda c: c[1])[0] for stage in stages if stage]</code>. <code>budget_left</code>: <code>budget - staged_ms(stages)</code>.");
HZ("zh2",
"A plan is a tree, so recursion fits. Calls made one after another add up; calls made at the same time finish when the slowest one does. Probability that at least one of n independent events happens = 1 − (probability none happen).",
"For a <code>\"call\"</code> node return its time. For <code>\"seq\"</code> and <code>\"par\"</code>, first compute each child's latency recursively, then sum them (seq) or take the max (par, 0 when empty). For the fan-out: each call is fast with probability 1 − p, all n are fast with (1 − p)ⁿ.",
"<code>latency</code>: unpack <code>kind, body</code>; if call return body; otherwise build the list of child latencies and return <code>sum</code> or <code>max(..., default=0)</code>. <code>fanout_p99</code>: return <code>round(1 - (1 - p) ** n, 3)</code>.");
HZ("lh31",
"A tier with q requests/s per instance, n instances, and c calls per incoming request can carry q·n / c incoming requests per second. The system's throughput is the smallest of these: that tier is the bottleneck. To serve a target you need ceil(target · c / q) instances.",
"Compute every tier's capacity in terms of incoming requests; the minimum gives both the max QPS and the bottleneck (take the first on a tie). Then, for each tier, compare the instances needed for the target with what it has; only tiers that need more appear in the dict.",
"Build <code>caps = {name: q * n / calls}</code>; <code>bottleneck = min(caps, key=caps.get)</code>. Loop over the tiers: <code>need = math.ceil(target * calls / q)</code>; if <code>need &gt; n</code> record <code>need - n</code>. Return <code>(int(caps[bottleneck]), bottleneck, extra)</code>.");
// ==== hld.scaling ====
HZ("xd3",
"A stateless server keeps nothing between requests: sessions live in a store every server shares. Capacity planning rounds up and keeps a minimum for redundancy.",
"<code>whoami</code> reads the shared store, so <code>login</code> must write there too, not into a dict that only this server has. Rounding down leaves the servers above the target; and the function must return at least 2.",
"Write the session to <code>self.store</code> (and drop the per-server dict); use <code>math.ceil</code>; wrap the result in <code>max(2, ...)</code>.");
HZ("bhld-scaling-1",
"Hashing a stable key (the user name) always gives the same number, so the same user goes to the same server. MD5 from <code>hashlib</code> gives a hex digest; <code>int(hex, 16)</code> turns hex into an int.",
"Take the first 8 hex characters of <code>md5(user.encode()).hexdigest()</code>, convert them to an int h, then index the server list with <code>h % len(servers)</code>.",
"Return <code>servers[int(hashlib.md5(user.encode()).hexdigest()[:8], 16) % len(servers)]</code>.");
HZ("sd3",
"Round robin sends request i to server i mod n. With local sessions, each server has its own set of logged-in users; with a shared store there is one set for everyone.",
"Simulate both at once: on a login, add the user to the receiving server's set and to the shared set. On a view, count a local failure if the user isn't in that server's set, and a shared failure if they aren't in the shared set.",
"Keep a list of n sets plus one shared set; loop with <code>enumerate</code>; server = i % n; update sets on login, add the two booleans to the counters on view; return both counts.");
HZ("zh3",
"The desired count targets 70% use: ceil(load / (per_server × 0.7)), clamped to [lo, hi]. Autoscalers scale up fast and down slowly: a cooldown blocks scale-down until enough time has passed since the last change.",
"Keep the current count and the minute of the last change. Each minute compute the desired count; if it is larger, change at once; if smaller, change only when <code>minute - last &gt;= cooldown</code>. Record the count every minute.",
"Start with <code>n = start</code> and <code>last</code> far in the past; for each minute compute <code>want</code>, apply the up/down rule (updating <code>last</code> when you change), append <code>n</code>; return the list.");
HZ("bhld-scaling-2",
"With hash-mod-N routing, the server depends on N: changing the list changes where most keys land. Anyone whose server changes loses an in-memory session.",
"Compare each user's server under the old list with their server under the new list, using the <code>sticky</code> function you wrote, and keep the users where they differ.",
"Return <code>sorted(u for u in users if sticky(u, old) != sticky(u, new))</code>.");
HZ("bhld-scaling-3",
"A shared session store maps token → (user, last used). A sliding expiry means a session lives for ttl seconds after its last successful use, and each use pushes the expiry forward.",
"login creates the next token (\"t1\", \"t2\", …) and stores the user with the current time. whoami looks the token up: missing, or <code>now - last &gt;= ttl</code>, means None (and you can delete it); otherwise update last-used to now and return the user.",
"Keep a counter and a dict. <code>login</code>: increment, build the token, store <code>[user, now]</code>. <code>whoami</code>: fetch, check expiry, refresh <code>entry[1] = now</code>, return the user.");
HZ("lh33",
"New instances aren't useful immediately: they become ready after a warm-up. Each minute, requests beyond ready × cap are dropped. Instances launched but not ready are pending; count them so you don't launch the same capacity twice.",
"At the start of minute t, move pending instances whose ready time ≤ t into ready. Serve and count drops. Then compute desired: launch (desired − ready − pending) more if that is positive, ready at t + warmup; scale down to desired only if nothing is pending.",
"Keep <code>ready</code> and a list of pending ready-times. Per minute: activate, add <code>l - min(l, ready * cap)</code> to dropped, record ready, compute desired, then launch or scale down. Return <code>(dropped, history)</code>.");
// ==== hld.estimation ====
HZ("xd2",
"Average QPS is requests per day ÷ seconds per day. Peak is the average times a peak factor. Storage is items × size × days of retention. Bandwidth is requests per second × bytes, converted to bits.",
"Reads are a multiple of writes (the read ratio). Servers are sized for the peak of reads plus writes, and a fraction of a server means one more server, so round up. Years become days by multiplying by 365.",
"Blanks in order: <code>DAY</code>, <code>read_ratio</code>, <code>peak</code>, <code>ceil</code>, <code>365 * years</code>, <code>8</code>.");
HZ("sd2",
"One core handles 1000 ÷ (ms per request) requests per second. Servers shouldn't run at 100%, so multiply capacity by the target utilisation. N+1 means one spare server on top of what the load needs.",
"Capacity per server = cores × (1000 / ms) × target. Servers needed = peak QPS ÷ capacity, rounded up (a fraction still needs a whole server), plus one.",
"<code>per_server = cores * (1000 / ms) * target</code>; return <code>math.ceil(peak_qps / per_server) + 1</code>.");
HZ("sd1",
"Average QPS = events per day ÷ 86,400. Reads are a multiple of writes; the peak is a multiple of the average. Storage = writes per day × bytes × 365 × years; 1 TB = 10¹² bytes.",
"Compute writes per day once and reuse it: it gives write QPS (rounded) and total storage. Read QPS is the rounded write QPS times the ratio, and the peak doubles that.",
"<code>writes = dau * actions</code>; <code>write_qps = round(writes / 86400)</code>; <code>read_qps = write_qps * ratio</code>; <code>peak = read_qps * 2</code>; <code>storage_tb = round(writes * bytes * 365 * years / 1e12, 1)</code>. Return them in a dict.");
HZ("bhld-estimation-1",
"Sizes use powers of 1000 here: KB = 10³ … PB = 10¹⁵. A regular expression with groups can split \"1.5 GB\" into a number and a unit, with or without a space.",
"Match the number (digits and a dot) and the letters, look the unit up in a dict (upper-cased), multiply, and round to an int so \"1.5 GB\" gives exactly 1,500,000,000.",
"Dict unit → multiplier; <code>re.fullmatch(r\"\\s*([\\d.]+)\\s*([A-Za-z]+)\\s*\", s)</code>; return <code>round(float(num) * UNITS[unit.upper()])</code>.");
HZ("lh28",
"QPS = per-user actions × users ÷ 86,400. Servers are sized for the peak: average total QPS × peak factor ÷ per-server capacity, rounded up. Storage is multiplied by the replication factor. Keep at least two servers for redundancy.",
"Compute read and write QPS as floats, use their sum for the server count (then <code>max(2, ...)</code>), and round only when returning. Yearly storage = users × writes per user × 365 × bytes × replication ÷ 10¹².",
"<code>read_qps = dau * reads / 86400</code>, <code>write_qps = dau * writes / 86400</code>; <code>servers = max(2, ceil((read_qps + write_qps) * peak / qps_per_server))</code>; storage as above. Return a dict with rounded QPS, servers, and storage rounded to 1.");
HZ("bhld-estimation-2",
"To print a size for humans, use the largest unit the value reaches (value ≥ 1 in that unit). <code>\"%.1f %s\" % (x, unit)</code> formats one decimal.",
"Try the units from largest to smallest; the first one where n ≥ its size wins; divide and format. If none matches (n is 0), return \"0.0 B\".",
"Sort the units by size, descending; for each, if <code>n &gt;= size</code> return <code>\"%.1f %s\" % (n / size, unit)</code>; after the loop return <code>\"0.0 B\"</code>.");
HZ("bhld-estimation-3",
"Storage = items per day × item size × days of retention × replicas. You already have a parser for sizes and a formatter for the result.",
"Convert the item size string to bytes with <code>to_bytes</code>, multiply by the other three numbers, and pass the total to <code>human</code>.",
"Return <code>human(per_day * to_bytes(item) * days * replicas)</code>.");
HZ("lh32",
"Growth compounds: year j has <code>uploads_per_day × (1 + growth)^j × 365</code> uploads. Each year's uploads keep their thumbnails hot forever; their originals are hot (× replicas) while young and cold (× 1.5 for erasure coding) once old enough. MB = 10⁶, KB = 10³, PB = 10¹⁵.",
"For each year-end y, walk over all cohorts j ≤ y. A cohort's age is y − j. Add its thumbnails to hot (× replicas). Add its originals to cold × 1.5 if <code>y - j &gt;= cold_after</code>, otherwise to hot × replicas.",
"Precompute the uploads per cohort. For each y: hot = cold = 0; loop j from 0 to y adding thumbnails (count × thumbs × KB × replicas) and originals to hot or cold by age. Append <code>(round(hot / 1e15, 2), round(cold / 1e15, 2))</code>.");
// ==== hld.lb ====
HZ("xd4",
"A load balancer keeps per-server state: a run of failed health checks, the number of requests in progress, and whether the server is being drained. Least connections chooses the minimum by active count.",
"<code>report</code> resets the streak on success and adds one on failure. A server is in the pool while its streak is below <code>fails</code> and it isn't in <code>self.draining</code>. <code>min</code> with a key returns the first minimum, which gives the tie rule. Draining is safe once no requests are active.",
"Blanks in order: <code>0</code>; <code>&lt;</code>; <code>self.draining</code>; <code>min</code>; <code>== 0</code>.");
HZ("lh1",
"A server leaves rotation only after several consecutive failed checks. The last <code>fails</code> results are <code>results[-fails:]</code>; <code>any(...)</code> tells you whether at least one of them passed.",
"A server is out exactly when it has at least one result and none of its last <code>fails</code> results passed (with fewer checks than that, it is out only if all of them failed, which the same slice handles). An empty history means it's in.",
"Return <code>sorted(s for s, r in checks.items() if not (r and not any(r[-fails:])))</code>.");
HZ("bhld-lb-1",
"Round robin hands requests out in a fixed cycle: request i goes to server i mod (number of servers).",
"Build the list of the first n choices by indexing the server list with <code>i % len(servers)</code>.",
"Return <code>[servers[i % len(servers)] for i in range(n)]</code>.");
HZ("sd4",
"Smooth weighted round robin keeps a running score per server. Adding each weight every round and subtracting the total from the winner makes each server win in proportion to its weight, spread out rather than in bursts.",
"Every request: add every server's weight to its score, pick the highest score (the first in input order on a tie, which <code>max</code> over the dict gives), subtract the sum of all weights from the winner's score.",
"Initialise scores to 0 and compute the total once; loop n times doing add, <code>max(current, key=...)</code>, subtract, append; return the picks.");
HZ("bhld-lb-2",
"Least connections sends each new request to the server with the fewest requests in progress. You need a count per server and a record of which server took each request, so an end event knows whom to decrement.",
"On start: pick the server with the minimum active count (<code>min</code> over the list returns the earliest on ties), increment it and remember req → server. On end: decrement the remembered server.",
"<code>active = {s: 0}</code>, <code>where = {}</code>; loop events; start → <code>min(servers, key=lambda s: active[s])</code>, update both dicts; end → <code>active[where[req]] -= 1</code>. Return <code>where</code>.");
HZ("sd5",
"Simulation: keep, for each server, the end times of its active requests. A request is active on [arrival, arrival + duration), so anything that ends at or before the new arrival is finished. Round robin ignores load; least connections looks at it.",
"For each arrival, first remove finished requests from every server. Choose the server by index (rr) or by the fewest active requests, lowest index on ties. Add the new end time and update the peak with that server's active count.",
"Lists of end times per server; per request: filter <code>e &gt; t</code>, choose <code>i % n</code> or <code>min(range(n), key=lambda k: (len(active[k]), k))</code>, append, update the max. Return the peak.");
HZ("bhld-lb-3",
"Smooth weighted round robin (nginx): each server keeps a score; every pick, all scores grow by their weight, the highest wins, and the winner pays back the total weight. Over a cycle each server wins as often as its weight.",
"Keep a score per server starting at 0 and the sum of the weights. For each of n picks: add weights, take the max score (dict order breaks ties), subtract the total from it, record it.",
"Scores dict, total; loop n times: add, <code>best = max(current, key=current.get)</code>, <code>current[best] -= total</code>, append. Return the list.");
HZ("lh34",
"Consistent hashing places servers on a ring; a key belongs to the first server clockwise from its hash. Bounded loads add a cap: each server takes at most ceil(c × keys / servers) keys; a full server passes the key on clockwise. <code>bisect_left</code> finds the first position ≥ h.",
"Compute the cap from the number of distinct servers. For each key in order, find its starting index on the ring with bisect, then walk around the ring (wrapping with modulo) until you reach a server whose load is below the cap; assign it there.",
"Sorted distinct servers; <code>limit = ceil(c * len(keys) / len(servers))</code>; positions list; per key: <code>i = bisect_left(positions, h)</code>, loop k over the ring length checking <code>ring[(i + k) % len(ring)]</code>; record the key and its load. Return the dict with every server.");
// ==== hld.caching ====
HZ("xd5",
"Cache-aside: check the cache, fall back to the database, fill the cache. A TTL gives each entry an expiry time. An <code>OrderedDict</code> kept in use order gives LRU: the front is least recently used.",
"A hit needs <code>now &lt; expires_at</code>; then move the key to the end. A fresh fill expires at <code>now + self.ttl</code>. Evicting the least recently used entry pops from the front (<code>last=False</code>). A write must invalidate, so remove the key if present.",
"Blanks in order: <code>now &lt; expires_at</code>; <code>move_to_end</code>; <code>now + self.ttl</code>; <code>False</code>; <code>self.data.pop(key, None)</code>.");
HZ("lh2",
"A TTL cache stores each value with the time it expires. An entry is valid only while now is strictly before expires_at; expired entries should be removed so they don't use memory.",
"Three cases: the key is missing → None; present but <code>now &gt;= expires_at</code> → delete it and return None; otherwise return the value.",
"Check membership, unpack <code>(value, expires_at)</code>, compare with now, <code>del cache[key]</code> on expiry, return accordingly.");
HZ("bhld-caching-1",
"An LRU cache needs fast lookup plus an order of use. <code>OrderedDict</code> gives both: <code>move_to_end(key)</code> marks a key as most recent and <code>popitem(last=False)</code> drops the least recent.",
"get: missing → None; present → move to end and return. put: set the value, move it to the end, and if the dict is now over capacity pop the oldest. keys() is just the dict's order.",
"Store capacity and an OrderedDict; implement get, put and keys as described; <code>keys</code> returns <code>list(self.data)</code>.");
HZ("sd8",
"Write-through sends every write to the database. Write-back keeps dirty keys in the cache and writes each dirty key once when it flushes, so repeated writes to the same key are merged.",
"Write-through's count is just the number of writes. For write-back, collect keys in a set; after every <code>flush_every</code>-th write, add the set's size to the count and clear it; at the end flush what remains.",
"<code>through = len(writes)</code>; loop with <code>enumerate(writes, 1)</code> adding to <code>dirty</code>; on <code>i % flush_every == 0</code> add <code>len(dirty)</code> and clear; finally add <code>len(dirty)</code>. Return both.");
HZ("sd6",
"Cache-aside: a read checks the cache and on a miss loads from the database and caches the value; a write updates the database and deletes the cached entry. A TTL makes an entry expire ttl seconds after it was cached.",
"Store key → time cached. A get is a hit only if the key is present and <code>t - cached_at &lt; ttl</code>; otherwise count a miss and set the cached time to t. A set removes the key.",
"Dict and two counters; loop events: set → <code>pop(key, None)</code>; get → hit or (miss and cache[key] = t). Return <code>(hits, misses)</code>.");
HZ("sd7",
"An LRU cache evicts the least recently used key when it is over capacity. <code>OrderedDict</code> keeps keys in order: <code>move_to_end</code> marks a use, <code>popitem(last=False)</code> removes the oldest.",
"Replay the whole trace once per capacity with a fresh cache. A key already present is a hit (move it to the end); otherwise insert it and evict the oldest if the cache is too big. The hit rate is hits ÷ accesses.",
"For each cap: new OrderedDict and hit counter; loop the trace applying the rule; append <code>round(hits / len(trace), 2)</code>. Return the list.");
HZ("bhld-caching-2",
"A subclass can add counters and extend a method with <code>super()</code>. Hit rate = hits ÷ (hits + misses), and dividing by zero must be avoided when nothing has been looked up.",
"Override get to count a hit if the key is present and a miss otherwise, then call the parent's get for the real work. stats returns the two counts and the rounded rate, or 0.0 with no lookups.",
"<code>__init__</code> calls super and sets both counters to 0; <code>get</code> increments one and returns <code>super().get(key)</code>; <code>stats</code> computes n and returns <code>(hits, misses, round(hits / n, 2) if n else 0.0)</code>.");
HZ("bhld-caching-3",
"Cache-aside on top of the cache: try the cache, and on a miss call the loader (the database), store what it returns and return it. Not caching None means a missing value is retried next time.",
"Use your counting get (so the stats stay right). If it gives None, call <code>loader(key)</code>; if that isn't None, put it in the cache. Return the value either way.",
"<code>value = self.get(key)</code>; if None: <code>value = loader(key)</code> and put it when not None; return value. Attach it to <code>StatsLRU</code> (as a method or by assignment).");
HZ("lh35",
"A stampede happens when many requests miss the same key and each starts its own fetch. Coalescing (single flight) lets later requests wait for the fetch already in flight. A fetch started at t delivers at t + latency, and the value then stays valid for ttl.",
"Process requests in time order and remember, per key, when each fetch delivers (f). A request at t is served by the cache if some f ≤ t &lt; f + ttl. With coalescing, it also skips fetching if some fetch is still in flight (t &lt; f). Otherwise count a fetch and record t + latency.",
"Per-key list of fill times; for each sorted request apply the two checks, else increment the counter and append. <code>compare</code> returns the count with coalescing off and on.");
// ==== hld.cdn ====
HZ("xd6",
"A CDN sends each user to a nearby edge, and each edge caches responses for as long as the origin's <code>Cache-Control</code> allows. Shared caches use <code>s-maxage</code> before <code>max-age</code> and must not store <code>private</code> or <code>no-store</code> responses.",
"<code>nearest</code> is the key with the minimum latency. Parsing: split on commas, strip, split each directive at the first <code>=</code>, strip and lower-case the name. A fresh fetch is stored only when its TTL is above 0, with expiry <code>now + ttl</code>; purge just deletes.",
"Blanks in order: <code>min</code>; <code>partition</code>; <code>\"no-store\"</code>; <code>\"max-age\"</code>; <code>ttl &gt; 0</code>; <code>now + ttl</code>.");
HZ("lh3",
"Content-hashed names change whenever the content changes, so they can be cached forever. <code>hashlib.md5(s.encode()).hexdigest()</code> gives a hex digest; <code>str.rpartition(\".\")</code> splits at the last dot.",
"Hash the content and keep the first 8 hex characters. Split the name at its last dot: if there is no dot, append \".\" + hash; otherwise put the hash between the base and the extension.",
"<code>h = md5(...).hexdigest()[:8]</code>; <code>base, dot, ext = name.rpartition(\".\")</code>; return <code>name + \".\" + h</code> if not dot, else <code>base + \".\" + h + \".\" + ext</code>.");
HZ("bhld-cdn-1",
"A Cache-Control header is directives separated by commas, with optional <code>=value</code>. <code>str.partition(\"=\")</code> returns (name, \"=\", value) or (name, \"\", \"\"), which tells you whether a value was present.",
"Split on commas, strip each part and skip empty ones. Lower-case the name; store <code>int(value)</code> when there was an <code>=</code>, otherwise True.",
"Loop over <code>header.split(\",\")</code>, <code>part.strip()</code>, <code>name, eq, value = part.partition(\"=\")</code>, assign <code>int(value) if eq else True</code>. Return the dict.");
HZ("sd9",
"Each user goes to their region's lowest-latency edge, and each edge has its own cache: the first request for a file at an edge goes to the origin, later ones are hits. Offload = share of requests served by edges.",
"For every request pick the edge with <code>min(latency[region], key=latency[region].get)</code>, then check whether the pair (edge, file) has been seen. Unseen pairs are origin requests; everything else is a hit.",
"Keep a set of (edge, file) pairs and a miss counter; loop over the requests; at the end hits = total − misses and offload = <code>round(100 * hits / len(requests))</code>. Return <code>(misses, offload)</code>.");
HZ("zh4",
"<code>Cache-Control</code> is a comma-separated list of directives, some with a value (<code>max-age=60</code>). A shared cache must not store responses marked private, no-store or no-cache (here), or that set a cookie. <code>s-maxage</code> is for shared caches and wins over <code>max-age</code>.",
"Parse the header into a dict name → value (strip spaces, split each part at the first <code>=</code>). If set-cookie is present or any forbidding directive is in the dict, return 0. Otherwise look for s-maxage, then max-age.",
"Build the dict with <code>partition(\"=\")</code>; return 0 for the forbidden cases; loop over <code>(\"s-maxage\", \"max-age\")</code> returning <code>int(d[k])</code> for the first present; else 0.");
HZ("bhld-cdn-2",
"Shared caches (CDNs, proxies) must not store <code>private</code> or <code>no-store</code> responses. When they may store one, <code>s-maxage</code> overrides <code>max-age</code>.",
"Parse the header with <code>parse_cc</code>. If either forbidding directive is there, the answer is 0; otherwise take s-maxage, falling back to max-age, falling back to 0.",
"<code>cc = parse_cc(header)</code>; return 0 if <code>cc.get(\"private\") or cc.get(\"no-store\")</code>; else <code>cc.get(\"s-maxage\", cc.get(\"max-age\", 0))</code>.");
HZ("bhld-cdn-3",
"A cached copy is fresh while its age (now − stored_at) is below the TTL. A stale copy with an ETag can be revalidated: the CDN asks the origin with <code>If-None-Match</code> and usually gets a tiny 304 instead of the full body.",
"Compute the TTL with <code>shared_ttl</code>; if the age is below it, it's a hit (a TTL of 0 is never fresh). Otherwise choose revalidate when there's an ETag, else fetch.",
"Return <code>\"hit\"</code> if <code>now - stored_at &lt; shared_ttl(header)</code>; else <code>\"revalidate\" if has_etag else \"fetch\"</code>.");
HZ("lh36",
"A tiered CDN has per-edge caches and one shield cache in front of the origin. An entry cached at time c is fresh while t &lt; c + ttl. A miss at an edge asks the shield; a miss at the shield goes to the origin; whoever fetches stores the copy on the way back.",
"Keep two dicts: (edge, path) → cached time, and path → shield cached time. For each request check the edge first (fresh → \"edge\"); then the shield (fresh → \"shield\"); else \"origin\" and update the shield. In both non-edge cases the edge now caches it at t.",
"Loop over requests appending the source; on an origin fetch set <code>shield[path] = t</code>; after a shield or origin answer set <code>edge[(e, path)] = t</code>. Return <code>(sources, sources.count(\"origin\"))</code>.");
// ==== hld.sqlnosql ====
HZ("xd7",
"Atomicity: a transfer is all or nothing, so every check must happen before the first change. A table designed for one query stores rows already in the order that query reads them.",
"<code>transfer</code> debits <code>src</code> before it checks that <code>dst</code> exists, so a failed transfer loses money. The rows are sorted oldest first, but the query wants newest first. <code>latest</code> crashes for a user with no partition.",
"Move the <code>dst not in accounts</code> check into the first <code>if</code>; sort with <code>reverse=True</code>; read the partition with <code>table.get(user, [])</code>.");
HZ("bhld-sqlnosql-1",
"Turning a document into relational rows means normalising: the nested list becomes its own table with a foreign key back to the parent and, to keep the order, a position column.",
"The user row is (id, name). Each address becomes (user id, its index in the list, city); <code>enumerate</code> gives the index. A missing addresses list means no rows.",
"Return <code>((doc[\"id\"], doc[\"name\"]), [(doc[\"id\"], i, a[\"city\"]) for i, a in enumerate(doc.get(\"addresses\", []))])</code>.");
HZ("zh5",
"A document database stores what is read together in one document: here a user with an embedded list of their posts. Building it from rows is a group-by on user_id followed by a lookup per user.",
"First group the posts by user_id (keeping their order) into small dicts with only id and title. Then build one document per user, in user order, with that user's list or an empty one.",
"<code>by_user.setdefault(p[\"user_id\"], []).append({...})</code> for each post; then a list comprehension over users with <code>by_user.get(u[\"id\"], [])</code>.");
HZ("zh6",
"Choosing a database follows from the requirements: transactions and joins → relational; relationship traversals → graph; time series or huge write volumes → wide-column; low-latency key lookups → key-value; flexible schema → document; full-text → search. Order matters: the first matching rule wins.",
"Encode the rules as an ordered list of (test, answer) and return the answer of the first test that passes. Note the key-value rule needs both tags; a set's <code>&lt;=</code> tests \"is a subset of\".",
"A list of <code>(lambda r: ..., \"name\")</code> pairs in the given order; loop and return the first match; default to <code>\"relational\"</code>.");
HZ("lh29",
"Without joins, fetching the user for each order separately is the N + 1 query problem. The fix is an application-side join: collect the distinct IDs, fetch them in one batched call, then look names up in memory.",
"Build a sorted list of the distinct user_ids, call <code>fetch_users</code> once (skip the call when there are no orders), then map each order to (order id, name) using <code>dict.get</code> so missing users give None.",
"<code>ids = sorted({o[\"user_id\"] for o in orders})</code>; <code>names = fetch_users(ids) if ids else {}</code>; return <code>[(o[\"id\"], names.get(o[\"user_id\"])) for o in orders]</code>.");
HZ("bhld-sqlnosql-2",
"Rebuilding a document from rows is a join plus an ORDER BY: find the parent row, collect its child rows, sort them by position.",
"Look the name up by id (None if absent → return None). Select the address rows with that user id, sort by position, and turn each into <code>{\"city\": ...}</code>.",
"<code>name = next((n for i, n in users if i == uid), None)</code>; <code>mine = sorted((pos, city) for u, pos, city in addresses if u == uid)</code>; build the dict.");
HZ("bhld-sqlnosql-3",
"Denormalising copies a field (the email) into many records to avoid joins on read. The price is write amplification: one change must update every copy.",
"Walk all orders; for each one belonging to the user, overwrite its email and count it.",
"A loop with a counter: <code>if o[\"user_id\"] == uid: o[\"email\"] = email; n += 1</code>; return n.");
HZ("lh37",
"A secondary index maps a field's value to the set of document ids with that value. Keeping it correct means removing old entries on overwrite and delete, and dropping empty buckets.",
"Write a helper that un-indexes a document's current values. <code>put</code>: un-index the old version, store the new doc, add its indexed fields. <code>delete</code>: un-index and remove. <code>find</code> raises KeyError for unindexed fields and returns the sorted ids. <code>index_size</code> sums the bucket sizes.",
"<code>idx = {field: {value: set(ids)}}</code>; <code>_unindex</code> discards the id from each old bucket and deletes empty buckets; implement the four methods on top of it.");
// ==== hld.datamodel ====
HZ("xd8",
"Design from the access pattern: the partition key groups what one query reads (a chat), and the sort key orders it (time). Sort keys compare as strings, so numbers must be zero-padded. A denormalised counter avoids counting on every read.",
"The sort key pads <code>ts</code> to 10 digits with <code>%010d</code>. Writes go to the partition <code>\"CHAT#\" + chat_id</code> and bump the counter from its current value (0 if new). Reading sorts keys descending and keeps the first k after the optional <code>before</code> filter.",
"Blanks in order: <code>\"%010d\"</code>; <code>\"CHAT#\" + chat_id</code>; <code>counts.get(chat_id, 0)</code>; <code>True</code>; <code>keys[:k]</code>.");
HZ("bhld-datamodel-1",
"In a single-table design, items that are read together share a partition key (here the user), and the sort key says what the item is and orders it (a profile, then orders by date).",
"Dispatch on <code>item[\"type\"]</code>: a user gets (\"USER#\" + id, \"PROFILE\"); an order gets (\"USER#\" + its user, \"ORDER#\" + ts + \"#\" + id). Anything else raises ValueError.",
"Two <code>if</code> branches returning the tuples and a final <code>raise ValueError(...)</code>.");
HZ("lh4",
"Normalising removes repetition: customer data moves to its own table keyed by id, and orders keep only the customer id (a foreign key). Conflicting copies of the same fact are exactly what normalisation exposes.",
"Go through the rows once. Record each customer's name the first time you see the id; if a later row has a different name for the same id, raise ValueError. Append (order_id, customer_id, amount) for every row.",
"<code>if customers.setdefault(cid, name) != name: raise ValueError(...)</code>; append the order tuple; return <code>(customers, orders)</code>.");
HZ("zh7",
"Single-table design: the partition key (pk) groups an entity's items, the sort key (sk) orders them and its prefix selects a kind (ORDER#…). A query reads one partition, optionally by prefix, sorted, limited.",
"Filter to the items with that pk whose sk starts with the prefix, sort by sk (reverse when newest_first), and cut to limit when one is given.",
"List comprehension with both conditions; <code>hits.sort(key=lambda i: i[\"sk\"], reverse=newest_first)</code>; return <code>hits[:limit]</code> if limit is not None else hits.");
HZ("sd10",
"With only <code>get(key)</code>, every query must be a direct lookup, so you precompute what the query needs: a per-user timeline of post ids already sorted newest first, plus one key per post.",
"Sort the posts by timestamp descending, then for each store <code>post:ID</code> → text and append the id to <code>timeline:USER</code>. <code>newest</code> takes the first k ids of the timeline and looks each post up.",
"<code>for pid, user, ts, text in sorted(posts, key=lambda p: -p[2])</code>: set the post key and <code>setdefault</code> the timeline; <code>newest</code>: <code>store.get(\"timeline:\" + user, [])[:k]</code> then a list of post lookups.");
HZ("bhld-datamodel-2",
"A partition query selects one partition key and a sort-key prefix, then returns items in sort-key order, optionally reversed and limited, exactly what a DynamoDB Query does.",
"Use your <code>keys(item)</code> to get (pk, sk) for each item; keep those matching pk with sk starting with the prefix; sort by sk; reverse if asked; slice to limit.",
"Filter with <code>keys(i)[0] == pk and keys(i)[1].startswith(prefix)</code>; <code>sort(key=lambda i: keys(i)[1], reverse=newest_first)</code>; return all or <code>hits[:limit]</code>.");
HZ("bhld-datamodel-3",
"Because order sort keys start with an ISO date (ORDER#2024-01-…), a month is just a sort-key prefix, and ISO dates sort in time order.",
"Call <code>query</code> with the user's partition key and the prefix \"ORDER#\" + month; it already returns oldest first. Keep each item's id.",
"Return <code>[i[\"id\"] for i in query(items, \"USER#\" + user, \"ORDER#\" + month)]</code>.");
HZ("lh38",
"Time-series data is partitioned by (device, time bucket) so partitions stay bounded and a time-range query reads only the buckets it overlaps. Here a bucket is a day: <code>ts // 86400</code>.",
"Building: append (ts, value) to the right partition, then sort each partition. Querying [start, end): loop over the day numbers from <code>start // DAY</code> to <code>(end - 1) // DAY</code>; for each partition that exists, count it and keep values with start ≤ ts &lt; end.",
"<code>parts.setdefault((device, ts // DAY), []).append((ts, value))</code>, sort each; query loops the days, skips missing partitions, increments the counter and extends the values. Return <code>(values, read)</code>.");
