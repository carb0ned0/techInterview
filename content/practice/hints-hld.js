// High-level system design: each lesson's exercise (fill the blanks / fix the bugs), modelling the lesson's idea in
// small Python, and constraints for some of the lessons' older problems. The hints are in content/hints/.
{
// ---------- exercises (one per lesson, shown inline in Learn) ----------
P({id:"xd1",tp:"sysd",c:"hld.intro",t:"Review an interview's time plan (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A 45-minute system design interview goes through the stages in <code>STAGES</code>, in that order, with a rough budget in minutes for each. A log of what a candidate did is a list of <code>(start_minute, stage)</code> in time order; each stage lasts until the next entry starts (the last one until <code>end</code>). <code>durations(log, end)</code> returns a dict stage → minutes spent (a stage can appear twice; add its times). <code>review(log, end)</code> returns a list of notes: <code>"start with requirements"</code> if the log has entries but doesn't begin there (an empty log doesn't get this note), then for each stage in <code>STAGES</code> order <code>"missed &lt;stage&gt;"</code> if no time was spent on it, or <code>"too long on &lt;stage&gt;"</code> if it took more than twice its budget. Fill the blanks.`,
sig:"durations(log, end=45) / review(log, end=45)",
st:R`STAGES = ["requirements", "estimates", "api", "data model", "design", "deep dives", "wrap-up"]
BUDGET = {"requirements": 5, "estimates": 3, "api": 3, "data model": 4,
          "design": 10, "deep dives": 15, "wrap-up": 5}

def durations(log, end=45):
    spent = {}
    for i, (start, stage) in enumerate(log):
        stop = ___ if i + 1 < len(log) else ___
        spent[stage] = ___ + stop - start
    return spent

def review(log, end=45):
    notes = []
    if log and log[0][1] != ___:
        notes.append("start with requirements")
    spent = durations(log, end)
    for stage in STAGES:
        if spent.get(stage, 0) == 0:
            notes.append("missed " + stage)
        elif spent[stage] > ___:
            notes.append("too long on " + stage)
    return notes`,
T:[["durations([(0, 'requirements'), (5, 'design'), (30, 'deep dives')])","{'requirements': 5, 'design': 25, 'deep dives': 15}"],["durations([(0, 'design'), (10, 'requirements'), (12, 'design')], 20)","{'design': 18, 'requirements': 2}"],["review([(0, 'requirements'), (5, 'design'), (30, 'deep dives')])","['missed estimates', 'missed api', 'missed data model', 'too long on design', 'missed wrap-up']"],["review([(0, 'requirements'), (5, 'estimates'), (8, 'api'), (11, 'data model'), (15, 'design'), (25, 'deep dives'), (40, 'wrap-up')])","[]"],["review([(0, 'design'), (10, 'requirements'), (14, 'estimates'), (17, 'api'), (20, 'data model'), (24, 'deep dives'), (40, 'wrap-up')])","['start with requirements']"],["review([])","['missed requirements', 'missed estimates', 'missed api', 'missed data model', 'missed design', 'missed deep dives', 'missed wrap-up']"]],
h:["A stage ends when the next log entry starts.","A stage can appear twice, so add to what is already in the dict.","Too long means more than double the budget."],
sol:R`STAGES = ["requirements", "estimates", "api", "data model", "design", "deep dives", "wrap-up"]
BUDGET = {"requirements": 5, "estimates": 3, "api": 3, "data model": 4,
          "design": 10, "deep dives": 15, "wrap-up": 5}

def durations(log, end=45):
    spent = {}
    for i, (start, stage) in enumerate(log):
        stop = log[i + 1][0] if i + 1 < len(log) else end
        spent[stage] = spent.get(stage, 0) + stop - start
    return spent

def review(log, end=45):
    notes = []
    if log and log[0][1] != "requirements":
        notes.append("start with requirements")
    spent = durations(log, end)
    for stage in STAGES:
        if spent.get(stage, 0) == 0:
            notes.append("missed " + stage)
        elif spent[stage] > 2 * BUDGET[stage]:
            notes.append("too long on " + stage)
    return notes`,
why:`The framework is a clock as much as a list: requirements first, a few minutes each on estimates, API and data model, about ten on the high-level design and most of the rest on deep dives, with time left to wrap up. Reviewing a mock interview's timeline this way shows exactly where you drifted.`,
w:["Eyeball the notes after a mock interview and guess where the time went.","Turn the log into per-stage durations, then compare each with its budget and with zero.",["stop = next entry's start, or end for the last entry","add to spent[stage] so repeated stages accumulate","note a first stage other than requirements","for every stage in order: missed if 0, too long if over twice the budget"],"Using the entry's own start as its stop, or overwriting instead of adding when a stage appears twice."]});

P({id:"xd2",tp:"sysd",c:"hld.estimation",t:"A capacity estimate in one function (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Write the standard back-of-the-envelope estimate. <code>estimate(dau, writes_per_user, size_bytes, read_ratio, peak=3, per_server=1000, years=1)</code> returns a dict with: <code>write_qps</code> (average writes per second: users × writes per user ÷ 86,400, rounded), <code>read_qps</code> (write QPS × read ratio, rounded), <code>servers</code> (peak total QPS ÷ what one server handles, rounded up), <code>storage_tb</code> (bytes written over the years, 365-day years, in TB = 10¹² bytes, 1 decimal) and <code>egress_gbps</code> (read QPS × size, in gigabits per second, 1 decimal). Fill the blanks.`,
sig:"estimate(dau, writes_per_user, size_bytes, read_ratio, peak=3, per_server=1000, years=1)",
st:R`import math
DAY = 86_400

def estimate(dau, writes_per_user, size_bytes, read_ratio, peak=3, per_server=1000, years=1):
    write_qps = dau * writes_per_user / ___
    read_qps = write_qps * ___
    peak_qps = (write_qps + read_qps) * ___
    servers = math.___(peak_qps / per_server)
    storage_tb = dau * writes_per_user * size_bytes * ___ / 1e12
    egress_gbps = read_qps * size_bytes * ___ / 1e9
    return {"write_qps": round(write_qps), "read_qps": round(read_qps), "servers": servers,
            "storage_tb": round(storage_tb, 1), "egress_gbps": round(egress_gbps, 1)}`,
T:[["estimate(100_000_000, 2, 1000, 10)","{'write_qps': 2315, 'read_qps': 23148, 'servers': 77, 'storage_tb': 73.0, 'egress_gbps': 0.2}"],["estimate(10_000_000, 1, 200_000, 100, peak=2, per_server=5000)","{'write_qps': 116, 'read_qps': 11574, 'servers': 5, 'storage_tb': 730.0, 'egress_gbps': 18.5}"],["estimate(1_000_000, 10, 500, 5, years=5)['storage_tb']","9.1"],["estimate(1_000, 1, 100, 1)['servers']","1"],["estimate(864_000_000, 1, 1_000_000, 10)['egress_gbps']","800.0"]],
h:["A day has 86,400 seconds.","Storage grows by one day's writes 365 times a year.","Network bandwidth is in bits: 8 per byte."],
sol:R`import math
DAY = 86_400

def estimate(dau, writes_per_user, size_bytes, read_ratio, peak=3, per_server=1000, years=1):
    write_qps = dau * writes_per_user / DAY
    read_qps = write_qps * read_ratio
    peak_qps = (write_qps + read_qps) * peak
    servers = math.ceil(peak_qps / per_server)
    storage_tb = dau * writes_per_user * size_bytes * 365 * years / 1e12
    egress_gbps = read_qps * size_bytes * 8 / 1e9
    return {"write_qps": round(write_qps), "read_qps": round(read_qps), "servers": servers,
            "storage_tb": round(storage_tb, 1), "egress_gbps": round(egress_gbps, 1)}`,
why:`These five numbers are the whole recipe: average QPS from daily users, reads from the read/write ratio, servers from the peak, storage from size × retention, and bandwidth in bits. Each one answers a design question (how many servers, which database, whether a CDN is needed).`,
w:["Guess the scale from the user count alone.","Derive QPS from users, then servers from peak QPS, storage from retention and bandwidth from read traffic.",["writes/day ÷ 86,400 = write QPS","× read ratio = read QPS","(reads + writes) × peak ÷ per-server capacity, rounded up","writes/day × size × 365 × years","read QPS × size × 8 bits"],"Forgetting × 8 for bits, or rounding servers down so the peak overloads them."]});

P({id:"xd3",tp:"sysd",c:"hld.scaling",t:"Make the app tier stateless (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`Several identical <code>App</code> servers sit behind a round-robin load balancer and share one session store (a dict standing in for Redis). <code>run(n_servers, steps)</code> sends each step, <code>("login", user)</code> or <code>("whoami", token)</code>, to server <code>i % n_servers</code> and returns the results: login returns the token <code>"tok-" + user</code>, whoami returns the logged-in user or None. Any server must recognise a token issued by any other. <code>servers_needed(rps, per_server, target=0.7)</code> returns how many servers keep each one at or below the target utilisation, and never fewer than 2 (so one can fail). The code has three bugs. Find and fix them.`,
sig:"run(n_servers, steps) / servers_needed(rps, per_server, target=0.7)",
st:R`import math

class App:
    """One app server; store is shared by every server (like Redis)."""
    def __init__(self, store):
        self.store = store
        self.sessions = {}

    def login(self, user):
        token = "tok-" + user
        self.sessions[token] = user
        return token

    def whoami(self, token):
        return self.store.get(token)

def run(n_servers, steps):
    store = {}
    servers = [App(store) for _ in range(n_servers)]
    out = []
    for i, (action, arg) in enumerate(steps):
        app = servers[i % n_servers]
        out.append(app.login(arg) if action == "login" else app.whoami(arg))
    return out

def servers_needed(rps, per_server, target=0.7):
    return math.floor(rps / (per_server * target))`,
T:[["run(1, [('login', 'ann'), ('whoami', 'tok-ann')])","['tok-ann', 'ann']"],["run(2, [('login', 'ann'), ('whoami', 'tok-ann'), ('whoami', 'tok-ann')])","['tok-ann', 'ann', 'ann']"],["run(3, [('login', 'ann'), ('login', 'bo'), ('whoami', 'tok-bo'), ('whoami', 'tok-cy')])","['tok-ann', 'tok-bo', 'bo', None]"],["servers_needed(900, 100)","13"],["servers_needed(1000, 100, 0.5)","20"],["servers_needed(10, 100)","2"]],
h:["Where does login save the session, and where does whoami look?","900 requests at 70 per server need 12.9 servers.","A single server can't survive its own failure."],
sol:R`import math

class App:
    """One app server; store is shared by every server (like Redis)."""
    def __init__(self, store):
        self.store = store

    def login(self, user):
        token = "tok-" + user
        self.store[token] = user
        return token

    def whoami(self, token):
        return self.store.get(token)

def run(n_servers, steps):
    store = {}
    servers = [App(store) for _ in range(n_servers)]
    out = []
    for i, (action, arg) in enumerate(steps):
        app = servers[i % n_servers]
        out.append(app.login(arg) if action == "login" else app.whoami(arg))
    return out

def servers_needed(rps, per_server, target=0.7):
    return max(2, math.ceil(rps / (per_server * target)))`,
why:`Horizontal scaling only works when any server can handle any request, which means state lives in shared stores, not in one process's memory. And the number of servers comes from peak load at a safe utilisation, rounded up, with a floor that keeps you running when one machine dies.`,
w:["Add servers and hope sessions follow users.","Keep sessions in the shared store; size the pool by ceil(load / (capacity × target)) with a minimum of 2.",["login writes to self.store","whoami reads self.store","servers: math.ceil, not floor","max(2, …) for redundancy"],"Fixing only one server count (ceil) and forgetting the minimum, or keeping a local session copy \"as a cache\" that goes stale."]});

P({id:"xd4",tp:"sysd",c:"hld.lb",t:"A load balancer with health checks and draining (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Build a small load balancer. <code>report(server, ok)</code> records a health-check result: a server is taken out of rotation after <code>fails</code> failed checks <b>in a row</b> (a passing check resets the streak). <code>pick()</code> chooses, among servers that are healthy and not draining, the one with the fewest active requests (earliest in the list on ties), counts the request as active and returns the server, or None if no server is available. <code>done(server)</code> marks one of its requests finished. <code>drain(server)</code> stops new requests going to the server and returns True if it has no active requests (so it can be shut down now). Fill the blanks.`,
sig:"class LoadBalancer",
st:R`class LoadBalancer:
    def __init__(self, servers, fails=3):
        self.servers = list(servers)
        self.fails = fails
        self.streak = {s: 0 for s in servers}
        self.active = {s: 0 for s in servers}
        self.draining = set()

    def report(self, server, ok):
        self.streak[server] = ___ if ok else self.streak[server] + 1

    def healthy(self):
        return [s for s in self.servers
                if self.streak[s] ___ self.fails and s not in ___]

    def pick(self):
        pool = self.healthy()
        if not pool:
            return None
        server = ___(pool, key=lambda s: self.active[s])
        self.active[server] += 1
        return server

    def done(self, server):
        self.active[server] -= 1

    def drain(self, server):
        self.draining.add(server)
        return self.active[server] ___`,
setup:R`def picks(lb, n):
    return [lb.pick() for _ in range(n)]

def flaky():
    lb = LoadBalancer(["a", "b"], fails=2)
    lb.report("a", False)
    first = lb.healthy()
    lb.report("a", False)
    second = lb.healthy()
    lb.report("a", True)
    return first, second, lb.healthy()

def least():
    lb = LoadBalancer(["a", "b", "c"])
    p = picks(lb, 3)
    lb.done("b")
    return p + picks(lb, 2)

def deploy():
    lb = LoadBalancer(["a", "b"])
    p = picks(lb, 3)
    can_stop = lb.drain("a")
    later = picks(lb, 2)
    lb.done("a"); lb.done("a")
    return p, can_stop, later, lb.drain("a")

def outage():
    lb = LoadBalancer(["a"], fails=1)
    lb.report("a", False)
    return lb.pick()`,
T:[["picks(LoadBalancer(['a', 'b', 'c']), 4)","['a', 'b', 'c', 'a']"],["flaky()","(['a', 'b'], ['b'], ['a', 'b'])"],["least()","['a', 'b', 'c', 'b', 'a']"],["deploy()","(['a', 'b', 'a'], False, ['b', 'b'], True)"],["outage()","None"]],
h:["A passing check resets the streak to zero.","Healthy means fewer failures in a row than the limit, and not draining.","Least connections picks the minimum active count."],
sol:R`class LoadBalancer:
    def __init__(self, servers, fails=3):
        self.servers = list(servers)
        self.fails = fails
        self.streak = {s: 0 for s in servers}
        self.active = {s: 0 for s in servers}
        self.draining = set()

    def report(self, server, ok):
        self.streak[server] = 0 if ok else self.streak[server] + 1

    def healthy(self):
        return [s for s in self.servers
                if self.streak[s] < self.fails and s not in self.draining]

    def pick(self):
        pool = self.healthy()
        if not pool:
            return None
        server = min(pool, key=lambda s: self.active[s])
        self.active[server] += 1
        return server

    def done(self, server):
        self.active[server] -= 1

    def drain(self, server):
        self.draining.add(server)
        return self.active[server] == 0`,
why:`This is the core of every load balancer: health checks that need several failures in a row (so one slow check doesn't flap a server), least connections so slow requests don't pile up on one server, and draining so deploys don't cut off requests in flight.`,
w:["Send requests round robin and hope every server stays up.","Track a failure streak, active requests and a draining set per server; pick the least-loaded eligible server.",["report: reset to 0 on success, +1 on failure","healthy: streak < fails and not draining","pick: min active count among healthy, then count it","drain: mark, then safe to stop when active == 0"],"Counting total failures instead of failures in a row, so a server that failed once a week ago is eventually removed."]});

P({id:"xd5",tp:"sysd",c:"hld.caching",t:"Cache-aside with TTL, LRU and invalidation (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Write a cache-aside cache in front of a database (a dict). <code>get(key, now)</code> returns a cached value if it hasn't expired (it then becomes the most recently used); otherwise it deletes any expired entry, reads the database (counting <code>db_reads</code>), and caches the value with expiry <code>now + ttl</code>, evicting the least recently used entry when there are more than <code>capacity</code>. A missing key (None) is returned but not cached. <code>write(key, value)</code> updates the database and invalidates the cached entry. Fill the blanks.`,
sig:"class Cache(db, capacity, ttl)",
st:R`from collections import OrderedDict

class Cache:
    def __init__(self, db, capacity, ttl):
        self.db, self.capacity, self.ttl = db, capacity, ttl
        self.data = OrderedDict()          # key -> (value, expires_at)
        self.db_reads = 0

    def get(self, key, now):
        if key in self.data:
            value, expires_at = self.data[key]
            if ___:
                self.data.___(key)
                return value
            del self.data[key]
        self.db_reads += 1
        value = self.db.get(key)
        if value is not None:
            self.data[key] = (value, ___)
            if len(self.data) > self.capacity:
                self.data.popitem(last=___)
        return value

    def write(self, key, value):
        self.db[key] = value
        ___`,
setup:R`def trace(cap, ttl, steps):
    c = Cache({"a": 1, "b": 2, "c": 3}, cap, ttl)
    out = []
    for step in steps:
        if step[0] == "get":
            out.append(c.get(step[1], step[2]))
        else:
            c.write(step[1], step[2])
    return out, c.db_reads, list(c.data)`,
T:[["trace(2, 100, [('get', 'a', 0), ('get', 'a', 1), ('get', 'b', 2)])","([1, 1, 2], 2, ['a', 'b'])"],["trace(2, 10, [('get', 'a', 0), ('get', 'a', 9), ('get', 'a', 10)])","([1, 1, 1], 2, ['a'])"],["trace(2, 100, [('get', 'a', 0), ('get', 'b', 1), ('get', 'a', 2), ('get', 'c', 3), ('get', 'b', 4)])","([1, 2, 1, 3, 2], 4, ['c', 'b'])"],["trace(2, 100, [('get', 'a', 0), ('write', 'a', 42), ('get', 'a', 1)])","([1, 42], 2, ['a'])"],["trace(2, 100, [('get', 'zz', 0), ('get', 'zz', 1)])","([None, None], 2, [])"]],
h:["An entry is fresh while now is before its expiry.","OrderedDict.move_to_end marks a key as most recently used.","On a write, delete the cached key rather than updating it."],
sol:R`from collections import OrderedDict

class Cache:
    def __init__(self, db, capacity, ttl):
        self.db, self.capacity, self.ttl = db, capacity, ttl
        self.data = OrderedDict()          # key -> (value, expires_at)
        self.db_reads = 0

    def get(self, key, now):
        if key in self.data:
            value, expires_at = self.data[key]
            if now < expires_at:
                self.data.move_to_end(key)
                return value
            del self.data[key]
        self.db_reads += 1
        value = self.db.get(key)
        if value is not None:
            self.data[key] = (value, now + self.ttl)
            if len(self.data) > self.capacity:
                self.data.popitem(last=False)
        return value

    def write(self, key, value):
        self.db[key] = value
        self.data.pop(key, None)`,
why:`This is the cache most designs draw: cache-aside reads, a TTL that bounds staleness, LRU to stay within memory, and invalidate-on-write so the next read loads the truth. Not caching misses here is a choice: production systems often cache "not found" briefly to stop penetration by bad keys.`,
w:["Read the database every time, or cache forever and serve stale data.","Serve fresh hits from an LRU-ordered dict; on a miss read the database and cache with an expiry; delete the key on writes.",["hit: present and now < expires_at → move_to_end, return","expired: delete, then treat as a miss","miss: count a db read, cache (value, now + ttl) unless None","over capacity: popitem(last=False)","write: update db, pop the cached key"],"Treating now == expires_at as fresh, or writing the new value into the cache on update."]});

// ---------- constraints for the lessons' older problems ----------
// hld.intro
PX("zh1",{cons:["Up to 100 steps; counts are non-negative integers","Kinds are among the five listed"]});
PX("zh2",{cons:["Plans nest at most 20 levels deep","0 ≤ p99_single ≤ 1, 1 ≤ n ≤ 10⁴"]});
PX("lh31",{cons:["1 ≤ number of tiers ≤ 100","calls_per_request > 0; all capacities positive"]});
PX("bhld-intro-1",{cons:["0 ≤ len(calls) ≤ 1000"]});
PX("bhld-intro-2",{cons:["Up to 100 stages of up to 100 calls"]});
PX("bhld-intro-3",{cons:["Up to 100 stages of up to 100 calls"]});
// hld.estimation
PX("sd1",{cons:["All inputs are positive; dau ≤ 10¹⁰"]});
PX("sd2",{cons:["All inputs are positive"]});
PX("lh28",{cons:["All inputs are positive; dau ≤ 10¹⁰"]});
PX("lh32",{cons:["1 ≤ years ≤ 50; 0 ≤ growth ≤ 10"]});
PX("bhld-estimation-1",{cons:["Units are B, KB, MB, GB, TB or PB (any case)"]});
PX("bhld-estimation-2",{cons:["0 ≤ n ≤ 10²⁰"]});
PX("bhld-estimation-3",{cons:["All inputs are non-negative"]});
// hld.scaling
PX("sd3",{cons:["1 ≤ n ≤ 100; up to 10⁴ requests"]});
PX("zh3",{cons:["Up to 10⁴ minutes; all loads ≥ 0"]});
PX("lh33",{cons:["Up to 10⁴ minutes; cap ≥ 1; warmup ≥ 0"]});
PX("bhld-scaling-2",{cons:["Up to 10⁴ users"]});
PX("bhld-scaling-3",{cons:["Times are non-decreasing integers"]});
// hld.lb
PX("sd4",{cons:["1 ≤ number of servers ≤ 100; weights ≥ 1; n ≤ 10⁴"]});
PX("sd5",{cons:["1 ≤ n ≤ 100; up to 10⁴ requests, sorted by arrival"]});
PX("lh1",{cons:["Up to 1,000 servers, each with up to 1,000 results"]});
PX("lh34",{cons:["Up to 1,000 ring positions and 10⁴ keys; c ≥ 1"]});
PX("bhld-lb-1",{cons:["1 ≤ len(servers) ≤ 100; 0 ≤ n ≤ 10⁴"]});
PX("bhld-lb-2",{cons:["Every end matches an earlier start"]});
PX("bhld-lb-3",{cons:["Weights ≥ 1; n ≤ 10⁴"]});
// hld.caching
PX("sd6",{cons:["Up to 10⁵ events with non-decreasing times; ttl ≥ 1"]});
PX("sd7",{cons:["1 ≤ len(trace) ≤ 10⁴; capacities ≥ 1"]});
PX("sd8",{cons:["Up to 10⁵ writes; flush_every ≥ 1"]});
PX("lh35",{cons:["Up to 10⁴ requests; latency, ttl ≥ 1"]});
PX("bhld-caching-1",{cons:["capacity ≥ 1"]});

// ---------- exercises, part 2 ----------
P({id:"xd6",tp:"sysd",c:"hld.cdn",t:"A CDN edge that obeys Cache-Control (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Model a CDN. <code>nearest(latency)</code> returns the edge with the lowest latency from a dict edge → ms. <code>shared_ttl(header)</code> reads a <code>Cache-Control</code> header (comma-separated directives, optional <code>=value</code>, any case, spaces allowed) and returns how long a shared cache may keep the response: 0 if <code>private</code> or <code>no-store</code> is present, else <code>s-maxage</code> if present, else <code>max-age</code>, else 0. <code>Edge(origin)</code> caches responses from <code>origin</code>, a dict path → (body, header): <code>get(path, now)</code> returns <code>(body, "HIT")</code> while a cached copy is fresh (now &lt; expiry), otherwise fetches from the origin (counting <code>origin_hits</code>), caches it for its TTL if that is above 0, and returns <code>(body, "MISS")</code>. <code>purge(path)</code> removes a cached copy. Fill the blanks.`,
sig:"nearest(latency) / shared_ttl(header) / class Edge",
st:R`def nearest(latency):
    return ___(latency, key=latency.get)

def shared_ttl(header):
    d = {}
    for part in header.split(","):
        name, _, value = part.strip().___("=")
        if name:
            d[name.strip().lower()] = value.strip()
    if "private" in d or ___ in d:
        return 0
    return int(d.get("s-maxage", d.get(___, 0)))

class Edge:
    def __init__(self, origin):
        self.origin = origin
        self.cache = {}            # path -> (body, expires_at)
        self.origin_hits = 0

    def get(self, path, now):
        if path in self.cache and now < self.cache[path][1]:
            return self.cache[path][0], "HIT"
        self.origin_hits += 1
        body, header = self.origin[path]
        ttl = shared_ttl(header)
        if ___:
            self.cache[path] = (body, ___)
        return body, "MISS"

    def purge(self, path):
        self.cache.pop(path, None)`,
setup:R`ORIGIN = {"/logo.png": ("PNG", "public, max-age=60, s-maxage=600"),
          "/me": ("ann", "private, max-age=60"),
          "/news": ("v1", "Max-Age=30")}

def visit(steps):
    e = Edge(dict(ORIGIN))
    out = []
    for step in steps:
        if step[0] == "purge":
            e.purge(step[1])
        else:
            out.append(e.get(step[0], step[1])[1])
    return out, e.origin_hits`,
T:[["nearest({'lon': 12, 'fra': 9, 'nyc': 80})","'fra'"],["[shared_ttl('public, max-age=60, s-maxage=600'), shared_ttl('max-age=60'), shared_ttl('private, max-age=60'), shared_ttl('no-store'), shared_ttl(''), shared_ttl(' Max-Age = 30')]","[600, 60, 0, 0, 0, 30]"],["visit([('/logo.png', 0), ('/logo.png', 599), ('/logo.png', 600)])","(['MISS', 'HIT', 'MISS'], 2)"],["visit([('/me', 0), ('/me', 1)])","(['MISS', 'MISS'], 2)"],["visit([('/news', 0), ('/news', 10), ('purge', '/news'), ('/news', 11)])","(['MISS', 'HIT', 'MISS'], 2)"]],
h:["min with a key picks the smallest value's key.","str.partition splits at the first '=' and always returns three parts.","Cache only when the TTL is positive, until now + ttl."],
sol:R`def nearest(latency):
    return min(latency, key=latency.get)

def shared_ttl(header):
    d = {}
    for part in header.split(","):
        name, _, value = part.strip().partition("=")
        if name:
            d[name.strip().lower()] = value.strip()
    if "private" in d or "no-store" in d:
        return 0
    return int(d.get("s-maxage", d.get("max-age", 0)))

class Edge:
    def __init__(self, origin):
        self.origin = origin
        self.cache = {}            # path -> (body, expires_at)
        self.origin_hits = 0

    def get(self, path, now):
        if path in self.cache and now < self.cache[path][1]:
            return self.cache[path][0], "HIT"
        self.origin_hits += 1
        body, header = self.origin[path]
        ttl = shared_ttl(header)
        if ttl > 0:
            self.cache[path] = (body, now + ttl)
        return body, "MISS"

    def purge(self, path):
        self.cache.pop(path, None)`,
why:`This is a pull CDN in miniature: route to the nearest edge, cache by URL for as long as the origin's headers allow (with <code>s-maxage</code> for shared caches), never store private responses, and purge when you must. In production, versioned file names make most purges unnecessary.`,
w:["Serve everything from the origin, or cache everything for a fixed time.","Pick the nearest edge; parse Cache-Control into a dict; cache by path with an expiry from s-maxage or max-age; skip private and no-store.",["nearest = min by latency","split on ',', strip, partition('='), lower-case names","private / no-store → 0; else s-maxage, else max-age, else 0","hit while now < expiry; on a miss fetch, count it, cache if ttl > 0","purge pops the path"],"Treating names case-sensitively or not stripping spaces, so ' Max-Age = 30' gives no TTL; or caching a private response."]});

P({id:"xd7",tp:"sysd",c:"hld.sqlnosql",t:"A transaction and a query-shaped table (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`Two stores, two jobs. <code>transfer(accounts, src, dst, amount)</code> moves money between accounts in a dict and must behave like a SQL transaction: if the amount isn't positive, either account doesn't exist, or <code>src</code> lacks the funds, nothing changes and it returns False; otherwise both balances change and it returns True. <code>build_posts_by_user(posts)</code> builds a wide-column-style table for one query: partition key = user, rows sorted newest first by timestamp; posts are <code>(user, ts, text)</code>. <code>latest(table, user, k)</code> returns the texts of that user's k newest posts, or [] for an unknown user. The code has three bugs. Find and fix them.`,
sig:"transfer(accounts, src, dst, amount) / build_posts_by_user(posts) / latest(table, user, k)",
st:R`def transfer(accounts, src, dst, amount):
    if amount <= 0 or src not in accounts or accounts[src] < amount:
        return False
    accounts[src] -= amount
    if dst not in accounts:
        return False
    accounts[dst] += amount
    return True

def build_posts_by_user(posts):
    table = {}
    for user, ts, text in posts:
        table.setdefault(user, []).append((ts, text))
    for rows in table.values():
        rows.sort()
    return table

def latest(table, user, k):
    return [text for ts, text in table[user][:k]]`,
setup:R`def try_transfer(src, dst, amount):
    accounts = {"a": 100, "b": 50}
    ok = transfer(accounts, src, dst, amount)
    return ok, accounts

POSTS = [("ann", 3, "third"), ("bo", 1, "hi"), ("ann", 1, "first"), ("ann", 2, "second")]`,
T:[["try_transfer('a', 'b', 30)","(True, {'a': 70, 'b': 50 + 30})"],["try_transfer('a', 'zz', 30)","(False, {'a': 100, 'b': 50})"],["try_transfer('b', 'a', 51)","(False, {'a': 100, 'b': 50})"],["try_transfer('a', 'b', 0)","(False, {'a': 100, 'b': 50})"],["latest(build_posts_by_user(POSTS), 'ann', 2)","['third', 'second']"],["latest(build_posts_by_user(POSTS), 'bo', 5)","['hi']"],["latest(build_posts_by_user(POSTS), 'cy', 3)","[]"]],
h:["A transaction checks everything before changing anything.","Newest first means the largest timestamp first.","dict[key] raises KeyError for a missing user."],
sol:R`def transfer(accounts, src, dst, amount):
    if amount <= 0 or src not in accounts or dst not in accounts or accounts[src] < amount:
        return False
    accounts[src] -= amount
    accounts[dst] += amount
    return True

def build_posts_by_user(posts):
    table = {}
    for user, ts, text in posts:
        table.setdefault(user, []).append((ts, text))
    for rows in table.values():
        rows.sort(reverse=True)
    return table

def latest(table, user, k):
    return [text for ts, text in table.get(user, [])[:k]]`,
why:`The two halves show why both kinds of database exist. Money needs all-or-nothing updates, which relational databases give you as transactions. A feed needs one fast read pattern, which a wide-column table gives you if you store each user's rows already sorted the way the query wants them.`,
w:["Change balances as you go and sort at read time.","Validate everything before writing; store each partition pre-sorted for its query; treat a missing partition as empty.",["check amount, both accounts and funds first","then debit and credit","sort each user's rows newest first when building","table.get(user, []) then slice k"],"Leaving a half-done transfer when the second step fails: the classic partial update that transactions exist to prevent."]});

P({id:"xd8",tp:"sysd",c:"hld.datamodel",t:"Model chat messages for their main query (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`The chat screen asks for "the newest k messages in a chat, optionally before a timestamp", and the chat list shows a message count per chat. Model it for a store of partitions: <code>table</code> maps a partition key <code>"CHAT#&lt;chat_id&gt;"</code> to a dict sort key → text, where the sort key is <code>"MSG#"</code> + the timestamp zero-padded to 10 digits + <code>"#"</code> + the message id (so string order is time order). <code>counts</code> is a denormalised dict chat_id → number of messages, updated on every write. <code>recent(table, chat_id, k, before=None)</code> returns texts newest first, only messages with timestamp &lt; <code>before</code> if it is given. Fill the blanks.`,
sig:"put_message(table, counts, chat_id, ts, msg_id, text) / recent(table, chat_id, k, before=None)",
st:R`def sort_key(ts, msg_id=""):
    return "MSG#" + ___ % ts + "#" + msg_id

def put_message(table, counts, chat_id, ts, msg_id, text):
    part = table.setdefault(___, {})
    part[sort_key(ts, msg_id)] = text
    counts[chat_id] = ___ + 1

def recent(table, chat_id, k, before=None):
    part = table.get("CHAT#" + chat_id, {})
    keys = sorted(part, reverse=___)
    if before is not None:
        keys = [s for s in keys if s < sort_key(before)]
    return [part[s] for s in ___]`,
setup:R`def chat():
    table, counts = {}, {}
    put_message(table, counts, "c1", 9, "m1", "hi")
    put_message(table, counts, "c1", 10, "m2", "hello")
    put_message(table, counts, "c2", 5, "m3", "yo")
    put_message(table, counts, "c1", 100, "m4", "bye")
    return table, counts`,
T:[["sort_key(42, 'm9')","'MSG#0000000042#m9'"],["chat()[1]","{'c1': 3, 'c2': 1}"],["recent(chat()[0], 'c1', 2)","['bye', 'hello']"],["recent(chat()[0], 'c1', 10, before=100)","['hello', 'hi']"],["recent(chat()[0], 'zz', 3)","[]"],["sorted(chat()[0])","['CHAT#c1', 'CHAT#c2']"]],
h:["\"%010d\" pads a number with zeros to 10 digits.","The partition key is \"CHAT#\" plus the chat id.","Newest first means sorting the sort keys in reverse."],
sol:R`def sort_key(ts, msg_id=""):
    return "MSG#" + "%010d" % ts + "#" + msg_id

def put_message(table, counts, chat_id, ts, msg_id, text):
    part = table.setdefault("CHAT#" + chat_id, {})
    part[sort_key(ts, msg_id)] = text
    counts[chat_id] = counts.get(chat_id, 0) + 1

def recent(table, chat_id, k, before=None):
    part = table.get("CHAT#" + chat_id, {})
    keys = sorted(part, reverse=True)
    if before is not None:
        keys = [s for s in keys if s < sort_key(before)]
    return [part[s] for s in keys[:k]]`,
why:`Every choice here comes from the query: one partition per chat so the screen reads one place, a time-ordered sort key so "newest first" is a range read (and zero-padding so string order is time order), and a counter kept on write so the chat list never counts rows. The <code>before</code> filter is how infinite scroll pages backwards.`,
w:["Store messages in one big list and sort and count on every read.","Partition by chat, sort by padded timestamp, keep a counter on write, read newest first with an optional cursor.",["sort key: 'MSG#' + '%010d' % ts + '#' + id","partition 'CHAT#' + chat_id","counter: counts.get(chat_id, 0) + 1","sorted(..., reverse=True), filter < sort_key(before), take k"],"Unpadded timestamps: 'MSG#100' sorts before 'MSG#9', so the newest message shows up in the middle."]});

P({id:"xd9",tp:"sysd",c:"hld.sharding",t:"A shard router with logical shards (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`Keys are hashed into 16 <b>logical shards</b> (the int of the first 8 hex digits of the key's MD5, modulo 16), and a mapping logical shard → node says where each one lives. <code>node_for(key, mapping)</code> routes a key. <code>scatter(keys, mapping)</code> groups the keys of a multi-key read by node, returning a dict node → sorted keys (nodes in sorted order). <code>add_node(mapping, new_node, every)</code> returns <code>(new_mapping, moved)</code>: a <b>new</b> mapping in which every logical shard whose number is divisible by <code>every</code> moves to <code>new_node</code>, and the sorted list of moved shard numbers; the old mapping must not change. The code has three bugs. Find and fix them.`,
sig:"logical_shard(key) / node_for(key, mapping) / scatter(keys, mapping) / add_node(mapping, new_node, every)",
st:R`import hashlib
LOGICAL = 16

def logical_shard(key):
    return ord(key[0]) % LOGICAL

def node_for(key, mapping):
    return mapping[logical_shard(key)]

def scatter(keys, mapping):
    out = {}
    for k in keys:
        out[node_for(k, mapping)] = [k]
    return {n: sorted(v) for n, v in sorted(out.items())}

def add_node(mapping, new_node, every):
    new = mapping
    moved = []
    for s in sorted(mapping):
        if s % every == 0:
            new[s] = new_node
            moved.append(s)
    return new, moved`,
setup:R`M = {s: "db%d" % (s % 2) for s in range(16)}

def grow():
    old = dict(M)
    new, moved = add_node(old, "db2", 4)
    return old == M, moved, sum(new[s] == "db2" for s in new)`,
T:[["[logical_shard(k) for k in ('user1', 'user2', 'user3', 'apple', 'avocado')]","[14, 11, 7, 14, 2]"],["[node_for(k, M) for k in ('user1', 'user2', 'user3')]","['db0', 'db1', 'db1']"],["scatter(['user1', 'user2', 'user3', 'user4', 'user5'], M)","{'db0': ['user1', 'user5'], 'db1': ['user2', 'user3', 'user4']}"],["sum(len(v) for v in scatter(['k%d' % i for i in range(50)], M).values())","50"],["grow()","(True, [0, 4, 8, 12], 4)"]],
h:["Two keys with the same first letter should not have to share a shard.","Assigning out[node] = [k] throws away the keys already there.","new = mapping doesn't copy the dict."],
sol:R`import hashlib
LOGICAL = 16

def logical_shard(key):
    return int(hashlib.md5(key.encode()).hexdigest()[:8], 16) % LOGICAL

def node_for(key, mapping):
    return mapping[logical_shard(key)]

def scatter(keys, mapping):
    out = {}
    for k in keys:
        out.setdefault(node_for(k, mapping), []).append(k)
    return {n: sorted(v) for n, v in sorted(out.items())}

def add_node(mapping, new_node, every):
    new = dict(mapping)
    moved = []
    for s in sorted(mapping):
        if s % every == 0:
            new[s] = new_node
            moved.append(s)
    return new, moved`,
why:`Hashing the whole key spreads load; a fixed number of logical shards means a key's shard never changes, so adding a node only moves the logical shards you hand to it (here 4 of 16, a quarter of the data, instead of most of it with <code>hash % N</code>). Scatter-gather is the price of queries that span keys on different nodes.`,
w:["Route by first letter and rehash everything when adding a node.","Hash the full key into fixed logical shards; route via a shard → node table; grow by copying the table and reassigning a few shards.",["md5 of the whole key, first 8 hex digits, % 16","node = mapping[shard]","scatter: setdefault(node, []).append(key)","add_node: copy, reassign shards divisible by every, list them"],"Editing the live mapping in place: routers that still hold the old table suddenly route differently before any data has moved."]});

P({id:"xd10",tp:"sysd",c:"hld.replication",t:"Leader, followers, lag and failover (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Model single-leader replication over a log of <code>(key, value)</code> writes. Each follower has an applied position (how many log entries it has applied). <code>write(key, value)</code> appends to the log and returns the write's position (1, 2, …); in <code>sync</code> mode every follower applies it before the write returns. <code>catch_up(f, n)</code> lets follower f apply up to n more entries. <code>value(upto, key)</code> is the key's latest value among the first <code>upto</code> entries (None if none). <code>read(key, min_pos=0)</code> returns <code>(source, value)</code> from the first follower (in order) whose position is ≥ <code>min_pos</code>, else from the leader (read-your-writes when a client passes its last write's position). <code>failover()</code> promotes the most up-to-date follower (first on ties) and returns <code>(name, lost)</code>, lost being the log entries it never applied. Fill the blanks.`,
sig:"class Replicated(followers, sync=False)",
st:R`class Replicated:
    def __init__(self, followers, sync=False):
        self.log = []
        self.applied = {f: 0 for f in followers}
        self.sync = sync

    def write(self, key, value):
        self.log.append((key, value))
        if ___:
            for f in self.applied:
                self.applied[f] = ___
        return len(self.log)

    def catch_up(self, f, n):
        self.applied[f] = ___(len(self.log), self.applied[f] + n)

    def value(self, upto, key):
        val = None
        for k, v in self.log[___]:
            if k == key:
                val = v
        return val

    def read(self, key, min_pos=0):
        for f, pos in self.applied.items():
            if pos ___ min_pos:
                return f, self.value(pos, key)
        return "leader", self.value(len(self.log), key)

    def failover(self):
        best = max(self.applied, key=self.applied.get)
        return best, ___`,
setup:R`def lagging():
    r = Replicated(["f1", "f2"])
    r.write("name", "Ann")
    r.catch_up("f1", 5)
    pos = r.write("name", "Annie")
    return r.read("name"), r.read("name", min_pos=pos), r.failover()

def synced():
    r = Replicated(["f1", "f2"], sync=True)
    r.write("a", 1)
    pos = r.write("a", 2)
    return r.read("a", min_pos=pos), r.failover()

def partial():
    r = Replicated(["f1", "f2", "f3"])
    for i in range(10):
        r.write("k", i)
    r.catch_up("f1", 4); r.catch_up("f2", 7); r.catch_up("f3", 7)
    return r.applied, r.failover()`,
T:[["lagging()","(('f1', 'Ann'), ('leader', 'Annie'), ('f1', 1))"],["synced()","(('f1', 2), ('f1', 0))"],["partial()","({'f1': 4, 'f2': 7, 'f3': 7}, ('f2', 3))"],["Replicated(['f']).value(0, 'x')","None"],["Replicated(['f']).failover()","('f', 0)"]],
h:["Only sync mode updates the followers inside write.","A follower can't apply past the end of the log.","Entries a promoted follower never applied are lost."],
sol:R`class Replicated:
    def __init__(self, followers, sync=False):
        self.log = []
        self.applied = {f: 0 for f in followers}
        self.sync = sync

    def write(self, key, value):
        self.log.append((key, value))
        if self.sync:
            for f in self.applied:
                self.applied[f] = len(self.log)
        return len(self.log)

    def catch_up(self, f, n):
        self.applied[f] = min(len(self.log), self.applied[f] + n)

    def value(self, upto, key):
        val = None
        for k, v in self.log[:upto]:
            if k == key:
                val = v
        return val

    def read(self, key, min_pos=0):
        for f, pos in self.applied.items():
            if pos >= min_pos:
                return f, self.value(pos, key)
        return "leader", self.value(len(self.log), key)

    def failover(self):
        best = max(self.applied, key=self.applied.get)
        return best, len(self.log) - self.applied[best]`,
why:`One small class shows the whole trade-off: asynchronous followers lag, so a plain read can be stale; passing your write's log position gives read-your-writes; and when the leader dies, promoting the most advanced follower still loses whatever it never applied, unless writes were replicated synchronously.`,
w:["Assume every copy always has the latest data.","Track each follower's applied position in the log; derive values, freshness and failover loss from it.",["sync: set every follower to len(log) on write","catch_up: min(len(log), pos + n)","value: scan log[:upto]","read: first follower with pos >= min_pos, else leader","failover: max position; lost = len(log) - pos"],"Letting catch_up run past the end of the log, so a follower claims writes that don't exist yet."]});

// hld.cdn
PX("sd9",{cons:["Up to 10⁴ requests; every region has at least one edge"]});
PX("zh4",{cons:["Header names are lowercase; values are well-formed"]});
PX("lh36",{cons:["Up to 10⁴ requests in time order; ttl ≥ 1"]});
// hld.sqlnosql
PX("zh5",{cons:["Up to 10⁴ users and 10⁵ posts"]});
PX("lh29",{cons:["Up to 10⁵ orders"]});
PX("lh37",{cons:["Up to 10⁵ operations"]});
// hld.datamodel
PX("sd10",{cons:["Up to 10⁴ posts; timestamps are distinct"]});
PX("zh7",{cons:["Up to 10⁵ items"]});
PX("lh4",{cons:["Up to 10⁵ rows"]});
PX("lh38",{cons:["Up to 10⁵ readings; timestamps ≥ 0"]});
// hld.sharding
PX("sd11",{cons:["1 ≤ len(keys) ≤ 10⁴; 1 ≤ n ≤ 1000"]});
PX("sd12",{cons:["1 ≤ n ≤ 1000; at least one request"]});
PX("lh39",{cons:["Up to 10⁴ logical shards and 100 nodes"]});
// hld.replication
PX("sd13",{cons:["Up to 10⁴ events in time order; lag ≥ 0"]});
PX("zh8",{cons:["Up to 10⁵ events in time order"]});
PX("lh40",{cons:["Up to 100 followers"]});

// ---------- exercises, part 3 ----------
P({id:"xd11",tp:"sysd",c:"hld.consistenthash",t:"A hash ring with virtual nodes and replicas (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Build a consistent-hash ring. <code>h(s)</code> is the int of the first 8 hex digits of the MD5 of s (stable across processes, unlike <code>hash()</code>). Each node is placed at <code>vnodes</code> points <code>h(node + "#" + str(i))</code>, kept in a sorted list of <code>(position, node)</code>. <code>owners(key, k=1)</code> walks clockwise from <code>h(key)</code> (the first point with position ≥ the key's hash, wrapping around the end) and returns the first <code>k</code> <b>distinct</b> nodes: the key's owner followed by its replicas. <code>add(node)</code> and <code>remove(node)</code> change membership. Fill the blanks.`,
sig:"class Ring(nodes, vnodes=50)",
st:R`import bisect, hashlib

def h(s):
    return int(hashlib.md5(s.encode()).hexdigest()[:8], 16)

class Ring:
    def __init__(self, nodes, vnodes=50):
        self.vnodes = vnodes
        self.points = []
        for n in nodes:
            self.add(n)

    def add(self, node):
        for i in range(self.vnodes):
            bisect.insort(self.points, (h(___), node))

    def remove(self, node):
        self.points = [p for p in self.points if ___]

    def owners(self, key, k=1):
        i = bisect.bisect_left(self.points, (h(key), ""))
        out = []
        for step in range(len(self.points)):
            node = self.points[(i + step) ___][1]
            if ___:
                out.append(node)
                if len(out) == k:
                    break
        return out`,
setup:R`KEYS = ["key%d" % i for i in range(1000)]

def moved_share(nodes, extra):
    r = Ring(nodes)
    before = {k: r.owners(k)[0] for k in KEYS}
    r.add(extra)
    after = {k: r.owners(k)[0] for k in KEYS}
    moved = [k for k in KEYS if before[k] != after[k]]
    return round(len(moved) / len(KEYS), 1), all(after[k] == extra for k in moved)

def removal_only_moves_its_keys():
    r = Ring(["A", "B", "C", "D"])
    before = {k: r.owners(k)[0] for k in KEYS}
    r.remove("B")
    return all(r.owners(k)[0] == before[k] for k in KEYS if before[k] != "B")`,
T:[["Ring(['A', 'B', 'C']).owners('user:42')","['B']"],["Ring(['A', 'B', 'C']).owners('user:42', 3)","['B', 'A', 'C']"],["sorted(Ring(['A', 'B', 'C', 'D']).owners('cart:7', 2))","['B', 'D']"],["moved_share(['A', 'B', 'C', 'D'], 'E')","(0.2, True)"],["removal_only_moves_its_keys()","True"],["[Ring(['A', 'B', 'C'], vnodes=10).owners('key%d' % i)[0] for i in range(6)]","['A', 'B', 'A', 'C', 'C', 'C']"]],
h:["Each virtual node's label is the node name, '#', and its number.","Removing a node drops all of its points.","Wrap around the end of the list with modulo; skip nodes already chosen."],
sol:R`import bisect, hashlib

def h(s):
    return int(hashlib.md5(s.encode()).hexdigest()[:8], 16)

class Ring:
    def __init__(self, nodes, vnodes=50):
        self.vnodes = vnodes
        self.points = []
        for n in nodes:
            self.add(n)

    def add(self, node):
        for i in range(self.vnodes):
            bisect.insort(self.points, (h(node + "#" + str(i)), node))

    def remove(self, node):
        self.points = [p for p in self.points if p[1] != node]

    def owners(self, key, k=1):
        i = bisect.bisect_left(self.points, (h(key), ""))
        out = []
        for step in range(len(self.points)):
            node = self.points[(i + step) % len(self.points)][1]
            if node not in out:
                out.append(node)
                if len(out) == k:
                    break
        return out`,
why:`The tests check the two properties that make the ring worth using: adding a fifth node moves about a fifth of the keys, all of them to the new node; removing a node moves only that node's keys. Walking on to the next distinct nodes gives every client the same replica list with no lookup table.`,
w:["Route with hash % N and move most keys on every change.","Sorted ring of (hash, node) points, many per node; binary-search the key's hash; walk clockwise collecting distinct nodes.",["add: insort vnodes points labelled node#i","remove: filter out the node's points","owners: bisect_left for the start","step around with % len(points)","collect distinct nodes until k"],"Counting two virtual nodes of the same server as two replicas."]});

P({id:"xd12",tp:"sysd",c:"hld.cap",t:"Quorum reads and writes during failures (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A key is stored on <code>n</code> replicas, each holding <code>(version, value)</code>. Replicas in <code>down</code> can't be reached (a partition or a crash). <code>write(value)</code> needs <code>w</code> reachable replicas: if there are fewer it refuses (returns False, the consistent choice); otherwise it bumps the version and writes to the <b>first</b> <code>w</code> reachable replicas (lowest index first). <code>read()</code> needs <code>r</code> reachable replicas, else returns <code>(None, "error")</code>; it asks the <b>last</b> <code>r</code> reachable replicas, returns the value with the highest version with <code>"ok"</code>, and repairs the replicas it asked that were behind (read repair). <code>strong()</code> says whether every read quorum overlaps every write quorum. Fill the blanks.`,
sig:"class Quorum(n, w, r)",
st:R`class Quorum:
    def __init__(self, n, w, r):
        self.n, self.w, self.r = n, w, r
        self.replicas = [(0, None)] * n
        self.down = set()
        self.version = 0

    def strong(self):
        return ___

    def alive(self):
        return [i for i in range(self.n) if i not in self.down]

    def write(self, value):
        up = self.alive()
        if len(up) < ___:
            return False
        self.version += 1
        for i in up[___]:
            self.replicas[i] = (self.version, value)
        return True

    def read(self):
        up = self.alive()
        if len(up) < self.r:
            return None, "error"
        asked = up[___]
        best = ___(self.replicas[i] for i in asked)
        for i in asked:
            self.replicas[i] = best
        return best[1], "ok"`,
setup:R`def scenario(n, w, r, steps):
    q = Quorum(n, w, r)
    out = []
    for step in steps:
        if step[0] == "w":
            out.append(q.write(step[1]))
        elif step[0] == "r":
            out.append(q.read())
        elif step[0] == "down":
            q.down.add(step[1])
        else:
            q.down.discard(step[1])
    return out`,
T:[["[Quorum(3, 2, 2).strong(), Quorum(3, 1, 1).strong(), Quorum(5, 3, 3).strong(), Quorum(5, 1, 5).strong()]","[True, False, True, True]"],["scenario(3, 2, 2, [('w', 'a'), ('r',), ('w', 'b'), ('r',)])","[True, ('a', 'ok'), True, ('b', 'ok')]"],["scenario(3, 1, 1, [('w', 'a'), ('r',)])","[True, (None, 'ok')]"],["scenario(3, 2, 2, [('down', 1), ('down', 2), ('w', 'x'), ('r',), ('up', 2), ('w', 'y')])","[False, (None, 'error'), True]"],["scenario(3, 2, 2, [('w', 'a'), ('down', 0), ('r',)])","[True, ('a', 'ok')]"],["scenario(3, 1, 2, [('w', 'v'), ('down', 1), ('r',), ('up', 1), ('r',)])","[True, ('v', 'ok'), ('v', 'ok')]"]],
h:["Reads see the latest write when the two quorums must share a replica.","Writes go to the first w reachable replicas, reads ask the last r.","Tuples compare by their first item first, so max picks the highest version."],
sol:R`class Quorum:
    def __init__(self, n, w, r):
        self.n, self.w, self.r = n, w, r
        self.replicas = [(0, None)] * n
        self.down = set()
        self.version = 0

    def strong(self):
        return self.w + self.r > self.n

    def alive(self):
        return [i for i in range(self.n) if i not in self.down]

    def write(self, value):
        up = self.alive()
        if len(up) < self.w:
            return False
        self.version += 1
        for i in up[:self.w]:
            self.replicas[i] = (self.version, value)
        return True

    def read(self):
        up = self.alive()
        if len(up) < self.r:
            return None, "error"
        asked = up[-self.r:]
        best = max(self.replicas[i] for i in asked)
        for i in asked:
            self.replicas[i] = best
        return best[1], "ok"`,
why:`With N = 3, W = R = 2 the replica in the middle is in every read and write set, so reads are never stale; with W = R = 1 a read can miss the write entirely. When two of three replicas are down, the strong configuration refuses both writes and reads: that refusal is the availability CAP says you give up to stay consistent.`,
w:["Write to one replica and read from another, and hope.","Count reachable replicas against W and R; write to W, read R, return the newest version and repair the rest.",["strong: w + r > n","write: refuse if fewer than w alive; bump version; write up[:w]","read: refuse if fewer than r alive; ask up[-r:]","best = max of (version, value); write it back to the asked replicas"],"Returning the first answer instead of the newest version, which makes the quorum pointless."]});

P({id:"xd13",tp:"sysd",c:"hld.queues",t:"An idempotent consumer with retries and a DLQ (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>consume(messages, handler, max_tries=3)</code> processes messages delivered <b>at least once</b>: <code>messages</code> is a list of <code>(id, payload)</code> and the same id may appear more than once. Each message id must be handled successfully at most once (later copies are skipped). If the handler raises, the message is retried later (put at the back of the queue) after waiting <code>backoff(tries - 1)</code>, where <code>backoff(attempt, base=1, cap=30)</code> is <code>min(cap, base × 2<sup>attempt</sup>)</code>; once a message has failed <code>max_tries</code> times it goes to the dead-letter queue instead. Return <code>(done, dlq, waits)</code>: ids handled successfully in order, ids sent to the DLQ, and the list of waits. The code has three bugs. Find and fix them.`,
sig:"backoff(attempt, base=1, cap=30) / consume(messages, handler, max_tries=3)",
st:R`def backoff(attempt, base=1, cap=30):
    return min(cap, base * 2 * attempt)

def consume(messages, handler, max_tries=3):
    queue = [[mid, payload, 0] for mid, payload in messages]
    seen, done, dlq, waits = set(), [], [], []
    while queue:
        mid, payload, tries = queue.pop(0)
        try:
            handler(payload)
        except Exception:
            tries += 1
            if tries > max_tries:
                dlq.append(mid)
            else:
                waits.append(backoff(tries - 1))
                queue.append([mid, payload, tries])
            continue
        seen.add(mid)
        done.append(mid)
    return done, dlq, waits`,
setup:R`def run(msgs, fails, max_tries=3):
    calls = {}
    def handler(p):
        calls[p] = calls.get(p, 0) + 1
        if calls[p] <= fails.get(p, 0):
            raise RuntimeError("boom")
    done, dlq, waits = consume(msgs, handler, max_tries)
    return done, dlq, waits, calls`,
T:[["[backoff(a) for a in range(7)]","[1, 2, 4, 8, 16, 30, 30]"],["backoff(3, base=0.5)","4.0"],["run([('m1', 'a'), ('m2', 'b'), ('m1', 'a')], {})","(['m1', 'm2'], [], [], {'a': 1, 'b': 1})"],["run([('m1', 'a'), ('m2', 'b')], {'a': 2})","(['m2', 'm1'], [], [1, 2], {'a': 3, 'b': 1})"],["run([('m1', 'p'), ('m2', 'b')], {'p': 99})","(['m2'], ['m1'], [1, 2], {'p': 3, 'b': 1})"],["run([('m1', 'p')], {'p': 99}, max_tries=1)","([], ['m1'], [], {'p': 1})"]],
h:["Exponential means the wait doubles each attempt.","After max_tries failures the message must already be in the DLQ.","seen is filled but never checked."],
sol:R`def backoff(attempt, base=1, cap=30):
    return min(cap, base * 2 ** attempt)

def consume(messages, handler, max_tries=3):
    queue = [[mid, payload, 0] for mid, payload in messages]
    seen, done, dlq, waits = set(), [], [], []
    while queue:
        mid, payload, tries = queue.pop(0)
        if mid in seen:
            continue
        try:
            handler(payload)
        except Exception:
            tries += 1
            if tries >= max_tries:
                dlq.append(mid)
            else:
                waits.append(backoff(tries - 1))
                queue.append([mid, payload, tries])
            continue
        seen.add(mid)
        done.append(mid)
    return done, dlq, waits`,
why:`These are the three rules of a safe consumer: skip duplicates by id (at-least-once delivery will send them), back off exponentially so a struggling dependency can recover, and cap the tries so a poison message is parked in a DLQ for a human instead of blocking the queue forever.`,
w:["Process every delivery and retry failures immediately, forever.","Dedupe by id; on failure count the try, back off exponentially, and move to the DLQ at the limit.",["skip ids already in seen","on success: add to seen and done","on failure: tries += 1; DLQ when tries >= max_tries","else record backoff(tries - 1) and requeue"],"Marking an id as seen before the handler succeeds, so a failed message is never retried."]});

P({id:"xd14",tp:"sysd",c:"hld.kafka",t:"Partitions, consumer groups, offsets and lag (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Model a Kafka topic. <code>send(key, value)</code> puts the record in partition <code>zlib.crc32(key) % partitions</code> and returns <code>(partition, offset)</code> (offsets start at 0 in each partition). <code>assign(consumers)</code> splits the partitions among a group's consumers by range: each gets a contiguous block, and the first <code>partitions % len(consumers)</code> consumers get one extra. <code>poll(group, partition, max_records)</code> returns up to <code>max_records</code> records <code>(key, value)</code> from the group's committed offset in that partition (0 if never committed) without removing anything. <code>commit(group, partition, count)</code> advances the group's offset by count. <code>lag(group)</code> returns partition → records not yet consumed. Fill the blanks.`,
sig:"class Topic(partitions)",
st:R`import zlib

class Topic:
    def __init__(self, partitions):
        self.parts = [[] for _ in range(partitions)]
        self.committed = {}                  # (group, partition) -> next offset

    def send(self, key, value):
        p = zlib.crc32(key.encode()) ___
        self.parts[p].append((key, value))
        return p, ___

    def assign(self, consumers):
        base, extra = ___(len(self.parts), len(consumers))
        out, p = {}, 0
        for i, c in enumerate(consumers):
            n = base + (1 if ___ else 0)
            out[c] = list(range(p, p + n))
            p += n
        return out

    def poll(self, group, partition, max_records):
        start = ___
        return self.parts[partition][start:start + max_records]

    def commit(self, group, partition, count):
        key = (group, partition)
        self.committed[key] = self.committed.get(key, 0) + count

    def lag(self, group):
        return {p: ___ for p, part in enumerate(self.parts)}`,
setup:R`def demo():
    t = Topic(3)
    sent = [t.send(k, v) for k, v in [("ann", 1), ("bo", 2), ("ann", 3), ("cy", 4), ("ann", 5)]]
    return t, sent

def ann_in_order():
    t, sent = demo()
    p = sent[0][0]
    return [v for k, v in t.poll("g", p, 10) if k == "ann"]

def two_groups():
    t, sent = demo()
    p = sent[0][0]
    first = t.poll("billing", p, 2)
    t.commit("billing", p, 2)
    return first, t.poll("billing", p, 10), t.poll("email", p, 10), t.lag("billing"), t.lag("email")`,
T:[["demo()[1]","[(0, 0), (2, 0), (0, 1), (2, 1), (0, 2)]"],["ann_in_order()","[1, 3, 5]"],["Topic(5).assign(['c1', 'c2', 'c3'])","{'c1': [0, 1], 'c2': [2, 3], 'c3': [4]}"],["Topic(2).assign(['c1', 'c2', 'c3'])","{'c1': [0], 'c2': [1], 'c3': []}"],["two_groups()","([('ann', 1), ('ann', 3)], [('ann', 5)], [('ann', 1), ('ann', 3), ('ann', 5)], {0: 1, 1: 0, 2: 2}, {0: 3, 1: 0, 2: 2})"]],
h:["The partition is the key's hash modulo the number of partitions.","divmod gives the base share and the remainder.","A group with no commit starts at offset 0."],
sol:R`import zlib

class Topic:
    def __init__(self, partitions):
        self.parts = [[] for _ in range(partitions)]
        self.committed = {}                  # (group, partition) -> next offset

    def send(self, key, value):
        p = zlib.crc32(key.encode()) % len(self.parts)
        self.parts[p].append((key, value))
        return p, len(self.parts[p]) - 1

    def assign(self, consumers):
        base, extra = divmod(len(self.parts), len(consumers))
        out, p = {}, 0
        for i, c in enumerate(consumers):
            n = base + (1 if i < extra else 0)
            out[c] = list(range(p, p + n))
            p += n
        return out

    def poll(self, group, partition, max_records):
        start = self.committed.get((group, partition), 0)
        return self.parts[partition][start:start + max_records]

    def commit(self, group, partition, count):
        key = (group, partition)
        self.committed[key] = self.committed.get(key, 0) + count

    def lag(self, group):
        return {p: len(part) - self.committed.get((group, p), 0) for p, part in enumerate(self.parts)}`,
why:`Everything Kafka promises follows from this structure: per-key order because a key always lands in the same partition, parallelism capped by the partition count (a third consumer for two partitions gets nothing), independent groups because offsets are per group, and replay because polling never deletes.`,
w:["Treat the topic as one queue that deletes what it hands out.","Append to a partition chosen by key; assign partition ranges to consumers; keep per-group offsets; lag = end − committed.",["partition = crc32(key) % partitions; offset = len − 1","divmod for range assignment, extras to the first consumers","poll from the committed offset without removing","commit adds; lag = len(part) − committed"],"Sharing one offset between groups, so the email service skips events billing already read."]});

P({id:"xd15",tp:"sysd",c:"hld.api",t:"Status codes, idempotency keys and cursors (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>OrdersAPI</code> models two endpoints. <code>create(key, body)</code> is <code>POST /orders</code> with an idempotency key: a body without <code>"item"</code> → <code>(400, {"error": ...})</code>; a new key creates an order <code>{"id": n, "item": ...}</code> (ids 1, 2, …) and returns <code>(201, order)</code>; a retry with the same key and the same body returns the stored response without creating anything; the same key with a different body → <code>(422, {"error": ...})</code>. <code>list(after=None, limit=2)</code> is <code>GET /orders</code> with cursor pagination: orders with id &gt; after, at most limit, and <code>"next"</code> = the last id returned if more remain, else None. The code has three bugs. Find and fix them.`,
sig:"class OrdersAPI",
st:R`class OrdersAPI:
    def __init__(self):
        self.orders = []
        self.by_key = {}            # idempotency key -> (body, response)

    def create(self, key, body):
        if "item" not in body:
            return 400, {"error": "item is required"}
        if key in self.by_key:
            return self.by_key[key][1]
        order = {"id": len(self.orders) + 1, "item": body["item"]}
        self.orders.append(order)
        resp = (200, order)
        self.by_key[key] = (body, resp)
        return resp

    def list(self, after=None, limit=2):
        rest = [o for o in self.orders if after is None or o["id"] >= after]
        page = rest[:limit]
        nxt = page[-1]["id"] if len(rest) > limit else None
        return 200, {"items": page, "next": nxt}`,
setup:R`def shop():
    api = OrdersAPI()
    a = api.create("k1", {"item": "pen"})
    b = api.create("k1", {"item": "pen"})
    c = api.create("k2", {"item": "ink"})
    return a, b, c, len(api.orders)

def misuse():
    api = OrdersAPI()
    api.create("k1", {"item": "pen"})
    return api.create("k1", {"item": "car"})[0], api.create("k9", {})[0], len(api.orders)

def pages():
    api = OrdersAPI()
    for i, it in enumerate(["a", "b", "c", "d", "e"]):
        api.create("k%d" % i, {"item": it})
    out, after = [], None
    while True:
        status, body = api.list(after, 2)
        out.append([o["item"] for o in body["items"]])
        after = body["next"]
        if after is None:
            return out`,
T:[["shop()","((201, {'id': 1, 'item': 'pen'}), (201, {'id': 1, 'item': 'pen'}), (201, {'id': 2, 'item': 'ink'}), 2)"],["misuse()","(422, 400, 1)"],["pages()","[['a', 'b'], ['c', 'd'], ['e']]"],["OrdersAPI().list()","(200, {'items': [], 'next': None})"]],
h:["Which status code means \"created\"?","A reused key is only a retry if the body is the same.","The cursor is the last id the client already has."],
sol:R`class OrdersAPI:
    def __init__(self):
        self.orders = []
        self.by_key = {}            # idempotency key -> (body, response)

    def create(self, key, body):
        if "item" not in body:
            return 400, {"error": "item is required"}
        if key in self.by_key:
            old_body, resp = self.by_key[key]
            return resp if old_body == body else (422, {"error": "key reused with a different body"})
        order = {"id": len(self.orders) + 1, "item": body["item"]}
        self.orders.append(order)
        resp = (201, order)
        self.by_key[key] = (body, resp)
        return resp

    def list(self, after=None, limit=2):
        rest = [o for o in self.orders if after is None or o["id"] > after]
        page = rest[:limit]
        nxt = page[-1]["id"] if len(rest) > limit else None
        return 200, {"items": page, "next": nxt}`,
why:`A client can only build reliable behaviour on an API that tells the truth: 201 when something was created, the same answer for a genuine retry (so a timeout never creates a second order), a clear error when a key is misused, and cursors that never repeat or skip items as new orders arrive.`,
w:["Return 200 for everything and page with offsets.","Validate, then replay or reject by idempotency key, create with 201; page by id > cursor.",["400 when item is missing","known key: same body → stored response, else 422","new key: create, store (body, (201, order))","list: id > after, slice limit, next only if more remain"],"Using >= for the cursor: the boundary item is served twice, and a loop that follows next never terminates."]});

// hld.consistenthash
PX("sd14",{cons:["Up to 100 nodes; vnodes ≤ 200; up to 10⁴ lookups"]});
PX("zh9",{cons:["Positions 0..99; up to 100 ring points and 10⁴ keys"]});
PX("lh6",{cons:["1 ≤ len(ring) ≤ 1000; 0 ≤ h &lt; 100"]});
PX("bhld-consistenthash-1",{cons:["Up to 100 nodes; vnodes ≤ 200"]});
PX("bhld-consistenthash-2",{cons:["Up to 10⁴ keys"]});
PX("bhld-consistenthash-3",{cons:["Up to 10⁴ keys"]});
// hld.cap
PX("zh10",{cons:["Up to 10⁴ operations in time order"]});
PX("zh11",{cons:["1 ≤ n ≤ 10"]});
PX("lh41",{cons:["Up to 100 versions; up to 20 nodes per vector"]});
// hld.queues
PX("sd15",{cons:["Up to 10⁵ messages"]});
PX("sd16",{cons:["Up to 10⁴ seconds; all rates ≥ 0, workers × rate ≥ 1"]});
PX("lh42",{cons:["Up to 100 messages; timeout ≥ 1; max_receives ≥ 1"]});
// hld.kafka
PX("sd17",{cons:["Up to 10⁴ messages; 1 ≤ partitions, consumers ≤ 100"]});
PX("lh43",{cons:["Up to 50 topics with up to 100 partitions; up to 50 consumers"]});
// hld.api
PX("sd19",{cons:["Up to 10⁵ items; 1 ≤ limit ≤ 1000"]});
PX("lh8",{cons:["Up to 100 routes; paths have up to 20 segments"]});
PX("bhld-api-1",{cons:["size ≥ 1; page ≥ 1"]});
}
