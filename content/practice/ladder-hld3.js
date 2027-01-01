// Ladder problems for the system-design lessons (part 3: Challenges for the design-a-system lessons).

P({id:"lh51",tp:"sysd",c:"hld.idgen",t:"A Snowflake ID generator",d:"H",pr:2,p:`Build <code>Snowflake(worker, clock, epoch=0, seq_bits=12, worker_bits=10)</code>, where clock() returns milliseconds. <code>next_id()</code> packs <code>(ts − epoch) | worker | seq</code> into one int (timestamp in the high bits). Within the same millisecond the sequence counts up; when it overflows, spin on clock() until the next millisecond and restart at 0. A new millisecond resets seq to 0. Every clock() call may give a new time, so read it once per ID (more often only while spinning) and use the last value you read. If the clock goes backwards, raise <code>RuntimeError</code>. <code>parse(id)</code> returns <code>(ts, worker, seq)</code> with the epoch added back.`,
sig:"class Snowflake",st:R`class Snowflake:
    def __init__(self, worker, clock, epoch=0, seq_bits=12, worker_bits=10):
        pass

    def next_id(self):
        pass

    def parse(self, i):
        pass`,
setup:R`def clock_from(values):
    it = iter(values)
    return lambda: next(it)

def ids(values, n, seq_bits=2):
    sf = Snowflake(5, clock_from(values), epoch=1000, seq_bits=seq_bits, worker_bits=4)
    out = [sf.next_id() for _ in range(n)]
    return [sf.parse(i) for i in out], out == sorted(out)

def err(f):
    try:
        return f()
    except Exception as e:
        return type(e).__name__`,
T:[["ids([1000, 1000, 1000, 1000, 1000, 1000, 1001], 5)","([(1000, 5, 0), (1000, 5, 1), (1000, 5, 2), (1000, 5, 3), (1001, 5, 0)], True)"],["ids([1000, 1003, 1003, 1007], 4)","([(1000, 5, 0), (1003, 5, 0), (1003, 5, 1), (1007, 5, 0)], True)"],["err(lambda: ids([1005, 1004], 2))","'RuntimeError'"]],
h:["Start with last = −1. id = ((ts − epoch) << (worker_bits + seq_bits)) | (worker << seq_bits) | seq.","On overflow: while ts <= last: ts = clock()."],
sol:R`class Snowflake:
    def __init__(self, worker, clock, epoch=0, seq_bits=12, worker_bits=10):
        self.worker, self.clock, self.epoch = worker, clock, epoch
        self.sb, self.wb = seq_bits, worker_bits
        self.last, self.seq = -1, 0

    def next_id(self):
        ts = self.clock()
        if ts < self.last:
            raise RuntimeError("clock moved backwards")
        if ts == self.last:
            self.seq = (self.seq + 1) & ((1 << self.sb) - 1)
            if self.seq == 0:
                while ts <= self.last:
                    ts = self.clock()
        else:
            self.seq = 0
        self.last = ts
        return ((ts - self.epoch) << (self.wb + self.sb)) | (self.worker << self.sb) | self.seq

    def parse(self, i):
        return (i >> (self.wb + self.sb)) + self.epoch, (i >> self.sb) & ((1 << self.wb) - 1), i & ((1 << self.sb) - 1)`,
why:`Time in the high bits makes IDs roughly sortable; the worker bits make them unique without coordination; the sequence handles bursts within a millisecond.`,
w:["One database auto-increment for the whole fleet.","Timestamp + worker + sequence, generated locally.",["Same ms: bump seq","Overflow: wait for the next ms","Backwards clock: refuse"],"Issuing duplicate IDs after an NTP step moved the clock back."]});

P({id:"lh52",tp:"sysd",c:"hld.url",t:"A URL shortener with aliases and expiry",d:"H",pr:2,p:`Build <code>Shortener</code> with <code>shorten(url, now, alias=None, ttl=None)</code> and <code>resolve(code, now)</code>. Generated codes are a counter (starting at 1) in base 62 (<code>0-9a-zA-Z</code>), skipping any code already in use. Shortening the same URL again without alias or ttl returns the existing code. An alias in use (and not expired) raises <code>ValueError</code>. A link with ttl expires at now + ttl: resolve returns None from then on and the code can be reused as an alias. Put the base-62 conversion in a method <code>_encode(n)</code> (0 gives "0"); the tests call it too.`,
sig:"class Shortener",st:R`ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

class Shortener:
    def __init__(self):
        pass

    def shorten(self, url, now, alias=None, ttl=None):
        pass

    def resolve(self, code, now):
        pass

    def _encode(self, n):
        pass`,
setup:R`def err(f):
    try:
        return f()
    except Exception as e:
        return type(e).__name__

def story():
    s = Shortener()
    a = [s.shorten("https://a.example", 0), s.shorten("https://b.example", 0, alias="2"), s.shorten("https://c.example", 0), s.shorten("https://a.example", 5)]
    b = [s.shorten("https://d.example", 0, alias="sale", ttl=10), err(lambda: s.shorten("https://e.example", 3, alias="sale"))]
    c = [s.resolve("sale", 9), s.resolve("sale", 10), s.shorten("https://f.example", 11, alias="sale"), s.resolve("sale", 12), s.resolve("zz", 0)]
    return a, b, c`,
T:[["story()[0]","['1', '2', '3', '1']"],["story()[1:]","(['sale', 'ValueError'], ['https://d.example', None, 'sale', 'https://f.example', None])"],["[Shortener()._encode(n) for n in (0, 61, 62, 3843)]","['0', 'Z', '10', 'ZZ']"]],
h:["Store codes[code] = (url, expires_at or None) and by_url[url] = code for plain links only.","Write a helper _encode(n) for base 62; the third test calls it."],
sol:R`ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

class Shortener:
    def __init__(self):
        self.codes, self.by_url, self.n = {}, {}, 0

    def _encode(self, n):
        s = ""
        while True:
            n, r = divmod(n, 62)
            s = ALPHABET[r] + s
            if n == 0:
                return s

    def shorten(self, url, now, alias=None, ttl=None):
        plain = alias is None and ttl is None
        if plain and url in self.by_url:
            return self.by_url[url]
        if alias is not None:
            if self.resolve(alias, now) is not None:
                raise ValueError("alias taken")
            code = alias
        else:
            while True:
                self.n += 1
                code = self._encode(self.n)
                if self.resolve(code, now) is None:
                    break
        self.codes[code] = (url, now + ttl if ttl else None)
        if plain:
            self.by_url[url] = code
        return code

    def resolve(self, code, now):
        entry = self.codes.get(code)
        if entry is None:
            return None
        url, expires = entry
        if expires is not None and now >= expires:
            del self.codes[code]
            return None
        return url`,
why:`A counter in base 62 gives short, collision-free codes; aliases and expiry share the same table, so 'is this code free?' has one answer.`,
w:["Random codes with a retry loop on collision.","A counter encoded in base 62, plus a check for aliases.",["Dedupe plain links","Aliases must be free","Skip codes already used","Expire lazily"],"A generated code silently overwriting someone's custom alias."]});

