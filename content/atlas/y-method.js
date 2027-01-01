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
chk:[{k:"pick",q:"Where do your step-6 tests come from?",o:["Random inputs that you pick after coding","The examples you worked out in step 2","The inputs that the interviewer suggests"],a:1,why:"The hand-worked examples from step 2 become your dry-run tests, so nothing is wasted."},
{k:"pick",q:"You've just heard the problem. What comes first?",o:["Write the function header, so that there is some progress","Repeat it in your own words and ask about edge cases","Think of the fastest algorithm you know and state its Big-O"],a:1,why:"Step 1 is Understand: confirm inputs, outputs and edge cases before anything else."}]});

MORE({id:"method.thinkaloud",
obj:["Narrate your reasoning in short, useful sentences instead of going silent","Use the brute force → waste → better idea sentence pattern","Ask a clarifying question without sounding unsure"],
lead:`<p>The interviewer can't see inside your head. If you sit silently for three minutes and then produce the right answer, they have learned very little about how you think, and thinking is what they are scoring. If you're silent and stuck, they can't help you.</p>
<p>Thinking out loud isn't a running commentary of every keystroke. It's <b>signposting</b>: what you're trying, why, and what you'll check. A good rhythm is one sentence before each block of code and one after each test.</p>`,
ex0:[{t:"Silent versus signposted",h:`${tr(["Moment","Silent candidate","Signposted candidate"],[["Start","(types immediately)","\"So I return the count of pairs. Can values repeat?\""],["Idea","(stares)","\"Brute force is every pair, O(n²). The waste is re-searching for the partner.\""],["Better","(types)","\"I'll keep counts in a dict, so each lookup is O(1).\""],["Test","\"Done.\"","\"Let me run [1, 5, 7, −1, 5] with k = 6: I expect 3.\""]])}`}],
pit:["Narrating what you type (\"now I write for i in range…\") instead of why.","Going silent when stuck: say what you're considering and what's blocking you.","Talking so much you never write code: aim for a sentence, then code."],
chk:[{k:"pick",q:"Mia says what she wants to do, and why, before she types it. Leo types in silence, and gives exactly the same reasons at the end. What can only Mia get?",o:["Points for her good reasons","A hint before a mistake is in the code","Nothing: Leo gets the same in the end"],a:1,why:R`Leo's reasons count too: the interviewer hears them in the end, and writes them down. But while he types, nobody knows what he's planning, so nobody can warn him. When Mia says "I'll sort the list first", the answer may be: "Do we still need the order?" Then she drops one sentence, not ten lines of code.`},
{k:"pick",q:"You're stuck for a minute. Best move?",o:["Start on a different approach without saying so","Say what you've tried and what's blocking you","Ask \"Any hints?\" and wait for the interviewer to help"],a:1,why:"It lets the interviewer give a small hint, and stuck-but-communicating still scores well."}]});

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
chk:[{k:"val",q:`About how many times does this loop run for n = 1,024?<pre><code>while n > 1:
    n //= 2</code></pre>`,a:"10",why:"Halving 1,024 reaches 1 after 10 steps (2¹⁰ = 1,024): O(log n)."},
{k:"pick",q:"What is the Big-O of a loop over n items with a loop over the same n items inside it?",o:["O(n)","O(2n)","O(n²)"],a:2,why:"Nested loops multiply: n × n."},
{k:"pick",q:"n can be 100,000. Which complexity is safe in about a second?",o:["O(n²), as in two nested loops","O(n log n), as in sorting a list","O(2ⁿ), as in trying all subsets"],a:1,why:"n log n ≈ 1.7 million steps; n² = 10¹⁰ is far too slow."}]});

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
chk:[{k:"val",q:"Ways to climb 5 stairs (1 or 2 steps at a time)?",a:"8",why:"3 + 5 = 8: the ways for 3 and 4 stairs added together."},
{k:"pick",q:"You can't see the pattern. Best first move?",o:["Write the answers for n = 1, 2, 3, 4 in a table","Code a first guess and change it until the tests pass","Think quietly until you remember a similar problem"],a:0,why:"Small cases in a table make the pattern visible."}]});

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
chk:[{k:"out",q:`What does this print?<pre><code>def last(xs):
    return xs[len(xs)]
try:
    print(last([1, 2]))
except IndexError:
    print("bug")</code></pre>`,a:"bug",why:"The last index is len(xs) − 1; xs[len(xs)] is out of range."},
{k:"pick",q:"Which input is most likely to break a function that starts <code>best = 0</code> to find a maximum?",o:["[1, 2, 3]","[-3, -1]","[0, 5]"],a:1,why:"With only negative numbers the true maximum is below the starting value 0."}]});

