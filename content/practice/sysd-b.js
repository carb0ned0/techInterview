// Practice for the system design case studies and distributed systems lessons: the core
// mechanism of each famous design as runnable code (feed merging, typeahead tries, chunked
// sync, ledgers, leaderboards, Raft votes, vector clocks, sagas, MapReduce...), plus
// open-ended questions and full design exercises.

// ---------- hld.url ----------
P({id:"sd37",tp:"sysd",c:"hld.url",t:"A URL shortener service",d:"M",pr:1,p:`Write <code>Shortener</code> with:
<ul><li><code>shorten(url, now, alias=None, ttl=None)</code>: returns a code. Without an alias, the code is base62 of a counter starting at 1000 (so the first code is "g8"). A taken alias returns None. Shortening the same URL again without an alias returns the existing code.</li>
<li><code>resolve(code, now)</code>: returns the URL and counts a click, or None if unknown or expired (expired when now ≥ created + ttl).</li>
<li><code>clicks(code)</code>: the click count.</li></ul>`,
sig:"Shortener()",st:R`ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

class Shortener:
    def __init__(self):
        pass`,
setup:R`def scenario():
    s = Shortener()
    a = s.shorten("https://example.com/a", 0)
    b = s.shorten("https://example.com/b", 0)
    again = s.shorten("https://example.com/a", 5)
    c = s.shorten("https://x.io", 0, alias="promo", ttl=100)
    taken = s.shorten("https://y.io", 0, alias="promo")
    r = [s.resolve(a, 1), s.resolve(a, 2), s.resolve("promo", 99), s.resolve("promo", 100), s.resolve("nope", 1)]
    return a, b, again, c, taken, r, s.clicks(a), s.clicks("promo")`,
T:[["scenario()","('g8', 'g9', 'g8', 'promo', None, ['https://example.com/a', 'https://example.com/a', 'https://x.io', None, None], 2, 1)"],["Shortener().resolve('g8', 0)","None"],["(lambda s: [s.shorten(f'u{i}', 0) for i in range(3)])(Shortener())","['g8', 'g9', 'ga']"]],
h:[`Store code → {url, created, ttl, clicks} and url → code for the dedupe.`,`1000 in base62 is "g8" (16 × 62 + 8).`],
sol:R`ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

def b62(n):
    out = ""
    while n:
        n, r = divmod(n, 62)
        out = ALPHABET[r] + out
    return out or "0"

class Shortener:
    def __init__(self):
        self.next_id = 1000
        self.codes = {}
        self.by_url = {}

    def shorten(self, url, now, alias=None, ttl=None):
        if alias:
            if alias in self.codes:
                return None
            code = alias
        else:
            if url in self.by_url:
                return self.by_url[url]
            code = b62(self.next_id)
            self.next_id += 1
            self.by_url[url] = code
        self.codes[code] = {"url": url, "created": now, "ttl": ttl, "clicks": 0}
        return code

    def resolve(self, code, now):
        e = self.codes.get(code)
        if not e or (e["ttl"] is not None and now >= e["created"] + e["ttl"]):
            return None
        e["clicks"] += 1
        return e["url"]

    def clicks(self, code):
        return self.codes[code]["clicks"] if code in self.codes else 0`,
why:`The design discussion around this code: generating unique codes without a bottleneck (ranges of ids handed to each server), a read-heavy path served from cache with 301 vs 302 redirects (302 keeps click counts accurate), analytics written asynchronously, and expiry cleanup.`,
w:["Hashing URLs and truncating gives collisions you must detect and retry.","A counter encoded in base62, plus a reverse map for deduplication.",["Aliases: reject if taken","Otherwise reuse or mint a counter-based code","resolve checks expiry and counts clicks"],"Sequential codes are guessable; shuffle ids if links should be private."]});

// ---------- hld.chat ----------
P({id:"sd38",tp:"sysd",c:"hld.chat",t:"Message ordering and read receipts",d:"M",pr:1,p:`Messages can arrive at a client out of order. Each message has a per-conversation sequence number. Write <code>Client</code> with <code>receive(seq, text)</code> returning the list of texts that can now be displayed in order (buffering gaps; duplicates ignored), and <code>unread(read_up_to)</code> returning how many displayed messages have seq > read_up_to.`,
sig:"Client()",st:R`class Client:
    def __init__(self):
        pass`,
setup:R`def scenario():
    c = Client()
    out = [c.receive(1, "hi"), c.receive(3, "you?"), c.receive(2, "how are"), c.receive(2, "how are"), c.receive(5, "late")]
    return out, c.unread(1), c.unread(3)`,
T:[["scenario()","([['hi'], [], ['how are', 'you?'], [], []], 2, 0)"],["Client().receive(2, 'x')","[]"],["(lambda c: (c.receive(1, 'a'), c.receive(2, 'b'), c.unread(0))[2])(Client())","2"]],
h:[`Keep next_seq (starts at 1) and a dict of buffered messages. After each receive, release while next_seq is buffered.`],
sol:R`class Client:
    def __init__(self):
        self.next_seq, self.buffer, self.shown = 1, {}, []

    def receive(self, seq, text):
        if seq < self.next_seq or seq in self.buffer:
            return []
        self.buffer[seq] = text
        out = []
        while self.next_seq in self.buffer:
            out.append(self.buffer.pop(self.next_seq))
            self.shown.append(self.next_seq)
            self.next_seq += 1
        return out

    def unread(self, read_up_to):
        return sum(1 for s in self.shown if s > read_up_to)`,
why:`Chat systems assign a sequence number per conversation on the server, so every device shows messages in the same order regardless of network delays. A gap tells the client to fetch the missing messages; "read up to seq N" makes read receipts and unread counts cheap.`,
w:["Sorting by client timestamps breaks when phone clocks disagree.","Server-assigned per-conversation sequence numbers.",["Ignore duplicates and old messages","Buffer out-of-order ones","Release consecutive messages from next_seq"],"Message 5 waits until 4 arrives (or is fetched)."]});

P({id:"sd39",tp:"sysd",c:"hld.chat",t:"Group message fan-out",d:"M",pr:2,p:`When a message is sent to a group, the server delivers it to online members' connections immediately and stores it in offline members' inboxes. Write <code>fanout(groups, online, events)</code>: events are <code>("msg", sender, group, text)</code>, <code>("online", user)</code> or <code>("offline", user)</code>. When a user comes online, their inbox is flushed to them. Return a dict user → list of texts they received in delivery order (senders don't receive their own messages).`,
sig:"fanout(groups, online, events)",
setup:R`G = {"team": ["ann", "bob", "cy"], "pair": ["ann", "bob"]}`,
T:[["fanout(G, {'ann', 'bob'}, [('msg', 'ann', 'team', 'hello'), ('online', 'cy'), ('offline', 'bob'), ('msg', 'cy', 'team', 'yo'), ('msg', 'ann', 'pair', 'psst'), ('online', 'bob')])","{'ann': ['yo'], 'bob': ['hello', 'yo', 'psst'], 'cy': ['hello']}"],["fanout(G, set(), [('msg', 'ann', 'pair', 'x')])","{'ann': [], 'bob': [], 'cy': []}"],["fanout(G, set(), [('msg', 'ann', 'pair', 'x'), ('online', 'bob')])['bob']","['x']"]],
h:[`Start every user (from all groups) with an empty received list and an empty inbox.`],
sol:R`def fanout(groups, online, events):
    online = set(online)
    users = sorted({u for members in groups.values() for u in members})
    got = {u: [] for u in users}
    inbox = {u: [] for u in users}
    for e in events:
        if e[0] == "msg":
            _, sender, group, text = e
            for u in groups[group]:
                if u == sender:
                    continue
                (got if u in online else inbox)[u].append(text)
        elif e[0] == "online":
            online.add(e[1])
            got[e[1]] += inbox[e[1]]
            inbox[e[1]] = []
        else:
            online.discard(e[1])
    return got`,
why:`Small groups fan out on write (one copy per member's inbox or connection). For huge groups or channels, systems store the message once and members read from the channel, the same trade-off as fan-out on write vs read in news feeds.`,
w:["Polling the database for every user's new messages.","Push to online users, queue for offline ones.",["Online members get it now","Offline members get it in their inbox","Flush the inbox when they reconnect"],"Push notifications to offline phones are a separate path in real apps."]});

// ---------- hld.feed ----------
P({id:"sd40",tp:"sysd",c:"hld.feed",t:"Build a feed by merging timelines",d:"M",pr:1,p:`Fan-out on read: a user's feed is built by merging the timelines of everyone they follow. Each timeline is a list of <code>(timestamp, post_id)</code> sorted newest first. Write <code>feed(timelines, following, n)</code> returning the n newest post ids across the followed users, using a heap so you never sort everything.`,
sig:"feed(timelines, following, n)",
setup:R`TL = {"ann": [(50, "a3"), (30, "a2"), (10, "a1")], "bob": [(45, "b2"), (5, "b1")], "cy": [(60, "c1")], "dan": [(100, "d1")]}`,
T:[["feed(TL, ['ann', 'bob', 'cy'], 4)","['c1', 'a3', 'b2', 'a2']"],["feed(TL, ['bob'], 5)","['b2', 'b1']"],["feed(TL, [], 3)","[]"],["feed(TL, ['ann', 'dan', 'zed'], 2)","['d1', 'a3']"]],
h:[`Push the newest post of each followed timeline into a heap keyed by −timestamp; pop the max and push that timeline's next post. This is k-way merge.`],
sol:R`import heapq
def feed(timelines, following, n):
    heap = []
    for u in following:
        tl = timelines.get(u, [])
        if tl:
            heapq.heappush(heap, (-tl[0][0], u, 0))
    out = []
    while heap and len(out) < n:
        _, u, i = heapq.heappop(heap)
        out.append(timelines[u][i][1])
        if i + 1 < len(timelines[u]):
            heapq.heappush(heap, (-timelines[u][i + 1][0], u, i + 1))
    return out`,
why:`Merging at read time is O(n log k) for k followed users. Fan-out on write instead pushes each post into followers' precomputed feeds, so reads are instant but celebrities with 100M followers make writes huge. Real systems mix both: precompute for most, merge celebrity posts at read time.`,
w:["Collecting every post from every followed user and sorting them all.","k-way merge with a heap of timeline heads.",["Push each timeline's newest post","Pop the newest overall, push that timeline's next","Stop after n"],"Users who don't exist or have no posts are skipped."]});

P({id:"sd41",tp:"sysd",c:"hld.feed",t:"Fan-out on write vs hybrid",d:"E",pr:1,p:`Given follower counts and a list of posts (author names), compute feed-write cost (number of feed inserts) for <b>push</b> (every post is inserted into every follower's feed) and <b>hybrid</b> (authors with more than <code>threshold</code> followers are not pushed; their posts are merged at read time instead). Return <code>(push_writes, hybrid_writes, pulled_authors)</code> where pulled_authors is the sorted list of authors handled at read time.`,
sig:"fanout_cost(followers, posts, threshold)",
setup:R`F = {"star": 50_000_000, "ann": 200, "bob": 1500}`,
T:[["fanout_cost(F, ['ann', 'star', 'bob', 'ann'], 10000)","(50001900, 1900, ['star'])"],["fanout_cost(F, ['ann'], 100)","(200, 0, ['ann'])"],["fanout_cost(F, [], 10)","(0, 0, [])"]],
h:[`Sum followers[author] over posts; for hybrid, skip authors above the threshold.`],
sol:R`def fanout_cost(followers, posts, threshold):
    push = sum(followers[a] for a in posts)
    hybrid = sum(followers[a] for a in posts if followers[a] <= threshold)
    pulled = sorted({a for a in posts if followers[a] > threshold})
    return push, hybrid, pulled`,
why:`One celebrity post costs 50 million feed writes under pure push, more than everyone else combined. The hybrid approach (used by Twitter) keeps reads fast for normal accounts and merges a handful of celebrity timelines on read.`,
w:["Pushing every post to every follower, including celebrities.","Push for normal users, pull for celebrities.",["Total push cost","Hybrid skips authors over the threshold","List the pulled authors"],"Pick the threshold from measured costs, not a guess."]});

// ---------- hld.youtube ----------
P({id:"sd42",tp:"sysd",c:"hld.youtube",t:"Adaptive bitrate selection",d:"M",pr:1,p:`A video player picks a quality for each segment. Write <code>pick(bitrates, throughput_kbps, buffer_s)</code>: available bitrates in kbps (sorted ascending). Use 80% of measured throughput as the budget; if the buffer is under 5 seconds, use only 50%. Pick the highest bitrate within the budget (the lowest if none fit). Then <code>simulate(bitrates, throughputs, segment_s=4)</code>: starting with an empty buffer, for each measured throughput pick a bitrate, download a segment (time = bitrate × segment_s ÷ throughput), drain the buffer by the download time (stalling if it hits 0), then add segment_s. Return <code>(picks, stall_seconds)</code> with stall rounded to 1 decimal.`,
sig:"pick(bitrates, throughput_kbps, buffer_s)",st:R`def pick(bitrates, throughput_kbps, buffer_s):
    pass

def simulate(bitrates, throughputs, segment_s=4):
    pass`,
setup:R`B = [300, 750, 1500, 3000, 6000]`,
T:[["pick(B, 5000, 20)","3000"],["pick(B, 5000, 2)","1500"],["pick(B, 200, 20)","300"],["simulate(B, [2000, 2000, 8000, 8000, 1000])","([750, 750, 6000, 6000, 750], 1.5)"]],
h:[`Stall: if download_time > buffer, stall += download_time − buffer and buffer = 0; else buffer −= download_time.`],
sol:R`def pick(bitrates, throughput_kbps, buffer_s):
    budget = throughput_kbps * (0.5 if buffer_s < 5 else 0.8)
    fit = [b for b in bitrates if b <= budget]
    return fit[-1] if fit else bitrates[0]

def simulate(bitrates, throughputs, segment_s=4):
    buf, stall, picks = 0.0, 0.0, []
    for t in throughputs:
        b = pick(bitrates, t, buf)
        picks.append(b)
        dl = b * segment_s / t
        if dl > buf:
            stall += dl - buf
            buf = 0.0
        else:
            buf -= dl
        buf += segment_s
    return picks, round(stall, 1)`,
why:`Videos are transcoded into several bitrates and cut into short segments (HLS/DASH), so the player can switch quality every few seconds. Players balance quality against stalls, which viewers hate far more than lower resolution.`,
w:["Always streaming the highest quality stalls on slow networks.","Choose per segment from throughput and buffer level.",["Budget = 80% of throughput (50% if the buffer is low)","Highest bitrate within budget","Simulate download time vs buffer to count stalls"],"The first segment always stalls a little: the buffer starts empty (that's startup delay)."]});

