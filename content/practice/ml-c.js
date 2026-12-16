// Practice for the data lessons: analysis, statistics, A/B testing and data engineering
// patterns as small runnable problems (group-bys, confidence intervals, z-tests, sample
// sizes, upserts, SCD2, star schemas, columnar encodings, skew, windows, DAGs, funnels,
// cohorts, quality checks), plus open-ended questions and exercises for every lesson.

// ---------- data.pandas ----------
P({id:"ml56",tp:"ml",c:"data.pandas",t:"Group by and pivot without pandas",d:"M",pr:1,p:`Rows are dicts. Write <code>group_agg(rows, by, col, agg)</code> returning a dict group → aggregate (agg is "sum", "mean", "count" or "max"; mean rounded to 2 decimals), sorted by group, like <code>df.groupby(by)[col].agg(agg)</code>. Then <code>pivot(rows, index, columns, values)</code> returning a dict index_value → {column_value: sum of values}, with missing combinations as 0 and both levels sorted, like <code>df.pivot_table(index=..., columns=..., values=..., aggfunc="sum", fill_value=0)</code>.`,
sig:"group_agg(rows, by, col, agg)",st:R`def group_agg(rows, by, col, agg):
    pass

def pivot(rows, index, columns, values):
    pass`,
setup:R`SALES = [{"region": "EU", "product": "tea", "amount": 10}, {"region": "US", "product": "tea", "amount": 5},
         {"region": "EU", "product": "cake", "amount": 7}, {"region": "EU", "product": "tea", "amount": 3},
         {"region": "US", "product": "jam", "amount": 8}]`,
T:[["group_agg(SALES, 'region', 'amount', 'sum')","{'EU': 20, 'US': 13}"],["group_agg(SALES, 'product', 'amount', 'mean')","{'cake': 7.0, 'jam': 8.0, 'tea': 6.0}"],["group_agg(SALES, 'region', 'amount', 'count')","{'EU': 3, 'US': 2}"],["pivot(SALES, 'region', 'product', 'amount')","{'EU': {'cake': 7, 'jam': 0, 'tea': 13}, 'US': {'cake': 0, 'jam': 8, 'tea': 5}}"]],
h:[`Collect values per group in a dict of lists, then apply the aggregate.`],
sol:R`def group_agg(rows, by, col, agg):
    groups = {}
    for r in rows:
        groups.setdefault(r[by], []).append(r[col])
    f = {"sum": sum, "count": len, "max": max, "mean": lambda v: round(sum(v) / len(v), 2)}[agg]
    return {g: f(groups[g]) for g in sorted(groups)}

def pivot(rows, index, columns, values):
    idx = sorted({r[index] for r in rows})
    cols = sorted({r[columns] for r in rows})
    out = {i: {c: 0 for c in cols} for i in idx}
    for r in rows:
        out[r[index]][r[columns]] += r[values]
    return out`,
why:`Split–apply–combine is the core of data analysis in pandas, SQL (GROUP BY) and Spark alike. Knowing what groupby and pivot_table actually do makes it easy to move between tools and to reason about performance.`,
w:["Looping and hand-tallying in ad-hoc ways for each question.","Split rows into groups, apply an aggregate, combine the results.",["Group values by key","Apply sum/mean/count/max","Pivot: a 2-level dict filled with zeros, then add"],"In pandas: df.groupby('region')['amount'].sum() and df.pivot_table(...)."]});

// ---------- data.stats ----------
P({id:"ml57",tp:"ml",c:"data.stats",t:"Confidence interval for a mean",d:"E",pr:1,p:`Write <code>mean_ci(xs, z=1.96)</code> returning <code>(mean, low, high)</code> rounded to 2 decimals, using the normal approximation: mean ± z × s / √n, where s is the sample standard deviation (n − 1).`,
sig:"mean_ci(xs, z=1.96)",
T:[["mean_ci([10, 12, 14, 16, 18])","(14.0, 11.23, 16.77)"],["mean_ci([5, 5, 5, 5])","(5.0, 5.0, 5.0)"],["mean_ci([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], z=2.576)","(5.5, 3.03, 7.97)"]],
h:[`Standard error = s / √n.`],
sol:R`import math
def mean_ci(xs, z=1.96):
    n = len(xs)
    m = sum(xs) / n
    s = math.sqrt(sum((x - m) ** 2 for x in xs) / (n - 1))
    half = z * s / math.sqrt(n)
    return round(m, 2), round(m - half, 2), round(m + half, 2)`,
why:`A metric without an interval invites over-reading noise. The interval shrinks with √n: four times the data halves its width. (For small samples, the t-distribution gives slightly wider, more honest intervals than z = 1.96.)`,
w:["Reporting a sample mean as if it were exact.","Mean ± z × standard error.",["Mean and sample standard deviation","SE = s/√n","mean ± z·SE"],"A 95% CI means the procedure captures the true mean 95% of the time, not that there's a 95% chance this interval contains it."]});

P({id:"ml58",tp:"ml",c:"data.stats",t:"Two-proportion z-test",d:"M",pr:1,p:`Write <code>z_test(conv_a, n_a, conv_b, n_b)</code> comparing conversion rates with a pooled two-proportion z-test. Return <code>(z, p_value)</code> with z rounded to 3 decimals and the two-sided p-value rounded to 4 decimals. Use <code>math.erfc</code>: p = erfc(|z| / √2).`,
sig:"z_test(conv_a, n_a, conv_b, n_b)",
T:[["z_test(200, 2000, 250, 2000)","(2.502, 0.0124)"],["z_test(100, 1000, 100, 1000)","(0.0, 1.0)"],["z_test(50, 1000, 58, 1000)","(0.791, 0.4287)"]],
h:[`Pooled p = (conv_a + conv_b) / (n_a + n_b). SE = √(p(1 − p)(1/n_a + 1/n_b)). z = (p_b − p_a) / SE.`],
sol:R`import math
def z_test(conv_a, n_a, conv_b, n_b):
    pa, pb = conv_a / n_a, conv_b / n_b
    p = (conv_a + conv_b) / (n_a + n_b)
    se = math.sqrt(p * (1 - p) * (1 / n_a + 1 / n_b))
    z = (pb - pa) / se
    return round(z, 3) + 0.0, round(math.erfc(abs(z) / math.sqrt(2)), 4)`,
why:`10% vs 12.5% conversion on 2,000 users each gives p ≈ 0.012: unlikely to be noise at the 5% level. 5.0% vs 5.8% on 1,000 each isn't significant even though the relative lift is 16%: small samples can't detect small effects.`,
w:["Declaring a winner because one number is bigger.","Ask how likely a difference this big is if there's no real effect.",["Pooled rate under the null","Standard error of the difference","z and two-sided p-value"],"A p-value is not the probability the variant is better."]});

