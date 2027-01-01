// Practice for the cloud and software engineering lessons: pricing break-evens, storage
// tiers, bin packing, Docker layer caching, Kubernetes reconciliation and autoscaling,
// cold starts, CI path filters, Terraform plans, drift, traces, burn-rate alerts, subnets,
// IAM evaluation and rightsizing; then shell pipelines, git objects, bisect, clean code,
// tests that catch mutants, TDD, debugging, regex, linting, forecasting and semver.

// ---------- cloud.intro ----------
P({id:"en1",tp:"eng",c:"cloud.intro",t:"On-demand, reserved or on-prem?",d:"E",pr:1,p:`Write <code>yearly_costs(hours_per_day, on_demand_hr, reserved_year, server_price, server_years, opex_year)</code> returning a dict with the yearly cost of running one machine: <code>"on_demand"</code> = hours × 365 × hourly rate; <code>"reserved"</code> = the fixed yearly price (paid whether used or not); <code>"on_prem"</code> = server price spread over its lifetime + yearly operating cost (power, space, staff share). Round each to 2 decimals. Then <code>break_even_hours(on_demand_hr, reserved_year)</code>: hours per day above which reserved is cheaper (rounded to 1 decimal).`,
sig:"yearly_costs(hours_per_day, on_demand_hr, reserved_year, server_price, server_years, opex_year)",st:R`def yearly_costs(hours_per_day, on_demand_hr, reserved_year, server_price, server_years, opex_year):
    pass

def break_even_hours(on_demand_hr, reserved_year):
    pass`,
T:[["yearly_costs(24, 0.40, 2200, 6000, 4, 1800)","{'on_demand': 3504.0, 'reserved': 2200, 'on_prem': 3300.0}"],["yearly_costs(8, 0.40, 2200, 6000, 4, 1800)['on_demand']","1168.0"],["break_even_hours(0.40, 2200)","15.1"]],
h:[`Break-even: hours × 365 × rate = reserved price.`],
sol:R`def yearly_costs(hours_per_day, on_demand_hr, reserved_year, server_price, server_years, opex_year):
    return {"on_demand": round(hours_per_day * 365 * on_demand_hr, 2),
            "reserved": reserved_year,
            "on_prem": round(server_price / server_years + opex_year, 2)}

def break_even_hours(on_demand_hr, reserved_year):
    return round(reserved_year / (365 * on_demand_hr), 1)`,
why:`Cloud wins on elasticity: a machine needed 8 hours a day costs a third on demand, and you never buy capacity for a peak that rarely comes. Steady 24/7 load is cheaper with commitments (reserved instances, savings plans), and very large steady workloads can be cheaper on-prem, though that ignores the staff, speed and managed services the cloud includes.`,
w:["Comparing only the hourly price of a VM with a server's purchase price.","Compare total yearly cost for the actual usage pattern.",["On-demand scales with hours used","Reserved is fixed","On-prem = depreciation + operating cost"],"Spiky or uncertain load favours on-demand; steady load favours commitments."]});

// ---------- cloud.aws ----------
P({id:"en2",tp:"eng",c:"cloud.aws",t:"Object storage lifecycle and cost",d:"M",pr:1,p:`Objects are <code>(key, size_gb, age_days)</code>. A lifecycle policy moves objects to Infrequent Access after <code>ia_after</code> days, to Archive after <code>archive_after</code> days, and deletes them after <code>delete_after</code> days (None = never). Write <code>tier(age, policy)</code> returning "standard", "ia", "archive" or "deleted", and <code>monthly_cost(objects, policy, prices)</code> summing size × price per GB-month for each object's tier, rounded to 2 decimals.`,
sig:"monthly_cost(objects, policy, prices)",st:R`def tier(age, policy):
    pass

def monthly_cost(objects, policy, prices):
    pass`,
setup:R`POLICY = {"ia_after": 30, "archive_after": 90, "delete_after": 365}
PRICES = {"standard": 0.023, "ia": 0.0125, "archive": 0.004}
OBJS = [("logs/a", 100, 5), ("logs/b", 200, 45), ("logs/c", 500, 120), ("logs/d", 50, 400)]`,
T:[["[tier(a, POLICY) for a in [0, 30, 89, 90, 365]]","['standard', 'ia', 'ia', 'archive', 'deleted']"],["monthly_cost(OBJS, POLICY, PRICES)","6.8"],["monthly_cost(OBJS, {'ia_after': 10**9, 'archive_after': 10**9, 'delete_after': None}, PRICES)","19.55"]],
h:[`Check thresholds from the oldest tier down.`],
sol:R`def tier(age, policy):
    if policy["delete_after"] is not None and age >= policy["delete_after"]:
        return "deleted"
    if age >= policy["archive_after"]:
        return "archive"
    if age >= policy["ia_after"]:
        return "ia"
    return "standard"

def monthly_cost(objects, policy, prices):
    total = 0
    for _, size, age in objects:
        t = tier(age, policy)
        if t != "deleted":
            total += size * prices[t]
    return round(total, 2)`,
why:`Storage is cheap per GB but grows forever unless managed. Lifecycle rules move old data to cheaper tiers (S3 Standard-IA, Glacier) and delete what you don't need, often cutting storage bills by more than half. Colder tiers charge more to retrieve and have minimum storage durations, so they suit data rarely read.`,
w:["Keeping every log in the most expensive tier forever.","Move data to cheaper tiers as it ages; delete when no longer needed.",["Map age to a tier","Price per GB-month per tier","Sum over objects"],"Archive retrieval can take hours and costs extra."]});

// ---------- cloud.vm ----------
P({id:"en3",tp:"eng",c:"cloud.vm",t:"Pack containers onto machines",d:"M",pr:1,p:`Containers need <code>(name, cpu, mem)</code>. Machines all have capacity <code>(cpu_cap, mem_cap)</code>. Write <code>pack(containers, cpu_cap, mem_cap)</code> using first-fit decreasing: sort containers by cpu then mem, both descending (ties by name), and place each on the first machine with room, opening a new machine if none fits. Return a list of machines, each a list of container names in placement order. Raise ValueError if a container can't fit on an empty machine.`,
sig:"pack(containers, cpu_cap, mem_cap)",
setup:R`def raises(f):
    try:
        f()
    except ValueError:
        return True
    return False
JOBS = [("web", 2, 4), ("api", 1, 2), ("db", 4, 16), ("cache", 1, 8), ("worker", 2, 2), ("cron", 0.5, 1)]`,
T:[["pack(JOBS, 4, 16)","[['db'], ['web', 'worker'], ['cache', 'api', 'cron']]"],["len(pack(JOBS, 8, 32))","2"],["pack([], 4, 16)","[]"],["raises(lambda: pack([('big', 9, 1)], 4, 16))","True"]],
h:[`Track remaining (cpu, mem) per machine.`],
sol:R`def pack(containers, cpu_cap, mem_cap):
    order = sorted(containers, key=lambda c: (-c[1], -c[2], c[0]))
    machines, free = [], []
    for name, cpu, mem in order:
        if cpu > cpu_cap or mem > mem_cap:
            raise ValueError(name + " does not fit")
        for i, (fc, fm) in enumerate(free):
            if cpu <= fc and mem <= fm:
                machines[i].append(name)
                free[i] = (fc - cpu, fm - mem)
                break
        else:
            machines.append([name])
            free.append((cpu_cap - cpu, mem_cap - mem))
    return machines`,
why:`Containers share a machine's kernel and start in seconds, so schedulers like Kubernetes pack many onto each VM by their resource requests. Bin packing is NP-hard; first-fit decreasing is the practical heuristic. Good requests matter: too high wastes machines, too low causes noisy neighbours and OOM kills.`,
w:["One VM per service, mostly idle.","Pack containers by their resource requests onto as few machines as possible.",["Sort largest first","Place on the first machine with room","Open a new machine otherwise"],"Real schedulers also spread replicas across machines and zones for availability."]});

// ---------- cloud.docker ----------
P({id:"en4",tp:"eng",c:"cloud.docker",t:"Which Docker layers rebuild?",d:"M",pr:1,p:`A Dockerfile is a list of steps <code>(instruction, files_it_reads)</code>. Each step creates a layer; a layer is reused from cache only if the step and all previous steps are unchanged and none of the files it reads changed. Write <code>rebuilt(steps, changed)</code> returning the indexes of steps that must re-run when the set <code>changed</code> of files changed. Then <code>better_order(steps)</code>: keep the FROM step first and stable-sort the rest by how many files they read, fewest first.`,
sig:"rebuilt(steps, changed)",st:R`def rebuilt(steps, changed):
    pass

def better_order(steps):
    pass`,
setup:R`BAD = [("FROM python:3.12-slim", []), ("COPY . /app", ["app.py", "requirements.txt", "README.md"]),
       ("RUN pip install -r requirements.txt", []), ("CMD python app.py", [])]
GOOD = [("FROM python:3.12-slim", []), ("COPY requirements.txt .", ["requirements.txt"]),
        ("RUN pip install -r requirements.txt", []), ("COPY . /app", ["app.py", "requirements.txt", "README.md"]),
        ("CMD python app.py", [])]`,
T:[["rebuilt(BAD, {'app.py'})","[1, 2, 3]"],["rebuilt(GOOD, {'app.py'})","[3, 4]"],["rebuilt(GOOD, {'requirements.txt'})","[1, 2, 3, 4]"],["rebuilt(GOOD, set())","[]"],["[s[0] for s in better_order([('FROM x', []), ('COPY . .', ['a', 'b']), ('COPY req .', ['req'])])]","['FROM x', 'COPY req .', 'COPY . .']"]],
h:[`Once one step is invalidated, every later step is too.`],
sol:R`def rebuilt(steps, changed):
    out, dirty = [], False
    for i, (_, files) in enumerate(steps):
        if dirty or any(f in changed for f in files):
            dirty = True
            out.append(i)
    return out

def better_order(steps):
    return steps[:1] + sorted(steps[1:], key=lambda s: len(s[1]))`,
why:`Copying the whole source before installing dependencies means every code change reinstalls every package. Copying only the dependency manifest first lets the slow install layer stay cached until dependencies actually change, turning multi-minute builds into seconds. Multi-stage builds and .dockerignore keep images small too.`,
w:["COPY . . at the top, so any change rebuilds everything.","Order steps from least to most frequently changing.",["A changed input invalidates its layer","Every later layer rebuilds too","Copy the dependency manifest before the source"],"The reorder helper is a toy: real reordering must respect what each step needs."]});

