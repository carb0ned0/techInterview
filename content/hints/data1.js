// ==== data.intro ====
HZ("xg44",
"Data profiling (column list, missing values, distinct counts, duplicate keys) is the first step with any new dataset: it reveals broken joins, bad keys and gaps before they become wrong numbers in a dashboard.",
"Keep columns in a list, adding a key only when it isn't there yet. Rows can lack a column entirely, so use the dictionary method that returns None for a missing key. A key is duplicated when its count is greater than one.",
"Blanks, in order: <code>not in</code>, <code>get</code>, <code>&gt;</code>.");
HZ("za14",
"Profiling summarises each column: how many values are missing, how many distinct values there are, and the most common value. It reveals data quality problems (unexpected nulls, typos creating extra categories, a default value dominating) before analysis.",
"Collect the union of column names in first-seen order. For each column, gather every row's value (missing keys give None), keep the present ones (not None and not empty string), and compute the null count, the distinct count and the most common present value (first seen on ties).",
"Columns: append unseen keys while scanning rows. <code>vals = [r.get(c) for r in rows]</code>; <code>good = [v for v in vals if v is not None and v != '']</code>; <code>Counter(good).most_common(1)</code> (ties keep first-seen order).");
HZ("za15",
"Real data arrives with currency symbols, thousands separators, percentages, accounting-style negatives in parentheses and several date formats. Cleaning converts them into one canonical type before analysis, returning None for values that can't be parsed rather than guessing.",
"For numbers: strip spaces, remove commas and currency symbols, drop a trailing percent sign, detect surrounding parentheses as a negative, and try float(); return None on failure. For dates: try each accepted format in turn with strptime and format the first success as ISO.",
"<code>t = s.strip().replace(',', '')</code>; remove each symbol; <code>t.rstrip('%')</code>; <code>neg = t.startswith('(') and t.endswith(')')</code>; try/except <code>float</code>. Dates: <code>for fmt in ('%Y-%m-%d', '%d/%m/%Y', '%b %d, %Y')</code> with try/except ValueError.");
HZ("ng68",
"CDC turns a database's write log into a stream of change events, which is how warehouses stay in sync with production databases without full nightly exports. Consumers must apply events in log order and be safe against duplicates and reordering (at-least-once delivery), which means keying on the log position.",
"Build a dict from LSN to event, keeping the first event seen for each LSN. Sort the LSNs, skip those above the cut-off, and apply each: create and update set the row for the id, delete removes it if present. Lag counts distinct LSNs beyond what has been applied.",
"<code>by = {}</code>; <code>for e in events: by.setdefault(e['lsn'], e)</code>; <code>for lsn in sorted(by)</code>: <code>if upto is not None and lsn &gt; upto: break</code>; <code>if op in ('c', 'u'): table[id] = dict(row)</code> else <code>table.pop(id, None)</code>. Lag: <code>len({e['lsn'] for e in events if e['lsn'] &gt; applied_lsn})</code>.");
// ==== data.pandas ====
HZ("xg45",
"groupby-aggregate is SQL's GROUP BY: split rows by a key, combine each group. merge is SQL's JOIN: an index on the join key makes it fast (a hash join). Knowing what they do underneath helps you predict row counts, such as joins multiplying rows when keys repeat.",
"Accumulate each group's total starting from 0 and return groups in sorted order. Build a dict from key to the list of right rows (append each row), then for every left row combine it with each matching right row; a key with no matches yields an empty list, so the row is dropped (inner join).",
"Blanks, in order: <code>0</code>, <code>sorted</code>, <code>append</code>, <code>[]</code>.");
HZ("za16",
"A left join keeps every row of the left table: matched rows get the right table's columns, unmatched rows get default values (pandas: merge(how='left') followed by fillna). Repeated keys on the right produce one output row per match.",
"Index the right rows by key. For each left row, look up its matches. With none, output the defaults combined with the left row (left values win). Otherwise, for each match copy the left row and add right columns that the left doesn't already have.",
"<code>idx.setdefault(r[on], []).append(r)</code>; no match → <code>{**defaults, **l}</code>; match → <code>row = dict(l)</code> and <code>row.setdefault(k, v)</code> for each right column.");
HZ("ml56",
"groupby-aggregate splits rows by a key and reduces each group to one number (sum, mean, count, max), like SQL GROUP BY. A pivot table spreads one key across columns and fills missing combinations with zero.",
"Collect the values of the column for each group, then apply the chosen aggregation (mean rounded) and return groups in sorted order. For the pivot, find the sorted distinct index and column values, start every cell at 0, and add each row's value to its cell.",
"<code>groups.setdefault(r[by], []).append(r[col])</code>; map agg names to functions; <code>{g: f(groups[g]) for g in sorted(groups)}</code>. Pivot: <code>out = {i: {c: 0 for c in cols} for i in idx}</code>; <code>out[r[index]][r[columns]] += r[values]</code>.");
HZ("ng69",
"'Top N per group', 'share of group total' and 'running total within group' are window-function problems: each row's result depends on the other rows in its group. In SQL they are DENSE_RANK() OVER (PARTITION BY …), SUM() OVER (PARTITION BY …) and a cumulative SUM; in pandas, groupby with rank, transform and cumsum.",
"For top N, group the rows (keeping their order), compute the sorted distinct values descending for each group, and keep rows whose value is among the first n distinct values, ordered by value then original position. For shares, compute group totals first, then a second pass divides. For running totals, keep a per-group accumulator and walk the rows in order. Always build new dicts instead of changing the input.",
"<code>groups.setdefault(r[by], []).append(r)</code>; <code>keep = sorted({r[col] for r in g}, reverse=True)[:n]</code>; <code>sorted([r for r in g if r[col] in keep], key=lambda r: -r[col])</code> (stable sort keeps original order on ties). Shares: <code>tot</code> dict, then <code>{**r, 'share': round(r[col] / tot[r[by]], 3) if tot[r[by]] else 0.0}</code>. Running: <code>acc[g] = acc.get(g, 0) + r[col]</code>.");
// ==== data.stats ====
HZ("xg46",
"The mean is pulled by outliers; the median isn't, which is why medians describe skewed data like incomes and latencies. The sample standard deviation divides by n − 1 because deviations from the sample's own mean underestimate the spread of the population.",
"The median ignores the even case: it should average the two middle sorted values. The standard deviation divides by n, giving the population formula rather than the sample one.",
"In <code>median</code>, return <code>(s[n // 2 - 1] + s[n // 2]) / 2</code> when n is even; in <code>sample_std</code>, divide by <code>len(xs) - 1</code>.");
HZ("ml57",
"A confidence interval for a mean expresses the uncertainty of an estimate from a sample: mean ± z × standard error, where the standard error is the sample standard deviation divided by √n. Wider intervals come from noisier data or smaller samples.",
"Compute the mean, the sample standard deviation (dividing by n − 1), the half-width z·s/√n, and return the mean with the lower and upper bounds, each rounded.",
"<code>m = sum(xs) / n</code>; <code>s = math.sqrt(sum((x - m) ** 2 for x in xs) / (n - 1))</code>; <code>half = z * s / math.sqrt(n)</code>; <code>round(m, 2), round(m - half, 2), round(m + half, 2)</code>.");
HZ("ml58",
"The two-proportion z-test asks whether two conversion rates differ by more than chance. Under the null hypothesis both groups share one rate, estimated by pooling; the z statistic is the difference in rates divided by its standard error, and the two-sided p-value comes from the normal distribution.",
"Compute both rates and the pooled rate, the standard error √(p(1−p)(1/n_a + 1/n_b)), z = (rate_b − rate_a) / se, and the p-value with the complementary error function.",
"<code>p = (conv_a + conv_b) / (n_a + n_b)</code>; <code>se = math.sqrt(p * (1 - p) * (1 / n_a + 1 / n_b))</code>; <code>z = (pb - pa) / se</code>; <code>math.erfc(abs(z) / math.sqrt(2))</code>; add 0.0 to the rounded z.");
HZ("ng70",
"Welch's t-test compares two means without assuming equal variances, the safe default for A/B metrics like revenue per user. Simpson's paradox is when a trend that holds in every segment reverses after pooling, because the segments have very different sizes in each group, as in the famous kidney-stone study where treatment A was better for both stone sizes but worse overall.",
"For Welch, compute each sample's mean and variance (n − 1), the standard error of the difference, t, and the degrees of freedom formula. For Simpson, total the successes and trials per variant to get pooled rates, and compute the winner within each segment. The paradox holds when one variant wins every segment and the other wins overall.",
"<code>va, vb = var(a)/len(a), var(b)/len(b)</code>; <code>t = (mean(b) - mean(a)) / sqrt(va + vb)</code>; <code>df = (va + vb)**2 / (va**2/(na-1) + vb**2/(nb-1))</code> (if both variances are 0, t is 0.0 and df is na + nb − 2). Winner helper comparing two rates. <code>paradox = len(set(seg_winners)) == 1 and seg winner in ('A', 'B') and overall not in (that, 'tie')</code>.");
// ==== data.abtest ====
HZ("xg47",
"An A/B test result has two parts: the size of the effect (relative lift) and whether it is distinguishable from noise (a test statistic and p-value). The same 20% lift is noise with 1,000 users per group and clearly significant with 10,000.",
"Relative lift is the difference in rates divided by the control's rate. The pooled rate adds conversions and users from both groups. z is the difference in rates divided by the standard error. A two-sided test looks at the absolute value of z, so large negative effects count too.",
"Blanks, in order: <code>ra</code>, <code>nb</code>, <code>se</code>, <code>abs</code>.");
HZ("ml59",
"Sample size depends on the baseline rate, the smallest effect worth detecting (MDE), the significance level and the power. Halving the detectable effect needs about four times as many users, which is why tiny improvements need huge tests.",
"Set p₁ to the baseline and p₂ to baseline + MDE, plug them into the formula with the two z values, and round up. Days needed multiplies the per-variant size by the number of variants, divides by daily traffic and rounds up.",
"<code>n = (z_alpha + z_beta) ** 2 * (p1 * (1 - p1) + p2 * (1 - p2)) / mde ** 2</code>; <code>math.ceil(n)</code>; <code>math.ceil(n_per_variant * variants / daily_users)</code>.");
HZ("ml60",
"Before reading a test's result, check that users were split as intended: a sample ratio mismatch (SRM) means assignment or logging is broken and the result can't be trusted, however significant. Only then look at the lift and its p-value.",
"Compute expected counts from the intended split and a chi-square statistic with one degree of freedom; convert to a p-value with erfc(√χ²/√2). Then compute both rates, the relative lift, and the pooled two-proportion p-value. Decide: SRM first, then significance with a positive lift.",
"<code>chi2 = (ua - ea) ** 2 / ea + (ub - eb) ** 2 / eb</code>; <code>srm_p = math.erfc(math.sqrt(chi2) / math.sqrt(2))</code>; pooled <code>se</code> and <code>pv</code>; <code>lift = 100 * (rb - ra) / ra</code>; if/elif/else for the decision.");
HZ("ng71",
"Experiment platforms assign users by hashing their id together with the experiment name: the same user always lands in the same bucket (consistent experience, no stored assignments), different experiments hash differently (independent assignments), and the split is close to the target for large numbers of users. Don't use Python's built-in hash for this, because it is randomised per process for strings.",
"Hash the salted key with MD5, take the first 8 hex digits as an integer and reduce it modulo n. To pick a variant, walk the split accumulating percentages and return the first variant whose cumulative total exceeds the bucket. Count assignments with a Counter-like dict.",
"<code>int(hashlib.md5((experiment + ':' + user_id).encode()).hexdigest()[:8], 16) % n</code>; <code>acc = 0; for name, pct in split: acc += pct; if b &lt; acc: return name</code>; <code>out[v] = out.get(v, 0) + 1</code> (start every name at 0).");
HZ("ng72",
"Much of the variation in a metric like spend per user comes from who the users are, not from the treatment. CUPED uses each user's pre-experiment value as a control variable: subtracting θ·(x − x̄) leaves the treatment effect unchanged on average (randomisation balances x) but removes predictable variance, so the same test detects smaller effects or finishes sooner.",
"Compute θ from the sample covariance of x and y divided by the sample variance of x, over all users. Compute the overall mean of x. Adjust every y. For each group, report the means and sample variances of the raw and adjusted values. Variance reduction compares the variance of all adjusted values with that of all raw values.",
"<code>cov = sum((x - mx) * (y - my)) / (n - 1)</code>; <code>var = sum((x - mx) ** 2) / (n - 1)</code>; <code>adj = [y - th * (x - mx) for x, y in pairs]</code>; helper for mean and sample variance; reduction = <code>100 * (1 - var(all_adj) / var(all_y))</code>.");
// ==== data.metrics ====
HZ("xg55",
"Daily and monthly active users measure reach; their ratio, stickiness, measures habit: 0.5 means the average monthly user shows up on half of the days. ARPU (average revenue per user) divides revenue by all users, paying or not, so it reflects both conversion and spend.",
"DAU counts distinct users with an event on exactly that day. MAU counts distinct users in a 30-day window ending on the day. Stickiness divides them, guarding against an empty month. ARPU sums the revenue values and divides by the user count.",
"Blanks, in order: <code>==</code>, <code>day</code>, <code>0.0</code>, <code>values</code>.");
HZ("ml68",
"A funnel measures how many users reach each step of a process (visit, sign up, activate, pay) and where they drop off. A user counts at a step only if they completed every earlier step too, and both 'share of the first step' and 'share of the previous step' are useful views.",
"Build the set of users for each step. Walk the steps intersecting the running set of users who completed all steps so far; record the count, its percentage of the first step's count and of the previous step's count (with safe handling of zeros).",
"<code>has.setdefault(s, set()).add(u)</code>; <code>current = users if current is None else current &amp; users</code>; <code>round(100 * n / first, 1) if first else 0.0</code>; previous percentage is 100.0 for the first step when n &gt; 0.");
HZ("ml69",
"A cohort retention table groups users by when they started and shows what share of each cohort is active in each later period. Reading across a row shows how one cohort decays; reading down a column shows whether newer cohorts retain better; a curve that flattens means a core of users found lasting value.",
"Find each user's first active week (their cohort) and keep a set of all (user, week) activity pairs. For each cohort in order and each offset from 0 to max_offset, compute the percentage of the cohort's users active in cohort week + offset.",
"<code>first[u] = min(first.get(u, w), w)</code>; <code>cohorts.setdefault(w, []).append(u)</code>; <code>round(100 * sum((u, c + k) in active for u in users) / len(users), 1)</code>.");
HZ("ng86",
"Active users change because of four flows: new users arrive, existing users are retained, lapsed users come back (resurrected), and others churn. Separating them shows whether growth is healthy (strong retention) or a leaky bucket refilled by acquisition. The quick ratio, (new + resurrected) / churned, above 1 means growing; mature products aim for well above 1. LTV/CAC compares lifetime value with acquisition cost; around 3 is a common healthy target.",
"Walk periods in order with a set of all users seen before and the previous period's set. For each later period, compute the current set; new = current minus ever-seen; retained = current ∩ previous; resurrected = current minus previous minus new; churned = previous minus current. Then update the sets. LTV is monthly gross profit per user divided by the monthly churn rate (the expected lifetime is 1/churn months).",
"<code>cur = set(active[p])</code>; <code>new = cur - seen</code>; <code>ret = cur &amp; prev</code>; <code>res = (cur &amp; seen) - prev</code>; <code>churn = prev - cur</code>; then <code>seen |= cur; prev = cur</code>.");
// ==== data.etl ====
HZ("xg48",
"Incremental loads move only what changed since the last run, tracked by a watermark. They must not reload rows already loaded, must keep only the newest version when a record changed several times, and must be safe to re-run (idempotent upserts).",
"Using >= re-selects rows stamped exactly at the watermark, which the previous run already loaded. The comparison in latest_per_id keeps the older version instead of the newer one.",
"Change <code>&gt;= watermark</code> to <code>&gt; watermark</code>, and <code>r[\"updated_at\"] &lt; cur[\"updated_at\"]</code> to <code>&gt;</code>.");
HZ("ng73",
"A job is idempotent when running it twice gives the same result as running it once. Appending rows on every run duplicates data when a run is retried; overwriting a whole date partition with freshly computed rows makes retries and backfills safe.",
"Make a shallow copy of the table so the input isn't changed, and set the date's entry to a copy of the new rows. Row count sums partition lengths. Backfill repeatedly applies the partition write with each date's computed rows.",
"<code>out = dict(table); out[date] = list(rows); return out</code>; <code>sum(len(v) for v in table.values())</code>; loop dates with <code>table = write_partition(table, d, compute(d))</code>.");
HZ("za17",
"An upsert merges a batch into a table by key, keeping the latest version of each record by timestamp; deletes arrive as tombstone records that remove the key if they are the newest version. Ties go to the batch, since it is the newer delivery.",
"Load the target records into a dict by key. For each batch record, replace the stored one if there is none or the batch timestamp is at least as large. Finally drop records marked deleted and return the rest sorted by key.",
"<code>latest = {r[key]: r for r in target}</code>; <code>if cur is None or r[ts] &gt;= cur[ts]: latest[r[key]] = r</code>; <code>[r for k, r in sorted(latest.items()) if not r.get('_deleted')]</code>.");
HZ("ml61",
"An incremental load processes only rows changed since the last run (tracked by a watermark), keeps each record's newest version, and upserts into the target. Counting inserts and updates gives a useful health metric.",
"Filter source rows with updated_at above the watermark; for each id keep the row with the greatest updated_at. Copy the target, then for each kept row count it as an update or insert depending on whether the id exists, and set it. The new watermark is the maximum of the old one and the kept rows' timestamps.",
"<code>if r['updated_at'] &gt; watermark and (id not in latest or newer)</code>; <code>out = dict(target)</code>; increment counters; <code>max([watermark] + [r['updated_at'] for r in latest.values()])</code>.");
HZ("ng74",
"Schema drift (new columns, renamed fields, values of the wrong type) is one of the commonest causes of pipeline failures. Robust ingestion validates and coerces each record against the expected schema, routes bad records to a dead-letter queue with a reason (instead of crashing the whole batch or silently dropping data), and reports new columns so the schema can evolve deliberately.",
"For each record, walk the schema columns in sorted order: missing or None values fail required columns and become None for optional ones; present values go through the type's converter, and a failure marks the record as bad. Records with any problem go to the dead list with their index and first reason; others become clean dicts. Unknown keys from all records are collected into a set.",
"Converters: int → reject bool; accept int; accept str matching <code>re.fullmatch(r'-?\\d+', s)</code>; else raise. float → reject bool; accept int/float; for str try <code>float(s)</code>. str → <code>str(v)</code>. Loop with <code>for c in sorted(schema)</code>, <code>try: clean[c] = conv(v) except ValueError: reason = 'bad ' + c</code>.");
// ==== data.quality ====
HZ("xg56",
"Simple tests catch most data incidents: required columns not null, keys unique, data fresh within its SLA, and row counts close to normal. Each must be precise about what counts as a failure, or it either misses problems or cries wolf.",
"The null check uses truthiness, so a legitimate age of 0 is reported as missing. The volume check scales the tolerance by today's count instead of the historical average, so a spike to 160 passes (tolerance 80) and a drop to 55 fails (tolerance 27.5).",
"In <code>null_rows</code>, test <code>r.get(col) is None</code>; in <code>volume_ok</code>, compare with <code>tol * avg</code>.");
HZ("ng87",
"Freshness is often the first data-quality check to add: a pipeline can succeed with no errors but load nothing new, and dashboards keep showing yesterday's numbers. Each table gets an SLA derived from how its consumers use it, and alerts fire when the last successful load is older than that.",
"Parse the times, compute each table's age in hours, and report tables whose age exceeds the SLA with how far over they are. Sort by lateness (worst first) and then by name for ties. The healthy share is the number within SLA divided by the total.",
"<code>age = (now_dt - datetime.strptime(last, fmt)).total_seconds() / 3600</code>; collect <code>(name, round(age - sla, 1))</code> when <code>age &gt; sla</code>; <code>sorted(out, key=lambda x: (-x[1], x[0]))</code>.");
HZ("za24",
"Volume anomaly detection compares each day's row count with recent history: a sudden drop often means a broken upstream, a spike often means duplicates. A z-score rule flags days far from the recent mean in units of standard deviation.",
"For each day with a full window of previous days, compute the mean and population standard deviation of that window. Flag the day if it differs from the mean by more than z standard deviations; if the window had no variation at all, flag any change.",
"<code>prev = counts[i - window:i]</code>; <code>m, s = statistics.mean(prev), statistics.pstdev(prev)</code>; <code>(s == 0 and counts[i] != m) or (s &gt; 0 and abs(counts[i] - m) &gt; z * s)</code>.");
HZ("ml70",
"Declarative data tests (as in dbt or Great Expectations) describe expectations such as not null, unique, within a range, or among accepted values, and report the failing rows so they can be investigated or quarantined.",
"For each check, build its description by joining the parts with ':' and collect the column's values (missing keys as None). Then find failing row indexes: None values for not_null; values appearing more than once for unique; non-null values outside the inclusive range; non-null values not in the accepted list.",
"<code>desc = ':'.join(str(x) for x in chk)</code>; <code>vals = [r.get(col) for r in rows]</code>; <code>Counter(v for v in vals if v is not None)</code> for unique; <code>not lo &lt;= v &lt;= hi</code> for range; <code>v not in set(chk[2])</code> for accepted.");
HZ("ng88",
"Write-audit-publish (WAP) writes new data to a staging location (a branch, a staging table or an unpublished snapshot), runs quality audits there, and only then atomically publishes it to the production table. Consumers never see bad data, and a failed audit leaves production untouched for investigation. Table formats like Iceberg support it with branches and snapshot cherry-picking.",
"Stage by copying prod into a dict keyed by the key column and overwriting with batch rows. Then gather failures in the required order: duplicate batch keys, missing required values, foreign keys outside the allowed set, and the relative change in row count. Publish only if the failure list is empty.",
"<code>staged = {r[key]: r for r in prod}</code>, then <code>staged[r[key]] = r</code> for batch rows; <code>Counter(r[key] for r in batch)</code>; nested loops over <code>enumerate(batch)</code> with <code>sorted(required)</code> and <code>sorted(fks)</code>; <code>change = abs(len(staged) - len(prod)) / len(prod)</code>; <code>sorted(rows, key=lambda r: r[key])</code>.");
// ==== data.warehouse ====
HZ("xg49",
"Row stores (OLTP databases) keep each row together, ideal for reading or writing one record. Column stores (warehouses, Parquet) keep each column together, so an analytical query that sums one column over millions of rows reads only that column, and similar values compress well.",
"Transposing walks each row's key–value pairs and appends values to per-column lists. Summing reads one column list. A column store reads the lengths of only the needed columns; a row store reads every field of every row.",
"Blanks, in order: <code>items</code>, <code>col</code>, <code>needed</code>, <code>len</code>.");
HZ("za18",
"Partitioning a table by date lets the engine read only the files for the dates a query asks for (partition pruning), which can cut the data scanned by orders of magnitude. Filtering on the partition column is what makes it work.",
"Extract each file's date from the directory part of its path (after 'dt=') and keep the files whose date falls in the inclusive range; ISO date strings compare correctly as strings. The scanned sizes sum the pruned files and all files.",
"<code>f.split('/')[0][3:]</code> gives the date; <code>[f for f in files if start &lt;= date &lt;= end]</code>; <code>sum(sizes[f] for f in pruned), sum(sizes[f] for f in files)</code>.");
HZ("ml62",
"A type 2 slowly changing dimension keeps history: when an attribute changes, the current row is closed (valid_to set, current flag cleared) and a new current row starts. Facts can then be joined to the version valid at the time they happened.",
"Copy the rows. For each change, find the customer's current row. If the city is the same, nothing happens. If it differs, close the current row with today's date. If the customer is new or the city changed, add a new current row starting today. Return rows sorted by customer and start date.",
"<code>cur = next((r for r in rows if r['customer'] == customer and r['current']), None)</code>; <code>cur['valid_to'], cur['current'] = today, False</code>; append the new row; <code>sorted(rows, key=lambda r: (r['customer'], r['valid_from']))</code>.");
HZ("ng75",
"Columnar formats compress each column with encodings suited to its data: dictionary encoding replaces repeated strings with small integer codes, run-length encoding collapses repeats (great for sorted columns), and per-block minimum and maximum statistics (zone maps, Parquet row-group stats) let a query skip blocks that can't contain matching rows. Sorting or clustering data on common filter columns makes skipping far more effective.",
"For dictionary encoding, assign each new value the next code as you scan. For RLE, extend the last run when the value repeats, otherwise start a new run. Zone maps are min and max of each block slice. Scanning checks each block's range against the query range, counts matches only in blocks that might contain them, and counts the blocks actually read.",
"<code>idx.setdefault(v, len(idx))</code>; RLE with <code>if out and out[-1][0] == v</code>; <code>[(min(b), max(b)) for b in blocks]</code>; in scan, <code>if mx &lt; lo or mn &gt; hi: continue</code>, else read the block and count <code>lo &lt;= v &lt;= hi</code>.");
