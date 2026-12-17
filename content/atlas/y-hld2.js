// System-design lessons (part 2: deep dives and case studies), made easier to learn: objectives,
// a plain-words lead with a concrete scenario, a traced simplest example, pitfalls, checks and extra
// interview questions.
{
const tr = (head, rows) => `<table class="trace"><tr>${head.map(h => `<th>${h}</th>`).join("")}</tr>${rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join("")}</tr>`).join("")}</table>`;

MORE({id:"hld.kvstore",
obj:["Combine partitioning (consistent hashing) and replication into one key-value store design","Tune consistency with N replicas, W write acks and R read acks","Resolve conflicting versions and repair stale replicas"],
lead:`<p>A distributed key-value store (like DynamoDB or Cassandra) offers just <code>put(key, value)</code> and <code>get(key)</code>, but over hundreds of machines. Keys are spread with consistent hashing, and each key is copied to N machines (say 3).</p>
<p>A write succeeds once W of the N replicas confirm; a read asks R replicas and takes the newest answer. If R + W &gt; N, every read overlaps at least one replica that saw the latest write. With N=3, W=2, R=2 you survive one node down and still read your writes.</p>`,
ex0:[{t:"Quorum reads and writes with N=3, W=2, R=2",h:`${tr(["Step","Replica A","Replica B","Replica C"],[["put x=1 (v1) → A, B ack","v1","v1","(down)"],["put x=2 (v2) → B, C ack","v1","v2","v2"],["get x → ask A, B","v1","v2","newest = v2"]])}`,code:R`replicas = {"A": {}, "B": {}, "C": {}}

def put(key, value, version, targets):
    for r in targets:
        replicas[r][key] = (version, value)

def get(key, targets):
    answers = [replicas[r].get(key, (0, None)) for r in targets]
    return max(answers)                       # newest version wins

put("x", 1, 1, ["A", "B"])                    # C was down
put("x", 2, 2, ["B", "C"])                    # A missed this one
print(get("x", ["A", "B"]))                   # (2, 2): B has the latest
print(get("x", ["A", "C"]))                   # (2, 2): C has it too`,run:true}],
pit:["R + W ≤ N and expecting to read your latest write.","Last-write-wins with wall clocks silently dropping concurrent writes.","Never repairing replicas, so a node that missed writes stays stale."],
chk:[{k:"pick",q:"With N=3, which setting guarantees reads overlap the latest write?",o:["W=1, R=1","W=2, R=2","W=1, R=2"],a:1,why:"2 + 2 > 3."},
{k:"pick",q:"Read repair means…",o:["Rebuilding the whole node","Fixing stale replicas you notice during a read","Retrying failed reads"],a:1,why:"The newest value is written back to replicas that answered with old data."}],
q:[{q:"What is hinted handoff?",a:"When a replica is down, another node accepts its writes with a hint saying who they belong to, and hands them over when the replica returns. Writes stay available during short outages; anti-entropy (Merkle tree comparison) catches anything still missed."}]});

MORE({id:"hld.idgen",
obj:["Generate unique IDs without a single central counter","Lay out a Snowflake-style 64-bit ID: time, machine and sequence bits","Know the trade-offs of UUIDs, database sequences and ID ranges"],
lead:`<p>With one database, auto-increment gives unique ids. With many servers creating ids at once, you need another way. A random UUID is unique but 128 bits, unordered and bad for index locality.</p>
<p>Twitter's <b>Snowflake</b> packs a 64-bit id from parts: milliseconds since an epoch (41 bits), a machine id (10 bits) and a per-millisecond counter (12 bits). Each machine makes up to 4,096 ids per millisecond with no coordination, and ids sort roughly by time.</p>`,
ex0:[{t:"Building a Snowflake id",h:`${tr(["Part","Bits","Value"],[["timestamp (ms since epoch)","41","1000"],["machine","10","5"],["sequence","12","0, 1, 2 …"]])}`,code:R`def snowflake(ms, machine, seq):
    return (ms << 22) | (machine << 12) | seq

def parts(i):
    return i >> 22, (i >> 12) & 0x3FF, i & 0xFFF

ids = [snowflake(1000, 5, s) for s in range(3)] + [snowflake(1001, 2, 0)]
print(ids)
print([parts(i) for i in ids])
print(ids == sorted(ids))        # later milliseconds sort later`,run:true}],
pit:["Clock going backwards (NTP adjustment) producing duplicates: refuse or wait.","Two machines configured with the same machine id.","Exposing sequential ids that let anyone count your orders."],
chk:[{k:"val",q:"With a 12-bit sequence, how many ids can one machine make per millisecond?",a:"4096",why:"2¹² = 4,096."},
{k:"pick",q:"Main advantage of Snowflake ids over random UUIDs?",o:["More random","Roughly time-ordered and only 64 bits","No clock needed"],a:1,why:"Sorted ids keep B-tree inserts local."}],
q:[{q:"How does a ticket server with ID ranges work?",a:"A central service hands each app server a block of ids (say 1,000 at a time); the server uses them locally and asks for a new block when it runs out. It's simple and ids stay small, but ids aren't time-ordered across servers and some are lost when a server restarts."},
{q:"What happens if the clock moves backwards on a Snowflake machine?",a:"It could reissue a timestamp it already used and create duplicate ids. Implementations remember the last timestamp and either wait until the clock passes it or refuse to generate ids, alerting operators."}]});

MORE({id:"hld.url",
obj:["Estimate a URL shortener's scale and choose a short-code length","Generate codes with base62 from a unique id, or hash with collision handling","Serve redirects fast with caching and pick 301 vs 302"],
lead:`<p>A URL shortener maps a short code (<code>sho.rt/aZ3k9</code>) to a long URL. Writes are rare, reads (redirects) are constant, so it's a read-heavy key-value lookup with a cache in front.</p>
<p>A neat way to get codes: give each new URL a unique number from an id generator, then write that number in base 62 (0–9, a–z, A–Z). Seven base-62 characters cover 62⁷ ≈ 3.5 trillion URLs, with no collisions to check.</p>`,
ex0:[{t:"Base62 encoding of an id",h:`${tr(["id","Repeated ÷ 62 remainders","Code"],[["125","125 = 2×62 + 1","\"21\""],["3,521,614,606,207","…","\"ZZZZZZZ\" (the 7-character maximum)"]])}`,code:R`ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

def encode(n):
    if n == 0:
        return "0"
    out = ""
    while n:
        n, r = divmod(n, 62)
        out = ALPHABET[r] + out
    return out

def decode(s):
    n = 0
    for ch in s:
        n = n * 62 + ALPHABET.index(ch)
    return n

print(encode(125), decode("21"))
print(encode(62 ** 7 - 1), len(encode(62 ** 7 - 1)))`,run:true}],
pit:["Hashing URLs and truncating without handling collisions.","Using 301 (permanent) redirects when you need click analytics: browsers cache them.","Sequential codes that let anyone enumerate every link."],
chk:[{k:"val",q:"How many distinct codes do 2 base-62 characters give?",a:"3844",why:"62² = 3,844."},
{k:"pick",q:"To count every click you should redirect with…",o:["301","302","200"],a:1,why:"302 isn't cached permanently, so each click reaches you."}],
q:[{q:"How do you stop people from guessing other users' short links?",a:"Don't expose the raw sequence: shuffle the id with a reversible permutation (or encrypt it) before base62 encoding, or use random codes with a uniqueness check. Private links can also require auth."}]});