P({id:"lh53",tp:"sysd",c:"hld.chat",t:"Sync a chat after reconnecting",d:"H",pr:2,p:`The server keeps an event log of <code>(seq, msg_id, text)</code>, sorted by seq; text None means the message was deleted, and a later event with the same msg_id is an edit. Write <code>page(log, since, limit)</code> → <code>(events, next_since, has_more)</code>: up to limit events with seq &gt; since. Then <code>sync(log, local, since, limit)</code> pulls pages until has_more is False, applying each event to the local dict msg_id → text (delete removes it), and returns <code>(local, since, round_trips)</code>.`,
sig:"page(log, since, limit) / sync(log, local, since, limit)",st:R`def page(log, since, limit):
    pass

def sync(log, local, since, limit):
    pass`,
setup:R`LOG = [(1, "m1", "hi"), (2, "m2", "lunch?"), (3, "m1", "hi all"), (4, "m3", "ok"), (5, "m2", None), (6, "m4", "12:30")]`,
T:[["page(LOG, 0, 2)","([(1, 'm1', 'hi'), (2, 'm2', 'lunch?')], 2, True)"],["[sync(LOG, {}, 0, 2), sync(LOG, {'m1': 'hi', 'm2': 'lunch?'}, 2, 10)]","[({'m1': 'hi all', 'm3': 'ok', 'm4': '12:30'}, 6, 3), ({'m1': 'hi all', 'm3': 'ok', 'm4': '12:30'}, 6, 1)]"],["[page(LOG, 6, 5), sync(LOG, {'x': 'y'}, 6, 3)]","[([], 6, False), ({'x': 'y'}, 6, 1)]"]],
h:["next_since is the seq of the last event returned (or since if none); has_more checks for any seq beyond it."],
sol:R`def page(log, since, limit):
    events = [e for e in log if e[0] > since][:limit]
    nxt = events[-1][0] if events else since
    return events, nxt, any(e[0] > nxt for e in log)

def sync(log, local, since, limit):
    trips = 0
    while True:
        events, since, more = page(log, since, limit)
        trips += 1
        for _, mid, text in events:
            if text is None:
                local.pop(mid, None)
            else:
                local[mid] = text
        if not more:
            return local, since, trips`,
why:`Edits and deletes are events too, so 'everything after seq N' brings a phone fully up to date, a page at a time.`,
w:["Re-download the whole conversation on every reconnect.","Pull the change log after the last seq you saw.",["Page by seq","Apply edits and tombstones","Repeat while has_more"],"Deleting a message server-side but never telling the phones that cached it."]});

P({id:"lh54",tp:"sysd",c:"hld.feed",t:"Merge timelines into a feed page",d:"H",pr:2,p:`Each author's timeline is a list of <code>(ts, post_id, original_id)</code>, newest first; original_id is None, or the id of the post being reposted. Write <code>feed(timelines, follows, muted, limit, before=None)</code>: merge the timelines of followed, unmuted authors newest first (ties: author name), skipping posts with ts ≥ before when a cursor is given, and showing each original at most once (a post's key is its original_id, or its own id). Return <code>(post_ids, next_cursor)</code>, where next_cursor is the ts of the last post shown, or None if no posts are left. An author who is missing from timelines has no posts.`,
sig:"feed(timelines, follows, muted, limit, before=None)",st:R`import heapq

def feed(timelines, follows, muted, limit, before=None):
    pass`,
setup:R`TL = {"ann": [(50, "a3", None), (30, "a2", None), (10, "a1", None)],
      "bo":  [(45, "b2", "a3"), (20, "b1", None)],
      "cy":  [(40, "c1", None)],
      "spam": [(60, "s1", None)]}`,
T:[["feed(TL, ['ann', 'bo', 'cy', 'spam'], {'spam'}, 3)","(['a3', 'c1', 'a2'], 30)"],["feed(TL, ['ann', 'bo', 'cy', 'spam'], {'spam'}, 3, before=30)","(['b1', 'a1'], None)"],["[feed(TL, ['ann', 'bo', 'cy'], set(), 3, before=20), feed(TL, [], set(), 5)]","[(['a1'], None), ([], None)]"]],
h:["Push the first eligible post of each author onto a heap keyed (−ts, author, index); pop, then push that author's next post.","After the loop, next_cursor is None if the heap is empty."],
sol:R`import heapq

def feed(timelines, follows, muted, limit, before=None):
    heap = []
    for a in follows:
        if a in muted:
            continue
        posts = timelines.get(a, [])
        i = 0
        while i < len(posts) and before is not None and posts[i][0] >= before:
            i += 1
        if i < len(posts):
            heapq.heappush(heap, (-posts[i][0], a, i))
    seen, out, last = set(), [], None
    while heap and len(out) < limit:
        _, a, i = heapq.heappop(heap)
        ts, pid, orig = timelines[a][i]
        key = orig or pid
        if key not in seen:
            seen.add(key)
            out.append(pid)
            last = ts
        if i + 1 < len(timelines[a]):
            heapq.heappush(heap, (-timelines[a][i + 1][0], a, i + 1))
    return out, (last if heap else None)`,
why:`A k-way heap merge reads only as many posts as the page needs, and a ts cursor makes the next page start where this one ended.`,
w:["Concatenate all timelines and sort everything.","Heap-merge the sorted timelines, stop at the page size.",["Skip muted authors","Start after the cursor","Pop newest, push the next","Dedupe reposts"],"Showing the same post three times because three friends reposted it."]});

