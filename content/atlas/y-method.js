// The interview method, made easier to learn: objectives, a concrete scenario first (lead),
// a small example traced step by step (ex0), common mistakes (pit) and check-yourself questions (chk).
{
const tr = (head, rows) => `<table class="trace"><tr>${head.map(h => `<th>${h}</th>`).join("")}</tr>${rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join("")}</tr>`).join("")}</table>`;

MORE({id:"method.framework",
obj:["Name the six steps in order and what you say out loud at each one","Turn the examples you write in step 2 into the tests you run in step 6","Keep to a rough time budget in a 45-minute round"],
lead:`<p>Picture the first minute of a round. The interviewer pastes: "Given a list of numbers, return the two that add up to a target." Without a routine, your mind races straight to code, you miss that the list might be empty, and you go quiet for five minutes. With the routine you <b>already know what to say first</b>: "Let me repeat it back and ask a couple of questions."</p>
<p>The six steps are a script for your mouth as much as your hands. They also protect you from the two most common ways to fail: solving the wrong problem (fixed by step 1) and shipping a bug you could have caught (fixed by step 6).</p>`,
ex0:[{t:"The six steps on one small problem",h:`<p>Problem: <i>return the index of the first repeated value in a list, or −1.</i></p>${tr(["Step","What you say or do"],[["1. Understand","\"Repeated means seen earlier? Return the second position? Empty list gives −1?\""],["2. Examples","[3, 1, 3] → 2; [1, 2] → −1; [] → −1"],["3. Brute force","\"For each i, check all j < i: O(n²).\""],["4. Optimise","\"Remember seen values in a set: O(n) time, O(n) space.\""],["5. Code","comments first, then code under each"],["6. Test","run [3, 1, 3] by hand, then [] and [1, 2]"]])}`,code:R`def first_repeat(nums):
    seen = set()                     # values met so far
    for i, x in enumerate(nums):
        if x in seen:                # met before: this is the repeat
            return i
        seen.add(x)
    return -1                        # no repeat (also covers [])

for case in ([3, 1, 3], [1, 2], []):
    print(case, first_repeat(case))`,run:true}],
pit:["Starting to code in the first minute, before agreeing what to return.","Skipping the brute force because it feels too obvious: it shows you understand the problem and gives a baseline.","Saying \"I think it works\" instead of running an example through the code line by line."],
chk:[{k:"pick",q:"You've just heard the problem. What comes first?",o:["Write the optimal code","Repeat it in your own words and ask about edge cases","State the Big-O"],a:1,why:"Step 1 is Understand: confirm inputs, outputs and edge cases before anything else."},
{k:"pick",q:"Where do your step-6 tests come from?",o:["The interviewer","The examples you wrote in step 2","Random inputs"],a:1,why:"The hand-worked examples from step 2 become your dry-run tests, so nothing is wasted."}]});

MORE({id:"method.thinkaloud",
obj:["Narrate your reasoning in short, useful sentences instead of going silent","Use the brute force → waste → better idea sentence pattern","Ask a clarifying question without sounding unsure"],
lead:`<p>The interviewer can't see inside your head. If you sit silently for three minutes and then produce the right answer, they have learned very little about how you think, and thinking is what they are scoring. If you're silent and stuck, they can't help you.</p>
<p>Thinking out loud isn't a running commentary of every keystroke. It's <b>signposting</b>: what you're trying, why, and what you'll check. A good rhythm is one sentence before each block of code and one after each test.</p>`,
ex0:[{t:"Silent versus signposted",h:`${tr(["Moment","Silent candidate","Signposted candidate"],[["Start","(types immediately)","\"So I return the count of pairs. Can values repeat?\""],["Idea","(stares)","\"Brute force is every pair, O(n²). The waste is re-searching for the partner.\""],["Better","(types)","\"I'll keep counts in a dict, so each lookup is O(1).\""],["Test","\"Done.\"","\"Let me run [1, 5, 7, −1, 5] with k = 6: I expect 3.\""]])}`}],
pit:["Narrating what you type (\"now I write for i in range…\") instead of why.","Going silent when stuck: say what you're considering and what's blocking you.","Talking so much you never write code: aim for a sentence, then code."],
chk:[{k:"pick",q:"Which sentence helps the interviewer most?",o:["\"Now I'm typing a for loop.\"","\"The slow part is searching for the partner each time, so I'll remember what I've seen in a dict.\"","\"Hmm.\""],a:1,why:"It names the waste and the fix: that's the reasoning being scored."},
{k:"pick",q:"You're stuck for a minute. Best move?",o:["Stay quiet until you have it","Say what you've tried and what's blocking you","Ask for the answer"],a:1,why:"It lets the interviewer give a small hint, and stuck-but-communicating still scores well."}]});

MORE({id:"method.bigo",
obj:["Count how the work grows with the input size n","Read off the Big-O of loops, nested loops and halving loops","Use the input size to guess the complexity the interviewer expects"],
lead:`<p>Big-O answers one question: <b>if the input gets 10 times bigger, how much longer does my code take?</b> Looking a word up in a phone book page by page is O(n): twice the pages, twice the time. Opening it in the middle and halving each time is O(log n): a million pages take only about 20 looks.</p>
<p>You don't count exact steps. You find the part that grows fastest and drop the rest: a loop inside a loop over the same list is O(n²) whatever else happens around it.</p>`,
ex0:[{t:"Counting the steps as n grows",h:`<p>Steps taken for growing n (rounded):</p>${tr(["n","O(1)","O(log n)","O(n)","O(n log n)","O(n²)"],[["10","1","3","10","33","100"],["1,000","1","10","1,000","10,000","1,000,000"],["1,000,000","1","20","10⁶","2×10⁷","10¹² (too slow)"]])}`,code:R`def count_steps(n):
    loop, nested, halving = 0, 0, 0
    for i in range(n):
        loop += 1
        for j in range(n):
            nested += 1
    k = n
    while k > 1:
        k //= 2
        halving += 1
    return loop, nested, halving

for n in (8, 16, 32):
    print(n, count_steps(n))   # loop doubles, nested quadruples, halving adds 1`,run:true}],
