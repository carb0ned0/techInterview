// System-design lessons (part 2: deep dives and case studies), made easier to learn: objectives,
// a plain-words lead with a concrete scenario, a traced simplest example, pitfalls, checks and extra
// interview questions.
{
const tr = (head, rows) => `<table class="trace"><tr>${head.map(h => `<th>${h}</th>`).join("")}</tr>${rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join("")}</tr>`).join("")}</table>`;

MORE({id:"hld.kvstore",
obj:["Combine partitioning (consistent hashing) and replication into one key-value store design","Tune consistency with N replicas, W write acks and R read acks","Resolve conflicting versions and repair stale replicas"],
lead:`<p>A distributed key-value store (like DynamoDB or Cassandra) offers just <code>put(key, value)</code> and <code>get(key)</code>, but over hundreds of machines. Keys are spread with consistent hashing, and each key is copied to N machines (say 3).</p>
<p>A write succeeds once W of the N replicas confirm; a read asks R replicas and takes the newest answer. If R + W &gt; N, every read overlaps at least one replica that saw the latest write. With N=3, W=2, R=2 you survive one node down and still read your writes. That holds only if W counts the key's own three machines: when a stand-in's copy counts as a confirmation too (a <b>sloppy quorum</b>), a read can miss it.</p>`,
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
chk:[{k:"pick",q:"Read repair means…",o:["Comparing all replicas in the background","Updating a stale replica found during a read","Repeating a failed read on another replica"],a:1,why:"The newest value is written back to replicas that answered with old data. The comparison in the background is called anti-entropy."},
{k:"pick",q:"With N=3, which setting guarantees reads overlap the latest write?",o:["W=1, R=1","W=2, R=2","W=1, R=2"],a:1,why:"2 + 2 > 3."}],
q:[{q:"Three copies, W = 2, R = 2. You load a shared cart twice: first the milk is in it, a moment later it's gone, and nobody took it out. How can that be?",a:R`<p>The write is still on its way. "Every read meets the newest value" is only true for a write that two nodes have confirmed.</p>
<p>Say somebody has just put the milk in. The write goes to all three nodes, but so far only A has it. My first read asks A and B: A has the newer version, so I see milk. My second read asks B and C. Neither has heard of it, so the milk is gone. Soon after, all three have it.</p>
<p>The cure: repair before you answer. The first read sees that B is behind. So the coordinator writes the milk to B, waits for B's "saved", and only then answers me. Now two nodes have it, and every later read meets at least one of them.</p>
<p>That costs one more trip, but only when the copies differ, and they rarely do.</p>`,f:[["Wouldn't it be simpler to ask all three nodes, so R = 3?","It would help, because then every read asks A as well. But a single node that's down would stop all reads of its keys. That's a high price for something that rarely happens."],["With this repair, is the cart safe when two people change it at the same moment?",R`No. Both read version 7, both add something, and both write it back. So one change is lost, or there are two versions to merge. Reading, changing and writing are three steps. For that, the store needs a write with a condition: "only if it's still version 7".`]]}]});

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
chk:[{k:"pick",q:"Main advantage of Snowflake ids over random UUIDs?",o:["They're harder to guess and need no clock","They're roughly in time order and only 64 bits","They're unique without a machine ID"],a:1,why:"Sorted IDs keep B-tree inserts local, and 64 bits are half the size of a UUID. The price: each machine needs its own ID and a clock that doesn't go backwards."},
{k:"val",q:"With a 12-bit sequence, how many ids can one machine make per millisecond?",a:"4096",why:"2¹² = 4,096."}],
q:[{q:"How does a ticket server with ID ranges work?",a:"A central service hands each app server a block of ids (say 1,000 at a time); the server uses them locally and asks for a new block when it runs out. It's simple and ids stay small, but ids aren't time-ordered across servers and some are lost when a server restarts."},
{q:"What happens if the clock moves backwards on a Snowflake machine?",a:"It could reissue a timestamp it already used and create duplicate ids. So each worker remembers the last timestamp. If the clock is only a few milliseconds behind it, the worker waits, or goes on counting with the last timestamp. If the jump is larger, it refuses to make ids and raises an alarm."}]});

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
chk:[{k:"pick",q:"Bo is offline when a message arrives. What happens?",o:["The sender's phone keeps it until Bo is back","It's stored, and Bo gets a push notification","The sender gets an error and tries again later"],a:1,why:"The server keeps it, and Bo's phone fetches it on reconnect. The sender's phone may be offline itself by then."},
{k:"pick",q:"How should messages in one chat be ordered?",o:["By the time shown on the sending phone","By a sequence number from the server","By the order in which each phone gets them"],a:1,why:"One authority, one order. Phone clocks differ, and messages can reach each phone in a different order."}],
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
chk:[{k:"pick",q:"An app mixes fan-out on write and fan-out on read. Lena follows a friend with 300 followers and a star with 80 million. Both post at 8:00, and she opens the app at 9:00. Which of the two posts was already in her feed before that?",o:["Both of the posts","Neither of the posts","Only the friend's post","Only the star's post"],a:2,why:"The friend's post was written into 300 feeds at 8:00, and Lena's is one of them. Nobody does that for the star. The star's post waits until somebody opens the app, and then it is put between the others, so Lena doesn't notice the difference. With fan-out on write alone, both posts would have been there before her. With fan-out on read alone, neither of them."},
{k:"pick",q:"Fan-out on write makes which operation fast?",o:["Publishing a post","Reading the feed","Following an account"],a:1,why:"The feed is already built, so reading it is one lookup. Posting gets slower: it costs one write per follower."}],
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
chk:[{k:"pick",q:"At a video site, the machines that turn each upload into 1080p, 720p and 480p are all broken for an hour. What do the viewers notice?",o:["Videos stop when a player wants to change the quality","New videos appear later, and all the others play as usual","Every video plays, but only in the quality of its upload"],a:1,why:"These machines do their work once, after the upload: they make every quality for all viewers. From then on, each version lies ready in small files that only have to be fetched. To change from 1080p to 480p, the player takes its next file from the other version, and nobody has to work out anything at that moment. Only the new uploads have to wait until the machines run again."},
{k:"pick",q:"Transcoding should be triggered by…",o:["The upload request handler, synchronously","A queue that feeds worker machines","The CDN"],a:1,why:"It's slow, bursty background work."}],
q:[{q:"A film becomes 9,000 transcoding jobs on many workers. How do you know when it's ready to watch?",a:R`<p>I'd save <b>which</b> jobs are done, not how many. Each finished job adds one row with video, segment and quality, and that combination is unique. When all 9,000 rows are there, one last step writes the manifest and sets the video to "ready".</p>
<p>A counter looks easier, but it can go wrong. A queue may deliver a job twice, for example when a worker is so slow that another one gets its job. Both finish, both add 1, and the counter reaches 9,000 while a segment is still missing. With rows, the second finish changes nothing.</p>
<p>The rows also show which jobs are missing, so I can start exactly those again. And nobody has to wait for all 9,000. They are 1,800 segments of 4 seconds in 5 qualities. When the 1,800 rows of one low quality are there, a first manifest is enough to start watching.</p>`,f:[["The last two jobs finish at the same moment. Can it happen that nobody starts the last step?",R`Yes, if both count before their own row is committed: each misses the row of the other. So commit first, then count. Now both may see 9,000, so let only one win: set the status from "processing" to "packaging" with a conditional update.`],["One segment fails again and again. What do you do?",R`After a few tries, put the job aside in a dead-letter queue, set the video to "failed" and tell the creator. Often the file itself is broken, and then more tries don't help.`]]}]});

