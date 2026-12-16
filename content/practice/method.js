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
P({id:"me2",tp:"warm",c:"method.edgecases",t:"Edge-case checklist for a list",d:"E",pr:1,p:`Return the edge-case labels that apply to a list of ints, in this order: "empty", "single", "all-same", "has-negative", "has-zero", "sorted", "has-duplicates". (An empty list is only "empty". A single item is also "sorted".)`,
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
PRAC("method.framework", {q:[
["You're given \"find the two numbers that add up to a target\". Walk through the six steps out loud in 6–8 sentences.", "1) Understand: repeat it, ask whether the list is sorted, if there's always one answer, if I return indexes. 2) Examples: [2, 7, 11], target 9 → [0, 1]; plus an edge case. 3) Brute force: check every pair, O(n²). 4) Optimise: for each number I need target − x; a dict of seen values gives O(n). 5) Code it cleanly. 6) Test by tracing the example and an edge case, then state O(n) time and space."],
["Why should you say the brute force before the optimal solution, even if you already know the trick?", "It shows you can always produce a working answer, gives a baseline to compare against, and starts the conversation about what's slow. Interviewers score problem-solving, not just the final code. Mention it briefly, then improve it."],
["What questions would you ask before coding \"merge overlapping intervals\"?", "Are intervals sorted? Do touching intervals like [1,2] and [2,3] count as overlapping? Can the list be empty? Are starts always ≤ ends? Should I modify the input or return a new list? How large can n be?"],
["You finished coding with 5 minutes left. What do you do?", "Test: trace one normal example line by line, then edge cases (empty, one element, duplicates, negatives). Fix bugs you find. State time and space complexity. Mention possible improvements or follow-ups. Don't sit silently."],
["The interviewer gives a hint you don't understand. What do you say?", "Paraphrase what you think they mean and ask: \"Do you mean I should keep track of what I've already seen?\" Clarifying is a strength. Then try the hint on the example out loud."],
], x:[
["Apply the framework to a new problem", "Problem: \"Given a list of daily temperatures, return for each day how many days you'd wait for a warmer one (0 if never).\" Write down, in order: two clarifying questions, one example with its answer, the brute-force idea with its Big-O, a better idea, and three test cases including edge cases.", "Clarify: can temperatures repeat? Is an empty list possible? Example: [73, 74, 75, 71, 69, 72, 76, 73] → [1, 1, 4, 2, 1, 1, 0, 0]. Brute force: for each day scan forward for a warmer one, O(n²). Better: a stack of indexes with decreasing temperatures; when a warmer day arrives, pop and record the gap: O(n). Tests: the example; [] → []; [30, 30] → [0, 0] (equal isn't warmer); strictly falling [5, 4, 3] → [0, 0, 0]."],
]});
PRAC("method.thinkaloud", {q:[
["Give three sentences you could say in the first minute after reading a problem.", "\"Let me restate it: given X, I need to return Y.\" \"A couple of questions: can the input be empty, and are values unique?\" \"Let me try a small example by hand first to make sure I understand.\""],
["You go silent for two minutes while thinking. Why is that a problem and what's the fix?", "The interviewer can't score reasoning they can't hear, and can't give hints. Narrate even partial thoughts: \"I'm thinking about whether sorting helps... that would cost n log n... a hash map might be better because...\". Short pauses are fine; announce them: \"Let me think for 30 seconds.\""],
["How do you talk while coding without slowing down too much?", "Say the plan before each block (\"now I'll loop and update the best so far\"), not every keystroke. Explain non-obvious lines and edge cases as you handle them. Save details for the trace at the end."],
["You realise your approach is wrong halfway through coding. What do you say?", "Say it directly: \"I just realised this fails when there are duplicates, because... Let me adjust: instead of X I'll do Y.\" Catching your own bug is a positive signal; hiding it isn't."],
["How should you explain your solution's complexity?", "Tie it to the code: \"One pass over n elements with O(1) dict operations each, so O(n) time; the dict can hold up to n entries, so O(n) space.\" Mention the input variables (n, m, k) and the worst case."],
], x:[
["Record yourself", "Pick an Easy problem you haven't solved (for example \"valid anagram\"). Set a 15-minute timer, solve it while speaking out loud, and record audio. Listen back and count: (a) silences longer than 20 seconds, (b) times you stated a plan before coding, (c) whether you said the complexity. Write two things to improve.", "There's no single right answer; a strong recording has: a restatement and a clarifying question in the first minute, a brute force mentioned, a plan before each code block, no silences over ~20 seconds (or announced ones), a trace of an example at the end, and the complexity stated. Typical improvements: \"state the plan before typing\" and \"test before saying done\"."],
]});
PRAC("method.bigo", {q:[
["What's the Big-O of: a loop over n with a nested loop over n; a loop that halves n each step; sorting then one pass?", "O(n²); O(log n); O(n log n) + O(n) = O(n log n): keep the dominant term."],
["Your function loops over a list and calls <code>x in other_list</code> inside. What's the complexity and how do you fix it?", "O(n × m) because <code>in</code> on a list scans it. Convert other_list to a set once (O(m)), then each check is O(1): O(n + m) total."],
["n can be up to 10⁵. Which complexities are acceptable for a 1–2 second limit?", "Roughly 10⁸ simple operations per second in C++, fewer (~10⁷) in Python. O(n log n) ≈ 1.7×10⁶ is fine; O(n²) = 10¹⁰ is far too slow. For 10⁵, aim for O(n) or O(n log n)."],
["What's the space complexity of a recursive DFS on a tree of height h?", "O(h) for the call stack: O(log n) for a balanced tree, O(n) for a skewed one (like a linked list). Interviewers often forget the stack counts; mention it."],
["Explain amortised O(1) using Python's list.append.", "Usually append just writes to spare capacity: O(1). Occasionally the list is full and must copy everything to a bigger block: O(n). Because the capacity grows geometrically, those copies are rare, and the average cost over many appends is O(1)."],
]});
PRAC("method.stuck", {q:[
["List five things to try when you have no idea how to start.", "1) Work a small example by hand and watch what you do. 2) Write the brute force. 3) Ask which data structure would make the slow step fast (hash map, heap, sorted order). 4) Match the problem's words to patterns (\"contiguous\" → window, \"top k\" → heap). 5) Solve a simpler version (smaller input, fewer constraints)."],
["How do you ask for a hint without looking helpless?", "Show where you are: \"I have an O(n²) approach that compares every pair. I think the bottleneck is finding the matching element; is there a structure you'd want me to consider?\" That shows progress and asks a precise question."],
["Your code fails a test case and you can't see why. What's your process?", "Re-read the problem for a missed requirement, trace the failing input step by step writing variable values, check boundaries (off-by-one, empty input), then add prints at the first point where the state looks wrong."],
["Why does solving a simpler version of the problem help?", "It isolates the core difficulty. If you can solve \"longest substring with at most 1 distinct character\", the window idea often extends to \"at most k\". Many hard problems are an easy problem plus one twist."],
["You've been stuck for 30 minutes in practice. What should you do?", "Stop and read the solution or a hint, understand it fully, then close it and code it from memory. Add the problem to a review list and redo it in a few days. Staying stuck for hours teaches less than learning the pattern."],
]});
PRAC("method.testing", {q:[
["What's the difference between \"testing\" in an interview and in a real codebase?", "In an interview you dry-run by hand: trace an example and edge cases through your code to find bugs before saying you're done. In a codebase you write automated tests that run on every change. Both aim to catch bugs early, and both need edge cases."],
["Pick test cases for a function that returns the second-largest distinct number in a list.", "Normal: [3, 1, 4, 2] → 3. Duplicates of the max: [5, 5, 3] → 3. All equal: [2, 2] → None (or an error, ask). One element → None. Negatives: [-1, -5] → -5. Large input for performance."],
["How do you trace code by hand efficiently?", "Make a small table with a column per variable and a row per loop iteration. Write the values as you step through each line. It's slow for big inputs, so use a 3–5 element example that exercises the interesting branches."],
["What's an off-by-one error? Give two places it hides.", "Being wrong by exactly one: <code>range(n)</code> vs <code>range(n + 1)</code>, <code>&lt;</code> vs <code>&lt;=</code> in binary search, slicing <code>s[i:j]</code> (excludes j), or the last window in a sliding-window loop."],
["The interviewer says \"looks good\" but you haven't tested. What do you do?", "Still trace at least one example quickly; \"looks good\" isn't \"correct\", and finding your own bug scores well. Then mention the edge cases you've considered."],
]});
PRAC("method.process", {q:[
["Describe the typical stages of a software engineering interview process.", "Recruiter screen (background, logistics), an online assessment or technical phone screen (one or two coding problems), then an on-site/virtual loop of 4–6 rounds: coding, system design (for mid-level and up), low-level design, and behavioural. Then a hiring decision, team matching and the offer."],
["How should you prepare differently for an online assessment vs a live coding round?", "OA: speed and correctness against hidden tests, so practise timed problems and edge cases; nobody judges communication. Live round: communication matters as much as code: practise thinking out loud, clarifying and testing in front of someone."],
["What's usually evaluated in a system design round at mid-level?", "Gathering requirements, estimating scale, a sensible high-level design (APIs, data model, components), reasoning about bottlenecks and trade-offs, and diving deep on one or two parts. Breadth plus justified decisions, not a perfect architecture."],
["What should you do the day before an on-site loop?", "Light review only (your notes, a couple of easy problems), prepare your stories, check logistics (links, setup, ID), sleep well. Cramming new topics the night before raises anxiety more than it raises skill."],
["You think one round went badly. Should you give up on the rest of the loop?", "No. Rounds are scored independently and one weak round doesn't always sink an offer. Reset, treat the next interviewer as a fresh start, and keep your energy up."],
]});
PRAC("method.rubric", {q:[
["Name the four areas most coding interview rubrics score.", "Problem solving (understanding, approach, optimisation), coding (clean, correct, idiomatic), verification (testing, catching bugs), and communication (explaining, collaborating, taking hints)."],
["Two candidates reach the same optimal solution. Why might one score higher?", "They clarified requirements, explained trade-offs, wrote readable code with good names, tested edge cases without being prompted, and handled hints smoothly. The other may have coded silently and needed help to find bugs."],
["What signals \"strong hire\" vs \"lean hire\" on the coding dimension?", "Strong: correct, clean code written fluently, good structure and names, few bugs, self-corrected. Lean: works but messy, needed hints for bugs, or slow with the language. Fluency in your chosen language matters."],
["Is it ever OK not to reach the optimal solution?", "Yes. A well-communicated, correct brute force with a clear discussion of how to optimise can still pass, especially for harder problems. A silent, buggy attempt at the optimal solution usually scores worse."],
["How do behavioural rounds get scored?", "Against company values or competencies (ownership, collaboration, dealing with ambiguity). Interviewers look for specific situations, your own actions (\"I\", not \"we\"), measurable results, and reflection on what you learned."],
]});
PRAC("method.learn", {q:[
["Why does re-reading solutions feel productive but often doesn't work?", "Recognising a solution is much easier than producing it. Real learning comes from retrieval: closing the solution and writing it from memory, then revisiting it days later (spaced repetition)."],
["Design a weekly practice routine for someone with 6 hours a week.", "Example: 4 sessions × 75 min of problems (one pattern per week: 2 new problems + 1 review each session), 1 session for a timed mock or system design, short daily flashcard reviews. Log every problem with the pattern and the mistake you made."],
["What should you write down after solving a problem?", "The pattern, the key insight in one sentence, the mistake or trap you hit, the complexity, and a date to retry it. That log becomes your revision sheet."],
["Should you solve 500 problems or 150 problems well?", "150 problems covering the core patterns, each understood well and re-solved after a gap, beats 500 rushed ones. Interviews test pattern recognition and clean execution, not having seen the exact problem."],
["What is spaced repetition and how does this course use it?", "Reviewing material at growing intervals just before you'd forget it. The question drill schedules each question based on your rating: hard ones come back soon, easy ones much later."],
]});
PRAC("method.recognise", {q:[
["Which technique do these phrases suggest: \"contiguous subarray\", \"sorted array\", \"top k\", \"all combinations\", \"shortest path in a grid\", \"number of ways\"?", "Sliding window or prefix sums; binary search or two pointers; heap (or quickselect); backtracking; BFS; dynamic programming."],
["A problem asks for the minimum time for something to spread through a grid. What pattern and why?", "Multi-source BFS: the spread happens in rounds from all sources at once, and BFS processes nodes level by level, so the number of levels is the time."],
["\"Find the k-th smallest\" appears. List three possible approaches with costs.", "Sort: O(n log n). Heap of size k: O(n log k). Quickselect: O(n) average. Binary search on the answer if the data is a sorted matrix or the values have a range."],
["When should you suspect dynamic programming?", "When the problem asks for a count, minimum/maximum or yes/no over choices, and the brute force has overlapping subproblems (the same smaller question asked many times): \"number of ways\", \"minimum cost\", \"can you reach\"."],
["The input size is n ≤ 20. What does that hint?", "Exponential solutions are acceptable: backtracking over subsets (2²⁰ ≈ 1 million) or bitmask DP. With n ≤ 10⁵ you'd need O(n log n) or better."],
], x:[
["Pattern sorting drill", "For each problem name, write the pattern you'd try first and the one phrase that told you: (1) Longest substring without repeating characters, (2) Merge k sorted lists, (3) Course schedule, (4) Coin change, (5) Container with most water, (6) Word search, (7) Find median from data stream, (8) Daily temperatures.", "(1) Sliding window: \"longest substring\". (2) Heap: merging k sorted sources. (3) Topological sort: prerequisites/dependencies. (4) DP: minimum number of coins (choices, overlapping subproblems). (5) Two pointers: pair from both ends. (6) Backtracking/DFS on a grid: build a path letter by letter. (7) Two heaps: running median. (8) Monotonic stack: \"next warmer day\"."],
]});
PRAC("method.edgecases", {q:[
["List the edge cases to check for a string input.", "Empty string, one character, all the same character, spaces or punctuation, upper vs lower case, Unicode or non-ASCII letters, very long strings, and leading/trailing whitespace."],
["What edge cases matter for a graph problem?", "No nodes or no edges, a single node, disconnected components, cycles (including self-loops), duplicate edges, and directed vs undirected assumptions."],
["Why are integer edge cases dangerous in some languages but less so in Python?", "In C++/Java, ints overflow at 2³¹ − 1, so sums or products can silently wrap around. Python ints grow without limit, but you should still mention overflow if the problem says 32-bit (like reverse integer) or if you'd port the code."],
["Give edge cases for \"merge intervals\".", "Empty list, one interval, intervals already disjoint, all overlapping into one, touching endpoints ([1, 2], [2, 3]), one interval inside another ([1, 10], [2, 3]), and unsorted input."],
["When do you mention edge cases in an interview: before coding or after?", "Both: ask about the important ones while clarifying (they may change the approach), handle them while coding, and trace a couple at the end."],
]});
PRAC("method.mock", {q:[
["What makes a mock interview useful rather than just practice?", "Realistic pressure: a timer, someone watching, thinking out loud, an unseen problem, and honest feedback afterwards on communication as well as code. Recording it helps you see habits you don't notice."],
["Where can you find mock interview partners?", "Friends or colleagues preparing too (take turns as interviewer), peer platforms that match strangers, mentors, or the AI coach in this course, which can play an interviewer and give feedback."],
["What should the interviewer in a mock pay attention to?", "Did they clarify? State a brute force? Communicate while coding? Write clean code? Test before saying done? Handle hints well? Manage time? They should take notes with timestamps for specific feedback."],
["How often should you do mocks before real interviews?", "Start once a week after you know the core patterns, then 2–3 a week in the final weeks. Always review the feedback and work on one habit at a time."],
["Why is being the interviewer in a mock also valuable?", "You see the problem from the scoring side: you notice how much clarifying, communication and testing matter, and you learn to explain hints, which improves your own explanations."],
], x:[
["Run a full mock", "Use the Mock interview page (or a friend) for a 45-minute session: 5 min intro, 35 min one Medium problem, 5 min your questions. Afterwards, score yourself 1–4 on problem solving, coding, testing and communication, and write the single biggest thing to fix.", "A good self-review is specific, for example: \"Problem solving 3: found the heap approach after the brute force. Coding 3: a bug in the comparator. Testing 2: didn't trace until prompted. Communication 3: went quiet while debugging. Fix next time: trace one example before saying done.\""],
]});