pit:["Calling two loops one after the other O(n²): it's O(n) + O(n) = O(n). Only nested loops multiply.","Forgetting hidden loops: <code>x in list</code>, <code>list.index</code>, slicing and <code>s += c</code> on strings are O(n) each.","Ignoring space: building a copy of the input is O(n) extra memory."],
chk:[{k:"pick",q:"What is the Big-O of a loop over n items with a loop over the same n items inside it?",o:["O(n)","O(2n)","O(n²)"],a:2,why:"Nested loops multiply: n × n."},
{k:"val",q:`About how many times does this loop run for n = 1,024?<pre><code>while n > 1:
    n //= 2</code></pre>`,a:"10",why:"Halving 1,024 reaches 1 after 10 steps (2¹⁰ = 1,024): O(log n)."},
{k:"pick",q:"n can be 100,000. Which complexity is safe in about a second?",o:["O(n²)","O(n log n)","O(2ⁿ)"],a:1,why:"n log n ≈ 1.7 million steps; n² = 10¹⁰ is far too slow."}]});

MORE({id:"method.stuck",
obj:["Use a fixed list of moves when you don't see the solution","Work out small cases by hand and look for a pattern","Solve a simpler version first and grow it"],
lead:`<p>Everyone gets stuck; what's scored is what you do next. The worst move is staring at the problem hoping for inspiration. The best move is to <b>make the problem smaller</b> until you can solve it, then grow it back.</p>
<p>Try n = 0, 1, 2, 3 by hand and write the answers in a row. Patterns jump out of a table that you'd never see in your head. Or drop a constraint ("what if there were no blocked cells?"), solve that, then add the constraint back.</p>`,
ex0:[{t:"Small cases reveal the pattern",h:`<p>Ways to climb n stairs taking 1 or 2 steps at a time. Work out the small cases by hand:</p>${tr(["n","Ways (listed)","Count"],[["1","1","1"],["2","1+1, 2","2"],["3","1+1+1, 1+2, 2+1","3"],["4","5 ways","5"]])}<p>1, 2, 3, 5: each count is the sum of the two before it. The last step was either 1 (from n − 1) or 2 (from n − 2).</p>`,code:R`def climb(n):
    a, b = 1, 1          # ways for 0 and 1 stairs
    for _ in range(n - 1):
        a, b = b, a + b
    return b

print([climb(n) for n in range(1, 8)])   # [1, 2, 3, 5, 8, 13, 21]`,run:true}],
pit:["Staring silently instead of trying small cases out loud.","Jumping between three half-ideas without finishing any: pick one and test it on an example.","Refusing a hint: taking one and running with it scores better than staying stuck."],
chk:[{k:"pick",q:"You can't see the pattern. Best first move?",o:["Write the answers for n = 1, 2, 3, 4 in a table","Start coding a guess","Wait silently"],a:0,why:"Small cases in a table make the pattern visible."},
{k:"val",q:"Ways to climb 5 stairs (1 or 2 steps at a time)?",a:"8",why:"3 + 5 = 8: the ways for 3 and 4 stairs added together."}]});