// ---------- hld.uber ----------
P({id:"sd43",tp:"sysd",c:"hld.uber",t:"Match riders to drivers",d:"M",pr:1,p:`Process events in order: <code>("driver", id, x, y)</code> (a driver becomes available at a position), <code>("ride", rider, x, y)</code> (match the nearest available driver by straight-line distance, ties by driver id; the driver becomes busy), <code>("done", driver_id, x, y)</code> (trip finished; the driver is available at the new position). Return a list of <code>(rider, driver or None)</code> for each ride request.`,
sig:"dispatch(events)",
T:[["dispatch([('driver', 'd1', 0, 0), ('driver', 'd2', 5, 5), ('ride', 'r1', 4, 4), ('ride', 'r2', 4, 4), ('ride', 'r3', 0, 0), ('done', 'd2', 1, 1), ('ride', 'r4', 0, 0)])","[('r1', 'd2'), ('r2', 'd1'), ('r3', None), ('r4', 'd2')]"],["dispatch([('ride', 'r', 0, 0)])","[('r', None)]"],["dispatch([('driver', 'b', 1, 0), ('driver', 'a', 0, 1), ('ride', 'r', 0, 0)])","[('r', 'a')]"]],
h:[`available: driver → (x, y). On ride, pick min by (distance, id) and delete from available.`],
sol:R`import math
def dispatch(events):
    available, out = {}, []
    for kind, who, x, y in events:
        if kind in ("driver", "done"):
            available[who] = (x, y)
        else:
            if not available:
                out.append((who, None))
                continue
            d = min(available, key=lambda k: (math.hypot(available[k][0] - x, available[k][1] - y), k))
            del available[d]
            out.append((who, d))
    return out`,
why:`The real system adds a geospatial index (geohash/H3 cells) to find nearby drivers fast, ETA by road network instead of straight lines, offers that drivers can decline, and locking so two riders can't get the same driver.`,
w:["Assigning the first free driver regardless of distance.","Nearest available driver; mark busy until done.",["Track available drivers and positions","On request, pick the nearest and remove it","On done, re-add at the drop-off point"],"Ties broken by id keep the result deterministic."]});

// ---------- hld.notification ----------
P({id:"sd44",tp:"sysd",c:"hld.notification",t:"Retries with backoff and a dead-letter queue",d:"M",pr:1,p:`A worker sends notifications through a flaky provider. <code>outcomes[msg]</code> is the list of results of successive attempts ("ok" or "fail"; missing entries mean "fail"). Attempt 1 happens at time 0; after a failure, wait <code>base × 2^(attempt−1)</code> seconds, capped at <code>cap</code>, before the next attempt. After <code>max_attempts</code> failures the message goes to the dead-letter queue. Return a dict msg → <code>("sent", time)</code> or <code>("dlq", time_of_last_attempt)</code>.`,
sig:"deliver(outcomes, base, cap, max_attempts)",
T:[["deliver({'a': ['ok'], 'b': ['fail', 'fail', 'ok'], 'c': []}, 1, 60, 4)","{'a': ('sent', 0), 'b': ('sent', 3), 'c': ('dlq', 7)}"],["deliver({'x': ['fail'] * 10}, 10, 30, 5)","{'x': ('dlq', 90)}"],["deliver({}, 1, 1, 1)","{}"]],
h:[`Loop attempts 1..max: if outcome is ok → sent at t; else t += min(cap, base × 2^(attempt−1)) unless it was the last attempt.`],
sol:R`def deliver(outcomes, base, cap, max_attempts):
    out = {}
    for msg, results in outcomes.items():
        t = 0
        for attempt in range(1, max_attempts + 1):
            ok = attempt <= len(results) and results[attempt - 1] == "ok"
            if ok:
                out[msg] = ("sent", t)
                break
            if attempt == max_attempts:
                out[msg] = ("dlq", t)
            else:
                t += min(cap, base * 2 ** (attempt - 1))
    return out`,
why:`Exponential backoff stops a struggling provider from being hammered; the cap bounds the wait; adding random jitter (not here, to keep tests deterministic) stops many clients retrying in lockstep. The dead-letter queue keeps failures visible instead of retrying forever.`,
w:["Retrying immediately in a tight loop makes outages worse.","Wait longer after each failure, up to a cap; give up into a DLQ.",["Try; on success record the time","On failure add the capped backoff","After max attempts, dead-letter it"],"Backoff waits are 1, 2, 4… so the 3rd attempt happens at t = 3."]});

// ---------- hld.crawler ----------
P({id:"sd45",tp:"sysd",c:"hld.crawler",t:"A polite web crawler",d:"M",pr:1,p:`Write <code>crawl(links, seeds, max_pages, disallow)</code>. <code>links</code> maps URL → list of URLs on that page. Crawl breadth-first from the seeds, never visiting a URL twice, skipping any URL whose path starts with a prefix in <code>disallow[host]</code> (robots.txt), and stopping after max_pages fetched. URLs look like "http://host/path". Return the list of fetched URLs in order.`,
sig:"crawl(links, seeds, max_pages, disallow)",
setup:R`L = {"http://a.com/": ["http://a.com/x", "http://b.com/", "http://a.com/private/1"],
     "http://a.com/x": ["http://a.com/", "http://a.com/y"],
     "http://b.com/": ["http://b.com/z", "http://a.com/x"],
     "http://a.com/y": [], "http://b.com/z": ["http://c.com/"]}
D = {"a.com": ["/private"]}`,
T:[["crawl(L, ['http://a.com/'], 10, D)","['http://a.com/', 'http://a.com/x', 'http://b.com/', 'http://a.com/y', 'http://b.com/z', 'http://c.com/']"],["crawl(L, ['http://a.com/'], 3, D)","['http://a.com/', 'http://a.com/x', 'http://b.com/']"],["crawl(L, ['http://a.com/private/1'], 5, D)","[]"]],
h:[`Split "http://host/path" with url.split("/", 3): host is part 2, path is "/" + part 3.`,`Mark URLs seen when enqueued so duplicates never enter the queue.`],
sol:R`from collections import deque
def allowed(url, disallow):
    parts = url.split("/", 3)
    host, path = parts[2], "/" + (parts[3] if len(parts) > 3 else "")
    return not any(path.startswith(p) for p in disallow.get(host, []))

def crawl(links, seeds, max_pages, disallow):
    q = deque(u for u in seeds if allowed(u, disallow))
    seen = set(q)
    out = []
    while q and len(out) < max_pages:
        url = q.popleft()
        out.append(url)
        for nxt in links.get(url, []):
            if nxt not in seen and allowed(nxt, disallow):
                seen.add(nxt)
                q.append(nxt)
    return out`,
why:`A real crawler's URL frontier adds per-host queues with delays (politeness), priority (important pages first), a Bloom filter or URL database for "seen", content hashing to skip duplicate pages, and re-crawl schedules.`,
w:["Recursively following links without a seen-set loops forever.","BFS with a seen set and robots rules.",["Queue the allowed seeds","Pop, fetch, enqueue unseen allowed links","Stop at max_pages"],"Check robots rules before enqueueing, not after fetching."]});

// ---------- hld.typeahead ----------
P({id:"sd46",tp:"sysd",c:"hld.typeahead",t:"Autocomplete with a trie",d:"M",pr:1,p:`Write <code>Typeahead</code> with <code>add(query, count=1)</code> (adds to that query's frequency) and <code>suggest(prefix, k=3)</code> returning up to k queries starting with prefix, by frequency descending, then alphabetically. Store queries in a trie and cache the top k at each node so suggest doesn't walk the whole subtree.`,
sig:"Typeahead()",st:R`class Typeahead:
    def __init__(self):
        pass`,
setup:R`def ta():
    t = Typeahead()
    for q, c in [("python", 50), ("pytorch", 30), ("pycharm", 30), ("pandas", 40), ("python list", 20), ("java", 25)]:
        t.add(q, c)
    return t`,
T:[["ta().suggest('py')","['python', 'pycharm', 'pytorch']"],["ta().suggest('p', 2)","['python', 'pandas']"],["ta().suggest('python')","['python', 'python list']"],["ta().suggest('x')","[]"],["(lambda t: (t.add('pytorch', 25), t.suggest('py', 2))[1])(ta())","['pytorch', 'python']"]],
h:[`Each node keeps children and a list "top" of (−count, query) for queries in its subtree. After updating a query's count, walk its path and refresh each node's top list (replace the entry, sort, trim to k).`],
sol:R`class Typeahead:
    K = 10

    def __init__(self):
        self.root = {"kids": {}, "top": []}
        self.counts = {}

    def add(self, query, count=1):
        self.counts[query] = self.counts.get(query, 0) + count
        node = self.root
        for ch in [""] + list(query):
            if ch:
                node = node["kids"].setdefault(ch, {"kids": {}, "top": []})
            top = [e for e in node["top"] if e[1] != query]
            top.append((-self.counts[query], query))
            node["top"] = sorted(top)[:self.K]

    def suggest(self, prefix, k=3):
        node = self.root
        for ch in prefix:
            node = node["kids"].get(ch)
            if node is None:
                return []
        return [q for _, q in node["top"][:k]]`,
why:`Typeahead must answer in a few milliseconds per keystroke. Precomputing the top suggestions per prefix makes reads O(prefix length). At scale, counts are aggregated offline from query logs, and the trie (or a prefix → suggestions table) is rebuilt periodically and cached at the edge.`,
w:["Scanning all queries for each keystroke.","A trie with the best completions cached at each node.",["Walk/create the path for the query","Update each node's top list","suggest walks the prefix and reads the cache"],"Caching the top 10 per node supports any k ≤ 10 without walking subtrees."]});

// ---------- hld.dropbox ----------
P({id:"sd47",tp:"sysd",c:"hld.dropbox",t:"Upload only the changed chunks",d:"M",pr:1,p:`Files are split into fixed-size chunks identified by their SHA-256 hash. Write <code>chunks(data, size)</code> returning the list of chunk hashes (hex) for a bytes object, and <code>sync_plan(local, server_hashes, size)</code> returning <code>(to_upload, manifest)</code>: to_upload is the list of indexes of chunks the server doesn't already have (by hash, from any file), and manifest is the full hash list.`,
sig:"sync_plan(local, server_hashes, size)",st:R`import hashlib

def chunks(data, size):
    pass

def sync_plan(local, server_hashes, size):
    pass`,
setup:R`import hashlib
OLD = b"aaaabbbbccccdddd"
NEW = b"aaaaXbbbccccdddd"`,
T:[["len(chunks(OLD, 4))","4"],["chunks(b'abc', 2) == [hashlib.sha256(b'ab').hexdigest(), hashlib.sha256(b'c').hexdigest()]","True"],["sync_plan(NEW, set(chunks(OLD, 4)), 4)[0]","[1]"],["sync_plan(b'', set(), 4)","([], [])"],["sync_plan(b'zzzzzzzz', set(), 4)[0]","[0]"]],
h:[`chunks: hash data[i:i+size] for i in range(0, len, size).`,`Also skip uploading a chunk that already appeared earlier in this same file (the last test).`],
sol:R`import hashlib

def chunks(data, size):
    return [hashlib.sha256(data[i:i + size]).hexdigest() for i in range(0, len(data), size)]

def sync_plan(local, server_hashes, size):
    manifest = chunks(local, size)
    have = set(server_hashes)
    upload = []
    for i, h in enumerate(manifest):
        if h not in have:
            upload.append(i)
            have.add(h)
    return upload, manifest`,
why:`Editing one byte of a 1 GB file uploads one 4 MB chunk, not the whole file, and identical chunks across files and users are stored once (deduplication). Fixed-size chunks break when bytes are inserted (everything after shifts), so Dropbox-like systems use content-defined chunking with rolling hashes.`,
w:["Re-uploading whole files on every change.","Hash chunks; upload only hashes the server lacks.",["Split into chunks and hash each","Compare with the server's known hashes","Upload missing chunks, send the manifest"],"Inserting a byte shifts every later fixed chunk; content-defined chunking fixes that."]});

P({id:"sd48",tp:"sysd",c:"hld.dropbox",t:"Detect edit conflicts",d:"M",pr:2,p:`Each device remembers the file version it last synced. Uploads are <code>(device, base_version, content)</code> processed in order by the server, which starts at version 1 with content "v1". If base_version equals the server's current version, the upload becomes the new version (current + 1). Otherwise it's a conflict: the server keeps its version and saves the upload as a conflicted copy named <code>"file (DEVICE's conflicted copy)"</code>. Return <code>(final_version, final_content, conflicted_copies)</code>.`,
sig:"sync(uploads)",
T:[["sync([('laptop', 1, 'A'), ('phone', 1, 'B'), ('phone', 2, 'C')])","(3, 'C', [('file (phone\\'s conflicted copy)', 'B')])"],["sync([])","(1, 'v1', [])"],["sync([('a', 1, 'x'), ('b', 2, 'y'), ('c', 3, 'z')])","(4, 'z', [])"]],
h:[`This is optimistic concurrency control: compare the base version, accept or fork.`],
sol:R`def sync(uploads):
    version, content, copies = 1, "v1", []
    for device, base, new in uploads:
        if base == version:
            version += 1
            content = new
        else:
            copies.append((f"file ({device}'s conflicted copy)", new))
    return version, content, copies`,
why:`File sync can't silently merge arbitrary files, so when two devices edit the same version, one wins and the other is kept as a conflicted copy for the user to resolve. Collaborative editors avoid this with OT or CRDTs that merge edits automatically.`,
w:["Last write wins silently loses the other device's edits.","Compare base versions; keep both on conflict.",["Matching base → new version","Stale base → conflicted copy","Return the final state and the copies"],"The phone's second upload is based on version 2 after it synced, so it's accepted."]});

// ---------- hld.ticketmaster ----------
P({id:"sd49",tp:"sysd",c:"hld.ticketmaster",t:"Virtual waiting room",d:"E",pr:1,p:`For a big on-sale, users join a queue in arrival order and are admitted <code>rate</code> per minute starting at minute 0. Users who arrive after their slot would have opened are admitted at their arrival minute (if capacity remains that minute) or the next minute with room. Write <code>admit(arrivals, rate)</code>: arrivals is a list of <code>(user, minute)</code> sorted by minute; return a dict user → admission minute.`,
sig:"admit(arrivals, rate)",
T:[["admit([('a', 0), ('b', 0), ('c', 0), ('d', 0), ('e', 0)], 2)","{'a': 0, 'b': 0, 'c': 1, 'd': 1, 'e': 2}"],["admit([('a', 0), ('b', 5), ('c', 5)], 1)","{'a': 0, 'b': 5, 'c': 6}"],["admit([], 3)","{}"]],
h:[`Track the current admission minute and how many were admitted in it. For each user: minute = max(current, arrival); reset the count when the minute changes; if the minute is full, move to the next.`],
sol:R`def admit(arrivals, rate):
    out, minute, used = {}, 0, 0
    for user, arrived in arrivals:
        if arrived > minute:
            minute, used = arrived, 0
        if used == rate:
            minute, used = minute + 1, 0
        out[user] = minute
        used += 1
    return out`,
why:`When millions hit "buy" at 10:00, letting everyone in melts the booking system. A waiting room admits users at the rate the backend can handle, gives fairness (first come, first served) and makes bots easier to filter.`,
w:["Letting every user hit the seat-selection service at once.","Queue users and admit a fixed number per minute.",["Admission minute = max(current, arrival)","Advance when the minute is full","Record each user's minute"],"Rate is set from the backend's measured capacity."]});

