// Practice for the system design building blocks: each component (load balancer, cache,
// shard map, queue, rate limiter, ID generator, Bloom filter...) as a small runnable model
// you can poke at, plus open-ended questions and design exercises for every lesson.

const SD_H = R`import hashlib
def h(s):
    return int(hashlib.md5(str(s).encode()).hexdigest(), 16)`;

// ---------- hld.estimation ----------
P({id:"sd1",tp:"sysd",c:"hld.estimation",t:"Estimate QPS and storage",d:"E",pr:1,p:`Write <code>estimate(dau, actions_per_user, read_write_ratio, bytes_per_write, years)</code> returning a dict with:
<ul><li><code>write_qps</code>: average writes per second (dau × actions ÷ 86,400), rounded to a whole number</li>
<li><code>read_qps</code>: write_qps × ratio</li>
<li><code>peak_read_qps</code>: read_qps × 2 (a common rule of thumb)</li>
<li><code>storage_tb</code>: total bytes written over the years (365 days a year) in terabytes (10¹² bytes), rounded to 1 decimal</li></ul>`,
sig:"estimate(dau, actions_per_user, read_write_ratio, bytes_per_write, years)",
T:[["estimate(100_000_000, 2, 100, 1000, 5)","{'write_qps': 2315, 'read_qps': 231500, 'peak_read_qps': 463000, 'storage_tb': 365.0}"],["estimate(1_000_000, 10, 10, 500, 1)","{'write_qps': 116, 'read_qps': 1160, 'peak_read_qps': 2320, 'storage_tb': 1.8}"],["estimate(86_400, 1, 1, 1, 1)['write_qps']","1"]],
h:[`Writes per day = dau × actions. A day has 86,400 seconds (call it ~100,000 when estimating in your head).`],
sol:R`def estimate(dau, actions_per_user, read_write_ratio, bytes_per_write, years):
    writes_per_day = dau * actions_per_user
    write_qps = round(writes_per_day / 86400)
    read_qps = write_qps * read_write_ratio
    storage = writes_per_day * bytes_per_write * 365 * years
    return {"write_qps": write_qps, "read_qps": read_qps,
            "peak_read_qps": read_qps * 2, "storage_tb": round(storage / 1e12, 1)}`,
why:`Estimates decide the design: 2,000 writes/s fits one database, 230,000 reads/s needs caching and replicas, and 365 TB needs sharding or object storage. Interviewers care about the reasoning and orders of magnitude, not exact digits.`,
w:["Guessing \"it's big\" without numbers leads to over- or under-engineering.","Turn users and actions into per-second rates and total bytes.",["writes/day → divide by 86,400 for QPS","Multiply by the read ratio; double for peak","bytes × writes/day × 365 × years → TB"],"Keep units straight: 10¹² bytes per TB, 86,400 seconds per day."]});

P({id:"sd2",tp:"sysd",c:"hld.estimation",t:"How many servers?",d:"E",pr:1,p:`Write <code>servers_needed(peak_qps, ms_per_request, cores_per_server, target_utilisation=0.7)</code>. Each core handles 1000 ÷ ms_per_request requests per second; a server should only run at the target utilisation. Return the number of servers (rounded up), plus one spare for failures (N+1).`,
sig:"servers_needed(peak_qps, ms_per_request, cores_per_server, target_utilisation=0.7)",
T:[["servers_needed(10000, 20, 16)","19"],["servers_needed(1000, 50, 8)","10"],["servers_needed(1, 1, 1)","2"],["servers_needed(50000, 10, 32, 0.5)","33"]],
h:[`Per-server capacity = cores × (1000 / ms) × utilisation. Servers = ceil(peak / capacity) + 1.`],
sol:R`import math
def servers_needed(peak_qps, ms_per_request, cores_per_server, target_utilisation=0.7):
    per_server = cores_per_server * (1000 / ms_per_request) * target_utilisation
    return math.ceil(peak_qps / per_server) + 1`,
why:`Running servers at 100% means queues explode under small spikes (queueing theory: latency shoots up as utilisation approaches 1). Planning for ~70% plus spare capacity is how real capacity plans work.`,
w:["Dividing QPS by one server's maximum throughput leaves no headroom.","Capacity × target utilisation, round up, add a spare.",["Requests/s per core = 1000 / ms","× cores × utilisation = per-server capacity","ceil(peak / capacity) + 1"],"Round up, never down: 18.1 servers means 19."]});

// ---------- hld.scaling ----------
P({id:"sd3",tp:"sysd",c:"hld.scaling",t:"Why sessions must leave the server",d:"E",pr:1,p:`Requests from users go round-robin to <code>n</code> servers. If each server keeps sessions in its own memory, a user stays logged in only on the server where they logged in. Given requests as <code>(user, action)</code> with action "login" or "view", return <code>(failed_local, failed_shared)</code>: how many views fail (user not logged in on the server that got it) with local sessions, and with a shared session store (like Redis). Requests go to servers 0, 1, …, n−1, 0, 1, … in order.`,
sig:"session_failures(n, requests)",
T:[["session_failures(2, [('a', 'login'), ('a', 'view'), ('a', 'view'), ('b', 'view')])","(2, 1)"],["session_failures(1, [('a', 'login'), ('a', 'view')])","(0, 0)"],["session_failures(3, [('a', 'login'), ('b', 'login'), ('a', 'view'), ('b', 'view'), ('a', 'view')])","(3, 0)"]],
h:[`Local: a set of logged-in users per server. Shared: one set for all servers.`],
sol:R`def session_failures(n, requests):
    local = [set() for _ in range(n)]
    shared = set()
    fail_local = fail_shared = 0
    for i, (user, action) in enumerate(requests):
        server = i % n
        if action == "login":
            local[server].add(user)
            shared.add(user)
        else:
            fail_local += user not in local[server]
            fail_shared += user not in shared
    return fail_local, fail_shared`,
why:`Horizontal scaling needs stateless servers: move sessions to a shared store or signed tokens (JWT) so any server can handle any request. Sticky sessions are a workaround that breaks when a server dies.`,
w:["Keeping state in server memory ties a user to one machine.","Store state somewhere every server can read.",["Route request i to server i mod n","Login adds the user to that server's set and the shared set","Count views where the user is missing"],"In the last test, a's third request lands on server 2, where a never logged in."]});

// ---------- hld.lb ----------
P({id:"sd4",tp:"sysd",c:"hld.lb",t:"Smooth weighted round robin",d:"M",pr:1,p:`Servers have weights (a bigger server gets more traffic). Implement nginx's smooth weighted round robin: each server has a current value starting at 0. For each request, add every server's weight to its current value, pick the server with the highest current (first in input order on ties), then subtract the total weight from the chosen server's current. Return the first <code>n</code> picks.`,
sig:"smooth_wrr(weights, n)",
T:[["smooth_wrr({'a': 5, 'b': 1, 'c': 1}, 7)","['a', 'a', 'b', 'a', 'c', 'a', 'a']"],["smooth_wrr({'x': 1, 'y': 1}, 4)","['x', 'y', 'x', 'y']"],["smooth_wrr({'big': 3, 'small': 1}, 8)","['big', 'big', 'small', 'big', 'big', 'big', 'small', 'big']"]],
h:[`Keep a dict current[name]. Python's max over the dict's keys returns the first maximum, which handles ties.`],
sol:R`def smooth_wrr(weights, n):
    current = {k: 0 for k in weights}
    total = sum(weights.values())
    out = []
    for _ in range(n):
        for k in weights:
            current[k] += weights[k]
        best = max(current, key=lambda k: current[k])
        current[best] -= total
        out.append(best)
    return out`,
why:`Naive weighted round robin sends a's five requests in a row (a a a a a b c), creating bursts. The smooth version interleaves them while keeping exact proportions over each cycle.`,
w:["Repeating each server weight times in a list makes bursts.","Track a running 'credit' per server.",["Everyone gains their weight","The richest server is picked","It pays back the total"],"Over each cycle of total-weight requests, each server is picked exactly weight times."]});

P({id:"sd5",tp:"sysd",c:"hld.lb",t:"Least connections vs round robin",d:"M",pr:2,p:`Requests arrive as <code>(arrival_time, duration)</code>, sorted by time. Simulate <code>n</code> servers under a strategy: "rr" (round robin) or "least" (the server with the fewest active requests at arrival, lowest index on ties). A request is active during [arrival, arrival + duration). Return the maximum number of simultaneously active requests on any one server during the run.`,
sig:"max_load(n, requests, strategy)",
T:[["max_load(2, [(0, 10), (1, 1), (2, 10), (3, 1)], 'rr')","2"],["max_load(2, [(0, 10), (1, 1), (2, 10), (3, 1)], 'least')","2"],["max_load(2, [(0, 100), (1, 1), (2, 100), (3, 1), (4, 100), (5, 1)], 'rr')","3"],["max_load(2, [(0, 100), (1, 1), (2, 100), (3, 1), (4, 100), (5, 1)], 'least')","2"]],
h:[`Keep a list of end times per server. At each arrival, drop ended requests (end ≤ now) from every server first.`],
sol:R`def max_load(n, requests, strategy):
    active = [[] for _ in range(n)]
    peak = 0
    for i, (t, d) in enumerate(requests):
        for s in range(n):
            active[s] = [e for e in active[s] if e > t]
        if strategy == "rr":
            s = i % n
        else:
            s = min(range(n), key=lambda k: (len(active[k]), k))
        active[s].append(t + d)
        peak = max(peak, len(active[s]))
    return peak`,
why:`When request durations vary a lot (some take 100× longer), round robin keeps piling work onto a busy server. Least-connections adapts to actual load. Many load balancers default to round robin because it's simple and works when requests are uniform.`,
w:["Round robin ignores how busy each server actually is.","Route to the server with the fewest active requests.",["Expire finished requests at each arrival","Pick the server by strategy","Track the peak active count"],"In the third test round robin puts all three 100-second requests on server 0; least-connections spreads them."]});

// ---------- hld.caching ----------
P({id:"sd6",tp:"sysd",c:"hld.caching",t:"Cache-aside with TTL",d:"M",pr:1,p:`Simulate a cache-aside read path. Events are <code>("get", key, t)</code> or <code>("set", key, t)</code> (a write to the database). On get: if the key is cached and was cached less than <code>ttl</code> seconds ago, it's a hit; otherwise a miss that loads from the database and caches it at time t. On set: the database is updated and the cache entry is deleted (invalidated). Return <code>(hits, misses)</code>.`,
sig:"cache_aside(events, ttl)",
T:[["cache_aside([('get', 'a', 0), ('get', 'a', 5), ('get', 'a', 10), ('get', 'a', 11)], 10)","(2, 2)"],["cache_aside([('get', 'a', 0), ('set', 'a', 1), ('get', 'a', 2), ('get', 'a', 3)], 100)","(1, 2)"],["cache_aside([('get', 'x', 0), ('get', 'y', 0), ('get', 'x', 1)], 60)","(1, 2)"],["cache_aside([], 5)","(0, 0)"]],
h:[`cache: key → time cached. Fresh if t − cached_at &lt; ttl.`],
sol:R`def cache_aside(events, ttl):
    cache = {}
    hits = misses = 0
    for op, key, t in events:
        if op == "set":
            cache.pop(key, None)
        elif key in cache and t - cache[key] < ttl:
            hits += 1
        else:
            misses += 1
            cache[key] = t
    return hits, misses`,
why:`Cache-aside (lazy loading) is the most common caching pattern. Deleting on write (rather than updating the cache) avoids races where an old value overwrites a new one; TTLs bound how stale anything can get if an invalidation is missed.`,
w:["Never invalidating means users see stale data forever.","Load on miss, delete on write, expire after a TTL.",["get: fresh → hit, else miss and cache","set: delete the cache entry","Count hits and misses"],"At exactly ttl seconds the entry is stale."]});

P({id:"sd7",tp:"sysd",c:"hld.caching",t:"Hit rate for different cache sizes",d:"M",pr:1,p:`Given an access trace (list of keys), return the LRU cache hit rate (hits ÷ accesses, rounded to 2 decimals) for each capacity in <code>sizes</code>, as a list. This is how you decide how much memory a cache needs.`,
sig:"lru_hit_rates(trace, sizes)",
T:[["lru_hit_rates(['a', 'b', 'a', 'c', 'a', 'b', 'd', 'a'], [1, 2, 3])","[0.0, 0.25, 0.5]"],["lru_hit_rates(['x'] * 10, [1])","[0.9]"],["lru_hit_rates(['a', 'b', 'c', 'a', 'b', 'c'], [2, 3])","[0.0, 0.5]"]],
h:[`An OrderedDict: move_to_end on hit; popitem(last=False) when over capacity.`],
sol:R`from collections import OrderedDict
def lru_hit_rates(trace, sizes):
    out = []
    for cap in sizes:
        cache, hits = OrderedDict(), 0
        for k in trace:
            if k in cache:
                hits += 1
                cache.move_to_end(k)
            else:
                cache[k] = True
                if len(cache) > cap:
                    cache.popitem(last=False)
        out.append(round(hits / len(trace), 2))
    return out`,
why:`The last test shows the LRU cliff: a loop over 3 keys with a 2-slot cache gets zero hits, while 3 slots catch every repeat. Real workloads are skewed (a few keys get most traffic), so a small cache often catches most reads.`,
w:["Picking a cache size by gut feeling.","Replay a real trace through caches of different sizes.",["For each size, simulate LRU","Count hits","hits / accesses"],"A cyclic access pattern just bigger than the cache defeats LRU entirely."]});