// ---------- data.abtest ----------
P({id:"ml59",tp:"ml",c:"data.abtest",t:"How many users does the test need?",d:"M",pr:1,p:`Write <code>sample_size(baseline, mde, z_alpha=1.96, z_beta=0.8416)</code>: users needed per variant to detect an absolute lift of <code>mde</code> over a baseline conversion rate with 95% confidence and 80% power, using n = (z_α + z_β)² × (p₁(1 − p₁) + p₂(1 − p₂)) / mde², where p₂ = baseline + mde. Round up. Then <code>days_needed(n_per_variant, variants, daily_users)</code> (round up).`,
sig:"sample_size(baseline, mde, z_alpha=1.96, z_beta=0.8416)",st:R`import math

def sample_size(baseline, mde, z_alpha=1.96, z_beta=0.8416):
    pass

def days_needed(n_per_variant, variants, daily_users):
    pass`,
T:[["sample_size(0.10, 0.02)","3839"],["sample_size(0.10, 0.01)","14749"],["sample_size(0.5, 0.05)","1562"],["days_needed(3839, 2, 1000)","8"]],
h:[`Halving the detectable effect roughly quadruples the sample size, since mde is squared in the denominator.`],
sol:R`import math

def sample_size(baseline, mde, z_alpha=1.96, z_beta=0.8416):
    p1, p2 = baseline, baseline + mde
    n = (z_alpha + z_beta) ** 2 * (p1 * (1 - p1) + p2 * (1 - p2)) / mde ** 2
    return math.ceil(n)

def days_needed(n_per_variant, variants, daily_users):
    return math.ceil(n_per_variant * variants / daily_users)`,
why:`Deciding the sample size before the test stops the most common A/B mistake: peeking daily and stopping when it looks significant, which inflates false positives. If the test needs 6 months of traffic, test a bolder change or a more sensitive metric.`,
w:["Running a test \"until it looks significant\".","Fix the sample size up front from baseline, minimum effect, confidence and power.",["p₂ = baseline + mde","Apply the formula, round up","Days = total users / daily traffic"],"Run whole weeks to cover weekday/weekend differences."]});

P({id:"ml60",tp:"ml",c:"data.abtest",t:"Analyse a test, including SRM",d:"M",pr:1,p:`Write <code>analyse(users_a, conv_a, users_b, conv_b, expected_split=0.5)</code> returning a dict: <code>"srm_p"</code>: p-value of a chi-square test (1 degree of freedom) comparing the observed user counts with the expected split (p = erfc(√χ² / √2)), rounded to 4 decimals; <code>"lift"</code>: relative lift of B over A in percent, rounded to 1 decimal; <code>"p_value"</code>: the pooled two-proportion test p-value rounded to 4 decimals; and <code>"decision"</code>: "invalid: sample ratio mismatch" if srm_p &lt; 0.001, else "ship B" if p_value &lt; 0.05 and lift > 0, else "no significant difference".`,
sig:"analyse(users_a, conv_a, users_b, conv_b, expected_split=0.5)",
T:[["analyse(10000, 1000, 10050, 1120)","{'srm_p': 0.724, 'lift': 11.4, 'p_value': 0.0084, 'decision': 'ship B'}"],["analyse(10000, 1000, 11000, 1250)['decision']","'invalid: sample ratio mismatch'"],["analyse(5000, 500, 5000, 510)['decision']","'no significant difference'"]],
h:[`χ² = Σ (observed − expected)² / expected over both groups, with expected = total × split and total × (1 − split).`],
sol:R`import math
def analyse(users_a, conv_a, users_b, conv_b, expected_split=0.5):
    total = users_a + users_b
    ea, eb = total * expected_split, total * (1 - expected_split)
    chi2 = (users_a - ea) ** 2 / ea + (users_b - eb) ** 2 / eb
    srm_p = math.erfc(math.sqrt(chi2) / math.sqrt(2))
    ra, rb = conv_a / users_a, conv_b / users_b
    p = (conv_a + conv_b) / total
    se = math.sqrt(p * (1 - p) * (1 / users_a + 1 / users_b))
    pv = math.erfc(abs((rb - ra) / se) / math.sqrt(2))
    lift = 100 * (rb - ra) / ra
    if srm_p < 0.001:
        decision = "invalid: sample ratio mismatch"
    elif pv < 0.05 and lift > 0:
        decision = "ship B"
    else:
        decision = "no significant difference"
    return {"srm_p": round(srm_p, 4), "lift": round(lift, 1), "p_value": round(pv, 4), "decision": decision}`,
why:`A sample ratio mismatch (11,000 vs 10,000 users in a 50/50 test) means assignment or logging is broken, for example a bug that drops some users in one variant, so any result is untrustworthy no matter how significant. Check SRM before reading the metrics.`,
w:["Reading the lift and p-value without checking the experiment ran correctly.","Validate the split first, then test the metric.",["Chi-square on user counts vs expected","Lift and two-proportion p-value","Decide: invalid / ship / no difference"],"Also check guardrail metrics (latency, errors, revenue) before shipping."]});

// ---------- data.etl ----------
P({id:"ml61",tp:"ml",c:"data.etl",t:"Incremental load with a watermark",d:"M",pr:1,p:`Write <code>incremental_load(target, source, watermark)</code>. <code>target</code> is a dict id → row; <code>source</code> is a list of rows <code>{"id", "updated_at", ...}</code>. Take only source rows with updated_at > watermark; for duplicate ids keep the row with the latest updated_at; upsert them into a copy of target. Return <code>(new_target, new_watermark, inserted, updated)</code>, where the new watermark is the max updated_at processed (unchanged if nothing new).`,
sig:"incremental_load(target, source, watermark)",
setup:R`TGT = {1: {"id": 1, "updated_at": 5, "name": "Ann"}, 2: {"id": 2, "updated_at": 6, "name": "Bob"}}
SRC = [{"id": 1, "updated_at": 4, "name": "Ann old"}, {"id": 2, "updated_at": 9, "name": "Bobby"},
       {"id": 3, "updated_at": 8, "name": "Cy"}, {"id": 3, "updated_at": 10, "name": "Cyrus"}]`,
T:[["incremental_load(TGT, SRC, 6)[1:]","(10, 1, 1)"],["incremental_load(TGT, SRC, 6)[0][3]['name']","'Cyrus'"],["incremental_load(TGT, SRC, 6)[0][1]['name']","'Ann'"],["incremental_load(TGT, SRC, 100)[1:]","(100, 0, 0)"],["TGT[2]['name']","'Bob'"]],
h:[`Filter, then keep latest per id with a dict. Count inserted (id not in target) vs updated.`],
sol:R`def incremental_load(target, source, watermark):
    latest = {}
    for r in source:
        if r["updated_at"] > watermark:
            if r["id"] not in latest or r["updated_at"] > latest[r["id"]]["updated_at"]:
                latest[r["id"]] = r
    out = dict(target)
    inserted = updated = 0
    for i, r in latest.items():
        if i in out:
            updated += 1
        else:
            inserted += 1
        out[i] = r
    new_wm = max([watermark] + [r["updated_at"] for r in latest.values()])
    return out, new_wm, inserted, updated`,
why:`Reloading whole tables every hour doesn't scale; incremental loads move only what changed since the last run's watermark. Upserts (MERGE) make reruns idempotent: running the same batch twice gives the same result. Deletes need extra handling (soft-delete flags or CDC).`,
w:["Full reloads waste time and money; plain appends create duplicates.","Process rows newer than the watermark; upsert by key; advance the watermark.",["Filter by watermark","Deduplicate to the latest per id","Upsert; return the new watermark and counts"],"Don't mutate the existing target: return a new one (the last test checks)."]});