MORE({id:"method.testing",
obj:["Dry-run your code on an example, writing down the variables after each step","Pick edge cases that are likely to break code","Compare a fast version against a simple, slow, correct one"],
lead:`<p>"I think it works" is the most expensive sentence in an interview. Testing before the interviewer does shows ownership, and catching your own bug scores better than having it pointed out.</p>
<p>A <b>dry run</b> means playing the computer: take your example, go through the code line by line, and write the variables down. It's slow on purpose. Most bugs are off-by-one errors, wrong starting values or a missed final step, and all three show up in the table.</p>`,
ex0:[{t:"A dry run finds the bug",h:`<p>This should return the largest number, but it starts <code>best</code> at 0. Dry-run it on <code>[-4, -2]</code>:</p>${tr(["Line","x","best"],[["best = 0","-","0"],["x = -4: -4 > 0?","-4","0 (no change)"],["x = -2: -2 > 0?","-2","0 (no change)"],["return","","0 ✗ (should be -2)"]])}<p>Fix: start with <code>best = nums[0]</code>.</p>`,code:R`def buggy_max(nums):
    best = 0
    for x in nums:
        if x > best:
            best = x
    return best

def fixed_max(nums):
    best = nums[0]
    for x in nums[1:]:
        if x > best:
            best = x
    return best

print(buggy_max([-4, -2]), fixed_max([-4, -2]))`,run:true}],
pit:["Testing only the example from the problem statement, which your code was shaped around.","Running the test in your head too fast: write the variables down.","Fixing a bug by patching one case (<code>if nums == [-4, -2]</code>) instead of the cause."],
chk:[{k:"pick",q:"Which input is most likely to break a function that starts <code>best = 0</code> to find a maximum?",o:["[1, 2, 3]","[-3, -1]","[0, 5]"],a:1,why:"With only negative numbers the true maximum is below the starting value 0."},
{k:"out",q:`What does this print?<pre><code>def last(xs):
    return xs[len(xs)]
try:
    print(last([1, 2]))
except IndexError:
    print("bug")</code></pre>`,a:"bug",why:"The last index is len(xs) − 1; xs[len(xs)] is out of range."}]});

MORE({id:"method.process",
obj:["Describe the usual stages of a tech hiring process","Know what each round type is testing","Plan your preparation around the rounds you'll face"],
lead:`<p>Most tech hiring follows the same shape: a recruiter call, one or two screening rounds (often a coding problem online), then an "onsite" loop of four to six interviews, often in one day, then a decision. Knowing the shape lets you prepare for the right things in the right order.</p>
<p>Each round tests something different: coding rounds test problem solving and clean code; design rounds test how you build bigger systems; behavioural rounds test how you work with people. Being great at one doesn't make up for being unprepared for another.</p>`,
ex0:[{t:"A typical loop and what it checks",h:`${tr(["Stage","Length","What they look for"],[["Recruiter call","20–30 min","fit, level, salary range, timeline"],["Online assessment","60–90 min","1–3 problems, correctness on hidden tests"],["Phone screen","45–60 min","one coding problem, talking through it"],["Onsite: coding × 2","45 min each","problem solving, code quality, testing"],["Onsite: system design","45–60 min","requirements, trade-offs, scaling (mid-level and up)"],["Onsite: behavioural","45 min","ownership, conflict, impact (STAR stories)"]])}`}],
pit:["Preparing only for coding when the loop also has design and behavioural rounds.","Not asking the recruiter which round types to expect and which language is allowed.","Treating the online assessment casually: it's often the strictest filter."],
chk:[{k:"pick",q:"Which round is mostly about how you work with people?",o:["System design","Behavioural","Online assessment"],a:1,why:"Behavioural rounds ask for past examples of teamwork, conflict and ownership."},
{k:"pick",q:"What's the best source for which rounds you'll face?",o:["Guess from forums","Ask your recruiter","Assume it's all coding"],a:1,why:"Recruiters will tell you the round types and often how to prepare."}]});

