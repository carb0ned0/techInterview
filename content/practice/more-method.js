// Runnable practice for the interview-method lessons, plus a few DSA and Python lessons
// that had only one problem. Every problem is checked by tests in the browser.

// ---------- method.thinkaloud: brute force first, then improve ----------
P({id:"zm1",tp:"warm",c:"method.thinkaloud",t:"Pairs that sum to k: brute force, then a hash map",d:"E",pr:1,p:`Write two functions that count index pairs <code>i &lt; j</code> with <code>nums[i] + nums[j] == k</code>. <code>count_pairs_slow(nums, k)</code> uses two loops (O(n²)); <code>count_pairs_fast(nums, k)</code> makes one pass with a dict of counts seen so far (O(n)). Both must return the same number. Saying the slow version out loud first, then improving it, is exactly what interviewers want to hear.`,
sig:"count_pairs_fast(nums, k)",st:R`def count_pairs_slow(nums, k):
    pass

def count_pairs_fast(nums, k):
    pass`,
T:[["count_pairs_fast([1, 5, 7, -1, 5], 6)","3"],["count_pairs_slow([1, 5, 7, -1, 5], 6)","3"],["count_pairs_fast([2, 2, 2, 2], 4)","6"],["count_pairs_fast([], 3)","0"],["all(count_pairs_fast(a, 5) == count_pairs_slow(a, 5) for a in [[1,4,2,3], [5,0,0,5], [9], [2,3,2,3,2]])","True"]],
h:["For each x, the partners already seen are seen[k - x]; add that count, then record x."],
sol:R`def count_pairs_slow(nums, k):
    n = len(nums)
    return sum(1 for i in range(n) for j in range(i + 1, n) if nums[i] + nums[j] == k)

def count_pairs_fast(nums, k):
    seen, pairs = {}, 0
    for x in nums:
        pairs += seen.get(k - x, 0)
        seen[x] = seen.get(x, 0) + 1
    return pairs`,
why:`"Here is the brute force, it is O(n²); the repeated work is searching for the partner, so I'll remember what I've seen" is the single most useful sentence pattern in a coding interview.`,
w:["Two nested loops over all pairs.","Remember counts of values already seen; each new value pairs with seen[k - x] of them.",["Write the O(n²) version and test it","Spot the repeated search","Replace it with a dict lookup","Check both agree"],"Adding x to the dict before counting pairs it with itself."]});

P({id:"zm2",tp:"warm",c:"method.thinkaloud",t:"Maximum subarray: from O(n²) to Kadane",d:"M",pr:1,p:`Write <code>max_sub_slow(nums)</code> that tries every start and extends to the right keeping a running sum (O(n²)), and <code>max_sub(nums)</code> that does it in one pass: keep the best sum ending here, which is either the current number alone or the previous best plus it. The list is non-empty; at least one number must be taken.`,
sig:"max_sub(nums)",st:R`def max_sub_slow(nums):
    pass

def max_sub(nums):
    pass`,
T:[["max_sub([-2, 1, -3, 4, -1, 2, 1, -5, 4])","6"],["max_sub([-3, -1, -2])","-1"],["max_sub_slow([5, -9, 6])","6"],["all(max_sub(a) == max_sub_slow(a) for a in [[1], [2, -1, 2], [-5, 4, -1, 7], [0, 0, -1]])","True"]],
h:["ending_here = max(x, ending_here + x); best = max(best, ending_here)."],
sol:R`def max_sub_slow(nums):
    best = nums[0]
    for i in range(len(nums)):
        s = 0
        for j in range(i, len(nums)):
            s += nums[j]
            best = max(best, s)
    return best

def max_sub(nums):
    best = here = nums[0]
    for x in nums[1:]:
        here = max(x, here + x)
        best = max(best, here)
    return best`,
why:`The slow version shows you understand the problem; the observation "a negative running sum never helps what comes next" is the insight you narrate to get to O(n).`,
w:["Try every start and end.","Drop the running sum when it goes negative: start fresh at the current number.",["Write the double loop","Notice each start re-adds the same prefix","Keep only the best sum ending at i","Track the overall best"],"Starting best at 0 fails when every number is negative."]});

