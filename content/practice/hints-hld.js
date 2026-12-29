// High-level system design: each lesson's exercise (fill the blanks / fix the bugs), modelling the lesson's idea
// in small Python, and 3-level hints (what to know → how it connects → the plan) for the lessons' older problems.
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
hz:["The log is a timeline: each entry starts a stage that runs until the next entry (or the end of the interview). A dict with <code>get(key, 0)</code> accumulates totals per key.","The stop time of entry i is the start time of entry i + 1, except for the last entry, which stops at <code>end</code>. <code>review</code> checks the first stage's name, then compares each stage's total with zero and with twice its budget.","Blanks in order: <code>log[i + 1][0]</code> and <code>end</code>; <code>spent.get(stage, 0)</code>; the string <code>\"requirements\"</code>; <code>2 * BUDGET[stage]</code>."],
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
hz:["Average QPS is requests per day ÷ seconds per day. Peak is the average times a peak factor. Storage is items × size × days of retention. Bandwidth is requests per second × bytes, converted to bits.","Reads are a multiple of writes (the read ratio). Servers are sized for the peak of reads plus writes, and a fraction of a server means one more server, so round up. Years become days by multiplying by 365.","Blanks in order: <code>DAY</code>, <code>read_ratio</code>, <code>peak</code>, <code>ceil</code>, <code>365 * years</code>, <code>8</code>."],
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
hz:["A stateless server keeps nothing between requests: sessions live in a store every server shares. Capacity planning rounds up and keeps a minimum for redundancy.","<code>whoami</code> reads the shared store, so <code>login</code> must write there too, not into a dict that only this server has. Rounding down leaves the servers above the target; and the function must return at least 2.","Write the session to <code>self.store</code> (and drop the per-server dict); use <code>math.ceil</code>; wrap the result in <code>max(2, ...)</code>."],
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
hz:["A load balancer keeps per-server state: a run of failed health checks, the number of requests in progress, and whether the server is being drained. Least connections chooses the minimum by active count.","<code>report</code> resets the streak on success and adds one on failure. A server is in the pool while its streak is below <code>fails</code> and it isn't in <code>self.draining</code>. <code>min</code> with a key returns the first minimum, which gives the tie rule. Draining is safe once no requests are active.","Blanks in order: <code>0</code>; <code>&lt;</code>; <code>self.draining</code>; <code>min</code>; <code>== 0</code>."],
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
hz:["Cache-aside: check the cache, fall back to the database, fill the cache. A TTL gives each entry an expiry time. An <code>OrderedDict</code> kept in use order gives LRU: the front is least recently used.","A hit needs <code>now &lt; expires_at</code>; then move the key to the end. A fresh fill expires at <code>now + self.ttl</code>. Evicting the least recently used entry pops from the front (<code>last=False</code>). A write must invalidate, so remove the key if present.","Blanks in order: <code>now &lt; expires_at</code>; <code>move_to_end</code>; <code>now + self.ttl</code>; <code>False</code>; <code>self.data.pop(key, None)</code>."],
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