MORE({id:"hld.chat",
obj:["Deliver messages in real time over WebSockets with a user → server registry","Store messages per conversation, ordered by a sequence number","Handle offline users, delivery receipts and group fan-out"],
lead:`<p>In a chat app each online user keeps a WebSocket open to a chat server. When Ann messages Bo, Ann's server saves the message, looks up which server Bo is connected to, and forwards it there. If Bo is offline, the message waits in storage and a push notification goes out.</p>
<p>Messages are stored per conversation with an increasing sequence number, so a client that reconnects asks "give me everything after #1042" and nothing is lost or duplicated.</p>`,
ex0:[{t:"Routing a message to the right server",h:`${tr(["Step","What happens"],[["1","ann (on server s1) sends to bo"],["2","s1 stores it: chat 7, seq 3"],["3","registry says bo is on s2 → forward"],["4","cy is offline → queue a push notification"]])}`,code:R`registry = {"ann": "s1", "bo": "s2"}        # who is connected where
store, inbox, pushes = {}, {"s1": [], "s2": []}, []

def send(chat, sender, members, text):
    msgs = store.setdefault(chat, [])
    seq = len(msgs) + 1
    msgs.append((seq, sender, text))
    for m in members:
        if m == sender:
            continue
        if m in registry:
            inbox[registry[m]].append((m, seq, text))
        else:
            pushes.append(m)

send(7, "ann", ["ann", "bo", "cy"], "hi all")
print(inbox["s2"], pushes, store[7])`,run:true}],
pit:["Ordering messages by client timestamps (phone clocks are wrong).","Losing messages when a WebSocket drops without a resume-from-sequence step.","Fanning out every message in a 100,000-member group to each member individually."],
chk:[{k:"pick",q:"How should messages in one chat be ordered?",o:["Client clock","A server-assigned sequence per conversation","Random"],a:1,why:"One authority, one order."},
{k:"pick",q:"Bo is offline when a message arrives. What happens?",o:["It's dropped","It's stored, and a push notification is sent","Ann gets an error"],a:1,why:"Bo fetches it on reconnect."}],
q:[{q:"How do read receipts work at scale?",a:"Each client reports the last sequence number it has read in a conversation; the server stores one 'read up to' value per member per chat rather than a flag per message, and sends small receipt events to the other members (batched or throttled in big groups)."}]});

MORE({id:"hld.feed",
obj:["Compare fan-out on write (push to followers' feeds) with fan-out on read (pull at view time)","Use a hybrid: push for normal users, pull for celebrities","Rank and paginate a feed from precomputed lists"],
lead:`<p>A news feed shows recent posts from people you follow. <b>Fan-out on write</b>: when someone posts, add the post id to each follower's feed list, so reading a feed is one fast lookup. <b>Fan-out on read</b>: when you open the app, fetch recent posts from everyone you follow and merge them.</p>
<p>Push is great until a celebrity with 50 million followers posts, which would mean 50 million writes. Real systems mix both: push posts from normal accounts, and pull celebrity posts at read time.</p>`,
ex0:[{t:"Hybrid fan-out",h:`${tr(["Author","Followers","On post"],[["ann","2","push to both feeds"],["star","50M (celebrity)","store once; merged at read"]])}`,code:R`followers = {"ann": ["bo", "cy"], "star": ["bo", "cy", "di"]}
CELEBS = {"star"}
feeds = {u: [] for u in ["bo", "cy", "di"]}
posts_by = {"star": []}
following = {"bo": ["ann", "star"], "cy": ["ann", "star"], "di": ["star"]}

def post(author, post_id):
    if author in CELEBS:
        posts_by[author].append(post_id)          # 1 write
    else:
        for f in followers[author]:              # 1 write per follower
            feeds[f].append(post_id)

def read_feed(user):
    pulled = [p for a in following[user] if a in CELEBS for p in posts_by[a]]
    return sorted(feeds[user] + pulled, reverse=True)   # ids are time-ordered

post("ann", 101); post("star", 102); post("ann", 103)
print(read_feed("bo"), read_feed("di"))`,run:true}],
pit:["Pure fan-out on write with celebrity accounts.","Recomputing everyone's full feed on every request.","Offset pagination on a feed that changes every second."],
chk:[{k:"pick",q:"Why pull celebrity posts at read time?",o:["They post less","Pushing to millions of feeds per post is too expensive","Followers prefer it"],a:1,why:"One post would mean millions of writes."},
{k:"pick",q:"Fan-out on write makes which operation fast?",o:["Posting","Reading the feed","Following"],a:1,why:"The feed is already built."}],
q:[{q:"How would you rank a feed instead of showing it in time order?",a:"Collect candidates (recent posts from follows, plus recommendations), score each with a model on features like author affinity, engagement and freshness, then take the top N. Cache the ranked page per user for a short time and mix in fresh posts."}]});

