// More runnable system-design practice: the calculations and small algorithms behind each design.

P({id:"zh1",tp:"sysd",c:"hld.intro",t:"Add up a request's latency from the standard numbers",d:"E",pr:1,p:`Write <code>request_ms(steps)</code>. Each step is <code>(kind, count)</code> with latencies in microseconds: "mem" 0.1, "ssd" 100, "dc_roundtrip" 500, "disk_seek" 10000, "cross_region" 75000. Return the total in milliseconds rounded to 2 decimals. Also write <code>slowest(steps)</code> returning the kind that contributes the most time.`,
sig:"request_ms(steps)",st:R`def request_ms(steps):
    pass

def slowest(steps):
    pass`,
setup:R`PAGE = [("mem", 1000), ("dc_roundtrip", 6), ("ssd", 20), ("cross_region", 1)]`,
T:[["request_ms(PAGE)","80.1"],["slowest(PAGE)","'cross_region'"],["request_ms([('disk_seek', 3)])","30.0"],["request_ms([])","0"]],
h:["Multiply each count by its latency, sum, divide by 1000."],
sol:R`US = {"mem": 0.1, "ssd": 100, "dc_roundtrip": 500, "disk_seek": 10000, "cross_region": 75000}

def request_ms(steps):
    return round(sum(US[k] * n for k, n in steps) / 1000, 2)

def slowest(steps):
    return max(steps, key=lambda s: US[s[0]] * s[1])[0]`,
why:`One cross-region call costs more than a thousand memory reads and twenty SSD reads together. Knowing the rough numbers tells you which part of a design to optimise.`,
w:["Optimising the code that's already fast.","Estimate each step from standard latencies and find the biggest term.",["Look up each latency","Multiply by count","Sum and convert to ms","Find the largest contributor"],"Mixing µs and ms."]});

P({id:"zh2",tp:"sysd",c:"hld.intro",t:"Latency of sequential and parallel calls",d:"M",pr:2,p:`A request plan is nested: <code>("call", ms)</code>, <code>("seq", [plans])</code> (one after another: add) or <code>("par", [plans])</code> (at the same time: the slowest wins). Write <code>latency(plan)</code>. Then write <code>fanout_p99(p99_single, n)</code>: if each of n parallel calls is slow with probability 1%, return the probability (rounded to 3 decimals) that at least one is slow, i.e. that the whole request hits a p99.`,
sig:"latency(plan)",st:R`def latency(plan):
    pass

def fanout_p99(p99_single, n):
    pass`,
setup:R`PLAN = ("seq", [("call", 5), ("par", [("call", 40), ("seq", [("call", 10), ("call", 25)]), ("call", 30)]), ("call", 8)])`,
T:[["latency(PLAN)","53"],["latency(('par', []))","0"],["[fanout_p99(0.01, n) for n in (1, 10, 100)]","[0.01, 0.096, 0.634]"]],
h:["Recurse: seq → sum, par → max (default 0)."],
sol:R`def latency(plan):
    kind, body = plan
    if kind == "call":
        return body
    parts = [latency(p) for p in body]
    return sum(parts) if kind == "seq" else max(parts, default=0)

def fanout_p99(p99_single, n):
    return round(1 - (1 - p99_single) ** n, 3)`,
why:`Parallel fan-out hides latency but multiplies tail risk: with 100 backends, 63% of requests wait for at least one slow call. That's why big systems hedge requests and cut tail latency.`,
w:["Adding all calls together.","Sequential parts add; parallel parts take the maximum.",["Base case: a call","seq sums","par takes max","Tail: 1 - (0.99)^n"],"An empty parallel block takes 0 ms."]});

P({id:"zh3",tp:"sysd",c:"hld.scaling",t:"An autoscaler with a cooldown",d:"M",pr:2,p:`Write <code>autoscale(load, per_server, start, cooldown, lo=1, hi=20)</code>. <code>load</code> is requests per second each minute. Each minute the desired count is <code>ceil(load / (per_server * 0.7))</code> (target 70% use), clamped to [lo, hi]. Scale up immediately; scale down only if at least <code>cooldown</code> minutes have passed since the last change. Return the server count for each minute. Before the first change it may scale down at once.`,
sig:"autoscale(load, per_server, start, cooldown, lo=1, hi=20)",
T:[["autoscale([100, 300, 900, 900, 200, 200, 200, 200], 100, 2, 3)","[2, 5, 13, 13, 13, 3, 3, 3]"],["autoscale([5000], 100, 1, 0)","[20]"],["autoscale([0, 0, 0], 100, 5, 0)","[1, 1, 1]"]],
h:["Track the minute of the last change; compare minute - last ≥ cooldown before going down."],
sol:R`import math

def autoscale(load, per_server, start, cooldown, lo=1, hi=20):
    n, last, out = start, -10**9, []
    for minute, rps in enumerate(load):
        want = min(hi, max(lo, math.ceil(rps / (per_server * 0.7))))
        if want > n or (want < n and minute - last >= cooldown):
            n, last = want, minute
        out.append(n)
    return out`,
why:`Horizontal scaling only works with a policy: scale up fast for spikes, scale down slowly so a brief dip doesn't throw away capacity you need a minute later (flapping).`,
w:["Matching servers to load every minute, which flaps.","Target utilisation plus a cooldown before scaling down.",["Desired = ceil(load / target capacity)","Clamp","Up: now","Down: only after cooldown"],"Record the time of every change, up or down."]});

P({id:"zh4",tp:"sysd",c:"hld.cdn",t:"Can the CDN cache this response, and for how long?",d:"M",pr:2,p:`Write <code>cdn_ttl(headers)</code> for a dict of response headers (keys lowercase). Return 0 if <code>cache-control</code> contains <code>private</code>, <code>no-store</code> or <code>no-cache</code>, or if <code>set-cookie</code> is present. Otherwise return <code>s-maxage</code> if present, else <code>max-age</code>, else 0. Directives are comma-separated and may have spaces. Directive names can be in upper or lower case.`,
sig:"cdn_ttl(headers)",
T:[["cdn_ttl({'cache-control': 'public, max-age=600, s-maxage=3600'})","3600"],["cdn_ttl({'cache-control': 'max-age=60'})","60"],["[cdn_ttl({'cache-control': 'private, max-age=600'}), cdn_ttl({'cache-control': 'max-age=600', 'set-cookie': 'sid=1'}), cdn_ttl({}), cdn_ttl({'cache-control': 'no-store'})]","[0, 0, 0, 0]"]],
h:["Parse into a dict: 'max-age=600' → {'max-age': '600'}, 'public' → {'public': ''}."],
sol:R`def cdn_ttl(headers):
    d = {}
    for part in headers.get("cache-control", "").split(","):
        part = part.strip()
        if part:
            k, _, v = part.partition("=")
            d[k.strip().lower()] = v.strip()
    if "set-cookie" in headers or any(k in d for k in ("private", "no-store", "no-cache")):
        return 0
    for k in ("s-maxage", "max-age"):
        if k in d:
            return int(d[k])
    return 0`,
why:`A CDN only helps if the origin's headers allow caching. Personal responses (cookies, private) must never be cached at the edge, or one user sees another's page.`,
w:["Caching everything for a fixed time.","Read Cache-Control: shared caches prefer s-maxage over max-age.",["Parse directives","Refuse private or cookie responses","Prefer s-maxage","Fall back to max-age"],"set-cookie on a cached response leaks sessions."]});

