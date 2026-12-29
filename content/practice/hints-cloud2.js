// Cloud and DevOps: each lesson's exercise (fill the blanks / fix the bugs), new ladder problems so every lesson
// has an understand → use → think-it-through set, and 3-level hints for the older problems.
{
P({id:"xh28",tp:"eng",c:"cloud.sre",t:"Availability, error budgets and burn rates (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Four SRE helpers. <code>availability(good, total)</code> is the share of good events (1.0 when there were none). <code>budget_minutes(slo, days=30)</code> is the error budget in minutes over the window, rounded to 1. <code>burn_rate(errors, total, slo)</code> is the error rate divided by the budget fraction, rounded to 2. <code>policy(budget_left)</code> returns <code>"freeze"</code> when no budget is left (zero or less) and <code>"ship"</code> otherwise. Fill the blanks.`,
sig:"availability(good, total) / budget_minutes(slo, days=30) / burn_rate(errors, total, slo) / policy(budget_left)",
st:R`def availability(good, total):
    return good / total if total else ___

def budget_minutes(slo, days=30):
    return round(days * 24 * 60 * (1 - ___), 1)

def burn_rate(errors, total, slo):
    return round((errors / total) ___ (1 - slo), 2)

def policy(budget_left):
    return "freeze" if budget_left ___ 0 else "ship"`,
T:[["[availability(999, 1000), availability(0, 0)]","[0.999, 1.0]"],["[budget_minutes(0.999), budget_minutes(0.99, 7), budget_minutes(0.9999)]","[43.2, 100.8, 4.3]"],["[burn_rate(150, 10000, 0.999), burn_rate(12, 10000, 0.999), burn_rate(0, 50, 0.99)]","[15.0, 1.2, 0.0]"],["[policy(12.5), policy(0), policy(-3)]","['ship', 'freeze', 'freeze']"]],
h:["No traffic means nothing failed.","The budget is the part the SLO allows to fail.","Burn rate compares the error rate with the budget."],
hz:["Availability is good over total. The error budget is the failing fraction the SLO permits, 1 − SLO, applied to the window's minutes. Burn rate is how many times faster than planned the budget is being used: error rate divided by budget. A typical error-budget policy freezes risky releases once the budget is gone.","With no events, report full availability as a float. Subtract the SLO from one inside the budget formula. Divide the observed error rate by the budget fraction. The freeze condition includes exactly zero.","Blanks: <code>1.0</code>, <code>slo</code>, <code>/</code>, <code>&lt;=</code>."],
sol:R`def availability(good, total):
    return good / total if total else 1.0

def budget_minutes(slo, days=30):
    return round(days * 24 * 60 * (1 - slo), 1)

def burn_rate(errors, total, slo):
    return round((errors / total) / (1 - slo), 2)

def policy(budget_left):
    return "freeze" if budget_left <= 0 else "ship"`,
why:`These four lines are the arithmetic behind every SRE conversation about reliability versus velocity: how much failure is allowed, how fast it's being used, and what the team does when it runs out.`,
w:["Argue about reliability by feel.","Availability ratio, budget = window × (1 − SLO), burn = error rate ÷ budget, freeze at zero.",["1.0 with no traffic","1 − slo","divide by the budget","<= 0 freezes"],"Treating a burn rate above 1 as an outage: it only means the budget runs out before the window ends if it continues."]});

P({id:"xh29",tp:"eng",c:"cloud.vpc",t:"Fix the security group check",d:"E",pr:1,kind:"bug",
p:`<code>allowed(rules, src_ip, src_sg, port)</code> decides whether a security group lets an inbound connection through. Each rule is <code>(lo, hi, source)</code>: it matches ports <code>lo</code> to <code>hi</code> <b>inclusive</b>, and the source is either a CIDR range (the client's IP must be inside it) or another security group id starting with <code>sg-</code> (the client must have that group). Security groups are allow-only: anything no rule matches is <b>denied</b>. There are three bugs.`,
sig:"allowed(rules, src_ip, src_sg, port)",
st:R`import ipaddress

def allowed(rules, src_ip, src_sg, port):
    for lo, hi, source in rules:
        if not (lo <= port < hi):
            continue
        if source.startswith("sg-"):
            if source == src_sg:
                return True
        elif src_ip.startswith(source.split("/")[0].rsplit(".", 1)[0]):
            return True
    return True`,
setup:R`DB = [(5432, 5432, "sg-app"), (5432, 5432, "10.0.1.0/24")]
WEB = [(443, 443, "0.0.0.0/0"), (8000, 8100, "10.0.0.0/16")]`,
T:[["[allowed(DB, '10.0.9.9', 'sg-app', 5432), allowed(DB, '10.0.1.20', 'sg-web', 5432)]","[True, True]"],["allowed(DB, '10.0.10.5', 'sg-web', 5432)","False"],["allowed(DB, '10.0.1.20', 'sg-app', 22)","False"],["[allowed(WEB, '203.0.113.7', None, 443), allowed(WEB, '10.0.3.4', None, 8100), allowed(WEB, '10.1.0.1', None, 8050)]","[True, True, False]"],["allowed([], '10.0.0.1', 'sg-app', 80)","False"]],
h:["Is the top of a port range included?","Does 10.0.10.5 belong to 10.0.1.0/24?","What happens when no rule matches?"],
hz:["Firewall rules must be exact: port ranges include both ends, address ranges are tested with real network arithmetic (not text prefixes), and anything not explicitly allowed is denied.","The port test excludes <code>hi</code>, so a single-port rule like (5432, 5432) never matches. The CIDR test compares text: \"10.0.10.5\" starts with \"10.0.1\", so it wrongly matches 10.0.1.0/24. The function ends by allowing everything.","Use <code>lo &lt;= port &lt;= hi</code>; test <code>ipaddress.ip_address(src_ip) in ipaddress.ip_network(source)</code>; end with <code>return False</code>."],
sol:R`import ipaddress

def allowed(rules, src_ip, src_sg, port):
    for lo, hi, source in rules:
        if not (lo <= port <= hi):
            continue
        if source.startswith("sg-"):
            if source == src_sg:
                return True
        elif ipaddress.ip_address(src_ip) in ipaddress.ip_network(source):
            return True
    return False`,
why:`Each bug is a real-world misconfiguration: an off-by-one that silently blocks a port, a too-broad match that lets a neighbouring network in, and a default-allow that turns a firewall into decoration.`,
w:["Match addresses by their text.","Inclusive port ranges, real CIDR membership, default deny.",["lo <= port <= hi","ip_address in ip_network","return False at the end"],"Testing CIDR membership with string prefixes, which lets 10.0.10.x through a 10.0.1.0/24 rule."]});

P({id:"xh30",tp:"eng",c:"cloud.iam",t:"Evaluate IAM policies (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A statement is <code>{"effect", "action", "resource"}</code> where actions and resources are lists of patterns with <code>*</code> and <code>?</code> wildcards (case-sensitive). <code>matches(st, action, resource)</code> is True when some action pattern and some resource pattern match. <code>evaluate(policies, action, resource)</code> follows the AWS rules: any matching Deny → <code>"ExplicitDeny"</code>; otherwise any matching Allow → <code>"Allow"</code>; otherwise <code>"ImplicitDeny"</code>. Fill the blanks.`,
sig:"matches(st, action, resource) / evaluate(policies, action, resource)",
st:R`from fnmatch import fnmatchcase

def matches(st, action, resource):
    return (any(___(action, a) for a in st["action"])
            and any(fnmatchcase(resource, r) for r in st["resource"]))

def evaluate(policies, action, resource):
    hits = [s for s in policies if matches(s, action, resource)]
    if any(s["effect"] == ___ for s in hits):
        return "ExplicitDeny"
    if ___(s["effect"] == "Allow" for s in hits):
        return "Allow"
    return ___`,
setup:R`POL = [{"effect": "Allow", "action": ["s3:Get*", "s3:List*"], "resource": ["arn:aws:s3:::reports", "arn:aws:s3:::reports/*"]},
       {"effect": "Allow", "action": ["s3:PutObject"], "resource": ["arn:aws:s3:::reports/uploads/*"]},
       {"effect": "Deny", "action": ["s3:*"], "resource": ["arn:aws:s3:::reports/secret/*"]}]`,
T:[["evaluate(POL, 's3:GetObject', 'arn:aws:s3:::reports/2024/q1.csv')","'Allow'"],["evaluate(POL, 's3:GetObject', 'arn:aws:s3:::reports/secret/pay.csv')","'ExplicitDeny'"],["evaluate(POL, 's3:PutObject', 'arn:aws:s3:::reports/2024/q1.csv')","'ImplicitDeny'"],["evaluate(POL, 's3:PutObject', 'arn:aws:s3:::reports/uploads/new.csv')","'Allow'"],["[evaluate(POL, 's3:getobject', 'arn:aws:s3:::reports/a'), evaluate([], 's3:GetObject', 'x')]","['ImplicitDeny', 'ImplicitDeny']"]],
h:["Use the case-sensitive wildcard matcher.","Which effect always wins?","With no matching statement the default applies."],
hz:["Policy evaluation starts from default deny. A statement applies when both an action pattern and a resource pattern match. Any applicable Deny wins over every Allow; an applicable Allow grants; otherwise the default denial stands.","The action check should use the same matcher as the resource check. Compare effects with the Deny string. For the allow case, the built-in that is true when at least one element is true. The fallback is the implicit denial.","Blanks: <code>fnmatchcase</code>, <code>\"Deny\"</code>, <code>any</code>, <code>\"ImplicitDeny\"</code>."],
sol:R`from fnmatch import fnmatchcase

def matches(st, action, resource):
    return (any(fnmatchcase(action, a) for a in st["action"])
            and any(fnmatchcase(resource, r) for r in st["resource"]))

def evaluate(policies, action, resource):
    hits = [s for s in policies if matches(s, action, resource)]
    if any(s["effect"] == "Deny" for s in hits):
        return "ExplicitDeny"
    if any(s["effect"] == "Allow" for s in hits):
        return "Allow"
    return "ImplicitDeny"`,
why:`Default deny plus "explicit deny always wins" is the core of IAM in every major cloud. Knowing it lets you predict access without trial and error and design guardrails (a Deny for the secret prefix) that no later Allow can undo.`,
w:["Let the most specific statement win.","Match actions and resources; any Deny wins, then any Allow, else implicit deny.",["fnmatchcase for both","Deny checked first","any Allow","ImplicitDeny default"],"Thinking policy order or specificity matters; only the presence of a matching Deny or Allow does."]});

P({id:"xh31",tp:"eng",c:"cloud.cost",t:"Fix the cost report",d:"E",pr:1,kind:"bug",
p:`A nightly FinOps report. <code>idle(instances, cpu_threshold=5)</code> returns the sorted ids of instances whose p95 CPU is <b>below</b> the threshold. <code>monthly_cost(instances)</code> is the sum of hourly prices × 730 hours, rounded to 2. <code>commit_level(hourly_usage)</code> recommends how many instances to cover with a commitment: the always-on baseline, i.e. the <b>minimum</b> hourly usage. There are three bugs.`,
sig:"idle(instances, cpu_threshold=5) / monthly_cost(instances) / commit_level(hourly_usage)",
st:R`HOURS = 730

def idle(instances, cpu_threshold=5):
    return sorted(i["id"] for i in instances if i["cpu_p95"] > cpu_threshold)

def monthly_cost(instances):
    return round(sum(i["price"] for i in instances) * 24, 2)

def commit_level(hourly_usage):
    return max(hourly_usage)`,
setup:R`FLEET = [{"id": "i-web1", "cpu_p95": 55, "price": 0.10}, {"id": "i-old", "cpu_p95": 1, "price": 0.20},
         {"id": "i-test", "cpu_p95": 3, "price": 0.05}, {"id": "i-db", "cpu_p95": 40, "price": 0.40}]`,
T:[["idle(FLEET)","['i-old', 'i-test']"],["idle(FLEET, 50)","['i-db', 'i-old', 'i-test']"],["monthly_cost(FLEET)","547.5"],["monthly_cost([])","0"],["[commit_level([4, 4, 5, 9, 12, 9, 5, 4]), commit_level([7])]","[4, 7]"]],
h:["Idle means low CPU.","How many hours in a month does the constant say?","Commit to what you always use, not your peak."],
hz:["Idle instances barely use their CPU, a month is about 730 hours, and commitments are charged every hour whether used or not, so they should cover only the usage that never goes away.","The idle filter keeps busy instances (greater than) instead of quiet ones. The monthly cost multiplies by 24 (a day) instead of the 730-hour constant. The commitment uses the peak, so most of it would sit unused most of the time.","Use <code>i[\"cpu_p95\"] &lt; cpu_threshold</code>; multiply by <code>HOURS</code>; return <code>min(hourly_usage)</code>."],
sol:R`HOURS = 730

def idle(instances, cpu_threshold=5):
    return sorted(i["id"] for i in instances if i["cpu_p95"] < cpu_threshold)

def monthly_cost(instances):
    return round(sum(i["price"] for i in instances) * HOURS, 2)

def commit_level(hourly_usage):
    return min(hourly_usage)`,
why:`Find what's idle, price things over the right period, and commit only to the baseline: three habits that typically recover a large share of a cloud bill.`,
w:["Commit to peak usage to be safe.","Low p95 CPU is idle; 730 hours per month; commit to the minimum.",["cpu_p95 < threshold","× HOURS","min(hourly_usage)"],"Buying commitments for peak capacity, which costs more than paying on demand."]});

// ---------- new ladder problems ----------
P({id:"nh46",tp:"eng",c:"cloud.sre",t:"When would the burn-rate alerts page?",d:"H",pr:2,
p:`<code>series</code> is a list of per-minute <code>(errors, total)</code> counts. For minute i, a window of w minutes covers minutes <code>max(0, i − w + 1)</code> to i, and its burn rate is (errors in the window ÷ requests in the window) ÷ (1 − slo), or 0 with no requests. A <b>fast</b> alert fires at the first minute where both the 60-minute and 5-minute burn rates are ≥ 14.4; a <b>slow</b> alert at the first minute where both the 360-minute and 30-minute burn rates are ≥ 6. Write <code>first_alerts(series, slo)</code> returning <code>{"fast": minute or None, "slow": minute or None, "budget_used": percent}</code>, where budget_used is the overall error rate of the series as a percentage of the budget (1 − slo), rounded to 1.`,
sig:"first_alerts(series, slo)",st:R`def first_alerts(series, slo):
    pass`,
setup:R`QUIET = [(0, 1000)] * 120
SPIKE = [(0, 1000)] * 60 + [(200, 1000)] * 10 + [(0, 1000)] * 50
LEAK = [(0, 1001)] * 30 + [(8, 1000)] * 400`,
cons:["Up to 10⁵ minutes; use prefix sums so each window is O(1)","series can be empty; with no requests at all, budget_used is 0"],
T:[["first_alerts(QUIET, 0.999)","{'fast': None, 'slow': None, 'budget_used': 0.0}"],["first_alerts(SPIKE, 0.999)","{'fast': 64, 'slow': 61, 'budget_used': 1666.7}"],["first_alerts(LEAK, 0.999)['fast']","None"],["first_alerts(LEAK, 0.999)['slow']","120"],["first_alerts([(1, 10)], 0.99)","{'fast': None, 'slow': 0, 'budget_used': 1000.0}"],["first_alerts([], 0.999)","{'fast': None, 'slow': None, 'budget_used': 0.0}"]],
h:["Prefix sums of errors and totals give any window in constant time."],
hz:["Multi-window burn-rate alerting pages when the budget is being consumed fast (14.4× would empty a 30-day budget in about 2 days) over both a long window (so it's significant) and a short one (so it's still happening). The slower pair catches steady leaks that never spike. Short windows at the very start of the series are simply shorter.","Build prefix sums <code>E[i]</code> and <code>N[i]</code> with a leading 0. A window ending at minute i with length w spans <code>lo = max(0, i − w + 1)</code> to i, so its errors are <code>E[i + 1] − E[lo]</code>. Loop over minutes, compute the four burn rates and record the first minute each condition holds.","<code>def burn(i, w): lo = max(0, i - w + 1); n = N[i+1] - N[lo]; return 0 if n == 0 else (E[i+1] - E[lo]) / n / (1 - slo)</code>. <code>if fast is None and burn(i, 60) &gt;= 14.4 and burn(i, 5) &gt;= 14.4: fast = i</code>, same for slow. <code>budget_used = round(100 * E[-1] / N[-1] / (1 - slo), 1) if N[-1] else 0.0</code>."],
sol:R`def first_alerts(series, slo):
    E, N = [0], [0]
    for e, n in series:
        E.append(E[-1] + e)
        N.append(N[-1] + n)
    budget = 1 - slo

    def burn(i, w):
        lo = max(0, i - w + 1)
        n = N[i + 1] - N[lo]
        return 0 if n == 0 else (E[i + 1] - E[lo]) / n / budget

    fast = slow = None
    for i in range(len(series)):
        if fast is None and burn(i, 60) >= 14.4 and burn(i, 5) >= 14.4:
            fast = i
        if slow is None and burn(i, 360) >= 6 and burn(i, 30) >= 6:
            slow = i
    used = round(100 * E[-1] / N[-1] / budget, 1) if N[-1] else 0.0
    return {"fast": fast, "slow": slow, "budget_used": used}`,
why:`This is the alerting scheme from Google's SRE Workbook. Simulating it shows why it works: a big spike pages within a minute, a steady leak at 8× pages through the slow pair, and quiet periods never page, unlike a plain error-rate threshold.`,
w:["Page whenever the error rate exceeds the SLO for a minute.","Prefix sums; compute long and short window burn rates per minute; record the first minute each pair crosses its threshold.",["prefix sums for windows","window starts at max(0, i − w + 1)","both windows must exceed the threshold","budget_used over the whole series"],"Using only one window, which either pages on blips or reacts far too late."]});

P({id:"nh47",tp:"eng",c:"cloud.vpc",t:"CIDR arithmetic",d:"E",pr:1,
p:`Write <code>cidr_info(cidr)</code> returning a dict with the <code>network</code> and <code>last</code> addresses (strings), <code>total</code> addresses and <code>usable</code> addresses in an AWS subnet (total minus the 5 AWS reserves, never below 0), and <code>contains(cidr, ip)</code> returning whether the IP is inside the range. Use the <code>ipaddress</code> module.`,
sig:"cidr_info(cidr) / contains(cidr, ip)",st:R`def cidr_info(cidr):
    pass

def contains(cidr, ip):
    pass`,
T:[["cidr_info('10.0.0.0/16')","{'network': '10.0.0.0', 'last': '10.0.255.255', 'total': 65536, 'usable': 65531}"],["cidr_info('10.0.4.0/24')['usable']","251"],["cidr_info('10.0.4.16/28')","{'network': '10.0.4.16', 'last': '10.0.4.31', 'total': 16, 'usable': 11}"],["cidr_info('10.0.0.0/30')['usable']","0"],["[contains('10.0.1.0/24', '10.0.1.200'), contains('10.0.1.0/24', '10.0.10.5'), contains('0.0.0.0/0', '8.8.8.8')]","[True, False, True]"]],
h:["ipaddress.ip_network gives num_addresses and indexing."],
hz:["A /n prefix fixes the first n bits, leaving 2^(32 − n) addresses: /16 is 65,536, /24 is 256, /28 is 16. AWS reserves five addresses in every subnet, so very small subnets are almost useless. Membership is a bit-mask test, which <code>ipaddress</code> does for you.","Parse with <code>ipaddress.ip_network(cidr)</code>; the first address is <code>net[0]</code> and the last <code>net[-1]</code>; <code>net.num_addresses</code> is the total. For <code>contains</code>, check whether <code>ip_address(ip)</code> is <code>in</code> the network.","<code>net = ipaddress.ip_network(cidr)</code>; <code>return {\"network\": str(net[0]), \"last\": str(net[-1]), \"total\": net.num_addresses, \"usable\": max(0, net.num_addresses - 5)}</code>; <code>contains</code>: <code>ipaddress.ip_address(ip) in ipaddress.ip_network(cidr)</code>."],
sol:R`import ipaddress

def cidr_info(cidr):
    net = ipaddress.ip_network(cidr)
    return {"network": str(net[0]), "last": str(net[-1]), "total": net.num_addresses,
            "usable": max(0, net.num_addresses - 5)}

def contains(cidr, ip):
    return ipaddress.ip_address(ip) in ipaddress.ip_network(cidr)`,
why:`Every network design starts with this arithmetic: is the VPC big enough for all subnets across three zones, do two ranges overlap, does this IP fall inside that rule? Getting it wrong means renumbering later, which is painful.`,
w:["Count addresses by guessing from the dotted quad.","Let ipaddress compute the range; subtract AWS's five reserved addresses.",["net[0] and net[-1]","num_addresses","max(0, total − 5)","ip in network"],"Forgetting the reserved addresses and sizing subnets exactly to the host count."]});

P({id:"nh48",tp:"eng",c:"cloud.vpc",t:"Route tables: longest prefix and subnet classification",d:"H",pr:2,
p:`<code>tables</code> maps a route table name to a list of <code>(cidr, target)</code> routes; targets look like <code>"local"</code>, <code>"igw-1"</code>, <code>"nat-1"</code> or <code>"pcx-1"</code>. Write <code>route(routes, ip)</code> returning the target of the most specific route containing the IP (longest prefix), or <code>None</code>. Then <code>classify(tables, subnets, nats)</code>: <code>subnets</code> maps subnet → its route table, <code>nats</code> maps a NAT gateway → the subnet it lives in. Route the internet address <code>8.8.8.8</code> from each subnet: an <code>igw-</code> target makes it <code>"public"</code>; a <code>nat-</code> target makes it <code>"private"</code> only if that NAT's subnet is public (a NAT needs an internet route itself), otherwise <code>"isolated"</code>; anything else is <code>"isolated"</code>. Return a dict sorted by subnet name.`,
sig:"route(routes, ip) / classify(tables, subnets, nats)",st:R`def route(routes, ip):
    pass

def classify(tables, subnets, nats):
    pass`,
setup:R`TABLES = {"rt-public": [("10.0.0.0/16", "local"), ("0.0.0.0/0", "igw-1")],
          "rt-app": [("10.0.0.0/16", "local"), ("10.1.0.0/16", "pcx-1"), ("0.0.0.0/0", "nat-a")],
          "rt-db": [("10.0.0.0/16", "local")],
          "rt-bad": [("10.0.0.0/16", "local"), ("0.0.0.0/0", "nat-b")]}
SUBNETS = {"public-a": "rt-public", "app-a": "rt-app", "db-a": "rt-db", "app-b": "rt-bad", "lonely-b": "rt-app"}
NATS = {"nat-a": "public-a", "nat-b": "db-a"}`,
cons:["Up to 10⁴ routes per table"],
T:[["[route(TABLES['rt-app'], '10.0.3.4'), route(TABLES['rt-app'], '10.1.9.9'), route(TABLES['rt-app'], '1.2.3.4')]","['local', 'pcx-1', 'nat-a']"],["route(TABLES['rt-db'], '8.8.8.8')","None"],["route([('10.0.0.0/8', 'a'), ('10.0.0.0/16', 'b'), ('10.0.1.0/24', 'c')], '10.0.1.7')","'c'"],["classify(TABLES, SUBNETS, NATS)","{'app-a': 'private', 'app-b': 'isolated', 'db-a': 'isolated', 'lonely-b': 'private', 'public-a': 'public'}"],["classify({'t': [('0.0.0.0/0', 'nat-x')]}, {'s': 't'}, {'nat-x': 's'})","{'s': 'isolated'}"]],
h:["Among matching routes, pick the one with the largest prefix length."],
hz:["Cloud routers choose the most specific matching route, so the local VPC range beats the default route and a peering route beats both for its range. Whether a subnet is public or private is decided purely by where its default route points, and a NAT gateway only works if it sits in a subnet that routes to an internet gateway.","For <code>route</code>, filter the routes whose network contains the address and return the target of the one with the longest prefix. For <code>classify</code>, route 8.8.8.8 using each subnet's table; decide public subnets first, then check NAT targets against the classification of the NAT's own subnet.","<code>hits = [(net.prefixlen, t) for c, t in routes if ip in (net := ip_network(c))]</code>; <code>return max(hits)[1] if hits else None</code>. In classify: <code>def is_public(s): t = route(tables[subnets[s]], \"8.8.8.8\"); return bool(t) and t.startswith(\"igw-\")</code>; for nat targets, <code>\"private\" if is_public(nats[t]) else \"isolated\"</code>."],
sol:R`import ipaddress

def route(routes, ip):
    addr = ipaddress.ip_address(ip)
    hits = []
    for cidr, target in routes:
        net = ipaddress.ip_network(cidr)
        if addr in net:
            hits.append((net.prefixlen, target))
    return max(hits)[1] if hits else None

def classify(tables, subnets, nats):
    def target(s):
        return route(tables[subnets[s]], "8.8.8.8")

    def is_public(s):
        t = target(s)
        return t is not None and t.startswith("igw-")

    out = {}
    for s in sorted(subnets):
        t = target(s)
        if t is not None and t.startswith("igw-"):
            out[s] = "public"
        elif t is not None and t.startswith("nat-") and t in nats and is_public(nats[t]):
            out[s] = "private"
        else:
            out[s] = "isolated"
    return out`,
why:`"Why can't my private instances reach the internet?" is a top cloud networking question, and the answer is usually here: the default route points nowhere, or the NAT gateway was placed in a private subnet. Longest-prefix matching also explains how peering and VPN routes coexist with the default route.`,
w:["Use the first route that matches.","Longest-prefix match per table; classify subnets by their default route, checking that a NAT's own subnet is public.",["filter containing routes","max prefix length wins","igw → public","nat → private only if the NAT's subnet is public"],"Placing the NAT gateway in a private subnet, which silently leaves the 'private' subnets without internet access."]});

P({id:"nh49",tp:"eng",c:"cloud.iam",t:"Parse and match ARNs",d:"E",pr:1,
p:`An ARN has the form <code>arn:partition:service:region:account:resource</code>, where the resource part may itself contain colons and slashes. Write <code>parse_arn(arn)</code> returning a dict with those five named parts (raise <code>ValueError</code> if it doesn't start with <code>arn:</code> or has fewer than six parts), and <code>matches(pattern, arn)</code>: True if the ARN matches a pattern that may contain <code>*</code> and <code>?</code> wildcards (case-sensitive).`,
sig:"parse_arn(arn) / matches(pattern, arn)",st:R`def parse_arn(arn):
    pass

def matches(pattern, arn):
    pass`,
setup:R`def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
T:[["parse_arn('arn:aws:s3:::reports/2024/q1.csv')","{'partition': 'aws', 'service': 's3', 'region': '', 'account': '', 'resource': 'reports/2024/q1.csv'}"],["parse_arn('arn:aws:lambda:eu-west-1:123456789012:function:resize:prod')['resource']","'function:resize:prod'"],["err(lambda: parse_arn('s3://bucket/key'))","'ValueError'"],["[matches('arn:aws:s3:::reports/*', 'arn:aws:s3:::reports/2024/q1.csv'), matches('arn:aws:s3:::reports/*', 'arn:aws:s3:::reports')]","[True, False]"],["[matches('arn:aws:iam::*:role/deploy-?', 'arn:aws:iam::123456789012:role/deploy-1'), matches('arn:aws:iam::*:role/Deploy*', 'arn:aws:iam::1:role/deploy-1')]","[True, False]"]],
h:["split(':', 5) keeps any colons inside the resource part together."],
hz:["ARNs identify every resource in AWS; policies refer to resources by ARN patterns. Some services leave region or account empty (S3 buckets are global), and resource parts can contain colons, so split only the first five separators. Note that <code>bucket/*</code> matches objects but not the bucket itself.","Use <code>arn.split(\":\", 5)</code> and check that there are six parts and the first is <code>arn</code>. Map the remaining five to their names. For matching, use <code>fnmatch.fnmatchcase</code>, which treats <code>*</code> and <code>?</code> as wildcards and respects case.","<code>parts = arn.split(\":\", 5)</code>; <code>if len(parts) &lt; 6 or parts[0] != \"arn\": raise ValueError(...)</code>; <code>return dict(zip([\"partition\", \"service\", \"region\", \"account\", \"resource\"], parts[1:]))</code>. <code>matches = fnmatchcase(arn, pattern)</code>."],
sol:R`from fnmatch import fnmatchcase

def parse_arn(arn):
    parts = arn.split(":", 5)
    if len(parts) < 6 or parts[0] != "arn":
        raise ValueError("not an ARN: " + arn)
    return dict(zip(["partition", "service", "region", "account", "resource"], parts[1:]))

def matches(pattern, arn):
    return fnmatchcase(arn, pattern)`,
why:`Reading ARNs is a daily IAM task, and the bucket-versus-objects detail is a classic: a policy on <code>arn:aws:s3:::reports/*</code> lets you read objects but not list the bucket, which needs <code>arn:aws:s3:::reports</code>.`,
w:["Split on every colon.","Split the first five colons only; match patterns with case-sensitive wildcards.",["split(':', 5)","six parts starting with arn","fnmatchcase"],"Splitting on every colon, which breaks ARNs whose resource part contains colons."]});

P({id:"nh50",tp:"eng",c:"cloud.iam",t:"Evaluate a request against every policy type",d:"H",pr:2,
p:`Write <code>decide(request, identity, resource=None, scps=None, boundary=None)</code> (a simplified AWS evaluation). The request has <code>principal</code>, <code>action</code>, <code>resource</code> and a <code>context</code> dict. Each policy is a list of statements with <code>effect</code>, <code>action</code> and <code>resource</code> pattern lists (wildcards, case-sensitive), optionally <code>principal</code> patterns (resource policies) and <code>condition</code>: a dict of operator → {key: value} where <code>IpAddress</code> needs the context value inside the CIDR, <code>Bool</code> and <code>StringEquals</code> need equality; a key missing from the context fails its condition. A statement applies if everything matches. Rules: any applicable Deny in any policy → <code>"ExplicitDeny"</code>; if <code>scps</code> is given and none of its statements allows → <code>"ImplicitDeny"</code>; same for <code>boundary</code>; then an applicable Allow in the identity or resource policy → <code>"Allow"</code>; else <code>"ImplicitDeny"</code>.`,
sig:"decide(request, identity, resource=None, scps=None, boundary=None)",st:R`def decide(request, identity, resource=None, scps=None, boundary=None):
    pass`,
setup:R`def req(action, res, ip="10.0.1.5", mfa=False, principal="arn:aws:iam::111122223333:role/app"):
    return {"principal": principal, "action": action, "resource": res,
            "context": {"aws:SourceIp": ip, "aws:MultiFactorAuthPresent": mfa}}

APP = [{"effect": "Allow", "action": ["s3:GetObject", "s3:PutObject"], "resource": ["arn:aws:s3:::data/*"]},
       {"effect": "Allow", "action": ["s3:DeleteObject"], "resource": ["arn:aws:s3:::data/*"],
        "condition": {"Bool": {"aws:MultiFactorAuthPresent": True}}}]
BUCKET = [{"effect": "Allow", "principal": ["arn:aws:iam::444455556666:role/*"], "action": ["s3:GetObject"], "resource": ["arn:aws:s3:::data/shared/*"]}]
VPC_ONLY = [{"effect": "Deny", "action": ["s3:*"], "resource": ["*"], "condition": {"StringEquals": {"aws:SourceIp": "203.0.113.9"}}}]
SCP = [{"effect": "Allow", "action": ["s3:*", "sqs:*"], "resource": ["*"]}]
BOUNDARY = [{"effect": "Allow", "action": ["s3:Get*"], "resource": ["*"]}]`,
cons:["Up to 100 statements per policy","Condition operators are IpAddress, Bool and StringEquals (others never hold)"],
T:[["decide(req('s3:GetObject', 'arn:aws:s3:::data/a.csv'), APP)","'Allow'"],["[decide(req('s3:DeleteObject', 'arn:aws:s3:::data/a.csv'), APP), decide(req('s3:DeleteObject', 'arn:aws:s3:::data/a.csv', mfa=True), APP)]","['ImplicitDeny', 'Allow']"],["decide(req('s3:GetObject', 'arn:aws:s3:::data/a.csv', ip='203.0.113.9'), APP, VPC_ONLY)","'ExplicitDeny'"],["decide(req('s3:GetObject', 'arn:aws:s3:::data/shared/r.csv', principal='arn:aws:iam::444455556666:role/partner'), [], BUCKET)","'Allow'"],["[decide(req('s3:PutObject', 'arn:aws:s3:::data/a.csv'), APP, scps=SCP), decide(req('s3:PutObject', 'arn:aws:s3:::data/a.csv'), APP, scps=SCP, boundary=BOUNDARY)]","['Allow', 'ImplicitDeny']"],["decide(req('ec2:RunInstances', 'arn:aws:ec2:eu-west-1:111122223333:instance/*'), [{'effect': 'Allow', 'action': ['*'], 'resource': ['*']}], scps=SCP)","'ImplicitDeny'"],["decide(req('s3:GetObject', 'arn:aws:s3:::data/a.csv'), [{'effect': 'Allow', 'action': ['s3:GetObject'], 'resource': ['*'], 'condition': {'IpAddress': {'aws:SourceIp': '10.0.0.0/16'}}}])","'Allow'"]],
h:["Write applies(statement) once: action, resource, optional principal, all conditions."],
hz:["AWS combines several policy types. Explicit denies anywhere win. Organisation SCPs and permission boundaries are filters: they never grant, but if they don't allow an action, nothing else can. Within those limits, an allow in the identity policy or the resource policy grants access. Conditions make statements apply only in some contexts (from an office network, with MFA).","Write <code>cond_ok(cond, ctx)</code> that checks every operator and key (IpAddress with <code>ipaddress</code>, Bool and StringEquals with equality, anything else false), and <code>applies(st)</code> combining action, resource, optional principal and conditions. Collect applicable statements from all supplied policies; check Deny first, then the SCP and boundary filters, then Allow from identity or resource.","<code>def applies(st): return any(fnmatchcase(r[\"action\"], a) for a in st[\"action\"]) and any(fnmatchcase(r[\"resource\"], x) for x in st[\"resource\"]) and (\"principal\" not in st or any(fnmatchcase(r[\"principal\"], p) for p in st[\"principal\"])) and cond_ok(st.get(\"condition\", {}), r[\"context\"])</code>. <code>allows = lambda pol: any(s[\"effect\"] == \"Allow\" and applies(s) for s in pol)</code>."],
sol:R`import ipaddress
from fnmatch import fnmatchcase

def _cond_ok(cond, ctx):
    for op, kv in cond.items():
        for key, want in kv.items():
            if key not in ctx:
                return False
            have = ctx[key]
            if op == "IpAddress":
                if ipaddress.ip_address(have) not in ipaddress.ip_network(want):
                    return False
            elif op in ("Bool", "StringEquals"):
                if have != want:
                    return False
            else:
                return False
        if op not in ("IpAddress", "Bool", "StringEquals"):
            return False
    return True

def decide(request, identity, resource=None, scps=None, boundary=None):
    r = request

    def applies(st):
        return (any(fnmatchcase(r["action"], a) for a in st["action"])
                and any(fnmatchcase(r["resource"], x) for x in st["resource"])
                and ("principal" not in st or any(fnmatchcase(r["principal"], p) for p in st["principal"]))
                and _cond_ok(st.get("condition", {}), r["context"]))

    def allows(pol):
        return any(s["effect"] == "Allow" and applies(s) for s in pol)

    pols = [identity, resource or [], scps or [], boundary or []]
    if any(s["effect"] == "Deny" and applies(s) for pol in pols for s in pol):
        return "ExplicitDeny"
    if scps is not None and not allows(scps):
        return "ImplicitDeny"
    if boundary is not None and not allows(boundary):
        return "ImplicitDeny"
    if allows(identity) or allows(resource or []):
        return "Allow"
    return "ImplicitDeny"`,
why:`Real access questions ("why is this denied?") almost always involve more than one policy: a bucket policy, an SCP, a boundary, a condition. Modelling the order (deny, filters, allows) makes debugging systematic, and shows why guardrails at the organisation level can't be bypassed by an admin in an account.`,
w:["Look only at the identity policy.","Applicable = action, resource, principal and conditions all match; deny first, then SCP and boundary filters, then allows.",["conditions: IpAddress, Bool, StringEquals; missing key fails","explicit deny anywhere wins","SCPs and boundaries must allow","identity or resource allow grants"],"Treating SCPs or boundaries as grants: they only limit what other policies can allow."]});

P({id:"nh51",tp:"eng",c:"cloud.cost",t:"Show each team its costs",d:"E",pr:1,
p:`Line items are <code>(team, cost)</code>, where team is <code>None</code> for untagged resources. Write <code>showback(items)</code> returning a list of <code>(team, total, percent)</code> for every team (using <code>"untagged"</code> for None), sorted by total descending then team name, with totals rounded to 2 and percentages of the overall bill rounded to 1. Return an empty list for no items.`,
sig:"showback(items)",st:R`def showback(items):
    pass`,
T:[["showback([('search', 1200), (None, 300), ('checkout', 2500), (None, 500), ('search', 500)])","[('checkout', 2500, 50.0), ('search', 1700, 34.0), ('untagged', 800, 16.0)]"],["showback([('a', 1.005), ('b', 1.005)])","[('a', 1.0, 50.0), ('b', 1.0, 50.0)]"],["showback([])","[]"],["showback([(None, 10)])","[('untagged', 10, 100.0)]"]],
h:["Group with a dict, then sort by (−total, name)."],
hz:["Showback makes costs visible to the teams that cause them; untagged spend is the gap that tagging policies try to close. Percentages of the total help teams see their share at a glance.","Sum costs per team (mapping None to \"untagged\"). Compute the overall total. Build tuples with rounded totals and percentages, and sort by negative total then name.","<code>by = {}</code>; <code>for t, c in items: by[t or \"untagged\"] = by.get(t or \"untagged\", 0) + c</code>; <code>total = sum(by.values())</code>; <code>sorted(((t, round(v, 2), round(100 * v / total, 1)) for t, v in by.items()), key=lambda r: (-r[1], r[0]))</code>."],
sol:R`def showback(items):
    by = {}
    for team, cost in items:
        key = team if team is not None else "untagged"
        by[key] = by.get(key, 0) + cost
    total = sum(by.values())
    rows = [(t, round(v, 2), round(100 * v / total, 1)) for t, v in by.items()]
    return sorted(rows, key=lambda r: (-r[1], r[0]))`,
why:`Teams optimise what they can see. A weekly showback table with the untagged share called out is often the single most effective FinOps step, before any technical change.`,
w:["Send one total bill to finance.","Group by team (None → untagged), compute shares, sort by spend.",["None → 'untagged'","percent of the overall total","sort by (−total, name)"],"Dropping untagged items, which hides exactly the spend nobody owns."]});

P({id:"nh52",tp:"eng",c:"cloud.cost",t:"Choose a log storage lifecycle",d:"H",pr:2,
p:`Logs arrive at <code>daily_gb</code> per day and are kept <code>retention</code> days: the first <code>hot</code> days in the hot tier, the next <code>warm</code> days in the warm tier, and the rest in the archive tier. In steady state each tier holds daily_gb × its number of days, priced per GB-month by <code>prices[tier]</code>. A tier with a minimum storage duration (<code>min_days</code>, e.g. 90 for archive) charges at least that many days for every GB it receives, so if a tier holds data for fewer days (but more than 0) it's billed as if it held min_days. Each GB moved into the warm or archive tier costs <code>fee</code> once; per month that's daily_gb × 30 × fee for each tier that receives data. Write <code>monthly_cost(daily_gb, hot, warm, retention, prices, fee, min_days)</code> (raise <code>ValueError</code> if hot + warm &gt; retention), rounded to 2, and <code>best(daily_gb, retention, min_hot, prices, fee, min_days, options)</code> returning <code>(hot, warm, cost)</code> for the cheapest option with hot ≥ min_hot (ties: smaller hot, then smaller warm).`,
sig:"monthly_cost(daily_gb, hot, warm, retention, prices, fee, min_days) / best(daily_gb, retention, min_hot, prices, fee, min_days, options)",st:R`def monthly_cost(daily_gb, hot, warm, retention, prices, fee, min_days):
    pass

def best(daily_gb, retention, min_hot, prices, fee, min_days, options):
    pass`,
setup:R`PRICES = {"hot": 0.50, "warm": 0.10, "archive": 0.004}
MIN = {"warm": 30, "archive": 90}
OPTIONS = [(365, 0), (30, 0), (30, 60), (14, 76), (7, 23), (7, 83), (90, 0), (3, 27)]

def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
cons:["All amounts are non-negative","Up to 1000 options"],
T:[["monthly_cost(10, 365, 0, 365, PRICES, 0.01, MIN)","1825.0"],["monthly_cost(10, 30, 0, 365, PRICES, 0.01, MIN)","166.4"],["monthly_cost(10, 30, 60, 365, PRICES, 0.01, MIN)","227.0"],["monthly_cost(10, 7, 23, 120, PRICES, 0.01, MIN)","74.6"],["monthly_cost(10, 7, 10, 365, PRICES, 0.01, MIN)","84.92"],["err(lambda: monthly_cost(1, 200, 200, 365, PRICES, 0, MIN))","'ValueError'"],["best(10, 365, 7, PRICES, 0.01, MIN, OPTIONS)","(7, 23, 84.4)"]],
h:["Compute each tier's days, apply the minimum-duration rule, then add storage and transition costs."],
hz:["Storage tiers trade price per GB for access speed and conditions: archive is very cheap but has minimum storage durations and transition fees, and hot storage is expensive. The right lifecycle keeps data hot only as long as it's actually queried, and uses cheaper tiers for compliance retention.","Days per tier: hot, warm, and archive = retention − hot − warm (error if negative). For warm and archive, the billed days are <code>max(days, min_days[tier])</code> when days &gt; 0, else 0. Storage cost = daily_gb × billed days × price. Transition cost: for each of warm and archive with days &gt; 0, add daily_gb × 30 × fee. <code>best</code> filters by min_hot and takes the minimum by (cost, hot, warm).","<code>days = {\"hot\": hot, \"warm\": warm, \"archive\": retention - hot - warm}</code>; <code>billed = d if tier == \"hot\" or d == 0 else max(d, min_days.get(tier, 0))</code>; <code>total += daily_gb * billed * prices[tier]</code>; <code>if tier != \"hot\" and d &gt; 0: total += daily_gb * 30 * fee</code>. <code>best</code>: <code>min(((h, w, monthly_cost(...)) for h, w in options if h &gt;= min_hot), key=lambda r: (r[2], r[0], r[1]))</code>."],
sol:R`def monthly_cost(daily_gb, hot, warm, retention, prices, fee, min_days):
    archive = retention - hot - warm
    if archive < 0:
        raise ValueError("hot + warm exceed retention")
    total = 0.0
    for tier, d in (("hot", hot), ("warm", warm), ("archive", archive)):
        if d == 0:
            continue
        billed = d if tier == "hot" else max(d, min_days.get(tier, 0))
        total += daily_gb * billed * prices[tier]
        if tier != "hot":
            total += daily_gb * 30 * fee
    return round(total, 2)

def best(daily_gb, retention, min_hot, prices, fee, min_days, options):
    rows = [(h, w, monthly_cost(daily_gb, h, w, retention, prices, fee, min_days))
            for h, w in options if h >= min_hot]
    return min(rows, key=lambda r: (r[2], r[0], r[1]))`,
why:`Log and backup storage is one of the biggest steady cloud costs, and lifecycle rules are the fix. The minimum-duration and transition charges are why naive policies (archive after 7 days for data you delete after 30) can cost more than they save.`,
w:["Keep everything hot for the full retention.","Per-tier days with minimum-duration billing, plus transition fees; pick the cheapest option meeting the hot-days requirement.",["archive = retention − hot − warm","billed = max(days, min) for warm/archive","fee per GB moved, per receiving tier","min by (cost, hot, warm)"],"Ignoring minimum storage durations, so short stays in archive look cheaper than they are."]});

// ---------- 3-level hints for the older problems ----------
PX("en12",{hz:[
"The error budget is 1 − SLO; burn rate is the observed error rate divided by that budget. Multi-window alerts require both a long and a short window above a threshold: 14.4× over 1 h and 5 min for a fast page, 6× over 6 h and 30 min for a slow one. The remaining budget is the window's allowed bad minutes minus those used.",
"<code>burn_rate</code> divides errors/total by (1 − slo), returning 0 for no traffic. <code>should_page</code> computes burn rates for all four windows and checks the fast pair first, then the slow pair. <code>budget_left</code> converts days to minutes, multiplies by (1 − slo) and subtracts the bad minutes.",
"<code>round((errors / total) / (1 - slo), 2) if total else 0.0</code>; <code>b = {w: burn_rate(e, t, slo) for w, (e, t) in windows.items()}</code>; <code>if b[\"1h\"] &gt;= 14.4 and b[\"5m\"] &gt;= 14.4: return \"fast\"</code>; similarly 6h/30m with 6. <code>round(days * 24 * 60 * (1 - slo) - bad_minutes, 1)</code>."]});
PX("ze17",{hz:[
"MTTD (time to detect) and MTTR (time to restore) are averages over incidents, measured from the start of the impact. The worst offender is the service with the most total downtime, which tells you where reliability work pays off most.",
"Return None for no incidents. Average <code>detected − start</code> and <code>resolved − start</code>. Accumulate downtime per service in a dict and pick the maximum, breaking ties alphabetically.",
"<code>down[s] = down.get(s, 0) + i[\"resolved\"] - i[\"start\"]</code>; <code>\"worst\": min(down, key=lambda s: (-down[s], s))</code>; round both means to 1."]});
PX("en13",{hz:[
"Subnet planning: each subnet needs the smallest power-of-two block whose size minus AWS's 5 reserved addresses covers its hosts. Placing the largest first, at the lowest free aligned position, avoids fragmentation. Two CIDRs overlap if either contains the other's start.",
"For each need (largest first, ties by name), find the prefix by shrinking from /32 until 2^(32 − prefix) − 5 ≥ hosts. Fail if it's bigger than the VPC. Iterate over the VPC's subnets of that prefix in order (<code>vpc.subnets(new_prefix=...)</code>) and take the first that doesn't overlap any used one.",
"<code>while 2 ** (32 - prefix) - 5 &lt; hosts: prefix -= 1</code>; <code>for cand in vpc.subnets(new_prefix=prefix): if not any(cand.overlaps(u) for u in used): ...; break</code> with an <code>else: raise ValueError</code>. <code>overlaps</code>: pairs <code>(str(a), str(b))</code> for <code>i, a</code> and <code>b in nets[i + 1:]</code> if <code>a.overlaps(b)</code>, sorted."]});
PX("ze18",{hz:[
"Security groups are stateful: if the inbound request is allowed, the reply is too. Network ACLs are stateless and evaluated per direction: the request against inbound rules with the server port, the reply against outbound rules with the client's ephemeral port. ACL rules are checked in rule-number order, first match wins, default deny.",
"Write a helper that sorts the ACL rules and returns whether the first rule whose port range contains the port allows it (False if none matches). Then check, in order: inbound ACL for the server port, security group for the server port, outbound ACL for the client port, reporting which one blocked.",
"<code>def nacl(rules, port): for _, lo, hi, action in sorted(rules): if lo &lt;= port &lt;= hi: return action == \"allow\"; return False</code>. Return \"nacl-in\", \"sg\" or \"nacl-out\" at the first failure, else \"allowed\"."]});
PX("en14",{hz:[
"IAM evaluation: a statement applies when an action pattern and a resource pattern match (with wildcards, case-sensitive). Any applicable Deny wins; otherwise any applicable Allow; otherwise the default deny. Broad wildcards in Allow statements (<code>*</code> or <code>service:*</code>) are least-privilege red flags.",
"Write <code>_matches</code> with <code>fnmatchcase</code> over the action list and the resource list. In <code>evaluate</code>, collect the matching statements and check for Deny, then Allow. For the wildcard report, collect actions from Allow statements that are <code>\"*\"</code> or end with <code>\":*\"</code>, de-duplicated and sorted.",
"<code>hits = [s for s in policies if _matches(s, action, resource)]</code>; <code>if any(s[\"effect\"] == \"Deny\" for s in hits): return \"ExplicitDeny\"</code>. <code>sorted({a for s in policies if s[\"effect\"] == \"Allow\" for a in s[\"action\"] if a == \"*\" or a.endswith(\":*\")})</code>."]});
PX("ze19",{hz:[
"Least privilege from usage: grant exactly the actions and resources that were used, collapsing many resources under a shared folder-like prefix into a wildcard so the policy stays readable. Granted-but-unused actions are candidates for removal.",
"Group resources by action in sets. For each action (sorted), sort its resources; if there are 3 or more, compute their common prefix, cut it back to the last \"/\", and if anything remains replace the list with prefix + \"*\". For unused, compare the granted list with the set of logged actions.",
"<code>pre = os.path.commonprefix(rs)</code>; <code>pre = pre[:pre.rfind(\"/\") + 1]</code>; <code>if pre: rs = [pre + \"*\"]</code>. <code>used = {a for a, _ in logs}</code>; <code>sorted(g for g in granted if g not in used)</code>."]});
PX("en15",{hz:[
"Rightsizing: estimate the vCPUs actually needed at peak (current vCPUs × p95 utilisation ÷ target utilisation) and pick the smallest size that provides them. The saving is the hourly price difference × 730 hours, which is negative if the instance must grow.",
"Build a lookup from size name to (vCPUs, price). For each instance compute the need, find the first size in the ladder with enough vCPUs (or the largest), and if it differs, record the recommendation and add the monthly price difference.",
"<code>need = SPEC[size][0] * p95 / target</code>; <code>new = next((n for n, c, _ in SIZES if c &gt;= need), SIZES[-1][0])</code>; <code>saving += (SPEC[size][1] - SPEC[new][1]) * 730</code>; return <code>recs, round(saving, 2)</code>."]});
PX("ze20",{hz:[
"A commitment is paid every hour whether used or not, at a discount; usage above it pays on demand. Committing too little leaves savings on the table; committing too much pays for idle capacity. Trying every integer level finds the optimum.",
"For a given commitment, sum over hours <code>commit × commit_price + max(0, u − commit) × od_price</code>. For the best level, evaluate every commitment from 0 to the peak usage and take the cheapest, preferring the smaller on ties.",
"<code>round(sum(commit * commit_price + max(0, u - commit) * od_price for u in usage), 2)</code>; <code>best = min(range(max(usage) + 1), key=lambda c: (cost(usage, c, od_price, commit_price), c))</code>."]});

}
