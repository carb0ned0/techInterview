// System-design lessons (part 1: building blocks), made easier to learn: objectives (obj), the idea
// in plain words with a concrete scenario (lead), the simplest case traced step by step (ex0),
// common mistakes (pit), check-yourself questions (chk), and extra interview questions (q).
{
const tr = (head, rows) => `<table class="trace"><tr>${head.map(h => `<th>${h}</th>`).join("")}</tr>${rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join("")}</tr>`).join("")}</table>`;

MORE({id:"hld.intro",
obj:["Run a system design interview in clear stages: requirements, estimates, API, data, high-level design, deep dives","Separate functional requirements from non-functional ones (scale, latency, availability, consistency)","Keep a written list of decisions and trade-offs as you go"],
lead:`<p>A system design interview gives you a vague prompt ("design a URL shortener") and 45 minutes. Nobody expects a perfect system. They want to see you turn vagueness into a plan: ask what it must do, how big it is, then sketch something simple that works and improve the weakest part.</p>
<p>Think of it like an architect meeting a client. Before drawing anything, they ask: how many people live here, what's the budget, any must-haves? Then a rough floor plan, then details for the tricky rooms. Skipping straight to "we'll use Kafka and Cassandra" is like choosing tiles before knowing how many bedrooms there are.</p>`,
ex0:[{t:"Turning a prompt into requirements and a time plan",h:`<p>A tiny helper that keeps the interview on schedule.</p>${tr(["Stage","Minutes","Output"],[["Requirements","5","features, users, scale, latency, consistency"],["Estimates","5","QPS, storage, bandwidth"],["API + data model","5","endpoints, tables, keys"],["High-level design","10","boxes and arrows"],["Deep dives","15","the two or three hardest parts"],["Wrap-up","5","bottlenecks, failures, what comes next"]])}`,code:R`PLAN = [("Requirements", 5), ("Estimates", 5), ("API + data model", 5),
        ("High-level design", 10), ("Deep dives", 15), ("Wrap-up", 5)]

def schedule(start_minute=0):
    t = start_minute
    for stage, minutes in PLAN:
        print(f"{t:02d}-{t + minutes:02d} min  {stage}")
        t += minutes

schedule()`,run:true}],
pit:["Drawing boxes before agreeing on requirements and scale.","Naming technologies instead of explaining why (\"Kafka\" is not a design).","Spending the whole time on one component and never covering failures or bottlenecks."],
chk:[{k:"pick",q:"Which is a non-functional requirement?",o:["Users can post a photo","p99 feed load under 200 ms","Users can follow each other"],a:1,why:"Latency is a quality the system must have, not a feature it offers."},
{k:"pick",q:"What should you do first after hearing the prompt?",o:["Choose the database, as the rest depends on it","Ask which features matter and what scale it needs","Sketch the main boxes, so that you have a base"],a:1,why:"Requirements decide everything else: the numbers, the database and the boxes."}],
q:[{q:"How do you handle a deep-dive question on a component you don't know well?",a:"Say what you do know and reason from first principles: what it must guarantee, where the bottleneck would be, how you'd measure it, and what the simplest working version is. Interviewers reward clear reasoning and honest trade-offs over name-dropping."}]});

MORE({id:"hld.estimation",
obj:["Turn daily users into requests per second, including peak traffic","Estimate storage and bandwidth from object sizes and retention","Round aggressively with powers of ten so the maths stays quick"],
lead:`<p>Estimation tells you whether one server is enough or you need a thousand. You don't need precise numbers, just the right order of magnitude: is it 100 requests per second, or 100,000?</p>
<p>Example: 10 million daily users each load 20 pages a day. That's 200 million requests a day. A day has about 100,000 seconds (86,400 rounded), so about 2,000 requests per second on average, and maybe 2–3× that at peak. One well-built server handles a few thousand simple requests per second, so you'd want a handful behind a load balancer.</p>`,
ex0:[{t:"From daily users to QPS and storage",h:`${tr(["Step","Value"],[["daily users × actions","10M × 20 = 200M requests/day"],["÷ 10⁵ seconds/day","≈ 2,000 QPS average"],["× 3 peak factor","≈ 6,000 QPS peak"],["writes: 10M × 2 posts × 1 KB","20 GB/day ≈ 7 TB/year"]])}`,code:R`def estimate(dau, actions_per_user, peak=3, writes_per_user=0, bytes_per_write=0):
    per_day = dau * actions_per_user
    avg_qps = per_day / 86_400
    storage_year = dau * writes_per_user * bytes_per_write * 365
    return round(avg_qps), round(avg_qps * peak), storage_year

avg, peak, year = estimate(10_000_000, 20, writes_per_user=2, bytes_per_write=1_000)
print("average QPS:", avg)                  # about 2,300
print("peak QPS:", peak)
print("storage per year: %.1f TB" % (year / 1e12))`,run:true}],
pit:["Forgetting the peak: average traffic hides the evening spike.","Mixing bits and bytes (bandwidth is usually quoted in bits per second).","Doing exact arithmetic out loud; round to 1, 2 or 5 × a power of ten."],
chk:[{k:"val",q:"About how many seconds are in a day, rounded to a power of ten?",a:"100000",why:"86,400 ≈ 10⁵, which makes dividing easy."},
{k:"pick",q:"1 billion requests per day is roughly how many per second?",o:["1,000","10,000","100,000"],a:1,why:"10⁹ / 10⁵ = 10⁴."}],
q:[{q:"Estimate the memory needed to cache the hottest 20% of 500 million URLs, each about 500 bytes.",a:"20% of 500M is 100M entries; × 500 bytes = 50 GB, plus overhead (keys, pointers) of maybe 2× → around 100 GB. That fits in the RAM of a few cache servers, so a small Redis cluster works."}]});

MORE({id:"hld.scaling",
obj:["Compare vertical scaling (a bigger machine) with horizontal scaling (more machines)","Make a service stateless so any server can handle any request","Find the next bottleneck after you add servers (usually the database)"],
lead:`<p>When one server gets slow you can buy a bigger one (vertical scaling) or add more of the same (horizontal). Bigger machines are simple but hit a ceiling and are a single point of failure. More machines scale further, but only if any machine can handle any request.</p>
<p>That's what <b>stateless</b> means: the server keeps nothing between requests. Sessions, carts and uploads live in a shared store (Redis, a database, object storage). Then a load balancer can send each request anywhere, and you can add or remove servers at will.</p>`,
ex0:[{t:"Why session state breaks horizontal scaling",h:`${tr(["Request","Server","Session in server memory?","Result"],[["login","A","stored on A","ok"],["view cart","B","B has nothing","logged out!"],["(sessions in Redis) view cart","B","reads Redis","ok"]])}`,code:R`shared_sessions = {}                 # stands in for Redis

class Server:
    def __init__(self, name, use_shared):
        self.name, self.local, self.use_shared = name, {}, use_shared
    def store(self, user):
        (shared_sessions if self.use_shared else self.local)[user] = "logged in"
    def check(self, user):
        return (shared_sessions if self.use_shared else self.local).get(user, "logged out")

for shared in (False, True):
    a, b = Server("A", shared), Server("B", shared)
    a.store("ann")                     # login lands on A
    print("shared store" if shared else "local memory", "->", b.check("ann"))  # next request on B`,run:true}],
pit:["Keeping sessions or uploaded files on one server's disk.","Scaling the app tier while every server still hits one database.","Autoscaling on CPU when the real bottleneck is a downstream service."],
chk:[{k:"pick",q:"Which makes horizontal scaling easiest?",o:["Servers that keep each user's session in their own memory","Servers that keep all sessions in one shared store","Servers that copy every session to all the other servers"],a:1,why:"Such servers are stateless and interchangeable: any of them can answer any request, so you can add or remove one at any time. If every server gets a copy of every session, each new server makes more work for all the others."},
{k:"pick",q:"You double the app servers but latency stays the same. Most likely?",o:["The load balancer is too fast","The database is the bottleneck","Python is slow"],a:1,why:"Adding servers in front of a saturated database doesn't help."}],
q:[{q:"What are sticky sessions, and why are they a trade-off?",a:"The load balancer pins a user to one server (by cookie or IP) so in-memory state works. It's simple, but load spreads unevenly, a server failure logs those users out, and scaling down is disruptive. Prefer a shared session store and stateless servers."}]});