// ---------- cloud.k8s ----------
P({id:"en5",tp:"eng",c:"cloud.k8s",t:"A reconcile loop and the autoscaler",d:"M",pr:1,p:`Write <code>reconcile(desired, pods)</code> like a Deployment controller: <code>desired</code> is <code>{"replicas": n, "image": img}</code>; pods are dicts <code>{"name", "image", "status"}</code> (status "Running", "Pending" or "Failed"). Return a list of actions: delete every Failed pod; delete pods with the wrong image; then create pods (as <code>("create", img)</code>) or delete the extra healthy pods with the highest names (in the order of their names) so the number of remaining pods equals replicas. Actions: <code>("delete", name)</code> in pod order, then creates or extra deletes. Then <code>hpa(current, metric, target, min_r, max_r)</code> = ceil(current × metric / target) clamped to [min_r, max_r].`,
sig:"reconcile(desired, pods)",st:R`import math

def reconcile(desired, pods):
    pass

def hpa(current, metric, target, min_r, max_r):
    pass`,
setup:R`PODS = [{"name": "web-1", "image": "v2", "status": "Running"}, {"name": "web-2", "image": "v1", "status": "Running"},
        {"name": "web-3", "image": "v2", "status": "Failed"}, {"name": "web-4", "image": "v2", "status": "Pending"}]`,
T:[["reconcile({'replicas': 3, 'image': 'v2'}, PODS)","[('delete', 'web-2'), ('delete', 'web-3'), ('create', 'v2')]"],["reconcile({'replicas': 1, 'image': 'v2'}, PODS)","[('delete', 'web-2'), ('delete', 'web-3'), ('delete', 'web-4')]"],["reconcile({'replicas': 0, 'image': 'v2'}, [])","[]"],["hpa(4, 90, 60, 2, 10)","6"],["hpa(4, 10, 60, 2, 10)","2"],["hpa(8, 200, 50, 1, 20)","20"]],
h:[`Collect deletions in pod order first, then compare the survivors with replicas.`],
sol:R`import math

def reconcile(desired, pods):
    actions, keep = [], []
    for p in pods:
        if p["status"] == "Failed" or p["image"] != desired["image"]:
            actions.append(("delete", p["name"]))
        else:
            keep.append(p)
    n = desired["replicas"]
    if len(keep) < n:
        actions += [("create", desired["image"])] * (n - len(keep))
    else:
        extra = sorted(keep, key=lambda p: p["name"])[n:]
        actions += [("delete", p["name"]) for p in extra]
    return actions

def hpa(current, metric, target, min_r, max_r):
    return max(min_r, min(max_r, math.ceil(current * metric / target)))`,
why:`Kubernetes is a set of control loops: you declare desired state, and controllers keep comparing it with reality and acting on the difference. That's why a crashed pod is replaced automatically. The Horizontal Pod Autoscaler applies the proportional formula to metrics like CPU, within bounds and with stabilisation windows to avoid flapping.`,
w:["Scripts that run commands once and hope the state stays put.","Continuously diff desired vs actual state and act on the difference.",["Remove broken and outdated pods","Create or remove to match replicas","Autoscale: ceil(current × metric / target), clamped"],"Real rolling updates replace pods gradually (maxSurge, maxUnavailable)."]});

P({id:"en6",tp:"eng",c:"cloud.k8s",t:"Simulate a rolling update",d:"M",pr:1,p:`Write <code>rolling_update(replicas, max_surge, max_unavailable)</code> simulating a Deployment moving from old to new pods. Each step: first create as many new pods as allowed (total pods ≤ replicas + max_surge, and no more new pods than replicas), and they become ready immediately; then delete as many old pods as allowed (ready pods ≥ replicas − max_unavailable). Repeat until all pods are new. Return the list of <code>(old, new)</code> counts after each step.`,
sig:"rolling_update(replicas, max_surge, max_unavailable)",
T:[["rolling_update(4, 1, 0)","[(3, 1), (2, 2), (1, 3), (0, 4)]"],["rolling_update(4, 2, 1)","[(1, 2), (0, 4)]"],["rolling_update(3, 0, 1)","[(2, 0), (1, 1), (0, 2), (0, 3)]"]],
h:[`Creation limit: replicas + surge − (old + new). Deletion limit: (old + new) − (replicas − unavailable). With surge 0, deleting must come before creating in the first step: handle by allowing deletes even when nothing was created.`],
sol:R`def rolling_update(replicas, max_surge, max_unavailable):
    old, new, out = replicas, 0, []
    while old > 0 or new < replicas:
        create = max(0, min(replicas + max_surge - (old + new), replicas - new))
        new += create
        delete = max(0, min(old, (old + new) - (replicas - max_unavailable)))
        old -= delete
        if create == 0 and delete == 0:
            raise ValueError("stuck: surge and unavailable cannot both be 0")
        out.append((old, new))
    return out`,
why:`Rolling updates replace pods gradually so the service stays up. max_surge trades extra capacity (cost) for speed; max_unavailable trades capacity during the rollout for not needing spare room. With readiness probes, a broken new version stalls the rollout instead of taking everything down, and kubectl rollout undo reverts.`,
w:["Stopping all old pods, then starting new ones (downtime).","Add new pods and remove old ones in steps within surge/unavailable limits.",["Create up to the surge limit","Delete down to the availability floor","Repeat until no old pods remain"],"Surge 0 and unavailable 0 together can never make progress."]});

// ---------- cloud.serverless ----------
P({id:"en7",tp:"eng",c:"cloud.serverless",t:"Cold starts and serverless cost",d:"M",pr:1,p:`Requests arrive at times (seconds, sorted), each running <code>duration</code> seconds. An idle instance is reused if available; one that's been idle longer than <code>idle_timeout</code> is shut down. If no warm idle instance exists, a new one starts with a cold start (adding <code>cold</code> seconds to that request). Write <code>simulate(times, duration, cold, idle_timeout)</code> returning <code>(cold_starts, max_instances)</code>. Then <code>lambda_cost(requests, avg_ms, memory_mb, price_gb_s, price_per_million)</code> = requests × avg_ms/1000 × memory_mb/1024 × price_gb_s + requests/1e6 × price_per_million, rounded to 2 decimals.`,
sig:"simulate(times, duration, cold, idle_timeout)",st:R`def simulate(times, duration, cold, idle_timeout):
    pass

def lambda_cost(requests, avg_ms, memory_mb, price_gb_s, price_per_million):
    pass`,
T:[["simulate([0, 0.5, 10, 100], 1, 2, 60)","(3, 2)"],["simulate([0, 5, 10], 1, 1, 3)","(2, 1)"],["simulate([], 1, 1, 60)","(0, 0)"],["lambda_cost(10_000_000, 120, 512, 0.0000166667, 0.20)","12.0"]],
h:[`Track each instance's free_at time. An instance is usable for a request at t if free_at ≤ t and t − free_at ≤ idle_timeout.`],
sol:R`def simulate(times, duration, cold, idle_timeout):
    free_at, colds = [], 0
    peak = 0
    for t in times:
        free_at = [f for f in free_at if not (f <= t and t - f > idle_timeout)]
        idle = [i for i, f in enumerate(free_at) if f <= t]
        if idle:
            free_at[idle[0]] = t + duration
        else:
            colds += 1
            free_at.append(t + cold + duration)
        peak = max(peak, len(free_at))
    return colds, peak

def lambda_cost(requests, avg_ms, memory_mb, price_gb_s, price_per_million):
    return round(requests * avg_ms / 1000 * memory_mb / 1024 * price_gb_s + requests / 1e6 * price_per_million, 2)`,
why:`Serverless scales to zero and bills per millisecond, ideal for spiky or low traffic: 10 million short requests cost about $12. The trade-offs are cold starts on scale-up or after idle periods (mitigated with provisioned concurrency, smaller packages, faster runtimes), execution time limits, and a per-request cost that loses to containers under heavy steady load.`,
w:["Running servers 24/7 for traffic that comes in bursts.","Pay per request; accept occasional cold starts.",["Reuse warm idle instances","Start new ones (cold) when none is free","Retire instances idle too long"],"Concurrent requests each need their own instance."]});

// ---------- cloud.cicd ----------
P({id:"en8",tp:"eng",c:"cloud.cicd",t:"Monorepo CI: which jobs run?",d:"M",pr:1,p:`Jobs have path filters (glob patterns) and dependencies: <code>jobs</code> maps name → <code>{"paths": [...], "needs": [...]}</code>. Write <code>jobs_to_run(jobs, changed_files)</code>: a job is triggered if any changed file matches any of its patterns (fnmatch), and every job that (transitively) needs a triggered job also runs, along with the jobs it needs. Return the jobs in a valid order (topological, ties alphabetical).`,
sig:"jobs_to_run(jobs, changed_files)",
setup:R`JOBS = {"lint": {"paths": ["*.py"], "needs": []},
        "test-api": {"paths": ["api/*"], "needs": ["lint"]},
        "test-web": {"paths": ["web/*"], "needs": []},
        "build": {"paths": [], "needs": ["test-api", "test-web"]},
        "docs": {"paths": ["docs/*"], "needs": []}}`,
T:[["jobs_to_run(JOBS, ['api/users.py'])","['lint', 'test-api', 'test-web', 'build']"],["jobs_to_run(JOBS, ['docs/intro.md'])","['docs']"],["jobs_to_run(JOBS, ['README.md'])","[]"]],
h:[`Triggered set → add dependants repeatedly → add their dependencies repeatedly → topological sort.`],
sol:R`from fnmatch import fnmatch
def jobs_to_run(jobs, changed_files):
    run = {j for j, spec in jobs.items() if any(fnmatch(f, p) for f in changed_files for p in spec["paths"])}
    grew = True
    while grew:
        grew = False
        for j, spec in jobs.items():
            if j not in run and any(n in run for n in spec["needs"]):
                run.add(j)
                grew = True
            if j in run:
                for n in spec["needs"]:
                    if n not in run:
                        run.add(n)
                        grew = True
    order, done = [], set()
    while len(order) < len(run):
        ready = sorted(j for j in run if j not in done and all(n in done for n in jobs[j]["needs"]))
        order.append(ready[0])
        done.add(ready[0])
    return order`,
why:`In a monorepo, running every test on every change wastes time and money. Path filters and dependency graphs (GitHub Actions paths and needs, Bazel, Nx, Turborepo) run only what a change can affect, plus what depends on it. Get the graph wrong and broken code slips through, so shared code should trigger everything downstream.`,
w:["Running the full pipeline for a typo in the README.","Trigger jobs by changed paths, then include dependants and their prerequisites.",["Match changed files to path filters","Add downstream jobs, then their upstream needs","Order topologically"],"fnmatch's * also matches '/', unlike shell globs."]});

