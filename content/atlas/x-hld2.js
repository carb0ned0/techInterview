// More for the system design case studies and distributed systems: deep-dive notes, worked
// examples, more questions and follow-ups, and new lessons on a job scheduler, collaborative
// editing (Google Docs) and gossip/failure detection.
{
MORE({id:"hld.url",
deep:`<p><b>Deep dives interviewers pick:</b> (1) <b>code generation</b>: a counter (global or range-allocated per server) encoded in base62 gives short, unique codes without collisions; hashing the URL needs collision handling; random codes need an existence check. (2) <b>Read path</b>: 100:1 read-heavy, so a cache (Redis) in front of a key-value store, plus CDN/edge redirects for hot links. (3) <b>Redirect type</b>: 302 if you count clicks, 301 if you want browsers to cache. (4) <b>Analytics</b>: log clicks asynchronously to a queue → stream processing → OLAP store, never in the redirect's critical path. (5) <b>Abuse</b>: rate-limit creation, scan targets against malware lists.</p>`,
ex:[{t:"Range-allocated counters encoded in base62",code:R`ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"
def base62(n):
    s = ""
    while True:
        n, r = divmod(n, 62); s = ALPHABET[r] + s
        if n == 0: return s

class RangeAllocator:                 # a coordinator hands out blocks of IDs
    def __init__(self, block=1000): self.next_start, self.block = 1_000_000, block
    def lease(self):
        start = self.next_start; self.next_start += self.block
        return iter(range(start, start + self.block))

class Shortener:
    def __init__(self, alloc): self.alloc, self.ids, self.store = alloc, alloc.lease(), {}
    def shorten(self, url):
        try: n = next(self.ids)
        except StopIteration: self.ids = self.alloc.lease(); n = next(self.ids)
        code = base62(n); self.store[code] = url; return code

alloc = RangeAllocator(block=3)
s1, s2 = Shortener(alloc), Shortener(alloc)   # two app servers, no per-request coordination
codes = [s1.shorten("https://a.example/1"), s2.shorten("https://b.example/2"),
         s1.shorten("https://a.example/3"), s1.shorten("https://a.example/4"), s1.shorten("https://a.example/5")]
print(codes, "| 7 chars cover", f"{62**7:,}", "codes")`,run:true}],
q:[{q:"How do you support custom aliases (bit.ly/my-brand) alongside generated codes?",a:`<p>Store custom aliases in the same key space with a uniqueness constraint (conditional insert). Prevent clashes with generated codes by reserving a format (e.g. generated codes never contain '-', or custom aliases have a minimum length), and validate against a blocklist.</p>`,
 f:[["What if two users request the same alias at once?","The conditional insert (or unique constraint) lets exactly one succeed; the other gets a 'taken' error."]]},
 {q:"How would you expire links and clean them up?",a:`<p>Store an expiry time; the redirect checks it (and the cache entry's TTL matches it). A background job (or the database's TTL feature, e.g. DynamoDB TTL) deletes expired rows lazily. Decide whether expired codes can be reused; usually not, to avoid sending old links to new targets.</p>`,
 f:[["Why not reuse expired codes?","Old copies of the link (emails, documents) would silently point to someone else's content."]]}]});

MORE({id:"hld.chat",
deep:`<p><b>Deep dives:</b> (1) <b>Connections:</b> WebSocket gateways hold connections; a session service maps user → gateway. (2) <b>Message flow:</b> sender → gateway → chat service assigns a per-conversation sequence number, persists, then fans out to recipients' gateways; offline recipients get push notifications and fetch on reconnect. (3) <b>Ordering:</b> per-conversation sequence numbers (not wall clocks); clients sort by them and detect gaps. (4) <b>Delivery states:</b> sent (server stored), delivered (device acked), read (user opened), each an event. (5) <b>Storage:</b> wide-column (Cassandra/HBase) keyed by conversation_id with message IDs as clustering keys. (6) <b>Groups:</b> fan-out per member for small groups; for huge channels, members pull. (7) <b>End-to-end encryption</b> (Signal protocol): the server only relays ciphertext.</p>`,
ex:[{t:"Per-conversation sequence numbers, acks and gap detection",code:R`from collections import defaultdict
seq = defaultdict(int); stored = defaultdict(list)

def send(conv, sender, text, client_msg_id, seen=set()):
    if (conv, client_msg_id) in seen: return "duplicate ignored (client retry)"
    seen.add((conv, client_msg_id))
    seq[conv] += 1; stored[conv].append((seq[conv], sender, text))
    return f"stored as #{seq[conv]}"

class Client:
    def __init__(self): self.last = defaultdict(int); self.inbox = []
    def receive(self, conv, m):
        if m[0] != self.last[conv] + 1:
            missing = [x for x in stored[conv] if self.last[conv] < x[0] < m[0]]
            for x in missing: self.inbox.append(x)        # fetch the gap from the server
        self.inbox.append(m); self.last[conv] = m[0]

print(send("c1", "ana", "hi", "a-1"), send("c1", "ana", "hi", "a-1"), send("c1", "ben", "hey", "b-1"),
      send("c1", "ana", "lunch?", "a-2"))
bob = Client()
bob.receive("c1", stored["c1"][0])
bob.receive("c1", stored["c1"][2])        # message #2 was lost in transit
print([f"#{n} {s}: {t}" for n, s, t in bob.inbox])`,run:true}],
q:[{q:"How do you sync messages across a user's phone, laptop and tablet?",a:`<p>Treat each device as a separate connection and recipient. Messages are stored server-side per conversation; each device tracks the last sequence number it has per conversation and, on reconnect, asks for everything after it. Read receipts from one device are events that the others apply.</p>`,
 f:[["How does this interact with end-to-end encryption?","Senders encrypt separately for each of the recipient's devices (each has its own keys), so adding a device needs key distribution."]]},
 {q:"How would you implement 'last seen' and online presence for hundreds of millions of users?",a:`<p>Gateways send heartbeats; a presence service keeps user → last heartbeat in an in-memory store with TTL. Don't broadcast every change to every contact: clients subscribe to presence only for conversations they're viewing, and updates are batched or throttled.</p>`,
 f:[["Why not push presence to all contacts?","A user with 500 contacts going on/offline repeatedly would generate enormous fan-out for information few people are looking at."]]}],
fx:{0:[["What would you store per message?","conversation_id, message_id/sequence, sender_id, timestamp, type, content (or encrypted payload), and client_msg_id for deduplication."]]}});

MORE({id:"hld.feed",
deep:`<p><b>Hybrid fan-out:</b> on post, push the post ID into each follower's precomputed timeline (Redis list capped at ~800 entries) for normal users; for celebrities (millions of followers), skip fan-out and merge their recent posts at read time. <b>Ranking:</b> candidate generation (followed users' posts, recommended posts) → feature lookup → a ranking model scores engagement probability → re-ranking for diversity and freshness. <b>Pagination</b> by cursor (score/time + post ID). <b>Hydration:</b> the timeline holds IDs; post bodies, authors and counts come from caches.</p>`,
ex:[{t:"Hybrid fan-out: push for normal users, pull for celebrities",code:R`from collections import defaultdict, deque
import heapq, itertools
clock = itertools.count()
followers = {"ana": ["ben", "cy"], "star": [f"fan{i}" for i in range(1_000_000)], "ben": ["cy"]}
following = defaultdict(set)
for u, fs in followers.items():
    for f in fs[:5] if u == "star" else fs: following[f].add(u)
following["cy"].add("star")
CELEB = 10_000
timelines = defaultdict(lambda: deque(maxlen=800))     # precomputed: newest first
posts_by_user = defaultdict(list)
writes = 0

def post(user, text):
    global writes
    p = (next(clock), user, text); posts_by_user[user].append(p)
    if len(followers.get(user, [])) < CELEB:
        for f in followers.get(user, []): timelines[f].appendleft(p); writes += 1   # fan-out on write

def feed(user, n=5):
    celebs = [u for u in following[user] if len(followers.get(u, [])) >= CELEB]
    pulled = [p for c in celebs for p in posts_by_user[c][-n:]]                       # fan-out on read
    return [f"{u}: {t}" for _, u, t in heapq.nlargest(n, list(timelines[user]) + pulled)]

post("ana", "hello world"); post("star", "new album out!"); post("ben", "coffee?"); post("ana", "lunch")
print(feed("cy")); print("timeline writes:", writes, "(the celebrity post caused none)")`,run:true}],
q:[{q:"How do you handle a user who follows 5,000 accounts opening their feed after a month away?",a:`<p>Their precomputed timeline has the most recent ~800 items, which covers the first pages. For deeper scrolling, fall back to fan-out on read with pagination by time. Ranking can prioritise the best posts from the gap rather than strict recency.</p>`,
 f:[["Why cap timelines at a few hundred entries?","Memory: millions of users × unbounded lists would be huge, and almost nobody scrolls that far."]]},
 {q:"How do likes and comment counts stay fast and roughly accurate at scale?",a:`<p>Write increments to a counter service (sharded counters in Redis or a write-optimised store), batch them asynchronously into the database, and serve counts from cache. Small inaccuracies or delays are acceptable; the per-user "did I like it" state is stored exactly.</p>`,
 f:[["What's a sharded counter?","A hot counter split into N sub-counters updated randomly and summed on read, to avoid one hot key."]]}],
fx:{0:[["When is fan-out on read alone enough?","When users follow few accounts and reads are modest, or for very low-latency writes; it costs more at read time."]]}});

MORE({id:"hld.youtube",
deep:`<p><b>Upload pipeline:</b> resumable upload to object storage → a message triggers a DAG of jobs: validation, splitting into segments, parallel transcoding into a bitrate ladder (240p–4K) and codecs (H.264, VP9, AV1), thumbnails, captions, content moderation and copyright matching → manifests (HLS/DASH) → distribution to CDNs. <b>Playback:</b> the player fetches a manifest, then 2–10 s segments, switching bitrate based on measured throughput and buffer level. <b>Metadata</b> in a database, views counted asynchronously, recommendations as a separate ML system.</p>`,
ex:[{t:"An adaptive bitrate player's decision loop",code:R`ladder = [(240, 0.4), (480, 1.2), (720, 3.0), (1080, 6.0)]      # (resolution, Mbps)
bandwidth = [8, 8, 7, 2.5, 1.5, 1.4, 3.5, 6, 9, 9]                 # measured network Mbps per segment
buffer, est, played = 10.0, 5.0, []
for bw in bandwidth:
    est = 0.7 * est + 0.3 * bw                                     # smoothed throughput estimate
    safety = 0.8 if buffer > 8 else 0.5                            # be cautious when the buffer is low
    res, rate = max([r for r in ladder if r[1] <= est * safety], default=ladder[0])
    download_time = 4 * rate / bw                                  # 4-second segments
    buffer = buffer - download_time + 4
    played.append(f"{res}p")
    if buffer <= 0: played[-1] += "(stall)"; buffer = 0
print(played)`,run:true}],
q:[{q:"Why split videos into segments before transcoding?",a:`<p>Segments transcode in parallel across many workers (a 2-hour film in minutes instead of hours), failures retry only one segment, and the same segments become the units the player downloads for adaptive streaming.</p>`,
 f:[["Why must segments start with keyframes?","So each segment decodes independently, allowing bitrate switches and seeking at segment boundaries."]]},
 {q:"How would you count views accurately for billions of plays?",a:`<p>Players send view events to an ingestion service → Kafka → stream processing that filters bots and duplicates (one view per user session per video within a window) → aggregates per video per minute → updates counters in a store, with periodic reconciliation by batch jobs. Displayed counts are approximate and slightly delayed.</p>`,
 f:[["Why not increment a database row per view?","Hot videos would receive hundreds of thousands of increments per second on one row."]]}],
fx:{0:[["What signals does the player use?","Measured download throughput, current buffer level, screen size and dropped frames; buffer-based algorithms (BOLA) rely mainly on buffer occupancy."]]}});

MORE({id:"hld.uber",
deep:`<p><b>Components:</b> driver location service (updates every ~4 s into an in-memory geo index by cell), rider request service, matching/dispatch (find nearby available drivers, rank by ETA, offer to one at a time with a timeout or to several), trip service (state machine: requested → accepted → arrived → in progress → completed), pricing/surge (supply and demand per H3 cell), ETA service (road graph routing with traffic), payments, notifications. <b>Consistency:</b> a driver must not be assigned two trips: lock or conditionally update driver state during dispatch.</p>`,
ex:[{t:"Dispatch: nearest available drivers by grid cell, with an atomic assignment",code:R`import math
CELL = 0.01                                     # ~1 km grid cells (simplified)
cell = lambda lat, lon: (int(lat / CELL), int(lon / CELL))
drivers = {"d1": (12.971, 77.594), "d2": (12.975, 77.601), "d3": (12.990, 77.620), "d4": (12.972, 77.596)}
status = {"d1": "available", "d2": "available", "d3": "available", "d4": "on_trip"}
grid = {}
for d, (la, lo) in drivers.items(): grid.setdefault(cell(la, lo), set()).add(d)

def candidates(lat, lon):
    cx, cy = cell(lat, lon)
    near = {d for dx in (-1, 0, 1) for dy in (-1, 0, 1) for d in grid.get((cx + dx, cy + dy), ())}
    return sorted((math.dist((lat, lon), drivers[d]), d) for d in near if status[d] == "available")

def assign(driver, trip):                       # compare-and-set on driver state
    if status[driver] != "available": return False
    status[driver] = f"trip:{trip}"; return True

rider = (12.9716, 77.5946)
c = candidates(*rider); print("ranked:", [(round(dist * 111, 2), d) for dist, d in c])
print("assign d1 to t1:", assign("d1", "t1"), "| assign d1 to t2:", assign("d1", "t2"))`,run:true}],
q:[{q:"How does surge pricing work technically?",a:`<p>Partition the city into cells (H3). Stream ride requests and available drivers per cell over short windows; compute a demand/supply ratio and map it to a multiplier with smoothing (so prices don't flicker) and caps. Riders see the multiplier when requesting; it's locked for that request for a short time.</p>`,
 f:[["Why smooth across neighbouring cells?","Drivers move between cells; sharp boundaries create odd incentives and unstable prices."]]},
 {q:"How do you compute an accurate ETA?",a:`<p>Route on a road graph (contraction hierarchies or A* for speed) with edge weights from live and historical traffic speeds, then correct the routing estimate with a machine-learning model trained on actual trip times (time of day, weather, pickup behaviour).</p>`,
 f:[["Why not straight-line distance?","Roads, one-way streets, rivers and traffic make it a poor predictor; it's only a cheap first filter."]]}],
fx:{0:[["Where do the locations live?","In memory, sharded by region (Redis GEO or a custom geo index), with TTLs so drivers who stop updating vanish."]]}});

MORE({id:"hld.notification",
deep:`<p><b>Pipeline:</b> producers call a notification API (or publish events) → validation, deduplication by idempotency key, user preference and rate-limit checks → template rendering → per-channel, per-priority queues → channel workers calling providers (APNs, FCM, SMS gateways, email services) with retries, provider failover and circuit breakers → delivery status tracking (sent, delivered, opened, bounced) → analytics. Separate queues and worker pools per priority keep OTPs fast when marketing blasts are queued.</p>`,
ex:[{t:"Priority isolation: OTPs never wait behind a marketing blast",code:R`from collections import deque
queues = {"critical": deque(), "marketing": deque()}
for i in range(10_000): queues["marketing"].append(f"promo-{i}")
queues["critical"].append("otp-for-ana")

def drain(workers_per_queue, ticks):
    sent = []
    for t in range(ticks):
        for q, workers in workers_per_queue.items():
            for _ in range(workers):
                if queues[q]: sent.append((t, queues[q].popleft()))
    return sent

shared = deque(list(queues["marketing"]) + list(queues["critical"]))   # one shared FIFO queue
t_shared = next(i for i, m in enumerate(shared) if m.startswith("otp")) // 50
sent = drain({"critical": 5, "marketing": 45}, ticks=3)
t_sep = next(t for t, m in sent if m.startswith("otp"))
print(f"one shared queue, 50 sends/tick: OTP leaves at tick {t_shared}")
print(f"separate queues: OTP leaves at tick {t_sep}")`,run:true}],
q:[{q:"How do you avoid sending the same notification twice when a worker crashes after calling the provider?",a:`<p>You can't make an external SMS provider exactly-once, but you can make it rare: record "sending" with the idempotency key before calling, pass an idempotency key to providers that support one, mark "sent" after; on retry, check status first. Accept rare duplicates for low-stakes messages and design OTP flows to tolerate them.</p>`,
 f:[["Which is worse for an OTP: duplicate or lost?","Lost: the user can't log in. So retry aggressively and dedupe on the user's side (the newest code works)."]]}],
fx:{0:[["What if the primary SMS provider is degraded?","Detect via error rates and latency, open a circuit breaker, and fail over to a secondary provider for critical traffic."]]}});

CON({id:"hld.scheduler",d:"hld",lv:3,after:"hld.notification",n:"Case study: distributed job scheduler (cron at scale)",
eli5:`A school timetable says which class happens when. A job scheduler is a timetable for computers: "send this email at 9am", "run the backup every night", "retry this payment in 10 minutes", and it must never forget a job or run it twice by mistake.`,
body:`<p><b>Requirements:</b> schedule one-off jobs at a time and recurring jobs (cron), millions of jobs per day, at-least-once execution with idempotent jobs, retries with backoff, timeouts, priorities, visibility into status, and no single point of failure.</p>
<p><b>Design:</b></p>
<ul><li><b>Job store:</b> a database table (job_id, payload, next_run_at, status, attempts, owner, lease_until), indexed by next_run_at. Partitioned by job_id hash for scale.</li>
<li><b>Pollers/dispatchers:</b> each owns some partitions; every second they claim due jobs atomically (<code>UPDATE ... SET status='CLAIMED', lease_until=now+30s WHERE next_run_at &lt;= now AND status='SCHEDULED' ... LIMIT 100</code>, or SELECT ... FOR UPDATE SKIP LOCKED) and push them to a work queue.</li>
<li><b>Workers</b> execute jobs, heartbeat to extend the lease for long jobs, then mark success or schedule a retry (next_run_at = now + backoff). Expired leases are reclaimed, which is why jobs must be idempotent.</li>
<li><b>Recurring jobs:</b> after each run, compute the next occurrence from the cron expression and time zone, and insert or update it.</li>
<li><b>Near-term precision:</b> a time-wheel or delay queue in memory for jobs due in the next minute, fed from the database.</li></ul>
<p>Existing systems: Quartz, Celery beat, Temporal (durable workflows), Airflow (data pipelines), Kubernetes CronJobs, cloud schedulers (EventBridge Scheduler, Cloud Scheduler).</p>`,
keys:["Store jobs with next_run_at; claim due jobs atomically with a lease.","At-least-once + idempotent jobs; leases recover from crashed workers.","Recurring jobs compute their next run after each execution.","SKIP LOCKED lets many pollers share one table safely."],
q:[{q:"How do you ensure a job isn't run by two workers at the same time?",a:`<p>Claim with an atomic conditional update or SELECT ... FOR UPDATE SKIP LOCKED, setting an owner and lease expiry. Only the owner may mark it complete (conditional on owner and attempt number). If a worker dies, its lease expires and another may claim it, so a slow (not dead) worker could overlap: fencing tokens (attempt numbers checked by downstream systems) or idempotent jobs make that safe.</p>`,
 f:[["Why is exactly-once execution impossible in general?","A worker can crash after doing the work but before recording success; the system can't tell whether the work happened, so it must retry."],["What does SKIP LOCKED do?","Rows locked by another transaction are skipped instead of waited on, so many pollers claim different jobs concurrently without blocking."]]},
 {q:"10 million jobs are all scheduled for midnight (daily reports). What breaks, and how do you fix it?",a:`<p>A thundering herd: pollers and workers get a huge spike, and downstream systems are hammered. Add jitter to scheduled times when exact timing doesn't matter, rate-limit dispatch per job type, scale workers ahead of known peaks, and use priorities so time-critical jobs aren't stuck behind reports.</p>`,
 f:[["How do you prioritise within the queue?","Separate queues per priority with dedicated worker capacity, or a priority field ordering the claim query."]]},
 {q:"How do you handle time zones and daylight saving for recurring jobs?",a:`<p>Store the cron expression with an IANA time zone (e.g. Europe/London) and compute the next run in that zone, converting to UTC for storage. Decide policies for DST gaps (a 02:30 job on a day 02:00–03:00 doesn't exist: run at 03:00 or skip) and overlaps (01:30 happens twice: run once).</p>`,
 f:[["Why not store everything as 'every 24 hours'?","A daily 9am job would drift by an hour across DST changes."]]}],
ex:[{t:"Claiming due jobs with leases, retries with backoff, and crash recovery",code:R`import heapq, random
random.seed(11)
now = 0
jobs = {f"job{i}": {"run_at": i % 5, "status": "SCHEDULED", "attempts": 0, "lease": None} for i in range(8)}
done = []

def claim(worker, limit=1):
    due = sorted((j["run_at"], k) for k, j in jobs.items()
                 if (j["status"] == "SCHEDULED" and j["run_at"] <= now)
                 or (j["status"] == "CLAIMED" and j["lease"][1] < now))       # expired lease
    out = []
    for _, k in due[:limit]:
        jobs[k].update(status="CLAIMED", lease=(worker, now + 3)); out.append(k)
    return out

def run(worker, k):
    j = jobs[k]; j["attempts"] += 1
    if worker == "w2" and now == 1:
        print(f"t={now} {worker} crashed while running {k}"); return   # no update: the lease will expire
    if random.random() < 0.25:
        j.update(status="SCHEDULED", run_at=now + 2 ** j["attempts"], lease=None)   # retry later
        print(f"t={now} {k} failed on {worker}, retry at {j['run_at']}")
    else:
        j["status"] = "DONE"; done.append((now, k, worker))

for now in range(12):
    for w in ("w1", "w2"):
        for k in claim(w): run(w, k)
print("completed:", done)
print("still pending:", [k for k, j in jobs.items() if j["status"] != "DONE"])`,run:true}],
rel:{c:["hld.queues","db.isolation","dist.clocks"]}});

MORE({id:"hld.crawler",
deep:`<p><b>Architecture:</b> seed URLs → <b>URL frontier</b> (priority queues by importance, plus per-host queues to enforce politeness: one connection per host, delays, robots.txt) → DNS resolver with cache → fetchers (async I/O) → content store (object storage) → parser extracts links → URL normaliser → seen-URL filter (Bloom filter or sharded set) → back into the frontier. <b>Dedup content</b> with fingerprints (SimHash detects near-duplicates). <b>Recrawl</b> pages based on how often they change. <b>Traps:</b> infinite calendars and session IDs in URLs → depth limits, URL normalisation, per-host page caps.</p>`,
ex:[{t:"A polite frontier: per-host queues with a minimum delay",code:R`import heapq
from collections import defaultdict, deque
from urllib.parse import urlsplit

urls = ["https://a.com/1", "https://a.com/2", "https://b.org/x", "https://a.com/3", "https://c.net/", "https://b.org/y"]
host_q = defaultdict(deque)
for u in urls: host_q[urlsplit(u).netloc].append(u)
ready = [(0, h) for h in host_q]; heapq.heapify(ready)      # (time host may next be fetched, host)
DELAY, log = 2, []
while ready:
    t, host = heapq.heappop(ready)
    url = host_q[host].popleft(); log.append(f"t={t}: fetch {url}")
    if host_q[host]: heapq.heappush(ready, (t + DELAY, host))   # same host waits DELAY seconds
print("\n".join(log))`,run:true}],
q:[{q:"How do you detect near-duplicate pages (same article on many URLs)?",a:`<p>Compute a SimHash (or MinHash) fingerprint of each page's text: similar documents produce fingerprints that differ in few bits. Store fingerprints indexed for fast lookup of near matches (by bit blocks) and skip or cluster pages within a small Hamming distance.</p>`,
 f:[["Why not an exact hash of the HTML?","Tiny differences (timestamps, ads, tracking parameters) change an exact hash completely."]]},
 {q:"How do you decide which pages to recrawl and when?",a:`<p>Estimate each page's change rate from history (did it change on recent visits?) and its importance (PageRank, traffic). Schedule high-importance, frequently changing pages often (news homepages: minutes) and stable pages rarely, using sitemaps and Last-Modified/ETag headers to save bandwidth.</p>`,
 f:[["How do conditional requests help?","If-None-Match / If-Modified-Since let the server reply 304 Not Modified without sending the body."]]}],
fx:{0:[["How do you shard the seen-URL set?","By hash of the normalised URL across machines; each crawler node checks the owner shard, often batching lookups."]]}});

MORE({id:"hld.typeahead",
deep:`<p><b>Two paths:</b> an <b>offline/near-line pipeline</b> aggregates query logs (counts per query over a window, with time decay and filtering for spam and offensive terms) and builds a data structure mapping each prefix to its top-k completions; a <b>serving path</b> answers prefix → top-k in a few milliseconds. Store top-k at each trie node (or a prefix → list key-value map in Redis), shard by prefix range, cache popular prefixes at the edge and in the browser, and debounce keystrokes on the client. Personalisation and trending queries blend in at serving time.</p>`,
ex:[{t:"A trie that stores the top-k completions at each node",code:R`import heapq

class Node:
    __slots__ = ("kids", "top")
    def __init__(self): self.kids, self.top = {}, []

def build(counts, k=3):
    root = Node()
    for q, c in counts.items():
        n = root
        for ch in q:
            n = n.kids.setdefault(ch, Node())
            n.top = heapq.nlargest(k, n.top + [(c, q)])   # keep only the best k per prefix
    return root

def suggest(root, prefix):
    n = root
    for ch in prefix:
        if ch not in n.kids: return []
        n = n.kids[ch]
    return [q for c, q in n.top]

counts = {"system design": 900, "system design interview": 700, "sys admin": 300,
          "syntax error": 450, "synonym": 200, "systemd": 350}
root = build(counts)
for p in ["s", "sy", "sys", "syst", "syn", "x"]: print(repr(p), suggest(root, p))`,run:true}],
q:[{q:"How do you make trending queries (breaking news) appear within minutes?",a:`<p>Run a streaming job over recent query logs that detects sudden frequency spikes (compared with the baseline), and merge a small "trending" list into suggestions at serving time, while the main index rebuilds less often (hourly or daily).</p>`,
 f:[["Why not rebuild the whole trie every minute?","It's expensive; a small fast-moving overlay is cheaper and gives freshness where it matters."]]}],
fx:{0:[["What latency target do you aim for?","Under ~100 ms end to end, since it updates on each keystroke; the server part should take a few milliseconds."]]}});

MORE({id:"hld.dropbox",
deep:`<p><b>Key ideas:</b> split files into chunks (fixed 4 MB, or content-defined chunking so an insert doesn't shift every later chunk), identify chunks by hash, upload only chunks the server doesn't have (deduplication across versions and users), and store file metadata (path, version, list of chunk hashes) in a database. A <b>sync service</b> notifies other devices (long polling or WebSockets) that a namespace changed; they fetch the new metadata and missing chunks. <b>Conflicts</b> (two devices edited offline) produce a "conflicted copy" rather than silent overwrite.</p>`,
ex:[{t:"Chunk-level dedup: editing one byte re-uploads one chunk",code:R`import hashlib, random
random.seed(0)
CHUNK = 4096
store = {}                                    # server-side chunk store: hash -> bytes

def chunks(data): return [data[i:i + CHUNK] for i in range(0, len(data), CHUNK)]
def upload(data):
    manifest, sent = [], 0
    for c in chunks(data):
        h = hashlib.sha256(c).hexdigest()
        if h not in store: store[h] = c; sent += len(c)        # only unknown chunks travel
        manifest.append(h)
    return manifest, sent

v1 = bytes(random.getrandbits(8) for _ in range(1_000_000))
m1, s1 = upload(v1)
v2 = bytearray(v1); v2[500_000] ^= 1          # flip one byte in the middle
m2, s2 = upload(bytes(v2))
print(f"first upload {s1:,} bytes in {len(m1)} chunks; after a 1-byte edit: {s2:,} bytes")
print("chunks shared between versions:", sum(a == b for a, b in zip(m1, m2)))`,run:true}],
q:[{q:"Why use content-defined chunking instead of fixed-size chunks?",a:`<p>With fixed chunks, inserting a byte near the start shifts every later boundary, so every chunk hash changes and the whole file re-uploads. Content-defined chunking (a rolling hash picks boundaries where the hash meets a condition) places boundaries based on content, so an insertion only changes the chunks around it.</p>`,
 f:[["Which algorithm is used for the rolling hash?","Rabin fingerprints, or faster gear-based hashes (FastCDC)."]]},
 {q:"How do you design sharing a folder with permissions?",a:`<p>Model namespaces (a user's root, shared folders) with an access control list per namespace (owner, editors, viewers). Every metadata and chunk request checks access to the namespace. Shared folders are mounted into each member's tree; sync notifications fan out to all members' devices.</p>`,
 f:[["How do you revoke access quickly?","Check permissions on every request (cached briefly) and invalidate caches on ACL changes; existing download links should be short-lived."]]}],
fx:{0:[["What happens if two devices edit the same file offline?","On sync, the server sees both based on the same parent version; it keeps one as the file and saves the other as a conflicted copy for the user to resolve."]]}});

CON({id:"hld.docs",d:"hld",lv:4,after:"hld.dropbox",n:"Case study: collaborative editing (Google Docs)",
eli5:`Two people typing in the same sentence at the same moment is like two cooks adding ingredients to one pot. The system must make sure that, whatever order their changes arrive in, everyone ends up with exactly the same soup, and nobody's ingredient vanishes.`,
body:`<p><b>Requirements:</b> many users editing one document concurrently, seeing each other's changes within ~100 ms, all copies converging to the same text, offline edits that merge later, cursors and presence, comments, version history, and permissions.</p>
<p><b>The core problem:</b> concurrent operations. If Ana inserts "X" at position 5 while Ben deletes position 2, applying them in different orders gives different documents unless positions are adjusted.</p>
<ul><li><b>Operational transformation (OT):</b> a central server orders operations; each incoming operation is <i>transformed</i> against operations the sender hadn't seen (Ben's delete shifts Ana's insert to position 4). Google Docs uses OT with a server per document. Simple to reason about with a central authority, but transformation functions are subtle.</li>
<li><b>CRDTs (conflict-free replicated data types):</b> give every character a unique, ordered identifier (e.g. RGA, Yjs, Automerge), so inserts and deletes commute: replicas apply operations in any order and converge without a central server. Great for offline and peer-to-peer; costs memory for metadata and tombstones.</li></ul>
<p><b>Architecture:</b> clients hold a local copy and send operations over WebSockets to the document's session server (route all editors of one doc to the same server via consistent hashing on doc_id); the server sequences, transforms, persists operations to a log, broadcasts them, and periodically snapshots the document. History = the operation log plus snapshots. Presence and cursors are ephemeral, sent over the same channel without persistence.</p>`,
keys:["Concurrent edits must converge: OT (central ordering + transforms) or CRDTs (commutative ops).","One session server per document sequences operations.","Persist an operation log plus periodic snapshots.","Cursors/presence are ephemeral; content is durable."],
q:[{q:"Walk through how OT resolves Ana inserting 'X' at position 5 while Ben deletes the character at position 2, both from version 10.",a:`<p>The server receives Ben's delete first and applies it as version 11. Ana's insert arrives based on version 10; the server transforms it against Ben's delete: since the delete was before position 5, the insert moves to position 4. It applies it as version 12 and broadcasts. Ben's client receives Ana's (transformed) insert at 4; Ana's client receives Ben's delete and transforms her own pending state similarly. Both converge.</p>`,
 f:[["What happens when two users insert at the same position?","A deterministic tie-break (e.g. by user/site ID) decides which goes first, so every replica orders them the same way."],["Why does OT usually need a central server?","Transformations are much simpler to make correct when there's one total order of operations; peer-to-peer OT is notoriously hard."]]},
 {q:"How would you scale to millions of documents, with some having 100 simultaneous editors?",a:`<p>Documents are independent, so shard by document: each active document lives on one session server (assigned via consistent hashing or a directory), which keeps its state in memory and persists ops to a log store. Inactive documents are unloaded. For a document with 100 editors, the server batches broadcasts (coalescing ops every ~50 ms) and limits cursor-update frequency.</p>`,
 f:[["What if the session server for a document crashes?","Another server loads the latest snapshot plus subsequent ops from the durable log, and clients reconnect and resend unacknowledged operations (deduplicated by op ID)."]]},
 {q:"When would you pick CRDTs over OT?",a:`<p>When offline editing and peer-to-peer or multi-region syncing without a central sequencer matter (local-first apps, mobile notes, Figma-like multiplayer structures). OT fits a centralised, always-online service with a simple text model; CRDT libraries (Yjs, Automerge) have made CRDTs practical for rich documents too.</p>`,
 f:[["What's the main cost of CRDTs?","Metadata: unique IDs per character and tombstones for deletions, requiring garbage collection or compaction."]]}],
ex:[{t:"Transforming concurrent operations so both replicas converge",code:R`def apply(doc, op):
    kind, pos, text = op
    return doc[:pos] + text + doc[pos:] if kind == "ins" else doc[:pos] + doc[pos + 1:]

def transform(op, against):
    """Adjust op so it can be applied after 'against' (both made on the same version)."""
    kind, pos, text = op
    akind, apos, atext = against
    if akind == "ins" and (apos < pos or (apos == pos and atext < text)):   # tie-break deterministically
        return (kind, pos + len(atext), text)
    if akind == "del" and apos < pos:
        return (kind, pos - 1, text)
    if akind == "del" and kind == "del" and apos == pos:
        return ("noop", 0, "")                       # both deleted the same character
    return op

def apply_any(doc, op): return doc if op[0] == "noop" else apply(doc, op)

doc = "hello world"
ana = ("ins", 5, ",")        # "hello, world"
ben = ("del", 0, "")         # "ello world"
site_a = apply_any(apply_any(doc, ana), transform(ben, ana))
site_b = apply_any(apply_any(doc, ben), transform(ana, ben))
print(site_a, "|", site_b, "| converged:", site_a == site_b)
x, y = ("ins", 0, "A"), ("ins", 0, "B")      # same position: tie-break by text
print(apply_any(apply_any("_", x), transform(y, x)), apply_any(apply_any("_", y), transform(x, y)))`,run:true}],
rel:{c:["hld.realtime","dist.consistency","hld.dropbox"]}});

MORE({id:"hld.ticketmaster",
deep:`<p><b>The hard part is the on-sale spike:</b> millions of users for limited seats within minutes. Techniques: a <b>virtual waiting room</b> (users get a queue position and are admitted at a rate the booking system can handle), seat holds with TTL (Redis or DB rows with expiry), strongly consistent seat state for the final booking (DB transaction with conditional updates), heavy caching of read-only event and venue data, and bot protection (CAPTCHAs, per-account limits, verified fans).</p>`,
ex:[{t:"A waiting room that admits users at a fixed rate",code:R`import random
random.seed(9)
arrivals = sorted(random.uniform(0, 5) for _ in range(20_000))      # 20k users in 5 s
ADMIT_PER_SEC, CAPACITY_SEATS = 500, 2_000
admitted, seats_left, outcomes = 0, CAPACITY_SEATS, {"booked": 0, "sold_out": 0}
for pos, t in enumerate(arrivals):
    admit_time = max(t, pos / ADMIT_PER_SEC)            # queue position decides when you get in
    if seats_left > 0:
        seats_left -= min(seats_left, random.choice([1, 2, 4]))
        outcomes["booked"] += 1
    else:
        outcomes["sold_out"] += 1
    if pos in (0, 999, 3_999, 19_999):
        print(f"user #{pos + 1:>6} arrives {t:.2f}s, admitted after {admit_time - t:5.1f}s wait")
print(outcomes, "| peak load on booking service:", ADMIT_PER_SEC, "users/s instead of ~4,000/s")`,run:true}],
q:[{q:"Why not let everyone hit the booking service and rely on database locks?",a:`<p>The database and services would be overwhelmed: lock contention on the same rows, timeouts, retries that amplify load, and a poor experience for everyone. A waiting room turns an uncontrolled spike into a steady, admitted flow and gives users honest feedback (their position) instead of errors.</p>`,
 f:[["Is the waiting room order fair?","Usually randomised among those who arrived before the sale starts (so refreshing early doesn't help), then first-come after."]]}],
fx:{0:[["How do you show remaining seats in real time to many users?","Publish seat-map changes per section through a pub/sub layer to connected clients, or poll a cached availability summary every few seconds."]]}});

MORE({id:"hld.payment",
deep:`<p><b>Key ideas:</b> idempotency keys on every payment request; a payment state machine (created → authorised → captured → refunded/failed) persisted before and after each external call; a <b>double-entry ledger</b> (every movement is a debit and a matching credit; balances are sums; entries are immutable, corrections are new entries); asynchronous webhooks from payment providers verified and deduplicated; daily <b>reconciliation</b> against provider settlement files; and timeouts treated as "unknown" (query the provider before retrying).</p>`,
ex:[{t:"A double-entry ledger with idempotent payment requests",code:R`ledger, seen = [], {}
def post(txn_id, entries):
    assert sum(amount for _, amount in entries) == 0, "debits must equal credits"
    for account, amount in entries: ledger.append((txn_id, account, amount))

def pay(idempotency_key, customer, merchant, cents, fee_pct=3):
    if idempotency_key in seen: return seen[idempotency_key] + " (replayed)"
    fee = cents * fee_pct // 100
    post(idempotency_key, [(f"customer:{customer}", -cents), (f"merchant:{merchant}", cents - fee), ("platform:fees", fee)])
    seen[idempotency_key] = f"paid {cents}"; return seen[idempotency_key]

def balance(account): return sum(a for _, acc, a in ledger if acc == account)

print(pay("k1", "ana", "shop", 10_000))
print(pay("k1", "ana", "shop", 10_000))          # client retry after a timeout: no double charge
print(pay("k2", "ben", "shop", 2_500))
for acct in ("customer:ana", "merchant:shop", "platform:fees"): print(acct, balance(acct))
print("ledger sums to zero:", sum(a for *_, a in ledger) == 0)`,run:true}],
q:[{q:"The call to the card processor times out. Did the payment happen? What do you do?",a:`<p>It's unknown. Mark the payment as pending/unknown, then query the processor's status API with your idempotency key (or wait for its webhook) before retrying. If you retry, reuse the same idempotency key so the processor doesn't charge twice. Reconciliation catches any remaining mismatch.</p>`,
 f:[["Why is 'retry with a new request' dangerous?","If the first attempt actually succeeded, the customer is charged twice."]]},
 {q:"Why use a double-entry ledger rather than updating a balance column?",a:`<p>Every change is an immutable, balanced record of where money moved from and to, so you can audit, reconstruct balances at any time, and detect errors (the ledger must always sum to zero). Updating a balance column loses history and makes bugs invisible.</p>`,
 f:[["How do you read balances fast?","Maintain balance snapshots or materialised running totals updated in the same transaction as the entries, verified against the ledger periodically."]]}],
fx:{0:[["Where does the idempotency key come from?","The client generates it per logical payment attempt (e.g. a UUID per checkout), and reuses it on retries."]]}});

MORE({id:"hld.leaderboard",
deep:`<p><b>Exact top-K for a game:</b> Redis sorted sets (ZADD, ZINCRBY, ZREVRANGE, ZREVRANK) give O(log n) updates and rank queries per leaderboard; shard by leaderboard (per game/region/season). <b>Top-K over a huge stream</b> (most viewed videos in the last hour): stream processing with windowed counts per item, a local top-K per partition (heaps) merged globally, or approximate counting with Count-Min sketch plus a heap for heavy hitters. Precompute and cache results; refresh every few seconds.</p>`,
ex:[{t:"Sliding-window top-K: per-minute counts merged across a window",code:R`import heapq, random
from collections import Counter, deque
random.seed(4)
window = deque(maxlen=60)                  # last 60 one-minute buckets
def minute_of_views(trending):
    c = Counter(random.choices(range(1000), k=5_000))
    c.update({trending: 400})
    return c

for m in range(90):
    window.append(minute_of_views(trending=7 if m < 45 else 42))   # what's popular changes at minute 45
    if m in (44, 89):
        total = Counter()
        for bucket in window: total.update(bucket)
        print(f"minute {m}: top 3 =", heapq.nlargest(3, total.items(), key=lambda kv: kv[1]))`,run:true}],
q:[{q:"How would you show a player their rank among 100 million players?",a:`<p>A sorted set gives exact rank in O(log n) if it fits in memory (100M members ≈ ~10 GB in Redis: feasible on a large node, or shard by score range). For approximate ranks, bucket scores into a histogram: rank ≈ number of players in higher buckets plus position within the bucket.</p>`,
 f:[["How do you shard a sorted set by score range?","Each shard holds a score band; a player's rank is their rank within the shard plus the sizes of all higher bands."]]}],
fx:{0:[["Exact or approximate?","Usually approximate is fine for 'trending'; use exact counts only where money or fairness depends on it."]]}});

MORE({id:"hld.ratelimiter",
deep:`<p><b>Distributed design:</b> rules (per API key, per IP, per endpoint, per plan) in a config service cached on gateways; counters in Redis using an atomic Lua script implementing a sliding-window counter or token bucket, keyed by (rule, client, window); gateways evaluate before forwarding; responses include rate-limit headers. Multi-region: per-region limits or asynchronous counter sync, accepting slight overshoot. Fail open on limiter errors for most traffic.</p>`,
ex:[{t:"The Redis Lua script behind a token bucket (what the gateway runs atomically)",lang:"lua",code:R`-- KEYS[1] = bucket key, ARGV = capacity, refill_per_sec, now_ms, cost
local cap, rate, now, cost = tonumber(ARGV[1]), tonumber(ARGV[2]), tonumber(ARGV[3]), tonumber(ARGV[4])
local b = redis.call("HMGET", KEYS[1], "tokens", "ts")
local tokens = tonumber(b[1]) or cap
local ts = tonumber(b[2]) or now
tokens = math.min(cap, tokens + (now - ts) / 1000 * rate)   -- lazy refill
local allowed = tokens >= cost
if allowed then tokens = tokens - cost end
redis.call("HSET", KEYS[1], "tokens", tokens, "ts", now)
redis.call("PEXPIRE", KEYS[1], math.ceil(cap / rate * 1000) * 2)   -- idle buckets disappear
return { allowed and 1 or 0, tokens }`,after:`<p>Running the whole read-refill-decide-write sequence as one script makes it atomic, so concurrent requests from many gateways can't both take the last token.</p>`}],
q:[{q:"How do you protect the rate limiter's Redis from becoming the bottleneck?",a:`<p>Shard keys across a Redis cluster, keep the script O(1), pipeline or batch where possible, add a small local pre-limiter on each gateway that rejects obviously abusive clients without a round trip, and cache "blocked until" decisions locally for heavily limited clients.</p>`,
 f:[["What about clients spread across many IPs (a botnet)?","Limit by account/API key and behaviour, use WAF/bot detection at the edge, and apply global limits to the targeted endpoint."]]}],
fx:{0:[["Where should the limiter sit?","At the API gateway/edge for broad limits, so excess traffic is rejected before reaching services; business-level limits stay in services."]]}});

MORE({id:"hld.llmapp",
deep:`<p><b>Components:</b> clients streaming over SSE; an API layer with auth, quotas and token-based rate limits; a conversation service storing messages; a context builder (system prompt, recent turns, summaries of older turns, retrieved documents via RAG, tool results); a model gateway routing requests to model providers or self-hosted inference (batching, KV caching, prompt caching), with fallbacks; tool execution in sandboxes; safety filters on input and output; and evaluation/observability (latency to first token, tokens per second, cost per request, quality evals). <b>Cost and latency levers:</b> smaller models for easy requests, prompt caching for long shared prefixes, streaming, and limiting context size.</p>`,
ex:[{t:"Fitting a conversation into a context window with a token budget",code:R`def tokens(text): return max(1, len(text) // 4)        # rough rule: ~4 characters per token

def build_context(system, history, retrieved, question, budget=200):
    used = tokens(system) + tokens(question)
    docs = []
    for d in retrieved:                                 # most relevant first
        if used + tokens(d) > budget * 0.5: break
        docs.append(d); used += tokens(d)
    turns = []
    for msg in reversed(history):                       # newest turns first
        if used + tokens(msg) > budget: break
        turns.insert(0, msg); used += tokens(msg)
    dropped = len(history) - len(turns)
    summary = [f"[summary of {dropped} earlier messages]"] if dropped else []
    return [system] + summary + turns + docs + [question], used

history = [f"turn {i}: " + "words " * 20 for i in range(12)]
retrieved = ["doc A: refund policy is 30 days " * 3, "doc B: shipping takes 5 days " * 3, "doc C: unrelated " * 10]
ctx, used = build_context("You are a support assistant.", history, retrieved, "Can I return my order?")
print(f"{used} tokens used;", [c[:28] for c in ctx])`,run:true}],
q:[{q:"How do you reduce cost for a chat product with millions of users?",a:`<p>Route easy requests to smaller, cheaper models (a classifier or the small model decides when to escalate); use prompt caching for long, repeated system prompts and documents; trim and summarise long histories; cache answers to frequent identical questions; batch inference on self-hosted models; and set per-user token quotas.</p>`,
 f:[["How do you check that a cheaper model didn't hurt quality?","Run offline evals on representative conversations and online A/B tests measuring user satisfaction and task success."]]},
 {q:"How do you handle a model provider outage?",a:`<p>A model gateway with health checks and circuit breakers fails over to another provider or model with a compatible prompt format, degrades features (disable tools or long context), queues non-interactive work, and shows honest status to users. Keep prompts portable and test them against fallback models.</p>`,
 f:[["What metric best reflects perceived speed?","Time to first token, plus a steady tokens-per-second stream."]]}],
fx:{0:[["Where does conversation memory live?","Messages in a database keyed by conversation; long-term user memory as separate summarised facts or embeddings retrieved when relevant."]]}});

MORE({id:"dist.intro",
deep:`<p><b>The eight fallacies of distributed computing</b> (assumptions that break systems): the network is reliable; latency is zero; bandwidth is infinite; the network is secure; topology doesn't change; there is one administrator; transport cost is zero; the network is homogeneous. <b>Partial failure</b> is the defining property: some parts work while others fail, and a timeout can't tell a dead node from a slow one or a lost reply. Hence: timeouts everywhere, idempotent retries, and protocols that tolerate uncertainty.</p>`,
ex:[{t:"A timeout can't tell 'failed' from 'slow': why retries need idempotency",code:R`import random
random.seed(9)
balance = 100
def remote_debit(amount, request_id, applied=set()):
    global balance
    outcome = random.choice(["ok", "lost_request", "lost_reply"])
    if outcome == "lost_request": raise TimeoutError("no reply")          # never reached the server
    if request_id not in applied: balance -= amount; applied.add(request_id)   # server-side dedup
    if outcome == "lost_reply": raise TimeoutError("no reply")            # applied, but reply lost
    return "ok"

for attempt in range(1, 6):
    try: print(f"attempt {attempt}:", remote_debit(30, request_id="req-42")); break
    except TimeoutError as e: print(f"attempt {attempt}: timeout ({e})")
print("balance:", balance, "(debited once thanks to the request id)")`,run:true}],
q:[{q:"What is the difference between a crash failure and a Byzantine failure?",a:`<p>A crash (fail-stop) node simply stops responding. A Byzantine node may behave arbitrarily: send wrong or conflicting data, due to bugs, corruption or malice. Most datacentre systems assume crash failures; blockchains and some aerospace systems tolerate Byzantine ones, needing 3f+1 nodes to tolerate f faulty nodes instead of 2f+1.</p>`,
 f:[["Why 3f+1?","With f faulty nodes possibly lying, honest nodes must still form a majority among any quorum of responses; the arithmetic requires n > 3f."]]},
 {q:"How do you choose a timeout value?",a:`<p>Base it on measured latency distribution (e.g. a bit above p99 of the dependency), the caller's own deadline (propagate a deadline budget through the call chain), and whether the operation is retryable. Too short causes false failures and retry storms; too long ties up resources.</p>`,
 f:[["What's deadline propagation?","Passing the remaining time budget with each request so downstream services stop work the caller has already abandoned."]]}]});

MORE({id:"dist.consistency",
deep:`<p><b>From strongest to weakest:</b> <b>linearizability</b> (every operation appears to take effect at a single instant between its start and end; reads see the latest write), <b>sequential consistency</b> (all nodes see one order consistent with each client's program order), <b>causal consistency</b> (causally related operations are seen in order by everyone; concurrent ones may differ), <b>session guarantees</b> (read-your-writes, monotonic reads, monotonic writes, writes-follow-reads), and <b>eventual consistency</b> (replicas converge if writes stop). Serializability is a different axis: it's about transactions (isolation), not single objects.</p>`,
ex:[{t:"Which guarantee does each feature need?",h:`<table><tr><th>Feature</th><th>Guarantee</th><th>Why</th></tr>
<tr><td>Username uniqueness, leader election, locks</td><td>Linearizable</td><td>Two clients must never both "win".</td></tr>
<tr><td>Comment replies</td><td>Causal</td><td>A reply must never appear before the comment it answers.</td></tr>
<tr><td>Editing your own profile</td><td>Read-your-writes</td><td>You must see your change; others can lag.</td></tr>
<tr><td>Like counts, view counts</td><td>Eventual</td><td>Small, temporary differences are harmless.</td></tr></table>`}],
q:[{q:"Linearizability vs serializability: what's the difference?",a:`<p>Linearizability is a recency guarantee for single objects: once a write completes, every later read sees it. Serializability is an isolation guarantee for multi-object transactions: the result equals some serial order of transactions, which might not match real-time order. "Strict serializability" (Spanner) provides both.</p>`,
 f:[["Is a serializable database always linearizable?","No: serializability allows a serial order that doesn't respect real time, so a transaction could read slightly stale data and still be serializable."]]}],
fx:{0:[["Give a use for each.","Strong: account balances and inventory counts at checkout. Eventual: social media like counts and DNS records."]]}});

MORE({id:"dist.quorum",
deep:`<p>With N replicas, a write waits for W acknowledgements and a read queries R replicas. If W + R &gt; N, every read set overlaps every write set, so a read sees at least one replica with the latest write (it picks the newest version). Common: N=3, W=2, R=2. Tuning: W=1/R=N favours write speed; W=N/R=1 favours read speed but writes fail if any replica is down. Quorums don't give linearizability by themselves (concurrent writes, sloppy quorums, read repair timing), but they're the basis of leaderless stores.</p>`,
ex:[{t:"Quorum overlap: reads see the latest write when W + R > N",code:R`import random, itertools
random.seed(1)
N = 5
def trial(W, R):
    replicas = [("v1", 1)] * N
    for i in random.sample(range(N), W): replicas[i] = ("v2", 2)     # the write reached W replicas
    read = [replicas[i] for i in random.sample(range(N), R)]
    return max(read, key=lambda x: x[1])[0] == "v2"                  # pick the highest version
for W, R in [(1, 1), (2, 2), (3, 2), (3, 3), (5, 1), (1, 5)]:
    ok = sum(trial(W, R) for _ in range(2000)) / 2000
    print(f"W={W} R={R} W+R>N={W + R > N!s:5}  reads see latest: {ok:.1%}")`,run:true}],
q:[{q:"What is a sloppy quorum?",a:`<p>When some of a key's home replicas are unreachable, writes are accepted by other nodes temporarily (with hints) to stay available; they're handed back later (hinted handoff). It improves availability but breaks the overlap guarantee: a read quorum of home replicas may miss writes held elsewhere.</p>`,
 f:[["Which systems use it?","Dynamo-style stores (Riak, Cassandra's hinted handoff, the original Dynamo)."]]}],
fx:{0:[["Why not W=5, R=1?","Any single replica failure would block all writes, hurting availability."]]}});

MORE({id:"dist.consensus",
deep:`<p><b>Raft in brief:</b> nodes are followers, candidates or leaders. Time is divided into terms. A follower that hears no heartbeat within a randomised election timeout becomes a candidate, increments the term and requests votes; a majority makes it leader. The leader appends client commands to its log and replicates them; an entry is <b>committed</b> once stored on a majority, then applied to each node's state machine. Safety: a node votes only for candidates whose log is at least as up to date as its own, so a new leader always has all committed entries. Used by etcd, Consul, CockroachDB, TiKV and Kafka's KRaft.</p>`,
ex:[{t:"Majority commit: why 5 nodes tolerate 2 failures",code:R`def commit_index(match_index, leader_last):
    """Highest log index stored on a majority (the leader counts itself).
    Raft also asks that this entry is from the leader's own term."""
    idx = sorted(match_index + [leader_last], reverse=True)
    return idx[len(idx) // 2]

# leader has entries 1..10; followers have replicated up to these indexes
followers = [10, 8, 7, 3]
print("committed up to:", commit_index(followers, 10))        # 8: stored on 3 of 5 nodes
followers = [10, 3, 2, 1]                                     # two slow/crashed followers
print("committed up to:", commit_index(followers, 10))        # 3
for n in (3, 4, 5, 6, 7):
    print(f"{n} nodes: majority {n // 2 + 1}, tolerates {(n - 1) // 2} failures")`,run:true}],
q:[{q:"Why do Raft clusters usually have an odd number of nodes?",a:`<p>Fault tolerance depends on the majority size: 4 nodes need 3 for a majority and tolerate 1 failure, the same as 3 nodes, while adding more replication cost and another machine that can fail. Odd sizes (3, 5, 7) give the best tolerance per node.</p>`,
 f:[["Why not 9 or 11 nodes?","Every write waits for a majority, so more nodes mean slower commits and more traffic; 5 is common for production."]]},
 {q:"What do you use consensus for in practice?",a:`<p>Not usually for all data, but for coordination: leader election, distributed locks with fencing, configuration and service discovery (etcd, ZooKeeper), and replicating each shard's log in distributed databases (one Raft group per range).</p>`,
 f:[["Why not run one Raft group for a whole large database?","One leader would bottleneck every write; databases run thousands of small groups, one per shard."]]}],
fx:{0:[["Why are election timeouts randomised?","So nodes rarely time out simultaneously and split the vote; one usually starts an election first and wins."]]}});

MORE({id:"dist.clocks",
deep:`<p><b>Physical clocks drift</b> and NTP corrections can jump them, so timestamps from different machines can't safely order events closer than the skew (milliseconds or more). <b>Logical clocks:</b> Lamport timestamps (a counter: increment on each event, take max+1 on receive) give a total order consistent with causality; <b>vector clocks</b> (one counter per node) can tell whether two events are causally ordered or concurrent. <b>Hybrid logical clocks</b> combine physical time with a logical counter. <b>Spanner's TrueTime</b> exposes an uncertainty interval and waits it out on commit to give real-time ordering.</p>`,
ex:[{t:"Vector clocks detect concurrent updates",code:R`def merge(a, b): return {k: max(a.get(k, 0), b.get(k, 0)) for k in a.keys() | b.keys()}
def compare(a, b):
    le = all(a.get(k, 0) <= b.get(k, 0) for k in a.keys() | b.keys())
    ge = all(a.get(k, 0) >= b.get(k, 0) for k in a.keys() | b.keys())
    return "equal" if le and ge else "before" if le else "after" if ge else "CONCURRENT"

v0 = {"A": 1}                          # node A writes the cart
v_b = merge(v0, {"B": 1})              # B read v0, then wrote: {A:1, B:1}
v_c = merge(v0, {"C": 1})              # C also read v0, then wrote: {A:1, C:1}
print("v0 vs v_b:", compare(v0, v_b))
print("v_b vs v_c:", compare(v_b, v_c), "-> keep both versions and let the app merge them")
print("merged clock:", merge(v_b, v_c))

def lamport(events):
    clock, out = 0, []
    for kind, ts in events:
        clock = max(clock, ts) + 1 if kind == "recv" else clock + 1
        out.append(clock)
    return out
print("Lamport:", lamport([("local", 0), ("recv", 7), ("local", 0), ("send", 0)]))`,run:true}],
q:[{q:"How does Spanner provide globally consistent timestamps?",a:`<p>TrueTime, backed by GPS and atomic clocks in each datacentre, returns an interval [earliest, latest] guaranteed to contain true time (a few milliseconds wide). A transaction's commit timestamp is chosen and the system waits until that timestamp is definitely in the past everywhere ("commit wait"), so timestamp order matches real-time order.</p>`,
 f:[["What's the cost?","Every read-write transaction waits out the uncertainty (milliseconds), so tight clock bounds directly reduce latency."]]}],
fx:{0:[["What's safer than last-write-wins?","Version vectors to detect conflicts and merge them (or keep siblings), or CRDTs, or route writes for a key through one leader."]]}});

MORE({id:"dist.2pc",
deep:`<p><b>Two-phase commit:</b> the coordinator asks all participants to prepare (they durably lock resources and vote yes/no), then tells everyone to commit if all voted yes, else abort. It's atomic but blocking: if the coordinator fails after prepare, participants hold locks until it recovers. <b>Sagas</b> split a business transaction into local transactions with compensating actions (refund payment, release inventory) run on failure; coordinated by an orchestrator or by choreography (services reacting to events). Sagas give eventual consistency and must handle the gap where partial results are visible (semantic locks, pending states).</p>`,
ex:[{t:"An orchestrated saga with compensations",code:R`log = []
def reserve_inventory(o): log.append("inventory reserved")
def release_inventory(o): log.append("  compensate: inventory released")
def charge(o):
    if o["card"] == "declined": raise RuntimeError("card declined")
    log.append("payment charged")
def refund(o): log.append("  compensate: payment refunded")
def ship(o):
    if o["address"] is None: raise RuntimeError("no address")
    log.append("shipment created")
def cancel_ship(o): log.append("  compensate: shipment cancelled")

STEPS = [(reserve_inventory, release_inventory), (charge, refund), (ship, cancel_ship)]
def run_saga(order):
    done = []
    for action, compensate in STEPS:
        try:
            action(order); done.append(compensate)
        except Exception as e:
            log.append(f"failed: {e}")
            for c in reversed(done): c(order)          # undo completed steps in reverse
            return "CANCELLED"
    return "COMPLETED"

for order in ({"card": "ok", "address": "1 Main St"}, {"card": "ok", "address": None}, {"card": "declined", "address": "x"}):
    log.clear(); print(run_saga(order), log)`,run:true}],
q:[{q:"Orchestration or choreography for a saga?",a:`<p>Orchestration: a central coordinator calls each step and handles compensation; the flow is explicit, easy to monitor and change, but the orchestrator is a component to run (Temporal, Step Functions). Choreography: services react to each other's events; loosely coupled but the overall flow is implicit and harder to follow as steps grow. Use choreography for simple flows, orchestration for complex ones.</p>`,
 f:[["What must compensating actions be?","Idempotent and retryable, because they may run more than once, and they must semantically undo (a refund), not literally delete history."]]}],
fx:{0:[["Why not use 2PC across the three services?","It couples their availability (one slow service blocks all), holds locks across network calls, and many systems (message brokers, external APIs) don't support it."]]}});

MORE({id:"dist.mapreduce",
deep:`<p><b>MapReduce:</b> map tasks read input splits and emit (key, value) pairs; the framework <b>shuffles</b> (partitions by key, sorts and transfers) so each reducer gets all values for its keys; reducers aggregate. Fault tolerance by re-running failed tasks (inputs are immutable, tasks deterministic). <b>Combiners</b> pre-aggregate on the map side to cut shuffle traffic. Today Spark (in-memory, DAG of stages) and SQL engines on data lakes (Trino, BigQuery) replaced hand-written MapReduce, but the model (partition, shuffle, aggregate) still explains their performance, including skew (one hot key overloading a reducer).</p>`,
ex:[{t:"Word count as map, shuffle, reduce (with a combiner)",code:R`from collections import defaultdict, Counter
from zlib import crc32                  # the same on every machine; hash() of text isn't
splits = ["the cat sat on the mat", "the dog sat", "a cat and a dog and the cat"]

def mapper(text):                       # with a combiner: pre-count within the split
    return list(Counter(text.split()).items())

R = 2
mapped = [mapper(s) for s in splits]
shuffle = [defaultdict(list) for _ in range(R)]
for out in mapped:
    for word, c in out: shuffle[crc32(word.encode()) % R][word].append(c)   # partition by key
sent = sum(len(o) for o in mapped)
results = {w: sum(cs) for part in shuffle for w, cs in part.items()}  # reduce
print(dict(sorted(results.items(), key=lambda kv: -kv[1])))
print("pairs shuffled with combiner:", sent, "| without:", sum(len(s.split()) for s in splits))`,run:true}],
q:[{q:"How do you handle a skewed key (one key has 40% of the data) in a join or aggregation?",a:`<p>Salt the hot key: append a random suffix (key#0..key#9) on the big side so its records spread over 10 reducers, replicate the matching rows of the small side to all 10 salts, aggregate partially, then combine. Or broadcast the small table to every worker (map-side join) to avoid shuffling the big one.</p>`,
 f:[["When is a broadcast join possible?","When one side is small enough to fit in each executor's memory (Spark broadcasts tables under a size threshold automatically)."]]}],
fx:{0:[["Would you write MapReduce today?","Usually not by hand: a Spark job or SQL query over Parquet in a data lake expresses the same thing with far less code."]]}});

MORE({id:"dist.blockchain",
deep:`<p>A blockchain is an append-only, replicated log where blocks are linked by hashes (tampering changes every later hash) and participants who don't trust each other agree on the next block via a consensus mechanism: proof of work (expensive computation), proof of stake (economic stake at risk) or BFT protocols in permissioned chains. It trades throughput, latency and energy for not needing a trusted operator.</p>`,
ex:[{t:"Hash-linked blocks make tampering evident",code:R`import hashlib, json
def h(block): return hashlib.sha256(json.dumps(block, sort_keys=True).encode()).hexdigest()

chain = [{"i": 0, "tx": "genesis", "prev": "0" * 64}]
for i, tx in enumerate(["ana->ben 5", "ben->cy 2", "cy->ana 1"], 1):
    chain.append({"i": i, "tx": tx, "prev": h(chain[-1])})

def valid(chain):
    return all(chain[i]["prev"] == h(chain[i - 1]) for i in range(1, len(chain)))
print("valid:", valid(chain))
chain[1]["tx"] = "ana->ben 500"              # rewrite history
print("after tampering:", valid(chain), "- block 2's 'prev' no longer matches")`,run:true}],
q:[{q:"Why is a blockchain much slower than a normal replicated database?",a:`<p>Every node validates every transaction, blocks are produced at intervals so many untrusting nodes can agree, and finality requires waiting for confirmations or BFT voting rounds. A database with a trusted operator replicates with a leader and a majority of a few nodes in milliseconds.</p>`,
 f:[["What are layer-2 solutions?","Systems (rollups, payment channels) that process many transactions off the main chain and post compressed proofs or summaries to it, increasing throughput."]]}],
fx:{0:[["What question decides it?","Do multiple parties who don't trust any single operator need to share a ledger? If one organisation can run it, use a database (with an audit log)."]]}});

CON({id:"dist.gossip",d:"dist",lv:3,after:"dist.quorum",n:"Gossip protocols and failure detection",
eli5:`News spreads through a school when each student tells a couple of random friends each break. Within a few breaks everyone knows, even though nobody announced it to the whole school. Gossip protocols spread information between servers the same way.`,
body:`<p><b>Gossip (epidemic) protocols:</b> every interval, each node picks a few random peers and exchanges state (membership lists with heartbeat counters, or data versions). Information reaches all N nodes in about O(log N) rounds, with no central coordinator, tolerating node failures and message loss. Used by Cassandra and DynamoDB-style stores (membership, schema), Consul/Serf (memberlist), and blockchain networks.</p>
<p><b>Failure detection:</b> a node is suspected when its heartbeat counter stops increasing for a while. Simple fixed timeouts cause false positives during network hiccups, so systems use:</p>
<ul><li><b>Phi accrual detectors</b> (Cassandra): output a suspicion level based on the observed distribution of heartbeat intervals, adapting to normal jitter.</li>
<li><b>SWIM</b> (Consul, memberlist): ping a random member; if no answer, ask k others to ping it indirectly before declaring it suspect, then dead after a suspicion period. Keeps load constant per node and reduces false positives.</li></ul>
<p><b>Anti-entropy</b> is gossip for data: replicas periodically compare (via Merkle trees) and repair differences.</p>`,
keys:["Random peer exchanges spread state in O(log N) rounds.","No coordinator; tolerant of failures and loss.","Heartbeat counters + adaptive or indirect checks detect failures.","Anti-entropy gossip repairs replica divergence."],
q:[{q:"Why does gossip spread in O(log N) rounds?",a:`<p>Each round, every informed node tells at least one random node, so the number of informed nodes roughly doubles while few know it, like an epidemic. Doubling from 1 to N takes about log₂ N rounds, and a few extra rounds reach the stragglers with high probability.</p>`,
 f:[["What's the cost per node?","Constant per round (a few messages to fanout peers), independent of cluster size: that's why it scales to thousands of nodes."]]},
 {q:"How does SWIM reduce false failure detections?",a:`<p>If a direct ping to node X times out, the prober asks k random other members to ping X on its behalf (indirect probes). Only if none get a reply is X marked suspect, and it has a grace period to refute (by gossiping a higher incarnation number) before being declared dead. A single bad network path no longer gets a healthy node evicted.</p>`,
 f:[["What's an incarnation number?","A counter a node increments to refute suspicion about itself; newer incarnations override older suspicion messages."]]},
 {q:"What are the downsides of gossip?",a:`<p>Convergence is probabilistic and eventual (no instant global view), bandwidth grows with the size of the state exchanged, and debugging propagation is harder. It's ideal for membership and soft state, not for decisions that need agreement (use consensus for those).</p>`,
 f:[["How do you keep exchanged state small?","Send digests (versions only) first and exchange full entries only for what differs."]]}],
ex:[{t:"Simulating how fast gossip reaches every node",code:R`import random, math
random.seed(2)
def gossip_rounds(n, fanout=1):
    informed = {0}; rounds = 0
    while len(informed) < n:
        new = set()
        for node in informed:
            new.update(random.randrange(n) for _ in range(fanout))
        informed |= new; rounds += 1
    return rounds

for n in (100, 1_000, 4_000):
    r = sum(gossip_rounds(n) for _ in range(3)) / 3
    print(f"{n:>6} nodes: {r:.1f} rounds on average (log2 n = {math.log2(n):.1f})")
print("fanout 3, 4,000 nodes:", gossip_rounds(4_000, fanout=3), "rounds")
print("rounds grow with log n, so even a million nodes need only a few dozen rounds")`,run:true}],
rel:{c:["hld.kvstore","dist.intro","dist.quorum"]}});
}
