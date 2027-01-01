// Build-ups for the interview-method lessons: one small program per lesson, written in parts.
// Each part adds a function; its tests keep the earlier parts' tests.

SER("bme.framework", {c:"method.framework", tp:"warm", sn:"Two sum, the six-step way"}, [
{id:"bme-framework-1",d:"E",t:"Find a pair by brute force",p:`Write <code>pair_brute(nums, target)</code> returning the indices <code>(i, j)</code>, <code>i &lt; j</code>, of the first pair (smallest i, then smallest j) that adds up to target, or <code>None</code>. Two nested loops are fine.`,
sig:"pair_brute(nums, target)",st:R`def pair_brute(nums, target):
    pass`,
T:[["pair_brute([2, 7, 11, 15], 9)","(0, 1)"],["pair_brute([1, 2, 3, 4], 7)","(2, 3)"],["pair_brute([1, 2], 9)","None"]],
h:["for i in range(n): for j in range(i + 1, n): check nums[i] + nums[j]."],
sol:R`def pair_brute(nums, target):
    n = len(nums)
    for i in range(n):
        for j in range(i + 1, n):
            if nums[i] + nums[j] == target:
                return (i, j)
    return None`,
w:["Every pair, in order.","Two nested loops with j starting after i.",["Loop i","Loop j > i","Return on the first match","None if no match"],"Starting j at 0, which pairs a number with itself."]},
{id:"bme-framework-2",d:"M",t:"Find a pair in one pass",p:`Comparing every pair searches for <code>target − x</code> again and again. Write <code>pair_fast(nums, target)</code> that finds a pair in one pass with a dict of value → index. Return <code>(i, j)</code> for the pair with the smallest <code>j</code> (and for that j the earliest i), or <code>None</code>.`,
sig:"pair_fast(nums, target)",st:R`def pair_fast(nums, target):
    pass`,
T:[["pair_fast([2, 7, 11, 15], 9)","(0, 1)"],["pair_fast([3, 3], 6)","(0, 1)"],["pair_fast([5, 1, 4, 1], 2)","(1, 3)"],["pair_fast([], 0)","None"]],
h:["Check target − x in the dict before you add x; store only the first index of each value."],
sol:R`def pair_fast(nums, target):
    first = {}
    for j, x in enumerate(nums):
        if target - x in first:
            return (first[target - x], j)
        first.setdefault(x, j)
    return None`,
w:["Part 1's double loop.","Remember where each value was first seen.",["For each j, look up target − x","Return if found","Otherwise record x's first index"],"Recording x before the lookup lets it pair with itself."]},
{id:"bme-framework-3",d:"M",t:"Check the fast version against the slow one",p:`You have a slow version you trust and a fast one you want to check. Write <code>agree(cases)</code> that takes a list of <code>(nums, target)</code> and returns the list of cases where <code>pair_brute</code> and <code>pair_fast</code> give <b>different sums</b> of their pair's values (or one is None and the other isn't). Both should find a valid pair whenever one exists, so the answer should be <code>[]</code>. The last test swaps in a <code>pair_fast</code> with a bug: then the cases it gets wrong must be in your list.`,
sig:"agree(cases)",st:R`def agree(cases):
    pass`,
T:[["agree([([2, 7, 11, 15], 9), ([3, 3], 6), ([1, 2], 9), ([4, 0, -4], 0)])","[]"],["agree([])","[]"],["agree([([1, 5, 3, 3], 6), ([0, 0, 0], 0)])","[]"],["with_fast(misses_last, [([2, 7, 11, 15], 9), ([3, 3], 6), ([1, 2], 9), ([1, 2, 5], 7)])","[([3, 3], 6), ([1, 2, 5], 7)]"]],
setup:R`def misses_last(nums, target):
    # a fast version with a bug: it never looks at the last number
    first = {}
    for j, x in enumerate(nums[:-1]):
        if target - x in first:
            return (first[target - x], j)
        first.setdefault(x, j)
    return None

def with_fast(other, cases):
    # agree(cases), with another function in the place of pair_fast
    global pair_fast
    real, pair_fast = pair_fast, other
    try:
        return agree(cases)
    finally:
        pair_fast = real`,
h:["For each case compute both answers, turn each into a sum (or None) and compare."],
sol:R`def agree(cases):
    def total(nums, ans):
        return None if ans is None else nums[ans[0]] + nums[ans[1]]
    bad = []
    for nums, target in cases:
        if total(nums, pair_brute(nums, target)) != total(nums, pair_fast(nums, target)):
            bad.append((nums, target))
    return bad`,
w:["Check by eye.","Compare a slow, obviously correct version with the fast one.",["Run both","Turn each answer into a comparable value","Collect disagreements"],"Comparing index pairs directly: two correct answers can pick different pairs."]}]);