P({id:"lh55",tp:"sysd",c:"hld.youtube",t:"Adaptive bitrate with a buffer",d:"H",pr:2,p:`Simulate a player downloading 4-second segments. <code>bandwidth[i]</code> (kbps) is the throughput during segment i's download. Choose segment i's bitrate: the lowest for the first segment or when the buffer is under <code>low_buffer</code> seconds; otherwise the highest bitrate ≤ safety × the last segment's measured throughput (lowest if none fits). Download time = bitrate × 4 / bandwidth. The first download is startup delay. After that, playback drains the buffer during each download; if the buffer runs out, the shortfall is rebuffering. Each finished segment adds 4 s to the buffer. Return <code>(choices, rebuffer_s, startup_s)</code>, both times rounded to 2.`,
sig:"play(bitrates, bandwidth, seg=4, low_buffer=8, safety=0.8)",st:R`def play(bitrates, bandwidth, seg=4, low_buffer=8, safety=0.8):
    pass`,
setup:R`RATES = [300, 750, 1500, 3000]`,
T:[["play(RATES, [2000] * 6 + [500] * 3)","([300, 300, 300, 1500, 1500, 1500, 1500, 300, 300], 0.0, 0.6)"],["play(RATES, [6000] * 5)","([300, 300, 300, 3000, 3000], 0.0, 0.2)"],["play(RATES, [200, 200, 200])","([300, 300, 300], 4.0, 6.0)"]],
h:["Track buffer, rebuffer, startup and the last throughput.","For i > 0: if buffer < download time, rebuffer += the difference and the buffer empties; else subtract. Then add seg."],
sol:R`def play(bitrates, bandwidth, seg=4, low_buffer=8, safety=0.8):
    choices, buffer, rebuffer, startup, last = [], 0.0, 0.0, 0.0, None
    for i, bw in enumerate(bandwidth):
        if last is None or buffer < low_buffer:
            rate = min(bitrates)
        else:
            fits = [b for b in bitrates if b <= safety * last]
            rate = max(fits) if fits else min(bitrates)
        dt = rate * seg / bw
        if i == 0:
            startup = dt
        elif buffer < dt:
            rebuffer += dt - buffer
            buffer = 0.0
        else:
            buffer -= dt
        buffer += seg
        last = bw
        choices.append(rate)
    return choices, round(rebuffer, 2), round(startup, 2)`,
why:`Starting low keeps startup fast; the buffer absorbs bandwidth drops so quality can step down before playback stalls.`,
w:["Always stream the top quality.","Pick each segment's bitrate from throughput and buffer.",["Low first and when the buffer is low","Highest that fits with a safety margin","Drain, stall, refill"],"Picking exactly the measured bandwidth, so any dip stalls playback."]});

P({id:"lh56",tp:"sysd",c:"hld.uber",t:"Batch matching beats greedy",d:"H",pr:2,p:`Riders and drivers are grid points; cost is Manhattan distance. Write <code>greedy(riders, drivers)</code>: each rider in order takes the nearest free driver (ties: lower index). Then <code>best(riders, drivers)</code>: try every assignment of distinct drivers (itertools.permutations) and keep the lowest total (first found on a tie). Both return <code>(total, {rider: driver})</code>; there are at least as many drivers as riders.`,
sig:"greedy(riders, drivers) / best(riders, drivers)",st:R`from itertools import permutations

def greedy(riders, drivers):
    pass

def best(riders, drivers):
    pass`,
setup:R`R = [(3, 0), (0, 0)]
D = [(2, 0), (6, 0)]`,
T:[["[greedy(R, D), best(R, D)]","[(7, {0: 0, 1: 1}), (5, {0: 1, 1: 0})]"],["best([(0, 0), (5, 5), (9, 0)], [(9, 1), (0, 1), (5, 4), (20, 20)])","(3, {0: 1, 1: 2, 2: 0})"],["[greedy([(1, 1)], [(5, 5), (1, 2)]), best([(1, 1)], [(5, 5), (1, 2)])]","[(1, {0: 1}), (1, {0: 1})]"]],
h:["permutations(range(len(drivers)), len(riders)) gives every way to give each rider a distinct driver."],
sol:R`from itertools import permutations

def _d(a, b):
    return abs(a[0] - b[0]) + abs(a[1] - b[1])

def greedy(riders, drivers):
    free, total, out = set(range(len(drivers))), 0, {}
    for i, r in enumerate(riders):
        j = min(free, key=lambda j: (_d(r, drivers[j]), j))
        free.remove(j)
        out[i] = j
        total += _d(r, drivers[j])
    return total, out

def best(riders, drivers):
    top = None
    for perm in permutations(range(len(drivers)), len(riders)):
        total = sum(_d(riders[i], drivers[j]) for i, j in enumerate(perm))
        if top is None or total < top[0]:
            top = (total, perm)
    return top[0], dict(enumerate(top[1]))`,
why:`Matching a few seconds' worth of requests together lets the system avoid greedy choices that strand later riders; real systems use the Hungarian algorithm instead of brute force.`,
w:["Match each request the moment it arrives.","Batch a short window and minimise total distance.",["Greedy baseline","Every distinct assignment","Keep the cheapest"],"Brute force is n!; fine for a handful, not for a city (use min-cost matching)."]});

P({id:"lh57",tp:"sysd",c:"hld.notification",t:"Fail over between SMS providers",d:"H",pr:2,p:`Messages arrive at integer seconds (<code>sends</code>). Each second, waiting messages (oldest first) go to providers in priority order, each taking up to its per-second capacity, skipping providers that are down that second (<code>down[name]</code> is a set of seconds). Whatever isn't sent waits for the next second. Write <code>deliver(sends, providers, down)</code> with providers a list of <code>(name, capacity)</code>; return <code>(sent_by_provider, max_delay)</code>, where every provider appears, also one with 0. Without any messages, max_delay is 0.`,
sig:"deliver(sends, providers, down)",st:R`def deliver(sends, providers, down):
    pass`,
T:[["deliver([0, 0, 0, 1], [('twilio', 2), ('backup', 1)], {})","({'twilio': 3, 'backup': 1}, 0)"],["deliver([0] * 5, [('p1', 2), ('p2', 1)], {'p1': {0, 1}})","({'p1': 2, 'p2': 3}, 2)"],["deliver([0] * 4 + [10], [('only', 1)], {'only': {1}})","({'only': 5}, 4)"]],
h:["Keep a waiting list; each second add arrivals, then let each provider that's up take min(capacity, waiting).","If nothing is waiting, jump to the next arrival."],
sol:R`def deliver(sends, providers, down):
    arrivals = sorted(sends)
    counts = {name: 0 for name, _ in providers}
    delays, waiting, i = [], [], 0
    t = arrivals[0] if arrivals else 0
    while i < len(arrivals) or waiting:
        while i < len(arrivals) and arrivals[i] <= t:
            waiting.append(arrivals[i])
            i += 1
        if not waiting:
            t = arrivals[i]
            continue
        for name, cap in providers:
            if t in down.get(name, ()):
                continue
            k = min(cap, len(waiting))
            delays += [t - s for s in waiting[:k]]
            waiting = waiting[k:]
            counts[name] += k
            if not waiting:
                break
        t += 1
    return counts, max(delays, default=0)`,
why:`Priority order keeps the cheap provider busy, overflow and outages spill to the backup, and the queue turns a burst into delay instead of loss.`,
w:["One provider; an outage loses messages.","Ordered providers with capacity, plus a queue.",["Collect arrivals","Fill providers in order, skipping down ones","Carry the rest over"],"Retrying a down provider every second while messages pile up."]});

