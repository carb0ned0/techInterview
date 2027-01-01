// High-level system design, part 2: exercises xd16 onwards (fill the blanks / fix the bugs) and constraints for some
// of the older problems of the later hld lessons. The hints are in content/hints/.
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

// ---------- constraints for the lessons' older problems ----------
// hld.realtime
PX("sd21",{cons:["0 &lt; arrivals ≤ duration ≤ 10⁵; interval ≥ 1"]});
PX("bhld-realtime-1",{cons:["1 ≤ interval ≤ duration ≤ 10⁵","no message arrives after the last poll"]});
// hld.blob
PX("sd22",{cons:["1 ≤ part_size; 0 ≤ file_size ≤ 10¹²"]});
PX("lh9",{cons:["0 ≤ size ≤ 10¹²; part_size ≥ 1"]});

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

// ---------- constraints for the lessons' older problems, continued ----------
// hld.idgen
PX("sd30",{cons:["0 ≤ n < 2⁶³"]});
PX("bhld-idgen-1",{cons:["0 ≤ n < 2⁶³"]});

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
        items = set(self.feeds.get(user, []))   # a set: a new star's older posts are in both
        for a in self.following.get(user, ()):
            if self.is_celebrity(a):
                items.update(self.posts.get(a, []))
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
        items = set(self.feeds.get(user, []))   # a set: a new star's older posts are in both
        for a in self.following.get(user, ()):
            if self.is_celebrity(a):
                items.update(self.posts.get(a, []))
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
    d.update("d1", 1.291, 103.854)
    d.update("d2", 1.295, 103.861)
    d.update("d3", 1.310, 103.900)
    return d

def rides():
    d = city()
    return [d.request(r, 1.2916, 103.8546) for r in ["r1", "r2", "r3"]]

def moved():
    d = city()
    d.update("d1", 1.5, 104.0)
    return sorted(d.nearby(1.2916, 103.8546)), d.where["d1"]

def again():
    d = city()
    first = d.request("r1", 1.2916, 103.8546)
    d.finish(first)
    return first, d.request("r2", 1.2916, 103.8546), d.reserve("d1", "r3")

def across():
    d = Dispatch()
    d.update("d9", 1.291, 103.8601)
    return d.request("r", 1.291, 103.8599)`,
T:[["(cell(1.2916, 103.8546), cell(-0.005, 0.005))","((129, 10385), (-1, 0))"],["rides()","['d1', 'd2', None]"],["moved()","(['d2'], (150, 10400))"],["again()","('d1', 'd1', False)"],["across()","'d9'"]],
h:["Negative coordinates need rounding down, not towards zero.","Search both directions in both axes.","Reserve only a driver who is still available."],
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

// ---------- constraints for the lessons' older problems, continued ----------
// hld.notification
PX("sd44",{cons:["max_attempts ≥ 1"]});
}