SER("bme.thinkaloud", {c:"method.thinkaloud", tp:"warm", sn:"Duplicates: say it slow, then make it fast"}, [
{id:"bme-thinkaloud-1",d:"E",t:"Spot a duplicate, the slow way",p:`Write <code>has_dup_slow(nums)</code> that compares every pair (O(n²)) and returns True if any value appears twice. Say out loud why it's slow.`,
sig:"has_dup_slow(nums)",st:R`def has_dup_slow(nums):
    pass`,
T:[["has_dup_slow([1, 2, 3, 1])","True"],["has_dup_slow([1, 2, 3])","False"],["has_dup_slow([])","False"]],
h:["Two loops, j from i + 1."],
sol:R`def has_dup_slow(nums):
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] == nums[j]:
                return True
    return False`,
w:["Compare all pairs.","Nested loops.",["Loop i","Loop j > i","Equal? return True"],"Comparing an element with itself."]},
{id:"bme-thinkaloud-2",d:"E",t:"Spot a duplicate in one pass",p:`"The waste is searching again for values I've already seen." Write <code>has_dup(nums)</code> in O(n) with a set.`,
sig:"has_dup(nums)",st:R`def has_dup(nums):
    pass`,
T:[["has_dup([1, 2, 3, 1])","True"],["has_dup(list(range(10000)))","False"],["has_dup([7, 7])","True"]],
h:["Add each value to a set; if it's already there, you found a duplicate."],
sol:R`def has_dup(nums):
    seen = set()
    for x in nums:
        if x in seen:
            return True
        seen.add(x)
    return False`,
w:["Part 1.","A set gives O(1) membership checks.",["Empty set","Check, then add","False at the end"],"Adding before checking, so every value looks like a duplicate."]},
{id:"bme-thinkaloud-3",d:"M",t:"Duplicates close together",p:`Only duplicates at most k positions apart count. Write <code>dup_within(nums, k)</code>: True if two equal values have indices i, j with <code>0 &lt; j − i ≤ k</code>. Keep the last index of each value.`,
sig:"dup_within(nums, k)",st:R`def dup_within(nums, k):
    pass`,
T:[["dup_within([1, 2, 3, 1], 3)","True"],["dup_within([1, 2, 3, 1], 2)","False"],["dup_within([1, 0, 1, 1], 1)","True"],["dup_within([], 5)","False"]],
h:["Keep a dict value → last index; check i − last[x] ≤ k."],
sol:R`def dup_within(nums, k):
    last = {}
    for i, x in enumerate(nums):
        if x in last and i - last[x] <= k:
            return True
        last[x] = i
    return False`,
w:["Check every pair within distance k: O(n·k).","Remember only the most recent index of each value.",["dict of last index","Check the distance","Update the last index"],"Keeping the first index instead of the last."]}]);

SER("bme.bigo", {c:"method.bigo", tp:"warm", sn:"Count the steps yourself"}, [
{id:"bme-bigo-1",d:"E",t:"Count the pairs a double loop visits",p:`Write <code>pair_steps(n)</code> that runs a loop over <code>i</code> and an inner loop over <code>j</code> from <code>i + 1</code> to <code>n − 1</code>, counting how many times the inner body runs. Return the count. (It's n(n − 1) / 2, which is O(n²).)`,
sig:"pair_steps(n)",st:R`def pair_steps(n):
    pass`,
T:[["pair_steps(4)","6"],["pair_steps(1)","0"],["pair_steps(100)","4950"]],
h:["count += 1 inside the inner loop."],
sol:R`def pair_steps(n):
    count = 0
    for i in range(n):
        for j in range(i + 1, n):
            count += 1
    return count`,
w:["Guess the formula.","Run the loops and count.",["Outer loop i","Inner loop j > i","Count each inner step"],"Inner loop starting at 0 counts n² instead."]},
{id:"bme-bigo-2",d:"E",t:"Count the halvings",p:`Write <code>halving_steps(n)</code>: start at n and halve (integer division) until the value is 1 or less, counting the halvings. This is the O(log n) shape of binary search.`,
sig:"halving_steps(n)",st:R`def halving_steps(n):
    pass`,
T:[["halving_steps(8)","3"],["halving_steps(1000000)","19"],["halving_steps(1)","0"]],
h:["while n > 1: n //= 2; count += 1."],
sol:R`def halving_steps(n):
    count = 0
    while n > 1:
        n //= 2
        count += 1
    return count`,
w:["Loop down by 1.","Halve each time.",["while n > 1","n //= 2","count"],"Using / (float) never quite reaches 1 the same way."]},
{id:"bme-bigo-3",d:"M",t:"Measure how the work grows",p:`Write <code>growth(f, n)</code> returning <code>f(2n) / f(n)</code> rounded to 1 decimal: how much the work grows when the input doubles. Expect about 4 for <code>pair_steps</code> (quadratic) and about 1 for <code>halving_steps</code> (logarithmic) at large n.`,
sig:"growth(f, n)",st:R`def growth(f, n):
    pass`,
T:[["growth(pair_steps, 200)","4.0"],["growth(halving_steps, 2 ** 20)","1.1"],["growth(lambda n: n, 50)","2.0"]],
h:["return round(f(2 * n) / f(n), 1)."],
sol:R`def growth(f, n):
    return round(f(2 * n) / f(n), 1)`,
w:["Time it with a stopwatch.","Compare step counts at n and 2n.",["Call f(n) and f(2n)","Divide","Round"],"Using small n, where the ratio is distorted."]}]);

