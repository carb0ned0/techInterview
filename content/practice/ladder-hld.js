// Ladder problems for the system-design lessons (part 1: Warm-ups and Core). Each lesson gets a
// Warm-up (Easy), a Core (Medium) and a Challenge (Hard); these fill the missing steps.

// ---------- Warm-ups (Easy) ----------
P({id:"lh1",tp:"sysd",c:"hld.lb",t:"Which servers are healthy?",d:"E",pr:1,p:`A load balancer health-checks each server every few seconds. <code>checks</code> maps server → list of results (True = passed), oldest first. A server is out of rotation if its last <code>fails</code> checks all failed; otherwise it's in. Servers with fewer than <code>fails</code> checks are in unless every check so far failed; a server with no checks yet is in. Write <code>healthy(checks, fails=3)</code> returning the sorted healthy servers.`,
sig:"healthy(checks, fails=3)",st:R`def healthy(checks, fails=3):
    pass`,
T:[["healthy({'a': [True, True, True], 'b': [True, False, False, False], 'c': [False, False, True]})","['a', 'c']"],["healthy({'a': [False], 'b': [True, False]}, fails=2)","['b']"],["healthy({})","[]"]],
h:["recent = results[-fails:]; healthy unless recent is non-empty and all False."],
sol:R`def healthy(checks, fails=3):
    return sorted(s for s, results in checks.items() if not (results and not any(results[-fails:])))`,
why:`Requiring several failures in a row keeps one slow response from pulling a good server, while a dead one still leaves rotation within seconds.`,
w:["Remove a server after a single failed check (flaps on every blip).","Require several consecutive failures.",["Take the last few results","Out only if all failed"],"Pulling a server on one timeout."]});

P({id:"lh2",tp:"sysd",c:"hld.caching",t:"Expire a cache entry",d:"E",pr:1,p:`The cache maps key → <code>(value, expires_at)</code>. Write <code>get(cache, key, now)</code>: return the value if the key exists and <code>now &lt; expires_at</code>; if it has expired, delete it and return None; if missing, return None.`,
sig:"get(cache, key, now)",st:R`def get(cache, key, now):
    pass`,
setup:R`def run(now):
    c = {"a": (1, 10), "b": (2, 5)}
    return get(c, "a", now), get(c, "b", now), get(c, "z", now), sorted(c)`,
T:[["run(3)","(1, 2, None, ['a', 'b'])"],["run(7)","(1, None, None, ['a'])"],["run(10)","(None, None, None, [])"]],
h:["Check membership, then compare now with expires_at."],
sol:R`def get(cache, key, now):
    if key not in cache:
        return None
    value, expires_at = cache[key]
    if now >= expires_at:
        del cache[key]
        return None
    return value`,
why:`Lazy expiry costs nothing until a key is read; a background sweep can clean up the keys nobody reads.`,
w:["Never expire anything.","Check the expiry on read and clean up lazily.",["Missing → None","Expired → delete, None","Else value"],"Serving an entry at exactly its expiry time."]});

P({id:"lh3",tp:"sysd",c:"hld.cdn",t:"Content-hashed file names",d:"E",pr:1,p:`Write <code>versioned(name, content)</code> returning the file name with the first 8 hex characters of the MD5 of content inserted before the extension: <code>app.js</code> → <code>app.1a2b3c4d.js</code>. A name without an extension gets the hash appended after a dot.`,
sig:"versioned(name, content)",st:R`import hashlib

def versioned(name, content):
    pass`,
T:[["versioned('app.js', 'console.log(1)')","'app.6114f5ad.js'"],["versioned('app.js', 'console.log(2)')","'app.0730d8e9.js'"],["versioned('LICENSE', 'MIT')","'LICENSE.7abc1a23'"],["versioned('logo.min.svg', '<svg/>')","'logo.min.677433a0.svg'"]],
h:["h = hashlib.md5(content.encode()).hexdigest()[:8]; base, dot, ext = name.rpartition('.')."],
sol:R`import hashlib

def versioned(name, content):
    h = hashlib.md5(content.encode()).hexdigest()[:8]
    base, dot, ext = name.rpartition(".")
    if not dot:
        return name + "." + h
    return base + "." + h + "." + ext`,
why:`New content gets a new URL, so the CDN can cache every file forever and a deploy never serves a stale script.`,
w:["Purge the CDN on every deploy.","A new name for new content, cached forever.",["Hash the content","Insert before the last extension"],"Splitting on the first dot breaks names like logo.min.svg."]});

P({id:"lh4",tp:"sysd",c:"hld.datamodel",t:"Split a flat export into two tables",d:"E",pr:1,p:`An export has one row per order: <code>(order_id, customer_id, customer_name, amount)</code>, repeating the customer's name. Write <code>normalize(rows)</code> returning <code>(customers, orders)</code>: customers maps id → name; orders is a list of <code>(order_id, customer_id, amount)</code>. If one customer appears with two different names, raise <code>ValueError</code>.`,
sig:"normalize(rows)",st:R`def normalize(rows):
    pass`,
setup:R`def err(f):
    try:
        return f()
    except Exception as e:
        return type(e).__name__`,
T:[["normalize([(1, 7, 'Ann', 30), (2, 8, 'Bo', 5), (3, 7, 'Ann', 12)])","({7: 'Ann', 8: 'Bo'}, [(1, 7, 30), (2, 8, 5), (3, 7, 12)])"],["err(lambda: normalize([(1, 7, 'Ann', 30), (2, 7, 'Anne', 5)]))","'ValueError'"],["normalize([])","({}, [])"]],
h:["customers.setdefault(cid, name) returns the stored name; compare it with this row's."],
sol:R`def normalize(rows):
    customers, orders = {}, []
    for oid, cid, name, amount in rows:
        if customers.setdefault(cid, name) != name:
            raise ValueError("conflicting names for customer " + str(cid))
        orders.append((oid, cid, amount))
    return customers, orders`,
why:`Each fact lives in one row, so renaming a customer is one update and a conflicting copy can't exist.`,
w:["Keep the duplicated names and hope they stay in sync.","Store each fact once.",["Customers by id","Orders refer to the id","Detect conflicts"],"Silently keeping whichever name came last."]});

