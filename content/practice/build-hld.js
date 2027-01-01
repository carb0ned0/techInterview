// Build-ups for the system-design lessons (part 1: building blocks). One small working piece of a
// system per lesson, written in parts; each part's tests keep the earlier parts' tests.

SER("bhld.intro", {c:"hld.intro", tp:"sysd", sn:"A latency budget for one request"}, [
{id:"bhld-intro-1",d:"E",t:"Add up the hops",p:`A request makes calls one after another. Write <code>total_ms(calls)</code> for a list of <code>(name, ms)</code> pairs, returning the total latency.`,
sig:"total_ms(calls)",st:R`def total_ms(calls):
    pass`,
T:[["total_ms([('lb', 1), ('app', 15), ('db', 30)])","46"],["total_ms([])","0"],["total_ms([('cache', 0.5), ('cache', 0.5)])","1.0"]],
h:["sum(ms for _, ms in calls)."],
sol:R`def total_ms(calls):
    return sum(ms for _, ms in calls)`,
w:["Guess the latency.","Add each sequential hop.",["Sum the parts"],"Forgetting the network hops between services."]},
{id:"bhld-intro-2",d:"M",t:"Latency of parallel stages",p:`A request runs in stages: each stage is a list of calls made in parallel, and a stage ends when its slowest call does. Write <code>staged_ms(stages)</code> (a list of lists of <code>(name, ms)</code>) returning the total latency. An empty stage takes 0.`,
sig:"staged_ms(stages)",st:R`def staged_ms(stages):
    pass`,
T:[["staged_ms([[('auth', 5)], [('profile', 20), ('orders', 35), ('ads', 12)], [('render', 8)]])","48"],["staged_ms([[], [('x', 3)]])","3"],["staged_ms([[('a', 10), ('b', 10)]])","10"]],
h:["Each stage costs max(ms) of its calls; reuse total_ms idea per stage."],
sol:R`def staged_ms(stages):
    return sum(max((ms for _, ms in stage), default=0) for stage in stages)`,
w:["Add every call even when they overlap.","Parallel calls cost the slowest; stages add.",["max per stage","sum over stages"],"Making independent calls one after another and paying for all of them."]},
{id:"bhld-intro-3",d:"M",t:"The critical path and the budget",p:`Write <code>critical(stages)</code> returning the names that set each stage's time (the slowest call; first one on a tie; skip empty stages), and <code>budget_left(stages, budget)</code> returning the milliseconds left (negative if over).`,
sig:"critical(stages) / budget_left(stages, budget)",st:R`def critical(stages):
    pass

def budget_left(stages, budget):
    pass`,
T:[["critical([[('auth', 5)], [('profile', 20), ('orders', 35), ('ads', 12)], [('render', 8)]])","['auth', 'orders', 'render']"],["[budget_left([[('auth', 5)], [('profile', 20), ('orders', 35)]], 100), budget_left([[('slow', 120)]], 100)]","[60, -20]"],["critical([[], [('a', 4), ('b', 4)]])","['a']"]],
h:["max(stage, key=lambda c: c[1]) returns the first maximum."],
sol:R`def critical(stages):
    return [max(stage, key=lambda c: c[1])[0] for stage in stages if stage]

def budget_left(stages, budget):
    return budget - staged_ms(stages)`,
w:["Optimise whichever call you happen to look at.","Only the critical call in each stage matters.",["Slowest per stage","Budget minus total"],"Speeding up a call that isn't on the critical path: total latency doesn't move."]}]);

SER("bhld.estimation", {c:"hld.estimation", tp:"sysd", sn:"A storage calculator that speaks units"}, [
{id:"bhld-estimation-1",d:"E",t:"Read a size like \"1.5 GB\"",p:`Write <code>to_bytes(s)</code> for strings like <code>"1.5 GB"</code>, <code>"200KB"</code> or <code>"3 B"</code>. Units B, KB, MB, GB, TB, PB use powers of 1000. Return an int.`,
sig:"to_bytes(s)",st:R`import re

UNITS = {"B": 1, "KB": 10 ** 3, "MB": 10 ** 6, "GB": 10 ** 9, "TB": 10 ** 12, "PB": 10 ** 15}

def to_bytes(s):
    pass`,
T:[["[to_bytes('1.5 GB'), to_bytes('200KB'), to_bytes('3 B')]","[1500000000, 200000, 3]"],["to_bytes('2 PB')","2000000000000000"],["to_bytes('0.5 kb')","500"]],
h:["re.fullmatch(r'\\s*([\\d.]+)\\s*([A-Za-z]+)\\s*', s); upper-case the unit."],
sol:R`import re

UNITS = {"B": 1, "KB": 10 ** 3, "MB": 10 ** 6, "GB": 10 ** 9, "TB": 10 ** 12, "PB": 10 ** 15}

def to_bytes(s):
    num, unit = re.fullmatch(r"\s*([\d.]+)\s*([A-Za-z]+)\s*", s).groups()
    return round(float(num) * UNITS[unit.upper()])`,
w:["Mix up units in your head.","Convert everything to bytes first.",["Split number and unit","Multiply"],"Mixing 1000 and 1024 in the same estimate."]},
{id:"bhld-estimation-2",d:"M",t:"Print a size for humans",p:`Write <code>human(n)</code>: pick the largest unit where the value is at least 1 and format it with one decimal, like <code>"1.5 GB"</code>; 0 bytes is <code>"0.0 B"</code>.`,
sig:"human(n)",st:R`def human(n):
    pass`,
T:[["[human(1_500_000_000), human(999), human(1000)]","['1.5 GB', '999.0 B', '1.0 KB']"],["human(to_bytes('2.25 TB'))","'2.2 TB'"],["[human(0), human(3 * 10 ** 17)]","['0.0 B', '300.0 PB']"]],
h:["Walk the units from largest to smallest; the first with n >= size wins."],
sol:R`def human(n):
    for unit, size in sorted(UNITS.items(), key=lambda kv: -kv[1]):
        if n >= size:
            return "%.1f %s" % (n / size, unit)
    return "0.0 B"`,
w:["Print raw byte counts nobody can read.","Scale to the largest sensible unit.",["Largest unit that fits","One decimal"],"Saying '1500000000000' in an interview instead of '1.5 TB'."]},
{id:"bhld-estimation-3",d:"M",t:"Estimate the storage you need",p:`Write <code>storage(per_day, item, days, replicas=3)</code>: per_day items of size <code>item</code> (a string like "2 MB") kept for <code>days</code>, times replicas. Return the human-readable total.`,
sig:"storage(per_day, item, days, replicas=3)",st:R`def storage(per_day, item, days, replicas=3):
    pass`,
T:[["storage(10_000_000, '2 KB', 365)","'21.9 TB'"],["storage(500_000, '3 MB', 5 * 365, replicas=1)","'2.7 PB'"],["storage(1, '1 B', 1, 1)","'1.0 B'"]],
h:["human(per_day * to_bytes(item) * days * replicas)."],
sol:R`def storage(per_day, item, days, replicas=3):
    return human(per_day * to_bytes(item) * days * replicas)`,
w:["Do the arithmetic in your head under pressure.","Compose the two helpers.",["Bytes per item","× per day × days × replicas","Format"],"Forgetting replicas: real storage is 3× the raw data."]}]);

SER("bhld.scaling", {c:"hld.scaling", tp:"sysd", sn:"Why stateless servers scale out"}, [
{id:"bhld-scaling-1",d:"E",t:"Sticky routing",p:`Write <code>sticky(user, servers)</code>: route a user to <code>servers[h % len(servers)]</code> where h is the int of the first 8 hex digits of the MD5 of the user name.`,
sig:"sticky(user, servers)",st:R`import hashlib

def sticky(user, servers):
    pass`,
T:[["[sticky(u, ['s1', 's2', 's3']) for u in ('ann', 'bo', 'cy', 'di')]","['s3', 's2', 's2', 's1']"],["sticky('ann', ['only'])","'only'"],["sticky('ann', ['s1', 's2', 's3']) == sticky('ann', ['s1', 's2', 's3'])","True"]],
h:["int(hashlib.md5(user.encode()).hexdigest()[:8], 16)."],
sol:R`import hashlib

def sticky(user, servers):
    h = int(hashlib.md5(user.encode()).hexdigest()[:8], 16)
    return servers[h % len(servers)]`,
w:["Random server per request (session lost every time).","Hash the user to a server.",["Hash","Modulo"],"Using Python's hash(), which changes between processes."]},
{id:"bhld-scaling-2",d:"M",t:"Who is logged out by a new server?",p:`Write <code>moved(users, old, new)</code> returning the sorted users whose sticky server changes when the server list goes from old to new. With sessions in server memory, each of them is logged out.`,
sig:"moved(users, old, new)",st:R`def moved(users, old, new):
    pass`,
setup:R`USERS = ["u%d" % i for i in range(12)]`,
T:[["moved(USERS, ['s1', 's2', 's3'], ['s1', 's2', 's3', 's4'])","['u0', 'u1', 'u2', 'u3', 'u4', 'u7', 'u8', 'u9']"],["len(moved(USERS, ['s1', 's2', 's3'], ['s1', 's2', 's3']))","0"],["len(moved(['u%d' % i for i in range(1000)], ['a', 'b', 'c'], ['a', 'b', 'c', 'd'])) > 600","True"]],
h:["Compare sticky(u, old) and sticky(u, new)."],
sol:R`def moved(users, old, new):
    return sorted(u for u in users if sticky(u, old) != sticky(u, new))`,
w:["Assume scaling out is free.","Count who gets remapped.",["Old server","New server","Differs?"],"Adding a fourth server logs out about three quarters of your users."]},
{id:"bhld-scaling-3",d:"M",t:"A shared session store",p:`Write <code>Sessions(ttl)</code>, a shared store every app server uses: <code>login(user, now)</code> returns a token "t1", "t2", …; <code>whoami(token, now)</code> returns the user or None if unknown or expired (expires ttl seconds after the last use; each successful whoami extends it).`,
sig:"class Sessions",st:R`class Sessions:
    def __init__(self, ttl):
        pass

    def login(self, user, now):
        pass

    def whoami(self, token, now):
        pass`,
T:[["(lambda s: [s.login('ann', 0), s.whoami('t1', 10), s.whoami('t1', 35), s.whoami('t1', 70)])(Sessions(30))","['t1', 'ann', 'ann', None]"],["(lambda s: [s.login('a', 0), s.login('b', 0), s.whoami('t2', 5), s.whoami('t9', 5)])(Sessions(30))","['t1', 't2', 'b', None]"],["(lambda s: (s.login('a', 0), s.whoami('t1', 30)))(Sessions(30))","('t1', None)"]],
h:["Store token → [user, last_used]; expired when now − last_used ≥ ttl."],
sol:R`class Sessions:
    def __init__(self, ttl):
        self.ttl, self.n, self.data = ttl, 0, {}

    def login(self, user, now):
        self.n += 1
        token = "t" + str(self.n)
        self.data[token] = [user, now]
        return token

    def whoami(self, token, now):
        entry = self.data.get(token)
        if entry is None or now - entry[1] >= self.ttl:
            self.data.pop(token, None)
            return None
        entry[1] = now
        return entry[0]`,
w:["Keep sessions in each server's memory.","One shared session store; any server can answer.",["Issue tokens","Look up and extend","Expire idle sessions"],"Sticky sessions: one server dies and its users are all logged out."]}]);