SER("bme.stuck", {c:"method.stuck", tp:"warm", sn:"Grid paths, from small to big"}, [
{id:"bme-stuck-1",d:"E",t:"Routes across an open grid",p:`A robot moves only right or down on an <code>r × c</code> grid from the top-left to the bottom-right. Write <code>paths(r, c)</code> returning the number of routes. Stuck? Fill a small table by hand: each cell = cell above + cell to the left.`,
sig:"paths(r, c)",st:R`def paths(r, c):
    pass`,
T:[["paths(2, 2)","2"],["paths(3, 7)","28"],["paths(1, 5)","1"]],
h:["A row of 1s; for each next row, each cell += the cell to its left."],
sol:R`def paths(r, c):
    row = [1] * c
    for _ in range(r - 1):
        for j in range(1, c):
            row[j] += row[j - 1]
    return row[-1]`,
w:["List every route.","Routes to a cell = routes to the cell above + to the left.",["First row all 1","Each later row: add the left neighbour","Answer is the last cell"],"Forgetting the first row and column are all 1."]},
{id:"bme-stuck-2",d:"M",t:"Routes around blocked cells",p:`A robot moves only right or down from the top-left to the bottom-right of a grid with walls. Write <code>paths_blocked(grid)</code> returning the number of routes, where <code>grid</code> is a list of strings: <code>"."</code> is open, <code>"#"</code> is blocked. Blocked cells have 0 routes.`,
sig:"paths_blocked(grid)",st:R`def paths_blocked(grid):
    pass`,
T:[["paths_blocked(['...', '.#.', '...'])","2"],["paths_blocked(['.#', '..'])","1"],["paths_blocked(['#.'])","0"],["paths_blocked(['....'])","1"]],
h:["Fill a table of route counts: each open cell is the one above plus the one to the left. A blocked cell is set to 0, and the start is 1 only if it's open."],
sol:R`def paths_blocked(grid):
    c = len(grid[0])
    row = [0] * c
    row[0] = 1
    for line in grid:
        for j in range(c):
            if line[j] == "#":
                row[j] = 0
            elif j:
                row[j] += row[j - 1]
    return row[-1]`,
w:["Search every route.","Same DP; blocked cells contribute 0.",["Start with 1 at the corner","Zero blocked cells","Add the left neighbour otherwise"],"Initialising the whole first row to 1 even after a block."]},
{id:"bme-stuck-3",d:"M",t:"The cheapest route across a grid",p:`Each cell of a grid has a cost. Write <code>min_cost(costs)</code>: the smallest total cost of a right/down route from top-left to bottom-right, counting both end cells. Fill a table where each cell takes the cheaper of the cells above and to the left.`,
sig:"min_cost(costs)",st:R`def min_cost(costs):
    pass`,
T:[["min_cost([[1, 3, 1], [1, 5, 1], [4, 2, 1]])","7"],["min_cost([[5]])","5"],["min_cost([[1, 2, 3], [4, 5, 6]])","12"]],
h:["best[i][j] = costs[i][j] + min(best above, best left)."],
sol:R`def min_cost(costs):
    r, c = len(costs), len(costs[0])
    best = [[0] * c for _ in range(r)]
    for i in range(r):
        for j in range(c):
            options = []
            if i: options.append(best[i - 1][j])
            if j: options.append(best[i][j - 1])
            best[i][j] = costs[i][j] + (min(options) if options else 0)
    return best[-1][-1]`,
w:["Try every route.","Same table; take the min of the two neighbours.",["Fill row by row","Add the cell's cost to the cheaper neighbour","Answer at the bottom-right"],"Using [[0] * c] * r, which shares one row."]}]);

