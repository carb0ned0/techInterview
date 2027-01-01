// Ladder problems for the system-design lessons (part 2: Challenges for the building-block lessons).

P({id:"lh31",tp:"sysd",c:"hld.intro",t:"Find the bottleneck and fix it",d:"H",pr:2,p:`A request passes through every tier. Each tier is <code>(name, qps_per_instance, instances, calls_per_request)</code>; calls_per_request can be fractional (0.5 = half the requests reach it, e.g. after a cache). Write <code>plan(tiers, target)</code> returning <code>(max_qps, bottleneck, extra)</code>: the most requests/second the system handles today (an int, rounded down), the tier that limits it (first one on a tie), and a dict tier → extra instances needed to serve <code>target</code> QPS (only tiers that need more).`,
sig:"plan(tiers, target)",st:R`import math

def plan(tiers, target):
    pass`,
setup:R`TIERS = [("lb", 50000, 2, 1), ("app", 800, 10, 1), ("cache", 20000, 3, 3), ("db", 3000, 1, 0.5)]`,
T:[["plan(TIERS, 10000)","(6000, 'db', {'app': 3, 'db': 1})"],["plan(TIERS, 5000)","(6000, 'db', {})"],["plan([('only', 100, 1, 2)], 120)","(50, 'only', {'only': 2})"]],
h:["A tier with q per instance and n instances supports q·n / calls_per_request user requests per second.","Instances needed for the target: ceil(target · calls / q)."],
sol:R`import math

def plan(tiers, target):
    caps = {name: q * n / calls for name, q, n, calls in tiers}
    bottleneck = min(caps, key=caps.get)
    extra = {}
    for name, q, n, calls in tiers:
        need = math.ceil(target * calls / q)
        if need > n:
            extra[name] = need - n
    return int(caps[bottleneck]), bottleneck, extra`,
why:`System throughput is the minimum over tiers; scaling anything but the bottleneck buys nothing until it moves.`,
w:["Add servers everywhere.","Compute each tier's capacity in user requests and take the minimum.",["Capacity per tier","Minimum is the bottleneck","Instances needed for the target"],"Forgetting fan-out: a tier called 3 times per request needs 3× the capacity."]});

P({id:"lh32",tp:"sysd",c:"hld.estimation",t:"Forecast hot and cold storage",d:"H",pr:2,p:`A photo service gets <code>uploads_per_day</code> in year 1, growing by <code>growth</code> (0.5 = +50%) each year. Each upload stores the original (<code>size_mb</code>) plus <code>thumbs</code> thumbnails of <code>thumb_kb</code>. Hot data is kept <code>replicas</code> times. Originals move to cold storage (erasure-coded, 1.5× overhead) once they are <code>cold_after</code> full years old; thumbnails stay hot. Write <code>forecast(...)</code> returning, for each year end, <code>(hot_pb, cold_pb)</code> rounded to 2 (MB = 10⁶, KB = 10³, PB = 10¹⁵ bytes, 365-day years).`,
sig:"forecast(uploads_per_day, years, growth, size_mb, thumbs, thumb_kb, replicas=3, cold_after=1)",st:R`def forecast(uploads_per_day, years, growth, size_mb, thumbs, thumb_kb, replicas=3, cold_after=1):
    pass`,
T:[["forecast(1_000_000, 3, 0.5, 3, 3, 30)","[(3.38, 0.0), (5.17, 1.64), (7.86, 4.11)]"],["forecast(1_000_000, 2, 0.0, 2, 0, 0, cold_after=5)","[(2.19, 0.0), (4.38, 0.0)]"],["forecast(10, 1, 0, 1, 1, 1)","[(0.0, 0.0)]"]],
h:["Work out each year's upload count once, then at every year end sum over the years written so far.","Data written in year j is cold at the end of year y when y − j ≥ cold_after."],
sol:R`def forecast(uploads_per_day, years, growth, size_mb, thumbs, thumb_kb, replicas=3, cold_after=1):
    yearly = [uploads_per_day * (1 + growth) ** j * 365 for j in range(years)]
    out = []
    for y in range(years):
        hot = cold = 0.0
        for j in range(y + 1):
            n = yearly[j]
            hot += n * thumbs * thumb_kb * 1e3 * replicas
            original = n * size_mb * 1e6
            if y - j >= cold_after:
                cold += original * 1.5
            else:
                hot += original * replicas
        out.append((round(hot / 1e15, 2), round(cold / 1e15, 2)))
    return out`,
why:`Tiering turns 3× replication into 1.5× for data nobody reads, which is where most of the bytes end up.`,
w:["One flat number for 'storage' with no growth or tiering.","Model each year's cohort and where it lives.",["Uploads per year with growth","Thumbnails always hot","Originals hot, then cold"],"Applying replication to cold data that is already erasure-coded."]});

P({id:"lh33",tp:"sysd",c:"hld.scaling",t:"Autoscaling with warm-up",d:"H",pr:2,p:`Simulate an autoscaler minute by minute. <code>load[t]</code> is requests in minute t; each ready instance serves <code>cap</code> per minute; requests beyond capacity are dropped. After serving, compute <code>desired = max(min_inst, ceil(load / (cap · target)))</code>. If desired exceeds ready + pending, launch the difference; new instances become ready at the start of minute t + warmup. If desired is below ready and nothing is pending, scale down to desired at once. Return <code>(dropped_total, ready_count_each_minute)</code>.`,
sig:"simulate(load, cap, start, warmup, target=0.7, min_inst=1)",st:R`import math

def simulate(load, cap, start, warmup, target=0.7, min_inst=1):
    pass`,
T:[["simulate([100, 100, 300, 300, 300, 300, 100, 100], 50, 3, 2)","(300, [3, 3, 3, 3, 9, 9, 9, 3])"],["simulate([100, 100, 300, 300, 300, 300, 100, 100], 50, 3, 0)","(150, [3, 3, 3, 9, 9, 9, 9, 3])"],["simulate([10, 10], 50, 1, 3)","(0, [1, 1])"]],
h:["Keep a list of the minutes at which pending instances become ready; at the start of each minute move those to ready.","With warmup 0, launched instances are ready next minute (they're added at the start of t + 0, which has already passed: treat ready_at ≤ t as ready)."],
sol:R`import math

def simulate(load, cap, start, warmup, target=0.7, min_inst=1):
    ready, pending, history, dropped = start, [], [], 0
    for t, l in enumerate(load):
        ready += sum(1 for p in pending if p <= t)
        pending = [p for p in pending if p > t]
        dropped += l - min(l, ready * cap)
        history.append(ready)
        desired = max(min_inst, math.ceil(l / (cap * target)))
        if desired > ready + len(pending):
            pending += [t + warmup] * (desired - ready - len(pending))
        elif desired < ready and not pending:
            ready = desired
    return dropped, history`,
why:`Warm-up time is why autoscaling drops traffic during a spike; it's the reason for headroom (target < 1) and pre-warming.`,
w:["Assume new instances serve instantly.","Model the delay between deciding and serving.",["Activate instances whose warm-up ended","Serve and count drops","Decide and launch"],"Launching again every minute while earlier launches are still warming up."]});