SER("bhld.lb", {c:"hld.lb", tp:"sysd", sn:"Three load-balancing algorithms"}, [
{id:"bhld-lb-1",d:"E",t:"Round-robin load balancing",p:`Write <code>round_robin(servers, n)</code> returning the servers chosen for n requests in turn.`,
sig:"round_robin(servers, n)",st:R`def round_robin(servers, n):
    pass`,
T:[["round_robin(['a', 'b', 'c'], 7)","['a', 'b', 'c', 'a', 'b', 'c', 'a']"],["round_robin(['a'], 3)","['a', 'a', 'a']"],["round_robin(['a', 'b'], 0)","[]"]],
h:["servers[i % len(servers)]."],
sol:R`def round_robin(servers, n):
    return [servers[i % len(servers)] for i in range(n)]`,
w:["Always the first server.","Take turns.",["i modulo the count"],"Ignoring that some requests are far heavier than others."]},
{id:"bhld-lb-2",d:"M",t:"Least-connections load balancing",p:`Write <code>least_conn(servers, events)</code>: events are <code>("start", req)</code> and <code>("end", req)</code>. Each start goes to the server with the fewest active requests (ties: earlier in the list); an end frees its server. Return a dict req → server for every started request.`,
sig:"least_conn(servers, events)",st:R`def least_conn(servers, events):
    pass`,
T:[["least_conn(['a', 'b'], [('start', 1), ('start', 2), ('start', 3), ('end', 1), ('start', 4)])","{1: 'a', 2: 'b', 3: 'a', 4: 'a'}"],["least_conn(['a', 'b', 'c'], [('start', 'x'), ('end', 'x'), ('start', 'y')])","{'x': 'a', 'y': 'a'}"],["least_conn(['a'], [])","{}"]],
h:["active = {s: 0}; min(servers, key=lambda s: active[s]) picks the earliest on ties."],
sol:R`def least_conn(servers, events):
    active = {s: 0 for s in servers}
    where = {}
    for kind, req in events:
        if kind == "start":
            s = min(servers, key=lambda s: active[s])
            active[s] += 1
            where[req] = s
        else:
            active[where[req]] -= 1
    return where`,
w:["Round robin even when one server is stuck on slow requests.","Send to whoever is least busy right now.",["Track active counts","Pick the minimum","Decrement on end"],"Round robin piling requests onto a server that's still busy."]},
{id:"bhld-lb-3",d:"H",t:"Round robin for unequal servers",p:`Servers have weights (a bigger machine gets more traffic). Write <code>weighted(weights, n)</code> using smooth weighted round robin: every pick, add each server's weight to its current score; pick the highest score (ties: earlier in the dict); subtract the total weight from the picked one. Return the n picks.`,
sig:"weighted(weights, n)",st:R`def weighted(weights, n):
    pass`,
T:[["''.join(weighted({'a': 5, 'b': 1, 'c': 1}, 7))","'aabacaa'"],["weighted({'x': 1, 'y': 1}, 4)","['x', 'y', 'x', 'y']"],["(lambda p: {s: p.count(s) for s in 'ab'})(weighted({'a': 3, 'b': 2}, 50))","{'a': 30, 'b': 20}"]],
h:["current = {s: 0}; each pick: current[s] += w for all; best = max(current, key=current.get); current[best] -= total."],
sol:R`def weighted(weights, n):
    current = {s: 0 for s in weights}
    total = sum(weights.values())
    out = []
    for _ in range(n):
        for s, w in weights.items():
            current[s] += w
        best = max(current, key=current.get)
        current[best] -= total
        out.append(best)
    return out`,
w:["Repeat 'a' five times, then b, then c (bursty).","Smooth weighted round robin interleaves picks.",["Add weights","Pick the highest","Subtract the total"],"Bursts: five requests in a row to one server, even if it's the biggest."]}]);

SER("bhld.caching", {c:"hld.caching", tp:"sysd", sn:"An LRU cache with stats and cache-aside loading"}, [
{id:"bhld-caching-1",d:"E",t:"An LRU cache",p:`Write <code>LRU(capacity)</code> with <code>get(key)</code> (None if missing; a hit makes the key most recent) and <code>put(key, value)</code> (evict the least recently used key when over capacity). <code>keys()</code> returns the keys from least to most recent.`,
sig:"class LRU",st:R`from collections import OrderedDict

class LRU:
    def __init__(self, capacity):
        pass

    def get(self, key):
        pass

    def put(self, key, value):
        pass

    def keys(self):
        pass`,
T:[["(lambda c: (c.put('a', 1), c.put('b', 2), c.get('a'), c.put('c', 3), c.keys())[2:])(LRU(2))","(1, None, ['a', 'c'])"],["(lambda c: (c.put('a', 1), c.put('a', 9), c.get('a'), c.keys())[2:])(LRU(2))","(9, ['a'])"],["LRU(1).get('x')","None"]],
h:["OrderedDict.move_to_end(key) on access; popitem(last=False) evicts the oldest."],
sol:R`from collections import OrderedDict

class LRU:
    def __init__(self, capacity):
        self.capacity = capacity
        self.data = OrderedDict()

    def get(self, key):
        if key not in self.data:
            return None
        self.data.move_to_end(key)
        return self.data[key]

    def put(self, key, value):
        self.data[key] = value
        self.data.move_to_end(key)
        if len(self.data) > self.capacity:
            self.data.popitem(last=False)

    def keys(self):
        return list(self.data)`,
w:["A dict that grows forever.","Evict the least recently used entry.",["Move to end on access","Evict from the front"],"Evicting by insertion order (FIFO), which drops hot keys."]},
{id:"bhld-caching-2",d:"M",t:"A cache that knows its hit rate",p:`Write <code>StatsLRU(LRU)</code>, a subclass of the given cache. Its <code>get</code> also counts hits and misses, and <code>stats()</code> returns <code>(hits, misses, hit_rate)</code> with the rate rounded to 2 (0.0 with no lookups).`,
sig:"class StatsLRU(LRU)",st:R`class StatsLRU(LRU):
    pass`,
T:[["(lambda c: (c.put('a', 1), c.get('a'), c.get('b'), c.get('a'), c.stats())[4])(StatsLRU(2))","(2, 1, 0.67)"],["StatsLRU(3).stats()","(0, 0, 0.0)"],["(lambda c: ([c.put(k, k) for k in 'abc'], [c.get(k) for k in 'abcabc'], c.stats())[2])(StatsLRU(2))","(4, 2, 0.67)"]],
h:["Override get: call super().get(key), then count based on whether the key was present."],
sol:R`class StatsLRU(LRU):
    def __init__(self, capacity):
        super().__init__(capacity)
        self.hits = self.misses = 0

    def get(self, key):
        if key in self.data:
            self.hits += 1
        else:
            self.misses += 1
        return super().get(key)

    def stats(self):
        n = self.hits + self.misses
        return self.hits, self.misses, round(self.hits / n, 2) if n else 0.0`,
w:["Guess whether the cache helps.","Measure the hit rate.",["Count hits","Count misses","Rate"],"A cache too small for the working set: the hit rate is 0 and you pay for both."]},
{id:"bhld-caching-3",d:"M",t:"Cache-aside loading",p:`Give StatsLRU a method <code>get_or_load(key, loader)</code>: return the cached value, or call <code>loader(key)</code>, store the result and return it. A loader returning None isn't cached (so it's retried next time).`,
sig:"StatsLRU.get_or_load(key, loader)",st:R`def get_or_load(self, key, loader):
    pass

StatsLRU.get_or_load = get_or_load`,
setup:R`CALLS = []
def db(key):
    CALLS.append(key)
    return None if key == "missing" else key.upper()

def run(keys, cap=2):
    CALLS.clear()
    c = StatsLRU(cap)
    out = [c.get_or_load(k, db) for k in keys]
    return out, list(CALLS), c.stats()`,
T:[["run(['a', 'b', 'a', 'a'])","(['A', 'B', 'A', 'A'], ['a', 'b'], (2, 2, 0.5))"],["run(['missing', 'missing'])","([None, None], ['missing', 'missing'], (0, 2, 0.0))"],["run(['a', 'b', 'c', 'a'])[1]","['a', 'b', 'c', 'a']"]],
h:["value = self.get(key) counts the hit or miss for you; on None, load and put."],
sol:R`def get_or_load(self, key, loader):
    value = self.get(key)
    if value is None:
        value = loader(key)
        if value is not None:
            self.put(key, value)
    return value

StatsLRU.get_or_load = get_or_load`,
w:["Every caller checks the cache and the database by hand.","One cache-aside helper.",["Try the cache","Load on miss","Store if found"],"Caching 'not found' forever, so a row created later never shows up."]}]);

