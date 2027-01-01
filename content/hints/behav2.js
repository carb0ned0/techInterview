// ==== behav.leadership ====
HZ("xj11",
"\"By\" a week includes that week, so the comparison is ≤. Rounding uses <code>round()</code>; floor division always rounds down. When sorting by a boolean, False comes before True, so to put allies first the key must be False for them.",
"With <code>&lt;</code>, infra (week 3) isn't counted at week 3. With <code>//</code>, 2 of 3 teams becomes 66 instead of 67. The key <code>(t in allies, t)</code> puts teams with allies last.",
"Use <code>w &lt;= week</code>, <code>round(100 * len(adopted) / len(teams))</code>, and the key <code>(t not in allies, t)</code>.");
HZ("zb17",
"A RACI matrix needs exactly one Accountable person and at least one Responsible person per task. Counting letters per task and counting R's per person are both simple tallies.",
"For each task, count the A's among its letters: 0 is \"no A\", more than 1 is \"multiple A\". Separately check that \"R\" appears. For overload, loop over all tasks and count how many times each person holds an R.",
"<code>raci_problems</code>: collect (task, problem) pairs and return them sorted. <code>overloaded</code>: build a dict person → R count and return the sorted people above the limit.");
HZ("zb18",
"Proportional allocation in whole units uses the largest remainder method: give each person the floor of their exact share, then hand out the leftover units to the largest fractional parts. Working in half-hour units turns it into whole numbers.",
"Convert hours to half-hour units. Each mentee's exact share is units × weight / total weight; the floor is their base allocation. The leftover units go one each to the mentees with the largest remainders, alphabetical on ties.",
"Compute units; for each mentee <code>units * w // total</code> is the floor and <code>units * w % total</code> the remainder (whole numbers, so ties stay exact); left = units − sum of floors; sort mentees by (−remainder, name) and add one unit to the first <code>left</code> of them; return each mentee's units / 2 in the original order.");
HZ("nj17",
"The critical path is the longest chain through the dependency graph: any delay on it delays the whole project. Each task's earliest finish is <code>days + max(finish of dependencies)</code> (0 when there are none), computed with memoised recursion or in topological order.",
"Compute earliest finishes with a depth-first search that detects cycles (an in-progress state) and unknown names. The project finishes at the maximum earliest finish. Walking back from the last-finishing task to its latest-finishing dependency retraces the chain that set that date.",
"Write <code>ef(t)</code> with memo and an active set; compute it for every task; pick the end task with <code>min(tasks, key=lambda t: (-finish[t], t))</code>; loop back through dependencies the same way; reverse the path.");
// ==== behav.ambiguity ====
HZ("xj12",
"Cutting scope in priority order is a greedy pass with a running budget. Offering two options (on time with less, or later with more) lets the stakeholder make the trade-off. Assumptions are tracked as (text, confirmed) pairs.",
"A feature fits if its days are at most the remaining capacity, and taking it uses those days. The later option runs the same pass with the extra days added; what it adds is whatever isn't in the on-time plan. Unconfirmed assumptions are those whose flag is False.",
"Blanks in order: <code>capacity</code>, <code>days</code>, <code>extra_days</code>, <code>now</code>, <code>ok</code>.");
HZ("zb19",
"RICE = reach × impact × confidence / effort. A non-positive effort makes the score meaningless, so it should raise <code>ValueError</code>. Sorting by <code>(-score, name)</code> gives highest first with alphabetical ties.",
"Validate effort for each item before dividing, compute and round the score to 1 decimal, collect (name, score) pairs, then sort.",
"Loop over the tuples; raise if effort ≤ 0; append (name, round(score, 1)); return <code>sorted(out, key=lambda x: (-x[1], x[0]))</code>.");
HZ("zb20",
"The Eisenhower matrix sorts tasks by two yes/no questions: urgent (due in 2 days or less) and important (impact 4 or more). Each combination maps to one box: do, schedule, delegate, drop.",
"Sort the tasks by due date then name first, so every box's list comes out in the right order automatically. For each task compute the two booleans and pick the box.",
"Start a dict with the four empty lists; loop over <code>sorted(tasks, key=lambda t: (t[1], t[0]))</code>; append the name to the right box; return the dict.");
HZ("nj18",
"Reversible decisions can be corrected cheaply, so speed wins. For irreversible ones, compare the cost of a wrong choice with the cost of delay: if being wrong costs far more than a few days' delay, investigate first.",
"Loop once: reversible → \"decide now\"; otherwise apply the 10× rule. Collect irreversible decisions separately and sort them by <code>(-cost_if_wrong, name)</code>.",
"Build the advice dict and a list of (name, cost_if_wrong) for irreversible ones; return the dict and the names in sorted order.");
HZ("nj19",
"The expected value of an option is the probability-weighted average of its payoffs. With perfect information you'd pick the best option separately in each scenario, so its value is Σ probability × (best payoff in that scenario). The difference is the most it's worth paying to find out first.",
"<code>best_option</code> computes each option's EV and takes the max with alphabetical ties. <code>value_of_information</code> computes the perfect-information value and subtracts the best EV. A spike is worth it when it costs less than that difference.",
"EV: <code>sum(probs[s] * pay[s] for s in probs)</code>. Best: <code>min(options, key=lambda o: (-ev(o), o))</code>. Perfect: <code>sum(p * max(options[o][s] for o in options) for s, p in probs.items())</code>. Round at the end.");
// ==== behav.amazon ====
HZ("xj8",
"A story matrix is a dict from value to the stories that show it. Gaps are values with too few stories; overuse is a story claiming too many values (likely stretched). When choosing stories for a loop, prefer unused ones so interviewers hear different stories.",
"The membership test checks the value is one of the matrix keys; the gap test compares the count with <code>need</code>; overuse compares the number of distinct values with <code>limit</code>; fresh stories are those not in the <code>used</code> set.",
"Blanks in order: <code>m</code>, <code>need</code>, <code>limit</code>, <code>used</code>.");
HZ("zb14",
"Coverage questions are counting questions: how many stories cover each principle. <code>collections.Counter</code> counts them in one pass; using <code>set(ps)</code> stops a story counting twice for the same principle.",
"Count principle occurrences across all stories. Uncovered principles have count 0, thin ones exactly 1, both only among the needed principles. Overused stories are those with more than three principles, checked per story.",
"Build the Counter, then three sorted lists: needed with count 0, needed with count 1, and stories whose principle list is longer than 3. Return them as a tuple.");
HZ("zb13",
"Scoring by keywords means counting how many of a principle's keywords appear in the story (distinct keywords, case-insensitive substring). Sorting by a tuple <code>(-score, name)</code> gives highest scores first with alphabetical ties.",
"Lowercase the story once. For each principle compute the number of its keywords present; drop principles with score 0; sort the rest by score descending then name and keep the first two.",
"Build a list of (principle, score), filter score ≥ 1, sort with <code>key=lambda s: (-s[1], s[0])</code>, return the first two.");
HZ("nj12",
"Parsing semi-structured text is a job for a regular expression with capturing groups: one set for the old value (optional $, number, optional k/M, optional unit) and one for the new value, then the percentage in brackets. Unit conversion means multiplying both values to a common unit before comparing.",
"Use a pattern like <code>from\\s+\\$?([\\d.]+)\\s*([kM]?)\\s*(ms|s|min)?\\s+to\\s+\\$?([\\d.]+)\\s*([kM]?)\\s*(ms|s|min)?.*?\\((\\d+)%\\)</code>. Turn each side into a number with a multiplier table (k, M) and a unit table (ms 1, s 1000, min 60000). The actual change is the absolute difference over the old value.",
"For each claim: search the pattern; if no match, add (i, None, None); otherwise convert both sides, compute actual, and add (i, stated, actual) when <code>abs(stated − actual) &gt; 1</code>. Return the list.");
// ==== behav.feedback ====
HZ("xj13",
"<code>re.search(pattern, text, re.I)</code> ignores case. A suggested fix is phrased as a question, so strip any trailing \"?\" or \".\" and add one \"?\". \"14 or more days\" includes exactly 14.",
"\"Sloppy\" with a capital S isn't caught without the case flag. The fix is appended as given, without the question mark the format needs (and a fix that already ends in \"?\" must not get two). Feedback received exactly 14 days ago is skipped because of <code>&gt;</code>.",
"Add <code>re.I</code>; append <code>f\" {fix.rstrip('?.')}?\"</code>; compare with <code>&gt;= 14</code>.");
HZ("zb22",
"Classifying comments by keywords in a priority order: blocking words first (they matter most), then questions (ending with \"?\"), then suggestions, then praise, else other. A dict of counts only includes categories that appear.",
"Write a helper that returns the category of one comment, checking the rules in the stated order on the lowercased text. Then tally the categories and collect the blocking comments in order.",
"Helper <code>kind(c)</code>; in <code>triage</code>, loop over comments, update <code>counts[k] = counts.get(k, 0) + 1</code> and append to the blocking list when needed; return both.");
HZ("zb21",
"Situation-Behaviour-Impact names when it happened, the observable action and its effect. Words like always, never, attitude or lazy are judgements, not behaviour, so the function rejects them with a whole-word, case-insensitive regex.",
"Check the behaviour for the vague words first and raise if any appear. Then strip a trailing full stop from each part and fill the template; if there's a request, strip its trailing punctuation and add it as a question.",
"<code>re.search(r\"\\b(always|never|attitude|lazy)\\b\", behavior, re.I)</code> → raise; build the f-string; append the request part when given; return the text.");
HZ("nj20",
"Aggregating qualitative feedback: count how many <i>different</i> people raise a theme (a set of reviewers per theme) and how each mention leans, using cue words in the same sentence. A theme raised by one person is an opinion; raised by several, it's a pattern.",
"Split each text with <code>re.split(r\"[.!?]\", text)</code> and lowercase each sentence, and the words you look for. For every theme whose keyword appears, add the reviewer to that theme's set and classify the sentence: negative cues first, then positive. Keep only themes with at least k reviewers, sort the rows, then choose the focus among rows with negatives.",
"Keep dicts theme → set of reviewers, theme → negatives, theme → positives; fill them sentence by sentence; build rows; sort by <code>(-reviewers, -negatives, theme)</code>; focus = <code>min</code> over rows with negatives by <code>(-neg, -reviewers, theme)</code>, or None.");
// ==== behav.weakness ====
HZ("xj14",
"A percentage change is (difference) ÷ (starting value) × 100. Whether a smaller number is better (bugs, missed goals) or a bigger one is (demos given) decides the sign of the difference. A disguised strength is caught by checking the weakness text against a list.",
"The division uses the starting value; the cliché check loops over the DISGUISED tuple; <code>progress</code> must receive the same direction flag the caller passed; the steps are joined into one sentence.",
"Blanks in order: <code>before</code>, <code>DISGUISED</code>, <code>lower_is_better</code>, <code>steps</code>.");
HZ("zb23",
"A weakness answer is judged on four things: it's not a disguised strength, it shows action, it has measurable evidence, and it isn't a core skill for the role. Each can be checked with phrase lists on the lowercased answer.",
"Lowercase once. Humblebrag: any of the cliché phrases. No action: none of the action words. No evidence: no digit anywhere. Core skill: a core-skill word together with \"bad at\" or \"can't\". Collect the problems that apply.",
"Run the four checks in turn, appending each problem name, and return the sorted list.");
HZ("zb24",
"Scheduling learning back to back is a running total: each skill starts in the week where its first hour falls and ends in the week where its last hour falls, <code>ceil(cumulative / hours_per_week)</code>.",
"Keep only skills you don't have and sort them by importance descending, then hours ascending (then name). Track the hours done so far: the start week is <code>done // hours_per_week + 1</code> before adding the skill's hours, and the end week uses the new total.",
"Sort the missing skills with key <code>(-importance, hours, name)</code>; loop with a running <code>done</code>; append (skill, start, end); return the plan.");
HZ("nj21",
"Month arithmetic is easy with a single number per month (<code>year * 12 + month - 1</code>) and a helper to turn it back into text. Job length with both ends included is end − start + 1. Gaps are found by sorting jobs by start and tracking the latest end so far, which handles overlapping jobs.",
"Convert every job to (start, end) numbers, using today for current jobs. Walk the jobs sorted by start: if a start is more than one month after the latest end so far, the months in between are a gap; keep it if it's longer than 3. Overlaps: every pair whose ranges intersect (<code>max(starts) ≤ min(ends)</code>). Tenure and short stints come from each job's length.",
"Write <code>num()</code> and <code>txt()</code>; build the list of (company, start, end, is_current); compute gaps with a running <code>last_end</code>; compute overlaps with a double loop; average the lengths; collect short finished jobs; return the dict.");
// ==== behav.salary ====
HZ("xj10",
"Your anchor is evidence-based: the stronger of market data and a real competing offer. <code>math.ceil(x / step) * step</code> rounds up to a multiple of step. Deciding the walk-away and target numbers in advance means the call itself is easy.",
"The max compares the market midpoint with the competing offer; the rounding divides by step; acceptance compares with the target; the band between walk-away and target returns \"negotiate\"; the script names the ask.",
"Blanks in order: <code>competing</code>, <code>step</code>, <code>target</code>, <code>\"negotiate\"</code>, <code>ask</code>.");
HZ("nj15",
"Total compensation adds salary, bonus, the equity that vests this year and any joining bonus. A missing key is handled with <code>dict.get(key, 0)</code>.",
"Year one equity is the grant divided by the number of vesting years. <code>rank</code> computes the total for each named offer and sorts by the negative total, then the name.",
"<code>first_year</code>: return the rounded sum. <code>rank</code>: <code>sorted(((n, first_year(o)) for n, o in offers.items()), key=lambda x: (-x[1], x[0]))</code>.");
HZ("en49",
"Yearly compensation = base (growing by the raise each year from year 2) × (1 + bonus) + the equity that vests that year, plus the joining bonus in year 1 only. Compound growth is <code>base × (1 + raise) ** y</code> for year index y from 0.",
"Loop over four years with y from 0: compute the year's base, add the bonus as a multiple of base, add <code>equity × vesting[y]</code>, and add sign_on only when y is 0. Round each year. <code>compare</code> sums each offer's four years and sorts by the total descending.",
"<code>yearly_comp</code>: build and return the list of four rounded totals. <code>compare</code>: <code>sorted({name: sum(yearly_comp(o))}.items(), key=lambda kv: -kv[1])</code>.");
HZ("nj16",
"A cliff means the vested amount jumps from 0 to a quarter at month 12, then grows linearly to the full grant at month 48. With several grants starting at different months, each one runs its own schedule and the totals add up.",
"Write the one-grant formula: elapsed months, zero before the cliff, otherwise <code>amount × min(elapsed, 48) / 48</code>. <code>vested</code> sums it over grants. Year equity is a difference of two vested totals. Leaving costs everything granted minus what has vested.",
"Implement a helper for one grant; <code>vested</code> = round(sum of the helper); <code>year_equity</code> = vested(12y) − vested(12(y − 1)); <code>leave_cost</code> = sum of amounts − vested(month).");
