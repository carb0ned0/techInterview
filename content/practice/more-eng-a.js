// More runnable practice for web development (web.*), cloud (cloud.*) and security (sec.*).

// ---------- web ----------
P({id:"ze1",tp:"net",c:"web.react",t:"Which effects re-run? useEffect dependencies",d:"E",pr:2,p:`Each render lists its effects as <code>(name, deps)</code>, where deps is a list or <code>None</code> (no array: run after every render). Write <code>effects_run(renders)</code> returning, per render, the sorted names of effects that run: on the first render all run; after that an effect runs if deps is None or any dependency changed (compare with <code>is</code>-like identity using <code>==</code> on values here); an empty list runs only on mount.`,
sig:"effects_run(renders)",
T:[["effects_run([[('fetch', ['u1']), ('title', None), ('mount', [])], [('fetch', ['u1']), ('title', None), ('mount', [])], [('fetch', ['u2']), ('title', None), ('mount', [])]])","[['fetch', 'mount', 'title'], ['title'], ['fetch', 'title']]"],["effects_run([])","[]"],["effects_run([[('a', [1, 2])], [('a', [1, 3])]])","[['a'], ['a']]"]],
h:["Remember the previous deps per effect name."],
sol:R`def effects_run(renders):
    prev, out = {}, []
    for i, effects in enumerate(renders):
        ran = []
        for name, deps in effects:
            if i == 0 or deps is None or deps != prev.get(name):
                ran.append(name)
            prev[name] = deps
        out.append(sorted(ran))
    return out`,
why:`Missing or wrong dependency arrays cause the most common React bugs: stale data (deps too small) or infinite fetch loops (deps that change every render, like a new object).`,
w:["Guessing when effects fire.","Compare each effect's deps with the previous render's.",["First render: all","None: every time","Otherwise compare deps"],"An object literal in deps is new every render, so the effect always re-runs."]});

P({id:"ze2",tp:"net",c:"web.ssr",t:"Find a hydration mismatch",d:"M",pr:2,p:`A tree node is <code>(tag, [children])</code> or a text string. Write <code>first_mismatch(server, client, path="")</code> returning the path of the first difference between the server-rendered and client-rendered trees, or None. Paths look like <code>"div/ul/li[1]"</code>: tags separated by "/", with <code>[i]</code> after a child's tag when its parent has more than one child (text nodes use "#text").`,
sig:"first_mismatch(server, client, path='')",
setup:R`SERVER = ("div", [("h1", ["Hello"]), ("ul", [("li", ["a"]), ("li", ["Rendered at 10:00"])])])
CLIENT = ("div", [("h1", ["Hello"]), ("ul", [("li", ["a"]), ("li", ["Rendered at 10:01"])])])`,
T:[["first_mismatch(SERVER, CLIENT)","'div/ul[1]/li[1]/#text'"],["first_mismatch(SERVER, SERVER)","None"],["first_mismatch(('p', ['x']), ('span', ['x']))","'p'"]],
h:["Compare node types and tags, then children counts, then recurse."],
sol:R`def label(node):
    return "#text" if isinstance(node, str) else node[0]

def first_mismatch(server, client, path=""):
    here = path or label(server)
    if isinstance(server, str) or isinstance(client, str):
        return None if server == client else here
    if server[0] != client[0] or len(server[1]) != len(client[1]):
        return here
    many = len(server[1]) > 1
    for i, (a, b) in enumerate(zip(server[1], client[1])):
        sub = here + "/" + label(a) + (f"[{i}]" if many else "")
        r = first_mismatch(a, b, sub)
        if r:
            return r
    return None`,
why:`Hydration attaches React to server HTML and assumes it matches. Timestamps, random ids or browser-only values render differently on the client and cause warnings or broken UI.`,
w:["Ignoring hydration warnings.","Walk both trees in step and report where they first differ.",["Compare text","Compare tags and child counts","Recurse with a path"],"Times and random values are the usual culprits: render them after hydration."]});

P({id:"ze3",tp:"net",c:"web.auth",t:"Sessions with idle and absolute timeouts",d:"M",pr:2,p:`Write <code>Sessions(idle, absolute)</code> with <code>login(user, t)</code> returning a session id (<code>"s1"</code>, <code>"s2"</code>, …), <code>check(sid, t)</code> returning the user if the session is valid and refreshing its idle timer, or None (and deleting it) if <code>t − last_seen &gt; idle</code> or <code>t − created &gt; absolute</code> or it doesn't exist, and <code>logout(sid)</code>.`,
sig:"Sessions",st:R`class Sessions:
    pass`,
setup:R`def demo():
    s = Sessions(idle=30, absolute=100)
    a = s.login("ana", 0)
    out = [s.check(a, 20), s.check(a, 45), s.check(a, 76), s.check(a, 99)]
    b = s.login("bo", 100)
    out += [s.check(b, 110), s.check(b, 135), s.check(b, 160), s.check(b, 190), s.check(b, 201), s.check(b, 202)]
    c = s.login("cy", 210)
    s.logout(c)
    out.append(s.check(c, 211))
    return out`,
T:[["demo()","['ana', 'ana', None, None, 'bo', 'bo', 'bo', 'bo', None, None, None]"],["Sessions(1, 1).check('nope', 0)","None"],["Sessions(5, 50).login('x', 0)","'s1'"]],
h:["Store sid → [user, created, last_seen]."],
sol:R`class Sessions:
    def __init__(self, idle, absolute):
        self.idle, self.absolute, self.s, self.n = idle, absolute, {}, 0
    def login(self, user, t):
        self.n += 1
        sid = f"s{self.n}"
        self.s[sid] = [user, t, t]
        return sid
    def check(self, sid, t):
        rec = self.s.get(sid)
        if not rec:
            return None
        user, created, last = rec
        if t - last > self.idle or t - created > self.absolute:
            del self.s[sid]
            return None
        rec[2] = t
        return user
    def logout(self, sid):
        self.s.pop(sid, None)`,
why:`An idle timeout limits the damage of an unattended laptop; an absolute timeout limits how long a stolen session cookie stays useful, even if it's used constantly.`,
w:["Sessions that never expire.","Track creation and last activity; enforce both limits on every request.",["Create with timestamps","Check both timeouts","Refresh last_seen","Delete expired sessions"],"A session in constant use still dies at the absolute limit."]});

P({id:"ze4",tp:"net",c:"web.oauth",t:"Validate the OAuth callback",d:"M",pr:2,p:`Write <code>OAuthServer(clients)</code> where clients maps client_id → list of registered redirect URIs. <code>authorize(client_id, redirect_uri, t)</code> returns a code (<code>"c1"</code>, …) or raises <code>ValueError("bad redirect")</code> unless the URI exactly matches a registered one. <code>exchange(client_id, code, redirect_uri, t)</code> returns <code>"token"</code> if the code exists, belongs to this client, uses the same redirect URI, is less than 600 seconds old and hasn't been used; otherwise <code>"invalid_grant"</code>. A reused code is rejected.`,
sig:"OAuthServer",st:R`class OAuthServer:
    pass`,
setup:R`def demo():
    s = OAuthServer({"app": ["https://app.example/cb"]})
    out = []
    try:
        s.authorize("app", "https://evil.example/cb", 0)
    except ValueError as e:
        out.append(str(e))
    c = s.authorize("app", "https://app.example/cb", 0)
    out.append(s.exchange("app", c, "https://app.example/cb/", 5))
    out.append(s.exchange("other", c, "https://app.example/cb", 5))
    out.append(s.exchange("app", c, "https://app.example/cb", 5))
    out.append(s.exchange("app", c, "https://app.example/cb", 6))
    c2 = s.authorize("app", "https://app.example/cb", 0)
    out.append(s.exchange("app", c2, "https://app.example/cb", 600))
    return out`,
T:[["demo()","['bad redirect', 'invalid_grant', 'invalid_grant', 'token', 'invalid_grant', 'invalid_grant']"],["OAuthServer({'a': ['x']}).authorize('a', 'x', 0)","'c1'"],["OAuthServer({'a': ['x']}).exchange('a', 'c9', 'x', 0)","'invalid_grant'"]],
h:["Store code → [client, uri, issued_at, used]."],
sol:R`class OAuthServer:
    def __init__(self, clients):
        self.clients, self.codes, self.n = clients, {}, 0
    def authorize(self, client_id, redirect_uri, t):
        if redirect_uri not in self.clients.get(client_id, []):
            raise ValueError("bad redirect")
        self.n += 1
        code = f"c{self.n}"
        self.codes[code] = [client_id, redirect_uri, t, False]
        return code
    def exchange(self, client_id, code, redirect_uri, t):
        rec = self.codes.get(code)
        if not rec or rec[3] or rec[0] != client_id or rec[1] != redirect_uri or t - rec[2] >= 600:
            return "invalid_grant"
        rec[3] = True
        return "token"`,
why:`Exact redirect-URI matching stops attackers from sending authorization codes to their own site, and single-use, short-lived codes limit what a leaked code is worth.`,
w:["Prefix-matching redirect URIs.","Exact matching, binding codes to client and URI, short expiry, one use.",["Check the redirect at authorize","Store code details","Validate every field at exchange","Mark used"],"A trailing slash is a different URI: exact means exact."]});