P({id:"sd8",tp:"sysd",c:"hld.caching",t:"Write-through vs write-back",d:"M",pr:2,p:`A cache sits in front of a database. Given a list of writes (keys), count database writes under two policies. <b>Write-through</b>: every write goes to the database immediately. <b>Write-back</b>: writes stay in the cache (dirty) and are flushed every <code>flush_every</code> writes (after the 3rd, 6th, … write for flush_every=3), writing each dirty key once; any remaining dirty keys are flushed at the end. Return <code>(through, back)</code>.`,
sig:"db_writes(writes, flush_every)",
T:[["db_writes(['a', 'a', 'a', 'b', 'a', 'b'], 3)","(6, 3)"],["db_writes(['a', 'b', 'c'], 10)","(3, 3)"],["db_writes(['k'] * 100, 50)","(100, 2)"],["db_writes([], 5)","(0, 0)"]],
h:[`Write-back: keep a set of dirty keys; on each flush add len(dirty) to the count and clear it.`],
sol:R`def db_writes(writes, flush_every):
    through = len(writes)
    back, dirty = 0, set()
    for i, k in enumerate(writes, 1):
        dirty.add(k)
        if i % flush_every == 0:
            back += len(dirty)
            dirty.clear()
    back += len(dirty)
    return through, back`,
why:`Write-back absorbs repeated writes to hot keys (counters, view counts) and cuts database load, at the risk of losing dirty data if the cache dies before flushing. Write-through is simpler and safer but sends every write to the database.`,
w:["Writing every view-count increment straight to the database.","Batch writes in the cache and flush periodically.",["Write-through count = number of writes","Write-back: collect dirty keys, flush every N writes","Flush the remainder at the end"],"Durability: a crash before a flush loses the dirty writes."]});

// ---------- hld.cdn ----------
P({id:"sd9",tp:"sysd",c:"hld.cdn",t:"CDN edge selection and offload",d:"M",pr:2,p:`Users are routed to the CDN edge with the lowest latency for their region. <code>latency</code> maps region → {edge: ms}. Each edge caches files: the first request for a file at an edge is a miss (goes to origin), later ones are hits. Given requests <code>(region, file)</code>, return <code>(origin_requests, offload_percent)</code>, with offload = hits ÷ requests × 100 rounded to a whole number.`,
sig:"cdn(latency, requests)",
setup:R`LAT = {"eu": {"fra": 10, "lon": 15, "nyc": 80}, "us": {"nyc": 12, "lon": 75}, "uk": {"lon": 5, "fra": 20}}`,
T:[["cdn(LAT, [('eu', 'a.js'), ('eu', 'a.js'), ('uk', 'a.js'), ('us', 'a.js'), ('uk', 'a.js')])","(3, 40)"],["cdn(LAT, [('eu', 'x')] * 10)","(1, 90)"],["cdn(LAT, [('eu', 'f1'), ('eu', 'f2'), ('eu', 'f3')])","(3, 0)"]],
h:[`Edge = min(latency[region], key=latency[region].get). Keep a set of (edge, file) seen.`],
sol:R`def cdn(latency, requests):
    seen, misses = set(), 0
    for region, f in requests:
        edge = min(latency[region], key=latency[region].get)
        if (edge, f) not in seen:
            seen.add((edge, f))
            misses += 1
    hits = len(requests) - misses
    return misses, round(100 * hits / len(requests))`,
why:`Each edge warms its own cache, so more edges means more origin misses for the same file. Origin shields (a mid-tier cache) cut this down. Popular static assets get near-100% offload; long-tail content doesn't.`,
w:["Serving everything from one origin far from users.","Route to the nearest edge; each edge caches independently.",["Choose the lowest-latency edge","First request per (edge, file) goes to origin","offload = hits / total"],"uk and eu map to different edges, so the same file misses twice."]});

// ---------- hld.datamodel ----------
P({id:"sd10",tp:"sysd",c:"hld.datamodel",t:"Pick the access pattern, then the model",d:"M",pr:2,p:`A key-value store only supports <code>get(key)</code>. Model posts so "the 2 newest posts by a user" is a single lookup. Write <code>build(posts)</code> that takes <code>(post_id, user, ts, text)</code> tuples and returns a dict with keys <code>"post:ID"</code> → text and <code>"timeline:USER"</code> → list of post ids, newest first. Then <code>newest(store, user, k)</code> returns the texts of the k newest posts using only dict lookups.`,
sig:"build(posts)",st:R`def build(posts):
    pass

def newest(store, user, k):
    pass`,
setup:R`POSTS = [(1, "ann", 100, "hi"), (2, "bob", 101, "yo"), (3, "ann", 105, "lunch"), (4, "ann", 103, "coffee")]`,
T:[["build(POSTS)['timeline:ann']","[3, 4, 1]"],["build(POSTS)['post:2']","'yo'"],["newest(build(POSTS), 'ann', 2)","['lunch', 'coffee']"],["newest(build(POSTS), 'zed', 3)","[]"]],
h:[`Sort posts by time descending, then append each id to its user's timeline list.`],
sol:R`def build(posts):
    store = {}
    for pid, user, ts, text in sorted(posts, key=lambda p: -p[2]):
        store[f"post:{pid}"] = text
        store.setdefault(f"timeline:{user}", []).append(pid)
    return store

def newest(store, user, k):
    ids = store.get(f"timeline:{user}", [])[:k]
    return [store[f"post:{i}"] for i in ids]`,
why:`In NoSQL design you start from the queries and shape the data to answer them in one or two lookups (Cassandra calls this query-first modelling), accepting duplication. In SQL you normalise first and let joins and indexes answer queries.`,
w:["Scanning all posts to find a user's newest ones.","Precompute a per-user timeline keyed for the query.",["Store each post by id","Keep timeline lists sorted newest first","Read k ids, then fetch each post"],"Duplicated data must be kept in sync when posts are deleted."]});

// ---------- hld.sharding ----------
P({id:"sd11",tp:"sysd",c:"hld.sharding",t:"How many keys move when you add a shard?",d:"M",pr:1,p:`With modulo sharding (shard = h(key) mod n) adding one shard remaps most keys. Write <code>moved_fraction(keys, n)</code> returning the fraction of keys (rounded to 2 decimals) whose shard changes going from n to n+1 shards. Use the provided <code>h(key)</code> hash (md5-based, stable across runs).`,
sig:"moved_fraction(keys, n)",setup:SD_H,
T:[["moved_fraction([f'user{i}' for i in range(1000)], 4)","0.8"],["moved_fraction([f'user{i}' for i in range(1000)], 9)","0.89"],["moved_fraction(['only'], 1)","0.0"]],
h:[`Count keys where h(k) % n != h(k) % (n + 1).`],
sol:R`def moved_fraction(keys, n):
    moved = sum(1 for k in keys if h(k) % n != h(k) % (n + 1))
    return round(moved / len(keys), 2)`,
why:`Going from n to n+1 shards with modulo moves about n/(n+1) of all keys (80% for 4→5, 90% for 9→10), a huge data migration. Consistent hashing moves only about 1/(n+1). Every sharding scheme must answer "what happens when we add capacity?"`,
w:["hash mod n looks simple until you need to resize.","Measure how many keys change shards.",["Compute the shard before and after","Count changes","Divide by the total"],"Python's built-in hash() of strings changes between runs; use a stable hash for sharding."]});

P({id:"sd12",tp:"sysd",c:"hld.sharding",t:"Spot a hot shard",d:"E",pr:1,p:`Given <code>requests</code> (list of keys) and a <code>shard_of</code> function, return <code>(hottest_shard, skew)</code> where skew = the hottest shard's request count ÷ the average count per shard (over shards 0..n−1), rounded to 2 decimals. Then the tests compare range sharding by first letter with hash sharding.`,
sig:"hot_shard(requests, n, shard_of)",setup:SD_H+R`
REQ = ["alice"] * 50 + ["amir"] * 30 + ["bob", "carl", "dina", "zoe"] * 5
def by_letter(k, n):
    return min(n - 1, (ord(k[0]) - 97) * n // 26)
def by_hash(k, n):
    return h(k) % n`,
T:[["hot_shard(REQ, 4, by_letter)","(0, 3.8)"],["hot_shard(['a', 'b', 'c', 'd'], 4, lambda k, n: ord(k) - 97)","(0, 1.0)"],["hot_shard(REQ, 4, by_hash)","(0, 2.4)"]],
h:[`Count requests per shard with a list of n zeros. Average = len(requests) / n.`],
sol:R`def hot_shard(requests, n, shard_of):
    counts = [0] * n
    for k in requests:
        counts[shard_of(k, n)] += 1
    top = max(range(n), key=lambda s: counts[s])
    return top, round(counts[top] / (len(requests) / n), 2)`,
why:`Range sharding keeps related keys together (good for range scans) but piles popular ranges onto one shard. Hashing spreads keys evenly, but a single celebrity key still lands on one shard: those need caching, replication or splitting the key.`,
w:["Sharding by first letter: half your users start with 'a' or 's'.","Measure load per shard; compare the max to the average.",["Count requests per shard","Find the max","skew = max / average"],"Hashing evens out the letters, but alice alone is half the traffic, so skew can't drop below 2."]});

// ---------- hld.replication ----------
P({id:"sd13",tp:"sysd",c:"hld.replication",t:"Stale reads from a lagging replica",d:"M",pr:1,p:`Writes go to the leader; replicas apply each write <code>lag</code> seconds later. Events are <code>("w", key, value, t)</code> or <code>("r", key, None, t)</code>. Reads go to a replica. Return the list of values the reads see (None if the replica hasn't got any value yet). Then write <code>read_your_writes(events, lag)</code>: same, but each read of a key that <i>this system</i> wrote less than lag seconds ago goes to the leader instead.`,
sig:"replica_reads(events, lag)",st:R`def replica_reads(events, lag):
    pass

def read_your_writes(events, lag):
    pass`,
setup:R`EV = [("w", "bio", "v1", 0), ("r", "bio", None, 1), ("r", "bio", None, 5), ("w", "bio", "v2", 6), ("r", "bio", None, 7), ("r", "bio", None, 20)]`,
T:[["replica_reads(EV, 3)","[None, 'v1', 'v1', 'v2']"],["read_your_writes(EV, 3)","['v1', 'v1', 'v2', 'v2']"],["replica_reads(EV, 0)","['v1', 'v1', 'v2', 'v2']"]],
h:[`The replica's value for a key at time t is the latest write with write_time + lag ≤ t.`],
sol:R`def _latest(writes, key, t):
    val = None
    for k, v, wt in writes:
        if k == key and wt <= t:
            val = v
    return val

def replica_reads(events, lag):
    writes, out = [], []
    for op, key, val, t in events:
        if op == "w":
            writes.append((key, val, t))
        else:
            out.append(_latest(writes, key, t - lag))
    return out

def read_your_writes(events, lag):
    writes, out = [], []
    for op, key, val, t in events:
        if op == "w":
            writes.append((key, val, t))
        else:
            recent = any(k == key and t - wt < lag for k, _, wt in writes)
            out.append(_latest(writes, key, t if recent else t - lag))
    return out`,
why:`Asynchronous replication gives replication lag: a user updates their bio, refreshes, and sees the old one. Read-your-writes consistency routes their own recent reads to the leader (or waits for the replica to catch up), while everyone else still reads cheap replicas.`,
w:["Reading every request from replicas shows users their own stale data.","Route recent writers' reads to the leader.",["Replica sees writes older than lag","Leader sees all writes","Use the leader for keys written within lag"],"In production this is tracked per user (a timestamp in their session), not globally."]});

// ---------- hld.consistenthash ----------
P({id:"sd14",tp:"sysd",c:"hld.consistenthash",t:"A consistent hash ring with virtual nodes",d:"H",pr:1,p:`Write <code>Ring(nodes, vnodes=100)</code>: each node is placed at <code>vnodes</code> points on the ring, at positions <code>h(f"{node}#{i}")</code>. <code>node_for(key)</code> returns the first node clockwise from <code>h(key)</code> (wrapping around). <code>add(node)</code> and <code>remove(node)</code> change membership. Use <code>bisect</code> on a sorted list of positions.`,
sig:"Ring(nodes, vnodes=100)",st:R`import bisect

class Ring:
    def __init__(self, nodes, vnodes=100):
        pass

    def node_for(self, key):
        pass`,
setup:SD_H+R`
KEYS = [f"k{i}" for i in range(2000)]
def moved_after_add():
    r = Ring(["a", "b", "c", "d"])
    before = {k: r.node_for(k) for k in KEYS}
    r.add("e")
    after = {k: r.node_for(k) for k in KEYS}
    moved = [k for k in KEYS if before[k] != after[k]]
    return round(len(moved) / len(KEYS), 1), all(after[k] == "e" for k in moved)
def balance():
    r = Ring(["a", "b", "c", "d"])
    counts = {}
    for k in KEYS:
        n = r.node_for(k)
        counts[n] = counts.get(n, 0) + 1
    return max(counts.values()) < 700
def after_remove():
    r = Ring(["a", "b", "c"])
    before = {k: r.node_for(k) for k in KEYS}
    r.remove("b")
    return all(r.node_for(k) == before[k] for k in KEYS if before[k] != "b"), "b" not in {r.node_for(k) for k in KEYS}`,
T:[["moved_after_add()","(0.2, True)"],["balance()","True"],["after_remove()","(True, True)"],["Ring(['solo']).node_for('anything')","'solo'"]],
h:[`Keep a sorted list of (position, node). node_for: i = bisect over positions for h(key); wrap with i % len.`],
sol:R`import bisect

class Ring:
    def __init__(self, nodes, vnodes=100):
        self.vnodes = vnodes
        self.points = []
        for n in nodes:
            self.add(n)

    def add(self, node):
        for i in range(self.vnodes):
            bisect.insort(self.points, (h(f"{node}#{i}"), node))

    def remove(self, node):
        self.points = [p for p in self.points if p[1] != node]

    def node_for(self, key):
        i = bisect.bisect(self.points, (h(key), ""))
        return self.points[i % len(self.points)][1]`,
why:`Adding a fifth node moves only ~1/5 of keys, all to the new node, and removing a node only moves that node's keys. Virtual nodes even out the load and spread a dead node's keys across many survivors. Dynamo, Cassandra and many caches work this way.`,
w:["hash mod n moves ~80% of keys when going from 4 to 5 nodes.","Place nodes and keys on the same ring; a key belongs to the next node clockwise.",["Each node gets many points (virtual nodes)","Keep points sorted; binary search for the key's position","Wrap around past the last point"],"With one point per node the load is very uneven; vnodes fix that."]});