MORE({id:"hld.youtube",
obj:["Design the upload pipeline: object storage, transcoding workers, many resolutions","Serve video with adaptive bitrate streaming from a CDN","Store metadata separately and count views asynchronously"],
lead:`<p>An uploaded video goes to object storage, then a queue triggers transcoding workers that produce many versions (240p to 4K) cut into small segments of a few seconds. A manifest file lists them.</p>
<p>The player downloads segments from a nearby CDN edge and picks the quality for each segment based on current bandwidth: that's <b>adaptive bitrate streaming</b> (HLS, DASH). If your Wi-Fi slows, the next segment comes at 480p instead of 1080p, so playback doesn't stall.</p>`,
ex0:[{t:"Adaptive bitrate: pick a quality per segment",h:`${tr(["Segment","Measured bandwidth","Chosen rendition"],[["1","8 Mbps","1080p (5 Mbps)"],["2","2 Mbps","480p (1.5 Mbps)"],["3","0.5 Mbps","240p (0.4 Mbps)"]])}`,code:R`RENDITIONS = [(240, 0.4), (480, 1.5), (720, 3.0), (1080, 5.0)]   # (height, Mbps)

def choose(bandwidth, safety=0.8):
    ok = [h for h, mbps in RENDITIONS if mbps <= bandwidth * safety]
    return ok[-1] if ok else RENDITIONS[0][0]

for bw in (8, 2, 0.5, 4):
    print(bw, "Mbps ->", choose(bw), "p")`,run:true}],
pit:["Transcoding synchronously while the uploader waits.","Serving video from your own servers instead of a CDN.","Updating a view counter row on every play (hot row): batch and aggregate."],
chk:[{k:"pick",q:"Why cut videos into small segments?",o:["Smaller files are prettier","So players can switch quality and CDNs can cache pieces","To save transcoding time"],a:1,why:"Each segment can come at a different bitrate."},
{k:"pick",q:"Transcoding should be triggered by…",o:["The upload request handler, synchronously","A queue that feeds worker machines","The CDN"],a:1,why:"It's slow, bursty background work."}],
q:[{q:"How do you count billions of video views?",a:"Players send view events to a log (Kafka); stream processors aggregate counts per video per minute and update a counter store, so no single row takes every write. The displayed count can lag by seconds and be approximate."}]});

MORE({id:"hld.uber",
obj:["Track drivers' locations with frequent updates in an in-memory geo index","Find nearby drivers by searching grid cells around the rider","Match a rider to a driver without assigning one driver twice"],
lead:`<p>Every few seconds, each active driver's app sends its location. Storing millions of updates per minute in a normal database is too slow, so locations live in memory, indexed by a grid (geohash or H3 cells). To find drivers near a rider, look in the rider's cell and the neighbouring cells.</p>
<p>Matching must not offer the same driver to two riders: lock the driver (a short reservation with expiry) while the offer is pending.</p>`,
ex0:[{t:"A grid index for nearby drivers",h:`${tr(["Driver","Location","Cell (1 km grid)"],[["d1","(0.2, 0.3)","(0, 0)"],["d2","(1.1, 0.4)","(1, 0)"],["d3","(5.0, 5.0)","(5, 5)"]])}`,code:R`import math

cells = {}
def cell(x, y, size=1.0):
    return (math.floor(x / size), math.floor(y / size))

def update(driver, x, y, pos={}):
    if driver in pos:
        cells[cell(*pos[driver])].discard(driver)
    pos[driver] = (x, y)
    cells.setdefault(cell(x, y), set()).add(driver)

def nearby(x, y):
    cx, cy = cell(x, y)
    found = set()
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            found |= cells.get((cx + dx, cy + dy), set())
    return sorted(found)

update("d1", 0.2, 0.3); update("d2", 1.1, 0.4); update("d3", 5.0, 5.0)
print(nearby(0.5, 0.5))          # d1 and d2, not d3
update("d2", 7.0, 7.0)           # d2 drives away
print(nearby(0.5, 0.5))`,run:true}],
pit:["Writing every location ping to a relational database.","Searching only the rider's own cell and missing a driver just across the border.","Offering one driver to several riders at once."],
chk:[{k:"pick",q:"Why search neighbouring cells too?",o:["To find more riders","A nearby driver may sit just across a cell boundary","It's faster"],a:1,why:"Cells are arbitrary lines on the map."},
{k:"pick",q:"Driver locations are best kept…",o:["In a SQL table updated every 4 s","In memory, indexed by grid cell","In object storage"],a:1,why:"High write rate, short-lived data."}],
q:[{q:"How would you compute surge pricing?",a:"Per cell (or group of cells) and time window, compare open ride requests with available drivers; when demand/supply passes thresholds, apply a multiplier. A stream processor updates these ratios every few seconds, smoothed so prices don't flicker."}]});

MORE({id:"hld.notification",
obj:["Design a pipeline: API → queue → per-channel workers → providers (APNs, FCM, email, SMS)","Apply user preferences, rate limits and deduplication before sending","Retry with backoff, and record delivery status"],
lead:`<p>A notification system takes requests like "tell user 42 their order shipped" from many services, decides which channels to use (push, email, SMS) based on preferences, and hands each message to a provider such as Apple's APNs or an email service.</p>
<p>Putting a queue per channel in the middle keeps a slow SMS provider from delaying push notifications, and lets each channel retry on its own. Dedup keys stop the same alert going out twice when an upstream service retries.</p>`,
ex0:[{t:"Preferences, dedup and per-channel queues",h:`${tr(["Request","Prefs","Queued to"],[["order shipped (key o1)","push + email","push, email"],["order shipped (key o1, retry)","","(duplicate, dropped)"],["promo","email only, promos off","(dropped)"]])}`,code:R`prefs = {42: {"channels": ["push", "email"], "promos": False}}
queues = {"push": [], "email": [], "sms": []}
seen = set()

def notify(user, kind, text, key):
    if key in seen:
        return "duplicate"
    seen.add(key)
    p = prefs[user]
    if kind == "promo" and not p["promos"]:
        return "opted out"
    for ch in p["channels"]:
        queues[ch].append((user, text))
    return "queued"

print(notify(42, "order", "Order shipped", "o1"))
print(notify(42, "order", "Order shipped", "o1"))
print(notify(42, "promo", "20% off", "p1"))
print(queues)`,run:true}],
pit:["Calling providers directly from the request path.","One shared queue, so a slow channel blocks the rest.","No deduplication, so retries spam users."],
chk:[{k:"pick",q:"Why a separate queue per channel?",o:["Cheaper storage","So one slow provider doesn't delay the others","Required by APNs"],a:1,why:"Failures and backlogs stay isolated."},
{k:"pick",q:"An upstream service retries the same request. What prevents a double notification?",o:["A dedup key","A bigger queue","More workers"],a:0,why:"Seen keys are skipped."}],
q:[{q:"How do you handle invalid device tokens?",a:"Providers report tokens that are expired or unregistered; workers mark them inactive in the device table so future sends skip them, and the app re-registers a fresh token when it next opens."},
{q:"How would you send a notification to 50 million users at once?",a:"Don't enqueue 50 million messages from one request. Store the campaign once, have a fan-out job page through the audience in batches and enqueue per-channel work at a controlled rate within provider limits, and track progress so it can resume after a failure."}]});