P({id:"lh34",tp:"sysd",c:"hld.lb",t:"Consistent hashing with bounded loads",d:"H",pr:2,p:`Plain consistent hashing can pile many keys onto one server. With bounded loads, every server takes at most <code>ceil(c · keys / servers)</code> keys: a key walks clockwise from its position (first position ≥ h, wrapping) to the first server that still has room. Write <code>assign(ring, keys, c)</code> where ring is a sorted list of <code>(position, server)</code> and keys a list of <code>(key, h)</code> processed in order; return a dict server → list of keys for every server.`,
sig:"assign(ring, keys, c)",st:R`import bisect, math

def assign(ring, keys, c):
    pass`,
setup:R`RING = [(10, "a"), (50, "b"), (90, "c")]
HOT = [("k1", 1), ("k2", 3), ("k3", 5), ("k4", 7), ("k5", 8), ("k6", 9)]`,
T:[["assign(RING, HOT, 1.25)","{'a': ['k1', 'k2', 'k3'], 'b': ['k4', 'k5', 'k6'], 'c': []}"],["assign(RING, HOT, 100)","{'a': ['k1', 'k2', 'k3', 'k4', 'k5', 'k6'], 'b': [], 'c': []}"],["assign(RING, [('x', 95), ('y', 60)], 1)","{'a': ['x'], 'b': [], 'c': ['y']}"]],
h:["limit = ceil(c · len(keys) / number of distinct servers).","From the bisect start, try ring[(i + k) % len(ring)] for k = 0, 1, … until a server has room."],
sol:R`import bisect, math

def assign(ring, keys, c):
    servers = sorted({s for _, s in ring})
    limit = math.ceil(c * len(keys) / len(servers))
    positions = [p for p, _ in ring]
    load = {s: 0 for s in servers}
    out = {s: [] for s in servers}
    for key, h in keys:
        i = bisect.bisect_left(positions, h)
        for k in range(len(ring)):
            s = ring[(i + k) % len(ring)][1]
            if load[s] < limit:
                load[s] += 1
                out[s].append(key)
                break
    return out`,
why:`The cap keeps any server within c × the average load while most keys still land where plain consistent hashing would put them.`,
w:["Rehash overloaded keys randomly (breaks stickiness).","Spill to the next server clockwise when the owner is full.",["Compute the cap","Walk clockwise","Take the first server with room"],"A cap below the average (c < 1) leaves keys with nowhere to go."]});

P({id:"lh35",tp:"sysd",c:"hld.caching",t:"Stop a cache stampede",d:"H",pr:2,p:`A key's value takes <code>latency</code> seconds to fetch and stays cached for <code>ttl</code> seconds after it arrives (a request at time t is a hit while arrival ≤ t &lt; arrival + ttl). Without coalescing, every request that misses triggers its own fetch, even if one is already in flight. With coalescing, a request that misses waits for an in-flight fetch of the same key. Write <code>calls(requests, latency, ttl, coalesce)</code> returning the number of backend fetches for a list of <code>(time, key)</code> requests, and <code>compare(...)</code> returning <code>(without, with)</code>. The requests can come in any order.`,
sig:"calls(requests, latency, ttl, coalesce) / compare(requests, latency, ttl)",st:R`def calls(requests, latency, ttl, coalesce):
    pass

def compare(requests, latency, ttl):
    pass`,
T:[["compare([(0, 'k'), (1, 'k'), (2, 'k'), (3, 'k'), (12, 'k')], 5, 10)","(4, 1)"],["compare([(0, 'a'), (0, 'b'), (1, 'a'), (16, 'a'), (17, 'a'), (30, 'b')], 5, 10)","(6, 4)"],["compare([], 1, 1)","(0, 0)"]],
h:["Remember the fill times of each key's fetches (request time + latency).","Cached at t: some fill f with f ≤ t < f + ttl. In flight: some fill f > t."],
sol:R`def calls(requests, latency, ttl, coalesce):
    fills, n = {}, 0
    for t, key in sorted(requests):
        fs = fills.setdefault(key, [])
        if any(f <= t < f + ttl for f in fs):
            continue
        if coalesce and any(t < f for f in fs):
            continue
        n += 1
        fs.append(t + latency)
    return n

def compare(requests, latency, ttl):
    return calls(requests, latency, ttl, False), calls(requests, latency, ttl, True)`,
why:`When a hot key expires, thousands of requests miss at once; coalescing turns them into one backend call.`,
w:["Let every miss hit the database.","One fetch per key at a time; others wait for it.",["Track fills","Hit if fresh","Wait if in flight","Else fetch"],"A popular key expiring under load takes the database down."]});

P({id:"lh36",tp:"sysd",c:"hld.cdn",t:"Edge, shield, origin",d:"H",pr:2,p:`A CDN has many edge caches and one shield cache in front of the origin, all with the same <code>ttl</code>. For each <code>(time, edge, path)</code> request: served from the edge if that edge has a fresh copy; else from the shield if it has one (the edge then caches it); else from the origin (the shield and the edge cache it). An entry cached at time c is fresh while t &lt; c + ttl; a copy in an edge counts from the moment that edge stored it, however old the shield's copy was. Write <code>tiered(requests, ttl)</code> returning <code>(sources, origin_hits)</code>.`,
sig:"tiered(requests, ttl)",st:R`def tiered(requests, ttl):
    pass`,
T:[["tiered([(0, 'fra', '/a'), (1, 'lon', '/a'), (2, 'fra', '/a'), (3, 'nyc', '/a'), (12, 'fra', '/a')], 10)","(['origin', 'shield', 'edge', 'shield', 'origin'], 2)"],["tiered([(0, 'e1', '/x'), (0, 'e1', '/y'), (5, 'e2', '/x')], 3)","(['origin', 'origin', 'origin'], 3)"],["tiered([], 5)","([], 0)"]],
h:["Keep edge entries keyed by (edge, path) and shield entries keyed by path."],
sol:R`def tiered(requests, ttl):
    edge, shield, sources = {}, {}, []
    for t, e, path in requests:
        if (e, path) in edge and t < edge[(e, path)] + ttl:
            sources.append("edge")
            continue
        if path in shield and t < shield[path] + ttl:
            sources.append("shield")
        else:
            sources.append("origin")
            shield[path] = t
        edge[(e, path)] = t
    return sources, sources.count("origin")`,
why:`Without a shield, every edge misses to the origin separately; the shield collapses them into one fetch per path.`,
w:["Edges go straight to the origin.","Add a mid-tier cache that all edges share.",["Edge hit","Shield hit fills the edge","Origin fills both"],"An origin overwhelmed by the same file fetched from 200 edges."]});

