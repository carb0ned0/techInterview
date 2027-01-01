// Build-ups for the system-design lessons (part 2: design-a-system case studies). Each series builds
// one core component of the system the lesson designs.

SER("bhld.kvstore", {c:"hld.kvstore", tp:"sysd", sn:"A tiny LSM-tree key-value store"}, [
{id:"bhld-kvstore-1",d:"E",t:"Memtable and flush",p:`Write <code>LSM(limit)</code>: <code>put(key, value)</code> and <code>delete(key)</code> write to an in-memory dict <code>self.mem</code>, the memtable (a delete stores the tombstone None). When the memtable holds <code>limit</code> keys, flush it: append a sorted list of <code>(key, value)</code> pairs to <code>self.tables</code> and start a new memtable. <code>get(key)</code> reads only the memtable (None if missing).`,
sig:"class LSM",st:R`class LSM:
    def __init__(self, limit):
        pass

    def put(self, key, value):
        pass

    def delete(self, key):
        pass

    def get(self, key):
        pass`,
T:[["(lambda s: (s.put('b', 1), s.put('a', 2), s.tables, s.put('c', 3), s.get('c'))[2:])(LSM(2))","([[('a', 2), ('b', 1)]], None, 3)"],["(lambda s: (s.put('x', 1), s.delete('x'), s.get('x'), s.mem)[2:])(LSM(5))","(None, {'x': None})"],["LSM(3).get('nope')","None"]],
h:["After every write: if len(self.mem) >= self.limit, flush."],
sol:R`class LSM:
    def __init__(self, limit):
        self.limit = limit
        self.mem = {}
        self.tables = []

    def _write(self, key, value):
        self.mem[key] = value
        if len(self.mem) >= self.limit:
            self.tables.append(sorted(self.mem.items()))
            self.mem = {}

    def put(self, key, value):
        self._write(key, value)

    def delete(self, key):
        self._write(key, None)

    def get(self, key):
        return self.mem.get(key)`,
w:["Update a B-tree on disk for every write (random I/O).","Buffer writes in memory, flush sorted files.",["Write to the memtable","Flush when full","Tombstones for deletes"],"Deleting by removing the key from the memtable: older tables still have it."]},
{id:"bhld-kvstore-2",d:"M",t:"Read through flushed tables",p:`Write <code>ReadLSM(LSM)</code>, a subclass whose <code>get</code> looks in the memtable and then in the flushed tables, newest first, using binary search in each. A tombstone means the key is deleted (return None and stop looking).`,
sig:"class ReadLSM(LSM)",st:R`import bisect

class ReadLSM(LSM):
    pass`,
T:[["(lambda s: (s.put('a', 1), s.put('b', 2), s.put('a', 3), s.put('c', 4), [s.get(k) for k in 'abcz'])[4])(ReadLSM(2))","[3, 2, 4, None]"],["(lambda s: (s.put('a', 1), s.put('b', 2), s.delete('a'), s.put('q', 0), s.get('a'))[4])(ReadLSM(2))","None"],["(lambda s: (s.put('k', 'v'), s.get('k'))[1])(ReadLSM(1))","'v'"]],
h:["if key in self.mem: return self.mem[key] (may be None).","In a table: i = bisect_left(table, (key,)); match if i < len(table) and table[i][0] == key."],
sol:R`import bisect

class ReadLSM(LSM):
    def get(self, key):
        if key in self.mem:
            return self.mem[key]
        for table in reversed(self.tables):
            i = bisect.bisect_left(table, (key,))
            if i < len(table) and table[i][0] == key:
                return table[i][1]
        return None`,
w:["Scan every table fully.","Newest first, binary search, stop at the first hit.",["Memtable","Tables newest first","Tombstone stops the search"],"Reading oldest first and returning a value that was overwritten or deleted."]},
{id:"bhld-kvstore-3",d:"M",t:"Compact the flushed tables",p:`Give ReadLSM a method <code>compact()</code>: merge all tables into one sorted table keeping only the newest value per key and dropping keys whose newest value is a tombstone. Return how many entries were removed. If no entry is left, <code>self.tables</code> becomes an empty list.`,
sig:"ReadLSM.compact()",st:R`def compact(self):
    pass

ReadLSM.compact = compact`,
T:[["(lambda s: (s.put('a', 1), s.put('b', 2), s.put('a', 3), s.delete('b'), s.compact(), s.tables)[4:])(ReadLSM(2))","(3, [[('a', 3)]])"],["(lambda s: (s.put('a', 1), s.put('b', 2), s.put('c', 3), s.put('d', 4), s.compact(), s.get('c'), len(s.tables))[4:])(ReadLSM(2))","(0, 3, 1)"],["(lambda s: (s.compact(), s.tables))(ReadLSM(2))","(0, [])"]],
h:["Walk tables oldest to newest into a dict (newer overwrite older); then drop None values."],
sol:R`def compact(self):
    before = sum(len(t) for t in self.tables)
    merged = {}
    for table in self.tables:
        merged.update(table)
    live = sorted((k, v) for k, v in merged.items() if v is not None)
    self.tables = [live] if live else []
    return before - len(live)

ReadLSM.compact = compact`,
w:["Let tables pile up forever (reads get slower).","Merge them, keep newest, drop tombstones.",["Merge old to new","Drop tombstones","One table"],"Dropping a tombstone while an older table still holds the key: the value comes back."]}]);

SER("bhld.idgen", {c:"hld.idgen", tp:"sysd", sn:"Short IDs and ID blocks"}, [
{id:"bhld-idgen-1",d:"E",t:"Base 62 numbers",p:`Write <code>b62(n)</code> and <code>unb62(s)</code> using the alphabet <code>0-9a-zA-Z</code> (0 encodes as "0").`,
sig:"b62(n) / unb62(s)",st:R`ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

def b62(n):
    pass

def unb62(s):
    pass`,
T:[["[b62(0), b62(61), b62(62), b62(125)]","['0', 'Z', '10', '21']"],["unb62(b62(10 ** 12))","1000000000000"],["len(b62(62 ** 7 - 1))","7"]],
h:["Repeated divmod by 62; decode with n = n · 62 + ALPHABET.index(c)."],
sol:R`ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

def b62(n):
    s = ""
    while True:
        n, r = divmod(n, 62)
        s = ALPHABET[r] + s
        if n == 0:
            return s

def unb62(s):
    n = 0
    for c in s:
        n = n * 62 + ALPHABET.index(c)
    return n`,
w:["Decimal IDs (long and guessable).","Base 62: 7 characters cover 3.5 trillion values.",["divmod loop","Decode by multiply-add"],"Returning an empty string for 0."]},
{id:"bhld-idgen-2",d:"M",t:"IDs that sort by time",p:`Write <code>sortable(ms, rand)</code>: the base-62 timestamp left-padded with "0" to 8 characters, then the base-62 random part padded to 4. String order then matches time order.`,
sig:"sortable(ms, rand)",st:R`def sortable(ms, rand):
    pass`,
T:[["sortable(1700000000000, 12345)","'0tVCOKGI03d7'"],["sortable(5, 0) < sortable(61, 0) < sortable(62, 0)","True"],["sorted([sortable(t, r) for t, r in [(300, 9), (20, 99), (300, 1)]])","['0000000k001B', '0000004Q0001', '0000004Q0009']"]],
h:["b62(ms).rjust(8, '0') + b62(rand).rjust(4, '0')."],
sol:R`def sortable(ms, rand):
    return b62(ms).rjust(8, "0") + b62(rand).rjust(4, "0")`,
w:["Random UUIDs (index pages split all over).","Time first, padded, so strings sort by time.",["Pad the timestamp","Pad the random part"],"No padding: 'z' sorts after '10' even though it's smaller."]},
{id:"bhld-idgen-3",d:"M",t:"Hand out blocks of IDs",p:`A ticket server gives each app server a block of IDs so they don't ask per ID. Write <code>Tickets(block)</code> with <code>next_id(server)</code>: use the server's current block; when it's empty, grab the next block <code>[start, start + block)</code> from a shared counter starting at 1. Also <code>blocks_handed()</code>.`,
sig:"class Tickets",st:R`class Tickets:
    def __init__(self, block):
        pass

    def next_id(self, server):
        pass

    def blocks_handed(self):
        pass`,
T:[["(lambda t: [t.next_id('a'), t.next_id('a'), t.next_id('b'), t.next_id('a'), t.next_id('a')])(Tickets(3))","[1, 2, 4, 3, 7]"],["(lambda t: ([t.next_id('a') for _ in range(10)], t.blocks_handed())[1])(Tickets(3))","4"],["Tickets(5).blocks_handed()","0"]],
h:["Store per server [next, end); when next == end, take start = self.counter; self.counter += block."],
sol:R`class Tickets:
    def __init__(self, block):
        self.block, self.counter, self.handed = block, 1, 0
        self.cur = {}

    def next_id(self, server):
        nxt, end = self.cur.get(server, (0, 0))
        if nxt == end:
            nxt, end = self.counter, self.counter + self.block
            self.counter = end
            self.handed += 1
        self.cur[server] = (nxt + 1, end)
        return nxt

    def blocks_handed(self):
        return self.handed`,
w:["A round trip to one database per ID.","Lease a block, then hand out IDs locally.",["Block per server","Refill when empty"],"IDs from different servers interleave, so they're unique but not time-ordered."]}]);

SER("bhld.url", {c:"hld.url", tp:"sysd", sn:"The pieces of a URL shortener"}, [
{id:"bhld-url-1",d:"E",t:"Normalise a URL",p:`Write <code>normalize(url)</code>: lower-case the scheme and host, drop the default port (:80 for http, :443 for https), drop the fragment (#…), and drop a trailing "/" from the path unless the path is just "/". An empty path becomes "/". Use urllib.parse.`,
sig:"normalize(url)",st:R`from urllib.parse import urlsplit, urlunsplit

def normalize(url):
    pass`,
T:[["normalize('HTTPS://Example.COM:443/a/b/#top')","'https://example.com/a/b'"],["[normalize('http://x.com:80'), normalize('http://x.com:8080/p?q=1')]","['http://x.com/', 'http://x.com:8080/p?q=1']"],["normalize('https://x.com/')","'https://x.com/'"]],
h:["parts = urlsplit(url); host = parts.hostname; port = parts.port.","Rebuild with urlunsplit((scheme, netloc, path, query, ''))."],
sol:R`from urllib.parse import urlsplit, urlunsplit

def normalize(url):
    p = urlsplit(url)
    scheme = p.scheme.lower()
    host = (p.hostname or "").lower()
    port = p.port
    if port and not ((scheme == "http" and port == 80) or (scheme == "https" and port == 443)):
        host += ":" + str(port)
    path = p.path or "/"
    if path != "/" and path.endswith("/"):
        path = path[:-1]
    return urlunsplit((scheme, host, path, p.query, ""))`,
w:["Store URLs as typed (duplicates for the same page).","Normalise before deduping.",["Lower-case scheme and host","Drop default ports and fragments","Trim the slash"],"Two short codes for the same page because one had '#top'."]},
{id:"bhld-url-2",d:"M",t:"Short codes without collisions",p:`Write <code>code_for(url, length=7)</code>: base-62 of the int of the MD5 of the normalised URL, cut to the first length characters. Then <code>assign(urls, length=7)</code> → dict code → normalised url: if a code is taken by a different URL, retry with <code>url + "#" + str(attempt)</code> (attempt 1, 2, …) as the hash input.`,
sig:"code_for(url, length=7) / assign(urls, length=7)",st:R`import hashlib

ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

def code_for(url, length=7):
    pass

def assign(urls, length=7):
    pass`,
T:[["code_for('https://example.com/a')","'6fBJVPc'"],["code_for('HTTPS://EXAMPLE.com/a/') == code_for('https://example.com/a')","True"],["(lambda d: (len(d), len(set(d.values())), len(set(d))))(assign(['https://a.com/' + str(i) for i in range(40)] + ['https://a.com/5'], length=1))","(40, 40, 40)"]],
h:["Hash input for the retry: normalize(url) + '#' + str(attempt); write a helper that encodes a string.","In assign, skip URLs that already have a code."],
sol:R`import hashlib

ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

def _b62_of(text, length):
    n = int(hashlib.md5(text.encode()).hexdigest(), 16)
    s = ""
    while n:
        n, r = divmod(n, 62)
        s = ALPHABET[r] + s
    return (s or "0")[:length]

def code_for(url, length=7):
    return _b62_of(normalize(url), length)

def assign(urls, length=7):
    table, have = {}, set()
    for url in urls:
        u = normalize(url)
        if u in have:
            continue
        code, attempt = _b62_of(u, length), 0
        while code in table:
            attempt += 1
            code = _b62_of(u + "#" + str(attempt), length)
            if attempt > 10000:
                raise RuntimeError("code space exhausted")
        table[code] = u
        have.add(u)
    return table`,
w:["Random codes with no plan for collisions.","Hash, and rehash with a salt on collision.",["Normalise","Hash to base 62","Retry on a clash"],"Two URLs sharing a code: one of them silently redirects to the wrong page."]},
{id:"bhld-url-3",d:"M",t:"The short-link redirect",p:`Write <code>redirect(code, table, expires, now, permanent=False)</code> → <code>(status, location)</code>: 404 and None for an unknown code; 410 and None if expires has the code and now ≥ its time; otherwise 301 (if permanent) or 302 with the URL.`,
sig:"redirect(code, table, expires, now, permanent=False)",st:R`def redirect(code, table, expires, now, permanent=False):
    pass`,
setup:R`TABLE = {"abc": "https://a.com/x", "tmp": "https://b.com/sale"}
EXP = {"tmp": 100}`,
T:[["[redirect('abc', TABLE, EXP, 0), redirect('abc', TABLE, EXP, 0, True)]","[(302, 'https://a.com/x'), (301, 'https://a.com/x')]"],["[redirect('tmp', TABLE, EXP, 99), redirect('tmp', TABLE, EXP, 100)]","[(302, 'https://b.com/sale'), (410, None)]"],["redirect('zzz', TABLE, EXP, 0)","(404, None)"]],
h:["Check unknown, then expired, then pick 301 or 302."],
sol:R`def redirect(code, table, expires, now, permanent=False):
    if code not in table:
        return 404, None
    if code in expires and now >= expires[code]:
        return 410, None
    return (301 if permanent else 302), table[code]`,
w:["Always 301 (browsers cache it, so you lose click counts and can't change it).","302 when you need analytics or edits; 301 for permanent links.",["Unknown → 404","Expired → 410","Redirect"],"Using 301 for links you might change: browsers keep the old target forever."]}]);