P({id:"ze5",tp:"net",c:"web.cors",t:"Answer a CORS preflight",d:"M",pr:2,p:`Write <code>preflight(config, origin, method, headers)</code>. config has <code>origins</code> (list, or ["*"]), <code>methods</code>, <code>headers</code> (allowed request headers, lowercase), <code>credentials</code> (bool) and <code>max_age</code>. If the origin, method and every requested header (case-insensitive) are allowed, return a dict of response headers: <code>Access-Control-Allow-Origin</code> (the origin itself, or "*" only when origins is ["*"] and credentials is False), <code>-Allow-Methods</code> and <code>-Allow-Headers</code> (comma+space joined, as configured), <code>-Max-Age</code> (string), <code>-Allow-Credentials: "true"</code> if enabled, and <code>Vary: "Origin"</code> when the origin is echoed. Otherwise return {}.`,
sig:"preflight(config, origin, method, headers)",
setup:R`CFG = {"origins": ["https://app.example"], "methods": ["GET", "POST", "PUT"], "headers": ["content-type", "authorization"], "credentials": True, "max_age": 600}
OPEN = {"origins": ["*"], "methods": ["GET"], "headers": [], "credentials": False, "max_age": 60}`,
T:[["preflight(CFG, 'https://app.example', 'PUT', ['Content-Type', 'Authorization'])","{'Access-Control-Allow-Origin': 'https://app.example', 'Vary': 'Origin', 'Access-Control-Allow-Methods': 'GET, POST, PUT', 'Access-Control-Allow-Headers': 'content-type, authorization', 'Access-Control-Max-Age': '600', 'Access-Control-Allow-Credentials': 'true'}"],["[preflight(CFG, 'https://evil.example', 'GET', []), preflight(CFG, 'https://app.example', 'DELETE', []), preflight(CFG, 'https://app.example', 'GET', ['X-Debug'])]","[{}, {}, {}]"],["preflight(OPEN, 'https://any.site', 'GET', [])","{'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET', 'Access-Control-Allow-Headers': '', 'Access-Control-Max-Age': '60'}"]],
h:["'*' can't be used with credentials: echo the origin and add Vary: Origin."],
sol:R`def preflight(config, origin, method, headers):
    wildcard = config["origins"] == ["*"]
    if not wildcard and origin not in config["origins"]:
        return {}
    if method not in config["methods"]:
        return {}
    if any(h.lower() not in config["headers"] for h in headers):
        return {}
    out = {}
    if wildcard and not config["credentials"]:
        out["Access-Control-Allow-Origin"] = "*"
    else:
        out["Access-Control-Allow-Origin"] = origin
        out["Vary"] = "Origin"
    out["Access-Control-Allow-Methods"] = ", ".join(config["methods"])
    out["Access-Control-Allow-Headers"] = ", ".join(config["headers"])
    out["Access-Control-Max-Age"] = str(config["max_age"])
    if config["credentials"]:
        out["Access-Control-Allow-Credentials"] = "true"
    return out`,
why:`Before a cross-origin request with custom headers or methods, the browser asks with OPTIONS. Getting these headers wrong produces the infamous CORS errors; echoing any origin with credentials is a security hole.`,
w:["Access-Control-Allow-Origin: * everywhere.","Check origin, method and headers against config, then build the headers.",["Origin allowed?","Method allowed?","Headers allowed (case-insensitive)?","Build the response headers"],"Vary: Origin stops caches from serving one origin's answer to another."]});

P({id:"ze6",tp:"net",c:"web.websockets",t:"Reconnect with backoff and detect dead connections",d:"M",pr:2,p:`Write <code>backoff(attempts, base=1, cap=30, jitter=None)</code> returning the delays before each reconnect attempt: <code>min(cap, base · 2^i)</code>, multiplied by <code>jitter[i]</code> (between 0 and 1, "full jitter") when a list is given, rounded to 2. Write <code>dead(pongs, now, interval=10, misses=2)</code>: given the times of received pongs, return True if more than <code>interval · misses</code> seconds passed since the last pong (or since time 0 if none).`,
sig:"backoff(attempts, base=1, cap=30, jitter=None)",st:R`def backoff(attempts, base=1, cap=30, jitter=None):
    pass

def dead(pongs, now, interval=10, misses=2):
    pass`,
T:[["backoff(7)","[1, 2, 4, 8, 16, 30, 30]"],["backoff(4, jitter=[0.5, 0.1, 0.9, 0.25])","[0.5, 0.2, 3.6, 2.0]"],["[dead([5, 15, 25], 40), dead([5, 15, 25], 50), dead([], 21)]","[False, True, True]"]],
h:["2 ** i grows fast; cap it before multiplying by jitter."],
sol:R`def backoff(attempts, base=1, cap=30, jitter=None):
    out = []
    for i in range(attempts):
        d = min(cap, base * 2 ** i)
        if jitter:
            d *= jitter[i]
        out.append(round(d, 2))
    return out

def dead(pongs, now, interval=10, misses=2):
    last = max(pongs) if pongs else 0
    return now - last > interval * misses`,
why:`When a server restarts, thousands of clients reconnect at once. Exponential backoff with jitter spreads them out; heartbeats detect connections that died silently (phones changing networks).`,
w:["Reconnecting immediately in a loop.","Exponential delays with a cap and randomness; ping/pong to detect silent failure.",["Double the delay each attempt","Cap it","Apply jitter","Declare dead after missed pongs"],"Without jitter every client retries at the same instants."]});

P({id:"ze7",tp:"net",c:"web.typescript",t:"Generate a TypeScript interface from JSON",d:"M",pr:2,p:`Write <code>to_ts(name, sample)</code> returning TypeScript source for <code>interface Name { ... }</code> from a JSON-like dict: str → string, bool → boolean, int/float → number, None → null, lists → <code>T[]</code> from the first element (<code>unknown[]</code> if empty), nested dicts → inline object types <code>{ a: number; b: string }</code>. One field per line, indented 2 spaces, as <code>  key: type;</code>, keys in input order.`,
sig:"to_ts(name, sample)",
T:[["to_ts('User', {'id': 1, 'name': 'Ana', 'admin': False, 'tags': ['a'], 'manager': None})","'interface User {\\n  id: number;\\n  name: string;\\n  admin: boolean;\\n  tags: string[];\\n  manager: null;\\n}'"],["to_ts('Order', {'items': [{'sku': 'x', 'qty': 2}], 'meta': {'source': 'web'}, 'notes': []})","'interface Order {\\n  items: { sku: string; qty: number }[];\\n  meta: { source: string };\\n  notes: unknown[];\\n}'"],["to_ts('Empty', {})","'interface Empty {\\n}'"]],
h:["Write ts_type(value) recursively; check bool before int."],
sol:R`def ts_type(v):
    if isinstance(v, bool):
        return "boolean"
    if isinstance(v, (int, float)):
        return "number"
    if isinstance(v, str):
        return "string"
    if v is None:
        return "null"
    if isinstance(v, list):
        return (ts_type(v[0]) if v else "unknown") + "[]"
    return "{ " + "; ".join(f"{k}: {ts_type(x)}" for k, x in v.items()) + " }"

def to_ts(name, sample):
    lines = [f"  {k}: {ts_type(v)};" for k, v in sample.items()]
    return "\n".join([f"interface {name} {{"] + lines + ["}"])`,
why:`TypeScript's types describe the shape of data. Generating them from real API responses (and checking them at the boundary) catches misspelt fields at compile time instead of in production.`,
w:["Typing everything as any.","Map each JSON value to a TypeScript type, recursing into lists and objects.",["Primitives","null","Arrays from the first element","Nested objects inline"],"bool is an int in Python: test it first."]});

// ---------- cloud ----------
P({id:"ze8",tp:"eng",c:"cloud.intro",t:"Choose regions for latency and data residency",d:"M",pr:2,p:`Write <code>best_region(latency, users, allowed)</code>. <code>latency[region][country]</code> is ms; <code>users</code> maps country → share of traffic; <code>allowed</code> is the set of regions permitted by data-residency rules. Return the allowed region with the lowest traffic-weighted average latency (ties alphabetical) and that latency rounded to 1. Write <code>best_pair(latency, users, allowed)</code>: with two regions, each country uses its closer one; return the best sorted pair and its weighted latency.`,
sig:"best_region(latency, users, allowed)",st:R`def best_region(latency, users, allowed):
    pass

def best_pair(latency, users, allowed):
    pass`,
setup:R`LAT = {"us-east": {"US": 20, "DE": 90, "IN": 200}, "eu-west": {"US": 80, "DE": 20, "IN": 140}, "ap-south": {"US": 210, "DE": 130, "IN": 15}}
USERS = {"US": 0.5, "DE": 0.3, "IN": 0.2}`,
T:[["best_region(LAT, USERS, set(LAT))","('eu-west', 74.0)"],["best_region(LAT, USERS, {'us-east', 'ap-south'})","('us-east', 77.0)"],["best_pair(LAT, USERS, set(LAT))","(('ap-south', 'us-east'), 40.0)"]],
h:["Weighted latency = Σ share × latency; for pairs, use min over the two regions per country."],
sol:R`from itertools import combinations

def best_region(latency, users, allowed):
    score = {r: sum(s * latency[r][c] for c, s in users.items()) for r in allowed}
    r = min(score, key=lambda r: (score[r], r))
    return r, round(score[r], 1)

def best_pair(latency, users, allowed):
    best = None
    for a, b in combinations(sorted(allowed), 2):
        s = sum(sh * min(latency[a][c], latency[b][c]) for c, sh in users.items())
        if best is None or s < best[1]:
            best = ((a, b), s)
    return best[0], round(best[1], 1)`,
why:`Region choice trades latency, cost and legal constraints (GDPR, data residency). A second region near your other big user base often cuts latency more than any code optimisation.`,
w:["Picking the region closest to the office.","Weight latency by where traffic comes from, within allowed regions.",["Weighted sum per region","Filter by residency","For pairs, each country uses the nearer region"],"Residency rules can exclude the latency-optimal region."]});