// ---------- data.warehouse ----------
P({id:"ml62",tp:"ml",c:"data.warehouse",t:"Slowly changing dimension, type 2",d:"M",pr:1,p:`A customer dimension keeps history: each row is <code>{"customer", "city", "valid_from", "valid_to", "current"}</code> (valid_to None for current rows). Write <code>scd2(dim, changes, today)</code>: for each change <code>(customer, city)</code>: if the customer's current city differs, close the current row (valid_to = today, current False) and add a new current row from today; if new, just add a row; if unchanged, do nothing. Return the new list of rows sorted by (customer, valid_from).`,
sig:"scd2(dim, changes, today)",
setup:R`DIM = [{"customer": "ann", "city": "Paris", "valid_from": 1, "valid_to": None, "current": True}]`,
T:[["scd2(DIM, [('ann', 'Rome'), ('bob', 'Oslo')], 10)","[{'customer': 'ann', 'city': 'Paris', 'valid_from': 1, 'valid_to': 10, 'current': False}, {'customer': 'ann', 'city': 'Rome', 'valid_from': 10, 'valid_to': None, 'current': True}, {'customer': 'bob', 'city': 'Oslo', 'valid_from': 10, 'valid_to': None, 'current': True}]"],["len(scd2(DIM, [('ann', 'Paris')], 10))","1"],["DIM[0]['current']","True"]],
h:[`Copy the rows (dict(r) for r in dim) so the input isn't changed.`],
sol:R`def scd2(dim, changes, today):
    rows = [dict(r) for r in dim]
    for customer, city in changes:
        cur = next((r for r in rows if r["customer"] == customer and r["current"]), None)
        if cur and cur["city"] == city:
            continue
        if cur:
            cur["valid_to"], cur["current"] = today, False
        rows.append({"customer": customer, "city": city, "valid_from": today, "valid_to": None, "current": True})
    return sorted(rows, key=lambda r: (r["customer"], r["valid_from"]))`,
why:`If a customer moves from Paris to Rome, last year's sales should still count for Paris. Type 1 (overwrite) loses that history; type 2 keeps every version with validity dates, so facts join to the version that was true at the time.`,
w:["Overwriting the city rewrites history in every old report.","Close the old version and add a new one with validity dates.",["Find the current row","Changed → close it and insert a new current row","New customer → insert; unchanged → skip"],"Facts usually store the dimension's surrogate key for the version current at the time."]});

// ---------- data.star ----------
P({id:"ml63",tp:"ml",c:"data.star",t:"Split flat data into a star schema",d:"M",pr:1,p:`Write <code>to_star(rows)</code>: each flat row has <code>date, customer, country, product, category, qty, price</code>. Build <code>dim_customer</code> (customer → {"key", "country"}), <code>dim_product</code> (product → {"key", "category"}) with surrogate keys 1, 2, … in first-seen order, and <code>fact_sales</code>: a list of <code>(date, customer_key, product_key, qty, revenue)</code> with revenue = qty × price. Return a dict with those three entries.`,
sig:"to_star(rows)",
setup:R`ROWS = [{"date": "2025-01-01", "customer": "ann", "country": "FR", "product": "tea", "category": "drinks", "qty": 2, "price": 3.5},
        {"date": "2025-01-01", "customer": "bob", "country": "US", "product": "cake", "category": "food", "qty": 1, "price": 4.0},
        {"date": "2025-01-02", "customer": "ann", "country": "FR", "product": "cake", "category": "food", "qty": 3, "price": 4.0}]`,
T:[["to_star(ROWS)['dim_customer']","{'ann': {'key': 1, 'country': 'FR'}, 'bob': {'key': 2, 'country': 'US'}}"],["to_star(ROWS)['dim_product']['cake']","{'key': 2, 'category': 'food'}"],["to_star(ROWS)['fact_sales']","[('2025-01-01', 1, 1, 2, 7.0), ('2025-01-01', 2, 2, 1, 4.0), ('2025-01-02', 1, 2, 3, 12.0)]"]],
h:[`Assign a key the first time you see each customer or product: key = len(dim) + 1.`],
sol:R`def to_star(rows):
    cust, prod, facts = {}, {}, []
    for r in rows:
        if r["customer"] not in cust:
            cust[r["customer"]] = {"key": len(cust) + 1, "country": r["country"]}
        if r["product"] not in prod:
            prod[r["product"]] = {"key": len(prod) + 1, "category": r["category"]}
        facts.append((r["date"], cust[r["customer"]]["key"], prod[r["product"]]["key"],
                      r["qty"], r["qty"] * r["price"]))
    return {"dim_customer": cust, "dim_product": prod, "fact_sales": facts}`,
why:`Star schemas put measurable events (facts: quantity, revenue) in a narrow, very long table, and descriptive attributes (who, what, where) in small dimension tables. Analysts get simple joins, and BI tools understand the structure. Surrogate keys decouple the warehouse from source system ids and support SCD2.`,
w:["One wide flat table repeats customer and product details on every row.","Facts in the middle, dimensions around them.",["Assign surrogate keys per dimension","Store descriptive attributes once in each dimension","Facts hold keys and measures"],"Revenue is computed once in the fact table so everyone uses the same definition."]});