SER("bhld.cdn", {c:"hld.cdn", tp:"sysd", sn:"Read Cache-Control like a CDN"}, [
{id:"bhld-cdn-1",d:"E",t:"Parse Cache-Control",p:`Write <code>parse_cc(header)</code>: split on commas, trim, lower-case names; <code>name=value</code> directives map to an int value, bare ones to True. An empty header gives {}. Skip empty parts, as in <code>a, , b,</code>.`,
sig:"parse_cc(header)",st:R`def parse_cc(header):
    pass`,
T:[["parse_cc('public, max-age=600, s-maxage=3600')","{'public': True, 'max-age': 600, 's-maxage': 3600}"],["parse_cc('no-store')","{'no-store': True}"],["[parse_cc(''), parse_cc('Private, Max-Age=0')]","[{}, {'private': True, 'max-age': 0}]"]],
h:["for part in header.split(','): part = part.strip(); skip empty parts; name, _, value = part.partition('=')."],
sol:R`def parse_cc(header):
    out = {}
    for part in header.split(","):
        part = part.strip()
        if not part:
            continue
        name, eq, value = part.partition("=")
        out[name.strip().lower()] = int(value) if eq else True
    return out`,
w:["Search the header string for substrings.","Parse it into directives.",["Split","Name and optional value"],"'max-age=0' and 'no-store' look alike to a substring search but mean different things."]},
{id:"bhld-cdn-2",d:"M",t:"How long may a CDN keep it?",p:`Write <code>shared_ttl(header)</code>: 0 if the response has private or no-store; otherwise s-maxage if present, else max-age if present, else 0.`,
sig:"shared_ttl(header)",st:R`def shared_ttl(header):
    pass`,
T:[["[shared_ttl('public, max-age=600, s-maxage=3600'), shared_ttl('max-age=60'), shared_ttl('private, max-age=60')]","[3600, 60, 0]"],["[shared_ttl('no-store, s-maxage=99'), shared_ttl('public')]","[0, 0]"],["shared_ttl('')","0"]],
h:["cc = parse_cc(header); check the blockers first."],
sol:R`def shared_ttl(header):
    cc = parse_cc(header)
    if cc.get("private") or cc.get("no-store"):
        return 0
    return cc.get("s-maxage", cc.get("max-age", 0))`,
w:["Cache everything for a fixed time.","Follow the origin's directives.",["Blockers","s-maxage over max-age"],"Caching a private page at the CDN and showing one user's account to everyone."]},
{id:"bhld-cdn-3",d:"M",t:"Serve, revalidate or fetch?",p:`Write <code>decide(stored_at, now, header, has_etag)</code> for a CDN that has a cached copy: "hit" while it's fresh (now − stored_at &lt; shared_ttl), else "revalidate" if it has an ETag (ask the origin with If-None-Match), else "fetch". A ttl of 0 is never fresh.`,
sig:"decide(stored_at, now, header, has_etag)",st:R`def decide(stored_at, now, header, has_etag):
    pass`,
T:[["[decide(0, 10, 'max-age=60', True), decide(0, 60, 'max-age=60', True), decide(0, 60, 'max-age=60', False)]","['hit', 'revalidate', 'fetch']"],["decide(0, 0, 'no-store', True)","'revalidate'"],["decide(100, 3000, 'public, s-maxage=3600', False)","'hit'"]],
h:["fresh = now − stored_at < shared_ttl(header)."],
sol:R`def decide(stored_at, now, header, has_etag):
    if now - stored_at < shared_ttl(header):
        return "hit"
    return "revalidate" if has_etag else "fetch"`,
w:["Refetch the whole file whenever the TTL runs out.","Revalidate cheaply when an ETag exists.",["Fresh → hit","Stale + ETag → revalidate","Else fetch"],"Re-downloading an unchanged 5 MB file instead of getting a 304."]}]);

SER("bhld.sqlnosql", {c:"hld.sqlnosql", tp:"sysd", sn:"The same data as rows and as documents"}, [
{id:"bhld-sqlnosql-1",d:"E",t:"From a document to rows",p:`A user document looks like <code>{"id": 1, "name": "Ann", "addresses": [{"city": "Oslo"}, …]}</code>. Write <code>to_rows(doc)</code> returning <code>(user_row, address_rows)</code>: <code>(id, name)</code> and a list of <code>(user_id, position, city)</code>.`,
sig:"to_rows(doc)",st:R`def to_rows(doc):
    pass`,
T:[["to_rows({'id': 1, 'name': 'Ann', 'addresses': [{'city': 'Oslo'}, {'city': 'Bergen'}]})","((1, 'Ann'), [(1, 0, 'Oslo'), (1, 1, 'Bergen')])"],["to_rows({'id': 2, 'name': 'Bo', 'addresses': []})","((2, 'Bo'), [])"],["to_rows({'id': 3, 'name': 'Cy'})","((3, 'Cy'), [])"]],
h:["enumerate(doc.get('addresses', []))."],
sol:R`def to_rows(doc):
    user = (doc["id"], doc["name"])
    addrs = [(doc["id"], i, a["city"]) for i, a in enumerate(doc.get("addresses", []))]
    return user, addrs`,
w:["Store the list as a comma-separated string column.","One row per address, pointing at the user.",["User row","Address rows with position"],"Losing the order of the addresses."]},
{id:"bhld-sqlnosql-2",d:"M",t:"From rows back to a document",p:`Write <code>to_doc(users, addresses, uid)</code>: users is a list of <code>(id, name)</code>, addresses a list of <code>(user_id, position, city)</code> in any order. Rebuild the document (addresses ordered by position), or None for an unknown id.`,
sig:"to_doc(users, addresses, uid)",st:R`def to_doc(users, addresses, uid):
    pass`,
setup:R`U = [(1, "Ann"), (2, "Bo")]
A = [(1, 1, "Bergen"), (2, 0, "Rome"), (1, 0, "Oslo")]`,
T:[["to_doc(U, A, 1)","{'id': 1, 'name': 'Ann', 'addresses': [{'city': 'Oslo'}, {'city': 'Bergen'}]}"],["to_doc(U, A, 2) == {'id': 2, 'name': 'Bo', 'addresses': [{'city': 'Rome'}]}","True"],["[to_doc(U, A, 9), (lambda r: to_doc([r[0]], r[1], 5))(to_rows({'id': 5, 'name': 'Ed', 'addresses': [{'city': 'Nice'}]}))]","[None, {'id': 5, 'name': 'Ed', 'addresses': [{'city': 'Nice'}]}]"]],
h:["Find the user; filter addresses by user_id, sort by position."],
sol:R`def to_doc(users, addresses, uid):
    name = next((n for i, n in users if i == uid), None)
    if name is None:
        return None
    mine = sorted((pos, city) for u, pos, city in addresses if u == uid)
    return {"id": uid, "name": name, "addresses": [{"city": c} for _, c in mine]}`,
w:["Query each table by hand everywhere.","A join plus regrouping, in one place.",["Find the user","Their addresses, in order","Assemble"],"Rebuilding a document per request with several queries: documents keep it in one read."]},
{id:"bhld-sqlnosql-3",d:"M",t:"The cost of denormalising",p:`Orders copy the customer's email so a read needs no join: each order is a dict with user_id and email. Write <code>change_email(orders, uid, email)</code> that updates every copy and returns how many orders it touched (the write amplification you pay for fast reads).`,
sig:"change_email(orders, uid, email)",st:R`def change_email(orders, uid, email):
    pass`,
T:[["(lambda o: (change_email(o, 1, 'new@x'), [d['email'] for d in o]))([{'user_id': 1, 'email': 'a@x'}, {'user_id': 2, 'email': 'b@x'}, {'user_id': 1, 'email': 'a@x'}])","(2, ['new@x', 'b@x', 'new@x'])"],["change_email([], 1, 'x')","0"],["change_email([{'user_id': 3, 'email': 'c'}], 1, 'x')","0"]],
h:["Loop and count matches."],
sol:R`def change_email(orders, uid, email):
    n = 0
    for o in orders:
        if o["user_id"] == uid:
            o["email"] = email
            n += 1
    return n`,
w:["Copy data everywhere and forget about updates.","Know every copy and update them all.",["Find copies","Update","Count"],"A denormalised copy that's never updated: old emails on new receipts."]}]);

SER("bhld.datamodel", {c:"hld.datamodel", tp:"sysd", sn:"Keys designed from the access patterns"}, [
{id:"bhld-datamodel-1",d:"E",t:"Partition and sort keys",p:`In a single-table design, every item has a partition key (PK) and sort key (SK). Write <code>keys(item)</code>: a user <code>{"type": "user", "id": "u1"}</code> → <code>("USER#u1", "PROFILE")</code>; an order <code>{"type": "order", "user": "u1", "id": "o7", "ts": "2024-05-01"}</code> → <code>("USER#u1", "ORDER#2024-05-01#o7")</code>. Anything else raises ValueError.`,
sig:"keys(item)",st:R`def keys(item):
    pass`,
setup:R`def err(f):
    try:
        return f()
    except Exception as e:
        return type(e).__name__`,
T:[["keys({'type': 'user', 'id': 'u1'})","('USER#u1', 'PROFILE')"],["keys({'type': 'order', 'user': 'u1', 'id': 'o7', 'ts': '2024-05-01'})","('USER#u1', 'ORDER#2024-05-01#o7')"],["err(lambda: keys({'type': 'cat'}))","'ValueError'"]],
h:["Build the strings with + or f-strings outside of R strings."],
sol:R`def keys(item):
    if item["type"] == "user":
        return "USER#" + item["id"], "PROFILE"
    if item["type"] == "order":
        return "USER#" + item["user"], "ORDER#" + item["ts"] + "#" + item["id"]
    raise ValueError("unknown type")`,
w:["One table per entity, joined at read time.","Put what's read together under one partition key.",["Users","Orders under their user","Reject unknown"],"Sort keys that don't sort the way you query (put the date before the id)."]},
{id:"bhld-datamodel-2",d:"M",t:"Query a partition",p:`Write <code>query(items, pk, prefix="", newest_first=False, limit=None)</code>: items whose keys(item) has that PK and an SK starting with prefix, sorted by SK (reversed if newest_first), cut to limit.`,
sig:"query(items, pk, prefix='', newest_first=False, limit=None)",st:R`def query(items, pk, prefix="", newest_first=False, limit=None):
    pass`,
setup:R`def err(f):
    try:
        return f()
    except Exception as e:
        return type(e).__name__

ITEMS = [{"type": "user", "id": "u1"}, {"type": "order", "user": "u1", "id": "o1", "ts": "2024-01-03"},
         {"type": "order", "user": "u1", "id": "o2", "ts": "2024-02-10"}, {"type": "order", "user": "u2", "id": "o3", "ts": "2024-01-05"},
         {"type": "order", "user": "u1", "id": "o4", "ts": "2023-12-24"}]`,
T:[["[i['id'] for i in query(ITEMS, 'USER#u1', 'ORDER#')]","['o4', 'o1', 'o2']"],["[i['id'] for i in query(ITEMS, 'USER#u1', 'ORDER#', newest_first=True, limit=2)]","['o2', 'o1']"],["[len(query(ITEMS, 'USER#u1')), query(ITEMS, 'USER#u9')]","[4, []]"]],
h:["Filter by keys, then sorted(..., key=lambda i: keys(i)[1], reverse=newest_first)."],
sol:R`def query(items, pk, prefix="", newest_first=False, limit=None):
    hits = [i for i in items if keys(i)[0] == pk and keys(i)[1].startswith(prefix)]
    hits.sort(key=lambda i: keys(i)[1], reverse=newest_first)
    return hits if limit is None else hits[:limit]`,
w:["Scan the table and filter in code.","One partition, a prefix on the sort key.",["Match PK","Prefix on SK","Sort and limit"],"Needing a full scan because the key doesn't match the question."]},
{id:"bhld-datamodel-3",d:"M",t:"A user's orders in a month",p:`Write <code>orders_in(items, user, month)</code> (month like "2024-01") returning order ids for that user and month, oldest first, using query with the right prefix. A year alone, like "2024", returns the orders of that whole year.`,
sig:"orders_in(items, user, month)",st:R`def orders_in(items, user, month):
    pass`,
T:[["orders_in(ITEMS, 'u1', '2024-01')","['o1']"],["[orders_in(ITEMS, 'u1', '2024'), orders_in(ITEMS, 'u2', '2024-02')]","[['o1', 'o2'], []]"],["orders_in(ITEMS, 'u1', '2023-12')","['o4']"]],
h:["prefix = 'ORDER#' + month."],
sol:R`def orders_in(items, user, month):
    return [i["id"] for i in query(items, "USER#" + user, "ORDER#" + month)]`,
w:["Load all orders and filter by date.","Let the sort key's prefix do it.",["Build the prefix","Query"],"Putting the id before the date in the sort key, so range queries are impossible."]}]);

