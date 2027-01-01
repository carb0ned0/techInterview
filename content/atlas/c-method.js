// Domain: the interview method — how to think, talk and stay calm.
{
CON({id:"method.framework",d:"method",lv:0,pr:1,n:"The 6-step method for any coding problem",
eli5:`When you build LEGO, you don't grab random bricks. You look at the picture, sort the pieces, build one part, check it, then the next. Coding interviews are the same: six fixed steps, always in the same order, so your brain never has to wonder "what now?".`,
body:`<p>It's tempting to jump straight from the question to the perfect code, and that's how people get stuck. Follow a routine instead, <b>every single time</b>, even for easy problems, until it's automatic. Each step has something to <b>say out loud</b>, so you're never silent.</p>
<table><tr><th>Step</th><th>What you do</th><th>Time (45-min round)</th></tr>
<tr><td>1. Understand</td><td>Repeat the problem in your own words. Ask about input size, empty input, duplicates, negatives, sorted or not, what to return.</td><td>2–4 min</td></tr>
<tr><td>2. Examples</td><td>Write 2–3 small examples, including one edge case. Work one by hand.</td><td>2–3 min</td></tr>
<tr><td>3. Brute force</td><td>Say the simplest correct idea and its Big-O, even if it's slow.</td><td>2 min</td></tr>
<tr><td>4. Optimise</td><td>Find the waste in the brute force. Ask: “which pattern fits?” (hash map, two pointers, window, heap, BFS…). Agree the plan.</td><td>5–8 min</td></tr>
<tr><td>5. Code</td><td>Write comments for the steps first, then code under each. Narrate as you type.</td><td>10–15 min</td></tr>
<tr><td>6. Test</td><td>Dry-run your example line by line, then the edge cases. Fix bugs calmly. State final Big-O.</td><td>3–5 min</td></tr></table>
<p>Your hand-written examples from step 2 become your tests in step 6, so nothing is wasted.</p>`,
keys:["Never start coding before step 4 is agreed with the interviewer.","A working brute force beats an unfinished clever solution.","Comment-first coding: write the plan as comments, then fill in the code.","Every step has a sentence you can say: you are never silent."],
steps:[["1 · Understand: say it back",`<p>“So I'm given a list of integers and a target, and I return the indices of two numbers that add up to the target. Can the list be empty? Can I use the same element twice? Is there always exactly one answer?”</p><p>Clarifying questions are <b>scored</b>. They show you think before acting, and they often reveal the trick.</p>`],
["2 · Examples: work one by hand",`<p>“Let me try <code>[2, 7, 11, 15]</code>, target 9 → indices 0 and 1. And an edge case: <code>[3, 3]</code>, target 6 → 0 and 1, so duplicates matter.”</p>`],
["3 · Brute force: say it, with Big-O",`<p>“The simple way is to check every pair with two loops. That's O(n²) time and O(1) space. It works; can I improve it before coding?”</p>`],
["4 · Optimise: find the waste",`<p>“For each number I'm searching the whole list again for its partner. If I remember what I've seen in a dictionary, I can find the partner in O(1). That's O(n) time, O(n) space. Does that sound good?”</p><p>Wait for a nod. If the interviewer hints, take it and say thanks: using hints well is a skill they score.</p>`],
["5 · Code: comments first, then fill",`<pre><code class="py"># seen: value -> index
# for each number: if its partner is in seen, return both indices
# otherwise remember this number</code></pre><p>Then write real code under each comment, talking as you go.</p>`],
["6 · Test: be your own debugger",`<p>“Let me trace <code>[2, 7, 11, 15]</code>: i=0, x=2, partner 7 not in seen, store 2→0. i=1, x=7, partner 2 is in seen → return [0, 1]. ✓ Edge case <code>[3, 3]</code> works because I check before storing. Time O(n), space O(n).”</p>`]],
q:[{q:"Walk me through how you approach a coding problem you've never seen.",a:`<p>I follow the same steps every time: restate the problem and ask clarifying questions; work through small examples including an edge case; state a brute-force solution and its complexity; look for the waste and match it to a known pattern to optimise; agree the plan with you; write the code, comment-first, explaining as I go; then dry-run it on my examples, check edge cases, and state the final time and space complexity.</p>`,
 f:[["What if you can't think of an optimisation?","Say so and code the brute force cleanly: a correct O(n²) beats a broken O(n). Then look for repeated work (searching again → hash map; sorted input → two pointers or binary search; “best/top k” → heap) and ask the interviewer if they'd like me to keep optimising."],
    ["Why not just start coding to save time?","Coding the wrong idea costs far more time than five minutes of planning, and interviewers specifically score problem-solving and communication before code. Agreeing the plan first also means hints come early, when they're cheapest."]]},
 {q:"Why do interviewers care about the brute-force solution if it's too slow?",a:`<p>It proves you understand the problem and can produce something correct. It gives a baseline Big-O to improve on, and the optimisation usually comes from spotting what the brute force does twice. It also gives the interviewer a chance to steer you early.</p>`,
 f:[["Should you code the brute force first?","Usually no: state it and its complexity, then optimise before coding. Code it only if you're stuck or short on time. Always ask: “Should I code this first or try to optimise?”"],["How do you get from brute force to optimal?","Name the bottleneck (“the inner loop searches again”), then ask which data structure removes it: hash set/map for lookups, sorting plus two pointers, a heap for repeated min/max, prefix sums for range sums, a window for contiguous subarrays."]]},
 {q:"You have 45 minutes. How do you split your time?",a:`<p>Roughly: 5 minutes understanding and examples, about 10 minutes on the approach (the brute force first) and agreeing it, about 15 minutes coding, 5 minutes testing, and whatever's left for follow-ups and my questions. If I'm 20 minutes in with no plan, I code the brute force so there's a working solution.</p>`,
 f:[["What do you do when time is almost up and your code isn't finished?","Stop and explain the remaining steps clearly in words or comments, say what's left to handle and the final complexity. A clear plan with partial code scores better than silent rushed typing."]]}],
rel:{c:["method.thinkaloud","method.stuck","method.testing","method.bigo"],p:["h1","w4"]}});

CON({id:"method.thinkaloud",d:"method",lv:0,pr:1,n:"Thinking out loud: communicating in interviews",
eli5:`Imagine a friend watching you solve a maze through a window, but they can't hear you. They only see you standing still. If you say “I'll try the left path because the right one looks like a dead end”, they can cheer, warn or help. Talking out loud lets the interviewer help you, and lets them give you points for good thinking even before the code works.`,
body:`<p>Interviewers write notes on what you <b>say</b>. Silence gives them nothing to write. But talking doesn't mean rambling: it means narrating your <b>decisions</b>. Use short sentences with a reason: “I'll use a dictionary <i>because</i> I need fast lookups.”</p>
<h3>Phrases to memorise</h3>
<ul><li><b>Starting:</b> “Let me make sure I understand. The input is…, and I need to return…”</li>
<li><b>Planning:</b> “My first idea is…, which is O(…). The slow part is…, so I'm thinking of using…”</li>
<li><b>Choosing:</b> “I'm choosing X over Y because…”</li>
<li><b>Coding:</b> “Now I'll handle the empty case… this loop does…”</li>
<li><b>Stuck:</b> “I'm stuck on how to avoid the second loop. Let me try a smaller example to see the pattern.”</li>
<li><b>Checking in:</b> “Does this approach sound reasonable before I code it?”</li>
<li><b>Testing:</b> “Let me trace this with the example…”</li></ul>
<h3>What NOT to do</h3>
<ul><li>Jumping between ideas without finishing any of them. Pick one, say it, follow it to the end, and only then switch, saying why.</li>
<li>Apologising repeatedly, or saying “I'm bad at this”.</li>
<li>Long silences. If you need to think, say “Let me think quietly for 30 seconds,” then share what you found.</li></ul>`,
keys:["Narrate decisions with a reason: “X, because Y.”","One idea at a time: finish it or explicitly drop it, saying why.","Check in at the plan stage: “Does this sound good?”","Ask for thinking time out loud instead of going silent."],
q:[{q:"How do you communicate when you're unsure of the solution?",a:`<p>I say what I know and what I'm unsure about: “I know a brute force with two loops works. I'm not yet sure how to avoid the inner loop. Let me try a small example and see what I'm recomputing.” Then I think in small steps out loud. That shows structured thinking and gives the interviewer a chance to hint.</p>`,
 f:[["What if the interviewer is silent and gives no feedback?","That's normal; many are told not to react. Keep narrating, check in at key points (“Does this plan make sense?”), and don't read silence as failure."],["How do you take a hint without looking weak?","Acknowledge it, connect it to your reasoning, and run with it: “Good point. If it's sorted, I can use two pointers instead of a hash map, which saves the extra space.” Using hints well is a positive signal."]]},
 {q:R`You explain your idea, and the interviewer says: "Sorry, I can't follow you." What do you do?`,a:R`<p>I stop and go back to the place where I lost them. Saying the same thing again, only faster, doesn't help. So I ask: "Is it the idea, or what this loop does?" Or I return to the last thing we agreed on: "The list is sorted, and I'm looking for two numbers with the sum 7. Are you with me so far?"</p>
<p>Then I use a tiny example instead of more words. In 1, 3, 4, 8, the first and the last make 9. That's too much, although 1 is the smallest number. So the 8 fits with no other number, and I drop it. Then I say the idea once more in one sentence and ask: "Does that make sense now?"</p>
<p>Usually, I've skipped a step that was clear only in my own head. Just going on would be worse: everything after it would be lost too, and would never get into the notes.</p>`,f:[["They still can't follow you. What now?",R`I turn it round: "How do you see it so far?" The answer shows me exactly which step is missing. Or I write the few lines of code and go through them with the example. Sometimes code is clearer than my words.`],["How could you have noticed it earlier?","By small signs: a question about something I've already explained, or a hint that doesn't fit my plan. So after each part of the plan, I say in one sentence where I am, and make a short pause. Then they can stop me early."]]},
 {q:"How would you explain your approach before writing code? Give an example.",a:`<p>Three sentences: the idea, why it works, its cost. “I'll walk through the array once, keeping a dictionary of values I've seen. For each number, I check whether target minus that number is already in the dictionary. That's O(n) time and O(n) space.”</p>`,
 f:[["How detailed should that explanation be?","Enough that the interviewer could code it from your words: the data structure, the loop, the key condition and the complexity. Usually 20–40 seconds."]]}],
rel:{c:["method.framework","method.stuck","behav.explain"]}});

CON({id:"method.bigo",d:"method",lv:0,pr:1,n:"Big-O: how fast is your code?",
eli5:`If you look for your friend in a line by checking every face, a longer line takes longer. That's O(n). If everyone sits in alphabetical order, you can jump to the middle and halve the search each time. That's O(log n). Big-O tells you how the work grows when the input grows.`,
body:`<p>Big-O describes how running time (or memory) <b>grows</b> as input size <code>n</code> grows, ignoring constants. Interviewers ask for it after every solution.</p>
<table><tr><th>Big-O</th><th>Name</th><th>Typical code</th><th>n = 1,000,000</th></tr>
<tr><td>O(1)</td><td>constant</td><td>dict/set lookup, list index</td><td>1 step</td></tr>
<tr><td>O(log n)</td><td>logarithmic</td><td>binary search, heap push/pop</td><td>~20</td></tr>
<tr><td>O(n)</td><td>linear</td><td>one loop</td><td>1 million</td></tr>
<tr><td>O(n log n)</td><td>n log n</td><td>sorting</td><td>~20 million</td></tr>
<tr><td>O(n²)</td><td>quadratic</td><td>two nested loops</td><td>10¹² (too slow)</td></tr>
<tr><td>O(2ⁿ)</td><td>exponential</td><td>all subsets</td><td>impossible</td></tr></table>
<p><b>Rule of thumb:</b> about 10⁸ simple operations per second in C++, roughly 10⁷ in Python. So with n = 10⁵, O(n²) = 10¹⁰ is too slow, but O(n log n) is fine. The input size in the problem hints at the expected complexity.</p>
<p><b>Hidden costs in Python:</b> <code>x in list</code> is O(n), <code>list.pop(0)</code> is O(n) (use <code>deque</code>), slicing <code>s[a:b]</code> copies, so it's O(b−a); string <code>+=</code> in a loop can be O(n²); <code>sorted()</code> is O(n log n).</p>`,
keys:["Drop constants and smaller terms: O(2n + 5) → O(n).","Nested loops over the same input → O(n²). Halving each step → O(log n).","Space counts too: a dict of n items is O(n) extra space.","Input size tells you the target: n ≤ 20 → exponential OK; n ≤ 10⁵ → need O(n log n) or better."],
code:R`import time
def count_pairs(nums):           # O(n^2)
    c = 0
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            c += 1
    return c

for n in [250, 500, 1000]:
    t = time.time(); count_pairs(list(range(n)))
    print(n, "items ->", round(time.time() - t, 3), "s")   # doubling n ~ 4x time`,
q:[{q:"Your function takes 2 seconds for 10,000 names and 8 seconds for 20,000. How long will it take for a million?",a:R`<p>About 20,000 seconds, so more than five hours. Twice as many names took four times as long, and that's how <b>O(n²)</b> grows. A million is 100 times 10,000, so the time grows by 100² = 10,000: 2 seconds become 20,000. With O(n), the second run would have taken 4 seconds, and a million names only 200.</p>
<p>It's an estimate from two runs, so I'd measure 40,000 names too. If I'm right, that takes about 32 seconds. Then I look for the loop inside a loop. It's often hidden, as in <code>if name in names</code>: with a list, this one line goes through all the names. With a set, hours can turn into seconds.</p>`,f:[["Another version takes 2 seconds for 10,000 names and 4.3 seconds for 20,000. Is it O(n log n)?","It fits: twice as many names should take about 2.15 times as long. But O(n) with a bit of noise looks almost the same, so I look into the code instead: does it sort? For the plan it hardly matters: a million names take about 200 seconds in one case and about 300 in the other."],["With 100 names it takes 0.30 seconds, with 200 names 0.31. What does that tell you?","Hardly anything. Nearly all of that time is the same in both runs, such as starting the program or loading a file. I take more and more names, until twice as many clearly change the time. Only then do I see how it grows."]]},
 {q:"What's the complexity of sorting, and of binary search?",a:`<p>Comparison sorting is O(n log n) (Python's Timsort, which is also O(n) on already-sorted data). Binary search is O(log n) because it halves the search space each step, but it needs sorted input.</p>`,
 f:[["If you need to search a list many times, is it worth sorting first?","If you'll do k searches: sorting + k binary searches costs O(n log n + k log n), versus k linear scans at O(kn). For many searches, sorting (or a set) wins. For one search, just scan."]]},
 {q:"What is space complexity? Does recursion use space?",a:`<p>Space complexity is the extra memory your algorithm uses as input grows, not counting the input itself (usually). Recursion does use space: each call adds a frame to the call stack, so recursion depth d costs O(d) space, e.g. O(n) for a recursive linked-list walk, O(log n) for balanced binary search.</p>`,
 f:[["What's Python's default recursion limit, and what happens past it?","About 1000 frames; beyond it you get RecursionError. Use an iterative version with your own stack for deep inputs (or raise the limit carefully with sys.setrecursionlimit)."]]}],
rel:{c:["dsa.sort","dsa.bsearch","dsa.hashing"]}});

CON({id:"method.stuck",d:"method",lv:1,pr:1,n:"What to do when you're stuck",
eli5:`When you're lost in a forest, running in random directions makes it worse. You stop, look at the map, and try one path at a time. When stuck in an interview, you also stop running and go through a short checklist.`,
body:`<p>Being stuck is normal. Interviewers expect it and want to see <b>how</b> you get unstuck. Use this checklist, out loud, in order:</p>
<ol><li><b>Shrink it.</b> Solve a tiny example by hand (n = 3). Write down exactly what you did; that's an algorithm.</li>
<li><b>Brute force.</b> What's the dumbest correct way? Say it and its Big-O.</li>
<li><b>Find the waste.</b> What does the brute force repeat? Searching → hash map. Re-summing → prefix sums. Re-scanning a window → sliding window. Repeated min/max → heap. Overlapping subproblems → DP.</li>
<li><b>Use the input's properties.</b> Sorted → binary search / two pointers. Small n (≤ 20) → try all subsets / backtracking. Grid or connections → BFS/DFS. “Top k” → heap. Intervals → sort by start.</li>
<li><b>Try a data structure tour.</b> Array, hash map, set, stack, queue, heap, tree, graph: “would this help?”</li>
<li><b>Solve a simpler version.</b> No duplicates, positive numbers only, one dimension. Then extend.</li>
<li><b>Ask a targeted question.</b> Not “give me a hint”, but “I'm thinking either a heap or sorting here. Is one of those the right direction?”</li></ol>`,
keys:["Stuck ≠ failing. Silent and random = failing.","Tiny example by hand → write the steps → that's your algorithm.","Input properties point to patterns (sorted, small n, grid, top-k, intervals).","Ask specific questions; take hints gracefully."],
q:[{q:"You've been stuck for 5 minutes. What exactly do you do?",a:R`<p>First I say where I am: what I've tried, and why it doesn't work. Then I go through my moves in a fixed order:</p>
<ul><li>Solve a tiny example by hand, and write down each step.</li>
<li>Say the brute force and its cost, and look for the work it repeats.</li>
<li>Check the input: is it sorted, small, a grid or a graph?</li>
<li>Leave out one of the rules, solve that simpler version, and put the rule back.</li></ul>
<p>If I'm still stuck, I ask a specific question about the direction I'm thinking of. And if time is getting short, I code the brute force, so that there's a solution that works.</p>`,f:[["Is asking for a hint bad?","No, if it's specific and you use it well. Unprompted silence is worse. Strong candidates ask “Am I right that the bottleneck is X?”, which shows understanding even while asking."],["How do you practise getting unstuck?","Give every problem 20–25 minutes using the checklist before looking at hints; then study the solution, write down which signal you missed, and re-solve it from memory 2–3 days later."]]},
 {q:"How do you recognise which pattern a problem needs?",a:`<p>From signals in the problem: “pairs / seen before / count” → hash map; “sorted array / palindrome” → two pointers; “longest/shortest contiguous subarray or substring” → sliding window; “next greater / matching brackets” → stack; “top k / k-th / merge k” → heap; “all combinations / permutations” → backtracking; “shortest path in unweighted grid” → BFS; “number of ways / min cost with choices” → DP; “dependencies / order” → topological sort.</p>`,
 f:[["What if two patterns seem to fit?","Compare the complexities and the constraints out loud. E.g. Two Sum on a sorted array can be two pointers (O(1) space) or a hash map (O(n) space). Pick one with a reason."]]}],
rel:{c:["method.framework","dsa.patterns"],dsa:[]},vx:["dsa.patterns"]});

CON({id:"method.testing",d:"method",lv:1,pr:1,n:"Testing your own code: dry runs and edge cases",
eli5:`Before you hand in a maths test, you check your answers. In an interview, you check your code by pretending to be the computer: you go line by line with a small example and write down what each variable holds.`,
body:`<p>Many candidates say “I think it works” and stop. Strong candidates <b>prove</b> it with a trace. It also catches your own bugs before the interviewer does, which is a big plus.</p>
<h3>How to dry-run</h3><ol><li>Pick a small, non-trivial example (3–5 elements).</li><li>Write the variables as a little table; update them as you step through each line.</li><li>Check the return value matches what you expected.</li></ol>
<h3>The edge-case checklist</h3><ul><li>Empty input: <code>[]</code>, <code>""</code>, <code>None</code>, a tree with no nodes</li><li>One element; two elements</li><li>All the same values; duplicates</li><li>Negative numbers, zero; very large values</li><li>Already sorted / reverse sorted</li><li>No valid answer exists</li><li>Off-by-one: first and last positions, <code>range(n)</code> vs <code>range(n + 1)</code></li></ul>`,
keys:["Trace with a 3–5 element example, keeping a variable table.","Run the edge-case checklist out loud.","Fix bugs calmly: say what's wrong, why, and the fix.","Finish with the final time and space complexity."],
q:[{q:"Your function returns the wrong answer for one test. How do you debug it in an interview?",a:`<p>I take the failing input (or shrink it to the smallest one that fails), trace my code line by line with a variable table, and find the first line where the actual value differs from what I expect. Then I explain the bug and fix the cause, not just the symptom, and re-run the trace.</p>`,
 f:[["What are the most common bugs in interview code?","Off-by-one in loops and slices, not handling empty input, updating a variable before using its old value, mutating a list while iterating, returning inside the loop too early, and forgetting to return at all (Python returns None)."]]},
 {q:"List the edge cases you'd test for “find the maximum subarray sum”.",a:`<p>All negative numbers (answer is the largest single number, not 0), a single element, all positives (the whole array), zeros, a mix where the best subarray is in the middle, very large values, and the empty array (clarify: error or 0?).</p>`,
 f:[["Why is “all negative” the classic trap here?","If you initialise the best sum to 0, you'd return 0, which isn't a valid non-empty subarray sum. Initialise with the first element instead."]]}],
rel:{c:["method.framework","swe.debug","swe.testing"]},vx:["method.framework"]});

CON({id:"method.process",d:"method",lv:0,pr:2,n:"How tech interviews work: rounds and formats",
eli5:`A tech hiring process is like a series of short exams, each checking one skill: can you code, can you design, can you work with people. Knowing what each exam checks lets you study for the right thing.`,
body:`<table><tr><th>Round</th><th>What happens</th><th>Who has it</th></tr>
<tr><td>Recruiter screen</td><td>Background, expectations, logistics (15–30 min)</td><td>Everyone</td></tr>
<tr><td>Online assessment (OA)</td><td>2–4 timed problems on HackerRank/CodeSignal, auto-graded; at some companies multiple-choice questions too</td><td>Most large companies</td></tr>
<tr><td>Coding / DSA</td><td>1–2 problems, 45–60 min, shared editor, talk through it</td><td>Almost everyone</td></tr>
<tr><td>Low-level design (LLD)</td><td>Build a small working system (60–120 min) with clean classes</td><td>Some companies, mid-level and up</td></tr>
<tr><td>System design (HLD)</td><td>Design a large system on a whiteboard</td><td>Mid-level and up, sometimes juniors</td></tr>
<tr><td>CS fundamentals</td><td>OS, DBMS, networks, OOP questions</td><td>Mostly new graduates</td></tr>
<tr><td>Behavioural / hiring manager</td><td>Past experiences (STAR), motivation, culture</td><td>Everyone</td></tr>
<tr><td>Domain rounds</td><td>ML, frontend, mobile, SRE, data… specific to the role</td><td>Specialist roles</td></tr></table>
<p><b>Ask the recruiter</b> what rounds you'll have, which language and editor, whether code must run, and what each round focuses on. They usually tell you, and it changes what you study.</p>`,
keys:["Ask the recruiter for the exact rounds; prepare for those.","Coding + behavioural are near-universal; LLD/HLD grow with level.","Companies weigh the rounds differently: some look at fundamentals first, others at DSA and design."],
q:[{q:"You may choose: a take-home task, or an hour of live coding. Which one do you take?",a:R`<p>The one in which I can show more, and that depends on me and on my week.</p>
<ul>
<li><b>Live coding</b> is over after an hour. The interviewer sees how I think, and can help me. But they also see it when my mind goes blank.</li>
<li><b>At home</b>, I have quiet, my own editor and time for tests. That suits people who write good code, but get nervous when somebody watches. The price is time: "four hours" can easily turn into a weekend.</li>
</ul>
<p>So with three companies at the same time, I take the live round. If I solved the problems in my last mock interviews, but only after the time was up, I take the task. Before I choose, I ask: How long should it take, what do you look at, and will we talk about my code afterwards?</p>`,f:[["Isn't the take-home task the safer choice, because you can look everything up?","Only at first sight. The others can look things up too, so more is expected: in an hour of live coding, nobody asks for a full set of tests, but after four hours at home they do. And often I have to explain my code later, and change it while they watch. If somebody else or a tool has written it for me, that's the moment when it shows."],["You need more time for reading, for example because of dyslexia. Do you say so?","Yes, early, and to the recruiter. I say in one sentence what would help me, such as a bit more time, or somebody who reads the task out to me. They can only plan for what they know. And in many countries, people with a disability have a right to such changes."]]},
 {q:"How is an online assessment different from a live coding interview?",a:`<p>An OA is auto-graded on hidden test cases with a strict timer and no one to talk to, so correctness and speed matter most and partial credit is per test case. A live round is graded by a person on problem solving, communication, code quality and testing, so explaining your approach matters as much as the final code.</p>`,
 f:[["What's the strategy for an OA with 3 problems in 90 minutes?","Read all of them first, do the easiest one fully, and for hard ones submit a brute force that passes some tests rather than nothing. Watch the constraints to see which complexity is needed."]]}],
rel:{c:["method.rubric","behav.questions"]}});

CON({id:"method.rubric",d:"method",lv:1,pr:1,n:"How you're scored: the interviewer's rubric",
eli5:`A diving judge doesn't only check if you landed in the water. They score the jump, the shape and the splash separately. Coding interviewers also score separate things: how you think, how you talk, your code, and how you check it.`,
body:`<p>Most big companies use a rubric close to this, each scored separately (e.g. strong no hire → strong hire):</p>
<ul><li><b>Problem solving:</b> did you clarify, find a working approach, improve it, reason about trade-offs?</li>
<li><b>Coding:</b> correct, readable, idiomatic code; good names; no messy hacks.</li>
<li><b>Verification:</b> did you test, find and fix your own bugs, handle edge cases?</li>
<li><b>Communication:</b> could the interviewer follow your thinking? Did you take hints well?</li>
<li><b>Complexity:</b> correct Big-O for time and space.</li></ul>
<p>A candidate who solves it silently with one bug can score <i>lower</i> than one who explains a slightly slower solution clearly and tests it. Interviews are evidence collection: give them evidence.</p>`,
keys:["Problem solving, coding, testing and communication are scored separately.","Clear communication can compensate for a slower solution; silence can't.","Interviewers write down what you say: make your reasoning visible."],
q:[{q:"What signals do interviewers look for beyond a correct answer?",a:R`<p>They look for evidence in five areas, and each one usually gets its own score:</p>
<ul><li><b>Problem solving:</b> do I ask about what's unclear, compare approaches and give reasons?</li>
<li><b>Coding:</b> is the code correct, and can somebody else read it?</li>
<li><b>Verification:</b> do I test it and find my own bugs?</li>
<li><b>Communication:</b> can they follow me, and what do I do with a hint?</li>
<li><b>Complexity:</b> do I know what my solution costs, and why?</li></ul>
<p>The interviewer can only write down what they see and hear. So a correct but silent, untested solution often scores lower than a slightly slower one that I explain and test. The same things count in a team: my colleagues have to follow my ideas and trust my code.</p>`,f:[["Can you pass without finishing the code?","Sometimes, yes. If your approach is optimal, clearly explained and mostly coded with a clear plan for the rest, many interviewers will still lean hire, especially for harder problems."]]},
 {q:"What are red flags for interviewers?",a:`<p>Coding immediately without understanding the problem; long silences; ignoring hints; claiming code works without testing it; wrong complexity analysis; arguing defensively; messy code with unclear names; and not knowing your own resume projects.</p>`,
 f:[["How should you respond if the interviewer says your solution has a bug?","Thank them, trace the case they mention, find the cause, and fix it calmly. Arguing or panicking is the red flag, not the bug."]]}],
rel:{c:["method.framework","method.thinkaloud"]},vx:["method.mistakes","method.failed"]});

CON({id:"method.learn",d:"method",lv:0,pr:1,n:"How to practise so it actually sticks",
eli5:`You don't learn to ride a bike by watching videos of bikes. You ride, wobble, fall, and try again tomorrow. Coding problems are the same: you have to solve them yourself, then solve them again a few days later.`,
body:`<p>The research on learning is clear: <b>active recall</b> (answering from memory) and <b>spaced repetition</b> (reviewing just before you forget) beat re-reading and re-watching by a wide margin. This app is built around both.</p>
<h3>The loop for every coding problem</h3><ol><li>Try for 20–25 minutes, out loud, with the 6-step method.</li><li>Stuck? Take one hint, then 10 more minutes.</li><li>Read or watch the solution. Write in one line <b>which signal you missed</b> (“sorted input → should have tried two pointers”).</li><li>Close the solution and code it from memory.</li><li>Re-solve it after 2 days and again after a week. If you can't, it isn't learned yet.</li></ol>
<h3>For concepts</h3><ol><li>Watch the video (1.25–1.5× speed is fine).</li><li>Read the notes, then <b>explain it out loud</b> without looking (the AI can grade you).</li><li>Answer the questions and rate yourself honestly; the drill schedules reviews.</li></ol>
<p><b>Patterns over problems.</b> 150 well-understood problems covering 20 patterns beat 600 memorised ones.</p>`,
keys:["Active recall + spaced repetition beat re-watching.","20–25 minutes of real struggle before the solution.","Write down the signal you missed; re-solve from memory in 2 and 7 days.","Explain concepts out loud: if you can't explain it, you don't know it yet."],
q:[{q:"How do you prepare for coding interviews efficiently?",a:R`<p>I learn patterns, not single problems. I start with the ones that others build on: arrays and hashing, two pointers, sliding windows, stacks and binary search. Then come trees, graphs, heaps and dynamic programming. For each pattern I study the idea and then solve 5 to 10 problems, from easy to hard, out loud. The harder ones run against the clock.</p>
<p>What I've solved comes back: after about two days, a week and a month I write it again on an empty page. So each day has a new part and an old part. After the first week I mix the patterns, because in the interview nobody tells me which one it is. In a log I note in one line what I missed, for example "sorted list: try two pointers".</p>
<p>And I practise talking. With eight weeks, I'd do one mock interview a week from week four on, because explaining under pressure is a skill of its own. I plan only as much for each day as I can keep up.</p>`,f:[["How many problems is enough?","There's no magic number; around 150–250 problems across all major patterns, each truly understood, is typical for strong preparation. Quality and review matter more than count."],["How do you know you're ready?","When you can solve most unseen medium problems in about 25 minutes while explaining clearly, and your mock interview feedback is consistently “hire”."]]}],
rel:{c:["career.learning","method.framework"]},vx:["method.leetwrong","career.learning"]});

CON({id:"method.recognise",d:"method",lv:2,pr:1,n:"Pattern recognition: from problem words to the technique",
eli5:`A doctor sees a rash and a fever and thinks “measles” in seconds, because they've seen the pattern many times. Problems have symptoms too: certain words in the question point straight to a technique.`,
body:`<table><tr><th>If the problem says…</th><th>Think</th></tr>
<tr><td>pair / two numbers that sum to, seen before, duplicate, count, anagram</td><td>Hash map / set</td></tr>
<tr><td>sorted array, palindrome, pair in sorted, remove duplicates in place</td><td>Two pointers</td></tr>
<tr><td>longest / shortest / max sum <b>contiguous</b> subarray or substring</td><td>Sliding window</td></tr>
<tr><td>subarray sum equals k, range sum</td><td>Prefix sums + hash map</td></tr>
<tr><td>matching brackets, next greater element, undo, evaluate expression</td><td>Stack (monotonic stack)</td></tr>
<tr><td>sorted + search, minimum value that works, “at least / at most”</td><td>Binary search (on the answer)</td></tr>
<tr><td>top k, k-th largest, merge k sorted, running median</td><td>Heap</td></tr>
<tr><td>tree, level by level, depth</td><td>DFS / BFS on trees</td></tr>
<tr><td>grid, islands, connections, shortest path (unweighted)</td><td>BFS / DFS on graphs</td></tr>
<tr><td>prerequisites, ordering, dependencies</td><td>Topological sort</td></tr>
<tr><td>weighted shortest path</td><td>Dijkstra</td></tr>
<tr><td>connected groups, merging sets</td><td>Union-find</td></tr>
<tr><td>all combinations, permutations, subsets, n ≤ 20</td><td>Backtracking</td></tr>
<tr><td>number of ways, min cost, max profit with choices, overlapping subproblems</td><td>Dynamic programming</td></tr>
<tr><td>intervals, meetings, overlapping ranges</td><td>Sort by start, then sweep</td></tr>
<tr><td>prefix of words, autocomplete</td><td>Trie</td></tr></table>`,
keys:["Words like contiguous, sorted, top-k, ways and dependencies are clues.","Constraints are clues too: n ≤ 20 → exponential; n ≤ 10⁵ → O(n log n).","When unsure, say the two candidate patterns and compare them."],
q:[{q:"A problem asks for the longest substring without repeating characters. Which pattern, and why?",a:`<p>Sliding window: it asks for the longest <b>contiguous</b> piece satisfying a condition. I grow the right end, and when a character repeats I shrink from the left until the window is valid again, tracking characters in a set or a last-seen dict. O(n) time.</p>`,
 f:[["Why not try all substrings?","There are O(n²) substrings and checking each is O(n), so O(n³). The window reuses work as it slides, making it O(n)."]]},
 {q:"How would you know a problem needs dynamic programming?",a:`<p>It asks for a count of ways, a minimum or maximum over choices, or whether something is possible, and the brute-force recursion solves the same subproblems repeatedly (overlapping subproblems), where the best answer is built from best answers to smaller pieces (optimal substructure).</p>`,
 f:[["What's the first step once you suspect DP?","Write the recursive brute force with a clear state (what parameters define a subproblem), then memoise it. Converting to a bottom-up table is optional afterwards."]]},
 {q:"Which patterns suit a problem with a sorted array?",a:`<p>Binary search (find an element or boundary in O(log n)) and two pointers (pairs, removing duplicates, merging), both using the order to skip work. Sorting is also a common first step that unlocks these patterns for unsorted input, at O(n log n).</p>`,
 f:[["When is sorting the input not allowed?","When the problem needs the original indices (sort index pairs instead) or forbids modifying the input (sort a copy), or when O(n log n) is too slow and an O(n) hash-based approach exists."]]}],
rel:{c:["method.stuck","dsa.patterns"]},vx:["dsa.patterns"]});
}