P({id:"lh5",tp:"sysd",c:"hld.replication",t:"How far behind is each replica?",d:"E",pr:1,p:`The leader has written up to log position <code>leader_pos</code>; <code>followers</code> maps name → its applied position. Write <code>lag_report(leader_pos, followers, max_lag)</code> returning <code>(lag_by_follower, readable)</code>, where readable is the sorted list of followers no more than max_lag entries behind (safe to serve reads).`,
sig:"lag_report(leader_pos, followers, max_lag)",st:R`def lag_report(leader_pos, followers, max_lag):
    pass`,
T:[["lag_report(1000, {'f1': 998, 'f2': 900, 'f3': 1000}, 5)","({'f1': 2, 'f2': 100, 'f3': 0}, ['f1', 'f3'])"],["lag_report(10, {'f1': 0}, 10)","({'f1': 10}, ['f1'])"],["lag_report(5, {}, 1)","({}, [])"]],
h:["lag = leader_pos − pos."],
sol:R`def lag_report(leader_pos, followers, max_lag):
    lag = {f: leader_pos - pos for f, pos in followers.items()}
    return lag, sorted(f for f, l in lag.items() if l <= max_lag)`,
why:`Lag is just leader position minus follower position; routing on it bounds how stale a read can be.`,
w:["Read from any follower regardless of lag.","Measure lag and route reads away from laggards.",["Lag per follower","Filter by the limit"],"Sending reads to a replica minutes behind."]});

P({id:"lh6",tp:"sysd",c:"hld.consistenthash",t:"Find a key's server on the ring",d:"E",pr:1,p:`The ring is a sorted list of <code>(position, server)</code> on a ring of size 100. A key at position h belongs to the first server at a position ≥ h, wrapping around to the first entry. Write <code>owner(ring, h)</code>.`,
sig:"owner(ring, h)",st:R`import bisect

def owner(ring, h):
    pass`,
setup:R`RING = [(10, "a"), (40, "b"), (75, "c")]`,
T:[["[owner(RING, h) for h in (5, 10, 11, 40, 74, 75)]","['a', 'a', 'b', 'b', 'c', 'c']"],["owner(RING, 99)","'a'"],["owner([(50, 'solo')], 3)","'solo'"]],
h:["i = bisect.bisect_left([p for p, _ in ring], h); wrap with i % len(ring)."],
sol:R`import bisect

def owner(ring, h):
    positions = [p for p, _ in ring]
    i = bisect.bisect_left(positions, h)
    return ring[i % len(ring)][1]`,
why:`Binary search makes lookup O(log n) in the number of ring positions, and the modulo wrap closes the circle.`,
w:["Scan the whole ring for each key.","Binary search for the first position ≥ h.",["bisect_left","Wrap past the end"],"Forgetting to wrap, so keys after the last server crash."]});

P({id:"lh7",tp:"sysd",c:"hld.cap",t:"Which side of a partition keeps working?",d:"E",pr:1,p:`A cluster of <code>total</code> nodes splits into groups that can't talk to each other. In a CP system, only a group with a strict majority may accept writes. Write <code>writable(groups, total)</code> returning a list of booleans, one per group.`,
sig:"writable(groups, total)",st:R`def writable(groups, total):
    pass`,
T:[["writable([['a', 'b', 'c'], ['d', 'e']], 5)","[True, False]"],["writable([['a', 'b'], ['c', 'd']], 4)","[False, False]"],["writable([['a'], ['b'], ['c']], 3)","[False, False, False]"]],
h:["len(group) > total // 2."],
sol:R`def writable(groups, total):
    return [len(g) > total // 2 for g in groups]`,
why:`Two groups can never both hold a strict majority, so at most one side accepts writes and there is no split brain.`,
w:["Let every group accept writes (split brain).","Only a strict majority may write.",["Count members","Compare with half"],"An even split: neither half has a majority, so nobody writes."]});

P({id:"lh8",tp:"sysd",c:"hld.api",t:"Match a REST route",d:"E",pr:1,p:`Routes look like <code>("GET", "/users/{id}/orders", "list_orders")</code>. Write <code>route(method, path, routes)</code> returning <code>(handler, params)</code> for the first route whose method matches and whose path matches segment by segment (a <code>{name}</code> segment matches anything and captures it), or <code>(None, {})</code>. Ignore a trailing slash.`,
sig:"route(method, path, routes)",st:R`def route(method, path, routes):
    pass`,
setup:R`ROUTES = [("GET", "/users/{id}", "get_user"), ("GET", "/users/{id}/orders", "list_orders"),
          ("POST", "/users", "create_user"), ("DELETE", "/users/{id}", "delete_user")]`,
T:[["route('GET', '/users/42', ROUTES)","('get_user', {'id': '42'})"],["route('GET', '/users/42/orders/', ROUTES)","('list_orders', {'id': '42'})"],["[route('POST', '/users', ROUTES), route('PUT', '/users/42', ROUTES)]","[('create_user', {}), (None, {})]"]],
h:["Split both on '/' after stripping slashes; lengths must match."],
sol:R`def route(method, path, routes):
    parts = path.strip("/").split("/")
    for m, pattern, handler in routes:
        pp = pattern.strip("/").split("/")
        if m != method or len(pp) != len(parts):
            continue
        params = {}
        for want, got in zip(pp, parts):
            if want.startswith("{") and want.endswith("}"):
                params[want[1:-1]] = got
            elif want != got:
                break
        else:
            return handler, params
    return None, {}`,
why:`Comparing segment by segment avoids prefix accidents, and braces turn path pieces into named parameters.`,
w:["A regex per route written by hand.","Compare segments; braces capture.",["Split into segments","Match or capture each","First match wins"],"Matching /users/42/orders against /users/{id} by prefix."]});