P({id:"lh37",tp:"sysd",c:"hld.sqlnosql",t:"A secondary index you maintain yourself",d:"H",pr:2,p:`Many key-value stores look up only by key. Build <code>Store(indexed_fields)</code> with <code>put(id, doc)</code> (insert or overwrite), <code>delete(id)</code>, <code>find(field, value)</code> → sorted ids (KeyError for a field that isn't indexed) and <code>index_size()</code> → total index entries. Overwrites and deletes must remove stale index entries, and empty buckets should disappear.`,
sig:"class Store",st:R`class Store:
    def __init__(self, indexed_fields):
        pass

    def put(self, id, doc):
        pass

    def delete(self, id):
        pass

    def find(self, field, value):
        pass

    def index_size(self):
        pass`,
setup:R`def demo():
    s = Store(["city", "plan"])
    s.put(1, {"name": "Ann", "city": "Oslo", "plan": "pro"})
    s.put(2, {"name": "Bo", "city": "Rome", "plan": "pro"})
    s.put(3, {"name": "Cy", "city": "Oslo"})
    a = (s.find("city", "Oslo"), s.find("plan", "pro"), s.index_size())
    s.put(1, {"name": "Ann", "city": "Rome", "plan": "free"})
    b = (s.find("city", "Oslo"), s.find("city", "Rome"), s.find("plan", "pro"), s.index_size())
    s.delete(2)
    c = (s.find("city", "Rome"), s.index_size())
    return a, b, c

def err(f):
    try:
        return f()
    except Exception as e:
        return type(e).__name__`,
T:[["demo()[0]","([1, 3], [1, 2], 5)"],["demo()[1]","([3], [1, 2], [2], 5)"],["[demo()[2][:2], err(lambda: Store(['city']).find('name', 'Ann'))]","[([1], 3), 'KeyError']"]],
h:["Keep idx[field][value] = set of ids.","Before writing a doc, remove the old doc's entries (the same helper serves delete)."],
sol:R`class Store:
    def __init__(self, indexed_fields):
        self.docs = {}
        self.idx = {f: {} for f in indexed_fields}

    def _unindex(self, id):
        old = self.docs.get(id)
        if not old:
            return
        for f, buckets in self.idx.items():
            if f in old:
                ids = buckets[old[f]]
                ids.discard(id)
                if not ids:
                    del buckets[old[f]]

    def put(self, id, doc):
        self._unindex(id)
        self.docs[id] = dict(doc)
        for f, buckets in self.idx.items():
            if f in doc:
                buckets.setdefault(doc[f], set()).add(id)

    def delete(self, id):
        self._unindex(id)
        self.docs.pop(id, None)

    def find(self, field, value):
        if field not in self.idx:
            raise KeyError(field)
        return sorted(self.idx[field].get(value, ()))

    def index_size(self):
        return sum(len(ids) for buckets in self.idx.values() for ids in buckets.values())`,
why:`Every write now touches the index too: that's the write cost NoSQL stores make you pay explicitly for fast lookups by another field.`,
w:["Scan every document on each find.","Maintain value → ids maps alongside the data.",["Index on put","Unindex the old version first","Unindex on delete"],"Overwriting a doc but leaving its old value in the index: find returns ghosts."]});

P({id:"lh38",tp:"sysd",c:"hld.datamodel",t:"Partition time-series by device and day",d:"H",pr:2,p:`Sensor readings <code>(device, ts, value)</code> (ts in seconds) are stored in partitions keyed <code>(device, ts // 86400)</code>, each sorted by ts. Write <code>build(readings)</code> → dict of partitions, and <code>query(parts, device, start, end)</code> → <code>(values, partitions_read)</code>: values of that device with start ≤ ts &lt; end in time order, and how many existing partitions the query had to open.`,
sig:"build(readings) / query(parts, device, start, end)",st:R`DAY = 86400

def build(readings):
    pass

def query(parts, device, start, end):
    pass`,
setup:R`DATA = [("d1", 10, 1.0), ("d1", 86400 + 5, 2.0), ("d2", 20, 9.0), ("d1", 30, 1.5),
        ("d1", 3 * 86400 + 1, 4.0), ("d1", 86400 + 1, 1.8)]`,
T:[["sorted(build(DATA))","[('d1', 0), ('d1', 1), ('d1', 3), ('d2', 0)]"],["query(build(DATA), 'd1', 0, 2 * 86400)","([1.0, 1.5, 1.8, 2.0], 2)"],["[query(build(DATA), 'd1', 86400 + 2, 4 * 86400), query(build(DATA), 'd3', 0, 10 ** 6)]","[([2.0, 4.0], 2), ([], 0)]"]],
h:["The days touched are range(start // DAY, (end − 1) // DAY + 1); skip days with no partition."],
sol:R`DAY = 86400

def build(readings):
    parts = {}
    for device, ts, value in readings:
        parts.setdefault((device, ts // DAY), []).append((ts, value))
    for p in parts.values():
        p.sort()
    return parts

def query(parts, device, start, end):
    values, read = [], 0
    for day in range(start // DAY, (end - 1) // DAY + 1):
        p = parts.get((device, day))
        if p is None:
            continue
        read += 1
        values += [v for ts, v in p if start <= ts < end]
    return values, read`,
why:`The partition key matches the query: one device over a time range touches a handful of small partitions instead of the whole table.`,
w:["One partition per device that grows forever.","Device plus time bucket, so partitions stay bounded and queries touch few.",["Bucket by day","Sort within a partition","Read only the days in range"],"Partitioning only by day: every write of the day hits one hot partition."]});