P({id:"ze9",tp:"eng",c:"cloud.aws",t:"Presigned URLs: sign, verify, expire",d:"M",pr:2,p:`Write <code>presign(secret, method, path, expires_at)</code> returning <code>"{path}?expires={expires_at}&amp;sig={hex}"</code> where hex is HMAC-SHA256 (key = secret) over <code>"{method}\\n{path}\\n{expires_at}"</code>. Write <code>verify(secret, method, url, now)</code> returning "ok", "expired" (now &gt; expires) or "bad signature" (compare with <code>hmac.compare_digest</code>; check the signature first). A url whose <code>expires</code> or <code>sig</code> is missing or was changed has a bad signature.`,
sig:"presign(secret, method, path, expires_at)",st:R`def presign(secret, method, path, expires_at):
    pass

def verify(secret, method, url, now):
    pass`,
setup:R`K = b"s3cr3t"
URL = None
def url():
    return presign(K, "GET", "/bucket/report.pdf", 1000)`,
T:[["url()[:46]","'/bucket/report.pdf?expires=1000&sig=53c5ea92f2'"],["[verify(K, 'GET', url(), 999), verify(K, 'GET', url(), 1001), verify(K, 'PUT', url(), 999), verify(b'other', 'GET', url(), 999)]","['ok', 'expired', 'bad signature', 'bad signature']"],["verify(K, 'GET', url().replace('expires=1000', 'expires=9999'), 999)","'bad signature'"]],
h:["Split url on '?', parse the query with urllib.parse.parse_qs."],
sol:R`import hashlib
import hmac
from urllib.parse import parse_qs

def _sig(secret, method, path, expires_at):
    msg = f"{method}\n{path}\n{expires_at}".encode()
    return hmac.new(secret, msg, hashlib.sha256).hexdigest()

def presign(secret, method, path, expires_at):
    return f"{path}?expires={expires_at}&sig={_sig(secret, method, path, expires_at)}"

def verify(secret, method, url, now):
    path, _, query = url.partition("?")
    q = parse_qs(query)
    exp, sig = q.get("expires", [""])[0], q.get("sig", [""])[0]      # still text: anybody can write anything here
    if not hmac.compare_digest(sig.encode(), _sig(secret, method, path, exp).encode()):
        return "bad signature"
    return "expired" if now > int(exp) else "ok"`,
why:`Presigned URLs let a browser upload or download directly from object storage without your servers in the path and without sharing credentials. Changing any signed field (path, method, expiry) breaks the signature.`,
w:["Making the bucket public.","Sign the method, path and expiry; the server recomputes and compares.",["Build the message","HMAC it","Verify in constant time","Then check expiry"],"Plain == on signatures can leak timing information."]});

P({id:"ze10",tp:"eng",c:"cloud.vm",t:"Live migration: how many pre-copy rounds?",d:"M",pr:2,p:`Live migration copies a VM's memory while it keeps running; pages dirtied meanwhile are copied again. Write <code>precopy(mem_mb, bw_mbps, dirty_mbps, stop_mb=50, max_rounds=30)</code>: round 1 copies all memory; each next round copies what was dirtied during the previous round (<code>dirty_mbps × previous round time</code>, but never more than mem_mb). Stop when the next round would be ≤ stop_mb (then the VM pauses for a final copy) or after max_rounds. Return <code>(rounds, downtime_ms, total_seconds)</code> where downtime is the final copy time (rounded to 1) and total includes it (rounded to 2). Bandwidths are MB/s.`,
sig:"precopy(mem_mb, bw_mbps, dirty_mbps, stop_mb=50, max_rounds=30)",
T:[["precopy(8192, 1000, 200)","(4, 13.1, 10.24)"],["precopy(4096, 1000, 1200)","(30, 4096.0, 126.98)"],["precopy(40, 1000, 10)","(1, 0.4, 0.04)"]],
h:["Loop: time = to_copy / bw; next = min(mem, dirty × time)."],
sol:R`def precopy(mem_mb, bw_mbps, dirty_mbps, stop_mb=50, max_rounds=30):
    to_copy, total, rounds = mem_mb, 0.0, 0
    while True:
        t = to_copy / bw_mbps
        total += t
        rounds += 1
        nxt = min(mem_mb, dirty_mbps * t)
        if nxt <= stop_mb or rounds >= max_rounds:
            break
        to_copy = nxt
    final = nxt / bw_mbps
    return rounds, round(final * 1000, 1), round(total + final, 2)`,
why:`Clouds move VMs between hosts for maintenance without you noticing. It converges only if the network is faster than the VM dirties memory; otherwise the pause grows, which is why write-heavy VMs migrate badly.`,
w:["Stopping the VM and copying everything.","Copy while running, re-copy dirty pages until the remainder is small.",["Round 1: all memory","Next: pages dirtied meanwhile","Stop below a threshold","Final pause copies the rest"],"If dirty rate ≥ bandwidth it never converges: cap the rounds."]});

P({id:"ze11",tp:"eng",c:"cloud.docker",t:"Lint a Dockerfile",d:"M",pr:2,p:`Write <code>lint(dockerfile)</code> returning a sorted list of <code>(line_number, code)</code> warnings: "latest-tag" (FROM image with no tag or :latest), "apt-no-clean" (a RUN with apt-get install but without <code>rm -rf /var/lib/apt/lists</code> in the same RUN), "copy-before-deps" (a <code>COPY . </code> line before a RUN that runs pip install or npm install/ci, reported on the line of that RUN), "add-instead-of-copy" (ADD of something that isn't a URL or .tar archive), and "runs-as-root" reported on line 0 if there's no USER instruction. Instructions are case-insensitive; line numbers start at 1.`,
sig:"lint(dockerfile)",
setup:R`BAD = """FROM python
ADD . /app
COPY . /app
RUN apt-get update && apt-get install -y gcc
RUN pip install -r /app/requirements.txt
CMD ["python", "/app/main.py"]"""
GOOD = """FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*
COPY . .
USER app
CMD ["python", "main.py"]"""`,
T:[["lint(BAD)","[(0, 'runs-as-root'), (1, 'latest-tag'), (2, 'add-instead-of-copy'), (4, 'apt-no-clean'), (5, 'copy-before-deps')]"],["lint(GOOD)","[]"],["lint('from ubuntu:latest\\nuser nobody')","[(1, 'latest-tag')]"]],
h:["Split lines, split each into instruction and arguments, track whether 'COPY .' has been seen."],
sol:R`def lint(dockerfile):
    warns, copied_all, has_user = [], False, False
    for n, line in enumerate(dockerfile.splitlines(), 1):
        parts = line.strip().split(None, 1)
        if not parts:
            continue
        ins, args = parts[0].upper(), (parts[1] if len(parts) > 1 else "")
        if ins == "FROM":
            image = args.split()[0]
            name = image.split("/")[-1]
            if ":" not in name or name.endswith(":latest"):
                warns.append((n, "latest-tag"))
        elif ins == "ADD":
            src = args.split()[0]
            if not (src.startswith("http") or ".tar" in src):
                warns.append((n, "add-instead-of-copy"))
        elif ins == "COPY" and args.split()[0] == ".":
            copied_all = True
        elif ins == "RUN":
            if "apt-get install" in args and "rm -rf /var/lib/apt/lists" not in args:
                warns.append((n, "apt-no-clean"))
            if copied_all and any(k in args for k in ("pip install", "npm install", "npm ci")):
                warns.append((n, "copy-before-deps"))
        elif ins == "USER":
            has_user = True
    if not has_user:
        warns.append((0, "runs-as-root"))
    return sorted(warns)`,
why:`Each of these is a real cost: unpinned images break builds, copying all code before installing dependencies busts the layer cache on every change, apt lists bloat images, and root containers widen the blast radius of a compromise.`,
w:["Reviewing Dockerfiles by eye every time.","Check each instruction against simple rules.",["Parse instruction and arguments","Apply rules per instruction","Track ordering state","Report missing USER"],"Order matters: COPY . after installing dependencies keeps the cache."]});

P({id:"ze12",tp:"eng",c:"cloud.serverless",t:"Concurrency limits with Little's law",d:"E",pr:2,p:`By Little's law, concurrent executions ≈ requests per second × average duration. Write <code>concurrency(rps, duration_ms)</code> (rounded up), and <code>throttled(rps, duration_ms, limit)</code> returning the fraction of requests rejected in steady state if concurrency is capped at <code>limit</code>: <code>max(0, 1 − limit / needed)</code> rounded to 3. Here <code>needed</code> is the exact number, not the one rounded up.`,
sig:"concurrency(rps, duration_ms)",st:R`def concurrency(rps, duration_ms):
    pass

def throttled(rps, duration_ms, limit):
    pass`,
T:[["[concurrency(500, 200), concurrency(50, 1500), concurrency(3, 10)]","[100, 75, 1]"],["throttled(2000, 800, 1000)","0.375"],["throttled(100, 100, 1000)","0"]],
h:["needed = rps × duration in seconds."],
sol:R`import math

def concurrency(rps, duration_ms):
    return math.ceil(rps * duration_ms / 1000)

def throttled(rps, duration_ms, limit):
    needed = rps * duration_ms / 1000
    return round(max(0, 1 - limit / needed), 3)`,
why:`Serverless scales per request, but accounts have concurrency limits. A slow downstream call doubles duration and doubles concurrency at the same traffic, which is how one slow database throttles a whole function.`,
w:["Counting requests per second only.","Concurrency = rate × duration.",["Convert ms to s","Multiply","Compare with the limit"],"Faster functions need less concurrency for the same traffic."]});