P({id:"lh9",tp:"sysd",c:"hld.blob",t:"Plan a multipart upload",d:"E",pr:1,p:`Write <code>plan_parts(size, part_size)</code> returning a list of <code>(part_number, start, end)</code> byte ranges (end exclusive), numbered from 1. The last part may be smaller. A size of 0 gives one empty part <code>(1, 0, 0)</code>.`,
sig:"plan_parts(size, part_size)",st:R`def plan_parts(size, part_size):
    pass`,
T:[["plan_parts(10, 4)","[(1, 0, 4), (2, 4, 8), (3, 8, 10)]"],["plan_parts(8, 4)","[(1, 0, 4), (2, 4, 8)]"],["plan_parts(0, 4)","[(1, 0, 0)]"],["len(plan_parts(10 ** 9, 100 * 2 ** 20))","10"]],
h:["for i, start in enumerate(range(0, size, part_size), 1): end = min(size, start + part_size)."],
sol:R`def plan_parts(size, part_size):
    if size == 0:
        return [(1, 0, 0)]
    return [(i, start, min(size, start + part_size)) for i, start in enumerate(range(0, size, part_size), 1)]`,
why:`Each part can be uploaded in parallel and retried alone, so a failure costs one part, not the whole file.`,
w:["Upload one huge request and restart from zero on failure.","Fixed-size parts, retried independently.",["Ranges of part_size","Last part shorter"],"An extra empty part when size divides evenly."]});

P({id:"lh10",tp:"sysd",c:"hld.search",t:"Normalise text for indexing",d:"E",pr:1,p:`Write <code>terms(text, stopwords)</code>: lower-case, split into runs of letters and digits, drop stopwords, and strip one trailing "s" from words longer than 3 letters (a crude plural rule), keeping order.`,
sig:"terms(text, stopwords)",st:R`import re

def terms(text, stopwords):
    pass`,
setup:R`STOP = {"the", "a", "of", "and"}`,
T:[["terms('The Lord of the Rings', STOP)","['lord', 'ring']"],["terms('Cats and dogs, bus stops!', STOP)","['cat', 'dog', 'bus', 'stop']"],["terms('', STOP)","[]"]],
h:["re.findall(r'[a-z0-9]+', text.lower())."],
sol:R`import re

def terms(text, stopwords):
    out = []
    for w in re.findall(r"[a-z0-9]+", text.lower()):
        if w in stopwords:
            continue
        if len(w) > 3 and w.endswith("s"):
            w = w[:-1]
        out.append(w)
    return out`,
why:`Search only works if the query and the index are normalised the same way.`,
w:["Index raw text, so 'Rings' never matches 'ring'.","Normalise the same way at index and query time.",["Lower-case","Tokenise","Stopwords","Simple stemming"],"Stemming 'bus' to 'bu' (hence the length rule)."]});

P({id:"lh11",tp:"sysd",c:"hld.microservices",t:"Pass a deadline down the call chain",d:"E",pr:1,p:`A request has <code>budget</code> milliseconds. It calls services in order; <code>calls</code> lists each call's duration. Before each call, if the remaining budget is less than that call's duration, skip it and every later call. Write <code>run_chain(calls, budget)</code> returning a list of "ok" / "skipped" and the time used.`,
sig:"run_chain(calls, budget)",st:R`def run_chain(calls, budget):
    pass`,
T:[["run_chain([20, 30, 40], 100)","(['ok', 'ok', 'ok'], 90)"],["run_chain([20, 30, 60], 100)","(['ok', 'ok', 'skipped'], 50)"],["run_chain([], 5)","([], 0)"]],
h:["Once one call is skipped, the rest are too."],
sol:R`def run_chain(calls, budget):
    used, out, stopped = 0, [], False
    for d in calls:
        if stopped or budget - used < d:
            stopped = True
            out.append("skipped")
        else:
            used += d
            out.append("ok")
    return out, used`,
why:`Passing the remaining budget down stops services from starting work whose answer nobody will wait for.`,
w:["Each service uses its own fixed timeout, ignoring how much time is left.","Propagate the remaining deadline.",["Track time used","Skip when the budget can't cover the call"],"Starting work that can't finish before the caller gives up."]});