MORE({id:"method.rubric",
obj:["Name the five things interviewers usually score","See why talking, testing and clean code matter as much as the right answer","Check your own practice against the rubric"],
lead:`<p>After the round, the interviewer fills in a form. It usually scores five things: <b>problem solving</b> (did you find a good approach and explain it?), <b>coding</b> (is it correct, clean and readable?), <b>verification</b> (did you test it and find your own bugs?) <b>communication</b> (could they follow you?) and <b>complexity</b> (do you know what your solution costs?). Some companies put the last one under problem solving.</p>
<p>That's why a candidate with a slightly slower solution who explains clearly and tests carefully can beat one who silently writes the optimal code with a bug. Practise all four, not just getting to "accepted".</p>`,
ex0:[{t:"Two candidates, one rubric",h:`${tr(["Area","Candidate A (fast, silent)","Candidate B (clear, tested)"],[["Problem solving","optimal, never explained","brute force → optimal, explained"],["Coding","one-letter names","clear names, small functions"],["Verification","didn't test; bug found by interviewer","dry run found and fixed own bug"],["Communication","silent","signposted every step"],["Likely result","lean no","hire"]])}`}],
pit:["Treating \"it passes\" as the only goal.","Single-letter variable names everywhere: readability is scored.","Never stating the final time and space complexity."],
chk:[{k:"pick",q:"Which is NOT usually one of the four rubric areas?",o:["Verification (testing)","Typing speed","Communication"],a:1,why:"Speed matters only insofar as you finish; the rubric scores problem solving, coding, verification and communication."},
{k:"pick",q:"You find a bug in your own code during a dry run. How does that look to the interviewer?",o:["Bad: you wrote a bug","Good: verification is being scored","It doesn't matter"],a:1,why:"Finding and fixing your own bug is exactly what the verification score rewards."}]});

MORE({id:"method.learn",
obj:["Practise with spaced repetition instead of cramming","Re-solve problems from a blank page after a few days","Use a log to find and focus on your weakest topics"],
lead:`<p>Solving a problem once feels like learning, but a week later most of it is gone. Memory works like a path through a field: walk it once and the grass grows back; walk it again just as it's fading and it stays clear for longer. That's <b>spaced repetition</b>: review after about 2 days, then a week, then a month.</p>
<p>The review must be <b>active</b>: open a blank editor and solve it again, don't just reread your old solution. Rereading feels easy because it's recognition, not recall. This app does the scheduling for you: solved problems come back in Today's plan as "Re-solve".</p>`,
ex0:[{t:"A spaced schedule, traced",h:`<p>Solve on day 0. Each successful re-solve pushes the next review further away; a miss brings it back soon.</p>${tr(["Day","Event","Next review"],[["0","solved","day 3"],["3","re-solved from blank","day 13"],["13","re-solved","day 43"],["43","forgot a step","day 46 (back to short gap)"]])}`,code:R`GAPS = [3, 10, 30]

def next_review(day, level, ok):
    level = min(level + 1, len(GAPS)) if ok else 0
    return day + GAPS[max(level - 1, 0)], level

day, level = 0, 0
for ok in (True, True, True, False):
    day, level = next_review(day, level, ok)
    print("next review on day", day)`,run:true}],
pit:["Rereading solutions instead of re-solving from a blank page.","Doing 10 new problems a day and never revisiting old ones.","Practising only topics you already like; your log shows where you actually fail."],
chk:[{k:"pick",q:"Which review helps memory most?",o:["Rereading your old solution","Solving it again from a blank editor","Watching the video again"],a:1,why:"Active recall (producing the answer) builds memory; recognition feels easy but fades."},
{k:"pick",q:"When is the best time to review?",o:["Right after solving","Just as you're starting to forget, with growing gaps","Never"],a:1,why:"Spaced reviews at growing intervals keep the memory with the least total effort."}]});