// ---------- method.stuck: small cases, then the pattern ----------
P({id:"zm3",tp:"warm",c:"method.stuck",t:"Stuck? List small cases: ways to climb stairs",d:"E",pr:1,p:`You can climb 1 or 2 steps at a time. Write <code>small_cases(n)</code> that returns a list of how many ways there are to climb 0, 1, …, n steps, found by actually listing every sequence of 1s and 2s (recursion), and <code>ways(n)</code> that uses the pattern you can see in those numbers (each is the sum of the previous two). Listing small cases by hand is the best way to get unstuck.`,
sig:"ways(n)",st:R`def small_cases(n):
    pass

def ways(n):
    pass`,
T:[["small_cases(6)","[1, 1, 2, 3, 5, 8, 13]"],["ways(10)","89"],["ways(0)","1"],["all(ways(i) == small_cases(8)[i] for i in range(9))","True"]],
h:["sequences(n) = [[1] + s for s in sequences(n-1)] + [[2] + s for s in sequences(n-2)]."],
sol:R`def small_cases(n):
    def seqs(m):
        if m == 0:
            return [[]]
        out = [[1] + s for s in seqs(m - 1)]
        if m >= 2:
            out += [[2] + s for s in seqs(m - 2)]
        return out
    return [len(seqs(m)) for m in range(n + 1)]

def ways(n):
    a, b = 1, 1
    for _ in range(n):
        a, b = b, a + b
    return a`,
why:`1, 1, 2, 3, 5, 8: once you write the small answers down, the recurrence is obvious. When you're stuck in an interview, say "let me try n = 1, 2, 3 by hand".`,
w:["Guessing a formula.","Enumerate tiny inputs, look at the numbers, then prove the recurrence: the last step is a 1 or a 2.",["Brute-force list sequences","Print counts for n = 0..6","Spot Fibonacci","Write the O(n) loop"],"ways(0) is 1 (the empty climb), not 0."]});

P({id:"zm4",tp:"warm",c:"method.stuck",t:"Stuck? Solve a simpler version first: unique paths",d:"M",pr:2,p:`A robot walks from the top-left to the bottom-right of an r × c grid, moving only right or down. Some cells are blocked (a set of (row, col)). Write <code>paths(r, c, blocked)</code>. Simplify first: with no blocks, the first row and column have 1 way each and every other cell is top + left. Then add the rule that blocked cells have 0 ways.`,
sig:"paths(r, c, blocked)",
T:[["paths(3, 3, set())","6"],["paths(3, 3, {(1, 1)})","2"],["paths(3, 7, set())","28"],["paths(2, 2, {(0, 0)})","0"],["paths(1, 5, set())","1"]],
h:["Fill a table row by row: ways[i][j] = ways[i-1][j] + ways[i][j-1], or 0 when blocked."],
sol:R`def paths(r, c, blocked):
    ways = [[0] * c for _ in range(r)]
    for i in range(r):
        for j in range(c):
            if (i, j) in blocked:
                continue
            if i == 0 and j == 0:
                ways[i][j] = 1
            else:
                ways[i][j] = (ways[i - 1][j] if i else 0) + (ways[i][j - 1] if j else 0)
    return ways[r - 1][c - 1]`,
why:`Removing a constraint (the blocks), solving that, then adding the constraint back is a reliable way to get unstuck on unfamiliar problems.`,
w:["Recursing over every path, which is exponential.","Every cell's count is the sum of the cell above and the cell to the left.",["Solve with no blocked cells","Write the table recurrence","Set blocked cells to 0","Return the corner"],"A blocked start cell means 0 paths."]});