MORE({id:"hld.lb",
obj:["Explain what a load balancer does: spread requests, health-check servers, remove bad ones","Compare round robin, least connections and hashing","Tell layer 4 (TCP) from layer 7 (HTTP) load balancing"],
lead:`<p>A load balancer sits in front of a pool of servers and decides which one handles each request. It keeps checking that servers are healthy (for example, by calling <code>/health</code> every few seconds) and stops sending traffic to ones that fail.</p>
<p>The simplest rule is round robin: 1, 2, 3, 1, 2, 3. If some requests are slow, <b>least connections</b> does better, sending each new request to the server with the fewest in progress. Hashing on a user id sends the same user to the same server, which helps caching.</p>`,
ex0:[{t:"Round robin vs least connections",h:`<p>Request durations: one slow request (9 s) and several fast ones (1 s).</p>${tr(["Request","Round robin picks","Least connections picks"],[["r1 (slow)","A","A"],["r2","B","B"],["r3","A (busy with slow r1!)","B (A still busy)"],["r4","B","B (A still busy with r1)"]])}`,code:R`def round_robin(n_servers, n_requests):
    return [i % n_servers for i in range(n_requests)]

def least_connections(n_servers, durations):
    busy_until = [0] * n_servers
    picks = []
    for t, d in enumerate(durations):          # one request arrives per second
        active = [1 if busy_until[s] > t else 0 for s in range(n_servers)]
        s = min(range(n_servers), key=lambda s: (active[s], s))
        busy_until[s] = max(busy_until[s], t) + d
        picks.append("AB"[s])
    return picks

print("round robin:", ["AB"[s] for s in round_robin(2, 4)])
print("least conn: ", least_connections(2, [9, 1, 1, 1]))`,run:true}],
pit:["The load balancer itself as a single point of failure (run two, with failover).","Health checks that only test that the process is up, not that it can reach its database.","Cutting servers off abruptly on deploy instead of draining in-flight requests."],
chk:[{k:"pick",q:"Requests vary a lot in duration. Which strategy spreads load best?",o:["Round robin","Least connections","Hashing the client IP"],a:1,why:"It accounts for work still in progress: a server with a slow request gets fewer new ones. Round robin and hashing don't look at how busy a server is."},
{k:"pick",q:"Which load balancer can route /api and /images to different pools?",o:["Layer 4","Layer 7","Neither"],a:1,why:"Only a layer 7 balancer reads the HTTP path."}],
q:[{q:"What is connection draining?",a:"Before removing a server (deploy, scale-in), the load balancer stops sending it new requests but lets in-flight ones finish, up to a timeout. Combined with a readiness check that fails first, this gives zero-downtime deploys."}]});

MORE({id:"hld.caching",
obj:["Use cache-aside: read from the cache, fall back to the database, then fill the cache","Choose a TTL and an invalidation strategy, and know when stale data is acceptable","Spot cache stampedes and hot keys, and know their fixes"],
lead:`<p>A cache keeps recent answers in fast memory so you don't ask the slow database again. Reading from Redis takes well under a millisecond; a database query might take 5–50 ms. If 90% of reads hit the cache, the database sees a tenth of the traffic.</p>
<p>The common pattern is <b>cache-aside</b>: on a read, check the cache; on a miss, read the database and store the result with an expiry (TTL). On a write, update the database and <b>delete</b> the cache entry so the next read fetches fresh data.</p>`,
ex0:[{t:"Cache-aside, traced",h:`${tr(["Step","Cache","Database calls"],[["get(42) – miss","{} → {42: Ann}","1"],["get(42) – hit","{42: Ann}","1"],["update(42, Bo): write DB, delete key","{}","2"],["get(42) – miss again","{42: Bo}","3"]])}`,code:R`db = {42: "Ann"}
cache, db_calls = {}, [0]

def get(uid):
    if uid in cache:
        return cache[uid]
    db_calls[0] += 1
    cache[uid] = db[uid]
    return cache[uid]

def update(uid, name):
    db_calls[0] += 1
    db[uid] = name
    cache.pop(uid, None)        # invalidate, don't write the cache

print(get(42), get(42), db_calls[0])   # Ann Ann 1
update(42, "Bo")
print(get(42), db_calls[0])            # Bo 3`,run:true}],
pit:["Writing the new value into the cache on update: a race can leave the old value there until it expires, or forever without a TTL.","No TTL, so a missed invalidation means stale data forever.","Many requests missing the same hot key at once and all hitting the database (a stampede)."],
chk:[{k:"pick",q:"On an update, cache-aside usually…",o:["Writes the new value to the database and to the cache","Writes the database and then deletes the cache entry","Writes the cache, which updates the database later"],a:1,why:"Deleting avoids races that leave stale values cached, and the next read loads the fresh value. Writing to both is write-through; updating the database later is write-back."},
{k:"val",q:"90% of reads hit the cache. What fraction reach the database? (as a decimal)",a:"0.1",why:"Only misses reach the database."}],
q:[{q:"How do you prevent a cache stampede on a hot key?",a:"Let one request recompute while others wait or get the stale value (a lock or request coalescing), refresh popular keys before they expire, and add random jitter to TTLs so many keys don't expire together."}]});

MORE({id:"hld.cdn",
obj:["Explain how a CDN serves files from an edge server near the user","Control caching with Cache-Control headers and versioned file names","Decide what can go through a CDN (static assets, video, some API responses)"],
lead:`<p>A CDN is a network of servers spread around the world. When someone in Tokyo requests your logo, a Tokyo edge server answers from its cache instead of your origin server in Virginia, saving 150 ms of round trips and taking load off you.</p>
<p>The trick for updates: never change a cached file in place. Name files by their content (<code>app.3f9a1c.js</code>), cache them "forever", and point your HTML at the new name when you deploy. The old file simply stops being requested.</p>`,
ex0:[{t:"An edge cache with a TTL",h:`${tr(["Time","Request","Edge has it?","Goes to origin?"],[["0","logo.png","no","yes (cache for 60 s)"],["10","logo.png","yes","no"],["70","logo.png","expired","yes"]])}`,code:R`edge = {}            # path -> (content, expires_at)
origin_hits = []

def fetch(path, now, ttl=60):
    if path in edge and edge[path][1] > now:
        return edge[path][0], "edge"
    origin_hits.append(now)
    edge[path] = ("<" + path + ">", now + ttl)
    return edge[path][0], "origin"

for t in (0, 10, 70):
    print(t, fetch("logo.png", t))
print("origin requests at:", origin_hits)`,run:true}],
pit:["Overwriting style.css in place and waiting for every edge to expire.","Caching personalised pages at the edge and showing one user's data to another.","Forgetting that a cache miss storm on a new release can hammer the origin."],
chk:[{k:"pick",q:"How do you make users get a new JavaScript file immediately?",o:["Purge and hope","Give it a new content-hashed file name","Lower the TTL to 1 second forever"],a:1,why:"A new name is a new cache entry; no purge needed."},
{k:"pick",q:"What should never be cached publicly at a CDN?",o:["A price list that changes every hour","The account page of a logged-in user","A video file of several gigabytes"],a:1,why:"Personal data must not be served to other users: mark such a page <code>private</code> or <code>no-store</code>. A public list that changes can still be cached, with a short TTL."}],
q:[{q:"What is origin shielding?",a:"Edges in a region fetch through one designated mid-tier cache instead of each going to the origin. A miss then costs the origin one request per region rather than one per edge server, which protects it during cache warm-up or purges."}]});