// ---------- cloud.terraform ----------
P({id:"en9",tp:"eng",c:"cloud.terraform",t:"Compute a Terraform-style plan",d:"M",pr:1,p:`<code>desired</code> and <code>state</code> map resource address → attribute dict. <code>force_new</code> maps resource type (the part before the first ".") → attributes that can't be changed in place. Write <code>plan(desired, state, force_new)</code> returning a sorted list of <code>(address, action)</code> with action "create", "delete", "update" (some attributes differ, all updatable) or "replace" (a force-new attribute differs); unchanged resources are omitted. Then <code>summary(p)</code> returning a string like "Plan: 1 to add, 1 to change, 1 to destroy." where a replace counts as one add and one destroy.`,
sig:"plan(desired, state, force_new)",st:R`def plan(desired, state, force_new):
    pass

def summary(p):
    pass`,
setup:R`STATE = {"aws_instance.web": {"ami": "ami-1", "type": "t3.small"}, "aws_s3_bucket.logs": {"name": "logs", "versioning": False},
         "aws_instance.old": {"ami": "ami-1", "type": "t3.micro"}}
DESIRED = {"aws_instance.web": {"ami": "ami-2", "type": "t3.small"}, "aws_s3_bucket.logs": {"name": "logs", "versioning": True},
           "aws_db_instance.main": {"engine": "postgres", "size": "db.t3.medium"}}
FORCE = {"aws_instance": ["ami"], "aws_s3_bucket": ["name"], "aws_db_instance": ["engine"]}`,
T:[["plan(DESIRED, STATE, FORCE)","[('aws_db_instance.main', 'create'), ('aws_instance.old', 'delete'), ('aws_instance.web', 'replace'), ('aws_s3_bucket.logs', 'update')]"],["summary(plan(DESIRED, STATE, FORCE))","'Plan: 2 to add, 1 to change, 2 to destroy.'"],["plan(STATE, STATE, FORCE)","[]"]],
h:[`Changed keys: {k for k in a ∪ b if a.get(k) != b.get(k)}.`],
sol:R`def plan(desired, state, force_new):
    out = []
    for addr in sorted(set(desired) | set(state)):
        if addr not in state:
            out.append((addr, "create"))
        elif addr not in desired:
            out.append((addr, "delete"))
        else:
            a, b = desired[addr], state[addr]
            changed = {k for k in set(a) | set(b) if a.get(k) != b.get(k)}
            if changed:
                fn = set(force_new.get(addr.split(".")[0], []))
                out.append((addr, "replace" if changed & fn else "update"))
    return out

def summary(p):
    add = sum(a in ("create", "replace") for _, a in p)
    change = sum(a == "update" for _, a in p)
    destroy = sum(a in ("delete", "replace") for _, a in p)
    return "Plan: " + str(add) + " to add, " + str(change) + " to change, " + str(destroy) + " to destroy."`,
why:`Infrastructure as code makes infrastructure reviewable and repeatable: terraform plan shows exactly what will change before anything does. Always read the plan: a "replace" on a database means it will be destroyed and recreated, which is how people lose data. Use lifecycle prevent_destroy on critical resources.`,
w:["Clicking around a cloud console and forgetting what was changed.","Diff desired config against recorded state; review the plan before applying.",["New → create; gone → delete","Changed attributes → update","Force-new attribute changed → replace"],"A replace destroys the old resource: watch for it on stateful resources."]});

// ---------- cloud.gitops ----------
P({id:"en10",tp:"eng",c:"cloud.gitops",t:"Detect drift between git and the cluster",d:"M",pr:1,p:`Write <code>drift(git, live, ignore)</code>: both map object name → a nested dict manifest. Compare recursively, ignoring any path listed in <code>ignore</code> (dotted paths like "metadata.resourceVersion" or "status"). Return a dict name → sorted list of differing dotted paths (where only one side has a nested dict, report just its own path, not the paths inside it); objects missing on one side are reported as <code>["(missing live)"]</code> or <code>["(not in git)"]</code>. Omit objects without differences.`,
sig:"drift(git, live, ignore)",
setup:R`GIT = {"web": {"spec": {"replicas": 3, "image": "web:1.4"}, "metadata": {"labels": {"app": "web"}}},
       "jobs": {"spec": {"schedule": "0 * * * *"}}}
LIVE = {"web": {"spec": {"replicas": 5, "image": "web:1.4"}, "metadata": {"labels": {"app": "web"}, "resourceVersion": "991"}, "status": {"ready": 5}},
        "debug-pod": {"spec": {"image": "busybox"}}}
IGN = ["metadata.resourceVersion", "status"]`,
T:[["drift(GIT, LIVE, IGN)","{'debug-pod': ['(not in git)'], 'jobs': ['(missing live)'], 'web': ['spec.replicas']}"],["drift(GIT, GIT, [])","{}"],["drift({'a': {'x': {'y': 1}}}, {'a': {'x': {'y': 1, 'z': 2}}}, [])","{'a': ['x.z']}"]],
h:[`A recursive helper diff(a, b, prefix) that skips ignored prefixes and recurses when both values are dicts.`],
sol:R`def drift(git, live, ignore):
    def diff(a, b, prefix):
        out = []
        for k in set(a) | set(b):
            path = prefix + k
            if path in ignore:
                continue
            va, vb = a.get(k), b.get(k)
            if isinstance(va, dict) and isinstance(vb, dict):
                out += diff(va, vb, path + ".")
            elif va != vb:
                out.append(path)
        return out
    result = {}
    for name in set(git) | set(live):
        if name not in live:
            d = ["(missing live)"]
        elif name not in git:
            d = ["(not in git)"]
        else:
            d = sorted(diff(git[name], live[name], ""))
        if d:
            result[name] = d
    return dict(sorted(result.items()))`,
why:`GitOps makes git the source of truth: an agent (Argo CD, Flux) continuously compares the cluster with the repository and reconciles any drift, like someone running kubectl scale by hand. Every change is a reviewed commit, rollback is git revert, and fields owned by controllers (status, autoscaled replicas) must be ignored or they'll fight.`,
w:["Hot-fixing the cluster with kubectl and forgetting to update the repo.","Diff live objects against git, ignoring server-managed fields, and reconcile.",["Compare manifests recursively","Skip ignored paths","Report missing objects on either side"],"If an HPA manages replicas, ignore spec.replicas or the two will fight."]});

// ---------- cloud.observability ----------
P({id:"en11",tp:"eng",c:"cloud.observability",t:"Rebuild a trace and find the slow span",d:"M",pr:1,p:`Spans are dicts <code>{"id", "parent", "name", "start", "end"}</code> (parent None for the root). Write <code>tree(spans)</code> returning an indented string, one line per span as <code>"  " × depth + name + " " + duration + "ms"</code>, children ordered by start time. Then <code>self_time(spans)</code> returning a dict name → duration minus the time covered by its direct children (assume children don't overlap), sorted by self time descending.`,
sig:"tree(spans)",st:R`def tree(spans):
    pass

def self_time(spans):
    pass`,
setup:R`SPANS = [{"id": 1, "parent": None, "name": "GET /checkout", "start": 0, "end": 480},
         {"id": 2, "parent": 1, "name": "auth", "start": 5, "end": 25},
         {"id": 3, "parent": 1, "name": "cart-service", "start": 30, "end": 130},
         {"id": 4, "parent": 3, "name": "SELECT cart", "start": 35, "end": 120},
         {"id": 5, "parent": 1, "name": "payment-api", "start": 140, "end": 460}]`,
T:[["tree(SPANS)","'GET /checkout 480ms\\n  auth 20ms\\n  cart-service 100ms\\n    SELECT cart 85ms\\n  payment-api 320ms'"],["self_time(SPANS)","{'payment-api': 320, 'SELECT cart': 85, 'GET /checkout': 40, 'auth': 20, 'cart-service': 15}"],["tree([{'id': 'a', 'parent': None, 'name': 'job', 'start': 0, 'end': 7}])","'job 7ms'"]],
h:[`Build a children map from parent id; DFS from the root.`],
sol:R`def _children(spans):
    kids = {}
    for s in spans:
        kids.setdefault(s["parent"], []).append(s)
    for v in kids.values():
        v.sort(key=lambda s: s["start"])
    return kids

def tree(spans):
    kids, lines = _children(spans), []
    def walk(s, depth):
        lines.append("  " * depth + s["name"] + " " + str(s["end"] - s["start"]) + "ms")
        for c in kids.get(s["id"], []):
            walk(c, depth + 1)
    for root in kids.get(None, []):
        walk(root, 0)
    return "\n".join(lines)

def self_time(spans):
    kids = _children(spans)
    t = {s["name"]: (s["end"] - s["start"]) - sum(c["end"] - c["start"] for c in kids.get(s["id"], [])) for s in spans}
    return dict(sorted(t.items(), key=lambda kv: -kv[1]))`,
why:`Logs tell you what happened, metrics tell you how much, and traces tell you where the time went across services. A trace waterfall instantly shows that this checkout is slow because of the payment API, not the database. OpenTelemetry is the standard way to emit all three, with trace ids linking them together.`,
w:["Grepping logs on five services to guess which one is slow.","Link spans by parent id into a tree; look at durations and self time.",["Group spans by parent","Print depth-first with durations","Self time = duration − children"],"Parallel child spans would overlap; then self time needs interval merging."]});

// ---------- cloud.sre ----------
P({id:"en12",tp:"eng",c:"cloud.sre",t:"Error budgets and burn-rate alerts",d:"M",pr:1,p:`For an availability SLO (like 0.999), the error budget is 1 − SLO. The burn rate over a window is (error rate in that window) / budget. Write <code>burn_rate(errors, total, slo)</code> rounded to 2 decimals, and <code>should_page(windows, slo)</code> using multi-window alerting: windows is a dict with "1h", "5m", "6h", "30m" → (errors, total). Page "fast" if both 1h and 5m burn rates ≥ 14.4; else "slow" if both 6h and 30m ≥ 6; else None. Also <code>budget_left(slo, days, bad_minutes)</code>: remaining minutes of downtime allowed in the period, rounded to 1 decimal (negative if more was used).`,
sig:"should_page(windows, slo)",st:R`def burn_rate(errors, total, slo):
    pass

def should_page(windows, slo):
    pass

def budget_left(slo, days, bad_minutes):
    pass`,
T:[["burn_rate(50, 10000, 0.999)","5.0"],["should_page({'1h': (200, 10000), '5m': (30, 1000), '6h': (300, 60000), '30m': (40, 5000)}, 0.999)","'fast'"],["should_page({'1h': (100, 10000), '5m': (2, 1000), '6h': (400, 60000), '30m': (40, 5000)}, 0.999)","'slow'"],["should_page({'1h': (1, 10000), '5m': (0, 1000), '6h': (5, 60000), '30m': (1, 5000)}, 0.999)","None"],["budget_left(0.999, 30, 12.5)","30.7"]],
h:[`A 30-day 99.9% SLO allows 43.2 minutes of downtime.`],
sol:R`def burn_rate(errors, total, slo):
    return round((errors / total) / (1 - slo), 2) if total else 0.0

def should_page(windows, slo):
    b = {w: burn_rate(e, t, slo) for w, (e, t) in windows.items()}
    if b["1h"] >= 14.4 and b["5m"] >= 14.4:
        return "fast"
    if b["6h"] >= 6 and b["30m"] >= 6:
        return "slow"
    return None

def budget_left(slo, days, bad_minutes):
    return round(days * 24 * 60 * (1 - slo) - bad_minutes, 1)`,
why:`Alerting on "error rate > 1%" pages people for blips and misses slow leaks. Burn-rate alerts ask "at this rate, how fast are we spending the month's error budget?": 14.4× burns 2% of a 30-day budget in an hour, worth waking someone; the short window confirms it's still happening, so alerts clear quickly after recovery. This is the approach from Google's SRE workbook.`,
w:["Static thresholds that are either noisy or blind to slow burns.","Alert on how fast the error budget is being consumed, confirmed by a short window.",["Budget = 1 − SLO","Burn rate = error rate / budget","Fast and slow multi-window rules"],"Both windows must exceed the threshold, so alerts stop soon after a fix."]});