P({id:"sd50",tp:"sysd",c:"hld.ticketmaster",t:"Prevent overselling",d:"M",pr:1,p:`Concurrent purchase requests read the remaining count, then write it back. Simulate interleavings: <code>ops</code> is a list of <code>(request, step)</code>, step "read" or "write". In <b>naive</b> mode, a write sets remaining = (value that request read) − 1 and the request succeeds if what it read was > 0. In <b>atomic</b> mode, a write is a conditional decrement (<code>UPDATE ... SET n = n - 1 WHERE n > 0</code>): it succeeds only if remaining > 0 right now. Return <code>(tickets_sold, remaining)</code>.`,
sig:"sell(start, ops, mode)",
setup:R`OPS = [("r1", "read"), ("r2", "read"), ("r1", "write"), ("r2", "write")]`,
T:[["sell(1, OPS, 'naive')","(2, 0)"],["sell(1, OPS, 'atomic')","(1, 0)"],["sell(5, OPS, 'naive')","(2, 4)"],["sell(5, OPS, 'atomic')","(2, 3)"]],
h:[`Keep a dict request → value read. Naive write uses the stale read value; atomic write checks the live value.`],
sol:R`def sell(start, ops, mode):
    remaining, seen, sold = start, {}, 0
    for req, step in ops:
        if step == "read":
            seen[req] = remaining
        elif mode == "naive":
            if seen[req] > 0:
                remaining = seen[req] - 1
                sold += 1
        else:
            if remaining > 0:
                remaining -= 1
                sold += 1
    return sold, remaining`,
why:`Read-modify-write races sell the last ticket twice (and with 5 tickets, two sales only decrement once: a lost update). Atomic conditional updates, row locks or a unique constraint per seat fix it; at extreme scale, inventory is pre-split into buckets or reserved in Redis with atomic operations.`,
w:["SELECT the count, check it in code, then UPDATE.","Make the check and the decrement one atomic operation.",["Naive: write back stale_read − 1","Atomic: decrement only if > 0 now","Count successful sales"],"Naive with 5 tickets sold 2 but remaining shows 4: a lost update."]});

// ---------- hld.payment ----------
P({id:"sd51",tp:"sysd",c:"hld.payment",t:"A double-entry ledger",d:"M",pr:1,p:`Write <code>Ledger</code> with <code>transfer(txn_id, src, dst, amount)</code>: records two entries (debit src, credit dst) atomically. Amounts are integer cents and must be positive; a repeated txn_id is ignored (idempotent) and returns "duplicate"; a transfer that would make a non-"external" account negative returns "insufficient" and records nothing; otherwise "ok". <code>balance(acct)</code> sums an account's entries; <code>check()</code> returns True if all entries sum to zero.`,
sig:"Ledger()",st:R`class Ledger:
    def __init__(self):
        pass`,
setup:R`def scenario():
    L = Ledger()
    r = [L.transfer("t1", "external", "ann", 10000), L.transfer("t2", "ann", "bob", 2500),
         L.transfer("t2", "ann", "bob", 2500), L.transfer("t3", "bob", "ann", 9999), L.transfer("t4", "ann", "bob", 0)]
    return r, L.balance("ann"), L.balance("bob"), L.balance("external"), L.check()`,
T:[["scenario()","(['ok', 'ok', 'duplicate', 'insufficient', 'invalid'], 7500, 2500, -10000, True)"],["Ledger().balance('x')","0"],["Ledger().check()","True"]],
h:[`Entries: a list of (txn_id, account, signed amount). Check validity before appending anything.`,`Zero or negative amounts return "invalid".`],
sol:R`class Ledger:
    def __init__(self):
        self.entries, self.txns = [], set()

    def balance(self, acct):
        return sum(a for _, acc, a in self.entries if acc == acct)

    def transfer(self, txn_id, src, dst, amount):
        if txn_id in self.txns:
            return "duplicate"
        if not isinstance(amount, int) or amount <= 0:
            return "invalid"
        if src != "external" and self.balance(src) < amount:
            return "insufficient"
        self.entries += [(txn_id, src, -amount), (txn_id, dst, amount)]
        self.txns.add(txn_id)
        return "ok"

    def check(self):
        return sum(a for _, _, a in self.entries) == 0`,
why:`Money is never created or destroyed: every movement has equal and opposite entries, so the ledger always sums to zero and any bug shows up as an imbalance. Entries are append-only (corrections are new entries), amounts are integers, and idempotency keys stop retries from moving money twice.`,
w:["Updating a single balance column loses history and hides bugs.","Append paired debit/credit entries; derive balances.",["Reject duplicates and invalid amounts","Check funds before writing","Append both entries together"],"In a database, the two inserts and the balance check share one transaction."]});

P({id:"sd52",tp:"sysd",c:"hld.payment",t:"Reconcile with the payment provider",d:"E",pr:1,p:`Every night you compare your records with the provider's settlement report. Both are dicts payment_id → amount in cents. Write <code>reconcile(ours, theirs)</code> returning a dict with sorted lists: <code>"missing_at_provider"</code> (in ours only), <code>"missing_in_ours"</code> (in theirs only), and <code>"amount_mismatch"</code> (ids in both with different amounts).`,
sig:"reconcile(ours, theirs)",
T:[["reconcile({'p1': 500, 'p2': 700, 'p3': 100}, {'p1': 500, 'p2': 750, 'p4': 30})","{'missing_at_provider': ['p3'], 'missing_in_ours': ['p4'], 'amount_mismatch': ['p2']}"],["reconcile({}, {})","{'missing_at_provider': [], 'missing_in_ours': [], 'amount_mismatch': []}"],["reconcile({'a': 1}, {'a': 1})['amount_mismatch']","[]"]],
h:[`Set operations on the keys.`],
sol:R`def reconcile(ours, theirs):
    a, b = set(ours), set(theirs)
    return {"missing_at_provider": sorted(a - b),
            "missing_in_ours": sorted(b - a),
            "amount_mismatch": sorted(k for k in a & b if ours[k] != theirs[k])}`,
why:`Distributed payments go wrong in ways no single transaction can catch: timeouts where the provider charged but you didn't record it, webhooks lost, partial refunds. Reconciliation is the safety net every payment system runs.`,
w:["Trusting that every API call and webhook succeeded.","Compare both sides' records and investigate differences.",["Ids only on our side","Ids only on theirs","Ids on both with different amounts"],"Each category needs a different fix: retry, record, or investigate."]});

// ---------- hld.leaderboard ----------
P({id:"sd53",tp:"sysd",c:"hld.leaderboard",t:"Leaderboard with ranks",d:"M",pr:1,p:`Write <code>Leaderboard</code> with <code>add(player, points)</code> (adds to the player's score), <code>top(k)</code> (list of (player, score), highest first, ties by name), and <code>rank(player)</code> (1-based position in that order, or None). Keep a sorted list of (−score, player) maintained with <code>bisect</code> so top and rank don't re-sort.`,
sig:"Leaderboard()",st:R`import bisect

class Leaderboard:
    def __init__(self):
        pass`,
setup:R`def lb():
    L = Leaderboard()
    for p, s in [("ann", 50), ("bob", 80), ("cy", 50), ("dan", 10), ("ann", 40)]:
        L.add(p, s)
    return L`,
T:[["lb().top(3)","[('ann', 90), ('bob', 80), ('cy', 50)]"],["lb().rank('cy')","3"],["lb().rank('zed')","None"],["(lambda L: (L.add('dan', 100), L.top(2), L.rank('ann'))[1:])(lb())","([('dan', 110), ('ann', 90)], 2)"]],
h:[`On add: if the player exists, remove (−old, player) from the list (bisect_left finds it), then insort (−new, player).`],
sol:R`import bisect

class Leaderboard:
    def __init__(self):
        self.scores, self.order = {}, []

    def add(self, player, points):
        if player in self.scores:
            old = (-self.scores[player], player)
            del self.order[bisect.bisect_left(self.order, old)]
        self.scores[player] = self.scores.get(player, 0) + points
        bisect.insort(self.order, (-self.scores[player], player))

    def top(self, k):
        return [(p, -s) for s, p in self.order[:k]]

    def rank(self, player):
        if player not in self.scores:
            return None
        return bisect.bisect_left(self.order, (-self.scores[player], player)) + 1`,
why:`Redis sorted sets (ZADD, ZREVRANGE, ZREVRANK) do exactly this with a skip list in O(log n). For millions of players with real-time updates, shard by game or region, and compute approximate global ranks from score histograms.`,
w:["Sorting all players on every request.","Keep players in a sorted structure and update incrementally.",["Remove the old entry","Insert the new one in order","top = slice; rank = binary search"],"Python list insert is O(n) for memory moves; a skip list or balanced tree makes it O(log n)."]});

// ---------- hld.ratelimiter ----------
P({id:"sd54",tp:"sysd",c:"hld.ratelimiter",t:"Rate limiting with a shared store",d:"M",pr:1,p:`Several API gateways share one Redis-like store. Write <code>Store</code> with <code>incr(key, now)</code> (returns the new count; missing or expired keys start from 0) and <code>expire(key, seconds, now)</code>. Then write <code>allow(store, user, now, limit, window)</code>: fixed window rate limiting where the key is <code>f"rl:{user}:{now // window}"</code>; on the first increment set the expiry to window seconds. Allow if the count is ≤ limit.`,
sig:"allow(store, user, now, limit, window)",st:R`class Store:
    def __init__(self):
        pass

    def incr(self, key, now):
        pass

    def expire(self, key, seconds, now):
        pass

def allow(store, user, now, limit, window):
    pass`,
setup:R`def run(times, limit=3, window=60):
    s = Store()
    return [allow(s, "u", t, limit, window) for t in times]`,
T:[["run([0, 1, 2, 3])","[True, True, True, False]"],["run([0, 1, 2, 3, 60, 61])","[True, True, True, False, True, True]"],["(lambda s: (s.incr('k', 0), s.expire('k', 10, 0), s.incr('k', 5), s.incr('k', 10)))(Store())","(1, None, 2, 1)"]],
h:[`Store key → [count, expires_at or None]. A key is expired when now ≥ expires_at.`],
sol:R`class Store:
    def __init__(self):
        self.data = {}

    def _live(self, key, now):
        e = self.data.get(key)
        if e and e[1] is not None and now >= e[1]:
            del self.data[key]
            return None
        return e

    def incr(self, key, now):
        e = self._live(key, now)
        if e is None:
            e = self.data[key] = [0, None]
        e[0] += 1
        return e[0]

    def expire(self, key, seconds, now):
        if self._live(key, now):
            self.data[key][1] = now + seconds

def allow(store, user, now, limit, window):
    key = f"rl:{user}:{now // window}"
    count = store.incr(key, now)
    if count == 1:
        store.expire(key, window, now)
    return count <= limit`,
why:`A central store makes limits global across gateways. INCR is atomic in Redis, so concurrent gateways can't double count; the expiry cleans up old windows. In real Redis, do INCR and EXPIRE in a Lua script or MULTI so a crash between them can't leave a key without expiry.`,
w:["Each gateway counting locally lets a user get limit × number of gateways.","One atomic counter per user per window in a shared store.",["Key by user and window index","Atomic increment; set expiry on the first","Allow while count ≤ limit"],"If the store is down, decide whether to fail open (allow) or closed (deny)."]});

// ---------- hld.llmapp ----------
P({id:"sd55",tp:"sysd",c:"hld.llmapp",t:"Fit the conversation into the context window",d:"M",pr:1,p:`An LLM call must fit a token budget. Messages are <code>(role, text)</code>; count tokens as the number of whitespace-separated words + 4 per message (overhead). Write <code>fit(messages, budget, reserve)</code>: always keep the first message if it's the "system" message, always keep the latest message, then add earlier messages from newest to oldest while the total stays ≤ budget − reserve (reserve is for the reply). Return the kept messages in original order, or None if even the required ones don't fit.`,
sig:"fit(messages, budget, reserve)",
setup:R`M = [("system", "You are helpful"), ("user", "hi there"), ("assistant", "hello how can I help"), ("user", "explain caching in one line"), ("assistant", "store results to reuse them"), ("user", "and CDNs?")]`,
T:[["fit(M, 40, 10)","[('system', 'You are helpful'), ('assistant', 'store results to reuse them'), ('user', 'and CDNs?')]"],["len(fit(M, 1000, 100))","6"],["fit(M, 15, 5)","None"],["fit([('user', 'one two')], 6, 0)","[('user', 'one two')]"]],
h:[`tokens(m) = len(text.split()) + 4. Required: system (if first) + last. Then walk the middle messages backwards.`,`Stop at the first message that doesn't fit, so the kept history stays contiguous.`],
sol:R`def fit(messages, budget, reserve):
    cost = lambda m: len(m[1].split()) + 4
    limit = budget - reserve
    head = [messages[0]] if messages and messages[0][0] == "system" and len(messages) > 1 else []
    last = messages[-1]
    used = sum(cost(m) for m in head) + cost(last)
    if used > limit:
        return None
    middle = messages[len(head):-1]
    kept = []
    for m in reversed(middle):
        if used + cost(m) > limit:
            break
        kept.append(m)
        used += cost(m)
    return head + kept[::-1] + [last]`,
why:`LLM products constantly juggle the context window: system instructions, recent turns, retrieved documents and room for the answer. Beyond truncation, real apps summarise older turns, retrieve relevant history (RAG), and cache the stable prefix (prompt caching) to cut cost and latency.`,
w:["Sending the whole history until the API rejects it.","Keep what matters most within a token budget.",["System prompt and latest message are required","Add history newest-first while it fits","Reserve tokens for the reply"],"Use the model's real tokenizer in production; word counts are a rough stand-in."]});

P({id:"sd56",tp:"sysd",c:"hld.llmapp",t:"Parse a streamed response (SSE)",d:"E",pr:1,p:`Streaming LLM APIs send Server-Sent Events: lines like <code>data: {"delta": "Hel"}</code>, blank lines between events, comment lines starting with ":", and a final <code>data: [DONE]</code>. The network may split the stream at any byte. Write <code>assemble(chunks)</code> that takes the raw text chunks in order and returns the full concatenated text from all deltas (ignore anything after [DONE]).`,
sig:"assemble(chunks)",
setup:R`import json
RAW = ': keep-alive\n\ndata: {"delta": "Hel"}\n\ndata: {"delta": "lo, "}\n\ndata: {"delta": "world"}\n\ndata: [DONE]\n\ndata: {"delta": "IGNORED"}\n\n'
def split_every(s, n):
    return [s[i:i + n] for i in range(0, len(s), n)]`,
T:[["assemble([RAW])","'Hello, world'"],["assemble(split_every(RAW, 7))","'Hello, world'"],["assemble(split_every(RAW, 1))","'Hello, world'"],["assemble([])","''"]],
h:[`Join everything into a buffer and process complete lines only; keep the incomplete tail for the next chunk. (Or, since all chunks are given, join them first.)`],
sol:R`import json
def assemble(chunks):
    buf, out = "", []
    for chunk in chunks:
        buf += chunk
        while "\n" in buf:
            line, buf = buf.split("\n", 1)
            if not line.startswith("data: "):
                continue
            payload = line[len("data: "):]
            if payload == "[DONE]":
                return "".join(out)
            out.append(json.loads(payload)["delta"])
    return "".join(out)`,
why:`Streaming tokens as they're generated makes a 20-second answer feel instant. Clients must buffer partial lines, because TCP doesn't respect message boundaries; that's the classic framing problem.`,
w:["Parsing each network chunk as if it were a whole event breaks on split lines.","Buffer until a newline, then parse complete lines.",["Append the chunk to a buffer","Process each complete line","Stop at [DONE]"],"json.loads fails on half a line, so never parse before the newline."]});

