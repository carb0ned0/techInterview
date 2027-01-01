// ==== method.framework ====
HZ("xa1",
"The brute force counts each character with a second scan (<code>s.count</code>); the fast version builds a dict of counts in one pass. <code>dict.get(key, default)</code> returns the default for a missing key. Step 1 fixed −1 as the \"no answer\" value.",
"Both versions look for the first index whose count is exactly 1, and both fall back to −1. In the counting loop a new character must start from zero before adding one. The example \"aabb\" has no unique character, so its expected answer is the agreed fallback.",
"Blanks in order: the count you want (one), the fallback (−1), the starting count (zero), the index to return (<code>i</code>), and the expected answer for \"aabb\" (−1).");
HZ("bme-framework-1",
"The brute force tries every possibility. Every pair of positions i &lt; j can be visited with two nested loops, the inner one starting just after i.",
"Because the loops visit pairs in order of i and then j, the first pair whose values add to target is the one with the smallest i and then the smallest j, so you can return as soon as you find it.",
"Loop i over all indexes, j from i + 1 to the end; return <code>(i, j)</code> when <code>nums[i] + nums[j] == target</code>; return None after the loops.");
HZ("bme-framework-2",
"A dict maps a value to where you saw it, with O(1) lookups. <code>dict.setdefault(key, value)</code> stores the value only if the key is new.",
"In one pass, for each position j you ask: \"have I already seen <code>target - x</code>?\" If so, that's the pair with the smallest j. Keeping the first index of each value gives the earliest i for that j.",
"pair_fast: loop with <code>enumerate</code>; if <code>target - x</code> is in the dict return <code>(dict[target - x], j)</code>; otherwise <code>setdefault(x, j)</code>. Return None at the end.");
HZ("lm1",
"A dict gives O(1) lookups. For each number x, its partner is <code>target - x</code>. The method: clarify, examples, brute force (all pairs, O(n²)), then remove the waste.",
"The brute force's waste is searching for the partner again for every j. If you've stored every earlier number with its index, checking for the partner is one lookup. Checking before storing stops a number pairing with itself, and keeping the first index seen gives the earliest i.",
"Walk j from left to right; if <code>target - x</code> is already in the dict, return <code>[its index, j]</code>; otherwise store x with index j only if it isn't stored yet. If the loop ends, return <code>[]</code>.");
HZ("bme-framework-3",
"Testing a fast solution against a slow, trusted one is a stress test. Two answers can be different pairs and both be valid, so compare something both must agree on.",
"Compare the sum of the values at each returned pair (or None when no pair was found): any valid pair sums to target, so both functions should give the same total, or both None.",
"Write a helper that turns an answer into <code>nums[i] + nums[j]</code> or None; loop over the cases and collect each <code>(nums, target)</code> where the two helpers' totals differ; return that list.");
HZ("lm2",
"The water above a bar is <code>min(tallest to the left, tallest to the right) − height</code>. Recomputing both maxima for every bar is the O(n²) brute force. A running maximum from one side can be built in one pass.",
"The waste is rescanning left and right for every bar. Precompute <code>left[i]</code> (the tallest bar from the start up to i) in one pass left to right, and <code>right[i]</code> in one pass right to left; then each bar's water is a single expression.",
"Handle the empty list. Fill <code>left</code> with running maxima from the left, <code>right</code> from the right, then sum <code>min(left[i], right[i]) - heights[i]</code> over every i.");
// ==== method.thinkaloud ====
HZ("xa2",
"A set answers \"have I seen this?\" in O(1). Order matters: if you add a value before checking for it, the check always succeeds. \"At most k\" means the distance can equal k.",
"The first comment promises \"check, then add\", but the code adds first, so every non-empty list looks like it has a duplicate. The second comment says \"at most k\", but the comparison excludes a distance of exactly k.",
"Swap the two lines inside <code>has_dup</code>'s loop so the membership test comes before <code>seen.add(x)</code>, and change <code>&lt; k</code> to <code>&lt;= k</code> in <code>dup_within</code>.");
HZ("bme-thinkaloud-1",
"Comparing every pair of positions i &lt; j needs two nested loops, which is O(n²).",
"If any pair holds equal values there's a duplicate, so you can return True as soon as one appears; only after all pairs have been checked can you say False.",
"Loop i over the indexes, j from i + 1 to the end; return True if <code>nums[i] == nums[j]</code>; return False after the loops.");
HZ("bme-thinkaloud-2",
"A set holds values with O(1) membership tests.",
"The slow version's waste is searching earlier values again for every element. If you keep the values seen so far in a set, \"have I seen this before?\" becomes one lookup.",
"has_dup: for each x, return True if x is in the set, otherwise add it; return False at the end.");
HZ("zm1",
"A pair i &lt; j sums to k when <code>nums[j] = k - nums[i]</code>. A dict can count how many times each value has appeared so far.",
"The slow version checks every pair. The fast one notices that when you reach x, every earlier value equal to <code>k - x</code> makes a pair, so add how many of those you've seen, then record x.",
"Slow: two nested loops counting matches. Fast: for each x, add <code>seen.get(k - x, 0)</code> to the total, then increase <code>seen[x]</code> by 1. Return the total.");
HZ("bme-thinkaloud-3",
"A dict can map each value to the most recent index where it appeared.",
"The closest earlier copy of x is the most recent one, so you only need that index: if the distance to it is at most k, you're done. Otherwise overwrite it with the current index.",
"dup_within: for each <code>i, x</code>, if x is in the dict and <code>i - last[x] &lt;= k</code> return True; then set <code>last[x] = i</code>. Return False.");
HZ("zm2",
"A subarray is a contiguous run. The best sum of a run that <i>ends at</i> position i depends only on the best run ending at i − 1.",
"The slow version tries every start and extends to the right with a running sum. The fast one asks, at each number, \"extend the previous run, or start fresh here?\", whichever gives more, and tracks the best seen.",
"Slow: two loops, update the best after each extension. Fast: <code>here = best = nums[0]</code>; for each later x, <code>here = max(x, here + x)</code> and <code>best = max(best, here)</code>.");
HZ("lm3",
"A prefix sum is the total of everything up to a position. The sum of a subarray equals one prefix sum minus an earlier one. With negative numbers a sliding window doesn't work, because growing the window can make the sum smaller.",
"A subarray ending here sums to k exactly when some earlier prefix equals <code>running - k</code>. Count how often each prefix value has occurred, starting with prefix 0 once (the empty prefix).",
"Slow: every start, extend to every end, count sums equal to k. Fast: <code>seen = {0: 1}</code>; for each x, add x to running, add <code>seen.get(running - k, 0)</code> to the total, then increment <code>seen[running]</code>.");
// ==== method.bigo ====
HZ("xa3",
"Nested loops multiply; a loop that halves its value each time runs about log₂ n times. Python manages roughly 10<sup>7</sup> simple steps per second.",
"For pairs i &lt; j, the inner loop starts just after i, giving n(n − 1)/2 steps, which grows like n². Halving stops when the value is 1. The budget check compares the step count with the per-second figure.",
"Blanks: the inner start <code>i + 1</code>; the halving stop <code>1</code>; the labels <code>\"O(n^2)\"</code> and <code>\"O(log n)\"</code>; and the budget <code>10 ** 7</code>.");
HZ("bme-bigo-1",
"Nested loops multiply their work. With the inner loop running from i + 1, each pair i &lt; j is visited once.",
"Instead of using the formula, count: put <code>count += 1</code> in the inner body, so the result is exactly how many times that line runs.",
"Set count to 0; loop i over <code>range(n)</code> and j over <code>range(i + 1, n)</code>, adding 1 each time; return count.");
HZ("bme-bigo-2",
"Integer division <code>n //= 2</code> halves a number, rounding down. A loop that halves until 1 runs about log₂ n times.",
"Count iterations of a while loop that keeps going while the value is more than 1; values of 1 or less need no halving.",
"halving_steps: counter at 0; <code>while n &gt; 1</code>: halve n and add 1; return the counter.");
HZ("bme-bigo-3",
"Growth rate is how much the work multiplies when the input doubles: about 4 for O(n²), about 1 for O(log n) at large n.",
"A function can be passed as an argument, so <code>growth</code> can call <code>f(2 * n)</code> and <code>f(n)</code> for any counting function and divide.",
"growth: return <code>round(f(2 * n) / f(n), 1)</code>.");
HZ("lm4",
"When the input doubles, O(1) work stays the same, O(log n) grows by a little, O(n) doubles, O(n log n) slightly more than doubles, O(n²) quadruples, O(n³) grows eightfold.",
"So the ratio between the last two counts tells you the growth class. Use the thresholds in the problem, in increasing order, and handle equal counts first so you never divide by zero for constant work.",
"Take the last two counts a and b; if equal return \"O(1)\"; otherwise compute <code>b / a</code> and return the first label whose limit the ratio is below, or \"exponential\" if none.");
// ==== method.process ====
HZ("xa6",
"A dict maps each round type to the skill it tests. Preparing in proportion means each skill's share of the hours equals its share of the rounds. <code>sum</code> adds up a list.",
"To find a round's skill, use the round as the key; to keep skills distinct, check the output list before appending. The share for a skill is its count divided by the total number of rounds, times the hours. The day's length is the sum of the round lengths.",
"Blanks: the key <code>r</code>; the list <code>out</code>; the divisor <code>len(rounds)</code>; and <code>sum</code> for the lengths.");
HZ("zm7",
"<code>isinstance(v, (int, float))</code> checks for numbers, but <code>bool</code> is a subclass of int, so True and False pass that test too. <code>round(x, 2)</code> rounds to 2 decimals.",
"Clean first, then compute: filter out None, strings, booleans and anything else, and only then decide whether anything is left to average.",
"Build the list of real numbers (numbers that aren't bools); return None if it's empty; otherwise return the mean rounded to 2 decimals.");
HZ("bme-process-1",
"<code>\"09:30\".split(\":\")</code> gives the hour and minute strings. <code>divmod</code>, or <code>//</code> and <code>%</code> by 60, turns minutes back into hours and minutes.",
"Minutes since midnight = hours × 60 + minutes. Going back, the hour is the minutes // 60 and the minute is the remainder, both printed with two digits.",
"to_min: split, convert both parts to int, combine. to_clock: return <code>f\"{m // 60:02d}:{m % 60:02d}\"</code>.");
HZ("bme-process-2",
"Two intervals overlap when each starts before the other ends. Touching (one ends exactly when the other starts) should not count, so use strict comparisons.",
"Convert all four times to minutes with to_min, then apply the overlap rule.",
"clash: return <code>start_a &lt; end_b and start_b &lt; end_a</code>, using to_min on each time.");
HZ("zm6",
"Binary search keeps a range [lo, hi] that must contain the target if it exists, and halves it each step using the middle index.",
"Recording a trace means appending the state (lo, hi, mid) at the start of every iteration. The loop ends either when the middle value is the target or when the range is empty (lo &gt; hi).",
"Set lo, hi and an empty list; while lo ≤ hi: compute mid, append the tuple, break if found, otherwise move lo to mid + 1 or hi to mid − 1; return the list.");
HZ("lm7",
"Clock times are easiest to add in minutes since midnight. <code>f\"{h:02d}\"</code> formats a number with two digits.",
"Walk through the rounds keeping the current time: add the gap before every round except the first, record start and end, then move the time to the round's end. Only at the end compare with the day's limit.",
"Write helpers to convert to and from minutes; loop with <code>enumerate</code>, adding the gap when i &gt; 0; append \"start-end name\"; return the list if the final time ≤ end, else None.");
HZ("bme-process-3",
"Free time is the gaps between busy blocks. Sorting the rounds by start lets you sweep through the day once.",
"Keep a cursor at the end of the last busy period. A round that starts after the cursor leaves a gap from the cursor to its start. At the end, the time from the cursor to day_end is also free.",
"free_slots: sort by start minutes; for each round, record (cursor, start) if start &gt; cursor, then move the cursor to the later of itself and the round's end; finally add (cursor, day_end) if there's time left.");
HZ("lm8",
"Process slots in order of start time. A min-heap of end times tells you which interviewer becomes free first.",
"For each slot, if the earliest-finishing interviewer is free by its start (end ≤ start), reuse them; otherwise you need a new person. The heap's size at the end is the most people busy at once.",
"Sort the slots; for each (s, e): if the heap's smallest end ≤ s, replace it with e (<code>heapreplace</code>); otherwise push e. Return the heap's length.");
// ==== method.learn ====
HZ("xa8",
"Spaced repetition: each success lengthens the gap before the next review, a failure resets it. <code>min(x, cap)</code> stops a number going past a cap. Sorting tuples sorts by the first item, then the second.",
"The new level is one higher but capped at the top level, or the lowest level after a failure. The gap is looked up with the <i>new</i> level. A card is due when its due day has arrived, that is, it is on or before today.",
"Blanks: the cap 3; the reset level 0; the index <code>level</code>; and the comparison <code>&lt;=</code>.");
HZ("bme-learn-1",
"A list can map small numbers to values: <code>GAPS[level]</code>. <code>min(level, 3)</code> caps a number.",
"Levels above 3 should behave like 3, so cap the level before using it as an index.",
"Return <code>GAPS[min(level, 3)]</code> with <code>GAPS = [1, 3, 10, 30]</code>.");
HZ("bme-learn-2",
"A card is a tuple (level, due_day). Success raises the level by one up to 3; failure resets it to 0.",
"Compute the new level first, then use the given gap with that new level to get the next due day.",
"review: level = <code>min(card[0] + 1, 3)</code> if ok else 0; return <code>(level, day + gap(level))</code>.");
HZ("zm11",
"A solve rate is wins ÷ attempts per topic; two dicts (or one dict of pairs) can collect both. Sorting by a tuple key handles several tie-breakers at once.",
"Count attempts and wins per topic in one pass, drop topics with fewer than 2 attempts, then sort by (rate ascending, attempts descending, name).",
"Build tries and wins; keep topics with tries ≥ 2; sort with the key <code>(wins[t] / tries[t], -tries[t], t)</code>; return the first k.");
HZ("zm10",
"Leitner boxes: a success moves a card up one box (to a longer gap), a failure sends it back to box 1. Copying the dict first keeps unreviewed cards unchanged.",
"Only cards in results change. For each, compute the new box from the old one (capped at 5, or reset to 1), then its due day from today plus the gap for the new box.",
"<code>out = dict(cards)</code>; for each name and result: new box = <code>min(box + 1, 5)</code> or 1; <code>out[name] = (box, day + GAPS[box - 1])</code>; return out.");
HZ("bme-learn-3",
"A card is due when its due day is on or before today. Sorting (due, name) tuples puts the most overdue first and breaks ties by name.",
"Collect (due, name) for every due card, sort, then keep just the names.",
"due_today: build the list of due pairs from <code>cards.items()</code>, sort it, return the names.");
HZ("lm10",
"A spaced-repetition level goes up by one on success (capped) and back to 0 on failure. The gap depends on the level after the update.",
"Process the reviews in order, keeping only the current level and the next due day; each review overwrites both.",
"Start at level 0; for each (day, ok): update the level; set next = day + (GAPS[level − 1] if level &gt; 0 else 1); return (level, next) after the loop.");
HZ("lm11",
"Track a state (level, next day) per problem in a dict, updating it as you replay the log in order. \"Most overdue\" means the earliest next day.",
"Replay every attempt: look up the problem's current level (0 if new), apply the success/failure rule, and store the new level with day + GAPS[level]. Afterwards keep problems whose next day ≤ today.",
"Loop over the log updating <code>state[name]</code>; collect <code>(next_day, name)</code> pairs that are due; sort them and return just the names.");
// ==== method.stuck ====
HZ("xa4",
"When stuck, compute small cases with the slowest correct method and look for a pattern. A recursive brute force needs base cases; a table filled from the bottom up reuses earlier answers.",
"The brute force's base case (0 stairs) is one way: the empty sequence. The table shows each answer is the sum of earlier answers, one per step size, so the fast version adds <code>ways[m - s]</code> while <code>m - s</code> is a real position (0 or more).",
"Blanks: the base case returns 1; the lookback condition is <code>m - s &gt;= 0</code>; and the answer is <code>ways[n]</code>.");
HZ("bme-stuck-1",
"Fill a small table by hand: the first row and column have 1 route each, and every other cell is the cell above plus the cell to the left.",
"You only need one row at a time: when you update a row left to right, <code>row[j]</code> still holds the value from the row above and <code>row[j - 1]</code> already holds this row's value.",
"Start with <code>row = [1] * c</code>; repeat r − 1 times: for j from 1, <code>row[j] += row[j - 1]</code>; return <code>row[-1]</code>.");
HZ("zm3",
"Listing small cases with a brute force is a standard unsticking move. A sequence of steps that climbs m stairs starts with a 1 or a 2.",
"Every sequence for m is a 1 followed by a sequence for m − 1, or a 2 followed by a sequence for m − 2, so the counts satisfy ways(m) = ways(m − 1) + ways(m − 2), with 1 way for 0 stairs.",
"small_cases: a recursive <code>seqs(m)</code> returning lists (base case <code>[[]]</code>), then the length for each m in 0..n. ways: keep two numbers <code>a, b = 1, 1</code> and repeat <code>a, b = b, a + b</code> n times; return a.");
HZ("zm4",
"Solve a simpler version first: without obstacles, each cell's paths = paths into the cell above + paths into the cell to the left. A blocked cell has 0 paths.",
"Fill a table row by row so the cells above and to the left are already known; the start cell gets 1 (if it isn't blocked), and edge cells only have one neighbour to add.",
"Make an r × c grid of zeros; for each cell skip it if blocked; set the start to 1; otherwise add the value above (if i &gt; 0) and to the left (if j &gt; 0). Return the bottom-right value.");
HZ("bme-stuck-2",
"Blocked cells have 0 routes; open cells still add the routes from above and from the left.",
"Use one row again, starting with 1 in the first cell. Processing each line of the grid: a \"#\" resets that cell to 0; an open cell (not in column 0) adds the cell to its left.",
"paths_blocked: <code>row = [0] * c</code>, <code>row[0] = 1</code>; for each line and each column j: if \"#\" set 0, elif j &gt; 0 add <code>row[j - 1]</code>; return <code>row[-1]</code>.");
HZ("bme-stuck-3",
"The same table idea works with a different combine step: the cheapest route into a cell comes from the cheaper of the cell above and the cell to the left.",
"Each cell's best total is its own cost plus the minimum of the neighbours that exist. The top-left cell has no neighbours, so its total is just its cost.",
"min_cost: build a table; for each cell collect the existing neighbours' totals, set <code>cost + min(options)</code> (or just cost for the start); return the bottom-right total.");
HZ("lm5",
"Work small cases: the ways for a prefix depend on the ways for the two shorter prefixes. A single digit decodes if it isn't 0; a pair decodes if it's between 10 and 26.",
"The last letter used either covers the last digit alone (add the ways for the prefix one shorter) or the last two digits (add the ways for the prefix two shorter). The empty prefix has 1 way.",
"Return 0 for an empty string. Keep <code>prev2 = 1</code> and <code>prev1</code> (1 if the first digit isn't 0); for each later position add prev1 if the digit isn't 0 and prev2 if the two-digit number is 10–26; shift the pair; return prev1.");
// ==== method.testing ====
HZ("xa5",
"Edge cases that break \"find the maximum\" code: all-negative input and empty input. A stress test looks for the first input where a fast and a trusted slow function give different answers.",
"Starting <code>best</code> at 0 invents a value that may be bigger than everything in the list, and an empty list should return None, not 0. The stress loop returns on equality, so it reports the first input where they agree.",
"In <code>largest</code>, return None when the list is empty and start <code>best</code> at <code>nums[0]</code>. In <code>stress</code>, return <code>args</code> when the results are different (<code>!=</code>).");
HZ("me1",
"A failing input is one where the buggy function's answer differs from the correct one; Python's <code>max</code> is a trusted reference.",
"Compare <code>buggy_max(c)</code> with <code>max(c)</code> for each candidate and keep the ones that differ, in their original order.",
"Return <code>[c for c in candidates if buggy_max(c) != max(c)]</code>.");
HZ("bme-testing-1",
"Each test case is an input tuple with its expected answer; <code>f(*args)</code> calls f with the tuple's items as arguments.",
"A case fails when the result isn't equal to the expected value; collect the inputs of failing cases, in order.",
"Return <code>[args for args, want in cases if f(*args) != want]</code>.");
HZ("bme-testing-2",
"Reuse the given failures: the number of passed cases is the total minus the failures.",
"Two output shapes: when nothing fails, \"all N passed\"; otherwise \"P/N passed\".",
"report: count failures and cases, then return one of the two f-strings.");
HZ("zm5",
"A stress test runs a fast and a slow (trusted) function on the same inputs. <code>f(*args)</code> unpacks a tuple into separate arguments.",
"You want the first input where the answers differ, so loop in order and stop at the first mismatch; if none is found, the functions agree.",
"Loop over inputs; if <code>fast(*args) != slow(*args)</code> return args; return None after the loop.");
HZ("bme-testing-3",
"A stress test compares two implementations on the same inputs and reports the first disagreement.",
"Loop over the inputs in order; unpack each tuple with <code>*args</code> for both calls and stop at the first mismatch.",
"first_diff: return args when <code>fast(*args) != slow(*args)</code>; return None after the loop.");
HZ("lm6",
"Shrinking keeps a failing input failing while making it smaller. Removing one element is <code>xs[:i] + xs[i + 1:]</code>.",
"Try removing each position from the left; as soon as a shorter list still fails, adopt it and start over. When a full pass finds no removal that still fails, the list can't shrink further.",
"Define <code>fails(ys)</code> as <code>bad(ys) != good(ys)</code>; loop while something changed: for each i, build the shorter list, and if it fails, keep it, mark changed, and break; return xs.");
// ==== method.edgecases ====
HZ("xa10",
"Edge cases for \"second largest\": empty input, all-negative input, duplicates. For intervals: touching endpoints. <code>None</code> is the usual \"no value yet\" marker, and <code>&lt;</code> versus <code>&lt;=</code> decides whether equal endpoints count.",
"Starting both at 0 invents values that may beat every real number and makes an empty list return 0. A repeat of the largest must not become the second. Touching intervals have <code>a[0] == b[1]</code> or <code>b[0] == a[1]</code>, which the comparisons currently accept.",
"Start both trackers at None and test <code>first is None or x &gt; first</code>; make the second branch <code>x != first and (second is None or x &gt; second)</code>; use strict <code>&lt;</code> in both interval comparisons.");
HZ("bme-edgecases-1",
"The mean is <code>sum(xs) / len(xs)</code>, which divides by zero for an empty list.",
"Handle the edge case first: if there's nothing to average, return None before dividing.",
"If not xs: return None; otherwise return the sum divided by the length.");
HZ("bme-edgecases-2",
"<code>isinstance(x, (int, float))</code> checks for numbers, but bool is a subclass of int, so True and False would pass unless you exclude them.",
"Keep an item only when it's an int or float and not a bool; everything else (None, strings, lists) is dropped.",
"clean: a list comprehension with <code>isinstance(x, (int, float)) and not isinstance(x, bool)</code>.");
HZ("zm14",
"Track the largest and second largest distinct values in one pass, using None for \"not found yet\" so negative numbers work.",
"A new maximum pushes the old maximum down to second. A value that isn't the maximum but beats the current second replaces it. Repeats of the maximum are ignored.",
"first = second = None; for each x: if first is None or x &gt; first, shift; elif x != first and (second is None or x &gt; second), set second. Return second.");
HZ("me2",
"Each label is a simple test: <code>len</code>, <code>set</code> for distinct values, <code>any</code> for negatives, <code>in</code> for zero, comparing with <code>sorted</code> for order.",
"Handle the empty list first and return immediately. A single item is labelled \"single\" (not all-same), and every list of one item is also sorted. Add the remaining labels in the given order.",
"Return [\"empty\"] for an empty list; otherwise append \"single\" or (if several items share one value) \"all-same\", then has-negative, has-zero, sorted and has-duplicates when each test holds.");
HZ("lm13",
"Parse with an index walking through the string: skip spaces, read an optional sign, then read digits while they last. Clamp with <code>max(low, min(high, x))</code>.",
"Each stage only moves forward, and every stage must check that the index is still inside the string. No digits at all leaves the number at 0, which is the required answer.",
"Skip leading spaces; if the next char is + or −, record the sign and move on; accumulate <code>num = num * 10 + digit</code> while digits continue; return sign × num clamped to [−2³¹, 2³¹ − 1].");
HZ("bme-edgecases-3",
"A trimmed mean drops extreme values before averaging. Sorting puts the smallest first and the largest last.",
"Reuse clean and mean: clean and sort the values, drop the first and last only if at least 3 remain, then average; mean already returns None for an empty list.",
"robust_mean: <code>ys = sorted(clean(xs))</code>; if len ≥ 3 take <code>ys[1:-1]</code>; m = mean(ys); return None or <code>round(m, 2)</code>.");
HZ("lm14",
"Split the grammar into small pieces: a decimal part (optional sign, digits with at most one dot, at least one digit) and an optional exponent (e or E, then an integer with an optional sign).",
"Normalise E to e. More than one e is invalid. If there is an e, the left side must be a valid decimal and the right side a valid integer; otherwise the whole string must be a valid decimal.",
"Write is_int (strip one sign, rest is non-empty digits) and is_decimal (strip one sign, at most one dot, digits without the dot non-empty); is_number splits on \"e\" and combines them.");