// ---------- cloud.vpc ----------
P({id:"en13",tp:"eng",c:"cloud.vpc",t:"Plan subnets for a VPC",d:"M",pr:1,p:`Write <code>plan_subnets(vpc_cidr, needs)</code>: <code>needs</code> is a list of <code>(name, hosts)</code>. Allocate each subnet the smallest prefix whose size minus 5 reserved addresses (as AWS reserves) is at least hosts. Start with the one that needs the most hosts (ties by name), each at the lowest free aligned address in the VPC. Return a dict name → CIDR string, or raise ValueError if space runs out. Then <code>overlaps(cidrs)</code> returning sorted pairs of CIDRs that overlap.`,
setup:R`def error(f, *a):
    try:
        f(*a)
    except Exception as e:
        return type(e).__name__
    return "no error"`,
sig:"plan_subnets(vpc_cidr, needs)",st:R`import ipaddress

def plan_subnets(vpc_cidr, needs):
    pass

def overlaps(cidrs):
    pass`,
T:[["plan_subnets('10.0.0.0/24', [('public-a', 20), ('private-a', 100), ('db-a', 10)])","{'private-a': '10.0.0.0/25', 'public-a': '10.0.0.128/27', 'db-a': '10.0.0.160/28'}"],["plan_subnets('10.0.0.0/16', [('x', 250)])","{'x': '10.0.0.0/24'}"],["overlaps(['10.0.0.0/16', '10.0.5.0/24', '192.168.0.0/24', '10.1.0.0/16'])","[('10.0.0.0/16', '10.0.5.0/24')]"]],
h:[`Candidate subnets: list(vpc.subnets(new_prefix=p)); pick the first that doesn't overlap any allocated one.`],
sol:R`import ipaddress

def plan_subnets(vpc_cidr, needs):
    vpc = ipaddress.ip_network(vpc_cidr)
    used, out = [], {}
    for name, hosts in sorted(needs, key=lambda n: (-n[1], n[0])):
        prefix = 32
        while 2 ** (32 - prefix) - 5 < hosts:
            prefix -= 1
        if prefix < vpc.prefixlen:
            raise ValueError("VPC too small for " + name)
        for cand in vpc.subnets(new_prefix=prefix):
            if not any(cand.overlaps(u) for u in used):
                used.append(cand)
                out[name] = str(cand)
                break
        else:
            raise ValueError("no space for " + name)
    return out

def overlaps(cidrs):
    nets = [ipaddress.ip_network(c) for c in cidrs]
    return sorted((str(a), str(b)) for i, a in enumerate(nets) for b in nets[i + 1:] if a.overlaps(b))`,
why:`VPC address plans are hard to change later: overlapping ranges block VPC peering and VPN connections to offices or other clouds. Plan generously (a /16 per VPC, subnets per availability zone and tier: public for load balancers, private for apps, isolated for databases) and keep a registry so environments never overlap.`,
w:["Picking 10.0.0.0/16 for every VPC, then needing to connect them.","Size subnets by host count, allocate aligned blocks, and check for overlaps.",["Smallest prefix with enough usable addresses","Allocate largest first at the lowest free block","Check every pair for overlap"],"AWS reserves 5 addresses in every subnet."]});

// ---------- cloud.iam ----------
P({id:"en14",tp:"eng",c:"cloud.iam",t:"Evaluate IAM policies",d:"M",pr:1,p:`Policies are lists of statements <code>{"effect": "Allow"|"Deny", "action": [...], "resource": [...]}</code> with wildcards (* and ?, use fnmatch.fnmatchcase). Write <code>evaluate(policies, action, resource)</code> returning "Allow", "ExplicitDeny" or "ImplicitDeny" with AWS's logic: any matching Deny wins; otherwise any matching Allow; otherwise implicit deny. Then <code>unused_wildcards(policies)</code> returning sorted actions that are a bare "*" or end with ":*" in Allow statements (a least-privilege warning).`,
sig:"evaluate(policies, action, resource)",st:R`from fnmatch import fnmatchcase

def evaluate(policies, action, resource):
    pass

def unused_wildcards(policies):
    pass`,
setup:R`DEV = [{"effect": "Allow", "action": ["s3:GetObject", "s3:PutObject"], "resource": ["arn:aws:s3:::app-data/*"]},
       {"effect": "Allow", "action": ["logs:*"], "resource": ["*"]},
       {"effect": "Deny", "action": ["s3:*"], "resource": ["arn:aws:s3:::app-data/secrets/*"]}]`,
T:[["evaluate(DEV, 's3:GetObject', 'arn:aws:s3:::app-data/report.csv')","'Allow'"],["evaluate(DEV, 's3:GetObject', 'arn:aws:s3:::app-data/secrets/key.pem')","'ExplicitDeny'"],["evaluate(DEV, 's3:DeleteObject', 'arn:aws:s3:::app-data/report.csv')","'ImplicitDeny'"],["evaluate(DEV, 'logs:PutLogEvents', 'arn:aws:logs:eu-west-1:1:log-group:x')","'Allow'"],["unused_wildcards(DEV)","['logs:*']"]],
h:[`A statement matches if any action pattern and any resource pattern match.`],
sol:R`from fnmatch import fnmatchcase

def _matches(st, action, resource):
    return any(fnmatchcase(action, a) for a in st["action"]) and any(fnmatchcase(resource, r) for r in st["resource"])

def evaluate(policies, action, resource):
    hits = [s for s in policies if _matches(s, action, resource)]
    if any(s["effect"] == "Deny" for s in hits):
        return "ExplicitDeny"
    if any(s["effect"] == "Allow" for s in hits):
        return "Allow"
    return "ImplicitDeny"

def unused_wildcards(policies):
    return sorted({a for s in policies if s["effect"] == "Allow" for a in s["action"] if a == "*" or a.endswith(":*")})`,
why:`Everything in the cloud is an API call checked against IAM, so IAM mistakes are the most common cause of cloud breaches. Deny by default, explicit deny always wins (used for guardrails like service control policies), and least privilege means specific actions on specific resources. Tools like IAM Access Analyzer suggest policies from actual usage.`,
w:["Granting AdministratorAccess to make an error go away.","Default deny; explicit deny wins; allow only specific actions on specific resources.",["Find matching statements","Any Deny → ExplicitDeny","Any Allow → Allow, else ImplicitDeny"],"Wildcards like s3:* often grant far more than intended (including delete)."]});

// ---------- cloud.cost ----------
P({id:"en15",tp:"eng",c:"cloud.cost",t:"Rightsize instances",d:"M",pr:1,p:`Instance sizes form a ladder: <code>SIZES = [("small", 2, 0.05), ("medium", 4, 0.10), ("large", 8, 0.20), ("xlarge", 16, 0.40)]</code> as (name, vcpus, $/hour). For each running instance <code>(id, size, cpu_p95_percent)</code>, the needed vCPUs = current vCPUs × p95 / target (target 60%). Recommend the smallest size with at least that many vCPUs. Write <code>rightsize(instances)</code> returning <code>(recommendations, monthly_savings)</code>: recommendations is a list of (id, from, to) for instances whose size changes, savings is the total monthly difference (730 hours) rounded to 2 decimals (negative if upsizing costs more).`,
sig:"rightsize(instances)",
setup:R`SIZES = [("small", 2, 0.05), ("medium", 4, 0.10), ("large", 8, 0.20), ("xlarge", 16, 0.40)]
FLEET = [("i-1", "xlarge", 12), ("i-2", "large", 55), ("i-3", "medium", 95), ("i-4", "large", 20)]`,
T:[["rightsize(FLEET)","([('i-1', 'xlarge', 'medium'), ('i-3', 'medium', 'large'), ('i-4', 'large', 'medium')], 219.0)"],["rightsize([('i-9', 'small', 50)])","([], 0.0)"],["rightsize([('i-9', 'xlarge', 99)])","([], 0.0)"]],
h:[`If nothing is big enough, keep the largest size.`],
sol:R`def rightsize(instances, target=60):
    SPEC = {n: (c, p) for n, c, p in SIZES}
    recs, saving = [], 0.0
    for iid, size, p95 in instances:
        need = SPEC[size][0] * p95 / target
        new = next((n for n, c, _ in SIZES if c >= need), SIZES[-1][0])
        if new != size:
            recs.append((iid, size, new))
            saving += (SPEC[size][1] - SPEC[new][1]) * 730
    return recs, round(saving, 2)`,
why:`Most cloud fleets are overprovisioned: instances sized for a guess and never revisited. Rightsizing from real utilisation (p95, not average, with headroom) is the easiest FinOps win, alongside turning off idle dev resources, commitments for steady load, spot instances for interruptible work, and storage lifecycle rules. Tag resources so costs map to teams.`,
w:["Sizing for the worst case once and never looking again.","Size from measured p95 utilisation with headroom; review regularly.",["Needed vCPUs = vCPUs × p95 / target","Smallest size that fits","Sum the hourly differences × 730"],"Check memory too: CPU-only rightsizing can cause out-of-memory errors."]});

// ---------- swe.cli ----------
P({id:"en16",tp:"eng",c:"swe.cli",t:"Run a Unix pipeline in Python",d:"M",pr:1,p:`Write <code>pipeline(lines, command)</code> supporting a pipeline of these commands separated by " | ": <code>grep WORD</code> (keep lines containing WORD), <code>grep -v WORD</code>, <code>grep -i WORD</code> (case-insensitive), <code>sort</code>, <code>sort -rn</code> (numeric by the first field, descending), <code>uniq -c</code> (collapse adjacent duplicates into lines formatted as <code>f"{count:>7} {line}"</code>), <code>head -N</code>, <code>wc -l</code> (a single line with the count), <code>cut -dX -fN</code> (split on character X, keep field N, 1-based). Return the output lines.`,
sig:"pipeline(lines, command)",
setup:R`LOG = ["GET /home 200", "GET /cart 500", "POST /cart 200", "GET /home 200", "GET /cart 500", "get /admin 403"]`,
T:[["pipeline(LOG, 'grep 500 | wc -l')","['2']"],["pipeline(LOG, 'cut -d  -f2 | sort | uniq -c | sort -rn | head -2')","['      3 /cart', '      2 /home']"],["pipeline(LOG, 'grep -i get | grep -v 200')","['GET /cart 500', 'GET /cart 500', 'get /admin 403']"],["pipeline(['b', 'a', 'b'], 'sort | uniq -c')","['      1 a', '      2 b']"]],
h:[`Split the pipeline on " | ". For cut, the delimiter is the single character right after "-d" (a space in the test), so read it by position instead of splitting on spaces.`],
sol:R`def pipeline(lines, command):
    for cmd in command.split(" | "):
        if cmd.startswith("cut -d"):
            delim = cmd[6]
            field = int(cmd[cmd.index("-f", 7) + 2:])
            lines = [l.split(delim)[field - 1] for l in lines]
            continue
        parts = cmd.split()
        name, args = parts[0], parts[1:]
        if name == "grep":
            if args[0] == "-v":
                lines = [l for l in lines if args[1] not in l]
            elif args[0] == "-i":
                lines = [l for l in lines if args[1].lower() in l.lower()]
            else:
                lines = [l for l in lines if args[0] in l]
        elif name == "sort":
            if args == ["-rn"]:
                lines = sorted(lines, key=lambda l: float(l.split()[0]), reverse=True)
            else:
                lines = sorted(lines)
        elif name == "uniq":
            out = []
            for l in lines:
                if out and out[-1][1] == l:
                    out[-1][0] += 1
                else:
                    out.append([1, l])
            lines = [f"{c:>7} {l}" for c, l in out]
        elif name == "head":
            lines = lines[:int(args[0][1:])]
        elif name == "wc":
            lines = [str(len(lines))]
    return lines`,
why:`Small composable tools connected by pipes answer most log questions in one line: <code>cut -d' ' -f2 access.log | sort | uniq -c | sort -rn | head</code> lists the top endpoints. uniq only collapses adjacent lines, which is why sort comes first. Knowing the shell well makes debugging production systems much faster.`,
w:["Writing a script for every one-off log question.","Chain small tools: filter, extract, sort, count, limit.",["Split the pipeline","Apply each command to the lines","uniq needs sorted input"],"sort -rn sorts numerically; plain sort would put 10 before 9."]});

