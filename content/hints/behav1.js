// ==== behav.explain ====
HZ("xj1",
"The shape is headline → signpost → points → check-in, with two or three points at most. <code>enumerate</code> gives each point's position from 0, which matches the list of ordinal words. <code>' or '.join(list)</code> glues options together with \" or \".",
"The first line is the headline itself; the signpost needs the number of points; each point sentence picks its ordinal word by the loop index; the last line is the check-in argument. The narration joins the list of options.",
"Blanks in order: the maximum number of points (3), <code>headline</code>, <code>len(points)</code>, <code>i</code>, <code>check</code>, and <code>options</code>.");
HZ("zb1",
"Regular expressions can match whole words with <code>\\b</code> boundaries and ignore case with <code>re.I</code>. <code>re.escape</code> makes a term with spaces or symbols safe to put in a pattern.",
"Some jargon terms contain other terms (\"p99 latency\" contains \"latency\"), so replace longer terms first. Check with <code>re.search</code> whether a term appears before replacing it, and record it if it does.",
"Sort the glossary keys by length, longest first. For each term build <code>\\b + escaped term + \\b</code>; if it's found (ignoring case), add it to the found list and substitute its plain version. Return the new text and the sorted found list.");
HZ("zb2",
"Sentences can be split on <code>[.!?]</code> with <code>re.split</code>; empty pieces are dropped. Words can be found with <code>re.findall</code>. Syllables are estimated as groups of vowels, with a silent final \"e\" removed.",
"Count words and sentences separately, then the average is words / sentences. A word is \"long\" when its estimated syllable count is 3 or more; the percentage is long words / all words. Write the syllable estimate as its own helper so it's easy to test.",
"Helper: count <code>[aeiouy]+</code> groups, subtract 1 if the word ends in \"e\" and the count is above 1, never below 1. Main: split sentences, find lowercase words, count long words, and return the four values with the average rounded to 1 decimal and the percentage to a whole number.");
HZ("nj1",
"\"Every term after its prerequisites\" is a topological order. A depth-first search that appends a node only after visiting all its children (post-order) produces one. Cycle detection needs three states: not visited, in progress, done.",
"Start the search at the target. A known term stops the search there, so its prerequisites are never reached through it. Visiting prerequisites in sorted order makes the result deterministic, and the \"done\" state stops a shared prerequisite being listed twice. Meeting a term that is still \"in progress\" means you went round a circle.",
"Write <code>visit(t)</code>: return if t is known or done; raise if t is in progress; mark it in progress; visit each prerequisite in sorted order; mark it done and append it. Call <code>visit(target)</code> and return the list.");
// ==== behav.tellme ====
HZ("xj3",
"Speaking time is words ÷ words-per-minute × 60. To take the most important items first, sort indexes by a key that is the negative priority; Python's sort is stable, so equal priorities stay in their original order.",
"Start with the time of the present and future sentences, then go through the past highlights by priority, keeping each one that still fits under the limit. Afterwards, sort the kept indexes so the story is told in its original order, and put the present sentence first.",
"Blanks in order: 60, <code>-past[i][1]</code>, <code>limit</code>, <code>keep</code>, <code>present</code>.");
HZ("zb3",
"Speaking time in seconds is words ÷ words per minute × 60. A spoken self-introduction should land between about 45 and 120 seconds.",
"Count words with <code>split()</code> (which also handles the empty string), convert to seconds and round, then compare the seconds with the two thresholds to choose the verdict.",
"Compute <code>words = len(text.split())</code>, <code>secs = round(words / wpm * 60)</code>, then return \"too short\" under 45, \"too long\" over 120, otherwise \"good\", together with words and secs.");
HZ("zb4",
"Tagging means checking each sentence against keyword patterns in a fixed priority order (future, then present, then past). Whole words with <code>\\b</code> and <code>re.I</code>. Merging consecutive repeats turns a tag list into the sequence of sections.",
"Tag every sentence with the first pattern that matches, or None. Then drop the Nones and collapse runs of the same tag (<code>present, past, past</code> → <code>present, past</code>). The pitch is in order exactly when the collapsed sequence equals present, past, future.",
"Keep a list of (tag, pattern) in priority order; for each sentence use <code>next(...)</code> to find the first match or None. Build the collapsed sequence by appending a tag only when it differs from the last one. Return the tags and the comparison.");
HZ("nj4",
"Coverage counts distinct keywords, so two highlights that mention the same keyword don't add up; that's why choosing greedily by \"most keywords per word\" can go wrong. With n ≤ 12 there are at most 4 096 subsets, so trying them all is fast. <code>itertools.combinations</code> lists subsets of each size in index order.",
"Precompute each highlight's set of covered keywords and its word count. For each subset within budget, the coverage is the size of the union of its sets. Compare candidates with the tuple <code>(-coverage, words, indexes)</code>: the smallest tuple is the best by all three rules at once.",
"Loop r from 0 to n and over <code>combinations(range(n), r)</code>; skip subsets over budget; compute the union and the tuple; keep the smallest tuple; return its index list.");
// ==== behav.whyus ====
HZ("xj4",
"A case-insensitive substring test lowercases <i>both</i> strings. Clichés are stored in lowercase, so the part has to be lowercased before checking. The answer should contain all three parts.",
"<code>is_specific</code> lowercases the part but compares it with names that start with a capital, so \"Ledgerly\" never matches. The cliché check compares lowercase clichés with the original text, so \"Great culture\" slips through. And the joined answer forgets the link.",
"Use <code>n.lower() in low</code>, <code>c in part.lower()</code>, and <code>f\"{them} {you} {link}\"</code>.");
HZ("zb5",
"Picking the best match is an arg-max: keep the best candidate so far and its score. Case-insensitive counting means lowercasing the text before <code>str.count</code>. Iterating titles in sorted order makes ties go to the alphabetically first one automatically.",
"For each value, score every story by adding up how often each keyword appears in its lowercased text. Replace the best only when a score is strictly higher, starting from a best score of 0, so stories with no hits never win and the value maps to None.",
"Loop over values; inside, loop over <code>sorted(stories)</code>, compute the score, and update (best, best_score) on a strictly higher score. Store best for the value and return the dict.");
HZ("zb6",
"Specificity can be approximated by counting concrete things (company terms you mention and numbers); genericness by counting clichés. <code>re.findall(r\"\\d+(?:\\.\\d+)?\", text)</code> finds numbers.",
"Lowercase the answer once. Specific = company terms found (case-insensitive) + number of numbers. Generic = number of clichés found. The verdict compares the two, and a tie counts as generic.",
"Compute the two counts, then return <code>(specific, generic, \"specific\" if specific &gt; generic else \"generic\")</code>.");
HZ("nj5",
"Normalising means mapping every spelling to one canonical name before comparing: <code>aliases.get(token, token)</code>. Sets make \"which of these do I have\" a single intersection and \"which am I missing\" a difference.",
"Tokenise the job text, normalise each token and keep those in <code>tech</code>: that's the stack, as a set so repeats count once. Normalise your own skills the same way. Then have = stack ∩ mine, missing = stack − mine, and the percentage is |have| / |stack|.",
"Build <code>stack = {aliases.get(t, t) for t in tokens} & tech</code> and <code>mine = {aliases.get(s.lower(), s.lower()) for s in my_skills}</code>; return sorted(stack &amp; mine), sorted(stack − mine) and the rounded percentage with a zero guard.");
HZ("nj6",
"Exponential decay with a half-life: <code>0.5 ** (age / half_life)</code> is 1 for a new post, 0.5 after one half-life, 0.25 after two. Dates subtract to a <code>timedelta</code> whose <code>.days</code> is the age. A multi-part sort uses a tuple key.",
"For each post, skip it if its date is after today; compute the relevance (tags ∩ interests) and the decayed score; skip zero scores. Sort by a key of (−score, −date ordinal, title) so higher scores come first, then newer posts, then titles. Round only for the output, after sorting.",
"Parse today once; build a list of (score, date, title); sort with <code>key=lambda x: (-x[0], -x[1].toordinal(), x[2])</code>; return <code>[(title, round(score, 2)) ...]</code> for the first k.");
// ==== behav.questions ====
HZ("xj9",
"\"Suits the role or suits everyone\" is an <code>or</code>. To avoid repeats across interviewers, every chosen question must go into the <code>asked</code> set. A loop that should collect at most k items stops when it has k, not more than k.",
"With <code>and</code>, only questions tagged with both the role and \"any\" qualify, so almost nothing is chosen. Without adding to <code>asked</code>, Bo gets the same questions as Ana. With <code>&gt;</code>, each interviewer can get one question too many.",
"Use <code>role in roles or \"any\" in roles</code>, add <code>asked.add(q)</code> after appending, and stop with <code>len(mine) == per_person</code>.");
HZ("zb15",
"Filtering then sorting: keep questions whose roles include the interviewer's role or \"any\", then order by priority. Python's sort is stable, so equal priorities keep their bank order.",
"Build a list of (question, priority) for the suitable questions, sort it by negative priority, and take the first n question texts.",
"Return <code>[q for q, _ in sorted(ok, key=lambda x: -x[1])][:n]</code> where ok holds the suitable (question, priority) pairs.");
HZ("zb16",
"Each weakness is a simple text test on the lowercased question: its first word (yes/no questions), contained phrases (website facts, questions about yourself), and phrases that only matter at a given stage.",
"Lowercase once. The first word comes from <code>split()</code>; guard against an empty question. \"Too early\" applies only when the stage is \"first\". Collect every matching reason, then sort.",
"Append \"yes/no\", \"on the website\", \"too early\" and \"about me\" when their tests pass, and return the sorted list.");
HZ("nj13",
"Counting phrase occurrences is <code>text.lower().count(phrase)</code>, summed over answers and phrases. A category is hit when its count is above zero. Sorting by <code>(total, team)</code> puts the cleanest team first.",
"For each team, join or loop over its answers in lowercase; for each category add up the counts of its phrases; total is the sum over categories; the hit categories are those with a positive count.",
"Loop over teams; build a dict category → count; compute total and the sorted hit list; append (team, total, hits); sort with <code>key=lambda r: (r[1], r[0])</code>.");
HZ("nj14",
"Parse each string with <code>datetime.fromisoformat</code>. Night is an hour ≥ 22 or &lt; 7. Counting pages per day is a <code>Counter</code> of dates. Consecutive days can be found by walking sorted unique dates and checking whether each is one day after the previous.",
"Per week needs the span from the earliest to the latest date. The worst day is the max of the counter by (count, then earliest date). The streak resets whenever the gap between consecutive unique dates is more than one day; crossing a month boundary is handled because dates subtract correctly.",
"Handle the empty list; parse; compute weeks, per_week and night_pct; count dates; worst = <code>min(counts, key=lambda d: (-counts[d], d))</code>; walk sorted unique dates tracking the current and best streak; return the dict with the date as ISO text.");
// ==== behav.star ====
HZ("xj2",
"Percentages should be rounded with <code>round()</code>, not cut down with <code>//</code>. The setup is the Situation plus the Task. A missing part has no key in the dict, so look it up with <code>.get(key, 0)</code>.",
"Trace the first test: 20 of 120 seconds is 16.7%, which should become 17, but floor division gives 16. Trace the second: there's no \"R\" key, so <code>seconds[\"R\"]</code> crashes. Trace the third: S + T is 16%, fine, but the code adds S and R.",
"Use <code>round(100 * seconds.get(p, 0) / total)</code>; check <code>seconds.get(\"R\", 0) == 0</code>; and add <code>shares[\"S\"] + shares[\"T\"]</code> for the setup.");
HZ("en47",
"A strong STAR answer uses \"I\" for the actions, contains numbers, stays under about 300 words, and ends with a result. Each check is a simple scan: words with <code>re.findall</code>, digits with <code>re.search</code>.",
"Tokenise the lowercased answer into words once and count the I-forms and we-forms. \"No numbers\" looks at the original text for a digit or %. The result check passes if any word is one of the eight result words.",
"Find the words; compare the counts of I-forms and we-forms; search for <code>[\\d%]</code>; count words with <code>split()</code> for length; check the result words; append each warning and return them sorted.");
HZ("nj2",
"<code>re.split</code> with a capturing group returns the pieces between matches <i>and</i> the captured labels: <code>['', 'S', 'body', 'T', 'body', ...]</code>. A pattern like <code>(?:^|\\s)([STAR]):(?=\\s)</code> finds a label at the start or after whitespace; <code>(?=\\s)</code> only looks at the space behind it, so the next label can still use it. Word counts are <code>len(body.split())</code>.",
"Pair labels with bodies using the odd and even slices of the split result, adding each body's word count to its label. Remember the order labels first appear in; it's in order exactly when sorting that list by position in \"STAR\" leaves it unchanged. Percentages need a guard for zero words.",
"Split; loop over <code>zip(parts[1::2], parts[2::2])</code> adding counts and recording first appearances; compute pct (0s if total is 0); build problems from missing labels, the order check and A's share; return the three values with problems sorted.");
HZ("nj3",
"This is a matching problem: each question needs a different story that fits. Backtracking solves it for small sizes: make a choice, try to complete the rest, and undo the choice if that fails.",
"Greedy fails on the first test: giving \"Billing outage\" to the ownership question leaves nothing for failure. A recursive function <code>go(i)</code> that tries every unused fitting story for question i, in alphabetical order, and recurses to i + 1 finds the first plan in the required order.",
"Keep a list <code>plan</code> and a set <code>used</code>. <code>go(i)</code>: if i equals the number of questions, return True; for each story in sorted order that shows the theme and isn't used, add it, recurse, return True on success, otherwise remove it. Return <code>plan</code> if <code>go(0)</code> succeeds, else None.");
// ==== behav.conflict ====
HZ("xj5",
"A weighted total is the sum over criteria of weight × score. A tie at the top means several options share the maximum; the lesson's answer to a tie is to gather data rather than argue. \"Disagree and commit\" names the decision you're supporting.",
"In the sum, each term looks up the option's score for the same criterion c as the weight. The winners are the options whose total equals the best total. The commit message must name the decision, not your option.",
"Blanks in order: <code>c</code>, <code>best</code>, <code>\"run an experiment\"</code>, <code>decision</code>.");
HZ("zb8",
"A checklist is a dict from part name to phrases that show it. A part is present if any of its phrases appears in the lowercased story (substring is enough).",
"Lowercase the story once, then for each part test <code>any(phrase in low for phrase in phrases)</code>. Collect the parts where that is False.",
"Return <code>sorted(part for part, phrases in PARTS.items() if not any(x in low for x in phrases))</code>.");
HZ("nj7",
"Python's sort is stable, so sorting by day alone keeps the original order within a day. \"Before\" questions are about positions in the sorted list: find the index of the first occurrence of each action.",
"After sorting, the escalation problem exists if there's an escalation and either no private talk or the first escalation comes before the first private talk. The data and decision checks are simple membership tests. The follow-up check compares days: some \"followed up\" must have a day ≥ the first \"decided\" day.",
"Sort; make a list of actions; use a helper that returns the index of an action's first occurrence (or None); add each problem whose condition holds; return them sorted.");
HZ("zb7",
"A blame detector counts words: first-person words versus third-person words, plus a list of blaming words. Whole words come from <code>re.findall(r\"[a-z']+\", text.lower())</code>; set membership makes each check fast.",
"Count words that are in the I-set and in the they-set. For blame words you want the distinct ones present, which is the intersection of the set of words with the blame set, sorted. The verdict uses either condition: two or more blame words, or they-words more than twice the I-words.",
"Tokenise once; compute i, they and <code>sorted(set(words) &amp; BLAME)</code>; set the verdict with the two conditions; return the four values.");
HZ("nj8",
"Head-to-head: for options a and b, count the ballots where a's position is smaller than b's. A Condorcet winner wins every such pair strictly; there may be none (preferences can form a cycle: a beats b, b beats c, c beats a). Borda converts positions to points and adds them up.",
"Precompute, for each ballot, a dict option → position. For each candidate a, check every other b: wins = ballots with pos[a] &lt; pos[b]; a must have wins &gt; len(ballots) − wins. If no candidate passes, compute Borda points n − 1 − position and pick the max, alphabetical on ties.",
"Raise if empty; options = sorted(ballots[0]); positions per ballot; loop candidates in sorted order and return the first that beats all others; otherwise sum Borda points into a dict and return <code>min(options, key=lambda o: (-points[o], o))</code> with \"borda\".");
// ==== behav.failure ====
HZ("xj6",
"Building a dict from pairs keeps the <i>last</i> value for a repeated key; <code>dict.setdefault</code> keeps the first. Time to mitigate starts at detection, not at impact start. \"No owner or no due date\" is an <code>or</code> of two negations.",
"In TL the second \"detected\" at 14:41 overwrites 14:12, so detection looks like 36 minutes. In TL2 the mitigation time is measured from 09:00 instead of 09:30. The action-item filter only catches items missing both fields.",
"Fill <code>when</code> with a loop using <code>when.setdefault(event, t)</code>; use <code>minutes(det, mit)</code> for time_to_mitigate; change <code>and</code> to <code>or</code>.");
HZ("zb9",
"Classify each sentence with keyword lists checked in priority order (lesson words first, then fix words, else story). Proportions compare a count with the total number of sentences.",
"Lowercase each sentence and check the lesson phrases before the fix phrases, because a sentence like \"since then I fixed...\" is about the lesson. After counting, test \"no lesson\" first, then whether story sentences exceed 60% of all sentences.",
"Start counts at zero for the three tags; increment one per sentence; return \"no lesson\" if the lesson count is 0, \"too much story\" if story &gt; 0.6 × total, else \"balanced\", together with the counts.");
HZ("zb10",
"Each action-item line has a checkbox, a title and optional fields. Regular expressions pull out fields like <code>owner: @name</code> and <code>due: YYYY-MM-DD</code>. ISO dates compare correctly as strings.",
"Only lines starting with \"- [\" count. The item text is what follows the checkbox up to \" (\". Check the owner pattern and the due pattern separately; \"overdue\" needs the item unchecked and its due date before today.",
"For each matching line: done = starts with \"- [x]\"; item = <code>line[6:].split(\" (\")[0]</code>; search owner and due; append (item, problem) for each failing check; return the list sorted.");
HZ("nj9",
"The why-graph is a directed graph; a root cause is a reachable node with no outgoing edges. The longest path in an acyclic graph is found with a depth-first search that remembers each node's answer. Cycle detection again needs an \"in progress\" state.",
"Write <code>dfs(node)</code> returning the longest number of steps from node to a root. A node with no causes is a root (depth 0) and is recorded. Otherwise its depth is 1 + the maximum over its causes. Memoising results stops shared causes being re-explored; meeting a node still in progress means a cycle.",
"Keep <code>memo</code>, <code>active</code> and <code>roots</code>. dfs: return memo if present; raise if active; mark active; if no causes, add to roots and the depth is 0, else 1 + max of dfs over causes; unmark, store and return. Return sorted roots and <code>dfs(incident)</code>.");
// ==== behav.project ====
HZ("xj7",
"Back-of-the-envelope maths: requests per second = requests per day ÷ 86 400; peak is a multiple of the average; storage per year = records per day × 365 × bytes per record × replicas.",
"The seconds-per-day constant is missing its last factor; the peak multiplies the average by the peak factor argument; the yearly storage needs the days in a year; the sentence uses the latency argument.",
"Blanks in order: 60, <code>peak_factor</code>, 365, <code>latency_ms</code>.");
HZ("nj10",
"A good decision record states the choice, the alternatives considered, the reason and the cost. Missing and blank fields can be treated the same with <code>(d.get(key) or \"\").strip()</code>.",
"For each record, check the three fields and record problems as (decision, issue) pairs. Build prompts in record order: one per alternative, then the cost question if the cost is missing. Only the problems are sorted; prompts keep their order.",
"Loop over records; append problems for empty alternatives, blank reason, blank cost; append the alternative prompts and, if needed, the cost prompt; return <code>(sorted(problems), prompts)</code>.");
HZ("zb11",
"Quantified claims have recognisable shapes: a number followed by %, x, ms or a time word, or a $ followed by a number and an optional k/M. A single regular expression with alternatives can find them all with <code>re.findall</code>.",
"Write one alternative for money (<code>\\$\\d+(?:\\.\\d+)?[kKmM]?</code>) and one for numbers with a suffix (%, x as a whole word, ms, or a space and day/week/hour/month with an optional s). Use non-capturing groups so <code>findall</code> returns whole matches.",
"Build the combined pattern, return <code>sorted(re.findall(PAT, text))</code>.");
HZ("zb12",
"Classify sentences by word sets: first-person words mean the work is yours, team words mean shared work, otherwise unclear. A percentage is the share of sentences that are yours.",
"Check \"mine\" before \"team\", because a sentence like \"I and the team...\" shows your contribution. Use a set of the sentence's words and intersect it with the I-set and the we-set; \"the team\" is a two-word phrase, so check it as a substring.",
"Loop with <code>enumerate</code>, append the index to mine, team or unclear; <code>score</code> calls ownership and returns <code>round(100 × len(mine) / len(sentences))</code>.");
HZ("nj11",
"Longest paths in a directed acyclic graph are computed in topological order. Kahn's algorithm gives that order: repeatedly take nodes with no remaining incoming edges. If some nodes are never taken, there's a cycle.",
"Count incoming edges for every node. Start with the nodes at zero (layer 0). When you take node a, for each b it sends to, set <code>layer[b] = max(layer[b], layer[a] + 1)</code> and decrement b's count, adding b when it reaches zero. A node's layer is final when it's taken, because all its predecessors are done.",
"Build adjacency lists and in-degree counts from the edges; run Kahn's algorithm with a queue; raise if fewer nodes were processed than exist; group nodes by layer and sort each group.");