MORE({id:"hld.sqlnosql",
obj:["Pick a relational database when you need joins, constraints and transactions","Pick a key-value, document or wide-column store for simple access patterns at huge scale","Design NoSQL tables from the queries, not from the entities"],
lead:`<p>Relational databases (PostgreSQL, MySQL) store tables with a fixed schema and let you join them in any way, with transactions that keep data consistent. They are the right default for most products.</p>
<p>NoSQL stores trade that flexibility for scale on known access patterns. A key-value store (DynamoDB, Redis) answers "get by key" at any volume; a wide-column store (Cassandra) handles huge write rates by partition key. In these stores you decide your queries first, then shape the data so each query reads one partition.</p>`,
ex0:[{t:"Same data, two shapes",h:`<p>Query: "the last 3 messages in chat 7".</p>${tr(["Model","How the query runs"],[["Relational: messages(id, chat_id, ts, text)","WHERE chat_id = 7 ORDER BY ts DESC LIMIT 3 (needs an index)"],["Wide-column: partition = chat_id, sorted by ts","read the first 3 rows of partition 7, already in order"]])}`,code:R`import sqlite3, bisect

rows = [(1, 7, 100, "hi"), (2, 8, 101, "yo"), (3, 7, 102, "how are you?"), (4, 7, 105, "fine")]

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE messages (id INT, chat_id INT, ts INT, text TEXT)")
db.executemany("INSERT INTO messages VALUES (?, ?, ?, ?)", rows)
print(db.execute("SELECT text FROM messages WHERE chat_id = 7 ORDER BY ts DESC LIMIT 3").fetchall())

partitions = {}                                   # chat_id -> list sorted by ts
for _, chat, ts, text in rows:
    bisect.insort(partitions.setdefault(chat, []), (ts, text))
print([t for _, t in reversed(partitions[7][-3:])])`,run:true}],
pit:["Choosing NoSQL \"for scale\" when the data fits comfortably in one Postgres instance.","Designing NoSQL tables like normalised SQL tables, then needing joins you don't have.","Ignoring that many NoSQL stores give eventual consistency by default."],
chk:[{k:"pick",q:"Money transfers between accounts need…",o:["Eventual consistency","ACID transactions","No schema"],a:1,why:"Both sides must change together or not at all."},
{k:"pick",q:"In a wide-column store you design tables starting from…",o:["The entities","The queries","The UI"],a:1,why:"Each query should read one partition."}],
q:[{q:"Your team wants MongoDB because 'the schema might change'. How do you respond?",a:"Schema changes are routine in Postgres (migrations, JSONB columns for truly flexible parts). Ask what the access patterns and consistency needs are. Choose a document store when data is naturally self-contained documents read by key, not merely to avoid migrations."}]});

MORE({id:"hld.datamodel",
obj:["List entities, relationships and the main queries before choosing tables","Pick primary keys and indexes that serve the hottest queries","Denormalise deliberately (counters, copies) and know what keeps the copies in sync"],
lead:`<p>A data model is the set of tables (or collections) and keys that make your important queries fast. Start from the screens: a profile page needs a user and their posts; a feed needs recent posts from people you follow. Each screen becomes a query, and each query needs an index or a key that answers it directly.</p>
<p>Sometimes you copy data to save work at read time: store <code>like_count</code> on the post instead of counting the likes table every view. That makes writes do a little more so reads do much less.</p>`,
ex0:[{t:"A counter column vs counting on every read",h:`${tr(["Operation","Normalised (count likes)","Denormalised (like_count)"],[["like a post","insert 1 row","insert 1 row + increment counter"],["show the post","COUNT(*) over all likes","read one column"]])}`,code:R`import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE posts (id INTEGER PRIMARY KEY, text TEXT, like_count INT DEFAULT 0);
CREATE TABLE likes (post_id INT, user_id INT, PRIMARY KEY (post_id, user_id));
INSERT INTO posts (id, text) VALUES (1, 'hello');
""")

def like(post, user):
    with db:                                   # both writes in one transaction
        db.execute("INSERT INTO likes VALUES (?, ?)", (post, user))
        db.execute("UPDATE posts SET like_count = like_count + 1 WHERE id = ?", (post,))

for u in (10, 11, 12):
    like(1, u)
print(db.execute("SELECT COUNT(*) FROM likes WHERE post_id = 1").fetchone(),
      db.execute("SELECT like_count FROM posts WHERE id = 1").fetchone())`,run:true}],
pit:["Designing tables before listing the queries.","Denormalising without deciding what keeps the copies in sync.","Using auto-increment ids that leak volume or clash across shards."],
chk:[{k:"pick",q:"A composite primary key (post_id, user_id) on likes guarantees…",o:["A user can like only one post in total","A user can like a post only once","A like points to a post that exists"],a:1,why:"The pair must be unique, so the same user can't like the same post twice. Other users and other posts are fine. Checking that the post exists is the job of a foreign key."},
{k:"pick",q:"Why update like_count in the same transaction as the insert?",o:["So the counter is updated without locking the post","So the counter can't drift away from the likes table","So a user can't like the same post a second time"],a:1,why:"Both change together or neither does. A second like is stopped by the unique key, not by the transaction."}],
q:[{q:"Your messages are stored by chat. Once or twice a day, somebody asks for all the messages they have ever written. Do you build a second table for that?",a:R`<p>No. A second table, split by author, would mean one more write for every message. At 100 million messages a day, that's 100 million extra writes, to answer two questions. The rare question should pay, not the common one.</p>
<p>So this one may be slow. The person gets the answer "we'll send you a link", and a job goes through their chats, one after the other. With 300 chats of 20,000 messages each, it reads 6 million rows and keeps what this person wrote. At 10,000 rows a second, that's ten minutes.</p>
<p>One trap: the app only knows the chats that the person is in today. What they wrote in a group that they've left would be missing. So leaving a group must not delete the entry, only give it an end date.</p>
<p>If the answer had to be there within a second, I'd need the second table after all.</p>`,f:[[R`Next year, "My messages" becomes a page that thousands of people open every minute. What now?`,"Then it's a common question, and the second table pays off: split by author, sorted by time. New messages get there through events, and a job copies the old ones once. If the page is a few seconds behind, that does no harm."],["The person wants all these messages deleted. Is that the same job?","The way through the chats is the same. But this job has to note how far it has got, so that it can go on after a crash. And it has to think of the copies: the search index, the pictures, and the backups, where the messages only disappear when a backup gets too old."]]}]});