// ---------- swe.git ----------
P({id:"en17",tp:"eng",c:"swe.git",t:"How git stores objects",d:"M",pr:1,p:`Git names a file's content by <code>sha1(b"blob " + str(len(data)).encode() + b"\\0" + data)</code>. Write <code>hash_object(data)</code> returning the hex id (data is bytes). Then <code>Repo</code> with <code>commit(files, message)</code> storing blobs by id (deduplicated) and a commit dict <code>{"files": {path: blob_id}, "parent": previous commit id or None, "message"}</code> whose id is the sha1 of repr(commit dict) (hex, first 7 chars); <code>log()</code> returning messages from newest to oldest; and <code>blob_count()</code>.`,
sig:"hash_object(data)",st:R`import hashlib

def hash_object(data):
    pass

class Repo:
    def __init__(self):
        pass

    def commit(self, files, message):
        pass

    def log(self):
        pass

    def blob_count(self):
        pass`,
T:[["hash_object(b'hello\\n')","'ce013625030ba8dba906f756967f9e9ca394464a'"],["hash_object(b'')","'e69de29bb2d1d6434b8b29ae775ad8c2e48c5391'"],["(lambda r: (r.commit({'a.txt': b'hi', 'b.txt': b'hi'}, 'first'), r.commit({'a.txt': b'hi', 'b.txt': b'bye'}, 'second'), r.log(), r.blob_count())[2:])(Repo())","(['second', 'first'], 2)"]],
h:[`Store blobs in a dict id → data; identical content gets the same id, so storing it twice costs nothing.`],
sol:R`import hashlib

def hash_object(data):
    return hashlib.sha1(b"blob " + str(len(data)).encode() + b"\0" + data).hexdigest()

class Repo:
    def __init__(self):
        self.blobs, self.commits, self.head = {}, {}, None

    def commit(self, files, message):
        tree = {}
        for path, data in files.items():
            bid = hash_object(data)
            self.blobs[bid] = data
            tree[path] = bid
        c = {"files": tree, "parent": self.head, "message": message}
        cid = hashlib.sha1(repr(c).encode()).hexdigest()[:7]
        self.commits[cid] = c
        self.head = cid
        return cid

    def log(self):
        out, cid = [], self.head
        while cid:
            out.append(self.commits[cid]["message"])
            cid = self.commits[cid]["parent"]
        return out

    def blob_count(self):
        return len(self.blobs)`,
why:`Git is a content-addressed store: files are blobs named by their hash, directories are trees, commits point to a tree and their parents. Identical files are stored once, history can't be altered without changing every later id, and branches are just movable pointers to commits. Knowing this demystifies reset, rebase and detached HEAD.`,
w:["Thinking git stores diffs between versions.","Git stores snapshots of content addressed by hash, linked by parent pointers.",["Blob id = sha1 of header + content","Commit = tree + parent + message","Log follows parent pointers"],"The first two test ids match real git hash-object output."]});

// ---------- swe.gitadv ----------
P({id:"en18",tp:"eng",c:"swe.gitadv",t:"Bisect and merge base",d:"M",pr:1,p:`Write <code>bisect(commits, is_bad)</code>: commits are in order from known-good (index 0 is good) to known-bad (last is bad); binary-search for the first bad commit, calling is_bad only on commits strictly between. Start with lo = 0 (good) and hi = the last index (bad), always test index (lo + hi) // 2, and move lo or hi to that index until they are next to each other. Return <code>(first_bad, tests_run)</code>. Then <code>merge_base(parents, a, b)</code> where parents maps commit → list of parents: return the common ancestor of a and b that is closest to a (BFS from a over ancestors of b, including a and b themselves).`,
sig:"bisect(commits, is_bad)",st:R`from collections import deque

def bisect(commits, is_bad):
    pass

def merge_base(parents, a, b):
    pass`,
setup:R`COMMITS = ["c" + str(i) for i in range(100)]
BAD_FROM = 63
GRAPH = {"A": [], "B": ["A"], "C": ["B"], "D": ["C"], "E": ["B"], "F": ["E"], "M": ["D", "F"], "G": ["M"]}`,
T:[["bisect(COMMITS, lambda c: int(c[1:]) >= BAD_FROM)","('c63', 7)"],["bisect(['good', 'bad'], lambda c: True)","('bad', 0)"],["merge_base(GRAPH, 'D', 'F')","'B'"],["merge_base(GRAPH, 'G', 'F')","'F'"]],
h:[`Invariant: commits[lo] is good, commits[hi] is bad; stop when hi = lo + 1.`],
sol:R`from collections import deque

def bisect(commits, is_bad):
    lo, hi, tests = 0, len(commits) - 1, 0
    while hi - lo > 1:
        mid = (lo + hi) // 2
        tests += 1
        if is_bad(commits[mid]):
            hi = mid
        else:
            lo = mid
    return commits[hi], tests

def merge_base(parents, a, b):
    anc_b, stack = set(), [b]
    while stack:
        c = stack.pop()
        if c not in anc_b:
            anc_b.add(c)
            stack += parents.get(c, [])
    q, seen = deque([a]), {a}
    while q:
        c = q.popleft()
        if c in anc_b:
            return c
        for p in parents.get(c, []):
            if p not in seen:
                seen.add(p)
                q.append(p)
    return None`,
why:`git bisect finds the commit that introduced a bug among 100 in about 7 test runs, even when you have no idea what caused it; with <code>git bisect run ./test.sh</code> it's fully automatic. The merge base is the starting point for three-way merges and for what a rebase replays: commits since the merge base.`,
w:["Reading through 100 commits to find which one broke the build.","Binary search over history; find the merge base via ancestor sets.",["Keep a good and a bad boundary","Test the midpoint, move a boundary","Merge base: ancestors of b, BFS from a"],"Bisect needs a reliable test; flaky tests send it the wrong way."]});

// ---------- swe.clean ----------
P({id:"en19",tp:"eng",c:"swe.clean",t:"Refactor a messy function",d:"M",pr:1,p:`The setup has <code>calc(o)</code>: working but unreadable code computing an order total. Rewrite it as <code>order_total(order)</code> with clear names, small helpers and no magic numbers, behaving identically on every input. Rules hidden in the mess: line total = qty × price; members get 10% off the subtotal; orders over 100 after the member discount get free shipping, otherwise shipping is 5 (or 0 for empty orders); tax of 8% applies to the discounted subtotal (not shipping); round to 2 decimals.`,
sig:"order_total(order)",
setup:R`def calc(o):
    t = 0
    for i in o["items"]:
        t = t + i[1] * i[2]
    if o.get("m"):
        t = t - t * 0.1
    s = 0 if t > 100 or not o["items"] else 5
    return round(t + t * 0.08 + s, 2)
import random
random.seed(7)
CASES = [{"items": [(f"x{j}", random.randint(1, 5), random.choice([3.5, 10, 25, 60])) for j in range(random.randint(0, 4))],
          "m": random.random() < 0.5} for _ in range(200)]`,
T:[["all(order_total(c) == calc(c) for c in CASES)","True"],["order_total({'items': [('book', 2, 30)], 'm': True})","63.32"],["order_total({'items': [], 'm': False})","0.0"]],
h:[`Name the constants (MEMBER_DISCOUNT = 0.10, FREE_SHIPPING_OVER = 100, SHIPPING = 5, TAX = 0.08). Note the input keeps its odd shape (items as tuples, "m" for member): refactoring changes structure, not behaviour.`],
sol:R`MEMBER_DISCOUNT = 0.10
FREE_SHIPPING_OVER = 100
SHIPPING_FEE = 5
TAX_RATE = 0.08

def subtotal(items):
    return sum(qty * price for _name, qty, price in items)

def shipping(amount, items):
    return 0 if not items or amount > FREE_SHIPPING_OVER else SHIPPING_FEE

def order_total(order):
    items = order["items"]
    amount = subtotal(items)
    if order.get("m"):
        amount -= amount * MEMBER_DISCOUNT
    return round(amount + amount * TAX_RATE + shipping(amount, items), 2)`,
why:`Code is read far more than it's written. Named constants, intention-revealing names and small functions make the business rules visible (and reviewable: is tax really not charged on shipping?). The 200 random cases act as a characterisation test, proving the refactor changed nothing, which is how you refactor legacy code safely.`,
w:["Rewriting from scratch and silently changing behaviour.","Pin current behaviour with tests, then rename and extract in small steps.",["Name the magic numbers","Extract subtotal and shipping","Compare against the old function on many inputs"],"Keep the arithmetic order the same, or floating-point rounding may differ."]});