SER("bhld.chat", {c:"hld.chat", tp:"sysd", sn:"Message ordering, retries and read receipts"}, [
{id:"bhld-chat-1",d:"E",t:"Number the messages in a chat",p:`Write <code>Chat()</code> with <code>send(sender, text)</code> returning the message's seq (1, 2, …) and <code>history(after=0)</code> returning <code>(seq, sender, text)</code> tuples with seq &gt; after.`,
sig:"class Chat",st:R`class Chat:
    def __init__(self):
        pass

    def send(self, sender, text):
        pass

    def history(self, after=0):
        pass`,
T:[["(lambda c: (c.send('ann', 'hi'), c.send('bo', 'yo'), c.history())[2])(Chat())","[(1, 'ann', 'hi'), (2, 'bo', 'yo')]"],["(lambda c: (c.send('a', '1'), c.send('a', '2'), c.send('b', '3'), c.history(2))[3])(Chat())","[(3, 'b', '3')]"],["Chat().history()","[]"]],
h:["A list of messages; seq = its 1-based position."],
sol:R`class Chat:
    def __init__(self):
        self.msgs = []

    def send(self, sender, text):
        self.msgs.append((len(self.msgs) + 1, sender, text))
        return len(self.msgs)

    def history(self, after=0):
        return [m for m in self.msgs if m[0] > after]`,
w:["Order by client timestamps (clocks disagree).","The server assigns a sequence per chat.",["Append","seq = position"],"Messages showing in different orders on different phones."]},
{id:"bhld-chat-2",d:"M",t:"Retries that don't duplicate messages",p:`Phones retry a send when the network drops. Write <code>SafeChat(Chat)</code> with <code>send(sender, text, client_id=None)</code>: if the same (sender, client_id) was already sent, return its original seq without adding a message.`,
sig:"class SafeChat(Chat)",st:R`class SafeChat(Chat):
    pass`,
T:[["(lambda c: [c.send('ann', 'hi', 'x1'), c.send('ann', 'hi', 'x1'), c.send('bo', 'hi', 'x1'), len(c.history())])(SafeChat())","[1, 1, 2, 2]"],["(lambda c: [c.send('a', 'p'), c.send('a', 'p'), len(c.history())])(SafeChat())","[1, 2, 2]"],["(lambda c: (c.send('a', 'p', 'k'), c.send('a', 'changed', 'k'), c.history()))(SafeChat())","(1, 1, [(1, 'a', 'p')])"]],
h:["Keep a dict (sender, client_id) → seq; skip it when client_id is None."],
sol:R`class SafeChat(Chat):
    def __init__(self):
        super().__init__()
        self.seen = {}

    def send(self, sender, text, client_id=None):
        key = (sender, client_id)
        if client_id is not None and key in self.seen:
            return self.seen[key]
        seq = super().send(sender, text)
        if client_id is not None:
            self.seen[key] = seq
        return seq`,
w:["Every retry posts the message again.","A client-generated id makes sends idempotent.",["Remember (sender, client_id)","Return the first seq"],"'hi hi hi' after a phone goes through a tunnel."]},
{id:"bhld-chat-3",d:"M",t:"Read receipts",p:`Give SafeChat two methods: <code>read(user, seq)</code> (the user has read up to seq; never moves backwards) and <code>seen_by(seq)</code> → sorted users who have read that message.`,
sig:"SafeChat.read / SafeChat.seen_by",st:R`def read(self, user, seq):
    pass

def seen_by(self, seq):
    pass

SafeChat.read, SafeChat.seen_by = read, seen_by`,
T:[["(lambda c: ([c.send('a', str(i)) for i in range(3)], c.read('bo', 2), c.read('cy', 3), [c.seen_by(s) for s in (1, 2, 3)])[3])(SafeChat())","[['bo', 'cy'], ['bo', 'cy'], ['cy']]"],["(lambda c: (c.send('a', 'x'), c.send('a', 'y'), c.read('bo', 2), c.read('bo', 1), c.seen_by(2))[4])(SafeChat())","['bo']"],["SafeChat().seen_by(1)","[]"]],
h:["One number per user: self.read_upto[user] = max(old, seq)."],
sol:R`def read(self, user, seq):
    if not hasattr(self, "read_upto"):
        self.read_upto = {}
    self.read_upto[user] = max(self.read_upto.get(user, 0), seq)

def seen_by(self, seq):
    return sorted(u for u, s in getattr(self, "read_upto", {}).items() if s >= seq)

SafeChat.read, SafeChat.seen_by = read, seen_by`,
w:["A read flag per message per user.","One 'read up to' number per user.",["Max with the old value","Users at or past seq"],"A late, out-of-order receipt marking messages unread again."]}]);

SER("bhld.feed", {c:"hld.feed", tp:"sysd", sn:"Fan-out on write, on read, and the hybrid"}, [
{id:"bhld-feed-1",d:"E",t:"Feed: fan-out on write",p:`posts is a list of <code>(ts, author, post_id)</code>; followers maps author → list of followers. Write <code>push(posts, followers)</code> → <code>(inboxes, writes)</code>: each follower's inbox lists post ids newest first, and writes counts inbox insertions. Leave out followers who got no posts.`,
sig:"push(posts, followers)",st:R`def push(posts, followers):
    pass`,
setup:R`POSTS = [(1, "ann", "p1"), (2, "star", "p2"), (3, "bo", "p3"), (4, "star", "p4")]
FOLLOWERS = {"ann": ["bo"], "bo": ["ann", "cy"], "star": ["ann", "bo", "cy", "di"]}`,
T:[["push(POSTS, FOLLOWERS)[0]","{'ann': ['p4', 'p3', 'p2'], 'bo': ['p4', 'p2', 'p1'], 'cy': ['p4', 'p3', 'p2'], 'di': ['p4', 'p2']}"],["push(POSTS, FOLLOWERS)[1]","11"],["push([], FOLLOWERS)","({}, 0)"]],
h:["Sort posts newest first, then append each to every follower's inbox."],
sol:R`def push(posts, followers):
    inboxes, writes = {}, 0
    for ts, author, pid in sorted(posts, reverse=True):
        for f in followers.get(author, []):
            inboxes.setdefault(f, []).append(pid)
            writes += 1
    return inboxes, writes`,
w:["Query everyone you follow on each page load.","Precompute inboxes when a post is made.",["Newest first","Append to each follower"],"A star with 50 million followers: one post means 50 million writes."]},
{id:"bhld-feed-2",d:"M",t:"Feed: fan-out on read",p:`Write <code>pull(posts, following, user, k)</code> → <code>(feed, reads)</code>: the k newest post ids by authors the user follows, and reads = how many authors' timelines were read.`,
sig:"pull(posts, following, user, k)",st:R`def pull(posts, following, user, k):
    pass`,
setup:R`POSTS = [(1, "ann", "p1"), (2, "star", "p2"), (3, "bo", "p3"), (4, "star", "p4")]
FOLLOWERS = {"ann": ["bo"], "bo": ["ann", "cy"], "star": ["ann", "bo", "cy", "di"]}
FOLLOWING = {"ann": ["bo", "star"], "bo": ["ann", "star"], "cy": ["bo", "star"], "di": ["star"]}`,
T:[["pull(POSTS, FOLLOWING, 'ann', 10)","(['p4', 'p3', 'p2'], 2)"],["pull(POSTS, FOLLOWING, 'cy', 2)","(['p4', 'p3'], 2)"],["pull(POSTS, FOLLOWING, 'zed', 5)","([], 0)"]],
h:["Filter posts by author in following[user]; sort newest first; take k."],
sol:R`def pull(posts, following, user, k):
    authors = following.get(user, [])
    mine = sorted((p for p in posts if p[1] in authors), reverse=True)
    return [pid for _, _, pid in mine[:k]], len(authors)`,
w:["Push everything, even for stars.","Read at request time instead.",["Authors I follow","Merge newest first"],"Users who follow 2,000 accounts: every page load reads 2,000 timelines."]},
{id:"bhld-feed-3",d:"M",t:"Feed: the hybrid",p:`Authors with more than <code>threshold</code> followers are celebrities: their posts aren't pushed; readers pull them at read time. Write <code>hybrid(posts, followers, following, user, k, threshold)</code> → <code>(feed, writes)</code>: merge the user's pushed inbox (non-celebrity posts) with pulled celebrity posts, newest first, top k; writes counts pushes for all users. A user who follows nobody can be missing from <code>following</code>.`,
sig:"hybrid(posts, followers, following, user, k, threshold)",st:R`def hybrid(posts, followers, following, user, k, threshold):
    pass`,
T:[["hybrid(POSTS, FOLLOWERS, FOLLOWING, 'ann', 10, 3)","(['p4', 'p3', 'p2'], 3)"],["hybrid(POSTS, FOLLOWERS, FOLLOWING, 'di', 10, 3)","(['p4', 'p2'], 3)"],["[hybrid(POSTS, FOLLOWERS, FOLLOWING, 'bo', 10, 100), push(POSTS, FOLLOWERS)[1]]","[(['p4', 'p2', 'p1'], 11), 11]"]],
h:["celebs = {a for a, f in followers.items() if len(f) > threshold}; push only posts by non-celebs."],
sol:R`def hybrid(posts, followers, following, user, k, threshold):
    celebs = {a for a, f in followers.items() if len(f) > threshold}
    inboxes, writes = push([p for p in posts if p[1] not in celebs], followers)
    pushed = {pid for pid in inboxes.get(user, [])}
    pulled = [p for p in posts if p[1] in celebs and p[1] in following.get(user, [])]
    mine = sorted([p for p in posts if p[2] in pushed] + pulled, reverse=True)
    return [pid for _, _, pid in mine[:k]], writes`,
w:["Pick one strategy for everyone.","Push for normal users, pull for celebrities.",["Find celebrities","Push the rest","Merge at read time"],"Either 50 million writes per celebrity post or 2,000 reads per page view."]}]);