// ---------- method.testing ----------
P({id:"zm5",tp:"warm",c:"method.testing",t:"Stress test: find the input where two versions disagree",d:"M",pr:1,p:`Write <code>stress(fast, slow, inputs)</code> that calls both functions on each input (a tuple of arguments) in order and returns the first input where they give different answers, or <code>None</code> if they always agree. This is how you check a clever solution against a simple, obviously correct one.`,
sig:"stress(fast, slow, inputs)",
setup:R`def slow_max(a): return max(a)
def buggy_max(a): return sorted(a)[-1] if len(a) < 4 else a[-1]
def slow_rev(s): return s[::-1]
def fast_rev(s): return "".join(reversed(s))
CASES = [([1],), ([3, 1, 2],), ([1, 2, 3, 4],), ([9, 8, 7, 1],), ([5, 6],)]`,
T:[["stress(buggy_max, slow_max, CASES)","([9, 8, 7, 1],)"],["stress(fast_rev, slow_rev, [('abc',), ('',), ('racecar',)])","None"],["stress(lambda x: x * 2, lambda x: x + x, [(1,), (2,), (3,)])","None"],["stress(lambda x: x // 2, lambda x: x / 2, [(4,), (5,)])","(5,)"]],
h:["for args in inputs: if fast(*args) != slow(*args): return args."],
sol:R`def stress(fast, slow, inputs):
    for args in inputs:
        if fast(*args) != slow(*args):
            return args
    return None`,
why:`Random or hand-picked inputs against a brute-force reference find the bugs your own tests miss: here a "max" that only works for short lists.`,
w:["Checking a few examples by eye.","Run both versions on many inputs; the first disagreement is a failing test case.",["Loop over inputs","Unpack each tuple into the call","Compare results","Return the first mismatch"],"Forgetting to unpack the tuple with *args."]});

// ---------- method.process ----------
P({id:"zm6",tp:"warm",c:"method.process",t:"Dry-run binary search: record every step",d:"E",pr:1,p:`Before you say "done", trace your code on an example. Write <code>trace_search(a, x)</code> for a sorted list: run binary search with <code>lo = 0, hi = len(a) - 1</code> and return the list of <code>(lo, hi, mid)</code> tuples it visits, stopping when <code>a[mid] == x</code> or <code>lo &gt; hi</code>. Use <code>mid = (lo + hi) // 2</code>.`,
sig:"trace_search(a, x)",
T:[["trace_search([1, 3, 5, 7, 9, 11, 13], 11)","[(0, 6, 3), (4, 6, 5)]"],["trace_search([1, 3, 5, 7, 9, 11, 13], 4)","[(0, 6, 3), (0, 2, 1), (2, 2, 2)]"],["trace_search([2], 2)","[(0, 0, 0)]"],["trace_search([], 1)","[]"]],
h:["Append (lo, hi, mid) at the top of each loop iteration, before comparing."],
sol:R`def trace_search(a, x):
    lo, hi, steps = 0, len(a) - 1, []
    while lo <= hi:
        mid = (lo + hi) // 2
        steps.append((lo, hi, mid))
        if a[mid] == x:
            break
        if a[mid] < x:
            lo = mid + 1
        else:
            hi = mid - 1
    return steps`,
why:`A written trace of lo, hi and mid is how you catch off-by-one errors before the interviewer does. It also shows them you test your own code.`,
w:["Saying 'looks right' without tracing.","Write the variables after each iteration and check they shrink correctly.",["Initialise lo and hi","Record each state","Move lo or hi past mid","Stop on a hit or an empty range"],"Using hi = mid instead of mid - 1 can loop forever."]});

P({id:"zm7",tp:"warm",c:"method.process",t:"Clarify, then handle the edge cases: a safe average",d:"E",pr:2,p:`Questions you'd ask first: what if the list is empty, or has <code>None</code> values, or strings? Write <code>safe_average(values)</code> that ignores <code>None</code> and anything that isn't an int or float (but not bool), returns <code>None</code> if nothing is left, and otherwise returns the mean rounded to 2 decimals.`,
sig:"safe_average(values)",
T:[["safe_average([1, 2, 3, 4])","2.5"],["safe_average([None, 10, 'x', 20.5])","15.25"],["safe_average([])","None"],["safe_average([None, 'a'])","None"],["safe_average([True, 4])","4.0"]],
h:["isinstance(True, int) is True, so exclude bool explicitly."],
sol:R`def safe_average(values):
    nums = [v for v in values if isinstance(v, (int, float)) and not isinstance(v, bool)]
    if not nums:
        return None
    return round(sum(nums) / len(nums), 2)`,
why:`Clarifying questions turn into edge cases, and edge cases turn into code. Asking "what about empty input?" before writing anything is part of the process interviewers score.`,
w:["sum(values) / len(values), which crashes on empty or mixed input.","Filter to valid numbers first, then handle the empty case.",["Ask what inputs are allowed","Filter valid numbers","Return None when empty","Average and round"],"bool is a subclass of int in Python."]});