P({id:"lh58",tp:"sysd",c:"hld.crawler",t:"A polite crawler with several fetchers",d:"H",pr:2,p:`<code>urls</code> is a priority-ordered list of <code>(host, path)</code>. There are <code>workers</code> fetchers; each fetch takes 1 second, starting on a whole second. A host may be fetched again only <code>delay</code> seconds (≥ 1) after its last fetch started. Each second, every worker takes the first URL in the queue whose host is allowed. If no URL is allowed, jump to the next second a host becomes allowed. Write <code>schedule(urls, workers, delay)</code> → <code>(fetches, finish_time)</code>, fetches being <code>(t, host, path)</code> in order.`,
sig:"schedule(urls, workers, delay)",st:R`def schedule(urls, workers, delay):
    pass`,
setup:R`URLS = [("a.com", "/1"), ("a.com", "/2"), ("a.com", "/3"), ("b.com", "/1"), ("c.com", "/1"), ("b.com", "/2")]`,
T:[["schedule(URLS, 2, 3)","([(0, 'a.com', '/1'), (0, 'b.com', '/1'), (1, 'c.com', '/1'), (3, 'a.com', '/2'), (3, 'b.com', '/2'), (6, 'a.com', '/3')], 7)"],["schedule(URLS, 10, 1)","([(0, 'a.com', '/1'), (0, 'b.com', '/1'), (0, 'c.com', '/1'), (1, 'a.com', '/2'), (1, 'b.com', '/2'), (2, 'a.com', '/3')], 3)"],["schedule([], 3, 5)","([], 0)"]],
h:["ready[host] = the earliest second it may be fetched again.","Scan the queue each second, popping up to workers allowed URLs."],
sol:R`def schedule(urls, workers, delay):
    queue, ready, t, out = list(urls), {}, 0, []
    while queue:
        taken, i = 0, 0
        while i < len(queue) and taken < workers:
            host, path = queue[i]
            if ready.get(host, 0) <= t:
                out.append((t, host, path))
                ready[host] = t + delay
                queue.pop(i)
                taken += 1
            else:
                i += 1
        if queue and taken == 0:
            t = min(ready[h] for h, _ in queue)
        else:
            t += 1
    return out, (out[-1][0] + 1 if out else 0)`,
why:`Per-host delays keep the crawler from hammering one site, while other workers stay busy with other hosts.`,
w:["Fetch URLs strictly in order (one slow host stalls everything).","Skip ahead to URLs on hosts that are allowed now.",["Per-host next-allowed time","Fill workers each second","Jump when everything waits"],"Getting the crawler's IP blocked by sending 50 requests a second to one site."]});

P({id:"lh59",tp:"sysd",c:"hld.typeahead",t:"Typeahead that forgives a typo",d:"H",pr:2,p:`Write <code>within_one(a, b)</code> (at most one insert, delete or substitute) and <code>suggest(counts, prefix, k)</code>: exact prefix matches come first, then fuzzy matches (a word whose first len(prefix) − 1, len(prefix) or len(prefix) + 1 characters are within one edit of the prefix). Each group is sorted by count descending, then alphabetically. Return the top k words.`,
sig:"within_one(a, b) / suggest(counts, prefix, k)",st:R`def within_one(a, b):
    pass

def suggest(counts, prefix, k):
    pass`,
setup:R`C = {"python": 900, "pytorch": 500, "pyramid": 50, "pithon": 5, "photon": 70, "java": 800, "javascript": 950}`,
T:[["suggest(C, 'pyt', 5)","['python', 'pytorch', 'pyramid', 'pithon']"],["suggest(C, 'pyh', 5)","['python', 'pytorch', 'photon', 'pyramid']"],["[suggest(C, 'jav', 1), suggest(C, 'zzz', 3)]","[['javascript'], []]"]],
h:["Reuse the one-pass within_one from the fuzzy-search problem.","A word in the exact group must not appear again in the fuzzy group."],
sol:R`def within_one(a, b):
    if abs(len(a) - len(b)) > 1:
        return False
    if len(a) > len(b):
        a, b = b, a
    i = j = edits = 0
    while i < len(a) and j < len(b):
        if a[i] == b[j]:
            i += 1
            j += 1
            continue
        edits += 1
        if edits > 1:
            return False
        if len(a) == len(b):
            i += 1
        j += 1
    return edits + (len(b) - j) + (len(a) - i) <= 1

def suggest(counts, prefix, k):
    key = lambda w: (-counts[w], w)
    exact = [w for w in counts if w.startswith(prefix)]
    n = len(prefix)
    fuzzy = [w for w in counts if w not in exact and any(within_one(prefix, w[:m]) for m in (n - 1, n, n + 1) if m >= 0)]
    return (sorted(exact, key=key) + sorted(fuzzy, key=key))[:k]`,
why:`Exact matches keep the list predictable; a one-edit fallback rescues the most common typos without flooding results.`,
w:["Exact prefix only (one typo shows nothing).","Exact first, then one-edit prefix matches.",["Exact group","Fuzzy group over nearby prefix lengths","Rank each group"],"Mixing fuzzy hits above exact ones, so typing correctly gives worse results."]});

P({id:"lh60",tp:"sysd",c:"hld.dropbox",t:"Content-defined chunking",d:"H",pr:2,p:`Fixed-size chunks all shift when you insert one byte at the front. Content-defined chunks cut where the content says so. Write <code>cdc_chunks(data, m=7, w=4, lo=2, hi=16)</code>: scan positions i; the current chunk ends after i when its length is ≥ lo and either the sum of ord() of the last w characters (data[i−w+1 … i], clipped at 0) is divisible by m, or the length reached hi. <code>fixed_chunks(data, size=8)</code> cuts every size characters. <code>reused(old, new)</code> returns <code>(chunks of new already in old, total chunks of new)</code>.`,
sig:"cdc_chunks(data, m=7, w=4, lo=2, hi=16) / fixed_chunks(data, size=8) / reused(old, new)",st:R`def cdc_chunks(data, m=7, w=4, lo=2, hi=16):
    pass

def fixed_chunks(data, size=8):
    pass

def reused(old, new):
    pass`,
setup:R`TEXT = "the quick brown fox jumps over the lazy dog and keeps running far away"`,
T:[["cdc_chunks('abcdefghij')","['abc', 'defg', 'hij']"],["[reused(fixed_chunks(TEXT), fixed_chunks('X' + TEXT)), reused(cdc_chunks(TEXT), cdc_chunks('X' + TEXT))]","[(0, 9), (9, 11)]"],["[''.join(cdc_chunks(TEXT)) == TEXT, max(map(len, cdc_chunks(TEXT))) <= 16, cdc_chunks('')]","[True, True, []]"]],
h:["Keep start; at each i, size = i + 1 − start and h = sum(map(ord, data[max(0, i − w + 1): i + 1])).","Don't forget the tail after the loop."],
sol:R`def cdc_chunks(data, m=7, w=4, lo=2, hi=16):
    out, start = [], 0
    for i in range(len(data)):
        size = i + 1 - start
        h = sum(map(ord, data[max(0, i - w + 1):i + 1]))
        if size >= lo and (h % m == 0 or size >= hi):
            out.append(data[start:i + 1])
            start = i + 1
    if start < len(data):
        out.append(data[start:])
    return out

def fixed_chunks(data, size=8):
    return [data[i:i + size] for i in range(0, len(data), size)]

def reused(old, new):
    have = set(old)
    return sum(1 for c in new if c in have), len(new)`,
why:`Cut points depend only on nearby bytes, so after an insert the boundaries resync and almost every later chunk is already stored.`,
w:["Fixed-size chunks (one inserted byte changes every chunk).","Cut where a rolling hash of the content hits a pattern.",["Window hash at each position","Min and max chunk sizes","Measure reuse"],"No maximum size: a run without cut points becomes one giant chunk."]});