SER("bhld.sharding", {c:"hld.sharding", tp:"sysd", sn:"A shard router"}, [
{id:"bhld-sharding-1",d:"E",t:"Hash sharding",p:`Write <code>hash_shard(key, n)</code>: the int of the first 8 hex digits of the MD5 of the key, modulo n.`,
sig:"hash_shard(key, n)",st:R`import hashlib

def hash_shard(key, n):
    pass`,
T:[["[hash_shard(k, 4) for k in ('alice', 'bob', 'carol', 'dave')]","[2, 0, 0, 3]"],["hash_shard('x', 1)","0"],["len({hash_shard('user%d' % i, 4) for i in range(100)})","4"]],
h:["int(hashlib.md5(key.encode()).hexdigest()[:8], 16) % n."],
sol:R`import hashlib

def hash_shard(key, n):
    return int(hashlib.md5(key.encode()).hexdigest()[:8], 16) % n`,
w:["Shard by first letter (uneven).","Hash for an even spread.",["Stable hash","Modulo"],"Hot shards from a skewed key like country."]},
{id:"bhld-sharding-2",d:"M",t:"Range sharding",p:`Write <code>range_shard(key, bounds)</code>: bounds is a sorted list of lower bounds, e.g. ["", "g", "n", "t"]; the key goes to the last shard whose bound is ≤ the key (compare lower-cased).`,
sig:"range_shard(key, bounds)",st:R`import bisect

def range_shard(key, bounds):
    pass`,
setup:R`B = ["", "g", "n", "t"]`,
T:[["[range_shard(k, B) for k in ('alice', 'george', 'Mia', 'nina', 'zoe')]","[0, 1, 1, 2, 3]"],["range_shard('', B)","0"],["range_shard('g', B)","1"]],
h:["bisect.bisect_right(bounds, key.lower()) − 1."],
sol:R`import bisect

def range_shard(key, bounds):
    return bisect.bisect_right(bounds, key.lower()) - 1`,
w:["Hash everything (range scans hit every shard).","Ranges keep neighbours together.",["Lower-case","bisect_right − 1"],"Range sharding by timestamp: all new writes hit the last shard."]},
{id:"bhld-sharding-3",d:"M",t:"Scatter-gather reads",p:`A multi-key read must ask every shard that holds one of the keys. Write <code>scatter(keys, n)</code> → dict shard → sorted keys (hash sharding), and <code>fanout(keys, n)</code> → number of shards touched.`,
sig:"scatter(keys, n) / fanout(keys, n)",st:R`def scatter(keys, n):
    pass

def fanout(keys, n):
    pass`,
T:[["scatter(['alice', 'bob', 'carol', 'dave'], 4)","{0: ['bob', 'carol'], 2: ['alice'], 3: ['dave']}"],["[fanout(['alice'], 4), fanout([], 4)]","[1, 0]"],["fanout(['user%d' % i for i in range(50)], 8)","8"]],
h:["setdefault(shard, []).append(key), then sort each list."],
sol:R`def scatter(keys, n):
    out = {}
    for k in keys:
        out.setdefault(hash_shard(k, n), []).append(k)
    return {s: sorted(v) for s, v in sorted(out.items())}

def fanout(keys, n):
    return len(scatter(keys, n))`,
w:["Query every shard for every request.","Group keys by shard; one call per shard touched.",["Group","Count"],"A query that fans out to all shards is as slow as the slowest one."]}]);

SER("bhld.replication", {c:"hld.replication", tp:"sysd", sn:"A leader with followers"}, [
{id:"bhld-replication-1",d:"E",t:"A leader with a replicated log",p:`Write <code>Cluster(followers)</code> with <code>write(key, value)</code> (append to the leader's log, apply to the leader's data, return the log position starting at 1), <code>sync(name, n)</code> (follower applies up to n more log entries) and <code>read_from(name, key)</code> (None if the follower hasn't seen it). Use the name "leader" to read from the leader.`,
sig:"class Cluster",st:R`class Cluster:
    def __init__(self, followers):
        pass

    def write(self, key, value):
        pass

    def sync(self, name, n):
        pass

    def read_from(self, name, key):
        pass`,
setup:R`def demo():
    c = Cluster(["f1", "f2"])
    c.write("x", 1); c.write("x", 2); c.write("y", 3)
    c.sync("f1", 2)
    return [c.read_from(n, k) for n in ("leader", "f1", "f2") for k in ("x", "y")]`,
T:[["demo()","[2, 3, 2, None, None, None]"],["(lambda c: [c.write('a', 1), c.write('b', 2)])(Cluster([]))","[1, 2]"],["(lambda c: (c.write('a', 1), c.sync('f', 10), c.read_from('f', 'a'))[2])(Cluster(['f']))","1"]],
h:["Keep log (list of (key, value)), data per node and pos per follower."],
sol:R`class Cluster:
    def __init__(self, followers):
        self.log = []
        self.data = {"leader": {}}
        self.pos = {}
        for f in followers:
            self.data[f] = {}
            self.pos[f] = 0

    def write(self, key, value):
        self.log.append((key, value))
        self.data["leader"][key] = value
        return len(self.log)

    def sync(self, name, n):
        end = min(len(self.log), self.pos[name] + n)
        for k, v in self.log[self.pos[name]:end]:
            self.data[name][k] = v
        self.pos[name] = end

    def read_from(self, name, key):
        return self.data[name].get(key)`,
w:["Copy the whole database to followers on a timer.","Ship an ordered log; followers apply it in order.",["Append and apply on the leader","Followers apply a slice","Read locally"],"Followers applying writes in a different order and ending up different."]},
{id:"bhld-replication-2",d:"M",t:"Read from a follower that caught up",p:`A client remembers the log position of its last write. Give Cluster a method <code>read(key, min_pos)</code> returning <code>(source, value)</code>: the first follower (in the order given) whose position is ≥ min_pos, else the leader.`,
sig:"Cluster.read(key, min_pos)",st:R`def read(self, key, min_pos):
    pass

Cluster.read = read`,
T:[["(lambda c: (c.write('x', 1), c.sync('f1', 1), c.write('x', 2), c.read('x', 1), c.read('x', 2))[3:])(Cluster(['f1', 'f2']))","(('f1', 1), ('leader', 2))"],["(lambda c: (c.write('k', 'v'), c.read('k', 0))[1])(Cluster(['f1']))","('f1', None)"],["(lambda c: (c.write('k', 'v'), c.sync('f2', 5), c.read('k', 1))[2])(Cluster(['f1', 'f2']))","('f2', 'v')"]],
h:["Followers are the keys of self.pos, in insertion order."],
sol:R`def read(self, key, min_pos):
    for f, p in self.pos.items():
        if p >= min_pos:
            return f, self.data[f].get(key)
    return "leader", self.data["leader"].get(key)

Cluster.read = read`,
w:["Always read the leader (it becomes the bottleneck).","Use a follower that's caught up to the client's last write.",["Check positions","Fall back to the leader"],"A user saves a profile, refreshes and sees the old one from a lagging replica."]},
{id:"bhld-replication-3",d:"M",t:"Promote a follower",p:`Give Cluster a method <code>promote()</code>: pick the follower with the highest position (ties: first in order) and return <code>(name, lost)</code>, where lost is how many leader log entries it hasn't applied.`,
sig:"Cluster.promote()",st:R`def promote(self):
    pass

Cluster.promote = promote`,
T:[["(lambda c: (c.write('a', 1), c.write('b', 2), c.write('c', 3), c.sync('f1', 1), c.sync('f2', 2), c.promote())[5])(Cluster(['f1', 'f2']))","('f2', 1)"],["(lambda c: (c.write('a', 1), c.sync('f1', 1), c.sync('f2', 1), c.promote())[3])(Cluster(['f1', 'f2']))","('f1', 0)"],["(lambda c: (c.write('a', 1), c.promote())[1])(Cluster(['f1']))","('f1', 1)"]],
h:["max(self.pos, key=self.pos.get) returns the first maximum."],
sol:R`def promote(self):
    best = max(self.pos, key=self.pos.get)
    return best, len(self.log) - self.pos[best]

Cluster.promote = promote`,
w:["Promote any follower.","Promote the most caught-up one and count the loss.",["Highest position","Entries it never got"],"Asynchronous replication: the newest writes vanish on failover."]}]);

SER("bhld.consistenthash", {c:"hld.consistenthash", tp:"sysd", sn:"A hash ring with virtual nodes"}, [
{id:"bhld-consistenthash-1",d:"E",t:"A consistent-hash ring",p:`Write <code>h(s)</code> = int of the first 8 hex digits of MD5(s), and <code>Ring(nodes, vnodes=1)</code>: each node is placed at h(node + "#" + str(i)) for i in range(vnodes). <code>node_for(key)</code> returns the node at the first position ≥ h(key), wrapping around.`,
sig:"h(s) / class Ring",st:R`import bisect, hashlib

def h(s):
    pass

class Ring:
    def __init__(self, nodes, vnodes=1):
        pass

    def node_for(self, key):
        pass`,
T:[["[Ring(['a', 'b', 'c']).node_for(k) for k in ('apple', 'kiwi', 'plum', 'fig')]","['a', 'c', 'a', 'c']"],["Ring(['solo'], 5).node_for('anything')","'solo'"],["h('a') < 2 ** 32","True"]],
h:["Keep a sorted list of (position, node); bisect on positions."],
sol:R`import bisect, hashlib

def h(s):
    return int(hashlib.md5(s.encode()).hexdigest()[:8], 16)

class Ring:
    def __init__(self, nodes, vnodes=1):
        self.vnodes = vnodes
        self.ring = sorted((h(n + "#" + str(i)), n) for n in nodes for i in range(vnodes))

    def node_for(self, key):
        positions = [p for p, _ in self.ring]
        i = bisect.bisect_left(positions, h(key))
        return self.ring[i % len(self.ring)][1]`,
w:["hash % N (adding a node remaps almost everything).","Place nodes on a ring; keys go clockwise.",["Hash nodes","Sort","bisect and wrap"],"Forgetting to wrap past the last position."]},
{id:"bhld-consistenthash-2",d:"M",t:"Add and remove ring nodes",p:`Give Ring two methods, <code>add(node)</code> and <code>remove(node)</code> (keeping its vnodes), and write a function <code>moved(keys, before, after)</code> giving the fraction of keys whose node changed, rounded to 2.`,
sig:"Ring.add / Ring.remove / moved(keys, before, after)",st:R`def add(self, node):
    pass

def remove(self, node):
    pass

Ring.add, Ring.remove = add, remove

def moved(keys, before, after):
    pass`,
setup:R`KEYS = ["key%d" % i for i in range(2000)]
def grown(nodes, extra, v):
    r1 = Ring(nodes, v)
    r2 = Ring(nodes, v)
    r2.add(extra)
    return moved(KEYS, r1, r2)`,
T:[["0.1 < grown(['a', 'b', 'c'], 'd', 50) < 0.4","True"],["(lambda r: (r.remove('b'), sorted({r.node_for(k) for k in KEYS[:200]}))[1])(Ring(['a', 'b', 'c'], 10))","['a', 'c']"],["moved(KEYS[:100], Ring(['a', 'b'], 3), Ring(['a', 'b'], 3))","0.0"]],
h:["add: extend self.ring with the new points and re-sort. remove: filter out the node's points.","moved: sum(before.node_for(k) != after.node_for(k)) / len(keys)."],
sol:R`def add(self, node):
    self.ring = sorted(self.ring + [(h(node + "#" + str(i)), node) for i in range(self.vnodes)])

def remove(self, node):
    self.ring = [(p, n) for p, n in self.ring if n != node]

Ring.add, Ring.remove = add, remove

def moved(keys, before, after):
    return round(sum(before.node_for(k) != after.node_for(k) for k in keys) / len(keys), 2)`,
w:["Rebuild everything and hope.","Measure how many keys actually move.",["Add points","Remove points","Compare owners"],"Expecting 1/N to move with one point per node: the spread is very uneven."]},
{id:"bhld-consistenthash-3",d:"M",t:"How even is the load?",p:`Write <code>spread(ring, keys)</code> → dict node → number of keys, and <code>imbalance(ring, keys)</code> → max count ÷ average count, rounded to 2.`,
sig:"spread(ring, keys) / imbalance(ring, keys)",st:R`def spread(ring, keys):
    pass

def imbalance(ring, keys):
    pass`,
T:[["imbalance(Ring(['a', 'b', 'c', 'd'], 200), KEYS) < imbalance(Ring(['a', 'b', 'c', 'd'], 1), KEYS)","True"],["imbalance(Ring(['a', 'b', 'c', 'd'], 200), KEYS) < 1.2","True"],["sum(spread(Ring(['a', 'b'], 5), KEYS).values())","2000"]],
h:["average = len(keys) / number of distinct nodes."],
sol:R`def spread(ring, keys):
    out = {}
    for k in keys:
        n = ring.node_for(k)
        out[n] = out.get(n, 0) + 1
    return out

def imbalance(ring, keys):
    s = spread(ring, keys)
    nodes = {n for _, n in ring.ring}
    return round(max(s.values()) / (len(keys) / len(nodes)), 2)`,
w:["One point per node and accept the skew.","Many virtual points per node.",["Count per node","Max over average"],"One node owning 40% of the ring by bad luck."]}]);