P({id:"lh39",tp:"sysd",c:"hld.sharding",t:"Rebalance logical shards with minimal moves",d:"H",pr:2,p:`Data lives in many small logical shards spread over nodes. Write <code>rebalance(assign, nodes)</code> for a new node list (some added, some removed). Each final node holds q or q + 1 shards (q = total // nodes); the extra +1 slots go to the nodes that currently hold the most (ties by name). Removed nodes give up all shards; over-full nodes give up their highest-numbered shards. Freed shards, in increasing order, go to under-full nodes in name order. Return <code>(new_assign, moves)</code>, moves being <code>(shard, from, to)</code> in the order made. In <code>new_assign</code> each node's shards are in increasing order; in <code>assign</code> they can be in any order.`,
sig:"rebalance(assign, nodes)",st:R`def rebalance(assign, nodes):
    pass`,
T:[["rebalance({'a': [0, 1, 2, 3, 4, 5], 'b': [6, 7, 8, 9, 10, 11]}, ['a', 'b', 'c'])","({'a': [0, 1, 2, 3], 'b': [6, 7, 8, 9], 'c': [4, 5, 10, 11]}, [(4, 'a', 'c'), (5, 'a', 'c'), (10, 'b', 'c'), (11, 'b', 'c')])"],["rebalance({'a': [0, 1], 'b': [2, 3], 'c': [4, 5]}, ['a', 'b'])","({'a': [0, 1, 4], 'b': [2, 3, 5]}, [(4, 'c', 'a'), (5, 'c', 'b')])"],["rebalance({'a': [0, 1, 2], 'b': [3, 4]}, ['a', 'b'])","({'a': [0, 1, 2], 'b': [3, 4]}, [])"]],
h:["q, r = divmod(total, len(nodes)); order nodes by (−current count, name); the first r get q + 1.","Pool = (shard, from) pairs; sort it; give each to the first node (by name) below its target."],
sol:R`def rebalance(assign, nodes):
    nodes = sorted(nodes)
    total = sum(len(v) for v in assign.values())
    q, r = divmod(total, len(nodes))
    pool = [(s, n) for n, shards in assign.items() if n not in nodes for s in shards]
    current = {n: sorted(assign.get(n, [])) for n in nodes}
    order = sorted(nodes, key=lambda n: (-len(current[n]), n))
    cap = {n: q + (1 if i < r else 0) for i, n in enumerate(order)}
    for n in nodes:
        while len(current[n]) > cap[n]:
            pool.append((current[n].pop(), n))
    pool.sort()
    moves = []
    for s, src in pool:
        for n in nodes:
            if len(current[n]) < cap[n]:
                current[n].append(s)
                moves.append((s, src, n))
                break
    return {n: sorted(v) for n, v in current.items()}, moves`,
why:`Moving whole logical shards, and only the surplus, keeps data movement close to the theoretical minimum of total / nodes per new node.`,
w:["hash(key) % N: changing N moves almost every key.","Many fixed logical shards, moved between nodes.",["Targets of q or q+1","Free shards from removed and over-full nodes","Fill under-full nodes"],"Giving the +1 slots to empty nodes, which forces extra moves."]});

P({id:"lh40",tp:"sysd",c:"hld.replication",t:"Fail over safely",d:"H",pr:2,p:`The leader of a cluster died. It had written up to <code>leader_end</code>; writes up to <code>commit</code> were acknowledged to clients. <code>followers</code> maps name → <code>(applied_index, reachable)</code>. A new leader can be elected only if reachable followers form a majority of the whole cluster (followers + the dead leader). It's the reachable follower with the highest index (ties by name). Write <code>failover(leader_end, commit, followers)</code> returning <code>(new_leader, lost, acked_lost, truncate)</code>: writes the old leader had that the new one lacks; acknowledged writes lost; and the sorted <code>(follower, entries)</code> that must be truncated (followers ahead of the new leader, e.g. unreachable ones). No majority → <code>(None, 0, 0, [])</code>.`,
sig:"failover(leader_end, commit, followers)",st:R`def failover(leader_end, commit, followers):
    pass`,
T:[["failover(100, 97, {'f1': (97, True), 'f2': (95, True), 'f3': (99, False), 'f4': (90, True)})","('f1', 3, 0, [('f3', 2)])"],["failover(100, 98, {'f1': (98, True), 'f2': (98, True)})","('f1', 2, 0, [])"],["failover(10, 10, {'f1': (10, True), 'f2': (10, False), 'f3': (9, False), 'f4': (9, False)})","(None, 0, 0, [])"]],
h:["total = len(followers) + 1; need total // 2 + 1 reachable followers.","truncate: every follower (reachable or not) whose index exceeds the new leader's."],
sol:R`def failover(leader_end, commit, followers):
    total = len(followers) + 1
    up = {f: i for f, (i, ok) in followers.items() if ok}
    if len(up) < total // 2 + 1:
        return None, 0, 0, []
    new = min(up, key=lambda f: (-up[f], f))
    idx = up[new]
    truncate = sorted((f, i - idx) for f, (i, ok) in followers.items() if i > idx)
    return new, leader_end - idx, max(0, commit - idx), truncate`,
why:`Electing the most up-to-date reachable follower minimises loss; acknowledged writes survive only if they reached that follower, which is why quorum acks matter.`,
w:["Promote whichever follower answers first.","Majority, then most up-to-date, then reconcile the rest.",["Check quorum","Pick the highest index","Count losses","Truncate followers that are ahead"],"A minority side electing its own leader: split brain."]});