SER("bme.testing", {c:"method.testing", tp:"warm", sn:"A tiny test runner"}, [
{id:"bme-testing-1",d:"E",t:"Find the failing cases",p:`Write <code>failures(f, cases)</code>. <code>cases</code> is a list of <code>(args, expected)</code> where <code>args</code> is a tuple. Call <code>f(*args)</code> and return the list of <code>args</code> whose result isn't <code>expected</code>.`,
sig:"failures(f, cases)",st:R`def failures(f, cases):
    pass`,
setup:R`def buggy_max(xs):
    best = 0
    for x in xs:
        if x > best: best = x
    return best
CASES = [(([1, 3, 2],), 3), (([-5, -2],), -2), (([0],), 0), (([-1],), -1)]`,
T:[["failures(buggy_max, CASES)","[([-5, -2],), ([-1],)]"],["failures(max, CASES)","[]"],["failures(len, [(('abc',), 3), (([],), 1)])","[([],)]"]],
h:["for args, want in cases: if f(*args) != want: collect args."],
sol:R`def failures(f, cases):
    return [args for args, want in cases if f(*args) != want]`,
w:["Run cases by hand.","Loop over cases and compare.",["Unpack args with *","Compare with expected","Collect failing args"],"Calling f(args) instead of f(*args)."]},
{id:"bme-testing-2",d:"E",t:"A test summary line",p:`Write <code>report(f, cases)</code> returning <code>"3/4 passed"</code>, or <code>"all 4 passed"</code> when nothing fails. Reuse <code>failures</code>.`,
sig:"report(f, cases)",st:R`def report(f, cases):
    pass`,
T:[["report(buggy_max, CASES)","'2/4 passed'"],["report(max, CASES)","'all 4 passed'"],["report(max, [])","'all 0 passed'"]],
h:["passed = len(cases) − len(failures(f, cases))."],
sol:R`def report(f, cases):
    bad = len(failures(f, cases))
    n = len(cases)
    return f"all {n} passed" if bad == 0 else f"{n - bad}/{n} passed"`,
w:["Count by hand.","Let failures() find the failed cases.",["Count failures","Format the line"],"Duplicating the comparison loop instead of reusing failures."]},
{id:"bme-testing-3",d:"M",t:"Stress test two functions",p:`Write <code>first_diff(fast, slow, inputs)</code>: call both functions on each input (a tuple of arguments) and return the first input where the results differ, or <code>None</code>. The tests compare <code>buggy_max</code> with <code>max</code> on generated lists.`,
sig:"first_diff(fast, slow, inputs)",st:R`def first_diff(fast, slow, inputs):
    pass`,
T:[["first_diff(buggy_max, max, [([3, 1],), ([2, 2],), ([-4, -9],), ([-1],)])","([-4, -9],)"],["first_diff(buggy_max, max, [([n, n + 1],) for n in range(5)])","None"],["first_diff(sorted, sorted, [([3, 1, 2],)])","None"]],
h:["for args in inputs: if fast(*args) != slow(*args): return args."],
sol:R`def first_diff(fast, slow, inputs):
    for args in inputs:
        if fast(*args) != slow(*args):
            return args
    return None`,
w:["Guess inputs.","Compare against a trusted slow version on many inputs.",["Loop inputs","Compare outputs","Return the first mismatch"],"Returning the outputs instead of the input that broke it."]}]);