P({id:"zh5",tp:"sysd",c:"hld.sqlnosql",t:"Embed related rows into documents",d:"E",pr:1,p:`Write <code>to_documents(users, posts)</code>. <code>users</code> are dicts with <code>id, name</code>; posts have <code>id, user_id, title</code>. Return a list of user documents (in user order) with an embedded <code>posts</code> list of <code>{"id", "title"}</code> in post order. This is how you'd model "show a user with their posts" in a document database.`,
sig:"to_documents(users, posts)",
setup:R`USERS = [{"id": 1, "name": "ana"}, {"id": 2, "name": "bo"}]
POSTS = [{"id": 10, "user_id": 2, "title": "hi"}, {"id": 11, "user_id": 1, "title": "first"}, {"id": 12, "user_id": 1, "title": "again"}]`,
T:[["to_documents(USERS, POSTS)","[{'id': 1, 'name': 'ana', 'posts': [{'id': 11, 'title': 'first'}, {'id': 12, 'title': 'again'}]}, {'id': 2, 'name': 'bo', 'posts': [{'id': 10, 'title': 'hi'}]}]"],["to_documents(USERS, [])[0]['posts']","[]"],["to_documents([], POSTS)","[]"]],
h:["Group posts by user_id first, then build each document."],
sol:R`def to_documents(users, posts):
    by_user = {}
    for p in posts:
        by_user.setdefault(p["user_id"], []).append({"id": p["id"], "title": p["title"]})
    return [{"id": u["id"], "name": u["name"], "posts": by_user.get(u["id"], [])} for u in users]`,
why:`SQL normalises (posts in their own table, joined at read time); document stores denormalise for the main read path. Embedding is great when the children are read together and don't grow without bound.`,
w:["One nested loop over users and posts.","Group children by parent id, then attach.",["Index posts by user","Build each user document","Default to an empty list"],"Unbounded embedded lists (millions of posts) break document size limits."]});

P({id:"zh6",tp:"sysd",c:"hld.sqlnosql",t:"Pick a database from the requirements",d:"E",pr:2,p:`Write <code>pick_store(req)</code> for a set of requirement tags, applying the first matching rule: "transactions" or "joins" → "relational"; "relationships" → "graph"; "time-series" or "huge-writes" → "wide-column"; "key-lookup" with "low-latency" → "key-value"; "flexible-schema" → "document"; "full-text" → "search"; otherwise "relational".`,
sig:"pick_store(req)",
T:[["[pick_store(r) for r in ({'transactions', 'huge-writes'}, {'relationships'}, {'huge-writes', 'time-series'}, {'key-lookup', 'low-latency'}, {'key-lookup'}, {'flexible-schema'}, {'full-text'}, set())]","['relational', 'graph', 'wide-column', 'key-value', 'relational', 'document', 'search', 'relational']"],["pick_store({'joins', 'full-text'})","'relational'"],["pick_store({'low-latency'})","'relational'"]],
h:["Write the rules as an ordered list of (test, answer)."],
sol:R`RULES = [
    (lambda r: "transactions" in r or "joins" in r, "relational"),
    (lambda r: "relationships" in r, "graph"),
    (lambda r: "time-series" in r or "huge-writes" in r, "wide-column"),
    (lambda r: {"key-lookup", "low-latency"} <= r, "key-value"),
    (lambda r: "flexible-schema" in r, "document"),
    (lambda r: "full-text" in r, "search"),
]

def pick_store(req):
    for test, answer in RULES:
        if test(req):
            return answer
    return "relational"`,
why:`"Relational unless you have a reason" is a strong default; the reason should be a specific access pattern (graph traversal, massive writes, full-text search), not fashion.`,
w:["Choosing NoSQL because it 'scales'.","Map concrete requirements to store types, in priority order.",["Order the rules","First match wins","Default to relational"],"Rule order matters: transactions beat huge writes."]});

P({id:"zh7",tp:"sysd",c:"hld.datamodel",t:"Single-table design: query by partition and sort key",d:"M",pr:2,p:`Items are dicts with <code>pk</code> and <code>sk</code> strings, like <code>{"pk": "USER#1", "sk": "ORDER#2024-05-02"}</code>. Write <code>query(items, pk, prefix="", limit=None, newest_first=False)</code> returning items with that pk and an sk starting with the prefix, sorted by sk (reversed if newest_first), at most <code>limit</code> items.`,
sig:"query(items, pk, prefix='', limit=None, newest_first=False)",
setup:R`ITEMS = [
    {"pk": "USER#1", "sk": "PROFILE", "name": "ana"},
    {"pk": "USER#1", "sk": "ORDER#2024-05-02", "total": 30},
    {"pk": "USER#1", "sk": "ORDER#2024-04-11", "total": 12},
    {"pk": "USER#2", "sk": "ORDER#2024-05-01", "total": 99},
    {"pk": "USER#1", "sk": "ORDER#2024-05-20", "total": 7},
]`,
T:[["[i['sk'] for i in query(ITEMS, 'USER#1', 'ORDER#')]","['ORDER#2024-04-11', 'ORDER#2024-05-02', 'ORDER#2024-05-20']"],["[i['total'] for i in query(ITEMS, 'USER#1', 'ORDER#', limit=2, newest_first=True)]","[7, 30]"],["query(ITEMS, 'USER#1', 'PROFILE')[0]['name']","'ana'"],["query(ITEMS, 'USER#9')","[]"]],
h:["Filter, sort by sk with reverse=newest_first, then slice."],
sol:R`def query(items, pk, prefix="", limit=None, newest_first=False):
    hits = [i for i in items if i["pk"] == pk and i["sk"].startswith(prefix)]
    hits.sort(key=lambda i: i["sk"], reverse=newest_first)
    return hits[:limit] if limit is not None else hits`,
why:`In key-value and wide-column stores you design keys from the queries: "a user's latest orders" becomes pk = user, sk = ORDER#date, so one query returns them sorted.`,
w:["Designing tables first, queries later.","Put what you filter by in pk and what you sort by in sk.",["Match pk exactly","Match sk prefix","Sort by sk","Apply the limit"],"ISO dates sort correctly as strings; '5/2/2024' would not."]});

