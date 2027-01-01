// Interview method: each lesson's exercise (fill the blanks / fix the bug) and constraints for some of the lessons'
// existing problems. The hints are in content/hints/.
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

// ---------- constraints for the lessons' existing problems ----------
// method.framework
PX("lm1",{cons:["0 ≤ len(nums) ≤ 10⁴","−10⁹ ≤ nums[i], target ≤ 10⁹"]});
PX("lm2",{cons:["0 ≤ len(heights) ≤ 10⁵","0 ≤ heights[i] ≤ 10⁴"]});
PX("bme-framework-1",{cons:["0 ≤ len(nums) ≤ 1000"]});
PX("bme-framework-2",{cons:["0 ≤ len(nums) ≤ 10⁵"]});
PX("h1",{cons:["2 ≤ len(nums) ≤ 10⁴","Exactly one valid answer exists"]});
// method.thinkaloud
PX("zm1",{cons:["0 ≤ len(nums) ≤ 10⁴"]});
PX("zm2",{cons:["1 ≤ len(nums) ≤ 10⁵"]});
PX("lm3",{cons:["0 ≤ len(nums) ≤ 2 × 10⁴","Numbers can be negative"]});
// method.bigo
PX("bme-bigo-1",{cons:["0 ≤ n ≤ 2000"]});
PX("bme-bigo-2",{cons:["0 ≤ n ≤ 10¹⁸"]});
PX("w2",{cons:["The list is non-empty"]});
PX("w6",{cons:["0 ≤ n ≤ 10⁴"]});
PX("w9",{cons:["0 ≤ n ≤ 10⁹"]});
PX("lw3",{cons:["The list is non-empty"]});
PX("lw4",{cons:["The list is non-empty"]});
PX("lw5",{cons:["n ≥ 0"]});
PX("lw7",{cons:["1 ≤ n ≤ 10⁶"]});
PX("lw8",{cons:["0 ≤ k ≤ 30"]});
// method.stuck
PX("zm3",{cons:["0 ≤ n ≤ 15 for small_cases","0 ≤ n ≤ 90 for ways"]});
PX("zm4",{cons:["1 ≤ r, c ≤ 100"]});
PX("lm5",{cons:["0 ≤ len(s) ≤ 100","s contains only digits"]});
PX("bme-stuck-1",{cons:["1 ≤ r, c ≤ 100"]});
PX("bme-stuck-2",{cons:["Grid up to 100 × 100"]});
PX("bme-stuck-3",{cons:["Grid up to 100 × 100","Costs are non-negative"]});
// method.testing
PX("lm6",{cons:["len(xs) ≤ 50"]});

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

// ---------- constraints, lessons 6-11 ----------
// method.process
PX("zm6",{cons:["a is sorted, 0 ≤ len(a) ≤ 10⁴"]});
PX("lm7",{cons:["Times are \"HH:MM\" on one day","0 ≤ gap ≤ 60"]});
PX("lm8",{cons:["0 ≤ len(slots) ≤ 10⁴","start &lt; end"]});
// method.rubric
PX("lm9",{cons:["width ≥ 1"]});
// method.recognise
PX("lm12",{cons:["k ≥ 1; nums can be empty"]});
// method.edgecases
PX("lm13",{cons:["0 ≤ len(s) ≤ 200","a digit is one of 0 to 9"]});
PX("lm14",{cons:["0 ≤ len(s) ≤ 30"]});
// method.mock
PX("lm16",{cons:["1 ≤ capacity ≤ 1000"]});
}
