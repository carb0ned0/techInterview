// High-level system design, part 3: exercises xd31 onwards (fill the blanks / fix the bugs) and 3-level hints
// (what to know → how it connects → the plan) for the older problems of the remaining hld lessons.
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
hz:["Autocomplete is precomputed: an offline job scores queries from the logs (with time decay so recent searches count more) and stores, for every prefix, the best k queries. Serving is then one dictionary lookup.","The weight halves every <code>half_life</code> days. For a query of length n the prefixes are <code>q[:1]</code> … <code>q[:n]</code>. Sorting by <code>(-score, query)</code> ranks by score with alphabetical ties. A missing prefix returns an empty list.","Fill <code>half_life</code>, <code>i</code>, <code>q</code> and <code>[]</code>."],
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
hz:["Sync servers name chunks by content hash (so identical chunks are stored and sent once) and keep each file version as an ordered list of hashes. An upload must say which version it was based on; if the file has moved on since, it's a conflict, never a silent overwrite.","Only <code>base == version</code> is safe: an older base means someone else's edit would be lost. Chunk i covers bytes <code>i * size</code> to <code>(i + 1) * size</code>, not <code>i</code> to <code>i + size</code>. The chunk list is in file order, so join it as stored.","Use <code>if base != version</code>; store <code>data[i * self.size:(i + 1) * self.size]</code>; join <code>self.blobs[h] for h in hashes</code> without sorting."],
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
hz:["A booking system never sells a seat twice by moving it through free → held → sold, with every step checked against the current state. Holds carry an expiry time so abandoned checkouts give their seats back without anyone cleaning up.","A hold is possible only if the requested seats are a subset of the free set (all-or-nothing). It expires at now + ttl. Confirming needs a live hold (release has already removed expired ones), and its seats join the sold set, never the free set again.","Fill <code>free</code>, <code>self.ttl</code>, <code>holds</code> and <code>seats</code>."],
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
hz:["A payment service must be safe to retry (an idempotency key returns the first result instead of charging again) and must keep money exact (integer cents, double entry: every payment's entries sum to zero).","<code>/</code> produces a float fee such as 29.97; use <code>//</code>. The merchant must receive cents − fee, otherwise the entries add up to +fee instead of 0. The result must be stored under the idempotency key, the thing the next request is checked against.","Use <code>cents * self.fee_pct // 100</code>, credit <code>cents - fee</code> to the merchant, and store <code>self.results[key]</code>."],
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
hz:["Streaming top-K keeps counts in time buckets: adding a view touches one bucket, old buckets fall out of the window whole, and the answer merges the live buckets and takes the k largest.","<code>add</code> increments by n. A bucket at minute m is outside the window once <code>m &lt;= now - window</code>. <code>Counter.update(other)</code> adds counts. Sorting by <code>(-count, item)</code> gives the order with alphabetical ties.","Fill <code>n</code>, <code>window</code>, <code>update</code> and <code>kv[0]</code>."],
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