P({id:"zh8",tp:"sysd",c:"hld.replication",t:"Read-your-writes: route reads after a write",d:"M",pr:2,p:`Replicas lag the leader by up to <code>lag</code> seconds. Write <code>route(events, lag)</code>: events are <code>(t, user, "write"|"read")</code> in time order. For each read return "leader" if the same user wrote within the last <code>lag</code> seconds (t - last_write &lt; lag), otherwise "replica". Return the list of routes for reads only.`,
sig:"route(events, lag)",
T:[["route([(0, 'a', 'read'), (1, 'a', 'write'), (2, 'a', 'read'), (2, 'b', 'read'), (6, 'a', 'read')], 5)","['replica', 'leader', 'replica', 'replica']"],["route([(0, 'a', 'write'), (5, 'a', 'read')], 5)","['replica']"],["route([], 1)","[]"]],
h:["Keep a dict user → time of last write."],
sol:R`def route(events, lag):
    last, out = {}, []
    for t, user, kind in events:
        if kind == "write":
            last[user] = t
        else:
            out.append("leader" if user in last and t - last[user] < lag else "replica")
    return out`,
why:`Async replicas make "I just posted but can't see my post" bugs. Routing a user's own reads to the leader for a short time after they write fixes it cheaply.`,
w:["Sending every read to the leader.","Only users who wrote recently need the leader.",["Remember last write per user","Compare the read time","Route accordingly"],"Other users' reads can still go to replicas."]});

P({id:"zh9",tp:"sysd",c:"hld.consistenthash",t:"Which keys move when a node leaves the ring?",d:"M",pr:2,p:`A ring is a dict position → node (positions 0..99). A key at position k belongs to the first ring position ≥ k, wrapping to the smallest position. Write <code>owner(ring, k)</code> and <code>moved(ring, node, keys)</code> returning a dict key → new owner for the keys whose owner changes when <code>node</code> is removed from the ring.`,
sig:"owner(ring, k)",st:R`def owner(ring, k):
    pass

def moved(ring, node, keys):
    pass`,
setup:R`RING = {10: "A", 35: "B", 60: "C", 85: "B", 95: "A"}`,
T:[["[owner(RING, k) for k in (5, 10, 11, 40, 90, 97)]","['A', 'A', 'B', 'C', 'A', 'A']"],["moved(RING, 'B', [5, 20, 36, 70, 86, 99])","{20: 'C', 70: 'A'}"],["moved(RING, 'Z', [1, 2])","{}"]],
h:["Sort positions; use bisect_left to find the first position ≥ k, wrap with % len."],
sol:R`import bisect

def owner(ring, k):
    pos = sorted(ring)
    i = bisect.bisect_left(pos, k) % len(pos)
    return ring[pos[i]]

def moved(ring, node, keys):
    rest = {p: n for p, n in ring.items() if n != node}
    out = {}
    for k in keys:
        before, after = owner(ring, k), owner(rest, k)
        if before != after:
            out[k] = after
    return out`,
why:`With consistent hashing only the leaving node's keys move, each to the next node clockwise. With hash % N almost every key would move.`,
w:["Rehashing every key.","Only keys owned by the removed node change owner.",["Find owner with bisect","Remove the node's points","Compare owners","Return changes"],"Keys after the last position wrap to the first one."]});

P({id:"zh10",tp:"sysd",c:"hld.cap",t:"A partition: CP refuses, AP diverges",d:"M",pr:1,p:`Two replicas, L and R, start with value 0. Ops are <code>(t, side, "write", v)</code> or <code>(t, side, "read")</code>, plus <code>(t, None, "partition")</code> and <code>(t, None, "heal")</code>. Without a partition, a write goes to both replicas. During a partition, in mode "CP" only side L (the majority) accepts writes and reads; R answers "error". In mode "AP" both sides accept their own writes. On heal, the replicas converge on the value of the latest write (by t). Write <code>simulate(mode, ops)</code> returning the list of read results.`,
sig:"simulate(mode, ops)",
setup:R`OPS = [(1, "L", "write", 5), (2, None, "partition"), (3, "L", "write", 6), (4, "R", "write", 7), (5, "R", "read"), (6, "L", "read"), (7, None, "heal"), (8, "R", "read")]`,
T:[["simulate('CP', OPS)","['error', 6, 6]"],["simulate('AP', OPS)","[7, 6, 7]"],["simulate('AP', [(1, 'R', 'read')])","[0]"]],
h:["Keep val[side] and last write time per side; on heal copy the newer one to both."],
sol:R`def simulate(mode, ops):
    val, when, split, out = {"L": 0, "R": 0}, {"L": 0, "R": 0}, False, []
    for op in ops:
        t, side, kind = op[0], op[1], op[2]
        if kind == "partition":
            split = True
        elif kind == "heal":
            split = False
            newest = max(("L", "R"), key=lambda s: when[s])
            val["L"] = val["R"] = val[newest]
            when["L"] = when["R"] = when[newest]
        elif split and mode == "CP" and side == "R":
            out.append("error") if kind == "read" else None
        elif kind == "write":
            for s in (("L", "R") if not split else (side,)):
                val[s], when[s] = op[3], t
        else:
            out.append(val[side])
    return out`,
why:`During a partition you choose: refuse requests on the minority side (consistent, less available) or accept them and reconcile later (available, temporarily inconsistent). Last-writer-wins silently drops one of the writes.`,
w:["Saying 'we want all three'.","Model each side's state; the mode decides what the minority does.",["Track a value per replica","Partition stops replication","CP: minority errors","AP: both write; heal keeps the newest"],"In AP, the write at t=3 on L is lost after healing."]});

P({id:"zh11",tp:"sysd",c:"hld.cap",t:"Quorum reads: latency vs consistency (PACELC)",d:"M",pr:2,p:`With n replicas, writes wait for w acks and reads for r replies. Write <code>read_latency(latencies, r)</code>: the read finishes when the r-th fastest replica answers. Write <code>options(n, latencies)</code> returning the list of <code>(r, w, read_ms, strong)</code> for every r and w from 1 to n, where strong is <code>r + w &gt; n</code>, sorted by read_ms then r then w, and only those with <code>w &gt; n // 2</code> (so two writes can't both succeed on disjoint sets).`,
sig:"read_latency(latencies, r)",st:R`def read_latency(latencies, r):
    pass

def options(n, latencies):
    pass`,
T:[["[read_latency([12, 3, 40], r) for r in (1, 2, 3)]","[3, 12, 40]"],["options(3, [12, 3, 40])","[(1, 2, 3, False), (1, 3, 3, True), (2, 2, 12, True), (2, 3, 12, True), (3, 2, 40, True), (3, 3, 40, True)]"],["len(options(5, [1, 2, 3, 4, 5]))","15"]],
h:["sorted(latencies)[r - 1]."],
sol:R`def read_latency(latencies, r):
    return sorted(latencies)[r - 1]

def options(n, latencies):
    out = [(r, w, read_latency(latencies, r), r + w > n) for r in range(1, n + 1) for w in range(1, n + 1) if w > n // 2]
    return sorted(out, key=lambda o: (o[2], o[0], o[1]))`,
why:`PACELC: even without a partition you trade latency for consistency. r = 1 is fastest but only strong if w = n, which makes every write wait for the slowest replica.`,
w:["Always using quorum 2 of 3 without thinking.","Enumerate (r, w) and see what each costs and guarantees.",["Read latency is the r-th fastest","Keep majority writes","Mark r + w > n as strong","Sort by read time"],"A strong read needs to overlap every successful write set."]});

