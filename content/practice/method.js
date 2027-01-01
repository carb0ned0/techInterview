// Practice for the interview method lessons (method.*).

P({id:"me1",tp:"warm",c:"method.testing",t:"Find the failing input",d:"E",pr:1,p:`<code>buggy_max(nums)</code> is supposed to return the largest number but starts its search at 0. Return a list of inputs from <code>candidates</code> where it gives the wrong answer, keeping their order. (This is what a good dry run does: try inputs until one breaks the code.)`,
sig:"failing(candidates)",
setup:R`def buggy_max(nums):
    best = 0
    for x in nums:
        if x > best:
            best = x
    return best`,
T:[["failing([[1, 2], [-3, -1], [5]])","[[-3, -1]]"],["failing([[0], [-1], [2, -5]])","[[-1]]"],["failing([])","[]"],["failing([[-2, 3], [-7]])","[[-7]]"]],
h:[`For each candidate, compare buggy_max(c) with max(c).`],
sol:R`def failing(candidates):
    return [c for c in candidates if buggy_max(c) != max(c)]`,why:`All-negative input is the classic edge case for running-maximum code. Always try negatives, zero, one element and empty.`,
w:["","Compare the buggy function with a trusted one (max) on each input; keep the inputs where they disagree.",["Return [c for c in candidates if buggy_max(c) != max(c)]."],"This only breaks when every number is negative."]});
P({id:"me2",tp:"warm",c:"method.edgecases",t:"Edge-case checklist for a list",d:"E",pr:1,p:`Return the edge-case labels that apply to a list of ints, in this order: "empty", "single", "all-same", "has-negative", "has-zero", "sorted", "has-duplicates". (An empty list is only "empty". A single item is also "sorted", but not "all-same".)`,
sig:"edge_labels(nums)",
T:[["edge_labels([])","['empty']"],["edge_labels([5])","['single', 'sorted']"],["edge_labels([2, 2])","['all-same', 'sorted', 'has-duplicates']"],["edge_labels([-1, 0, 3])","['has-negative', 'has-zero', 'sorted']"],["edge_labels([3, 1, 3])","['has-duplicates']"]],
h:[`Check each property in the listed order and append its label.`,`"sorted" means non-decreasing: <code>nums == sorted(nums)</code>.`],
sol:R`def edge_labels(nums):
    if not nums:
        return ["empty"]
    out = []
    if len(nums) == 1:
        out.append("single")
    elif len(set(nums)) == 1:
        out.append("all-same")
    if any(x < 0 for x in nums):
        out.append("has-negative")
    if 0 in nums:
        out.append("has-zero")
    if nums == sorted(nums):
        out.append("sorted")
    if len(set(nums)) < len(nums):
        out.append("has-duplicates")
    return out`,why:`These labels are the checklist to run through before you say "done" in an interview.`,
w:["","Run through the checklist in order and record each property that holds.",["Empty → return ['empty'].","single (length 1) or all-same (one distinct value, length > 1).","has-negative, has-zero, sorted (nums == sorted(nums)), has-duplicates."],"A single element isn't 'all-same' here, but it is 'sorted'."]});
PRAC("method.framework", {x:[
["Apply the framework to a new problem", "Problem: \"Given a list of daily temperatures, return for each day how many days you'd wait for a warmer one (0 if never).\" Write down, in order: two clarifying questions, one example with its answer, the brute-force idea with its Big-O, a better idea, and three test cases including edge cases.", "Clarify: can temperatures repeat? Is an empty list possible? Example: [73, 74, 75, 71, 69, 72, 76, 73] → [1, 1, 4, 2, 1, 1, 0, 0]. Brute force: for each day scan forward for a warmer one, O(n²). Better: a stack of indexes with decreasing temperatures; when a warmer day arrives, pop and record the gap: O(n). Tests: the example; [] → []; [30, 30] → [0, 0] (equal isn't warmer); strictly falling [5, 4, 3] → [0, 0, 0]."],
]});
PRAC("method.thinkaloud", {x:[
["Record yourself", "Pick an Easy problem you haven't solved (for example \"valid anagram\"). Set a 15-minute timer, solve it while speaking out loud, and record audio. Listen back and count: (a) silences longer than 20 seconds, (b) times you stated a plan before coding, (c) whether you said the complexity. Write two things to improve.", "There's no single right answer; a strong recording has: a restatement and a clarifying question in the first minute, a brute force mentioned, a plan before each code block, no silences over ~20 seconds (or announced ones), a trace of an example at the end, and the complexity stated. Typical improvements: \"state the plan before typing\" and \"test before saying done\"."],
]});
PRAC("method.recognise", {x:[
["Pattern sorting drill", "For each problem name, write the pattern you'd try first and the one phrase that told you: (1) Longest substring without repeating characters, (2) Merge k sorted lists, (3) Course schedule, (4) Coin change, (5) Container with most water, (6) Word search, (7) Find median from data stream, (8) Daily temperatures.", "(1) Sliding window: \"longest substring\". (2) Heap: merging k sorted sources. (3) Topological sort: prerequisites/dependencies. (4) DP: minimum number of coins (choices, overlapping subproblems). (5) Two pointers: pair from both ends. (6) Backtracking/DFS on a grid: build a path letter by letter. (7) Two heaps: running median. (8) Monotonic stack: \"next warmer day\"."],
]});
PRAC("method.mock", {x:[
["Run a full mock", "Use the Mock interview page (or a friend) for a 45-minute session: 5 min intro, 35 min one Medium problem, 5 min your questions. Afterwards, score yourself 1–4 on problem solving, coding, testing and communication, and write the single biggest thing to fix.", "A good self-review is specific, for example: \"Problem solving 3: found the heap approach after the brute force. Coding 3: a bug in the comparator. Testing 2: didn't trace until prompted. Communication 3: went quiet while debugging. Fix next time: trace one example before saying done.\""],
]});