P({id:"lh61",tp:"sysd",c:"hld.ticketmaster",t:"All-or-nothing seat holds that expire",d:"H",pr:2,p:`Build <code>Box(seats, ttl)</code>. <code>hold(user, seats, now)</code> holds all the requested seats for ttl seconds and returns a hold id (1, 2, …), or None if any seat is unknown, sold, or held by an unexpired hold; nothing is held then. <code>confirm(hold_id, now)</code> sells the held seats if the hold exists and now &lt; its expiry (True), else False. <code>status(seat, now)</code> → "free", "held" or "sold".`,
sig:"class Box",st:R`class Box:
    def __init__(self, seats, ttl):
        pass

    def hold(self, user, seats, now):
        pass

    def confirm(self, hold_id, now):
        pass

    def status(self, seat, now):
        pass`,
setup:R`def story():
    b = Box(["A1", "A2", "A3", "A4"], ttl=60)
    h1 = b.hold("ann", ["A1", "A2"], 0)
    h2 = b.hold("bo", ["A2", "A3"], 10)
    st1 = [b.status(s, 10) for s in ("A1", "A2", "A3")]
    h3 = b.hold("bo", ["A3", "A4"], 10)
    late = b.confirm(h1, 61)
    h4 = b.hold("cy", ["A1", "A2"], 61)
    ok = b.confirm(h4, 100)
    return [h1, h2, st1, h3, late, h4, ok, [b.status(s, 100) for s in ("A1", "A3", "A4")]]`,
T:[["story()[:4]","[1, None, ['held', 'held', 'free'], 2]"],["story()[4:]","[False, 3, True, ['sold', 'free', 'free']]"],["(lambda b: [b.hold('x', ['Z9'], 0), b.confirm(42, 0), b.hold('x', [], 0)])(Box(['A1'], 5))","[None, False, 1]"]],
h:["holds[id] = (user, set_of_seats, expires_at); a seat is held if some hold contains it and now < expires_at.","confirm pops the hold either way, so it can't be confirmed twice."],
sol:R`class Box:
    def __init__(self, seats, ttl):
        self.seats, self.ttl = set(seats), ttl
        self.sold, self.holds, self.n = set(), {}, 0

    def status(self, seat, now):
        if seat in self.sold:
            return "sold"
        if any(seat in s and now < exp for _, s, exp in self.holds.values()):
            return "held"
        return "free"

    def hold(self, user, seats, now):
        if any(s not in self.seats or self.status(s, now) != "free" for s in seats):
            return None
        self.n += 1
        self.holds[self.n] = (user, set(seats), now + self.ttl)
        return self.n

    def confirm(self, hold_id, now):
        h = self.holds.pop(hold_id, None)
        if h is None or now >= h[2]:
            return False
        self.sold |= h[1]
        return True`,
why:`Checking every seat before holding any makes the hold atomic, and the TTL returns abandoned seats to sale without a cleanup job.`,
w:["Hold seats one at a time (a group can end up half-booked).","Check all, then hold all, with an expiry.",["status","All-or-nothing hold","Confirm before expiry"],"Confirming an expired hold after someone else already took the seat."]});

P({id:"lh62",tp:"sysd",c:"hld.payment",t:"Webhooks out of order, twice",d:"H",pr:2,p:`A payment provider sends webhooks <code>(event_id, payment_id, type, amount)</code>, with type one of created, authorized, captured, refunded (in that order). They can arrive late, out of order and duplicated. Write <code>process(events)</code>: ignore an event_id seen before; a payment's status only moves forward (a late, earlier-stage event doesn't move it back); post to the ledger exactly once per (payment, captured) as +amount and once per (payment, refunded) as −amount, whatever order they arrive in. Return <code>(status, ledger, balance)</code>.`,
sig:"process(events)",st:R`RANK = {"created": 0, "authorized": 1, "captured": 2, "refunded": 3}

def process(events):
    pass`,
setup:R`EV = [("e1", "p1", "created", 50), ("e2", "p1", "captured", 50), ("e2", "p1", "captured", 50),
      ("e3", "p1", "authorized", 50), ("e4", "p2", "refunded", 20), ("e5", "p2", "captured", 20),
      ("e6", "p1", "captured", 50)]`,
T:[["process(EV)","({'p1': 'captured', 'p2': 'refunded'}, [('p1', 50), ('p2', -20), ('p2', 20)], 50)"],["process([('x', 'p', 'authorized', 9)])","({'p': 'authorized'}, [], 0)"],["process([])","({}, [], 0)"]],
h:["Keep seen_event_ids, status, and posted = set of (payment, type) pairs.","Status: replace only if RANK[new] > RANK[current]."],
sol:R`RANK = {"created": 0, "authorized": 1, "captured": 2, "refunded": 3}

def process(events):
    seen, status, ledger, posted = set(), {}, [], set()
    for eid, pid, typ, amount in events:
        if eid in seen:
            continue
        seen.add(eid)
        if pid not in status or RANK[typ] > RANK[status[pid]]:
            status[pid] = typ
        if typ in ("captured", "refunded") and (pid, typ) not in posted:
            posted.add((pid, typ))
            ledger.append((pid, amount if typ == "captured" else -amount))
    return status, ledger, sum(a for _, a in ledger)`,
why:`Dedupe by event id handles retries; dedupe by (payment, kind) handles re-sends with new ids; forward-only status handles reordering. Money moves exactly once.`,
w:["Apply every webhook as it arrives (double charges, status going backwards).","Idempotent posting plus a forward-only state machine.",["Skip seen event ids","Move status forward only","Post each money movement once"],"A refund arriving before its capture, and the capture never reaching the ledger."]});