P({id:"zh12",tp:"sysd",c:"hld.realtime",t:"Who's online? Presence from heartbeats",d:"E",pr:2,p:`Clients send a heartbeat every 10 seconds. Write <code>online(heartbeats, now, timeout=30)</code> returning the sorted list of users whose last heartbeat was within <code>timeout</code> seconds of <code>now</code> (now - t ≤ timeout), ignoring heartbeats later than <code>now</code>, and <code>changes(heartbeats, times, timeout=30)</code> returning, for each check time, <code>(came_online, went_offline)</code> sorted lists compared with the previous check (the first check compares with nobody online).`,
sig:"online(heartbeats, now, timeout=30)",st:R`def online(heartbeats, now, timeout=30):
    pass

def changes(heartbeats, times, timeout=30):
    pass`,
setup:R`HB = [("ana", 0), ("bo", 5), ("ana", 10), ("cy", 40), ("ana", 50)]`,
T:[["online(HB, 40)","['ana', 'cy']"],["changes(HB, [20, 45, 90])","[(['ana', 'bo'], []), (['cy'], ['ana', 'bo']), ([], ['cy'])]"],["online([], 5)","[]"]],
h:["Only heartbeats at or before now count; keep each user's latest one."],
sol:R`def online(heartbeats, now, timeout=30):
    last = {}
    for user, t in heartbeats:
        if t <= now:
            last[user] = max(last.get(user, t), t)
    return sorted(u for u, t in last.items() if now - t <= timeout)

def changes(heartbeats, times, timeout=30):
    prev, out = set(), []
    for now in times:
        cur = set(online(heartbeats, now, timeout))
        out.append((sorted(cur - prev), sorted(prev - cur)))
        prev = cur
    return out`,
why:`Presence is built from heartbeats and a timeout, not from "disconnect" events, which are often lost. The timeout trades accuracy for traffic.`,
w:["Trusting disconnect messages.","Online means a recent heartbeat.",["Latest heartbeat per user","Compare with now","Diff consecutive snapshots"],"A heartbeat after 'now' mustn't count yet."]});

P({id:"zh13",tp:"sysd",c:"hld.blob",t:"Deduplicate uploads by content hash",d:"M",pr:2,p:`Write <code>BlobStore</code> with <code>put(data: bytes)</code> returning the SHA-256 hex digest, storing each distinct content only once with a reference count; <code>delete(digest)</code> decrementing the count and removing the bytes at 0; and <code>stats()</code> returning <code>(stored_bytes, logical_bytes)</code> where logical counts every put that is still referenced.`,
sig:"BlobStore",st:R`class BlobStore:
    pass`,
setup:R`def demo():
    s = BlobStore()
    a = s.put(b"cat picture")
    s.put(b"cat picture")
    b = s.put(b"dog")
    out = [s.stats()]
    s.delete(a)
    out.append(s.stats())
    s.delete(a)
    s.delete(b)
    out.append(s.stats())
    return out, a[:12]`,
T:[["demo()","([(14, 25), (14, 14), (0, 0)], '562d4a5416f9')"],["BlobStore().stats()","(0, 0)"],["BlobStore().put(b'')[:8]","'e3b0c442'"]],
h:["hashlib.sha256(data).hexdigest(); keep digest → [data, refcount]."],
sol:R`import hashlib

class BlobStore:
    def __init__(self):
        self.blobs = {}
    def put(self, data):
        d = hashlib.sha256(data).hexdigest()
        if d in self.blobs:
            self.blobs[d][1] += 1
        else:
            self.blobs[d] = [data, 1]
        return d
    def delete(self, d):
        self.blobs[d][1] -= 1
        if self.blobs[d][1] == 0:
            del self.blobs[d]
    def stats(self):
        stored = sum(len(b) for b, _ in self.blobs.values())
        logical = sum(len(b) * n for b, n in self.blobs.values())
        return stored, logical`,
why:`Content addressing (the name is the hash) gives free deduplication and integrity checks. Git, Docker layers and backup tools all store blobs this way.`,
w:["Storing every upload separately.","Name blobs by their hash and count references.",["Hash the bytes","Store once, count references","Delete at refcount 0","Report physical vs logical size"],"Deleting must not remove bytes another upload still uses."]});

P({id:"zh14",tp:"sysd",c:"hld.search",t:"Phrase search with a positional index",d:"M",pr:2,p:`Write <code>build(docs)</code> returning a positional index: word → {doc_id: [positions]} (words are lowercase runs of letters and digits). Write <code>phrase(index, text)</code> returning the sorted doc ids where the words of <code>text</code> appear consecutively.`,
sig:"build(docs)",st:R`def build(docs):
    pass

def phrase(index, text):
    pass`,
setup:R`DOCS = {1: "New York is big", 2: "York is in England, not new", 3: "I love New York. New York loves me", 4: "new and old york"}`,
T:[["phrase(build(DOCS), 'new york')","[1, 3]"],["phrase(build(DOCS), 'york is')","[1, 2]"],["phrase(build(DOCS), 'new')","[1, 2, 3, 4]"],["phrase(build(DOCS), 'boston')","[]"]],
h:["For each doc that has all words, check whether some position p of word 0 has word i at p + i."],
sol:R`import re

def words(text):
    return re.findall(r"[a-z0-9]+", text.lower())

def build(docs):
    idx = {}
    for d, text in docs.items():
        for pos, w in enumerate(words(text)):
            idx.setdefault(w, {}).setdefault(d, []).append(pos)
    return idx

def phrase(index, text):
    ws = words(text)
    if not ws or any(w not in index for w in ws):
        return []
    docs = set(index[ws[0]])
    for w in ws[1:]:
        docs &= set(index[w])
    hits = []
    for d in docs:
        sets = [set(index[w][d]) for w in ws]
        if any(all(p + i in sets[i] for i in range(len(ws))) for p in sets[0]):
            hits.append(d)
    return sorted(hits)`,
why:`A plain inverted index answers "which docs contain these words"; storing positions also answers "in this order, next to each other", which search engines need for quoted queries.`,
w:["Scanning every document's text.","Intersect posting lists, then check positions line up.",["Tokenise","Store positions per doc","Intersect docs for all words","Check consecutive positions"],"Doc 4 has both words but not as a phrase."]});