P({id:"lh12",tp:"sysd",c:"hld.ratelimit",t:"When can I retry?",d:"E",pr:1,p:`A sliding-window-log limiter allows at most <code>limit</code> requests in any <code>window</code> seconds. Given the sorted times of a client's accepted requests and the current time, write <code>retry_after(times, limit, window, now)</code>: 0 if a request now would be allowed, otherwise the seconds until it would be. There can be more than <code>limit</code> accepted requests in the window, for example just after the limit was lowered.`,
sig:"retry_after(times, limit, window, now)",st:R`def retry_after(times, limit, window, now):
    pass`,
T:[["retry_after([1, 2, 3], 3, 10, 5)","6"],["retry_after([1, 2, 3], 3, 10, 11)","0"],["retry_after([1, 2], 3, 10, 5)","0"],["retry_after([0, 4, 8], 2, 10, 9)","5"]],
h:["recent = [t for t in times if t > now − window]; if len(recent) < limit: 0.","Otherwise wait until the oldest request that must leave does: recent[len(recent) − limit] + window − now."],
sol:R`def retry_after(times, limit, window, now):
    recent = [t for t in times if t > now - window]
    if len(recent) < limit:
        return 0
    return recent[len(recent) - limit] + window - now`,
why:`The slot that frees up is the one at index len(recent) − limit, so the client knows exactly when to come back.`,
w:["Tell clients to retry 'later'.","Compute exactly when a slot frees up.",["Requests in the window","Room? 0","Else when the right one expires"],"Waiting for the newest request to expire instead of the one that frees a slot."]});

P({id:"lh13",tp:"sysd",c:"hld.kvstore",t:"Which replicas hold a key?",d:"E",pr:1,p:`On a ring (sorted <code>(position, node)</code> pairs, possibly several per node), a key's preference list is the first <code>n</code> distinct nodes found walking clockwise from the first position ≥ the key's position (wrapping). Write <code>preference_list(ring, h, n)</code>.`,
sig:"preference_list(ring, h, n)",st:R`import bisect

def preference_list(ring, h, n):
    pass`,
setup:R`RING = [(5, "a"), (20, "b"), (30, "a"), (50, "c"), (80, "d")]`,
T:[["preference_list(RING, 10, 3)","['b', 'a', 'c']"],["preference_list(RING, 85, 2)","['a', 'b']"],["preference_list(RING, 25, 10)","['a', 'c', 'd', 'b']"]],
h:["Start at bisect_left; step through ring[(i + k) % len(ring)], skipping nodes already chosen; stop after one lap."],
sol:R`import bisect

def preference_list(ring, h, n):
    i = bisect.bisect_left([p for p, _ in ring], h)
    out = []
    for k in range(len(ring)):
        node = ring[(i + k) % len(ring)][1]
        if node not in out:
            out.append(node)
            if len(out) == n:
                break
    return out`,
why:`Skipping repeated nodes puts every replica on a different machine, even with virtual nodes on the ring.`,
w:["Take the next n ring positions, even if two belong to the same node.","Skip repeats so replicas sit on distinct nodes.",["Find the start","Walk clockwise","Skip duplicates"],"Two 'replicas' on the same machine."]});

P({id:"lh14",tp:"sysd",c:"hld.url",t:"Check a custom alias",d:"E",pr:1,p:`Write <code>check_alias(alias, taken, reserved=("api", "admin", "login"))</code> returning "ok" or the first problem: "length" (must be 4–16 characters), "characters" (only a–z, A–Z, 0–9, - and _), "reserved" (case-insensitive) or "taken" (case-insensitive).`,
sig:"check_alias(alias, taken, reserved=...)",st:R`import re

def check_alias(alias, taken, reserved=("api", "admin", "login")):
    pass`,
T:[["check_alias('my-shop', {'sale'})","'ok'"],["[check_alias('abc', set()), check_alias('hello world', set()), check_alias('Admin', set())]","['length', 'characters', 'reserved']"],["check_alias('SALE', {'sale'})","'taken'"]],
h:["re.fullmatch(r'[A-Za-z0-9_-]+', alias)."],
sol:R`import re

def check_alias(alias, taken, reserved=("api", "admin", "login")):
    if not 4 <= len(alias) <= 16:
        return "length"
    if not re.fullmatch(r"[A-Za-z0-9_-]+", alias):
        return "characters"
    low = alias.lower()
    if low in {r.lower() for r in reserved}:
        return "reserved"
    if low in {t.lower() for t in taken}:
        return "taken"
    return "ok"`,
why:`Checking in a fixed order gives the user one clear reason and protects routes like /admin.`,
w:["Accept any alias and fail later.","Validate in a fixed order with clear reasons.",["Length","Characters","Reserved","Taken"],"Letting someone claim /admin."]});

P({id:"lh15",tp:"sysd",c:"hld.chat",t:"Unread counts",d:"E",pr:1,p:`<code>latest</code> maps chat id → the newest message sequence number; <code>read</code> maps chat id → the last sequence the user has read (missing = 0). Write <code>unread(latest, read)</code> returning <code>(per_chat, total)</code>, where per_chat only lists chats with unread messages.`,
sig:"unread(latest, read)",st:R`def unread(latest, read):
    pass`,
T:[["unread({1: 10, 2: 5, 3: 7}, {1: 10, 2: 2})","({2: 3, 3: 7}, 10)"],["unread({}, {})","({}, 0)"],["unread({9: 3}, {9: 5})","({}, 0)"]],
h:["n = max(0, latest − read.get(chat, 0))."],
sol:R`def unread(latest, read):
    per = {c: max(0, s - read.get(c, 0)) for c, s in latest.items()}
    per = {c: n for c, n in per.items() if n}
    return per, sum(per.values())`,
why:`One read pointer per chat makes unread counts a subtraction, not a scan over messages.`,
w:["Store a read flag on every message.","One 'read up to' number per chat.",["Difference per chat","Drop zeros","Total"],"Negative counts when read is ahead (multi-device race)."]});

