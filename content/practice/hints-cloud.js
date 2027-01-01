// Cloud and DevOps: each lesson's exercise (fill the blanks / fix the bugs) and new ladder problems so every lesson
// has an understand → use → think-it-through set. The hints are in content/hints/.
{
P({id:"xh18",tp:"eng",c:"cloud.intro",t:"Availability, downtime and who secures what (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Four small helpers for cloud planning. <code>serial(*ps)</code> is the availability of parts that must <i>all</i> work; <code>parallel(*ps)</code> is the availability of redundant copies where <i>any one</i> is enough. <code>downtime_minutes(a)</code> is the expected downtime per year (365 days), rounded. <code>who(model, layer)</code> looks up the shared responsibility table: with IaaS the provider owns only the hardware; with PaaS also the operating system and runtime; with SaaS everything except your data. Fill the blanks.`,
sig:"serial(*ps) / parallel(*ps) / downtime_minutes(a) / who(model, layer)",
st:R`def serial(*ps):
    r = 1
    for p in ps:
        r ___= p
    return r

def parallel(*ps):
    fail = 1
    for p in ps:
        fail *= ___ - p
    return 1 - fail

def downtime_minutes(a):
    return round((1 - a) * 365 * 24 * ___)

RESPONSIBLE = {
    "IaaS": {"hardware": "provider", "os": "customer", "app": "customer", "data": "customer"},
    "PaaS": {"hardware": "provider", "os": ___, "app": "customer", "data": "customer"},
    "SaaS": {"hardware": "provider", "os": "provider", "app": "provider", "data": "customer"},
}

def who(model, layer):
    return RESPONSIBLE[model][layer]`,
T:[["round(serial(0.99, 0.999), 5)","0.98901"],["round(parallel(0.99, 0.99), 6)","0.9999"],["[downtime_minutes(0.999), downtime_minutes(0.9999)]","[526, 53]"],["[who('IaaS', 'os'), who('PaaS', 'os'), who('SaaS', 'data')]","['customer', 'provider', 'customer']"],["round(serial(0.9995, parallel(0.995, 0.995, 0.995), 0.9999), 5)","0.9994"],["round(serial(), 3)","1"]],
h:["In series, availabilities multiply.","Each copy is down with probability 1 − p.","An hour has 60 minutes; PaaS runs the OS for you."],
sol:R`def serial(*ps):
    r = 1
    for p in ps:
        r *= p
    return r

def parallel(*ps):
    fail = 1
    for p in ps:
        fail *= 1 - p
    return 1 - fail

def downtime_minutes(a):
    return round((1 - a) * 365 * 24 * 60)

RESPONSIBLE = {
    "IaaS": {"hardware": "provider", "os": "customer", "app": "customer", "data": "customer"},
    "PaaS": {"hardware": "provider", "os": "provider", "app": "customer", "data": "customer"},
    "SaaS": {"hardware": "provider", "os": "provider", "app": "provider", "data": "customer"},
}

def who(model, layer):
    return RESPONSIBLE[model][layer]`,
why:`Serial and parallel availability is how you justify a multi-zone design in an interview: three zones at 99.5% in parallel are better than any single datacenter, while every extra component in the request path lowers the total. The table is the shared responsibility model in one line per service model.`,
w:["Add availabilities, or assume the provider secures everything.","Multiply in series, multiply failures in parallel, and look up who owns each layer.",["r *= p","fail *= 1 - p","× 60 for minutes","PaaS: provider runs the OS"],"Multiplying up-probabilities for redundant copies, which makes redundancy look harmful."]});

P({id:"xh19",tp:"eng",c:"cloud.aws",t:"Fix the thumbnail pipeline",d:"E",pr:1,kind:"bug",
p:`Uploads land in object storage under <code>uploads/</code>; every new object under that prefix sends an event to a queue. <code>process(queue, store, done)</code> is the worker: it receives messages until the queue is empty, makes a thumbnail with <code>make_thumb</code>, stores it at <code>thumb_key(key)</code> (<code>uploads/cat.jpg</code> → <code>thumbs/cat.jpg</code>), records the message id in <code>done</code>, deletes the message, and returns the keys it made thumbnails for. The queue delivers <b>at least once</b> (the same event id can arrive twice) and redelivers any message that isn't deleted, until it moves it to a dead-letter queue. A corrupt image raises <code>ValueError</code>; its message must not be deleted. There are three bugs.`,
sig:"thumb_key(key) / process(queue, store, done)",
st:R`def thumb_key(key):
    return "uploads/thumbs/" + key.split("/")[-1]

def make_thumb(data):
    if data == b"corrupt":
        raise ValueError("bad image")
    return b"thumb:" + data[:3]

def process(queue, store, done):
    made = []
    while True:
        msg = queue.receive()
        if msg is None:
            return made
        queue.delete(msg)
        try:
            thumb = make_thumb(store[msg["key"]])
        except ValueError:
            continue
        store.put(thumb_key(msg["key"]), thumb)
        made.append(msg["key"])
        done.add(msg["id"])`,
setup:R`class Queue:
    def __init__(self, msgs, max_receives=3):
        self.ready, self.hidden, self.dlq, self.max = [], [], [], max_receives
        for m in msgs:
            self.send(m)
    def send(self, m):
        self.ready.append([m, 0])
    def receive(self):
        if not self.ready:
            self.ready, self.hidden = self.hidden, []
        while self.ready:
            e = self.ready.pop(0)
            if e[1] >= self.max:
                self.dlq.append(e[0]["id"])
                continue
            e[1] += 1
            self.hidden.append(e)
            return e[0]
        return None
    def delete(self, m):
        self.hidden = [e for e in self.hidden if e[0] is not m]

class Store(dict):
    def __init__(self, files, queue):
        super().__init__(files)
        self.queue, self.events = queue, 0
    def put(self, key, data):
        self[key] = data
        if key.startswith("uploads/"):
            self.events += 1
            if self.events > 20:
                raise RuntimeError("too many events: the output re-triggers the pipeline")
            self.queue.send({"id": "auto" + str(self.events), "key": key})

def run(files, msgs):
    q = Queue(msgs)
    s = Store(files, q)
    made = process(q, s, set())
    return made, sorted(k for k in s if k.startswith("thumbs/")), q.dlq`,
T:[["thumb_key('uploads/cat.jpg')","'thumbs/cat.jpg'"],["run({'uploads/a.jpg': b'aaaa', 'uploads/b.jpg': b'bbbb'}, [{'id': 'e1', 'key': 'uploads/a.jpg'}, {'id': 'e2', 'key': 'uploads/b.jpg'}])","(['uploads/a.jpg', 'uploads/b.jpg'], ['thumbs/a.jpg', 'thumbs/b.jpg'], [])"],["run({'uploads/a.jpg': b'aaaa'}, [{'id': 'e1', 'key': 'uploads/a.jpg'}, {'id': 'e1', 'key': 'uploads/a.jpg'}])[0]","['uploads/a.jpg']"],["run({'uploads/a.jpg': b'aaaa', 'uploads/x.jpg': b'corrupt'}, [{'id': 'e1', 'key': 'uploads/x.jpg'}, {'id': 'e2', 'key': 'uploads/a.jpg'}])","(['uploads/a.jpg'], ['thumbs/a.jpg'], ['e1'])"],["(lambda d: (process(Queue([{'id': 'e9', 'key': 'uploads/a.jpg'}]), Store({'uploads/a.jpg': b'abc'}, Queue([])), d), d)[1])(set())","{'e9'}"]],
h:["Where do thumbnails go, and does writing there trigger the pipeline again?","When is it safe to delete a message?","What if the same event id arrives twice?"],
sol:R`def thumb_key(key):
    return "thumbs/" + key.split("/")[-1]

def make_thumb(data):
    if data == b"corrupt":
        raise ValueError("bad image")
    return b"thumb:" + data[:3]

def process(queue, store, done):
    made = []
    while True:
        msg = queue.receive()
        if msg is None:
            return made
        if msg["id"] in done:
            queue.delete(msg)
            continue
        try:
            thumb = make_thumb(store[msg["key"]])
        except ValueError:
            continue
        store.put(thumb_key(msg["key"]), thumb)
        made.append(msg["key"])
        done.add(msg["id"])
        queue.delete(msg)`,
why:`Every event-driven cloud pipeline needs these three habits: write outputs somewhere that doesn't trigger the input, delete (acknowledge) only after success so failures are retried and eventually dead-lettered, and make processing idempotent because delivery is at least once.`,
w:["Delete messages as soon as they arrive and trust exactly-once delivery.","Separate output prefix, idempotency check, delete after success.",["thumbs/ prefix","skip ids already in done","delete last"],"Writing results under the watched prefix: a recursive trigger that can run up a large bill in minutes."]});

P({id:"xh20",tp:"eng",c:"cloud.vm",t:"CPU quotas, instance choice and spot maths (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Helpers for running machines. <code>cpu_quota(cores, period_us=100000)</code> is the cgroup CPU quota in microseconds per period for a container limited to <code>cores</code>. <code>cheapest(types, cpu, mem)</code> returns the name of the cheapest instance type with at least that many vCPUs <b>and</b> GiB of memory (ties by name), or <code>None</code>. <code>spot_saving(on_demand, spot)</code> is the percentage saved, rounded to 1. <code>lost_work(interrupt_at, every)</code> is the work redone after an interruption when checkpoints are written every <code>every</code> hours. Fill the blanks.`,
sig:"cpu_quota(cores, period_us=100000) / cheapest(types, cpu, mem) / spot_saving(on_demand, spot) / lost_work(interrupt_at, every)",
st:R`def cpu_quota(cores, period_us=100000):
    return int(cores * ___)

def cheapest(types, cpu, mem):
    ok = [t for t in types if t["cpu"] >= cpu ___ t["mem"] >= mem]
    if not ok:
        return ___
    return min(ok, key=lambda t: (t["price"], t["name"]))["name"]

def spot_saving(on_demand, spot):
    return round(100 * (on_demand - spot) / ___, 1)

def lost_work(interrupt_at, every):
    return interrupt_at - (interrupt_at // every) * every`,
setup:R`TYPES = [{"name": "c.large", "cpu": 2, "mem": 4, "price": 0.085},
         {"name": "m.large", "cpu": 2, "mem": 8, "price": 0.096},
         {"name": "r.large", "cpu": 2, "mem": 16, "price": 0.126},
         {"name": "m.xlarge", "cpu": 4, "mem": 16, "price": 0.192}]`,
T:[["[cpu_quota(0.5), cpu_quota(2), cpu_quota(1, 50000)]","[50000, 200000, 50000]"],["[cheapest(TYPES, 2, 4), cheapest(TYPES, 2, 6), cheapest(TYPES, 3, 4)]","['c.large', 'm.large', 'm.xlarge']"],["cheapest(TYPES, 8, 4)","None"],["[spot_saving(0.096, 0.029), spot_saving(1.0, 0.1)]","[69.8, 90.0]"],["[lost_work(4.5, 1), lost_work(7, 2), lost_work(3, 3)]","[0.5, 1, 0]"]],
h:["Quota = cores × period.","A machine must satisfy both requirements.","Savings are relative to the on-demand price."],
sol:R`def cpu_quota(cores, period_us=100000):
    return int(cores * period_us)

def cheapest(types, cpu, mem):
    ok = [t for t in types if t["cpu"] >= cpu and t["mem"] >= mem]
    if not ok:
        return None
    return min(ok, key=lambda t: (t["price"], t["name"]))["name"]

def spot_saving(on_demand, spot):
    return round(100 * (on_demand - spot) / on_demand, 1)

def lost_work(interrupt_at, every):
    return interrupt_at - (interrupt_at // every) * every`,
why:`These numbers come up whenever you size workloads: a container's CPU limit is a quota per period (and the cause of throttling), instance choice must meet every resource need, and spot capacity is only cheap if checkpoints keep the redone work small.`,
w:["Pick the biggest machine to be safe.","Quota from cores × period; filter on CPU and memory; compare savings to on-demand; redo only since the last checkpoint.",["cores × period_us","cpu and mem","None when nothing fits","divide by on_demand"],"Using 'or' when filtering, so a machine with enough CPU but too little memory is chosen."]});

P({id:"xh21",tp:"eng",c:"cloud.docker",t:"Fix the Dockerfile generator",d:"E",pr:1,kind:"bug",
p:`<code>dockerfile(base, version, deps, cmd)</code> writes a Dockerfile for a Python app. It must produce exactly these lines: <code>FROM base:version</code>, <code>WORKDIR /app</code>, <code>COPY deps .</code>, <code>RUN pip install --no-cache-dir -r deps</code>, <code>COPY . .</code>, <code>USER 10001</code>, and <code>CMD</code> followed by the command as a JSON array. That order lets code changes reuse the cached dependency layer, pins the base image, and runs the app as a non-root user. The provided <code>lint</code> checks for the three problems. There are three bugs.`,
sig:"dockerfile(base, version, deps, cmd)",
st:R`import json

def dockerfile(base, version, deps, cmd):
    lines = ["FROM " + base,
             "WORKDIR /app",
             "COPY . .",
             "RUN pip install --no-cache-dir -r " + deps,
             "CMD " + json.dumps(cmd)]
    return "\n".join(lines)`,
setup:R`def lint(text):
    warns, copied_all, user = [], False, False
    for line in text.splitlines():
        ins, _, args = line.partition(" ")
        if ins == "FROM" and ":" not in args.split("/")[-1]:
            warns.append("unpinned-base")
        if ins == "COPY" and args.startswith(". "):
            copied_all = True
        if ins == "RUN" and "pip install" in args and copied_all:
            warns.append("copy-before-deps")
        if ins == "USER" and args not in ("root", "0"):
            user = True
    if not user:
        warns.append("runs-as-root")
    return warns`,
T:[["lint(dockerfile('python', '3.12-slim', 'requirements.txt', ['python', 'app.py']))","[]"],["dockerfile('python', '3.12-slim', 'requirements.txt', ['python', 'app.py']).splitlines()[0]","'FROM python:3.12-slim'"],["dockerfile('python', '3.12-slim', 'requirements.txt', ['python', 'app.py']).splitlines()[2:5]","['COPY requirements.txt .', 'RUN pip install --no-cache-dir -r requirements.txt', 'COPY . .']"],["dockerfile('python', '3.12', 'req.txt', ['gunicorn', 'app:app']).splitlines()[-2:]","['USER 10001', 'CMD [\"gunicorn\", \"app:app\"]']"],["len(dockerfile('python', '3.12', 'req.txt', ['python', 'a.py']).splitlines())","7"]],
h:["Where does the version go?","What should be copied before pip install?","Which user does the container run as?"],
sol:R`import json

def dockerfile(base, version, deps, cmd):
    lines = ["FROM " + base + ":" + version,
             "WORKDIR /app",
             "COPY " + deps + " .",
             "RUN pip install --no-cache-dir -r " + deps,
             "COPY . .",
             "USER 10001",
             "CMD " + json.dumps(cmd)]
    return "\n".join(lines)`,
why:`These three fixes are what reviewers look for first in any Dockerfile: reproducible base images, a cache-friendly order that turns minute-long rebuilds into seconds, and not running as root so a compromised app has less power.`,
w:["Copy everything first and let the image run as root.","Pin, copy the manifest and install, then copy code, then drop privileges.",["FROM base:version","COPY deps . before RUN","COPY . . after RUN","USER 10001"],"Copying the source before installing dependencies, so every code change re-downloads all packages."]});

P({id:"xh22",tp:"eng",c:"cloud.k8s",t:"Reconcile, route and autoscale (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Three pieces of Kubernetes logic. <code>reconcile(desired, pods)</code>: pods are <code>(name, image, status)</code>; delete every pod that has failed or runs the wrong image, then create pods or delete the extra healthy ones (highest names last) so exactly <code>replicas</code> remain. <code>endpoints(pods)</code>: given <code>(name, ready)</code> pairs, the names a Service routes traffic to. <code>hpa(current, metric, target, lo, hi)</code>: the autoscaler's desired replicas, <code>ceil(current × metric / target)</code> clamped to <code>[lo, hi]</code>. Fill the blanks.`,
sig:"reconcile(desired, pods) / endpoints(pods) / hpa(current, metric, target, lo, hi)",
st:R`import math

def reconcile(desired, pods):
    bad = [n for n, img, st in pods if st == "Failed" or img ___ desired["image"]]
    good = [n for n, img, st in pods if n not in bad]
    actions = [("delete", n) for n in bad]
    if len(good) < desired["replicas"]:
        actions += [("create", desired["image"])] * (desired["replicas"] - len(good))
    else:
        actions += [("delete", n) for n in sorted(good)[desired[___]:]]
    return actions

def endpoints(pods):
    return [n for n, ready in pods if ___]

def hpa(current, metric, target, lo, hi):
    return max(lo, min(hi, math.___(current * metric / target)))`,
setup:R`PODS = [("web-1", "v2", "Running"), ("web-2", "v1", "Running"), ("web-3", "v2", "Failed"), ("web-4", "v2", "Running")]`,
T:[["reconcile({'replicas': 3, 'image': 'v2'}, PODS)","[('delete', 'web-2'), ('delete', 'web-3'), ('create', 'v2')]"],["reconcile({'replicas': 1, 'image': 'v2'}, PODS)","[('delete', 'web-2'), ('delete', 'web-3'), ('delete', 'web-4')]"],["reconcile({'replicas': 2, 'image': 'v2'}, [('a', 'v2', 'Running'), ('b', 'v2', 'Pending')])","[]"],["endpoints([('web-1', True), ('web-2', False), ('web-3', True)])","['web-1', 'web-3']"],["[hpa(4, 90, 60, 2, 10), hpa(4, 20, 60, 2, 10), hpa(8, 300, 60, 2, 10)]","[6, 2, 10]"]],
h:["A pod is bad if it failed or its image differs.","Keep the first <code>replicas</code> healthy pods.","Round the autoscaler's estimate up."],
sol:R`import math

def reconcile(desired, pods):
    bad = [n for n, img, st in pods if st == "Failed" or img != desired["image"]]
    good = [n for n, img, st in pods if n not in bad]
    actions = [("delete", n) for n in bad]
    if len(good) < desired["replicas"]:
        actions += [("create", desired["image"])] * (desired["replicas"] - len(good))
    else:
        actions += [("delete", n) for n in sorted(good)[desired["replicas"]:]]
    return actions

def endpoints(pods):
    return [n for n, ready in pods if ready]

def hpa(current, metric, target, lo, hi):
    return max(lo, min(hi, math.ceil(current * metric / target)))`,
why:`Reconcile loops, readiness-gated endpoints and proportional autoscaling are the three mechanisms behind "Kubernetes keeps my app running and sized". Writing them once makes the behaviour of a real cluster easy to predict.`,
w:["Restart everything when something looks wrong.","Diff desired vs actual, route only to ready pods, scale proportionally and clamp.",["img != desired image","sorted(good)[replicas:]","filter on ready","math.ceil then clamp"],"Rounding the HPA estimate down, which leaves the service under-provisioned at exactly the wrong time."]});

// ---------- new ladder problems ----------
P({id:"nh28",tp:"eng",c:"cloud.intro",t:"Survive losing an availability zone",d:"H",pr:2,
p:`Instances are spread evenly over availability zones. Write <code>per_zone(peak, per_instance, zones, util_pct=70)</code>: the fewest instances per zone so that after losing <b>any one</b> zone, the remaining instances running at most <code>util_pct</code>% of their capacity still handle <code>peak</code> requests per second (raise <code>ValueError</code> for fewer than 2 zones). Then <code>cheapest(peak, per_instance, max_zones, util_pct=70)</code>: try 2 to <code>max_zones</code> zones and return <code>(zones, per_zone, total)</code> with the fewest total instances (ties: fewer zones). Finally <code>k_of_n(p, n, k)</code>: the probability that at least <code>k</code> of <code>n</code> independent zones, each up with probability <code>p</code>, are up, rounded to 6 decimals.`,
sig:"per_zone(peak, per_instance, zones, util_pct=70) / cheapest(peak, per_instance, max_zones, util_pct=70) / k_of_n(p, n, k)",st:R`def per_zone(peak, per_instance, zones, util_pct=70):
    pass

def cheapest(peak, per_instance, max_zones, util_pct=70):
    pass

def k_of_n(p, n, k):
    pass`,
setup:R`def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
cons:["All capacities and peaks are positive integers","util_pct is an integer from 1 to 100"],
T:[["per_zone(1000, 100, 3)","8"],["per_zone(1000, 100, 2)","15"],["per_zone(1400, 100, 3)","10"],["[cheapest(1000, 100, 3), cheapest(1000, 100, 4)]","[(3, 8, 24), (4, 5, 20)]"],["err(lambda: per_zone(10, 1, 1))","'ValueError'"],["[k_of_n(0.99, 3, 2), k_of_n(0.99, 3, 3), k_of_n(0.9, 1, 1)]","[0.999702, 0.970299, 0.9]"],["cheapest(10, 100, 5)","(2, 1, 2)"]],
h:["After losing a zone, zones − 1 zones remain; use integer ceiling division to avoid float surprises."],
sol:R`import math

def per_zone(peak, per_instance, zones, util_pct=70):
    if zones < 2:
        raise ValueError("need at least two zones to survive losing one")
    return -(-peak * 100 // (per_instance * util_pct * (zones - 1)))

def cheapest(peak, per_instance, max_zones, util_pct=70):
    options = []
    for z in range(2, max_zones + 1):
        pz = per_zone(peak, per_instance, z, util_pct)
        options.append((z, pz, z * pz))
    return min(options, key=lambda r: (r[2], r[0]))

def k_of_n(p, n, k):
    return round(sum(math.comb(n, i) * p ** i * (1 - p) ** (n - i) for i in range(k, n + 1)), 6)`,
why:`This is the arithmetic behind "deploy across three zones": surviving a zone loss without emergency scaling costs 50% extra capacity with three zones but 100% with two. AWS calls this static stability, and it's a common follow-up in system design interviews.`,
w:["Put N instances in each zone where N alone handles the peak.","Size so the surviving zones carry the peak at the target utilisation; compare zone counts by total.",["survivors = zones − 1","integer ceiling division","min by (total, zones)","binomial sum for k-of-n"],"Sizing each zone for the whole peak, which wastes capacity, or for peak / zones, which falls over when a zone is lost."]});

P({id:"nh29",tp:"eng",c:"cloud.aws",t:"List a bucket like S3 does",d:"E",pr:1,
p:`Object storage has no folders, only keys. Write <code>list_objects(keys, prefix="", delimiter="/")</code> returning <code>(objects, prefixes)</code>, both sorted: of the keys that start with <code>prefix</code>, those with no <code>delimiter</code> after the prefix are objects; for the others, the part up to and including the first delimiter after the prefix is a common prefix (each listed once). With <code>delimiter=None</code>, every matching key is an object and there are no prefixes.`,
sig:"list_objects(keys, prefix='', delimiter='/')",st:R`def list_objects(keys, prefix="", delimiter="/"):
    pass`,
setup:R`KEYS = ["photos/2024/a.jpg", "photos/2024/b.jpg", "photos/2025/jan/c.jpg", "photos/index.html", "logs/app.log", "readme.txt"]`,
cons:["Up to 10⁵ keys"],
T:[["list_objects(KEYS)","(['readme.txt'], ['logs/', 'photos/'])"],["list_objects(KEYS, 'photos/')","(['photos/index.html'], ['photos/2024/', 'photos/2025/'])"],["list_objects(KEYS, 'photos/2025/')","([], ['photos/2025/jan/'])"],["list_objects(KEYS, 'photos/20', None)","(['photos/2024/a.jpg', 'photos/2024/b.jpg', 'photos/2025/jan/c.jpg'], [])"],["list_objects(KEYS, 'nothing/')","([], [])"]],
h:["Look only at the part of each key after the prefix."],
sol:R`def list_objects(keys, prefix="", delimiter="/"):
    objects, prefixes = [], set()
    for k in keys:
        if not k.startswith(prefix):
            continue
        rest = k[len(prefix):]
        if delimiter and delimiter in rest:
            prefixes.add(prefix + rest.split(delimiter, 1)[0] + delimiter)
        else:
            objects.append(k)
    return sorted(objects), sorted(prefixes)`,
why:`Knowing that keys are flat explains several S3 behaviours: "renaming a folder" means copying every object, listing is by prefix, and key design (for example dates in the prefix) decides how easily you can list and expire data.`,
w:["Treat slashes as real directories.","Filter by prefix; split the remainder at the first delimiter into a common prefix, otherwise an object.",["remainder after prefix","first delimiter → common prefix","set for prefixes","delimiter None → flat listing"],"Splitting at the last delimiter instead of the first, which lists deep keys as if they were one level down."]});

P({id:"nh30",tp:"eng",c:"cloud.aws",t:"Simulate a queue: visibility timeout and dead letters",d:"H",pr:2,
p:`Simulate an SQS-style queue. Messages are named in queue order. Each starts visible at time 0 with 0 receives. Process <code>events</code> in order: <code>("recv", t, worker)</code> takes the first message (in queue order) that isn't deleted or dead-lettered and whose visible time is ≤ t; if it has already been received <code>max_receives</code> times it's moved to the dead-letter queue instead and the search continues; otherwise its receive count goes up, it becomes invisible until <code>t + visibility</code>, and the worker gets it. Log <code>(worker, message)</code> for each recv, or <code>(worker, None)</code>. <code>("del", t, message)</code> deletes the message for good. <code>("extend", t, message, seconds)</code> sets its visible time to <code>t + seconds</code> (a worker asking for more time). Write <code>run(messages, events, visibility=30, max_receives=3)</code> returning <code>(log, dead_letters)</code>, dead letters in the order moved.`,
sig:"run(messages, events, visibility=30, max_receives=3)",st:R`def run(messages, events, visibility=30, max_receives=3):
    pass`,
cons:["Up to 10⁴ messages and 10⁵ events","Times are non-decreasing"],
T:[["run(['a', 'b'], [('recv', 0, 'w1'), ('recv', 0, 'w2'), ('recv', 1, 'w3')])","([('w1', 'a'), ('w2', 'b'), ('w3', None)], [])"],["run(['a'], [('recv', 0, 'w1'), ('recv', 10, 'w2'), ('recv', 30, 'w2')])","([('w1', 'a'), ('w2', None), ('w2', 'a')], [])"],["run(['a'], [('recv', 0, 'w1'), ('del', 5, 'a'), ('recv', 40, 'w2')])","([('w1', 'a'), ('w2', None)], [])"],["run(['a'], [('recv', 0, 'w1'), ('extend', 20, 'a', 60), ('recv', 35, 'w2'), ('recv', 80, 'w2')])","([('w1', 'a'), ('w2', None), ('w2', 'a')], [])"],["run(['bad', 'ok'], [('recv', 0, 'w'), ('recv', 30, 'w'), ('recv', 60, 'w'), ('recv', 90, 'w')], max_receives=2)","([('w', 'bad'), ('w', 'bad'), ('w', 'ok'), ('w', 'ok')], ['bad'])"],["run(['x'], [('recv', 0, 'w'), ('recv', 10, 'v')], visibility=5)","([('w', 'x'), ('v', 'x')], [])"]],
h:["Keep per-message state: visible_at, receives, and whether it's gone."],
sol:R`def run(messages, events, visibility=30, max_receives=3):
    state = {m: [0, 0, False] for m in messages}
    log, dead = [], []
    for ev in events:
        kind, t = ev[0], ev[1]
        if kind == "recv":
            got = None
            for m in messages:
                v, n, gone = state[m]
                if gone or v > t:
                    continue
                if n >= max_receives:
                    state[m][2] = True
                    dead.append(m)
                    continue
                state[m][0], state[m][1] = t + visibility, n + 1
                got = m
                break
            log.append((ev[2], got))
        elif kind == "del":
            state[ev[2]][2] = True
        elif kind == "extend":
            state[ev[2]][0] = t + ev[3]
    return log, dead`,
why:`Visibility timeouts, redelivery and dead-letter queues are how managed queues stay reliable without exactly-once delivery. Simulating them makes the failure modes concrete: a timeout shorter than the job causes duplicate processing, and a missing DLQ lets one bad message loop forever.`,
w:["Pop messages off the queue on receive.","Track visible time and receive count per message; hide on receive, dead-letter after the limit, extend on request.",["hide until t + visibility","skip deleted or not yet visible","dead-letter at max_receives and keep scanning","extend resets visible time"],"Removing a message on receive, which loses it whenever a worker crashes."]});

P({id:"nh31",tp:"eng",c:"cloud.vm",t:"How many VMs or containers fit on a host?",d:"E",pr:1,
p:`A host has <code>host_mem</code> MB of memory. Each VM needs its app's memory plus a guest OS overhead (<code>vm_overhead</code> MB); each container needs its app's memory plus a small runtime overhead (<code>ct_overhead</code> MB). Write <code>density(host_mem, app_mem, vm_overhead=512, ct_overhead=10)</code> returning <code>(vms, containers)</code>: how many identical copies of the app fit each way, and <code>boot_time(n, each_s, parallel)</code>: seconds to start <code>n</code> instances when <code>parallel</code> can start at once, each taking <code>each_s</code> seconds.`,
sig:"density(host_mem, app_mem, vm_overhead=512, ct_overhead=10) / boot_time(n, each_s, parallel)",st:R`def density(host_mem, app_mem, vm_overhead=512, ct_overhead=10):
    pass

def boot_time(n, each_s, parallel):
    pass`,
T:[["density(16384, 200)","(23, 78)"],["density(16384, 4000)","(3, 4)"],["density(1000, 2000)","(0, 0)"],["[boot_time(10, 40, 4), boot_time(10, 0.5, 4), boot_time(0, 40, 4)]","[120, 1.5, 0]"]],
h:["Integer division by the per-copy memory; batches of parallel starts."],
sol:R`def density(host_mem, app_mem, vm_overhead=512, ct_overhead=10):
    return host_mem // (app_mem + vm_overhead), host_mem // (app_mem + ct_overhead)

def boot_time(n, each_s, parallel):
    return -(-n // parallel) * each_s`,
why:`This is the quick version of "why containers?": for small services you fit several times more copies per host and start them in seconds instead of minutes. For large apps the advantage shrinks, which is why the decision is about isolation and operations as much as density.`,
w:["Assume VMs and containers cost the same.","Divide memory by per-copy needs; start in batches.",["app + overhead per copy","floor division for fit","ceil(n / parallel) batches"],"Forgetting the guest OS overhead, which makes VMs look as dense as containers."]});

P({id:"nh32",tp:"eng",c:"cloud.vm",t:"Spot instances: when does the job finish?",d:"H",pr:2,
p:`A job needs <code>work</code> minutes of computation on spot capacity. After every <code>interval</code> minutes of new work it writes a checkpoint taking <code>cost</code> minutes (no checkpoint after the final piece). Interruptions happen at the wall-clock minutes in <code>interrupts</code> (sorted): an interruption at minute x kills the attempt if it falls in <code>[start, end)</code> of the current piece (including its checkpoint); progress falls back to the last completed checkpoint and the job resumes at <code>x + restart</code>. Interruptions before the current start (for example during a restart) are ignored. Write <code>finish(work, interval, cost, interrupts, restart=0)</code> returning the minute the job completes, and <code>best_interval(work, cost, interrupts, candidates, restart=0)</code> returning the candidate interval with the earliest finish (ties: the smaller interval).`,
sig:"finish(work, interval, cost, interrupts, restart=0) / best_interval(work, cost, interrupts, candidates, restart=0)",st:R`def finish(work, interval, cost, interrupts, restart=0):
    pass

def best_interval(work, cost, interrupts, candidates, restart=0):
    pass`,
cons:["work, interval and cost are positive integers","Up to 10⁴ interruptions"],
T:[["finish(100, 30, 5, [])","115"],["finish(100, 30, 5, [50])","130"],["finish(100, 100, 5, [50])","150"],["finish(100, 30, 5, [50], restart=10)","140"],["finish(60, 30, 5, [34, 35])","100"],["best_interval(100, 5, [50, 120, 170], [10, 25, 50, 100])","25"],["best_interval(100, 5, [], [10, 25, 50, 100])","100"]],
h:["Simulate piece by piece: each piece is (work + checkpoint) long, and check for the first interruption inside it."],
sol:R`def finish(work, interval, cost, interrupts, restart=0):
    t = saved = i = 0
    xs = interrupts
    while True:
        seg = min(interval, work - saved)
        last = saved + seg == work
        need = seg + (0 if last else cost)
        while i < len(xs) and xs[i] < t:
            i += 1
        if i < len(xs) and xs[i] < t + need:
            t = xs[i] + restart
            i += 1
            continue
        t += need
        saved += seg
        if last:
            return t

def best_interval(work, cost, interrupts, candidates, restart=0):
    return min(candidates, key=lambda c: (finish(work, c, cost, interrupts, restart), c))`,
why:`Spot capacity can cut compute bills by up to 90%, but only for work that tolerates interruption. This model shows the trade-off engineers tune in batch systems, ML training and rendering farms: checkpoint too rarely and interruptions waste hours; too often and the checkpoints themselves dominate.`,
w:["Restart from zero after each interruption.","Simulate pieces of work plus checkpoint; on interruption, fall back to the last checkpoint and resume after the restart delay.",["piece = min(interval, remaining) + cost unless last","interruptions in [t, t + need) kill the piece","skip interruptions before t","pick the interval with the earliest finish"],"Counting a checkpoint as saved when the interruption hits while it's being written."]});

P({id:"nh33",tp:"eng",c:"cloud.docker",t:"Parse an image reference",d:"E",pr:1,
p:`Write <code>parse_ref(ref)</code> returning a dict with <code>registry</code>, <code>repository</code>, <code>tag</code> and <code>digest</code>. Rules: a digest follows <code>@</code>. The first slash-separated part is a registry only if there is more than one part and it contains a <code>.</code> or <code>:</code> or is <code>localhost</code>; otherwise the registry is <code>docker.io</code>. On <code>docker.io</code>, a repository without a slash gets the <code>library/</code> namespace. A tag follows the last <code>:</code> of the last path part. With no tag, the tag is <code>latest</code> unless there's a digest (then <code>None</code>); digest is <code>None</code> when absent.`,
sig:"parse_ref(ref)",st:R`def parse_ref(ref):
    pass`,
T:[["parse_ref('nginx')","{'registry': 'docker.io', 'repository': 'library/nginx', 'tag': 'latest', 'digest': None}"],["parse_ref('python:3.12-slim')['tag']","'3.12-slim'"],["parse_ref('ghcr.io/acme/api:v1.4.2')","{'registry': 'ghcr.io', 'repository': 'acme/api', 'tag': 'v1.4.2', 'digest': None}"],["parse_ref('localhost:5000/team/web')","{'registry': 'localhost:5000', 'repository': 'team/web', 'tag': 'latest', 'digest': None}"],["parse_ref('bitnami/redis@sha256:abc123')","{'registry': 'docker.io', 'repository': 'bitnami/redis', 'tag': None, 'digest': 'sha256:abc123'}"],["parse_ref('localhost/app')['registry']","'localhost'"]],
h:["Split off the digest first, then the registry, then the tag from the last part."],
sol:R`def parse_ref(ref):
    rest, _, digest = ref.partition("@")
    parts = rest.split("/")
    first = parts[0]
    if len(parts) > 1 and ("." in first or ":" in first or first == "localhost"):
        registry = parts.pop(0)
    else:
        registry = "docker.io"
    name, _, tag = parts[-1].partition(":")
    parts[-1] = name
    repo = "/".join(parts)
    if registry == "docker.io" and "/" not in repo:
        repo = "library/" + repo
    return {"registry": registry, "repository": repo,
            "tag": tag or (None if digest else "latest"), "digest": digest or None}`,
why:`Knowing how references resolve avoids real incidents: an unqualified name pulls from Docker Hub (rate limits, typo-squatting), <code>latest</code> silently changes, and only a digest guarantees every node runs the same bytes.`,
w:["Split on the first colon.","Digest first, then registry by its shape, then the tag from the last path part, then defaults.",["partition('@') for digest","registry: has . or : or is localhost","tag from last part only","library/ and latest defaults"],"Treating the port in registry:5000 as a tag."]});

P({id:"nh34",tp:"eng",c:"cloud.docker",t:"Flatten image layers like an overlay filesystem",d:"H",pr:2,
p:`An image is a list of layers, lowest first; each layer maps absolute paths to sizes in MB. Two markers delete things from lower layers: a file named <code>.wh.NAME</code> hides <code>DIR/NAME</code> and everything under it (a whiteout), and a file named <code>.wh..wh..opq</code> in <code>DIR</code> hides everything that lower layers put under <code>DIR</code> (an opaque directory). Within one layer, apply its markers before adding its files. Write <code>flatten(layers)</code> returning the visible files as a dict path → size, <code>pull_size(layers)</code>: the total size of all non-marker entries, and <code>wasted(layers)</code>: how many MB are pulled but not visible.`,
sig:"flatten(layers) / pull_size(layers) / wasted(layers)",st:R`def flatten(layers):
    pass

def pull_size(layers):
    pass

def wasted(layers):
    pass`,
setup:R`IMG = [{"/bin/sh": 1, "/usr/lib/libc.so": 2, "/var/cache/apt/pkgs.bin": 80},
       {"/app/app.py": 1, "/app/data/big.csv": 300},
       {"/var/cache/apt/.wh.pkgs.bin": 0, "/app/.wh.data": 0},
       {"/app/app.py": 2, "/etc/conf": 1}]
OPQ = [{"/srv/a": 5, "/srv/b": 5, "/srv2/c": 1}, {"/srv/.wh..wh..opq": 0, "/srv/new": 2}]`,
cons:["Up to 10⁴ entries per layer"],
T:[["flatten(IMG)","{'/bin/sh': 1, '/usr/lib/libc.so': 2, '/app/app.py': 2, '/etc/conf': 1}"],["pull_size(IMG)","387"],["wasted(IMG)","381"],["flatten(OPQ)","{'/srv2/c': 1, '/srv/new': 2}"],["wasted(OPQ)","10"],["flatten([]), pull_size([])","({}, 0)"]],
h:["Keep a dict for the view; a whiteout deletes a path and every key starting with path + '/'."],
sol:R`def _is_marker(path):
    return path.rpartition("/")[2].startswith(".wh.")

def flatten(layers):
    view = {}
    for layer in layers:
        for path in layer:
            d, _, name = path.rpartition("/")
            if name == ".wh..wh..opq":
                for k in [k for k in view if k.startswith(d + "/")]:
                    del view[k]
            elif name.startswith(".wh."):
                target = d + "/" + name[4:]
                for k in [k for k in view if k == target or k.startswith(target + "/")]:
                    del view[k]
        for path, size in layer.items():
            if not _is_marker(path):
                view[path] = size
    return view

def pull_size(layers):
    return sum(size for layer in layers for path, size in layer.items() if not _is_marker(path))

def wasted(layers):
    return pull_size(layers) - sum(flatten(layers).values())`,
why:`This is exactly how Docker's overlay storage presents an image, and it explains the most common image-size mistake: a 300 MB file deleted in a later RUN still costs 300 MB on every pull. Clean up in the same step, or copy only what you need into a fresh stage.`,
w:["Assume deleted files shrink the image.","Apply each layer's whiteouts and opaque markers to the view, then add its files; waste = pulled − visible.",["markers before files in each layer","whiteout removes path and its subtree","opaque removes lower contents of the directory","pull counts every non-marker entry"],"Matching subtree paths without the trailing slash, so deleting /app/data also deletes /app/database."]});

P({id:"nh35",tp:"eng",c:"cloud.k8s",t:"Parse resource quantities and check a fit",d:"E",pr:1,
p:`Kubernetes writes CPU in cores (<code>"2"</code>, <code>"0.5"</code>) or millicores (<code>"250m"</code>), and memory in bytes with suffixes: binary <code>Ki</code>, <code>Mi</code>, <code>Gi</code> (powers of 1024) and decimal <code>k</code>, <code>M</code>, <code>G</code> (powers of 1000). Write <code>cpu_m(q)</code> returning millicores as an int, <code>mem_bytes(q)</code> returning bytes as an int, and <code>fits(node, pods, pod)</code>: True if the new pod's requests plus the requests of the pods already on the node stay within the node's allocatable CPU and memory. Each is a dict with <code>"cpu"</code> and <code>"memory"</code>.`,
sig:"cpu_m(q) / mem_bytes(q) / fits(node, pods, pod)",st:R`def cpu_m(q):
    pass

def mem_bytes(q):
    pass

def fits(node, pods, pod):
    pass`,
setup:R`NODE = {"cpu": "4", "memory": "8Gi"}
ON = [{"cpu": "1500m", "memory": "3Gi"}, {"cpu": "1", "memory": "2048Mi"}]`,
T:[["[cpu_m('250m'), cpu_m('2'), cpu_m('0.5'), cpu_m('1.25')]","[250, 2000, 500, 1250]"],["[mem_bytes('1Ki'), mem_bytes('128Mi'), mem_bytes('1Gi'), mem_bytes('500M'), mem_bytes('2k'), mem_bytes('4096')]","[1024, 134217728, 1073741824, 500000000, 2000, 4096]"],["fits(NODE, ON, {'cpu': '1500m', 'memory': '3Gi'})","True"],["fits(NODE, ON, {'cpu': '1600m', 'memory': '1Gi'})","False"],["fits(NODE, ON, {'cpu': '100m', 'memory': '3073Mi'})","False"],["fits(NODE, [], {'cpu': '4', 'memory': '8Gi'})","True"]],
h:["Check two-letter suffixes before one-letter ones."],
sol:R`UNITS = [("Ki", 1024), ("Mi", 1024 ** 2), ("Gi", 1024 ** 3), ("k", 1000), ("M", 1000 ** 2), ("G", 1000 ** 3)]

def cpu_m(q):
    return int(q[:-1]) if q.endswith("m") else round(float(q) * 1000)

def mem_bytes(q):
    for suffix, mult in UNITS:
        if q.endswith(suffix):
            return int(q[:-len(suffix)]) * mult
    return int(q)

def fits(node, pods, pod):
    all_pods = pods + [pod]
    cpu = sum(cpu_m(p["cpu"]) for p in all_pods)
    mem = sum(mem_bytes(p["memory"]) for p in all_pods)
    return cpu <= cpu_m(node["cpu"]) and mem <= mem_bytes(node["memory"])`,
why:`Reading quantities correctly prevents classic mistakes: writing <code>memory: 1G</code> when you meant Gi, or <code>cpu: 100</code> (100 cores!) instead of <code>100m</code>. And "fits" is by requests, which is why a node can be 'full' while mostly idle.`,
w:["Compare the numbers as written, ignoring units.","Normalise to millicores and bytes, sum requests, compare with allocatable.",["m suffix = millicores","Ki/Mi/Gi powers of 1024; k/M/G powers of 1000","check two-letter suffixes first","sum existing + new"],"Checking 'M' before 'Mi', so '128Mi' fails to parse or gets the wrong multiplier."]});

P({id:"nh36",tp:"eng",c:"cloud.k8s",t:"A tiny Kubernetes scheduler",d:"H",pr:2,
p:`Schedule pods one at a time, in order. Nodes: <code>{"name", "cpu", "mem", "labels", "taints"}</code> (cpu in millicores, mem in MiB, taints a list of strings). Pods: <code>{"name", "cpu", "mem", "selector", "tolerations"}</code>. <b>Filter</b>: a node is feasible if its free CPU and memory (capacity minus pods already placed there) cover the pod's requests, every <code>selector</code> key/value matches the node's labels, and every node taint is in the pod's tolerations. <b>Score</b> (least allocated): the average of the free CPU fraction and free memory fraction <i>after</i> placing the pod; the highest score wins, ties by node name. A pod with no feasible node stays pending (<code>None</code>). Write <code>schedule(nodes, pods)</code> returning a dict pod name → node name or None. Use exact fractions to compare scores.`,
sig:"schedule(nodes, pods)",st:R`def schedule(nodes, pods):
    pass`,
setup:R`def node(name, cpu, mem, labels=None, taints=None):
    return {"name": name, "cpu": cpu, "mem": mem, "labels": labels or {}, "taints": taints or []}

def pod(name, cpu, mem, selector=None, tolerations=None):
    return {"name": name, "cpu": cpu, "mem": mem, "selector": selector or {}, "tolerations": tolerations or []}

NODES = [node("a", 4000, 8192, {"zone": "z1"}), node("b", 4000, 8192, {"zone": "z2"}),
         node("gpu", 8000, 32768, {"zone": "z1", "gpu": "yes"}, ["gpu-only"])]`,
cons:["Up to 500 nodes and 5000 pods"],
T:[["schedule(NODES, [pod('p1', 1000, 1024)])","{'p1': 'a'}"],["schedule(NODES, [pod('p1', 1000, 1024), pod('p2', 1000, 1024)])","{'p1': 'a', 'p2': 'b'}"],["schedule(NODES, [pod('p1', 1000, 1024, {'zone': 'z2'}), pod('p2', 500, 512, {'zone': 'z2'})])","{'p1': 'b', 'p2': 'b'}"],["schedule(NODES, [pod('train', 2000, 4096, {'gpu': 'yes'})])","{'train': None}"],["schedule(NODES, [pod('train', 2000, 4096, {'gpu': 'yes'}, ['gpu-only'])])","{'train': 'gpu'}"],["schedule(NODES, [pod('big', 5000, 1024)])","{'big': None}"],["schedule(NODES, [pod('x', 3000, 1024), pod('y', 2000, 1024), pod('z', 2000, 1024)])","{'x': 'a', 'y': 'b', 'z': 'b'}"]],
h:["Track used CPU and memory per node as you place pods; compute scores with fractions.Fraction."],
sol:R`from fractions import Fraction

def schedule(nodes, pods):
    used = {n["name"]: [0, 0] for n in nodes}
    out = {}
    for p in pods:
        feasible = []
        for n in nodes:
            u = used[n["name"]]
            free_cpu, free_mem = n["cpu"] - u[0], n["mem"] - u[1]
            if free_cpu < p["cpu"] or free_mem < p["mem"]:
                continue
            if any(n["labels"].get(k) != v for k, v in p["selector"].items()):
                continue
            if any(t not in p["tolerations"] for t in n["taints"]):
                continue
            score = (Fraction(free_cpu - p["cpu"], n["cpu"]) + Fraction(free_mem - p["mem"], n["mem"])) / 2
            feasible.append((-score, n["name"]))
        if not feasible:
            out[p["name"]] = None
            continue
        best = min(feasible)[1]
        out[p["name"]] = best
        used[best][0] += p["cpu"]
        used[best][1] += p["mem"]
    return out`,
why:`Filter-then-score is the heart of every cluster scheduler (Kubernetes, Nomad, Borg). Writing one explains everyday puzzles: why a pod is Pending with plenty of total free capacity, why GPU nodes stay empty, and why requests, not actual usage, decide placement.`,
w:["Put each pod on the first node with room.","Filter by resources, selector and taints; score by least allocated after placement; update usage.",["free = capacity − placed requests","selector must match labels","every taint tolerated","max score, ties by name; Fraction for exactness"],"Scoring before subtracting the pod's own request, or comparing float scores that tie only approximately."]});

P({id:"xh23",tp:"eng",c:"cloud.serverless",t:"Concurrency, cost and warm reuse (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Serverless arithmetic and one habit. <code>concurrency(rps, duration_ms)</code> uses Little's law and rounds <b>up</b>. <code>monthly_cost(requests, avg_ms, memory_mb, gb_s_price, per_million)</code> bills memory × duration in GB-seconds (memory in MB, 1 GB = 1024 MB) plus a fee per million requests, rounded to 2. <code>get_client()</code> creates the database client once per instance and reuses it on every warm invocation; <code>connections</code> counts how many were created. Fill the blanks.`,
sig:"concurrency(rps, duration_ms) / monthly_cost(...) / handler(event)",
st:R`import math

def concurrency(rps, duration_ms):
    return math.___(rps * duration_ms / 1000)

def monthly_cost(requests, avg_ms, memory_mb, gb_s_price, per_million):
    gb_s = requests * avg_ms / 1000 * memory_mb / ___
    return round(gb_s * gb_s_price + requests / ___ * per_million, 2)

_client = None
connections = 0

def get_client():
    ___ _client, connections
    if _client is None:
        connections += 1
        _client = {"id": connections}
    return _client

def handler(event):
    return {"status": 200, "client": get_client()["id"], "echo": event}`,
T:[["[concurrency(500, 200), concurrency(10, 250), concurrency(1, 1)]","[100, 3, 1]"],["monthly_cost(3_000_000, 120, 512, 0.0000166667, 0.20)","3.6"],["monthly_cost(1_000_000, 1000, 1024, 0.0000166667, 0.20)","16.87"],["(lambda: ([handler(i)['client'] for i in range(3)], connections))()","([1, 1, 1], 1)"],["handler('ping')['echo']","'ping'"]],
h:["Round up: you can't run part of an instance.","Convert MB to GB, and count requests in millions.","Assigning to a module-level name inside a function needs a declaration."],
sol:R`import math

def concurrency(rps, duration_ms):
    return math.ceil(rps * duration_ms / 1000)

def monthly_cost(requests, avg_ms, memory_mb, gb_s_price, per_million):
    gb_s = requests * avg_ms / 1000 * memory_mb / 1024
    return round(gb_s * gb_s_price + requests / 1e6 * per_million, 2)

_client = None
connections = 0

def get_client():
    global _client, connections
    if _client is None:
        connections += 1
        _client = {"id": connections}
    return _client

def handler(event):
    return {"status": 200, "client": get_client()["id"], "echo": event}`,
why:`Little's law tells you whether you'll hit the concurrency limit, the GB-second formula tells you what a design costs, and initialising clients outside the handler is the single most effective serverless performance habit.`,
w:["Connect to the database inside every invocation.","Little's law for concurrency, GB-seconds for cost, module-level clients for reuse.",["math.ceil","/ 1024 for GB","/ 1e6 for millions","global for module state"],"Creating a new database connection per request, which is slow and exhausts the database's connection limit."]});

P({id:"xh24",tp:"eng",c:"cloud.cicd",t:"Fix the deployment pipeline",d:"E",pr:1,kind:"bug",
p:`<code>pipeline(commit, results)</code> runs the steps <code>lint</code>, <code>test</code>, <code>build</code>, <code>deploy-staging</code>, <code>smoke</code>, <code>deploy-prod</code> <b>in that order</b>, stopping at the first failure. <code>results</code> says which steps fail (missing means success). It returns the log of <code>(step, "ok" | "failed")</code> pairs for the steps that ran, and the image tag set by the build step: <code>"app:"</code> plus the first 7 characters of the commit (or <code>None</code> if the build didn't run). There are three bugs.`,
sig:"pipeline(commit, results)",
st:R`def pipeline(commit, results):
    log, tag = [], None
    for step in ["lint", "test", "build", "deploy-staging", "deploy-prod", "smoke"]:
        if step == "build":
            tag = "app:latest"
        ok = results.get(step, True)
        log.append((step, "ok" if ok else "failed"))
    return log, tag`,
T:[["pipeline('3f9a2c17be', {})[1]","'app:3f9a2c1'"],["[s for s, _ in pipeline('3f9a2c17be', {})[0]]","['lint', 'test', 'build', 'deploy-staging', 'smoke', 'deploy-prod']"],["pipeline('3f9a2c17be', {'test': False})","([('lint', 'ok'), ('test', 'failed')], None)"],["pipeline('abcdef0123', {'smoke': False})[0][-2:]","[('deploy-staging', 'ok'), ('smoke', 'failed')]"],["pipeline('abcdef0123', {'lint': False})","([('lint', 'failed')], None)"]],
h:["Which should come first: smoke tests on staging, or production?","What makes an image tag traceable?","What should happen after a failed step?"],
sol:R`def pipeline(commit, results):
    log, tag = [], None
    for step in ["lint", "test", "build", "deploy-staging", "smoke", "deploy-prod"]:
        if step == "build":
            tag = "app:" + commit[:7]
        ok = results.get(step, True)
        log.append((step, "ok" if ok else "failed"))
        if not ok:
            break
    return log, tag`,
why:`Stopping on failure, verifying on staging before production, and naming artefacts by commit are the three properties that make an automated pipeline something people can trust with every merge.`,
w:["Run every step and look at the log afterwards.","Ordered gates, stop at the first failure, immutable commit tags.",["smoke before deploy-prod","tag <code>app:&lt;sha7&gt;</code>","break on failure"],"Tagging images as latest, so nobody can tell which code is running or roll back precisely."]});

P({id:"xh25",tp:"eng",c:"cloud.terraform",t:"Plan and summarise changes (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A simplified Terraform plan. <code>desired</code> (from the configuration) and <code>state</code> (what exists) map resource addresses to attribute dicts. <code>plan(desired, state)</code> returns the sorted <code>(address, action)</code> pairs: <code>"create"</code> for addresses only in desired, <code>"delete"</code> for those only in state, <code>"update"</code> when the attributes differ; unchanged resources are left out. <code>summary(actions)</code> formats the familiar line. Fill the blanks.`,
sig:"plan(desired, state) / summary(actions)",
st:R`def plan(desired, state):
    actions = []
    for addr in sorted(set(desired) ___ set(state)):
        if addr not in state:
            actions.append((addr, "create"))
        elif addr not in ___:
            actions.append((addr, "delete"))
        elif desired[addr] ___ state[addr]:
            actions.append((addr, "update"))
    return actions

def summary(actions):
    n = {a: sum(1 for _, x in actions if x == a) for a in ("create", "update", "delete")}
    return "Plan: %d to add, %d to change, %d to destroy." % (n["create"], n["update"], n[___])`,
setup:R`DESIRED = {"aws_s3_bucket.logs": {"acl": "private"}, "aws_instance.web": {"type": "t3.small"}, "aws_vpc.main": {"cidr": "10.0.0.0/16"}}
STATE = {"aws_instance.web": {"type": "t3.micro"}, "aws_vpc.main": {"cidr": "10.0.0.0/16"}, "aws_eip.old": {"domain": "vpc"}}`,
T:[["plan(DESIRED, STATE)","[('aws_eip.old', 'delete'), ('aws_instance.web', 'update'), ('aws_s3_bucket.logs', 'create')]"],["summary(plan(DESIRED, STATE))","'Plan: 1 to add, 1 to change, 1 to destroy.'"],["plan(STATE, STATE)","[]"],["summary(plan({}, STATE))","'Plan: 0 to add, 0 to change, 3 to destroy.'"],["plan(DESIRED, {})[0]","('aws_instance.web', 'create')"]],
h:["Look at every address that appears on either side.","Which side is missing for a delete?","Dicts compare by content."],
sol:R`def plan(desired, state):
    actions = []
    for addr in sorted(set(desired) | set(state)):
        if addr not in state:
            actions.append((addr, "create"))
        elif addr not in desired:
            actions.append((addr, "delete"))
        elif desired[addr] != state[addr]:
            actions.append((addr, "update"))
    return actions

def summary(actions):
    n = {a: sum(1 for _, x in actions if x == a) for a in ("create", "update", "delete")}
    return "Plan: %d to add, %d to change, %d to destroy." % (n["create"], n["update"], n["delete"])`,
why:`This diff is what you review before every apply. A line saying "3 to destroy" when you expected none is the moment to stop, and knowing how the plan is computed tells you where to look.`,
w:["Apply first and see what happens.","Diff desired against state over the union of addresses; count actions for the summary.",["union of addresses","missing from desired → delete","attributes differ → update","destroy = delete count"],"Iterating over desired only, so resources removed from the code are never destroyed (or noticed)."]});

P({id:"xh26",tp:"eng",c:"cloud.gitops",t:"Fix the GitOps reconciler",d:"E",pr:1,kind:"bug",
p:`A tiny GitOps model. <code>history</code> is the list of commits to the deployment repository, oldest first; each commit is the full desired state (object name → spec). <code>desired(history)</code> is the state the cluster should run: the latest commit. <code>revert(history)</code> rolls back the latest change the GitOps way: it <b>appends</b> a new commit equal to the state before the latest commit (history is never rewritten) and returns the history. <code>sync(git, live)</code> returns the agent's actions: <code>("apply", name)</code> for every object in git that's missing or different live (sorted by name), then <code>("delete", name)</code> for every live object not in git (sorted, pruning). There are three bugs.`,
sig:"desired(history) / revert(history) / sync(git, live)",
st:R`def desired(history):
    return history[0]

def revert(history):
    history.pop()
    return history

def sync(git, live):
    actions = []
    for name in sorted(git):
        if live.get(name) != git[name]:
            actions.append(("apply", name))
    return actions`,
setup:R`def h():
    return [{"api": "1.0", "web": "2.0"}, {"api": "1.1", "web": "2.0"}, {"api": "1.2", "web": "2.0", "worker": "0.1"}]`,
T:[["desired(h())","{'api': '1.2', 'web': '2.0', 'worker': '0.1'}"],["(lambda x: (len(revert(x)), x[-1]))(h())","(4, {'api': '1.1', 'web': '2.0'})"],["(lambda x: (revert(x), x[2]))(h())[1]","{'api': '1.2', 'web': '2.0', 'worker': '0.1'}"],["sync({'api': '1.2', 'web': '2.0'}, {'api': '1.1', 'web': '2.0', 'old': '9'})","[('apply', 'api'), ('delete', 'old')]"],["sync({'a': '1'}, {})","[('apply', 'a')]"],["sync({'a': '1'}, {'a': '1'})","[]"]],
h:["Which commit is the latest?","A revert adds history; it doesn't remove it.","What happens to objects deleted from git?"],
sol:R`def desired(history):
    return history[-1]

def revert(history):
    history.append(dict(history[-2]))
    return history

def sync(git, live):
    actions = []
    for name in sorted(git):
        if live.get(name) != git[name]:
            actions.append(("apply", name))
    for name in sorted(live):
        if name not in git:
            actions.append(("delete", name))
    return actions`,
why:`These are the three GitOps guarantees in miniature: the newest commit wins, rollbacks keep the history, and the cluster ends up with exactly what git declares (nothing missing, nothing extra).`,
w:["Undo releases by deleting commits.","Latest commit is desired; revert by appending the previous state; apply differences and prune extras.",["history[-1]","append a copy of history[-2]","delete live objects not in git"],"Rolling back with reset and force-push, which destroys the record of what happened."]});

P({id:"xh27",tp:"eng",c:"cloud.observability",t:"Structured logs, percentiles and RED metrics (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Three observability helpers. <code>log_line(level, msg, trace_id, **fields)</code> returns a JSON log line with keys in sorted order so lines are easy to compare. <code>percentile(xs, p)</code> uses the nearest-rank method (the value at position ⌈p/100 × n⌉, counting from 1). <code>red(requests, seconds)</code> takes <code>(status, ms)</code> pairs and returns the request rate per second (rounded to 2), the error rate (5xx responses, rounded to 3) and the p95 duration. Fill the blanks.`,
sig:"log_line(level, msg, trace_id, **fields) / percentile(xs, p) / red(requests, seconds)",
st:R`import json, math

def log_line(level, msg, trace_id, **fields):
    return json.dumps(dict(level=level, msg=msg, trace_id=trace_id, **fields), sort_keys=___)

def percentile(xs, p):
    s = sorted(xs)
    return s[math.ceil(p * len(s) / 100) - ___]

def red(requests, seconds):
    errors = sum(1 for st, _ in requests if st >= ___)
    return {"rate": round(len(requests) / seconds, 2),
            "error_rate": round(errors / len(requests), 3),
            "p95": percentile([ms for _, ms in requests], ___)}`,
setup:R`REQS = [(200, 80)] * 90 + [(200, 900)] * 6 + [(503, 30)] * 3 + [(404, 20)]`,
T:[["log_line('info', 'order paid', 'abc123', order_id=42, ms=87)","'{\"level\": \"info\", \"ms\": 87, \"msg\": \"order paid\", \"order_id\": 42, \"trace_id\": \"abc123\"}'"],["[percentile([5, 1, 4, 2, 3], 50), percentile(list(range(1, 101)), 95), percentile([7], 99)]","[3, 95, 7]"],["red(REQS, 10)","{'rate': 10.0, 'error_rate': 0.03, 'p95': 900}"],["red([(200, 10), (500, 20)], 4)","{'rate': 0.5, 'error_rate': 0.5, 'p95': 20}"]],
h:["json.dumps can sort keys for you.","Positions count from 1, list indexes from 0.","Server errors start at 500; RED looks at p95 here."],
sol:R`import json, math

def log_line(level, msg, trace_id, **fields):
    return json.dumps(dict(level=level, msg=msg, trace_id=trace_id, **fields), sort_keys=True)

def percentile(xs, p):
    s = sorted(xs)
    return s[math.ceil(p * len(s) / 100) - 1]

def red(requests, seconds):
    errors = sum(1 for st, _ in requests if st >= 500)
    return {"rate": round(len(requests) / seconds, 2),
            "error_rate": round(errors / len(requests), 3),
            "p95": percentile([ms for _, ms in requests], 95)}`,
why:`Every service dashboard starts from these: searchable structured logs carrying the trace id, and RED metrics with a tail percentile. Here the mean latency would be about 128 ms while p95 is 900 ms, which is what slow users actually feel.`,
w:["Log sentences and chart average latency.","JSON logs with sorted keys and trace ids; nearest-rank percentiles; RED with 5xx errors and p95.",["sort_keys=True","rank − 1 for the index","status ≥ 500 is an error","p95 duration"],"Counting 4xx responses as server errors, which pages the team every time a client sends a bad request."]});

// ---------- new ladder problems ----------
P({id:"nh37",tp:"eng",c:"cloud.serverless",t:"Throttled async events: retries and the dead-letter queue",d:"H",pr:2,
p:`Simulate asynchronous function invocations under a concurrency limit. <code>events</code> are <code>(t, name, duration)</code> with integer times. When an event arrives (or a retry comes due) at time t: if fewer than <code>limit</code> invocations are running, it starts and finishes at <code>t + duration</code>; otherwise it's throttled, and if it has been retried fewer than <code>retries</code> times it's scheduled again at <code>t + backoff[attempt]</code> (attempt 0 for the first retry), else it goes to the dead-letter queue. At the same time, finishes happen before starts; ties among starts, and among finishes, go by original arrival order (input order). Write <code>run_async(events, limit, retries=2, backoff=(1, 2))</code> returning <code>(done, dlq, peak)</code>: names in the order they finished, names in the order they were dead-lettered, and the highest number running at once.`,
sig:"run_async(events, limit, retries=2, backoff=(1, 2))",st:R`def run_async(events, limit, retries=2, backoff=(1, 2)):
    pass`,
cons:["Up to 10⁵ events","len(backoff) ≥ retries"],
T:[["run_async([(0, 'a', 5), (0, 'b', 5), (0, 'c', 5)], 2)","(['a', 'b'], ['c'], 2)"],["run_async([(0, 'a', 1), (0, 'b', 1), (0, 'c', 1)], 2)","(['a', 'b', 'c'], [], 2)"],["run_async([(0, 'a', 2), (0, 'b', 2), (0, 'c', 2)], 2)","(['a', 'b', 'c'], [], 2)"],["run_async([(0, 'a', 10), (1, 'b', 1), (2, 'c', 1)], 1, retries=3, backoff=(1, 2, 4))","(['a'], ['b', 'c'], 1)"],["run_async([(0, 'x', 3), (5, 'y', 3)], 1)","(['x', 'y'], [], 1)"],["run_async([], 5)","([], [], 0)"]],
h:["Use a heap of (time, kind, order, ...) where kind 0 = finish sorts before kind 1 = start."],
sol:R`import heapq

def run_async(events, limit, retries=2, backoff=(1, 2)):
    heap = [(t, 1, i, name, d, 0) for i, (t, name, d) in enumerate(events)]
    heapq.heapify(heap)
    running = peak = 0
    done, dlq = [], []
    while heap:
        t, kind, i, name, d, attempt = heapq.heappop(heap)
        if kind == 0:
            running -= 1
            done.append(name)
        elif running < limit:
            running += 1
            peak = max(peak, running)
            heapq.heappush(heap, (t + d, 0, i, name, d, attempt))
        elif attempt < retries:
            heapq.heappush(heap, (t + backoff[attempt], 1, i, name, d, attempt + 1))
        else:
            dlq.append(name)
    return done, dlq, peak`,
why:`This is how event-driven systems behave at their limits. It shows why you configure a dead-letter queue (otherwise events silently vanish), why retries smooth short bursts but not sustained overload, and why concurrency limits protect downstream databases at the price of delay.`,
w:["Assume every event runs eventually.","Discrete-event simulation with a heap: finishes before starts, retry with backoff, dead-letter after the last retry.",["(time, kind, order) heap keys","finish frees a slot","retry at t + backoff[attempt]","DLQ when retries are exhausted"],"Processing starts before finishes at the same instant, so events are throttled even though a slot frees up at that moment."]});

P({id:"nh38",tp:"eng",c:"cloud.cicd",t:"Promote or roll back the canary?",d:"E",pr:1,
p:`Write <code>verdict(baseline, canary, min_requests=500, ratio=2.0, slack=0.001)</code>. Each argument is <code>(errors, requests)</code>. Return <code>"wait"</code> if the canary has fewer than <code>min_requests</code> requests; <code>"rollback"</code> if the canary's error rate is greater than <code>ratio</code> × the baseline's error rate + <code>slack</code>; otherwise <code>"promote"</code>. A baseline with no requests has an error rate of 0.`,
sig:"verdict(baseline, canary, min_requests=500, ratio=2.0, slack=0.001)",st:R`def verdict(baseline, canary, min_requests=500, ratio=2.0, slack=0.001):
    pass`,
T:[["verdict((30, 10000), (2, 100))","'wait'"],["verdict((30, 10000), (6, 600))","'rollback'"],["verdict((30, 10000), (3, 600))","'promote'"],["verdict((0, 0), (0, 1000))","'promote'"],["verdict((0, 5000), (2, 1000))","'rollback'"],["verdict((100, 1000), (25, 500), ratio=1.5)","'promote'"]],
h:["Error rate = errors / requests; check the sample size first."],
sol:R`def verdict(baseline, canary, min_requests=500, ratio=2.0, slack=0.001):
    if canary[1] < min_requests:
        return "wait"
    b = baseline[0] / baseline[1] if baseline[1] else 0
    c = canary[0] / canary[1]
    return "rollback" if c > ratio * b + slack else "promote"`,
why:`Automated canary analysis (Argo Rollouts, Flagger, Spinnaker's Kayenta) is this comparison with more metrics and statistics. Getting the basics right (compare with the baseline, require enough traffic, allow slack) is what makes automatic rollback trustworthy.`,
w:["Promote whenever the canary has no errors yet.","Wait for enough traffic, then compare the canary's error rate with a multiple of the baseline's plus slack.",["min_requests first","rates, not counts","ratio × baseline + slack"],"Comparing raw error counts, when the canary gets a fraction of the baseline's traffic."]});

P({id:"nh39",tp:"eng",c:"cloud.cicd",t:"Evaluate feature flags with sticky percentage rollouts",d:"H",pr:2,
p:`Write <code>bucket(key, user_id)</code>: the first 8 hex digits of SHA-256 of <code>key + ":" + user_id</code> as an integer, modulo 10000 (so 0–9999). Then <code>evaluate(flag, user)</code>: if <code>flag["enabled"]</code> is false → False; if the user's <code>id</code> is in <code>deny</code> → False; if in <code>allow</code> → True; otherwise the first rule whose attribute value (<code>user.get(rule["attr"])</code>) is in <code>rule["in"]</code> decides with its own <code>percent</code>; with no matching rule, the flag's <code>percent</code> decides. "Decides with percent p" means <code>bucket(flag["key"], user["id"]) &lt; p × 100</code> (p may have decimals). Missing <code>allow</code>, <code>deny</code> or <code>rules</code> mean empty.`,
sig:"bucket(key, user_id) / evaluate(flag, user)",st:R`def bucket(key, user_id):
    pass

def evaluate(flag, user):
    pass`,
setup:R`USERS = [{"id": "u" + str(i), "country": ["NL", "DE", "US", "BR"][i % 4]} for i in range(2000)]
FLAG = {"key": "new-checkout", "enabled": True, "percent": 10, "allow": ["u1"], "deny": ["u2"],
        "rules": [{"attr": "country", "in": ["NL"], "percent": 50}]}

def share(flag, users):
    return sum(evaluate(flag, u) for u in users)`,
cons:["Up to 10⁵ users"],
T:[["[bucket('new-checkout', 'u1') == bucket('new-checkout', 'u1'), 0 <= bucket('x', 'y') < 10000]","[True, True]"],["bucket('new-checkout', 'u7')","3758"],["[evaluate(FLAG, {'id': 'u1', 'country': 'US'}), evaluate(FLAG, {'id': 'u2', 'country': 'NL'})]","[True, False]"],["evaluate(dict(FLAG, enabled=False), {'id': 'u1'})","False"],["(lambda f10, f30: all(evaluate(f30, u) for u in USERS if evaluate(f10, u)))(dict(FLAG, percent=10, rules=[]), dict(FLAG, percent=30, rules=[]))","True"],["[share(dict(FLAG, rules=[], allow=[], deny=[]), USERS), share(dict(FLAG, allow=[], deny=[]), USERS)]","[179, 372]"],["[share(dict(FLAG, percent=0, rules=[], allow=[], deny=[]), USERS), share(dict(FLAG, percent=100, rules=[], allow=[], deny=[]), USERS)]","[0, 2000]"]],
h:["Check enabled, deny, allow, then rules in order, then the default percentage."],
sol:R`import hashlib

def bucket(key, user_id):
    return int(hashlib.sha256((key + ":" + user_id).encode()).hexdigest()[:8], 16) % 10000

def evaluate(flag, user):
    if not flag["enabled"]:
        return False
    if user["id"] in flag.get("deny", []):
        return False
    if user["id"] in flag.get("allow", []):
        return True
    pct = flag["percent"]
    for rule in flag.get("rules", []):
        if user.get(rule["attr"]) in rule["in"]:
            pct = rule["percent"]
            break
    return bucket(flag["key"], user["id"]) < pct * 100`,
why:`This is how flag services (LaunchDarkly, Unleash, OpenFeature providers) evaluate flags. Sticky hashing is what lets you ramp from 1% to 100% without users flickering between experiences, and including the flag key keeps experiments independent of each other.`,
w:["Roll a random number on every request.","Precedence: kill switch, deny, allow, first matching rule, default; deterministic hash bucket against the percentage.",["sha256(key:user) → 8 hex digits → % 10000","deny before allow","first matching rule wins","bucket < percent × 100"],"Hashing only the user id, so the same users are always first in every rollout and experiments are correlated."]});

P({id:"nh40",tp:"eng",c:"cloud.terraform",t:"Enforce a tagging policy",d:"E",pr:1,
p:`Policy as code: every resource must carry certain tags (for cost allocation and ownership). <code>resources</code> maps an address to its attributes, which may include a <code>tags</code> dict. Write <code>missing_tags(resources, required)</code> returning a dict address → sorted list of required tags that are absent or empty strings, only for resources that miss at least one, with the addresses in sorted order. Then <code>compliance(resources, required)</code>: the percentage of resources that pass, rounded to 1 (100.0 for no resources).`,
sig:"missing_tags(resources, required) / compliance(resources, required)",st:R`def missing_tags(resources, required):
    pass

def compliance(resources, required):
    pass`,
setup:R`RES = {"aws_instance.web": {"type": "t3.small", "tags": {"team": "shop", "env": "prod", "cost_center": "42"}},
       "aws_s3_bucket.logs": {"tags": {"team": "", "env": "prod"}},
       "aws_db_instance.main": {"engine": "postgres"},
       "aws_vpc.main": {"tags": {"team": "net", "env": "prod", "cost_center": "7", "extra": "x"}}}
REQ = ["team", "env", "cost_center"]`,
T:[["missing_tags(RES, REQ)","{'aws_db_instance.main': ['cost_center', 'env', 'team'], 'aws_s3_bucket.logs': ['cost_center', 'team']}"],["compliance(RES, REQ)","50.0"],["missing_tags(RES, [])","{}"],["compliance({}, REQ)","100.0"],["list(missing_tags(RES, ['env']))","['aws_db_instance.main']"]],
h:["A tag counts only if it's present and not an empty string."],
sol:R`def missing_tags(resources, required):
    out = {}
    for addr in sorted(resources):
        tags = resources[addr].get("tags", {})
        miss = sorted(t for t in required if not tags.get(t))
        if miss:
            out[addr] = miss
    return out

def compliance(resources, required):
    if not resources:
        return 100.0
    bad = len(missing_tags(resources, required))
    return round(100 * (len(resources) - bad) / len(resources), 1)`,
why:`Untagged resources are how cloud bills become a mystery: nobody knows which team owns the expensive database. Checking tags in the pipeline, before apply, is far cheaper than chasing owners afterwards.`,
w:["Ask teams to remember to tag things.","Check required tags per resource (empty counts as missing) and report a compliance percentage.",["tags default to {}","falsy value = missing","sorted output","100.0 for nothing to check"],"Counting a tag with an empty value as present."]});

P({id:"nh41",tp:"eng",c:"cloud.terraform",t:"count vs for_each: predict the plan",d:"H",pr:2,
p:`A resource is created once per item of a list of names. With <code>mode="count"</code> the addresses are <code>RES[0]</code>, <code>RES[1]</code>, …; with <code>mode="for_each"</code> they are <code>RES["name"]</code> (the name in double quotes). Each instance has attributes <code>{"name": item}</code>. Write <code>addresses(res, items, mode)</code> returning that dict, and <code>plan_items(res, old, new, mode, name_forces_new=False)</code> returning the sorted <code>(address, action)</code> list from old to new items: <code>"create"</code>, <code>"delete"</code>, and for changed attributes <code>"update"</code> (or <code>"replace"</code> when <code>name_forces_new</code>). Finally <code>churn(res, old, new)</code>: <code>(n_count, n_for_each)</code>, the number of actions each mode would plan.`,
sig:"addresses(res, items, mode) / plan_items(res, old, new, mode, name_forces_new=False) / churn(res, old, new)",st:R`def addresses(res, items, mode):
    pass

def plan_items(res, old, new, mode, name_forces_new=False):
    pass

def churn(res, old, new):
    pass`,
setup:R`R = "aws_iam_user.u"`,
cons:["Item names are unique","Up to 10⁴ items"],
T:[["addresses(R, ['ann', 'bo'], 'count')","{'aws_iam_user.u[0]': {'name': 'ann'}, 'aws_iam_user.u[1]': {'name': 'bo'}}"],["list(addresses(R, ['ann'], 'for_each'))","['aws_iam_user.u[\"ann\"]']"],["plan_items(R, ['ann', 'bo', 'cy'], ['bo', 'cy'], 'count')","[('aws_iam_user.u[0]', 'update'), ('aws_iam_user.u[1]', 'update'), ('aws_iam_user.u[2]', 'delete')]"],["plan_items(R, ['ann', 'bo', 'cy'], ['bo', 'cy'], 'for_each')","[('aws_iam_user.u[\"ann\"]', 'delete')]"],["plan_items(R, ['ann', 'bo'], ['ann', 'zed', 'bo'], 'count', True)","[('aws_iam_user.u[1]', 'replace'), ('aws_iam_user.u[2]', 'create')]"],["[churn(R, ['a', 'b', 'c', 'd'], ['b', 'c', 'd']), churn(R, ['a', 'b'], ['a', 'b', 'c']), churn(R, ['a'], ['a'])]","[(4, 1), (1, 1), (0, 0)]"]],
h:["Build both address maps, then diff them like a plan."],
sol:R`def addresses(res, items, mode):
    if mode == "count":
        return {res + "[" + str(i) + "]": {"name": it} for i, it in enumerate(items)}
    return {res + '["' + it + '"]': {"name": it} for it in items}

def plan_items(res, old, new, mode, name_forces_new=False):
    o, n = addresses(res, old, mode), addresses(res, new, mode)
    out = []
    for a in sorted(set(o) | set(n)):
        if a not in o:
            out.append((a, "create"))
        elif a not in n:
            out.append((a, "delete"))
        elif o[a] != n[a]:
            out.append((a, "replace" if name_forces_new else "update"))
    return out

def churn(res, old, new):
    return len(plan_items(res, old, new, "count")), len(plan_items(res, old, new, "for_each"))`,
why:`This is one of the most common Terraform production surprises: removing the first user from a list "renames" every other user, or worse, destroys and recreates them. Seeing the plan computed both ways makes the rule obvious: use for_each with stable keys for collections.`,
w:["Assume Terraform matches resources by their content.","Identity is the address: index for count, key for for_each; diff the two address maps.",["count → RES[i]","for_each → RES[\"key\"]","diff over the union of addresses","replace when the change forces new"],"Using count for a list that can change in the middle."]});

P({id:"nh42",tp:"eng",c:"cloud.gitops",t:"Pick the newest allowed image tag",d:"E",pr:1,
p:`An image-updater bot picks which tag to deploy. Write <code>latest(tags, constraint)</code> returning the highest semantic version among <code>tags</code> that matches <code>constraint</code>, or <code>None</code>. Only tags of the exact form <code>MAJOR.MINOR.PATCH</code> (three non-negative integers) count; others such as <code>latest</code> or <code>1.5.0-rc1</code> are ignored. Constraints: <code>"*"</code> (any), <code>"1.x"</code> (major 1), <code>"1.4.x"</code> (major 1, minor 4).`,
sig:"latest(tags, constraint)",st:R`def latest(tags, constraint):
    pass`,
setup:R`TAGS = ["1.4.2", "1.10.0", "1.9.3", "2.0.0", "1.4.10", "latest", "1.5.0-rc1", "v1.2.0", "1.4"]`,
T:[["latest(TAGS, '*')","'2.0.0'"],["latest(TAGS, '1.x')","'1.10.0'"],["latest(TAGS, '1.4.x')","'1.4.10'"],["latest(TAGS, '3.x')","None"],["latest(['latest'], '*')","None"],["latest(['0.9.0', '0.10.0'], '0.x')","'0.10.0'"]],
h:["Parse each valid tag into a tuple of ints and compare tuples."],
sol:R`import re

def latest(tags, constraint):
    vs = [tuple(map(int, t.split("."))) for t in tags if re.fullmatch(r"\d+\.\d+\.\d+", t)]
    fixed = () if constraint == "*" else tuple(int(p) for p in constraint.split(".")[:-1])
    ok = [v for v in vs if v[:len(fixed)] == fixed]
    return ".".join(map(str, max(ok))) if ok else None`,
why:`Argo CD Image Updater, Flux's image automation and Renovate all do this to open (or commit) version bumps. Comparing versions as strings is a classic bug that "upgrades" 1.10 back to 1.9.`,
w:["Sort tags alphabetically and take the last.","Filter valid semver tags, match the constraint's fixed prefix, compare as integer tuples.",["fullmatch three integers","constraint → fixed prefix","max of tuples"],"Comparing version strings as text, so 1.9.3 beats 1.10.0."]});

P({id:"nh43",tp:"eng",c:"cloud.gitops",t:"Sync a cluster like a GitOps agent",d:"H",pr:2,
p:`Write <code>sync(git, live, last, prune=False, self_heal=False)</code>. <code>git</code> maps object name → <code>(wave, spec)</code>; <code>live</code> maps name → spec running in the cluster; <code>last</code> maps name → the spec the agent last applied from git. For each object in git, in order of (wave, name): missing live → <code>("create", name)</code>; live differs from git and git changed since the last apply (<code>last.get(name) != spec</code>) → <code>("update", name)</code>; live differs but git didn't change (someone edited the cluster) → <code>("heal", name)</code> if <code>self_heal</code>, else <code>("drift", name)</code>. Then, for live objects not in git, in name order: <code>("delete", name)</code> if <code>prune</code>, else <code>("orphan", name)</code>. Return <code>(actions, status)</code> where status is <code>"OutOfSync"</code> if any drift or orphan remains, else <code>"Synced"</code>.`,
sig:"sync(git, live, last, prune=False, self_heal=False)",st:R`def sync(git, live, last, prune=False, self_heal=False):
    pass`,
setup:R`GIT = {"namespace": (-1, {"name": "shop"}), "db": (0, {"image": "pg:16"}), "api": (1, {"image": "api:1.5", "replicas": 3}),
       "web": (1, {"image": "web:2.0"})}
LIVE = {"namespace": {"name": "shop"}, "db": {"image": "pg:16"}, "api": {"image": "api:1.4", "replicas": 3},
        "web": {"image": "web:2.0", "replicas": 9}, "old-cron": {"image": "cron:1"}}
LAST = {"namespace": {"name": "shop"}, "db": {"image": "pg:16"}, "api": {"image": "api:1.4", "replicas": 3},
        "web": {"image": "web:2.0"}}`,
cons:["Up to 10⁴ objects"],
T:[["sync(GIT, LIVE, LAST)","([('update', 'api'), ('drift', 'web'), ('orphan', 'old-cron')], 'OutOfSync')"],["sync(GIT, LIVE, LAST, prune=True, self_heal=True)","([('update', 'api'), ('heal', 'web'), ('delete', 'old-cron')], 'Synced')"],["sync(GIT, {}, {})[0]","[('create', 'namespace'), ('create', 'db'), ('create', 'api'), ('create', 'web')]"],["sync({'a': (0, {'x': 1})}, {'a': {'x': 1}}, {'a': {'x': 1}})","([], 'Synced')"],["sync({}, {'z': {}, 'y': {}}, {}, prune=True)","([('delete', 'y'), ('delete', 'z')], 'Synced')"],["sync({'a': (0, {'x': 2})}, {'a': {'x': 1}}, {})","([('update', 'a')], 'Synced')"]],
h:["Sort git objects by (wave, name); compare live with git, and git with last applied."],
sol:R`def sync(git, live, last, prune=False, self_heal=False):
    actions = []
    for name, (wave, spec) in sorted(git.items(), key=lambda kv: (kv[1][0], kv[0])):
        if name not in live:
            actions.append(("create", name))
        elif live[name] != spec:
            if last.get(name) != spec:
                actions.append(("update", name))
            else:
                actions.append(("heal" if self_heal else "drift", name))
    for name in sorted(live):
        if name not in git:
            actions.append(("delete" if prune else "orphan", name))
    status = "OutOfSync" if any(a in ("drift", "orphan") for a, _ in actions) else "Synced"
    return actions, status`,
why:`This captures what Argo CD's sync options mean in practice: waves for ordering, prune for deletions, self-heal for manual edits. Understanding the difference between "git changed" and "cluster drifted" is the key to debugging an OutOfSync application.`,
w:["Overwrite everything from git on every loop without telling anyone.","Order by wave; classify each difference as a git change or drift; prune or report extras; compute the status.",["sort by (wave, name)","git changed → update","cluster changed → heal or drift","extras → delete or orphan"],"Treating every difference as drift, so legitimate new releases are reported instead of applied."]});

P({id:"nh44",tp:"eng",c:"cloud.observability",t:"Mean versus percentiles",d:"E",pr:1,
p:`Write <code>summary(latencies)</code> returning a dict with <code>mean</code> (rounded to 1) and <code>p50</code>, <code>p95</code>, <code>p99</code> using the nearest-rank method (the value at 1-based position ⌈p/100 × n⌉ of the sorted list). Then <code>slow_share(latencies, threshold)</code>: the fraction of requests slower than <code>threshold</code>, rounded to 3.`,
sig:"summary(latencies) / slow_share(latencies, threshold)",st:R`def summary(latencies):
    pass

def slow_share(latencies, threshold):
    pass`,
T:[["summary([100] * 97 + [3000, 8000, 9000])","{'mean': 297.0, 'p50': 100, 'p95': 100, 'p99': 8000}"],["summary([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])","{'mean': 5.5, 'p50': 5, 'p95': 10, 'p99': 10}"],["summary([42])","{'mean': 42.0, 'p50': 42, 'p95': 42, 'p99': 42}"],["[slow_share([100] * 97 + [3000, 8000, 9000], 1000), slow_share([5, 10, 15], 10)]","[0.03, 0.333]"]],
h:["Sort once; index = ceil(p / 100 × n) − 1."],
sol:R`import math

def summary(latencies):
    s = sorted(latencies)
    pct = lambda p: s[math.ceil(p * len(s) / 100) - 1]
    return {"mean": round(sum(s) / len(s), 1), "p50": pct(50), "p95": pct(95), "p99": pct(99)}

def slow_share(latencies, threshold):
    return round(sum(x > threshold for x in latencies) / len(latencies), 3)`,
why:`"Average latency looks fine but users say it's slow" is a classic interview prompt. The answer starts here: look at p95 and p99 and at the share of requests over your SLO threshold.`,
w:["Report average latency only.","Nearest-rank percentiles on sorted data, plus the share above a threshold.",["sort once","index ceil(p/100 × n) − 1","strictly greater than threshold"],"Using the mean to judge user experience."]});

P({id:"nh45",tp:"eng",c:"cloud.observability",t:"Estimate quantiles from histogram buckets",d:"H",pr:2,
p:`A Prometheus-style histogram is a list of <code>(le, cumulative_count)</code> sorted by upper bound <code>le</code>, ending with <code>float("inf")</code>. Write <code>quantile(q, buckets)</code> (0 &lt; q &lt; 1) like <code>histogram_quantile</code>: rank = q × total count; find the first bucket whose cumulative count ≥ rank; if it's the +Inf bucket return the previous bucket's bound; otherwise interpolate linearly between the previous bound (0 for the first bucket) and this bucket's bound by how far the rank lies between the previous and this cumulative count. Round to 3. Write <code>merge(*hists)</code> adding counts bucket by bucket (raise <code>ValueError</code> if the bounds differ), and <code>avg_vs_merged(q, *hists)</code> returning <code>(average of each histogram's quantile, quantile of the merged histogram)</code>, both rounded to 3.`,
sig:"quantile(q, buckets) / merge(*hists) / avg_vs_merged(q, *hists)",st:R`def quantile(q, buckets):
    pass

def merge(*hists):
    pass

def avg_vs_merged(q, *hists):
    pass`,
setup:R`INF = float("inf")
FAST = [(0.1, 900), (0.25, 980), (0.5, 995), (1.0, 1000), (2.5, 1000), (INF, 1000)]
SLOW = [(0.1, 10), (0.25, 20), (0.5, 40), (1.0, 60), (2.5, 95), (INF, 100)]

def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
cons:["Each histogram has at least one observation","Up to 100 buckets"],
T:[["quantile(0.5, FAST)","0.056"],["quantile(0.99, FAST)","0.417"],["quantile(0.5, SLOW)","0.75"],["quantile(0.99, SLOW)","2.5"],["merge(FAST, SLOW)[:3]","[(0.1, 910), (0.25, 1000), (0.5, 1035)]"],["err(lambda: merge(FAST, [(0.2, 1), (INF, 1)]))","'ValueError'"],["avg_vs_merged(0.99, FAST, SLOW)","(1.458, 2.243)"]],
h:["Work with cumulative counts; the previous bucket gives the lower bound and lower count."],
sol:R`def quantile(q, buckets):
    total = buckets[-1][1]
    rank = q * total
    prev_le, prev_c = 0.0, 0
    for le, c in buckets:
        if c >= rank:
            if le == float("inf"):
                return round(prev_le, 3)
            return round(prev_le + (le - prev_le) * (rank - prev_c) / (c - prev_c), 3)
        prev_le, prev_c = le, c
    return round(prev_le, 3)

def merge(*hists):
    bounds = [le for le, _ in hists[0]]
    for h in hists[1:]:
        if [le for le, _ in h] != bounds:
            raise ValueError("bucket bounds differ")
    return [(le, sum(h[i][1] for h in hists)) for i, le in enumerate(bounds)]

def avg_vs_merged(q, *hists):
    avg = round(sum(quantile(q, h) for h in hists) / len(hists), 3)
    return avg, quantile(q, merge(*hists))`,
why:`This is what Prometheus does when you write <code>histogram_quantile(0.99, sum by (le) (rate(...)))</code>. The comparison at the end shows why you sum buckets across instances first: the average of two servers' p99 can be far from the real p99 of their combined traffic.`,
w:["Average each server's p99 for the fleet's p99.","Find the bucket holding the rank, interpolate inside it; merge by summing bucket counts before computing.",["rank = q × total","first bucket with count ≥ rank","+Inf → previous bound","sum buckets, then compute once"],"Averaging per-instance percentiles, which has no statistical meaning."]});

}