SER("bhld.youtube", {c:"hld.youtube", tp:"sysd", sn:"A transcoding pipeline"}, [
{id:"bhld-youtube-1",d:"E",t:"Which video sizes to make",p:`Write <code>ladder(source_height)</code> returning the renditions to produce from [2160, 1440, 1080, 720, 480, 360, 240] that don't exceed the source height (never upscale); always include at least 240.`,
sig:"ladder(source_height)",st:R`RUNGS = [2160, 1440, 1080, 720, 480, 360, 240]

def ladder(source_height):
    pass`,
T:[["ladder(1080)","[1080, 720, 480, 360, 240]"],["[ladder(2160)[:2], ladder(200)]","[[2160, 1440], [240]]"],["ladder(500)","[480, 360, 240]"]],
h:["[r for r in RUNGS if r <= h] or [240]."],
sol:R`RUNGS = [2160, 1440, 1080, 720, 480, 360, 240]

def ladder(source_height):
    return [r for r in RUNGS if r <= source_height] or [240]`,
w:["One rendition for everyone.","A ladder of qualities up to the source.",["Filter rungs","Never upscale"],"Upscaling a 480p upload to 4K: bigger files, no better picture."]},
{id:"bhld-youtube-2",d:"M",t:"Split transcoding into jobs",p:`Transcoding is split into segments so it can run in parallel. Write <code>jobs(video, duration, height, seg=4)</code> → list of <code>(video, segment_index, rendition)</code> for every segment (ceil(duration / seg)) and every rendition, ordered by segment then rendition (highest first).`,
sig:"jobs(video, duration, height, seg=4)",st:R`import math

def jobs(video, duration, height, seg=4):
    pass`,
T:[["jobs('v1', 9, 480)","[('v1', 0, 480), ('v1', 0, 360), ('v1', 0, 240), ('v1', 1, 480), ('v1', 1, 360), ('v1', 1, 240), ('v1', 2, 480), ('v1', 2, 360), ('v1', 2, 240)]"],["len(jobs('v2', 600, 1080))","750"],["jobs('v3', 0, 720)","[]"]],
h:["for i in range(ceil(duration / seg)) for r in ladder(height)."],
sol:R`import math

def jobs(video, duration, height, seg=4):
    return [(video, i, r) for i in range(math.ceil(duration / seg)) for r in ladder(height)]`,
w:["Transcode the whole file on one machine (hours for a long video).","Split by segment and rendition, run in parallel.",["Segments","× renditions"],"A two-hour upload waiting for one worker to finish."]},
{id:"bhld-youtube-3",d:"M",t:"Write the master playlist",p:`Write <code>master(renditions, kbps)</code> returning the lines of an HLS-style master playlist (newer documents call it the multivariant playlist): "#EXTM3U", then for each rendition (as given) a line <code>#EXT-X-STREAM-INF:BANDWIDTH=&lt;kbps·1000&gt;,RESOLUTION=&lt;w&gt;x&lt;h&gt;</code> (width = h × 16 // 9) followed by <code>&lt;h&gt;p/index.m3u8</code>.`,
sig:"master(renditions, kbps)",st:R`def master(renditions, kbps):
    pass`,
setup:R`KBPS = {1080: 5000, 720: 2800, 480: 1400, 360: 800, 240: 400}`,
T:[["master([720, 360], KBPS)","['#EXTM3U', '#EXT-X-STREAM-INF:BANDWIDTH=2800000,RESOLUTION=1280x720', '720p/index.m3u8', '#EXT-X-STREAM-INF:BANDWIDTH=800000,RESOLUTION=640x360', '360p/index.m3u8']"],["len(master(ladder(1080), KBPS))","11"],["master([], KBPS)","['#EXTM3U']"]],
h:["Build strings with str() and +."],
sol:R`def master(renditions, kbps):
    lines = ["#EXTM3U"]
    for h in renditions:
        w = h * 16 // 9
        lines.append("#EXT-X-STREAM-INF:BANDWIDTH=" + str(kbps[h] * 1000) + ",RESOLUTION=" + str(w) + "x" + str(h))
        lines.append(str(h) + "p/index.m3u8")
    return lines`,
w:["Hard-code one stream URL in the player.","Advertise every rendition; the player chooses.",["Header","One entry per rendition"],"Missing BANDWIDTH: the player can't pick a quality."]}]);

SER("bhld.uber", {c:"hld.uber", tp:"sysd", sn:"Find nearby drivers with a grid"}, [
{id:"bhld-uber-1",d:"E",t:"Map cells",p:`Write <code>cell(lat, lon, size=0.01)</code> → <code>(floor(lat / size), floor(lon / size))</code>.`,
sig:"cell(lat, lon, size=0.01)",st:R`import math

def cell(lat, lon, size=0.01):
    pass`,
T:[["cell(52.5205, 13.4049)","(5252, 1340)"],["[cell(-0.005, 0.005), cell(1.0, 2.0, 0.5)]","[(-1, 0), (2, 4)]"],["cell(52.5205, 13.4049) == cell(52.5209, 13.4041)","True"]],
h:["math.floor, not int (negative coordinates)."],
sol:R`import math

def cell(lat, lon, size=0.01):
    return math.floor(lat / size), math.floor(lon / size)`,
w:["Compare against every driver on the planet.","Bucket positions into grid cells.",["Divide by the cell size","Floor"],"int() rounds toward zero, merging cells across the equator."]},
{id:"bhld-uber-2",d:"M",t:"A live index of drivers",p:`Write <code>Grid(size=0.01)</code> with <code>update(driver, lat, lon)</code> (moves the driver, removing them from their old cell), <code>remove(driver)</code> and <code>nearby(lat, lon)</code> → sorted drivers in the point's cell and its 8 neighbours.`,
sig:"class Grid",st:R`class Grid:
    def __init__(self, size=0.01):
        pass

    def update(self, driver, lat, lon):
        pass

    def remove(self, driver):
        pass

    def nearby(self, lat, lon):
        pass`,
setup:R`def town():
    g = Grid()
    g.update("d1", 52.520, 13.404)
    g.update("d2", 52.531, 13.412)
    g.update("d3", 52.600, 13.500)
    return g`,
T:[["town().nearby(52.521, 13.405)","['d1', 'd2']"],["(lambda g: (g.update('d3', 52.519, 13.399), g.remove('d1'), g.nearby(52.521, 13.405))[2])(town())","['d2', 'd3']"],["Grid().nearby(0, 0)","[]"]],
h:["cells: cell → set of drivers; where: driver → cell.","Neighbours: for dx in (-1, 0, 1) for dy in (-1, 0, 1)."],
sol:R`class Grid:
    def __init__(self, size=0.01):
        self.size = size
        self.cells, self.where = {}, {}

    def update(self, driver, lat, lon):
        self.remove(driver)
        c = cell(lat, lon, self.size)
        self.cells.setdefault(c, set()).add(driver)
        self.where[driver] = c

    def remove(self, driver):
        c = self.where.pop(driver, None)
        if c is not None:
            self.cells[c].discard(driver)

    def nearby(self, lat, lon):
        cx, cy = cell(lat, lon, self.size)
        found = set()
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                found |= self.cells.get((cx + dx, cy + dy), set())
        return sorted(found)`,
w:["Scan every driver.","Look only at nearby cells.",["Index by cell","Move on update","9 cells per query"],"Searching only the rider's own cell misses a driver just across the border."]},
{id:"bhld-uber-3",d:"M",t:"The k closest drivers",p:`Write <code>TrackedGrid(Grid)</code>, a subclass of the given grid whose <code>update</code> also remembers each driver's exact position in <code>self.pos</code> (name → (lat, lon)). Then write <code>closest(grid, lat, lon, k)</code>: among nearby drivers, the k closest by straight-line distance on (lat, lon), ties by name.`,
sig:"closest(grid, lat, lon, k)",st:R`class TrackedGrid(Grid):
    pass

def closest(grid, lat, lon, k):
    pass`,
setup:R`def town():
    g = TrackedGrid()
    g.update("d1", 52.520, 13.404)
    g.update("d2", 52.531, 13.412)
    g.update("d3", 52.600, 13.500)
    return g`,
T:[["closest(town(), 52.521, 13.405, 1)","['d1']"],["closest(town(), 52.525, 13.408, 5)","['d1', 'd2']"],["closest(TrackedGrid(), 1, 1, 3)","[]"]],
h:["In update: call super().update(...), then self.pos[driver] = (lat, lon).","Sort nearby drivers by ((dlat² + dlon²), name)."],
sol:R`class TrackedGrid(Grid):
    def __init__(self, size=0.01):
        super().__init__(size)
        self.pos = {}

    def update(self, driver, lat, lon):
        super().update(driver, lat, lon)
        self.pos[driver] = (lat, lon)

def closest(grid, lat, lon, k):
    def d2(name):
        a, b = grid.pos[name]
        return (a - lat) ** 2 + (b - lon) ** 2
    return sorted(grid.nearby(lat, lon), key=lambda n: (d2(n), n))[:k]`,
w:["Sort every driver in the city by distance.","Grid first, then rank the few candidates.",["Candidates from the grid","Sort by distance","Take k"],"Straight-line distance ignores roads: real systems re-rank by ETA."]}]);

SER("bhld.notification", {c:"hld.notification", tp:"sysd", sn:"A notification pipeline"}, [
{id:"bhld-notification-1",d:"E",t:"Fill a message template",p:`Write <code>render(template, data)</code> replacing <code>{name}</code> placeholders with values from data; a missing value raises KeyError naming it. Use string.Formatter or str.format_map.`,
sig:"render(template, data)",st:R`def render(template, data):
    pass`,
setup:R`def err(f):
    try:
        return f()
    except KeyError as e:
        return "KeyError " + str(e)`,
T:[["render('Hi {name}, your order {order} shipped', {'name': 'Ann', 'order': 42})","'Hi Ann, your order 42 shipped'"],["err(lambda: render('Hi {name}', {}))","\"KeyError 'name'\""],["render('No placeholders', {'x': 1})","'No placeholders'"]],
h:["template.format_map(data)."],
sol:R`def render(template, data):
    return template.format_map(data)`,
w:["Concatenate strings in every service.","One template per notification kind.",["Placeholders","Fill from data"],"Sending 'Hi {name}' to a million users because a field was missing (fail loudly instead)."]},
{id:"bhld-notification-2",d:"M",t:"Which channels to use?",p:`Write <code>channels(prefs, user, kind)</code>: prefs maps user → kind → list of channels. Use the user's list for that kind; if the user has no entry for the kind, use their "default" list; if none, ["email"]. Security notices ("security") always include email, even if the user turned it off.`,
sig:"channels(prefs, user, kind)",st:R`def channels(prefs, user, kind):
    pass`,
setup:R`def err(f):
    try:
        return f()
    except KeyError as e:
        return "KeyError " + str(e)

PREFS = {"ann": {"marketing": [], "default": ["push"]}, "bo": {"security": ["sms"]}}`,
T:[["[channels(PREFS, 'ann', 'marketing'), channels(PREFS, 'ann', 'order'), channels(PREFS, 'cy', 'order')]","[[], ['push'], ['email']]"],["[channels(PREFS, 'bo', 'security'), channels(PREFS, 'ann', 'security')]","[['sms', 'email'], ['push', 'email']]"],["channels(PREFS, 'bo', 'order')","['email']"]],
h:["user_prefs = prefs.get(user, {}); chosen = user_prefs.get(kind, user_prefs.get('default', ['email']))."],
sol:R`def channels(prefs, user, kind):
    p = prefs.get(user, {})
    chosen = list(p.get(kind, p.get("default", ["email"])))
    if kind == "security" and "email" not in chosen:
        chosen.append("email")
    return chosen`,
w:["Send everything everywhere (users turn notifications off).","Respect per-kind preferences with sensible defaults.",["Kind","Default","Fallback","Security always emails"],"Letting users opt out of password-reset emails."]},
{id:"bhld-notification-3",d:"M",t:"Don't notify twice",p:`Write <code>dedupe(events, window)</code>: events are <code>(time, user, kind)</code> sorted by time; drop an event if the same (user, kind) was <em>sent</em> less than window seconds earlier. Return the events kept.`,
sig:"dedupe(events, window)",st:R`def dedupe(events, window):
    pass`,
T:[["dedupe([(0, 'ann', 'like'), (10, 'ann', 'like'), (61, 'ann', 'like'), (62, 'bo', 'like')], 60)","[(0, 'ann', 'like'), (61, 'ann', 'like'), (62, 'bo', 'like')]"],["dedupe([(0, 'a', 'x'), (59, 'a', 'x'), (100, 'a', 'x')], 60)","[(0, 'a', 'x'), (100, 'a', 'x')]"],["dedupe([], 5)","[]"]],
h:["last_sent[(user, kind)] holds the time of the last kept event."],
sol:R`def dedupe(events, window):
    last, kept = {}, []
    for t, user, kind in events:
        key = (user, kind)
        if key in last and t - last[key] < window:
            continue
        last[key] = t
        kept.append((t, user, kind))
    return kept`,
w:["One push per like (20 pushes in a minute).","Suppress repeats within a window.",["Last sent per (user, kind)","Skip inside the window"],"Measuring from the last dropped event instead of the last sent one."]}]);

