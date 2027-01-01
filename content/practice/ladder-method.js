// Ladder problems for the interview-method lessons: each lesson gets a Warm-up (Easy), a Core
// (Medium) and a Challenge (Hard). These fill the missing steps.

// ---------- method.framework ----------
P({id:"lm1",tp:"warm",c:"method.framework",t:"Two sum, using all six steps",d:"M",pr:1,p:`Return the indices <code>[i, j]</code> (<code>i &lt; j</code>) of two numbers in <code>nums</code> that add up to <code>target</code>, or <code>[]</code> if there are none. If several pairs work, return the one whose <code>j</code> is smallest. Go through the steps: ask (can a number pair with itself? no), write examples, say the O(n²) brute force, then do it in one pass.`,
sig:"two_sum(nums, target)",st:R`def two_sum(nums, target):
    pass`,
T:[["two_sum([2, 7, 11, 15], 9)","[0, 1]"],["two_sum([3, 2, 4], 6)","[1, 2]"],["two_sum([3, 3], 6)","[0, 1]"],["two_sum([1, 2], 7)","[]"],["two_sum([], 1)","[]"]],
h:["Walk left to right. For each x, check whether target − x was already seen (and where)."],
sol:R`def two_sum(nums, target):
    where = {}                         # value -> index where we saw it
    for j, x in enumerate(nums):
        if target - x in where:
            return [where[target - x], j]
        if x not in where:
            where[x] = j
    return []`,
why:`Two sum is the classic place to show the whole routine: clarify, examples, brute force, then the dict that removes the inner loop.`,
w:["Check every pair i < j: O(n²).","Remember each value's index in a dict, so finding the partner is O(1).",["Ask about duplicates and no-answer","For each j, look up target − nums[j]","Return the first hit","Return [] at the end"],"Storing x before checking lets x pair with itself."]});

P({id:"lm2",tp:"warm",c:"method.framework",t:"Trapping rain water",d:"H",pr:2,p:`<code>heights</code> describes bars of width 1. After rain, water collects between taller bars. Return the total units of water trapped. The water above a bar is <code>min(tallest to its left, tallest to its right) − its height</code> (never below 0). Start with the brute force, then make it O(n).`,
sig:"trap(heights)",st:R`def trap(heights):
    pass`,
T:[["trap([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1])","6"],["trap([4, 2, 0, 3, 2, 5])","9"],["trap([])","0"],["trap([3])","0"],["trap([1, 2, 3])","0"],["trap([5, 0, 5])","5"]],
h:["Precompute the tallest bar to the left of each position and to the right, then add up min(left, right) − height."],
sol:R`def trap(heights):
    n = len(heights)
    if n == 0:
        return 0
    left, right = [0] * n, [0] * n
    left[0] = heights[0]
    for i in range(1, n):
        left[i] = max(left[i - 1], heights[i])
    right[-1] = heights[-1]
    for i in range(n - 2, -1, -1):
        right[i] = max(right[i + 1], heights[i])
    return sum(min(left[i], right[i]) - heights[i] for i in range(n))`,
why:`The brute force (scan both sides for every bar) is O(n²); noticing that it recomputes the same maxima is exactly the "find the waste" step.`,
w:["For each bar, scan left and right for the tallest: O(n²).","The tallest-so-far from each side can be computed once in two passes.",["Build left_max in one pass","Build right_max in one pass backwards","Add min(left, right) − height for every bar"],"Forgetting empty input, or letting a value go negative (it can't, since both maxima include the bar itself)."]});