SER("bhld.cap", {c:"hld.cap", tp:"sysd", sn:"Quorums: N, W and R"}, [
{id:"bhld-cap-1",d:"E",t:"Do reads see the latest write?",p:`With N replicas, a write waits for W acks and a read asks R replicas. Write <code>overlap(n, w, r)</code>: True when every read quorum shares a replica with every write quorum (W + R &gt; N).`,
sig:"overlap(n, w, r)",st:R`def overlap(n, w, r):
    pass`,
T:[["[overlap(3, 2, 2), overlap(3, 1, 1), overlap(3, 3, 1)]","[True, False, True]"],["overlap(5, 3, 2)","False"],["overlap(5, 3, 3)","True"]],
h:["w + r > n."],
sol:R`def overlap(n, w, r):
    return w + r > n`,
w:["Read one replica and hope it's current.","Overlapping quorums guarantee one fresh replica.",["W + R > N"],"W = R = 1 on 3 replicas: fast, and stale reads happen."]},
{id:"bhld-cap-2",d:"M",t:"How many failures can you survive?",p:`Write <code>tolerates(n, w, r)</code> → <code>(write_failures, read_failures)</code>: how many replicas can be down while writes, and reads, still succeed.`,
sig:"tolerates(n, w, r)",st:R`def tolerates(n, w, r):
    pass`,
T:[["tolerates(3, 2, 2)","(1, 1)"],["[tolerates(5, 3, 3), tolerates(3, 3, 1)]","[(2, 2), (0, 2)]"],["tolerates(1, 1, 1)","(0, 0)"]],
h:["Writes need w of n alive: n − w may fail."],
sol:R`def tolerates(n, w, r):
    return n - w, n - r`,
w:["Pick W and R without thinking about failures.","Trade consistency against availability explicitly.",["n − w","n − r"],"W = N: one dead replica blocks every write."]},
{id:"bhld-cap-3",d:"M",t:"Read repair",p:`Replies arrive as <code>(replica, version, value)</code> in time order. Write <code>quorum_read(replies, r)</code>: use the first r replies, return <code>(value, repair)</code>: the value with the highest version, and the sorted replicas among those r that returned an older version (to be repaired).`,
sig:"quorum_read(replies, r)",st:R`def quorum_read(replies, r):
    pass`,
T:[["quorum_read([('a', 3, 'new'), ('b', 2, 'old'), ('c', 3, 'new')], 2)","('new', ['b'])"],["quorum_read([('b', 1, 'x'), ('a', 1, 'x')], 2)","('x', [])"],["quorum_read([('c', 1, 'v1'), ('a', 5, 'v5'), ('b', 4, 'v4')], 3)","('v5', ['b', 'c'])"]],
h:["first = replies[:r]; best = max by version."],
sol:R`def quorum_read(replies, r):
    first = replies[:r]
    top = max(first, key=lambda x: x[1])
    return top[2], sorted(rep for rep, v, _ in first if v < top[1])`,
w:["Trust the first reply.","Take the newest of R replies and fix the stale ones.",["First r","Highest version","Repair older ones"],"Stale replicas staying stale forever because nothing repairs them."]}]);

SER("bhld.queues", {c:"hld.queues", tp:"sysd", sn:"A work queue with acknowledgements"}, [
{id:"bhld-queues-1",d:"E",t:"A first-in, first-out queue",p:`Write <code>Queue()</code> with <code>send(msg)</code> returning ids "m1", "m2", …, <code>receive()</code> returning the oldest <code>(id, msg)</code> and removing it (None if empty), and <code>__len__</code>.`,
sig:"class Queue",st:R`from collections import deque

class Queue:
    def __init__(self):
        pass

    def send(self, msg):
        pass

    def receive(self):
        pass

    def __len__(self):
        pass`,
T:[["(lambda q: (q.send('a'), q.send('b'), q.receive(), len(q))[2:])(Queue())","(('m1', 'a'), 1)"],["Queue().receive()","None"],["(lambda q: [q.send(x) for x in 'xyz'])(Queue())","['m1', 'm2', 'm3']"]],
h:["A deque of (id, msg) and a counter."],
sol:R`from collections import deque

class Queue:
    def __init__(self):
        self.items, self.n = deque(), 0

    def send(self, msg):
        self.n += 1
        mid = "m" + str(self.n)
        self.items.append((mid, msg))
        return mid

    def receive(self):
        return self.items.popleft() if self.items else None

    def __len__(self):
        return len(self.items)`,
w:["Call the worker directly (it's down, the request fails).","Put work on a queue and let workers pull.",["Append","Pop the oldest"],"Removing the message on receive: a worker crash loses it."]},
{id:"bhld-queues-2",d:"M",t:"A queue with acknowledgements",p:`Write <code>AckQueue(timeout)</code>, a subclass: <code>receive(now)</code> returns the oldest visible message and hides it until now + timeout; <code>ack(id)</code> deletes it for good. A hidden message that wasn't acked is visible again once now ≥ its deadline, in its original order. len counts all unacked messages.`,
sig:"class AckQueue(Queue)",st:R`class AckQueue(Queue):
    pass`,
T:[["(lambda q: (q.send('a'), q.send('b'), q.receive(0), q.receive(1), q.receive(2), q.receive(30), len(q))[2:])(AckQueue(30))","(('m1', 'a'), ('m2', 'b'), None, ('m1', 'a'), 2)"],["(lambda q: (q.send('a'), q.receive(0), q.ack('m1'), q.receive(100), len(q))[3:])(AckQueue(30))","(None, 0)"],["AckQueue(5).receive(0)","None"]],
h:["Keep a list [id, msg, visible_at] in send order; receive takes the first with visible_at ≤ now."],
sol:R`class AckQueue(Queue):
    def __init__(self, timeout):
        super().__init__()
        self.timeout = timeout
        self.items = []

    def send(self, msg):
        self.n += 1
        mid = "m" + str(self.n)
        self.items.append([mid, msg, 0])
        return mid

    def receive(self, now=0):
        for it in self.items:
            if it[2] <= now:
                it[2] = now + self.timeout
                return it[0], it[1]
        return None

    def ack(self, mid):
        self.items = [it for it in self.items if it[0] != mid]`,
w:["Delete on receive.","Hide on receive, delete on ack, reappear on timeout.",["Visible-at per message","Hide","Ack deletes"],"Processing that takes longer than the timeout: another worker gets the same message."]},
{id:"bhld-queues-3",d:"M",t:"Backoff for failed messages",p:`Failed messages should wait longer each time. Write <code>backoff(attempt, base=1, cap=60)</code> → min(cap, base × 2<sup>attempt</sup>), and <code>schedule(fail_count, base=1, cap=60)</code> → the list of waits for attempts 0 … fail_count − 1 and their total.`,
sig:"backoff(attempt, base=1, cap=60) / schedule(fail_count, base=1, cap=60)",st:R`def backoff(attempt, base=1, cap=60):
    pass

def schedule(fail_count, base=1, cap=60):
    pass`,
T:[["[backoff(i) for i in range(8)]","[1, 2, 4, 8, 16, 32, 60, 60]"],["schedule(5, base=2)","([2, 4, 8, 16, 32], 62)"],["schedule(0)","([], 0)"]],
h:["waits = [backoff(i, base, cap) for i in range(fail_count)]."],
sol:R`def backoff(attempt, base=1, cap=60):
    return min(cap, base * 2 ** attempt)

def schedule(fail_count, base=1, cap=60):
    waits = [backoff(i, base, cap) for i in range(fail_count)]
    return waits, sum(waits)`,
w:["Retry immediately in a tight loop.","Wait longer each time, up to a cap.",["Double each attempt","Cap it"],"Thousands of clients retrying in lockstep: add jitter in real systems."]}]);