SER("bhld.crawler", {c:"hld.crawler", tp:"sysd", sn:"A crawler's frontier"}, [
{id:"bhld-crawler-1",d:"E",t:"Extract a page's links",p:`Write <code>links(html, base)</code>: find every <code>href="…"</code> (double quotes), resolve it against base with urljoin, drop the fragment, keep only http/https URLs, and return them de-duplicated in first-seen order.`,
sig:"links(html, base)",st:R`import re
from urllib.parse import urljoin, urldefrag

def links(html, base):
    pass`,
T:[["links('<a href=\"/a\">A</a> <a href=\"b.html#x\">B</a> <a href=\"/a\">again</a>', 'https://s.com/dir/')","['https://s.com/a', 'https://s.com/dir/b.html']"],["links('<a href=\"mailto:x@y.z\">m</a><a href=\"https://o.com\">o</a>', 'https://s.com/')","['https://o.com']"],["links('no links here', 'https://s.com/')","[]"]],
h:["re.findall(r'href=\"([^\"]*)\"', html); urldefrag(url)[0]."],
sol:R`import re
from urllib.parse import urljoin, urldefrag

def links(html, base):
    out = []
    for href in re.findall(r'href="([^"]*)"', html):
        url = urldefrag(urljoin(base, href))[0]
        if url.startswith(("http://", "https://")) and url not in out:
            out.append(url)
    return out`,
w:["Follow raw hrefs (relative links break).","Resolve, normalise and filter.",["Find hrefs","urljoin","Drop fragments and other schemes"],"Crawling the same page under ten '#section' URLs."]},
{id:"bhld-crawler-2",d:"M",t:"Crawl breadth-first",p:`Write <code>crawl(pages, start, max_pages, max_depth)</code>: pages maps url → html (a missing url fails to fetch and has no links, but it still counts as visited and as one of the max_pages fetches). Visit breadth-first from start, never twice, up to max_pages fetches and links at most max_depth hops from start. Return the visited urls in order.`,
sig:"crawl(pages, start, max_pages, max_depth)",st:R`from collections import deque

def crawl(pages, start, max_pages, max_depth):
    pass`,
setup:R`SITE = {
    "https://s.com/": '<a href="/a">a</a><a href="/b">b</a>',
    "https://s.com/a": '<a href="/c">c</a><a href="/">home</a>',
    "https://s.com/b": '<a href="/c">c</a><a href="/dead">x</a>',
    "https://s.com/c": '<a href="/d">d</a>',
    "https://s.com/d": "",
}`,
T:[["crawl(SITE, 'https://s.com/', 10, 10)","['https://s.com/', 'https://s.com/a', 'https://s.com/b', 'https://s.com/c', 'https://s.com/dead', 'https://s.com/d']"],["crawl(SITE, 'https://s.com/', 3, 10)","['https://s.com/', 'https://s.com/a', 'https://s.com/b']"],["crawl(SITE, 'https://s.com/', 10, 1)","['https://s.com/', 'https://s.com/a', 'https://s.com/b']"]],
h:["Queue of (url, depth) and a seen set; add to seen when enqueuing."],
sol:R`from collections import deque

def crawl(pages, start, max_pages, max_depth):
    queue, seen, visited = deque([(start, 0)]), {start}, []
    while queue and len(visited) < max_pages:
        url, depth = queue.popleft()
        visited.append(url)
        html = pages.get(url)
        if html is None or depth == max_depth:
            continue
        for link in links(html, url):
            if link not in seen:
                seen.add(link)
                queue.append((link, depth + 1))
    return visited`,
w:["Depth-first: wander into one corner of the web forever.","BFS with a seen set and limits.",["Queue with depth","Seen on enqueue","Stop at limits"],"No seen set: two pages linking each other loop forever."]},
{id:"bhld-crawler-3",d:"M",t:"Spot duplicate pages",p:`Different URLs often serve the same page. Write <code>fingerprint(html)</code>: lower-case, collapse whitespace, strip, then the first 12 hex digits of SHA-1; and <code>dedupe_pages(pages)</code> → sorted lists of urls sharing a fingerprint (only groups of 2+), sorted by their first url.`,
sig:"fingerprint(html) / dedupe_pages(pages)",st:R`import hashlib

def fingerprint(html):
    pass

def dedupe_pages(pages):
    pass`,
T:[["fingerprint('Hello   World') == fingerprint(' hello world ')","True"],["dedupe_pages({'u1': 'A  b', 'u2': 'a b', 'u3': 'c', 'u4': 'C', 'u5': 'd'})","[['u1', 'u2'], ['u3', 'u4']]"],["dedupe_pages({})","[]"]],
h:["' '.join(html.lower().split()) collapses whitespace."],
sol:R`import hashlib

def fingerprint(html):
    text = " ".join(html.lower().split())
    return hashlib.sha1(text.encode()).hexdigest()[:12]

def dedupe_pages(pages):
    groups = {}
    for url, html in pages.items():
        groups.setdefault(fingerprint(html), []).append(url)
    return sorted((sorted(g) for g in groups.values() if len(g) > 1), key=lambda g: g[0])`,
w:["Index every copy of the same page.","Fingerprint normalised content.",["Normalise","Hash","Group"],"Storing millions of identical pages that differ only in tracking parameters."]}]);

SER("bhld.typeahead", {c:"hld.typeahead", tp:"sysd", sn:"A trie with cached top-k"}, [
{id:"bhld-typeahead-1",d:"E",t:"A trie with counts",p:`Write <code>Trie()</code> with <code>add(word, count)</code> (adds to an existing count) and <code>words(prefix)</code> → sorted list of (word, count) for every word with that prefix.`,
sig:"class Trie",st:R`class Trie:
    def __init__(self):
        pass

    def add(self, word, count):
        pass

    def words(self, prefix):
        pass`,
setup:R`def sample():
    t = Trie()
    for w, c in [("car", 50), ("cart", 20), ("cat", 70), ("dog", 10), ("car", 5)]:
        t.add(w, c)
    return t`,
T:[["sample().words('ca')","[('car', 55), ('cart', 20), ('cat', 70)]"],["[sample().words('dog'), sample().words('x')]","[[('dog', 10)], []]"],["sample().words('')[:2]","[('car', 55), ('cart', 20)]"]],
h:["Nodes as dicts: children; store the count under a special key like '$'.","Walk to the prefix node, then DFS collecting words."],
sol:R`class Trie:
    def __init__(self):
        self.root = {}

    def add(self, word, count):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node["$"] = node.get("$", 0) + count

    def _node(self, prefix):
        node = self.root
        for ch in prefix:
            if ch not in node:
                return None
            node = node[ch]
        return node

    def words(self, prefix):
        out = []
        def walk(node, path):
            for k, child in node.items():
                if k == "$":
                    out.append((path, child))
                else:
                    walk(child, path + k)
        start = self._node(prefix)
        if start is not None:
            walk(start, prefix)
        return sorted(out)`,
w:["Scan every word for each keystroke.","Walk a trie to the prefix.",["Insert character by character","Walk to the prefix","Collect below"],"Collecting the whole subtree for a one-letter prefix (millions of words)."]},
{id:"bhld-typeahead-2",d:"M",t:"Top k suggestions",p:`Write <code>top(trie, prefix, k)</code> → the k words with the highest counts under the prefix (ties alphabetical).`,
sig:"top(trie, prefix, k)",st:R`def top(trie, prefix, k):
    pass`,
T:[["top(sample(), 'ca', 2)","['cat', 'car']"],["top(sample(), '', 10)","['cat', 'car', 'cart', 'dog']"],["top(sample(), 'z', 3)","[]"]],
h:["sorted(trie.words(prefix), key=lambda wc: (-wc[1], wc[0]))[:k], keeping only words."],
sol:R`def top(trie, prefix, k):
    return [w for w, _ in sorted(trie.words(prefix), key=lambda wc: (-wc[1], wc[0]))[:k]]`,
w:["Show alphabetical matches.","Rank by popularity.",["All matches","Sort by count","Take k"],"Computing this on every keystroke over a huge subtree."]},
{id:"bhld-typeahead-3",d:"M",t:"Cache the top k in each node",p:`Write <code>CachedTrie(k)</code> (subclass of Trie): after every add, store the top k words of each node on the word's path under key "#". <code>fast_top(prefix)</code> reads the cache in O(len(prefix)). It must agree with top().`,
sig:"class CachedTrie(Trie)",st:R`class CachedTrie(Trie):
    pass`,
setup:R`def sample(cls=None, k=2):
    t = cls(k) if cls else Trie()
    for w, c in [("car", 50), ("cart", 20), ("cat", 70), ("dog", 10), ("car", 5)]:
        t.add(w, c)
    return t`,
T:[["sample(CachedTrie).fast_top('ca')","['cat', 'car']"],["all(sample(CachedTrie, 3).fast_top(p) == top(sample(), p, 3) for p in ['', 'c', 'ca', 'car', 'd', 'x'])","True"],["CachedTrie(2).fast_top('a')","[]"]],
h:["Skip the '#' and '$' keys when walking in words(); override words to ignore '#'.","After add, recompute the top list for every prefix of the word (simple and correct)."],
sol:R`class CachedTrie(Trie):
    def __init__(self, k):
        super().__init__()
        self.k = k

    def words(self, prefix):
        out = []
        def walk(node, path):
            for key, child in node.items():
                if key == "$":
                    out.append((path, child))
                elif key != "#":
                    walk(child, path + key)
        start = self._node(prefix)
        if start is not None:
            walk(start, prefix)
        return sorted(out)

    def add(self, word, count):
        super().add(word, count)
        for i in range(len(word) + 1):
            self._node(word[:i])["#"] = top(self, word[:i], self.k)

    def fast_top(self, prefix):
        node = self._node(prefix)
        return node.get("#", []) if node is not None else []`,
w:["Rank the subtree on every keystroke.","Precompute top-k at each node; reads are a walk.",["Update caches on write","Read the node's cache"],"Reads are what users wait for; writes (count updates) can be batched offline."]}]);

SER("bhld.dropbox", {c:"hld.dropbox", tp:"sysd", sn:"A file sync engine"}, [
{id:"bhld-dropbox-1",d:"E",t:"What changed in the folder?",p:`Snapshots map path → content hash. Write <code>changes(old, new)</code> → <code>(added, removed, modified)</code>, each a sorted list of paths.`,
sig:"changes(old, new)",st:R`def changes(old, new):
    pass`,
T:[["changes({'a': 1, 'b': 2, 'c': 3}, {'a': 1, 'b': 9, 'd': 4})","(['d'], ['c'], ['b'])"],["changes({}, {'x': 1})","(['x'], [], [])"],["changes({'x': 1}, {'x': 1})","([], [], [])"]],
h:["Set operations on the keys; modified = common keys with different hashes."],
sol:R`def changes(old, new):
    added = sorted(new.keys() - old.keys())
    removed = sorted(old.keys() - new.keys())
    modified = sorted(p for p in old.keys() & new.keys() if old[p] != new[p])
    return added, removed, modified`,
w:["Re-upload the whole folder.","Diff snapshots by hash.",["Added","Removed","Modified"],"Comparing modification times, which lie after a copy."]},
{id:"bhld-dropbox-2",d:"M",t:"Three-way sync plan",p:`Write <code>plan(base, local, remote)</code> where base is the last synced state. For every path in any of them, decide: "upload" (only local changed), "download" (only remote changed), "delete remote" / "delete local" (deleted on one side, unchanged on the other), "conflict" (both changed differently), or nothing when they agree. Return a sorted list of <code>(path, action)</code>. A missing path has hash None.`,
sig:"plan(base, local, remote)",st:R`def plan(base, local, remote):
    pass`,
T:[["plan({'a': 1, 'b': 1, 'c': 1, 'd': 1}, {'a': 2, 'b': 1, 'c': 1}, {'a': 1, 'b': 3, 'd': 1})","[('a', 'upload'), ('b', 'download'), ('c', 'delete local'), ('d', 'delete remote')]"],["plan({}, {'new': 1}, {'new': 2})","[('new', 'conflict')]"],["plan({'x': 1}, {'x': 2}, {'x': 2})","[]"]],
h:["b, l, r = base.get(p), local.get(p), remote.get(p). If l == r: nothing. If l == b: remote changed. If r == b: local changed. Else conflict.","When the changed side is None, it was a delete."],
sol:R`def plan(base, local, remote):
    out = []
    for p in sorted(base.keys() | local.keys() | remote.keys()):
        b, l, r = base.get(p), local.get(p), remote.get(p)
        if l == r:
            continue
        if l == b:
            out.append((p, "delete local" if r is None else "download"))
        elif r == b:
            out.append((p, "delete remote" if l is None else "upload"))
        else:
            out.append((p, "conflict"))
    return out`,
w:["Two-way diff (can't tell a delete from a new file).","Compare both sides with the last synced base.",["Agree → nothing","One side changed → copy it","Both → conflict"],"Without a base, a file deleted locally gets re-downloaded forever."]},
{id:"bhld-dropbox-3",d:"M",t:"Name a conflicted copy",p:`On conflict, keep both: write <code>conflict_name(path, device, date)</code> → e.g. <code>"notes (laptop's conflicted copy 2024-05-01).txt"</code>, inserting before the last extension of the file name only (a dot in a folder name doesn't count; no extension → append).`,
sig:"conflict_name(path, device, date)",st:R`def conflict_name(path, device, date):
    pass`,
T:[["conflict_name('notes.txt', 'laptop', '2024-05-01')","\"notes (laptop's conflicted copy 2024-05-01).txt\""],["conflict_name('v1.2/report.final.pdf', 'phone', '2024-01-09')","\"v1.2/report.final (phone's conflicted copy 2024-01-09).pdf\""],["conflict_name('docs.d/README', 'pc', '2024-02-02')","\"docs.d/README (pc's conflicted copy 2024-02-02)\""]],
h:["folder, slash, name = path.rpartition('/'); then split name at its last dot (ignore a leading-dot-only name)."],
sol:R`def conflict_name(path, device, date):
    folder, slash, name = path.rpartition("/")
    stem, dot, ext = name.rpartition(".")
    tag = " (" + device + "'s conflicted copy " + date + ")"
    new = stem + tag + "." + ext if dot and stem else name + tag
    return folder + slash + new`,
w:["Last writer wins (someone's edits vanish).","Keep both and let the person merge.",["Split off the folder","Insert before the extension"],"Inserting at the first dot in the whole path, renaming the folder instead."]}]);