MORE({id:"hld.sharding",
obj:["Split data across machines by a shard key, using hash or range partitioning","Pick a shard key that spreads load and keeps common queries on one shard","Recognise hot shards and cross-shard queries, and plan resharding"],
lead:`<p>When one database can't hold the data or handle the writes, you split it: users 1–1M on shard 1, the next million on shard 2, and so on (range), or put each user on shard <code>hash(user_id) % N</code> (hash). Each shard is a normal database holding part of the data.</p>
<p>The shard key decides everything. Shard chat messages by <code>chat_id</code> and "show this chat" touches one shard. Shard by <code>message_id</code> and the same query hits every shard. A bad key also creates hot spots: shard by country and one country's shard melts.</p>`,
ex0:[{t:"Hash vs range sharding",h:`${tr(["user_id","hash % 3","range (1–100, 101–200, 201+)"],[["7","0","shard 0"],["150","2","shard 1"],["151","0","shard 1"],["999","2","shard 2"]])}`,code:R`import hashlib

def hash_shard(key, n):
    return int(hashlib.md5(str(key).encode()).hexdigest(), 16) % n

def range_shard(key, bounds=(100, 200)):
    for i, b in enumerate(bounds):
        if key <= b:
            return i
    return len(bounds)

for uid in (7, 150, 151, 999):
    print(uid, "hash ->", hash_shard(uid, 3), " range ->", range_shard(uid))`,run:true}],
pit:["Sharding by a key your main query doesn't include, so every query fans out to every shard.","Range sharding on time: all new writes hit the newest shard.","hash % N: one more shard moves almost every key (use consistent hashing or many virtual shards)."],
chk:[{k:"pick",q:"Best shard key for a chat app's messages table?",o:["message_id","chat_id","timestamp"],a:1,why:"The main query reads one chat's messages."},
{k:"pick",q:"Range-sharding a log table by date causes…",o:["An even load on all the shards","All new writes hitting the same shard","A query for one day hitting every shard"],a:1,why:"Every new row has today's date, so it goes to the shard that holds the newest range. A query for one day finds all its rows together."}],
q:[{q:"How do you reshard without downtime?",a:"Use many logical shards mapped to fewer physical machines, so you move whole logical shards. Copy data to the new location while still writing to the old, replay changes (double writes or change data capture), verify, then switch routing and stop the old copy."}]});

MORE({id:"hld.replication",
obj:["Explain leader-follower replication and why it scales reads","Compare synchronous and asynchronous replication and what each risks","Handle replication lag with read-your-writes and failover rules"],
lead:`<p>Replication keeps copies of the same data on several machines. Usually one <b>leader</b> takes writes and streams them to <b>followers</b>, which serve reads. If the leader dies, a follower is promoted.</p>
<p>The catch is lag. With asynchronous replication, a follower may be a second behind. You update your profile, the page reloads from a follower, and your change isn't there yet. The common fix is "read your own writes": after a user writes, send their reads to the leader for a short while.</p>`,
ex0:[{t:"Replication lag and read-your-writes",h:`${tr(["Time","Event","Leader","Follower"],[["0","write name=Bo","Bo","Ann (lagging)"],["0","read from follower","","Ann (stale!)"],["0","read-your-writes → leader","Bo",""],["2","follower catches up","Bo","Bo"]])}`,code:R`leader, follower = {"name": "Ann"}, {"name": "Ann"}
log, applied = [], [0]
last_write = {}

def write(user, key, value, now):
    leader[key] = value
    log.append((key, value))
    last_write[user] = now

def replicate():
    for key, value in log[applied[0]:]:
        follower[key] = value
    applied[0] = len(log)

def read(user, key, now, window=5):
    if now - last_write.get(user, -999) < window:
        return leader[key], "leader"
    return follower[key], "follower"

write("ann", "name", "Bo", now=0)
print(follower["name"])                # Ann: the follower is behind
print(read("ann", "name", now=1))      # ('Bo', 'leader')
replicate()
print(read("ann", "name", now=10))     # ('Bo', 'follower')`,run:true}],
pit:["Reading from a follower right after a write and showing stale data.","Failing over with asynchronous replication and silently losing the last writes.","Two nodes both believing they are leader (split brain) without fencing."],
chk:[{k:"pick",q:"Synchronous replication's main cost is…",o:["Writes that get lost when the leader fails","Writes that take longer to be confirmed","Reads that return old values for a while"],a:1,why:"Each write waits for a follower to confirm. Lost writes and stale reads are the risks of asynchronous replication."},
{k:"pick",q:"Followers mainly help scale…",o:["Writes","Reads","Schema changes"],a:1,why:"All writes still go through the leader."}],
q:[{q:"What is semi-synchronous replication?",a:"The leader waits for at least one follower to acknowledge each write before confirming it, while the others replicate asynchronously. You lose no confirmed write if the leader dies (one copy exists), without waiting on every follower."}]});

MORE({id:"hld.consistenthash",
obj:["Place servers and keys on a hash ring and find each key's owner","Explain why adding a server moves only about 1/N of the keys","Use virtual nodes to even out load"],
lead:`<p>With <code>hash(key) % N</code>, adding one server changes N, and almost every key maps somewhere new: your cache is suddenly empty. Consistent hashing fixes this by placing both servers and keys on a circle of hash values. A key belongs to the first server clockwise from it.</p>
<p>Add a server and it takes over only the keys between it and its neighbour; everything else stays put. Giving each server many positions on the ring (virtual nodes) spreads the keys more evenly.</p>`,
ex0:[{t:"Moving keys: modulo vs ring",h:`${tr(["Scheme","Servers 3 → 4","Keys that move (of 1,000)"],[["hash % N","N changes","about 750"],["hash ring","one new point","about 250"]])}`,code:R`import bisect, hashlib

def h(s):
    return int(hashlib.md5(s.encode()).hexdigest(), 16) % 2**32

def ring(servers, vnodes=50):
    return sorted((h(f"{s}#{i}"), s) for s in servers for i in range(vnodes))

def owner(r, key):
    i = bisect.bisect(r, (h(key), ""))
    return r[i % len(r)][1]

keys = [f"k{i}" for i in range(1000)]
mod_moved = sum(h(k) % 3 != h(k) % 4 for k in keys)
r3, r4 = ring(["a", "b", "c"]), ring(["a", "b", "c", "d"])
ring_moved = sum(owner(r3, k) != owner(r4, k) for k in keys)
print("modulo moved:", mod_moved, " ring moved:", ring_moved)`,run:true}],
pit:["One point per server: the ring arcs are uneven, so some servers get far more keys.","Forgetting replication: store each key on the next 2–3 distinct servers clockwise.","Hashing with Python's built-in hash(), which changes between runs."],
chk:[{k:"pick",q:"Adding a 5th server to a ring of 4 moves about…",o:["All keys","1/5 of keys","Half the keys"],a:1,why:"The new server takes its share from its neighbours only."},
{k:"pick",q:"Virtual nodes mainly fix…",o:["Uneven load","Slow hashing","Lost data"],a:0,why:"Many small arcs average out."}],
q:[{q:"Where is consistent hashing used in practice?",a:"Distributed caches (memcached clients), Dynamo-style databases (Cassandra, DynamoDB, Riak) to place partitions and replicas, and some load balancers to keep a user on the same backend for cache locality."}]});