P({id:"lh63",tp:"sysd",c:"hld.leaderboard",t:"A leaderboard sharded by score range",d:"H",pr:2,p:`One sorted set can't hold a billion players, so split by score range: <code>Board(bounds)</code> with sorted bounds like [0, 100, 1000]; shard i holds scores in [bounds[i], bounds[i+1]) and the last shard is open-ended. Each shard keeps a sorted list of scores. <code>add(player, score)</code> sets or updates a score (moving it between shards). <code>rank(player)</code> = 1 + scores strictly higher (all higher shards, plus the higher part of its own). <code>sizes()</code> lists shard sizes.`,
sig:"class Board",st:R`import bisect

class Board:
    def __init__(self, bounds):
        pass

    def add(self, player, score):
        pass

    def rank(self, player):
        pass

    def sizes(self):
        pass`,
setup:R`def story():
    b = Board([0, 100, 1000])
    for p, s in [("ann", 50), ("bo", 150), ("cy", 1500), ("di", 150), ("ed", 99)]:
        b.add(p, s)
    first = ([b.rank(p) for p in ("cy", "bo", "di", "ann", "ed")], b.sizes())
    b.add("ann", 2000)
    b.add("cy", 10)
    return first, ([b.rank(p) for p in ("ann", "bo", "cy", "ed")], b.sizes())`,
T:[["story()[0]","([1, 2, 2, 5, 4], [2, 2, 1])"],["story()[1]","([1, 2, 5, 4], [2, 2, 1])"],["(lambda b: (b.add('x', 0), b.rank('x'), b.sizes())[1:])(Board([0, 10]))","(1, [1, 0])"]],
h:["Shard of a score: bisect_right(bounds, score) − 1.","Remove an old score with sh.pop(bisect_left(sh, old)), add with insort."],
sol:R`import bisect

class Board:
    def __init__(self, bounds):
        self.bounds = bounds
        self.shards = [[] for _ in bounds]
        self.score = {}

    def _shard(self, s):
        return bisect.bisect_right(self.bounds, s) - 1

    def add(self, player, score):
        if player in self.score:
            old = self.score[player]
            sh = self.shards[self._shard(old)]
            sh.pop(bisect.bisect_left(sh, old))
        self.score[player] = score
        bisect.insort(self.shards[self._shard(score)], score)

    def rank(self, player):
        s = self.score[player]
        i = self._shard(s)
        sh = self.shards[i]
        higher = sum(len(x) for x in self.shards[i + 1:]) + len(sh) - bisect.bisect_right(sh, s)
        return higher + 1

    def sizes(self):
        return [len(sh) for sh in self.shards]`,
why:`Higher shards contribute just a count, so a rank query touches one shard's data plus a few counters, even with the board spread over many machines.`,
w:["One giant sorted set (doesn't fit one machine).","Shard by score range; rank = counts above + position within.",["Find the shard","Move on update","Count higher shards plus within"],"Sharding by player id: every rank query then has to ask every shard."]});

P({id:"lh64",tp:"sysd",c:"hld.llmapp",t:"Route LLM calls under token limits",d:"H",pr:2,p:`Models are <code>(name, tokens_per_minute, cost_per_1k, max_tokens)</code> in preference order. Each request <code>(minute, tokens)</code> goes to the first model whose max_tokens fits the request and whose usage that minute plus the request stays within its limit; otherwise it's rejected (None). Usage resets every minute. Write <code>route(requests, models)</code> → <code>(model_per_request, total_cost)</code>, cost rounded to 4.`,
sig:"route(requests, models)",st:R`def route(requests, models):
    pass`,
setup:R`MODELS = [("big", 10000, 0.01, 8000), ("small", 50000, 0.001, 4000)]`,
T:[["route([(0, 6000), (0, 3000), (0, 3000), (0, 5000), (1, 7000)], MODELS)","(['big', 'big', 'small', None, 'big'], 0.163)"],["route([(0, 9000), (0, 3000)], MODELS)","([None, 'big'], 0.03)"],["route([(0, 4000)] * 16, MODELS)[0].count(None)","2"]],
h:["used[(name, minute)] holds tokens so far."],
sol:R`def route(requests, models):
    used, out, cost = {}, [], 0.0
    for minute, tokens in requests:
        for name, tpm, price, max_tokens in models:
            if tokens > max_tokens:
                continue
            u = used.get((name, minute), 0)
            if u + tokens <= tpm:
                used[(name, minute)] = u + tokens
                out.append(name)
                cost += tokens / 1000 * price
                break
        else:
            out.append(None)
    return out, round(cost, 4)`,
why:`Falling back to a smaller model when the big one is saturated keeps requests flowing; the per-model limits come straight from provider quotas.`,
w:["Send everything to the best model and fail on 429s.","Track token budgets per model per minute and fall back in order.",["Fits the context?","Within this minute's budget?","Else the next model"],"Forgetting that a 9k-token prompt doesn't fit a 4k model at all."]});

