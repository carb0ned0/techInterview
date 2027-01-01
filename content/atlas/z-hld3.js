// High-level system design, part 3 (distributed rate limiter, LLM apps, geo indexes, CQRS, monitoring, probabilistic
// structures, job scheduling and collaborative editing), in the lesson layout: hook, level names, Test yourself,
// the Learn exercise, summary and glossary, and the best video found for each lesson with more from the same teacher.
var TEACH = Object.assign(typeof TEACH !== "undefined" ? TEACH : {}, {
  "Aced (formerly Exponent)": { w: "an interview preparation company whose channel publishes full mock interviews with engineers and managers from large tech companies, including system design rounds.",
    l: [["Aced (Exponent) channel", "https://www.youtube.com/@tryexponent", "hundreds of mock system design, coding and product interviews"]] },
  "Gaurav Sen": { w: "a software engineer whose system design videos (consistent hashing, location databases, chat and video platforms) were among the first popular explanations of the subject on YouTube.",
    l: [["Gaurav Sen's channel", "https://www.youtube.com/@gkcs", "the full system design playlist, from load balancing to case studies"]] },
  "ArjanCodes": { w: "a software developer and teacher whose channel covers Python design and architecture: design patterns, clean code and how to structure real applications.",
    l: [["ArjanCodes channel", "https://www.youtube.com/@ArjanCodes", "Python software design and architecture, with code you can follow"]] },
  "Jordan has no life": { w: "a former Google engineer whose Systems Design Interview Questions series works through classic problems quickly and in depth, with attention to the data structures underneath.",
    l: [["Jordan has no life channel", "https://www.youtube.com/@jordanhasnolife5163", "the numbered Systems Design Interview Questions series and a systems design concepts playlist"]] }
});
{
MORE({id:"hld.ratelimiter",
hook:{s:`<p>Your API runs on 40 gateway servers behind a load balancer, and each customer may make 100 requests a minute. If every server counts on its own, a client whose requests are spread evenly gets 40 × 100 = 4,000 a minute. The counters have to be shared, updated by thousands of requests a second, and the limiter itself must never be the reason the API goes down.</p>`,
 q:`How do many servers enforce one limit together, quickly and safely?`,
 a:`counters in a shared store such as Redis, updated atomically (INCR with an expiry, or a Lua script for token buckets and sliding windows), rules cached on the gateways, rate-limit headers, a deliberate fail-open or fail-closed choice, and local or regional counting where a little overshoot is acceptable.`},
mcq:[["Why can't each gateway simply keep its own counters?",["Each request is counted by all gateways, so the limit comes too early","Each gateway sees only part of a client's requests, so too many pass","A gateway has too little memory to keep a counter for each client","A gateway can't count requests that arrive at the same moment"],1,"Behind a load balancer, each of N gateways sees about 1/N of a client's traffic, so the client can get up to N times the limit. Sticky routing helps only until a gateway restarts or the pool changes size."],
 ["Why must check-and-increment be one atomic step?",["Otherwise a crash between the two steps wipes out the counter","Otherwise two gateways can both read 99 and both allow a request","Otherwise each gateway waits until the other one has finished","Otherwise a request may be counted twice and use up the limit too soon"],1,"Read-then-write from two places is a race: with a limit of 100, both see room for one more. Redis INCR adds one and returns the new value in one step, and a Lua script runs a whole token-bucket update as one."],
 ["The limiter's Redis is unreachable. What does a public read API usually do?",["It fails closed: it rejects all requests until Redis is back","It fails open: it lets requests through and raises an alert","It queues the requests and answers them when Redis is back","It counts in the main database until Redis is back"],1,"The limiter protects the service; it shouldn't take it down. Which side to fail on is decided per endpoint: login or payments may fail closed, because abuse there is costly, while cheap reads fail open. Counting in the main database would add a write to every request."],
 ["How do you stop the shared counter store from becoming the bottleneck?",["Keep the counters on one node, and add replicas for reading","Shard the counters by client, and let the gateways sync in batches","Shard the counters by time, so that each minute has its own node","Keep the counters on disk, so that the store needs less memory"],1,"Each client's key lives on one node, so the load spreads over all of them. Counting locally and syncing in batches saves round trips; a limit of 100 may then let 103 through, which is fine. Replicas don't help, because every request is a write, and with shards by minute all the current traffic hits one node."],
 {k:"out",code:R`LIMIT, servers = 5, 4
counts = [0] * servers
allowed = 0
for i in range(20):                  # 20 requests from one client
    s = i % servers                  # round-robin load balancer
    if counts[s] < LIMIT:
        counts[s] += 1
        allowed += 1
print(allowed)`,a:"20",why:"The limit is 5, but each of the 4 servers sees only 5 of the 20 requests and allows them all: four times the limit. Counters must be shared."},
 {k:"out",code:R`store, LIMIT = {"user:7": 99}, 100
seen = {}
for gw in ["A", "B"]:                # both gateways read first...
    seen[gw] = store["user:7"]
ok = []
for gw in ["A", "B"]:                # ...then both write
    if seen[gw] < LIMIT:
        store["user:7"] = seen[gw] + 1
        ok.append(gw)
print(ok, store["user:7"])`,a:"['A', 'B'] 100",why:"Both gateways saw 99, so both allowed a request and both wrote 100: one request too many, and the counter doesn't even show it. An atomic INCR would have returned 100 to one gateway and 101 to the other."},
 {k:"val",q:"What is <code>r</code>?",code:R`store = {}
def allow(user, now, limit=3, window=60):
    key = "%s:%d" % (user, now // window)
    store[key] = store.get(key, 0) + 1
    return store[key] <= limit

r = [allow("ann", t) for t in [0, 10, 20, 30, 59, 60, 61]]`,a:"[True, True, True, False, False, True, True]",ev:"r",why:"The key names the window, so at second 60 a fresh counter starts. In Redis this is INCR plus EXPIRE on the first increment. Note the weakness: up to 6 requests can pass within 2 seconds around the boundary, which sliding windows fix."},
 {k:"pick",q:"After a client is idle for a day, it can fire thousands of requests at once. Which line is missing a cap?",code:R`def take(bucket, now, rate=1.0, cap=10):
    tokens, last = bucket
    tokens = tokens + (now - last) * rate
    if tokens < 1:
        return (tokens, now), False
    return (tokens - 1, now), True`,o:["line 2","line 3","line 5","line 6"],a:1,why:"A token bucket's refill must stop at its capacity: <code>tokens = min(cap, tokens + (now - last) * rate)</code>. Without it, idle time accumulates into an unlimited burst."}],
sum:`<p>A distributed rate limiter keeps its <b>counters in a shared store</b> (usually Redis) so every gateway sees the same numbers. The update must be <b>atomic</b>: a fixed window is <code>INCR</code> on a key like <code>user:window</code> plus <code>EXPIRE</code> on the first hit, while a token bucket or sliding-window counter runs as a <b>Lua script</b> so read, refill, decide and write happen as one step. Rules (per API key, IP, endpoint and plan) live in a config service and are cached on the gateways, and responses carry rate-limit headers and 429 with Retry-After.</p><p>Plan for the limiter failing: <b>fail open</b> for most traffic and <b>fail closed</b> for abuse-prone endpoints. To scale, <b>shard</b> counters by client key and let gateways pre-aggregate locally, accepting slight overshoot; across regions, use per-region limits or asynchronous sync. A limit of 100 that sometimes allows 103 is fine; a limiter that takes the API down is not.</p>`,
gl:[["shared counter","A count kept in a central store so every server sees the same value."],["atomic increment","An update that reads and writes in one indivisible step, such as Redis INCR."],["Lua script","Code Redis runs as one atomic operation, used for token buckets and sliding windows."],["fail open","Allowing requests when the limiter itself is unavailable."],["fail closed","Rejecting requests when the limiter is unavailable, safer for abuse-prone endpoints."],["overshoot","Allowing slightly more than the limit in exchange for speed or availability."]],
exr:"xd36",
vbest:{y:"MIJFyUPG4Z4",t:"Design a Distributed Rate Limiter w/ a Ex-Meta Staff Engineer: System Design Breakdown",c:"Hello Interview",m:"55:58"},
vmore:[["Breakdown: design a distributed rate limiter (article)","https://www.hellointerview.com/learn/system-design/problem-breakdowns/distributed-rate-limiter","the written walkthrough: algorithms, Redis, failure modes and scaling"]]});

MORE({id:"hld.llmapp",
hook:{s:`<p>A chat assistant has 10 million daily users. Every answer is generated one token at a time on GPUs that cost dollars an hour, a long reply takes 20 seconds to finish, and each conversation keeps growing until it no longer fits the model's context window. If the page waits for the whole answer, users think it's broken; if every request goes to the largest model, the bill is enormous.</p>`,
 q:`How do you serve an LLM chat product that feels fast, fits its context window and keeps costs under control?`,
 a:`streaming tokens over server-sent events, a context builder that fits the system prompt, retrieved documents and recent turns into a token budget, a model gateway that batches, caches and routes easy requests to cheaper models, token-based quotas, safety filters, failover between providers, and measuring time to first token and cost per request.`},
mcq:[["Why stream tokens to the client instead of returning the whole reply?",["The whole answer is finished sooner than without streaming","The first words appear long before the answer is finished","The model needs less GPU time, as it sends smaller pieces","The model can still change earlier words while it's writing"],1,"Generation takes as long either way, but perceived latency is time to first token. Server-sent events over one HTTP response are the usual transport."],
 ["Why rate-limit and bill by tokens rather than by requests?",["The number of tokens is known before the model starts to answer","The GPU time that a request needs grows with its tokens","Requests can't be counted while the answers are being streamed","A token is the same in every model, so prices are easy to compare"],1,"One request with a huge prompt can cost as much as hundreds of small ones, so a quota of tokens per minute matches the real resource. A limit on requests is still useful against floods of tiny calls. How long an answer gets is only known at the end, and different models can split the same text into different tokens."],
 ["What is retrieval-augmented generation (RAG)?",["Training the model again on your documents, so that it knows their content","Finding passages that fit the question and adding them to the prompt","Putting all of your documents into the prompt with each question","Storing earlier answers and returning them for similar questions"],1,"Your documents are cut into chunks and indexed. For each question the best chunks are retrieved, often reranked, and fitted into the context budget, so the model can answer from them and cite them. The model itself isn't trained again, and sending all the documents with each question would be slow and expensive, if they fit at all."],
 ["Your main model provider has an outage. What should the model gateway do?",["Return an error at once, so that users can try again later","Switch to another provider's model, even if its answers differ","Repeat each request at the same provider until it succeeds","Hold the requests in a queue and send them when the outage is over"],1,"A somewhat different answer is better than none. Timeouts and a circuit breaker notice the outage quickly. All model calls go through the gateway, so routing, fallbacks, caching and quotas live there, and the product code doesn't have to know which model answered."],
 {k:"out",code:R`import json
stream = 'data: {"delta": "Hel"}\n\n: keep-alive\n\ndata: {"delta": "lo!"}\n\ndata: [DONE]\n\n'
out = []
for line in stream.split("\n"):
    if line.startswith("data: ") and line != "data: [DONE]":
        out.append(json.loads(line[6:])["delta"])
print("".join(out), len(out))`,a:"Hello! 2",why:"Server-sent events are plain text: <code>data:</code> lines carry the payload, lines starting with a colon are comments (keep-alives), blank lines separate events, and <code>[DONE]</code> ends the stream. The client appends each delta as it arrives."},
 {k:"out",code:R`def fit(turns, budget):
    kept, used = [], 0
    for t in reversed(turns):
        cost = len(t.split())
        if used + cost > budget:
            break
        kept.insert(0, t)
        used += cost
    return kept

turns = ["hi there", "tell me about rate limits", "what about token buckets", "and Redis?"]
print(fit(turns, 9))`,a:"['what about token buckets', 'and Redis?']",why:"The newest turns matter most, so the context builder walks backwards and stops when the budget is full (here words stand in for tokens). Older turns are dropped or replaced by a short summary."},
 {k:"val",q:"What does this batch cost, in cents?",code:R`PRICE = {"small": 20, "large": 300}        # cents per million tokens
def route(tokens, hard):
    return "large" if hard or tokens > 8000 else "small"

reqs = [(500, False), (12000, False), (900, True), (300, False)]
cost = sum(t * PRICE[route(t, h)] for t, h in reqs) / 1_000_000`,a:"3.886",ev:"cost",why:"The two easy, short requests go to the cheap model (800 tokens × 20); the long one and the hard one go to the large model (12,900 tokens × 300). Routing easy traffic to small models is one of the biggest cost levers."},
 {k:"pick",q:"Users stare at a blank screen for 20 seconds before the reply appears. Which line should also send each token as it arrives?",code:R`def handle(request, model, send):
    reply = []
    for token in model.generate(request):
        reply.append(token)
    send("".join(reply))
    save_message(request, "".join(reply))`,o:["line 2","line 4","line 5","line 6"],a:1,why:"Send inside the loop (<code>send(token)</code>) so the client renders text as it is generated, and keep collecting the tokens to save the full message when the stream ends."}],
sum:`<p>An LLM chat product is a normal web service wrapped around an expensive, slow, GPU-bound dependency. Clients get replies <b>streamed</b> over server-sent events, so <b>time to first token</b> is what users feel. A conversation service stores messages; a <b>context builder</b> fits the system prompt, retrieved documents (<b>RAG</b>), tool results and the newest turns into the model's <b>context window</b>, summarising or dropping older turns.</p><p>A <b>model gateway</b> sits in front of every model call: it routes easy requests to smaller models, uses prompt caching for long shared prefixes, batches on self-hosted GPUs, enforces <b>token-based quotas</b> per user and tenant, and fails over between providers. Safety filters check inputs and outputs, and observability tracks latency, tokens per second, cost per request and quality evaluations.</p>`,
gl:[["token","The unit a model reads and writes, roughly 4 characters of English text."],["context window","The maximum number of tokens a model can take in one request, prompt and history included."],["time to first token","How long until the first piece of the reply reaches the user."],["server-sent events","A one-way stream of text events from server to client over one HTTP response."],["RAG","Retrieval-augmented generation: retrieving relevant passages and adding them to the prompt."],["model gateway","The service that routes, caches, rate-limits and fails over model calls."],["prompt caching","Reusing the model's work for a repeated prompt prefix to cut cost and latency."]],
exr:"xd37",
vbest:{y:"I9-PUPYZyiw",t:"Design ChatGPT - System Design Mock Interview (with eBay EM)",c:"Aced (formerly Exponent)",m:"35:14"},
vmore:[["Aced (Exponent) channel","https://www.youtube.com/@tryexponent","more full mock system design interviews, from URL shorteners to AI products"]]});

MORE({id:"hld.geo",
hook:{s:`<p>A food app has 2 million restaurants and must show the 10 nearest to a user in milliseconds. Measuring the distance to every restaurant is 2 million calculations per query, and an index on latitude alone still returns a strip of the planet thousands of kilometres long. Meanwhile a ride app must track a million drivers whose positions change every four seconds.</p>`,
 q:`How do you index locations so that "what is near me?" only touches a tiny neighbourhood?`,
 a:`grouping points into cells (geohash strings, quadtrees, H3 hexagons or S2 cells), searching the query's cell plus its neighbours, computing exact distances only for those candidates, adapting cell size to density, and keeping fast-moving objects in memory.`},
mcq:[["Why doesn't an ordinary index on latitude solve \"find nearby\"?",["An index can only find exact values, and latitudes have decimals","A latitude range still matches a band around the whole planet","Latitudes south of the equator are negative, so ranges break","An index on latitude has to be rebuilt after each new place"],1,"An index is good at ranges, negative numbers included, but filtering on one coordinate leaves a huge strip to scan. Geohashes, quadtrees and S2 or H3 cells turn two dimensions into cells that a normal index or a hash map can look up."],
 ["Two geohashes share a long prefix. What does that tell you?",["They have the same latitude, but a different longitude","They lie in the same small cell, so they're close","They are in the same country, but may be far apart","They are closer to each other than to any other place"],1,"Each extra character narrows the cell (precision 6 is about 1.2 km × 0.6 km). The reverse doesn't hold: close points on two sides of a cell edge can have different prefixes. So another place can be even closer, and that's why the neighbours are searched too."],
 ["Why search the 8 neighbouring cells as well as the query's own cell?",["The earth is round, so a point can end up one cell too far","The nearest point may be just across the edge of the cell","A geohash only says in which group of nine cells a point lies","The cells overlap, so a point can be in several of them"],1,"Cell boundaries are arbitrary lines, and each point belongs to exactly one cell. Searching the 3 × 3 block guarantees that every point closer than the shorter side of a cell is a candidate."],
 ["Why does a quadtree suit data whose density varies, such as cities and deserts?",["It keeps all cells the same size, so searches cost the same","It splits only crowded cells, so that dense areas get small ones","It moves points from crowded cells into the empty cells nearby","It draws the cell edges so that every cell holds equally many points"],1,"A cell splits into four equal quarters when it holds more than a set number of points, so empty areas stay in a few large cells. Queries in Manhattan and in the Sahara both touch a handful of points."],
 ["A million drivers send their positions every 4 seconds. Where should positions live?",["In the main SQL database, with an index on the position","In an in-memory geo index that keeps the latest positions","In object storage, as one small file per driver","In a CDN, so that riders get them from a server nearby"],1,"That's 250,000 writes a second of data that's stale within seconds. Memory handles the rate, and losing a few pings after a crash costs nothing because new ones arrive. The database stores the trips, not every ping."],
 {k:"out",code:R`import math
def cell(x, y, size=10):
    return (math.floor(x / size), math.floor(y / size))

places = {"cafe": (12, 3), "deli": (19, 9), "pizza": (21, 4), "taco": (-1, 5)}
grid = {}
for name, (x, y) in places.items():
    grid.setdefault(cell(x, y), []).append(name)
print(grid[cell(15, 5)], cell(-1, 5))`,a:"['cafe', 'deli'] (-1, 0)",why:"Only the query's own cell is read here, so pizza, just 6 units away in the next cell, is missed: hence the neighbour search. <code>floor</code> (not <code>int</code>) keeps negative coordinates in the right cell."},
 {k:"out",code:R`import os
hashes = {"office": "u4pruyd", "cafe": "u4pruyf", "park": "u4prv01", "airport": "u4ps2z0"}
me = "u4pruyq"
print([len(os.path.commonprefix([me, h])) for h in hashes.values()])`,a:"[6, 6, 4, 3]",why:"A longer shared prefix means a smaller shared cell, so the office and cafe are in the user's 6-character cell (about a kilometre across), while the airport only shares a 3-character cell over a hundred kilometres wide."},
 {k:"val",q:"What does <code>near(8, 8)</code> return?",code:R`import math
drivers = {"d1": (1, 1), "d2": (9, 9), "d3": (11, 2), "d4": (30, 30)}

def near(x, y, size=10):
    cx, cy = x // size, y // size
    cand = [d for d, (dx, dy) in drivers.items()
            if abs(dx // size - cx) <= 1 and abs(dy // size - cy) <= 1]
    return sorted(cand, key=lambda d: math.dist((x, y), drivers[d]))`,a:"['d2', 'd3', 'd1']",ev:"near(8, 8)",why:"The 3 × 3 block of cells around (8, 8) holds d1, d2 and d3; d4 is never measured. d3 sits in the neighbouring cell yet is closer than d1 in the user's own cell. Cells filter, exact distance ranks."},
 {k:"pick",q:"Hundreds of check-ins at exactly the same spot make this quadtree split forever. Which line needs a depth limit?",code:R`def insert(node, p, cap=4):
    if node["kids"]:
        return insert(child_for(node, p), p, cap)
    node["pts"].append(p)
    if len(node["pts"]) > cap:
        split(node)`,o:["line 2","line 3","line 4","line 5"],a:3,why:"Identical points always land in the same child, so splitting never separates them. Split only while <code>node[\"depth\"] &lt; MAX_DEPTH</code> and let the deepest leaves exceed the capacity."}],
sum:`<p>Proximity search needs an index that groups nearby points. A <b>geohash</b> interleaves the bits of longitude and latitude into a base-32 string; points in the same cell share a prefix, so a string index finds a cell. A <b>quadtree</b> splits a region into four whenever a cell holds too many points, adapting to density. <b>H3</b> uses hexagons (equal-distance neighbours, handy for aggregation like surge pricing) and <b>S2</b> orders cube-projected cells along a Hilbert curve.</p><p>Every scheme works the same way at query time: find the user's cell, add the <b>neighbouring cells</b> because the nearest point may be across a boundary, then compute exact distances only for those candidates. Databases offer this built in (PostGIS, Redis GEO, Elasticsearch, MongoDB 2dsphere). Fast-moving objects such as drivers belong in an <b>in-memory</b> index, sharded by region, not in the main database.</p>`,
gl:[["geohash","A string encoding of a location in which a shared prefix means a shared cell."],["quadtree","A tree that splits a square region into four children when it holds too many points."],["H3","Uber's hierarchical grid of hexagonal cells."],["S2","Google's library of sphere cells ordered along a Hilbert curve."],["neighbour cells","The cells around the query's cell, searched because nearby points may lie across an edge."],["haversine","The formula for the great-circle distance between two latitude and longitude points."]],
exr:"xd38",
vbest:{y:"OcUKFIjhKu0",t:"Designing a location database: QuadTrees and Hilbert Curves",c:"Gaurav Sen",m:"22:22"},
vmore:[["Gaurav Sen's channel","https://www.youtube.com/@gkcs","the full system design playlist, including ride-hailing and other location-based designs"]]});

MORE({id:"hld.cqrs",
hook:{s:`<p>A bank stores one row per account with the current balance. A customer disputes a charge from March: what was the balance then, and which transfers produced it? The row can't say, because every update overwrote it. Meanwhile the mobile app wants a differently shaped view on every screen, and the transactional database is straining under queries it was never designed for.</p>`,
 q:`When should you store what happened rather than just the current state, and read from different models than you write to?`,
 a:`event sourcing (an append-only log of domain events replayed into state, with snapshots), CQRS (a write model that enforces the rules and read models shaped for each query, built from the events), idempotent and eventually consistent projections, and knowing when the extra complexity isn't worth it.`},
mcq:[["In event sourcing, what is the source of truth?",["The table with the current state","The append-only log of events","The latest snapshot of the state","The read model that the users see"],1,"Current state is derived by replaying events (deposited, withdrew, closed). Anything else, including snapshots and every read model, can be rebuilt from the log."],
 ["Read models in CQRS are usually…",["Updated in the same transaction as the write model","Updated a bit later from the write side's events","Exact copies of the write model on another server","Changed directly by the commands of the users"],1,"They are eventually consistent: a projection usually lags by milliseconds to seconds. That's the price of letting each read model be shaped and scaled for its queries (search index, cache, reporting tables)."],
 ["A user saves their profile, reloads, and sees the old data because the projection hasn't caught up. What helps?",["Put a cache in front of the read model, so that it answers faster","Serve this user's next read from the write model","Take a new snapshot of the events after every change","Let the browser write to the read model by itself"],1,"This is read-your-writes. Two other ways: return the new state in the command's response, or wait until the projection has reached the command's version. Most screens tolerate lag; the user's own change is the exception. A cache would only keep the old data alive for longer."],
 ["When is CQRS with event sourcing overkill?",["For a bank that has to explain every old balance","For simple CRUD screens where nobody needs the history","For a shop with many views of the same order history","For an app that will need new views of old data later"],1,"It adds event versioning, projections, eventual consistency and harder ad-hoc queries. Use it where audit history, time travel or very different read and write shapes pay for that."],
 {k:"out",code:R`events = [("opened", 100), ("deposited", 50), ("withdrew", 30), ("deposited", 5)]
def balance(events):
    b = 0
    for kind, amount in events:
        if kind == "opened":
            b = amount
        elif kind == "deposited":
            b += amount
        else:
            b -= amount
    return b
print(balance(events), balance(events[:2]))`,a:"125 150",why:"State is a fold over events. Replaying only a prefix of the log answers \"what was the balance back then?\", which a row with only the current value can never do."},
 {k:"out",code:R`events = [5, -2, 7, 1, -3, 4, 2]        # deposits and withdrawals
snapshots = {0: 0, 3: 10, 6: 12}        # balance after that many events

def balance_at(n):
    base = max(i for i in snapshots if i <= n)
    return snapshots[base] + sum(events[base:n]), n - base
print(balance_at(7), balance_at(5))`,a:"(14, 1) (8, 2)",why:"Start from the latest snapshot at or before n and replay only the events after it (the second number). Snapshots bound replay time no matter how long the log grows."},
 {k:"val",q:"What are <code>(view, position)</code> after these deliveries?",code:R`view, position = {}, 0
def handle(seq, user, delta):
    global position
    if seq <= position:
        return
    view[user] = view.get(user, 0) + delta
    position = seq

for e in [(1, "ana", 3), (2, "ben", 1), (2, "ben", 1), (3, "ana", -1), (1, "ana", 3)]:
    handle(*e)`,a:"({'ana': 2, 'ben': 1}, 3)",ev:"(view, position)",why:"Event delivery is at-least-once, so projectors remember the last sequence number they applied and ignore anything at or below it. The two redelivered events change nothing."},
 {k:"pick",q:"Replaying the log gives a different balance from the one customers saw, because a business rule runs during replay. Which line doesn't belong in an event handler?",code:R`def apply(state, event):
    kind, amount = event
    if kind == "deposited":
        state["balance"] += amount
    elif kind == "withdrew":
        if state["balance"] < amount:
            return state
        state["balance"] -= amount
    return state`,o:["line 3","line 6","line 8","line 9"],a:1,why:"Events are facts that were already accepted. Rules such as \"no overdraft\" belong in the command handler that decides whether to emit the event; applying an event must never second-guess it, or replays change history (for example after the rule changes)."}],
sum:`<p><b>CQRS</b> separates the <b>write model</b>, which handles commands and enforces business rules, from one or more <b>read models</b> (projections) shaped for particular queries, such as a search index, a cache or reporting tables. Read models are updated from the write side's events or change data capture, so they are <b>eventually consistent</b>; read-your-writes covers the user's own changes.</p><p><b>Event sourcing</b> stores state as an append-only log of domain events and rebuilds it by replay, giving a full audit trail, time travel and the ability to build new read models from history. <b>Snapshots</b> bound replay time, <b>upcasting</b> handles old event versions (never change past events), and projectors must be <b>idempotent</b> because events can be redelivered. The two patterns are independent; use them only where history or very different read and write shapes justify the complexity.</p>`,
gl:[["CQRS","Command Query Responsibility Segregation: separate models for writing and for reading."],["event sourcing","Storing state as an append-only sequence of events and rebuilding it by replay."],["projection","A read model built by processing events, shaped for one kind of query."],["snapshot","Saved state at some point in the log, so replay can start there."],["upcasting","Converting an old event version into the current shape when it is read."],["read-your-writes","A guarantee that a user sees their own changes immediately."],["idempotent projector","A projector that ignores events it has already applied."]],
exr:"xd39",
vbest:{y:"Spp-uzXzzdE",t:"CQRS in Python: Clean Reads, Clean Writes",c:"ArjanCodes",m:"22:25"},
vmore:[["ArjanCodes channel","https://www.youtube.com/@ArjanCodes","more Python architecture: design patterns, clean code and structuring real applications"]]});

MORE({id:"hld.metrics",
hook:{s:`<p>Your API's dashboard shows an average latency of 120 ms and everything is green, yet support is flooded with complaints that checkout times out. One request in fifty takes 4 seconds, and the average hides it. When you finally catch a slow request you can't tell which of the nine services it passed through was slow, and the metrics database has just run out of disk because someone added user_id as a label.</p>`,
 q:`What do you measure, how do you store it for 10,000 servers, and when should a human be woken up?`,
 a:`metrics for trends and alerts, structured logs for detail and traces for following one request, latency kept as histograms so percentiles can be merged across servers, SLIs and SLOs with an error budget and burn-rate alerts, and a time-series pipeline (collection, a queue, a compressed time-series store, downsampling, alert rules) with bounded label cardinality.`},
mcq:[["Why watch p99 latency rather than the average?",["p99 is the latency that most of the users get","The average hides the few requests that are very slow","The average needs all the raw data, while p99 needs only a few values","p99 shows the slowest request of each minute"],1,"p99 is the value that 1 request in 100 exceeds. A user loading a page makes dozens of requests, so many users hit that slow tail at some point. Percentiles show the tail; the average blends it away."],
 ["A request is slow and passes through nine services. What shows which hop was slow?",["A dashboard with the CPU load of each service","A trace with a timed span for each service","A graph of the average latency of each service","A log with all the errors from each service"],1,"One trace ID links the spans of a single request, each with a start and an end time (OpenTelemetry is the usual standard). Metrics tell you that something is slow, logs tell you details of one event, the trace tells you where the time went."],
 ["Why is adding user_id as a metric label dangerous?",["Each metric then needs a lookup in the users table","Each user adds a new time series to the storage","Each label may have at most a hundred different values","Each user could then see the data of the others"],1,"Time-series databases store one series per unique label combination, so millions of users mean millions of series, and the storage explodes. Keep labels low-cardinality (endpoint, status, region) and put per-user detail in logs or traces."],
 ["How do you alert without waking people for every blip?",["Alert when the CPU of a server is above 80%","Alert when the error budget is burning too fast","Alert when the whole error budget is used up","Alert when several customers have complained"],1,"Burn-rate alerts fire when users are being hurt fast enough to matter, for example at a rate that would use the month's budget in two days, and stay quiet for brief spikes the budget can absorb. An empty budget or complaints come too late, and a busy CPU may hurt nobody."],
 {k:"out",code:R`import math
lat = [100] * 97 + [4000] * 3          # ms, 100 requests
def pct(values, p):
    s = sorted(values)
    return s[math.ceil(p * len(s) / 100) - 1]
print(sum(lat) / len(lat), pct(lat, 50), pct(lat, 99))`,a:"217.0 100 4000",why:"The average (217 ms) describes no real request: most took 100 ms and three took 4 seconds. The median shows the typical case, and p99 exposes the slow tail."},
 {k:"out",code:R`target, requests, failed = 0.999, 2_000_000, 1_500
budget = round((1 - target) * requests)
print(budget, failed / budget)`,a:"2000 0.75",why:"A 99.9% SLO over 2 million requests allows 2,000 bad ones: the error budget. 1,500 failures have used 75% of it, a signal to slow down risky deploys until it recovers."},
 {k:"val",q:"Which bucket holds the p95 for the combined traffic, and for each server on its own?",code:R`a = {100: 95, 500: 99, "inf": 100}       # cumulative counts: requests <= bound (ms)
b = {100: 20, 500: 98, "inf": 100}
total = {le: a[le] + b[le] for le in a}

def bucket_for(q, h):
    return next(le for le in h if h[le] >= q * h["inf"])`,a:"(500, 100, 500)",ev:"(bucket_for(0.95, total), bucket_for(0.95, a), bucket_for(0.95, b))",why:"Histograms merge by adding bucket counts, then the percentile is read from the sum. Averaging the servers' own p95s (100 and 500) would give 300, a value no histogram supports. That's why systems ship buckets, not percentiles."},
 {k:"pick",q:"Requests that fail fast (a 500 error in 3 ms) are counted as good. Which line should also check the error flag?",code:R`def good_ratio(latencies, errors, slo_ms):
    good = 0
    for ms, err in zip(latencies, errors):
        if ms < slo_ms:
            good += 1
    return good / len(latencies)`,o:["line 3","line 4","line 5","line 6"],a:1,why:"A good request is fast <i>and</i> successful: <code>if not err and ms &lt; slo_ms</code>. Otherwise an outage that returns errors instantly would look like excellent latency."}],
sum:`<p>Observability has three signals. <b>Metrics</b> are cheap numeric time series (rates, errors, latency, saturation) for dashboards and alerts; <b>logs</b> are structured records of individual events, tagged with a request id; <b>traces</b> follow one request across services as timed spans. Track latency as <b>histograms</b>, because bucket counts can be summed across servers and percentiles read from the total, while averages hide the tail. Watch the golden signals, or RED for services and USE for resources.</p><p>An <b>SLI</b> measures what users feel (the fraction of requests that succeed in under 300 ms), an <b>SLO</b> is the target (99.9% over 30 days) and the <b>error budget</b> is what's left to spend; alert on its <b>burn rate</b>, not on every spike. A metrics system collects by push or pull, buffers through a queue, stores compressed series per metric and label set, <b>downsamples</b> old data into coarser tiers, and evaluates alert rules. Keep <b>label cardinality</b> bounded.</p>`,
gl:[["metric","A numeric time series, such as requests per second or p99 latency."],["trace","The timed path of one request across services, made of spans."],["histogram","Counts of observations per value range, mergeable across servers."],["percentile","The value below which a given share of observations fall (p99: 99%)."],["SLO","A target for a service level indicator over a time window."],["error budget","The amount of failure an SLO still allows, such as 0.1% of requests."],["burn rate","How fast the error budget is being used compared with the allowed pace."],["cardinality","The number of distinct label combinations, and so of stored series."]],
exr:"xd40",
vbest:{y:"p_q-n09B8KA",t:"14: Distributed Logging & Metrics Framework | Systems Design Interview Questions With Ex-Google SWE",c:"Jordan has no life",m:"28:08"},
vmore:[["Jordan has no life channel","https://www.youtube.com/@jordanhasnolife5163","the full Systems Design Interview Questions series, including time-series databases"]]});

MORE({id:"hld.bloom",
hook:{s:`<p>A crawler has seen 5 billion URLs and must check every new link against them; storing the URLs exactly would take hundreds of gigabytes of RAM. A database looks on disk before it can say a key doesn't exist. An analytics page wants unique visitors across 50 servers. Each question has an answer that fits in megabytes, if you accept a small, controlled error.</p>`,
 q:`How do you answer "seen it?", "how many distinct?" and "how often?" in tiny memory?`,
 a:`Bloom filters for membership (no false negatives, tunable false positives, about 10 bits per item for 1%), counting Bloom filters when you need deletes, HyperLogLog for distinct counts in kilobytes, and Count-Min sketches for frequency estimates that never undercount, with an exact check wherever a false positive matters.`},
mcq:[["A Bloom filter says an item is absent. How sure is that?",["Certain: an added item would have set all of its bits","Very likely: the error rate was chosen in advance, say 1%","It depends: the answer gets worse as the filter fills up","Unsure: another item may have cleared one of its bits"],0,"Adding an item only sets bits and never clears one, so a clear bit proves that the item was never added. Only \"maybe present\" can be wrong, and that happens more often as the filter fills up. That's why databases use it to skip disk reads for keys that aren't there."],
 ["How much memory does a Bloom filter need for a 1% false-positive rate?",["About 1 bit per item, whatever the error rate","About 10 bits per item, whatever the item's size","About 100 bits per item, as 1% is one in a hundred","About 10 bits per letter, as longer items need more"],1,"The size depends on the number of items and the error rate, not on how long the items are. A billion items need roughly 1.2 GB. Halving the error costs only about 1.44 more bits per item."],
 ["How do you count unique daily visitors across 50 servers?",["Count the unique visitors on each server and add them up","Keep a HyperLogLog on each server and merge the registers","Keep a Count-Min sketch on each server and add the counters","Keep a HyperLogLog on each server and add the estimates"],1,"A HyperLogLog takes about 12 KB for an error near 1%. Merging keeps the larger value of each register, exactly as if one sketch had seen all the traffic (Redis PFMERGE). If you add up counts or estimates, a visitor who was on three servers counts three times. A Count-Min sketch says how often someone came, not how many different people did."],
 ["Why can't you delete from a plain Bloom filter?",["The bits of an item can't be found again later","Its bits may be shared, so other items would seem absent","The false-positive rate would rise with each cleared bit","A cleared bit couldn't be set again for a new item"],1,"Clearing a shared bit would create false negatives, the one error a Bloom filter must not make. A counting Bloom filter keeps small counters (often 4 bits each) instead of bits, so a delete only subtracts one, at about four times the memory. Cuckoo filters are another option."],
 {k:"out",code:R`rows = [[0] * 4 for _ in range(2)]
def cells(item):                         # toy hashes: one column per row
    return [(0, len(item) % 4), (1, ord(item[0]) % 4)]

for item in ["cat", "cat", "dog", "ant", "cat"]:
    for r, c in cells(item):
        rows[r][c] += 1
est = lambda item: min(rows[r][c] for r, c in cells(item))
print(est("cat"), est("dog"), est("emu"))`,a:"3 1 1",why:"Every item has length 3, so row 0 lumps them all together (5). Row 1 separates them, and the minimum across rows gives cat 3 and dog 1. \"emu\" was never added but collides with ant in both rows: Count-Min overestimates, never underestimates."},
 {k:"out",code:R`import hashlib
M, K = 64, 3
bits = [0] * M
def positions(item):
    d = hashlib.sha256(item.encode()).digest()
    return [d[i] % M for i in range(K)]

for url in ["a.com", "b.com", "c.com"]:
    for p in positions(url):
        bits[p] = 1
print(all(bits[p] for p in positions("b.com")), sum(bits) <= 3 * K)`,a:"True True",why:"An added item always finds all its bits set: no false negatives. Three items set at most 9 of the 64 bits (fewer if positions collide), so an unseen item has to hit set bits three times to be a false positive."},
 {k:"val",q:"What false-positive rate do 10 bits per item with 7 hash functions give, rounded to 3 places?",code:R`import math
def fp(m, n, k):
    return (1 - math.exp(-k * n / m)) ** k

n = 1_000_000`,a:"0.008",ev:"round(fp(10 * n, n, 7), 3)",why:"With m = 10n and the best k ≈ 0.69 × m/n = 7, about half the bits end up set and the chance that all 7 probes hit set bits is about 0.8%, the usual \"10 bits per item for roughly 1%\" rule."},
 {k:"pick",q:"Removing an item that was never added drives counters below their true values, and real items start to vanish. Which line should be preceded by <code>if not self.might_contain(item): return False</code>?",code:R`class CountingBloom:
    def __init__(self, m, positions):
        self.counts, self.positions = [0] * m, positions

    def add(self, item):
        for p in self.positions(item):
            self.counts[p] += 1

    def remove(self, item):
        for p in self.positions(item):
            self.counts[p] -= 1`,o:["line 6","line 9","line 10","line 11"],a:2,why:"Only decrement for an item that might be present; otherwise the decrements steal counts from other items and create false negatives. Even then, removing a false-positive item has the same effect, so remove only what you know you added."}],
sum:`<p>Probabilistic structures trade a small, known error for tiny memory. A <b>Bloom filter</b> sets k bits per item in an m-bit array; a query with any clear bit means <b>definitely absent</b>, all set means <b>probably present</b>. The false-positive rate is about (1 − e<sup>−kn/m</sup>)<sup>k</sup>: roughly 10 bits per item and 7 hashes give 1%. Plain filters can't delete; <b>counting Bloom filters</b> (or cuckoo filters) can. Uses: skipping disk reads for missing keys in LSM databases, crawler URL deduplication, protecting caches from lookups of non-existent keys.</p><p><b>HyperLogLog</b> estimates distinct counts from the longest runs of leading zeros in hashed values: about 12 KB for billions of items at ~1% error, and sketches <b>merge</b> across servers. A <b>Count-Min sketch</b> keeps a few rows of hashed counters and estimates a frequency as the minimum across rows, which can overestimate but never underestimate; with a heap it finds heavy hitters. Where a false positive is costly, follow up with an exact check.</p>`,
gl:[["Bloom filter","A bit array with k hash functions answering \"definitely not\" or \"probably yes\"."],["false positive","A \"probably present\" answer for an item that was never added."],["counting Bloom filter","A Bloom filter with counters instead of bits, so items can be removed."],["HyperLogLog","A sketch that estimates the number of distinct items in a few kilobytes."],["Count-Min sketch","Rows of hashed counters giving frequency estimates that never undercount."],["heavy hitters","The items that account for a large share of a stream."],["mergeable","Sketches from different servers can be combined as if one had seen everything."]],
exr:"xd41",
vbest:{y:"V3pzxngeLqw",t:"Bloom Filters | Algorithms You Should Know #2 | Real-world Examples",c:"ByteByteGo",m:"5:40"},
vmore:[["ByteByteGo newsletter","https://blog.bytebytego.com/","free weekly illustrated explainers on system design, including the data structures behind databases"]]});

MORE({id:"hld.scheduler",
hook:{s:`<p>A company runs 50 million scheduled jobs a day: reminder emails, nightly reports, payment retries in ten minutes. A single cron server is a single point of failure; run two of them and every job runs twice, so customers get two invoices. A worker that crashes halfway through must not strand its job forever, and at midnight 10 million daily reports all come due in the same second.</p>`,
 q:`How do you run every job on time, exactly once in effect, even when machines fail?`,
 a:`a job table indexed by next_run_at, pollers that claim due jobs atomically with a lease (or SELECT … FOR UPDATE SKIP LOCKED), workers that heartbeat and finish idempotently, retries with exponential backoff, recurring jobs that compute their next run after each execution, and jitter to spread out peaks.`},
mcq:[["How do two scheduler nodes avoid both running the same due job?",["Each reads the job's status and runs it only if nobody has started","Each tries to claim the job with a single atomic update","Each polls at a different second, so they don't see the same job","Each checks after the run whether the other one ran the job too"],1,"<code>UPDATE … SET status = 'claimed' WHERE id = ? AND status = 'scheduled'</code> changes the row for one node and nothing for the other. If a node reads first and writes later, both can see a free job. <code>SELECT … FOR UPDATE SKIP LOCKED</code> also works: many pollers take different due rows without waiting for each other."],
 ["A worker crashes in the middle of a job. How does the job still get done?",["The worker remembers the job and finishes it after its restart","Its lease runs out, so another worker can claim the job","The worker reports the crash, and its job goes to another one","A second worker runs a copy of each job at the same time"],1,"A claim is a lease, for example \"mine for the next 30 seconds\". A crashed worker can't report anything, and what it had in memory is gone. But it has also stopped renewing its lease, so the job soon becomes free again. Long jobs extend their lease with heartbeats."],
 ["Because a job may run twice after a lease expires, it must be…",["Reversible: the second run can undo the first one","Idempotent: a second run has no extra effect","Exclusive: the second run waits for the first one","Short: each run ends before its lease runs out"],1,"A slow worker whose lease ran out may still finish after another one has started. At-least-once runs plus idempotent jobs give exactly-once effects, for example when each invoice is stored under its job id and scheduled time. Short jobs make a second run rarer, but a crash near the end can still cause one."],
 ["10 million daily reports are all scheduled for exactly midnight. What helps?",["Give the reports top priority, so that they're done first","Give every report a random offset, so that the load spreads","Claim them all in one transaction, so that none is missed","Poll the job table more often, so that they all start on time"],1,"Nobody needs every report at 00:00:00. Random offsets (jitter) turn one spike into a flat hour, and a rate limit on the dispatch protects the workers. A low priority for reports keeps a payment retry from waiting behind millions of them. Faster polling only makes the spike steeper."],
 {k:"out",code:R`import heapq
heap = [(0, "backup", 30), (5, "email", 10)]
heapq.heapify(heap)
runs = []
while heap[0][0] <= 30:
    t, name, every = heapq.heappop(heap)
    runs.append((t, name))
    heapq.heappush(heap, (t + every, name, every))
print(runs)`,a:"[(0, 'backup'), (5, 'email'), (15, 'email'), (25, 'email'), (30, 'backup')]",why:"A heap ordered by next run time always yields the next due job in O(log n). After each run the job is pushed back at its next time, the in-memory core of every scheduler (and of a database index on next_run_at)."},
 {k:"out",code:R`def backoff(attempt, base=2, cap=60):
    return min(cap, base * 2 ** attempt)

print([backoff(a) for a in range(7)])`,a:"[2, 4, 8, 16, 32, 60, 60]",why:"Exponential backoff doubles the wait after each failure so a struggling dependency gets breathing room, and the cap keeps waits bounded. Real schedulers add random jitter so retries don't arrive in lockstep."},
 {k:"val",q:"What is <code>r</code>?",code:R`LEASE = 30
claims = {}                              # job -> (worker, claimed_at)
def claim(job, worker, now):
    h = claims.get(job)
    if h and now < h[1] + LEASE:
        return False
    claims[job] = (worker, now)
    return True

r = [claim("j1", "w1", 0), claim("j1", "w2", 10), claim("j1", "w2", 30), claim("j1", "w1", 40)]`,a:"[True, False, True, False]",ev:"r",why:"w1's lease runs until 30, so w2 is refused at 10 but takes over at 30, when the lease has expired. Now w1, perhaps back from a long pause, is refused: it must not keep running the job as if it still owned it."},
 {k:"pick",q:"A job meant to run every 60 seconds, checked by a poller every 7 seconds, runs a little later each time. Which line causes the drift?",code:R`def run_due(jobs, now):
    for job in jobs:
        if job["next"] <= now:
            execute(job)
            job["next"] = now + job["every"]`,o:["line 2","line 3","line 4","line 5"],a:3,why:"The poller notices the job up to 7 seconds late, and scheduling from <code>now</code> adds that delay every time. Compute from the scheduled time, <code>job[\"next\"] + job[\"every\"]</code>, skipping forward past runs already missed."}],
sum:`<p>A distributed scheduler keeps jobs in a durable <b>job store</b> (job id, payload, <b>next_run_at</b>, status, attempts, lease), indexed by next_run_at and partitioned for scale. Pollers repeatedly <b>claim</b> due jobs with an atomic conditional update or <b>SELECT … FOR UPDATE SKIP LOCKED</b>, setting a <b>lease</b>, and hand them to workers through a queue. Workers heartbeat to extend the lease, then mark success or schedule a <b>retry with exponential backoff</b>. An expired lease lets another worker take over, so execution is at-least-once and jobs must be <b>idempotent</b>.</p><p><b>Recurring jobs</b> compute their next run from the cron expression and time zone after each run, from the scheduled time rather than the moment they ran. Precise near-term firing uses an in-memory timing wheel or delay queue fed from the store. Peaks such as midnight are flattened with <b>jitter</b>, rate-limited dispatch and priorities. Off-the-shelf options include Quartz, Celery beat, Temporal, Airflow and Kubernetes CronJobs.</p>`,
gl:[["next_run_at","The indexed column holding when a job is next due."],["claim","Atomically marking a due job as taken so only one worker gets it."],["lease","A time-limited claim that lapses if the worker stops renewing it."],["SKIP LOCKED","A SQL option that lets each poller skip rows other pollers have locked."],["exponential backoff","Doubling the wait between retries, up to a cap."],["idempotent job","A job that has no extra effect when run more than once."],["jitter","A random offset that spreads jobs or retries over time."]],
exr:"xd42",
vbest:{y:"pzDwYHRzEnk",t:"20: Distributed Job Scheduler | Systems Design Interview Questions With Ex-Google SWE",c:"Jordan has no life",m:"30:28"},
vmore:[["Jordan has no life channel","https://www.youtube.com/@jordanhasnolife5163","the full Systems Design Interview Questions series, including distributed priority queues and messaging"]]});

MORE({id:"hld.docs",
hook:{s:`<p>Ana and Ben edit the same sentence at the same moment. Ana inserts a word at position 5 while Ben deletes the character at position 2. If each of them simply applies the other's edit at its original position, their screens now show different text and they will never agree again. Locking the document while one person types would make a hundred editors take turns.</p>`,
 q:`How do many people edit one document at once and still all end up with the same text?`,
 a:`operational transformation (a server orders operations, and each one is transformed against the concurrent edits it hadn't seen) or CRDTs (characters with unique, ordered ids so operations commute), one session server per document, an operation log with snapshots, and ephemeral presence over WebSockets.`},
mcq:[["Why not lock the document while someone is typing?",["A lock would lose the edits that are made while it's held","Everyone else would have to wait until that person stops","A lock works on one server only, and the editors use several","Two people could still take the lock at the same moment"],1,"With a lock, a hundred people would take turns, and even your own keystrokes would first wait for an answer from the server. Instead, the app shows your keystroke at once and sends it to the others, so edits at the same time are normal and are reconciled afterwards."],
 ["Why route every editor of one document to the same session server?",["So that the edits don't have to be saved in a database","So that one server puts all the operations into one order","So that the operations no longer have to be transformed","So that only one person at a time can change the text"],1,"One authority per document keeps OT simple: the server orders the operations, transforms those that were made at the same time, and sends them to everyone. Millions of documents are spread over many servers by hashing the document id. The operations are still saved in a log, so the text survives a crash."],
 ["What do CRDTs offer compared with OT?",["Smaller documents, as deleted text leaves no trace","The same result in any order, without a central server","One fixed order of edits, decided by a central server","No edits at the same time, as each paragraph is locked"],1,"Text CRDTs (RGA, Yjs, Automerge) give every character a unique, ordered id, so an insert says \"after character X\" rather than \"at position 5\". That suits offline and peer-to-peer editing. The cost is extra metadata and markers for deleted characters (tombstones)."],
 ["How are version history and live cursors stored?",["History as a full copy per keystroke, cursors only in memory","History as an operation log with snapshots, cursors not at all","History as one full copy per day, cursors in a table of their own","History and cursors together, as entries in the operation log"],1,"The log keeps every change, so any earlier version can be rebuilt, and thanks to a snapshot now and then, nobody has to replay it from the start. A full copy per keystroke would take far too much space, and one per day loses everything in between. A cursor's position only matters at this moment: it's sent to the others over the same WebSocket and isn't saved."],
 {k:"out",code:R`def apply(doc, op):
    kind, pos, arg = op
    return doc[:pos] + arg + doc[pos:] if kind == "ins" else doc[:pos] + doc[pos + arg:]

doc = "abcdef"
ana, ben = ("ins", 4, "X"), ("del", 1, 1)
print(apply(apply(doc, ana), ben), apply(apply(doc, ben), ana))`,a:"acdXef acdeXf",why:"Ana's screen applies her insert then Ben's delete; Ben's applies his delete then Ana's insert at the stale position 4, one character too far right. Without transformation the two copies diverge for good."},
 {k:"out",code:R`def transform_ins(ins, other):
    kind, pos, text = ins
    if other[0] == "del" and other[1] < pos:
        return ("ins", pos - other[2], text)
    if other[0] == "ins" and other[1] <= pos:
        return ("ins", pos + len(other[2]), text)
    return ins

print(transform_ins(("ins", 4, "X"), ("del", 1, 1)), transform_ins(("ins", 4, "X"), ("ins", 0, "ab")))`,a:"('ins', 3, 'X') ('ins', 6, 'X')",why:"Transformation rewrites an operation to account for one that was applied first: an earlier delete shifts Ana's insert left, an earlier insert shifts it right. Applied on Ben's copy, the shifted insert gives the same text as on Ana's."},
 {k:"val",q:"What text does each merge order produce?",code:R`doc = {(1.0, "a"): "H", (2.0, "a"): "i"}       # position id -> character
def text(d):
    return "".join(d[k] for k in sorted(d))

ana = dict(doc); ana[(1.5, "ana")] = "o"       # insert between H and i
ben = dict(doc); ben[(1.5, "ben")] = "e"       # same gap, at the same time`,a:"('Hoei', 'Hoei')",ev:"(text({**ana, **ben}), text({**ben, **ana}))",why:"In a sequence CRDT each character has a unique, ordered id, so inserts refer to ids, not positions. Two inserts into the same gap are ordered by their ids (here the site name breaks the tie), and every replica reaches the same text in any merge order."},
 {k:"pick",q:"The session server transforms incoming operations against the wrong part of its log. Which line is wrong?",code:R`def receive(doc, op, client_version):
    for past in doc["log"][:client_version]:
        op = transform(op, past)
    doc["log"].append(op)
    doc["text"] = apply(doc["text"], op)
    broadcast(op, version=len(doc["log"]))`,o:["line 2","line 3","line 4","line 6"],a:0,why:"The client already saw the first <code>client_version</code> operations; it must be transformed against the ones it <i>hadn't</i> seen: <code>doc[\"log\"][client_version:]</code>. Then the server appends, applies and broadcasts it with the new version."}],
sum:`<p>Collaborative editors apply each keystroke locally at once and send it as an <b>operation</b> (insert or delete at a position). Concurrent operations made on the same version conflict, because positions shift. <b>Operational transformation</b> fixes this with a central <b>session server</b> per document: it puts operations in one order, transforms each incoming operation against the ones its sender hadn't seen (an earlier insert shifts it right, an earlier delete shifts it left, ties broken by site), applies it and broadcasts it with a version number. Clients transform pending local edits against what they receive.</p><p><b>CRDTs</b> give every character a unique ordered id so operations <b>commute</b> and replicas converge without a central server, which suits offline and peer-to-peer use at the cost of metadata and tombstones. Either way, editors of a document are routed to one server (consistent hashing on document id) over WebSockets, content is persisted as an <b>operation log</b> plus periodic <b>snapshots</b>, and cursors and presence are ephemeral.</p>`,
gl:[["operation","One edit, such as inserting text at a position or deleting characters."],["operational transformation","Rewriting an operation so it applies correctly after concurrent operations."],["session server","The server that orders, transforms and broadcasts one document's operations."],["CRDT","A conflict-free replicated data type: replicas converge whatever order operations arrive in."],["tombstone","A marker left for deleted content so concurrent operations can still refer to it."],["operation log","The ordered list of all operations, replayed for history and recovery."],["presence","Ephemeral information about who is in the document and where their cursors are."]],
exr:"xd43",
vbest:{y:"OqqliwwG0SM",t:"Distributed Systems 8.1: Collaboration software",c:"Martin Kleppmann",m:"36:26"},
vmore:[["CRDTs: The Hard Parts","https://www.youtube.com/watch?v=x7drE24geUw","the follow-up talk: interleaving anomalies, moving items and making CRDTs fast"],
 ["Distributed systems lecture notes","https://www.cl.cam.ac.uk/teaching/2122/ConcDisSys/dist-sys-notes.pdf","the free notes for the whole course, with OT and CRDT algorithms in chapter 8"]]});
}