// ---------- data.parquet ----------
P({id:"ml64",tp:"ml",c:"data.parquet",t:"Columnar storage and encodings",d:"M",pr:1,p:`Write <code>to_columns(rows)</code> converting a list of dicts to a dict column → list (keys in first row's order), <code>rle(values)</code> run-length encoding as a list of <code>(value, run_length)</code>, and <code>dict_encode(values)</code> returning <code>(dictionary, codes)</code> where dictionary lists distinct values in first-seen order and codes are their indexes.`,
sig:"rle(values)",st:R`def to_columns(rows):
    pass

def rle(values):
    pass

def dict_encode(values):
    pass`,
setup:R`ROWS = [{"country": "FR", "year": 2024}, {"country": "FR", "year": 2024}, {"country": "FR", "year": 2025}, {"country": "US", "year": 2025}]`,
T:[["to_columns(ROWS)","{'country': ['FR', 'FR', 'FR', 'US'], 'year': [2024, 2024, 2025, 2025]}"],["rle(to_columns(ROWS)['country'])","[('FR', 3), ('US', 1)]"],["dict_encode(['red', 'blue', 'red', 'red', 'green'])","(['red', 'blue', 'green'], [0, 1, 0, 0, 2])"],["rle([])","[]"]],
h:[`RLE: extend the last run if the value repeats, else start a new run.`],
sol:R`def to_columns(rows):
    return {k: [r[k] for r in rows] for k in rows[0]} if rows else {}

def rle(values):
    out = []
    for v in values:
        if out and out[-1][0] == v:
            out[-1] = (v, out[-1][1] + 1)
        else:
            out.append((v, 1))
    return out

def dict_encode(values):
    index, dictionary, codes = {}, [], []
    for v in values:
        if v not in index:
            index[v] = len(dictionary)
            dictionary.append(v)
        codes.append(index[v])
    return dictionary, codes`,
why:`Analytics queries read a few columns from many rows. Storing each column contiguously means reading only those columns, and similar values side by side compress extremely well with dictionary and run-length encoding (especially when sorted). That's why Parquet files are often 5–10× smaller than CSV and far faster to query.`,
w:["Row formats (CSV, JSON) read every column even when you need one.","Store columns separately and encode repeated values compactly.",["Pivot rows into columns","Run-length encode repeats","Dictionary-encode low-cardinality values"],"Parquet also keeps min/max statistics per chunk so queries can skip data."]});

// ---------- data.spark ----------
P({id:"ml65",tp:"ml",c:"data.spark",t:"Fix a skewed key with salting",d:"M",pr:1,p:`Rows are keys; a shuffle sends key k to partition <code>h(k) % n</code> (h provided, md5-based). Write <code>partition_loads(keys, n, salt_buckets=1, hot=())</code> returning the sorted list of row counts per partition (n entries, descending). With salting, each occurrence of a key in <code>hot</code> becomes <code>f"{key}#{i % salt_buckets}"</code>, where i counts that key's occurrences so far, spreading it across salt_buckets sub-keys.`,
sig:"partition_loads(keys, n, salt_buckets=1, hot=())",
setup:R`import hashlib
def h(s):
    return int(hashlib.md5(str(s).encode()).hexdigest(), 16)
KEYS = ["US"] * 800 + ["FR"] * 50 + ["DE"] * 50 + ["JP"] * 50 + ["BR"] * 50`,
T:[["partition_loads(KEYS, 4)[0] >= 800","True"],["max(partition_loads(KEYS, 4, salt_buckets=8, hot=('US',))) < 500","True"],["sum(partition_loads(KEYS, 4, salt_buckets=8, hot=('US',)))","1000"],["partition_loads(['a'] * 4, 2, salt_buckets=2, hot=('a',))","[4, 0]"]],
h:[`Keep a counter per hot key while iterating.`],
sol:R`def partition_loads(keys, n, salt_buckets=1, hot=()):
    seen, loads = {}, [0] * n
    for k in keys:
        if k in hot:
            i = seen.get(k, 0)
            seen[k] = i + 1
            k = f"{k}#{i % salt_buckets}"
        loads[h(k) % n] += 1
    return sorted(loads, reverse=True)`,
why:`In Spark, one hot key in a groupBy or join puts most of the data on one task, so the whole stage waits for that straggler. Salting splits the hot key across sub-keys, you aggregate per sub-key, then combine (or replicate the small side of a join for each salt). Spark 3's adaptive query execution can split skewed join partitions automatically.`,
w:["Adding executors doesn't help when one partition holds 80% of the data.","Split the hot key into several sub-keys.",["Hash each key to a partition","For hot keys, append a rotating salt","Compare partition loads"],"After salting an aggregation, a second step must combine the partial results per original key."]});

// ---------- data.streaming ----------
P({id:"ml66",tp:"ml",c:"data.streaming",t:"Tumbling windows with a watermark",d:"M",pr:1,p:`Events <code>(event_time, key)</code> arrive in processing order, possibly out of order. Count events per key in tumbling windows of <code>size</code> seconds by event time. The watermark is (max event time seen so far) − <code>allowed_lateness</code>; an event whose window has already closed (window end ≤ watermark at arrival) is dropped as late. Write <code>windowed_counts(events, size, allowed_lateness)</code> returning <code>(counts, dropped)</code>: counts is a dict (window_start, key) → count sorted by key, dropped the list of late events.`,
sig:"windowed_counts(events, size, allowed_lateness)",
setup:R`EV = [(1, "a"), (3, "b"), (12, "a"), (4, "a"), (25, "a"), (8, "b"), (19, "b")]`,
T:[["windowed_counts(EV, 10, 5)","({(0, 'a'): 2, (0, 'b'): 1, (10, 'a'): 1, (20, 'a'): 1}, [(8, 'b'), (19, 'b')])"],["windowed_counts(EV, 10, 100)[1]","[]"],["windowed_counts([], 10, 5)","({}, [])"]],
h:[`window_start = t // size × size. Check lateness against the watermark before updating the max event time with this event.`],
sol:R`def windowed_counts(events, size, allowed_lateness):
    counts, dropped = {}, []
    max_t = None
    for t, key in events:
        start = t // size * size
        watermark = None if max_t is None else max_t - allowed_lateness
        if watermark is not None and start + size <= watermark:
            dropped.append((t, key))
            continue
        counts[(start, key)] = counts.get((start, key), 0) + 1
        max_t = t if max_t is None else max(max_t, t)
    return dict(sorted(counts.items())), dropped`,
why:`Events arrive late (phones offline, network delays). Windowing by event time gives correct answers, but you can't wait forever: the watermark says "I don't expect anything older now", trading completeness for latency. Flink, Spark Structured Streaming and Beam all expose these knobs.`,
w:["Counting by arrival time gives wrong per-minute numbers when events are delayed.","Window by event time; close windows once the watermark passes them.",["Window start = floor(t / size) × size","Watermark = max seen − lateness","Drop events for closed windows"],"After t=25 the watermark is 20, so windows [0, 10) and [10, 20) are closed: t=8 and t=19 arrive too late."]});