MORE({id:"hld.cap",
obj:["State CAP correctly: during a network partition you choose consistency or availability","Use PACELC: even without partitions you trade latency for consistency","Classify real systems and requirements as CP or AP"],
lead:`<p>CAP says that when the network splits your nodes into groups that can't talk (a partition), each group must either refuse requests to stay consistent (CP) or keep answering and risk returning stale or conflicting data (AP). You can't have both during the split.</p>
<p>A bank balance should be CP: better to show an error than a wrong number. A shopping cart or a like count can be AP: accept the write now, reconcile later. PACELC adds the everyday case: Else (no partition), you still trade Latency against Consistency, because waiting for replicas takes time.</p>`,
ex0:[{t:"A partition: CP vs AP behaviour",h:`${tr(["Request during partition","CP system","AP system"],[["write on the minority side","rejected","accepted locally"],["read on the minority side","rejected","may be stale"],["after healing","consistent","must merge conflicts"]])}`,code:R`def handle(mode, op, reachable, total):
    has_majority = reachable > total // 2
    if mode == "CP" and not has_majority:
        return "error: unavailable"
    if mode == "AP" and not has_majority:
        return op + " ok (may conflict / be stale)"
    return op + " ok"

for mode in ("CP", "AP"):
    print(mode, "| minority:", handle(mode, "write", 1, 3), "| majority:", handle(mode, "write", 2, 3))`,run:true}],
pit:["Saying \"pick two of three\" as if you can drop partition tolerance in a distributed system.","Calling a system CA: networks do partition, so you must decide what happens then.","Treating a whole product as CP or AP: different features can choose differently."],
chk:[{k:"pick",q:"Which fits CP best?",o:["The number of likes on a photo","The booking of a concert seat","The contents of a shopping cart"],a:1,why:"Selling one seat twice is worse than a brief error. Likes and carts can be merged or corrected later."},
{k:"pick",q:"During a partition, an AP system…",o:["Refuses writes until the network is repaired","Keeps answering, but possibly with stale data","Keeps answering, and all nodes still agree"],a:1,why:"It favours answering over agreeing: the copies are reconciled after the partition."}],
q:[{q:"What does PACELC add to CAP?",a:"If there is a Partition, choose Availability or Consistency; Else, choose Latency or Consistency. For example DynamoDB and Cassandra are PA/EL (fast, eventually consistent by default), while a single-leader SQL database with synchronous replicas is PC/EC."}]});

MORE({id:"hld.queues",
obj:["Use a queue to decouple a fast request from slow background work","Explain at-least-once delivery and why consumers must be idempotent","Handle failures with retries, backoff and a dead-letter queue"],
lead:`<p>When a user uploads a video, you don't make them wait while it transcodes. The web server puts a "transcode video 123" message on a queue and answers immediately. Worker processes take messages off the queue at their own pace.</p>
<p>Queues smooth out bursts (the queue grows, workers catch up) and isolate failures (if workers crash, messages wait). Most queues deliver <b>at least once</b>: a worker might process a message, crash before acknowledging it, and the message gets delivered again. So processing must be safe to repeat.</p>`,
ex0:[{t:"At-least-once delivery and an idempotent worker",h:`${tr(["Delivery","Message","Worker crashes before ack?","Effect with dedup"],[["1","email #7","yes","email sent, no ack"],["2 (redelivered)","email #7","no","already sent → skip, ack"],["3","email #8","no","sent, ack"]])}`,code:R`from collections import deque

queue = deque(["email#7", "email#8"])
sent, processed = [], set()
crash_once = {"email#7"}

while queue:
    msg = queue.popleft()
    if msg not in processed:          # idempotency check
        sent.append(msg)
        processed.add(msg)
    if msg in crash_once:             # crash before ack: the queue redelivers
        crash_once.discard(msg)
        queue.append(msg)
        continue
    # ack: message is gone for good
print(sent)        # each email exactly once despite the redelivery`,run:true}],
pit:["Assuming exactly-once delivery and charging a card twice on redelivery.","Retrying a poison message forever: move it to a dead-letter queue after N tries.","Ignoring queue depth: a growing backlog is your earliest warning sign."],
chk:[{k:"pick",q:"Your queue delivers at least once. Consumers must be…",o:["Fast","Idempotent","Single-threaded"],a:1,why:"The same message can arrive twice."},
{k:"pick",q:"A dead-letter queue holds…",o:["Messages that have failed too many times","Messages that have been acknowledged","Messages that are waiting for a free consumer"],a:0,why:"They are set aside so that one bad message doesn't block the rest, and somebody can look at them."}],
q:[{q:"When would you NOT use a queue?",a:"When the caller needs the result right away to continue (a login check, a price quote), when ordering and latency requirements make async hard to reason about, or when the extra moving part costs more than it saves for a low-traffic system."}]});

MORE({id:"hld.kafka",
obj:["Explain Kafka's model: topics split into partitions, each an append-only log","Use keys to keep related events in order on one partition","Scale consumers with consumer groups and track progress with offsets"],
lead:`<p>Kafka is a distributed log. Producers append events to a topic; the topic is split into partitions, and each partition is an ordered, append-only file. Consumers read at their own pace and remember an <b>offset</b>, their position in each partition. Events stay for days, so new consumers can replay history.</p>
<p>Events with the same key (say, <code>order_id</code>) always go to the same partition, so they stay in order. A consumer group shares the partitions among its members: 6 partitions and 3 consumers means 2 partitions each. More partitions allow more parallel consumers.</p>`,
ex0:[{t:"Keys pick partitions; a consumer group splits them",h:`${tr(["Event","Key","Partition (hash % 3)"],[["created","order-1","p1"],["paid","order-1","p1 (same order, same partition)"],["created","order-2","p0"]])}`,code:R`import zlib

partitions = {0: [], 1: [], 2: []}

def produce(key, event):
    p = zlib.crc32(key.encode()) % 3
    partitions[p].append((key, event))
    return p

for key, ev in [("order-1", "created"), ("order-2", "created"), ("order-1", "paid"), ("order-1", "shipped")]:
    produce(key, ev)

consumers = {"c1": [0, 1], "c2": [2]}          # one consumer group, partitions split
for c, ps in consumers.items():
    print(c, [partitions[p] for p in ps])`,run:true}],
pit:["Expecting order across partitions: Kafka only orders within a partition.","More consumers than partitions: the extras sit idle.","Committing offsets before processing, so a crash skips events."],
chk:[{k:"pick",q:"To keep all events of one order in sequence you…",o:["Read all partitions with one consumer","Use the order ID as the message key","Switch off batching in all producers"],a:1,why:"Same key → same partition → ordered. Kafka gives no order between partitions, not even to a single consumer that reads them all."},
{k:"val",q:"A topic has 4 partitions. What's the most consumers in one group that can all be busy?",a:"4",why:"Each partition goes to at most one consumer in a group."}],
q:[{q:"The Kafka consumers of one team were down for two days. What happens when you start them again?",a:R`<p>They go on at their last committed offset, if the events are still there. With 7 days of retention, nothing is lost. With 1 day, about half of the missed events are gone.</p>
<p>Then they have to catch up, and that takes longer than many expect. New events keep coming, so only the <b>spare</b> speed counts. Say 1,000 events arrive per second and the group manages 1,500. Then 172.8 million events are waiting, and the pile shrinks by only 500 per second: that's four more days. With 3,000 per second, it's one day. So I'd add consumers first, up to the number of partitions.</p>
<p>And I'd ask whether the old events are still useful. For statistics, yes. But nobody wants a message from two days ago that says "your taxi is here". Such a consumer should look at the time of each event and skip the old ones.</p>`,f:[["The events at the group's old position are already deleted. Where does it go on?","<code>auto.offset.reset</code> decides. With the default, <code>latest</code>, it jumps to the end and also skips the events that are still there. If every event counts, set it to <code>earliest</code>."],["What else can break while they catch up at full speed?","Whatever comes after them. The database or the mail service suddenly gets several times its normal load. So limit the speed, or write in bigger batches."]]}]});