P({id:"lh16",tp:"sysd",c:"hld.youtube",t:"Cut a video into segments",d:"E",pr:1,p:`Write <code>segments(duration, seg=6)</code> returning <code>(start, end)</code> times in seconds for each segment of a video; the last one may be shorter. Durations are floats; round ends to 3 decimals.`,
sig:"segments(duration, seg=6)",st:R`def segments(duration, seg=6):
    pass`,
T:[["segments(15)","[(0, 6), (6, 12), (12, 15)]"],["segments(12, 4)","[(0, 4), (4, 8), (8, 12)]"],["len(segments(3600))","600"],["segments(0)","[]"]],
h:["start = 0; while start < duration: append (start, round(min(duration, start + seg), 3))."],
sol:R`def segments(duration, seg=6):
    out, start = [], 0
    while start < duration:
        out.append((start, round(min(duration, start + seg), 3)))
        start += seg
    return out`,
why:`Short segments let the player switch quality between segments and start playback after the first one.`,
w:["One file per video, so quality can't change mid-play.","Short segments, each fetched separately.",["Step by seg","Clip the last"],"An empty trailing segment when the duration divides evenly."]});

P({id:"lh17",tp:"sysd",c:"hld.notification",t:"Is it quiet time?",d:"E",pr:1,p:`Write <code>is_quiet(hour, start, end)</code>: True if hour (0–23) is in the quiet window from start (inclusive) to end (exclusive). The window may cross midnight (22 → 7). If start == end there is no quiet time.`,
sig:"is_quiet(hour, start, end)",st:R`def is_quiet(hour, start, end):
    pass`,
T:[["[is_quiet(h, 22, 7) for h in (21, 22, 3, 7)]","[False, True, True, False]"],["[is_quiet(h, 13, 15) for h in (12, 13, 14, 15)]","[False, True, True, False]"],["is_quiet(5, 8, 8)","False"]],
h:["If start < end: start ≤ hour < end; if start > end: hour ≥ start or hour < end."],
sol:R`def is_quiet(hour, start, end):
    if start == end:
        return False
    if start < end:
        return start <= hour < end
    return hour >= start or hour < end`,
why:`A window that crosses midnight is the union of two ranges, so it needs its own case.`,
w:["Assume the window never crosses midnight.","Two cases, depending on whether it wraps.",["Same day","Crosses midnight"],"22 → 7 written as 22 ≤ h < 7, which is never true."]});

P({id:"lh18",tp:"sysd",c:"hld.crawler",t:"Is this path allowed by robots.txt?",d:"E",pr:1,p:`rules is a list of <code>("Allow" | "Disallow", prefix)</code>. Write <code>allowed(path, rules)</code>: among the rules whose prefix the path starts with, the longest prefix wins; on a tie, Allow wins; with no matching rule the path is allowed. An empty Disallow prefix matches nothing.`,
sig:"allowed(path, rules)",st:R`def allowed(path, rules):
    pass`,
setup:R`RULES = [("Disallow", "/private"), ("Allow", "/private/press"), ("Disallow", "/tmp/"), ("Disallow", "")]`,
T:[["[allowed(p, RULES) for p in ('/', '/private/x', '/private/press/2024', '/tmp/a', '/tmpfile')]","[True, False, True, False, True]"],["allowed('/a', [('Disallow', '/a'), ('Allow', '/a')])","True"],["allowed('/x', [])","True"]],
h:["matches = [(len(prefix), kind == 'Allow') for kind, prefix in rules if prefix and path.startswith(prefix)]; the max of these wins."],
sol:R`def allowed(path, rules):
    matches = [(len(prefix), kind == "Allow") for kind, prefix in rules if prefix and path.startswith(prefix)]
    if not matches:
        return True
    return max(matches)[1]`,
why:`Longest match is how robots.txt resolves overlaps: the most specific rule is the one the site owner meant.`,
w:["Apply the first rule that matches.","The most specific (longest) rule wins.",["Matching rules","Longest prefix","Allow breaks ties"],"Treating an empty Disallow as 'block everything'."]});

P({id:"lh19",tp:"sysd",c:"hld.typeahead",t:"Debounce keystrokes",d:"E",pr:1,p:`To avoid a request per keystroke, the client waits until the user pauses. Given sorted keystroke times (ms), write <code>sends(times, wait)</code> returning the times at which a request is sent: <code>wait</code> ms after a keystroke, if the next keystroke comes <code>wait</code> ms later or more, or never comes.`,
sig:"sends(times, wait)",st:R`def sends(times, wait):
    pass`,
T:[["sends([0, 100, 200, 900, 1000], 300)","[500, 1300]"],["sends([0, 500, 1000], 300)","[300, 800, 1300]"],["sends([], 300)","[]"]],
h:["A keystroke at t triggers a send at t + wait if the next keystroke is ≥ t + wait (or there is none)."],
sol:R`def sends(times, wait):
    out = []
    for i, t in enumerate(times):
        if i == len(times) - 1 or times[i + 1] - t >= wait:
            out.append(t + wait)
    return out`,
why:`Letters typed in one go cause a single request. How much that saves depends on the wait: 100 ms does little for somebody who needs 300 ms per key, and a much longer wait is a delay people can see.`,
w:["A request on every keystroke.","Send only after a pause.",["Look at the gap to the next keystroke","Send at t + wait"],"Sending immediately on the first keystroke and never again."]});