MORE({id:"hld.crawler",
obj:["Design a crawl loop: frontier → fetch → parse → new URLs → frontier","Be polite: one request per host at a time, honouring robots.txt and delays","Deduplicate URLs and content so you don't crawl the same thing twice"],
lead:`<p>A web crawler starts with seed URLs and repeats: take a URL from the <b>frontier</b> (the to-do list), download the page, extract links, add new ones to the frontier. At web scale, it's thousands of fetchers working in parallel.</p>
<p>Two rules keep it sane: politeness (never hammer one website; keep a queue per host and wait between requests) and deduplication (normalise URLs and keep a seen-set, often a Bloom filter, so you don't loop forever).</p>`,
ex0:[{t:"A BFS crawl with a seen-set",h:`${tr(["Step","Fetch","New links added"],[["1","a","b, c"],["2","b","d (c already seen)"],["3","c","a? already seen"],["4","d","(none)"]])}`,code:R`from collections import deque

WEB = {"a": ["b", "c"], "b": ["c", "d"], "c": ["a"], "d": []}

def crawl(seed, limit=10):
    frontier, seen, order = deque([seed]), {seed}, []
    while frontier and len(order) < limit:
        url = frontier.popleft()
        order.append(url)
        for link in WEB.get(url, []):
            if link not in seen:
                seen.add(link)
                frontier.append(link)
    return order

print(crawl("a"))`,run:true}],
pit:["Treating http://x.com/a and http://X.com/a/ as different pages.","Crawl traps: infinite calendars or session ids in URLs.","Ignoring robots.txt and getting blocked."],
chk:[{k:"pick",q:"Why keep a separate queue per host?",o:["To be polite: one request at a time per site","To sort URLs","To save memory"],a:0,why:"It lets you rate limit each site."},
{k:"pick",q:"A memory-efficient way to remember billions of seen URLs is…",o:["A Python list","A Bloom filter","A text file"],a:1,why:"Small, with rare false positives."}],
q:[{q:"How do you detect near-duplicate pages?",a:"Compute a fingerprint of the page content, such as SimHash, where similar documents produce fingerprints that differ in few bits. Pages whose fingerprints are within a small Hamming distance are treated as duplicates and not re-indexed."}]});

MORE({id:"hld.typeahead",
obj:["Serve prefix suggestions from a trie storing the top K completions at each node","Build suggestions offline from query logs and refresh them periodically","Cut latency with client debouncing and caching popular prefixes"],
lead:`<p>As you type "how t", a search box suggests "how to tie a tie". It must answer in under 100 ms for every keystroke. Searching all queries each time is too slow, so the system precomputes: a <b>trie</b> (prefix tree) where each node stores its top few completions, built from query logs.</p>
<p>Lookup is then just "walk to the node for this prefix and return its list". New trending queries are folded in by rebuilding the trie every so often.</p>`,
ex0:[{t:"A trie with top-K at each node",h:`${tr(["Prefix","Top 2 stored at node"],[["c","car (50), cat (30)"],["ca","car (50), cat (30)"],["cat","cat (30), catalog (10)"]])}`,code:R`counts = {"car": 50, "cat": 30, "catalog": 10, "cab": 5, "dog": 40}

trie = {}
for word, n in counts.items():
    for i in range(1, len(word) + 1):
        node = trie.setdefault(word[:i], [])
        node.append((n, word))

TOP = {p: [w for n, w in sorted(lst, key=lambda x: (-x[0], x[1]))[:2]] for p, lst in trie.items()}

for prefix in ("c", "ca", "cat", "x"):
    print(prefix, TOP.get(prefix, []))`,run:true}],
pit:["Querying the main search index on every keystroke.","No debouncing: a request per keystroke even while typing fast.","Never refreshing, so trending queries never appear."],
chk:[{k:"pick",q:"Why store top-K at each trie node?",o:["Saves memory","Lookup becomes O(prefix length) with no search below the node","It's required by tries"],a:1,why:"The answer is precomputed."},
{k:"pick",q:"Where do suggestion counts usually come from?",o:["Query logs aggregated offline","The user's keyboard","Random sampling at request time"],a:0,why:"Popular past queries predict future ones."}],
q:[{q:"How do you personalise suggestions?",a:"Blend the global top-K for the prefix with the user's own recent searches and signals like location, re-ranking a small candidate list at request time. The heavy precomputation stays global; personalisation is a cheap final step."},
{q:"How do you keep offensive or harmful suggestions out?",a:"Filter at build time with blocklists and classifiers before queries enter the trie, apply a final filter at serving time, and support a fast takedown path that removes a suggestion without waiting for the next rebuild."}]});

MORE({id:"hld.dropbox",
obj:["Split files into chunks identified by their content hash","Upload only changed chunks and deduplicate identical ones","Sync devices through a metadata service and change notifications"],
lead:`<p>When you edit one paragraph of a 100 MB file, Dropbox doesn't upload 100 MB again. Files are cut into chunks (say 4 MB), each named by a hash of its content. The client compares chunk hashes with the server's list and uploads only chunks the server doesn't have. Identical chunks across users or versions are stored once.</p>
<p>A metadata service keeps each file's version as a list of chunk hashes. Other devices get notified of the new version, download the missing chunks, and rebuild the file.</p>`,
ex0:[{t:"Uploading only changed chunks",h:`${tr(["Chunk","Old hash","New hash","Upload?"],[["1","h(aaaa)","h(aaaa)","no"],["2","h(bbbb)","h(bXbb)","yes"],["3","h(cccc)","h(cccc)","no"]])}`,code:R`import hashlib

def chunks(data, size=4):
    return [data[i:i + size] for i in range(0, len(data), size)]

def h(b):
    return hashlib.sha256(b.encode()).hexdigest()[:8]

server_store = {}

def upload(data):
    sent = 0
    hashes = []
    for c in chunks(data):
        k = h(c)
        if k not in server_store:
            server_store[k] = c
            sent += 1
        hashes.append(k)
    return hashes, sent

v1, sent1 = upload("aaaabbbbcccc")
v2, sent2 = upload("aaaabXbbcccc")
print("v1 chunks sent:", sent1, " v2 chunks sent:", sent2)
print("".join(server_store[k] for k in v2))`,run:true}],
pit:["Re-uploading whole files on every change.","Fixed-size chunks: inserting one byte at the start shifts every chunk (content-defined chunking fixes this).","Silently overwriting when two devices edit offline: keep a conflicted copy."],
chk:[{k:"pick",q:"Naming chunks by content hash gives you…",o:["Encryption","Deduplication and cheap change detection","Faster disks"],a:1,why:"Same content, same name."},
{k:"pick",q:"Two devices edited the same file offline. A safe default is…",o:["Last write wins silently","Keep both, as a conflicted copy","Delete both"],a:1,why:"Never lose a user's work."}],
q:[{q:"How do clients learn that a file changed?",a:"They hold a long-poll or WebSocket connection to a notification service; when the metadata service commits a new version, it publishes an event for that user or folder, and clients fetch the changed metadata and missing chunks."}]});