P({id:"zh15",tp:"sysd",c:"hld.microservices",t:"Start services in dependency order",d:"M",pr:2,p:`Write <code>start_order(deps)</code> where deps maps a service to the services it depends on (which must start first). Return a list of "waves": each wave is a sorted list of services that can start together once the earlier waves are up. Raise <code>ValueError</code> if there's a dependency cycle. Services that only appear as dependencies are included.`,
sig:"start_order(deps)",
setup:R`DEPS = {"web": ["api"], "api": ["db", "cache", "auth"], "auth": ["db"], "worker": ["queue", "db"]}
def cyclic():
    try:
        start_order({"a": ["b"], "b": ["a"]})
    except ValueError:
        return "cycle"`,
T:[["start_order(DEPS)","[['cache', 'db', 'queue'], ['auth', 'worker'], ['api'], ['web']]"],["cyclic()","'cycle'"],["start_order({})","[]"]],
h:["Kahn's algorithm, one level at a time: everything with no unstarted dependencies forms a wave."],
sol:R`def start_order(deps):
    nodes = set(deps) | {d for ds in deps.values() for d in ds}
    need = {n: set(deps.get(n, [])) for n in nodes}
    waves, done = [], set()
    while len(done) < len(nodes):
        wave = sorted(n for n in nodes if n not in done and need[n] <= done)
        if not wave:
            raise ValueError("dependency cycle")
        waves.append(wave)
        done.update(wave)
    return waves`,
why:`Microservices make dependencies explicit. A cycle (A needs B, B needs A) means neither can start or deploy independently: a design smell worth catching early.`,
w:["Starting everything and hoping retries sort it out.","Topological sort in levels.",["Collect all services","Find those whose deps are all started","Repeat","No progress means a cycle"],"Services only mentioned as dependencies must still start."]});

P({id:"zh16",tp:"sysd",c:"hld.availability",t:"How much downtime does an SLA allow?",d:"E",pr:2,p:`Write <code>downtime(sla_percent, period)</code> returning the allowed downtime in minutes (rounded to 1 decimal) for period "year" (365 days), "month" (30 days) or "week". Then write <code>budget_left(sla_percent, period, incidents)</code>: incidents is a list of outage minutes; return the remaining minutes (rounded to 1 decimal; negative if blown).`,
sig:"downtime(sla_percent, period)",st:R`def downtime(sla_percent, period):
    pass

def budget_left(sla_percent, period, incidents):
    pass`,
T:[["[downtime(s, 'year') for s in (99, 99.9, 99.99, 99.999)]","[5256.0, 525.6, 52.6, 5.3]"],["downtime(99.9, 'month')","43.2"],["budget_left(99.9, 'month', [12, 20.5])","10.7"],["budget_left(99.99, 'week', [5])","-4.0"]],
h:["minutes = days * 24 * 60 * (1 - sla / 100)."],
sol:R`DAYS = {"year": 365, "month": 30, "week": 7}

def downtime(sla_percent, period):
    return round(DAYS[period] * 24 * 60 * (1 - sla_percent / 100), 1)

def budget_left(sla_percent, period, incidents):
    return round(DAYS[period] * 24 * 60 * (1 - sla_percent / 100) - sum(incidents), 1)`,
why:`"Three nines" is 43 minutes a month; "four nines" is about 4. Each extra nine costs far more engineering, so pick the SLA the product actually needs.`,
w:["Promising 99.999% without checking what it means.","Turn the percentage into minutes per period.",["Minutes in the period","Multiply by the allowed failure fraction","Subtract incidents"],"Round only at the end."]});

P({id:"zh17",tp:"sysd",c:"hld.kvstore",t:"Anti-entropy with a Merkle tree",d:"H",pr:2,p:`Two replicas compare data cheaply by hashing key ranges. Keys are split into <code>buckets</code> by <code>int(sha256(key).hexdigest(), 16) % buckets</code>. Write <code>leaves(data, buckets)</code> returning a list of bucket hashes (SHA-256 hex of the sorted <code>key=value</code> lines joined by newlines; empty bucket hashes the empty string), <code>root(hashes)</code> pairing hashes level by level (hash of left+right; an odd one is carried up unchanged) and <code>diff(a, b, buckets)</code> returning the sorted keys that differ (missing or different value), found by comparing only the buckets whose leaf hashes differ.`,
sig:"diff(a, b, buckets)",st:R`def leaves(data, buckets):
    pass

def root(hashes):
    pass

def diff(a, b, buckets):
    pass`,
setup:R`A = {f"k{i}": i for i in range(20)}
B = dict(A, k3=33, k17=-1)
del B["k8"]`,
T:[["diff(A, B, 4)","['k17', 'k3', 'k8']"],["root(leaves(A, 4)) == root(leaves(dict(A), 4))","True"],["root(leaves(A, 4)) == root(leaves(B, 4))","False"],["diff(A, A, 8)","[]"]],
h:["Only buckets whose leaf hashes differ need key-by-key comparison."],
sol:R`import hashlib

def h(s):
    return hashlib.sha256(s.encode()).hexdigest()

def bucket(key, buckets):
    return int(h(key), 16) % buckets

def leaves(data, buckets):
    groups = [[] for _ in range(buckets)]
    for k, v in data.items():
        groups[bucket(k, buckets)].append(f"{k}={v}")
    return [h("\n".join(sorted(g))) for g in groups]

def root(hashes):
    level = list(hashes)
    while len(level) > 1:
        nxt = [h(level[i] + level[i + 1]) for i in range(0, len(level) - 1, 2)]
        if len(level) % 2:
            nxt.append(level[-1])
        level = nxt
    return level[0]

def diff(a, b, buckets):
    la, lb = leaves(a, buckets), leaves(b, buckets)
    bad = {i for i in range(buckets) if la[i] != lb[i]}
    keys = {k for k in set(a) | set(b) if bucket(k, buckets) in bad}
    return sorted(k for k in keys if a.get(k, None) != b.get(k, None) or (k in a) != (k in b))`,
why:`Dynamo-style stores (Cassandra, Riak) use Merkle trees to find out-of-sync ranges between replicas without sending all the data: equal root hashes mean nothing to repair.`,
w:["Sending every key to compare.","Hash buckets, compare hashes, then dig into only the differing buckets.",["Bucket keys by hash","Hash each bucket","Build the tree","Compare only mismatched buckets"],"A key missing on one side is a difference too."]});