// ---------- hld.scheduler ----------
P({id:"sd57",tp:"sysd",c:"hld.scheduler",t:"Run recurring jobs in order",d:"M",pr:1,p:`Jobs are <code>(name, first_run, interval)</code>. Write <code>schedule(jobs, until)</code> returning the list of <code>(time, name)</code> runs with time ≤ until, in time order (ties by name), using a heap of next-run times.`,
sig:"schedule(jobs, until)",
T:[["schedule([('backup', 0, 10), ('email', 5, 5)], 20)","[(0, 'backup'), (5, 'email'), (10, 'backup'), (10, 'email'), (15, 'email'), (20, 'backup'), (20, 'email')]"],["schedule([('x', 100, 1)], 50)","[]"],["schedule([('b', 0, 3), ('a', 0, 3)], 3)","[(0, 'a'), (0, 'b'), (3, 'a'), (3, 'b')]"]],
h:[`heap of (next_time, name, interval). Pop, record, push (next_time + interval, ...) while time ≤ until.`],
sol:R`import heapq
def schedule(jobs, until):
    heap = [(first, name, interval) for name, first, interval in jobs]
    heapq.heapify(heap)
    out = []
    while heap and heap[0][0] <= until:
        t, name, interval = heapq.heappop(heap)
        out.append((t, name))
        heapq.heappush(heap, (t + interval, name, interval))
    return out`,
why:`A distributed scheduler adds what this loop lacks: durable job storage, many workers claiming due jobs (with leases so a crashed worker's job is retried), exactly-one execution per slot (unique constraint on job + scheduled time), and handling of missed runs after downtime.`,
w:["Scanning every job every second.","A min-heap ordered by next run time.",["Heap of (time, name, interval)","Pop due jobs, record, reschedule","Stop when the next job is after until"],"Including the name in the tuple gives deterministic tie-breaking."]});

P({id:"sd58",tp:"sysd",c:"hld.scheduler",t:"Leases: recover from crashed workers",d:"M",pr:1,p:`Workers claim jobs with a lease (like SQS's visibility timeout). Events: <code>("claim", worker, t)</code> (the worker takes the lowest-numbered job that's unclaimed or whose lease expired: claimed_at + lease ≤ t), <code>("done", worker, t)</code> (completes the job it holds, if its lease hasn't expired; otherwise the completion is rejected). Jobs are numbered 1..n. Return <code>(log, completed)</code>: log lists <code>(worker, job or None)</code> per claim, completed is the sorted list of completed job numbers.`,
sig:"leases(n, lease, events)",
T:[["leases(2, 10, [('claim', 'w1', 0), ('claim', 'w2', 1), ('claim', 'w3', 2), ('claim', 'w3', 10), ('done', 'w3', 12), ('done', 'w1', 13), ('done', 'w2', 5)])","([('w1', 1), ('w2', 2), ('w3', None), ('w3', 1)], [1, 2])"],["leases(1, 5, [('claim', 'a', 0), ('done', 'a', 1), ('claim', 'b', 2)])","([('a', 1), ('b', None)], [1])"],["leases(0, 5, [('claim', 'a', 0)])","([('a', None)], [])"]],
h:[`State per job: done flag, holder, claimed_at. A worker holds at most one job.`],
sol:R`def leases(n, lease, events):
    jobs = {j: {"done": False, "holder": None, "at": None} for j in range(1, n + 1)}
    log = []
    for kind, w, t in events:
        if kind == "claim":
            pick = None
            for j in range(1, n + 1):
                s = jobs[j]
                if not s["done"] and (s["holder"] is None or s["at"] + lease <= t):
                    pick = j
                    break
            if pick:
                jobs[pick]["holder"], jobs[pick]["at"] = w, t
            log.append((w, pick))
        else:
            for j, s in jobs.items():
                if s["holder"] == w and not s["done"] and s["at"] + lease > t:
                    s["done"] = True
                    break
    return log, sorted(j for j, s in jobs.items() if s["done"])`,
why:`If a worker dies mid-job, its lease expires and another worker picks the job up, so no job is lost. The cost: a slow (not dead) worker may finish after its lease ended, so the job can run twice. Jobs must be idempotent, or completions checked against the lease as here.`,
w:["Marking a job taken forever: a crashed worker loses it.","Claims expire; expired jobs are claimable again.",["Claim the first job that's free or expired","Done only counts if the lease is still valid","Report claims and completed jobs"],"w1's lease on job 1 expired at 10, so w3 took it and w1's late completion is rejected."]});

// ---------- hld.docs ----------
P({id:"sd59",tp:"sysd",c:"hld.docs",t:"Operational transformation for inserts",d:"H",pr:1,p:`Two users edit the same text concurrently. An operation is <code>("ins", pos, text, site)</code>. Write <code>transform(a, b)</code> returning a version of operation a adjusted to apply after b has already been applied: if b inserted before a's position (or at the same position with a smaller site id), shift a right by len(b's text). Then <code>apply(doc, op)</code>. Both sides apply their own op then the other's transformed op and must converge.`,
sig:"transform(a, b)",st:R`def apply(doc, op):
    pass

def transform(a, b):
    pass`,
setup:R`def converge(doc, a, b):
    left = apply(apply(doc, a), transform(b, a))
    right = apply(apply(doc, b), transform(a, b))
    return left, right`,
T:[["converge('abc', ('ins', 1, 'X', 1), ('ins', 2, 'Y', 2))","('aXbYc', 'aXbYc')"],["converge('abc', ('ins', 1, 'X', 1), ('ins', 1, 'Y', 2))","('aXYbc', 'aXYbc')"],["converge('', ('ins', 0, 'hi', 2), ('ins', 0, 'yo', 1))","('yohi', 'yohi')"],["transform(('ins', 5, 'z', 1), ('ins', 0, 'abc', 2))","('ins', 8, 'z', 1)"]],
h:[`apply: doc[:pos] + text + doc[pos:]. Ties at the same position need a consistent rule on both sides: the lower site id goes first.`],
sol:R`def apply(doc, op):
    _, pos, text, _ = op
    return doc[:pos] + text + doc[pos:]

def transform(a, b):
    _, pa, ta, sa = a
    _, pb, tb, sb = b
    if pb < pa or (pb == pa and sb < sa):
        return ("ins", pa + len(tb), ta, sa)
    return a`,
why:`Google Docs uses operational transformation: each client applies edits locally (instant feedback) and the server transforms concurrent operations so every copy converges. CRDTs (used by Figma-style and local-first apps) reach the same goal by giving every character a unique, ordered id.`,
w:["Applying the other user's raw position inserts text in the wrong place.","Shift positions to account for what the other side already did.",["Insert before mine → shift mine right","Same position → tie-break by site id","Both orders converge to the same text"],"Without a deterministic tie-break, the two sides end up with XY vs YX."]});

// ---------- dist.intro ----------
P({id:"sd60",tp:"sysd",c:"dist.intro",t:"Timeouts are ambiguous",d:"E",pr:1,p:`A client charges a card and retries on timeout until it gets a response. Each attempt's fate is "ok" (processed, response received), "lost_request" (never reached the server) or "lost_response" (processed, but the reply was lost: looks like a timeout). Write <code>charges(attempts, idempotent)</code> returning how many times the card was actually charged. With idempotent=True, the server recognises retries (same idempotency key) and charges at most once.`,
sig:"charges(attempts, idempotent)",
T:[["charges(['lost_response', 'lost_response', 'ok'], False)","3"],["charges(['lost_response', 'lost_response', 'ok'], True)","1"],["charges(['lost_request', 'ok'], False)","1"],["charges(['lost_request', 'lost_request'], True)","0"]],
h:[`Every attempt that reached the server (ok or lost_response) is processed.`],
sol:R`def charges(attempts, idempotent):
    processed = sum(1 for a in attempts if a in ("ok", "lost_response"))
    return min(processed, 1) if idempotent else processed`,
why:`From the client's side, a lost request and a lost response look identical: a timeout. The client can't know whether the charge happened, so retries must be safe. That's why idempotency is fundamental in distributed systems.`,
w:["Treating a timeout as \"it failed\" and retrying blindly.","Make retries idempotent so the ambiguity doesn't matter.",["Count attempts that reached the server","Without idempotency each one charges","With it, at most one"],"The last test: the server never saw anything, so no charge."]});

// ---------- dist.consistency ----------
P({id:"sd61",tp:"sysd",c:"dist.consistency",t:"Spot consistency violations",d:"M",pr:1,p:`A client's history is a list of <code>("w", version)</code> (the client wrote that version) and <code>("r", version)</code> (a read returned that version). Write <code>violations(history)</code> returning a sorted list of the guarantees broken: <code>"read-your-writes"</code> (a read returned a version older than the client's latest write) and <code>"monotonic-reads"</code> (a read returned a version older than an earlier read).`,
sig:"violations(history)",
T:[["violations([('w', 5), ('r', 3)])","['read-your-writes']"],["violations([('r', 4), ('r', 2)])","['monotonic-reads']"],["violations([('w', 2), ('r', 3), ('r', 1)])","['monotonic-reads', 'read-your-writes']"],["violations([('w', 1), ('r', 1), ('r', 2)])","[]"]],
h:[`Track the highest written version and the highest read version so far.`],
sol:R`def violations(history):
    wrote = read = 0
    bad = set()
    for op, v in history:
        if op == "w":
            wrote = max(wrote, v)
        else:
            if v < wrote:
                bad.add("read-your-writes")
            if v < read:
                bad.add("monotonic-reads")
            read = max(read, v)
    return sorted(bad)`,
why:`Eventual consistency only promises replicas converge eventually; session guarantees like read-your-writes and monotonic reads are what make it bearable for users. Systems provide them with sticky routing to one replica or by tracking versions in the client session.`,
w:["Assuming \"eventually consistent\" means \"usually fine\".","Name and check the specific guarantees.",["Remember the latest write and the highest read","Read older than my write → RYW broken","Read older than a previous read → monotonic reads broken"],"Read 1 after reading 3 means time went backwards for the user."]});

// ---------- dist.quorum ----------
P({id:"sd62",tp:"sysd",c:"dist.quorum",t:"Analyse a quorum configuration",d:"E",pr:1,p:`Write <code>quorum(n, r, w)</code> returning a dict: <code>"overlap"</code> (R + W > N, so reads see the latest write), <code>"no_conflicting_writes"</code> (W > N/2, so two writes can't both succeed on disjoint sets), <code>"write_tolerates"</code> (how many replicas can be down and writes still succeed) and <code>"read_tolerates"</code>.`,
sig:"quorum(n, r, w)",
T:[["quorum(3, 2, 2)","{'overlap': True, 'no_conflicting_writes': True, 'write_tolerates': 1, 'read_tolerates': 1}"],["quorum(3, 1, 1)","{'overlap': False, 'no_conflicting_writes': False, 'write_tolerates': 2, 'read_tolerates': 2}"],["quorum(5, 1, 5)","{'overlap': True, 'no_conflicting_writes': True, 'write_tolerates': 0, 'read_tolerates': 4}"],["quorum(4, 2, 2)['overlap']","False"]],
h:[`write_tolerates = n − w; read_tolerates = n − r.`],
sol:R`def quorum(n, r, w):
    return {"overlap": r + w > n, "no_conflicting_writes": w > n / 2,
            "write_tolerates": n - w, "read_tolerates": n - r}`,
why:`Quorums let you trade latency and availability against consistency per operation: N=3, R=W=2 is the balanced default; R=1, W=N makes reads fast but any single down replica blocks writes. Even with overlap, concurrent writes and sloppy quorums mean it's not full linearisability.`,
w:["Picking R and W without knowing what they guarantee.","R + W > N for overlap; N − W and N − R for fault tolerance.",["overlap = R + W > N","W > N/2 prevents split writes","Tolerated failures = N minus the quorum"],"With N=4, R=W=2 doesn't overlap: two disjoint pairs exist."]});

// ---------- dist.consensus ----------
P({id:"sd63",tp:"sysd",c:"dist.consensus",t:"Raft: who grants a vote?",d:"M",pr:1,p:`A Raft candidate asks for votes with its term and the term and index of its last log entry. A voter grants the vote if: the candidate's term ≥ the voter's current term; the voter hasn't voted for someone else in that term; and the candidate's log is at least as up to date (higher last log term, or same last term and index ≥ the voter's). Write <code>grants(candidate, voters)</code>: candidate is <code>(id, term, last_log_term, last_log_index)</code>, each voter <code>(id, current_term, voted_for_in_that_term, last_log_term, last_log_index)</code>. Return <code>(granted_ids, wins)</code>, where the candidate votes for itself and wins with a majority of the whole cluster (voters + candidate).`,
sig:"grants(candidate, voters)",
T:[["grants(('c', 5, 3, 10), [('a', 4, None, 3, 10), ('b', 5, 'x', 3, 8), ('d', 5, None, 4, 2), ('e', 3, None, 2, 50)])","(['a', 'e'], True)"],["grants(('c', 2, 1, 1), [('a', 3, None, 1, 1), ('b', 2, None, 1, 2)])","([], False)"],["grants(('c', 7, 6, 4), [('a', 7, 'c', 6, 4)])","(['a'], True)"]],
h:[`A voter with an older current term updates to the candidate's term first, so its earlier vote (from an older term) doesn't count.`,`Compare logs as tuples: (cand_last_term, cand_last_index) ≥ (voter_last_term, voter_last_index).`],
sol:R`def grants(candidate, voters):
    cid, term, lt, li = candidate
    granted = []
    for vid, vterm, voted, vlt, vli in voters:
        if term < vterm:
            continue
        if term > vterm:
            voted = None
        if voted not in (None, cid):
            continue
        if (lt, li) >= (vlt, vli):
            granted.append(vid)
    total = len(voters) + 1
    return granted, len(granted) + 1 > total / 2`,
why:`The up-to-date log check guarantees a new leader has every committed entry, because committed entries live on a majority and any winning majority overlaps it. One vote per term guarantees at most one leader per term.`,
w:["Voting for whoever asks first could elect a leader missing committed data.","Vote only for candidates with a current term and an up-to-date log.",["Reject stale terms","One vote per term","Candidate log must be at least as up to date"],"Voter d has a higher last log term (4 > 3), so it refuses even though c's index is bigger."]});