P({id:"lh41",tp:"sysd",c:"hld.cap",t:"Merge versions with version vectors",d:"H",pr:2,p:`In an AP store, replicas accept writes during a partition and attach a version vector (node → counter). Write <code>descends(a, b)</code> (a has seen everything b has: every counter of b is ≤ a's, missing = 0) and <code>merge(versions)</code> for a list of <code>(vector, value)</code>: drop every version that another version strictly descends from, keep one copy of identical vectors (zeros don't count), and return the sorted values that remain (the siblings the client must reconcile).`,
sig:"descends(a, b) / merge(versions)",st:R`def descends(a, b):
    pass

def merge(versions):
    pass`,
T:[["merge([({'a': 1}, 'x'), ({'a': 2}, 'y')])","['y']"],["merge([({'a': 2, 'b': 1}, 'cart+milk'), ({'a': 2, 'c': 1}, 'cart+eggs'), ({'a': 1}, 'cart')])","['cart+eggs', 'cart+milk']"],["[descends({'a': 1}, {'a': 1, 'b': 0}), descends({}, {'a': 1}), merge([({'a': 1, 'b': 0}, 'p'), ({'a': 1}, 'p')])]","[True, False, ['p']]"]],
h:["Normalise vectors by dropping zero counters before comparing for equality.","A version is dropped if some other version descends from it and has a different normalised vector."],
sol:R`def descends(a, b):
    return all(a.get(k, 0) >= v for k, v in b.items())

def _norm(v):
    return {k: x for k, x in v.items() if x}

def merge(versions):
    keep = []
    for i, (vv, val) in enumerate(versions):
        n = _norm(vv)
        dominated = any(descends(ow, vv) and _norm(ow) != n for j, (ow, _) in enumerate(versions) if j != i)
        duplicate = any(_norm(versions[j][0]) == n for j in range(i))
        if not dominated and not duplicate:
            keep.append(val)
    return sorted(keep)`,
why:`Vectors tell 'newer' apart from 'concurrent'; only concurrent versions become siblings, so the client merges exactly the real conflicts.`,
w:["Last write wins by timestamp (silently loses one cart).","Compare version vectors; keep concurrent versions.",["descends","Drop dominated","Drop duplicates"],"Treating {'a': 1, 'b': 0} and {'a': 1} as different versions."]});

P({id:"lh42",tp:"sysd",c:"hld.queues",t:"Visibility timeouts and a dead-letter queue",d:"H",pr:2,p:`One consumer works through a queue. All messages are visible at time 0, in order. Each step the consumer takes the first visible message (queue order), which counts as a receive and takes 1 second. Outcomes come from <code>messages[id]</code>, one per receive ("ok" or "crash"; missing = crash). "ok" deletes it. On "crash" it becomes visible again at receive time + timeout; but if that was its <code>max_receives</code>-th receive, it moves to the DLQ instead. When nothing is visible the consumer waits for the next message to reappear. Return <code>(log, dlq)</code> with log entries <code>(time, id, outcome)</code>.`,
sig:"process(messages, timeout, max_receives)",st:R`def process(messages, timeout, max_receives):
    pass`,
T:[["process({'m1': ['ok'], 'm2': ['crash', 'ok'], 'm3': ['ok']}, 5, 3)","([(0, 'm1', 'ok'), (1, 'm2', 'crash'), (2, 'm3', 'ok'), (6, 'm2', 'ok')], [])"],["process({'bad': ['crash', 'crash', 'crash'], 'good': ['ok']}, 2, 3)","([(0, 'bad', 'crash'), (1, 'good', 'ok'), (2, 'bad', 'crash'), (4, 'bad', 'crash')], ['bad'])"],["process({}, 1, 1)","([], [])"]],
h:["Keep [id, visible_at, receives] lists in queue order; ready = those with visible_at ≤ t.","If none is ready, jump t to the smallest visible_at."],
sol:R`def process(messages, timeout, max_receives):
    queue = [[mid, 0, 0] for mid in messages]
    t, log, dlq = 0, [], []
    while queue:
        ready = [m for m in queue if m[1] <= t]
        if not ready:
            t = min(m[1] for m in queue)
            continue
        m = ready[0]
        m[2] += 1
        outs = messages[m[0]]
        ok = m[2] <= len(outs) and outs[m[2] - 1] == "ok"
        log.append((t, m[0], "ok" if ok else "crash"))
        if ok:
            queue.remove(m)
        elif m[2] >= max_receives:
            queue.remove(m)
            dlq.append(m[0])
        else:
            m[1] = t + timeout
        t += 1
    return log, dlq`,
why:`The visibility timeout gives at-least-once delivery without losing crashed work; the DLQ stops one poison message from being retried forever.`,
w:["Delete on receive (a crash loses the message).","Hide on receive, delete on success, reappear on timeout.",["Receive the first visible","ok → delete","crash → reappear or DLQ"],"A poison message blocking the queue forever with no receive limit."]});

P({id:"lh43",tp:"sysd",c:"hld.kafka",t:"Partition assignors and consumer lag",d:"H",pr:2,p:`Write <code>assign(topics, consumers, strategy)</code> where topics maps name → partition count. Consumers are taken in sorted order. "range": per topic (in sorted order), consumer i gets a contiguous block, with the first n % c consumers getting one extra. "roundrobin": list every <code>(topic, partition)</code> sorted and deal them out in turn. Return consumer → list of <code>(topic, p)</code>. Then <code>lag(assignment, end, committed)</code> → consumer → total lag (end offset − committed, missing commit = 0).`,
sig:"assign(topics, consumers, strategy) / lag(assignment, end, committed)",st:R`def assign(topics, consumers, strategy):
    pass

def lag(assignment, end, committed):
    pass`,
T:[["assign({'a': 3, 'b': 3}, ['c2', 'c1'], 'range')","{'c1': [('a', 0), ('a', 1), ('b', 0), ('b', 1)], 'c2': [('a', 2), ('b', 2)]}"],["assign({'a': 3, 'b': 3}, ['c2', 'c1'], 'roundrobin')","{'c1': [('a', 0), ('a', 2), ('b', 1)], 'c2': [('a', 1), ('b', 0), ('b', 2)]}"],["lag(assign({'a': 2}, ['x', 'y'], 'range'), {('a', 0): 100, ('a', 1): 50}, {('a', 0): 90})","{'x': 10, 'y': 50}"]],
h:["range: q, r = divmod(n, len(cs)); consumer i gets q + (i < r) partitions starting where the previous left off."],
sol:R`def assign(topics, consumers, strategy):
    cs = sorted(consumers)
    out = {c: [] for c in cs}
    if strategy == "range":
        for topic in sorted(topics):
            q, r = divmod(topics[topic], len(cs))
            p = 0
            for i, c in enumerate(cs):
                k = q + (1 if i < r else 0)
                out[c] += [(topic, x) for x in range(p, p + k)]
                p += k
    else:
        parts = [(t, p) for t in sorted(topics) for p in range(topics[t])]
        for i, tp in enumerate(parts):
            out[cs[i % len(cs)]].append(tp)
    return out

def lag(assignment, end, committed):
    return {c: sum(end[tp] - committed.get(tp, 0) for tp in tps) for c, tps in assignment.items()}`,
why:`Range keeps related partitions together but skews when many topics have odd counts; round-robin balances counts. Lag per consumer shows who's falling behind.`,
w:["Assign partitions by hand.","A deterministic assignor every consumer can compute.",["Sort consumers","Range blocks or round-robin deal","Sum lag per consumer"],"Range with many topics: the first consumer gets the extra partition of every topic."]});