// ---------- 3-level hints and constraints for the lessons' older problems ----------
// hld.intro
PX("zh1",{cons:["Up to 100 steps; counts are non-negative integers","Kinds are among the five listed"],hz:[
"Latencies are given in microseconds; 1 ms = 1,000 µs. A request's total time is the sum over its steps of (latency of that kind × count). <code>max</code> with a <code>key</code> finds the item with the largest value.",
"Look up each step's per-operation cost in a dict, multiply by its count, add everything up and convert to milliseconds. For the slowest kind, compare steps by that same product (cost × count), not by cost alone.",
"Keep a dict kind → microseconds. <code>request_ms</code>: sum <code>US[kind] * n</code> over the steps, divide by 1000, round to 2. <code>slowest</code>: return the kind of the step with the largest <code>US[kind] * n</code>."]});
PX("zh2",{cons:["Plans nest at most 20 levels deep","0 ≤ p99_single ≤ 1, 1 ≤ n ≤ 10⁴"],hz:[
"A plan is a tree, so recursion fits. Calls made one after another add up; calls made at the same time finish when the slowest one does. Probability that at least one of n independent events happens = 1 − (probability none happen).",
"For a <code>\"call\"</code> node return its time. For <code>\"seq\"</code> and <code>\"par\"</code>, first compute each child's latency recursively, then sum them (seq) or take the max (par, 0 when empty). For the fan-out: each call is fast with probability 1 − p, all n are fast with (1 − p)ⁿ.",
"<code>latency</code>: unpack <code>kind, body</code>; if call return body; otherwise build the list of child latencies and return <code>sum</code> or <code>max(..., default=0)</code>. <code>fanout_p99</code>: return <code>round(1 - (1 - p) ** n, 3)</code>."]});
PX("lh31",{cons:["1 ≤ number of tiers ≤ 100","calls_per_request > 0; all capacities positive"],hz:[
"A tier with q requests/s per instance, n instances, and c calls per incoming request can carry q·n / c incoming requests per second. The system's throughput is the smallest of these: that tier is the bottleneck. To serve a target you need ceil(target · c / q) instances.",
"Compute every tier's capacity in terms of incoming requests; the minimum gives both the max QPS and the bottleneck (take the first on a tie). Then, for each tier, compare the instances needed for the target with what it has; only tiers that need more appear in the dict.",
"Build <code>caps = {name: q * n / calls}</code>; <code>bottleneck = min(caps, key=caps.get)</code>. Loop over the tiers: <code>need = math.ceil(target * calls / q)</code>; if <code>need &gt; n</code> record <code>need - n</code>. Return <code>(int(caps[bottleneck]), bottleneck, extra)</code>."]});
PX("bhld-intro-1",{cons:["0 ≤ len(calls) ≤ 1000"],hz:[
"Calls made one after another add their latencies. A generator expression inside <code>sum</code> adds one field of each tuple.",
"Each item is a <code>(name, ms)</code> pair; only the ms matters. An empty list should give 0, which <code>sum</code> already does.",
"Return <code>sum(ms for _, ms in calls)</code>."]});
PX("bhld-intro-2",{cons:["Up to 100 stages of up to 100 calls"],hz:[
"Inside a stage the calls run in parallel, so the stage lasts as long as its slowest call. Stages run one after another, so their times add. <code>max</code> takes <code>default=</code> for an empty sequence.",
"For each stage take the maximum ms over its calls (0 if the stage is empty), then add those maxima across stages.",
"<code>staged_ms</code>: <code>sum(max((ms for _, ms in stage), default=0) for stage in stages)</code>."]});
PX("bhld-intro-3",{cons:["Up to 100 stages of up to 100 calls"],hz:[
"The critical path is the chain of calls that sets the total time: in each parallel stage, the slowest call. <code>max(items, key=...)</code> returns the first item with the largest key, which gives the tie rule.",
"<code>critical</code>: for every non-empty stage, the name of the call with the largest ms. <code>budget_left</code>: the budget minus the staged total you already compute, which can go negative.",
"Keep the earlier functions. <code>critical</code>: <code>[max(stage, key=lambda c: c[1])[0] for stage in stages if stage]</code>. <code>budget_left</code>: <code>budget - staged_ms(stages)</code>."]});
// hld.estimation
PX("sd1",{cons:["All inputs are positive; dau ≤ 10¹⁰"],hz:[
"Average QPS = events per day ÷ 86,400. Reads are a multiple of writes; the peak is a multiple of the average. Storage = writes per day × bytes × 365 × years; 1 TB = 10¹² bytes.",
"Compute writes per day once and reuse it: it gives write QPS (rounded) and total storage. Read QPS is the rounded write QPS times the ratio, and the peak doubles that.",
"<code>writes = dau * actions</code>; <code>write_qps = round(writes / 86400)</code>; <code>read_qps = write_qps * ratio</code>; <code>peak = read_qps * 2</code>; <code>storage_tb = round(writes * bytes * 365 * years / 1e12, 1)</code>. Return them in a dict."]});
PX("sd2",{cons:["All inputs are positive"],hz:[
"One core handles 1000 ÷ (ms per request) requests per second. Servers shouldn't run at 100%, so multiply capacity by the target utilisation. N+1 means one spare server on top of what the load needs.",
"Capacity per server = cores × (1000 / ms) × target. Servers needed = peak QPS ÷ capacity, rounded up (a fraction still needs a whole server), plus one.",
"<code>per_server = cores * (1000 / ms) * target</code>; return <code>math.ceil(peak_qps / per_server) + 1</code>."]});
PX("lh28",{cons:["All inputs are positive; dau ≤ 10¹⁰"],hz:[
"QPS = per-user actions × users ÷ 86,400. Servers are sized for the peak: average total QPS × peak factor ÷ per-server capacity, rounded up. Storage is multiplied by the replication factor. Keep at least two servers for redundancy.",
"Compute read and write QPS as floats, use their sum for the server count (then <code>max(2, ...)</code>), and round only when returning. Yearly storage = users × writes per user × 365 × bytes × replication ÷ 10¹².",
"<code>read_qps = dau * reads / 86400</code>, <code>write_qps = dau * writes / 86400</code>; <code>servers = max(2, ceil((read_qps + write_qps) * peak / qps_per_server))</code>; storage as above. Return a dict with rounded QPS, servers, and storage rounded to 1."]});
PX("lh32",{cons:["1 ≤ years ≤ 50; 0 ≤ growth ≤ 10"],hz:[
"Growth compounds: year j has <code>uploads_per_day × (1 + growth)^j × 365</code> uploads. Each year's uploads keep their thumbnails hot forever; their originals are hot (× replicas) while young and cold (× 1.5 for erasure coding) once old enough. MB = 10⁶, KB = 10³, PB = 10¹⁵.",
"For each year-end y, walk over all cohorts j ≤ y. A cohort's age is y − j. Add its thumbnails to hot (× replicas). Add its originals to cold × 1.5 if <code>y - j &gt;= cold_after</code>, otherwise to hot × replicas.",
"Precompute the uploads per cohort. For each y: hot = cold = 0; loop j from 0 to y adding thumbnails (count × thumbs × KB × replicas) and originals to hot or cold by age. Append <code>(round(hot / 1e15, 2), round(cold / 1e15, 2))</code>."]});
PX("bhld-estimation-1",{cons:["Units are B, KB, MB, GB, TB or PB (any case)"],hz:[
"Sizes use powers of 1000 here: KB = 10³ … PB = 10¹⁵. A regular expression with groups can split \"1.5 GB\" into a number and a unit, with or without a space.",
"Match the number (digits and a dot) and the letters, look the unit up in a dict (upper-cased), multiply, and round to an int so \"1.5 GB\" gives exactly 1,500,000,000.",
"Dict unit → multiplier; <code>re.fullmatch(r\"\\s*([\\d.]+)\\s*([A-Za-z]+)\\s*\", s)</code>; return <code>round(float(num) * UNITS[unit.upper()])</code>."]});
PX("bhld-estimation-2",{cons:["0 ≤ n ≤ 10²⁰"],hz:[
"To print a size for humans, use the largest unit the value reaches (value ≥ 1 in that unit). <code>\"%.1f %s\" % (x, unit)</code> formats one decimal.",
"Try the units from largest to smallest; the first one where n ≥ its size wins; divide and format. If none matches (n is 0), return \"0.0 B\".",
"Sort the units by size, descending; for each, if <code>n &gt;= size</code> return <code>\"%.1f %s\" % (n / size, unit)</code>; after the loop return <code>\"0.0 B\"</code>."]});
PX("bhld-estimation-3",{cons:["All inputs are non-negative"],hz:[
"Storage = items per day × item size × days of retention × replicas. You already have a parser for sizes and a formatter for the result.",
"Convert the item size string to bytes with <code>to_bytes</code>, multiply by the other three numbers, and pass the total to <code>human</code>.",
"Return <code>human(per_day * to_bytes(item) * days * replicas)</code>."]});
// hld.scaling
PX("sd3",{cons:["1 ≤ n ≤ 100; up to 10⁴ requests"],hz:[
"Round robin sends request i to server i mod n. With local sessions, each server has its own set of logged-in users; with a shared store there is one set for everyone.",
"Simulate both at once: on a login, add the user to the receiving server's set and to the shared set. On a view, count a local failure if the user isn't in that server's set, and a shared failure if they aren't in the shared set.",
"Keep a list of n sets plus one shared set; loop with <code>enumerate</code>; server = i % n; update sets on login, add the two booleans to the counters on view; return both counts."]});
PX("zh3",{cons:["Up to 10⁴ minutes; all loads ≥ 0"],hz:[
"The desired count targets 70% use: ceil(load / (per_server × 0.7)), clamped to [lo, hi]. Autoscalers scale up fast and down slowly: a cooldown blocks scale-down until enough time has passed since the last change.",
"Keep the current count and the minute of the last change. Each minute compute the desired count; if it is larger, change at once; if smaller, change only when <code>minute - last &gt;= cooldown</code>. Record the count every minute.",
"Start with <code>n = start</code> and <code>last</code> far in the past; for each minute compute <code>want</code>, apply the up/down rule (updating <code>last</code> when you change), append <code>n</code>; return the list."]});
PX("lh33",{cons:["Up to 10⁴ minutes; cap ≥ 1; warmup ≥ 0"],hz:[
"New instances aren't useful immediately: they become ready after a warm-up. Each minute, requests beyond ready × cap are dropped. Instances launched but not ready are pending; count them so you don't launch the same capacity twice.",
"At the start of minute t, move pending instances whose ready time ≤ t into ready. Serve and count drops. Then compute desired: launch (desired − ready − pending) more if that is positive, ready at t + warmup; scale down to desired only if nothing is pending.",
"Keep <code>ready</code> and a list of pending ready-times. Per minute: activate, add <code>l - min(l, ready * cap)</code> to dropped, record ready, compute desired, then launch or scale down. Return <code>(dropped, history)</code>."]});
PX("bhld-scaling-1",{hz:[
"Hashing a stable key (the user name) always gives the same number, so the same user goes to the same server. MD5 from <code>hashlib</code> gives a hex digest; <code>int(hex, 16)</code> turns hex into an int.",
"Take the first 8 hex characters of <code>md5(user.encode()).hexdigest()</code>, convert them to an int h, then index the server list with <code>h % len(servers)</code>.",
"Return <code>servers[int(hashlib.md5(user.encode()).hexdigest()[:8], 16) % len(servers)]</code>."]});
PX("bhld-scaling-2",{cons:["Up to 10⁴ users"],hz:[
"With hash-mod-N routing, the server depends on N: changing the list changes where most keys land. Anyone whose server changes loses an in-memory session.",
"Compare each user's server under the old list with their server under the new list, using the <code>sticky</code> function you wrote, and keep the users where they differ.",
"Return <code>sorted(u for u in users if sticky(u, old) != sticky(u, new))</code>."]});
PX("bhld-scaling-3",{cons:["Times are non-decreasing integers"],hz:[
"A shared session store maps token → (user, last used). A sliding expiry means a session lives for ttl seconds after its last successful use, and each use pushes the expiry forward.",
"login creates the next token (\"t1\", \"t2\", …) and stores the user with the current time. whoami looks the token up: missing, or <code>now - last &gt;= ttl</code>, means None (and you can delete it); otherwise update last-used to now and return the user.",
"Keep a counter and a dict. <code>login</code>: increment, build the token, store <code>[user, now]</code>. <code>whoami</code>: fetch, check expiry, refresh <code>entry[1] = now</code>, return the user."]});
// hld.lb
PX("sd4",{cons:["1 ≤ number of servers ≤ 100; weights ≥ 1; n ≤ 10⁴"],hz:[
"Smooth weighted round robin keeps a running score per server. Adding each weight every round and subtracting the total from the winner makes each server win in proportion to its weight, spread out rather than in bursts.",
"Every request: add every server's weight to its score, pick the highest score (the first in input order on a tie, which <code>max</code> over the dict gives), subtract the sum of all weights from the winner's score.",
"Initialise scores to 0 and compute the total once; loop n times doing add, <code>max(current, key=...)</code>, subtract, append; return the picks."]});
PX("sd5",{cons:["1 ≤ n ≤ 100; up to 10⁴ requests, sorted by arrival"],hz:[
"Simulation: keep, for each server, the end times of its active requests. A request is active on [arrival, arrival + duration), so anything that ends at or before the new arrival is finished. Round robin ignores load; least connections looks at it.",
"For each arrival, first remove finished requests from every server. Choose the server by index (rr) or by the fewest active requests, lowest index on ties. Add the new end time and update the peak with that server's active count.",
"Lists of end times per server; per request: filter <code>e &gt; t</code>, choose <code>i % n</code> or <code>min(range(n), key=lambda k: (len(active[k]), k))</code>, append, update the max. Return the peak."]});
PX("lh1",{cons:["Up to 1,000 servers, each with up to 1,000 results"],hz:[
"A server leaves rotation only after several consecutive failed checks. The last <code>fails</code> results are <code>results[-fails:]</code>; <code>any(...)</code> tells you whether at least one of them passed.",
"A server is out exactly when it has at least one result and none of its last <code>fails</code> results passed (with fewer checks than that, it is out only if all of them failed, which the same slice handles). An empty history means it's in.",
"Return <code>sorted(s for s, r in checks.items() if not (r and not any(r[-fails:])))</code>."]});
PX("lh34",{cons:["Up to 1,000 ring positions and 10⁴ keys; c ≥ 1"],hz:[
"Consistent hashing places servers on a ring; a key belongs to the first server clockwise from its hash. Bounded loads add a cap: each server takes at most ceil(c × keys / servers) keys; a full server passes the key on clockwise. <code>bisect_left</code> finds the first position ≥ h.",
"Compute the cap from the number of distinct servers. For each key in order, find its starting index on the ring with bisect, then walk around the ring (wrapping with modulo) until you reach a server whose load is below the cap; assign it there.",
"Sorted distinct servers; <code>limit = ceil(c * len(keys) / len(servers))</code>; positions list; per key: <code>i = bisect_left(positions, h)</code>, loop k over the ring length checking <code>ring[(i + k) % len(ring)]</code>; record the key and its load. Return the dict with every server."]});
PX("bhld-lb-1",{cons:["1 ≤ len(servers) ≤ 100; 0 ≤ n ≤ 10⁴"],hz:[
"Round robin hands requests out in a fixed cycle: request i goes to server i mod (number of servers).",
"Build the list of the first n choices by indexing the server list with <code>i % len(servers)</code>.",
"Return <code>[servers[i % len(servers)] for i in range(n)]</code>."]});
PX("bhld-lb-2",{cons:["Every end matches an earlier start"],hz:[
"Least connections sends each new request to the server with the fewest requests in progress. You need a count per server and a record of which server took each request, so an end event knows whom to decrement.",
"On start: pick the server with the minimum active count (<code>min</code> over the list returns the earliest on ties), increment it and remember req → server. On end: decrement the remembered server.",
"<code>active = {s: 0}</code>, <code>where = {}</code>; loop events; start → <code>min(servers, key=lambda s: active[s])</code>, update both dicts; end → <code>active[where[req]] -= 1</code>. Return <code>where</code>."]});
PX("bhld-lb-3",{cons:["Weights ≥ 1; n ≤ 10⁴"],hz:[
"Smooth weighted round robin (nginx): each server keeps a score; every pick, all scores grow by their weight, the highest wins, and the winner pays back the total weight. Over a cycle each server wins as often as its weight.",
"Keep a score per server starting at 0 and the sum of the weights. For each of n picks: add weights, take the max score (dict order breaks ties), subtract the total from it, record it.",
"Scores dict, total; loop n times: add, <code>best = max(current, key=current.get)</code>, <code>current[best] -= total</code>, append. Return the list."]});
// hld.caching
PX("sd6",{cons:["Up to 10⁵ events with non-decreasing times; ttl ≥ 1"],hz:[
"Cache-aside: a read checks the cache and on a miss loads from the database and caches the value; a write updates the database and deletes the cached entry. A TTL makes an entry expire ttl seconds after it was cached.",
"Store key → time cached. A get is a hit only if the key is present and <code>t - cached_at &lt; ttl</code>; otherwise count a miss and set the cached time to t. A set removes the key.",
"Dict and two counters; loop events: set → <code>pop(key, None)</code>; get → hit or (miss and cache[key] = t). Return <code>(hits, misses)</code>."]});
PX("sd7",{cons:["1 ≤ len(trace) ≤ 10⁴; capacities ≥ 1"],hz:[
"An LRU cache evicts the least recently used key when it is over capacity. <code>OrderedDict</code> keeps keys in order: <code>move_to_end</code> marks a use, <code>popitem(last=False)</code> removes the oldest.",
"Replay the whole trace once per capacity with a fresh cache. A key already present is a hit (move it to the end); otherwise insert it and evict the oldest if the cache is too big. The hit rate is hits ÷ accesses.",
"For each cap: new OrderedDict and hit counter; loop the trace applying the rule; append <code>round(hits / len(trace), 2)</code>. Return the list."]});
PX("sd8",{cons:["Up to 10⁵ writes; flush_every ≥ 1"],hz:[
"Write-through sends every write to the database. Write-back keeps dirty keys in the cache and writes each dirty key once when it flushes, so repeated writes to the same key are merged.",
"Write-through's count is just the number of writes. For write-back, collect keys in a set; after every <code>flush_every</code>-th write, add the set's size to the count and clear it; at the end flush what remains.",
"<code>through = len(writes)</code>; loop with <code>enumerate(writes, 1)</code> adding to <code>dirty</code>; on <code>i % flush_every == 0</code> add <code>len(dirty)</code> and clear; finally add <code>len(dirty)</code>. Return both."]});
PX("lh2",{hz:[
"A TTL cache stores each value with the time it expires. An entry is valid only while now is strictly before expires_at; expired entries should be removed so they don't use memory.",
"Three cases: the key is missing → None; present but <code>now &gt;= expires_at</code> → delete it and return None; otherwise return the value.",
"Check membership, unpack <code>(value, expires_at)</code>, compare with now, <code>del cache[key]</code> on expiry, return accordingly."]});
PX("lh35",{cons:["Up to 10⁴ requests; latency, ttl ≥ 1"],hz:[
"A stampede happens when many requests miss the same key and each starts its own fetch. Coalescing (single flight) lets later requests wait for the fetch already in flight. A fetch started at t delivers at t + latency, and the value then stays valid for ttl.",
"Process requests in time order and remember, per key, when each fetch delivers (f). A request at t is served by the cache if some f ≤ t &lt; f + ttl. With coalescing, it also skips fetching if some fetch is still in flight (t &lt; f). Otherwise count a fetch and record t + latency.",
"Per-key list of fill times; for each sorted request apply the two checks, else increment the counter and append. <code>compare</code> returns the count with coalescing off and on."]});
PX("bhld-caching-1",{cons:["capacity ≥ 1"],hz:[
"An LRU cache needs fast lookup plus an order of use. <code>OrderedDict</code> gives both: <code>move_to_end(key)</code> marks a key as most recent and <code>popitem(last=False)</code> drops the least recent.",
"get: missing → None; present → move to end and return. put: set the value, move it to the end, and if the dict is now over capacity pop the oldest. keys() is just the dict's order.",
"Store capacity and an OrderedDict; implement get, put and keys as described; <code>keys</code> returns <code>list(self.data)</code>."]});
PX("bhld-caching-2",{hz:[
"A subclass can add counters and extend a method with <code>super()</code>. Hit rate = hits ÷ (hits + misses), and dividing by zero must be avoided when nothing has been looked up.",
"Override get to count a hit if the key is present and a miss otherwise, then call the parent's get for the real work. stats returns the two counts and the rounded rate, or 0.0 with no lookups.",
"<code>__init__</code> calls super and sets both counters to 0; <code>get</code> increments one and returns <code>super().get(key)</code>; <code>stats</code> computes n and returns <code>(hits, misses, round(hits / n, 2) if n else 0.0)</code>."]});
PX("bhld-caching-3",{hz:[
"Cache-aside on top of the cache: try the cache, and on a miss call the loader (the database), store what it returns and return it. Not caching None means a missing value is retried next time.",
"Use your counting get (so the stats stay right). If it gives None, call <code>loader(key)</code>; if that isn't None, put it in the cache. Return the value either way.",
"<code>value = self.get(key)</code>; if None: <code>value = loader(key)</code> and put it when not None; return value. Attach it to <code>StatsLRU</code> (as a method or by assignment)."]});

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
hz:["A CDN sends each user to a nearby edge, and each edge caches responses for as long as the origin's <code>Cache-Control</code> allows. Shared caches use <code>s-maxage</code> before <code>max-age</code> and must not store <code>private</code> or <code>no-store</code> responses.","<code>nearest</code> is the key with the minimum latency. Parsing: split on commas, strip, split each directive at the first <code>=</code>, strip and lower-case the name. A fresh fetch is stored only when its TTL is above 0, with expiry <code>now + ttl</code>; purge just deletes.","Blanks in order: <code>min</code>; <code>partition</code>; <code>\"no-store\"</code>; <code>\"max-age\"</code>; <code>ttl &gt; 0</code>; <code>now + ttl</code>."],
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
hz:["Atomicity: a transfer is all or nothing, so every check must happen before the first change. A table designed for one query stores rows already in the order that query reads them.","<code>transfer</code> debits <code>src</code> before it checks that <code>dst</code> exists, so a failed transfer loses money. The rows are sorted oldest first, but the query wants newest first. <code>latest</code> crashes for a user with no partition.","Move the <code>dst not in accounts</code> check into the first <code>if</code>; sort with <code>reverse=True</code>; read the partition with <code>table.get(user, [])</code>."],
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
hz:["Design from the access pattern: the partition key groups what one query reads (a chat), and the sort key orders it (time). Sort keys compare as strings, so numbers must be zero-padded. A denormalised counter avoids counting on every read.","The sort key pads <code>ts</code> to 10 digits with <code>%010d</code>. Writes go to the partition <code>\"CHAT#\" + chat_id</code> and bump the counter from its current value (0 if new). Reading sorts keys descending and keeps the first k after the optional <code>before</code> filter.","Blanks in order: <code>\"%010d\"</code>; <code>\"CHAT#\" + chat_id</code>; <code>counts.get(chat_id, 0)</code>; <code>True</code>; <code>keys[:k]</code>."],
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
hz:["Hash partitioning spreads keys evenly only if the whole key goes into the hash; a first-letter rule is range-like and clusters. Logical shards make growth cheap: only the shard → node table changes, and it should be replaced, not edited in place.","<code>logical_shard</code> must use the MD5 of the key. <code>scatter</code> must append to a list per node, not replace it. <code>add_node</code> must copy the mapping before changing it, or the caller's old mapping changes too.","Return <code>int(hashlib.md5(key.encode()).hexdigest()[:8], 16) % LOGICAL</code>; use <code>out.setdefault(node, []).append(k)</code>; start with <code>new = dict(mapping)</code>."],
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
hz:["Followers apply the leader's log in order, so a follower's state is \"the first <i>pos</i> entries\". Synchronous replication brings every follower up to date before acknowledging; asynchronous followers lag. Read-your-writes means reading only from a copy that has reached your write's position.","In sync mode set each follower's position to the log length. <code>catch_up</code> caps the new position at the log length. <code>value</code> scans the first <code>upto</code> entries. <code>read</code> accepts a follower whose position is at least <code>min_pos</code>. Failover loses the gap between the log length and the new leader's position.","Blanks in order: <code>self.sync</code>; <code>len(self.log)</code>; <code>min</code>; <code>:upto</code>; <code>&gt;=</code>; <code>len(self.log) - self.applied[best]</code>."],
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
PX("sd9",{cons:["Up to 10⁴ requests; every region has at least one edge"],hz:[
"Each user goes to their region's lowest-latency edge, and each edge has its own cache: the first request for a file at an edge goes to the origin, later ones are hits. Offload = share of requests served by edges.",
"For every request pick the edge with <code>min(latency[region], key=latency[region].get)</code>, then check whether the pair (edge, file) has been seen. Unseen pairs are origin requests; everything else is a hit.",
"Keep a set of (edge, file) pairs and a miss counter; loop over the requests; at the end hits = total − misses and offload = <code>round(100 * hits / len(requests))</code>. Return <code>(misses, offload)</code>."]});
PX("zh4",{cons:["Header names are lowercase; values are well-formed"],hz:[
"<code>Cache-Control</code> is a comma-separated list of directives, some with a value (<code>max-age=60</code>). A shared cache must not store responses marked private, no-store or no-cache (here), or that set a cookie. <code>s-maxage</code> is for shared caches and wins over <code>max-age</code>.",
"Parse the header into a dict name → value (strip spaces, split each part at the first <code>=</code>). If set-cookie is present or any forbidding directive is in the dict, return 0. Otherwise look for s-maxage, then max-age.",
"Build the dict with <code>partition(\"=\")</code>; return 0 for the forbidden cases; loop over <code>(\"s-maxage\", \"max-age\")</code> returning <code>int(d[k])</code> for the first present; else 0."]});
PX("lh3",{hz:[
"Content-hashed names change whenever the content changes, so they can be cached forever. <code>hashlib.md5(s.encode()).hexdigest()</code> gives a hex digest; <code>str.rpartition(\".\")</code> splits at the last dot.",
"Hash the content and keep the first 8 hex characters. Split the name at its last dot: if there is no dot, append \".\" + hash; otherwise put the hash between the base and the extension.",
"<code>h = md5(...).hexdigest()[:8]</code>; <code>base, dot, ext = name.rpartition(\".\")</code>; return <code>name + \".\" + h</code> if not dot, else <code>base + \".\" + h + \".\" + ext</code>."]});
PX("lh36",{cons:["Up to 10⁴ requests in time order; ttl ≥ 1"],hz:[
"A tiered CDN has per-edge caches and one shield cache in front of the origin. An entry cached at time c is fresh while t &lt; c + ttl. A miss at an edge asks the shield; a miss at the shield goes to the origin; whoever fetches stores the copy on the way back.",
"Keep two dicts: (edge, path) → cached time, and path → shield cached time. For each request check the edge first (fresh → \"edge\"); then the shield (fresh → \"shield\"); else \"origin\" and update the shield. In both non-edge cases the edge now caches it at t.",
"Loop over requests appending the source; on an origin fetch set <code>shield[path] = t</code>; after a shield or origin answer set <code>edge[(e, path)] = t</code>. Return <code>(sources, sources.count(\"origin\"))</code>."]});
PX("bhld-cdn-1",{hz:[
"A Cache-Control header is directives separated by commas, with optional <code>=value</code>. <code>str.partition(\"=\")</code> returns (name, \"=\", value) or (name, \"\", \"\"), which tells you whether a value was present.",
"Split on commas, strip each part and skip empty ones. Lower-case the name; store <code>int(value)</code> when there was an <code>=</code>, otherwise True.",
"Loop over <code>header.split(\",\")</code>, <code>part.strip()</code>, <code>name, eq, value = part.partition(\"=\")</code>, assign <code>int(value) if eq else True</code>. Return the dict."]});
PX("bhld-cdn-2",{hz:[
"Shared caches (CDNs, proxies) must not store <code>private</code> or <code>no-store</code> responses. When they may store one, <code>s-maxage</code> overrides <code>max-age</code>.",
"Parse the header with <code>parse_cc</code>. If either forbidding directive is there, the answer is 0; otherwise take s-maxage, falling back to max-age, falling back to 0.",
"<code>cc = parse_cc(header)</code>; return 0 if <code>cc.get(\"private\") or cc.get(\"no-store\")</code>; else <code>cc.get(\"s-maxage\", cc.get(\"max-age\", 0))</code>."]});
PX("bhld-cdn-3",{hz:[
"A cached copy is fresh while its age (now − stored_at) is below the TTL. A stale copy with an ETag can be revalidated: the CDN asks the origin with <code>If-None-Match</code> and usually gets a tiny 304 instead of the full body.",
"Compute the TTL with <code>shared_ttl</code>; if the age is below it, it's a hit (a TTL of 0 is never fresh). Otherwise choose revalidate when there's an ETag, else fetch.",
"Return <code>\"hit\"</code> if <code>now - stored_at &lt; shared_ttl(header)</code>; else <code>\"revalidate\" if has_etag else \"fetch\"</code>."]});
// hld.sqlnosql
PX("zh5",{cons:["Up to 10⁴ users and 10⁵ posts"],hz:[
"A document database stores what is read together in one document: here a user with an embedded list of their posts. Building it from rows is a group-by on user_id followed by a lookup per user.",
"First group the posts by user_id (keeping their order) into small dicts with only id and title. Then build one document per user, in user order, with that user's list or an empty one.",
"<code>by_user.setdefault(p[\"user_id\"], []).append({...})</code> for each post; then a list comprehension over users with <code>by_user.get(u[\"id\"], [])</code>."]});
PX("zh6",{hz:[
"Choosing a database follows from the requirements: transactions and joins → relational; relationship traversals → graph; time series or huge write volumes → wide-column; low-latency key lookups → key-value; flexible schema → document; full-text → search. Order matters: the first matching rule wins.",
"Encode the rules as an ordered list of (test, answer) and return the answer of the first test that passes. Note the key-value rule needs both tags; a set's <code>&lt;=</code> tests \"is a subset of\".",
"A list of <code>(lambda r: ..., \"name\")</code> pairs in the given order; loop and return the first match; default to <code>\"relational\"</code>."]});
PX("lh29",{cons:["Up to 10⁵ orders"],hz:[
"Without joins, fetching the user for each order separately is the N + 1 query problem. The fix is an application-side join: collect the distinct IDs, fetch them in one batched call, then look names up in memory.",
"Build a sorted list of the distinct user_ids, call <code>fetch_users</code> once (skip the call when there are no orders), then map each order to (order id, name) using <code>dict.get</code> so missing users give None.",
"<code>ids = sorted({o[\"user_id\"] for o in orders})</code>; <code>names = fetch_users(ids) if ids else {}</code>; return <code>[(o[\"id\"], names.get(o[\"user_id\"])) for o in orders]</code>."]});
PX("lh37",{cons:["Up to 10⁵ operations"],hz:[
"A secondary index maps a field's value to the set of document ids with that value. Keeping it correct means removing old entries on overwrite and delete, and dropping empty buckets.",
"Write a helper that un-indexes a document's current values. <code>put</code>: un-index the old version, store the new doc, add its indexed fields. <code>delete</code>: un-index and remove. <code>find</code> raises KeyError for unindexed fields and returns the sorted ids. <code>index_size</code> sums the bucket sizes.",
"<code>idx = {field: {value: set(ids)}}</code>; <code>_unindex</code> discards the id from each old bucket and deletes empty buckets; implement the four methods on top of it."]});
PX("bhld-sqlnosql-1",{hz:[
"Turning a document into relational rows means normalising: the nested list becomes its own table with a foreign key back to the parent and, to keep the order, a position column.",
"The user row is (id, name). Each address becomes (user id, its index in the list, city); <code>enumerate</code> gives the index. A missing addresses list means no rows.",
"Return <code>((doc[\"id\"], doc[\"name\"]), [(doc[\"id\"], i, a[\"city\"]) for i, a in enumerate(doc.get(\"addresses\", []))])</code>."]});
PX("bhld-sqlnosql-2",{hz:[
"Rebuilding a document from rows is a join plus an ORDER BY: find the parent row, collect its child rows, sort them by position.",
"Look the name up by id (None if absent → return None). Select the address rows with that user id, sort by position, and turn each into <code>{\"city\": ...}</code>.",
"<code>name = next((n for i, n in users if i == uid), None)</code>; <code>mine = sorted((pos, city) for u, pos, city in addresses if u == uid)</code>; build the dict."]});
PX("bhld-sqlnosql-3",{hz:[
"Denormalising copies a field (the email) into many records to avoid joins on read. The price is write amplification: one change must update every copy.",
"Walk all orders; for each one belonging to the user, overwrite its email and count it.",
"A loop with a counter: <code>if o[\"user_id\"] == uid: o[\"email\"] = email; n += 1</code>; return n."]});
// hld.datamodel
PX("sd10",{cons:["Up to 10⁴ posts; timestamps are distinct"],hz:[
"With only <code>get(key)</code>, every query must be a direct lookup, so you precompute what the query needs: a per-user timeline of post ids already sorted newest first, plus one key per post.",
"Sort the posts by timestamp descending, then for each store <code>post:ID</code> → text and append the id to <code>timeline:USER</code>. <code>newest</code> takes the first k ids of the timeline and looks each post up.",
"<code>for pid, user, ts, text in sorted(posts, key=lambda p: -p[2])</code>: set the post key and <code>setdefault</code> the timeline; <code>newest</code>: <code>store.get(\"timeline:\" + user, [])[:k]</code> then a list of post lookups."]});
PX("zh7",{cons:["Up to 10⁵ items"],hz:[
"Single-table design: the partition key (pk) groups an entity's items, the sort key (sk) orders them and its prefix selects a kind (ORDER#…). A query reads one partition, optionally by prefix, sorted, limited.",
"Filter to the items with that pk whose sk starts with the prefix, sort by sk (reverse when newest_first), and cut to limit when one is given.",
"List comprehension with both conditions; <code>hits.sort(key=lambda i: i[\"sk\"], reverse=newest_first)</code>; return <code>hits[:limit]</code> if limit is not None else hits."]});
PX("lh4",{cons:["Up to 10⁵ rows"],hz:[
"Normalising removes repetition: customer data moves to its own table keyed by id, and orders keep only the customer id (a foreign key). Conflicting copies of the same fact are exactly what normalisation exposes.",
"Go through the rows once. Record each customer's name the first time you see the id; if a later row has a different name for the same id, raise ValueError. Append (order_id, customer_id, amount) for every row.",
"<code>if customers.setdefault(cid, name) != name: raise ValueError(...)</code>; append the order tuple; return <code>(customers, orders)</code>."]});
PX("lh38",{cons:["Up to 10⁵ readings; timestamps ≥ 0"],hz:[
"Time-series data is partitioned by (device, time bucket) so partitions stay bounded and a time-range query reads only the buckets it overlaps. Here a bucket is a day: <code>ts // 86400</code>.",
"Building: append (ts, value) to the right partition, then sort each partition. Querying [start, end): loop over the day numbers from <code>start // DAY</code> to <code>(end - 1) // DAY</code>; for each partition that exists, count it and keep values with start ≤ ts &lt; end.",
"<code>parts.setdefault((device, ts // DAY), []).append((ts, value))</code>, sort each; query loops the days, skips missing partitions, increments the counter and extends the values. Return <code>(values, read)</code>."]});
PX("bhld-datamodel-1",{hz:[
"In a single-table design, items that are read together share a partition key (here the user), and the sort key says what the item is and orders it (a profile, then orders by date).",
"Dispatch on <code>item[\"type\"]</code>: a user gets (\"USER#\" + id, \"PROFILE\"); an order gets (\"USER#\" + its user, \"ORDER#\" + ts + \"#\" + id). Anything else raises ValueError.",
"Two <code>if</code> branches returning the tuples and a final <code>raise ValueError(...)</code>."]});
PX("bhld-datamodel-2",{hz:[
"A partition query selects one partition key and a sort-key prefix, then returns items in sort-key order, optionally reversed and limited, exactly what a DynamoDB Query does.",
"Use your <code>keys(item)</code> to get (pk, sk) for each item; keep those matching pk with sk starting with the prefix; sort by sk; reverse if asked; slice to limit.",
"Filter with <code>keys(i)[0] == pk and keys(i)[1].startswith(prefix)</code>; <code>sort(key=lambda i: keys(i)[1], reverse=newest_first)</code>; return all or <code>hits[:limit]</code>."]});
PX("bhld-datamodel-3",{hz:[
"Because order sort keys start with an ISO date (ORDER#2024-01-…), a month is just a sort-key prefix, and ISO dates sort in time order.",
"Call <code>query</code> with the user's partition key and the prefix \"ORDER#\" + month; it already returns oldest first. Keep each item's id.",
"Return <code>[i[\"id\"] for i in query(items, \"USER#\" + user, \"ORDER#\" + month)]</code>."]});
// hld.sharding
PX("sd11",{cons:["1 ≤ len(keys) ≤ 10⁴; 1 ≤ n ≤ 1000"],hz:[
"With modulo sharding a key's shard is h(key) mod n. When n becomes n + 1, a key stays only if both remainders agree, which is rare, so most keys move.",
"Count the keys whose <code>h(k) % n</code> differs from <code>h(k) % (n + 1)</code> and divide by the number of keys.",
"<code>moved = sum(1 for k in keys if h(k) % n != h(k) % (n + 1))</code>; return <code>round(moved / len(keys), 2)</code>."]});
PX("sd12",{cons:["1 ≤ n ≤ 1000; at least one request"],hz:[
"Skew measures imbalance: the busiest shard's load divided by the average load. A skew near 1 is even; a high skew means one hot shard limits the whole cluster.",
"Count requests per shard using the given <code>shard_of(key, n)</code>, find the shard with the highest count (lowest index on ties), and divide its count by len(requests) / n.",
"<code>counts = [0] * n</code>, increment per request; <code>top = max(range(n), key=lambda s: counts[s])</code>; return <code>(top, round(counts[top] / (len(requests) / n), 2))</code>."]});
PX("lh39",{cons:["Up to 10⁴ logical shards and 100 nodes"],hz:[
"Rebalancing logical shards: each node should end with q or q + 1 shards (q = total // nodes, r = total % nodes nodes get the +1). Minimal movement means only removed nodes and over-full nodes give up shards, and freed shards fill under-full nodes.",
"Collect shards from removed nodes into a pool. Give the r extra slots to the nodes currently holding the most (ties by name) to minimise moves. Over-full nodes push their highest-numbered shards into the pool. Then hand the pool out in increasing shard order to the first under-full node in name order, recording each move.",
"Sort nodes; compute q, r; pool from removed nodes; <code>cap</code> per node from an ordering by (−current size, name); pop extras into the pool; sort the pool; assign and log <code>(shard, src, dst)</code>. Return the sorted assignment and the moves."]});
PX("bhld-sharding-1",{hz:[
"Hash sharding: hash the key to a big number and take it modulo the number of shards. MD5 is stable across runs (Python's built-in <code>hash</code> of a string is not).",
"Hex digest of <code>md5(key.encode())</code>, first 8 characters, <code>int(..., 16)</code>, then <code>% n</code>.",
"Return <code>int(hashlib.md5(key.encode()).hexdigest()[:8], 16) % n</code>."]});
PX("bhld-sharding-2",{hz:[
"Range sharding gives each shard a contiguous key range defined by sorted lower bounds. Finding the shard is a binary search: the last bound that is ≤ the key. <code>bisect.bisect_right</code> returns the insertion point after any equal bound.",
"Lower-case the key, find <code>bisect_right(bounds, key)</code>, and subtract one to get the index of the last bound ≤ key.",
"Return <code>bisect.bisect_right(bounds, key.lower()) - 1</code>."]});
PX("bhld-sharding-3",{hz:[
"A multi-key read (or any query without the shard key) must go to every shard that holds one of the keys and merge the results: scatter-gather. Its cost grows with the number of shards touched.",
"Group the keys by <code>hash_shard(k, n)</code> into lists, sort each list and return the groups in shard order. The fan-out is the number of groups.",
"<code>out.setdefault(hash_shard(k, n), []).append(k)</code>; return <code>{s: sorted(v) for s, v in sorted(out.items())}</code>; <code>fanout</code> returns <code>len(scatter(keys, n))</code>."]});
// hld.replication
PX("sd13",{cons:["Up to 10⁴ events in time order; lag ≥ 0"],hz:[
"A replica applies each write lag seconds after the leader, so at time t it has the writes made up to t − lag. Read-your-writes sends a read to the leader when its key was written recently (within lag), so the reader can't see an older value.",
"A helper returns a key's latest value among writes made at or before a given time. Replica reads use t − lag; the read-your-writes version uses t when any write to that key happened less than lag seconds ago, else t − lag.",
"Collect writes as (key, value, time); <code>_latest(writes, key, cutoff)</code> scans them; in each function append <code>_latest(...)</code> with the right cutoff for every read."]});
PX("zh8",{cons:["Up to 10⁵ events in time order"],hz:[
"Read-your-writes by routing: a user who wrote recently reads from the leader, because replicas may not have their write yet. \"Recently\" means within the maximum replication lag.",
"Remember each user's last write time. For each read, route to the leader if that user has written and <code>t - last &lt; lag</code>, otherwise to a replica. Only reads produce output.",
"<code>last = {}</code>; loop events; write → <code>last[user] = t</code>; read → append \"leader\" or \"replica\". Return the list."]});
PX("lh5",{hz:[
"Replication lag can be measured in log entries: leader position minus follower position. Followers too far behind shouldn't serve reads, because their data is too stale.",
"Compute each follower's lag with a dict comprehension, then keep the followers whose lag is at most max_lag, sorted by name.",
"<code>lag = {f: leader_pos - pos for f, pos in followers.items()}</code>; return <code>(lag, sorted(f for f, l in lag.items() if l &lt;= max_lag))</code>."]});
PX("lh40",{cons:["Up to 100 followers"],hz:[
"Safe failover needs a majority of the whole cluster (followers plus the dead leader) to agree, which prevents split brain. The new leader should be the reachable follower with the most of the log; anything beyond its position is lost, and nodes ahead of it must truncate.",
"Count reachable followers; if fewer than <code>total // 2 + 1</code>, return the no-majority result. Pick the reachable follower with the highest index (ties by name). Lost = leader_end − its index; acknowledged lost = max(0, commit − index); truncate every follower (reachable or not) whose index is above it.",
"<code>up = {f: i for f, (i, ok) in followers.items() if ok}</code>; check the majority; <code>new = min(up, key=lambda f: (-up[f], f))</code>; build the sorted truncate list of <code>(f, i - idx)</code>; return the four values."]});
PX("bhld-replication-1",{hz:[
"Single-leader replication: every write goes to the leader's log and data; followers apply the same log entries later, in order. A follower's state is fully described by how many entries it has applied.",
"<code>write</code> appends to the log, updates the leader's data and returns the new log length. <code>sync(name, n)</code> applies the next entries from the follower's position, capped at the log's end, then advances the position. <code>read_from</code> reads that node's data dict.",
"Keep <code>log</code>, <code>data = {\"leader\": {}, f: {}…}</code> and <code>pos = {f: 0}</code>; in sync slice <code>self.log[pos:end]</code> with <code>end = min(len(log), pos + n)</code>."]});
PX("bhld-replication-2",{hz:[
"Read-your-writes with log positions: a client remembers where its last write landed, and any copy that has applied at least that much is fresh enough for it.",
"Check followers in order and return the first whose position is ≥ min_pos together with its value for the key; if none qualifies, read from the leader.",
"Loop <code>for f, p in self.pos.items()</code>, return <code>(f, self.data[f].get(key))</code> when <code>p &gt;= min_pos</code>; after the loop return <code>(\"leader\", ...)</code>. Attach as <code>Cluster.read</code>."]});
PX("bhld-replication-3",{hz:[
"On failover you promote the follower with the most of the log, to lose as little as possible. With asynchronous replication some writes may still be lost: the entries it never applied.",
"Take the follower with the maximum position (<code>max</code> returns the first on ties) and compute the log length minus its position.",
"<code>best = max(self.pos, key=self.pos.get)</code>; return <code>(best, len(self.log) - self.pos[best])</code>. Attach as <code>Cluster.promote</code>."]});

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
hz:["Consistent hashing puts nodes and keys on a ring of hash values; a key belongs to the first node clockwise, and replicas go to the next distinct nodes. Virtual nodes give each server many points so the arcs even out.","Points are labelled <code>node + \"#\" + str(i)</code>. Removing keeps every point whose node isn't the one leaving. The walk starts at the first point ≥ the key's hash and continues with <code>% len(self.points)</code> so it wraps; a node goes into the answer only the first time you meet it, until you have k.","Blanks in order: <code>node + \"#\" + str(i)</code>; <code>p[1] != node</code>; <code>% len(self.points)</code>; <code>node not in out</code>."],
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
hz:["A quorum system tunes CAP: writes wait for W replicas and reads for R out of N. If W + R &gt; N, any read set overlaps any write set, so reads see the latest acknowledged write. If too few replicas are reachable, a consistent system refuses instead of answering wrongly.","<code>strong</code> compares <code>self.w + self.r</code> with <code>self.n</code>. A write needs at least <code>self.w</code> live replicas and updates <code>up[:self.w]</code>. A read asks <code>up[-self.r:]</code>, takes the <code>max</code> of their <code>(version, value)</code> tuples and writes that back to all of them.","Blanks in order: <code>self.w + self.r &gt; self.n</code>; <code>self.w</code>; <code>:self.w</code>; <code>-self.r:</code>; <code>max</code>."],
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
hz:["At-least-once delivery means duplicates: an idempotent consumer remembers processed ids and skips repeats. Retries use exponential backoff (doubling waits, capped). A poison message must leave the queue after a fixed number of failures.","<code>backoff</code> multiplies by 2 × attempt (linear) instead of raising 2 to the attempt. The DLQ test uses <code>&gt;</code>, which allows one failure too many. And nothing ever skips a message whose id is already in <code>seen</code>.","Use <code>base * 2 ** attempt</code>; change the test to <code>tries &gt;= max_tries</code>; right after popping, <code>if mid in seen: continue</code>."],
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
hz:["Kafka partitions records by key so a key's records stay in order in one partition. A consumer group splits partitions among its members; each group tracks its own committed offsets, so groups read independently, and lag is what's left after the committed offset.","<code>send</code> takes the CRC modulo <code>len(self.parts)</code> and returns the new record's index (length − 1). <code>assign</code> uses <code>divmod</code> and gives the extra to consumers with index below the remainder. <code>poll</code> starts at <code>self.committed.get((group, partition), 0)</code>. Lag is the partition length minus that same committed offset.","Blanks in order: <code>% len(self.parts)</code>; <code>len(self.parts[p]) - 1</code>; <code>divmod</code>; <code>i &lt; extra</code>; <code>self.committed.get((group, partition), 0)</code>; <code>len(part) - self.committed.get((group, p), 0)</code>."],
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
hz:["Status codes are part of the contract: 201 for a created resource, 4xx for client mistakes. An idempotency key identifies one logical request, so a retry replays the stored response, but reusing the key for a different request is an error. A cursor means \"after this id\".","<code>create</code> answers 200 instead of 201. When the key is known it replays the response without checking the body, so a different body never gets 422. <code>list</code> uses <code>&gt;=</code>, so each page repeats the previous page's last item (and with the cursor loop it never ends).","Return <code>(201, order)</code>; on a known key compare the stored body and return the stored response or <code>(422, {...})</code>; filter with <code>o[\"id\"] &gt; after</code>."],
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
PX("sd14",{cons:["Up to 100 nodes; vnodes ≤ 200; up to 10⁴ lookups"],hz:[
"A consistent-hash ring keeps (position, node) points in sorted order; a key belongs to the first point clockwise from its hash, wrapping at the end. Virtual nodes put each node at many positions (<code>h(f\"{node}#{i}\")</code>). <code>bisect.insort</code> keeps a list sorted; <code>bisect.bisect</code> finds where a value would go.",
"<code>add</code> inserts vnodes points for the node; <code>remove</code> filters out its points; <code>node_for</code> bisects for <code>(h(key), \"\")</code> to get the index of the first point at or after the key, and takes it modulo the number of points so a key past the last point wraps to the first.",
"Store <code>vnodes</code> and a sorted <code>points</code> list; the constructor calls <code>add</code> for each node; implement the three methods as described with <code>insort</code>, a list comprehension, and <code>bisect</code> + modulo."]});
PX("zh9",{cons:["Positions 0..99; up to 100 ring points and 10⁴ keys"],hz:[
"On a ring, a key's owner is the first ring position ≥ the key, wrapping to the smallest position. Removing a node only changes the owner of keys that the node owned.",
"Write <code>owner</code> with the sorted positions and <code>bisect_left</code> plus modulo. For <code>moved</code>, build the ring without that node, compute each key's owner before and after, and record the keys whose owner changed with their new owner.",
"<code>owner</code>: <code>pos = sorted(ring)</code>, <code>i = bisect_left(pos, k) % len(pos)</code>, return <code>ring[pos[i]]</code>. <code>moved</code>: <code>rest = {p: n for p, n in ring.items() if n != node}</code>, loop keys, compare, fill the dict."]});
PX("lh6",{cons:["1 ≤ len(ring) ≤ 1000; 0 ≤ h &lt; 100"],hz:[
"A key on a hash ring belongs to the first server at a position ≥ the key's position; past the last server it wraps to the first one. Binary search finds that position in a sorted list.",
"Extract the positions, use <code>bisect.bisect_left(positions, h)</code> to get the index of the first position ≥ h, and wrap an index equal to the length back to 0 with modulo.",
"<code>positions = [p for p, _ in ring]</code>; <code>i = bisect.bisect_left(positions, h)</code>; return <code>ring[i % len(ring)][1]</code>."]});
PX("bhld-consistenthash-1",{cons:["Up to 100 nodes; vnodes ≤ 200"],hz:[
"A ring needs a stable hash (MD5 here, never Python's per-process <code>hash()</code>), a sorted list of (position, node) points, and a clockwise lookup: first position ≥ the key's hash, wrapping around.",
"Hash <code>node + \"#\" + str(i)</code> for each node and each i below vnodes, and sort those pairs. To look up a key, bisect its hash in the list of positions and take the point at that index modulo the list length.",
"<code>h</code> returns <code>int(md5(s.encode()).hexdigest()[:8], 16)</code>; the constructor builds <code>self.ring = sorted(...)</code>; <code>node_for</code> uses <code>bisect_left</code> on the positions and returns <code>self.ring[i % len(self.ring)][1]</code>."]});
PX("bhld-consistenthash-2",{cons:["Up to 10⁴ keys"],hz:[
"Adding or removing a node only changes the points of that node; the moved fraction compares each key's owner on two rings. With consistent hashing it should be about 1/N, not almost everything.",
"<code>add</code> merges the new node's vnode points into the ring and re-sorts; <code>remove</code> drops its points. <code>moved</code> counts keys whose <code>node_for</code> differs between the two rings and divides by the number of keys.",
"Define <code>add</code> and <code>remove</code> as functions and attach them to <code>Ring</code>; <code>moved</code> returns <code>round(sum(before.node_for(k) != after.node_for(k) for k in keys) / len(keys), 2)</code>."]});
PX("bhld-consistenthash-3",{cons:["Up to 10⁴ keys"],hz:[
"Load balance is measured by how many keys each node owns. Imbalance = the busiest node's count ÷ the average count; with one point per node it is often far above 1, and virtual nodes bring it close to 1.",
"<code>spread</code> counts <code>ring.node_for(k)</code> over the keys. For the average, divide the number of keys by the number of distinct nodes on the ring (taken from the ring's points, so a node that got no keys still counts).",
"Count into a dict; <code>nodes = {n for _, n in ring.ring}</code>; return <code>round(max(s.values()) / (len(keys) / len(nodes)), 2)</code>."]});
// hld.cap
PX("zh10",{cons:["Up to 10⁴ operations in time order"],hz:[
"During a partition a system chooses: CP keeps one consistent side (the majority, L here) and makes the other side answer errors; AP lets both sides keep accepting their own writes and reconciles on heal (here: the latest write by time wins).",
"Keep each replica's value and the time it was written, and a flag for \"partitioned\". Without a partition, writes update both sides. With one: in CP mode any op on R yields \"error\" for reads (and is ignored for writes); in AP mode a write updates only its own side. On heal, copy the newer side's value and time to both.",
"Loop over ops handling partition, heal, the CP-minority case, writes (both sides or one) and reads (append the side's value). Return the list of read results."]});
PX("zh11",{cons:["1 ≤ n ≤ 10"],hz:[
"With N replicas, waiting for R replies means the read finishes when the R-th fastest replica answers. R + W &gt; N guarantees a read overlaps the latest write (strong); W &gt; N/2 guarantees two writes can't both succeed on disjoint replicas.",
"<code>read_latency</code> sorts the latencies and takes the (r − 1)-th. <code>options</code> tries every r and w from 1 to n, keeps those with <code>w &gt; n // 2</code>, and records (r, w, read latency, r + w &gt; n). Sort by read latency, then r, then w.",
"<code>read_latency</code>: <code>sorted(latencies)[r - 1]</code>. <code>options</code>: a comprehension over r and w with the filter, then <code>sorted(..., key=lambda o: (o[2], o[0], o[1]))</code>."]});
PX("lh7",{hz:[
"In a CP system only a group holding a strict majority of all nodes may accept writes; two groups can never both have one, which prevents two conflicting histories.",
"For each group, compare its size with <code>total // 2</code>: strictly more than half of the total is a majority.",
"Return <code>[len(g) &gt; total // 2 for g in groups]</code>."]});
PX("lh41",{cons:["Up to 100 versions; up to 20 nodes per vector"],hz:[
"A version vector maps node → counter. a descends from b if every counter in b is ≤ the same counter in a (missing counts as 0). If neither descends from the other, the versions are concurrent siblings that must both be kept.",
"<code>descends</code>: check all of b's counters against a's. In <code>merge</code>, drop a version if some other version descends from it and is not identical (compare vectors with zero entries removed), and keep only the first of several identical vectors. The remaining values are the siblings.",
"Write a helper that removes zero counters; for each version compute <code>dominated</code> and <code>duplicate</code> as described; keep the values of the rest; return them sorted."]});
PX("bhld-cap-1",{hz:[
"Quorums: with N replicas, a write waits for W acknowledgements and a read asks R replicas. If W + R &gt; N, every read set shares at least one replica with every write set (pigeonhole), so reads see the latest write.",
"The overlap condition is a single comparison between W + R and N.",
"Return <code>w + r &gt; n</code>."]});
PX("bhld-cap-2",{hz:[
"A write that needs W acknowledgements still succeeds while N − W replicas are down; a read that needs R replies survives N − R failures. That is the availability side of the quorum trade-off.",
"Compute both differences.",
"Return <code>(n - w, n - r)</code>."]});
PX("bhld-cap-3",{hz:[
"A quorum read takes the first R replies and returns the value with the highest version. Read repair then sends that newest value to the replicas that answered with an older version, so the copies converge.",
"Take <code>replies[:r]</code>, find the reply with the largest version, and collect the replicas among those first r whose version is lower.",
"<code>first = replies[:r]</code>; <code>top = max(first, key=lambda x: x[1])</code>; return <code>(top[2], sorted(rep for rep, v, _ in first if v &lt; top[1]))</code>."]});
// hld.queues
PX("sd15",{cons:["Up to 10⁵ messages"],hz:[
"At-least-once delivery can repeat a message; an idempotent consumer makes repeats harmless by remembering which message ids it has already applied.",
"Keep a set of processed ids. For each message, skip it if its id is in the set; otherwise add it and apply the amount to the account's balance.",
"<code>seen</code> set and <code>bal</code> dict; loop, <code>continue</code> on duplicates, <code>bal[acct] = bal.get(acct, 0) + amount</code>; return <code>bal</code>."]});
PX("sd16",{cons:["Up to 10⁴ seconds; all rates ≥ 0, workers × rate ≥ 1"],hz:[
"A queue absorbs bursts: each second the backlog grows by the arrivals and shrinks by what the consumers can process (workers × rate), never below zero. After arrivals stop, the remaining backlog drains at full capacity.",
"Simulate second by second with <code>q = max(0, q + a - cap)</code>, tracking the largest q. Then count how many extra seconds of draining it takes to reach 0.",
"<code>cap = workers * rate</code>; loop arrivals updating q and the peak; then a while loop reducing q by cap and counting seconds. Return <code>(peak, extra)</code>."]});
PX("lh42",{cons:["Up to 100 messages; timeout ≥ 1; max_receives ≥ 1"],hz:[
"Queues like SQS hide a received message for a visibility timeout; if it isn't deleted (a crash), it reappears. After a maximum number of receives it moves to a dead-letter queue. Each message's outcomes list says what happens on its 1st, 2nd, … receive.",
"Keep, per message, its id, the time it becomes visible and its receive count. Each step take the first visible message in queue order, count a receive, look up the outcome (missing = crash), log it, then delete it (ok), move it to the DLQ (crash at the limit), or hide it until t + timeout. If nothing is visible, jump t to the earliest reappearance.",
"<code>queue = [[mid, 0, 0] ...]</code>; loop while the queue isn't empty; find ready messages; handle the empty case; apply the outcome; advance t by 1 per receive. Return <code>(log, dlq)</code>."]});
PX("bhld-queues-1",{hz:[
"A FIFO queue hands out messages in the order they were sent. <code>collections.deque</code> gives O(1) <code>append</code> and <code>popleft</code>.",
"Keep a counter for ids and a deque of (id, msg). <code>send</code> builds the next id and appends; <code>receive</code> pops from the left (None if empty); <code>__len__</code> is the deque's length.",
"Implement the three methods with <code>self.n += 1</code>, <code>\"m\" + str(self.n)</code>, <code>append</code>, <code>popleft</code> and <code>len</code>."]});
PX("bhld-queues-2",{hz:[
"With acknowledgements, receiving a message only hides it for a visibility timeout; it is deleted only on ack. If the consumer dies, the message becomes visible again: at-least-once delivery.",
"Store each item as [id, msg, visible_from]. <code>receive(now)</code> scans in order for the first item visible at now, sets its visible_from to now + timeout and returns it. <code>ack</code> removes the item. Length counts every unacked item, hidden or not.",
"Subclass, keep a list instead of a deque, override <code>send</code> to store <code>[mid, msg, 0]</code>; implement <code>receive</code> and <code>ack</code> as described; the inherited <code>__len__</code> still works."]});
PX("bhld-queues-3",{hz:[
"Exponential backoff doubles the wait after each failed attempt (base × 2<sup>attempt</sup>) and caps it, so retries don't hammer a struggling service.",
"<code>backoff</code> is a min of the cap and the doubled wait. <code>schedule</code> lists the waits for attempts 0 to fail_count − 1 and sums them.",
"<code>backoff</code>: <code>min(cap, base * 2 ** attempt)</code>. <code>schedule</code>: a list comprehension over <code>range(fail_count)</code> and <code>sum</code>; return both."]});
// hld.kafka
PX("sd17",{cons:["Up to 10⁴ messages; 1 ≤ partitions, consumers ≤ 100"],hz:[
"Kafka sends a message to partition hash(key) mod partitions. Within a consumer group, each partition is read by one consumer; range assignment hands out contiguous blocks, with the remainder going one each to the first consumers. Extra consumers get nothing.",
"First build a partition → consumer map: <code>divmod(partitions, consumers)</code> gives the base block size and how many consumers get one more. Then route each message to its partition's owner, keeping message order.",
"Loop consumers giving each <code>base + (1 if c &lt; extra else 0)</code> partitions; create an empty list for every consumer; append each value to <code>out[owner[h(key) % partitions]]</code>."]});
PX("sd18",{hz:[
"Consumer lag per partition = end offset (next to be written) − committed offset (next to be read). It tells you how far behind a consumer group is.",
"Compute the lag for every partition, treating a missing commit as 0. Total lag is the sum; the worst partition is the one with the largest lag (smallest partition id on ties).",
"<code>per = {p: end[p] - committed.get(p, 0) for p in end}</code>; <code>worst = max(sorted(per), key=lambda p: per[p])</code>; return <code>(sum(per.values()), worst)</code>."]});
PX("lh43",{cons:["Up to 50 topics with up to 100 partitions; up to 50 consumers"],hz:[
"Kafka's assignors: range assigns each topic separately in contiguous blocks (first n % c consumers get an extra), so with many topics the first consumers can get more; round robin deals every (topic, partition) in turn across consumers. Lag sums end − committed over a consumer's partitions.",
"Sort consumers. For range, loop topics in sorted order, compute <code>divmod</code> and give each consumer its block. For round robin, list all (topic, p) sorted and give item i to consumer i mod c. For lag, sum over each consumer's partitions using <code>committed.get(tp, 0)</code>.",
"Build <code>out = {c: []}</code>; implement both branches; <code>lag</code> is a dict comprehension with an inner <code>sum</code>."]});
PX("bhld-kafka-1",{hz:[
"A Kafka topic is a list of partitions, each an append-only log. The partition is chosen from the key's hash, so records with the same key go to the same partition; the offset is the record's index within it.",
"Compute <code>zlib.crc32(key.encode()) % len(self.parts)</code>, append (key, value) to that partition, and return the partition and the new record's index.",
"Store <code>self.parts</code> as a list of lists; <code>send</code> returns <code>(p, len(self.parts[p]) - 1)</code>."]});
PX("bhld-kafka-2",{hz:[
"Consumers read a partition from an offset; reading never deletes, so any number of consumers can read the same records. <code>enumerate(seq, start)</code> numbers items from a given start.",
"Slice the partition from offset to offset + max_records and pair each record with its offset.",
"<code>[(i, k, v) for i, (k, v) in enumerate(part[offset:offset + max_records], offset)]</code>; attach the function as <code>Topic.poll</code>."]});
PX("bhld-kafka-3",{hz:[
"Each consumer group commits its own offset per partition (the next record it will read). Lag per partition = records written − committed offset.",
"Keep a dict (group, partition) → offset. <code>commit</code> stores the value; <code>lag</code> loops over every partition and subtracts the group's committed offset (0 when missing) from the partition length.",
"Create the dict lazily (or in a patched constructor); <code>lag</code> returns <code>{p: len(part) - commits.get((group, p), 0) for p, part in enumerate(self.parts)}</code>."]});
// hld.api
PX("sd19",{cons:["Up to 10⁵ items; 1 ≤ limit ≤ 1000"],hz:[
"Cursor pagination returns items after the last one the client saw, instead of skipping N rows. It's stable when rows are inserted and maps to an indexed <code>WHERE id &gt; cursor</code> query.",
"Filter the items with id &gt; cursor (all of them when the cursor is None), take the first <code>limit</code>, and return a next cursor (the page's last id) only if more items remain beyond the page.",
"<code>rest = [x for x in items if cursor is None or x[\"id\"] &gt; cursor]</code>; <code>chunk = rest[:limit]</code>; <code>nxt = chunk[-1][\"id\"] if len(rest) &gt; limit else None</code>."]});
PX("sd20",{hz:[
"An idempotency key lets the server recognise a retried POST: the first request does the work and stores the response under the key; a retry with the same key gets the stored response; reusing a key for a different request is an error (422).",
"Keep a dict key → (body, response). On a known key, compare bodies and return the stored response or the error. Otherwise create the payment with the next id, store it, and return it.",
"<code>self.count</code> and <code>self.seen</code>; in <code>post</code> check the key first, then increment, build <code>{\"id\": f\"pay_{self.count}\", \"amount\": ...}</code>, store and return."]});
PX("lh8",{cons:["Up to 100 routes; paths have up to 20 segments"],hz:[
"Routing compares paths segment by segment. A <code>{name}</code> segment matches any value and captures it as a parameter; other segments must match exactly. Strip slashes first so a trailing slash doesn't matter.",
"Split the request path once. For each route with the same method and the same number of segments, walk the pairs of segments, capturing parameters and stopping at the first mismatch. The first route that matches completely wins.",
"Use <code>path.strip(\"/\").split(\"/\")</code>; loop routes; a <code>for ... else</code> (or a flag) returns <code>(handler, params)</code> on a full match; return <code>(None, {})</code> at the end."]});
PX("lh44",{hz:[
"ETags version a resource. A GET with <code>If-None-Match</code> equal to the current ETag needs no body (304). A PUT must say which version it is replacing with <code>If-Match</code>: missing → 428; stale → 412; this stops lost updates between concurrent editors.",
"Build the current ETag from the version (with the quotes). For GET compare If-None-Match. For PUT check presence, then compare with the ETag or <code>*</code>, then store the body, bump the version and return the new ETag. Anything else is 405.",
"Compute <code>etag = '\"v' + str(version) + '\"'</code>; branch on the method; return <code>(status, body, etag)</code> tuples as listed."]});
PX("bhld-api-1",{cons:["size ≥ 1; page ≥ 1"],hz:[
"Offset pagination: page p of size s starts at index (p − 1) × s. The number of pages is the item count divided by the size, rounded up.",
"Slice from the start index for size items, and compute <code>math.ceil(len(items) / size)</code>.",
"Return <code>(items[start:start + size], math.ceil(len(items) / size))</code> with <code>start = (page - 1) * size</code>."]});
PX("bhld-api-2",{hz:[
"Cursor pagination returns items after the last id the client has, so inserted rows don't shift pages; the response carries the next cursor, or None at the end.",
"Keep items with id &gt; after (all when after is None), take the first size, and set the next cursor to the last returned id only if more items remain.",
"<code>rest</code> by filter; <code>page = rest[:size]</code>; return <code>(page, page[-1][\"id\"] if page and len(rest) &gt; size else None)</code>."]});
PX("bhld-api-3",{hz:[
"An opaque cursor hides the paging details from clients: encode the position as JSON, then URL-safe base64. Base64 padding (<code>=</code>) can be stripped and re-added: the length must be a multiple of 4.",
"<code>encode</code>: JSON-dump {\"after\": after}, base64url-encode, decode to str, strip <code>=</code>. <code>decode</code>: add back <code>-len % 4</code> padding characters, base64url-decode, parse JSON; anything that fails, or isn't a dict with \"after\", raises ValueError.",
"Use <code>base64.urlsafe_b64encode</code>/<code>urlsafe_b64decode</code> and <code>json</code>; wrap decoding in <code>try/except Exception</code> and raise <code>ValueError</code>; check the shape and return <code>data[\"after\"]</code>."]});
}