// ---------- hints for the lessons' older problems, continued ----------
// hld.typeahead
PX("sd46",{hz:[
"Autocomplete stores queries in a trie and caches the best K completions at every node, so a suggestion is a walk down the prefix with no search of the subtree. Each add must refresh the cache on every node along the query's path.",
"Keep a dict of total counts. In <code>add</code>, update the count, then walk from the root through each character, and at each node (root included) remove the query's old entry from <code>top</code>, add <code>(-count, query)</code>, sort and keep K. <code>suggest</code> walks the prefix and returns the first k queries of the node's cache.",
"Node shape <code>{\"kids\": {}, \"top\": []}</code>; entries <code>(-count, query)</code> sort by count descending then alphabetically; return <code>[]</code> when a child is missing."]});
PX("zh23",{hz:[
"Time decay makes suggestions follow what people search now: each search's weight halves every half_life days, so a search from today counts 1 and one from a week ago counts 0.5.",
"Lower-case the prefix once. For each search whose query starts with it (case-insensitively) and whose day is not in the future, add <code>0.5 ** ((now - day) / half_life)</code> to that query's score. Then sort by score descending, ties alphabetical, and keep k.",
"<code>score[q] = score.get(q, 0) + 0.5 ** ((now - day) / half_life)</code>; <code>sorted(score, key=lambda q: (-score[q], q))[:k]</code>."]});
PX("lh19",{cons:["0 ≤ len(times) ≤ 10⁵; 1 ≤ wait"],hz:[
"Debouncing waits for the user to pause: a request is sent wait ms after a keystroke only if no other keystroke follows within wait ms. The last keystroke always triggers one.",
"Walk the keystrokes with their index. A keystroke sends if it's the last one, or the gap to the next keystroke is at least wait; the send time is t + wait.",
"<code>if i == len(times) - 1 or times[i + 1] - t &gt;= wait: out.append(t + wait)</code>."]});
PX("lh59",{hz:[
"Typo tolerance needs an edit-distance test, but only \"within one edit\", which is a single linear scan: walk both strings, allow one mismatch, and skip a character in the longer string when the lengths differ.",
"<code>within_one</code>: lengths may differ by at most 1; make a the shorter; on a mismatch count an edit, advance both pointers if the lengths are equal, otherwise only the longer one's; leftover characters count as edits. <code>suggest</code>: exact prefix matches first, then words whose first n−1, n or n+1 characters are within one edit of the prefix, each group sorted by (−count, word).",
"<code>exact = [w for w in counts if w.startswith(prefix)]</code>; fuzzy excludes exact ones and tests <code>within_one(prefix, w[:m])</code> for m in (n − 1, n, n + 1) with m ≥ 0; return <code>(sorted(exact, key=key) + sorted(fuzzy, key=key))[:k]</code>."]});
PX("bhld-typeahead-1",{hz:[
"A trie stores words character by character; a marker key (here <code>\"$\"</code>) at the last node holds the word's count. All words with a prefix live in the subtree under the prefix's node.",
"<code>add</code> walks or creates nodes for each character and adds to the <code>\"$\"</code> count. <code>words</code> finds the prefix's node (or nothing), then walks its subtree depth-first, collecting <code>(path, count)</code> at every <code>\"$\"</code>.",
"<code>node = node.setdefault(ch, {})</code>; <code>node[\"$\"] = node.get(\"$\", 0) + count</code>; a recursive <code>walk(node, path)</code>; return <code>sorted(out)</code>."]});
PX("bhld-typeahead-2",{hz:[
"Without a cache, top-k under a prefix means collecting every word in the subtree and picking the best: correct, but the cost grows with the subtree.",
"Reuse <code>trie.words(prefix)</code>, sort by count descending with alphabetical ties, take k and keep only the words.",
"<code>sorted(trie.words(prefix), key=lambda wc: (-wc[1], wc[0]))[:k]</code>, then <code>[w for w, _ in ...]</code>."]});
PX("bhld-typeahead-3",{hz:[
"Caching the top k at each node trades memory and update work for O(prefix length) reads: after every add, only the nodes on the added word's path can change their top k.",
"Store the cache under a <code>\"#\"</code> key in each node, so the subtree walk must skip it. After <code>super().add</code>, for every prefix of the word (including the empty one) recompute <code>top(self, prefix, k)</code> and store it. <code>fast_top</code> walks the prefix and reads the cache.",
"Override <code>words</code> to ignore <code>\"#\"</code>; <code>for i in range(len(word) + 1): self._node(word[:i])[\"#\"] = top(self, word[:i], self.k)</code>; <code>node.get(\"#\", [])</code>."]});
// hld.dropbox
PX("sd47",{hz:[
"Sync clients name chunks by content hash and upload only chunks the server doesn't have; the manifest (the ordered hash list) describes the file.",
"Hash each slice of size bytes with SHA-256. Turn the server's hashes into a set; walk the manifest and record the index of every hash not in the set, adding it so a chunk repeated within the file is uploaded once.",
"<code>[hashlib.sha256(data[i:i + size]).hexdigest() for i in range(0, len(data), size)]</code>; <code>if h not in have: upload.append(i); have.add(h)</code>."]});
PX("sd48",{hz:[
"Optimistic concurrency: each upload says which version it was based on. If the server has moved on, the upload is a conflict and is saved as a conflicted copy, never a silent overwrite.",
"Start at version 1 with content \"v1\". For each upload, if base equals the current version, bump the version and take the content; otherwise append a conflicted-copy name with the content.",
"<code>if base == version: version += 1; content = new</code> else <code>copies.append((f\"file ({device}'s conflicted copy)\", new))</code>."]});
PX("lh20",{hz:[
"Comparing per-chunk hashes tells a client which parts of a file changed without comparing the bytes themselves.",
"Hash each size-character slice (encoded to bytes) and keep the first 8 hex characters. A position changed if it's beyond the old list or the hashes differ.",
"<code>hashlib.sha256(data[i:i + size].encode()).hexdigest()[:8]</code>; <code>[i for i, h in enumerate(new) if i &gt;= len(old) or old[i] != h]</code>."]});
PX("lh60",{hz:[
"Content-defined chunking cuts where a hash of the last few characters hits a pattern, so cut points move with the content: an insert near the start changes one chunk instead of shifting all of them.",
"Track the current chunk's start. At each position compute its size and the window sum of ord() over the last w characters (clipped at 0). Cut when size ≥ lo and (sum % m == 0 or size ≥ hi). Append any leftover at the end. <code>reused</code> counts new chunks present in the old set.",
"<code>h = sum(map(ord, data[max(0, i - w + 1):i + 1]))</code>; <code>if size &gt;= lo and (h % m == 0 or size &gt;= hi)</code>; <code>return sum(1 for c in new if c in have), len(new)</code>."]});
PX("bhld-dropbox-1",{hz:[
"A snapshot maps each path to its content hash; comparing two snapshots tells you what to sync.",
"Added = paths only in new; removed = only in old; modified = in both with different hashes. Dict key views support set operations.",
"<code>sorted(new.keys() - old.keys())</code>, <code>sorted(old.keys() - new.keys())</code>, and <code>sorted(p for p in old.keys() &amp; new.keys() if old[p] != new[p])</code>."]});
PX("bhld-dropbox-2",{hz:[
"Three-way sync compares local and remote with the last synced base: whoever differs from the base changed it. Both changed, differently, is a conflict.",
"For every path in the union, get b, l, r (None if missing). Equal l and r: nothing. l unchanged from base: the remote changed it, so download (or delete locally if r is None). r unchanged: upload (or delete remote if l is None). Otherwise conflict.",
"<code>for p in sorted(base.keys() | local.keys() | remote.keys())</code>; check <code>l == r</code>, then <code>l == b</code>, then <code>r == b</code>."]});
PX("bhld-dropbox-3",{hz:[
"Conflicts keep both versions: the losing edit is saved under a name that says whose copy it is, with the tag before the file's extension.",
"Split off the folder with <code>rpartition(\"/\")</code>, then the extension from the file name only with <code>rpartition(\".\")</code>. If there is a dot and a non-empty stem, insert the tag before the extension; otherwise append it.",
"<code>tag = \" (\" + device + \"'s conflicted copy \" + date + \")\"</code>; <code>stem + tag + \".\" + ext if dot and stem else name + tag</code>; rejoin with the folder."]});
// hld.ticketmaster
PX("sd49",{cons:["0 ≤ len(arrivals) ≤ 10⁵; 1 ≤ rate"],hz:[
"A virtual waiting room admits users in arrival order at a fixed rate per minute, so the booking service sees a steady flow instead of the whole crowd at once.",
"Track the current minute and how many were admitted in it. If a user arrives after the current minute, jump to their arrival minute with a fresh count. If the minute is full, move to the next one. Admit them there.",
"<code>if arrived &gt; minute: minute, used = arrived, 0</code>; <code>if used == rate: minute, used = minute + 1, 0</code>; <code>out[user] = minute; used += 1</code>."]});
PX("sd50",{hz:[
"Read-then-write in two steps oversells: two requests both read \"1 left\" and both sell. An atomic conditional decrement checks the current value at write time.",
"Remember what each request read. In naive mode a write sets remaining to its stale read − 1 and sells if that read was positive. In atomic mode a write sells only if remaining is positive right now, and decrements it.",
"<code>seen[req] = remaining</code> on read; naive: <code>if seen[req] &gt; 0: remaining = seen[req] - 1; sold += 1</code>; atomic: <code>if remaining &gt; 0: remaining -= 1; sold += 1</code>."]});
PX("lh61",{hz:[
"Seat holds are all-or-nothing reservations with an expiry: a hold succeeds only if every seat is free, and an unconfirmed hold simply stops counting after its TTL.",
"<code>status</code> returns sold, held (some unexpired hold contains the seat) or free. <code>hold</code> refuses if any seat is unknown or not free, else stores <code>(user, set(seats), now + ttl)</code> under the next id. <code>confirm</code> pops the hold and sells its seats only if now is before its expiry.",
"<code>any(seat in s and now &lt; exp for _, s, exp in self.holds.values())</code>; <code>self.n += 1</code>; <code>if h is None or now &gt;= h[2]: return False</code>."]});
PX("bhld-ticketmaster-1",{hz:[
"A waiting room is a first-come queue: each user gets one place, and joining again keeps the original place.",
"Append the user only if they aren't already queued; the position is the 1-based index.",
"<code>if user not in self.queue: self.queue.append(user)</code>; <code>return self.queue.index(user) + 1</code>; position returns None for unknown users."]});
PX("bhld-ticketmaster-2",{hz:[
"Admission happens in batches: every tick the gate lets the first n waiting users in and remembers when each was admitted.",
"Split the queue into the first n (the batch) and the rest, record each batch user's admission time, and return the batch. Positions of those still waiting shift down automatically.",
"<code>batch, self.queue = self.queue[:n], self.queue[n:]</code>; <code>self.admitted[u] = now</code>."]});
PX("bhld-ticketmaster-3",{hz:[
"Admitted users get a limited purchase window, so a slow or absent user can't keep their turn (and their seats) forever.",
"<code>can_buy</code> is true only for admitted users whose window hasn't passed. <code>expired</code> lists admitted users whose window has passed, sorted, so their seats can go back on sale.",
"<code>t = self.admitted.get(user)</code>; <code>t is not None and now - t &lt; window</code>; <code>sorted(u for u, t in self.admitted.items() if now - t &gt;= window)</code>."]});
// hld.payment
PX("sd51",{hz:[
"A double-entry ledger records every transfer as a debit and a matching credit, in integer cents, so all entries sum to zero. Repeating a transaction id must not move money again.",
"Check, in order: a seen txn_id returns \"duplicate\"; a non-integer or non-positive amount returns \"invalid\"; a non-external source without enough balance returns \"insufficient\". Otherwise append both entries and remember the id.",
"<code>self.entries += [(txn_id, src, -amount), (txn_id, dst, amount)]</code>; balance sums an account's entries; check sums all of them and compares with 0."]});
PX("sd52",{hz:[
"Reconciliation compares your records with the provider's settlement report to find payments only one side knows about and amounts that disagree.",
"Turn both dicts' keys into sets. Missing at the provider = ours − theirs; missing in ours = theirs − ours; mismatches = ids in both with different amounts. Sort every list.",
"<code>sorted(a - b)</code>, <code>sorted(b - a)</code>, <code>sorted(k for k in a &amp; b if ours[k] != theirs[k])</code>."]});
PX("lh62",{hz:[
"Webhooks arrive late, out of order and more than once. Deduplicate by event id, let a payment's status only move forward, and post each money movement exactly once.",
"Skip seen event ids. Update the status only if the new type ranks higher than the current one. For captured and refunded, post +amount or −amount once per (payment, type), tracked in a set, whatever order the events arrive in.",
"<code>RANK = {\"created\": 0, \"authorized\": 1, \"captured\": 2, \"refunded\": 3}</code>; <code>if pid not in status or RANK[typ] &gt; RANK[status[pid]]</code>; <code>posted.add((pid, typ))</code>."]});
PX("bhld-payment-1",{hz:[
"An idempotency key makes a retry safe: the first request with a key does the work and stores the result; later ones return the stored result.",
"Store results in a dict by key. On a new key, create the next charge id from the number of stored results and save <code>(charge_id, amount)</code>. Always return the stored entry.",
"<code>if key not in self.results: self.results[key] = (\"ch\" + str(len(self.results) + 1), amount)</code>; <code>count</code> is <code>len(self.results)</code>."]});
PX("bhld-payment-2",{hz:[
"Reusing an idempotency key for a different request is a client bug; silently returning the old result would hide it, so reject it.",
"Look up the stored result for the key. If it exists and its amount differs, raise ValueError; otherwise defer to the parent's charge.",
"<code>prev = self.results.get(key)</code>; <code>if prev is not None and prev[1] != amount: raise ValueError(...)</code>; <code>return super().charge(key, amount)</code>."]});
PX("bhld-payment-3",{hz:[
"Double entry: every transfer is two entries, −amount for the source and +amount for the destination, so the ledger always sums to zero.",
"Reject non-positive amounts with ValueError; append both entries; a balance sums one account's entries; check sums all entries.",
"<code>self.entries += [(src, -amount), (dst, amount)]</code>; <code>sum(d for a, d in self.entries if a == account)</code>; <code>sum(d for _, d in self.entries) == 0</code>."]});
// hld.leaderboard
PX("sd53",{hz:[
"A leaderboard needs fast updates, top-k and rank. Keeping a sorted list of <code>(-score, player)</code> means top-k is a slice and rank is a binary search; an update removes the old entry and inserts the new one.",
"In <code>add</code>, if the player exists, find their old tuple with <code>bisect_left</code> and delete it; update the score; <code>insort</code> the new tuple. <code>top</code> slices and negates. <code>rank</code> is the bisect position + 1, or None.",
"<code>del self.order[bisect.bisect_left(self.order, old)]</code>; <code>bisect.insort(self.order, (-self.scores[player], player))</code>; <code>bisect.bisect_left(self.order, key) + 1</code>."]});
PX("zh24",{hz:[
"Competition ranking (\"1224\"): a player's rank is 1 + the number of strictly higher scores, so tied players share a rank and the next rank skips.",
"Sort players by (−points, name). Compute each player's rank by counting higher scores. Find the player's index and return the slice from k above to k below, as (rank, player, points).",
"<code>order = sorted(scores, key=lambda p: (-scores[p], p))</code>; <code>rank[p] = 1 + sum(1 for v in pts if v &gt; scores[p])</code>; <code>order[max(0, i - k):i + k + 1]</code>."]});
PX("lh21",{hz:[
"With competition ranking, ties share a rank: your rank is 1 plus the number of players with a strictly higher score.",
"Read the player's score and count the scores greater than it.",
"<code>1 + sum(1 for s in scores.values() if s &gt; me)</code>."]});
PX("lh63",{hz:[
"A huge leaderboard can be split by score range: a player's rank is the number of players in all higher shards plus those above them in their own shard.",
"Find a score's shard with <code>bisect_right(bounds, s) - 1</code>. <code>add</code> removes an existing score from its old shard (bisect_left + pop) and insorts the new one. <code>rank</code> adds the sizes of higher shards to the count of larger scores in its own shard.",
"<code>higher = sum(len(x) for x in self.shards[i + 1:]) + len(sh) - bisect.bisect_right(sh, s)</code>; return <code>higher + 1</code>."]});
PX("bhld-leaderboard-1",{hz:[
"Top-k doesn't need a full sort: a heap selects the k best in O(n log k).",
"Order by score descending, ties by name: use <code>heapq.nsmallest</code> with the key (−score, name).",
"<code>heapq.nsmallest(k, scores.items(), key=lambda kv: (-kv[1], kv[0]))</code>."]});
PX("bhld-leaderboard-2",{hz:[
"A live board accumulates points per player and answers top-k queries from the current totals.",
"Keep a dict of scores; <code>add</code> adds to the player's total, <code>score</code> returns it (0 if unknown), <code>top</code> reuses <code>top_k</code>.",
"<code>self.scores[player] = self.scores.get(player, 0) + points</code>; <code>return top_k(self.scores, k)</code>."]});
PX("bhld-leaderboard-3",{hz:[
"\"Players around me\" is a window of the ranked list centred on the player, which is how games show a rank among millions without listing them all.",
"Rank everyone by (−score, name), find the player's index, and slice from n above to n below, numbering positions from 1 with <code>enumerate(..., lo)</code>.",
"<code>lo = max(0, i - n)</code>; <code>[(j + 1, p, s) for j, (p, s) in enumerate(ranked[lo:i + n + 1], lo)]</code>; attach with <code>Board.around = around</code>."]});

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
hz:["A sliding-window counter keeps one counter per fixed window in Redis and blends the previous window into the estimate, weighted by how much of it still overlaps the last <code>window</code> seconds. Expiry keeps old keys from piling up.","Expiry is at <code>now &gt;= expires_at</code>, so the comparison must be <code>&gt;=</code>. At the start of a window the whole previous window overlaps, so its weight is 1 − elapsed fraction, not the fraction itself. The current key becomes the next window's previous one, so it must outlive its own window: 2 × window.","Use <code>now &gt;= e[1]</code>, <code>weight = 1 - (now % window) / window</code>, and <code>r.incr(..., now, 2 * window)</code>."],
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
hz:["An LLM call has a fixed context window. A context builder spends it deliberately: the system prompt and the question always go in, retrieved documents get a capped share, and the remaining room holds as many of the newest turns as fit, with the reply's room reserved.","Documents may fill the running total up to <code>limit // 2</code>; one that doesn't fit is skipped, but later smaller ones may still fit. History is walked newest first with <code>reversed</code> and inserted at the front to keep the original order; the first turn that doesn't fit ends the loop, because older turns would leave a gap in the conversation. Return the total used.","Fill <code>2</code>, <code>reversed</code>, <code>break</code> and <code>used</code>."],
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
hz:["Location services bucket objects into grid cells so a proximity query reads only a few cells: the query's cell and its neighbours out to the radius. Moving objects must leave their old cell on every update, or stale copies show up in searches.","<code>math.floor</code> rounds toward minus infinity, so -0.3 becomes -1 (int would give 0). A set's <code>discard</code> removes an element. <code>range</code> excludes its end, so the upper bound needs <code>+ 1</code> to include the last cell. Distances at most the radius count, so the test is <code>&lt;=</code>.","Fill <code>floor</code> (twice), <code>discard</code>, <code>+ 1</code> (twice) and <code>&lt;=</code>."],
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
hz:["In event sourcing the log is the truth and state is a replay of it. Snapshots are shortcuts: the balance after n events, so replay can start at n. Business rules run in the command, before an event is recorded.","After starting from the snapshot at <code>base</code>, replay only <code>events[base:n]</code>; replaying from the beginning counts the snapshot's events twice. \"Exceeds the balance\" means <code>amount &gt; balance</code>. The balance after n events belongs under key n, the length after the append.","Use <code>self.events[base:n]</code>, <code>if amount &gt; self.balance()</code>, and <code>self.snaps[len(self.events)] = ...</code>."],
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

