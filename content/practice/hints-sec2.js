// Security: each lesson's exercise (fill the blanks / fix the bugs), new ladder problems so every lesson
// has an understand → use → think-it-through set, and 3-level hints for the older problems.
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
hz:["A first-match firewall walks the rules in order and the first rule that matches both the address range and the port decides. If nothing matches, default deny. Rules allowing 0.0.0.0/0 are the ones to review first.","Test <code>addr in network</code>. A rule matches any port when its port is <code>\"*\"</code>. Return <code>\"deny\"</code> after the loop. In <code>open_to_world</code>, compare the CIDR with the string for the whole internet.","Blanks: <code>in</code>, <code>\"*\"</code>, <code>\"deny\"</code>, <code>\"0.0.0.0/0\"</code>."],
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
hz:["Zero trust: the decision depends only on identity, device and freshness of authentication, never on where the request comes from; unknown resources are denied; and stale authentication triggers step-up.","The first check allows anything from 10.x addresses. <code>policy.get(app, req[\"groups\"])</code> makes an unknown app allow the user's own groups. The MFA comparison is reversed, asking fresh sessions to step up and letting stale ones through.","Delete the IP check; return \"deny\" when <code>req[\"app\"] not in policy</code> (or default to an empty list); use <code>req[\"mfa_age_min\"] &gt; 60</code>."],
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
hz:["Dependency checks compare versions numerically against advisory ranges (introduced inclusive, fixed exclusive) and verify each downloaded file against the hash recorded in the lockfile.","Convert each part with <code>int</code>. The lower bound uses less-than-or-equal. Use <code>hashlib.sha256</code>. Add a mismatch finding when <code>hash_ok</code> is false.","Blanks: <code>int</code>, <code>&lt;=</code>, <code>sha256</code>, <code>not</code>."],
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
hz:["Attack trees let you compute the attacker's cheapest path: OR nodes take the minimum of their children and AND nodes the sum. STRIDE-per-element counts the threat prompts each element faces, and trust-boundary crossings are where to focus checks.","Leaves store their cost at index 2. Use <code>min</code> for OR and <code>sum</code> for AND. A flow crosses when the source and destination zones are not equal.","Blanks: <code>2</code>, <code>min</code>, <code>sum</code>, <code>!=</code>."],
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
hz:["Log redaction must catch every occurrence, in any letter case, and every authentication scheme; a redactor that misses one variant leaks exactly the secrets that matter.","<code>count=1</code> stops after the first sensitive pair. The pattern is case-sensitive, so PASSWORD or Secret pass through. The Authorization pattern only matches Basic, so Bearer tokens leak.","Compile <code>PAIR</code> with <code>re.IGNORECASE</code>, drop <code>count=1</code>, and use <code>(Authorization: ).*</code>."],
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
hz:["Cloud security reviews start by listing what's reachable from the internet. Databases, caches and remote-admin ports open to everyone are critical; anything else besides the web ports deserves a second look.","Loop over rules, keep only those with an internet source, skip 80 and 443, and classify the rest by whether the port is sensitive. For services, map critical ports through the dict.","<code>WORLD = {\"0.0.0.0/0\", \"::/0\"}</code>; <code>level = \"critical\" if r[\"port\"] in sensitive else \"review\"</code>; services: <code>sorted({sensitive[p] for _, p, lv in audit(rules, sensitive) if lv == \"critical\"})</code>."],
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
hz:["Firewall rules form a graph: an edge from source group to destination group. Breadth-first search from the internet gives the shortest compromise chain to each host, which is how attack-path tools (and red teams) reason about lateral movement. A choke point is a rule on every path; removing it disconnects the target.","Work at group level: start with distance 0 for \"internet\"; repeatedly, for each rule (g, port, src) where src is reached at distance d and g isn't reached yet, set g's distance to d + 1 (use a queue for BFS order). Then map hosts to their group's distance, ignoring unreached groups (and only groups that actually have hosts count as stepping stones). For choke points, try removing each rule and rerun the search.","<code>dist = {\"internet\": 0}; q = deque([\"internet\"])</code>; <code>while q: s = q.popleft(); for g, _, src in rules: if src == s and g not in dist and g in groups_with_hosts: dist[g] = dist[s] + 1; q.append(g)</code>; result <code>{h: dist[g] for h, g in hosts.items() if g in dist}</code>; choke points: <code>[r for r in rules if target not in attack_paths(hosts, [x for x in rules if x != r])]</code> when the target is currently reachable, else []."],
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
p:`Process an ordered event stream for one access proxy and return the decision for each <code>request</code> event. Events: <code>("mfa", t, user)</code> records a fresh MFA; <code>("grant", t, user, app, minutes)</code> gives just-in-time access to an app until t + minutes·60 (seconds); <code>("revoke", t, user)</code> removes all the user's grants; <code>("device", t, user, healthy)</code> sets device health (unknown devices are unhealthy); <code>("request", t, user, app, country)</code>. For a request: <code>"deny"</code> if the device isn't healthy or there's no unexpired grant for the app (a grant expires at exactly its end time); otherwise <code>"step_up"</code> if there's been no MFA in the last 3600 seconds, or the country differs from the user's previous allowed request's country; otherwise <code>"allow"</code>. Only <code>"allow"</code> updates the user's last country. Write <code>evaluate(events)</code> returning the list of decisions.`,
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
hz:["Zero trust re-evaluates access on every request using current signals, instead of trusting a session for a day. Just-in-time grants expire on their own, revocation takes effect immediately, device health can change mid-session, and unusual context (a new country) or stale MFA asks for more proof.","Use dicts keyed by user: <code>healthy</code>, <code>mfa_at</code>, <code>grants</code> (user → {app: end}), <code>country</code>. Dispatch on the event type. For a request, check health and that <code>t &lt; grants[user][app]</code>; then step up if there's no MFA time or <code>t - mfa_at &gt; 3600</code>, or the last country exists and differs; else allow and record the country.","<code>end = grants.get(user, {}).get(app)</code>; <code>if not healthy.get(user, False) or end is None or t &gt;= end: out.append(\"deny\")</code>; <code>elif user not in mfa_at or t - mfa_at[user] &gt; 3600 or (user in country and country[user] != c): out.append(\"step_up\")</code>; <code>else: out.append(\"allow\"); country[user] = c</code>."],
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
hz:["Reproducible, tamper-resistant installs need every dependency pinned to an exact version and its file hash recorded, and no arbitrary URLs that bypass the registry and its checks.","Split into lines with numbers; skip comments and blanks. Extract the name with a regex up to the first special character. Check pinning with a regex requiring <code>==</code> followed by a version character (so <code>===</code> fails), check the hash with <code>--hash=sha256:[0-9a-fA-F]{64}</code>, and check for <code>://</code>.","<code>name = re.match(r\"[^=&lt;&gt;!~@ ;\\[]+\", line).group(0).strip().lower()</code>; <code>pinned = re.match(r\"^[^=&lt;&gt;!~@ ;\\[]+==[^=\\s]\", line)</code>; <code>hashed = re.search(r\"--hash=sha256:[0-9a-fA-F]{64}\\b\", line)</code>."],
sol:R`import re

NAME = re.compile(r"[^=<>!~@ ;\[]+")
PINNED = re.compile(r"^[^=<>!~@ ;\[]+==[^=\s]")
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
p:`<code>graph</code> maps <code>"name==version"</code> to the list of its dependencies in the same form; <code>root</code> is the application's node. Advisories are <code>(name, introduced, fixed, id)</code> with introduced ≤ v &lt; fixed (numeric dotted versions). Write <code>vuln_paths(graph, root, advisories)</code> returning, sorted by advisory id then path, <code>(id, path)</code> where path is the shortest dependency chain (as a list of node strings from root to the vulnerable node; ties broken by visiting dependencies in listed order) for every reachable vulnerable node. Then <code>confusable(internal, public)</code>: <code>internal</code> maps internal package names to their version, <code>public</code> maps names on the public registry to their available versions; return the sorted internal names that exist publicly with a version higher than the internal one (a resolver preferring the highest version would pick the attacker's).`,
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
hz:["Most vulnerabilities arrive through transitive dependencies you never chose directly. Showing the shortest chain from your app tells you which direct dependency to upgrade. Dependency confusion is a resolution problem: if a public package shares an internal name with a higher version, a resolver that picks the highest version installs the public one.","BFS from the root with a parent map (skip already-visited nodes to handle cycles and keep the first, shortest path). For every visited node, split name and version and check each advisory. Rebuild the path by following parents back to the root. For confusion, compare the internal version with the maximum public version as tuples.","<code>parent = {root: None}; q = deque([root])</code>; <code>for d in graph.get(n, []): if d not in parent: parent[d] = n; q.append(d)</code>; path: <code>p = []; x = node; while x is not None: p.append(x); x = parent[x]; p.reverse()</code>. Confusion: <code>max(v(x) for x in public[name]) &gt; v(internal[name])</code>."],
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
hz:["Trust boundaries are where data passes between components with different trust levels. Data flowing up must be authenticated, validated and authorised; data flowing down should be minimised and encrypted; sensitive data crossing either way should be audited.","For each flow, skip equal levels. Choose the base checks by direction, add \"audit\" for credentials or personal data, and collect tuples. For untrusted inputs, keep flows into the target whose source has a lower level.","<code>base = (\"authenticate\", \"validate\", \"authorise\") if levels[s] &lt; levels[d] else (\"minimise\", \"encrypt\")</code>; <code>if data in SENSITIVE: base += (\"audit\",)</code>; inputs: <code>sorted({s for s, d, _ in flows if d == target and levels[s] &lt; levels[d]})</code>."],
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
hz:["Attack trees turn defence planning into optimisation: the attacker takes the cheapest path, so a defence only helps if it raises that path's cost, and once it does, the next-cheapest path becomes the target. Trying subsets shows which combination of controls gives the best protection per budget.","<code>attack_cost</code>: sum the extra costs per leaf over bought defences, then evaluate recursively (leaf: base + extra; or: min; and: sum). <code>best_plan</code>: for every subset size and combination within the budget, compute the attack cost and keep the best by (−cost, price, names).","<code>extra = {}; for n, _, adds in defences: if n in bought: for leaf, c in adds.items(): extra[leaf] = extra.get(leaf, 0) + c</code>; plan: <code>for k in range(len(defences) + 1): for combo in combinations(defences, k): price = sum(d[1] for d in combo); if price &lt;= budget: key = (-cost, price, names)</code>; keep the minimum key."],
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
hz:["Structured logging makes redaction reliable: instead of guessing with regexes over text, walk the data and blank any field whose name marks it as sensitive, at any depth, before it's serialised. Note the rule is about keys, not values.","Write a recursive function. For dicts, build a new dict: if any word appears in the lowercased key, the value becomes the marker; otherwise recurse into the value. For lists, recurse into each item. Return other values unchanged. For <code>leaks</code>, use the same walk but collect paths, passing the path prefix down.","<code>if isinstance(obj, dict): return {k: (\"[REDACTED]\" if any(w in k.lower() for w in keys) else redact(v, keys)) for k, v in obj.items()}</code>; lists: <code>[redact(x, keys) for x in obj]</code>. <code>leaks</code>: a helper <code>walk(o, path)</code> appending <code>path + [str(k)]</code> joined by dots."],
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
hz:["Git keeps every version of every file. A secret removed in a later commit is still in history, in every clone and fork, so scanners must check history and the only real fix is revoking the secret. Knowing whether it's still in HEAD tells you how urgent the code change is, but not whether rotation is needed: it always is.","Keep <code>tree = {}</code>. For each commit, apply changes (delete on None) and scan each new content for tokens with a regex, keeping those with length ≥ 20 and entropy ≥ 4.0. Record the first (commit, path) per secret. After replaying, collect the secrets present in the final tree's files to decide the status.","<code>for tok in re.findall(r\"[A-Za-z0-9+/=_-]{20,}\", content): if entropy(tok) &gt;= 4.0 and tok not in first: first[tok] = (cid, path)</code>; <code>head = {t for c in tree.values() for t in tokens(c)}</code>; <code>must_rotate</code>: <code>sorted(s for s, *_ in history_secrets(commits) if s not in revoked)</code>."],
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

// ---------- 3-level hints for the older problems ----------
PX("sc12",{hz:[
"First-match evaluation returns the action of the first rule matching both address range and port, with default deny. A rule is shadowed when an earlier rule matches everything it would (an equal or wider network and the same or any port), so it can never take effect.",
"For <code>decide</code>, parse the address once and test membership in each rule's network plus the port. For <code>shadowed</code>, for each rule j compare with every earlier rule i: shadowed if i's network equals or is a supernet of j's and i's port is \"*\" or equal to j's.",
"<code>if addr in ipaddress.ip_network(cidr) and (p == \"*\" or p == port): return action</code>; shadow test: <code>(ni == nj or ni.supernet_of(nj)) and (pi == \"*\" or pi == pj)</code>, append j and break."]});
PX("ze28",{hz:[
"A stateful firewall records outbound connections and lets in only packets that are replies to them, which is why you rarely need inbound rules on clients. Closing a connection removes its entry.",
"Keep a set of (src, sport, dst, dport) for allowed outbound packets. An inbound packet is a reply if swapping its source and destination gives a tracked connection.",
"Outbound: <code>if dport in self.ports: self.conns.add((src, sport, dst, dport)); return \"allow\"</code>; inbound: <code>return \"allow\" if (dst, dport, src, sport) in self.conns else \"drop\"</code>; close: <code>self.conns.discard(...)</code>."]});
PX("sc13",{hz:[
"An access proxy combines several signals: entitlement (group membership), risk, device posture for sensitive apps, and authentication freshness. Hard failures deny; softer ones ask for step-up; every failed check is reported as a reason.",
"Deny with \"unknown app\" if the app isn't in the policy. Collect deny reasons (no shared group, high risk, and for high-sensitivity apps each failed device check) and step-up reasons (stale MFA for sensitive apps, medium risk). Deny if any deny reasons (listing all reasons), else step up if any, else allow.",
"<code>if not set(user[\"groups\"]) &amp; set(app[\"groups\"]): deny.append(\"not in group\")</code>; device loop over <code>((\"managed\", \"unmanaged device\"), (\"os_patched\", \"unpatched\"), (\"disk_encrypted\", \"unencrypted\"))</code>; <code>if deny: return \"deny\", deny + step</code>."]});
PX("ze29",{hz:[
"Device posture decides how much access a device gets: fully compliant devices get everything, encrypted but unmanaged devices on a current OS get web-only access, and everything else is blocked.",
"Compare dotted versions as integer tuples padded to the same length. Unknown OS is blocked. Check the full-access conditions first, then the limited ones.",
"<code>ver = lambda s: tuple(int(x) for x in s.split(\".\"))</code>; pad with zeros before comparing; <code>if managed and encrypted and edr_running and os_ok and days_since_patch &lt;= 14: return \"full\"</code>; <code>if encrypted and os_ok: return \"limited\"</code>."]});
PX("sc14",{hz:[
"A dependency audit does two things: match each locked version against advisory ranges (introduced inclusive, fixed exclusive, compared numerically) and verify each downloaded artefact's SHA-256 against the lockfile.",
"Parse versions into int tuples. For each locked package, add a vulnerable finding for every matching advisory, and a hash-mismatch finding when the artefact exists and its hash differs. Sort the findings (with None present, sort by <code>str</code>).",
"<code>if p == pkg and parse_version(intro) &lt;= v &lt; parse_version(fixed): out.append((pkg, \"vulnerable\", adv_id))</code>; <code>if pkg in artifacts and hashlib.sha256(artifacts[pkg]).hexdigest() != digest: out.append((pkg, \"hash mismatch\", None))</code>; <code>sorted(out, key=str)</code>."]});
PX("ze30",{hz:[
"Typosquats sit one keystroke away from popular names (a swapped, missing or extra letter) or differ only in case and separators. Levenshtein distance 1 and normalised-name equality catch both.",
"Write the dynamic-programming edit distance with one rolling row. Normalise names by lowercasing and collapsing runs of <code>-</code>, <code>_</code> and <code>.</code> to one dash. For each dependency not itself popular, compare with each popular name.",
"<code>cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))</code>; <code>norm = re.sub(r\"[-_.]+\", \"-\", n.lower())</code>; <code>if lev(d, p) == 1 or (norm(d) == norm(p) and d != p): out.add((d, p))</code>."]});
PX("sc17",{hz:[
"STRIDE-per-element: each kind of diagram element faces a fixed subset of threats (processes all six, stores TRID, flows TID, external entities SR). Ranking by likelihood × impact orders the work.",
"Keep a mapping from kind to its letters. For each element, add its name under each letter; sort the names and the letters. For ranking, compute scores and sort by negative score, then name.",
"<code>EXPOSED = {\"entity\": \"SR\", \"process\": \"STRIDE\", \"store\": \"TRID\", \"flow\": \"TID\"}</code>; <code>out.setdefault(letter, []).append(name)</code>; <code>sorted(scored, key=lambda x: (-x[1], x[0]))</code>."]});
PX("ze31",{hz:[
"In an attack tree, an OR node is as cheap as its cheapest child and an AND node costs the sum of its children. Returning the leaves along the cheapest path shows the attacker's plan.",
"Recurse: a leaf returns its cost and its own name. Evaluate all children first; for OR pick the child with the minimum cost (the first on ties), for AND sum costs and concatenate the leaf lists in order.",
"<code>parts = [cheapest(c) for c in node[2]]</code>; <code>if kind == \"or\": return min(parts, key=lambda p: p[0])</code>; <code>return sum(p[0] for p in parts), [n for p in parts for n in p[1]]</code>."]});
PX("sc16",{hz:[
"Secret scanners combine known-format rules (cloud keys, private key headers, tokens with fixed prefixes) with entropy checks on long random-looking strings assigned to suspicious variable names.",
"Shannon entropy is −Σ p·log₂ p over character frequencies. For each line, try the format regexes in order; if none matches, look for an assignment of a long quoted token to a variable whose name contains key, secret, token or password, and check its entropy.",
"<code>kind = next((k for k, rx in RULES if rx.search(line)), None)</code>; <code>m = ASSIGN.search(line)</code>; <code>if m and re.search(\"key|secret|token|password\", m.group(1), re.I) and entropy(m.group(2)) &gt;= 4.0: kind = \"high_entropy\"</code>."]});
PX("ze32",{hz:[
"Random secrets have high Shannon entropy (many distinct characters, evenly used), while words and repeated characters don't. Scanning for long tokens above an entropy threshold finds keys of unknown formats.",
"Compute entropy from character counts and round to two decimals (return 0.0 for empty strings). Find tokens with a regex for the allowed characters and the minimum length, deduplicate with a set, filter by entropy and sort.",
"<code>round(-sum(c / n * math.log2(c / n) for c in Counter(s).values()), 2) + 0.0</code>; <code>toks = set(re.findall(r\"[A-Za-z0-9+/=_-]{%d,}\" % min_len, text))</code>; <code>sorted(t for t in toks if entropy(t) &gt;= threshold)</code>."]});

}
