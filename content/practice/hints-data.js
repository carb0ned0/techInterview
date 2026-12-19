// Data engineering and analytics: exercises, new ladder problems and 3-level hints (data stack, pandas,
// statistics, A/B testing, pipelines, warehouses, dimensional modelling, Parquet, Spark, streaming,
// orchestration, metrics and data quality).
{
// ---------- data.intro ----------
P({id:"xg44",tp:"ml",c:"data.intro",t:"First look at a new table (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Before analysing data, profile it. Rows are dicts and may be missing keys. <code>columns(rows)</code> returns the column names in first-seen order. <code>null_rate(rows, col)</code> is the share of rows where the value is missing, None or "" (rounded to 3). <code>distinct(rows, col)</code> counts the distinct non-null values. <code>duplicates(rows, key)</code> returns the sorted key values that appear in more than one row. Fill the blanks.`,
sig:"columns(rows) / null_rate(rows, col) / distinct(rows, col) / duplicates(rows, key)",
st:R`from collections import Counter

def columns(rows):
    cols = []
    for r in rows:
        for k in r:
            if k ___ cols:
                cols.append(k)
    return cols

def _present(v):
    return v is not None and v != ""

def null_rate(rows, col):
    missing = sum(1 for r in rows if not _present(r.___(col)))
    return round(missing / len(rows), 3)

def distinct(rows, col):
    return len({r[col] for r in rows if _present(r.get(col))})

def duplicates(rows, key):
    c = Counter(r[key] for r in rows)
    return sorted(k for k, n in c.items() if n ___ 1)`,
setup:R`ROWS = [{"id": 1, "email": "a@x.io", "country": "FR"}, {"id": 2, "email": "", "country": "FR"}, {"id": 2, "email": "b@x.io"}, {"id": 3, "email": None, "country": "US", "age": 40}]`,
T:[["columns(ROWS)","['id', 'email', 'country', 'age']"],["null_rate(ROWS, 'email')","0.5"],["null_rate(ROWS, 'age')","0.75"],["distinct(ROWS, 'country')","2"],["duplicates(ROWS, 'id')","[2]"],["duplicates(ROWS[:1], 'id')","[]"]],
h:["Add a column only if it's new.","A missing key needs a safe lookup.","Duplicates appear more than once."],
hz:["Data profiling (column list, missing values, distinct counts, duplicate keys) is the first step with any new dataset: it reveals broken joins, bad keys and gaps before they become wrong numbers in a dashboard.","Keep columns in a list, adding a key only when it isn't there yet. Rows can lack a column entirely, so use the dictionary method that returns None for a missing key. A key is duplicated when its count is greater than one.","Blanks, in order: <code>not in</code>, <code>get</code>, <code>&gt;</code>."],
sol:R`from collections import Counter

def columns(rows):
    cols = []
    for r in rows:
        for k in r:
            if k not in cols:
                cols.append(k)
    return cols

def _present(v):
    return v is not None and v != ""

def null_rate(rows, col):
    missing = sum(1 for r in rows if not _present(r.get(col)))
    return round(missing / len(rows), 3)

def distinct(rows, col):
    return len({r[col] for r in rows if _present(r.get(col))})

def duplicates(rows, key):
    c = Counter(r[key] for r in rows)
    return sorted(k for k, n in c.items() if n > 1)`,
why:`A duplicated "primary key" like id 2 here silently doubles revenue after a join. Five minutes of profiling catches problems that otherwise surface as wrong numbers in front of executives.`,
w:["Start building the dashboard straight away.","List columns, measure missing values and distinct counts, and check the key is unique.",["first-seen column order","r.get(col) for missing keys","count only present values","keys with count > 1"],"Indexing r[col] directly, which crashes on rows missing the column."]});

P({id:"ng68",tp:"ml",c:"data.intro",t:"Replay a change-data-capture log",d:"H",pr:2,
p:`Change data capture streams every insert, update and delete from a database's log. Each event is a dict with "lsn" (log sequence number, increasing), "op" ("c" create, "u" update, "d" delete), "id", and for c/u a "row" dict. Events may arrive out of order and duplicated. Write <code>replay(events, upto=None)</code>: apply events in LSN order (each LSN once; if duplicates differ, the first received wins), only those with lsn ≤ <code>upto</code> when given, and return the table as a dict id → row. An update replaces the whole row (if the id doesn't exist it acts as an insert); a delete removes the id if present. Write <code>lag(events, applied_lsn)</code>: how many distinct LSNs are greater than applied_lsn.`,
sig:"replay(events, upto=None) / lag(events, applied_lsn)",st:R`def replay(events, upto=None):
    pass

def lag(events, applied_lsn):
    pass`,
cons:["Up to 10⁶ events"],
setup:R`EV = [{"lsn": 3, "op": "u", "id": 1, "row": {"name": "Ann", "tier": "gold"}},
      {"lsn": 1, "op": "c", "id": 1, "row": {"name": "Ann", "tier": "free"}},
      {"lsn": 2, "op": "c", "id": 2, "row": {"name": "Bo", "tier": "free"}},
      {"lsn": 3, "op": "u", "id": 1, "row": {"name": "Ann", "tier": "gold"}},
      {"lsn": 5, "op": "d", "id": 2},
      {"lsn": 4, "op": "c", "id": 3, "row": {"name": "Cy", "tier": "free"}},
      {"lsn": 6, "op": "d", "id": 99}]`,
T:[["replay(EV)","{1: {'name': 'Ann', 'tier': 'gold'}, 3: {'name': 'Cy', 'tier': 'free'}}"],["replay(EV, upto=2)","{1: {'name': 'Ann', 'tier': 'free'}, 2: {'name': 'Bo', 'tier': 'free'}}"],["replay(EV, upto=4)[1]","{'name': 'Ann', 'tier': 'gold'}"],["replay([])","{}"],["lag(EV, 3)","3"],["lag(EV, 10)","0"]],
h:["Deduplicate by LSN keeping the first, sort, then apply in order."],
hz:["CDC turns a database's write log into a stream of change events, which is how warehouses stay in sync with production databases without full nightly exports. Consumers must apply events in log order and be safe against duplicates and reordering (at-least-once delivery), which means keying on the log position.","Build a dict from LSN to event, keeping the first event seen for each LSN. Sort the LSNs, skip those above the cut-off, and apply each: create and update set the row for the id, delete removes it if present. Lag counts distinct LSNs beyond what has been applied.","<code>by = {}</code>; <code>for e in events: by.setdefault(e['lsn'], e)</code>; <code>for lsn in sorted(by)</code>: <code>if upto is not None and lsn &gt; upto: break</code>; <code>if op in ('c', 'u'): table[id] = dict(row)</code> else <code>table.pop(id, None)</code>. Lag: <code>len({e['lsn'] for e in events if e['lsn'] &gt; applied_lsn})</code>."],
sol:R`def replay(events, upto=None):
    by = {}
    for e in events:
        by.setdefault(e["lsn"], e)
    table = {}
    for lsn in sorted(by):
        if upto is not None and lsn > upto:
            break
        e = by[lsn]
        if e["op"] in ("c", "u"):
            table[e["id"]] = dict(e["row"])
        elif e["op"] == "d":
            table.pop(e["id"], None)
    return table

def lag(events, applied_lsn):
    return len({e["lsn"] for e in events if e["lsn"] > applied_lsn})`,
why:`Applying the update (LSN 3) before the insert (LSN 1) in arrival order would leave Ann on the free tier. Ordering by log position and ignoring duplicate positions makes the replay correct and idempotent, which is how CDC tools such as Debezium-based pipelines are consumed.`,
w:["Apply events in the order they arrive.","Deduplicate by LSN, sort, and apply create/update/delete up to the cut-off.",["first event per LSN wins","sorted LSN order, stop after upto","c/u set the row, d pops safely","lag = distinct LSNs beyond applied"],"Applying events in arrival order, so late-arriving older events overwrite newer data."]});

PX("za14",{cons:["Up to 10⁶ rows","up to 1,000 columns"],hz:[
"Profiling summarises each column: how many values are missing, how many distinct values there are, and the most common value. It reveals data quality problems (unexpected nulls, typos creating extra categories, a default value dominating) before analysis.",
"Collect the union of column names in first-seen order. For each column, gather every row's value (missing keys give None), keep the present ones (not None and not empty string), and compute the null count, the distinct count and the most common present value (first seen on ties).",
"Columns: append unseen keys while scanning rows. <code>vals = [r.get(c) for r in rows]</code>; <code>good = [v for v in vals if v is not None and v != '']</code>; <code>Counter(good).most_common(1)</code> (ties keep first-seen order)."]});
PX("za15",{cons:["Strings up to 100 characters"],hz:[
"Real data arrives with currency symbols, thousands separators, percentages, accounting-style negatives in parentheses and several date formats. Cleaning converts them into one canonical type before analysis, returning None for values that can't be parsed rather than guessing.",
"For numbers: strip spaces, remove commas and currency symbols, drop a trailing percent sign, detect surrounding parentheses as a negative, and try float(); return None on failure. For dates: try each accepted format in turn with strptime and format the first success as ISO.",
"<code>t = s.strip().replace(',', '')</code>; remove each symbol; <code>t.rstrip('%')</code>; <code>neg = t.startswith('(') and t.endswith(')')</code>; try/except <code>float</code>. Dates: <code>for fmt in ('%Y-%m-%d', '%d/%m/%Y', '%b %d, %Y')</code> with try/except ValueError."]});

// ---------- data.pandas ----------
P({id:"xg45",tp:"ml",c:"data.pandas",t:"groupby and merge by hand (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`The two pandas operations used most, without pandas. <code>group_sum(rows, by, col)</code> returns a dict group → sum of <code>col</code>, with groups sorted, like <code>df.groupby(by)[col].sum()</code>. <code>inner_join(left, right, on)</code> returns one merged dict for every pair of left and right rows with the same <code>on</code> value (left rows in order, then matching right rows in order), like <code>pd.merge(left, right, on=on)</code>. Fill the blanks.`,
sig:"group_sum(rows, by, col) / inner_join(left, right, on)",
st:R`def group_sum(rows, by, col):
    totals = {}
    for r in rows:
        totals[r[by]] = totals.get(r[by], ___) + r[col]
    return {g: totals[g] for g in ___(totals)}

def inner_join(left, right, on):
    index = {}
    for r in right:
        index.setdefault(r[on], []).___(r)
    out = []
    for l in left:
        for r in index.get(l[on], ___):
            out.append({**l, **r})
    return out`,
setup:R`SALES = [{"region": "EU", "amount": 10}, {"region": "US", "amount": 5}, {"region": "EU", "amount": 7}]
ORDERS = [{"oid": 1, "cid": "a"}, {"oid": 2, "cid": "b"}, {"oid": 3, "cid": "z"}]
CUST = [{"cid": "a", "name": "Ana"}, {"cid": "b", "name": "Bo"}]`,
T:[["group_sum(SALES, 'region', 'amount')","{'EU': 17, 'US': 5}"],["list(group_sum(SALES, 'region', 'amount'))","['EU', 'US']"],["group_sum([], 'region', 'amount')","{}"],["inner_join(ORDERS, CUST, 'cid')","[{'oid': 1, 'cid': 'a', 'name': 'Ana'}, {'oid': 2, 'cid': 'b', 'name': 'Bo'}]"],["len(inner_join(ORDERS, CUST + [{'cid': 'a', 'name': 'Ann'}], 'cid'))","3"]],
h:["A new group starts from zero.","Sort the group keys.","Append to the index list; no match means an empty list."],
hz:["groupby-aggregate is SQL's GROUP BY: split rows by a key, combine each group. merge is SQL's JOIN: an index on the join key makes it fast (a hash join). Knowing what they do underneath helps you predict row counts, such as joins multiplying rows when keys repeat.","Accumulate each group's total starting from 0 and return groups in sorted order. Build a dict from key to the list of right rows (append each row), then for every left row combine it with each matching right row; a key with no matches yields an empty list, so the row is dropped (inner join).","Blanks, in order: <code>0</code>, <code>sorted</code>, <code>append</code>, <code>[]</code>."],
sol:R`def group_sum(rows, by, col):
    totals = {}
    for r in rows:
        totals[r[by]] = totals.get(r[by], 0) + r[col]
    return {g: totals[g] for g in sorted(totals)}

def inner_join(left, right, on):
    index = {}
    for r in right:
        index.setdefault(r[on], []).append(r)
    out = []
    for l in left:
        for r in index.get(l[on], []):
            out.append({**l, **r})
    return out`,
why:`The last test shows the classic join surprise: a duplicate key on the right turns 2 matches into 3 rows. Checking row counts before and after a merge (pandas' validate="many_to_one" does it for you) catches this.`,
w:["Loop over every pair of rows for the join.","Accumulate per-group sums; index the right table by key and combine matching rows.",["start sums at 0","sorted group keys","index.setdefault(...).append(r)","no match → []"],"Forgetting that repeated keys multiply rows in a join."]});

P({id:"ng69",tp:"ml",c:"data.pandas",t:"Top N per group and group shares",d:"H",pr:2,
p:`Two analysis patterns that need more than a plain groupby. Write <code>top_n(rows, by, col, n)</code>: for each group (sorted), the rows with the n highest values of <code>col</code>, using dense ranking so tied values share a rank and all rows with rank ≤ n are kept (within a group, order by value descending, then original order). Return a dict group → list of rows. Write <code>with_share(rows, by, col)</code>, like <code>groupby().transform("sum")</code>: return new dicts with an extra key "share" = value / group total, rounded to 3 (0.0 if the total is 0), keeping the original row order. Write <code>running_total(rows, by, col)</code>: new dicts with "running" = cumulative sum of col within each group in row order.`,
sig:"top_n(rows, by, col, n) / with_share(rows, by, col) / running_total(rows, by, col)",st:R`def top_n(rows, by, col, n):
    pass

def with_share(rows, by, col):
    pass

def running_total(rows, by, col):
    pass`,
cons:["Up to 10⁶ rows"],
setup:R`R = [{"cat": "toys", "item": "kite", "rev": 50}, {"cat": "books", "item": "atlas", "rev": 30}, {"cat": "toys", "item": "yoyo", "rev": 80},
     {"cat": "toys", "item": "ball", "rev": 50}, {"cat": "books", "item": "novel", "rev": 70}, {"cat": "toys", "item": "doll", "rev": 20}]`,
T:[["{g: [r['item'] for r in v] for g, v in top_n(R, 'cat', 'rev', 2).items()}","{'books': ['novel', 'atlas'], 'toys': ['yoyo', 'kite', 'ball']}"],["{g: [r['item'] for r in v] for g, v in top_n(R, 'cat', 'rev', 1).items()}","{'books': ['novel'], 'toys': ['yoyo']}"],["[r['share'] for r in with_share(R, 'cat', 'rev')]","[0.25, 0.3, 0.4, 0.25, 0.7, 0.1]"],["[r['running'] for r in running_total(R, 'cat', 'rev')]","[50, 30, 130, 180, 100, 200]"],["'share' in R[0]","False"],["with_share([{'g': 1, 'v': 0}], 'g', 'v')[0]['share']","0.0"]],
h:["Group rows with their original index; dense rank = position among the sorted distinct values."],
hz:["'Top N per group', 'share of group total' and 'running total within group' are window-function problems: each row's result depends on the other rows in its group. In SQL they are DENSE_RANK() OVER (PARTITION BY …), SUM() OVER (PARTITION BY …) and a cumulative SUM; in pandas, groupby with rank, transform and cumsum.","For top N, group the rows (keeping their order), compute the sorted distinct values descending for each group, and keep rows whose value is among the first n distinct values, ordered by value then original position. For shares, compute group totals first, then a second pass divides. For running totals, keep a per-group accumulator and walk the rows in order. Always build new dicts instead of changing the input.","<code>groups.setdefault(r[by], []).append(r)</code>; <code>keep = sorted({r[col] for r in g}, reverse=True)[:n]</code>; <code>sorted([r for r in g if r[col] in keep], key=lambda r: -r[col])</code> (stable sort keeps original order on ties). Shares: <code>tot</code> dict, then <code>{**r, 'share': round(r[col] / tot[r[by]], 3) if tot[r[by]] else 0.0}</code>. Running: <code>acc[g] = acc.get(g, 0) + r[col]</code>."],
sol:R`def top_n(rows, by, col, n):
    groups = {}
    for r in rows:
        groups.setdefault(r[by], []).append(r)
    out = {}
    for g in sorted(groups):
        keep = set(sorted({r[col] for r in groups[g]}, reverse=True)[:n])
        out[g] = sorted([r for r in groups[g] if r[col] in keep], key=lambda r: -r[col])
    return out

def with_share(rows, by, col):
    tot = {}
    for r in rows:
        tot[r[by]] = tot.get(r[by], 0) + r[col]
    return [{**r, "share": round(r[col] / tot[r[by]], 3) if tot[r[by]] else 0.0} for r in rows]

def running_total(rows, by, col):
    acc, out = {}, []
    for r in rows:
        acc[r[by]] = acc.get(r[by], 0) + r[col]
        out.append({**r, "running": acc[r[by]]})
    return out`,
why:`With dense ranking, kite and ball tie for second place in toys and both are kept, which is usually what a "top 2 products" report should show (ROW_NUMBER would drop one arbitrarily). Shares and running totals keep every row, unlike a groupby-aggregate, which is exactly the agg-versus-transform distinction interviewers ask about.`,
w:["Sort the whole table and take the first n rows.","Window-style calculations per group: dense-ranked top N, share of group total, cumulative sum.",["group rows, keep order","top n distinct values per group","second pass for shares","per-group running accumulator"],"Using row number instead of dense rank, which drops tied rows arbitrarily."]});

PX("ml56",{cons:["Up to 10⁶ rows"],hz:[
"groupby-aggregate splits rows by a key and reduces each group to one number (sum, mean, count, max), like SQL GROUP BY. A pivot table spreads one key across columns and fills missing combinations with zero.",
"Collect the values of the column for each group, then apply the chosen aggregation (mean rounded) and return groups in sorted order. For the pivot, find the sorted distinct index and column values, start every cell at 0, and add each row's value to its cell.",
"<code>groups.setdefault(r[by], []).append(r[col])</code>; map agg names to functions; <code>{g: f(groups[g]) for g in sorted(groups)}</code>. Pivot: <code>out = {i: {c: 0 for c in cols} for i in idx}</code>; <code>out[r[index]][r[columns]] += r[values]</code>."]});
PX("za16",{cons:["Up to 10⁵ rows on each side"],hz:[
"A left join keeps every row of the left table: matched rows get the right table's columns, unmatched rows get default values (pandas: merge(how='left') followed by fillna). Repeated keys on the right produce one output row per match.",
"Index the right rows by key. For each left row, look up its matches. With none, output the defaults combined with the left row (left values win). Otherwise, for each match copy the left row and add right columns that the left doesn't already have.",
"<code>idx.setdefault(r[on], []).append(r)</code>; no match → <code>{**defaults, **l}</code>; match → <code>row = dict(l)</code> and <code>row.setdefault(k, v)</code> for each right column."]});

// ---------- data.stats ----------
P({id:"xg46",tp:"ml",c:"data.stats",t:"Summary statistics (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>mean(xs)</code>, <code>median(xs)</code> (the average of the two middle values for an even count) and <code>sample_std(xs)</code> (the sample standard deviation, dividing by n − 1), all rounded to 3. <code>summary(xs)</code> returns a dict with the three. There are two bugs.`,
sig:"mean(xs) / median(xs) / sample_std(xs) / summary(xs)",
st:R`import math

def mean(xs):
    return round(sum(xs) / len(xs), 3)

def median(xs):
    s = sorted(xs)
    n = len(s)
    return round(s[n // 2], 3)

def sample_std(xs):
    m = sum(xs) / len(xs)
    return round(math.sqrt(sum((x - m) ** 2 for x in xs) / len(xs)), 3)

def summary(xs):
    return {"mean": mean(xs), "median": median(xs), "std": sample_std(xs)}`,
T:[["median([3, 1, 2])","2"],["median([4, 1, 3, 2])","2.5"],["sample_std([2, 4, 4, 4, 5, 5, 7, 9])","2.138"],["summary([1, 2, 3, 100])","{'mean': 26.5, 'median': 2.5, 'std': 49.007}"],["sample_std([5, 7])","1.414"]],
h:["An even count has two middle values.","Sample standard deviation divides by n − 1."],
hz:["The mean is pulled by outliers; the median isn't, which is why medians describe skewed data like incomes and latencies. The sample standard deviation divides by n − 1 because deviations from the sample's own mean underestimate the spread of the population.","The median ignores the even case: it should average the two middle sorted values. The standard deviation divides by n, giving the population formula rather than the sample one.","In <code>median</code>, return <code>(s[n // 2 - 1] + s[n // 2]) / 2</code> when n is even; in <code>sample_std</code>, divide by <code>len(xs) - 1</code>."],
sol:R`import math

def mean(xs):
    return round(sum(xs) / len(xs), 3)

def median(xs):
    s = sorted(xs)
    n = len(s)
    if n % 2:
        return round(s[n // 2], 3)
    return round((s[n // 2 - 1] + s[n // 2]) / 2, 3)

def sample_std(xs):
    m = sum(xs) / len(xs)
    return round(math.sqrt(sum((x - m) ** 2 for x in xs) / (len(xs) - 1)), 3)

def summary(xs):
    return {"mean": mean(xs), "median": median(xs), "std": sample_std(xs)}`,
why:`In [1, 2, 3, 100] the mean (26.5) describes nobody, while the median (2.5) is typical. Reporting medians and percentiles for skewed metrics is a basic but frequently missed analyst habit.`,
w:["Report only the mean.","Mean, median (averaging the middle pair for even counts) and sample standard deviation with n − 1.",["sort for the median","even count: average the middle two","divide by n − 1","round to 3"],"Taking s[n // 2] for an even count, which is the upper middle value."]});

P({id:"ng70",tp:"ml",c:"data.stats",t:"Welch's t-test and Simpson's paradox",d:"H",pr:2,
p:`Write <code>welch(a, b)</code> returning <code>(t, df)</code> for two samples with possibly unequal variances: t = (mean_b − mean_a) / √(s_a²/n_a + s_b²/n_b) using sample variances, and the Welch–Satterthwaite degrees of freedom df = (s_a²/n_a + s_b²/n_b)² / ((s_a²/n_a)²/(n_a − 1) + (s_b²/n_b)²/(n_b − 1)); round t to 3 and df to 1. Write <code>simpson(rows)</code>: rows are <code>(segment, variant, successes, trials)</code> for variants "A" and "B". Return a dict with "overall": the variant with the higher pooled success rate (or "tie"), "segments": dict segment → winner (or "tie") for segments sorted, and "paradox": True if some variant wins every segment yet loses (strictly) overall.`,
sig:"welch(a, b) / simpson(rows)",st:R`def welch(a, b):
    pass

def simpson(rows):
    pass`,
cons:["Each sample has at least 2 values","trials > 0"],
setup:R`KIDNEY = [("small", "A", 81, 87), ("small", "B", 234, 270), ("large", "A", 192, 263), ("large", "B", 55, 80)]
PLAIN = [("x", "A", 10, 100), ("x", "B", 20, 100), ("y", "A", 30, 100), ("y", "B", 40, 100)]`,
T:[["welch([1, 2, 3, 4, 5], [2, 4, 6, 8, 10])","(1.897, 5.9)"],["welch([10, 12, 11, 13], [10, 12, 11, 13])","(0.0, 6.0)"],["simpson(KIDNEY)","{'overall': 'B', 'segments': {'large': 'A', 'small': 'A'}, 'paradox': True}"],["simpson(PLAIN)","{'overall': 'B', 'segments': {'x': 'B', 'y': 'B'}, 'paradox': False}"],["simpson([('s', 'A', 1, 2), ('s', 'B', 1, 2)])['overall']","'tie'"]],
h:["Compare rates with cross-multiplication or plain division; pool successes and trials for the overall rate."],
hz:["Welch's t-test compares two means without assuming equal variances, the safe default for A/B metrics like revenue per user. Simpson's paradox is when a trend that holds in every segment reverses after pooling, because the segments have very different sizes in each group, as in the famous kidney-stone study where treatment A was better for both stone sizes but worse overall.","For Welch, compute each sample's mean and variance (n − 1), the standard error of the difference, t, and the degrees of freedom formula. For Simpson, total the successes and trials per variant to get pooled rates, and compute the winner within each segment. The paradox holds when one variant wins every segment and the other wins overall.","<code>va, vb = var(a)/len(a), var(b)/len(b)</code>; <code>t = (mean(b) - mean(a)) / sqrt(va + vb)</code>; <code>df = (va + vb)**2 / (va**2/(na-1) + vb**2/(nb-1))</code> (if both variances are 0, t is 0.0 and df is na + nb − 2). Winner helper comparing two rates. <code>paradox = len(set(seg_winners)) == 1 and seg winner in ('A', 'B') and overall not in (that, 'tie')</code>."],
sol:R`import math

def _mv(xs):
    m = sum(xs) / len(xs)
    return m, sum((x - m) ** 2 for x in xs) / (len(xs) - 1)

def welch(a, b):
    ma, sa = _mv(a)
    mb, sb = _mv(b)
    va, vb = sa / len(a), sb / len(b)
    if va + vb == 0:
        return (0.0, float(len(a) + len(b) - 2))
    t = (mb - ma) / math.sqrt(va + vb)
    df = (va + vb) ** 2 / (va ** 2 / (len(a) - 1) + vb ** 2 / (len(b) - 1))
    return (round(t, 3) + 0.0, round(df, 1))

def _winner(sa, ta, sb, tb):
    ra, rb = sa / ta, sb / tb
    return "A" if ra > rb else "B" if rb > ra else "tie"

def simpson(rows):
    seg, tot = {}, {"A": [0, 0], "B": [0, 0]}
    for s, v, k, n in rows:
        seg.setdefault(s, {})[v] = (k, n)
        tot[v][0] += k
        tot[v][1] += n
    overall = _winner(tot["A"][0], tot["A"][1], tot["B"][0], tot["B"][1])
    winners = {s: _winner(*seg[s]["A"], *seg[s]["B"]) for s in sorted(seg)}
    ws = set(winners.values())
    paradox = len(ws) == 1 and ws <= {"A", "B"} and overall not in ws and overall != "tie"
    return {"overall": overall, "segments": winners, "paradox": paradox}`,
why:`In the kidney-stone data, A wins for small stones and for large stones, yet B looks better overall, because A was mostly given the harder large-stone cases. Whenever groups differ in their mix of segments, compare within segments (or randomise properly) before concluding.`,
w:["Compare pooled averages and stop there.","Welch's t and degrees of freedom for unequal variances; compare per-segment winners with the pooled winner to detect Simpson's paradox.",["sample variances (n − 1)","t = diff / √(va + vb)","Welch–Satterthwaite df","paradox: one variant wins all segments, the other overall"],"Using the pooled-variance t-test formula when variances differ."]});

PX("ml57",{cons:["2 ≤ len(xs) ≤ 10⁶"],hz:[
"A confidence interval for a mean expresses the uncertainty of an estimate from a sample: mean ± z × standard error, where the standard error is the sample standard deviation divided by √n. Wider intervals come from noisier data or smaller samples.",
"Compute the mean, the sample standard deviation (dividing by n − 1), the half-width z·s/√n, and return the mean with the lower and upper bounds, each rounded.",
"<code>m = sum(xs) / n</code>; <code>s = math.sqrt(sum((x - m) ** 2 for x in xs) / (n - 1))</code>; <code>half = z * s / math.sqrt(n)</code>; <code>round(m, 2), round(m - half, 2), round(m + half, 2)</code>."]});
PX("ml58",{cons:["1 ≤ n_a, n_b ≤ 10⁹"],hz:[
"The two-proportion z-test asks whether two conversion rates differ by more than chance. Under the null hypothesis both groups share one rate, estimated by pooling; the z statistic is the difference in rates divided by its standard error, and the two-sided p-value comes from the normal distribution.",
"Compute both rates and the pooled rate, the standard error √(p(1−p)(1/n_a + 1/n_b)), z = (rate_b − rate_a) / se, and the p-value with the complementary error function.",
"<code>p = (conv_a + conv_b) / (n_a + n_b)</code>; <code>se = math.sqrt(p * (1 - p) * (1 / n_a + 1 / n_b))</code>; <code>z = (pb - pa) / se</code>; <code>math.erfc(abs(z) / math.sqrt(2))</code>; add 0.0 to the rounded z."]});

// ---------- data.abtest ----------
P({id:"xg47",tp:"ml",c:"data.abtest",t:"Read an A/B test result (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>rate(conv, users)</code> is the conversion rate. <code>lift(ca, na, cb, nb)</code> is B's relative lift over A in percent, rounded to 1. <code>z_score(ca, na, cb, nb)</code> is the pooled two-proportion z statistic for B minus A, rounded to 2. <code>significant(ca, na, cb, nb)</code> is True when |z| ≥ 1.96 (5% level, two-sided). Fill the blanks.`,
sig:"rate(conv, users) / lift(ca, na, cb, nb) / z_score(ca, na, cb, nb) / significant(ca, na, cb, nb)",
st:R`import math

def rate(conv, users):
    return conv / users

def lift(ca, na, cb, nb):
    ra, rb = rate(ca, na), rate(cb, nb)
    return round(100 * (rb - ra) / ___, 1)

def z_score(ca, na, cb, nb):
    p = (ca + cb) / (na + ___)
    se = math.sqrt(p * (1 - p) * (1 / na + 1 / nb))
    return round((rate(cb, nb) - rate(ca, na)) / ___, 2)

def significant(ca, na, cb, nb):
    return ___(z_score(ca, na, cb, nb)) >= 1.96`,
T:[["lift(100, 1000, 120, 1000)","20.0"],["z_score(100, 1000, 120, 1000)","1.43"],["significant(100, 1000, 120, 1000)","False"],["significant(1000, 10000, 1200, 10000)","True"],["significant(1200, 10000, 1000, 10000)","True"]],
h:["Relative lift divides by A's rate.","The pooled rate uses both groups' users.","Divide by the standard error; compare the absolute value."],
hz:["An A/B test result has two parts: the size of the effect (relative lift) and whether it is distinguishable from noise (a test statistic and p-value). The same 20% lift is noise with 1,000 users per group and clearly significant with 10,000.","Relative lift is the difference in rates divided by the control's rate. The pooled rate adds conversions and users from both groups. z is the difference in rates divided by the standard error. A two-sided test looks at the absolute value of z, so large negative effects count too.","Blanks, in order: <code>ra</code>, <code>nb</code>, <code>se</code>, <code>abs</code>."],
sol:R`import math

def rate(conv, users):
    return conv / users

def lift(ca, na, cb, nb):
    ra, rb = rate(ca, na), rate(cb, nb)
    return round(100 * (rb - ra) / ra, 1)

def z_score(ca, na, cb, nb):
    p = (ca + cb) / (na + nb)
    se = math.sqrt(p * (1 - p) * (1 / na + 1 / nb))
    return round((rate(cb, nb) - rate(ca, na)) / se, 2)

def significant(ca, na, cb, nb):
    return abs(z_score(ca, na, cb, nb)) >= 1.96`,
why:`A 20% lift on 1,000 users per arm sounds exciting but z = 1.43 isn't significant: the test was underpowered. Decide the sample size before the test starts, not after looking at the numbers.`,
w:["Ship whichever variant has the higher rate.","Compute relative lift and a pooled z statistic; significant when |z| ≥ 1.96.",["lift relative to A's rate","pooled p over both groups","z = diff / se","abs(z) for two-sided"],"Using only the positive direction, so significant harm goes unnoticed."]});

P({id:"ng71",tp:"ml",c:"data.abtest",t:"Deterministic assignment by hashing",d:"E",pr:1,
p:`Users must see the same variant every time, and different experiments must be independent. Write <code>bucket(user_id, experiment, n=100)</code>: the first 8 hex digits of the MD5 hash of <code>experiment + ":" + user_id</code>, read as an integer, modulo n. Write <code>variant(user_id, experiment, split)</code>: <code>split</code> is a list of <code>(name, percent)</code> adding up to 100; return the name whose cumulative range contains the user's bucket (buckets 0..99). Write <code>shares(user_ids, experiment, split)</code>: a dict name → count of users assigned.`,
sig:"bucket(user_id, experiment, n=100) / variant(user_id, experiment, split) / shares(user_ids, experiment, split)",st:R`def bucket(user_id, experiment, n=100):
    pass

def variant(user_id, experiment, split):
    pass

def shares(user_ids, experiment, split):
    pass`,
cons:["Up to 10⁶ users","percentages are integers summing to 100"],
setup:R`USERS = ["u" + str(i) for i in range(2000)]
SPLIT = [("control", 50), ("treatment", 50)]`,
T:[["bucket('u1', 'checkout')","30"],["bucket('u1', 'checkout') == bucket('u1', 'checkout')","True"],["variant('u1', 'checkout', SPLIT)","'control'"],["variant('u1', 'search', [('a', 100)])","'a'"],["shares(USERS, 'checkout', SPLIT)","{'control': 986, 'treatment': 1014}"],["abs(shares(USERS, 'checkout', SPLIT)['control'] - 1000) < 100","True"]],
h:["hashlib.md5(text.encode()).hexdigest()[:8], int(..., 16)."],
hz:["Experiment platforms assign users by hashing their id together with the experiment name: the same user always lands in the same bucket (consistent experience, no stored assignments), different experiments hash differently (independent assignments), and the split is close to the target for large numbers of users. Don't use Python's built-in hash for this, because it is randomised per process for strings.","Hash the salted key with MD5, take the first 8 hex digits as an integer and reduce it modulo n. To pick a variant, walk the split accumulating percentages and return the first variant whose cumulative total exceeds the bucket. Count assignments with a Counter-like dict.","<code>int(hashlib.md5((experiment + ':' + user_id).encode()).hexdigest()[:8], 16) % n</code>; <code>acc = 0; for name, pct in split: acc += pct; if b &lt; acc: return name</code>; <code>out[v] = out.get(v, 0) + 1</code> (start every name at 0)."],
sol:R`import hashlib

def bucket(user_id, experiment, n=100):
    h = hashlib.md5((experiment + ":" + user_id).encode()).hexdigest()
    return int(h[:8], 16) % n

def variant(user_id, experiment, split):
    b = bucket(user_id, experiment)
    acc = 0
    for name, pct in split:
        acc += pct
        if b < acc:
            return name
    return split[-1][0]

def shares(user_ids, experiment, split):
    out = {name: 0 for name, _ in split}
    for u in user_ids:
        out[variant(u, experiment, split)] += 1
    return out`,
why:`Salting with the experiment name means a user in the treatment of one test isn't automatically in the treatment of every other test. Checking the observed shares against the intended split is the sample-ratio-mismatch check that catches broken assignment or logging.`,
w:["Assign randomly on every page view.","Hash experiment:user to a stable bucket, map buckets to variants by cumulative percentage.",["md5 of the salted id","first 8 hex digits mod n","cumulative percentages","count assignments per variant"],"Using Python's hash(), which changes between runs for strings."]});

P({id:"ng72",tp:"ml",c:"data.abtest",t:"CUPED: reduce variance with pre-experiment data",d:"H",pr:2,
p:`CUPED makes tests more sensitive by removing the part of the metric explained by each user's behaviour before the test. For users with pre-period values x and in-test values y: θ = cov(x, y) / var(x) (sample formulas, n − 1, computed over all users pooled), and y_adj = y − θ·(x − mean(x)). Write <code>theta(xs, ys)</code> rounded to 4. Write <code>cuped(groups)</code> where <code>groups</code> maps a variant name to a list of <code>(x, y)</code> pairs; compute θ and mean(x) over all users, then return a dict variant → <code>{"mean": mean y, "adj_mean": mean y_adj, "var": sample variance of y, "adj_var": sample variance of y_adj}</code>, each rounded to 3. Write <code>variance_reduction(groups)</code>: 1 − (total adjusted variance / total variance) over all users, in percent, rounded to 1.`,
sig:"theta(xs, ys) / cuped(groups) / variance_reduction(groups)",st:R`def theta(xs, ys):
    pass

def cuped(groups):
    pass

def variance_reduction(groups):
    pass`,
cons:["At least 2 users per group","var(x) > 0"],
setup:R`G = {"A": [(10, 12), (20, 21), (30, 33), (40, 41)], "B": [(12, 16), (18, 22), (33, 38), (41, 46)]}`,
T:[["theta([1, 2, 3], [2, 4, 6])","2.0"],["cuped(G)['A']","{'mean': 26.75, 'adj_mean': 27.261, 'var': 164.25, 'adj_var': 1.068}"],["cuped(G)['B']","{'mean': 30.5, 'adj_mean': 29.989, 'var': 193.0, 'adj_var': 0.099}"],["variance_reduction(G)","98.3"],["cuped(G)['B']['adj_mean'] - cuped(G)['A']['adj_mean'] > 0","True"]],
h:["Pool all users for θ and mean(x); then adjust each user's y and summarise per group."],
hz:["Much of the variation in a metric like spend per user comes from who the users are, not from the treatment. CUPED uses each user's pre-experiment value as a control variable: subtracting θ·(x − x̄) leaves the treatment effect unchanged on average (randomisation balances x) but removes predictable variance, so the same test detects smaller effects or finishes sooner.","Compute θ from the sample covariance of x and y divided by the sample variance of x, over all users. Compute the overall mean of x. Adjust every y. For each group, report the means and sample variances of the raw and adjusted values. Variance reduction compares the variance of all adjusted values with that of all raw values.","<code>cov = sum((x - mx) * (y - my)) / (n - 1)</code>; <code>var = sum((x - mx) ** 2) / (n - 1)</code>; <code>adj = [y - th * (x - mx) for x, y in pairs]</code>; helper for mean and sample variance; reduction = <code>100 * (1 - var(all_adj) / var(all_y))</code>."],
sol:R`def _mean(v):
    return sum(v) / len(v)

def _var(v):
    m = _mean(v)
    return sum((a - m) ** 2 for a in v) / (len(v) - 1)

def _theta(xs, ys):
    mx, my = _mean(xs), _mean(ys)
    cov = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / (len(xs) - 1)
    return cov / _var(xs)

def theta(xs, ys):
    return round(_theta(xs, ys), 4)

def _adjust(groups):
    allp = [p for g in groups.values() for p in g]
    xs = [x for x, _ in allp]
    th, mx = _theta(xs, [y for _, y in allp]), _mean(xs)
    return {k: [(y, y - th * (x - mx)) for x, y in g] for k, g in groups.items()}

def cuped(groups):
    out = {}
    for k, pairs in _adjust(groups).items():
        ys = [y for y, _ in pairs]
        adj = [a for _, a in pairs]
        out[k] = {"mean": round(_mean(ys), 3), "adj_mean": round(_mean(adj), 3), "var": round(_var(ys), 3), "adj_var": round(_var(adj), 3)}
    return out

def variance_reduction(groups):
    pairs = [p for g in _adjust(groups).values() for p in g]
    ys = [y for y, _ in pairs]
    adj = [a for _, a in pairs]
    return round(100 * (1 - _var(adj) / _var(ys)), 1)`,
why:`Here the pre-period explains almost all of the variation, so the adjusted variances collapse and B's advantage stands out clearly. Big experimentation platforms use CUPED-style adjustment routinely; real-world reductions of 20–50% are common, equivalent to running the test with far more users.`,
w:["Run the test longer to fight noise.","Estimate θ from pooled pre/post data, subtract θ·(x − x̄) from each y, and compare adjusted means and variances.",["θ = cov(x, y) / var(x) over all users","overall mean of x","y_adj = y − θ(x − x̄)","compare variances before and after"],"Estimating θ separately per group, which can bias the treatment effect."]});

PX("ml59",{cons:["0 < baseline < 1","0 < mde < 1 − baseline"],hz:[
"Sample size depends on the baseline rate, the smallest effect worth detecting (MDE), the significance level and the power. Halving the detectable effect needs about four times as many users, which is why tiny improvements need huge tests.",
"Set p₁ to the baseline and p₂ to baseline + MDE, plug them into the formula with the two z values, and round up. Days needed multiplies the per-variant size by the number of variants, divides by daily traffic and rounds up.",
"<code>n = (z_alpha + z_beta) ** 2 * (p1 * (1 - p1) + p2 * (1 - p2)) / mde ** 2</code>; <code>math.ceil(n)</code>; <code>math.ceil(n_per_variant * variants / daily_users)</code>."]});
PX("ml60",{cons:["Up to 10⁹ users per arm"],hz:[
"Before reading a test's result, check that users were split as intended: a sample ratio mismatch (SRM) means assignment or logging is broken and the result can't be trusted, however significant. Only then look at the lift and its p-value.",
"Compute expected counts from the intended split and a chi-square statistic with one degree of freedom; convert to a p-value with erfc(√χ²/√2). Then compute both rates, the relative lift, and the pooled two-proportion p-value. Decide: SRM first, then significance with a positive lift.",
"<code>chi2 = (ua - ea) ** 2 / ea + (ub - eb) ** 2 / eb</code>; <code>srm_p = math.erfc(math.sqrt(chi2) / math.sqrt(2))</code>; pooled <code>se</code> and <code>pv</code>; <code>lift = 100 * (rb - ra) / ra</code>; if/elif/else for the decision."]});

// ---------- data.etl ----------
P({id:"xg48",tp:"ml",c:"data.etl",t:"An incremental, deduplicating load (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`A nightly job copies changed rows from a source table. <code>new_rows(source, watermark)</code> returns the rows with <code>updated_at</code> strictly greater than the watermark (the last timestamp already loaded). <code>latest_per_id(rows)</code> keeps only the row with the greatest <code>updated_at</code> for each id. <code>load(target, source, watermark)</code> upserts the latest new rows into a copy of the target dict (id → row) and returns <code>(new_target, new_watermark)</code>, the watermark being the maximum updated_at loaded (unchanged if nothing was new). There are two bugs.`,
sig:"new_rows(source, watermark) / latest_per_id(rows) / load(target, source, watermark)",
st:R`def new_rows(source, watermark):
    return [r for r in source if r["updated_at"] >= watermark]

def latest_per_id(rows):
    best = {}
    for r in rows:
        cur = best.get(r["id"])
        if cur is None or r["updated_at"] < cur["updated_at"]:
            best[r["id"]] = r
    return best

def load(target, source, watermark):
    out = dict(target)
    fresh = latest_per_id(new_rows(source, watermark))
    out.update(fresh)
    wm = max([watermark] + [r["updated_at"] for r in fresh.values()])
    return out, wm`,
setup:R`SRC = [{"id": 1, "name": "Ann", "updated_at": 5}, {"id": 2, "name": "Bob", "updated_at": 7}, {"id": 2, "name": "Bobby", "updated_at": 9}, {"id": 3, "name": "Cy", "updated_at": 8}]`,
T:[["[r['id'] for r in new_rows(SRC, 5)]","[2, 2, 3]"],["latest_per_id(SRC)[2]['name']","'Bobby'"],["load({}, SRC, 5)[1]","9"],["sorted(load({1: {'id': 1, 'name': 'Ann'}}, SRC, 5)[0])","[1, 2, 3]"],["load({}, SRC, 9)","({}, 9)"]],
h:["Rows at exactly the watermark were already loaded.","Keep the newest version."],
hz:["Incremental loads move only what changed since the last run, tracked by a watermark. They must not reload rows already loaded, must keep only the newest version when a record changed several times, and must be safe to re-run (idempotent upserts).","Using >= re-selects rows stamped exactly at the watermark, which the previous run already loaded. The comparison in latest_per_id keeps the older version instead of the newer one.","Change <code>&gt;= watermark</code> to <code>&gt; watermark</code>, and <code>r[\"updated_at\"] &lt; cur[\"updated_at\"]</code> to <code>&gt;</code>."],
sol:R`def new_rows(source, watermark):
    return [r for r in source if r["updated_at"] > watermark]

def latest_per_id(rows):
    best = {}
    for r in rows:
        cur = best.get(r["id"])
        if cur is None or r["updated_at"] > cur["updated_at"]:
            best[r["id"]] = r
    return best

def load(target, source, watermark):
    out = dict(target)
    fresh = latest_per_id(new_rows(source, watermark))
    out.update(fresh)
    wm = max([watermark] + [r["updated_at"] for r in fresh.values()])
    return out, wm`,
why:`Because the load upserts by id, re-running it is harmless (idempotent), which is what lets orchestrators retry failed runs safely. Real pipelines also worry about rows committed late with old timestamps, often handled by re-reading a small overlap window.`,
w:["Copy the whole table every night.","Select rows past the watermark, keep each id's newest version, upsert, advance the watermark.",["strictly greater than the watermark","keep the larger updated_at","upsert into a copy","new watermark = max loaded"],"Keeping the first version seen instead of the newest."]});

P({id:"ng73",tp:"ml",c:"data.etl",t:"Idempotent partition overwrite",d:"E",pr:1,
p:`Many batch pipelines write one partition per day and make reruns safe by replacing the whole partition. A table is a dict date → list of rows. Write <code>write_partition(table, date, rows)</code> returning a new table where the partition for <code>date</code> is replaced by a copy of <code>rows</code> (other partitions untouched; an empty list removes nothing but leaves an empty partition). Write <code>row_count(table)</code> and <code>backfill(table, dates, compute)</code>: write each date's partition from <code>compute(date)</code>, in the given order, and return the new table.`,
sig:"write_partition(table, date, rows) / row_count(table) / backfill(table, dates, compute)",st:R`def write_partition(table, date, rows):
    pass

def row_count(table):
    pass

def backfill(table, dates, compute):
    pass`,
cons:["Up to 10⁴ partitions"],
setup:R`T0 = {"2024-05-01": [{"v": 1}], "2024-05-02": [{"v": 2}, {"v": 3}]}
def daily(d):
    return [{"day": d, "v": int(d[-2:])}]`,
T:[["row_count(write_partition(T0, '2024-05-02', [{'v': 9}]))","2"],["row_count(write_partition(write_partition(T0, '2024-05-03', [{'v': 4}]), '2024-05-03', [{'v': 4}]))","4"],["row_count(T0)","3"],["sorted(backfill(T0, ['2024-05-02', '2024-05-03'], daily))","['2024-05-01', '2024-05-02', '2024-05-03']"],["backfill(T0, ['2024-05-02'], daily)['2024-05-02']","[{'day': '2024-05-02', 'v': 2}]"]],
h:["Copy the dict, then assign the partition."],
hz:["A job is idempotent when running it twice gives the same result as running it once. Appending rows on every run duplicates data when a run is retried; overwriting a whole date partition with freshly computed rows makes retries and backfills safe.","Make a shallow copy of the table so the input isn't changed, and set the date's entry to a copy of the new rows. Row count sums partition lengths. Backfill repeatedly applies the partition write with each date's computed rows.","<code>out = dict(table); out[date] = list(rows); return out</code>; <code>sum(len(v) for v in table.values())</code>; loop dates with <code>table = write_partition(table, d, compute(d))</code>."],
sol:R`def write_partition(table, date, rows):
    out = dict(table)
    out[date] = list(rows)
    return out

def row_count(table):
    return sum(len(v) for v in table.values())

def backfill(table, dates, compute):
    for d in dates:
        table = write_partition(table, d, compute(d))
    return table`,
why:`Writing the same partition twice leaves 4 rows, not 5: that's idempotency. Warehouses offer the same primitive as INSERT OVERWRITE PARTITION or MERGE, and orchestrators rely on it to retry and backfill safely.`,
w:["Append the day's rows on every run.","Replace the whole partition for the date; backfill by rewriting each date.",["copy the table","replace the date's partition","sum partition sizes","rewrite dates in order"],"Appending to the partition, so retries duplicate rows."]});

P({id:"ng74",tp:"ml",c:"data.etl",t:"Handle schema drift with a dead-letter queue",d:"H",pr:2,
p:`Upstream systems change their data without warning. Write <code>ingest(records, schema)</code> where <code>schema</code> maps column → <code>(type_name, required)</code> with types "int", "float", "str". For each record (a dict): a missing or None required column sends the record to the dead-letter list with reason "missing COL"; a value that can't be converted to the column's type sends it with "bad COL" (check columns in sorted order; first problem wins). Conversion rules: "int" accepts ints and strings of digits with an optional leading minus (not bools, not floats); "float" accepts ints, floats and numeric strings (not bools); "str" accepts anything and converts with str() (None stays None). Optional missing columns become None. Columns not in the schema are collected. Return <code>{"rows": [...clean dicts with exactly the schema columns...], "dead": [(index, reason)], "new_columns": sorted list of unknown column names seen in any record}</code>.`,
sig:"ingest(records, schema)",st:R`def ingest(records, schema):
    pass`,
cons:["Up to 10⁶ records","up to 200 columns"],
setup:R`SCHEMA = {"id": ("int", True), "amount": ("float", True), "note": ("str", False)}
RECS = [{"id": 1, "amount": 9.5}, {"id": "2", "amount": "3", "note": 7}, {"id": "x", "amount": 1}, {"amount": 2.0, "id": None}, {"id": 5, "amount": "1e2", "coupon": "SAVE"}, {"id": True, "amount": 1}]`,
T:[["ingest(RECS, SCHEMA)['rows']","[{'amount': 9.5, 'id': 1, 'note': None}, {'amount': 3.0, 'id': 2, 'note': '7'}, {'amount': 100.0, 'id': 5, 'note': None}]"],["ingest(RECS, SCHEMA)['dead']","[(2, 'bad id'), (3, 'missing id'), (5, 'bad id')]"],["ingest(RECS, SCHEMA)['new_columns']","['coupon']"],["ingest([], SCHEMA)","{'rows': [], 'dead': [], 'new_columns': []}"],["ingest([{'id': '-4', 'amount': 0}], SCHEMA)['rows']","[{'amount': 0.0, 'id': -4, 'note': None}]"]],
h:["Write one converter per type that raises ValueError; build clean rows in sorted column order."],
hz:["Schema drift (new columns, renamed fields, values of the wrong type) is one of the commonest causes of pipeline failures. Robust ingestion validates and coerces each record against the expected schema, routes bad records to a dead-letter queue with a reason (instead of crashing the whole batch or silently dropping data), and reports new columns so the schema can evolve deliberately.","For each record, walk the schema columns in sorted order: missing or None values fail required columns and become None for optional ones; present values go through the type's converter, and a failure marks the record as bad. Records with any problem go to the dead list with their index and first reason; others become clean dicts. Unknown keys from all records are collected into a set.","Converters: int → reject bool; accept int; accept str matching <code>re.fullmatch(r'-?\\d+', s)</code>; else raise. float → reject bool; accept int/float; for str try <code>float(s)</code>. str → <code>str(v)</code>. Loop with <code>for c in sorted(schema)</code>, <code>try: clean[c] = conv(v) except ValueError: reason = 'bad ' + c</code>."],
sol:R`import re

def _int(v):
    if isinstance(v, bool):
        raise ValueError
    if isinstance(v, int):
        return v
    if isinstance(v, str) and re.fullmatch(r"-?\d+", v.strip()):
        return int(v)
    raise ValueError

def _float(v):
    if isinstance(v, bool):
        raise ValueError
    if isinstance(v, (int, float)):
        return float(v)
    if isinstance(v, str):
        return float(v)
    raise ValueError

CONV = {"int": _int, "float": _float, "str": str}

def ingest(records, schema):
    rows, dead, extra = [], [], set()
    for i, rec in enumerate(records):
        extra |= set(rec) - set(schema)
        clean, reason = {}, None
        for c in sorted(schema):
            typ, required = schema[c]
            v = rec.get(c)
            if v is None:
                if required:
                    reason = "missing " + c
                    break
                clean[c] = None
                continue
            try:
                clean[c] = CONV[typ](v)
            except ValueError:
                reason = "bad " + c
                break
        if reason:
            dead.append((i, reason))
        else:
            rows.append(clean)
    return {"rows": rows, "dead": dead, "new_columns": sorted(extra)}`,
why:`One record with id "x" shouldn't stop 10 million good ones, and it shouldn't vanish either: the dead-letter list keeps it with a reason for someone to fix. Reporting the new "coupon" column lets the team decide whether to add it to the schema rather than discovering it months later.`,
w:["Crash the batch on the first bad record, or silently drop it.","Validate and coerce each record against the schema, send failures to a dead-letter list with a reason, and report unknown columns.",["columns in sorted order","missing required → dead; optional → None","type converters raise on bad values","collect unknown columns across records"],"Accepting True as an integer, because bool is a subclass of int in Python."]});

PX("ml61",{cons:["Up to 10⁶ source rows"],hz:[
"An incremental load processes only rows changed since the last run (tracked by a watermark), keeps each record's newest version, and upserts into the target. Counting inserts and updates gives a useful health metric.",
"Filter source rows with updated_at above the watermark; for each id keep the row with the greatest updated_at. Copy the target, then for each kept row count it as an update or insert depending on whether the id exists, and set it. The new watermark is the maximum of the old one and the kept rows' timestamps.",
"<code>if r['updated_at'] &gt; watermark and (id not in latest or newer)</code>; <code>out = dict(target)</code>; increment counters; <code>max([watermark] + [r['updated_at'] for r in latest.values()])</code>."]});
PX("za17",{cons:["Up to 10⁶ records"],hz:[
"An upsert merges a batch into a table by key, keeping the latest version of each record by timestamp; deletes arrive as tombstone records that remove the key if they are the newest version. Ties go to the batch, since it is the newer delivery.",
"Load the target records into a dict by key. For each batch record, replace the stored one if there is none or the batch timestamp is at least as large. Finally drop records marked deleted and return the rest sorted by key.",
"<code>latest = {r[key]: r for r in target}</code>; <code>if cur is None or r[ts] &gt;= cur[ts]: latest[r[key]] = r</code>; <code>[r for k, r in sorted(latest.items()) if not r.get('_deleted')]</code>."]});

// ---------- data.warehouse ----------
P({id:"xg49",tp:"ml",c:"data.warehouse",t:"Rows to columns (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Analytical warehouses store data by column. <code>to_columns(rows)</code> converts a list of row dicts (all with the same keys) into a dict column → list of values. <code>col_sum(cols, col)</code> sums one column. <code>values_read(cols, needed)</code> counts how many values a query touching only the <code>needed</code> columns reads from a column store, and <code>values_read_rows(rows)</code> how many a row store reads for the same query (every value of every row). Fill the blanks.`,
sig:"to_columns(rows) / col_sum(cols, col) / values_read(cols, needed) / values_read_rows(rows)",
st:R`def to_columns(rows):
    cols = {}
    for r in rows:
        for k, v in r.___():
            cols.setdefault(k, []).append(v)
    return cols

def col_sum(cols, col):
    return sum(cols[___])

def values_read(cols, needed):
    return sum(len(cols[c]) for c in ___)

def values_read_rows(rows):
    return sum(___(r) for r in rows)`,
setup:R`ROWS = [{"id": 1, "country": "FR", "amount": 10, "note": "x"}, {"id": 2, "country": "US", "amount": 5, "note": "y"}, {"id": 3, "country": "FR", "amount": 7, "note": "z"}]`,
T:[["to_columns(ROWS)['country']","['FR', 'US', 'FR']"],["col_sum(to_columns(ROWS), 'amount')","22"],["values_read(to_columns(ROWS), ['amount'])","3"],["values_read_rows(ROWS)","12"],["to_columns([])","{}"]],
h:["Iterate key–value pairs.","Index the column.","Count only needed columns; a row store reads every field."],
hz:["Row stores (OLTP databases) keep each row together, ideal for reading or writing one record. Column stores (warehouses, Parquet) keep each column together, so an analytical query that sums one column over millions of rows reads only that column, and similar values compress well.","Transposing walks each row's key–value pairs and appends values to per-column lists. Summing reads one column list. A column store reads the lengths of only the needed columns; a row store reads every field of every row.","Blanks, in order: <code>items</code>, <code>col</code>, <code>needed</code>, <code>len</code>."],
sol:R`def to_columns(rows):
    cols = {}
    for r in rows:
        for k, v in r.items():
            cols.setdefault(k, []).append(v)
    return cols

def col_sum(cols, col):
    return sum(cols[col])

def values_read(cols, needed):
    return sum(len(cols[c]) for c in needed)

def values_read_rows(rows):
    return sum(len(r) for r in rows)`,
why:`Summing one of four columns reads a quarter of the data in a column store; with 200-column tables the gap is enormous. That, plus compression and vectorised execution, is why warehouses scan billions of rows in seconds.`,
w:["Run analytics on the transactional database's row storage.","Transpose to columns; a query reads only the columns it needs.",["iterate r.items()","sum one column list","count needed columns only","row store reads every field"],"Counting all columns for the column store too."]});

P({id:"ng75",tp:"ml",c:"data.warehouse",t:"Column encodings and zone maps",d:"H",pr:2,
p:`Warehouses make scans cheap with compression and by skipping blocks. Write <code>dict_encode(values)</code> returning <code>(dictionary, codes)</code>: the dictionary lists distinct values in first-seen order and codes gives each value's index. Write <code>rle(values)</code> returning a list of <code>(value, run_length)</code> pairs for consecutive equal values. Write <code>zone_maps(values, block)</code>: split the column into blocks of <code>block</code> values and return each block's <code>(min, max)</code>. Write <code>scan(values, block, lo, hi)</code> for the query "count values between lo and hi inclusive" using zone maps: skip blocks whose range can't overlap [lo, hi]; return <code>(count, blocks_read, blocks_total)</code>.`,
sig:"dict_encode(values) / rle(values) / zone_maps(values, block) / scan(values, block, lo, hi)",st:R`def dict_encode(values):
    pass

def rle(values):
    pass

def zone_maps(values, block):
    pass

def scan(values, block, lo, hi):
    pass`,
cons:["Up to 10⁷ values","1 ≤ block"],
setup:R`COUNTRY = ["FR", "FR", "FR", "US", "US", "FR", "DE", "DE"]
DAYS = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8]`,
T:[["dict_encode(COUNTRY)","(['FR', 'US', 'DE'], [0, 0, 0, 1, 1, 0, 2, 2])"],["rle(COUNTRY)","[('FR', 3), ('US', 2), ('FR', 1), ('DE', 2)]"],["rle([])","[]"],["zone_maps(DAYS, 4)","[(1, 2), (3, 4), (5, 6), (7, 8)]"],["scan(DAYS, 4, 4, 5)","(4, 2, 4)"],["scan(DAYS, 4, 9, 20)","(0, 0, 4)"],["scan([5, 1, 9, 2, 8, 3], 2, 2, 3)","(2, 3, 3)"]],
h:["Blocks are slices values[i:i + block]; a block can be skipped when max < lo or min > hi."],
hz:["Columnar formats compress each column with encodings suited to its data: dictionary encoding replaces repeated strings with small integer codes, run-length encoding collapses repeats (great for sorted columns), and per-block minimum and maximum statistics (zone maps, Parquet row-group stats) let a query skip blocks that can't contain matching rows. Sorting or clustering data on common filter columns makes skipping far more effective.","For dictionary encoding, assign each new value the next code as you scan. For RLE, extend the last run when the value repeats, otherwise start a new run. Zone maps are min and max of each block slice. Scanning checks each block's range against the query range, counts matches only in blocks that might contain them, and counts the blocks actually read.","<code>idx.setdefault(v, len(idx))</code>; RLE with <code>if out and out[-1][0] == v</code>; <code>[(min(b), max(b)) for b in blocks]</code>; in scan, <code>if mx &lt; lo or mn &gt; hi: continue</code>, else read the block and count <code>lo &lt;= v &lt;= hi</code>."],
sol:R`def dict_encode(values):
    idx = {}
    codes = [idx.setdefault(v, len(idx)) for v in values]
    return (list(idx), codes)

def rle(values):
    out = []
    for v in values:
        if out and out[-1][0] == v:
            out[-1] = (v, out[-1][1] + 1)
        else:
            out.append((v, 1))
    return out

def _blocks(values, block):
    return [values[i:i + block] for i in range(0, len(values), block)]

def zone_maps(values, block):
    return [(min(b), max(b)) for b in _blocks(values, block)]

def scan(values, block, lo, hi):
    blocks = _blocks(values, block)
    count = read = 0
    for b in blocks:
        mn, mx = min(b), max(b)
        if mx < lo or mn > hi:
            continue
        read += 1
        count += sum(1 for v in b if lo <= v <= hi)
    return (count, read, len(blocks))`,
why:`On the sorted day column a query for days 4–5 reads 2 of 4 blocks, and a query for days beyond the data reads none. On the unsorted column every block's range is wide, so nothing can be skipped. That's why tables are partitioned and clustered by the columns queries filter on.`,
w:["Store and scan raw values for every query.","Dictionary and run-length encode columns; keep per-block min/max and skip blocks that can't match.",["first-seen dictionary codes","extend runs of equal values","min/max per block","skip when max < lo or min > hi"],"Skipping blocks using only the minimum, which misses blocks that overlap the range."]});

PX("ml62",{cons:["Up to 10⁶ dimension rows"],hz:[
"A type 2 slowly changing dimension keeps history: when an attribute changes, the current row is closed (valid_to set, current flag cleared) and a new current row starts. Facts can then be joined to the version valid at the time they happened.",
"Copy the rows. For each change, find the customer's current row. If the city is the same, nothing happens. If it differs, close the current row with today's date. If the customer is new or the city changed, add a new current row starting today. Return rows sorted by customer and start date.",
"<code>cur = next((r for r in rows if r['customer'] == customer and r['current']), None)</code>; <code>cur['valid_to'], cur['current'] = today, False</code>; append the new row; <code>sorted(rows, key=lambda r: (r['customer'], r['valid_from']))</code>."]});
PX("za18",{cons:["Up to 10⁶ files"],hz:[
"Partitioning a table by date lets the engine read only the files for the dates a query asks for (partition pruning), which can cut the data scanned by orders of magnitude. Filtering on the partition column is what makes it work.",
"Extract each file's date from the directory part of its path (after 'dt=') and keep the files whose date falls in the inclusive range; ISO date strings compare correctly as strings. The scanned sizes sum the pruned files and all files.",
"<code>f.split('/')[0][3:]</code> gives the date; <code>[f for f in files if start &lt;= date &lt;= end]</code>; <code>sum(sizes[f] for f in pruned), sum(sizes[f] for f in files)</code>."]});

// ---------- data.star ----------
P({id:"xg50",tp:"ml",c:"data.star",t:"Build a fact table with surrogate keys (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>surrogate_keys(values)</code> assigns keys 1, 2, 3 … to distinct values in first-seen order. <code>build_facts(orders, cust_keys, prod_keys)</code> turns order dicts (customer, product, qty, price) into fact tuples <code>(customer_key, product_key, qty, revenue)</code> with revenue = qty × price. <code>revenue_by(facts, pos)</code> sums revenue grouped by the key at tuple position <code>pos</code> (0 for customer, 1 for product), returned as a dict sorted by key. There are two bugs.`,
sig:"surrogate_keys(values) / build_facts(orders, cust_keys, prod_keys) / revenue_by(facts, pos)",
st:R`def surrogate_keys(values):
    keys = {}
    for v in values:
        if v not in keys:
            keys[v] = len(keys)
    return keys

def build_facts(orders, cust_keys, prod_keys):
    return [(cust_keys[o["customer"]], prod_keys[o["product"]], o["qty"], o["price"]) for o in orders]

def revenue_by(facts, pos):
    out = {}
    for f in facts:
        out[f[pos]] = out.get(f[pos], 0) + f[3]
    return dict(sorted(out.items()))`,
setup:R`ORDERS = [{"customer": "ann", "product": "tea", "qty": 2, "price": 3.5}, {"customer": "bob", "product": "cake", "qty": 1, "price": 4.0}, {"customer": "ann", "product": "cake", "qty": 3, "price": 4.0}]
CK = {"ann": 1, "bob": 2}
PK = {"tea": 1, "cake": 2}`,
T:[["surrogate_keys(['ann', 'bob', 'ann', 'cy'])","{'ann': 1, 'bob': 2, 'cy': 3}"],["build_facts(ORDERS, CK, PK)","[(1, 1, 2, 7.0), (2, 2, 1, 4.0), (1, 2, 3, 12.0)]"],["revenue_by(build_facts(ORDERS, CK, PK), 0)","{1: 19.0, 2: 4.0}"],["revenue_by(build_facts(ORDERS, CK, PK), 1)","{1: 7.0, 2: 16.0}"],["surrogate_keys([])","{}"]],
h:["Keys start at 1.","Revenue is quantity times price."],
hz:["A star schema keeps measurements in a fact table (one row per event at a declared grain) and descriptive context in dimension tables, joined by compact surrogate keys. Facts should store additive measures like revenue so they can be summed along any dimension.","The first key assigned is len(keys) = 0, so keys start at 0 instead of 1. The fact stores the unit price where the revenue (quantity times price) belongs, so grouped sums add prices instead of revenue.","Change <code>keys[v] = len(keys)</code> to <code>len(keys) + 1</code>, and the last tuple element <code>o[\"price\"]</code> to <code>o[\"qty\"] * o[\"price\"]</code>."],
sol:R`def surrogate_keys(values):
    keys = {}
    for v in values:
        if v not in keys:
            keys[v] = len(keys) + 1
    return keys

def build_facts(orders, cust_keys, prod_keys):
    return [(cust_keys[o["customer"]], prod_keys[o["product"]], o["qty"], o["qty"] * o["price"]) for o in orders]

def revenue_by(facts, pos):
    out = {}
    for f in facts:
        out[f[pos]] = out.get(f[pos], 0) + f[3]
    return dict(sorted(out.items()))`,
why:`Storing unit price as if it were a measure is a classic modelling mistake: summing prices is meaningless. Additive measures (revenue, quantity) go in the fact; non-additive ones (prices, ratios) are computed from them at query time.`,
w:["Store denormalised order rows and sum whatever column looks right.","Assign surrogate keys from 1, store additive revenue in the fact, and aggregate by any key.",["keys from len + 1","revenue = qty × price","group by tuple position","sorted output"],"Summing unit prices instead of revenue."]});

P({id:"ng76",tp:"ml",c:"data.star",t:"Generate a date dimension",d:"E",pr:1,
p:`Every warehouse has a date dimension so queries can group by weekday, month or quarter without date maths. Write <code>date_dim(start, days)</code> returning a list of dicts for <code>days</code> consecutive dates starting at the ISO date <code>start</code>, each with "key" (an int YYYYMMDD), "date" (ISO string), "weekday" (full English name, e.g. "Monday"), "month" (1–12), "quarter" (1–4) and "is_weekend" (Saturday or Sunday). Write <code>by_quarter(dim)</code>: a dict quarter → number of dates, sorted by quarter.`,
sig:"date_dim(start, days) / by_quarter(dim)",st:R`def date_dim(start, days):
    pass

def by_quarter(dim):
    pass`,
cons:["0 ≤ days ≤ 100,000"],
T:[["date_dim('2024-03-29', 2)","[{'key': 20240329, 'date': '2024-03-29', 'weekday': 'Friday', 'month': 3, 'quarter': 1, 'is_weekend': False}, {'key': 20240330, 'date': '2024-03-30', 'weekday': 'Saturday', 'month': 3, 'quarter': 1, 'is_weekend': True}]"],["[d['key'] for d in date_dim('2023-12-31', 2)]","[20231231, 20240101]"],["sum(d['is_weekend'] for d in date_dim('2024-01-01', 14))","4"],["by_quarter(date_dim('2024-01-01', 366))","{1: 91, 2: 91, 3: 92, 4: 92}"],["date_dim('2024-01-01', 0)","[]"]],
h:["datetime.date.fromisoformat, timedelta(days=i), and a list of weekday names indexed by weekday()."],
hz:["A date dimension precomputes calendar attributes (weekday, month, quarter, holidays, fiscal periods) for every date, keyed by an integer like 20240315. Facts store the key, and reports join to the dimension instead of repeating date logic in every query.","Parse the start date, then for each offset add that many days. Build the key from year, month and day, find the weekday name from a fixed list (Monday is 0), compute the quarter from the month, and mark Saturdays and Sundays. Counting by quarter is a simple tally.","<code>d = date.fromisoformat(start) + timedelta(days=i)</code>; <code>key = d.year * 10000 + d.month * 100 + d.day</code>; <code>quarter = (d.month - 1) // 3 + 1</code>; <code>is_weekend = d.weekday() &gt;= 5</code>; tally then <code>dict(sorted(...))</code>."],
sol:R`from datetime import date, timedelta

NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]

def date_dim(start, days):
    s = date.fromisoformat(start)
    out = []
    for i in range(days):
        d = s + timedelta(days=i)
        out.append({"key": d.year * 10000 + d.month * 100 + d.day, "date": d.isoformat(),
                    "weekday": NAMES[d.weekday()], "month": d.month,
                    "quarter": (d.month - 1) // 3 + 1, "is_weekend": d.weekday() >= 5})
    return out

def by_quarter(dim):
    c = {}
    for d in dim:
        c[d["quarter"]] = c.get(d["quarter"], 0) + 1
    return dict(sorted(c.items()))`,
why:`Using a fixed list of weekday names (rather than locale-dependent formatting) keeps the output identical on every machine. Integer YYYYMMDD keys sort chronologically and make partition-friendly join keys.`,
w:["Compute weekdays and quarters inside every report query.","Generate one row per date with key, weekday, month, quarter and weekend flag.",["fromisoformat + timedelta","key = YYYYMMDD integer","quarter = (month − 1) // 3 + 1","weekday() ≥ 5 is a weekend"],"Using strftime('%A'), which depends on the system locale."]});

P({id:"ng77",tp:"ml",c:"data.star",t:"Point-in-time join to a type 2 dimension",d:"H",pr:2,
p:`With a type 2 dimension, a fact must join to the version of the dimension row that was valid when the fact happened, not to today's version. Dimension rows are dicts with "sk" (surrogate key), "customer", "city", "valid_from" and "valid_to" (exclusive; None means still current). Facts are dicts with "customer", "day" and "amount". Write <code>version_at(dim, customer, day)</code> returning the dimension row valid on that day (valid_from ≤ day and (valid_to is None or day &lt; valid_to)), or <code>None</code>. Write <code>attach(facts, dim)</code>: return new fact dicts with "sk" and "city" added from the matching version (both None if no version matches). Write <code>revenue_by_city(facts, dim, as_of=None)</code>: total amount per city (sorted by city), where cities come from the version valid at each fact's day, or, if <code>as_of</code> is given, from the version valid on that day for every fact (facts whose customer has no version then are grouped under None, listed last).`,
sig:"version_at(dim, customer, day) / attach(facts, dim) / revenue_by_city(facts, dim, as_of=None)",st:R`def version_at(dim, customer, day):
    pass

def attach(facts, dim):
    pass

def revenue_by_city(facts, dim, as_of=None):
    pass`,
cons:["Up to 10⁶ facts and 10⁵ dimension rows"],
setup:R`DIM = [{"sk": 1, "customer": "ann", "city": "Paris", "valid_from": 1, "valid_to": 10},
       {"sk": 2, "customer": "ann", "city": "Rome", "valid_from": 10, "valid_to": None},
       {"sk": 3, "customer": "bob", "city": "Oslo", "valid_from": 5, "valid_to": None}]
FACTS = [{"customer": "ann", "day": 3, "amount": 100}, {"customer": "ann", "day": 10, "amount": 40}, {"customer": "bob", "day": 2, "amount": 7}, {"customer": "bob", "day": 6, "amount": 20}]`,
T:[["version_at(DIM, 'ann', 9)['city']","'Paris'"],["version_at(DIM, 'ann', 10)['city']","'Rome'"],["version_at(DIM, 'bob', 2)","None"],["[(f['sk'], f['city']) for f in attach(FACTS, DIM)]","[(1, 'Paris'), (2, 'Rome'), (None, None), (3, 'Oslo')]"],["revenue_by_city(FACTS, DIM)","{'Oslo': 20, 'Paris': 100, 'Rome': 40, None: 7}"],["revenue_by_city(FACTS, DIM, as_of=20)","{'Oslo': 27, 'Rome': 140}"]],
h:["valid_to is exclusive; sort keys so None goes last: (city is None, city)."],
hz:["Type 2 dimensions preserve history so reports can answer 'as it was' questions (revenue by the city the customer lived in at the time) and 'as it is' questions (revenue by each customer's current city). Getting the point-in-time join right, with an exclusive end date so each day matches exactly one version, is the crux.","Find a customer's version by checking each of their rows' validity interval for the day. Attaching copies each fact and adds the matched version's key and city (or None). For revenue, choose the lookup day per fact (its own day, or the as-of day), find the city, and sum amounts per city, ordering real cities alphabetically with None at the end.","<code>next((r for r in dim if r['customer'] == c and r['valid_from'] &lt;= day and (r['valid_to'] is None or day &lt; r['valid_to'])), None)</code>; <code>{**f, 'sk': v['sk'] if v else None, 'city': ...}</code>; <code>dict(sorted(tot.items(), key=lambda kv: (kv[0] is None, kv[0] or '')))</code>."],
sol:R`def version_at(dim, customer, day):
    return next((r for r in dim if r["customer"] == customer and r["valid_from"] <= day
                 and (r["valid_to"] is None or day < r["valid_to"])), None)

def attach(facts, dim):
    out = []
    for f in facts:
        v = version_at(dim, f["customer"], f["day"])
        out.append({**f, "sk": v["sk"] if v else None, "city": v["city"] if v else None})
    return out

def revenue_by_city(facts, dim, as_of=None):
    tot = {}
    for f in facts:
        v = version_at(dim, f["customer"], f["day"] if as_of is None else as_of)
        city = v["city"] if v else None
        tot[city] = tot.get(city, 0) + f["amount"]
    return dict(sorted(tot.items(), key=lambda kv: (kv[0] is None, kv[0] or "")))`,
why:`Ann's day-3 purchase counts for Paris historically but for Rome "as of today"; Bob's day-2 purchase predates his first dimension version, a late-arriving dimension problem that real pipelines handle with placeholder "unknown" rows. In practice facts store the surrogate key at load time, which makes the historical join a plain equality join.`,
w:["Join every fact to the customer's current row.","Find the dimension version whose [valid_from, valid_to) interval contains the fact's day (or the as-of day).",["exclusive valid_to","None when no version matches","as_of overrides each fact's day","None city sorted last"],"Using an inclusive end date, so the change day matches two versions."]});

PX("ml63",{cons:["Up to 10⁶ rows"],hz:[
"Normalising flat data into a star schema separates descriptive attributes (customers, products) into dimension tables with surrogate keys and keeps the measurements in a fact table that references them. Each dimension row is created once, the first time its natural key appears.",
"Walk the rows. Give each new customer and product the next surrogate key (starting at 1) and record its attributes. Append a fact tuple with the date, the two keys, the quantity and the revenue (quantity times price).",
"<code>if r['customer'] not in cust: cust[r['customer']] = {'key': len(cust) + 1, 'country': r['country']}</code>; same for products; <code>facts.append((r['date'], ck, pk, r['qty'], r['qty'] * r['price']))</code>."]});
PX("za19",{cons:["Up to 10⁶ facts"],hz:[
"Querying a star schema means joining the fact table to the dimensions you want to group by and aggregating the measures: here, revenue by month (from the date dimension) and category (from the product dimension).",
"For each fact, look up its month and category through the two dimension dicts, and add quantity times price to that (month, category) total. Return the totals as sorted tuples with revenue rounded.",
"<code>k = (dim_date[d]['month'], dim_product[p]['category'])</code>; <code>out[k] = out.get(k, 0) + qty * price</code>; <code>sorted((m, c, round(v, 2)) for (m, c), v in out.items())</code>."]});
}
