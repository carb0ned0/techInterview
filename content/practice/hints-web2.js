// Web development: each lesson's exercise (fill the blanks / fix the bugs), new ladder problems so every lesson has an
// understand → use → think-it-through set, and constraints for some of the older problems. The hints are in
// content/hints/.
{
P({id:"xh12",tp:"net",c:"web.cors",t:"Origins, simple requests and CORS headers (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Three pieces of CORS. <code>origin_of(url)</code> returns <code>(scheme, host, port)</code>, lowercasing the host and filling the default port (80 for http, 443 for https). <code>is_simple(method, headers)</code> is True when the method is GET, HEAD or POST and every header name (any case) is one of the simple headers. <code>cors_headers(policy, origin, credentials)</code> returns the response headers for an allowed request, or <code>{}</code>: with credentials, the origin must be listed explicitly and the policy must allow credentials, and the answer echoes the origin with <code>Allow-Credentials</code> and <code>Vary: Origin</code>; without credentials, a <code>"*"</code> policy answers <code>*</code>, otherwise a listed origin is echoed with <code>Vary: Origin</code>. Fill the blanks.`,
sig:"origin_of(url) / is_simple(method, headers) / cors_headers(policy, origin, credentials)",
st:R`DEFAULT_PORTS = {"http": 80, "https": 443}
SIMPLE_HEADERS = {"accept", "accept-language", "content-language", "content-type"}

def origin_of(url):
    scheme, _, rest = url.partition("://")
    hostport = rest.split("/", 1)[0]
    host, _, port = hostport.partition(":")
    return (scheme, host.lower(), int(port) if port else DEFAULT_PORTS[___])

def is_simple(method, headers):
    return method ___ ("GET", "HEAD", "POST") and all(h.___() in SIMPLE_HEADERS for h in headers)

def cors_headers(policy, origin, credentials):
    listed = origin in policy["origins"]
    if credentials:
        if not (listed and policy["credentials"]):
            return {}
        return {"Access-Control-Allow-Origin": ___,
                "Access-Control-Allow-Credentials": "true", "Vary": "Origin"}
    if "*" in policy["origins"]:
        return {"Access-Control-Allow-Origin": "*"}
    if listed:
        return {"Access-Control-Allow-Origin": origin, "Vary": ___}
    return {}`,
setup:R`API = {"origins": ["https://app.example"], "credentials": True}
PUBLIC = {"origins": ["*"], "credentials": False}`,
T:[["origin_of('https://App.Example/dash?x=1')","('https', 'app.example', 443)"],["origin_of('http://localhost:8000/api')","('http', 'localhost', 8000)"],["origin_of('https://a.example:443/') == origin_of('https://a.example/b')","True"],["[is_simple('GET', ['Accept']), is_simple('POST', ['Content-Type', 'X-Token']), is_simple('PUT', [])]","[True, False, False]"],["cors_headers(API, 'https://app.example', True)","{'Access-Control-Allow-Origin': 'https://app.example', 'Access-Control-Allow-Credentials': 'true', 'Vary': 'Origin'}"],["[cors_headers(API, 'https://evil.example', True), cors_headers(PUBLIC, 'https://x.example', True)]","[{}, {}]"],["[cors_headers(PUBLIC, 'https://x.example', False), cors_headers(API, 'https://app.example', False)]","[{'Access-Control-Allow-Origin': '*'}, {'Access-Control-Allow-Origin': 'https://app.example', 'Vary': 'Origin'}]"]],
h:["The default port depends on the scheme.","Header names are case-insensitive.","With credentials, the answer must name the exact origin."],
sol:R`DEFAULT_PORTS = {"http": 80, "https": 443}
SIMPLE_HEADERS = {"accept", "accept-language", "content-language", "content-type"}

def origin_of(url):
    scheme, _, rest = url.partition("://")
    hostport = rest.split("/", 1)[0]
    host, _, port = hostport.partition(":")
    return (scheme, host.lower(), int(port) if port else DEFAULT_PORTS[scheme])

def is_simple(method, headers):
    return method in ("GET", "HEAD", "POST") and all(h.lower() in SIMPLE_HEADERS for h in headers)

def cors_headers(policy, origin, credentials):
    listed = origin in policy["origins"]
    if credentials:
        if not (listed and policy["credentials"]):
            return {}
        return {"Access-Control-Allow-Origin": origin,
                "Access-Control-Allow-Credentials": "true", "Vary": "Origin"}
    if "*" in policy["origins"]:
        return {"Access-Control-Allow-Origin": "*"}
    if listed:
        return {"Access-Control-Allow-Origin": origin, "Vary": "Origin"}
    return {}`,
why:`These are the three decisions behind every CORS error: are these the same origin, does this request need a preflight, and does the server's answer allow this origin (with or without cookies)?`,
w:["Compare full URLs and always answer *.","Normalise origins; classify simple requests; echo only allowed origins, never * with credentials.",["default port from the scheme","method in (GET, HEAD, POST); lowercase headers","credentials → echo origin + Allow-Credentials","Vary: Origin when echoing"],"Answering * to a credentialed request, which browsers reject."]});

P({id:"xh13",tp:"net",c:"web.websockets",t:"Fix the WebSocket hub",d:"E",pr:1,kind:"bug",
p:`A small WebSocket server core. <code>accept_key(key)</code> computes <code>Sec-WebSocket-Accept</code>: base64 of the <b>SHA-1</b> of the client key followed by the fixed GUID. <code>handshake(headers)</code> (lowercase header names) returns a 101 response when the request asks to upgrade to websocket and has a key, else a 400. <code>Hub</code> tracks rooms: <code>join(room, conn, now)</code>, <code>pong(conn, now)</code>, <code>broadcast(room, sender, text)</code> returns the <code>(conn, text)</code> deliveries to every member <b>except the sender</b>, and <code>reap(now, timeout=30)</code> removes connections whose last pong is more than <code>timeout</code> seconds old (from the rooms too) and returns them sorted. There are three bugs.`,
sig:"accept_key(key) / handshake(headers) / Hub()",
st:R`import base64, hashlib

GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11"

def accept_key(key):
    return base64.b64encode(hashlib.sha256((key + GUID).encode()).digest()).decode()

def handshake(headers):
    if headers.get("upgrade", "").lower() != "websocket" or "sec-websocket-key" not in headers:
        return "HTTP/1.1 400 Bad Request\r\n\r\n"
    return ("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n"
            "Sec-WebSocket-Accept: " + accept_key(headers["sec-websocket-key"]) + "\r\n\r\n")

class Hub:
    def __init__(self):
        self.rooms, self.last_pong = {}, {}

    def join(self, room, conn, now):
        self.rooms.setdefault(room, []).append(conn)
        self.last_pong[conn] = now

    def pong(self, conn, now):
        self.last_pong[conn] = now

    def broadcast(self, room, sender, text):
        return [(c, text) for c in self.rooms.get(room, [])]

    def reap(self, now, timeout=30):
        dead = [c for c, t in self.last_pong.items() if now - t > timeout]
        for c in dead:
            del self.last_pong[c]
        return sorted(dead)`,
setup:R`def chat():
    h = Hub()
    h.join("lobby", "ann", 0)
    h.join("lobby", "bo", 0)
    h.join("lobby", "cy", 0)
    h.pong("ann", 25)
    h.pong("cy", 28)
    gone = h.reap(40)
    return gone, h.broadcast("lobby", "ann", "hi")`,
T:[["accept_key('dGhlIHNhbXBsZSBub25jZQ==')","'s3pPLMBiTxaQ9kYGzzhZRbK+xOo='"],["handshake({'upgrade': 'websocket', 'sec-websocket-key': 'dGhlIHNhbXBsZSBub25jZQ=='}).split('\\r\\n')[0]","'HTTP/1.1 101 Switching Protocols'"],["handshake({'upgrade': 'h2c'}).split('\\r\\n')[0]","'HTTP/1.1 400 Bad Request'"],["(lambda h: (h.join('r', 'a', 0), h.join('r', 'b', 0), h.broadcast('r', 'a', 'yo'))[2])(Hub())","[('b', 'yo')]"],["chat()","(['bo'], [('cy', 'hi')])"],["(lambda h: (h.join('r', 'a', 0), h.reap(30), h.reap(31)))(Hub())[1:]","([], ['a'])"]],
h:["Check the hash algorithm against the spec.","Should the sender get its own message back?","A reaped connection must also leave its rooms."],
sol:R`import base64, hashlib

GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11"

def accept_key(key):
    return base64.b64encode(hashlib.sha1((key + GUID).encode()).digest()).decode()

def handshake(headers):
    if headers.get("upgrade", "").lower() != "websocket" or "sec-websocket-key" not in headers:
        return "HTTP/1.1 400 Bad Request\r\n\r\n"
    return ("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n"
            "Sec-WebSocket-Accept: " + accept_key(headers["sec-websocket-key"]) + "\r\n\r\n")

class Hub:
    def __init__(self):
        self.rooms, self.last_pong = {}, {}

    def join(self, room, conn, now):
        self.rooms.setdefault(room, []).append(conn)
        self.last_pong[conn] = now

    def pong(self, conn, now):
        self.last_pong[conn] = now

    def broadcast(self, room, sender, text):
        return [(c, text) for c in self.rooms.get(room, []) if c != sender]

    def reap(self, now, timeout=30):
        dead = [c for c, t in self.last_pong.items() if now - t > timeout]
        for c in dead:
            del self.last_pong[c]
        for room in self.rooms:
            self.rooms[room] = [c for c in self.rooms[room] if c not in dead]
        return sorted(dead)`,
why:`Every WebSocket server needs these three pieces: a correct handshake, fan-out that skips the sender, and heartbeat-driven cleanup so dead connections don't pile up and break broadcasts.`,
w:["Trust that clients disconnect cleanly.","Spec-exact handshake; broadcast to others; reap by heartbeat age everywhere.",["sha1, not sha256","skip the sender","remove dead conns from rooms too"],"Removing dead connections from the heartbeat table only, so broadcasts keep failing on them."]});

P({id:"xh14",tp:"net",c:"web.perf",t:"Caching, priorities and field data (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Four performance helpers. <code>fingerprint(name, content)</code> inserts the first 8 hex characters of the content's SHA-256 before the extension (<code>app.css</code> → <code>app.1a2b3c4d.css</code>). <code>cache_control(path)</code> returns <code>"no-cache"</code> for HTML pages (paths ending in <code>.html</code> or <code>/</code>), <code>"public, max-age=31536000, immutable"</code> for fingerprinted files, and <code>"public, max-age=3600"</code> otherwise. <code>img_attrs(index, above_fold)</code> gives the first above-the-fold image <code>fetchpriority="high"</code> and lazy-loads images below the fold. <code>p75(values)</code> is the nearest-rank 75th percentile. Fill the blanks.`,
sig:"fingerprint(name, content) / cache_control(path) / img_attrs(index, above_fold) / p75(values)",
st:R`import hashlib, math, re

def fingerprint(name, content):
    stem, ext = name.rsplit(".", 1)
    return stem + "." + hashlib.sha256(content).hexdigest()[:___] + "." + ext

def cache_control(path):
    if path.endswith(".html") or path.endswith("/"):
        return "no-cache"
    if re.search(r"\.[0-9a-f]{8}\.\w+$", path):
        return "public, max-age=___, immutable"
    return "public, max-age=3600"

def img_attrs(index, above_fold):
    attrs = {}
    if index == 0 and above_fold:
        attrs["fetchpriority"] = "high"
    elif not above_fold:
        attrs["loading"] = ___
    return attrs

def p75(values):
    s = sorted(values)
    return s[math.ceil(0.75 * len(s)) - ___]`,
T:[["fingerprint('app.css', b'body{}')","'app.7c98040a.css'"],["fingerprint('app.css', b'body{}') == fingerprint('app.css', b'body{}')","True"],["[cache_control('/'), cache_control('/shop/index.html'), cache_control('/static/' + fingerprint('app.css', b'x')), cache_control('/robots.txt')]","['no-cache', 'no-cache', 'public, max-age=31536000, immutable', 'public, max-age=3600']"],["[img_attrs(0, True), img_attrs(1, True), img_attrs(5, False)]","[{'fetchpriority': 'high'}, {}, {'loading': 'lazy'}]"],["p75([1, 2, 3, 4])","3"],["p75([2600, 1200, 4800, 1900, 2300, 3100, 1500, 2000])","2600"]],
h:["How many hex characters go in the name?","One year in seconds.","The browser's lazy-loading value is a word."],
sol:R`import hashlib, math, re

def fingerprint(name, content):
    stem, ext = name.rsplit(".", 1)
    return stem + "." + hashlib.sha256(content).hexdigest()[:8] + "." + ext

def cache_control(path):
    if path.endswith(".html") or path.endswith("/"):
        return "no-cache"
    if re.search(r"\.[0-9a-f]{8}\.\w+$", path):
        return "public, max-age=31536000, immutable"
    return "public, max-age=3600"

def img_attrs(index, above_fold):
    attrs = {}
    if index == 0 and above_fold:
        attrs["fetchpriority"] = "high"
    elif not above_fold:
        attrs["loading"] = "lazy"
    return attrs

def p75(values):
    s = sorted(values)
    return s[math.ceil(0.75 * len(s)) - 1]`,
why:`These are the highest-leverage defaults in web performance: fingerprint and cache static files forever, always revalidate HTML, prioritise the LCP image, lazy-load the rest, and judge results by the p75 of real users.`,
w:["Use one max-age for every file.","Content-hashed names cached forever; HTML revalidated; hero image prioritised; p75 for field data.",["hexdigest()[:8]","max-age=31536000","loading = 'lazy'","index ceil(0.75 n) − 1"],"Lazy-loading every image, including the hero, which delays LCP."]});

P({id:"xh15",tp:"net",c:"web.a11y",t:"Fix the accessible menu button",d:"E",pr:1,kind:"bug",
p:`A custom menu button that should follow the WAI-ARIA pattern. Closed: Enter, Space (<code>" "</code>) or ArrowDown opens it with the first item active; ArrowUp opens it with the last item active. Open: ArrowDown and ArrowUp move the active item and <b>wrap around</b>; Home and End jump to the first and last; Escape closes it (active becomes −1); Enter returns the active item's label and closes. <code>button_attrs()</code> must report the state with <code>aria-expanded</code> ("true"/"false"); <code>item_attrs(i)</code> gives the active item <code>tabindex="0"</code> and the others <code>"-1"</code> (roving tabindex). There are three bugs.`,
sig:"MenuButton(items)",
st:R`class MenuButton:
    def __init__(self, items):
        self.items, self.open, self.active = items, False, -1

    def key(self, k):
        n = len(self.items)
        if not self.open:
            if k in ("Enter", " ", "ArrowDown"):
                self.open, self.active = True, 0
            elif k == "ArrowUp":
                self.open, self.active = True, n - 1
            return None
        if k == "ArrowDown":
            self.active = min(self.active + 1, n - 1)
        elif k == "ArrowUp":
            self.active = (self.active - 1) % n
        elif k == "Home":
            self.active = 0
        elif k == "End":
            self.active = n - 1
        elif k == "Escape":
            self.active = -1
        elif k == "Enter":
            chosen = self.items[self.active]
            self.open, self.active = False, -1
            return chosen
        return None

    def button_attrs(self):
        return {"aria-haspopup": "menu", "aria-expanded": "false"}

    def item_attrs(self, i):
        return {"role": "menuitem", "tabindex": "0" if i == self.active else "-1"}`,
setup:R`def press(m, keys):
    out = None
    for k in keys:
        out = m.key(k)
    return out`,
T:[["(lambda m: (press(m, ['ArrowDown']), m.button_attrs()))(MenuButton(['Copy', 'Paste', 'Delete']))[1]","{'aria-haspopup': 'menu', 'aria-expanded': 'true'}"],["press(MenuButton(['Copy', 'Paste', 'Delete']), ['Enter', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'Enter'])","'Copy'"],["press(MenuButton(['Copy', 'Paste', 'Delete']), ['ArrowUp', 'ArrowUp', 'Enter'])","'Paste'"],["(lambda m: (press(m, ['ArrowDown', 'Escape']), m.open, m.active, m.button_attrs()['aria-expanded']))(MenuButton(['a', 'b']))[1:]","(False, -1, 'false')"],["(lambda m: (press(m, [' ', 'End']), [m.item_attrs(i)['tabindex'] for i in range(3)]))(MenuButton(['a', 'b', 'c']))[1]","['-1', '-1', '0']"],["press(MenuButton(['a', 'b', 'c']), ['ArrowDown', 'End', 'Home', 'Enter'])","'a'"]],
h:["Screen readers learn whether the menu is open from one attribute.","ArrowDown on the last item should go to the first.","Escape must actually close the menu."],
sol:R`class MenuButton:
    def __init__(self, items):
        self.items, self.open, self.active = items, False, -1

    def key(self, k):
        n = len(self.items)
        if not self.open:
            if k in ("Enter", " ", "ArrowDown"):
                self.open, self.active = True, 0
            elif k == "ArrowUp":
                self.open, self.active = True, n - 1
            return None
        if k == "ArrowDown":
            self.active = (self.active + 1) % n
        elif k == "ArrowUp":
            self.active = (self.active - 1) % n
        elif k == "Home":
            self.active = 0
        elif k == "End":
            self.active = n - 1
        elif k == "Escape":
            self.open, self.active = False, -1
        elif k == "Enter":
            chosen = self.items[self.active]
            self.open, self.active = False, -1
            return chosen
        return None

    def button_attrs(self):
        return {"aria-haspopup": "menu", "aria-expanded": "true" if self.open else "false"}

    def item_attrs(self, i):
        return {"role": "menuitem", "tabindex": "0" if i == self.active else "-1"}`,
why:`Custom widgets need everything a native control gives for free: keyboard behaviour, focus management and ARIA states that stay in sync. That's why the first rule of ARIA is to prefer native elements when they exist.`,
w:["Add role attributes and assume the widget is accessible.","Mirror state in ARIA; implement the pattern's keys exactly.",["aria-expanded follows self.open","ArrowDown wraps with % n","Escape closes"],"Updating the visual state but not the ARIA state, so screen readers announce 'collapsed' while the menu is open."]});

P({id:"xh16",tp:"net",c:"web.typescript",t:"Narrow, check exhaustively, validate at run time (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`TypeScript ideas in Python. <code>js_typeof(v)</code> returns what JavaScript's <code>typeof</code> would say for the equivalent value: <code>"boolean"</code>, <code>"number"</code> (ints and floats), <code>"string"</code>, <code>"undefined"</code> for <code>None</code>, <code>"function"</code> for callables, and <code>"object"</code> for everything else. <code>area(shape)</code> handles a discriminated union on <code>kind</code> (<code>"circle"</code> with <code>r</code>, <code>"rect"</code> with <code>w</code> and <code>h</code>) and raises <code>TypeError</code> for any other kind (the runtime version of a <code>never</code> check). <code>parse(schema, data)</code> validates external data like zod: schema maps a key to <code>"string"</code>, <code>"number"</code> or <code>"boolean"</code>, and a key ending in <code>?</code> is optional; it returns the data or raises <code>TypeError</code> listing the bad keys. Fill the blanks.`,
sig:"js_typeof(v) / area(shape) / parse(schema, data)",
st:R`import math

def js_typeof(v):
    if isinstance(v, bool):
        return "boolean"
    if isinstance(v, (int, float)):
        return "number"
    if isinstance(v, str):
        return "string"
    if v is None:
        return "undefined"
    if ___(v):
        return "function"
    return "object"

def area(shape):
    kind = shape["kind"]
    if kind == "circle":
        return round(math.pi * shape["r"] ** 2, 2)
    if kind == "rect":
        return shape["w"] * shape["h"]
    raise ___("unhandled kind: " + kind)

def parse(schema, data):
    bad = []
    for key, typ in schema.items():
        name = key.rstrip("?")
        if name not in data:
            if not key.endswith(___):
                bad.append(name)
        elif js_typeof(data[name]) ___ typ:
            bad.append(name)
    if bad:
        raise TypeError("invalid: " + ", ".join(bad))
    return data`,
setup:R`PRODUCT = {"id": "number", "title": "string", "price": "number", "onSale?": "boolean"}

def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__ + ": " + str(e)
    return "no error"`,
T:[["[js_typeof(x) for x in [True, 1, 2.5, 'a', None, len, [], {}]]","['boolean', 'number', 'number', 'string', 'undefined', 'function', 'object', 'object']"],["[area({'kind': 'circle', 'r': 1}), area({'kind': 'rect', 'w': 2, 'h': 3})]","[3.14, 6]"],["err(lambda: area({'kind': 'triangle'}))","'TypeError: unhandled kind: triangle'"],["parse(PRODUCT, {'id': 1, 'title': 'Mug', 'price': 9.5})","{'id': 1, 'title': 'Mug', 'price': 9.5}"],["err(lambda: parse(PRODUCT, {'id': 1, 'price': '9.99', 'onSale': 'yes'}))","'TypeError: invalid: title, price, onSale'"],["err(lambda: parse(PRODUCT, {'id': True, 'title': 'x', 'price': 1}))","'TypeError: invalid: id'"]],
h:["Functions are the values you can call.","Optional keys end with a question mark.","The value's type must match the schema's."],
sol:R`import math

def js_typeof(v):
    if isinstance(v, bool):
        return "boolean"
    if isinstance(v, (int, float)):
        return "number"
    if isinstance(v, str):
        return "string"
    if v is None:
        return "undefined"
    if callable(v):
        return "function"
    return "object"

def area(shape):
    kind = shape["kind"]
    if kind == "circle":
        return round(math.pi * shape["r"] ** 2, 2)
    if kind == "rect":
        return shape["w"] * shape["h"]
    raise TypeError("unhandled kind: " + kind)

def parse(schema, data):
    bad = []
    for key, typ in schema.items():
        name = key.rstrip("?")
        if name not in data:
            if not key.endswith("?"):
                bad.append(name)
        elif js_typeof(data[name]) != typ:
            bad.append(name)
    if bad:
        raise TypeError("invalid: " + ", ".join(bad))
    return data`,
why:`Static types catch mistakes in your own code; narrowing and exhaustive checks make unions safe; runtime validation guards the boundary where data comes from outside. A TypeScript code base needs all three.`,
w:["Assume the data matches its declared type.","typeof-style narrowing, a raising default branch, and a schema check for external data.",["callable(v) → function","raise TypeError for unknown kinds","optional keys end in ?","typeof mismatch → invalid"],"Checking isinstance(v, int) before bool, so True counts as a number."]});

P({id:"xh17",tp:"net",c:"web.graphql",t:"Fix the N+1 resolver",d:"E",pr:1,kind:"bug",
p:`<code>resolve_posts(posts, db, sel, max_depth=4)</code> resolves a GraphQL-style selection over a list of posts. <code>sel</code> maps field → <code>None</code> (scalar) or a sub-selection; the only nested field is <code>author</code>. Rules: reject queries deeper than <code>max_depth</code> with <code>ValueError</code> (<code>depth</code> counts levels: <code>{"title": None}</code> is 1); load all needed authors with <b>one</b> call to <code>db.get_users(ids)</code> using the distinct author ids in sorted order (and no call if <code>author</code> isn't selected); a field missing from a post or author resolves to <code>None</code>. There are three bugs.`,
sig:"depth(sel) / resolve_posts(posts, db, sel, max_depth=4)",
st:R`def depth(sel):
    return max((depth(s) for s in sel.values() if s), default=0)

def resolve_posts(posts, db, sel, max_depth=4):
    if depth(sel) > max_depth:
        raise ValueError("query too deep")
    out = []
    for p in posts:
        row = {}
        for field, sub in sel.items():
            if field == "author":
                author = db.get_users([p["author"]])[p["author"]]
                row["author"] = {f: author.get(f) for f in sub}
            else:
                row[field] = p[field]
        out.append(row)
    return out`,
setup:R`class DB:
    def __init__(self):
        self.users = {1: {"name": "Ann", "email": "a@example.com"}, 2: {"name": "Bo"}}
        self.requests = []
    def get_users(self, ids):
        self.requests.append(list(ids))
        return {i: self.users[i] for i in ids}

POSTS = [{"id": 10, "title": "Hi", "author": 1}, {"id": 11, "title": "Yo", "author": 2}, {"id": 12, "author": 1}]`,
T:[["[depth({'title': None}), depth({'author': {'name': None}}), depth({'a': {'b': {'c': {'d': None}}}})]","[1, 2, 4]"],["(lambda db: (resolve_posts(POSTS, db, {'title': None, 'author': {'name': None}}), db.requests))(DB())","([{'title': 'Hi', 'author': {'name': 'Ann'}}, {'title': 'Yo', 'author': {'name': 'Bo'}}, {'title': None, 'author': {'name': 'Ann'}}], [[1, 2]])"],["(lambda db: (resolve_posts(POSTS, db, {'id': None}), db.requests))(DB())","([{'id': 10}, {'id': 11}, {'id': 12}], [])"],["(lambda db: resolve_posts(POSTS, db, {'author': {'email': None}}))(DB())","[{'author': {'email': 'a@example.com'}}, {'author': {'email': None}}, {'author': {'email': 'a@example.com'}}]"],["len(resolve_posts(POSTS, DB(), {'a': {'b': {'c': {'d': None}}}}))","3"]],
h:["A selection with only scalars is depth 1, not 0.","Load the authors once, before the loop.","Missing fields should be None, not a crash."],
sol:R`def depth(sel):
    return 1 + max((depth(s) for s in sel.values() if s), default=0)

def resolve_posts(posts, db, sel, max_depth=4):
    if depth(sel) > max_depth:
        raise ValueError("query too deep")
    authors = db.get_users(sorted({p["author"] for p in posts})) if "author" in sel else {}
    out = []
    for p in posts:
        row = {}
        for field, sub in sel.items():
            if field == "author":
                author = authors[p["author"]]
                row["author"] = {f: author.get(f) for f in sub}
            else:
                row[field] = p.get(field)
        out.append(row)
    return out`,
why:`Batching the related loads is the single most important GraphQL server optimisation, and depth limits are the cheapest protection against abusive queries. Both are easy to get subtly wrong.`,
w:["Resolve each field independently, as written in the schema.","Validate depth first, batch-load related objects once, resolve missing fields to None.",["1 + max(child depths)","one get_users with sorted distinct ids","p.get(field)"],"Batching but forgetting to de-duplicate ids, so the same author is requested several times."]});

// ---------- new ladder problems ----------
P({id:"nh18",tp:"net",c:"web.cors",t:"Same origin or not?",d:"E",pr:1,
p:`Write <code>origin(url)</code> returning the URL's origin as a string <code>"scheme://host:port"</code>, with the scheme and host lowercased and the port always written (default 80 for http, 443 for https). Then <code>same_origin(a, b)</code> returning True when two URLs have the same origin. Paths, queries and fragments don't matter. An IPv6 host keeps its square brackets, as in <code>http://[::1]:3000</code>.`,
sig:"origin(url) / same_origin(a, b)",st:R`def origin(url):
    pass

def same_origin(a, b):
    pass`,
cons:["URLs are absolute http or https URLs without user:password@"],
T:[["origin('https://Shop.Example.com/cart?x=1#top')","'https://shop.example.com:443'"],["origin('http://localhost:3000/')","'http://localhost:3000'"],["same_origin('https://a.example/x', 'https://a.example:443/y')","True"],["same_origin('http://a.example', 'https://a.example')","False"],["same_origin('https://a.example', 'https://api.a.example')","False"],["same_origin('https://a.example:8443/', 'https://a.example/')","False"]],
h:["Split off the scheme, then take everything up to the first /, ? or #."],
sol:R`import re

def origin(url):
    scheme, _, rest = url.partition("://")
    scheme = scheme.lower()
    auth = re.split(r"[/?#]", rest, maxsplit=1)[0]
    host, port = re.fullmatch(r"(\[.*\]|[^:]*):?(.*)", auth).groups()      # [::1] has colons of its own
    port = int(port) if port else {"http": 80, "https": 443}[scheme]
    return scheme + "://" + host.lower() + ":" + str(port)

def same_origin(a, b):
    return origin(a) == origin(b)`,
why:`Every CORS, cookie and postMessage decision starts with this comparison. Subdomains, schemes and ports all make a different origin, which surprises people who think "same site" is enough.`,
w:["Compare host names only.","Normalise to scheme://host:port with default ports, then compare.",["split scheme at ://","authority ends at / ? or #","default port from scheme","lowercase"],"Ignoring the port or scheme, so http and https (or :8080) look the same."]});

P({id:"nh19",tp:"net",c:"web.cors",t:"Count the preflights (with caching)",d:"H",pr:2,
p:`Simulate a browser's preflight cache for one API. <code>requests</code> is a list of <code>(t, origin, method, headers)</code> in time order (header names in any case). The server <code>policy</code> has <code>origins</code>, <code>methods</code>, <code>headers</code> (lowercase), and <code>max_age</code>. A request is simple if its method is GET, HEAD or POST and all its headers are in <code>{accept, accept-language, content-language, content-type}</code>; simple requests never preflight and are allowed if the origin is listed. For other requests, the browser first looks in its cache: an entry for the origin, still valid at time <code>t</code> (<code>t &lt; expiry</code>), that lists the method and every header means no preflight. Otherwise it sends a preflight: if the policy allows the origin, the method and every header, the request is allowed and the browser caches <code>(policy methods, policy headers)</code> for that origin until <code>t + min(max_age, 7200)</code> (browsers cap the cache time); if not, it's blocked and nothing is cached. Write <code>simulate(requests, policy)</code> returning <code>(preflights_sent, results)</code> where results are <code>"ok"</code> or <code>"blocked"</code>. (Real browsers keep an answer for each origin <b>and</b> URL. Here the whole API counts as one URL.)`,
sig:"simulate(requests, policy)",st:R`def simulate(requests, policy):
    pass`,
setup:R`POLICY = {"origins": ["https://app.example"], "methods": ["GET", "POST", "PUT", "DELETE"],
          "headers": ["content-type", "authorization"], "max_age": 600}`,
cons:["Up to 10⁵ requests","Times are non-decreasing integers"],
T:[["simulate([(0, 'https://app.example', 'GET', [])], POLICY)","(0, ['ok'])"],["simulate([(0, 'https://app.example', 'PUT', ['Content-Type']), (10, 'https://app.example', 'PUT', ['Content-Type']), (20, 'https://app.example', 'DELETE', ['Authorization'])], POLICY)","(1, ['ok', 'ok', 'ok'])"],["simulate([(0, 'https://app.example', 'PUT', []), (600, 'https://app.example', 'PUT', [])], POLICY)","(2, ['ok', 'ok'])"],["simulate([(0, 'https://app.example', 'PATCH', []), (1, 'https://app.example', 'PATCH', [])], POLICY)","(2, ['blocked', 'blocked'])"],["simulate([(0, 'https://evil.example', 'GET', []), (1, 'https://evil.example', 'PUT', [])], POLICY)","(1, ['blocked', 'blocked'])"],["simulate([(0, 'https://app.example', 'POST', ['X-Trace']), (5, 'https://app.example', 'GET', [])], POLICY)","(1, ['blocked', 'ok'])"],["simulate([(0, 'https://app.example', 'PUT', [])], dict(POLICY, max_age=86400)) == simulate([(0, 'https://app.example', 'PUT', [])], POLICY)","True"]],
h:["Keep a dict origin → (allowed methods, allowed headers, expiry)."],
sol:R`SIMPLE_METHODS = {"GET", "HEAD", "POST"}
SIMPLE_HEADERS = {"accept", "accept-language", "content-language", "content-type"}

def simulate(requests, policy):
    cache, sent, results = {}, 0, []
    origins, methods, headers = set(policy["origins"]), set(policy["methods"]), set(policy["headers"])
    for t, o, m, hs in requests:
        hs = [h.lower() for h in hs]
        if m in SIMPLE_METHODS and all(h in SIMPLE_HEADERS for h in hs):
            results.append("ok" if o in origins else "blocked")
            continue
        e = cache.get(o)
        if e and t < e[2] and m in e[0] and all(h in e[1] for h in hs):
            results.append("ok")
            continue
        sent += 1
        if o in origins and m in methods and all(h in headers for h in hs):
            cache[o] = (methods, headers, t + min(policy["max_age"], 7200))
            results.append("ok")
        else:
            results.append("blocked")
    return sent, results`,
why:`Without Max-Age, a JSON API pays an extra round trip before many requests. Understanding the cache (per origin, capped, only for successes) explains both the latency and why fixing a CORS policy sometimes seems not to work until the cache expires.`,
w:["Send a preflight before every non-simple request.","Classify, check a per-origin cache, preflight on miss, cache only successes with a capped expiry.",["simple → no preflight","cache hit: valid, method and headers covered","success caches policy lists until t + min(max_age, 7200)","failures not cached"],"Caching failed preflights, or forgetting the cap so a huge Max-Age seems to last a day."]});

P({id:"nh20",tp:"net",c:"web.websockets",t:"Answer the WebSocket handshake",d:"E",pr:1,
p:`Write <code>accept(key)</code> returning the <code>Sec-WebSocket-Accept</code> value for a client's <code>Sec-WebSocket-Key</code>: append the GUID <code>258EAFA5-E914-47DA-95CA-C5AB0DC85B11</code>, take the SHA-1 digest, and base64-encode it. Then <code>is_upgrade(headers)</code>: True if the request (a dict with header names in any case) has <code>Upgrade: websocket</code> (any case), a <code>Connection</code> header whose comma-separated tokens include <code>upgrade</code> (any case), <code>Sec-WebSocket-Version: 13</code>, and a key.`,
sig:"accept(key) / is_upgrade(headers)",st:R`def accept(key):
    pass

def is_upgrade(headers):
    pass`,
T:[["accept('dGhlIHNhbXBsZSBub25jZQ==')","'s3pPLMBiTxaQ9kYGzzhZRbK+xOo='"],["len(accept('AQIDBAUGBwgJCgsMDQ4PEA=='))","28"],["is_upgrade({'Upgrade': 'websocket', 'Connection': 'Upgrade', 'Sec-WebSocket-Version': '13', 'Sec-WebSocket-Key': 'x'})","True"],["is_upgrade({'upgrade': 'WebSocket', 'connection': 'keep-alive, Upgrade', 'sec-websocket-version': '13', 'sec-websocket-key': 'x'})","True"],["is_upgrade({'Upgrade': 'websocket', 'Connection': 'keep-alive', 'Sec-WebSocket-Version': '13', 'Sec-WebSocket-Key': 'x'})","False"],["is_upgrade({'Upgrade': 'websocket', 'Connection': 'Upgrade', 'Sec-WebSocket-Version': '8', 'Sec-WebSocket-Key': 'x'})","False"]],
h:["Lowercase the header names first, then check each condition."],
sol:R`import base64, hashlib

GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11"

def accept(key):
    return base64.b64encode(hashlib.sha1((key + GUID).encode()).digest()).decode()

def is_upgrade(headers):
    h = {k.lower(): v for k, v in headers.items()}
    tokens = [t.strip().lower() for t in h.get("connection", "").split(",")]
    return (h.get("upgrade", "").lower() == "websocket" and "upgrade" in tokens
            and h.get("sec-websocket-version") == "13" and "sec-websocket-key" in h)`,
why:`Every WebSocket server performs this check before switching protocols. The key exchange isn't security; it just makes sure both sides really intend to speak WebSocket and that caches don't replay the response.`,
w:["Accept any request with an Upgrade header.","Case-insensitive headers, token list for Connection, version 13, then SHA-1 + GUID for the accept value.",["sha1(key + GUID), base64","lowercase names","Connection tokens include upgrade","version must be 13"],"Comparing the whole Connection header to 'Upgrade', which fails for 'keep-alive, Upgrade'."]});

P({id:"nh21",tp:"net",c:"web.perf",t:"Which cached files does a deploy invalidate?",d:"H",pr:2,
p:`Build output is fingerprinted: each file's public name is <code>stem.HASH.ext</code>, where HASH is the first 8 hex characters of the SHA-256 of the file's content <b>with every dependency's public name appended</b>, as <code>content + "|" + "|".join(dependency public names in order)</code> (encoded as UTF-8). So when a file changes, every file that imports it (directly or indirectly) changes name too. <code>files</code> maps a name to <code>(content, [dependency names])</code>; there are no cycles. Write <code>build(files)</code> returning name → public name, and <code>changed(old, new)</code> returning the sorted names whose public name differs between two builds (including files that only exist in one of them).`,
sig:"build(files) / changed(old, new)",st:R`def build(files):
    pass

def changed(old, new):
    pass`,
setup:R`V1 = {"index.html": ("<html>", ["app.js", "app.css"]), "app.js": ("main()", ["utils.js", "logo.svg"]),
      "utils.js": ("helpers v1", []), "app.css": ("body{}", ["logo.svg"]), "logo.svg": ("<svg>", [])}
V2 = dict(V1, **{"utils.js": ("helpers v2", [])})
V3 = dict(V1, **{"logo.svg": ("<svg/>", [])})`,
cons:["Up to 10⁴ files","No dependency cycles, and no chain of imports with more than 200 files"],
T:[["build({'a.css': ('x', [])})['a.css']","'a.a10629cf.css'"],["sorted(build(V1)) == sorted(V1)","True"],["build(V1)['app.js'].startswith('app.') and build(V1)['app.js'].endswith('.js') and len(build(V1)['app.js']) == 15","True"],["changed(V1, V2)","['app.js', 'index.html', 'utils.js']"],["changed(V1, V3)","['app.css', 'app.js', 'index.html', 'logo.svg']"],["changed(V1, V1)","[]"],["changed(V1, dict(V1, **{'extra.js': ('x', [])}))","['extra.js']"]],
h:["A file's name depends on its dependencies' names, so compute dependencies first (memoised recursion)."],
sol:R`import hashlib

def build(files):
    memo = {}

    def name(f):
        if f not in memo:
            content, deps = files[f]
            raw = content + "|" + "|".join(name(d) for d in deps)
            h = hashlib.sha256(raw.encode()).hexdigest()[:8]
            stem, ext = f.rsplit(".", 1)
            memo[f] = stem + "." + h + "." + ext
        return memo[f]

    for f in files:
        name(f)
    return memo

def changed(old, new):
    a, b = build(old), build(new)
    return sorted(n for n in set(a) | set(b) if a.get(n) != b.get(n))`,
why:`Bundlers do this propagation for you, and it explains real deploy behaviour: changing one shared module re-downloads every chunk that imports it. Splitting rarely-changing vendor code into its own chunk keeps most of the cache warm across deploys.`,
w:["Hash each file's own content only.","Memoised recursion: dependency names first, then hash content + dependency names.",["name(dep) before hashing","content + '|' + joined dep names","compare builds over the union of keys"],"Hashing only the file's own bytes, so importers keep their old names while pointing at files that no longer exist."]});

P({id:"nh22",tp:"net",c:"web.a11y",t:"Work out the Tab order",d:"E",pr:1,
p:`Each element is a dict with <code>id</code>, <code>tag</code> and optional <code>tabindex</code> (an int), <code>disabled</code> and <code>hidden</code> (booleans). Natively focusable tags are <code>a</code> (only with an <code>href</code> key), <code>button</code>, <code>input</code>, <code>select</code> and <code>textarea</code>. Write <code>tab_order(elements)</code> returning the ids in the order the Tab key visits them: first elements with a positive tabindex, in increasing tabindex (ties in document order), then, in document order, elements with <code>tabindex</code> 0 or natively focusable ones without a tabindex. Elements with a negative tabindex, disabled form controls and hidden elements are skipped.`,
sig:"tab_order(elements)",st:R`def tab_order(elements):
    pass`,
cons:["Up to 10⁴ elements"],
T:[["tab_order([{'id': 'a', 'tag': 'a', 'href': '/'}, {'id': 'b', 'tag': 'div'}, {'id': 'c', 'tag': 'button'}])","['a', 'c']"],["tab_order([{'id': 'link', 'tag': 'a'}, {'id': 'card', 'tag': 'div', 'tabindex': 0}])","['card']"],["tab_order([{'id': 'x', 'tag': 'button'}, {'id': 'y', 'tag': 'input', 'tabindex': 2}, {'id': 'z', 'tag': 'input', 'tabindex': 1}, {'id': 'w', 'tag': 'select', 'tabindex': 1}])","['z', 'w', 'y', 'x']"],["tab_order([{'id': 'p', 'tag': 'button', 'disabled': True}, {'id': 'q', 'tag': 'button', 'tabindex': -1}, {'id': 'r', 'tag': 'input', 'hidden': True}, {'id': 's', 'tag': 'textarea'}])","['s']"],["tab_order([])","[]"]],
h:["Filter out the skipped elements first, then split into the positive group and the rest."],
sol:R`NATIVE = {"button", "input", "select", "textarea"}

def tab_order(elements):
    positive, zero = [], []
    for e in elements:
        if e.get("hidden") or (e.get("disabled") and e["tag"] in NATIVE):       # a link can't be disabled
            continue
        ti = e.get("tabindex")
        if ti is None:
            if e["tag"] in NATIVE or (e["tag"] == "a" and "href" in e):
                ti = 0
            else:
                continue
        if ti < 0:
            continue
        (positive if ti > 0 else zero).append((ti, e["id"]))
    return [i for _, i in sorted(positive, key=lambda x: x[0])] + [i for _, i in zero]`,
why:`Keyboard users depend on a predictable order that matches the visual layout. Seeing the rules written out shows why positive tabindex values cause chaos and why links without href aren't reachable.`,
w:["Visit elements in document order, all of them.","Filter to focusable elements; positive tabindex first (stable sort), then the rest in order.",["skip hidden, disabled, negative","native tags (a needs href) count as 0","stable sort of positives"],"Treating an <code>&lt;a&gt;</code> without href as focusable; it isn't, which is a common bug with click-handler 'links'."]});

P({id:"nh23",tp:"net",c:"web.a11y",t:"Compute accessible names",d:"H",pr:2,
p:`Write <code>names(html)</code> using <code>html.parser.HTMLParser</code>. For every <code>button</code>, <code>a</code>, <code>input</code> (except type hidden) and <code>img</code> that has an <code>id</code>, return a dict id → its accessible name, using this simplified version of the spec, first match wins: (1) <code>aria-labelledby</code>: the text content of each referenced element (space-separated ids), joined with spaces; (2) <code>aria-label</code>; (3) for inputs, the text of a <code>&lt;label for="id"&gt;</code>, or of a <code>&lt;label&gt;</code> that wraps the input; (4) for images, <code>alt</code>; (5) for buttons and links, their text content, where an image inside contributes its <code>alt</code>; (6) <code>title</code>; otherwise <code>""</code>. Text is whitespace-collapsed and stripped. A rule that gives an empty text is not a match: go on to the next rule.`,
sig:"names(html)",st:R`def names(html):
    pass`,
setup:R`FORM = ('<h2 id="t">Transfer money</h2>'
        '<label for="amt">Amount</label><input id="amt" type="number">'
        '<label>Note <input id="note"></label>'
        '<input id="q" aria-label="Search accounts" placeholder="Search">'
        '<input id="tok" type="hidden">'
        '<button id="go" aria-labelledby="go t">Send</button>'
        '<button id="x"><img src="close.svg" alt="Close"></button>'
        '<a id="help" href="/help">  Need   <b>help</b>? </a>'
        '<img id="logo" src="l.png" alt="Acme Bank">'
        '<button id="icon" title="Settings"><img src="cog.svg" alt=""></button>'
        '<input id="mystery">')`,
cons:["The HTML is well formed apart from void elements","ids are unique"],
T:[["names(FORM)['amt']","'Amount'"],["names(FORM)['note']","'Note'"],["names(FORM)['q']","'Search accounts'"],["'tok' in names(FORM)","False"],["names(FORM)['go']","'Send Transfer money'"],["[names(FORM)[k] for k in ('x', 'help', 'logo', 'icon', 'mystery')]","['Close', 'Need help?', 'Acme Bank', 'Settings', '']"]],
h:["Build a tree with parent links first; then text content, label lookup and the rules are small functions."],
sol:R`from html.parser import HTMLParser

VOID = {"br", "img", "input", "meta", "link", "hr"}

class Node:
    def __init__(self, tag, attrs, parent):
        self.tag, self.attrs, self.parent, self.kids = tag, attrs, parent, []

def parse(html):
    root = Node("#root", {}, None)
    order = []
    class P(HTMLParser):
        def __init__(self):
            super().__init__()
            self.cur = root
        def handle_starttag(self, tag, attrs):
            n = Node(tag, dict(attrs), self.cur)
            self.cur.kids.append(n)
            order.append(n)
            if tag not in VOID:
                self.cur = n
        def handle_endtag(self, tag):
            node = self.cur
            while node is not root and node.tag != tag:
                node = node.parent
            if node is not root:
                self.cur = node.parent
        def handle_data(self, data):
            self.cur.kids.append(data)
    P().feed(html)
    return order

def clean(s):
    return " ".join(s.split())

def text(n):
    parts = []
    for k in n.kids:
        if isinstance(k, str):
            parts.append(k)
        elif k.tag == "img":
            parts.append(" " + (k.attrs.get("alt") or "") + " ")
        else:
            parts.append(text(k))
    return clean("".join(parts))

def names(html):
    order = parse(html)
    by_id = {n.attrs["id"]: n for n in order if n.attrs.get("id")}
    labels = [n for n in order if n.tag == "label"]
    out = {}
    for n in order:
        if n.tag not in ("button", "a", "input", "img") or not n.attrs.get("id"):
            continue
        if n.tag == "input" and n.attrs.get("type") == "hidden":
            continue
        a = n.attrs
        name = ""
        if a.get("aria-labelledby"):
            name = clean(" ".join(text(by_id[i]) for i in a["aria-labelledby"].split() if i in by_id))
        if not name and a.get("aria-label"):
            name = clean(a["aria-label"])
        if not name and n.tag == "input":
            for lab in labels:
                if lab.attrs.get("for") == a["id"]:
                    name = text(lab)
            p = n.parent
            while not name and p is not None:
                if p.tag == "label":
                    name = text(p)
                p = p.parent
        if not name and n.tag == "img":
            name = clean(a.get("alt") or "")
        if not name and n.tag in ("button", "a"):
            name = text(n)
        if not name and a.get("title"):
            name = clean(a["title"])
        out[a["id"]] = name
    return out`,
why:`This is (a simplified) accname algorithm that browsers run for every control. It's why an icon-only button needs alt text or aria-label, why placeholder isn't a label, and why aria-labelledby can combine a heading and a field into one name.`,
w:["Use the visible text near each control.","Tree with parents; apply the precedence: labelledby, aria-label, label, alt, content, title.",["recursive text with img alt","label[for] or wrapping label","first non-empty rule wins","skip hidden inputs"],"Using placeholder as the name, or forgetting that an image inside a button contributes its alt."]});

P({id:"nh24",tp:"net",c:"web.typescript",t:"Is the switch exhaustive?",d:"E",pr:1,
p:`A discriminated union is described by the list of its <code>kind</code> values, and a <code>switch</code> by the list of cases it handles. Write <code>check_switch(union, cases)</code> returning a dict with <code>"missing"</code>: the kinds not handled (in union order), <code>"impossible"</code>: cases that aren't in the union, which TypeScript reports as errors (in case order), and <code>"exhaustive"</code>: True when nothing is missing.`,
sig:"check_switch(union, cases)",st:R`def check_switch(union, cases):
    pass`,
T:[["check_switch(['circle', 'square'], ['circle', 'square'])","{'missing': [], 'impossible': [], 'exhaustive': True}"],["check_switch(['circle', 'square', 'triangle'], ['square', 'circle'])","{'missing': ['triangle'], 'impossible': [], 'exhaustive': False}"],["check_switch(['loading', 'ok', 'error'], ['ok', 'eror', 'loading'])","{'missing': ['error'], 'impossible': ['eror'], 'exhaustive': False}"],["check_switch([], [])","{'missing': [], 'impossible': [], 'exhaustive': True}"]],
h:["Two set differences, keeping the original order."],
sol:R`def check_switch(union, cases):
    u, c = set(union), set(cases)
    missing = [k for k in union if k not in c]
    impossible = [k for k in cases if k not in u]
    return {"missing": missing, "impossible": impossible, "exhaustive": not missing}`,
why:`Exhaustiveness checking is one of TypeScript's biggest wins: add a new state to a union and the compiler lists every place that must handle it, while typos in case labels are caught too.`,
w:["Trust code review to notice missing cases.","Compare the union's kinds with the handled cases in both directions.",["missing = union − cases","impossible = cases − union","exhaustive = no missing"],"Using sets for the output, which loses the order and makes reports unstable."]});

P({id:"nh25",tp:"net",c:"web.typescript",t:"Is this type assignable to that one?",d:"H",pr:2,
p:`Types are written in Python: <code>"string"</code>, <code>"number"</code>, <code>"boolean"</code>, <code>"null"</code>, <code>"unknown"</code>, <code>"any"</code>; a literal <code>("lit", value)</code> (its base type is string, number or boolean by the value; booleans are not numbers); an array <code>[T]</code>; a union as a tuple of types; an object type as a dict whose keys may end in <code>?</code> (optional). Write <code>assignable(src, dst)</code> following TypeScript's structural rules: everything is assignable to <code>unknown</code> and <code>any</code>, and <code>any</code> is assignable to everything; a literal is assignable to an equal literal and to its base type; a union <code>src</code> needs <b>every</b> member assignable to <code>dst</code>; a union <code>dst</code> needs <code>src</code> assignable to <b>some</b> member; arrays compare element types; for objects, every required key of <code>dst</code> must be a required key of <code>src</code> with an assignable type, every optional key of <code>dst</code> that <code>src</code> has (required or optional) must be assignable, and extra keys in <code>src</code> are fine.`,
sig:"assignable(src, dst)",st:R`def assignable(src, dst):
    pass`,
setup:R`USER = {"id": "number", "name": "string", "email?": "string"}
ADMIN = {"id": "number", "name": "string", "email": "string", "level": ("lit", 3)}`,
cons:["Types nest at most 20 levels deep"],
T:[["[assignable('string', 'unknown'), assignable('any', 'number'), assignable('number', 'string')]","[True, True, False]"],["[assignable(('lit', 'draft'), 'string'), assignable(('lit', True), 'number'), assignable(('lit', 3), ('lit', 3))]","[True, False, True]"],["[assignable((('lit', 'a'), ('lit', 'b')), 'string'), assignable('string', (('lit', 'a'), ('lit', 'b')))]","[True, False]"],["[assignable('null', ('string', 'null')), assignable(('string', 'null'), 'string')]","[True, False]"],["[assignable(ADMIN, USER), assignable(USER, ADMIN)]","[True, False]"],["[assignable({'id': 'number', 'email?': 'string'}, {'id': 'number', 'email': 'string'}), assignable({'id': 'number', 'email': 'number'}, {'id': 'number', 'email?': 'string'})]","[False, False]"],["[assignable([('lit', 1)], ['number']), assignable(['number'], [('lit', 1)]), assignable([USER], [{'id': 'number'}])]","[True, False, True]"]],
h:["Handle the special cases in order: any/unknown, union on the left, union on the right, then by shape."],
sol:R`def is_lit(t):
    return isinstance(t, tuple) and len(t) == 2 and t[0] == "lit"

def base(t):
    v = t[1]
    if isinstance(v, bool):
        return "boolean"
    if isinstance(v, (int, float)):
        return "number"
    return "string"

def fields(obj):
    return {k.rstrip("?"): (v, k.endswith("?")) for k, v in obj.items()}

def assignable(src, dst):
    if dst in ("unknown", "any") or src == "any":
        return True
    if isinstance(src, tuple) and not is_lit(src):
        return all(assignable(m, dst) for m in src)
    if isinstance(dst, tuple) and not is_lit(dst):
        return any(assignable(src, m) for m in dst)
    if is_lit(src):
        if is_lit(dst):
            return src[1] == dst[1] and base(src) == base(dst)
        return dst == base(src)
    if is_lit(dst):
        return False
    if isinstance(src, str) or isinstance(dst, str):
        return src == dst
    if isinstance(src, list) and isinstance(dst, list):
        return assignable(src[0], dst[0])
    if isinstance(src, dict) and isinstance(dst, dict):
        s, d = fields(src), fields(dst)
        for k, (t, optional) in d.items():
            if k not in s:
                if not optional:
                    return False
                continue
            st, s_opt = s[k]
            if s_opt and not optional:
                return False
            if not assignable(st, t):
                return False
        return True
    return False`,
why:`These rules explain most TypeScript error messages: why a wider type can't go where a narrower one is expected, why <code>string | null</code> isn't a <code>string</code>, and why an object with extra fields is still fine.`,
w:["Compare type names for equality.","Top types first, then unions (all on the left, any on the right), literals, arrays, then objects key by key.",["unknown/any shortcuts","union src: all; union dst: any","literal → equal literal or base type","objects: required keys required, optional keys checked if present"],"Treating a union on the left as 'some member fits', which lets string | null pass as string."]});

P({id:"nh26",tp:"net",c:"web.graphql",t:"What did that REST call over-fetch?",d:"E",pr:1,
p:`A screen needs only some fields of an API response. Write <code>overfetch(response, needed)</code> returning, sorted, the dotted paths of every leaf field in <code>response</code> that the screen doesn't need. <code>needed</code> is a list of dotted paths such as <code>"user.name"</code>; needing a path also needs everything under it. Nested dicts make dotted paths; a list of dicts is treated as its items' fields (no index in the path); other values are leaves. An empty list is a leaf, too; an empty dict has no fields, so it adds nothing.`,
sig:"overfetch(response, needed)",st:R`def overfetch(response, needed):
    pass`,
setup:R`RESP = {"user": {"id": 1, "name": "Ann", "email": "a@example.com", "address": {"city": "Oslo", "zip": "0150"}},
        "posts": [{"title": "Hi", "body": "long", "likes": 3}, {"title": "Yo", "body": "more", "likes": 1}],
        "meta": {"version": 2}}`,
T:[["overfetch(RESP, ['user.name', 'posts.title'])","['meta.version', 'posts.body', 'posts.likes', 'user.address.city', 'user.address.zip', 'user.email', 'user.id']"],["overfetch(RESP, ['user', 'posts', 'meta'])","[]"],["overfetch(RESP, ['user.address'])","['meta.version', 'posts.body', 'posts.likes', 'posts.title', 'user.email', 'user.id', 'user.name']"],["overfetch({'a': 1}, [])","['a']"],["overfetch({'tags': ['x', 'y']}, [])","['tags']"]],
h:["Collect all leaf paths with a recursive walk, then drop those covered by a needed path."],
sol:R`def overfetch(response, needed):
    leaves = set()

    def walk(v, prefix):
        if isinstance(v, dict):
            for k, x in v.items():
                walk(x, prefix + "." + k if prefix else k)
        elif isinstance(v, list) and v and all(isinstance(x, dict) for x in v):
            for x in v:
                walk(x, prefix)
        else:
            leaves.add(prefix)

    walk(response, "")
    return sorted(p for p in leaves if not any(p == n or p.startswith(n + ".") for n in needed))`,
why:`On mobile networks the unused fields cost real bytes and parse time. GraphQL fixes this by letting the client name exactly the fields it needs; this function shows how much a fixed REST response wastes.`,
w:["Count top-level keys only.","Enumerate leaf paths, then remove those covered by a needed prefix.",["dotted paths for dicts","lists of dicts share the prefix","covered = equal or prefix + '.'"],"Matching prefixes without the dot, so needing 'user.name' also covers 'user.nameplate'."]});

P({id:"nh27",tp:"net",c:"web.graphql",t:"Encode and decode Protocol Buffers",d:"H",pr:2,
p:`Implement the core of the protobuf wire format used by gRPC. <code>encode_varint(n)</code>: an unsigned int in 7-bit groups, least significant group first, with the top bit (0x80) set on every byte except the last. <code>decode_varint(data, i)</code> returns <code>(value, next_index)</code> starting at index <code>i</code>. <code>encode(fields)</code> takes a list of <code>(field_number, value)</code>: an int (non-negative) is written as tag <code>(field_number &lt;&lt; 3) | 0</code> then the varint; a str is written as tag <code>(field_number &lt;&lt; 3) | 2</code>, then the UTF-8 byte length as a varint, then the bytes. <code>decode(data)</code> returns the list of <code>(field_number, value)</code>, decoding wire type 2 as UTF-8 text, and raises <code>ValueError</code> for any other wire type.`,
sig:"encode_varint(n) / decode_varint(data, i) / encode(fields) / decode(data)",st:R`def encode_varint(n):
    pass

def decode_varint(data, i):
    pass

def encode(fields):
    pass

def decode(data):
    pass`,
setup:R`def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
cons:["Integers are 0 ≤ n < 2⁶⁴","Field numbers are 1 to 2²⁹ − 1"],
T:[["[encode_varint(1).hex(), encode_varint(150).hex(), encode_varint(300).hex(), encode_varint(0).hex()]","['01', '9601', 'ac02', '00']"],["decode_varint(bytes.fromhex('ff01ac02'), 2)","(300, 4)"],["encode([(1, 150)]).hex()","'089601'"],["encode([(2, 'testing')]).hex()","'120774657374696e67'"],["decode(encode([(1, 42), (2, 'héllo'), (3, 300), (2, 'x')]))","[(1, 42), (2, 'héllo'), (3, 300), (2, 'x')]"],["decode_varint(encode_varint(2 ** 63 + 5), 0)","(9223372036854775813, 10)"],["err(lambda: decode(bytes([0x0D, 0, 0, 0, 0])))","'ValueError'"]],
h:["Varint: loop taking n & 0x7F and shifting right by 7. Tags are themselves varints."],
sol:R`def encode_varint(n):
    out = bytearray()
    while n >= 0x80:
        out.append((n & 0x7F) | 0x80)
        n >>= 7
    out.append(n)
    return bytes(out)

def decode_varint(data, i):
    value, shift = 0, 0
    while True:
        b = data[i]
        i += 1
        value |= (b & 0x7F) << shift
        if not b & 0x80:
            return value, i
        shift += 7

def encode(fields):
    out = bytearray()
    for num, v in fields:
        if isinstance(v, int):
            out += encode_varint(num << 3 | 0) + encode_varint(v)
        else:
            b = v.encode()
            out += encode_varint(num << 3 | 2) + encode_varint(len(b)) + b
    return bytes(out)

def decode(data):
    out, i = [], 0
    while i < len(data):
        tag, i = decode_varint(data, i)
        num, wire = tag >> 3, tag & 7
        if wire == 0:
            v, i = decode_varint(data, i)
        elif wire == 2:
            n, i = decode_varint(data, i)
            v = data[i:i + n].decode()
            i += n
        else:
            raise ValueError("unsupported wire type " + str(wire))
        out.append((num, v))
    return out`,
why:`The examples (150 → <code>08 96 01</code>, "testing" → <code>12 07 …</code>) are straight from the protobuf documentation. Field numbers, not names, go on the wire, which is why protobuf messages are small and why you must never reuse a field number when evolving a schema.`,
w:["Write numbers as text with separators, like JSON.","Varints for numbers and tags; length-prefixed bytes for strings; decode by reading tag, then value by wire type.",["7-bit groups, low first, 0x80 continuation","tag = field << 3 | wire type","strings: varint length + UTF-8 bytes","unknown wire type → ValueError"],"Using the character count instead of the UTF-8 byte length for strings like 'héllo'."]});

// ---------- constraints for the older problems ----------
PX("wb20",{cons:["Payloads are at most 65,535 bytes","mask is None or 4 bytes"]});

}