MORE({id:"method.recognise",
obj:["Map words in the problem to the technique they usually signal","Use the input size to rule techniques in or out","Explain why the pattern fits instead of just naming it"],
lead:`<p>Problems are written in a code. "Sorted array" usually means binary search or two pointers. "Longest substring with…" means a sliding window. "Top k" means a heap. "All combinations" means backtracking. "Shortest path in a grid" means BFS. Learning the code turns a blank stare into a short list of candidates.</p>
<p>The input size is a second clue. n up to 20 allows trying every subset (2ⁿ); n up to 10⁵ needs O(n log n) or better. Combine the two clues, then <b>check the pattern on an example</b> before coding.</p>`,
ex0:[{t:"From problem words to a technique",h:`${tr(["Words in the problem","Likely technique","Why"],[["sorted, find pair","two pointers","move ends inward based on the sum"],["longest / shortest substring","sliding window","grow right, shrink left"],["top k, k-th largest","heap of size k","O(n log k)"],["all subsets / permutations","backtracking","choose, explore, un-choose"],["minimum steps, grid","BFS","first time you reach it is shortest"],["count ways, min cost, overlapping","dynamic programming","reuse sub-answers"]])}`}],
pit:["Naming a pattern without checking it works on an example.","Forcing a favourite pattern onto every problem.","Ignoring the constraints: they often tell you the target complexity."],
chk:[{k:"pick",q:"\"Find the length of the longest substring without repeating characters.\" Which technique?",o:["Heap","Sliding window","Backtracking"],a:1,why:"Longest contiguous substring with a condition is the sliding-window signature."},
{k:"pick",q:"n ≤ 20 and you must try every combination. Is 2ⁿ OK?",o:["Yes: about a million","No: far too slow"],a:0,why:"2²⁰ ≈ 1,048,576, which runs fast."}]});

MORE({id:"method.edgecases",
obj:["Run a fixed checklist of edge cases for each input type","Write the edge-case tests before you code","Decide (and say) what each edge case should return"],
lead:`<p>Edge cases are inputs at the borders: empty, one item, all the same, very large, negative, zero. Code written for the "normal" example often breaks on them. A checklist means you don't have to be clever; you just go down the list.</p>
<p>For each edge case, the important part is the <b>decision</b>: what should an empty list return? 0, None, an error? Ask, or state your choice out loud. Interviewers care more that you noticed than which choice you made.</p>`,
ex0:[{t:"The checklist on second_largest",h:`<p>Function: return the second largest distinct value, or None.</p>${tr(["Edge case","Input","Expected"],[["empty","[]","None"],["one item","[7]","None"],["all the same","[4, 4, 4]","None"],["duplicates of the max","[5, 5, 3]","3"],["negatives","[-1, -5]","-5"]])}`,code:R`def second_largest(nums):
    vals = sorted(set(nums), reverse=True)    # distinct, largest first
    return vals[1] if len(vals) >= 2 else None

for case in ([], [7], [4, 4, 4], [5, 5, 3], [-1, -5]):
    print(case, second_largest(case))`,run:true}],
pit:["Testing only the happy path from the problem statement.","Forgetting duplicates: \"second largest\" of [5, 5, 3] is 3, not 5.","Not stating what the function does for invalid input."],
chk:[{k:"out",q:`What does <code>print(sorted(set([5, 5, 3]), reverse=True)[1:2])</code> print?`,a:"[3]",why:"set removes the duplicate 5, leaving [5, 3]; the slice takes the second item."},
{k:"pick",q:"Which is NOT on the list edge-case checklist?",o:["empty list","one item","a list in alphabetical order of variable names"],a:2,why:"Empty, single, all-same, negatives, zero, sorted and very large are the usual checks."}]});

