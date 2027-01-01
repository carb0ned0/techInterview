// More for the "How to interview" lessons: deeper notes, worked examples, extra questions,
// and two new lessons (edge cases, mock interviews). MORE adds to a lesson; CON with after: adds one.
{
MORE({id:"method.framework",
deep:`<p><b>Why a fixed method helps.</b> Under pressure, working memory shrinks. A routine you have rehearsed (clarify → examples → brute force → optimise → code → test) means you never have to decide what to do next; you only have to do it. Interviewers also find a candidate who follows visible steps easier to help, because they can see exactly where you are.</p>
<p><b>What each step produces:</b></p>
<ul><li><b>Clarify:</b> input types and sizes, edge cases, what to return when there's no answer. Write the agreed signature down.</li>
<li><b>Examples:</b> one normal case and one tricky case, worked by hand. This is where most patterns reveal themselves.</li>
<li><b>Brute force:</b> state it with its Big-O in one or two sentences. Don't code it unless asked or time is short.</li>
<li><b>Optimise:</b> name the bottleneck ("the inner loop searches for a complement") and the tool that removes it ("a hash map makes the search O(1)").</li>
<li><b>Code:</b> clean names, small helpers, talk while you type.</li>
<li><b>Test:</b> trace your example through the code line by line, then the edge cases.</li></ul>`,
ex:[{t:"The method applied to “find the first non-repeating character”",
h:`<ol><li><b>Clarify:</b> “Only lowercase a–z? Return the index or the character? What if every character repeats? I'll return −1.”</li>
<li><b>Examples:</b> <code>"leetcode"</code> → 0 (l). <code>"aabb"</code> → −1.</li>
<li><b>Brute force:</b> for each character, count it with a second scan: O(n²).</li>
<li><b>Optimise:</b> “The repeated counting is the waste. One pass to count with a Counter, a second pass to find the first count of 1: O(n) time, O(1) space since the alphabet is fixed.”</li>
<li><b>Code</b>, then <b>test</b> on both examples and the empty string.</li></ol>`,
code:`from collections import Counter

def first_unique(s):
    counts = Counter(s)                 # pass 1: how often each char appears
    for i, ch in enumerate(s):          # pass 2: first one that appears once
        if counts[ch] == 1:
            return i
    return -1

print(first_unique("leetcode"))   # 0
print(first_unique("loveleetcode"))  # 2
print(first_unique("aabb"))       # -1
print(first_unique(""))           # -1`,run:true}],
q:[{q:"The interviewer says “just code it” before you've explained your approach. What do you do?",a:`<p>Give a 20-second summary anyway: “Sure. I'll use a hash map from value to index, one pass, O(n). Starting now.” It costs almost nothing, lets them stop you if you're heading the wrong way, and still shows structured thinking. Then code while narrating briefly.</p>`,
 f:[["What if you realise halfway through coding that the approach is wrong?","Stop and say so: “I've just noticed this fails when the array has duplicates, because…”. Explain the fix, then change the code. Catching your own bug is a positive signal; hiding it is a negative one."]]},
 {q:"How do you handle a problem statement that is deliberately vague?",a:`<p>Treat vagueness as part of the test. List the decisions out loud (input size, duplicates, negative numbers, sorted or not, what to return on failure), propose a sensible default for each, and confirm: “I'll assume the list fits in memory and may contain duplicates. Is that fine?” Write the assumptions as a comment at the top of your code.</p>`,
 f:[["Which clarifying question changes the solution most often?","Input size and whether the input is sorted. Size tells you the target complexity (n ≤ 20 allows exponential, n ≤ 10⁵ needs n log n or better); sorted input suggests two pointers or binary search."]]}]});

MORE({id:"method.thinkaloud",
deep:`<p>Thinking out loud is not narrating every keystroke. It means sharing <b>decisions and reasons</b>: what you're considering, why you reject it, what you'll try next. A useful rhythm is <i>“I'm thinking about X because Y. The risk is Z.”</i></p>
<p>Silence of more than 30–60 seconds makes interviewers nervous because they can't tell stuck from thinking. If you need quiet, ask for it: “Can I take thirty seconds to think about the recurrence?”, then summarise what you concluded.</p>`,
ex:[{t:"Weak versus strong narration",
h:`<p><b>Weak:</b> “OK… so… a for loop… i equals zero… hmm…”</p>
<p><b>Strong:</b> “I need to know, for each number, whether its complement has appeared earlier. Scanning back is O(n) each, so O(n²) total. If I store the numbers I've seen in a dict from value to index, each check is O(1). I'll check before inserting so a number can't pair with itself.”</p>
<p>The strong version gives the interviewer your reasoning, your complexity, and a subtle correctness detail, all before any code.</p>`}],
q:[{q:"How much should you talk while writing code?",a:`<p>Enough that the interviewer can follow the structure: announce each block (“now the loop that shrinks the window”), explain anything non-obvious (“I use ≤ here because the window is inclusive”), and stay quiet on trivial lines. If you need to concentrate on a tricky part, say so and narrate afterwards.</p>`,
 f:[["What should you say when you finish coding?","“I'm done with a first version. Let me trace it with the example before calling it finished.” Then actually trace it; don't wait for the interviewer to find bugs."]]}]});

MORE({id:"method.bigo",
deep:`<p><b>Rules for working it out:</b></p>
<ul><li>Sequential steps add: O(n) + O(n log n) = O(n log n). Keep only the biggest term.</li>
<li>Nested loops multiply: a loop over n inside a loop over n is O(n²); over n and m is O(n·m).</li>
<li>Halving each step gives O(log n) (binary search, balanced trees).</li>
<li>Recursion: (number of calls) × (work per call). Fibonacci without memo makes ~2ⁿ calls; with memo, n calls.</li>
<li><b>Amortised</b> cost averages over a sequence: list.append is occasionally O(n) when it resizes, but O(1) on average.</li></ul>
<p><b>From input size to target complexity</b> (about 10⁸ simple operations per second in C, far fewer in Python): n ≤ 12 → O(n!), n ≤ 20 → O(2ⁿ), n ≤ 500 → O(n³), n ≤ 5,000 → O(n²), n ≤ 10⁶ → O(n log n), bigger → O(n) or O(log n).</p>
<p><b>Python costs to know:</b> <code>x in list</code> O(n), <code>x in set/dict</code> O(1) average, <code>list.pop()</code> O(1), <code>list.pop(0)</code> and <code>insert(0, x)</code> O(n), slicing <code>a[i:j]</code> O(j−i), <code>sorted</code> O(n log n), string concatenation in a loop O(n²) overall.</p>`,
ex:[{t:"Spot the hidden O(n²)",
h:`<p>This looks like one loop, but <code>in result</code> scans a list each time, and slicing copies.</p>`,
code:`def dedupe_slow(items):
    result = []
    for x in items:              # n iterations
        if x not in result:      # O(n) scan of a list -> O(n^2) total
            result.append(x)
    return result

def dedupe_fast(items):
    seen, result = set(), []
    for x in items:
        if x not in seen:        # O(1) average for a set
            seen.add(x)
            result.append(x)
    return result

import time
data = list(range(5000)) * 2
for f in (dedupe_slow, dedupe_fast):
    t = time.perf_counter(); f(data); print(f.__name__, round(time.perf_counter() - t, 3), "s")`,run:true}],
q:[{q:"What is the time complexity of this code: for i in range(n): for j in range(i, n): ...?",a:`<p>The inner loop runs n, n−1, …, 1 times: a total of n(n+1)/2, which is O(n²). Halving the constant doesn't change the class.</p>`,
 f:[["And for i in range(n): j = 1; while j < n: j *= 2?","The inner loop runs log₂ n times, so O(n log n)."]]},
 {q:"What does amortised O(1) mean? Use list.append as the example.",a:`<p>A single operation can be expensive, but the average over any long sequence is constant. A Python list over-allocates; when it's full, it allocates a bigger block and copies all elements (O(n)). Because the size grows geometrically, copies happen rarely enough that n appends cost O(n) total, so O(1) each on average.</p>`,
 f:[["Why must the growth be geometric (multiply), not arithmetic (add a constant)?","Adding a constant c each time means a copy every c appends: n/c copies of up to n elements, O(n²) total. Multiplying the size means copy sizes form a geometric series that sums to O(n)."]]}]});

MORE({id:"method.stuck",
deep:`<p><b>A ladder of moves when stuck</b>, in order:</p>
<ol><li>Re-read the problem; underline the constraints. Did you miss "sorted", "distinct" or "k"?</li>
<li>Work a bigger example by hand and watch what <i>you</i> do. Your hand method is often the algorithm.</li>
<li>Solve a simpler version: smaller input, one dimension instead of two, no duplicates.</li>
<li>Run the pattern checklist: hash map? sort first? two pointers? window? stack? heap? BFS/DFS? binary search on the answer? DP?</li>
<li>Ask what would make it easy: “If the array were sorted…”, “If I knew the answer for n−1…”.</li>
<li>Tell the interviewer exactly where you're stuck. A precise question (“I can't see how to avoid recounting the window”) earns a precise hint.</li></ol>`,
ex:[{t:"Unsticking by solving a simpler version",
h:`<p><b>Problem:</b> count the paths from the top-left to the bottom-right of an m×n grid moving only right or down.</p>
<p>Stuck? Try a 1×n grid: one path. A 2×2 grid: two paths. Notice that the paths into a cell equal the paths into the cell above plus the cell to the left. That observation <i>is</i> the DP recurrence.</p>`,
code:`def unique_paths(m, n):
    row = [1] * n                     # first row: one way to reach each cell
    for _ in range(1, m):
        for c in range(1, n):
            row[c] += row[c - 1]      # from above (old row[c]) + from the left
    return row[-1]

print(unique_paths(2, 2))  # 2
print(unique_paths(3, 7))  # 28`,run:true}],
q:[{q:"You're given a hint you don't understand. What do you do?",a:`<p>Repeat it back in your own words and ask a confirming question: “So you're suggesting I store something per prefix? Would that be the running sum?” This shows you're engaging, and the interviewer will clarify. Pretending to understand wastes the hint.</p>`,
 f:[["You understand the hint, but you think that it's wrong. What do you do?",R`I test it on a small example, out loud: "Let me try that with [3, −1, 2]." Usually I then see what I've missed, because the interviewer knows this problem well. If the example really breaks the idea, we both see it, and I don't have to argue. What I don't do: nod, and quietly go on with my own plan.`]]}],
fx:{0:[["You said: if time is getting short. When is that, in a round of 45 minutes?",R`After about 25 minutes. Writing the brute force takes around ten minutes, testing it five, and the last five often belong to your own questions. So that's the latest moment to begin. I say it out loud: "I'll write the simple version now, and make it faster if there's time." Then the interviewer knows that it's a decision, and not the best I can think of.`]],1:[["Often the task is a story about fruit or lifts, without any of these words. How do you find the signal then?",R`I take the story away and say in one sentence what is really asked. "Two baskets, each for one kind of fruit: from how many trees in a row can you pick?" becomes "the longest stretch with at most two different values". Now the signal is there: the longest stretch in one piece, so a sliding window. I say my sentence out loud, so that the interviewer can correct me.`]]}});

MORE({id:"method.testing",
deep:`<p><b>A dry run done properly:</b> write a small table of the variables, step through each line with a concrete input, and update the table. Don't run the code “in your head” at the level of intent; run it at the level of what the code literally does. Most interview bugs are off-by-one errors, an unhandled empty input, or a variable updated in the wrong order, and all three show up in a literal trace.</p>`,
ex:[{t:"Tracing a binary search to find an off-by-one",
code:`def search(a, target):
    lo, hi = 0, len(a) - 1
    while lo <= hi:                 # '<' here would miss the last remaining element
        mid = (lo + hi) // 2
        if a[mid] == target:
            return mid
        if a[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1

# Trace a=[1,3,5], target=5:
# lo=0 hi=2 mid=1 a[1]=3<5 -> lo=2
# lo=2 hi=2 mid=2 a[2]=5 -> found. With 'lo < hi' the loop would have stopped first.
for t in [1, 3, 5, 0, 6]:
    print(t, search([1, 3, 5], t))
print(search([], 1))`,run:true}],
q:[{q:"What's the difference between testing your code and proving it correct?",a:`<p>Tests check specific inputs; a proof (or a convincing argument) covers all inputs. In interviews, combine both: state the invariant that makes the algorithm work (“everything left of <code>lo</code> is smaller than the target”), then trace two or three chosen inputs, including edge cases.</p>`,
 f:[["What is a loop invariant?","A statement that is true before the loop, stays true after each iteration, and, together with the exit condition, implies the result. It's the standard way to argue a loop is correct."]]}],
fx:{0:[["The input that fails has 1,000 numbers. How do you make it small, if you can't see which ones matter?","Cut it in half and run both halves. If one of them still fails, go on with that one: after about ten cuts, only one or two numbers are left. If neither half fails alone, the bug needs something from both. Then take out smaller pieces, such as a quarter or a tenth, and keep each cut after which it still fails."]],1:[["You only have time for two of these cases. Which ones do you take?","First <code>[-3]</code>: it's all negative and a single element in one, so it catches a wrong start value. Then a mix such as <code>[2, -5, 4, -1, 3, -2]</code>, whose best part, 4 − 1 + 3 = 6, lies in the middle. It fails if the code never drops the bad start, starts again at every negative number, or returns the last sum instead of the best."]]}});

CON({id:"method.edgecases",d:"method",lv:1,after:"method.testing",n:"Edge cases: a checklist for every input type",
eli5:`Before a bridge opens, engineers test it with no cars, one car, a traffic jam and a hurricane. Edge cases are the empty, tiny, huge and weird inputs that break code which works on “normal” examples.`,
body:`<p>Most failed test cases in coding rounds come from a handful of predictable inputs. Run this checklist after coding, out loud, and handle each case explicitly or say why it can't happen.</p>
<ul><li><b>Numbers:</b> zero, negative, very large (overflow in other languages; Python ints don't overflow), duplicates, all equal.</li>
<li><b>Arrays / strings:</b> empty, one element, two elements, already sorted, reverse sorted, all the same, the answer at the very first or very last position.</li>
<li><b>Strings:</b> spaces, punctuation, upper/lower case, Unicode, a single character repeated.</li>
<li><b>Linked lists:</b> empty (None), one node, two nodes, a cycle, operations on the head or tail.</li>
<li><b>Trees:</b> empty, a single node, a completely skewed tree (a “linked list”), duplicate values.</li>
<li><b>Graphs:</b> disconnected components, self-loops, cycles, a single node, no edges.</li>
<li><b>Intervals:</b> touching endpoints ([1,2] and [2,3]), one interval inside another, unsorted input.</li>
<li><b>Results:</b> no valid answer, several valid answers (which one to return?), ties.</li></ul>`,
keys:["Empty, one, two, all-same, sorted, reversed: try them every time.","Ask what to return when there is no answer.","Touching boundaries ([1,2] and [2,3]) are the classic interval bug.","Skewed trees make recursion depth O(n)."],
q:[{q:"List the edge cases for “merge two sorted linked lists”.",a:`<p>Either list empty (return the other), both empty (return None), lists of different lengths (append the remainder), equal values in both (decide which goes first; either is fine if stable isn't required), and one list entirely smaller than the other. A dummy head node removes the special case for choosing the first node.</p>`,
 f:[["Why does a dummy (sentinel) node simplify linked-list code?","It gives you a fixed node before the real head, so inserting at the front isn't a special case. Return dummy.next at the end."]]},
 {q:"Your solution recurses on a tree. What edge case could crash it in Python?",a:`<p>A skewed tree with tens of thousands of nodes makes the recursion depth equal to n, exceeding Python's default limit of about 1,000 frames (RecursionError). Mention it, and offer an iterative version with an explicit stack, or <code>sys.setrecursionlimit</code> for moderate depths.</p>`,
 f:[["Is raising the recursion limit always safe?","No. Very deep recursion can overflow the C stack and crash the interpreter. An explicit stack is the robust fix."]]},
 {q:"What edge cases matter for a function that parses an integer from a string?",a:`<p>Leading/trailing spaces, a leading + or −, a sign with no digits, non-digit characters after the number, an empty string, leading zeros, and values outside the allowed range (clamp or raise, as specified). Decide the behaviour for each, ideally by asking.</p>`,
 f:[["Should you use int() in an interview for this?","Ask. If the problem is about parsing, the interviewer wants the manual loop: result = result × 10 + digit, with explicit sign and range handling."]]}],
ex:[{t:"Edge-case tests as code",h:`<p>Writing quick asserts for the checklist is faster than tracing each one by hand, and shows discipline.</p>`,
code:`def max_subarray(a):
    if not a:
        raise ValueError("empty input")   # decide and state the behaviour
    best = cur = a[0]                     # not 0: all-negative arrays exist
    for x in a[1:]:
        cur = max(x, cur + x)
        best = max(best, cur)
    return best

assert max_subarray([5]) == 5                      # single element
assert max_subarray([-3, -1, -2]) == -1            # all negative
assert max_subarray([2, 2, 2]) == 6                # all equal
assert max_subarray([-2, 1, -3, 4, -1, 2, 1, -5, 4]) == 6
try:
    max_subarray([])
except ValueError as e:
    print("empty ->", e)
print("all edge cases pass")`,run:true}],
rel:{c:["method.testing","method.framework"]}});

MORE({id:"method.process",
deep:`<p><b>A typical loop</b> for software engineers: recruiter call → online assessment or technical phone screen (one or two coding problems, 45–60 min) → onsite or virtual loop of 4–6 interviews: 2–3 coding, 1 system design (mid-level and above), sometimes low-level/object-oriented design, and 1–2 behavioural. Some companies add a domain round (frontend, ML, mobile), a take-home project, or a “bar raiser” from another team. A hiring committee or debrief then decides, and levelling happens alongside.</p>
<p><b>Formats you may meet:</b> shared online editor with no autocomplete; your own IDE; whiteboard; pair-programming on a real codebase; debugging an existing program; a practical "build a small feature" task; AI-assisted rounds where you're allowed to use an assistant and are judged on how you direct and verify it.</p>`,
ex:[{t:"Questions to ask the recruiter (a template)",h:`<ul><li>How many rounds, and what is each one (coding, design, behavioural, domain)?</li>
<li>Which language may I use? Will I run code, or is it a plain editor?</li>
<li>For coding: LeetCode-style or practical? For design: high-level systems or object-oriented design?</li>
<li>Which level am I being considered for?</li>
<li>Is there anything specific the team cares about?</li>
<li>What's the timeline, and when will I hear back after each stage?</li></ul>`}],
q:[{q:"How do you prepare differently for a practical coding round than for an algorithm round?",a:`<p>Practical rounds (build a small API, parse a log file, extend an existing class) reward clean structure, tests, error handling and reading unfamiliar code fast. Practise by building small programs end to end in Python: reading files, handling bad input, writing a few unit tests, and naming things well. Algorithm rounds reward pattern recognition and complexity analysis.</p>`,
 f:[["What do interviewers watch for when you work in an existing codebase?","Whether you read before you write, follow the existing conventions, run the tests, make small safe changes, and explain trade-offs."]]}],
fx:{1:[["Your code passes 8 of 10 hidden tests, and you have ten minutes left. What do you do?","First I keep a copy of this version, so that I can't end up with less. Then I read what the site says about the other two. A wrong answer often comes from an edge case, such as an empty list or equal values. A time limit usually means that the whole approach is too slow. So I begin with the wrong answer: for that, ten minutes can be enough."]]}});

MORE({id:"method.rubric",
deep:`<p>Most companies score coding interviews on five things, each on a scale like Strong No → Strong Yes:</p>
<ul><li><b>Problem solving:</b> did you understand the problem, find an approach, and improve it?</li>
<li><b>Coding:</b> correct, readable, idiomatic code with sensible names and structure.</li>
<li><b>Verification:</b> did you test, find and fix your own bugs?</li>
<li><b>Communication:</b> could the interviewer follow your reasoning; did you take hints well?</li>
<li><b>Complexity analysis:</b> correct time and space, with reasons.</li></ul>
<p>A working but silent, untested solution can score lower than a slightly incomplete one with excellent reasoning and testing.</p>`,
ex:[{t:"Same solution, two scores",h:`<p><b>Candidate A</b> codes the optimal solution silently in 15 minutes, says "done", and an edge case fails when the interviewer checks it. <b>Candidate B</b> explains brute force then the optimisation, codes for 20 minutes while narrating, traces an example, catches the same edge case and fixes it. B usually scores higher on communication and verification, and equal on problem solving.</p>`}],
q:[{q:"How do interviewers evaluate the quality of your code beyond correctness?",a:`<p>Readable names, small functions with one job, no repeated logic, clear handling of edge cases, idiomatic Python (enumerate, comprehensions, collections), and no needless cleverness. They ask themselves: would I approve this in a code review?</p>`,
 f:[["Should you write helper functions in a 45-minute interview?","Yes, when they make the main logic clearer, for example is_valid(r, c) in a grid problem. You can even leave a helper's body until the end and say so."]]}],
fx:{0:[["Which of the five do you lose first when the time gets short?","Testing and the cost, because most people leave both for the end. So I say the cost together with the plan, before I write any code, and I keep the last five minutes for one small example. If the time still runs out, I name the two inputs that I'd test, and what I expect. Then at least these two boxes aren't empty."]],1:[["The interviewer says that your code is O(n²), but you're sure it's O(n). What do you say?",R`That I get O(n), and I show how I count: "Each name goes into the set once and is looked up once. That's about 2n steps. Have I missed something?" If I'm right, the interviewer can follow it. If I'm wrong, I often notice it while I'm counting. So disagreeing is fine, if there's a reason. What sounds defensive is "No, it's O(n)" and nothing else.`]]}});

MORE({id:"method.learn",
deep:`<p><b>What research on learning says works:</b> retrieval practice (testing yourself instead of re-reading), spacing (reviewing after increasing gaps), interleaving (mixing problem types so you must recognise the pattern), and explaining in your own words (the Feynman technique). Watching solutions feels productive but builds recognition, not recall.</p>
<p><b>A loop for each problem:</b> attempt for 20–30 minutes → if stuck, read only a hint → if still stuck, study the solution until you can explain why it works → close it and code it from scratch → write a one-line note of the key idea → re-solve after 2 days, 1 week and 1 month.</p>`,
ex:[{t:"A one-line note per problem",h:`<p>Keep a log with the pattern and the insight, not the code:</p>
<ul><li><b>Two Sum</b>: hash map of value → index; check before inserting.</li>
<li><b>Longest substring without repeats</b>: variable window; shrink while a char count exceeds 1.</li>
<li><b>Course schedule</b>: cycle detection = topological sort; if fewer than n nodes are processed, there's a cycle.</li></ul>
<p>Re-reading the log before an interview is a fast way to refresh dozens of patterns.</p>`}],
q:[{q:"Should you solve many problems quickly or a few problems deeply?",a:`<p>Depth first, then breadth. Solving 150 well-chosen problems so you can re-derive each one beats skimming 500. After a problem, ask: what is the pattern, what's the variant, how would a follow-up change it? Re-solving old problems from memory is more valuable than starting new ones once you have the core patterns.</p>`,
 f:[["How do you know a pattern is learned?","You can solve a new problem in that pattern within the time limit without hints, and explain why the technique works."]]},
 {q:"How do you stop forgetting problems you solved a month ago?",a:`<p>Spaced repetition: re-solve each problem after about 2 days, 1 week and 1 month, moving it to a longer interval each time you solve it cleanly and back to a short one if you struggle. The tracker and drills in this course do this scheduling for you.</p>`,
 f:[["Is re-reading your old solution enough?","No. Re-reading creates familiarity, which feels like knowing. Writing it again from a blank editor tests whether you can actually produce it."]]}],
fx:{0:[["Why does dynamic programming come last in your order?","Because it's made of two things that come earlier. From trees, you know recursion: the answer for n is built from the answers for smaller inputs. From hashing, you know how to keep an answer and look it up again. If both are new at the same moment, you can only learn one finished solution by heart, and that doesn't help with the next problem."]]}});

MORE({id:"method.recognise",
deep:`<p><b>Signals in the problem statement:</b></p>
<ul><li>“sorted”, “find a pair/triplet” → two pointers or binary search.</li>
<li>“contiguous subarray/substring”, “longest/shortest with a property” → sliding window (or prefix sums if negatives).</li>
<li>“subarray sum equals k” with negatives → prefix sums + hash map.</li>
<li>“next greater/smaller element” → monotonic stack.</li>
<li>“top k”, “k-th largest”, “merge k sorted” → heap.</li>
<li>“all combinations/permutations/subsets”, n ≤ 20 → backtracking.</li>
<li>“minimum steps”, “shortest path in an unweighted grid” → BFS.</li>
<li>“number of ways”, “min/max cost”, overlapping choices → DP.</li>
<li>“minimise the maximum” / “smallest x such that feasible” → binary search on the answer.</li>
<li>“dependencies”, “order of tasks” → topological sort.</li>
<li>“connected groups”, “merge sets” → union-find or DFS.</li>
<li>“prefix”, “autocomplete”, many word lookups → trie.</li></ul>`,
ex:[{t:"Recognising binary search on the answer",h:`<p><b>Problem:</b> Koko eats bananas: piles <code>[3,6,7,11]</code>, 8 hours. What is the minimum eating speed k so she finishes in time?</p>
<p><b>Signal:</b> “minimum k such that a condition holds”, and if speed k works, any faster speed works too (monotonic). So binary search over k from 1 to max(pile), checking feasibility in O(n).</p>`,
code:`import math

def min_speed(piles, h):
    def hours(k):
        return sum(math.ceil(p / k) for p in piles)
    lo, hi = 1, max(piles)
    while lo < hi:
        mid = (lo + hi) // 2
        if hours(mid) <= h:     # feasible: try slower
            hi = mid
        else:
            lo = mid + 1
    return lo

print(min_speed([3, 6, 7, 11], 8))          # 4
print(min_speed([30, 11, 23, 4, 20], 5))    # 30`,run:true}],
q:[{q:"A problem asks for the minimum number of operations to transform one state into another. What patterns come to mind?",a:`<p>If each operation has the same cost and states can be enumerated, <b>BFS</b> over states gives the minimum steps (word ladder, open the lock). If operations have different costs, <b>Dijkstra</b>. If the transformation is on strings with insert/delete/replace, it's <b>edit-distance DP</b>. If there's a greedy property that can be proved, greedy.</p>`,
 f:[["Why does BFS give the minimum number of steps?","It explores states in order of distance from the start, so the first time it reaches the target is along a shortest path."]]}]});



CON({id:"method.mock",d:"method",lv:1,after:"method.rubric",n:"Mock interviews: rehearsing under real conditions",
eli5:`A fire drill isn't a real fire, but practising it means nobody panics when the alarm rings. A mock interview is a drill for the real interview: same clock, same pressure, someone watching.`,
body:`<p>Solving problems alone and solving them while being watched, timed and asked questions are different skills. Mock interviews train the second one: talking while thinking, managing time, recovering from mistakes, and taking hints.</p>
<p><b>How to run one:</b></p>
<ol><li>Pick a problem you haven't seen, at the right difficulty (mostly medium).</li>
<li>Set a 45-minute timer. Use a plain editor without autocomplete if the real interview will.</li>
<li>Have a partner play interviewer (a friend, a peer platform, or the AI interviewer in this course). They give hints only when you're stuck, and ask follow-ups at the end.</li>
<li>Afterwards, score yourself on the rubric areas (problem solving, coding, verification, communication, complexity) and write down one thing to fix next time.</li></ol>
<p>For system design and behavioural rounds the same idea applies: speak your design or story out loud to someone, on a timer, and get feedback.</p>`,
keys:["Practise being watched, not only solving.","45 minutes, real conditions, then a written debrief.","Record yourself to hear filler words and long silences.","Do several mocks in the final weeks before interviews."],
q:[{q:"What should you look for when reviewing a mock interview recording?",a:R`<p>I look for the moments that cost points, one area of the rubric at a time:</p>
<ul><li><b>Problem solving:</b> did I start to code before we agreed on an approach?</li>
<li><b>Coding:</b> are there unclear names, or one long function?</li>
<li><b>Verification:</b> did I say "done" without going through an example?</li>
<li><b>Communication:</b> are there long silences? Did I defend myself when I got a hint?</li>
<li><b>Complexity:</b> did I forget to say what my solution costs?</li></ul>
<p>I also write down where the minutes went, and on the next day I solve the problem once more, cleanly. Then I choose the <b>one</b> thing that cost me the most, practise exactly that, and check it in the next mock.</p>`,f:[["How do you fix 'running out of time'?","Time-box the phases: about 5 minutes clarifying and examples, 5–10 on approach, 15–20 coding, 5 testing, 5 for questions. Check the clock at each phase change."]]},
 {q:"How do you play the interviewer well in a peer mock?",a:`<p>Read the problem and its solution beforehand. Stay mostly quiet, answer clarifying questions, give graduated hints only after the candidate has been stuck for a few minutes, ask for complexity and tests, add a follow-up at the end, and give specific feedback against the rubric.</p>`,
 f:[["Why is interviewing others useful for your own preparation?","You see from the other side which behaviours make a candidate easy or hard to evaluate, which changes how you present yourself."]]},
 {q:"How many mock interviews are enough?",a:`<p>There's no fixed number, but many people find their nervousness drops noticeably after five to ten mocks. Keep going until you consistently finish medium problems in time while explaining clearly, and your debriefs stop finding the same issue.</p>`,
 f:[["Should you repeat a mock with the same problem?","Rarely, because it tests memory. Instead pick new problems from the same pattern."]]}],
ex:[{t:"A mock interview debrief template",h:`<table><tr><th>Axis</th><th>Score 1–4</th><th>Evidence</th></tr>
<tr><td>Problem solving</td><td>3</td><td>Found the hash-map idea after one hint.</td></tr>
<tr><td>Coding</td><td>3</td><td>Clean, but one 30-line function.</td></tr>
<tr><td>Verification</td><td>2</td><td>Didn't trace; interviewer found the empty-input bug.</td></tr>
<tr><td>Communication</td><td>4</td><td>Clear narration; asked good clarifying questions.</td></tr>
<tr><td>Complexity</td><td>3</td><td>Said O(n) time and why, but forgot the memory for the map.</td></tr></table>
<p><b>One fix for next time:</b> always trace one example and the empty input before saying "done".</p>`}],
rel:{c:["method.rubric","method.thinkaloud","method.learn"]}});
}
