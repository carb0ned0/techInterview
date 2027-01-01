// ==== career.resume ====
HZ("xj15",
"An impact bullet starts with a strong verb and ends with a measurable result. Checking a word against a set is <code>word in SET</code>; checking for a number is <code>any(ch.isdigit() for ch in text)</code>.",
"The verb check uses the WEAK set; the number check looks at the result part; the final sentence ends with the result; the length check compares with the limit argument.",
"Blanks in order: <code>WEAK</code>, <code>result</code>, <code>result</code>, <code>limit</code>.");
HZ("en48",
"Linting means checking each item against simple rules and collecting the problems. Here the rules are: weak first word, no digit, over 30 words, and first-person words. Splitting on spaces and stripping punctuation gives clean words.",
"For each bullet, split into words, make a lowercase version with punctuation stripped, then test the first word against the weak set, test for any digit, count words, and look for I, my or me. Only bullets with at least one issue go into the result, with their index.",
"Loop with <code>enumerate</code>; build the issues list in the rule order; append <code>(i, issues)</code> when it's not empty; return the list.");
HZ("nj22",
"Whole-word matching uses <code>\\b</code> boundaries, so \"js\" doesn't match inside \"jsx\". <code>re.escape</code> protects forms that contain symbols such as \"c++\". Synonyms mean each keyword has several forms; count matches across all of them.",
"For each keyword, build its list of forms (itself plus synonyms), count whole-word matches of each with <code>re.findall</code>, and add them up. A count of 0 means missing; more than 4 means stuffed. The percentage is matched keywords over all keywords.",
"Loop over keywords; total = sum of <code>len(re.findall(pattern, resume, re.I))</code> over forms; collect missing and stuffed; return the rounded percentage (with a zero guard) and the two sorted lists.");
HZ("nj23",
"This is a budget with a guaranteed minimum: first reserve what's mandatory (headings and each role's best bullet), then spend what's left greedily by relevance. Each bullet's cost is 1 or 2 lines depending on its length.",
"Compute the mandatory lines: one per heading plus each role's best bullet. If that's over the budget, raise. Then sort the other bullets by <code>(-relevance, role index, bullet index)</code> and add each one whose cost still fits. Keep the chosen bullets as (role index, bullet index) pairs so you can print them in their original order.",
"Pick each role's best bullet with <code>min(range(n), key=lambda j: (-rel, j))</code>; compute used lines; raise if over; sort the rest; add when <code>used + cost ≤ max_lines</code>; build the output by role, keeping bullets whose index was chosen, in index order.");
// ==== career.learning ====
HZ("xj19",
"Spaced repetition reviews at growing intervals after the first study; <code>start + timedelta(days=d)</code> computes each date. Interleaving mixes topics: round i takes the i-th item of every list that still has one.",
"The schedule adds each interval d; <code>due_on</code> keeps pairs whose date equals the given day; inside the interleave loop, check the length of the current list and move to the next round by adding 1.",
"Blanks in order: <code>d</code>, <code>day</code>, <code>l</code>, <code>1</code>.");
HZ("zb32",
"In the Leitner system, box k is reviewed every <code>2 ** (k − 1)</code> days, so a card is due when the day is a multiple of that. Correct answers move a card up a box (at most 5); wrong ones send it back to box 1.",
"Copy the boxes so you don't change the input. For each card, check whether it's due today; if so, record it as reviewed and move it based on today's result. Cards not due stay where they are.",
"Loop over cards; when <code>day % 2 ** (box − 1) == 0</code>, add to reviewed and set the new box; return the new dict and the sorted reviewed list.");
HZ("zb31",
"SM-2 keeps three numbers per card: ease (starting 2.5), repetitions and the current interval. A passing grade (3 or more) grows the interval; a failing grade resets it to 1 day. The ease changes after every review but never goes below 1.3.",
"For a pass: the first repetition gives 1 day, the second 6 days, later ones <code>round(previous interval × ease)</code>, using the ease from before this review's update. For a fail: repetitions back to 0 and interval 1. Then update the ease with the formula and clamp it.",
"Loop over grades updating (interval, reps) by the rules, then the ease with <code>max(1.3, ease + 0.1 − (5 − g) × (0.08 + (5 − g) × 0.02))</code>, appending the interval each time.");
HZ("nj29",
"This is the \"reorganise string\" problem. A valid order exists exactly when no topic has more than half the items (rounded up). When it exists, always taking the topic with the most remaining items (other than the previous one) never gets stuck.",
"Check the condition first and return None if it fails. Then repeat until everything is used: choose the best topic with <code>min(candidates, key=lambda t: (-left[t], t))</code> among those with items left and not equal to the previous; take one and record it.",
"Copy the counts; compute the total and check <code>max ≤ (total + 1) // 2</code>; loop total times choosing as above; return the list. A heap makes each step O(log k), but with at most 26 topics a simple scan is fine.");
// ==== career.projects ====
HZ("xj16",
"\"At least 10 tests\" fails only below 10, so the comparison is <code>&lt; 10</code>. Case-insensitive matching means lowercasing the section names before comparing. \"All of the sections\" is <code>all(...)</code>, not <code>any(...)</code>.",
"P1 has exactly 10 tests but is told to write more. Its README sections are capitalised, so none match the lowercase names. And P3's README has only two of the four sections, but <code>any</code> accepts it.",
"Use <code>&lt; 10</code>, build <code>sections = {s.lower() for s in ...}</code>, and use <code>all(n in sections for n in README_NEEDS)</code>.");
HZ("zb26",
"Scoring ideas with a formula, then sorting: set intersection counts covered skills, a boolean adds a bonus, and integer division turns weeks into a penalty per four weeks.",
"For each idea compute <code>2 × |skills ∩ target| + (3 if deployed else 0) − weeks // 4</code>. Sort the (name, score) pairs by score descending, then name.",
"Build the list of pairs and return <code>sorted(out, key=lambda x: (-x[1], x[0]))</code>.");
HZ("zb25",
"A README checklist is a set of independent text tests: headings are lines starting with \"#\", an image is <code>![</code>, a link is http:// or https://. Case-insensitive tests lowercase the text first.",
"Split into lines and collect the lowercased heading lines. The title needs a line starting with \"# \"; install and usage look only at headings; screenshot, tests, license and demo link look anywhere in the text.",
"Run each test, append the name of each missing item, and return the sorted list.");
HZ("nj24",
"Must-haves first, keeping input order, is a stable sort on <code>not must_have</code>. Filling weeks one after another without going back is \"next fit\": keep the days left in the current week and open a new week when a feature doesn't fit.",
"Validate each feature's length first. Walk the ordered features; if the current week has room, add it there; otherwise open a new week. Record the week number every time you place a must-have; the last one recorded is the MVP week.",
"Sort; start <code>weeks = []</code> and <code>left = 0</code>; for each feature, raise if too long, open a week when <code>days &gt; left</code>, append, subtract, and update mvp_week for must-haves; return both.");
HZ("nj25",
"A token bucket allows short bursts (up to capacity) but limits the average rate. You don't need a timer: when a request arrives, add <code>(now − last) × rate</code> tokens, capped at capacity, then decide.",
"Keep a dict user → (tokens, last_time), starting at (capacity, first request time). On each request: refill based on the elapsed time, update last_time, and allow the request if tokens ≥ 1 (subtracting 1), otherwise deny. Different users never affect each other.",
"For each (t, user): get or create the state; <code>tokens = min(capacity, tokens + (t − last) × rate)</code>; append <code>tokens &gt;= 1</code>; subtract 1 when allowed; store (tokens, t).");
// ==== career.network ====
HZ("xj17",
"An easy-to-answer ask is short and specific: who you are writing to, which job (with a link), why you fit in one or two lines, the question, and a way to say no comfortably.",
"The fit check allows at most two lines; the greeting uses the person's name; the ask argument goes after the fit lines and before the easy out; the word check compares with the limit.",
"Blanks in order: 2, <code>name</code>, <code>ask</code>, <code>limit</code>.");
HZ("zb27",
"Follow-up scheduling is date arithmetic: the next contact date is the last contact plus a gap that depends on relationship strength. <code>date.fromisoformat</code> parses ISO dates, and <code>timedelta(days=n)</code> adds days.",
"For each contact compute the due date; it's due if that date is on or before today, and the days overdue are today minus the due date. Sort the due ones by most overdue first, then name.",
"Parse today; loop; append <code>(name, (today − due).days)</code> when <code>due ≤ today</code>; return <code>sorted(out, key=lambda x: (-x[1], x[0]))</code>.");
HZ("zb28",
"Each problem with a cold message is a separate text test on the message or its lowercase version: word count, personal details, a question mark, a big ask without a small one, and attachments.",
"Lowercase once. \"Not personal\" needs neither the name nor the company. \"Big ask\" applies when the message asks for a referral or job and doesn't also offer a short call or chat. Collect every problem that applies.",
"Run the five checks in turn, appending each problem name, and return the sorted list.");
HZ("nj26",
"Ranking by a points formula: a base score for the connection to the company, a bonus for relationship strength, and a bonus for recency. Contacts with no connection to the company are filtered out before scoring.",
"Compute the base: 5 for current, 3 for former, otherwise skip. Add the strength bonus from a dict and 1 if <code>(today − last).days ≤ 180</code>. Then sort by <code>(-score, name)</code>.",
"Parse today once; loop over contacts; skip when base is 0; append (name, score); return the sorted list.");
HZ("nj27",
"Shortest chains in an unweighted graph come from breadth-first search. Because knowing is mutual, add each listed pair in both directions. To break ties alphabetically, visit neighbours in sorted order and compare candidate paths at the first level where the company appears.",
"BFS level by level from me, keeping the path to each discovered person (the first discovery, with sorted neighbours, is the alphabetically smallest shortest path). When a level contains people from the company, return the smallest of their paths.",
"Build an adjacency dict of sets; if I work there, return [me]; frontier = [[me]]; repeat: build the next frontier by extending each path with unseen neighbours in sorted order; collect paths ending at the company; return min of them if any; stop with None when the frontier is empty.");
// ==== career.process ====
HZ("xj21",
"A process timeline is a sum of stage lengths and the waits between them. Membership tests (<code>s not in known</code>) filter the questions. The next item in a list is at index i + 1. Subtracting two dates gives a timedelta with <code>.days</code>.",
"The wait is looked up for the same stage s as the duration; questions are only for stages not in the known set; the next stage is one position along; preparation time runs from today to the onsite.",
"Blanks in order: <code>s</code>, <code>known</code>, <code>1</code>, <code>today</code>.");
HZ("zb35",
"A funnel counts how many applications reached each stage. Reaching a stage implies reaching every earlier one, so each application adds 1 to every stage up to the one it reached. A rejection at a stage still counts as reaching that stage.",
"Strip the \"rejected_at_\" prefix to find the stage reached, get its index, and add 1 to every count up to it. Then compute each stage's percentage of the previous stage, with None for the first and 0 if the previous count is 0.",
"Loop over applications with <code>removeprefix</code> and <code>STAGES.index</code>; fill the counts; build the list of (stage, count, pct) and return it.");
HZ("zb36",
"Working backwards from a target date: each company's process should start <code>target − length</code> days. If that's already in the past, the earliest start is today, so the offer comes later than the target.",
"Parse the target and today. For each company, start = max(today, target − length), and the expected offer = start + length. Return the results sorted by company with ISO strings.",
"Use <code>date.fromisoformat</code> and <code>timedelta(days=n)</code>; build tuples (company, start.isoformat(), offer.isoformat()); return them sorted.");
HZ("nj32",
"Choosing one option per company with no conflicts is a constraint search; backtracking handles it: choose a slot, recurse to the next company, and undo the choice if it leads nowhere. Two half-open intervals on the same day overlap when <code>s1 &lt; e2 and s2 &lt; e1</code>.",
"Order companies alphabetically and each one's slots by (day, start). The recursive function takes the index of the next company and the slots already chosen; it tries each slot that doesn't overlap any chosen one.",
"Write <code>overlaps(a, b)</code>; <code>go(i)</code>: return True when every company has a slot; for each sorted slot of company i without conflicts, record it, recurse, and remove it on failure. Return the dict if <code>go(0)</code> succeeds, else None.");
// ==== career.trends ====
HZ("xj20",
"Counting only certain keys means looping over the question list and using <code>answers.get(q)</code>, which also treats missing ones as False. \"3 or 4\" includes 3, so the comparison is ≥ 3. Looking up a key that may be missing needs <code>.get</code>.",
"<code>sum(answers.values())</code> counts extra keys like \"nice logo\". With <code>&gt; 3</code>, three yeses that include solving our problem become \"assess\" instead of \"trial\". And <code>answers[\"solves our problem\"]</code> crashes when that answer is missing.",
"Use <code>sum(1 for q in QUESTIONS if answers.get(q))</code>, <code>yes &gt;= 3</code>, and <code>answers.get(\"solves our problem\")</code>.");
HZ("zb33",
"Growth is (this year − last year) / last year × 100. A skill with no postings last year has undefined growth, so it's labelled \"new\". Mixed sorting (labels and numbers) is easiest with a key tuple that puts \"new\" in its own first group.",
"Skip skills below min_count this year. Compute growth or \"new\". Sort with a key like <code>(0, 0, name)</code> for new skills and <code>(1, -growth, name)</code> for the rest, so new comes first and the others go from fastest growing down.",
"Build the list of (skill, growth); return it sorted with that key.");
HZ("zb34",
"Two questions: how many postings you're a good match for (you have at least 70% of the listed skills), and which skills you lack are asked for most often. Set intersection answers the first; a Counter of skills across postings answers the second.",
"For each posting, compare <code>len(set(p) &amp; mine)</code> with 0.7 × the number of listed skills. Count each skill once per posting with <code>set(p)</code>. The missing list is the counted skills you don't have, sorted by count descending then name, cut to <code>top</code>.",
"Handle no postings; count the matching postings; build the Counter; sort and slice the missing skills; return the rounded percentage and the list.");
HZ("nj30",
"Grouping near-duplicates needs a normal form: the same story should produce the same key however it's worded. Lowercasing, replacing punctuation with spaces (<code>re.sub(r\"[^a-z0-9]+\", \" \", s)</code>), removing stop words and sorting the words gives a key that ignores order and filler.",
"Build a dict from key to (first title, set of sources). Distinct sources come from the set, so the same source repeating a story doesn't count twice. Then filter by min_sources and sort by <code>(-count, title)</code>.",
"Write <code>norm(title)</code> returning a tuple of sorted words; loop over items, <code>setdefault</code> the group with the first title, add the source; build and sort the result list.");
HZ("nj31",
"This is the 0/1 knapsack problem: each item is taken whole or not at all. Greedy by value per hour fails (in the third test, the best ratio item a blocks the better pair b + c). With at most 15 items, trying all 2¹⁵ subsets is fast; for larger inputs dynamic programming over hours is the standard solution.",
"For each subset compute total hours and value; skip it if it's over budget. Compare candidates with the tuple <code>(-value, hours, sorted names)</code>: the smallest tuple satisfies all three rules in order.",
"Loop over sizes and <code>itertools.combinations</code>; compute the totals; keep the best tuple; return its names, value and hours.");
// ==== career.levels ====
HZ("xj18",
"Floor division <code>//</code> drops the fraction, so rounding to one decimal afterwards keeps nothing. \"Below\" is strictly less than. Sorting lowest first uses the rating itself as the key, not its negative.",
"The average of R is 13/5 = 2.6, but floor division gives 2. A rating of exactly 3 meets the bar, yet <code>&lt;=</code> counts it as a gap. <code>focus</code> sorts by negative rating, so it returns the strongest criteria.",
"Use <code>/</code>, <code>r &lt; need</code>, and the key <code>(x[1], x[0])</code>.");
HZ("zb30",
"A promotion packet needs enough evidence per competency and impact numbers for each item. Counting per competency is a dict tally initialised with every competency at 0.",
"Loop over items and add 1 to each competency the item shows (ignore unknown ones). Gaps are competencies with fewer than <code>need</code> items; weak items are those whose impact is None.",
"Initialise counts, tally, then return the sorted gaps and the sorted titles with no impact number.");
HZ("zb29",
"Each scope maps to a level number. \"At least 2 pieces of evidence at that level or above\" is a cumulative count: higher-scope work also counts as evidence for lower levels.",
"Try levels from the highest down; for each, add up the counts of all evidence whose scope level is at least that level. The first level with a total of 2 or more is the answer; if none qualifies, it's insufficient.",
"Loop <code>for L in range(5, 0, -1)</code>, compute <code>sum(c for s, c in evidence if LV[s] &gt;= L)</code>, return (L, NAMES[L]) when it's ≥ 2, and (0, \"insufficient\") after the loop.");
HZ("nj28",
"Parse each line with a regular expression such as <code>^(\\d{4})-(\\d{2})-\\d{2} \\[([^\\]]+)\\] (.+)$</code>. The quarter of month m is <code>(m − 1) // 3 + 1</code>. Listing every quarter between two quarters is easiest with a single number per quarter (year × 4 + quarter − 1).",
"Group counts in a dict of dicts. Remember the smallest and largest quarter numbers seen, then walk from one to the other and keep those without an impact count. For the top list, search each entry's text for a number followed by % and sort by <code>(-abs(pct), line order)</code>.",
"Loop with an index; skip and count non-matching lines; update per_quarter and the quarter range; collect (index, text, pct) when a percentage is found; build quiet by walking the range; sort and cut the top list to 3; return the dict.");
// ==== career.onboarding ====
HZ("xj22",
"\"Longer than the time-box\" is strictly greater. The silent list should hold the tasks where you did <i>not</i> ask. With no long stucks there's nothing to fault, so the percentage is 100.",
"\"naming\" at exactly 45 minutes is wrongly counted as long. The silent list keeps tasks where <code>a</code> is True, the opposite of what's wanted. And a log with no long stucks reports 0% instead of 100%.",
"Use <code>m &gt; timebox</code>, <code>if not a</code>, and <code>else 100</code>.");
HZ("zb37",
"A 30-60-90 plan maps each kind of task to a phase: learning and meeting people first, shipping in the middle, improving and leading last. A dict from kind to bucket with a default for unknown kinds does the mapping.",
"Start with three empty lists keyed 30, 60 and 90, then append each task's name to its bucket in input order. <code>dict.get(kind, 60)</code> sends unknown kinds to 60. <code>balance</code> just finds the empty buckets.",
"<code>plan_30_60_90</code>: loop and append; return the dict. <code>balance</code>: return <code>sorted(k for k, v in plan.items() if not v)</code>.");
HZ("zb38",
"Ordering by priority, then name, is a sort with a tuple key. The priority comes from rules checked in order: your manager, your teammates, other teams' tech leads, product managers, everyone else.",
"Write a helper that returns 0–4 for a person by checking the rules in order (the manager rule needs both your team and the manager role). Sort by <code>(priority, name)</code>, then count the distinct teams among the first five.",
"Helper <code>prio(p, my_team)</code>; <code>order = sorted(people, key=lambda p: (prio(p, my_team), p[\"name\"]))</code>; return the names and <code>len({p[\"team\"] for p in order[:5]})</code>.");
HZ("nj33",
"Version history is a map of expertise: authors with many commits in an area are good people to ask. The bus factor measures concentration: how few people hold most of the knowledge. Counting each commit once per area needs a set of the commit's areas.",
"For each commit, turn every path into its area (the directory parts, cut to <code>depth</code>, or \".\") and take the set. Add 1 to <code>counts[area][author]</code> for each area in the set. Then for each area, sort authors by <code>(-count, name)</code>: the first is the owner, and the bus factor is how many you take from the front before reaching half the total.",
"Write <code>area(path)</code> using <code>path.split(\"/\")[:-1][:depth]</code>; build a dict of Counters; for each area compute total, the sorted authors, the owner and the bus factor by accumulating counts until <code>2 × running ≥ total</code>.");
