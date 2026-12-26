// More for the system design building blocks: deeper notes, worked examples (several runnable
// simulations), more questions and follow-ups, and new lessons on Bloom filters, geospatial
// indexing, CQRS/event sourcing and metrics at scale.
{
MORE({id:"hld.intro",
deep:`<p><b>The framework with timings (45 min):</b> requirements, 5–8 min (functional: the 3–4 core features; non-functional: scale, latency, availability, consistency, durability); estimates, 2–5 min (only the numbers that drive decisions: QPS, storage, bandwidth); API and data model, 5 min; high-level design, 10 min (boxes: clients, load balancer, services, databases, caches, queues, storage); deep dives, 10–15 min (the hardest part of this particular system: the feed fan-out, the seat locking, the geo index); wrap-up, 2–3 min (bottlenecks, failure modes, what you'd do next).</p>
<p><b>Level expectations:</b> junior/mid candidates should produce a working design and explain components; senior candidates drive the conversation, find the hard problems themselves, quantify trade-offs and discuss operations (monitoring, rollout, failure handling).</p>`,
ex:[{t:"Requirements for “design Instagram”, written in the first five minutes",h:`<p><b>Functional (in scope):</b> upload photos with captions; follow users; home feed of followed users' posts, newest first; like and comment. <b>Out of scope:</b> stories, DMs, ads, search.</p>
<p><b>Non-functional:</b> 500M DAU; feed load p99 &lt; 500 ms; availability over strict consistency for the feed (a post can appear a few seconds late); uploads must never be lost (durability); read-heavy (≈100 reads per write).</p>
<p><b>Numbers that matter:</b> 100M uploads/day ≈ 1,200/s average, ~3–5× at peak; feed reads ≈ 50 billion/day ≈ 600K/s, so caching the feed is the central problem.</p>`}],
q:[{q:"The interviewer gives you a one-line prompt: “Design Google Docs.” What do you ask first?",a:`<p>Which features matter (real-time collaborative editing, comments, sharing/permissions, version history, offline?), how many concurrent editors per document (2 or 200?), scale (documents, users), latency expectations for seeing others' edits, and consistency needs (all editors converge to the same document). The answers decide whether the deep dive is on conflict resolution (OT/CRDT), storage, or permissions.</p>`,
 f:[["What would you deliberately leave out?","Rich formatting details, spreadsheets/slides, search across documents, and export, unless the interviewer wants them."]]}],
fx:{1:[["Which non-functional requirement most often changes the architecture?","Consistency vs availability for the core data (strong consistency for payments or inventory forces different databases and flows than an eventually consistent feed)."]]}});

MORE({id:"hld.estimation",
deep:`<p><b>Numbers to memorise:</b> 1 day ≈ 86,400 s ≈ 10⁵ s; 1M requests/day ≈ 12 QPS; 1B/day ≈ 12K QPS; peak ≈ 2–5× average. A char ≈ 1 byte, an ID 8 bytes, a tweet ~300 bytes with metadata, a photo ~200 KB–2 MB, a minute of HD video ~50–100 MB. A single modern server handles roughly thousands to tens of thousands of simple requests/s; one SSD-backed database node a few thousand to tens of thousands of writes/s; Redis ~100K+ ops/s per node.</p>
<p><b>Latency ladder:</b> L1 cache ~1 ns, RAM ~100 ns, SSD random read ~100 µs, same-datacentre round trip ~0.5 ms, disk seek ~10 ms, cross-continent round trip ~100–150 ms.</p>`,
ex:[{t:"Estimating a URL shortener in a few lines of arithmetic",code:R`new_urls_per_day = 100e6
reads_per_write = 100
seconds = 86_400

write_qps = new_urls_per_day / seconds
read_qps = write_qps * reads_per_write
print(f"writes ~{write_qps:,.0f}/s, reads ~{read_qps:,.0f}/s, peak reads ~{read_qps*3:,.0f}/s")

record_bytes = 500                       # short code, long URL, owner, timestamps
years = 5
storage = new_urls_per_day * 365 * years * record_bytes
print(f"storage over {years} years ~{storage/1e12:.0f} TB")

total_urls = new_urls_per_day * 365 * years
import math
chars = math.ceil(math.log(total_urls, 62))
print(f"{total_urls:.2e} URLs need base62 codes of {chars} chars (62^{chars} = {62**chars:.2e})")

hot_fraction = 0.2                       # cache the hottest 20% of a day's reads
cache = read_qps * seconds * hot_fraction * record_bytes
print(f"cache for a day's hot set ~{cache/1e9:.0f} GB")`,run:true}],
q:[{q:"Estimate the bandwidth needed to serve video for a service with 10M concurrent viewers.",a:`<p>Assume an average bitrate of 5 Mbps (HD). 10M × 5 Mbps = 50 Tbps. That's far beyond any single datacentre's egress, which is why video is served from CDNs and edge caches close to viewers, with adaptive bitrate lowering quality when needed.</p>`,
 f:[["How does that change the cost discussion?","Egress dominates cost; companies negotiate peering, place caches inside ISPs (like Netflix Open Connect), and use efficient codecs (AV1/HEVC) to cut bits per viewer."]]},
 {q:"How many servers do you need for 100K QPS?",a:`<p>Measure or assume per-server capacity. If one stateless app server handles ~2,000 QPS at target latency with headroom, you need 50; add redundancy for a zone failure (N+1 per zone or ~50% extra across 3 zones) and peak factor: perhaps 75–100 servers. State the assumptions; the method matters more than the exact number.</p>`,
 f:[["What usually limits a server's QPS?","CPU for computation-heavy requests, or downstream latency (database, other services) holding threads/connections; many services are I/O-bound."]]}],
fx:{0:[["How much of that is hot vs cold storage?","Recent photos are read most; move older originals to cheaper storage classes and keep only resized variants on fast storage and CDNs."]]}});

MORE({id:"hld.scaling",
deep:`<p><b>A typical growth path:</b> one server → separate the database → add a cache → put several stateless app servers behind a load balancer (sessions in Redis or tokens) → read replicas → CDN for static files → async work via queues → shard the database → split into services and multiple regions. Each step fixes the current bottleneck; don't add complexity before it's needed.</p>`,
ex:[{t:"Making a service stateless",h:`<p><b>Before:</b> each server keeps user sessions in memory and writes uploads to its local disk. A load balancer must use sticky sessions, and losing a server logs users out and loses files.</p>
<p><b>After:</b> sessions live in Redis (or are signed JWTs), uploads go to object storage (S3), and configuration comes from the environment. Any server can handle any request, so you can add or remove servers freely and autoscale.</p>`}],
q:[{q:"What's the difference between scalability and performance?",a:`<p>Performance is how fast the system handles one unit of work (latency for one request). Scalability is how well it maintains that performance as load grows, by adding resources. A fast system can still be unscalable if it relies on one machine or a shared bottleneck.</p>`,
 f:[["What's a common hidden scalability bottleneck?","A single shared resource: one database primary for writes, a global lock, a hot key, or a single queue consumer."]]},
 {q:"How does autoscaling work, and what can go wrong?",a:`<p>A controller watches metrics (CPU, request rate, queue depth) and adds or removes instances to keep them in a target range. Pitfalls: slow start-up means scaling lags spikes (keep headroom, scale on predictive signals), thrashing from aggressive thresholds (use cooldowns), and downstream systems (the database) that can't scale with the app tier.</p>`,
 f:[["Which metric is better for a queue worker fleet?","Queue depth or age of the oldest message, rather than CPU."]]}],
fx:{0:[["When is vertical scaling the right first step?","When it's cheap and quick: a bigger database instance buys time without code changes; just know its ceiling and single point of failure."]]}});

MORE({id:"hld.lb",
deep:`<p><b>Layer 4 vs layer 7:</b> L4 balancers route TCP/UDP connections by IP and port (fast, protocol-agnostic); L7 balancers understand HTTP and can route by path, header or cookie, terminate TLS, retry, and rewrite. <b>Algorithms:</b> round robin, weighted round robin, least connections, least response time, and consistent hashing (to keep a user or key on the same backend). <b>Redundancy:</b> load balancers themselves run in pairs or as a managed, multi-zone service; DNS or anycast spreads traffic across regions.</p>`,
ex:[{t:"Round robin vs least connections when requests have different costs",code:R`import random, heapq
random.seed(2)
requests = [random.choice([1, 1, 1, 10]) for _ in range(2000)]   # some requests are 10x slower

def simulate(pick):
    servers = [0.0] * 4          # time when each server becomes free
    t, waits = 0.0, []
    for i, cost in enumerate(requests):
        t += 0.7                 # arrivals
        s = pick(i, servers, t)
        start = max(t, servers[s]); waits.append(start - t); servers[s] = start + cost
    waits.sort()
    return f"avg wait {sum(waits)/len(waits):.2f}, p99 {waits[int(.99*len(waits))]:.2f}"

rr = lambda i, servers, t: i % len(servers)
least = lambda i, servers, t: min(range(len(servers)), key=lambda s: max(servers[s] - t, 0))
print("round robin:      ", simulate(rr))
print("least outstanding:", simulate(least))`,run:true}],
q:[{q:"How do you deploy a new version without dropping requests?",a:`<p>Rolling deployment behind the load balancer: take an instance out of rotation (or mark it draining so it finishes in-flight requests and receives no new ones), upgrade it, wait for its health check to pass, put it back, repeat. Blue-green switches all traffic to a fully deployed new fleet; canary sends a small percentage first and watches error rates.</p>`,
 f:[["What must the application do for draining to work?","Handle SIGTERM gracefully: stop accepting new connections, finish in-flight work within a timeout, then exit."]]},
 {q:"Why might you use consistent hashing in a load balancer?",a:`<p>To send the same key (user, session, cache key) to the same backend so its local cache stays warm or its state is reused, while adding or removing a backend moves only a small fraction of keys.</p>`,
 f:[["What's the risk?","Hot keys concentrate on one backend; use bounded-load consistent hashing or replicate hot keys."]]}],
fx:{0:[["Active vs passive health checks?","Active: the balancer probes an endpoint periodically. Passive: it notices failures (timeouts, 5xx) on real traffic and ejects the backend (outlier detection)."]]}});

MORE({id:"hld.caching",
deep:`<p><b>Patterns:</b> cache-aside (app reads cache, falls back to DB, fills cache), read-through (the cache loads on a miss), write-through (write to cache and DB together), write-behind (write to cache, flush to DB asynchronously; risk of loss), and write-around (write only to DB). <b>Problems and fixes:</b> stampede/thundering herd on a hot key expiry (request coalescing, locks, early refresh with jittered TTLs), penetration by keys that don't exist (cache negative results, Bloom filter), avalanche when many keys expire together (random TTL jitter), hot keys (replicate, local in-process cache), and stale data (TTL plus invalidation on write; delete rather than update the cache).</p>`,
ex:[{t:"Cache-aside with TTL jitter and stampede protection (single flight)",code:R`import random, time, threading

db_calls = 0
def load_from_db(key):
    global db_calls
    db_calls += 1; time.sleep(0.05); return f"value-of-{key}"

cache, locks, guard = {}, {}, threading.Lock()
def get(key, ttl=60):
    hit = cache.get(key)
    if hit and hit[1] > time.time(): return hit[0]
    with guard: lock = locks.setdefault(key, threading.Lock())
    with lock:                                   # only one loader per key
        hit = cache.get(key)
        if hit and hit[1] > time.time(): return hit[0]   # someone else filled it
        value = load_from_db(key)
        cache[key] = (value, time.time() + ttl * random.uniform(0.9, 1.1))  # jitter
        return value

threads = [threading.Thread(target=get, args=("home_feed",)) for _ in range(50)]
for t in threads: t.start()
for t in threads: t.join()
print("50 concurrent misses -> database calls:", db_calls)`,after:`<p>Run this on your own machine: the in-browser Python has no real threads.</p>`}],
q:[{q:"Why delete the cache entry on update instead of writing the new value into it?",a:`<p>With concurrent writers, “update DB then set cache” can interleave so an older value lands in the cache last and stays there until expiry. Deleting means the next read loads the current DB value. A remaining race (a reader loading an old value just before the delete) is narrowed with short TTLs or a delayed second delete.</p>`,
 f:[["How do you invalidate caches across many services?","Publish change events (from the application or change data capture on the database) that cache owners consume to delete keys."]]}],
fx:{1:[["Which layer gives the biggest win?","Usually the one closest to the user that can serve the request entirely: CDN for static/public content, then application/Redis caches for computed data."]]}});

MORE({id:"hld.cdn",
deep:`<p>CDNs cache content at edge locations near users. <b>Pull CDNs</b> fetch from your origin on the first miss and cache by URL according to Cache-Control headers; <b>push CDNs</b> are uploaded to ahead of time (large media). <b>Cache keys</b> include the URL and chosen headers or query parameters; including too many fragments the cache. <b>Updates:</b> use versioned (fingerprinted) file names like <code>app.3f9a.js</code> with long max-age, and short TTLs or explicit purges for HTML. CDNs also absorb DDoS traffic, terminate TLS near users, and can run edge functions.</p>`,
ex:[{t:"Cache headers for a typical web app",h:`<table><tr><th>Resource</th><th>Header</th><th>Why</th></tr>
<tr><td>/assets/app.3f9a1c.js</td><td>Cache-Control: public, max-age=31536000, immutable</td><td>The name changes when content changes, so cache forever.</td></tr>
<tr><td>/index.html</td><td>Cache-Control: no-cache (revalidate with ETag)</td><td>Always check for a new version so users get new asset names.</td></tr>
<tr><td>/api/products?page=1</td><td>Cache-Control: public, max-age=60, stale-while-revalidate=300</td><td>Slightly stale is fine; refresh in the background.</td></tr>
<tr><td>/api/me</td><td>Cache-Control: private, no-store</td><td>Personal data must never be cached by shared caches.</td></tr></table>`}],
q:[{q:"How can a CDN help with dynamic, personalised pages?",a:`<p>Cache the shared parts (layout, product data) and fetch personalised fragments separately (client-side or via edge includes); use edge compute to assemble responses; and still benefit from TLS termination and optimised connections back to the origin (the CDN's backbone is faster than the public internet).</p>`,
 f:[["What's origin shielding?","Routing all edge misses through one mid-tier cache so the origin sees one request per object instead of one per edge location."]]},
 {q:"What is cache hit ratio, and how do you improve it for a CDN?",a:`<p>The fraction of requests served from cache. Improve it by normalising cache keys (ignore irrelevant query parameters, sort them), longer TTLs with versioned URLs, origin shielding, and avoiding Vary on headers with many values (like full User-Agent).</p>`,
 f:[["Why is Set-Cookie on a static response a problem?","Many CDNs won't cache responses that set cookies, silently dropping the hit ratio."]]}],
fx:{0:[["What's stale-while-revalidate?","A directive letting caches serve a stale copy for a while after expiry while fetching a fresh one in the background, so users rarely wait for the origin."]]}});

MORE({id:"hld.sqlnosql",
deep:`<p><b>NoSQL families:</b> key-value (Redis, DynamoDB): fast lookups by key; document (MongoDB): flexible JSON per entity; wide-column (Cassandra, Bigtable): huge write throughput, queries by partition key with sorted clustering keys; graph (Neo4j): relationship traversals; time-series (InfluxDB, TimescaleDB); search (Elasticsearch). <b>Choose by access pattern:</b> relational for complex queries, joins and transactions; NoSQL when you know the access patterns, need horizontal write scale, or have schema-flexible data. Many systems use several ("polyglot persistence").</p>`,
ex:[{t:"Same data, two models",h:`<p><b>Relational:</b> users, posts, comments tables; a query joins posts with comments and authors. Flexible queries, transactions, normalised data.</p>
<p><b>Wide-column (Cassandra) for a timeline:</b> table <code>posts_by_user</code> with partition key user_id and clustering key created_at DESC, so “latest 20 posts by user” is a single-partition sequential read. A second table <code>comments_by_post</code> serves comments. Data is duplicated per query, and you can't run ad-hoc joins.</p>`}],
q:[{q:"Can relational databases scale horizontally?",a:`<p>Yes, with effort: read replicas for reads, application- or proxy-level sharding (Vitess for MySQL, Citus for Postgres), or distributed SQL databases (CockroachDB, Spanner, YugabyteDB) that shard and replicate automatically while keeping SQL and transactions, at the cost of higher write latency.</p>`,
 f:[["What do you lose when sharding a relational database yourself?","Cross-shard joins, transactions and unique constraints become application problems."]]},
 {q:"Why might MongoDB be a poor choice for a banking ledger?",a:`<p>A ledger needs strict multi-row transactions, strong consistency, constraints and audit-friendly relational queries. Modern MongoDB has transactions, but a relational database models double-entry accounting, constraints and reporting more naturally and with decades of operational practice.</p>`,
 f:[["When would a document store fit well?","Product catalogues with varied attributes per category, content management, user profiles: data read and written as whole documents."]]}],
fx:{0:[["What's the most common bad reason to choose NoSQL?","“It scales better” without a concrete scale or access-pattern need; you lose joins and constraints for nothing."]]}});

MORE({id:"hld.datamodel",
deep:`<p><b>Start from access patterns:</b> list the queries the product needs (by whom, how often, how fresh), then design tables or documents so each frequent query is a cheap lookup or range scan. Decide primary keys and partition keys (spread load, keep related data together), secondary indexes, denormalisation (copy data to avoid joins on hot paths), and how to keep copies in sync (events, transactions). Note IDs (time-sortable), soft deletes, and auditing.</p>`,
ex:[{t:"Data model for a ride-hailing trip",h:`<pre class="plain">riders(id PK, name, phone, rating)
drivers(id PK, name, vehicle_id, rating, status)
trips(id PK, rider_id, driver_id, status, requested_at, pickup_geo, drop_geo, fare_cents)
   index (rider_id, requested_at DESC)      -- rider's trip history
   index (driver_id, requested_at DESC)     -- driver's earnings
trip_events(trip_id, ts, type, payload)     -- append-only: requested, accepted, arrived, started, completed
driver_locations: in Redis GEO / in-memory geo index, not the main DB (updates every 4 s)</pre>`}],
q:[{q:"When should you denormalise?",a:`<p>When a hot read path would otherwise need expensive joins or many lookups, and you can tolerate the cost of keeping copies consistent (write amplification, eventual consistency). Example: storing the author's name and avatar on each comment for display, updating them asynchronously when the profile changes.</p>`,
 f:[["How do you keep denormalised copies in sync?","Emit an event on change and have consumers update copies, or use change data capture from the source table."]]},
 {q:"How do you model a many-to-many relationship like followers at huge scale?",a:`<p>Two tables (or wide-column partitions): <code>followers(user_id, follower_id)</code> partitioned by user_id and <code>following(user_id, followee_id)</code> partitioned by user_id, written together, so both "who follows X" and "whom does X follow" are single-partition reads. Keep follower counts in a separate counter.</p>`,
 f:[["What about celebrities with 100M followers?","Their partition is huge; split it into sub-partitions (user_id, bucket) and paginate."]]}]});

MORE({id:"hld.sharding",
deep:`<p><b>Strategies:</b> range (by ID or date; good for range scans, risk of hot latest-range shard), hash (even spread, but a range scan must ask every shard), directory/lookup (a service maps keys to shards; flexible but another component), and geographic. <b>Resharding:</b> pre-split into many logical shards (e.g. 1,024) mapped to fewer physical nodes, so growing means moving logical shards rather than rehashing everything; or use consistent hashing. <b>Hot keys:</b> add a random suffix to spread writes for a hot key and merge on read.</p>`,
ex:[{t:"Logical shards make resharding cheap",code:R`import hashlib
LOGICAL = 1024
def logical_shard(key): return int(hashlib.md5(key.encode()).hexdigest(), 16) % LOGICAL

def assign(nodes):              # map logical shards to physical nodes
    return {s: nodes[s % len(nodes)] for s in range(LOGICAL)}

keys = [f"user{i}" for i in range(100_000)]
before = assign(["db1", "db2", "db3", "db4"])
after = {s: (n if s % 5 else "db5") for s, n in before.items()}   # move every 5th logical shard to the new node
moved = sum(before[logical_shard(k)] != after[logical_shard(k)] for k in keys)
print(f"keys moved: {moved/len(keys):.1%} (only the shards reassigned to db5)")

def h(key): return int(hashlib.md5(key.encode()).hexdigest(), 16)   # hash() of text changes on every start of Python
naive_before = {k: h(k) % 4 for k in keys}
naive_after = {k: h(k) % 5 for k in keys}
print(f"naive mod-N rehash moves {sum(naive_before[k] != naive_after[k] for k in keys)/len(keys):.1%}")`,run:true}],
q:[{q:"How do you query across shards, e.g. 'top 10 products by sales' when sales are sharded by store?",a:`<p>Scatter-gather: send the query to every shard, each returns its local top 10, and an aggregator merges them (a heap) into the global top 10. For frequent global queries, maintain a pre-aggregated view updated by events or a periodic job instead.</p>`,
 f:[["Why does each shard return its top 10, not top 1?","The global top 10 could all come from one shard; each shard must return enough candidates."]]},
 {q:"How do you keep unique constraints (e.g. unique email) when users are sharded by user_id?",a:`<p>Add a lookup table sharded by email (email → user_id), and create users with a two-step write: reserve the email first (conditional insert) and then create the user; clean up reservations on failure. Or route sign-ups through a service backed by a globally consistent store.</p>`,
 f:[["What's the general problem called?","Global secondary indexes: any lookup by a non-shard key needs its own index partitioned by that key."]]}],
fx:{0:[["What's a noisy-neighbour problem here?","A huge tenant overloads its shared shard; move big tenants to dedicated shards."]]}});

MORE({id:"hld.replication",
deep:`<p><b>Topologies:</b> single-leader (writes to the leader, replicas follow; simplest, read scaling), multi-leader (writes in several regions; needs conflict resolution), leaderless (Dynamo-style quorum reads/writes). <b>Sync vs async:</b> synchronous replication waits for replicas (no data loss on leader failure, higher latency); asynchronous is faster but can lose recent writes on failover; semi-synchronous waits for one replica. <b>Read-your-writes</b> fixes: read from the leader for a short time after a write, route by user to an up-to-date replica, or pass the write's log position and wait for the replica to catch up.</p>`,
ex:[{t:"Replication lag causing stale reads, and the read-your-writes fix",code:R`class Replica:
    def __init__(self): self.data, self.applied = {}, 0
class Cluster:
    def __init__(self): self.log, self.leader, self.replica = [], {}, Replica()
    def write(self, k, v):
        self.leader[k] = v; self.log.append((k, v)); return len(self.log)   # log position
    def replicate(self, n=1):                     # the replica applies n entries (lags)
        for k, v in self.log[self.replica.applied:self.replica.applied + n]:
            self.replica.data[k] = v
        self.replica.applied = min(len(self.log), self.replica.applied + n)
    def read(self, k, min_pos=0):
        if self.replica.applied >= min_pos: return self.replica.data.get(k), "replica"
        return self.leader.get(k), "leader"       # replica too far behind for this client

c = Cluster()
c.write("bio", "old"); c.replicate()
pos = c.write("bio", "new")                       # user updates their profile
print("naive read:", c.read("bio"))               # stale from the replica
print("read-your-writes:", c.read("bio", min_pos=pos))
c.replicate(); print("after catch-up:", c.read("bio", min_pos=pos))`,run:true}],
q:[{q:"What is split brain, and how do systems prevent it?",a:`<p>Two nodes both believe they're the leader (for example after a network partition) and accept conflicting writes. Prevention: require a majority quorum to elect a leader (a minority side can't), use fencing tokens (monotonic epoch numbers that storage checks, rejecting writes from an old leader), and leases with timeouts.</p>`,
 f:[["What's a fencing token in one sentence?","A number that increases with each new leader, attached to every write so storage rejects writes with an older number."]]},
 {q:"How does multi-leader replication handle conflicting writes?",a:`<p>Options: last-write-wins by timestamp (simple, loses data), merging per field, application-defined resolution (show both versions to the user), or CRDTs (data types whose concurrent updates merge deterministically, like counters and sets). Better still, avoid conflicts by routing each record's writes to one home region.</p>`,
 f:[["Where is multi-leader common?","Multi-region active-active deployments and offline-first apps (each device is effectively a leader)."]]}],
fx:{0:[["What if the user switches devices?","Session-based routing no longer helps; track the user's last write position server-side (in their session store) and require replicas to have reached it."]]}});

MORE({id:"hld.consistenthash",
deep:`<p>Place nodes and keys on a hash ring; each key belongs to the next node clockwise. Adding or removing a node moves only the keys between it and its predecessor: about 1/N of keys. <b>Virtual nodes</b> (each physical node appears at many ring positions) even out the load and let stronger machines take more vnodes. Used by DynamoDB/Cassandra partitioning, distributed caches, and load balancers. <b>Alternatives:</b> rendezvous (highest random weight) hashing and jump consistent hash.</p>`,
ex:[{t:"A hash ring with virtual nodes: balance and minimal movement",code:R`import bisect, hashlib
from collections import Counter

def h(s): return int(hashlib.sha1(s.encode()).hexdigest(), 16)

class Ring:
    def __init__(self, nodes, vnodes=100):
        self.vnodes, self.ring = vnodes, []
        for n in nodes: self.add(n)
    def add(self, node):
        for i in range(self.vnodes): bisect.insort(self.ring, (h(f"{node}#{i}"), node))
    def node_for(self, key):
        i = bisect.bisect(self.ring, (h(key),)) % len(self.ring)
        return self.ring[i][1]

keys = [f"k{i}" for i in range(50_000)]
for v in (1, 100):
    r = Ring(["A", "B", "C", "D"], vnodes=v)
    print(f"vnodes={v:>3} load:", sorted(Counter(r.node_for(k) for k in keys).values()))
r = Ring(["A", "B", "C", "D"]); before = {k: r.node_for(k) for k in keys}
r.add("E"); moved = sum(before[k] != r.node_for(k) for k in keys)
print(f"adding E moved {moved/len(keys):.1%} of keys (ideal 20%)")`,run:true}],
q:[{q:"How is replication done on a consistent hash ring?",a:`<p>Each key is stored on the first N distinct physical nodes clockwise from its position (its "preference list"), skipping additional virtual nodes of the same machine and ideally spreading across racks or zones.</p>`,
 f:[["What happens when one of those nodes is down?","Writes go to the next healthy node with a hint (hinted handoff), which forwards them when the original node returns."]]},
 {q:"What's rendezvous hashing and why use it?",a:`<p>For each key, compute a score hash(key, node) for every node and pick the highest. Removing a node only moves its keys; no ring or vnodes are needed. It's O(N) per lookup, fine for tens of nodes (CDN edge selection, sharded caches).</p>`,
 f:[["How do you pick the top-k nodes for replication?","Take the k highest scores."]]}],
fx:{0:[["Why not just hash(key) % N?","Changing N remaps almost every key, causing a mass cache miss or data migration."]]}});

MORE({id:"hld.cap",
deep:`<p>CAP only applies during a <b>network partition</b>: then a system must choose between consistency (refuse or delay requests that can't be made consistent) and availability (answer with possibly stale data). <b>PACELC</b> adds the everyday trade-off: Else (no partition), choose between Latency and Consistency. Examples: Spanner/CockroachDB are PC/EC (consistent, with higher latency); Cassandra and DynamoDB (by default) are PA/EL; they often offer tunable consistency per request.</p>`,
ex:[{t:"Choosing per feature in one product (an e-commerce site)",h:`<ul><li><b>Inventory decrement at checkout, payments:</b> consistency (CP): better to fail than to oversell or double-charge.</li>
<li><b>Product catalogue, reviews, recommendations:</b> availability (AP): slightly stale is fine.</li>
<li><b>Shopping cart:</b> availability with merge on conflict (Amazon's Dynamo paper: a deleted item may reappear rather than lose an added one).</li>
<li><b>Order history:</b> read-your-writes consistency for the user who just ordered.</li></ul>`}],
q:[{q:"Is a single-node database CA?",a:`<p>Trivially, since there's no network partition between replicas; but CAP is about distributed systems, and once you have clients over a network the "P" is unavoidable. The practical question is what happens when parts of your system can't talk to each other.</p>`,
 f:[["Why is 'CA' usually not a meaningful choice for distributed systems?","Partitions happen whether you like it or not; you only choose how to behave when they do."]]},
 {q:"What consistency does a user actually notice?",a:`<p>Usually session guarantees: read-your-writes (I see my own update), monotonic reads (I don't see data go backwards between refreshes), and consistent prefix (I don't see a reply before the message it answers). Many systems provide these cheaply without global strong consistency.</p>`,
 f:[["How do you provide monotonic reads with replicas?","Pin a user's reads to one replica, or track the last version seen and only read from replicas at least that fresh."]]}],
fx:{0:[["Give a CP example and an AP example in production systems.","CP: ZooKeeper/etcd (a minority partition stops serving writes). AP: DNS and Cassandra at consistency level ONE (serve possibly stale answers)."]]}});

MORE({id:"hld.queues",
deep:`<p><b>Queue semantics:</b> at-most-once (may lose), at-least-once (may duplicate: the common default, so consumers must be idempotent), and effectively-once (deduplication or transactional processing). <b>Patterns:</b> work queues (competing consumers), pub/sub (fan-out to many subscribers), delayed messages, dead-letter queues for messages that keep failing, and backpressure (bounded queues, consumer scaling on queue depth). The <b>outbox pattern</b> writes the event to a table in the same DB transaction as the state change, and a relay publishes it, so you never update the DB without publishing or vice versa.</p>`,
ex:[{t:"At-least-once delivery with an idempotent consumer and a dead-letter queue",code:R`from collections import deque
import random
random.seed(5)
queue = deque({"id": f"m{i}", "amount": 10 * i, "tries": 0} for i in range(1, 6))
queue.append({"id": "m3", "amount": 30, "tries": 0})      # m3 again: its worker crashed before the ack
processed, balance, dlq = set(), 0, []

def handle(msg):
    global balance
    if msg["id"] == "m4": raise ValueError("malformed payload")   # a poison message
    if random.random() < 0.3: raise TimeoutError("db busy")       # a transient failure
    if msg["id"] in processed: return "duplicate ignored"          # idempotency
    balance += msg["amount"]; processed.add(msg["id"]); return "ok"

while queue:
    m = queue.popleft()
    try:
        print(m["id"], handle(m))
    except Exception as e:
        m["tries"] += 1
        if m["tries"] >= 3: dlq.append(m); print(m["id"], "-> dead-letter queue:", e)
        else: queue.append(m); print(m["id"], "retry later:", e)
print("balance", balance, "| DLQ", [m["id"] for m in dlq])`,run:true}],
q:[{q:"How do you guarantee an event is published whenever an order is saved?",a:`<p>The transactional outbox: in the same database transaction that inserts the order, insert an event row into an outbox table. A separate relay (polling or change data capture) publishes outbox rows to the broker and marks them sent. Consumers deduplicate by event ID since the relay may publish twice.</p>`,
 f:[["Why not publish to Kafka inside the transaction?","The broker isn't part of the DB transaction: the publish could succeed and the commit fail (or vice versa), leaving them inconsistent."]]},
 {q:"How do you handle a consumer that's much slower than the producer?",a:`<p>Scale consumers horizontally (more partitions or competing workers), batch processing, apply backpressure (bounded queues that slow or reject producers), shed low-priority work, and alert on queue age. Queues absorb bursts but can't fix a sustained rate mismatch.</p>`,
 f:[["What metric tells you you're falling behind?","Consumer lag or the age of the oldest unprocessed message, growing over time."]]}],
fx:{0:[["When is a queue the wrong tool?","When the caller needs the result immediately (synchronous request/response), or when ordering and exactly-once semantics would add more complexity than a direct call."]]}});

MORE({id:"hld.kafka",
deep:`<p><b>Model:</b> topics split into partitions; each partition is an append-only, ordered log replicated across brokers (leader + followers, in-sync replicas). Producers choose partitions by key (same key → same partition → ordered). Consumers in a group split partitions among themselves (one consumer per partition per group) and track offsets. Messages are retained by time or size, so consumers can replay. <b>Durability:</b> acks=all with min.insync.replicas ≥ 2. <b>Exactly-once</b> within Kafka: idempotent producers plus transactions across produce and offset commit.</p>`,
ex:[{t:"Partitioning by key keeps each user's events in order",code:R`import hashlib
from collections import defaultdict
PARTITIONS = 3
def partition(key): return int(hashlib.md5(key.encode()).hexdigest(), 16) % PARTITIONS

events = [("alice", "login"), ("bob", "login"), ("alice", "add_to_cart"), ("carol", "login"),
          ("bob", "checkout"), ("alice", "checkout"), ("carol", "logout")]
log = defaultdict(list)
for user, ev in events:
    log[partition(user)].append((user, ev))    # its offset is its place inside this partition
for p in range(PARTITIONS): print(f"partition {p}:", log[p])

consumers = ["c1", "c2"]                  # a consumer group of 2 sharing 3 partitions
owner = {p: consumers[p % len(consumers)] for p in range(PARTITIONS)}
print("assignment:", owner)
print("alice's events, in order:", [e for p in log for u, e in log[p] if u == "alice"])`,run:true}],
q:[{q:"Kafka vs a traditional queue like RabbitMQ or SQS?",a:`<p>Kafka is a durable, replayable log with per-partition ordering and very high throughput; consumers track their own offsets and many groups can read the same data. Traditional queues delete messages once acknowledged, support per-message routing, priorities and delays easily, and scale consumers without partition limits. Use Kafka for event streams and pipelines, queues for task distribution.</p>`,
 f:[["What limits Kafka consumer parallelism?","The number of partitions: extra consumers in a group beyond the partition count sit idle."]]},
 {q:"What happens during a consumer group rebalance, and why can it cause duplicates?",a:`<p>When consumers join or leave, partitions are reassigned. If a consumer processed messages but hadn't committed their offsets before losing its partition, the new owner re-reads from the last committed offset and processes them again. Commit after processing and make handlers idempotent; cooperative rebalancing reduces the pause.</p>`,
 f:[["Commit before or after processing?","After processing gives at-least-once (possible duplicates); before gives at-most-once (possible loss)."]]}],
fx:{0:[["How do you choose a partition key?","The entity whose events must stay ordered (user, order, account), with enough distinct values to spread load and no extreme hot keys."]]}});

MORE({id:"hld.api",
deep:`<p><b>REST conventions:</b> nouns for resources (<code>/users/42/orders</code>), HTTP verbs for actions, correct status codes, cursor-based pagination for large lists (<code>?cursor=…&amp;limit=50</code>), filtering via query parameters, versioning (<code>/v1/</code> or a header), idempotency keys on POSTs that create payments or orders, and consistent error bodies. <b>GraphQL</b> lets clients ask for exactly the fields they need (great for many client types; watch N+1 queries and caching). <b>gRPC</b> uses Protocol Buffers over HTTP/2: compact, typed, streaming, ideal between internal services.</p>`,
ex:[{t:"Cursor pagination vs offset pagination",code:R`rows = [{"id": i, "title": f"post {i}"} for i in range(1, 101)]   # sorted by id desc in real life

def page_offset(offset, limit): return rows[offset:offset + limit]

def page_cursor(after_id, limit):           # WHERE id > after_id ORDER BY id LIMIT n
    out = [r for r in rows if r["id"] > after_id][:limit]
    next_cursor = out[-1]["id"] if len(out) == limit else None
    return out, next_cursor

p1 = page_offset(0, 3)
rows.insert(0, {"id": 0, "title": "new post"})                      # a new item arrives
p2 = page_offset(3, 3)
print("offset:", [r["id"] for r in p1], [r["id"] for r in p2], "<- id 3 shown twice")
rows.pop(0)
a, cur = page_cursor(0, 3); b, _ = page_cursor(cur, 3)
print("cursor:", [r["id"] for r in a], [r["id"] for r in b])`,run:true}],
q:[{q:"How do you make a POST /payments endpoint safe to retry?",a:`<p>Require an <code>Idempotency-Key</code> header. Store the key with the request hash and the result; if the same key arrives again, return the stored result instead of charging again. Use a unique constraint on the key to handle concurrent duplicates, and expire keys after a day or so.</p>`,
 f:[["What if the same key arrives with a different body?","Reject it (e.g. 422), since it signals a client bug."]]},
 {q:"How do you evolve an API without breaking clients?",a:`<p>Make additive changes (new optional fields, new endpoints); never remove or change the meaning of fields in place; tolerate unknown fields on clients; version when breaking changes are unavoidable and run versions side by side with a deprecation timeline and usage monitoring.</p>`,
 f:[["Why is GraphQL often described as versionless?","Clients request specific fields, so new fields don't affect them; old fields are marked deprecated and removed when usage drops to zero."]]}],
fx:{0:[["What would GET /{code} return?","A 301 or 302 redirect with the Location header; 302 (or 307) if you need to count every click, since browsers cache 301s."]]}});

MORE({id:"hld.realtime",
deep:`<p><b>Options:</b> short polling (simple, wasteful), long polling (the server holds the request until data or timeout), Server-Sent Events (one-way server→client stream over HTTP, auto-reconnect; great for notifications, live scores, LLM token streaming), WebSockets (full-duplex; chat, games, collaboration), and WebRTC (peer-to-peer media). <b>At scale:</b> connection servers hold millions of long-lived connections; a presence/session store maps user → connection server; a pub/sub layer (Redis, Kafka, NATS) routes messages to the right server; heartbeats detect dead connections; clients reconnect with backoff and resume from a last-seen ID.</p>`,
ex:[{t:"Routing a message to the server that holds the recipient's connection",code:R`from collections import defaultdict

class ConnectionServer:
    def __init__(self, name): self.name, self.sockets = name, {}
    def deliver(self, user, msg):
        print(f"  [{self.name}] push to {user}: {msg}")

registry = {}                                # user -> server name (in Redis in real life)
channels = defaultdict(list)                 # pub/sub channel per server
servers = {n: ConnectionServer(n) for n in ("ws-1", "ws-2")}

def connect(user, server):
    servers[server].sockets[user] = object(); registry[user] = server
def send(frm, to, msg):
    target = registry.get(to)
    if target is None:
        print(f"  {to} offline: store message, send a push notification"); return
    channels[target].append((to, f"{frm}: {msg}"))           # publish to that server's channel
def pump():                                  # each server consumes its own channel
    for name, q in channels.items():
        while q: servers[name].deliver(*q.pop(0))

connect("ana", "ws-1"); connect("ben", "ws-2")
send("ana", "ben", "hi!"); send("ben", "ana", "hello"); send("ana", "cy", "you there?")
pump()`,run:true}],
q:[{q:"How do you load-balance WebSocket connections, and what happens during deploys?",a:`<p>Use an L4 or WebSocket-aware L7 balancer with least-connections. Connections are long-lived, so new servers fill slowly; during deploys, drain servers by asking clients to reconnect gradually (with jitter) to avoid a reconnect storm, and make clients resume from their last received message ID.</p>`,
 f:[["Why jitter reconnects?","If a million clients reconnect at the same instant, they overload the servers and auth; random delays spread the load."]]},
 {q:"SSE or WebSockets for streaming LLM responses?",a:`<p>SSE: the stream is one-way (server to client), works over plain HTTP through proxies, reconnects automatically, and is simple to implement. That's why most LLM APIs stream with SSE. WebSockets make sense when the client also sends frequent messages on the same channel (voice, interactive agents).</p>`,
 f:[["What's an SSE limitation in browsers?","EventSource only supports GET without custom headers, so many apps use fetch with a streamed response body instead."]]}],
fx:{0:[["How do you know which server a user is on?","A presence/session store (Redis hash user → server, with TTL refreshed by heartbeats), or consistent hashing of user IDs to servers."]]}});

MORE({id:"hld.blob",
deep:`<p>Object storage (S3, GCS, Azure Blob) stores immutable objects by key with very high durability (eleven nines via replication or erasure coding across zones), virtually unlimited capacity and lifecycle policies (move to cheaper tiers, expire). Keep metadata (owner, size, content type, status) in a database and the bytes in object storage. <b>Uploads:</b> pre-signed URLs let clients upload directly without passing bytes through your servers; multipart upload handles big files with parallel, resumable parts; an event (S3 notification) triggers processing (thumbnails, transcoding, virus scan).</p>`,
ex:[{t:"Direct-to-storage upload flow",h:`<ol><li>Client: <code>POST /uploads {filename, size, type}</code>.</li>
<li>Server: validates quota and type, creates a metadata row (status = PENDING), returns a pre-signed PUT URL (or multipart upload URLs) valid for 15 minutes.</li>
<li>Client uploads the bytes directly to object storage, in parallel parts, retrying failed parts.</li>
<li>Storage emits an "object created" event → a worker verifies size/checksum, scans it, generates thumbnails, sets status = READY.</li>
<li>Downloads: a CDN in front of the bucket, with signed URLs or cookies for private content.</li></ol>`}],
q:[{q:"How do you serve private files securely through a CDN?",a:`<p>Keep the bucket private (only the CDN can read it), and give authorised users short-lived signed URLs or signed cookies generated by your API after checking permissions. Expiry limits sharing; revocation works by expiry or by changing keys.</p>`,
 f:[["Why not proxy every download through your app servers?","It wastes bandwidth and CPU on your servers and loses CDN caching and edge performance."]]},
 {q:"How does erasure coding compare with replication for durability?",a:`<p>Replication stores 3 full copies (200% overhead). Erasure coding splits data into k data chunks plus m parity chunks (e.g. 10+4) spread across disks and zones; any k chunks reconstruct the data. It tolerates m failures with ~40% overhead, at the cost of CPU and slower reconstruction.</p>`,
 f:[["Where is replication still preferred?","Hot, small or latency-sensitive data, where reading one full copy is faster than reconstructing from chunks."]]}],
fx:{0:[["How do you make uploads resumable on flaky mobile networks?","Multipart (or tus protocol) uploads: the client tracks which parts succeeded and re-sends only the missing ones."]]}});

MORE({id:"hld.search",
deep:`<p><b>How a search engine indexes:</b> analyse text (tokenise, lowercase, remove stop words, stem: "running" → "run"), build an inverted index from term to postings list (document IDs, positions, frequencies), and rank by relevance (TF-IDF or BM25, plus business signals like popularity). Indexes are sharded by document and replicated; queries scatter to shards and merge top results. <b>Freshness:</b> the database is the source of truth; changes flow to the index via change data capture or events (near-real-time, seconds). <b>Modern search</b> combines keyword (BM25) and semantic (vector embeddings) retrieval: hybrid search.</p>`,
ex:[{t:"An inverted index with BM25 ranking",code:R`import math, re
from collections import defaultdict, Counter

docs = {1: "red running shoes for men", 2: "blue running shorts", 3: "red dress shoes",
        4: "running shoes trail running", 5: "men's blue jacket"}
tok = lambda s: re.findall(r"[a-z]+", s.lower())
index, lengths = defaultdict(dict), {}
for d, text in docs.items():
    terms = tok(text); lengths[d] = len(terms)
    for t, c in Counter(terms).items(): index[t][d] = c          # postings: term -> {doc: tf}
avg = sum(lengths.values()) / len(lengths); N = len(docs)

def bm25(query, k1=1.2, b=0.75):
    scores = defaultdict(float)
    for t in tok(query):
        post = index.get(t, {}); idf = math.log(1 + (N - len(post) + 0.5) / (len(post) + 0.5))
        for d, tf in post.items():
            scores[d] += idf * tf * (k1 + 1) / (tf + k1 * (1 - b + b * lengths[d] / avg))
    return sorted(scores.items(), key=lambda x: -x[1])

for q in ["running shoes", "red shoes", "blue"]:
    print(q, "->", [(docs[d], round(s, 2)) for d, s in bm25(q)[:3]])`,run:true}],
q:[{q:"How do you keep the search index in sync with the product database?",a:`<p>Treat the database as the source of truth. Stream changes (change data capture from the DB log, or domain events) into an indexing pipeline that updates the search engine, typically within seconds. Run periodic full reindexes into a new index and switch an alias atomically to recover from drift or mapping changes.</p>`,
 f:[["Why not write to the DB and the index in the same request?","Dual writes can partially fail and leave them inconsistent; a log-based pipeline can retry until the index catches up."]]},
 {q:"How would you add typo tolerance?",a:`<p>Fuzzy matching by edit distance (Elasticsearch fuzziness uses Levenshtein automata), n-gram indexes that match partial words, phonetic analysers, and "did you mean" suggestions from query logs. Limit fuzziness for short terms to avoid noisy matches.</p>`,
 f:[["Where do synonyms fit?","An analyser step that expands or maps terms (sofa ↔ couch), at index time or query time."]]}],
fx:{0:[["How do you rank beyond text relevance?","Combine BM25 with signals like sales, ratings, margin, availability and personalisation, often with a learning-to-rank model trained on clicks."]]}});

CON({id:"hld.geo",d:"hld",lv:3,after:"hld.search",n:"Geospatial indexing: geohash, quadtrees and H3",
eli5:`To find pizza places near you, you don't measure the distance to every restaurant in the world. You look at your neighbourhood's grid square and the squares around it, and only measure those.`,
body:`<p>"Find things near a point" queries (nearby drivers, restaurants, friends) need an index that groups nearby points. Ordinary B-tree indexes on latitude and longitude separately don't work well, because a range on one coordinate still scans a huge strip.</p>
<ul><li><b>Geohash:</b> interleave the bits of latitude and longitude and encode them in base32. Points close together usually share a prefix, so a prefix query on a string index finds a cell. Check the 8 neighbouring cells too, because a nearby point can be just across a cell edge. Precision 6 ≈ 1.2 km × 0.6 km cells.</li>
<li><b>Quadtree:</b> recursively split a square region into four until each cell holds at most k points. Adapts to density (fine cells in cities, coarse in deserts). Usually kept in memory.</li>
<li><b>Uber H3:</b> a hierarchy of hexagonal cells. Hexagons have equal-distance neighbours, which makes "nearby" and aggregation (surge pricing per cell) cleaner.</li>
<li><b>Google S2:</b> projects the sphere onto a cube and orders cells with a Hilbert curve; used by many databases.</li>
<li><b>Databases:</b> PostGIS (R-tree/GiST indexes), Redis GEO (geohash in a sorted set: GEOADD, GEOSEARCH), Elasticsearch geo queries, MongoDB 2dsphere.</li></ul>
<p><b>Moving objects</b> (drivers updating every few seconds) are best kept in memory (Redis or a sharded in-memory geo service) rather than in the main database, because of the write rate.</p>`,
keys:["Group nearby points into cells; search the cell and its neighbours.","Geohash: shared prefix ≈ nearby; check the 8 neighbours.","Quadtree adapts cell size to density.","Frequent location updates belong in memory, not the main DB."],
q:[{q:"Design 'find the 10 nearest restaurants' for a static dataset of 50M places.",a:`<p>Index places by geohash (or use PostGIS). For a query point, compute its cell at a precision whose cell size suits the expected density, fetch candidates from the cell and its 8 neighbours, compute exact distances (haversine), and return the 10 closest; if fewer than 10, widen to a coarser precision. Cache results for popular areas. Shard by geographic region if the index outgrows one machine.</p>`,
 f:[["Why check neighbouring cells?","A point just across a cell border can be closer than points inside your cell."],["What's the problem with geohash near the poles or the 180° meridian?","Cells distort near the poles and neighbouring cells across the antimeridian have completely different prefixes; libraries handle this with neighbour calculations, or use S2/H3."]]},
 {q:"How do you store and query the live locations of 1 million drivers updating every 4 seconds?",a:`<p>That's 250K writes/s, so keep locations in memory: a geo index sharded by region (cells), e.g. Redis GEO per city or an in-memory quadtree/H3 index in a location service. Each update moves the driver between cells if needed; old entries expire via TTL so offline drivers disappear. Matching queries the rider's cell and neighbours for available drivers. Persist location history asynchronously (Kafka → data lake) for analytics.</p>`,
 f:[["How do you shard it?","By geography (city or coarse cell), since queries are local; very busy cities get more shards."]]},
 {q:"How does a quadtree decide where to split?",a:`<p>Each leaf has a capacity (e.g. 100 points). When an insert exceeds it, the leaf splits into four quadrants and redistributes its points. Dense areas end up with deep, small cells; sparse areas stay as large cells, keeping each leaf's work bounded.</p>`,
 f:[["Why is a quadtree awkward for frequently moving points?","Every move may delete from one leaf and insert into another, possibly splitting or merging nodes; with many updates per second, a fixed grid (geohash/H3) is simpler."]]}],
ex:[{t:"Geohash encoding and a nearby search with neighbour cells",code:R`import math
B32 = "0123456789bcdefghjkmnpqrstuvwxyz"

def geohash(lat, lon, precision=6):
    lat_r, lon_r, bits, even, out = [-90, 90], [-180, 180], 0, True, ""
    n = 0
    while len(out) < precision:
        rng, v = (lon_r, lon) if even else (lat_r, lat)
        mid = (rng[0] + rng[1]) / 2
        if v >= mid: bits = bits * 2 + 1; rng[0] = mid
        else: bits = bits * 2; rng[1] = mid
        even, n = not even, n + 1
        if n == 5: out += B32[bits]; bits = n = 0
    return out

def haversine_km(a, b):
    la1, lo1, la2, lo2 = map(math.radians, (*a, *b))
    h = math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2
    return 2 * 6371 * math.asin(math.sqrt(h))

places = {"cafe": (51.5079, -0.0877), "museum": (51.5194, -0.1270), "park": (51.5073, -0.1657),
          "tower": (51.5081, -0.0759), "airport": (51.4700, -0.4543)}
me = (51.5072, -0.0800)
print("my cell:", geohash(*me, 5), {k: geohash(*v, 5) for k, v in places.items()})

def nearby(point, radius_km, precision=5):
    cell_lat, cell_lon = 180 / 2 ** (precision * 5 // 2), 360 / 2 ** ((precision * 5 + 1) // 2)
    cells = {geohash(point[0] + dy * cell_lat, point[1] + dx * cell_lon, precision)
             for dy in (-1, 0, 1) for dx in (-1, 0, 1)}            # my cell + 8 neighbours
    cands = [k for k, v in places.items() if geohash(*v, precision) in cells]
    return sorted((round(haversine_km(point, places[k]), 2), k) for k in cands
                  if haversine_km(point, places[k]) <= radius_km)
print(nearby(me, 3))`,run:true}],
rel:{c:["hld.uber","hld.search","dsa.tree"]}});

MORE({id:"hld.microservices",
deep:`<p><b>Costs of microservices:</b> network calls instead of function calls (latency, partial failure), distributed transactions (sagas), data duplication, versioned APIs, many deployments, and the need for observability (tracing), service discovery and platform tooling. <b>Boundaries</b> should follow business capabilities (bounded contexts): each service owns its data; others access it through its API or events, never by sharing tables. A <b>modular monolith</b> (clear internal modules, one deployment) is often the best starting point.</p>`,
ex:[{t:"A request crossing services, and what can fail",h:`<pre class="plain">client → API gateway (auth, rate limit)
       → order-service: create order (own DB)
           → inventory-service: reserve items   (timeout? retry with idempotency key)
           → payment-service: charge            (declined? release inventory: saga compensation)
       ← 202 Accepted, order id
order-service publishes OrderPlaced → email, analytics, shipping consume asynchronously</pre>
<p>Every arrow needs a timeout, a retry policy (only for idempotent calls), and a circuit breaker so a slow dependency doesn't exhaust the caller's threads.</p>`}],
q:[{q:"What is a circuit breaker and why do services need one?",a:`<p>A wrapper around calls to a dependency that tracks failures. After too many failures it "opens" and fails fast for a cool-down period instead of waiting on timeouts, then lets a few trial requests through ("half-open") and closes if they succeed. It prevents cascading failures where threads pile up waiting on a sick dependency.</p>`,
 f:[["What should the caller do when the breaker is open?","Return a fallback: cached data, a default, a degraded feature, or a clear error, rather than hanging."]]},
 {q:"What's a service mesh?",a:`<p>Infrastructure (usually sidecar proxies like Envoy next to each service, managed by Istio/Linkerd) that handles service-to-service traffic: mTLS encryption, retries, timeouts, load balancing, traffic splitting for canaries and telemetry, without code changes in each service.</p>`,
 f:[["What's the cost?","Operational complexity, extra latency per hop and resource use for every sidecar; newer 'sidecarless' meshes reduce this."]]}],
fx:{0:[["What signals that it's time?","Teams block each other on one codebase and deploy pipeline, parts need very different scaling or tech, and the domain boundaries are well understood."]]}});

CON({id:"hld.cqrs",d:"hld",lv:3,after:"hld.microservices",n:"CQRS and event sourcing",
eli5:`A bank doesn't just remember your current balance; it keeps every deposit and withdrawal, and the balance is the sum. Event sourcing stores the list of things that happened. CQRS means the clerk who records transactions and the screen that shows balances use differently organised books.`,
body:`<p><b>CQRS (Command Query Responsibility Segregation):</b> separate the write model (commands that change state, enforcing business rules) from the read model (queries, often denormalised views optimised for each screen). The read side is updated from the write side's events, so it's eventually consistent. Benefits: each side scales and is modelled independently (e.g. writes in Postgres, reads in Elasticsearch and Redis).</p>
<p><b>Event sourcing:</b> store state as an append-only sequence of domain events (AccountOpened, MoneyDeposited, MoneyWithdrawn) instead of overwriting the current row. Current state is rebuilt by replaying events (with <b>snapshots</b> to avoid replaying millions). Benefits: a complete audit log, time travel ("what was the balance on 1 March?"), new read models built by replaying history, and natural integration via events. Costs: more complexity, event schema evolution, eventual consistency in read models, and harder ad-hoc queries.</p>
<p>They're often used together but are independent: CQRS without event sourcing (views updated from change data capture) is common and simpler.</p>`,
keys:["CQRS: separate write model and read models.","Event sourcing: the log of events is the source of truth.","Snapshots bound replay time.","Use them where audit history or very different read/write shapes justify the complexity."],
q:[{q:"When is event sourcing a good fit, and when is it overkill?",a:`<p>Good: domains where history matters (finance, ledgers, compliance, logistics tracking), complex workflows, or when many downstream systems consume changes. Overkill: CRUD apps where only the current state matters; the extra infrastructure, schema evolution and eventual consistency cost more than they give.</p>`,
 f:[["How do you change an event's schema after millions are stored?","Never edit stored events; version them and upcast old versions to the new shape when reading, or write new event types."],["How do you delete personal data (GDPR) from an immutable log?","Crypto-shredding: encrypt personal fields per user and delete the key, or keep personal data outside events and reference it."]]},
 {q:"A user updates their profile and immediately reloads, but the read model hasn't caught up. What do you do?",a:`<p>Options: return the new state directly from the command response and render it client-side; read from the write model for that user briefly; or wait until the read model reports processing the command's event position (read-your-writes via a version token).</p>`,
 f:[["How long is the lag usually?","Milliseconds to a few seconds; monitor projection lag as a key metric."]]},
 {q:"How do you rebuild a read model that has a bug?",a:`<p>Fix the projection code, create a new read store, replay all events from the start (or from a snapshot) into it while the old one keeps serving, then switch traffic when it catches up. This ability is one of event sourcing's main advantages.</p>`,
 f:[["What makes replay fast?","Parallelism by aggregate/partition, batching writes into the new store, and snapshots."]]}],
ex:[{t:"An event-sourced bank account with a snapshot and a separate read model",code:R`from dataclasses import dataclass

@dataclass(frozen=True)
class Event: account: str; kind: str; amount: int; seq: int

store = []                                    # append-only event log
def append(account, kind, amount): store.append(Event(account, kind, amount, len(store)))

def withdraw(account, amount):                # command: validate against current state
    if balance(account) < amount: raise ValueError("insufficient funds")
    append(account, "Withdrawn", amount)

def balance(account, upto=None, snapshot=(0, -1)):
    total, after = snapshot
    for e in store:
        if e.account == account and e.seq > after and (upto is None or e.seq <= upto):
            total += e.amount if e.kind == "Deposited" else -e.amount
    return total

append("acc1", "Deposited", 100); append("acc1", "Deposited", 50)
withdraw("acc1", 30); append("acc2", "Deposited", 999)
try: withdraw("acc1", 500)
except ValueError as e: print("rejected:", e)
print("now:", balance("acc1"), "| as of event #1:", balance("acc1", upto=1))
snap = (balance("acc1"), len(store) - 1)      # snapshot: state + last seq included
append("acc1", "Deposited", 5)
print("from snapshot:", balance("acc1", snapshot=snap))

read_model = {}                               # projection: a different shape for queries
for e in store:
    r = read_model.setdefault(e.account, {"balance": 0, "transactions": 0})
    r["balance"] += e.amount if e.kind == "Deposited" else -e.amount; r["transactions"] += 1
print(read_model)`,run:true}],
rel:{c:["hld.queues","dist.2pc","hld.microservices"]}});

MORE({id:"hld.availability",
deep:`<p><b>Availability math:</b> 99.9% allows ~8.8 hours downtime a year, 99.99% ~53 minutes, 99.999% ~5 minutes. Components in series multiply (two 99.9% services in a chain ≈ 99.8%); redundant components in parallel improve it (two independent 99% replicas ≈ 99.99%). <b>Techniques:</b> redundancy across zones and regions, health checks and automatic failover, timeouts and retries with exponential backoff and jitter, circuit breakers, bulkheads (isolate resource pools), graceful degradation, load shedding, and rate limiting. <b>Measure</b> with SLIs/SLOs and error budgets.</p>`,
ex:[{t:"Availability of chains and redundancy, and retries with backoff and jitter",code:R`import random
series = lambda *a: __import__("math").prod(a)
parallel = lambda a, n: 1 - (1 - a) ** n
print(f"LB 99.99% -> app 99.9% -> DB 99.95%: {series(.9999, .999, .9995):.4%}")
print(f"two independent 99.9% app zones: {parallel(.999, 2):.6%}")
for nines in (0.999, 0.9999, 0.99999):
    print(f"{nines:.3%} allows {(1 - nines) * 365 * 24 * 60:.0f} min/year down")

def backoff(attempt, base=0.1, cap=10):
    return random.uniform(0, min(cap, base * 2 ** attempt))   # "full jitter"
random.seed(1); print("retry delays:", [round(backoff(i), 2) for i in range(6)])`,run:true}],
q:[{q:"Active-active vs active-passive multi-region: trade-offs?",a:`<p>Active-passive: one region serves traffic and replicates to a standby; simpler data consistency, but failover takes time and the standby may be cold or lag (data loss = replication lag, the RPO). Active-active: all regions serve users nearby; better latency and instant failover, but writes in multiple regions need conflict handling or per-user home regions, and capacity must absorb a region loss.</p>`,
 f:[["What are RPO and RTO?","Recovery point objective: how much data you can lose (time). Recovery time objective: how long recovery may take."]]},
 {q:"Why can retries make an outage worse?",a:`<p>When a service is overloaded, every client retrying multiplies the load (retry storms), and layered retries multiply again (3 retries at each of 3 layers = 27×). Use retry budgets (limit retries to a small percentage of traffic), exponential backoff with jitter, retry only idempotent operations, and circuit breakers.</p>`,
 f:[["What is load shedding?","Deliberately rejecting some requests (lowest priority first) when overloaded, so the rest are served within their latency targets."]]}],
fx:{0:[["How do you test that it actually works?","Game days and chaos engineering: deliberately fail a zone or dependency in a controlled way and verify failover and alerts."]]}});

CON({id:"hld.metrics",d:"hld",lv:3,after:"hld.availability",n:"Monitoring at scale: metrics, logs, traces and SLOs",
eli5:`A hospital patient wears monitors for heartbeat and blood pressure, nurses write notes, and test results follow the patient between departments. Systems need the same: numbers over time, written records of events, and a trail showing where each request went.`,
body:`<p><b>The three signals:</b></p>
<ul><li><b>Metrics:</b> numeric time series (request rate, error rate, latency percentiles, CPU, queue depth). Cheap to store and alert on. Counters, gauges and histograms; latency is tracked with histograms so percentiles (p50, p95, p99) can be computed across servers.</li>
<li><b>Logs:</b> detailed records of discrete events, ideally structured (JSON) with a request ID. Expensive at scale; sample or set levels wisely.</li>
<li><b>Traces:</b> follow one request across services as a tree of spans with timings (OpenTelemetry). Essential for finding which hop is slow in microservices.</li></ul>
<p><b>What to watch:</b> the four golden signals (latency, traffic, errors, saturation), or RED for services (rate, errors, duration) and USE for resources (utilisation, saturation, errors).</p>
<p><b>SLI / SLO / SLA:</b> an SLI is a measured indicator (fraction of requests under 300 ms); an SLO is the internal target (99.9% over 30 days); an SLA is the contractual promise with penalties. The <b>error budget</b> (0.1% of requests) sets how much risk deploys may take; alert on budget burn rate rather than every blip.</p>
<p><b>Designing a metrics system</b> (a classic interview question): agents collect and push (or the system pulls/scrapes) metrics; ingestion through a queue; a time-series database storing compressed (timestamp, value) series by metric + labels; downsampling and retention tiers; a query layer and dashboards; an alert evaluator. Watch label <b>cardinality</b> (user_id as a label explodes the number of series).</p>`,
keys:["Metrics for alerting, logs for detail, traces for cross-service latency.","Track latency as histograms; average latency hides tail problems.","Alert on SLO burn rate, not raw thresholds.","Keep label cardinality bounded."],
q:[{q:"Why monitor p99 latency instead of the average?",a:`<p>Averages hide the tail: if 1% of requests take 5 s, the average may look fine while many users suffer. A single page load often makes dozens of backend calls, so a user hits the p99 path frequently. Percentiles from histograms show the real experience; also you can't average percentiles across servers, which is why histograms are aggregated instead.</p>`,
 f:[["Why can't you average p99s from 10 servers?","Percentiles aren't linear; you need the combined distribution, which histogram buckets (or sketches like t-digest) let you merge."]]},
 {q:"Design a metrics monitoring system like Prometheus/Datadog for 10,000 servers.",a:`<p>Collection: agents on each host gather metrics every 10 s and push to collectors (or collectors scrape). Ingestion: collectors write to Kafka to absorb bursts. Storage: a time-series database sharded by series ID, using delta-of-delta timestamp and XOR value compression (Gorilla), with recent data in memory and older data in object storage; downsample to 1-minute and 1-hour resolutions for long retention. Query: a service that fans out to shards and aggregates. Alerting: evaluators run rules continuously and route notifications with deduplication and silencing.</p>`,
 f:[["Estimate the write rate.","10,000 hosts × 1,000 series × 1 sample/10 s = 1M samples/s; at ~1.5 bytes per compressed sample that's ~130 GB/day before downsampling."],["Push or pull?","Pull (scraping) makes it easy to know when a target is down and to control load; push suits short-lived jobs and hosts behind firewalls. Many systems support both."]]},
 {q:"How do you avoid alert fatigue?",a:`<p>Alert on symptoms users feel (SLO burn), not on every cause (CPU 80%); use multi-window burn-rate alerts; route non-urgent issues to tickets instead of pages; deduplicate and group related alerts; and review every page: delete or fix alerts that weren't actionable.</p>`,
 f:[["What should every page include?","What is broken, the impact, a link to the dashboard and a runbook with first steps."]]}],
ex:[{t:"Latency percentiles from a histogram, and an error-budget burn rate",code:R`import random, bisect
random.seed(3)
latencies = [random.expovariate(1 / 80) for _ in range(9900)] + [random.uniform(1000, 3000) for _ in range(100)]
print(f"average {sum(latencies)/len(latencies):.0f} ms  <- looks fine")

buckets = [25, 50, 100, 250, 500, 1000, 2500, 5000]           # histogram bucket upper bounds (ms)
counts = [0] * (len(buckets) + 1)
for x in latencies: counts[bisect.bisect_left(buckets, x)] += 1
def percentile(p):
    target, seen = p * len(latencies), 0
    for i, c in enumerate(counts):
        seen += c
        if seen >= target: return f"<= {buckets[i]} ms" if i < len(buckets) else "> 5000 ms"
for p in (0.5, 0.95, 0.99, 0.999): print(f"p{p*100:g}: {percentile(p)}")

slo, window_h = 0.999, 30 * 24
errors_last_hour, requests_last_hour = 90, 36_000
burn = (errors_last_hour / requests_last_hour) / (1 - slo)
print(f"burn rate {burn:.1f}x: the monthly budget would be gone in {window_h / burn:.0f} hours")`,run:true}],
rel:{c:["cloud.observability","cloud.sre","hld.availability"]}});

MORE({id:"hld.ratelimit",
deep:`<p><b>Algorithms:</b> fixed window counter (simple; allows 2× bursts at window edges), sliding window log (exact; memory per request), sliding window counter (weights the previous window's count: cheap and close to exact), token bucket (bursts up to capacity, average rate), leaky bucket (smooth output). <b>Where:</b> API gateway or edge for coarse limits, the service for business limits (5 password attempts). <b>Keys:</b> user ID, API key, IP, or combinations; different tiers per plan.</p>`,
ex:[{t:"Fixed window's edge burst vs sliding window counter",code:R`def fixed_window(times, limit, w):
    counts, ok = {}, 0
    for t in times:
        k = int(t // w)
        if counts.get(k, 0) < limit: counts[k] = counts.get(k, 0) + 1; ok += 1
    return ok

def sliding_counter(times, limit, w):
    counts, ok = {}, 0
    for t in times:
        k = int(t // w); prev = counts.get(k - 1, 0); cur = counts.get(k, 0)
        weight = 1 - (t % w) / w                       # how much of the previous window overlaps
        if prev * weight + cur < limit: counts[k] = cur + 1; ok += 1
    return ok

burst = [59.0 + i * 0.01 for i in range(100)] + [60.0 + i * 0.01 for i in range(100)]   # 200 requests in 2 s
print("limit 100/min. fixed window allowed:", fixed_window(burst, 100, 60))
print("sliding window counter allowed:", sliding_counter(burst, 100, 60))`,run:true}],
q:[{q:"How do you rate-limit fairly across many API servers without a central bottleneck?",a:`<p>Centralised counters in Redis with atomic Lua scripts are the common answer (one round trip per request, sharded by key). To reduce latency and load, combine local token buckets per server (each gets a share of the limit) with periodic synchronisation, accepting slight inaccuracy.</p>`,
 f:[["What should happen if Redis is down?","Usually fail open (allow traffic) with local fallback limits, so a limiter outage doesn't become a full outage; fail closed only for security-critical limits."]]}],
fx:{0:[["Which one would you pick for an API?","Sliding window counter or token bucket: both are memory-cheap and avoid fixed-window edge bursts."]]}});

MORE({id:"hld.kvstore",
deep:`<p><b>Building blocks (Dynamo-style):</b> partition with consistent hashing and vnodes; replicate to N nodes; tunable quorums (W + R &gt; N for read-your-writes); versioning with vector clocks or hybrid timestamps; hinted handoff for temporary failures; read repair and anti-entropy with Merkle trees to fix divergence; gossip for membership and failure detection; storage engine: an LSM tree (write-ahead log + memtable + sorted SSTables + compaction + Bloom filters).</p>`,
ex:[{t:"Merkle trees find which key ranges differ between replicas",code:R`import hashlib
H = lambda s: hashlib.sha256(s.encode()).hexdigest()[:8]

def merkle(items):                         # items: sorted list of (key, value) for one key range
    level = [H(f"{k}={v}") for k, v in items]
    tree = [level]
    while len(level) > 1:
        level = [H(level[i] + (level[i + 1] if i + 1 < len(level) else "")) for i in range(0, len(level), 2)]
        tree.append(level)
    return tree

a = [(f"k{i}", f"v{i}") for i in range(8)]
b = a[:]; b[5] = ("k5", "STALE")
ta, tb = merkle(a), merkle(b)
print("roots equal?", ta[-1] == tb[-1])
idx = [0]                                   # walk down only into differing children
for depth in range(len(ta) - 2, -1, -1):
    idx = [c for i in idx for c in (2 * i, 2 * i + 1) if c < len(ta[depth]) and ta[depth][c] != tb[depth][c]]
print("differing keys:", [a[i][0] for i in idx], "found by comparing", len(ta), "levels, not all 8 values")`,run:true}],
q:[{q:"How does the storage engine handle a very high write rate?",a:`<p>An LSM tree: append each write to a write-ahead log for durability, insert into an in-memory sorted memtable, and flush full memtables to immutable sorted files (SSTables) sequentially. Reads check the memtable then SSTables (newest first), skipping files via Bloom filters. Background compaction merges SSTables and drops overwritten and deleted entries.</p>`,
 f:[["What's a tombstone?","A marker written for a delete; the old value disappears only when compaction merges past it."]]},
 {q:"How do nodes learn about each other and detect failures without a master?",a:`<p>Gossip: periodically each node exchanges membership state (with heartbeat counters) with a few random peers; information spreads epidemically in O(log N) rounds. A node whose heartbeat stops increasing is suspected and then marked down (phi accrual failure detectors adapt to network jitter).</p>`,
 f:[["Why not have every node ping every other?","O(N²) messages; gossip scales to thousands of nodes."]]}]});

MORE({id:"hld.idgen",
deep:`<p><b>Options:</b> database auto-increment (simple; single point of contention; ranges per server help), UUIDv4 (random, 128-bit, no coordination, but poor B-tree locality), <b>UUIDv7</b> (time-ordered UUID: index-friendly and now a standard), <b>Snowflake</b> (64-bit: 41 bits milliseconds since an epoch, 10 bits machine ID, 12 bits sequence: 4,096 IDs per ms per machine, roughly time-sortable), ticket servers, and ULIDs. Watch clock skew: if a clock goes backwards, wait or refuse rather than issue duplicate IDs.</p>`,
ex:[{t:"A Snowflake ID generator",code:R`import time, threading

class Snowflake:
    EPOCH = 1_700_000_000_000                       # custom epoch in ms
    def __init__(self, machine_id):
        assert 0 <= machine_id < 1024
        self.machine, self.seq, self.last, self.lock = machine_id, 0, -1, threading.Lock()
    def next_id(self):
        with self.lock:
            now = int(time.time() * 1000)
            if now < self.last: raise RuntimeError("clock moved backwards")
            if now == self.last:
                self.seq = (self.seq + 1) & 0xFFF           # 12 bits
                if self.seq == 0:                            # 4096 used this ms: wait
                    while now <= self.last: now = int(time.time() * 1000)
            else:
                self.seq = 0
            self.last = now
            return ((now - self.EPOCH) << 22) | (self.machine << 12) | self.seq

def decode(i): return {"ms": (i >> 22) + Snowflake.EPOCH, "machine": (i >> 12) & 0x3FF, "seq": i & 0xFFF}
g = Snowflake(machine_id=7)
ids = [g.next_id() for _ in range(5000)]
print(ids[0], decode(ids[0]))
print("unique:", len(set(ids)) == len(ids), "| sorted:", ids == sorted(ids))`,run:true}],
q:[{q:"Why are random UUIDv4 primary keys bad for some databases?",a:`<p>In a B-tree clustered index (MySQL InnoDB), random keys insert at random pages, causing page splits, poor cache locality and write amplification; sequential keys append to the end. Time-ordered IDs (UUIDv7, Snowflake, ULID) keep inserts near the end while staying globally unique.</p>`,
 f:[["Is exposing sequential IDs in URLs a problem?","They leak volume (competitors can count orders) and allow enumeration; use opaque or random public IDs and check authorisation regardless."]]}],
fx:{0:[["How do you assign machine IDs safely?","From a coordination service (ZooKeeper/etcd lease) or the deployment config, ensuring two live generators never share an ID."]]}});

CON({id:"hld.bloom",d:"hld",lv:3,after:"hld.caching",n:"Probabilistic structures: Bloom filters, HyperLogLog and Count-Min",
eli5:`A bouncer with a smudged guest list can always tell you "definitely not on the list", but sometimes says "maybe" for someone who isn't. That small mistake is worth it because the list fits on a sticky note instead of a phone book.`,
body:`<p>When exact answers would need too much memory, these structures trade a small, controlled error for tiny space:</p>
<ul><li><b>Bloom filter</b> (set membership): a bit array of m bits and k hash functions. Add: set k bits. Query: if any bit is 0, the item is <b>definitely absent</b>; if all are 1, it's <b>probably present</b>. No false negatives; false positive rate ≈ (1 − e^(−kn/m))^k. About 10 bits per item gives ~1% false positives, regardless of item size. No deletions (use a counting Bloom filter or cuckoo filter for that).</li>
<li><b>HyperLogLog</b> (count distinct): estimates the number of unique items (unique visitors) using ~12 KB for billions of items with ~0.8% error, based on the longest run of leading zeros in hashed values. Redis PFADD/PFCOUNT. Mergeable across servers.</li>
<li><b>Count-Min sketch</b> (frequencies): a small 2-D array of counters with one hash per row; estimate = min across rows. Overestimates only. Combined with a heap, it finds heavy hitters (top-K trending items) in streams.</li></ul>
<p><b>Uses:</b> skip disk reads for absent keys in LSM databases (Cassandra, RocksDB), avoid re-crawling URLs, cache penetration protection, "has this user seen this post", unique visitor counts, trending hashtags, and detecting malicious URLs in browsers.</p>`,
keys:["Bloom: 'no' is certain, 'yes' is probable.","~10 bits per item ≈ 1% false positives.","HyperLogLog counts distinct items in kilobytes.","Count-Min estimates frequencies (never under-counts)."],
q:[{q:"How does a web crawler use a Bloom filter, and what's the cost of a false positive?",a:`<p>Before fetching a URL, check the filter: if absent, crawl it and add it. A false positive makes the crawler skip a page it never saw, which is acceptable at a low rate (1 in 100 or 1,000) given the memory saved (billions of URLs in a few GB instead of hundreds of GB).</p>`,
 f:[["Why is a false negative impossible?","Adding an item sets all its k bits, and bits are never cleared, so a later query for that item finds them all set."],["How do you size it for 1 billion URLs at 1% error?","m ≈ −n ln p / (ln 2)² ≈ 9.6 bits per item ≈ 1.2 GB, with k ≈ 7 hash functions."]]},
 {q:"How would you count unique daily visitors across 50 servers?",a:`<p>Each server keeps a HyperLogLog for the day and adds hashed visitor IDs. HyperLogLogs merge by taking the per-register maximum, so the aggregator merges all 50 to get the global estimate: kilobytes of data instead of a set of millions of IDs.</p>`,
 f:[["Can you also get weekly uniques?","Yes: merge the seven daily HLLs, which is correct (unlike summing daily counts, which double-counts repeat visitors)."]]},
 {q:"Find the top 100 trending hashtags in a stream of millions per minute.",a:`<p>A Count-Min sketch estimates each hashtag's frequency in tiny memory; alongside it, a min-heap of size 100 keeps the current heavy hitters (when an item's estimated count beats the heap's minimum, it enters). Use one sketch per time bucket (per minute) and sum the recent buckets for a sliding window. Shard by hashtag and merge heaps for the global view.</p>`,
 f:[["Why does Count-Min never underestimate?","Each counter includes the item's true count plus collisions from others; taking the minimum reduces, but can't remove, the overcount."]]}],
ex:[{t:"A Bloom filter, measured, and a tiny HyperLogLog",code:R`import hashlib, math

class Bloom:
    def __init__(self, n, p):
        self.m = math.ceil(-n * math.log(p) / math.log(2) ** 2)
        self.k = max(1, round(self.m / n * math.log(2)))
        self.bits = bytearray((self.m + 7) // 8)
    def _idx(self, item):
        d = hashlib.sha256(item.encode()).digest()
        h1, h2 = int.from_bytes(d[:8], "big"), int.from_bytes(d[8:16], "big")
        return ((h1 + i * h2) % self.m for i in range(self.k))   # double hashing
    def add(self, item):
        for i in self._idx(item): self.bits[i // 8] |= 1 << (i % 8)
    def __contains__(self, item):
        return all(self.bits[i // 8] >> (i % 8) & 1 for i in self._idx(item))

bf = Bloom(n=5_000, p=0.01)
for i in range(5_000): bf.add(f"https://site/{i}")
fp = sum(f"https://other/{i}" in bf for i in range(5_000)) / 5_000
print(f"{bf.m} bits ({bf.m/8/1024:.0f} KB), k={bf.k}, measured false positives {fp:.2%}")
print("no false negatives:", all(f"https://site/{i}" in bf for i in range(5_000)))

def hll_count(items, b=10):
    m = 1 << b; reg = [0] * m
    for it in items:
        x = int(hashlib.sha1(it.encode()).hexdigest(), 16) & ((1 << 64) - 1)
        j, w = x >> (64 - b), x & ((1 << (64 - b)) - 1)
        reg[j] = max(reg[j], (64 - b) - w.bit_length() + 1)       # leading zeros + 1
    est = 0.7213 / (1 + 1.079 / m) * m * m / sum(2.0 ** -r for r in reg)
    zeros = reg.count(0)
    return m * math.log(m / zeros) if est < 2.5 * m and zeros else est
users = [f"user{i % 12_000}" for i in range(30_000)]                # 12,000 distinct
print(f"HyperLogLog estimate {hll_count(users):,.0f} vs true 12,000, using {1 << 10} small registers")`,run:true}],
rel:{c:["hld.crawler","hld.leaderboard","hld.kvstore"]}});
}