MORE({id:"method.process",
obj:["Describe the usual stages of a tech hiring process","Know what each round type is testing","Plan your preparation around the rounds you'll face"],
lead:`<p>Most tech hiring follows the same shape: a recruiter call, one or two screening rounds (often a coding problem online), then an "onsite" loop of four to six interviews, often in one day, then a decision. Knowing the shape lets you prepare for the right things in the right order.</p>
<p>Each round tests something different: coding rounds test problem solving and clean code; design rounds test how you build bigger systems; behavioural rounds test how you work with people. Being great at one doesn't make up for being unprepared for another.</p>`,
ex0:[{t:"A typical loop and what it checks",h:`${tr(["Stage","Length","What they look for"],[["Recruiter call","20–30 min","fit, level, salary range, timeline"],["Online assessment","60–90 min","2–4 problems, correctness on hidden tests"],["Phone screen","45–60 min","one coding problem, talking through it"],["Onsite: coding × 2","45 min each","problem solving, code quality, testing"],["Onsite: system design","45–60 min","requirements, trade-offs, scaling (mid-level and up)"],["Onsite: behavioural","45 min","ownership, conflict, impact (STAR stories)"]])}`}],
pit:["Preparing only for coding when the loop also has design and behavioural rounds.","Not asking the recruiter which round types to expect and which language is allowed.","Treating the online assessment casually: it's often the strictest filter."],
chk:[{k:"pick",q:"An online coding test is due in 5 days. If you pass, a design interview follows three weeks later, and it counts more. You need about 4 evenings of practice for coding and 10 for design. How do you plan?",o:["First 10 evenings of design, then 4 of coding","One evening of coding, one of design, and so on","First 4 evenings of coding, then 10 of design"],a:2,why:"If you fail the test, there is no design interview, however much it counts. So the 4 evenings before the test go into coding, and the three weeks after it are enough for design. Taking turns sounds fair, but then only 2 evenings of coding come before the test. That's why you ask early which rounds there are, and in which order."},
{k:"pick",q:"What's the best source for which rounds you'll face?",o:["Guess from forums","Ask your recruiter","Assume it's all coding"],a:1,why:"Recruiters will tell you the round types and often how to prepare."}]});

MORE({id:"method.rubric",
obj:["Name the five things interviewers usually score","See why talking, testing and clean code matter as much as the right answer","Check your own practice against the rubric"],
lead:`<p>After the round, the interviewer fills in a form. It usually scores five things: <b>problem solving</b> (did you find a good approach and explain it?), <b>coding</b> (is it correct, clean and readable?), <b>verification</b> (did you test it and find your own bugs?), <b>communication</b> (could they follow you?) and <b>complexity</b> (do you know what your solution costs?). Some companies put the last one under problem solving.</p>
<p>That's why a candidate with a slightly slower solution who explains clearly and tests carefully can beat one who silently writes the optimal code with a bug. Practise all five, not just getting to "accepted".</p>`,
ex0:[{t:"Two candidates, one rubric",h:`${tr(["Area","Candidate A (fast, silent)","Candidate B (clear, tested)"],[["Problem solving","optimal, never explained","brute force → optimal, explained"],["Coding","one-letter names","clear names, small functions"],["Verification","didn't test; bug found by interviewer","dry run found and fixed own bug"],["Communication","silent","signposted every step"],["Likely result","lean no","hire"]])}`}],
pit:["Treating \"it passes\" as the only goal.","Single-letter variable names everywhere: readability is scored.","Never stating the final time and space complexity."],
chk:[{k:"pick",q:"You play the interviewer for two friends and give each of them the five scores. Both hand in the same code, letter for letter. How many of the scores can still be different?",o:["None of them","Only one of them: communication","Most of them, such as testing"],a:2,why:"The code alone decides only one of the five scores. Did they find the idea by themselves? Did they test it out loud? Do they know what it costs? Could you follow them? With the same code, all of that can still be different. So it isn't only about how well somebody talks."},
{k:"pick",q:"You find a bug in your own code during a dry run. How does that look to the interviewer?",o:["Bad: a bug counts against your coding score","Good: it earns points for verification","Neutral: only the final code is scored"],a:1,why:"Finding and fixing your own bug is exactly what the verification score rewards."}]});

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
chk:[{k:"pick",q:"For the next two weeks you have only half of your usual time. Your plan was one new problem every evening, plus the old ones that come back. How do you shorten it?",o:["Keep the old ones, and start nothing new","Keep the new ones, and let the old ones wait","Keep both, but only read the old solutions"],a:0,why:"If you don't come back to a problem, it fades: a few weeks later you can't write it any more, and most of the time you put into it is lost. A new one can wait, because you can't forget what you haven't learned yet. Only reading the old solutions is quicker, but it shows that you recognise them, not that you can write them yourself."},
{k:"pick",q:"When is the best time to review?",o:["Straight after solving, while every step is still clear","Just as you're starting to forget, with growing gaps","When the same problem happens to come up again"],a:1,why:"Spaced reviews at growing intervals keep the memory with the least total effort."}]});