P({id:"zh18",tp:"sysd",c:"hld.url",t:"Click analytics for short links",d:"M",pr:2,p:`Write <code>analytics(clicks)</code> where clicks are <code>(code, iso_timestamp, referrer)</code>. Return a dict code → <code>{"total": n, "by_day": {date: n}, "top_referrer": name}</code>. The date is the first 10 characters of the timestamp. An empty referrer counts as "direct". The top referrer is the most common one, ties broken alphabetically.`,
sig:"analytics(clicks)",
setup:R`CLICKS = [("abc", "2024-05-01T10:00", "twitter.com"), ("abc", "2024-05-01T11:00", ""), ("abc", "2024-05-02T09:00", "twitter.com"),
          ("xyz", "2024-05-02T12:00", "news.ycombinator.com"), ("abc", "2024-05-02T13:00", "")]`,
T:[["analytics(CLICKS)['abc']","{'total': 4, 'by_day': {'2024-05-01': 2, '2024-05-02': 2}, 'top_referrer': 'direct'}"],["analytics(CLICKS)['xyz']['top_referrer']","'news.ycombinator.com'"],["analytics([])","{}"]],
h:["Counter per code for days and referrers; pick min(refs, key=lambda r: (-count, r))."],
sol:R`from collections import Counter

def analytics(clicks):
    days, refs = {}, {}
    for code, ts, ref in clicks:
        days.setdefault(code, Counter())[ts[:10]] += 1
        refs.setdefault(code, Counter())[ref or "direct"] += 1
    out = {}
    for code in days:
        r = refs[code]
        out[code] = {"total": sum(days[code].values()), "by_day": dict(days[code]),
                     "top_referrer": min(r, key=lambda x: (-r[x], x))}
    return out`,
why:`The redirect path must be fast, so analytics is usually written to a queue and aggregated separately. The aggregation itself is just grouped counting.`,
w:["Counting inside the redirect request with locks.","Aggregate click events by code, day and referrer.",["Group by code","Count days and referrers","Pick the top referrer with a tie-break"],"Empty referrers should be labelled, not dropped."]});

P({id:"zh19",tp:"sysd",c:"hld.youtube",t:"Pick a transcoding ladder and its storage",d:"M",pr:2,p:`The ladder is <code>[(2160, 16), (1440, 9), (1080, 5), (720, 2.5), (480, 1), (360, 0.6)]</code> as (height, Mbit/s). Write <code>renditions(source_height)</code> returning the heights at or below the source height (never upscale; always include at least 360). Write <code>storage_gb(source_height, minutes)</code>: total storage in GB for all renditions (Mbit/s × seconds / 8 / 1000), rounded to 2 decimals.`,
sig:"renditions(source_height)",st:R`def renditions(source_height):
    pass

def storage_gb(source_height, minutes):
    pass`,
T:[["renditions(1080)","[1080, 720, 480, 360]"],["renditions(240)","[360]"],["[storage_gb(1080, 10), storage_gb(2160, 50)]","[0.68, 12.79]"]],
h:["Filter the ladder by height ≤ source; if empty, keep the last rung."],
sol:R`LADDER = [(2160, 16), (1440, 9), (1080, 5), (720, 2.5), (480, 1), (360, 0.6)]

def renditions(source_height):
    hs = [h for h, _ in LADDER if h <= source_height]
    return hs or [360]

def storage_gb(source_height, minutes):
    rate = dict(LADDER)
    mbit = sum(rate[h] for h in renditions(source_height)) * minutes * 60
    return round(mbit / 8 / 1000, 2)`,
why:`Every upload becomes several files so players can switch quality with bandwidth. The ladder decides both quality and the storage bill, which is the dominant cost of a video site.`,
w:["Storing only the original.","Encode each rung up to the source height and add up bitrates.",["Filter the ladder","Never upscale","Sum bitrates × duration","Convert bits to GB"],"Megabits / 8 = megabytes."]});

P({id:"zh20",tp:"sysd",c:"hld.uber",t:"Surge pricing per zone",d:"E",pr:2,p:`Write <code>surge(requests, drivers)</code>, both dicts zone → count, returning zone → multiplier for every zone in requests: ratio = requests / max(drivers, 1); multiplier = 1.0 if ratio ≤ 1, otherwise <code>min(3.0, 1 + 0.5 * (ratio - 1))</code>, rounded to 1 decimal with <code>round()</code>.`,
sig:"surge(requests, drivers)",
T:[["surge({'center': 30, 'airport': 12, 'suburb': 4}, {'center': 10, 'airport': 8, 'suburb': 9})","{'center': 2.0, 'airport': 1.2, 'suburb': 1.0}"],["surge({'x': 50}, {})","{'x': 3.0}"],["surge({}, {'a': 1})","{}"]],
h:["max(drivers.get(z, 0), 1) avoids dividing by zero."],
sol:R`def surge(requests, drivers):
    out = {}
    for z, r in requests.items():
        ratio = r / max(drivers.get(z, 0), 1)
        out[z] = 1.0 if ratio <= 1 else round(min(3.0, 1 + 0.5 * (ratio - 1)), 1)
    return out`,
why:`Dynamic pricing balances supply and demand per area. The design question is computing it per zone from live counts (usually a geo index plus a streaming aggregation) and capping it.`,
w:["A single citywide price.","Compare demand and supply per zone, with a cap.",["Ratio per zone","No surge below 1","Linear increase","Cap at 3x"],"Zones with no drivers must not divide by zero."]});

P({id:"zh21",tp:"sysd",c:"hld.notification",t:"Batch notifications into digests",d:"M",pr:2,p:`Users get too many notifications. Write <code>digest(events, window)</code>: events are <code>(t, user, text)</code> sorted by time. For each user, the first event opens a window of <code>window</code> seconds; events at <code>t &lt; start + window</code> join it; the next event after that opens a new one. Return a list of <code>(send_time, user, count, first_text)</code> where send_time is the window's end, sorted by send_time then user.`,
sig:"digest(events, window)",
setup:R`EV = [(0, "a", "Bo liked your post"), (10, "a", "Cy liked your post"), (12, "b", "New follower"), (59, "a", "Di commented"), (60, "a", "Ed liked"), (61, "b", "Another follower")]`,
T:[["digest(EV, 60)","[(60, 'a', 3, 'Bo liked your post'), (72, 'b', 2, 'New follower'), (120, 'a', 1, 'Ed liked')]"],["digest(EV, 1)","[(1, 'a', 1, 'Bo liked your post'), (11, 'a', 1, 'Cy liked your post'), (13, 'b', 1, 'New follower'), (60, 'a', 1, 'Di commented'), (61, 'a', 1, 'Ed liked'), (62, 'b', 1, 'Another follower')]"],["digest([], 10)","[]"]],
h:["Keep the open window per user: start, count, first text."],
sol:R`def digest(events, window):
    open_, out = {}, []
    for t, user, text in events:
        w = open_.get(user)
        if w and t < w[0] + window:
            w[1] += 1
        else:
            if w:
                out.append((w[0] + window, user, w[1], w[2]))
            open_[user] = [t, 1, text]
    for user, w in open_.items():
        out.append((w[0] + window, user, w[1], w[2]))
    return sorted(out, key=lambda x: (x[0], x[1]))`,
why:`"Bo and 2 others liked your post" is a digest. Batching cuts notification volume, provider costs and user annoyance; it needs per-user windows in the notification service.`,
w:["Sending one push per event.","Group each user's events into time windows.",["Track an open window per user","Add events inside it","Close it when an event falls outside","Flush remaining windows"],"t = start + window starts a new window."]});

