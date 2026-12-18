// High-level system design, in the lesson layout: the opening problem (hook), level names (lvn), Test yourself
// (multiple choice mixed with "what does this print?" and code questions that model the idea in small Python),
// the Learn exercise (exr), summary and glossary, and the best video found for each lesson (vbest) with more
// free material from the same teacher (vmore).
var TEACH = Object.assign(typeof TEACH !== "undefined" ? TEACH : {}, {
  "Hello Interview": { w: "an interview-preparation team of former Meta staff engineers and hiring managers who have run hundreds of system design interviews; their free written guides and full walkthroughs are among the most widely used.",
    l: [["System Design in a Hurry", "https://www.hellointerview.com/learn/system-design/in-a-hurry/introduction", "a free, compact course: the delivery framework, core concepts and key technologies"],
        ["Core concepts: caching", "https://www.hellointerview.com/learn/system-design/core-concepts/caching", "one of the free deep-dive articles that go with the videos"]] },
  "Martin Kleppmann": { w: "a distributed-systems researcher at the University of Cambridge and the author of Designing Data-Intensive Applications; his lecture series is the Cambridge undergraduate course on distributed systems.",
    l: [["Distributed Systems lecture notes", "https://www.cl.cam.ac.uk/teaching/2122/ConcDisSys/dist-sys-notes.pdf", "the notes for the whole lecture series, free"],
        ["Designing Data-Intensive Applications", "https://dataintensive.net/", "the standard book on replication, partitioning, transactions and consistency"],
        ["martin.kleppmann.com", "https://martin.kleppmann.com/", "talks, papers and blog posts, including his work on CRDTs and local-first software"]] },
  "Arpit Bhayani": { w: "an engineer who has built large systems at Google and Unacademy and is known for in-depth teaching of system design and database internals, explaining how real systems work underneath.",
    l: [["Essays", "https://arpitbhayani.me/blogs", "long-form essays on databases, data structures and system internals"]] },
  "GOTO Conferences": { w: "the channel of the GOTO software conferences, which publishes talks by recognised practitioners, such as Martin Fowler, whose article defined the term microservices.",
    l: [["GOTO talks", "https://gotopia.tech/", "conference talks and interviews with practitioners"],
        ["Microservices (Martin Fowler and James Lewis)", "https://martinfowler.com/articles/microservices.html", "the article that defined the term"]] }
});
{
MORE({id:"hld.intro",
hook:{s:`<p>The interviewer says "Design Instagram" and stops talking. You have 45 minutes and a blank whiteboard. One candidate starts drawing Kafka and Cassandra in the first minute; another spends 30 minutes listing features and never draws a box. Both get a "no hire".</p>`,
 q:`What should you do in the first five minutes, and how do you spend the other forty so that the interviewer sees how you think?`,
 a:`a system design interview has a shape: requirements, estimates, API, data model, high-level design, deep dives and a wrap-up. You'll learn what each stage produces, roughly how long it gets, and how to state trade-offs so every box on the board has a reason.`},
lvn:["Know the stages","Run the 45 minutes","Deep dives, trade-offs"],
mcq:[["Which of these is a <b>functional</b> requirement for a photo-sharing app?",["The feed loads in under 200 ms at p99","Users can follow other users","Uploaded photos are never lost","The service is available 99.99% of the time"],1,"Functional requirements say what the system does (features). Latency, durability and availability describe how well it must do it: those are non-functional."],
 ["Why do quick estimates (QPS, storage) come before the high-level design?",["Interviewers grade arithmetic","The numbers decide the design: one database or many, whether a cache or a CDN is needed","So you can skip the API","Because they are always exact"],1,"An estimate that says 600K feed reads per second tells you caching is the central problem; 50 writes per second tells you one database is fine. Estimate only what changes a decision."],
 ["Which sentence states a trade-off the way interviewers want to hear it?",["We'll use Cassandra.","We'll use Kafka because it's scalable.","I'll store the feed in a cache and accept a few seconds of staleness, because reads outnumber writes 100 to 1 and users won't notice the delay.","We could use SQL or NoSQL."],2,"A good trade-off names the choice, the cost you accept and why that cost is fine for these requirements. Naming a technology is not a design."],
 ["Twenty minutes in, you have a working high-level design. What do you do next?",["Start again with a different database","Pick the two or three hardest parts of this system (hot keys, fan-out, consistency) and go deep","Add more boxes to the diagram","Ask the interviewer whether you passed"],1,"Deep dives are where senior signal comes from: find what is hard about this particular system, quantify it and compare options. Ideally you propose them; the interviewer may also steer you."],
 {k:"out",code:R`plan = [("requirements", 5), ("estimates", 3), ("api", 3), ("data model", 4),
        ("high-level design", 10), ("deep dives", 15), ("wrap-up", 5)]
clock = 0
for stage, minutes in plan:
    if clock <= 30 < clock + minutes:
        print("minute 30 falls in:", stage)
    clock += minutes
print(clock)`,a:"minute 30 falls in: deep dives\n45",why:"The stages start at minutes 0, 5, 8, 11, 15, 25 and 40. Minute 30 is inside the deep dives (25 to 40), and the whole plan adds up to the 45 minutes you have. Keeping a rough clock like this stops you spending half the interview on requirements."},
 {k:"out",code:R`# walk one request through the design: stages run one after another,
# the calls inside a stage run in parallel
stages = [[("load balancer", 1)],
          [("auth", 5), ("feed", 40), ("ads", 25)],
          [("render", 10)]]
total = sum(max(ms for _, ms in stage) for stage in stages)
slowest = [max(stage, key=lambda call: call[1])[0] for stage in stages]
print(total, slowest)`,a:"51 ['load balancer', 'feed', 'render']",why:"A parallel stage takes as long as its slowest call, so the request costs 1 + 40 + 10 = 51 ms. The slowest call in each stage is the critical path: speeding up ads would change nothing, speeding up the feed would."},
 {k:"val",q:"One page load calls 100 backends in parallel, and each is slow 1% of the time. What is <code>answer</code>, the chance that the page is slow?",code:R`p_slow = 0.01
n = 100
p_page_slow = 1 - (1 - p_slow) ** n
answer = round(p_page_slow, 2)`,a:"0.63",ev:"answer",why:"The page is fast only if all 100 calls are fast: 0.99¹⁰⁰ ≈ 0.37. So about 63% of page loads hit at least one backend's p99. This fan-out effect is a classic deep-dive topic (hedged requests, timeouts, fewer calls)."},
 {k:"pick",q:"Capacities in requests per second for the whole system. The database only sees cache misses (40% of requests). Which tier is the bottleneck?",code:R`capacity = {
    "load balancer": 50_000,
    "app": 4 * 2_500,          # 4 servers
    "cache": 100_000,
    "database": 3_000 / 0.4,   # only 40% of requests reach it
}`,o:["load balancer","app","cache","database"],a:3,why:"Work out what each tier can carry in terms of incoming requests: the app tier handles 10,000/s, but the database only 3,000 / 0.4 = 7,500/s. The lowest number limits the system, so the database is the bottleneck: cache more or add read replicas before adding app servers."}],
sum:`<p>A system design interview is a conversation you drive. Start with <b>requirements</b>: the 3–4 core features (functional) and the qualities that matter (scale, latency, availability vs consistency, durability). Then do quick <b>estimates</b> that change decisions, sketch the <b>API</b> and <b>data model</b>, draw a <b>high-level design</b> and walk one request through it, then spend most of the time on <b>deep dives</b> into what is hard about this system, and finish with bottlenecks, failures and monitoring.</p><p>What interviewers look for is reasoning, not a perfect diagram: every component justified, trade-offs stated as "I choose X over Y because…", numbers used to make decisions, and the clock under control. Senior candidates find the hard parts themselves and discuss operations, not just boxes.</p>`,
gl:[["functional requirement","What the system must do: a feature such as posting a photo or following a user."],["non-functional requirement","How well it must do it: scale, latency, availability, consistency, durability, cost."],["back-of-the-envelope estimate","Rough arithmetic (QPS, storage, bandwidth) done only to drive design decisions."],["high-level design","The boxes and arrows: clients, load balancers, services, caches, databases, queues, storage."],["deep dive","A focused discussion of the hardest part of the system, with options and trade-offs."],["critical path","The chain of calls that determines a request's total latency."],["bottleneck","The component that limits the whole system's throughput."]],
exr:"xd1",
vbest:{y:"FkLAEAcQXcc",t:"How to Answer Any System Design Interview (The Delivery Framework)",c:"Hello Interview",m:"14:22"},
vmore:[["The delivery framework (article)","https://www.hellointerview.com/learn/system-design/in-a-hurry/delivery","the same framework written out, with timings for each step"],["System Design in a Hurry: introduction","https://www.hellointerview.com/learn/system-design/in-a-hurry/introduction","what interviewers assess at each level"]]});

MORE({id:"hld.estimation",
hook:{s:`<p>The interviewer adds one detail: "500 million people use it every day, and each loads their feed about 20 times." Should you sketch one database with a cache, or a sharded cluster across regions? You have two minutes and no calculator.</p>`,
 q:`How do you turn "500 million daily users" into numbers that pick the architecture, in your head, in two minutes?`,
 a:`back-of-the-envelope estimation: a handful of memorised numbers (10⁵ seconds in a day, the latency ladder, typical object sizes and server capacities) and a recipe for QPS, peak, storage and bandwidth, rounded hard and used to make decisions.`},
lvn:["Numbers to know","QPS, storage, bandwidth","Plans that pick designs"],
mcq:[["500 million daily users each load their feed 20 times a day. Roughly what is the average read QPS?",["10,000","100,000","1,000,000","10,000,000"],1,"500M × 20 = 10¹⁰ reads a day; ÷ 10⁵ seconds ≈ 10⁵ = 100,000 per second on average, and two to five times that at the evening peak."],
 ["A service sends 1 gigabyte per second to its users. What does that need from the network?",["1 Gbps","8 Gbps","125 Mbps","1,000 Gbps"],1,"Network bandwidth is quoted in bits per second: 1 GB/s × 8 = 8 Gbps. Mixing bits and bytes is the most common estimation slip."],
 ["Which of these is slowest?",["Reading from RAM","A random read from an SSD","A round trip inside one datacentre","A round trip between Europe and the US"],3,"The ladder: RAM ~100 ns, SSD random read ~100 µs, datacentre round trip ~0.5 ms, cross-continent round trip ~100–150 ms. That last one is why you put servers or CDNs near users."],
 ["Your estimate says 50 writes per second and 2 TB of data after five years. What does that tell you?",["You must shard from day one","One well-provisioned database (with replicas for safety) is enough; spend the design effort elsewhere","You need a data lake","Writes should go through Kafka"],1,"Estimates are for decisions. 50 writes/s and 2 TB fit comfortably on a single primary. Sharding would add complexity with no benefit."],
 {k:"out",code:R`dau = 50_000_000
posts_per_user = 2
seconds_per_day = 100_000        # 86,400 rounded to 10^5
avg_qps = dau * posts_per_user / seconds_per_day
peak_qps = avg_qps * 3
print(int(avg_qps), int(peak_qps))`,a:"1000 3000",why:"10⁸ posts a day ÷ 10⁵ seconds = 1,000 per second on average; with a peak factor of 3, plan for 3,000. Rounding 86,400 to 10⁵ keeps the arithmetic in your head and is accurate enough."},
 {k:"out",code:R`photos_per_day = 10_000_000
size_mb = 2
replicas = 3
mb_per_year = photos_per_day * size_mb * 365 * replicas
print(round(mb_per_year / 1_000_000), "TB per year")`,a:"21900 TB per year",why:"10⁷ × 2 MB = 20 TB a day, × 365 ≈ 7.3 PB a year, × 3 replicas ≈ 22 PB. Numbers like this say \"object storage with tiering\", not \"a database\"."},
 {k:"val",q:"How many servers does this plan ask for?",code:R`import math
peak_qps = 30_000
per_server = 2_000            # requests/s one server handles at a safe 70% CPU
servers = math.ceil(peak_qps / per_server) + 1    # plus one spare (N+1)`,a:"16",ev:"servers",why:"30,000 ÷ 2,000 = 15 servers for the peak, plus one spare so losing a machine doesn't overload the rest. Always round up and add headroom."},
 {k:"pick",q:"Which line has the units wrong?",code:R`viewers = 1_000_000
mbps_per_stream = 5                     # megabits per second
total_gbps = viewers * mbps_per_stream / 1000
total_gigabytes_per_s = total_gbps * 8`,o:["line 1","line 2","line 3","line 4"],a:3,why:"There are 8 bits in a byte, so gigabits ÷ 8 = gigabytes: 5,000 Gbps is 625 GB/s, not 40,000. Line 3 is right: 5 million megabits per second is 5,000 gigabits per second."},
 {k:"val",q:"A URL shortener creates 100 million links a day for five years. How many base-62 characters does a short code need?",code:R`import math
total = 100_000_000 * 365 * 5
chars = math.ceil(math.log(total, 62))`,a:"7",ev:"chars",why:"About 1.8 × 10¹¹ links. 62⁶ ≈ 5.7 × 10¹⁰ is too few, 62⁷ ≈ 3.5 × 10¹² is plenty, so 7 characters."}],
sum:`<p>Estimation is arithmetic in the service of decisions. Memorise a few anchors: a day is about 10⁵ seconds (so 1M requests/day ≈ 12/s and 1B/day ≈ 12K/s), peak is 2–5× average, and the latency ladder runs from ~100 ns (RAM) through ~100 µs (SSD) and ~0.5 ms (datacentre round trip) to ~150 ms (across continents). The recipe: users × actions ÷ 10⁵ = QPS; items × size × retention × replicas = storage; QPS × payload × 8 = bits per second.</p><p>Round to one significant figure, say your assumptions out loud, and then say what the number means: "100K reads/s: we need a cache", "20 TB a day: object storage", "50 writes/s: one database is fine". An estimate that changes nothing wasn't worth doing.</p>`,
gl:[["QPS","Queries (requests) per second; average = daily requests ÷ 86,400."],["peak factor","How much busier the busiest period is than the average, usually 2–5×."],["DAU","Daily active users."],["latency ladder","The rough cost of common operations, from nanoseconds (memory) to ~150 ms (cross-continent)."],["replication factor","How many copies of each piece of data are stored, often 3."],["bandwidth","Data moved per second; network links are quoted in bits per second (Gbps)."],["headroom","Spare capacity kept so a failure or a spike doesn't overload the system (N+1, 70% target use)."]],
exr:"xd2",
vbest:{y:"UC5xf8FbdJc",t:"Back-Of-The-Envelope Estimation / Capacity Planning",c:"ByteByteGo",m:"8:32"},
vmore:[["Back-of-the-envelope estimation (book chapter)","https://bytebytego.com/courses/system-design-interview/back-of-the-envelope-estimation","the chapter from Alex Xu's System Design Interview, with the latency and availability tables"]]});

MORE({id:"hld.scaling",
hook:{s:`<p>Your app runs on one small server. A popular newsletter links to it, traffic jumps fifty-fold and pages start timing out. You quickly add three more servers behind a load balancer. The pages are fast again, but now users get logged out every other click and half the uploaded avatars are missing.</p>`,
 q:`Why did adding servers break logins and uploads, and in what order should a growing system add capacity?`,
 a:`vertical scaling (a bigger machine) versus horizontal scaling (more machines), why horizontal scaling needs stateless servers with sessions and files in shared stores, and the usual growth path where each step fixes the next bottleneck.`},
lvn:["Up or out","Stateless servers","Find the next bottleneck"],
mcq:[["What is the main limit of vertical scaling (buying a bigger machine)?",["It needs code changes","There is a largest machine you can buy, and it is still a single point of failure","It can't run databases","It is slower than one small machine"],1,"Vertical scaling is simple and often the right first step, but it hits a ceiling and doesn't give you redundancy. Horizontal scaling adds both capacity and spare machines."],
 ["You doubled the app servers; app CPU is now 30%, but the database is at 95% and latency hasn't improved. What next?",["Double the app servers again","Take load off the database: a cache for hot reads and read replicas","Switch to a faster language","Add a second load balancer"],1,"The bottleneck moved to the database. Adding app servers only adds more clients to the overloaded database; reduce or spread its read load first, and shard if writes become the problem."],
 ["Where should uploaded files go so that any app server can serve them?",["The local disk of the server that received the upload","Object storage (such as S3) that every server reads from","An in-memory dict","The load balancer"],1,"Anything on one server's disk or memory is state that the other servers can't see. Shared stores (object storage, a database, Redis) make the app tier stateless."],
 ["Why should an autoscaler add servers before they reach 100% CPU?",["Cloud providers charge less below 100%","New servers take minutes to boot and warm up, so you need headroom for the spike that is already arriving","CPU above 70% damages hardware","Load balancers can't route to busy servers"],1,"Scaling reacts late: by the time new instances are ready, the load has kept rising. Targeting about 70% use leaves room to absorb the spike while capacity arrives."],
 {k:"out",code:R`servers = [set(), set()]          # each server keeps sessions in its own memory
requests = [("ann", "login"), ("ann", "view"), ("ann", "view"), ("ann", "view")]
failed = 0
for i, (user, action) in enumerate(requests):
    sessions = servers[i % 2]         # round-robin load balancer
    if action == "login":
        sessions.add(user)
    elif user not in sessions:
        failed += 1
print(failed)`,a:"2",why:"Ann logs in on server 0. Her views go to servers 1, 0, 1, and server 1 has never heard of her, so two of three views fail. A shared session store (or a signed token) fixes this."},
 {k:"out",code:R`users = range(12)
before = {u: u % 3 for u in users}     # 3 servers
after = {u: u % 4 for u in users}      # add a 4th
moved = sum(before[u] != after[u] for u in users)
print(moved, "of", len(before))`,a:"9 of 12",why:"With hash-mod-N routing, changing N moves most users to a different server (only 0, 1 and 2 stay). If sessions live on the servers, they all get logged out: another reason to keep servers stateless, and the reason consistent hashing exists."},
 {k:"val",q:"An autoscaler targets 70% use. Each server handles 100 requests/s, and 900 requests/s are arriving. What is <code>desired</code>?",code:R`import math
rps = 900
per_server = 100
target = 0.7
desired = math.ceil(rps / (per_server * target))`,a:"13",ev:"desired",why:"At 70% each server should carry 70 requests/s, and 900 / 70 ≈ 12.9, rounded up to 13. Rounding down would run every server above its target."},
 {k:"pick",q:"Which line keeps state that only this one server can see?",code:R`SESSIONS = {}

def login(user, redis):
    token = make_token(user)
    SESSIONS[token] = user
    redis.set(token, user, ex=3600)
    return token`,o:["line 1","line 4","line 5","line 6"],a:2,why:"Line 5 writes the session into this process's memory; the next request may land on another server that has an empty <code>SESSIONS</code>. Line 6 (the shared Redis) is the stateless version; drop the local copy."}],
sum:`<p><b>Vertical scaling</b> buys a bigger machine: easy, but capped and still a single point of failure. <b>Horizontal scaling</b> adds machines behind a load balancer, which gives both capacity and redundancy, but only if the servers are <b>stateless</b>: sessions in Redis or signed tokens, files in object storage, configuration from the environment, so any server can handle any request and servers can be added or removed freely.</p><p>Systems grow one bottleneck at a time: one server → separate database → load balancer and several app servers → cache → read replicas → CDN → queues for slow work → sharding → multiple regions. After each step, look for where the load went (usually the database). Autoscaling helps, but it reacts late, so keep headroom and scale on the metric that is actually the bottleneck.</p>`,
gl:[["vertical scaling","Making one machine bigger (more CPU, memory, disk)."],["horizontal scaling","Adding more machines and spreading the work across them."],["stateless service","A server that keeps no per-user data between requests, so any instance can serve any request."],["sticky session","A load balancer rule that sends a user back to the same server; a workaround for stateful servers."],["autoscaling","Automatically adding or removing instances based on a metric such as CPU or request rate."],["single point of failure","A component whose failure takes the whole system down."],["read replica","A copy of the database that serves reads, taking load off the primary."]],
exr:"xd3",
vbest:{y:"EWS_CIxttVw",t:"Scalability Simply Explained in 10 Minutes",c:"ByteByteGo",m:"9:20"},
vmore:[["Scale from zero to millions of users (book chapter)","https://bytebytego.com/courses/system-design-interview/scale-from-zero-to-millions-of-users","the classic growth path, step by step, from Alex Xu's System Design Interview"],["Vertical vs horizontal scaling (video)","https://www.youtube.com/watch?v=dvRFHG2-uYs","a short ByteByteGo comparison of the two"]]});

MORE({id:"hld.lb",
hook:{s:`<p>Four app servers sit behind a round-robin load balancer. Most requests take 5 ms, but report exports take 10 seconds. One unlucky server receives three exports in a row and its queue explodes while the others sit idle. Later a server loses its database connection but still answers <code>/health</code> with 200, so a quarter of all users see errors.</p>`,
 q:`How should a load balancer choose a server, and how can it tell that a server is really healthy?`,
 a:`what a load balancer does (spread load, health-check, remove bad servers), layer 4 versus layer 7, the main algorithms (round robin, weighted, least connections, hashing) and how to deploy and fail over without dropping requests.`},
lvn:["Spread and check","Pick the algorithm","Hashing with bounds"],
mcq:[["Your health check returns 200 whenever the process is running. What can still go wrong?",["Nothing; that is a full health check","A server that can't reach its database stays in rotation and fails real requests","The load balancer will remove healthy servers","TLS stops working"],1,"A useful health check exercises what requests need (a cheap query to the database, say), so a broken server is taken out of rotation. Be careful not to make it so deep that one shared dependency failing marks every server unhealthy at once."],
 ["Which algorithm sends the same user to the same server without the load balancer storing a table?",["Round robin","Least connections","Hashing the client IP or user ID (ideally with consistent hashing)","Random"],2,"Hashing a stable key picks the same server every time. Consistent hashing keeps most users in place when servers are added or removed."],
 ["What is connection draining?",["Closing all connections immediately on deploy","Stopping new requests to a server while letting its in-flight requests finish before it is shut down","Moving connections to another region","Compressing responses"],1,"During a deploy or scale-in, the load balancer stops sending new work to the server and waits (up to a timeout) for existing requests to complete, so no user sees a dropped request."],
 ["How do you stop the load balancer itself from being a single point of failure?",["Give it more CPU","Run it as a redundant pair or a managed multi-zone service, with DNS or anycast in front","Put it behind another single load balancer","Restart it nightly"],1,"Load balancers run in active-passive or active-active pairs (with a floating IP) or as a managed service spread over zones; across regions, DNS or anycast spreads traffic."],
 {k:"out",code:R`weights = {"a": 5, "b": 1, "c": 1}
current = {k: 0 for k in weights}
total = sum(weights.values())
picks = []
for _ in range(7):
    for k in weights:
        current[k] += weights[k]
    best = max(current, key=current.get)
    current[best] -= total
    picks.append(best)
print("".join(picks))`,a:"aabacaa",why:"This is nginx's smooth weighted round robin. Server a gets 5 of every 7 requests, as its weight says, but they are interleaved with b and c instead of arriving as a burst of five."},
 {k:"out",code:R`active = {"s1": 0, "s2": 0, "s3": 0}
events = [("start", "r1"), ("start", "r2"), ("start", "r3"),
          ("end", "r2"), ("start", "r4"), ("start", "r5")]
where = {}
for kind, req in events:
    if kind == "start":
        server = min(active, key=active.get)
        active[server] += 1
        where[req] = server
    else:
        active[where[req]] -= 1
print(where["r4"], where["r5"], active)`,a:"s2 s1 {'s1': 2, 's2': 1, 's3': 1}",why:"r1–r3 go to s1, s2, s3. When r2 ends, s2 has 0 active requests, so r4 goes there. Now all three have 1, and <code>min</code> takes the first in order: s1. Least connections follows the work still in progress, which is why it copes with uneven request costs."},
 {k:"val",q:"A server's recent health checks are below; the balancer takes a server out after 3 failures in a row. What is <code>in_rotation</code>?",code:R`results = [True, True, False, False, False]   # oldest first
fails = 3
in_rotation = not all(ok is False for ok in results[-fails:])`,a:"False",ev:"in_rotation",why:"The last three checks all failed, so the server is removed. Requiring several failures in a row stops one slow check from flapping a server in and out."},
 {k:"pick",q:"Which line needs a layer 7 (HTTP-aware) load balancer?",code:R`def choose_pool(conn):
    if conn.dst_port == 443:
        pool = "web"
    if conn.http_path.startswith("/api/"):
        pool = "api"
    return pool`,o:["line 2","line 3","line 4","line 6"],a:2,why:"Ports and IP addresses are visible at layer 4 (TCP). The URL path only exists inside the HTTP request, so routing on it needs a layer 7 balancer that terminates TLS and parses HTTP."}],
sum:`<p>A load balancer spreads requests over a pool of servers and health-checks them, taking failing ones out of rotation. <b>Layer 4</b> balancers route TCP connections by IP and port (fast, protocol-agnostic); <b>layer 7</b> balancers understand HTTP and can route by path or header, terminate TLS and retry. The algorithms to know: round robin, weighted round robin for uneven machines, least connections for uneven request costs, and (consistent) hashing when a key should stick to one server.</p><p>Operational details matter as much as the algorithm: health checks that test what requests really need, several failures before removal, connection draining on deploys, and redundancy for the balancer itself (pairs, managed multi-zone services, DNS or anycast across regions). Prefer stateless servers over sticky sessions.</p>`,
gl:[["load balancer","A component that spreads incoming requests across a pool of servers."],["health check","A periodic probe that decides whether a server should receive traffic."],["layer 4 balancing","Routing by IP address and port, without looking inside the request."],["layer 7 balancing","Routing by HTTP details such as path, header or cookie."],["least connections","Send each request to the server with the fewest requests in progress."],["weighted round robin","Round robin where bigger servers get proportionally more requests."],["connection draining","Letting in-flight requests finish before a server is removed."]],
exr:"xd4",
vbest:{y:"dBmxNsS3BGE",t:"Top 6 Load Balancing Algorithms Every Developer Should Know",c:"ByteByteGo",m:"5:18"},
vmore:[["What is a load balancer really about? (video)","https://www.youtube.com/watch?v=LQuuoHTyYz8","ByteByteGo on layer 4 vs layer 7 and where balancers sit"],["Reverse proxy vs API gateway vs load balancer (video)","https://www.youtube.com/watch?v=RqfaTIWc3LQ","three often-confused components, compared"]]});

MORE({id:"hld.caching",
hook:{s:`<p>Your product page runs six database queries and takes 120 ms. You put Redis in front and the median drops to 3 ms. A week later two complaints arrive: a price change took an hour to appear, and at midnight, when the cached homepage expired, four thousand requests hit the database at the same moment and it fell over.</p>`,
 q:`How do you add a cache that is fast, fresh enough, and doesn't collapse when a hot key expires?`,
 a:`cache-aside and the other read/write patterns, TTLs and invalidation (delete, don't update), eviction with LRU, and the classic failure modes: stampedes, hot keys, penetration and avalanches, with their fixes.`},
lvn:["Hit or miss","Patterns and TTLs","Stampedes and hot keys"],
mcq:[["In cache-aside, why do you <b>delete</b> the cache entry after writing the database, instead of writing the new value into the cache?",["Deleting is faster than writing","Two concurrent writers can set the cache in the opposite order to the database, leaving a stale value there until the TTL expires; deleting lets the next read load the truth","Redis can't overwrite keys","It saves memory"],1,"Updating both stores isn't atomic: writer A updates the DB, writer B updates the DB and the cache, then A's late cache write wins. Deleting avoids that race (a short TTL covers the rarer remaining one)."],
 ["What is the risk of a write-back (write-behind) cache?",["Reads become slower","Writes acknowledged by the cache can be lost if the cache node dies before flushing them to the database","It can't evict keys","It needs a CDN"],1,"Write-back gives very fast writes and merges repeated updates, but the database is behind. Use it where losing a few seconds of writes is acceptable (counters, metrics), not for payments."],
 ["Thousands of keys were loaded at startup with the same 1-hour TTL, and an hour later the database is swamped. What is the fix?",["A longer TTL","Add random jitter to TTLs so expirations spread out","Turn off the cache","Use LFU instead of LRU"],1,"This is a cache avalanche: everything expires together. Jittered TTLs (for example ±10%) spread the reloads over time."],
 ["One celebrity's profile key gets 200,000 reads per second, more than one Redis node can serve. What helps?",["Shorter TTLs","Replicate the hot key (several copies or read replicas) and add a small in-process cache on the app servers","Store it in the database only","Use write-through"],1,"A hot key overloads the single node that owns it. Copies of the key on several nodes or a local in-memory cache with a short TTL spread the load."],
 {k:"out",code:R`from collections import OrderedDict
cache, capacity, hits = OrderedDict(), 2, 0
for key in ["a", "b", "a", "c", "b", "a"]:
    if key in cache:
        hits += 1
        cache.move_to_end(key)          # now most recently used
    else:
        cache[key] = True
        if len(cache) > capacity:
            cache.popitem(last=False)   # evict least recently used
print(hits, list(cache))`,a:"1 ['b', 'a']",why:"Only the second <code>a</code> is a hit. <code>c</code> evicts <code>b</code> (least recent), then <code>b</code> evicts <code>a</code>, then <code>a</code> evicts <code>c</code>. A cache smaller than the working set thrashes like this, which is why you size it from the access pattern."},
 {k:"out",code:R`cache, db_reads = {}, 0

def get(key, now, ttl=10):
    global db_reads
    if key in cache and now - cache[key] < ttl:
        return "hit"
    db_reads += 1
    cache[key] = now
    return "miss"

print([get("home", t) for t in (0, 5, 10, 12, 25)], db_reads)`,a:"['miss', 'hit', 'miss', 'hit', 'miss'] 3",why:"The entry loaded at 0 is fresh until 10 (exclusive), so the read at 10 reloads it; that copy serves 12; by 25 it has expired again. Every miss is a database read: the TTL is the bound on how stale data can be."},
 {k:"val",q:"95% of reads hit a 1 ms cache; a miss costs the cache check plus a 40 ms database read. What is the average latency in ms?",code:R`hit_rate = 0.95
cache_ms, db_ms = 1, 40
avg_ms = hit_rate * cache_ms + (1 - hit_rate) * (cache_ms + db_ms)
answer = round(avg_ms, 1)`,a:["3.0","3"],ev:"answer",why:"0.95 × 1 + 0.05 × 41 = 0.95 + 2.05 = 3 ms. Even 5% misses dominate the average, which is why the hit rate matters so much: at 99% it would be 1.4 ms."},
 {k:"pick",q:"This is meant to be cache-aside. Which line should change?",code:R`def update_price(item_id, price):
    db.execute("UPDATE items SET price = ? WHERE id = ?", (price, item_id))
    cache.set("item:" + str(item_id), price)`,o:["line 1","line 2","line 3"],a:2,why:"Line 3 writes the value into the cache, which can race with another writer and leave a stale price. Cache-aside deletes the key (<code>cache.delete(...)</code>) and lets the next read load it from the database."}],
sum:`<p>A cache keeps hot data in fast memory. The default pattern is <b>cache-aside</b>: read the cache; on a miss, read the database and fill the cache with a TTL; on a write, update the database and <b>delete</b> the cached key. Alternatives are read-through, write-through (consistent, slower writes), write-back (fast, can lose data) and write-around. When the cache is full, an eviction policy such as <b>LRU</b> removes the least recently used keys.</p><p>Caches fail in predictable ways: <b>stampedes</b> when a hot key expires (coalesce requests so one loads, refresh early), <b>avalanches</b> when many keys expire together (jitter TTLs), <b>penetration</b> by keys that don't exist (cache the "not found", or use a Bloom filter), <b>hot keys</b> (replicate, local cache) and stale data (TTL plus invalidation). Cache what is read often and expensive to produce, and decide explicitly how stale it may be.</p>`,
gl:[["cache-aside","The application reads the cache, loads from the database on a miss and fills the cache; writes invalidate."],["TTL (time to live)","How long a cached entry stays valid before it must be reloaded."],["write-through","Every write goes to the cache and the database together."],["write-back","Writes go to the cache and are flushed to the database later."],["LRU eviction","When full, remove the entry that was used least recently."],["cache stampede","Many requests miss the same key at once and all hit the database."],["hit rate","The fraction of reads served from the cache."]],
exr:"xd5",
vbest:{y:"1NngTUYPdpI",t:"Caching in System Design Interviews w/ Meta Staff Engineer",c:"Hello Interview",m:"30:14"},
vmore:[["Core concepts: caching (article)","https://www.hellointerview.com/learn/system-design/core-concepts/caching","the written version: where to cache, patterns, eviction and failure modes"],["Redis deep dive (video)","https://www.youtube.com/watch?v=fmT5nlEkl3U","Hello Interview on the cache most designs use"]]});

MORE({id:"hld.cdn",
hook:{s:`<p>You ship a redesign with a new <code>style.css</code> under the same file name. Two days later users in Sydney still see the old layout, and users in London get the new HTML with the old CSS, so the page is broken. Meanwhile every product image is served from one origin server in Virginia, 250 ms away from half your users.</p>`,
 q:`How does a CDN decide what to serve from an edge near the user, and how do you get an update out to every edge?`,
 a:`how edge caching works (pull and push CDNs, cache keys, hit ratio, origin shielding), how <code>Cache-Control</code> headers and content-hashed file names control freshness, and what must never be cached at the edge.`},
lvn:["Edges near users","Headers and versions","Shields and hit ratio"],
mcq:[["Why do sites name assets like <code>app.3f9a1c.js</code> and cache them for a year?",["Shorter names load faster","When the content changes the name changes, so a new URL is fetched immediately and the old one can safely be cached forever","CDNs only accept hashed names","It hides the source code"],1,"A content hash in the name makes each version a different URL. No purge is needed: the HTML (cached briefly or revalidated) points at the new name."],
 ["A response has <code>Cache-Control: public, max-age=60, s-maxage=3600</code>. How long may the CDN keep it?",["60 seconds","3600 seconds","Forever","It may not cache it"],1,"<code>s-maxage</code> applies to shared caches such as CDNs and overrides <code>max-age</code> there; browsers still use <code>max-age</code> (60 s)."],
 ["What does origin shielding do?",["Encrypts traffic to the origin","Puts one mid-tier cache in front of the origin, so a miss at many edges becomes a single fetch from the origin","Blocks bots","Compresses images"],1,"Without a shield, a new file can be fetched once per edge location (hundreds of times). The shield collapses those misses, protecting the origin during releases."],
 ["Which response must not be cached by a CDN?",["A product photo","A JavaScript bundle with a hashed name","A logged-in user's account page","A font file"],2,"Shared caches serve the same bytes to everyone. Personal pages need <code>Cache-Control: private</code> or <code>no-store</code>, or one user may see another's data."],
 {k:"out",code:R`latency = {"eu": {"lon": 10, "fra": 15}, "us": {"nyc": 12, "lon": 80}}
seen, origin = set(), 0
requests = [("eu", "/a.jpg"), ("eu", "/a.jpg"), ("us", "/a.jpg"),
            ("us", "/b.jpg"), ("us", "/a.jpg")]
for region, path in requests:
    edge = min(latency[region], key=latency[region].get)
    if (edge, path) not in seen:
        seen.add((edge, path))
        origin += 1
print(origin, "origin fetches,", len(requests) - origin, "hits")`,a:"3 origin fetches, 2 hits",why:"EU users go to London, US users to New York. Each edge has its own cache, so <code>/a.jpg</code> is fetched once by London and once by New York, plus <code>/b.jpg</code> once. More edges means more first misses, which is what a shield reduces."},
 {k:"out",code:R`header = "public, max-age=60, s-maxage=600"
d = {}
for part in header.split(","):
    name, _, value = part.strip().partition("=")
    d[name] = value
print(d.get("s-maxage", d.get("max-age")), "private" in d)`,a:"600 False",why:"Directives are comma-separated, some with values. A CDN uses <code>s-maxage</code> when present (600 s) and would refuse to store the response if <code>private</code> were there."},
 {k:"val",q:"A CDN receives 50,000 requests per second with a 95% hit ratio. How many requests per second reach the origin?",code:R`requests_per_s = 50_000
hit_ratio = 0.95
origin_rps = requests_per_s * (1 - hit_ratio)
answer = round(origin_rps)`,a:"2500",ev:"answer",why:"Only misses go to the origin: 5% of 50,000. Raising the hit ratio to 99% would cut the origin's load to 500/s, which is why cache keys and TTLs are worth tuning."},
 {k:"pick",q:"Which entry in this header table is a bug?",code:R`headers = {
    "/index.html":            "no-cache",
    "/assets/app.3f9a1c.js":  "public, max-age=31536000, immutable",
    "/api/me":                "public, max-age=300",
    "/api/products?page=1":   "public, max-age=60",
}`,o:["/index.html","/assets/app.3f9a1c.js","/api/me","/api/products?page=1"],a:2,why:"<code>/api/me</code> returns the logged-in user's own data but is marked <code>public</code>, so a CDN may cache it and serve it to other users. It should be <code>private, no-store</code>. The others are the standard pattern."}],
sum:`<p>A CDN caches content at edge locations close to users: lower latency, less load on your origin, and protection against traffic spikes and DDoS. A <b>pull</b> CDN fetches from the origin on the first miss and caches by URL (the cache key); a <b>push</b> CDN is uploaded to in advance, which suits large media. Each edge has its own cache, so a <b>shield</b> tier in front of the origin turns many edge misses into one fetch.</p><p>Freshness is controlled by headers: <code>max-age</code> for browsers, <code>s-maxage</code> for shared caches, <code>private</code>/<code>no-store</code> for personal data. The reliable update strategy is <b>content-hashed file names</b> cached "forever", with the HTML revalidated or cached briefly; purges are for emergencies. Watch the hit ratio: every extra query parameter or header in the cache key splits the cache.</p>`,
gl:[["CDN","A network of edge servers that cache content close to users."],["edge location","A CDN data centre near users where content is cached."],["origin","Your own server that holds the original content."],["cache key","What identifies a cached object, usually the URL plus selected headers."],["Cache-Control","The HTTP header that says who may cache a response and for how long."],["origin shield","A mid-tier cache that edges ask before the origin, so the origin sees fewer misses."],["hit ratio","The share of requests served from the cache."]],
exr:"xd6",
vbest:{y:"RI9np1LWzqw",t:"What Is A CDN? How Does It Work?",c:"ByteByteGo",m:"4:24"},
vmore:[["Cache systems every developer should know (video)","https://www.youtube.com/watch?v=dGAgxozNWFE","ByteByteGo on every caching layer, from browser and CDN to database"],["Scale from zero to millions of users (book chapter)","https://bytebytego.com/courses/system-design-interview/scale-from-zero-to-millions-of-users","where the CDN fits as a system grows, with its main considerations"]]});

MORE({id:"hld.sqlnosql",
hook:{s:`<p>A startup picks MongoDB "because it scales". A year later finance needs a report joining orders, refunds and customers, and the wallet feature occasionally debits one account without crediting the other. Down the hall, another team writes two billion sensor readings a day into Postgres and the write load is melting it.</p>`,
 q:`How do you choose between a relational database and the NoSQL families, and what do you give up with each?`,
 a:`what relational databases give you (schemas, joins, ACID transactions), the NoSQL families (key-value, document, wide-column, graph) and their sweet spots, and the rule that decides: access patterns, consistency needs and scale, not fashion.`},
lvn:["Tables or families","Match the access pattern","Model per query"],
mcq:[["The key query is \"friends of friends who like this band\". Which kind of database fits best?",["Key-value","Graph","Wide-column","Time-series"],1,"Multi-hop relationship traversals are what graph databases (Neo4j and others) are built for. In SQL they become chains of self-joins; in key-value stores, many round trips."],
 ["Two billion sensor readings a day, always written by device and read back by device and time range. Which fits best?",["A single relational table","A wide-column store partitioned by device (and day), sorted by time","A graph database","A document store with one document per device"],1,"Wide-column stores (Cassandra, Bigtable) take huge write volumes spread across partitions, and a sort key makes \"device X between t1 and t2\" one sequential read."],
 ["Which is a good reason to choose a NoSQL store?",["\"The schema might change one day\"","\"NoSQL is faster\"","You need hundreds of thousands of simple key lookups and writes per second, and you know the access patterns","You need ad-hoc reports with joins"],2,"Schemas change in SQL too (migrations, JSON columns). NoSQL pays off when access patterns are simple and known and scale or availability needs exceed one relational primary."],
 ["You write to a Cassandra table with consistency ONE and immediately read with ONE from another replica. What can happen?",["The read always sees the write","The read may return the old value: the replicas converge later (eventual consistency)","The write is rejected","The read blocks until all replicas agree"],1,"Many NoSQL stores trade consistency for availability and latency by default. Use quorum reads and writes (R + W &gt; N) when you need to read your own writes."],
 {k:"out",code:R`users = [{"id": 1, "name": "Ann"}, {"id": 2, "name": "Bo"}]
posts = [{"user_id": 1, "title": "Hi"}, {"user_id": 1, "title": "Again"}]
by_user = {}
for p in posts:
    by_user.setdefault(p["user_id"], []).append(p["title"])
docs = [{"name": u["name"], "posts": by_user.get(u["id"], [])} for u in users]
print(docs[0]["posts"], docs[1]["posts"])`,a:"['Hi', 'Again'] []",why:"This is the document model: embed what is read together (a user with their posts) so one read returns it all, with no join. The cost: data shared between documents must be copied and kept in sync."},
 {k:"out",code:R`accounts = {"a": 100, "b": 50}
def transfer(src, dst, amount):
    snapshot = dict(accounts)
    try:
        accounts[src] -= amount
        if accounts[src] < 0: raise ValueError("insufficient funds")
        accounts[dst] += amount
    except (ValueError, KeyError):
        accounts.clear(); accounts.update(snapshot)   # roll back
        return False
    return True
print(transfer("a", "b", 30), transfer("a", "c", 10), transfer("b", "a", 500), accounts)`,a:"True False False {'a': 70, 'b': 80}",why:"The second transfer debits <code>a</code> and then fails on the unknown account <code>c</code>; the third overdraws <code>b</code>. Both are rolled back, so the balances only reflect the first transfer. That all-or-nothing behaviour is what ACID transactions give you, and why money belongs in a database that has them."},
 {k:"val",q:"Orders copy the customer's email so reads need no join. How many rows does this one email change rewrite?",code:R`orders = [{"user": "u1", "email": "a@x"}, {"user": "u2", "email": "b@x"},
          {"user": "u1", "email": "a@x"}]
touched = 0
for o in orders:
    if o["user"] == "u1":
        o["email"] = "new@x"
        touched += 1`,a:"2",ev:"touched",why:"Denormalising makes reads cheap and writes expensive: every copy has to be updated (write amplification), and a crash halfway leaves copies disagreeing."},
 {k:"pick",q:"This store has no joins. Which line turns one page view into N + 1 round trips?",code:R`orders = db.find_orders(customer="c1")
for o in orders:
    o["user"] = db.get_user(o["user_id"])
render(orders)`,o:["line 1","line 2","line 3","line 4"],a:2,why:"One query for the orders, then one per order for its user. Batch it instead: collect the distinct user IDs and fetch them in one call (an application-side join), or denormalise the fields you show."}],
sum:`<p>Relational databases (PostgreSQL, MySQL) give you schemas, constraints, joins, flexible queries and ACID transactions; they are the default for most business data and scale reads with replicas. NoSQL families trade some of that for scale or flexibility: <b>key-value</b> (Redis, DynamoDB) for fast lookups by key, <b>document</b> (MongoDB) for self-contained JSON entities, <b>wide-column</b> (Cassandra, Bigtable) for huge write volumes queried by partition and sort key, and <b>graph</b> for relationship traversals.</p><p>Choose from the access patterns: complex queries, joins and money → relational; simple known lookups at massive scale → key-value or wide-column, with tables designed per query and data denormalised; relationships → graph. Know the costs: no joins (batch your lookups), copies to keep in sync, and often eventual consistency by default. Many real systems use several stores side by side.</p>`,
gl:[["ACID","Atomicity, consistency, isolation, durability: the guarantees of a database transaction."],["schema","The declared structure of the data: tables, columns, types and constraints."],["key-value store","A database that stores and fetches values by key, very fast and simple."],["document store","A database that stores self-contained JSON-like documents."],["wide-column store","A database where rows live in partitions found by a partition key and sorted by a clustering key."],["denormalisation","Copying data into several places so reads need no join."],["eventual consistency","Replicas may disagree for a while but converge if writes stop."]],
exr:"xd7",
vbest:{y:"kkeFE6iRfMM",t:"How To Choose The Right Database?",c:"ByteByteGo",m:"6:58"},
vmore:[["How to choose the right database (guide)","https://bytebytego.com/guides/how-to-choose-the-right-database/","ByteByteGo's one-page map of database types and their use cases"]]});

MORE({id:"hld.datamodel",
hook:{s:`<p>You model a chat app as a tidy normalised schema: users, chats, memberships, messages. Then the product team says the main screen is "the last 50 messages of a chat, newest first", loaded 200,000 times a second, and every chat in the list shows an unread count. Your schema answers both with a sort over millions of rows and a <code>COUNT(*)</code> per chat, on every screen load.</p>`,
 q:`How do you design the data so the queries the product really runs are cheap?`,
 a:`data modelling starts from access patterns: list the queries and their frequency, then choose entities, primary, partition and sort keys, indexes, and deliberate denormalisation with a plan to keep the copies in sync.`},
lvn:["Queries first","Keys and indexes","Denormalise on purpose"],
mcq:[["What is the first step in modelling data for a system design?",["Pick the database","Draw the entity-relationship diagram in full","List the main queries (access patterns): who reads what, how often, sorted how","Add indexes on every column"],2,"The queries decide the keys, the indexes and even the kind of database. A model that is elegant but makes the hottest query a scan is a bad model."],
 ["Messages are read as \"the newest N in a chat\". Which keys fit?",["Partition by message ID","Partition by chat ID, sort by time (or a time-ordered message ID)","Partition by sender","Partition by day for all chats"],1,"All messages of a chat live together and are already in order, so the screen is one range read. Partitioning by message ID would scatter a chat over every node."],
 ["Why keep a <code>like_count</code> column on posts instead of counting likes when reading?",["SQL can't count","The count is read on every view; storing it turns a COUNT over many rows into one field read, at the cost of keeping it in sync on each like","It saves disk space","It prevents duplicate likes"],1,"That is denormalisation: pay on writes (update the counter in the same transaction, or asynchronously) to make the hot read cheap."],
 ["Followers are stored partitioned by the followed user's ID. What goes wrong with a celebrity who has 100 million followers?",["Nothing","One partition becomes huge and hot; split it (for example by adding a bucket number to the key) or handle celebrities specially","Their posts can't be read","IDs run out"],1,"Hot partitions come from skewed keys. Splitting a big key into sub-partitions spreads the load at the cost of reading several partitions for that key."],
 {k:"out",code:R`keys = ["MSG#9", "MSG#10", "MSG#100"]
print(sorted(keys))
padded = ["MSG#%05d" % int(k.split("#")[1]) for k in keys]
print(sorted(padded)[-1])`,a:"['MSG#10', 'MSG#100', 'MSG#9']\nMSG#00100",why:"Sort keys are usually compared as strings, and \"9\" &gt; \"1\". Zero-padding numbers (or using ISO dates) makes string order match numeric order, so \"newest first\" really is newest first."},
 {k:"out",code:R`items = [("USER#1", "PROFILE"), ("USER#1", "ORDER#2024-05-02"),
         ("USER#1", "ORDER#2024-04-30"), ("USER#2", "ORDER#2024-05-01")]
hits = sorted(sk for pk, sk in items if pk == "USER#1" and sk.startswith("ORDER#"))
print(hits[-1], len(hits))`,a:"ORDER#2024-05-02 2",why:"In a single-table design, one partition (<code>USER#1</code>) holds the profile and the orders; the sort-key prefix selects the orders and ISO dates sort in time order. \"A user's latest order\" is one partition read."},
 {k:"val",q:"Posts are modelled for a key-value store that only has <code>get</code>. How many lookups does showing Ann's 3 newest posts take?",code:R`store = {"timeline:ann": [7, 5, 2, 1],
         "post:7": "g", "post:5": "e", "post:2": "b", "post:1": "a"}
lookups = 0

def get(key):
    global lookups
    lookups += 1
    return store[key]

texts = [get("post:%d" % i) for i in get("timeline:ann")[:3]]`,a:"4",ev:"lookups",why:"One lookup for the timeline (post IDs kept newest first), then one per post. The model was built for this query: no scanning or sorting at read time. Storing the texts in the timeline would make it 1 lookup, at the price of copies."},
 {k:"val",q:"Readings are partitioned by <code>(device, day)</code>. A dashboard shows one device's last 3 hours. At most how many partitions does it read?",code:R`DAY = 86_400

def partition_key(device, ts):
    return (device, ts // DAY)`,a:"2",why:"Three hours fit inside one day unless the window crosses midnight, so at most 2 partitions. Partitioning by device and time bucket keeps partitions bounded and range queries cheap."}],
sum:`<p>Model data from the <b>access patterns</b>: list the queries the product runs, how often and how they are sorted, then design keys so each hot query is a single lookup or range scan. In distributed stores the <b>partition key</b> decides where data lives (spread the load, keep what is read together in one place) and the <b>sort key</b> orders it within the partition (chat ID + time). Add indexes for what you filter or sort by.</p><p><b>Denormalise</b> deliberately when reads dominate: counters, copied fields, precomputed timelines. Every copy needs an owner and a sync mechanism (the same transaction, or events), and skewed keys (celebrities, big tenants) need splitting. Small details matter: time-ordered IDs, zero-padded or ISO sort keys, and composite keys that enforce uniqueness.</p>`,
gl:[["access pattern","A query the application runs, with its filter, sort order and frequency."],["primary key","The value that uniquely identifies a row or item."],["partition key","The part of the key that decides which node or partition stores the item."],["sort key","The part of the key that orders items within a partition."],["secondary index","An extra structure that finds rows by a column other than the primary key."],["single-table design","Storing several entity types in one NoSQL table, grouped by partition key."],["hot partition","A partition that gets a disproportionate share of the traffic."]],
exr:"xd8",
vbest:{y:"TUcPS6dsWx4",t:"Data Modeling in System Design Interviews w/ Meta Staff Engineer",c:"Hello Interview",m:"30:35"},
vmore:[["Core concepts: data modeling (article)","https://www.hellointerview.com/learn/system-design/core-concepts/data-modeling","the written version, with examples of schemas for common interview questions"],["Core concepts: database indexing (article)","https://www.hellointerview.com/learn/system-design/core-concepts/db-indexing","B-trees, LSM trees, composite and specialised indexes"]]});

MORE({id:"hld.sharding",
hook:{s:`<p>Your orders table has reached 5 TB and 40,000 writes per second, more than any single primary can take. You split it over 8 machines by <code>hash(order_id) % 8</code>. Now "show my orders" has to ask all 8 machines and merge the results, and when you add a ninth machine, almost 90% of the rows have to move.</p>`,
 q:`How do you split data across machines so the common queries stay on one machine and growing the cluster doesn't mean moving everything?`,
 a:`partitioning strategies (hash, range, directory), choosing a shard key from the access pattern, the costs (fan-out queries, hot shards, cross-shard transactions, global uniqueness) and resharding with logical shards or consistent hashing.`},
lvn:["Split the data","Choose the shard key","Reshard and rebalance"],
mcq:[["When should you shard a relational database?",["As soon as you have more than one table","When writes or data size outgrow one primary, after caching, read replicas and a bigger machine are no longer enough","Whenever reads are slow","Before launch, just in case"],1,"Sharding adds lasting complexity (routing, fan-out, cross-shard transactions). Caches and replicas fix read load; sharding is for write throughput and storage that one node can't hold."],
 ["What is usually the best shard key for a multi-tenant SaaS product?",["A random UUID per row","The tenant (customer) ID, with very large tenants split further","The creation date","The user's country"],1,"Almost every query is scoped to one tenant, so it stays on one shard and tenants are isolated. The risk is a huge tenant becoming a hot shard; give it its own shard or sub-split it."],
 ["Why pre-split into many logical shards (say 1,024) mapped onto a few physical nodes?",["It makes queries faster","Adding a node means moving a few whole logical shards to it, instead of rehashing every key","It removes the need for backups","Logical shards don't need a shard key"],1,"The key → logical shard mapping never changes. Only the logical shard → node table changes, and only the moved shards' data travels."],
 ["Users are sharded by user ID, but emails must be unique across all users. How?",["Check every shard on each sign-up","Keep a separate lookup table keyed (and sharded) by email that maps to the user ID; insert there first","Uniqueness isn't possible after sharding","Use the email as the user ID"],1,"A global secondary index (a table keyed by email) makes the uniqueness check a single-shard operation. The cost is a second write that must be kept consistent with the user row."],
 {k:"out",code:R`import hashlib

def h(key):
    return int(hashlib.md5(key.encode()).hexdigest()[:8], 16)

keys = ["user%d" % i for i in range(1000)]
moved = sum(h(k) % 8 != h(k) % 9 for k in keys)
print(round(moved / len(keys), 1))`,a:"0.9",why:"With <code>hash % N</code>, going from 8 to 9 shards keeps a key in place only if both remainders match, which happens for about 1 key in 9. So roughly 90% of the data moves: the reason to use logical shards or consistent hashing."},
 {k:"out",code:R`import bisect
bounds = ["", "g", "n", "t"]          # lower bounds of shards 0..3
for name in ["alice", "Grace", "zoe", "nina"]:
    print(name, bisect.bisect_right(bounds, name.lower()) - 1)`,a:"alice 0\nGrace 1\nzoe 3\nnina 2",why:"Range sharding finds the last lower bound that is ≤ the key. Ranges keep neighbouring keys together (good for range scans) but can get hot if many keys share a range."},
 {k:"val",q:"Range sharding by first letter: <code>skew</code> is the busiest shard's count ÷ the average. What is it?",code:R`requests = ["s1", "s2", "s3", "s4", "a1", "m1"]
counts = [0, 0, 0]
for k in requests:
    shard = 0 if k < "h" else 1 if k < "p" else 2
    counts[shard] += 1
skew = max(counts) / (len(requests) / 3)`,a:"2.0",ev:"skew",why:"Shard 2 gets 4 of 6 requests against an average of 2, so it works twice as hard as it should. Hashing the key spreads such clusters evenly (and gives up range scans)."},
 {k:"pick",q:"Orders are sharded by <code>user_id</code>. Which query has to go to every shard?",code:R`db.query("SELECT * FROM orders WHERE user_id = ?", uid)
db.query("SELECT * FROM orders WHERE id = ? AND user_id = ?", oid, uid)
db.query("SELECT * FROM orders WHERE created_at > ?", yesterday)`,o:["line 1","line 2","line 3"],a:2,why:"Only queries that include the shard key can be routed to one shard. \"All orders since yesterday\" must scatter to every shard and gather the results, which is fine for a nightly report but not for a hot path."}],
sum:`<p>Sharding splits one dataset across machines so writes and storage can grow beyond one node. <b>Hash</b> partitioning spreads keys evenly but loses range scans; <b>range</b> partitioning keeps ranges together but risks hot shards (always for time-ordered keys); a <b>directory</b> maps keys to shards explicitly at the cost of a lookup. The <b>shard key</b> should be in your most common queries and spread load well: user ID, tenant ID, chat ID.</p><p>The costs are real: queries without the shard key fan out to every shard, cross-shard transactions and joins are hard, global constraints need their own index, and skewed keys make hot shards. Plan for growth: <code>hash % N</code> moves almost everything when N changes, so use many logical shards mapped to nodes, or consistent hashing. Shard only after caching, replicas and bigger machines stop being enough.</p>`,
gl:[["shard","One partition of a dataset, stored on its own node or group of nodes."],["shard key","The field whose value decides which shard holds a row."],["hash partitioning","Assigning keys to shards by a hash of the key."],["range partitioning","Assigning contiguous key ranges to shards."],["scatter-gather","Sending a query to many shards and merging the results."],["hot shard","A shard that receives far more traffic than the others."],["resharding","Moving data when the number or layout of shards changes."],["logical shard","A fixed bucket of keys that can be moved between physical nodes as a unit."]],
exr:"xd9",
vbest:{y:"L521gizea4s",t:"Sharding in System Design Interviews w/ Meta Staff Engineer",c:"Hello Interview",m:"30:34"},
vmore:[["Core concepts: sharding (article)","https://www.hellointerview.com/learn/system-design/core-concepts/sharding","shard keys, strategies and their pitfalls, written out"],["Core concepts: consistent hashing (article)","https://www.hellointerview.com/learn/system-design/core-concepts/consistent-hashing","how to add nodes without moving most of the data"]]});

MORE({id:"hld.replication",
hook:{s:`<p>A user changes their display name, the page reloads, and the old name is back. They change it again: same thing. Ten seconds later both changes appear at once. The database has one leader that takes writes and three read replicas, and reads are sent to the replicas.</p>`,
 q:`Why does a copy of the data show old values, and how do you keep the speed of replicas without confusing users or losing writes when the leader dies?`,
 a:`leader-follower replication, synchronous versus asynchronous copying and what each risks, replication lag and read-your-writes, failover and split brain, and where multi-leader and leaderless replication fit.`},
lvn:["Copies and leaders","Lag and freshness","Fail over safely"],
mcq:[["With asynchronous replication, the leader crashes and a follower is promoted. What can be lost?",["Nothing","Writes the old leader had acknowledged but not yet sent to that follower","Only reads","The schema"],1,"Asynchronous replication acknowledges before followers have the write. Promoting a lagging follower silently drops those writes, which is why failover picks the most up-to-date follower and why some systems replicate synchronously to at least one node."],
 ["What is semi-synchronous replication?",["Replicating every other write","The leader waits for at least one follower to confirm each write; the others catch up asynchronously","Replicating only at night","Reads and writes both go to followers"],1,"It bounds data loss (one follower always has every acknowledged write) without paying the latency of waiting for all followers."],
 ["How do systems prevent split brain, two nodes both acting as leader?",["Restart both","Require a majority (quorum) to elect a leader and fence the old one, for example with increasing epoch numbers that storage rejects if stale","Give the leader a bigger machine","Use a load balancer"],1,"Only one side of a network partition can hold a majority. Fencing tokens or epochs make sure a deposed leader that wakes up can't keep writing."],
 ["Two regions accept writes to the same record at the same time (multi-leader). With last-write-wins, what happens?",["Both updates are merged","One update is silently discarded","The database refuses both","The record is duplicated"],1,"Last-write-wins keeps the write with the later timestamp and drops the other. Alternatives: avoid conflicts by routing each record to a home region, or merge with application logic or CRDTs."],
 {k:"out",code:R`log = [("name", "Ann"), ("name", "Annie")]
replica_applied = 1            # this replica has applied only the first entry

def read(upto, key):
    value = None
    for k, v in log[:upto]:
        if k == key:
            value = v
    return value

print(read(len(log), "name"), read(replica_applied, "name"))`,a:"Annie Ann",why:"The leader has applied both entries; the lagging replica has applied one. Replicas apply the same log in the same order, just later: that delay is replication lag, and it is why a read right after a write can look like the write was lost."},
 {k:"out",code:R`lag = 5
last_write, routes = {}, []
events = [(0, "ann", "write"), (2, "ann", "read"), (3, "bo", "read"), (9, "ann", "read")]
for t, user, kind in events:
    if kind == "write":
        last_write[user] = t
    else:
        recent = user in last_write and t - last_write[user] < lag
        routes.append("leader" if recent else "replica")
print(routes)`,a:"['leader', 'replica', 'replica']",why:"Read-your-writes: for a short window after a user's own write (longer than the usual lag), send that user's reads to the leader. Other users, and Ann after the window, read from replicas."},
 {k:"val",q:"The dead leader had written up to log entry 120. The most up-to-date follower is promoted. How many entries are lost?",code:R`leader_end = 120
followers = {"f1": 117, "f2": 119, "f3": 112}
new_leader = max(followers, key=followers.get)
lost = leader_end - followers[new_leader]`,a:"1",ev:"lost",why:"f2 has applied up to 119, the most of any follower, so promoting it loses only entry 120. Promoting f3 would have lost 8 entries."},
 {k:"val",q:"In <code>\"semi-sync\"</code> mode the leader crashes right after acknowledging the write. How many followers hold the write?",code:R`def write(leader, followers, key, value, mode):
    leader[key] = value
    if mode == "sync":
        for f in followers:
            f[key] = value
    elif mode == "semi-sync":
        followers[0][key] = value
    return "ack"`,a:"1",why:"Semi-synchronous replication waits for one follower before acknowledging, so exactly one follower is guaranteed to have it (the rest catch up later). Promote that one and nothing acknowledged is lost."}],
sum:`<p>Replication keeps copies of the data on several nodes for availability, durability and read scaling. In <b>leader-follower</b> replication all writes go to the leader, which streams its log to followers; followers serve reads, so replicas scale reads but not writes. <b>Synchronous</b> replication waits for followers (no loss on failover, slower writes); <b>asynchronous</b> is fast but can lose the latest writes; <b>semi-synchronous</b> waits for one follower.</p><p>Asynchronous followers lag, so reads can be stale: fix it where it matters with <b>read-your-writes</b> (read from the leader for a while after a user's write, or wait for a replica that has reached the write's log position). Failover must pick the most up-to-date follower, need a majority to avoid <b>split brain</b>, and fence the old leader. Multi-leader and leaderless (quorum) designs accept writes in several places and must resolve conflicts.</p>`,
gl:[["leader (primary)","The node that accepts writes and streams them to the others."],["follower (replica)","A node that applies the leader's log and can serve reads."],["replication lag","How far a follower is behind the leader."],["synchronous replication","The leader waits for followers to confirm before acknowledging a write."],["read-your-writes","A guarantee that a user always sees their own recent writes."],["failover","Promoting a follower to leader when the leader fails."],["split brain","Two nodes both acting as leader at the same time."],["quorum","A minimum number of nodes (often a majority) that must agree."]],
exr:"xd10",
vbest:{y:"mBUCF1WGI_I",t:"Distributed Systems 5.1: Replication",c:"Martin Kleppmann",m:"25:21"},
vmore:[["Distributed Systems lecture notes (Cambridge)","https://www.cl.cam.ac.uk/teaching/2122/ConcDisSys/dist-sys-notes.pdf","the free notes that go with the whole lecture series"],["Designing Data-Intensive Applications","https://dataintensive.net/","his book; chapter 5 is the standard reference on replication"]]});

MORE({id:"hld.consistenthash",
hook:{s:`<p>Your cache tier has 10 memcached servers and you route each key with <code>hash(key) % 10</code>. Before a big sale you add an eleventh server for extra capacity. The cache hit rate drops from 95% to about 10%, because almost every key now maps to a different server, and the database behind the cache falls over.</p>`,
 q:`How can you spread keys over servers so that adding or removing a server moves only a small share of them?`,
 a:`consistent hashing: servers and keys on a hash ring, each key owned by the next server clockwise, so a change moves only about 1/N of the keys; virtual nodes to even out the load; and replicas on the next distinct servers.`},
lvn:["The ring","Add and remove nodes","Virtual nodes, replicas"],
mcq:[["Why is <code>hash(key) % N</code> a problem for a cache cluster?",["It is slow to compute","When N changes, almost every key maps to a different server, so nearly all lookups miss at once","It can't handle string keys","It needs a coordinator"],1,"Going from N to N + 1 servers keeps a key in place only about 1 time in N + 1. For a cache, that is a near-total flush, and the database takes the whole load."],
 ["With virtual nodes, how do you give a server with twice the memory twice the keys?",["Give it a longer name","Give it twice as many virtual nodes on the ring","Put it first in the list","You can't"],1,"Each virtual node owns an arc of the ring; more points means more arcs and a proportionally larger share of keys."],
 ["How does a ring-based store place 3 replicas of a key?",["On 3 random servers","On the next 3 distinct physical servers clockwise from the key, skipping extra virtual nodes of a server already chosen","All on the owner","On the 3 servers with the most free space"],1,"Walking clockwise gives every client the same replica list without a lookup table. Skipping repeated physical servers matters: two vnodes of one machine are not two replicas."],
 ["A server leaves the ring. Which keys change owner?",["All keys","Only the keys that server owned; they move to the next server clockwise","Half the keys","Keys on the opposite side of the ring"],1,"Everyone else's arcs are untouched. With virtual nodes the departing server's keys are spread over many successors instead of all landing on one."],
 {k:"out",code:R`import bisect
ring = [(10, "A"), (40, "B"), (75, "C")]      # (position, server) on a ring of 0..99
positions = [p for p, _ in ring]

def owner(h):
    i = bisect.bisect_left(positions, h)
    return ring[i % len(ring)][1]

print([owner(h) for h in (5, 10, 41, 80)])`,a:"['A', 'A', 'C', 'A']",why:"A key goes to the first server at a position ≥ its hash: 5 and 10 → A (at 10), 41 → C (at 75). 80 is past the last server, so the index wraps to the start of the ring: A."},
 {k:"out",code:R`import bisect

def owner(ring, h):
    pos = sorted(ring)
    return ring[pos[bisect.bisect_left(pos, h) % len(pos)]]

ring = {10: "A", 40: "B", 75: "C"}
keys = [5, 20, 35, 50, 90]
before = [owner(ring, k) for k in keys]
del ring[40]
after = [owner(ring, k) for k in keys]
print(sum(b != a for b, a in zip(before, after)), after)`,a:"2 ['A', 'C', 'C', 'C', 'A']",why:"Only B's keys (20 and 35) move, to the next server clockwise, C. Keys owned by A and C stay put. With <code>% N</code> most of the five would have moved."},
 {k:"val",q:"Four servers with 100 virtual nodes each; a fifth is added. What is <code>moved</code>, the fraction of 2,000 keys that change server?",code:R`import bisect, hashlib
def h(s):
    return int(hashlib.md5(s.encode()).hexdigest()[:8], 16)
def ring(nodes, v=100):
    return sorted((h(n + "#" + str(i)), n) for n in nodes for i in range(v))
def owner(r, key):
    i = bisect.bisect_left(r, (h(key), ""))
    return r[i % len(r)][1]
keys = ["k%d" % i for i in range(2000)]
r4, r5 = ring("ABCD"), ring("ABCDE")
moved = round(sum(owner(r4, k) != owner(r5, k) for k in keys) / len(keys), 1)`,a:"0.2",ev:"moved",why:"The new server takes about 1/5 of the ring, so about 20% of the keys move, all of them to E. That's the minimum possible: E has to own its fair share."},
 {k:"pick",q:"Every app server builds this ring itself to route cache keys. Which line breaks routing in production?",code:R`import bisect

def h(s):
    return hash(s) % 2**32

def owner(points, key):
    i = bisect.bisect_left(points, (h(key), ""))
    return points[i % len(points)][1]`,o:["line 4","line 7","line 8"],a:0,why:"Python randomises <code>hash()</code> of strings per process, so each app server would build a different ring and send the same key to different cache servers. Use a stable hash such as MD5 or SHA-1."}],
sum:`<p>With <code>hash(key) % N</code>, changing N remaps almost every key, which flushes caches and forces mass data movement. <b>Consistent hashing</b> puts servers and keys on the same hash ring; each key belongs to the first server clockwise from it. Adding or removing a server moves only the keys on its arcs, about 1/N of them, and the rest stay where they are.</p><p>One point per server gives uneven arcs, so each server gets many <b>virtual nodes</b>; more vnodes for bigger machines gives weighted shares. Replicas go on the next distinct physical servers clockwise. Use a stable hash (not Python's <code>hash()</code>). You'll find the idea in Dynamo, Cassandra, memcached clients, CDNs and load balancers; rendezvous hashing and jump hash are alternatives.</p>`,
gl:[["hash ring","The hash space bent into a circle, with servers and keys placed on it."],["consistent hashing","Assigning each key to the next server clockwise on a hash ring, so membership changes move few keys."],["virtual node (vnode)","One of many ring positions owned by the same physical server."],["successor","The next server clockwise from a key or node."],["rebalancing","Moving keys when servers join or leave."],["replication factor","How many distinct servers store each key."]],
exr:"xd11",
vbest:{y:"UF9Iqmg94tk",t:"Consistent Hashing | Algorithms You Should Know #1",c:"ByteByteGo",m:"8:04"},
vmore:[["Design consistent hashing (book chapter)","https://bytebytego.com/courses/system-design-interview/design-consistent-hashing","the chapter from Alex Xu's System Design Interview, with the ring, virtual nodes and affected keys drawn step by step"]]});

MORE({id:"hld.cap",
hook:{s:`<p>A bank keeps balances replicated between London and Frankfurt. The fibre between the two sites is cut for twenty minutes. A customer with £100 tries to withdraw £80 at a London cash machine and, at the same moment, £80 in Frankfurt. Each site can see only its own copy of the balance.</p>`,
 q:`While the two sites can't talk, should each keep serving requests or refuse them, and what does that choice cost even when the network is fine?`,
 a:`the CAP theorem stated correctly (during a network partition, choose consistency or availability), PACELC (otherwise, choose latency or consistency), quorums that tune the trade-off, and how to decide per feature rather than per system.`},
lvn:["Choose under partition","CP, AP and PACELC","Quorums and conflicts"],
mcq:[["Which is the correct statement of CAP?",["Pick any two of consistency, availability and partition tolerance","When the network partitions, a distributed system must choose between consistency (refuse or wait) and availability (answer, possibly with stale data)","Consistent systems are never available","CAP only applies to SQL databases"],1,"Partitions happen whether you like it or not, so \"CA\" isn't a real option for a distributed system. The choice is what to do while one is happening."],
 ["Which feature should favour availability (AP) with merging later?",["Deducting a bank balance","Selling the last seat on a flight","Adding items to a shopping cart","Electing a leader"],2,"Amazon's Dynamo kept carts writable during failures and merged versions afterwards; at worst a deleted item reappears. Money, seats and leadership need one agreed answer, so they choose consistency."],
 ["What does PACELC add to CAP?",["A third kind of partition","Even with no partition (Else), you trade Latency against Consistency, for example by waiting for remote replicas on every write","That availability is optional","That consistency is free"],1,"Most of the time there is no partition, but strong consistency still costs round trips. Spanner pays latency for consistency; Cassandra and DynamoDB by default answer fast and converge later."],
 ["During a partition, what does a CP system do on the minority side?",["Accepts writes and merges later","Refuses (or times out) requests it can't serve consistently","Deletes its data","Becomes the leader"],1,"Only a majority can make progress safely; the minority returns errors rather than risk two conflicting truths. That's the availability it gives up."],
 {k:"out",code:R`total = 5
groups = [["a", "b", "c"], ["d", "e"]]     # a partition splits the cluster
print([len(g) > total // 2 for g in groups])`,a:"[True, False]",why:"In a CP system only a group with a strict majority (3 of 5) may keep accepting writes. Two groups can never both have a majority, which is what prevents two conflicting histories."},
 {k:"out",code:R`n = 3
for w, r in [(1, 1), (2, 2), (3, 1), (1, 2)]:
    print(w, r, "strong" if w + r > n else "may be stale")`,a:"1 1 may be stale\n2 2 strong\n3 1 strong\n1 2 may be stale",why:"If every write reaches W replicas and every read asks R, then W + R &gt; N means the two sets must share at least one replica, so a read sees the latest acknowledged write. Smaller quorums are faster and more available but can read stale data."},
 {k:"val",q:"A quorum read waits for 3 of the 5 replicas. Their response times are below. What is <code>read_ms</code>?",code:R`latencies = [12, 3, 40, 7, 25]     # ms, one per replica
r = 3
read_ms = sorted(latencies)[r - 1]`,a:"12",ev:"read_ms",why:"The read completes when the 3rd fastest replica answers: 3, 7, then 12 ms. Raising R makes reads stronger but slower: that is the latency-versus-consistency trade-off of PACELC in one line."},
 {k:"val",q:"Both sides accepted a write during the partition. After healing with last-write-wins, what value do both replicas hold?",code:R`replicas = {"L": (0, "white"), "R": (0, "white")}   # (timestamp, value)
replicas["L"] = (5, "blue")       # written in London during the partition
replicas["R"] = (7, "green")      # written in Frankfurt during the partition
winner = max(replicas.values())
replicas = {k: winner for k in replicas}`,a:"green",ev:"winner[1]",why:"Last-write-wins keeps the write with the later timestamp and silently drops \"blue\". AP systems converge, but some writes can be lost unless you merge (version vectors, CRDTs) or let the user resolve the conflict."}],
sum:`<p>CAP says that when a network <b>partition</b> splits a distributed system, it must choose: stay <b>consistent</b> (the side that can't reach a majority refuses or waits) or stay <b>available</b> (every side answers, possibly with stale data, and the copies are reconciled later). Partitions are not optional, so real systems are CP or AP for each operation. <b>PACELC</b> adds the everyday cost: Else, without a partition, stronger consistency means more latency.</p><p>Quorums make the trade-off tunable: with N replicas, W + R &gt; N gives reads that see the latest write; smaller quorums are faster but may be stale. AP systems need conflict handling: last-write-wins (simple, loses writes), version vectors that keep siblings, or CRDTs that merge. Decide per feature: balances, seats and leader election lean CP; feeds, likes, carts and caches lean AP.</p>`,
gl:[["network partition","A failure that splits nodes into groups that can't communicate."],["consistency (in CAP)","Every read sees the most recent write, as if there were one copy."],["availability (in CAP)","Every request to a working node gets a non-error answer."],["PACELC","If Partitioned choose Availability or Consistency, Else choose Latency or Consistency."],["quorum","The number of replicas that must take part in a read or write."],["last-write-wins","A conflict rule that keeps the write with the newest timestamp."],["version vector","Per-node counters that tell whether one version descends from another."]],
exr:"xd12",
vbest:{y:"VdrEq0cODu4",t:"CAP Theorem in System Design Interviews",c:"Hello Interview",m:"13:56"},
vmore:[["Core concepts: CAP theorem (article)","https://www.hellointerview.com/learn/system-design/core-concepts/cap-theorem","the written version, with how to bring CAP into an interview answer"]]});

MORE({id:"hld.queues",
hook:{s:`<p>Sign-up sends a welcome email, resizes the avatar and notifies the CRM, all inside the HTTP request. On launch day the email provider slows to 5 seconds a call, sign-ups time out and users retry, creating duplicate accounts. You move the work to a queue and the timeouts vanish. A week later a message is delivered twice and a customer is charged twice.</p>`,
 q:`When should work move to a queue, and how do you make it safe when messages can arrive twice or fail forever?`,
 a:`producers and consumers decoupled by a queue, absorbing spikes, delivery guarantees (at-least-once means idempotent consumers), acknowledgements and visibility timeouts, retries with backoff, dead-letter queues, backpressure and the outbox pattern.`},
lvn:["Hand off the work","Deliver, ack, retry","Backlogs and poison"],
mcq:[["When is a queue the wrong choice?",["Sending emails after sign-up","Encoding uploaded videos","Checking a password at login, where the user needs the answer now","Updating search indexes"],2,"Queues are for work the caller doesn't need to wait for. If the response depends on the result, a queue only adds latency and failure modes."],
 ["What problem does the outbox pattern solve?",["Slow consumers","Saving to the database and publishing the event can't be made atomic directly, so one can happen without the other","Duplicate messages","Large payloads"],1,"Write the event to an outbox table in the same transaction as the state change; a relay then publishes it. Either both happen or neither (the relay may publish twice, so consumers stay idempotent)."],
 ["A consumer receives a message but crashes before acknowledging it. What does a queue like SQS do?",["Deletes it","Makes it visible again after the visibility timeout, so another consumer can take it","Sends it to every consumer","Waits for the same consumer forever"],1,"Delete-on-ack plus a visibility timeout is how at-least-once delivery works: nothing is lost, but a message can be processed twice."],
 ["What is the difference between a work queue and publish/subscribe?",["None","A work queue gives each message to one of the competing consumers; pub/sub delivers a copy to every subscriber","Pub/sub is always slower","A work queue keeps messages forever"],1,"Use a work queue to share load (resize this image once); use pub/sub to fan out an event to independent services (billing, email and analytics all hear \"order placed\")."],
 {k:"out",code:R`messages = [("m1", "ann", 10), ("m2", "bo", 5), ("m1", "ann", 10), ("m3", "ann", -3)]
seen, balance = set(), {}
for mid, who, amount in messages:
    if mid in seen:
        continue
    seen.add(mid)
    balance[who] = balance.get(who, 0) + amount
print(balance)`,a:"{'ann': 7, 'bo': 5}",why:"m1 was delivered twice (at-least-once). Remembering processed message IDs makes the consumer idempotent, so the duplicate has no effect: Ann ends with 10 − 3 = 7, not 17."},
 {k:"out",code:R`def backoff(attempt, base=1, cap=30):
    return min(cap, base * 2 ** attempt)

waits = [backoff(a) for a in range(7)]
print(waits, sum(waits))`,a:"[1, 2, 4, 8, 16, 30, 30] 91",why:"Exponential backoff doubles the wait after each failure, up to a cap, so a struggling dependency isn't hammered. In production you also add random jitter so many clients don't retry in lockstep."},
 {k:"val",q:"Consumers process 60 messages per second. What is the largest backlog (<code>peak</code>) during this burst?",code:R`arrivals = [50, 80, 120, 30, 0, 0]     # messages arriving each second
capacity = 60
queue, peak = 0, 0
for a in arrivals:
    queue = max(0, queue + a - capacity)
    peak = max(peak, queue)`,a:"80",ev:"peak",why:"The queue absorbs the spike: 0, 20, 80, 50, then it drains. Without the queue those requests would have failed. Queue depth (and the age of the oldest message) is the metric to alert and autoscale on."},
 {k:"pick",q:"A poison message fails every time. Which line should change so it ends up in a dead-letter queue instead of looping forever?",code:R`def consume(queue, handle, dlq, max_tries=3):
    while queue:
        msg = queue.pop(0)
        try:
            handle(msg)
        except Exception:
            msg["tries"] += 1
            queue.append(msg)`,o:["line 3","line 5","line 7","line 8"],a:3,why:"Line 8 always requeues the message. It should check the try count: <code>dlq.append(msg) if msg[\"tries\"] &gt;= max_tries else queue.append(msg)</code>, so one bad message can't keep a consumer busy forever."}],
sum:`<p>A message queue sits between producers and consumers: the producer hands off work and returns, consumers process at their own pace. That <b>decouples</b> services, <b>absorbs spikes</b> (the queue grows instead of requests failing) and moves slow work (emails, encoding, indexing) out of the request path. Work queues give each message to one consumer; pub/sub fans it out to every subscriber.</p><p>Most queues deliver <b>at least once</b>: a message is deleted only when acknowledged, and reappears after a visibility timeout if the consumer crashes. So consumers must be <b>idempotent</b> (dedupe by message ID or use idempotent writes). Retry failures with exponential backoff and jitter, move messages that keep failing to a <b>dead-letter queue</b>, watch queue depth for backpressure, and use the <b>outbox pattern</b> to publish reliably after a database write.</p>`,
gl:[["producer / consumer","The service that sends messages and the service that processes them."],["at-least-once delivery","Every message is delivered, but possibly more than once."],["idempotent consumer","A consumer for which processing the same message twice has the same effect as once."],["visibility timeout","How long a received message stays hidden before it is redelivered if not acknowledged."],["dead-letter queue (DLQ)","Where messages go after failing too many times, for inspection."],["backpressure","Slowing producers or scaling consumers when a queue grows."],["outbox pattern","Writing an event to a table in the same transaction as the state change, then publishing it from there."]],
exr:"xd13",
vbest:{y:"1ISRd0bS714",t:"Message Queues in System Design Interviews w/ Meta Staff Engineer",c:"Hello Interview",m:"26:46"},
vmore:[["Kafka deep dive (article)","https://www.hellointerview.com/learn/system-design/deep-dives/kafka","the most common queue technology in interviews, written up in depth"]]});

MORE({id:"hld.kafka",
hook:{s:`<p>The order service publishes events, and three teams (billing, analytics and email) each need every one of them. Analytics also wants to reprocess last week's events after fixing a bug in its job. And for any single order, "paid" must never be processed before "created", even though 200,000 events arrive per second.</p>`,
 q:`What kind of messaging system lets many consumers read the same events at their own pace, replay history, and still keep each order's events in order at that scale?`,
 a:`Kafka's model: topics split into partitions that are replicated, append-only logs; keys that pin related events to one partition; consumer groups that share partitions; offsets, lag, retention and replay; and the settings that decide durability and delivery guarantees.`},
lvn:["Topics and partitions","Keys, groups, offsets","Replicas and delivery"],
mcq:[["Events for one order must be processed in order. What do you do?",["Use a single partition for the whole topic","Use the order ID as the message key, so all its events go to the same partition","Add timestamps and sort in the consumer","Use one consumer group per order"],1,"Kafka orders messages only within a partition. Same key → same partition → order kept, while different orders still spread across partitions for parallelism."],
 ["A topic has 6 partitions and a consumer group has 8 consumers. What happens?",["Each consumer gets 0.75 partitions","6 consumers each read one partition; 2 sit idle","Messages are duplicated to all 8","Kafka adds 2 partitions"],1,"Within a group each partition is read by exactly one consumer, so the partition count caps a group's parallelism. Choose it with growth in mind."],
 ["A consumer commits the offset <i>before</i> processing each record and then crashes mid-record. What happens to that record?",["It is processed twice","It is skipped: after restart the group continues from the committed offset","Kafka redelivers it automatically","It goes to a dead-letter topic"],1,"Commit-then-process is at-most-once. Process-then-commit is at-least-once (a crash causes a re-read, so make processing idempotent). Exactly-once needs transactions."],
 ["Which producer settings make an acknowledged write survive the loss of one broker?",["acks=0","acks=1","acks=all with min.insync.replicas=2 and replication factor 3","Larger batches"],2,"With acks=all the leader waits for all in-sync replicas, and min.insync.replicas=2 refuses writes that only one copy would hold. acks=1 can lose a write if the leader dies before followers copy it."],
 {k:"out",code:R`import zlib
parts = [[], [], []]
events = [("ann", "created"), ("bo", "created"), ("ann", "paid"), ("ann", "shipped")]
for user, event in events:
    p = zlib.crc32(user.encode()) % 3
    parts[p].append(user + ":" + event)
print([e for part in parts for e in part if e.startswith("ann")])`,a:"['ann:created', 'ann:paid', 'ann:shipped']",why:"Every event keyed by \"ann\" hashes to the same partition and is appended in order, so a consumer of that partition sees created → paid → shipped. Events of different keys may sit in different partitions with no order between them."},
 {k:"out",code:R`partitions, consumers = 5, ["c1", "c2", "c3"]
base, extra = divmod(partitions, len(consumers))
owner, p = {}, 0
for i, c in enumerate(consumers):
    for _ in range(base + (1 if i < extra else 0)):
        owner[p] = c
        p += 1
print(owner)`,a:"{0: 'c1', 1: 'c1', 2: 'c2', 3: 'c2', 4: 'c3'}",why:"Range assignment gives each consumer a contiguous block: 5 partitions over 3 consumers is 1 each plus 2 extras for the first two. When a consumer joins or leaves, the group rebalances and recomputes this."},
 {k:"val",q:"What is the consumer group's total lag?",code:R`end = {0: 120, 1: 95, 2: 300}       # next offset to be written per partition
committed = {0: 120, 1: 60}         # next offset the group will read
lag = {p: end[p] - committed.get(p, 0) for p in end}
total = sum(lag.values())`,a:"335",ev:"total",why:"Lag = end offset − committed offset: 0 + 35 + 300. Partition 2 has never been committed (lag 300), which points at a stuck or missing consumer. Lag is the key health metric for any Kafka consumer."},
 {k:"pick",q:"If the consumer crashes inside <code>process()</code>, what happens to that record after the restart?",code:R`for record in consumer.poll():
    consumer.commit(record.offset + 1)
    process(record)`,o:["It is processed again (a duplicate)","It is skipped and never processed","Kafka deletes it from the log"],a:1,why:"The offset was committed before processing, so the group resumes after the record. Swap the two lines for at-least-once delivery, and make <code>process</code> idempotent."}],
sum:`<p>Kafka is a distributed, replicated <b>log</b>. A topic is split into <b>partitions</b>; each is an append-only, ordered sequence of records stored on disk and replicated (a leader plus in-sync followers). Producers choose the partition by <b>key</b>, so all events for one key stay in order. Records are kept for a retention period whether or not anyone has read them, so consumers can <b>replay</b>.</p><p>Consumers in a <b>consumer group</b> split the partitions (one consumer per partition per group, so partitions cap parallelism) and track their position with committed <b>offsets</b>; independent groups read the same data at their own pace. Lag (end offset − committed offset) shows whether consumers keep up. Durability comes from replication with <code>acks=all</code> and <code>min.insync.replicas</code>; delivery semantics come from when you commit (before processing = at-most-once, after = at-least-once).</p>`,
gl:[["topic","A named stream of records, split into partitions."],["partition","An ordered, append-only log; the unit of ordering and parallelism."],["offset","A record's position in its partition."],["consumer group","Consumers that share a topic's partitions; each partition goes to one member."],["consumer lag","How far a group's committed offset is behind the end of the log."],["retention","How long Kafka keeps records, by time or size."],["in-sync replicas (ISR)","Replicas that are caught up with the partition leader."],["rebalance","Reassigning partitions when consumers join or leave a group."]],
exr:"xd14",
vbest:{y:"DU8o-OTeoCc",t:"Kafka System Design Deep Dive w/ a Ex-Meta Staff Engineer",c:"Hello Interview",m:"43:31"},
vmore:[["Kafka deep dive (article)","https://www.hellointerview.com/learn/system-design/deep-dives/kafka","the written version: partitions, consumer groups, retention, scaling and failure handling"]]});

MORE({id:"hld.api",
hook:{s:`<p>Your app's feed has "load more". With <code>LIMIT 20 OFFSET 2000</code> the database reads 2,020 rows for every page, and when new posts arrive users see the same post twice. Then a flaky mobile network makes the app retry <code>POST /payments</code>, and a customer is charged twice.</p>`,
 q:`How do you design an API that pages through big, changing lists correctly, is safe to retry, and fits the clients that call it?`,
 a:`REST conventions (resources, methods, status codes), cursor pagination, idempotency keys and conditional requests, versioning, and when GraphQL or gRPC fits better than REST.`},
lvn:["Resources and verbs","Pages, retries, versions","REST, GraphQL or gRPC"],
mcq:[["Which endpoint follows REST conventions?",["POST /getUserOrders","GET /users/42/orders","GET /orders?action=delete&id=7","POST /users/42/update"],1,"Resources are nouns in the path; the HTTP method says what to do with them (GET reads, POST creates, PUT/PATCH updates, DELETE deletes)."],
 ["Two internal services exchange many small requests per second and both teams control their code. What fits best?",["REST with JSON","gRPC with Protocol Buffers over HTTP/2","GraphQL","SOAP"],1,"gRPC gives compact binary messages, generated typed clients, HTTP/2 multiplexing and streaming. REST stays the usual choice for public APIs; GraphQL for varied front ends."],
 ["What is GraphQL's main strength, and a typical cost?",["Speed; it needs no server","Clients request exactly the fields they need in one round trip; HTTP caching and protecting the server from expensive queries get harder","It replaces the database","It has no schema"],1,"One endpoint and a typed schema let each client shape its response, which suits many different apps. Watch N+1 resolver queries, query cost limits and caching."],
 ["POST /users is called with an email that's already registered. Which status code fits?",["200 OK","404 Not Found","409 Conflict","500 Internal Server Error"],2,"409 says the request conflicts with the current state. Errors should use real status codes (4xx for the client's problem, 5xx for the server's), not 200 with an error inside the body."],
 {k:"out",code:R`rows = list(range(1, 11))     # ids, newest first in a real feed
page1 = rows[0:3]
rows.insert(0, 0)             # a new item arrives at the top
page2 = rows[3:6]
print(page1, page2)`,a:"[1, 2, 3] [3, 4, 5]",why:"Offset pagination counts positions, and a new row shifted every position by one, so item 3 appears on both pages (a deletion would skip one instead). Large offsets are also slow: the database still walks past all skipped rows."},
 {k:"out",code:R`items = [{"id": i} for i in range(1, 8)]

def page(after, size):
    rest = [x for x in items if after is None or x["id"] > after]
    chunk = rest[:size]
    return [x["id"] for x in chunk], (chunk[-1]["id"] if len(rest) > size else None)

first, cur = page(None, 3)
second, cur2 = page(cur, 3)
third, cur3 = page(cur2, 3)
print(first, second, third, cur3)`,a:"[1, 2, 3] [4, 5, 6] [7] None",why:"A cursor remembers the last ID seen, and the next page is \"IDs after it\" (an indexed <code>WHERE id &gt; ?</code>). Inserts don't shift pages, and a None cursor tells the client there is nothing more."},
 {k:"val",q:"The app sends the same payment twice (a retry) and then a different one. How many charges are made, <code>len(charges)</code>?",code:R`seen, charges = {}, []

def post_payment(key, amount):
    if key in seen:
        return seen[key]
    charges.append(amount)
    seen[key] = {"id": "pay_%d" % len(charges), "amount": amount}
    return seen[key]

post_payment("k1", 50); post_payment("k1", 50); post_payment("k2", 20)`,a:"2",ev:"len(charges)",why:"The client generates an idempotency key per logical payment and resends it on retry; the server stores the first response and replays it. The retry gets the same <code>pay_1</code> and no second charge."},
 {k:"pick",q:"Which route doesn't follow REST conventions?",code:R`routes = [
    ("GET",    "/users/{id}"),
    ("POST",   "/users"),
    ("POST",   "/users/{id}/delete"),
    ("PATCH",  "/users/{id}"),
]`,o:["GET /users/{id}","POST /users","POST /users/{id}/delete","PATCH /users/{id}"],a:2,why:"Deleting a resource is <code>DELETE /users/{id}</code>; putting the verb in the URL hides the action from HTTP (caches, logs, retries treat POST as unsafe and non-idempotent)."}],
sum:`<p>A good REST API models <b>resources</b> as nouns (<code>/users/42/orders</code>), uses HTTP methods for actions, returns honest status codes (201 created, 400 bad input, 401/403 auth, 404, 409 conflict, 429 rate limited, 5xx server errors) and versions its contract. Large, changing lists use <b>cursor pagination</b> ("items after this ID"), which is fast and doesn't skip or repeat. Writes that clients may retry carry an <b>idempotency key</b>, and conditional requests (ETags with If-None-Match / If-Match) save bandwidth and stop lost updates.</p><p>Pick the style for the caller: REST for public and general-purpose APIs, <b>GraphQL</b> when many front ends need differently shaped data in one round trip (watch caching and expensive queries), <b>gRPC</b> for typed, fast service-to-service calls and streaming. In an interview, sketch the 3–5 core endpoints with their inputs and outputs before drawing the architecture.</p>`,
gl:[["REST","An API style built on resources (URLs) and the standard HTTP methods."],["idempotent","Doing it twice has the same effect as doing it once (GET, PUT, DELETE)."],["idempotency key","A client-chosen ID that lets the server recognise a retried request."],["cursor pagination","Paging by \"items after this position\" instead of by numeric offset."],["ETag","A version tag for a resource, used for caching and safe concurrent updates."],["GraphQL","A query language where clients ask one endpoint for exactly the fields they need."],["gRPC","A typed RPC framework using Protocol Buffers over HTTP/2."]],
exr:"xd15",
vbest:{y:"DQ57zYedMdQ",t:"API Design in System Design Interviews w/ Meta Staff Engineer",c:"Hello Interview",m:"28:40"},
vmore:[["Core concepts: API design (article)","https://www.hellointerview.com/learn/system-design/core-concepts/api-design","REST, GraphQL and RPC, pagination and versioning, written out"],["API gateways in system design interviews (video)","https://www.youtube.com/watch?v=7-6F3b14baA","what sits in front of your APIs: routing, auth and rate limiting"]]});

MORE({id:"hld.realtime",
hook:{s:`<p>A chat app polls <code>GET /messages</code> every 2 seconds. With 60,000 users online that's 30,000 requests a second, and 97% of them come back empty, yet messages still arrive up to 2 seconds late. The team switches to WebSockets and spreads the connections over 20 servers. Now a message from a user on server 3 never reaches a friend connected to server 17.</p>`,
 q:`How do you push updates to clients quickly and cheaply, and how does a message find a user whose connection lives on another server?`,
 a:`the four ways to get updates to a client (short polling, long polling, server-sent events, WebSockets) and which product fits which, then how to run millions of persistent connections: a registry of user → server, pub/sub between servers, heartbeats, and replay from a sequence number on reconnect.`},
lvn:["Poll, hold or push","Pick the transport","Millions of sockets"],
mcq:[["A page shows live stock prices. After loading, the browser never sends anything back. What fits best?",["Short polling every 100 ms","Server-sent events","WebRTC","One WebSocket per stock"],1,"The data flows one way, server → client, so server-sent events are enough: a plain HTTP response that stays open, with automatic reconnect and <code>Last-Event-ID</code>. WebSockets would work too, but two-way traffic isn't needed."],
 ["Users are connected by WebSocket to 20 servers. Ana (on ws-3) sends a message to Ben (on ws-17). How does it reach Ben?",["ws-3 broadcasts it to every server","ws-3 looks up Ben's server in a shared registry (for example Redis) and publishes to that server's channel","The load balancer forwards it","Ben's client polls ws-3"],1,"Persistent connections make servers stateful, so something must know which server holds which user. A registry plus pub/sub (Redis, Kafka, NATS) routes each message to the one server that can push it. Broadcasting to every server works for small fleets but wastes work as you grow."],
 ["Why do WebSocket servers exchange heartbeats (ping/pong) with clients?",["To encrypt the connection","To notice connections that died without a close (a phone lost signal) and keep idle connections alive through proxies","To compress messages","To balance load between servers"],1,"A TCP connection can vanish silently. Without heartbeats the server keeps the socket, shows the user as online and \"delivers\" messages into nothing. A missed heartbeat window marks the user offline and frees the socket."],
 ["A phone spends 20 seconds in a tunnel and reconnects. What should the protocol do?",["Nothing: messages sent while it was offline are lost","The client sends the last sequence number it saw and the server replays everything after it","The server resends the whole history","The client switches to polling every second"],1,"Give every message a per-conversation sequence number. On reconnect the client says \"I have up to 41\" and gets 42 onwards. Clients also dedupe by sequence number, because a replay can overlap with live delivery."],
 {k:"out",code:R`users, interval = 60_000, 2            # every client polls every 2 s
msgs_per_user_per_min = 1
polls_per_s = users / interval
useful_per_s = users * msgs_per_user_per_min / 60
print(polls_per_s, round(useful_per_s / polls_per_s, 3))`,a:"30000.0 0.033",why:"Only 1,000 of the 30,000 requests a second carry a message: about 3%. Polling costs grow with the number of clients and the polling rate, not with the number of messages. A pushed message costs one frame on an open connection."},
 {k:"out",code:R`last_beat = {"ann": 40, "bo": 12, "cy": 45, "dee": 18}

def online(now, timeout=30):
    return sorted(u for u, t in last_beat.items() if now - t < timeout)

print(online(48))
last_beat["bo"] = 47                    # bo's phone reconnects
print(online(48), online(80))`,a:"['ann', 'cy']\n['ann', 'bo', 'cy'] []",why:"At 48, bo's last beat is 36 s old and dee's exactly 30 s old, so both count as offline. After bo's new heartbeat he's back. By 80 nobody has beaten within 30 s. Presence is just \"last heartbeat within the timeout\"."},
 {k:"val",q:"How many pushes are queued in total, across all servers?",code:R`where = {"ann": "ws-1", "ben": "ws-2"}     # connected users -> server
members = {"room1": ["ann", "ben", "cy"]}
outbox = {}                                 # server -> pushes to send

def publish(room, msg):
    for u in members[room]:
        if u in where:
            outbox.setdefault(where[u], []).append((u, msg))
        # cy is offline: she gets it on reconnect (or by push notification)

publish("room1", "hi"); publish("room1", "lunch?")`,a:"4",ev:"sum(len(v) for v in outbox.values())",why:"Two connected members times two messages. Each push goes to the server holding that member's socket. The offline member gets nothing pushed: the messages stay in the room's log for replay."},
 {k:"pick",q:"A client has seen messages up to seq 2 and reconnects with <code>resume(2)</code>. Which line makes it receive a duplicate?",code:R`log = ["m1", "m2", "m3", "m4"]            # seq = position + 1
def resume(last_seen):
    missed = []
    for seq, msg in enumerate(log, 1):
        if seq >= last_seen:
            missed.append(msg)
    return missed`,o:["line 3","line 4","line 5","line 6"],a:2,why:"The client already has seq 2, so the condition must be <code>seq &gt; last_seen</code>. Clients should still dedupe by seq, because a reconnect can race with live pushes."}],
sum:`<p><b>Short polling</b> asks on a timer: simple, but most requests are empty and updates wait for the next poll. <b>Long polling</b> holds the request open until something arrives or a timeout passes, so it delivers at once and works everywhere. <b>Server-sent events</b> keep one HTTP response streaming from server to client, with built-in reconnect: ideal for feeds, notifications, live scores and streaming model output. <b>WebSockets</b> give a full-duplex connection for chat, games and collaborative editing.</p><p>At scale, persistent connections make servers stateful. Keep a registry of which connection server holds each user, route messages through pub/sub to that server, detect dead connections with heartbeats, and let clients reconnect with backoff and resume from the last sequence number they saw. Offline users get the message from storage on reconnect, plus a push notification.</p>`,
gl:[["short polling","The client asks for updates on a fixed timer."],["long polling","The server holds a request open until there's data or a timeout, then the client asks again."],["server-sent events (SSE)","A one-way server → client stream over a long-lived HTTP response, with automatic reconnect."],["WebSocket","A persistent, full-duplex connection upgraded from HTTP."],["connection registry","A shared map from user to the server holding their connection."],["heartbeat","A periodic ping that shows a connection or client is still alive."],["presence","Whether a user is online, usually derived from recent heartbeats."]],
exr:"xd16",
vbest:{y:"SHkbPm1Wrno",t:"Networking Essentials for System Design Interviews w/ Ex Meta Senior Manager",c:"Hello Interview",m:"1:08:02"},
vmore:[["Pattern: real-time updates (article)","https://www.hellointerview.com/learn/system-design/patterns/realtime-updates","polling, SSE and WebSockets, and how servers route updates to the right connection"],["Core concepts: networking essentials (article)","https://www.hellointerview.com/learn/system-design/core-concepts/networking-essentials","the written version of the video: protocols, load balancing persistent connections"]]});

MORE({id:"hld.blob",
hook:{s:`<p>A photo app sends every upload through its API servers into a database column. At 200 uploads a second of a few megabytes each, the servers spend their time copying bytes, the database grows by terabytes every day and its backups never finish overnight. Meanwhile a user uploading a 2 GB video on a train loses the connection at 95% and has to start again from zero.</p>`,
 q:`Where should the file bytes live, and how do clients move large files without dragging them through your own servers?`,
 a:`object storage: bytes in a bucket and metadata in the database, pre-signed URLs for direct upload and download, multipart uploads that resume, lifecycle rules that move old data to cheaper tiers, and a CDN in front for reads.`},
lvn:["Bytes vs metadata","Signed, direct uploads","Durability and cost"],
mcq:[["A video platform stores uploads. What goes where?",["Videos and metadata in the database","Videos in object storage; title, owner, size and status in the database","Everything on the app servers' disks","Metadata in object storage, videos in the database"],1,"Object storage is built for large immutable blobs (cheap, durable, effectively unlimited). The database keeps the small, queryable facts about each file, including the object's key."],
 ["What does a pre-signed URL let a client do?",["Read any object in the bucket forever","Perform one operation (for example PUT) on one key, directly against storage, until it expires","Skip authentication entirely","Delete the bucket"],1,"Your server checks the user and signs a URL scoped to one method, one key and an expiry time. The bytes then go straight between client and storage, never through your servers."],
 ["Why use a multipart upload for a 5 GB file?",["It compresses the file","Parts upload in parallel and a failed part is retried on its own, so the upload resumes instead of restarting","It's only needed for images","It encrypts the file"],1,"The file is cut into parts (for example 8–100 MB), each uploaded and retried independently. The client remembers which parts are done, and a final call stitches them into one object."],
 ["Object stores advertise 11 nines (99.999999999%) of durability. How do they get it?",["By storing each object on one very reliable disk","By replicating or erasure-coding each object across many devices and availability zones","By backing up to tape every night","By using RAID 0"],1,"Erasure coding splits an object into data and parity fragments (say 10 + 4) so any 10 rebuild it, at far less overhead than three full copies. Durability (not losing data) is different from availability (being able to read it right now)."],
 {k:"out",code:R`size, part = 23, 10                     # MB
parts = [(n, s, min(s + part, size)) for n, s in enumerate(range(0, size, part), 1)]
done = {1, 3}                           # parts already uploaded before the drop
todo = [p for p in parts if p[0] not in done]
print(len(parts), todo)`,a:"3 [(2, 10, 20)]",why:"23 MB in 10 MB parts is three parts, the last one 3 MB (<code>min</code> caps it at the file size). After a dropped connection only the missing part is uploaded again."},
 {k:"out",code:R`price = {"standard": 0.023, "ia": 0.0125, "archive": 0.004}   # $ per GB-month

def tier(age_days):
    if age_days >= 365: return "archive"
    if age_days >= 30: return "ia"
    return "standard"

objects = [(100, 5), (100, 90), (1000, 400)]    # (GB, age in days)
cost = sum(gb * price[tier(age)] for gb, age in objects)
print([tier(a) for _, a in objects], round(cost, 2))`,a:"['standard', 'ia', 'archive'] 7.55",why:"Lifecycle rules move objects to cheaper tiers as they age: infrequent access after 30 days, archive after a year. The 1,000 GB of old data costs $4 instead of $23. Colder tiers charge more per read, so they suit data that's rarely touched."},
 {k:"val",q:"How many distinct objects are stored, <code>len(store)</code>?",code:R`import hashlib
store, refs = {}, {}

def put(data):
    h = hashlib.sha256(data).hexdigest()
    store.setdefault(h, data)
    refs[h] = refs.get(h, 0) + 1
    return h

for f in [b"cat photo", b"dog photo", b"cat photo", b"cat photo"]:
    put(f)`,a:"2",ev:"len(store)",why:"Content addressing: the key is a hash of the bytes, so identical uploads are stored once and only a reference count grows. File-sync products dedupe chunks this way. Delete the bytes only when the count reaches zero."},
 {k:"pick",q:"This upload handler runs on your app server. Which line should move to the client, using a pre-signed URL?",code:R`def upload_photo(user, filename, data):
    key = "uploads/%s/%s" % (user, filename)
    db.insert(key=key, owner=user, status="pending")
    storage.put(key, data)
    db.update(key, status="ready")
    return key`,o:["line 2","line 3","line 4","line 5"],a:2,why:"Line 4 pushes every byte through your server. Instead the server creates the metadata row and returns a signed PUT URL; the client uploads directly; a storage event (\"object created\") triggers the worker that verifies the file and sets the status to ready."}],
sum:`<p>Object (blob) storage such as S3, GCS or Azure Blob keeps large, immutable files by key, with very high durability from replication or erasure coding across zones and practically unlimited capacity. Keep the <b>bytes</b> in the bucket and the <b>metadata</b> (owner, size, type, status, key) in your database. Don't store big files as database BLOBs: they bloat backups and replication.</p><p>Move bytes directly between clients and storage with <b>pre-signed URLs</b> (scoped to one method, one key and an expiry). Upload big files in <b>multipart</b> chunks that run in parallel and resume after failures, and let a storage event trigger processing (thumbnails, transcoding, scanning). Put a <b>CDN</b> in front for downloads, use signed URLs for private files, and add <b>lifecycle rules</b> to move ageing data to cheaper tiers or expire it.</p>`,
gl:[["object storage","A service storing immutable blobs by key with high durability, such as S3."],["bucket","A named container of objects with its own access rules."],["pre-signed URL","A time-limited URL signed by your server that allows one operation on one object."],["multipart upload","Uploading a large object as independent parts that are combined at the end."],["erasure coding","Splitting data into data and parity fragments so lost fragments can be rebuilt."],["lifecycle rule","A policy that moves objects to cheaper storage classes or deletes them as they age."],["content addressing","Naming stored data by a hash of its contents, which deduplicates identical data."]],
exr:"xd17",
vbest:{y:"RvaMHMxHjp4",t:"Object Storage in System Design Interviews w/ Ex-Meta Staff Engineer",c:"Hello Interview",m:"12:37"},
vmore:[["Pattern: handling large blobs (article)","https://www.hellointerview.com/learn/system-design/patterns/large-blobs","pre-signed URLs, multipart and resumable uploads, and processing after upload"],["Breakdown: design Dropbox (article)","https://www.hellointerview.com/learn/system-design/problem-breakdowns/dropbox","a full design built on object storage, chunking and sync"]]});

MORE({id:"hld.search",
hook:{s:`<p>An online shop searches with <code>WHERE name LIKE '%running shoes%'</code>. With 20 million products every search scans the whole table and takes two seconds. "Running Shoe" finds nothing because of the plural and the capital letters, and the results that do come back are in table order, with a sock above the shoe you wanted.</p>`,
 q:`How do search engines find every matching document in milliseconds and put the best ones first?`,
 a:`the inverted index: analyse text into terms, map each term to a posting list of documents, intersect posting lists to answer queries, rank with TF-IDF or BM25, and run it as a derived copy of the database that is kept in sync and sharded across nodes.`},
lvn:["Terms to documents","Query and rank","Shard, sync, hybrid"],
mcq:[["Why is <code>LIKE '%shoes%'</code> slow on a large table?",["LIKE is deprecated","A leading wildcard can't use a B-tree index, so the database scans every row","It's case sensitive","It locks the table"],1,"A B-tree index helps with prefixes (<code>'shoes%'</code>), not with words in the middle of a string. An inverted index looks the word up directly and gets its document list."],
 ["In TF-IDF and BM25, why does a rare word like \"crimson\" count more than \"red\"?",["Because it is longer","It appears in few documents, so matching it says more about relevance (higher inverse document frequency)","Because of alphabetical order","Rare words are stop words"],1,"IDF is roughly log(N / df): a word in every document tells you nothing; a word in a handful of documents is a strong signal. BM25 also stops rewarding repeated words after a point and adjusts for document length."],
 ["How should the search index relate to the product database?",["The index is the source of truth","The database is the source of truth; changes flow to the index asynchronously (change data capture or events), and the index can be rebuilt from it","Write to both in one distributed transaction","Clients write straight to the index"],1,"The index is a derived, denormalised copy optimised for search. It is usually seconds behind (near real time), and if it is lost or the analyser changes, you re-index from the database."],
 ["An index of 2 billion documents is sharded by document across 20 nodes. How is a query answered?",["Only one shard is asked","Every shard is queried in parallel, each returns its local top k, and a coordinator merges them (scatter-gather)","The query goes to the shard that owns the term's hash","The client queries the shards one by one"],1,"With document sharding each shard holds a full mini-index of its documents, so every query fans out to all shards; replicas of each shard spread the read load. The slowest shard sets the latency."],
 {k:"out",code:R`docs = {1: "red shoes", 2: "blue shoes", 3: "red hat"}
index = {}
for d, text in docs.items():
    for w in text.split():
        index.setdefault(w, set()).add(d)
print(sorted(index["shoes"]), sorted(index["red"] & index["shoes"]))`,a:"[1, 2] [1]",why:"Each word maps to the set of documents containing it (its posting list). An AND query intersects the posting lists, without touching documents that don't match."},
 {k:"out",code:R`import re
STOP = {"the", "for", "and"}

def analyze(text):
    words = re.findall(r"[a-z0-9]+", text.lower())
    return [w[:-1] if len(w) > 3 and w.endswith("s") else w for w in words if w not in STOP]

print(analyze("The Running Shoes for Trails and Roads"))`,a:"['running', 'shoe', 'trail', 'road']",why:"Analysis: lower-case, split into tokens, drop stop words, and stem (here a crude plural rule; real engines use stemmers like Porter). Documents and queries must go through the same analyser, or \"Shoes\" won't find \"shoe\"."},
 {k:"val",q:"Which term has the higher IDF, \"red\" or \"crimson\"?",code:R`import math
docs = ["red shoes", "red hat", "red scarf", "crimson shoes"]
N = len(docs)

def idf(term):
    df = sum(term in d.split() for d in docs)
    return math.log(N / df)`,a:["crimson"],ev:"max(['red', 'crimson'], key=idf)",why:"\"red\" is in 3 of 4 documents: log(4/3) ≈ 0.29. \"crimson\" is in one: log(4) ≈ 1.39. A match on the rarer term is worth more when ranking."},
 {k:"pick",q:"<code>search(\"Shoes\")</code> returns <code>[]</code> although both documents mention shoes. Which line causes it?",code:R`index = {}
def add(doc_id, text):
    for w in text.lower().split():
        index.setdefault(w, set()).add(doc_id)
def search(query):
    hits = [index.get(w, set()) for w in query.split()]
    return sorted(set.intersection(*hits)) if hits else []
add(1, "Red shoes"); add(2, "blue SHOES")`,o:["line 3","line 4","line 6","line 7"],a:2,why:"Documents were lower-cased when indexed but the query isn't, so \"Shoes\" is looked up as-is. Run queries through exactly the same analysis as documents."}],
sum:`<p>An <b>inverted index</b> maps each term to a <b>posting list</b>: the documents that contain it (often with counts and positions for phrase queries). Text goes through an <b>analyser</b> first (tokenise, lower-case, drop stop words, stem), and queries go through the same one. A multi-word query intersects posting lists, smallest first, and ranks the matches by relevance: <b>TF-IDF</b> or <b>BM25</b> reward terms that appear often in a document but rarely across the collection, and business signals (popularity, freshness) are mixed in.</p><p>In a real system (Elasticsearch, OpenSearch) the index is a <b>derived copy</b>: the database stays the source of truth and changes stream in through change data capture or events, seconds behind. The index is sharded by document and queried scatter-gather, with replicas for read throughput. Typo tolerance comes from fuzzy matching (edit distance), and modern search often combines keyword retrieval with vector search (hybrid).</p>`,
gl:[["inverted index","A map from each term to the documents that contain it."],["posting list","The list of documents (and positions) for one term."],["analyser","The pipeline that turns text into terms: tokenise, normalise, remove stop words, stem."],["stemming","Reducing words to a common root, such as \"running\" → \"run\"."],["TF-IDF","A relevance score: term frequency in the document times the term's inverse document frequency."],["BM25","The standard keyword ranking function: TF-IDF with saturation and document-length normalisation."],["scatter-gather","Sending a query to every shard and merging their partial results."],["hybrid search","Combining keyword (BM25) and vector (semantic) retrieval."]],
exr:"xd18",
vbest:{y:"iHHqnyThrqE",t:"Inverted Index - The Data Structure Behind Search Engines",c:"Arpit Bhayani",m:"14:45"},
vmore:[["Arpit Bhayani's essays","https://arpitbhayani.me/blogs","long-form write-ups on how databases and search systems work inside"]]});

MORE({id:"hld.microservices",
hook:{s:`<p>A six-person startup splits its app into 14 microservices on day one. A product page now makes nine network calls in a chain, and when the recommendations service slows down, every page times out. Placing an order touches the order, inventory and payment services, each with its own database. A crash halfway through leaves stock reserved for an order that was never paid.</p>`,
 q:`When are microservices worth it, where do you draw the boundaries, and how do you stop calls and workflows between services from failing all together?`,
 a:`the trade-off between a modular monolith and microservices, boundaries drawn around business capabilities that own their data, and the tools for calls between services: timeouts and deadlines, retries only with idempotency, circuit breakers with fallbacks, and sagas instead of distributed transactions.`},
lvn:["Monolith or services","Boundaries and calls","Fail without cascading"],
mcq:[["A five-person team is building a new product whose requirements are still changing. What's usually the best architecture?",["Thirty microservices from day one","A modular monolith with clear internal boundaries, splitting out services later when a real need appears","One service per database table","A serverless function for every endpoint"],1,"Early on you don't know where the right boundaries are, and every wrong split costs network calls and coordination. A well-structured monolith is cheap to change; extract a service when a part needs separate scaling, deployment or ownership."],
 ["Two services read and write the same database tables. What's the problem?",["None, it's efficient","They're coupled through the schema: neither can change its data model or deploy independently (a distributed monolith)","It uses too much disk","It's slower than HTTP"],1,"Each service should own its data and expose it through its API or events. Shared tables bring back all the coupling of a monolith, plus the network."],
 ["How do you keep an order consistent across the order, inventory and payment services?",["A two-phase commit across all three databases on every request","A saga: a sequence of local transactions, with compensating actions (release the stock, refund) when a later step fails","Retry until it works","Move them into one shared database"],1,"Each service commits its own step; if a later step fails, earlier steps are undone by compensations, in reverse order. Sagas can be orchestrated by one coordinator or choreographed through events."],
 ["What does a circuit breaker do when a dependency keeps failing?",["Retries it faster","Stops calling it for a cooldown and fails fast (or serves a fallback), then lets one trial request through","Restarts the dependency","Sends it more traffic to warm it up"],1,"Closed → open after repeated failures → half-open after the cooldown. Failing fast frees the caller's threads and connections and gives the struggling service room to recover."],
 {k:"out",code:R`calls = 9                       # synchronous calls in a chain
per_service = 0.999
chain = per_service ** calls
print(round(chain, 4), round((1 - chain) * 30 * 24 * 60))   # minutes down per month`,a:"0.991 387",why:"Availabilities multiply along a synchronous chain: nine 99.9% services give about 99.1%, over six hours of failure a month. Shorter chains, asynchronous events, caching and fallbacks keep one service's trouble from becoming everyone's."},
 {k:"out",code:R`b = {"state": "closed", "fails": 0, "opened": None}
def call(ok, now, threshold=2, cooldown=10):
    if b["state"] == "open" and now - b["opened"] < cooldown:
        return "fast-fail"
    if ok:
        b.update(state="closed", fails=0)
        return "ok"
    b["fails"] += 1
    if b["fails"] >= threshold or b["state"] == "open":
        b.update(state="open", opened=now)
    return "error"
print([call(False, 0), call(False, 1), call(True, 5), call(True, 11), call(True, 12)])`,a:"['error', 'error', 'fast-fail', 'ok', 'ok']",why:"Two failures open the breaker at t=1. At t=5 the cooldown hasn't passed, so the call fails fast without touching the dependency. At t=11 a trial call is let through, succeeds, and closes the breaker."},
 {k:"val",q:"The order service times out and retries the same reservation three times. What is <code>stock[\"sku1\"]</code> afterwards?",code:R`stock = {"sku1": 5}
reserved = {}                         # idempotency key -> quantity

def reserve(key, sku, qty):
    if key in reserved:
        return "already done"
    stock[sku] -= qty
    reserved[key] = qty
    return "reserved"

for _ in range(3):
    reserve("order-7", "sku1", 2)`,a:"3",ev:"stock['sku1']",why:"A timeout doesn't tell the caller whether the call happened, so retries must be safe. The idempotency key (here the order id) makes the second and third calls no-ops: only one reservation of 2."},
 {k:"pick",q:"Every call in this policy is retried automatically up to 3 times on a timeout. Which one is unsafe to retry?",code:R`retry_policy = {
    "GET /products/42":         3,
    "PUT /carts/7/items/9":     3,
    "POST /payments":           3,    # no idempotency key
    "DELETE /sessions/abc":     3,
}`,o:["GET /products/42","PUT /carts/7/items/9","POST /payments","DELETE /sessions/abc"],a:2,why:"GET, PUT and DELETE are idempotent: repeating them leaves the same state. A POST that creates a payment may have succeeded before the timeout, so a retry can charge twice. Add an idempotency key or don't retry it automatically."}],
sum:`<p>A <b>monolith</b> is one deployable application: simple to build, test, debug and deploy, and usually the right start, ideally as a <b>modular monolith</b> with clean internal boundaries. <b>Microservices</b> are independently deployable services, each owned by a team and owning its data. They let teams and components scale and ship independently, at the price of network calls, partial failures, data duplication, versioned APIs and the need for tracing, service discovery and platform tooling. Draw boundaries around business capabilities, never share tables, and split only when there's a concrete reason.</p><p>Every call between services needs a <b>timeout</b> (ideally a deadline passed down the chain), <b>retries</b> only for idempotent operations (with backoff and jitter), and a <b>circuit breaker</b> with a fallback so a sick dependency doesn't take its callers down. Workflows that span services use <b>sagas</b> with compensating actions, and asynchronous events reduce long synchronous chains.</p>`,
gl:[["monolith","An application built and deployed as a single unit."],["modular monolith","One deployable unit with strong internal module boundaries."],["microservice","A small, independently deployable service that owns one business capability and its data."],["distributed monolith","Services that must change and deploy together, for example because they share a database."],["circuit breaker","A wrapper that stops calling a failing dependency for a while and fails fast."],["saga","A multi-service workflow of local transactions with compensating actions on failure."],["API gateway","The single entry point that routes client requests to services and handles auth and rate limits."]],
exr:"xd19",
vbest:{y:"wgdBVIX9ifA",t:"Microservices • Martin Fowler • GOTO 2014",c:"GOTO Conferences",m:"26:26"},
vmore:[["Microservices (article)","https://martinfowler.com/articles/microservices.html","the article by James Lewis and Martin Fowler that defined the characteristics of microservices"],["MonolithFirst","https://martinfowler.com/bliki/MonolithFirst.html","why most successful microservice systems started as monoliths"],["CircuitBreaker","https://martinfowler.com/bliki/CircuitBreaker.html","the pattern explained with code"]]});

MORE({id:"hld.availability",
hook:{s:`<p>Your API runs on one server behind one load balancer with one database, and the contract promises 99.99%. Each piece is about 99.9% available on its own. Last month a bad deploy took the API down for two hours, and when the database blipped, every client retried at once and kept it down for another twenty minutes.</p>`,
 q:`What do the nines really allow, how do you compute the availability of a whole system, and what design survives the failures that will happen?`,
 a:`availability arithmetic (nines to downtime, components in series and in parallel), removing single points of failure with redundancy and failover, retries with backoff and jitter, graceful degradation, and SLOs with error budgets that decide when to ship and when to slow down.`},
lvn:["Count the nines","Series and parallel","Budgets and failover"],
mcq:[["Roughly how much downtime a year does 99.99% availability allow?",["8.8 hours","53 minutes","5 minutes","3.6 days"],1,"0.01% of 525,600 minutes is about 53 minutes. Each extra nine divides the allowance by ten: 99.9% ≈ 8.8 hours, 99.999% ≈ 5 minutes."],
 ["Why add random jitter to exponential backoff?",["To make retries faster","So thousands of clients that failed together don't retry in synchronised waves that hit the recovering service at the same moment","To encrypt the retries","HTTP requires it"],1,"Without jitter, every client waits exactly 1 s, 2 s, 4 s… and the retries arrive as spikes. Random delays spread them out; retry budgets and circuit breakers keep retries from multiplying the load."],
 ["Which of these is still a single point of failure?",["Two app servers behind a load balancer in different zones","A primary database with a synchronous standby in another zone","Two app servers in one rack on one power circuit and one switch","Three replicas spread over three zones"],2,"Redundancy only helps if the copies fail independently. Shared power, network, zone or even the same config push can take them all down together."],
 ["The recommendation service is down. What does graceful degradation look like on a product page?",["Return a 500 for the whole page","Show the page without recommendations (or with a cached list of popular items) and keep checkout working","Retry until it comes back","Redirect everyone to a status page"],1,"Decide in advance which features are essential. Optional parts get a timeout and a fallback, so their failure removes a feature instead of the whole page."],
 {k:"out",code:R`import math
series = lambda *a: math.prod(a)            # every part is needed
parallel = lambda a, n: 1 - (1 - a) ** n    # any one of n copies is enough
print(round(series(0.9999, 0.999, 0.9995), 4), round(parallel(0.999, 2), 6))`,a:"0.9984 0.999999",why:"In series, availabilities multiply, so a chain is weaker than its weakest link (99.84%). In parallel, the system fails only if every copy fails: two independent 99.9% copies fail together 0.001² of the time, giving 99.9999%."},
 {k:"out",code:R`for a in (0.999, 0.9999, 0.99999):
    minutes = (1 - a) * 365 * 24 * 60
    print(a, round(minutes))`,a:"0.999 526\n0.9999 53\n0.99999 5",why:"A year has 525,600 minutes. Three nines allow almost nine hours, four nines under an hour, five nines about five minutes: less than a single slow manual failover."},
 {k:"val",q:"How many more failed requests can this month absorb before the SLO is broken, <code>remaining</code>?",code:R`slo = 0.999
requests = 2_000_000
failed = 1_500
budget = int(round(requests * (1 - slo)))
remaining = budget - failed`,a:"500",ev:"remaining",why:"A 99.9% SLO over 2 million requests allows 2,000 failures: the error budget. 1,500 are used, 500 remain. Teams use the budget to decide: plenty left → ship features; nearly gone → slow down and fix reliability."},
 {k:"pick",q:"Exponential backoff should double the wait after each attempt (0.1, 0.2, 0.4 … seconds, capped at 10). Which line is wrong?",code:R`def retry_delays(attempts, base=0.1, cap=10.0):
    delays = []
    for n in range(attempts):
        delays.append(min(cap, base * 2 * n))
    return delays`,o:["line 2","line 3","line 4","line 5"],a:2,why:"<code>base * 2 * n</code> grows linearly (0, 0.2, 0.4, 0.6…) and starts at zero. It should be <code>base * 2 ** n</code>. In production you'd then pick a random delay up to that value (full jitter)."}],
sum:`<p>Availability is the fraction of time (or of requests) a service works. <b>Nines</b> translate into downtime: 99.9% ≈ 8.8 hours a year, 99.99% ≈ 53 minutes, 99.999% ≈ 5 minutes. Components that are all required are in <b>series</b> and their availabilities multiply, so long chains get weaker. Redundant components are in <b>parallel</b>: the system fails only when all copies fail, if those failures are independent. Your promise can't be better than what your dependencies give you.</p><p>Design for failure: no single points of failure (redundancy across zones and regions, health checks and automatic failover), timeouts on every call, retries with exponential backoff, jitter and idempotency, circuit breakers and bulkheads, load shedding, and graceful degradation of optional features. Measure user-facing <b>SLIs</b>, set <b>SLOs</b>, and spend the <b>error budget</b> deliberately: alert on how fast it burns, and freeze risky changes when it runs out. Test failover regularly.</p>`,
gl:[["availability","The fraction of time or requests a service works correctly."],["single point of failure","A component whose failure stops the whole system."],["failover","Automatically switching to a standby when the primary fails."],["exponential backoff","Waiting longer after each failed attempt, usually doubling, up to a cap."],["jitter","Randomness added to retry delays so clients don't retry in sync."],["SLO","Service level objective: an internal reliability target, such as 99.9% of requests succeed."],["error budget","The failures an SLO allows (1 − SLO), spent on releases and incidents."],["graceful degradation","Dropping optional features instead of failing completely."]],
exr:"xd20",
vbest:{y:"3Lis4w4_bBc",t:"8 Most Important Tips for Designing Fault-Tolerant System",c:"ByteByteGo",m:"5:11"},
vmore:[["Back-of-the-envelope estimation (book chapter)","https://bytebytego.com/courses/system-design-interview/back-of-the-envelope-estimation","includes the table of availability nines and the downtime each allows"],["ByteByteGo newsletter","https://blog.bytebytego.com/","weekly illustrated deep dives, many on reliability and failure handling"]]});
}