MORE({id:"method.recognise",
obj:["Map words in the problem to the technique they usually signal","Use the input size to rule techniques in or out","Explain why the pattern fits instead of just naming it"],
lead:`<p>Problems are written in a code. "Sorted array" usually means binary search or two pointers. "Longest substring with…" means a sliding window. "Top k" means a heap. "All combinations" means backtracking. "Shortest path in a grid" means BFS. Learning the code turns a blank stare into a short list of candidates.</p>
<p>The input size is a second clue. n up to 20 allows trying every subset (2ⁿ); n up to 10⁵ needs O(n log n) or better. Combine the two clues, then <b>check the pattern on an example</b> before coding.</p>`,
ex0:[{t:"From problem words to a technique",h:`${tr(["Words in the problem","Likely technique","Why"],[["sorted, find pair","two pointers","move ends inward based on the sum"],["longest / shortest substring","sliding window","grow right, shrink left"],["top k, k-th largest","heap of size k","O(n log k)"],["all subsets / permutations","backtracking","choose, explore, un-choose"],["minimum steps, grid","BFS","first time you reach it is shortest"],["count ways, min cost, overlapping","dynamic programming","reuse sub-answers"]])}`}],
pit:["Naming a pattern without checking it works on an example.","Forcing a favourite pattern onto every problem.","Ignoring the constraints: they often tell you the target complexity."],
chk:[{k:"pick",q:"n ≤ 20 and you must try every combination. Is 2ⁿ OK?",o:["Yes: 2²⁰ is only about a million","No: 2²⁰ is already much too large"],a:0,why:"2²⁰ = 1,048,576, and a loop over a million combinations runs fast."},
{k:"pick",q:"\"Find the length of the longest substring without repeating characters.\" Which technique?",o:["Heap","Sliding window","Backtracking"],a:1,why:"Longest contiguous substring with a condition is the sliding-window signature."}]});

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
{k:"pick",q:"Which is NOT on the list edge-case checklist?",o:["A list that's already sorted or reversed","A list with only one item","The example from the problem statement"],a:2,why:"Empty, single, all-same, negatives, zero, sorted and very large are the usual checks. The example from the statement is the happy path: your code was shaped around it."}]});