// ---------- method.thinkaloud ----------
P({id:"lm3",tp:"warm",c:"method.thinkaloud",t:"Subarrays that sum to k: say the slow one, then the fast one",d:"H",pr:2,p:`Write <code>count_slow(nums, k)</code> that counts contiguous subarrays summing to <code>k</code> by trying every start and end (O(n²)), and <code>count_fast(nums, k)</code> that does it in one pass with prefix sums: a subarray ending here sums to k when some earlier prefix equals <code>running − k</code>. Numbers can be negative, so a sliding window won't work; say why out loud.`,
sig:"count_fast(nums, k)",st:R`def count_slow(nums, k):
    pass

def count_fast(nums, k):
    pass`,
T:[["count_fast([1, 1, 1], 2)","2"],["count_fast([1, 2, 3], 3)","2"],["count_fast([1, -1, 0], 0)","3"],["count_slow([3, 4, 7, 2, -3, 1, 4, 2], 7)","4"],["all(count_fast(a, 3) == count_slow(a, 3) for a in [[3], [1, 2, 1, 2], [0, 3, -3, 3], [], [-1, 4, -1]])","True"]],
h:["Keep a dict of how many times each prefix sum has appeared, starting with {0: 1}."],
sol:R`def count_slow(nums, k):
    total = 0
    for i in range(len(nums)):
        s = 0
        for j in range(i, len(nums)):
            s += nums[j]
            if s == k:
                total += 1
    return total

def count_fast(nums, k):
    seen = {0: 1}
    running = total = 0
    for x in nums:
        running += x
        total += seen.get(running - k, 0)
        seen[running] = seen.get(running, 0) + 1
    return total`,
why:`"A window needs all-positive numbers; with negatives I'll use prefix sums" is the kind of reasoning out loud that separates a strong answer from a lucky one.`,
w:["Try every start and end, keeping a running sum: O(n²).","sum(i..j) = prefix[j] − prefix[i−1]; count earlier prefixes equal to running − k.",["Start seen = {0: 1}","Add x to running","Add seen[running − k] to the answer","Record running"],"Forgetting the {0: 1} start misses subarrays that begin at index 0."]});

// ---------- method.bigo ----------
P({id:"lm4",tp:"warm",c:"method.bigo",t:"Guess the Big-O from measurements",d:"H",pr:2,p:`You ran some code for doubling sizes and counted its steps. <code>steps</code> is a list of step counts for n, 2n, 4n, … (at least 2 values). Look at the ratio <code>r</code> between the <b>last two</b> counts and return a label: equal counts → <code>"O(1)"</code>; r &lt; 1.5 → <code>"O(log n)"</code>; r &lt; 2.05 → <code>"O(n)"</code>; r &lt; 3 → <code>"O(n log n)"</code>; r &lt; 5 → <code>"O(n^2)"</code>; r &lt; 10 → <code>"O(n^3)"</code>; otherwise <code>"exponential"</code>. The tests measure real loops with the helpers shown.`,
sig:"classify(steps)",st:R`def classify(steps):
    pass`,
setup:R`import math
def measure(f, n0=256, times=3):
    return [f(n0 * 2 ** i) for i in range(times)]
def lin(n): return n
def quad(n): return n * n
def logn(n): return int(math.log2(n))
def nlogn(n): return n * int(math.log2(n))
def cube(n): return n ** 3
def const(n): return 7`,
T:[["classify(measure(lin))","'O(n)'"],["classify(measure(quad))","'O(n^2)'"],["classify(measure(logn))","'O(log n)'"],["classify(measure(nlogn))","'O(n log n)'"],["classify(measure(cube))","'O(n^3)'"],["classify(measure(const))","'O(1)'"],["classify([4, 16, 256])","'exponential'"]],
h:["r = steps[-1] / steps[-2]. Check equality first, then the thresholds from smallest to largest."],
sol:R`def classify(steps):
    a, b = steps[-2], steps[-1]
    if a == b:
        return "O(1)"
    r = b / a
    for limit, label in ((1.5, "O(log n)"), (2.05, "O(n)"), (3, "O(n log n)"), (5, "O(n^2)"), (10, "O(n^3)")):
        if r < limit:
            return label
    return "exponential"`,
why:`Doubling n and watching the time is the practical way to check a Big-O claim: linear doubles, quadratic quadruples, log n barely moves.`,
w:["Compare raw counts by eye.","Doubling n multiplies the steps by about 1 (log), 2 (n), a bit over 2 (n log n), 4 (n²), 8 (n³).",["Take the last two counts","Handle equal counts first","Compute the ratio","Return the first label whose limit is above the ratio"],"Using the first two counts: small n distorts the ratio, so use the largest sizes."]});