P({id:"zh22",tp:"sysd",c:"hld.crawler",t:"Normalise URLs so the crawler doesn't fetch duplicates",d:"M",pr:2,p:`Write <code>normalize(url)</code> using <code>urllib.parse</code>: lowercase the scheme and host; drop the default port (80 for http, 443 for https); drop the fragment; use "/" for an empty path; remove the query parameters <code>utm_source, utm_medium, utm_campaign</code> and sort the remaining ones by name, those with the same name by value (keep blank values). Then <code>unique(urls)</code> returns the distinct normalised URLs in first-seen order.`,
sig:"normalize(url)",st:R`def normalize(url):
    pass

def unique(urls):
    pass`,
T:[["normalize('HTTP://Example.COM:80/a?b=2&a=1&utm_source=x#top')","'http://example.com/a?a=1&b=2'"],["normalize('https://example.com:443')","'https://example.com/'"],["unique(['https://ex.com/p?x=1&y=2', 'https://EX.com/p?y=2&x=1#c', 'https://ex.com:8443/p', 'https://ex.com/p?utm_medium=e&x=1&y=2'])","['https://ex.com/p?x=1&y=2', 'https://ex.com:8443/p']"]],
h:["urlsplit → fields; parse_qsl(query, keep_blank_values=True) → filter → sort → urlencode."],
sol:R`from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode

TRACKING = {"utm_source", "utm_medium", "utm_campaign"}
DEFAULT = {"http": 80, "https": 443}

def normalize(url):
    p = urlsplit(url)
    scheme = p.scheme.lower()
    host = (p.hostname or "").lower()
    if p.port and p.port != DEFAULT.get(scheme):
        host += f":{p.port}"
    q = sorted((k, v) for k, v in parse_qsl(p.query, keep_blank_values=True) if k not in TRACKING)
    return urlunsplit((scheme, host, p.path or "/", urlencode(q), ""))

def unique(urls):
    seen, out = set(), []
    for u in urls:
        n = normalize(u)
        if n not in seen:
            seen.add(n)
            out.append(n)
    return out`,
why:`The web has many URLs for the same page. Without normalisation a crawler wastes most of its budget re-fetching duplicates and can loop forever on tracking parameters.`,
w:["Deduplicating raw strings.","Canonicalise every URL before checking the seen set.",["Split the URL","Lowercase scheme and host","Drop default ports and fragments","Filter and sort the query"],"Only the host is case-insensitive; the path is not."]});

P({id:"zh23",tp:"sysd",c:"hld.typeahead",t:"Suggestions ranked by recent popularity",d:"M",pr:2,p:`Write <code>suggest(searches, prefix, now, k=3, half_life=7)</code>. Searches are <code>(query, day)</code>. Each search contributes <code>0.5 ** ((now - day) / half_life)</code> to its query's score, so recent searches count more. Ignore searches from days after <code>now</code>. Return the top <code>k</code> queries starting with the prefix (case-insensitive), by score descending, ties alphabetical.`,
sig:"suggest(searches, prefix, now, k=3, half_life=7)",
setup:R`S = [("python list", 0), ("python list", 1), ("python list", 2), ("python dict", 27), ("python dict", 28), ("pytorch", 28), ("pandas", 28)]`,
T:[["suggest(S, 'py', 28)","['python dict', 'pytorch', 'python list']"],["suggest(S, 'py', 3)","['python list']"],["suggest(S, 'Pan', 28, k=5)","['pandas']"],["suggest(S, 'z', 28)","[]"]],
h:["Accumulate decayed scores per query; sort by (-score, query)."],
sol:R`def suggest(searches, prefix, now, k=3, half_life=7):
    p = prefix.lower()
    score = {}
    for q, day in searches:
        if q.lower().startswith(p) and day <= now:
            score[q] = score.get(q, 0) + 0.5 ** ((now - day) / half_life)
    return sorted(score, key=lambda q: (-score[q], q))[:k]`,
why:`Pure all-time counts make old trends stick forever. Exponential decay lets yesterday's news outrank last year's without throwing history away.`,
w:["Ranking by all-time count.","Weight each search by its age with a half-life.",["Filter by prefix","Add decayed weights","Sort with a tie-break","Take k"],"Searches after 'now' shouldn't count."]});

P({id:"zh24",tp:"sysd",c:"hld.leaderboard",t:"Ranks around a player, with ties",d:"M",pr:2,p:`Write <code>around(scores, player, k)</code>. <code>scores</code> maps player → points. Use competition ranking ("1224": tied players share a rank and the next rank skips). Return a list of <code>(rank, player, points)</code> for the player and up to <code>k</code> places above and below in the ordering (points descending, then name). Return [] if the player is unknown.`,
sig:"around(scores, player, k)",
setup:R`SC = {"ana": 90, "bo": 75, "cy": 90, "di": 60, "ed": 75, "fi": 40, "gu": 75}`,
T:[["around(SC, 'ed', 1)","[(3, 'bo', 75), (3, 'ed', 75), (3, 'gu', 75)]"],["around(SC, 'ana', 2)","[(1, 'ana', 90), (1, 'cy', 90), (3, 'bo', 75)]"],["around(SC, 'zed', 1)","[]"]],
h:["Sort; rank of position i is 1 + number of players with strictly more points."],
sol:R`def around(scores, player, k):
    if player not in scores:
        return []
    order = sorted(scores, key=lambda p: (-scores[p], p))
    pts = sorted(scores.values(), reverse=True)
    rank = {}
    for p in order:
        rank[p] = 1 + sum(1 for v in pts if v > scores[p])
    i = order.index(player)
    return [(rank[p], p, scores[p]) for p in order[max(0, i - k):i + k + 1]]`,
why:`"You are #4, here are the players just above and below" is the common leaderboard query. With millions of players a sorted set (Redis ZSET) answers rank and range in O(log n).`,
w:["Showing only the top 10.","Sort, assign competition ranks, slice around the player.",["Sort by points then name","Rank = 1 + count of higher scores","Find the player","Slice ±k"],"Tied players share a rank but still have an order in the list."]});