P({id:"ze13",tp:"eng",c:"cloud.cicd",t:"Pipeline critical path",d:"M",pr:2,p:`Jobs are a dict name → <code>(minutes, [needs])</code>. With unlimited runners every job starts as soon as all its needs finish. Write <code>critical_path(jobs)</code> returning <code>(total_minutes, path)</code> where path is the chain of jobs that determines the total (from first to last; when two needs, or two last jobs, finish at the same time pick the alphabetically first).`,
sig:"critical_path(jobs)",
setup:R`JOBS = {"lint": (2, []), "build": (6, []), "unit": (5, ["build"]), "e2e": (12, ["build"]), "image": (3, ["build"]),
        "deploy-staging": (4, ["unit", "e2e", "image", "lint"]), "smoke": (2, ["deploy-staging"])}`,
T:[["critical_path(JOBS)","(24, ['build', 'e2e', 'deploy-staging', 'smoke'])"],["critical_path({'a': (3, [])})","(3, ['a'])"],["critical_path({'a': (1, []), 'b': (1, []), 'c': (1, ['a', 'b'])})","(2, ['a', 'c'])"]],
h:["finish(j) = minutes(j) + max(finish(n) for n in needs); memoise and remember which need was the max."],
sol:R`def critical_path(jobs):
    finish, prev = {}, {}
    def f(j):
        if j not in finish:
            mins, needs = jobs[j]
            best = None
            for n in sorted(needs):
                if best is None or f(n) > f(best):
                    best = n
            prev[j] = best
            finish[j] = mins + (f(best) if best else 0)
        return finish[j]
    last = min(jobs, key=lambda j: (-f(j), j))
    path = []
    while last:
        path.append(last)
        last = prev[last]
    return finish[path[0]], path[::-1]`,
why:`Only the critical path decides how long CI takes. Speeding up anything else (here, lint) changes nothing; splitting or caching the e2e job does.`,
w:["Optimising the job you happen to be looking at.","Compute earliest finish times and follow the longest chain back.",["Finish = own time + latest need","Memoise","Track the latest need","Walk back from the last job"],"Total time isn't the sum of all jobs: parallel ones overlap."]});

P({id:"ze14",tp:"eng",c:"cloud.terraform",t:"Create and destroy order from resource references",d:"M",pr:2,p:`Resources are a dict address → attributes, where an attribute value can reference another resource by containing its address followed by a dot, e.g. <code>"aws_vpc.main.id"</code>. Write <code>create_order(resources)</code> returning addresses in an order where every resource comes after those it references (ties alphabetical, like Kahn's algorithm with a sorted queue), and <code>destroy_order(resources)</code> (the reverse).`,
sig:"create_order(resources)",st:R`def create_order(resources):
    pass

def destroy_order(resources):
    pass`,
setup:R`RES = {
    "aws_instance.web": {"subnet_id": "aws_subnet.a.id", "sg": "aws_security_group.web.id"},
    "aws_subnet.a": {"vpc_id": "aws_vpc.main.id", "cidr": "10.0.1.0/24"},
    "aws_security_group.web": {"vpc_id": "aws_vpc.main.id"},
    "aws_vpc.main": {"cidr": "10.0.0.0/16"},
    "aws_eip.web": {"instance": "aws_instance.web.id"},
}`,
T:[["create_order(RES)","['aws_vpc.main', 'aws_security_group.web', 'aws_subnet.a', 'aws_instance.web', 'aws_eip.web']"],["destroy_order(RES)","['aws_eip.web', 'aws_instance.web', 'aws_subnet.a', 'aws_security_group.web', 'aws_vpc.main']"],["create_order({'x.a': {}})","['x.a']"]],
h:["A resource depends on r if some attribute string starts with r + '.'."],
sol:R`def deps(resources):
    out = {}
    for addr, attrs in resources.items():
        out[addr] = {r for r in resources if r != addr and any(isinstance(v, str) and v.startswith(r + ".") for v in attrs.values())}
    return out

def create_order(resources):
    need = deps(resources)
    done, order = set(), []
    while len(order) < len(resources):
        ready = sorted(r for r in resources if r not in done and need[r] <= done)
        r = ready[0]
        order.append(r)
        done.add(r)
    return order

def destroy_order(resources):
    return create_order(resources)[::-1]`,
why:`Terraform builds a graph from references and walks it: a subnet before the instance in it, and the reverse when destroying. Hidden dependencies (not expressed as references) are what make applies fail.`,
w:["Applying resources in file order.","Derive dependencies from references and sort topologically.",["Find references","Repeatedly create a resource whose deps exist","Reverse for destroy"],"A plain string like a CIDR isn't a reference."]});

P({id:"ze15",tp:"eng",c:"cloud.gitops",t:"Promote an image through environments",d:"M",pr:2,p:`Environments are ordered dev → staging → prod, each running an image tag like "1.4.2". Write <code>promote(state, env, tag)</code> returning the new state dict or raising <code>ValueError</code> with a reason: "unknown env"; "not in previous env" (for staging and prod the tag must currently run in the previous environment; dev accepts anything); "downgrade" (the new semver must be greater than what's running there, unless the env is dev).`,
sig:"promote(state, env, tag)",
setup:R`STATE = {"dev": "1.5.0", "staging": "1.4.2", "prod": "1.4.0"}
def why(env, tag):
    try:
        promote(STATE, env, tag)
        return "ok"
    except ValueError as e:
        return str(e)`,
T:[["promote(STATE, 'prod', '1.4.2')","{'dev': '1.5.0', 'staging': '1.4.2', 'prod': '1.4.2'}"],["[why('prod', '1.5.0'), why('staging', '1.5.0'), why('dev', '0.1.0'), why('qa', '1.0.0')]","['not in previous env', 'ok', 'ok', 'unknown env']"],["why('staging', '1.4.2')","'not in previous env'"]],
h:["Compare versions as tuples of ints."],
sol:R`ORDER = ["dev", "staging", "prod"]

def v(tag):
    return tuple(int(x) for x in tag.split("."))

def promote(state, env, tag):
    if env not in ORDER:
        raise ValueError("unknown env")
    i = ORDER.index(env)
    if i > 0 and state.get(ORDER[i - 1]) != tag:
        raise ValueError("not in previous env")
    if i > 0 and env in state and v(tag) <= v(state[env]):
        raise ValueError("downgrade")
    return dict(state, **{env: tag})`,
why:`In GitOps, promotion is a commit that changes a tag in the next environment's config. Encoding the rules (only promote what passed the previous stage, never silently downgrade) in code beats remembering them.`,
w:["Editing prod's tag by hand.","Check the previous environment and the version order before changing state.",["Validate env","Require the tag in the previous env","Forbid downgrades","Return a new state"],"Re-promoting the same version counts as a downgrade here (no change)."]});

P({id:"ze16",tp:"eng",c:"cloud.observability",t:"Parse Prometheus metrics and compute a rate",d:"M",pr:2,p:`Write <code>parse(text)</code> for the Prometheus text format: skip lines starting with "#", parse <code>name{label="v",…} value</code> or <code>name value</code>; return a dict keyed by <code>(name, ((label, value), …sorted))</code> → float. Write <code>rate(a, b, seconds, name)</code> returning, per label set of that metric, the per-second increase between scrapes a and b (rounded to 2); if a counter went down (reset), use b's value as the increase.`,
sig:"parse(text)",st:R`def parse(text):
    pass

def rate(a, b, seconds, name):
    pass`,
setup:R`S1 = """# HELP http_requests_total Requests
# TYPE http_requests_total counter
http_requests_total{code="200",method="get"} 1000
http_requests_total{code="500",method="get"} 10
process_open_fds 42"""
S2 = """http_requests_total{method="get",code="200"} 1600
http_requests_total{code="500",method="get"} 4
process_open_fds 40"""`,
T:[["parse(S1)[('process_open_fds', ())]","42.0"],["rate(parse(S1), parse(S2), 60, 'http_requests_total')","{(('code', '200'), ('method', 'get')): 10.0, (('code', '500'), ('method', 'get')): 0.07}"],["len(parse(S1))","3"]],
h:["re.match(r'(\\w+)(?:\\{(.*)\\})?\\s+(\\S+)', line); labels with re.findall(r'(\\w+)=\"([^\"]*)\"', ...)."],
sol:R`import re

def parse(text):
    out = {}
    for line in text.splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        m = re.match(r"(\w+)(?:\{(.*)\})?\s+(\S+)", line)
        labels = tuple(sorted(re.findall(r'(\w+)="([^"]*)"', m.group(2) or "")))
        out[(m.group(1), labels)] = float(m.group(3))
    return out

def rate(a, b, seconds, name):
    res = {}
    for (n, labels), v in b.items():
        if n != name:
            continue
        old = a.get((n, labels), 0.0)
        inc = v - old if v >= old else v
        res[labels] = round(inc / seconds, 2)
    return res`,
why:`Counters only go up, so dashboards show rate() rather than raw values; a process restart resets the counter, which rate() must treat as a reset, not a huge negative spike.`,
w:["Graphing raw counters.","Parse samples by name and labels, then divide the increase by the interval.",["Skip comments","Parse name, labels, value","Normalise label order","Handle counter resets"],"Label order differs between scrapes: sort labels to build the key."]});