// ---------- hints for the lessons' older problems, continued ----------
// hld.ratelimiter
PX("sd54",{hz:[
"A shared store makes every gateway count against the same number. A fixed-window limiter is INCR on a key that names the user and the window, with an expiry set when the key is created so old windows clean themselves up.",
"The store keeps <code>[value, expires_at]</code>; a helper deletes an entry once now ≥ its expiry. <code>incr</code> starts a missing or expired key at 0 and adds 1. <code>expire</code> sets now + seconds on a live key. <code>allow</code> builds the key, increments it, sets the expiry when the count is 1, and allows if count ≤ limit.",
"<code>key = f\"rl:{user}:{now // window}\"</code>; <code>count = store.incr(key, now)</code>; <code>if count == 1: store.expire(key, window, now)</code>; <code>return count &lt;= limit</code>."]});
PX("zh25",{hz:[
"GCRA stores one timestamp per key, the theoretical arrival time (TAT): when the next request would be due if traffic were perfectly smooth. A request may arrive early by up to burst intervals.",
"The emission interval is 1 / rate. For a request at t, take <code>tat = max(stored TAT or t, t)</code>. If <code>tat - t</code> exceeds burst × interval (with a tiny epsilon for float error), reject without changing anything; otherwise allow and store tat + interval.",
"<code>self.T = 1 / rate</code>; <code>if tat - t &gt; self.burst * self.T + 1e-9: return False</code>; <code>self.tat[key] = tat + self.T</code>."]});
PX("lh22",{hz:[
"A fixed-window limiter names its counter after the window number, now // window, so a new window automatically gets a new key.",
"Compute the window number n; the key is the user plus \":\" plus n; the window ends at (n + 1) × window, so the seconds until reset are that minus now.",
"<code>n = now // window</code>; <code>return user + \":\" + str(n), (n + 1) * window - now</code>."]});
PX("bhld-ratelimiter-1",{hz:[
"Redis-style counters live in a dict of <code>[value, expires_at]</code>; a key is treated as missing once now ≥ its expiry, which is how windowed counters clean up.",
"Write a <code>_live(key, now)</code> helper that deletes and returns None for expired keys. <code>incr</code> creates <code>[0, None]</code> when missing and adds 1; <code>expire</code> sets now + seconds on a live key; <code>get</code> returns the value or None.",
"<code>if e and e[1] is not None and now &gt;= e[1]: del self.data[key]</code>; <code>e = self.data[key] = [0, None]</code>; <code>e[1] = now + seconds</code>."]});
PX("bhld-ratelimiter-2",{hz:[
"The classic Redis fixed-window limiter is two commands: INCR the window's key, and EXPIRE it on the first increment.",
"Build the key from the user and now // window, increment it, set the expiry to window seconds when the result is 1, and allow if the count is within the limit.",
"<code>n = r.incr(key, now)</code>; <code>if n == 1: r.expire(key, window, now)</code>; <code>return n &lt;= limit</code>."]});
PX("bhld-ratelimiter-3",{hz:[
"The sliding-window counter blends the previous fixed window into the current one, weighted by how much of it still overlaps the last window seconds. It fixes the double burst at window boundaries with just two counters.",
"Read the previous and current counts (0 if missing). Estimate prev × (1 − (now % window) / window) + count. If estimate + 1 exceeds the limit, reject without counting. Otherwise increment the current key, give it an expiry of 2 × window on creation, and allow.",
"<code>estimate = prev * (1 - (now % window) / window) + count</code>; <code>if estimate + 1 &gt; limit: return False</code>; <code>if r.incr(key, now) == 1: r.expire(key, 2 * window, now)</code>."]});
// hld.llmapp
PX("sd55",{hz:[
"A model call must fit its token budget minus room for the reply. Some messages are mandatory (the system prompt and the latest message); the rest are filled newest first, because recent turns matter most.",
"Cost = word count + 4. Keep the first message if it's a system message (and not also the last). If the required messages exceed the limit, return None. Walk the middle messages from newest to oldest, stopping at the first that doesn't fit, then return them in original order.",
"<code>limit = budget - reserve</code>; <code>for m in reversed(middle): if used + cost(m) &gt; limit: break</code>; <code>return head + kept[::-1] + [last]</code>."]});
PX("sd56",{hz:[
"Server-sent events are text lines; the network can split a line anywhere, so keep a buffer and only process complete lines (ending in a newline). Only <code>data:</code> lines matter, and <code>[DONE]</code> ends the stream.",
"Append each chunk to the buffer; while it contains a newline, split off one line. Skip lines that don't start with \"data: \". If the payload is [DONE], return what you have; otherwise parse the JSON and collect its delta.",
"<code>line, buf = buf.split(\"\\n\", 1)</code>; <code>payload = line[len(\"data: \"):]</code>; <code>out.append(json.loads(payload)[\"delta\"])</code>; return <code>\"\".join(out)</code>."]});
PX("lh64",{hz:[
"A model gateway routes each request to the preferred model that can take it: the request must fit the model's maximum size and its tokens-per-minute budget for that minute.",
"Track usage per (model, minute). For each request try the models in order: skip if the request exceeds max_tokens or would push that minute's usage over the limit; otherwise record usage, the model and the cost, and stop. If none fits, record None.",
"<code>u = used.get((name, minute), 0)</code>; <code>if u + tokens &lt;= tpm</code>; <code>cost += tokens / 1000 * price</code>; use <code>for ... else: out.append(None)</code>; round the cost to 4."]});
PX("bhld-llmapp-1",{hz:[
"RAG splits documents into overlapping chunks so a passage cut at a boundary still appears whole in some chunk.",
"Split into words. Start chunks every size − overlap words; each chunk takes size words. Stop after the chunk that reaches the end of the text.",
"<code>for start in range(0, len(words), size - overlap)</code>; append <code>\" \".join(words[start:start + size])</code>; <code>if start + size &gt;= len(words): break</code>."]});
PX("bhld-llmapp-2",{hz:[
"The simplest retriever scores chunks by keyword overlap with the query; production systems use vector search, but the top-k selection is the same.",
"Tokenise into lower-case letter and digit runs as a set. Score each chunk by the size of its intersection with the query's words, keep scores above 0, and sort by score descending then index.",
"<code>set(re.findall(r\"[a-z0-9]+\", s.lower()))</code>; <code>scored = [(len(q &amp; _words(c)), i) ...]</code>; sort with key <code>(-score, index)</code>; return the first k indexes."]});
PX("bhld-llmapp-3",{hz:[
"The prompt combines retrieved context and the question, within a budget: add chunks in relevance order, skipping any that don't fit, so smaller later chunks can still be used.",
"Retrieve the top query_k indexes. For each, count its words; if it fits in the remaining budget, add a \"- chunk\" line and update the total. End with the question line.",
"<code>lines, used = [\"Context:\"], 0</code>; <code>if used + n &lt;= budget: lines.append(\"- \" + chunks[i])</code>; <code>lines.append(\"Question: \" + question)</code>."]});
// hld.geo
PX("sd31",{hz:[
"A geohash interleaves bits from longitude and latitude, starting with longitude: each bit says whether the value is in the upper or lower half of its current range. Every 5 bits become one base-32 character.",
"Keep ranges [−90, 90] and [−180, 180] and alternate between them. For each bit compare the value with the range's midpoint: at or above means bit 1 and the lower bound moves up; otherwise bit 0 and the upper bound moves down. After 5 bits, append a character and reset.",
"<code>rng, val = (lon_r, lon) if even else (lat_r, lat)</code>; <code>ch = ch * 2 + 1</code> or <code>ch * 2</code>; <code>out.append(BASE32[ch])</code> when bits reaches 5."]});
PX("sd32",{hz:[
"A grid index buckets drivers by cell, so a query reads only the rider's cell and its 8 neighbours instead of every driver.",
"Build a dict from cell (floor(x / cell), floor(y / cell)) to driver ids. Collect candidates from the 3 × 3 block around the rider's cell, sort by distance then id, and take k.",
"<code>grid.setdefault((math.floor(dx / cell), math.floor(dy / cell)), []).append(d)</code>; loop <code>i, j in (-1, 0, 1)</code>; <code>sorted(cand, key=lambda d: (dist(d), d))[:k]</code>."]});
PX("lh23",{hz:[
"The haversine formula gives the great-circle distance between two points on a sphere from their latitudes and longitudes.",
"Convert to radians. a = sin²(Δlat / 2) + cos(lat1) cos(lat2) sin²(Δlon / 2); the distance is 2R asin(√a) with R = 6371 km.",
"<code>a = math.sin(dlat / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dlon / 2) ** 2</code>; <code>round(2 * 6371 * math.asin(math.sqrt(a)), 1)</code>."]});
PX("lh65",{hz:[
"A quadtree is a leaf until it holds more than cap points; then it splits into four quadrants and pushes its points down. Queries skip any quadrant whose box doesn't overlap the search rectangle.",
"Insert: if there are children, recurse into the right one; otherwise append, and if over capacity (and depth &lt; 8) create four children and reinsert the points. The child index is 1 for east plus 2 for north. Query: return if the boxes don't overlap, collect matching points, recurse into children. Height is the deepest leaf's depth.",
"<code>self.kids[(1 if x &gt;= mx else 0) + (2 if y &gt;= my else 0)]</code>; overlap test <code>rx1 &lt; x0 or rx0 &gt; x1 or ry1 &lt; y0 or ry0 &gt; y1</code>; <code>max(k.height() for k in self.kids)</code>."]});
PX("bhld-geo-1",{hz:[
"Geohash encoding halves the longitude and latitude ranges alternately, longitude first; each step contributes one bit, and 5 bits make a base-32 character.",
"Alternate between the ranges. A value at or above the midpoint gives bit 1 (raise the lower bound), otherwise bit 0 (lower the upper bound). Every 5 bits, append <code>BASE32[bits]</code> and reset.",
"<code>mid = (rng[0] + rng[1]) / 2</code>; <code>bits = bits * 2 + 1</code> and <code>rng[0] = mid</code> when <code>val &gt;= mid</code>; <code>out += BASE32[bits]</code> after 5 bits."]});
PX("bhld-geo-2",{hz:[
"Decoding replays the encoding: each character gives 5 bits that halve the longitude and latitude ranges alternately. The cell's centre is the middle of the final ranges, and the error is half their size.",
"For each character take its index in BASE32 and read its bits from the highest (shift 4 down to 0). Bit 1 raises the lower bound to the midpoint, bit 0 lowers the upper bound. Alternate ranges, starting with longitude.",
"<code>for shift in range(4, -1, -1)</code>; <code>if (v &gt;&gt; shift) &amp; 1: rng[0] = mid else: rng[1] = mid</code>; round the centre and half-widths to 6 decimals."]});
PX("bhld-geo-3",{hz:[
"Points in the same geohash cell share the whole hash at that precision; a longer common prefix means a smaller shared cell.",
"<code>nearby</code> encodes the query and returns the sorted names whose hash at the same precision matches. <code>shared</code> counts matching leading characters until the first difference.",
"<code>target = geohash(lat, lon, precision)</code>; <code>sorted(n for n, (a, b) in points.items() if geohash(a, b, precision) == target)</code>; loop over <code>zip(a, b)</code> and break on the first mismatch."]});
// hld.cqrs
PX("sd33",{hz:[
"Event sourcing stores only events; state is a fold over them. Replaying a prefix of the log gives the state at that point in time. A projection is a read model computed from many streams.",
"Start from balance 0, closed, 0 transactions. For each of the first upto events, update by kind: opened sets the balance and open, deposits and withdrawals change the balance and count, closed sets open to False. The projection replays each account and keeps open ones sorted by balance descending.",
"<code>for kind, amount in events[:upto]</code> (a None slice end means all); <code>rows.append((acct, s[\"balance\"]))</code> when open; <code>sorted(rows, key=lambda r: -r[1])</code>."]});
PX("zh26",{hz:[
"Projections receive events late, duplicated and out of order. Version numbers make them safe: apply an event only when it is exactly the next version, buffer events from the future, and drop ones you have already seen.",
"For each event, skip it if its version ≤ the stored version. Otherwise put it in that account's pending buffer, then apply pending events while the next version (stored + 1) is there, updating balance and version each time.",
"<code>pending.setdefault(acc, {})[ver] = (kind, amount)</code>; <code>while have + 1 in pending[acc]: ... pop(have + 1) ...; have += 1</code>."]});
PX("lh24",{hz:[
"Old events are never rewritten; an upcaster converts an old event version into the current shape when it is read.",
"If the event is an ItemAdded without a \"v\" key, return a new dict with v = 2 and qty = 1 added; otherwise return it unchanged. Don't mutate the input.",
"<code>return {**event, \"v\": 2, \"qty\": 1}</code> when <code>event.get(\"type\") == \"ItemAdded\" and \"v\" not in event</code>."]});
PX("lh66",{hz:[
"Snapshots store the balance after every k events, so computing the balance at n replays only the events after the latest snapshot at or before n.",
"<code>snapshots</code> folds the events, saving the balance whenever the count is a multiple of every (plus 0 → 0). <code>balance_at</code> finds the largest snapshot index ≤ n, starts from its balance and applies <code>events[base:n]</code>, returning the balance and n − base.",
"<code>for i, e in enumerate(events, 1)</code>; <code>if i % every == 0: snaps[i] = b</code>; <code>base = max(i for i in snaps if i &lt;= n)</code>."]});
PX("bhld-cqrs-1",{hz:[
"A cart's state is a fold of its events. Applying an event returns a new dict, so old states stay valid (handy for replay and testing).",
"\"clear\" returns an empty dict. Otherwise copy the cart; \"add\" increases the quantity; \"remove\" decreases it and drops the sku when it reaches 0 or less. <code>replay</code> folds from an empty cart.",
"<code>new = dict(cart)</code>; <code>left = new.get(sku, 0) - qty</code>; <code>new[sku] = left if left &gt; 0</code> else <code>new.pop(sku, None)</code>."]});
PX("bhld-cqrs-2",{hz:[
"A read model answers one query cheaply. Here it's total items per user, built by replaying each user's events with the same apply function the write side uses.",
"Keep a cart per user; for each (user, event), apply it to that user's cart. Finally sum each cart's quantities.",
"<code>carts[user] = apply(carts.get(user, {}), e)</code>; <code>{u: sum(c.values()) for u, c in carts.items()}</code>."]});
PX("bhld-cqrs-3",{hz:[
"Event delivery is at-least-once, so projectors must be idempotent: remember the position (last sequence number applied) and ignore anything at or before it.",
"<code>handle</code> returns early when seq ≤ position; otherwise it applies the event to that user's cart and moves the position to seq. <code>totals</code> sums each cart.",
"<code>if seq &lt;= self.position: return</code>; <code>self.carts[user] = apply(self.carts.get(user, {}), event)</code>; <code>self.position = seq</code>."]});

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
hz:["Monitoring systems store latency as histograms because bucket counts from many servers can simply be added, and percentiles are then read from the merged counts. Percentiles from separate servers can't be combined.","A bucket holds values up to and including its bound, so the test is <code>ms &lt;= b</code>. Merging adds each server's count <code>c</code> into the same bucket. A quantile is reached when the running count is at least q × total. Good requests are the buckets whose bound is within the SLO.","Fill <code>&lt;=</code>, <code>c</code>, <code>total</code> and <code>slo_ms</code>."],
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
hz:["A Bloom filter's size follows from the item count and the target error: about 9.6 bits per item and 7 hashes for 1%. A query says \"maybe present\" only if every one of the item's bits is set; one clear bit proves absence.","The formula divides by (ln 2)², not ln 2, so the filter needs more bits than the buggy version gives. The best number of hashes is (m / n) · ln 2, bits per item times ln 2, not the inverse. <code>any</code> answers \"maybe\" as soon as one bit is set, which makes almost every unseen item a false positive.","Use <code>/ (math.log(2) ** 2)</code>, <code>round(m / n * math.log(2))</code> and <code>all(...)</code>."],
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
hz:["Schedulers hand out due jobs with leases: a claim is valid until now + lease, and once it lapses another worker may take the job. A worker that lost its lease must not report completion, and failed jobs come back later with exponential backoff.","A lease is expired when <code>until &lt;= now</code>. Take at most <code>limit</code> jobs from the sorted due list. The new lease ends at <code>now + self.lease</code>. After the first attempt the wait should be base × 2⁰, so the exponent is attempts − 1.","Fill <code>&lt;=</code>, <code>limit</code>, <code>lease</code> and <code>1</code>."],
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
hz:["Operational transformation lets everyone edit at once: the server puts operations in one order and rewrites each incoming operation against the operations its author hadn't seen, so applying it to the current text has the effect the author intended.","An insert sequenced earlier at a position at or before ours moves our position right by the length of its text (<code>&lt;=</code> gives the earlier operation the tie). Two deletes of the same character must not delete twice, so the second becomes <code>None</code>. The client had seen the first <code>version</code> operations, so transform against <code>self.log[version:]</code>.","Fill <code>&lt;=</code>, <code>parg</code>, <code>None</code> and <code>version</code>."],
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