// ---------- method.rubric: clean, readable code ----------
P({id:"zm8",tp:"warm",c:"method.rubric",t:"Readable code: normalise phone numbers",d:"E",pr:1,p:`Interviewers grade readability as well as correctness. Write <code>normalize_phone(s)</code> with small, well-named steps: keep only digits; if there are 11 digits starting with 1, drop the 1; if exactly 10 digits remain return <code>"(AAA) BBB-CCCC"</code>, otherwise return <code>None</code>.`,
sig:"normalize_phone(s)",
T:[["normalize_phone('+1 (415) 555-0123')","'(415) 555-0123'"],["normalize_phone('415.555.0199')","'(415) 555-0199'"],["normalize_phone('555-0123')","None"],["normalize_phone('2 415 555 0123')","None"]],
h:["digits = ''.join(ch for ch in s if ch.isdigit())."],
sol:R`def normalize_phone(s):
    digits = "".join(ch for ch in s if ch.isdigit())
    if len(digits) == 11 and digits.startswith("1"):
        digits = digits[1:]
    if len(digits) != 10:
        return None
    area, prefix, line = digits[:3], digits[3:6], digits[6:]
    return f"({area}) {prefix}-{line}"`,
why:`Named intermediate values (digits, area, prefix, line) make the code read like the spec. That is what "communication" on a rubric means in code.`,
w:["One long regex nobody can read.","Clean the input, apply one rule at a time, then format.",["Keep digits","Drop a leading country code 1","Check length","Format with named parts"],"An 11-digit number that doesn't start with 1 is invalid."]});

P({id:"zm9",tp:"warm",c:"method.rubric",t:"Decompose: parse a log line into fields",d:"M",pr:2,p:`Write <code>parse_line(line)</code> for lines like <code>2024-05-01T10:00:03 ERROR [payments] card declined id=42 amount=19.99</code>. Return a dict with <code>time</code>, <code>level</code>, <code>service</code> (without brackets), <code>message</code> (the words that are not key=value) and <code>fields</code> (a dict of the key=value pairs, values kept as strings). Return <code>None</code> if the line has fewer than 3 parts or the service isn't in brackets.`,
sig:"parse_line(line)",
T:[["parse_line('2024-05-01T10:00:03 ERROR [payments] card declined id=42 amount=19.99')","{'time': '2024-05-01T10:00:03', 'level': 'ERROR', 'service': 'payments', 'message': 'card declined', 'fields': {'id': '42', 'amount': '19.99'}}"],["parse_line('2024-05-01T10:00:04 INFO [auth] ok')['fields']","{}"],["parse_line('garbage')","None"],["parse_line('t INFO auth hello')","None"]],
h:["Split once into time, level, service, rest; then split rest into words with or without '='."],
sol:R`def parse_line(line):
    parts = line.split(maxsplit=3)
    if len(parts) < 3:
        return None
    time, level, service = parts[0], parts[1], parts[2]
    if not (service.startswith("[") and service.endswith("]")):
        return None
    rest = parts[3].split() if len(parts) > 3 else []
    fields = dict(w.split("=", 1) for w in rest if "=" in w)
    message = " ".join(w for w in rest if "=" not in w)
    return {"time": time, "level": level, "service": service[1:-1], "message": message, "fields": fields}`,
why:`Breaking a messy task into header parsing, then body parsing, keeps each piece testable. Interviewers notice when your functions have one job each.`,
w:["Index juggling on the raw string.","Split the fixed header off first, then classify the remaining words.",["split(maxsplit=3)","Validate the bracketed service","Split key=value words","Join the rest as the message"],"Values can contain '=', so split each pair only once."]});