P({id:"ze17",tp:"eng",c:"cloud.sre",t:"Incident metrics: MTTD, MTTR and the worst offender",d:"E",pr:2,p:`Incidents are dicts with <code>service</code>, <code>start</code>, <code>detected</code>, <code>resolved</code> (minutes). Write <code>metrics(incidents)</code> returning <code>{"mttd": …, "mttr": …, "worst": service}</code>: MTTD = mean(detected − start), MTTR = mean(resolved − start), both rounded to 1; worst = the service with the most total downtime (resolved − start), ties alphabetical. Return None for an empty list.`,
sig:"metrics(incidents)",
setup:R`INC = [{"service": "api", "start": 0, "detected": 5, "resolved": 45}, {"service": "db", "start": 100, "detected": 130, "resolved": 160},
       {"service": "api", "start": 300, "detected": 302, "resolved": 312}, {"service": "web", "start": 500, "detected": 501, "resolved": 503}]`,
T:[["metrics(INC)","{'mttd': 9.5, 'mttr': 30.0, 'worst': 'db'}"],["metrics([])","None"],["metrics(INC[3:])","{'mttd': 1.0, 'mttr': 3.0, 'worst': 'web'}"]],
h:["Sum downtime per service in a dict."],
sol:R`def metrics(incidents):
    if not incidents:
        return None
    n = len(incidents)
    down = {}
    for i in incidents:
        down[i["service"]] = down.get(i["service"], 0) + i["resolved"] - i["start"]
    return {
        "mttd": round(sum(i["detected"] - i["start"] for i in incidents) / n, 1),
        "mttr": round(sum(i["resolved"] - i["start"] for i in incidents) / n, 1),
        "worst": min(down, key=lambda s: (-down[s], s)),
    }`,
why:`Detection time is often a big share of an outage: the db incident took 30 minutes just to notice. Better alerting shortens MTTD; runbooks and rollbacks shorten MTTR.`,
w:["Counting incidents only.","Measure detection and recovery separately and find where downtime concentrates.",["Mean detection delay","Mean time to resolve","Downtime per service"],"MTTR here is from start, not from detection."]});

P({id:"ze18",tp:"eng",c:"cloud.vpc",t:"Stateful security groups vs stateless network ACLs",d:"M",pr:2,p:`A flow is a request from a client port to a server port and its reply in the other direction. Write <code>flow_allowed(sg_inbound, nacl_in, nacl_out, port, client_port)</code>. The security group is stateful: if the inbound request to <code>port</code> is allowed (port in sg_inbound), the reply is allowed automatically. NACLs are stateless and evaluated separately for each direction: rules are <code>(rule_no, lo_port, hi_port, "allow"|"deny")</code> evaluated in rule number order, first match wins, default deny. The request is checked against nacl_in with <code>port</code>; the reply against nacl_out with <code>client_port</code>. Return "allowed" or which check failed: "sg", "nacl-in" or "nacl-out" (check in that order: nacl-in, sg, nacl-out).`,
sig:"flow_allowed(sg_inbound, nacl_in, nacl_out, port, client_port)",
setup:R`SG = {443, 22}
NIN = [(100, 443, 443, "allow"), (110, 22, 22, "deny"), (200, 0, 65535, "allow")]
NOUT_BAD = [(100, 443, 443, "allow")]
NOUT_OK = [(100, 1024, 65535, "allow")]`,
T:[["[flow_allowed(SG, NIN, NOUT_OK, 443, 51000), flow_allowed(SG, NIN, NOUT_OK, 22, 51000), flow_allowed(SG, NIN, NOUT_OK, 8080, 51000), flow_allowed(SG, NIN, NOUT_BAD, 443, 51000)]","['allowed', 'nacl-in', 'sg', 'nacl-out']"],["flow_allowed({80}, [], NOUT_OK, 80, 50000)","'nacl-in'"],["flow_allowed({80}, NIN, NOUT_OK, 80, 80)","'nacl-out'"]],
h:["Sort NACL rules by number and return the first matching action."],
sol:R`def nacl(rules, port):
    for _, lo, hi, action in sorted(rules):
        if lo <= port <= hi:
            return action == "allow"
    return False

def flow_allowed(sg_inbound, nacl_in, nacl_out, port, client_port):
    if not nacl(nacl_in, port):
        return "nacl-in"
    if port not in sg_inbound:
        return "sg"
    if not nacl(nacl_out, client_port):
        return "nacl-out"
    return "allowed"`,
why:`The classic VPC bug: a NACL allows inbound 443 but outbound only 443, so replies to the client's ephemeral port are dropped. Security groups track connections; NACLs don't.`,
w:["Opening ports until it works.","Check each layer in the direction it sees the packet.",["Inbound NACL on the server port","Security group inbound","Outbound NACL on the client's ephemeral port"],"Replies go to the client's ephemeral port, not 443."]});

P({id:"ze19",tp:"eng",c:"cloud.iam",t:"Least privilege from access logs",d:"M",pr:2,p:`Write <code>minimal_policy(logs)</code> where logs are <code>(action, resource)</code> pairs actually used, like <code>("s3:GetObject", "arn:aws:s3:::reports/2024/a.csv")</code>. Group by action; for each action list the distinct resources, but if an action used 3 or more resources that share a common prefix ending in "/", replace them with that prefix + "*". Return a sorted list of <code>(action, [resources sorted])</code>. Write <code>unused(granted, logs)</code> returning sorted granted actions never used.`,
sig:"minimal_policy(logs)",st:R`def minimal_policy(logs):
    pass

def unused(granted, logs):
    pass`,
setup:R`LOGS = [("s3:GetObject", "arn:aws:s3:::reports/2024/a.csv"), ("s3:GetObject", "arn:aws:s3:::reports/2024/b.csv"),
        ("s3:GetObject", "arn:aws:s3:::reports/2023/c.csv"), ("s3:PutObject", "arn:aws:s3:::uploads/x.bin"),
        ("dynamodb:GetItem", "arn:aws:dynamodb:eu-west-1:1:table/users"), ("s3:GetObject", "arn:aws:s3:::reports/2024/a.csv")]`,
T:[["minimal_policy(LOGS)","[('dynamodb:GetItem', ['arn:aws:dynamodb:eu-west-1:1:table/users']), ('s3:GetObject', ['arn:aws:s3:::reports/*']), ('s3:PutObject', ['arn:aws:s3:::uploads/x.bin'])]"],["unused(['s3:*', 's3:GetObject', 'iam:PassRole', 'dynamodb:GetItem'], LOGS)","['iam:PassRole', 's3:*']"],["minimal_policy([])","[]"]],
h:["os.path.commonprefix on the resource strings, then cut back to the last '/'."],
sol:R`import os

def minimal_policy(logs):
    by = {}
    for action, res in logs:
        by.setdefault(action, set()).add(res)
    out = []
    for action, rs in sorted(by.items()):
        rs = sorted(rs)
        if len(rs) >= 3:
            pre = os.path.commonprefix(rs)
            pre = pre[:pre.rfind("/") + 1]
            if pre:
                rs = [pre + "*"]
        out.append((action, rs))
    return out

def unused(granted, logs):
    used = {a for a, _ in logs}
    return sorted(g for g in granted if g not in used)`,
why:`Most policies are far wider than needed ("s3:*" on "*"). Generating them from what a service actually used, then removing unused grants, is how tools like IAM Access Analyzer shrink the blast radius.`,
w:["Granting admin 'to be safe'.","Derive permissions from real usage and compact them carefully.",["Group resources by action","Collapse many resources under a shared prefix","List grants never used"],"A wildcard is only safe when cut at a path boundary."]});

P({id:"ze20",tp:"eng",c:"cloud.cost",t:"How much compute should you commit to?",d:"M",pr:2,p:`Committed-use discounts charge for a fixed hourly commitment whether you use it or not, at a lower price; usage above it pays on-demand. Write <code>cost(usage, commit, od_price, commit_price)</code> for a list of hourly usage (in instances): Σ commit · commit_price + max(0, u − commit) · od_price, rounded to 2. Write <code>best_commit(usage, od_price, commit_price)</code> returning the integer commitment from 0 to max(usage) with the lowest cost (ties: smaller) and that cost.`,
sig:"cost(usage, commit, od_price, commit_price)",st:R`def cost(usage, commit, od_price, commit_price):
    pass

def best_commit(usage, od_price, commit_price):
    pass`,
setup:R`USAGE = [4] * 8 + [10] * 10 + [16] * 4 + [6] * 2`,
T:[["cost(USAGE, 0, 1.0, 0.6)","208.0"],["best_commit(USAGE, 1.0, 0.6)","(6, 166.4)"],["best_commit([5, 5, 5], 1.0, 0.6)","(5, 9.0)"]],
h:["Try every commitment level; cost is piecewise linear."],
sol:R`def cost(usage, commit, od_price, commit_price):
    return round(sum(commit * commit_price + max(0, u - commit) * od_price for u in usage), 2)

def best_commit(usage, od_price, commit_price):
    best = min(range(max(usage) + 1), key=lambda c: (cost(usage, c, od_price, commit_price), c))
    return best, cost(usage, best, od_price, commit_price)`,
why:`Commit to the baseline you use almost all the time and pay on-demand for peaks. Committing to the peak wastes money in quiet hours; committing to nothing overpays all day.`,
w:["Committing to peak usage.","Evaluate total cost for each commitment level and take the minimum.",["Cost per hour","Sum over the day","Search commitment levels"],"Commitment is paid even in hours you don't use it."]});