SER("bhld.ticketmaster", {c:"hld.ticketmaster", tp:"sysd", sn:"A virtual waiting room"}, [
{id:"bhld-ticketmaster-1",d:"E",t:"Join a waiting room",p:`Write <code>Room()</code> with <code>join(user)</code> → the user's position (1-based; joining twice keeps the original place) and <code>position(user)</code> → current position or None.`,
sig:"class Room",st:R`class Room:
    def __init__(self):
        pass

    def join(self, user):
        pass

    def position(self, user):
        pass`,
T:[["(lambda r: [r.join('a'), r.join('b'), r.join('a'), r.position('b'), r.position('z')])(Room())","[1, 2, 1, 2, None]"],["(lambda r: [r.join(u) for u in 'xyz'])(Room())","[1, 2, 3]"],["Room().position('a')","None"]],
h:["A list for order plus a set (or the list itself) to detect repeats."],
sol:R`class Room:
    def __init__(self):
        self.queue = []

    def join(self, user):
        if user not in self.queue:
            self.queue.append(user)
        return self.queue.index(user) + 1

    def position(self, user):
        return self.queue.index(user) + 1 if user in self.queue else None`,
w:["Let everyone hit the booking system at once.","Queue them in a waiting room.",["Append once","Report position"],"Refreshing the page sends you to the back: keep the original place."]},
{id:"bhld-ticketmaster-2",d:"M",t:"Admit people in batches",p:`Write <code>Gate(Room)</code>, a subclass of the given waiting room, with <code>tick(n, now)</code>: admit the first n waiting users (removing them from the queue), remembering when each was admitted; return the admitted list. <code>position</code> keeps working for those still waiting.`,
sig:"class Gate(Room)",st:R`class Gate(Room):
    pass`,
T:[["(lambda g: ([g.join(u) for u in 'abcde'], g.tick(2, 0), g.position('d'), g.tick(10, 60))[1:])(Gate())","(['a', 'b'], 2, ['c', 'd', 'e'])"],["(lambda g: (g.join('a'), g.tick(0, 0), g.position('a'))[1:])(Gate())","([], 1)"],["Gate().tick(5, 0)","[]"]],
h:["admitted = self.queue[:n]; self.queue = self.queue[n:]; record times in a dict."],
sol:R`class Gate(Room):
    def __init__(self):
        super().__init__()
        self.admitted = {}

    def tick(self, n, now):
        batch, self.queue = self.queue[:n], self.queue[n:]
        for u in batch:
            self.admitted[u] = now
        return batch`,
w:["Open the floodgates at 10:00.","Admit at the rate the backend can handle.",["Take n from the front","Record admission time"],"Admitting faster than checkout can process, moving the crash downstream."]},
{id:"bhld-ticketmaster-3",d:"M",t:"A limited time to buy",p:`Admitted users have <code>window</code> seconds to buy. Give Gate two methods. <code>can_buy(user, now, window)</code>: True only if admitted and now − admitted_at &lt; window. <code>expired(now, window)</code> → sorted users whose window has passed (their seats can go back on sale).`,
sig:"Gate.can_buy / Gate.expired",st:R`def can_buy(self, user, now, window):
    pass

def expired(self, now, window):
    pass

Gate.can_buy, Gate.expired = can_buy, expired`,
T:[["(lambda g: ([g.join(u) for u in 'abc'], g.tick(2, 0), [g.can_buy(u, 100, 600) for u in 'abc'], g.can_buy('a', 600, 600))[2:])(Gate())","([True, True, False], False)"],["(lambda g: ([g.join(u) for u in 'abc'], g.tick(1, 0), g.tick(1, 300), g.expired(650, 600))[3])(Gate())","['a']"],["Gate().expired(0, 10)","[]"]],
h:["self.admitted.get(user) is None → not admitted."],
sol:R`def can_buy(self, user, now, window):
    t = self.admitted.get(user)
    return t is not None and now - t < window

def expired(self, now, window):
    return sorted(u for u, t in self.admitted.items() if now - t >= window)

Gate.can_buy, Gate.expired = can_buy, expired`,
w:["Admitted forever (bots hoard slots).","A limited window, then the slot goes back.",["Admitted and inside the window","List expired users"],"Seats held by people who walked away, while the queue waits."]}]);

SER("bhld.payment", {c:"hld.payment", tp:"sysd", sn:"Idempotent charges and a double-entry ledger"}, [
{id:"bhld-payment-1",d:"E",t:"Charge once per idempotency key",p:`Write <code>Payments()</code> with <code>charge(key, amount)</code>: the first call with a key creates a charge "ch1", "ch2", … and returns <code>(charge_id, amount)</code>; repeating the key returns the stored result without charging again. <code>count()</code> returns how many charges were really made.`,
sig:"class Payments",st:R`class Payments:
    def __init__(self):
        pass

    def charge(self, key, amount):
        pass

    def count(self):
        pass`,
T:[["(lambda p: [p.charge('k1', 50), p.charge('k1', 50), p.charge('k2', 10), p.count()])(Payments())","[('ch1', 50), ('ch1', 50), ('ch2', 10), 2]"],["Payments().count()","0"],["(lambda p: [p.charge(str(i % 3), 1) for i in range(6)][-1])(Payments())","('ch3', 1)"]],
h:["results[key] = (id, amount)."],
sol:R`class Payments:
    def __init__(self):
        self.results = {}

    def charge(self, key, amount):
        if key not in self.results:
            self.results[key] = ("ch" + str(len(self.results) + 1), amount)
        return self.results[key]

    def count(self):
        return len(self.results)`,
w:["Charge on every request (a retry charges twice).","Store the result under the client's key.",["First call charges","Repeats return the stored result"],"A timeout, a retry, and the customer pays twice."]},
{id:"bhld-payment-2",d:"M",t:"A key reused for another amount",p:`Write <code>StrictPayments(Payments)</code>, a subclass of the given class that raises ValueError if a key is reused with a different amount.`,
sig:"class StrictPayments(Payments)",st:R`class StrictPayments(Payments):
    pass`,
setup:R`def err(f):
    try:
        return f()
    except Exception as e:
        return type(e).__name__`,
T:[["(lambda p: [p.charge('k', 5), err(lambda: p.charge('k', 6)), p.charge('k', 5), p.count()])(StrictPayments())","[('ch1', 5), 'ValueError', ('ch1', 5), 1]"],["StrictPayments().charge('a', 1)","('ch1', 1)"],["isinstance(StrictPayments(), Payments)","True"]],
h:["Check self.results.get(key) before calling super().charge."],
sol:R`class StrictPayments(Payments):
    def charge(self, key, amount):
        prev = self.results.get(key)
        if prev is not None and prev[1] != amount:
            raise ValueError("idempotency key reused with different parameters")
        return super().charge(key, amount)`,
w:["Silently return the old result for a different request.","Reject a key reused with different parameters.",["Compare with the stored request","Raise on mismatch"],"A client bug reusing keys and charging the wrong amount without anyone noticing."]},
{id:"bhld-payment-3",d:"M",t:"A ledger where money never vanishes",p:`Write <code>Ledger()</code> with <code>transfer(src, dst, amount)</code> recording two entries (−amount for src, +amount for dst; amount must be positive or ValueError), <code>balance(account)</code>, and <code>check()</code> → True when all entries sum to zero.`,
sig:"class Ledger",st:R`class Ledger:
    def __init__(self):
        pass

    def transfer(self, src, dst, amount):
        pass

    def balance(self, account):
        pass

    def check(self):
        pass`,
T:[["(lambda l: (l.transfer('customer', 'merchant', 100), l.transfer('merchant', 'fees', 3), [l.balance(a) for a in ('customer', 'merchant', 'fees')], l.check())[2:])(Ledger())","([-100, 97, 3], True)"],["err(lambda: Ledger().transfer('a', 'b', 0))","'ValueError'"],["(lambda l: (l.balance('nobody'), l.check()))(Ledger())","(0, True)"]],
h:["entries = list of (account, delta)."],
sol:R`class Ledger:
    def __init__(self):
        self.entries = []

    def transfer(self, src, dst, amount):
        if amount <= 0:
            raise ValueError("amount must be positive")
        self.entries += [(src, -amount), (dst, amount)]

    def balance(self, account):
        return sum(d for a, d in self.entries if a == account)

    def check(self):
        return sum(d for _, d in self.entries) == 0`,
w:["One mutable balance column per account.","Append-only entries that always balance.",["Two entries per transfer","Balance = sum","Total is zero"],"Updating a balance in place: no audit trail when numbers disagree."]}]);

SER("bhld.leaderboard", {c:"hld.leaderboard", tp:"sysd", sn:"Top-k and players around you"}, [
{id:"bhld-leaderboard-1",d:"E",t:"The k highest scores",p:`Write <code>top_k(scores, k)</code> → list of <code>(player, score)</code> for the k highest scores (ties by name), using heapq.nsmallest or nlargest.`,
sig:"top_k(scores, k)",st:R`import heapq

def top_k(scores, k):
    pass`,
T:[["top_k({'ann': 90, 'bo': 120, 'cy': 90, 'di': 50}, 3)","[('bo', 120), ('ann', 90), ('cy', 90)]"],["top_k({'x': 1}, 5)","[('x', 1)]"],["top_k({}, 3)","[]"]],
h:["heapq.nsmallest(k, scores.items(), key=lambda kv: (-kv[1], kv[0]))."],
sol:R`import heapq

def top_k(scores, k):
    return heapq.nsmallest(k, scores.items(), key=lambda kv: (-kv[1], kv[0]))`,
w:["Sort all players for a top 10.","A heap finds the top k in O(n log k).",["Key by (−score, name)","Take k"],"Sorting a billion players to show ten."]},
{id:"bhld-leaderboard-2",d:"M",t:"A live leaderboard",p:`Write <code>Board()</code> with <code>add(player, points)</code> (adds to their score), <code>score(player)</code> and <code>top(k)</code> (reusing top_k).`,
sig:"class Board",st:R`class Board:
    def __init__(self):
        pass

    def add(self, player, points):
        pass

    def score(self, player):
        pass

    def top(self, k):
        pass`,
T:[["(lambda b: (b.add('a', 10), b.add('b', 5), b.add('b', 10), b.top(2)))(Board())[3]","[('b', 15), ('a', 10)]"],["(lambda b: (b.add('a', 3), b.score('a'), b.score('zz')))(Board())[1:]","(3, 0)"],["Board().top(3)","[]"]],
h:["A dict of scores; score of an unknown player is 0."],
sol:R`class Board:
    def __init__(self):
        self.scores = {}

    def add(self, player, points):
        self.scores[player] = self.scores.get(player, 0) + points

    def score(self, player):
        return self.scores.get(player, 0)

    def top(self, k):
        return top_k(self.scores, k)`,
w:["Recompute the board from all games on every view.","Keep running totals.",["Add points","Read the top"],"Recomputing scores from raw events for each page view."]},
{id:"bhld-leaderboard-3",d:"M",t:"Players around me",p:`Give Board a method <code>around(player, n)</code>: the ranked list (score desc, name asc) slice from n places above the player to n places below, as <code>(rank, player, score)</code> with 1-based positions.`,
sig:"Board.around(player, n)",st:R`def around(self, player, n):
    pass

Board.around = around`,
T:[["(lambda b: ([b.add(p, s) for p, s in [('a', 50), ('b', 40), ('c', 30), ('d', 20), ('e', 10)]], b.around('c', 1))[1])(Board())","[(2, 'b', 40), (3, 'c', 30), (4, 'd', 20)]"],["(lambda b: ([b.add(p, s) for p, s in [('a', 50), ('b', 40), ('c', 30)]], b.around('a', 2))[1])(Board())","[(1, 'a', 50), (2, 'b', 40), (3, 'c', 30)]"],["(lambda b: (b.add('solo', 1), b.around('solo', 3))[1])(Board())","[(1, 'solo', 1)]"]],
h:["ranked = sorted(...); i = index of the player; slice max(0, i − n) to i + n + 1."],
sol:R`def around(self, player, n):
    ranked = sorted(self.scores.items(), key=lambda kv: (-kv[1], kv[0]))
    i = [p for p, _ in ranked].index(player)
    lo = max(0, i - n)
    return [(j + 1, p, s) for j, (p, s) in enumerate(ranked[lo:i + n + 1], lo)]

Board.around = around`,
w:["Only show the global top 10 (most players never see themselves).","Show the neighbourhood around the player.",["Rank","Find the player","Slice around"],"Players at rank 2 million only ever see a board they're not on."]}]);