SER("bhld.kafka", {c:"hld.kafka", tp:"sysd", sn:"A partitioned log with consumer groups"}, [
{id:"bhld-kafka-1",d:"E",t:"Produce to partitions",p:`Write <code>Topic(partitions)</code> with <code>send(key, value)</code>: partition = zlib.crc32(key.encode()) % partitions; append to that partition's list and return <code>(partition, offset)</code> (offsets start at 0 per partition).`,
sig:"class Topic",st:R`import zlib

class Topic:
    def __init__(self, partitions):
        pass

    def send(self, key, value):
        pass`,
T:[["(lambda t: [t.send(k, 1) for k in ('ann', 'bo', 'ann', 'cy', 'ann')])(Topic(3))","[(0, 0), (2, 0), (0, 1), (2, 1), (0, 2)]"],["Topic(1).send('x', 'y')","(0, 0)"],["(lambda t: len({t.send('user%d' % i, 0)[0] for i in range(50)}))(Topic(4))","4"]],
h:["self.parts = [[] for _ in range(partitions)]; offset = len(part) before appending."],
sol:R`import zlib

class Topic:
    def __init__(self, partitions):
        self.parts = [[] for _ in range(partitions)]

    def send(self, key, value):
        p = zlib.crc32(key.encode()) % len(self.parts)
        self.parts[p].append((key, value))
        return p, len(self.parts[p]) - 1`,
w:["One big queue (no parallelism, no per-key order).","Partition by key: same key, same partition, in order.",["Hash the key","Append","Offset"],"Random partitioning, which breaks per-user ordering."]},
{id:"bhld-kafka-2",d:"M",t:"Read a partition from an offset",p:`Give Topic a method <code>poll(partition, offset, max_records)</code> returning a list of <code>(offset, key, value)</code> from that offset. Reading doesn't remove anything: other consumers can read the same records.`,
sig:"Topic.poll(partition, offset, max_records)",st:R`def poll(self, partition, offset, max_records):
    pass

Topic.poll = poll`,
T:[["(lambda t: ([t.send('k', i) for i in range(5)], t.poll(0, 1, 2), t.poll(0, 4, 10), t.poll(0, 9, 1))[1:])(Topic(1))","([(1, 'k', 1), (2, 'k', 2)], [(4, 'k', 4)], [])"],["(lambda t: (t.send('k', 'v'), t.poll(0, 0, 5), t.poll(0, 0, 5))[1:])(Topic(1))","([(0, 'k', 'v')], [(0, 'k', 'v')])"],["Topic(2).poll(1, 0, 3)","[]"]],
h:["enumerate the slice starting at offset."],
sol:R`def poll(self, partition, offset, max_records):
    part = self.parts[partition]
    return [(i, k, v) for i, (k, v) in enumerate(part[offset:offset + max_records], offset)]

Topic.poll = poll`,
w:["Delete records once read (replays become impossible).","Consumers track their own offset.",["Slice from the offset","Return with offsets"],"A new service can't rebuild state because old events were deleted on read."]},
{id:"bhld-kafka-3",d:"M",t:"Committed offsets and lag",p:`Give Topic two methods: <code>commit(group, partition, offset)</code> (the next offset that group will read) and <code>lag(group)</code> → dict partition → records not yet consumed (partition length − committed offset, missing = 0) for every partition.`,
sig:"Topic.commit / Topic.lag",st:R`def commit(self, group, partition, offset):
    pass

def lag(self, group):
    pass

Topic.commit, Topic.lag = commit, lag`,
T:[["(lambda t: ([t.send('k', i) for i in range(5)], t.commit('g', 0, 3), t.lag('g'), t.lag('other'))[2:])(Topic(1))","({0: 2}, {0: 5})"],["(lambda t: ([t.send('k%d' % i, i) for i in range(6)], t.lag('g'))[1])(Topic(2))","{0: 2, 1: 4}"],["(lambda t: (t.commit('g', 0, 0), t.lag('g'))[1])(Topic(1))","{0: 0}"]],
h:["Store commits in a dict keyed (group, partition); create it lazily with getattr or in a helper."],
sol:R`def commit(self, group, partition, offset):
    if not hasattr(self, "commits"):
        self.commits = {}
    self.commits[(group, partition)] = offset

def lag(self, group):
    commits = getattr(self, "commits", {})
    return {p: len(part) - commits.get((group, p), 0) for p, part in enumerate(self.parts)}

Topic.commit, Topic.lag = commit, lag`,
w:["No way to know if consumers keep up.","Committed offsets per group; lag = end − committed.",["Store commits","Lag per partition"],"A consumer group falling hours behind with no alert."]}]);

SER("bhld.api", {c:"hld.api", tp:"sysd", sn:"Paginate an API"}, [
{id:"bhld-api-1",d:"E",t:"Offset pagination",p:`Write <code>page_offset(items, page, size)</code> (page starts at 1) returning <code>(page_items, total_pages)</code>.`,
sig:"page_offset(items, page, size)",st:R`import math

def page_offset(items, page, size):
    pass`,
T:[["page_offset(list(range(1, 11)), 2, 4)","([5, 6, 7, 8], 3)"],["page_offset(list(range(1, 11)), 3, 4)","([9, 10], 3)"],["[page_offset([], 1, 5), page_offset([1, 2], 9, 5)]","[([], 0), ([], 1)]"]],
h:["start = (page − 1) · size; total = ceil(len / size)."],
sol:R`import math

def page_offset(items, page, size):
    start = (page - 1) * size
    return items[start:start + size], math.ceil(len(items) / size)`,
w:["Return every row in one response.","Fixed-size pages.",["Slice","Count pages"],"OFFSET 1000000: the database still reads a million rows to skip them."]},
{id:"bhld-api-2",d:"M",t:"Pages that survive new items",p:`Items are dicts with increasing ids. Write <code>page_cursor(items, after, size)</code> returning <code>(page_items, next_cursor)</code>: items with id &gt; after (None = from the start), next_cursor = the last id returned, or None when nothing is left after it.`,
sig:"page_cursor(items, after, size)",st:R`def page_cursor(items, after, size):
    pass`,
setup:R`ITEMS = [{"id": i} for i in (2, 3, 5, 8, 13)]`,
T:[["page_cursor(ITEMS, None, 2)","([{'id': 2}, {'id': 3}], 3)"],["[page_cursor(ITEMS, 3, 2), page_cursor(ITEMS, 8, 2)]","[([{'id': 5}, {'id': 8}], 8), ([{'id': 13}], None)]"],["page_cursor(ITEMS, 13, 2)","([], None)"]],
h:["Filter by id > after, take size, check whether anything remains after the last id."],
sol:R`def page_cursor(items, after, size):
    rest = [it for it in items if after is None or it["id"] > after]
    page = rest[:size]
    more = len(rest) > size
    return page, (page[-1]["id"] if page and more else None)`,
w:["Offsets that skip or repeat rows when data changes.","'After this id' is stable under inserts.",["Filter after the cursor","Take a page","Next cursor"],"Offset pages repeating an item when a new one is inserted at the top."]},
{id:"bhld-api-3",d:"M",t:"An opaque cursor",p:`Clients shouldn't build cursors themselves. Write <code>encode(after)</code> → URL-safe base64 of the JSON <code>{"after": after}</code> (no padding), and <code>decode(cursor)</code> → the after value, raising ValueError for anything malformed.`,
sig:"encode(after) / decode(cursor)",st:R`import base64, json

def encode(after):
    pass

def decode(cursor):
    pass`,
setup:R`ITEMS = [{"id": i} for i in (2, 3, 5, 8, 13)]
def err(f):
    try:
        return f()
    except ValueError:
        return "ValueError"
    except Exception as e:
        return type(e).__name__`,
T:[["[encode(8), decode(encode(8))]","['eyJhZnRlciI6IDh9', 8]"],["(lambda p: page_cursor(ITEMS, decode(encode(p[1])), 2))(page_cursor(ITEMS, None, 2))","([{'id': 5}, {'id': 8}], 8)"],["[err(lambda: decode('!!!')), err(lambda: decode(base64.urlsafe_b64encode(b'[1]').decode().rstrip('=')))]","['ValueError', 'ValueError']"]],
h:["Add the padding back: cursor + '=' * (-len(cursor) % 4).","Wrap parsing in try/except and re-raise ValueError; check the result is a dict with 'after'."],
sol:R`import base64, json

def encode(after):
    raw = json.dumps({"after": after}).encode()
    return base64.urlsafe_b64encode(raw).decode().rstrip("=")

def decode(cursor):
    try:
        data = json.loads(base64.urlsafe_b64decode(cursor + "=" * (-len(cursor) % 4)))
    except Exception:
        raise ValueError("bad cursor")
    if not isinstance(data, dict) or "after" not in data:
        raise ValueError("bad cursor")
    return data["after"]`,
w:["Expose raw ids and let clients craft cursors.","An opaque token you can change later.",["JSON","URL-safe base64","Validate on decode"],"Clients depending on your cursor format, so you can never change it."]}]);

SER("bhld.realtime", {c:"hld.realtime", tp:"sysd", sn:"Polling, long polling and heartbeats"}, [
{id:"bhld-realtime-1",d:"E",t:"The cost of short polling",p:`Messages arrive at the sorted times in <code>events</code>. A client polls every <code>interval</code> seconds (at interval, 2·interval, … up to and including duration). Write <code>short_poll(events, interval, duration)</code> → <code>(requests, average_delay)</code>: each message is picked up at the first poll at or after it (delay rounded to 2; 0.0 if none).`,
sig:"short_poll(events, interval, duration)",st:R`def short_poll(events, interval, duration):
    pass`,
T:[["short_poll([1, 7, 8], 5, 20)","(4, 3.0)"],["short_poll([], 10, 60)","(6, 0.0)"],["short_poll([10], 10, 10)","(1, 0.0)"]],
h:["requests = duration // interval; the poll for an event at t is ceil(t / interval) · interval."],
sol:R`def short_poll(events, interval, duration):
    requests = duration // interval
    delays = [(-(-t // interval)) * interval - t for t in events]
    return requests, round(sum(delays) / len(delays), 2) if delays else 0.0`,
w:["Poll every 100 ms (huge load).","See the trade-off between load and delay.",["Count polls","Delay to the next poll"],"Most polls come back empty: wasted requests."]},
{id:"bhld-realtime-2",d:"M",t:"The cost of long polling",p:`With long polling the client keeps one request open; the server answers as soon as a message arrives (delay 0) or after <code>timeout</code> seconds with nothing, and the client reconnects at once. Messages arriving at the same time are answered together; one that arrives just as a request times out is for the next request. Write <code>long_poll(events, timeout, duration)</code> → number of requests until duration (count a request if it starts before duration).`,
sig:"long_poll(events, timeout, duration)",st:R`def long_poll(events, timeout, duration):
    pass`,
T:[["long_poll([1, 7, 8], 30, 20)","4"],["long_poll([], 30, 60)","2"],["[long_poll([5, 5, 5], 10, 12), short_poll([5, 5, 5], 1, 12)[0]]","[2, 12]"]],
h:["t = 0; while t < duration: count a request; the next event after... use the first event e with e >= t and e < t + timeout: t = e (and skip events equal to e) else t += timeout.","Careful: after answering at e, the next request starts at e and must only see events > e."],
sol:R`def long_poll(events, timeout, duration):
    t, i, n = 0, 0, 0
    while t < duration:
        n += 1
        if i < len(events) and events[i] < t + timeout:
            t = max(t, events[i])
            while i < len(events) and events[i] <= t:
                i += 1
        else:
            t += timeout
    return n`,
w:["Short polling with a tiny interval.","Hold the request open until there's something to say.",["Answer on a message","Or on timeout","Reconnect"],"Proxies killing idle connections: keep the timeout under their limit."]},
{id:"bhld-realtime-3",d:"M",t:"Find dead connections",p:`A WebSocket server tracks the last heartbeat from each client. Write <code>dead(last_seen, now, timeout)</code> returning the sorted clients with now − last ≥ timeout, and <code>prune(last_seen, now, timeout)</code> that removes them from the dict and returns how many it removed.`,
sig:"dead(last_seen, now, timeout) / prune(last_seen, now, timeout)",st:R`def dead(last_seen, now, timeout):
    pass

def prune(last_seen, now, timeout):
    pass`,
T:[["dead({'a': 100, 'b': 70, 'c': 95}, 120, 30)","['b']"],["(lambda d: (prune(d, 120, 30), sorted(d)))({'a': 100, 'b': 70, 'c': 90})","(2, ['a'])"],["prune({}, 5, 1)","0"]],
h:["prune: for c in dead(...): del last_seen[c]."],
sol:R`def dead(last_seen, now, timeout):
    return sorted(c for c, t in last_seen.items() if now - t >= timeout)

def prune(last_seen, now, timeout):
    gone = dead(last_seen, now, timeout)
    for c in gone:
        del last_seen[c]
    return len(gone)`,
w:["Wait for TCP to notice (can take many minutes).","Heartbeats with a timeout.",["Find stale clients","Remove them"],"Ghost connections holding memory and receiving messages nobody reads."]}]);