// ---------- data.airflow ----------
P({id:"ml67",tp:"ml",c:"data.airflow",t:"Run a DAG with retries",d:"M",pr:1,p:`Tasks have dependencies (<code>deps</code>: task → list of upstream tasks) and a scripted number of failures before succeeding (<code>fails</code>: task → how many attempts fail; missing = 0). Run tasks in topological order (ties alphabetical); each task gets up to <code>1 + retries</code> attempts. A task whose upstream failed or was skipped is "upstream_failed" and not attempted. Write <code>run_dag(deps, fails, retries)</code> returning a dict task → <code>(state, attempts)</code> with state "success", "failed" or "upstream_failed", sorted by task.`,
sig:"run_dag(deps, fails, retries)",
setup:R`DEPS = {"extract": [], "clean": ["extract"], "load": ["clean"], "report": ["load"], "audit": ["extract"]}`,
T:[["run_dag(DEPS, {'clean': 1}, 2)","{'audit': ('success', 1), 'clean': ('success', 2), 'extract': ('success', 1), 'load': ('success', 1), 'report': ('success', 1)}"],["run_dag(DEPS, {'clean': 5}, 2)","{'audit': ('success', 1), 'clean': ('failed', 3), 'extract': ('success', 1), 'load': ('upstream_failed', 0), 'report': ('upstream_failed', 0)}"],["run_dag({'a': ['b'], 'b': []}, {}, 0)","{'a': ('success', 1), 'b': ('success', 1)}"]],
h:[`Kahn's algorithm with a sorted list of ready tasks gives a deterministic topological order.`],
sol:R`def run_dag(deps, fails, retries):
    indeg = {t: len(d) for t, d in deps.items()}
    down = {t: [] for t in deps}
    for t, d in deps.items():
        for u in d:
            down[u].append(t)
    ready = sorted(t for t in deps if indeg[t] == 0)
    result = {}
    while ready:
        t = ready.pop(0)
        if any(result[u][0] != "success" for u in deps[t]):
            result[t] = ("upstream_failed", 0)
        else:
            need = fails.get(t, 0) + 1
            if need <= retries + 1:
                result[t] = ("success", need)
            else:
                result[t] = ("failed", retries + 1)
        for v in down[t]:
            indeg[v] -= 1
            if indeg[v] == 0:
                ready.append(v)
        ready.sort()
    return dict(sorted(result.items()))`,
why:`Orchestrators like Airflow, Dagster and Prefect run pipelines as DAGs: tasks start when dependencies succeed, transient failures are retried, and a real failure stops only the downstream branch (audit still runs). Tasks should be idempotent so retries and backfills are safe.`,
w:["A cron job per step with sleeps between them breaks silently.","Model dependencies as a DAG; retry; stop only downstream work on failure.",["Topological order","Attempt up to 1 + retries times","Skip descendants of failed tasks"],"Independent branches keep running when one branch fails."]});

// ---------- data.metrics ----------
P({id:"ml68",tp:"ml",c:"data.metrics",t:"Funnel conversion",d:"E",pr:1,p:`Events are <code>(user, step)</code>. Given the ordered funnel steps, a user reaches step k only if they also have every earlier step (order of events doesn't matter here). Write <code>funnel(events, steps)</code> returning a list of <code>(step, users, pct_of_first, pct_of_previous)</code> with percentages rounded to 1 decimal.`,
sig:"funnel(events, steps)",
setup:R`STEPS = ["visit", "signup", "activate", "pay"]
EV = [("a", "visit"), ("b", "visit"), ("c", "visit"), ("d", "visit"), ("a", "signup"), ("b", "signup"), ("c", "signup"),
      ("a", "activate"), ("b", "activate"), ("d", "activate"), ("a", "pay")]`,
T:[["funnel(EV, STEPS)","[('visit', 4, 100.0, 100.0), ('signup', 3, 75.0, 75.0), ('activate', 2, 50.0, 66.7), ('pay', 1, 25.0, 50.0)]"],["funnel([], ['visit'])","[('visit', 0, 0.0, 0.0)]"],["[r[1] for r in funnel(EV, ['visit', 'activate'])]","[4, 3]"]],
h:[`Users at step k = users at step k−1 ∩ users with event k. Note d activated without signing up, so d doesn't count.`],
sol:R`def funnel(events, steps):
    has = {}
    for u, s in events:
        has.setdefault(s, set()).add(u)
    out, current, first, prev = [], None, None, None
    for s in steps:
        users = has.get(s, set())
        current = users if current is None else current & users
        n = len(current)
        first = n if first is None else first
        pct_first = round(100 * n / first, 1) if first else 0.0
        pct_prev = round(100 * n / prev, 1) if prev else (100.0 if n else 0.0)
        out.append((s, n, pct_first, pct_prev))
        prev = n
    return out`,
why:`Funnels show where users drop off, so you know what to fix first: here the biggest relative loss is activation to payment. Real funnels add time windows (pay within 7 days of signup) and ordering requirements.`,
w:["Counting each step's users independently overstates later steps.","Each step keeps only users who completed every earlier step.",["Users per step","Intersect cumulatively","Percent of first and of previous step"],"d activated without a signup event; a strict funnel excludes them."]});

P({id:"ml69",tp:"ml",c:"data.metrics",t:"Cohort retention table",d:"M",pr:1,p:`Activity is <code>(user, week)</code> pairs. A user's cohort is the first week they were active. Write <code>retention(activity, max_offset)</code> returning a dict cohort_week → list of retention percentages for week offsets 0..max_offset (the share of the cohort active in cohort_week + offset), rounded to 1 decimal; sorted by cohort.`,
sig:"retention(activity, max_offset)",
setup:R`ACT = [("a", 1), ("b", 1), ("c", 1), ("d", 1), ("a", 2), ("b", 2), ("a", 3), ("c", 3), ("e", 2), ("f", 2), ("e", 3)]`,
T:[["retention(ACT, 2)","{1: [100.0, 50.0, 50.0], 2: [100.0, 50.0, 0.0]}"],["retention([('x', 5)], 1)","{5: [100.0, 0.0]}"],["retention([], 3)","{}"]],
h:[`First pass: first week per user. Second: a set of (user, week) to test activity.`],
sol:R`def retention(activity, max_offset):
    first, active = {}, set(activity)
    for u, w in activity:
        first[u] = min(first.get(u, w), w)
    cohorts = {}
    for u, w in first.items():
        cohorts.setdefault(w, []).append(u)
    out = {}
    for c in sorted(cohorts):
        users = cohorts[c]
        out[c] = [round(100 * sum((u, c + k) in active for u in users) / len(users), 1) for k in range(max_offset + 1)]
    return out`,
why:`Overall active-user counts can grow while every cohort churns (new signups hide the leak). Cohort tables show whether users stick around and whether newer cohorts retain better after product changes; flattening curves mean you've found product–market fit for some users.`,
w:["Looking only at total weekly actives hides churn.","Group users by start week; track each group over time.",["Each user's first week = cohort","For each offset, share of the cohort active","One row per cohort"],"Later cohorts have fewer observed offsets; real tables leave those cells blank."]});