MORE({id:"hld.api",
obj:["Design clear REST endpoints: nouns, HTTP methods, status codes, pagination","Compare REST, GraphQL and gRPC and pick one for a situation","Make writes safe to retry with idempotency keys"],
lead:`<p>An API is a contract between your service and its clients. In REST, URLs name resources (<code>/users/42/orders</code>) and HTTP methods say what to do: GET reads, POST creates, PUT replaces, PATCH changes part, DELETE removes. Status codes tell the client what happened: 200 ok, 201 created, 400 bad request, 404 not found, 429 slow down, 500 our fault.</p>
<p>GraphQL lets clients ask for exactly the fields they need in one request (good for varied front ends). gRPC uses compact binary messages and generated clients (good for fast service-to-service calls).</p>`,
ex0:[{t:"Cursor pagination",h:`<p>Offset pagination (<code>?page=500</code>) gets slow and skips or repeats items when rows are added. A cursor remembers where you stopped.</p>${tr(["Request","Returns","next_cursor"],[["GET /posts?limit=2","ids 9, 8","8"],["GET /posts?limit=2&after=8","ids 7, 6","6"],["GET /posts?limit=2&after=6","id 5","None"]])}`,code:R`POSTS = [9, 8, 7, 6, 5]        # newest first

def list_posts(limit, after=None):
    items = [p for p in POSTS if after is None or p < after][:limit]
    next_cursor = items[-1] if len(items) == limit else None
    return items, next_cursor

cursor = None
while True:
    page, cursor = list_posts(2, cursor)
    print(page, "next:", cursor)
    if cursor is None:
        break`,run:true}],
pit:["Verbs in URLs (/getUser) instead of resources with HTTP methods.","Returning 200 with an error message inside the body.","Offset pagination on large, changing lists."],
chk:[{k:"pick",q:"Which status code means \"slow down, you're rate limited\"?",o:["403","429","503"],a:1,why:"429 Too Many Requests."},
{k:"pick",q:"Which method should be idempotent?",o:["POST /orders","PUT /users/42","Both"],a:1,why:"PUT replaces with the same result each time; POST creates a new resource."}],
q:[{q:"A shop sends you 500 new prices in one request, and three of them are wrong. What does your API answer?",a:R`<p>It says that 497 prices are saved, and lists the other three with line and reason, such as "line 17: the price is negative". The prices don't depend on each other, so one typing mistake shouldn't hold up the rest.</p>
<p>The status code has to say so too: after a plain 200, many programs never look at the errors. I'd take 207 (Multi-Status, borrowed from WebDAV), which means: look at each line. Some programs take any 2xx for a success, so the documentation must say it too.</p>
<p>If the lines do belong together, such as the two halves of a transfer, I save nothing, answer 422, and name all the mistakes, not only the first.</p>
<p>The shop may send the whole list again, so a repeat must do no harm. "Set the price to 12.50" can run twice. "Raise the price by 10%" can't, so it needs an idempotency key.</p>`,f:[["Why don't you let the shop send 500 single requests?","At 50 ms each, one after the other, that takes 25 seconds. They could also go out at the same time, but then my server checks the login 500 times and opens 500 transactions. With one list, it does that once."],["Next time it's two million prices. Does this request still work?","No. If a request runs for minutes, it often breaks off, and then nobody knows how far it got. So there's a limit, say 1,000 lines per request. For more, the shop uploads a file, gets a job number at once, and asks for the result later."]]}]});

MORE({id:"hld.realtime",
obj:["Compare polling, long polling, server-sent events and WebSockets","Pick the right one for chat, notifications, dashboards and games","Scale persistent connections with a connection registry and pub/sub"],
lead:`<p>A normal web page asks, the server answers, done. For live updates you need the server to tell the client something new happened. <b>Polling</b> asks every few seconds (simple, wasteful). <b>Long polling</b> asks and the server holds the request open until there's news. <b>Server-sent events</b> keep one HTTP response open and stream events down. <b>WebSockets</b> open a two-way channel for both sides to send anytime.</p>
<p>Chat and multiplayer games want WebSockets. A live score or notification feed works well with SSE. A dashboard refreshing every minute is fine with polling.</p>`,
ex0:[{t:"How many requests does each approach make?",h:`<p>An event arrives at seconds 7 and 23, over 30 seconds.</p>${tr(["Approach","Requests","Delay to see event"],[["poll every 5 s","6","up to 5 s"],["long poll","3 (one per event, plus one open)","~0"],["SSE / WebSocket","1 connection","~0"]])}`,code:R`events = [7, 23]
duration = 30

def polling(interval):
    polls = list(range(interval, duration + 1, interval))
    delays = [min(p for p in polls if p >= e) - e for e in events]
    return len(polls), delays

def long_polling():
    return len(events) + 1, [0 for _ in events]   # each answered request is reopened

print("poll 5s:", polling(5))
print("long poll:", long_polling())`,run:true}],
pit:["Polling every second from millions of clients.","Keeping connection state only in one server's memory with no way to find which server holds a user.","Forgetting reconnect logic and missed messages after a drop."],
chk:[{k:"pick",q:"A live sports score page (server → client only) is a good fit for…",o:["WebSockets, because both sides have to send data","Server-sent events over one open HTTP response","Webhooks that the server sends to every browser"],a:1,why:"One-way streaming over plain HTTP, with automatic reconnect built in. The page only listens, so it doesn't need the second direction of a WebSocket, and a browser can't receive webhooks."},
{k:"pick",q:"With many WebSocket servers, how does a message reach the right user?",o:["The load balancer picks the least busy server","A shared registry says which server holds the user","The sender's server keeps it until the user connects there"],a:1,why:"You need to know where the connection lives: look it up, then publish to that server's channel. One pub/sub channel per user works too: the server that holds the connection subscribes to it."}],
q:[{q:"What happens when a WebSocket client reconnects after a network drop?",a:"It reconnects (often to a different server), re-authenticates and sends the id of the last message it saw; the server replays anything newer from durable storage. Messages must have ids or sequence numbers for this to work."}]});