// ---------- swe.testing ----------
P({id:"en20",tp:"eng",c:"swe.testing",t:"Write tests that catch the bugs",d:"M",pr:1,p:`Write <code>check(is_leap)</code>, a test function that returns True if the given implementation of leap years is correct and False otherwise. It will be run against the correct implementation and several buggy ones (mutants). Rules: divisible by 4 → leap, except divisible by 100 → not, except divisible by 400 → leap. Your check must accept the correct one and reject every mutant.`,
sig:"check(is_leap)",
setup:R`def good(y): return y % 4 == 0 and (y % 100 != 0 or y % 400 == 0)
MUTANTS = [lambda y: y % 4 == 0,
           lambda y: y % 4 == 0 and y % 100 != 0,
           lambda y: y % 4 == 0 and (y % 100 != 0 or y % 40 == 0),
           lambda y: y % 4 == 1,
           lambda y: (y % 4 == 0 and y % 100 != 0) or y % 400 == 0 or y == 2023,
           lambda y: y % 4 == 0 and (y % 100 != 0 or y % 400 == 0) and y > 1900]`,
T:[["check(good)","True"],["[check(m) for m in MUTANTS]","[False, False, False, False, False, False]"],["check(lambda y: True)","False"]],
h:[`Pick one case from each branch: 2024 (leap), 2023 (not), 1900 (century, not), 2000 (400, leap), plus boundaries like 1600 and 1800 or 1896.`],
sol:R`def check(is_leap):
    cases = {2024: True, 2023: False, 1900: False, 2000: True, 1600: True, 1800: False, 1896: True, 2100: False, 1: False, 4: True}
    return all(is_leap(y) == want for y, want in cases.items())`,
why:`Tests are only as good as the bugs they'd catch. Mutation testing (mutmut, cosmic-ray) changes your code in small ways and checks that some test fails; surviving mutants reveal untested logic. Choosing one case per branch and boundary (equivalence classes) catches far more than many random happy-path cases.`,
w:["Testing only the obvious case (2024) and declaring victory.","One test per rule and exception, plus boundaries; verify tests fail on wrong code.",["List the branches","Pick a representative and boundary per branch","Check every case"],"The y > 1900 mutant is caught only by testing old years like 1600 or 1896."]});

// ---------- swe.tdd ----------
P({id:"en21",tp:"eng",c:"swe.tdd",t:"TDD kata: string calculator",d:"M",pr:1,p:`Build <code>add(s)</code> the TDD way: each test below was written first, then the simplest code to pass it. Rules: "" → 0; numbers separated by commas or newlines are summed; a custom delimiter can be declared with a first line <code>"//X\\n"</code> (one character); negatives raise ValueError with message <code>"negatives not allowed: -1, -3"</code> listing all of them; numbers over 1000 are ignored.`,
sig:"add(s)",
setup:R`def error(s):
    try:
        add(s)
    except ValueError as e:
        return str(e)
    return None`,
T:[["add('')","0"],["add('1,2,3')","6"],["add('1\\n2,3')","6"],["add('//;\\n1;2')","3"],["add('2,1001')","2"],["error('1,-1,2,-3')","'negatives not allowed: -1, -3'"]],
h:[`Strip the delimiter header first, then replace newlines with the delimiter and split.`],
sol:R`def add(s):
    if not s:
        return 0
    delim = ","
    if s.startswith("//"):
        delim, s = s[2], s[4:]
    nums = [int(x) for x in s.replace("\n", delim).split(delim)]
    neg = [n for n in nums if n < 0]
    if neg:
        raise ValueError("negatives not allowed: " + ", ".join(str(n) for n in neg))
    return sum(n for n in nums if n <= 1000)`,
why:`Test-driven development cycles red (write a failing test), green (simplest code that passes), refactor. It forces you to define behaviour before implementing, keeps code testable, and leaves a safety net for every rule. Katas like this one are how teams practise the rhythm.`,
w:["Writing all the code first and testing at the end.","One rule at a time: failing test, simplest pass, refactor.",["Empty and single numbers","Delimiters: comma, newline, custom","Negatives and the 1000 limit"],"Error messages are part of the behaviour: test them too."]});

// ---------- swe.debug ----------
P({id:"en22",tp:"eng",c:"swe.debug",t:"Fix three classic Python bugs",d:"M",pr:1,p:`The setup has three buggy functions. Write fixed versions with the same names plus <code>_fixed</code>: (1) <code>add_tag_fixed(tag, tags=None)</code>: the original uses a mutable default list, so tags leak between calls. (2) <code>make_multipliers_fixed()</code>: the original's lambdas all use the final loop value. (3) <code>remove_evens_fixed(nums)</code>: the original removes items while iterating and skips elements; return a new list without mutating the input.`,
sig:"add_tag_fixed(tag, tags=None)",st:R`def add_tag_fixed(tag, tags=None):
    pass

def make_multipliers_fixed():
    pass

def remove_evens_fixed(nums):
    pass`,
setup:R`def add_tag(tag, tags=[]):
    tags.append(tag)
    return tags

def make_multipliers():
    return [lambda x: x * i for i in range(4)]

def remove_evens(nums):
    for n in nums:
        if n % 2 == 0:
            nums.remove(n)
    return nums`,
T:[["(add_tag('a'), add_tag('b'))[1]","['a', 'b']"],["(add_tag_fixed('a'), add_tag_fixed('b'))","(['a'], ['b'])"],["[f(10) for f in make_multipliers()]","[30, 30, 30, 30]"],["[f(10) for f in make_multipliers_fixed()]","[0, 10, 20, 30]"],["remove_evens([2, 4, 5, 6])","[4, 5]"],["(lambda xs: (remove_evens_fixed(xs), xs))([2, 4, 5, 6])","([5], [2, 4, 5, 6])"]],
h:[`Default None then create a list inside; bind i with a default argument (lambda x, i=i: ...); use a list comprehension.`],
sol:R`def add_tag_fixed(tag, tags=None):
    if tags is None:
        tags = []
    tags.append(tag)
    return tags

def make_multipliers_fixed():
    return [lambda x, i=i: x * i for i in range(4)]

def remove_evens_fixed(nums):
    return [n for n in nums if n % 2 != 0]`,
why:`These three bugs appear constantly in real code and interviews. Default arguments are evaluated once when the function is defined; closures capture variables, not values; mutating a list while iterating shifts the indexes under the iterator. Systematic debugging (reproduce, isolate with a minimal case, form a hypothesis, test it) finds them fast.`,
w:["Changing code randomly until the symptom disappears.","Reproduce with a tiny input, understand the mechanism, fix the cause.",["Mutable default → None sentinel","Late binding → bind the value at creation","Don't mutate while iterating → build a new list"],"The first test shows the original bug really leaks state."]});

// ---------- swe.regex ----------
P({id:"en23",tp:"eng",c:"swe.regex",t:"Parse logs with regular expressions",d:"M",pr:1,p:`Write <code>parse_line(line)</code> for web server log lines like <code>203.0.113.9 - - [10/Oct/2025:13:55:36 +0000] "GET /api/users?id=3 HTTP/1.1" 200 512 0.034</code>, returning a dict with ip, time (the bracket contents), method, path (without query string), status (int), bytes (int, "-" → 0) and seconds (float), using one regex with named groups; return None if the line doesn't match. Then <code>slow_paths(lines, threshold)</code> returning a sorted list of distinct paths with any request slower than threshold seconds.`,
sig:"parse_line(line)",st:R`import re

def parse_line(line):
    pass

def slow_paths(lines, threshold):
    pass`,
setup:R`LINES = ['203.0.113.9 - - [10/Oct/2025:13:55:36 +0000] "GET /api/users?id=3 HTTP/1.1" 200 512 0.034',
         '198.51.100.2 - - [10/Oct/2025:13:55:37 +0000] "POST /api/orders HTTP/1.1" 201 - 1.250',
         'garbage line',
         '198.51.100.2 - - [10/Oct/2025:13:55:39 +0000] "GET /api/users HTTP/2.0" 500 77 2.5']`,
T:[["parse_line(LINES[0])","{'ip': '203.0.113.9', 'time': '10/Oct/2025:13:55:36 +0000', 'method': 'GET', 'path': '/api/users', 'status': 200, 'bytes': 512, 'seconds': 0.034}"],["parse_line(LINES[1])['bytes']","0"],["parse_line('garbage line')","None"],["slow_paths(LINES, 1.0)","['/api/orders', '/api/users']"]],
h:[`Pattern sketch: <code>r'(?P&lt;ip&gt;\\S+) \\S+ \\S+ \\[(?P&lt;time&gt;[^\\]]+)\\] "(?P&lt;method&gt;[A-Z]+) (?P&lt;path&gt;[^ ?"]+)\\S* [^"]*" (?P&lt;status&gt;\\d{3}) (?P&lt;bytes&gt;\\d+|-) (?P&lt;seconds&gt;[\\d.]+)'</code>`],
sol:R`import re
LINE = re.compile(r'(?P<ip>\S+) \S+ \S+ \[(?P<time>[^\]]+)\] "(?P<method>[A-Z]+) (?P<path>[^ ?"]+)\S* [^"]*" '
                  r'(?P<status>\d{3}) (?P<bytes>\d+|-) (?P<seconds>[\d.]+)$')

def parse_line(line):
    m = LINE.match(line)
    if not m:
        return None
    d = m.groupdict()
    d["status"] = int(d["status"])
    d["bytes"] = 0 if d["bytes"] == "-" else int(d["bytes"])
    d["seconds"] = float(d["seconds"])
    return d

def slow_paths(lines, threshold):
    return sorted({p["path"] for p in map(parse_line, lines) if p and p["seconds"] > threshold})`,
why:`Regular expressions are the everyday tool for parsing logs, validating input formats and search-and-replace across codebases. Named groups keep patterns readable, anchors prevent partial matches, and compiling once is faster. Know their limits too: don't parse HTML or nested structures with regex.`,
w:["Splitting on spaces, which breaks on quoted fields.","One anchored regex with named groups; convert types after matching.",["Write the pattern piece by piece","Named groups to a dict","Convert numbers; handle '-'"],"Test your pattern against bad lines too, not just good ones."]});

// ---------- swe.review ----------
P({id:"en24",tp:"eng",c:"swe.review",t:"Automate code review checks with ast",d:"H",pr:1,p:`Write <code>lint(source)</code> using Python's <code>ast</code> module, returning a sorted list of <code>(line, code)</code>: "bare-except" for <code>except:</code> without a type; "mutable-default" for a function default that is a list, dict or set literal; "unused-import" for imported names (import x / from m import y, using the alias if given) never used as a Name elsewhere; "print-call" for calls to print.`,
sig:"lint(source)",
setup:R`SRC = '''import os
import json as j
from math import sqrt, pi

def area(r, cache={}):
    try:
        return pi * r * r
    except:
        print("bad radius")

def save(path, data=[]):
    with open(path, "w") as f:
        f.write(j.dumps(data))
'''`,
T:[["lint(SRC)","[(1, 'unused-import'), (3, 'unused-import'), (5, 'mutable-default'), (8, 'bare-except'), (9, 'print-call'), (11, 'mutable-default')]"],["lint('x = 1\\n')","[]"],["lint('import sys\\nprint(sys.argv)\\n')","[(2, 'print-call')]"]],
h:[`Walk ast.walk(tree). Collect imports as name → line; collect every ast.Name id (and the root of ast.Attribute chains, which are Names anyway). The unused sqrt is on line 3.`],
sol:R`import ast
def lint(source):
    tree = ast.parse(source)
    issues, imports, used = [], {}, set()
    for node in ast.walk(tree):
        if isinstance(node, ast.ExceptHandler) and node.type is None:
            issues.append((node.lineno, "bare-except"))
        elif isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            for d in node.args.defaults + node.args.kw_defaults:
                if isinstance(d, (ast.List, ast.Dict, ast.Set)):
                    issues.append((d.lineno, "mutable-default"))
        elif isinstance(node, (ast.Import, ast.ImportFrom)):
            for a in node.names:
                imports[(a.asname or a.name).split(".")[0]] = node.lineno
        elif isinstance(node, ast.Name):
            used.add(node.id)
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id == "print":
            issues.append((node.lineno, "print-call"))
    lines_reported = set()
    for name, line in imports.items():
        if name not in used and line not in lines_reported:
            issues.append((line, "unused-import"))
            lines_reported.add(line)
    return sorted(issues)`,
why:`Human review time is precious: spend it on design, correctness and readability, and let tools catch the mechanical issues. Linters like Ruff and pylint are built exactly like this, walking the syntax tree. Running them in CI and pre-commit hooks keeps reviews focused on what matters.`,
w:["Reviewers leaving 20 comments about style and unused imports.","Automate mechanical checks by walking the AST; keep reviews for design.",["Parse to an AST","Visit nodes and match patterns","Report with line numbers"],"Line 3 imports two names; only sqrt is unused, reported once."]});