// ---------- data.quality ----------
P({id:"ml70",tp:"ml",c:"data.quality",t:"Run data quality checks",d:"M",pr:1,p:`Write <code>run_checks(rows, checks)</code>. Each check is a tuple: <code>("not_null", col)</code>, <code>("unique", col)</code>, <code>("range", col, lo, hi)</code> (inclusive; nulls ignored) or <code>("accepted", col, [values])</code> (nulls ignored). Return a list with one entry per check: <code>(description, failing_row_indexes)</code> where description is the check's parts joined with ":" (lists shown with str()), and failing rows are listed in order (for unique: every row whose value appears more than once).`,
sig:"run_checks(rows, checks)",
setup:R`ROWS = [{"id": 1, "age": 34, "status": "active"}, {"id": 2, "age": None, "status": "active"},
        {"id": 2, "age": 150, "status": "deleted"}, {"id": 4, "age": 28, "status": "archived"}]
CHECKS = [("not_null", "age"), ("unique", "id"), ("range", "age", 0, 120), ("accepted", "status", ["active", "deleted"])]`,
T:[["run_checks(ROWS, CHECKS)","[('not_null:age', [1]), ('unique:id', [1, 2]), ('range:age:0:120', [2]), (\"accepted:status:['active', 'deleted']\", [3])]"],["run_checks([], CHECKS)[0]","('not_null:age', [])"],["run_checks(ROWS, [('unique', 'status')])","[('unique:status', [0, 1])]"]],
h:[`For unique, count values first with a Counter, then flag rows whose value has count > 1 (ignore nulls).`],
sol:R`from collections import Counter
def run_checks(rows, checks):
    out = []
    for chk in checks:
        kind, col = chk[0], chk[1]
        desc = ":".join(str(x) for x in chk)
        vals = [r.get(col) for r in rows]
        if kind == "not_null":
            bad = [i for i, v in enumerate(vals) if v is None]
        elif kind == "unique":
            c = Counter(v for v in vals if v is not None)
            bad = [i for i, v in enumerate(vals) if v is not None and c[v] > 1]
        elif kind == "range":
            lo, hi = chk[2], chk[3]
            bad = [i for i, v in enumerate(vals) if v is not None and not lo <= v <= hi]
        else:
            ok = set(chk[2])
            bad = [i for i, v in enumerate(vals) if v is not None and v not in ok]
        out.append((desc, bad))
    return out`,
why:`Bad data breaks dashboards and models silently. Declarative checks (dbt tests, Great Expectations, Soda) run in the pipeline and stop or alert before broken data reaches consumers. Data contracts agree these rules with the producing team.`,
w:["Finding data problems when an executive asks why revenue doubled.","Declare expectations per column; run them on every load.",["not_null, unique, range, accepted values","Collect failing row indexes","Report per check"],"Decide per check whether failures block the pipeline or only warn."]});

