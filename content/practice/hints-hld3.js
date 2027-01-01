// High-level system design, part 3: exercises xd31 onwards (fill the blanks / fix the bugs) and constraints for some
// of the older problems of the remaining hld lessons. The hints are in content/hints/.
{
// ---------- exercises (one per lesson, shown inline in Learn) ----------
P({id:"xd31",tp:"sysd",c:"hld.typeahead",t:"Suggestions from query logs with time decay (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`An offline job turns the query log into a prefix → suggestions index. <code>build(log, now, k=3, half_life=7)</code> takes <code>(query, day)</code> searches. Queries are compared in lower case, and each search adds <code>0.5 ** ((now - day) / half_life)</code> to its query's score, so a search loses half its weight every <code>half_life</code> days. Every prefix of every query (from 1 character to the whole query) maps to its best <code>k</code> queries, by score descending and then alphabetically. <code>suggest(index, prefix)</code> is a single lookup (case-insensitive) that returns an empty list for unknown prefixes. Fill the blanks.`,
sig:"build(log, now, k=3, half_life=7) / suggest(index, prefix)",
st:R`def build(log, now, k=3, half_life=7):
    score = {}
    for q, day in log:
        q = q.lower()
        score[q] = score.get(q, 0) + 0.5 ** ((now - day) / ___)
    index = {}
    for q in score:
        for i in range(1, len(q) + 1):
            index.setdefault(q[:___], []).append(q)
    for p in index:
        index[p] = sorted(index[p], key=lambda q: (-score[q], ___))[:k]
    return index

def suggest(index, prefix):
    return index.get(prefix.lower(), ___)`,
setup:R`LOG = [("python list", 10), ("python list", 12), ("Python tutorial", 13), ("python tutorial", 13),
       ("python tutorial", 14), ("pytorch", 14), ("pyramid", 0), ("pyramid", 0), ("pyramid", 0),
       ("pyramid", 0), ("pyramid", 0), ("java", 14)]`,
T:[["suggest(build(LOG, 14), 'py')","['python tutorial', 'python list', 'pyramid']"],["suggest(build(LOG, 14), 'PYT')","['python tutorial', 'python list', 'pytorch']"],["suggest(build(LOG, 14, k=1), 'pyr')","['pyramid']"],["suggest(build(LOG, 14, k=2, half_life=1000), 'py')","['pyramid', 'python tutorial']"],["suggest(build(LOG, 14), 'rust')","[]"],["build(LOG, 14)['python ']","['python tutorial', 'python list']"]],
h:["How fast does a search lose its weight?","Which slice of the query is the prefix?","What breaks ties between equal scores?"],
sol:R`def build(log, now, k=3, half_life=7):
    score = {}
    for q, day in log:
        q = q.lower()
        score[q] = score.get(q, 0) + 0.5 ** ((now - day) / half_life)
    index = {}
    for q in score:
        for i in range(1, len(q) + 1):
            index.setdefault(q[:i], []).append(q)
    for p in index:
        index[p] = sorted(index[p], key=lambda q: (-score[q], q))[:k]
    return index

def suggest(index, prefix):
    return index.get(prefix.lower(), [])`,
why:`This is the core of every autocomplete service: an offline (or near-line) job turns logs into decayed scores and a prefix → top-k index, and the serving path does no searching at all. With decay, the 5 old "pyramid" searches lose to fewer recent ones; with a huge half-life, raw counts win again.`,
w:["Scan all queries for the prefix on every keystroke.","Score queries with decay, then precompute the top k for every prefix.",["lower-case each query and add 0.5 ** (age / half_life) to its score","add the query to the list of each of its prefixes q[:1] … q[:n]","sort each list by (-score, query) and keep k","suggest is index.get(prefix.lower(), [])"],"Sorting by score alone: ties come out in arbitrary insertion order, and suggestions flicker between rebuilds."]});

P({id:"xd32",tp:"sysd",c:"hld.dropbox",t:"Chunked, deduplicated uploads with conflict detection (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`A file sync server stores chunks by content hash and file versions as chunk lists. <code>Server(size)</code> splits uploaded bytes into chunks of <code>size</code> bytes, named by the first 8 hex digits of their SHA-256. <code>upload(path, base, data)</code> succeeds only if <code>base</code> equals the file's current version (0 for a new file): it stores the chunks it doesn't already have (from any file), saves version + 1 with the chunk list, and returns <code>("ok", new_version, chunks_sent)</code>. Otherwise it changes nothing and returns <code>("conflict", current_version, 0)</code>. <code>download(path)</code> rebuilds the latest version's bytes. The code has three bugs. Fix them.`,
sig:"Server(size) with upload(path, base, data) and download(path)",
st:R`import hashlib

def chunk_hashes(data, size):
    return [hashlib.sha256(data[i:i + size]).hexdigest()[:8] for i in range(0, len(data), size)]

class Server:
    def __init__(self, size=4):
        self.size, self.blobs, self.files = size, {}, {}   # files: path -> (version, hashes)

    def upload(self, path, base, data):
        version = self.files.get(path, (0, []))[0]
        if base > version:
            return ("conflict", version, 0)
        hashes, sent = chunk_hashes(data, self.size), 0
        for i, h in enumerate(hashes):
            if h not in self.blobs:
                self.blobs[h] = data[i:i + self.size]
                sent += 1
        self.files[path] = (version + 1, hashes)
        return ("ok", version + 1, sent)

    def download(self, path):
        version, hashes = self.files[path]
        return b"".join(self.blobs[h] for h in sorted(hashes))`,
setup:R`def demo():
    s = Server(4)
    r1 = s.upload("a.txt", 0, b"hello world!")
    r2 = s.upload("a.txt", 1, b"hello WORLD!")
    r3 = s.upload("a.txt", 1, b"offline edit")
    return r1, r2, r3, s.download("a.txt")

def two_files():
    s = Server(4)
    s.upload("a", 0, b"same data")
    return s.upload("b", 0, b"same data!!"), s.download("b")`,
T:[["demo()[:2]","(('ok', 1, 3), ('ok', 2, 2))"],["demo()[2]","('conflict', 2, 0)"],["demo()[3]","b'hello WORLD!'"],["two_files()","(('ok', 1, 1), b'same data!!')"],["Server(4).upload('x', 0, b'abcdabcd')","('ok', 1, 1)"],["Server(4).upload('x', 1, b'abc')","('conflict', 0, 0)"]],
h:["Which base versions should be accepted?","Where does chunk number i start in the data?","In what order must chunks be joined?"],
sol:R`import hashlib

def chunk_hashes(data, size):
    return [hashlib.sha256(data[i:i + size]).hexdigest()[:8] for i in range(0, len(data), size)]

class Server:
    def __init__(self, size=4):
        self.size, self.blobs, self.files = size, {}, {}   # files: path -> (version, hashes)

    def upload(self, path, base, data):
        version = self.files.get(path, (0, []))[0]
        if base != version:
            return ("conflict", version, 0)
        hashes, sent = chunk_hashes(data, self.size), 0
        for i, h in enumerate(hashes):
            if h not in self.blobs:
                self.blobs[h] = data[i * self.size:(i + 1) * self.size]
                sent += 1
        self.files[path] = (version + 1, hashes)
        return ("ok", version + 1, sent)

    def download(self, path):
        version, hashes = self.files[path]
        return b"".join(self.blobs[h] for h in hashes)`,
why:`Three classic sync bugs: accepting a stale base version (lost updates instead of a conflicted copy), storing the wrong bytes under a hash (silent corruption that only shows on download), and treating a chunk list as a set (order is the file). Dedup makes the second upload send 2 chunks instead of 3, and a different file that shares content sends only its new chunk.`,
w:["Upload the whole file each time and keep the latest.","Content-addressed chunks plus versioned chunk lists, with optimistic concurrency on the version.",["reject unless base == current version","hash each chunk; store only unknown hashes, with the right byte range","save (version + 1, hashes) in file order","download joins the chunks in list order"],"Comparing with > or < instead of !=: a device editing an old version silently overwrites newer work."]});

P({id:"xd33",tp:"sysd",c:"hld.ticketmaster",t:"Seat holds that expire (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>Venue(seats, ttl)</code> sells seats with holds. <code>hold(seats, now)</code> is all-or-nothing: if every requested seat is free it holds them until <code>now + ttl</code> and returns a hold id (1, 2, …), otherwise it holds nothing and returns <code>None</code>. <code>confirm(hold_id, now)</code> sells the held seats and returns <code>True</code> if the hold still exists, else <code>False</code>. A hold expires at its expiry time: from then on its seats are free again (every method first calls <code>release(now)</code>). <code>available(now)</code> is the sorted list of free seats. Time never goes backwards. Fill the blanks.`,
sig:"Venue(seats, ttl) with hold(seats, now), confirm(hold_id, now), available(now)",
st:R`class Venue:
    def __init__(self, seats, ttl):
        self.free, self.ttl = set(seats), ttl
        self.holds, self.sold, self.next_id = {}, set(), 1   # hold id -> (seats, expires)

    def release(self, now):
        for hid in [h for h, (_, exp) in self.holds.items() if exp <= now]:
            seats, _ = self.holds.pop(hid)
            self.free |= seats

    def hold(self, seats, now):
        self.release(now)
        seats = set(seats)
        if not seats <= self.___:
            return None
        self.free -= seats
        hid, self.next_id = self.next_id, self.next_id + 1
        self.holds[hid] = (seats, now + ___)
        return hid

    def confirm(self, hid, now):
        self.release(now)
        if hid not in self.___:
            return False
        seats, _ = self.holds.pop(hid)
        self.sold |= ___
        return True

    def available(self, now):
        self.release(now)
        return sorted(self.free)`,
setup:R`def run(steps, seats=("A1", "A2", "A3"), ttl=600):
    v = Venue(seats, ttl)
    return [getattr(v, name)(*args) for name, args in steps]`,
T:[["run([('hold', (['A1', 'A2'], 0)), ('hold', (['A2', 'A3'], 10)), ('hold', (['A3'], 20)), ('available', (30,))])","[1, None, 2, []]"],["run([('hold', (['A1'], 0)), ('available', (599,)), ('available', (600,)), ('hold', (['A1'], 600))])","[1, ['A2', 'A3'], ['A1', 'A2', 'A3'], 2]"],["run([('hold', (['A1'], 0)), ('confirm', (1, 599)), ('hold', (['A2'], 100)), ('confirm', (2, 700)), ('confirm', (1, 700)), ('available', (700,))])","[1, True, 2, False, False, ['A2', 'A3']]"],["run([('hold', (['A1', 'A2'], 0)), ('confirm', (1, 10)), ('available', (5000,)), ('hold', (['A1'], 5000))])","[1, True, ['A3'], None]"],["run([('hold', (['Z9'], 0)), ('hold', (['A1', 'Z9'], 0)), ('available', (1,))])","[None, None, ['A1', 'A2', 'A3']]"]],
h:["Which seats can be held?","When does the hold expire?","Which seats become sold?"],
sol:R`class Venue:
    def __init__(self, seats, ttl):
        self.free, self.ttl = set(seats), ttl
        self.holds, self.sold, self.next_id = {}, set(), 1   # hold id -> (seats, expires)

    def release(self, now):
        for hid in [h for h, (_, exp) in self.holds.items() if exp <= now]:
            seats, _ = self.holds.pop(hid)
            self.free |= seats

    def hold(self, seats, now):
        self.release(now)
        seats = set(seats)
        if not seats <= self.free:
            return None
        self.free -= seats
        hid, self.next_id = self.next_id, self.next_id + 1
        self.holds[hid] = (seats, now + self.ttl)
        return hid

    def confirm(self, hid, now):
        self.release(now)
        if hid not in self.holds:
            return False
        seats, _ = self.holds.pop(hid)
        self.sold |= seats
        return True

    def available(self, now):
        self.release(now)
        return sorted(self.free)`,
why:`This is the seat lifecycle of every ticketing system. The subset check plus removal is the in-memory version of an atomic conditional update; in a database it's one UPDATE ... WHERE status = 'free' per seat inside a transaction. Expiry on read (release before every operation) means no background job is needed for correctness.`,
w:["Mark seats sold as soon as someone clicks.","free → held (with expiry) → sold, all-or-nothing, releasing expired holds first.",["release expired holds back to free","hold only if the seats are a subset of free; record (seats, now + ttl)","confirm only a live hold; move its seats to sold","available lists the free seats after releasing"],"Confirming without checking expiry: a late payment wins seats that were already released and held by someone else."]});

P({id:"xd34",tp:"sysd",c:"hld.payment",t:"Idempotent payments on a double-entry ledger (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>Payments(fee_pct=3)</code> takes card payments. <code>pay(key, customer, merchant, cents)</code> is idempotent: a repeated key returns the stored result (<code>"pay_" + key</code>) without touching the ledger. Amounts must be positive integer cents, otherwise <code>ValueError</code>. A payment writes three ledger entries <code>(key, account, cents)</code>: the customer −cents, the merchant +(cents − fee) and <code>"fees"</code> +fee, where fee = cents × fee_pct // 100 (integer cents, rounded down). <code>balance(account)</code> sums an account's entries and <code>check()</code> is <code>True</code> when all entries sum to zero. The code has three bugs. Fix them.`,
sig:"Payments(fee_pct=3) with pay(key, customer, merchant, cents), balance(account), check()",
st:R`class Payments:
    def __init__(self, fee_pct=3):
        self.fee_pct, self.results, self.ledger = fee_pct, {}, []

    def pay(self, key, customer, merchant, cents):
        if key in self.results:
            return self.results[key]
        if not isinstance(cents, int) or cents <= 0:
            raise ValueError("amount must be positive integer cents")
        fee = cents * self.fee_pct / 100
        self.ledger += [(key, customer, -cents), (key, merchant, cents), (key, "fees", fee)]
        self.results[customer] = "pay_" + key
        return "pay_" + key

    def balance(self, account):
        return sum(c for _, a, c in self.ledger if a == account)

    def check(self):
        return sum(c for _, _, c in self.ledger) == 0`,
setup:R`def run():
    p = Payments()
    a = p.pay("k1", "ana", "shop", 999)
    b = p.pay("k1", "ana", "shop", 999)
    c = p.pay("k2", "ana", "shop", 2000)
    return a, b, c, p.balance("ana"), p.balance("shop"), p.balance("fees"), p.check()

def retries():
    p = Payments()
    for _ in range(3):
        p.pay("k", "ana", "shop", 100)
    return len(p.ledger), p.balance("ana")

def bad(cents):
    try:
        Payments().pay("z", "ana", "shop", cents)
        return "accepted"
    except ValueError:
        return "rejected"`,
T:[["run()[:3]","('pay_k1', 'pay_k1', 'pay_k2')"],["run()[3:6]","(-2999, 2910, 89)"],["run()[6]","True"],["retries()","(3, -100)"],["[bad(0), bad(1.5), bad(-5), bad(1)]","['rejected', 'rejected', 'rejected', 'accepted']"],["(lambda p: (p.pay('x', 'a', 'm', 55), p.balance('m'), p.balance('fees')))(Payments(fee_pct=10))","('pay_x', 50, 5)"]],
h:["What type does the fee have?","Do the three entries sum to zero?","Under which key is the result remembered?"],
sol:R`class Payments:
    def __init__(self, fee_pct=3):
        self.fee_pct, self.results, self.ledger = fee_pct, {}, []

    def pay(self, key, customer, merchant, cents):
        if key in self.results:
            return self.results[key]
        if not isinstance(cents, int) or cents <= 0:
            raise ValueError("amount must be positive integer cents")
        fee = cents * self.fee_pct // 100
        self.ledger += [(key, customer, -cents), (key, merchant, cents - fee), (key, "fees", fee)]
        self.results[key] = "pay_" + key
        return "pay_" + key

    def balance(self, account):
        return sum(c for _, a, c in self.ledger if a == account)

    def check(self):
        return sum(c for _, _, c in self.ledger) == 0`,
why:`Each bug is a real production incident: float fees that drift away from the bank's numbers, a ledger that creates money (check() catches it), and an idempotency table keyed by the wrong field, so a client retrying after a timeout charges the customer three times.`,
w:["Charge on every request and keep a running balance.","Idempotency table keyed by the request key, plus balanced integer ledger entries.",["return the stored result for a known key","validate positive integer cents","fee = cents * pct // 100; entries −cents, +(cents − fee), +fee","store the result under the key"],"Recording the result under anything other than the idempotency key: every retry looks new."]});

P({id:"xd35",tp:"sysd",c:"hld.leaderboard",t:"Trending top-K over a sliding window (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>Trending(window)</code> counts views in one-minute buckets. <code>add(item, minute, n=1)</code> adds n views to that minute's bucket. <code>top(k, now)</code> returns the k items with the most views in the last <code>window</code> minutes, meaning minutes in <code>(now - window, now]</code>, as <code>(item, count)</code> pairs by count descending, ties alphabetical. Buckets older than the window are deleted for good (time never goes backwards), and buckets after <code>now</code> are ignored. Fill the blanks.`,
sig:"Trending(window) with add(item, minute, n=1), top(k, now)",
st:R`from collections import Counter

class Trending:
    def __init__(self, window):
        self.window = window          # minutes kept
        self.buckets = {}             # minute -> Counter

    def add(self, item, minute, n=1):
        self.buckets.setdefault(minute, Counter())[item] += ___

    def top(self, k, now):
        for m in [m for m in self.buckets if m <= now - self.___]:
            del self.buckets[m]
        total = Counter()
        for m, c in self.buckets.items():
            if m <= now:
                total.___(c)
        return sorted(total.items(), key=lambda kv: (-kv[1], ___))[:k]`,
setup:R`def feed(events, window=3):
    t = Trending(window)
    for item, minute, n in events:
        t.add(item, minute, n)
    return t

EV = [("a", 0, 5), ("b", 0, 1), ("b", 1, 4), ("c", 2, 3), ("a", 2, 1), ("b", 3, 2), ("c", 3, 4)]`,
T:[["feed(EV).top(2, 3)","[('c', 7), ('b', 6)]"],["feed(EV).top(3, 2)","[('a', 6), ('b', 5), ('c', 3)]"],["feed(EV, window=10).top(2, 3)","[('b', 7), ('c', 7)]"],["feed(EV).top(5, 100)","[]"],["feed([('x', 5, 1), ('y', 5, 1)], 1).top(5, 5)","[('x', 1), ('y', 1)]"]],
h:["How many views does add record?","Which buckets have left the window?","How do you add one Counter into another?"],
sol:R`from collections import Counter

class Trending:
    def __init__(self, window):
        self.window = window          # minutes kept
        self.buckets = {}             # minute -> Counter

    def add(self, item, minute, n=1):
        self.buckets.setdefault(minute, Counter())[item] += n

    def top(self, k, now):
        for m in [m for m in self.buckets if m <= now - self.window]:
            del self.buckets[m]
        total = Counter()
        for m, c in self.buckets.items():
            if m <= now:
                total.update(c)
        return sorted(total.items(), key=lambda kv: (-kv[1], kv[0]))[:k]`,
why:`"Most viewed in the last hour" is computed exactly like this, only partitioned by item across many machines: per-minute buckets make expiry cheap (drop a whole bucket), and the final answer merges live buckets and keeps the top k. In the sample, a's early burst leaves the 3-minute window and c takes the lead.`,
w:["Keep one total per item forever.","Per-minute buckets, drop expired ones, merge live ones, sort by (-count, item).",["add n to the minute's Counter","delete buckets with m <= now - window","sum the buckets with m <= now","sort by (-count, item) and keep k"],"Forgetting the window: the all-time leader stays on top long after everyone stopped watching it."]});

// ---------- constraints for the lessons' older problems, continued ----------
// hld.typeahead
PX("lh19",{cons:["0 ≤ len(times) ≤ 10⁵; 1 ≤ wait"]});
// hld.ticketmaster
PX("sd49",{cons:["0 ≤ len(arrivals) ≤ 10⁵; 1 ≤ rate"]});

// ---------- exercises, continued ----------
P({id:"xd36",tp:"sysd",c:"hld.ratelimiter",t:"A sliding-window limiter on a shared Redis (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`Gateways share a tiny Redis. <code>get(key, now)</code> returns a counter (0 if missing or expired) and <code>incr(key, now, ttl)</code> adds 1 and returns the new value; a key created by <code>incr</code> expires <code>ttl</code> seconds after creation, and a key is expired once <code>now &gt;= expires_at</code>. <code>allow(r, user, now, limit, window)</code> is a sliding-window counter: with <code>cur = now // window</code>, it estimates <code>prev × (1 − elapsed fraction of the current window) + count</code>, rejects when the estimate is already at the limit, and otherwise increments the current window's key (kept for <code>2 × window</code>, so it can serve as the next window's "previous") and allows. The code has three bugs. Fix them.`,
sig:"Redis() with get/incr; allow(r, user, now, limit, window)",
st:R`class Redis:
    def __init__(self):
        self.data = {}                      # key -> [value, expires_at]

    def _live(self, key, now):
        e = self.data.get(key)
        if e and now > e[1]:
            del self.data[key]
            return None
        return e

    def get(self, key, now):
        e = self._live(key, now)
        return e[0] if e else 0

    def incr(self, key, now, ttl):
        e = self._live(key, now)
        if e is None:
            e = self.data[key] = [0, now + ttl]
        e[0] += 1
        return e[0]

def allow(r, user, now, limit, window):
    cur = now // window
    prev = r.get("%s:%d" % (user, cur - 1), now)
    count = r.get("%s:%d" % (user, cur), now)
    weight = (now % window) / window
    if prev * weight + count >= limit:
        return False
    r.incr("%s:%d" % (user, cur), now, window)
    return True`,
setup:R`def run(times, limit=4, window=10, users=None):
    r = Redis()
    users = users or ["u"] * len(times)
    return [allow(r, u, t, limit, window) for u, t in zip(users, times)]

def expiry():
    r = Redis()
    r.incr("k", 0, 5)
    return r.get("k", 4), r.get("k", 5)`,
T:[["run([0, 1, 2, 3, 4, 5])","[True, True, True, True, False, False]"],["run([0, 1, 2, 3, 10, 11, 12, 15, 19])","[True, True, True, True, False, True, False, True, True]"],["run([0, 1, 2, 3, 25, 26, 27, 28, 29])","[True, True, True, True, True, True, True, True, False]"],["expiry()","(1, 0)"],["run([0, 0, 0, 0, 0, 0], limit=2, users=['a', 'b', 'a', 'b', 'a', 'b'])","[True, True, True, True, False, False]"]],
h:["When exactly does a key expire?","How much of the previous window still counts at the start of a new one?","How long must a window's counter live?"],
sol:R`class Redis:
    def __init__(self):
        self.data = {}                      # key -> [value, expires_at]

    def _live(self, key, now):
        e = self.data.get(key)
        if e and now >= e[1]:
            del self.data[key]
            return None
        return e

    def get(self, key, now):
        e = self._live(key, now)
        return e[0] if e else 0

    def incr(self, key, now, ttl):
        e = self._live(key, now)
        if e is None:
            e = self.data[key] = [0, now + ttl]
        e[0] += 1
        return e[0]

def allow(r, user, now, limit, window):
    cur = now // window
    prev = r.get("%s:%d" % (user, cur - 1), now)
    count = r.get("%s:%d" % (user, cur), now)
    weight = 1 - (now % window) / window
    if prev * weight + count >= limit:
        return False
    r.incr("%s:%d" % (user, cur), now, 2 * window)
    return True`,
why:`This is the algorithm many API gateways run against Redis (as a Lua script, so it's atomic). Each bug lets traffic through that should be stopped: a key that lives a moment too long or a previous window that vanishes or is weighted backwards turns "4 per 10 seconds" into bursts of 8 at every boundary.`,
w:["Count per server, reset every window.","Two shared fixed-window counters, the previous one weighted by its overlap with the sliding window.",["a key is gone once now >= expires_at","estimate = prev × (1 − elapsed/window) + count","reject if the estimate is already at the limit","increment the current key with a TTL of 2 × window"],"A TTL of one window: the counter disappears just when the next window needs it as \"previous\", so every boundary allows a fresh burst."]});

P({id:"xd37",tp:"sysd",c:"hld.llmapp",t:"Build an LLM prompt within a token budget (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>build(system, history, docs, question, budget, reserve)</code> assembles the messages for one model call. A message costs <code>tokens(text)</code> = its word count + 4. The usable limit is <code>budget - reserve</code> (the reserve is room for the reply). The system prompt and the question are always included; if they alone exceed the limit, return <code>None</code>. Then retrieved documents are added in order (most relevant first), skipping any that would push the running total above half the limit (<code>limit // 2</code>). Then history turns are added from newest to oldest until the next one would exceed the limit. Return <code>(messages, used)</code> where messages are system, chosen docs, kept turns in their original order, then the question. Fill the blanks.`,
sig:"build(system, history, docs, question, budget, reserve)",
st:R`def tokens(text):
    return len(text.split()) + 4          # words plus per-message overhead

def build(system, history, docs, question, budget, reserve):
    limit = budget - reserve
    used = tokens(system) + tokens(question)
    if used > limit:
        return None
    picked = []
    for d in docs:                        # most relevant first, at most half the room
        if used + tokens(d) <= limit // ___:
            picked.append(d)
            used += tokens(d)
    turns = []
    for msg in ___(history):              # newest first
        if used + tokens(msg) > limit:
            ___
        turns.insert(0, msg)
        used += tokens(msg)
    return [system] + picked + turns + [question], ___`,
setup:R`SYS = "You are a helpful support assistant"
HIST = ["my order is late", "which order number", "it is order 1234", "let me check that", "any news yet"]
DOCS = ["shipping takes five to seven days", "refunds are possible within thirty days of delivery for unused items", "orders can be tracked online"]
Q = "can I get a refund"`,
T:[["build(SYS, HIST, DOCS, Q, 60, 10)","(['You are a helpful support assistant', 'which order number', 'it is order 1234', 'let me check that', 'any news yet', 'can I get a refund'], 49)"],["build(SYS, HIST, DOCS, Q, 100, 10)[0][:3]","['You are a helpful support assistant', 'shipping takes five to seven days', 'refunds are possible within thirty days of delivery for unused items']"],["build(SYS, HIST, [], Q, 40, 10)","(['You are a helpful support assistant', 'any news yet', 'can I get a refund'], 26)"],["build(SYS, [], DOCS, Q, 20, 5)","None"],["len(build(SYS, HIST, DOCS, Q, 1000, 100)[0])","10"]],
h:["What share of the limit may documents use?","Which end of the history is most important?","What happens when the next turn doesn't fit?"],
sol:R`def tokens(text):
    return len(text.split()) + 4          # words plus per-message overhead

def build(system, history, docs, question, budget, reserve):
    limit = budget - reserve
    used = tokens(system) + tokens(question)
    if used > limit:
        return None
    picked = []
    for d in docs:                        # most relevant first, at most half the room
        if used + tokens(d) <= limit // 2:
            picked.append(d)
            used += tokens(d)
    turns = []
    for msg in reversed(history):         # newest first
        if used + tokens(msg) > limit:
            break
        turns.insert(0, msg)
        used += tokens(msg)
    return [system] + picked + turns + [question], used`,
why:`Every chat product runs a builder like this on each turn: the newest turns carry the conversation, documents ground the answer, and a reserve keeps the reply from being cut off. Real systems count tokens with the model's tokenizer and replace dropped turns with a summary, but the budgeting logic is the same.`,
w:["Send the whole history and every document until the API rejects it.","Fixed parts first, documents up to half the limit, then the newest turns until full.",["limit = budget − reserve; required parts must fit or return None","add documents in order while the total stays ≤ limit // 2, skipping ones that don't fit","walk history newest first, stop at the first turn that doesn't fit","return messages in order and the tokens used"],"Skipping a long turn and continuing with older ones: the model then sees a conversation with a hole in it."]});

P({id:"xd38",tp:"sysd",c:"hld.geo",t:"A grid index for moving drivers (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>Grid(size)</code> indexes moving objects in square cells of side <code>size</code>; a point (x, y) is in cell <code>(floor(x / size), floor(y / size))</code>, which also works for negative coordinates. <code>update(obj, x, y)</code> records a new position, removing the object from its old cell first. <code>nearby(x, y, radius, k)</code> searches every cell within <code>ceil(radius / size)</code> cells of the query's cell (in both directions, inclusive) and returns up to k objects whose straight-line distance is at most <code>radius</code>, nearest first, ties by id. Fill the blanks.`,
sig:"Grid(size) with update(obj, x, y), nearby(x, y, radius, k)",
st:R`import math

class Grid:
    def __init__(self, size):
        self.size, self.cells, self.pos = size, {}, {}

    def cell(self, x, y):
        return (math.___(x / self.size), math.___(y / self.size))

    def update(self, obj, x, y):
        if obj in self.pos:
            self.cells[self.cell(*self.pos[obj])].___(obj)
        self.pos[obj] = (x, y)
        self.cells.setdefault(self.cell(x, y), set()).add(obj)

    def nearby(self, x, y, radius, k):
        cx, cy = self.cell(x, y)
        r = math.ceil(radius / self.size)
        found = []
        for i in range(cx - r, cx + r ___):
            for j in range(cy - r, cy + r ___):
                for d in self.cells.get((i, j), ()):
                    dist = math.dist((x, y), self.pos[d])
                    if dist ___ radius:
                        found.append((dist, d))
        return [d for _, d in sorted(found)[:k]]`,
setup:R`def city(moves=()):
    g = Grid(10)
    for d, x, y in [("d1", 1, 1), ("d2", 9, 9), ("d3", 11, 2), ("d4", 30, 30), ("d5", -3, 4)] + list(moves):
        g.update(d, x, y)
    return g`,
T:[["city().nearby(8, 8, 10, 5)","['d2', 'd3', 'd1']"],["city().nearby(8, 8, 10, 1)","['d2']"],["city([('d2', 50, 50)]).nearby(8, 8, 10, 5)","['d3', 'd1']"],["city().nearby(0, 0, 5, 5)","['d1', 'd5']"],["city().nearby(30, 25, 5, 5)","['d4']"],["city([('d4', 1, 2)]).nearby(15, 15, 25, 9)","['d2', 'd3', 'd4', 'd1', 'd5']"]],
h:["Which rounding puts -3 in cell -1?","How do you remove an item from a set without an error?","Is the last cell of the range included, and is a point exactly at the radius?"],
sol:R`import math

class Grid:
    def __init__(self, size):
        self.size, self.cells, self.pos = size, {}, {}

    def cell(self, x, y):
        return (math.floor(x / self.size), math.floor(y / self.size))

    def update(self, obj, x, y):
        if obj in self.pos:
            self.cells[self.cell(*self.pos[obj])].discard(obj)
        self.pos[obj] = (x, y)
        self.cells.setdefault(self.cell(x, y), set()).add(obj)

    def nearby(self, x, y, radius, k):
        cx, cy = self.cell(x, y)
        r = math.ceil(radius / self.size)
        found = []
        for i in range(cx - r, cx + r + 1):
            for j in range(cy - r, cy + r + 1):
                for d in self.cells.get((i, j), ()):
                    dist = math.dist((x, y), self.pos[d])
                    if dist <= radius:
                        found.append((dist, d))
        return [d for _, d in sorted(found)[:k]]`,
why:`This is the in-memory index behind "drivers near me": updates are O(1) (move between two cells), and a query touches (2r + 1)² cells instead of every driver. Real systems use geohash, H3 or S2 cells and shard them by region, but the cell-plus-neighbours search and the exact distance filter are the same.`,
w:["Measure the distance to every driver on every query.","Cells keyed by floor(coordinate / size); query the block of cells covering the radius, then filter by exact distance.",["cell = (floor(x / size), floor(y / size))","on update, discard from the old cell, then add to the new one","scan cells cx − r … cx + r and cy − r … cy + r inclusive","keep distances ≤ radius, sort by (distance, id), take k"],"Using int() for cells: -3 / 10 truncates to 0, so points just west of the origin land in the wrong cell and are missed."]});

P({id:"xd39",tp:"sysd",c:"hld.cqrs",t:"An event-sourced account with snapshots (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>Account(snapshot_every=3)</code> stores only events: <code>("deposited", amount)</code> and <code>("withdrew", amount)</code>. <code>balance(upto=None)</code> is the balance after the first <code>upto</code> events (all if None), computed from the latest snapshot at or before that point plus the events after it. <code>snaps</code> maps an event count to the balance after that many events (0 → 0 always). The commands <code>deposit(amount)</code> and <code>withdraw(amount)</code> return True when they record an event; a withdrawal is refused (False, nothing recorded) only if it exceeds the current balance. After every <code>snapshot_every</code>-th event a snapshot is saved. The code has three bugs. Fix them.`,
sig:"Account(snapshot_every=3) with deposit, withdraw, balance(upto=None)",
st:R`class Account:
    def __init__(self, snapshot_every=3):
        self.events, self.snaps, self.every = [], {0: 0}, snapshot_every

    def balance(self, upto=None):
        n = len(self.events) if upto is None else upto
        base = max(i for i in self.snaps if i <= n)
        b = self.snaps[base]
        for kind, amount in self.events[:n]:
            b += amount if kind == "deposited" else -amount
        return b

    def deposit(self, amount):
        self._record(("deposited", amount))
        return True

    def withdraw(self, amount):            # the command checks the rule, then records the fact
        if amount >= self.balance():
            return False
        self._record(("withdrew", amount))
        return True

    def _record(self, event):
        self.events.append(event)
        if len(self.events) % self.every == 0:
            self.snaps[len(self.events) - 1] = self.balance()`,
setup:R`def story():
    a = Account(3)
    ok = [a.deposit(100), a.withdraw(30), a.deposit(5), a.withdraw(75), a.withdraw(1), a.deposit(40), a.deposit(2)]
    return a, ok`,
T:[["story()[1]","[True, True, True, True, False, True, True]"],["story()[0].balance()","42"],["[story()[0].balance(n) for n in range(7)]","[0, 100, 70, 75, 0, 40, 42]"],["story()[0].snaps","{0: 0, 3: 75, 6: 42}"],["(lambda a: (a.deposit(10), a.withdraw(10), a.balance()))(Account(2))","(True, True, 0)"]],
h:["Which events still need replaying after the snapshot?","May a customer withdraw exactly their balance?","Under which event count should the snapshot be stored?"],
sol:R`class Account:
    def __init__(self, snapshot_every=3):
        self.events, self.snaps, self.every = [], {0: 0}, snapshot_every

    def balance(self, upto=None):
        n = len(self.events) if upto is None else upto
        base = max(i for i in self.snaps if i <= n)
        b = self.snaps[base]
        for kind, amount in self.events[base:n]:
            b += amount if kind == "deposited" else -amount
        return b

    def deposit(self, amount):
        self._record(("deposited", amount))
        return True

    def withdraw(self, amount):            # the command checks the rule, then records the fact
        if amount > self.balance():
            return False
        self._record(("withdrew", amount))
        return True

    def _record(self, event):
        self.events.append(event)
        if len(self.events) % self.every == 0:
            self.snaps[len(self.events)] = self.balance()`,
why:`Snapshots are pure optimisation, so the defining test is that balance(n) is identical with and without them, for every n. Two of the bugs break exactly that (double replay, a snapshot filed one event early); the third is a rule bug in the command. Because the log is the truth, fixing the code fixes every past balance too.`,
w:["Keep a balance column and overwrite it.","Append events; balance = latest snapshot at or before n plus the events after it.",["base = max snapshot index ≤ n; replay events[base:n]","withdraw refuses only amount > balance","append the event; every k-th event, snapshot under the new length","time travel: balance(n) for any n"],"Replaying the whole log on top of a snapshot: balances double after the first snapshot, but only once the log is long enough to have one."]});

// ---------- exercises, continued ----------
P({id:"xd40",tp:"sysd",c:"hld.metrics",t:"Latency histograms merged across servers (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Each server records request latency in a <code>Histogram(bounds)</code>: ascending bucket upper bounds in ms, a per-bucket count (not cumulative) and a total. <code>observe(ms)</code> adds 1 to the total and to the first bucket whose bound is at least ms; slower requests are counted only in the total. <code>merge(hists)</code> adds the histograms' totals and bucket counts into a new histogram with the same bounds. <code>quantile(h, q)</code> returns the bound of the first bucket at which the running count reaches <code>q × total</code>, or <code>None</code> if that happens only beyond the last bound. <code>good_ratio(h, slo_ms)</code> is the fraction of requests in buckets whose bound is at most slo_ms, rounded to 4 decimals. Fill the blanks.`,
sig:"Histogram(bounds); merge(hists); quantile(h, q); good_ratio(h, slo_ms)",
st:R`class Histogram:
    def __init__(self, bounds):
        self.bounds = list(bounds)              # bucket upper bounds in ms, ascending
        self.counts = [0] * len(self.bounds)    # observations per bucket (not cumulative)
        self.total = 0

    def observe(self, ms):
        self.total += 1
        for i, b in enumerate(self.bounds):
            if ms ___ b:
                self.counts[i] += 1
                return                          # slower than every bound: in the total only

def merge(hists):
    out = Histogram(hists[0].bounds)
    for h in hists:
        out.total += h.total
        for i, c in enumerate(h.counts):
            out.counts[i] += ___
    return out

def quantile(h, q):
    running = 0
    for b, c in zip(h.bounds, h.counts):
        running += c
        if running >= q * h.___:
            return b
    return None                                 # beyond the last bound

def good_ratio(h, slo_ms):
    good = sum(c for b, c in zip(h.bounds, h.counts) if b <= ___)
    return round(good / h.total, 4)`,
setup:R`BOUNDS = [50, 100, 250, 500, 1000]

def server(latencies):
    h = Histogram(BOUNDS)
    for ms in latencies:
        h.observe(ms)
    return h

A = server([20, 40, 60, 80, 90, 120, 300, 40, 45, 30])
B = server([700, 900, 2000, 1500, 80, 95, 450, 600, 990, 1200])`,
T:[["(A.counts, A.total)","([5, 3, 1, 1, 0], 10)"],["(merge([A, B]).counts, merge([A, B]).total)","([5, 5, 1, 2, 4], 20)"],["[quantile(A, 0.5), quantile(B, 0.5), quantile(merge([A, B]), 0.5)]","[50, 1000, 100]"],["[quantile(A, 0.99), quantile(B, 0.95)]","[500, None]"],["[good_ratio(A, 250), good_ratio(merge([A, B]), 250)]","[0.9, 0.55]"],["server([50, 100, 101]).counts","[1, 1, 1, 0, 0]"]],
h:["Does a request of exactly 100 ms belong in the 100 ms bucket?","What is added into each merged bucket?","What is the running count compared against?"],
sol:R`class Histogram:
    def __init__(self, bounds):
        self.bounds = list(bounds)              # bucket upper bounds in ms, ascending
        self.counts = [0] * len(self.bounds)    # observations per bucket (not cumulative)
        self.total = 0

    def observe(self, ms):
        self.total += 1
        for i, b in enumerate(self.bounds):
            if ms <= b:
                self.counts[i] += 1
                return                          # slower than every bound: in the total only

def merge(hists):
    out = Histogram(hists[0].bounds)
    for h in hists:
        out.total += h.total
        for i, c in enumerate(h.counts):
            out.counts[i] += c
    return out

def quantile(h, q):
    running = 0
    for b, c in zip(h.bounds, h.counts):
        running += c
        if running >= q * h.total:
            return b
    return None                                 # beyond the last bound

def good_ratio(h, slo_ms):
    good = sum(c for b, c in zip(h.bounds, h.counts) if b <= slo_ms)
    return round(good / h.total, 4)`,
why:`This is how Prometheus-style histograms work: each server exports bucket counts, the query layer sums them, and percentiles and SLO ratios come from the sum. A fast server and a slow server merged give a median that neither server's own median predicts, and a p95 beyond the last bucket shows up honestly as unknown.`,
w:["Each server reports its own p50 and p99, and the dashboard averages them.","Ship bucket counts, add them, read percentiles from the merged counts.",["observe: first bucket with ms <= bound, always add to total","merge: add totals and per-bucket counts","quantile: walk buckets with a running count until it reaches q × total","good ratio: requests in buckets within the SLO bound, over the total"],"Averaging per-server percentiles: the result corresponds to no real distribution and hides a slow server."]});

P({id:"xd41",tp:"sysd",c:"hld.bloom",t:"A Bloom filter sized for its error rate (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>size_for(n, fp)</code> sizes a Bloom filter for n items and false-positive rate fp: m = ceil(−n · ln(fp) / (ln 2)²) bits and k = max(1, round(m / n · ln 2)) hash functions. <code>Bloom(n, fp)</code> uses those sizes; an item's k positions come from SHA-256 of the item: h1 = the first 8 hex digits as an integer, h2 = the next 8, and position i = (h1 + i · h2) mod m. <code>add</code> sets the item's bits and <code>might_contain</code> returns True only if all of them are set. The code has three bugs. Fix them.`,
sig:"size_for(n, fp); Bloom(n, fp) with add(item), might_contain(item)",
st:R`import hashlib, math

def size_for(n, fp):
    m = math.ceil(-n * math.log(fp) / math.log(2))
    k = max(1, round(n / m * math.log(2)))
    return m, k

class Bloom:
    def __init__(self, n, fp):
        self.m, self.k = size_for(n, fp)
        self.bits = bytearray(self.m)

    def positions(self, item):
        d = hashlib.sha256(item.encode()).hexdigest()
        h1, h2 = int(d[:8], 16), int(d[8:16], 16)
        return [(h1 + i * h2) % self.m for i in range(self.k)]

    def add(self, item):
        for p in self.positions(item):
            self.bits[p] = 1

    def might_contain(self, item):
        return any(self.bits[p] for p in self.positions(item))`,
setup:R`def trial(n=1000, fp=0.01):
    b = Bloom(n, fp)
    for i in range(n):
        b.add("user%d" % i)
    missed = sum(not b.might_contain("user%d" % i) for i in range(n))
    false_pos = sum(b.might_contain("other%d" % i) for i in range(n))
    return missed, false_pos`,
T:[["size_for(1000, 0.01)","(9586, 7)"],["size_for(1_000_000, 0.001)","(14377588, 10)"],["trial()","(0, 15)"],["trial(500, 0.1)","(0, 51)"],["(lambda b: (b.might_contain('x'), b.add('x'), b.might_contain('x')))(Bloom(10, 0.01))","(False, None, True)"]],
h:["Is the logarithm of 2 squared in the bit count?","Which way round is the bits-per-item ratio in k?","Must one set bit be enough, or all of them?"],
sol:R`import hashlib, math

def size_for(n, fp):
    m = math.ceil(-n * math.log(fp) / (math.log(2) ** 2))
    k = max(1, round(m / n * math.log(2)))
    return m, k

class Bloom:
    def __init__(self, n, fp):
        self.m, self.k = size_for(n, fp)
        self.bits = bytearray(self.m)

    def positions(self, item):
        d = hashlib.sha256(item.encode()).hexdigest()
        h1, h2 = int(d[:8], 16), int(d[8:16], 16)
        return [(h1 + i * h2) % self.m for i in range(self.k)]

    def add(self, item):
        for p in self.positions(item):
            self.bits[p] = 1

    def might_contain(self, item):
        return all(self.bits[p] for p in self.positions(item))`,
why:`Sized correctly, 1,000 items with a 1% target give about ten false positives in a thousand probes and never miss a real item. Each bug quietly ruins that: too few bits, a single hash instead of seven, or "any bit" logic that says "maybe" to nearly everything. Double hashing (h1 + i · h2) is the standard way to get k positions from one hash.`,
w:["Store every item exactly in a set.","m = −n ln p / (ln 2)², k = (m/n) ln 2, positions by double hashing, query with all().",["size the bit array from n and fp","choose k from bits per item","positions (h1 + i·h2) mod m","add sets all; might_contain requires all"],"Using any(): no false negatives, but nearly every unseen item looks present, so the filter saves nothing."]});

P({id:"xd42",tp:"sysd",c:"hld.scheduler",t:"Claim due jobs with leases and retry with backoff (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>JobStore(lease=30)</code> holds jobs with a run time. <code>claim(worker, now, limit=2)</code> returns the names of up to <code>limit</code> due jobs (run_at ≤ now, not done, and either unclaimed or with an expired lease, meaning <code>until &lt;= now</code>), earliest run_at first, ties by name; each claimed job gets holder = worker, until = now + lease, and one more attempt. <code>finish(job, worker, now, ok=True, base=10)</code> returns False if the worker no longer holds a live lease (someone else may be running it). Otherwise it marks the job done (ok) or reschedules it at <code>now + base × 2^(attempts − 1)</code> (failure), releases the claim and returns True. Fill the blanks.`,
sig:"JobStore(lease=30) with add(job, run_at), claim(worker, now, limit=2), finish(job, worker, now, ok=True, base=10)",
st:R`class JobStore:
    def __init__(self, lease=30):
        self.jobs, self.lease = {}, lease

    def add(self, job, run_at):
        self.jobs[job] = {"run_at": run_at, "holder": None, "until": 0, "attempts": 0, "done": False}

    def claim(self, worker, now, limit=2):
        due = sorted((j["run_at"], name) for name, j in self.jobs.items()
                     if not j["done"] and j["run_at"] <= now
                     and (j["holder"] is None or j["until"] ___ now))
        got = []
        for _, name in due[:___]:
            j = self.jobs[name]
            j["holder"], j["until"] = worker, now + self.___
            j["attempts"] += 1
            got.append(name)
        return got

    def finish(self, job, worker, now, ok=True, base=10):
        j = self.jobs[job]
        if j["holder"] != worker or now >= j["until"]:
            return False                         # lease lost: someone else may be running it
        if ok:
            j["done"] = True
        else:
            j["run_at"] = now + base * 2 ** (j["attempts"] - ___)
        j["holder"] = None
        return True`,
setup:R`def store():
    s = JobStore(lease=30)
    for name, t in [("report", 0), ("email", 5), ("backup", 5), ("later", 100)]:
        s.add(name, t)
    return s

def crash_story():
    s = store()
    a = s.claim("w1", 10)                  # w1 takes two jobs, then crashes
    b = s.claim("w2", 20)                  # w2 gets what's left that is due
    c = s.claim("w2", 40)                  # w1's leases have expired
    d = s.finish("backup", "w1", 45)       # w1 comes back too late
    return a, b, c, d

def retry_story():
    s = store()
    s.claim("w1", 0)
    r1 = s.finish("report", "w1", 1, ok=False)
    t1 = s.jobs["report"]["run_at"]
    s.claim("w1", t1, limit=9)
    s.finish("report", "w1", t1 + 1, ok=False)
    return r1, t1, s.jobs["report"]["run_at"], s.jobs["report"]["attempts"]`,
T:[["store().claim('w1', 5)","['report', 'backup']"],["store().claim('w1', 5, limit=5)","['report', 'backup', 'email']"],["crash_story()","(['report', 'backup'], ['email'], ['report', 'backup'], False)"],["retry_story()","(True, 11, 32, 2)"],["(lambda s: (s.claim('w1', 0), s.finish('report', 'w1', 5), s.claim('w2', 200, limit=9)))(store())","(['report'], True, ['backup', 'email', 'later'])"]],
h:["When has a lease expired?","How many due jobs may one claim take?","Which attempt waits exactly base seconds?"],
sol:R`class JobStore:
    def __init__(self, lease=30):
        self.jobs, self.lease = {}, lease

    def add(self, job, run_at):
        self.jobs[job] = {"run_at": run_at, "holder": None, "until": 0, "attempts": 0, "done": False}

    def claim(self, worker, now, limit=2):
        due = sorted((j["run_at"], name) for name, j in self.jobs.items()
                     if not j["done"] and j["run_at"] <= now
                     and (j["holder"] is None or j["until"] <= now))
        got = []
        for _, name in due[:limit]:
            j = self.jobs[name]
            j["holder"], j["until"] = worker, now + self.lease
            j["attempts"] += 1
            got.append(name)
        return got

    def finish(self, job, worker, now, ok=True, base=10):
        j = self.jobs[job]
        if j["holder"] != worker or now >= j["until"]:
            return False                         # lease lost: someone else may be running it
        if ok:
            j["done"] = True
        else:
            j["run_at"] = now + base * 2 ** (j["attempts"] - 1)
        j["holder"] = None
        return True`,
why:`This is the core loop of database-backed schedulers: claim due rows with a lease (in SQL, an UPDATE … WHERE or SELECT … FOR UPDATE SKIP LOCKED), recover crashed work when leases lapse, refuse late completions from workers that lost their lease, and back off failures exponentially. In the crash story nothing is lost and nothing is reported done twice.`,
w:["One cron server runs everything; if it dies, jobs wait.","Due jobs claimed with expiring leases; completions only from the lease holder; failures rescheduled with backoff.",["due = run_at <= now, not done, unclaimed or until <= now","take up to limit, earliest first; set holder, until = now + lease, attempts + 1","finish: refuse if not the holder or the lease has expired","done on success; else run_at = now + base × 2^(attempts − 1); release"],"Accepting a completion after the lease expired: another worker may already be running the job, and both report it done."]});

P({id:"xd43",tp:"sysd",c:"hld.docs",t:"An OT session server for inserts and deletes (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A document's session server orders operations: <code>("ins", pos, text)</code> inserts text before position pos and <code>("del", pos, "")</code> deletes the single character at pos. <code>receive(op, version)</code> gets an operation made on the first <code>version</code> operations of the log; it is transformed against every later log operation, then appended and applied, and the new log length is returned. <code>transform(op, past)</code> rewrites op to apply after past: an insert by past at or before op's position shifts op right by its length (the earlier-sequenced insert wins ties); a delete by past before op's position shifts op left by 1; if past already deleted the very character op wants to delete, op becomes <code>None</code> and is dropped (receive then returns the log length unchanged). Fill the blanks.`,
sig:"apply(text, op); transform(op, past); Server(text).receive(op, version)",
st:R`def apply(text, op):
    kind, pos, arg = op
    return text[:pos] + arg + text[pos:] if kind == "ins" else text[:pos] + text[pos + 1:]

def transform(op, past):
    kind, pos, arg = op
    pkind, ppos, parg = past
    if pkind == "ins":
        if ppos ___ pos:                      # an earlier insert at or before us
            return (kind, pos + len(___), arg)
        return op
    if ppos < pos:                            # an earlier character was deleted
        return (kind, pos - 1, arg)
    if ppos == pos and kind == "del":
        return ___                            # that character is already gone
    return op

class Server:
    def __init__(self, text):
        self.text, self.log = text, []

    def receive(self, op, version):
        for past in self.log[___:]:           # operations the client hadn't seen
            op = transform(op, past)
            if op is None:
                return len(self.log)
        self.log.append(op)
        self.text = apply(self.text, op)
        return len(self.log)`,
setup:R`def session(ops, text="abcdef"):
    s = Server(text)
    versions = [s.receive(op, v) for op, v in ops]
    return s.text, versions`,
T:[["session([(('ins', 4, 'X'), 0), (('del', 1, ''), 0)])","('acdXef', [1, 2])"],["session([(('del', 1, ''), 0), (('ins', 4, 'X'), 0)])","('acdXef', [1, 2])"],["session([(('ins', 2, 'AB'), 0), (('ins', 2, 'Z'), 0)])","('abABZcdef', [1, 2])"],["session([(('del', 3, ''), 0), (('del', 3, ''), 0)])","('abcef', [1, 1])"],["session([(('ins', 0, '>'), 0), (('del', 5, ''), 0), (('ins', 6, '!'), 1)])","('>abcde!', [1, 2, 3])"],["transform(('ins', 1, 'q'), ('ins', 4, 'xyz'))","('ins', 1, 'q')"]],
h:["Does an earlier insert exactly at our position push us right?","By how much does an insert shift later positions?","Which log entries has the client not seen yet?"],
sol:R`def apply(text, op):
    kind, pos, arg = op
    return text[:pos] + arg + text[pos:] if kind == "ins" else text[:pos] + text[pos + 1:]

def transform(op, past):
    kind, pos, arg = op
    pkind, ppos, parg = past
    if pkind == "ins":
        if ppos <= pos:                       # an earlier insert at or before us
            return (kind, pos + len(parg), arg)
        return op
    if ppos < pos:                            # an earlier character was deleted
        return (kind, pos - 1, arg)
    if ppos == pos and kind == "del":
        return None                           # that character is already gone
    return op

class Server:
    def __init__(self, text):
        self.text, self.log = text, []

    def receive(self, op, version):
        for past in self.log[version:]:       # operations the client hadn't seen
            op = transform(op, past)
            if op is None:
                return len(self.log)
        self.log.append(op)
        self.text = apply(self.text, op)
        return len(self.log)`,
why:`Whichever of Ana's insert and Ben's delete reaches the server first, the document ends up the same ("acdXef"), because the later one is transformed against the earlier. This is the server half of Google Docs-style OT; clients run the mirror image, transforming the operations they receive against their own unacknowledged edits.`,
w:["Apply every operation at the position its author saw.","Transform each incoming operation against the log entries after its base version, then apply and append.",["earlier insert at or before pos: pos += len(text)","earlier delete before pos: pos −= 1","same character deleted twice: drop the second","receive transforms against log[version:], appends and applies"],"Transforming against the operations the client had already seen (log[:version]): positions shift twice or not at all, and copies diverge."]});

// ---------- constraints for the lessons' older problems, continued ----------
// hld.metrics
PX("zh27",{cons:["0 ≤ len(points) ≤ 10⁵; 1 ≤ step"]});
}