MORE({id:"method.mock",
obj:["Run a timed mock under realistic conditions","Review a mock with a short scorecard","Turn each mock's weak spot into the next week's practice"],
lead:`<p>Solving problems at your desk with music on, no clock and no one watching is a different skill from solving them in 45 minutes while talking. Mocks close that gap. Treat a mock like the real thing: a timer, talking out loud, no looking things up.</p>
<p>The value is in the <b>review</b>. Straight after, score yourself on the five rubric areas and write one thing to fix. Over a few weeks the scorecards show exactly where your time should go.</p>`,
ex0:[{t:"A mock scorecard over three weeks",h:`${tr(["Week","Solved in time?","Explained?","Tested?","Fix next"],[["1","no (ran out at 40 min)","yes","no","use the 6-step timings"],["2","yes","yes","partly","dry-run before saying done"],["3","yes","yes","yes","practise harder design problems"]])}`}],
pit:["Pausing the timer or looking up syntax during a mock.","Skipping the review: the mock alone teaches little.","Only doing mocks on topics you're already good at."],
chk:[{k:"pick",q:"In a mock, you get stuck and finish nothing. Your partner leaves, and a minute later, alone at your desk, you see the solution. What should you practise?",o:["Solving more problems of this kind at your desk","Solving out loud, with a clock and a listener","Learning the technique behind this problem again"],a:1,why:"You had the knowledge: alone, you saw the solution at once. What failed was using it while a clock runs and somebody watches, and you can only practise that with a clock and a listener. More problems at your desk train what you can do already."},
{k:"pick",q:"You don't remember a library function in a mock. Best move?",o:["Look it up, since exact syntax isn't what's being tested","Say what it should do and write a small version or ask","Type your best guess and move on without a word"],a:1,why:"It mirrors the real interview, where you'd explain and ask."}]});
// More interview questions, so every lesson has at least four.
MORE({id:"method.stuck",q:[{q:R`Your solution is O(n log n), and the interviewer asks: "Can you do better?" You don't see how. What do you do?`,a:R`<p>I ask two questions out loud. What is the best that's possible at all? And which step of my solution costs more than that?</p>
<p>Say the task is "does any number appear twice?", and I sort the list and compare neighbours. If all the numbers are different, I have to read every one of them to know it. So no solution can beat O(n). Comparing the neighbours is O(n) already. Only the sort costs more. Now the question is much smaller: what do I need the order for? Only to bring equal numbers together. A set finds them without sorting, in O(n) on average, and it costs O(n) extra memory.</p>
<p>If I still see nothing, I say what I know: "The limit is O(n), and only the sort keeps me above it." Then the interviewer knows exactly where a hint would help.</p>`,f:[["How do you find out what the best possible cost is?","Ask what every solution has to do. It has to read the input, so O(n), unless the input is prepared, for example sorted. And it has to write the answer: n items have 2ⁿ subsets, so if you must list them all, nothing can be faster than that. This is only a lower limit, and you can't always reach it: sorting by comparing needs more than O(n) in general."],["What if your solution is at that limit already?","Say so, and give the reason. Then look at the memory: do you need the whole list of results, or only the last one or two?"]]}]});
MORE({id:"method.testing",q:[{q:"How do you test your code in an interview when you can't run it?",a:`<p>Dry-run it: pick a small example, go line by line, and write down the variables after each step. Then run the edge cases (empty, one item, duplicates, negatives, the largest input) through the same way. State what you expect before you trace, so a mismatch is obvious.</p>`}]});
MORE({id:"method.process",q:[{q:"The team works in Java, but you're fastest in Python. Which language do you choose for the coding round?",a:R`<p>Python, if the recruiter says that the choice is mine. Most coding rounds test how I solve a problem, and every minute I spend remembering syntax is a minute less for thinking and testing.</p>
<p>The language also decides how much I have to write. In Python, <code>Counter(word)</code> counts the letters of a word in one line. In Java, that's usually a map and a loop. In a round of 45 minutes, such lines add up.</p>
<p>There are exceptions. If I have to extend an existing Java project, or if the job asks for deep Java knowledge, I use Java and practise it beforehand. So I ask the recruiter early: "May I choose the language in every round?"</p>`,f:[["What should you know about Python's shortcuts before you use them?","What they cost: <code>x in numbers</code> is O(n) for a list, and O(1) on average for a set. A slice copies its items, and <code>sorted</code> takes O(n log n). The interviewer may ask about any of them."],["The interviewer doesn't know your language well. What do you change?",R`Write plain code, and say what the special parts do: "<code>defaultdict(list)</code> makes an empty list when a key is new." A clever line that needs a long explanation costs more time than it saves.`]]}]});
MORE({id:"method.rubric",q:[{q:R`Your code works, and ten minutes are left. The interviewer asks: "And if the list had a billion names?" What do they want to see?`,a:R`<p>Whether I know which part of my solution breaks first. They rarely want a new program. It's usually a good sign: the first part is done.</p>
<p>I go through my code out loud. Say it counts with a loop and a dict how often each name appears. The loop is fine: it needs one name at a time, so they can come from a file. The dict is the question. With only 5,000 different names, it stays small. But if nearly every name is different, it needs roughly 100 GB, too much for an ordinary machine. Then I'd split the names into smaller files by their hash, so that equal names land in the same file, and count one file after the other.</p>
<p>Then I ask: "Shall I write this, or is the idea enough?" "I'd take more servers" would say nothing, because it doesn't name the part that breaks.</p>`,f:[["You have no idea how to repair it. What do you say?",R`Name the part that breaks: "The dict won't fit into memory any more." That's half of the answer, and the interviewer can give you a hint from there. "I don't know" alone gives them nothing to write down.`],[R`They ask one "what if" after another, until you don't know any more. Have you failed?`,"No. Many interviewers go on until they find the place where your knowledge ends, because that shows them your level. Say openly where you start to guess, and give a reason for your guess: sounding certain and being wrong does far more harm."]]}]});
MORE({id:"method.learn",q:[{q:"You solve most medium problems, but you need 50 minutes instead of 25. How do you get faster?",a:R`<p>Not by typing faster. First I find out where the time goes. In my next five problems, I note the minutes at four points: I've understood the task, I have the idea, the code is written, it's right.</p>
<p>Then I practise only the slowest part. Say the idea alone takes me 25 minutes. So I take ten new problems, five minutes for each, and only name the pattern, the reason and the cost. That's ten tries at my weak spot in the time of one whole problem.</p>
<p>If writing is slow, I practise the pieces that come up again and again until they need no thought: BFS, binary search, a sliding window. If looking for mistakes takes longest, I stop guessing and go through a small example, line by line, with the values on paper.</p>
<p>With a new pattern, I leave the clock off at first. Right comes before fast.</p>`,f:[["And if most of the time goes into understanding the task?","Then I practise exactly that. I read a new task, say in my own words what goes in, what comes out and how big it can get, and solve one tiny example by hand. Then I stop and take the next task. One that I've only half understood costs much more time later."],["Now you finish in 25 minutes, but one solution in three has a mistake in it. What do you change?",R`I give some of the time back. Before I say "done", I spend two or three minutes on a small example and on the awkward inputs: an empty list, a single item, all items the same. A right solution after 28 minutes usually counts for more than a wrong one after 25.`]]}]});
MORE({id:"method.edgecases",q:[{q:"Which edge cases do you check for a function that takes a string?",a:`<p>Empty string, one character, all the same character, spaces only or leading/trailing spaces, upper and lower case, punctuation and digits, non-ASCII characters if relevant, and a very long string (performance). Then decide and say what each should return.</p>`}]});
MORE({id:"method.mock",q:[{q:R`Three mocks in a row end with the same note: "didn't test the code". What do you change?`,a:R`<p>I stop doing mocks for a few days and work on this one thing. But first I look for the cause, because the same note can mean two things. How much time was left when the code was finished?</p>
<ul><li><b>None.</b> Then testing isn't my weak point. An earlier part took too long, so I practise that one.</li>
<li><b>Enough, but I said "done" at once.</b> Then I practise the test alone. A mock gives me only one chance for it, at the end, when I'm tired. So I take five problems that I've already solved, and do only the last five minutes of each: go through one example line by line, then try the empty input. That's five chances in less than half an hour.</li></ul>
<p>I also tie the step to something that always happens: under the last line of code, I write "Tests:". The next mock shows whether it worked.</p>`,f:[["What if every mock shows a different weakness?","Look for what they share. Often it's the clock: if the approach takes too long, the code gets rushed and the test falls away. If they share nothing, take the one that cost you the most. One new habit can survive the pressure of an interview. Three at once usually can't."],["When do you stop working on a weakness?","When it stays away in two or three mocks in a row, with new problems and without a reminder on your desk. Then take the next note from the scorecard."]]}]});
}