MORE({id:"hld.blob",
obj:["Store large files in object storage and only metadata in the database","Upload and download directly with pre-signed URLs","Use multipart uploads, lifecycle rules and a CDN in front"],
lead:`<p>Photos, videos and backups don't belong in a database. Object storage (S3, GCS, Azure Blob) stores any amount of bytes under a key, cheaply and durably, with simple calls: put, get, delete. Your database keeps the metadata: owner, size, key, upload time.</p>
<p>To keep big files off your servers, hand the client a <b>pre-signed URL</b>: a link that allows one upload or download to one key for a few minutes. The client talks to the storage service directly.</p>`,
ex0:[{t:"A pre-signed URL: sign, then verify",h:`${tr(["Step","Who","What"],[["1","app server","signs (key, expiry) with a secret"],["2","client","PUTs the file straight to storage with the URL"],["3","storage","checks signature and expiry, accepts"]])}`,code:R`import hmac, hashlib

SECRET = b"server-side-secret"

def sign(key, expires):
    msg = f"{key}|{expires}".encode()
    return hmac.new(SECRET, msg, hashlib.sha256).hexdigest()[:16]

def presign(key, now, ttl=300):
    exp = now + ttl
    return f"/upload/{key}?exp={exp}&sig={sign(key, exp)}"

def storage_accepts(key, exp, sig, now):
    return now <= exp and hmac.compare_digest(sig, sign(key, exp))

url = presign("photos/42.jpg", now=1000)
print(url)
exp, sig = 1300, url.split("sig=")[1]
print(storage_accepts("photos/42.jpg", exp, sig, now=1100))   # True
print(storage_accepts("photos/43.jpg", exp, sig, now=1100))   # False: other key
print(storage_accepts("photos/42.jpg", exp, sig, now=2000))   # False: expired`,run:true}],
pit:["Streaming every upload through your app servers.","Storing files as database BLOBs that bloat backups and replication.","Making buckets public instead of using signed URLs."],
chk:[{k:"pick",q:"Fifty phones have their pre-signed URLs, and each one is uploading a photo. At this moment your app server crashes. What happens to the fifty uploads?",o:["They break off and have to start again","They wait and go on when the server is back","They go on and finish as usual"],a:2,why:"Your server's part was over when it handed out the links. The photos go from the phones straight to the storage, so nothing that is on its way passes through your server. Only new uploads have to wait, because nobody gives them a link."},
{k:"pick",q:"A pre-signed URL lets a client…",o:["Read every file in the bucket without an account","Do one kind of operation on one key until it expires","Send a file to your server, which stores it"],a:1,why:"It's signed for one method (such as PUT), one key and a limited time. The bytes go straight to storage, not through your server."}],
q:[{q:"A user deletes a photo, but an hour later the old link still shows it. How can that be, and how do you delete it properly?",a:R`<p>Most likely, the CDN still has a copy. It was told to keep the photo for a day, and nobody has told it anything else. And there are more copies: the smaller sizes, and with versioning on, the storage keeps the old version too.</p>
<p>So deleting is a job with several steps. First I mark the row in the database as deleted. From then on, my API gives out no more links. Then a worker deletes the original, all sizes and versions, and tells the CDN to drop its copies (a purge). The row goes last, because only the row knows all the names. If the worker crashes half way, it starts again: deleting something twice does no harm.</p>
<p>Some copies I can't reach: in somebody's browser, or a screenshot. So browsers may keep private photos only for a short time, and I don't promise more than I can do.</p>`,f:[["Would a signed link that's valid for five minutes have prevented this?","For the link, yes: a CDN that checks signatures does so for every request, even if it already has the photo. After five minutes, the link is dead. But the copies are still there, so the worker has to delete them all the same."],["The user pressed the wrong button and wants the photo back. What does your design need?","A pause between hiding and deleting. The files move at once to a locked place that no link reaches, and the CDN drops its copies. The worker deletes the files only after, say, 30 days. Until then, undo moves them back. The page has to say so, because some people want their photo to be gone today."]]}]});

MORE({id:"hld.search",
obj:["Build an inverted index from words to documents","Rank results with a simple relevance score (term frequency, rarer words count more)","Keep a search index in sync with the main database"],
lead:`<p>Searching every document for a word is too slow at scale. An <b>inverted index</b> flips the data around: for each word, a list of documents containing it. "red shoes" becomes: look up "red", look up "shoes", intersect the lists. That's how Elasticsearch, Lucene and every search engine start.</p>
<p>Ranking decides the order: documents mentioning the words more often score higher, and rare words (like "crimson") count more than common ones (like "the").</p>`,
ex0:[{t:"Build an index and search with AND",h:`${tr(["Word","Documents"],[["red","1, 3"],["shoes","1, 2"],["red AND shoes","1"]])}`,code:R`docs = {1: "red running shoes", 2: "blue shoes", 3: "red dress"}

index = {}
for doc_id, text in docs.items():
    for word in set(text.split()):
        index.setdefault(word, set()).add(doc_id)

def search(query):
    sets = [index.get(w, set()) for w in query.split()]
    return sorted(set.intersection(*sets)) if sets else []

print(index["red"], index["shoes"])
print(search("red shoes"))     # [1]`,run:true}],
pit:["Using SQL LIKE '%word%' on big tables (it scans everything).","Treating the search index as the source of truth instead of a derived copy.","Forgetting text normalisation (case, plurals, accents)."],
chk:[{k:"pick",q:"An inverted index maps…",o:["Documents to words","Words to documents","Users to queries"],a:1,why:"That's the inversion."},
{k:"pick",q:"Which word should weigh more in ranking?",o:["\"the\"","\"crimson\"","Both the same"],a:1,why:"Rare words are more informative (IDF)."}],
q:[{q:"You split a search index by document, so every search has to ask every shard. Why not split it by word instead?",a:R`<p>Because of searches with more than one word. With a single word, one shard would have it all. But take "crimson shoes": the list for "crimson" is on shard 3, and the one for "shoes", with millions of entries, on shard 9. To find the documents with both words, one list has to travel over the network first. And everybody who searches for shoes hits the same shard.</p>
<p>Writing gets worse too. With 20 shards, a new product with 50 different words would change lists on about 18 of them. Split by document, it goes to one shard.</p>
<p>By document, each shard is a small search engine of its own, and sends back only its 10 best. The price is that each search keeps all shards busy, and the slowest one decides how long you wait. So don't use more shards than you need, and add replicas for more searches.</p>`,f:[["Somebody opens page 500 of the results. Why is that slow?","With 10 results per page, every shard must send its 5,000 best, because all of them could be on one shard. With 20 shards that's 100,000 entries for 10 results. So limit how far people can page, or go on after the last result they saw."],["One shard doesn't answer. What do you show?","First ask a replica of that shard. If none answers in time, show what the others found. With 20 shards, about 5% of the documents are missing, and that's better than no page at all."]]}]});