P({id:"lh65",tp:"sysd",c:"hld.geo",t:"A quadtree for nearby search",d:"H",pr:2,p:`Build <code>QuadTree(x0, y0, x1, y1, cap=2)</code> with <code>insert(x, y, name)</code>: a leaf holds up to cap points; one more splits it into four children (x ≥ mid goes east, y ≥ mid goes north) and pushes its points down, up to depth 8. <code>query(rx0, ry0, rx1, ry1)</code> → sorted names inside the rectangle (inclusive), skipping children whose box doesn't overlap. <code>height()</code> → depth of the deepest leaf (root = 0).`,
sig:"class QuadTree",st:R`class QuadTree:
    def __init__(self, x0, y0, x1, y1, cap=2, depth=0):
        pass

    def insert(self, x, y, name):
        pass

    def query(self, rx0, ry0, rx1, ry1):
        pass

    def height(self):
        pass`,
setup:R`def city():
    q = QuadTree(0, 0, 100, 100)
    for x, y, n in [(10, 10, "cafe"), (12, 14, "bank"), (80, 80, "park"), (11, 12, "gym"), (55, 20, "zoo"), (13, 11, "bar")]:
        q.insert(x, y, n)
    return q`,
T:[["[city().query(0, 0, 20, 20), city().query(50, 0, 100, 100)]","[['bank', 'bar', 'cafe', 'gym'], ['park', 'zoo']]"],["[city().height(), city().query(11, 11, 12, 14), city().query(200, 200, 300, 300)]","[3, ['bank', 'gym'], []]"],["(lambda q: (q.insert(5, 5, 'a'), q.insert(5, 5, 'b'), q.insert(5, 5, 'c'), q.height(), q.query(0, 0, 10, 10))[3:])(QuadTree(0, 0, 10, 10, cap=1))","(8, ['a', 'b', 'c'])"]],
h:["Children order: SW, SE, NW, NE; child index = (x >= mx) + 2 · (y >= my).","Prune: skip a node when the query rectangle is entirely outside its box."],
sol:R`class QuadTree:
    def __init__(self, x0, y0, x1, y1, cap=2, depth=0):
        self.box = (x0, y0, x1, y1)
        self.cap, self.depth = cap, depth
        self.pts, self.kids = [], None

    def _child(self, x, y):
        x0, y0, x1, y1 = self.box
        mx, my = (x0 + x1) / 2, (y0 + y1) / 2
        return self.kids[(1 if x >= mx else 0) + (2 if y >= my else 0)]

    def insert(self, x, y, name):
        if self.kids is not None:
            self._child(x, y).insert(x, y, name)
            return
        self.pts.append((x, y, name))
        if len(self.pts) > self.cap and self.depth < 8:
            x0, y0, x1, y1 = self.box
            mx, my = (x0 + x1) / 2, (y0 + y1) / 2
            d = self.depth + 1
            self.kids = [QuadTree(x0, y0, mx, my, self.cap, d), QuadTree(mx, y0, x1, my, self.cap, d),
                         QuadTree(x0, my, mx, y1, self.cap, d), QuadTree(mx, my, x1, y1, self.cap, d)]
            pts, self.pts = self.pts, []
            for p in pts:
                self._child(p[0], p[1]).insert(*p)

    def query(self, rx0, ry0, rx1, ry1):
        out = []
        self._q(rx0, ry0, rx1, ry1, out)
        return sorted(out)

    def _q(self, rx0, ry0, rx1, ry1, out):
        x0, y0, x1, y1 = self.box
        if rx1 < x0 or rx0 > x1 or ry1 < y0 or ry0 > y1:
            return
        out += [n for x, y, n in self.pts if rx0 <= x <= rx1 and ry0 <= y <= ry1]
        for k in self.kids or []:
            k._q(rx0, ry0, rx1, ry1, out)

    def height(self):
        return self.depth if self.kids is None else max(k.height() for k in self.kids)`,
why:`Dense areas split deeper and empty areas stay as one big leaf, so a nearby search skips most of the map.`,
w:["Scan every point for each search.","Recursively split crowded cells; prune by bounding box.",["Insert into a leaf","Split past capacity","Query only overlapping cells"],"Duplicate points splitting forever without a depth limit."]});

P({id:"lh66",tp:"sysd",c:"hld.cqrs",t:"Snapshots to speed up replay",d:"H",pr:2,p:`An account is a list of events <code>("dep" | "wd", amount)</code>. Write <code>snapshots(events, every)</code> → dict index → balance after that many events (always including 0 → 0, then every <code>every</code> events). Then <code>balance_at(events, snaps, n)</code> → <code>(balance after n events, events replayed)</code>, starting from the latest snapshot at or before n.`,
sig:"snapshots(events, every) / balance_at(events, snaps, n)",st:R`def snapshots(events, every):
    pass

def balance_at(events, snaps, n):
    pass`,
setup:R`EV = [("dep", 100), ("wd", 30), ("dep", 50), ("dep", 5), ("wd", 25), ("dep", 10), ("wd", 60)]`,
T:[["snapshots(EV, 3)","{0: 0, 3: 120, 6: 110}"],["[balance_at(EV, snapshots(EV, 3), n) for n in (0, 2, 3, 5, 7)]","[(0, 0), (70, 2), (120, 0), (100, 2), (50, 1)]"],["[balance_at(EV, {0: 0}, 7), balance_at([], {0: 0}, 0)]","[(50, 7), (0, 0)]"]],
h:["base = max(i for i in snaps if i <= n); replay events[base:n]."],
sol:R`def _apply(balance, event):
    kind, amount = event
    return balance + amount if kind == "dep" else balance - amount

def snapshots(events, every):
    snaps, b = {0: 0}, 0
    for i, e in enumerate(events, 1):
        b = _apply(b, e)
        if i % every == 0:
            snaps[i] = b
    return snaps

def balance_at(events, snaps, n):
    base = max(i for i in snaps if i <= n)
    b = snaps[base]
    for e in events[base:n]:
        b = _apply(b, e)
    return b, n - base`,
why:`Replay cost becomes at most 'every' events instead of the whole history, and the log stays the source of truth.`,
w:["Replay every event from the start on each read.","Periodic snapshots, replay only the tail.",["Snapshot every k events","Find the latest snapshot ≤ n","Replay the rest"],"Treating a snapshot as truth and deleting the events (you lose audit and rebuilds)."]});

P({id:"lh67",tp:"sysd",c:"hld.metrics",t:"p99 from histograms across servers",d:"H",pr:2,p:`Each server reports cumulative latency buckets: dict upper_bound → count of requests ≤ that bound, with "inf" for the total. Write <code>quantile(q, servers)</code>: sum the buckets across servers, then find the first bucket whose count ≥ q × total and interpolate linearly between the previous bound (0 for the first) and this one; if that's the "inf" bucket return the highest finite bound. Round to 3. Also write <code>avg_of_quantiles(q, servers)</code> (the wrong way: mean of each server's own quantile), rounded to 3. The bounds can be in any order in the dict.`,
sig:"quantile(q, servers) / avg_of_quantiles(q, servers)",st:R`def quantile(q, servers):
    pass

def avg_of_quantiles(q, servers):
    pass`,
setup:R`S1 = {0.1: 900, 0.5: 990, 1.0: 1000, "inf": 1000}
S2 = {0.1: 10, 0.5: 20, 1.0: 90, "inf": 100}`,
T:[["[quantile(0.5, [S1]), quantile(0.99, [S1]), quantile(0.99, [S1, S2])]","[0.056, 0.5, 0.994]"],["[avg_of_quantiles(0.9, [S1, S2]), quantile(0.9, [S1, S2])]","[0.55, 0.42]"],["quantile(0.999, [{1: 5, 'inf': 10}])","1"]],
h:["Sort bounds with 'inf' last: key=lambda b: float('inf') if b == 'inf' else b.","Inside the bucket: lower + (upper − lower) · (rank − prev_count) / (count − prev_count)."],
sol:R`def quantile(q, servers):
    total = {}
    for b in servers:
        for le, c in b.items():
            total[le] = total.get(le, 0) + c
    bounds = sorted(total, key=lambda le: float("inf") if le == "inf" else le)
    rank = q * total["inf"]
    prev_b, prev_c = 0, 0
    for le in bounds:
        c = total[le]
        if c >= rank:
            if le == "inf":
                return prev_b
            if c == prev_c:
                return le
            return round(prev_b + (le - prev_b) * (rank - prev_c) / (c - prev_c), 3)
        prev_b, prev_c = le, c
    return prev_b

def avg_of_quantiles(q, servers):
    return round(sum(quantile(q, [s]) for s in servers) / len(servers), 3)`,
why:`Histograms add up exactly across servers, so the merged quantile is honest; averaging per-server percentiles can be wildly off when servers carry different traffic.`,
w:["Average each server's p99.","Add the histograms, then take the quantile.",["Merge buckets","Find the bucket","Interpolate"],"Averaging percentiles: a quiet slow server and a busy fast one give a meaningless number."]});