// ---------- swe.agile ----------
P({id:"en25",tp:"eng",c:"swe.agile",t:"Forecast delivery from velocity",d:"E",pr:1,p:`Write <code>forecast(velocities, backlog_points)</code> returning <code>(optimistic, likely, pessimistic)</code> sprints needed (rounded up), using the best, the average and the worst of the last 3 sprints' velocities. Then <code>burndown(total, completed_per_day)</code> returning the remaining points after each day, and <code>on_track(total, days, completed_per_day)</code>: True if remaining work after the last recorded day is at or below the ideal line (total × (1 − day/days)).`,
sig:"forecast(velocities, backlog_points)",st:R`import math

def forecast(velocities, backlog_points):
    pass

def burndown(total, completed_per_day):
    pass

def on_track(total, days, completed_per_day):
    pass`,
T:[["forecast([18, 25, 21, 24, 15], 120)","(5, 6, 8)"],["burndown(40, [5, 0, 8, 3])","[35, 35, 27, 24]"],["on_track(40, 10, [5, 0, 8, 3])","True"],["on_track(40, 10, [2, 2, 2, 2])","False"]],
h:[`Last 3: velocities[-3:].`],
sol:R`import math

def forecast(velocities, backlog_points):
    recent = velocities[-3:]
    avg = sum(recent) / len(recent)
    return (math.ceil(backlog_points / max(recent)), math.ceil(backlog_points / avg), math.ceil(backlog_points / min(recent)))

def burndown(total, completed_per_day):
    out, left = [], total
    for c in completed_per_day:
        left -= c
        out.append(left)
    return out

def on_track(total, days, completed_per_day):
    day = len(completed_per_day)
    return burndown(total, completed_per_day)[-1] <= total * (1 - day / days)`,
why:`Forecasts should be ranges, not single dates: recent velocity varies, and a range communicates uncertainty honestly to stakeholders. Story points measure the team's own pace, not productivity across teams. Burndown charts reveal early whether a sprint is slipping so scope can be discussed before the last day.`,
w:["Promising a fixed date from one optimistic estimate.","Use recent velocity to give a best/likely/worst range.",["Take the last 3 sprints","Divide the backlog by best, average, worst","Round up"],"Velocity is for planning, not for comparing teams or people."]});

// ---------- swe.semver ----------
P({id:"en26",tp:"eng",c:"swe.semver",t:"Semantic versioning and version ranges",d:"M",pr:1,p:`Write <code>parse(v)</code> returning a sortable key for "MAJOR.MINOR.PATCH" with an optional "-prerelease" (a prerelease sorts before the release: 1.0.0-rc.1 &lt; 1.0.0). Write <code>satisfies(v, rng)</code> for ranges "^1.2.3" (same major, ≥ 1.2.3; for 0.x: same minor), "~1.2.3" (same major.minor, ≥), "&gt;=1.2.3", or an exact version; prereleases only satisfy exact matches. Then <code>next_version(v, commits)</code> from conventional commit messages: any containing "BREAKING CHANGE" or a "!:" → major bump; else any starting with "feat" → minor; else "fix" → patch; else unchanged.`,
sig:"satisfies(v, rng)",st:R`def parse(v):
    pass

def satisfies(v, rng):
    pass

def next_version(v, commits):
    pass`,
T:[["sorted(['1.10.0', '1.2.0', '1.0.0', '1.0.0-rc.1', '0.9.9'], key=parse)","['0.9.9', '1.0.0-rc.1', '1.0.0', '1.2.0', '1.10.0']"],["[satisfies(v, '^1.2.3') for v in ['1.2.3', '1.9.0', '2.0.0', '1.2.2', '1.5.0-beta']]","[True, True, False, False, False]"],["[satisfies(v, '^0.2.3') for v in ['0.2.9', '0.3.0']]","[True, False]"],["[satisfies(v, '~1.2.3') for v in ['1.2.9', '1.3.0']]","[True, False]"],["next_version('1.4.2', ['fix: typo', 'feat: export csv'])","'1.5.0'"],["next_version('1.4.2', ['feat!: drop python 3.8'])","'2.0.0'"],["next_version('1.4.2', ['docs: readme'])","'1.4.2'"]],
h:[`Key: (major, minor, patch, 0 if prerelease else 1, prerelease string).`],
sol:R`def parse(v):
    core, _, pre = v.partition("-")
    major, minor, patch = (int(x) for x in core.split("."))
    return (major, minor, patch, 0 if pre else 1, pre)

def satisfies(v, rng):
    if rng[0] in "^~" or rng.startswith(">="):
        op, base = (rng[:2], rng[2:]) if rng.startswith(">=") else (rng[0], rng[1:])
    else:
        return v == rng
    pv, pb = parse(v), parse(base)
    if pv[3] == 0 or pv < pb:
        return False
    if op == ">=":
        return True
    if op == "~":
        return pv[:2] == pb[:2]
    return pv[:2] == pb[:2] if pb[0] == 0 else pv[0] == pb[0]

def next_version(v, commits):
    major, minor, patch = (int(x) for x in v.split("-")[0].split("."))
    if any("BREAKING CHANGE" in c or "!:" in c for c in commits):
        return str(major + 1) + ".0.0"
    if any(c.startswith("feat") for c in commits):
        return str(major) + "." + str(minor + 1) + ".0"
    if any(c.startswith("fix") for c in commits):
        return str(major) + "." + str(minor) + "." + str(patch + 1)
    return v`,
why:`Semantic versioning is a promise: patch = bug fixes, minor = new backward-compatible features, major = breaking changes. Ranges like ^1.2.3 let you get fixes automatically while lockfiles pin exact versions for reproducible builds. Comparing versions as strings ("1.10" < "1.2") is a classic bug; conventional commits let tools compute the next version and changelog.`,
w:["Bumping versions by feel and comparing them as strings.","Parse into numeric tuples; apply range rules; derive bumps from commit types.",["Sort key with prerelease before release","Caret, tilde and >= ranges","Breaking → major, feat → minor, fix → patch"],"Caret on 0.x versions is stricter: 0.x minors may break."]});