SER("bhld.ratelimiter", {c:"hld.ratelimiter", tp:"sysd", sn:"A distributed limiter on a shared counter store"}, [
{id:"bhld-ratelimiter-1",d:"E",t:"A tiny Redis",p:`Write <code>FakeRedis()</code> with <code>incr(key, now)</code> (returns the new value; an expired key counts as missing), <code>expire(key, seconds, now)</code> and <code>get(key, now)</code> (None if missing or expired). Keys expire when now ≥ their expiry time. <code>expire</code> does nothing if the key is missing or expired.`,
sig:"class FakeRedis",st:R`class FakeRedis:
    def __init__(self):
        pass

    def incr(self, key, now):
        pass

    def expire(self, key, seconds, now):
        pass

    def get(self, key, now):
        pass`,
T:[["(lambda r: [r.incr('k', 0), r.incr('k', 1), r.get('k', 2), r.get('x', 2)])(FakeRedis())","[1, 2, 2, None]"],["(lambda r: (r.incr('k', 0), r.expire('k', 10, 0), r.get('k', 9), r.get('k', 10), r.incr('k', 11)))(FakeRedis())[2:]","(1, None, 1)"],["FakeRedis().get('a', 0)","None"]],
h:["Store key → [value, expires_at or None]; purge expired keys on access."],
sol:R`class FakeRedis:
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
        e = self._live(key, now)
        if e:
            e[1] = now + seconds

    def get(self, key, now):
        e = self._live(key, now)
        return e[0] if e else None`,
w:["Counters in each app server's memory (limits multiply by the server count).","One shared store all servers use.",["INCR","EXPIRE","Lazy expiry"],"Ten servers each allowing 100/min: the real limit is 1,000."]},
{id:"bhld-ratelimiter-2",d:"M",t:"Limit requests with INCR and EXPIRE",p:`Write <code>allow(r, user, now, limit, window)</code>: key = user + ":" + str(now // window); INCR it; when the result is 1, set an expiry of window seconds; allow if the count ≤ limit.`,
sig:"allow(r, user, now, limit, window)",st:R`def allow(r, user, now, limit, window):
    pass`,
T:[["(lambda r: [allow(r, 'ann', t, 2, 60) for t in (0, 10, 20, 60, 61)])(FakeRedis())","[True, True, False, True, True]"],["(lambda r: ([allow(r, 'ann', 0, 1, 60), allow(r, 'bo', 0, 1, 60)], len(r.data), r.get('ann:0', 59), r.get('ann:0', 60)))(FakeRedis())","([True, True], 2, 1, None)"],["allow(FakeRedis(), 'x', 0, 0, 60)","False"]],
h:["n = r.incr(key, now); if n == 1: r.expire(key, window, now)."],
sol:R`def allow(r, user, now, limit, window):
    key = user + ":" + str(now // window)
    n = r.incr(key, now)
    if n == 1:
        r.expire(key, window, now)
    return n <= limit`,
w:["Read, check, then write (two servers race past the limit).","INCR is atomic: count first, then decide.",["Window key","Atomic increment","Expire once"],"GET then SET from two servers at once lets both through."]},
{id:"bhld-ratelimiter-3",d:"M",t:"An approximate sliding window",p:`Fixed windows allow bursts at the boundary. Write <code>allow_sliding(r, user, now, limit, window)</code>: estimate = previous window's count × (1 − elapsed fraction of the current window) + current count (before this request); if estimate + 1 &gt; limit reject without counting, else INCR the current window (expiry 2 × window) and allow.`,
sig:"allow_sliding(r, user, now, limit, window)",st:R`def allow_sliding(r, user, now, limit, window):
    pass`,
T:[["(lambda r: [allow_sliding(r, 'a', t, 2, 60) for t in (50, 55, 60, 61, 100)])(FakeRedis())","[True, True, False, False, True]"],["(lambda r: [allow(r, 'b', t, 2, 60) for t in (50, 55, 60, 61)])(FakeRedis())","[True, True, True, True]"],["(lambda r: [allow_sliding(r, 'c', t, 1, 10) for t in (0, 5, 10, 21)])(FakeRedis())","[True, False, False, True]"]],
h:["cur = now // window; prev count = r.get(user + ':' + str(cur − 1), now) or 0; elapsed = (now % window) / window."],
sol:R`def allow_sliding(r, user, now, limit, window):
    cur = now // window
    prev = r.get(user + ":" + str(cur - 1), now) or 0
    count = r.get(user + ":" + str(cur), now) or 0
    estimate = prev * (1 - (now % window) / window) + count
    if estimate + 1 > limit:
        return False
    key = user + ":" + str(cur)
    if r.incr(key, now) == 1:
        r.expire(key, 2 * window, now)
    return True`,
w:["A full log of timestamps per user (memory heavy).","Two counters and a weighted estimate.",["Previous and current counts","Weight by elapsed time","Allow or reject"],"Counting rejected requests, so a blocked client stays blocked forever."]}]);

SER("bhld.llmapp", {c:"hld.llmapp", tp:"sysd", sn:"A small retrieval-augmented generation pipeline"}, [
{id:"bhld-llmapp-1",d:"E",t:"Chunk a document",p:`Write <code>chunk(text, size, overlap)</code>: split into words and return chunks of <code>size</code> words, each starting <code>size − overlap</code> words after the previous one; stop once a chunk reaches the end. Chunks are joined with single spaces.`,
sig:"chunk(text, size, overlap)",st:R`def chunk(text, size, overlap):
    pass`,
T:[["chunk('a b c d e f g', 3, 1)","['a b c', 'c d e', 'e f g']"],["chunk('one two', 5, 2)","['one two']"],["[chunk('', 3, 1), len(chunk(' '.join(map(str, range(100))), 20, 5))]","[[], 7]"]],
h:["step = size − overlap; for start in range(0, len(words), step): take words[start:start + size]; break when start + size >= len(words)."],
sol:R`def chunk(text, size, overlap):
    words = text.split()
    out, step = [], size - overlap
    for start in range(0, len(words), step):
        out.append(" ".join(words[start:start + size]))
        if start + size >= len(words):
            break
    return out`,
w:["Put whole documents in the prompt.","Overlapping chunks so no idea is cut in half.",["Words","Step by size − overlap","Stop at the end"],"No overlap: the answer straddles two chunks and neither scores well."]},
{id:"bhld-llmapp-2",d:"M",t:"Retrieve the best chunks",p:`Write <code>retrieve(chunks, query, k)</code>: score each chunk by how many distinct lower-cased query words (letters and digits only) it contains; return the indexes of the top k chunks with score &gt; 0 (ties: lower index). Only whole words count: "cat" isn't in "Cats sleep".`,
sig:"retrieve(chunks, query, k)",st:R`import re

def retrieve(chunks, query, k):
    pass`,
setup:R`CH = ["Kafka stores events in partitions", "Redis is an in-memory cache", "Partitions let Kafka scale consumers", "Cats sleep a lot"]`,
T:[["retrieve(CH, 'How does Kafka scale partitions?', 2)","[2, 0]"],["retrieve(CH, 'redis cache', 5)","[1]"],["retrieve(CH, 'quantum', 3)","[]"]],
h:["words = set(re.findall(r'[a-z0-9]+', text.lower())); score = len(q & words)."],
sol:R`import re

def _words(s):
    return set(re.findall(r"[a-z0-9]+", s.lower()))

def retrieve(chunks, query, k):
    q = _words(query)
    scored = [(len(q & _words(c)), i) for i, c in enumerate(chunks)]
    ranked = sorted((s, i) for s, i in scored if s > 0)
    ranked.sort(key=lambda si: (-si[0], si[1]))
    return [i for _, i in ranked[:k]]`,
w:["Send every chunk to the model.","Retrieve only the most relevant chunks.",["Tokenise","Score overlap","Top k"],"Keyword overlap misses synonyms; real systems use embeddings."]},
{id:"bhld-llmapp-3",d:"M",t:"Fit the prompt budget",p:`Write <code>prompt(question, chunks, query_k, budget)</code>: retrieve query_k chunk indexes for the question, then add their text in that order while the total word count of included chunks stays ≤ budget (skip a chunk that doesn't fit, try the next). Return the lines: "Context:", one "- chunk" line each, then "Question: " + question.`,
sig:"prompt(question, chunks, query_k, budget)",st:R`def prompt(question, chunks, query_k, budget):
    pass`,
T:[["prompt('How does Kafka scale partitions?', CH, 2, 20)","['Context:', '- Partitions let Kafka scale consumers', '- Kafka stores events in partitions', 'Question: How does Kafka scale partitions?']"],["prompt('How does Kafka scale partitions?', CH, 2, 5)","['Context:', '- Partitions let Kafka scale consumers', 'Question: How does Kafka scale partitions?']"],["prompt('quantum?', CH, 3, 50)","['Context:', 'Question: quantum?']"]],
h:["used += len(chunk.split()) when it fits."],
sol:R`def prompt(question, chunks, query_k, budget):
    lines, used = ["Context:"], 0
    for i in retrieve(chunks, question, query_k):
        n = len(chunks[i].split())
        if used + n <= budget:
            lines.append("- " + chunks[i])
            used += n
    lines.append("Question: " + question)
    return lines`,
w:["Cram everything and get truncated.","Budget the context window explicitly.",["Retrieve","Add while it fits","Ask the question last"],"Overflowing the context window, so the question itself gets cut off."]}]);

SER("bhld.geo", {c:"hld.geo", tp:"sysd", sn:"Geohash"}, [
{id:"bhld-geo-1",d:"E",t:"Encode a geohash",p:`Write <code>geohash(lat, lon, precision)</code>: interleave bits, starting with longitude, by repeatedly halving [−180, 180] and [−90, 90] (bit 1 = upper half, a value equal to the midpoint goes up); every 5 bits become one character of <code>"0123456789bcdefghjkmnpqrstuvwxyz"</code>.`,
sig:"geohash(lat, lon, precision)",st:R`BASE32 = "0123456789bcdefghjkmnpqrstuvwxyz"

def geohash(lat, lon, precision):
    pass`,
T:[["geohash(57.64911, 10.40744, 11)","'u4pruydqqvj'"],["[geohash(52.5200, 13.4050, 6), geohash(48.8566, 2.3522, 6)]","['u33dc0', 'u09tvw']"],["geohash(0, 0, 1)","'s'"]],
h:["Keep lat/lon ranges; alternate which one you halve; accumulate 5 bits, then emit a character."],
sol:R`BASE32 = "0123456789bcdefghjkmnpqrstuvwxyz"

def geohash(lat, lon, precision):
    lat_r, lon_r = [-90.0, 90.0], [-180.0, 180.0]
    out, bits, n, even = "", 0, 0, True
    while len(out) < precision:
        rng, val = (lon_r, lon) if even else (lat_r, lat)
        mid = (rng[0] + rng[1]) / 2
        if val >= mid:
            bits = bits * 2 + 1
            rng[0] = mid
        else:
            bits = bits * 2
            rng[1] = mid
        even = not even
        n += 1
        if n == 5:
            out += BASE32[bits]
            bits = n = 0
    return out`,
w:["Store raw lat/lon and scan.","A string whose prefixes are nested boxes.",["Halve alternately","5 bits per character"],"Starting with latitude: the hash won't match anyone else's."]},
{id:"bhld-geo-2",d:"M",t:"Decode a geohash",p:`Write <code>decode(h)</code> → <code>(lat, lon, lat_err, lon_err)</code>: the centre of the cell and half its height/width, each rounded to 6 decimals.`,
sig:"decode(h)",st:R`def decode(h):
    pass`,
T:[["decode('u33dc0')","(52.517395, 13.408813, 0.002747, 0.005493)"],["(lambda d: abs(d[0] - 52.52) <= d[2] and abs(d[1] - 13.405) <= d[3])(decode(geohash(52.52, 13.405, 7)))","True"],["decode('s')","(22.5, 22.5, 22.5, 22.5)"]],
h:["Reverse the process: for each character, its 5 bits (from the high bit) narrow lon/lat alternately."],
sol:R`def decode(h):
    lat_r, lon_r = [-90.0, 90.0], [-180.0, 180.0]
    even = True
    for ch in h:
        v = BASE32.index(ch)
        for shift in range(4, -1, -1):
            rng = lon_r if even else lat_r
            mid = (rng[0] + rng[1]) / 2
            if (v >> shift) & 1:
                rng[0] = mid
            else:
                rng[1] = mid
            even = not even
    lat = (lat_r[0] + lat_r[1]) / 2
    lon = (lon_r[0] + lon_r[1]) / 2
    return round(lat, 6), round(lon, 6), round((lat_r[1] - lat_r[0]) / 2, 6), round((lon_r[1] - lon_r[0]) / 2, 6)`,
w:["Store the original point beside the hash just to show it.","Decode to the cell centre and size.",["Bits from each character","Narrow the ranges","Centre and error"],"Reading the bits low-to-high and landing on the wrong side of the world."]},
{id:"bhld-geo-3",d:"M",t:"Find nearby points by prefix",p:`Write <code>nearby(points, lat, lon, precision)</code>: points is a dict name → (lat, lon); return the sorted names whose geohash at that precision equals the query's. Then <code>shared(a, b)</code> → length of the common prefix of two hashes.`,
sig:"nearby(points, lat, lon, precision) / shared(a, b)",st:R`def nearby(points, lat, lon, precision):
    pass

def shared(a, b):
    pass`,
setup:R`PTS = {"cafe": (52.5201, 13.4049), "bar": (52.5210, 13.4060), "zoo": (52.5079, 13.3376), "paris": (48.8566, 2.3522)}`,
T:[["[nearby(PTS, 52.52, 13.405, 6), nearby(PTS, 52.52, 13.405, 4)]","[['cafe'], ['bar', 'cafe']]"],["[shared(geohash(52.52, 13.405, 9), geohash(52.5079, 13.3376, 9)), shared(geohash(52.52, 13.405, 9), geohash(48.8566, 2.3522, 9))]","[3, 1]"],["nearby({}, 0, 0, 5)","[]"]],
h:["Compare geohash(p, precision) with the query's.","shared: count while characters match."],
sol:R`def nearby(points, lat, lon, precision):
    target = geohash(lat, lon, precision)
    return sorted(n for n, (a, b) in points.items() if geohash(a, b, precision) == target)

def shared(a, b):
    n = 0
    for x, y in zip(a, b):
        if x != y:
            break
        n += 1
    return n`,
w:["Compute the distance to every point.","Same prefix means same cell: a cheap index lookup.",["Hash the query","Match prefixes"],"Points just across a cell border share no prefix: also check the 8 neighbouring cells."]}]);