SER("bhld.blob", {c:"hld.blob", tp:"sysd", sn:"Signed upload URLs"}, [
{id:"bhld-blob-1",d:"E",t:"Sign an upload request",p:`Clients upload straight to object storage with a URL your server signed. Write <code>sign(method, path, expires, secret)</code>: the first 16 hex digits of HMAC-SHA256 over the string <code>method + "\\n" + path + "\\n" + str(expires)</code> with the secret as key.`,
sig:"sign(method, path, expires, secret)",st:R`import hashlib, hmac

def sign(method, path, expires, secret):
    pass`,
T:[["sign('PUT', '/photos/a.jpg', 1700000000, 'demo-key')","'d8d6f65ca4b1fde5'"],["sign('PUT', '/photos/a.jpg', 1700000000, 'demo-key') != sign('GET', '/photos/a.jpg', 1700000000, 'demo-key')","True"],["len(sign('PUT', '/x', 1, 'k'))","16"]],
h:["hmac.new(secret.encode(), msg.encode(), hashlib.sha256).hexdigest()[:16]."],
sol:R`import hashlib, hmac

def sign(method, path, expires, secret):
    msg = method + "\n" + path + "\n" + str(expires)
    return hmac.new(secret.encode(), msg.encode(), hashlib.sha256).hexdigest()[:16]`,
w:["Proxy every upload through your app servers.","Sign a URL; the client uploads directly.",["Canonical string","HMAC"],"Uploads through app servers: they become the bottleneck for big files."]},
{id:"bhld-blob-2",d:"M",t:"Verify a signed request",p:`Write <code>verify(method, path, expires, sig, now, secret)</code> returning "ok", "expired" (now ≥ expires) or "bad signature". Compare signatures with hmac.compare_digest.`,
sig:"verify(method, path, expires, sig, now, secret)",st:R`def verify(method, path, expires, sig, now, secret):
    pass`,
setup:R`S = sign("PUT", "/photos/a.jpg", 1000, "demo-key")`,
T:[["verify('PUT', '/photos/a.jpg', 1000, S, 999, 'demo-key')","'ok'"],["[verify('PUT', '/photos/a.jpg', 1000, S, 1000, 'demo-key'), verify('PUT', '/photos/b.jpg', 1000, S, 5, 'demo-key')]","['expired', 'bad signature']"],["verify('PUT', '/photos/a.jpg', 2000, S, 5, 'demo-key')","'bad signature'"]],
h:["Check expiry first, then compare_digest(sign(...), sig)."],
sol:R`def verify(method, path, expires, sig, now, secret):
    if now >= expires:
        return "expired"
    if not hmac.compare_digest(sign(method, path, expires, secret), sig):
        return "bad signature"
    return "ok"`,
w:["Trust the URL as given.","Recompute and compare; check expiry.",["Expired?","Signature matches?"],"Letting a client extend 'expires' without breaking the signature."]},
{id:"bhld-blob-3",d:"M",t:"Check an upload request",p:`Before signing, check the request. Write <code>check(filename, size, content_type, max_bytes=10 ** 7, allowed=("image/jpeg", "image/png"))</code> returning "ok" or the first problem: "type", "size" (0 or over max) or "name" (must be 1–100 characters with no "/" or ".."). Then <code>object_key(user, filename, n)</code> → "uploads/&lt;user&gt;/&lt;n&gt;-&lt;filename lower-cased&gt;".`,
sig:"check(...) / object_key(user, filename, n)",st:R`def check(filename, size, content_type, max_bytes=10 ** 7, allowed=("image/jpeg", "image/png")):
    pass

def object_key(user, filename, n):
    pass`,
T:[["[check('cat.jpg', 2000, 'image/jpeg'), check('cat.gif', 2000, 'image/gif'), check('big.png', 2 * 10 ** 7, 'image/png')]","['ok', 'type', 'size']"],["[check('../etc', 10, 'image/png'), check('a/b.png', 10, 'image/png'), check('x.png', 0, 'image/png')]","['name', 'name', 'size']"],["object_key('u7', 'Cat.JPG', 42)","'uploads/u7/42-cat.jpg'"]],
h:["Order matters: type, then size, then name."],
sol:R`def check(filename, size, content_type, max_bytes=10 ** 7, allowed=("image/jpeg", "image/png")):
    if content_type not in allowed:
        return "type"
    if size <= 0 or size > max_bytes:
        return "size"
    if not 1 <= len(filename) <= 100 or "/" in filename or ".." in filename:
        return "name"
    return "ok"

def object_key(user, filename, n):
    return "uploads/" + user + "/" + str(n) + "-" + filename.lower()`,
w:["Sign whatever the client asks for.","Validate first; build the key yourself.",["Type","Size","Name","Server-chosen key"],"Letting the client choose the object key and overwrite someone else's file."]}]);

SER("bhld.search", {c:"hld.search", tp:"sysd", sn:"An inverted index with ranking"}, [
{id:"bhld-search-1",d:"E",t:"Build an inverted index",p:`Write <code>build(docs)</code> for docs id → text: lower-case, split into words of letters/digits, and map each word to the sorted list of doc ids containing it.`,
sig:"build(docs)",st:R`import re

def build(docs):
    pass`,
setup:R`DOCS = {1: "Redis is an in-memory store", 2: "Kafka is a log", 3: "Redis streams look like a log"}`,
T:[["build(DOCS)['redis']","[1, 3]"],["[build(DOCS)['log'], build(DOCS).get('mysql')]","[[2, 3], None]"],["len(build(DOCS))","12"]],
h:["re.findall(r'[a-z0-9]+', text.lower()); use a set per word, then sort."],
sol:R`import re

def build(docs):
    idx = {}
    for d, text in docs.items():
        for w in set(re.findall(r"[a-z0-9]+", text.lower())):
            idx.setdefault(w, set()).add(d)
    return {w: sorted(ids) for w, ids in idx.items()}`,
w:["Scan every document for every query.","Precompute word → documents.",["Tokenise","Add the doc id to each word"],"LIKE '%word%' over a big table: a full scan per search."]},
{id:"bhld-search-2",d:"M",t:"Search for every word",p:`Write <code>search(index, query)</code> returning the sorted ids of docs containing every query word (tokenised the same way). An empty query returns [].`,
sig:"search(index, query)",st:R`def search(index, query):
    pass`,
T:[["search(build(DOCS), 'redis log')","[3]"],["[search(build(DOCS), 'IS'), search(build(DOCS), 'redis mysql')]","[[1, 2], []]"],["search(build(DOCS), '')","[]"]],
h:["Intersect sets; start from the rarest word for speed."],
sol:R`def search(index, query):
    words = re.findall(r"[a-z0-9]+", query.lower())
    if not words:
        return []
    sets = sorted((set(index.get(w, [])) for w in words), key=len)
    return sorted(set.intersection(*sets))`,
w:["Search each word separately and eyeball the overlap.","Intersect posting lists, smallest first.",["Tokenise the query","Intersect"],"Starting from the most common word makes intersection slow."]},
{id:"bhld-search-3",d:"M",t:"Rank results with TF-IDF",p:`Write <code>rank(docs, query)</code>: score each doc as the sum over the query words (one given twice counts twice) of tf × ln(N / df) (tf = times the word appears in the doc, df = docs containing it, N = number of docs); return ids with score &gt; 0 sorted by score descending, then id.`,
sig:"rank(docs, query)",st:R`import math

def rank(docs, query):
    pass`,
T:[["rank(DOCS, 'redis log')","[3, 1, 2]"],["rank({1: 'a a b', 2: 'a b b b', 3: 'c'}, 'b')","[2, 1]"],["rank(DOCS, 'is')","[1, 2]"]],
h:["Tokenise each doc into a list (keep repeats) for tf; df from build(docs)."],
sol:R`import math

def rank(docs, query):
    idx = build(docs)
    n = len(docs)
    words = re.findall(r"[a-z0-9]+", query.lower())
    scores = {}
    for d, text in docs.items():
        toks = re.findall(r"[a-z0-9]+", text.lower())
        s = sum(toks.count(w) * math.log(n / len(idx[w])) for w in words if w in idx)
        if s > 0:
            scores[d] = s
    return sorted(scores, key=lambda d: (-scores[d], d))`,
w:["Return matches in id order.","Weight rare words more than common ones.",["tf per doc","idf per word","Sort by score"],"A word in every document (like 'is') scores 0: it can't tell docs apart."]}]);