P({id:"lh44",tp:"sysd",c:"hld.api",t:"Conditional requests with ETags",d:"H",pr:2,p:`A resource is stored as <code>{"value": ..., "version": n}</code>; its ETag is <code>"v&lt;n&gt;"</code> (quotes included). Write <code>handle(store, method, headers, body=None)</code> returning <code>(status, body, etag)</code>. GET: If-None-Match equal to the current ETag → 304 with no body; else 200. PUT: no If-Match → 428 (precondition required); If-Match neither the current ETag nor "*" → 412; else store the body, bump the version, 200 with the new body and the new ETag. Other methods → 405. Every 304 and error answer has body None and the current ETag.`,
sig:"handle(store, method, headers, body=None)",st:R`def handle(store, method, headers, body=None):
    pass`,
setup:R`def lost_update():
    s = {"value": "draft", "version": 1}
    _, _, tag_a = handle(s, "GET", {})
    _, _, tag_b = handle(s, "GET", {})
    a = handle(s, "PUT", {"If-Match": tag_a}, "A's edit")
    b = handle(s, "PUT", {"If-Match": tag_b}, "B's edit")
    return a, b, s`,
T:[["lost_update()","((200, \"A's edit\", '\"v2\"'), (412, None, '\"v2\"'), {'value': \"A's edit\", 'version': 2})"],["(lambda s: [handle(s, 'GET', {'If-None-Match': '\"v3\"'}), handle(s, 'GET', {'If-None-Match': '\"v2\"'})])({'value': 'x', 'version': 3})","[(304, None, '\"v3\"'), (200, 'x', '\"v3\"')]"],["(lambda s: [handle(s, 'PUT', {}, 'y'), handle(s, 'PUT', {'If-Match': '*'}, 'z'), handle(s, 'DELETE', {})])({'value': 'x', 'version': 1})","[(428, None, '\"v1\"'), (200, 'z', '\"v2\"'), (405, None, '\"v2\"')]"]],
h:["etag = '\"v' + str(store['version']) + '\"'."],
sol:R`def handle(store, method, headers, body=None):
    etag = '"v' + str(store["version"]) + '"'
    if method == "GET":
        if headers.get("If-None-Match") == etag:
            return 304, None, etag
        return 200, store["value"], etag
    if method == "PUT":
        match = headers.get("If-Match")
        if match is None:
            return 428, None, etag
        if match != etag and match != "*":
            return 412, None, etag
        store["value"] = body
        store["version"] += 1
        return 200, body, '"v' + str(store["version"]) + '"'
    return 405, None, etag`,
why:`If-Match turns 'last writer wins' into optimistic concurrency: the second writer learns it was working on a stale copy. If-None-Match saves bandwidth on unchanged reads.`,
w:["Accept every PUT (B silently overwrites A).","Make writes conditional on the version the client saw.",["ETag from version","GET: 304 when unchanged","PUT: 428 / 412 / 200"],"Lost updates when two people edit the same record."]});

P({id:"lh45",tp:"sysd",c:"hld.realtime",t:"Fan out across WebSocket servers, replay on reconnect",d:"H",pr:2,p:`Users connect to one of many WebSocket servers. Build <code>Hub</code> with <code>join(user, room)</code>; <code>connect(user, server, since=None)</code>, which records the user's server and returns the messages they missed as <code>(room, seq, msg)</code> for their rooms with seq greater than <code>since.get(room, 0)</code>, sorted; <code>disconnect(user)</code>; and <code>publish(room, msg)</code>, which appends to the room's log (seq starts at 1) and returns the sorted <code>(server, user)</code> pairs it was delivered to (connected members only).`,
sig:"class Hub",st:R`class Hub:
    def __init__(self):
        pass

    def join(self, user, room):
        pass

    def connect(self, user, server, since=None):
        pass

    def disconnect(self, user):
        pass

    def publish(self, room, msg):
        pass`,
setup:R`def story():
    h = Hub()
    for u in ("ann", "bo", "cy"):
        h.join(u, "general")
    h.join("ann", "ops")
    h.connect("ann", "ws1"); h.connect("bo", "ws2"); h.connect("cy", "ws1")
    a = h.publish("general", "hi")
    h.disconnect("bo")
    b = h.publish("general", "deploying")
    c = h.publish("ops", "pager")
    d = h.connect("bo", "ws3", {"general": 1})
    e = h.publish("general", "done")
    return a, b, c, d, e`,
T:[["story()[:3]","([('ws1', 'ann'), ('ws1', 'cy'), ('ws2', 'bo')], [('ws1', 'ann'), ('ws1', 'cy')], [('ws1', 'ann')])"],["story()[3:]","([('general', 2, 'deploying')], [('ws1', 'ann'), ('ws1', 'cy'), ('ws3', 'bo')])"],["(lambda h: (h.join('x', 'r'), h.publish('r', 'm'), h.connect('x', 's'))[1:])(Hub())","([], [('r', 1, 'm')])"]],
h:["Keep log[room] (list of msgs), rooms[user] (set) and where[user] (server, only while connected)."],
sol:R`class Hub:
    def __init__(self):
        self.log, self.rooms, self.where = {}, {}, {}

    def join(self, user, room):
        self.rooms.setdefault(user, set()).add(room)
        self.log.setdefault(room, [])

    def connect(self, user, server, since=None):
        since = since or {}
        self.where[user] = server
        missed = []
        for room in sorted(self.rooms.get(user, ())):
            for seq, msg in enumerate(self.log.get(room, []), 1):
                if seq > since.get(room, 0):
                    missed.append((room, seq, msg))
        return missed

    def disconnect(self, user):
        self.where.pop(user, None)

    def publish(self, room, msg):
        self.log.setdefault(room, []).append(msg)
        return sorted((self.where[u], u) for u, rs in self.rooms.items() if room in rs and u in self.where)`,
why:`The router sends a message only to servers that hold members, and the per-room log plus the client's last seq makes a reconnect lose nothing.`,
w:["Broadcast every message to every server.","Route by membership; replay from a sequence number.",["Room log with seqs","Deliver to connected members","Replay what's after since"],"Dropping messages sent while a phone switched networks."]});