P({id:"zh25",tp:"sysd",c:"hld.ratelimiter",t:"GCRA: rate limiting with one timestamp per user",d:"H",pr:2,p:`The Generic Cell Rate Algorithm stores one number per key, the theoretical arrival time (TAT). With <code>rate</code> requests per second and <code>burst</code> extra requests: interval = 1 / rate; on a request at time t, tat = max(stored TAT or t, t); if <code>tat - t &gt; burst * interval</code> reject; otherwise allow and store tat + interval. Write <code>GCRA(rate, burst)</code> with <code>allow(key, t)</code>.`,
sig:"GCRA",st:R`class GCRA:
    pass`,
setup:R`def run(rate, burst, times, key="u"):
    g = GCRA(rate, burst)
    return [g.allow(key, t) for t in times]`,
T:[["run(1, 2, [0, 0, 0, 0, 1, 1.5, 3])","[True, True, True, False, True, False, True]"],["run(10, 0, [0, 0.05, 0.1, 0.2])","[True, False, True, True]"],["run(1, 0, [5, 5])","[True, False]"]],
h:["Compare with a tiny epsilon to avoid floating-point surprises."],
sol:R`class GCRA:
    def __init__(self, rate, burst):
        self.T, self.burst, self.tat = 1 / rate, burst, {}
    def allow(self, key, t):
        tat = max(self.tat.get(key, t), t)
        if tat - t > self.burst * self.T + 1e-9:
            return False
        self.tat[key] = tat + self.T
        return True`,
why:`GCRA gives the same behaviour as a token bucket but stores a single timestamp per key, so it's cheap to keep in Redis and update atomically (used by redis-cell and several API gateways).`,
w:["Storing a log of every request per user.","Track when the next request would be 'on schedule'; allow if not too far ahead.",["interval = 1/rate","tat = max(stored, now)","Reject if too far ahead","Otherwise advance tat"],"Floating-point: 0.1 * 3 isn't exactly 0.3."]});

P({id:"zh26",tp:"sysd",c:"hld.cqrs",t:"A read-model projection that ignores stale events",d:"M",pr:2,p:`Events arrive possibly duplicated or out of order: <code>(account, version, kind, amount)</code> with kind "opened", "deposited", "withdrew". Write <code>project(events)</code> building account → <code>{"balance", "version"}</code>: apply an event only if its version is exactly the stored version + 1 (an "opened" event has version 1); buffer events that arrive early and apply them when the gap is filled; ignore duplicates (version ≤ stored).`,
sig:"project(events)",
setup:R`EVENTS = [("a", 1, "opened", 0), ("a", 3, "withdrew", 30), ("a", 2, "deposited", 100), ("a", 2, "deposited", 100),
          ("b", 2, "deposited", 5), ("a", 4, "deposited", 1)]`,
T:[["project(EVENTS)","{'a': {'balance': 71, 'version': 4}}"],["project([('x', 1, 'opened', 0), ('x', 2, 'deposited', 7)])","{'x': {'balance': 7, 'version': 2}}"],["project([])","{}"]],
h:["Keep pending[account] = {version: event}; after applying one, keep applying version + 1 while it's pending."],
sol:R`def project(events):
    view, pending = {}, {}
    def apply(acc, kind, amount, version):
        cur = view.setdefault(acc, {"balance": 0, "version": 0})
        if kind == "deposited":
            cur["balance"] += amount
        elif kind == "withdrew":
            cur["balance"] -= amount
        cur["version"] = version
    for acc, ver, kind, amount in events:
        have = view.get(acc, {"version": 0})["version"]
        if ver <= have:
            continue
        pending.setdefault(acc, {})[ver] = (kind, amount)
        while have + 1 in pending[acc]:
            kind2, amount2 = pending[acc].pop(have + 1)
            apply(acc, kind2, amount2, have + 1)
            have += 1
    return view`,
why:`In CQRS the read side is rebuilt from events delivered by a queue, which can duplicate and reorder. Version numbers make the projection idempotent and ordered.`,
w:["Applying events in arrival order.","Apply strictly in version order; buffer gaps, drop duplicates.",["Look up the stored version","Drop old versions","Buffer the event","Apply consecutive buffered versions"],"Account b never sees version 1, so nothing is applied for it."]});

P({id:"zh27",tp:"sysd",c:"hld.metrics",t:"Downsample a time series into buckets",d:"E",pr:2,p:`Write <code>downsample(points, step)</code> for <code>(timestamp, value)</code> points. Group by <code>timestamp // step * step</code> and return a sorted list of <code>(bucket_start, min, max, avg, count)</code> with avg rounded to 2 decimals. This is how metrics systems keep months of data without keeping every point.`,
sig:"downsample(points, step)",
T:[["downsample([(0, 5), (10, 7), (59, 3), (60, 10), (61, 20), (125, 1)], 60)","[(0, 3, 7, 5.0, 3), (60, 10, 20, 15.0, 2), (120, 1, 1, 1.0, 1)]"],["downsample([], 60)","[]"],["downsample([(3, 1.5)], 10)","[(0, 1.5, 1.5, 1.5, 1)]"]],
h:["Group with a dict bucket → list of values."],
sol:R`def downsample(points, step):
    groups = {}
    for t, v in points:
        groups.setdefault(t // step * step, []).append(v)
    return [(b, min(vs), max(vs), round(sum(vs) / len(vs), 2), len(vs)) for b, vs in sorted(groups.items())]`,
why:`Keeping min and max with the average matters: averaging alone hides spikes. Rollups (raw for a day, 1-minute for a month, 1-hour forever) keep storage bounded.`,
w:["Keeping every raw point forever.","Bucket by time and keep summary statistics.",["Compute bucket start","Collect values","Emit min, max, avg, count"],"Store count too, so buckets can be merged later."]});

P({id:"zh28",tp:"sysd",c:"hld.docs",t:"Merge replicas with a last-writer-wins map (a CRDT)",d:"M",pr:2,p:`Each replica keeps key → <code>(value, timestamp, replica_id)</code>. Write <code>merge(a, b)</code> returning a new map where, for each key, the entry with the higher <code>(timestamp, replica_id)</code> wins. A value of <code>None</code> is a deletion (tombstone) and still takes part in merging. Write <code>visible(m)</code> returning key → value without tombstones. Merge must be commutative and idempotent.`,
sig:"merge(a, b)",st:R`def merge(a, b):
    pass

def visible(m):
    pass`,
setup:R`A = {"title": ("Plan", 5, "a"), "owner": ("ana", 1, "a"), "draft": (True, 2, "a")}
B = {"title": ("Plan v2", 7, "b"), "owner": ("bo", 1, "b"), "draft": (None, 3, "b")}`,
T:[["visible(merge(A, B))","{'title': 'Plan v2', 'owner': 'bo'}"],["merge(A, B) == merge(B, A)","True"],["merge(A, merge(A, B)) == merge(A, B)","True"],["visible(merge({}, {}))","{}"]],
h:["max(entries, key=lambda e: (e[1], e[2]))."],
sol:R`def merge(a, b):
    out = dict(a)
    for k, e in b.items():
        if k not in out or (e[1], e[2]) > (out[k][1], out[k][2]):
            out[k] = e
    return out

def visible(m):
    return {k: e[0] for k, e in m.items() if e[0] is not None}`,
why:`CRDTs let replicas (or offline devices) accept edits independently and still converge. Tombstones are needed so a deletion isn't undone by an older copy of the value.`,
w:["Deleting keys outright, which lets old copies resurrect them.","Every key keeps a timestamped entry; the highest wins; deletes are entries too.",["Compare (timestamp, replica)","Keep tombstones","Hide them when reading"],"Equal timestamps need a deterministic tie-break, or replicas disagree."]});