// ---------- method.stuck ----------
P({id:"lm5",tp:"warm",c:"method.stuck",t:"Decode ways: find the pattern from small cases",d:"H",pr:2,p:`Letters are encoded as numbers: A = 1 … Z = 26. Given a string of digits, return how many ways it can be decoded. <code>"12"</code> is "AB" or "L", so 2. A <code>"0"</code> can't stand alone (only in 10 and 20). An empty string has 0 ways. Stuck? Work out "1", "12", "123", "1234" by hand and look at how each answer depends on the previous two.`,
sig:"decode_ways(s)",st:R`def decode_ways(s):
    pass`,
T:[["decode_ways('12')","2"],["decode_ways('226')","3"],["decode_ways('06')","0"],["decode_ways('10')","1"],["decode_ways('11106')","2"],["decode_ways('')","0"],["decode_ways('2611055971756562')","4"]],
h:["ways(i) = ways(i−1) if s[i−1] isn't '0', plus ways(i−2) if s[i−2:i] is between 10 and 26."],
sol:R`def decode_ways(s):
    if not s:
        return 0
    prev2 = 1                          # ways to decode the empty prefix
    prev1 = 1 if s[0] != "0" else 0    # ways to decode the first character
    for i in range(2, len(s) + 1):
        cur = 0
        if s[i - 1] != "0":
            cur += prev1
        if 10 <= int(s[i - 2:i]) <= 26:
            cur += prev2
        prev2, prev1 = prev1, cur
    return prev1`,
why:`Writing small cases in a table turns "I have no idea" into "each answer is built from the previous two": a dynamic-programming pattern you can code.`,
w:["Try every way to split into 1- and 2-digit pieces: exponential.","The count for a prefix depends only on the counts for the two shorter prefixes.",["Handle empty and a leading 0","Single digit (not 0) extends prev1","Two digits 10–26 extend prev2","Shift the two values along"],"Treating '06' as valid: a two-digit code must be 10–26."]});

// ---------- method.testing ----------
P({id:"lm6",tp:"warm",c:"method.testing",t:"Shrink a failing input to the smallest one",d:"H",pr:2,p:`A stress test found a list where <code>bad(xs) != good(xs)</code>, but it's long. Write <code>shrink(bad, good, xs)</code> that makes it as small as possible: repeatedly try removing one element (from the left); if the shorter list still fails, keep it and start again. Stop when no single removal still fails. Return the shrunk list. Small failing inputs make bugs easy to see.`,
sig:"shrink(bad, good, xs)",st:R`def shrink(bad, good, xs):
    pass`,
setup:R`def good_max(xs): return max(xs) if xs else None
def bad_max(xs):
    best = 0
    for x in xs:
        if x > best: best = x
    return best if xs else None
def good_sum(xs): return sum(xs)
def bad_sum(xs): return sum(x for x in xs if x != 13)`,
T:[["shrink(bad_max, good_max, [-5, -3, -8, -2])","[-2]"],["shrink(bad_max, good_max, [-7, -4, -9])","[-9]"],["shrink(bad_sum, good_sum, [1, 2, 13, 4, 13, 6])","[13]"],["shrink(bad_sum, good_sum, [13])","[13]"]],
h:["Loop: for i in range(len(xs)), try xs[:i] + xs[i+1:]. If it still fails, replace xs and restart the scan."],
sol:R`def shrink(bad, good, xs):
    fails = lambda ys: bad(ys) != good(ys)
    changed = True
    while changed:
        changed = False
        for i in range(len(xs)):
            ys = xs[:i] + xs[i + 1:]
            if fails(ys):
                xs = ys
                changed = True
                break
    return xs`,
why:`Property-based testing tools do exactly this "shrinking": a one-element counterexample like [-9] points straight at the bug.`,
w:["Stare at the long input.","Greedily delete elements while the failure persists.",["Define fails(ys)","Try deleting each index from the left","Keep the first deletion that still fails and restart","Stop when none do"],"Not restarting after a successful deletion, so indexes shift and you skip elements."]});