SER("bme.process", {c:"method.process", tp:"warm", sn:"Interview day planner"}, [
{id:"bme-process-1",d:"E",t:"Clock times to minutes and back",p:`Write <code>to_min(t)</code> turning <code>"HH:MM"</code> into minutes since midnight, and <code>to_clock(m)</code> doing the reverse with two-digit hours and minutes.`,
sig:"to_min(t)",st:R`def to_min(t):
    pass

def to_clock(m):
    pass`,
T:[["to_min('09:30')","570"],["to_clock(570)","'09:30'"],["to_clock(to_min('23:05'))","'23:05'"]],
h:["int(t[:2]) * 60 + int(t[3:]); f'{m // 60:02d}:{m % 60:02d}'."],
sol:R`def to_min(t):
    h, m = t.split(":")
    return int(h) * 60 + int(m)

def to_clock(m):
    return f"{m // 60:02d}:{m % 60:02d}"`,
w:["Compare strings.","Work in minutes.",["Split on ':'","h * 60 + m","Format back with :02d"],"Forgetting zero padding."]},
{id:"bme-process-2",d:"E",t:"Do two interviews clash?",p:`Write <code>clash(a, b)</code> where each round is <code>("HH:MM", "HH:MM")</code> (start, end). Rounds clash if they overlap; touching (one ends when the other starts) is fine.`,
sig:"clash(a, b)",st:R`def clash(a, b):
    pass`,
T:[["clash(('09:00', '10:00'), ('09:30', '10:30'))","True"],["clash(('09:00', '10:00'), ('10:00', '11:00'))","False"],["clash(('13:00', '14:00'), ('09:00', '12:00'))","False"]],
h:["Two intervals overlap when start_a < end_b and start_b < end_a."],
sol:R`def clash(a, b):
    return to_min(a[0]) < to_min(b[1]) and to_min(b[0]) < to_min(a[1])`,
w:["List every case.","One condition covers all overlap shapes.",["Convert to minutes","start_a < end_b and start_b < end_a"],"Using <= makes touching rounds clash."]},
{id:"bme-process-3",d:"M",t:"Free time in the day",p:`Write <code>free_slots(rounds, day_start, day_end)</code>: given rounds in any order (they don't overlap), return the free gaps between <code>day_start</code> and <code>day_end</code> as <code>("HH:MM", "HH:MM")</code> pairs, in time order. Skip zero-length gaps.`,
sig:"free_slots(rounds, day_start, day_end)",st:R`def free_slots(rounds, day_start, day_end):
    pass`,
T:[["free_slots([('10:00', '11:00'), ('09:00', '09:45')], '09:00', '12:00')","[('09:45', '10:00'), ('11:00', '12:00')]"],["free_slots([], '09:00', '17:00')","[('09:00', '17:00')]"],["free_slots([('09:00', '12:00')], '09:00', '12:00')","[]"]],
h:["Sort rounds by start; walk a cursor from day_start, adding a gap whenever the next round starts after the cursor."],
sol:R`def free_slots(rounds, day_start, day_end):
    cur, out = to_min(day_start), []
    for s, e in sorted(rounds, key=lambda r: to_min(r[0])):
        if to_min(s) > cur:
            out.append((to_clock(cur), s))
        cur = max(cur, to_min(e))
    if to_min(day_end) > cur:
        out.append((to_clock(cur), day_end))
    return out`,
w:["Check each minute of the day.","Sort and sweep with a cursor.",["Sort by start","Gap if a round starts after the cursor","Move the cursor to the round's end","Gap before day end"],"Forgetting the gap at the end of the day."]}]);

SER("bme.rubric", {c:"method.rubric", tp:"warm", sn:"Readable log analysis"}, [
{id:"bme-rubric-1",d:"E",t:"Parse one log line",p:`Lines look like <code>"10:00:03 ERROR payments card declined"</code>: time, level, service, message. Write <code>parse(line)</code> returning a dict with keys <code>time</code>, <code>level</code>, <code>service</code>, <code>msg</code>. Use clear names: readability is scored.`,
sig:"parse(line)",st:R`def parse(line):
    pass`,
setup:R`LOG = ["10:00:03 ERROR payments card declined", "10:00:04 INFO web GET /home", "10:00:09 ERROR payments timeout", "10:01:00 WARN search slow query", "10:02:10 ERROR web 500 on /cart"]`,
T:[["parse(LOG[0])","{'time': '10:00:03', 'level': 'ERROR', 'service': 'payments', 'msg': 'card declined'}"],["parse('09:00:00 INFO auth ok')['msg']","'ok'"],["parse(LOG[4])['service']","'web'"]],
h:["line.split(' ', 3) splits off the first three fields and keeps the message whole."],
sol:R`def parse(line):
    time, level, service, msg = line.split(" ", 3)
    return {"time": time, "level": level, "service": service, "msg": msg}`,
w:["Index characters by position.","split with a max split count.",["split(' ', 3)","Name the four parts","Return a dict"],"Plain split() breaks the message into words."]},
{id:"bme-rubric-2",d:"E",t:"Count log lines by level",p:`Write <code>count_levels(lines)</code> returning a dict level → count, reusing <code>parse</code>.`,
sig:"count_levels(lines)",st:R`def count_levels(lines):
    pass`,
T:[["count_levels(LOG)","{'ERROR': 3, 'INFO': 1, 'WARN': 1}"],["count_levels([])","{}"],["count_levels(['10:09:00 INFO api started'])", "{'INFO': 1}"]],
h:["counts[level] = counts.get(level, 0) + 1."],
sol:R`def count_levels(lines):
    counts = {}
    for line in lines:
        level = parse(line)["level"]
        counts[level] = counts.get(level, 0) + 1
    return counts`,
w:["Search for each level separately.","One pass with a dict.",["Parse each line","Increment its level"],"Re-splitting the line instead of reusing parse."]},
{id:"bme-rubric-3",d:"M",t:"The noisiest services",p:`Write <code>top_error_services(lines, k)</code>: the k services with the most ERROR lines, most first, ties by name. Small, named steps beat one clever line.`,
sig:"top_error_services(lines, k)",st:R`def top_error_services(lines, k):
    pass`,
T:[["top_error_services(LOG, 1)","['payments']"],["top_error_services(LOG, 5)","['payments', 'web']"],["top_error_services(LOG[1:2], 3)","[]"]],
h:["Count services over the ERROR lines, then sort by (−count, name)."],
sol:R`def top_error_services(lines, k):
    errors = [parse(l) for l in lines if parse(l)["level"] == "ERROR"]
    counts = {}
    for e in errors:
        counts[e["service"]] = counts.get(e["service"], 0) + 1
    ranked = sorted(counts, key=lambda s: (-counts[s], s))
    return ranked[:k]`,
w:["Nested loops over services and lines.","Filter, count, rank: three small steps.",["Keep ERROR lines","Count per service","Sort by (−count, name)","Take k"],"Forgetting the tie-break."]}]);