// ---------- method.learn: spaced repetition and review ----------
P({id:"zm10",tp:"warm",c:"method.learn",t:"Leitner boxes: when should you review a problem again?",d:"E",pr:1,p:`Write <code>review(cards, results, day)</code>. <code>cards</code> maps a problem name to <code>(box, due_day)</code>; <code>results</code> maps a name to True (solved) or False (failed) for problems reviewed on <code>day</code>. A solved card moves up one box (max 5); a failed card goes back to box 1. The next due day is <code>day + [1, 2, 4, 8, 16][box - 1]</code>. Cards not in results are unchanged. Return the new dict.`,
sig:"review(cards, results, day)",
T:[["review({'two-sum': (1, 3), 'lru': (3, 3), 'trie': (2, 9)}, {'two-sum': True, 'lru': False}, 3)","{'two-sum': (2, 5), 'lru': (1, 4), 'trie': (2, 9)}"],["review({'a': (5, 10)}, {'a': True}, 10)","{'a': (5, 26)}"],["review({}, {}, 1)","{}"]],
h:["new_box = min(box + 1, 5) if ok else 1."],
sol:R`GAPS = [1, 2, 4, 8, 16]

def review(cards, results, day):
    out = dict(cards)
    for name, ok in results.items():
        box, _ = cards[name]
        box = min(box + 1, 5) if ok else 1
        out[name] = (box, day + GAPS[box - 1])
    return out`,
why:`Spaced repetition is the most reliable way to remember patterns for months. Problems you fail come back tomorrow; problems you know well come back in two weeks.`,
w:["Re-solving everything every day, or never revisiting.","Move each card between boxes; the box sets how long until the next review.",["Copy the dict","For each result, move the box","Compute the due day from the gap table","Leave unreviewed cards alone"],"Mutating the input dict while iterating."]});

P({id:"zm11",tp:"warm",c:"method.learn",t:"Find your weakest topics from your practice log",d:"E",pr:2,p:`Write <code>weakest(log, k)</code>. <code>log</code> is a list of <code>(topic, solved)</code> attempts. Return the <code>k</code> topics with the lowest solve rate, ties broken by more attempts first, then by name. Only include topics with at least 2 attempts.`,
sig:"weakest(log, k)",
setup:R`LOG = [("dp", False), ("dp", False), ("dp", True), ("graphs", True), ("graphs", False), ("arrays", True), ("arrays", True), ("trees", False), ("heap", False), ("heap", True)]`,
T:[["weakest(LOG, 2)","['dp', 'graphs']"],["weakest(LOG, 10)","['dp', 'graphs', 'heap', 'arrays']"],["weakest([('x', True)], 3)","[]"]],
h:["Count attempts and solves per topic, then sort by (rate, -attempts, name)."],
sol:R`def weakest(log, k):
    tries, wins = {}, {}
    for topic, ok in log:
        tries[topic] = tries.get(topic, 0) + 1
        wins[topic] = wins.get(topic, 0) + (1 if ok else 0)
    topics = [t for t in tries if tries[t] >= 2]
    topics.sort(key=lambda t: (wins[t] / tries[t], -tries[t], t))
    return topics[:k]`,
why:`Practising what you're already good at feels productive but isn't. A simple log tells you where your next hour should go.`,
w:["Practising whatever feels fun.","Compute a solve rate per topic and work on the lowest.",["Tally attempts and solves","Filter out topics with one attempt","Sort by rate, then attempts, then name","Take k"],"Integer division would make every rate 0 or 1."]});

// ---------- method.recognise ----------
P({id:"zm12",tp:"warm",c:"method.recognise",t:"From the constraints to the complexity you can afford",d:"E",pr:1,p:`About 10⁸ simple steps run in a second. Write <code>budget(n)</code> returning the slowest complexity that fits: n ≤ 10 → "O(n!)", n ≤ 20 → "O(2^n)", n ≤ 500 → "O(n^3)", n ≤ 5000 → "O(n^2)", n ≤ 10**6 → "O(n log n)", n ≤ 10**8 → "O(n)", otherwise "O(log n)".`,
sig:"budget(n)",
T:[["[budget(n) for n in (8, 18, 300, 2000, 200000, 50000000, 10**12)]","['O(n!)', 'O(2^n)', 'O(n^3)', 'O(n^2)', 'O(n log n)', 'O(n)', 'O(log n)']"],["budget(10)","'O(n!)'"],["budget(5001)","'O(n log n)'"]],
h:["Walk a list of (limit, label) pairs and return the first label whose limit is ≥ n."],
sol:R`LIMITS = [(10, "O(n!)"), (20, "O(2^n)"), (500, "O(n^3)"), (5000, "O(n^2)"), (10**6, "O(n log n)"), (10**8, "O(n)")]

def budget(n):
    for limit, label in LIMITS:
        if n <= limit:
            return label
    return "O(log n)"`,
why:`The input size is a hint about the intended solution: n ≤ 20 suggests trying all subsets; n = 10⁵ rules out O(n²). Read the constraints before you pick an approach.`,
w:["Choosing an algorithm before reading n.","Map the input size to the slowest complexity that still runs in time.",["List limits in order","Return the first that fits","Fall back to O(log n)"],"Use ≤, not <, at each boundary."]});