P({id:"sd64",tp:"sysd",c:"dist.consensus",t:"Raft: advance the commit index",d:"M",pr:2,p:`A Raft leader commits a log index once a majority of servers (including itself) have it, but only for entries from its current term (older entries are committed indirectly). Write <code>commit_index(match, leader_last, log_terms, current_term, old_commit)</code>: <code>match</code> is the list of followers' highest replicated indexes, <code>log_terms[i]</code> is the term of entry i (1-based; index 0 unused). Return the new commit index (never lower than old_commit).`,
sig:"commit_index(match, leader_last, log_terms, current_term, old_commit)",
T:[["commit_index([5, 4, 2, 2], 5, [0, 1, 1, 2, 3, 3], 3, 1)","4"],["commit_index([5, 4, 2, 2], 5, [0, 1, 1, 2, 2, 3], 3, 1)","1"],["commit_index([3, 3], 3, [0, 1, 1, 1], 1, 0)","3"],["commit_index([], 2, [0, 4, 4], 4, 0)","2"]],
h:[`Try N from leader_last down to old_commit + 1: count servers with match ≥ N (leader counts, since it has everything up to leader_last); commit the first N that has a majority and log_terms[N] == current_term.`],
sol:R`def commit_index(match, leader_last, log_terms, current_term, old_commit):
    total = len(match) + 1
    for n in range(leader_last, old_commit, -1):
        count = 1 + sum(1 for m in match if m >= n)
        if count > total / 2 and log_terms[n] == current_term:
            return n
    return old_commit`,
why:`The current-term rule fixes a subtle bug (Figure 8 in the Raft paper): an entry from an old term replicated on a majority can still be overwritten by a later leader. Once an entry from the current term commits, all earlier entries are safe too.`,
w:["Committing anything on a majority can lose data after leader changes.","Highest index on a majority whose entry is from the current term.",["Scan indexes from the top","Count replicas at or beyond each index","Require a majority and the current term"],"In the second test, index 4 has a majority but is from term 2, so nothing new commits."]});

// ---------- dist.clocks ----------
P({id:"sd65",tp:"sysd",c:"dist.clocks",t:"Lamport timestamps",d:"M",pr:1,p:`Each process keeps a Lamport counter starting at 0. Events, in the order they happen: <code>("local", p)</code>, <code>("send", p, msg)</code> and <code>("recv", p, msg)</code>. Local and send events increment the counter (a send stamps the message with the new value); a receive sets counter = max(counter, message stamp) + 1. Return a list of the timestamp assigned to each event.`,
sig:"lamport(events)",
T:[["lamport([('local', 'A'), ('send', 'A', 'm1'), ('local', 'B'), ('recv', 'B', 'm1'), ('send', 'B', 'm2'), ('recv', 'A', 'm2')])","[1, 2, 1, 3, 4, 5]"],["lamport([('local', 'X'), ('local', 'X'), ('local', 'Y')])","[1, 2, 1]"],["lamport([('send', 'A', 'a'), ('local', 'B'), ('local', 'B'), ('local', 'B'), ('recv', 'B', 'a')])","[1, 1, 2, 3, 4]"]],
h:[`A dict for counters and a dict for message stamps.`],
sol:R`def lamport(events):
    clock, stamp, out = {}, {}, []
    for e in events:
        kind, p = e[0], e[1]
        c = clock.get(p, 0)
        if kind == "recv":
            c = max(c, stamp[e[2]]) + 1
        else:
            c += 1
            if kind == "send":
                stamp[e[2]] = c
        clock[p] = c
        out.append(c)
    return out`,
why:`Physical clocks drift, so they can't order events across machines reliably. Lamport clocks guarantee that if a caused b, then L(a) < L(b), which is enough for a consistent total order (ties broken by process id), though L(a) < L(b) doesn't prove causality.`,
w:["Ordering events by wall-clock time across machines.","Logical counters that respect cause and effect.",["Local or send: +1","Send stamps the message","Receive: max(own, stamp) + 1"],"A receive always gets a timestamp larger than its send."]});

P({id:"sd66",tp:"sysd",c:"dist.clocks",t:"Vector clocks: concurrent or ordered?",d:"M",pr:1,p:`Vector clocks are dicts process → counter (missing means 0). Write <code>compare(a, b)</code> returning "before" (a happened before b: every entry ≤ and at least one &lt;), "after", "equal" or "concurrent". Also write <code>merge(a, b)</code> returning the element-wise maximum (with zero entries dropped).`,
sig:"compare(a, b)",st:R`def compare(a, b):
    pass

def merge(a, b):
    pass`,
T:[["compare({'A': 1}, {'A': 2, 'B': 1})","'before'"],["compare({'A': 2, 'B': 1}, {'A': 1, 'B': 1})","'after'"],["compare({'A': 1}, {'B': 1})","'concurrent'"],["compare({'A': 1, 'B': 0}, {'A': 1})","'equal'"],["merge({'A': 3, 'B': 1}, {'B': 4, 'C': 2})","{'A': 3, 'B': 4, 'C': 2}"]],
h:[`Loop over the union of keys with .get(k, 0). Track whether any a < b and any a > b.`],
sol:R`def compare(a, b):
    keys = set(a) | set(b)
    less = any(a.get(k, 0) < b.get(k, 0) for k in keys)
    more = any(a.get(k, 0) > b.get(k, 0) for k in keys)
    if less and more:
        return "concurrent"
    if less:
        return "before"
    if more:
        return "after"
    return "equal"

def merge(a, b):
    keys = sorted(set(a) | set(b))
    out = {k: max(a.get(k, 0), b.get(k, 0)) for k in keys}
    return {k: v for k, v in out.items() if v}`,
why:`Unlike Lamport clocks, vector clocks detect concurrency: two writes neither of which saw the other. Dynamo-style stores keep both as siblings for the application (or a CRDT) to merge, instead of silently losing one.`,
w:["Last-write-wins by timestamp silently drops concurrent updates.","Compare per-process counters to find causality.",["Any entry smaller and any bigger → concurrent","All ≤ with one smaller → before","Merge = element-wise max"],"Missing entries count as 0."]});

// ---------- dist.2pc ----------
P({id:"sd67",tp:"sysd",c:"dist.2pc",t:"Two-phase commit coordinator",d:"M",pr:1,p:`Write <code>two_phase(votes)</code>: <code>votes</code> maps participant → "yes", "no" or "timeout" (from the prepare phase). The coordinator commits only if every participant voted yes; otherwise it aborts. Return <code>(decision, messages)</code> where messages is a sorted list of <code>(participant, "commit"/"abort")</code> sent in phase two, sent to every participant, including ones that timed out (they'll receive it when they recover).`,
sig:"two_phase(votes)",
T:[["two_phase({'db': 'yes', 'queue': 'yes'})","('commit', [('db', 'commit'), ('queue', 'commit')])"],["two_phase({'db': 'yes', 'stock': 'no', 'pay': 'yes'})","('abort', [('db', 'abort'), ('pay', 'abort'), ('stock', 'abort')])"],["two_phase({'a': 'timeout'})","('abort', [('a', 'abort')])"],["two_phase({})","('commit', [])"]],
h:[`all(v == "yes" for v in votes.values()).`],
sol:R`def two_phase(votes):
    decision = "commit" if all(v == "yes" for v in votes.values()) else "abort"
    return decision, sorted((p, decision) for p in votes)`,
why:`2PC gives atomic commits across databases, but a participant that voted yes must hold its locks until it hears the decision. If the coordinator crashes then, participants are stuck (blocking). That's why microservices usually prefer sagas, and why Spanner runs 2PC over Paxos-replicated participants.`,
w:["Committing on each database separately can leave half a transaction.","Prepare everyone, then commit only if all agree.",["Phase 1: collect votes","Any no or timeout → abort","Phase 2: tell everyone the decision"],"A timeout counts as no: the coordinator can't wait forever."]});

P({id:"sd68",tp:"sysd",c:"dist.2pc",t:"Saga with compensations",d:"M",pr:1,p:`A saga runs steps in order; each step has a compensating action. Write <code>run_saga(steps, fail_at)</code>: steps is a list of names like "reserve_stock"; the step at index fail_at fails (None means none fail). Return the list of actions executed: each successful step's name, and if a step fails, <code>"FAIL step"</code> followed by <code>"undo step"</code> for every previously completed step in reverse order.`,
sig:"run_saga(steps, fail_at)",
setup:R`S = ["create_order", "reserve_stock", "charge_card", "ship"]`,
T:[["run_saga(S, None)","['create_order', 'reserve_stock', 'charge_card', 'ship']"],["run_saga(S, 2)","['create_order', 'reserve_stock', 'FAIL charge_card', 'undo reserve_stock', 'undo create_order']"],["run_saga(S, 0)","['FAIL create_order']"]],
h:[`Keep a list of completed steps; on failure walk it backwards.`],
sol:R`def run_saga(steps, fail_at):
    log, done = [], []
    for i, step in enumerate(steps):
        if i == fail_at:
            log.append(f"FAIL {step}")
            log += [f"undo {s}" for s in reversed(done)]
            return log
        log.append(step)
        done.append(step)
    return log`,
why:`Sagas replace one distributed transaction with local transactions plus compensations (refund instead of rollback). They don't block, but intermediate states are visible and compensations must be idempotent and always succeed eventually (retry them).`,
w:["Locking resources across services for the whole flow.","Local steps plus undo actions in reverse order.",["Run steps, remembering completed ones","On failure, compensate completed steps in reverse","Return the action log"],"Compensation isn't a true rollback: an email already sent can only be followed by an apology."]});

// ---------- dist.mapreduce ----------
P({id:"sd69",tp:"sysd",c:"dist.mapreduce",t:"MapReduce word count with partitions",d:"M",pr:1,p:`Simulate MapReduce. <b>Map</b>: each document emits <code>(word, 1)</code> for each lowercase word. <b>Combine</b> (optional): each mapper sums its own pairs per word before sending. <b>Shuffle</b>: pairs go to reducer <code>len(word) % reducers</code>. <b>Reduce</b>: sum per word. Write <code>mapreduce(docs, reducers, combine)</code> returning <code>(counts, shuffled_pairs)</code>: the final word → count dict (sorted by word) and how many pairs crossed the network.`,
sig:"mapreduce(docs, reducers, combine)",
setup:R`DOCS = ["the cat sat", "the cat ran", "a dog ran the race"]`,
T:[["mapreduce(DOCS, 2, False)","({'a': 1, 'cat': 2, 'dog': 1, 'race': 1, 'ran': 2, 'sat': 1, 'the': 3}, 11)"],["mapreduce(DOCS, 2, True)[1]","11"],["mapreduce(['go go go', 'go'], 3, True)","({'go': 4}, 2)"],["mapreduce(['go go go', 'go'], 3, False)[1]","4"]],
h:[`Each document is one mapper. With combine, a mapper sends one pair per distinct word.`],
sol:R`def mapreduce(docs, reducers, combine):
    buckets = [[] for _ in range(reducers)]
    shuffled = 0
    for doc in docs:
        pairs = [(w, 1) for w in doc.lower().split()]
        if combine:
            sums = {}
            for w, c in pairs:
                sums[w] = sums.get(w, 0) + c
            pairs = list(sums.items())
        for w, c in pairs:
            buckets[len(w) % reducers].append((w, c))
            shuffled += 1
    counts = {}
    for b in buckets:
        for w, c in b:
            counts[w] = counts.get(w, 0) + c
    return dict(sorted(counts.items())), shuffled`,
why:`MapReduce splits work into embarrassingly parallel maps and per-key reduces; the shuffle (moving data between machines) is usually the bottleneck. Combiners pre-aggregate on the map side, which is why "go go go" sends 1 pair instead of 3. Spark generalises the model and keeps data in memory.`,
w:["Counting words on one machine doesn't scale to terabytes.","Map in parallel, group by key, reduce per key.",["Map: emit (word, 1)","Combine locally if enabled","Partition by key, then sum"],"Partitioning by a bad key (here word length) skews reducer load; real jobs hash the key."]});

// ---------- dist.blockchain ----------
P({id:"sd70",tp:"sysd",c:"dist.blockchain",t:"A hash chain with proof of work",d:"M",pr:1,p:`A block is a dict <code>{"index", "prev", "data", "nonce", "hash"}</code> where hash = sha256 of <code>f"{index}|{prev}|{data}|{nonce}"</code> (hex). Write <code>mine(index, prev, data, difficulty)</code> that finds the smallest nonce from 0 making the hash start with <code>difficulty</code> zeros and returns the block, <code>build(datas, difficulty)</code> building a chain whose first block has prev "0", and <code>valid(chain, difficulty)</code> checking every hash, prefix and prev link.`,
sig:"mine(index, prev, data, difficulty)",st:R`import hashlib

def mine(index, prev, data, difficulty):
    pass

def build(datas, difficulty):
    pass

def valid(chain, difficulty):
    pass`,
setup:R`def tamper():
    c = build(["a pays b 5", "b pays c 2", "c pays a 1"], 2)
    ok = valid(c, 2)
    c[1]["data"] = "b pays c 200"
    return ok, valid(c, 2)`,
T:[["mine(0, '0', 'genesis', 2)['hash'][:2]","'00'"],["mine(0, '0', 'genesis', 2)['nonce']","234"],["tamper()","(True, False)"],["valid(build([], 1), 1)","True"],["(lambda c: c[1]['prev'] == c[0]['hash'])(build(['x', 'y'], 1))","True"]],
h:[`Loop nonce = 0, 1, 2… until the hash starts with "0" × difficulty.`,`valid: recompute each hash, check the prefix, and check block i's prev equals block i−1's hash.`],
sol:R`import hashlib

def _hash(index, prev, data, nonce):
    return hashlib.sha256(f"{index}|{prev}|{data}|{nonce}".encode()).hexdigest()

def mine(index, prev, data, difficulty):
    nonce = 0
    while True:
        h = _hash(index, prev, data, nonce)
        if h.startswith("0" * difficulty):
            return {"index": index, "prev": prev, "data": data, "nonce": nonce, "hash": h}
        nonce += 1

def build(datas, difficulty):
    chain, prev = [], "0"
    for i, d in enumerate(datas):
        block = mine(i, prev, d, difficulty)
        chain.append(block)
        prev = block["hash"]
    return chain

def valid(chain, difficulty):
    prev = "0"
    for b in chain:
        h = _hash(b["index"], b["prev"], b["data"], b["nonce"])
        if h != b["hash"] or not h.startswith("0" * difficulty) or b["prev"] != prev:
            return False
        prev = b["hash"]
    return True`,
why:`Each block commits to the previous block's hash, so changing old data breaks every later link, and redoing the proof of work for all of them is expensive. That's how Bitcoin gets agreement among untrusted nodes: the chain with the most work wins.`,
w:["A plain list of records can be edited silently.","Link each block to the previous hash; make blocks expensive to create.",["Mine: increment the nonce until the hash has the prefix","Build: chain prev hashes","Validate: recompute and check every link"],"Each extra zero of difficulty means about 16× more hashing."]});