// ---------- hints for the lessons' older problems, continued ----------
// hld.metrics
PX("sd34",{hz:[
"The nearest-rank percentile is the value at rank ceil(p/100 × n) in sorted order. An SLO report counts good requests (no error and under the latency target) and compares the bad fraction with the error budget, 1 − target.",
"<code>percentile</code> sorts and indexes rank − 1 (at least 0). <code>slo_report</code> counts good requests with zip over latencies and errors, computes the ratio, and budget_left = 1 − (1 − ratio) / (1 − target).",
"<code>s[max(0, math.ceil(p / 100 * len(s)) - 1)]</code>; <code>sum(1 for l, e in zip(latencies_ms, errors) if not e and l &lt; slo_ms)</code>; round good_ratio to 4 and budget_left to 2."]});
PX("zh27",{cons:["0 ≤ len(points) ≤ 10⁵; 1 ≤ step"],hz:[
"Downsampling keeps long histories affordable: group raw points into fixed time buckets and keep a few summary numbers per bucket.",
"The bucket start is <code>t // step * step</code>. Group values by bucket, then for each bucket in order produce (start, min, max, average rounded to 2, count).",
"<code>groups.setdefault(t // step * step, []).append(v)</code>; <code>[(b, min(vs), max(vs), round(sum(vs) / len(vs), 2), len(vs)) for b, vs in sorted(groups.items())]</code>."]});
PX("lh67",{hz:[
"Percentiles can't be averaged across servers, but cumulative histogram buckets can be summed. Read the quantile from the summed buckets, interpolating linearly within the bucket where the rank falls.",
"Sum the buckets per bound, sort bounds with \"inf\" last, and compute rank = q × total. Walk the bounds: in the first bucket whose count ≥ rank, return the highest finite bound if it's \"inf\", otherwise interpolate between the previous bound and count and this one. The wrong way averages each server's own quantile.",
"<code>prev_b + (le - prev_b) * (rank - prev_c) / (c - prev_c)</code> rounded to 3 (return le if c == prev_c); <code>sum(quantile(q, [s]) for s in servers) / len(servers)</code>."]});
PX("bhld-metrics-1",{hz:[
"A counter only increases, except when its process restarts and it resets to 0. A rate is the total increase divided by the elapsed time, treating any drop as a reset.",
"With fewer than 2 samples return 0.0. For each consecutive pair add v1 − v0, or v1 itself if the value dropped. Divide by last time − first time.",
"<code>inc += v1 - v0 if v1 &gt;= v0 else v1</code> over <code>zip(samples, samples[1:])</code>; <code>round(inc / (samples[-1][0] - samples[0][0]), 2)</code>."]});
PX("bhld-metrics-2",{hz:[
"A histogram counts observations per bucket; exported buckets are cumulative (count of observations ≤ bound) plus the total, with a running sum and count.",
"Keep per-bucket counts. <code>observe</code> adds to sum and count and increments the first bucket whose bound is ≥ the value. <code>buckets</code> accumulates the counts into a dict by bound and adds \"inf\" → count.",
"<code>for i, b in enumerate(self.bounds): if v &lt;= b: self.counts[i] += 1; break</code>; <code>running += c; out[b] = running</code>; <code>out[\"inf\"] = self.count</code>."]});
PX("bhld-metrics-3",{hz:[
"Prometheus scrapes a text format: one line per cumulative bucket with an <code>le</code> label (\"+Inf\" for the total), then the sum and count lines.",
"Loop over the buckets dict; the label is \"+Inf\" for \"inf\", otherwise str(bound). Build <code>name_bucket{le=\"B\"} N</code>, then append <code>name_sum S</code> and <code>name_count C</code>.",
"<code>lines.append(name + '_bucket{le=\"' + label + '\"} ' + str(n))</code>; <code>name + \"_sum \" + str(hist.sum)</code>; <code>name + \"_count \" + str(hist.count)</code>."]});
// hld.bloom
PX("sd35",{hz:[
"A Bloom filter sets k bits per item; a query that finds any of them clear proves the item was never added, while all set means \"maybe\".",
"Positions are <code>h(f\"{i}:{item}\") % m</code> for i in range(k), using the provided hash helper. <code>add</code> sets each position; <code>might_contain</code> checks that all are set.",
"<code>[h(f\"{i}:{item}\") % self.m for i in range(self.k)]</code>; <code>self.bits[p] = True</code>; <code>all(self.bits[p] for p in self._pos(item))</code>."]});
PX("sd36",{hz:[
"A Count-Min sketch has depth rows of width counters; each item increments one counter per row, and its estimate is the minimum across rows, so collisions can only inflate it.",
"Row i's column for an item is <code>h(f\"{i}:{item}\") % width</code>. <code>add</code> adds n there in every row; <code>estimate</code> takes the minimum of those counters.",
"<code>self.rows = [[0] * width for _ in range(depth)]</code>; <code>self.rows[i][col] += n</code>; <code>min(self.rows[i][col(i)] for i in range(self.d))</code>."]});
PX("lh25",{hz:[
"A Bloom filter's false-positive rate is about (1 − e^(−kn/m))^k: the chance that k probes all hit bits set by n items. The best k is (m / n) ln 2.",
"Evaluate the formula with math.exp and round to 4. For best_k, compute m / n × ln 2, round to an integer and keep at least 1.",
"<code>round((1 - math.exp(-k * n / m)) ** k, 4)</code>; <code>max(1, round(m / n * math.log(2)))</code>."]});
PX("lh68",{hz:[
"HyperLogLog splits hashed values into 2^b registers by their top bits and records, per register, the longest run of leading zeros (+1) in the rest. Rare long runs signal many distinct items; a harmonic mean across registers turns that into an estimate.",
"Hash with SHA-1 (first 16 hex digits as a 64-bit int). The index is the top b bits; shift the rest to the top and count leading zeros (capped at 64 − b), plus 1; keep the max per register. Estimate α·m²/Σ2^(−M), and switch to linear counting m·ln(m / zeros) when the estimate is small and some registers are empty.",
"<code>idx = h &gt;&gt; (64 - b)</code>; <code>w = (h &lt;&lt; b) &amp; ((1 &lt;&lt; 64) - 1)</code>; <code>zeros = min(64 - w.bit_length(), 64 - b)</code>; <code>alpha = 0.7213 / (1 + 1.079 / m)</code>."]});
PX("bhld-bloom-1",{hz:[
"Double hashing derives k positions from one hash: position i = (h1 + i·h2) mod m, where h1 and h2 come from different parts of the digest.",
"Take the SHA-256 hex digest; h1 = int of the first 8 hex digits, h2 = int of the next 8. <code>add</code> sets every position to 1; <code>might_contain</code> requires all of them.",
"<code>h1, h2 = int(d[:8], 16), int(d[8:16], 16)</code>; <code>[(h1 + i * h2) % self.m for i in range(self.k)]</code>; <code>all(self.bits[p] for p in self.positions(item))</code>."]});
PX("bhld-bloom-2",{hz:[
"As a Bloom filter fills, false positives rise: an unseen item is a false positive if all k of its bits happen to be set, so the rate is about fill^k.",
"fill is the number of set bits over m, rounded to 3. The estimated false-positive rate is (set bits / m) to the power k, rounded to 4. Attach both as methods.",
"<code>round(sum(self.bits) / self.m, 3)</code>; <code>round((sum(self.bits) / self.m) ** self.k, 4)</code>; <code>Bloom.fill, Bloom.estimated_fp = fill, estimated_fp</code>."]});
PX("bhld-bloom-3",{hz:[
"A counting Bloom filter replaces bits with counters so items can be removed: add increments, remove decrements, and present means every counter is above 0.",
"Override <code>add</code> to increment, <code>might_contain</code> to require counters &gt; 0, and <code>remove</code> to return False without changes unless the item might be present, otherwise decrement and return True.",
"<code>self.bits[p] += 1</code>; <code>if not self.might_contain(item): return False</code>; <code>self.bits[p] -= 1</code>; <code>all(self.bits[p] &gt; 0 for p in self.positions(item))</code>."]});
// hld.scheduler
PX("sd57",{hz:[
"A scheduler keeps jobs in a heap ordered by next run time; it repeatedly pops the earliest, records it, and pushes it back at its next time.",
"Build a heap of (first_run, name, interval) and heapify. While the earliest time is ≤ until, pop it, record (time, name) and push (time + interval, name, interval). Ties are broken by name because tuples compare element by element.",
"<code>heapq.heapify(heap)</code>; <code>while heap and heap[0][0] &lt;= until</code>; <code>heapq.heappush(heap, (t + interval, name, interval))</code>."]});
PX("sd58",{hz:[
"A lease (like an SQS visibility timeout) lets a crashed worker's job be claimed again once the lease runs out; a completion after the lease expired must be rejected.",
"Track per job: done, holder and claim time. A claim takes the lowest-numbered job that's not done and either unheld or expired (at + lease ≤ t) and logs (worker, job or None). A done event completes the job the worker holds only if its lease is still live (at + lease &gt; t).",
"<code>if not s[\"done\"] and (s[\"holder\"] is None or s[\"at\"] + lease &lt;= t)</code>; <code>if s[\"holder\"] == w and not s[\"done\"] and s[\"at\"] + lease &gt; t</code>; return the log and sorted done jobs."]});
PX("lh26",{hz:[
"A job that starts at start and repeats every few seconds runs at start + k·every; the next run is the smallest such time at or after now.",
"If now ≤ start, return start. Otherwise k is the ceiling of (now − start) / every, computed with integer arithmetic.",
"<code>k = -(-(now - start) // every)</code>; <code>return start + k * every</code>."]});
PX("lh69",{hz:[
"Cron fields expand to sets of allowed values. The next run is the first minute after the given time that matches every field; when both day fields are restricted, either one matching is enough.",
"Parse each field into a set (*, lists, ranges, steps). Start at the next whole minute and loop: if the month or day doesn't match, jump to the next midnight; if the hour doesn't, jump to the next hour; if the minute doesn't, add a minute; otherwise return.",
"<code>wd = (t.weekday() + 1) % 7</code> for Sunday = 0; <code>t = (t + timedelta(days=1)).replace(hour=0, minute=0)</code>; <code>b = hi if step &gt; 1 else a</code> for \"5/10\"."]});
PX("bhld-scheduler-1",{hz:[
"Due jobs come out of a min-heap by run time; a counter as the second tuple element keeps jobs with equal times in the order they were added.",
"<code>add</code> pushes (run_at, counter, job). <code>due</code> pops while the earliest run_at is ≤ now and returns the jobs in order.",
"<code>heapq.heappush(self.heap, (run_at, self.n, job))</code>; <code>while self.heap and self.heap[0][0] &lt;= now: out.append(heapq.heappop(self.heap)[2])</code>."]});
PX("bhld-scheduler-2",{hz:[
"A recurring job is re-added after each run at its scheduled time plus the interval, so lateness doesn't accumulate; runs already in the past are skipped so it fires once per due() call.",
"Remember each recurring job's interval. In <code>due</code>, after popping a job, compute next = run_at + every and keep adding every while next ≤ now, then re-add it.",
"<code>nxt = run_at + self.every[job]</code>; <code>while nxt &lt;= now: nxt += self.every[job]</code>; <code>super().add(job, nxt)</code>."]});
PX("bhld-scheduler-3",{hz:[
"Leases ensure one worker runs a job at a time: a claim succeeds if the job isn't done and has no live lease; only the current holder may finish it.",
"Store holder = (worker, claimed_at). <code>claim</code> fails for done jobs or while now &lt; claimed_at + lease, otherwise records the new holder. <code>finish</code> succeeds only for the holding worker of an unfinished job.",
"<code>if h is not None and now &lt; h[1] + self.lease: return False</code>; <code>if job in self.done or h is None or h[0] != worker: return False</code>."]});
// hld.docs
PX("sd59",{hz:[
"Operational transformation adjusts an operation for one applied before it. For two concurrent inserts, the one that lands earlier in the text (or wins the tie by site id) pushes the other right by its length.",
"<code>apply</code> slices the text in at pos. <code>transform(a, b)</code> shifts a right by len(b's text) if b's position is before a's, or equal with a smaller site id; otherwise a is unchanged.",
"<code>doc[:pos] + text + doc[pos:]</code>; <code>if pb &lt; pa or (pb == pa and sb &lt; sa): return (\"ins\", pa + len(tb), ta, sa)</code>."]});
PX("zh28",{hz:[
"A last-writer-wins map is a CRDT: for each key the entry with the larger (timestamp, replica id) wins, so merging is commutative, associative and idempotent. Deletions are tombstones (value None) that take part in merging.",
"Copy a; for each key in b, take b's entry if the key is new or its (timestamp, replica) pair is larger. <code>visible</code> drops tombstones.",
"<code>if k not in out or (e[1], e[2]) &gt; (out[k][1], out[k][2]): out[k] = e</code>; <code>{k: e[0] for k, e in m.items() if e[0] is not None}</code>."]});
PX("lh27",{hz:[
"Edits are positional operations applied in order: an insert splices text in before a position, a delete removes a run of characters.",
"For each operation slice the text: insert is <code>text[:pos] + s + text[pos:]</code>; delete is <code>text[:pos] + text[pos + n:]</code>.",
"Loop <code>for kind, pos, arg in ops</code> and branch on kind."]});
PX("bhld-docs-1",{hz:[
"An operation is an insert of text at a position or a deletion of a length starting at a position; applying it is string slicing.",
"Unpack (kind, pos, arg). Insert: <code>doc[:pos] + arg + doc[pos:]</code>. Delete: <code>doc[:pos] + doc[pos + arg:]</code>.",
"Return the new string; strings are immutable, so nothing is modified in place."]});
PX("bhld-docs-2",{hz:[
"Two concurrent inserts conflict only through positions: the one applied first shifts the other right if it's earlier in the text, and a fixed rule (a_wins) breaks ties at the same position.",
"If both are inserts and b's position is before a's, or equal and a doesn't win the tie, return a with its position increased by len(b's text). Otherwise, and for deletes, return a unchanged.",
"<code>if b[1] &lt; a[1] or (b[1] == a[1] and not a_wins): return (\"ins\", a[1] + len(b[2]), a[2])</code>."]});
PX("bhld-docs-3",{hz:[
"With deletes, transformation has four cases (ins/ins, ins/del, del/ins, del/del). Convergence means both sites end with the same text after applying their own operation and then the other's transformed one.",
"Insert vs delete: at or after the range end shift left by its length; strictly inside, move to its start. Delete vs insert: if the insert is at or before the delete's start, shift right. Delete vs delete: subtract the overlap from a's length and shift a left by the part of b before a's start. <code>converge</code> compares the two orders.",
"<code>overlap = max(0, min(a_end, b_end) - max(a1, b1))</code>; <code>before = max(0, min(a1, b_end) - b1)</code>; <code>(\"del\", a1 - before, a[2] - overlap)</code>; compare <code>apply(apply(doc, a), transform(b, a, False))</code> with the other order."]});
}