// ---------- practice sets ----------
PRAC("cloud.aws", {x:[["Map a web app to cloud services", "Choose AWS (or equivalent) services for a typical web app: a React front end, a Python API, PostgreSQL, user uploads, background jobs, emails, and logs. Explain each choice briefly.", "Front end: static build in S3 served by CloudFront (CDN, HTTPS). API: containers on ECS Fargate or App Runner (or Lambda for spiky traffic) behind an Application Load Balancer. Database: RDS or Aurora PostgreSQL, Multi-AZ, automated backups, in private subnets. Uploads: S3 with presigned URLs so files go directly from the browser to S3. Background jobs: SQS queue with workers (Fargate or Lambda); EventBridge for scheduled jobs. Email: SES. Cache/sessions: ElastiCache Redis. Logs and metrics: CloudWatch (or OpenTelemetry to a vendor). Secrets: Secrets Manager. DNS: Route 53. Everything defined in Terraform/CDK, IAM roles per service with least privilege."]]});
PRAC("cloud.docker", {x:[["Write a production Dockerfile", "Write a production-quality Dockerfile for a Python web API (FastAPI) and explain each choice.", "<code>FROM python:3.12-slim AS base</code> (small official image, pinned version). <code>ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1</code>. <code>WORKDIR /app</code>. <code>COPY requirements.txt .</code> then <code>RUN pip install --no-cache-dir -r requirements.txt</code> (dependency layer cached until requirements change). <code>COPY . .</code> (with a .dockerignore excluding .git, tests, venvs, secrets). <code>RUN useradd -m app</code>, <code>USER app</code> (don't run as root; the files still belong to root, so the program can read them but not change them). <code>EXPOSE 8000</code>. <code>HEALTHCHECK</code> or rely on orchestrator probes. <code>CMD [\"uvicorn\", \"main:app\", \"--host\", \"0.0.0.0\", \"--port\", \"8000\"]</code> (exec form so signals reach the process). For compiled dependencies, use a multi-stage build: build wheels in a full image, copy them into the slim one. Scan the image and pin base image digests."]]});
PRAC("cloud.k8s", {x:[["Deploy a service on Kubernetes", "Describe the Kubernetes objects you'd create to run a stateless web API with 3 replicas, zero-downtime deploys, autoscaling, configuration and secrets, and HTTPS from the internet.", "<b>Deployment:</b> 3 replicas, container image pinned by tag/digest, resource requests and limits, readiness probe (gates traffic) and liveness probe (restarts hung pods), rolling update strategy (maxSurge 1, maxUnavailable 0), pod anti-affinity or topology spread across zones. <b>Service</b> (ClusterIP) selecting the pods. <b>Ingress</b> (or Gateway API) with a TLS certificate from cert-manager routing the domain to the Service. <b>ConfigMap</b> for settings, <b>Secret</b> (ideally synced from a secrets manager) for credentials, mounted as env vars or files. <b>HorizontalPodAutoscaler</b> on CPU or request rate, min 3, max 20. <b>PodDisruptionBudget</b> (minAvailable 2) for node maintenance. A ServiceAccount with minimal permissions. All manifests in git, deployed via Helm/Kustomize and Argo CD."]]});
PRAC("cloud.cicd", {x:[["Design a CI/CD pipeline", "Design a CI/CD pipeline for a Python web service deployed to Kubernetes, from pull request to production, including how you'd roll back.", "<b>On pull request:</b> lint and type-check (ruff, mypy), unit tests with coverage, security scans (dependency audit, secret scanning, SAST), build the image, run integration tests against ephemeral services, preview environment if useful. Required reviews and checks before merge. <b>On merge to main:</b> build once, tag the image with the commit SHA, sign it, push to the registry; deploy automatically to staging; run smoke and end-to-end tests. <b>Production:</b> promote the same image (never rebuild) via GitOps commit or pipeline step; canary 5% → monitor error rate and latency against the baseline → 25% → 100%, automatic rollback on SLO breach. Database migrations run backward-compatibly (expand/contract) before code that needs them. <b>Rollback:</b> redeploy the previous image tag (or git revert in GitOps); feature flags to disable features without deploying."]]});
PRAC("cloud.observability", {x:[["Instrument a service", "You own a checkout service with no observability. What would you add first, and what dashboards and alerts would you create?", "<b>Instrumentation:</b> OpenTelemetry SDK for traces (auto-instrument HTTP, DB, HTTP client calls) with trace ids propagated across services; structured JSON logs including trace_id, request_id, user/tenant id (no secrets or PII); metrics for RED (rate, errors, duration as histograms) per endpoint and USE (utilisation, saturation, errors) for resources, plus business metrics (orders per minute, payment failures). <b>Dashboards:</b> one service overview (traffic, error rate, p50/p95/p99 latency, saturation), dependency health (payment API latency and errors), business KPIs. <b>Alerts:</b> SLO-based burn-rate alerts on availability and latency that page; lower-urgency tickets for things like disk filling; every alert links to a runbook. Avoid alerting on causes (CPU high) when symptoms are fine."]]});
PRAC("cloud.sre", {x:[["Run an incident and write the post-mortem", "Payment errors jump to 20% at 14:05 after a deploy at 14:00. Describe how you'd run the incident and what the post-mortem should contain.", "<b>During:</b> declare an incident, assign roles (incident commander, communications, operations), open a channel and a timeline. Mitigate first: roll back the 14:00 deploy (the most likely cause) rather than debugging in production; confirm error rates recover. Communicate status updates to stakeholders and customers at regular intervals. <b>After:</b> a blameless post-mortem within days: summary, impact (duration, failed payments, revenue, customers affected), timeline, root cause and contributing factors (why did tests and canary miss it? why did alerting take N minutes?), what went well, and action items with owners and dates (e.g. add an integration test, make the canary watch payment errors, automatic rollback on SLO burn). Focus on systems and processes, not individuals."]]});
PRAC("cloud.iam", {x:[["Design IAM for a team", "Design IAM for a company with developers, an on-call team, a CI pipeline, and production and staging accounts. How do people and machines get access?", "Separate cloud accounts for production, staging and shared services under an organisation, with service control policies as guardrails (deny disabling audit logs, restrict regions). Humans log in through SSO from the identity provider with MFA, assuming roles per account: developers get broad access in staging and read-only in production; on-call can assume a break-glass production role with elevated rights, time-limited and logged. No long-lived IAM user keys. CI uses OIDC federation to assume a deploy role scoped to specific resources. Each workload gets its own role (instance profile, IRSA in Kubernetes) with least privilege. Review access regularly with Access Analyzer; CloudTrail logs everything to a locked account."]]});
PRAC("cloud.cost", {x:[["Cut a cloud bill by 30%", "Your company's monthly cloud bill is $200k and growing 5% a month. Leadership asks for a 30% reduction without hurting reliability. What's your plan?", "1. <b>Visibility:</b> tag everything by team and service, build cost dashboards, find the top 10 cost drivers (often compute, databases, data transfer, storage). 2. <b>Quick wins:</b> delete idle and orphaned resources (unattached volumes, old snapshots, idle load balancers), schedule dev/staging to shut down nights and weekends, apply storage lifecycle policies. 3. <b>Rightsizing:</b> use utilisation data to downsize overprovisioned instances and databases; move to newer, cheaper instance families (Graviton/ARM). 4. <b>Pricing:</b> savings plans or reserved instances for the steady baseline; spot for batch and CI. 5. <b>Architecture:</b> reduce cross-zone and internet data transfer, add caching and CDN, use VPC endpoints instead of NAT for S3, autoscale on demand. 6. <b>Culture:</b> show teams their costs, set budgets and anomaly alerts, make cost part of design reviews."]]});
PRAC("swe.cli", {x:[["Answer questions with one-liners", "Write shell one-liners for: (1) the 10 most common IP addresses in access.log (IP is the first field); (2) count lines containing ERROR in all .log files under logs/, per file; (3) find files over 100 MB under /var; (4) replace 'foo' with 'bar' in all .py files in a directory; (5) watch a log file and show only lines with 'timeout'.", "(1) <code>cut -d' ' -f1 access.log | sort | uniq -c | sort -rn | head</code> (or awk '{print $1}'). (2) <code>grep -c ERROR logs/**/*.log</code> or <code>grep -rc ERROR logs --include='*.log'</code>. (3) <code>find /var -type f -size +100M 2&gt;/dev/null</code> (add <code>-exec ls -lh {} +</code> for sizes, or <code>du -ah /var | sort -rh | head</code>). (4) <code>sed -i 's/foo/bar/g' *.py</code> (on macOS: sed -i '' …; review with git diff, or use <code>grep -rl foo --include='*.py' . | xargs sed -i 's/foo/bar/g'</code>). (5) <code>tail -f app.log | grep --line-buffered timeout</code>."]]});
PRAC("swe.git", {x:[["Git workflow drill", "Give the git commands for: (1) create a branch for a feature and push it; (2) you committed to main by mistake (not pushed): move the commit to a new branch; (3) undo the last commit but keep the changes; (4) see what changed in a file over time; (5) discard local changes to one file; (6) undo a commit that's already pushed to a shared branch.", "(1) <code>git switch -c feature/login</code>, commit, <code>git push -u origin feature/login</code>. (2) <code>git branch feature/x</code> (points at the commit), <code>git reset --hard HEAD~1</code> on main (or origin/main), <code>git switch feature/x</code>. (3) <code>git reset --soft HEAD~1</code> (changes stay staged) or <code>--mixed</code> (unstaged). (4) <code>git log -p -- path/to/file</code>, or <code>git blame path/to/file</code> for who changed each line. (5) <code>git restore path/to/file</code>. (6) <code>git revert &lt;sha&gt;</code> and push, which adds a new commit undoing it; don't rewrite shared history."]]});
PRAC("swe.testing", {x:[["Plan tests for a feature", "Plan the tests for a 'transfer money between accounts' feature in a banking API. Which tests at which level, and which edge cases?", "<b>Unit tests</b> (fast, many): amount validation (positive, max limit, decimal precision), insufficient funds, same-account transfer rejected, currency mismatch, fee calculation. <b>Integration tests:</b> the transfer runs in one database transaction (debit and credit both happen or neither), concurrent transfers from the same account don't overdraw (row locking), idempotency key prevents duplicates on retry, audit records written. <b>API/contract tests:</b> status codes (201, 400, 403 for someone else's account, 409, 422), response schema. <b>End-to-end:</b> one happy-path flow through the real stack. <b>Non-functional:</b> load test for throughput, security tests for authorisation. Use a real database in tests (testcontainers), fixtures for accounts, and property-based tests that total money is conserved."]]});
PRAC("swe.debug", {x:[["Debug a production issue", "Users report that the app 'sometimes' shows other people's names after logging in. You can't reproduce it locally. How do you approach it?", "1. <b>Contain:</b> it's a data leak, so treat it as a security incident; consider disabling the affected feature or caching. 2. <b>Gather evidence:</b> which pages, when it started (correlate with deploys or config changes), which users, logs and traces for affected requests. 3. <b>Hypotheses:</b> 'sometimes' plus 'other people's data' strongly suggests shared state: a response cached by a CDN or proxy without varying on the session cookie; a module-level variable or singleton holding the current user in a multi-threaded or async server; connection or session reuse bugs. 4. <b>Test:</b> check Cache-Control headers on personalised pages, look for global state in request handling, reproduce with concurrent requests in a load test. 5. <b>Fix</b> the root cause, add a regression test (concurrent requests from two users), purge caches, and write a post-mortem."]]});
PRAC("swe.review", {x:[["Review a pull request", "A teammate's PR adds a 600-line 'user import from CSV' feature in one commit with no tests, and the code mixes parsing, validation and database writes in one function. Write the review you'd leave.", "Start positive and specific: thank them, note what works (the feature fills a real need, clear error messages). Then prioritise, separating blocking from optional: <b>Blocking:</b> add tests for parsing, validation and the edge cases (empty file, bad encoding, duplicate emails, huge files); wrap the inserts in a transaction or make the import idempotent so a failure halfway doesn't leave partial data; validate and limit file size. <b>Suggestions:</b> split into parse → validate → persist functions so each is testable; consider streaming rows rather than loading the whole file; batch database writes. <b>Process:</b> suggest splitting future work into smaller PRs (easier to review well). Ask questions rather than dictate ('What happens if row 300 fails?'), offer to pair, and approve once blocking items are addressed."]]});
PRAC("swe.designdoc", {x:[["Write a design doc outline", "Write the outline of a design doc for adding full-text search to a product that currently uses PostgreSQL LIKE queries. What goes in each section?", "<b>Context and problem:</b> current LIKE queries are slow (p95 2 s) and miss typos; search drives 30% of sessions. <b>Goals / non-goals:</b> p95 &lt; 200 ms, relevance ranking, typo tolerance; not personalisation or semantic search (yet). <b>Requirements:</b> data size, query volume, freshness (index within 1 minute), languages. <b>Options considered:</b> PostgreSQL full-text search (tsvector + GIN), OpenSearch/Elasticsearch, a managed service (Algolia, Typesense), with pros, cons and cost for each. <b>Proposed design:</b> chosen option, architecture diagram, indexing pipeline (CDC or outbox), query API, ranking. <b>Rollout:</b> backfill, dual-run behind a flag, compare results, migrate. <b>Risks and mitigations</b>, <b>monitoring</b>, <b>security/privacy</b> (permissions on results), <b>open questions</b>, <b>timeline</b>. Circulate for comments before building."]]});
PRAC("swe.vscode", {x:[["Set up a productive Python environment", "Describe how you'd set up a new Python project and editor so you're productive from day one.", "Project: <code>uv init</code> (or a venv with pip-tools/poetry), pinned Python version, pyproject.toml with dependencies, a lockfile. Tooling: Ruff for linting and formatting, mypy or pyright for types, pytest, pre-commit hooks running them before each commit. Editor (VS Code or PyCharm): select the project interpreter, enable format-on-save, inline type checking, test explorer and debugger launch configs; learn shortcuts for go to definition, find references, rename symbol, multi-cursor and command palette. Terminal: a good shell with history search, git aliases. A Makefile or task runner with <code>make test</code>, <code>make lint</code>. CI runs the same commands. Optionally an AI assistant for boilerplate and explanations, always reviewing its output."]]});
PRAC("swe.refactor", {x:[["Refactor legacy code safely", "You inherit a 2,000-line Python module with no tests that calculates invoices, and you need to add a new discount type. How do you change it safely?", "1. <b>Characterisation tests first:</b> capture current behaviour on real or generated inputs (golden files of inputs and outputs), including weird cases, without judging correctness yet. 2. <b>Find seams:</b> isolate I/O (database, time, external calls) behind parameters or small interfaces so the logic can be tested. 3. <b>Small refactoring steps</b>, running tests after each: rename for clarity, extract functions (e.g. the discount logic), replace conditionals with a table or strategy, remove dead code. Commit each step separately. 4. <b>Add the feature</b> test-first in the now-clean discount module. 5. Separate refactoring commits from behaviour changes in review. 6. Deploy behind a flag, compare old and new results in production (shadow run) before switching. Leave it better than you found it, but don't rewrite everything at once."]]});