// ---------- sec ----------
P({id:"ze21",tp:"eng",c:"sec.intro",t:"Rank risks by likelihood and impact",d:"E",pr:2,p:`Write <code>rank_risks(risks)</code> where each risk is <code>(name, likelihood 1–5, impact 1–5)</code>. Score = likelihood × impact; level is "critical" (≥ 20), "high" (≥ 12), "medium" (≥ 6) or "low". Return a list of <code>(name, score, level)</code> sorted by score descending, then impact descending, then name.`,
sig:"rank_risks(risks)",
T:[["rank_risks([('phishing', 4, 4), ('ddos', 3, 3), ('insider', 2, 5), ('lost laptop', 3, 2), ('ransomware', 4, 5)])","[('ransomware', 20, 'critical'), ('phishing', 16, 'high'), ('insider', 10, 'medium'), ('ddos', 9, 'medium'), ('lost laptop', 6, 'medium')]"],["rank_risks([])","[]"],["rank_risks([('a', 2, 3), ('b', 3, 2)])","[('a', 6, 'medium'), ('b', 6, 'medium')]"]],
h:["sorted with key=lambda r: (-score, -impact, name)."],
sol:R`def level(s):
    return "critical" if s >= 20 else "high" if s >= 12 else "medium" if s >= 6 else "low"

def rank_risks(risks):
    rows = [(n, l * i, level(l * i), i) for n, l, i in risks]
    rows.sort(key=lambda r: (-r[1], -r[3], r[0]))
    return [(n, s, lv) for n, s, lv, _ in rows]`,
why:`Security budgets are limited. A simple likelihood × impact matrix makes priorities explicit and arguable, so the team fixes ransomware exposure before polishing low-risk issues.`,
w:["Fixing whatever was in the news.","Score each risk and sort.",["Score = L × I","Map to a level","Sort with tie-breaks"],"Equal scores: prefer the higher impact."]});

P({id:"ze22",tp:"eng",c:"sec.owasp",t:"Stop open redirects",d:"M",pr:2,p:`After login, apps redirect to a <code>next</code> parameter. Write <code>safe_next(next_url, allowed_hosts, default="/")</code>: allow relative paths that start with a single "/" (not "//" and not "/\\"), and absolute http(s) URLs whose host (lowercased, without port) is in allowed_hosts; return the URL if safe, otherwise <code>default</code>. Reject anything with a backslash, a control character (code below 32, or 127), a scheme other than http/https, or an address that can't be parsed (such as <code>https://[</code>, or one whose port isn't a number).`,
sig:"safe_next(next_url, allowed_hosts, default='/')",
setup:R`OK = {"app.example.com"}
BS = chr(92)`,
T:[["[safe_next(u, OK) for u in ('/dashboard', 'https://app.example.com/x', 'https://evil.com', '//evil.com', 'javascript:alert(1)')]","['/dashboard', 'https://app.example.com/x', '/', '/', '/']"],["[safe_next('/' + BS + 'evil.com', OK), safe_next('HTTPS://APP.example.com:443/a', OK), safe_next('https://app.example.com.evil.com', OK)]","['/', 'HTTPS://APP.example.com:443/a', '/']"],["safe_next('', OK, '/home')","'/home'"]],
h:["urllib.parse.urlsplit; check .scheme and .hostname."],
sol:R`from urllib.parse import urlsplit

def safe_next(next_url, allowed_hosts, default="/"):
    u = next_url or ""
    if not u or chr(92) in u or any(ord(c) < 32 or ord(c) == 127 for c in u):
        return default
    if u.startswith("/") and not u.startswith("//"):
        return u
    try:
        p = urlsplit(u)
        p.port                  # raises if the port isn't a number
    except ValueError:          # such as "https://["
        return default
    if p.scheme.lower() in ("http", "https") and (p.hostname or "") in allowed_hosts:
        return u
    return default`,
why:`An open redirect makes phishing links look trustworthy: login.yourbank.com/?next=//evil.com. Browsers treat "//host" and "/\\host" as other sites, so naive "starts with /" checks aren't enough.`,
w:["Redirecting to whatever next says.","Allow only same-site paths or allowlisted hosts, rejecting tricky forms.",["Reject backslashes and control chars","Allow '/path' but not '//host'","Parse absolute URLs and check scheme and host"],"'app.example.com.evil.com' is a different host."]});

P({id:"ze23",tp:"eng",c:"sec.sqli",t:"Build safe dynamic queries",d:"M",pr:2,p:`Search forms need dynamic WHERE clauses. Write <code>build_query(table, filters, order_by=None)</code> returning <code>(sql, params)</code>. Allowed columns and operators come from allowlists: columns <code>name, city, age, created</code>; operators <code>eq "=", gt "&gt;", lt "&lt;", like "LIKE"</code>. Filters are <code>(column, op, value)</code>; values always go into params as <code>?</code> placeholders; anything not allowlisted (table must be "users", unknown column or operator, order_by not in columns, optionally prefixed with "-" for DESC) raises <code>ValueError</code>. Only <code>None</code> means no ORDER BY: an empty text isn't one of the columns, so it raises <code>ValueError</code> too.`,
sig:"build_query(table, filters, order_by=None)",
setup:R`def err(*a, **k):
    try:
        build_query(*a, **k)
    except ValueError:
        return "rejected"`,
T:[["build_query('users', [('city', 'eq', 'Oslo'), ('age', 'gt', 30)], '-created')","('SELECT * FROM users WHERE city = ? AND age > ? ORDER BY created DESC', ['Oslo', 30])"],["build_query('users', [])","('SELECT * FROM users', [])"],["[err('users; DROP TABLE users', []), err('users', [('name; --', 'eq', 1)]), err('users', [('age', 'or 1=1', 1)]), err('users', [], 'age DESC')]","['rejected', 'rejected', 'rejected', 'rejected']"]],
h:["Never put a value into the SQL string; identifiers come only from the allowlist."],
sol:R`COLS = {"name", "city", "age", "created"}
OPS = {"eq": "=", "gt": ">", "lt": "<", "like": "LIKE"}

def build_query(table, filters, order_by=None):
    if table != "users":
        raise ValueError("table")
    where, params = [], []
    for col, op, val in filters:
        if col not in COLS or op not in OPS:
            raise ValueError("filter")
        where.append(f"{col} {OPS[op]} ?")
        params.append(val)
    sql = "SELECT * FROM users"
    if where:
        sql += " WHERE " + " AND ".join(where)
    if order_by is not None:
        col = order_by.lstrip("-")
        if col not in COLS or order_by.count("-") > 1:
            raise ValueError("order")
        sql += f" ORDER BY {col}" + (" DESC" if order_by.startswith("-") else "")
    return sql, params`,
why:`Placeholders protect values, but column names and sort directions can't be parameterised. Those must come from an allowlist, never from user input pasted into SQL.`,
w:["String formatting user input into SQL.","Values as parameters; identifiers from allowlists only.",["Validate table","Validate each column and operator","Add placeholders","Validate the sort column"],"ORDER BY injection is common because it can't use placeholders."]});

P({id:"ze24",tp:"eng",c:"sec.csrf",t:"Decide whether to accept a state-changing request",d:"M",pr:2,p:`Write <code>accept(req, site)</code> for a dict with <code>method</code>, <code>origin</code> (may be None), <code>referer</code> (may be None), <code>cookie_token</code> and <code>header_token</code>. Safe methods (GET, HEAD, OPTIONS) are always accepted. Otherwise: if Origin is present it must equal site; else if Referer is present it must start with site + "/"; if both are missing, reject. Then the double-submit check: cookie_token must be non-empty and equal header_token (use <code>hmac.compare_digest</code>). Return True or False.`,
sig:"accept(req, site)",
setup:R`SITE = "https://bank.example"
def r(method="POST", origin=SITE, referer=None, c="t0k", h="t0k"):
    return {"method": method, "origin": origin, "referer": referer, "cookie_token": c, "header_token": h}`,
T:[["[accept(r(), SITE), accept(r(origin='https://evil.example'), SITE), accept(r(h='x'), SITE), accept(r(c='', h=''), SITE)]","[True, False, False, False]"],["[accept(r(origin=None, referer=SITE + '/transfer'), SITE), accept(r(origin=None, referer='https://bank.example.evil.com/'), SITE), accept(r(origin=None), SITE)]","[True, False, False]"],["accept(r(method='GET', origin='https://evil.example', c='', h=''), SITE)","True"]],
h:["Check the origin first, then the tokens."],
sol:R`import hmac

def accept(req, site):
    if req["method"] in ("GET", "HEAD", "OPTIONS"):
        return True
    if req["origin"] is not None:
        if req["origin"] != site:
            return False
    elif req["referer"] is not None:
        if not req["referer"].startswith(site + "/"):
            return False
    else:
        return False
    c, h = req["cookie_token"] or "", req["header_token"] or ""
    return bool(c) and hmac.compare_digest(c, h)`,
why:`CSRF works because browsers attach cookies to cross-site requests. Checking Origin/Referer and requiring a token the attacker's page can't read blocks it; SameSite cookies add another layer.`,
w:["Relying on the session cookie alone.","Verify where the request came from and that it carries a token only your page knows.",["Skip safe methods","Check Origin, else Referer","Compare tokens in constant time"],"Referer prefix check needs the trailing '/'."]});

