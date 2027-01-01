// Domains: high-level system design (building blocks + case studies) and distributed systems.
{
const H = (id, lv, n, eli5, body, keys, q, c, extra) => CON(Object.assign({id: "hld." + id, d: "hld", lv, pr: lv <= 2 ? 1 : 2, n, eli5, body, keys, q, rel: {c: c || []}}, extra || {}));
// A case study: requirements, estimates, API, data, design, deep dives, wrap-up.
const CS = (id, lv, n, eli5, intro, s, keys, q, c, extra) => CON(Object.assign({id: "hld." + id, d: "hld", lv, pr: 1, n, eli5, body: intro, keys, q,
  steps: [["1. Requirements", s[0]], ["2. Estimates", s[1]], ["3. API", s[2]], ["4. Data model", s[3]], ["5. High-level design", s[4]], ["6. Deep dives", s[5]], ["7. Bottlenecks and trade-offs", s[6]]],
  rel: {c: ["hld.intro"].concat(c || [])}}, extra || {}));

H("intro",1,"System design interviews: the framework",
`System design is planning a city before building it: how many people, where the roads go, where water is stored, what happens when a bridge breaks.`,
`<p>HLD rounds give a vague prompt (“design Instagram”) and 45–60 minutes. They test whether you can drive an ambiguous discussion, make reasonable trade-offs and go deep where it matters. There's no single right answer. Follow a fixed structure, so you always know what comes next:</p>
<ol><li><b>Requirements (about 5 min):</b> functional (the 3–4 core features) and non-functional (scale, latency, availability vs consistency, durability).</li>
<li><b>Estimates (at most 5 min):</b> users, QPS, storage, bandwidth, only to drive decisions.</li>
<li><b>API (2–3 min):</b> the main endpoints.</li>
<li><b>Data model (2–3 min):</b> entities, access patterns, SQL vs NoSQL.</li>
<li><b>High-level design (10 min):</b> client → load balancer → services → cache → database / queue / blob storage. Walk a request through it.</li>
<li><b>Deep dives (15 min):</b> the 2–3 hardest parts (fan-out, hot keys, consistency, scaling the database).</li>
<li><b>Wrap-up (5 min):</b> bottlenecks, failures, monitoring, future improvements.</li></ol>`,
["Drive: say what you'll do next and check in.","Requirements first: never jump to boxes.","Every component must justify itself.","State trade-offs explicitly: “I choose X over Y because…”."],
[{q:"How do you structure a 45-minute system design interview?",a:`<p>Five minutes clarifying functional and non-functional requirements; a quick capacity estimate; API and data model; a simple end-to-end high-level design that works; then spend the most time on deep dives into the hardest components and scaling; finish with bottlenecks, failure modes and monitoring. Keep the interviewer involved at each transition.</p>`,
 f:[["What if the interviewer interrupts with a deep question early?","Answer it, note where it fits in the design, and steer back to the structure: “Let me get the end-to-end flow down, then come back to this in the deep dive.”"],["What's the difference between a junior and a senior answer?","Juniors produce a working, sensible design; seniors drive the discussion, quantify, find the real bottlenecks, discuss failure modes and operational concerns, and justify trade-offs."]]},
 {q:"What non-functional requirements should you always ask about?",a:`<p>Scale (users, read/write QPS, data size and growth), latency targets, availability vs consistency (can users see stale data?), durability (can we lose data?), geographic distribution, and read/write ratio. These drive almost every later decision.</p>`,f:[]}],
["hld.estimation","hld.scaling","method.framework"],{vx:["hld.prep"]});

H("estimation",2,"Back-of-the-envelope estimation",
`Before building a bridge, engineers roughly work out how many cars will cross. Not to the exact car, just to know whether it's a footbridge or a motorway.`,
`<p>Useful numbers: 1 day ≈ 86,400 s ≈ 10⁵ s. 1 million requests/day ≈ 12 QPS. 1 billion/day ≈ 12,000 QPS. Peak ≈ 2–5× average (more for big events).</p>
<p>Recipe: DAU × actions per user per day ÷ 10⁵ = average QPS; × peak factor. Storage = items per day × size × retention. Bandwidth = QPS × payload size.</p>
<table><tr><th>Latency</th><th>Roughly</th></tr><tr><td>L1 cache / RAM read</td><td>1 ns / 100 ns</td></tr><tr><td>SSD random read</td><td>~100 µs</td></tr><tr><td>Round trip in a datacentre</td><td>~0.5 ms</td></tr><tr><td>Disk seek (HDD)</td><td>~10 ms</td></tr><tr><td>Cross-continent round trip</td><td>~150 ms</td></tr></table>
<p>Capacity: one modern server handles ~thousands of simple QPS; one database instance ~a few thousand writes per second; Redis ~100k ops/s.</p>`,
["10⁵ seconds per day.","1M/day ≈ 12 QPS.","Round numbers aggressively; state assumptions.","Use the result to choose architecture (one DB? sharding? caching?)."],
[{q:"Estimate storage for a photo-sharing app with 100M daily active users.",a:`<p>Assume 10% post one photo a day: 10M photos/day × ~2 MB (plus thumbnails, ~2.5 MB) ≈ 25 TB/day ≈ 9 PB/year, before replication (×3 → ~27 PB). This tells you photos go in blob storage with a CDN, and metadata (~1 KB each, 10 GB/day) fits a sharded database.</p>`,
 f:[["And the read QPS?","If each DAU views ~50 photos/day: 5B views/day ÷ 10⁵ ≈ 50k QPS average, maybe 200k peak, mostly served by the CDN."]]}],
["hld.intro","hld.scaling"]);

H("scaling",1,"Scaling: vertical, horizontal and stateless services",
`One chef in a busy kitchen can get a bigger stove (vertical) or you can hire more chefs and give them the same recipes (horizontal).`,
`<p><b>Vertical scaling:</b> a bigger machine. Simple, but limited and a single point of failure. <b>Horizontal scaling:</b> more machines behind a load balancer; needs <b>stateless</b> app servers (session data in Redis or a database, or in signed tokens) so any server can handle any request.</p>
<p>The typical scaling journey: one server → separate database → load balancer + multiple app servers → cache → database read replicas → CDN → queues for async work → sharding → multiple regions.</p>`,
["Make services stateless first.","Scale reads with caches and replicas; writes with sharding.","Async with queues to smooth spikes.","Every added piece adds complexity: justify it."],
[{q:"Your single-server app is getting slow as users grow. What do you do, step by step?",a:`<p>Measure first: CPU, memory, DB query times. Typical steps: move the database to its own server and add indexes; put several stateless app servers behind a load balancer; cache hot reads (Redis); add read replicas; move static files to a CDN; push slow work (emails, image processing) to background workers via a queue; finally shard the database if writes outgrow one machine.</p>`,
 f:[["Why must app servers be stateless to scale horizontally?","If a user's session lives in one server's memory, their next request may hit another server; storing state externally lets any server handle any request and servers can be added or removed freely."]]}],
["hld.lb","hld.caching","hld.sharding"]);

H("lb",2,"Load balancers",
`A restaurant host who seats each arriving group at whichever waiter is least busy, and stops seating at a waiter who's gone home sick.`,
`<p>A load balancer spreads requests across servers and removes unhealthy ones via <b>health checks</b>. <b>L4</b> (transport) balances by IP/port: fast. <b>L7</b> (HTTP) can route by path, header or cookie, terminate TLS and do retries. Algorithms: round robin, weighted, least connections, IP/consistent hash (stickiness). Examples: Nginx, HAProxy, Envoy, AWS ALB/NLB. Avoid making the LB itself a single point of failure (active-passive pair, managed LBs, DNS across several).</p>`,
["L4 vs L7.","Health checks remove bad nodes.","Least connections for uneven request costs.","Sticky sessions are a smell: prefer stateless servers."],
[{q:"How does a load balancer know a server is down, and what happens to in-flight requests?",a:`<p>Periodic health checks (TCP connect or an HTTP /health endpoint) mark a server unhealthy after N failures, and the LB stops routing to it. In-flight requests to a crashing server fail; L7 balancers can retry idempotent requests on another server. For planned removals, drain connections first.</p>`,
 f:[["Round robin vs least connections?","Round robin assumes similar request costs; least connections adapts when some requests are long-running."],["What is a reverse proxy?","A server in front of backends that forwards client requests (TLS termination, caching, compression, routing). Most L7 load balancers are reverse proxies."]]}],
["hld.scaling","net.proxy"]);

H("caching",2,"Caching",
`Keeping your most-used books on your desk instead of walking to the library each time.`,
`<p>Caches store hot data in fast memory (Redis, Memcached, in-process, CDN, browser). Patterns:</p>
<ul><li><b>Cache-aside</b> (most common): read the cache; on a miss read the DB and populate the cache. Writes update the DB and invalidate the key.</li>
<li><b>Write-through:</b> write to the cache and DB together (consistent, slower writes).</li>
<li><b>Write-back:</b> write to the cache, flush to the DB later (fast, risk of loss).</li></ul>
<p>Eviction: LRU, LFU, TTL. Problems: <b>stale data</b> (invalidate on write, short TTLs), <b>cache stampede</b> (many misses at once: request coalescing, locks, early refresh), <b>hot keys</b> (replicate or add a local cache), <b>cold start</b>.</p>`,
["Cache-aside + TTL is the default.","Invalidate on write; delete rather than update.","Plan for stampedes and hot keys.","Cache only what's read often and expensive to compute."],
[{q:"Explain cache-aside and how you keep the cache consistent with the database.",a:`<p>Reads check the cache first; on a miss, read the database and set the cache with a TTL. Writes update the database, then delete the cache key so the next read reloads fresh data. TTLs bound staleness if an invalidation is missed. Deleting is safer than updating because concurrent writers can't leave an older value behind.</p>`,
 f:[["The cache is filled from a replica that is one second behind. What can go wrong?","The old value can come back and stay until the TTL is over, not just for one second. The write deletes the key, the next reader misses, fetches the old value from the replica and puts it into the cache. So read from the primary when you fill the cache, or delete the key once more a few seconds later."],["What would you never cache?","Highly personalised data that's rarely re-read, or data that must be strongly consistent, like an account balance during payment."]]},
 {q:"Where can you cache in a web system?",a:"<p>Nearly everywhere between the user and the disk. From the outside in:</p><ul><li><b>Browser</b>: files and answers, for as long as the HTTP headers allow. With a service worker, a page can even open without a network.</li><li><b>DNS</b>: the browser, the operating system and the resolver remember an address until its TTL is over.</li><li><b>CDN and reverse proxy</b>: whole answers that are the same for many people.</li><li><b>App server</b>: a few popular things in its own memory. Very fast, but each server has its own copy.</li><li><b>Redis or Memcached</b>: results that all app servers share.</li><li><b>Database</b>: its buffer pool holds the most used parts of the tables in memory.</li></ul><p>The further out I find an answer, the more work it saves. But out there, it's also harder to take back. So for each kind of data I ask: how old may it be, and who may see it?</p>",f:[]}],
["lld.lru","hld.cdn"]);

H("cdn",2,"CDNs",
`Instead of everyone flying to one central warehouse, copies of popular items are stocked in shops in every city.`,
`<p>A content delivery network caches content at edge servers close to users, cutting latency and origin load. Ideal for images, video, JS/CSS and cacheable API responses. <b>Pull CDN:</b> the edge fetches from the origin on the first miss. <b>Push CDN:</b> you upload in advance. Control with Cache-Control headers and TTLs; invalidate by purge or versioned filenames (<code>app.3f9a.js</code>). Modern CDNs also run code at the edge (Cloudflare Workers) and absorb DDoS attacks.</p>`,
["Static and media content → CDN.","Versioned URLs avoid invalidation pain.","Edge = lower latency + less origin load."],
[{q:"How does a CDN decide what to serve, and how do you update a cached file?",a:`<p>DNS or anycast routes the user to a nearby edge. The edge serves from its cache if the object is fresh (per Cache-Control / TTL), otherwise fetches from the origin and caches it. To update, either purge the URL or, better, deploy under a new versioned filename so clients fetch the new one immediately.</p>`,f:[]}],
["hld.caching","net.dns"]);

H("sqlnosql",2,"SQL vs NoSQL",
`SQL is a filing cabinet with strict labelled folders and cross-references. NoSQL is a set of specialised containers: a giant key-value locker, a document box, a wide shelf for time series, a web of connections.`,
`<p><b>Relational (PostgreSQL, MySQL):</b> schemas, joins, ACID transactions, rich queries. The default choice for most business data. Scales reads with replicas; writes with sharding (harder).</p>
<p><b>NoSQL families:</b> key-value (Redis, DynamoDB): simple, very fast lookups; document (MongoDB): flexible JSON per entity; wide-column (Cassandra, HBase): huge write volumes, time series, partitioned by key; graph (Neo4j): relationship-heavy queries.</p>
<p>Choose by <b>access patterns</b>, consistency needs and scale, not by fashion. Many systems use both.</p>`,
["Default to SQL unless there's a clear reason.","NoSQL: known access patterns, massive scale, flexible schema.","Cassandra/Dynamo: design tables per query.","Polyglot persistence is normal."],
[{q:"When would you choose NoSQL over a relational database?",a:`<p>When access is mostly by key and must scale horizontally to huge write volumes (sessions, chat messages, IoT time series → Cassandra/DynamoDB); when records are self-contained documents with varying fields (catalogues → MongoDB); when you need sub-millisecond caching (Redis); or graph traversals. If you need multi-row transactions, ad-hoc queries and joins, stay relational.</p>`,
 f:[["Where would you keep the shopping baskets of an online shop?","For most shops, one more table in the relational database is enough. If the baskets change more often than one primary can take, I'd use a key-value store, because a basket is nearly always read and saved as a whole, by the id of its owner. But when the customer pays, the basket becomes an order, and that stays relational, because the order and the stock have to change together."]]}],
["db.nosql","db.acid","hld.datamodel"]);

H("datamodel",2,"Data modelling in system design",
`Before building shelves, decide what you'll look things up by: by author, by date, by customer? Shelves arranged for one lookup are slow for another.`,
`<p>Start from <b>access patterns</b>: list the main queries (“get a user's feed”, “messages in a chat ordered by time”). Then choose entities, keys and indexes so each query is one efficient lookup. In NoSQL, the <b>partition key</b> decides which node holds data (spread load, avoid hot partitions) and the <b>sort key</b> orders data within it (chat_id + message timestamp). Denormalise for read speed when reads dominate, accepting write complexity.</p>`,
["List access patterns first.","Partition key spreads load; sort key orders within a partition.","Denormalise for heavy reads.","Index what you filter or sort by."],
[{q:"Design the data model for chat messages at scale.",a:`<p>Messages table partitioned by conversation_id with a time-sortable message_id (e.g. a Snowflake ID) as the clustering key, so “latest 50 messages in this chat” is a single partition range read. A separate table per user lists their conversations ordered by last activity. Cassandra or DynamoDB fit this write-heavy, key-based pattern.</p>`,
 f:[["What's a hot partition and how do you avoid it?","When one key (a celebrity or a giant group chat) receives disproportionate traffic. Mitigate by adding a bucket (conversation_id + month) to the key, or splitting large entities."]]}],
["hld.sqlnosql","db.er"]);

H("sharding",3,"Sharding and partitioning",
`A library too big for one building splits its books across several buildings: A–F in one, G–M in another. You need to know which building to go to.`,
`<p>Split data across database nodes to scale writes and storage. Strategies: <b>range</b> (by key ranges: easy range scans, risk of hot spots), <b>hash</b> (even spread, but a range query must ask every shard), <b>directory/lookup</b> (a table maps keys to shards: flexible but an extra hop), <b>geographic</b>. Choose a shard key with high cardinality and even access.</p>
<p>Costs: cross-shard queries and joins, distributed transactions, <b>resharding</b> (consistent hashing or many virtual shards make it easier), and hot keys.</p>`,
["Shard only when you must: replicas and caching come first.","Shard key = most common access key with even distribution.","Avoid cross-shard transactions in hot paths.","Consistent hashing eases adding nodes."],
[{q:"How would you choose a shard key for a multi-tenant SaaS app?",a:`<p>tenant_id is natural: each tenant's queries stay on one shard and isolation is simple. Risk: one huge tenant overloads its shard, so give large tenants dedicated shards or sub-partition them by another key (tenant_id + user_id hash).</p>`,
 f:[["You split the biggest tenant by user as well. What gets harder for it?","Everything that looks at the tenant as a whole. A report over all its orders now has to ask several shards and put the answers together, and one transaction may touch two of them. So split only the few tenants that need it, and keep a list that says who is split, and into how many parts."]]}],
["hld.consistenthash","hld.replication"]);

H("replication",3,"Replication",
`Keeping photocopies of an important notebook in different houses, so a fire in one house doesn't lose anything, and several people can read at once.`,
`<p>Copies of data on several nodes for <b>availability</b>, <b>durability</b> and <b>read scaling</b>.</p>
<ul><li><b>Leader–follower:</b> writes go to the leader and are streamed to followers; reads can go to followers (possibly stale). Failover promotes a follower.</li>
<li><b>Synchronous vs asynchronous:</b> sync waits for followers (no data loss, slower); async is fast but can lose recent writes on failover.</li>
<li><b>Multi-leader:</b> writes in several regions, with conflict resolution.</li>
<li><b>Leaderless</b> (Dynamo, Cassandra): write to N nodes, read from R, with quorums.</li></ul>
<p>Problems: replication lag (read-your-own-writes), split brain, conflict resolution (last-write-wins, CRDTs).</p>`,
["Replicas scale reads, not writes.","Async replication → possible stale reads and data loss on failover.","Read-your-writes: read from the leader after a user's own write.","Quorum: R + W > N."],
[{q:"A user updates their profile but sees the old one on refresh. Why, and how do you fix it?",a:R`<p>The write went to the leader, and the reload asked a follower that was a little behind. That's replication lag. Usually it's far below a second, but it can grow, so I measure it.</p>
<p>The cure: people must at least see their own changes (read-your-writes).</p>
<ul>
<li><b>Show it at once.</b> The answer to the write contains the new profile, and the page shows that without asking again. This helps until the next reload.</li>
<li><b>Ask the leader</b> for some seconds after a write, but only for this user.</li>
<li><b>Note the position.</b> The session keeps the place of the write in the leader's log, and only a follower that has got that far may answer.</li>
</ul>
<p>Always asking the same follower isn't enough: then nothing jumps back in time, but this one can be behind too. And if every copy takes writes, I read from the one that I wrote to.</p>`,f:[]}],
["dist.quorum","dist.consistency","db.acid"]);

H("consistenthash",3,"Consistent hashing",
`Seats around a round table: each server sits at a few seats and each key goes to the next server clockwise. When a server leaves, only its own keys move to the next one; everyone else stays put.`,
`<p>With <code>hash(key) % N</code>, adding or removing one server remaps almost every key: a disaster for caches. Consistent hashing places servers and keys on a hash ring; a key belongs to the next server clockwise. Adding or removing a server moves only ~1/N of the keys. <b>Virtual nodes</b> (each server at many ring positions) balance the load. Used in Dynamo, Cassandra, Memcached clients, CDNs and load balancers.</p>`,
["Mod N remaps everything when N changes.","Ring: only neighbouring keys move.","Virtual nodes even out load.","Replicate to the next k nodes on the ring."],
[{q:"Explain consistent hashing and why it's used.",a:`<p>Servers and keys are hashed onto a ring; each key is stored on the first server clockwise from its position. When a server is added, it takes over keys only from its clockwise neighbour; when removed, its keys move to the next server. Only about K/N keys move instead of nearly all. Virtual nodes give each physical server many ring positions for balance.</p>`,
 f:[["The server that owns a key is already overloaded. May the key go somewhere else?","Yes, if whoever chooses the server knows how busy each one is. Each gets a limit, for example 25% above the average, and when the owner has reached it, you walk on clockwise to the next one; some load balancers work like this. The price is that the same key can be on two servers, so a cache stores it twice and has a few more misses."],["How do you handle servers with different capacities?","Give bigger servers more virtual nodes."]]}],
["hld.sharding","hld.kvstore"]);

H("cap",2,"CAP theorem and PACELC",
`If the phone line between two bank branches is cut, each branch can either refuse transactions (stay consistent) or keep serving and sort out differences later (stay available). You can't have both while the line is down.`,
`<p>During a network <b>partition</b> (P), a distributed system must choose between <b>consistency</b> (every read sees the latest write, or errors) and <b>availability</b> (every request gets a response, possibly stale). Partitions are unavoidable, so the real choice is CP or AP. <b>PACELC</b> adds: Else (no partition), choose between Latency and Consistency.</p>
<p>Examples: banking balances, inventory reservations, leader election → CP. Social feeds, likes counts, shopping carts, DNS → AP with eventual consistency. Many systems mix both per feature.</p>`,
["CAP is about behaviour during partitions.","CP: error or wait rather than serve stale data.","AP: serve possibly stale data, reconcile later.","Decide per feature, not per company."],
[{q:"Explain the CAP theorem with a real example.",a:`<p>A ticket booking system across two datacentres that lose connectivity: to stay consistent (no double-booking), one side must reject bookings until the link heals: CP. A social media like counter can keep accepting likes on both sides and merge later: AP. CAP says you can't guarantee both consistency and availability during a partition.</p>`,
 f:[["The link is repaired. May the side that was closed sell again at once?","Not from its own copy: that one is as old as the cut, so it would offer seats that the other side has sold by now. First it has to fetch all the bookings that it missed: with 50 a second, one hour makes 180,000. Until it has them, it can pass each new request on to the other side, because the link works again."],["What is eventual consistency?","If no new writes occur, all replicas eventually converge to the same value. Reads in between may be stale."]]}],
["dist.consistency","hld.replication"]);

H("queues",2,"Message queues and async processing",
`A restaurant's order rail: waiters pin up orders and leave, cooks take orders when ready. Waiters never wait for the food, and a rush just makes the rail longer.`,
`<p>Producers put messages on a queue; consumers process them independently. Benefits: <b>decoupling</b>, absorbing <b>spikes</b>, <b>async</b> work (emails, video encoding), retries. <b>Queues</b> (RabbitMQ, SQS) deliver each message to one consumer; <b>logs/streams</b> (Kafka) keep an ordered, replayable log that many consumer groups read independently.</p>
<p>Concepts: at-least-once delivery → make consumers <b>idempotent</b>; dead-letter queues for poison messages; ordering only within a partition; backpressure; the outbox pattern for reliably publishing after a DB write.</p>`,
["Use for slow, spiky or fan-out work.","At-least-once delivery → idempotent consumers.","Kafka = durable replayable log; SQS/RabbitMQ = task queue.","DLQ for messages that keep failing."],
[{q:"Why would you add a message queue between two services?",a:`<p>So the producer doesn't wait on or depend on the consumer's availability; to absorb traffic bursts (the queue buffers and consumers work at their own pace); to fan out events to multiple consumers; and to enable retries without losing work. Trade-offs: eventual processing, more moving parts, and duplicates to handle.</p>`,
 f:[["How do you achieve exactly-once processing?","True exactly-once delivery is impractical; use at-least-once delivery with idempotent consumers (dedupe by message id, idempotent upserts)."],["Now both services depend on the queue. What if the queue itself goes down?","Then nothing can be handed over, so the queue has to be the part that fails least: several servers, with each message on more than one of them. And the producer needs a plan: it keeps an order in its own database and sends it later, but it can drop an event for the click statistics. Just waiting is the worst plan, because then the website stands still too."]]}],
["hld.kafka","lld.observer"]);

H("kafka",3,"Kafka deep dive",
`Kafka is an append-only diary split into chapters (partitions). Writers add entries at the end; each reader keeps a bookmark and reads at their own pace, and can flip back to re-read.`,
`<p><b>Topics</b> are split into <b>partitions</b>, each an ordered, append-only, replicated log on disk. Producers choose a partition by key (same key → same partition → ordered). <b>Consumer groups</b>: each partition is read by one consumer in the group; consumers track <b>offsets</b>. Messages are retained by time or size, enabling replay. Replication: leader + followers per partition (in-sync replicas). Throughput comes from sequential disk I/O, batching and zero-copy.</p>
<p>Uses: event streaming, log aggregation, change data capture, decoupling microservices, stream processing (Flink, Kafka Streams).</p>`,
["Order is guaranteed only within a partition.","Parallelism = number of partitions.","Offsets let consumers replay.","Partition by key for per-entity ordering."],
[{q:"How does Kafka guarantee ordering and scale consumers?",a:`<p>Ordering holds within a partition. Messages with the same key go to the same partition, so per-key ordering is preserved. A consumer group scales by assigning partitions to consumers, at most one consumer per partition, so the maximum parallelism equals the partition count.</p>`,
 f:[["You have 6 partitions, and your 6 consumers are too slow. Could each of them use ten threads?","Yes, above all if they spend most of the time waiting, for example for a database. But events with the same key must go to the same thread, or they can overtake each other. And the committed offset may only move up to the first event that isn't finished: if 5 is still running and 7 is done, it stays at 5. So after a crash, some events are done twice."],["One customer sends half of all events. What happens to your consumers?","If the customer is the key, one consumer falls behind: half of all events land in its partition, and more consumers don't help, because only one in the group may read it. Often only the events of one purchase have to stay in order: then make the purchase number the key, and they spread over all partitions. Otherwise this one consumer has to get faster, for example by saving in batches."]]}],
["hld.queues","data.streaming"]);

H("api",2,"API design: REST, GraphQL and gRPC",
`An API is a restaurant menu: it lists what you can order and how to ask for it, without showing you the kitchen.`,
`<p><b>REST:</b> resources as URLs, HTTP verbs (GET, POST, PUT/PATCH, DELETE), status codes, stateless, cacheable. Good defaults: nouns (<code>/users/42/orders</code>), pagination (cursor-based for large or changing lists), filtering, versioning (<code>/v1</code>), idempotency keys for POSTs that create payments. <b>GraphQL:</b> the client asks for exactly the fields it needs in one request; great for varied front ends; harder to cache and rate-limit. <b>gRPC:</b> binary Protobuf over HTTP/2, fast and strongly typed with streaming; ideal service-to-service.</p>`,
["REST for public APIs; gRPC internally; GraphQL for flexible front ends.","Cursor pagination over offset for big tables.","Idempotency keys for retries.","Correct status codes: 200, 201, 400, 401, 403, 404, 409, 429, 500."],
[{q:"Design the REST API for a URL shortener.",a:`<p><code>POST /v1/urls {long_url, custom_alias?, expires_at?}</code> → 201 {short_url}. <code>GET /{code}</code> → 301/302 redirect to the long URL (404 if unknown, 410 if expired). <code>GET /v1/urls/{code}/stats</code> → click analytics. <code>DELETE /v1/urls/{code}</code> → 204. Authenticate with API keys; rate limit creation.</p>`,
 f:[["301 or 302 for the redirect?","301 (permanent) is cached by browsers, reducing load but losing analytics on repeat clicks; 302 (temporary) hits your server every time, so you can count clicks."],["A customer has 200,000 short links and wants to see them all. How does your API hand them out?","In pages: <code>GET /v1/urls?limit=100&amp;after=k3Xp9</code>, where <code>after</code> is the last link of the page before (a cursor). With an index, every page is as fast as the first one. With <code>offset=199900</code>, the database would have to walk past 199,900 rows. And if somebody deletes a link in the meantime, another one would be skipped."]]}],
["web.rest","net.http"]);

H("realtime",3,"Real-time: polling, long polling, WebSockets, SSE",
`Polling is a child asking “are we there yet?” every minute. Long polling is asking once and waiting for the answer. WebSockets are an open phone line both sides can talk on. SSE is a radio: the server broadcasts, you listen.`,
`<ul><li><b>Short polling:</b> request every few seconds. Simple, wasteful, laggy.</li>
<li><b>Long polling:</b> the server holds the request until there's data or a timeout. Works everywhere.</li>
<li><b>Server-Sent Events:</b> one-way server → client stream over HTTP; auto-reconnect. Great for feeds, notifications and LLM token streaming.</li>
<li><b>WebSockets:</b> full-duplex persistent connection. Chat, games, collaborative editing.</li></ul>
<p>At scale: connection servers holding millions of sockets, a registry of which server holds which user (Redis), pub/sub between servers, heartbeats and reconnection.</p>`,
["Two-way, low-latency → WebSockets.","Server push only → SSE.","Persistent connections make servers stateful: track user → server.","Heartbeats detect dead connections."],
[{q:"How do you deliver a message to a user connected via WebSocket to a different server?",a:R`<p>The message has to find the server that holds the recipient's line. There are two ways.</p>
<p><b>A registry:</b> a shared table, for example in Redis, says which server holds which user. The sender's server looks up "Ben: server 17" and passes the message to it, and server 17 pushes it down Ben's line. So each message goes only where it's needed.</p>
<p><b>Channels, without a registry:</b> each server subscribes to the channels of the users or rooms that it holds. Whoever has a message publishes it to Ben's channel and needn't know where Ben is. That's simpler and fits rooms with many members. In return, the pub/sub system has to manage a great many channels that come and go.</p>
<p>In both cases, the message is saved first. If Ben isn't connected anywhere, he gets a push notification, and his phone fetches the message when it's back.</p>`,f:[]}],
["hld.chat","web.websockets"]);

H("blob",2,"Object storage",
`A giant warehouse where you drop off boxes of any size and get a ticket number. You can't edit what's inside a box; you replace the whole box.`,
`<p>Object/blob storage (S3, GCS, Azure Blob) stores files as immutable objects addressed by key, with huge durability (11 nines) and near-unlimited scale. Use it for images, video, backups, logs and data lakes; keep metadata in a database. Patterns: <b>pre-signed URLs</b> so clients upload or download directly (bypassing your servers), multipart uploads for big files, lifecycle rules to move old data to cheaper tiers, and a CDN in front for reads.</p>`,
["Files → blob storage; metadata → database.","Pre-signed URLs for direct upload/download.","Multipart + resumable for large files.","CDN in front for reads."],
[{q:"How should users upload large videos to your service?",a:`<p>The client asks your API for an upload session; the API returns pre-signed URLs for a multipart upload directly to object storage. The client uploads chunks in parallel (resumable). On completion, storage fires an event that triggers processing (transcoding) and the metadata is updated. Your app servers never handle the bytes.</p>`,f:[]}],
["hld.youtube","hld.dropbox"]);

H("search",3,"Search and inverted indexes",
`The index at the back of a textbook: for each word, a list of the pages where it appears. Finding “photosynthesis” is instant.`,
`<p>An <b>inverted index</b> maps each term to a posting list of documents (with positions). Indexing pipeline: tokenise, normalise (lower-case, stemming), remove stop words, then build postings. Queries intersect posting lists; results are ranked by relevance (TF-IDF, BM25, plus signals like popularity). Elasticsearch/OpenSearch shard the index across nodes. Modern search adds <b>vector (semantic) search</b> with embeddings, often combined with keyword search (hybrid).</p>`,
["Inverted index: term → documents.","BM25 for keyword relevance.","Index asynchronously from the primary DB (CDC).","Hybrid = keyword + vector search."],
[{q:"How would you add full-text search to an e-commerce site?",a:`<p>Keep the product database as the source of truth; stream changes (CDC or events) into Elasticsearch, which indexes title, description and attributes with analysers (stemming, synonyms). Queries use BM25 plus boosts (popularity, stock) and facets for filters. Accept slight indexing lag.</p>`,f:[["Why not use SQL LIKE '%term%'?","It can't use a normal index (full scan), has no relevance ranking, and no stemming or typo tolerance."]]}],
["llm.vectordb","dsa.trie"]);

H("microservices",3,"Monolith vs microservices",
`A monolith is one big restaurant kitchen; microservices are a food court of small stalls, each with its own staff and menu, that must coordinate orders.`,
`<p><b>Monolith:</b> one deployable app. Simple to build, test and deploy; great early on. <b>Microservices:</b> independently deployable services owned by teams, each with its own data. They scale teams and components independently, but add network calls, distributed transactions, observability needs and operational overhead. A <b>modular monolith</b> is often the best start.</p>
<p>Supporting pieces: API gateway, service discovery, async events, distributed tracing, circuit breakers, retries with backoff, sagas for multi-service workflows.</p>`,
["Start with a modular monolith.","Split by business capability, with data ownership per service.","Network calls fail: timeouts, retries, circuit breakers.","Sagas instead of distributed transactions."],
[{q:"When would you move from a monolith to microservices?",a:`<p>When the organisation and system have grown so that many teams block each other on one codebase and deploy, when components need very different scaling or tech, and when you have the operational maturity (CI/CD, monitoring, tracing). Not for a small team or early product, where it adds complexity without benefit.</p>`,
 f:[["Each team now releases alone. How do you know that a release doesn't break another team's service?","With contract tests: every team that calls your service writes down, as small tests, which fields it needs, and these tests run before each of your releases. New versions only add to the interface. A field goes when nobody reads it any more, not when you would like to tidy up."],["A request goes through eight services and takes three seconds. How do you find out where the time goes?","With a trace. The first service gives the request an ID, and each one passes it on and reports when its part began and ended. Then you see all the parts as bars, one below the other. Often no single call is slow: one service asks another one 50 times in a row, 40 ms each, and two of the three seconds are gone."]]}],
["hld.availability","dist.2pc"]);

H("availability",3,"Availability, reliability and fault tolerance",
`A hospital has backup generators, two of every critical machine, and drills for when things break, because something always breaks eventually.`,
`<p>Availability “nines”: 99.9% ≈ 8.8 h downtime/year; 99.99% ≈ 53 min. Techniques: remove <b>single points of failure</b> (redundancy everywhere), health checks and automatic failover, replication across zones and regions, <b>timeouts + retries with exponential backoff and jitter</b>, circuit breakers, bulkheads, graceful degradation (serve cached or partial results), rate limiting and load shedding, idempotency. Measure with SLIs, set SLOs, keep error budgets.</p>`,
["No single point of failure.","Every network call needs a timeout.","Retries need backoff + jitter + idempotency.","Degrade gracefully instead of failing completely."],
[{q:"How do you design a service to survive a datacentre outage?",a:`<p>Run in multiple availability zones (and regions for critical systems) with stateless app servers behind load balancers, databases replicated across zones with automatic failover, data backed up across regions, DNS or global load balancing for regional failover, and regular failover drills.</p>`,
 f:[["The database moves over to the other zone. What do your app servers notice?","All their connections break, and for some seconds, perhaps a minute, nothing can be saved. So they have to connect again, by name and not with a stored IP address, and try a few times with growing pauses. If a write was just running, nobody knows whether it went through. With an idempotency key, it can safely be sent again."]]}],
["cloud.sre","hld.microservices"]);

H("ratelimit",2,"Rate limiting algorithms",
`A tap that fills a bucket with tokens at a steady rate. Each request takes a token; when the bucket is empty, requests wait or are turned away.`,
`<p>Protects services from abuse and overload. Algorithms: token bucket (bursty but bounded; the most common), leaky bucket (constant output rate), fixed window counter (simple, boundary bursts), sliding window log (exact, memory-heavy), sliding window counter (good approximation). Placement: API gateway or middleware; per user, IP, API key or endpoint. Respond with HTTP 429 and Retry-After headers.</p>`,
["Token bucket is the usual answer.","Return 429 + Retry-After.","Limit by user/API key, not just IP.","Fail open or closed? Decide if the limiter store is down."],
[{q:"Compare fixed window and sliding window rate limiting.",a:R`<p>Both count the requests of a client, but they look at different minutes.</p>
<ul>
<li><b>Fixed window:</b> one counter for each minute on the clock. It's cheap, but it has a gap: at the end of one minute and the start of the next, twice the limit can get through.</li>
<li><b>Sliding window, as a log:</b> it keeps the time of every request and counts those of the last 60 seconds. That's exact, but each request takes up memory.</li>
<li><b>Sliding window, as a counter:</b> it estimates. 15 seconds into a minute, it takes this minute's count plus 75% of the last minute's, because 45 of the last 60 seconds lie there. It needs only two numbers per client, and it's accurate enough.</li>
</ul>
<p>Many APIs take a third way, the token bucket. It refills at a steady rate up to a fixed size, and each request takes one token. So short bursts get through, as real clients need them, but the average stays limited. A leaky bucket goes one step further and lets the requests out evenly.</p>`,f:[]}],
["lld.ratelimiter","hld.ratelimiter"]);

H("kvstore",3,"Design a distributed key-value store",
`A huge set of lockers spread across many buildings; a smart map tells you which buildings hold copies of locker #42, and you only need most of them to agree to trust the answer.`,
`<p>The Dynamo-style design: <b>consistent hashing</b> to partition keys; <b>replication</b> to N nodes; tunable <b>quorums</b> (W writes, R reads; R + W > N for strong-ish reads); <b>vector clocks</b> or last-write-wins for conflicts; <b>hinted handoff</b> and <b>read repair</b> / Merkle-tree anti-entropy for temporary failures; <b>gossip</b> for membership. Storage engine: an LSM tree (write-ahead log → memtable → SSTables, compaction, bloom filters).</p>`,
["Partition with consistent hashing.","Replicate N; tune R and W.","LSM trees for write-heavy storage.","Gossip + hinted handoff for failures."],
[{q:"Design a key-value store like DynamoDB or Redis cluster.",a:`<p>API get(key) and put(key, value). Partition keys over a consistent hash ring with virtual nodes; replicate each key to the next N nodes. Writes succeed after W acks, reads query R replicas and return the newest version (repairing stale replicas). Nodes use an LSM storage engine with a write-ahead log for durability. Gossip tracks membership; hinted handoff covers temporarily down nodes.</p>`,
 f:[["What do N = 3, W = 2, R = 2 give you?","R + W > N, so every read overlaps at least one replica with the latest write: tolerant of one node failure for both reads and writes."],["Ten nodes hold 1 TB each, and you add an eleventh. How much data moves, and how long does that take?","About 0.9 TB: the new node gets one eleventh of everything, a little from each of the ten. If the copying may use 100 MB a second, so that users hardly notice it, that takes about two and a half hours. Until a key range has arrived, the old nodes go on answering for it. So add a node early, not when the disks are full."]]}],
["hld.consistenthash","dist.quorum","db.lsm"]);

H("idgen",3,"Unique ID generation",
`Every new item needs a name tag that nobody else ever gets, even when hundreds of label printers in different cities print at the same moment.`,
`<p>Options: database auto-increment (simple; a single point and a bottleneck), <b>UUIDv4</b> (random 128-bit, no coordination, not sortable, poor index locality), <b>UUIDv7 / ULID</b> (time-ordered, sortable), <b>Snowflake</b> (64-bit: timestamp ms | machine id | sequence per ms: sortable, compact, ~4096/ms per machine), or ticket servers handing out ranges.</p>`,
["Snowflake: 41-bit time + 10-bit machine + 12-bit sequence.","Time-ordered IDs keep B-tree inserts efficient.","Watch for clock skew going backwards.","UUIDv7 is a good modern default."],
[{q:"Design a unique ID generator for a distributed system.",a:`<p>Snowflake-style 64-bit IDs: 1 sign bit, 41 bits of milliseconds since a custom epoch (~69 years), 10 bits of machine/worker id (1024 workers), 12-bit sequence (4096 per ms per worker). Each worker generates locally without coordination; IDs are roughly time-sortable. Worker ids are assigned via config or ZooKeeper/etcd.</p>`,
 f:[["You now run 5,000 containers, but the format has room for only 1,024 workers. What do you do?","Share out the 22 bits behind the time differently: 13 for the worker, enough for 8,192, and 9 for the counter. Then each can make 512 IDs per millisecond, still half a million a second. But old and new generators mustn't run at the same time: in the same millisecond, the two formats can give the same number. So stop the old ones first, and wait a moment, because clocks differ a little."]]}],
["hld.url","dist.clocks"]);

CS("url",2,"Case study: URL shortener (TinyURL / bit.ly)",
`Turn a very long web address into a short code, and send anyone who visits the short code to the original address, very quickly.`,
`<p>The classic first system design question: simple features, a read-heavy load, and interesting choices about code generation, caching and storage.</p>`,
[`<p>Functional: create a short URL (optionally custom alias, expiry), redirect, basic analytics. Non-functional: very low redirect latency, high availability, read-heavy (~100:1), codes not guessable in sequence (optional).</p>`,
 `<p>100M new URLs/month ≈ 40 writes/s; reads 100× → ~4,000/s (peak ~20k). 5 years: 6B URLs × ~500 bytes ≈ 3 TB. A 7-character base62 code gives 62⁷ ≈ 3.5 trillion combinations: plenty.</p>`,
 `<p><code>POST /v1/urls {long_url, alias?, expiry?} → {short_url}</code>; <code>GET /{code}</code> → 302 redirect.</p>`,
 `<p>urls(code PK, long_url, user_id, created_at, expires_at). A key-value or NoSQL store fits (lookup by code only); a relational DB also works at this scale.</p>`,
 `<p>Client → load balancer → stateless API servers → cache (Redis) → database. Redirect: check the cache, then the DB, then return 302. Creation: generate a code, store it, return. Click analytics published asynchronously to a queue.</p>`,
 `<p><b>Code generation:</b> (a) base62-encode a unique ID from a counter/Snowflake (no collisions; use ranges per server to avoid a central bottleneck); (b) hash (MD5) the long URL and take 7 characters, checking for collisions; (c) a pre-generated key service handing out unused codes. <b>Caching:</b> the top 20% of URLs serve 80% of traffic, so cache-aside with LRU. <b>Analytics:</b> async events → Kafka → aggregation.</p>`,
 `<p>Hot URLs → cache + CDN edge redirects. DB growth → shard by code. Abuse → rate limit creation, scan for malicious links. Expiry → lazy deletion on read + cleanup job. 301 vs 302 trade-off for analytics.</p>`],
["Read-heavy: cache hard.","Code = base62(unique id) avoids collisions.","Analytics async via a queue.","302 if you want to count clicks."],
[{q:"Design a URL shortener.",a:`<p>Walk the steps: requirements (shorten, redirect, analytics; low latency, read-heavy), estimates (~40 writes/s, ~4k reads/s, ~3 TB over 5 years), API (POST to create, GET code → 302), storage keyed by code, a Redis cache in front, and code generation via base62 of a distributed unique ID. Deep-dive the ID approach, caching and analytics.</p>`,
 f:[["How do you avoid two servers generating the same code?","Give each server a distinct ID range from a coordinator (or use Snowflake IDs), so codes are unique without checking; or use hashing plus an insert-if-absent with retry."],["A link is printed on 10,000 posters, and then the page moves. Can the owner change the target?","Yes: the code stays, and only the address in its row changes. Then delete the entry in all your caches, or the old address lives on until its TTL is over. And it's one more reason for 302, because a browser may remember a 301 for a very long time, and you can't reach it."],["Your cache answers 90% of the clicks. Now it restarts and is empty. What does the database notice?","Ten times as many reads, from one second to the next: 4,000 a second and not 400. So I'd spread the cache over several servers: if one of them restarts, only its part is empty. And for each code, only one request may go to the database, while the others wait for its answer. The popular links are back within seconds, because somebody clicks them all the time."]]}],
["hld.idgen","hld.caching"]);

CS("chat",3,"Case study: chat app (WhatsApp / Messenger)",
`A system that delivers messages between phones instantly when people are online, keeps them safe when they're not, and shows ticks for sent, delivered and read.`,
`<p>Tests real-time connections, message ordering, delivery guarantees, presence and storage at huge scale.</p>`,
[`<p>Functional: 1:1 and group chat, online/last seen, sent/delivered/read receipts, message history, media. Non-functional: low latency (delivered in under a second, mostly &lt;200 ms), no message loss, ordering per conversation, offline delivery.</p>`,
 `<p>500M DAU × 40 messages/day = 20B/day ≈ 230k msgs/s average. ~100 bytes each → 2 TB/day of text. Hundreds of millions of concurrent connections → thousands of connection servers.</p>`,
 `<p>WebSocket events: <code>send {conv_id, client_msg_id, body}</code>, <code>ack</code>, <code>delivered</code>, <code>read</code>. REST: <code>GET /conversations/{id}/messages?before=cursor</code>.</p>`,
 `<p>messages(conv_id, msg_id (time-sortable), sender, body, type) partitioned by conv_id (Cassandra/HBase). conversations/user_inbox(user_id, conv_id, last_msg_at). Media in blob storage.</p>`,
 `<p>Clients hold WebSockets to <b>chat servers</b> (via LB). A <b>session registry</b> (Redis) maps user → server. Send: the chat server assigns msg_id, persists the message, acks the sender (✓), looks up the recipient's server and forwards; the recipient acks (✓✓). Offline → store and send a push notification. Presence service tracks heartbeats.</p>`,
 `<p><b>Groups:</b> fan-out on write to each member's server/inbox; for very large groups, fan-out on read. <b>Ordering:</b> per-conversation sequence numbers assigned by the server. <b>Delivery guarantee:</b> client retries with client_msg_id for idempotency; sync on reconnect from the last seen msg_id. <b>E2E encryption:</b> the server stores ciphertext (Signal protocol).</p>`,
 `<p>Connection servers are stateful: graceful draining on deploy, reconnect storms (jittered backoff). Hot group chats. Multi-region routing. Presence is expensive: update lazily and only for contacts who are viewing.</p>`],
["WebSockets + user → server registry.","Persist before ack; idempotent client message ids.","Partition messages by conversation.","Push notifications for offline users."],
[{q:"Design WhatsApp.",a:`<p>Clarify 1:1, groups, receipts and presence; estimate ~230k msgs/s. Persistent WebSocket connections to chat servers, with a Redis registry of user → server. Messages are persisted (Cassandra, partitioned by conversation) before being acknowledged, then routed to the recipient's server or stored for offline delivery with a push notification. Discuss group fan-out, ordering via per-conversation sequence numbers, retries with idempotent ids, and presence.</p>`,
 f:[["How do you guarantee a message isn't lost if the server crashes?","Persist before sending the ✓ ack; the client retries unacked messages with the same client id (deduplicated by the server); recipients sync missed messages on reconnect using the last seen id."],["On New Year's Eve at midnight, ten times as many messages come in. What do you give up first?",R`Everything that isn't a message: online status, "is typing" and read receipts can come late or stay out for a few minutes, and hardly anybody minds. The messages themselves may also be slow, because they wait in a queue. But one rule stays: no tick before a message is saved, so nothing gets lost.`]]}],
["hld.realtime","hld.datamodel","hld.notification"],{vx:["hld.chat2"]});

CS("feed",3,"Case study: news feed (Twitter / Instagram)",
`Your home page shows the latest posts from everyone you follow, sorted nicely, in under a second, even though millions of people are posting.`,
`<p>The core question is <b>fan-out</b>: build feeds when posts are written, or when feeds are read?</p>`,
[`<p>Post (text/media), follow, view the feed (reverse-chronological or ranked), like/comment. Non-functional: feed load &lt;200 ms, eventual consistency is fine, highly read-heavy.</p>`,
 `<p>300M DAU, each reads the feed ~10×/day → 3B reads/day ≈ 35k QPS (peak 100k+). Posts: 50M/day ≈ 600/s. Average 200 followers; celebrities have 100M+.</p>`,
 `<p><code>POST /v1/posts</code>, <code>GET /v1/feed?cursor=</code>, <code>POST /v1/users/{id}/follow</code>.</p>`,
 `<p>posts(post_id, author_id, content, media_urls, created_at), follows(follower, followee) with indexes both ways, feed cache per user: a list of post_ids (Redis).</p>`,
 `<p>Post service writes the post, then a <b>fan-out service</b> (via a queue) pushes the post_id into each follower's feed cache (<b>fan-out on write</b>). Reading the feed = fetch the cached list of ids → hydrate posts and users from caches → rank → return.</p>`,
 `<p><b>Hybrid fan-out:</b> push for normal users; for celebrities, don't fan out; merge their recent posts at read time (fan-out on read). <b>Ranking:</b> candidate generation + an ML ranking model. <b>Pagination</b> by cursor. Media via CDN. Only keep feeds for active users.</p>`,
 `<p>Celebrity hot keys, the fan-out queue backlog during spikes, cache memory (store ids only, cap length ~800), deleted posts (filter at read), consistency across regions.</p>`],
["Fan-out on write for most users, on read for celebrities.","Feed cache stores post ids only.","Hydrate from post and user caches.","Ranking = candidates + model."],
[{q:"Fan-out on write vs fan-out on read: trade-offs?",a:`<p>Write fan-out precomputes each follower's feed when someone posts: very fast reads, but expensive for users with millions of followers and wasted on inactive users. Read fan-out pulls followees' recent posts at read time: cheap writes, slow and expensive reads. Production systems use a hybrid: push for regular accounts, pull and merge for celebrities.</p>`,
 f:[["The workers that push the posts are an hour behind. What do you do first?","Give them less to do. For some hours, lower the line for stars, say from 500,000 followers to 50,000: the workers skip these posts, and the readers pull them. Also skip followers who haven't opened the app for a few days. And set an alarm on the age of the oldest waiting post, because people see an old feed in such a case, but no error."]]}],
["hld.caching","hld.queues","ml.recsys"]);

CS("youtube",3,"Case study: video streaming (YouTube / Netflix)",
`Upload a video once, and the system makes many versions for different screens and internet speeds, then streams it from servers near each viewer.`,
`<p>Two halves: the upload and processing pipeline, and the streaming/delivery path via CDNs.</p>`,
[`<p>Upload video, watch with adaptive quality, search, view counts, comments. Non-functional: smooth playback worldwide, high availability, uploads can take minutes to process.</p>`,
 `<p>500 hours uploaded per minute. Watch: 1B hours/day. Bandwidth dominates: tens of Tbps, served almost entirely by CDNs.</p>`,
 `<p><code>POST /v1/videos</code> → pre-signed upload URLs; <code>GET /v1/videos/{id}</code> → metadata + manifest URL; the player fetches an HLS/DASH manifest and segments.</p>`,
 `<p>videos(id, owner, title, status, durations, renditions), blob storage for originals and segments, view counts in a counter store.</p>`,
 `<p>Upload directly to object storage (multipart, resumable) → event → <b>transcoding pipeline</b> (split into chunks, encode in parallel into multiple resolutions/codecs, make thumbnails) → store segments → publish. Playback: the player gets a manifest and streams 2–10 s segments from the nearest <b>CDN</b>, switching bitrate based on bandwidth (<b>adaptive bitrate</b>).</p>`,
 `<p>Parallel chunked transcoding with a DAG of tasks and retries; CDN strategy (popular content pushed to edges; long tail from origin; ISP-embedded caches like Netflix Open Connect); view counting via batched/approximate counters; resumable uploads.</p>`,
 `<p>Cost of storage and egress, transcoding compute (GPU/ASIC), copyright scanning, the long tail of rarely viewed videos, live streaming latency (LL-HLS).</p>`],
["Upload straight to blob storage.","Transcode into an adaptive bitrate ladder.","Serve segments from CDNs.","Metadata DB separate from video bytes."],
[{q:"How does adaptive bitrate streaming work?",a:R`<p>The video lies ready in several qualities, and the player chooses again every few seconds.</p>
<p>After the upload, the film is encoded at several bitrates and sizes, and each version is cut into segments of a few seconds. Some services choose this set of bitrates for each film, or even for each scene, because a cartoon needs fewer bits than a football match. A manifest lists all the segments. The two common formats are HLS (<code>.m3u8</code>) and DASH (<code>.mpd</code>).</p>
<p>The player reads the manifest and fetches one segment after the other from a CDN, with ordinary HTTP requests. Before each one, it looks at two things: how fast did the last ones arrive, and how many seconds are in reserve? Then it takes the best quality that fits. If the line gets slower, the next segment comes in a smaller version, and the film goes on without a break.</p>`,f:[["The line jumps between 3 and 6 Mbit/s all the time. Should the quality jump along?","No. Many people find a picture that keeps changing worse than one that's always a bit less sharp. So the player takes an average of its last measurements, and it's slower to go up than to go down. Too low only looks worse, but too high can empty the reserve, and then the video stops. The price: after a short problem, the picture stays poor for longer than it has to."]]}],
["hld.blob","hld.cdn","gfx.video"]);

CS("uber",3,"Case study: ride-hailing (Uber / Lyft)",
`Riders ask for a car; the system knows where every nearby driver is right now and quickly matches the best one, then tracks the trip live.`,
`<p>Location updates at high frequency, geospatial search, matching and trip state.</p>`,
[`<p>Rider requests a ride, sees nearby drivers and ETA; drivers share location; matching; trip tracking; pricing and payment. Non-functional: matching within seconds, location freshness, no double-assignment of drivers.</p>`,
 `<p>5M active drivers sending location every 4 s → ~1.25M updates/s. Ride requests ~ thousands per second at peak.</p>`,
 `<p>Driver: <code>POST /location {lat, lng}</code> (or over a WebSocket). Rider: <code>POST /rides {pickup, dropoff}</code>, then <code>GET /rides/{id}</code> or a push stream.</p>`,
 `<p>Driver locations in memory (Redis GEO or an in-memory geospatial index); trips(id, rider, driver, status, route, fare) in a relational database (state machine: requested → matched → arrived → in_progress → completed).</p>`,
 `<p>Location service ingests updates into a <b>geospatial index</b> (geohash / Google S2 cells / quadtree). Matching service: on a request, find available drivers in nearby cells, rank by ETA (routing engine), offer to the best driver with a timeout, then the next. Trip service manages state; a WebSocket pushes live updates.</p>`,
 `<p><b>Geo-indexing:</b> geohash prefixes or H3/S2 cells; query the cell + neighbours. <b>Avoid double assignment:</b> lock the driver atomically when offering. <b>Surge pricing</b> from supply/demand per cell. <b>Sharding</b> by city/region.</p>`,
 `<p>Location write volume (in memory, don't persist every point; sample for history), hot areas like airports, mobile network drops, consistency of trip state, payment failures.</p>`],
["Geospatial index: geohash / S2 / H3 / quadtree.","Locations in memory; trips in a durable DB.","Atomically reserve a driver when offering.","Shard by geography."],
[{q:"How do you find the nearest available drivers quickly?",a:R`<p>I keep the drivers' positions in memory. The map is cut into cells, and each cell has a list of its drivers (geohash, H3 or S2, for example in Redis). For a request, I open the rider's cell and its neighbours (with squares, nine cells in all), keep the drivers who are free, and ask a routing service how long each of them really needs (the ETA). If there are too few, I search in a wider circle.</p>
<p>Why memory? If five million drivers send their position every 4 seconds, that's 1.25 million writes a second. And a position is worthless a few seconds later. So a crash costs little.</p>
<p>Each entry has an expiry time, so a driver who goes offline disappears. The work is divided by region, because every search stays in one place, and a very busy city gets several servers. The history goes to cheap storage.</p>`,
 f:[["Why not query a SQL table with lat/lng ranges?","Millions of updates per second would overwhelm it and range queries on two columns are inefficient; in-memory geospatial indexes handle both."]]}],
["hld.realtime","hld.sharding"]);

CS("notification",3,"Case study: notification system",
`One central post office that sends millions of emails, texts and app alerts on time, never twice, and never to people who said “no thanks”.`,
`<p>A common question that tests queues, retries, third-party integration and user preferences.</p>`,
[`<p>Send push, SMS and email; scheduled and immediate; templates; user preferences and opt-outs; delivery tracking. Non-functional: no duplicates, near-real-time for critical messages, high throughput (millions/hour).</p>`,
 `<p>10M notifications/day ≈ 120/s average, bursts of millions for campaigns.</p>`,
 `<p><code>POST /v1/notifications {user_ids|segment, template_id, data, channels, priority, send_at}</code>.</p>`,
 `<p>templates, user_preferences(user, channel, opted_in, quiet_hours), device_tokens, notification_log(id, user, channel, status) for idempotency and tracking.</p>`,
 `<p>API → validation, preferences and rate limits → <b>queue per channel and priority</b> → channel workers render templates and call providers (APNs/FCM, Twilio, SES) → log status. Scheduler for delayed sends. Webhooks from providers update delivery status.</p>`,
 `<p><b>Retries</b> with exponential backoff and a DLQ; <b>idempotency</b> by notification id; <b>priority queues</b> so OTPs aren't stuck behind marketing; provider failover; per-user rate limiting and digests.</p>`,
 `<p>Provider rate limits and outages, campaign spikes (throttle), invalid tokens (clean up), compliance (unsubscribe links, regional rules).</p>`],
["Queue per channel and priority.","Idempotency keys prevent duplicate sends.","Retries + backoff + DLQ.","Respect preferences, quiet hours, rate limits."],
[{q:"How do you make sure an OTP SMS is sent quickly even during a big marketing campaign?",a:`<p>Separate high-priority queues and dedicated workers (and provider capacity) for transactional messages, so campaign volume never blocks them. Throttle campaigns, monitor queue age for critical messages, and fail over to a second SMS provider.</p>`,f:[]}],
["lld.notify","hld.queues"]);

CS("crawler",3,"Case study: web crawler",
`A robot that reads a web page, writes down every link it finds, then visits those pages too, politely, without visiting the same page twice.`,
`<p>Tests BFS at internet scale, politeness, deduplication and distributed work queues.</p>`,
[`<p>Crawl billions of pages for a search index; respect robots.txt; refresh pages; avoid duplicates. Non-functional: scalable, polite (don't overload any site), robust to traps and bad HTML.</p>`,
 `<p>1B pages/month ≈ 400 pages/s; 500 KB average (on the safe side: the HTML alone is often nearer 100 KB) → 200 MB/s; ~500 TB/month of raw content.</p>`,
 `<p>Internal only: seed URLs in, page content out to the indexing pipeline.</p>`,
 `<p>URL frontier (queues), seen-URL set (Bloom filter + store), content store (blob), content hashes for dedupe, robots.txt cache.</p>`,
 `<p>Seed URLs → <b>URL frontier</b> (prioritised; per-host queues for politeness) → fetcher workers (DNS cache, robots.txt check) → parse HTML → extract links → normalise → dedupe (seen set) → back into the frontier. Page content → storage → indexer.</p>`,
 `<p><b>Politeness:</b> one queue per host with delays; <b>priority:</b> PageRank/freshness; <b>dedupe:</b> URL Bloom filter, content hashing (SimHash for near-duplicates); <b>traps:</b> max depth, URL length limits; <b>distribution:</b> partition by host hash so one worker owns a host.</p>`,
 `<p>DNS lookup latency, slow servers (async I/O), JavaScript-rendered pages (headless browsers are expensive), recrawl scheduling based on change frequency.</p>`],
["BFS over the web with a prioritised frontier.","Per-host queues for politeness.","Bloom filters for seen URLs.","Partition by host."],
[{q:"How do you avoid crawling the same page twice at billions of URLs?",a:`<p>Normalise URLs, then check a Bloom filter (memory-efficient, no false negatives, small false-positive rate) backed by a persistent store if exact checks are needed. Detect duplicate content under different URLs by hashing (and SimHash for near-duplicates).</p>`,f:[["How do you crawl politely?","Respect robots.txt and crawl-delay, keep one connection and a delay per host, and back off on errors or slow responses."]]}],
["dsa.graph","hld.search"]);

CS("typeahead",3,"Case study: search autocomplete (typeahead)",
`As you type “pyth”, the search box instantly suggests “python tutorial” and “python list”: the most popular searches starting with what you've typed.`,
`<p>Tests tries, precomputation, caching and very low latency.</p>`,
[`<p>Return the top 5–10 suggestions for a prefix, ranked by popularity (and personalisation); update with trends. Non-functional: &lt;100 ms end to end, highly available; suggestions can be slightly stale.</p>`,
 `<p>10B searches/day, each producing several keystroke requests → ~500k QPS at peak. Read-dominated.</p>`,
 `<p><code>GET /v1/suggest?q=pyth&amp;lang=en</code> → list of suggestions.</p>`,
 `<p>A trie where each node stores its top-k completions; built offline from query logs; serialised and sharded by prefix.</p>`,
 `<p>Query logs → aggregation job (hourly/daily counts) → build a trie with top-k cached at each node → deploy to in-memory suggestion servers. Requests → CDN/browser cache → load balancer → suggestion servers (in-memory trie lookup in O(prefix length)).</p>`,
 `<p>Top-k at nodes makes lookups O(L). Shard by prefix ranges (balanced by traffic). Trending: a fast path with a smaller real-time counter (stream processing) merged with the base. Filter offensive suggestions. Debounce on the client and cache per prefix.</p>`,
 `<p>Memory size of the trie, rebuild frequency vs freshness, hot prefixes (single letters → cache everywhere), personalisation (rerank with user history).</p>`],
["Trie with precomputed top-k per node.","Built offline from logs, served from memory.","Client debounce + caching.","Shard by prefix."],
[{q:"Design Google search autocomplete.",a:`<p>Aggregate query logs into frequencies, build a trie offline where each node stores its top-k suggestions, and load shards into memory on suggestion servers. A request walks the prefix in O(L) and returns the cached list. Cache heavily (CDN, browser), debounce client requests, add a real-time trending layer, and filter inappropriate terms.</p>`,f:[]}],
["dsa.trie","hld.caching"]);

CS("dropbox",3,"Case study: file storage and sync (Dropbox / Google Drive)",
`Put a file in a folder on your laptop and it appears on your phone, without re-uploading the whole file every time you change one line.`,
`<p>Tests chunking, deduplication, metadata consistency, sync and conflict handling.</p>`,
[`<p>Upload and download files, sync across devices, share, version history. Non-functional: durability (never lose files), efficient bandwidth, consistency of metadata, offline edits.</p>`,
 `<p>100M users × 10 GB = 1 EB stored. Many small edits → bandwidth savings matter.</p>`,
 `<p><code>POST /files/upload-session</code>, <code>PUT chunk</code> (pre-signed), <code>POST /files/commit {chunk_hashes}</code>, <code>GET /changes?cursor=</code> (long poll for sync).</p>`,
 `<p>Metadata DB (relational): files, versions, chunk lists, permissions. Chunks in object storage keyed by content hash.</p>`,
 `<p>The client splits files into ~4 MB chunks, hashes each, and asks the metadata service which chunks are missing; only those are uploaded to blob storage (<b>dedupe + delta sync</b>). Commit a new version (list of chunk hashes). Other devices are notified (long polling / WebSocket) and download only the changed chunks.</p>`,
 `<p><b>Chunking:</b> content-defined chunking so inserts don't shift every chunk. <b>Conflicts:</b> two offline edits → keep both (“conflicted copy”) or merge. <b>Consistency:</b> metadata in ACID storage; chunks are immutable. <b>Sharing</b> via ACLs.</p>`,
 `<p>Metadata hotspots (huge shared folders), notification fan-out, storage cost (tiering, dedupe), encryption at rest.</p>`],
["Chunk + hash files: upload only changed chunks.","Metadata (ACID) separate from blobs.","Notify devices of changes; pull deltas.","Conflicts → conflicted copies."],
[{q:"How does Dropbox avoid uploading a whole 1 GB file when one byte changes?",a:`<p>Files are split into chunks that are hashed; the client compares hashes with the server's chunk list for the previous version and uploads only chunks whose hashes are new. Content-defined chunking keeps chunk boundaries stable under insertions, so only nearby chunks change.</p>`,f:[["How do you handle two people editing the same file offline?","On sync, detect that the base version differs, keep both versions (one saved as a conflicted copy) and let the user resolve it."]]}],
["hld.blob","sec.hashing"]);

CS("ticketmaster",3,"Case study: ticket booking at scale (Ticketmaster)",
`Millions of fans rush for 50,000 concert seats at the same second. The system must be fair, fast, and never sell the same seat twice.`,
`<p>Tests strong consistency on inventory, extreme spikes, and fairness.</p>`,
[`<p>Browse events, view seat map, hold seats, pay, get tickets. Non-functional: no double-booking (strong consistency), survive 100× spikes, fairness.</p>`,
 `<p>Big on-sale: 10M users arriving at once for 50k seats; ~1M requests/s to the seat map.</p>`,
 `<p><code>GET /events/{id}/seats</code>, <code>POST /holds {event, seats}</code> → hold_id + expiry, <code>POST /bookings {hold_id, payment}</code>.</p>`,
 `<p>seats(event_id, seat_id, status, hold_until, hold_owner, version) in a relational DB; bookings; payments.</p>`,
 `<p>Static event info via CDN. A <b>virtual waiting room</b> admits users at a controlled rate. Seat holds use an atomic conditional update (or a Redis lock with TTL); booking confirms within the hold window after payment.</p>`,
 `<p><b>Contention:</b> partition seats by event/section; conditional updates or Redis SETNX with TTL. <b>Waiting room:</b> a queue with tokens to enter. <b>Seat map freshness:</b> cache with short TTL plus push updates. <b>Payment:</b> idempotency keys; release holds on failure.</p>`,
 `<p>Bots (CAPTCHA, per-account limits), hot events, payment provider latency, fairness vs throughput.</p>`],
["Hold with TTL → pay → confirm.","Atomic conditional updates on seat status.","Virtual waiting room for spikes.","Idempotent payments."],
[{q:"How do you handle 10 million users trying to buy 50,000 tickets at once?",a:`<p>Put a virtual waiting room in front that admits users at a rate the booking system can handle (randomised or FIFO, with tokens). Serve static data from the CDN. Seat holds use atomic conditional updates partitioned by section, with TTL-based expiry. Payment uses idempotency keys. A hold ends when its time runs out or the buyer gives up; after a declined card it can stay until then, so that the buyer can try another card.</p>`,f:[]}],
["lld.movie","lld.concurrency"]);

CS("payment",3,"Case study: payment system",
`A system that moves money correctly every single time: never charging twice, never losing a payment, and able to prove where every cent went.`,
`<p>Correctness over speed: idempotency, ledgers, reconciliation and handling of third-party failures.</p>`,
[`<p>Accept payments via a provider (Stripe/Adyen), refunds, payouts to sellers, a balance ledger. Non-functional: exactly-once effects, auditability, strong consistency, security (PCI).</p>`,
 `<p>1M transactions/day ≈ 12/s: low QPS but extreme correctness requirements.</p>`,
 `<p><code>POST /payments {amount, currency, method, idempotency_key}</code>, <code>POST /refunds</code>, provider webhooks.</p>`,
 `<p>payments(id, status state machine, amount, idempotency_key UNIQUE), a <b>double-entry ledger</b> (every movement = a debit and a credit entry that sum to zero), outbox events.</p>`,
 `<p>Payment service validates and stores the payment as PENDING (unique idempotency key) → calls the payment provider → updates status from the response or webhook → writes ledger entries in the same transaction → emits events (outbox). Wallet/ledger service computes balances from entries.</p>`,
 `<p><b>Idempotency:</b> the client retries with the same key; the server returns the stored result. <b>Unknown outcomes</b> (timeouts): query the provider or wait for the webhook; never blindly retry a charge. <b>Reconciliation:</b> daily comparison of the ledger with provider settlement files. <b>Card data</b> never touches your servers (tokenisation).</p>`,
 `<p>Webhook ordering and duplicates, currency rounding (integers in minor units), distributed transactions (saga + compensations), fraud checks adding latency.</p>`],
["Idempotency keys everywhere.","Double-entry ledger, append-only.","Unknown outcome: ask the provider, or retry with the same key. Never with a new one.","Reconcile daily with the provider."],
[{q:"How do you make sure a customer is never charged twice?",a:`<p>Every payment request carries a client-generated idempotency key stored with a unique constraint; a repeat returns the original result instead of charging again. Pass the same key to the provider (they support it). On timeouts, check the payment status with the provider before any retry. Reconciliation catches anything that slips through.</p>`,
 f:[["And how do you make sure that you never refund more than was paid?","In one transaction: lock the payment, add up its refunds, the pending ones too, and save the new one only if the sum stays within what was paid. The lock matters, because two people in support can press the button at the same moment. And each refund gets an idempotency key of its own, so a repeated click doesn't become a second refund."]]}],
["hld.queues","db.acid","dist.2pc"]);

CS("leaderboard",3,"Case study: real-time leaderboard / top-K",
`A game scoreboard that instantly shows the top 10 players and your own rank, even with millions of players scoring at the same time.`,
`<p>Tests sorted sets, approximate counting and stream aggregation.</p>`,
[`<p>Update scores, show the top N, show a user's rank and neighbours; daily/weekly boards. Also “top K trending items” over a time window.</p>`,
 `<p>10M daily players, 1k score updates/s; rank queries 10k/s.</p>`,
 `<p><code>POST /scores {user, delta}</code>, <code>GET /leaderboard?top=10</code>, <code>GET /leaderboard/rank/{user}</code>.</p>`,
 `<p>Redis sorted set per board (ZADD, ZINCRBY, ZREVRANGE, ZREVRANK: O(log n)); durable score history in a DB.</p>`,
 `<p>Game servers → score service → Redis sorted sets (one per board/period) and an async write to the DB. Reads go straight to Redis. For “top K trending” over huge streams: Kafka → stream processor with windowed counts (exact or Count-Min Sketch + heap) → results store.</p>`,
 `<p>Sharding a giant board: partition by score range or keep the top in one set and approximate ranks below. Approximate heavy hitters with Count-Min Sketch. Time windows with tumbling/sliding aggregation.</p>`,
 `<p>Hot board keys, ties (secondary sort by time), cheating/validation, resetting periodic boards.</p>`],
["Redis sorted sets: O(log n) updates and rank queries.","Top-K over streams: windowed counts + heap.","Count-Min Sketch for approximate frequency."],
[{q:"How would you find the top 10 most-viewed videos in the last hour across billions of views?",a:R`<p>I count in small pieces and add them up. The views go into a log such as Kafka, and many workers read it, divided by video: all views of one video reach the same worker.</p>
<p>Each worker counts per minute. The last hour is the sum of 60 minutes, and with every new one the oldest is dropped. Then each worker finds its own top 10 with a small heap: a video gets in if it beats the smallest there. Merging these short lists is enough, because no video is split between two workers.</p>
<p>If there are too many videos to count each one, every minute gets a Count-Min sketch, a small table of counters. It never counts too little, but sometimes a bit too much, because videos share counters. It knows no names, so the heap stays.</p>
<p>If exact numbers matter, a nightly job counts again from the log.</p>`,f:[]}],
["dsa.heap","data.streaming"]);

CS("ratelimiter",3,"Case study: distributed rate limiter",
`A shared bouncer for a whole fleet of servers: wherever your requests land, the system knows you've already used up your 100 requests this minute.`,
`<p>Rate limiting as a service across many API servers.</p>`,
[`<p>Limit requests per user/API key/IP per time window; multiple rules; low added latency; return 429. Accuracy vs performance trade-off.</p>`,
 `<p>1M requests/s across 100 gateway servers; limiter overhead must be &lt;1–2 ms.</p>`,
 `<p>Internal: <code>allow(key, rule) → bool, remaining, reset</code>; rules in config.</p>`,
 `<p>Counters/token buckets in Redis keyed by (rule, key, window), with TTLs.</p>`,
 `<p>API gateway middleware calls the limiter → Redis (cluster, sharded by key) with an atomic Lua script implementing the token bucket or sliding window counter → allow/deny + headers. Rules from a config service, cached locally.</p>`,
 `<p><b>Atomicity:</b> Lua scripts avoid read-modify-write races. <b>Latency:</b> local in-memory buckets synced periodically (approximate) for very hot paths. <b>Failure:</b> if Redis is down, fail open (availability) or closed (protection), decided per API.</p>`,
 `<p>Hot keys (one huge customer), multi-region limits (per-region budgets), clock differences (use Redis time).</p>`],
["Redis + Lua for atomic counters.","Token bucket or sliding window counter.","Decide fail-open vs fail-closed.","Local caching trades accuracy for speed."],
[{q:"Design a rate limiter for an API used by millions of clients.",a:`<p>Rules per API key and endpoint; enforcement in the API gateway; state in a Redis cluster using an atomic Lua token-bucket script per key; return 429 with headers. Discuss the algorithm choice, sharding by key, latency, failure mode (fail open for most APIs), and multi-region approaches.</p>`,f:[]}],
["hld.ratelimit","lld.ratelimiter"]);

CS("llmapp",3,"Case study: an LLM chat product (ChatGPT-like)",
`A chat service where each answer is generated word by word by a huge AI model running on expensive GPUs, so streaming, queuing and cost control matter as much as correctness.`,
`<p>A new staple question: GPU-bound inference, token streaming, context management, RAG and safety.</p>`,
[`<p>Chat with streaming responses, conversation history, file upload / RAG, tools. Non-functional: time-to-first-token &lt;1 s, high availability, cost per request, safety filters, per-user quotas.</p>`,
 `<p>10M DAU × 20 messages = 200M requests/day ≈ 2.3k/s; ~1,000 output tokens each → GPU capacity planning by tokens per second per GPU.</p>`,
 `<p><code>POST /v1/conversations/{id}/messages</code> → SSE stream of tokens; <code>GET /conversations</code>.</p>`,
 `<p>conversations and messages (document/relational DB), uploaded files in blob storage, embeddings in a vector DB, usage counters.</p>`,
 `<p>Client → API gateway (auth, rate limits, quotas) → chat orchestrator (builds the prompt: system prompt + trimmed history + retrieved documents + tools) → <b>inference gateway</b> routing to GPU model servers (continuous batching, KV cache) → tokens streamed back via <b>SSE</b>. Moderation before and after. Messages persisted asynchronously.</p>`,
 `<p><b>Context:</b> truncate or summarise old turns; prompt caching for shared prefixes. <b>RAG:</b> chunk → embed → vector search → rerank → cite. <b>Serving:</b> continuous batching, quantisation, speculative decoding; route small requests to smaller models. <b>Tools/agents:</b> sandboxed execution. <b>Evals and monitoring</b> of quality.</p>`,
 `<p>GPU scarcity → queueing and graceful degradation; long contexts (memory); prompt injection via retrieved content; cost per user; region failover.</p>`],
["Stream tokens via SSE.","Inference is GPU-bound: batching and KV caches.","RAG: retrieve, rerank, cite.","Quotas, safety filters, evals."],
[{q:"Design a ChatGPT-like system.",a:`<p>Clarify chat with history, streaming, file Q&amp;A and scale. API gateway with auth and quotas → orchestrator assembling context (history trimming, RAG from a vector DB, tools) → inference gateway → GPU servers using continuous batching, streaming tokens back via SSE. Persist conversations; moderate input and output. Deep-dive GPU capacity, latency (time to first token), context management and cost control.</p>`,
 f:[["How would you evaluate quality in production?","Offline eval sets with automated graders, A/B tests, user feedback signals, and monitoring of refusal rates, latency and hallucination checks."]]}],
["llm.rag","llm.inference","hld.realtime"]);

// ---- distributed systems ----
const DS = (id, lv, n, eli5, body, keys, q, c, extra) => CON(Object.assign({id: "dist." + id, d: "dist", lv, pr: 2, n, eli5, body, keys, q, rel: {c: c || []}}, extra || {}));
DS("intro",2,"Distributed systems: what goes wrong",
`A group project where team members live in different time zones, messages sometimes get lost, and anyone might fall asleep mid-task. You still have to hand in one consistent report.`,
`<p>A distributed system is many computers cooperating over a network. The <b>fallacies</b>: the network is reliable, latency is zero, bandwidth is infinite, the network is secure, topology doesn't change, there is one administrator, transport cost is zero, the network is homogeneous. Reality: messages are lost, delayed, duplicated and reordered; nodes crash and come back; clocks disagree; partial failures are the norm.</p>
<p>Core tools: timeouts and retries, idempotency, replication, consensus, partitioning, and patterns like leader election, sagas, CQRS, event sourcing, circuit breakers and sidecars.</p>`,
["Partial failure is normal.","You can't tell slow from dead: use timeouts.","Make operations idempotent so retries are safe.","Avoid depending on synchronised clocks."],
[{q:"Why are distributed systems hard?",a:`<p>Partial failures: some nodes or links fail while others work, and you can't distinguish a slow node from a dead one. Messages can be lost, duplicated or reordered; clocks drift; there's no global view of state. So you design for retries with idempotency, replication with conflict handling, and consensus for agreement.</p>`,
 f:[["What is the two generals problem?","Two parties communicating over an unreliable channel can never be certain they agree, because the last acknowledgment could always be lost. It's why exactly-once delivery is impossible in general."]]}],
["hld.cap","hld.availability"]);

DS("consistency",3,"Consistency models",
`Strong consistency: everyone sees the scoreboard update at the same instant. Eventual consistency: some fans see the new score a few seconds later, but everyone agrees in the end.`,
`<p>From strongest to weakest: <b>linearizability</b> (behaves like one copy; every read sees the latest completed write), <b>sequential</b>, <b>causal</b> (cause-effect order is preserved: replies appear after their posts), <b>read-your-writes</b>, <b>monotonic reads</b>, <b>eventual</b> (replicas converge if writes stop). Stronger models need coordination (latency, reduced availability); weaker ones scale and stay available.</p>`,
["Linearizable = single-copy illusion.","Causal is often what users notice.","Session guarantees (read-your-writes) fix most UX issues.","Choose per data type."],
[{q:"What's the difference between strong and eventual consistency? Give a use case for each.",a:`<p>Strong (linearizable): reads always return the latest write, requiring coordination, e.g. bank balances, inventory reservations, leader election. Eventual: replicas may temporarily differ but converge, e.g. like counts, social feeds, DNS, product reviews.</p>`,f:[["What are CRDTs?","Conflict-free replicated data types (counters, sets, text) designed so concurrent updates merge deterministically without coordination: used in collaborative editors and multi-region systems."]]}],
["hld.cap","dist.quorum"]);

DS("quorum",3,"Quorums",
`To be sure the group remembers a decision, tell at least a majority. To be sure you hear the latest decision, ask at least a majority. Two majorities always share at least one person.`,
`<p>With N replicas, a write waits for W acks and a read queries R replicas. If <b>R + W > N</b>, every read set overlaps every write set, so a read sees the latest write (with versioning to pick it). Typical: N = 3, W = 2, R = 2. Tune for performance: W = 1 for fast writes, R = 1 for fast reads, at the cost of staleness. Sloppy quorums and hinted handoff improve availability during failures.</p>`,
["R + W > N → overlapping reads and writes.","Majority quorums tolerate ⌊(N−1)/2⌋ failures.","Versions/timestamps pick the newest value."],
[{q:"With 5 replicas, what W and R give you strongly consistent reads while tolerating 2 failures?",a:`<p>W = 3 and R = 3: R + W = 6 > 5 so reads overlap writes, and both still work with 2 nodes down.</p>`,f:[]}],
["hld.kvstore","hld.replication"]);

DS("consensus",4,"Consensus: Raft and Paxos",
`A group must agree on one decision even if some members are unreachable. They elect a leader; the leader proposes, and once a majority confirms, the decision is final.`,
`<p>Consensus lets a cluster agree on a sequence of values (a replicated log) despite failures, as long as a majority is alive. <b>Raft:</b> leader election with terms and randomised timeouts; the leader appends entries and replicates them; an entry is committed once a majority stores it; followers apply committed entries in order. <b>Paxos</b> is the older, harder-to-understand equivalent. Used in etcd, ZooKeeper, Consul, Spanner and CockroachDB for configuration, locks, leader election and metadata.</p>`,
["Needs a majority: 3 nodes tolerate 1 failure, 5 tolerate 2.","Raft: leader election + log replication.","Used for metadata and coordination, not bulk data.","Split brain prevented by majority and terms."],
[{q:"Explain how Raft elects a leader.",a:`<p>Nodes start as followers. If a follower hears no heartbeat within a randomised election timeout, it becomes a candidate, increments the term and requests votes. Each node votes once per term, for candidates whose log is at least as up to date. A candidate with a majority becomes leader and sends heartbeats. Randomised timeouts make split votes rare.</p>`,
 f:[["The old leader wasn't dead, only cut off. What happens when it comes back?","It sees that the others are in a higher term, and becomes a follower. While it was cut off, it may have accepted commands, but it couldn't reach a majority, so it confirmed none of them. These entries are replaced by the log of the new leader."]]}],
["dist.intro","dist.clocks"]);

DS("clocks",4,"Time and clocks",
`Everyone's watch is a little off. To know what happened first, it's safer to number events (“this came after message #41”) than to trust the watches.`,
`<p>Physical clocks drift and NTP corrections can jump backwards, so wall-clock timestamps can't reliably order events across machines. <b>Lamport clocks:</b> counters that increase on each event and take max(local, received) + 1, which gives an order consistent with causality. <b>Vector clocks:</b> one counter per node, which detects concurrent (conflicting) updates. <b>Hybrid logical clocks</b> combine both; Google Spanner uses <b>TrueTime</b> with bounded uncertainty and waits it out.</p>`,
["Don't order distributed events by wall-clock time.","Lamport: causal order (not concurrency detection).","Vector clocks detect concurrent writes.","Last-write-wins silently drops data."],
[{q:"Why is last-write-wins with timestamps dangerous?",a:R`<p>Because it throws changes away, and nobody gets an error.</p>
<p>First, clocks disagree. If the server in Dublin is 9 seconds slow, a correction that reaches it 5 seconds after the mistake carries an earlier time. So the mistake wins. Phones are worse: people can set their clock themselves.</p>
<p>Second, it loses data even with perfect clocks. If two people change the same cart and neither knows of the other, one of the changes is gone.</p>
<p>So I use it only where that does no harm, such as settings that one person changes on one device at a time. Otherwise each record gets a version from the server, and a write says which version it has seen. Where several servers take writes, vector clocks do that job. If two changes clash, a rule that fits the data decides: join the two carts, or add up the changes of a quantity.</p>`,f:[]}],
["dist.consensus","hld.idgen"]);

DS("2pc",4,"Distributed transactions: 2PC and sagas",
`Two-phase commit is a wedding: the officiant asks everyone “do you?”, and only if all say yes is the marriage declared. A saga is booking a trip step by step, cancelling the hotel if the flight fails.`,
`<p><b>Two-phase commit:</b> a coordinator asks all participants to prepare (lock and promise), then tells all to commit (or abort). It's atomic, but blocking: if the coordinator dies after prepare, participants wait holding locks. <b>Sagas:</b> a sequence of local transactions, each with a compensating action (refund, cancel) run on failure. They're available and scalable but only eventually consistent, and intermediate states are visible. Orchestrated (a central coordinator) or choreographed (via events).</p>`,
["2PC = atomic but blocking; avoid across services.","Sagas = local transactions + compensations.","Make every step idempotent.","Outbox pattern to publish events reliably."],
[{q:"An order needs payment, inventory and shipping across three services. How do you keep it consistent?",a:`<p>A saga: create the order (PENDING) → reserve inventory → charge payment → schedule shipping → mark CONFIRMED. If a step fails, run compensations in reverse (refund, release inventory, cancel the order). Each step is idempotent and publishes events via an outbox; an orchestrator tracks state and retries.</p>`,
 f:[["Why not just use two-phase commit?","It holds locks across services, blocks on coordinator failure, couples availability (any participant down blocks everything) and many systems (queues, third-party APIs) don't support it."]]}],
["hld.payment","hld.microservices"]);

DS("mapreduce",3,"MapReduce and batch processing",
`To count every word in a library, give each helper a shelf to count (map), then have helpers combine the counts for each word (reduce).`,
`<p><b>Map</b> processes input splits in parallel and emits key-value pairs; the framework <b>shuffles</b> them so all values for a key reach the same <b>reducer</b>, which aggregates. Computation moves to the data; failures are handled by re-running tasks. Hadoop popularised it; <b>Spark</b> generalised it with in-memory DAGs (much faster). The ideas underpin modern data warehouses and ETL.</p>`,
["Map → shuffle → reduce.","Move computation to the data.","Deterministic tasks can be retried safely.","Spark replaced most raw MapReduce."],
[{q:"How would you count word frequencies across 10 TB of text?",a:`<p>Map: each worker reads a chunk and emits (word, 1), with a combiner pre-summing locally. Shuffle partitions by word hash. Reduce: sum the counts per word. In Spark: <code>text.flatMap(split).map(w → (w, 1)).reduceByKey(+)</code>.</p>`,f:[["What causes stragglers and data skew?","A few keys with huge counts overload single reducers; mitigate with combiners, salting hot keys, and speculative execution."]]}],
["data.spark","hld.leaderboard"]);

DS("blockchain",3,"Blockchains (as a distributed system)",
`A shared notebook copied by thousands of strangers. Each new page costs its writer real work or a deposit, and everybody carries on from the same notebook. Each page includes a fingerprint of the previous one, so nobody can secretly rewrite history.`,
`<p>A blockchain is an append-only log replicated across untrusted nodes. Blocks link via hashes (tampering breaks the chain). Agreement without a trusted leader uses <b>proof of work</b> (expensive puzzles) or <b>proof of stake</b> (validators risk deposits): Byzantine fault-tolerant consensus. Smart contracts are programs run by every node. Trade-offs: low throughput and high latency compared with centralised databases; useful when parties don't trust a single operator.</p>`,
["Hash-linked blocks = tamper evidence.","Byzantine consensus among untrusted nodes.","Much slower than a database: use only when trust is the problem."],
[{q:"When is a blockchain a bad choice compared with a normal database?",a:`<p>Whenever there's a trusted operator or a small set of known parties: a database is far faster, cheaper, private, and easy to correct. Blockchains make sense when mutually distrusting parties need a shared, tamper-evident record without a central authority.</p>`,f:[]}],
["sec.hashing","dist.consensus"]);
}