// ---------- dist.gossip ----------
P({id:"sd71",tp:"sysd",c:"dist.gossip",t:"Gossip membership and failure detection",d:"M",pr:1,p:`Each node keeps a table node → (heartbeat counter, local time last updated). Write <code>merge(mine, theirs, now)</code>: for each entry in theirs with a higher heartbeat than mine (or unknown to me), take their heartbeat and set the time to now; return the new table. Then <code>suspects(table, now, timeout)</code>: the sorted list of nodes whose time is more than timeout ago.`,
sig:"merge(mine, theirs, now)",st:R`def merge(mine, theirs, now):
    pass

def suspects(table, now, timeout):
    pass`,
setup:R`A = {"a": (10, 100), "b": (5, 90), "c": (7, 60)}
B = {"a": (9, 95), "b": (8, 99), "d": (1, 98)}`,
T:[["merge(A, B, 101)","{'a': (10, 100), 'b': (8, 101), 'c': (7, 60), 'd': (1, 101)}"],["suspects(merge(A, B, 101), 101, 30)","['c']"],["suspects(A, 200, 1000)","[]"],["merge({}, {'x': (3, 0)}, 7)","{'x': (3, 7)}"]],
h:[`Copy mine, then update from theirs where their heartbeat is higher. Return entries sorted by node name.`],
sol:R`def merge(mine, theirs, now):
    out = dict(mine)
    for node, (hb, _) in theirs.items():
        if node not in out or hb > out[node][0]:
            out[node] = (hb, now)
    return dict(sorted(out.items()))

def suspects(table, now, timeout):
    return sorted(n for n, (_, t) in table.items() if now - t > timeout)`,
why:`Each node bumps its own heartbeat and gossips its table to a few random peers each second; information spreads to all N nodes in O(log N) rounds with no central coordinator. Times are local (when I last saw it increase), so clocks don't need to agree. Cassandra and Consul use gossip with smarter (phi accrual, SWIM) detectors.`,
w:["One central monitor pinging everyone is a bottleneck and single point of failure.","Spread heartbeat tables peer to peer; suspect stale entries.",["Merge: keep the higher heartbeat, stamp local time","Suspect nodes not updated within the timeout","Repeat with random peers"],"Never compare remote timestamps: use your own clock for 'last updated'."]});

