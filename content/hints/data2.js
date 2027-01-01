// ==== data.star ====
HZ("xg50",
"A star schema keeps measurements in a fact table (one row per event at a declared grain) and descriptive context in dimension tables, joined by compact surrogate keys. Facts should store additive measures like revenue so they can be summed along any dimension.",
"The first key assigned is len(keys) = 0, so keys start at 0 instead of 1. The fact stores the unit price where the revenue (quantity times price) belongs, so grouped sums add prices instead of revenue.",
"Change <code>keys[v] = len(keys)</code> to <code>len(keys) + 1</code>, and the last tuple element <code>o[\"price\"]</code> to <code>o[\"qty\"] * o[\"price\"]</code>.");
HZ("ng76",
"A date dimension precomputes calendar attributes (weekday, month, quarter, holidays, fiscal periods) for every date, keyed by an integer like 20240315. Facts store the key, and reports join to the dimension instead of repeating date logic in every query.",
"Parse the start date, then for each offset add that many days. Build the key from year, month and day, find the weekday name from a fixed list (Monday is 0), compute the quarter from the month, and mark Saturdays and Sundays. Counting by quarter is a simple tally.",
"<code>d = date.fromisoformat(start) + timedelta(days=i)</code>; <code>key = d.year * 10000 + d.month * 100 + d.day</code>; <code>quarter = (d.month - 1) // 3 + 1</code>; <code>is_weekend = d.weekday() &gt;= 5</code>; tally then <code>dict(sorted(...))</code>.");
HZ("za19",
"Querying a star schema means joining the fact table to the dimensions you want to group by and aggregating the measures: here, revenue by month (from the date dimension) and category (from the product dimension).",
"For each fact, look up its month and category through the two dimension dicts, and add quantity times price to that (month, category) total. Return the totals as sorted tuples with revenue rounded.",
"<code>k = (dim_date[d]['month'], dim_product[p]['category'])</code>; <code>out[k] = out.get(k, 0) + qty * price</code>; <code>sorted((m, c, round(v, 2)) for (m, c), v in out.items())</code>.");
HZ("ml63",
"Normalising flat data into a star schema separates descriptive attributes (customers, products) into dimension tables with surrogate keys and keeps the measurements in a fact table that references them. Each dimension row is created once, the first time its natural key appears.",
"Walk the rows. Give each new customer and product the next surrogate key (starting at 1) and record its attributes. Append a fact tuple with the date, the two keys, the quantity and the revenue (quantity times price).",
"<code>if r['customer'] not in cust: cust[r['customer']] = {'key': len(cust) + 1, 'country': r['country']}</code>; same for products; <code>facts.append((r['date'], ck, pk, r['qty'], r['qty'] * r['price']))</code>.");
HZ("ng77",
"Type 2 dimensions preserve history so reports can answer 'as it was' questions (revenue by the city the customer lived in at the time) and 'as it is' questions (revenue by each customer's current city). Getting the point-in-time join right, with an exclusive end date so each day matches exactly one version, is the crux.",
"Find a customer's version by checking each of their rows' validity interval for the day. Attaching copies each fact and adds the matched version's key and city (or None). For revenue, choose the lookup day per fact (its own day, or the as-of day), find the city, and sum amounts per city, ordering real cities alphabetically with None at the end.",
"<code>next((r for r in dim if r['customer'] == c and r['valid_from'] &lt;= day and (r['valid_to'] is None or day &lt; r['valid_to'])), None)</code>; <code>{**f, 'sk': v['sk'] if v else None, 'city': ...}</code>; <code>dict(sorted(tot.items(), key=lambda kv: (kv[0] is None, kv[0] or '')))</code>.");
// ==== data.parquet ====
HZ("xg51",
"Parquet files are split into row groups; inside each, values are stored column by column, and the footer keeps statistics (min, max, null count) per column per row group. Readers use them for predicate pushdown (skip row groups that can't match a filter) and projection pushdown (read only the needed columns).",
"Slice the rows into chunks of group_size. Store each column's values and its minimum and maximum. When reading, a group can't contain matches when its maximum is below lo or its minimum is above hi. For matching rows, pick the value at the same position from each requested column.",
"Blanks, in order: <code>group_size</code>, <code>max</code>, <code>&gt;</code>, <code>i</code>.");
HZ("ng78",
"Each Parquet file costs a metadata read and an open request, so a table made of 100,000 one-megabyte files is far slower to query than the same data in 800 files of 128 MB. Compaction (OPTIMIZE in Delta Lake, rewrite_data_files in Iceberg) rewrites small files into fewer files near a target size.",
"Walk the files keeping the size of the output being filled. If the output is empty or adding the next file stays within the target, add it; otherwise close it and start a new output with this file. Small files are those under the threshold; overhead is files times per-file cost.",
"<code>out = []</code>; <code>if out and out[-1] + s &lt;= target_mb: out[-1] += s</code> else <code>out.append(s)</code>. <code>sum(1 for s in sizes if s &lt; threshold)</code>; <code>n_files * per_file_ms</code>.");
HZ("za20",
"Row-group statistics let a reader skip data it doesn't need: if the filter can't be satisfied by any value in [min, max], the whole row group is skipped without reading it.",
"For each row group, take the column's (min, max) and decide whether a row could match: '=' needs the value within the range, '<' needs min below the value, '<=' min at most the value, '>' max above it, '>=' max at least it. Rows skipped add up the row counts of groups not read.",
"A helper <code>might(lo, hi, op, v)</code> with one branch per operator; <code>[i for i, g in enumerate(groups) if might(*g['stats'][col], op, value)]</code>; then sum <code>g['rows']</code> for indexes not kept.");
HZ("ml64",
"Columnar formats store each column contiguously, which makes encodings effective: run-length encoding collapses consecutive repeats (great for sorted columns) and dictionary encoding replaces repeated values with small integer codes. Both shrink data before general-purpose compression is even applied.",
"Converting rows to columns gathers each key's values in the first row's key order. Run-length encoding extends the last run while values repeat and starts a new run otherwise. Dictionary encoding gives each new value the next index and records the index of every value.",
"<code>{k: [r[k] for r in rows] for k in rows[0]}</code> (empty input gives {}); RLE with <code>out[-1] = (v, out[-1][1] + 1)</code>; dictionary with <code>index[v] = len(dictionary)</code> for new values.");
HZ("ng79",
"Parquet stores min, max and a null count for each column chunk. A reader can skip a row group when the statistics prove nothing matches: a comparison can't match a group whose range is wrong or whose values are all null; IS NULL can't match a group with zero nulls; IS NOT NULL can't match a group that is entirely null.",
"Statistics come from the non-null values. For '=', the value must lie within [min, max]; for '<', min must be below the value; for '>', max must be above it; all three are impossible when min is None. 'is_null' needs nulls > 0; 'not_null' needs at least one non-null value, i.e. min is not None. Scanning counts matching rows only in groups that might match.",
"<code>present = [v for v in values if v is not None]</code>; <code>{'min': min(present) if present else None, ...}</code>; in <code>may_match</code>, handle the null ops first, then <code>if st['min'] is None: return False</code>. Row test: comparisons require <code>v is not None</code>.");
// ==== data.spark ====
HZ("xg52",
"A groupBy-aggregate in Spark runs in two stages separated by a shuffle: each input partition pre-aggregates its own data (map-side combine), then every key's partial results are sent over the network to the one reducer responsible for that key, chosen by hashing the key modulo the number of reducers.",
"The combiner overwrites the value for a repeated key, losing earlier values. The shuffle routes keys using the number of input partitions instead of the number of reducers, so with more reducers than inputs some keys go to the wrong place (or the routing changes with the input layout).",
"In <code>map_side_combine</code>, use <code>out[k] = out.get(k, 0) + v</code>; in <code>shuffle</code>, use <code>partition_of(k, n)</code>.");
HZ("za21",
"Spark works best with partitions of roughly 100–200 MB: too few and you lose parallelism or run out of memory, too many and scheduling overhead dominates. Skew shows up as a few partitions much larger than the median.",
"The partition count is the total size divided by the target, rounded up, with a minimum of one. For skew, compare the largest partition with the median and list partitions bigger than three times the median.",
"<code>max(1, math.ceil(total_mb / target_mb))</code>; <code>med = statistics.median(sizes)</code>; <code>round(max(sizes) / med, 1)</code> and <code>[i for i, s in enumerate(sizes) if s &gt; 3 * med]</code>.");
HZ("ml65",
"Data skew happens when one key has far more rows than the others: after a shuffle, the partition holding that key is huge and its single task runs much longer than the rest, so the whole stage waits for it. Salting splits a hot key into several sub-keys so its rows spread over several partitions (then a second aggregation combines the sub-keys).",
"Count rows per partition using the provided hash. For keys listed as hot, append a salt suffix that cycles through 0..salt_buckets−1 based on how many times that key has been seen, so consecutive occurrences go to different sub-keys. Return the partition loads sorted from largest to smallest.",
"<code>i = seen.get(k, 0); seen[k] = i + 1; k = f'{k}#{i % salt_buckets}'</code> for hot keys; <code>loads[h(k) % n] += 1</code>; <code>sorted(loads, reverse=True)</code>.");
HZ("ng80",
"Transformations are lazy: Spark records them and only executes when an action asks for a result. Narrow transformations work partition by partition and are pipelined in one stage; wide ones need data from all partitions, so they trigger a shuffle and begin a new stage. Without caching, each action recomputes the whole lineage from the source.",
"Walk the operations keeping all transformations seen so far. When an action arrives, build that job's stages by scanning the transformations plus the action: start a new stage before every wide operation (but not for an empty first stage). Shuffles per job equal the number of wide operations in its lineage; sum them over actions.",
"<code>WIDE = {'groupBy', 'join', 'distinct', 'orderBy', 'repartition'}</code> ('join:small' isn't in it). For each action: <code>cur = [[]]</code>; for each op, <code>if op in WIDE and cur[-1]: cur.append([])</code>; <code>cur[-1].append(op)</code>. Shuffles: for each action, count wide ops in the prefix.");
HZ("ng81",
"Spark joins large tables by shuffling both sides so that equal keys meet on the same executor (a shuffle hash or sort-merge join). When one side is small, it is cheaper to broadcast a copy of it to every executor and join locally, avoiding shuffling the large side at all (spark.sql.autoBroadcastJoinThreshold, 10 MB by default).",
"Choose broadcast when the smaller input fits the threshold. Network cost for a broadcast is the small side times the number of executors; for a shuffle, both sides, minus the share that already sits on the right executor. For the real join, put each pair into partition sum-of-character-codes mod n for both sides, then in each partition match left and right rows with equal keys and record how many rows each partition produced.",
"<code>small = min(left_mb, right_mb)</code>; broadcast cost <code>small * executors</code>, shuffle <code>round((left_mb + right_mb) * (executors - 1) / executors, 1)</code>. Join: <code>lp = [[] for _ in range(n)]</code>; <code>idx.setdefault(k, []).append(v)</code> for the partition's right rows; <code>rows += [(k, lv, rv) for rv in idx.get(k, [])]</code>.");
// ==== data.streaming ====
HZ("xg53",
"Tumbling windows are fixed-size, non-overlapping intervals like [0, 10), [10, 20). Assigning events by their event time (when they happened) rather than when they arrived gives correct results even when events are delayed or reordered. Sources with at-least-once delivery can send duplicates, which must be removed for exact counts.",
"The window start is the event time rounded down to a multiple of the size. Count each event in the window of its own timestamp and return windows in order. To deduplicate, remember events already seen and keep only the first occurrence.",
"Blanks, in order: <code>//</code>, <code>t</code>, <code>sorted</code>, <code>not in</code>.");
HZ("ng82",
"Message systems such as Kafka usually guarantee at-least-once delivery: after a failure, messages since the last committed offset are delivered again. Exactly-once results come from combining replay with idempotent processing: deduplicate by a unique event id (or write results transactionally together with the offset), so a replayed message has no extra effect.",
"Skip messages at or below the committed offset. For the rest, track the highest offset seen and add the amount only if the event id is new. Without committing, a crash means the restart reprocesses everything from the old commit; with fresh deduplication state the second run alone computes the right answer.",
"<code>seen = set()</code>; <code>for off, eid, amt in messages: if off &lt;= committed: continue</code>; <code>last = max(last, off)</code>; <code>if eid not in seen: seen.add(eid); total += amt</code>. For the crash: <code>process(messages[:crash_after])</code>, discard the result, then <code>process(messages)[0]</code>.");
HZ("za22",
"Sliding (hopping) windows overlap: windows of length size start every slide seconds, so each event belongs to several windows. They give smooth moving counts, such as 'requests in the last 10 minutes, updated every minute'.",
"For each event, find the latest window start at or below it (a multiple of slide), then walk backwards by slide while the window still covers the event (start > t − size), counting the event in every non-negative window. Return sorted (start, count) pairs.",
"<code>start = (t // slide) * slide</code>; <code>while start &gt; t - size: if start &gt;= 0: counts[start] += 1; start -= slide</code>; <code>sorted(counts.items())</code>.");
HZ("ml66",
"Event-time windows count events by when they happened. A watermark, the maximum event time seen minus the allowed lateness, marks when a window can be considered complete; events for windows that already closed are dropped (or sent to a side output).",
"For each arriving event, compute its window start, compute the watermark from the maximum time seen so far, and drop the event if its window end is at or below the watermark. Otherwise count it and update the maximum time. Return counts sorted by key and the dropped events.",
"<code>start = t // size * size</code>; <code>watermark = max_t - allowed_lateness</code> (None before the first event); <code>if start + size &lt;= watermark: dropped.append(...)</code>; <code>counts[(start, key)] += 1</code>; <code>max_t = max(max_t, t)</code>.");
HZ("ng83",
"Session windows have no fixed size: a user's session lasts while events keep arriving within the inactivity gap. Out-of-order events can bridge two sessions into one, so engines merge sessions as events arrive. A watermark (max event time minus allowed lateness) decides when a session can't grow anymore and its result can be emitted, and which events are too late to accept.",
"For each event, compute the watermark from the maximum time seen so far, drop the event if it's older than the watermark, otherwise create a one-event session and absorb every open session of the same key that lies within the gap, repeating until nothing more merges. After updating the maximum time, emit and remove all open sessions whose end plus gap is at or below the watermark. Flush the rest at the end.",
"Keep <code>open = {key: [[s, e, c], ...]}</code>. Merge: <code>new = [t, t, 1]</code>; loop: find <code>o</code> with <code>max(o[0], new[0]) - min(o[1], new[1]) &lt; gap</code>, combine into <code>[min starts, max ends, c1 + c2]</code> and remove it. Close with a sorted list of <code>(e, k, s, c)</code> where <code>e + gap &lt;= wm</code>.");
// ==== data.airflow ====
HZ("xg54",
"An orchestrator runs a DAG's tasks in dependency order, and each scheduled run processes one data interval identified by its logical date. Using half-open intervals [start, end) means a row stamped exactly at midnight belongs to exactly one run, and parameterising queries by the interval (not by 'now') makes runs reproducible and backfills safe.",
"pop() takes the last item of the sorted ready list, so tasks run in reverse alphabetical order among the ready ones. The query includes the end boundary with <=, so rows at exactly midnight are processed by two consecutive runs.",
"Use <code>ready.pop(0)</code>, and change <code>ts &lt;= '</code> to <code>ts &lt; '</code> in the query.");
HZ("za23",
"A backfill runs a pipeline for past intervals that are missing or need recomputing. Because each run processes its own logical date, the backfill is just the list of intervals in the range that haven't been completed.",
"Choose the date format and step (a day or an hour), parse start and end, and step through the range inclusively, collecting formatted dates not in the done set.",
"<code>fmt, step = ('%Y-%m-%d', timedelta(days=1)) if every == 'day' else ('%Y-%m-%dT%H', timedelta(hours=1))</code>; <code>while t &lt;= stop</code>: format, check membership, add step.");
HZ("ng84",
"Airflow's logical date (formerly execution_date) names the start of the data interval a run processes, and the run is triggered at the end of that interval. That's why the run for 1 May executes just after midnight on 2 May, a frequent source of confusion. Catchup decides whether missed past intervals are all run or only the latest.",
"Parse the times, choose a step of one day or one hour, and walk logical dates from start while logical + step is at or before now, collecting (logical, logical + step) formatted back to strings. Without catchup, keep only the last pair. The latest logical date is the first element of the last pair, or None.",
"<code>fmt = '%Y-%m-%dT%H:%M'</code>; <code>step = timedelta(days=1) if every == 'day' else timedelta(hours=1)</code>; <code>while t + step &lt;= end: out.append((t.strftime(fmt), (t + step).strftime(fmt))); t += step</code>; <code>out[-1:]</code> without catchup.");
HZ("ml67",
"Orchestrators run tasks in dependency order, retry failures up to a limit, and mark tasks downstream of a failure as upstream_failed without running them, so one failure doesn't produce partial, wrong outputs further down.",
"Compute in-degrees and run tasks in topological order with alphabetical ties. For each task, if any upstream didn't succeed it is upstream_failed with 0 attempts; otherwise it needs (scripted failures + 1) attempts, succeeding if that is within 1 + retries and failing after 1 + retries attempts otherwise. Then release its dependents.",
"Kahn's algorithm with <code>ready.sort()</code> after each release; <code>need = fails.get(t, 0) + 1</code>; <code>('success', need) if need &lt;= retries + 1 else ('failed', retries + 1)</code>; return <code>dict(sorted(result.items()))</code>.");
HZ("ng85",
"A DAG's run time is bounded below by its critical path (the longest chain of dependent tasks) and by total work divided by available slots. Pools and concurrency limits in orchestrators trade throughput for protecting shared resources such as a warehouse or an API. Simulating the scheduler shows which tasks wait and why.",
"Keep the current time, the set of finished tasks and a list of running tasks with their end times. Repeatedly start every ready task alphabetically while slots are free, then advance time to the earliest end among running tasks and mark all tasks ending at that time as finished. Stop when everything is finished. The critical path is the maximum, over tasks, of the task's duration plus the longest path among its dependencies (memoised).",
"Ready test: <code>t not in started and all(u in done for u in deps[t])</code>. Loop: start tasks with <code>running.append((now + durations[t], t))</code>; <code>now = min(e for e, _ in running)</code>; move those with <code>e == now</code> to done. Critical path: <code>finish(t) = durations[t] + max((finish(u) for u in deps[t]), default=0)</code>.");
