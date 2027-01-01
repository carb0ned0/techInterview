// High-level system design, part 2 (rate limiting, key-value stores, IDs and the case studies), in the lesson layout:
// hook, level names, Test yourself (multiple choice mixed with small Python that models the idea), the Learn exercise,
// summary and glossary, and the best video found for each lesson with more free material from the same teacher.
var TEACH = Object.assign(typeof TEACH !== "undefined" ? TEACH : {}, {
  "Nikhil Lohia": { w: "a software engineer and educator whose channel teaches data structures, algorithms and system design in long, step-by-step series.",
    l: [["System design series", "https://www.youtube.com/watch?v=ogOKDhOa_cs", "part 12, unique ID generators, is one episode of a numbered system design playlist"]] },
  "System Design Interview": { w: "a channel by a former Amazon engineer whose long, carefully illustrated walkthroughs of classic problems (notification service, rate limiting, top-K, message queues) are standard system design preparation.",
    l: [["System Design Interview: step by step guide", "https://www.youtube.com/watch?v=bUHFg8CZFws", "the channel's complete method, worked through one problem"],
        ["Distributed message queue", "https://www.youtube.com/watch?v=iJLL-KPqBpM", "how a queue service is built: the backbone of notification pipelines"]] },
  "Tushar Roy - Coding Made Simple": { w: "a software engineer whose Coding Made Simple channel explains algorithms, data structures and a few system design problems in clear whiteboard walkthroughs.",
    l: [["Coding Made Simple channel", "https://www.youtube.com/@tusharroy2525", "hundreds of whiteboard videos on tries, heaps, graphs and dynamic programming"]] }
});
{
MORE({id:"hld.ratelimit",
hook:{s:`<p>A public API has no limits. One customer's buggy script retries in a tight loop at 5,000 requests a second, the database saturates, and every other customer gets errors. The team adds "100 requests per minute" with a counter per clock minute, and a client still gets 200 requests through in two seconds: 100 at 12:00:59 and 100 more at 12:01:00.</p>`,
 q:`How do you cap each client's rate fairly, allow normal bursts, and tell clients when to come back?`,
 a:`the rate-limiting algorithms (fixed window, sliding log, sliding window counter, token bucket, leaky bucket) with their burst and memory trade-offs, what to limit by, where the limiter runs, and how to answer with 429 and Retry-After.`},
mcq:[["Which algorithm lets a client save up for short bursts while capping its average rate?",["Fixed window counter","Token bucket","A leaky bucket queue with constant output","Sliding window log"],1,"Tokens accumulate up to the bucket's capacity (the largest burst) and refill at a steady rate (the long-run average). It needs only two numbers per client, which is why it's the usual answer."],
 ["A request is over the limit. What should the API return?",["500 Internal Server Error with a Retry-After header","429 Too Many Requests with a Retry-After header","401 Unauthorized with a link to the login page","200 OK with an empty body and a warning header"],1,"429 tells the client that it sends too much, not that the server failed (500) or that it isn't logged in (401). Retry-After says when to try again, so well-behaved clients back off precisely instead of hammering you. A 200 would hide the problem."],
 ["Hundreds of office workers share one public IP address. Limiting only by IP…",["gives each of them a limit of their own, as their browsers differ","makes all of them share one limit, so they can block each other","blocks only the one worker who sends too many requests","has no effect, as the office router hides their private addresses"],1,"The key you count by decides who shares a budget. Prefer the user ID or API key, which is fair per customer, and keep IP limits for anonymous traffic: they catch floods, but they punish people behind one NAT and are easy to dodge with many addresses."],
 ["Why does a sliding window log need more memory than a sliding window counter?",["It keeps one timestamp per request, not two counts per client","It keeps the whole request, not only the time when it came in","It keeps a count for every second, not one for every minute","It keeps the requests of all past windows, not only the last two"],0,"A log of up to <code>limit</code> timestamps per client is exact but heavy at millions of clients. The counter blends the previous and current window counts: two integers, and a very close estimate."],
 {k:"out",code:R`def fixed_window(times, limit, window):
    counts, allowed = {}, 0
    for t in times:
        w = t // window
        if counts.get(w, 0) < limit:
            counts[w] = counts.get(w, 0) + 1
            allowed += 1
    return allowed

burst = [58, 58, 59, 59, 60, 60, 61, 61]      # seconds; limit 4 per minute
print(fixed_window(burst, 4, 60))`,a:"8",why:"Seconds 58–59 fall in window 0 and 60–61 in window 1, so each window lets 4 through: 8 requests in 4 seconds under a limit of 4 a minute. That edge burst is the fixed window's weakness; sliding windows and token buckets don't have it."},
 {k:"out",code:R`def token_bucket(times, capacity, rate):
    tokens, last, out = capacity, times[0], []
    for t in times:
        tokens = min(capacity, tokens + (t - last) * rate)
        last = t
        if tokens >= 1:
            tokens -= 1; out.append("ok")
        else:
            out.append("429")
    return out
print(token_bucket([0, 0, 0, 0, 1, 3], capacity=3, rate=1))`,a:"['ok', 'ok', 'ok', '429', 'ok', 'ok']",why:"The full bucket allows a burst of 3; the fourth request at t=0 finds it empty. One token has refilled by t=1, and two more by t=3. Refill is computed lazily from the elapsed time, so no timer is needed."},
 {k:"val",q:"What is <code>estimate</code>?",code:R`limit, window = 100, 60
prev_count, cur_count = 80, 30     # requests in the previous and the current minute
elapsed = 15                       # seconds into the current minute
estimate = cur_count + prev_count * (1 - elapsed / window)
allowed = estimate < limit`,a:["90.0","90"],ev:"estimate",why:"The sliding window counter assumes the previous minute's requests were spread evenly, so 45 of its 60 seconds (75%) still overlap the last minute: 30 + 80 × 0.75 = 90, under the limit."},
 {k:"val",q:"Two API servers check the same client's counter in a shared store at the same moment. How many requests are allowed?",code:R`store = {"user42": 99}
limit = 100
read_a = store["user42"]            # server A reads
read_b = store["user42"]            # server B reads before A writes
allowed = 0
for count in (read_a, read_b):
    if count < limit:
        allowed += 1
        store["user42"] = count + 1`,a:"2",ev:"allowed",why:"Read-check-write isn't atomic, so both servers see 99 and both allow: the limit is exceeded. Use an atomic increment (Redis <code>INCR</code>, then compare the returned value) or a small script that runs atomically in the store."},
 {k:"pick",q:"After an hour of silence a client may suddenly send 3,600 requests at once. Which line is missing a cap?",code:R`def refill(tokens, last, now, capacity, rate):
    tokens = tokens + (now - last) * rate
    return tokens, now`,o:["line 1","line 2","line 3"],a:1,why:"Tokens must never exceed the bucket's capacity: <code>min(capacity, tokens + (now - last) * rate)</code>. The capacity is exactly the burst you're willing to accept."}],
sum:`<p>A rate limiter protects a service from abuse and overload and keeps one client from starving the rest. <b>Fixed window</b> counters are simple but allow double bursts at window edges. A <b>sliding window log</b> is exact but stores every timestamp. The <b>sliding window counter</b> weights the previous window's count and is cheap and close to exact. The <b>token bucket</b> allows bursts up to its capacity while capping the average rate, and the <b>leaky bucket</b> smooths output to a constant rate.</p><p>Limit by the right key (user ID or API key, IP for anonymous traffic), possibly per endpoint and per plan. Run coarse limits at the gateway or edge and business limits (five login attempts) in the service. Across many servers keep counters in a shared store with atomic updates, decide whether to fail open or closed if that store is down, and answer with <b>429</b> plus <b>Retry-After</b> and rate-limit headers.</p>`,
gl:[["rate limiter","A component that caps how many requests a client may make in a period."],["fixed window","Counting requests per clock window; simple, but bursts at the edges."],["sliding window log","Keeping each request's timestamp and counting those in the last window; exact."],["sliding window counter","Estimating the last window from the current and previous window counts."],["token bucket","Tokens refill at a steady rate up to a capacity; each request spends one."],["leaky bucket","Requests queue and leave at a constant rate, smoothing bursts."],["429 Too Many Requests","The HTTP status for a rate-limited request, usually with Retry-After."]],
exr:"xd21",
vbest:{y:"YXkOdWBwqaA",t:"Rate Limiter System Design: Token Bucket, Leaky Bucket, Scaling",c:"ByteByteGo",m:"7:46"},
vmore:[["Design a rate limiter (book chapter)","https://bytebytego.com/courses/system-design-interview/design-a-rate-limiter","the five algorithms compared, HTTP headers, and running limiters across many servers"]]});

MORE({id:"hld.kvstore",
hook:{s:`<p>You need a key-value store for shopping carts: 100 million carts, 50,000 writes a second, and customers must be able to add items even while a network link between datacentres is down. One big Redis machine loses carts when it dies. Two naïve copies drift apart during a network split, and nobody knows which one is right.</p>`,
 q:`How do you spread keys over many nodes, keep several copies, choose how fresh reads must be, and repair copies that fell behind?`,
 a:`the Dynamo-style design: consistent hashing with a preference list, N replicas with tunable W and R quorums, versions and conflict resolution, hinted handoff, read repair and Merkle-tree anti-entropy, gossip membership, and an LSM-tree storage engine underneath.`},
mcq:[["With N = 3 replicas, which setting makes every read overlap the latest successful write?",["W=1, R=1","W=2, R=2","W=1, R=2","W=3, R=0"],1,"If R + W &gt; N, the set of replicas you read from must share at least one node with the set that acknowledged the write. W=2, R=2 also tolerates one replica being down for both reads and writes."],
 ["A replica is down during a write, so another node stores the write with a note to pass it on when the replica returns. This is…",["read repair","hinted handoff","compaction","leader election"],1,"Hinted handoff keeps writes available during short failures (a \"sloppy quorum\"). Read repair and Merkle-tree anti-entropy then fix any replica that is still behind."],
 ["Why do write-heavy stores (Cassandra, HBase, RocksDB) use an LSM tree?",["It finds each key with one read, as every key is in one file","It writes sequentially instead of updating pages in place","It updates each value in place, so old copies don't pile up","It keeps all data in memory and uses the disk only as a backup"],1,"Writes go to a log and an in-memory table, which is flushed as sorted, immutable files. The price is read work (check the memtable, then files newest first, helped by Bloom filters) and background compaction that merges files and drops overwritten and deleted keys."],
 ["Two replicas compare Merkle trees of a key range. What does it buy them?",["They learn which of the two has the newer version of each key","They find the parts that differ by comparing only a few hashes","They can rebuild lost values from the hashes in the tree","They agree on the order of all the writes in the range"],1,"Equal roots mean the whole range matches. Otherwise only the differing children are explored, so a single stale key is found with a handful of hash comparisons. The hashes only show that two copies differ; the version numbers tell which one is newer."],
 {k:"out",code:R`import bisect
ring = [(10, "A"), (25, "B"), (40, "A"), (60, "C"), (80, "D")]   # virtual nodes
def preference_list(h, n):
    i = bisect.bisect_left([p for p, _ in ring], h)
    out = []
    for k in range(len(ring)):
        node = ring[(i + k) % len(ring)][1]
        if node not in out:
            out.append(node)
        if len(out) == n:
            return out
print(preference_list(30, 3), preference_list(85, 3))`,a:"['A', 'C', 'D'] ['A', 'B', 'C']",why:"Walk clockwise from the key's position and take the first N <b>distinct</b> physical nodes (A appears twice as virtual nodes but holds only one copy). Key 85 wraps around past the end of the ring."},
 {k:"out",code:R`replicas = [("blue", 3), ("red", 5), None]     # (value, version); None = missing
def quorum_read(r):
    got = [x for x in replicas[:r] if x is not None]
    latest = max(got, key=lambda c: c[1])
    for i in range(r):
        replicas[i] = latest                # read repair
    return latest[0]
print(quorum_read(2), replicas)`,a:"red [('red', 5), ('red', 5), None]",why:"The read asks R = 2 replicas, returns the highest version and writes it back to the stale replica it saw. The third replica wasn't read, so it is fixed later by anti-entropy."},
 {k:"val",q:"What does <code>get(\"c\")</code> return?",code:R`memtable = {"b": "2-new"}
sstables = [                          # oldest first
    {"a": "1", "b": "2", "c": "3"},
    {"c": None, "d": "4"},            # None = tombstone (deleted)
]
def get(key):
    if key in memtable:
        return memtable[key]
    for table in reversed(sstables):
        if key in table:
            return table[key]
    return None`,a:"None",ev:"get('c')",why:"Reads go from newest to oldest and stop at the first hit. The newer file holds a tombstone for c, so c is deleted even though an older file still has 3. Compaction later drops both."},
 {k:"pick",q:"Which table can return a stale value right after a successful write?",code:R`CONFIG = {
    "carts":    {"N": 3, "W": 2, "R": 2},
    "sessions": {"N": 3, "W": 1, "R": 3},
    "profiles": {"N": 5, "W": 2, "R": 2},
    "counters": {"N": 3, "W": 3, "R": 1},
}`,o:["carts","sessions","profiles","counters"],a:2,why:"profiles has R + W = 4, not more than N = 5, so the two replicas read can both miss the two that took the write. The others all have R + W &gt; N; they trade read latency against write latency differently."}],
sum:`<p>A distributed key-value store combines the ideas of the previous lessons. <b>Consistent hashing</b> (with virtual nodes) decides which nodes own a key, and the first N distinct nodes clockwise form its <b>preference list</b>. Writes go to N replicas and succeed after <b>W</b> acknowledgements; reads ask <b>R</b> replicas and return the newest version. R + W &gt; N gives read-your-writes, as long as the key's own N nodes confirm the write (a hint kept by a stand-in node doesn't count); smaller values give lower latency and higher availability. Conflicting concurrent writes are detected with version vectors (or resolved by last-write-wins, which can silently drop data).</p><p>Failures are normal: <b>hinted handoff</b> keeps writes flowing while a replica is down, <b>read repair</b> fixes stale replicas seen during reads, and <b>Merkle trees</b> let replicas find and repair differences in the background; <b>gossip</b> spreads membership and failure information without a central leader. On each node an <b>LSM tree</b> (write-ahead log, memtable, sorted SSTables, Bloom filters, compaction) turns a heavy write load into sequential I/O.</p>`,
gl:[["preference list","The N nodes responsible for a key, found by walking the hash ring."],["quorum (R, W)","The number of replicas that must answer a read (R) or acknowledge a write (W)."],["hinted handoff","Storing a write for an unavailable replica on another node and passing it on later."],["read repair","Writing the newest version back to stale replicas noticed during a read."],["Merkle tree","A tree of hashes that lets two replicas find differing key ranges cheaply."],["gossip protocol","Nodes periodically exchange state with random peers until everyone knows it."],["LSM tree","A storage engine that buffers writes in memory and flushes sorted immutable files, merged by compaction."],["tombstone","A marker recording that a key was deleted."]],
exr:"xd22",
vbest:{y:"uNxl3BFcKSA",t:"Distributed Systems 5.2: Quorums",c:"Martin Kleppmann",m:"9:37"},
vmore:[["Distributed Systems lecture notes","https://www.cl.cam.ac.uk/teaching/2122/ConcDisSys/dist-sys-notes.pdf","the notes for the course, including quorums, read repair and anti-entropy"],["Designing Data-Intensive Applications","https://dataintensive.net/","chapters 3, 5 and 6 cover LSM trees, leaderless replication and partitioning"]]});

MORE({id:"hld.idgen",
hook:{s:`<p>Your orders table uses <code>AUTO_INCREMENT</code>. Then orders start being written on three shards in two regions, and two shards both hand out order #1,000,001 on the same afternoon. Someone suggests random UUIDs; inserts into the primary-key index get slower as the table grows, and support can no longer tell which of two orders came first.</p>`,
 q:`How do many machines create unique IDs without asking anyone for each one, ideally in time order and in 64 bits?`,
 a:`the options (database sequences, ID ranges from a ticket server, random UUIDv4, time-ordered UUIDv7 and ULID, Snowflake), how a Snowflake ID packs time, machine and sequence into 64 bits, and the traps: clocks that go backwards, duplicate machine IDs and guessable sequences.`},
mcq:[["Why can random UUIDv4 primary keys slow down inserts into a B-tree index?",["Each new key has to be compared with all existing keys","New keys land on random pages, not near the end of the index","Generating a random UUID takes longer than writing the row","Two random keys often collide, and the insert is repeated"],1,"Random keys spread the writes over the whole index, so pages split and have to be read into memory all the time. With ordered keys, inserts touch the same few right-most pages, which stay in memory. UUIDv7 and ULID keep the uniqueness of UUIDs but put the time first."],
 ["A Snowflake ID has 41 bits of milliseconds, 10 bits of machine ID and 12 bits of sequence. How many IDs can one machine make per millisecond?",["1,024","4,096","41","2 million"],1,"2¹² = 4,096 per millisecond per machine (about 4 million a second), across up to 2¹⁰ = 1,024 machines, for 2⁴¹ ms ≈ 69 years from the custom epoch."],
 ["A machine's clock jumps back 5 ms after an NTP correction. What should a Snowflake generator do?",["Go on with the new time, as the sequence number avoids repeats","Wait until the clock has passed the last timestamp it used","Go on with the new time and put random bits in the sequence","Ask another machine for the right time and continue from there"],1,"Going back in time can repeat (time, machine, sequence) combinations that were already issued, because the sequence starts at 0 in each new millisecond. Remember the last timestamp and never go below it: wait, or refuse with an error if the jump is large."],
 ["A ticket server hands each app server a block of 1,000 IDs at a time. What's the trade-off?",["Less work for the server, but an ID can be handed out twice","Far fewer requests, but gaps and no strict order","Exact time order, but one request for every single ID","No central server, but all clocks have to agree"],1,"One request now covers 1,000 IDs, which removes the per-ID bottleneck. If a server crashes, the rest of its block is never used, but gaps are harmless. Across servers the IDs are only roughly in time order. What matters is that two servers never get the same block."],
 {k:"out",code:R`def make_id(ms, machine, seq):
    return (ms << 22) | (machine << 12) | seq

def parse_id(i):
    return i >> 22, (i >> 12) & 0x3FF, i & 0xFFF

a = make_id(1000, 7, 0)
b = make_id(1000, 7, 1)
c = make_id(1001, 2, 0)
print(parse_id(b), a < b < c)`,a:"(1000, 7, 1) True",why:"Time sits in the high bits, so IDs sort by time first; machine and sequence only break ties within a millisecond. Shifts and masks pack and unpack the fields (0x3FF is 10 bits, 0xFFF is 12)."},
 {k:"out",code:R`ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"
def b62(n):
    s = ""
    while True:
        n, r = divmod(n, 62)
        s = ALPHABET[r] + s
        if n == 0:
            return s
print(b62(61), b62(62), b62(3843), len(b62(62 ** 7 - 1)))`,a:"Z 10 ZZ 7",why:"Base 62 uses digits and both letter cases, so each character carries about 6 bits. 62² − 1 = 3,843 is the largest two-character code, and seven characters cover 3.5 trillion values: why short links are about 7 characters."},
 {k:"val",q:"What is the last ID, <code>ids[-1]</code>?",code:R`class Gen:
    def __init__(self):
        self.last, self.seq = -1, 0
    def next(self, ms):
        if ms == self.last:
            self.seq += 1
        else:
            self.last, self.seq = ms, 0
        return (ms, self.seq)

g = Gen()
ids = [g.next(ms) for ms in [5, 5, 5, 6, 6]]`,a:"(6, 1)",ev:"ids[-1]",why:"Within one millisecond the sequence counts up (0, 1, 2); a new millisecond resets it to 0. So millisecond 6 gives (6, 0) then (6, 1)."},
 {k:"pick",q:"Which line can hand out an ID that was already issued, when more than 4,096 IDs are requested in one millisecond?",code:R`class Snowflake:
    def __init__(self, machine):
        self.machine, self.last, self.seq = machine, -1, 0
    def next_id(self, ms):
        if ms < self.last:
            raise RuntimeError("clock moved backwards")
        if ms == self.last:
            self.seq = (self.seq + 1) & 0xFFF
        else:
            self.seq = 0
        self.last = ms
        return (ms << 22) | (self.machine << 12) | self.seq`,o:["line 6","line 8","line 10","line 12"],a:1,why:"The mask wraps the sequence from 4,095 back to 0 in the same millisecond, which repeats the first ID of that millisecond. When the sequence wraps, wait for the next millisecond before issuing."}],
sum:`<p>Unique IDs in a distributed system come from a few designs. A <b>database sequence</b> is simple but a single point of contention; handing out <b>ranges</b> from a ticket server removes the per-ID round trip. <b>UUIDv4</b> needs no coordination at all, but its randomness hurts B-tree locality and it takes 128 bits. <b>UUIDv7</b> and <b>ULID</b> put a timestamp first, so they sort by time and index well.</p><p><b>Snowflake</b> packs 41 bits of milliseconds since a custom epoch, 10 bits of machine ID and 12 bits of sequence into a 64-bit integer: compact, roughly time-ordered, and 4,096 IDs per millisecond per machine. Its traps are operational: assign machine IDs uniquely (configuration or a coordination service), never go backwards when the clock does, wait when the sequence runs out, and don't expose sequential IDs where they let outsiders count or guess your records.</p>`,
gl:[["auto-increment","A database counter that gives each new row the next integer."],["ticket server","A service that hands out blocks of unique IDs to other servers."],["UUIDv4","A random 128-bit identifier; unique without coordination, but unordered."],["UUIDv7","A UUID whose first bits are a timestamp, so it sorts by creation time."],["Snowflake ID","A 64-bit ID made of a timestamp, a machine ID and a per-millisecond sequence."],["epoch","The fixed starting time from which timestamps in IDs are counted."],["clock skew","Clocks on different machines (or one machine after a correction) disagreeing about the time."]],
exr:"xd23",
vbest:{y:"ogOKDhOa_cs",t:"System Design - Part 12 | Design a Unique ID Generator | 4 Methods",c:"Nikhil Lohia",m:"20:52"},
vmore:[["Design a unique ID generator (book chapter, ByteByteGo)","https://bytebytego.com/courses/system-design-interview/design-a-unique-id-generator-in-distributed-systems","several databases, UUID, ticket server and Snowflake compared, free online"]]});

MORE({id:"hld.url",
hook:{s:`<p>Marketing wants short links like <code>sho.rt/g8</code> for a campaign that will be clicked 50,000 times a second at launch. Links must never collide, redirects must be fast everywhere, and marketing wants clicks per day and per referrer. The first version takes the first 6 characters of each URL's MD5 hash, and within a week two different URLs get the same code.</p>`,
 q:`How do you generate short, unique codes, serve redirects at a huge read volume, and count clicks without slowing redirects down?`,
 a:`the URL shortener end to end: estimates, the API, code generation (base62 of a unique ID versus hashing with collision checks), a cache-heavy read path, 301 versus 302, asynchronous click analytics, custom aliases, expiry and abuse protection.`},
mcq:[["Why is base62 of a unique counter a good way to make codes?",["The codes look random, so nobody can guess the next one","The codes are short and can't collide, as each number is unique","The same long URL gets the same code again, so nothing is stored twice","The code contains the long URL, so the redirect needs no lookup"],1,"Each number has exactly one base62 form, so no collision check is needed, and 7 characters cover 3.5 trillion links. Hand out counter ranges to servers so there's no central bottleneck. The codes can be guessed: if that's a concern, shuffle the ID space or add random characters."],
 ["Marketing wants to count every click. Which redirect status should you use?",["301 Moved Permanently","302 Found (temporary)","200 OK with the target page","404 Not Found"],1,"Browsers and proxies may cache a 301 and go straight to the target next time, so you never see those clicks. A 302 (or 307) brings every click back to you; 301 saves load when analytics don't matter."],
 ["There are 100 redirects for every new link. What does that suggest?",["Put a queue in front of the writes, so that links are saved faster","Cache the popular codes, as the reads are what has to scale","Make all the codes in advance, as creating them is the slow part","Keep a single copy of the data, as more copies slow the writes"],1,"Redirects are tiny key lookups, and a few links get most of the clicks, which is perfect for caching (Redis, and the CDN or edge). The store behind can be any key-value database partitioned by code. Writes are rare, so they aren't the bottleneck."],
 ["Where should click analytics be recorded?",["In the links table, in the same transaction as the lookup","In an analytics store, filled from a queue of click events","In the browser, which reports all its clicks once a day","In the logs of the target website, which sees every visitor"],1,"The redirect publishes a click event and returns at once, so it stays fast and doesn't fail when analytics is slow. A consumer reads the queue and adds up the clicks per code, day and referrer. A browser that was redirected reports nothing to you, and you can't read the logs of other people's websites."],
 {k:"out",code:R`import hashlib
def code(url, length):
    return hashlib.md5(url.encode()).hexdigest()[:length]

urls = ["https://example.com/page/%d" % i for i in range(2000)]
for length in (2, 3, 8):
    codes = {code(u, length) for u in urls}
    print(length, len(urls) - len(codes))`,a:"2 1744\n3 424\n8 0",why:"A truncated hash has only 16^length values, and collisions start long before they run out (the birthday effect). Hash-based codes need a uniqueness check and a retry with a salt; codes from a unique counter never collide."},
 {k:"out",code:R`new_links_per_day = 100_000_000
years = 5
total = new_links_per_day * 365 * years
chars = 1
while 62 ** chars < total:
    chars += 1
print(total, chars, round(total * 400 / 1e12, 1))   # 400 bytes per link -> TB`,a:"182500000000 7 73.0",why:"182.5 billion links over five years: 6 characters (56.8 billion codes) aren't enough, 7 are (3.5 trillion). At about 400 bytes a row that's 73 TB, so the store must be partitioned, but each lookup is a single key."},
 {k:"val",q:"Which counter value produced the code <code>\"g8\"</code>?",code:R`ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"
def decode(code):
    n = 0
    for ch in code:
        n = n * 62 + ALPHABET.index(ch)
    return n`,a:"1000",ev:"decode('g8')",why:"\"g\" is digit 16 and \"8\" is digit 8, so the value is 16 × 62 + 8 = 1000. Encoding and decoding are just base conversion, like reading a decimal number."},
 {k:"pick",q:"Which line puts a database write on the hot redirect path, and also counts clicks on expired links?",code:R`def redirect(code, now):
    entry = cache.get(code) or db.get(code)
    if entry is None:
        return 404, None
    db.increment_clicks(code)
    if entry["expires"] and now >= entry["expires"]:
        return 410, None
    return 302, entry["url"]`,o:["line 2","line 3","line 5","line 8"],a:2,why:"A synchronous counter update on every redirect turns a cached read into a database write. Check expiry first, then publish a click event to a queue just before the 302."}],
sum:`<p>A URL shortener has two operations: <b>create</b> (<code>POST /links</code> with the long URL, an optional alias and expiry) and <b>redirect</b> (<code>GET /{code}</code> → 302). It is very read-heavy, so the design centres on the read path: a key-value store partitioned by code, a cache in front, and edge or CDN redirects for hot links. Codes come from <b>base62 of a unique ID</b> (counter ranges handed to each server) or from a hash with collision checks; 7 characters give 3.5 trillion codes.</p><p>Use <b>302</b> when you need to count clicks (301 lets browsers cache the redirect). Record clicks <b>asynchronously</b> through a queue into an analytics store, never on the redirect's critical path. Validate custom aliases (length, characters, reserved words, uniqueness), expire links with a TTL (410 Gone afterwards), rate-limit creation and check targets against malware lists.</p>`,
gl:[["short code","The few characters that identify a link, such as g8 in sho.rt/g8."],["base62","Writing numbers with 0–9, a–z and A–Z, so short strings cover huge ranges."],["301 vs 302","Permanent (cacheable) versus temporary redirect; 302 keeps every click visible."],["410 Gone","The status for a resource that existed but was removed or expired."],["custom alias","A short code chosen by the user instead of generated."],["birthday effect","Collisions in random or hashed values appear far sooner than the size of the space suggests."]],
exr:"xd24",
vbest:{y:"iUU4O1sWtJA",t:"Beginner System Design Interview: Design Bitly w/ a Ex-Meta Staff Engineer",c:"Hello Interview",m:"59:30"},
vmore:[["Breakdown: design a URL shortener like Bit.ly (article)","https://www.hellointerview.com/learn/system-design/problem-breakdowns/bitly","the written walkthrough: requirements, API, code generation, caching and scaling"]]});

MORE({id:"hld.chat",
hook:{s:`<p>Design WhatsApp: 500 million daily users, messages delivered in under a second when both people are online and never lost when one is offline, always in the right order, with ticks for sent, delivered and read, and groups of up to 1,000 people. Phones switch between Wi-Fi and mobile data all day, and every time a send times out the app retries it.</p>`,
 q:`How does a message travel from one phone to another, stay ordered and unduplicated, and survive the recipient being offline?`,
 a:`the chat design: WebSocket gateways with a session registry, a chat service that gives each conversation its own sequence numbers and stores a message before acknowledging it, idempotent client message IDs, storage partitioned by conversation, delivery and read receipts, offline sync and push notifications, and group fan-out.`},
mcq:[["How should the messages in one conversation be ordered?",["By the time on the phone that sent the message","By a number the server counts up per conversation","By the time at which each phone received it","By a counter that each phone keeps for its own messages"],1,"Phone clocks are wrong, messages arrive out of order, and two phones' own counters can't be compared. One authority per conversation gives one order; clients sort by this sequence number and notice gaps."],
 ["When may the server show the sender the first tick (\"sent\")?",["As soon as the WebSocket frame arrives","After the message is durably stored","After the recipient has read it","After the push notification is sent"],1,"Acknowledge only what you've persisted; otherwise a crash loses a message the sender thinks is safe. \"Delivered\" comes when the recipient's device acks it, \"read\" when the user opens the chat."],
 ["How do you partition the messages table?",["By message ID, in the order in which they were sent","By conversation ID, sorted by sequence number","By the sender's ID, sorted by conversation","By day, sorted by the time of sending"],1,"The main query is \"messages in this conversation after seq X\". A wide-column store (Cassandra, HBase) or DynamoDB keyed by conversation answers it with one partition read. A key of message ID or sender scatters a chat, and by day all of today's writes hit one partition."],
 ["A group has 1,000 members and 200 of them are online. What happens when someone posts?",["It goes to the 200 online members, and the others miss it","It's stored once, the 200 get it live, the others get a notification","It's pushed to the 200 first and stored only if one doesn't confirm it","It's sent once the server has opened connections to all 1,000"],1,"Store once, then push it to the online members' connections. The others get a push notification and fetch the message when they reconnect: a server can't open a connection to a phone. For huge channels (100,000+ members) even that is too much, and members pull recent messages instead."],
 {k:"out",code:R`class Client:
    def __init__(self):
        self.next_seq, self.buffer, self.shown = 1, {}, []
    def receive(self, seq, text):
        if seq < self.next_seq or seq in self.buffer: return     # duplicate
        self.buffer[seq] = text
        while self.next_seq in self.buffer:
            self.shown.append(self.buffer.pop(self.next_seq))
            self.next_seq += 1
c = Client()
for seq, text in [(1, "hi"), (3, "lunch?"), (1, "hi"), (2, "how are you")]: c.receive(seq, text)
print(c.shown)`,a:"['hi', 'how are you', 'lunch?']",why:"Message 3 waits in the buffer until 2 arrives, the repeated 1 is ignored, and then 2 and 3 are shown in order. Real clients also ask the server for a gap that doesn't fill in time."},
 {k:"out",code:R`log, seen = [], {}
def send(sender, client_id, text):
    if (sender, client_id) in seen:
        return seen[(sender, client_id)]
    log.append(text)
    seen[(sender, client_id)] = len(log)
    return len(log)
print(send("ann", "a1", "hi"), send("ann", "a1", "hi"), send("bo", "a1", "yo"), len(log))`,a:"1 1 2 2",why:"The phone generates an ID per message and reuses it on retry, so the server stores the message once and answers the retry with the same sequence number. The key includes the sender, because client IDs only need to be unique per device or user."},
 {k:"val",q:"What number goes on the app's badge, <code>total</code>?",code:R`latest = {"family": 120, "work": 45, "gym": 9}    # newest seq per chat
read = {"family": 118, "work": 45}                 # last seq the user has read
per_chat = {c: s - read.get(c, 0) for c, s in latest.items() if s > read.get(c, 0)}
total = sum(per_chat.values())`,a:"11",ev:"total",why:"family has 2 unread, work none, and gym has never been read, so all 9 count. Storing one \"read up to\" sequence per user and chat is far cheaper than a read flag per message."},
 {k:"pick",q:"Read receipts arrive out of order from a user's phone and laptop. Which line can make a message look unread again?",code:R`read_upto = {}
def mark_read(user, seq):
    read_upto[user] = seq
def seen_by(seq):
    return sorted(u for u, s in read_upto.items() if s >= seq)`,o:["line 1","line 3","line 5"],a:1,why:"A late receipt for seq 3 overwrites a newer 7. \"Read up to\" must only move forward: <code>read_upto[user] = max(read_upto.get(user, 0), seq)</code>."}],
sum:`<p>Phones keep a <b>WebSocket</b> to a gateway, and a session registry maps each user to their gateway. A message goes sender → gateway → chat service, which <b>deduplicates</b> by the client's message ID, assigns the next <b>sequence number</b> in that conversation, <b>persists</b> it and acks the sender (sent). It then routes it to the recipients' gateways (delivered when the device acks), or, for offline users, sends a push notification; they fetch everything after their last sequence number when they reconnect. Read receipts are a per-user, per-chat "read up to" number that only moves forward.</p><p>Store messages partitioned by conversation and sorted by sequence (a wide-column store suits this), keep recent chats in a cache, and sync multiple devices from the same log. Groups store each message once and fan out to online members; very large channels switch to pull. End-to-end encryption means the servers relay and store only ciphertext.</p>`,
gl:[["WebSocket gateway","A server that holds clients' persistent connections and pushes messages to them."],["session registry","A shared map from each user to the gateway holding their connection."],["sequence number","A per-conversation counter that defines message order and exposes gaps."],["client message ID","An ID the phone generates per message so retries can be deduplicated."],["delivery receipt","An acknowledgement that a message reached the recipient's device."],["read receipt","A per-user \"read up to sequence N\" marker for a conversation."],["fan-out","Delivering one message to every recipient's connection or inbox."]],
exr:"xd25",
vbest:{y:"cr6p0n0N-VA",t:"Design Whatsapp: System Design Interview w/ a Ex-Meta Senior Manager",c:"Hello Interview",m:"58:12"},
vmore:[["Breakdown: design WhatsApp (article)","https://www.hellointerview.com/learn/system-design/problem-breakdowns/whatsapp","the written walkthrough: connections, delivery guarantees, offline users and groups"]]});

MORE({id:"hld.feed",
hook:{s:`<p>People open the app and expect a feed of the newest posts from the 300 accounts they follow, in under 200 ms. Building it when they open the app means reading 300 timelines per open, at 100,000 opens a second. Pushing every new post into each follower's feed instead works well, until a pop star with 80 million followers posts and 80 million feed writes pile up behind it.</p>`,
 q:`Should feeds be built when posts are written or when feeds are read, and how do you make both cheap for everyone?`,
 a:`fan-out on write versus fan-out on read, the hybrid that pulls celebrity posts at read time, feed caches that hold only post IDs and get hydrated from other caches, cursor pagination, and where ranking fits.`},
mcq:[["Fan-out on write (pushing each post into followers' feeds) makes which operation cheap?",["Posting","Reading the feed","Following someone","Deleting a post"],1,"The feed is already built when the user opens the app: one read of a precomputed list. The cost moves to posting, which does one write per follower."],
 ["Why pull celebrities' posts at read time instead of pushing them?",["Their posts change often, and a pushed copy can't be updated","Pushing one post would mean millions of writes to feeds","Their posts are too large to be copied into so many feeds","Pulling makes a feed faster to read than pushing does"],1,"Those writes would delay everyone else's feeds, and many of the followers never look. Above a follower threshold, skip the fan-out: each reader merges the few celebrities they follow into their precomputed feed when they open it, which costs a little reading time. A feed entry is only an ID, so the size of a post doesn't matter."],
 ["What does a precomputed feed entry usually hold?",["The full text of the post and the name of its author","The ID of the post, perhaps with a score or a time","The ID of the author, whose posts are loaded later","The finished HTML, with the number of likes"],1,"Small lists of IDs, capped at a few hundred, make fan-out writes cheap and let one edit to a post show up everywhere. Texts, authors and like counts are hydrated with a batched multi-get from their own caches."],
 ["How should a client page through a feed that gets new posts every second?",["With OFFSET and LIMIT, as in any other list","With a cursor that marks the last post it has seen","With a larger first page, so that no second one is needed","With the number of posts that are already on the screen"],1,"New posts at the top shift offsets, so offset pages repeat or skip items, and the number of posts on the screen is just another offset. The cursor holds the score or timestamp plus the ID of the last item: \"items older than this\" stays stable."],
 {k:"out",code:R`followers = {"ann": 200, "bo": 350, "star": 2_000_000}
posts = ["ann", "star", "bo", "star"]          # authors of four new posts
threshold = 10_000
push = sum(followers[a] for a in posts)
hybrid = sum(followers[a] for a in posts if followers[a] <= threshold)
print(push, hybrid)`,a:"4000550 550",why:"Pure push writes 4 million feed entries, almost all for two celebrity posts. The hybrid pushes only the normal users' posts (550 writes) and lets readers pull the celebrity posts."},
 {k:"out",code:R`import heapq
timelines = {"ann": [(9, "a3"), (5, "a2"), (1, "a1")],
             "bo":  [(8, "b2"), (2, "b1")],
             "cy":  [(7, "c1")]}
streams = [[(-ts, pid) for ts, pid in tl] for tl in timelines.values()]
feed = [pid for _, pid in heapq.merge(*streams)][:4]
print(feed)`,a:"['a3', 'b2', 'c1', 'a2']",why:"Fan-out on read merges the followed users' timelines, each already sorted newest first. A k-way heap merge produces the newest items without sorting everything."},
 {k:"val",q:"Which post IDs must be fetched from the database, <code>misses</code>?",code:R`feed_ids = [101, 102, 103, 101, 104]         # 101 appears twice (a repost)
post_cache = {101: "hi", 102: "lunch", 104: "photo"}
misses = []
for pid in dict.fromkeys(feed_ids):          # dedupe, keep order
    if pid not in post_cache:
        misses.append(pid)`,a:"[103]",ev:"misses",why:"Hydration: dedupe the IDs, serve what the post cache has, and batch-fetch only the misses (then cache them). Feeds touch the same popular posts over and over, so hit rates are high."},
 {k:"pick",q:"Which line makes the feed show the oldest posts first?",code:R`def read_feed(user, feeds, following, celeb_posts, n=20):
    items = list(feeds[user])                      # pushed posts as (ts, id)
    for author in following[user]:
        if author in celeb_posts:
            items += celeb_posts[author][:n]       # pulled celebrity posts
    items.sort()
    return [pid for ts, pid in items[:n]]`,o:["line 2","line 5","line 6","line 7"],a:2,why:"Ascending order puts the oldest first, and <code>[:n]</code> then keeps the oldest n. Sort with <code>reverse=True</code> (or use <code>heapq.nlargest(n, items)</code>)."}],
sum:`<p>A news feed is a fan-out problem. <b>Fan-out on write</b> pushes each new post's ID into every follower's precomputed feed (a capped list in Redis), so reads are a single lookup, but posting costs one write per follower. <b>Fan-out on read</b> builds the feed when it's opened by merging followed users' timelines, cheap to post and expensive to read. Production systems use a <b>hybrid</b>: push for ordinary accounts, pull for celebrities, merged at read time.</p><p>Feeds store only post IDs; posts, authors and counts are <b>hydrated</b> from their own caches in batches. Clients page with a <b>cursor</b> (timestamp or score plus ID). Ranked feeds add candidate generation (followed and recommended posts), feature lookup, a model that scores each candidate and a re-ranking pass for diversity and freshness. Inactive users can skip fan-out and get their feed rebuilt on return.</p>`,
gl:[["fan-out on write","Pushing a new post into every follower's precomputed feed when it is posted."],["fan-out on read","Building a feed at read time by merging the timelines of followed accounts."],["hybrid fan-out","Push for ordinary accounts, pull for accounts with huge follower counts."],["timeline","The list of posts by one author, newest first. Many sites call a reader's feed the \"home timeline\"."],["hydration","Turning a list of IDs into full objects by fetching them from caches."],["k-way merge","Merging k sorted lists with a heap to get the overall top items."],["cursor","An opaque position marker (such as a timestamp and ID) used to fetch the next page."]],
exr:"xd26",
vbest:{y:"Qj4-GruzyDU",t:"Design FB News Feed System Design Interview w/ ex: Meta Senior Manager",c:"Hello Interview",m:"26:12"},
vmore:[["Breakdown: design Facebook's news feed (article)","https://www.hellointerview.com/learn/system-design/problem-breakdowns/fb-news-feed","the written walkthrough, including the celebrity problem and feed caching"],["System design interview walkthrough: design Twitter (video)","https://www.youtube.com/watch?v=Nfa-uUHuFHg","the same fan-out trade-offs on a follow graph with timelines and search"]]});

MORE({id:"hld.youtube",
hook:{s:`<p>Creators upload around 500 hours of video every minute, and one 4K file can be 20 GB. Viewers on phones, TVs and trains expect playback to start within a second and never freeze, at whatever quality their connection can carry, anywhere in the world.</p>`,
 q:`How do you turn one upload into something every device can stream smoothly, and serve billions of views without melting your own servers?`,
 a:`the upload pipeline (resumable upload to object storage, then a queue-driven graph of jobs: segmenting, parallel transcoding into a bitrate ladder, thumbnails and checks), adaptive bitrate streaming with HLS or DASH manifests, delivery through CDNs, and metadata and view counts kept apart from the video bytes.`},
mcq:[["Why cut a video into segments of a few seconds?",["Each segment is compressed better than one long file","The player can switch quality at the next segment","The viewer can't copy the video, as no file is complete","A browser can only play files of a few megabytes"],1,"The player can change quality every few seconds as the network changes. Segments also transcode in parallel (a two-hour film becomes thousands of independent jobs), and CDNs cache them as ordinary files."],
 ["What should start transcoding after an upload?",["The upload request handler, synchronously, while the creator waits","An \"upload complete\" event on a queue that feeds a pool of worker machines","The CDN","The first viewer pressing play"],1,"Transcoding is slow, bursty and retryable: exactly what queues and workers are for. The video's status moves from processing to ready when the jobs finish."],
 ["How does adaptive bitrate streaming choose the quality?",["The server tests the connection once, before playback starts","The player picks it for each segment from speed and buffer","The CDN picks it for each viewer from its own load","The player starts at the highest and steps down after each stall"],1,"The player measures its download speed (throughput) and how much video it has buffered. The manifest (HLS <code>.m3u8</code> or DASH <code>.mpd</code>) lists the renditions and their segments. A healthy buffer allows a higher rendition; a draining buffer means step down before a stall."],
 ["How should you count views for a video watched a million times an hour?",["Run <code>UPDATE videos SET views = views + 1</code> on every play","Send plays to a stream and write the total once a minute","Lock the video's row, add 1 and unlock it on each play","Keep a count in each browser and add them up later"],1,"One hot row taking a million increments an hour becomes a bottleneck, with or without a lock of your own. Adding up the play events in batches (with some filtering of fake views) gives accurate totals that are seconds to minutes behind."],
 {k:"out",code:R`LADDER = [(2160, 16), (1440, 9), (1080, 5), (720, 2.5), (480, 1), (360, 0.6)]   # (height, Mbit/s)
def renditions(source):
    return [h for h, _ in LADDER if h <= source] or [360]
rate = dict(LADDER)
minutes = 60
mbit = sum(rate[h] for h in renditions(1080)) * minutes * 60
print(renditions(1080), round(mbit / 8 / 1000, 1))      # GB`,a:"[1080, 720, 480, 360] 4.1",why:"Never upscale: a 1080p upload gets the 1080p rung and below. Every rendition is stored, so an hour of video costs about 4 GB across the ladder (9.1 Mbit/s in total), before more codecs (H.264, VP9, AV1) multiply it."},
 {k:"out",code:R`import math
duration, seg = 30, 4                      # seconds
renditions = [1080, 720, 480]
jobs = [(i, r) for i in range(math.ceil(duration / seg)) for r in renditions]
print(len(jobs), jobs[-1])`,a:"24 (7, 480)",why:"30 seconds in 4-second segments is 8 segments (the last one is 2 s, hence the ceiling), times 3 renditions: 24 independent jobs that can run on 24 workers at once."},
 {k:"val",q:"What does <code>pick(ladder, 5000, 3)</code> return?",code:R`def pick(bitrates, throughput_kbps, buffer_s):
    budget = throughput_kbps * (0.5 if buffer_s < 5 else 0.8)
    fit = [b for b in bitrates if b <= budget]
    return fit[-1] if fit else bitrates[0]

ladder = [400, 1200, 3000, 6000]          # kbps`,a:"1200",ev:"pick(ladder, 5000, 3)",why:"With only 3 seconds buffered the player is cautious and spends half the measured 5,000 kbps: 2,500. The highest rung under that is 1,200. With a full buffer the budget would be 4,000 and it would pick 3,000."},
 {k:"pick",q:"Which line should become a message on a queue, so the uploader doesn't wait for slow work?",code:R`def upload(video_id, data):
    db.insert("videos", id=video_id, status="processing")
    blob.put("raw/" + video_id, data)
    for r in (1080, 720, 480):
        transcode(video_id, r)
    db.update("videos", video_id, status="ready")`,o:["line 2","line 3","line 5","line 6"],a:2,why:"Transcoding takes minutes to hours. Publish one job per segment and rendition to a queue and return; workers mark the video ready when all jobs finish. (The bytes themselves should also go straight to storage with a pre-signed URL.)"}],
sum:`<p>The <b>upload path</b> sends the file straight to object storage (resumable, multipart). An event starts a pipeline of jobs on a queue: validate, split into segments, <b>transcode</b> each segment into a <b>bitrate ladder</b> (for example 240p–4K) in several codecs, make thumbnails and captions, run moderation and copyright checks, then write the HLS/DASH <b>manifests</b> and mark the video ready. Metadata (title, owner, status) lives in a database; video bytes never do.</p><p>The <b>playback path</b> serves manifests and segments from <b>CDNs</b> close to viewers, with popular videos pre-positioned at the edge. The player uses <b>adaptive bitrate</b> streaming: it measures throughput and buffer and picks each next segment's quality, trading sharpness against stalls. View counts and watch events flow through a stream and are aggregated in batches; recommendations are a separate system fed by those events.</p>`,
gl:[["transcoding","Re-encoding a video into other resolutions, bitrates or codecs."],["bitrate ladder","The set of renditions (resolution and bitrate pairs) produced for each video."],["segment","A few seconds of video stored as its own file, the unit of streaming and caching."],["HLS / DASH","The standard adaptive streaming formats: a manifest listing renditions and their segments."],["adaptive bitrate (ABR)","The player choosing each segment's quality from measured throughput and buffer."],["rebuffering","Playback stopping because the buffer ran empty."],["CDN","Edge servers worldwide that cache and serve segments close to viewers."]],
exr:"xd27",
vbest:{y:"IUrQ5_g3XKs",t:"System Design Interview: Design YouTube",c:"Hello Interview",m:"42:39"},
vmore:[["Breakdown: design YouTube (article)","https://www.hellointerview.com/learn/system-design/problem-breakdowns/youtube","the written walkthrough: uploads, transcoding, adaptive streaming and scale"]]});

MORE({id:"hld.uber",
hook:{s:`<p>A rider taps "Request". Within a couple of seconds the app must find the best available driver nearby, out of millions of drivers worldwide who each send a GPS position every 4 seconds (well over a million updates a second), offer them the trip, and make sure the same driver isn't being offered to the rider standing next door.</p>`,
 q:`How do you store locations that change every few seconds, find nearby drivers quickly, and match riders to drivers without double-booking anyone?`,
 a:`the ride-hailing design: an in-memory geospatial index (grid cells, geohash, H3 or S2) fed by location updates, searching the rider's cell and its neighbours, ranking by ETA, reserving a driver atomically during dispatch, the trip state machine, and surge pricing per zone.`},
mcq:[["Where should live driver locations, updated every 4 seconds, be kept?",["In the trips database, with an index on the location","In an in-memory geo index that is sharded by region","In object storage, with one file for every driver and day","In a cache on each rider's phone, updated every few seconds"],1,"Locations are a firehose of short-lived data: only the latest one matters, and losing a few seconds of it is harmless because the next ping replaces it. Trips and payments are what must be durable."],
 ["Why search the 8 neighbouring cells as well as the rider's own?",["A driver near an edge is listed in several cells","The nearest driver may be just across a cell edge","The index can only return blocks of nine cells","Drivers in other cells would wait too long for a trip"],1,"Cell edges are arbitrary lines on the map, and each driver is in exactly one cell. A rider near an edge can be metres from a driver in the next cell and far from everyone in their own. If there are too few candidates, widen the ring of cells."],
 ["Two dispatch servers pick driver d7 for two different riders at the same moment. How do you prevent a double booking?",["Read d7's status first, and reserve it if it says available","Reserve d7 in one atomic step, only if it's still available","Send both offers, and cancel the trip of the second rider later","Let each server wait a random time before it reserves d7"],1,"Compare-and-set on the driver's state (a Redis <code>SET ... NX</code> with an expiry, or a conditional database update) makes the reservation atomic, and the loser moves on to the next driver. Reading first and writing later leaves a gap in which both servers see \"available\". The expiry frees the driver if the offer isn't answered."],
 ["Why rank candidates by ETA instead of straight-line distance?",["The ETA also shows which drivers are free, the distance doesn't","The nearest driver on the map can take longer to arrive","The ETA is cheaper to compute than a distance","The distance changes with each GPS position, the ETA doesn't"],1,"A driver 300 m away across a river can take longer than one 1 km away on the same road. Straight-line distance is a fast filter for candidates; the final ranking uses road-network travel times with live traffic. Whether a driver is free is a separate check."],
 {k:"out",code:R`import math
def cell(lat, lon, size=0.001):
    return math.floor(lat / size), math.floor(lon / size)
print(cell(1.2975, 7.7595), cell(-0.0005, 0.0005))`,a:"(1297, 7759) (-1, 0)",why:"A grid index files each driver under the cell containing them (here squares of about 100 m). <code>math.floor</code>, not <code>int</code>, keeps negative coordinates in the right cell: <code>int(-0.5)</code> is 0, which would merge two cells."},
 {k:"out",code:R`def surge(requests, drivers):
    out = {}
    for z, r in requests.items():
        ratio = r / max(drivers.get(z, 0), 1)
        out[z] = 1.0 if ratio <= 1 else round(min(3.0, 1 + 0.5 * (ratio - 1)), 1)
    return out
print(surge({"centre": 32, "airport": 50, "suburb": 4}, {"centre": 20, "airport": 10, "suburb": 8}))`,a:"{'centre': 1.3, 'airport': 3.0, 'suburb': 1.0}",why:"Surge compares demand with supply per zone: 32 requests for 20 drivers gives 1.3×, the airport's 5:1 ratio hits the 3× cap, and the suburb has spare drivers. Higher prices damp demand and pull drivers towards busy zones."},
 {k:"val",q:"How many of the three reservations succeed?",code:R`status = {"d1": "available", "d2": "available"}

def reserve(driver, trip):
    if status[driver] != "available":
        return False
    status[driver] = "trip:" + trip
    return True

results = [reserve("d1", "t1"), reserve("d1", "t2"), reserve("d2", "t2")]`,a:"2",ev:"sum(results)",why:"The second request for d1 finds it already on t1 and fails, so trip t2 falls back to d2. In a real system the check and the write must be one atomic operation in the shared store."},
 {k:"pick",q:"Which line makes the search miss drivers in the cells to the east and west?",code:R`def nearby(grid, lat, lon):
    cx, cy = cell(lat, lon)
    found = set()
    for dx in (-1, 0, 1):
        for dy in (0,):
            found |= grid.get((cx + dx, cy + dy), set())
    return sorted(found)`,o:["line 2","line 4","line 5","line 6"],a:2,why:"Only the column of cells with the same longitude index is searched: 3 cells instead of 9. Both offsets need <code>(-1, 0, 1)</code>."}],
sum:`<p>Drivers send their position every few seconds to a <b>location service</b> that keeps only the latest position in an <b>in-memory geospatial index</b>: grid cells, geohashes, or hexagonal H3 / spherical S2 cells, sharded by region. A ride request looks up the rider's cell and its neighbours (widening if needed), filters to available drivers, and ranks them by ETA from a routing service with live traffic.</p><p><b>Dispatch</b> offers the trip to one driver at a time (or a few) with a timeout, reserving the driver <b>atomically</b> so they can't be given two trips. A durable <b>trip service</b> runs the state machine (requested → accepted → arrived → in progress → completed) and feeds payments and notifications. <b>Surge pricing</b> compares demand with supply per zone, and batch matching over a short window can beat greedy nearest-driver matching.</p>`,
gl:[["geospatial index","A structure that finds points near a location quickly, such as a grid, geohash or quadtree."],["geohash","A string encoding of a location in which nearby places share prefixes."],["H3 / S2","Global cell systems (hexagons, and squares on a sphere) used to bucket locations."],["dispatch","Choosing a driver for a ride request and offering them the trip."],["ETA","Estimated time of arrival, computed on the road network with traffic."],["surge pricing","Raising prices in a zone when demand exceeds the available drivers."],["compare-and-set","An atomic update that succeeds only if the value is still what you expect."]],
exr:"xd28",
vbest:{y:"lsKU38RKQSo",t:"Design Uber w/ a Ex-Meta Staff Engineer: System Design Interview breakdown",c:"Hello Interview",m:"1:03:05"},
vmore:[["Breakdown: design Uber (article)","https://www.hellointerview.com/learn/system-design/problem-breakdowns/uber","the written walkthrough: location updates, proximity search and consistent matching"],["Redis deep dive (article)","https://www.hellointerview.com/learn/system-design/deep-dives/redis","geospatial indexes, atomic operations and locks with expiry in Redis"]]});

MORE({id:"hld.notification",
hook:{s:`<p>Your company sends password-reset codes, order updates and weekly marketing emails. On Monday a 20-million-email campaign is queued, and for the next hour one-time login codes arrive 40 minutes late. A provider outage triggers retries that send some users the same push notification five times, and someone who turned marketing off still gets a promotion at 3 a.m.</p>`,
 q:`How do you send huge volumes over email, SMS and push without delaying urgent messages, spamming users, or losing messages when providers fail?`,
 a:`the notification pipeline: an API that validates and deduplicates, checks of preferences, quiet hours and rate limits, templates, separate queues per channel and priority, workers that call providers with retries, backoff, failover and dead-letter queues, and delivery tracking.`},
mcq:[["Why give one-time login codes their own queue and workers?",["So that a code can't reach the user twice","So that a marketing backlog can't delay them","So that they still go out while the provider is down","So that they're sent in the order they were requested"],1,"With one shared queue, an urgent message waits behind everything that was queued before it. With a queue and workers per priority, each one empties at its own speed. Duplicates are the job of a deduplication key, and an outage calls for a second provider, not a second queue."],
 ["A worker crashes after the provider accepted a push but before marking it sent, so the message is redelivered. What prevents a duplicate?",["A longer wait before the queue redelivers the message","An idempotency key that the provider receives with every attempt","A check of the message's status before each attempt","A database transaction around the push and the status update"],1,"Queues deliver at least once, so a repeat must be harmless. A provider that supports such keys drops the second push; if yours doesn't, keep the gap between sending and recording as small as possible. Your own status can't help here, because the crash came before it was written, and no transaction can take back a push that has been sent."],
 ["Where should user preferences (marketing opt-out, quiet hours, channel choice) be enforced?",["In each service that wants to notify a user, before it does so","In the notification service, which every message passes through","In the app on the user's phone, which hides unwanted messages","At each channel's provider, which gets a list of opted-out users"],1,"That's one place to get right, and a new team that sends notifications can't forget the checks. The service checks before it queues a message and, because a lot can change in between, once more right before sending. A provider only knows its own channel, and an app can't hide an email or an SMS. Security notices may override some preferences."],
 ["A message has failed at the provider five times. What should happen?",["Put it back at the end of the queue until it goes through","Move it to a dead-letter queue, where somebody can look into it","Delete it, so that it can't hold up the other messages","Move it to the high-priority queue, so that it's tried sooner"],1,"Retries with exponential backoff handle temporary failures. A dead-letter queue catches the permanent ones, such as an invalid device token or a bad address: they stop taking up the workers' time, an alert tells the team, and nothing disappears without a trace."],
 {k:"out",code:R`def schedule(base, cap, max_attempts):
    t, times = 0, []
    for attempt in range(1, max_attempts + 1):
        times.append(t)
        t += min(cap, base * 2 ** (attempt - 1))
    return times
print(schedule(1, 10, 6))`,a:"[0, 1, 3, 7, 15, 25]",why:"Waits double (1, 2, 4, 8 seconds) until the cap holds them at 10. Backing off gives a struggling provider room to recover; adding jitter spreads retries from many workers."},
 {k:"out",code:R`def is_quiet(hour, start, end):
    if start == end:
        return False
    if start < end:
        return start <= hour < end
    return hour >= start or hour < end
print([h for h in range(24) if is_quiet(h, 22, 7)])`,a:"[0, 1, 2, 3, 4, 5, 6, 22, 23]",why:"A window from 22:00 to 07:00 crosses midnight, so it's \"after 22 <b>or</b> before 7\". Non-urgent messages in that window wait until it ends, in the user's own time zone."},
 {k:"val",q:"How many notifications are sent with a 60-second window, <code>len(dedupe(events, 60))</code>?",code:R`def dedupe(events, window):
    last, kept = {}, []
    for t, user, kind in events:
        if (user, kind) in last and t - last[(user, kind)] < window:
            continue
        last[(user, kind)] = t
        kept.append((t, user, kind))
    return kept

events = [(0, "ann", "like"), (30, "ann", "like"), (90, "ann", "like"), (95, "bo", "like")]`,a:"3",ev:"len(dedupe(events, 60))",why:"The like at 30 s comes too soon after the one at 0 and is dropped; 90 s is far enough; bo's is a different user. Real systems often fold the dropped ones into a digest (\"ann and 3 others liked…\")."},
 {k:"pick",q:"Login codes go in the \"critical\" queue. Which line makes them wait behind marketing?",code:R`def next_message(queues):
    for priority in ("marketing", "transactional", "critical"):
        if queues[priority]:
            return queues[priority].pop(0)
    return None`,o:["line 1","line 2","line 3","line 4"],a:1,why:"The queues are checked in the wrong order, so critical messages only go out when marketing is empty. Check critical first; better still, give each priority its own workers so low priorities aren't starved either."}],
sum:`<p>Producers call a <b>notification service</b> (or publish events) instead of talking to providers directly. The service validates the request, <b>deduplicates</b> by an idempotency key, applies <b>user preferences</b>, quiet hours and per-user rate limits (and checks them once more right before sending), and puts the message on a <b>queue per channel and priority</b>, so a marketing blast never delays a login code and a slow SMS provider never delays push.</p><p>Channel <b>workers</b> render the template and call the providers (APNs, FCM, SMS gateways, email services) with timeouts, <b>retries with exponential backoff</b>, circuit breakers and <b>failover</b> to a second provider, and park permanent failures in a <b>dead-letter queue</b>. Delivery status (sent, delivered, opened, bounced) flows back for analytics and for cleaning up invalid tokens and addresses. Big broadcasts are split into batches and spread over time.</p>`,
gl:[["channel","A delivery medium: push, SMS, email or in-app."],["provider","An external service that delivers on a channel, such as APNs, FCM or an SMS gateway."],["priority queue","Separate queues (and workers) per urgency so urgent messages never wait behind bulk ones."],["idempotency key","A unique ID per notification used to drop duplicate sends."],["dead-letter queue (DLQ)","Where messages go after their retries are exhausted."],["quiet hours","A per-user window when non-urgent notifications are held back."],["digest","Several notifications combined into one summary message."]],
exr:"xd29",
vbest:{y:"bBTPZ9NdSk8",t:"System Design Interview - Notification Service",c:"System Design Interview",m:"25:11"},
vmore:[["Distributed message queue (video)","https://www.youtube.com/watch?v=iJLL-KPqBpM","the queue service a notification pipeline is built on, from the same channel"],["System design interview: step by step guide (video)","https://www.youtube.com/watch?v=bUHFg8CZFws","the channel's full method for approaching any design question"]]});

MORE({id:"hld.crawler",
hook:{s:`<p>You need to crawl a billion pages a month for a search index, about 400 pages a second. A naive loop fetches the same page again and again through slightly different URLs, hammers small sites until they block you, falls into an online calendar whose "next month" link never ends, and soon its set of seen URLs no longer fits in memory.</p>`,
 q:`How do you crawl the web quickly but politely, never fetch the same thing twice, and stay out of traps?`,
 a:`the crawler loop (frontier → fetch → parse → normalise → seen filter → frontier), per-host queues and robots.txt for politeness, URL normalisation and Bloom filters for deduplication, content fingerprints, limits against crawl traps, and splitting the work by host.`},
mcq:[["Why keep a separate queue per host?",["To notice when two URLs of a site lead to the same page","To send each site one request at a time instead of many","To finish one site completely before the next one is started","To fetch one site over many connections at the same time"],1,"This is politeness: each site sees a gentle trickle of requests, while hundreds of fetchers working on thousands of other hosts keep the throughput high. Two URLs for the same page are found by normalising URLs and comparing fingerprints."],
 ["What's a memory-efficient way to remember billions of seen URLs?",["A hash set that keeps the full text of each URL","A Bloom filter, which may skip a new page once in a while","An LRU cache that keeps the URLs it has seen most recently","A HyperLogLog, which needs only a few kilobytes of memory"],1,"With a 1% false-positive rate, a Bloom filter needs about 10 bits per URL: roughly 1.2 GB for a billion URLs, versus tens of gigabytes for the full text. A cache forgets old URLs, so they'd be fetched again. A HyperLogLog only counts different URLs: it can't say whether it has seen this one. If you need it exact, use a sharded key-value set."],
 ["An online calendar has a \"next month\" link on every page. How does a crawler avoid crawling it forever?",["It remembers the URLs it has seen and skips them from then on","It limits the depth and the number of pages per site","It waits a few seconds between two requests to the same site","It crawls breadth-first, so near pages come before distant ones"],1,"A crawl trap is an endless set of different URLs: calendars, session ids in URLs, sorting parameters. Each one is new, so the list of seen URLs doesn't help, and pauses only slow the crawler down. Limits, and rules for URL patterns, keep one site from eating the crawl budget."],
 ["How do you split crawling across 100 machines?",["By a hash of the full URL, so that the pages spread evenly","By a hash of the host, so that each site has one machine","By link depth, so that each machine crawls one level","By start page, so that each machine follows its own links"],1,"The machine that owns a host keeps its queue and its robots.txt, so politeness is a local decision, and links to other hosts are passed on to their owners. With a hash of the full URL, many machines would hit the same site at once. With separate start pages, all of them would soon reach the same popular sites."],
 {k:"out",code:R`def allowed(path, rules):
    matches = [(len(p), kind == "Allow") for kind, p in rules if p and path.startswith(p)]
    return max(matches)[1] if matches else True

rules = [("Disallow", "/private"), ("Allow", "/private/press"), ("Disallow", "/tmp")]
print([allowed(p, rules) for p in ["/", "/private/x", "/private/press/2024", "/tmpfile"]])`,a:"[True, False, True, False]",why:"In robots.txt the longest matching rule wins, so the Allow for <code>/private/press</code> beats the shorter Disallow. Rules are plain prefixes: <code>/tmp</code> also blocks <code>/tmpfile</code>."},
 {k:"out",code:R`from urllib.parse import urlsplit, urlunsplit
def normalize(url):
    p = urlsplit(url)
    host = (p.hostname or "").lower()
    if p.port and p.port != {"http": 80, "https": 443}.get(p.scheme):
        host += ":%d" % p.port
    return urlunsplit((p.scheme.lower(), host, p.path or "/", p.query, ""))

urls = ["HTTP://Example.com:80/a#top", "http://example.com/a", "http://example.com:8080/a"]
print(len({normalize(u) for u in urls}))`,a:"2",why:"The first two are the same page once the scheme and host are lower-cased, the default port is dropped and the fragment (never sent to the server) removed. Port 8080 is a different server, so it stays distinct."},
 {k:"val",q:"How many pages does <code>crawl(\"A\", 10)</code> fetch?",code:R`from collections import deque
links = {"A": ["B", "C"], "B": ["C", "D"], "C": ["A"], "D": []}

def crawl(start, max_pages):
    q, seen, out = deque([start]), {start}, []
    while q and len(out) < max_pages:
        url = q.popleft(); out.append(url)
        for nxt in links[url]:
            if nxt not in seen:
                seen.add(nxt); q.append(nxt)
    return out`,a:"4",ev:"len(crawl('A', 10))",why:"Breadth-first search with a seen set fetches each page once, even though C links back to A and both A and B link to C. Marking URLs as seen when they're queued (not when fetched) keeps duplicates out of the frontier."},
 {k:"pick",q:"Pages link to each other in cycles. Which line should first check, and record, whether a URL has been seen?",code:R`def crawl(start, links, max_pages):
    queue, out = [start], []
    while queue and len(out) < max_pages:
        url = queue.pop(0)
        out.append(url)
        for nxt in links.get(url, []):
            queue.append(nxt)
    return out`,o:["line 2","line 4","line 5","line 7"],a:3,why:"Without a seen set every cycle is fetched again and again, until max_pages is used up on duplicates. Guard the append: <code>if nxt not in seen: seen.add(nxt); queue.append(nxt)</code>."}],
sum:`<p>A crawler is breadth-first search over the web. The <b>URL frontier</b> holds URLs to fetch, ordered by priority, with <b>per-host queues</b> so each site is fetched one request at a time with a delay, honouring <b>robots.txt</b>. Fetchers (asynchronous I/O, a DNS cache) download pages into object storage; parsers extract links, which are <b>normalised</b> (case, default ports, fragments, tracking parameters) and checked against a <b>seen-URL filter</b> (a Bloom filter or sharded set) before entering the frontier.</p><p>Content is deduplicated too: an exact fingerprint (a hash of normalised text) or SimHash for near-duplicates. Depth limits, per-host caps and URL rules stop <b>crawl traps</b>. To scale, partition by host across machines, store pages in object storage, and schedule recrawls by how often each page changes.</p>`,
gl:[["URL frontier","The prioritised set of URLs waiting to be crawled."],["politeness","Limiting the request rate per host, one connection at a time with delays."],["robots.txt","A site's file of rules saying which paths crawlers may fetch."],["URL normalisation","Rewriting equivalent URLs into one canonical form."],["Bloom filter","A compact probabilistic set with no false negatives and rare false positives."],["crawl trap","A site structure that generates endless distinct URLs."],["content fingerprint","A hash of a page's normalised content used to detect duplicates."]],
exr:"xd30",
vbest:{y:"krsuaUp__pM",t:"Design a Web Crawler System Design Interview w/ a Ex-Meta Staff Engineer",c:"Hello Interview",m:"1:05:04"},
vmore:[["Breakdown: design a web crawler (article)","https://www.hellointerview.com/learn/system-design/problem-breakdowns/web-crawler","the written walkthrough: frontier, politeness, deduplication and fault tolerance"]]});

MORE({id:"hld.typeahead",
hook:{s:`<p>A search box suggests completions as you type, and the list has to appear before your next keystroke: about 100 milliseconds, network included. A large search engine sees hundreds of thousands of keystrokes a second. Scanning billions of logged queries for the ones that start with "pyth" on every keystroke can't come anywhere close.</p>`,
 q:`How do you return the best completions for any prefix in a few milliseconds?`,
 a:`a trie (or prefix → list map) that stores the top k completions at every node, built offline from aggregated query logs with time decay, served from memory and sharded by prefix, plus client debouncing and caching so most keystrokes never reach the server.`},
mcq:[["Why store the top k completions at every trie node?",["So that the trie needs fewer nodes and less memory","So that a lookup doesn't have to search the whole subtree below","So that a new query appears in the suggestions at once","So that a prefix with a typo still finds the right queries"],1,"Walking a prefix of length L costs O(L) and the answer is already waiting at the node. The price is memory (k entries per node) and rebuild work, which an offline job pays instead of every request."],
 ["Where should suggestion counts come from?",["The past queries, searched again on each keystroke","The query logs, counted offline over a time window","The web pages, counted by how often they use a phrase","The user's own searches, stored in their browser"],1,"Past searches predict future ones. A job counts the queries of a time window (older ones weigh less), filters out spam and offensive terms, and rebuilds the suggestion data regularly. How often a phrase appears on web pages says little about how often people search for it."],
 ["A breaking news story makes a new query explode. How does it reach the suggestions within minutes?",["The whole trie is rebuilt from the full logs once a minute","Counts from the last few minutes are blended in at serving time","A stronger time decay makes old queries fade from the daily trie","A shorter cache time lets browsers fetch the list more often"],1,"The big trie is rebuilt slowly, say once a day, so decay or shorter caching can't bring in a query it doesn't know yet. A stream job counts the last few minutes, and its fast-rising queries are blended with the trie's list when it's served. Rebuilding everything each minute would cost far too much."],
 ["The suggestion data no longer fits on one machine. How do you split it?",["By a hash of the whole query, so that the load is even","By ranges of prefixes, so that one shard answers a lookup","By user, so that each person's suggestions are in one place","By query length, so that short queries are answered first"],1,"All completions of a prefix should be on one shard. With a hash of the whole query they'd be spread over all of them. Traffic per first letter is very uneven (far more queries start with \"s\" than with \"x\"), so the ranges follow the observed load, not the alphabet."],
 {k:"out",code:R`import heapq
def build(counts, k=2):
    top = {}
    for q, c in counts.items():
        for i in range(1, len(q) + 1):
            p = q[:i]
            top[p] = heapq.nlargest(k, top.get(p, []) + [(c, q)])
    return top

top = build({"sys design": 900, "syntax": 450, "systemd": 350, "synonym": 200})
print([q for _, q in top["sy"]], [q for _, q in top["syn"]])`,a:"['sys design', 'syntax'] ['syntax', 'synonym']",why:"Every prefix of every query keeps only its best k entries, so serving is a single dictionary lookup. This prefix → top-k map is exactly what gets loaded into a key-value store such as Redis when a trie is not used."},
 {k:"out",code:R`def sends(times, wait):
    out = []
    for i, t in enumerate(times):
        if i == len(times) - 1 or times[i + 1] - t >= wait:
            out.append(t + wait)
    return out

keys = [0, 80, 150, 600, 700, 760]      # ms at which keys were pressed
print(sends(keys, 300))`,a:"[450, 1060]",why:"Debouncing sends a request only after a pause of <code>wait</code> ms. Six keystrokes become two requests: one after the pause at 150 ms, one after the last key. Fewer requests also means the server isn't asked for prefixes the user has already typed past."},
 {k:"val",q:"On day 14, which query scores higher, and with what score?",code:R`def score(searches, now, half_life=7):
    s = {}
    for q, day in searches:
        s[q] = s.get(q, 0) + 0.5 ** ((now - day) / half_life)
    return s

log = [("old hit", 0)] * 8 + [("new hit", 14)] * 3`,a:"('new hit', 3.0)",ev:"max(score(log, 14).items(), key=lambda kv: kv[1])",why:"Each search's weight halves every 7 days. The 8 old searches are two half-lives old, worth 0.25 each (2.0 in total); the 3 searches from today are worth 1 each. Decay lets suggestions follow what people search now."},
 {k:"pick",q:"Typing a prefix nobody has ever searched for (\"xq\") still returns suggestions. Which line is wrong?",code:R`def suggest(root, prefix):
    node = root
    for ch in prefix:
        node = node["kids"].get(ch, root)
    return node["top"]`,o:["line 2","line 3","line 4","line 5"],a:2,why:"Falling back to the root on a missing child silently restarts the walk, so an unknown prefix returns the root's (most popular overall) suggestions. A missing child means no query has this prefix: return <code>[]</code>."}],
sum:`<p>Autocomplete is a read-heavy prefix lookup with a tight latency budget. The serving structure is a <b>trie</b> whose every node caches its <b>top k completions</b> (or an equivalent prefix → list map in a key-value store), so answering is a walk of length L, held in memory. The data is built <b>offline</b> from aggregated query logs: counts per query over a window, <b>time decay</b> so old popularity fades, and filters for spam and offensive terms. A near-real-time <b>trending layer</b> covering the last few minutes is blended in at serving time.</p><p>Latency comes from avoiding work: the client <b>debounces</b> keystrokes and caches results, popular prefixes are cached at the edge, and the service is <b>sharded by prefix range</b> chosen from traffic. Personalisation (your own recent searches) is merged on top of the global list. Never query the main search index per keystroke.</p>`,
gl:[["trie","A tree of characters in which each path from the root spells a prefix."],["top-k cache","The best k completions stored at each prefix node, so lookups do no searching."],["debounce","Sending a request only after the user pauses typing for a set time."],["time decay","Weighting recent searches more than old ones, for example halving a search's weight every week."],["trending layer","A short-window count of fast-rising queries merged with the main suggestions."],["prefix sharding","Splitting the suggestion data across machines by ranges of prefixes."]],
exr:"xd31",
vbest:{y:"us0qySiUsGU",t:"System design : Design Autocomplete or Typeahead Suggestions for Google search",c:"Tushar Roy - Coding Made Simple",m:"19:42"},
vmore:[["Trie data structure","https://www.youtube.com/watch?v=AXjmTQ8LEoI","the structure behind autocomplete: insert, search and prefix lookups, step by step"]]});

MORE({id:"hld.dropbox",
hook:{s:`<p>A designer saves a 2 GB video project after changing a few seconds of it. If the sync client re-uploaded the whole file on every save, one afternoon of work would push tens of gigabytes over a home connection, and the copies on her laptop and her phone would rarely match. Meanwhile she also edited the same file on a plane, offline.</p>`,
 q:`How does a sync service move only what changed, and keep every device consistent?`,
 a:`splitting files into chunks named by their content hash, uploading only chunks the server lacks, keeping file metadata (versions and chunk lists) in a database separate from blob storage, notifying devices of changes, and resolving offline edits with a three-way comparison and conflicted copies.`},
mcq:[["Why name chunks by the hash of their content?",["The hash encrypts the content before it is sent to the server","Identical content gets the same name and is stored once","The name shows which file a chunk belongs to and at which place","A damaged chunk can be rebuilt from its hash"],1,"If the server already has a chunk with that hash, nobody uploads it again, whether it came from an older version or from another user's copy. Comparing hashes also shows which chunks changed. A hash can't hide or restore content. One chunk can be part of many files, so each file's metadata lists its chunks in order."],
 ["Why keep file metadata in a database, separate from the chunk blobs?",["A database can't hold binary data, so the chunks must go elsewhere","Metadata needs transactions, chunks need cheap bulk storage","Metadata rarely changes, while chunks are updated all the time","Metadata has to be encrypted, and object storage can't do that"],1,"Path, version and chunk list must change together and be found quickly, which is a database's job. The chunks live in object storage and never change, so they can be cached and deduplicated freely. A database could hold binary data too, but at a much higher price."],
 ["Inserting one byte at the start of a file changes every fixed-size chunk. What fixes this?",["Smaller chunks, so that a change affects fewer bytes","Cut points that depend on the content, so that they move with it","A hash of the whole file, which shows whether it has changed","A three-way merge of the old, the new and the server's version"],1,"This is content-defined chunking: a rolling hash over the last few bytes decides where to cut. An insert then changes only the chunk it lands in (and maybe its neighbour), and every later chunk keeps its content and its hash. With a fixed size, smaller chunks would all shift as well."],
 ["How does a laptop learn that a file changed on the phone?",["It downloads the folder every few minutes and compares it","The sync service tells it that there's something new","The phone sends the changed chunks straight to the laptop","The server sends the whole new file to all the devices"],1,"Over a long poll or a WebSocket it only hears \"something changed\". It then pulls the new metadata since its cursor and downloads just the chunks it lacks. That also works after days offline, when a direct message from the phone would have been missed."],
 {k:"out",code:R`import hashlib
def chunks(data, size=4):
    return [hashlib.sha256(data[i:i + size].encode()).hexdigest()[:6]
            for i in range(0, len(data), size)]

old = chunks("the quick brown fox")
new = chunks("the quick brawn fox")
print(len(new), [i for i, h in enumerate(new) if h != old[i]])`,a:"5 [3]",why:"The 19 characters form 5 chunks; the edited letter sits at index 12, inside chunk 3 (characters 12–15), so only that chunk's hash changes and only it is uploaded."},
 {k:"out",code:R`def action(base, local, remote):
    if local == remote:
        return "nothing"
    if local == base:
        return "download"
    if remote == base:
        return "upload"
    return "conflict"

cases = [("a", "a", "b"), ("a", "c", "a"), ("a", "c", "d"), ("a", "e", "e")]
print([action(*c) for c in cases])`,a:"['download', 'upload', 'conflict', 'nothing']",why:"Three-way sync compares both sides with the last synced state (base). Only one side changed: copy it across. Both changed differently: a conflict. Both changed to the same thing: nothing to do."},
 {k:"val",q:"What are <code>(a, b, c)</code>, the number of chunks each upload sends?",code:R`store = set()
def upload(chunk_hashes):
    sent = 0
    for h in chunk_hashes:
        if h not in store:
            store.add(h)
            sent += 1
    return sent

a = upload(["h1", "h2", "h3", "h4"])
b = upload(["h1", "h2", "h5", "h4"])
c = upload(["h6", "h6", "h1"])`,a:"(4, 1, 1)",ev:"(a, b, c)",why:"The second version shares three chunks with the first, so only h5 travels. The third file repeats h6 internally and reuses h1 from another file: deduplication works within a file, across versions and across users."},
 {k:"pick",q:"Two devices both edited version 3 offline. The second upload silently overwrites the first. Which line is the bug?",code:R`def upload(server, base_version, content):
    if base_version > server["version"]:
        return "rejected"
    server["version"] += 1
    server["content"] = content
    return "ok"`,o:["line 2","line 3","line 4","line 5"],a:0,why:"After the first upload the server is at version 4, and the second device's base of 3 passes the <code>&gt;</code> test. Accept only when <code>base_version == server[\"version\"]</code>; anything else is a conflict, kept as a conflicted copy rather than lost."}],
sum:`<p>File sync splits each file into <b>chunks</b> (fixed 4 MB, or <b>content-defined</b> so inserts don't shift every boundary) named by their <b>content hash</b>. The client asks which hashes the server lacks and uploads only those, which gives <b>deduplication</b> across versions and users. A <b>metadata service</b> stores each file's path, version and chunk list in a transactional database; the chunks live in object storage.</p><p>Devices hold a cursor into the change log. A <b>notification</b> (long poll or WebSocket) tells them a folder changed; they pull the changes since their cursor and download only missing chunks. Uploads carry the base version they started from: if the server has moved on, the edit is a <b>conflict</b>, detected with a three-way comparison against the last synced state and saved as a <b>conflicted copy</b> so no one's work is lost.</p>`,
gl:[["chunk","A piece of a file that is stored, hashed and transferred on its own."],["content hash","A hash of a chunk's bytes, used as its name: same content, same name."],["deduplication","Storing and sending identical chunks only once."],["content-defined chunking","Choosing chunk boundaries from a rolling hash of the content, so edits shift few boundaries."],["metadata service","The database of file paths, versions and chunk lists, separate from chunk storage."],["three-way merge","Comparing local and remote states with the last synced base to see who changed what."],["conflicted copy","A second file saved when two edits clash, instead of overwriting one."]],
exr:"xd32",
vbest:{y:"_UZ1ngy-kOI",t:"Design Dropbox or Google Drive w/ a Ex-Meta Staff Engineer System Design Interview",c:"Hello Interview",m:"58:08"},
vmore:[["Breakdown: design Dropbox (article)","https://www.hellointerview.com/learn/system-design/problem-breakdowns/dropbox","the written walkthrough: pre-signed uploads, chunking, metadata and sync"]]});

MORE({id:"hld.ticketmaster",
hook:{s:`<p>A stadium tour goes on sale at 10:00. Millions of fans are waiting for 50,000 seats, and in the first minute the booking service gets more traffic than it sees in a normal month. Two fans who click seat A7 in the same millisecond must not both pay for it, and a fan who walks away halfway through checkout must not keep their seats locked forever.</p>`,
 q:`How do you sell scarce seats to a flash crowd fairly, without ever selling one twice?`,
 a:`seat holds with a time limit, then payment and confirmation; atomic conditional updates so checking and taking a seat are one step; a virtual waiting room that admits users at the rate the system can handle; caches for the read-only event data; and idempotent payments.`},
mcq:[["What stops two buyers from both booking seat A7?",["A check that the seat is free, made just before the update","An atomic update that takes the seat if it's still free","A seat map that is reloaded once a second for all the buyers","A waiting room that limits how many people can shop at once"],1,"<code>UPDATE seats SET status = 'held' WHERE id = 'A7' AND status = 'free'</code> checks and sets in one step: one buyer changes the row, the other sees 0 rows updated and is told the seat is gone. If you check first and write later, both can read \"free\". Locking the row works as well."],
 ["Why hold seats for a few minutes before payment, instead of selling them at the click?",["Two people may click at once, and the hold decides between them later","Paying may take minutes, and an unpaid hold runs out by itself","The sale can then be written to the database when it's less busy","The payment provider has to confirm that the seat is still free"],1,"The hold has a TTL (a Redis key with an expiry, or a row with an expires_at column). Paid in time, it becomes a sale. If the payment fails or never comes, the seats return to the pool without anyone cleaning up. Who gets the seat is already decided at the click, when the hold is taken."],
 ["What does a virtual waiting room do?",["It holds each user's seats until they've paid or run out of time","It lets users in at a rate that the booking system can handle","It adds servers until the whole crowd can book at the same time","It collects all the orders and books them once the rush is over"],1,"Admission control turns an uncontrollable spike into a steady flow, and first-come order makes it fair. Users see their position in the queue and an estimated wait. Reserving a seat comes later, once they're inside."],
 ["The event page (venue map, prices, description) gets millions of reads. Where should it be served from?",["From the seat database, so that it's correct to the second","From a CDN, as it's read very often but rarely changes","From a WebSocket server, so that every change shows at once","From the booking service, once the waiting room lets you in"],1,"The details of an event may be a few minutes old, so copies near the users can answer nearly all the reads, and nobody needs a push for every change. Only the state of a seat must be exact when somebody takes it, so only that goes to the database."],
 {k:"out",code:R`remaining, seen, sold = 1, {}, 0
ops = [("ana", "read"), ("ben", "read"), ("ana", "write"), ("ben", "write")]
for who, step in ops:
    if step == "read":
        seen[who] = remaining
    elif seen[who] > 0:              # decides on a stale read
        remaining = seen[who] - 1
        sold += 1
print(sold, remaining)`,a:"2 0",why:"Both buyers read 1 before either writes, so both believe a ticket is left: one ticket, two sales. A conditional decrement (<code>... SET n = n - 1 WHERE n &gt; 0</code>) checks the current value, not a stale copy."},
 {k:"out",code:R`holds = {}                       # seat -> (user, expires_at)
def hold(seat, user, now, ttl=600):
    h = holds.get(seat)
    if h and h[1] > now and h[0] != user:
        return False
    holds[seat] = (user, now + ttl)
    return True

print(hold("A7", "ana", 0), hold("A7", "ben", 300),
      hold("A7", "ben", 600), hold("A7", "ana", 700))`,a:"True False True False",why:"Ana's hold lasts until 600. Ben is refused at 300, but at 600 the hold has expired, so he takes the seat until 1200, and now Ana is refused. Expiry is checked when the seat is next requested, with no cleanup job needed."},
 {k:"val",q:"What is <code>r</code>?",code:R`taken = {"A1", "A3"}
def hold_all(seats):
    if any(s in taken for s in seats):
        return False
    taken.update(seats)
    return True

r = [hold_all(["A1", "A2"]), hold_all(["A2", "A4"]), hold_all(["A5", "A6"])]`,a:"[False, True, True]",ev:"r",why:"Holds are all-or-nothing: the first request wanted A1, which was taken, so it held nothing, and A2 was still free for the second request. Holding A2 alone would leave a buyer with half a pair."},
 {k:"pick",q:"A buyer pays 20 minutes after their 10-minute hold expired, when the seats already belong to someone else. Which line should also reject the confirmation?",code:R`def confirm(holds, sold, hold_id, now):
    h = holds.pop(hold_id, None)
    if h is None:
        return False
    seats, expires = h
    sold.update(seats)
    return True`,o:["line 2","line 3","line 5","line 6"],a:1,why:"An expired hold must not be confirmed: <code>if h is None or now &gt;= h[1]: return False</code>. Without the check, the late buyer and the new holder both end up with the same seats."}],
sum:`<p>Ticket booking is a contention problem. Each seat moves <b>free → held → sold</b>. A <b>hold</b> has a TTL covering checkout; taking one is an <b>atomic conditional update</b> (or a lock) so two buyers can never both see \"free\" and take it, and multi-seat holds are all-or-nothing. Confirmation checks the hold is still valid, charges with an <b>idempotency key</b>, and marks the seats sold; expired holds simply become free again.</p><p>The <b>flash crowd</b> is handled in front: a <b>virtual waiting room</b> gives each user a queue position and admits them at the rate the booking service can sustain, which is both protection and fairness. Read-only event data is served from caches and a CDN, seat maps can be slightly stale until checkout, and bots are slowed with per-account limits and verification.</p>`,
gl:[["seat hold","A temporary reservation that expires unless it is confirmed by payment."],["TTL","Time to live: how long a hold or cache entry lasts before it expires."],["conditional update","A write that succeeds only if the row still matches a condition, such as status = 'free'."],["overselling","Selling more tickets than exist, caused by decisions made on stale reads."],["virtual waiting room","A queue in front of the booking system that admits users at a controlled rate."],["admission control","Limiting how many users or requests enter a system at once."]],
exr:"xd33",
vbest:{y:"fhdPyoO6aXI",t:"System Design Interview: Design Ticketmaster w/ a Ex-Meta Staff Engineer",c:"Hello Interview",m:"58:39"},
vmore:[["Breakdown: design Ticketmaster (article)","https://www.hellointerview.com/learn/system-design/problem-breakdowns/ticketmaster","the written walkthrough: holds, distributed locks, the waiting room and search"],
 ["Pattern: dealing with contention","https://www.hellointerview.com/learn/system-design/patterns/dealing-with-contention","locks, optimistic concurrency and reservations when many users want the same thing"]]});

MORE({id:"hld.payment",
hook:{s:`<p>A customer taps Pay. Your server calls the card processor, and 30 seconds later the call times out. Did the charge go through? Retry and you may charge them twice; give up and the shop may ship goods nobody paid for. Payments have to be right every single time, and when your numbers and the bank's disagree you must be able to explain every cent.</p>`,
 q:`How do you build payments that never double-charge, never lose money, and can prove every movement?`,
 a:`idempotency keys on every request, a payment state machine saved before and after each external call, timeouts treated as unknown and resolved by asking the provider, a double-entry ledger of immutable entries in integer cents, deduplicated webhooks, and daily reconciliation with the provider.`},
mcq:[["The call to the card processor timed out. What should you do?",["Start a new charge with a new idempotency key","Check the status, or retry with the same idempotency key","Mark it as failed, and let the customer retry or use another card","Mark it as paid, and correct it later if no money arrives"],1,"A timeout says nothing about whether the charge happened. The same key makes a retry safe (the provider returns the original result), and a status query resolves it without retrying at all."],
 ["Why record money in a double-entry ledger instead of updating a balance column?",["Reading a balance gets faster, as nothing has to be added up","Every balance can be checked against the sum of its entries","Mistakes can be corrected in place, without leaving a trace","Each entry is stored twice, so that one copy survives a crash"],1,"A balance column loses history: after a bug you can't tell what happened. In a ledger each movement is a debit and a matching credit (not a backup copy), so all entries together must sum to zero, and any balance can be worked out again. Entries are never changed: a correction is a new entry."],
 ["Why store amounts as integer cents rather than floats?",["Floats are too small for large amounts, so totals overflow","Floats can't hold most amounts exactly, so totals drift","Floats take up more memory than integers, so the ledger grows","Floats keep only two decimals, so parts of a cent are lost"],1,"0.1 has no exact binary representation, so adding prices as floats accumulates tiny errors that break equality checks and reconciliation. Use integer minor units (or a decimal type)."],
 ["What is reconciliation?",["Asking the provider for the status of a call that timed out","Comparing your records with the provider's settlement report","Checking that the entries of each transaction add up to zero","Returning the stored result when a request is repeated"],1,"Two systems record the same money. Reconciliation finds payments only one side knows about (a lost webhook, a crash mid-flow) and mismatched amounts, which are then investigated and fixed with new ledger entries."],
 {k:"out",code:R`results, charges = {}, []
def charge(key, cents):
    if key not in results:
        charges.append(cents)
        results[key] = "ch%d" % len(charges)
    return results[key]

print(charge("k1", 500), charge("k1", 500), charge("k2", 500), len(charges))`,a:"ch1 ch1 ch2 2",why:"The retry with key k1 returns the stored result without charging again; a new key is a new payment. The client generates the key once per checkout and reuses it on every retry."},
 {k:"out",code:R`total = 0.0
for _ in range(3):
    total += 0.10
cents = sum([10, 10, 10])
print(total == 0.30, cents == 30, round(total, 2) == 0.30)`,a:"False True True",why:"Three float dimes add up to 0.30000000000000004. Rounding hides it here, but across millions of entries such errors make totals disagree with the bank. Integer cents are exact."},
 {k:"val",q:"What are the merchant's balance and the sum of all entries?",code:R`ledger = []
def transfer(src, dst, cents):
    ledger.extend([(src, -cents), (dst, cents)])

def balance(acct):
    return sum(c for a, c in ledger if a == acct)

transfer("customer", "merchant", 10000)
transfer("merchant", "fees", 300)
transfer("merchant", "customer", 2500)      # partial refund`,a:"(7200, 0)",ev:"(balance('merchant'), sum(c for _, c in ledger))",why:"10000 − 300 − 2500 = 7200. Every transfer adds a −x and a +x entry, so the whole ledger always sums to zero: if it doesn't, money was created or lost by a bug."},
 {k:"pick",q:"A late \"authorized\" webhook arrives after \"captured\" and moves the payment backwards. Which line should compare RANK values first?",code:R`RANK = {"created": 0, "authorized": 1, "captured": 2, "refunded": 3}
def on_webhook(status, seen, event_id, pid, typ):
    if event_id in seen:
        return
    seen.add(event_id)
    status[pid] = typ`,o:["line 3","line 4","line 5","line 6"],a:3,why:"Webhooks arrive late, out of order and twice. Duplicates are already skipped by event id, but the status must only move forward: <code>if RANK[typ] &gt; RANK.get(status.get(pid), -1): status[pid] = typ</code>."}],
sum:`<p>Payments value correctness over speed. Every request carries an <b>idempotency key</b> so retries return the original result instead of charging again. Each payment follows a <b>state machine</b> (created → authorised → captured → refunded or failed) that is saved before and after every external call, so a crash can resume. A timeout is an <b>unknown outcome</b>: query the provider, or retry with the same key; never charge again with a new one.</p><p>Money moves in a <b>double-entry ledger</b>: each movement is a debit and a matching credit, amounts are <b>integer cents</b>, entries are immutable and corrections are new entries, so all entries sum to zero and every balance can be rebuilt. Provider <b>webhooks</b> are verified, deduplicated by event id and applied only forward. Nightly <b>reconciliation</b> against the provider's settlement report finds payments that only one side knows and amounts that differ. It can't see money that you booked to the wrong account of your own; for that you check the ledger itself.</p>`,
gl:[["idempotency key","A unique id sent with a request so repeating it has no extra effect."],["state machine","The fixed set of payment states and allowed transitions, saved at each step."],["double-entry ledger","A record in which every movement is a debit and a matching credit."],["minor units","Amounts stored as whole cents (or the currency's smallest unit) instead of floats."],["webhook","A callback from the provider announcing an event, such as a captured charge."],["reconciliation","Comparing your records with the provider's report to find differences."],["unknown outcome","A call that timed out: it may or may not have taken effect."]],
exr:"xd34",
vbest:{y:"m6DtqSb1BDM",t:"Build a robust Payments service using Idempotency Keys",c:"Arpit Bhayani",m:"16:36"},
vmore:[["Designing idempotent API endpoints for payments at Stripe","https://www.youtube.com/watch?v=J2IcD9FZvZU","how Stripe stores keys, locks requests and replays results"],
 ["Arpit Bhayani's blog","https://arpitbhayani.me/blogs","long-form essays on databases and distributed systems internals"]]});

MORE({id:"hld.leaderboard",
hook:{s:`<p>A mobile game has 50 million players. After every match the app shows the global top 10 and "you are #1,284,553". Running ORDER BY score over 50 million rows for every finished match would melt the database. A harder cousin follows in interviews: which 10 videos were watched most in the last hour, out of billions of views?</p>`,
 q:`How do you keep exact live rankings, and find the top K in a huge stream?`,
 a:`sorted sets (a Redis ZSET or balanced tree) for O(log n) score updates and rank queries, deterministic tie-breaks, sharding by board or score range; and for streams, windowed counts partitioned by item with local top-K heaps merged globally, or a Count-Min sketch when exact counts cost too much.`},
mcq:[["Which structure gives O(log n) score updates and rank queries?",["A heap with the highest score on top","A sorted set with a skip list inside","A hash map from each player to their score","A sorted array with a binary search"],1,"A sorted set, such as a Redis ZSET, keeps its members in order in a skip list (or a balanced tree), so an update and a rank lookup each take O(log n). A heap only knows its top, a hash map has no order, and a sorted array has to shift its elements on every update."],
 ["Two players have the same score. How do you keep their ranks from flickering?",["Lock both entries while the board is being read","Add a second sort key, so that no two entries are equal","Round the scores, so that small differences don't count","Write new scores in batches, so that they change less often"],1,"For equal scores both orders are correct, so each read may return a different one, even if no score has changed. A composite key such as (−score, reached_at, id) gives one stable order, and the id settles it when the times are equal too. Rounding would only make more scores equal."],
 ["How do you find the 10 most-viewed videos in the last hour across many stream partitions?",["Partition by user id, then merge the top 10 of each partition","Partition by video id, then merge the top 10 of each partition","Partition by minute, then merge the top 10 of each minute","Partition by video id, then take the top 10 of the largest partition"],1,"With all views of a video in one partition, its count there is complete, so the global top 10 must be among the local top 10 lists. Split by user or by minute, a video could come 11th in every list and still be the most viewed overall."],
 ["What does a Count-Min sketch give you?",["Counts in fixed memory that may be too low, but not too high","Counts in fixed memory that may be too high, but not too low","The number of different items, in a few kilobytes","The exact counts of the most frequent items"],1,"Each item increments one counter in each of several hashed rows, and its estimate is the smallest of them. Collisions only add, so an estimate is never too low. Together with a heap it finds the heavy hitters. Counting how many different items there are is the job of a HyperLogLog."],
 {k:"out",code:R`scores = {"ana": 90, "ben": 120, "cy": 90, "dee": 75, "eve": 120}
order = sorted(scores, key=lambda p: (-scores[p], p))
ranks = {p: 1 + sum(v > scores[p] for v in scores.values()) for p in order}
print(order[:3], ranks["cy"], ranks["dee"])`,a:"['ben', 'eve', 'ana'] 3 5",why:"Sorting by (−score, name) gives one stable order. Competition ranking (\"1224\") counts strictly higher scores: cy shares rank 3 with ana, and dee is 5th because four players are ahead."},
 {k:"out",code:R`import heapq
parts = [{"v1": 50, "v4": 7, "v9": 31}, {"v2": 44, "v5": 60}, {"v3": 12, "v6": 45, "v8": 2}]
local = [heapq.nlargest(2, p.items(), key=lambda kv: kv[1]) for p in parts]
merged = heapq.nlargest(3, [kv for top in local for kv in top], key=lambda kv: kv[1])
print([v for v, _ in merged])`,a:"['v5', 'v1', 'v6']",why:"Each partition owns whole videos, so only its local top 2 needs to travel; the merge keeps the best 3 of those 6 candidates. That's how stream processors compute top-K without shipping every count."},
 {k:"val",q:"Which item leads the 3-minute window, and with what count?",code:R`from collections import Counter, deque
window = deque(maxlen=3)                     # the last 3 minutes
minutes = [{"a": 5, "b": 1}, {"b": 4}, {"c": 3, "a": 1}, {"b": 2, "c": 4}]
for m in minutes:
    window.append(Counter(m))
total = sum(window, Counter())`,a:"('c', 7)",ev:"total.most_common(1)[0]",why:"The deque keeps only the last 3 one-minute buckets, so minute 1 (with a's 5 views) has dropped out: b has 6, c has 7, a has 1. Bucketed windows let old counts expire a whole bucket at a time."},
 {k:"pick",q:"A player who scores twice appears twice in <code>top()</code>. Which line inserts the new score without removing the player's old entry?",code:R`import bisect
order, scores = [], {}

def add(player, points):
    new = scores.get(player, 0) + points
    scores[player] = new
    bisect.insort(order, (-new, player))

def top(k):
    return [(p, -s) for s, p in order[:k]]`,o:["line 5","line 6","line 7","line 10"],a:2,why:"Before inserting, delete the old <code>(-old, player)</code> entry if the player had one, found with <code>bisect_left</code>. A Redis ZADD does this for you: setting a member's score moves it."}],
sum:`<p>A live leaderboard is a <b>sorted set</b>: Redis ZADD/ZINCRBY to update, ZREVRANGE for the top N (newer versions prefer ZRANGE with REV) and ZREVRANK for a player's rank, all in O(log n), plus N for the N rows you read. Give it a deterministic <b>tie-break</b> so equal scores keep a stable order, and use separate keys per game, region and period (a new set each week, expired later). When one board is too big, <b>shard</b> it: by score range, so a rank is the count in higher shards plus the position within one's own, or approximate ranks for the long tail with score buckets.</p><p>Top-K over a stream (most-viewed videos this hour) uses <b>windowed counts</b> in time buckets. <b>Partition by item</b> so each count is complete in one place, keep a local top-K with a heap, and <b>merge</b> the local lists. When exact counts are too costly, a <b>Count-Min sketch</b> estimates frequencies in fixed memory (never too low) and a heap tracks the heavy hitters. Results are precomputed and cached, refreshed every few seconds.</p>`,
gl:[["sorted set","A set ordered by score with O(log n) updates, rank and range queries (Redis ZSET)."],["competition ranking","Tied players share a rank and the next rank skips (1, 2, 2, 4)."],["tie-break","A secondary sort key that makes equal scores keep one stable order."],["top-K","The K items with the largest counts or scores."],["time bucket","A fixed slice of time (say one minute) whose counts are kept together and expire together."],["Count-Min sketch","A fixed-size table of hashed counters giving frequency estimates that never undercount."],["heavy hitters","Items that make up a large share of a stream."]],
exr:"xd35",
vbest:{y:"y-tA2NW4LNY",t:"Top-K System Design Interview Breakdown w/ Ex-Meta Senior Manager",c:"Hello Interview",m:"1:31:38"},
vmore:[["Breakdown: top-K videos (article)","https://www.hellointerview.com/learn/system-design/problem-breakdowns/top-k","the written walkthrough: windows, partitioning by video and precomputed results"]]});
}