// ---------- hld.queues ----------
P({id:"sd15",tp:"sysd",c:"hld.queues",t:"Idempotent consumer under at-least-once delivery",d:"E",pr:1,p:`A queue delivers messages at least once, so duplicates happen. Each message is <code>(message_id, account, amount)</code>. Write <code>apply(messages)</code> returning the final balances dict, processing each message id only once.`,
sig:"apply(messages)",
T:[["apply([('m1', 'ann', 50), ('m2', 'bob', 20), ('m1', 'ann', 50), ('m3', 'ann', -10)])","{'ann': 40, 'bob': 20}"],["apply([])","{}"],["apply([('x', 'a', 1)] * 5)","{'a': 1}"]],
h:[`Remember processed ids in a set. In a real system that set lives in the same database transaction as the balance update.`],
sol:R`def apply(messages):
    seen, bal = set(), {}
    for mid, acct, amount in messages:
        if mid in seen:
            continue
        seen.add(mid)
        bal[acct] = bal.get(acct, 0) + amount
    return bal`,
why:`Exactly-once delivery is practically impossible across networks; exactly-once processing is achieved with at-least-once delivery plus idempotent consumers. Store the processed id and the effect atomically, or a crash between them breaks the guarantee.`,
w:["Assuming each message arrives once double-charges on redelivery.","Deduplicate by message id.",["Skip ids already processed","Apply the effect","Record the id"],"Record the id in the same transaction as the effect."]});

P({id:"sd16",tp:"sysd",c:"hld.queues",t:"Will the queue keep up?",d:"M",pr:1,p:`Messages arrive in bursts: <code>arrivals[i]</code> messages arrive in second i. <code>workers</code> consumers each process <code>rate</code> messages per second (from the queue after that second's arrivals). Return <code>(max_backlog, seconds_to_drain)</code>: the largest queue length after any second, and how many seconds after the last arrival second the queue becomes empty (0 if empty by then).`,
sig:"backlog(arrivals, workers, rate)",
T:[["backlog([100, 100, 0, 0, 0], 2, 30)","(80, 0)"],["backlog([500, 0, 0], 1, 100)","(400, 2)"],["backlog([10, 10, 10], 1, 10)","(0, 0)"],["backlog([1000], 4, 50)","(800, 4)"]],
h:[`Each second: queue += arrivals; queue −= min(queue, workers × rate). After the arrivals end, keep draining and count seconds.`],
sol:R`def backlog(arrivals, workers, rate):
    q, peak, cap = 0, 0, workers * rate
    for a in arrivals:
        q = max(0, q + a - cap)
        peak = max(peak, q)
    extra = 0
    while q > 0:
        q = max(0, q - cap)
        extra += 1
    return peak, extra`,
why:`Queues absorb bursts that would overwhelm a synchronous system: producers stay fast while consumers work through the backlog. If average arrival rate exceeds processing rate, though, the backlog grows forever: scale consumers on queue depth or lag.`,
w:["Calling the slow service synchronously fails under bursts.","Queue the work; size consumers for the average, not the peak.",["Add arrivals, subtract capacity each second","Track the peak","Count seconds to drain afterwards"],"A queue hides overload for a while, so alert on growing backlog."]});

// ---------- hld.kafka ----------
P({id:"sd17",tp:"sysd",c:"hld.kafka",t:"Partitions, keys and consumer groups",d:"M",pr:1,p:`Write <code>assign(messages, partitions, consumers)</code>. Each message <code>(key, value)</code> goes to partition <code>h(key) % partitions</code>. Partitions are split among consumers in a group by range assignment: consumer i gets a contiguous block, with the first (partitions mod consumers) consumers getting one extra. Consumers beyond the number of partitions get nothing. Return a dict consumer index → list of values it reads, in message order.`,
sig:"assign(messages, partitions, consumers)",setup:SD_H+R`
MSGS = [("user1", "a"), ("user2", "b"), ("user1", "c"), ("user3", "d"), ("user1", "e")]
def same_consumer(key):
    out = assign(MSGS, 6, 3)
    vals = [v for k, v in MSGS if k == key]
    return sum(1 for c in out if vals[0] in out[c] and all(v in out[c] for v in vals))`,
T:[["sorted(len(v) for v in assign(MSGS, 6, 3).values())[-1] >= 3","True"],["same_consumer('user1')","1"],["assign(MSGS, 2, 4)[3]","[]"],["assign(MSGS, 1, 1)","{0: ['a', 'b', 'c', 'd', 'e']}"]],
h:[`Build owner[partition] first: give each consumer partitions // consumers, plus one for the first remainder consumers.`],
sol:R`def assign(messages, partitions, consumers):
    owner, p = {}, 0
    base, extra = divmod(partitions, consumers)
    for c in range(consumers):
        for _ in range(base + (1 if c < extra else 0)):
            owner[p] = c
            p += 1
    out = {c: [] for c in range(consumers)}
    for key, value in messages:
        out[owner[h(key) % partitions]].append(value)
    return out`,
why:`Same key → same partition → ordered processing per key (all of user1's events in order). Partitions are the unit of parallelism: a group can't have more active consumers than partitions, which is why you choose the partition count up front.`,
w:["Random partitioning loses per-key ordering.","Hash the key to a partition; split partitions among consumers.",["Range-assign partitions to consumers","Route each message by key hash","Collect values per consumer"],"Extra consumers beyond the partition count sit idle."]});

P({id:"sd18",tp:"sysd",c:"hld.kafka",t:"Consumer lag",d:"E",pr:2,p:`Given <code>end_offsets</code> (partition → offset of the next message to be written) and <code>committed</code> (partition → offset the consumer group will read next; missing means 0), return <code>(total_lag, worst_partition)</code>. Lag per partition is end − committed.`,
sig:"lag(end_offsets, committed)",
T:[["lag({0: 100, 1: 250, 2: 80}, {0: 90, 1: 100, 2: 80})","(160, 1)"],["lag({0: 5}, {})","(5, 0)"],["lag({0: 10, 1: 10}, {0: 10, 1: 10})","(0, 0)"]],
h:[`max over partitions by lag; ties go to the lowest partition with max(sorted(...)).`],
sol:R`def lag(end_offsets, committed):
    per = {p: end_offsets[p] - committed.get(p, 0) for p in end_offsets}
    worst = max(sorted(per), key=lambda p: per[p])
    return sum(per.values()), worst`,
why:`Consumer lag is the key health metric for a stream: growing lag means consumers can't keep up (or are stuck on one bad message). One hot partition with huge lag usually means a skewed key.`,
w:["Only watching whether consumers are running.","Measure how far behind each partition is.",["lag = end − committed per partition","Sum it","Report the worst"],"Alert on lag trend over time, not a single value."]});

// ---------- hld.api ----------
P({id:"sd19",tp:"sysd",c:"hld.api",t:"Cursor pagination",d:"M",pr:1,p:`Offset pagination (<code>LIMIT 10 OFFSET 1000</code>) is slow and skips or repeats items when rows are inserted. Write <code>page(items, limit, cursor=None)</code>: items are dicts with unique increasing <code>"id"</code>s, sorted ascending. Return <code>(page_items, next_cursor)</code>, where the page holds items with id > cursor (all items if None), and next_cursor is the last id on the page, or None if no items remain after it.`,
sig:"page(items, limit, cursor=None)",
setup:R`ITEMS = [{"id": i} for i in [2, 3, 5, 8, 13, 21]]
def walk(limit):
    out, cur = [], None
    while True:
        items, cur = page(ITEMS, limit, cur)
        out.append([x["id"] for x in items])
        if cur is None:
            return out`,
T:[["walk(4)","[[2, 3, 5, 8], [13, 21]]"],["walk(2)","[[2, 3], [5, 8], [13, 21]]"],["page(ITEMS, 10, 21)","([], None)"],["page(ITEMS, 1, 5)","([{'id': 8}], 8)"]],
h:[`Filter id > cursor, take the first limit. If more remain after those, return the last id; else None.`],
sol:R`def page(items, limit, cursor=None):
    rest = [x for x in items if cursor is None or x["id"] > cursor]
    chunk = rest[:limit]
    nxt = chunk[-1]["id"] if len(rest) > limit else None
    return chunk, nxt`,
why:`With an index on id, "WHERE id > cursor ORDER BY id LIMIT n" is fast at any depth, and new rows don't shift pages. Public APIs (Stripe, Slack, GitHub GraphQL) use cursors, often base64-encoded so clients treat them as opaque.`,
w:["OFFSET scans and throws away all earlier rows; inserts shift pages.","Remember where you stopped (the last id) instead of a count.",["Items after the cursor","Take limit of them","Next cursor = last id if more remain"],"Sort by a unique, stable key, or ties make pages skip rows."]});

P({id:"sd20",tp:"sysd",c:"hld.api",t:"Idempotency keys for POST",d:"M",pr:1,p:`Clients retry POST /payments when the network times out. Write <code>PaymentAPI</code> with <code>post(idempotency_key, body)</code>: the first request with a key creates a payment (ids "pay_1", "pay_2", …) and stores the response <code>{"id": ..., "amount": ...}</code>; a retry with the same key and same body returns the stored response; the same key with a different body returns <code>{"error": 422}</code>. <code>count</code> is the number of payments created.`,
sig:"PaymentAPI()",st:R`class PaymentAPI:
    def __init__(self):
        self.count = 0`,
setup:R`def scenario():
    api = PaymentAPI()
    a = api.post("k1", {"amount": 50})
    b = api.post("k1", {"amount": 50})
    c = api.post("k2", {"amount": 70})
    d = api.post("k1", {"amount": 99})
    return a, b == a, c, d, api.count`,
T:[["scenario()","({'id': 'pay_1', 'amount': 50}, True, {'id': 'pay_2', 'amount': 70}, {'error': 422}, 2)"],["(lambda a: (a.post('x', {'amount': 1}), a.count)[1])(PaymentAPI())","1"],["(lambda a: [a.post(k, {'amount': 5})['id'] for k in ['p', 'q', 'p', 'r']])(PaymentAPI())","['pay_1', 'pay_2', 'pay_1', 'pay_3']"]],
h:[`Store key → (body, response).`],
sol:R`class PaymentAPI:
    def __init__(self):
        self.count = 0
        self.seen = {}

    def post(self, idempotency_key, body):
        if idempotency_key in self.seen:
            old_body, resp = self.seen[idempotency_key]
            return resp if old_body == body else {"error": 422}
        self.count += 1
        resp = {"id": f"pay_{self.count}", "amount": body["amount"]}
        self.seen[idempotency_key] = (body, resp)
        return resp`,
why:`GET, PUT and DELETE are idempotent by design; POST isn't. Idempotency keys (Stripe's Idempotency-Key header) let clients retry safely. Real systems also handle two concurrent requests with the same key (lock or unique constraint) and expire keys after a day or so.`,
w:["Retrying a timed-out POST creates a second charge.","The client sends a unique key; the server remembers the result.",["First time: create and store (body, response)","Same key + same body: return the stored response","Same key + different body: reject"],"Rejecting a reused key with a different body catches client bugs."]});

// ---------- hld.realtime ----------
P({id:"sd21",tp:"sysd",c:"hld.realtime",t:"Polling vs long polling cost",d:"M",pr:2,p:`Messages for one client arrive at the given times (seconds) during a window of <code>duration</code> seconds. Compare <code>(requests, avg_delay)</code> for: <b>"poll"</b>: the client asks every <code>interval</code> seconds (at interval, 2×interval, …, up to duration) and gets everything that arrived since; delay = poll time − arrival. <b>"long"</b>: long polling with a 30 s server timeout: a request stays open until a message arrives (delivered instantly, then the client immediately reconnects) or 30 s pass (then it reconnects). Count requests that were opened up to duration. Round avg_delay to 1 decimal (0 if no messages).`,
sig:"compare(arrivals, duration, interval)",
T:[["compare([12, 47, 48], 60, 10)","{'poll': (6, 4.3), 'long': (5, 0.0)}"],["compare([], 60, 5)","{'poll': (12, 0), 'long': (2, 0)}"],["compare([1], 120, 30)","{'poll': (4, 29.0), 'long': (5, 0.0)}"]],
h:[`Poll: a message arriving at t is delivered at the first poll time ≥ t (a message arriving exactly at a poll is delivered by it).`,`Long polling: simulate t from 0: next arrival a after t; if a − t ≤ 30 the request ends at a, else at t + 30. Count each request opened while t &lt; duration.`],
sol:R`import math
def compare(arrivals, duration, interval):
    polls = duration // interval
    delays = [math.ceil(a / interval) * interval - a for a in arrivals]
    poll = (polls, round(sum(delays) / len(delays), 1) if delays else 0)
    t, reqs, pending = 0, 0, sorted(arrivals)
    while t < duration:
        reqs += 1
        if pending and pending[0] - t <= 30:
            t = pending.pop(0)
            while pending and pending[0] == t:
                pending.pop(0)
        else:
            t += 30
    long_ = (reqs, 0.0 if arrivals else 0)
    return {"poll": poll, "long": long_}`,
why:`Short polling trades latency against wasted requests (most return nothing). Long polling delivers instantly with fewer requests but holds connections open. WebSockets and SSE go further: one persistent connection, push in both or one direction.`,
w:["Polling every second: low delay, but thousands of empty requests per client.","Hold the request open until there's data.",["Poll: one request per interval; delay to the next poll","Long poll: request ends on a message or the 30 s timeout","Count requests and average delay"],"Messages arriving together are delivered in one response."]});