P({id:"zm13",tp:"warm",c:"method.recognise",t:"Suggest a pattern from the problem statement",d:"M",pr:2,p:`Write <code>suggest(text)</code> that returns a sorted list of pattern names whose keywords appear in the lowercased text: "sliding window" (substring, subarray, consecutive, window), "two pointers" (sorted, pair, palindrome), "heap" (top k, kth, closest, median), "graph" (grid, island, network, connected, path), "dp" (ways, minimum cost, maximum profit, longest), "binary search" (sorted, minimum possible, maximum possible, rotated), "backtracking" (all combinations, permutations, subsets, generate all). Return ["brute force"] if none match.`,
sig:"suggest(text)",
T:[["suggest('Find the longest substring without repeating characters')","['dp', 'sliding window']"],["suggest('Return the kth largest element in a stream')","['heap']"],["suggest('Count islands in a grid')","['graph']"],["suggest('Reverse a string')","['brute force']"],["suggest('Given a sorted array find a pair with a target sum')","['binary search', 'two pointers']"]],
h:["Keep a dict pattern → keywords and test any(k in text for k in keywords)."],
sol:R`KEYS = {
    "sliding window": ["substring", "subarray", "consecutive", "window"],
    "two pointers": ["sorted", "pair", "palindrome"],
    "heap": ["top k", "kth", "closest", "median"],
    "graph": ["grid", "island", "network", "connected", "path"],
    "dp": ["ways", "minimum cost", "maximum profit", "longest"],
    "binary search": ["sorted", "minimum possible", "maximum possible", "rotated"],
    "backtracking": ["all combinations", "permutations", "subsets", "generate all"],
}

def suggest(text):
    t = text.lower()
    found = sorted(name for name, words in KEYS.items() if any(w in t for w in words))
    return found or ["brute force"]`,
why:`Keywords are not proof, but they are a fast first guess: "sorted" suggests two pointers or binary search, "kth" suggests a heap, "longest substring" a sliding window or DP.`,
w:["Staring at the problem with no starting point.","Match signal words to patterns, then confirm the pattern fits.",["Lowercase the text","Check each pattern's keywords","Sort the matches","Fall back to brute force"],"Several patterns can match one statement ('longest substring' hits dp and sliding window): use the list as a starting point, then check which one fits."]});

// ---------- method.edgecases ----------
P({id:"zm14",tp:"warm",c:"method.edgecases",t:"Second largest distinct value, with every edge case",d:"E",pr:1,p:`Write <code>second_largest(nums)</code> returning the second largest <b>distinct</b> value, or <code>None</code> when there isn't one (empty list, one element, all equal). Do it in one pass without sorting. Negative numbers are allowed.`,
sig:"second_largest(nums)",
T:[["second_largest([3, 1, 4, 4, 2])","3"],["second_largest([5, 5, 5])","None"],["second_largest([])","None"],["second_largest([-1, -7, -3])","-3"],["second_largest([2, 9])","2"]],
h:["Track first and second as None; update second only for values strictly between."],
sol:R`def second_largest(nums):
    first = second = None
    for x in nums:
        if first is None or x > first:
            first, second = x, first
        elif x != first and (second is None or x > second):
            second = x
    return second`,
why:`Empty input, duplicates and negatives are the three edge cases interviewers try first. Starting with 0 instead of None breaks on negative numbers.`,
w:["sorted(set(nums))[-2], which is fine but O(n log n) and crashes on short lists.","Keep the top two distinct values as you scan.",["Start both at None","A new max pushes the old max down","Values between them replace second","Skip duplicates of the max"],"Initialising with 0 or -1 breaks for negative inputs."]});

