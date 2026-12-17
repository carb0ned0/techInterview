// Interview method: each lesson's exercise (fill the blanks / fix the bug) and 3-level hints for the
// lessons' existing problems: what you need to know, how it connects to this problem, then the plan.
{
// ---------- exercises (one per lesson, shown inline in Learn) ----------
P({id:"xa1",tp:"warm",c:"method.framework",t:"The six steps on one problem (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`The six steps applied to "first non-repeating character", written as code. Step 1 agreed: return the <b>index</b> of the first character that appears exactly once, or <b>−1</b> if there is none. Fill the blanks: the brute force (step 3), the one-pass-to-count version (step 4), and the examples from step 2 that become the tests in step 6.`,
sig:"first_unique(s)",
st:R`# Step 3, brute force: for each character, count it with another scan. O(n^2).
def first_unique_slow(s):
    for i, ch in enumerate(s):
        if s.count(ch) == ___:
            return i
    return ___

# Step 4, optimise: count everything once, then scan once. O(n).
def first_unique(s):
    counts = {}
    for ch in s:
        counts[ch] = counts.get(ch, ___) + 1
    for i, ch in enumerate(s):
        if counts[ch] == 1:
            return ___
    return -1

# Step 2 examples, reused as step 6 tests: (input, expected answer)
EXAMPLES = [("leetcode", 0), ("aabb", ___), ("", -1)]

def check(f):
    return all(f(s) == want for s, want in EXAMPLES)`,
T:[["first_unique('leetcode')","0"],["first_unique('loveleetcode')","2"],["first_unique('aabb')","-1"],["first_unique_slow('swiss')","1"],["first_unique_slow('aa')","-1"],["check(first_unique) and check(first_unique_slow)","True"],["EXAMPLES[1][1]","-1"]],
h:["A character that doesn't repeat appears exactly once.","Counting starts from nothing.","The tests should use the answer you agreed in step 1."],
hz:["The brute force counts each character with a second scan (<code>s.count</code>); the fast version builds a dict of counts in one pass. <code>dict.get(key, default)</code> returns the default for a missing key. Step 1 fixed −1 as the \"no answer\" value.","Both versions look for the first index whose count is exactly 1, and both fall back to −1. In the counting loop a new character must start from zero before adding one. The example \"aabb\" has no unique character, so its expected answer is the agreed fallback.","Blanks in order: the count you want (one), the fallback (−1), the starting count (zero), the index to return (<code>i</code>), and the expected answer for \"aabb\" (−1)."],
sol:R`# Step 3, brute force: for each character, count it with another scan. O(n^2).
def first_unique_slow(s):
    for i, ch in enumerate(s):
        if s.count(ch) == 1:
            return i
    return -1

# Step 4, optimise: count everything once, then scan once. O(n).
def first_unique(s):
    counts = {}
    for ch in s:
        counts[ch] = counts.get(ch, 0) + 1
    for i, ch in enumerate(s):
        if counts[ch] == 1:
            return i
    return -1

# Step 2 examples, reused as step 6 tests: (input, expected answer)
EXAMPLES = [("leetcode", 0), ("aabb", -1), ("", -1)]

def check(f):
    return all(f(s) == want for s, want in EXAMPLES)`,
why:`Every step leaves something behind: the step-1 answer fixes the fallback value, the brute force is a correct baseline, the optimisation removes its repeated counting, and the examples become tests you can run against both versions.`,
w:["Start typing the clever version without agreeing what to return when nothing is unique.","Agree the output, write examples, say the O(n²) brute force, then remove the repeated counting with one counting pass.",["Step 1: index of first count-1 character, else −1","Step 3: s.count(ch) for each ch → O(n²)","Step 4: dict of counts, then a second scan → O(n)","Step 6: run the examples against both"],"Forgetting the empty string and the all-repeating case, which is exactly what step 1's questions are for."]});

P({id:"xa2",tp:"warm",c:"method.thinkaloud",t:"The code doesn't match what you said (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`The comments are what the candidate said out loud, and the plan is right. The code doesn't do what was said: there are <b>two bugs</b>. <code>has_dup(nums)</code> says whether any value appears twice. <code>dup_within(nums, k)</code> says whether two equal values are at most <code>k</code> positions apart.`,
sig:"has_dup(nums) / dup_within(nums, k)",
st:R`def has_dup(nums):
    # "I'll remember what I've seen in a set. Before adding a value,
    #  I check whether it's already there, so a value can't match itself."
    seen = set()
    for x in nums:
        seen.add(x)
        if x in seen:
            return True
    return False

def dup_within(nums, k):
    # "Now I need the most recent index of each value, so a dict.
    #  Equal values count if they are at most k apart."
    last = {}
    for i, x in enumerate(nums):
        if x in last and i - last[x] < k:
            return True
        last[x] = i
    return False`,
T:[["has_dup([1, 2, 3])","False"],["has_dup([1, 2, 1])","True"],["has_dup([])","False"],["dup_within([1, 2, 3, 1], 3)","True"],["dup_within([1, 0, 1, 1], 1)","True"],["dup_within([1, 2, 3, 1, 2, 3], 2)","False"]],
h:["Read each comment, then check the line that should do what it says.","\"At most k apart\" includes exactly k."],
hz:["A set answers \"have I seen this?\" in O(1). Order matters: if you add a value before checking for it, the check always succeeds. \"At most k\" means the distance can equal k.","The first comment promises \"check, then add\", but the code adds first, so every non-empty list looks like it has a duplicate. The second comment says \"at most k\", but the comparison excludes a distance of exactly k.","Swap the two lines inside <code>has_dup</code>'s loop so the membership test comes before <code>seen.add(x)</code>, and change <code>&lt; k</code> to <code>&lt;= k</code> in <code>dup_within</code>."],
sol:R`def has_dup(nums):
    seen = set()
    for x in nums:
        if x in seen:
            return True
        seen.add(x)
    return False

def dup_within(nums, k):
    last = {}
    for i, x in enumerate(nums):
        if x in last and i - last[x] <= k:
            return True
        last[x] = i
    return False`,
why:`Saying the plan is only half the job; the code has to do exactly what you said. Narrating "check before I add" and "at most k" out loud is what makes these two bugs easy to spot when you trace.`,
w:["Trust the code because the explanation sounded right.","Compare each spoken sentence with the line that implements it.",["\"check, then add\" → membership test first","\"most recent index\" → overwrite last[x] every time","\"at most k\" → use <=","Trace [1, 2, 3] and [1, 2, 3, 1] with k = 3"],"Adding to the set first, which makes every value match itself."]});

P({id:"xa3",tp:"warm",c:"method.bigo",t:"Count the steps, name the Big-O (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Three functions count how many steps a loop shape takes; <code>big_o</code> names each one's complexity; <code>fits_in_a_second</code> checks whether a complexity is fast enough for input size n, assuming Python does about <b>10<sup>7</sup></b> simple steps per second. Fill the blanks.`,
sig:"pair_steps(n) / halving_steps(n) / big_o(name) / fits_in_a_second(n, label)",
st:R`def linear_steps(n):
    steps = 0
    for i in range(n):
        steps += 1
    return steps

def pair_steps(n):
    # one step for every pair i < j
    steps = 0
    for i in range(n):
        for j in range(___, n):
            steps += 1
    return steps

def halving_steps(n):
    # how many times can n be halved before it reaches 1?
    steps = 0
    while n > ___:
        n = n // 2
        steps += 1
    return steps

def big_o(name):
    return {"linear_steps": "O(n)", "pair_steps": ___, "halving_steps": ___}[name]

def fits_in_a_second(n, label):
    ops = {"O(n)": n, "O(n log n)": n * max(1, n.bit_length()), "O(n^2)": n * n}[label]
    return ops <= ___`,
T:[["pair_steps(4)","6"],["pair_steps(100)","4950"],["halving_steps(1024)","10"],["halving_steps(1)","0"],["(big_o('pair_steps'), big_o('halving_steps'))","('O(n^2)', 'O(log n)')"],["fits_in_a_second(100000, 'O(n^2)')","False"],["fits_in_a_second(100000, 'O(n log n)')","True"]],
h:["Pairs with i &lt; j: where must j start?","Stop halving once you reach 1.","Write the labels the same way as the tests do: <code>\"O(n^2)\"</code> and <code>\"O(log n)\"</code>."],
hz:["Nested loops multiply; a loop that halves its value each time runs about log₂ n times. Python manages roughly 10<sup>7</sup> simple steps per second.","For pairs i &lt; j, the inner loop starts just after i, giving n(n − 1)/2 steps, which grows like n². Halving stops when the value is 1. The budget check compares the step count with the per-second figure.","Blanks: the inner start <code>i + 1</code>; the halving stop <code>1</code>; the labels <code>\"O(n^2)\"</code> and <code>\"O(log n)\"</code>; and the budget <code>10 ** 7</code>."],
sol:R`def linear_steps(n):
    steps = 0
    for i in range(n):
        steps += 1
    return steps

def pair_steps(n):
    steps = 0
    for i in range(n):
        for j in range(i + 1, n):
            steps += 1
    return steps

def halving_steps(n):
    steps = 0
    while n > 1:
        n = n // 2
        steps += 1
    return steps

def big_o(name):
    return {"linear_steps": "O(n)", "pair_steps": "O(n^2)", "halving_steps": "O(log n)"}[name]

def fits_in_a_second(n, label):
    ops = {"O(n)": n, "O(n log n)": n * max(1, n.bit_length()), "O(n^2)": n * n}[label]
    return ops <= 10 ** 7`,
why:`Counting steps is what Big-O summarises: pairs grow like n², halving like log n. Comparing the count with what fits in a second is how you choose a target complexity from the input limits.`,
w:["Guess the complexity from how the code looks.","Count the steps for growing n and compare them with the time budget.",["Pairs i < j → inner loop from i + 1 → n(n−1)/2","Halving → stops at 1 → about log₂ n","n = 10⁵: n² = 10¹⁰ too slow, n log n ≈ 1.7 × 10⁶ fine"],"Starting the inner loop at 0 (counts every ordered pair, and pairs of an item with itself)."]});

P({id:"xa4",tp:"warm",c:"method.stuck",t:"Stuck? Brute-force the small cases, then use the pattern (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`You can climb stairs using any step sizes in <code>steps</code> (default 1 or 2). Stuck on a formula? <code>climb_brute</code> is the simplest correct idea: try every first step and recurse. <code>table</code> lists the small cases. <code>climb_fast</code> uses the pattern those cases show: the ways to reach m is the sum of the ways to reach m − s for every step size s. Fill the blanks.`,
sig:"climb_fast(n, steps=(1, 2))",
st:R`def climb_brute(n, steps=(1, 2)):
    if n == 0:
        return ___          # standing at the top: one way (do nothing)
    if n < 0:
        return 0            # overshot: not a way
    return sum(climb_brute(n - s, steps) for s in steps)

def table(n, steps=(1, 2)):
    return [climb_brute(m, steps) for m in range(n + 1)]

def climb_fast(n, steps=(1, 2)):
    ways = [0] * (n + 1)
    ways[0] = 1
    for m in range(1, n + 1):
        ways[m] = sum(ways[m - s] for s in steps if m - s >= ___)
    return ways[___]`,
T:[["table(5)","[1, 1, 2, 3, 5, 8]"],["climb_fast(10)","89"],["climb_fast(0)","1"],["climb_fast(4, (1, 2, 3))","7"],["table(4, (1, 3))","[1, 1, 1, 2, 3]"],["climb_fast(30)","1346269"]],
h:["How many ways are there to climb zero stairs?","Only look back at positions that exist.","Which entry of the table is the answer for n?"],
hz:["When stuck, compute small cases with the slowest correct method and look for a pattern. A recursive brute force needs base cases; a table filled from the bottom up reuses earlier answers.","The brute force's base case (0 stairs) is one way: the empty sequence. The table shows each answer is the sum of earlier answers, one per step size, so the fast version adds <code>ways[m - s]</code> while <code>m - s</code> is a real position (0 or more).","Blanks: the base case returns 1; the lookback condition is <code>m - s &gt;= 0</code>; and the answer is <code>ways[n]</code>."],
sol:R`def climb_brute(n, steps=(1, 2)):
    if n == 0:
        return 1
    if n < 0:
        return 0
    return sum(climb_brute(n - s, steps) for s in steps)

def table(n, steps=(1, 2)):
    return [climb_brute(m, steps) for m in range(n + 1)]

def climb_fast(n, steps=(1, 2)):
    ways = [0] * (n + 1)
    ways[0] = 1
    for m in range(1, n + 1):
        ways[m] = sum(ways[m - s] for s in steps if m - s >= 0)
    return ways[n]`,
why:`This is the stuck ladder in code: a brute force you can trust, small cases that reveal the recurrence, and a fast version built from it. It also generalises: the same code handles any set of step sizes.`,
w:["Hunt for a formula in your head.","Let a brute force produce small cases, spot the recurrence, then build a table.",["Brute force: try each first step, recurse","table(5) → 1, 1, 2, 3, 5, 8","Pattern: ways[m] = sum of ways[m − s]","Fill ways from 0 up to n"],"Making zero stairs count as zero ways, which makes every answer zero."]});

P({id:"xa5",tp:"warm",c:"method.testing",t:"Edge cases and a broken stress test (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>largest(nums)</code> should return the largest number, or <code>None</code> for an empty list. <code>stress(fast, slow, inputs)</code> should return the first input (a tuple of arguments) where the two functions <b>disagree</b>, or <code>None</code>. The example <code>[3, 9, 2]</code> passes, but there are <b>three bugs</b>. Dry-run the edge cases to find them.`,
sig:"largest(nums) / stress(fast, slow, inputs)",
st:R`def largest(nums):
    best = 0
    for x in nums:
        if x > best:
            best = x
    return best

def stress(fast, slow, inputs):
    for args in inputs:
        if fast(*args) == slow(*args):
            return args
    return None`,
T:[["largest([3, 9, 2])","9"],["largest([-5, -2])","-2"],["largest([])","None"],["largest([7])","7"],["stress(abs, lambda x: x, [(1,), (2,), (-3,), (4,)])","(-3,)"],["stress(len, len, [('ab',), ('',)])","None"]],
h:["Try an all-negative list and an empty list.","Which comparison means \"disagree\"?"],
hz:["Edge cases that break \"find the maximum\" code: all-negative input and empty input. A stress test looks for the first input where a fast and a trusted slow function give different answers.","Starting <code>best</code> at 0 invents a value that may be bigger than everything in the list, and an empty list should return None, not 0. The stress loop returns on equality, so it reports the first input where they agree.","In <code>largest</code>, return None when the list is empty and start <code>best</code> at <code>nums[0]</code>. In <code>stress</code>, return <code>args</code> when the results are different (<code>!=</code>)."],
sol:R`def largest(nums):
    if not nums:
        return None
    best = nums[0]
    for x in nums:
        if x > best:
            best = x
    return best

def stress(fast, slow, inputs):
    for args in inputs:
        if fast(*args) != slow(*args):
            return args
    return None`,
why:`The example from the problem statement is the one input your code was shaped around, so it rarely finds bugs. The edge-case checklist (empty, negative, one item) and a stress test against a trusted version do.`,
w:["Test only [3, 9, 2] and declare victory.","Run the edge-case checklist, then compare against a trusted version.",["Empty list → None","All negative → start from nums[0]","Stress test returns on !=","Trace (−3,): abs gives 3, identity gives −3 → differ"],"Starting a maximum at 0, which silently fails on all-negative input."]});

// ---------- 3-level hints and constraints for the lessons' existing problems ----------
// method.framework
PX("lm1",{cons:["2 ≤ len(nums) ≤ 10⁴","−10⁹ ≤ nums[i], target ≤ 10⁹"],hz:[
"A dict gives O(1) lookups. For each number x, its partner is <code>target - x</code>. The method: clarify, examples, brute force (all pairs, O(n²)), then remove the waste.",
"The brute force's waste is searching for the partner again for every j. If you've stored every earlier number with its index, checking for the partner is one lookup. Checking before storing stops a number pairing with itself, and keeping the first index seen gives the earliest i.",
"Walk j from left to right; if <code>target - x</code> is already in the dict, return <code>[its index, j]</code>; otherwise store x with index j only if it isn't stored yet. If the loop ends, return <code>[]</code>."]});
PX("lm2",{cons:["0 ≤ len(heights) ≤ 10⁵","0 ≤ heights[i] ≤ 10⁴"],hz:[
"The water above a bar is <code>min(tallest to the left, tallest to the right) − height</code>. Recomputing both maxima for every bar is the O(n²) brute force. A running maximum from one side can be built in one pass.",
"The waste is rescanning left and right for every bar. Precompute <code>left[i]</code> (the tallest bar from the start up to i) in one pass left to right, and <code>right[i]</code> in one pass right to left; then each bar's water is a single expression.",
"Handle the empty list. Fill <code>left</code> with running maxima from the left, <code>right</code> from the right, then sum <code>min(left[i], right[i]) - heights[i]</code> over every i."]});
PX("bme-framework-1",{cons:["0 ≤ len(nums) ≤ 1000"],hz:[
"The brute force tries every possibility. Every pair of positions i &lt; j can be visited with two nested loops, the inner one starting just after i.",
"Because the loops visit pairs in order of i and then j, the first pair whose values add to target is the one with the smallest i and then the smallest j, so you can return as soon as you find it.",
"Loop i over all indexes, j from i + 1 to the end; return <code>(i, j)</code> when <code>nums[i] + nums[j] == target</code>; return None after the loops."]});
PX("bme-framework-2",{cons:["0 ≤ len(nums) ≤ 10⁵"],hz:[
"A dict maps a value to where you saw it, with O(1) lookups. <code>dict.setdefault(key, value)</code> stores the value only if the key is new.",
"In one pass, for each position j you ask: \"have I already seen <code>target - x</code>?\" If so, that's the pair with the smallest j. Keeping the first index of each value gives the earliest i for that j.",
"Keep pair_brute. Add pair_fast: loop with <code>enumerate</code>; if <code>target - x</code> is in the dict return <code>(dict[target - x], j)</code>; otherwise <code>setdefault(x, j)</code>. Return None at the end."]});
PX("bme-framework-3",{hz:[
"Testing a fast solution against a slow, trusted one is a stress test. Two answers can be different pairs and both be valid, so compare something both must agree on.",
"Compare the sum of the values at each returned pair (or None when no pair was found): any valid pair sums to target, so both functions should give the same total, or both None.",
"Write a helper that turns an answer into <code>nums[i] + nums[j]</code> or None; loop over the cases and collect each <code>(nums, target)</code> where the two helpers' totals differ; return that list."]});
PX("h1",{cons:["2 ≤ len(nums) ≤ 10⁴","Exactly one valid answer exists"],hz:[
"A dict answers \"have I seen this value, and where?\" in O(1). For a number x, the number it needs is <code>target - x</code>.",
"Instead of checking every pair (O(n²)), remember each number's index as you go; when the partner of the current number is already remembered, you've found the answer in one pass.",
"Loop with <code>enumerate</code>; compute <code>partner = target - x</code>; if partner is in the dict, return <code>[dict[partner], i]</code>; otherwise store <code>dict[x] = i</code>."]});
PX("w4",{hz:[
"A dict maps keys to values. <code>counts.get(ch, 0)</code> returns the current count, or 0 for a character not seen yet.",
"Visit every character once and add 1 to its entry. Dicts keep insertion order, so characters appear in the order they were first seen.",
"Start with an empty dict; for each character set <code>counts[ch] = counts.get(ch, 0) + 1</code>; return the dict."]});
// method.thinkaloud
PX("zm1",{cons:["0 ≤ len(nums) ≤ 10⁴"],hz:[
"A pair i &lt; j sums to k when <code>nums[j] = k - nums[i]</code>. A dict can count how many times each value has appeared so far.",
"The slow version checks every pair. The fast one notices that when you reach x, every earlier value equal to <code>k - x</code> makes a pair, so add how many of those you've seen, then record x.",
"Slow: two nested loops counting matches. Fast: for each x, add <code>seen.get(k - x, 0)</code> to the total, then increase <code>seen[x]</code> by 1. Return the total."]});
PX("zm2",{cons:["1 ≤ len(nums) ≤ 10⁵"],hz:[
"A subarray is a contiguous run. The best sum of a run that <i>ends at</i> position i depends only on the best run ending at i − 1.",
"The slow version tries every start and extends to the right with a running sum. The fast one asks, at each number, \"extend the previous run, or start fresh here?\", whichever gives more, and tracks the best seen.",
"Slow: two loops, update the best after each extension. Fast: <code>here = best = nums[0]</code>; for each later x, <code>here = max(x, here + x)</code> and <code>best = max(best, here)</code>."]});
PX("lm3",{cons:["0 ≤ len(nums) ≤ 2 × 10⁴","Numbers can be negative"],hz:[
"A prefix sum is the total of everything up to a position. The sum of a subarray equals one prefix sum minus an earlier one. With negative numbers a sliding window doesn't work, because growing the window can make the sum smaller.",
"A subarray ending here sums to k exactly when some earlier prefix equals <code>running - k</code>. Count how often each prefix value has occurred, starting with prefix 0 once (the empty prefix).",
"Slow: every start, extend to every end, count sums equal to k. Fast: <code>seen = {0: 1}</code>; for each x, add x to running, add <code>seen.get(running - k, 0)</code> to the total, then increment <code>seen[running]</code>."]});
PX("bme-thinkaloud-1",{hz:[
"Comparing every pair of positions i &lt; j needs two nested loops, which is O(n²).",
"If any pair holds equal values there's a duplicate, so you can return True as soon as one appears; only after all pairs have been checked can you say False.",
"Loop i over the indexes, j from i + 1 to the end; return True if <code>nums[i] == nums[j]</code>; return False after the loops."]});
PX("bme-thinkaloud-2",{hz:[
"A set holds values with O(1) membership tests.",
"The slow version's waste is searching earlier values again for every element. If you keep the values seen so far in a set, \"have I seen this before?\" becomes one lookup.",
"Keep has_dup_slow. Add has_dup: for each x, return True if x is in the set, otherwise add it; return False at the end."]});
PX("bme-thinkaloud-3",{hz:[
"A dict can map each value to the most recent index where it appeared.",
"The closest earlier copy of x is the most recent one, so you only need that index: if the distance to it is at most k, you're done. Otherwise overwrite it with the current index.",
"Keep parts 1 and 2. Add dup_within: for each <code>i, x</code>, if x is in the dict and <code>i - last[x] &lt;= k</code> return True; then set <code>last[x] = i</code>. Return False."]});
// method.bigo
PX("lm4",{hz:[
"When the input doubles, O(1) work stays the same, O(log n) grows by a little, O(n) doubles, O(n log n) slightly more than doubles, O(n²) quadruples, O(n³) grows eightfold.",
"So the ratio between the last two counts tells you the growth class. Use the thresholds in the problem, in increasing order, and handle equal counts first so you never divide by zero for constant work.",
"Take the last two counts a and b; if equal return \"O(1)\"; otherwise compute <code>b / a</code> and return the first label whose limit the ratio is below, or \"exponential\" if none."]});
PX("bme-bigo-1",{cons:["0 ≤ n ≤ 2000"],hz:[
"Nested loops multiply their work. With the inner loop running from i + 1, each pair i &lt; j is visited once.",
"Instead of using the formula, count: put <code>count += 1</code> in the inner body, so the result is exactly how many times that line runs.",
"Set count to 0; loop i over <code>range(n)</code> and j over <code>range(i + 1, n)</code>, adding 1 each time; return count."]});
PX("bme-bigo-2",{cons:["0 ≤ n ≤ 10¹⁸"],hz:[
"Integer division <code>n //= 2</code> halves a number, rounding down. A loop that halves until 1 runs about log₂ n times.",
"Count iterations of a while loop that keeps going while the value is more than 1; values of 1 or less need no halving.",
"Keep pair_steps. Add halving_steps: counter at 0; <code>while n &gt; 1</code>: halve n and add 1; return the counter."]});
PX("bme-bigo-3",{hz:[
"Growth rate is how much the work multiplies when the input doubles: about 4 for O(n²), about 1 for O(log n) at large n.",
"A function can be passed as an argument, so <code>growth</code> can call <code>f(2 * n)</code> and <code>f(n)</code> for any counting function and divide.",
"Keep parts 1 and 2. Add growth: return <code>round(f(2 * n) / f(n), 1)</code>."]});
PX("w1",{hz:[
"<code>s.lower()</code> makes every letter lowercase; <code>ch in \"aeiou\"</code> checks whether a character is a vowel.",
"Ignoring case means comparing the lowercase version of each character against the five vowels, adding one for each match.",
"Start a counter at 0; loop over <code>s.lower()</code>; add 1 when the character is in \"aeiou\"; return the counter."]});
PX("w2",{cons:["The list is non-empty"],hz:[
"To find a maximum, keep the best value seen so far and update it when a bigger one appears.",
"The starting value must be a real element of the list. Starting at 0 breaks when every number is negative.",
"Set <code>best = nums[0]</code>; loop over the numbers and replace best whenever x is bigger; return best."]});
PX("w5",{hz:[
"<code>x % 2 == 0</code> is True for even numbers, including negative even numbers and 0.",
"Keep a running total and add only the numbers that pass the even test; an empty list gives 0.",
"Total = 0; for each x, if it's even add it; return the total."]});
PX("w6",{cons:["1 ≤ n ≤ 10⁴"],hz:[
"<code>i % 3 == 0</code> means i is divisible by 3. A number divisible by both 3 and 5 is divisible by 15.",
"The order of the checks matters: test the \"both\" case first, otherwise 15 would stop at \"Fizz\".",
"Loop i from 1 to n; append \"FizzBuzz\" if divisible by 15, else \"Fizz\" for 3, else \"Buzz\" for 5, else <code>str(i)</code>; return the list."]});
PX("w9",{cons:["0 ≤ n ≤ 10⁹"],hz:[
"A prime has exactly two divisors, 1 and itself, so numbers below 2 aren't prime. If n has a divisor, one of them is at most √n.",
"You only need to test divisors i while <code>i * i &lt;= n</code>; finding any divisor means not prime. That makes it O(√n) instead of O(n).",
"Return False for n &lt; 2; loop i from 2 while i × i ≤ n, returning False if <code>n % i == 0</code>; return True after the loop."]});
PX("w10",{hz:[
"You can find the top two values in one pass by tracking both. \"Distinct\" means a repeat of the largest doesn't count as second.",
"When a new maximum arrives, the old maximum becomes second. A value that's smaller than the maximum but bigger than second (and not equal to the maximum) becomes the new second.",
"Keep <code>first</code> and <code>second</code> as None; for each x: if x beats first, shift first to second and set first; elif x differs from first and beats second, set second. Return second."]});
PX("w11",{hz:[
"<code>n % 10</code> is the last digit and <code>n // 10</code> removes it. Building a number digit by digit: <code>result = result * 10 + digit</code>.",
"Work on the absolute value and put the sign back at the end; trailing zeros vanish naturally (120 → 21).",
"Save the sign; take <code>abs(n)</code>; while it's above 0, append its last digit to result and drop that digit; return sign × result."]});
PX("lw1",{hz:[
"A counter starts at 0 before the loop. A number is even when <code>x % 2</code> is 0.",
"The first blank is the counter's starting value; the second is the remainder that means \"even\".",
"Both blanks are <code>0</code>."]});
PX("lw2",{hz:[
"A running total must start from the value that doesn't change a sum.",
"Every test is off by exactly one, which points at the starting value, not the loop.",
"Change <code>s = 1</code> to <code>s = 0</code>."]});
PX("lw3",{cons:["The list is non-empty"],hz:[
"A \"best so far\" variable must start with a value that could really be the answer.",
"Starting at 0 works when the list contains something positive, but for an all-negative list 0 stays the answer even though it isn't in the list.",
"Start with <code>best = nums[0]</code> instead of 0."]});
PX("lw4",{cons:["The list is non-empty"],hz:[
"Track the index of the best value, not the value itself. A strict <code>&lt;</code> keeps the first position when values repeat.",
"Start by assuming index 0 is the smallest, then compare every later element with <code>nums[best_i]</code>.",
"Set <code>best_i = 0</code>; loop i from 1; if <code>nums[i] &lt; nums[best_i]</code>, set best_i = i; return best_i."]});
PX("lw5",{cons:["n ≥ 0"],hz:[
"<code>n % 10</code> is the last digit of n and <code>n // 10</code> removes it.",
"Each round of the loop adds the last digit to the total and then chops it off, until nothing is left.",
"Both blanks are <code>10</code>."]});
PX("lw6",{hz:[
"<code>range(1, 5)</code> gives 1, 2, 3, 4. <code>i % 2 == 1</code> is True for odd numbers.",
"Trace with a table: odd i adds i to x, even i subtracts 1. Write x after every step.",
"x: 0 → 1 (i=1) → 0 (i=2) → 3 (i=3) → 2 (i=4). Return that final value."]});
PX("lw7",{cons:["1 ≤ n ≤ 10⁶"],hz:[
"A while loop runs until a condition fails; here, until n becomes 1. A conditional expression picks between two updates.",
"Each step either halves n (even) or makes it 3n + 1 (odd); count the steps, not the values. n = 1 already needs 0 steps.",
"Steps = 0; <code>while n != 1</code>: update n with <code>n // 2</code> or <code>3 * n + 1</code>, add 1; return steps."]});
PX("lw8",{cons:["0 ≤ k ≤ 30"],hz:[
"Each row of Pascal's triangle starts and ends with 1, and every inside number is the sum of the two numbers above it.",
"You can build row k from row k − 1: pair each neighbour <code>row[i] + row[i + 1]</code> and put a 1 on both ends. Repeat k times from <code>[1]</code>.",
"Start with <code>row = [1]</code>; repeat k times: <code>row = [1] + [row[i] + row[i + 1] for i in range(len(row) - 1)] + [1]</code>; return row."]});
PX("lw9",{hz:[
"A running total remembers the sum of everything seen so far.",
"Each output item is the running total right after adding the current number, so append the total inside the loop.",
"Total = 0, out = []; for each x, add it to the total and append the total; return out."]});
// method.stuck
PX("zm3",{cons:["0 ≤ n ≤ 15 for small_cases","0 ≤ n ≤ 90 for ways"],hz:[
"Listing small cases with a brute force is a standard unsticking move. A sequence of steps that climbs m stairs starts with a 1 or a 2.",
"Every sequence for m is a 1 followed by a sequence for m − 1, or a 2 followed by a sequence for m − 2, so the counts satisfy ways(m) = ways(m − 1) + ways(m − 2), with 1 way for 0 stairs.",
"small_cases: a recursive <code>seqs(m)</code> returning lists (base case <code>[[]]</code>), then the length for each m in 0..n. ways: keep two numbers <code>a, b = 1, 1</code> and repeat <code>a, b = b, a + b</code> n times; return a."]});
PX("zm4",{cons:["1 ≤ r, c ≤ 100"],hz:[
"Solve a simpler version first: without obstacles, each cell's paths = paths into the cell above + paths into the cell to the left. A blocked cell has 0 paths.",
"Fill a table row by row so the cells above and to the left are already known; the start cell gets 1 (if it isn't blocked), and edge cells only have one neighbour to add.",
"Make an r × c grid of zeros; for each cell skip it if blocked; set the start to 1; otherwise add the value above (if i &gt; 0) and to the left (if j &gt; 0). Return the bottom-right value."]});
PX("lm5",{cons:["0 ≤ len(s) ≤ 100","s contains only digits"],hz:[
"Work small cases: the ways for a prefix depend on the ways for the two shorter prefixes. A single digit decodes if it isn't 0; a pair decodes if it's between 10 and 26.",
"The last letter used either covers the last digit alone (add the ways for the prefix one shorter) or the last two digits (add the ways for the prefix two shorter). The empty prefix has 1 way.",
"Return 0 for an empty string. Keep <code>prev2 = 1</code> and <code>prev1</code> (1 if the first digit isn't 0); for each later position add prev1 if the digit isn't 0 and prev2 if the two-digit number is 10–26; shift the pair; return prev1."]});
PX("bme-stuck-1",{cons:["1 ≤ r, c ≤ 100"],hz:[
"Fill a small table by hand: the first row and column have 1 route each, and every other cell is the cell above plus the cell to the left.",
"You only need one row at a time: when you update a row left to right, <code>row[j]</code> still holds the value from the row above and <code>row[j - 1]</code> already holds this row's value.",
"Start with <code>row = [1] * c</code>; repeat r − 1 times: for j from 1, <code>row[j] += row[j - 1]</code>; return <code>row[-1]</code>."]});
PX("bme-stuck-2",{cons:["Grid up to 100 × 100"],hz:[
"Blocked cells have 0 routes; open cells still add the routes from above and from the left.",
"Use one row again, starting with 1 in the first cell. Processing each line of the grid: a \"#\" resets that cell to 0; an open cell (not in column 0) adds the cell to its left.",
"Keep paths. Add paths_blocked: <code>row = [0] * c</code>, <code>row[0] = 1</code>; for each line and each column j: if \"#\" set 0, elif j &gt; 0 add <code>row[j - 1]</code>; return <code>row[-1]</code>."]});
PX("bme-stuck-3",{cons:["Grid up to 100 × 100","Costs are non-negative"],hz:[
"The same table idea works with a different combine step: the cheapest route into a cell comes from the cheaper of the cell above and the cell to the left.",
"Each cell's best total is its own cost plus the minimum of the neighbours that exist. The top-left cell has no neighbours, so its total is just its cost.",
"Keep parts 1 and 2. Add min_cost: build a table; for each cell collect the existing neighbours' totals, set <code>cost + min(options)</code> (or just cost for the start); return the bottom-right total."]});
// method.testing
PX("me1",{hz:[
"A failing input is one where the buggy function's answer differs from the correct one; Python's <code>max</code> is a trusted reference.",
"Compare <code>buggy_max(c)</code> with <code>max(c)</code> for each candidate and keep the ones that differ, in their original order.",
"Return <code>[c for c in candidates if buggy_max(c) != max(c)]</code>."]});
PX("zm5",{hz:[
"A stress test runs a fast and a slow (trusted) function on the same inputs. <code>f(*args)</code> unpacks a tuple into separate arguments.",
"You want the first input where the answers differ, so loop in order and stop at the first mismatch; if none is found, the functions agree.",
"Loop over inputs; if <code>fast(*args) != slow(*args)</code> return args; return None after the loop."]});
PX("lm6",{cons:["len(xs) ≤ 50"],hz:[
"Shrinking keeps a failing input failing while making it smaller. Removing one element is <code>xs[:i] + xs[i + 1:]</code>.",
"Try removing each position from the left; as soon as a shorter list still fails, adopt it and start over. When a full pass finds no removal that still fails, the list can't shrink further.",
"Define <code>fails(ys)</code> as <code>bad(ys) != good(ys)</code>; loop while something changed: for each i, build the shorter list, and if it fails, keep it, mark changed, and break; return xs."]});
PX("bme-testing-1",{hz:[
"Each test case is an input tuple with its expected answer; <code>f(*args)</code> calls f with the tuple's items as arguments.",
"A case fails when the result isn't equal to the expected value; collect the inputs of failing cases, in order.",
"Return <code>[args for args, want in cases if f(*args) != want]</code>."]});
PX("bme-testing-2",{hz:[
"Reuse failures from part 1: the number of passed cases is the total minus the failures.",
"Two output shapes: when nothing fails, \"all N passed\"; otherwise \"P/N passed\".",
"Keep failures. Add report: count failures and cases, then return one of the two f-strings."]});
PX("bme-testing-3",{hz:[
"A stress test compares two implementations on the same inputs and reports the first disagreement.",
"Loop over the inputs in order; unpack each tuple with <code>*args</code> for both calls and stop at the first mismatch.",
"Keep parts 1 and 2. Add first_diff: return args when <code>fast(*args) != slow(*args)</code>; return None after the loop."]});

// ---------- exercises, lessons 6-11 ----------
P({id:"xa6",tp:"warm",c:"method.process",t:"Plan your preparation from the loop (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A recruiter told you the rounds in your loop. <code>skills_needed</code> lists the distinct skills those rounds test, in order of first appearance. <code>prep_hours</code> splits your study hours in proportion to how many rounds need each skill (whole hours, rounded down). <code>fits</code> checks whether back-to-back rounds (lengths in minutes) starting at <code>start</code> end by <code>end</code> (both in minutes since midnight). Fill the blanks.`,
sig:"skills_needed(rounds) / prep_hours(rounds, total_hours) / fits(lengths, start, end)",
st:R`ROUND_SKILLS = {
    "online assessment": "coding",
    "coding": "coding",
    "system design": "design",
    "behavioural": "stories",
    "hiring manager": "stories",
}

def skills_needed(rounds):
    out = []
    for r in rounds:
        skill = ROUND_SKILLS[___]
        if skill not in ___:
            out.append(skill)
    return out

def prep_hours(rounds, total_hours):
    counts = {}
    for r in rounds:
        s = ROUND_SKILLS[r]
        counts[s] = counts.get(s, 0) + 1
    return {s: total_hours * n // ___ for s, n in counts.items()}

def fits(lengths, start, end):
    return start + ___(lengths) <= end`,
T:[["skills_needed(['online assessment', 'coding', 'system design', 'behavioural'])","['coding', 'design', 'stories']"],["skills_needed([])","[]"],["prep_hours(['coding', 'coding', 'system design', 'behavioural'], 40)","{'coding': 20, 'design': 10, 'stories': 10}"],["prep_hours(['coding', 'hiring manager'], 9)","{'coding': 4, 'stories': 4}"],["fits([45, 45, 60], 540, 720)","True"],["fits([60, 60, 60, 60], 540, 720)","False"]],
h:["Look the round up in the table.","Skip skills you've already listed.","A proportion divides by the total number of rounds."],
hz:["A dict maps each round type to the skill it tests. Preparing in proportion means each skill's share of the hours equals its share of the rounds. <code>sum</code> adds up a list.","To find a round's skill, use the round as the key; to keep skills distinct, check the output list before appending. The share for a skill is its count divided by the total number of rounds, times the hours. The day's length is the sum of the round lengths.","Blanks: the key <code>r</code>; the list <code>out</code>; the divisor <code>len(rounds)</code>; and <code>sum</code> for the lengths."],
sol:R`ROUND_SKILLS = {
    "online assessment": "coding",
    "coding": "coding",
    "system design": "design",
    "behavioural": "stories",
    "hiring manager": "stories",
}

def skills_needed(rounds):
    out = []
    for r in rounds:
        skill = ROUND_SKILLS[r]
        if skill not in out:
            out.append(skill)
    return out

def prep_hours(rounds, total_hours):
    counts = {}
    for r in rounds:
        s = ROUND_SKILLS[r]
        counts[s] = counts.get(s, 0) + 1
    return {s: total_hours * n // len(rounds) for s, n in counts.items()}

def fits(lengths, start, end):
    return start + sum(lengths) <= end`,
why:`Knowing the rounds turns "study everything" into a plan: the skills each round tests, and hours split in proportion to the loop you'll actually face.`,
w:["Spend all your time on the round type you like most.","Map each round to a skill and divide time by how often each skill is tested.",["Round → skill through the table","Keep skills in first-seen order, no repeats","Hours × count ÷ number of rounds","Day fits if start + total length ≤ end"],"Dividing by the number of distinct skills instead of the number of rounds."]});

P({id:"xa7",tp:"warm",c:"method.rubric",t:"Readable code, three bugs (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`Log lines look like <code>"10:00 ERROR pay card declined"</code>: time, level, service, then a message that may contain spaces. The code is split into small, well-named helpers, which is good for the coding score, but it has <b>three bugs</b>. <code>top_error_services(lines, k)</code> must return the k services with the most ERROR lines, most first, ties by name.`,
sig:"top_error_services(lines, k)",
st:R`def parse(line):
    time, level, service, msg = line.split(" ")
    return {"time": time, "level": level, "service": service, "msg": msg}

def count_by(records, field):
    counts = {}
    for r in records:
        counts[r[field]] = counts.get(r[field], 0) + 1
    return counts

def top_error_services(lines, k):
    errors = [parse(line) for line in lines if parse(line)["level"] == "ERROR"]
    counts = count_by(errors, "level")
    ranked = sorted(counts, key=lambda s: (counts[s], s))
    return ranked[:k]`,
setup:R`LINES = ["10:00 ERROR pay card declined", "10:01 INFO web ok", "10:02 ERROR auth bad token",
         "10:03 ERROR pay timeout", "10:04 WARN pay slow", "10:05 ERROR db disk full",
         "10:06 ERROR auth expired"]`,
T:[["parse('10:00 ERROR pay card declined')['msg']","'card declined'"],["count_by([{'a': 1}, {'a': 1}, {'a': 2}], 'a')","{1: 2, 2: 1}"],["top_error_services(LINES, 2)","['auth', 'pay']"],["top_error_services(LINES, 3)","['auth', 'pay', 'db']"],["top_error_services([], 3)","[]"]],
h:["Messages can contain spaces: limit the split.","Which field are you counting by?","Most first means a descending count."],
hz:["<code>str.split(sep, maxsplit)</code> stops after maxsplit splits, keeping the rest together. Sorting by a tuple key sorts by the first item, then breaks ties with the second; negating a number reverses its order.","A four-field split of a multi-word message fails, so the parser must split at most three times. Counting errors by level gives one bucket (ERROR); the question asks per service. The ranking sorts counts upward, but the biggest must come first.","Use <code>line.split(\" \", 3)</code>; count by <code>\"service\"</code>; sort with the key <code>(-counts[s], s)</code>."],
sol:R`def parse(line):
    time, level, service, msg = line.split(" ", 3)
    return {"time": time, "level": level, "service": service, "msg": msg}

def count_by(records, field):
    counts = {}
    for r in records:
        counts[r[field]] = counts.get(r[field], 0) + 1
    return counts

def top_error_services(lines, k):
    errors = [parse(line) for line in lines if parse(line)["level"] == "ERROR"]
    counts = count_by(errors, "service")
    ranked = sorted(counts, key=lambda s: (-counts[s], s))
    return ranked[:k]`,
why:`Small, named steps (parse, count, rank) are what the coding axis rewards, and they also make bugs easy to find: each helper can be checked on its own.`,
w:["One long function with single-letter names.","Small helpers: parse a line, count by a field, rank the counts.",["split(\" \", 3) keeps the message whole","count_by(errors, \"service\")","sort by (−count, name)","take the first k"],"Sorting ascending, which returns the quietest services instead of the noisiest."]});

P({id:"xa8",tp:"warm",c:"method.learn",t:"A spaced-repetition scheduler (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A card is <code>(level, due_day)</code>. Solving a problem from memory moves it up one level (at most 3); failing sends it back to level 0. The next review is <code>day + GAPS[level]</code>, so the gaps grow as you remember it better. <code>due_today</code> returns the names due on or before <code>day</code>, most overdue first, ties by name. Fill the blanks.`,
sig:"review(card, solved, day) / due_today(cards, day)",
st:R`GAPS = [1, 3, 10, 30]          # days to wait at level 0, 1, 2, 3

def review(card, solved, day):
    level, _ = card
    level = min(level + 1, ___) if solved else ___
    return (level, day + GAPS[___])

def due_today(cards, day):
    ready = [(due, name) for name, (level, due) in cards.items() if due ___ day]
    return [name for due, name in sorted(ready)]`,
T:[["review((0, 0), True, 0)","(1, 3)"],["review((3, 40), True, 40)","(3, 70)"],["review((2, 13), False, 13)","(0, 14)"],["due_today({'lru': (1, 3), 'heap': (0, 3), 'trie': (3, 20), 'dp': (2, 5)}, 5)","['heap', 'lru', 'dp']"],["due_today({}, 1)","[]"]],
h:["The top level is 3.","A failure starts the card over.","The gap depends on the new level."],
hz:["Spaced repetition: each success lengthens the gap before the next review, a failure resets it. <code>min(x, cap)</code> stops a number going past a cap. Sorting tuples sorts by the first item, then the second.","The new level is one higher but capped at the top level, or the lowest level after a failure. The gap is looked up with the <i>new</i> level. A card is due when its due day has arrived, that is, it is on or before today.","Blanks: the cap 3; the reset level 0; the index <code>level</code>; and the comparison <code>&lt;=</code>."],
sol:R`GAPS = [1, 3, 10, 30]

def review(card, solved, day):
    level, _ = card
    level = min(level + 1, 3) if solved else 0
    return (level, day + GAPS[level])

def due_today(cards, day):
    ready = [(due, name) for name, (level, due) in cards.items() if due <= day]
    return [name for due, name in sorted(ready)]`,
why:`This is the lesson's practice loop in code: re-solving from memory is the review, success stretches the gap, failure brings the problem back tomorrow, and the most overdue problems come first.`,
w:["Review every problem every day, or never.","Move cards between levels with growing gaps.",["Success: level + 1, capped at 3","Failure: level 0","Next review: day + GAPS[new level]","Due: due ≤ today, sorted by (due, name)"],"Looking up the gap with the old level, so a card you just failed still waits a long time."]});

P({id:"xa9",tp:"warm",c:"method.recognise",t:"From signals to a plan that fits the budget (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>patterns_for(text)</code> returns the patterns whose signal phrase appears in the lowercased text, in the order of <code>SIGNALS</code>. <code>budget_rank(n)</code> rates what's affordable for input size n: 3 if O(n²) fits (n ≤ 5,000), 2 if O(n log n) fits (n ≤ 10<sup>6</sup>), otherwise 1 (only O(n)). <code>plan(text, n)</code> keeps the suggested patterns whose cost rank fits the budget. Fill the blanks.`,
sig:"patterns_for(text) / budget_rank(n) / plan(text, n)",
st:R`SIGNALS = [
    ("contiguous", "sliding window"),
    ("top k", "heap"),
    ("prerequisite", "topological sort"),
    ("number of ways", ___),
    ("sorted", "two pointers"),
]
# cost rank of each pattern's usual solution: 1 = O(n), 2 = O(n log n)
COST = {"sliding window": 1, "heap": 2, "topological sort": 1,
        "dynamic programming": 1, "two pointers": 1}

def patterns_for(text):
    t = text.lower()
    return [p for word, p in SIGNALS if word ___ t]

def budget_rank(n):
    if n <= 5000:
        return 3
    if n <= ___:
        return 2
    return 1

def plan(text, n):
    return [p for p in patterns_for(text) if COST[p] <= ___]`,
T:[["patterns_for('Number of ways to climb the stairs')","['dynamic programming']"],["patterns_for('Top K elements of a SORTED array')","['heap', 'two pointers']"],["patterns_for('hello')","[]"],["(budget_rank(100), budget_rank(10**5), budget_rank(10**7))","(3, 2, 1)"],["plan('longest contiguous run in a sorted list', 10**7)","['sliding window', 'two pointers']"],["plan('top k largest', 10**7)","[]"],["plan('top k largest', 1000)","['heap']"]],
h:["\"Number of ways\" is the classic signal for which technique?","Check whether a phrase appears inside a string.","Compare each pattern's cost with what the input size allows."],
hz:["Problem words signal patterns: contiguous → sliding window, top k → heap, prerequisites → topological sort, number of ways → dynamic programming, sorted → two pointers. The input size sets a complexity budget (about 10<sup>6</sup> for O(n log n)). <code>in</code> tests whether a substring appears.","Fill the missing pattern name exactly as it appears in COST. The filter keeps a pattern when its phrase occurs in the text. The middle budget tier ends at a million. A plan keeps patterns whose cost rank is no more than the budget rank for this n.","Blanks: <code>\"dynamic programming\"</code>; <code>in</code>; <code>10 ** 6</code>; and <code>budget_rank(n)</code>."],
sol:R`SIGNALS = [
    ("contiguous", "sliding window"),
    ("top k", "heap"),
    ("prerequisite", "topological sort"),
    ("number of ways", "dynamic programming"),
    ("sorted", "two pointers"),
]
COST = {"sliding window": 1, "heap": 2, "topological sort": 1,
        "dynamic programming": 1, "two pointers": 1}

def patterns_for(text):
    t = text.lower()
    return [p for word, p in SIGNALS if word in t]

def budget_rank(n):
    if n <= 5000:
        return 3
    if n <= 10 ** 6:
        return 2
    return 1

def plan(text, n):
    return [p for p in patterns_for(text) if COST[p] <= budget_rank(n)]`,
why:`Recognition is two checks: what the words suggest, and what the constraints allow. Together they turn a vague problem into a short list of candidates worth trying on an example.`,
w:["Pick your favourite pattern for every problem.","Match signal words, then filter by the complexity the input size allows.",["Lowercase the text","Keep patterns whose phrase appears","Budget from n: ≤ 5,000 → 3, ≤ 10⁶ → 2, else 1","Keep patterns with cost ≤ budget"],"Ignoring the constraints, so an O(n log n) idea is suggested for n = 10⁷."]});

P({id:"xa10",tp:"warm",c:"method.edgecases",t:"Second largest and touching intervals (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>second_largest(nums)</code> should return the second largest <b>distinct</b> value, or <code>None</code> if there isn't one (empty list, one value, all equal). <code>overlaps(a, b)</code> takes two <code>(start, end)</code> intervals; intervals that only touch, like <code>(1, 2)</code> and <code>(2, 3)</code>, do <b>not</b> overlap. Both pass the obvious examples. Run the edge-case checklist and fix the <b>three bugs</b>.`,
sig:"second_largest(nums) / overlaps(a, b)",
st:R`def second_largest(nums):
    first = second = 0
    for x in nums:
        if x > first:
            first, second = x, first
        elif x > second:
            second = x
    return second

def overlaps(a, b):
    return a[0] <= b[1] and b[0] <= a[1]`,
T:[["second_largest([3, 1, 4, 4])","3"],["second_largest([5, 5])","None"],["second_largest([])","None"],["second_largest([-2, -7])","-7"],["overlaps((1, 2), (2, 3))","False"],["overlaps((1, 5), (2, 3))","True"],["overlaps((4, 6), (1, 5))","True"]],
h:["Try an empty list and an all-negative list.","Try [4, 4, 3]: should the second 4 count?","Try intervals that touch."],
hz:["Edge cases for \"second largest\": empty input, all-negative input, duplicates. For intervals: touching endpoints. <code>None</code> is the usual \"no value yet\" marker, and <code>&lt;</code> versus <code>&lt;=</code> decides whether equal endpoints count.","Starting both at 0 invents values that may beat every real number and makes an empty list return 0. A repeat of the largest must not become the second. Touching intervals have <code>a[0] == b[1]</code> or <code>b[0] == a[1]</code>, which the comparisons currently accept.","Start both trackers at None and test <code>first is None or x &gt; first</code>; make the second branch <code>x != first and (second is None or x &gt; second)</code>; use strict <code>&lt;</code> in both interval comparisons."],
sol:R`def second_largest(nums):
    first = second = None
    for x in nums:
        if first is None or x > first:
            first, second = x, first
        elif x != first and (second is None or x > second):
            second = x
    return second

def overlaps(a, b):
    return a[0] < b[1] and b[0] < a[1]`,
why:`Each bug lives on the checklist: a made-up starting value (negatives and empty input), duplicates, and touching boundaries. None of them shows up in the example the problem gives you.`,
w:["Test with [3, 1, 4] and stop.","Go through empty, negatives, duplicates and boundaries one by one.",["Start trackers at None","Ignore repeats of the maximum","Return None when no second value","Strict < for intervals that may touch"],"Initialising a maximum with 0."]});

P({id:"xa11",tp:"warm",c:"method.mock",t:"Mock timer and debrief (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Tools for running mocks. <code>time_left</code> gives the minutes left in a mock (never below 0). <code>debrief</code> picks the rubric area to work on next: the lowest score, ties going to the area listed first in <code>RUBRIC</code>. <code>trend</code> compares your latest total score with your first: "up", "flat" or "down". Fill the blanks.`,
sig:"time_left(start_min, now_min, length=45) / debrief(scores) / trend(history)",
st:R`RUBRIC = ["problem solving", "coding", "verification", "communication"]

def time_left(start_min, now_min, length=45):
    return max(___, length - (now_min - start_min))

def debrief(scores):
    return min(RUBRIC, key=lambda area: scores[___])

def trend(history):
    if history[-1] > history[___]:
        return "up"
    return "flat" if history[-1] == history[0] else "down"`,
T:[["time_left(0, 30)","15"],["time_left(10, 70)","0"],["debrief({'problem solving': 3, 'coding': 3, 'verification': 1, 'communication': 2})","'verification'"],["debrief({'problem solving': 2, 'coding': 2, 'verification': 3, 'communication': 3})","'problem solving'"],["trend([8, 9, 11])","'up'"],["trend([10, 10])","'flat'"],["trend([12, 9])","'down'"]],
h:["Time left can't go negative.","The key function receives an area name.","Compare with the very first mock."],
hz:["<code>max(0, x)</code> stops a value going below zero. <code>min(items, key=f)</code> returns the item with the smallest <code>f(item)</code>, and the first one on a tie. Index 0 is the first item of a list.","Time left is the length minus the minutes used, floored at zero. To find the weakest area, look each area's score up in the dict. Progress compares the latest total with the first one.","Blanks: <code>0</code>; <code>area</code>; and <code>0</code>."],
sol:R`RUBRIC = ["problem solving", "coding", "verification", "communication"]

def time_left(start_min, now_min, length=45):
    return max(0, length - (now_min - start_min))

def debrief(scores):
    return min(RUBRIC, key=lambda area: scores[area])

def trend(history):
    if history[-1] > history[0]:
        return "up"
    return "flat" if history[-1] == history[0] else "down"`,
why:`A mock is only as good as its debrief: a fixed clock, a score per rubric area, one area to fix next, and a trend that shows whether the practice is working.`,
w:["Do mocks without timing or scoring them.","Time every mock, score it on the rubric, and track the trend.",["Minutes left = length − elapsed, at least 0","Weakest area = min score, ties by rubric order","Trend = last total vs first"],"Picking the weakest area by name instead of by score."]});

// ---------- 3-level hints, lessons 6-11 ----------
// method.process
PX("zm6",{cons:["a is sorted, 0 ≤ len(a) ≤ 10⁴"],hz:[
"Binary search keeps a range [lo, hi] that must contain the target if it exists, and halves it each step using the middle index.",
"Recording a trace means appending the state (lo, hi, mid) at the start of every iteration. The loop ends either when the middle value is the target or when the range is empty (lo &gt; hi).",
"Set lo, hi and an empty list; while lo ≤ hi: compute mid, append the tuple, break if found, otherwise move lo to mid + 1 or hi to mid − 1; return the list."]});
PX("zm7",{hz:[
"<code>isinstance(v, (int, float))</code> checks for numbers, but <code>bool</code> is a subclass of int, so True and False pass that test too. <code>round(x, 2)</code> rounds to 2 decimals.",
"Clean first, then compute: filter out None, strings, booleans and anything else, and only then decide whether anything is left to average.",
"Build the list of real numbers (numbers that aren't bools); return None if it's empty; otherwise return the mean rounded to 2 decimals."]});
PX("lm7",{cons:["Times are \"HH:MM\" on one day","0 ≤ gap ≤ 60"],hz:[
"Clock times are easiest to add in minutes since midnight. <code>f\"{h:02d}\"</code> formats a number with two digits.",
"Walk through the rounds keeping the current time: add the gap before every round except the first, record start and end, then move the time to the round's end. Only at the end compare with the day's limit.",
"Write helpers to convert to and from minutes; loop with <code>enumerate</code>, adding the gap when i &gt; 0; append \"start-end name\"; return the list if the final time ≤ end, else None."]});
PX("lm8",{cons:["0 ≤ len(slots) ≤ 10⁴","start &lt; end"],hz:[
"Process slots in order of start time. A min-heap of end times tells you which interviewer becomes free first.",
"For each slot, if the earliest-finishing interviewer is free by its start (end ≤ start), reuse them; otherwise you need a new person. The heap's size at the end is the most people busy at once.",
"Sort the slots; for each (s, e): if the heap's smallest end ≤ s, replace it with e (<code>heapreplace</code>); otherwise push e. Return the heap's length."]});
PX("bme-process-1",{hz:[
"<code>\"09:30\".split(\":\")</code> gives the hour and minute strings. <code>divmod</code>, or <code>//</code> and <code>%</code> by 60, turns minutes back into hours and minutes.",
"Minutes since midnight = hours × 60 + minutes. Going back, the hour is the minutes // 60 and the minute is the remainder, both printed with two digits.",
"to_min: split, convert both parts to int, combine. to_clock: return <code>f\"{m // 60:02d}:{m % 60:02d}\"</code>."]});
PX("bme-process-2",{hz:[
"Two intervals overlap when each starts before the other ends. Touching (one ends exactly when the other starts) should not count, so use strict comparisons.",
"Convert all four times to minutes with to_min, then apply the overlap rule.",
"Keep part 1. Add clash: return <code>start_a &lt; end_b and start_b &lt; end_a</code>, using to_min on each time."]});
PX("bme-process-3",{hz:[
"Free time is the gaps between busy blocks. Sorting the rounds by start lets you sweep through the day once.",
"Keep a cursor at the end of the last busy period. A round that starts after the cursor leaves a gap from the cursor to its start. At the end, the time from the cursor to day_end is also free.",
"Keep parts 1 and 2. Add free_slots: sort by start minutes; for each round, record (cursor, start) if start &gt; cursor, then move the cursor to the later of itself and the round's end; finally add (cursor, day_end) if there's time left."]});
// method.rubric
PX("zm8",{hz:[
"<code>ch.isdigit()</code> picks out digits; <code>\"\".join(...)</code> glues them together. Slicing <code>s[:3]</code>, <code>s[3:6]</code>, <code>s[6:]</code> splits a string into parts.",
"Do it in named steps: extract the digits, drop a leading country code 1 if there are 11 digits, reject anything that isn't exactly 10 digits, then format.",
"digits = only the digit characters; if 11 long and starting with \"1\", drop the first; if not 10 long return None; return <code>f\"({area}) {prefix}-{line}\"</code> from the three slices."]});
PX("zm9",{hz:[
"<code>split(maxsplit=3)</code> splits on whitespace at most three times. <code>\"key=value\".split(\"=\", 1)</code> splits at the first equals sign only.",
"The first three parts are time, level and service; validate the brackets. The rest of the line is a mix of plain words (the message) and key=value pairs (the fields); separate them by whether a word contains \"=\".",
"Split into at most 4 parts; return None for fewer than 3 or a service without brackets; split the rest into words; build fields from words with \"=\" and the message by joining the others; return the dict, stripping the brackets from service."]});
PX("lm9",{cons:["width ≥ 1"],hz:[
"Greedy filling: keep adding words to the current line while they fit (current length + 1 space + word ≤ width). A word longer than the width must be split into chunks first.",
"Separate the two jobs into helpers: one that cuts a long word into width-sized pieces, and the main loop that places pieces onto lines. When a piece doesn't fit, close the current line and start a new one with that piece.",
"chunks(word, width) returns slices of length width. In wrap, make the list of pieces from every word; keep a current line; for each piece start the line, append with a space if it fits, or push the line and start fresh; push the last line."]});
PX("bme-rubric-1",{hz:[
"<code>line.split(\" \", 3)</code> splits on the first three spaces only, so a message with spaces stays in one piece. Tuple unpacking can name all four parts at once.",
"Unpack the four fields into well-named variables, then build the dict from them, which reads like the log format itself.",
"<code>time, level, service, msg = line.split(\" \", 3)</code>, then return the dict with those four keys."]});
PX("bme-rubric-2",{hz:[
"Counting with a dict: <code>counts[key] = counts.get(key, 0) + 1</code>.",
"Reuse parse from part 1 to get each line's level instead of splitting again; then count each level.",
"Keep parse. Add count_levels: an empty dict; for each line, get its level with parse and add one; return the dict."]});
PX("bme-rubric-3",{hz:[
"Filter, count, rank: three small steps. Sorting by <code>(-count, name)</code> puts the most frequent first and breaks ties alphabetically.",
"Keep only the ERROR records (using parse), count them by service, then sort the service names by that key and take the first k.",
"Keep parts 1 and 2. Add top_error_services: the list of parsed ERROR lines; a dict of service → count; <code>sorted(counts, key=lambda s: (-counts[s], s))[:k]</code>."]});
// method.learn
PX("zm10",{hz:[
"Leitner boxes: a success moves a card up one box (to a longer gap), a failure sends it back to box 1. Copying the dict first keeps unreviewed cards unchanged.",
"Only cards in results change. For each, compute the new box from the old one (capped at 5, or reset to 1), then its due day from today plus the gap for the new box.",
"<code>out = dict(cards)</code>; for each name and result: new box = <code>min(box + 1, 5)</code> or 1; <code>out[name] = (box, day + GAPS[box - 1])</code>; return out."]});
PX("zm11",{hz:[
"A solve rate is wins ÷ attempts per topic; two dicts (or one dict of pairs) can collect both. Sorting by a tuple key handles several tie-breakers at once.",
"Count attempts and wins per topic in one pass, drop topics with fewer than 2 attempts, then sort by (rate ascending, attempts descending, name).",
"Build tries and wins; keep topics with tries ≥ 2; sort with the key <code>(wins[t] / tries[t], -tries[t], t)</code>; return the first k."]});
PX("lm10",{hz:[
"A spaced-repetition level goes up by one on success (capped) and back to 0 on failure. The gap depends on the level after the update.",
"Process the reviews in order, keeping only the current level and the next due day; each review overwrites both.",
"Start at level 0; for each (day, ok): update the level; set next = day + (GAPS[level − 1] if level &gt; 0 else 1); return (level, next) after the loop."]});
PX("lm11",{hz:[
"Track a state (level, next day) per problem in a dict, updating it as you replay the log in order. \"Most overdue\" means the earliest next day.",
"Replay every attempt: look up the problem's current level (0 if new), apply the success/failure rule, and store the new level with day + GAPS[level]. Afterwards keep problems whose next day ≤ today.",
"Loop over the log updating <code>state[name]</code>; collect <code>(next_day, name)</code> pairs that are due; sort them and return just the names."]});
PX("bme-learn-1",{hz:[
"A list can map small numbers to values: <code>GAPS[level]</code>. <code>min(level, 3)</code> caps a number.",
"Levels above 3 should behave like 3, so cap the level before using it as an index.",
"Return <code>GAPS[min(level, 3)]</code> with <code>GAPS = [1, 3, 10, 30]</code>."]});
PX("bme-learn-2",{hz:[
"A card is a tuple (level, due_day). Success raises the level by one up to 3; failure resets it to 0.",
"Compute the new level first, then use gap from part 1 with that new level to get the next due day.",
"Keep gap. Add review: level = <code>min(card[0] + 1, 3)</code> if ok else 0; return <code>(level, day + gap(level))</code>."]});
PX("bme-learn-3",{hz:[
"A card is due when its due day is on or before today. Sorting (due, name) tuples puts the most overdue first and breaks ties by name.",
"Collect (due, name) for every due card, sort, then keep just the names.",
"Keep parts 1 and 2. Add due_today: build the list of due pairs from <code>cards.items()</code>, sort it, return the names."]});
// method.recognise
PX("zm12",{hz:[
"About 10⁸ simple steps run per second, so input size limits the affordable complexity: tiny n allows n! or 2ⁿ, a few thousand allows n², around a million needs n log n.",
"The thresholds are checked from smallest to largest; the first limit that n doesn't exceed gives the answer. A list of (limit, label) pairs keeps that readable.",
"Loop over the (limit, label) pairs in order and return the label when <code>n &lt;= limit</code>; after the loop return \"O(log n)\"."]});
PX("zm13",{hz:[
"Problem words are clues to patterns. <code>phrase in text</code> tests for a substring; lowercasing first makes it case-insensitive.",
"Store each pattern with its keyword list in a dict. A pattern is suggested if any of its keywords appears. Several can match; none matching means fall back to brute force.",
"Lowercase the text; collect the names whose keywords match with <code>any(...)</code>; sort them; return the list, or <code>[\"brute force\"]</code> if it's empty."]});
PX("lm12",{cons:["1 ≤ k ≤ number of distinct values"],hz:[
"\"Top k\" is the signal for a heap: <code>heapq.nsmallest(k, items, key=...)</code> picks the k best without sorting everything. A dict counts occurrences.",
"Count each value and remember the index where it first appeared. \"Most frequent first, ties by first appearance\" is the key (−count, first index), the smallest key being the best.",
"One pass to fill count and first (with <code>setdefault</code>); return <code>heapq.nsmallest(k, count, key=lambda x: (-count[x], first[x]))</code>."]});
PX("bme-recognise-1",{hz:[
"Input size tells you which complexity fits in about a second: n ≤ 20 → 2ⁿ, ≤ 5,000 → n², ≤ 10⁶ → n log n, otherwise n.",
"Check the small limits first so each n falls into the first bucket it fits.",
"Four if-statements in increasing order of limit, each returning its label, with \"O(n)\" at the end."]});
PX("bme-recognise-2",{hz:[
"A dict from pattern name to its keywords; <code>any(w in text for w in words)</code> checks whether one matches.",
"Lowercase the text once, then test every pattern; return the matches sorted by name.",
"Keep budget. Add the KEYS dict and suggest: lowercase, filter the pattern names with any(), return <code>sorted(...)</code>."]});
PX("bme-recognise-3",{hz:[
"Complexities can be ranked by their position in an ordered list, from fastest to slowest; \"fits\" means a rank no slower than the budget's rank.",
"Find the budget's position with <code>ORDER.index(budget(n))</code>; keep each suggested pattern whose typical cost has a position at or before it.",
"Keep parts 1 and 2. Add COST and ORDER; plan computes the limit index and returns the suggested patterns whose cost index ≤ limit, preserving suggest's order."]});
// method.edgecases
PX("me2",{hz:[
"Each label is a simple test: <code>len</code>, <code>set</code> for distinct values, <code>any</code> for negatives, <code>in</code> for zero, comparing with <code>sorted</code> for order.",
"Handle the empty list first and return immediately. A single item is labelled \"single\" (not all-same), and every list of one item is also sorted. Add the remaining labels in the given order.",
"Return [\"empty\"] for an empty list; otherwise append \"single\" or (if several items share one value) \"all-same\", then has-negative, has-zero, sorted and has-duplicates when each test holds."]});
PX("zm14",{hz:[
"Track the largest and second largest distinct values in one pass, using None for \"not found yet\" so negative numbers work.",
"A new maximum pushes the old maximum down to second. A value that isn't the maximum but beats the current second replaces it. Repeats of the maximum are ignored.",
"first = second = None; for each x: if first is None or x &gt; first, shift; elif x != first and (second is None or x &gt; second), set second. Return second."]});
PX("lm13",{cons:["0 ≤ len(s) ≤ 200"],hz:[
"Parse with an index walking through the string: skip spaces, read an optional sign, then read digits while they last. Clamp with <code>max(low, min(high, x))</code>.",
"Each stage only moves forward, and every stage must check that the index is still inside the string. No digits at all leaves the number at 0, which is the required answer.",
"Skip leading spaces; if the next char is + or −, record the sign and move on; accumulate <code>num = num * 10 + digit</code> while digits continue; return sign × num clamped to [−2³¹, 2³¹ − 1]."]});
PX("lm14",{cons:["0 ≤ len(s) ≤ 30"],hz:[
"Split the grammar into small pieces: a decimal part (optional sign, digits with at most one dot, at least one digit) and an optional exponent (e or E, then an integer with an optional sign).",
"Normalise E to e. More than one e is invalid. If there is an e, the left side must be a valid decimal and the right side a valid integer; otherwise the whole string must be a valid decimal.",
"Write is_int (strip one sign, rest is non-empty digits) and is_decimal (strip one sign, at most one dot, digits without the dot non-empty); is_number splits on \"e\" and combines them."]});
PX("bme-edgecases-1",{hz:[
"The mean is <code>sum(xs) / len(xs)</code>, which divides by zero for an empty list.",
"Handle the edge case first: if there's nothing to average, return None before dividing.",
"If not xs: return None; otherwise return the sum divided by the length."]});
PX("bme-edgecases-2",{hz:[
"<code>isinstance(x, (int, float))</code> checks for numbers, but bool is a subclass of int, so True and False would pass unless you exclude them.",
"Keep an item only when it's an int or float and not a bool; everything else (None, strings, lists) is dropped.",
"Keep mean. Add clean: a list comprehension with <code>isinstance(x, (int, float)) and not isinstance(x, bool)</code>."]});
PX("bme-edgecases-3",{hz:[
"A trimmed mean drops extreme values before averaging. Sorting puts the smallest first and the largest last.",
"Reuse clean and mean: clean and sort the values, drop the first and last only if at least 3 remain, then average; mean already returns None for an empty list.",
"Keep parts 1 and 2. Add robust_mean: <code>ys = sorted(clean(xs))</code>; if len ≥ 3 take <code>ys[1:-1]</code>; m = mean(ys); return None or <code>round(m, 2)</code>."]});
// method.mock
PX("zm15",{hz:[
"<code>re.findall(r\"[a-z']+\", text)</code> extracts words; <code>collections.Counter</code> counts them; sorting by <code>(-count, word)</code> gives most frequent first, ties alphabetical.",
"Lowercase before extracting so \"The\" and \"the\" are one word. Then count, rank with the tuple key and take the first k.",
"<code>counts = Counter(re.findall(r\"[a-z']+\", text.lower()))</code>; return <code>sorted(counts, key=lambda w: (-counts[w], w))[:k]</code>."]});
PX("zm16",{hz:[
"Interval problems usually start by sorting by start time. Two sorted intervals overlap or touch when the next start ≤ the current end.",
"Sweep through the sorted meetings keeping a result list: either extend the last merged meeting's end, or start a new one.",
"For each (s, e) in sorted order: if the result is non-empty and s ≤ its last end, replace the last with (last start, max(last end, e)); otherwise append (s, e). Return the result."]});
PX("lm15",{hz:[
"<code>c.isalnum()</code> keeps letters and digits; <code>c.lower()</code> ignores case; <code>t[::-1]</code> reverses a list or string.",
"Clean the string first (only letters and digits, lowercased), then a palindrome is simply equal to its reverse.",
"Build the list of cleaned characters and return whether it equals its reverse."]});
PX("lm16",{cons:["1 ≤ capacity ≤ 1000"],hz:[
"<code>collections.OrderedDict</code> remembers order, and has O(1) <code>move_to_end(key)</code> and <code>popitem(last=False)</code> to remove the oldest entry.",
"Keep the most recently used key at the end. Both get (on a hit) and put count as a use, so both move the key to the end. When the size exceeds the capacity, the front is the least recently used.",
"get: return −1 if missing, else move to end and return the value. put: move to end if present, set the value, and if the length exceeds the capacity, pop the first item."]});
PX("bme-mock-1",{hz:[
"Sort the meetings by start; then two neighbours overlap or touch when the next start ≤ the current end.",
"Sweep once, extending the last merged meeting when the next one overlaps it, otherwise starting a new merged meeting.",
"For each (s, e) in sorted order: extend <code>out[-1]</code> with <code>max</code> of the ends if s ≤ its end, else append. Return out."]});
PX("bme-mock-2",{hz:[
"After merging, meetings no longer overlap, so their lengths can simply be added.",
"Reuse merge from part 1 and add up end − start for each merged block.",
"Keep merge. Add busy: return <code>sum(e - s for s, e in merge(meetings))</code>."]});
PX("bme-mock-3",{hz:[
"Two meetings overlap when each starts before the other ends; touching endpoints are fine, so use strict comparisons.",
"The new meeting can be booked if it overlaps none of the existing ones, which is a job for <code>all(...)</code>.",
"Keep parts 1 and 2. Add can_book: unpack new as (s, e); return <code>all(not (s &lt; e2 and s2 &lt; e) for s2, e2 in meetings)</code>."]});
}