SER("bhld.cqrs", {c:"hld.cqrs", tp:"sysd", sn:"Events, state and projections"}, [
{id:"bhld-cqrs-1",d:"E",t:"From events to a cart",p:`A shopping cart is a dict sku → quantity. Write <code>apply(cart, event)</code> returning a new dict for events <code>("add", sku, qty)</code>, <code>("remove", sku, qty)</code> (never below 0; drop the sku at 0) and <code>("clear",)</code>; and <code>replay(events)</code> from an empty cart.`,
sig:"apply(cart, event) / replay(events)",st:R`def apply(cart, event):
    pass

def replay(events):
    pass`,
T:[["replay([('add', 'tea', 2), ('add', 'mug', 1), ('remove', 'tea', 1)])","{'tea': 1, 'mug': 1}"],["replay([('add', 'x', 1), ('remove', 'x', 5), ('add', 'y', 2), ('clear',), ('add', 'z', 1)])","{'z': 1}"],["(lambda c: (apply(c, ('add', 'a', 1)), c))({})","({'a': 1}, {})"]],
h:["Copy first: new = dict(cart)."],
sol:R`def apply(cart, event):
    if event[0] == "clear":
        return {}
    kind, sku, qty = event
    new = dict(cart)
    if kind == "add":
        new[sku] = new.get(sku, 0) + qty
    else:
        left = new.get(sku, 0) - qty
        if left > 0:
            new[sku] = left
        else:
            new.pop(sku, None)
    return new

def replay(events):
    cart = {}
    for e in events:
        cart = apply(cart, e)
    return cart`,
w:["Overwrite the cart row on each change (history lost).","Store events; state is a fold over them.",["Apply one event","Replay all"],"Mutating the input state, so replays from a snapshot go wrong."]},
{id:"bhld-cqrs-2",d:"M",t:"A read model of cart sizes",p:`The write side stores events tagged with a user: <code>(user, event)</code>. Write <code>items_per_user(log)</code> → dict user → total quantity in their cart, a read model built for one query.`,
sig:"items_per_user(log)",st:R`def items_per_user(log):
    pass`,
T:[["items_per_user([('ann', ('add', 'tea', 2)), ('bo', ('add', 'mug', 1)), ('ann', ('add', 'mug', 3)), ('ann', ('remove', 'tea', 2))])","{'ann': 3, 'bo': 1}"],["items_per_user([('ann', ('add', 'x', 1)), ('ann', ('clear',))])","{'ann': 0}"],["items_per_user([])","{}"]],
h:["Keep a cart per user using apply, then sum quantities."],
sol:R`def items_per_user(log):
    carts = {}
    for user, e in log:
        carts[user] = apply(carts.get(user, {}), e)
    return {u: sum(c.values()) for u, c in carts.items()}`,
w:["Query the event log directly for every page.","Build a read model shaped like the query.",["Per-user state","Summarise"],"Running analytics on the write database and slowing down checkouts."]},
{id:"bhld-cqrs-3",d:"M",t:"A projector that ignores repeats",p:`Events carry a sequence number: <code>(seq, user, event)</code>, and may be delivered twice or replayed. Write <code>Projector()</code> with <code>handle(seq, user, event)</code> (ignore anything with seq ≤ the last processed seq), <code>totals()</code> (like items_per_user) and <code>position</code>.`,
sig:"class Projector",st:R`class Projector:
    def __init__(self):
        pass

    def handle(self, seq, user, event):
        pass

    def totals(self):
        pass`,
T:[["(lambda p: ([p.handle(*e) for e in [(1, 'a', ('add', 'x', 2)), (2, 'a', ('add', 'y', 1)), (2, 'a', ('add', 'y', 1)), (1, 'a', ('add', 'x', 2))]], p.totals(), p.position)[1:])(Projector())","({'a': 3}, 2)"],["(lambda p: (p.handle(5, 'b', ('add', 'z', 1)), p.handle(3, 'b', ('add', 'z', 9)), p.totals())[2])(Projector())","{'b': 1}"],["(lambda p: (p.totals(), p.position))(Projector())","({}, 0)"]],
h:["Keep carts and position; skip when seq <= position."],
sol:R`class Projector:
    def __init__(self):
        self.carts, self.position = {}, 0

    def handle(self, seq, user, event):
        if seq <= self.position:
            return
        self.carts[user] = apply(self.carts.get(user, {}), event)
        self.position = seq

    def totals(self):
        return {u: sum(c.values()) for u, c in self.carts.items()}`,
w:["Apply every delivery (duplicates double-count).","Track the last processed position.",["Skip old seqs","Apply","Advance the position"],"A redelivered 'add' doubling the quantity in the read model."]}]);

SER("bhld.metrics", {c:"hld.metrics", tp:"sysd", sn:"Counters, histograms and the exposition format"}, [
{id:"bhld-metrics-1",d:"E",t:"Rate from a counter",p:`A counter only goes up, except when the process restarts and it resets to 0. Write <code>rate(samples)</code> for a list of <code>(time, value)</code>: total increase per second over the whole range, treating any drop as a reset (the increase for that step is the new value). Round to 2; fewer than 2 samples → 0.0.`,
sig:"rate(samples)",st:R`def rate(samples):
    pass`,
T:[["rate([(0, 100), (10, 150), (20, 250)])","7.5"],["rate([(0, 100), (10, 150), (20, 30), (30, 80)])","4.33"],["[rate([(0, 5)]), rate([])]","[0.0, 0.0]"]],
h:["For each step: d = v − prev if v >= prev else v."],
sol:R`def rate(samples):
    if len(samples) < 2:
        return 0.0
    inc = 0
    for (t0, v0), (t1, v1) in zip(samples, samples[1:]):
        inc += v1 - v0 if v1 >= v0 else v1
    return round(inc / (samples[-1][0] - samples[0][0]), 2)`,
w:["Last value minus first value (a restart makes it negative).","Sum increases, handling resets.",["Pairwise steps","Reset → new value","Divide by time"],"A deploy shows as a huge negative request rate."]},
{id:"bhld-metrics-2",d:"M",t:"A histogram with buckets",p:`Write <code>Histogram(bounds)</code> with <code>observe(v)</code> and <code>buckets()</code> → dict bound → cumulative count of observations ≤ bound, plus "inf" → total, and <code>sum</code>, <code>count</code> attributes.`,
sig:"class Histogram",st:R`class Histogram:
    def __init__(self, bounds):
        pass

    def observe(self, v):
        pass

    def buckets(self):
        pass`,
T:[["(lambda h: ([h.observe(v) for v in (0.05, 0.2, 0.2, 0.7, 3)], h.buckets(), h.count, h.sum)[1:])(Histogram([0.1, 0.5, 1]))","({0.1: 1, 0.5: 3, 1: 4, 'inf': 5}, 5, 4.15)"],["Histogram([1, 2]).buckets()","{1: 0, 2: 0, 'inf': 0}"],["(lambda h: (h.observe(1), h.buckets()))(Histogram([1]))[1]","{1: 1, 'inf': 1}"]],
h:["Keep raw per-bucket counts; cumulative = running sum in bound order."],
sol:R`class Histogram:
    def __init__(self, bounds):
        self.bounds = sorted(bounds)
        self.counts = [0] * len(self.bounds)
        self.sum, self.count = 0, 0

    def observe(self, v):
        self.sum += v
        self.count += 1
        for i, b in enumerate(self.bounds):
            if v <= b:
                self.counts[i] += 1
                break

    def buckets(self):
        out, running = {}, 0
        for b, c in zip(self.bounds, self.counts):
            running += c
            out[b] = running
        out["inf"] = self.count
        return out`,
w:["Store every latency value (unbounded memory).","Count into fixed buckets.",["Find the bucket","Cumulative counts","Sum and count"],"Bucket bounds that don't bracket your SLO threshold, so you can't tell if you meet it."]},
{id:"bhld-metrics-3",d:"M",t:"Write metrics for a scraper",p:`Write <code>expose(name, hist)</code> returning the text lines a scraper reads: one <code>name_bucket{le="B"} N</code> line per bound (and le="+Inf"), then <code>name_sum S</code> and <code>name_count C</code>. Bounds are printed with str().`,
sig:"expose(name, hist)",st:R`def expose(name, hist):
    pass`,
T:[["(lambda h: ([h.observe(v) for v in (0.05, 0.2, 3)], expose('http_seconds', h))[1])(Histogram([0.1, 0.5]))","['http_seconds_bucket{le=\"0.1\"} 1', 'http_seconds_bucket{le=\"0.5\"} 2', 'http_seconds_bucket{le=\"+Inf\"} 3', 'http_seconds_sum 3.25', 'http_seconds_count 3']"],["len(expose('x', Histogram([1, 2, 3])))","6"],["expose('empty', Histogram([]))","['empty_bucket{le=\"+Inf\"} 0', 'empty_sum 0', 'empty_count 0']"]],
h:["'{le=\"' + label + '\"} '. Build lines with + and str()."],
sol:R`def expose(name, hist):
    lines = []
    for b, n in hist.buckets().items():
        label = "+Inf" if b == "inf" else str(b)
        lines.append(name + '_bucket{le="' + label + '"} ' + str(n))
    lines.append(name + "_sum " + str(hist.sum))
    lines.append(name + "_count " + str(hist.count))
    return lines`,
w:["A custom JSON format nobody's tools read.","The standard text format any scraper understands.",["Bucket lines","Sum","Count"],"Non-cumulative bucket counts: every quantile computed from them is wrong."]}]);

SER("bhld.bloom", {c:"hld.bloom", tp:"sysd", sn:"A Bloom filter, then a counting one"}, [
{id:"bhld-bloom-1",d:"E",t:"A Bloom filter",p:`Write <code>Bloom(m, k)</code> with a list of m bits. Positions for an item: h1 = int of the first 8 hex digits of SHA-256(item), h2 = int of the next 8; position i = (h1 + i·h2) % m for i in range(k). <code>add(item)</code> sets them; <code>might_contain(item)</code> checks them all.`,
sig:"class Bloom",st:R`import hashlib

class Bloom:
    def __init__(self, m, k):
        pass

    def positions(self, item):
        pass

    def add(self, item):
        pass

    def might_contain(self, item):
        pass`,
T:[["(lambda b: ([b.add(w) for w in ('cat', 'dog')], [b.might_contain(w) for w in ('cat', 'dog')])[1])(Bloom(100, 3))","[True, True]"],["Bloom(64, 4).positions('cat')","[11, 46, 17, 52]"],["(lambda b: ([b.add('w%d' % i) for i in range(50)], sum(b.might_contain('x%d' % i) for i in range(1000)))[1] < 100)(Bloom(1000, 7))","True"]],
h:["d = hashlib.sha256(item.encode()).hexdigest(); h1 = int(d[:8], 16); h2 = int(d[8:16], 16)."],
sol:R`import hashlib

class Bloom:
    def __init__(self, m, k):
        self.m, self.k = m, k
        self.bits = [0] * m

    def positions(self, item):
        d = hashlib.sha256(item.encode()).hexdigest()
        h1, h2 = int(d[:8], 16), int(d[8:16], 16)
        return [(h1 + i * h2) % self.m for i in range(self.k)]

    def add(self, item):
        for p in self.positions(item):
            self.bits[p] = 1

    def might_contain(self, item):
        return all(self.bits[p] for p in self.positions(item))`,
w:["A set of every key (memory grows with keys).","A bit array with k hash positions per key.",["Double hashing","Set bits","All set → maybe"],"Treating 'maybe' as 'yes': Bloom filters only prove absence."]},
{id:"bhld-bloom-2",d:"M",t:"How full is the Bloom filter?",p:`Give Bloom two methods: <code>fill()</code> → fraction of bits set (rounded to 3) and <code>estimated_fp()</code> → fill<sup>k</sup> rounded to 4 (from the exact fraction, not the rounded one): the chance an unseen item finds all k bits set.`,
sig:"Bloom.fill / Bloom.estimated_fp",st:R`def fill(self):
    pass

def estimated_fp(self):
    pass

Bloom.fill, Bloom.estimated_fp = fill, estimated_fp`,
T:[["Bloom(10, 2).fill()","0.0"],["(lambda b: ([b.add('w%d' % i) for i in range(100)], b.fill() > 0.4, b.estimated_fp() < 0.05)[1:])(Bloom(1000, 7))","(True, True)"],["(lambda b: ([b.add('w%d' % i) for i in range(500)], b.estimated_fp() > 0.5)[1])(Bloom(200, 3))","True"]],
h:["sum(self.bits) / self.m."],
sol:R`def fill(self):
    return round(sum(self.bits) / self.m, 3)

def estimated_fp(self):
    return round((sum(self.bits) / self.m) ** self.k, 4)

Bloom.fill, Bloom.estimated_fp = fill, estimated_fp`,
w:["Never notice the filter is saturated.","Watch the fill ratio; rebuild bigger when it climbs.",["Fill","fill^k"],"A filter at 90% fill says 'maybe' to almost everything."]},
{id:"bhld-bloom-3",d:"M",t:"A Bloom filter that can delete",p:`Plain Bloom filters can't delete. Write <code>CountingBloom(Bloom)</code>: each slot is a counter; add increments, <code>remove(item)</code> decrements (only if might_contain(item), else do nothing and return False), and might_contain checks all counters &gt; 0.`,
sig:"class CountingBloom(Bloom)",st:R`class CountingBloom(Bloom):
    pass`,
T:[["(lambda b: (b.add('cat'), b.add('dog'), b.remove('cat'), b.might_contain('cat'), b.might_contain('dog')))(CountingBloom(100, 3))[2:]","(True, False, True)"],["(lambda b: (b.add('x'), b.add('x'), b.remove('x'), b.might_contain('x')))(CountingBloom(50, 2))[2:]","(True, True)"],["CountingBloom(50, 2).remove('ghost')","False"]],
h:["Reuse positions(); bits now hold counts."],
sol:R`class CountingBloom(Bloom):
    def add(self, item):
        for p in self.positions(item):
            self.bits[p] += 1

    def remove(self, item):
        if not self.might_contain(item):
            return False
        for p in self.positions(item):
            self.bits[p] -= 1
        return True

    def might_contain(self, item):
        return all(self.bits[p] > 0 for p in self.positions(item))`,
w:["Clear bits on delete (breaks other items sharing them).","Counters instead of bits.",["Increment","Decrement if present","Check > 0"],"Removing an item that was never added: counters go wrong for others."]}]);