// ---------- method.mock: two classic mock-round problems ----------
P({id:"zm15",tp:"warm",c:"method.mock",t:"Mock round: top k frequent words",d:"M",pr:1,p:`Give yourself 20 minutes. Write <code>top_words(text, k)</code>: split the lowercased text into words (letters and apostrophes only), count them, and return the <code>k</code> most frequent, ties broken alphabetically.`,
sig:"top_words(text, k)",
T:[["top_words('the cat and the hat and the bat', 2)","['the', 'and']"],["top_words('B a b A c', 3)","['a', 'b', 'c']"],["top_words('', 3)","[]"],["top_words(\"it's it's IT\", 1)","[\"it's\"]"]],
h:["re.findall(r\"[a-z']+\", text.lower()), then sorted(counts, key=lambda w: (-counts[w], w))."],
sol:R`import re
from collections import Counter

def top_words(text, k):
    counts = Counter(re.findall(r"[a-z']+", text.lower()))
    return sorted(counts, key=lambda w: (-counts[w], w))[:k]`,
why:`A mock round is about finishing a correct, tested solution in time while talking. Start from the simplest correct approach (count, then sort), then mention a heap for very large inputs.`,
w:["Writing a custom parser and running out of time.","Counter plus a sort key of (-count, word).",["Clarify ties and casing","Tokenise","Count","Sort by count then word","Slice k"],"Forgetting the alphabetical tie-break."]});

P({id:"zm16",tp:"warm",c:"method.mock",t:"Mock round: merge meeting times",d:"M",pr:2,p:`20 minutes, talking out loud. Write <code>merge(meetings)</code> that takes (start, end) pairs in any order and returns the merged list sorted by start. Meetings that touch (one ends when the next starts) are merged.`,
sig:"merge(meetings)",
T:[["merge([(1, 3), (2, 6), (8, 10), (15, 18)])","[(1, 6), (8, 10), (15, 18)]"],["merge([(5, 7), (1, 5)])","[(1, 7)]"],["merge([])","[]"],["merge([(1, 10), (2, 3), (4, 5)])","[(1, 10)]"]],
h:["Sort by start; extend the last merged meeting while the next start ≤ its end."],
sol:R`def merge(meetings):
    out = []
    for s, e in sorted(meetings):
        if out and s <= out[-1][1]:
            out[-1] = (out[-1][0], max(out[-1][1], e))
        else:
            out.append((s, e))
    return out`,
why:`Sort-then-sweep is one of the most common interview patterns. In a mock round, practise saying why you sort first and what the edge cases are (touching, nested, empty).`,
w:["Comparing every pair of meetings.","After sorting, overlaps can only be with the last merged meeting.",["Sort by start","Compare with the last merged","Extend with max end","Otherwise append"],"Using e instead of max(old end, e) loses nested meetings."]});

// ---------- dsa ----------
P({id:"zm17",tp:"back",c:"dsa.recursion",t:"Flatten a nested list with recursion",d:"E",pr:1,p:`Write <code>flatten(items)</code> returning a flat list of all non-list values in order, however deeply the lists are nested. Also write <code>depth(items)</code>: an empty or flat list has depth 1, and each level of nesting adds 1.`,
sig:"flatten(items)",st:R`def flatten(items):
    pass

def depth(items):
    pass`,
T:[["flatten([1, [2, [3, [4]], 5], [], 6])","[1, 2, 3, 4, 5, 6]"],["depth([1, [2, [3, [4]], 5], [], 6])","4"],["flatten([])","[]"],["depth([1, 2])","1"],["flatten([[['a']], 'b'])","['a', 'b']"]],
h:["Base case: a non-list is just [x]. Recursive case: flatten each child and concatenate."],
sol:R`def flatten(items):
    out = []
    for x in items:
        if isinstance(x, list):
            out.extend(flatten(x))
        else:
            out.append(x)
    return out

def depth(items):
    return 1 + max((depth(x) for x in items if isinstance(x, list)), default=0)`,
why:`Nested structures (JSON, file trees, comments) are naturally recursive: handle one level and trust the recursive call with the rest.`,
w:["Loops with a manual depth counter.","Each list is a smaller instance of the same problem.",["Base case: non-list value","Recurse into sublists","Concatenate results","For depth, 1 + deepest child"],"Strings are iterable: check isinstance(x, list), not 'is iterable'."]});