MORE({id:"hld.ticketmaster",
obj:["Prevent double booking with short seat holds and atomic conditional updates","Handle a flash crowd with a virtual waiting room and admission control","Expire unpaid holds and release seats automatically"],
lead:`<p>When a big concert goes on sale, millions of people want the same few thousand seats in the same minute. Two things matter: never sell a seat twice, and don't let the crowd crush the system.</p>
<p>For seats, use a <b>hold</b>: when you pick seat A7, it's reserved for you for 10 minutes using an atomic update like "set holder = me where seat = A7 and holder is empty". If you don't pay in time, the hold expires. For the crowd, a <b>waiting room</b> admits users in batches so only as many people shop at once as the system can handle.</p>`,
ex0:[{t:"Atomic holds with expiry",h:`${tr(["Time","Request","Seat A7","Result"],[["0","ann holds A7","ann until 600","ok"],["5","bo holds A7","still ann","fail"],["700","bo holds A7","ann's hold expired → bo","ok"]])}`,code:R`seats = {"A7": None}       # seat -> (holder, expires_at) or None

def hold(seat, user, now, ttl=600):
    cur = seats[seat]
    if cur is None or cur[1] <= now:          # free or expired: one atomic check-and-set
        seats[seat] = (user, now + ttl)
        return True
    return False

print(hold("A7", "ann", 0))     # True
print(hold("A7", "bo", 5))      # False
print(hold("A7", "bo", 700))    # True: ann never paid`,run:true}],
pit:["Read-then-write without an atomic condition: two buyers both see the seat free.","Letting the whole crowd hit the booking database at once.","Holds that never expire, so abandoned carts lock seats forever."],
chk:[{k:"pick",q:"What stops two buyers from booking the same seat?",o:["A fast server","An atomic conditional update (or lock) on the seat","Caching"],a:1,why:"Check and set must be one step."},
{k:"pick",q:"A virtual waiting room mainly…",o:["Sells more tickets","Limits how many users shop at once","Encrypts payments"],a:1,why:"Admission control protects the system and makes it fair."}],
q:[{q:"How do you stop bots from buying all the tickets?",a:"Combine a waiting room with bot detection (challenges, device fingerprinting, rate limits per account and card), verified fan pre-registration, purchase limits per person, and randomised admission so being fastest to the queue doesn't win."},
{q:"Where would you store seat holds: the database or Redis?",a:"Either works if the update is atomic. Redis with SET NX and an expiry is fast and expires holds automatically; the final sale must still be recorded in the durable database in a transaction, and the two must agree (confirm the hold is still yours when you commit)."}]});

MORE({id:"hld.payment",
obj:["Make every payment step idempotent so retries never double-charge","Record money movements in a double-entry ledger","Reconcile your records with the payment provider's reports"],
lead:`<p>Payments must never charge twice and never lose money. Every request from the client carries an <b>idempotency key</b>; the payment service stores the result per key and returns it again on a retry. Calls to external providers (Stripe, banks) also pass a key, because a timeout doesn't tell you whether the charge happened.</p>
<p>Money movements are recorded in a <b>double-entry ledger</b>: every transaction is a set of entries that add up to zero (customer −10, merchant +10). If the books don't balance, something is wrong, and you know immediately.</p>`,
ex0:[{t:"A double-entry ledger",h:`${tr(["Txn","Entries","Sum"],[["pay 10","customer −10, merchant +10","0"],["fee 1","merchant −1, platform +1","0"]])}`,code:R`ledger = []

def post(txn_id, entries):
    if sum(amount for _, amount in entries) != 0:
        raise ValueError("unbalanced transaction " + txn_id)
    for account, amount in entries:
        ledger.append((txn_id, account, amount))

def balance(account):
    return sum(a for _, acc, a in ledger if acc == account)

post("t1", [("customer", -1000), ("merchant", 1000)])
post("t2", [("merchant", -100), ("platform", 100)])
print(balance("customer"), balance("merchant"), balance("platform"))
print(sum(a for _, _, a in ledger))          # always 0`,run:true}],
pit:["Retrying a provider call after a timeout without an idempotency key.","Storing balances as one mutable number with no history.","Floats for money: use integer cents."],
chk:[{k:"pick",q:"In double-entry bookkeeping, each transaction's entries…",o:["Are all positive","Sum to zero","Must be in one account"],a:1,why:"Money moves; it isn't created or destroyed."},
{k:"pick",q:"The provider call timed out. You should…",o:["Charge again with a new key","Retry with the same idempotency key, or query the status","Assume it failed"],a:1,why:"The charge may have succeeded."}],
q:[{q:"What is payment reconciliation?",a:"A regular job that compares your ledger with the provider's and bank's settlement reports, transaction by transaction. Mismatches (missing, duplicated or different amounts) are flagged for automatic fixes or manual review."}]});

MORE({id:"hld.leaderboard",
obj:["Keep a live ranking with a sorted set (Redis ZSET): update score, get rank, get top N","Shard leaderboards by region, period or game when one is too big","Approximate ranks for huge populations with score buckets"],
lead:`<p>A game leaderboard needs three operations to be fast: add points to a player, show the top 10, and tell a player their rank among millions. A database ORDER BY over millions of rows on every request is far too slow.</p>
<p>A sorted set does all three in O(log n): Redis keeps members ordered by score, so <code>ZINCRBY</code>, <code>ZREVRANGE 0 9</code> and <code>ZREVRANK</code> are instant. Weekly or daily boards are just separate sorted sets with their own keys.</p>`,
ex0:[{t:"A sorted-set leaderboard",h:`${tr(["Operation","Result"],[["ann +50, bo +80, cy +50","bo 80, ann 50, cy 50"],["top 2","bo, ann"],["rank of cy (1 = first)","3"]])}`,code:R`import bisect

class Board:
    def __init__(self):
        self.score, self.order = {}, []          # order: sorted list of (-score, name)

    def add(self, name, points):
        if name in self.score:
            self.order.remove((-self.score[name], name))
        self.score[name] = self.score.get(name, 0) + points
        bisect.insort(self.order, (-self.score[name], name))

    def top(self, n):
        return [(name, -s) for s, name in self.order[:n]]

    def rank(self, name):
        return bisect.bisect_left(self.order, (-self.score[name], name)) + 1

b = Board()
for name, pts in [("ann", 50), ("bo", 80), ("cy", 50)]:
    b.add(name, pts)
print(b.top(2), b.rank("cy"))`,run:true}],
pit:["ORDER BY score over the whole table on every page view.","One global sorted set for a billion players with no sharding plan.","Forgetting tie-breaks, so ranks flicker between equal scores."],
chk:[{k:"pick",q:"Which structure gives O(log n) update and rank?",o:["Unsorted list","Sorted set / balanced tree","Hash map alone"],a:1,why:"It keeps members ordered as scores change."},
{k:"pick",q:"A weekly leaderboard is easiest as…",o:["A new sorted set per week","A column per week","Deleting scores every Monday"],a:0,why:"Separate keys, expired when no longer needed."}],
q:[{q:"How do you show a player's rank among 500 million players?",a:"Exact ranks need one big sorted structure, which may not fit one node. Shard by score range so a rank is the count of players in higher shards plus the position within the shard, or keep a histogram of scores and compute an approximate percentile."},
{q:"How do you break ties fairly?",a:"Combine score with a tie-breaker into the sort key, for example the time the score was reached (earlier wins). In Redis you can encode it into the score itself, like score × 10¹⁰ + (max_time − timestamp)."}]});