SER("bme.learn", {c:"method.learn", tp:"warm", sn:"Your own flashcard scheduler"}, [
{id:"bme-learn-1",d:"E",t:"Days until the next review",p:`Write <code>gap(level)</code>: 1 day for level 0, then 3, 10 and 30 days for levels 1, 2 and 3 (anything higher counts as 3).`,
sig:"gap(level)",st:R`def gap(level):
    pass`,
T:[["gap(0)","1"],["gap(2)","10"],["gap(7)","30"]],
h:["A list [1, 3, 10, 30] indexed by min(level, 3)."],
sol:R`GAPS = [1, 3, 10, 30]

def gap(level):
    return GAPS[min(level, 3)]`,
w:["An if chain.","Look the gap up in a list.",["List of gaps","Clamp the level","Index"],"IndexError for levels above 3."]},
{id:"bme-learn-2",d:"E",t:"Update a flashcard after a review",p:`A card is <code>(level, due_day)</code>. Write <code>review(card, ok, day)</code>: on success the level goes up by one (max 3), on failure back to 0; the new due day is <code>day + gap(level)</code>. Return the new card.`,
sig:"review(card, ok, day)",st:R`def review(card, ok, day):
    pass`,
T:[["review((0, 0), True, 0)","(1, 3)"],["review((2, 13), True, 13)","(3, 43)"],["review((3, 43), False, 43)","(0, 44)"]],
h:["level = min(level + 1, 3) if ok else 0; return (level, day + gap(level))."],
sol:R`def review(card, ok, day):
    level = min(card[0] + 1, 3) if ok else 0
    return (level, day + gap(level))`,
w:["Hard-code days.","Level up or reset, then add the gap.",["New level","Due = day + gap(level)"],"Using the old level's gap."]},
{id:"bme-learn-3",d:"M",t:"Flashcards due today",p:`Write <code>due_today(cards, day)</code>: <code>cards</code> maps a name to a card. Return the names due on or before <code>day</code>, most overdue first, ties by name.`,
sig:"due_today(cards, day)",st:R`def due_today(cards, day):
    pass`,
T:[["due_today({'lru': (1, 3), 'two-sum': (2, 13), 'bfs': (0, 2)}, 5)","['bfs', 'lru']"],["due_today({'a': (3, 50)}, 5)","[]"],["due_today({'b': (0, 4), 'a': (1, 4)}, 4)","['a', 'b']"]],
h:["Filter due ≤ day, sort by (due, name)."],
sol:R`def due_today(cards, day):
    ready = [(due, name) for name, (level, due) in cards.items() if due <= day]
    return [name for due, name in sorted(ready)]`,
w:["Check every card each day by hand.","Filter, then sort by due day.",["Keep due ≤ day","Sort by (due, name)","Return names"],"Sorting by name only."]}]);