// ---------- method.process ----------
P({id:"lm7",tp:"warm",c:"method.process",t:"Does the interview day fit?",d:"M",pr:2,p:`An onsite day has rounds given as <code>(name, minutes)</code> in order, starting at <code>start</code> ("HH:MM"), with a <code>gap</code> of minutes between rounds. Return the list of <code>"HH:MM-HH:MM name"</code> strings, or <code>None</code> if the last round would end after <code>end</code>.`,
sig:"plan_day(rounds, start, end, gap)",st:R`def plan_day(rounds, start, end, gap):
    pass`,
T:[["plan_day([('coding', 45), ('design', 60)], '10:00', '12:00', 15)","['10:00-10:45 coding', '11:00-12:00 design']"],["plan_day([('coding', 45), ('lunch', 60), ('behavioural', 45)], '11:30', '14:00', 0)","['11:30-12:15 coding', '12:15-13:15 lunch', '13:15-14:00 behavioural']"],["plan_day([('coding', 45), ('lunch', 60), ('behavioural', 45)], '11:30', '15:00', 10)","['11:30-12:15 coding', '12:25-13:25 lunch', '13:35-14:20 behavioural']"],["plan_day([], '09:00', '10:00', 5)","[]"]],
h:["Convert HH:MM to minutes since midnight, do the arithmetic, convert back with // and %."],
sol:R`def plan_day(rounds, start, end, gap):
    to_min = lambda t: int(t[:2]) * 60 + int(t[3:])
    fmt = lambda m: f"{m // 60:02d}:{m % 60:02d}"
    t, out = to_min(start), []
    for i, (name, mins) in enumerate(rounds):
        if i:
            t += gap
        out.append(f"{fmt(t)}-{fmt(t + mins)} {name}")
        t += mins
    return out if t <= to_min(end) else None`,
why:`Clarifying "is there a gap after the last round?" before coding is the step-1 habit; here the gap only goes between rounds.`,
w:["Add up times as strings: messy.","Work in minutes since midnight and format only at the end.",["Parse start and end","For each round add the gap (not before the first)","Record the slot","Check the final time against end"],"Adding a gap after the last round, or formatting 9:05 as '9:5'."]});

P({id:"lm8",tp:"warm",c:"method.process",t:"How many interviewers are needed at once?",d:"H",pr:2,p:`Given interview slots as <code>(start, end)</code> minutes (end exclusive), return the smallest number of interviewers needed so that every slot has someone. A slot ending at 10 and one starting at 10 can share an interviewer.`,
sig:"min_interviewers(slots)",st:R`def min_interviewers(slots):
    pass`,
T:[["min_interviewers([(0, 30), (5, 10), (15, 20)])","2"],["min_interviewers([(7, 10), (2, 4)])","1"],["min_interviewers([(1, 5), (5, 10), (10, 15)])","1"],["min_interviewers([])","0"],["min_interviewers([(1, 10), (2, 9), (3, 8), (4, 7)])","4"]],
h:["Sort by start; keep a min-heap of end times of busy interviewers. Free one if its end ≤ the new start."],
sol:R`import heapq

def min_interviewers(slots):
    ends = []
    for s, e in sorted(slots):
        if ends and ends[0] <= s:
            heapq.heapreplace(ends, e)
        else:
            heapq.heappush(ends, e)
    return len(ends)`,
why:`This is "meeting rooms II": sorting plus a heap of end times, a pattern that appears in scheduling questions everywhere.`,
w:["For every minute, count overlapping slots.","Process slots by start time; reuse the interviewer who frees up earliest.",["Sort by start","Heap holds busy interviewers' end times","Reuse if the earliest end ≤ start, else add one","Answer is the heap's size"],"Treating end == start as an overlap."]});

// ---------- method.rubric ----------
P({id:"lm9",tp:"warm",c:"method.rubric",t:"Readable code: word wrap",d:"H",pr:2,p:`Write <code>wrap(text, width)</code> that splits the text into words and fills lines greedily: each line has as many words as fit (words separated by one space, line length ≤ width). A word longer than <code>width</code> is cut into pieces of <code>width</code> characters. Return the list of lines. Use small, well-named helpers: readability is part of the score.`,
sig:"wrap(text, width)",st:R`def wrap(text, width):
    pass`,
T:[["wrap('the quick brown fox jumps', 10)","['the quick', 'brown fox', 'jumps']"],["wrap('a bb ccc', 3)","['a', 'bb', 'ccc']"],["wrap('supercalifragilistic is long', 8)","['supercal', 'ifragili', 'stic is', 'long']"],["wrap('', 5)","[]"],["wrap('  spaced   out  ', 20)","['spaced out']"]],
h:["First break long words into chunks, then add each chunk to the current line if it fits, otherwise start a new line."],
sol:R`def chunks(word, width):
    return [word[i:i + width] for i in range(0, len(word), width)]

def wrap(text, width):
    pieces = [c for w in text.split() for c in chunks(w, width)]
    lines, line = [], ""
    for p in pieces:
        if not line:
            line = p
        elif len(line) + 1 + len(p) <= width:
            line += " " + p
        else:
            lines.append(line)
            line = p
    if line:
        lines.append(line)
    return lines`,
why:`Splitting "cut long words" from "fill lines" into separate steps is exactly the decomposition interviewers reward under "code quality".`,
w:["One big loop handling every case at once.","Two clear steps: cut long words into pieces, then fill lines greedily.",["split() the text","Cut each word into width-sized pieces","Add a piece to the line if it fits, else start a new line","Append the last line"],"Forgetting to append the final line, or counting the space."]});