P({id:"lh46",tp:"sysd",c:"hld.blob",t:"Lifecycle rules and the storage bill",d:"H",pr:2,p:`Objects are <code>(key, size_gb, age_days)</code>; rules are <code>(prefix, days, action)</code> with action "ia", "archive" or "delete". An object gets the action of the matching rule (key starts with prefix, age ≥ days) with the largest days; with no match it stays "standard". Prices per GB-month: standard 0.023, ia 0.0125, archive 0.004. Write <code>lifecycle(objects, rules)</code> → <code>(class_by_key, monthly_cost)</code> (deleted objects cost nothing; cost rounded to 2), and <code>cheapest(size_gb, gb_read)</code> → the class with the lowest monthly storage + retrieval cost (retrieval per GB: standard 0, ia 0.01, archive 0.03).`,
sig:"lifecycle(objects, rules) / cheapest(size_gb, gb_read)",st:R`PRICE = {"standard": 0.023, "ia": 0.0125, "archive": 0.004}
READ = {"standard": 0.0, "ia": 0.01, "archive": 0.03}

def lifecycle(objects, rules):
    pass

def cheapest(size_gb, gb_read):
    pass`,
setup:R`RULES = [("logs/", 30, "ia"), ("logs/", 90, "archive"), ("logs/", 365, "delete"), ("tmp/", 1, "delete")]
OBJS = [("logs/a", 100, 10), ("logs/b", 100, 45), ("logs/c", 100, 200), ("logs/d", 100, 400), ("tmp/x", 5, 2), ("img/p", 50, 900)]`,
T:[["lifecycle(OBJS, RULES)","({'logs/a': 'standard', 'logs/b': 'ia', 'logs/c': 'archive', 'logs/d': 'delete', 'tmp/x': 'delete', 'img/p': 'standard'}, 5.1)"],["[cheapest(100, 0), cheapest(100, 50), cheapest(100, 500)]","['archive', 'ia', 'standard']"],["lifecycle([], RULES)","({}, 0.0)"]],
h:["For each object, filter matching rules and take the one with max days.","cheapest: min over classes of size · PRICE + gb_read · READ."],
sol:R`PRICE = {"standard": 0.023, "ia": 0.0125, "archive": 0.004}
READ = {"standard": 0.0, "ia": 0.01, "archive": 0.03}

def lifecycle(objects, rules):
    classes, cost = {}, 0.0
    for key, size, age in objects:
        best = None
        for prefix, days, action in rules:
            if key.startswith(prefix) and age >= days and (best is None or days > best[0]):
                best = (days, action)
        cls = best[1] if best else "standard"
        classes[key] = cls
        if cls != "delete":
            cost += size * PRICE[cls]
    return classes, round(cost, 2)

def cheapest(size_gb, gb_read):
    return min(PRICE, key=lambda c: size_gb * PRICE[c] + gb_read * READ[c])`,
why:`Cold classes are cheap to keep and expensive to read; lifecycle rules move data down as it cools, and the read volume decides where it should stop.`,
w:["Keep everything in standard storage forever.","Age-based rules plus a read-aware cost check.",["Match by prefix and age","Largest threshold wins","Price the result"],"Archiving data that's read every day: retrieval fees dwarf the savings."]});

P({id:"lh47",tp:"sysd",c:"hld.search",t:"Fuzzy search: within one typo",d:"H",pr:2,p:`Write <code>within_one(a, b)</code>: True if b can be made from a with at most one insertion, deletion or substitution (O(len) time, no full DP table). Then <code>fuzzy(index, word)</code> for an inverted index (term → set of doc ids): if the word is an exact term use just it; otherwise use every term within one edit. Return <code>(terms_used_sorted, doc_ids_sorted)</code>.`,
sig:"within_one(a, b) / fuzzy(index, word)",st:R`def within_one(a, b):
    pass

def fuzzy(index, word):
    pass`,
setup:R`IDX = {"python": {1, 2}, "pithon": {9}, "java": {3}, "javas": {4}, "rust": {5}, "trust": {6}}`,
T:[["[within_one('cat', 'cut'), within_one('cat', 'cart'), within_one('cat', 'at'), within_one('cat', 'dog'), within_one('ab', 'ba'), within_one('', 'a')]","[True, True, True, False, False, True]"],["[fuzzy(IDX, 'python'), fuzzy(IDX, 'pyhton'), fuzzy(IDX, 'jav')]","[(['python'], [1, 2]), ([], []), (['java'], [3])]"],["[fuzzy(IDX, 'rus'), fuzzy(IDX, 'golang')]","[(['rust'], [5]), ([], [])]"]],
h:["If lengths differ by more than 1, False. Walk both strings; on the first mismatch, skip a char of the longer one (or both when equal length). A second mismatch → False."],
sol:R`def within_one(a, b):
    if abs(len(a) - len(b)) > 1:
        return False
    if len(a) > len(b):
        a, b = b, a
    i = j = edits = 0
    while i < len(a) and j < len(b):
        if a[i] == b[j]:
            i += 1
            j += 1
            continue
        edits += 1
        if edits > 1:
            return False
        if len(a) == len(b):
            i += 1
        j += 1
    return edits + (len(b) - j) + (len(a) - i) <= 1

def fuzzy(index, word):
    terms = [word] if word in index else sorted(t for t in index if within_one(word, t))
    docs = sorted(set().union(*(index[t] for t in terms))) if terms else []
    return terms, docs`,
why:`Exact first keeps precision; one-edit expansion catches most real typos without the cost of full edit distance over the vocabulary.`,
w:["Full edit-distance DP against every term.","A linear one-edit check, and only when the exact term is missing.",["within_one in one pass","Exact match first","Union the postings"],"Swapped letters ('ab' → 'ba') are two edits here, not one."]});