SER("bme.recognise", {c:"method.recognise", tp:"warm", sn:"A pattern suggester"}, [
{id:"bme-recognise-1",d:"E",t:"The slowest Big-O you can afford",p:`About 10⁸ simple steps run in a second. Write <code>budget(n)</code>: return <code>"O(n^2)"</code> if n ≤ 5,000, <code>"O(n log n)"</code> if n ≤ 10⁶, else <code>"O(n)"</code>. (For n ≤ 20, return <code>"O(2^n)"</code>.)`,
sig:"budget(n)",st:R`def budget(n):
    pass`,
T:[["budget(15)","'O(2^n)'"],["budget(3000)","'O(n^2)'"],["budget(200000)","'O(n log n)'"],["budget(10 ** 8)","'O(n)'"]],
h:["Check the smallest limit first."],
sol:R`def budget(n):
    if n <= 20:
        return "O(2^n)"
    if n <= 5000:
        return "O(n^2)"
    if n <= 10 ** 6:
        return "O(n log n)"
    return "O(n)"`,
w:["Memorise a table.","Thresholds in increasing order.",["n ≤ 20","n ≤ 5,000","n ≤ 10⁶","else"],"Checking the big limit first catches everything."]},
{id:"bme-recognise-2",d:"M",t:"From keywords to patterns",p:`Write <code>suggest(text)</code> returning a sorted list of pattern names whose keywords appear in the lowercased text: <code>"two pointers"</code> ← "sorted" or "pair"; <code>"sliding window"</code> ← "substring" or "subarray"; <code>"heap"</code> ← "top k" or "k-th"; <code>"bfs"</code> ← "shortest" or "minimum steps"; <code>"backtracking"</code> ← "all combinations" or "permutations".`,
sig:"suggest(text)",st:R`def suggest(text):
    pass`,
T:[["suggest('Find a pair in a sorted array')","['two pointers']"],["suggest('Longest substring without repeats')","['sliding window']"],["suggest('Return the top k frequent words and the shortest path')","['bfs', 'heap']"],["suggest('Reverse a string')","[]"]],
h:["A dict pattern → list of keywords; keep a pattern if any keyword is in the text."],
sol:R`KEYS = {
    "two pointers": ["sorted", "pair"],
    "sliding window": ["substring", "subarray"],
    "heap": ["top k", "k-th"],
    "bfs": ["shortest", "minimum steps"],
    "backtracking": ["all combinations", "permutations"],
}

def suggest(text):
    t = text.lower()
    return sorted(p for p, words in KEYS.items() if any(w in t for w in words))`,
w:["Nested ifs.","Data table of keywords plus one comprehension.",["Lowercase","Check each pattern's keywords","Sort"],"Forgetting to lowercase."]},
{id:"bme-recognise-3",d:"M",t:"Patterns that fit the budget",p:`Write <code>plan(text, n)</code>: return the suggested patterns (from <code>suggest</code>) whose typical cost fits <code>budget(n)</code>. Typical costs: two pointers O(n), sliding window O(n), heap O(n log n), bfs O(n), backtracking O(2^n). Order the costs O(n) &lt; O(n log n) &lt; O(n^2) &lt; O(2^n); a pattern fits if its cost is no slower than the budget.`,
sig:"plan(text, n)",st:R`def plan(text, n):
    pass`,
T:[["plan('all combinations of a sorted pair', 15)","['backtracking', 'two pointers']"],["plan('all combinations of a sorted pair', 100000)","['two pointers']"],["plan('top k items', 10 ** 7)","[]"]],
h:["Rank costs with a list; keep patterns whose rank ≤ the budget's rank."],
sol:R`COST = {"two pointers": "O(n)", "sliding window": "O(n)", "heap": "O(n log n)", "bfs": "O(n)", "backtracking": "O(2^n)"}
ORDER = ["O(n)", "O(n log n)", "O(n^2)", "O(2^n)"]

def plan(text, n):
    limit = ORDER.index(budget(n))
    return [p for p in suggest(text) if ORDER.index(COST[p]) <= limit]`,
w:["Hand-check every pattern.","Combine the given functions with a ranking of costs.",["Get the budget","Rank each pattern's cost","Keep those within budget"],"Comparing complexity strings alphabetically."]}]);