// ---------- method.learn ----------
P({id:"lm10",tp:"warm",c:"method.learn",t:"When is the next review?",d:"M",pr:1,p:`Spaced review uses gaps of 3, 10 and 30 days. A problem starts at level 0. A successful review moves it up one level (max 3); a failed one sends it back to level 0. The next review is <code>day + gap</code>, where the gap is 3, 10 or 30 for level 1, 2 or 3, and 1 day for level 0. Given a list of <code>(day, ok)</code> reviews in order, return <code>(level, next_day)</code> after the last one. With no reviews, return <code>(0, 0)</code>.`,
sig:"schedule(reviews)",st:R`def schedule(reviews):
    pass`,
T:[["schedule([(0, True)])","(1, 3)"],["schedule([(0, True), (3, True), (13, True)])","(3, 43)"],["schedule([(0, True), (3, True), (13, True), (43, True)])","(3, 73)"],["schedule([(0, True), (3, False)])","(0, 4)"],["schedule([])","(0, 0)"]],
h:["Track level; after each review compute next = day + (1 if level == 0 else [3, 10, 30][level - 1])."],
sol:R`GAPS = [3, 10, 30]

def schedule(reviews):
    level, nxt = 0, 0
    for day, ok in reviews:
        level = min(level + 1, 3) if ok else 0
        nxt = day + (GAPS[level - 1] if level else 1)
    return (level, nxt)`,
why:`This is the core of every flashcard app, and of the Re-solve list in this one.`,
w:["Hard-code dates.","Level goes up on success, resets on failure; the gap depends on the level.",["Start at level 0","Update level per review","Compute next day from the level","Return the pair"],"Letting the level go above 3, or forgetting the reset."]});

P({id:"lm11",tp:"warm",c:"method.learn",t:"What's due today?",d:"H",pr:2,p:`<code>log</code> is a list of <code>(problem, day, ok)</code> attempts in time order, for many problems. Each problem follows the rules of the previous task: it starts at level 0, a success moves it up one level (max 3), a failure sends it back to level 0, and the next review is 1, 3, 10 or 30 days after that attempt for the new level 0, 1, 2 or 3. Return the problems whose next review day is on or before <code>today</code>, sorted by how overdue they are (most overdue first), then by name.`,
sig:"due(log, today)",st:R`def due(log, today):
    pass`,
T:[["due([('two-sum', 0, True), ('lru', 1, True), ('two-sum', 3, True)], 5)","['lru']"],["due([('a', 0, True), ('b', 0, False), ('c', 2, True)], 4)","['b', 'a']"],["due([('x', 10, True), ('x', 13, True), ('x', 23, False)], 24)","['x']"],["due([], 5)","[]"]],
h:["Keep a dict problem → (level, next_day), updated per attempt. Then filter next_day ≤ today and sort by (next_day, name)."],
sol:R`GAPS = [1, 3, 10, 30]

def due(log, today):
    state = {}
    for name, day, ok in log:
        level = state.get(name, (0, 0))[0]
        level = min(level + 1, 3) if ok else 0
        state[name] = (level, day + GAPS[level])
    ready = [(nxt, name) for name, (lvl, nxt) in state.items() if nxt <= today]
    return [name for nxt, name in sorted(ready)]`,
why:`Grouping a log by key and keeping the latest state is a pattern you'll use in many practical problems.`,
w:["Recompute each problem's history from scratch for each question.","One pass over the log keeps each problem's current level and next day.",["dict of name → (level, next)","Update on every attempt","Keep those with next ≤ today","Sort by next day, then name"],"Sorting most overdue last: the earliest next day is the most overdue."]});