P({id:"lh68",tp:"sysd",c:"hld.bloom",t:"Count distinct users with HyperLogLog",d:"H",pr:2,p:`Write <code>hll(items, b=10)</code>: m = 2<sup>b</sup> registers. For each item take h = the first 16 hex digits of SHA-1 of str(item) as a 64-bit int; the register index is the top b bits; the rank is the number of leading zeros of the remaining 64 − b bits plus 1. Keep the max rank per register. Estimate E = α·m² / Σ 2<sup>−M[j]</sup> with α = 0.7213 / (1 + 1.079 / m); if E ≤ 2.5·m and some registers are 0, use m·ln(m / zeros) instead. Return round(E).`,
sig:"hll(items, b=10)",st:R`import hashlib, math

def hll(items, b=10):
    pass`,
setup:R`USERS = ["user%d" % i for i in range(20000)]`,
T:[["abs(hll(USERS) - 20000) / 20000 < 0.05","True"],["[hll(USERS[:5000] * 3) == hll(USERS[:5000]), hll([]), abs(hll(USERS[:1000], 6) - 1000) / 1000 < 0.3]","[True, 0, True]"],["abs(hll(USERS[:300], 8) - 300) / 300 < 0.1","True"]],
h:["w = (h << b) & (2**64 − 1) moves the remaining bits to the top; leading zeros = 64 − w.bit_length() (cap at 64 − b).","Duplicates map to the same register and rank, so they never change the result."],
sol:R`import hashlib, math

def hll(items, b=10):
    m = 1 << b
    M = [0] * m
    for it in items:
        h = int(hashlib.sha1(str(it).encode()).hexdigest()[:16], 16)
        idx = h >> (64 - b)
        w = (h << b) & ((1 << 64) - 1)
        zeros = min(64 - w.bit_length(), 64 - b)
        M[idx] = max(M[idx], zeros + 1)
    alpha = 0.7213 / (1 + 1.079 / m)
    e = alpha * m * m / sum(2.0 ** -r for r in M)
    empty = M.count(0)
    if e <= 2.5 * m and empty:
        e = m * math.log(m / empty)
    return round(e)`,
why:`1,024 small registers (about 1 KB) estimate millions of distinct items within a few percent, and two sketches merge by taking register-wise maxima.`,
w:["A set of every user id (memory grows with users).","Keep only the longest run of leading zeros per bucket.",["Hash","Bucket by top bits","Max rank","Harmonic-mean estimate"],"Skipping the small-range correction: tiny counts come out badly wrong."]});

P({id:"lh69",tp:"sysd",c:"hld.scheduler",t:"When does this cron job run next?",d:"H",pr:2,p:`Write <code>next_run(expr, after)</code> for a 5-field cron expression (minute hour day-of-month month day-of-week, Sunday = 0) and a datetime; return the first matching minute strictly after <code>after</code>. Fields support <code>*</code>, numbers, lists <code>1,15</code>, ranges <code>1-5</code> and steps <code>*/15</code> or <code>5/10</code> (from 5 to the max). As in cron, if both day fields are restricted, a day matches if either does. Skip whole days and hours that can't match rather than stepping minute by minute.`,
sig:"next_run(expr, after)",st:R`from datetime import datetime, timedelta

def next_run(expr, after):
    pass`,
setup:R`from datetime import datetime
def nr(expr, *t):
    return str(next_run(expr, datetime(*t)))`,
T:[["[nr('*/15 * * * *', 2024, 1, 1, 10, 7), nr('0 9 * * 1-5', 2024, 1, 5, 9, 0), nr('30 2 1 * *', 2024, 1, 15, 0, 0)]","['2024-01-01 10:15:00', '2024-01-08 09:00:00', '2024-02-01 02:30:00']"],["[nr('0 0 29 2 *', 2023, 3, 1, 0, 0), nr('5/20 8 * * *', 2024, 6, 1, 8, 50), nr('0 12 13 * 5', 2024, 9, 1, 0, 0)]","['2024-02-29 00:00:00', '2024-06-02 08:05:00', '2024-09-06 12:00:00']"],["nr('0,30 9-10 * * 0', 2024, 3, 2, 23, 59)","'2024-03-03 09:00:00'"]],
h:["Parse each field into a set of allowed values.","Loop: if month or day doesn't match, jump to tomorrow 00:00; if the hour doesn't match, jump to the next hour; if the minute doesn't, add a minute.","Cron weekday = (date.weekday() + 1) % 7."],
sol:R`from datetime import datetime, timedelta

def _field(spec, lo, hi):
    out = set()
    for part in spec.split(","):
        part, _, s = part.partition("/")
        step = int(s or 1)
        if part == "*":
            a, b = lo, hi
        elif "-" in part:
            a, b = map(int, part.split("-"))
        else:
            a = int(part)
            b = hi if s else a             # 5/10 runs from 5 to the end, a plain 5 is only 5
        out.update(range(a, b + 1, step))
    return out

def next_run(expr, after):
    mi, hr, dom, mon, dow = expr.split()
    M, H = _field(mi, 0, 59), _field(hr, 0, 23)
    D, MO, W = _field(dom, 1, 31), _field(mon, 1, 12), _field(dow, 0, 6)
    t = after.replace(second=0, microsecond=0) + timedelta(minutes=1)
    for _ in range(100000):
        wd = (t.weekday() + 1) % 7
        if dom == "*" and dow == "*":
            day_ok = True
        elif dom == "*":
            day_ok = wd in W
        elif dow == "*":
            day_ok = t.day in D
        else:
            day_ok = t.day in D or wd in W
        if t.month not in MO or not day_ok:
            t = (t + timedelta(days=1)).replace(hour=0, minute=0)
        elif t.hour not in H:
            t = (t + timedelta(hours=1)).replace(minute=0)
        elif t.minute not in M:
            t += timedelta(minutes=1)
        else:
            return t
    return None`,
why:`Jumping by day and hour makes the search cheap even for yearly schedules, and the day-of-month OR day-of-week rule matches real cron.`,
w:["Step one minute at a time for up to a year.","Parse to sets, skip whole days and hours.",["Parse fields","Day check with the OR rule","Hour, then minute"],"Treating '0 12 13 * 5' as 'Friday the 13th': cron means the 13th OR any Friday."]});