SER("bhld.microservices", {c:"hld.microservices", tp:"sysd", sn:"A circuit breaker"}, [
{id:"bhld-microservices-1",d:"E",t:"A circuit breaker that opens",p:`Write <code>Breaker(threshold)</code> with <code>record(ok)</code> and <code>state</code>: it starts "closed"; after threshold consecutive failures it becomes "open"; a success resets the failure count.`,
sig:"class Breaker",st:R`class Breaker:
    def __init__(self, threshold):
        pass

    def record(self, ok):
        pass`,
T:[["(lambda b: ([b.record(x) for x in (False, False, True, False, False)], b.state)[1])(Breaker(3))","'closed'"],["(lambda b: ([b.record(False) for _ in range(3)], b.state)[1])(Breaker(3))","'open'"],["Breaker(1).state","'closed'"]],
h:["Keep a failures counter; set state when it reaches threshold."],
sol:R`class Breaker:
    def __init__(self, threshold):
        self.threshold = threshold
        self.failures = 0
        self.state = "closed"

    def record(self, ok):
        if ok:
            self.failures = 0
        else:
            self.failures += 1
            if self.failures >= self.threshold:
                self.state = "open"`,
w:["Keep calling a dead service and pile up timeouts.","Stop calling after repeated failures.",["Count consecutive failures","Open at the threshold"],"Every request waiting 30 s for a service that's down."]},
{id:"bhld-microservices-2",d:"M",t:"A half-open trial call",p:`Write <code>TimedBreaker(threshold, cooldown)</code> (a subclass) with <code>call(ok, now)</code> returning "ok", "error" or "rejected". While open, calls are rejected until cooldown seconds after it opened; then one trial call is let through ("half-open"): success closes the breaker, failure opens it again from now.`,
sig:"class TimedBreaker(Breaker)",st:R`class TimedBreaker(Breaker):
    pass`,
T:[["(lambda b: [b.call(False, 0), b.call(False, 1), b.call(True, 2), b.call(True, 11), b.call(True, 12)])(TimedBreaker(2, 10))","['error', 'error', 'rejected', 'ok', 'ok']"],["(lambda b: [b.call(False, 0), b.call(False, 10), b.call(True, 15), b.call(True, 20)])(TimedBreaker(1, 10))","['error', 'error', 'rejected', 'ok']"],["(lambda b: [b.call(True, 0), b.state])(TimedBreaker(2, 5))","['ok', 'closed']"]],
h:["Remember opened_at; when open and now − opened_at ≥ cooldown, allow the call as a trial.","Reuse record(ok) for the closed state."],
sol:R`class TimedBreaker(Breaker):
    def __init__(self, threshold, cooldown):
        super().__init__(threshold)
        self.cooldown = cooldown
        self.opened_at = None

    def call(self, ok, now):
        if self.state == "open":
            if now - self.opened_at < self.cooldown:
                return "rejected"
            if ok:
                self.state, self.failures = "closed", 0
                return "ok"
            self.opened_at = now
            return "error"
        self.record(ok)
        if self.state == "open":
            self.opened_at = now
        return "ok" if ok else "error"`,
w:["Stay open forever (never recovers).","Probe after a cooldown with one request.",["Reject while cooling","Trial call","Close or reopen"],"Opening and never trying again, so a recovered service gets no traffic."]},
{id:"bhld-microservices-3",d:"M",t:"Fall back to the cache",p:`Write <code>fetch(breaker, ok, now, cache)</code>: call the breaker; on "ok" return "fresh"; otherwise return the cached value with " (stale)" appended (a space, then the word in brackets) if cache is not None, else "unavailable".`,
sig:"fetch(breaker, ok, now, cache)",st:R`def fetch(breaker, ok, now, cache):
    pass`,
T:[["(lambda b: [fetch(b, True, 0, 'recs'), fetch(b, False, 1, 'recs'), fetch(b, True, 2, 'recs')])(TimedBreaker(1, 10))","['fresh', 'recs (stale)', 'recs (stale)']"],["fetch(TimedBreaker(1, 10), False, 0, None)","'unavailable'"],["(lambda b: [fetch(b, False, 0, 'x'), fetch(b, True, 10, 'x')])(TimedBreaker(1, 10))","['x (stale)', 'fresh']"]],
h:["result = breaker.call(ok, now)."],
sol:R`def fetch(breaker, ok, now, cache):
    if breaker.call(ok, now) == "ok":
        return "fresh"
    return cache + " (stale)" if cache is not None else "unavailable"`,
w:["Show an error page when a non-critical service is down.","Degrade gracefully with cached data.",["Call through the breaker","Fresh or stale","Else unavailable"],"The whole page failing because the recommendations widget is down."]}]);

SER("bhld.availability", {c:"hld.availability", tp:"sysd", sn:"Nines and error budgets"}, [
{id:"bhld-availability-1",d:"E",t:"Downtime the nines allow",p:`Write <code>downtime(avail)</code> → dict with "year", "month" (30 days) and "week" allowed downtime in minutes, each rounded to 1.`,
sig:"downtime(avail)",st:R`def downtime(avail):
    pass`,
T:[["downtime(0.999)","{'year': 525.6, 'month': 43.2, 'week': 10.1}"],["downtime(0.9999)['year']","52.6"],["downtime(1.0)","{'year': 0.0, 'month': 0.0, 'week': 0.0}"]],
h:["minutes per year = 365 · 24 · 60."],
sol:R`def downtime(avail):
    down = 1 - avail
    return {"year": round(down * 365 * 24 * 60, 1), "month": round(down * 30 * 24 * 60, 1),
            "week": round(down * 7 * 24 * 60, 1)}`,
w:["Promise 'five nines' without doing the maths.","Turn the target into minutes.",["1 − availability","× minutes per period"],"99.99% leaves 4 minutes a month: no time for a human to even log in."]},
{id:"bhld-availability-2",d:"M",t:"An error budget",p:`Write <code>budget(slo, total, failed)</code> → <code>(allowed_failures, remaining, burned_fraction)</code>: allowed = int(total × (1 − slo)) (rounded down, careful with floats: round first to 6 places), remaining may go negative, burned rounded to 2 (0.0 when allowed is 0 and failed is 0). If allowed is 0 and something failed, burned is <code>float("inf")</code>.`,
sig:"budget(slo, total, failed)",st:R`def budget(slo, total, failed):
    pass`,
T:[["budget(0.999, 1_000_000, 400)","(1000, 600, 0.4)"],["budget(0.99, 10_000, 150)","(100, -50, 1.5)"],["budget(0.999, 100, 0)","(0, 0, 0.0)"]],
h:["allowed = int(round(total * (1 − slo), 6))."],
sol:R`def budget(slo, total, failed):
    allowed = int(round(total * (1 - slo), 6))
    burned = round(failed / allowed, 2) if allowed else (0.0 if failed == 0 else float("inf"))
    return allowed, allowed - failed, burned`,
w:["Treat every failure as an emergency.","A budget of failures you may spend.",["Allowed","Remaining","Burned"],"Floating-point: 1_000_000 × 0.001 is 999.9999…, so int() alone gives 999."]},
{id:"bhld-availability-3",d:"M",t:"Freeze or ship?",p:`Write <code>policy(slo, total, failed, days_left, days_in_window=30)</code>: "freeze" if nothing of the budget remains (also when it was 0 from the start); "slow down" if the burned fraction is ahead of the elapsed fraction of the window ((days_in_window − days_left) / days_in_window); else "ship".`,
sig:"policy(slo, total, failed, days_left, days_in_window=30)",st:R`def policy(slo, total, failed, days_left, days_in_window=30):
    pass`,
T:[["[policy(0.999, 1_000_000, 1200, 10), policy(0.999, 1_000_000, 800, 15), policy(0.999, 1_000_000, 300, 15)]","['freeze', 'slow down', 'ship']"],["policy(0.99, 1000, 10, 0)","'freeze'"],["policy(0.999, 1_000_000, 0, 30)","'ship'"]],
h:["Reuse budget(); remaining ≤ 0 means freeze."],
sol:R`def policy(slo, total, failed, days_left, days_in_window=30):
    allowed, remaining, burned = budget(slo, total, failed)
    if remaining <= 0:
        return "freeze"
    elapsed = (days_in_window - days_left) / days_in_window
    return "slow down" if burned > elapsed else "ship"`,
w:["Argue about reliability vs features every week.","Let the budget decide.",["Budget gone → freeze","Burning too fast → slow down","Else ship"],"Shipping risky changes with the budget already gone."]}]);

SER("bhld.ratelimit", {c:"hld.ratelimit", tp:"sysd", sn:"Three rate-limiting algorithms"}, [
{id:"bhld-ratelimit-1",d:"E",t:"Fixed-window rate limit",p:`Write <code>fixed_window(times, limit, window)</code> → list of booleans: allow a request if fewer than limit requests were allowed in its window (window number = t // window).`,
sig:"fixed_window(times, limit, window)",st:R`def fixed_window(times, limit, window):
    pass`,
T:[["fixed_window([0, 1, 2, 3, 10, 11], 3, 10)","[True, True, True, False, True, True]"],["fixed_window([8, 9, 10, 11], 2, 10)","[True, True, True, True]"],["fixed_window([], 1, 1)","[]"]],
h:["counts[t // window] += 1 when allowed."],
sol:R`def fixed_window(times, limit, window):
    counts, out = {}, []
    for t in times:
        w = t // window
        ok = counts.get(w, 0) < limit
        if ok:
            counts[w] = counts.get(w, 0) + 1
        out.append(ok)
    return out`,
w:["No limit at all.","Count per fixed window.",["Window number","Count","Allow under the limit"],"Bursts at the boundary: 2 × limit requests in a few seconds across two windows."]},
{id:"bhld-ratelimit-2",d:"M",t:"Sliding-log rate limit",p:`Write <code>sliding_log(times, limit, window)</code>: allow a request if fewer than limit allowed requests happened in (t − window, t].`,
sig:"sliding_log(times, limit, window)",st:R`from collections import deque

def sliding_log(times, limit, window):
    pass`,
T:[["sliding_log([8, 9, 10, 11], 2, 10)","[True, True, False, False]"],["sliding_log([0, 1, 2, 10, 11, 12], 2, 10)","[True, True, False, True, True, False]"],["sliding_log([5], 0, 10)","[False]"]],
h:["Keep a deque of allowed times; pop from the left while log[0] <= t − window."],
sol:R`from collections import deque

def sliding_log(times, limit, window):
    log, out = deque(), []
    for t in times:
        while log and log[0] <= t - window:
            log.popleft()
        ok = len(log) < limit
        if ok:
            log.append(t)
        out.append(ok)
    return out`,
w:["Fixed windows with boundary bursts.","Keep the exact recent timestamps.",["Drop old entries","Count","Allow"],"Memory grows with the limit: one timestamp per allowed request."]},
{id:"bhld-ratelimit-3",d:"M",t:"Token-bucket rate limit",p:`Write <code>token_bucket(times, capacity, rate)</code>: the bucket starts full, refills rate tokens per second (capped), and each allowed request takes one token.`,
sig:"token_bucket(times, capacity, rate)",st:R`def token_bucket(times, capacity, rate):
    pass`,
T:[["token_bucket([0, 0, 0, 0, 1, 2, 2], 3, 1)","[True, True, True, False, True, True, False]"],["token_bucket([0, 0.5, 1, 1.5], 1, 2)","[True, True, True, True]"],["token_bucket([0, 100], 2, 0)","[True, True]"]],
h:["tokens = min(capacity, tokens + (t − last) · rate)."],
sol:R`def token_bucket(times, capacity, rate):
    tokens, last, out = float(capacity), None, []
    for t in times:
        if last is not None:
            tokens = min(capacity, tokens + (t - last) * rate)
        last = t
        ok = tokens >= 1
        if ok:
            tokens -= 1
        out.append(ok)
    return out`,
w:["One fixed rule for bursts and averages.","Capacity allows bursts; rate sets the average.",["Refill","Take a token"],"Refilling only once per second, which makes the limit jumpy."]}]);