MORE({id:"hld.microservices",
obj:["Weigh a modular monolith against microservices for a team and product","Draw service boundaries around business capabilities and owned data","Handle cross-service calls: timeouts, retries, circuit breakers and sagas"],
lead:`<p>A monolith is one deployable app; microservices split it into small services that deploy independently, each owning its data. Microservices let large organisations move in parallel, but every function call becomes a network call that can fail, and a transaction across services needs special handling.</p>
<p>Most teams should start with a well-structured monolith (clear modules, no shared tables between modules) and split out a service when there's a real reason: a team boundary, very different scaling needs, or a separate release cadence.</p>`,
ex0:[{t:"A circuit breaker",h:`<p>After 3 failures in a row, stop calling the sick service for a while and fail fast.</p>${tr(["Call","Service result","Breaker state","What the caller sees"],[["1–3","fail","closed → open after #3","errors"],["4","(not called)","open","fail fast"],["after cool-down","ok","half-open → closed","success"]])}`,code:R`class Breaker:
    def __init__(self, threshold=3, cooldown=10):
        self.fails, self.opened_at = 0, None
        self.threshold, self.cooldown = threshold, cooldown

    def call(self, fn, now):
        if self.opened_at is not None and now - self.opened_at < self.cooldown:
            return "fail fast"
        try:
            result = fn()
        except Exception:
            self.fails += 1
            if self.fails >= self.threshold:
                self.opened_at = now
            return "error"
        self.fails, self.opened_at = 0, None
        return result

def down(): raise ConnectionError()
def up(): return "ok"

b = Breaker()
print([b.call(down, t) for t in range(4)])   # error x3, then fail fast
print(b.call(up, 20))                         # ok after the cool-down`,run:true}],
pit:["Splitting into services that share one database (a distributed monolith).","Chains of synchronous calls: one slow service makes everything slow.","Starting with 30 services for a 5-person team."],
chk:[{k:"pick",q:"Each microservice should…",o:["Share one big database","Own its own data","Call every other service"],a:1,why:"Shared tables couple services tightly."},
{k:"pick",q:"A circuit breaker's main purpose is…",o:["To repeat failed calls until the dependency answers","To stop calling a dependency that keeps failing","To spread the calls over healthy servers"],a:1,why:"It protects both sides during an outage: callers fail fast instead of waiting, and the dependency gets room to recover."}],
q:[{q:"A customer wants all their data deleted. It's spread over 14 services. How do you do that, and how do you know that it's done?",a:R`<p>Each service deletes its own part, because only it knows its tables. And one small service keeps the list of who has finished.</p>
<p>It tells all of them: "delete customer 812". Each service removes what it has and answers "done". Deleting twice does no harm, so whoever hasn't answered gets the message again. If somebody is still missing after a day, a person looks into it. The customer hears that it's done only when all 14 have answered.</p>
<p>Not everything may go. In many countries, invoices have to be kept for years. So the invoice service keeps those, deletes the rest, and says so in its answer.</p>
<p>The hard part is what nobody thinks of: logs, backups, the search index, the company that sends the emails. They belong on the list too. So no new service goes live without a line that says how it deletes a person.</p>`,f:[[R`An hour later, a late event reaches the newsletter service: "customer 812 has moved". What happens?`,"If nobody has thought of it, the service creates the customer again, and the data is back. So each service remembers the numbers of deleted customers, only the number and no name, and throws away late events about them."],["One service loses its disk and loads the backup from last week. What about the people who were deleted since then?","They'd be back. So the list with the numbers of deleted customers must live outside this backup. After loading the backup, the service first runs all deletions since that day again. After that it takes requests."]]}]});

MORE({id:"hld.availability",
obj:["Translate availability targets (99.9%, 99.99%) into allowed downtime","Compute availability of components in series and in parallel","Remove single points of failure with redundancy and failover"],
lead:`<p>99.9% availability allows about 8.8 hours of downtime a year; 99.99% allows 53 minutes. Each extra nine costs a lot more, so pick the target the product needs.</p>
<p>Components in a chain multiply: if the load balancer, app and database are each 99.9%, the whole is about 99.7%. Redundant copies improve things: two independent 99% servers where either one is enough give 1 − 0.01² = 99.99%.</p>`,
ex0:[{t:"Series vs parallel availability",h:`${tr(["Setup","Formula","Result"],[["LB → app → DB (each 99.9%)","0.999³","99.70%"],["two app servers in parallel (each 99%)","1 − 0.01²","99.99%"]])}`,code:R`def series(*parts):
    a = 1.0
    for p in parts:
        a *= p
    return a

def parallel(*parts):
    down = 1.0
    for p in parts:
        down *= (1 - p)
    return 1 - down

def downtime_hours(a):
    return (1 - a) * 365 * 24

chain = series(0.999, 0.999, 0.999)
print("chain: %.4f%%, %.1f h/year down" % (chain * 100, downtime_hours(chain)))
pair = parallel(0.99, 0.99)
print("pair: %.4f%%, %.2f h/year down" % (pair * 100, downtime_hours(pair)))`,run:true}],
pit:["Adding redundancy that shares a single point of failure (same power, same zone, same config push).","Promising 99.99% while depending on a third party that offers 99.9%.","Never testing failover until a real outage."],
chk:[{k:"pick",q:"Three components each 99% available, all required. The system is about…",o:["99%","97%","99.99%"],a:1,why:"0.99³ ≈ 0.97."},
{k:"pick",q:"Roughly how much downtime per year does 99.9% allow?",o:["53 minutes","8.8 hours","3.6 days"],a:1,why:"0.1% of 8,760 hours."}],
q:[{q:"What's the difference between availability and durability?",a:"Availability is whether you can use the system right now; durability is whether data you stored is still there later. S3 offers about 99.99% availability but 99.999999999% durability: it might be briefly unreachable, but it almost never loses an object."}]});

MORE({id:"hld.ratelimit",
obj:["Explain fixed window, sliding window and token bucket rate limiting","Pick a limiter that allows short bursts but caps the average rate","Return 429 with Retry-After and limit per user, key or IP"],
lead:`<p>A rate limiter protects your service from overload and abuse by capping how many requests each client can make. A <b>fixed window</b> counts requests per minute: simple, but a client can send double the limit across a window boundary. A <b>sliding window</b> looks at the last 60 seconds from now. A <b>token bucket</b> holds up to N tokens that refill at a steady rate; each request spends one, so short bursts are fine but the average is capped.</p>`,
ex0:[{t:"A token bucket allows a burst, then a steady rate",h:`<p>Capacity 3, refill 1 token per second.</p>${tr(["Time","Tokens before","Request","Tokens after"],[["0","3","allow","2"],["0","2","allow","1"],["0","1","allow","0"],["0","0","reject","0"],["1","1","allow","0"]])}`,code:R`def bucket(times, capacity=3, rate=1.0):
    tokens, last, out = capacity, None, []
    for t in times:
        if last is not None:
            tokens = min(capacity, tokens + (t - last) * rate)
        last = t
        if tokens >= 1:
            tokens -= 1
            out.append("allow")
        else:
            out.append("reject")
    return out

print(bucket([0, 0, 0, 0, 1, 1.5, 3]))`,run:true}],
pit:["Fixed windows letting 2× the limit through at a window boundary.","Limiting only by IP, punishing users behind one corporate NAT.","Returning 500 instead of 429 with a Retry-After header."],
chk:[{k:"pick",q:"Which response tells a client when to retry?",o:["500 with a message","429 with Retry-After","200 with an empty body"],a:1,why:"Clients can back off precisely."},
{k:"pick",q:"Which algorithm allows short bursts while capping the average rate?",o:["Fixed window","Token bucket","No limiter"],a:1,why:"Saved-up tokens allow a burst; refill sets the average."}],
q:[{q:"Where should a rate limiter run?",a:"At the edge (API gateway or load balancer) to stop abuse before it costs anything, with finer per-endpoint or per-tenant limits in the service. Shared counters live in a fast store like Redis so all instances agree."},
{q:"How do you rate limit by cost rather than by request count?",a:"Give each request a cost (an expensive search might cost 10 tokens, a cheap read 1) and spend that many tokens from the bucket. The limit then reflects load on the system rather than raw request count."}]});
}
