// Security: each lesson's exercise (fill the blanks / fix the bugs), new ladder problems so every lesson
// has an understand → use → think-it-through set, and 3-level hints for the older problems.
{
P({id:"xh32",tp:"eng",c:"sec.intro",t:"Risk scores, layered defences and least privilege (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Four security-basics helpers. <code>score(likelihood, impact)</code> multiplies the two 1–5 ratings. <code>level(s)</code> maps a score to <code>"critical"</code> (≥ 20), <code>"high"</code> (≥ 12), <code>"medium"</code> (≥ 6) or <code>"low"</code>. <code>through(layers)</code> is the probability that an attack gets past every independent layer, given each layer's chance of stopping it, rounded to 4. <code>excess(granted, needed)</code> lists the granted permissions the job doesn't need, sorted. Fill the blanks.`,
sig:"score(l, i) / level(s) / through(layers) / excess(granted, needed)",
st:R`def score(likelihood, impact):
    return likelihood ___ impact

def level(s):
    if s >= 20:
        return "critical"
    if s >= 12:
        return "high"
    if s >= ___:
        return "medium"
    return "low"

def through(layers):
    p = 1.0
    for stops in layers:
        p *= ___ - stops
    return round(p, 4)

def excess(granted, needed):
    return sorted(set(granted) ___ set(needed))`,
T:[["[score(4, 5), score(2, 3)]","[20, 6]"],["[level(25), level(16), level(6), level(5)]","['critical', 'high', 'medium', 'low']"],["[through([0.9, 0.5, 0.6]), through([]), through([0.99])]","[0.02, 1.0, 0.01]"],["excess(['orders:read', 'orders:write', 'users:delete'], ['orders:read'])","['orders:write', 'users:delete']"],["excess(['a'], ['a', 'b'])","[]"]],
h:["Risk is likelihood times impact.","Medium starts at 6.","Each layer lets through 1 − its stop probability; extra permissions are a set difference."],
hz:["Risk = likelihood × impact, bucketed into levels. Independent layers multiply their failure probabilities, which is why several imperfect defences beat one strong one. Least privilege means removing every granted permission the job doesn't use.","Multiply the ratings. The medium threshold is the third bound in the description. A layer lets an attack through with probability one minus its stopping probability. The excess is what's granted but not needed: a set difference.","Blanks: <code>*</code>, <code>6</code>, <code>1</code>, <code>-</code>."],
sol:R`def score(likelihood, impact):
    return likelihood * impact

def level(s):
    if s >= 20:
        return "critical"
    if s >= 12:
        return "high"
    if s >= 6:
        return "medium"
    return "low"

def through(layers):
    p = 1.0
    for stops in layers:
        p *= 1 - stops
    return round(p, 4)

def excess(granted, needed):
    return sorted(set(granted) - set(needed))`,
why:`Three ideas from every security fundamentals course in a few lines: rank risks to decide what to fix first, stack independent defences, and strip permissions down to what's needed.`,
w:["Treat every risk as equally urgent.","Score and bucket risks; multiply layer failure rates; diff granted against needed.",["likelihood * impact","medium ≥ 6","p *= 1 - stops","granted − needed"],"Adding layer effectiveness instead of multiplying failure probabilities."]});

P({id:"xh33",tp:"eng",c:"sec.owasp",t:"Fix the broken access control",d:"E",pr:1,kind:"bug",
p:`An orders API. <code>is_admin(user)</code> is True only when the user's role is exactly <code>"admin"</code>. <code>get_order(orders, user, order_id)</code> returns the order if it exists and the user owns it or is an admin, otherwise <code>None</code> (so outsiders can't tell whether an id exists). <code>list_orders(orders, user, requested_user_id)</code> returns sorted order ids: an admin sees the orders of <code>requested_user_id</code> (all orders if it's None); anyone else sees only their own, whatever they request. There are three bugs.`,
sig:"is_admin(user) / get_order(orders, user, order_id) / list_orders(orders, user, requested_user_id)",
st:R`def is_admin(user):
    return user.get("role", "") in "admin"

def get_order(orders, user, order_id):
    order = orders.get(order_id)
    if order is None:
        return None
    return order

def list_orders(orders, user, requested_user_id):
    if is_admin(user) and requested_user_id is None:
        return sorted(orders)
    return sorted(i for i, o in orders.items() if o["owner"] == requested_user_id)`,
setup:R`ORDERS = {1041: {"owner": 7, "total": 30}, 1042: {"owner": 9, "total": 12}, 1043: {"owner": 7, "total": 5}}
ANN = {"id": 7, "role": "customer"}
BO = {"id": 9}
ADMIN = {"id": 1, "role": "admin"}`,
T:[["[is_admin(ADMIN), is_admin(ANN), is_admin(BO), is_admin({'role': 'ad'})]","[True, False, False, False]"],["[get_order(ORDERS, ANN, 1041)['total'], get_order(ORDERS, ANN, 1042), get_order(ORDERS, ANN, 9999)]","[30, None, None]"],["get_order(ORDERS, ADMIN, 1042)['owner']","9"],["[list_orders(ORDERS, ANN, 9), list_orders(ORDERS, ANN, None), list_orders(ORDERS, BO, 7)]","[[1041, 1043], [1041, 1043], [1042]]"],["[list_orders(ORDERS, ADMIN, None), list_orders(ORDERS, ADMIN, 9)]","[[1041, 1042, 1043], [1042]]"]],
h:["What does <code>\"\" in \"admin\"</code> evaluate to?","Who may see an order once it's found?","Whose id should a non-admin's list use?"],
hz:["Access control must be decided on the server for every object and every list, from the authenticated user, never from ids the client chooses. Role checks must be exact comparisons.","<code>is_admin</code> uses substring membership, so a missing role (<code>\"\"</code>) or <code>\"ad\"</code> counts as admin. <code>get_order</code> returns any existing order without checking the owner (an IDOR). <code>list_orders</code> filters by the requested id even for non-admins, so anyone can list anyone's orders.","Use <code>user.get(\"role\") == \"admin\"</code>; in <code>get_order</code>, return None unless <code>is_admin(user) or order[\"owner\"] == user[\"id\"]</code>; in <code>list_orders</code>, for non-admins filter by <code>user[\"id\"]</code>, and for admins by <code>requested_user_id</code> when it's given."],
sol:R`def is_admin(user):
    return user.get("role") == "admin"

def get_order(orders, user, order_id):
    order = orders.get(order_id)
    if order is None:
        return None
    if not (is_admin(user) or order["owner"] == user["id"]):
        return None
    return order

def list_orders(orders, user, requested_user_id):
    if is_admin(user):
        if requested_user_id is None:
            return sorted(orders)
        return sorted(i for i, o in orders.items() if o["owner"] == requested_user_id)
    return sorted(i for i, o in orders.items() if o["owner"] == user["id"])`,
why:`These are the three most common shapes of broken access control, the top OWASP risk: a sloppy role check, a missing ownership check on a single object, and a list endpoint that trusts a client-supplied user id.`,
w:["Check that the user is logged in and trust the ids they send.","Exact role checks; ownership or admin for every object; lists scoped to the session user.",["role == 'admin'","owner or admin, else None","non-admins: filter by user['id']"],"Returning 403 for other people's orders, which confirms they exist; None (404) reveals nothing."]});

P({id:"xh34",tp:"eng",c:"sec.sqli",t:"Parameterised queries and allow-listed sorting (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Two queries against a sqlite3 database. <code>find_users(db, city, sort)</code> returns user names in a city, ordered by <code>sort</code> if it's one of the allowed columns and by <code>name</code> otherwise; the city must be a bound parameter. <code>login(db, name, token)</code> returns the name if a user has that name and login token, else None, with both values bound. (A real app would store password hashes, not tokens; see the passwords lesson.) Fill the blanks.`,
sig:"find_users(db, city, sort) / login(db, name, token)",
st:R`SORTABLE = {"name", "city", "created"}

def find_users(db, city, sort):
    col = sort if sort ___ SORTABLE else "name"
    sql = "SELECT name FROM users WHERE city = ___ ORDER BY " + col
    return [r[0] for r in db.execute(sql, (___,)).fetchall()]

def login(db, name, token):
    row = db.execute("SELECT name FROM users WHERE name = ? AND token = ?", ___).fetchone()
    return row[0] if row else None`,
setup:R`import sqlite3
DB = sqlite3.connect(":memory:")
DB.execute("CREATE TABLE users (name TEXT, city TEXT, created INTEGER, token TEXT)")
DB.executemany("INSERT INTO users VALUES (?, ?, ?, ?)",
               [("cy", "Oslo", 3, "t-cy"), ("ann", "Oslo", 2, "t-ann"), ("bo", "Rome", 1, "t-bo"), ("admin", "Oslo", 0, "t-admin")])`,
T:[["find_users(DB, 'Oslo', 'name')","['admin', 'ann', 'cy']"],["find_users(DB, 'Oslo', 'created')","['admin', 'ann', 'cy']"],["find_users(DB, \"Oslo' OR '1'='1\", 'name')","[]"],["find_users(DB, 'Oslo', 'name; DROP TABLE users')","['admin', 'ann', 'cy']"],["[login(DB, 'ann', 't-ann'), login(DB, \"admin'--\", 'x'), login(DB, 'ann', \"' OR '1'='1\")]","['ann', None, None]"],["DB.execute('SELECT count(*) FROM users').fetchone()[0]","4"]],
h:["Identifiers go through an allow-list check.","sqlite3's placeholder is a question mark.","Parameters are passed as a tuple."],
hz:["Values go into placeholders and are passed separately, so input can't change the query's structure. Placeholders can't stand for column names, so the sort column is checked against an allow-list and replaced by a default otherwise.","Test membership of <code>sort</code> in the allowed set. Put sqlite3's positional placeholder where the city goes and pass the city in the parameter tuple. For login, pass both values as a tuple in placeholder order.","Blanks: <code>in</code>, <code>?</code>, <code>city</code>, <code>(name, token)</code>."],
sol:R`SORTABLE = {"name", "city", "created"}

def find_users(db, city, sort):
    col = sort if sort in SORTABLE else "name"
    sql = "SELECT name FROM users WHERE city = ? ORDER BY " + col
    return [r[0] for r in db.execute(sql, (city,)).fetchall()]

def login(db, name, token):
    row = db.execute("SELECT name FROM users WHERE name = ? AND token = ?", (name, token)).fetchone()
    return row[0] if row else None`,
why:`Placeholders for values and allow-lists for identifiers cover nearly every SQL injection case. The tests feed classic payloads (quote tricks, comments, stacked statements) and show they're just data.`,
w:["Escape quotes in the input yourself.","Bind every value with ?; allow-list the column name.",["sort in SORTABLE","city = ?","(city,) as parameters","(name, token)"],"Writing (city) instead of (city,): without the comma it isn't a tuple."]});

P({id:"xh35",tp:"eng",c:"sec.xss",t:"Fix the comment renderer",d:"E",pr:1,kind:"bug",
p:`<code>render(comment)</code> outputs <code>&lt;p&gt;TEXT&lt;/p&gt;&lt;a href="URL"&gt;site&lt;/a&gt;</code>. <code>escape(s)</code> must replace <code>&amp;</code>, <code>&lt;</code>, <code>&gt;</code> and <code>"</code> with <code>&amp;amp;</code>, <code>&amp;lt;</code>, <code>&amp;gt;</code> and <code>&amp;quot;</code> (ampersands first, so nothing is escaped twice). <code>safe_url(u)</code> must return the URL only if it starts with <code>http://</code> or <code>https://</code> (any letter case), otherwise <code>"#"</code>. There are three bugs.`,
sig:"escape(s) / safe_url(u) / render(comment)",
st:R`def escape(s):
    return s.replace("<", "&lt;").replace(">", "&gt;").replace("&", "&amp;")

def safe_url(u):
    return "#" if u.startswith("javascript:") else u

def render(comment):
    return ("<p>" + escape(comment["text"]) + "</p>"
            '<a href="' + escape(safe_url(comment["url"])) + '">site</a>')`,
T:[["escape('a < b & c')","'a &lt; b &amp; c'"],["escape('say \"hi\"')","'say &quot;hi&quot;'"],["[safe_url('https://ok.example'), safe_url('JavaScript:alert(1)'), safe_url('data:text/html,x'), safe_url('HTTP://A.EXAMPLE')]","['https://ok.example', '#', '#', 'HTTP://A.EXAMPLE']"],["render({'text': '<script>x()</script>', 'url': 'https://e.example/?a=1&b=2'})","'<p>&lt;script&gt;x()&lt;/script&gt;</p><a href=\"https://e.example/?a=1&amp;b=2\">site</a>'"],["render({'text': 'hi', 'url': 'https://e.example/\" onmouseover=\"x()'})","'<p>hi</p><a href=\"https://e.example/&quot; onmouseover=&quot;x()\">site</a>'"]],
h:["What happens to the &amp; in &amp;lt; if ampersands are replaced last?","Which character ends an attribute value?","Deny-lists miss variants; what's allowed?"],
hz:["Escaping must replace the ampersand first (otherwise the entities just created are escaped again) and must include the quote when output goes into an attribute. URL checks should allow known-safe schemes rather than try to block bad ones.","<code>escape</code> replaces <code>&amp;</code> last, turning <code>&amp;lt;</code> into <code>&amp;amp;lt;</code>. It also never escapes <code>\"</code>, so a URL containing a quote can break out of the href attribute and add an event handler. <code>safe_url</code> blocks only lowercase <code>javascript:</code>, so <code>JavaScript:</code> and <code>data:</code> URLs get through.","<code>s.replace(\"&amp;\", \"&amp;amp;\").replace(\"&lt;\", \"&amp;lt;\").replace(\"&gt;\", \"&amp;gt;\").replace('\"', \"&amp;quot;\")</code>; <code>return u if u.lower().startswith((\"http://\", \"https://\")) else \"#\"</code>."],
sol:R`def escape(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")

def safe_url(u):
    return u if u.lower().startswith(("http://", "https://")) else "#"

def render(comment):
    return ("<p>" + escape(comment["text"]) + "</p>"
            '<a href="' + escape(safe_url(comment["url"])) + '">site</a>')`,
why:`Hand-written escaping is where XSS bugs hide: the wrong order mangles output, a missing quote lets input escape an attribute, and a scheme deny-list misses capitalisation and other dangerous schemes. That's why templating engines that escape by default are the real-world answer.`,
w:["Strip <script> tags and hope.","Escape & first and include quotes; allow only http(s) URLs.",["& replaced first","escape \"","allow-list schemes, case-insensitive"],"Escaping for HTML text but forgetting quotes inside attributes."]});

P({id:"xh36",tp:"eng",c:"sec.csrf",t:"SameSite, tokens and Origin checks (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`CSRF defences. <code>cookie_sent(samesite, same_site, top_level_get)</code>: <code>"None"</code> always sends the cookie, any mode sends it for same-site requests, and <code>"Lax"</code> also sends it on cross-site top-level GET navigations. <code>token_ok(expected, given)</code> compares the session's token with the submitted one in constant time and is False if either is missing. <code>origin_ok(origin, site)</code> requires an Origin header equal to the site. <code>accept(method, origin, site, expected, given)</code> accepts safe methods (GET, HEAD, OPTIONS) and otherwise requires both the Origin check and the token. Fill the blanks.`,
sig:"cookie_sent(...) / token_ok(expected, given) / origin_ok(origin, site) / accept(...)",
st:R`import hmac

SAFE = ("GET", "HEAD", "OPTIONS")

def cookie_sent(samesite, same_site, top_level_get):
    if samesite == "None" or same_site:
        return True
    return samesite == ___ and top_level_get

def token_ok(expected, given):
    return bool(expected and given) and hmac.___(expected, given)

def origin_ok(origin, site):
    return origin is not None and origin ___ site

def accept(method, origin, site, expected, given):
    if method in ___:
        return True
    return origin_ok(origin, site) and token_ok(expected, given)`,
setup:R`SITE = "https://bank.example"`,
T:[["[cookie_sent('Lax', False, True), cookie_sent('Lax', False, False), cookie_sent('Strict', False, True), cookie_sent('Strict', True, False), cookie_sent('None', False, False)]","[True, False, False, True, True]"],["[token_ok('t0k3n', 't0k3n'), token_ok('t0k3n', 'T0K3N'), token_ok('t0k3n', None), token_ok(None, None)]","[True, False, False, False]"],["[origin_ok(SITE, SITE), origin_ok('https://evil.example', SITE), origin_ok(None, SITE)]","[True, False, False]"],["[accept('GET', None, SITE, 'a', None), accept('POST', SITE, SITE, 'a', 'a'), accept('POST', 'https://evil.example', SITE, 'a', 'a'), accept('DELETE', SITE, SITE, 'a', 'b')]","[True, True, False, False]"]],
h:["Which mode allows top-level GET navigations?","hmac has a constant-time comparison.","Safe methods are listed in a constant."],
hz:["SameSite=Lax withholds cookies from cross-site subrequests and POSTs but allows top-level GET navigations. Tokens must be compared in constant time and must both be present. The Origin header of a state-changing request must be your own site. Safe methods don't change state, so they skip the checks.","Compare the mode with the Lax value. Use hmac's constant-time digest comparison function. The Origin check is an equality. The safe-method test uses the tuple defined at the top.","Blanks: <code>\"Lax\"</code>, <code>compare_digest</code>, <code>==</code>, <code>SAFE</code>."],
sol:R`import hmac

SAFE = ("GET", "HEAD", "OPTIONS")

def cookie_sent(samesite, same_site, top_level_get):
    if samesite == "None" or same_site:
        return True
    return samesite == "Lax" and top_level_get

def token_ok(expected, given):
    return bool(expected and given) and hmac.compare_digest(expected, given)

def origin_ok(origin, site):
    return origin is not None and origin == site

def accept(method, origin, site, expected, given):
    if method in SAFE:
        return True
    return origin_ok(origin, site) and token_ok(expected, given)`,
why:`SameSite cookies, Origin checks and tokens each close part of the CSRF hole; together, with GETs kept free of side effects, they make forged requests fail even when one layer is missing (an old browser, a missing header).`,
w:["Rely on SameSite alone.","Know when cookies are sent; require Origin and a constant-time token check for unsafe methods.",["Lax allows top-level GET","hmac.compare_digest","origin == site","safe methods skip checks"],"Accepting requests with no Origin header and no token because 'old browsers don't send it'."]});

// ---------- new ladder problems ----------
P({id:"nh53",tp:"eng",c:"sec.intro",t:"Residual risk after defence layers",d:"M",pr:2,
p:`Attacks are <code>(name, likelihood, impact, kind)</code> with likelihood between 0 and 1 and impact 1–5. Defence layers are <code>(name, kinds, stops)</code>: a layer acts only on attacks whose kind is in its set, and stops each with probability <code>stops</code>, independently. Write <code>residual(attacks, layers)</code> returning <code>(name, risk)</code> pairs where risk = likelihood × (probability of getting through every relevant layer) × impact, rounded to 3, sorted by risk descending then name. Then <code>best_layer(attacks, layers, candidates)</code>: the name of the candidate layer whose addition lowers the total residual risk the most (ties: alphabetical).`,
sig:"residual(attacks, layers) / best_layer(attacks, layers, candidates)",st:R`def residual(attacks, layers):
    pass

def best_layer(attacks, layers, candidates):
    pass`,
setup:R`ATTACKS = [("phishing", 0.6, 4, "credential"), ("sqli", 0.3, 5, "injection"), ("ddos", 0.4, 3, "flood"), ("stuffing", 0.5, 4, "credential")]
LAYERS = [("waf", {"injection", "flood"}, 0.5), ("mfa", {"credential"}, 0.9)]
CANDIDATES = [("rate limit", {"flood", "credential"}, 0.6), ("param queries", {"injection"}, 0.95), ("cdn", {"flood"}, 0.8)]`,
T:[["residual(ATTACKS, LAYERS)","[('sqli', 0.75), ('ddos', 0.6), ('phishing', 0.24), ('stuffing', 0.2)]"],["residual(ATTACKS, [])","[('phishing', 2.4), ('stuffing', 2.0), ('sqli', 1.5), ('ddos', 1.2)]"],["best_layer(ATTACKS, LAYERS, CANDIDATES)","'param queries'"],["best_layer(ATTACKS, [], CANDIDATES)","'rate limit'"],["residual([], LAYERS)","[]"]],
h:["For each attack, multiply (1 − stops) over the layers whose kinds include the attack's kind."],
hz:["Defence in depth is only as good as its coverage: a layer helps only against the attack types it addresses. Residual risk tells you where the remaining exposure is, and the best next investment is the control that removes the most of it.","For each attack, start with <code>through = 1</code> and multiply by <code>1 − stops</code> for each layer covering its kind. Multiply by likelihood and impact, round and sort by (−risk, name). For best_layer, compute the total residual (unrounded) with each candidate added and pick the smallest total.","<code>def risk(a, layers): name, l, i, kind = a; t = 1.0; [t := t * (1 - s) for _, ks, s in layers if kind in ks]; return l * t * i</code>. <code>min(candidates, key=lambda c: (sum(risk(a, layers + [c]) for a in attacks), c[0]))[0]</code>."],
sol:R`def _risk(attack, layers):
    _, likelihood, impact, kind = attack
    through = 1.0
    for _, kinds, stops in layers:
        if kind in kinds:
            through *= 1 - stops
    return likelihood * through * impact

def residual(attacks, layers):
    rows = [(a[0], round(_risk(a, layers), 3)) for a in attacks]
    return sorted(rows, key=lambda r: (-r[1], r[0]))

def best_layer(attacks, layers, candidates):
    def total(c):
        return sum(_risk(a, list(layers) + [c]) for a in attacks)
    return min(candidates, key=lambda c: (total(c), c[0]))[0]`,
why:`This is how security teams argue for budget: not "MFA is good" but "MFA removes 90% of our largest residual risk". The model also shows why a strong control against the wrong threat changes little.`,
w:["Add the control everyone talks about.","Multiply through-probabilities of relevant layers; compare candidates by total residual risk.",["only layers covering the kind","likelihood × through × impact","sort (−risk, name)","pick the candidate with the lowest total"],"Applying every layer to every attack, which overstates how protected you are."]});

P({id:"nh54",tp:"eng",c:"sec.intro",t:"Flag impossible travel in login logs",d:"H",pr:2,
p:`Login events are <code>(user, minute, lat, lon)</code> in any order. For each user, look at consecutive logins in time order and compute the great-circle distance with the haversine formula (Earth radius 6371 km). Flag the pair if the distance is more than 100 km and the implied speed exceeds <code>max_kmh</code> (default 900, roughly an airliner); a distance over 100 km at the same minute is always flagged. Write <code>haversine(lat1, lon1, lat2, lon2)</code> in km and <code>impossible_travel(events, max_kmh=900)</code> returning sorted <code>(user, minute1, minute2, km)</code> tuples with km rounded to the nearest integer.`,
sig:"haversine(lat1, lon1, lat2, lon2) / impossible_travel(events, max_kmh=900)",st:R`def haversine(lat1, lon1, lat2, lon2):
    pass

def impossible_travel(events, max_kmh=900):
    pass`,
setup:R`LONDON, PARIS, NYC, SYDNEY = (51.5074, -0.1278), (48.8566, 2.3522), (40.7128, -74.0060), (-33.8688, 151.2093)
EVENTS = [("ann", 600, *NYC), ("ann", 0, *LONDON), ("ann", 15, *PARIS), ("bo", 0, *LONDON), ("bo", 1000, *NYC),
          ("cy", 10, *SYDNEY), ("cy", 10, *LONDON), ("dee", 0, *PARIS), ("dee", 5, 48.86, 2.35)]`,
cons:["Up to 10⁵ events"],
T:[["round(haversine(*LONDON, *PARIS))","344"],["round(haversine(*LONDON, *NYC))","5570"],["haversine(*PARIS, *PARIS)","0.0"],["impossible_travel(EVENTS)","[('ann', 0, 15, 344), ('cy', 10, 10, 16994)]"],["impossible_travel(EVENTS, max_kmh=20000)","[('cy', 10, 10, 16994)]"],["impossible_travel([])","[]"]],
h:["Group by user, sort by minute, compare neighbours; speed = km / (minutes / 60)."],
hz:["Impossible travel is a classic detection rule: if the same account logs in from two places too far apart for the time between them, at least one login probably isn't the real user (or it's a VPN, which is why such alerts need review). Small distances are ignored because IP geolocation is imprecise.","Haversine: convert degrees to radians, compute <code>a = sin²(Δφ/2) + cos φ1 cos φ2 sin²(Δλ/2)</code> and the distance <code>2R·asin(√a)</code>. Group events per user, sort by minute, and check each consecutive pair: distance over 100 km and (same minute, or km per hour above the limit).","<code>by.setdefault(u, []).append((t, lat, lon))</code>; for each user, <code>pts.sort()</code>; for neighbours <code>(t1, a1, o1), (t2, a2, o2)</code>: <code>d = haversine(a1, o1, a2, o2)</code>; flag if <code>d &gt; 100 and (t2 == t1 or d / ((t2 - t1) / 60) &gt; max_kmh)</code>; append <code>(u, t1, t2, round(d))</code>; return sorted."],
sol:R`import math

def haversine(lat1, lon1, lat2, lon2):
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp, dl = p2 - p1, math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * 6371 * math.asin(math.sqrt(a))

def impossible_travel(events, max_kmh=900):
    by = {}
    for user, t, lat, lon in events:
        by.setdefault(user, []).append((t, lat, lon))
    out = []
    for user, pts in by.items():
        pts.sort()
        for (t1, a1, o1), (t2, a2, o2) in zip(pts, pts[1:]):
            d = haversine(a1, o1, a2, o2)
            if d > 100 and (t2 == t1 or d / ((t2 - t1) / 60) > max_kmh):
                out.append((user, t1, t2, round(d)))
    return sorted(out)`,
why:`Prevention fails eventually, so detection matters. Rules like impossible travel are how identity providers and SIEMs catch stolen credentials, and writing one shows the practical details: grouping per account, ordering by time, and thresholds that avoid noise.`,
w:["Alert on every login from a new country.","Per user, sort by time, compute haversine distance and speed between consecutive logins, flag when implausible.",["haversine with R = 6371","group per user, sort by minute","ignore ≤ 100 km","same minute or speed > max"],"Comparing all pairs instead of consecutive logins, which flags trips that had plenty of time in between."]});

P({id:"nh55",tp:"eng",c:"sec.owasp",t:"Scope every lookup to the user",d:"E",pr:1,
p:`Prevent IDOR in a document store. <code>docs</code> maps id → <code>{"owner": user_id, "shared": [user ids], "title": ...}</code>. Write <code>can_read(user, doc)</code>: admins (role <code>"admin"</code>), the owner and users in <code>shared</code> may read. <code>get_doc(docs, user, doc_id)</code> returns the doc if it exists and the user can read it, else <code>None</code> (the same answer for "missing" and "forbidden"). <code>list_titles(docs, user)</code> returns the sorted titles the user can read.`,
sig:"can_read(user, doc) / get_doc(docs, user, doc_id) / list_titles(docs, user)",st:R`def can_read(user, doc):
    pass

def get_doc(docs, user, doc_id):
    pass

def list_titles(docs, user):
    pass`,
setup:R`DOCS = {1: {"owner": 7, "shared": [9], "title": "Budget"}, 2: {"owner": 9, "shared": [], "title": "Notes"},
        3: {"owner": 5, "shared": [7, 9], "title": "Plan"}}
ANN, BO, ADMIN, EVE = {"id": 7}, {"id": 9, "role": "editor"}, {"id": 1, "role": "admin"}, {"id": 4}`,
T:[["[can_read(ANN, DOCS[1]), can_read(ANN, DOCS[2]), can_read(BO, DOCS[1]), can_read(ADMIN, DOCS[2])]","[True, False, True, True]"],["[get_doc(DOCS, ANN, 2), get_doc(DOCS, ANN, 99), get_doc(DOCS, ANN, 3)['title']]","[None, None, 'Plan']"],["[list_titles(DOCS, ANN), list_titles(DOCS, BO), list_titles(DOCS, EVE)]","[['Budget', 'Plan'], ['Budget', 'Notes', 'Plan'], []]"],["list_titles(DOCS, ADMIN)","['Budget', 'Notes', 'Plan']"]],
h:["Write the permission check once and reuse it for single lookups and lists."],
hz:["An IDOR exists wherever the server fetches an object by an id from the request without checking the requester's rights. Centralising the check in one function, and using it for both single objects and lists, keeps the rule consistent.","<code>can_read</code> returns True for admins, the owner, or a user id in the shared list. <code>get_doc</code> looks the doc up and returns it only when <code>can_read</code> agrees. <code>list_titles</code> filters all docs through the same check.","<code>return user.get(\"role\") == \"admin\" or doc[\"owner\"] == user[\"id\"] or user[\"id\"] in doc[\"shared\"]</code>; <code>d = docs.get(doc_id); return d if d is not None and can_read(user, d) else None</code>; <code>sorted(d[\"title\"] for d in docs.values() if can_read(user, d))</code>."],
sol:R`def can_read(user, doc):
    return user.get("role") == "admin" or doc["owner"] == user["id"] or user["id"] in doc["shared"]

def get_doc(docs, user, doc_id):
    d = docs.get(doc_id)
    return d if d is not None and can_read(user, d) else None

def list_titles(docs, user):
    return sorted(d["title"] for d in docs.values() if can_read(user, d))`,
why:`One permission function used everywhere is the most reliable fix for broken access control. Answering the same for missing and forbidden objects stops attackers from mapping which ids exist.`,
w:["Hide links to documents the user can't open.","One can_read rule; scope single lookups and lists through it; same answer for missing and forbidden.",["admin, owner or shared","None for missing or forbidden","filter lists with the same rule"],"Checking permissions on the detail page but forgetting the list or search endpoint."]});

P({id:"nh56",tp:"eng",c:"sec.owasp",t:"Canonicalise IP addresses before SSRF checks",d:"H",pr:2,
p:`SSRF filters that compare strings are bypassed by alternative spellings of the same address. Write <code>canonical_ip(host)</code> returning the dotted-quad IPv4 address a host string really means, following the classic <code>inet_aton</code> rules: 1 to 4 dot-separated parts, each decimal, hex (<code>0x</code> prefix) or octal (leading <code>0</code>); with fewer than 4 parts the last part fills all remaining bytes (<code>127.1</code> = 127.0.0.1, <code>2130706433</code> = 127.0.0.1); any part out of range or malformed → <code>None</code>. Bracketed or plain IPv6 is parsed with <code>ipaddress</code>; an IPv4-mapped IPv6 address returns its IPv4 form, other IPv6 their compressed form. Host names return <code>None</code>. Then <code>is_blocked(url)</code>: True if the URL's host is <code>localhost</code> (or ends with <code>.localhost</code>) or canonicalises to a private, loopback, link-local, reserved, multicast or unspecified address.`,
sig:"canonical_ip(host) / is_blocked(url)",st:R`def canonical_ip(host):
    pass

def is_blocked(url):
    pass`,
cons:["Hosts are ASCII"],
T:[["[canonical_ip(h) for h in ['127.0.0.1', '2130706433', '0x7f000001', '0177.0.0.1', '127.1', '0x7f.1']]","['127.0.0.1', '127.0.0.1', '127.0.0.1', '127.0.0.1', '127.0.0.1', '127.0.0.1']"],["[canonical_ip('10.1'), canonical_ip('192.168.257'), canonical_ip('169.254.43518')]","['10.0.0.1', '192.168.1.1', '169.254.169.254']"],["[canonical_ip('256.1.1.1'), canonical_ip('1.2.3.4.5'), canonical_ip('08.1.1.1'), canonical_ip('example.com'), canonical_ip('1..2')]","[None, None, None, None, None]"],["[canonical_ip('[::ffff:169.254.169.254]'), canonical_ip('::1'), canonical_ip('2001:db8::0:1')]","['169.254.169.254', '::1', '2001:db8::1']"],["[is_blocked(u) for u in ['http://2130706433/', 'http://0x7f.1/admin', 'http://[::ffff:10.0.0.5]/', 'http://api.localhost/', 'http://0/']]","[True, True, True, True, True]"],["[is_blocked('https://93.184.216.34/'), is_blocked('https://example.com/'), is_blocked('http://1.1.1.1:8080/x')]","[False, False, False]"]],
h:["Parse each part to an int (hex, octal or decimal); then combine: all but the last part are single bytes, the last fills the rest."],
hz:["Many network libraries accept legacy IPv4 forms: a single 32-bit number, hex and octal parts, and shortened forms. A filter that blocks the text \"127.0.0.1\" but then hands \"2130706433\" to the HTTP client is bypassed. The defence is to canonicalise (or better, resolve and connect to a checked address) before deciding.","Strip brackets; if the host contains a colon, try <code>ipaddress.ip_address</code> and return the mapped IPv4 if there is one. Otherwise split on dots (1–4 non-empty parts), parse each part (0x → base 16, leading 0 → base 8, else base 10, digits only), check that the first parts are ≤ 255 and the last fits in the remaining bytes, and build the 32-bit value.","<code>n = len(parts)</code>; <code>limit_last = 256 ** (5 - n) - 1</code>; <code>value = 0</code>; for the first n − 1 parts: <code>value = value * 256 + v</code>; then <code>value = value * 256 ** (5 - n) + last</code>; return <code>str(ipaddress.IPv4Address(value))</code>. <code>is_blocked</code>: <code>host = urlsplit(url).hostname</code>; check localhost names, then the canonical address's <code>is_private</code>, <code>is_loopback</code>, <code>is_link_local</code>, <code>is_reserved</code>, <code>is_multicast</code>, <code>is_unspecified</code>."],
sol:R`import ipaddress
from urllib.parse import urlsplit

def _part(s):
    s = s.lower()
    try:
        if s.startswith("0x"):
            return int(s[2:], 16) if s[2:] else None
        if len(s) > 1 and s.startswith("0"):
            return int(s[1:], 8)
        return int(s, 10) if s.isdigit() else None
    except ValueError:
        return None

def canonical_ip(host):
    h = host.strip().strip("[]").lower()
    if ":" in h:
        try:
            ip = ipaddress.ip_address(h)
        except ValueError:
            return None
        if ip.version == 6 and ip.ipv4_mapped:
            return str(ip.ipv4_mapped)
        return str(ip)
    parts = h.split(".")
    if not 1 <= len(parts) <= 4 or any(p == "" for p in parts):
        return None
    vals = [_part(p) for p in parts]
    if any(v is None for v in vals):
        return None
    n = len(vals)
    if any(v > 255 for v in vals[:-1]) or vals[-1] > 256 ** (5 - n) - 1:
        return None
    value = 0
    for v in vals[:-1]:
        value = value * 256 + v
    value = value * 256 ** (5 - n) + vals[-1]
    return str(ipaddress.IPv4Address(value))

def is_blocked(url):
    host = (urlsplit(url).hostname or "").lower()
    if host == "localhost" or host.endswith(".localhost"):
        return True
    c = canonical_ip(host)
    if c is None:
        return False
    ip = ipaddress.ip_address(c)
    return (ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved
            or ip.is_multicast or ip.is_unspecified)`,
why:`SSRF filter bypasses through alternative IP encodings show up in real bug bounty reports again and again. The lesson generalises: canonicalise input to one form before validating it, and validate the exact value you will use (here, the address you actually connect to).`,
w:["Block requests whose URL contains '127.0.0.1' or 'localhost'.","Parse every legacy IPv4 form and IPv6 into a canonical address, then check its properties.",["parts: hex, octal, decimal","last part fills remaining bytes","IPv4-mapped IPv6 → IPv4","check private, loopback, link-local, reserved, multicast, unspecified"],"Validating the string but letting the HTTP library interpret it differently."]});

P({id:"nh57",tp:"eng",c:"sec.sqli",t:"Parameterise a LIKE search safely",d:"E",pr:1,
p:`Write <code>escape_like(term)</code> that escapes the LIKE wildcards <code>%</code> and <code>_</code> and the escape character <code>\\</code> itself by putting a backslash before each. Then <code>search(db, term)</code> returning the sorted product names containing <code>term</code> literally, using a bound parameter with <code>LIKE ? ESCAPE '\\'</code> and the escaped term wrapped in <code>%</code>.`,
sig:"escape_like(term) / search(db, term)",st:R`def escape_like(term):
    pass

def search(db, term):
    pass`,
setup:R`import sqlite3
DB = sqlite3.connect(":memory:")
DB.execute("CREATE TABLE products (name TEXT)")
DB.executemany("INSERT INTO products VALUES (?)", [("50% off mug",), ("500 pens",), ("snake_case book",), ("snakes",), ("back\\slash",), ("it's here",)])`,
T:[["[escape_like('50%'), escape_like('a_b'), escape_like('x\\\\y')]","['50\\\\%', 'a\\\\_b', 'x\\\\\\\\y']"],["search(DB, '50%')","['50% off mug']"],["search(DB, 'snake_')","['snake_case book']"],["search(DB, \"it's\")","[\"it's here\"]"],["search(DB, \"' OR '1'='1\")","[]"],["search(DB, '')","['50% off mug', '500 pens', 'back\\\\slash', \"it's here\", 'snake_case book', 'snakes']"]],
h:["Escape the backslash first, then % and _."],
hz:["Bound parameters stop injection, but inside a LIKE pattern <code>%</code> and <code>_</code> are still wildcards: a search for \"50%\" would match \"500 pens\". Escaping them (and declaring the escape character) makes the search literal.","Replace backslash with two backslashes first (so later escapes aren't doubled), then <code>%</code> with <code>\\%</code> and <code>_</code> with <code>\\_</code>. In <code>search</code>, bind <code>\"%\" + escape_like(term) + \"%\"</code> to a single placeholder in <code>WHERE name LIKE ? ESCAPE '\\'</code>.","<code>term.replace(\"\\\\\", \"\\\\\\\\\").replace(\"%\", \"\\\\%\").replace(\"_\", \"\\\\_\")</code>; <code>rows = db.execute(\"SELECT name FROM products WHERE name LIKE ? ESCAPE '\\\\' ORDER BY name\", (\"%\" + escape_like(term) + \"%\",))</code>."],
sol:R`def escape_like(term):
    return term.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")

def search(db, term):
    pattern = "%" + escape_like(term) + "%"
    rows = db.execute("SELECT name FROM products WHERE name LIKE ? ESCAPE '\\' ORDER BY name", (pattern,))
    return [r[0] for r in rows]`,
why:`Parameterisation is necessary but not the whole story for searches: wildcard characters in the user's term change what LIKE matches, and a term of just % can turn a search into a full table dump. Escaping keeps the search literal.`,
w:["Concatenate the term into the LIKE pattern.","Escape backslash, % and _, then bind the wrapped pattern with ESCAPE.",["escape \\ first","\\% and \\_","bind '%' + term + '%'","ESCAPE '\\'"],"Escaping % but not the backslash, so a term ending in a backslash breaks the pattern."]});

P({id:"nh58",tp:"eng",c:"sec.sqli",t:"Find injection-prone code with ast",d:"H",pr:2,
p:`Write <code>scan(source)</code>, a tiny static checker for Python code. Parse it with <code>ast</code> and report <code>(line, kind)</code> for: every call whose function is an attribute named <code>execute</code>, <code>executemany</code> or <code>raw</code>, or a name <code>text</code>, whose first argument is built unsafely: an f-string → <code>"f-string"</code>, a <code>%</code> operation → <code>"percent"</code>, a <code>+</code> operation → <code>"concat"</code>, a call to <code>.format</code> → <code>"format"</code>; if the first argument is a variable, use the kind of the (last) value assigned to that variable anywhere in the module, if unsafe. Also report <code>(line, "shell")</code> for any call with the keyword <code>shell=True</code>. Return the list sorted.`,
sig:"scan(source)",st:R`def scan(source):
    pass`,
setup:R`CODE = '''import subprocess
def a(db, name):
    db.execute("SELECT * FROM users WHERE name = ?", (name,))
    db.execute(f"SELECT * FROM users WHERE name = '{name}'")
    db.execute("SELECT * FROM t WHERE id = %s" % name)
def b(db, col, term):
    q = "SELECT * FROM items ORDER BY " + col
    db.execute(q)
    cur.executemany("INSERT INTO t VALUES ({})".format(term), [])
    session.execute(text("name = '" + term + "'"))
    subprocess.run("ls " + term, shell=True)
    subprocess.run(["ls", term])
'''`,
cons:["The source parses as Python 3"],
T:[["scan(CODE)","[(4, 'f-string'), (5, 'percent'), (8, 'concat'), (9, 'format'), (10, 'concat'), (11, 'shell')]"],["scan('db.execute(\"SELECT 1\")')","[]"],["scan('x = 1\\ndb.execute(q)')","[]"],["scan('q = f\"x{y}\"\\nq = \"safe ?\"\\ndb.execute(q, (1,))')","[]"],["scan('run(cmd, shell=False)\\nrun(cmd, shell=True)')","[(2, 'shell')]"]],
h:["A helper kind(node) classifies an expression; collect Assign nodes first, then walk the Call nodes."],
hz:["Static analysers such as Bandit and Semgrep catch injection by looking at how query strings are built: anything formatted, concatenated or interpolated before reaching an execute call is suspect, while a constant with placeholders and separate parameters is fine. Following simple variable assignments catches the common 'build it on one line, run it on the next' pattern.","Write <code>kind(node)</code>: JoinedStr → f-string; BinOp with Mod → percent; BinOp with Add → concat; Call whose func is an Attribute named format → format; else None. First pass: for Assign nodes with one Name target, in line order, record <code>assigned[name] = kind(value)</code> (so later assignments win). Second pass: for each Call, check the function name and the first argument (directly or via <code>assigned</code>), and check keywords for shell=True.","Sort assignments with <code>sorted((n for n in ast.walk(tree) if isinstance(n, ast.Assign)), key=lambda n: n.lineno)</code>. Function check: <code>isinstance(f, ast.Attribute) and f.attr in {...}</code> or <code>isinstance(f, ast.Name) and f.id == \"text\"</code>. Shell: <code>any(k.arg == \"shell\" and isinstance(k.value, ast.Constant) and k.value.value is True for k in call.keywords)</code>."],
sol:R`import ast

def _kind(node):
    if isinstance(node, ast.JoinedStr):
        return "f-string"
    if isinstance(node, ast.BinOp) and isinstance(node.op, ast.Mod):
        return "percent"
    if isinstance(node, ast.BinOp) and isinstance(node.op, ast.Add):
        return "concat"
    if isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute) and node.func.attr == "format":
        return "format"
    return None

def scan(source):
    tree = ast.parse(source)
    assigned = {}
    for n in sorted((n for n in ast.walk(tree) if isinstance(n, ast.Assign)), key=lambda n: (n.lineno, n.col_offset)):
        if len(n.targets) == 1 and isinstance(n.targets[0], ast.Name):
            assigned[n.targets[0].id] = _kind(n.value)
    out = []
    for call in ast.walk(tree):
        if not isinstance(call, ast.Call):
            continue
        f = call.func
        sql_call = (isinstance(f, ast.Attribute) and f.attr in ("execute", "executemany", "raw")) or \
                   (isinstance(f, ast.Name) and f.id == "text")
        if sql_call and call.args:
            arg = call.args[0]
            k = assigned.get(arg.id) if isinstance(arg, ast.Name) else _kind(arg)
            if k:
                out.append((call.lineno, k))
        if any(k.arg == "shell" and isinstance(k.value, ast.Constant) and k.value.value is True for k in call.keywords):
            out.append((call.lineno, "shell"))
    return sorted(out)`,
why:`Catching injection before it ships is cheaper than finding it in production. A few dozen lines of ast code already flag the patterns real scanners look for, and running such checks in CI turns "remember to parameterise" into an enforced rule.`,
w:["Grep for the word SELECT.","Classify how the first argument of query calls is built (directly or via a variable); flag shell=True.",["JoinedStr, BinOp Mod/Add, .format","track Name assignments in line order","execute/executemany/raw/text","shell=True keyword"],"Flagging constant queries with placeholders, which drowns real findings in noise."]});

P({id:"nh59",tp:"eng",c:"sec.xss",t:"Encode for the right context",d:"E",pr:1,
p:`Write <code>encode(context, s)</code> for four output contexts: <code>"html"</code> (text between tags: escape &amp;, &lt; and &gt;), <code>"attr"</code> (a quoted attribute value: also escape both quote characters, as <code>html.escape</code> does), <code>"js"</code> (a JavaScript string literal: <code>json.dumps</code>, then replace <code>&lt;</code>, <code>&gt;</code> and <code>&amp;</code> with <code>\\u003c</code>, <code>\\u003e</code> and <code>\\u0026</code>) and <code>"url"</code> (one query parameter value: percent-encode everything except unreserved characters, with <code>urllib.parse.quote(s, safe="")</code>). Raise <code>ValueError</code> for any other context.`,
sig:"encode(context, s)",st:R`def encode(context, s):
    pass`,
setup:R`def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
T:[["encode('html', '<b>Tom & \"Jerry\"</b>')","'&lt;b&gt;Tom &amp; \"Jerry\"&lt;/b&gt;'"],["encode('attr', 'x\" onmouseover=\"y')","'x&quot; onmouseover=&quot;y'"],["encode('attr', \"it's\")","'it&#x27;s'"],["encode('js', '</script><b>&')","'\"\\\\u003c/script\\\\u003e\\\\u003cb\\\\u003e\\\\u0026\"'"],["encode('url', 'a b&c=d/é')","'a%20b%26c%3Dd%2F%C3%A9'"],["err(lambda: encode('css', 'x'))","'ValueError'"]],
h:["html.escape(s, quote=False) for text, quote=True for attributes."],
hz:["There is no single 'escape' function: each place a value lands in a page has its own special characters. HTML text needs &amp;, &lt;, &gt; escaped; attributes also need quotes; inside a script the value must be a valid JavaScript string that can't close the script tag; in a URL it must be percent-encoded.","Dispatch on the context. For html and attr use <code>html.escape</code> with <code>quote</code> False or True. For js, <code>json.dumps</code> produces a quoted, escaped string; then replace the three HTML-significant characters with their \\u escapes. For url use <code>urllib.parse.quote(s, safe=\"\")</code>.","<code>if context == \"html\": return html.escape(s, quote=False)</code>; <code>\"attr\"</code>: <code>html.escape(s, quote=True)</code>; <code>\"js\"</code>: <code>json.dumps(s).replace(\"&lt;\", \"\\\\u003c\").replace(\"&gt;\", \"\\\\u003e\").replace(\"&amp;\", \"\\\\u0026\")</code>; <code>\"url\"</code>: <code>quote(s, safe=\"\")</code>; else raise."],
sol:R`import html
import json
from urllib.parse import quote

def encode(context, s):
    if context == "html":
        return html.escape(s, quote=False)
    if context == "attr":
        return html.escape(s, quote=True)
    if context == "js":
        return json.dumps(s).replace("<", "\\u003c").replace(">", "\\u003e").replace("&", "\\u0026")
    if context == "url":
        return quote(s, safe="")
    raise ValueError("unknown context: " + context)`,
why:`Context-aware encoding is the core XSS defence and what templating engines do for you automatically. Seeing the four encoders side by side makes it clear why "I escaped it" isn't enough: escaped for which context?`,
w:["Use one escape function everywhere.","Pick the encoder for where the value lands: HTML text, attribute, JS string or URL component.",["html.escape quote=False / True","json.dumps + \\u003c escapes","quote(s, safe='')","unknown context → error"],"HTML-escaping a value that goes into a JavaScript string or URL."]});

P({id:"nh60",tp:"eng",c:"sec.csrf",t:"Same site or cross site?",d:"E",pr:1,
p:`Browsers decide SameSite cookie behaviour by comparing <b>sites</b>: scheme plus registrable domain (one label more than the public suffix). Write <code>site(url, suffixes)</code> returning <code>"scheme://registrable"</code>, where the public suffix is the longest entry of <code>suffixes</code> that the host ends with (as whole labels); if the host is an IP address or is itself a suffix, use the whole host. A port is not part of the host, so leave it out. Then <code>same_site(a, b, suffixes)</code>.`,
sig:"site(url, suffixes) / same_site(a, b, suffixes)",st:R`def site(url, suffixes):
    pass

def same_site(a, b, suffixes):
    pass`,
setup:R`PSL = {"com", "uk", "co.uk", "github.io", "example"}`,
T:[["site('https://app.shop.example.com/cart', PSL)","'https://example.com'"],["site('https://www.bbc.co.uk/news', PSL)","'https://bbc.co.uk'"],["site('https://alice.github.io/x', PSL)","'https://alice.github.io'"],["[same_site('https://alice.github.io/', 'https://bob.github.io/', PSL), same_site('https://a.example.com', 'https://b.example.com', PSL)]","[False, True]"],["[same_site('http://example.com', 'https://example.com', PSL), site('http://10.0.0.1:8080/', PSL)]","[False, 'http://10.0.0.1']"]],
h:["Find the longest suffix s with host == s or host.endswith('.' + s); then keep one more label."],
hz:["Same-site is looser than same-origin: subdomains of one registrable domain are the same site. The public suffix list stops this from going too far: alice.github.io and bob.github.io are different sites because github.io is a public suffix where anyone can register a name. Modern browsers also compare the scheme.","Parse the host and scheme with <code>urlsplit</code>. If the host is an IP address, the site is the host. Otherwise find the longest suffix that matches whole labels at the end of the host. The registrable domain is that suffix plus the label just before it; if there is no label before it, use the host.","<code>labels = host.split(\".\")</code>; for <code>i in range(len(labels))</code>: <code>cand = \".\".join(labels[i:])</code>; the first i where <code>cand in suffixes</code> gives the longest suffix; registrable = <code>\".\".join(labels[i - 1:])</code> if i &gt; 0 else host."],
sol:R`import ipaddress
from urllib.parse import urlsplit

def site(url, suffixes):
    u = urlsplit(url)
    host = (u.hostname or "").lower()
    try:
        ipaddress.ip_address(host)
        return u.scheme + "://" + host
    except ValueError:
        pass
    labels = host.split(".")
    for i in range(len(labels)):
        if ".".join(labels[i:]) in suffixes:
            reg = ".".join(labels[i - 1:]) if i > 0 else host
            return u.scheme + "://" + reg
    return u.scheme + "://" + host

def same_site(a, b, suffixes):
    return site(a, suffixes) == site(b, suffixes)`,
why:`SameSite cookies only protect against cross-site requests; requests from a sibling subdomain are same-site. Knowing exactly where the site boundary lies explains why a subdomain takeover can enable CSRF, and why shared hosting domains are on the public suffix list.`,
w:["Compare the last two labels of the host.","Find the longest public suffix, keep one more label, and include the scheme.",["longest matching suffix by whole labels","one label more = registrable domain","IPs are their own site","scheme must match"],"Taking the last two labels, which makes every .co.uk site 'the same site'."]});

P({id:"nh61",tp:"eng",c:"sec.csrf",t:"A Fetch Metadata resource isolation policy",d:"H",pr:2,
p:`Write <code>allow(req, cross_origin_paths=(), strict=False)</code> implementing a resource isolation policy from Fetch Metadata headers. <code>req</code> has <code>method</code>, <code>path</code> and <code>headers</code> (lowercase names). Rules in order: no <code>sec-fetch-site</code> header → allow (older browsers; rely on other defences); site <code>same-origin</code> or <code>none</code> (typed URL, bookmark) → allow; site <code>same-site</code> → allow unless <code>strict</code>; a top-level navigation (<code>sec-fetch-mode</code> = <code>navigate</code>) with method GET whose <code>sec-fetch-dest</code> isn't <code>object</code> or <code>embed</code> → allow; a path in <code>cross_origin_paths</code> (endpoints meant for other sites, such as a public widget) → allow; otherwise block. Then <code>audit(requests, cross_origin_paths=(), strict=False)</code> returning <code>{"allowed": n, "blocked": n, "blocked_paths": sorted distinct paths}</code>.`,
sig:"allow(req, cross_origin_paths=(), strict=False) / audit(requests, cross_origin_paths=(), strict=False)",st:R`def allow(req, cross_origin_paths=(), strict=False):
    pass

def audit(requests, cross_origin_paths=(), strict=False):
    pass`,
setup:R`def r(method, path, site=None, mode=None, dest=None):
    h = {}
    if site:
        h["sec-fetch-site"] = site
    if mode:
        h["sec-fetch-mode"] = mode
    if dest:
        h["sec-fetch-dest"] = dest
    return {"method": method, "path": path, "headers": h}

LOG = [r("POST", "/transfer", "cross-site", "no-cors", "empty"), r("GET", "/account", "cross-site", "navigate", "document"),
       r("GET", "/api/balance", "cross-site", "cors", "empty"), r("POST", "/transfer", "same-origin", "cors", "empty"),
       r("GET", "/widget.js", "cross-site", "no-cors", "script"), r("GET", "/account", "cross-site", "navigate", "embed"),
       r("POST", "/settings", "same-site", "cors", "empty"), r("POST", "/legacy")]`,
cons:["Up to 10⁵ requests"],
T:[["[allow(x) for x in LOG]","[False, True, False, True, False, False, True, True]"],["[allow(x, cross_origin_paths=('/widget.js',)) for x in LOG][4]","True"],["allow(LOG[6], strict=True)","False"],["allow(r('POST', '/account', 'cross-site', 'navigate', 'document'))","False"],["audit(LOG, ('/widget.js',))","{'allowed': 5, 'blocked': 3, 'blocked_paths': ['/account', '/api/balance', '/transfer']}"],["audit(LOG, strict=True)['blocked']","5"]],
h:["Read the three headers with .get and apply the rules in the given order."],
hz:["Fetch Metadata headers tell the server whether a request came from its own pages, a sibling subdomain, the user directly, or another site, and what kind of request it is. Rejecting unexpected cross-site requests on the server blocks CSRF, cross-site script inclusion and many side-channel leaks in one place, while still allowing people to follow links to your site.","Fetch <code>site</code>, <code>mode</code> and <code>dest</code> from the headers. Check the rules in order and return as soon as one decides: missing site → True; same-origin or none → True; same-site → not strict; navigate + GET + dest not object/embed → True; path allow-listed → True; else False. <code>audit</code> counts results and collects blocked paths in a set.","<code>h = req[\"headers\"]; site = h.get(\"sec-fetch-site\")</code>; <code>if site is None or site in (\"same-origin\", \"none\"): return True</code>; <code>if site == \"same-site\": return not strict</code>; <code>if h.get(\"sec-fetch-mode\") == \"navigate\" and req[\"method\"] == \"GET\" and h.get(\"sec-fetch-dest\") not in (\"object\", \"embed\"): return True</code>; <code>return req[\"path\"] in cross_origin_paths</code>."],
sol:R`def allow(req, cross_origin_paths=(), strict=False):
    h = req["headers"]
    site = h.get("sec-fetch-site")
    if site is None or site in ("same-origin", "none"):
        return True
    if site == "same-site":
        if not strict:
            return True
    elif (h.get("sec-fetch-mode") == "navigate" and req["method"] == "GET"
          and h.get("sec-fetch-dest") not in ("object", "embed")):
        return True
    return req["path"] in cross_origin_paths

def audit(requests, cross_origin_paths=(), strict=False):
    allowed, blocked, paths = 0, 0, set()
    for req in requests:
        if allow(req, cross_origin_paths, strict):
            allowed += 1
        else:
            blocked += 1
            paths.add(req["path"])
    return {"allowed": allowed, "blocked": blocked, "blocked_paths": sorted(paths)}`,
why:`This is the policy web.dev recommends and large sites deploy: a few lines of middleware that stop forged cross-site requests before any handler runs. Running it in audit mode first (counting what would be blocked) is how teams roll it out without breaking legitimate cross-site uses.`,
w:["Check a CSRF token only on the forms you remember.","Apply the ordered rules from Fetch Metadata headers in middleware; audit before enforcing.",["missing header → allow","same-origin/none → allow; same-site unless strict","GET navigation not object/embed → allow","allow-listed paths; else block"],"Blocking requests without Fetch Metadata headers, which breaks older browsers; fall back to other defences instead."]});

// ---------- 3-level hints for the older problems ----------
PX("sc18",{hz:[
"The CIA triad sorts incidents by what was harmed: confidentiality (data seen by the wrong people), integrity (data or systems changed), availability (service unusable). Keyword matching is a rough first classifier. Independent defence layers multiply their failure probabilities.",
"Lowercase the description and, for each property, check whether any of its keywords appears; return the matching properties sorted. Put \"exfiltrated\" among the confidentiality words. For the layers, start at 1 and multiply by (1 − stop probability) for each layer.",
"<code>sorted(k for k, words in WORDS.items() if any(w in text for w in words))</code>; <code>p = 1.0; for s in layers: p *= 1 - s; return round(p, 4)</code>."]});
PX("ze21",{hz:[
"A risk matrix scores each risk as likelihood × impact and buckets the score into levels. Sorting by score, then impact (severe outcomes first when scores tie), then name gives a stable priority list.",
"Compute the score for each risk, map it to a level with thresholds 20, 12 and 6, and sort with a key of (−score, −impact, name). Return just name, score and level.",
"<code>rows = [(n, l * i, level(l * i), i) for n, l, i in risks]</code>; <code>rows.sort(key=lambda r: (-r[1], -r[3], r[0]))</code>; <code>[(n, s, lv) for n, s, lv, _ in rows]</code>."]});
PX("sc15",{hz:[
"Two defences for features that touch user-chosen locations: for URLs, allow only http(s) and reject hosts that resolve to internal addresses (private, loopback, link-local, reserved); for file paths, normalise the joined path and make sure it stays inside the base directory.",
"Split the scheme off and reject anything but http and https. Extract the host (drop path and port), resolve it with the given function, and check the address's properties with <code>ipaddress</code>. For paths, reject absolute user paths, join and normalise with <code>posixpath</code>, and accept only results equal to the base or starting with base + \"/\".",
"<code>ip = ipaddress.ip_address(resolve(host))</code>; <code>if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved: return \"blocked address\"</code>. <code>result = posixpath.normpath(posixpath.join(base, user_path))</code>; <code>return result if result == base or result.startswith(base + \"/\") else None</code>."]});
PX("ze22",{hz:[
"Open redirects are dangerous because a link on your trusted domain sends users anywhere. Allow only relative paths that stay on your site and absolute URLs to an allow-list of hosts; reject protocol-relative URLs (//evil), backslashes (browsers treat them like slashes) and control characters.",
"Return the default for empty values, backslashes or characters below code 32. Accept values starting with a single / but not //. Otherwise parse with <code>urlsplit</code> and accept only http(s) URLs whose lowercased hostname is allowed.",
"<code>if not u or chr(92) in u or any(ord(c) &lt; 32 for c in u): return default</code>; <code>if u.startswith(\"/\") and not u.startswith(\"//\"): return u</code>; <code>p = urlsplit(u)</code>; <code>if p.scheme.lower() in (\"http\", \"https\") and (p.hostname or \"\") in allowed_hosts: return u</code>."]});
PX("sc1",{hz:[
"Classic login injection: a quote closes the username string and <code>--</code> comments out the password check, so the query matches the admin row. The fix is binding values with placeholders, so input can't change the query.",
"For the payload, start with the admin name, close the string with a quote, and comment out the rest of the query. For the safe version, write the query with two <code>?</code> placeholders and pass a tuple of name and password.",
"<code>PAYLOAD = \"admin'--\"</code>; <code>row = db.execute(\"SELECT name FROM users WHERE name = ? AND pw = ?\", (name, pw)).fetchone()</code>; <code>return row[0] if row else None</code>."]});
PX("ze23",{hz:[
"Dynamic queries are safe when every piece of SQL text comes from code (allow-listed tables, columns, operators, sort directions) and every user value goes into the parameter list. Anything not on an allow-list is rejected, not escaped.",
"Validate the table first. For each filter, check the column and operator against the allow-lists, append a fragment like <code>col OP ?</code> and push the value to params. Join with AND. For ordering, strip one leading - for DESC, check the column and that there was at most one dash.",
"<code>where.append(col + \" \" + OPS[op] + \" ?\")</code>; <code>params.append(val)</code>; <code>sql += \" WHERE \" + \" AND \".join(where)</code>; order: <code>col = order_by.lstrip(\"-\")</code>, raise unless <code>col in COLS and order_by.count(\"-\") &lt;= 1</code>, then add <code>\" ORDER BY \" + col</code> and <code>\" DESC\"</code> when it started with a dash."]});
PX("sc2",{hz:[
"An allow-list sanitiser rebuilds the HTML from parser events: it emits only permitted tags (without attributes, except a checked href), drops other tags but keeps their text, drops script and style content entirely, and escapes every piece of text and attribute value.",
"Subclass <code>HTMLParser</code>. Keep a counter for being inside script/style. In <code>handle_starttag</code>, increase the counter for script/style; emit allowed tags when not skipping, adding href only for a with a safe scheme. In <code>handle_endtag</code>, decrease or emit the closing tag (no closing for br). In <code>handle_data</code>, emit escaped text unless skipping.",
"<code>if href.lower().startswith((\"http://\", \"https://\", \"mailto:\")): a = ' href=\"' + _esc(href) + '\"'</code>; <code>_esc</code> replaces &amp; first, then &lt;, &gt; and quotes. Feed, close and join the output list."]});
PX("sc3",{hz:[
"A CSP is a list of directives, each naming allowed sources. The browser uses the specific directive for the resource type (script-src, img-src...) if present, else default-src, else allows. 'self' means the page's origin, * any URL (but not inline code), 'unsafe-inline' permits inline code, and 'none' nothing.",
"Split the header on semicolons and each part on whitespace into a dict of directive → sources. Pick <code>kind + \"-src\"</code> or <code>default-src</code>. Then check each source: inline requests need 'unsafe-inline'; URL requests match *, the exact origin, or 'self' when the origin equals the page's.",
"<code>sources = directives.get(kind + \"-src\", directives.get(\"default-src\"))</code>; <code>if sources is None: return True</code>; loop: skip 'none'; <code>if source == \"inline\": if s == \"'unsafe-inline'\": return True</code>; <code>elif s == \"*\" or s == source or (s == \"'self'\" and source == page_origin): return True</code>; finally False."]});
PX("sc4",{hz:[
"Whether a forged request carries the session depends on the cookie's SameSite mode: Strict only same-site, Lax also cross-site top-level GET navigations, None always. A state-changing request additionally needs a valid synchroniser token, compared in constant time.",
"<code>cookie_sent</code>: None or same-site → True; otherwise Lax with a top-level GET. <code>csrf_ok</code>: both tokens present and equal by <code>hmac.compare_digest</code>. <code>request_allowed</code>: the cookie must be sent (top-level GET = top_level and method GET); safe methods then pass; others need the token.",
"<code>if samesite == \"None\" or site_of_page == site_of_target: return True</code>; <code>return samesite == \"Lax\" and top_level_get</code>. <code>expected = session.get(\"csrf\")</code>; <code>return bool(expected and form_token) and hmac.compare_digest(expected, form_token)</code>."]});
PX("ze24",{hz:[
"Server-side CSRF checks for unsafe methods: verify where the request came from (Origin, or Referer as a fallback; reject if both are missing) and require a double-submit token that matches in constant time. Safe methods pass.",
"Return True for GET, HEAD and OPTIONS. If Origin is present it must equal the site; else if Referer is present it must start with site + \"/\" (so lookalike hosts fail); else reject. Then require a non-empty cookie token equal to the header token.",
"<code>if req[\"origin\"] is not None: if req[\"origin\"] != site: return False</code>; <code>elif req[\"referer\"] is not None: if not req[\"referer\"].startswith(site + \"/\"): return False</code>; <code>else: return False</code>; <code>c, h = req[\"cookie_token\"] or \"\", req[\"header_token\"] or \"\"</code>; <code>return bool(c) and hmac.compare_digest(c, h)</code>."]});

P({id:"xh37",tp:"eng",c:"sec.authz",t:"Fix the 401/403 permission check",d:"E",pr:1,kind:"bug",
p:`A document API. <code>ROLE_PERMS</code> maps roles to actions; an unknown role has no permissions. <code>can(user, action, doc)</code>: the action must be in the user's role permissions; admins may then do it on any document; others only on documents they own, except that <code>"read"</code> is also allowed when the user's id is in <code>doc["shared"]</code>. <code>handle(sessions, token, action, doc)</code> returns 401 if the token doesn't belong to a session (not authenticated), 403 if the user may not do the action, otherwise 200. There are three bugs.`,
sig:"can(user, action, doc) / handle(sessions, token, action, doc)",
st:R`ROLE_PERMS = {"viewer": {"read"}, "editor": {"read", "write"}, "admin": {"read", "write", "delete"}}

def can(user, action, doc):
    perms = ROLE_PERMS.get(user["role"], {"read"})
    if action not in perms:
        return False
    if user["role"] == "admin":
        return True
    return doc["owner"] == user["id"] or action == "read"

def handle(sessions, token, action, doc):
    user = sessions.get(token)
    if user is None:
        return 403
    return 200 if can(user, action, doc) else 403`,
setup:R`DOC = {"owner": 7, "shared": [9]}
ANN = {"id": 7, "role": "editor"}
BO = {"id": 9, "role": "viewer"}
CY = {"id": 3, "role": "viewer"}
ADMIN = {"id": 1, "role": "admin"}
GHOST = {"id": 4, "role": "intern"}
SESSIONS = {"s-ann": ANN, "s-bo": BO, "s-cy": CY, "s-admin": ADMIN}`,
T:[["[can(ANN, 'read', DOC), can(ANN, 'write', DOC), can(ANN, 'delete', DOC)]","[True, True, False]"],["[can(BO, 'read', DOC), can(BO, 'write', DOC), can(CY, 'read', DOC)]","[True, False, False]"],["[can(ADMIN, 'delete', DOC), can(GHOST, 'read', DOC)]","[True, False]"],["[handle(SESSIONS, 's-ann', 'write', DOC), handle(SESSIONS, 's-cy', 'read', DOC), handle(SESSIONS, 'nope', 'read', DOC), handle(SESSIONS, None, 'read', DOC)]","[200, 403, 401, 401]"]],
h:["What permissions should a role that isn't in the table get?","Who besides the owner may read?","Which status means 'not logged in'?"],
hz:["Deny by default: anything unknown gets nothing. Sharing grants read to listed users only. 401 is for missing or invalid authentication, 403 for an authenticated user without permission.","<code>ROLE_PERMS.get(role, {\"read\"})</code> gives unknown roles read access. The last line of <code>can</code> lets every user read every document instead of only those shared with them. <code>handle</code> returns 403 when there's no session, which should be 401.","Use <code>ROLE_PERMS.get(user[\"role\"], set())</code>; end <code>can</code> with <code>return doc[\"owner\"] == user[\"id\"] or (action == \"read\" and user[\"id\"] in doc[\"shared\"])</code>; return 401 when <code>user is None</code>."],
sol:R`ROLE_PERMS = {"viewer": {"read"}, "editor": {"read", "write"}, "admin": {"read", "write", "delete"}}

def can(user, action, doc):
    perms = ROLE_PERMS.get(user["role"], set())
    if action not in perms:
        return False
    if user["role"] == "admin":
        return True
    return doc["owner"] == user["id"] or (action == "read" and user["id"] in doc["shared"])

def handle(sessions, token, action, doc):
    user = sessions.get(token)
    if user is None:
        return 401
    return 200 if can(user, action, doc) else 403`,
why:`Three classic authorisation slips: a permissive default, a rule that's broader than intended, and confusing authentication with authorisation. Each is a one-word fix that's easy to miss in review.`,
w:["Check that a token exists and allow the request.","401 without a session; deny unknown roles; role permission plus ownership or sharing.",["unknown role → set()","read needs owner or shared","no session → 401","no permission → 403"],"Defaulting to some permission for unknown roles 'so nothing breaks'."]});

P({id:"xh38",tp:"eng",c:"sec.passwords",t:"Salted, stretched password hashes (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A toy password store. <code>kdf(pw, salt, n)</code> stretches a password by hashing <code>salt + password</code> and then re-hashing the digest <code>n</code> times (a stand-in for Argon2id or PBKDF2). <code>make(pw, salt, n=1000)</code> returns <code>"v1$n$salt_hex$hash_hex"</code>. <code>check(pw, stored)</code> parses the record, recomputes with its salt and work factor, and compares in constant time. <code>needs_rehash(stored, min_n)</code> is True if the record used fewer than <code>min_n</code> rounds. Fill the blanks.`,
sig:"kdf(pw, salt, n) / make(pw, salt, n=1000) / check(pw, stored) / needs_rehash(stored, min_n)",
st:R`import hashlib
import hmac

def kdf(pw, salt, n):
    h = hashlib.sha256(salt + pw.encode()).digest()
    for _ in range(n):
        h = hashlib.sha256(h).digest()
    return h.hex()

def make(pw, salt, n=1000):
    return "v1$" + str(n) + "$" + salt.hex() + "$" + kdf(pw, salt, ___)

def check(pw, stored):
    _, n, salt_hex, digest = stored.split(___)
    return hmac.___(kdf(pw, bytes.fromhex(salt_hex), int(n)), digest)

def needs_rehash(stored, min_n):
    return int(stored.split("$")[1]) ___ min_n`,
T:[["make('hunter2', b'ab', 3)[:10]","'v1$3$6162$'"],["make('hunter2', b'ab') == make('hunter2', b'cd')","False"],["[check('hunter2', make('hunter2', b'salt')), check('Hunter2', make('hunter2', b'salt')), check('hunter2', make('hunter2', b'salt', 50))]","[True, False, True]"],["make('pw', b'x', 10) == make('pw', b'x', 11)","False"],["[needs_rehash(make('pw', b'x', 500), 1000), needs_rehash(make('pw', b'x', 1000), 1000)]","[True, False]"]],
h:["The work factor goes into the hash.","Fields are separated by dollar signs.","hmac has a constant-time comparison; fewer rounds than required needs a rehash."],
hz:["A password record stores everything needed to verify it again: algorithm version, work factor, salt and hash. Verification reuses the stored parameters, compares in constant time, and flags weak records for upgrading.","Pass the work factor <code>n</code> to <code>kdf</code>. Split the record on the separator used by <code>make</code>. Use hmac's constant-time digest comparison. A record needs rehashing when its rounds are less than the minimum.","Blanks: <code>n</code>, <code>\"$\"</code>, <code>compare_digest</code>, <code>&lt;</code>."],
sol:R`import hashlib
import hmac

def kdf(pw, salt, n):
    h = hashlib.sha256(salt + pw.encode()).digest()
    for _ in range(n):
        h = hashlib.sha256(h).digest()
    return h.hex()

def make(pw, salt, n=1000):
    return "v1$" + str(n) + "$" + salt.hex() + "$" + kdf(pw, salt, n)

def check(pw, stored):
    _, n, salt_hex, digest = stored.split("$")
    return hmac.compare_digest(kdf(pw, bytes.fromhex(salt_hex), int(n)), digest)

def needs_rehash(stored, min_n):
    return int(stored.split("$")[1]) < min_n`,
why:`The shape of every real password record (Django's pbkdf2_sha256$..., Argon2's $argon2id$...) is the same: self-describing parameters, per-user salt, constant-time check, and a way to spot records that need stronger parameters.`,
w:["Store sha256(password).","Salt, stretch, store the parameters, compare in constant time, upgrade weak records.",["kdf(pw, salt, n)","split on $","hmac.compare_digest","rounds < min → rehash"],"Forgetting to store the salt or work factor, which makes verification or upgrades impossible."]});

P({id:"xh39",tp:"eng",c:"sec.hashing",t:"Fix the webhook signature check",d:"E",pr:1,kind:"bug",
p:`<code>sign(secret, ts, body)</code> must return the hex HMAC-SHA256 of <code>str(ts) + "." + body</code> keyed with the secret, so the timestamp is covered by the signature. <code>verify(secret, ts, body, sig, now, tol=300)</code> must return True only if the timestamp is within <code>tol</code> seconds of <code>now</code> in either direction and the signature equals <code>sign(secret, ts, body)</code> exactly (constant-time comparison). There are three bugs.`,
sig:"sign(secret, ts, body) / verify(secret, ts, body, sig, now, tol=300)",
st:R`import hashlib
import hmac

def sign(secret, ts, body):
    return hmac.new(secret.encode(), body.encode(), hashlib.sha256).hexdigest()

def verify(secret, ts, body, sig, now, tol=300):
    if now - ts > tol:
        return False
    return sign(secret, ts, body).startswith(sig)`,
setup:R`import hashlib, hmac
S = "whsec-test"
B = '{"event": "paid", "amount": 4200}'`,
T:[["sign(S, 1000, B) == hmac.new(S.encode(), ('1000.' + B).encode(), hashlib.sha256).hexdigest()","True"],["[verify(S, 1000, B, sign(S, 1000, B), 1100), verify(S, 1000, B.replace('4200', '1'), sign(S, 1000, B), 1100)]","[True, False]"],["verify(S, 1000, B, sign(S, 900, B), 1000)","False"],["[verify(S, 1000, B, '', 1000), verify(S, 1000, B, sign(S, 1000, B)[:10], 1000)]","[False, False]"],["[verify(S, 2000, B, sign(S, 2000, B), 1000), verify(S, 500, B, sign(S, 500, B), 1000)]","[False, False]"]],
h:["Is the timestamp part of what gets signed?","What does <code>\"abc\".startswith(\"\")</code> return?","What about timestamps in the future?"],
hz:["A webhook signature must cover the timestamp (otherwise an old signed body can be replayed with a fresh timestamp), the comparison must be exact and constant-time, and the freshness check must reject timestamps too far in either direction.","<code>sign</code> MACs only the body, so the timestamp can be changed freely. <code>startswith(sig)</code> accepts an empty or truncated signature. <code>now - ts &gt; tol</code> lets timestamps far in the future through.","MAC <code>(str(ts) + \".\" + body).encode()</code>; check <code>abs(now - ts) &gt; tol</code>; return <code>hmac.compare_digest(sign(secret, ts, body), sig)</code>."],
sol:R`import hashlib
import hmac

def sign(secret, ts, body):
    return hmac.new(secret.encode(), (str(ts) + "." + body).encode(), hashlib.sha256).hexdigest()

def verify(secret, ts, body, sig, now, tol=300):
    if abs(now - ts) > tol:
        return False
    return hmac.compare_digest(sign(secret, ts, body), sig)`,
why:`This is the scheme Stripe, GitHub and most webhook providers use. Each of the three bugs has turned up in real integrations: replayable signatures, prefix comparisons and one-sided freshness checks.`,
w:["Compare the signature with == on the body alone.","Sign timestamp and body; check freshness both ways; compare exactly in constant time.",["MAC over ts + '.' + body","abs(now - ts) ≤ tol","hmac.compare_digest"],"Verifying against re-serialised JSON instead of the raw body bytes."]});

P({id:"xh40",tp:"eng",c:"sec.publickey",t:"Toy Diffie–Hellman and RSA (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Toy public-key crypto with small numbers. <code>dh_public(g, p, secret)</code> is gˢᵉᶜʳᵉᵗ mod p and <code>dh_shared(other, p, secret)</code> is otherˢᵉᶜʳᵉᵗ mod p. <code>rsa_keys(p, q, e)</code> returns <code>((n, e), (n, d))</code> with d the inverse of e modulo (p−1)(q−1). <code>rsa_verify(pub, m, s)</code> checks that sᵉ mod n equals m. Fill the blanks. (Real systems use 2048-bit RSA or X25519 with padding and hashing.)`,
sig:"dh_public / dh_shared / rsa_keys(p, q, e) / rsa_sign(priv, m) / rsa_verify(pub, m, s)",
st:R`def dh_public(g, p, secret):
    return pow(g, secret, ___)

def dh_shared(other, p, secret):
    return pow(___, secret, p)

def rsa_keys(p, q, e):
    n, phi = p * q, (p - 1) * (q - 1)
    d = pow(e, ___, phi)
    return (n, e), (n, d)

def rsa_sign(priv, m):
    n, d = priv
    return pow(m, d, n)

def rsa_verify(pub, m, s):
    n, e = pub
    return pow(s, e, n) ___ m`,
T:[["[dh_public(5, 23, 6), dh_public(5, 23, 15)]","[8, 19]"],["[dh_shared(19, 23, 6), dh_shared(8, 23, 15)]","[2, 2]"],["rsa_keys(61, 53, 17)","((3233, 17), (3233, 2753))"],["(lambda k: [rsa_verify(k[0], 65, rsa_sign(k[1], 65)), rsa_verify(k[0], 66, rsa_sign(k[1], 65))])(rsa_keys(61, 53, 17))","[True, False]"]],
h:["Public values are computed modulo p.","The shared secret raises the other side's public value.","pow with exponent −1 gives a modular inverse."],
hz:["Diffie–Hellman: each side publishes g to its secret power and raises the other's public value to its own secret, reaching the same number. RSA: the private exponent is the modular inverse of the public one, and a signature verifies when raising it to the public exponent gives back the message.","Use p as the modulus in <code>dh_public</code>. In <code>dh_shared</code> the base is the other side's public value. <code>pow(e, -1, phi)</code> computes the inverse. Verification is an equality.","Blanks: <code>p</code>, <code>other</code>, <code>-1</code>, <code>==</code>."],
sol:R`def dh_public(g, p, secret):
    return pow(g, secret, p)

def dh_shared(other, p, secret):
    return pow(other, secret, p)

def rsa_keys(p, q, e):
    n, phi = p * q, (p - 1) * (q - 1)
    d = pow(e, -1, phi)
    return (n, e), (n, d)

def rsa_sign(priv, m):
    n, d = priv
    return pow(m, d, n)

def rsa_verify(pub, m, s):
    n, e = pub
    return pow(s, e, n) == m`,
why:`Seeing the arithmetic with small numbers makes the big ideas concrete: a shared secret that never crosses the wire, and signatures only the private key can make but anyone can check.`,
w:["Treat public-key crypto as magic.","Modular exponentiation for DH; modular inverse for the RSA private key; verify by exponentiating with e.",["pow(g, secret, p)","pow(other, secret, p)","pow(e, -1, phi)","pow(s, e, n) == m"],"Swapping the keys: signing uses the private exponent, verifying the public one."]});

P({id:"xh41",tp:"eng",c:"sec.ddos",t:"A token-bucket rate limiter (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>Bucket(rate, capacity)</code> starts full at time 0. <code>allow(now)</code> first adds <code>elapsed × rate</code> tokens (never more than the capacity), then, if at least one token is available, spends one and returns True; otherwise returns False. <code>Limiter(rate, capacity)</code> keeps one bucket per key and <code>check(key, now)</code> returns <code>200</code> or <code>429</code>. Fill the blanks.`,
sig:"Bucket(rate, capacity).allow(now) / Limiter(rate, capacity).check(key, now)",
st:R`class Bucket:
    def __init__(self, rate, capacity):
        self.rate, self.capacity = rate, capacity
        self.tokens, self.last = capacity, 0.0

    def allow(self, now):
        self.tokens = ___(self.capacity, self.tokens + (now - self.last) * self.rate)
        self.last = now
        if self.tokens >= ___:
            self.tokens ___ 1
            return True
        return False

class Limiter:
    def __init__(self, rate, capacity):
        self.rate, self.capacity, self.buckets = rate, capacity, {}

    def check(self, key, now):
        b = self.buckets.setdefault(key, Bucket(self.rate, self.capacity))
        return 200 if b.allow(now) else ___`,
T:[["(lambda b: [b.allow(0) for _ in range(4)])(Bucket(1, 3))","[True, True, True, False]"],["(lambda b: ([b.allow(0) for _ in range(3)], b.allow(0.5), b.allow(1.0), b.allow(1.1)))(Bucket(1, 3))","([True, True, True], False, True, False)"],["(lambda b: [b.allow(100) for _ in range(3)])(Bucket(1, 2))","[True, True, False]"],["(lambda l: [l.check('a', 0), l.check('a', 0), l.check('b', 0), l.check('a', 0.1), l.check('a', 3)])(Limiter(0.5, 2))","[200, 200, 200, 429, 200]"]],
h:["Tokens never exceed the capacity.","A request costs one token.","Too Many Requests is 429."],
hz:["A token bucket refills continuously at <code>rate</code> per second up to <code>capacity</code>; each request spends one token. That allows bursts up to the capacity and a steady rate afterwards. Each client key gets its own bucket.","Clamp the refilled amount with <code>min</code>. Allow the request when at least one token is available, and subtract one. Return 429 when the bucket says no.","Blanks: <code>min</code>, <code>1</code>, <code>-=</code>, <code>429</code>."],
sol:R`class Bucket:
    def __init__(self, rate, capacity):
        self.rate, self.capacity = rate, capacity
        self.tokens, self.last = capacity, 0.0

    def allow(self, now):
        self.tokens = min(self.capacity, self.tokens + (now - self.last) * self.rate)
        self.last = now
        if self.tokens >= 1:
            self.tokens -= 1
            return True
        return False

class Limiter:
    def __init__(self, rate, capacity):
        self.rate, self.capacity, self.buckets = rate, capacity, {}

    def check(self, key, now):
        b = self.buckets.setdefault(key, Bucket(self.rate, self.capacity))
        return 200 if b.allow(now) else 429`,
why:`Token buckets are what API gateways, nginx's burst option and cloud rate limiters implement. The capacity sets how bursty a client may be; the rate sets its sustained throughput.`,
w:["Count requests per minute and hope bursts don't matter.","Refill by elapsed time up to capacity; spend one token per request; one bucket per key.",["min(capacity, tokens + elapsed × rate)","need ≥ 1 token","tokens -= 1","429 when empty"],"Refilling without the capacity cap, so an idle client can burst without limit."]});

// ---------- new ladder problems ----------
P({id:"nh62",tp:"eng",c:"sec.authz",t:"Roles that inherit permissions",d:"E",pr:1,
p:`Roles can inherit from other roles: <code>roles</code> maps a role to <code>{"perms": set, "inherits": [roles]}</code>. Write <code>effective(roles, role)</code> returning the sorted list of all permissions of the role and everything it inherits (directly or indirectly; ignore unknown roles and don't loop forever on cycles). Then <code>allowed(roles, user_roles, perm)</code>: True if any of the user's roles effectively has the permission.`,
sig:"effective(roles, role) / allowed(roles, user_roles, perm)",st:R`def effective(roles, role):
    pass

def allowed(roles, user_roles, perm):
    pass`,
setup:R`ROLES = {"viewer": {"perms": {"doc:read"}, "inherits": []},
         "commenter": {"perms": {"comment:write"}, "inherits": ["viewer"]},
         "editor": {"perms": {"doc:write"}, "inherits": ["commenter"]},
         "admin": {"perms": {"doc:delete", "user:manage"}, "inherits": ["editor", "billing"]},
         "billing": {"perms": {"invoice:read"}, "inherits": []},
         "loop-a": {"perms": {"a"}, "inherits": ["loop-b"]}, "loop-b": {"perms": {"b"}, "inherits": ["loop-a"]}}`,
T:[["effective(ROLES, 'editor')","['comment:write', 'doc:read', 'doc:write']"],["effective(ROLES, 'admin')","['comment:write', 'doc:delete', 'doc:read', 'doc:write', 'invoice:read', 'user:manage']"],["[effective(ROLES, 'loop-a'), effective(ROLES, 'ghost')]","[['a', 'b'], []]"],["[allowed(ROLES, ['viewer'], 'doc:write'), allowed(ROLES, ['viewer', 'editor'], 'doc:write'), allowed(ROLES, [], 'doc:read')]","[False, True, False]"]],
h:["Walk the inheritance graph with a stack and a visited set."],
hz:["Role hierarchies keep RBAC manageable: an editor is a commenter plus write access. The effective permissions of a role are the union over everything reachable through inheritance, which is a graph traversal.","Start a stack with the role and keep a set of visited roles. Pop a role, skip it if visited or unknown, add its permissions, push its parents. Return the sorted union. <code>allowed</code> checks each of the user's roles.","<code>seen, perms, stack = set(), set(), [role]</code>; <code>while stack: r = stack.pop(); if r in seen or r not in roles: continue; seen.add(r); perms |= roles[r][\"perms\"]; stack.extend(roles[r][\"inherits\"])</code>; <code>allowed</code>: <code>any(perm in effective(roles, r) for r in user_roles)</code>."],
sol:R`def effective(roles, role):
    seen, perms, stack = set(), set(), [role]
    while stack:
        r = stack.pop()
        if r in seen or r not in roles:
            continue
        seen.add(r)
        perms |= roles[r]["perms"]
        stack.extend(roles[r]["inherits"])
    return sorted(perms)

def allowed(roles, user_roles, perm):
    return any(perm in effective(roles, r) for r in user_roles)`,
why:`Hierarchical roles appear in nearly every admin console and cloud IAM. Resolving them is a reachability problem, and cycle protection matters because role definitions are edited by people.`,
w:["Copy every permission into every role by hand.","Traverse inheritance with a visited set and union the permissions.",["stack + visited set","skip unknown roles","union perms","any role grants it"],"Recursing without a visited set, which loops forever on a cycle."]});

P({id:"nh63",tp:"eng",c:"sec.authz",t:"A tiny Zanzibar: relationship-based checks",d:"H",pr:2,
p:`Relationship tuples are <code>(object, relation, subject)</code>, e.g. <code>("doc:plan", "editor", "user:ann")</code>. A subject can be a user or a userset <code>"group:eng#member"</code> meaning every member of that group (groups can contain groups). Objects can have a parent: <code>("doc:plan", "parent", "folder:x")</code>. The rules: <code>owner</code> implies <code>editor</code>, <code>editor</code> implies <code>viewer</code>, and any relation on a parent folder applies to its children. Write <code>check(tuples, obj, relation, user)</code> and <code>list_objects(tuples, relation, user, prefix)</code> returning the sorted objects starting with <code>prefix</code> on which the user has the relation. Cycles in groups or parents must not loop forever.`,
sig:"check(tuples, obj, relation, user) / list_objects(tuples, relation, user, prefix)",st:R`def check(tuples, obj, relation, user):
    pass

def list_objects(tuples, relation, user, prefix):
    pass`,
setup:R`T = [("doc:plan", "owner", "user:ann"), ("doc:plan", "editor", "group:eng#member"),
     ("group:eng", "member", "user:bo"), ("group:eng", "member", "group:interns#member"),
     ("group:interns", "member", "user:cy"), ("folder:hr", "viewer", "user:dee"),
     ("doc:salaries", "parent", "folder:hr"), ("folder:hr", "parent", "folder:root"),
     ("folder:root", "owner", "user:root"), ("group:a", "member", "group:b#member"),
     ("group:b", "member", "group:a#member"), ("doc:loop", "viewer", "group:a#member")]`,
cons:["Up to 10⁴ tuples"],
T:[["[check(T, 'doc:plan', r, 'user:ann') for r in ['owner', 'editor', 'viewer']]","[True, True, True]"],["[check(T, 'doc:plan', 'editor', 'user:bo'), check(T, 'doc:plan', 'owner', 'user:bo'), check(T, 'doc:plan', 'viewer', 'user:cy')]","[True, False, True]"],["[check(T, 'doc:salaries', 'viewer', 'user:dee'), check(T, 'doc:salaries', 'editor', 'user:dee'), check(T, 'doc:salaries', 'owner', 'user:root')]","[True, False, True]"],["[check(T, 'doc:plan', 'viewer', 'user:eve'), check(T, 'doc:loop', 'viewer', 'user:eve')]","[False, False]"],["list_objects(T, 'viewer', 'user:cy', 'doc:')","['doc:plan']"],["list_objects(T, 'viewer', 'user:root', '')","['doc:salaries', 'folder:hr', 'folder:root']"]],
h:["check(obj, rel): look at tuples for obj with rel or any stronger relation; a subject matches if it's the user or a userset containing the user; then try the parent."],
hz:["Zanzibar-style systems store facts as tuples and derive permissions by rewriting rules: a relation is granted directly, implied by a stronger relation on the same object (owner → editor → viewer), or inherited from a parent object. Usersets let a tuple point at 'all members of group X', which is itself a relation check.","Define the relations that imply each one: viewer ← {viewer, editor, owner}, editor ← {editor, owner}, owner ← {owner}. <code>check</code>: for tuples on obj with one of those relations, accept if the subject is the user, or if it's <code>group#rel</code> and <code>check(group, rel, user)</code> holds. Otherwise follow each <code>parent</code> tuple and check the same relation there. Carry a visited set of (object, relation) pairs to stop cycles.","<code>IMPLIED = {\"viewer\": {\"viewer\", \"editor\", \"owner\"}, \"editor\": {\"editor\", \"owner\"}, \"owner\": {\"owner\"}, \"member\": {\"member\"}}</code>; recursive <code>_check(obj, rel, user, seen)</code> returning False when <code>(obj, rel)</code> is in seen; for usersets <code>o, _, r = subj.partition(\"#\")</code>. <code>list_objects</code>: collect every object appearing in the tuples (first field and parent targets), filter by prefix and check."],
sol:R`IMPLIED = {"viewer": {"viewer", "editor", "owner"}, "editor": {"editor", "owner"}, "owner": {"owner"}}

def _check(tuples, obj, rel, user, seen):
    if (obj, rel) in seen:
        return False
    seen = seen | {(obj, rel)}
    grants = IMPLIED.get(rel, {rel})
    for o, r, subj in tuples:
        if o != obj or r not in grants:
            continue
        if subj == user:
            return True
        if "#" in subj:
            so, _, sr = subj.partition("#")
            if _check(tuples, so, sr, user, seen):
                return True
    for o, r, parent in tuples:
        if o == obj and r == "parent" and _check(tuples, parent, rel, user, seen):
            return True
    return False

def check(tuples, obj, relation, user):
    return _check(tuples, obj, relation, user, frozenset())

def list_objects(tuples, relation, user, prefix):
    objs = {o for o, _, _ in tuples} | {s for _, r, s in tuples if r == "parent"}
    return sorted(o for o in objs if o.startswith(prefix) and check(tuples, o, relation, user))`,
why:`Google Drive-style sharing is the hardest common authorisation problem, and Zanzibar (with open-source versions like OpenFGA and SpiceDB) is the standard answer. Building the core shows why the model is so flexible, and why list queries ('what can I see?') are the expensive part at scale.`,
w:["Store an access list on every document and copy it on every share.","Store relationship tuples; derive permissions through implied relations, usersets and parents, with cycle protection.",["owner → editor → viewer","usersets: group#member","inherit from parent","visited (object, relation) set"],"Expanding group membership without a visited set, which loops forever on nested groups that include each other."]});

P({id:"nh64",tp:"eng",c:"sec.passwords",t:"Migrate legacy password hashes without resets",d:"H",pr:2,
p:`A legacy table stores unsalted MD5 hex hashes as <code>"md5$HEX"</code>. Records in the new format are <code>"s1$n$salt_hex$hash_hex"</code> made with the setup's <code>slow(data_bytes, salt, n)</code>. Write <code>wrap(record, salt, n)</code>: turn an <code>md5$</code> record into <code>"w1$n$salt_hex$hash_hex"</code> where the hash is <code>slow</code> of the MD5 hex string's bytes (so no MD5 stays in the table); return other records unchanged. Write <code>new_record(pw, salt, n)</code> for the s1 format (slow of the password's UTF-8 bytes). Then <code>login(record, pw, salt, n)</code> returning <code>(ok, record_to_store)</code>: verify any of the three formats in constant time; on success, if the record isn't s1 with at least n rounds, return a fresh <code>new_record(pw, salt, n)</code>, otherwise the record unchanged; on failure return the record unchanged.`,
sig:"wrap(record, salt, n) / new_record(pw, salt, n) / login(record, pw, salt, n)",st:R`def wrap(record, salt, n):
    pass

def new_record(pw, salt, n):
    pass

def login(record, pw, salt, n):
    pass`,
setup:R`import hashlib

def slow(data, salt, n):
    h = hashlib.sha256(salt + data).digest()
    for _ in range(n):
        h = hashlib.sha256(h).digest()
    return h.hex()

LEGACY = "md5$" + hashlib.md5(b"hunter2").hexdigest()`,
T:[["wrap(LEGACY, b'ab', 5).split('$')[:3]","['w1', '5', '6162']"],["hashlib.md5(b'hunter2').hexdigest() in wrap(LEGACY, b'ab', 5)","False"],["[wrap(new_record('x', b'ab', 5), b'cd', 9) == new_record('x', b'ab', 5)]","[True]"],["[login(LEGACY, 'hunter2', b's', 5), login(LEGACY, 'nope', b's', 5)]","[(True, 's1$5$73$6b2f8662db5047c9a3672ee487f5cba5b59707690cd18fef42284d404df45722'), (False, 'md5$2ab96390c7dbe3439de74d0c9b0b1767')]"],["login(wrap(LEGACY, b'ab', 5), 'hunter2', b'zz', 7)","(True, 's1$7$7a7a$e1f6a2fc70d54c5790a7088c863326ee26cd52363b6c68b7892875b5b0e83811')"],["[login(wrap(LEGACY, b'ab', 5), 'Hunter2', b'zz', 7)[0], login(new_record('pw', b'q', 7), 'pw', b'zz', 7)[1] == new_record('pw', b'q', 7), login(new_record('pw', b'q', 3), 'pw', b'zz', 7)[1].split('$')[:3]]","[False, True, ['s1', '7', '7a7a']]"]],
h:["Write one function computing the expected hash string for a record and a candidate password, by format."],
hz:["When moving off a weak hash, don't wait for every user to log in: wrap existing hashes inside the strong function right away (strong(md5(pw))), so a leak no longer exposes MD5 values. At each successful login you know the real password, so replace the record with a direct strong hash. Verification must handle every format during the transition.","Parse the record by its prefix. For md5: expected = md5 hex of the password. For w1: expected = slow(md5_hex(pw).encode(), salt, n). For s1: expected = slow(pw.encode(), salt, n). Compare with <code>hmac.compare_digest</code>. On success, upgrade unless it's already s1 with enough rounds.","<code>kind, *rest = record.split(\"$\")</code>; md5: <code>ok = compare_digest(md5(pw.encode()).hexdigest(), rest[0])</code>; w1/s1: <code>rounds, salt_hex, h = rest</code>, data = <code>md5_hex.encode()</code> or <code>pw.encode()</code>; <code>upgrade = not (kind == \"s1\" and int(rounds) &gt;= n)</code>."],
sol:R`import hashlib
import hmac

def wrap(record, salt, n):
    if not record.startswith("md5$"):
        return record
    md5_hex = record.split("$", 1)[1]
    return "w1$" + str(n) + "$" + salt.hex() + "$" + slow(md5_hex.encode(), salt, n)

def new_record(pw, salt, n):
    return "s1$" + str(n) + "$" + salt.hex() + "$" + slow(pw.encode(), salt, n)

def _verify(record, pw):
    kind, *rest = record.split("$")
    md5_hex = hashlib.md5(pw.encode()).hexdigest()
    if kind == "md5":
        return hmac.compare_digest(md5_hex, rest[0])
    rounds, salt_hex, h = rest
    data = md5_hex.encode() if kind == "w1" else pw.encode()
    return hmac.compare_digest(slow(data, bytes.fromhex(salt_hex), int(rounds)), h)

def login(record, pw, salt, n):
    if not _verify(record, pw):
        return False, record
    kind, rounds = record.split("$")[0], record.split("$")[1]
    if kind == "s1" and rounds.isdigit() and int(rounds) >= n:
        return True, record
    return True, new_record(pw, salt, n)`,
why:`Hash migrations are a real job on most long-lived systems (LinkedIn and others had unsalted hashes leak). The wrap-then-upgrade pattern protects every account immediately without forcing resets, and the same verify-then-upgrade logic handles routine work-factor increases.`,
w:["Wait for users to log in and fix their hash then.","Wrap legacy hashes now; verify every format in constant time; upgrade to the direct strong hash at login.",["w1 = slow(md5_hex)","s1 = slow(password)","compare_digest for every format","upgrade unless s1 with enough rounds"],"Leaving the raw MD5 values in a backup or another column after wrapping."]});

P({id:"nh65",tp:"eng",c:"sec.hashing",t:"Merkle roots and inclusion proofs",d:"H",pr:2,
p:`Build a Merkle tree over byte strings, as transparency logs do. Leaf hash = SHA-256 of <code>b"\\x00" + data</code>; internal node = SHA-256 of <code>b"\\x01" + left + right</code> (the prefixes stop a leaf being passed off as a node). At each level, if the number of nodes is odd, the last one is carried up unchanged. Write <code>root(items)</code> (hex; for no items, the SHA-256 of empty bytes), <code>proof(items, index)</code> returning a list of <code>(side, sibling_hex)</code> pairs from the leaf upward, with side <code>"L"</code> or <code>"R"</code> saying where the sibling sits (levels where the node is carried up add nothing), and <code>verify(data, proof, root_hex)</code>.`,
sig:"root(items) / proof(items, index) / verify(data, proof, root_hex)",st:R`def root(items):
    pass

def proof(items, index):
    pass

def verify(data, proof, root_hex):
    pass`,
setup:R`import hashlib
ITEMS = [b"cert-a", b"cert-b", b"cert-c", b"cert-d", b"cert-e"]`,
cons:["Up to 10⁵ items"],
T:[["root(ITEMS)[:16]","'56a1ac478ef356f9'"],["root([])","'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'"],["[len(proof(ITEMS, i)) for i in range(5)]","[3, 3, 3, 3, 1]"],["all(verify(ITEMS[i], proof(ITEMS, i), root(ITEMS)) for i in range(5))","True"],["[verify(b'cert-x', proof(ITEMS, 1), root(ITEMS)), verify(ITEMS[1], proof(ITEMS, 2), root(ITEMS))]","[False, False]"],["[root([b'x']) == hashlib.sha256(b'\\x00x').hexdigest(), proof([b'x'], 0)]","[True, []]"]],
h:["Build the levels bottom-up as lists of bytes; for a proof, track the index: the sibling is index ^ 1 if it exists, then index //= 2."],
hz:["A Merkle root commits to every item: change one and the root changes. An inclusion proof is the list of sibling hashes on the path from a leaf to the root; the verifier recomputes the path and compares with a root it trusts, using only about log₂ n hashes. Domain separation (0x00 for leaves, 0x01 for nodes) prevents second-preimage tricks.","Write <code>leaf(d)</code> and <code>node(l, r)</code>. Build the leaf level, then repeatedly pair adjacent nodes, carrying an odd last node up. For proofs, at each level with index i: if i is even and i + 1 exists, the sibling is on the right; if i is odd, it's on the left (i − 1); if i is the carried-up last node, add nothing; then i //= 2. Verification folds the pairs into the leaf hash.","<code>while len(level) &gt; 1: nxt = [node(level[i], level[i + 1]) for i in range(0, len(level) - 1, 2)]; if len(level) % 2: nxt.append(level[-1]); level = nxt</code>. Verify: <code>h = leaf(data); for side, s in proof: h = node(bytes.fromhex(s), h) if side == \"L\" else node(h, bytes.fromhex(s))</code>; compare hex."],
sol:R`import hashlib

def _leaf(d):
    return hashlib.sha256(b"\x00" + d).digest()

def _node(l, r):
    return hashlib.sha256(b"\x01" + l + r).digest()

def _up(level):
    nxt = [_node(level[i], level[i + 1]) for i in range(0, len(level) - 1, 2)]
    if len(level) % 2:
        nxt.append(level[-1])
    return nxt

def root(items):
    if not items:
        return hashlib.sha256(b"").hexdigest()
    level = [_leaf(d) for d in items]
    while len(level) > 1:
        level = _up(level)
    return level[0].hex()

def proof(items, index):
    level, i, out = [_leaf(d) for d in items], index, []
    while len(level) > 1:
        if i % 2 == 1:
            out.append(("L", level[i - 1].hex()))
        elif i + 1 < len(level):
            out.append(("R", level[i + 1].hex()))
        level, i = _up(level), i // 2
    return out

def verify(data, proof, root_hex):
    h = _leaf(data)
    for side, s in proof:
        h = _node(bytes.fromhex(s), h) if side == "L" else _node(h, bytes.fromhex(s))
    return h.hex() == root_hex`,
why:`Merkle trees let you verify one item from a huge untrusted data set with a handful of hashes. Certificate Transparency, git, package transparency logs, blockchains and database anti-entropy repair all rely on them.`,
w:["Download the whole log to check one entry.","Hash leaves and pairs with domain prefixes; prove inclusion with sibling hashes; recompute to verify.",["0x00 leaf, 0x01 node prefixes","carry the odd node up","sibling side L/R","fold and compare with the trusted root"],"Losing track of which side the sibling is on, so valid proofs fail."]});

P({id:"nh66",tp:"eng",c:"sec.publickey",t:"Does this certificate fit this host?",d:"E",pr:1,
p:`Write <code>name_matches(pattern, host)</code> following browser rules: case-insensitive; an exact match passes; a pattern starting with <code>*.</code> matches exactly one extra leftmost label (<code>*.example.com</code> matches <code>a.example.com</code> but not <code>example.com</code> or <code>a.b.example.com</code>); no other wildcards are allowed. Then <code>cert_ok(cert, host, now)</code> where cert has <code>names</code> (a list), <code>not_before</code> and <code>not_after</code> (numbers): return <code>"ok"</code>, <code>"expired"</code> (now &gt; not_after), <code>"not yet valid"</code> (now &lt; not_before) or <code>"name mismatch"</code>, checking the dates first.`,
sig:"name_matches(pattern, host) / cert_ok(cert, host, now)",st:R`def name_matches(pattern, host):
    pass

def cert_ok(cert, host, now):
    pass`,
setup:R`CERT = {"names": ["example.com", "*.example.com"], "not_before": 100, "not_after": 200}`,
T:[["[name_matches('example.com', 'EXAMPLE.com'), name_matches('*.example.com', 'api.example.com'), name_matches('*.example.com', 'example.com')]","[True, True, False]"],["[name_matches('*.example.com', 'a.b.example.com'), name_matches('a*.example.com', 'ab.example.com'), name_matches('*.example.com', 'evil-example.com')]","[False, False, False]"],["[cert_ok(CERT, 'www.example.com', 150), cert_ok(CERT, 'example.com', 150), cert_ok(CERT, 'example.org', 150)]","['ok', 'ok', 'name mismatch']"],["[cert_ok(CERT, 'example.com', 201), cert_ok(CERT, 'example.com', 99), cert_ok(CERT, 'nope.org', 300)]","['expired', 'not yet valid', 'expired']"]],
h:["Split into labels; for a wildcard, the label counts must match and all labels after the first must be equal."],
hz:["A browser accepts a certificate only if it's within its validity period, chains to a trusted root, and one of its names covers the host. Wildcards are deliberately narrow: one whole leftmost label, never partial labels or deeper subdomains.","Lowercase both. If they're equal, match. If the pattern starts with <code>*.</code>, split both on dots: same number of labels and identical labels after the first. Any other <code>*</code> means no match. For <code>cert_ok</code>, check dates, then whether any name matches.","<code>p, h = pattern.lower(), host.lower()</code>; <code>if p == h: return True</code>; <code>if not p.startswith(\"*.\") or \"*\" in p[1:]: return False</code>; <code>pl, hl = p.split(\".\"), h.split(\".\")</code>; <code>return len(pl) == len(hl) and pl[1:] == hl[1:]</code>."],
sol:R`def name_matches(pattern, host):
    p, h = pattern.lower(), host.lower()
    if p == h and "*" not in p:
        return True
    if not p.startswith("*.") or "*" in p[1:]:
        return False
    pl, hl = p.split("."), h.split(".")
    return len(pl) == len(hl) and pl[1:] == hl[1:]

def cert_ok(cert, host, now):
    if now > cert["not_after"]:
        return "expired"
    if now < cert["not_before"]:
        return "not yet valid"
    if any(name_matches(n, host) for n in cert["names"]):
        return "ok"
    return "name mismatch"`,
why:`Hostname verification is the step that turns 'some valid certificate' into 'the certificate for the site I meant'. Skipping it (a common bug in hand-rolled TLS clients) makes encryption useless against a man in the middle.`,
w:["Accept any certificate signed by a trusted CA.","Check validity dates, then match the host against the names with strict one-label wildcards.",["case-insensitive","*. covers exactly one label","no partial wildcards","dates before names"],"Letting *.example.com match example.com or deeper subdomains."]});

P({id:"nh67",tp:"eng",c:"sec.ddos",t:"Fixed-window rate limiting with Retry-After",d:"E",pr:1,
p:`Write <code>FixedWindow(limit, window)</code> with <code>hit(key, t)</code> returning <code>(status, retry_after)</code>: windows start at multiples of <code>window</code> seconds (t // window); each key may make <code>limit</code> requests per window. Allowed requests return <code>(200, 0)</code>; rejected ones return <code>(429, seconds until the next window starts)</code>. Rejected requests still count (so hammering doesn't help). Also write <code>stats()</code> returning <code>{key: rejected_count}</code> for keys with at least one rejection, sorted by key.`,
sig:"FixedWindow(limit, window).hit(key, t) / stats()",st:R`class FixedWindow:
    def __init__(self, limit, window):
        pass

    def hit(self, key, t):
        pass

    def stats(self):
        pass`,
T:[["(lambda f: [f.hit('a', t) for t in [0, 1, 2, 59]])(FixedWindow(2, 60))","[(200, 0), (200, 0), (429, 58), (429, 1)]"],["(lambda f: [f.hit('a', 59), f.hit('a', 59), f.hit('a', 60), f.hit('b', 60)])(FixedWindow(1, 60))","[(200, 0), (429, 1), (200, 0), (200, 0)]"],["(lambda f: ([f.hit('x', t) for t in [0, 0, 0, 10, 10]], f.stats()))(FixedWindow(2, 10))","([(200, 0), (200, 0), (429, 10), (200, 0), (200, 0)], {'x': 1})"],["(lambda f: ([f.hit(k, 5) for k in 'abacb'], f.stats()))(FixedWindow(1, 60))","([(200, 0), (200, 0), (429, 55), (200, 0), (429, 55)], {'a': 1, 'b': 1})"]],
h:["Key the counter by (key, t // window); the next window starts at (t // window + 1) × window."],
hz:["A fixed-window limiter is the simplest per-client limit: count requests per key per interval, reject above the limit, and tell clients when to retry (HTTP 429 with Retry-After) so well-behaved ones back off instead of hammering.","Keep a dict from (key, window index) to a count and another of rejections per key. In <code>hit</code>, increment the count; if it exceeds the limit, record a rejection and return 429 with <code>(w + 1) * window - t</code>.","<code>w = t // self.window</code>; <code>c = self.counts[(key, w)] = self.counts.get((key, w), 0) + 1</code>; <code>if c &lt;= self.limit: return (200, 0)</code>; <code>self.rej[key] = self.rej.get(key, 0) + 1</code>; <code>return (429, (w + 1) * self.window - t)</code>; <code>stats</code>: <code>dict(sorted(self.rej.items()))</code>."],
sol:R`class FixedWindow:
    def __init__(self, limit, window):
        self.limit, self.window = limit, window
        self.counts, self.rej = {}, {}

    def hit(self, key, t):
        w = t // self.window
        c = self.counts[(key, w)] = self.counts.get((key, w), 0) + 1
        if c <= self.limit:
            return (200, 0)
        self.rej[key] = self.rej.get(key, 0) + 1
        return (429, (w + 1) * self.window - t)

    def stats(self):
        return dict(sorted(self.rej.items()))`,
why:`Fixed windows are what many APIs (and Redis INCR-plus-EXPIRE recipes) use first. Returning Retry-After is part of being a good API citizen and makes clients' backoff predictable.`,
w:["Reject without telling clients when to come back.","Count per (key, window); 429 with seconds to the next window; track rejections.",["window index t // window","limit per key per window","retry = next window start − t","rejected requests still count"],"Not counting rejected requests, which gives attackers free retries."]});

P({id:"nh68",tp:"eng",c:"sec.ddos",t:"Sliding-window counters and subnet floods",d:"H",pr:2,
p:`Fixed windows allow double bursts at boundaries; a sliding-window counter smooths them. Write <code>Sliding(limit, window)</code> with <code>allow(key, t)</code>: keep counts for the current fixed window and the previous one; estimate = previous_count × (1 − elapsed_fraction) + current_count, where elapsed_fraction = (t mod window) / window. Allow (and count) the request if estimate + 1 ≤ limit; rejected requests aren't counted. Then <code>flood_subnets(requests, window, threshold)</code>: requests are <code>(t, ip)</code> sorted by time; group IPv4 addresses by /24 and return the sorted subnets (like <code>"203.0.113.0/24"</code>) that at some moment had more than <code>threshold</code> requests in the last <code>window</code> seconds (t − window &lt; t' ≤ t).`,
sig:"Sliding(limit, window).allow(key, t) / flood_subnets(requests, window, threshold)",st:R`class Sliding:
    def __init__(self, limit, window):
        pass

    def allow(self, key, t):
        pass

def flood_subnets(requests, window, threshold):
    pass`,
setup:R`REQ = [(0, "203.0.113.5"), (1, "203.0.113.9"), (1, "198.51.100.7"), (2, "203.0.113.200"), (3, "203.0.113.5"),
       (20, "198.51.100.7"), (40, "198.51.100.8"), (41, "198.51.100.9"), (42, "198.51.100.7"), (60, "192.0.2.1")]`,
cons:["Up to 10⁵ requests"],
T:[["(lambda s: [s.allow('k', t) for t in [0, 1, 2, 3, 4]])(Sliding(3, 10))","[True, True, True, False, False]"],["(lambda s: [s.allow('k', t) for t in [7, 8, 9, 10, 15, 16]])(Sliding(3, 10))","[True, True, True, False, True, False]"],["(lambda s: [s.allow('k', t) for t in [0, 0, 25, 25, 25, 25]])(Sliding(3, 10))","[True, True, True, True, True, False]"],["(lambda s: [s.allow('a', 0), s.allow('b', 0), s.allow('a', 0)])(Sliding(1, 10))","[True, True, False]"],["flood_subnets(REQ, 10, 3)","['203.0.113.0/24']"],["[flood_subnets(REQ, 30, 3), flood_subnets(REQ, 100, 9), flood_subnets([], 5, 0)]","[['198.51.100.0/24', '203.0.113.0/24'], [], []]"]],
h:["Store per key (window_index, current_count, previous_count); when the window index moves on by one, the current count becomes the previous; by more, both reset."],
hz:["A sliding-window counter approximates 'requests in the last N seconds' with two numbers per key: it assumes the previous window's requests were spread evenly and counts only the part still inside the sliding window. Botnets often come from many addresses in the same networks, so aggregating by subnet (or ASN) reveals floods that per-IP limits miss.","For each key keep (w, cur, prev). On a request at t with index nw = t // window: if nw == w + 1, set prev = cur, cur = 0; if nw &gt; w + 1, set both to 0; update w. Compute the estimate and allow if estimate + 1 ≤ limit, incrementing cur. For subnets, map each IP to its first three octets, keep a deque of timestamps per subnet, pop those ≤ t − window, and flag when the length exceeds the threshold.","<code>est = prev * (1 - (t % window) / window) + cur</code>; <code>if est + 1 &lt;= limit: cur += 1</code>. Subnet: <code>net = \".\".join(ip.split(\".\")[:3]) + \".0/24\"</code>; <code>q = qs.setdefault(net, deque()); q.append(t); while q[0] &lt;= t - window: q.popleft()</code>; <code>if len(q) &gt; threshold: flagged.add(net)</code>."],
sol:R`from collections import deque

class Sliding:
    def __init__(self, limit, window):
        self.limit, self.window, self.state = limit, window, {}

    def allow(self, key, t):
        nw = t // self.window
        w, cur, prev = self.state.get(key, (nw, 0, 0))
        if nw == w + 1:
            prev, cur = cur, 0
        elif nw > w + 1:
            prev, cur = 0, 0
        est = prev * (1 - (t % self.window) / self.window) + cur
        ok = est + 1 <= self.limit
        if ok:
            cur += 1
        self.state[key] = (nw, cur, prev)
        return ok

def flood_subnets(requests, window, threshold):
    qs, flagged = {}, set()
    for t, ip in requests:
        net = ".".join(ip.split(".")[:3]) + ".0/24"
        q = qs.setdefault(net, deque())
        q.append(t)
        while q[0] <= t - window:
            q.popleft()
        if len(q) > threshold:
            flagged.add(net)
    return sorted(flagged)`,
why:`This is the algorithm Cloudflare described for its rate limiter: two counters per key, smooth limits, no per-request logs. Aggregating by network catches distributed floods that slip under per-IP limits, which is how edge providers spot botnets early.`,
w:["Limit each IP separately with fixed windows.","Weight the previous window by its overlap; aggregate by /24 with a time-ordered queue per subnet.",["est = prev × (1 − fraction) + cur","roll windows: shift or reset","/24 = first three octets","deque of timestamps per subnet"],"Counting rejected requests in the sliding estimate, which keeps a client locked out long after it slows down."]});

// ---------- 3-level hints for the older problems ----------
PX("sc5",{hz:[
"Authorisation checks combine several conditions, each of which must pass: the same organisation (tenant isolation), a role that includes the action, and then object-level rules (ownership or sharing). Anything not explicitly allowed is denied.",
"Return False first if the orgs differ, then if the action isn't in the role's permission set (unknown roles get an empty set). Admins pass from there. For others: read needs ownership or being in shared_with; write needs ownership; any other action is denied.",
"<code>if user[\"org\"] != doc[\"org\"]: return False</code>; <code>if action not in ROLES.get(user[\"role\"], set()): return False</code>; <code>if user[\"role\"] == \"admin\": return True</code>; <code>owner = doc[\"owner\"] == user[\"id\"]</code>; read → <code>owner or user[\"id\"] in doc[\"shared_with\"]</code>; write → <code>owner</code>; else False."]});
PX("ze25",{hz:[
"ABAC evaluates policies over attributes of the user, resource and environment. A common combining rule is deny-overrides: if any matching policy denies, deny; else allow if any matching policy allows; else deny by default.",
"Write <code>get(ctx, path)</code> walking the dotted path through nested dicts, and <code>holds(ctx, cond)</code> applying the operator (eq_attr compares with another attribute path). A policy matches when its action equals the request's and all its conditions hold.",
"<code>match = [p for p in policies if p[\"action\"] == action and all(holds(ctx, c) for c in p[\"when\"])]</code>; <code>if any(p[\"effect\"] == \"deny\" for p in match): return \"deny\"</code>; <code>return \"allow\" if any(p[\"effect\"] == \"allow\" for p in match) else \"deny\"</code>."]});
PX("sc6",{hz:[
"PBKDF2 stretches a password by chaining HMAC many times and XOR-ing the results, so each guess costs many hash computations. The stored record keeps the algorithm, iterations and salt so it can be verified and upgraded later.",
"U₁ is HMAC(pw, salt + block index 1 as four big-endian bytes); each next U is HMAC(pw, previous U); XOR them all into the key. Format the record with dollar separators. To verify, split, recompute with the stored salt and iterations and compare in constant time. needs_rehash compares the stored iterations with the minimum.",
"<code>u = hmac.new(pw, salt + (1).to_bytes(4, \"big\"), hashlib.sha256).digest(); key = u</code>; loop: <code>u = hmac.new(pw, u, hashlib.sha256).digest(); key = bytes(a ^ b for a, b in zip(key, u))</code>. <code>verify</code>: <code>hmac.compare_digest(hash_password(pw, bytes.fromhex(salt_hex), int(it)), stored)</code>."]});
PX("sc7",{hz:[
"Modern password policy (NIST 800-63B) favours length and screening against known-breached passwords over composition rules. Also reject passwords that contain the username or are mostly one repeated character.",
"Build a list of problems in the given order: length below 12, above 128, the lowercase username appearing in the lowercase password, the lowercase password in the breached set, and the most common character making up more than half the password.",
"<code>if username and username.lower() in pw.lower(): problems.append(\"contains username\")</code>; <code>if pw.lower() in breached: ...</code>; <code>if pw and Counter(pw).most_common(1)[0][1] &gt; len(pw) / 2: problems.append(\"repetitive\")</code>."]});
PX("sc8",{hz:[
"Webhook providers sign <code>timestamp.body</code> with a shared secret using HMAC-SHA256 and send the timestamp and signature in a header. The receiver recomputes the MAC, compares in constant time, and rejects stale timestamps to stop replays.",
"Parse the header into a dict by splitting on commas and then on the first <code>=</code>. Recompute the MAC with the header's timestamp, compare with <code>v1</code> using <code>hmac.compare_digest</code> (return \"bad signature\" if different), then check <code>abs(now - ts) &gt; tolerance</code> for \"too old\".",
"<code>_mac = hmac.new(secret.encode(), (str(ts) + \".\" + body).encode(), hashlib.sha256).hexdigest()</code>; <code>parts = dict(p.split(\"=\", 1) for p in header.split(\",\"))</code>; <code>if not hmac.compare_digest(_mac(secret, body, ts), parts.get(\"v1\", \"\")): return \"bad signature\"</code>."]});
PX("ze26",{hz:[
"Subresource Integrity pins the exact bytes of a script: the browser hashes what the CDN served and refuses to run it unless it matches. The attribute value is the algorithm name, a dash, and the base64 of the raw digest; several values may be listed.",
"Use <code>hashlib.new(alg, data).digest()</code>, base64-encode it and prefix the algorithm. To check, split the integrity string on whitespace, ignore unsupported algorithms, and return True if any listed value equals the freshly computed one (compared in constant time).",
"<code>alg + \"-\" + base64.b64encode(hashlib.new(alg, data).digest()).decode()</code>; <code>for item in integrity.split(): alg, _, _ = item.partition(\"-\"); if alg in (\"sha256\", \"sha384\", \"sha512\") and hmac.compare_digest(item, sri(data, alg)): return True</code>."]});
PX("sc9",{hz:[
"RSA: n = p·q, φ = (p−1)(q−1), the public exponent e and private exponent d satisfy e·d ≡ 1 (mod φ). Encrypting and verifying use e; decrypting and signing use d. All operations are modular exponentiation.",
"Compute n and φ, get d with <code>pow(e, -1, phi)</code>, and return ((n, e), (n, d)). Each other function unpacks its key and calls three-argument <code>pow</code>. Verification compares sᵉ mod n with the message.",
"<code>encrypt: pow(m, e, n)</code>; <code>decrypt: pow(c, d, n)</code>; <code>sign: pow(m, d, n)</code>; <code>verify: pow(s, e, n) == m</code>."]});
PX("sc10",{hz:[
"In Diffie–Hellman both sides compute g^(ab) mod p from the other's public value. An active attacker who swaps in their own public value ends up sharing one key with each side, which is why key exchange must be authenticated.",
"<code>dh_public</code> and <code>dh_shared</code> are single <code>pow</code> calls. For <code>mitm</code>, compute the attacker's public value M; Alice's key is M^a, Bob's is M^b; the attacker computes A^m and B^m from the real public values.",
"<code>M = dh_public(g, p, m)</code>; <code>alice_key = dh_shared(M, p, a)</code>; <code>bob_key = dh_shared(M, p, b)</code>; <code>attacker = (dh_shared(dh_public(g, p, a), p, m), dh_shared(dh_public(g, p, b), p, m))</code>."]});
PX("sc11",{hz:[
"Brute-force protection counts failed logins per IP in a sliding window and bans the IP for a while once the limit is reached. Blocked attempts aren't counted, and a successful login clears the failures.",
"Keep a dict of failure times and a dict of ban-until times per IP. If t is before the ban end, return blocked. On success, clear failures. On failure, keep failures newer than t − window, add t, and if the count reaches the limit, set the ban end to t + ban and clear the list. The attempt that hits the limit is still allowed.",
"<code>if t &lt; self.until.get(ip, -1): return \"blocked\"</code>; <code>f = [x for x in self.fails.get(ip, []) if x &gt; t - self.window] + [t]</code>; <code>if len(f) &gt;= self.max: self.until[ip] = t + self.ban; f = []</code>; <code>self.fails[ip] = f</code>."]});
PX("ze27",{hz:[
"A SYN flood leaves many handshakes half-open (SYN received, no final ACK). Tracking per-source half-open handshakes that are still recent shows which sources are flooding.",
"Replay events up to <code>now</code>, keeping a list of open SYN times per source: append on SYN, remove the oldest on ACK. At the end count, per source, the open SYNs with <code>now - t &lt;= timeout</code> and report sources whose count exceeds the limit.",
"<code>for t, src, kind in events: if t &gt; now: break; q = open_.setdefault(src, []); q.append(t) if kind == \"SYN\" else (q.pop(0) if q else None)</code>; <code>sorted(s for s, q in open_.items() if sum(1 for t in q if now - t &lt;= timeout) &gt; limit)</code>."]});

}
