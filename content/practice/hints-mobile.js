// Mobile development practice: each lesson's exercise (fill the blanks / fix the bugs), new ladder problems so every
// lesson has an understand → use → think-it-through set (small runnable models of app lifecycles, state, lists, sync
// engines and push delivery), and constraints for some of the older problems. The hints are in content/hints/.
{
// ---------- mobile.intro ----------
P({id:"xi27",tp:"eng",c:"mobile.intro",t:"Version checks and forced upgrades (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Mobile backends must decide what to tell old app versions. Fill the blanks. <code>parse(v)</code> turns <code>"5.10.2"</code> into the tuple <code>(5, 10, 2)</code>, padding missing parts with 0 (so <code>"5.10"</code> is <code>(5, 10, 0)</code>). <code>older(a, b)</code> is True if version a is older than b (compare tuples, never strings). <code>action(client, soft_min, hard_min)</code> returns <code>"block"</code> if the client is older than hard_min (must update to continue), <code>"suggest"</code> if older than soft_min (show a dismissible prompt), else <code>"ok"</code>. <code>share_blocked(installs, hard_min)</code>: installs maps version → number of users; return the percentage of users who would be blocked, rounded to 1.`,
sig:"parse(v), older(a, b), action(client, soft_min, hard_min), share_blocked(installs, hard_min)",
st:R`def parse(v):
    parts = [int(p) for p in v.split(".")]
    return tuple(parts + [0] * (___ - len(parts)))

def older(a, b):
    return parse(a) ___ parse(b)

def action(client, soft_min, hard_min):
    if older(client, ___):
        return "block"
    if older(client, soft_min):
        return "suggest"
    return "ok"

def share_blocked(installs, hard_min):
    total = sum(installs.values())
    blocked = sum(n for v, n in installs.items() if ___)
    return round(100 * blocked / total, 1)`,
T:[["[parse('5.10.2'), parse('5.10'), parse('6')]","[(5, 10, 2), (5, 10, 0), (6, 0, 0)]"],["[older('5.9.3', '5.10.0'), older('5.10.0', '5.9.3'), older('5.10', '5.10.0')]","[True, False, False]"],["[action(v, '5.10.0', '5.0.0') for v in ('4.9.9', '5.2.1', '5.10.0', '6.0')]","['block', 'suggest', 'ok', 'ok']"],["share_blocked({'4.8.0': 30, '4.9.1': 20, '5.0.0': 150, '5.1.0': 800}, '5.0.0')","5.0"],["share_blocked({'5.9': 10, '5.10': 90}, '5.10')","10.0"]],
h:["Versions have three parts.","Tuples compare element by element.","Block only below the hard minimum."],
sol:R`def parse(v):
    parts = [int(p) for p in v.split(".")]
    return tuple(parts + [0] * (3 - len(parts)))

def older(a, b):
    return parse(a) < parse(b)

def action(client, soft_min, hard_min):
    if older(client, hard_min):
        return "block"
    if older(client, soft_min):
        return "suggest"
    return "ok"

def share_blocked(installs, hard_min):
    total = sum(installs.values())
    blocked = sum(n for v, n in installs.items() if older(v, hard_min))
    return round(100 * blocked / total, 1)`,
why:`Comparing "5.9.3" &lt; "5.10.0" as strings gives False, so an old client would sail through; as tuples (5, 9, 3) &lt; (5, 10, 0) is True. Teams typically raise the soft minimum with every release and the hard minimum only when an API is retired and the blocked share is a few percent.`,
w:["Compare version strings directly.","Parse into integer tuples, then apply soft and hard thresholds.",["split, int, pad to 3 parts","compare tuples with <","check hard_min before soft_min","sum users below hard_min ÷ total"],"String comparison: '10' < '9' because '1' < '9'."]});

P({id:"ni42",tp:"eng",c:"mobile.intro",t:"Remote feature flags with percentage rollouts",d:"M",pr:1,
p:`Mobile teams turn features on remotely instead of shipping new builds. A flag config is a dict with optional keys: <code>enabled</code> (bool, default True; False turns the flag off for everyone), <code>allow</code> (user ids that always get it, if enabled), <code>min_version</code> (string like "5.2.0"; older apps never get it), and <code>percent</code> (0–100, default 100). Write <code>bucket(user_id, flag_name)</code>: a stable number 0–99, <code>int(sha256((flag_name + ":" + user_id).encode()).hexdigest(), 16) % 100</code>. Write <code>is_on(config, flag_name, user_id, app_version)</code>: off if disabled; on if the user is allowlisted; off if the app is older than min_version (compare as integer tuples); otherwise on when bucket &lt; percent. Write <code>rollout_share(config, flag_name, users, app_version)</code>: the percentage of users with the flag on, rounded to 1.`,
sig:"bucket(user_id, flag_name), is_on(config, flag_name, user_id, app_version), rollout_share(config, flag_name, users, app_version)",
st:R`import hashlib

def bucket(user_id, flag_name):
    pass

def is_on(config, flag_name, user_id, app_version):
    pass

def rollout_share(config, flag_name, users, app_version):
    pass`,
cons:["user ids and flag names are strings","versions have 1–3 numeric parts","0 ≤ percent ≤ 100","1 ≤ len(users) ≤ 10⁵"],
T:[["[bucket('u1', 'new_checkout'), bucket('u1', 'new_checkout'), bucket('u2', 'new_checkout')]","[66, 66, 50]"],["is_on({'enabled': False, 'allow': ['u1']}, 'f', 'u1', '9.0')","False"],["is_on({'allow': ['qa'], 'percent': 0}, 'f', 'qa', '1.0')","True"],["is_on({'min_version': '5.10.0'}, 'f', 'u1', '5.9.9')","False"],["is_on({'min_version': '5.10'}, 'f', 'u1', '5.10.0')","True"],["rollout_share({'percent': 0}, 'f', ['a', 'b'], '1.0')","0.0"],["rollout_share({'percent': 25}, 'search_v2', ['user' + str(i) for i in range(2000)], '6.0')","24.1"],["rollout_share({'percent': 50, 'min_version': '6.0'}, 'search_v2', ['user' + str(i) for i in range(2000)], '5.9')","0.0"],["all(is_on({'percent': 30}, 'x', 'user' + str(i), '1') <= is_on({'percent': 60}, 'x', 'user' + str(i), '1') for i in range(500))","True"]],
h:["Hash the flag name and user id together so different flags get independent buckets.","Check the rules in order: disabled, allowlist, version, percentage.","Raising percent only adds users, because each user's bucket is fixed."],
sol:R`import hashlib

def _ver(v):
    parts = [int(p) for p in v.split(".")]
    return tuple(parts + [0] * (3 - len(parts)))

def bucket(user_id, flag_name):
    return int(hashlib.sha256((flag_name + ":" + user_id).encode()).hexdigest(), 16) % 100

def is_on(config, flag_name, user_id, app_version):
    if not config.get("enabled", True):
        return False
    if user_id in config.get("allow", ()):
        return True
    if "min_version" in config and _ver(app_version) < _ver(config["min_version"]):
        return False
    return bucket(user_id, flag_name) < config.get("percent", 100)

def rollout_share(config, flag_name, users, app_version):
    on = sum(1 for u in users if is_on(config, flag_name, u, app_version))
    return round(100 * on / len(users), 1)`,
why:`This is how LaunchDarkly, Firebase Remote Config and in-house flag services work. Because buckets are fixed, going from 25% to 50% keeps everyone who already had the feature and adds new users, so nobody flips back and forth. The kill switch (enabled: False) is the fastest fix a mobile team has: no store review needed.`,
w:["Pick randomly on each launch whether to show the feature.","Evaluate rules in order and use a stable hash bucket for percentages.",["bucket = sha256('flag:user') mod 100","disabled beats everything; allowlist beats the rest","old app versions never get version-gated features","on if bucket < percent"],"Hashing the user id alone: every flag then targets the same 10% of users, and experiments overlap."]});

P({id:"ni43",tp:"eng",c:"mobile.intro",t:"Will this API change break old app versions?",d:"H",pr:1,
p:`Old app versions keep calling your API for years. Write <code>breaking_changes(old, new)</code> comparing two versions of an endpoint's contract. Each is <code>{"request": {"fields": {...}, "required": [...]}, "response": {...}}</code>, where fields map a name to a type string (<code>"int"</code>, <code>"str"</code>, <code>"bool"</code>, …) or, in the response, to a nested dict of the same shape (an object). Report, as a sorted list of strings: for the <b>response</b> (old clients read it): <code>"response: removed a.b"</code> for a field that disappeared and <code>"response: type of a.b changed"</code> for a changed type (an object becoming a scalar or vice versa counts as a type change; nested paths use dots); new fields are fine. For the <b>request</b> (old clients send it): <code>"request: removed x"</code> if a field old clients send no longer exists, <code>"request: type of x changed"</code>, and <code>"request: x now required"</code> if a field is required in new but wasn't required in old (whether or not it existed). Write <code>is_safe(old, new)</code>: True if there are no breaking changes.`,
sig:"breaking_changes(old, new), is_safe(old, new)",
st:R`def breaking_changes(old, new):
    pass

def is_safe(old, new):
    pass`,
cons:["Field names contain no dots","Nesting depth ≤ 10","request fields are flat (no nested objects)"],
T:[["breaking_changes(V1, V1)","[]"],["breaking_changes(V1, V2_ADDITIVE)","[]"],["breaking_changes(V1, V3)","['request: region now required', 'request: type of page changed', 'response: removed next', 'response: type of user.id changed']"],["breaking_changes({'request': {'fields': {}, 'required': []}, 'response': {'user': {'id': 'int'}}}, {'request': {'fields': {}, 'required': []}, 'response': {'user': 'str'}})","['response: type of user changed']"],["[is_safe(V1, V2_ADDITIVE), is_safe(V1, V3)]","[True, False]"]],
h:["Write a recursive helper for the response that takes a path prefix.","An object vs scalar mismatch is a type change; don't recurse into it.","For required fields: set(new required) − set(old required)."],
setup:R`V1 = {"request": {"fields": {"query": "str", "page": "int"}, "required": ["query"]},
      "response": {"items": "list", "next": "str", "user": {"id": "int", "name": "str"}}}
V2_ADDITIVE = {"request": {"fields": {"query": "str", "page": "int", "lang": "str"}, "required": ["query"]},
               "response": {"items": "list", "next": "str", "total": "int",
                            "user": {"id": "int", "name": "str", "avatar": "str"}}}
V3 = {"request": {"fields": {"query": "str", "page": "str", "region": "str"}, "required": ["query", "region"]},
      "response": {"items": "list", "user": {"id": "str", "name": "str"}}}`,
sol:R`def _resp(o, n, prefix, out):
    for k in o:
        path = prefix + k
        if k not in n:
            out.append("response: removed " + path)
        elif isinstance(o[k], dict) and isinstance(n[k], dict):
            _resp(o[k], n[k], path + ".", out)
        elif isinstance(o[k], dict) or isinstance(n[k], dict) or o[k] != n[k]:
            out.append("response: type of " + path + " changed")

def breaking_changes(old, new):
    out = []
    _resp(old["response"], new["response"], "", out)
    of, nf = old["request"]["fields"], new["request"]["fields"]
    for k in of:
        if k not in nf:
            out.append("request: removed " + k)
        elif of[k] != nf[k]:
            out.append("request: type of " + k + " changed")
    for k in set(new["request"]["required"]) - set(old["request"]["required"]):
        out.append("request: " + k + " now required")
    return sorted(out)

def is_safe(old, new):
    return not breaking_changes(old, new)`,
why:`Running a check like this in CI against the previous released contract (as tools for OpenAPI and protobuf do) catches breaking changes before they reach the millions of devices you can't update. Additive changes like V2 are the normal way to evolve a mobile API; anything breaking goes into a new versioned endpoint.`,
w:["Eyeball diffs of the API spec before release.","Recursively diff the response for removals and type changes, and the request for removals, type changes and new requirements.",["recursive response walk with dotted paths","object vs scalar counts as a type change","request: removed and retyped fields","request: newly required fields"],"Treating new response fields as breaking (they're safe: clients ignore unknown fields) or new required request fields as safe (old clients don't send them)."]});

PX("zf30",{cons:["width_dp ≥ 0","px > 0, density > 0"]});
PX("zf31",{cons:["0 ≤ fg_minutes ≤ 1440","fg_interval_s ≥ 1, bg_interval_min ≥ 0","requests ≥ 0"]});

// ---------- mobile.ios ----------
P({id:"xi28",tp:"eng",c:"mobile.ios",t:"Optionals, if let and guard let in Python (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Swift forces you to handle nil. These Python helpers model the same patterns (None plays nil). Fill the blanks. <code>chain(obj, *keys)</code> is optional chaining (<code>user?.address?.city</code>): follow dict keys, returning None as soon as a value is None or a key is missing. <code>coalesce(value, default)</code> is <code>??</code>: the default only when value is None (an empty string or 0 is a real value). <code>guard_all(*values)</code> models <code>guard let a, b, c else { return }</code>: return the values as a tuple only if none is None, else None. <code>greeting(user)</code> uses them on a user such as <code>{"name": "Ana", "address": {"city": "Porto"}}</code>: "Hi NAME from CITY" where the name defaults to "there" and the city to "somewhere", and returns <code>"Sign in"</code> if the user itself is None.`,
sig:"chain(obj, *keys), coalesce(value, default), guard_all(*values), greeting(user)",
st:R`def chain(obj, *keys):
    for k in keys:
        if obj is None:
            return ___
        obj = obj.get(k)
    return obj

def coalesce(value, default):
    return default if value ___ None else value

def guard_all(*values):
    if any(v is None for v in values):
        return None
    return ___

def greeting(user):
    if user is None:
        return "Sign in"
    name = coalesce(chain(user, "name"), "there")
    city = coalesce(chain(user, ___), "somewhere")
    return "Hi " + name + " from " + city`,
T:[["chain({'a': {'b': 3}}, 'a', 'b')","3"],["[chain({'a': None}, 'a', 'b'), chain({}, 'a', 'b'), chain(None, 'a')]","[None, None, None]"],["[coalesce(None, 'x'), coalesce('', 'x'), coalesce(0, 5)]","['x', '', 0]"],["[guard_all(1, 'a', 0), guard_all(1, None, 2)]","[(1, 'a', 0), None]"],["greeting({'name': 'Ana', 'address': {'city': 'Porto'}})","'Hi Ana from Porto'"],["greeting({'name': None, 'address': None})","'Hi there from somewhere'"],["greeting(None)","'Sign in'"]],
h:["Optional chaining stops at the first nil and returns nil.","?? only replaces nil: use 'is None'.","The city lives at user['address']['city']."],
sol:R`def chain(obj, *keys):
    for k in keys:
        if obj is None:
            return None
        obj = obj.get(k)
    return obj

def coalesce(value, default):
    return default if value is None else value

def guard_all(*values):
    if any(v is None for v in values):
        return None
    return values

def greeting(user):
    if user is None:
        return "Sign in"
    name = coalesce(chain(user, "name"), "there")
    city = coalesce(chain(user, "address", "city"), "somewhere")
    return "Hi " + name + " from " + city`,
why:`Using truthiness instead of 'is None' would turn a real 0 or empty string into the default, a bug Swift's ?? can't have. Force-unwrapping (assuming a value exists) is the Swift equivalent of indexing straight into user['address']['city'] and crashing with a TypeError when the address is None.`,
w:["Index straight into nested data and hope nothing is missing.","Short-circuit on None, default only on None, unwrap several values together.",["chain: return None at the first None","coalesce: 'is None', not falsy","guard_all: all present or None","greeting: early exit, then chained lookups with defaults"],"Using 'or' for defaults: '' or 'x' gives 'x', but ?? would keep ''."]});

P({id:"ni44",tp:"eng",c:"mobile.ios",t:"Dynamic Type and tap targets",d:"E",pr:1,
p:`iOS users can choose a text size (Dynamic Type), and Apple's guidelines ask for tap targets of at least 44×44 points. Write <code>scaled(base_pt, category)</code>: multiply the base font size by the category's factor and round to 1 decimal, using <code>{"xS": 0.82, "S": 0.88, "M": 0.94, "L": 1.0, "xL": 1.12, "xxL": 1.24, "xxxL": 1.35, "AX1": 1.65, "AX5": 3.12}</code> (L is the default). Write <code>tap_ok(w_pt, h_pt)</code>: True if both are at least 44. Write <code>to_px(pt, scale)</code>: points to pixels on a screen with the given scale (1, 2 or 3), rounded to the nearest whole pixel. Write <code>audit(buttons)</code>: buttons is a list of (name, w, h); return the sorted names of those too small.`,
sig:"scaled(base_pt, category), tap_ok(w_pt, h_pt), to_px(pt, scale), audit(buttons)",
st:R`def scaled(base_pt, category):
    pass

def tap_ok(w_pt, h_pt):
    pass

def to_px(pt, scale):
    pass

def audit(buttons):
    pass`,
cons:["category is one of the listed keys","sizes are positive numbers","scale is 1, 2 or 3"],
T:[["[scaled(17, 'L'), scaled(17, 'xxxL'), scaled(17, 'AX5')]","[17.0, 23.0, 53.0]"],["[tap_ok(44, 44), tap_ok(44, 30), tap_ok(60, 50)]","[True, False, True]"],["[to_px(44, 3), to_px(17.5, 2)]","[132, 35]"],["audit([('close', 24, 24), ('buy', 200, 50), ('like', 44, 40), ('menu', 44, 44)])","['close', 'like']"],["audit([])","[]"]],
h:["Look the factor up in a dict.","Both dimensions must reach 44.","pixels = round(points × scale)."],
sol:R`FACTORS = {"xS": 0.82, "S": 0.88, "M": 0.94, "L": 1.0, "xL": 1.12, "xxL": 1.24, "xxxL": 1.35,
           "AX1": 1.65, "AX5": 3.12}

def scaled(base_pt, category):
    return round(base_pt * FACTORS[category], 1)

def tap_ok(w_pt, h_pt):
    return w_pt >= 44 and h_pt >= 44

def to_px(pt, scale):
    return round(pt * scale)

def audit(buttons):
    return sorted(n for n, w, h in buttons if not tap_ok(w, h))`,
why:`17 pt body text becomes 53 pt at the largest accessibility size, so fixed-height cells and single-line labels break. SwiftUI's built-in text styles (.body, .headline) scale automatically; accessibility audits in Xcode flag small tap targets like these.`,
w:["Hard-code font sizes and button frames.","Scale text by the user's category and check every tap target against 44 pt.",["factor lookup and multiply","both dimensions ≥ 44","points × scale = pixels","filter and sort failing buttons"],"Checking only the width: a wide but 30-pt-tall button still fails."]});

P({id:"ni45",tp:"eng",c:"mobile.ios",t:"Simulate ARC: what gets freed and what leaks",d:"H",pr:1,
p:`Swift frees an object when its count of strong references reaches zero. Model it. <code>objects</code> is a list of names; <code>refs</code> is a list of <code>(src, dst, kind)</code> with kind <code>"strong"</code> or <code>"weak"</code>; <code>roots</code> is a set of objects held by something outside the graph (the app, a navigation stack), each counting as one extra strong reference. Write <code>arc(objects, refs, roots)</code>: start with each object's count = number of strong references to it (+1 if a root). Repeatedly free any object whose count is 0: remove it and decrement the counts of the objects it strongly references. Return <code>(freed, alive)</code>, both sorted. Write <code>leaks(objects, refs, roots)</code>: the alive objects that are <b>not</b> reachable from the roots by following strong references, sorted: memory nobody can use but ARC can't free (a retain cycle and everything it holds). Write <code>fix(objects, refs, roots)</code>: for each strong reference that, made weak alone, would make <code>leaks</code> empty, return it as (src, dst); sorted. If nothing leaks, that is every strong reference you could make weak without causing a leak.`,
sig:"arc(objects, refs, roots), leaks(objects, refs, roots), fix(objects, refs, roots)",
st:R`def arc(objects, refs, roots):
    pass

def leaks(objects, refs, roots):
    pass

def fix(objects, refs, roots):
    pass`,
cons:["≤ 200 objects, ≤ 1000 references","names are distinct strings; refs only mention listed objects","self-references are possible"],
T:[["arc(['VC', 'VM'], [('VC', 'VM', 'strong')], set())","(['VC', 'VM'], [])"],["arc(['VC', 'VM'], [('VC', 'VM', 'strong'), ('VM', 'VC', 'strong')], set())","([], ['VC', 'VM'])"],["leaks(['VC', 'VM'], [('VC', 'VM', 'strong'), ('VM', 'VC', 'strong')], set())","['VC', 'VM']"],["leaks(['VC', 'VM'], [('VC', 'VM', 'strong'), ('VM', 'VC', 'weak')], set())","[]"],["leaks(['App', 'VC', 'Closure', 'Img'], [('App', 'VC', 'strong'), ('VC', 'Closure', 'strong'), ('Closure', 'VC', 'strong'), ('Closure', 'Img', 'strong')], {'App'})","[]"],["leaks(['VC', 'Closure', 'Img'], [('VC', 'Closure', 'strong'), ('Closure', 'VC', 'strong'), ('Closure', 'Img', 'strong')], set())","['Closure', 'Img', 'VC']"],["fix(['VC', 'Closure', 'Img'], [('VC', 'Closure', 'strong'), ('Closure', 'VC', 'strong'), ('Closure', 'Img', 'strong')], set())","[('Closure', 'VC'), ('VC', 'Closure')]"],["leaks(['T'], [('T', 'T', 'strong')], set())","['T']"]],
h:["Use a queue of objects whose count is 0.","Reachability: BFS from the roots over strong edges.","fix: try turning each strong edge weak and re-run leaks."],
sol:R`from collections import deque

def arc(objects, refs, roots):
    counts = {o: (1 if o in roots else 0) for o in objects}
    for s, d, k in refs:
        if k == "strong":
            counts[d] += 1
    queue = deque(o for o in objects if counts[o] == 0)
    freed = set(queue)
    while queue:
        o = queue.popleft()
        for s, d, k in refs:
            if s == o and k == "strong":
                counts[d] -= 1
                if counts[d] == 0 and d not in freed:
                    freed.add(d)
                    queue.append(d)
    return sorted(freed), sorted(set(objects) - freed)

def leaks(objects, refs, roots):
    alive = arc(objects, refs, roots)[1]
    seen, stack = set(roots), list(roots)
    while stack:
        o = stack.pop()
        for s, d, k in refs:
            if s == o and k == "strong" and d not in seen:
                seen.add(d)
                stack.append(d)
    return sorted(set(alive) - seen)

def fix(objects, refs, roots):
    out = []
    for i, (s, d, k) in enumerate(refs):
        if k == "strong" and not leaks(objects, refs[:i] + [(s, d, "weak")] + refs[i + 1:], roots):
            out.append((s, d))
    return sorted(out)`,
why:`While the app still holds the view controller, the cycle is reachable and nothing is wrong; once the screen is dismissed (no root left), the view controller, the closure that captures it strongly and the image that closure holds all leak. That's the classic iOS leak. Either edge of the cycle can be made weak; by convention it's the closure's capture of self ([weak self]), because the owner should own what it stores. Xcode's Memory Graph Debugger shows this same graph.`,
w:["Assume ARC frees everything that's unreachable, like a tracing garbage collector.","Simulate counts with a zero-count worklist, then compare alive objects with what's reachable from the roots.",["initial counts from strong edges and roots","free zero-count objects, decrementing their strong targets","reachable = strong-edge BFS from roots","leaks = alive − reachable; fix = edges whose weakening empties leaks"],"Counting weak references: they never keep an object alive."]});

PX("en39",{cons:["Screens and URLs are strings","at most 10⁴ operations"]});
PX("zf32",{cons:["mem_items, disk_items ≥ 1","fetch is a deterministic function of the url"]});

// ---------- mobile.android ----------
P({id:"xi29",tp:"eng",c:"mobile.android",t:"A ViewModel for a searchable list (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`This models an Android list screen with unidirectional data flow: events go into <code>reduce(state, event)</code>, which returns a <b>new</b> state (never mutate the old one). The state is a dict with <code>status</code> ("idle", "loading", "ready" or "error"), <code>items</code>, <code>query</code> and <code>error</code>. Events: <code>("load",)</code> → status "loading", error None; <code>("loaded", items)</code> → status "ready" with those items; <code>("failed", message)</code> → status "error" with that error (items kept, so the old list can stay on screen); <code>("search", text)</code> → query = text. <code>visible(state)</code> returns the items containing the query, case-insensitively. Fill the blanks.`,
sig:"reduce(state, event), visible(state)",
st:R`INITIAL = {"status": "idle", "items": [], "query": "", "error": None}

def reduce(state, event):
    s = ___(state)
    kind = event[0]
    if kind == "load":
        s["status"], s["error"] = "loading", None
    elif kind == "loaded":
        s["status"], s["items"] = "ready", list(event[1])
    elif kind == "failed":
        s["status"], s["error"] = ___, event[1]
    elif kind == "search":
        s["query"] = ___
    return s

def visible(state):
    q = state["query"].lower()
    return [i for i in state["items"] if q in ___]`,
T:[["run([('load',), ('loaded', ['Apple', 'Banana', 'Grape'])])['status']","'ready'"],["visible(run([('load',), ('loaded', ['Apple', 'Banana', 'Grape']), ('search', 'AP')]))","['Apple', 'Grape']"],["run([('load',), ('loaded', ['A']), ('load',), ('failed', 'offline')])","{'status': 'error', 'items': ['A'], 'query': '', 'error': 'offline'}"],["(lambda s: (reduce(s, ('search', 'x')), s['query'])[1])(dict(INITIAL))","''"],["visible(INITIAL)","[]"]],
h:["Copy the state first: dict(state).","The error status is the string 'error'.","Compare lowercase item text with the lowercase query."],
setup:R`def run(events):
    s = dict(INITIAL)
    for e in events:
        s = reduce(s, e)
    return s`,
sol:R`INITIAL = {"status": "idle", "items": [], "query": "", "error": None}

def reduce(state, event):
    s = dict(state)
    kind = event[0]
    if kind == "load":
        s["status"], s["error"] = "loading", None
    elif kind == "loaded":
        s["status"], s["items"] = "ready", list(event[1])
    elif kind == "failed":
        s["status"], s["error"] = "error", event[1]
    elif kind == "search":
        s["query"] = event[1]
    return s

def visible(state):
    q = state["query"].lower()
    return [i for i in state["items"] if q in i.lower()]`,
why:`This is the shape of a Compose screen backed by a ViewModel exposing a StateFlow&lt;UiState&gt;. Because reduce is a pure function, every state transition can be unit-tested without Android, and deriving the filtered list rather than storing it removes a whole class of 'list didn't update' bugs.`,
w:["Let each UI callback modify widgets and fields directly.","Funnel every event through one pure reducer that returns a new state; derive what the UI shows.",["copy the state","update only the fields for this event","keep items on failure","filter case-insensitively in a derived function"],"Mutating the incoming state: the previous state object changes too, and Compose may not notice the update."]});

P({id:"ni46",tp:"eng",c:"mobile.android",t:"Count recompositions",d:"E",pr:1,
p:`Compose re-runs a composable when state it reads changes. <code>reads</code> maps each composable to the set of state names it reads. <code>changes</code> is a list of frames, each the set of state names changed in that frame. Write <code>recompositions(reads, changes)</code> returning a dict composable → number of frames in which it recomposed (every composable appears, possibly with 0). Write <code>busiest(reads, changes)</code>: the composable with the most recompositions (ties: alphabetically first). Write <code>hoist_gain(reads, changes, name, new_reads)</code>: how many fewer recompositions <code>name</code> has if it read <code>new_reads</code> instead (for example after moving a state read into a child).`,
sig:"recompositions(reads, changes), busiest(reads, changes), hoist_gain(reads, changes, name, new_reads)",
st:R`def recompositions(reads, changes):
    pass

def busiest(reads, changes):
    pass

def hoist_gain(reads, changes, name, new_reads):
    pass`,
cons:["1 ≤ len(reads) ≤ 1000","0 ≤ len(changes) ≤ 10⁴"],
T:[["recompositions(READS, CHANGES)","{'Screen': 5, 'TopBar': 1, 'List': 5, 'Fab': 4, 'Footer': 0}"],["busiest(READS, CHANGES)","'List'"],["hoist_gain(READS, CHANGES, 'Screen', {'title'})","4"],["recompositions({'A': set()}, [{'x'}, {'y'}])","{'A': 0}"]],
h:["A composable recomposes in a frame if reads & changed is non-empty.","max with a key of (-count, name), or sort.","Compare the count with the old reads and with new_reads."],
setup:R`READS = {"Screen": {"title", "scroll"}, "TopBar": {"title"}, "List": {"items", "scroll"},
         "Fab": {"scroll"}, "Footer": set()}
CHANGES = [{"scroll"}, {"scroll"}, {"items"}, {"scroll"}, {"title"}, {"scroll", "items"}]`,
sol:R`def recompositions(reads, changes):
    return {c: sum(1 for ch in changes if r & ch) for c, r in reads.items()}

def busiest(reads, changes):
    counts = recompositions(reads, changes)
    return min(counts, key=lambda c: (-counts[c], c))

def hoist_gain(reads, changes, name, new_reads):
    before = sum(1 for ch in changes if reads[name] & ch)
    after = sum(1 for ch in changes if new_reads & ch)
    return before - after`,
why:`A screen that reads the scroll position recomposes on every scroll frame; moving that read into the one child that needs it (or reading it in a lambda modifier) cuts the parent's recompositions from 5 to 1 here. The Layout Inspector's recomposition counts show these numbers on a real app.`,
w:["Assume everything recomposes whenever anything changes.","Intersect each composable's reads with each frame's changes.",["count frames where reads ∩ changed ≠ ∅","pick the max count, ties alphabetically","gain = old count − new count"],"Forgetting composables that never recompose: they should still appear with 0."]});

P({id:"ni47",tp:"eng",c:"mobile.android",t:"Structured concurrency: jobs, cancellation and failure",d:"H",pr:1,
p:`Kotlin coroutines form a tree of jobs. Model it with class <code>Jobs</code>. <code>launch(name, parent=None, supervisor=False)</code> creates an active job under parent (None for a top-level scope); a supervisor job doesn't let a child's failure affect its other children or itself. <code>complete(name)</code> marks an active job "completed" (only if it has no active children; otherwise it stays active). <code>cancel(name)</code> cancels the job and all its active descendants (state "cancelled"). <code>fail(name)</code> marks the job "failed", cancels its active descendants, and then propagates: if its parent is an active non-supervisor job, the parent is cancelled too (with its other active descendants), and the cancellation continues upward the same way; a supervisor parent stops the propagation. Launching under a parent that isn't active creates the job already "cancelled". <code>state(name)</code> returns the state; <code>active()</code> returns sorted active names.`,
sig:"class Jobs: launch(name, parent=None, supervisor=False), complete(name), cancel(name), fail(name), state(name), active()",
st:R`class Jobs:
    def __init__(self):
        pass

    def launch(self, name, parent=None, supervisor=False):
        pass

    def complete(self, name):
        pass

    def cancel(self, name):
        pass

    def fail(self, name):
        pass

    def state(self, name):
        pass

    def active(self):
        pass`,
cons:["names are unique strings","≤ 10⁴ jobs","operations on finished jobs leave them unchanged"],
T:[["demo_cancel()","(['cancelled', 'cancelled', 'cancelled'], ['other'])"],["demo_fail()","['cancelled', 'failed', 'cancelled', 'cancelled']"],["demo_supervisor()","(['active', 'cancelled', 'active', 'failed'], ['sync', 'vm'])"],["demo_complete()","('active', 'completed', 'completed')"],["demo_late()","('cancelled', 'cancelled')"]],
h:["Store parent, children, state and the supervisor flag per job.","A helper that cancels a subtree of active jobs is reused by cancel and fail.","After fail, walk up: while the parent is active and not a supervisor, cancel the parent's subtree and move up."],
setup:R`def demo_cancel():
    j = Jobs()
    j.launch("screen"); j.launch("feed", "screen"); j.launch("images", "feed"); j.launch("other")
    j.cancel("screen")
    return [j.state(n) for n in ("screen", "feed", "images")], j.active()

def demo_fail():
    j = Jobs()
    j.launch("scope"); j.launch("a", "scope"); j.launch("b", "scope"); j.launch("b1", "b")
    j.fail("a")
    return [j.state(n) for n in ("scope", "a", "b", "b1")]

def demo_supervisor():
    j = Jobs()
    j.launch("vm", supervisor=True); j.launch("load", "vm"); j.launch("sync", "vm"); j.launch("part", "load")
    j.fail("part")
    return [j.state(n) for n in ("vm", "load", "sync", "part")], j.active()

def demo_complete():
    j = Jobs()
    j.launch("p"); j.launch("c", "p")
    j.complete("p"); first = j.state("p")
    j.complete("c"); j.complete("p")
    return first, j.state("c"), j.state("p")

def demo_late():
    j = Jobs()
    j.launch("p"); j.cancel("p"); j.launch("c", "p"); j.fail("c")
    return j.state("p"), j.state("c")`,
sol:R`class Jobs:
    def __init__(self):
        self.st, self.parent, self.kids, self.sup = {}, {}, {}, {}

    def launch(self, name, parent=None, supervisor=False):
        ok = parent is None or self.st.get(parent) == "active"
        self.st[name] = "active" if ok else "cancelled"
        self.parent[name], self.kids[name], self.sup[name] = parent, [], supervisor
        if parent is not None:
            self.kids[parent].append(name)

    def complete(self, name):
        if self.st[name] == "active" and not any(self.st[k] == "active" for k in self.kids[name]):
            self.st[name] = "completed"

    def _cancel_tree(self, name):
        stack = [name]
        while stack:
            n = stack.pop()
            if self.st[n] == "active":
                self.st[n] = "cancelled"
            stack.extend(self.kids[n])

    def cancel(self, name):
        self._cancel_tree(name)

    def fail(self, name):
        if self.st[name] != "active":
            return
        self.st[name] = "failed"
        for k in self.kids[name]:
            self._cancel_tree(k)
        p = self.parent[name]
        while p is not None and self.st[p] == "active" and not self.sup[p]:
            self._cancel_tree(p)
            p = self.parent[p]

    def state(self, name):
        return self.st[name]

    def active(self):
        return sorted(n for n, s in self.st.items() if s == "active")`,
why:`In demo_fail, one failing child cancels its sibling and the scope: that's coroutineScope's all-or-nothing behaviour. In demo_supervisor, the failure stops at the supervisor, so 'sync' keeps running, which is why viewModelScope uses a SupervisorJob. And nothing can be launched into a cancelled scope, so a closed screen can't start new work.`,
w:["Track coroutines as independent tasks with no relationships.","Keep a job tree; cancellation flows down, failure flows down and then up until a supervisor.",["launch: active only under an active parent","complete only when no child is active","cancel: mark the active subtree cancelled","fail: mark failed, cancel children, then cancel non-supervisor ancestors upward"],"Letting a failure pass through a supervisor: it should stop there and leave the other children running."]});

PX("en40",{cons:["actions are tuples as described","text fields are strings ≤ 1000 characters"]});
PX("zf33",{cons:["available is a non-empty list of bucket names","device_dpi > 0","dp ≥ 0"]});

// ---------- mobile.lifecycle ----------
P({id:"xi30",tp:"eng",c:"mobile.lifecycle",t:"Lifecycle-aware GPS updates (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A map screen listens to GPS, which drains the battery, so it should only listen while the screen is resumed. Events are <code>(t, name)</code> with names "create", "start", "resume", "pause", "stop" and "destroy", in time order. Fill the blanks. <code>gps_seconds(events, end)</code>: the listener is registered on "resume" and unregistered on "pause"; return the total seconds it was on (if it's still on at the end, count until <code>end</code>). <code>leaky_seconds(events, end)</code> models the bug of registering in "create" and never unregistering: on from create until end. <code>saved_draft(events, drafts)</code>: drafts maps a time to the text in the editor at that time; the screen saves the latest draft at every "stop" (the last moment it's guaranteed to run before the process may be killed); return the last saved text or None.`,
sig:"gps_seconds(events, end), leaky_seconds(events, end), saved_draft(events, drafts)",
st:R`def gps_seconds(events, end):
    total, since = 0, None
    for t, name in events:
        if name == "resume":
            since = ___
        elif name == "pause" and since is not None:
            total += t - since
            since = ___
    if since is not None:
        total += ___ - since
    return total

def leaky_seconds(events, end):
    created = next((t for t, name in events if name == ___), None)
    return 0 if created is None else end - created

def saved_draft(events, drafts):
    saved = None
    for t, name in events:
        if name == "stop":
            times = [d for d in drafts if d <= t]
            if times:
                saved = drafts[max(times)]
    return saved`,
T:[["gps_seconds(EVENTS, 600)","147"],["leaky_seconds(EVENTS, 600)","600"],["gps_seconds([(0, 'create'), (1, 'start'), (2, 'resume')], 50)","48"],["gps_seconds([], 10)","0"],["saved_draft(EVENTS, {5: 'Hel', 70: 'Hello', 300: 'Hello wor', 420: 'Hello world'})","'Hello world'"],["saved_draft([(0, 'create')], {1: 'x'})","None"]],
h:["Remember when the listener started.","Reset 'since' after each pause.","The leaky version starts at 'create'."],
setup:R`EVENTS = [(0, "create"), (1, "start"), (2, "resume"), (120, "pause"), (121, "stop"),
          (400, "start"), (401, "resume"), (430, "pause"), (431, "stop")]`,
sol:R`def gps_seconds(events, end):
    total, since = 0, None
    for t, name in events:
        if name == "resume":
            since = t
        elif name == "pause" and since is not None:
            total += t - since
            since = None
    if since is not None:
        total += end - since
    return total

def leaky_seconds(events, end):
    created = next((t for t, name in events if name == "create"), None)
    return 0 if created is None else end - created

def saved_draft(events, drafts):
    saved = None
    for t, name in events:
        if name == "stop":
            times = [d for d in drafts if d <= t]
            if times:
                saved = drafts[max(times)]
    return saved`,
why:`The lifecycle-aware listener runs for 147 of 600 seconds; registering once in onCreate keeps the GPS on for all 600, including the time the user was in another app. Android's lifecycle-aware components (LifecycleObserver, collectAsStateWithLifecycle) exist to make the right version the default.`,
w:["Start the GPS when the screen is created and stop it when it's destroyed.","Pair acquire/release with resume/pause; save state on stop.",["resume: remember t","pause: add t − since, clear since","count an open interval up to end","save the latest draft at each stop"],"Releasing in onDestroy: it may never be called, and the GPS runs the whole time the app is in the background."]});

P({id:"ni48",tp:"eng",c:"mobile.lifecycle",t:"React to iOS scene phases",d:"E",pr:1,
p:`SwiftUI reports a scene's phase as "active", "inactive" or "background". Given the sequence of phases a scene goes through (starting from "active"), write <code>actions(phases)</code> returning, for each transition, what the app should do: entering "background" → <code>"save"</code>; entering "active" from "background" → <code>"refresh"</code>; entering "inactive" from "active" → <code>"pause media"</code>; entering "active" from "inactive" → <code>"resume media"</code>; anything else (including no change) → <code>None</code>. Write <code>saves(phases)</code>: how many times the app saved.`,
sig:"actions(phases), saves(phases)",
st:R`def actions(phases):
    pass

def saves(phases):
    pass`,
cons:["phases[0] == 'active'","each phase is 'active', 'inactive' or 'background'","len(phases) ≤ 10⁵"],
T:[["actions(['active', 'inactive', 'background', 'inactive', 'active'])","['pause media', 'save', None, 'resume media']"],["actions(['active', 'inactive', 'active'])","['pause media', 'resume media']"],["actions(['active', 'active'])","[None]"],["actions(['active'])","[]"],["saves(['active', 'inactive', 'background', 'inactive', 'active', 'inactive', 'background'])","2"]],
h:["Look at consecutive pairs: zip(phases, phases[1:]).","Decide by (previous, new)."],
sol:R`def actions(phases):
    out = []
    for prev, new in zip(phases, phases[1:]):
        if new == "background" and prev != "background":
            out.append("save")
        elif prev == "background" and new == "active":
            out.append("refresh")
        elif prev == "active" and new == "inactive":
            out.append("pause media")
        elif prev == "inactive" and new == "active":
            out.append("resume media")
        else:
            out.append(None)
    return out

def saves(phases):
    return actions(phases).count("save")`,
why:`Returning from the background goes through inactive first on iOS, so 'refresh' is often better triggered on background → (inactive) → active; this simple model only sees direct transitions, and the first test shows why that matters: it resumes media without refreshing. Real apps track 'was in background' to handle it.`,
w:["Save on every phase change.","Map each (previous, new) phase pair to the action it calls for.",["pair consecutive phases","background entry → save","background → active → refresh","active ↔ inactive → pause/resume media"],"Saving only when the app terminates: suspended apps are killed without notice."]});

P({id:"ni49",tp:"eng",c:"mobile.lifecycle",t:"Background work with constraints and backoff",d:"H",pr:1,
p:`Simulate a WorkManager-style job. It is enqueued at time 0 and may only run while its constraint holds: <code>windows</code> is a sorted list of non-overlapping <code>(start, end)</code> intervals when the network is available (an attempt can start at time t if start ≤ t &lt; end). Each attempt takes no time and produces the next item of <code>results</code>: "success", "retry" or "failure". After a "retry", the next attempt is scheduled after a backoff: <code>policy</code> "linear" gives base × n and "exponential" gives base × 2^(n−1) seconds after the n-th retry, capped at <code>max_backoff</code>; the attempt then starts at the first time ≥ the scheduled time inside a window. Write <code>run_work(windows, results, base=30, policy="exponential", max_backoff=18000)</code> returning <code>(attempt_times, final)</code> where final is "succeeded", "failed" (a "failure" result) or "pending" if results run out or no window is left.`,
sig:"run_work(windows, results, base=30, policy='exponential', max_backoff=18000)",
st:R`def run_work(windows, results, base=30, policy="exponential", max_backoff=18000):
    pass`,
cons:["0 ≤ len(windows) ≤ 10⁴, sorted, non-overlapping, start < end","0 ≤ len(results) ≤ 100","base, max_backoff > 0"],
T:[["run_work([(0, 1000)], ['retry', 'retry', 'retry', 'success'])","([0, 30, 90, 210], 'succeeded')"],["run_work([(0, 1000)], ['retry', 'retry', 'retry', 'success'], policy='linear')","([0, 30, 90, 180], 'succeeded')"],["run_work([(100, 200), (500, 600)], ['retry', 'retry', 'retry', 'success'])","([100, 130, 190, 500], 'succeeded')"],["run_work([(0, 10)], ['retry', 'success'], base=60)","([0], 'pending')"],["run_work([(0, 10**6)], ['retry'] * 12 + ['success'], max_backoff=3600)[0][-3:]","[14610, 18210, 21810]"],["run_work([(0, 50)], ['failure', 'success'])","([0], 'failed')"],["run_work([], ['success'])","([], 'pending')"],["run_work([(5, 9)], [])","([], 'pending')"]],
h:["Write next_slot(t): the first time ≥ t inside a window, or None.","Keep a retry counter n for the backoff.","Cap each backoff with min(…, max_backoff)."],
sol:R`def run_work(windows, results, base=30, policy="exponential", max_backoff=18000):
    def next_slot(t):
        for s, e in windows:
            if t < e:
                return max(t, s)
        return None
    times, when, n = [], 0, 0
    for r in results:
        slot = next_slot(when)
        if slot is None:
            return times, "pending"
        times.append(slot)
        if r == "success":
            return times, "succeeded"
        if r == "failure":
            return times, "failed"
        n += 1
        delay = base * n if policy == "linear" else base * 2 ** (n - 1)
        when = slot + min(delay, max_backoff)
    return times, "pending"`,
why:`With exponential backoff the delays go 30, 60, 120… seconds and are capped (WorkManager's maximum is 5 hours), so a broken endpoint costs a handful of attempts a day instead of thousands. Constraint windows shift attempts to when the network is actually available, as in the third test.`,
w:["Retry immediately in a loop until it works.","Schedule each retry after a growing, capped delay and only start inside constraint windows.",["next_slot: first allowed time ≥ t","record the attempt and read its result","retry: n += 1, delay = base·n or base·2^(n−1), capped","stop on success, failure, no window, or no results"],"Computing the next attempt from the scheduled time instead of the actual start: if the attempt was delayed by a constraint, the backoff must start from when it really ran."]});

PX("en41",{cons:["events are strings from start, resume, pause, stop, destroy","constraints ⊆ {charging, unmetered, idle}","conditions are in time order"]});
PX("zf34",{cons:["events are in time order","t values are non-negative integers"]});

// ---------- mobile.rn ----------
P({id:"xi31",tp:"eng",c:"mobile.rn",t:"FlatList windows and keys (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`React Native's FlatList renders a window of rows around the viewport, measured in viewport heights: <code>windowSize = 21</code> means the visible area plus 10 viewports above and 10 below. With fixed row heights (<code>getItemLayout</code>) the window is easy to compute. Fill the blanks. <code>render_window(n, row_h, scroll_y, viewport_h, window_size=21)</code>: extend the visible range [scroll_y, scroll_y + viewport_h) by (window_size − 1)/2 viewport heights on each side, clamp it to the list, and return the (first, last) row indexes it covers (a row is covered if any part of it is). <code>mounted(n, row_h, scroll_y, viewport_h, window_size=21)</code>: how many rows that is. <code>duplicate_keys(items)</code>: keys appearing more than once (sorted), since duplicate keys make React reuse the wrong rows.`,
sig:"render_window(n, row_h, scroll_y, viewport_h, window_size=21), mounted(...), duplicate_keys(items)",
st:R`import math
from collections import Counter

def render_window(n, row_h, scroll_y, viewport_h, window_size=21):
    extra = (window_size - 1) / 2 * ___
    top = max(0, scroll_y - extra)
    bottom = min(n * row_h, scroll_y + viewport_h + extra)
    first = int(top // row_h)
    last = math.ceil(bottom / ___) - 1
    return first, last

def mounted(n, row_h, scroll_y, viewport_h, window_size=21):
    first, last = render_window(n, row_h, scroll_y, viewport_h, window_size)
    return last - first + ___

def duplicate_keys(items):
    counts = Counter(item["key"] for item in items)
    return sorted(k for k, c in counts.items() if c ___ 1)`,
T:[["render_window(1000, 80, 0, 800, 1)","(0, 9)"],["render_window(1000, 80, 0, 800)","(0, 109)"],["render_window(1000, 80, 40000, 800, 5)","(480, 529)"],["mounted(1000, 80, 40000, 800, 5)","50"],["render_window(5, 100, 0, 800)","(0, 4)"],["duplicate_keys([{'key': 'a'}, {'key': 'b'}, {'key': 'a'}, {'key': 'c'}, {'key': 'b'}])","['a', 'b']"]],
h:["Extra space = half of (windowSize − 1) viewports.","Divide the lower edge by the row height and round up; one less is the last row, because rows count from 0.","Inclusive range: last − first + 1."],
sol:R`import math
from collections import Counter

def render_window(n, row_h, scroll_y, viewport_h, window_size=21):
    extra = (window_size - 1) / 2 * viewport_h
    top = max(0, scroll_y - extra)
    bottom = min(n * row_h, scroll_y + viewport_h + extra)
    first = int(top // row_h)
    last = math.ceil(bottom / row_h) - 1
    return first, last

def mounted(n, row_h, scroll_y, viewport_h, window_size=21):
    first, last = render_window(n, row_h, scroll_y, viewport_h, window_size)
    return last - first + 1

def duplicate_keys(items):
    counts = Counter(item["key"] for item in items)
    return sorted(k for k, c in counts.items() if c > 1)`,
why:`With the default windowSize of 21, a list scrolled to the middle keeps 21 viewports' worth of rows (210 here) mounted; lowering it to 5 keeps 50, at the risk of blank rows when flinging. Duplicate keys cause rows to show the wrong data after inserts, a bug that only appears with real data.`,
w:["Render all 1000 rows, or exactly the visible ones.","Mount a window of viewports around the visible area; key rows uniquely.",["extra = (windowSize − 1)/2 viewports","clamp the pixel range to the content","first = top // row_h, last = ceil(bottom / row_h) − 1","duplicates: Counter, count > 1"],"Using bottom // row_h for the last row: when bottom lands exactly on a row boundary you count one row too many."]});

P({id:"ni50",tp:"eng",c:"mobile.rn",t:"Keyed list reconciliation: mounts, unmounts and moves",d:"H",pr:1,
p:`When a list re-renders, React matches old and new children by key. Write <code>reconcile(old, new)</code> for two lists of unique keys returning a dict with <code>"mount"</code> (keys only in new, in new order), <code>"unmount"</code> (keys only in old, in old order), <code>"keep"</code> (the number of keys in both) and <code>"moves"</code>: the minimum number of kept items that must be moved so the kept items end up in their new order. That's the number of kept items minus the length of the longest subsequence of kept items that's already in the right relative order (a longest increasing subsequence of their old positions, taken in new order). Write <code>naive_updates(old, new)</code>: without keys, React compares by position, so return the number of positions i &lt; min(len) where old[i] != new[i] (each is a row re-rendered with different data), plus the absolute length difference (rows mounted or unmounted).`,
sig:"reconcile(old, new), naive_updates(old, new)",
st:R`def reconcile(old, new):
    pass

def naive_updates(old, new):
    pass`,
cons:["keys are unique within each list","0 ≤ len(old), len(new) ≤ 10⁵ (use an O(n log n) LIS)"],
T:[["reconcile(['a', 'b', 'c'], ['a', 'b', 'c'])","{'mount': [], 'unmount': [], 'keep': 3, 'moves': 0}"],["reconcile(['a', 'b', 'c'], ['x', 'a', 'b', 'c'])","{'mount': ['x'], 'unmount': [], 'keep': 3, 'moves': 0}"],["reconcile(['a', 'b', 'c', 'd'], ['d', 'a', 'b', 'c'])","{'mount': [], 'unmount': [], 'keep': 4, 'moves': 1}"],["reconcile(['a', 'b', 'c', 'd', 'e'], ['e', 'd', 'c', 'b', 'a'])","{'mount': [], 'unmount': [], 'keep': 5, 'moves': 4}"],["reconcile(['a', 'b', 'c'], ['c', 'z', 'a'])","{'mount': ['z'], 'unmount': ['b'], 'keep': 2, 'moves': 1}"],["naive_updates(['a', 'b', 'c'], ['x', 'a', 'b', 'c'])","4"],["reconcile(list(range(1000)), list(range(1, 1000)) + [0])['moves']","1"]],
h:["pos = {k: i for i, k in enumerate(old)}.","Positions of kept keys, in new order, form a sequence; its LIS stays put.","bisect gives an O(n log n) LIS."],
sol:R`from bisect import bisect_left

def reconcile(old, new):
    old_pos = {k: i for i, k in enumerate(old)}
    new_set = set(new)
    mount = [k for k in new if k not in old_pos]
    unmount = [k for k in old if k not in new_set]
    seq = [old_pos[k] for k in new if k in old_pos]
    tails = []
    for x in seq:
        i = bisect_left(tails, x)
        if i == len(tails):
            tails.append(x)
        else:
            tails[i] = x
    return {"mount": mount, "unmount": unmount, "keep": len(seq), "moves": len(seq) - len(tails)}

def naive_updates(old, new):
    return sum(1 for i in range(min(len(old), len(new))) if old[i] != new[i]) + abs(len(old) - len(new))`,
why:`Prepending 'x' costs one mount with keys and four row updates without them; moving the last item to the front is one move, not three. React's actual algorithm uses a cheaper heuristic than an LIS (Vue and Inferno use the LIS), but the lesson holds: stable keys turn list changes into a few cheap operations. Using the array index as the key throws that away.`,
w:["Re-render every row whenever the list changes.","Match by key; only items outside the longest already-ordered run need moving.",["old positions by key","mount / unmount by set membership","sequence of old positions for kept keys in new order","moves = kept − LIS length"],"Counting moves as 'items whose index changed': after one insert at the front every index changes but nothing needs moving."]});

PX("en42",{cons:["1 ≤ len(heights) ≤ 10⁵, heights > 0","0 ≤ scroll_y, viewport_h > 0","overscan ≥ 0"]});
PX("zf35",{cons:["props are dicts with string keys","len(prop_history) ≤ 10⁴"]});

// ---------- mobile.flutter ----------
P({id:"xi32",tp:"eng",c:"mobile.flutter",t:"Box constraints and overflow (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Flutter's layout rule is "constraints go down, sizes go up". Constraints are <code>(min_w, max_w, min_h, max_h)</code>. Fill the blanks. <code>constrain(c, w, h)</code>: the size a child ends up with when it wants w×h: each dimension clamped into its range. <code>tight(w, h)</code>: constraints that allow only exactly w×h. <code>loosen(c)</code>: the same maxima but minima of 0 (what a Center or Align gives its child). <code>column(c, heights)</code>: a Column passes each child loose constraints with the column's max width and an <b>unbounded</b> height, so each child takes its wanted height; the column's own height is the sum clamped into c; return <code>(column_height, overflow)</code> where overflow is how many pixels the children exceed the max height (0 if they fit) — the yellow-and-black stripes.`,
sig:"constrain(c, w, h), tight(w, h), loosen(c), column(c, heights)",
st:R`def constrain(c, w, h):
    min_w, max_w, min_h, max_h = c
    return (max(min_w, min(___, w)), max(min_h, min(max_h, h)))

def tight(w, h):
    return (w, ___, h, h)

def loosen(c):
    return (0, c[1], ___, c[3])

def column(c, heights):
    total = sum(heights)
    height = constrain(c, 0, total)[1]
    return height, max(0, total - ___)`,
T:[["constrain((0, 360, 0, 640), 500, 80)","(360, 80)"],["constrain((100, 360, 48, 640), 50, 20)","(100, 48)"],["constrain(tight(200, 50), 10, 10)","(200, 50)"],["loosen((360, 360, 640, 640))","(0, 360, 0, 640)"],["column((0, 360, 0, 640), [100, 200, 150])","(450, 0)"],["column((0, 360, 0, 640), [300, 300, 200])","(640, 160)"],["column((0, 360, 500, 640), [100])","(500, 0)"]],
h:["Clamp: max(min, min(max, value)).","Tight constraints have min == max.","Overflow compares the total with the column's maximum height (c[3])."],
sol:R`def constrain(c, w, h):
    min_w, max_w, min_h, max_h = c
    return (max(min_w, min(max_w, w)), max(min_h, min(max_h, h)))

def tight(w, h):
    return (w, w, h, h)

def loosen(c):
    return (0, c[1], 0, c[3])

def column(c, heights):
    total = sum(heights)
    height = constrain(c, 0, total)[1]
    return height, max(0, total - c[3])`,
why:`Three children of 300 + 300 + 200 px in a 640-px column overflow by 160 px: Flutter draws the warning stripes in debug mode. The fixes follow from the model: make the column scrollable (SingleChildScrollView or ListView, whose children are laid out lazily), or wrap a child in Expanded so it receives a bounded share instead of choosing its own height.`,
w:["Think of children as setting their own sizes freely.","Clamp each child's wish into its constraints; sum and compare for overflow.",["clamp each dimension into [min, max]","tight: min = max","loose: minima 0","column: height = clamp(sum), overflow = sum − max_h if positive"],"Clamping the overflow away: the column's height is clamped, but the children still want the full sum, and the difference is the overflow."]});

P({id:"ni51",tp:"eng",c:"mobile.flutter",t:"Hot reload, hot restart or rebuild?",d:"E",pr:1,
p:`Flutter's hot reload injects new code into the running app and rebuilds widgets while keeping state; some changes need a hot restart (state reset), and some need a full rebuild of the app binary. Write <code>needed(change)</code> for a change kind: <code>"build method"</code>, <code>"widget layout"</code>, <code>"text"</code> and <code>"function body"</code> → <code>"hot reload"</code>; <code>"initState"</code>, <code>"global variable initializer"</code>, <code>"static field"</code>, <code>"enum to class"</code> and <code>"main"</code> → <code>"hot restart"</code>; <code>"native code"</code>, <code>"new plugin"</code>, <code>"app icon"</code> and <code>"permissions"</code> → <code>"full rebuild"</code>; anything else → <code>"hot reload"</code>. Write <code>needed_for(changes)</code>: the strongest action needed for a set of changes (full rebuild &gt; hot restart &gt; hot reload; an empty list needs <code>"nothing"</code>).`,
sig:"needed(change), needed_for(changes)",
st:R`def needed(change):
    pass

def needed_for(changes):
    pass`,
cons:["changes are strings","0 ≤ len(changes) ≤ 100"],
T:[["[needed('build method'), needed('initState'), needed('new plugin'), needed('colour tweak')]","['hot reload', 'hot restart', 'full rebuild', 'hot reload']"],["needed_for(['text', 'widget layout'])","'hot reload'"],["needed_for(['text', 'static field'])","'hot restart'"],["needed_for(['main', 'native code', 'text'])","'full rebuild'"],["needed_for([])","'nothing'"]],
h:["Two sets of names, everything else is hot reload.","Rank the three actions with numbers and take the max."],
sol:R`RESTART = {"initState", "global variable initializer", "static field", "enum to class", "main"}
REBUILD = {"native code", "new plugin", "app icon", "permissions"}
RANK = {"hot reload": 1, "hot restart": 2, "full rebuild": 3}

def needed(change):
    if change in REBUILD:
        return "full rebuild"
    if change in RESTART:
        return "hot restart"
    return "hot reload"

def needed_for(changes):
    if not changes:
        return "nothing"
    return max((needed(c) for c in changes), key=RANK.get)`,
why:`Knowing which is which saves the classic confusion of "I changed initState and nothing happened": hot reload kept the old state and never re-ran it. The same rules explain why adding a plugin with platform code needs flutter run again.`,
w:["Do a full rebuild after every change.","Classify each change by when its code runs, and take the strongest action needed.",["build-time changes → hot reload","code that already ran → hot restart","non-Dart changes → full rebuild","combine by rank"],"Expecting hot reload to re-run initState or main: they only run once per restart."]});

P({id:"ni52",tp:"eng",c:"mobile.flutter",t:"Element reuse: when does Flutter keep a child's state?",d:"H",pr:1,
p:`When a parent rebuilds, Flutter decides for each new child widget whether to <b>update</b> an existing element (keeping its State) or <b>create</b> a new one. A widget can update an element if they have the same type and the same key (<code>canUpdate</code>). Model a simplified version of the list algorithm. Children are <code>(type, key)</code> with key None for unkeyed widgets. Write <code>reconcile(old, new)</code> returning <code>(actions, removed)</code>: <code>actions</code> has one entry per new child, either <code>("update", old_index)</code> or <code>("create", None)</code>; <code>removed</code> is the sorted list of old indexes not reused. Matching rules: a <b>keyed</b> new child reuses the unused old child with the same (type, key) anywhere in the list; an <b>unkeyed</b> new child at index i reuses old[i] only if old[i] exists, is unkeyed, has the same type and hasn't been used. Process keyed children first, then unkeyed. Write <code>lost_state(old, new)</code>: the sorted indexes of old children whose state is lost (removed).`,
sig:"reconcile(old, new), lost_state(old, new)",
st:R`def reconcile(old, new):
    pass

def lost_state(old, new):
    pass`,
cons:["types are strings; keys are strings or None","(type, key) pairs with a key are unique within each list","0 ≤ len(old), len(new) ≤ 10⁴"],
T:[["reconcile([('Text', None), ('Button', None)], [('Text', None), ('Button', None)])","([('update', 0), ('update', 1)], [])"],["reconcile([('Tile', None), ('Tile', None)], [('Tile', None)])","([('update', 0)], [1])"],["reconcile([('Tile', 'a'), ('Tile', 'b'), ('Tile', 'c')], [('Tile', 'c'), ('Tile', 'a')])","([('update', 2), ('update', 0)], [1])"],["reconcile([('Text', None), ('Field', None)], [('Field', None), ('Text', None)])","([('create', None), ('create', None)], [0, 1])"],["reconcile([('Field', 'k'), ('Text', None)], [('Text', None), ('Field', 'k')])","([('create', None), ('update', 0)], [1])"],["lost_state([('Tile', None), ('Tile', None), ('Tile', None)], [('Tile', None), ('Tile', None)])","[2]"],["lost_state([('Tile', 'x'), ('Tile', 'y'), ('Tile', 'z')], [('Tile', 'x'), ('Tile', 'z')])","[1]"]],
h:["Index old keyed children by (type, key).","Track which old indexes have been used.","Unkeyed matching is purely positional."],
sol:R`def reconcile(old, new):
    by_key = {(t, k): i for i, (t, k) in enumerate(old) if k is not None}
    used, actions = set(), [None] * len(new)
    for j, (t, k) in enumerate(new):
        if k is not None:
            i = by_key.get((t, k))
            if i is not None and i not in used:
                used.add(i)
                actions[j] = ("update", i)
            else:
                actions[j] = ("create", None)
    for j, (t, k) in enumerate(new):
        if k is None:
            if j < len(old) and old[j][1] is None and old[j][0] == t and j not in used:
                used.add(j)
                actions[j] = ("update", j)
            else:
                actions[j] = ("create", None)
    removed = sorted(set(range(len(old))) - used)
    return actions, removed

def lost_state(old, new):
    return reconcile(old, new)[1]`,
why:`Deleting the middle of three unkeyed stateful tiles loses the <i>last</i> tile's state (index 2) while the middle tile's state moves onto its neighbour: the famous "wrong checkbox stays ticked" bug. With ValueKeys the deleted tile's own state is the one dropped. Swapping two unkeyed widgets of different types recreates both, which is why a TextField can lose its text when its siblings change.`,
w:["Assume each widget keeps its own state wherever it moves.","Match keyed children by (type, key) and unkeyed children by position and type; everything unmatched is recreated.",["map old keyed children by (type, key)","keyed pass: reuse the match or create","unkeyed pass: reuse old[i] if unkeyed, same type, unused","removed = old indexes never used"],"Letting an unkeyed new child match a keyed old child at the same index: canUpdate requires equal keys, and None ≠ 'k'."]});

PX("en43",{cons:["0 ≤ max_width ≤ 10⁵","children have either width ≥ 0 or flex ≥ 1"]});
PX("zf36",{cons:["tree maps names to lists of children","changed is in the tree (or a leaf)","const_widgets is a set of names"]});

// ---------- mobile.pwa ----------
P({id:"xi33",tp:"eng",c:"mobile.pwa",t:"Versioned caches and precache updates (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A service worker precaches the app shell under a versioned cache name. Fill the blanks. <code>stale_caches(names, prefix, current)</code>: in activate, delete every cache that belongs to this app (its name starts with <code>prefix</code>) except the current one; return them sorted (caches of other apps on the same origin must be left alone). <code>precache_plan(old, new)</code>: old and new map a file path to a content hash (the build manifest). Return <code>(download, remove)</code>: files that are new or whose hash changed (sorted), and files no longer in the build (sorted). <code>bytes_saved(new, plan_download, sizes)</code>: compared with re-downloading every file in the new build, how many bytes this plan saves; sizes maps each new-build path to its size.`,
sig:"stale_caches(names, prefix, current), precache_plan(old, new), bytes_saved(new, plan_download, sizes)",
st:R`def stale_caches(names, prefix, current):
    return sorted(n for n in names if n.startswith(___) and n ___ current)

def precache_plan(old, new):
    download = sorted(p for p, h in new.items() if old.get(p) ___ h)
    remove = sorted(p for p in old if p not in ___)
    return download, remove

def bytes_saved(new, plan_download, sizes):
    return sum(sizes[p] for p in new if p not in ___)`,
T:[["stale_caches(['shell-v6', 'shell-v7', 'shell-v5', 'other-app-v2', 'images'], 'shell-', 'shell-v7')","['shell-v5', 'shell-v6']"],["stale_caches(['shell-v7'], 'shell-', 'shell-v7')","[]"],["precache_plan(OLD, NEW)","(['/chart.js', '/index.html', '/style.css'], ['/legacy.js'])"],["bytes_saved(NEW, precache_plan(OLD, NEW)[0], SIZES)","258000"],["precache_plan({}, {'/a.js': '1'})","(['/a.js'], [])"]],
h:["Keep only this app's caches, then drop the current one.","A file needs downloading if its old hash differs (None counts as different).","Saved bytes come from files you didn't need to download."],
setup:R`OLD = {"/index.html": "a1", "/app.js": "b7", "/style.css": "c3", "/logo.svg": "d0", "/legacy.js": "e9"}
NEW = {"/index.html": "a2", "/app.js": "b7", "/style.css": "c4", "/logo.svg": "d0", "/chart.js": "f1"}
SIZES = {"/index.html": 4000, "/app.js": 250000, "/style.css": 30000, "/logo.svg": 8000, "/chart.js": 90000}`,
sol:R`def stale_caches(names, prefix, current):
    return sorted(n for n in names if n.startswith(prefix) and n != current)

def precache_plan(old, new):
    download = sorted(p for p, h in new.items() if old.get(p) != h)
    remove = sorted(p for p in old if p not in new)
    return download, remove

def bytes_saved(new, plan_download, sizes):
    return sum(sizes[p] for p in new if p not in plan_download)`,
why:`Only the HTML, the CSS and the new chart module are downloaded; the unchanged 250 KB app.js and the logo are reused, saving 258 KB per user per deploy. Workbox's precaching does exactly this with a revision hash per URL, and deleting only caches with your prefix avoids wiping another app's data on a shared origin.`,
w:["Clear every cache and re-download everything on each deploy.","Version the cache, delete only your old versions, and download only files whose hash changed.",["stale: this app's prefix and not current","download: new or changed hash","remove: paths gone from the new build","saved: sizes of reused files"],"Deleting every cache on the origin, including ones that belong to other apps or to runtime caching."]});

P({id:"ni53",tp:"eng",c:"mobile.pwa",t:"The service worker update lifecycle",d:"H",pr:1,
p:`Simulate how browsers swap service workers. Versions are integers. Events, in order: <code>("open",)</code> opens a tab, controlled by the active worker (or uncontrolled if none is active); <code>("close", tab)</code> closes tab number tab (tabs are numbered 1, 2, 3… in opening order); <code>("deploy", v)</code> installs version v: if no worker is active it activates immediately; otherwise it becomes the <b>waiting</b> worker (replacing any older waiting one); <code>("skip_waiting",)</code> makes the waiting worker active immediately (nothing happens if none is waiting) and, like <code>clients.claim()</code>, makes it control all open tabs. After any event, if there is a waiting worker and no open tab is controlled by an older version, the waiting worker activates. A newly activated worker (other than via skip_waiting) controls only tabs opened afterwards; open tabs keep their controller. Write <code>simulate(events)</code> returning <code>(active, waiting, controllers)</code> where controllers maps each open tab to its version (or None).`,
sig:"simulate(events)",
st:R`def simulate(events):
    pass`,
cons:["≤ 10⁴ events","close refers to an open tab","deploy versions increase"],
T:[["simulate([('deploy', 1), ('open',), ('open',)])","(1, None, {1: 1, 2: 1})"],["simulate([('deploy', 1), ('open',), ('deploy', 2)])","(1, 2, {1: 1})"],["simulate([('deploy', 1), ('open',), ('deploy', 2), ('close', 1)])","(2, None, {})"],["simulate([('deploy', 1), ('open',), ('open',), ('deploy', 2), ('close', 1)])","(1, 2, {2: 1})"],["simulate([('deploy', 1), ('open',), ('deploy', 2), ('skip_waiting',)])","(2, None, {1: 2})"],["simulate([('open',), ('deploy', 1), ('open',)])","(1, None, {1: None, 2: 1})"],["simulate([('deploy', 1), ('open',), ('deploy', 2), ('deploy', 3), ('close', 1), ('open',)])","(3, None, {2: 3})"]],
h:["Keep active, waiting, a tab counter and a dict tab → controller.","After each event, check: waiting is set and no open tab has a controller < waiting (ignoring None).","skip_waiting sets every open tab's controller to the new active version."],
sol:R`def simulate(events):
    active, waiting, n, tabs = None, None, 0, {}
    for e in events:
        kind = e[0]
        if kind == "open":
            n += 1
            tabs[n] = active
        elif kind == "close":
            del tabs[e[1]]
        elif kind == "deploy":
            if active is None:
                active = e[1]
            else:
                waiting = e[1]
        elif kind == "skip_waiting" and waiting is not None:
            active, waiting = waiting, None
            for t in tabs:
                tabs[t] = active
        if waiting is not None and not any(c is not None and c < waiting for c in tabs.values()):
            active, waiting = waiting, None
    return active, waiting, dict(tabs)`,
why:`This explains the most common PWA support question, "I deployed but users still see the old version": the new worker waits while any tab still runs the old one, and a refresh doesn't help because the page reloads under the same controller. That's why apps show an 'Update available' prompt that calls skipWaiting and then reloads.`,
w:["Assume a deploy takes effect on the next page load.","Track active and waiting workers and the controller of each open tab; activate the waiting one only when no tab uses an older version.",["open: controlled by the active version","deploy: activate if none, else wait","skip_waiting: activate and claim all tabs","after each event: activate the waiting worker if no tab holds an older version"],"Letting the waiting worker take over tabs that are already open: without claim(), existing tabs keep their old controller."]});

PX("en44",{cons:["strategy is one of the three names","cache and network map URLs to strings"]});
PX("zf37",{cons:["manifest is a dict; icons is a list of dicts with a sizes string","https and has_sw are booleans"]});

// ---------- mobile.sd ----------
P({id:"xi34",tp:"eng",c:"mobile.sd",t:"An outbox with idempotent retries (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`An offline-first app writes each change to an outbox with a unique idempotency key, then uploads it when online. Requests can time out <b>after</b> the server applied them, so the client retries with the same key and the server must apply each key at most once. Fill the blanks. <code>Server.apply(key, op)</code>: if the key was seen, return the stored result without applying again; otherwise apply op (a number added to a counter), remember the result (the new counter value) and return it. <code>flush(outbox, server, timeouts)</code>: send each outbox entry <code>(key, op)</code> in order; <code>timeouts</code> is a set of keys whose <b>first</b> attempt times out after the server applied it, so the client must retry that entry once; return the list of results the client finally received.`,
sig:"class Server: apply(key, op); flush(outbox, server, timeouts)",
st:R`class Server:
    def __init__(self):
        self.counter, self.seen = 0, {}

    def apply(self, key, op):
        if key in ___:
            return self.seen[key]
        self.counter += op
        self.seen[key] = ___
        return self.counter

def flush(outbox, server, timeouts):
    results = []
    for key, op in outbox:
        server.apply(key, op)
        if key in timeouts:
            result = server.apply(___, op)
        else:
            result = server.seen[___]
        results.append(result)
    return results`,
T:[["(lambda s: (flush([('k1', 5), ('k2', 3)], s, set()), s.counter))(Server())","([5, 8], 8)"],["(lambda s: (flush([('k1', 5), ('k2', 3)], s, {'k1', 'k2'}), s.counter))(Server())","([5, 8], 8)"],["(lambda s: (s.apply('k', 10), s.apply('k', 10), s.apply('j', 1), s.counter))(Server())","(10, 10, 11, 11)"],["flush([], Server(), set())","[]"]],
h:["The server remembers results in self.seen.","Store the counter value after applying.","Retry with the same key."],
sol:R`class Server:
    def __init__(self):
        self.counter, self.seen = 0, {}

    def apply(self, key, op):
        if key in self.seen:
            return self.seen[key]
        self.counter += op
        self.seen[key] = self.counter
        return self.counter

def flush(outbox, server, timeouts):
    results = []
    for key, op in outbox:
        server.apply(key, op)
        if key in timeouts:
            result = server.apply(key, op)
        else:
            result = server.seen[key]
        results.append(result)
    return results`,
why:`Without the key check, the two timed-out entries would be applied twice and the counter would read 16 instead of 8: a duplicated payment, message or note. Stripe's Idempotency-Key header and most mobile sync APIs work this way, and the key must be generated once per change and stored with it in the outbox.`,
w:["Retry failed requests blindly.","Give each change a key; the server applies a key once and replays the stored result.",["server: return the stored result for a seen key","otherwise apply, store, return","client: retry timed-out entries with the same key"],"Generating a new key per attempt: the server sees every retry as a new operation."]});

P({id:"ni54",tp:"eng",c:"mobile.sd",t:"Cursor pagination for a feed",d:"E",pr:1,
p:`Feeds use cursors, not page numbers, so new posts don't shift pages. Posts have increasing integer ids; the feed shows newest first. Write <code>page(ids, cursor, limit)</code>: return <code>(items, next_cursor)</code> where items are the up to <code>limit</code> ids smaller than <code>cursor</code> (all ids if cursor is None), newest first, and next_cursor is the last returned id, or None if there are no more items after this page. Write <code>offset_page(ids, page_no, limit)</code> (page_no from 0, newest first) to compare. Write <code>all_pages(ids, limit)</code>: follow cursors from the start and return the list of pages (an empty list if there are no posts).`,
sig:"page(ids, cursor, limit), offset_page(ids, page_no, limit), all_pages(ids, limit)",
st:R`def page(ids, cursor, limit):
    pass

def offset_page(ids, page_no, limit):
    pass

def all_pages(ids, limit):
    pass`,
cons:["ids are distinct positive integers (any order)","limit ≥ 1","len(ids) ≤ 10⁵"],
T:[["page([1, 2, 3, 4, 5, 6, 7], None, 3)","([7, 6, 5], 5)"],["page([1, 2, 3, 4, 5, 6, 7], 5, 3)","([4, 3, 2], 2)"],["page([1, 2, 3, 4, 5, 6, 7], 2, 3)","([1], None)"],["all_pages([1, 2, 3, 4, 5, 6, 7], 3)","[[7, 6, 5], [4, 3, 2], [1]]"],["[offset_page([1, 2, 3, 4, 5, 6, 7], 1, 3), offset_page([1, 2, 3, 4, 5, 6, 7, 8, 9], 1, 3)]","[[4, 3, 2], [6, 5, 4]]"],["[page([1, 2, 3, 4, 5, 6, 7], 5, 3)[0], page([1, 2, 3, 4, 5, 6, 7, 8, 9], 5, 3)[0]]","[[4, 3, 2], [4, 3, 2]]"],["all_pages([], 3)","[]"]],
h:["Sort descending, filter by id < cursor.","There are more items if more than limit qualify.","Loop until next_cursor is None."],
sol:R`def page(ids, cursor, limit):
    eligible = [i for i in sorted(ids, reverse=True) if cursor is None or i < cursor]
    items = eligible[:limit]
    return items, (items[-1] if len(eligible) > limit else None)

def offset_page(ids, page_no, limit):
    return sorted(ids, reverse=True)[page_no * limit:(page_no + 1) * limit]

def all_pages(ids, limit):
    pages, cursor = [], None
    while True:
        items, cursor = page(ids, cursor, limit)
        if items:
            pages.append(items)
        if cursor is None:
            return pages`,
why:`When two new posts (8 and 9) arrive while the user reads, offset page 1 changes from [4, 3, 2] to [6, 5, 4], so 6 and 5 appear twice; the cursor page 'older than 5' stays [4, 3, 2]. Real APIs encode the cursor opaquely (often the sort key plus id) so they can change it later.`,
w:["Use page numbers with OFFSET.","Ask for items older than the last one you have.",["sort newest first","filter below the cursor, take limit","next cursor = last item if more remain","follow cursors until None"],"Returning a next cursor when the page exactly exhausts the items: the client then makes one useless extra request."]});

PX("en45",{cons:["times are integers","0 ≤ len(queue) ≤ 10⁵","max_batch ≥ 1"]});
PX("zf38",{cons:["record ids are hashable","v versions are positive integers"]});

// ---------- mobile.push ----------
P({id:"xi35",tp:"eng",c:"mobile.push",t:"A device-token registry (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A push backend stores tokens per user and device. Fill the blanks in class <code>Tokens</code>. <code>register(user, device, token)</code>: store the device's current token, replacing any old token for that device (tokens rotate after reinstalls and restores); if the same token was registered for a different user or device before (the phone was signed into another account), remove it there so one phone doesn't get another account's notifications. <code>invalidate(token)</code>: remove a token the push provider reported as unregistered. <code>targets(user)</code>: the user's current tokens, sorted. <code>count()</code>: the total number of stored tokens.`,
sig:"class Tokens: register(user, device, token), invalidate(token), targets(user), count()",
st:R`class Tokens:
    def __init__(self):
        self.by_device = {}          # (user, device) -> token

    def register(self, user, device, token):
        for key, t in list(self.by_device.items()):
            if t == token and key != ___:
                del self.by_device[key]
        self.by_device[(user, device)] = ___

    def invalidate(self, token):
        for key, t in list(self.by_device.items()):
            if t ___ token:
                del self.by_device[key]

    def targets(self, user):
        return sorted(t for (u, d), t in self.by_device.items() if u == ___)

    def count(self):
        return len(self.by_device)`,
T:[["demo_rotate()","(['tok-2', 'tok-3'], 2)"],["demo_account_switch()","([], ['tok-9'])"],["demo_invalidate()","(['b'], 1)"],["Tokens().targets('nobody')","[]"]],
h:["The key is the (user, device) pair.","Store the new token for this device.","Compare tokens with ==."],
setup:R`def demo_rotate():
    r = Tokens()
    r.register("sam", "phone", "tok-1"); r.register("sam", "tablet", "tok-2")
    r.register("sam", "phone", "tok-3")
    return r.targets("sam"), r.count()

def demo_account_switch():
    r = Tokens()
    r.register("sam", "phone", "tok-9"); r.register("lee", "phone", "tok-9")
    return r.targets("sam"), r.targets("lee")

def demo_invalidate():
    r = Tokens()
    r.register("sam", "phone", "a"); r.register("sam", "tablet", "b")
    r.invalidate("a"); r.invalidate("zzz")
    return r.targets("sam"), r.count()`,
sol:R`class Tokens:
    def __init__(self):
        self.by_device = {}          # (user, device) -> token

    def register(self, user, device, token):
        for key, t in list(self.by_device.items()):
            if t == token and key != (user, device):
                del self.by_device[key]
        self.by_device[(user, device)] = token

    def invalidate(self, token):
        for key, t in list(self.by_device.items()):
            if t == token:
                del self.by_device[key]

    def targets(self, user):
        return sorted(t for (u, d), t in self.by_device.items() if u == user)

    def count(self):
        return len(self.by_device)`,
why:`Without the replace-on-rotate rule a user's old tokens pile up and every send fans out to dead installs; without the account-switch rule, signing out of one account and into another on a shared phone keeps delivering the first account's private notifications. Both are common real bugs.`,
w:["Store a list of tokens per user and append on every launch.","Key tokens by (user, device), replace on rotation, move on account switch, delete on invalid.",["remove the token from other (user, device) entries","store under (user, device), replacing the old token","invalidate: delete entries with that token","targets: tokens of the user"],"Keying by user only: a user's second device overwrites the first, or tokens accumulate forever."]});

P({id:"ni55",tp:"eng",c:"mobile.push",t:"Rate-limit notifications per user",d:"E",pr:1,
p:`Too many notifications make users disable them. Write <code>allowed(events, k, window)</code>: events are <code>(t, user)</code> in time order (t in seconds); a notification is sent only if that user received fewer than <code>k</code> <b>sent</b> notifications in the last <code>window</code> seconds, i.e. with send time in (t − window, t]; return the list of booleans. Write <code>sent_counts(events, k, window)</code>: a dict user → number sent.`,
sig:"allowed(events, k, window), sent_counts(events, k, window)",
st:R`def allowed(events, k, window):
    pass

def sent_counts(events, k, window):
    pass`,
cons:["events sorted by t","k ≥ 1, window > 0","len(events) ≤ 10⁵"],
T:[["allowed([(0, 'a'), (10, 'a'), (20, 'a'), (30, 'a')], 3, 3600)","[True, True, True, False]"],["allowed([(0, 'a'), (10, 'a'), (3600, 'a'), (3605, 'a')], 2, 3600)","[True, True, True, False]"],["allowed([(0, 'a'), (1, 'b'), (2, 'a'), (3, 'b'), (4, 'a')], 2, 100)","[True, True, True, True, False]"],["sent_counts([(0, 'a'), (1, 'b'), (2, 'a'), (3, 'b'), (4, 'a')], 2, 100)","{'a': 2, 'b': 2}"],["allowed([], 1, 10)","[]"]],
h:["Keep a deque of send times per user.","Drop times ≤ t − window from the front before checking.","Rejected notifications don't count toward the limit."],
sol:R`from collections import defaultdict, deque

def allowed(events, k, window):
    dq, out = defaultdict(deque), []
    for t, u in events:
        while dq[u] and dq[u][0] <= t - window:
            dq[u].popleft()
        ok = len(dq[u]) < k
        if ok:
            dq[u].append(t)
        out.append(ok)
    return out

def sent_counts(events, k, window):
    counts = {}
    for (t, u), ok in zip(events, allowed(events, k, window)):
        if ok:
            counts[u] = counts.get(u, 0) + 1
    return counts`,
why:`Exactly 3600 seconds after the first send, that send leaves the window (it's no longer in (t − 3600, t]), so a new one is allowed. Real systems combine per-user limits like this with per-type limits and digests: the next problem batches what the limiter would drop.`,
w:["Send everything the product team triggers.","Keep each user's recent send times and allow at most k in the window.",["per-user deque of send times","evict times ≤ t − window","allow if fewer than k remain, then record t"],"Counting rejected notifications as sent: a busy user would then be blocked forever."]});

P({id:"ni56",tp:"eng",c:"mobile.push",t:"Quiet hours across time zones, with digests",d:"H",pr:1,
p:`Write <code>schedule(events, users)</code> deciding when each notification goes out. <code>users</code> maps a user to <code>{"tz": offset_hours, "quiet": (start, end)}</code> with local whole hours; the hour <code>end</code> isn't quiet any more (a range like (22, 7) wraps midnight; start == end means no quiet hours). Events are <code>(t, user, priority, text)</code> with t in UTC hours (floats; t can be past 24, i.e. later days). The user's local time is t + tz; its hour of day is <code>floor(local) % 24</code>. High-priority events are sent at t. Normal events are sent at t unless the local hour is within quiet hours; then they're held until the next time the local clock reaches <code>end:00</code>, and all held events of a user released at the same moment are combined into one digest: the text itself if it's the only one, else <code>"N updates"</code>. Return a list of <code>(send_t, user, text)</code> sorted by send_t, then user, then text, with send_t in UTC rounded to 2.`,
sig:"schedule(events, users)",
st:R`def schedule(events, users):
    pass`,
cons:["−12 ≤ tz ≤ 14, whole or half hours","0 ≤ start, end ≤ 23","0 ≤ t ≤ 10⁶, len(events) ≤ 10⁴"],
T:[["schedule([(12.0, 'ana', 'normal', 'Sale starts')], USERS)","[(12.0, 'ana', 'Sale starts')]"],["schedule([(22.5, 'ana', 'normal', 'Liked your photo')], USERS)","[(30.0, 'ana', 'Liked your photo')]"],["schedule([(22.5, 'ana', 'normal', 'A'), (23.0, 'ana', 'normal', 'B'), (1.0 + 24, 'ana', 'normal', 'C')], USERS)","[(30.0, 'ana', '3 updates')]"],["schedule([(22.5, 'ana', 'high', 'Login from new device')], USERS)","[(22.5, 'ana', 'Login from new device')]"],["schedule([(2.0, 'kai', 'normal', 'Order shipped')], USERS)","[(13.0, 'kai', 'Order shipped')]"],["schedule([(15.0, 'kai', 'normal', 'Reminder')], USERS)","[(15.0, 'kai', 'Reminder')]"],["schedule([(3.0, 'max', 'normal', 'Hi')], USERS)","[(3.0, 'max', 'Hi')]"]],
h:["quiet(hour): start <= hour < end if start < end, else hour >= start or hour < end.","Release time in local hours: the next multiple-of-24 day boundary plus end that's after local t.","Group held events by (user, release time) to build digests."],
setup:R`USERS = {"ana": {"tz": 1, "quiet": (22, 7)}, "kai": {"tz": -5, "quiet": (21, 8)}, "max": {"tz": 0, "quiet": (0, 0)}}`,
sol:R`import math

def _quiet(start, end, hour):
    if start == end:
        return False
    return start <= hour < end if start < end else (hour >= start or hour < end)

def schedule(events, users):
    out, groups = [], {}
    for t, user, prio, text in events:
        u = users[user]
        local = t + u["tz"]
        hour = math.floor(local) % 24
        start, end = u["quiet"]
        if prio == "high" or not _quiet(start, end, hour):
            out.append((round(t, 2), user, text))
            continue
        r = math.floor(local / 24) * 24 + end
        if r <= local:
            r += 24
        key = (user, round(float(r - u["tz"]), 2))
        groups.setdefault(key, []).append(text)
    for (user, when), texts in groups.items():
        out.append((when, user, texts[0] if len(texts) == 1 else str(len(texts)) + " updates"))
    return sorted(out)`,
why:`Ana's two late-evening notifications and the 2 a.m. one all wait for 07:00 her time and arrive as one "3 updates" digest at 06:00 UTC the next morning (t = 30), while a security alert goes through at once. Kai, five hours behind UTC, is in quiet hours at 02:00 UTC (21:00 local). Production systems store the user's IANA time zone rather than a fixed offset, so daylight-saving changes are handled.`,
w:["Check quiet hours against the server's clock.","Convert to local time, hold quiet-hour notifications until the local end hour, and group them into digests.",["local = t + tz; hour = floor(local) % 24","high or not quiet: send at t","else release at the next local end:00, converted back to UTC","group by (user, release) and summarise"],"Checking quiet hours in UTC: users in other time zones get woken at night."]});

PX("en46",{cons:["now_hour in 0–23","quiet hours are whole hours; s == e means none","≤ 10⁴ notifications"]});
PX("zf39",{cons:["queue is oldest first","ids are unique","max_visible ≥ 0"]});
}