P({id:"lh20",tp:"sysd",c:"hld.dropbox",t:"Hash a file's chunks",d:"E",pr:1,p:`Write <code>chunk_hashes(data, size)</code>: split the string into chunks of <code>size</code> characters (last may be shorter) and return the first 8 hex characters of each chunk's SHA-256. Then <code>changed(old, new)</code> returns the indexes in new whose chunk must be sent: the hash differs from the one in old, or old has no chunk there. Extra chunks at the end of old are ignored.`,
sig:"chunk_hashes(data, size) / changed(old, new)",st:R`import hashlib

def chunk_hashes(data, size):
    pass

def changed(old, new):
    pass`,
T:[["chunk_hashes('aaaabbbbcc', 4)","['61be55a8', '81cc5b17', '355b1bbf']"],["changed(chunk_hashes('aaaabbbbcc', 4), chunk_hashes('aaaaXbbbcc', 4))","[1]"],["changed(chunk_hashes('aaaa', 4), chunk_hashes('aaaabbbb', 4))","[1]"]],
h:["changed: [i for i, h in enumerate(new) if i >= len(old) or old[i] != h]."],
sol:R`import hashlib

def chunk_hashes(data, size):
    return [hashlib.sha256(data[i:i + size].encode()).hexdigest()[:8] for i in range(0, len(data), size)]

def changed(old, new):
    return [i for i, h in enumerate(new) if i >= len(old) or old[i] != h]`,
why:`Short hashes let client and server agree on what changed without sending the file.`,
w:["Compare whole files byte by byte over the network.","Compare short chunk hashes, send only changed chunks.",["Hash chunks","Diff the lists"],"Missing chunks that were appended."]});

P({id:"lh21",tp:"sysd",c:"hld.leaderboard",t:"Rank with ties",d:"E",pr:1,p:`Write <code>rank(scores, player)</code> using "competition" ranking: 1 + the number of players with a strictly higher score (so two players tied for first are both rank 1, and the next is rank 3).`,
sig:"rank(scores, player)",st:R`def rank(scores, player):
    pass`,
setup:R`S = {"ann": 90, "bo": 120, "cy": 90, "di": 50}`,
T:[["[rank(S, p) for p in ('bo', 'ann', 'cy', 'di')]","[1, 2, 2, 4]"],["rank({'x': 1}, 'x')","1"],["rank({'a': 5, 'b': 5, 'c': 5}, 'c')","1"]],
h:["1 + sum(1 for s in scores.values() if s > scores[player])."],
sol:R`def rank(scores, player):
    me = scores[player]
    return 1 + sum(1 for s in scores.values() if s > me)`,
why:`Counting strictly higher scores gives tied players the same rank, which is what users expect.`,
w:["Sort and use the list index (ties get different ranks).","Count strictly higher scores.",["My score","Count higher","+1"],"Giving tied players ranks 2 and 3 depending on name."]});

P({id:"lh22",tp:"sysd",c:"hld.ratelimiter",t:"The counter key and its reset time",d:"E",pr:1,p:`A distributed fixed-window limiter stores counters in Redis under keys like <code>"ann:1031"</code> (user and window number). Write <code>window_key(user, now, window)</code> returning <code>(key, seconds_until_reset)</code>, where the window number is <code>now // window</code>.`,
sig:"window_key(user, now, window)",st:R`def window_key(user, now, window):
    pass`,
T:[["window_key('ann', 61890, 60)","('ann:1031', 30)"],["window_key('bo', 120, 60)","('bo:2', 60)"],["window_key('cy', 59, 60)","('cy:0', 1)"]],
h:["n = now // window; reset = (n + 1) * window − now."],
sol:R`def window_key(user, now, window):
    n = now // window
    return user + ":" + str(n), (n + 1) * window - now`,
why:`A key per window expires on its own, so there is no reset job and old counters never pile up.`,
w:["One key per user that you reset with a cron job.","A key per window that expires by itself.",["Window number","Key","Time to the next window"],"A key that never expires, so Redis fills up."]});

P({id:"lh23",tp:"sysd",c:"hld.geo",t:"Distance between two points",d:"E",pr:1,p:`Write <code>km(lat1, lon1, lat2, lon2)</code>: the great-circle distance using the haversine formula with Earth radius 6371 km, rounded to 1 decimal.`,
sig:"km(lat1, lon1, lat2, lon2)",st:R`import math

def km(lat1, lon1, lat2, lon2):
    pass`,
T:[["km(52.5200, 13.4050, 48.8566, 2.3522)","877.5"],["km(0, 0, 0, 1)","111.2"],["km(10, 10, 10, 10)","0.0"]],
h:["a = sin²(Δlat/2) + cos(lat1)·cos(lat2)·sin²(Δlon/2); d = 2R·asin(√a), all in radians."],
sol:R`import math

def km(lat1, lon1, lat2, lon2):
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dlat, dlon = p2 - p1, math.radians(lon2 - lon1)
    a = math.sin(dlat / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dlon / 2) ** 2
    return round(2 * 6371 * math.asin(math.sqrt(a)), 1)`,
why:`Haversine is accurate on a sphere at every latitude, unlike flat-plane distance on degrees.`,
w:["Pythagoras on degrees (wrong away from the equator).","Haversine on the sphere.",["Radians","Haversine","Round"],"Forgetting to convert degrees to radians."]});

