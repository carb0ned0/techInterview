// Data engineering and analytics, part 2: exercises, new ladder problems and constraints for Parquet, Spark, stream
// processing, orchestration, product metrics and data quality. The hints are in content/hints/.
{
// ---------- data.parquet ----------
P({id:"xg51",tp:"ml",c:"data.parquet",t:"Row groups, statistics and pushdown (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A tiny Parquet-like writer and reader. <code>write(rows, group_size)</code> splits rows into row groups and stores each group column by column, with the (min, max) of every column. <code>read(file, columns, col, lo, hi)</code> returns the requested columns (as tuples) of rows whose <code>col</code> is between lo and hi inclusive, skipping row groups whose statistics rule them out (predicate pushdown) and reading only the requested and filter columns (projection pushdown). It also returns how many groups were read. Fill the blanks.`,
sig:"write(rows, group_size) / read(file, columns, col, lo, hi)",
st:R`def write(rows, group_size):
    groups = []
    for i in range(0, len(rows), group_size):
        part = rows[i:i + ___]
        cols = {k: [r[k] for r in part] for k in part[0]}
        stats = {k: (min(v), ___(v)) for k, v in cols.items()}
        groups.append({"cols": cols, "stats": stats})
    return groups

def read(file, columns, col, lo, hi):
    out, read_groups = [], 0
    for g in file:
        mn, mx = g["stats"][col]
        if mx < lo or mn ___ hi:
            continue
        read_groups += 1
        keys = g["cols"][col]
        for i, v in enumerate(keys):
            if lo <= v <= hi:
                out.append(tuple(g["cols"][c][___] for c in columns))
    return out, read_groups`,
setup:R`ROWS = [{"day": d, "country": c, "amount": a} for d, c, a in [(1, "FR", 5), (1, "US", 7), (2, "FR", 2), (2, "DE", 9), (3, "US", 4), (3, "FR", 8)]]`,
T:[["len(write(ROWS, 2))","3"],["write(ROWS, 2)[1]['stats']['amount']","(2, 9)"],["read(write(ROWS, 2), ['country', 'amount'], 'day', 2, 2)","([('FR', 2), ('DE', 9)], 1)"],["read(write(ROWS, 2), ['amount'], 'day', 3, 9)","([(4,), (8,)], 1)"],["read(write(ROWS, 4), ['country'], 'amount', 100, 200)","([], 0)"]],
h:["A group holds group_size rows.","Statistics need the maximum too.","Skip when the group's minimum is above hi; index by the row position i."],
sol:R`def write(rows, group_size):
    groups = []
    for i in range(0, len(rows), group_size):
        part = rows[i:i + group_size]
        cols = {k: [r[k] for r in part] for k in part[0]}
        stats = {k: (min(v), max(v)) for k, v in cols.items()}
        groups.append({"cols": cols, "stats": stats})
    return groups

def read(file, columns, col, lo, hi):
    out, read_groups = [], 0
    for g in file:
        mn, mx = g["stats"][col]
        if mx < lo or mn > hi:
            continue
        read_groups += 1
        keys = g["cols"][col]
        for i, v in enumerate(keys):
            if lo <= v <= hi:
                out.append(tuple(g["cols"][c][i] for c in columns))
    return out, read_groups`,
why:`The data is sorted by day, so a filter on day reads one row group out of three. Sorting (or clustering) files by the columns you filter on is what makes Parquet statistics effective; on unsorted data every group's range is wide and nothing gets skipped.`,
w:["Read the whole file and filter in Python.","Store columns per row group with min/max; skip groups that can't match and read only needed columns.",["slice rows by group_size","min and max per column","skip if max < lo or min > hi","pick column values at position i"],"Skipping a group when only one of its bounds is outside the range, which drops overlapping groups."]});

P({id:"ng78",tp:"ml",c:"data.parquet",t:"Plan a small-file compaction",d:"E",pr:1,
p:`Streaming jobs and frequent appends leave thousands of tiny Parquet files, and every file adds metadata and open-file overhead to every query. Write <code>compact(sizes_mb, target_mb)</code>: go through the files in the given order and pack them greedily into output files: add a file to the current output if the total stays ≤ target_mb, otherwise start a new output (a single file bigger than the target becomes its own output). Return the list of output sizes. Write <code>small_files(sizes_mb, threshold_mb)</code>: how many files are below the threshold. Write <code>overhead_ms(n_files, per_file_ms=5)</code>: total file-opening overhead.`,
sig:"compact(sizes_mb, target_mb) / small_files(sizes_mb, threshold_mb) / overhead_ms(n_files, per_file_ms=5)",st:R`def compact(sizes_mb, target_mb):
    pass

def small_files(sizes_mb, threshold_mb):
    pass

def overhead_ms(n_files, per_file_ms=5):
    pass`,
cons:["Up to 10⁶ files","sizes are positive"],
setup:R`FILES = [10, 20, 30, 300, 40, 50, 60, 5]`,
T:[["compact(FILES, 128)","[60, 300, 90, 65]"],["compact([], 128)","[]"],["compact([200], 128)","[200]"],["small_files(FILES, 64)","7"],["overhead_ms(len(FILES)) - overhead_ms(len(compact(FILES, 128)))","20"],["overhead_ms(10000)","50000"]],
h:["Keep a running total for the current output; start a new one when the next file would overflow."],
sol:R`def compact(sizes_mb, target_mb):
    out = []
    for s in sizes_mb:
        if out and out[-1] + s <= target_mb:
            out[-1] += s
        else:
            out.append(s)
    return out

def small_files(sizes_mb, threshold_mb):
    return sum(1 for s in sizes_mb if s < threshold_mb)

def overhead_ms(n_files, per_file_ms=5):
    return n_files * per_file_ms`,
why:`Eight files become four, halving per-query overhead; at real scale (millions of small files) compaction often turns minute-long queries into seconds. Production compaction also sorts or clusters the rewritten data so statistics prune better.`,
w:["Let small files accumulate forever.","Greedily pack files into outputs up to a target size.",["running total of the current output","new output when the next file overflows","oversized files stand alone","count files below the threshold"],"Merging a file into an output that would exceed the target."]});

P({id:"ng79",tp:"ml",c:"data.parquet",t:"Null-aware statistics and pushdown",d:"H",pr:2,
p:`Real columns contain nulls, which Parquet statistics track separately. Write <code>stats(values)</code> returning <code>{"min", "max", "nulls"}</code> computed over non-None values (min and max are None when every value is None). Write <code>may_match(st, op, value)</code> for ops "=", "<", ">", "is_null" and "not_null" (value ignored for the null ops): False only when the statistics prove no row can match (comparisons never match nulls). Write <code>scan(groups, col, op, value)</code> where each group is a dict column → list of values (all lists in a group have the same length): return <code>(matching_row_count, groups_read, groups_total)</code>, reading a group only if <code>may_match</code> allows it.`,
sig:"stats(values) / may_match(st, op, value) / scan(groups, col, op, value)",st:R`def stats(values):
    pass

def may_match(st, op, value):
    pass

def scan(groups, col, op, value):
    pass`,
cons:["Up to 10⁴ row groups of up to 10⁶ rows"],
setup:R`G = [{"price": [5, 9, None, 7]}, {"price": [None, None, None, None]}, {"price": [20, 25, 30, 22]}, {"price": [8, None, 15, 12]}]`,
T:[["[stats(g['price']) for g in G[:2]]","[{'min': 5, 'max': 9, 'nulls': 1}, {'min': None, 'max': None, 'nulls': 4}]"],["may_match(stats(G[2]['price']), '<', 20)","False"],["scan(G, 'price', '>', 10)","(6, 2, 4)"],["scan(G, 'price', 'is_null', None)","(6, 3, 4)"],["scan(G, 'price', 'not_null', None)","(10, 3, 4)"],["scan(G, 'price', '=', 9)","(1, 2, 4)"]],
h:["Compute stats per group; an all-null group has min None and can match only 'is_null'."],
sol:R`def stats(values):
    present = [v for v in values if v is not None]
    return {"min": min(present) if present else None, "max": max(present) if present else None,
            "nulls": len(values) - len(present)}

def may_match(st, op, value):
    if op == "is_null":
        return st["nulls"] > 0
    if op == "not_null":
        return st["min"] is not None
    if st["min"] is None:
        return False
    if op == "=":
        return st["min"] <= value <= st["max"]
    if op == "<":
        return st["min"] < value
    return st["max"] > value

def _row(v, op, value):
    if op == "is_null":
        return v is None
    if op == "not_null":
        return v is not None
    if v is None:
        return False
    return v == value if op == "=" else v < value if op == "<" else v > value

def scan(groups, col, op, value):
    count = read = 0
    for g in groups:
        if not may_match(stats(g[col]), op, value):
            continue
        read += 1
        count += sum(1 for v in g[col] if _row(v, op, value))
    return (count, read, len(groups))`,
why:`Forgetting nulls is a classic pushdown bug: an all-null group has no meaningful min or max, and treating None as a value either crashes or skips groups that IS NULL needs. Engines are careful here because a wrong skip silently returns wrong results, which is worse than a slow query.`,
w:["Compare None like a number, or skip null handling altogether.","Keep min/max over non-null values plus a null count; reason about each operator, including IS NULL and IS NOT NULL.",["stats over present values","null ops use the null count and min","comparisons can't match all-null groups","rows: comparisons never match None"],"Skipping a group for IS NULL because its min/max don't include None."]});

PX("ml64",{cons:["Up to 10⁷ values"]});
PX("za20",{cons:["Up to 10⁵ row groups"]});

// ---------- data.spark ----------
P({id:"xg52",tp:"ml",c:"data.spark",t:"Partition, shuffle and reduce (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`A miniature of how Spark aggregates by key. <code>partition_of(key, n)</code> picks a reducer deterministically from the sum of the key's character codes. <code>map_side_combine(part)</code> pre-aggregates one input partition of <code>(key, value)</code> pairs into a dict (Spark's combiner, which shrinks the shuffle). <code>shuffle(parts, n)</code> sends every combined pair to its reducer and returns a list of n dicts with summed values. <code>reduce_by_key(parts, n)</code> merges the reducers' dicts into one dict sorted by key. There are two bugs.`,
sig:"partition_of(key, n) / map_side_combine(part) / shuffle(parts, n) / reduce_by_key(parts, n)",
st:R`def partition_of(key, n):
    return sum(ord(c) for c in key) % n

def map_side_combine(part):
    out = {}
    for k, v in part:
        out[k] = v
    return out

def shuffle(parts, n):
    reducers = [{} for _ in range(n)]
    for part in parts:
        for k, v in map_side_combine(part).items():
            r = reducers[partition_of(k, len(parts))]
            r[k] = r.get(k, 0) + v
    return reducers

def reduce_by_key(parts, n):
    merged = {}
    for r in shuffle(parts, n):
        merged.update(r)
    return dict(sorted(merged.items()))`,
setup:R`PARTS = [[("a", 1), ("b", 2), ("a", 3)], [("b", 4), ("c", 5)], [("a", 6), ("c", 1), ("c", 1)]]`,
T:[["map_side_combine(PARTS[0])","{'a': 4, 'b': 2}"],["reduce_by_key(PARTS, 2)","{'a': 10, 'b': 6, 'c': 7}"],["reduce_by_key(PARTS, 5)","{'a': 10, 'b': 6, 'c': 7}"],["[sorted(r) for r in shuffle(PARTS, 2)]","[['b'], ['a', 'c']]"],["reduce_by_key([], 3)","{}"]],
h:["The combiner must add, not overwrite.","Route by the number of reducers."],
sol:R`def partition_of(key, n):
    return sum(ord(c) for c in key) % n

def map_side_combine(part):
    out = {}
    for k, v in part:
        out[k] = out.get(k, 0) + v
    return out

def shuffle(parts, n):
    reducers = [{} for _ in range(n)]
    for part in parts:
        for k, v in map_side_combine(part).items():
            r = reducers[partition_of(k, n)]
            r[k] = r.get(k, 0) + v
    return reducers

def reduce_by_key(parts, n):
    merged = {}
    for r in shuffle(parts, n):
        merged.update(r)
    return dict(sorted(merged.items()))`,
why:`Because each key lands on exactly one reducer, merging reducer outputs never collides. The combiner is why reduceByKey (and DataFrame aggregations) shuffle far less data than groupByKey, which ships every raw value across the network.`,
w:["Send every raw record across the network to be summed.","Pre-aggregate per partition, route each key to one reducer by hash mod n, then sum.",["combiner adds values","route with partition_of(k, n)","sum partials at the reducer","merge sorted results"],"Using the number of input partitions as the modulus."]});

P({id:"ng80",tp:"ml",c:"data.spark",t:"Split a job into stages",d:"M",pr:1,
p:`Spark builds a lazy plan and cuts it into stages at shuffle boundaries. Operations are strings: narrow ones ("read", "filter", "select", "map", "withColumn") stay in the current stage; wide ones ("groupBy", "join", "distinct", "orderBy", "repartition") need a shuffle, so the wide operation starts a new stage. A join written as "join:small" is a broadcast join and is narrow. Actions ("count", "collect", "write", "show") end a job: write <code>stages(ops)</code> returning a list of jobs, each a list of stages (lists of operation names, the action included in the last stage); transformations after the last action are ignored (lazy, never run). Write <code>shuffles(ops)</code>: total shuffles across all jobs, counting the whole plan again for each action (no caching).`,
sig:"stages(ops) / shuffles(ops)",st:R`def stages(ops):
    pass

def shuffles(ops):
    pass`,
cons:["Up to 10⁴ operations"],
setup:R`PLAN = ["read", "filter", "groupBy", "map", "join:small", "orderBy", "write"]
TWO = ["read", "distinct", "count", "filter", "show", "select"]`,
T:[["stages(PLAN)","[[['read', 'filter'], ['groupBy', 'map', 'join:small'], ['orderBy', 'write']]]"],["stages(TWO)","[[['read'], ['distinct', 'count']], [['read'], ['distinct', 'filter', 'show']]]"],["shuffles(PLAN)","2"],["shuffles(TWO)","2"],["stages(['read', 'filter'])","[]"],["stages(['read', 'join', 'count'])","[[['read'], ['join', 'count']]]"]],
h:["Keep the transformations since the start; on each action, split that prefix (plus the action) at wide operations."],
sol:R`WIDE = {"groupBy", "join", "distinct", "orderBy", "repartition"}
ACTIONS = {"count", "collect", "write", "show"}

def _split(lineage):
    cur = [[]]
    for op in lineage:
        if op in WIDE and cur[-1]:
            cur.append([])
        cur[-1].append(op)
    return cur

def stages(ops):
    jobs, lineage = [], []
    for op in ops:
        if op in ACTIONS:
            jobs.append(_split(lineage + [op]))
        else:
            lineage.append(op)
    return jobs

def shuffles(ops):
    total, lineage = 0, []
    for op in ops:
        if op in ACTIONS:
            total += sum(1 for o in lineage if o in WIDE)
        else:
            lineage.append(op)
    return total`,
why:`The broadcast join stays inside the groupBy's stage, saving a shuffle. In the second plan, the second action recomputes the distinct from scratch, so cache() or persist() a DataFrame that several actions reuse. The Spark UI shows exactly these jobs and stages.`,
w:["Assume each line of code runs when it's written.","Record transformations lazily; at each action, cut the lineage into stages at wide operations.",["narrow ops pipeline in one stage","wide op starts a new stage","broadcast join is narrow","each action recomputes the lineage"],"Forgetting that transformations after the last action never run."]});

P({id:"ng81",tp:"ml",c:"data.spark",t:"Broadcast or shuffle join? Estimate the cost",d:"H",pr:2,
p:`Join strategy is the biggest lever in Spark performance. Write <code>choose(left_mb, right_mb, threshold_mb=10)</code>: "broadcast" if the smaller side is ≤ threshold, otherwise "shuffle". Write <code>network_mb(left_mb, right_mb, executors, threshold_mb=10)</code>: a broadcast join sends the small side to every executor (small × executors); a shuffle join moves both sides across the network ((left + right) × (executors − 1) / executors, since a fraction stays local); round to 1. Write <code>join_partitions(left, right, n)</code>: an actual shuffle hash join of lists of <code>(key, value)</code> pairs: route both sides with <code>sum(map(ord, key)) % n</code>, join within each partition, and return <code>(sorted list of (key, left_value, right_value), list of per-partition output row counts)</code>.`,
sig:"choose(left_mb, right_mb, threshold_mb=10) / network_mb(left_mb, right_mb, executors, threshold_mb=10) / join_partitions(left, right, n)",st:R`def choose(left_mb, right_mb, threshold_mb=10):
    pass

def network_mb(left_mb, right_mb, executors, threshold_mb=10):
    pass

def join_partitions(left, right, n):
    pass`,
cons:["1 ≤ executors ≤ 10⁴","up to 10⁶ rows per side"],
setup:R`L = [("fr", 1), ("us", 2), ("fr", 3), ("de", 4)]
Rt = [("fr", "France"), ("us", "USA"), ("jp", "Japan")]`,
T:[["choose(50000, 8)","'broadcast'"],["choose(50000, 900)","'shuffle'"],["network_mb(50000, 8, 100)","800"],["network_mb(50000, 900, 100)","50391.0"],["join_partitions(L, Rt, 3)","([('fr', 1, 'France'), ('fr', 3, 'France'), ('us', 2, 'USA')], [2, 1, 0])"],["join_partitions([], Rt, 2)","([], [0, 0])"]],
h:["Group each side by partition, then within a partition index the right side by key."],
sol:R`def choose(left_mb, right_mb, threshold_mb=10):
    return "broadcast" if min(left_mb, right_mb) <= threshold_mb else "shuffle"

def network_mb(left_mb, right_mb, executors, threshold_mb=10):
    if choose(left_mb, right_mb, threshold_mb) == "broadcast":
        return min(left_mb, right_mb) * executors
    return round((left_mb + right_mb) * (executors - 1) / executors, 1)

def _p(key, n):
    return sum(map(ord, key)) % n

def join_partitions(left, right, n):
    lp = [[] for _ in range(n)]
    rp = [[] for _ in range(n)]
    for k, v in left:
        lp[_p(k, n)].append((k, v))
    for k, v in right:
        rp[_p(k, n)].append((k, v))
    rows, counts = [], []
    for i in range(n):
        idx = {}
        for k, v in rp[i]:
            idx.setdefault(k, []).append(v)
        out = [(k, lv, rv) for k, lv in lp[i] for rv in idx.get(k, [])]
        counts.append(len(out))
        rows += out
    return sorted(rows), counts`,
why:`Broadcasting an 8 MB table to 100 executors moves 800 MB; shuffling a 50 GB table moves about 50 GB. Per-partition counts reveal skew: if one key dominates, one partition produces most of the rows and one task runs far longer, which is when salting or adaptive skew-join handling helps.`,
w:["Always shuffle both sides of every join.","Broadcast when one side is small; otherwise shuffle both sides by key hash and join within partitions.",["smaller side vs threshold","broadcast cost = small × executors","shuffle cost ≈ both sides × (e−1)/e","per-partition hash join and counts"],"Broadcasting a table that is too large, which can run executors out of memory."]});

PX("ml65",{cons:["Up to 10⁶ keys","1 ≤ n ≤ 10⁴"]});
PX("za21",{cons:["sizes are positive"]});

// ---------- data.streaming ----------
P({id:"xg53",tp:"ml",c:"data.streaming",t:"Tumbling windows by event time (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Events are <code>(event_time, user)</code> pairs that may arrive out of order. <code>window_start(t, size)</code> returns the start of the tumbling window containing t. <code>count_by_window(events, size)</code> returns a dict window start → number of events (sorted by start), using event time, not arrival order. <code>dedupe(events)</code> drops exact duplicate events (redelivered by an at-least-once source), keeping first occurrences in order. Fill the blanks.`,
sig:"window_start(t, size) / count_by_window(events, size) / dedupe(events)",
st:R`def window_start(t, size):
    return t ___ size * size

def count_by_window(events, size):
    counts = {}
    for t, user in events:
        w = window_start(___, size)
        counts[w] = counts.get(w, 0) + 1
    return dict(___(counts.items()))

def dedupe(events):
    seen, out = set(), []
    for e in events:
        if e ___ seen:
            seen.add(e)
            out.append(e)
    return out`,
setup:R`EV = [(3, "a"), (12, "b"), (7, "c"), (12, "b"), (25, "a"), (9, "d")]`,
T:[["window_start(17, 10)","10"],["window_start(10, 10)","10"],["count_by_window(EV, 10)","{0: 3, 10: 2, 20: 1}"],["count_by_window(dedupe(EV), 10)","{0: 3, 10: 1, 20: 1}"],["dedupe(EV)","[(3, 'a'), (12, 'b'), (7, 'c'), (25, 'a'), (9, 'd')]"]],
h:["Integer division floors to the window.","Use the event's own time.","Sort windows; keep events not yet seen."],
sol:R`def window_start(t, size):
    return t // size * size

def count_by_window(events, size):
    counts = {}
    for t, user in events:
        w = window_start(t, size)
        counts[w] = counts.get(w, 0) + 1
    return dict(sorted(counts.items()))

def dedupe(events):
    seen, out = set(), []
    for e in events:
        if e not in seen:
            seen.add(e)
            out.append(e)
    return out`,
why:`The event at time 9 arrives last but still counts in window 0, which processing-time windows would get wrong. The redelivered (12, "b") would inflate window 10 without deduplication; real systems deduplicate by a unique event id within a bounded time range so the "seen" state doesn't grow forever.`,
w:["Count events in the window of their arrival.","Assign each event to the window of its event time; drop redelivered duplicates.",["t // size * size","use event time","sorted windows","keep first occurrences"],"Using processing (arrival) time, so late events land in the wrong window."]});

P({id:"ng82",tp:"ml",c:"data.streaming",t:"Exactly-once counts from at-least-once delivery",d:"E",pr:1,
p:`A consumer reads messages <code>(offset, event_id, amount)</code> from a partition. After a crash it restarts from the last committed offset, so some messages are delivered again. Write <code>process(messages, committed=-1)</code>: skip messages with offset ≤ committed, and skip any event_id already processed (in this call); return <code>(total_amount, last_offset_processed, processed_ids_count)</code> where last_offset_processed is the highest offset seen beyond committed (or committed if none). Write <code>run_with_crash(messages, crash_after)</code>: process the first <code>crash_after</code> messages but "crash" before committing, then restart from the old commit (−1) and process all messages again with a fresh deduplication state; return the total from the second run alone, which must be correct.`,
sig:"process(messages, committed=-1) / run_with_crash(messages, crash_after)",st:R`def process(messages, committed=-1):
    pass

def run_with_crash(messages, crash_after):
    pass`,
cons:["Up to 10⁶ messages"],
setup:R`MSGS = [(0, "e1", 10), (1, "e2", 5), (2, "e2", 5), (3, "e3", 7), (4, "e4", 1)]`,
T:[["process(MSGS)","(23, 4, 4)"],["process(MSGS, committed=2)","(8, 4, 2)"],["process([], committed=7)","(0, 7, 0)"],["run_with_crash(MSGS, 3)","23"],["process(MSGS[:2] + MSGS)","(23, 4, 4)"]],
h:["Track processed event ids in a set; the last offset is the max offset processed."],
sol:R`def process(messages, committed=-1):
    seen, total, last = set(), 0, committed
    for off, eid, amt in messages:
        if off <= committed:
            continue
        last = max(last, off)
        if eid not in seen:
            seen.add(eid)
            total += amt
    return (total, last, len(seen))

def run_with_crash(messages, crash_after):
    process(messages[:crash_after])
    return process(messages, committed=-1)[0]`,
why:`Event e2 was produced twice (a producer retry), and a crash replays several messages, yet the total stays 23. Flink and Kafka Streams achieve the same end-to-end by checkpointing state and offsets together and using transactional or idempotent sinks.`,
w:["Trust that every message arrives exactly once.","Resume from the committed offset and deduplicate by event id so replays have no effect.",["skip offsets ≤ committed","track the last offset","add amounts only for new event ids","restart recomputes from the commit"],"Deduplicating by offset only, which misses duplicates produced at different offsets."]});

P({id:"ng83",tp:"ml",c:"data.streaming",t:"Session windows with a watermark",d:"H",pr:2,
p:`Session windows group a key's events separated by less than <code>gap</code> seconds of inactivity. Write <code>sessions(events, gap, lateness)</code> for events <code>(t, key)</code> in arrival order. Keep open sessions per key as [start, end, count] (end = last event time). For each event: let the watermark be (max event time seen before this event) − lateness (no watermark before the first event); if t < watermark the event is dropped as late. Otherwise create a session [t, t, 1] and merge it with any open sessions of that key that are less than <code>gap</code> apart (two sessions merge when the later start minus the earlier end is < gap; merging may chain). Then update the max time and the watermark, and close every open session (any key) with end + gap ≤ watermark, emitting <code>(key, start, end, count)</code> sorted by (end, key). At the end of the stream, emit the remaining sessions sorted by (end, key). Return <code>(emitted, dropped)</code>.`,
sig:"sessions(events, gap, lateness)",st:R`def sessions(events, gap, lateness):
    pass`,
cons:["Up to 10⁵ events","gap ≥ 1","lateness ≥ 0"],
setup:R`EV = [(1, "a"), (3, "a"), (2, "b"), (20, "a"), (9, "a"), (40, "b"), (4, "a"), (41, "b")]`,
T:[["sessions(EV, 5, 0)","([('a', 1, 3, 2), ('a', 20, 20, 1), ('b', 40, 41, 2)], [(2, 'b'), (9, 'a'), (4, 'a')])"],["sessions(EV, 5, 100)","([('b', 2, 2, 1), ('a', 1, 4, 3), ('a', 9, 9, 1), ('a', 20, 20, 1), ('b', 40, 41, 2)], [])"],["sessions(EV, 5, 12)","([('b', 2, 2, 1), ('a', 1, 3, 2), ('a', 9, 9, 1), ('a', 20, 20, 1), ('b', 40, 41, 2)], [(4, 'a')])"],["sessions([], 5, 0)","([], [])"],["sessions([(5, 'x'), (5, 'x')], 1, 0)","([('x', 5, 5, 2)], [])"]],
h:["Merge by repeatedly absorbing any open session of the key within the gap; close sessions after updating the watermark."],
sol:R`def sessions(events, gap, lateness):
    open_, emitted, dropped = {}, [], []
    max_t = None
    for t, k in events:
        wm = None if max_t is None else max_t - lateness
        if wm is not None and t < wm:
            dropped.append((t, k))
            continue
        new = [t, t, 1]
        lst = open_.setdefault(k, [])
        merged = True
        while merged:
            merged = False
            for o in lst:
                if max(o[0], new[0]) - min(o[1], new[1]) < gap:
                    new = [min(o[0], new[0]), max(o[1], new[1]), o[2] + new[2]]
                    lst.remove(o)
                    merged = True
                    break
        lst.append(new)
        max_t = t if max_t is None else max(max_t, t)
        wm = max_t - lateness
        done = sorted((s[1], key, s[0], s[2]) for key, ss in open_.items() for s in ss if s[1] + gap <= wm)
        for e, key, s, c in done:
            open_[key].remove([s, e, c])
            emitted.append((key, s, e, c))
    rest = sorted((s[1], key, s[0], s[2]) for key, ss in open_.items() for s in ss)
    emitted += [(key, s, e, c) for e, key, s, c in rest]
    return emitted, dropped`,
why:`With no allowed lateness, the event at time 9 arrives after the watermark has passed it and is dropped, and Ann's early session is emitted before it could be extended; with generous lateness everything is kept but results are emitted only at the end. That trade-off between latency, completeness and memory is the core design decision in every streaming pipeline.`,
w:["Assume events arrive in time order and close a session at the first gap seen.","Merge out-of-order events into per-key sessions, drop events behind the watermark, and emit sessions the watermark has passed.",["watermark from max time seen before the event","merge sessions closer than gap, repeatedly","close sessions with end + gap ≤ watermark","flush remaining sessions at the end"],"Never closing sessions, so state grows without bound and nothing is emitted until shutdown."]});

PX("ml66",{cons:["Up to 10⁶ events"]});
PX("za22",{cons:["Up to 10⁶ events","1 ≤ slide ≤ size"]});
// ---------- data.airflow ----------
P({id:"xg54",tp:"ml",c:"data.airflow",t:"Task order and data intervals (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>order(deps)</code> returns the order an orchestrator would run tasks: <code>deps</code> maps each task to the list of tasks it depends on; ready tasks run alphabetically. <code>interval(ds)</code> returns the data interval of a daily run with logical date <code>ds</code>: from ds (inclusive) to the next day (exclusive). <code>query(ds)</code> builds the SQL the task runs for exactly that interval, so that consecutive runs never overlap. There are two bugs.`,
sig:"order(deps) / interval(ds) / query(ds)",
st:R`from datetime import date, timedelta

def order(deps):
    indeg = {t: len(u) for t, u in deps.items()}
    ready = sorted(t for t in deps if indeg[t] == 0)
    out = []
    while ready:
        t = ready.pop()
        out.append(t)
        for v in deps:
            if t in deps[v]:
                indeg[v] -= 1
                if indeg[v] == 0:
                    ready.append(v)
        ready.sort()
    return out

def interval(ds):
    d = date.fromisoformat(ds)
    return (d.isoformat(), (d + timedelta(days=1)).isoformat())

def query(ds):
    start, end = interval(ds)
    return "SELECT * FROM orders WHERE ts >= '" + start + "' AND ts <= '" + end + "'"`,
setup:R`DEPS = {"extract_orders": [], "extract_users": [], "clean": ["extract_orders", "extract_users"], "report": ["clean"], "audit": ["clean"]}`,
T:[["order(DEPS)","['extract_orders', 'extract_users', 'clean', 'audit', 'report']"],["interval('2024-02-28')","('2024-02-28', '2024-02-29')"],["query('2024-05-01')","\"SELECT * FROM orders WHERE ts >= '2024-05-01' AND ts < '2024-05-02'\""],["order({'b': [], 'a': []})","['a', 'b']"],["order({})","[]"]],
h:["Ready tasks run alphabetically.","Intervals are half-open."],
sol:R`from datetime import date, timedelta

def order(deps):
    indeg = {t: len(u) for t, u in deps.items()}
    ready = sorted(t for t in deps if indeg[t] == 0)
    out = []
    while ready:
        t = ready.pop(0)
        out.append(t)
        for v in deps:
            if t in deps[v]:
                indeg[v] -= 1
                if indeg[v] == 0:
                    ready.append(v)
        ready.sort()
    return out

def interval(ds):
    d = date.fromisoformat(ds)
    return (d.isoformat(), (d + timedelta(days=1)).isoformat())

def query(ds):
    start, end = interval(ds)
    return "SELECT * FROM orders WHERE ts >= '" + start + "' AND ts < '" + end + "'"`,
why:`In Airflow, templates such as {{ data_interval_start }} and {{ ds }} give each run its interval, so rerunning the 1 May run next month reprocesses exactly 1 May. A query using CURRENT_DATE instead would silently process the wrong day during retries and backfills.`,
w:["Query 'the last 24 hours' relative to when the task happens to run.","Run tasks in dependency order and give each run a half-open data interval from its logical date.",["Kahn's algorithm","pop(0) for alphabetical order","interval [ds, ds + 1 day)","< on the end boundary"],"Inclusive end boundaries, which double-process boundary rows."]});

P({id:"ng84",tp:"ml",c:"data.airflow",t:"Which scheduled runs are due?",d:"M",pr:1,
p:`In Airflow a run for logical date L processes the interval [L, L + step) and starts only once that interval has ended. Write <code>due_runs(start, now, every="day", catchup=True)</code>: times are strings "YYYY-MM-DDTHH:MM"; intervals start at <code>start</code> and repeat every day or hour; return the list of <code>(logical, run_after)</code> pairs (same string format) whose interval end is ≤ now, in order. With <code>catchup=False</code> only the most recent due run is returned (as a one-element list, or empty). Write <code>latest_logical(now, start, every="day")</code>: the logical date of the most recent due run, or None.`,
sig:"due_runs(start, now, every='day', catchup=True) / latest_logical(now, start, every='day')",st:R`def due_runs(start, now, every="day", catchup=True):
    pass

def latest_logical(now, start, every="day"):
    pass`,
cons:["Up to 10⁵ due runs"],
T:[["due_runs('2024-05-01T00:00', '2024-05-03T09:30')","[('2024-05-01T00:00', '2024-05-02T00:00'), ('2024-05-02T00:00', '2024-05-03T00:00')]"],["due_runs('2024-05-01T00:00', '2024-05-03T09:30', catchup=False)","[('2024-05-02T00:00', '2024-05-03T00:00')]"],["due_runs('2024-05-01T00:00', '2024-05-01T23:59')","[]"],["due_runs('2024-05-01T22:00', '2024-05-02T01:00', 'hour')","[('2024-05-01T22:00', '2024-05-01T23:00'), ('2024-05-01T23:00', '2024-05-02T00:00'), ('2024-05-02T00:00', '2024-05-02T01:00')]"],["latest_logical('2024-05-10T00:00', '2024-05-01T00:00')","'2024-05-09T00:00'"],["latest_logical('2024-05-01T05:00', '2024-05-01T00:00')","None"]],
h:["Step with timedelta; a run is due when logical + step ≤ now."],
sol:R`from datetime import datetime, timedelta

FMT = "%Y-%m-%dT%H:%M"

def due_runs(start, now, every="day", catchup=True):
    step = timedelta(days=1) if every == "day" else timedelta(hours=1)
    t, end, out = datetime.strptime(start, FMT), datetime.strptime(now, FMT), []
    while t + step <= end:
        out.append((t.strftime(FMT), (t + step).strftime(FMT)))
        t += step
    return out if catchup else out[-1:]

def latest_logical(now, start, every="day"):
    runs = due_runs(start, now, every, catchup=False)
    return runs[0][0] if runs else None`,
why:`At 09:30 on 3 May, the run for 2 May has just become possible because 2 May is over; the run for 3 May must wait until midnight. Turning catchup off when deploying a new DAG with an old start date avoids accidentally launching hundreds of historical runs.`,
w:["Assume the run for a date executes at the start of that date.","Walk data intervals from the start date and keep those that have fully ended.",["step of a day or an hour","due when logical + step ≤ now","pairs of (logical, run_after)","catchup=False keeps only the latest"],"Treating the logical date as the run time, which processes incomplete data."]});

P({id:"ng85",tp:"ml",c:"data.airflow",t:"Simulate a DAG run with limited worker slots",d:"H",pr:2,
p:`An orchestrator has a limited number of worker slots (like an Airflow pool). Write <code>simulate(deps, durations, slots)</code>: time starts at 0; whenever slots are free, start ready tasks (all dependencies finished) in alphabetical order; a task occupies one slot for its duration; when tasks finish (possibly several at the same time), their dependents may become ready. Return <code>(makespan, schedule)</code> where schedule is a dict task → (start, end) sorted by task. Write <code>critical_path(deps, durations)</code>: the length of the longest dependency chain (the makespan with unlimited slots).`,
sig:"simulate(deps, durations, slots) / critical_path(deps, durations)",st:R`def simulate(deps, durations, slots):
    pass

def critical_path(deps, durations):
    pass`,
cons:["Up to 300 tasks","slots ≥ 1","positive integer durations"],
setup:R`DEPS = {"ext_a": [], "ext_b": [], "ext_c": [], "join": ["ext_a", "ext_b"], "agg": ["join", "ext_c"], "report": ["agg"]}
DUR = {"ext_a": 4, "ext_b": 2, "ext_c": 3, "join": 3, "agg": 2, "report": 1}`,
T:[["simulate(DEPS, DUR, 1)[0]","15"],["simulate(DEPS, DUR, 2)","(10, {'agg': (7, 9), 'ext_a': (0, 4), 'ext_b': (0, 2), 'ext_c': (2, 5), 'join': (4, 7), 'report': (9, 10)})"],["simulate(DEPS, DUR, 3)[0]","10"],["critical_path(DEPS, DUR)","10"],["simulate({}, {}, 2)","(0, {})"]],
h:["Event loop: start what you can, then jump to the earliest finish time and complete everything ending then."],
sol:R`from functools import lru_cache

def simulate(deps, durations, slots):
    now, done, started, running, sched = 0, set(), set(), [], {}
    while len(done) < len(deps):
        for t in sorted(deps):
            if len(running) >= slots:
                break
            if t not in started and all(u in done for u in deps[t]):
                started.add(t)
                running.append((now + durations[t], t))
                sched[t] = (now, now + durations[t])
        now = min(e for e, _ in running)
        for e, t in [r for r in running if r[0] == now]:
            done.add(t)
        running = [r for r in running if r[0] != now]
    return (now, dict(sorted(sched.items())))

def critical_path(deps, durations):
    @lru_cache(maxsize=None)
    def finish(t):
        return durations[t] + max((finish(u) for u in deps[t]), default=0)
    return max((finish(t) for t in deps), default=0)`,
why:`With one slot the run takes 15 (the total work); with two slots it already reaches the critical path of 10, so a third slot doesn't help. To speed it further you must shorten the critical chain (ext_a → join → agg → report), not add workers. That's a common insight when tuning slow DAGs.`,
w:["Assume adding workers always makes the DAG faster.","Simulate slots and readiness with an event loop; compare with the critical path lower bound.",["start ready tasks alphabetically while slots are free","jump to the earliest finish time","finish all tasks ending then","critical path = longest dependency chain"],"Advancing time one task at a time, which mishandles tasks that finish simultaneously."]});

PX("ml67",{cons:["Up to 10⁴ tasks"]});
PX("za23",{cons:["Up to 10⁵ intervals"]});

// ---------- data.metrics ----------
P({id:"xg55",tp:"ml",c:"data.metrics",t:"DAU, MAU and stickiness (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Events are <code>(user, day)</code> pairs with integer days. <code>dau(events, day)</code> counts distinct users active on that day. <code>mau(events, day)</code> counts distinct users active in the 30 days ending on that day (day − 29 to day). <code>stickiness(events, day)</code> is DAU / MAU rounded to 2 (0.0 when MAU is 0). <code>arpu(revenue, users)</code> is total revenue (a dict user → amount) divided by the number of users, rounded to 2. Fill the blanks.`,
sig:"dau(events, day) / mau(events, day) / stickiness(events, day) / arpu(revenue, users)",
st:R`def dau(events, day):
    return len({u for u, d in events if d ___ day})

def mau(events, day):
    return len({u for u, d in events if day - 30 < d <= ___})

def stickiness(events, day):
    m = mau(events, day)
    return round(dau(events, day) / m, 2) if m else ___

def arpu(revenue, users):
    return round(sum(revenue.___()) / users, 2)`,
setup:R`EV = [("a", 1), ("b", 1), ("a", 15), ("c", 20), ("a", 30), ("b", 30), ("a", 30), ("d", 31)]`,
T:[["dau(EV, 30)","2"],["mau(EV, 30)","3"],["mau(EV, 31)","4"],["stickiness(EV, 30)","0.67"],["stickiness(EV, 99)","0.0"],["arpu({'a': 10.0, 'b': 5.0}, 4)","3.75"]],
h:["Same day only.","The window ends on the given day.","No monthly users means zero; sum the dict's values."],
sol:R`def dau(events, day):
    return len({u for u, d in events if d == day})

def mau(events, day):
    return len({u for u, d in events if day - 30 < d <= day})

def stickiness(events, day):
    m = mau(events, day)
    return round(dau(events, day) / m, 2) if m else 0.0

def arpu(revenue, users):
    return round(sum(revenue.values()) / users, 2)`,
why:`User a has two events on day 30 but counts once: active-user metrics count distinct people. On day 31 the window covers days 2–31, so a, b, c and d all count and MAU is 4. Defining "active" (opened the app? did a core action?) matters more than the arithmetic.`,
w:["Count events instead of distinct users.","Count distinct users per day and per 30-day window; stickiness = DAU / MAU.",["distinct users on the day","window day − 29 … day","guard MAU = 0","ARPU over all users"],"Counting events, so heavy users inflate 'active users'."]});

P({id:"ng86",tp:"ml",c:"data.metrics",t:"Growth accounting and unit economics",d:"H",pr:2,
p:`Growth accounting explains how the active user count changes. Write <code>growth(active)</code> where <code>active</code> maps consecutive integer periods to lists of active users. For every period except the first (in order), classify users: <b>new</b> (never active before), <b>retained</b> (active in the previous period too), <b>resurrected</b> (active before, but not in the previous period), and <b>churned</b> (active in the previous period, not in this one). Return a list of dicts <code>{"period", "active", "new", "retained", "resurrected", "churned", "quick_ratio"}</code> with quick ratio = (new + resurrected) / churned rounded to 2 (None when churned is 0). Write <code>ltv(arpu_month, margin, monthly_churn)</code> = arpu × margin / churn rounded to 2, and <code>ltv_cac(arpu_month, margin, monthly_churn, cac)</code> = LTV / CAC rounded to 1.`,
sig:"growth(active) / ltv(arpu_month, margin, monthly_churn) / ltv_cac(arpu_month, margin, monthly_churn, cac)",st:R`def growth(active):
    pass

def ltv(arpu_month, margin, monthly_churn):
    pass

def ltv_cac(arpu_month, margin, monthly_churn, cac):
    pass`,
cons:["Up to 10⁶ users","periods are consecutive integers"],
setup:R`ACT = {1: ["a", "b", "c"], 2: ["a", "b", "d"], 3: ["a", "e"], 4: ["a", "c", "e", "f", "g"]}`,
T:[["growth(ACT)","[{'period': 2, 'active': 3, 'new': 1, 'retained': 2, 'resurrected': 0, 'churned': 1, 'quick_ratio': 1.0}, {'period': 3, 'active': 2, 'new': 1, 'retained': 1, 'resurrected': 0, 'churned': 2, 'quick_ratio': 0.5}, {'period': 4, 'active': 5, 'new': 2, 'retained': 2, 'resurrected': 1, 'churned': 0, 'quick_ratio': None}]"],["growth({1: ['a']})","[]"],["growth({1: ['a'], 2: ['a']})[0]['quick_ratio']","None"],["ltv(20, 0.8, 0.05)","320.0"],["ltv_cac(20, 0.8, 0.05, 100)","3.2"]],
h:["Keep a set of everyone seen so far and the previous period's set."],
sol:R`def growth(active):
    periods = sorted(active)
    if not periods:
        return []
    seen = set(active[periods[0]])
    prev = set(active[periods[0]])
    out = []
    for p in periods[1:]:
        cur = set(active[p])
        new = cur - seen
        ret = cur & prev
        res = (cur & seen) - prev
        churn = prev - cur
        qr = round((len(new) + len(res)) / len(churn), 2) if churn else None
        out.append({"period": p, "active": len(cur), "new": len(new), "retained": len(ret),
                    "resurrected": len(res), "churned": len(churn), "quick_ratio": qr})
        seen |= cur
        prev = cur
    return out

def ltv(arpu_month, margin, monthly_churn):
    return round(arpu_month * margin / monthly_churn, 2)

def ltv_cac(arpu_month, margin, monthly_churn, cac):
    return round(ltv(arpu_month, margin, monthly_churn) / cac, 1)`,
why:`In period 3 active users fell because two churned and only one new user arrived (quick ratio 0.5); in period 4 the product grew through both new users and a resurrected one. The same active-user count can hide very different health, which is why growth teams track these flows rather than only the total.`,
w:["Report only the active-user total.","Split each period's change into new, retained, resurrected and churned users; add quick ratio and LTV/CAC.",["track all users seen and the previous period","new = never seen before","resurrected = seen before, not last period","quick ratio = (new + resurrected) / churned"],"Counting returning users as new because only the previous period is checked."]});

PX("ml68",{cons:["Up to 10⁶ events"]});
PX("ml69",{cons:["Up to 10⁶ activity records"]});

// ---------- data.quality ----------
P({id:"xg56",tp:"ml",c:"data.quality",t:"Basic data tests (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`Four checks every pipeline should run. <code>null_rows(rows, col)</code> returns indexes of rows where the column is missing or None (0 and "" are real values here). <code>dup_keys(rows, col)</code> returns the sorted values that appear more than once. <code>is_fresh(last_hour, now_hour, sla_hours)</code> is True when the data is at most sla_hours old. <code>volume_ok(today, history, tol=0.5)</code> is True when today's row count is within tol (a fraction) of the average of the history. There are two bugs.`,
sig:"null_rows(rows, col) / dup_keys(rows, col) / is_fresh(last_hour, now_hour, sla_hours) / volume_ok(today, history, tol=0.5)",
st:R`from collections import Counter

def null_rows(rows, col):
    return [i for i, r in enumerate(rows) if not r.get(col)]

def dup_keys(rows, col):
    c = Counter(r[col] for r in rows)
    return sorted(k for k, n in c.items() if n > 1)

def is_fresh(last_hour, now_hour, sla_hours):
    return now_hour - last_hour <= sla_hours

def volume_ok(today, history, tol=0.5):
    avg = sum(history) / len(history)
    return abs(today - avg) <= tol * today`,
setup:R`ROWS = [{"id": 1, "age": 0}, {"id": 2, "age": None}, {"id": 2}, {"id": 3, "age": 41}]`,
T:[["null_rows(ROWS, 'age')","[1, 2]"],["dup_keys(ROWS, 'id')","[2]"],["is_fresh(10, 14, 6)","True"],["volume_ok(160, [100, 100])","False"],["volume_ok(55, [100, 100])","True"],["is_fresh(1, 14, 6)","False"]],
h:["Zero is a value, not a null.","The tolerance is relative to the usual volume."],
sol:R`from collections import Counter

def null_rows(rows, col):
    return [i for i, r in enumerate(rows) if r.get(col) is None]

def dup_keys(rows, col):
    c = Counter(r[col] for r in rows)
    return sorted(k for k, n in c.items() if n > 1)

def is_fresh(last_hour, now_hour, sla_hours):
    return now_hour - last_hour <= sla_hours

def volume_ok(today, history, tol=0.5):
    avg = sum(history) / len(history)
    return abs(today - avg) <= tol * avg`,
why:`Truthiness bugs (treating 0, False or "" as missing) are among the most common data-test mistakes in Python. Tools like dbt tests, Great Expectations and Soda encode these checks declaratively so they run on every load.`,
w:["Eyeball the dashboard and hope.","Test nulls with 'is None', duplicates with counts, freshness against an SLA, and volume against the historical average.",["is None, not truthiness","keys with count > 1","age ≤ SLA","tolerance × average"],"Using truthiness, which flags 0 and empty strings as nulls."]});

P({id:"ng87",tp:"ml",c:"data.quality",t:"Freshness SLA report",d:"E",pr:1,
p:`Each table has a last successful load time and a freshness SLA in hours. Write <code>stale(tables, now)</code>: <code>tables</code> maps a table name to <code>(last_loaded, sla_hours)</code> with times as "YYYY-MM-DD HH:MM"; return a list of <code>(name, hours_late)</code> for tables whose age exceeds the SLA, where hours_late = age − SLA rounded to 1, sorted by hours_late descending then name. Write <code>healthy_share(tables, now)</code>: the share of tables within their SLA, rounded to 2 (1.0 for no tables).`,
sig:"stale(tables, now) / healthy_share(tables, now)",st:R`def stale(tables, now):
    pass

def healthy_share(tables, now):
    pass`,
cons:["Up to 10⁵ tables"],
setup:R`TABLES = {"orders": ("2024-05-03 06:00", 6), "users": ("2024-05-02 23:30", 24), "payments": ("2024-05-02 20:00", 4), "events": ("2024-05-03 08:45", 1), "ads": ("2024-05-03 02:00", 4)}
NOW = "2024-05-03 09:00"`,
T:[["stale(TABLES, NOW)","[('payments', 9.0), ('ads', 3.0)]"],["healthy_share(TABLES, NOW)","0.6"],["healthy_share({}, NOW)","1.0"],["stale({'t': ('2024-05-03 03:00', 6)}, NOW)","[]"]],
h:["datetime.strptime and total_seconds() / 3600."],
sol:R`from datetime import datetime

FMT = "%Y-%m-%d %H:%M"

def _late(tables, now):
    n = datetime.strptime(now, FMT)
    out = []
    for name, (last, sla) in tables.items():
        age = (n - datetime.strptime(last, FMT)).total_seconds() / 3600
        if age > sla:
            out.append((name, round(age - sla, 1)))
    return out

def stale(tables, now):
    return sorted(_late(tables, now), key=lambda x: (-x[1], x[0]))

def healthy_share(tables, now):
    if not tables:
        return 1.0
    return round(1 - len(_late(tables, now)) / len(tables), 2)`,
why:`Payments is 9 hours past its SLA, the most urgent item. Sorting by lateness gives on-call engineers a prioritised list, and the healthy share makes a simple data-reliability metric to track over time.`,
w:["Wait for someone to notice an old number on a dashboard.","Compare each table's age with its SLA and list the late ones, worst first.",["parse times","age in hours","late if age > SLA","sort by lateness, then name"],"Comparing time strings in different formats as plain text."]});

P({id:"ng88",tp:"ml",c:"data.quality",t:"Write-audit-publish",d:"H",pr:2,
p:`Write-audit-publish stages new data, audits it, and only publishes if every audit passes. Write <code>wap(prod, batch, key, required, fks, max_change)</code>. <code>prod</code> and <code>batch</code> are lists of row dicts; the staged table is prod upserted with batch by <code>key</code> (batch rows replace prod rows with the same key). Audits, reported in this order: (1) duplicate keys within the batch: "duplicate KEY" for each duplicated key value in sorted order; (2) for each batch row in order and each required column in sorted order, a missing or None value: "null COL in row I" (I = batch index); (3) for each batch row in order and each foreign-key column in sorted order (<code>fks</code> maps column → allowed values), a value not allowed: "unknown COL VALUE in row I" (None values are left to the null check); (4) if prod is not empty and |staged − prod| / prod row count > max_change: "row count change X" with X rounded to 2. Return <code>{"published": bool, "rows": ..., "failures": [...]}</code> where rows is the staged table sorted by key if published, else prod unchanged (sorted by key).`,
sig:"wap(prod, batch, key, required, fks, max_change)",st:R`def wap(prod, batch, key, required, fks, max_change):
    pass`,
cons:["Up to 10⁶ rows"],
setup:R`PROD = [{"id": 1, "cust": "a", "amt": 5}, {"id": 2, "cust": "b", "amt": 7}]
GOOD = [{"id": 2, "cust": "b", "amt": 8}, {"id": 3, "cust": "a", "amt": 1}]
BAD = [{"id": 3, "cust": "z", "amt": None}, {"id": 3, "cust": "a", "amt": 2}, {"id": 4, "cust": None}]
FK = {"cust": {"a", "b"}}`,
T:[["wap(PROD, GOOD, 'id', ['amt', 'cust'], FK, 0.6)","{'published': True, 'rows': [{'id': 1, 'cust': 'a', 'amt': 5}, {'id': 2, 'cust': 'b', 'amt': 8}, {'id': 3, 'cust': 'a', 'amt': 1}], 'failures': []}"],["wap(PROD, BAD, 'id', ['amt', 'cust'], FK, 0.6)","{'published': False, 'rows': [{'id': 1, 'cust': 'a', 'amt': 5}, {'id': 2, 'cust': 'b', 'amt': 7}], 'failures': ['duplicate 3', 'null amt in row 0', 'null amt in row 2', 'null cust in row 2', 'unknown cust z in row 0', 'row count change 1.0']}"],["wap(PROD, GOOD, 'id', ['amt'], FK, 0.4)['failures']","['row count change 0.5']"],["wap([], GOOD, 'id', [], {}, 0.1)['published']","True"]],
h:["Build the staged dict by key (prod first, then batch), collect failures, then decide."],
sol:R`from collections import Counter

def wap(prod, batch, key, required, fks, max_change):
    staged = {r[key]: r for r in prod}
    for r in batch:
        staged[r[key]] = r
    failures = []
    c = Counter(r[key] for r in batch)
    failures += ["duplicate " + str(k) for k in sorted(k for k, n in c.items() if n > 1)]
    for i, r in enumerate(batch):
        for col in sorted(required):
            if r.get(col) is None:
                failures.append("null " + col + " in row " + str(i))
    for i, r in enumerate(batch):
        for col in sorted(fks):
            v = r.get(col)
            if v is not None and v not in fks[col]:
                failures.append("unknown " + col + " " + str(v) + " in row " + str(i))
    if prod:
        change = abs(len(staged) - len(prod)) / len(prod)
        if change > max_change:
            failures.append("row count change " + str(round(change, 2)))
    ok = not failures
    rows = list(staged.values()) if ok else list(prod)
    return {"published": ok, "rows": sorted(rows, key=lambda r: r[key]), "failures": failures}`,
why:`The bad batch is rejected with six precise reasons and production keeps serving the last good data; nobody sees a dashboard built on null amounts or orders from an unknown customer. The row-count audit with a tight threshold also shows the trade-off: legitimate growth can trip it, so thresholds are tuned per table.`,
w:["Load straight into production and fix problems after users complain.","Stage the upsert, run ordered audits, and publish only when there are no failures.",["upsert prod with batch by key","duplicate, null and foreign-key audits","row-count change vs prod","publish staged, or keep prod"],"Auditing production after publishing, when consumers may already have read bad data."]});

PX("ml70",{cons:["Up to 10⁶ rows","up to 100 checks"]});
PX("za24",{cons:["Up to 10⁵ days","window ≥ 1"]});
}