P({id:"zm18",tp:"window",c:"dsa.patterns",t:"Pattern drill: longest substring with at most k distinct characters",d:"M",pr:1,p:`Write <code>longest_k(s, k)</code>: the length of the longest substring with at most <code>k</code> distinct characters. Signals: "substring" + "longest" → variable sliding window.`,
sig:"longest_k(s, k)",
T:[["longest_k('eceba', 2)","3"],["longest_k('aa', 1)","2"],["longest_k('abcadcacacaca', 3)","11"],["longest_k('', 2)","0"],["longest_k('abc', 0)","0"]],
h:["Grow the right end; while the window has more than k distinct, shrink from the left."],
sol:R`def longest_k(s, k):
    counts, left, best = {}, 0, 0
    for right, ch in enumerate(s):
        counts[ch] = counts.get(ch, 0) + 1
        while len(counts) > k:
            c = s[left]
            counts[c] -= 1
            if counts[c] == 0:
                del counts[c]
            left += 1
        best = max(best, right - left + 1)
    return best`,
why:`Recognising "longest contiguous piece satisfying a condition" as a sliding window turns an O(n²) search into O(n).`,
w:["Check every substring.","A window that only grows on the right and shrinks on the left visits each character twice.",["Add s[right]","Shrink while too many distinct","Delete zero counts","Record the length"],"Leaving zero counts in the dict makes len(counts) wrong."]});

P({id:"zm19",tp:"stack",c:"dsa.patterns",t:"Pattern drill: days until a warmer temperature",d:"M",pr:2,p:`Write <code>warmer(temps)</code> returning, for each day, how many days until a warmer temperature (0 if none). Signals: "next greater" → monotonic stack of indices.`,
sig:"warmer(temps)",
T:[["warmer([73, 74, 75, 71, 69, 72, 76, 73])","[1, 1, 4, 2, 1, 1, 0, 0]"],["warmer([30, 40, 50, 60])","[1, 1, 1, 0]"],["warmer([60, 50, 40])","[0, 0, 0]"],["warmer([])","[]"]],
h:["Keep a stack of indices with decreasing temperatures; pop while today is warmer."],
sol:R`def warmer(temps):
    ans, stack = [0] * len(temps), []
    for i, t in enumerate(temps):
        while stack and temps[stack[-1]] < t:
            j = stack.pop()
            ans[j] = i - j
        stack.append(i)
    return ans`,
why:`"Next greater / next smaller" is the monotonic-stack signal. Each index is pushed and popped once, so it's O(n).`,
w:["For each day scan forward: O(n²).","Days waiting for a warmer one sit on a stack; a warm day answers all colder ones on top.",["Stack holds indices","Pop while colder","Answer = i - j","Push today"],"Store indices, not temperatures, so you can compute distances."]});

// ---------- py.venv ----------
P({id:"zm20",tp:"pyl",c:"py.venv",t:"Does a version satisfy a requirement like >=1.2,<2?",d:"M",pr:2,p:`Write <code>satisfies(version, spec)</code> for pip-style specs: comma-separated clauses with operators <code>==, !=, &gt;=, &lt;=, &gt;, &lt;</code>. Versions are dot-separated integers; compare them as tuples, padding the shorter with zeros (so 1.2 == 1.2.0). An empty spec accepts everything.`,
sig:"satisfies(version, spec)",
T:[["satisfies('1.4.2', '>=1.2,<2')","True"],["satisfies('2.0', '>=1.2,<2')","False"],["satisfies('1.2', '==1.2.0')","True"],["[satisfies(v, '!=1.5,>1.3') for v in ('1.3', '1.4', '1.5', '1.10')]","[False, True, False, True]"],["satisfies('0.1', '')","True"]],
h:["Check two-character operators before one-character ones when parsing each clause."],
sol:R`import operator

OPS = [("==", operator.eq), ("!=", operator.ne), (">=", operator.ge), ("<=", operator.le), (">", operator.gt), ("<", operator.lt)]

def parse(v):
    return tuple(int(x) for x in v.split("."))

def satisfies(version, spec):
    v = parse(version)
    for clause in filter(None, (c.strip() for c in spec.split(","))):
        for sym, fn in OPS:
            if clause.startswith(sym):
                w = parse(clause[len(sym):])
                n = max(len(v), len(w))
                a, b = v + (0,) * (n - len(v)), w + (0,) * (n - len(w))
                if not fn(a, b):
                    return False
                break
    return True`,
why:`Version pins in requirements.txt decide which packages a virtual environment gets. Comparing versions as strings is a classic bug: "1.10" < "1.9" as text.`,
w:["Comparing version strings directly.","Turn versions into integer tuples, pad, and apply each clause's operator.",["Split the spec on commas","Find the operator","Parse and pad both versions","All clauses must pass"],"Checking '>' before '>=' would parse '>=1.2' as '>' and '=1.2'."]});