MORE({id:"method.mock",
obj:["Run a timed mock under realistic conditions","Review a mock with a short scorecard","Turn each mock's weak spot into the next week's practice"],
lead:`<p>Solving problems at your desk with music on, no clock and no one watching is a different skill from solving them in 45 minutes while talking. Mocks close that gap. Treat a mock like the real thing: a timer, talking out loud, no looking things up.</p>
<p>The value is in the <b>review</b>. Straight after, score yourself on the four rubric areas and write one thing to fix. Over a few weeks the scorecards show exactly where your time should go.</p>`,
ex0:[{t:"A mock scorecard over three weeks",h:`${tr(["Week","Solved in time?","Explained?","Tested?","Fix next"],[["1","no (ran out at 40 min)","yes","no","use the 6-step timings"],["2","yes","yes","partly","dry-run before saying done"],["3","yes","yes","yes","practise harder design problems"]])}`}],
pit:["Pausing the timer or looking up syntax during a mock.","Skipping the review: the mock alone teaches little.","Only doing mocks on topics you're already good at."],
chk:[{k:"pick",q:"What makes a mock most useful?",o:["Doing many quickly","A short honest review with one thing to fix","Picking easy problems"],a:1,why:"The review turns a mock into a plan."},
{k:"pick",q:"You don't remember a library function in a mock. Best move?",o:["Look it up","Say what it should do and write a small version or ask","Give up"],a:1,why:"It mirrors the real interview, where you'd explain and ask."}]});
// More interview questions, so every lesson has at least four.
MORE({id:"method.stuck",q:[{q:"You've been stuck for five minutes in an interview. What do you do?",a:`<p>Say where you are: what you've tried and why it doesn't work. Then use a fixed move: work small cases by hand and look for a pattern, solve a simpler version (drop a constraint), or go back to the brute force and look for repeated work. If a hint comes, take it and build on it out loud. Silence is the only bad option.</p>`}]});
MORE({id:"method.testing",q:[{q:"How do you test your code in an interview when you can't run it?",a:`<p>Dry-run it: pick a small example, go line by line, and write down the variables after each step. Then run the edge cases (empty, one item, duplicates, negatives, the largest input) through the same way. State what you expect before you trace, so a mismatch is obvious.</p>`}]});
MORE({id:"method.process",q:[{q:"What should you ask a recruiter before the interviews start?",a:`<p>Which rounds there are and in what order, how long each is, which languages are allowed, whether coding is in a shared editor or an IDE, whether there's a system-design or behavioural round, and what level you're being considered for. The answers tell you what to practise.</p>`}]});
MORE({id:"method.rubric",q:[{q:"What do interviewers score besides getting the right answer?",a:`<p>Usually four things: problem solving (approach and trade-offs, explained), coding (correct, clean, readable), verification (testing and finding your own bugs) and communication (could they follow you, did you take hints well). A correct but silent, untested solution often scores lower than a clear, tested one.</p>`}]});
MORE({id:"method.learn",q:[{q:"How would you prepare for coding interviews in eight weeks?",a:`<p>Learn the core patterns in order (arrays and hashing, two pointers, windows, stacks, binary search, trees, graphs, heaps, DP), a few problems per pattern each week. Re-solve problems from a blank page after 3, 10 and 30 days. Keep a log of what you missed and why. From week four, add a timed mock every week and review it.</p>`}]});
MORE({id:"method.edgecases",q:[{q:"Which edge cases do you check for a function that takes a string?",a:`<p>Empty string, one character, all the same character, spaces only or leading/trailing spaces, upper and lower case, punctuation and digits, non-ASCII characters if relevant, and a very long string (performance). Then decide and say what each should return.</p>`}]});
MORE({id:"method.mock",q:[{q:"How do you review a mock interview afterwards?",a:`<p>Straight away, score the four rubric areas honestly, note where time went (understanding, coding, debugging), and write one concrete thing to fix next time. Re-solve the problem cleanly the next day. Over several mocks, the notes show which skill to practise.</p>`}]});
}