// ---------- hld.blob ----------
P({id:"sd22",tp:"sysd",c:"hld.blob",t:"Resumable multipart upload",d:"M",pr:1,p:`Large files are uploaded in parts of <code>part_size</code> bytes (S3 multipart upload). Write <code>parts_plan(file_size, part_size, uploaded)</code> returning the list of <code>(part_number, start, end)</code> still to upload (part numbers from 1, end exclusive), skipping part numbers in the set <code>uploaded</code>.`,
sig:"parts_plan(file_size, part_size, uploaded)",
T:[["parts_plan(25, 10, set())","[(1, 0, 10), (2, 10, 20), (3, 20, 25)]"],["parts_plan(25, 10, {1, 3})","[(2, 10, 20)]"],["parts_plan(0, 10, set())","[]"],["len(parts_plan(5 * 2**30, 100 * 2**20, set(range(1, 40))))","13"]],
h:[`Number of parts = ceil(size / part_size). Part i covers [(i−1)·part, min(i·part, size)).`],
sol:R`def parts_plan(file_size, part_size, uploaded):
    out = []
    n = -(-file_size // part_size)
    for i in range(1, n + 1):
        if i not in uploaded:
            start = (i - 1) * part_size
            out.append((i, start, min(i * part_size, file_size)))
    return out`,
why:`Splitting uploads into parts lets you upload in parallel, retry only the failed parts, and resume after a dropped connection instead of restarting a 5 GB upload. Clients typically upload directly to object storage with pre-signed URLs, bypassing your servers.`,
w:["One huge request restarts from zero on any failure.","Split into numbered parts; upload what's missing.",["n = ceil(size / part_size)","Byte range per part","Skip parts already uploaded"],"The last part is usually smaller."]});

// ---------- hld.search ----------
P({id:"sd23",tp:"sysd",c:"hld.search",t:"An inverted index with ranking",d:"M",pr:1,p:`Write <code>Index</code> with <code>add(doc_id, text)</code> and <code>search(query)</code>. Text is split into lowercase words (letters and digits only). search returns ids of documents containing <b>all</b> query words, ranked by the total number of times the query words appear (descending), then by id ascending.`,
sig:"Index()",st:R`class Index:
    def __init__(self):
        pass`,
setup:R`def idx():
    i = Index()
    i.add(1, "Python is fun. Python is fast!")
    i.add(2, "Fast cars are fun")
    i.add(3, "Learn python: a fun python, python guide")
    i.add(4, "Nothing here")
    return i`,
T:[["idx().search('python')","[3, 1]"],["idx().search('fun python')","[3, 1]"],["idx().search('FAST fun')","[1, 2]"],["idx().search('python cars')","[]"],["idx().search('fun')","[1, 2, 3]"]],
h:[`Index: word → {doc_id: count}. Use re.findall(r"[a-z0-9]+", text.lower()).`,`Candidates = intersection of the doc sets for each word; score = sum of counts.`],
sol:R`import re
from collections import defaultdict
class Index:
    def __init__(self):
        self.idx = defaultdict(dict)

    def add(self, doc_id, text):
        for w in re.findall(r"[a-z0-9]+", text.lower()):
            self.idx[w][doc_id] = self.idx[w].get(doc_id, 0) + 1

    def search(self, query):
        words = re.findall(r"[a-z0-9]+", query.lower())
        if not words:
            return []
        docs = set(self.idx[words[0]])
        for w in words[1:]:
            docs &= set(self.idx[w])
        score = lambda d: sum(self.idx[w][d] for w in words)
        return sorted(docs, key=lambda d: (-score(d), d))`,
why:`Search engines (Lucene, Elasticsearch) map each term to the documents containing it, so a query touches only those posting lists instead of scanning every document. Real ranking uses TF-IDF or BM25, which also discounts very common words.`,
w:["Scanning every document for each query.","Map each word to the documents that contain it.",["Tokenise and count words per document","Intersect posting lists for AND queries","Rank by term frequency"],"Tokenisation (case, punctuation) must be the same at index and query time."]});

// ---------- hld.microservices ----------
P({id:"sd24",tp:"sysd",c:"hld.microservices",t:"A circuit breaker",d:"M",pr:1,p:`Write <code>Breaker(threshold, cooldown)</code> with <code>call(fn, now)</code>. <b>Closed</b>: call fn; a raised exception counts as a failure; <code>threshold</code> consecutive failures open the breaker. <b>Open</b>: return <code>"fast-fail"</code> without calling fn until <code>cooldown</code> seconds have passed since it opened, then go <b>half-open</b>: allow one trial call; success closes it, failure re-opens it (from that time). Successes return fn's result; failures return <code>"error"</code>. Expose <code>state</code>.`,
sig:"Breaker(threshold, cooldown)",st:R`class Breaker:
    def __init__(self, threshold, cooldown):
        self.state = "closed"`,
setup:R`def ok():
    return "ok"
def bad():
    raise RuntimeError("down")
def scenario():
    b = Breaker(2, 10)
    out = []
    for fn, t in [(bad, 0), (bad, 1), (ok, 2), (ok, 11), (bad, 12), (bad, 13), (ok, 14), (bad, 30), (ok, 35), (ok, 41)]:
        out.append((b.call(fn, t), b.state))
    return out`,
T:[["scenario()","[('error', 'closed'), ('error', 'open'), ('fast-fail', 'open'), ('ok', 'closed'), ('error', 'closed'), ('error', 'open'), ('fast-fail', 'open'), ('error', 'open'), ('fast-fail', 'open'), ('ok', 'closed')]"],["Breaker(1, 5).call(ok, 0)","'ok'"],["(lambda b: [b.call(bad, 0), b.state, b.call(ok, 4), b.call(ok, 5), b.state])(Breaker(1, 5))","['error', 'open', 'fast-fail', 'ok', 'closed']"]],
h:[`Track failures and opened_at. In open state: if now − opened_at ≥ cooldown, move to half-open and try once.`,`A success in closed state resets the failure count.`],
sol:R`class Breaker:
    def __init__(self, threshold, cooldown):
        self.threshold, self.cooldown = threshold, cooldown
        self.state, self.failures, self.opened_at = "closed", 0, None

    def call(self, fn, now):
        if self.state == "open":
            if now - self.opened_at < self.cooldown:
                return "fast-fail"
            self.state = "half-open"
        try:
            result = fn()
        except Exception:
            self.failures += 1
            if self.state == "half-open" or self.failures >= self.threshold:
                self.state, self.opened_at = "open", now
            return "error"
        self.state, self.failures = "closed", 0
        return result`,
why:`Without a breaker, callers keep hammering a dead dependency, piling up threads and timeouts until they fall over too (cascading failure). Failing fast gives the dependency room to recover, and half-open probes detect recovery.`,
w:["Retrying a dead service forever makes the outage spread.","Stop calling after repeated failures; probe occasionally.",["Closed: count consecutive failures","Open: fast-fail until the cooldown ends","Half-open: one trial decides closed or open"],"The failed trial at t=30 re-opens it, so the call at 35 fast-fails until 40."]});

// ---------- hld.availability ----------
P({id:"sd25",tp:"sysd",c:"hld.availability",t:"Availability of a system",d:"E",pr:1,p:`Write <code>availability(spec)</code>. A spec is a float (one component's availability), <code>("series", [specs])</code> (all must work: multiply), or <code>("parallel", [specs])</code> (redundant, works if any works: 1 − product of failure probabilities). Return the result rounded to 6 decimals. Also write <code>downtime_minutes_per_year(a)</code> (365 days), rounded to 1 decimal.`,
sig:"availability(spec)",st:R`def availability(spec):
    pass

def downtime_minutes_per_year(a):
    pass`,
T:[["availability(('series', [0.999, 0.999]))","0.998001"],["availability(('parallel', [0.99, 0.99]))","0.9999"],["availability(('series', [0.9999, ('parallel', [0.99, 0.99]), 0.999]))","0.9988"],["downtime_minutes_per_year(0.999)","525.6"],["downtime_minutes_per_year(0.99999)","5.3"]],
h:[`Recursion: a float is a leaf; otherwise combine the children's availabilities.`],
sol:R`import math
def availability(spec):
    if isinstance(spec, (int, float)):
        return spec
    kind, parts = spec
    vals = [availability(p) for p in parts]
    if kind == "series":
        result = math.prod(vals)
    else:
        result = 1 - math.prod(1 - v for v in vals)
    return round(result, 6)

def downtime_minutes_per_year(a):
    return round((1 - a) * 365 * 24 * 60, 1)`,
why:`Chaining dependencies multiplies availabilities down (each extra 99.9% hop costs ~9 hours a year); redundancy multiplies failure probabilities down. "Three nines" is 8.8 hours of downtime a year; "five nines" is about 5 minutes.`,
w:["Assuming a system is as available as its best component.","Series multiplies uptime; parallel multiplies downtime.",["Leaf: its own availability","Series: product","Parallel: 1 − product of (1 − a)"],"Parallel assumes independent failures, and real failures (same region, same bug) often aren't."]});

// ---------- hld.ratelimit ----------
P({id:"sd26",tp:"sysd",c:"hld.ratelimit",t:"Fixed window vs sliding window log",d:"M",pr:1,p:`Write <code>limit(times, max_requests, window, algo)</code> returning a list of True/False for each request time (seconds, sorted). <b>"fixed"</b>: count requests per window [k·window, (k+1)·window). <b>"sliding"</b>: allow if fewer than max_requests <i>allowed</i> requests happened in (t − window, t]. Then the tests show the fixed window's edge burst.`,
sig:"limit(times, max_requests, window, algo)",
T:[["limit([0, 1, 2, 3], 3, 10, 'fixed')","[True, True, True, False]"],["limit([9, 9, 9, 10, 10, 10], 3, 10, 'fixed')","[True, True, True, True, True, True]"],["limit([9, 9, 9, 10, 10, 10], 3, 10, 'sliding')","[True, True, True, False, False, False]"],["limit([0, 5, 10, 15], 2, 10, 'sliding')","[True, True, True, True]"]],
h:[`Fixed: dict window_index → count. Sliding: a deque of allowed times; drop those ≤ t − window.`],
sol:R`from collections import deque
def limit(times, max_requests, window, algo):
    out = []
    if algo == "fixed":
        counts = {}
        for t in times:
            w = t // window
            ok = counts.get(w, 0) < max_requests
            if ok:
                counts[w] = counts.get(w, 0) + 1
            out.append(ok)
        return out
    log = deque()
    for t in times:
        while log and log[0] <= t - window:
            log.popleft()
        ok = len(log) < max_requests
        if ok:
            log.append(t)
        out.append(ok)
    return out`,
why:`Fixed windows are cheap (one counter) but allow 2× the limit across a window boundary (3 requests at 9 s and 3 more at 10 s). A sliding log is exact but stores every timestamp; the sliding window counter approximates it with two counters.`,
w:["A per-minute counter lets users burst double at the minute boundary.","Look back over the last window from each request.",["Fixed: count per window index","Sliding: keep allowed timestamps in the last window","Allow if under the limit"],"Only count allowed requests in the log, or rejected retries lock users out forever."]});

P({id:"sd27",tp:"sysd",c:"hld.ratelimit",t:"Sliding window counter",d:"M",pr:2,p:`The sliding window counter estimates the requests in the last window as <code>current_count + previous_count × (1 − elapsed/window)</code>, where elapsed is how far t is into the current fixed window. Write <code>SlidingCounter(limit, window)</code> with <code>allow(t)</code>: allow (and count) if the estimate is below the limit.`,
sig:"SlidingCounter(limit, window)",st:R`class SlidingCounter:
    def __init__(self, limit, window):
        pass

    def allow(self, t):
        pass`,
setup:R`def run(limit, window, times):
    s = SlidingCounter(limit, window)
    return [s.allow(t) for t in times]`,
T:[["run(3, 10, [0, 1, 2, 3])","[True, True, True, False]"],["run(3, 10, [9, 9, 9, 10, 10, 15, 19])","[True, True, True, False, False, True, True]"],["run(2, 10, [0, 0, 25, 25, 25])","[True, True, True, True, False]"]],
h:[`Track the current window index and two counts. When t moves to a new window, previous = current if it's the next window, else 0.`],
sol:R`class SlidingCounter:
    def __init__(self, limit, window):
        self.limit, self.window = limit, window
        self.win, self.cur, self.prev = 0, 0, 0

    def allow(self, t):
        w = t // self.window
        if w != self.win:
            self.prev = self.cur if w == self.win + 1 else 0
            self.cur, self.win = 0, w
        elapsed = (t % self.window) / self.window
        estimate = self.cur + self.prev * (1 - elapsed)
        if estimate < self.limit:
            self.cur += 1
            return True
        return False`,
why:`Two integers per key instead of a timestamp log, and close to exact in practice (Cloudflare reported very small error on real traffic). That's why distributed rate limiters in Redis often use it.`,
w:["The sliding log stores every request timestamp per user.","Weight the previous window's count by how much of it still overlaps.",["Roll windows when t moves into a new one","estimate = cur + prev × remaining overlap","Allow and count if below the limit"],"If more than one window passed, the previous count is 0."]});