SER("bhld.scheduler", {c:"hld.scheduler", tp:"sysd", sn:"A job scheduler with leases"}, [
{id:"bhld-scheduler-1",d:"E",t:"Jobs that are due",p:`Write <code>Scheduler()</code> with <code>add(job, run_at)</code> and <code>due(now)</code> → jobs with run_at ≤ now, earliest first (ties: in order added), removed from the schedule. Use heapq.`,
sig:"class Scheduler",st:R`import heapq

class Scheduler:
    def __init__(self):
        pass

    def add(self, job, run_at):
        pass

    def due(self, now):
        pass`,
T:[["(lambda s: (s.add('b', 20), s.add('a', 10), s.add('c', 30), s.due(25), s.due(25), s.due(100))[3:])(Scheduler())","(['a', 'b'], [], ['c'])"],["(lambda s: (s.add('x', 5), s.add('y', 5), s.due(5))[2])(Scheduler())","['x', 'y']"],["Scheduler().due(0)","[]"]],
h:["Push (run_at, counter, job); pop while heap[0][0] <= now."],
sol:R`import heapq

class Scheduler:
    def __init__(self):
        self.heap, self.n = [], 0

    def add(self, job, run_at):
        self.n += 1
        heapq.heappush(self.heap, (run_at, self.n, job))

    def due(self, now):
        out = []
        while self.heap and self.heap[0][0] <= now:
            out.append(heapq.heappop(self.heap)[2])
        return out`,
w:["Scan every job every second.","A min-heap ordered by run time.",["Push","Pop what's due"],"Scanning a million jobs each tick to find the three that are due."]},
{id:"bhld-scheduler-2",d:"M",t:"Recurring jobs",p:`Write <code>Recurring(Scheduler)</code> with <code>add(job, run_at, every=None)</code>: when a recurring job comes due, re-add it at run_at + every (computed from its scheduled time, not now, but skipping runs already in the past so it fires once per due() call).`,
sig:"class Recurring(Scheduler)",st:R`class Recurring(Scheduler):
    pass`,
T:[["(lambda s: (s.add('report', 0, every=60), s.add('once', 30), s.due(0), s.due(59), s.due(60), s.due(300), s.due(330))[2:])(Recurring())","(['report'], ['once'], ['report'], ['report'], [])"],["(lambda s: (s.add('x', 10, every=5), s.due(9), s.due(12), s.due(15))[1:])(Recurring())","([], ['x'], ['x'])"],["(lambda s: (s.add('y', 1), s.due(1), s.due(2))[1:])(Recurring())","(['y'], [])"]],
h:["Store every in a dict keyed by job.","After popping a recurring job: nxt = run_at + every; while nxt <= now: nxt += every; re-add."],
sol:R`class Recurring(Scheduler):
    def __init__(self):
        super().__init__()
        self.every = {}

    def add(self, job, run_at, every=None):
        if every:
            self.every[job] = every
        super().add(job, run_at)

    def due(self, now):
        out = []
        while self.heap and self.heap[0][0] <= now:
            run_at, _, job = heapq.heappop(self.heap)
            out.append(job)
            if job in self.every:
                nxt = run_at + self.every[job]
                while nxt <= now:
                    nxt += self.every[job]
                super().add(job, nxt)
        return out`,
w:["Next run = now + every (drifts later and later).","Next run from the scheduled time, skipping missed ones.",["Pop","Compute next from schedule","Skip the past"],"After an outage, firing the hourly job 24 times in a row."]},
{id:"bhld-scheduler-3",d:"M",t:"One worker per job, with leases",p:`Write <code>Leases(lease)</code> with <code>claim(job, worker, now)</code>: True if the job isn't done and is free, which means that nobody has claimed it yet or that the last lease has expired (now ≥ claimed_at + lease); <code>finish(job, worker)</code> marks it done if that worker holds it (True) else False. Finishing a job that is already done returns False.`,
sig:"class Leases",st:R`class Leases:
    def __init__(self, lease):
        pass

    def claim(self, job, worker, now):
        pass

    def finish(self, job, worker):
        pass`,
T:[["(lambda l: [l.claim('j', 'w1', 0), l.claim('j', 'w2', 10), l.claim('j', 'w2', 30), l.finish('j', 'w1'), l.finish('j', 'w2'), l.claim('j', 'w3', 100)])(Leases(30))","[True, False, True, False, True, False]"],["(lambda l: [l.claim('a', 'w', 0), l.claim('b', 'w', 0), l.finish('a', 'w')])(Leases(5))","[True, True, True]"],["Leases(5).finish('nope', 'w')","False"]],
h:["holder[job] = (worker, claimed_at); done = set()."],
sol:R`class Leases:
    def __init__(self, lease):
        self.lease = lease
        self.holder, self.done = {}, set()

    def claim(self, job, worker, now):
        if job in self.done:
            return False
        h = self.holder.get(job)
        if h is not None and now < h[1] + self.lease:
            return False
        self.holder[job] = (worker, now)
        return True

    def finish(self, job, worker):
        h = self.holder.get(job)
        if job in self.done or h is None or h[0] != worker:
            return False
        self.done.add(job)
        return True`,
w:["Every worker runs every due job (duplicate emails).","A time-limited lease; expired leases can be taken over.",["Claim if free or expired","Finish only by the holder"],"A worker that froze past its lease finishing a job someone else already redid."]}]);

SER("bhld.docs", {c:"hld.docs", tp:"sysd", sn:"Operational transformation for two editors"}, [
{id:"bhld-docs-1",d:"E",t:"Apply an edit",p:`Operations are <code>("ins", pos, text)</code> and <code>("del", pos, length)</code>. Write <code>apply(doc, op)</code>.`,
sig:"apply(doc, op)",st:R`def apply(doc, op):
    pass`,
T:[["[apply('helo', ('ins', 3, 'l')), apply('hello!', ('del', 5, 1))]","['hello', 'hello']"],["apply('', ('ins', 0, 'x'))","'x'"],["apply('abc', ('del', 0, 3))","''"]],
h:["Slices: doc[:pos] + text + doc[pos:]; doc[:pos] + doc[pos + n:]."],
sol:R`def apply(doc, op):
    kind, pos, arg = op
    if kind == "ins":
        return doc[:pos] + arg + doc[pos:]
    return doc[:pos] + doc[pos + arg:]`,
w:["Send the whole document on each keystroke.","Send small operations.",["Insert","Delete"],"Off-by-one positions that corrupt text when replayed."]},
{id:"bhld-docs-2",d:"M",t:"Two people insert at once",p:`Two people insert at the same time on the same version. Write <code>transform(a, b, a_wins=True)</code> returning a rewritten so it applies after b. For two inserts: if b's position is before a's, or equal and b wins the tie (a_wins False), shift a right by len(b's text). When either operation is a delete, return a unchanged.`,
sig:"transform(a, b, a_wins=True)",st:R`def transform(a, b, a_wins=True):
    pass`,
T:[["transform(('ins', 5, 'X'), ('ins', 2, 'YY'))","('ins', 7, 'X')"],["[transform(('ins', 3, 'A'), ('ins', 3, 'B'), True), transform(('ins', 3, 'A'), ('ins', 3, 'B'), False)]","[('ins', 3, 'A'), ('ins', 4, 'A')]"],["transform(('ins', 1, 'X'), ('ins', 4, 'Y'))","('ins', 1, 'X')"]],
h:["if b[1] < a[1] or (b[1] == a[1] and not a_wins): shift."],
sol:R`def transform(a, b, a_wins=True):
    if a[0] == "ins" and b[0] == "ins":
        if b[1] < a[1] or (b[1] == a[1] and not a_wins):
            return ("ins", a[1] + len(b[2]), a[2])
        return a
    return a`,
w:["Apply both ops as sent (positions now point at the wrong text).","Shift one op by the other's effect.",["Compare positions","Break ties consistently","Shift"],"Breaking ties differently on two clients: the documents diverge."]},
{id:"bhld-docs-3",d:"H",t:"Two editors that agree",p:`Two people edit the same text at once. Operations are <code>("ins", pos, text)</code> and <code>("del", pos, length)</code>; <code>apply(doc, op)</code> is given. Write <code>transform(a, b, a_wins=True)</code>, which returns a rewritten so it applies after b, and <code>converge(doc, a, b)</code> → True if <code>apply(apply(doc, a), transform(b, a, False))</code> equals <code>apply(apply(doc, b), transform(a, b, True))</code>. Rules: <b>insert vs insert</b>: if b's position is before a's, or equal and b wins the tie (a_wins False), shift a right by the length of b's text. <b>Insert vs delete</b>: if the insert is at or after the deleted range's end, shift it left by the deleted length; if it falls strictly inside the range, move it to the range's start. <b>Delete vs insert</b>: if the insert is at or before the delete's start, shift the delete right by the inserted length (an insert inside the range is out of scope here). <b>Delete vs delete</b>: shrink a by the overlap and shift it left by the part of b that lies before a's start.`,
sig:"transform(a, b, a_wins=True) / converge(doc, a, b)",st:R`def transform(a, b, a_wins=True):
    pass

def converge(doc, a, b):
    pass`,
T:[["[transform(('ins', 8, 'X'), ('del', 2, 3)), transform(('ins', 3, 'X'), ('del', 2, 3)), transform(('del', 4, 2), ('ins', 1, 'ZZ'))]","[('ins', 5, 'X'), ('ins', 2, 'X'), ('del', 6, 2)]"],["[transform(('del', 2, 4), ('del', 4, 4)), transform(('del', 4, 4), ('del', 2, 4)), transform(('del', 0, 2), ('del', 5, 2))]","[('del', 2, 2), ('del', 2, 2), ('del', 0, 2)]"],["[converge('abcdefgh', ('ins', 2, 'X'), ('del', 4, 2)), converge('abcdefgh', ('del', 1, 3), ('del', 2, 4)), converge('abcdefgh', ('ins', 3, 'P'), ('ins', 3, 'Q'))]","[True, True, True]"]],
h:["Delete vs delete: a covers [a1, a1 + a2), b covers [b1, b1 + b2); overlap = max(0, min(ends) − max(starts)).","The part of b before a's start: max(0, min(a1, b1 + b2) − b1)."],
sol:R`def transform(a, b, a_wins=True):
    if a[0] == "ins" and b[0] == "ins":
        if b[1] < a[1] or (b[1] == a[1] and not a_wins):
            return ("ins", a[1] + len(b[2]), a[2])
        return a
    if a[0] == "ins" and b[0] == "del":
        start, end = b[1], b[1] + b[2]
        if a[1] >= end:
            return ("ins", a[1] - b[2], a[2])
        if a[1] > start:
            return ("ins", start, a[2])
        return a
    if a[0] == "del" and b[0] == "ins":
        if b[1] <= a[1]:
            return ("del", a[1] + len(b[2]), a[2])
        return a
    a1, a_end, b1, b_end = a[1], a[1] + a[2], b[1], b[1] + b[2]
    overlap = max(0, min(a_end, b_end) - max(a1, b1))
    before = max(0, min(a1, b_end) - b1)
    return ("del", a1 - before, a[2] - overlap)

def converge(doc, a, b):
    left = apply(apply(doc, a), transform(b, a, False))
    right = apply(apply(doc, b), transform(a, b, True))
    return left == right`,
w:["Lock the document while one person types.","Transform concurrent ops so every order gives the same text.",["Insert vs delete","Delete vs insert","Delete vs delete","Check convergence"],"An insert inside a range someone else deleted: decide where it lands, the same way on both sides."]}]);
