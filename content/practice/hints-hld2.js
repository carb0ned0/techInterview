// High-level system design, part 2: exercises xd16 onwards (fill the blanks / fix the bugs) and 3-level hints
// (what to know → how it connects → the plan) for the older problems of the later hld lessons.
{
// ---------- exercises (one per lesson, shown inline in Learn) ----------
P({id:"xd16",tp:"sysd",c:"hld.realtime",t:"Route, replay and prune WebSocket connections (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A chat room's connections are spread over several WebSocket servers. <code>Hub</code> keeps the room's message log as <code>(seq, msg)</code> with seq 1, 2, 3, …, a registry <code>where</code> of user → server, and each user's last heartbeat time. <code>connect(user, server, now, last_seq=0)</code> records the user and returns the messages they missed (seq greater than last_seq) in order. <code>heartbeat(user, now)</code> updates the time. <code>prune(now)</code> removes users whose last heartbeat is <code>timeout</code> seconds old or older and returns them sorted. <code>publish(msg)</code> appends to the log and returns <code>(seq, by_server)</code>, where by_server maps each server to the sorted users it must push to. Fill the blanks.`,
sig:"class Hub(timeout=30)",
st:R`class Hub:
    def __init__(self, timeout=30):
        self.timeout = timeout
        self.log = []                # (seq, msg)
        self.where = {}              # user -> server holding their socket
        self.beat = {}               # user -> last heartbeat time

    def connect(self, user, server, now, last_seq=0):
        self.where[user] = server
        self.beat[user] = now
        return [m for s, m in self.log if s ___ last_seq]

    def heartbeat(self, user, now):
        self.beat[user] = now

    def prune(self, now):
        dead = sorted(u for u, t in self.beat.items() if now - t ___ self.timeout)
        for u in dead:
            del self.beat[u]
            del ___[u]
        return dead

    def publish(self, msg):
        seq = len(self.log) + 1
        self.log.append((seq, msg))
        by_server = {}
        for u, srv in sorted(self.where.items()):
            by_server.setdefault(___, []).append(u)
        return seq, by_server`,
setup:R`def chat():
    h = Hub(30)
    h.connect("ann", "ws-1", 0); h.connect("ben", "ws-2", 0); h.connect("cy", "ws-1", 0)
    return h.publish("hi")

def resume():
    h = Hub(30)
    for m in ["a", "b", "c"]:
        h.publish(m)
    return h.connect("dee", "ws-3", 5, last_seq=1), h.connect("eve", "ws-3", 5)

def drop():
    h = Hub(30)
    h.connect("ann", "ws-1", 0); h.connect("ben", "ws-2", 0)
    h.heartbeat("ann", 25)
    gone = h.prune(30)
    return gone, h.publish("still there?"), h.prune(54), h.prune(55)`,
T:[["chat()","(1, {'ws-1': ['ann', 'cy'], 'ws-2': ['ben']})"],["resume()","(['b', 'c'], ['a', 'b', 'c'])"],["drop()","(['ben'], (1, {'ws-1': ['ann']}), [], ['ann'])"],["Hub().publish('x')","(1, {})"],["Hub().prune(100)","[]"]],
h:["Replay only what the client doesn't have yet.","A heartbeat exactly timeout seconds old counts as dead.","Group connected users by the server holding their socket."],
hz:["Persistent connections make servers stateful: you need a registry of user → server to route pushes, sequence numbers so a reconnecting client can say what it already has, and heartbeats to detect connections that died silently.","<code>connect</code> replays messages strictly after the client's last seq. <code>prune</code> treats an age of exactly <code>timeout</code> as dead, and must remove the user from both the heartbeat table and the registry, or messages would still be routed to a dead socket. <code>publish</code> groups users under their server.","Use <code>&gt;</code> for the replay, <code>&gt;=</code> for the timeout, delete from <code>self.where</code>, and use <code>srv</code> as the grouping key."],
sol:R`class Hub:
    def __init__(self, timeout=30):
        self.timeout = timeout
        self.log = []                # (seq, msg)
        self.where = {}              # user -> server holding their socket
        self.beat = {}               # user -> last heartbeat time

    def connect(self, user, server, now, last_seq=0):
        self.where[user] = server
        self.beat[user] = now
        return [m for s, m in self.log if s > last_seq]

    def heartbeat(self, user, now):
        self.beat[user] = now

    def prune(self, now):
        dead = sorted(u for u, t in self.beat.items() if now - t >= self.timeout)
        for u in dead:
            del self.beat[u]
            del self.where[u]
        return dead

    def publish(self, msg):
        seq = len(self.log) + 1
        self.log.append((seq, msg))
        by_server = {}
        for u, srv in sorted(self.where.items()):
            by_server.setdefault(srv, []).append(u)
        return seq, by_server`,
why:`This is the core of every chat and notification system at scale: a registry so each message goes to the one server that holds the recipient's socket, heartbeats so dead connections are noticed and cleaned up, and sequence numbers so a client that drops off for a while gets exactly what it missed, no more and no less.`,
w:["Push to every server, and resend everything on reconnect.","Route by registry, replay after last_seq, prune on missed heartbeats.",["connect: register server and heartbeat, return msgs with seq > last_seq","prune: age >= timeout → remove from beat and where","publish: next seq, append, group users by server"],"Forgetting to remove a pruned user from the registry: the hub keeps pushing to a socket that no longer exists."]});

P({id:"xd17",tp:"sysd",c:"hld.blob",t:"Pre-signed URLs and multipart plans (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`Clients upload straight to object storage with URLs your server signs. <code>sign(method, key, expires)</code> is the first 16 hex digits of HMAC-SHA256 (key <code>SECRET</code>) over <code>method + "\\n" + key + "\\n" + str(expires)</code>, so a URL signed for GET can't be used to PUT. <code>presign(method, key, expires)</code> returns the URL <code>/&lt;key&gt;?expires=&lt;expires&gt;&amp;sig=&lt;signature&gt;</code>. <code>check(method, key, expires, sig, now)</code> returns <code>(403, "expired")</code> once now ≥ expires, <code>(403, "bad signature")</code> if the signature doesn't match, else <code>(200, "ok")</code>. <code>parts(size, part_size)</code> plans a multipart upload: <code>(part_number, start, end)</code> from 1, end exclusive, the last part possibly smaller. The code has three bugs. Find and fix them.`,
sig:"sign(method, key, expires) / check(...) / parts(size, part_size)",
st:R`import hashlib, hmac

SECRET = b"demo-signing-key"

def sign(method, key, expires):
    msg = key + "\n" + str(expires)
    return hmac.new(SECRET, msg.encode(), hashlib.sha256).hexdigest()[:16]

def presign(method, key, expires):
    return "/%s?expires=%d&sig=%s" % (key, expires, sign(method, key, expires))

def check(method, key, expires, sig, now):
    if now > expires:
        return 403, "expired"
    if not hmac.compare_digest(sign(method, key, expires), sig):
        return 403, "bad signature"
    return 200, "ok"

def parts(size, part_size):
    return [(n, start, start + part_size)
            for n, start in enumerate(range(0, size, part_size), 1)]`,
T:[["check('PUT', 'u/1.jpg', 100, sign('PUT', 'u/1.jpg', 100), 99)","(200, 'ok')"],["check('PUT', 'u/1.jpg', 100, sign('GET', 'u/1.jpg', 100), 50)","(403, 'bad signature')"],["check('GET', 'u/1.jpg', 100, sign('GET', 'u/1.jpg', 100), 100)","(403, 'expired')"],["check('GET', 'u/2.jpg', 100, sign('GET', 'u/1.jpg', 100), 10)","(403, 'bad signature')"],["parts(10, 4)","[(1, 0, 4), (2, 4, 8), (3, 8, 10)]"],["parts(8, 4)","[(1, 0, 4), (2, 4, 8)]"],["presign('GET', 'a.png', 60) == '/a.png?expires=60&sig=' + sign('GET', 'a.png', 60)","True"]],
h:["What exactly does the signature cover?","\"Valid until expires\": what happens at that exact second?","The last part ends at the file size."],
hz:["A pre-signed URL is safe only if the signature covers everything that limits it: method, object key and expiry. Expiry is a hard boundary, and multipart byte ranges must stay inside the file.","<code>sign</code> leaves the method out of the signed string, so a GET URL also works for PUT. <code>check</code> uses <code>&gt;</code>, so the URL still works at the exact expiry second. <code>parts</code> lets the last range run past the end of the file.","Sign <code>method + \"\\n\" + key + \"\\n\" + str(expires)</code>; reject when <code>now &gt;= expires</code>; end each part at <code>min(start + part_size, size)</code>."],
sol:R`import hashlib, hmac

SECRET = b"demo-signing-key"

def sign(method, key, expires):
    msg = method + "\n" + key + "\n" + str(expires)
    return hmac.new(SECRET, msg.encode(), hashlib.sha256).hexdigest()[:16]

def presign(method, key, expires):
    return "/%s?expires=%d&sig=%s" % (key, expires, sign(method, key, expires))

def check(method, key, expires, sig, now):
    if now >= expires:
        return 403, "expired"
    if not hmac.compare_digest(sign(method, key, expires), sig):
        return 403, "bad signature"
    return 200, "ok"

def parts(size, part_size):
    return [(n, start, min(start + part_size, size))
            for n, start in enumerate(range(0, size, part_size), 1)]`,
why:`Pre-signed URLs let clients move bytes directly to and from storage without your servers in the path, so they must grant exactly one operation on one key for a limited time. Multipart plans let big uploads run in parallel and resume after a failure, part by part.`,
w:["Sign only the key, and let parts run to a fixed size.","The signature binds method, key and expiry; parts are capped at the file size.",["add method to the signed message","now >= expires → expired","compare with hmac.compare_digest","end = min(start + part_size, size)"],"Leaving the method unsigned: anyone with a download link can overwrite the object."]});

P({id:"xd18",tp:"sysd",c:"hld.search",t:"Analyse, index, intersect and rank (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Build a small search engine. <code>analyze(text)</code> lower-cases, splits into runs of letters and digits, drops the stop words in <code>STOP</code>, and strips one trailing "s" from words longer than 3 letters. <code>Index.add(doc_id, text)</code> records, for each term, how many times it appears in each document. <code>Index.search(query)</code> analyses the query the same way, returns <code>[]</code> if it has no terms or any term is unknown, intersects the posting lists starting from the shortest, and ranks the matching ids by TF-IDF score <code>sum(tf × log(1 + N / df))</code> (highest first, ties by id). Fill the blanks.`,
sig:"analyze(text) / class Index",
st:R`import math, re

STOP = {"the", "a", "and", "for", "of", "in"}

def analyze(text):
    out = []
    for w in re.findall(r"[a-z0-9]+", text.___()):
        if w in STOP:
            continue
        if len(w) > 3 and w.endswith("s"):
            w = w[:-1]
        out.append(w)
    return out

class Index:
    def __init__(self):
        self.post = {}           # term -> {doc_id: count}
        self.n = 0

    def add(self, doc_id, text):
        self.n += 1
        for t in analyze(text):
            d = self.post.setdefault(t, {})
            d[doc_id] = d.get(doc_id, 0) ___ 1

    def search(self, query):
        terms = analyze(query)
        if not terms or any(t not in self.post for t in terms):
            return []
        lists = sorted((self.post[t] for t in terms), key=___)
        docs = set(lists[0])
        for p in lists[1:]:
            docs &= set(p)
        def score(d):
            return sum(self.post[t][d] * math.log(1 + self.n / len(self.post[t])) for t in terms)
        return sorted(docs, key=lambda d: (___, d))`,
setup:R`def shop():
    ix = Index()
    ix.add(1, "Red running shoes")
    ix.add(2, "Blue running shorts and running socks")
    ix.add(3, "The red hat")
    ix.add(4, "Shoes for running in the rain")
    return ix`,
T:[["analyze('The Shoes and SOCKS')","['shoe', 'sock']"],["shop().search('running')","[2, 1, 4]"],["shop().search('red')","[1, 3]"],["shop().search('Running Shoe')","[1, 4]"],["shop().search('purple shoes')","[]"],["shop().search('the and')","[]"]],
h:["Documents and queries need the same normalisation.","Each posting counts occurrences.","Start the intersection from the rarest term; sort best first."],
hz:["An inverted index maps each term to its posting list (documents with counts). Text is analysed (case, stop words, plurals) the same way at index and query time. Intersecting from the shortest list keeps the work small, and TF-IDF ranks by how often a term appears in a document, weighted by how rare it is overall.","<code>analyze</code> must lower-case before matching. <code>add</code> increments the count for (term, doc). <code>search</code> sorts the posting dicts by their size so the smallest goes first, and ranks with the negated score so the highest comes first.","Use <code>lower</code>, <code>+</code>, <code>len</code> and <code>-score(d)</code>."],
sol:R`import math, re

STOP = {"the", "a", "and", "for", "of", "in"}

def analyze(text):
    out = []
    for w in re.findall(r"[a-z0-9]+", text.lower()):
        if w in STOP:
            continue
        if len(w) > 3 and w.endswith("s"):
            w = w[:-1]
        out.append(w)
    return out

class Index:
    def __init__(self):
        self.post = {}           # term -> {doc_id: count}
        self.n = 0

    def add(self, doc_id, text):
        self.n += 1
        for t in analyze(text):
            d = self.post.setdefault(t, {})
            d[doc_id] = d.get(doc_id, 0) + 1

    def search(self, query):
        terms = analyze(query)
        if not terms or any(t not in self.post for t in terms):
            return []
        lists = sorted((self.post[t] for t in terms), key=len)
        docs = set(lists[0])
        for p in lists[1:]:
            docs &= set(p)
        def score(d):
            return sum(self.post[t][d] * math.log(1 + self.n / len(self.post[t])) for t in terms)
        return sorted(docs, key=lambda d: (-score(d), d))`,
why:`Every search engine, from a shop's search box to Elasticsearch, works this way underneath: normalise text into terms, keep a posting list per term, intersect lists to find candidates without scanning documents, and rank candidates so the most relevant come first.`,
w:["Scan every document for the query string.","Analyse, build postings with counts, intersect smallest first, rank by TF-IDF.",["analyze: lower, tokenise, drop stop words, strip plural s","add: count term occurrences per doc","search: same analysis, unknown term → []","intersect from the shortest list, sort by (-score, id)"],"Analysing documents and queries differently: \"Shoe\" and \"shoes\" stop matching."]});

P({id:"xd19",tp:"sysd",c:"hld.microservices",t:"A circuit breaker and a saga (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>Breaker(threshold, cooldown).call(fn, now)</code> protects calls to another service. Closed: call fn; an exception counts as a failure and <code>threshold</code> <b>consecutive</b> failures open the breaker (a success resets the count). Open: return "fast-fail" without calling fn until cooldown seconds have passed since it opened; then let one trial call through (half-open): success closes it, failure re-opens it from now. Successes return fn's result, failures "error". <code>saga(steps)</code> runs steps <code>(name, action, undo)</code> in order, logging "do X"; if an action raises, it logs "fail X", undoes the <b>completed</b> steps in reverse order (logging "undo Y") and returns <code>(log, "rolled back")</code>; otherwise <code>(log, "committed")</code>. The code has three bugs. Find and fix them.`,
sig:"class Breaker(threshold, cooldown) / saga(steps)",
st:R`class Breaker:
    def __init__(self, threshold, cooldown):
        self.threshold, self.cooldown = threshold, cooldown
        self.state, self.failures, self.opened_at = "closed", 0, None

    def call(self, fn, now):
        if self.state == "open":
            if now - self.opened_at < self.cooldown:
                return "fast-fail"
            self.state = "half-open"
        try:
            result = fn()
        except Exception:
            self.failures += 1
            if self.state == "half-open" or self.failures >= self.threshold:
                self.state, self.opened_at = "open", now
            return "error"
        self.state = "closed"
        return result

def saga(steps):
    done, log = [], []
    for name, action, undo in steps:
        done.append((name, undo))
        try:
            action()
            log.append("do " + name)
        except Exception:
            log.append("fail " + name)
            for n, u in done:
                u()
                log.append("undo " + n)
            return log, "rolled back"
    return log, "committed"`,
setup:R`def ok():
    return "ok"

def boom():
    raise TimeoutError("slow dependency")

def trace():
    b = Breaker(2, 10)
    return [b.call(boom, 0), b.call(ok, 1), b.call(boom, 2), b.call(boom, 3),
            b.call(ok, 5), b.call(ok, 13), b.state]

def half_open_fail():
    b = Breaker(1, 10)
    return [b.call(boom, 0), b.call(ok, 9), b.call(boom, 10), b.call(ok, 15), b.call(ok, 20)]

def order(fail_at):
    def step(name):
        def act():
            if name == fail_at:
                raise RuntimeError(name + " failed")
        return (name, act, lambda: None)
    return saga([step("reserve"), step("charge"), step("ship")])`,
T:[["trace()","['error', 'ok', 'error', 'error', 'fast-fail', 'ok', 'closed']"],["half_open_fail()","['error', 'fast-fail', 'error', 'fast-fail', 'ok']"],["order(None)","(['do reserve', 'do charge', 'do ship'], 'committed')"],["order('ship')","(['do reserve', 'do charge', 'fail ship', 'undo charge', 'undo reserve'], 'rolled back')"],["order('reserve')","(['fail reserve'], 'rolled back')"]],
h:["\"Consecutive\" failures: what should a success do to the count?","Is a step that failed something to undo?","Compensations run in the opposite order to the steps."],
hz:["A circuit breaker counts consecutive failures, opens to fail fast, and after a cooldown lets one trial call decide. A saga replaces a distributed transaction: each completed local step has a compensating action, run in reverse order when a later step fails.","On success the breaker sets the state but keeps the old failure count, so failures that weren't consecutive still open it. The saga records a step as done before its action succeeds, so the failed step gets \"undone\" too, and it runs the compensations forwards instead of backwards.","Reset <code>self.failures = 0</code> on success; append to <code>done</code> after <code>action()</code> succeeds; loop over <code>reversed(done)</code>."],
sol:R`class Breaker:
    def __init__(self, threshold, cooldown):
        self.threshold, self.cooldown = threshold, cooldown
        self.state, self.failures, self.opened_at = "closed", 0, None

    def call(self, fn, now):
        if self.state == "open":
            if now - self.opened_at < self.cooldown:
                return "fast-fail"
            self.state = "half-open"
        try:
            result = fn()
        except Exception:
            self.failures += 1
            if self.state == "half-open" or self.failures >= self.threshold:
                self.state, self.opened_at = "open", now
            return "error"
        self.state, self.failures = "closed", 0
        return result

def saga(steps):
    done, log = [], []
    for name, action, undo in steps:
        try:
            action()
            log.append("do " + name)
        except Exception:
            log.append("fail " + name)
            for n, u in reversed(done):
                u()
                log.append("undo " + n)
            return log, "rolled back"
        done.append((name, undo))
    return log, "committed"`,
why:`Calls between services fail partially and slowly. A breaker stops a struggling dependency from tying up every caller, and a saga keeps a multi-service workflow consistent without a distributed lock: you release the stock before you forget the reservation, never the other way round.`,
w:["Count every failure forever, and undo everything in the order it was done.","Consecutive failures open the breaker; only completed steps are compensated, newest first.",["on success: state closed, failures 0","record a saga step only after its action succeeds","on failure: log fail, undo reversed(done)","no failure: committed"],"Undoing in forward order: you refund before releasing stock that depended on the payment, and a crash halfway leaves the wrong things undone."]});

P({id:"xd20",tp:"sysd",c:"hld.availability",t:"Nines, series, parallel and error budgets (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>avail(spec)</code> computes a system's availability. A spec is a number (one component), <code>("series", [specs])</code> (all parts needed: multiply) or <code>("parallel", [specs])</code> (redundant copies: it fails only if all fail, so 1 − the product of the failure probabilities). <code>downtime_minutes(a, days=365)</code> is the allowed downtime over that many days, rounded to 1 decimal. <code>error_budget(slo, requests)</code> is the number of failed requests the SLO allows, and <code>can_deploy(slo, requests, failed)</code> is True while the failures so far are below that budget. Fill the blanks.`,
sig:"avail(spec) / downtime_minutes(a, days=365) / error_budget(slo, requests) / can_deploy(slo, requests, failed)",
st:R`import math

def avail(spec):
    if isinstance(spec, (int, float)):
        return spec
    kind, parts = spec
    vals = [avail(p) for p in parts]
    if kind == "series":
        return math.prod(___)
    return 1 - math.prod(___ for v in vals)

def downtime_minutes(a, days=365):
    return round((1 - a) * days * ___, 1)

def error_budget(slo, requests):
    return int(round(requests * (1 - slo), 6))

def can_deploy(slo, requests, failed):
    return failed ___ error_budget(slo, requests)`,
T:[["round(avail(('series', [0.9999, 0.999, 0.9995])), 6)","0.998401"],["round(avail(('parallel', [0.99, 0.99])), 6)","0.9999"],["round(avail(('series', [0.9999, ('parallel', [0.999, 0.999]), 0.9995])), 6)","0.999399"],["downtime_minutes(0.999)","525.6"],["downtime_minutes(0.9999, 30)","4.3"],["(error_budget(0.999, 1_000_000), can_deploy(0.999, 1_000_000, 400), can_deploy(0.999, 1_000_000, 1000))","(1000, True, False)"]],
h:["In series every part must work.","In parallel the system fails only if every copy fails.","How many minutes are in a day?"],
hz:["Availability of required components multiplies (series). Redundant components fail together only if each one fails, so a parallel group's failure probability is the product of the individual failure probabilities. Downtime is (1 − availability) × the period. The error budget is (1 − SLO) × requests.","Recurse into the parts, then combine: <code>math.prod(vals)</code> for series and <code>1 - math.prod(1 - v ...)</code> for parallel. A day has 24 × 60 minutes. You may deploy only while failures are still under the budget.","Fill <code>vals</code>, <code>1 - v</code>, <code>24 * 60</code> and <code>&lt;</code>."],
sol:R`import math

def avail(spec):
    if isinstance(spec, (int, float)):
        return spec
    kind, parts = spec
    vals = [avail(p) for p in parts]
    if kind == "series":
        return math.prod(vals)
    return 1 - math.prod(1 - v for v in vals)

def downtime_minutes(a, days=365):
    return round((1 - a) * days * 24 * 60, 1)

def error_budget(slo, requests):
    return int(round(requests * (1 - slo), 6))

def can_deploy(slo, requests, failed):
    return failed < error_budget(slo, requests)`,
why:`These few lines answer the questions every reliability discussion starts with: what does our dependency chain really give us, how much does adding a second copy buy, how much downtime does the SLA allow, and do we still have error budget left to ship today?`,
w:["Average the availabilities, and pick an SLA without doing the arithmetic.","Series multiplies availabilities; parallel multiplies failure probabilities; budgets are (1 − SLO) × traffic.",["number → itself","series → product of parts","parallel → 1 − product of (1 − part)","downtime = (1 − a) × days × 1440","deploy while failed < budget"],"Treating redundant copies that share a power supply or a zone as independent: the parallel formula only holds if they fail independently."]});

// ---------- hints for the lessons' older problems ----------
// hld.realtime
PX("sd21",{cons:["0 ≤ arrivals ≤ duration ≤ 10⁵; interval ≥ 1"],hz:[
"Short polling picks a message up at the first poll at or after it arrives, so its delay is the wait until the next multiple of the interval; the request count is fixed by the window. Long polling holds a request open until a message arrives (delivered at once) or the 30 s timeout passes.",
"For polling: count <code>duration // interval</code> polls and compute each delay from <code>ceil(a / interval) * interval</code>. For long polling, simulate a clock: each request ends at the next arrival if it comes within 30 s (all messages at that instant go together), otherwise after 30 s.",
"Polling: list of delays → average rounded to 1 (0 if none). Long polling: <code>t, reqs = 0, 0</code>; while <code>t &lt; duration</code> count a request, then jump to the next pending arrival (popping every message at that time) or add 30. Return both tuples in a dict."]});
PX("zh12",{hz:[
"Presence is derived from heartbeats: a user is online if their latest heartbeat at or before <code>now</code> is no more than <code>timeout</code> seconds old. Changes between checks are set differences.",
"Keep each user's latest heartbeat time up to now, then filter by age. For <code>changes</code>, compute the online set at each check time and compare with the previous set (starting from an empty one).",
"<code>online</code>: dict user → max t with t ≤ now; return sorted users with <code>now - t &lt;= timeout</code>. <code>changes</code>: loop the times, <code>cur = set(online(...))</code>, append <code>(sorted(cur - prev), sorted(prev - cur))</code>, then <code>prev = cur</code>."]});
PX("lh45",{hz:[
"With many WebSocket servers you need: room membership, a registry of which server holds each connected user, and an ordered log per room with sequence numbers so a reconnecting user can get what they missed.",
"<code>connect</code> records the server and replays, for each of the user's rooms in sorted order, the log entries with seq above what the client says it has. <code>publish</code> appends to the room log and finds connected members of the room to produce (server, user) deliveries.",
"Store <code>log</code> room → list, <code>rooms</code> user → set, <code>where</code> user → server. Number entries with <code>enumerate(log, 1)</code>. <code>disconnect</code> pops from <code>where</code>. <code>publish</code> returns <code>sorted((where[u], u) for members that are connected)</code>."]});
PX("bhld-realtime-1",{cons:["1 ≤ interval ≤ duration ≤ 10⁵"],hz:[
"A short-polling client asks at interval, 2·interval, …, so the number of requests depends only on the window, and each message waits for the next poll at or after its arrival.",
"Requests = <code>duration // interval</code>. A message at time t is picked up at <code>ceil(t / interval) * interval</code>, so its delay is that minus t.",
"Use integer ceiling <code>-(-t // interval)</code>; average the delays, round to 2, and return 0.0 when there are no messages."]});
PX("bhld-realtime-2",{hz:[
"With long polling a request is answered as soon as a message arrives, or after the timeout with nothing; the client reconnects immediately either way. Messages arriving at the same moment share one answer.",
"Simulate time with an index into the sorted events. Each request starts at t: if the next event arrives before <code>t + timeout</code>, the request ends at that event (skip every event at that time); otherwise it ends at <code>t + timeout</code>.",
"Loop <code>while t &lt; duration</code>: count a request, then either move t to the event time and advance the index past events ≤ t, or add timeout. Return the count."]});
PX("bhld-realtime-3",{hz:[
"Servers detect dead connections by the time since the last heartbeat: at least <code>timeout</code> seconds of silence means dead.",
"<code>dead</code> filters the dict by <code>now - last &gt;= timeout</code>. <code>prune</code> reuses it and deletes those clients from the dict, which is changed in place.",
"Return the sorted list from a comprehension; in <code>prune</code>, compute the list first, then <code>del last_seen[c]</code> for each (never delete while iterating the dict) and return its length."]});
// hld.blob
PX("sd22",{cons:["1 ≤ part_size; 0 ≤ file_size ≤ 10¹²"],hz:[
"Multipart uploads cut a file into fixed-size parts numbered from 1; the last part may be shorter. Resuming means uploading only the parts not yet confirmed.",
"The number of parts is the ceiling of file_size / part_size. Part i covers bytes <code>(i − 1) × part_size</code> up to <code>i × part_size</code>, capped at the file size. Skip part numbers in <code>uploaded</code>.",
"Compute <code>n = -(-file_size // part_size)</code>; loop i from 1 to n; if i isn't uploaded, append <code>(i, start, min(i * part_size, file_size))</code>."]});
PX("zh13",{hz:[
"Content addressing: name each blob by a hash of its bytes (SHA-256), so identical content gets the same key and is stored once. A reference count tracks how many uploads still point at it.",
"<code>put</code> hashes the data and either bumps the count of an existing blob or stores it with count 1. <code>delete</code> decrements and removes at zero. Stored bytes count each blob once; logical bytes multiply by the count.",
"Keep <code>digest → [data, count]</code>; use <code>hashlib.sha256(data).hexdigest()</code>; <code>stats</code> sums <code>len(b)</code> and <code>len(b) * n</code>."]});
PX("lh9",{cons:["0 ≤ size ≤ 10¹²; part_size ≥ 1"],hz:[
"A multipart plan is a list of byte ranges with end exclusive; consecutive ranges touch, and the last one ends at the file size.",
"Walk start positions <code>0, part_size, 2·part_size, …</code> below size, number them from 1, and cap each end at size. Treat size 0 as a special case with one empty part.",
"Return <code>[(1, 0, 0)]</code> when size is 0; otherwise <code>[(i, s, min(size, s + part_size)) for i, s in enumerate(range(0, size, part_size), 1)]</code>."]});
PX("lh46",{hz:[
"Lifecycle rules move objects to cheaper storage classes (or delete them) as they age. When several rules match, the one with the largest age threshold applies. Colder classes cost less to store but more to read.",
"For each object, find matching rules (prefix and age) and keep the one with the largest <code>days</code>; add its size times the class price unless it's deleted. For <code>cheapest</code>, compare storage plus retrieval cost across classes.",
"Price and read tables as dicts; track <code>best = (days, action)</code> per object; default class \"standard\"; round the total to 2. <code>cheapest</code>: <code>min(PRICE, key=lambda c: size_gb * PRICE[c] + gb_read * READ[c])</code>."]});
PX("bhld-blob-1",{hz:[
"A pre-signed URL carries an HMAC signature computed with a secret only your server knows, over the details it authorises: method, path and expiry.",
"Build the exact message string with newlines between the fields, then compute HMAC-SHA256 with the secret as key and keep the first 16 hex digits.",
"<code>hmac.new(secret.encode(), msg.encode(), hashlib.sha256).hexdigest()[:16]</code> where <code>msg = method + \"\\n\" + path + \"\\n\" + str(expires)</code>."]});
PX("bhld-blob-2",{hz:[
"Verifying a signed URL means checking expiry first, then recomputing the signature and comparing in constant time (<code>hmac.compare_digest</code>) so timing doesn't leak how many characters matched.",
"If now has reached expires, it's expired. Otherwise recompute <code>sign(...)</code> from the request's fields and compare it with the given signature.",
"Return \"expired\" when <code>now &gt;= expires</code>, \"bad signature\" when <code>compare_digest</code> fails, else \"ok\"."]});
PX("bhld-blob-3",{hz:[
"Before signing an upload, validate what the client asks for: allowed content types, a sensible size limit, and a safe file name (no path tricks like \"/\" or \"..\"). Object keys are built by the server, never taken raw from the client.",
"Check in the stated order and return the first problem: type, then size (0 or above max), then name length and forbidden sequences. The key combines the user, a counter and the lower-cased name.",
"Three <code>if</code> checks returning \"type\", \"size\", \"name\", then \"ok\"; <code>object_key</code> returns <code>\"uploads/\" + user + \"/\" + str(n) + \"-\" + filename.lower()</code>."]});
// hld.search
PX("sd23",{hz:[
"An inverted index maps each word to the documents containing it, with counts. An AND query intersects the posting lists; ranking here is by total occurrences of the query words.",
"<code>add</code> tokenises (lower-case, letters and digits) and increments <code>idx[word][doc]</code>. <code>search</code> tokenises the query, intersects the document sets of all words, and sorts by score descending, then id.",
"Use <code>defaultdict(dict)</code>; empty query → []; <code>docs = set(idx[w0])</code> then <code>&amp;=</code> for the rest; <code>sorted(docs, key=lambda d: (-score(d), d))</code>."]});
PX("zh14",{hz:[
"A positional index stores, for each word and document, the positions where it occurs. A phrase matches when the words appear at consecutive positions p, p+1, p+2, …",
"Build word → {doc: [positions]} with <code>enumerate</code> over the tokens. For a phrase, first intersect the documents containing every word, then check in each one whether some start position p has word i at p + i for every i.",
"Return [] if any word is missing; for each candidate doc make a set of positions per word; keep the doc if <code>any(all(p + i in sets[i] ...) for p in sets[0])</code>; return sorted ids."]});
PX("lh10",{hz:[
"Text analysis turns raw text into index terms: lower-case, tokenise, remove stop words, and normalise word forms (here a crude plural rule).",
"Tokenise with a regular expression on the lower-cased text, skip stop words, and strip one trailing \"s\" only from words longer than 3 letters, keeping the original order.",
"<code>re.findall(r\"[a-z0-9]+\", text.lower())</code>; loop, <code>continue</code> on stop words, <code>w = w[:-1]</code> when <code>len(w) &gt; 3 and w.endswith(\"s\")</code>, append."]});
PX("lh47",{hz:[
"Typo tolerance uses edit distance; checking \"within one edit\" needs only a single pass with two pointers, not a full table. Fuzzy search then expands a word to all index terms within one edit.",
"If the lengths differ by more than one, it's False. Walk both strings; on the first mismatch, count an edit and advance the longer string's pointer (or both when the lengths are equal); a second mismatch means False. Leftover characters count as edits.",
"Swap so <code>a</code> is the shorter; loop with i, j and edits; finish with <code>edits + leftover &lt;= 1</code>. In <code>fuzzy</code>, use the exact term if present, else every term t with <code>within_one(word, t)</code>; union their doc sets."]});
PX("bhld-search-1",{hz:[
"An inverted index maps each word to the documents that contain it. Normalise first: lower-case and split into runs of letters and digits.",
"For each document, take the set of its words (so repeats count once) and add the document id to each word's set; turn the sets into sorted lists at the end.",
"<code>idx.setdefault(w, set()).add(d)</code> for <code>w in set(re.findall(...))</code>; return <code>{w: sorted(ids) for w, ids in idx.items()}</code>."]});
PX("bhld-search-2",{hz:[
"An AND query is the intersection of the posting lists of its words. Starting from the smallest list keeps the intersection cheap.",
"Tokenise the query like the documents; look up each word (missing words give an empty set); intersect all the sets.",
"Return [] for an empty query; <code>sets = sorted((set(index.get(w, [])) for w in words), key=len)</code>; <code>sorted(set.intersection(*sets))</code>."]});
PX("bhld-search-3",{hz:[
"TF-IDF scores a document by how often each query word appears in it (tf), weighted by how rare the word is across documents: ln(N / df).",
"Build the index to get df per word, then for each document count each query word's occurrences, multiply by its IDF and sum. Keep positive scores only.",
"<code>s = sum(toks.count(w) * math.log(n / len(idx[w])) for w in words if w in idx)</code>; collect scores &gt; 0; sort ids by <code>(-score, id)</code>."]});
// hld.microservices
PX("sd24",{hz:[
"A circuit breaker has three states: closed (calls pass, consecutive failures counted), open (fail fast until a cooldown passes) and half-open (one trial call decides whether to close or re-open).",
"When open, return \"fast-fail\" until <code>now - opened_at &gt;= cooldown</code>, then switch to half-open and try. Wrap fn in try/except: a failure in half-open, or reaching the threshold, opens it at now. A success closes it and resets the count.",
"Store state, failures and opened_at; in <code>call</code> handle the open state first, then <code>try: result = fn()</code>; on exception update and return \"error\"; on success set closed, failures 0, return result."]});
PX("zh15",{hz:[
"Starting services in dependency order is a topological sort. Grouping into waves (Kahn's algorithm by levels) shows which services can start in parallel; if nothing can start, there's a cycle.",
"Collect every node, including those that only appear as dependencies. Repeatedly take all not-yet-started services whose dependencies are all started; that's the next wave.",
"<code>need = {n: set(deps.get(n, []))}</code>; loop until all are done: <code>wave = sorted(n for n in nodes if n not in done and need[n] &lt;= done)</code>; raise ValueError on an empty wave."]});
PX("lh11",{hz:[
"Deadline propagation: a request carries its remaining time budget down the call chain, and a service that can't finish in time is skipped instead of doing work nobody will wait for.",
"Walk the calls in order, tracking time used. Once one call doesn't fit in the remaining budget, it and every later call are skipped.",
"Keep <code>used</code>, <code>out</code> and a <code>stopped</code> flag; for each duration, if stopped or <code>budget - used &lt; d</code> mark skipped and set the flag, else add d and mark ok; return <code>(out, used)</code>."]});
PX("lh48",{hz:[
"A saga runs local steps in order. Steps before (and including) the pivot can be compensated: a failure there undoes completed steps in reverse. After the pivot succeeds there's no going back, so later steps are retried until they succeed.",
"Loop with the index. For i ≤ pivot, one try: success logs \"do\" and records it; failure logs \"fail\", logs \"undo\" for done steps in reverse, and returns rolled back. For later steps, go through the attempts until one succeeds; if none does, return stuck.",
"Use a <code>for ... else</code> over the attempts for the retry part: <code>break</code> on success, the <code>else</code> returns <code>(log, \"stuck\")</code>. End with <code>(log, \"committed\")</code>."]});
PX("bhld-microservices-1",{hz:[
"A breaker counts consecutive failures; reaching the threshold opens it. A success means the dependency is healthy again, so the count starts over.",
"<code>record(ok)</code> resets the count on success; on failure it increments and checks the threshold.",
"Initialise failures 0 and state \"closed\"; in <code>record</code>, <code>if ok: self.failures = 0</code>, else increment and set \"open\" when <code>failures &gt;= threshold</code>."]});
PX("bhld-microservices-2",{hz:[
"After a cooldown an open breaker becomes half-open: it lets one trial call through, which closes the breaker on success or re-opens it (with a fresh cooldown) on failure.",
"While open, reject calls until <code>now - opened_at &gt;= cooldown</code>. The next call is the trial. In the closed state reuse <code>record</code>, and remember when it opens.",
"In <code>call</code>: open and too early → \"rejected\"; open and trial ok → closed, failures 0, \"ok\"; trial failed → <code>opened_at = now</code>, \"error\". Closed: <code>self.record(ok)</code>, set opened_at if it just opened, return \"ok\"/\"error\"."]});
PX("bhld-microservices-3",{hz:[
"A fallback keeps a feature working when a dependency fails or the breaker is open: serve stale cached data, clearly marked, or a default.",
"Call the breaker; anything other than \"ok\" (error or rejected) triggers the fallback, which depends on whether a cached value exists.",
"Return \"fresh\" on ok; else <code>cache + \" (stale)\"</code> if cache is not None, else \"unavailable\"."]});
// hld.availability
PX("sd25",{hz:[
"Required components in series multiply their availabilities. Redundant components in parallel fail only if all fail: 1 − the product of their failure probabilities. Downtime per year is (1 − a) × 525,600 minutes.",
"Recurse: a number is itself; for a tuple, compute each part's availability, then combine with the series or parallel rule. Round only the final result of each call.",
"<code>math.prod(vals)</code> for series, <code>1 - math.prod(1 - v for v in vals)</code> for parallel, rounded to 6; <code>downtime_minutes_per_year</code> returns <code>round((1 - a) * 365 * 24 * 60, 1)</code>."]});
PX("zh16",{hz:[
"An SLA percentage allows (1 − SLA) of the period as downtime. The remaining error budget is that allowance minus the outages so far.",
"Convert the period to minutes with a days table (year 365, month 30, week 7), multiply by <code>1 - sla / 100</code>, then subtract the incident minutes for the budget.",
"<code>DAYS[period] * 24 * 60 * (1 - sla_percent / 100)</code>, rounded to 1; <code>budget_left</code> subtracts <code>sum(incidents)</code> before rounding."]});
PX("lh30",{hz:[
"Series parts multiply availabilities; parallel parts multiply failure probabilities. Nesting the two describes a whole architecture (load balancers in parallel, then app tier, then database).",
"Write an unrounded recursive helper and round only at the end, so rounding errors don't pile up through the levels. Downtime uses the same helper.",
"<code>_avail</code>: number → itself; series → product of parts; parallel → 1 − product of (1 − part). <code>avail</code> rounds to 6; <code>downtime_minutes</code> rounds <code>(1 - _avail(spec)) * 525600</code> to 1."]});
PX("lh49",{hz:[
"Burn rate = observed error rate ÷ allowed error rate (1 − SLO). Multi-window alerts fire only when both a long window (is it significant?) and a short window (is it still happening?) burn faster than the threshold.",
"For each minute and rule, compute the burn over the last <code>long</code> and <code>short</code> minutes (clipped at the start). Track which rules are active so you report only the minute an alert starts.",
"Helper <code>burn(t, w)</code> sums errors and requests over <code>series[max(0, t - w + 1):t + 1]</code>; loop t and rules; append <code>(t, name)</code> when on and not already active; update the active set."]});
PX("bhld-availability-1",{hz:[
"Allowed downtime = (1 − availability) × the length of the period, in minutes.",
"Compute the unavailable fraction once and multiply it by the minutes in a year (365 days), a month (30 days) and a week.",
"<code>down = 1 - avail</code>; return a dict with <code>round(down * days * 24 * 60, 1)</code> for 365, 30 and 7 days."]});
PX("bhld-availability-2",{hz:[
"The error budget is the number of failures an SLO allows: (1 − SLO) × total requests. Floating-point products like 1,000,000 × 0.001 can come out as 999.9999…, so round before truncating.",
"Allowed = <code>int(round(total * (1 - slo), 6))</code>; remaining = allowed − failed (may be negative); burned = failed / allowed, with the zero-budget cases handled.",
"Return <code>(allowed, allowed - failed, burned)</code> where burned is <code>round(failed / allowed, 2)</code> if allowed, else 0.0 for no failures (or infinity otherwise)."]});
PX("bhld-availability-3",{hz:[
"Error-budget policy: if the budget is gone, freeze releases; if it's burning faster than time is passing in the window, slow down; otherwise ship.",
"Reuse <code>budget</code> for the remaining amount and burned fraction, and compare the burned fraction with the elapsed fraction of the window.",
"Return \"freeze\" when remaining ≤ 0; compute <code>elapsed = (days_in_window - days_left) / days_in_window</code>; return \"slow down\" if burned &gt; elapsed, else \"ship\"."]});

// ---------- exercises, continued ----------
P({id:"xd21",tp:"sysd",c:"hld.ratelimit",t:"A token bucket per client with Retry-After (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>RateLimiter(capacity, rate)</code> keeps a token bucket per client: it starts full, refills <code>rate</code> tokens per second (never above <code>capacity</code>), and each allowed request spends one token. <code>allow(client, now)</code> returns <code>(200, 0)</code> when a token is available, otherwise <code>(429, seconds)</code> where seconds is how long until one token is available, rounded up to a whole second (the Retry-After header). <code>key_for(request)</code> picks what to limit by: the request's <code>"api_key"</code> if it has one, otherwise <code>"ip:"</code> + its <code>"ip"</code>. Fill the blanks.`,
sig:"class RateLimiter(capacity, rate) / key_for(request)",
st:R`import math

def key_for(request):
    return request.get("api_key") ___ ("ip:" + request["ip"])

class RateLimiter:
    def __init__(self, capacity, rate):
        self.capacity, self.rate = capacity, rate
        self.buckets = {}                    # client -> (tokens, last_time)

    def allow(self, client, now):
        tokens, last = self.buckets.get(client, (self.capacity, now))
        tokens = ___(self.capacity, tokens + (now - last) * self.rate)
        if tokens >= 1:
            self.buckets[client] = (tokens - 1, now)
            return 200, 0
        self.buckets[client] = (tokens, now)
        wait = (1 - tokens) / ___
        return ___, math.ceil(wait)`,
setup:R`def burst():
    rl = RateLimiter(3, 1)
    return [rl.allow("a", 0) for _ in range(4)] + [rl.allow("b", 0), rl.allow("a", 2.5)]

def slow():
    rl = RateLimiter(1, 0.5)
    return [rl.allow("a", 0), rl.allow("a", 1), rl.allow("a", 1.5), rl.allow("a", 2)]

def capped():
    rl = RateLimiter(2, 1)
    rl.allow("a", 0)
    return [rl.allow("a", 100) for _ in range(3)]`,
T:[["burst()","[(200, 0), (200, 0), (200, 0), (429, 1), (200, 0), (200, 0)]"],["slow()","[(200, 0), (429, 1), (429, 1), (200, 0)]"],["capped()","[(200, 0), (200, 0), (429, 1)]"],["key_for({'api_key': 'k1', 'ip': '10.0.0.1'})","'k1'"],["key_for({'ip': '10.0.0.1'})","'ip:10.0.0.1'"]],
h:["Which value wins when you choose between the API key and the IP?","Refilled tokens can't overflow the bucket.","Tokens missing ÷ refill rate = seconds to wait."],
hz:["A token bucket allows bursts up to its capacity and an average of <code>rate</code> requests a second. Refill is computed lazily from the time since the last request, capped at the capacity. Over the limit, answer 429 with Retry-After. Limit by API key where you can, by IP otherwise.","<code>key_for</code> falls back to the IP only when there's no key, which is what Python's <code>or</code> does. The refill takes the smaller of the capacity and the refilled amount. The wait is the missing fraction of a token divided by the refill rate, and the status for a limited request is 429.","Fill <code>or</code>, <code>min</code>, <code>self.rate</code> and <code>429</code>."],
sol:R`import math

def key_for(request):
    return request.get("api_key") or ("ip:" + request["ip"])

class RateLimiter:
    def __init__(self, capacity, rate):
        self.capacity, self.rate = capacity, rate
        self.buckets = {}                    # client -> (tokens, last_time)

    def allow(self, client, now):
        tokens, last = self.buckets.get(client, (self.capacity, now))
        tokens = min(self.capacity, tokens + (now - last) * self.rate)
        if tokens >= 1:
            self.buckets[client] = (tokens - 1, now)
            return 200, 0
        self.buckets[client] = (tokens, now)
        wait = (1 - tokens) / self.rate
        return 429, math.ceil(wait)`,
why:`This is the rate limiter most APIs run: two numbers per client, bursts allowed up to the capacity, a steady average enforced, and an honest 429 with Retry-After so well-behaved clients know exactly when to come back.`,
w:["Count requests per clock minute and return 500 when over.","Lazy refill capped at capacity; spend a token or report the wait.",["key: API key, else ip:address","tokens = min(capacity, tokens + elapsed × rate)","≥ 1 token → spend it, (200, 0)","else store the bucket, (429, ceil((1 − tokens) / rate))"],"Forgetting the cap: after a quiet hour a client could fire thousands of requests at once."]});

P({id:"xd22",tp:"sysd",c:"hld.kvstore",t:"Quorum writes, quorum reads and read repair (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>KV(n_nodes, N, W, R)</code> models a Dynamo-style store. <code>replicas(key)</code> is the key's N nodes: start at <code>zlib.crc32(key) % n_nodes</code> and take the next N in order (wrapping). <code>put(key, value, version)</code> writes <code>(value, version)</code> to every replica that is up and returns True if at least W acknowledged. <code>get(key)</code> asks the replicas that are up, raises RuntimeError if fewer than R answer, uses the first R answers, returns the value with the <b>highest version</b> (None if none has the key), and repairs every stale replica among those R by writing the newest copy back. The code has three bugs. Find and fix them.`,
sig:"class KV(n_nodes, N, W, R)",
st:R`import zlib

class KV:
    def __init__(self, n_nodes, N, W, R):
        self.nodes = [dict() for _ in range(n_nodes)]
        self.up = [True] * n_nodes
        self.N, self.W, self.R = N, W, R

    def replicas(self, key):
        start = zlib.crc32(key.encode()) % len(self.nodes)
        return [(start + i) % len(self.nodes) for i in range(self.N)]

    def put(self, key, value, version):
        acks = 0
        for i in self.replicas(key):
            if self.up[i]:
                self.nodes[i][key] = (value, version)
                acks += 1
        return acks > self.W

    def get(self, key):
        answers = [(i, self.nodes[i].get(key)) for i in self.replicas(key) if self.up[i]]
        if len(answers) < self.R:
            raise RuntimeError("not enough replicas")
        answers = answers[:self.R]
        found = [v for _, v in answers if v is not None]
        if not found:
            return None
        latest = max(found, key=lambda v: v[0])
        for i, v in answers:                       # read repair
            if v != latest:
                self.nodes[i][key] = v
        return latest[0]`,
setup:R`def stale_read():
    kv = KV(5, 3, 2, 2)
    r = kv.replicas("cart:42")
    first = kv.put("cart:42", "pear", 1)
    kv.up[r[0]] = False
    second = kv.put("cart:42", "apple", 2)
    kv.up[r[0]] = True
    return first, second, kv.get("cart:42"), kv.nodes[r[0]]["cart:42"]

def too_few():
    kv = KV(5, 3, 2, 2)
    r = kv.replicas("k")
    kv.up[r[0]] = kv.up[r[1]] = False
    ok = kv.put("k", "v", 1)
    try:
        kv.get("k")
        return ok, "read ok"
    except RuntimeError:
        return ok, "read failed"`,
T:[["stale_read()","(True, True, 'apple', ('apple', 2))"],["too_few()","(False, 'read failed')"],["KV(5, 3, 2, 2).get('missing')","None"],["len(set(KV(5, 3, 2, 2).replicas('x')))","3"],["KV(4, 3, 3, 1).put('a', 1, 1)","True"]],
h:["\"At least W\" acknowledgements.","Which part of (value, version) says which copy is newer?","Repair writes the newest copy, not the old one."],
hz:["N replicas per key; a write succeeds with at least W acks; a read collects R answers and the highest <b>version</b> wins. Read repair copies that newest version onto the stale replicas it saw, so replicas converge.","<code>put</code> compares with <code>&gt;</code>, so exactly W acks counts as a failure. <code>get</code> picks the maximum by value (<code>v[0]</code>), so \"pear\" beats the newer \"apple\". The repair loop writes each replica's own old copy back instead of the latest one.","Return <code>acks &gt;= self.W</code>; use <code>key=lambda v: v[1]</code>; write <code>self.nodes[i][key] = latest</code>."],
sol:R`import zlib

class KV:
    def __init__(self, n_nodes, N, W, R):
        self.nodes = [dict() for _ in range(n_nodes)]
        self.up = [True] * n_nodes
        self.N, self.W, self.R = N, W, R

    def replicas(self, key):
        start = zlib.crc32(key.encode()) % len(self.nodes)
        return [(start + i) % len(self.nodes) for i in range(self.N)]

    def put(self, key, value, version):
        acks = 0
        for i in self.replicas(key):
            if self.up[i]:
                self.nodes[i][key] = (value, version)
                acks += 1
        return acks >= self.W

    def get(self, key):
        answers = [(i, self.nodes[i].get(key)) for i in self.replicas(key) if self.up[i]]
        if len(answers) < self.R:
            raise RuntimeError("not enough replicas")
        answers = answers[:self.R]
        found = [v for _, v in answers if v is not None]
        if not found:
            return None
        latest = max(found, key=lambda v: v[1])
        for i, v in answers:                       # read repair
            if v != latest:
                self.nodes[i][key] = latest
        return latest[0]`,
why:`With R + W &gt; N, a read always meets at least one replica that took the latest write, and the version tells you which answer that is. Read repair then quietly brings the replica that missed the write up to date, which is how leaderless stores like Cassandra and DynamoDB stay available through node failures.`,
w:["Trust the first replica that answers.","Count acks against W; read R replicas, newest version wins, repair the rest.",["put: write to up replicas, success if acks >= W","get: fewer than R up → error","take R answers, pick max by version","write latest back to stale replicas"],"Comparing values instead of versions: the newest write loses whenever its value happens to sort lower."]});

P({id:"xd23",tp:"sysd",c:"hld.idgen",t:"A Snowflake ID generator (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>Snowflake(machine, clock)</code> makes 64-bit IDs: milliseconds in the high bits (shifted left by 22), then a 10-bit machine ID (shifted by 12), then a 12-bit sequence. <code>clock()</code> returns the current millisecond. Within one millisecond the sequence counts up; when it wraps past 4,095 the generator waits (keeps reading the clock) until the next millisecond. A new millisecond resets the sequence to 0. If the clock is earlier than the last millisecond used, raise RuntimeError. A machine ID outside 0–1023 raises ValueError. <code>parse(i)</code> returns <code>(ms, machine, seq)</code>. Fill the blanks.`,
sig:"class Snowflake(machine, clock) / parse(i)",
st:R`class Snowflake:
    def __init__(self, machine, clock):
        if not 0 <= machine < 1024:
            raise ValueError("machine id needs 10 bits")
        self.machine, self.clock = machine, clock
        self.last, self.seq = -1, 0

    def next_id(self):
        ms = self.clock()
        if ms ___ self.last:
            raise RuntimeError("clock moved backwards")
        if ms == self.last:
            self.seq = (self.seq + 1) & ___
            if self.seq == 0:                    # 4,096 used: wait for the next ms
                while ms <= self.last:
                    ms = self.clock()
        else:
            self.seq = 0
        self.last = ms
        return (ms << ___) | (self.machine << 12) | self.seq

def parse(i):
    return i >> 22, (i >> 12) & ___, i & 0xFFF`,
setup:R`def fake(times):
    it = iter(times)
    return lambda: next(it)

def three():
    g = Snowflake(5, fake([100, 100, 101]))
    return [parse(g.next_id()) for _ in range(3)]

def overflow():
    g = Snowflake(1, fake([7] * 4098 + [8]))
    ids = [g.next_id() for _ in range(4097)]
    return parse(ids[-2]), parse(ids[-1]), len(set(ids)), ids == sorted(ids)

def backwards():
    g = Snowflake(1, fake([50, 49]))
    g.next_id()
    try:
        g.next_id()
        return "issued"
    except RuntimeError:
        return "refused"

def bad_machine():
    try:
        Snowflake(1024, fake([0]))
        return "created"
    except ValueError:
        return "rejected"`,
T:[["three()","[(100, 5, 0), (100, 5, 1), (101, 5, 0)]"],["overflow()","((7, 1, 4095), (8, 1, 0), 4097, True)"],["backwards()","'refused'"],["bad_machine()","'rejected'"],["parse(Snowflake(1023, fake([2 ** 40])).next_id())","(1099511627776, 1023, 0)"]],
h:["Only a clock that moved backwards is an error.","12 bits of sequence: which mask keeps it in range?","The machine and sequence take 10 + 12 bits below the time."],
hz:["A Snowflake ID is time | machine | sequence in fixed bit fields. The time in the high bits makes IDs sort by time; the sequence separates IDs within one millisecond, and the generator must never reuse a (time, sequence) pair, so it refuses a clock that went backwards and waits when the sequence runs out.","Raise only when <code>ms &lt; self.last</code> (equal is the same millisecond). Masking with 0xFFF wraps the sequence after 4,095, which triggers the wait. The time is shifted past 10 + 12 = 22 bits, and parsing masks the machine field with 10 ones.","Fill <code>&lt;</code>, <code>0xFFF</code>, <code>22</code> and <code>0x3FF</code>."],
sol:R`class Snowflake:
    def __init__(self, machine, clock):
        if not 0 <= machine < 1024:
            raise ValueError("machine id needs 10 bits")
        self.machine, self.clock = machine, clock
        self.last, self.seq = -1, 0

    def next_id(self):
        ms = self.clock()
        if ms < self.last:
            raise RuntimeError("clock moved backwards")
        if ms == self.last:
            self.seq = (self.seq + 1) & 0xFFF
            if self.seq == 0:                    # 4,096 used: wait for the next ms
                while ms <= self.last:
                    ms = self.clock()
        else:
            self.seq = 0
        self.last = ms
        return (ms << 22) | (self.machine << 12) | self.seq

def parse(i):
    return i >> 22, (i >> 12) & 0x3FF, i & 0xFFF`,
why:`Every server can mint IDs on its own, millions a second, and they still come out unique, compact and roughly in time order, which keeps database indexes happy. The two guard rails (refuse a backwards clock, wait when the sequence is exhausted) are what make "unique" actually true.`,
w:["Use a random number and hope.","Pack time | machine | sequence; guard against clock regressions and sequence overflow.",["clock earlier than last → RuntimeError","same ms → seq + 1 masked to 12 bits; on wrap, spin to the next ms","new ms → seq 0","return (ms << 22) | (machine << 12) | seq"],"Letting the sequence wrap without waiting: the 4,097th ID of a millisecond equals the first."]});

P({id:"xd24",tp:"sysd",c:"hld.url",t:"A URL shortener: codes, redirects and expiry (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>b62(n)</code> writes n in base 62 with the alphabet <code>0-9a-zA-Z</code>, most significant digit first (<code>b62(1000)</code> is <code>"g8"</code>). <code>Shortener(start=1000)</code> gives each new link the code <code>b62</code> of a counter that starts at <code>start</code> and goes up by one per link. <code>shorten(url, now, ttl=None)</code> returns the code; a link with a ttl expires at now + ttl. <code>redirect(code, now)</code> returns <code>(404, None)</code> for an unknown code, <code>(410, None)</code> once the link has expired, and otherwise records a click event <code>(code, now)</code> for the analytics pipeline and returns <code>(302, url)</code> (temporary, so every click comes back to us). The code has three bugs. Find and fix them.`,
sig:"b62(n) / class Shortener(start=1000)",
st:R`ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

def b62(n):
    s = ""
    while True:
        n, r = divmod(n, 62)
        s = s + ALPHABET[r]
        if n == 0:
            return s

class Shortener:
    def __init__(self, start=1000):
        self.next_id = start
        self.links = {}              # code -> (url, expires_at or None)
        self.clicks = []             # click events for the analytics pipeline

    def shorten(self, url, now, ttl=None):
        code = b62(self.next_id)
        self.links[code] = (url, now + ttl if ttl else None)
        return code

    def redirect(self, code, now):
        if code not in self.links:
            return 404, None
        url, exp = self.links[code]
        if exp is not None and now >= exp:
            return 410, None
        self.clicks.append((code, now))
        return 301, url`,
setup:R`def two_links():
    s = Shortener()
    a = s.shorten("https://example.com/spring-sale", 0)
    b = s.shorten("https://example.com/about", 0)
    return a, b, s.redirect(a, 5), s.redirect(b, 5)

def expiry():
    s = Shortener()
    c = s.shorten("https://example.com/flash", 0, ttl=10)
    return [s.redirect(c, 9), s.redirect(c, 10), s.redirect("zzz", 1), len(s.clicks)]`,
T:[["[b62(0), b62(61), b62(62), b62(1000)]","['0', 'Z', '10', 'g8']"],["two_links()","('g8', 'g9', (302, 'https://example.com/spring-sale'), (302, 'https://example.com/about'))"],["expiry()","[(302, 'https://example.com/flash'), (410, None), (404, None), 1]"],["Shortener(start=3843).shorten('https://example.com', 0)","'ZZ'"]],
h:["Which digit comes out of divmod first?","What makes the second link get a different code?","Which status keeps browsers from caching the redirect?"],
hz:["Short codes are base 62 of a unique counter: divmod produces the least significant digit first, so each new digit goes in front. Uniqueness comes from the counter moving on after every link. A 302 redirect is temporary, so browsers come back each time and every click is counted.","<code>b62</code> appends digits at the end, so multi-digit codes come out reversed (1000 gives \"8g\"). <code>shorten</code> never increments the counter, so every link gets the same code and overwrites the previous one. <code>redirect</code> answers 301, which browsers may cache permanently.","Prepend: <code>s = ALPHABET[r] + s</code>; add <code>self.next_id += 1</code> after making the code; return <code>302, url</code>."],
sol:R`ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

def b62(n):
    s = ""
    while True:
        n, r = divmod(n, 62)
        s = ALPHABET[r] + s
        if n == 0:
            return s

class Shortener:
    def __init__(self, start=1000):
        self.next_id = start
        self.links = {}              # code -> (url, expires_at or None)
        self.clicks = []             # click events for the analytics pipeline

    def shorten(self, url, now, ttl=None):
        code = b62(self.next_id)
        self.next_id += 1
        self.links[code] = (url, now + ttl if ttl else None)
        return code

    def redirect(self, code, now):
        if code not in self.links:
            return 404, None
        url, exp = self.links[code]
        if exp is not None and now >= exp:
            return 410, None
        self.clicks.append((code, now))
        return 302, url`,
why:`These are the three decisions the interview always probes: codes that are short and can never collide, a redirect that keeps every click visible, and expiry that answers 410 rather than sending people to a dead campaign. The click list stands in for the queue that feeds analytics off the hot path.`,
w:["Hash the URL, keep 6 characters, and redirect with 301.","Unique counter → base62 code; 404 / 410 / 302 with a click event.",["b62: prepend each remainder digit","shorten: code from counter, then increment","redirect: unknown → 404, expired → 410","record (code, now), return 302"],"Not advancing the counter: the store silently overwrites the previous link, and old short links start pointing at new pages."]});

P({id:"xd25",tp:"sysd",c:"hld.chat",t:"Send, dedupe, fan out, sync and receipts (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>ChatService</code> models the chat backend. <code>send(conv, sender, client_id, text)</code>: a retry (same conversation, sender and client_id) returns the original seq and <code>{}</code> without storing anything; otherwise the message gets the conversation's next seq (1, 2, …), is stored, and is delivered to the other members: online members (in <code>online</code>, user → gateway) are grouped under their gateway; offline members get a push notification <code>(user, conv, seq)</code>. It returns <code>(seq, deliveries)</code>. <code>sync(conv, after)</code> returns the stored messages with seq greater than after. <code>read(conv, user, seq)</code> records that the user has read up to seq (never moving backwards), and <code>seen_by(conv, seq)</code> returns the sorted users who have read that message. Fill the blanks.`,
sig:"class ChatService",
st:R`class ChatService:
    def __init__(self):
        self.log = {}         # conv -> list of (seq, sender, text)
        self.seen = {}        # (conv, sender, client_id) -> seq
        self.members = {}     # conv -> list of users
        self.online = {}      # user -> gateway
        self.push = []        # (user, conv, seq) for offline members
        self.read_upto = {}   # (conv, user) -> seq

    def send(self, conv, sender, client_id, text):
        key = (conv, sender, client_id)
        if key in self.seen:
            return self.seen[key], {}
        msgs = self.log.setdefault(conv, [])
        seq = len(msgs) ___ 1
        msgs.append((seq, sender, text))          # persist before acknowledging
        self.seen[key] = seq
        deliveries = {}
        for u in self.members.get(conv, []):
            if u == sender:
                continue
            if u in ___:
                deliveries.setdefault(self.online[u], []).append(u)
            else:
                self.push.append((u, conv, seq))
        return seq, deliveries

    def sync(self, conv, after):
        return [m for m in self.log.get(conv, []) if m[0] ___ after]

    def read(self, conv, user, seq):
        self.read_upto[(conv, user)] = ___(self.read_upto.get((conv, user), 0), seq)

    def seen_by(self, conv, seq):
        return sorted(u for (c, u), s in self.read_upto.items() if c == conv and s >= seq)`,
setup:R`def setup_group():
    c = ChatService()
    c.members["g1"] = ["ann", "bo", "cy", "dee"]
    c.online.update({"ann": "gw-1", "bo": "gw-2", "cy": "gw-1"})
    return c

def group():
    c = setup_group()
    first = c.send("g1", "ann", "a-1", "hi all")
    retry = c.send("g1", "ann", "a-1", "hi all")
    second = c.send("g1", "bo", "b-1", "hey")
    return first, retry, second, c.push

def catch_up():
    c = setup_group()
    c.send("g1", "ann", "a-1", "hi all"); c.send("g1", "bo", "b-1", "hey"); c.send("g1", "cy", "c-1", "yo")
    return c.sync("g1", 1), c.sync("g1", 3)

def receipts():
    c = setup_group()
    c.read("g1", "bo", 2); c.read("g1", "bo", 1); c.read("g1", "cy", 1)
    return c.seen_by("g1", 2), c.seen_by("g1", 1), c.seen_by("g2", 1)`,
T:[["group()","((1, {'gw-2': ['bo'], 'gw-1': ['cy']}), (1, {}), (2, {'gw-1': ['ann', 'cy']}), [('dee', 'g1', 1), ('dee', 'g1', 2)])"],["catch_up()","([(2, 'bo', 'hey'), (3, 'cy', 'yo')], [])"],["receipts()","(['bo'], ['bo', 'cy'], [])"],["ChatService().send('dm', 'ann', 'x', 'hello')","(1, {})"]],
h:["Sequence numbers start at 1.","Where do you look up who is connected?","\"Read up to\" only ever moves forward."],
hz:["The chat service is the single authority for order: it deduplicates retries by the client's message ID, gives each conversation its own sequence, stores the message, then fans it out to online members' gateways and sends push notifications to the rest. Clients catch up with \"everything after seq N\", and read receipts are a per-user high-water mark.","The next seq is the number of stored messages plus one. Online members are the ones in the <code>online</code> registry. <code>sync</code> returns messages strictly after the client's last seq. <code>read</code> keeps the larger of the stored and new values, so a late receipt can't move it back.","Fill <code>+</code>, <code>self.online</code>, <code>&gt;</code> and <code>max</code>."],
sol:R`class ChatService:
    def __init__(self):
        self.log = {}         # conv -> list of (seq, sender, text)
        self.seen = {}        # (conv, sender, client_id) -> seq
        self.members = {}     # conv -> list of users
        self.online = {}      # user -> gateway
        self.push = []        # (user, conv, seq) for offline members
        self.read_upto = {}   # (conv, user) -> seq

    def send(self, conv, sender, client_id, text):
        key = (conv, sender, client_id)
        if key in self.seen:
            return self.seen[key], {}
        msgs = self.log.setdefault(conv, [])
        seq = len(msgs) + 1
        msgs.append((seq, sender, text))          # persist before acknowledging
        self.seen[key] = seq
        deliveries = {}
        for u in self.members.get(conv, []):
            if u == sender:
                continue
            if u in self.online:
                deliveries.setdefault(self.online[u], []).append(u)
            else:
                self.push.append((u, conv, seq))
        return seq, deliveries

    def sync(self, conv, after):
        return [m for m in self.log.get(conv, []) if m[0] > after]

    def read(self, conv, user, seq):
        self.read_upto[(conv, user)] = max(self.read_upto.get((conv, user), 0), seq)

    def seen_by(self, conv, seq):
        return sorted(u for (c, u), s in self.read_upto.items() if c == conv and s >= seq)`,
why:`This is the whole message path of a chat app in miniature: retries don't duplicate, one sequence per conversation gives everyone the same order, online members get a push to their gateway, offline members get a notification and catch up from the log, and receipts can't go backwards.`,
w:["Broadcast to everyone and number messages by the phone's clock.","Dedupe, sequence, persist, fan out by gateway or push; sync after seq; max for receipts.",["retry key seen → (old seq, {})","seq = stored count + 1, append","online members grouped by gateway, others pushed","sync: seq > after; read: max(old, new)"],"Assigning the sequence before checking for a retry: a retried send gets a new number and shows up twice."]});

// ---------- hints for the lessons' older problems, continued ----------
// hld.ratelimit
PX("sd26",{hz:[
"A fixed window counts requests per clock window <code>[k·window, (k+1)·window)</code>, which lets up to twice the limit through around a boundary. A sliding log keeps the times of allowed requests and counts only those in <code>(t − window, t]</code>.",
"For \"fixed\", key a counter by <code>t // window</code> and allow while it's below the limit. For \"sliding\", keep a deque of allowed times, drop the ones that have left the window, and allow if fewer than the limit remain.",
"Return a list of booleans. Fixed: dict window → count. Sliding: <code>while log and log[0] &lt;= t - window: log.popleft()</code>, then append t only when allowed (rejected requests aren't recorded)."]});
PX("sd27",{hz:[
"The sliding window counter estimates the last window's traffic from two fixed-window counts: all of the current window plus the overlapping share of the previous one, <code>prev × (1 − elapsed/window)</code>.",
"Track the current window number and its count, plus the previous window's count. When t moves into a new window, the old current becomes previous if it was the adjacent window, otherwise previous is 0. Then compute the estimate and allow if it's below the limit.",
"In <code>allow</code>: <code>w = t // window</code>; on a change set <code>prev = cur if w == win + 1 else 0</code>, <code>cur = 0</code>; <code>elapsed = (t % window) / window</code>; if <code>cur + prev * (1 - elapsed) &lt; limit</code> increment cur and return True."]});
PX("lh12",{hz:[
"With a sliding window log, a new request is allowed when fewer than <code>limit</code> accepted requests fall in the last window. If the window is full, a slot frees up when the oldest relevant request leaves it.",
"Keep only the times inside <code>(now − window, now]</code>. If fewer than limit remain, the answer is 0. Otherwise the request that has to expire is the one <code>limit</code> places from the end of that list; it expires at its time + window.",
"<code>recent = [t for t in times if t &gt; now - window]</code>; return 0 when <code>len(recent) &lt; limit</code>, else <code>recent[len(recent) - limit] + window - now</code>."]});
PX("lh50",{hz:[
"Two token buckets in series: a request needs a token from its user's bucket and from the shared global bucket. Buckets refill continuously from the elapsed time, capped at their capacity, and a rejected request takes nothing from either.",
"For each request, first refill the global bucket from its last update and the user's bucket from that user's last update (a new user starts full). Allow only if both have at least one token, then take one from each.",
"Keep <code>g_tokens, g_last</code> and a dict user → (tokens, last). Refill with <code>min(cap, tokens + (t - last) * rate)</code>; decide; always store the user's refilled tokens and time."]});
PX("bhld-ratelimit-1",{hz:[
"A fixed window counter splits time into windows numbered <code>t // window</code> and allows up to limit requests in each.",
"Keep a count per window number. A request is allowed if its window's count is below the limit; only allowed requests increase the count.",
"<code>w = t // window</code>; <code>ok = counts.get(w, 0) &lt; limit</code>; if ok increment; append ok."]});
PX("bhld-ratelimit-2",{hz:[
"A sliding window log stores the times of allowed requests and counts the ones in the last window <code>(t − window, t]</code>; it has no edge bursts.",
"Use a deque: before each decision, drop times at or before <code>t − window</code> from the left. Allow if fewer than limit remain, and record the time only when allowed.",
"<code>while log and log[0] &lt;= t - window: log.popleft()</code>; <code>ok = len(log) &lt; limit</code>; append t if ok."]});
PX("bhld-ratelimit-3",{hz:[
"A token bucket holds up to <code>capacity</code> tokens, refills <code>rate</code> per second and spends one per allowed request, so it allows bursts but caps the average.",
"Start full. For each request, add the tokens earned since the previous request (capped), then allow and spend one if at least one is available.",
"<code>tokens = min(capacity, tokens + (t - last) * rate)</code> when there is a previous time; <code>ok = tokens &gt;= 1</code>; subtract 1 if ok; update last."]});
// hld.kvstore
PX("sd28",{hz:[
"A quorum read needs answers from at least r replicas; among the copies returned, the highest version is the latest. Read repair writes that latest copy back to every replica that answered.",
"Split the replicas into reachable and down. Too few reachable → error. If none of the reachable ones has the key → None. Otherwise pick the copy with the largest version and build the repaired list.",
"<code>up = [x for x in replicas if x != \"down\"]</code>; check <code>len(up) &lt; r</code>; <code>latest = max(copies, key=lambda c: c[1])</code>; <code>repaired = [x if x == \"down\" else latest for x in replicas]</code>."]});
PX("zh17",{hz:[
"Anti-entropy compares replicas without sending every key: hash each bucket of keys, combine the hashes in a Merkle tree, and look only inside buckets whose hashes differ.",
"Assign keys to buckets by their SHA-256 value modulo the bucket count. A leaf hash covers the sorted <code>key=value</code> lines of its bucket. The root pairs hashes level by level. For the diff, find buckets with different leaves, then compare the keys in those buckets only.",
"Helpers <code>h</code> and <code>bucket</code>; <code>leaves</code> builds groups and hashes <code>\"\\n\".join(sorted(g))</code>; <code>root</code> loops while more than one hash, carrying an odd one up; <code>diff</code> collects keys of both dicts in bad buckets and keeps those whose value or presence differs."]});
PX("lh13",{hz:[
"On a consistent-hash ring, a key's replicas are the first n <b>distinct</b> nodes clockwise from the key's position; virtual nodes mean a physical node can appear several times.",
"Binary-search the sorted positions for the first one at or after h, then walk the ring from there (wrapping with modulo), skipping nodes already chosen, until you have n.",
"<code>i = bisect.bisect_left([p for p, _ in ring], h)</code>; loop k over the ring length; <code>node = ring[(i + k) % len(ring)][1]</code>; append if new; stop at n."]});
PX("bhld-kvstore-1",{hz:[
"An LSM tree buffers writes in an in-memory table (memtable) and flushes it as a sorted immutable table when it fills. Deletes are writes of a tombstone (None).",
"<code>put</code> and <code>delete</code> share one write path: store in the memtable, and when it holds limit keys, append its sorted items to the tables list and start a new memtable.",
"A helper <code>_write(key, value)</code>; <code>self.tables.append(sorted(self.mem.items()))</code>; <code>get</code> returns <code>self.mem.get(key)</code> for now."]});
PX("bhld-kvstore-2",{hz:[
"Reads in an LSM tree check the memtable first, then the flushed tables from newest to oldest; the first hit wins, and a tombstone means the key is deleted.",
"Each table is a sorted list of (key, value), so binary search finds a key quickly. Stop at the first table that has the key and return its value, even if it's None.",
"In <code>get</code>: return from <code>self.mem</code> if present; loop <code>reversed(self.tables)</code>; <code>i = bisect.bisect_left(table, (key,))</code>; check <code>table[i][0] == key</code>; return None at the end."]});
PX("bhld-kvstore-3",{hz:[
"Compaction merges tables, keeping only the newest value of each key and dropping keys whose newest value is a tombstone, which reclaims space and speeds up reads.",
"Apply the tables from oldest to newest into one dict so newer values overwrite older ones, then keep the non-None entries, sorted. The number removed is the total entries before minus the entries left.",
"<code>before = sum(len(t) for t in self.tables)</code>; <code>merged.update(table)</code> in order; <code>live = sorted(... if v is not None)</code>; <code>self.tables = [live] if live else []</code>; return the difference."]});
// hld.idgen
PX("sd29",{hz:[
"A Snowflake ID packs fields with bit shifts: milliseconds shifted left by 22, the machine by 12, then the sequence. Masks (0x3FF for 10 bits, 0xFFF for 12) unpack them.",
"<code>make_id</code> ORs the shifted fields; <code>parse_id</code> shifts right and masks. The generator remembers the last millisecond: the same millisecond increments the sequence, a new one resets it.",
"<code>(ms &lt;&lt; 22) | (machine &lt;&lt; 12) | seq</code>; <code>(i &gt;&gt; 22, (i &gt;&gt; 12) &amp; 0x3FF, i &amp; 0xFFF)</code>; in <code>next</code> compare ms with <code>self.last</code>."]});
PX("sd30",{cons:["0 ≤ n < 2⁶³"],hz:[
"Base 62 is ordinary base conversion with the digits 0-9, a-z, A-Z: repeated divmod by 62 gives the digits from least significant up, and decoding multiplies by 62 and adds each digit.",
"Encode by collecting remainders until n is 0, then reverse them (special-case 0). Decode by scanning the string left to right with <code>n = n * 62 + index</code>.",
"<code>while n: n, r = divmod(n, 62); out.append(ALPHABET[r])</code>, return the reversed join or \"0\"; decode with <code>ALPHABET.index(ch)</code>."]});
PX("lh51",{hz:[
"A Snowflake generator must never repeat an ID: same millisecond → next sequence; sequence exhausted → wait for the next millisecond; clock earlier than the last used → refuse. The bit widths are parameters.",
"Read the clock, compare with the last timestamp: lower raises, equal increments the masked sequence (and spins on the clock if it wrapped to 0), higher resets the sequence. Pack <code>(ts − epoch)</code>, worker and sequence with shifts computed from the bit widths.",
"Mask <code>(1 &lt;&lt; seq_bits) - 1</code>; <code>while ts &lt;= self.last: ts = self.clock()</code> on wrap; return <code>((ts - epoch) &lt;&lt; (wb + sb)) | (worker &lt;&lt; sb) | seq</code>; <code>parse</code> reverses it and adds the epoch back."]});
PX("bhld-idgen-1",{cons:["0 ≤ n < 2⁶³"],hz:[
"Base 62 encodes a number with 62 symbols; each divmod by 62 yields the next digit from the right.",
"Loop at least once (so 0 becomes \"0\"): divmod, put the digit in front of the string, stop when the quotient is 0. Decoding multiplies the running value by 62 and adds each symbol's index.",
"<code>while True: n, r = divmod(n, 62); s = ALPHABET[r] + s; if n == 0: return s</code>; <code>unb62</code> loops with <code>n = n * 62 + ALPHABET.index(c)</code>."]});
PX("bhld-idgen-2",{hz:[
"Time-sortable IDs put the timestamp first and use fixed-width, zero-padded fields, so every ID has the same length and IDs line up by time before the random part breaks ties.",
"Encode the timestamp in base 62 and left-pad it to 8 characters with \"0\", then append the random part padded to 4.",
"<code>b62(ms).rjust(8, \"0\") + b62(rand).rjust(4, \"0\")</code>."]});
PX("bhld-idgen-3",{hz:[
"A ticket server hands out blocks of IDs so app servers don't make a round trip per ID; each server uses its block until it runs out, then fetches the next one from a shared counter.",
"Keep per server its next ID and block end. When they're equal (or the server is new), take <code>[counter, counter + block)</code>, advance the shared counter and count the handout. Return the next ID and move the pointer.",
"<code>nxt, end = self.cur.get(server, (0, 0))</code>; on <code>nxt == end</code> grab a block; <code>self.cur[server] = (nxt + 1, end)</code>; <code>blocks_handed</code> returns the counter of handouts."]});
// hld.url
PX("sd37",{hz:[
"A URL shortener maps codes to entries (url, created time, ttl, clicks). Generated codes are base 62 of a counter; custom aliases must be free; the same URL shortened again without an alias returns its existing code; links expire at created + ttl.",
"<code>shorten</code>: with an alias, reject a taken one; without, reuse the URL's code or make a new one from the counter and remember it per URL. <code>resolve</code>: unknown or expired → None; otherwise count the click.",
"Keep <code>codes</code> and <code>by_url</code> dicts and <code>next_id = 1000</code>; expiry check <code>e[\"ttl\"] is not None and now &gt;= e[\"created\"] + e[\"ttl\"]</code>; <code>clicks</code> returns 0 for unknown codes."]});
PX("zh18",{hz:[
"Click analytics is an aggregation: group clicks by code, then count by day (the date part of the ISO timestamp) and by referrer (empty means \"direct\").",
"One pass with a Counter per code for days and one for referrers. Afterwards build each code's summary; the top referrer is the most common, with ties broken alphabetically.",
"<code>days.setdefault(code, Counter())[ts[:10]] += 1</code>; same for <code>ref or \"direct\"</code>; <code>min(r, key=lambda x: (-r[x], x))</code> picks the top referrer."]});
PX("lh14",{hz:[
"Validating a custom alias means checking rules in a fixed order and reporting the first failure: length, allowed characters, reserved words, and existing aliases, the last two case-insensitively.",
"Check the length range, then a full regular-expression match on letters, digits, hyphen and underscore, then compare the lower-cased alias with the reserved list and with the lower-cased taken aliases.",
"<code>re.fullmatch(r\"[A-Za-z0-9_-]+\", alias)</code>; <code>low = alias.lower()</code>; <code>low in {t.lower() for t in taken}</code>; return \"ok\" at the end."]});
PX("lh52",{hz:[
"Codes come from a base-62 counter but must skip codes already in use (aliases can occupy them). Expired links free their code. Only plain links (no alias, no ttl) are deduplicated by URL.",
"Use <code>resolve</code> as the single \"is this code live?\" check, deleting expired entries as it goes. For an alias, raise if it's live. For a generated code, increment the counter until the encoded code isn't live. Store (url, expiry).",
"<code>plain = alias is None and ttl is None</code>; reuse <code>by_url</code> for plain links; loop <code>self.n += 1; code = self._encode(self.n)</code> until free; store <code>(url, now + ttl if ttl else None)</code>."]});
PX("bhld-url-1",{hz:[
"URL normalisation makes equivalent URLs identical before hashing or deduplicating: case-insensitive scheme and host, default ports removed, fragments removed, and a consistent trailing slash.",
"Split the URL with <code>urlsplit</code>, lower-case the scheme and host, keep the port only if it isn't the scheme's default, default the path to \"/\" and strip a trailing slash from longer paths, then rebuild without the fragment.",
"<code>p = urlsplit(url)</code>; <code>p.hostname</code>, <code>p.port</code>; <code>urlunsplit((scheme, host, path, p.query, \"\"))</code>."]});
PX("bhld-url-2",{hz:[
"Hash-based codes take the first characters of a hash of the normalised URL; different URLs can collide, so you retry with a salted input until the code is free.",
"Compute MD5 of the text as an integer and write it in base 62, cut to length. In <code>assign</code>, normalise each URL, skip duplicates, and while the code is taken by another URL retry with <code>url + \"#\" + str(attempt)</code>.",
"Helper <code>_b62_of(text, length)</code>; table code → url and a set of seen URLs; attempt counter from 1 (with a safety limit)."]});
PX("bhld-url-3",{hz:[
"The redirect endpoint answers 404 for unknown codes, 410 Gone for expired ones, and otherwise 301 (permanent, cacheable) or 302 (temporary, every click counted).",
"Check existence, then expiry (now at or past the stored time), then pick the status from the permanent flag.",
"Return <code>(404, None)</code>, <code>(410, None)</code>, or <code>((301 if permanent else 302), table[code])</code>."]});
// hld.chat
PX("sd38",{hz:[
"Clients display messages in sequence order: anything arriving early waits in a buffer until the gap is filled, and duplicates (seq already shown or buffered) are ignored.",
"Track the next expected seq. On receive, ignore duplicates, buffer the message, then release consecutive messages starting at the expected seq. Unread counts the shown messages above the read marker.",
"State <code>next_seq = 1</code>, <code>buffer</code>, <code>shown</code>; <code>while self.next_seq in self.buffer</code> pop and append; <code>unread</code> sums <code>s &gt; read_up_to</code>."]});
PX("sd39",{hz:[
"Group fan-out: online members get the message immediately, offline members get it in an inbox that is flushed when they come online; senders don't receive their own messages.",
"Process events in order while maintaining the online set. A message loops over the group's members (skipping the sender) and appends to either received or inbox. Coming online moves the inbox into received.",
"Initialise <code>got</code> and <code>inbox</code> for every member; <code>(got if u in online else inbox)[u].append(text)</code>; on \"online\" extend got with the inbox and clear it; on \"offline\" discard from the set."]});
PX("lh15",{hz:[
"Unread counts come from two numbers per chat: the newest sequence and the user's last read sequence; the difference is the unread count.",
"For every chat compute <code>latest − read</code> (read defaults to 0, never below 0), keep only chats with a positive count, and sum them for the badge.",
"Dict comprehension with <code>max(0, s - read.get(c, 0))</code>, filter out zeros, return <code>(per, sum(per.values()))</code>."]});
PX("lh53",{hz:[
"Sync after reconnecting pulls an event log in pages: each page is events after a cursor, the cursor advances to the last seq received, and edits and deletes are just later events for the same message ID.",
"<code>page</code> filters seq &gt; since, takes limit, and says whether more remain after the new cursor. <code>sync</code> loops pages, applying events to the local dict (None deletes), counting round trips until nothing more remains.",
"<code>nxt = events[-1][0] if events else since</code>; <code>has_more = any(e[0] &gt; nxt for e in log)</code>; apply with <code>local.pop(mid, None)</code> or <code>local[mid] = text</code>."]});
PX("bhld-chat-1",{hz:[
"Each chat keeps its own sequence numbers, 1, 2, 3 …, which define the order every client shows; history requests ask for messages after the last seq a client has.",
"Store messages as (seq, sender, text) in a list; the next seq is the list length + 1. History filters by seq &gt; after.",
"<code>self.msgs.append((len(self.msgs) + 1, sender, text))</code>; return the new length; <code>[m for m in self.msgs if m[0] &gt; after]</code>."]});
PX("bhld-chat-2",{hz:[
"Phones retry sends, so each message carries a client ID; the server remembers (sender, client ID) → seq and answers a retry with the original seq instead of storing a duplicate.",
"Before sending, look up the key; if it's known return its seq. Otherwise send normally through the parent class and remember the seq (only when a client ID was given).",
"<code>key = (sender, client_id)</code>; <code>super().send(sender, text)</code>; <code>self.seen[key] = seq</code>."]});
PX("bhld-chat-3",{hz:[
"Read receipts are a per-user \"read up to seq\" marker that only moves forward; a message is seen by every user whose marker is at or past its seq.",
"<code>read</code> stores the maximum of the old and new marker (create the dict on first use). <code>seen_by</code> filters users whose marker is ≥ seq and sorts them.",
"<code>self.read_upto[user] = max(self.read_upto.get(user, 0), seq)</code>; <code>sorted(u for u, s in ... if s &gt;= seq)</code>; attach both functions to <code>SafeChat</code>."]});

// ---------- exercises, continued ----------
P({id:"xd26",tp:"sysd",c:"hld.feed",t:"A hybrid fan-out feed (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>FeedService(threshold, cap=800)</code> builds home feeds. An author with <b>more than</b> <code>threshold</code> followers is a celebrity. <code>post(author, ts, post_id)</code> records the post; for a normal author it pushes <code>(ts, post_id)</code> to the front of every follower's feed, trims the feed to <code>cap</code> entries and counts one write per follower; celebrity posts are not pushed. <code>read(user, n, before=None)</code> merges the user's pushed feed with the posts of the celebrities they follow, keeps only items with ts &lt; before when a cursor is given, and returns the post ids of the n newest. Fill the blanks.`,
sig:"class FeedService(threshold, cap=800)",
st:R`import heapq

class FeedService:
    def __init__(self, threshold, cap=800):
        self.threshold, self.cap = threshold, cap
        self.followers = {}     # author -> set of followers
        self.following = {}     # user -> set of authors
        self.posts = {}         # author -> list of (ts, post_id), oldest first
        self.feeds = {}         # user -> list of (ts, post_id), newest first
        self.writes = 0

    def follow(self, user, author):
        self.followers.setdefault(author, set()).add(user)
        self.following.setdefault(user, set()).add(author)

    def is_celebrity(self, author):
        return len(self.followers.get(author, ())) ___ self.threshold

    def post(self, author, ts, post_id):
        self.posts.setdefault(author, []).append((ts, post_id))
        if self.is_celebrity(author):
            return                              # pulled at read time instead
        for f in self.followers.get(author, ()):
            feed = self.feeds.setdefault(f, [])
            feed.insert(0, (ts, post_id))
            del feed[___:]
            self.writes += 1

    def read(self, user, n, before=None):
        items = list(self.feeds.get(user, []))
        for a in self.following.get(user, ()):
            if self.is_celebrity(a):
                items += self.posts.get(a, [])
        items = [x for x in items if before is None or x[0] ___ before]
        return [pid for ts, pid in heapq.___(n, items)]`,
setup:R`def network():
    fs = FeedService(threshold=2, cap=3)
    for u in ["ann", "bo", "cy"]:
        fs.follow(u, "star")
    fs.follow("ann", "dee"); fs.follow("bo", "dee")
    fs.follow("ann", "eve")
    return fs

def scenario():
    fs = network()
    fs.post("dee", 1, "d1"); fs.post("star", 2, "s1"); fs.post("eve", 3, "e1"); fs.post("dee", 4, "d2")
    return fs.read("ann", 10), fs.read("cy", 10), fs.writes

def paging():
    fs = network()
    fs.post("dee", 1, "d1"); fs.post("star", 2, "s1"); fs.post("eve", 3, "e1"); fs.post("dee", 4, "d2")
    return fs.read("ann", 2), fs.read("ann", 2, before=3)

def capped():
    fs = network()
    for ts in range(1, 6):
        fs.post("eve", ts, "e%d" % ts)
    return fs.feeds["ann"], fs.read("ann", 2)`,
T:[["scenario()","(['d2', 'e1', 's1', 'd1'], ['s1'], 5)"],["paging()","(['d2', 'e1'], ['s1', 'd1'])"],["capped()","([(5, 'e5'), (4, 'e4'), (3, 'e3')], ['e5', 'e4'])"],["(lambda fs: [fs.post('star', 1, 's1'), fs.writes, fs.post('dee', 2, 'd1'), fs.writes][1::2])(network())","[0, 2]"]],
h:["\"More than\" the threshold.","Feeds keep only the newest cap entries.","The cursor means \"older than\"; then take the n largest."],
hz:["Hybrid fan-out: push a normal author's posts into followers' precomputed feeds (bounded lists), skip the push for celebrities and merge their posts at read time. Pages are fetched with a cursor (\"older than ts\") and the newest n items win.","<code>is_celebrity</code> compares the follower count with <code>&gt;</code>. After inserting at the front, delete everything from index <code>self.cap</code> on. In <code>read</code>, keep items strictly older than the cursor and pick the n largest (ts, id) pairs.","Fill <code>&gt;</code>, <code>self.cap</code>, <code>&lt;</code> and <code>nlargest</code>."],
sol:R`import heapq

class FeedService:
    def __init__(self, threshold, cap=800):
        self.threshold, self.cap = threshold, cap
        self.followers = {}     # author -> set of followers
        self.following = {}     # user -> set of authors
        self.posts = {}         # author -> list of (ts, post_id), oldest first
        self.feeds = {}         # user -> list of (ts, post_id), newest first
        self.writes = 0

    def follow(self, user, author):
        self.followers.setdefault(author, set()).add(user)
        self.following.setdefault(user, set()).add(author)

    def is_celebrity(self, author):
        return len(self.followers.get(author, ())) > self.threshold

    def post(self, author, ts, post_id):
        self.posts.setdefault(author, []).append((ts, post_id))
        if self.is_celebrity(author):
            return                              # pulled at read time instead
        for f in self.followers.get(author, ()):
            feed = self.feeds.setdefault(f, [])
            feed.insert(0, (ts, post_id))
            del feed[self.cap:]
            self.writes += 1

    def read(self, user, n, before=None):
        items = list(self.feeds.get(user, []))
        for a in self.following.get(user, ()):
            if self.is_celebrity(a):
                items += self.posts.get(a, [])
        items = [x for x in items if before is None or x[0] < before]
        return [pid for ts, pid in heapq.nlargest(n, items)]`,
why:`This is how large social feeds stay fast: most posts are pushed so reading is one lookup of a short list, celebrity posts are pulled so one post never means millions of writes, and a cursor pages back through time without repeating items as new posts arrive.`,
w:["Push every post to every follower, or rebuild every feed on every open.","Push for normal authors into capped feeds; pull celebrity posts at read time; page with a cursor.",["celebrity: followers > threshold","post: record; if normal, insert at front of each follower's feed, trim to cap, count writes","read: pushed items + followed celebrities' posts","filter ts < before, take nlargest(n)"],"Pushing celebrity posts anyway: one post becomes millions of writes, and every follower's feed is delayed behind them."]});

P({id:"xd27",tp:"sysd",c:"hld.youtube",t:"Rendition ladder, transcoding jobs and bitrate choice (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>LADDER</code> lists (height, kbps) renditions. <code>renditions(source_height)</code> returns the heights at or below the source height (never upscale), or [360] if none. <code>jobs(video, duration, seg=4, source_height=1080)</code> lists one transcoding job <code>(video, segment_index, height)</code> for every segment and rendition; a video of duration seconds has ceil(duration / seg) segments, the last one possibly shorter. <code>pick(throughput_kbps, buffer_s, available)</code> chooses the next segment's bitrate among the available heights: the budget is 80% of the throughput (50% when the buffer is under 5 seconds); take the highest bitrate within budget, and if none fits, the <b>lowest</b> available one. The code has three bugs. Find and fix them.`,
sig:"renditions(source_height) / jobs(video, duration, seg=4, source_height=1080) / pick(throughput_kbps, buffer_s, available)",
st:R`LADDER = [(2160, 16000), (1440, 9000), (1080, 5000), (720, 2500), (480, 1000), (360, 600)]

def renditions(source_height):
    return [h for h, _ in LADDER if h < source_height] or [360]

def jobs(video, duration, seg=4, source_height=1080):
    n = duration // seg
    return [(video, i, h) for i in range(n) for h in renditions(source_height)]

def pick(throughput_kbps, buffer_s, available):
    budget = throughput_kbps * (0.5 if buffer_s < 5 else 0.8)
    fit = [k for h, k in LADDER if h in available and k <= budget]
    return max(fit) if fit else max(k for h, k in LADDER if h in available)`,
T:[["renditions(1080)","[1080, 720, 480, 360]"],["renditions(300)","[360]"],["(len(jobs('v1', 30)), jobs('v1', 9, source_height=480))","(32, [('v1', 0, 480), ('v1', 0, 360), ('v1', 1, 480), ('v1', 1, 360), ('v1', 2, 480), ('v1', 2, 360)])"],["pick(5000, 10, [1080, 720, 480, 360])","2500"],["pick(5000, 3, [1080, 720, 480, 360])","2500"],["pick(500, 2, [1080, 720, 480, 360])","600"]],
h:["Is the source's own height a rendition?","What happens to the last few seconds of a 9-second video?","When nothing fits, which bitrate stalls least?"],
hz:["The ladder never upscales but does include the source height. Segments cover the whole video, so their count is a ceiling. Adaptive bitrate is cautious: when even the budget can't cover any rendition, the safest choice is the smallest one.","<code>renditions</code> uses <code>&lt;</code>, dropping the source height (a 1080p upload gets no 1080p). <code>jobs</code> uses floor division, so a trailing partial segment is never transcoded. <code>pick</code> falls back to the highest bitrate, the worst possible choice on a weak connection.","Use <code>h &lt;= source_height</code>; <code>n = math.ceil(duration / seg)</code> (import math); fall back to <code>min(...)</code>."],
sol:R`import math

LADDER = [(2160, 16000), (1440, 9000), (1080, 5000), (720, 2500), (480, 1000), (360, 600)]

def renditions(source_height):
    return [h for h, _ in LADDER if h <= source_height] or [360]

def jobs(video, duration, seg=4, source_height=1080):
    n = math.ceil(duration / seg)
    return [(video, i, h) for i in range(n) for h in renditions(source_height)]

def pick(throughput_kbps, buffer_s, available):
    budget = throughput_kbps * (0.5 if buffer_s < 5 else 0.8)
    fit = [k for h, k in LADDER if h in available and k <= budget]
    return max(fit) if fit else min(k for h, k in LADDER if h in available)`,
why:`These three functions are the video pipeline in miniature: decide which renditions to make, fan the work out as many small parallel jobs, and let the player pick quality segment by segment so playback adapts instead of stalling.`,
w:["Transcode the whole file in one job at the highest quality.","Ladder up to the source; one job per segment × rendition; cautious ABR with a lowest-rung fallback.",["renditions: h <= source, else [360]","segments: ceil(duration / seg)","budget 80% (50% with a low buffer)","highest within budget, else the lowest"],"Falling back to the highest bitrate when nothing fits: the moment the network dips, the player downloads its biggest segments and stalls."]});

P({id:"xd28",tp:"sysd",c:"hld.uber",t:"A grid index and atomic dispatch (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>Dispatch</code> keeps drivers in a grid of cells: <code>cell(lat, lon)</code> is (floor(lat / 0.01), floor(lon / 0.01)). <code>update(driver, lat, lon)</code> moves a driver to their new cell (removing them from the old one) and records the position; new drivers start "available". <code>nearby(lat, lon)</code> returns the drivers in the point's cell and its 8 neighbours. <code>request(rider, lat, lon)</code> ranks nearby available drivers by straight-line distance (ties by name), reserves the first one it can, and returns it (None if none). <code>reserve(driver, rider)</code> succeeds only if the driver is still available. <code>finish(driver)</code> makes them available again. Fill the blanks.`,
sig:"cell(lat, lon, size=0.01) / class Dispatch",
st:R`import math

def cell(lat, lon, size=0.01):
    return math.___(lat / size), math.floor(lon / size)

class Dispatch:
    def __init__(self):
        self.cells, self.where, self.pos, self.status = {}, {}, {}, {}

    def update(self, driver, lat, lon):
        old = self.where.get(driver)
        if old is not None:
            self.cells[old].discard(driver)
        c = cell(lat, lon)
        self.cells.setdefault(c, set()).add(driver)
        self.where[driver], self.pos[driver] = c, (lat, lon)
        self.status.setdefault(driver, "available")

    def nearby(self, lat, lon):
        cx, cy = cell(lat, lon)
        found = set()
        for dx in (-1, 0, 1):
            for dy in ___:
                found |= self.cells.get((cx + dx, cy + dy), set())
        return found

    def request(self, rider, lat, lon):
        cands = [d for d in self.nearby(lat, lon) if self.status[d] == "available"]
        cands.sort(key=lambda d: (math.dist((lat, lon), self.pos[d]), d))
        for d in cands:
            if self.reserve(d, rider):
                return d
        return None

    def reserve(self, driver, rider):
        if self.status[driver] ___ "available":
            return False
        self.status[driver] = "riding:" + rider
        return True

    def finish(self, driver):
        self.status[driver] = ___`,
setup:R`def city():
    d = Dispatch()
    d.update("d1", 12.971, 77.594)
    d.update("d2", 12.975, 77.601)
    d.update("d3", 12.990, 77.640)
    return d

def rides():
    d = city()
    return [d.request(r, 12.9716, 77.5946) for r in ["r1", "r2", "r3"]]

def moved():
    d = city()
    d.update("d1", 13.5, 78.0)
    return sorted(d.nearby(12.9716, 77.5946)), d.where["d1"]

def again():
    d = city()
    first = d.request("r1", 12.9716, 77.5946)
    d.finish(first)
    return first, d.request("r2", 12.9716, 77.5946), d.reserve("d1", "r3")

def across():
    d = Dispatch()
    d.update("d9", 12.971, 77.6001)
    return d.request("r", 12.971, 77.5999)`,
T:[["(cell(12.9716, 77.5946), cell(-0.005, 0.005))","((1297, 7759), (-1, 0))"],["rides()","['d1', 'd2', None]"],["moved()","(['d2'], (1350, 7800))"],["again()","('d1', 'd1', False)"],["across()","'d9'"]],
h:["Negative coordinates need rounding down, not towards zero.","Search both directions in both axes.","Reserve only a driver who is still available."],
hz:["A grid index buckets drivers by cell so a search looks at 9 cells instead of every driver. Cells must round down (floor) so negative coordinates land correctly. Matching must be atomic: check the driver is available and claim them in one step, and a finished trip frees the driver.","<code>cell</code> uses <code>math.floor</code> for both coordinates. <code>nearby</code> loops dy over the same three offsets as dx. <code>reserve</code> refuses when the status is anything other than \"available\". <code>finish</code> sets the status back to \"available\".","Fill <code>floor</code>, <code>(-1, 0, 1)</code>, <code>!=</code> and <code>\"available\"</code>."],
sol:R`import math

def cell(lat, lon, size=0.01):
    return math.floor(lat / size), math.floor(lon / size)

class Dispatch:
    def __init__(self):
        self.cells, self.where, self.pos, self.status = {}, {}, {}, {}

    def update(self, driver, lat, lon):
        old = self.where.get(driver)
        if old is not None:
            self.cells[old].discard(driver)
        c = cell(lat, lon)
        self.cells.setdefault(c, set()).add(driver)
        self.where[driver], self.pos[driver] = c, (lat, lon)
        self.status.setdefault(driver, "available")

    def nearby(self, lat, lon):
        cx, cy = cell(lat, lon)
        found = set()
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                found |= self.cells.get((cx + dx, cy + dy), set())
        return found

    def request(self, rider, lat, lon):
        cands = [d for d in self.nearby(lat, lon) if self.status[d] == "available"]
        cands.sort(key=lambda d: (math.dist((lat, lon), self.pos[d]), d))
        for d in cands:
            if self.reserve(d, rider):
                return d
        return None

    def reserve(self, driver, rider):
        if self.status[driver] != "available":
            return False
        self.status[driver] = "riding:" + rider
        return True

    def finish(self, driver):
        self.status[driver] = "available"`,
why:`This is the core loop of a ride-hailing backend: a location index that is updated constantly, a search over the rider's cell and its neighbours so nobody across a boundary is missed, and a reservation that can't hand the same driver to two riders.`,
w:["Scan every driver's distance on every request.","Bucket drivers by cell, search 9 cells, rank by distance, reserve atomically.",["cell = floor of each coordinate / size","update: leave old cell, join new, remember position","nearby: dx, dy in (-1, 0, 1)","reserve only if available; finish frees the driver"],"Searching only the rider's own cell: a driver 50 m away across a cell edge is invisible, while one 900 m away in the same cell gets the trip."]});

P({id:"xd29",tp:"sysd",c:"hld.notification",t:"Preferences, quiet hours, priorities and a dead-letter queue (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>Notifier(prefs, quiet=(22, 7))</code>: prefs maps a user to the set of notification kinds they opted out of. <code>submit(key, user, kind, hour, critical=False)</code> returns "duplicate" for a key already queued, "opted out" for an opted-out kind, "deferred" for a non-critical message during quiet hours (from start inclusive to end exclusive; the window may cross midnight), otherwise queues it ("critical" or "normal" queue) and returns "queued". <code>next()</code> takes the oldest message, <b>critical queue first</b>. <code>deliver(provider, max_attempts=3)</code> takes the next message and calls <code>provider(msg)</code> up to max_attempts times: "sent" on the first True; after all attempts fail it appends the message to <code>dlq</code> and returns "dlq"; None if nothing is queued. The code has three bugs. Find and fix them.`,
sig:"class Notifier(prefs, quiet=(22, 7))",
st:R`class Notifier:
    def __init__(self, prefs, quiet=(22, 7)):
        self.prefs = prefs                # user -> set of kinds they opted out of
        self.quiet = quiet
        self.keys = set()
        self.queues = {"critical": [], "normal": []}
        self.dlq = []

    def submit(self, key, user, kind, hour, critical=False):
        if key in self.keys:
            return "duplicate"
        if kind in self.prefs.get(user, set()):
            return "opted out"
        start, end = self.quiet
        in_quiet = (start <= hour < end) if start < end else (hour >= start and hour < end)
        if in_quiet and not critical:
            return "deferred"
        self.keys.add(key)
        self.queues["critical" if critical else "normal"].append((key, user, kind))
        return "queued"

    def next(self):
        for q in ("normal", "critical"):
            if self.queues[q]:
                return self.queues[q].pop(0)
        return None

    def deliver(self, provider, max_attempts=3):
        msg = self.next()
        if msg is None:
            return None
        for attempt in range(max_attempts):
            if provider(msg):
                return "sent"
        return "dlq"`,
setup:R`def pipeline():
    n = Notifier({"bo": {"marketing"}})
    return [n.submit("k1", "ann", "marketing", 12), n.submit("k1", "ann", "marketing", 12),
            n.submit("k2", "bo", "marketing", 12), n.submit("k3", "ann", "marketing", 23),
            n.submit("k4", "ann", "otp", 3, critical=True), n.submit("k5", "ann", "marketing", 6)]

def order():
    n = Notifier({})
    n.submit("m1", "ann", "marketing", 12); n.submit("m2", "bo", "marketing", 12)
    n.submit("o1", "cy", "otp", 12, critical=True)
    return [n.next()[0], n.next()[0], n.next()[0], n.next()]

def flaky():
    n = Notifier({})
    n.submit("a", "ann", "otp", 12, critical=True); n.submit("b", "bo", "otp", 12, critical=True)
    calls = []
    def provider(msg):
        calls.append(msg[0])
        return msg[0] == "a" and len(calls) >= 2
    return n.deliver(provider), n.deliver(provider), n.dlq, len(calls), n.deliver(provider)`,
T:[["pipeline()","['queued', 'duplicate', 'opted out', 'deferred', 'queued', 'deferred']"],["order()","['o1', 'm1', 'm2', None]"],["flaky()","('sent', 'dlq', [('b', 'bo', 'otp')], 5, None)"],["Notifier({}).submit('x', 'ann', 'news', 8)","'queued'"]],
h:["A window from 22 to 7: is 23 in it? Is 3?","Which queue must drain first?","Where does a message go after its last failed attempt?"],
hz:["Notification pipelines dedupe by key, respect preferences and quiet hours (a window that can cross midnight), drain urgent queues before bulk ones, and park messages whose retries are exhausted in a dead-letter queue instead of losing them.","The overnight branch uses <code>and</code>: no hour is both ≥ 22 and &lt; 7, so quiet hours never apply. <code>next</code> checks \"normal\" first, so login codes wait behind marketing. <code>deliver</code> reports \"dlq\" but never puts the message there, so failed messages vanish.","Use <code>hour &gt;= start or hour &lt; end</code>; loop <code>(\"critical\", \"normal\")</code>; add <code>self.dlq.append(msg)</code> before returning \"dlq\"."],
sol:R`class Notifier:
    def __init__(self, prefs, quiet=(22, 7)):
        self.prefs = prefs                # user -> set of kinds they opted out of
        self.quiet = quiet
        self.keys = set()
        self.queues = {"critical": [], "normal": []}
        self.dlq = []

    def submit(self, key, user, kind, hour, critical=False):
        if key in self.keys:
            return "duplicate"
        if kind in self.prefs.get(user, set()):
            return "opted out"
        start, end = self.quiet
        in_quiet = (start <= hour < end) if start < end else (hour >= start or hour < end)
        if in_quiet and not critical:
            return "deferred"
        self.keys.add(key)
        self.queues["critical" if critical else "normal"].append((key, user, kind))
        return "queued"

    def next(self):
        for q in ("critical", "normal"):
            if self.queues[q]:
                return self.queues[q].pop(0)
        return None

    def deliver(self, provider, max_attempts=3):
        msg = self.next()
        if msg is None:
            return None
        for attempt in range(max_attempts):
            if provider(msg):
                return "sent"
        self.dlq.append(msg)
        return "dlq"`,
why:`Each fix maps to a real incident: promotions buzzing phones at 3 a.m., login codes stuck behind a marketing blast, and messages that silently disappear after a provider outage because nothing kept them for inspection or replay.`,
w:["Send everything immediately, in arrival order, and drop what fails.","Dedupe, check preferences and quiet hours, critical first, retry then dead-letter.",["duplicate key → \"duplicate\"; opted out → \"opted out\"","quiet window across midnight: hour >= start or hour < end","next: critical queue before normal","after max_attempts failures: append to dlq, return \"dlq\""],"Checking the overnight window with and: the condition can never be true, so quiet hours silently do nothing."]});

P({id:"xd30",tp:"sysd",c:"hld.crawler",t:"A polite breadth-first crawler (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>crawl(links, seeds, robots, max_pages, max_depth, delay=2)</code> crawls breadth-first from the seeds. <code>links</code> maps a URL to the URLs on its page; <code>robots</code> maps a host to disallowed path prefixes. A URL is queued at most once. Disallowed URLs are skipped. Fetches take no time, but the same host may be fetched again only <code>delay</code> seconds after its previous fetch, so the crawler's clock waits when needed (it never goes backwards). Links are followed only from pages fewer than <code>max_depth</code> hops from a seed, and the crawl stops after <code>max_pages</code> fetches. Return the list of <code>(time, url)</code> fetches. Fill the blanks.`,
sig:"crawl(links, seeds, robots, max_pages, max_depth, delay=2)",
st:R`from collections import deque
from urllib.parse import urlsplit

def host(url):
    return urlsplit(url).hostname

def allowed(url, robots):
    path = urlsplit(url).path or "/"
    return not any(path.___(p) for p in robots.get(host(url), []))

def crawl(links, seeds, robots, max_pages, max_depth, delay=2):
    queue = deque((u, 0) for u in dict.fromkeys(seeds))
    seen = set(seeds)
    next_ok = {}                       # host -> earliest time it may be fetched again
    t, out = 0, []
    while queue and len(out) < max_pages:
        url, depth = queue.popleft()
        if not allowed(url, robots):
            continue
        h = host(url)
        t = max(t, next_ok.get(h, 0))
        out.append((t, url))
        next_ok[h] = t + ___
        if depth ___ max_depth:
            continue
        for nxt in links.get(url, []):
            if nxt not in ___:
                seen.add(nxt)
                queue.append((nxt, depth + 1))
    return out`,
setup:R`LINKS = {
    "http://a.com/": ["http://a.com/1", "http://b.org/", "http://a.com/private/x"],
    "http://a.com/1": ["http://a.com/", "http://a.com/2"],
    "http://b.org/": ["http://b.org/p"],
    "http://a.com/2": ["http://a.com/3"],
}
ROBOTS = {"a.com": ["/private"]}`,
T:[["crawl(LINKS, ['http://a.com/'], ROBOTS, 10, 2)","[(0, 'http://a.com/'), (2, 'http://a.com/1'), (2, 'http://b.org/'), (4, 'http://a.com/2'), (4, 'http://b.org/p')]"],["crawl(LINKS, ['http://a.com/'], ROBOTS, 2, 2)","[(0, 'http://a.com/'), (2, 'http://a.com/1')]"],["crawl(LINKS, ['http://a.com/'], ROBOTS, 10, 0)","[(0, 'http://a.com/')]"],["crawl({}, ['http://a.com/private/x', 'http://a.com/privacy'], ROBOTS, 10, 0)","[(0, 'http://a.com/privacy')]"]],
h:["robots.txt rules are path prefixes.","When may this host be fetched next?","Which set stops a URL from being queued twice?"],
hz:["A crawler is breadth-first search with three guards: robots.txt prefixes say what's off-limits, a per-host \"next allowed time\" keeps it polite, and a seen set (marked when a URL is queued) means no URL enters the frontier twice. Depth limits keep it out of endless link chains.","<code>allowed</code> tests whether the path starts with any disallowed prefix. After a fetch the host's next allowed time is now + delay. Links are expanded only while depth is below max_depth, so a page at max_depth is fetched but not expanded. New links are checked against <code>seen</code>.","Fill <code>startswith</code>, <code>delay</code>, <code>&gt;=</code> and <code>seen</code>."],
sol:R`from collections import deque
from urllib.parse import urlsplit

def host(url):
    return urlsplit(url).hostname

def allowed(url, robots):
    path = urlsplit(url).path or "/"
    return not any(path.startswith(p) for p in robots.get(host(url), []))

def crawl(links, seeds, robots, max_pages, max_depth, delay=2):
    queue = deque((u, 0) for u in dict.fromkeys(seeds))
    seen = set(seeds)
    next_ok = {}                       # host -> earliest time it may be fetched again
    t, out = 0, []
    while queue and len(out) < max_pages:
        url, depth = queue.popleft()
        if not allowed(url, robots):
            continue
        h = host(url)
        t = max(t, next_ok.get(h, 0))
        out.append((t, url))
        next_ok[h] = t + delay
        if depth >= max_depth:
            continue
        for nxt in links.get(url, []):
            if nxt not in seen:
                seen.add(nxt)
                queue.append((nxt, depth + 1))
    return out`,
why:`Every real crawler is this loop scaled out: breadth-first over a frontier, never queueing a URL twice, never hitting one site faster than its politeness delay, honouring robots.txt, and bounding depth and page count so traps and cycles can't eat the crawl.`,
w:["Follow every link immediately, as fast as possible.","BFS with a seen set, robots prefixes, per-host next-allowed times and a depth bound.",["skip disallowed paths (prefix match)","wait until the host's next allowed time; record the fetch","next allowed = t + delay","expand links only below max_depth; queue unseen URLs and mark them seen"],"Marking URLs as seen only when fetched: the same URL is queued many times from different pages before its first fetch."]});

// ---------- hints for the lessons' older problems, continued ----------
// hld.feed
PX("sd40",{hz:[
"Fan-out on read merges the followed users' timelines, each already sorted newest first. A k-way merge with a heap yields the overall newest items one at a time without sorting everything.",
"Push the head of each non-empty timeline onto a heap keyed by negative timestamp (so the newest pops first), remembering which user and index it came from. Each pop outputs one post and pushes that user's next post.",
"Heap entries <code>(-ts, user, index)</code>; loop while the heap isn't empty and fewer than n are collected; after popping, push <code>timelines[u][i + 1]</code> if it exists."]});
PX("sd41",{hz:[
"With push, every post costs one feed write per follower. With the hybrid, authors above the threshold aren't pushed (their posts are pulled at read time), so their followers cost nothing at write time.",
"Sum follower counts over all posts for push; sum only over posts by authors at or below the threshold for the hybrid; collect the distinct authors above it.",
"<code>sum(followers[a] for a in posts)</code>; the same with <code>if followers[a] &lt;= threshold</code>; <code>sorted({a for a in posts if followers[a] &gt; threshold})</code>."]});
PX("lh54",{hz:[
"A feed page is a k-way merge of authors' timelines with filters: muted authors are skipped, a cursor (\"before ts\") skips newer items, and reposts are deduplicated by their original post id.",
"Start each followed, unmuted author's pointer at the first post older than the cursor and push it on a heap (newest first, ties by author name). Pop until the page is full, skipping keys already shown, and push each author's next post. The next cursor is the last shown ts if anything remains.",
"Heap of <code>(-ts, author, index)</code>; <code>key = orig or pid</code> in a seen set; track <code>last</code>; return <code>(out, last if heap else None)</code>."]});
PX("bhld-feed-1",{hz:[
"Fan-out on write copies each new post id into every follower's inbox at posting time, so reading is a simple lookup; the cost is one write per follower.",
"Process posts newest first so each inbox ends up ordered newest first; for every follower of the author, append the post id and count a write.",
"<code>for ts, author, pid in sorted(posts, reverse=True)</code>; <code>inboxes.setdefault(f, []).append(pid)</code>; return <code>(inboxes, writes)</code>."]});
PX("bhld-feed-2",{hz:[
"Fan-out on read builds the feed when it's requested: look at the posts of everyone the user follows and take the newest; the cost is one timeline read per followed author.",
"Filter posts to the followed authors, sort newest first, and take k ids. The read count is the number of followed authors.",
"<code>authors = following.get(user, [])</code>; <code>sorted((p for p in posts if p[1] in authors), reverse=True)</code>; return the first k ids and <code>len(authors)</code>."]});
PX("bhld-feed-3",{hz:[
"The hybrid pushes posts from normal authors and pulls celebrity posts (authors with more than threshold followers) at read time, then merges both, newest first.",
"Find the celebrities, push only the other authors' posts (reusing <code>push</code>, which also counts the writes), then combine the user's pushed posts with the celebrity posts of authors they follow and sort.",
"<code>celebs = {a for a, f in followers.items() if len(f) &gt; threshold}</code>; <code>push([...non-celebrity posts...], followers)</code>; merge with the pulled posts, <code>sorted(..., reverse=True)[:k]</code>."]});
// hld.youtube
PX("sd42",{hz:[
"Adaptive bitrate picks each segment's quality from a budget: a share of measured throughput (smaller when the buffer is low). Simulating playback means tracking the buffer: downloads drain it, finished segments add to it, and running dry is a stall.",
"<code>pick</code> computes the budget and returns the highest bitrate within it (or the lowest). <code>simulate</code> starts with an empty buffer; for each throughput it picks, computes the download time, adds any shortfall to the stall total, then adds a segment's worth of buffer.",
"Download time <code>b * segment_s / t</code>; if it exceeds the buffer, <code>stall += dl - buf</code> and the buffer drops to 0, else subtract; then <code>buf += segment_s</code>; round the stall to 1."]});
PX("zh19",{hz:[
"A transcoding ladder never upscales: produce only the rungs at or below the source height (but at least the lowest). Storage adds up the bitrates of all renditions over the video's length.",
"Filter the ladder by height, falling back to [360]. For storage, sum the Mbit/s of the chosen renditions, multiply by the duration in seconds, then convert megabits to gigabytes (÷ 8 ÷ 1000).",
"<code>[h for h, _ in LADDER if h &lt;= source_height] or [360]</code>; <code>rate = dict(LADDER)</code>; <code>round(mbit / 8 / 1000, 2)</code>."]});
PX("lh16",{hz:[
"Videos are cut into fixed-length segments for transcoding and streaming; the last segment is whatever is left.",
"Walk start times from 0 in steps of seg while below the duration; each segment ends at the smaller of start + seg and the duration.",
"Loop with <code>while start &lt; duration</code>; append <code>(start, round(min(duration, start + seg), 3))</code>; <code>start += seg</code>."]});
PX("lh55",{hz:[
"Player simulation: the first segment is fetched at the lowest bitrate (startup delay); afterwards a low buffer forces the lowest bitrate, otherwise pick the highest within safety × the last measured throughput. Downloads drain the buffer; a shortfall is rebuffering; each finished segment adds seg seconds.",
"Loop over the bandwidth samples with the index. Choose the rate, compute <code>dt = rate * seg / bw</code>; for i = 0 record startup, otherwise drain the buffer or add the shortfall to rebuffering. Then add seg to the buffer and remember bw as the last throughput.",
"State: choices, buffer, rebuffer, startup, last. Return <code>(choices, round(rebuffer, 2), round(startup, 2))</code>."]});
PX("bhld-youtube-1",{hz:[
"A rendition ladder lists the qualities to produce; you never upscale beyond the source, but always produce at least the lowest rung.",
"Filter the rungs by the source height and fall back to the lowest rung when none qualifies.",
"<code>[r for r in RUNGS if r &lt;= source_height] or [240]</code>."]});
PX("bhld-youtube-2",{hz:[
"Splitting a video into segments turns transcoding into many independent jobs, one per segment and rendition, which can run in parallel.",
"The segment count is the ceiling of duration / seg. Generate jobs segment by segment, and within each segment, rendition by rendition from the ladder (highest first).",
"<code>[(video, i, r) for i in range(math.ceil(duration / seg)) for r in ladder(height)]</code>."]});
PX("bhld-youtube-3",{hz:[
"An HLS master playlist lists each rendition with its bandwidth (bits per second) and resolution, followed by the URI of that rendition's own playlist.",
"Start with <code>#EXTM3U</code>; for each height compute the 16:9 width, write the stream-info line with <code>kbps × 1000</code>, then the playlist path.",
"<code>w = h * 16 // 9</code>; build <code>\"#EXT-X-STREAM-INF:BANDWIDTH=\" + ... + \",RESOLUTION=\" + ...</code> and <code>str(h) + \"p/index.m3u8\"</code>."]});
// hld.uber
PX("sd43",{hz:[
"Dispatch keeps a set of available drivers with positions. A ride takes the nearest available driver (straight-line distance, ties by id) and makes them busy; a finished trip makes the driver available at the new position.",
"Process events in order: \"driver\" and \"done\" put the driver into the available dict; \"ride\" picks the minimum by (distance, id), removes it and records the match, or records None when nobody is available.",
"<code>min(available, key=lambda k: (math.hypot(ax - x, ay - y), k))</code>; <code>del available[d]</code>; append <code>(rider, d)</code>."]});
PX("zh20",{hz:[
"Surge pricing compares demand and supply per zone: the ratio of requests to drivers (at least 1 driver to avoid dividing by zero) drives a capped multiplier.",
"For each zone with requests, compute the ratio; up to 1 means no surge, otherwise grow by 0.5 per unit of excess ratio, capped at 3.0, rounded to 1 decimal.",
"<code>ratio = r / max(drivers.get(z, 0), 1)</code>; <code>1.0 if ratio &lt;= 1 else round(min(3.0, 1 + 0.5 * (ratio - 1)), 1)</code>."]});
PX("lh56",{hz:[
"Greedy matching gives each rider in turn the nearest free driver, which can leave later riders far from anyone. Trying every assignment (for small inputs) finds the minimum total distance.",
"Greedy: keep a set of free driver indices, pick the minimum by (distance, index) per rider. Best: loop over <code>permutations(range(len(drivers)), len(riders))</code>, compute each total, keep the first strictly smaller one.",
"Manhattan helper <code>_d</code>; both return <code>(total, {rider_index: driver_index})</code>; for <code>best</code> build the dict with <code>dict(enumerate(perm))</code>."]});
PX("bhld-uber-1",{hz:[
"A grid index buckets a position into a cell by dividing each coordinate by the cell size and rounding down; floor (not int) keeps negative coordinates in the right cell.",
"Divide latitude and longitude by the size and floor each.",
"<code>return math.floor(lat / size), math.floor(lon / size)</code>."]});
PX("bhld-uber-2",{hz:[
"A live grid index maps cells to drivers and drivers to their cell, so an update can remove the driver from the old cell; a nearby search unions the point's cell and its 8 neighbours.",
"<code>update</code> first removes the driver (if known), then adds them to the new cell and records it. <code>remove</code> pops the driver's cell and discards them from it. <code>nearby</code> loops dx and dy over -1, 0, 1.",
"<code>self.cells</code> cell → set, <code>self.where</code> driver → cell; <code>found |= self.cells.get((cx + dx, cy + dy), set())</code>; return sorted."]});
PX("bhld-uber-3",{hz:[
"Grid cells give candidates; the final ranking uses actual distance. To rank, the grid must also remember each driver's exact position.",
"Override <code>update</code> so it also stores the position in <code>self.pos</code>. <code>closest</code> takes the nearby drivers and sorts them by squared distance, then name, keeping k.",
"In <code>__init__</code> call the parent's and set <code>self.pos = {}</code>; in <code>update</code> call <code>super().update(driver, lat, lon)</code> and record the position; sort with <code>key=lambda n: (d2(n), n)</code>."]});
// hld.notification
PX("sd44",{cons:["max_attempts ≥ 1"],hz:[
"Retries with exponential backoff wait base × 2^(attempt − 1) seconds (capped) after each failure; after the last allowed attempt fails, the message goes to the dead-letter queue.",
"For each message, simulate attempts from 1 to max_attempts with a clock starting at 0. A success records (\"sent\", t). A failure on the last attempt records (\"dlq\", t); otherwise advance the clock by the capped backoff.",
"<code>ok = attempt &lt;= len(results) and results[attempt - 1] == \"ok\"</code>; <code>t += min(cap, base * 2 ** (attempt - 1))</code>."]});
PX("zh21",{hz:[
"A digest batches a user's notifications: the first event opens a window, events inside it join, and the digest is sent when the window ends.",
"Keep an open window per user (start, count, first text). An event inside the window increments the count; otherwise close the old window (emit it) and open a new one. At the end emit every open window, then sort by send time and user.",
"<code>open_[user] = [t, 1, text]</code>; join if <code>t &lt; w[0] + window</code>; emit <code>(w[0] + window, user, w[1], w[2])</code>; <code>sorted(out, key=lambda x: (x[0], x[1]))</code>."]});
PX("lh17",{hz:[
"A quiet window is start (inclusive) to end (exclusive); if start &gt; end it crosses midnight, and if they're equal there is no quiet time.",
"Handle the three cases: equal → False; start &lt; end → a simple range check; otherwise the hour is quiet if it's after the start or before the end.",
"<code>start &lt;= hour &lt; end</code> for the normal case; <code>hour &gt;= start or hour &lt; end</code> across midnight."]});
PX("lh57",{hz:[
"Provider failover: each second, waiting messages go to providers in priority order up to each one's capacity, skipping providers that are down; leftovers wait. Delay is send time minus arrival time.",
"Simulate time from the first arrival: add arrivals up to now to the waiting list; if nothing waits, jump to the next arrival. Otherwise give each available provider up to its capacity, record delays and counts, then move to the next second.",
"Keep <code>waiting</code> oldest first; <code>k = min(cap, len(waiting))</code>; <code>delays += [t - s for s in waiting[:k]]</code>; return <code>(counts, max(delays, default=0))</code>."]});
PX("bhld-notification-1",{hz:[
"Templates hold named placeholders like <code>{name}</code>; <code>str.format_map</code> fills them from a dict and raises KeyError for a missing one.",
"Call <code>format_map</code> with the data dict; the error behaviour comes for free.",
"<code>return template.format_map(data)</code>."]});
PX("bhld-notification-2",{hz:[
"Channel preferences are looked up per notification kind with fallbacks (the user's default list, then email), and some kinds, like security notices, override user choices.",
"Fetch the user's dict, take the list for the kind or their default or <code>[\"email\"]</code> (copy it), and append email for security notices if it's missing.",
"<code>chosen = list(p.get(kind, p.get(\"default\", [\"email\"])))</code>; add <code>\"email\"</code> when <code>kind == \"security\"</code>."]});
PX("bhld-notification-3",{hz:[
"Deduplication by time window: a (user, kind) notification is dropped if the same pair was sent less than window seconds earlier.",
"Remember the last kept time per (user, kind). For each event, skip it if it's too close to the last kept one; otherwise keep it and update the time.",
"<code>if key in last and t - last[key] &lt; window: continue</code>; then <code>last[key] = t</code> and append."]});
// hld.crawler
PX("sd45",{hz:[
"A crawler does breadth-first search from the seeds with a seen set, skipping URLs blocked by the host's robots.txt prefixes, and stops after max_pages fetches.",
"Parse the host and path from each URL; filter the seeds; then pop from a deque, record the fetch, and enqueue each unseen, allowed link (marking it seen when queued).",
"Helper <code>allowed(url, disallow)</code> with <code>url.split(\"/\", 3)</code>; <code>deque</code> plus <code>seen</code>; loop <code>while q and len(out) &lt; max_pages</code>."]});
PX("zh22",{hz:[
"URL normalisation maps equivalent URLs to one form: lower-case scheme and host, drop default ports and fragments, \"/\" for an empty path, and remove tracking parameters while sorting the rest.",
"Split with <code>urlsplit</code>, rebuild the host with a non-default port, filter and sort the query pairs from <code>parse_qsl(..., keep_blank_values=True)</code>, and join with <code>urlunsplit</code> and an empty fragment. <code>unique</code> keeps the first occurrence of each normalised URL.",
"<code>DEFAULT = {\"http\": 80, \"https\": 443}</code>; <code>urlencode(sorted(...))</code>; a seen set plus an output list for <code>unique</code>."]});
PX("lh18",{hz:[
"robots.txt matching: among the rules whose prefix matches the path, the longest prefix wins; Allow wins a tie; no match means allowed; an empty prefix matches nothing.",
"Collect (prefix length, is_allow) for the matching non-empty prefixes. If there are none, allow. Otherwise the maximum tuple gives the longest prefix, with Allow (True) beating Disallow (False) on ties.",
"<code>matches = [(len(p), kind == \"Allow\") for kind, p in rules if p and path.startswith(p)]</code>; <code>return max(matches)[1]</code> or True."]});
PX("lh58",{hz:[
"Politeness with several fetchers: each second up to <code>workers</code> URLs start, each the first queued URL whose host is ready (its last fetch started at least delay seconds ago). If nothing is ready, time jumps to the next ready moment.",
"Scan the queue in priority order, starting fetches for ready hosts until the workers are used, updating each host's ready time and removing the URL. Then advance time by one, or jump to the earliest ready time if nothing started.",
"<code>ready.get(host, 0) &lt;= t</code>; <code>ready[host] = t + delay</code>; <code>t = min(ready[h] for h, _ in queue)</code> when no fetch started; finish time is the last start + 1."]});
PX("bhld-crawler-1",{hz:[
"Link extraction finds href values, resolves relative links against the page URL, drops fragments, and keeps only http(s) links, without duplicates.",
"Use a regular expression for <code>href=\"...\"</code>, <code>urljoin(base, href)</code>, then <code>urldefrag</code>; check the scheme and append if not already present.",
"<code>re.findall(r'href=\"([^\"]*)\"', html)</code>; <code>urldefrag(urljoin(base, href))[0]</code>; <code>url.startswith((\"http://\", \"https://\"))</code>."]});
PX("bhld-crawler-2",{hz:[
"A breadth-first frontier tracks each URL's depth; it visits at most max_pages and doesn't expand pages at max_depth. A failed fetch still counts as visited.",
"Queue (url, depth) pairs starting with (start, 0) and a seen set. Pop, record the visit, and if the page exists and depth is below the limit, enqueue its unseen links at depth + 1.",
"<code>deque([(start, 0)])</code>; skip expansion when <code>html is None or depth == max_depth</code>; reuse <code>links(html, url)</code>."]});
PX("bhld-crawler-3",{hz:[
"Content fingerprints detect duplicate pages under different URLs: normalise the text (case, whitespace) and hash it.",
"Fingerprint each page, group URLs by fingerprint, keep groups of two or more, sort each group and then the groups by their first URL.",
"<code>\" \".join(html.lower().split())</code>; <code>hashlib.sha1(...).hexdigest()[:12]</code>; <code>sorted((sorted(g) for g in groups.values() if len(g) &gt; 1), key=lambda g: g[0])</code>."]});
}