SER("bme.edgecases", {c:"method.edgecases", tp:"warm", sn:"A robust average"}, [
{id:"bme-edgecases-1",d:"E",t:"Average of a list",p:`Write <code>mean(xs)</code>: the average, or <code>None</code> for an empty list. Edge case first.`,
sig:"mean(xs)",st:R`def mean(xs):
    pass`,
T:[["mean([1, 2, 3, 4])","2.5"],["mean([])","None"],["mean([-5])","-5.0"]],
h:["if not xs: return None."],
sol:R`def mean(xs):
    if not xs:
        return None
    return sum(xs) / len(xs)`,
w:["sum / len crashes on empty.","Guard empty first.",["Empty → None","sum / len"],"ZeroDivisionError on []."]},
{id:"bme-edgecases-2",d:"E",t:"Keep only real numbers",p:`Real data is messy. Write <code>clean(xs)</code> that keeps only real numbers (ints and floats, but <b>not</b> booleans, which are ints in Python) and drops None, strings and everything else.`,
sig:"clean(xs)",st:R`def clean(xs):
    pass`,
T:[["clean([1, None, 'x', 2.5, True, 3])","[1, 2.5, 3]"],["clean([])","[]"],["clean([False, '7'])","[]"]],
h:["isinstance(x, (int, float)) and not isinstance(x, bool)."],
sol:R`def clean(xs):
    return [x for x in xs if isinstance(x, (int, float)) and not isinstance(x, bool)]`,
w:["Try to convert everything.","Filter by type; exclude bool explicitly.",["Check int/float","Exclude bool","Keep the rest out"],"True passes isinstance(x, int)."]},
{id:"bme-edgecases-3",d:"M",t:"A trimmed average",p:`Write <code>robust_mean(xs)</code>: clean the input, drop the single smallest and largest values if at least 3 remain, and return the mean rounded to 2 decimals (or <code>None</code> if nothing is left).`,
sig:"robust_mean(xs)",st:R`def robust_mean(xs):
    pass`,
T:[["robust_mean([1, 2, 3, 100])","2.5"],["robust_mean([4, None, 'a'])","4.0"],["robust_mean([])","None"],["robust_mean([5, 5, 5, 5, -50, 60])","5.0"]],
h:["ys = sorted(clean(xs)); if len(ys) >= 3: ys = ys[1:-1]; then mean and round."],
sol:R`def robust_mean(xs):
    ys = sorted(clean(xs))
    if len(ys) >= 3:
        ys = ys[1:-1]
    m = mean(ys)
    return None if m is None else round(m, 2)`,
w:["Write it all in one function.","Reuse clean and mean; add the trim.",["Clean and sort","Trim the ends if ≥ 3","Mean and round","None stays None"],"round(None) raises TypeError."]}]);

SER("bme.mock", {c:"method.mock", tp:"warm", sn:"Mock round: a calendar"}, [
{id:"bme-mock-1",d:"M",t:"Merge meetings",p:`Write <code>merge(meetings)</code>: given <code>(start, end)</code> pairs in any order, return the merged, sorted list where overlapping or touching meetings become one.`,
sig:"merge(meetings)",st:R`def merge(meetings):
    pass`,
T:[["merge([(1, 3), (2, 6), (8, 10), (15, 18)])","[(1, 6), (8, 10), (15, 18)]"],["merge([(1, 4), (4, 5)])","[(1, 5)]"],["merge([])","[]"],["merge([(5, 7), (1, 2)])","[(1, 2), (5, 7)]"]],
h:["Sort by start; extend the last merged meeting while the next one starts at or before its end."],
sol:R`def merge(meetings):
    out = []
    for s, e in sorted(meetings):
        if out and s <= out[-1][1]:
            out[-1] = (out[-1][0], max(out[-1][1], e))
        else:
            out.append((s, e))
    return out`,
w:["Compare every pair repeatedly.","Sort, then one pass.",["Sort","Extend or append"],"Not taking max of ends when one meeting is inside another."]},
{id:"bme-mock-2",d:"M",t:"Total busy time",p:`Write <code>busy(meetings)</code>: total time covered by at least one meeting. Reuse <code>merge</code>.`,
sig:"busy(meetings)",st:R`def busy(meetings):
    pass`,
T:[["busy([(1, 3), (2, 6), (8, 10)])","7"],["busy([])","0"],["busy([(0, 5), (1, 2)])","5"]],
h:["sum(e − s for s, e in merge(meetings))."],
sol:R`def busy(meetings):
    return sum(e - s for s, e in merge(meetings))`,
w:["Add up raw lengths (double counts overlaps).","Merge first, then add.",["merge","sum lengths"],"Counting overlaps twice."]},
{id:"bme-mock-3",d:"M",t:"Can I book this slot?",p:`Write <code>can_book(meetings, new)</code>: True if the new meeting doesn't overlap any existing one (touching is fine).`,
sig:"can_book(meetings, new)",st:R`def can_book(meetings, new):
    pass`,
T:[["can_book([(1, 3), (8, 10)], (3, 8))","True"],["can_book([(1, 3), (8, 10)], (2, 4))","False"],["can_book([], (0, 1))","True"]],
h:["Overlap when s < e2 and s2 < e."],
sol:R`def can_book(meetings, new):
    s, e = new
    return all(not (s < e2 and s2 < e) for s2, e2 in meetings)`,
w:["Check every minute.","One overlap condition per meeting.",["Unpack new","Check each meeting","all()"],"Using <=, which rejects touching meetings."]}]);