P({id:"lh24",tp:"sysd",c:"hld.cqrs",t:"Upcast old events",d:"E",pr:1,p:`Version 1 events looked like <code>{"type": "ItemAdded", "sku": "x"}</code>; version 2 adds a quantity: <code>{"type": "ItemAdded", "v": 2, "sku": "x", "qty": 1}</code>. Write <code>upcast(event)</code> returning a v2 event: v1 ItemAdded events (no "v" key) get <code>v=2</code> and <code>qty=1</code>; anything else is returned unchanged. Don't modify the input dict.`,
sig:"upcast(event)",st:R`def upcast(event):
    pass`,
T:[["upcast({'type': 'ItemAdded', 'sku': 'x'})","{'type': 'ItemAdded', 'sku': 'x', 'v': 2, 'qty': 1}"],["upcast({'type': 'ItemAdded', 'v': 2, 'sku': 'y', 'qty': 3})","{'type': 'ItemAdded', 'v': 2, 'sku': 'y', 'qty': 3}"],["(lambda e: (upcast(e), e))({'type': 'ItemRemoved', 'sku': 'z'})","({'type': 'ItemRemoved', 'sku': 'z'}, {'type': 'ItemRemoved', 'sku': 'z'})"]],
h:["if event.get('type') == 'ItemAdded' and 'v' not in event: return {**event, 'v': 2, 'qty': 1}."],
sol:R`def upcast(event):
    if event.get("type") == "ItemAdded" and "v" not in event:
        return {**event, "v": 2, "qty": 1}
    return event`,
why:`Upcasting on read lets old and new events coexist without rewriting the immutable log.`,
w:["Rewrite every stored event in the log (risky, loses history).","Convert old events as you read them.",["Detect v1","Add defaults","Leave the rest"],"Changing the meaning of stored events in place."]});

P({id:"lh25",tp:"sysd",c:"hld.bloom",t:"Bloom filter false-positive rate",d:"E",pr:1,p:`A Bloom filter with m bits, k hash functions and n items has a false-positive rate of about <code>(1 − e<sup>−kn/m</sup>)<sup>k</sup></code>. Write <code>fp_rate(m, n, k)</code> rounded to 4 decimals, and <code>best_k(m, n)</code>. The rate is lowest at k = m / n × ln 2: return this number rounded to a whole one, at least 1.`,
sig:"fp_rate(m, n, k) / best_k(m, n)",st:R`import math

def fp_rate(m, n, k):
    pass

def best_k(m, n):
    pass`,
T:[["fp_rate(1000, 100, 7)","0.0082"],["[best_k(1000, 100), best_k(100, 100)]","[7, 1]"],["fp_rate(10 * 10 ** 6, 10 ** 6, best_k(10 * 10 ** 6, 10 ** 6))","0.0082"]],
h:["math.exp(-k * n / m)."],
sol:R`import math

def fp_rate(m, n, k):
    return round((1 - math.exp(-k * n / m)) ** k, 4)

def best_k(m, n):
    return max(1, round(m / n * math.log(2)))`,
why:`The formula turns a target false-positive rate into bits per item before you allocate anything.`,
w:["Guess a size and hope.","Size the filter from the target false-positive rate.",["Formula","Optimal k"],"Too few bits per item: the rate climbs steeply."]});

P({id:"lh26",tp:"sysd",c:"hld.scheduler",t:"When is the next run?",d:"E",pr:1,p:`A job first runs at <code>start</code> and then every <code>every</code> seconds. Write <code>next_run(start, every, now)</code>: the first scheduled time ≥ now (start itself if now ≤ start).`,
sig:"next_run(start, every, now)",st:R`def next_run(start, every, now):
    pass`,
T:[["[next_run(100, 60, t) for t in (0, 100, 101, 160, 161)]","[100, 100, 160, 160, 220]"],["next_run(0, 3600, 7201)","10800"],["next_run(5, 10, 5)","5"]],
h:["k = ceil((now − start) / every) = −(−(now − start) // every)."],
sol:R`def next_run(start, every, now):
    if now <= start:
        return start
    k = -(-(now - start) // every)
    return start + k * every`,
why:`Computing from the fixed start keeps the schedule from drifting when runs start late.`,
w:["Schedule the next run at now + every (drifts with every delay).","Compute from the fixed start time.",["Before start","Round up the number of periods"],"Drift: each late run pushes all later runs later."]});

P({id:"lh27",tp:"sysd",c:"hld.docs",t:"Apply a list of edits",d:"E",pr:1,p:`Write <code>apply_ops(text, ops)</code>: ops are <code>("ins", pos, s)</code> (insert s before position pos) and <code>("del", pos, n)</code> (delete n characters starting at pos), applied in order.`,
sig:"apply_ops(text, ops)",st:R`def apply_ops(text, ops):
    pass`,
T:[["apply_ops('hello', [('ins', 5, ' world'), ('del', 0, 1), ('ins', 0, 'J')])","'Jello world'"],["apply_ops('abc', [])","'abc'"],["apply_ops('', [('ins', 0, 'x'), ('ins', 0, 'y'), ('del', 1, 1)])","'y'"]],
h:["Slicing: text[:pos] + s + text[pos:]; text[:pos] + text[pos + n:]."],
sol:R`def apply_ops(text, ops):
    for kind, pos, arg in ops:
        if kind == "ins":
            text = text[:pos] + arg + text[pos:]
        else:
            text = text[:pos] + text[pos + arg:]
    return text`,
why:`Small operations are cheap to send and replay; collaborative editors build on exactly this.`,
w:["Send the whole document on every keystroke.","Send small operations and apply them in order.",["Insert by slicing","Delete by slicing"],"Off-by-one: inserting after pos instead of before."]});