// ---------- practice sets ----------
PRAC("data.intro", {x:[["Map the data stack", "A startup's product database is PostgreSQL, events come from the app, and payments are in Stripe. Leadership wants a weekly revenue and retention dashboard. Sketch the data stack you'd set up and who works on what.", "<b>Ingestion:</b> a managed ELT tool (Fivetran or Airbyte) copies PostgreSQL tables (via CDC) and Stripe into the warehouse; app events go through an event pipeline (Segment, or a collector into Kafka/object storage). <b>Storage:</b> a cloud warehouse (BigQuery, Snowflake) or lakehouse. <b>Transformation:</b> dbt models clean raw data into staging, then marts (fact_payments, dim_customers, fct_user_activity) with tests and documentation, run by an orchestrator. <b>Serving:</b> a BI tool (Looker, Metabase) for dashboards; a semantic layer defines revenue and retention once. <b>Quality:</b> dbt tests and freshness alerts. <b>Roles:</b> data engineers own ingestion and infrastructure; analytics engineers own dbt models; analysts build dashboards and answer questions; data scientists run experiments and models."]], q:[
["Data analyst vs data engineer vs data scientist vs analytics engineer?", "Analysts answer business questions with SQL, dashboards and statistics. Data engineers build pipelines and infrastructure that move and store data reliably. Data scientists build models and run experiments. Analytics engineers transform raw data into clean, tested models (often with dbt) between engineering and analysis."],
["What does a modern data stack look like?", "Sources (databases, SaaS apps, events) → ingestion (Fivetran, Airbyte, Kafka) → storage (warehouse or lakehouse) → transformation (dbt, Spark) → serving (BI tools, notebooks, reverse ETL, ML), with orchestration, quality checks and a catalog around them."],
["OLTP vs OLAP?", "OLTP (transactional) databases handle many small reads and writes for applications, row-oriented and normalised (PostgreSQL). OLAP (analytical) systems scan and aggregate large amounts of data, column-oriented and often denormalised (BigQuery, Snowflake, ClickHouse)."],
["Why not run analytics queries directly on the production database?", "Heavy scans slow down the application, the schema is designed for transactions not analysis, history may be overwritten, and data from other sources isn't there. Copy data into an analytical store instead."],
["What is reverse ETL?", "Sending modelled data from the warehouse back into operational tools (CRM, ad platforms, support tools), so business teams act on the same definitions used in reporting."],
]});
PRAC("data.pandas", {x:[["pandas fluency drill", "Write the pandas code for each, given a DataFrame df with columns date, region, product, units, price: (1) revenue per region sorted descending; (2) the top 3 products by units in each region; (3) monthly revenue; (4) rows with missing price filled by that product's median price; (5) a region × product table of total units.", "(1) <code>df.assign(revenue=df.units * df.price).groupby('region')['revenue'].sum().sort_values(ascending=False)</code>. (2) <code>df.groupby(['region', 'product'])['units'].sum().reset_index().sort_values('units', ascending=False).groupby('region').head(3)</code>. (3) <code>df.assign(revenue=df.units * df.price).set_index(pd.to_datetime(df.date)).resample('MS')['revenue'].sum()</code> (or groupby on dt.to_period('M')). (4) <code>df['price'] = df['price'].fillna(df.groupby('product')['price'].transform('median'))</code>. (5) <code>df.pivot_table(index='region', columns='product', values='units', aggfunc='sum', fill_value=0)</code>."]], q:[
["What's the difference between loc and iloc?", "loc selects by labels (index values and column names, inclusive slices); iloc selects by integer positions (exclusive slices, like Python lists)."],
["Why avoid iterating over DataFrame rows with a for loop?", "Python loops are slow; vectorised operations run in optimised C over whole columns and are often 100× faster. Use column arithmetic, .map, .where, groupby/transform, and merge instead of iterrows."],
["What does groupby().transform() do differently from agg()?", "agg reduces each group to one row; transform returns a result the same shape as the original, broadcasting the group value to each row (like a window function). Useful for filling with group medians or computing shares of a group total."],
["How do merge and concat differ?", "merge joins DataFrames on keys like SQL joins (inner, left, right, outer); concat stacks DataFrames vertically or horizontally along an axis."],
["How do you handle a dataset too large for pandas in memory?", "Read only needed columns and use efficient dtypes (category, smaller ints), process in chunks, use Parquet, or switch to tools built for it: Polars, DuckDB, or Spark."],
]});
PRAC("data.stats", {q:[
["What is a p-value, precisely?", "The probability of seeing a result at least as extreme as the observed one if the null hypothesis (no effect) were true. It's not the probability that the null is true or that the result will replicate."],
["Type I vs Type II error?", "Type I: a false positive, rejecting a true null (concluding an effect exists when it doesn't), controlled by alpha (often 5%). Type II: a false negative, missing a real effect; its complement is power (often 80%)."],
["What is statistical power, and what increases it?", "The probability of detecting an effect if it really exists. Larger samples, larger true effects, lower variance in the metric, and a higher alpha increase power."],
["Why are confidence intervals more useful than p-values alone?", "They show the plausible range and size of the effect, not just whether it's distinguishable from zero, so you can judge practical significance (a significant but tiny effect may not matter)."],
["What is Simpson's paradox?", "A trend in every subgroup reverses when the groups are combined, because group sizes differ. Example: a treatment better for both mild and severe patients can look worse overall if it was given mostly to severe cases."],
]});
PRAC("data.abtest", {x:[["Design an experiment", "The checkout team wants to test a one-page checkout against the current three-page flow. Design the experiment: hypothesis, unit, metrics, sample size inputs, duration, risks and how you'd decide.", "<b>Hypothesis:</b> one-page checkout increases purchase conversion among users who start checkout. <b>Unit:</b> user (not session), randomised by hashing user id, 50/50. <b>Primary metric:</b> checkout-start → purchase conversion. <b>Guardrails:</b> average order value, payment errors, page latency, refunds. <b>Sample size:</b> baseline ~40% conversion, minimum detectable effect +1.5 pp absolute, alpha 0.05, power 0.8 → compute n per variant, then duration from checkout starts per day; run whole weeks (at least 2). <b>Checks:</b> A/A test or pre-period check, SRM monitoring, no peeking (or use sequential testing). <b>Risks:</b> novelty effects, bugs in one browser, interactions with other experiments. <b>Decision:</b> ship if the primary metric is significantly positive and no guardrail is significantly harmed; segment results only for explanation, not to fish for wins."]], q:[
["What are the key steps in running an A/B test?", "Form a hypothesis, choose the randomisation unit and metrics (primary and guardrails), calculate sample size and duration, randomise and launch, check data quality (SRM), analyse once the planned sample is reached, and decide considering practical significance."],
["Why is peeking at results and stopping early a problem?", "Checking repeatedly and stopping when p < 0.05 greatly inflates the false-positive rate, because random fluctuations cross the threshold by chance. Fix the sample size upfront or use sequential testing methods designed for continuous monitoring."],
["What is a sample ratio mismatch?", "When the observed split of users differs significantly from the intended split (say 52/48 instead of 50/50). It signals bugs in assignment or logging, so the results can't be trusted."],
["What are guardrail metrics?", "Metrics that must not get worse (latency, crashes, revenue, unsubscribes) even if the primary metric improves. They protect against shipping a change that wins narrowly but harms the business."],
["What are network effects in experiments, and how do you handle them?", "When treated users affect control users (marketplaces, social networks), the comparison is biased. Use cluster randomisation (by city or social cluster), switchback tests over time, or careful marketplace experiment designs."],
]});
PRAC("data.etl", {q:[
["ETL vs ELT?", "ETL transforms data before loading it into the warehouse (traditional, with limited warehouse compute). ELT loads raw data first and transforms inside the warehouse with SQL (dbt), the modern default thanks to cheap, scalable cloud warehouses."],
["What makes a data pipeline idempotent, and why does it matter?", "Running it twice for the same input gives the same result (using upserts/MERGE, overwriting partitions, deterministic logic). Retries and backfills then can't create duplicates or double counts."],
["Full load vs incremental load?", "Full loads copy everything each time: simple, but slow and costly for big tables. Incremental loads copy only new or changed rows using timestamps, ids or change data capture, with care for late updates and deletes."],
["What is change data capture (CDC)?", "Reading a database's transaction log (with tools like Debezium) to stream every insert, update and delete as it happens, without querying tables, so downstream systems stay in sync with low latency and deletes are captured."],
["What is a backfill?", "Re-running a pipeline for past periods, to fill history for a new table or fix data after a bug. Pipelines partitioned by date and idempotent tasks make backfills safe."],
]});
PRAC("data.warehouse", {q:[
["Data warehouse vs data lake vs lakehouse?", "A warehouse stores structured, modelled data for SQL analytics with strong performance and governance. A lake stores raw files of any type cheaply in object storage. A lakehouse adds table formats (Delta, Iceberg, Hudi) on the lake for ACID transactions, schema enforcement and fast SQL."],
["What are open table formats like Apache Iceberg?", "Metadata layers over Parquet files in object storage that add transactions, schema evolution, time travel and partition evolution, so multiple engines (Spark, Trino, Snowflake) can safely share the same tables."],
["Why do cloud warehouses separate storage and compute?", "Data sits in cheap object storage while compute clusters scale up, down or out independently, so different teams can run workloads without contention and pay only for what they use."],
["What are slowly changing dimensions?", "Strategies for attributes that change over time: Type 1 overwrites (no history), Type 2 adds a new row with validity dates (full history), Type 3 keeps a previous-value column (limited history)."],
["How do partitioning and clustering speed up warehouse queries?", "Partitioning splits a table by a column (usually date) so queries filtering on it skip whole partitions; clustering sorts data within partitions by other columns so blocks can be skipped using min/max statistics. Both reduce data scanned and cost."],
]});
PRAC("data.star", {q:[
["What is a star schema?", "A dimensional model with a central fact table of measurable events (sales, clicks) holding foreign keys and numeric measures, surrounded by dimension tables with descriptive attributes (date, customer, product)."],
["Star vs snowflake schema?", "A snowflake schema normalises dimensions into further tables (product → category → department). It saves some space but adds joins; star schemas are simpler and usually faster for analytics."],
["What is the grain of a fact table, and why define it first?", "The level of detail each row represents (one row per order line per day). Defining it first prevents mixing levels, which causes double counting and confusing aggregates."],
["Additive vs semi-additive vs non-additive measures?", "Additive measures (revenue, units) can be summed across all dimensions. Semi-additive ones (account balance) can't be summed over time. Non-additive ones (ratios, percentages) must be recomputed from their components."],
["Why use surrogate keys in dimensions?", "Integer keys generated by the warehouse are stable even if source system ids change or collide across systems, enable Type 2 history (several rows per natural key), and make joins efficient."],
]});
PRAC("data.parquet", {q:[
["Why is Parquet faster than CSV for analytics?", "It's columnar (queries read only needed columns), compressed and encoded per column, typed (no parsing), and stores statistics (min/max per row group) that let engines skip irrelevant data."],
["What are row groups and column chunks in Parquet?", "A file is split into row groups (blocks of rows); within each, every column is stored as a column chunk with its own encoding, compression and statistics. Engines read only the relevant chunks."],
["What is predicate pushdown?", "Applying filters as early as possible, ideally at the storage layer: using Parquet statistics and partitioning to skip row groups or files that can't match, before reading data into memory."],
["Parquet vs Avro vs ORC?", "Parquet and ORC are columnar, ideal for analytics. Avro is row-based with strong schema evolution, ideal for streaming records and data exchange (common with Kafka)."],
["Why do too many small files hurt performance?", "Each file adds metadata and open-and-read overhead, and tiny files compress poorly. Engines spend more time listing and opening files than reading data. Compact small files into larger ones (hundreds of MB)."],
]});
PRAC("data.spark", {q:[
["What is the difference between a transformation and an action in Spark?", "Transformations (select, filter, join) are lazy: they build a plan. Actions (count, collect, write) trigger execution of the whole plan, which lets Spark optimise across steps."],
["What causes a shuffle, and why is it expensive?", "Operations that need data grouped by key across partitions: groupBy, join, distinct, repartition. Data is written to disk and sent over the network between executors, which often dominates job time."],
["What is a broadcast join?", "Sending a small table to every executor so the large table can be joined locally without shuffling it. Spark does this automatically below a size threshold; it's a key optimisation."],
["How do you diagnose and fix data skew in Spark?", "In the Spark UI, look for a few tasks taking far longer or processing far more data. Fix with salting hot keys, broadcast joins, adaptive query execution's skew handling, or filtering and processing hot keys separately."],
["When would you not use Spark?", "When data fits on one machine: pandas, Polars or DuckDB are simpler and often faster. Spark's overhead pays off for data too big for one machine or for distributed pipelines."],
]});
PRAC("data.streaming", {q:[
["Batch vs stream processing?", "Batch processes bounded datasets periodically (hourly, daily): simpler and cheaper. Streaming processes unbounded data continuously with low latency (seconds). Many systems combine both."],
["Event time vs processing time?", "Event time is when something happened (on the device); processing time is when the system sees it. For correct analytics, window by event time, which requires handling late and out-of-order events."],
["What is a watermark?", "A system's estimate of how far event time has progressed: \"no more events older than T are expected\". It decides when windows can be finalised; later events are dropped or handled separately."],
["Tumbling vs sliding vs session windows?", "Tumbling: fixed, non-overlapping (each minute). Sliding: fixed size, overlapping (last 5 minutes, every minute). Session: dynamic, grouping events separated by gaps of inactivity (a user's visit)."],
["How do stream processors achieve exactly-once results?", "Checkpointing state and input offsets together (Flink's distributed snapshots), and writing to sinks with transactions or idempotent upserts, so replays after failures don't double count."],
]});
PRAC("data.airflow", {q:[
["What is a DAG in Airflow?", "A directed acyclic graph of tasks with dependencies, defined in Python, with a schedule. Airflow runs each task when its upstream tasks succeed, handling retries, logging and backfills."],
["Why should Airflow tasks be idempotent?", "Tasks are retried after failures and re-run for backfills; idempotent tasks (overwrite a date partition, upsert) give the same result every time instead of duplicating data."],
["What should you not do inside Airflow?", "Heavy data processing on the Airflow workers themselves. Airflow should orchestrate: trigger work in warehouses, Spark or containers. Also avoid top-level code in DAG files that runs at every parse (database calls, heavy imports)."],
["What are sensors?", "Tasks that wait for a condition, like a file landing, a partition existing, or another DAG finishing, before downstream tasks run. Use reschedule mode or deferrable operators so they don't hold worker slots while waiting."],
["How do Dagster and Prefect differ from Airflow?", "Dagster centres on data assets (tables and models) and their lineage, with strong typing and testing. Prefect emphasises dynamic Python-native flows with less boilerplate. Airflow is the most widely deployed, with a huge operator ecosystem."],
]});
PRAC("data.metrics", {x:[["Define metrics for a product", "For a language-learning app, propose a North Star metric, 3 input metrics that drive it, and 2 guardrails. Explain how you'd investigate if the North Star dropped 10% week over week.", "<b>North Star:</b> weekly learners who complete at least 3 lessons (captures delivered value, not just opens). <b>Inputs:</b> new user activation rate (first lesson within 24 h of signup), week-1 retention, lessons per active learner. <b>Guardrails:</b> subscription cancellations, app crash rate (or notification opt-outs). <b>Investigating a drop:</b> first confirm the data is right (pipeline delays, tracking changes, a new app version's logging); check seasonality and calendar (holidays); break down by platform, country, app version, acquisition channel and new vs returning users to locate it; check recent releases, experiments, outages and marketing changes; walk the funnel (opens → lesson starts → completions) to see which step fell; then form and test a hypothesis."]], q:[
["What is a North Star metric?", "A single metric that best captures the core value a product delivers to customers and predicts long-term success, like nights booked for Airbnb or weekly active learners. Teams use input metrics that drive it."],
["DAU/MAU ratio: what does it tell you?", "Stickiness: the share of monthly users who use the product on a typical day. A higher ratio means habitual use; what's good depends on the product (messaging apps are high, travel apps are low)."],
["How do you calculate and interpret a retention curve?", "For a cohort of users who started in the same period, plot the share still active after 1, 2, 3… periods. A curve that flattens means a core of users finds lasting value; one that drops to zero signals a product–market fit problem."],
["What makes a good metric?", "It reflects real user value, is clearly defined, moves in response to things the team can influence, isn't easily gamed, is measurable reliably and quickly enough to act on, and is paired with guardrails."],
["A key metric suddenly drops. What do you do first?", "Check it's real: data pipeline issues, tracking or definition changes, partial data. Then segment (platform, region, version, channel), correlate with releases, experiments, incidents and external events, and narrow down the step of the funnel that changed."],
]});
PRAC("data.quality", {q:[
["What are the main dimensions of data quality?", "Accuracy, completeness (no missing values or rows), consistency (across systems), timeliness or freshness, validity (formats and ranges), and uniqueness (no duplicates)."],
["What kinds of automated tests would you put on a data pipeline?", "Schema checks, not-null and uniqueness on keys, accepted values and ranges, referential integrity between tables, row-count and volume anomaly checks, freshness checks, and reconciliation against source totals."],
["What is a data contract?", "An agreement between a data producer (an application team) and consumers about schema, semantics, quality rules and change process, enforced in CI or at ingestion, so upstream changes don't silently break downstream pipelines."],
["What is data observability?", "Monitoring data pipelines and tables for freshness, volume, schema changes, distribution shifts and lineage, so issues are detected and traced to their source before users notice."],
["Where should a data quality check fail the pipeline vs just warn?", "Fail when bad data would cause wrong decisions or downstream breakage (duplicate primary keys, missing critical columns, revenue going negative). Warn for softer anomalies needing investigation (a small volume change), to avoid alert fatigue and blocked pipelines."],
]});