MORE({id:"hld.ratelimiter",
obj:["Share rate-limit counters across many servers in a central store like Redis","Make check-and-increment atomic (a Lua script or INCR with expiry)","Decide what happens when the limiter itself fails (fail open vs fail closed)"],
lead:`<p>One server can keep counters in memory, but with 50 servers behind a load balancer each would allow the full limit, 50× too much. A distributed limiter keeps the counters in a shared store. With a fixed window: <code>INCR user:42:minute:1031</code> and set the key to expire after 60 seconds; if the count goes over the limit, reject.</p>
<p>The increment and the check must be one atomic step, or two servers can both read 99 and both allow request 100.</p>`,
ex0:[{t:"Atomic INCR shared by two servers",h:`${tr(["Server","Request","Counter after INCR","Allowed (limit 3)?"],[["s1","1","1","yes"],["s2","2","2","yes"],["s1","3","3","yes"],["s2","4","4","no"]])}`,code:R`store = {}            # stands in for Redis

def incr(key, ttl, now):
    value, exp = store.get(key, (0, now + ttl))
    if now >= exp:
        value, exp = 0, now + ttl
    store[key] = (value + 1, exp)
    return value + 1          # Redis INCR returns the new value atomically

def allow(user, now, limit=3, window=60):
    key = f"{user}:{now // window}"
    return incr(key, window, now) <= limit

print([allow("ann", t) for t in (0, 1, 2, 3)])   # from two servers, one shared count
print(allow("ann", 61))                          # new window`,run:true}],
pit:["Per-server counters behind a load balancer.","GET then SET from the app (a race) instead of an atomic INCR or script.","A Redis outage taking down the whole API because the limiter fails closed."],
chk:[{k:"pick",q:"Why must check-and-increment be atomic?",o:["Speed","Otherwise concurrent requests can all pass the check","Redis requires it"],a:1,why:"Two servers could both see 99 and both allow."},
{k:"pick",q:"For a public read API, if the limiter store is down you would usually…",o:["Fail open (allow) and alert","Reject everything","Restart the API"],a:0,why:"Availability usually matters more than strict limits for reads."}],
q:[{q:"How do you reduce load on Redis from the rate limiter?",a:"Keep a small local token allowance per server that syncs with Redis periodically, batch increments, or use approximate local limits with a global budget split across servers. You trade a little accuracy for far fewer round trips."},
{q:"How do you rate limit across multiple regions?",a:"Usually limit per region with a share of the global budget, since a cross-region round trip on every request is too slow. For strict global limits, sync counts asynchronously and accept brief overshoot."}]});

MORE({id:"hld.llmapp",
obj:["Design an LLM chat service: API, conversation store, model gateway, token streaming","Budget context: system prompt, retrieved documents and history must fit the context window","Control cost and latency with caching, routing to smaller models and rate limits by tokens"],
lead:`<p>A ChatGPT-like product takes a user message, builds a prompt (instructions, relevant documents, recent conversation), sends it to a model, and streams the answer back token by token so the user sees text immediately.</p>
<p>The context window is a hard budget. If the conversation is too long, you keep the system prompt, the newest messages and the most relevant retrieved passages, and drop or summarise the rest. Limits and billing count tokens, not requests.</p>`,
ex0:[{t:"Fitting a conversation into a token budget",h:`${tr(["Piece","Tokens","Kept?"],[["system prompt","200","always"],["retrieved docs","1,500","yes"],["oldest messages","3,000","dropped"],["newest messages","1,800","yes"]])}`,code:R`def fit(system, docs, history, budget):
    used = system + docs
    kept = []
    for tokens in reversed(history):        # newest first
        if used + tokens > budget:
            break
        kept.append(tokens)
        used += tokens
    return list(reversed(kept)), used

history = [900, 1200, 900, 600, 700, 500]    # tokens per message, oldest first
kept, used = fit(200, 1500, history, budget=4000)
print("kept messages:", kept, "total tokens:", used)`,run:true}],
pit:["Waiting for the full answer before sending anything (feels slow).","Sending the entire chat history every turn until it overflows the window.","Rate limiting by request count when cost scales with tokens."],
chk:[{k:"pick",q:"Why stream tokens to the client?",o:["Cheaper","The user sees output in a fraction of a second instead of waiting for the whole reply","Required by HTTP"],a:1,why:"Time to first token is what users feel."},
{k:"pick",q:"The conversation is longer than the context window. A common approach is…",o:["Error out","Keep the newest messages (and a summary), drop the oldest","Send it anyway"],a:1,why:"Recent turns matter most; summaries keep the gist."}],
q:[{q:"How do you cut the cost of an LLM product?",a:"Route easy requests to smaller, cheaper models; cache answers to repeated prompts and reuse cached prompt prefixes; trim context; cap output length; and batch offline work. Measure cost per conversation, not just per request."}]});