P({id:"ze25",tp:"eng",c:"sec.authz",t:"Attribute-based access control",d:"M",pr:2,p:`Policies are dicts: <code>{"effect": "allow"|"deny", "action": a, "when": [conditions]}</code>; a condition is <code>(attr_path, op, value)</code> where attr_path is like "user.dept" or "resource.owner" or "env.hour", op is "eq", "ne", "in", "lt", "gt" or "eq_attr" (value is another attr_path to compare with). Write <code>decide(policies, action, ctx)</code>: deny if any matching deny policy applies; else allow if any matching allow policy applies; else deny. ctx is a nested dict with keys user, resource, env. When an attribute is missing from it, only "ne" holds (AWS IAM does the same): someone without a clearance must not slip past a rule that denies everybody whose clearance isn't high.`,
sig:"decide(policies, action, ctx)",
setup:R`POL = [
    {"effect": "allow", "action": "read", "when": [("user.dept", "eq_attr", "resource.dept")]},
    {"effect": "allow", "action": "edit", "when": [("user.id", "eq_attr", "resource.owner"), ("env.hour", "lt", 20)]},
    {"effect": "deny", "action": "read", "when": [("resource.level", "in", ["secret"]), ("user.clearance", "ne", "high")]},
]
def ctx(uid="u1", dept="eng", clr="low", owner="u1", rdept="eng", level="normal", hour=10):
    return {"user": {"id": uid, "dept": dept, "clearance": clr}, "resource": {"owner": owner, "dept": rdept, "level": level}, "env": {"hour": hour}}`,
T:[["decide([], 'read', ctx())","'deny'"],["[decide(POL, 'read', ctx()), decide(POL, 'read', ctx(rdept='hr')), decide(POL, 'read', ctx(level='secret')), decide(POL, 'read', ctx(level='secret', clr='high'))]","['allow', 'deny', 'deny', 'allow']"],["[decide(POL, 'edit', ctx()), decide(POL, 'edit', ctx(hour=22)), decide(POL, 'edit', ctx(owner='u2')), decide(POL, 'delete', ctx())]","['allow', 'deny', 'deny', 'deny']"]],
h:["get(ctx, 'user.dept') walks the dotted path."],
sol:R`MISSING = object()

def get(ctx, path):
    v = ctx
    for p in path.split("."):
        if not isinstance(v, dict) or p not in v:
            return MISSING
        v = v[p]
    return v

def holds(ctx, cond):
    path, op, val = cond
    x = get(ctx, path)
    if op == "eq_attr":
        op, val = "eq", get(ctx, val)
    if x is MISSING or val is MISSING:
        return op == "ne"
    if op == "eq":
        return x == val
    if op == "ne":
        return x != val
    if op == "in":
        return x in val
    return x < val if op == "lt" else x > val

def decide(policies, action, ctx):
    match = [p for p in policies if p["action"] == action and all(holds(ctx, c) for c in p["when"])]
    if any(p["effect"] == "deny" for p in match):
        return "deny"
    return "allow" if any(p["effect"] == "allow" for p in match) else "deny"`,
why:`Roles alone can't express "owners can edit their own documents during work hours". ABAC evaluates attributes of the user, resource and environment; explicit deny always wins, and the default is deny.`,
w:["Hard-coding if-statements per endpoint.","Evaluate declarative policies against attributes; deny overrides allow.",["Resolve attribute paths","Evaluate each condition","Collect matching policies","Deny wins, default deny"],"A policy with no matching action never applies."]});

P({id:"ze26",tp:"eng",c:"sec.hashing",t:"Subresource Integrity hashes",d:"E",pr:2,p:`A <code>&lt;script integrity="sha384-…"&gt;</code> attribute pins the exact file a CDN must serve. Write <code>sri(data, alg="sha384")</code> returning <code>alg + "-" + base64(digest)</code>, and <code>check(data, integrity)</code> where integrity may list several space-separated hashes: return True if any hash with a supported algorithm (sha256, sha384, sha512) matches, using <code>hmac.compare_digest</code>.`,
sig:"sri(data, alg='sha384')",st:R`def sri(data, alg="sha384"):
    pass

def check(data, integrity):
    pass`,
setup:R`JS = b"alert('hi')"`,
T:[["sri(JS)","'sha384-pkiGrqohYBfZ7sU8ryUF95tftmZPtmw2Uaz8EO/sHrYMwUO4YFyF2AXTqs/ziYdP'"],["[check(JS, sri(JS)), check(JS + b' ', sri(JS)), check(JS, 'md5-xyz ' + sri(JS, 'sha256')), check(JS, '')]","[True, False, True, False]"],["sri(b'', 'sha256')","'sha256-47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU='"]],
h:["base64.b64encode(hashlib.new(alg, data).digest()).decode()."],
sol:R`import base64
import hashlib
import hmac

def sri(data, alg="sha384"):
    return alg + "-" + base64.b64encode(hashlib.new(alg, data).digest()).decode()

def check(data, integrity):
    for item in integrity.split():
        alg, _, _ = item.partition("-")
        if alg in ("sha256", "sha384", "sha512") and hmac.compare_digest(item, sri(data, alg)):
            return True
    return False`,
why:`If a CDN or package host is compromised, a changed file no longer matches its hash and the browser refuses to run it. The same idea protects downloads and lockfiles.`,
w:["Trusting whatever the CDN serves.","Pin a cryptographic hash and verify it before use.",["Hash the bytes","Base64 the digest","Prefix the algorithm","Accept any supported matching hash"],"A single changed byte (even a space) must fail."]});

P({id:"ze27",tp:"eng",c:"sec.ddos",t:"Spot a SYN flood from half-open connections",d:"M",pr:2,p:`Events are <code>(t, src, kind)</code> with kind "SYN" (start of a handshake) or "ACK" (handshake completed for that source's oldest open SYN, however old it is). Write <code>syn_flood(events, now, timeout=5, limit=3)</code> returning the sorted sources that, at time <code>now</code>, have more than <code>limit</code> half-open handshakes (SYNs without an ACK) that started within the last <code>timeout</code> seconds (now − t ≤ timeout); older half-open ones have been dropped. Ignore events after <code>now</code>.`,
sig:"syn_flood(events, now, timeout=5, limit=3)",
setup:R`EV = [(0, "a", "SYN"), (0.1, "a", "ACK"), (1, "b", "SYN"), (1.1, "b", "SYN"), (1.2, "b", "SYN"), (1.3, "b", "SYN"),
      (2, "c", "SYN"), (2.5, "c", "ACK"), (3, "d", "SYN"), (3.1, "d", "SYN"), (3.2, "d", "SYN"), (3.3, "d", "SYN"), (3.4, "d", "SYN")]`,
T:[["syn_flood(EV, 4)","['b', 'd']"],["syn_flood(EV, 6.2)","['d']"],["syn_flood([], 1)","[]"]],
h:["Keep a list of open SYN times per source; an ACK removes the oldest."],
sol:R`def syn_flood(events, now, timeout=5, limit=3):
    open_ = {}
    for t, src, kind in events:
        if t > now:
            break
        q = open_.setdefault(src, [])
        if kind == "SYN":
            q.append(t)
        elif q:
            q.pop(0)
    return sorted(s for s, q in open_.items() if sum(1 for t in q if now - t <= timeout) > limit)`,
why:`A SYN flood fills the server's table of half-open connections with handshakes that never complete. SYN cookies and per-source limits let the server keep serving real clients.`,
w:["Counting all packets per source.","Track handshakes that never complete, per source, within a time window.",["Open on SYN","Close the oldest on ACK","Expire old half-open entries","Flag sources over the limit"],"Normal clients complete handshakes and never pile up."]});

P({id:"ze28",tp:"eng",c:"sec.firewall",t:"A stateful firewall that allows replies",d:"M",pr:2,p:`Write <code>Firewall(outbound_allowed_ports)</code> with <code>packet(src, sport, dst, dport, direction)</code> returning "allow" or "drop". Outbound packets ("out") are allowed if dport is in the allowed set, and create a connection entry. Inbound packets ("in") are allowed only if they are replies to an existing connection: the inbound <code>(src, sport, dst, dport)</code> equals an outbound <code>(dst, dport, src, sport)</code>. <code>close(src, sport, dst, dport)</code> removes the outbound connection and returns "closed".`,
sig:"Firewall",st:R`class Firewall:
    pass`,
setup:R`def demo():
    fw = Firewall({443, 53})
    return [fw.packet("10.0.0.5", 50000, "93.184.216.34", 443, "out"),
            fw.packet("93.184.216.34", 443, "10.0.0.5", 50000, "in"),
            fw.packet("93.184.216.34", 443, "10.0.0.5", 50001, "in"),
            fw.packet("6.6.6.6", 443, "10.0.0.5", 50000, "in"),
            fw.packet("10.0.0.5", 50002, "1.2.3.4", 25, "out"),
            fw.close("10.0.0.5", 50000, "93.184.216.34", 443),
            fw.packet("93.184.216.34", 443, "10.0.0.5", 50000, "in")]`,
T:[["demo()","['allow', 'allow', 'drop', 'drop', 'drop', 'closed', 'drop']"],["Firewall(set()).packet('a', 1, 'b', 2, 'in')","'drop'"],["Firewall({80}).packet('a', 1, 'b', 80, 'out')","'allow'"]],
h:["Store outbound 4-tuples in a set; inbound lookups reverse the tuple."],
sol:R`class Firewall:
    def __init__(self, ports):
        self.ports, self.conns = set(ports), set()
    def packet(self, src, sport, dst, dport, direction):
        if direction == "out":
            if dport in self.ports:
                self.conns.add((src, sport, dst, dport))
                return "allow"
            return "drop"
        return "allow" if (dst, dport, src, sport) in self.conns else "drop"
    def close(self, src, sport, dst, dport):
        self.conns.discard((src, sport, dst, dport))
        return "closed"`,
why:`Connection tracking is why home routers can block all unsolicited inbound traffic yet web browsing works: replies match a connection you opened. Stateless rules would need to open huge port ranges.`,
w:["Opening inbound ports for replies.","Remember outbound connections and only allow inbound packets that match one.",["Check outbound policy","Record the 4-tuple","Match inbound against the reversed tuple","Forget closed connections"],"A packet from the right server to the wrong local port is not a reply."]});