P({id:"lh48",tp:"sysd",c:"hld.microservices",t:"A saga with a pivot step",d:"H",pr:2,p:`A saga runs steps in order. Each step is <code>(name, attempts)</code>, a list of booleans, one per try. Steps up to and including index <code>pivot</code> can be undone: they get one try; if it fails, log "fail X", undo every completed step in reverse ("undo Y") and return status "rolled back". After a successful pivot there's no going back: later steps are retried, logging "fail X" per failed try, until one succeeds ("do X"); if all tries fail, return "stuck" (needs a human). Write <code>saga(steps, pivot)</code> → <code>(log, status)</code>; success logs "do X" and the final status is "committed".`,
sig:"saga(steps, pivot)",st:R`def saga(steps, pivot):
    pass`,
setup:R`TRIP = [("reserve seat", [True]), ("charge card", [True]), ("issue ticket", [False, True]), ("email", [False, False, True])]`,
T:[["saga(TRIP, 1)","(['do reserve seat', 'do charge card', 'fail issue ticket', 'do issue ticket', 'fail email', 'fail email', 'do email'], 'committed')"],["saga([('reserve seat', [True]), ('charge card', [False]), ('issue ticket', [True])], 1)","(['do reserve seat', 'fail charge card', 'undo reserve seat'], 'rolled back')"],["saga([('a', [True]), ('b', [False, False])], 0)","(['do a', 'fail b', 'fail b'], 'stuck')"]],
h:["Keep a list of completed steps for compensation; only steps ≤ pivot ever need undoing."],
sol:R`def saga(steps, pivot):
    log, done = [], []
    for i, (name, attempts) in enumerate(steps):
        if i <= pivot:
            if attempts and attempts[0]:
                log.append("do " + name)
                done.append(name)
                continue
            log.append("fail " + name)
            for d in reversed(done):
                log.append("undo " + d)
            return log, "rolled back"
        for ok in attempts:
            if ok:
                log.append("do " + name)
                break
            log.append("fail " + name)
        else:
            return log, "stuck"
    return log, "committed"`,
why:`Before the pivot, compensations keep the system consistent; after it, the only way is forward, so those steps must be retryable and idempotent.`,
w:["A distributed transaction locking every service.","Local steps, compensations before the pivot, retries after.",["Try each step","Compensate in reverse","Retry after the pivot"],"Trying to 'un-send' an email: some steps can't be undone, so put them after the pivot."]});

P({id:"lh49",tp:"sysd",c:"hld.availability",t:"Multi-window burn-rate alerts",d:"H",pr:2,p:`<code>series</code> is a per-minute list of <code>(errors, requests)</code>. The burn rate over the last w minutes is (errors / requests in that window) ÷ (1 − slo); windows are clipped at the start of the series. A rule <code>(name, long, short, threshold)</code> fires at minute t when both the long and the short window burn faster than threshold. Write <code>alerts(series, slo, rules)</code> returning <code>(minute, name)</code> for each minute an alert <em>starts</em> firing (not every minute it stays on), minute by minute, and within a minute in the order of the rules. A window without requests has burn rate 0.`,
sig:"alerts(series, slo, rules)",st:R`def alerts(series, slo, rules):
    pass`,
setup:R`RULES = [("page", 6, 2, 10), ("ticket", 12, 4, 3)]
def mk(errs):
    return [(e, 100) for e in errs]`,
T:[["alerts(mk([0] * 5 + [25, 25, 25] + [0] * 4 + [5] * 8), 0.99, RULES)","[(5, 'ticket'), (7, 'page'), (14, 'ticket')]"],["alerts(mk([0] * 10 + [50] + [0] * 5), 0.99, [('page', 10, 1, 10)])","[]"],["alerts(mk([1] * 30), 0.99, RULES)","[]"]],
h:["burn(w) = sum of errors in series[max(0, t − w + 1): t + 1] / sum of requests ÷ (1 − slo).","Track which rules are active so you report only the start of each run."],
sol:R`def alerts(series, slo, rules):
    budget = 1 - slo
    fired, active = [], set()

    def burn(t, w):
        win = series[max(0, t - w + 1):t + 1]
        n = sum(r for _, r in win)
        return sum(e for e, _ in win) / n / budget if n else 0.0

    for t in range(len(series)):
        for name, long, short, th in rules:
            on = burn(t, long) > th and burn(t, short) > th
            if on and name not in active:
                fired.append((t, name))
            if on:
                active.add(name)
            else:
                active.discard(name)
    return fired`,
why:`The long window proves the budget is really burning; the short one stops the alert soon after recovery. Together they page fast for big burns without flapping on one bad minute.`,
w:["Alert when the error rate passes a fixed number for one minute.","Burn rate against the budget, over two windows.",["Burn rate per window","Both above the threshold","Report only starts"],"A single spike paging someone at 3 a.m. for an issue that already fixed itself."]});

P({id:"lh50",tp:"sysd",c:"hld.ratelimit",t:"Per-user and global token buckets",d:"H",pr:2,p:`Every user has a token bucket (capacity <code>user_cap</code>, refilling <code>user_rate</code> per second) and all users share a global bucket (<code>global_cap</code>, <code>global_rate</code>). Buckets start full and refill continuously (capped). A request at time t is allowed only if the user's bucket and the global one both hold ≥ 1 token, and then takes one from each. A rejected request takes nothing. Write <code>limit(requests, user_cap, user_rate, global_cap, global_rate)</code> for sorted <code>(time, user)</code> pairs, returning a list of booleans.`,
sig:"limit(requests, user_cap, user_rate, global_cap, global_rate)",st:R`def limit(requests, user_cap, user_rate, global_cap, global_rate):
    pass`,
T:[["limit([(0, 'a'), (0, 'a'), (0, 'a'), (0, 'b'), (0, 'c')], 2, 1, 3, 1)","[True, True, False, True, False]"],["limit([(0, 'a'), (0, 'a'), (1, 'a'), (1.5, 'a'), (3, 'a')], 2, 1, 100, 100)","[True, True, True, False, True]"],["limit([(0, 'a'), (0, 'b'), (0, 'c'), (2, 'c'), (2, 'd')], 5, 5, 2, 0.5)","[True, True, False, True, False]"]],
h:["Store (tokens, last_time) per user and for the global bucket; refill = min(cap, tokens + (t − last) · rate)."],
sol:R`def limit(requests, user_cap, user_rate, global_cap, global_rate):
    g_tokens, g_last = float(global_cap), None
    users, out = {}, []
    for t, u in requests:
        if g_last is not None:
            g_tokens = min(global_cap, g_tokens + (t - g_last) * global_rate)
        g_last = t
        tokens, last = users.get(u, (float(user_cap), t))
        tokens = min(user_cap, tokens + (t - last) * user_rate)
        if tokens >= 1 and g_tokens >= 1:
            tokens -= 1
            g_tokens -= 1
            out.append(True)
        else:
            out.append(False)
        users[u] = (tokens, t)
    return out`,
why:`The user bucket stops one client hogging capacity; the global bucket protects the backend when many clients are busy at once.`,
w:["Only a per-user limit (many users together still overload you).","Two layers, both must allow, consume from both.",["Refill both","Check both","Consume only when allowed"],"Taking a token from the user's bucket even though the global bucket said no."]});