// ---------- hld.kvstore ----------
P({id:"sd28",tp:"sysd",c:"hld.kvstore",t:"Quorum read with read repair",d:"M",pr:1,p:`A key is stored on several replicas; each replica's copy is <code>(value, version)</code> or None if missing, or the string "down" if unreachable. Write <code>quorum_read(replicas, r)</code>: if fewer than r replicas respond (not "down"), return <code>("error", replicas)</code>. Otherwise return <code>(latest_value, repaired)</code>, where latest is the highest version among responses (None if all missing), and repaired is the replica list with every responding replica set to the latest copy (down ones unchanged).`,
sig:"quorum_read(replicas, r)",
T:[["quorum_read([('a', 1), ('b', 2), None], 2)","('b', [('b', 2), ('b', 2), ('b', 2)])"],["quorum_read([('a', 1), 'down', ('b', 2)], 2)","('b', [('b', 2), 'down', ('b', 2)])"],["quorum_read(['down', 'down', ('a', 1)], 2)","('error', ['down', 'down', ('a', 1)])"],["quorum_read([None, None], 1)","(None, [None, None])"]],
h:[`Responding = items that aren't "down". latest = max of the non-None ones by version.`],
sol:R`def quorum_read(replicas, r):
    up = [x for x in replicas if x != "down"]
    if len(up) < r:
        return ("error", replicas)
    copies = [x for x in up if x is not None]
    if not copies:
        return (None, replicas)
    latest = max(copies, key=lambda c: c[1])
    repaired = [x if x == "down" else latest for x in replicas]
    return latest[0], repaired`,
why:`Dynamo-style stores read from several replicas and return the newest version, then fix stale replicas in the background (read repair). With R + W > N, every read overlaps at least one replica that has the latest write.`,
w:["Reading one replica may return stale data.","Read R replicas, take the highest version, repair the rest.",["Not enough responses → error","Pick the highest version","Overwrite stale responders with it"],"Real systems use vector clocks or timestamps to order versions, and siblings when versions conflict."]});

// ---------- hld.idgen ----------
P({id:"sd29",tp:"sysd",c:"hld.idgen",t:"Snowflake IDs",d:"M",pr:1,p:`Twitter's Snowflake packs a 64-bit ID as: 41 bits of milliseconds since a custom epoch, 10 bits of machine id, 12 bits of per-millisecond sequence. Write <code>make_id(ms, machine, seq)</code> and <code>parse_id(id)</code> → <code>(ms, machine, seq)</code>. Then write <code>Generator(machine)</code> with <code>next(ms)</code>: the sequence restarts at 0 each new millisecond and increments within the same millisecond.`,
sig:"make_id(ms, machine, seq)",st:R`def make_id(ms, machine, seq):
    pass

def parse_id(i):
    pass

class Generator:
    def __init__(self, machine):
        pass

    def next(self, ms):
        pass`,
setup:R`def gen():
    g = Generator(7)
    ids = [g.next(1000), g.next(1000), g.next(1001)]
    return [parse_id(i) for i in ids], ids == sorted(ids)`,
T:[["make_id(1, 0, 0)","4194304"],["make_id(5, 3, 2)","20983810"],["parse_id(make_id(123456789, 1023, 4095))","(123456789, 1023, 4095)"],["gen()","([(1000, 7, 0), (1000, 7, 1), (1001, 7, 0)], True)"]],
h:[`id = ms &lt;&lt; 22 | machine &lt;&lt; 12 | seq. Parse with shifts and masks: (i >> 12) & 1023, i & 4095.`],
sol:R`def make_id(ms, machine, seq):
    return (ms << 22) | (machine << 12) | seq

def parse_id(i):
    return i >> 22, (i >> 12) & 0x3FF, i & 0xFFF

class Generator:
    def __init__(self, machine):
        self.machine, self.last, self.seq = machine, -1, 0

    def next(self, ms):
        if ms == self.last:
            self.seq += 1
        else:
            self.last, self.seq = ms, 0
        return make_id(ms, self.machine, self.seq)`,
why:`Snowflake IDs are generated locally with no coordination, are unique across 1,024 machines, fit in 64 bits, and sort roughly by time (great for indexes and feeds). Edge cases: sequence overflow in one millisecond (wait for the next) and clocks moving backwards.`,
w:["A central auto-increment is a bottleneck and single point of failure; UUIDs are big and unordered.","Pack time, machine and a counter into one integer.",["Shift each field into place","Parse with shifts and masks","Sequence resets every millisecond"],"If the clock goes backwards, refuse to generate (or wait) to avoid duplicates."]});

P({id:"sd30",tp:"sysd",c:"hld.idgen",t:"Base62 short codes",d:"E",pr:1,p:`Short URLs encode a numeric id in base 62 (0–9, a–z, A–Z). Write <code>encode(n)</code> and <code>decode(s)</code>. encode(0) is "0".`,
sig:"encode(n)",st:R`ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

def encode(n):
    pass

def decode(s):
    pass`,
T:[["encode(0)","'0'"],["encode(61)","'Z'"],["encode(62)","'10'"],["encode(125)","'21'"],["decode(encode(987654321))","987654321"],["len(encode(62 ** 7 - 1))","7"]],
h:[`Repeated divmod by 62, collecting remainders, then reverse.`],
sol:R`ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

def encode(n):
    if n == 0:
        return "0"
    out = []
    while n:
        n, r = divmod(n, 62)
        out.append(ALPHABET[r])
    return "".join(reversed(out))

def decode(s):
    n = 0
    for ch in s:
        n = n * 62 + ALPHABET.index(ch)
    return n`,
why:`7 base62 characters give 62⁷ ≈ 3.5 trillion codes. Encoding sequential ids makes codes guessable; services that care shuffle the id first (or use random codes with a collision check).`,
w:["Hashing the URL and truncating risks collisions you must handle.","Encode a unique number in base 62.",["divmod by 62 repeatedly","Map remainders to characters, reverse","Decode by multiplying back"],"Special-case 0, or the loop returns an empty string."]});

// ---------- hld.geo ----------
P({id:"sd31",tp:"sysd",c:"hld.geo",t:"Geohash encoding",d:"M",pr:1,p:`Geohash interleaves bits of longitude and latitude (starting with longitude), halving each range in turn, and writes each 5 bits as a base32 character from <code>"0123456789bcdefghjkmnpqrstuvwxyz"</code>. Write <code>geohash(lat, lon, precision)</code>.`,
sig:"geohash(lat, lon, precision)",
T:[["geohash(57.64911, 10.40744, 11)","'u4pruydqqvj'"],["geohash(51.5074, -0.1278, 6)","'gcpvj0'"],["geohash(37.7749, -122.4194, 5)","'9q8yy'"],["geohash(0, 0, 1)","'s'"]],
h:[`Ranges lat [−90, 90], lon [−180, 180]. For each bit: alternate lon/lat; if the value ≥ mid, bit 1 and lower bound = mid, else bit 0 and upper = mid.`],
sol:R`BASE32 = "0123456789bcdefghjkmnpqrstuvwxyz"
def geohash(lat, lon, precision):
    lat_r, lon_r = [-90.0, 90.0], [-180.0, 180.0]
    out, bits, ch, even = [], 0, 0, True
    while len(out) < precision:
        rng, val = (lon_r, lon) if even else (lat_r, lat)
        mid = (rng[0] + rng[1]) / 2
        if val >= mid:
            ch = ch * 2 + 1
            rng[0] = mid
        else:
            ch = ch * 2
            rng[1] = mid
        even = not even
        bits += 1
        if bits == 5:
            out.append(BASE32[ch])
            bits, ch = 0, 0
    return "".join(out)`,
why:`Nearby points share a geohash prefix, so "drivers near me" becomes a prefix query on an ordinary index. The catch: points just across a cell boundary have different prefixes, so you also search the 8 neighbouring cells.`,
w:["Computing distance to every driver on each request.","Turn 2-D positions into sortable strings with shared prefixes.",["Alternate longitude and latitude bits","Each bit halves the range","Every 5 bits → one base32 character"],"Precision 6 is a cell of about 1.2 km × 0.6 km."]});

P({id:"sd32",tp:"sysd",c:"hld.geo",t:"Nearest drivers with a grid",d:"M",pr:2,p:`Bucket drivers into a grid of square cells of size <code>cell</code> (cell index = floor(x / cell), floor(y / cell)). Write <code>nearest(drivers, x, y, k, cell)</code> that searches only the rider's cell and its 8 neighbours, returning up to k driver ids sorted by distance (then id). <code>drivers</code> maps id → (x, y).`,
sig:"nearest(drivers, x, y, k, cell)",
setup:R`D = {"a": (1, 1), "b": (2, 2), "c": (9, 9), "d": (3.5, 0.5), "e": (25, 25), "f": (-1, -1)}`,
T:[["nearest(D, 2, 1, 2, 5)","['a', 'b']"],["nearest(D, 2, 1, 10, 5)","['a', 'b', 'd', 'f', 'c']"],["nearest(D, 7, 7, 1, 5)","['c']"],["nearest(D, 50, 50, 3, 5)","[]"]],
h:[`Build cell → list of ids once (in a real system the index is kept up to date as drivers move). Then look at cells (cx+dx, cy+dy) for dx, dy in −1..1.`],
sol:R`import math
def nearest(drivers, x, y, k, cell):
    grid = {}
    for d, (dx, dy) in drivers.items():
        grid.setdefault((math.floor(dx / cell), math.floor(dy / cell)), []).append(d)
    cx, cy = math.floor(x / cell), math.floor(y / cell)
    cand = []
    for i in (-1, 0, 1):
        for j in (-1, 0, 1):
            cand += grid.get((cx + i, cy + j), [])
    dist = lambda d: math.hypot(drivers[d][0] - x, drivers[d][1] - y)
    return sorted(cand, key=lambda d: (dist(d), d))[:k]`,
why:`Grids, geohashes, quadtrees and Uber's H3 hexagons all answer "what's near me?" by looking at a few cells instead of every object. The 3×3 neighbourhood handles riders near a cell edge.`,
w:["Scanning millions of drivers per request.","Index drivers by grid cell; search nearby cells only.",["Bucket drivers by cell","Collect the 3×3 block around the rider","Sort candidates by distance, take k"],"If too few candidates are found, widen the search ring."]});

// ---------- hld.cqrs ----------
P({id:"sd33",tp:"sysd",c:"hld.cqrs",t:"Event sourcing: rebuild state",d:"M",pr:1,p:`An account's state is never stored directly, only its events: <code>("opened", amount)</code>, <code>("deposited", amount)</code>, <code>("withdrew", amount)</code>, <code>("closed", None)</code>. Write <code>replay(events, upto=None)</code> returning <code>{"balance": ..., "open": bool, "txns": count of deposits and withdrawals}</code> after the first <code>upto</code> events (all if None). Also write <code>projection(streams)</code>: given account → events, return a read model list of <code>(account, balance)</code> for open accounts, sorted by balance descending.`,
sig:"replay(events, upto=None)",st:R`def replay(events, upto=None):
    pass

def projection(streams):
    pass`,
setup:R`EV = [("opened", 100), ("deposited", 50), ("withdrew", 30), ("deposited", 5), ("closed", None)]
S = {"a": EV, "b": [("opened", 10), ("deposited", 500)], "c": [("opened", 70)]}`,
T:[["replay(EV)","{'balance': 125, 'open': False, 'txns': 3}"],["replay(EV, upto=3)","{'balance': 120, 'open': True, 'txns': 2}"],["replay([])","{'balance': 0, 'open': False, 'txns': 0}"],["projection(S)","[('b', 510), ('c', 70)]"]],
h:[`Fold over events with a small state dict.`],
sol:R`def replay(events, upto=None):
    s = {"balance": 0, "open": False, "txns": 0}
    for kind, amount in events[:upto]:
        if kind == "opened":
            s["open"], s["balance"] = True, amount
        elif kind == "deposited":
            s["balance"] += amount
            s["txns"] += 1
        elif kind == "withdrew":
            s["balance"] -= amount
            s["txns"] += 1
        elif kind == "closed":
            s["open"] = False
    return s

def projection(streams):
    rows = []
    for acct, events in streams.items():
        s = replay(events)
        if s["open"]:
            rows.append((acct, s["balance"]))
    return sorted(rows, key=lambda r: -r[1])`,
why:`Events are the source of truth: you get a full audit log, can rebuild state as of any point in time (upto), and can build new read models (projections) later by replaying history. CQRS keeps those read models separate from the write side, each optimised for its job.`,
w:["Storing only the current balance loses how it got there.","Store the events; derive state by replaying them.",["Fold events into state","Stop after upto events for time travel","Projections are just other folds"],"Long streams get slow to replay, so take periodic snapshots."]});

// ---------- hld.metrics ----------
P({id:"sd34",tp:"sysd",c:"hld.metrics",t:"Percentiles and error budgets",d:"M",pr:1,p:`Write <code>percentile(values, p)</code> using the nearest-rank method (the value at rank ceil(p/100 × n) in sorted order). Then <code>slo_report(latencies_ms, errors, slo_ms, target)</code>: a request is good if it didn't error and was faster than slo_ms (<code>errors</code> is a parallel list of booleans). Return <code>{"p50", "p99", "good_ratio" (4 decimals), "budget_left" (fraction of the error budget remaining, 2 decimals; negative if blown)}</code>. The budget is 1 − target.`,
sig:"percentile(values, p)",st:R`def percentile(values, p):
    pass

def slo_report(latencies_ms, errors, slo_ms, target):
    pass`,
setup:R`LAT = list(range(1, 101))
ERR = [False] * 99 + [True]`,
T:[["percentile([15, 20, 35, 40, 50], 30)","20"],["percentile(LAT, 99)","99"],["slo_report(LAT, ERR, 96, 0.95)","{'p50': 50, 'p99': 99, 'good_ratio': 0.95, 'budget_left': 0.0}"],["slo_report(LAT, [False] * 100, 200, 0.99)","{'p50': 50, 'p99': 99, 'good_ratio': 1.0, 'budget_left': 1.0}"],["slo_report(LAT, ERR, 50, 0.9)['budget_left']","-4.1"]],
h:[`budget_left = 1 − (bad_ratio / (1 − target)).`],
sol:R`import math
def percentile(values, p):
    s = sorted(values)
    return s[max(0, math.ceil(p / 100 * len(s)) - 1)]

def slo_report(latencies_ms, errors, slo_ms, target):
    good = sum(1 for l, e in zip(latencies_ms, errors) if not e and l < slo_ms)
    ratio = good / len(latencies_ms)
    budget = 1 - target
    return {"p50": percentile(latencies_ms, 50), "p99": percentile(latencies_ms, 99),
            "good_ratio": round(ratio, 4), "budget_left": round(1 - (1 - ratio) / budget, 2)}`,
why:`Averages hide the slow tail that users actually feel; p99 shows it. SLOs turn "is it reliable enough?" into a number, and the error budget tells you when to slow feature work and fix reliability.`,
w:["Reporting average latency hides the users stuck at 2 seconds.","Track percentiles and the share of good requests against a target.",["Nearest-rank percentile on sorted values","Good = no error and under the threshold","budget used = bad ratio / allowed bad ratio"],"You can't average percentiles across servers; merge histograms instead."]});