MORE({id:"hld.uber",
obj:["Track drivers' locations with frequent updates in an in-memory geo index","Find nearby drivers by searching grid cells around the rider","Match a rider to a driver without assigning one driver twice"],
lead:`<p>Every few seconds, each active driver's app sends its location. Storing millions of updates per minute in a normal database is too slow, so locations live in memory, indexed by a grid (geohash or H3 cells). To find drivers near a rider, look in the rider's cell and the neighbouring cells.</p>
<p>Matching must not offer the same driver to two riders: lock the driver (a short reservation with expiry) while the offer is pending.</p>`,
ex0:[{t:"A grid index for nearby drivers",h:`${tr(["Driver","Location","Cell (1 km grid)"],[["d1","(0.2, 0.3)","(0, 0)"],["d2","(1.1, 0.4)","(1, 0)"],["d3","(5.0, 5.0)","(5, 5)"]])}`,code:R`import math

cells, pos = {}, {}                    # who is in each cell, and where each driver was last seen
def cell(x, y, size=1.0):
    return (math.floor(x / size), math.floor(y / size))

def update(driver, x, y):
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
chk:[{k:"pick",q:"For one minute, the database with all the trips doesn't answer. The other servers of the ride app are running. You open the app and want to go home. What can you do in this minute?",o:["See the cars near you, but not order one","Order a car, but not see those near you","Neither see the cars near you nor order one"],a:0,why:"The map only needs to know where the cars are now. The drivers' phones send that every few seconds, and nobody looks it up in this database. An order is different: who drives whom must be stored safely before a car sets off. Otherwise a crash could wipe it out, or two riders could be promised the same car. So for this minute, the app can only ask you to try again."},
{k:"pick",q:"Driver locations are best kept…",o:["In a SQL table updated every 4 s","In memory, indexed by grid cell","In object storage"],a:1,why:"High write rate, short-lived data."}],
q:[{q:"A driver loses the mobile connection for five minutes in the middle of a trip. What happens to the trip and to the fare?",a:R`<p>The trip goes on, because silence says nothing about it. Only a clear event ends a trip: the driver presses "End", or support closes it. A missing position only changes what the rider sees: "last seen 2 minutes ago".</p>
<p>The phone goes on working. It saves its position every few seconds, with the time and a running number, and sends them all later. The server sorts them by number and drops what it already has. So the fare comes from the whole route, not only from what arrived live.</p>
<p>If the phone was really off, there's a hole. At 50 km/h, five minutes are about 4 km. A straight line across it is usually too short, so the server fills in the most likely way along the roads.</p>
<p>If the price was fixed before the trip, the route matters only after a big detour or a complaint.</p>`,f:[[R`The driver presses "End" while there's no connection. What now?`,"The phone saves the event and sends it later, with the number of seconds that have passed since then. So the rider doesn't pay for the time in between. If the message comes twice, nothing happens: the trip has ended already."],["What does the rider's map show during the gap?","The last known place, and how old it is. For a few seconds the app may move the car along the planned route, because that looks smoother. After half a minute, a moving car would be a lie."]]}]});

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
chk:[{k:"pick",q:"Why a separate queue per channel?",o:["So that each message goes out on only one channel","So that one slow provider doesn't delay the others","So that messages to one user arrive in the right order"],a:1,why:"Each channel has its own backlog and its own retries, so trouble with SMS stays with SMS. One notification can still go out on several channels: it's put into each of their queues."},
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
pit:["Treating http://x.com/a and http://X.com/a#top as different pages.","Crawl traps: infinite calendars or session ids in URLs.","Ignoring robots.txt and getting blocked."],
chk:[{k:"pick",q:"Your crawler has just fetched a page from <code>shop.example</code>. It still has to fetch 50 pages of this shop and one page of <code>blog.example</code>. What should it do next?",o:["Fetch nothing, until the shop has rested a little","Fetch the next page of the shop, and then the next","Fetch the page of the blog, and let the shop rest"],a:2,why:"Between two requests, a site needs a break. Otherwise a small one gets slow for its visitors, or it blocks you. But that's no reason to stand still: the blog is another site, and you haven't just asked it for a page. So a crawler can be polite to everybody and still be busy all the time."},
{k:"pick",q:"A memory-efficient way to remember billions of seen URLs is…",o:["A Python list","A Bloom filter","A text file"],a:1,why:"Small, with rare false positives."}],
q:[{q:"After two weeks of crawling, you find a bug: the parser has missed half of the links. Do you have to start all over again?",a:R`<p>No, if I've kept the pages. That's why the fetchers first store every page exactly as it came, and a separate program reads the links out of it. Then a bug in the parser costs computing time, but no second download.</p>
<p>I repair the parser and run it over the stored pages. The links go through the seen set as usual, so only the missing ones get into the frontier. That's fast, because the slow part of a crawl is the polite waiting for other people's servers. 500 million pages of 100 KB are 50 TB. A hundred machines that read 100 MB per second each are through in about an hour and a half. Fetching the pages again would take another two weeks.</p>
<p>The price is the storage. And the copies get old: links that a site has added since then are only found at the next visit.</p>`,f:[["A page from last week now answers with an error. Do you delete it from the search index?","It depends on the error. A 404 says that there's no such page: look again a few days later, and then delete it. A 500 or no answer at all says that the server has a problem. Then keep the old copy and come back later."],["robots.txt itself answers with a 500. May you crawl the site?","No. The standard says: if the server fails here, act as if everything were forbidden, and ask again later. A 404 is different: then the site has no such file, and you may fetch everything."]]}]});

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
chk:[{k:"pick",q:R`"train times" is the most popular of all searches that begin with t. In which of the stored lists of suggestions does it have to be?`,o:["Only in the list for t, where all these searches begin",R`Only in the list for "train times", the complete search`,"In the lists for t, ta, tb, tc and so on, as far as tz","In the lists for t, tr, tra and so on, to the last letter"],a:3,why:R`Somebody who has typed "tra" still wants to see "train times". Each beginning has a list of its own, and the search box shows only the one for what has been typed so far. So "train times" must be in the list of every one of its beginnings. In the list for "ta" it would be wrong: no search that begins with "ta" can become "train times".`},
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
chk:[{k:"pick",q:"Two devices edited the same file offline. A safe default is…",o:["Keep the one that was saved last","Keep both, one as a conflicted copy","Merge both versions into one file"],a:1,why:"If you keep only the last version, the other edit is lost. A merge needs a program that understands the format, and a sync service stores every kind of file. With a conflicted copy nothing is gone, and a person can decide."},
{k:"pick",q:"Naming chunks by content hash gives you…",o:["Encryption and protection against copying","Deduplication and cheap change detection","Compression and faster reads from the disk"],a:1,why:"Same content, same name: a chunk is stored once, and comparing two lists of hashes shows what changed. A hash neither hides the content nor makes it smaller."}],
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
chk:[{k:"pick",q:"Ana has clicked on a seat in the ticket shop and is still looking for her card. Ben has his card ready and wants the same seat. What can he do?",o:["Take another seat, or try this one again later","Pay before Ana does, and then the seat is his","Pay as well, and get his money back if Ana pays"],a:0,why:"With her click, Ana has put a hold on the seat. As long as it lasts, nobody else can have it, however fast they pay. If the first payment decided, people would type in their card numbers and then lose the seat to somebody who types faster. But perhaps Ana doesn't buy it after all, so a second look later can be worth it."},
{k:"pick",q:"A virtual waiting room mainly…",o:["Reserves a seat for everyone who is in it","Limits how many users shop at once","Keeps unpaid seats until they expire"],a:1,why:"Admission control protects the system and makes it fair. A place in the queue isn't a seat yet: seats are reserved later, by a hold."}],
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
{k:"pick",q:"The provider call timed out. You should…",o:["Retry with a new idempotency key, so that it isn't rejected","Retry with the same idempotency key, so that nobody pays twice","Cancel the order, as a timeout means that nothing was charged"],a:1,why:"A timeout leaves the outcome open: the charge may have succeeded. The same key returns the first result, while a new key could charge the customer twice. Asking the provider for the status works too."}],
q:[{q:"What is payment reconciliation?",a:"A regular job that compares your ledger with the provider's and bank's settlement reports, transaction by transaction. Mismatches (missing, duplicated or different amounts) are flagged for automatic fixes or manual review."}]});

MORE({id:"hld.leaderboard",
obj:["Keep a live ranking with a sorted set (Redis ZSET): update score, get rank, get top N","Shard leaderboards by region, period or game when one is too big","Approximate ranks for huge populations with score buckets"],
lead:`<p>A game leaderboard needs three operations to be fast: add points to a player, show the top 10, and tell a player their rank among millions. Sorting millions of rows with ORDER BY on every request is far too slow. An index on the score makes the top 10 quick, but for the rank of one player the database still has to count everybody above them.</p>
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
chk:[{k:"pick",q:"A weekly leaderboard is easiest as…",o:["A new sorted set per week","A column per week","Deleting scores every Monday"],a:0,why:"Separate keys, expired when no longer needed."},
{k:"pick",q:"Which structure gives O(log n) update and rank?",o:["Max-heap / priority queue","Sorted set / balanced tree","Hash map / counting table"],a:1,why:"It keeps members ordered as scores change, so a rank is a position lookup. A heap only knows its largest item, and a hash map has no order at all."}],
q:[{q:"The weekly board should now show the points of the last 7 days, and not of this calendar week. What changes?",a:R`<p>Adding points isn't enough any more: they also have to go away again. With a calendar week, I only add, and start with an empty board on Monday. With "the last 7 days", one old day drops out every night, and each player loses what they scored on that day.</p>
<p>So I keep one sorted set for each day, and one for the total. A new score goes into today's set and into the total. After midnight, a job reads the set of the day that drops out, and takes those points off the total, player by player. For 10 million players, at a gentle 10,000 changes per second, that takes about 17 minutes.</p>
<p>The limit: points run out at midnight, not exactly 7 days after the match. For most games that's fine, if the rules say so. An exact version would have to remember when each match runs out.</p>`,f:[["While this job runs, some players have lost their old points and others haven't. Is that a problem?","Yes: for some minutes the ranks are unfair. So build the new total next to the old one, from the sets of the six days before today, and let the app switch when it's ready. From midnight on, new scores go into both totals."],["Redis can add up seven sorted sets with one command, <code>ZUNIONSTORE</code>. Why not do that every night?","For a small game, do it: that's one line. But Redis runs one command at a time. With many millions of players, this one takes many seconds, and in that time nobody gets an answer."]]},
{q:"How do you break ties fairly?",a:"Combine score with a tie-breaker into the sort key, for example the time the score was reached (earlier wins). In Redis you can put both into the score itself, like score × 10⁷ + (10⁷ − seconds since the round began). Keep the numbers small: a Redis score is a floating-point number, exact only up to about 9 × 10¹⁵."}]});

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
chk:[{k:"pick",q:"The limit is 100, and the shared counter is at 98. In the same millisecond, three gateways each send it <code>INCR</code> for a request: add 1, and tell me the new number. How many of the three requests may go through?",o:["None of them","Two of them","All three of them"],a:1,why:"However close together they come, the counter takes one after the other: 99, 100, 101. Each gateway looks at the number that it gets back, and only 101 is over the limit. No gateway gets to see the old 98, so nobody can believe that there is room for all three."},
{k:"pick",q:"For a public read API, if the limiter store is down you would usually…",o:["Fail open: allow requests and alert","Fail closed: reject requests and alert","Fail over: count in the main database"],a:0,why:"For reads, availability usually matters more than a strict limit. Failing closed suits endpoints such as login, and the main database shouldn't take an extra write for every request."}],
q:[{q:"Your API has had no limit so far. How do you introduce one without locking out your best customers?",a:R`<p>By only counting at first. For two weeks, the limiter runs with a trial limit, refuses nobody, and writes into the log: "this one would have been refused". Then I know who would be hit, and how often.</p>
<p>From this data I choose the number. If the busiest honest customer sends 800 requests a minute and a broken program sends 50,000, then 2,000 is a good limit. Whoever comes close to it gets a message beforehand, or a higher limit.</p>
<p>Next, every answer says in its headers how much is left, so that programs can slow down. Then I switch the limit on: for 1% of the customers, for 10%, for all. One switch turns it off at once.</p>
<p>If the API is going down right now, I don't have two weeks. Then I set a high limit today that stops only the worst cases, and do the rest afterwards.</p>`,f:[["A customer was refused after 80 requests, although the limit is 100. Where do you look?","At what was counted. Automatic retries and refused requests may count too, a colleague may use the same key, or another gateway has fetched the last permits in advance. So for each refusal, the log should say which rule it was, for which key, and what the counter said."]]},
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
chk:[{k:"pick",q:"The conversation is longer than the context window. A common approach is…",o:["Keep the oldest messages and drop the newest ones","Keep the newest messages and summarise the older ones","Keep all of them and ask the model for a shorter answer"],a:1,why:"Recent turns matter most, and a summary keeps the gist of the rest. A shorter answer doesn't help when the prompt alone no longer fits."},
{k:"pick",q:"Why stream tokens to the client?",o:["The model writes the whole reply in less time","The user can read while the rest is being written","The server needs fewer tokens for the same reply"],a:1,why:"Time to first token is what users feel. The model works just as long and writes just as many tokens either way."}],
q:[{q:"You stream the answer word by word, but the safety check wants to see the whole text. What do you do?",a:R`<p>I check it in pieces, and the user stays a little behind the model. The server holds back the newest 40 tokens, checks them together with the text before them, and only then sends them on. If the model writes 50 tokens per second, that's a delay of 0.8 seconds. If the check says no, I stop the model and replace the answer with a short notice.</p>
<p>The size of the piece is the trade-off. One word alone often says nothing, so short pieces let more through. Long ones see more, but the user waits longer.</p>
<p>A lot can be caught earlier: the <b>question</b> is checked while the model is already starting, which costs hardly any time.</p>
<p>And where one wrong sentence can do real harm, for example in an app for children, I don't stream at all. The page says "checking the answer", and then shows the finished text.</p>`,f:[["Something bad got through, and the user has already read half of it. What now?","You can't take it back, so stop, remove the text from the page and say so openly. Save the case for your tests. And leave the removed text out of the history that goes to the model with the next question."],["The check takes 300 ms for each piece. Does the stream stutter?","Not if it runs beside the stream: while one piece is checked, the model writes the next one. Each piece arrives 300 ms later, but they keep coming at the same speed. It only stutters if the check takes longer than the model needs for the next piece."]]}]});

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
chk:[{k:"pick",q:"An app knows 2 million cafés. In your square of the map and the 8 squares around it there are 40, and the app shows you the 10 nearest of these. How many distances does it have to work out?",o:["10","40","2 million"],a:1,why:"The squares throw away nearly all of the 2 million, and nothing is measured for that. But they don't tell you which of the 40 is the nearest. So the app works out the distance to each of these 40, sorts them and shows 10. It can't measure only those 10: before that, nobody knows which ones they are."},
{k:"pick",q:"Why also search neighbouring cells?",o:["A nearby point can be just across a cell edge","A point near an edge is stored in two cells","Nine small searches are faster than a single one"],a:0,why:"Cell edges are arbitrary lines: a point a few metres away can lie in the next cell. Each point is stored in exactly one cell."}],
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
chk:[{k:"pick",q:"A library book is borrowed, brought back and borrowed again. System A stores where each book is now. System B uses event sourcing. How many entries do these three steps leave behind in each system?",o:["1 in A and 3 in B","1 in A and 1 in B","3 in A and 3 in B","3 in A and 1 in B"],a:0,why:"B stores each step as an event and deletes none of them: borrowed, brought back, borrowed again. It makes no difference that the first two cancel each other out. A has one line for each book, and each step writes over what was there before. B can work out from its three events where the book is now. But A's one line doesn't show that the book was back for a while."},
{k:"pick",q:"A read model (projection) is usually…",o:["As current as the write model","A little behind the write side's events","Built with the same tables as the write model"],a:1,why:"It's updated asynchronously from the log, so it's eventually consistent. Its tables are shaped for one kind of query, not like the write model."}],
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
chk:[{k:"pick",q:"Which tool shows where one slow request spent its time across services?",o:["Latency metrics","Distributed tracing","Structured error logs"],a:1,why:"A trace links the timed spans of one request across services. Metrics summarise many requests, and a log line describes a single event."},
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
chk:[{k:"pick",q:"Which structure estimates distinct visitors in a few KB?",o:["Bloom filter","HyperLogLog","Count-Min sketch"],a:1,why:"It estimates cardinality from hash patterns."},
{k:"pick",q:"A Bloom filter says \"no\". The item is…",o:["Definitely absent","Probably absent","Probably present"],a:0,why:"No false negatives."}],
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
chk:[{k:"pick",q:"A lease that expires lets…",o:["The scheduler delete a job that has taken too long","Another worker take over a job whose worker died","A slow worker keep its job until it has finished"],a:1,why:"A claim is only valid for a limited time, so a dead worker can't block a job forever. A slow worker that's still alive has to renew its lease with heartbeats."},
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
q:[{q:"A comment is attached to a sentence, and somebody types in front of it. How does the comment stay in the right place?",a:R`<p>It moves along with the text. A comment stores a range, for example letters 40 to 52, and the version of the document that these numbers belong to. If somebody inserts 10 letters before it, the session server turns the range into 50 to 62. It does this with every operation, just as it moves operations past each other.</p>
<p>With a CRDT it's even easier. The comment remembers the <b>names</b> of its first and its last letter, and nothing has to move.</p>
<p>Two cases need a rule. What if somebody types exactly at the edge? I'd say: letters in the middle belong to the comment, letters right before or after it don't. And if the whole sentence is deleted, start and end fall together. Then I don't delete the comment. I show it at the side as "the text was deleted", because somebody may undo that.</p>`,f:[["Somebody deletes the sentence and then presses undo. Does the comment find its place again?","Only if you planned for it. After the deletion the range is empty, and the undo inserts letters that don't belong to it. So save the old range together with the deletion, and let the undo bring back both."],["A document has 2,000 comments. Is it too slow to move them all with every change?","No, that's 2,000 comparisons and additions, which take a server less than a millisecond. If it ever gets too much, store each range relative to its paragraph. Then a change only moves the comments in the same paragraph."]]}]});
}