MORE({id:"hld.geo",
obj:["Encode locations as geohashes so nearby points share a prefix","Use a quadtree that splits dense areas into smaller cells","Search a point's cell and its neighbours to find things nearby"],
lead:`<p>"Find restaurants within 1 km" can't scan every restaurant. Geo indexes turn 2-D locations into keys you can search. A <b>geohash</b> repeatedly halves the world by longitude and latitude and writes the choices as a short string: points that share a long prefix are close. A <b>quadtree</b> splits a square into four whenever it holds too many points, so dense cities get small cells and empty oceans get big ones.</p>`,
ex0:[{t:"Geohash bits: interleave longitude and latitude halves",h:`${tr(["Step","Range halved","Bit"],[["1","longitude −180..180: is 13.4 ≥ 0?","1"],["2","latitude −90..90: is 52.5 ≥ 0?","1"],["3","longitude 0..180: is 13.4 ≥ 90?","0"],["…","…","…"]])}`,code:R`BASE32 = "0123456789bcdefghjkmnpqrstuvwxyz"

def geohash(lat, lon, length=6):
    lat_r, lon_r = [-90.0, 90.0], [-180.0, 180.0]
    bits, even = [], True
    while len(bits) < length * 5:
        r, v = (lon_r, lon) if even else (lat_r, lat)
        mid = (r[0] + r[1]) / 2
        if v >= mid:
            bits.append(1); r[0] = mid
        else:
            bits.append(0); r[1] = mid
        even = not even
    return "".join(BASE32[int("".join(map(str, bits[i:i + 5])), 2)] for i in range(0, len(bits), 5))

print(geohash(52.5200, 13.4050))    # Berlin
print(geohash(52.5163, 13.3777))    # Brandenburg Gate: same prefix
print(geohash(48.8566, 2.3522))     # Paris: different prefix`,run:true}],
pit:["Assuming close points always share a prefix: neighbours across a cell edge may not.","One fixed cell size for both cities and deserts.","Computing exact distance for every point instead of filtering by cell first."],
chk:[{k:"pick",q:"Two geohashes share a long prefix. They are…",o:["Far apart","Close together","In different countries"],a:1,why:"Each character narrows the area."},
{k:"pick",q:"Why also search neighbouring cells?",o:["A nearby point can be just across a cell boundary","To find more cells","It's faster"],a:0,why:"Boundaries are arbitrary."}],
q:[{q:"Geohash, quadtree or H3: how do you choose?",a:"Geohash is simple and works as a string key in any database; a quadtree adapts to density and suits in-memory indexes with uneven data; H3 uses hexagons of equal-ish area with clean neighbour relations, which helps aggregations like surge pricing per area."}]});

MORE({id:"hld.cqrs",
obj:["Separate the write model (commands) from read models (queries) and know when it's worth it","Store state as an append-only log of events and rebuild it by replaying","Build projections and handle their eventual consistency"],
lead:`<p>CQRS splits a system into a write side that validates commands ("add item to cart") and read sides shaped for fast queries ("cart summary page"). Event sourcing goes further: instead of storing the current state, you store every change as an event (<code>ItemAdded</code>, <code>ItemRemoved</code>) and compute the state by replaying them.</p>
<p>You get a full audit log and can build new read models later by replaying history. The cost: read models lag a little behind, and the design has more moving parts.</p>`,
ex0:[{t:"Rebuild a cart by replaying events",h:`${tr(["Event","Cart after"],[["added book ×1","book 1"],["added pen ×2","book 1, pen 2"],["removed book","pen 2"]])}`,code:R`events = [("added", "book", 1), ("added", "pen", 2), ("removed", "book", 0), ("added", "pen", 1)]

def replay(events):
    cart = {}
    for kind, item, qty in events:
        if kind == "added":
            cart[item] = cart.get(item, 0) + qty
        elif kind == "removed":
            cart.pop(item, None)
    return cart

print(replay(events))          # current state
print(replay(events[:2]))      # state at any point in history`,run:true}],
pit:["Applying CQRS and event sourcing to simple CRUD screens.","Changing the meaning of old events instead of adding new event versions.","Forgetting snapshots, so replaying millions of events takes minutes."],
chk:[{k:"pick",q:"In event sourcing, the source of truth is…",o:["The current state table","The append-only event log","The cache"],a:1,why:"State is derived from events."},
{k:"pick",q:"A read model (projection) is usually…",o:["Strongly consistent","Eventually consistent with the events","The same as the write model"],a:1,why:"It's updated asynchronously from the log."}],
q:[{q:"What is a snapshot in event sourcing?",a:"A saved copy of an entity's state at some event number. To load the entity you read the latest snapshot and replay only the events after it, which keeps loading fast for long-lived entities."}]});

MORE({id:"hld.metrics",
obj:["Tell metrics, logs and traces apart and know what each answers","Define SLIs and SLOs and track an error budget","Alert on user-facing symptoms (latency, errors) rather than every cause"],
lead:`<p>Metrics are numbers over time (requests per second, p99 latency) and are cheap to store and graph. Logs are detailed records of individual events. Traces follow one request across services, showing where its time went.</p>
<p>An SLO turns this into a promise: "99.9% of requests succeed each month". The remaining 0.1% is your <b>error budget</b>. While budget remains you can ship fast; when it's spent, you slow down and fix reliability.</p>`,
ex0:[{t:"Percentiles and an error budget",h:`${tr(["Measure","Value"],[["p50 latency","middle request"],["p99 latency","1 in 100 is slower"],["SLO 99.9% of 1M requests","1,000 failures allowed"],["420 failures so far","58% of the budget left"]])}`,code:R`def percentile(values, p):
    s = sorted(values)
    k = max(0, min(len(s) - 1, round(p / 100 * len(s)) - 1))
    return s[k]

latencies = [12, 15, 11, 14, 13, 250, 16, 12, 14, 900]
print("p50:", percentile(latencies, 50), "ms  p90:", percentile(latencies, 90), "ms")

def budget_left(total, failed, slo=0.999):
    allowed = total * (1 - slo)
    return round(1 - failed / allowed, 2)

print("error budget left:", budget_left(1_000_000, 420))`,run:true}],
pit:["Watching only averages, which hide the slow tail users feel.","Alerting on every CPU spike instead of on user-facing symptoms.","High-cardinality labels (user id) on metrics, which explode storage."],
chk:[{k:"pick",q:"Which tool shows where one slow request spent its time across services?",o:["Metrics","Distributed tracing","Logs only"],a:1,why:"A trace links the spans of one request."},
{k:"val",q:"An SLO of 99.9% over 1,000,000 requests allows how many failures?",a:"1000",why:"0.1% of a million."}],
q:[{q:"What's the difference between an SLI, an SLO and an SLA?",a:"An SLI is the measurement (fraction of requests under 300 ms); an SLO is the internal target for it (99.9% per month); an SLA is a contract with customers, usually looser than the SLO, with penalties such as credits if it's missed."}]});