// ---------- method.recognise ----------
P({id:"lm12",tp:"warm",c:"method.recognise",t:"Recognise the heap: k most frequent",d:"H",pr:2,p:`Return the <code>k</code> most frequent values in <code>nums</code>, most frequent first. Break ties by which value appeared <b>first</b> in the list. If there are fewer than <code>k</code> different values, return them all. "Top k" is the signal for a heap or a sort by count; say which you'd choose and why.`,
sig:"top_k(nums, k)",st:R`def top_k(nums, k):
    pass`,
T:[["top_k([1, 1, 1, 2, 2, 3], 2)","[1, 2]"],["top_k([4, 5, 6, 5, 4], 2)","[4, 5]"],["top_k([7], 1)","[7]"],["top_k([3, 1, 2, 1, 3, 2], 3)","[3, 1, 2]"],["top_k([], 2)","[]"]],
h:["Count with a dict, remember each value's first index, then take the k smallest by (−count, first_index)."],
sol:R`import heapq

def top_k(nums, k):
    count, first = {}, {}
    for i, x in enumerate(nums):
        count[x] = count.get(x, 0) + 1
        first.setdefault(x, i)
    return heapq.nsmallest(k, count, key=lambda x: (-count[x], first[x]))`,
why:`Recognising "top k" leads to a heap in O(n log k); a full sort is O(n log n), and both are fine to mention.`,
w:["Sort all values by count: O(n log n).","Count, then keep only the k best with a heap.",["Count each value","Record first appearance","Rank by (−count, first index)","Take k with nsmallest"],"Breaking ties by value instead of by first appearance."]});

// ---------- method.edgecases ----------
P({id:"lm13",tp:"warm",c:"method.edgecases",t:"Parse an integer, handling every edge case",d:"M",pr:1,p:`Write <code>parse_int(s)</code>: skip leading spaces, read an optional + or − sign, then digits until the first non-digit. Return the number, clamped to the 32-bit range [−2³¹, 2³¹ − 1]. If there are no digits, return 0. Before coding, list the edge cases: empty, only spaces, sign only, letters first, huge numbers.`,
sig:"parse_int(s)",st:R`def parse_int(s):
    pass`,
T:[["parse_int('42')","42"],["parse_int('   -42')","-42"],["parse_int('4193 with words')","4193"],["parse_int('words 987')","0"],["parse_int('-91283472332')","-2147483648"],["parse_int('+')","0"],["parse_int('')","0"]],
h:["Use an index i: skip spaces, read a sign, then accumulate digits; clamp at the end."],
sol:R`def parse_int(s):
    i, n = 0, len(s)
    while i < n and s[i] == " ":
        i += 1
    sign = 1
    if i < n and s[i] in "+-":
        sign = -1 if s[i] == "-" else 1
        i += 1
    num = 0
    while i < n and "0" <= s[i] <= "9":
        num = num * 10 + int(s[i])
        i += 1
    return max(-2 ** 31, min(2 ** 31 - 1, sign * num))`,
why:`This problem is almost entirely edge cases; the checklist does the work.`,
w:["int(s) crashes on most inputs.","Walk with an index through spaces, sign and digits.",["Skip spaces","Read one optional sign","Accumulate digits","Clamp the result"],"Allowing a second sign, or forgetting the clamp."]});

P({id:"lm14",tp:"warm",c:"method.edgecases",t:"Is it a valid number?",d:"H",pr:2,p:`Return whether <code>s</code> is a valid number: an optional sign, then digits with at most one dot (at least one digit somewhere, so "." alone is invalid), optionally followed by <code>e</code> or <code>E</code> and an integer exponent (optional sign, at least one digit). No spaces allowed. Valid: "2", "-0.1", "+3.14", "4.", ".9", "2e10", "-90E3", "53.5e93". Invalid: "abc", "1e", "e3", "99e2.5", "--6", "-+3", "95a54e53", ".".`,
sig:"is_number(s)",st:R`def is_number(s):
    pass`,
T:[["[is_number(x) for x in ['2', '-0.1', '+3.14', '4.', '.9', '2e10', '-90E3', '53.5e93']]","[True, True, True, True, True, True, True, True]"],["[is_number(x) for x in ['abc', '1e', 'e3', '99e2.5', '--6', '-+3', '95a54e53', '.']]","[False, False, False, False, False, False, False, False]"],["is_number('')","False"],["is_number('1 ')","False"],["is_number('+.8')","True"]],
h:["Split on the first e/E. The left part is a decimal (sign, digits, at most one dot, at least one digit); the right part is an integer (sign, at least one digit)."],
sol:R`def is_int(t):
    if t[:1] in ("+", "-"):
        t = t[1:]
    return t.isdigit() and t.isascii()

def is_decimal(t):
    if t[:1] in ("+", "-"):
        t = t[1:]
    if t.count(".") > 1:
        return False
    digits = t.replace(".", "")
    return digits != "" and digits.isdigit() and digits.isascii()

def is_number(s):
    s2 = s.replace("E", "e")
    if s2.count("e") > 1:
        return False
    if "e" in s2:
        left, right = s2.split("e")
        return is_decimal(left) and is_int(right)
    return is_decimal(s2)`,
why:`Breaking a fiddly grammar into small checks (decimal, integer) keeps every edge case easy to test on its own.`,
w:["One long chain of ifs over characters.","Split at the exponent and validate two simpler pieces.",["Normalise E to e and allow at most one","Validate the left part as a decimal","Validate the right part as an integer","No exponent: just the decimal check"],"Accepting '.' (no digits) or '1e' (empty exponent)."]});