// ---------- hld.bloom ----------
P({id:"sd35",tp:"sysd",c:"hld.bloom",t:"Build a Bloom filter",d:"M",pr:1,p:`Write <code>Bloom(m, k)</code>: an array of m bits and k hash functions, where hash i of an item is <code>h(f"{i}:{item}") % m</code>. <code>add(item)</code> sets k bits; <code>might_contain(item)</code> returns True if all k bits are set ("maybe") and False if any is clear ("definitely not").`,
sig:"Bloom(m, k)",st:R`class Bloom:
    def __init__(self, m, k):
        pass`,
setup:SD_H+R`
def fp_rate(m, k, n):
    b = Bloom(m, k)
    for i in range(n):
        b.add(f"in{i}")
    assert all(b.might_contain(f"in{i}") for i in range(n))
    fps = sum(b.might_contain(f"out{i}") for i in range(2000))
    return fps / 2000`,
T:[["fp_rate(10000, 7, 1000) < 0.03","True"],["fp_rate(1000, 3, 1000) > 0.3","True"],["Bloom(64, 3).might_contain('x')","False"],["(lambda b: (b.add('cat'), b.might_contain('cat'))[1])(Bloom(64, 3))","True"]],
h:[`A list of m booleans (or an int used as a bit set). Positions for an item: [h(f"{i}:{item}") % m for i in range(k)].`],
sol:R`class Bloom:
    def __init__(self, m, k):
        self.m, self.k = m, k
        self.bits = [False] * m

    def _pos(self, item):
        return [h(f"{i}:{item}") % self.m for i in range(self.k)]

    def add(self, item):
        for p in self._pos(item):
            self.bits[p] = True

    def might_contain(self, item):
        return all(self.bits[p] for p in self._pos(item))`,
why:`A Bloom filter answers "have I seen this?" in a few bits per item with no false negatives. Databases (Cassandra, RocksDB) check one before reading an SSTable from disk; crawlers use them for visited URLs. Too small an array makes false positives common, as the second test shows.`,
w:["A set of a billion URLs needs gigabytes of RAM.","Hash each item to k bits; check all k.",["k positions per item","add sets them","Contains if all are set (maybe), else definitely not"],"You can't delete from a plain Bloom filter (a counting Bloom filter can)."]});

P({id:"sd36",tp:"sysd",c:"hld.bloom",t:"Count-Min sketch for heavy hitters",d:"M",pr:2,p:`Write <code>CountMin(width, depth)</code>: depth rows of width counters; row i hashes an item to <code>h(f"{i}:{item}") % width</code>. <code>add(item, n=1)</code> increments one counter per row; <code>estimate(item)</code> returns the minimum of its counters. Estimates are never below the true count.`,
sig:"CountMin(width, depth)",st:R`class CountMin:
    def __init__(self, width, depth):
        pass`,
setup:SD_H+R`
def check():
    cm = CountMin(200, 4)
    true = {}
    for i in range(3000):
        item = f"x{i % 50}" if i % 3 else "hot"
        cm.add(item)
        true[item] = true.get(item, 0) + 1
    never_under = all(cm.estimate(k) >= v for k, v in true.items())
    return never_under, cm.estimate("hot"), cm.estimate("x7") - true["x7"] < 60`,
T:[["check()","(True, 1000, True)"],["CountMin(10, 2).estimate('a')","0"],["(lambda c: (c.add('a', 5), c.add('a'), c.estimate('a'))[2])(CountMin(10, 3))","6"]],
h:[`A list of lists of zeros. Each row uses its own hash, so collisions differ between rows and the minimum is the least inflated.`],
sol:R`class CountMin:
    def __init__(self, width, depth):
        self.w, self.d = width, depth
        self.rows = [[0] * width for _ in range(depth)]

    def add(self, item, n=1):
        for i in range(self.d):
            self.rows[i][h(f"{i}:{item}") % self.w] += n

    def estimate(self, item):
        return min(self.rows[i][h(f"{i}:{item}") % self.w] for i in range(self.d))`,
why:`Counting every distinct key in a high-volume stream (search queries, IPs) takes unbounded memory. Count-Min uses fixed memory and slightly overestimates; combined with a small heap it finds the top-k heavy hitters.`,
w:["A dict of counts for billions of distinct items.","Several small hashed counter arrays; take the minimum.",["depth rows × width counters","add increments one counter per row","estimate = min over rows"],"Collisions only add, so the estimate is an upper bound."]});

