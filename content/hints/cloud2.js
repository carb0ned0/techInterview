// ==== cloud.serverless ====
HZ("xh23",
"Concurrency is arrival rate × time in the system, rounded up. Compute is billed in GB-seconds (memory in GB × seconds) plus a per-million-request fee. Anything created at module level survives across warm invocations, which is how you reuse connections.",
"Use the rounding function from <code>math</code> that goes up. Divide megabytes by the number of MB in a GB, and requests by one million. Inside <code>get_client</code>, both names are assigned, so they must be declared as module-level names.",
"Blanks: <code>ceil</code>, <code>1024</code>, <code>1e6</code> (or <code>1_000_000</code>), <code>global</code>.");
HZ("ze12",
"Little's law: the average number of things in a system equals the arrival rate times the average time each spends there. For functions, that's concurrent executions = requests per second × duration in seconds. If you need more than the limit allows, the excess share is throttled.",
"Convert milliseconds to seconds, multiply by the rate and round up for concurrency. For throttling, compare the limit with the (unrounded) need: the rejected fraction is <code>1 − limit / needed</code>, but never below zero.",
"<code>math.ceil(rps * duration_ms / 1000)</code>; <code>needed = rps * duration_ms / 1000</code>; <code>round(max(0, 1 - limit / needed), 3)</code>.");
HZ("en7",
"Each request needs a free instance. A warm idle one is reused; otherwise a new instance starts with a cold-start penalty. Instances idle longer than the timeout are reclaimed, so sparse traffic means more cold starts. Lambda's bill is GB-seconds plus a per-request fee.",
"Keep a list of times at which each instance becomes free. For each request: first drop instances idle longer than the timeout; then reuse the first instance free by now (it becomes busy until t + duration), or add a new one free at t + cold + duration and count a cold start. Track the peak list length.",
"<code>free_at = [f for f in free_at if not (f &lt;= t and t - f &gt; idle_timeout)]</code>; <code>idle = [i for i, f in enumerate(free_at) if f &lt;= t]</code>; reuse <code>idle[0]</code> or append. Cost: <code>round(requests * avg_ms / 1000 * memory_mb / 1024 * price_gb_s + requests / 1e6 * price_per_million, 2)</code>.");
HZ("nh37",
"Asynchronous invocations aren't rejected to the caller: the platform queues them and retries throttled or failed ones with backoff, and after the retries they go to a dead-letter queue (or are dropped). A short burst above the limit is absorbed by retries; a long overload ends in the DLQ.",
"Push every arrival into a heap keyed by (time, 1, arrival index). Pop events in order: a finish (kind 0) decrements the running count and records the name; a start either begins (push a finish at t + duration with the same index), or is retried (push again with the backoff), or is dead-lettered. Track the peak after each start.",
"Heap items: <code>(t, kind, idx, name, dur, attempt)</code>. On start: if <code>running &lt; limit</code>: <code>running += 1; peak = max(peak, running); push((t + dur, 0, idx, name, dur, attempt))</code>; elif <code>attempt &lt; retries</code>: <code>push((t + backoff[attempt], 1, idx, name, dur, attempt + 1))</code>; else <code>dlq.append(name)</code>.");
// ==== cloud.terraform ====
HZ("xh25",
"A plan compares the desired and the recorded state address by address: new addresses are created, vanished ones destroyed, changed ones updated. The summary counts each kind.",
"Iterate over the union of both address sets. An address absent from the configuration is deleted. An update is needed when the two attribute dicts are not equal. The destroy count comes from the delete actions.",
"Blanks: <code>|</code>, <code>desired</code>, <code>!=</code>, <code>\"delete\"</code>.");
HZ("nh40",
"Tagging policies are a common guardrail checked in CI on the Terraform plan (with tools like OPA, Sentinel or Checkov). Treating empty values as missing stops people from satisfying the check with placeholders.",
"For each address in sorted order, read <code>attrs.get(\"tags\", {})</code> and list the required names whose value is falsy. Keep only non-empty lists. Compliance is the share of resources with nothing missing.",
"<code>miss = sorted(t for t in required if not tags.get(t))</code>; <code>if miss: out[addr] = miss</code>. <code>compliance</code>: <code>100.0 if not resources else round(100 * (len(resources) - len(missing_tags(...))) / len(resources), 1)</code>.");
HZ("ze14",
"References between resources form a dependency graph: a resource must be created after the resources it references and destroyed before them. Kahn's algorithm with a sorted ready list gives a deterministic order.",
"First compute, for each resource, the set of other resources it references: an attribute string that starts with another address followed by a dot. Then repeatedly pick the alphabetically first resource whose dependencies are all created. The destroy order is the reverse.",
"<code>deps[addr] = {r for r in resources if r != addr and any(isinstance(v, str) and v.startswith(r + \".\") for v in attrs.values())}</code>; loop <code>ready = sorted(r for r in resources if r not in done and need[r] &lt;= done)</code>. <code>destroy_order = create_order(resources)[::-1]</code>.");
HZ("en9",
"A plan classifies each address: only in the configuration → create; only in state → delete; in both with different attributes → update in place, unless one of the changed attributes is force-new for that resource type, which means replace. Replacements count as both an add and a destroy in the summary.",
"Walk the sorted union of addresses. For addresses in both, compute the set of changed keys over the union of both attribute dicts, and look up the force-new attributes by the resource type (the part before the first dot). For the summary, count creates and replaces as adds, updates as changes, deletes and replaces as destroys.",
"<code>changed = {k for k in set(a) | set(b) if a.get(k) != b.get(k)}</code>; <code>fn = set(force_new.get(addr.split(\".\")[0], []))</code>; <code>\"replace\" if changed &amp; fn else \"update\"</code>. Summary: <code>add = sum(a in (\"create\", \"replace\") for _, a in p)</code> and so on, formatted into the plan sentence.");
HZ("nh41",
"With count, an instance's identity is its position, so inserting or removing an item in the middle shifts every later index: Terraform sees changed attributes on all of them (and destroys and recreates them if the change forces replacement). With for_each, identity is the key, so only the affected item changes.",
"<code>addresses</code> builds the dict with either the index or the quoted name in the brackets. <code>plan_items</code> builds the old and new maps and walks the sorted union of addresses: only new → create, only old → delete, different attributes → update or replace. <code>churn</code> counts the actions for both modes.",
"count: <code>{res + \"[\" + str(i) + \"]\": {\"name\": it} for i, it in enumerate(items)}</code>; for_each: <code>{res + '[\"' + it + '\"]': {\"name\": it} for it in items}</code>. Diff: <code>for a in sorted(set(o) | set(n))</code>. churn: <code>len(plan_items(res, old, new, \"count\")), len(plan_items(res, old, new, \"for_each\"))</code>.");
// ==== cloud.observability ====
HZ("xh27",
"Structured logs are machine-readable fields, not sentences. Nearest-rank percentiles pick an actual observation. RED summarises a service by rate, errors and duration, where errors are server-side failures (5xx) and duration is a high percentile rather than an average.",
"Turn on key sorting in <code>json.dumps</code>. Convert the 1-based rank into a 0-based index. Count statuses from the first 5xx code. Ask the percentile helper for the 95th.",
"Blanks: <code>True</code>, <code>1</code>, <code>500</code>, <code>95</code>.");
HZ("nh44",
"Averages hide tails: a handful of very slow requests move the mean a little but define the experience of the users who hit them. Percentiles describe the distribution; p99 means 1 in 100 requests is at least that slow.",
"Sort the values, then pick each percentile's value at index ⌈p/100 × n⌉ − 1. The mean is the sum over the count. For the slow share, count values strictly above the threshold.",
"<code>s = sorted(xs)</code>; <code>pct = lambda p: s[math.ceil(p * len(s) / 100) - 1]</code>; <code>{\"mean\": round(sum(s) / len(s), 1), \"p50\": pct(50), \"p95\": pct(95), \"p99\": pct(99)}</code>. <code>round(sum(x &gt; threshold for x in xs) / len(xs), 3)</code>.");
HZ("ze16",
"The Prometheus text format has one sample per line: a metric name, optional labels in braces, and a value; comment lines start with #. A rate is the increase of a counter over time; when a counter goes down, the process restarted and the counter reset, so the new value itself is the increase.",
"Parse each non-comment line with a regex into name, label text and value; parse the labels into sorted (key, value) pairs so the dict key doesn't depend on label order. For the rate, look at samples of the requested metric in the second scrape, find the same key in the first, and divide the increase by the seconds.",
"<code>re.match(r\"(\\w+)(?:\\{(.*)\\})?\\s+(\\S+)\", line)</code>; <code>labels = tuple(sorted(re.findall(r'(\\w+)=\"([^\"]*)\"', m.group(2) or \"\")))</code>. Rate: <code>inc = v - old if v &gt;= old else v</code>; <code>round(inc / seconds, 2)</code>.");
HZ("en11",
"A trace is a tree of spans linked by parent ids. Rendering it shows where time goes; self time (a span's duration minus its direct children's) shows which operation is itself slow rather than just waiting on children.",
"Group spans by parent id and sort each group by start time. Render with a recursive walk, indenting two spaces per depth level. For self time, subtract the sum of each span's direct children's durations from its own duration, then sort by self time descending.",
"<code>kids.setdefault(s[\"parent\"], []).append(s)</code>; <code>walk(s, depth)</code> appends <code>\"  \" * depth + name + \" \" + str(dur) + \"ms\"</code> then walks children. Self time: <code>(s[\"end\"] - s[\"start\"]) - sum(c[\"end\"] - c[\"start\"] for c in kids.get(s[\"id\"], []))</code>.");
HZ("nh45",
"Histograms store counts per latency bucket. Quantiles are estimated by finding the bucket holding the target rank and assuming observations are spread evenly inside it. Because bucket counts add up, histograms from many servers merge exactly; percentiles don't, so averaging per-server p99s gives a misleading number.",
"Compute the total from the last bucket and the rank. Walk the buckets keeping the previous bound and count. At the first bucket with count ≥ rank: if its bound is infinite, return the previous bound; else return <code>prev_le + (le − prev_le) × (rank − prev_count) / (count − prev_count)</code>. For merging, check all bounds match and sum counts per position.",
"<code>total = buckets[-1][1]; rank = q * total; prev_le, prev_c = 0.0, 0</code>; loop <code>for le, c in buckets: if c &gt;= rank: ...; prev_le, prev_c = le, c</code>. <code>merge</code>: <code>bounds = [le for le, _ in hists[0]]</code>, raise if any differs; <code>[(le, sum(h[i][1] for h in hists)) for i, le in enumerate(bounds)]</code>. <code>avg_vs_merged</code>: <code>round(sum(quantile(q, h) for h in hists) / len(hists), 3), quantile(q, merge(*hists))</code>.");
// ==== cloud.gitops ====
HZ("xh26",
"In GitOps the repository is the source of truth: the newest commit is what should run, rollbacks are new commits that restore an earlier state (so the audit trail survives), and the agent prunes objects that git no longer declares.",
"<code>desired</code> returns the oldest commit. <code>revert</code> pops the latest commit, rewriting history instead of recording the rollback. <code>sync</code> never deletes live objects that are missing from git.",
"Use <code>history[-1]</code>; in <code>revert</code>, <code>history.append(dict(history[-2]))</code>; in <code>sync</code>, after the applies, add <code>(\"delete\", name)</code> for <code>name in sorted(live)</code> if <code>name not in git</code>.");
HZ("nh42",
"Version strings must be compared numerically, part by part: as text, \"1.9.3\" sorts after \"1.10.0\". A constraint fixes some leading parts and lets the rest float, which is how bots apply patch or minor updates automatically.",
"Keep tags that fully match <code>\\d+\\.\\d+\\.\\d+</code>. Turn the constraint into a prefix of fixed numbers (drop the <code>x</code> part; <code>*</code> means no prefix). Keep versions whose leading parts equal the prefix, and return the one with the largest tuple.",
"<code>vs = [tuple(map(int, t.split(\".\"))) for t in tags if re.fullmatch(r\"\\d+\\.\\d+\\.\\d+\", t)]</code>; <code>fixed = () if constraint == \"*\" else tuple(int(p) for p in constraint.split(\".\")[:-1])</code>; <code>ok = [v for v in vs if v[:len(fixed)] == fixed]</code>; return <code>\".\".join(map(str, max(ok)))</code> or None.");
HZ("ze15",
"Promotion rules keep environments in order: a version reaches staging only after dev and prod only after staging, and an environment never moves backwards. Versions compare as integer tuples, not strings.",
"Check the environment name first. For staging and prod, require that the previous environment currently runs exactly this tag. For those same environments, require the new version to be strictly greater than the one they run (if any). Return a new dict rather than changing the input.",
"<code>i = ORDER.index(env)</code>; <code>if i &gt; 0 and state.get(ORDER[i - 1]) != tag: raise ValueError(\"not in previous env\")</code>; <code>if i &gt; 0 and env in state and v(tag) &lt;= v(state[env]): raise ValueError(\"downgrade\")</code>; <code>return dict(state, **{env: tag})</code>.");
HZ("en10",
"Drift detection compares the manifest in git with the live object field by field, recursing into nested dicts and skipping fields the cluster manages (status, resource versions). Objects present on only one side are reported specially.",
"Write a recursive <code>diff(a, b, prefix)</code> over the union of keys: skip paths in the ignore set; recurse when both values are dicts; otherwise record the path if the values differ. At the top level, handle missing objects, sort each object's differences and omit objects with none.",
"<code>path = prefix + k</code>; <code>if path in ignore: continue</code>; <code>if isinstance(va, dict) and isinstance(vb, dict): out += diff(va, vb, path + \".\")</code>; <code>elif va != vb: out.append(path)</code>. Return <code>dict(sorted(result.items()))</code>.");
HZ("nh43",
"A GitOps agent distinguishes two reasons for a difference: git changed (a new desired state to roll out) or the cluster changed (drift from a manual edit). It applies the first, and heals or reports the second depending on policy. Objects removed from git are pruned or left as orphans. Sync waves order dependencies, such as namespaces before the apps inside them.",
"Loop over <code>sorted(git.items(), key=lambda kv: (kv[1][0], kv[0]))</code>. For each: not live → create; live equals spec → nothing; otherwise compare <code>last.get(name)</code> with the spec to choose update versus heal/drift. Then loop over <code>sorted(live)</code> for names not in git. The status depends on whether any action is drift or orphan.",
"<code>for name, (wave, spec) in sorted(...): if name not in live: act(\"create\") elif live[name] != spec: act(\"update\" if last.get(name) != spec else (\"heal\" if self_heal else \"drift\"))</code>. Then <code>act(\"delete\" if prune else \"orphan\")</code> for extras. <code>status = \"OutOfSync\" if any(a in (\"drift\", \"orphan\") for a, _ in actions) else \"Synced\"</code>.");
// ==== cloud.sre ====
HZ("xh28",
"Availability is good over total. The error budget is the failing fraction the SLO permits, 1 − SLO, applied to the window's minutes. Burn rate is how many times faster than planned the budget is being used: error rate divided by budget. A typical error-budget policy freezes risky releases once the budget is gone.",
"With no events, report full availability as a float. Subtract the SLO from one inside the budget formula. Divide the observed error rate by the budget fraction. The freeze condition includes exactly zero.",
"Blanks: <code>1.0</code>, <code>slo</code>, <code>/</code>, <code>&lt;=</code>.");
HZ("ze17",
"MTTD (time to detect) and MTTR (time to restore) are averages over incidents, measured from the start of the impact. The worst offender is the service with the most total downtime, which tells you where reliability work pays off most.",
"Return None for no incidents. Average <code>detected − start</code> and <code>resolved − start</code>. Accumulate downtime per service in a dict and pick the maximum, breaking ties alphabetically.",
"<code>down[s] = down.get(s, 0) + i[\"resolved\"] - i[\"start\"]</code>; <code>\"worst\": min(down, key=lambda s: (-down[s], s))</code>; round both means to 1.");
HZ("en12",
"The error budget is 1 − SLO; burn rate is the observed error rate divided by that budget. Multi-window alerts require both a long and a short window above a threshold: 14.4× over 1 h and 5 min for a fast page, 6× over 6 h and 30 min for a slow one. The remaining budget is the window's allowed bad minutes minus those used.",
"<code>burn_rate</code> divides errors/total by (1 − slo), returning 0 for no traffic. <code>should_page</code> computes burn rates for all four windows and checks the fast pair first, then the slow pair. <code>budget_left</code> converts days to minutes, multiplies by (1 − slo) and subtracts the bad minutes.",
"<code>round((errors / total) / (1 - slo), 2) if total else 0.0</code>; <code>b = {w: burn_rate(e, t, slo) for w, (e, t) in windows.items()}</code>; <code>if b[\"1h\"] &gt;= 14.4 and b[\"5m\"] &gt;= 14.4: return \"fast\"</code>; similarly 6h/30m with 6. <code>round(days * 24 * 60 * (1 - slo) - bad_minutes, 1)</code>.");
HZ("nh46",
"Multi-window burn-rate alerting pages when the budget is being consumed fast (14.4× would empty a 30-day budget in about 2 days) over both a long window (so it's significant) and a short one (so it's still happening). The slower pair catches steady leaks that never spike. Short windows at the very start of the series are simply shorter.",
"Build prefix sums <code>E[i]</code> and <code>N[i]</code> with a leading 0. A window ending at minute i with length w spans <code>lo = max(0, i − w + 1)</code> to i, so its errors are <code>E[i + 1] − E[lo]</code>. Loop over minutes, compute the four burn rates and record the first minute each condition holds.",
"<code>def burn(i, w): lo = max(0, i - w + 1); n = N[i+1] - N[lo]; return 0 if n == 0 else (E[i+1] - E[lo]) / n / (1 - slo)</code>. <code>if fast is None and burn(i, 60) &gt;= 14.4 and burn(i, 5) &gt;= 14.4: fast = i</code>, same for slow. <code>budget_used = round(100 * E[-1] / N[-1] / (1 - slo), 1) if N[-1] else 0.0</code>.");
// ==== cloud.cost ====
HZ("xh31",
"Idle instances barely use their CPU, a month is about 730 hours, and commitments are charged every hour whether used or not, so they should cover only the usage that never goes away.",
"The idle filter keeps busy instances (greater than) instead of quiet ones. The monthly cost multiplies by 24 (a day) instead of the 730-hour constant. The commitment uses the peak, so most of it would sit unused most of the time.",
"Use <code>i[\"cpu_p95\"] &lt; cpu_threshold</code>; multiply by <code>HOURS</code>; return <code>min(hourly_usage)</code>.");
HZ("nh51",
"Showback makes costs visible to the teams that cause them; untagged spend is the gap that tagging policies try to close. Percentages of the total help teams see their share at a glance.",
"Sum costs per team (mapping None to \"untagged\"). Compute the overall total. Build tuples with rounded totals and percentages, and sort by negative total then name.",
"<code>by = {}</code>; <code>for t, c in items: by[t or \"untagged\"] = by.get(t or \"untagged\", 0) + c</code>; <code>total = sum(by.values())</code>; <code>sorted(((t, round(v, 2), round(100 * v / total, 1)) for t, v in by.items()), key=lambda r: (-r[1], r[0]))</code>.");
HZ("ze20",
"A commitment is paid every hour whether used or not, at a discount; usage above it pays on demand. Committing too little leaves savings on the table; committing too much pays for idle capacity. Trying every integer level finds the optimum.",
"For a given commitment, sum over hours <code>commit × commit_price + max(0, u − commit) × od_price</code>. For the best level, evaluate every commitment from 0 to the peak usage and take the cheapest, preferring the smaller on ties.",
"<code>round(sum(commit * commit_price + max(0, u - commit) * od_price for u in usage), 2)</code>; <code>best = min(range(max(usage) + 1), key=lambda c: (cost(usage, c, od_price, commit_price), c))</code>.");
HZ("en15",
"Rightsizing: estimate the vCPUs actually needed at peak (current vCPUs × p95 utilisation ÷ target utilisation) and pick the smallest size that provides them. The saving is the hourly price difference × 730 hours, which is negative if the instance must grow.",
"Build a lookup from size name to (vCPUs, price). For each instance compute the need, find the first size in the ladder with enough vCPUs (or the largest), and if it differs, record the recommendation and add the monthly price difference.",
"<code>need = SPEC[size][0] * p95 / target</code>; <code>new = next((n for n, c, _ in SIZES if c &gt;= need), SIZES[-1][0])</code>; <code>saving += (SPEC[size][1] - SPEC[new][1]) * 730</code>; return <code>recs, round(saving, 2)</code>.");
HZ("nh52",
"Storage tiers trade price per GB for access speed and conditions: archive is very cheap but has minimum storage durations and transition fees, and hot storage is expensive. The right lifecycle keeps data hot only as long as it's actually queried, and uses cheaper tiers for compliance retention.",
"Days per tier: hot, warm, and archive = retention − hot − warm (error if negative). The billed days are <code>max(days, min_days.get(tier, 0))</code> when days &gt; 0, else 0. Storage cost = daily_gb × billed days × price. Transition cost: for each of warm and archive with days &gt; 0, add daily_gb × 30 × fee. <code>best</code> filters by min_hot and retention and takes the minimum by (cost, hot, warm).",
"<code>days = {\"hot\": hot, \"warm\": warm, \"archive\": retention - hot - warm}</code>; <code>billed = max(d, min_days.get(tier, 0)) if d else 0</code>; <code>total += daily_gb * billed * prices[tier]</code>; <code>if tier != \"hot\" and d &gt; 0: total += daily_gb * 30 * fee</code>. <code>best</code>: <code>min(((h, w, monthly_cost(...)) for h, w in options if h &gt;= min_hot and h + w &lt;= retention), key=lambda r: (r[2], r[0], r[1]))</code>.");