MORE({id:"hld.bloom",
obj:["Use a Bloom filter to answer \"definitely not present\" or \"probably present\" in little memory","Estimate the number of distinct items with HyperLogLog","Count approximate frequencies with a Count-Min sketch"],
lead:`<p>Sometimes an exact answer costs too much memory and a nearly-right one is fine. A <b>Bloom filter</b> is a bit array plus a few hash functions: adding an item sets a few bits; checking an item looks at those bits. If any is 0, the item was never added. If all are 1, it probably was (a false positive is possible, a false negative isn't).</p>
<p>Databases use Bloom filters to skip disk reads for keys that aren't in a file; crawlers use them to skip URLs already seen.</p>`,
ex0:[{t:"A tiny Bloom filter",h:`${tr(["Action","Bits set / checked","Answer"],[["add \"cat\"","3 bits set",""],["check \"cat\"","all 3 are 1","probably yes"],["check \"dog\"","one bit is 0","definitely no"]])}`,code:R`import hashlib

class Bloom:
    def __init__(self, m=64, k=3):
        self.bits, self.m, self.k = [0] * m, m, k
    def _idx(self, item):
        return [int(hashlib.sha256(f"{i}:{item}".encode()).hexdigest(), 16) % self.m for i in range(self.k)]
    def add(self, item):
        for i in self._idx(item):
            self.bits[i] = 1
    def might_contain(self, item):
        return all(self.bits[i] for i in self._idx(item))

b = Bloom()
for w in ["cat", "car", "cow"]:
    b.add(w)
print([b.might_contain(w) for w in ["cat", "car", "cow"]])   # always True for added items
print(b.might_contain("dog"), sum(b.bits), "bits set of", b.m)`,run:true}],
pit:["Expecting to delete from a plain Bloom filter (use a counting filter).","Undersizing it: the false-positive rate climbs fast as it fills.","Using it where a false positive is unacceptable without a second exact check."],
chk:[{k:"pick",q:"A Bloom filter says \"no\". The item is…",o:["Definitely absent","Probably absent","Probably present"],a:0,why:"No false negatives."},
{k:"pick",q:"Which structure estimates distinct visitors in a few KB?",o:["Bloom filter","HyperLogLog","Count-Min sketch"],a:1,why:"It estimates cardinality from hash patterns."}],
q:[{q:"How does a Count-Min sketch find heavy hitters?",a:"It keeps d rows of w counters with a hash per row; each item increments one counter per row, and its estimated count is the minimum across rows (an overestimate, never under). Combined with a small heap, it tracks the most frequent items in a stream with fixed memory."}]});

MORE({id:"hld.scheduler",
obj:["Store jobs with their next run time and poll for due jobs efficiently","Make sure only one worker runs a job at a time with leases","Retry failed runs with backoff and keep jobs idempotent"],
lead:`<p>A distributed job scheduler is cron for thousands of machines: "run the billing job at 02:00 every day", "send this reminder in 3 days". Jobs live in a database with a <code>next_run_at</code> time. Scheduler nodes repeatedly claim due jobs and hand them to workers.</p>
<p>Claiming must be exclusive: a worker takes a <b>lease</b> (claimed by me until time T). If the worker dies, the lease expires and another worker can pick the job up. Because a job can then run twice, the job itself must be safe to repeat.</p>`,
ex0:[{t:"Claiming due jobs with leases",h:`${tr(["Time","Worker","Job","Result"],[["100","w1","billing (due 90)","leased until 130"],["110","w2","billing","still leased → skip"],["140","w2","billing","w1's lease expired → w2 takes it"]])}`,code:R`jobs = {"billing": {"due": 90, "lease": None}}

def claim(worker, now, lease_for=30):
    taken = []
    for name, j in jobs.items():
        free = j["lease"] is None or j["lease"][1] <= now
        if j["due"] <= now and free:
            j["lease"] = (worker, now + lease_for)
            taken.append(name)
    return taken

print(claim("w1", 100))    # ['billing']
print(claim("w2", 110))    # []: w1 holds the lease
print(claim("w2", 140))    # ['billing']: w1 must have died`,run:true}],
pit:["Two scheduler nodes both firing the same job (no exclusive claim).","Scanning the whole jobs table every second instead of using an index on next_run_at.","Non-idempotent jobs that double-bill when a lease expires mid-run."],
chk:[{k:"pick",q:"A lease that expires lets…",o:["The job run forever","Another worker take over a job whose worker died","Jobs skip their schedule"],a:1,why:"Failures don't strand jobs."},
{k:"pick",q:"Because a job may run twice after a lease expiry, it must be…",o:["Fast","Idempotent","Written in Go"],a:1,why:"Repeating it must be harmless."}],
q:[{q:"How do you schedule millions of one-off delayed tasks efficiently?",a:"Bucket them by due time (per minute) or use a sorted structure keyed by due time (a Redis sorted set, a database index on run_at, or a hierarchical timing wheel), so each tick only touches jobs that are due now instead of scanning everything."}]});

MORE({id:"hld.docs",
obj:["Explain why concurrent edits conflict and why locking the whole document doesn't scale","Transform operations (OT) so edits apply correctly in any order","Know what CRDTs offer and how the server orders and broadcasts edits"],
lead:`<p>In Google Docs, two people type at once. If Ann inserts "Hi " at position 0 while Bo deletes the character at position 5, Bo's position is wrong once Ann's insert lands: everything shifted by 3. <b>Operational transformation</b> fixes this by adjusting each incoming operation against the ones that happened concurrently: Bo's delete at 5 becomes a delete at 8.</p>
<p>A central server puts all operations in one order and broadcasts them; each client transforms what it receives against its own pending edits. CRDTs are an alternative that give every character a unique id so edits merge without a central transformer.</p>`,
ex0:[{t:"Transforming a delete against a concurrent insert",h:`${tr(["Step","Text"],[["start","\"hello world\""],["Ann: insert \"Hi \" at 0","\"Hi hello world\""],["Bo: delete at 5 (meant \" \")","→ transformed to delete at 8"],["result","\"Hi helloworld\""]])}`,code:R`def apply(text, op):
    kind, pos, s = op
    return text[:pos] + s + text[pos:] if kind == "ins" else text[:pos] + text[pos + 1:]

def transform(op, against):
    """Shift op so it still means the same thing after 'against' was applied."""
    kind, pos, s = op
    akind, apos, aval = against
    if akind == "ins" and apos <= pos:
        pos += len(aval)
    elif akind == "del" and apos < pos:
        pos -= 1
    return (kind, pos, s)

doc = "hello world"
ann = ("ins", 0, "Hi ")
bo = ("del", 5, "")                      # Bo wants to delete the space
print(apply(apply(doc, ann), bo))        # wrong: deletes 'l'
print(apply(apply(doc, ann), transform(bo, ann)))   # right: deletes the space`,run:true}],
pit:["Locking the whole document while someone types.","Applying remote operations at their original positions without transforming.","Last-write-wins on the whole document, losing one person's edits."],
chk:[{k:"pick",q:"Ann inserts 3 characters at position 0. Bo's concurrent delete at position 5 should become…",o:["delete at 2","delete at 5","delete at 8"],a:2,why:"Everything after position 0 moved right by 3."},
{k:"pick",q:"In OT-based editors, who decides the order of operations?",o:["Each client","A central server","The fastest typist"],a:1,why:"One order, then clients transform against it."}],
q:[{q:"OT or CRDT: what are the trade-offs?",a:"OT needs a central server to order operations but keeps documents compact and is proven in Google Docs. CRDTs merge without coordination, which suits offline and peer-to-peer editing, at the cost of extra metadata per character and more complex garbage collection."}]});
}
