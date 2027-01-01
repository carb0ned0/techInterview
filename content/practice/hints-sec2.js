// Security: each lesson's exercise (fill the blanks / fix the bugs) and new ladder problems so every lesson has an
// understand → use → think-it-through set. The hints are in content/hints/.
{
P({id:"xh42",tp:"eng",c:"sec.firewall",t:"First-match firewall rules (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Rules are <code>(action, cidr, port)</code> where port may be <code>"*"</code> for any port. <code>decide(rules, ip, port)</code> returns the action of the first rule whose network contains the address and whose port matches, or <code>"deny"</code> if none does. <code>open_to_world(rules)</code> returns the sorted ports (ignoring <code>"*"</code>) that some allow rule opens to <code>0.0.0.0/0</code>. Fill the blanks.`,
sig:"decide(rules, ip, port) / open_to_world(rules)",
st:R`import ipaddress

def decide(rules, ip, port):
    addr = ipaddress.ip_address(ip)
    for action, cidr, p in rules:
        if addr ___ ipaddress.ip_network(cidr) and (p == ___ or p == port):
            return action
    return ___

def open_to_world(rules):
    return sorted({p for a, c, p in rules if a == "allow" and c == ___ and p != "*"})`,
setup:R`RULES = [("allow", "0.0.0.0/0", 443), ("allow", "10.0.0.0/8", 22), ("deny", "10.9.0.0/16", "*"),
         ("allow", "10.0.0.0/8", "*"), ("allow", "0.0.0.0/0", 80)]`,
T:[["[decide(RULES, '8.8.8.8', 443), decide(RULES, '8.8.8.8', 22), decide(RULES, '8.8.8.8', 80)]","['allow', 'deny', 'allow']"],["[decide(RULES, '10.9.1.1', 22), decide(RULES, '10.9.1.1', 5432), decide(RULES, '10.1.1.1', 5432)]","['allow', 'deny', 'allow']"],["decide([], '1.2.3.4', 1)","'deny'"],["open_to_world(RULES)","[80, 443]"],["open_to_world([('allow', '0.0.0.0/0', '*'), ('deny', '0.0.0.0/0', 22)])","[]"]],
h:["Membership of an address in a network uses Python's membership operator.","The wildcard port is a string.","The default when nothing matches is to deny; the whole IPv4 internet is 0.0.0.0/0."],
sol:R`import ipaddress

def decide(rules, ip, port):
    addr = ipaddress.ip_address(ip)
    for action, cidr, p in rules:
        if addr in ipaddress.ip_network(cidr) and (p == "*" or p == port):
            return action
    return "deny"

def open_to_world(rules):
    return sorted({p for a, c, p in rules if a == "allow" and c == "0.0.0.0/0" and p != "*"})`,
why:`This is how iptables chains, network ACLs and most hardware firewalls evaluate traffic. The tests show order mattering: SSH from 10.9.x is allowed by an earlier rule before the deny for that subnet is reached.`,
w:["Allow traffic unless a rule says otherwise.","Walk rules in order; first CIDR-and-port match wins; default deny; review world-open ports.",["addr in ip_network(cidr)","'*' matches any port","default 'deny'","allow + 0.0.0.0/0"],"Forgetting that rule order matters, so a broad early rule shadows a later specific one."]});

P({id:"xh43",tp:"eng",c:"sec.zerotrust",t:"Fix the access proxy's decision",d:"E",pr:1,kind:"bug",
p:`An identity-aware proxy decides each request. <code>decide(req, policy)</code>: <code>policy</code> maps app → allowed groups. Return <code>"deny"</code> if the app isn't in the policy, the user shares no group with the app's groups, or the device isn't managed; <code>"step_up"</code> if the last MFA was more than 60 minutes ago; otherwise <code>"allow"</code>. Network location must play no part. There are three bugs.`,
sig:"decide(req, policy)",
st:R`def decide(req, policy):
    if req["ip"].startswith("10."):
        return "allow"
    groups = policy.get(req["app"], req["groups"])
    if not set(groups) & set(req["groups"]) or not req["managed"]:
        return "deny"
    if req["mfa_age_min"] < 60:
        return "step_up"
    return "allow"`,
setup:R`POLICY = {"payroll": ["finance"], "wiki": ["staff", "finance"]}
def r(app="wiki", groups=("staff",), managed=True, mfa=10, ip="203.0.113.9"):
    return {"app": app, "groups": list(groups), "managed": managed, "mfa_age_min": mfa, "ip": ip}`,
T:[["[decide(r(), POLICY), decide(r(mfa=61), POLICY), decide(r(mfa=60), POLICY)]","['allow', 'step_up', 'allow']"],["[decide(r(app='payroll'), POLICY), decide(r(app='payroll', groups=['finance']), POLICY)]","['deny', 'allow']"],["[decide(r(managed=False), POLICY), decide(r(app='admin'), POLICY)]","['deny', 'deny']"],["[decide(r(ip='10.0.0.5', app='payroll'), POLICY), decide(r(ip='10.0.0.5', managed=False), POLICY), decide(r(ip='10.0.0.5', mfa=500), POLICY)]","['deny', 'deny', 'step_up']"]],
h:["Should an internal IP address grant anything?","What groups does an unknown app allow?","Which MFA ages should trigger step-up?"],
sol:R`def decide(req, policy):
    if req["app"] not in policy:
        return "deny"
    groups = policy[req["app"]]
    if not set(groups) & set(req["groups"]) or not req["managed"]:
        return "deny"
    if req["mfa_age_min"] > 60:
        return "step_up"
    return "allow"`,
why:`Each bug is a way zero-trust rollouts go wrong in practice: a leftover 'trusted network' shortcut, a permissive default for unlisted apps, and an inverted freshness check.`,
w:["Trust the office network and check identity elsewhere.","Ignore location; deny unknown apps, wrong groups and unmanaged devices; step up stale MFA.",["no IP-based trust","unknown app → deny","group overlap + managed device","mfa_age > 60 → step_up"],"Keeping 'internal network' exceptions that let any compromised host skip the checks."]});

P({id:"xh44",tp:"eng",c:"sec.supply",t:"Check pinned dependencies (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>v(s)</code> turns <code>"1.10.2"</code> into a tuple of ints. <code>vulnerable(version, introduced, fixed)</code> is True when introduced ≤ version &lt; fixed. <code>hash_ok(data, expected_hex)</code> compares the SHA-256 of the downloaded bytes with the lockfile's hash. <code>findings(lock, advisories, downloads)</code> returns sorted <code>(package, reason)</code> pairs: <code>"vulnerable"</code> for each locked package in an advisory's range and <code>"hash mismatch"</code> when a downloaded file doesn't match. Fill the blanks.`,
sig:"v(s) / vulnerable(version, introduced, fixed) / hash_ok(data, expected_hex) / findings(lock, advisories, downloads)",
st:R`import hashlib

def v(s):
    return tuple(___(x) for x in s.split("."))

def vulnerable(version, introduced, fixed):
    return v(introduced) ___ v(version) < v(fixed)

def hash_ok(data, expected_hex):
    return hashlib.___(data).hexdigest() == expected_hex

def findings(lock, advisories, downloads):
    out = set()
    for pkg, (ver, digest) in lock.items():
        if any(p == pkg and vulnerable(ver, a, b) for p, a, b in advisories):
            out.add((pkg, "vulnerable"))
        if pkg in downloads and ___ hash_ok(downloads[pkg], digest):
            out.add((pkg, "hash mismatch"))
    return sorted(out)`,
setup:R`import hashlib
H = lambda b: hashlib.sha256(b).hexdigest()
LOCK = {"web": ("2.3.1", H(b"web-2.3.1")), "yaml": ("5.3.0", H(b"yaml-5.3.0")), "util": ("1.10.0", H(b"util-1.10.0"))}
ADV = [("yaml", "5.1.0", "5.4.0"), ("util", "1.2.0", "1.9.0"), ("web", "2.3.1", "2.3.2")]
DL = {"web": b"web-2.3.1", "yaml": b"yaml-5.3.0", "util": b"util-1.10.0 tampered"}`,
T:[["[v('1.10.2'), v('1.10.0') > v('1.9.9')]","[(1, 10, 2), True]"],["[vulnerable('5.3.0', '5.1.0', '5.4.0'), vulnerable('5.4.0', '5.1.0', '5.4.0'), vulnerable('5.1.0', '5.1.0', '5.4.0'), vulnerable('1.10.0', '1.2.0', '1.9.0')]","[True, False, True, False]"],["[hash_ok(b'abc', H(b'abc')), hash_ok(b'abd', H(b'abc'))]","[True, False]"],["findings(LOCK, ADV, DL)","[('util', 'hash mismatch'), ('web', 'vulnerable'), ('yaml', 'vulnerable')]"],["findings(LOCK, [], {})","[]"]],
h:["Version parts are integers.","The introduced version is inclusive.","Lockfiles use SHA-256; flag when the hash is not OK."],
sol:R`import hashlib

def v(s):
    return tuple(int(x) for x in s.split("."))

def vulnerable(version, introduced, fixed):
    return v(introduced) <= v(version) < v(fixed)

def hash_ok(data, expected_hex):
    return hashlib.sha256(data).hexdigest() == expected_hex

def findings(lock, advisories, downloads):
    out = set()
    for pkg, (ver, digest) in lock.items():
        if any(p == pkg and vulnerable(ver, a, b) for p, a, b in advisories):
            out.add((pkg, "vulnerable"))
        if pkg in downloads and not hash_ok(downloads[pkg], digest):
            out.add((pkg, "hash mismatch"))
    return sorted(out)`,
why:`This is what pip-audit plus pip --require-hashes do together: known-vulnerable versions are flagged, and any file that differs from the reviewed one is refused, whichever mirror served it.`,
w:["Compare version strings and trust whatever the registry sends.","Numeric version tuples, half-open advisory ranges, SHA-256 hash pinning.",["int parts","introduced ≤ v < fixed","hashlib.sha256","flag when not hash_ok"],"Comparing versions as strings, so 1.10.0 looks older than 1.9.0."]});

P({id:"xh45",tp:"eng",c:"sec.threatmodel",t:"Attack trees and STRIDE prompts (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>cost(node)</code> evaluates an attack tree: <code>("leaf", name, cost)</code>, <code>("or", name, children)</code> (the attacker picks the cheapest child) and <code>("and", name, children)</code> (the attacker needs all children). <code>prompts(elements)</code> takes <code>(name, kind)</code> pairs and returns how many STRIDE threats apply in total, using <code>EXPOSED</code>. <code>crossing(flows, zone)</code> returns the sorted flows <code>(src, dst)</code> whose endpoints are in different zones. Fill the blanks.`,
sig:"cost(node) / prompts(elements) / crossing(flows, zone)",
st:R`EXPOSED = {"entity": "SR", "process": "STRIDE", "store": "TRID", "flow": "TID"}

def cost(node):
    if node[0] == "leaf":
        return node[___]
    costs = [cost(c) for c in node[2]]
    return ___(costs) if node[0] == "or" else ___(costs)

def prompts(elements):
    return sum(len(EXPOSED[kind]) for _, kind in elements)

def crossing(flows, zone):
    return sorted((a, b) for a, b in flows if zone[a] ___ zone[b])`,
setup:R`TREE = ("or", "read salaries", [("leaf", "bribe admin", 500),
        ("and", "via web app", [("leaf", "phish a manager", 60), ("leaf", "bypass MFA", 200)]),
        ("and", "via backups", [("leaf", "find public bucket", 30), ("leaf", "decrypt backup", 1000)])])
ZONE = {"browser": "internet", "api": "dmz", "db": "private", "worker": "private", "pay": "third-party"}`,
T:[["[cost(TREE), cost(('leaf', 'x', 7)), cost(('and', 'r', [('leaf', 'a', 1), ('leaf', 'b', 2)]))]","[260, 7, 3]"],["cost(('or', 'r', [('leaf', 'a', 9), ('or', 's', [('leaf', 'b', 4), ('leaf', 'c', 6)])]))","4"],["prompts([('user', 'entity'), ('api', 'process'), ('db', 'store'), ('user->api', 'flow')])","15"],["crossing([('browser', 'api'), ('api', 'db'), ('worker', 'db'), ('api', 'pay')], ZONE)","[('api', 'db'), ('api', 'pay'), ('browser', 'api')]"]],
h:["A leaf's cost is its third field.","OR takes the cheapest child; AND needs all of them.","A flow crosses a boundary when the zones differ."],
sol:R`EXPOSED = {"entity": "SR", "process": "STRIDE", "store": "TRID", "flow": "TID"}

def cost(node):
    if node[0] == "leaf":
        return node[2]
    costs = [cost(c) for c in node[2]]
    return min(costs) if node[0] == "or" else sum(costs)

def prompts(elements):
    return sum(len(EXPOSED[kind]) for _, kind in elements)

def crossing(flows, zone):
    return sorted((a, b) for a, b in flows if zone[a] != zone[b])`,
why:`These three small calculations are the mechanical core of a threat-modelling session: enumerate threats per element, find the trust boundaries, and see which attack path is cheapest so defences go where they change the attacker's cost most.`,
w:["List threats from memory.","Compute attack-tree costs, count STRIDE prompts, find boundary-crossing flows.",["leaf cost = node[2]","OR → min, AND → sum","len(EXPOSED[kind])","zones differ → crossing"],"Summing an OR node's children, which overstates how hard the attack is."]});

P({id:"xh46",tp:"eng",c:"sec.secrets",t:"Fix the log redactor",d:"E",pr:1,kind:"bug",
p:`<code>redact(line)</code> must replace the value of every <code>key=value</code> pair whose key is <code>password</code>, <code>token</code>, <code>secret</code> or <code>api_key</code> (any letter case) with <code>[REDACTED]</code>; a value runs until <code>&amp;</code>, whitespace or the end. It must also replace everything after <code>Authorization:</code> (and one space) to the end of the line with <code>[REDACTED]</code>, whatever the scheme. There are three bugs.`,
sig:"redact(line)",
st:R`import re

PAIR = re.compile(r"\b(password|token|secret|api_key)=[^&\s]+")
AUTH = re.compile(r"(Authorization: )Basic .*")

def redact(line):
    line = PAIR.sub(r"\1=[REDACTED]", line, count=1)
    return AUTH.sub(r"\1[REDACTED]", line)`,
T:[["redact('user=ann password=hunter2 ok')","'user=ann password=[REDACTED] ok'"],["redact('GET /x?token=abc&api_key=def&page=2')","'GET /x?token=[REDACTED]&api_key=[REDACTED]&page=2'"],["redact('PASSWORD=Hunter2&Secret=s3')","'PASSWORD=[REDACTED]&Secret=[REDACTED]'"],["[redact('Authorization: Bearer abc.def.ghi'), redact('Authorization: Basic dXNlcjpwdw==')]","['Authorization: [REDACTED]', 'Authorization: [REDACTED]']"],["redact('nothing secret here, passwords=fine')","'nothing secret here, passwords=fine'"]],
h:["How many replacements does count=1 allow?","Are keys matched regardless of case?","Which schemes does the Authorization pattern cover?"],
sol:R`import re

PAIR = re.compile(r"\b(password|token|secret|api_key)=[^&\s]+", re.IGNORECASE)
AUTH = re.compile(r"(Authorization: ).*")

def redact(line):
    line = PAIR.sub(r"\1=[REDACTED]", line)
    return AUTH.sub(r"\1[REDACTED]", line)`,
why:`Redaction filters in logging pipelines are a last line of defence; real incidents (passwords in plaintext logs at large companies) usually trace back to a filter that missed a case like these.`,
w:["Hope nobody logs secrets.","Redact every sensitive key in any case and every Authorization header value.",["re.IGNORECASE","replace all occurrences","any auth scheme"],"Matching only the first occurrence on a line."]});

// ---------- new ladder problems ----------
P({id:"nh69",tp:"eng",c:"sec.firewall",t:"Audit security groups for risky exposure",d:"E",pr:1,
p:`Security group rules are dicts <code>{"group", "port", "source"}</code> where source is a CIDR string or another group's name. Write <code>audit(rules, sensitive)</code> returning sorted findings <code>(group, port, level)</code> for rules whose source is the whole internet (<code>0.0.0.0/0</code> or <code>::/0</code>): level <code>"critical"</code> if the port is in <code>sensitive</code> (a dict port → service name), <code>"review"</code> for any other port except 80 and 443, which are fine. Also write <code>exposed_services(rules, sensitive)</code> returning the sorted service names with a critical finding.`,
sig:"audit(rules, sensitive) / exposed_services(rules, sensitive)",st:R`def audit(rules, sensitive):
    pass

def exposed_services(rules, sensitive):
    pass`,
setup:R`SENSITIVE = {22: "ssh", 3389: "rdp", 5432: "postgres", 6379: "redis", 9200: "elasticsearch"}
RULES = [{"group": "web", "port": 443, "source": "0.0.0.0/0"}, {"group": "web", "port": 22, "source": "0.0.0.0/0"},
         {"group": "db", "port": 5432, "source": "app"}, {"group": "cache", "port": 6379, "source": "::/0"},
         {"group": "app", "port": 8080, "source": "0.0.0.0/0"}, {"group": "app", "port": 22, "source": "10.0.0.0/8"},
         {"group": "web", "port": 80, "source": "::/0"}]`,
T:[["audit(RULES, SENSITIVE)","[('app', 8080, 'review'), ('cache', 6379, 'critical'), ('web', 22, 'critical')]"],["exposed_services(RULES, SENSITIVE)","['redis', 'ssh']"],["audit([{'group': 'x', 'port': 443, 'source': '0.0.0.0/0'}], SENSITIVE)","[]"],["exposed_services([], SENSITIVE)","[]"]],
h:["Skip rules whose source isn't one of the two 'anywhere' CIDRs."],
sol:R`WORLD = {"0.0.0.0/0", "::/0"}

def audit(rules, sensitive):
    out = []
    for r in rules:
        if r["source"] not in WORLD or r["port"] in (80, 443):
            continue
        out.append((r["group"], r["port"], "critical" if r["port"] in sensitive else "review"))
    return sorted(out)

def exposed_services(rules, sensitive):
    return sorted({sensitive[p] for _, p, lv in audit(rules, sensitive) if lv == "critical"})`,
why:`Exposed databases and admin ports are behind a large share of cloud breaches, and tools like AWS Security Hub and ScoutSuite run exactly this kind of check. Remember IPv6: ::/0 is just as open.`,
w:["Assume nobody will find an unlisted port.","Flag internet-sourced rules: sensitive ports critical, others besides 80/443 for review.",["sources 0.0.0.0/0 and ::/0","skip 80 and 443","sensitive → critical","map ports to services"],"Checking only IPv4 rules and missing ::/0."]});

P({id:"nh70",tp:"eng",c:"sec.firewall",t:"Lateral movement through security groups",d:"H",pr:2,
p:`Hosts are <code>{name: group}</code>. Inbound rules are <code>(group, port, source)</code> where source is <code>"internet"</code> or a group name (any host in that group may connect). An attacker starts on the internet; once they reach any port on a host, assume they control it and can connect from it. Write <code>attack_paths(hosts, rules)</code> returning <code>{host: hops}</code> for every reachable host, where hops is the minimum number of hosts compromised along the way including itself (hosts reachable from the internet have 1). Then <code>choke_points(hosts, rules, target)</code>: the sorted list of single rules (as tuples) whose removal makes <code>target</code> unreachable. If <code>target</code> can't be reached even with all the rules, return an empty list.`,
sig:"attack_paths(hosts, rules) / choke_points(hosts, rules, target)",st:R`def attack_paths(hosts, rules):
    pass

def choke_points(hosts, rules, target):
    pass`,
setup:R`HOSTS = {"lb1": "lb", "app1": "app", "app2": "app", "db1": "db", "bastion": "admin", "ci": "build", "vault": "secrets"}
RULES = [("lb", 443, "internet"), ("app", 8080, "lb"), ("db", 5432, "app"), ("admin", 22, "internet"),
         ("app", 22, "admin"), ("db", 22, "admin"), ("secrets", 8200, "build"), ("build", 443, "secrets")]`,
cons:["Up to 2,000 hosts and 2,000 rules"],
T:[["attack_paths(HOSTS, RULES)","{'app1': 2, 'app2': 2, 'bastion': 1, 'db1': 2, 'lb1': 1}"],["choke_points(HOSTS, RULES, 'db1')","[]"],["choke_points(HOSTS, [r for r in RULES if r[0] != 'admin'], 'db1')","[('app', 8080, 'lb'), ('db', 5432, 'app'), ('lb', 443, 'internet')]"],["[attack_paths(HOSTS, []), attack_paths({}, RULES)]","[{}, {}]"],["choke_points(HOSTS, RULES, 'vault')","[]"]],
h:["BFS over groups: a group becomes reachable when a rule allows a source that's already reachable; hosts inherit their group's distance."],
sol:R`from collections import deque

def attack_paths(hosts, rules):
    groups = set(hosts.values())
    dist, q = {"internet": 0}, deque(["internet"])
    while q:
        s = q.popleft()
        for g, _, src in rules:
            if src == s and g in groups and g not in dist:
                dist[g] = dist[s] + 1
                q.append(g)
    return {h: dist[g] for h, g in sorted(hosts.items()) if g in dist}

def choke_points(hosts, rules, target):
    if target not in attack_paths(hosts, rules):
        return []
    return sorted(r for r in rules if target not in attack_paths(hosts, [x for x in rules if x != r]))`,
why:`Defenders think in lists of rules; attackers think in graphs. Computing reachability shows that the database is two steps from the internet through two different paths (the app tier and the bastion), so no single rule protects it. Graph-based tools such as BloodHound and cloud attack-path analysis do this at scale.`,
w:["Review each rule on its own.","Model rules as a group graph, BFS from the internet for minimum hops, and test rule removals for choke points.",["edge: source group → destination group","BFS from 'internet'","hosts inherit their group's distance","choke point = removal disconnects"],"Counting groups with no hosts as stepping stones, which invents paths that don't exist."]});

P({id:"nh71",tp:"eng",c:"sec.zerotrust",t:"Continuous access evaluation with just-in-time grants",d:"H",pr:2,
p:`Process an ordered event stream for one access proxy and return the decision for each <code>request</code> event. Events: <code>("mfa", t, user)</code> records a fresh MFA; <code>("grant", t, user, app, minutes)</code> gives just-in-time access to an app until t + minutes·60 (seconds); <code>("revoke", t, user)</code> removes all the user's grants; <code>("device", t, user, healthy)</code> sets device health (unknown devices are unhealthy); <code>("request", t, user, app, country)</code>. For a request: <code>"deny"</code> if the device isn't healthy or there's no unexpired grant for the app (a grant expires at exactly its end time); otherwise <code>"step_up"</code> if there's been no MFA in the last 3600 seconds, or the country differs from the user's previous allowed request's country; otherwise <code>"allow"</code>. Only <code>"allow"</code> updates the user's last country. Write <code>evaluate(events)</code> returning the list of decisions. An MFA exactly 3600 seconds ago still counts.`,
sig:"evaluate(events)",st:R`def evaluate(events):
    pass`,
setup:R`EV = [("device", 0, "ann", True), ("mfa", 0, "ann"), ("request", 10, "ann", "wiki", "NO"),
      ("grant", 20, "ann", "wiki", 30), ("request", 30, "ann", "wiki", "NO"), ("request", 40, "ann", "wiki", "BR"),
      ("mfa", 50, "ann"), ("request", 60, "ann", "wiki", "NO"), ("request", 3700, "ann", "wiki", "NO"),
      ("request", 1820, "ann", "wiki", "NO"), ("revoke", 1900, "ann"), ("request", 1910, "ann", "wiki", "NO"),
      ("request", 70, "bo", "wiki", "NO"), ("grant", 80, "bo", "wiki", 10), ("request", 90, "bo", "wiki", "NO"),
      ("device", 95, "bo", True), ("request", 100, "bo", "wiki", "NO")]`,
cons:["Process events in list order; timestamps are not guaranteed to be sorted"],
T:[["evaluate(EV)","['deny', 'allow', 'step_up', 'allow', 'deny', 'deny', 'deny', 'deny', 'deny', 'step_up']"],["evaluate([])","[]"],["evaluate([('device', 0, 'x', True), ('grant', 0, 'x', 'a', 1), ('request', 59, 'x', 'a', 'US'), ('request', 60, 'x', 'a', 'US')])","['step_up', 'deny']"],["evaluate([('device', 0, 'x', True), ('mfa', 0, 'x'), ('grant', 0, 'x', 'a', 5), ('request', 1, 'x', 'a', 'US'), ('device', 2, 'x', False), ('request', 3, 'x', 'a', 'US')])","['allow', 'deny']"]],
h:["Keep per-user state: device health, last MFA time, grants {app: end time}, last allowed country."],
sol:R`def evaluate(events):
    healthy, mfa_at, grants, country, out = {}, {}, {}, {}, []
    for ev in events:
        kind, t, user = ev[0], ev[1], ev[2]
        if kind == "mfa":
            mfa_at[user] = t
        elif kind == "grant":
            grants.setdefault(user, {})[ev[3]] = t + ev[4] * 60
        elif kind == "revoke":
            grants.pop(user, None)
        elif kind == "device":
            healthy[user] = ev[3]
        elif kind == "request":
            app, c = ev[3], ev[4]
            end = grants.get(user, {}).get(app)
            if not healthy.get(user, False) or end is None or t >= end:
                out.append("deny")
            elif user not in mfa_at or t - mfa_at[user] > 3600 or (user in country and country[user] != c):
                out.append("step_up")
            else:
                out.append("allow")
                country[user] = c
    return out`,
why:`Continuous access evaluation is what separates real zero trust from a VPN with extra steps: a revoked grant, an unhealthy device or a strange location changes the very next decision. Just-in-time grants also mean standing admin access disappears by default.`,
w:["Check access once at login and trust the session.","Keep per-user signals and re-evaluate each request: health and unexpired grant, then MFA freshness and location.",["grants expire at t + minutes·60","revoke clears immediately","unknown device = unhealthy","only allow updates last country"],"Letting a step-up or deny update the remembered country, which lets an attacker 'train' the location check."]});

P({id:"nh72",tp:"eng",c:"sec.supply",t:"Lint a requirements file for pinning and hashes",d:"E",pr:1,
p:`Write <code>lint(text)</code> for a pip requirements file. Ignore blank lines and lines starting with <code>#</code>. For each requirement line report problems as <code>(line_number, package, problem)</code> in order: <code>"not pinned"</code> unless the requirement uses exactly <code>==</code> with a version; <code>"no hash"</code> unless the line contains <code>--hash=sha256:</code> followed by 64 hex characters; <code>"direct url"</code> if the line contains <code>://</code> (package name is then the text before <code>@</code>, stripped). The package name is the part before any of <code>=&lt;&gt;!~@ ;[</code>, lowercased. A line can have several problems (in the order listed).`,
sig:"lint(text)",st:R`def lint(text):
    pass`,
setup:R`GOOD = "a" * 64
REQ = "\n".join(["# pinned deps", "Requests==2.32.3 --hash=sha256:" + GOOD, "flask>=2.0", "",
                 "numpy==1.26.4", "mylib @ https://example.com/mylib-1.0.tar.gz", "pyyaml~=6.0 --hash=sha256:abc",
                 "Django==5.0.1 --hash=sha256:" + GOOD.upper()])`,
T:[["lint(REQ)","[(3, 'flask', 'not pinned'), (3, 'flask', 'no hash'), (5, 'numpy', 'no hash'), (6, 'mylib', 'not pinned'), (6, 'mylib', 'no hash'), (6, 'mylib', 'direct url'), (7, 'pyyaml', 'not pinned'), (7, 'pyyaml', 'no hash')]"],["lint('')","[]"],["lint('x==1.0 --hash=sha256:' + 'f' * 64)","[]"],["lint('x===1.0')","[(1, 'x', 'not pinned'), (1, 'x', 'no hash')]"]],
h:["A regex like ^[A-Za-z0-9._-]+==[0-9A-Za-z.+!-]+ checks exact pinning; another checks the hash."],
sol:R`import re

NAME = re.compile(r"[^=<>!~@ ;\[]+")
PINNED = re.compile(r"^[^=<>!~@ ;\[]+ *(\[[^\]]*\])? *== *[^=\s]")      # requests[socks] == 2.32.3
HASH = re.compile(r"--hash=sha256:[0-9a-fA-F]{64}\b")

def lint(text):
    out = []
    for i, raw in enumerate(text.splitlines(), 1):
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        name = NAME.match(line).group(0).strip().lower()
        if not PINNED.match(line):
            out.append((i, name, "not pinned"))
        if not HASH.search(line):
            out.append((i, name, "no hash"))
        if "://" in line:
            out.append((i, name, "direct url"))
    return out`,
why:`A CI check like this enforces what pip install --require-hashes needs and stops drive-by changes (a loosened version range, a dependency fetched from a personal URL) from slipping through review.`,
w:["Trust whatever versions resolve today.","Parse each requirement: exact == pin, a 64-hex SHA-256 hash, no direct URLs.",["skip comments and blanks","== but not ===","--hash=sha256: + 64 hex","flag ://"],"Accepting ~= or >= as 'pinned'; they allow new, unreviewed releases."]});

P({id:"nh73",tp:"eng",c:"sec.supply",t:"Transitive vulnerabilities and dependency confusion",d:"H",pr:2,
p:`<code>graph</code> maps <code>"name==version"</code> to the list of its dependencies in the same form; <code>root</code> is the application's node. Advisories are <code>(name, introduced, fixed, id)</code> with introduced ≤ v &lt; fixed (numeric dotted versions). Write <code>vuln_paths(graph, root, advisories)</code> returning, sorted by advisory id then path, <code>(id, path)</code> where path is the shortest dependency chain (as a list of node strings from root to the vulnerable node; ties broken by visiting dependencies in listed order) for every reachable vulnerable node. Then <code>confusable(internal, public)</code>: <code>internal</code> maps internal package names to their version, <code>public</code> maps names on the public registry to their available versions; return the sorted internal names that exist publicly with a version higher than the internal one (a resolver preferring the highest version would pick the attacker's). A node that isn't a key of <code>graph</code> has no dependencies.`,
sig:"vuln_paths(graph, root, advisories) / confusable(internal, public)",st:R`def vuln_paths(graph, root, advisories):
    pass

def confusable(internal, public):
    pass`,
setup:R`G = {"app==1.0": ["web==2.1.0", "auth-utils==0.3.0"], "web==2.1.0": ["template==3.0.1", "yaml==5.3.0"],
     "template==3.0.1": ["markup==2.0.0"], "auth-utils==0.3.0": ["jwt==1.7.1", "yaml==5.3.0"],
     "yaml==5.3.0": [], "markup==2.0.0": [], "jwt==1.7.1": [], "unused==1.0.0": ["yaml==5.3.0"]}
ADV = [("yaml", "5.1.0", "5.4.0", "ADV-3"), ("jwt", "1.5.0", "2.4.0", "ADV-1"), ("markup", "2.1.0", "2.2.0", "ADV-2"),
       ("unused", "0.1.0", "9.0.0", "ADV-9")]
INTERNAL = {"auth-utils": "0.3.0", "billing-core": "2.0.0", "ui-kit": "1.4.0"}
PUBLIC = {"auth-utils": ["0.1.0", "99.0.0"], "ui-kit": ["1.2.0"], "requests": ["2.32.3"], "billing-core": ["2.0.0"]}`,
cons:["Up to 10⁴ nodes; the graph may contain cycles"],
T:[["vuln_paths(G, 'app==1.0', ADV)","[('ADV-1', ['app==1.0', 'auth-utils==0.3.0', 'jwt==1.7.1']), ('ADV-3', ['app==1.0', 'web==2.1.0', 'yaml==5.3.0'])]"],["vuln_paths({'a==1.0': ['b==1.0'], 'b==1.0': ['a==1.0']}, 'a==1.0', [('b', '0.5', '2.0', 'X')])","[('X', ['a==1.0', 'b==1.0'])]"],["vuln_paths(G, 'app==1.0', [])","[]"],["confusable(INTERNAL, PUBLIC)","['auth-utils']"],["confusable({'x': '1.10.0'}, {'x': ['1.9.0', '1.10.0']})","[]"]],
h:["BFS from root records each node's parent the first time it's seen; rebuild paths from parents."],
sol:R`from collections import deque

def _v(s):
    return tuple(int(x) for x in s.split("."))

def vuln_paths(graph, root, advisories):
    parent, q = {root: None}, deque([root])
    while q:
        n = q.popleft()
        for d in graph.get(n, []):
            if d not in parent:
                parent[d] = n
                q.append(d)
    out = []
    for node in parent:
        name, ver = node.split("==")
        for p, intro, fixed, adv in advisories:
            if p == name and _v(intro) <= _v(ver) < _v(fixed):
                path, x = [], node
                while x is not None:
                    path.append(x)
                    x = parent[x]
                out.append((adv, path[::-1]))
    return sorted(out)

def confusable(internal, public):
    return sorted(n for n, ver in internal.items()
                  if public.get(n) and max(_v(x) for x in public[n]) > _v(ver))`,
why:`When an advisory lands, the questions are 'are we affected?' and 'through what?'. Graph search over the resolved dependency tree answers both, and the same inventory reveals internal names an attacker could register publicly, the trick behind the 2021 dependency-confusion research that hit dozens of large companies.`,
w:["Check only direct dependencies.","BFS the dependency graph for shortest paths to vulnerable nodes; compare internal names against public versions.",["BFS with parent map","skip visited nodes (cycles)","introduced ≤ v < fixed","public max version > internal"],"Doing DFS and reporting a long path, which points to the wrong direct dependency to upgrade."]});

P({id:"nh74",tp:"eng",c:"sec.threatmodel",t:"Find trust-boundary crossings and their checks",d:"E",pr:1,
p:`Each component has a trust level: <code>levels = {name: int}</code> (higher = more trusted). Flows are <code>(src, dst, data)</code>. Write <code>boundary_report(levels, flows)</code> returning sorted tuples <code>(src, dst, checks)</code> for flows between different levels, where checks is a tuple: flows from lower to higher trust need <code>("authenticate", "validate", "authorise")</code>; flows from higher to lower trust need <code>("minimise", "encrypt")</code>; and flows whose data is in the set <code>{"credentials", "personal"}</code> also get <code>"audit"</code> appended. Then <code>untrusted_inputs(levels, flows, target)</code>: the sorted sources that send data into <code>target</code> from a lower trust level.`,
sig:"boundary_report(levels, flows) / untrusted_inputs(levels, flows, target)",st:R`def boundary_report(levels, flows):
    pass

def untrusted_inputs(levels, flows, target):
    pass`,
setup:R`LV = {"browser": 0, "partner": 1, "api": 2, "worker": 2, "db": 3}
FLOWS = [("browser", "api", "credentials"), ("api", "db", "personal"), ("api", "worker", "jobs"),
         ("partner", "api", "orders"), ("db", "api", "personal"), ("api", "browser", "pages")]`,
T:[["boundary_report(LV, FLOWS)","[('api', 'browser', ('minimise', 'encrypt')), ('api', 'db', ('authenticate', 'validate', 'authorise', 'audit')), ('browser', 'api', ('authenticate', 'validate', 'authorise', 'audit')), ('db', 'api', ('minimise', 'encrypt', 'audit')), ('partner', 'api', ('authenticate', 'validate', 'authorise'))]"],["[untrusted_inputs(LV, FLOWS, 'api'), untrusted_inputs(LV, FLOWS, 'db'), untrusted_inputs(LV, FLOWS, 'browser')]","[['browser', 'partner'], ['api'], []]"],["boundary_report(LV, [('api', 'worker', 'jobs')])","[]"]],
h:["Compare levels[src] with levels[dst]; build the checks tuple and append 'audit' for sensitive data."],
sol:R`SENSITIVE = {"credentials", "personal"}

def boundary_report(levels, flows):
    out = []
    for s, d, data in flows:
        if levels[s] == levels[d]:
            continue
        checks = ("authenticate", "validate", "authorise") if levels[s] < levels[d] else ("minimise", "encrypt")
        if data in SENSITIVE:
            checks += ("audit",)
        out.append((s, d, checks))
    return sorted(out)

def untrusted_inputs(levels, flows, target):
    return sorted({s for s, d, _ in flows if d == target and levels[s] < levels[d]})`,
why:`Marking trust boundaries is the step that turns a plain architecture diagram into a threat model: it shows exactly where input validation, authentication and data minimisation must happen.`,
w:["Validate input wherever someone remembers to.","Compare trust levels per flow; up needs authenticate/validate/authorise, down needs minimise/encrypt; audit sensitive data.",["skip equal levels","direction decides the checks","sensitive data → audit","untrusted inputs = lower-level sources"],"Ignoring flows from more trusted to less trusted components, where data leaks happen."]});

P({id:"nh75",tp:"eng",c:"sec.threatmodel",t:"Spend a security budget on an attack tree",d:"H",pr:2,
p:`An attack tree has leaves <code>("leaf", name, cost)</code> and <code>("or"/"and", name, children)</code>. Defences are <code>(name, price, {leaf_name: extra_cost})</code>: buying one adds its extra cost to those leaves (several defences add up). Write <code>attack_cost(tree, defences, bought)</code> returning the attacker's cheapest cost when the defences named in <code>bought</code> are in place. Then <code>best_plan(tree, defences, budget)</code> returning <code>(attack_cost, sorted_names)</code> for the subset of defences with total price ≤ budget that maximises the attacker's cheapest cost; ties go to the cheaper total price, then the alphabetically smaller sorted list of names.`,
sig:"attack_cost(tree, defences, bought) / best_plan(tree, defences, budget)",st:R`def attack_cost(tree, defences, bought):
    pass

def best_plan(tree, defences, budget):
    pass`,
setup:R`TREE = ("or", "steal customer data", [
    ("and", "via admin panel", [("leaf", "find panel", 10), ("leaf", "phish admin", 50)]),
    ("leaf", "sql injection", 80),
    ("and", "via backups", [("leaf", "find bucket", 20), ("leaf", "decrypt", 400)])])
DEF = [("mfa", 30, {"phish admin": 500}), ("vpn-only panel", 20, {"find panel": 200}),
       ("param queries", 40, {"sql injection": 1000}), ("bucket policy", 10, {"find bucket": 300}),
       ("waf", 25, {"sql injection": 100})]`,
cons:["At most 15 defences"],
T:[["[attack_cost(TREE, DEF, []), attack_cost(TREE, DEF, ['mfa']), attack_cost(TREE, DEF, ['mfa', 'waf'])]","[60, 80, 180]"],["best_plan(TREE, DEF, 0)","(60, [])"],["best_plan(TREE, DEF, 50)","(180, ['vpn-only panel', 'waf'])"],["best_plan(TREE, DEF, 60)","(260, ['param queries', 'vpn-only panel'])"],["best_plan(TREE, DEF, 1000)","(720, ['bucket policy', 'mfa', 'param queries', 'vpn-only panel'])"]],
h:["Compute the extra cost per leaf from the bought defences, evaluate the tree, and try every subset with itertools.combinations."],
sol:R`from itertools import combinations

def attack_cost(tree, defences, bought):
    bought = set(bought)
    extra = {}
    for n, _, adds in defences:
        if n in bought:
            for leaf, c in adds.items():
                extra[leaf] = extra.get(leaf, 0) + c
    def ev(node):
        if node[0] == "leaf":
            return node[2] + extra.get(node[1], 0)
        costs = [ev(c) for c in node[2]]
        return min(costs) if node[0] == "or" else sum(costs)
    return ev(tree)

def best_plan(tree, defences, budget):
    best = None
    for k in range(len(defences) + 1):
        for combo in combinations(defences, k):
            price = sum(d[1] for d in combo)
            if price > budget:
                continue
            names = sorted(d[0] for d in combo)
            cost = attack_cost(tree, defences, names)
            key = (-cost, price, names)
            if best is None or key < best:
                best = key
    return -best[0], best[2]`,
why:`This makes a key threat-modelling insight concrete: defences on paths the attacker wouldn't take are wasted, and the best plan blocks the cheapest paths in turn. With a 50 budget, cheap controls on two weak paths beat one expensive control on a single path.`,
w:["Buy the most expensive control first.","Evaluate the tree with each defence subset's extra costs and pick the subset that maximises the cheapest attack within budget.",["extra cost per leaf","or → min, and → sum","all subsets within budget","ties: cheaper, then names"],"Adding defence costs to the attacker's total directly instead of to the specific leaves they protect."]});

P({id:"nh76",tp:"eng",c:"sec.secrets",t:"Redact secrets from structured logs",d:"E",pr:1,
p:`Write <code>redact(obj, keys=("password", "token", "secret", "authorization", "api_key"))</code> for JSON-like data (dicts, lists, strings, numbers, None). Return a new structure where every dict value whose key contains one of the words (case-insensitive) is replaced by <code>"[REDACTED]"</code>, recursing into nested dicts and lists; other values are copied unchanged. Don't modify the input. Then <code>leaks(obj, keys=...)</code>: the sorted list of dotted paths (list indexes as numbers, e.g. <code>"users.0.password"</code>) that were redacted.`,
sig:"redact(obj, keys=...) / leaks(obj, keys=...)",st:R`def redact(obj, keys=("password", "token", "secret", "authorization", "api_key")):
    pass

def leaks(obj, keys=("password", "token", "secret", "authorization", "api_key")):
    pass`,
setup:R`EVENT = {"user": "ann", "Password": "hunter2", "headers": {"Authorization": "Bearer abc", "accept": "json"},
         "users": [{"name": "bo", "refresh_token": "r1"}, {"name": "cy"}], "count": 2, "meta": None}`,
T:[["redact(EVENT)","{'user': 'ann', 'Password': '[REDACTED]', 'headers': {'Authorization': '[REDACTED]', 'accept': 'json'}, 'users': [{'name': 'bo', 'refresh_token': '[REDACTED]'}, {'name': 'cy'}], 'count': 2, 'meta': None}"],["(redact(EVENT), EVENT['Password'])[1]","'hunter2'"],["leaks(EVENT)","['Password', 'headers.Authorization', 'users.0.refresh_token']"],["[redact([1, 'x', None]), leaks({'a': {'b': 1}}), redact({'note': 'secret plans'})]","[[1, 'x', None], [], {'note': 'secret plans'}]"]],
h:["Recurse: dicts map keys to either the marker or the redacted value; lists map items; anything else is returned as is."],
sol:R`DEFAULT = ("password", "token", "secret", "authorization", "api_key")

def _sensitive(k, keys):
    return any(w in str(k).lower() for w in keys)

def redact(obj, keys=DEFAULT):
    if isinstance(obj, dict):
        return {k: ("[REDACTED]" if _sensitive(k, keys) else redact(v, keys)) for k, v in obj.items()}
    if isinstance(obj, list):
        return [redact(x, keys) for x in obj]
    return obj

def leaks(obj, keys=DEFAULT):
    out = []
    def walk(o, path):
        if isinstance(o, dict):
            for k, v in o.items():
                if _sensitive(k, keys):
                    out.append(".".join(path + [str(k)]))
                else:
                    walk(v, path + [str(k)])
        elif isinstance(o, list):
            for i, x in enumerate(o):
                walk(x, path + [str(i)])
    walk(obj, [])
    return sorted(out)`,
why:`Logging libraries such as structlog and many observability agents ship processors exactly like this. Redacting by field name before serialisation catches nested headers and token fields that text-based filters miss.`,
w:["Log the whole request object and clean up later.","Walk dicts and lists recursively, blanking values under sensitive key names, without mutating the input.",["case-insensitive key match","recurse into dicts and lists","return new structures","collect dotted paths"],"Mutating the original object, which breaks the request handler that still needs the real values."]});

P({id:"nh77",tp:"eng",c:"sec.secrets",t:"Secrets that live on in git history",d:"H",pr:2,
p:`Commits are <code>(id, {path: content_or_None})</code> in order; a None value deletes the file, other values replace the file's whole content. A secret is a token (run of <code>[A-Za-z0-9+/=_-]</code>) of length ≥ 20 with Shannon entropy ≥ 4.0 bits per character. Write <code>history_secrets(commits)</code> returning sorted tuples <code>(secret, first_commit, path, status)</code> for every secret that ever appeared, where first_commit and path are where it first appeared, and status is <code>"in HEAD"</code> if the final tree still contains it in any file, else <code>"history only"</code>. Then <code>must_rotate(commits, revoked)</code>: sorted secrets that ever appeared and aren't in the <code>revoked</code> set, because deleting a file doesn't un-leak it.`,
sig:"history_secrets(commits) / must_rotate(commits, revoked)",st:R`def history_secrets(commits):
    pass

def must_rotate(commits, revoked):
    pass`,
setup:R`K1 = "key_9fQ2xLmA7vR4tZp1Kc8WnE3y"
K2 = "tok_A1b2C3d4E5f6G7h8I9j0KlMnOpQrStUv"
COMMITS = [("c1", {"app.py": "print('hello')", "README.md": "aaaaaaaaaaaaaaaaaaaaaaaaaaaa"}),
           ("c2", {"config.py": "API = '" + K1 + "'"}),
           ("c3", {"config.py": "API = os.environ['API']", "deploy.sh": "token: " + K2}),
           ("c4", {"deploy.sh": None, "notes.txt": "old key " + K1}),
           ("c5", {"app.py": "print('bye')"})]`,
cons:["Up to 10⁴ commits; file contents up to 10 KB"],
T:[["history_secrets(COMMITS)","[('key_9fQ2xLmA7vR4tZp1Kc8WnE3y', 'c2', 'config.py', 'in HEAD'), ('tok_A1b2C3d4E5f6G7h8I9j0KlMnOpQrStUv', 'c3', 'deploy.sh', 'history only')]"],["must_rotate(COMMITS, {K1})","['tok_A1b2C3d4E5f6G7h8I9j0KlMnOpQrStUv']"],["[history_secrets([]), must_rotate(COMMITS[:1], set())]","[[], []]"],["[s[3] for s in history_secrets(COMMITS[:3])]","['history only', 'in HEAD']"]],
h:["Replay commits into a dict for the current tree; scan each changed file's new content; at the end scan the final tree."],
sol:R`import math
import re
from collections import Counter

TOKEN = re.compile(r"[A-Za-z0-9+/=_-]{20,}")

def _entropy(s):
    n = len(s)
    return -sum(c / n * math.log2(c / n) for c in Counter(s).values())

def _secrets(text):
    return [t for t in TOKEN.findall(text) if _entropy(t) >= 4.0]

def history_secrets(commits):
    tree, first = {}, {}
    for cid, changes in commits:
        for path, content in sorted(changes.items()):
            if content is None:
                tree.pop(path, None)
                continue
            tree[path] = content
            for tok in _secrets(content):
                first.setdefault(tok, (cid, path))
    head = {t for c in tree.values() for t in _secrets(c)}
    return sorted((s, c, p, "in HEAD" if s in head else "history only") for s, (c, p) in first.items())

def must_rotate(commits, revoked):
    return sorted(s for s, *_ in history_secrets(commits) if s not in revoked)`,
why:`This is what gitleaks and trufflehog do when they scan history, and it shows why 'I deleted it in the next commit' isn't a fix: the deploy token here exists only in history and still has to be rotated.`,
w:["Scan only the current files.","Replay history, detect high-entropy tokens in each new version, record first appearance and HEAD status; rotate every unrevoked one.",["replay commits into a tree","tokens ≥ 20 chars, entropy ≥ 4.0","first (commit, path)","rotate unless revoked"],"Treating 'history only' secrets as safe because they're no longer in the code."]});

}