P({id:"ze29",tp:"eng",c:"sec.zerotrust",t:"Device posture decides the access tier",d:"E",pr:2,p:`Write <code>access_tier(device, min_os)</code>. device has <code>os</code> ("macos", "windows", …), <code>version</code> ("14.2.1"), <code>encrypted</code>, <code>edr_running</code>, <code>managed</code> (bools) and <code>days_since_patch</code>. min_os maps os → minimum version string. Return "full" if managed, encrypted, EDR running, OS version ≥ minimum and patched within 14 days; "limited" (web apps only) if encrypted and OS version ≥ minimum; otherwise "blocked". Unknown OS → "blocked".`,
sig:"access_tier(device, min_os)",
setup:R`MIN = {"macos": "14.0", "windows": "10.0.19045"}
def dev(**kw):
    d = {"os": "macos", "version": "14.2.1", "encrypted": True, "edr_running": True, "managed": True, "days_since_patch": 3}
    d.update(kw)
    return d`,
T:[["access_tier(dev(edr_running=False), MIN)","'limited'"],["[access_tier(dev(), MIN), access_tier(dev(managed=False), MIN), access_tier(dev(version='13.6'), MIN), access_tier(dev(encrypted=False), MIN)]","['full', 'limited', 'blocked', 'blocked']"],["[access_tier(dev(days_since_patch=30), MIN), access_tier(dev(os='linux'), MIN), access_tier(dev(os='windows', version='10.0.22631'), MIN)]","['limited', 'blocked', 'full']"]],
h:["Compare versions as int tuples, padding with zeros."],
sol:R`def ver(s):
    return tuple(int(x) for x in s.split("."))

def ge(a, b):
    x, y = ver(a), ver(b)
    n = max(len(x), len(y))
    return x + (0,) * (n - len(x)) >= y + (0,) * (n - len(y))

def access_tier(device, min_os):
    if device["os"] not in min_os:
        return "blocked"
    os_ok = ge(device["version"], min_os[device["os"]])
    if device["managed"] and device["encrypted"] and device["edr_running"] and os_ok and device["days_since_patch"] <= 14:
        return "full"
    if device["encrypted"] and os_ok:
        return "limited"
    return "blocked"`,
why:`Zero trust checks the device on every request, not just the user's password. A personal laptop might get web-only access while a managed, patched one gets everything.`,
w:["Trusting anything on the office network.","Grade the device's health and grant a matching tier.",["Known OS?","Version check","Full requirements","Limited fallback"],"Compare versions numerically: '13.6' < '14.0'."]});

P({id:"ze30",tp:"eng",c:"sec.supply",t:"Catch typosquatted package names",d:"M",pr:2,p:`Write <code>suspicious(deps, popular)</code> returning sorted <code>(dep, lookalike)</code> pairs where a dependency is not itself popular but is within edit distance 1 of a popular package, or equals a popular name after normalising (lowercase, and any run of "-", "_" and "." counts as one "-") but isn't spelt identically. Use Levenshtein distance (insert, delete, substitute).`,
sig:"suspicious(deps, popular)",
setup:R`POP = ["requests", "numpy", "django", "python-dateutil", "urllib3"]`,
T:[["suspicious(['requests', 'reqeusts', 'requets', 'numpi', 'flask', 'python_dateutil', 'Django'], POP)","[('Django', 'django'), ('numpi', 'numpy'), ('python_dateutil', 'python-dateutil'), ('requets', 'requests')]"],["suspicious(['numpy'], POP)","[]"],["suspicious(['urllib4'], POP)","[('urllib4', 'urllib3')]"]],
h:["A classic DP edit distance; for distance-1 checks you can stop early."],
sol:R`import re

def lev(a, b):
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1]

def norm(n):
    return re.sub(r"[-_.]+", "-", n.lower())

def suspicious(deps, popular):
    out = set()
    for d in deps:
        if d in popular:
            continue
        for p in popular:
            if lev(d, p) == 1 or (norm(d) == norm(p) and d != p):
                out.add((d, p))
    return sorted(out)`,
why:`Attackers publish packages one typo away from popular ones and wait for someone to mistype an install. Checking new dependencies against popular names catches most of these before they run.`,
w:["Installing whatever was typed.","Flag names suspiciously close to popular packages.",["Skip exact popular names","Edit distance 1","Normalised-name collisions"],"A transposition (reqeusts) is distance 2 in plain Levenshtein: it won't be caught by this rule alone."]});

P({id:"ze31",tp:"eng",c:"sec.threatmodel",t:"Cheapest attack in an attack tree",d:"M",pr:2,p:`An attack tree node is <code>("leaf", name, cost)</code>, <code>("or", name, [children])</code> (attacker needs any one child) or <code>("and", name, [children])</code> (needs all). Write <code>cheapest(node)</code> returning <code>(cost, [leaf names])</code> for the cheapest way to achieve the root (OR: cheapest child, ties by first; AND: sum of children, leaves in order).`,
sig:"cheapest(node)",
setup:R`TREE = ("or", "read customer data", [
    ("and", "steal admin session", [("leaf", "phish admin", 500), ("leaf", "bypass MFA", 3000)]),
    ("leaf", "SQL injection in search", 2000),
    ("and", "backup theft", [("leaf", "find public bucket", 100), ("or", "decrypt", [("leaf", "guess weak key", 5000), ("leaf", "key in repo", 200)])]),
])`,
T:[["cheapest(TREE)","(300, ['find public bucket', 'key in repo'])"],["cheapest(('leaf', 'x', 7))","(7, ['x'])"],["cheapest(('and', 'r', [('leaf', 'a', 1), ('leaf', 'b', 2)]))","(3, ['a', 'b'])"]],
h:["Recurse; OR takes min by cost, AND concatenates."],
sol:R`def cheapest(node):
    kind, name = node[0], node[1]
    if kind == "leaf":
        return node[2], [name]
    parts = [cheapest(c) for c in node[2]]
    if kind == "or":
        return min(parts, key=lambda p: p[0])
    return sum(p[0] for p in parts), [n for p in parts for n in p[1]]`,
why:`Attack trees show where defence money matters: here the cheapest path is a public bucket plus a key committed to a repo, not the SQL injection everyone worries about.`,
w:["Defending the most famous attack.","Compute the attacker's cheapest path through AND/OR goals.",["Leaves cost themselves","OR: minimum child","AND: sum of children","Collect the leaves on the path"],"Raising the cost of anything off the cheapest path doesn't change the answer."]});

P({id:"ze32",tp:"eng",c:"sec.secrets",t:"Find high-entropy strings that look like secrets",d:"M",pr:2,p:`Write <code>entropy(s)</code>: Shannon entropy in bits per character, <code>−Σ p·log2(p)</code>, rounded to 2. Write <code>find_secrets(text, min_len=20, threshold=4.0)</code> returning the sorted unique tokens (runs of <code>[A-Za-z0-9+/=_-]</code>) at least min_len long whose entropy, rounded to 2, is ≥ threshold.`,
sig:"find_secrets(text, min_len=20, threshold=4.0)",st:R`def entropy(s):
    pass

def find_secrets(text, min_len=20, threshold=4.0):
    pass`,
setup:R`CODE = """API_KEY = "key_9fQ2xLmA7vR4tZp1Kc8WnE3y"
DEBUG_MESSAGE = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
url = "https://example.com/some/long/path/that/is/ok"
token = 'tok_A1b2C3d4E5f6G7h8I9j0KlMnOpQrStUv'"""`,
T:[["[entropy('aaaa'), entropy('abcd'), entropy('aabb')]","[0.0, 2.0, 1.0]"],["find_secrets(CODE)","['key_9fQ2xLmA7vR4tZp1Kc8WnE3y', 'tok_A1b2C3d4E5f6G7h8I9j0KlMnOpQrStUv']"],["find_secrets('short x9Fq')","[]"]],
h:["Counter(s).values() gives counts; p = count / len(s)."],
sol:R`import math
import re
from collections import Counter

def entropy(s):
    n = len(s)
    if not n:
        return 0.0
    return round(-sum(c / n * math.log2(c / n) for c in Counter(s).values()), 2) + 0.0

def find_secrets(text, min_len=20, threshold=4.0):
    toks = set(re.findall(r"[A-Za-z0-9+/=_-]{%d,}" % min_len, text))
    return sorted(t for t in toks if entropy(t) >= threshold)`,
why:`Random keys and tokens have high entropy; words and repeated characters don't. Secret scanners (gitleaks, trufflehog) combine entropy with known key formats to catch credentials before they're pushed.`,
w:["Searching only for the word 'password'.","Measure randomness of long tokens.",["Tokenise","Compute entropy","Keep long, high-entropy tokens"],"Long but repetitive strings have low entropy and aren't secrets."]});