// ---------- practice sets ----------
PRAC("hld.url", {x:[["Full design: URL shortener", "Design a URL shortener handling 100M new links a month and 10B redirects a month. Cover requirements, estimates, API, code generation, storage, caching, analytics and expiry.", "<b>Requirements:</b> shorten (optional alias, expiry), redirect fast, click analytics; highly available reads. <b>Estimates:</b> ~40 writes/s, ~4,000 redirects/s average (peak ~10k); 100M × 12 × 5 years = 6B links × ~500 bytes ≈ 3 TB. <b>API:</b> POST /links {url, alias?, expires_at?} → {code}; GET /{code} → 302 Location. <b>Codes:</b> 7 base62 chars (3.5T space). A key-generation approach: each app server leases a block of 1,000 ids from a counter service (or ZooKeeper) and base62-encodes them, with no collisions and no per-request coordination. Aliases check uniqueness with a conditional insert. <b>Storage:</b> code → (url, owner, created, expires) in a key-value store (DynamoDB/Cassandra) partitioned by code. <b>Caching:</b> Redis/CDN for hot codes (a small share of links gets most clicks). <b>Redirect:</b> 302 (not 301) so every click reaches you for analytics. <b>Analytics:</b> publish click events to Kafka and aggregate asynchronously. <b>Expiry:</b> check on read, plus a TTL or cleanup job. <b>Abuse:</b> rate limit creation, scan URLs against malware lists."]], q:[
["How do you generate short codes without collisions at scale?", "Encode a unique number (from a counter service handing out id ranges, or a Snowflake-style generator) in base62, or generate random codes and retry on a collision with a conditional insert. Hashing the URL and truncating needs collision handling too."],
["301 or 302 redirect?", "301 (permanent) lets browsers cache the redirect, which reduces load but hides later clicks from your analytics. 302/307 (temporary) sends every click through you, so you can count clicks and change destinations. Most shorteners use 302."],
["How do you make redirects fast worldwide?", "Cache code → URL mappings in memory (Redis) and at the edge (CDN or edge workers), keep the lookup a single key-value read, and replicate data to several regions."],
["How would you handle custom aliases?", "Validate the format, reserve words (admin, api), and insert with a uniqueness condition so two users can't claim the same alias concurrently. Keep aliases in the same keyspace as generated codes."],
["How do you prevent abuse of a URL shortener?", "Rate limit link creation per user or IP, require accounts for high volume, check destinations against malware and phishing lists (and re-check periodically), show interstitial warnings for suspicious links, and allow reporting."],
]});
PRAC("hld.chat", {x:[["Full design: WhatsApp-style chat", "Design one-to-one and group chat for 500M daily users: delivery, ordering, offline users, read receipts, presence, media and history.", "<b>Connections:</b> clients keep a WebSocket to a chat gateway; a session service maps user → gateway. <b>Send:</b> client → gateway → chat service, which assigns a per-conversation sequence number, persists the message (Cassandra/HBase partitioned by conversation id, clustered by sequence), then routes to recipients' gateways via the session map, or queues for offline users and triggers a push notification. <b>Acks:</b> sent (server stored), delivered (device acked), read (user opened); receipts are small messages on the same path. <b>Ordering:</b> per-conversation sequence numbers; clients detect gaps and fetch. <b>Groups:</b> fan out per member for small groups (≤ a few hundred), with member lists cached. <b>Presence:</b> heartbeats to a presence service with TTLs; publish changes only to contacts who are online (lazy). <b>Media:</b> upload to object storage via pre-signed URL, send only a reference. <b>Multi-device and history:</b> sync from the conversation log by last seen sequence. <b>E2E encryption:</b> Signal protocol; the server only routes ciphertext."]], q:[
["How does a message reach a recipient connected to a different server?", "A session registry (Redis) maps each user to the gateway holding their connection. The chat service looks it up and forwards the message to that gateway (directly or via pub/sub), which pushes it down the WebSocket."],
["How do you guarantee messages aren't lost?", "Persist before acknowledging to the sender; the client retries unacknowledged sends with a client-generated message id (dedupe on the server); recipients ack delivery, and undelivered messages stay queued until acked."],
["How do you keep message order consistent across devices?", "The server assigns a monotonically increasing sequence number per conversation, and clients display by sequence, not by device timestamps. Gaps trigger a fetch of the missing range."],
["How would you implement online/offline presence for millions of users?", "Clients send heartbeats; a presence service stores last-seen with a TTL. Rather than broadcasting every change to everyone, push presence only to users currently viewing that contact or fetch it on demand."],
["How does end-to-end encryption change the design?", "The server can't read or index messages: no server-side search, and multi-device needs per-device keys. Group messages are encrypted for each member's devices (or with sender keys). The server stores and routes opaque ciphertext."],
]});
PRAC("hld.feed", {x:[["Full design: Twitter home timeline", "Design the home timeline for 300M daily users, where users follow up to thousands of accounts and some accounts have 100M followers.", "<b>Write path:</b> a post is stored (posts table, sharded by post id) and a fan-out service pushes the post id into each follower's timeline cache (a Redis list per user, capped at ~800 ids). <b>Celebrities:</b> accounts above a follower threshold are not fanned out; their recent posts are fetched and merged at read time. <b>Read path:</b> read the cached timeline ids, merge in celebrity posts, hydrate ids into full posts from a post cache, then rank (by time or an ML model). <b>Inactive users:</b> skip fan-out to users who haven't logged in recently; build their timeline on demand. <b>Storage:</b> social graph in a sharded store with follower and following indexes. <b>Deletes:</b> remove ids lazily during hydration. <b>Scale:</b> fan-out workers consume from Kafka; timelines are rebuilt from the graph and posts if the cache is lost."]], q:[
["Fan-out on write vs fan-out on read?", "On write (push): each post is inserted into all followers' feeds, so reads are fast but writes are huge for popular accounts. On read (pull): feeds are merged when requested, so writes are cheap but reads are slow. Hybrid: push for most users, pull for celebrities."],
["How would you rank a feed instead of showing it chronologically?", "Gather candidates (recent posts from follows, plus recommendations), compute features (author affinity, engagement so far, recency, content type), score with a trained model predicting engagement, then apply rules for diversity and freshness."],
["How do you paginate an infinitely scrolling feed?", "Cursor-based pagination: return a cursor (last seen position or timestamp and id) and fetch the next page after it, so new posts arriving at the top don't shift pages."],
["How do you handle a user following 5,000 accounts?", "Fan-out on write handles it naturally (their timeline is prebuilt). For the pull part, limit the merge to celebrity accounts and recent posts, and cache results."],
["What happens when a post is deleted?", "Mark it deleted in the posts store; timelines still contain the id, so filter deleted posts during hydration. Optionally clean up timeline caches asynchronously."],
]});
PRAC("hld.youtube", {x:[["Full design: video upload and streaming", "Design YouTube's upload pipeline and playback for billions of daily views. Cover upload, processing, storage, delivery and metadata.", "<b>Upload:</b> client gets pre-signed URLs and does a resumable multipart upload straight to object storage; an event starts processing. <b>Processing:</b> a DAG of tasks on a worker fleet: validate, split into chunks, transcode each chunk in parallel into several resolutions and codecs (H.264, VP9, AV1), package as HLS/DASH segments with manifests, generate thumbnails, run content moderation and copyright matching. <b>Storage:</b> originals in cold storage; renditions in object storage, hot videos replicated widely. <b>Delivery:</b> CDN edges (and ISP caches) serve segments; the player uses adaptive bitrate based on bandwidth and buffer. <b>Metadata:</b> title, owner, status in a sharded SQL or wide-column store; search via a search index; view counts via streaming aggregation (approximate, then reconciled). <b>Long tail:</b> rarely watched videos come from origin; popular ones are pushed to edges in advance."]], q:[
["Why transcode a video into many versions?", "Devices and networks differ: phones on 3G need low bitrates, TVs need 4K, and browsers support different codecs. Multiple renditions plus adaptive streaming let each viewer get the best quality without stalls."],
["What is adaptive bitrate streaming?", "Video is cut into short segments (2–10 s), each available at several bitrates, listed in a manifest (HLS .m3u8 or DASH .mpd). The player measures throughput and buffer level and picks the quality per segment."],
["How do you make transcoding fast for long videos?", "Split the video into chunks (at keyframes), transcode chunks in parallel across many workers, then stitch. Prioritise popular creators and lower resolutions first so videos become watchable quickly."],
["How would you count views at YouTube scale?", "Clients send view events to a streaming pipeline (Kafka → stream processor) that aggregates counts in windows and updates a counter store; validate views to filter bots; show approximate counts in real time and correct them in batch."],
["How do you serve the long tail of rarely watched videos cheaply?", "Keep them in cheaper storage tiers and serve through the CDN from origin on demand; only popular content is pre-positioned at edges. Caching policies differ by popularity."],
]});
PRAC("hld.uber", {x:[["Full design: ride-hailing", "Design Uber's core: drivers send locations, riders request rides, the system matches them, and the trip is tracked to completion with fares.", "<b>Location ingestion:</b> drivers send GPS every ~4 s over a persistent connection to location servers, which update an in-memory geospatial index (H3/geohash cells → drivers) sharded by city/region, and write the history to a log for analytics. <b>Request:</b> rider app → trip service creates a trip (REQUESTED) and asks the matching service for candidates: available drivers in nearby cells, ranked by ETA (a routing service on the road graph). <b>Offer:</b> send the offer to the best driver with a timeout; on decline or timeout, try the next. Lock the driver (atomic state change) so two trips can't grab them. <b>Trip:</b> state machine ACCEPTED → ARRIVED → IN_PROGRESS → COMPLETED; locations stream to the rider. <b>Pricing:</b> base fare by distance and time with surge from demand/supply ratio per cell. <b>Payments:</b> charged asynchronously after the trip with idempotent payment calls. <b>Scale and resilience:</b> per-city sharding, trip state in a replicated database, and drivers reconnect to any location server."]], q:[
["How do you store and query frequently updated driver locations?", "Keep current locations in memory, indexed spatially (geohash, H3 or quadtree cells), sharded by region. Each update moves the driver between cells if needed. Persist history asynchronously; the live index can be rebuilt from fresh pings."],
["How do you prevent two riders from being matched to the same driver?", "Make the driver's state change atomic (compare-and-set from AVAILABLE to OFFERED or RESERVED with a version), or route all matching for a region through a single partition owner."],
["How would you estimate arrival time (ETA)?", "Route on a road graph (Dijkstra/A* with precomputation like contraction hierarchies), weight edges with live and historical traffic speeds, and correct with machine learning using past trip times."],
["How does surge pricing work conceptually?", "Per geographic cell and time window, compare ride requests (demand) with available drivers (supply). When demand exceeds supply, apply a multiplier, which reduces demand and attracts drivers, smoothed to avoid oscillation."],
["What happens if the location service loses a region's in-memory index?", "Drivers keep sending pings every few seconds, so the index rebuilds itself within seconds. Use replicas for fast failover, and degrade gracefully (wider search radius) meanwhile."],
]});
PRAC("hld.notification", {x:[["Full design: notification service", "Design a service that other teams call to send push, SMS and email notifications to 100M users, with preferences, templates, scheduling and analytics.", "<b>API:</b> POST /notifications {user_ids or segment, template_id, data, channels, priority, send_at, idempotency_key}. <b>Validation:</b> auth per calling service, schema check, per-client rate limits. <b>Pipeline:</b> requests go into Kafka; workers expand segments into users, look up preferences (opt-outs, quiet hours, time zones, frequency caps), render templates (localised), dedupe by idempotency key, then enqueue per channel. <b>Channel workers:</b> APNs/FCM for push, SMS providers, email providers, each behind an adapter with retries, backoff, provider failover and a DLQ. <b>Priority:</b> separate queues so OTPs and security alerts bypass marketing backlogs. <b>Scheduling:</b> a scheduler releases jobs at send_at in the user's time zone. <b>Tracking:</b> delivery receipts, opens and clicks flow back as events for analytics. <b>Device tokens:</b> registry updated on app start, invalid tokens pruned from provider feedback."]], q:[
["Why separate queues by priority or channel?", "So a marketing campaign of 50M emails can't delay a password-reset code, and a slow SMS provider doesn't block push notifications. Each queue scales and fails independently."],
["How do you avoid sending the same notification twice?", "Idempotency keys from the caller, deduplication in the worker before sending (a store of sent keys with TTL), and idempotent provider calls where supported. At-least-once queues make this necessary."],
["How do you respect time zones and quiet hours?", "Store each user's time zone and preferences; for non-urgent messages, schedule delivery for the next allowed window in their local time instead of sending immediately."],
["How do you handle provider outages?", "Retries with exponential backoff, circuit breakers per provider, failover to a secondary provider, and dead-letter queues with alerting for messages that still fail."],
["How do device tokens for push notifications work?", "The mobile OS gives the app a token for push (APNs on iOS, FCM on Android). The app registers it with your backend per user and device; you send through Apple/Google with the token, and remove tokens they report invalid."],
]});
PRAC("hld.crawler", {x:[["Full design: web crawler", "Design a crawler that fetches 1 billion pages a month for a search engine, politely, with deduplication and re-crawling.", "<b>Rate:</b> 1B / 30 days ≈ 400 pages/s; at ~100 KB/page ≈ 40 MB/s and 100 TB/month. <b>URL frontier:</b> a priority queue (by page importance and freshness need) feeding per-host queues so each host is fetched with a delay (politeness); hosts are assigned to crawler nodes by consistent hashing. <b>Fetch:</b> async HTTP fetchers with DNS caching, timeouts, robots.txt cached per host. <b>Process:</b> store raw pages in object storage, extract links and text, normalise URLs (lowercase host, strip fragments, sort query params). <b>Dedup:</b> a Bloom filter or URL-seen store for URLs; content fingerprints (SimHash) to skip near-duplicate pages. <b>Re-crawl:</b> schedule by observed change rate. <b>Traps:</b> limit depth per site, URL length, and pages per host; detect calendars and session ids in URLs."]], q:[
["What is politeness in web crawling, and how do you enforce it?", "Not overloading websites: obey robots.txt, limit concurrent connections and request rate per host, and back off on errors. Implement with per-host queues that each release URLs at a fixed delay."],
["How do you avoid crawling the same page twice?", "Normalise URLs, check them against a seen set (a Bloom filter or distributed key-value store) before enqueueing, and detect duplicate content with hashes or SimHash for near-duplicates."],
["What are crawler traps, and how do you defend against them?", "Infinite URL spaces like calendars, session ids or auto-generated links. Defend with maximum depth, URL length limits, per-host page caps, and pattern detection."],
["How do you decide which pages to crawl first and how often to re-crawl?", "Prioritise by importance (PageRank, inbound links, traffic) and freshness needs: news sites change hourly, old docs rarely. Learn each page's change rate from previous crawls."],
["How would you distribute the crawler across many machines?", "Partition the frontier by host (consistent hashing) so each host is owned by one node, which makes politeness easy; share the seen-URL store; scale fetchers horizontally."],
]});
PRAC("hld.typeahead", {lc:["implement-trie-prefix-tree","search-suggestions-system","design-add-and-search-words-data-structure"], x:[["Full design: search autocomplete", "Design autocomplete for a search box with 10M daily users typing ~20 characters per search, returning the top 5 suggestions within 100 ms.", "<b>Load:</b> 10M users × 10 searches × 20 keystrokes ≈ 2B requests/day ≈ 23k/s (peak ~50k). Debounce on the client (wait ~100 ms) to cut this. <b>Data:</b> aggregate query logs offline (daily or hourly batch, plus a streaming job for trending queries), filter unsafe terms, and compute top-k completions per prefix. <b>Serving:</b> a trie with top-k cached at each node, or a simple prefix → [suggestions] key-value table, loaded into memory on serving nodes, sharded by prefix range if large. <b>Caching:</b> browser cache and CDN for popular short prefixes. <b>Personalisation:</b> blend in the user's recent searches client-side. <b>Updates:</b> rebuild and swap snapshots atomically rather than mutating live."]], q:[
["Why cache the top suggestions at every trie node?", "Without it, suggest must walk the entire subtree under the prefix and sort, which is slow for short prefixes like \"a\". With cached top-k per node, a lookup is just walking the prefix: O(length)."],
["How do you keep suggestions fresh without slowing the serving path?", "Aggregate query counts offline or in a streaming job, build a new trie or table, and swap it in atomically. Add a small real-time layer for trending queries."],
["How do you reduce load from typing?", "Debounce on the client, cache responses in the browser and CDN (prefix results are shared by everyone), and skip requests for prefixes the client already has results for."],
["How would you personalise suggestions?", "Merge global suggestions with the user's own history and context (location, language) at query time, often client-side, with a ranking that weights personal matches higher."],
["How do you filter offensive or harmful suggestions?", "Blocklists and classifiers applied when building the suggestion data, a fast override path to remove items quickly, and rules for sensitive categories (names of private people, violence)."],
]});
PRAC("hld.dropbox", {x:[["Full design: file sync", "Design Dropbox: users sync folders across devices, share files, and recover old versions; 500M users, files up to 50 GB.", "<b>Client:</b> watches the folder, splits files into chunks (content-defined, ~4 MB), hashes them, and keeps a local database of file → chunk list and versions. <b>Upload:</b> ask the metadata service which chunk hashes are missing, upload only those to block storage (object storage keyed by hash, deduplicated across users), then commit a new file version (list of chunk hashes) with the expected base version. <b>Metadata service:</b> files, versions, folders, sharing ACLs in a sharded SQL database (by namespace/user). <b>Notifications:</b> other devices hold a long-poll/WebSocket connection; on commit they're told to fetch changes since their cursor. <b>Conflicts:</b> base-version mismatch creates a conflicted copy. <b>Versions and deletes:</b> keep old versions for N days; garbage-collect unreferenced chunks with reference counts. <b>Bandwidth:</b> compression, delta sync, LAN sync between devices."]], q:[
["Why split files into chunks?", "Only changed chunks are uploaded, uploads can be parallel and resumable, and identical chunks are stored once across files and users (deduplication)."],
["Fixed-size vs content-defined chunking?", "Fixed-size chunks shift when bytes are inserted near the start, so every later chunk changes. Content-defined chunking picks boundaries from the content itself (rolling hash), so an insertion only changes nearby chunks."],
["How do other devices learn about changes quickly?", "Each device holds a long-poll or WebSocket connection to a notification service; on a commit, devices sharing that folder are notified and pull changes since their last cursor."],
["How do you handle two devices editing the same file offline?", "When the second device uploads, its base version is stale; the server keeps the existing version and saves the other as a conflicted copy for the user to resolve."],
["How do you delete chunk data safely when chunks are shared?", "Reference counting or periodic mark-and-sweep garbage collection: a chunk is removed only when no file version (in any account) references it, after the retention period."],
]});
PRAC("hld.ticketmaster", {x:[["Full design: ticket booking at scale", "Design Ticketmaster for a stadium on-sale: 70,000 seats and 5 million people trying at 10:00, with seat selection, holds and payment.", "<b>Waiting room:</b> all users land in a virtual queue (served from the CDN/edge) and get signed tokens admitting them at a rate the backend can handle; bots are filtered at this stage. <b>Seat map:</b> served from a cache, with availability updated in near real time. <b>Holds:</b> selecting seats creates a hold with a TTL (e.g. 8 minutes) using an atomic operation per seat (Redis SET NX with expiry, or a conditional database update), so only one user holds a seat. <b>Checkout:</b> payment with an idempotency key; on success, convert holds into bookings in a database transaction with a unique constraint on (event, seat). <b>Expiry:</b> holds that lapse release the seat automatically. <b>Scale:</b> partition by event; the booking database handles only admitted users. <b>Fairness:</b> per-account ticket limits, randomised queue positions for early arrivals."]], q:[
["Why use a virtual waiting room?", "It protects the booking system from a spike far beyond its capacity, admits users fairly at a controlled rate, and gives a place to filter bots, instead of letting everyone hammer the database at once."],
["How do you hold seats during checkout?", "Create a hold per seat with an expiry, atomically (SET seat:123 user NX EX 480 in Redis, or a conditional update in SQL), so two users can't hold the same seat and abandoned checkouts free seats automatically."],
["How do you guarantee a seat is never sold twice?", "A unique constraint on (event_id, seat_id) in the bookings table, inside the transaction that confirms payment, as the final safety net behind holds."],
["How do you deal with bots buying all the tickets?", "CAPTCHAs and device fingerprinting in the waiting room, verified fan programmes, per-account and per-card limits, rate limiting, and detecting automated behaviour patterns."],
["What happens if payment succeeds but the hold expired?", "Check the hold at confirmation; if the seat is gone, refund automatically (idempotently) and apologise. To reduce this, extend the hold while payment is in progress."],
]});
PRAC("hld.payment", {x:[["Full design: payment system", "Design the payment backend for an e-commerce site using an external payment provider (like Stripe), from checkout to settlement, without double charges or lost payments.", "<b>Checkout:</b> create a payment record (PENDING) with an idempotency key tied to the order. <b>Charge:</b> call the provider with that key; card details go directly from the client to the provider (tokenised), so you never touch raw card numbers (reduces PCI scope). <b>Result handling:</b> success → SUCCEEDED and ledger entries (customer → merchant, fee); failure → FAILED; timeout → UNKNOWN, resolved by querying the provider or waiting for the webhook. <b>Webhooks:</b> verify signatures, process idempotently by event id. <b>Ledger:</b> double-entry, append-only, integer amounts in minor units with currency. <b>Order fulfilment:</b> triggered by a PaymentSucceeded event (outbox pattern so the database write and event publish can't diverge). <b>Reconciliation:</b> nightly comparison with provider settlement files. <b>Refunds:</b> new ledger entries, never edits."]], q:[
["How do you avoid charging a customer twice?", "Idempotency keys on every charge request (stored with the result), unique constraints on order → payment, idempotent webhook handling by event id, and never blindly retrying a timed-out charge without checking its status."],
["Why use double-entry bookkeeping?", "Every movement records equal debits and credits, so the ledger always balances; imbalances reveal bugs immediately; the full history is auditable; and balances can be recomputed from entries."],
["What do you do when a call to the payment provider times out?", "Mark the payment as unknown, then query the provider for the payment status using your idempotency key or reference, and/or wait for the webhook. Retry with the same idempotency key, which is safe."],
["What is the outbox pattern, and why does it matter here?", "Write the business change (payment succeeded) and an event row in the same database transaction; a separate process publishes outbox rows to the message bus. Events are never lost or published for changes that rolled back."],
["Why store money as integers?", "Floating point can't represent most decimal fractions exactly (0.1 + 0.2 ≠ 0.3), causing rounding drift. Store minor units (cents) as integers with an explicit currency, and round deliberately."],
]});
PRAC("hld.leaderboard", {x:[["Full design: game leaderboard", "Design a real-time leaderboard for a mobile game with 50M players: show the top 100 globally, each player's rank, and players near them, with scores updated after every match.", "<b>Writes:</b> match results go to a score service (validated server-side to prevent cheating), which updates a Redis sorted set (ZINCRBY leaderboard score player) and persists scores in a database for durability. <b>Reads:</b> top 100 with ZREVRANGE 0 99 (cached for a few seconds); a player's rank with ZREVRANK; neighbours with ZREVRANGE rank−5 rank+5. <b>Scale:</b> 50M members in one sorted set is ~5 GB, which fits in memory; replicate for reads. For more, shard by score range or region, and compute global rank as the sum of counts in higher shards plus the local rank. <b>Periods:</b> separate sorted sets per day, week and season with expiry. <b>Ties:</b> encode a timestamp in the score so earlier achievers rank higher. <b>Recovery:</b> rebuild Redis from the database."]], q:[
["Why are Redis sorted sets a natural fit for leaderboards?", "They keep members ordered by score in a skip list: updates, rank lookups and range queries are all O(log n), with simple commands (ZADD, ZINCRBY, ZREVRANK, ZREVRANGE)."],
["How do you compute a player's global rank when the leaderboard is sharded?", "If sharded by score range, rank = (number of players in all higher-score shards) + rank within their shard. If sharded by player, use approximate ranks from a global score histogram or periodic batch ranking."],
["How do you break ties fairly?", "Combine score and time into one sortable value (score × 10¹⁰ + (max_time − achieved_time)) so the earlier achiever ranks higher, or use a secondary sort key."],
["How do you prevent cheating on a leaderboard?", "Compute scores on the server or validate them (plausibility checks, replays), rate limit submissions, sign client requests, and flag outliers for review."],
["How would you handle daily, weekly and all-time leaderboards?", "Write each score update to several sorted sets (one per period, keyed by date or week) with expiry for old periods, rather than recomputing from raw events."],
]});
PRAC("hld.ratelimiter", {x:[["Full design: distributed rate limiter", "Design rate limiting for a public API platform: per-API-key limits (e.g. 1,000 requests/minute), applied across 50 gateway instances in 3 regions, adding under 5 ms of latency.", "<b>Placement:</b> in the API gateway, before requests reach services. <b>Rules:</b> config service holding limits per key, plan and endpoint, cached in each gateway. <b>Algorithm:</b> sliding window counter or token bucket stored in Redis, keyed by api_key + window, updated atomically with a Lua script (INCR + EXPIRE, or a token bucket calculation). <b>Latency:</b> Redis in the same region (sub-millisecond); pipeline requests; optionally keep a small local allowance per gateway and sync periodically to save round trips. <b>Multi-region:</b> per-region limits (limit ÷ regions), or a global limit with asynchronous counter replication accepting small overshoot. <b>Failure:</b> if Redis is down, fail open with local in-memory limits. <b>Response:</b> 429 with Retry-After and X-RateLimit headers; log and meter for billing."]], q:[
["Why does a distributed rate limiter need shared state?", "Requests from one client spread across many gateway instances; if each counts locally, the client gets limit × number of instances. A shared store (or coordination) makes the limit global."],
["How do you avoid race conditions when two gateways increment the same counter?", "Use atomic operations in the store (Redis INCR, or a Lua script for token buckets) rather than read-then-write from the gateway."],
["What should happen if the rate limit store is unavailable?", "Usually fail open (allow traffic, perhaps with local per-instance limits) to avoid turning a cache outage into a full outage, unless the limit protects something critical like login brute-forcing, where failing closed may be right."],
["How do you rate limit across multiple regions?", "Split the global limit into per-region budgets, or replicate counters asynchronously and accept brief overshoot. Strongly consistent global counters would add cross-region latency to every request."],
["How do you reduce the latency cost of checking the limit on every request?", "Co-locate the store with gateways, use pipelining and connection pooling, and batch: each gateway takes a small allowance of tokens locally and refreshes it from the central store."],
]});
PRAC("hld.llmapp", {x:[["Full design: an LLM chat product", "Design a ChatGPT-like product for 10M daily users: streaming responses, conversation history, file uploads with retrieval, usage limits, and safety.", "<b>Frontend → API gateway:</b> auth, per-user rate limits and quotas (tokens per day by plan). <b>Chat service:</b> loads conversation history, builds the prompt (system prompt + relevant history within the context budget, summaries for older turns), adds retrieved document chunks for uploaded files (RAG), and calls the model inference service. <b>Streaming:</b> tokens stream back via SSE through the gateway to the client; partial output is persisted at the end (or periodically). <b>Inference:</b> GPU fleet with request batching (continuous batching), KV-cache reuse and prompt caching for shared prefixes, queueing with priority by plan, and autoscaling on queue depth. <b>RAG:</b> uploads are parsed, chunked, embedded and stored in a vector index per user; queries retrieve top chunks. <b>Safety:</b> input and output classifiers, abuse detection. <b>Storage:</b> conversations in a document or SQL store sharded by user. <b>Cost and observability:</b> token metering per request, latency (time to first token, tokens/s), and evals for quality regressions."]], q:[
["Why stream LLM responses, and how?", "Generating a long answer takes many seconds; streaming tokens as they're produced cuts perceived latency to the time-to-first-token. Typically via Server-Sent Events (or WebSockets) from the inference service through the backend to the client."],
["How do you manage conversations longer than the context window?", "Keep the system prompt and recent turns, summarise or drop older turns, and retrieve relevant earlier content when needed (embedding search over history). Always reserve tokens for the answer."],
["What is RAG, and when do you use it?", "Retrieval-augmented generation: retrieve relevant documents (via vector or keyword search) and put them in the prompt so the model answers from them. Use it for private, recent or large knowledge that isn't in the model's training data, and to cite sources."],
["How do you control cost in an LLM product?", "Route easy requests to smaller models, cache responses and shared prompt prefixes, cap output length, enforce per-user quotas, batch requests on GPUs, and measure tokens per feature."],
["Which metrics matter for an LLM chat product?", "Time to first token, output tokens per second, error and refusal rates, cost per conversation, user feedback (thumbs up/down), retention, and offline eval scores on quality and safety test sets."],
]});
PRAC("hld.scheduler", {x:[["Full design: distributed job scheduler", "Design a service where teams register jobs (cron schedules or one-off at a time) that must run reliably at the right time, about 1M job runs per hour, each run at most once if possible and never silently dropped.", "<b>API:</b> create/update/delete jobs with a cron expression or run time, payload, retry policy and timeout. <b>Storage:</b> jobs table plus a runs table with (job_id, scheduled_time) unique, sharded by job id. <b>Triggering:</b> scheduler nodes each own a set of shards (leases via etcd/ZooKeeper); they scan for runs due in the next minute (index on next_run_time) and enqueue them; inserting the run row with the unique constraint prevents duplicates after failover. <b>Execution:</b> workers pull from a queue with visibility timeouts (leases), heartbeat for long jobs, and report status; failures retry with backoff, then go to a DLQ with alerts. <b>Next run:</b> computed from the cron expression after each trigger. <b>Missed runs:</b> configurable catch-up (run once, run all, or skip). <b>Observability:</b> per-job history, latency between scheduled and actual start, and alerts on failures."]], q:[
["How do you prevent a job from running twice when scheduler nodes fail over?", "Record each run with a unique constraint on (job_id, scheduled_time) before enqueueing, so a second scheduler's insert fails. Combine with leases on shards so normally only one node schedules each job."],
["What happens if a worker crashes mid-job?", "Its lease (visibility timeout) expires and another worker retries the job. Long jobs extend their lease with heartbeats. Jobs should be idempotent, because a slow worker might still finish."],
["How do you find due jobs efficiently among millions?", "Index jobs by next_run_time and query \"due within the next window\", or keep an in-memory time wheel or priority queue per shard loaded from the database, refreshing as jobs change."],
["How do you handle runs missed during an outage?", "Policies per job: run once on recovery, run every missed occurrence, or skip to the next. Record what happened for visibility."],
["How do you stop one team's jobs from starving others?", "Per-tenant concurrency limits and quotas, separate queues or priorities, and fair scheduling across tenants."],
]});
PRAC("hld.docs", {x:[["Full design: collaborative editing", "Design Google Docs-style real-time collaborative editing for documents edited by up to 100 people at once, with offline edits and version history.", "<b>Client:</b> applies edits locally immediately, sends operations (insert/delete with positions and revision numbers) over a WebSocket. <b>Collaboration server:</b> one server owns each active document (consistent hashing by doc id); it orders incoming operations, transforms them against operations the client hadn't seen (OT), assigns revision numbers and broadcasts to other clients. Alternatively, a CRDT lets clients merge without a central transform. <b>Storage:</b> an append-only operation log per document plus periodic snapshots; loading = latest snapshot + later operations. <b>Presence:</b> cursors and selections broadcast ephemerally (not stored). <b>Offline:</b> buffer operations locally and transform/merge on reconnect. <b>History:</b> named versions are snapshots; diffs come from the log. <b>Permissions:</b> checked on connect and per operation."]], q:[
["What problem does operational transformation solve?", "Concurrent edits have positions relative to different document states. OT transforms each incoming operation against the operations it didn't know about, so applying them in any order leads every client to the same document."],
["OT vs CRDTs?", "OT usually relies on a central server to order operations and needs carefully proven transform functions. CRDTs give every element a unique ordered id so replicas merge in any order without a server, which suits offline-first apps, at the cost of extra metadata."],
["Why route all editors of a document to the same server?", "One owner can order operations and keep the authoritative state in memory, avoiding distributed coordination for every keystroke. Route by document id with consistent hashing, and fail over by reloading from the log."],
["How do you store document history efficiently?", "Store the operation log plus periodic snapshots; rebuild any version from the nearest snapshot by replaying operations. Compact old operations into snapshots."],
["How are cursors and presence handled?", "As ephemeral messages broadcast through the collaboration server, transformed like edits so cursors stay in the right place, but not persisted."],
]});
PRAC("dist.intro", {q:[
["What are the fallacies of distributed computing?", "The network is reliable; latency is zero; bandwidth is infinite; the network is secure; topology doesn't change; there is one administrator; transport cost is zero; the network is homogeneous. Systems built on these assumptions break in production."],
["Why is a timeout ambiguous?", "When a request times out, you can't tell whether it never arrived, was processed but the reply was lost, or is still running. The client must handle all three, which is why idempotency and status checks matter."],
["What's a partial failure, and why is it hard?", "Some parts of a system fail while others work: one replica slow, one network link dropping packets. Unlike a crashed single machine, the system must keep going with uncertain information about what failed."],
["What is a split brain?", "A network partition makes two parts of a cluster each believe the other is dead, so both act as leader and accept conflicting writes. Prevented with quorums (only a majority side can act) and fencing tokens."],
["Name techniques that make distributed systems resilient.", "Timeouts and retries with backoff and jitter, idempotency, replication, quorums and consensus, circuit breakers, bulkheads, health checks, and designing for graceful degradation."],
]});
PRAC("dist.consistency", {q:[
["Order consistency models from strongest to weakest.", "Linearisability (every operation appears instantaneous at a single point, respecting real time), sequential consistency (one global order consistent with each client's order), causal consistency (causally related operations seen in order), then eventual consistency (replicas converge if writes stop)."],
["Linearisability vs serialisability?", "Linearisability is about single objects and real-time order: a read sees the latest completed write. Serialisability is about transactions: the result equals some serial order of transactions, not necessarily real-time order. Strict serialisability provides both."],
["What are session guarantees?", "Read-your-writes, monotonic reads (never seeing older data after newer), monotonic writes, and writes-follow-reads. They make eventual consistency usable for a single user's session."],
["Give examples where eventual consistency is fine and where it isn't.", "Fine: like counts, view counters, social feeds, DNS, product recommendations. Not fine: bank balances, inventory for the last item, unique usernames, leader election, distributed locks."],
["What is causal consistency, and why is it attractive?", "If operation A could have influenced B (B saw A's result), everyone sees A before B; unrelated operations can appear in any order. It avoids confusing anomalies (seeing a reply before the question) while staying available during partitions."],
]});
PRAC("dist.quorum", {q:[
["What do N, R and W mean in a quorum system?", "N: number of replicas for each item. W: replicas that must acknowledge a write. R: replicas that must respond to a read. Choosing R + W > N makes read and write sets overlap."],
["What does R=1, W=N optimise for, and what's the risk?", "Fast reads (any one replica) with guaranteed freshness, but every write needs all replicas, so one slow or failed replica blocks writes."],
["What is a sloppy quorum?", "During failures, writes are accepted by any N healthy nodes (not necessarily the item's designated replicas), with hinted handoff later. Availability improves, but R + W > N no longer guarantees reading the latest write."],
["Why don't quorums alone give linearisability?", "Concurrent reads and writes, partial write failures (a write reached fewer than W nodes but some did), and clock-based conflict resolution can still produce anomalies. Read repair and stricter protocols are needed."],
["How do quorums appear in consensus algorithms?", "Raft and Paxos need a majority to elect leaders and commit entries; any two majorities overlap, so a new leader always knows every committed decision."],
]});
PRAC("dist.consensus", {q:[
["What problem does consensus solve?", "Getting several machines to agree on values (like the order of operations in a log) despite crashes and message delays, so they act as one reliable state machine. Used for leader election, configuration, locks and replicated databases."],
["Describe Raft at a high level.", "Servers are followers, candidates or the leader. A follower that hears nothing within its election timeout becomes a candidate and requests votes; a majority makes it leader for that term. The leader appends client commands to its log and replicates them; an entry is committed once stored on a majority, then applied to every state machine."],
["Why does a Raft cluster usually have 3 or 5 nodes?", "A majority is needed for progress: 3 nodes tolerate 1 failure, 5 tolerate 2. Even numbers add cost without extra tolerance (4 still tolerates only 1), and more nodes slow down every write."],
["What is the FLP result?", "In a fully asynchronous system with even one crash fault, no deterministic algorithm can guarantee consensus terminates. Practical systems escape it with timeouts (partial synchrony) and randomisation, keeping safety always and liveness when the network behaves."],
["Where do you meet consensus in everyday infrastructure?", "etcd (Kubernetes state), ZooKeeper (Kafka's older metadata, HBase), Consul, Kafka's KRaft mode, CockroachDB and TiDB (Raft per range), and Google Spanner (Paxos)."],
]});
PRAC("dist.clocks", {q:[
["Why can't you rely on physical clocks to order events across machines?", "Clocks drift and NTP corrections can jump them forward or backward; even synchronised clocks differ by milliseconds. Two events on different machines can get timestamps in the wrong order, breaking last-write-wins and ordering."],
["Lamport clock vs vector clock?", "A Lamport clock is a single counter: if A caused B then L(A) < L(B), but you can't tell concurrency from ordering. A vector clock keeps a counter per process and can tell whether two events are ordered or concurrent, at the cost of size growing with the number of processes."],
["What are hybrid logical clocks?", "Timestamps combining physical time with a logical counter: close to wall-clock time (useful for humans and TTLs) while still respecting causality. Used by CockroachDB and MongoDB."],
["How does Google Spanner use time?", "TrueTime gives each timestamp an uncertainty interval using GPS and atomic clocks. Spanner waits out the uncertainty (commit wait) before committing, so timestamp order matches real-time order, which gives external consistency."],
["What is a fencing token?", "A monotonically increasing number issued with each lock grant. The storage service rejects writes with a token lower than one it has seen, so a client whose lock expired (paused by GC, say) can't corrupt data."],
]});
PRAC("dist.2pc", {q:[
["Describe two-phase commit.", "Phase 1 (prepare): the coordinator asks every participant whether it can commit; each writes its changes durably and votes yes or no. Phase 2: if all voted yes, the coordinator records commit and tells everyone to commit; otherwise it tells them to abort."],
["What is 2PC's main weakness?", "It's blocking: participants that voted yes must hold locks until they learn the decision. If the coordinator crashes at that moment, they wait, possibly for a long time. It also adds latency and couples the availability of all participants."],
["What is a saga?", "A sequence of local transactions, each with a compensating action. If a step fails, the completed steps are undone by running their compensations in reverse. Coordinated by an orchestrator or through events (choreography)."],
["Orchestration vs choreography in sagas?", "Orchestration: a central coordinator tells each service what to do next, so the flow is easy to see and change. Choreography: services react to each other's events with no central control, which is loosely coupled but the flow is harder to follow and debug."],
["What is the transactional outbox, and how does it relate to sagas?", "A service writes its state change and an outgoing event in the same local transaction; a relay publishes the event afterwards. It guarantees saga steps publish events exactly when their local transaction commits."],
]});
PRAC("dist.mapreduce", {q:[
["Explain the MapReduce model.", "Map: process each input record independently, emitting key-value pairs. Shuffle: group all values by key and send each key to a reducer. Reduce: combine each key's values into results. The framework handles distribution, retries and data locality."],
["What is a combiner, and when can you use one?", "A mini-reduce run on each mapper's output before the shuffle, cutting network traffic. Valid when the reduce operation is associative and commutative (sum, max, count), not for things like median."],
["How does MapReduce handle machine failures?", "The master re-runs failed map or reduce tasks on other machines; map outputs are recomputed from inputs stored durably in a distributed file system. Slow tasks (stragglers) get speculative duplicate executions."],
["Why did Spark largely replace Hadoop MapReduce?", "Spark keeps intermediate data in memory across steps instead of writing to disk between every map and reduce, supports richer operations (joins, iterative algorithms) and has friendlier APIs (DataFrames, SQL)."],
["What is data skew, and how do you handle it?", "When some keys have far more data than others, one reducer gets most of the work. Fixes: salting hot keys (add a random suffix, then combine), broadcast joins for small tables, and pre-aggregation."],
]});
PRAC("dist.blockchain", {q:[
["What problem does a blockchain solve as a distributed system?", "Agreement on an ordered, tamper-evident ledger among participants who don't trust each other and where anyone may join (Byzantine faults, open membership), without a central authority."],
["How does proof of work provide consensus?", "Proposing a block requires finding a nonce whose hash meets a difficulty target, which takes lots of computation. Nodes follow the chain with the most accumulated work; rewriting history means redoing that work faster than the honest majority."],
["Proof of work vs proof of stake?", "Proof of work secures the chain with computation (energy) and proof of stake with locked-up capital: validators are chosen in proportion to their stake and lose it (slashing) if they misbehave. Proof of stake uses vastly less energy."],
["Why is a blockchain usually a poor choice for a typical company database?", "If participants trust a central operator, a normal replicated database is far faster, cheaper and simpler. Blockchains make sense when there's no trusted party and tamper-evidence among adversaries matters."],
["What makes a chain of hashes tamper-evident?", "Each block includes the previous block's hash, so changing any block changes its hash and breaks the link from the next block, and every block after it. Anyone can verify the chain by recomputing hashes."],
]});
PRAC("dist.gossip", {q:[
["How does a gossip protocol work?", "Periodically, each node picks a few random peers and exchanges state (membership lists, heartbeat counters, data versions). Information spreads like an epidemic, reaching all N nodes in about O(log N) rounds, with no central coordinator."],
["Why use gossip for failure detection instead of a central monitor?", "No single point of failure or bottleneck, it scales to thousands of nodes, and it tolerates message loss because information arrives through many paths."],
["What is the phi accrual failure detector?", "Instead of a fixed timeout, it tracks the distribution of heartbeat arrival intervals and outputs a suspicion level (phi) that rises the longer a heartbeat is overdue. Applications pick a threshold, adapting automatically to network conditions. Used in Cassandra and Akka."],
["What does SWIM add to basic gossip?", "Direct and indirect probing (asking other nodes to ping a suspect before declaring it dead), a suspicion state to reduce false positives, and piggybacking membership updates on probe messages for efficiency. Used by Consul and Serf."],
["Where else is gossip used besides membership?", "Spreading cluster metadata (Cassandra's ring state), anti-entropy between replicas, aggregating statistics, and propagating transactions and blocks in blockchain networks."],
]});