// ---------- Core (Medium) ----------
P({id:"lh28",tp:"sysd",c:"hld.estimation",t:"A complete capacity plan",d:"M",pr:2,p:`Write <code>plan(dau, reads_per_user, writes_per_user, bytes_per_write, qps_per_server, replication=3, peak=3)</code> returning a dict with: <code>read_qps</code> and <code>write_qps</code> (average, rounded), <code>servers</code> (peak total QPS ÷ qps_per_server, rounded up, at least 2 for redundancy) and <code>storage_tb_year</code> (writes per year × bytes × replication, in TB = 10¹² bytes, rounded to 1).`,
sig:"plan(dau, reads_per_user, writes_per_user, bytes_per_write, qps_per_server, replication=3, peak=3)",st:R`import math

def plan(dau, reads_per_user, writes_per_user, bytes_per_write, qps_per_server, replication=3, peak=3):
    pass`,
T:[["plan(10_000_000, 50, 2, 2_000, 5_000)","{'read_qps': 5787, 'write_qps': 231, 'servers': 4, 'storage_tb_year': 43.8}"],["plan(1_000, 10, 1, 500, 5_000)","{'read_qps': 0, 'write_qps': 0, 'servers': 2, 'storage_tb_year': 0.0}"],["plan(200_000_000, 100, 5, 1_000, 10_000, replication=2, peak=2)['servers']","49"]],
h:["Divide daily totals by 86,400 for QPS; peak multiplies the combined QPS."],
sol:R`import math

def plan(dau, reads_per_user, writes_per_user, bytes_per_write, qps_per_server, replication=3, peak=3):
    read_qps = dau * reads_per_user / 86_400
    write_qps = dau * writes_per_user / 86_400
    servers = max(2, math.ceil((read_qps + write_qps) * peak / qps_per_server))
    storage = dau * writes_per_user * 365 * bytes_per_write * replication / 1e12
    return {"read_qps": round(read_qps), "write_qps": round(write_qps), "servers": servers,
            "storage_tb_year": round(storage, 1)}`,
why:`Separating reads, writes, peak and replication gives numbers you can defend line by line in an interview.`,
w:["One number for 'traffic' with no read/write split.","Separate reads, writes, peak and replication.",["Average QPS","Peak servers, at least 2","Replicated storage"],"Sizing servers for the average, not the peak."]});

P({id:"lh29",tp:"sysd",c:"hld.sqlnosql",t:"Join in the application, without N+1",d:"M",pr:2,p:`A document store has no joins. Write <code>with_names(orders, fetch_users)</code>: orders is a list of dicts with user_id; <code>fetch_users(ids)</code> returns a dict id → name for a list of ids (one round trip per call). Make a single call with the distinct user ids (sorted), or no call at all when there are no orders, then return the orders as <code>(order_id, name)</code> tuples in order (name None if the user is missing).`,
sig:"with_names(orders, fetch_users)",st:R`def with_names(orders, fetch_users):
    pass`,
setup:R`USERS = {1: "Ann", 2: "Bo", 3: "Cy"}
CALLS = []
def fetch(ids):
    CALLS.append(list(ids))
    return {i: USERS[i] for i in ids if i in USERS}

def go(orders):
    CALLS.clear()
    return with_names(orders, fetch), list(CALLS)`,
T:[["go([{'id': 10, 'user_id': 2}, {'id': 11, 'user_id': 1}, {'id': 12, 'user_id': 2}])","([(10, 'Bo'), (11, 'Ann'), (12, 'Bo')], [[1, 2]])"],["go([{'id': 1, 'user_id': 9}])","([(1, None)], [[9]])"],["go([])","([], [])"]],
h:["ids = sorted({o['user_id'] for o in orders}); names = fetch_users(ids) if ids else {}."],
sol:R`def with_names(orders, fetch_users):
    ids = sorted({o["user_id"] for o in orders})
    names = fetch_users(ids) if ids else {}
    return [(o["id"], names.get(o["user_id"])) for o in orders]`,
why:`One batched call replaces N round trips; the join itself is a cheap dictionary lookup in memory.`,
w:["Fetch the user inside the loop: one round trip per order (N+1).","Collect ids, fetch once, join in memory.",["Distinct ids","One batch call","Map back"],"Calling the store with an empty list (wasted round trip)."]});

P({id:"lh30",tp:"sysd",c:"hld.availability",t:"Availability of a whole architecture",d:"M",pr:2,p:`Describe a system as nested tuples: a number is one component's availability; <code>("series", [parts])</code> needs every part; <code>("parallel", [parts])</code> needs at least one. Write <code>avail(spec)</code> rounded to 6 decimals, and <code>downtime_minutes(spec)</code> per 365-day year, rounded to 1.`,
sig:"avail(spec) / downtime_minutes(spec)",st:R`def avail(spec):
    pass

def downtime_minutes(spec):
    pass`,
setup:R`WEB = ("series", [0.9999, ("parallel", [0.99, 0.99, 0.99]), ("parallel", [0.999, 0.999])])`,
T:[["avail(WEB)","0.999898"],["downtime_minutes(WEB)","53.6"],["[avail(('series', [0.9, 0.9])), avail(('parallel', [0.9, 0.9])), avail(0.5)]","[0.81, 0.99, 0.5]"]],
h:["Recurse: series multiplies availabilities; parallel is 1 − product of (1 − a)."],
sol:R`def _avail(spec):
    if isinstance(spec, (int, float)):
        return spec
    kind, parts = spec
    vals = [_avail(p) for p in parts]
    out = 1.0
    if kind == "series":
        for v in vals:
            out *= v
        return out
    for v in vals:
        out *= 1 - v
    return 1 - out

def avail(spec):
    return round(_avail(spec), 6)

def downtime_minutes(spec):
    return round((1 - _avail(spec)) * 365 * 24 * 60, 1)`,
why:`Series multiplies availabilities and parallel multiplies failure chances; recursion handles any mix.`,
w:["Average the components' availabilities.","Series multiplies; parallel multiplies the failure probabilities.",["Leaf","Series","Parallel","Recurse"],"Rounding inside the recursion, which compounds errors."]});