// ---------- practice sets ----------
PRAC("hld.intro", {x:[["Run the framework on a small problem", "Spend 10 minutes outlining \"Design Pastebin\" using the interview framework: requirements, estimates, API, data model, high-level design, deep dives. Write bullet points only.", "<b>Requirements:</b> create a paste (text up to 10 MB), get it by short URL, optional expiry, optional private; non-functional: high availability for reads, low latency, 10:1 read/write. <b>Estimates:</b> 1M new pastes/day ≈ 12 writes/s, 120 reads/s; average 10 KB → 10 GB/day, ~18 TB over 5 years. <b>API:</b> POST /pastes {content, expires_in} → {key}; GET /pastes/{key}. <b>Data:</b> metadata table (key, created, expires_at, size, owner) in SQL; content in object storage (S3) under the key. <b>Design:</b> clients → load balancer → stateless app servers → metadata DB + object store; CDN/cache in front of popular pastes. <b>Keys:</b> base62 of an ID from a key-generation service, or random 7 chars with a collision check. <b>Deep dives:</b> expiry via a cleanup job or object lifecycle rules, rate limiting creation, caching hot pastes, abuse scanning."]], q:[
["What steps do you follow in a system design interview?", "Clarify functional and non-functional requirements and scale, estimate load and storage, define the API, sketch the data model, draw the high-level architecture, then deep-dive into the hardest parts (scaling, consistency, failure handling) and discuss trade-offs and bottlenecks."],
["Functional vs non-functional requirements? Give examples for a chat app.", "Functional: what it does (send messages, group chats, read receipts, history). Non-functional: how well (latency under 200 ms, 99.99% availability, messages never lost, ordering per conversation, scale to 100M users, end-to-end encryption)."],
["Why clarify requirements before designing?", "Because the right design depends on them: 1,000 users vs 100 million, strong vs eventual consistency, read-heavy vs write-heavy. Asking also shows judgement, and it stops you solving the wrong problem for 40 minutes."],
["How do you handle not knowing a specific technology the interviewer mentions?", "Say so, then reason from first principles about what it must do (\"I haven't used Cassandra, but as a wide-column store it likely partitions by key and favours writes...\"). Interviewers value reasoning over trivia."],
["What makes a system design answer stand out?", "Driving the conversation, quantifying with estimates, explicit trade-offs (\"this gives us X at the cost of Y\"), handling failure modes, and going deep on one or two components rather than naming twenty technologies."],
]});
PRAC("hld.estimation", {x:[["Estimate a photo-sharing service", "Estimate for an Instagram-like app with 500M daily active users: uploads per second, storage per year (photos ~2 MB, 3 sizes stored), feed reads per second, and outgoing bandwidth. State your assumptions.", "Assume 10% of users upload 1 photo a day: 50M photos/day ≈ 580 uploads/s (peak ~1,200). Storage: 2 MB original + ~0.5 MB for two smaller sizes ≈ 2.5 MB × 50M = 125 TB/day ≈ 45 PB/year (plus replication ×3). Feed: each user opens the feed 10 times/day, 20 photos each: 500M × 10 = 5B feed loads/day ≈ 58,000/s (peak ~120,000). Bandwidth: 5B × 20 photos × ~200 KB thumbnails = 20 PB/day ≈ 1.85 Tbit/s average, so a CDN is mandatory. Conclusions: object storage with lifecycle tiers, CDN, feed precomputation, heavy caching."]], q:[
["What numbers should you know for estimation?", "Seconds per day ≈ 86,400 (~10⁵). Powers of two: 2¹⁰ ≈ 10³ (KB), 2²⁰ ≈ 10⁶ (MB), 2³⁰ ≈ 10⁹ (GB). Latency: memory ~100 ns, SSD read ~100 µs, same-datacentre round trip ~0.5 ms, cross-continent ~100 ms. A single server handles thousands to tens of thousands of simple requests per second."],
["Convert 1 billion requests per day into requests per second.", "10⁹ / 86,400 ≈ 11,600 per second on average; plan for a peak of 2–3×, so roughly 25,000–35,000 per second."],
["Why plan for peak rather than average traffic?", "Traffic is bursty (time of day, events, launches). A system sized for the average falls over during the evening peak. A common rule of thumb is peak = 2–3× average, or more for event-driven products."],
["How precise should estimates be in an interview?", "Order of magnitude. Round aggressively (86,400 → 100,000) and state assumptions. The goal is to decide the architecture: does this fit on one machine? Do we need sharding? Is bandwidth the bottleneck?"],
["What should you estimate besides QPS and storage?", "Bandwidth (in and out), memory for caching (the hot 20% of data), number of servers, and growth over time. Sometimes connections (e.g. millions of concurrent WebSockets)."],
]});
PRAC("hld.scaling", {q:[
["Vertical vs horizontal scaling: pros and cons?", "Vertical (a bigger machine): simple, no code changes, but has a ceiling, gets expensive and is a single point of failure. Horizontal (more machines): near-unlimited and fault-tolerant, but needs load balancing, stateless services and distributed data."],
["What does stateless mean, and why does it matter for scaling?", "A stateless server keeps nothing between requests that another server couldn't handle; state lives in databases, caches or tokens. Then any server can serve any request, so you can add, remove or replace servers freely."],
["Where can session state go in a horizontally scaled web app?", "A shared store like Redis or a database, or the client itself in a signed token (JWT) or cookie. Sticky sessions on the load balancer work but break when that server dies or you scale down."],
["What usually becomes the bottleneck after you scale the web tier?", "The database. Next steps: caching, read replicas, connection pooling, query and index tuning, then splitting by feature or sharding."],
["What is autoscaling, and what metric should drive it?", "Automatically adding or removing instances based on load. Use a metric that tracks saturation: CPU, request rate per instance, queue depth or latency. Configure cooldowns to avoid flapping, and remember new instances take time to start."],
]});
PRAC("hld.lb", {q:[
["L4 vs L7 load balancing?", "L4 balances TCP/UDP connections by IP and port without reading the payload: fast and protocol-agnostic. L7 understands HTTP, so it can route by path, host or header, terminate TLS, retry, and add headers, at more CPU cost."],
["Name four load balancing algorithms and when each fits.", "Round robin (uniform servers and requests), weighted round robin (servers of different sizes), least connections (requests of very different durations), consistent hashing on a key (cache affinity, sticky routing). Plus random-of-two-choices, which is simple and very effective."],
["How does a load balancer know a server is unhealthy?", "Health checks: periodic requests to an endpoint like /health; after N failures the server leaves the pool and returns after M successes. Passive checks also watch real traffic for errors and timeouts."],
["How do you avoid the load balancer itself being a single point of failure?", "Run several in active-passive or active-active pairs with a floating IP (VRRP/keepalived), use DNS with multiple addresses, anycast, or a managed cloud load balancer that is redundant internally."],
["What's connection draining?", "When removing a server, stop sending it new requests but let in-flight requests finish (up to a timeout) before shutting it down, so deployments don't drop requests."],
]});
PRAC("hld.caching", {lc:["lru-cache","lfu-cache"], q:[
["Cache-aside vs write-through vs write-back?", "Cache-aside: the app reads the cache, loads from the database on a miss, and invalidates on write; the most common. Write-through: writes go to the cache and database together; always fresh, slower writes. Write-back: writes go to the cache and are flushed later; fast, but data is lost if the cache dies."],
["What is a cache stampede (thundering herd), and how do you prevent it?", "When a hot key expires, thousands of requests miss at once and all hit the database. Fixes: one request recomputes while others wait (a lock or request coalescing), refresh before expiry, add random jitter to TTLs, or serve stale data while refreshing."],
["Why is cache invalidation hard?", "You must update or delete every cached copy whenever the source changes, across many servers, with races between reads and writes. Deleting on write plus TTLs is the usual pragmatic answer."],
["What should you cache, and where?", "Data that's read often, changes rarely and is expensive to compute. Layers: browser, CDN, reverse proxy, application cache (Redis/Memcached), database buffer cache. Don't cache per-user data in shared caches without the user in the key."],
["How do you handle a hot key that one cache node can't serve alone?", "Replicate it to several nodes or keys (key#1…key#N, picked randomly), keep a small in-process cache on the app servers, or put it behind a CDN."],
]});
PRAC("hld.cdn", {q:[
["What does a CDN do, and what does it improve?", "Caches content on edge servers close to users. It lowers latency (shorter distance), offloads traffic from your origin, absorbs spikes and DDoS attacks, and can terminate TLS near users."],
["Push vs pull CDN?", "Pull: edges fetch from the origin on the first request and cache it (simple, common). Push: you upload content to the CDN ahead of time (good for large, predictable files like video releases)."],
["How do you update a file that's cached on a CDN for a year?", "Use versioned or hashed filenames (app.3f9a1c.js) so new deploys get new URLs, and keep long cache lifetimes. Purging works but is slower and costs requests."],
["Which HTTP headers control CDN caching?", "Cache-Control (max-age, s-maxage for shared caches, no-store, private, stale-while-revalidate), ETag/Last-Modified for revalidation, and Vary for responses that differ by header (like Accept-Encoding)."],
["Can CDNs help with dynamic content?", "Yes: caching API responses briefly, edge compute (Cloudflare Workers, Lambda@Edge), faster TLS and TCP termination near users, and optimised routes back to the origin."],
]});
PRAC("hld.sqlnosql", {x:[["Choose databases for a product", "For a food delivery app, choose a database for each: user accounts and orders, the restaurant menu catalogue, real-time driver locations, order status events for analytics, and search over restaurants. Justify each choice.", "Accounts and orders: relational (PostgreSQL), because of transactions across orders and payments, constraints and joins. Menu catalogue: relational with JSONB, or a document store, since menus are nested and vary by restaurant, and are read-heavy behind a cache. Driver locations: an in-memory store with geo support (Redis GEO), since data is tiny, updated every few seconds, and losing a few updates is fine. Order events for analytics: an event stream (Kafka) into a columnar warehouse (BigQuery, ClickHouse) for aggregations. Search: Elasticsearch/OpenSearch fed from the main database via change data capture, for full-text and filtering."]], q:[
["When would you choose a relational database?", "When data is structured with relationships, you need transactions and constraints (money, inventory, orders), ad-hoc queries and joins. PostgreSQL is a strong default for most applications."],
["Name the main NoSQL families with an example of each.", "Key-value (Redis, DynamoDB): fast lookups by key. Document (MongoDB): flexible JSON documents. Wide-column (Cassandra, Bigtable): huge write-heavy datasets partitioned by key. Graph (Neo4j): relationship-heavy queries. Plus search engines and time-series databases."],
["Is \"NoSQL scales and SQL doesn't\" true?", "No. Relational databases scale a long way with replicas, partitioning and good indexing, and distributed SQL databases (Spanner, CockroachDB) scale horizontally. NoSQL systems trade query flexibility and sometimes consistency for easy partitioning."],
["What does schema-less really mean?", "The database doesn't enforce a schema, so the application does, implicitly. You still have a schema; it's just spread through code and harder to migrate. Schema-on-read vs schema-on-write."],
["What's polyglot persistence?", "Using different databases for different needs in one system: Postgres for transactions, Redis for caching, Elasticsearch for search, a warehouse for analytics. Powerful, but every extra store adds operational cost and data-sync work."],
]});
PRAC("hld.datamodel", {q:[
["How do you start a data model in a system design interview?", "List the core entities and their relationships, then the main access patterns (queries with their frequency and latency needs). Choose keys and indexes for those patterns, and decide where to denormalise."],
["When would you denormalise?", "When a read-heavy query needs data from several tables and joins are too slow or impossible (across shards or in NoSQL): store a copy, like the author's name on each post or a precomputed follower count, and accept the work of keeping copies in sync."],
["How would you model followers on a social network?", "A follows table (follower_id, followee_id, created_at) with indexes both ways: who I follow, and who follows me. At huge scale, shard by user id and keep both directions as separate tables; cache counts."],
["How do you store large binary data like images?", "In object storage (S3, GCS), with only metadata (key, size, owner, content type) in the database. Databases are bad at serving large blobs."],
["What's a partition key, and how do you choose one?", "The key that decides which partition or shard holds a row. Choose one that spreads load evenly (high cardinality, no hot values) and keeps rows queried together on the same partition (like user_id for a user's messages)."],
]});
PRAC("hld.sharding", {q:[
["Range vs hash vs directory-based sharding?", "Range: shards by key ranges, good for range scans, prone to hot spots (recent dates). Hash: spreads keys evenly, loses range queries. Directory: a lookup service maps keys to shards, most flexible, but the directory must be fast and highly available."],
["What problems does sharding introduce?", "Cross-shard queries and joins, cross-shard transactions, rebalancing when adding shards, hot shards, harder unique constraints and auto-increment ids, and operational complexity (backups, schema changes on every shard)."],
["How do you handle a celebrity user whose data overwhelms one shard?", "Split their data by adding a suffix to the key (user#1…user#N) across shards, give them a dedicated shard, cache their reads aggressively, and for feeds use fan-out on read for celebrities instead of fan-out on write."],
["Partitioning vs sharding vs replication?", "Partitioning splits data into pieces (in one database or across machines). Sharding usually means partitions on different machines. Replication copies the same data to several machines for availability and read scaling. Real systems do both."],
["How would you reshard a live system?", "Use many logical shards mapped onto fewer physical machines so you move whole logical shards; or use consistent hashing. Copy data to the new location, dual-write or replay a change stream until caught up, switch reads, then switch writes, and verify."],
]});
PRAC("hld.replication", {q:[
["Leader-follower vs multi-leader vs leaderless replication?", "Leader-follower: all writes go to one leader and stream to followers; simple, but the leader is a bottleneck. Multi-leader: several leaders (one per region) accept writes, with conflict resolution. Leaderless (Dynamo, Cassandra): clients write to several replicas, using quorums and read repair."],
["Synchronous vs asynchronous replication?", "Synchronous: the write is acknowledged after followers confirm, so there's no data loss on failover but writes are slower and stall if a follower is down. Asynchronous: acknowledged immediately, so it's fast but recent writes can be lost if the leader dies. Semi-synchronous waits for one follower."],
["What is replication lag, and what anomalies does it cause?", "The delay before followers apply a write. Users may not see their own updates (read-your-writes), see data go back in time between replicas (monotonic reads), or see an answer before its question (consistent prefix)."],
["What happens during leader failover, and what can go wrong?", "Followers detect the leader is down, one is promoted, and clients are redirected. Risks: losing un-replicated writes, split brain (two leaders accepting writes), and timeouts too short (needless failovers) or too long (long outages)."],
["How do you resolve conflicts in multi-leader replication?", "Last write wins (simple, loses data), merging values (CRDTs), keeping both versions for the application or user to resolve, or avoiding conflicts by routing each record's writes to one leader."],
]});
PRAC("hld.consistenthash", {q:[
["What problem does consistent hashing solve?", "With hash mod N, changing N remaps almost every key, causing a cache miss storm or massive data migration. With consistent hashing, adding or removing a node moves only about 1/N of the keys."],
["How does the hash ring work?", "Nodes and keys are hashed onto the same circular space. Each key belongs to the first node clockwise from its position. Adding a node takes over keys only from its clockwise neighbour."],
["Why use virtual nodes?", "With one point per node, ranges are uneven and a removed node dumps all its load on one neighbour. Many points per node even out the load, spread failover across many nodes, and allow weighting (bigger machines get more points)."],
["Where is consistent hashing used?", "Dynamo, Cassandra and Riak for partitioning; Memcached client libraries; load balancers for cache affinity (Maglev, Envoy's ring hash); CDNs mapping content to edge servers."],
["Name an alternative to the ring.", "Rendezvous (highest random weight) hashing: for each key, score every node with hash(key, node) and pick the highest. It's simple with even distribution, but O(N) per lookup. Jump consistent hash is another, fast option for numbered buckets."],
]});
PRAC("hld.cap", {x:[["Choose C or A per feature", "For an e-commerce site split across two regions, decide what each feature should do during a network partition between the regions: product catalogue browsing, shopping cart, inventory for limited-stock items, payments, user reviews. Justify each.", "<b>Catalogue:</b> AP: serve possibly stale product data from the local region; a slightly old description or price display is acceptable (re-check the price at checkout). <b>Cart:</b> AP: accept adds and removes locally and merge carts when the partition heals (union of items, as Amazon's Dynamo did). <b>Limited-stock inventory:</b> CP: only the region owning that item's inventory may decrement it, so the other region rejects or queues purchases rather than overselling. <b>Payments:</b> CP: never risk double charges or lost money; fail the operation and ask the user to retry. <b>Reviews:</b> AP: accept locally and replicate later; ordering and short delays don't matter. The point: CAP is chosen per operation, not per system."]], q:[
["State the CAP theorem precisely.", "When a network partition happens, a distributed system must choose between consistency (every read sees the latest write or errors) and availability (every request gets a non-error response). Without partitions, you can have both."],
["Why is \"pick two of three\" misleading?", "Partitions aren't optional in distributed systems, so the real choice is C or A during a partition. And both C and A come in degrees; most systems make different choices for different operations."],
["What does PACELC add?", "If there's a Partition, choose Availability or Consistency; Else (normal operation), choose Latency or Consistency. Even without failures, stronger consistency costs latency because replicas must coordinate."],
["Classify a bank ledger, a shopping cart and a social media like-counter.", "Bank ledger: CP, so refuse writes rather than allow inconsistent balances. Shopping cart: AP, so accept adds during a partition and merge later (Amazon's Dynamo motivation). Like-counter: AP, since an approximate count is fine."],
["Give examples of CP and AP systems.", "CP: ZooKeeper, etcd, HBase, Spanner (minority partitions can't write). AP: Cassandra and DynamoDB in their default modes, DNS, CouchDB. Many databases are tunable per query (quorum levels)."],
]});
PRAC("hld.queues", {q:[
["Why add a message queue between services?", "To decouple producers and consumers (they can scale, deploy and fail independently), absorb bursts, retry failed work, and move slow tasks (emails, video encoding) off the request path."],
["At-most-once vs at-least-once vs exactly-once delivery?", "At-most-once: may lose messages, never duplicates (acknowledge before processing). At-least-once: never loses, may duplicate (acknowledge after processing); the usual choice. Exactly-once: possible only within specific systems, or effectively via idempotent consumers."],
["What is a dead-letter queue?", "Where messages go after failing processing N times, so a poison message doesn't block the queue forever. You alert on it, inspect, fix the bug and replay."],
["Queue vs pub/sub vs log (Kafka)?", "Queue (SQS, RabbitMQ): each message is processed by one consumer and removed. Pub/sub: each message goes to every subscriber. Log (Kafka): messages are retained in order and consumers track their own position, so you can replay and have many independent readers."],
["How do you preserve ordering in a queue system?", "Route related messages to the same partition or message group by key (user_id) and process each partition with a single consumer. Global ordering across everything doesn't scale."],
]});
PRAC("hld.kafka", {q:[
["Explain topics, partitions, offsets and consumer groups.", "A topic is a named log split into partitions, each an ordered append-only sequence where each message has an offset. A consumer group shares a topic's partitions among its members (each partition goes to one member) and commits offsets to track progress. Different groups read independently."],
["How does Kafka achieve high throughput?", "Sequential disk writes and reads, OS page cache, zero-copy transfer from disk to network, batching and compression, and parallelism through partitions spread across brokers."],
["How does Kafka handle broker failures?", "Each partition is replicated to several brokers with one leader. Followers in sync (the ISR) can take over. With acks=all and min.insync.replicas ≥ 2, acknowledged writes survive a broker failure."],
["What is consumer rebalancing, and why can it hurt?", "When consumers join, leave or crash, partitions are reassigned. Processing pauses during the rebalance, and in-flight work may be redone. Cooperative rebalancing and static membership reduce the disruption."],
["When would you not use Kafka?", "For small-scale task queues with per-message acknowledgement, delays and priorities (RabbitMQ or SQS fit better), request/response communication, or when the operational cost outweighs the need for replayable, high-throughput streams."],
]});
PRAC("hld.api", {q:[
["REST vs GraphQL vs gRPC: when would you choose each?", "REST: public APIs and simple CRUD, cacheable over HTTP, widely understood. GraphQL: clients with varied data needs (mobile and web) that want exactly the fields they need in one request. gRPC: internal service-to-service calls needing speed, strict schemas (protobuf) and streaming."],
["How do you version an API?", "In the URL (/v1/orders), a header (Accept: application/vnd.x.v2+json), or by evolving compatibly: only add optional fields, never remove or repurpose them. Deprecate old versions with notice and usage tracking."],
["Which HTTP methods are idempotent, and why does it matter?", "GET, PUT, DELETE, HEAD and OPTIONS are idempotent; POST and PATCH generally aren't. Idempotent requests can be retried safely after timeouts; for POST, use idempotency keys."],
["Design the endpoints for a simple to-do API.", "GET /todos?status=open&cursor=… (list, paginated), POST /todos (create, 201 with Location), GET /todos/{id}, PATCH /todos/{id} (partial update), DELETE /todos/{id} (204). Use proper status codes: 400 for validation, 404 missing, 409 conflicts, 429 rate limited."],
["Offset vs cursor pagination?", "Offset (?page=50) is simple and allows jumping to a page, but it's slow for deep pages and unstable when data changes. Cursor (?after=opaque) is fast at any depth and stable, but only goes forward and back."],
]});
PRAC("hld.realtime", {q:[
["Compare short polling, long polling, SSE and WebSockets.", "Short polling: repeated requests on a timer; simple but wasteful and laggy. Long polling: the server holds the request until data arrives; near real-time over plain HTTP. SSE: a one-way server-to-client stream over HTTP with automatic reconnection. WebSockets: full-duplex persistent connections, best for chat and games."],
["How do you scale WebSocket servers to millions of connections?", "Many connection servers holding sockets, a registry of which server holds each user's connection (Redis), and a pub/sub layer to route messages to the right server. Tune file descriptor and memory limits, and drain connections on deploys."],
["How does a message reach a user connected to a different server?", "The sender's server publishes to a channel for the recipient (Redis pub/sub, Kafka, or a direct call using the connection registry); the server holding the recipient's socket receives and pushes it."],
["What happens when a WebSocket client disconnects and reconnects?", "The client reconnects with backoff and sends the last message id or timestamp it saw; the server replays missed messages from storage. Heartbeats (pings) detect dead connections."],
["When is SSE better than WebSockets?", "For one-way updates (notifications, live scores, streaming LLM tokens): it's plain HTTP, works through proxies, reconnects automatically and supports resuming with Last-Event-ID."],
]});
PRAC("hld.blob", {q:[
["Why store files in object storage instead of a database or local disk?", "Object storage (S3, GCS) is cheap, practically unlimited, durable (11 nines through replication or erasure coding), serves files over HTTP and works with CDNs. Databases get bloated by blobs, and local disks don't survive server replacement."],
["How do pre-signed URLs work, and why use them?", "Your server signs a time-limited URL granting permission to upload or download one specific object. Clients then transfer directly to object storage, so large files never pass through your servers."],
["How would you design upload of a 10 GB video?", "Multipart upload: split into parts, upload in parallel with pre-signed URLs, retry failed parts, resume after interruptions, then complete the upload. Afterwards an event triggers processing (transcoding, thumbnails)."],
["What are storage classes and lifecycle rules?", "Tiers with different cost and access speed (S3 Standard, Infrequent Access, Glacier). Lifecycle rules move objects to cheaper tiers after N days or delete them, which matters for logs and old media."],
["How do you avoid storing the same file twice?", "Content-addressed storage: name objects by a hash of their content (SHA-256). Before uploading, check whether the hash exists; if so, just reference it. Dropbox-style systems do this per chunk."],
]});
PRAC("hld.search", {q:[
["What is an inverted index?", "A map from each term to the list of documents (and positions) containing it. A query looks up each term's posting list and intersects or merges them, instead of scanning every document."],
["How does relevance ranking work at a high level?", "Score documents by how often query terms appear (term frequency), discounted by how common the term is across documents (inverse document frequency); BM25 is the standard formula. Then combine with signals like freshness, popularity and personalisation, often with a learned ranking model."],
["How do you keep a search index in sync with the main database?", "Change data capture (Debezium reading the database log into Kafka) or publishing events on write, then consumers update the search index. Accept seconds of delay; rebuild from scratch periodically to fix drift."],
["How does Elasticsearch scale?", "An index is split into shards spread across nodes, each with replicas. A query goes to all shards in parallel and results are merged. Shard count is fixed at creation, so plan for growth, or use rollover indices for time-based data."],
["What's the difference between keyword search and vector (semantic) search?", "Keyword search matches terms exactly (with stemming and synonyms). Vector search embeds queries and documents as vectors and finds the nearest ones, matching meaning even without shared words. Hybrid search combines both."],
]});
PRAC("hld.microservices", {q:[
["When should you choose microservices over a monolith?", "When many teams need to deploy independently, parts of the system have very different scaling or reliability needs, and you have the operational maturity (CI/CD, monitoring, on-call) to run many services. Most products should start as a well-structured modular monolith."],
["What new problems do microservices introduce?", "Network calls that fail and add latency, distributed transactions, data consistency across services, harder debugging (needs tracing), versioning between services, many deployments to operate, and the risk of a distributed monolith where everything must deploy together."],
["How should microservices communicate?", "Synchronously (REST/gRPC) when the caller needs an immediate answer; asynchronously (events, queues) to decouple and absorb load. Prefer async for side effects, and protect sync calls with timeouts, retries with backoff, and circuit breakers."],
["What does \"database per service\" mean, and how do you query across services?", "Each service owns its data and others access it only through its API or events. Cross-service views are built by composing API calls, or by building a read model from events (CQRS)."],
["What's a service mesh?", "Infrastructure (sidecar proxies like Envoy, managed by Istio or Linkerd) that handles service-to-service concerns: mTLS, retries, timeouts, load balancing and telemetry, without changing application code."],
]});
PRAC("hld.availability", {q:[
["What does 99.9% vs 99.99% availability mean in downtime?", "99.9% allows about 8.8 hours of downtime a year (43 minutes a month); 99.99% about 53 minutes a year (4.3 minutes a month); 99.999% about 5 minutes a year."],
["How do you eliminate single points of failure?", "Redundancy at every layer: multiple instances behind load balancers, replicated databases with automatic failover, multiple availability zones (and regions for critical systems), redundant network paths, and no single human with critical knowledge."],
["What are the main fault-tolerance patterns?", "Timeouts, retries with exponential backoff and jitter, circuit breakers, bulkheads (isolating resources so one failure doesn't consume everything), fallbacks and graceful degradation, load shedding, and idempotency so retries are safe."],
["Active-active vs active-passive?", "Active-active: all sites serve traffic, so capacity is used and failover is fast, but data sync and conflicts are harder. Active-passive: a standby takes over on failure, which is simpler but wastes capacity, and failover takes longer and is often less tested."],
["What are RTO and RPO?", "Recovery time objective: how long the system can be down after a disaster. Recovery point objective: how much data you can afford to lose (time since the last backup or replication point). They drive backup and replication design."],
]});
PRAC("hld.ratelimit", {q:[
["Why rate limit an API?", "To protect services from overload and abuse (scraping, brute force, DDoS), ensure fair use between customers, control costs, and enforce plan quotas."],
["Compare token bucket and leaky bucket.", "Token bucket: tokens accumulate up to a capacity and each request spends one, so bursts are allowed up to capacity. Leaky bucket: requests enter a queue that drains at a fixed rate, smoothing output but adding delay; or as a meter, rejecting overflow."],
["Where should rate limiting happen?", "At the edge (API gateway or load balancer) for coarse protection, plus in services for finer, business-aware limits (per user, per endpoint, per tenant). Clients should also limit themselves and back off."],
["What should the client do when rate limited?", "Respect HTTP 429 and the Retry-After header, back off exponentially with jitter, and avoid retry storms. Well-behaved SDKs do this automatically."],
["Which key do you rate limit on?", "Depends on the threat: API key or user id for fair use, IP address for anonymous abuse (careful with shared NATs), plus per-endpoint limits for expensive operations like login or search."],
]});
PRAC("hld.kvstore", {x:[["Walk through a write and a read", "In a Dynamo-style store with N=3, W=2, R=2, describe step by step what happens when a client writes key \"cart:42\" while one replica is down, and then reads it.", "The coordinator hashes cart:42 onto the ring and finds the 3 replicas (the next 3 distinct nodes clockwise). One is down, so the coordinator sends the write to the two live replicas plus a stand-in node that stores a hint (hinted handoff). After 2 acknowledgements (W=2) it confirms to the client. The stand-in later delivers the hinted write when the failed node returns. Read: the coordinator asks the replicas, waits for 2 responses (R=2), compares versions (vector clocks) and returns the newest; if a replica returned an older version, it's fixed (read repair). Because R + W > N, the read overlaps at least one node with the latest write. Anti-entropy with Merkle trees repairs any remaining divergence in the background."]], q:[
["What are the main components of a distributed key-value store?", "Partitioning (consistent hashing), replication (N copies), quorum reads and writes (R, W), versioning and conflict resolution (vector clocks or last-write-wins), failure detection (gossip), hinted handoff, anti-entropy with Merkle trees, and a storage engine (often an LSM tree)."],
["What does R + W > N guarantee?", "Every read quorum overlaps every write quorum in at least one replica, so a read sees the latest acknowledged write (assuming no concurrent writes or sloppy quorums). For example N=3, R=2, W=2."],
["What's hinted handoff?", "When a replica is down, another node accepts its writes temporarily with a hint saying who they belong to, and forwards them when the node recovers. It keeps writes available during short failures."],
["How do Merkle trees help replicas stay in sync?", "Each replica builds a hash tree over its key ranges. Comparing root hashes finds whether they differ; descending only into differing branches finds exactly which keys to sync, without transferring everything."],
["How does an LSM-tree storage engine handle writes?", "Writes go to a write-ahead log and an in-memory sorted table (memtable), which is flushed to immutable sorted files (SSTables) on disk. Background compaction merges files. Reads check the memtable, then SSTables, using Bloom filters to skip files."],
]});
PRAC("hld.idgen", {q:[
["Compare auto-increment, UUID and Snowflake IDs.", "Auto-increment: small and ordered, but needs one central counter, so it's a bottleneck and leaks counts. UUIDv4: generated anywhere, but 128 bits and random, which hurts index locality. Snowflake: 64-bit, generated locally, roughly time-ordered, but needs unique machine ids and well-behaved clocks."],
["What is UUIDv7, and why is it popular now?", "A UUID whose first 48 bits are a millisecond timestamp, followed by random bits. It's globally unique without coordination like v4, but time-ordered, so it indexes well in databases."],
["How does a ticket server (Flickr's approach) generate IDs?", "A dedicated database hands out auto-increment values; two servers with different offsets (odd/even) give redundancy. Simple and ordered, but adds a network call and a dependency."],
["What goes wrong with Snowflake IDs if the clock moves backwards?", "IDs could repeat or go out of order. Generators detect it and either wait until the clock catches up, refuse to generate, or switch to a logical counter."],
["Why might you not want sequential IDs in URLs?", "They reveal business volume (order #10452 today, #10890 tomorrow) and make enumeration attacks easy (trying /invoice/1, /invoice/2…). Use random or encrypted public IDs, and always check authorisation."],
]});
PRAC("hld.geo", {q:[
["How does a geohash work, and what's its main weakness?", "It interleaves longitude and latitude bits into a string; longer prefixes mean smaller cells, and nearby points usually share prefixes, so proximity becomes a prefix query. Weakness: points close together across a cell boundary can have different prefixes, so you search neighbouring cells too."],
["Quadtree vs geohash vs H3?", "Quadtree: recursively splits space into four, adapting to density (fine cells in cities), but is an in-memory structure. Geohash: fixed grid encoded as strings, easy to store in any database. H3: Uber's hexagonal hierarchical grid; hexagons have uniform neighbour distances, good for analytics and pricing zones."],
["How would you store and query driver locations updated every 4 seconds?", "Keep current locations in memory (Redis GEO or an in-memory geohash or quadtree index sharded by region), update on each ping, and query nearby cells. Persist the location history asynchronously to a time-series or log store."],
["How do databases support geospatial queries?", "PostGIS (PostgreSQL), MongoDB 2dsphere and Elasticsearch geo queries use spatial indexes (R-trees, geohash-based or BKD trees) for queries like \"within 5 km\" or \"inside this polygon\"."],
["Why can't you just index latitude and longitude separately?", "A B-tree on latitude finds a whole band around the globe, and one on longitude another band; intersecting them is slow. Spatial indexes handle both dimensions together."],
]});
PRAC("hld.cqrs", {q:[
["What is CQRS?", "Command Query Responsibility Segregation: separate models for writes (commands that change state, enforcing business rules) and reads (queries served from denormalised views optimised for each screen). The read side is updated from the write side, often via events."],
["What is event sourcing?", "Storing every change as an immutable event (OrderPlaced, ItemAdded) instead of overwriting current state. Current state is derived by replaying events, giving a full audit trail and time travel."],
["What are the downsides of event sourcing?", "More complexity, eventual consistency between write and read models, evolving event schemas forever (old events never change), replay cost (needing snapshots), and harder ad-hoc queries on current state."],
["When are CQRS and event sourcing worth it?", "Domains with complex rules and strong audit needs (finance, accounting, logistics), very different read and write loads, or a need for many differently shaped views of the same data. Not for simple CRUD apps."],
["How do you handle a bug that produced a wrong projection?", "Fix the projection code, then rebuild the read model by replaying all events from the start (or a snapshot). That's one of event sourcing's big advantages."],
]});
PRAC("hld.metrics", {q:[
["What are the three pillars of observability?", "Metrics (numeric time series, cheap to aggregate and alert on), logs (detailed records of events), and traces (the path of one request across services, with timing per step). Each answers different questions."],
["What are the RED and USE methods?", "RED for services: Rate (requests/s), Errors, Duration (latency). USE for resources: Utilisation, Saturation (queueing), Errors. Together they cover most dashboards."],
["SLI vs SLO vs SLA?", "SLI: a measured indicator (the share of requests under 300 ms). SLO: the internal target for it (99.9% over 30 days). SLA: a contract with customers with penalties if missed, set looser than the SLO."],
["Why alert on symptoms rather than causes?", "Users feel symptoms (errors, latency), so alert on SLO burn rate. Cause-based alerts (CPU at 80%) are noisy and often fire when nothing is wrong. Use causes for dashboards and debugging."],
["How do you handle high-cardinality metrics (like per-user labels)?", "Don't put unbounded values in metric labels; each combination creates a time series and explodes storage. Use logs or traces for per-user detail, and aggregate metrics by bounded dimensions (endpoint, status, region)."],
]});
PRAC("hld.bloom", {q:[
["What does a Bloom filter guarantee?", "No false negatives (if it says \"not present\", the item was never added) but possible false positives (\"maybe present\"). It uses a fixed number of bits regardless of item size."],
["How do you choose a Bloom filter's size?", "For n items and a target false positive rate p, use about m = −n·ln(p)/(ln 2)² bits and k = (m/n)·ln 2 hash functions. Roughly 10 bits per item gives 1% false positives."],
["Where are Bloom filters used in real systems?", "LSM databases (Cassandra, RocksDB, HBase) skip SSTables that don't contain a key; web crawlers check seen URLs; CDNs avoid caching one-hit wonders; browsers once checked malicious URLs locally."],
["What does HyperLogLog estimate, and how much memory does it use?", "The number of distinct items (cardinality), like unique visitors, with about 1–2% error using only ~12 KB per counter in Redis, however many items there are. Counters can be merged (union)."],
["What is a Count-Min sketch used for?", "Estimating frequencies of items in a stream in fixed memory (it may overestimate, never under), such as finding heavy hitters: the top queries, the busiest IPs."],
]});