// ---------- method.mock ----------
P({id:"lm15",tp:"warm",c:"method.mock",t:"Mock warm-up: palindrome, ignoring punctuation",d:"E",pr:1,p:`Set a 10-minute timer and talk out loud. Return whether <code>s</code> reads the same forwards and backwards when you keep only letters and digits and ignore case.`,
sig:"is_palindrome(s)",st:R`def is_palindrome(s):
    pass`,
T:[["is_palindrome('A man, a plan, a canal: Panama')","True"],["is_palindrome('race a car')","False"],["is_palindrome('')","True"],["is_palindrome('No lemon, no melon')","True"],["is_palindrome('ab2a')","False"]],
h:["Build the cleaned lowercase string and compare it with its reverse."],
sol:R`def is_palindrome(s):
    t = [c.lower() for c in s if c.isalnum()]
    return t == t[::-1]`,
why:`An easy start to a mock still deserves clarifying questions: what counts as a character? what about empty input?`,
w:["Compare s with s[::-1] directly: punctuation breaks it.","Clean first, then compare (or use two pointers).",["Keep letters and digits","Lowercase","Compare with the reverse"],"Forgetting digits count, or case."]});

P({id:"lm16",tp:"oopcode",c:"method.mock",t:"Mock round: LRU cache",d:"H",pr:2,p:`A 30-minute mock. Build <code>LRU(capacity)</code> with <code>get(key)</code> (the value, or −1; counts as a use) and <code>put(key, value)</code> (insert or update; counts as a use). When a new key would exceed the capacity, remove the <b>least recently used</b> key first. Both operations should be O(1).`,
sig:"LRU(capacity)",st:R`class LRU:
    def __init__(self, capacity):
        pass

    def get(self, key):
        pass

    def put(self, key, value):
        pass`,
setup:R`def run(cap, ops):
    c, out = LRU(cap), []
    for op in ops:
        if op[0] == "put": c.put(op[1], op[2])
        else: out.append(c.get(op[1]))
    return out`,
T:[["run(2, [('put', 1, 1), ('put', 2, 2), ('get', 1), ('put', 3, 3), ('get', 2), ('put', 4, 4), ('get', 1), ('get', 3), ('get', 4)])","[1, -1, -1, 3, 4]"],["run(1, [('put', 'a', 1), ('put', 'b', 2), ('get', 'a'), ('get', 'b')])","[-1, 2]"],["run(2, [('put', 1, 1), ('put', 1, 10), ('put', 2, 2), ('put', 3, 3), ('get', 1), ('get', 2)])","[-1, 2]"],["run(2, [('get', 5)])","[-1]"]],
h:["An OrderedDict keeps keys in use order: move_to_end on every use, popitem(last=False) to evict."],
sol:R`from collections import OrderedDict

class LRU:
    def __init__(self, capacity):
        self.cap = capacity
        self.d = OrderedDict()

    def get(self, key):
        if key not in self.d:
            return -1
        self.d.move_to_end(key)
        return self.d[key]

    def put(self, key, value):
        if key in self.d:
            self.d.move_to_end(key)
        self.d[key] = value
        if len(self.d) > self.cap:
            self.d.popitem(last=False)`,
why:`LRU cache is one of the most common mock and real interview problems; mention that the classic build is a dict plus a doubly linked list.`,
w:["A list of keys, moved on every use: O(n).","A dict for O(1) lookup plus an ordering structure for O(1) moves (OrderedDict).",["Store items in an OrderedDict","get: move to end and return","put: move or insert, then evict the oldest if too big"],"Forgetting that put on an existing key also counts as a use."]});
