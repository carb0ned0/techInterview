// Interview method, in the lesson layout: the opening problem (hook), Test yourself
// (multiple choice mixed with "what does this print?" and code questions), the Learn exercise (exr),
// summary and glossary, and the best video found for each lesson (vbest) with more from the same teacher.
var TEACH = Object.assign(typeof TEACH !== "undefined" ? TEACH : {}, {
  "Anthony D. Mays": { w: "a former Google software engineer who now coaches candidates full time; his videos break interviews into concrete, repeatable steps.",
    l: [["Anthony D. Mays on YouTube", "https://www.youtube.com/@AnthonyDMays", "mock interviews and walkthroughs of the same method on real problems"]] },
  "Life at Google": { w: "Google's own careers channel: real Google engineers showing how their interviews run and what interviewers listen for.",
    l: [["Google's interview tips", "https://www.google.com/about/careers/applications/interview-tips/", "what Google says it assesses, straight from the hiring team"],
        ["Google Tech Dev Guide", "https://techdevguide.withgoogle.com/", "free practice problems and learning paths from Google"]] },
  "HackerRank": { w: "the Cracking the Coding Interview tutorial series on HackerRank is taught by Gayle Laakmann McDowell, the author of the book and a former Google interviewer.",
    l: [["Cracking the Coding Interview tutorials on HackerRank", "https://www.hackerrank.com/domains/tutorials/cracking-the-coding-interview", "the whole video series, each topic paired with a practice problem"],
        ["Cracking the Coding Skills (one-page PDF)", "https://www.crackingthecodinginterview.com/uploads/6/5/2/8/6528028/cracking_the_coding_skills_-_v6.pdf", "Gayle's problem-solving flowchart: listen, example, brute force, optimise, walk through, code, test"]] },
  "Clément Mihailescu": { w: "a former Google and Facebook software engineer and co-founder of AlgoExpert, who has run and recorded hundreds of practice interviews.",
    l: [["Clément Mihailescu on YouTube", "https://www.youtube.com/@clem", "mock interviews, interview tips and walkthroughs"]] },
  "Silicon Valley Code Camp": { w: "this talk is given by Gayle Laakmann McDowell, author of Cracking the Coding Interview and a former Google interviewer and hiring committee member.",
    l: [["Gayle Laakmann McDowell's site", "https://www.gayle.com/", "her books, talks and articles on tech hiring"],
        ["Cracking the Soft Skills (one-page PDF)", "https://www.crackingthecodinginterview.com/uploads/6/5/2/8/6528028/cracking_the_soft_skills_-_v6.pdf", "her cheat sheet for the behavioural side of the loop"]] },
  "NeetCodeIO": { w: "the second channel of NeetCode (Navdeep Singh), a former Google engineer whose free roadmap and solutions are among the most used interview resources.",
    l: [["The NeetCode roadmap", "https://neetcode.io/roadmap", "problems grouped by pattern, in the order to learn them"],
        ["NeetCode practice lists", "https://neetcode.io/practice", "the curated problem lists with video solutions"]] },
  "NeetCode": { w: "Navdeep Singh, a former Google engineer whose free roadmap and video solutions are among the most used interview resources.",
    l: [["The NeetCode roadmap", "https://neetcode.io/roadmap", "problems grouped by pattern, in the order to learn them"]] },
  "Ashish Pratap Singh": { w: "a former Amazon engineer who runs AlgoMaster, a widely read newsletter and course on coding patterns and system design.",
    l: [["LeetCode was HARD until I learned these 15 patterns (article)", "https://blog.algomaster.io/p/15-leetcode-patterns", "the video's patterns written up, with example problems for each"],
        ["AlgoMaster", "https://algomaster.io", "his pattern-by-pattern practice lists"]] },
  "take U forward": { w: "Raj Vikramaditya (Striver), a software engineer whose free A2Z DSA course and sheet are used by a very large number of students.",
    l: [["Striver's A2Z DSA sheet", "https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2", "the full free course, topic by topic, with articles and videos"]] },
});
{
MORE({id:"method.framework",
hook:{s:`<p>The interviewer reads: "Return the index of the first character in a string that doesn't repeat." It looks easy, so you start typing straight away. Eight minutes later you notice you never asked what to return when every character repeats, your two nested loops are O(n²), and you haven't said a word. The interviewer's note says: "jumped into code, needed prompting".</p>`,
 q:`What should you do in the first minutes, and after them, so this never happens?`,
 a:`a six-step routine (understand, examples, brute force, optimise, code, test) that tells you what to do and what to say at every moment of a 45-minute round, even when you're nervous.`},
mcq:[["You've just heard the problem. What comes first?",["Say the brute force and its Big-O, so that there's a baseline","Repeat it in your own words and ask about inputs and edge cases","Pick the pattern that fits and agree a plan with the interviewer"],1,"Step 1 is Understand: say it back, then ask about the input, the edge cases and what to return. A wrong assumption here wastes every later minute, and the questions themselves show the interviewer you think before you type."],
 ["Why say the brute force out loud even when you can tell it's too slow?",["You have to code it in full before you may improve it","It gives a correct baseline and shows the waste to remove","The score counts how many different solutions you name"],1,"It also proves that you understand the problem. The brute force is the starting point of step 4: you optimise by naming what it repeats. And a correct slow answer beats an unfinished clever one."],
 ["In a 45-minute round, roughly where should the time go?",["Spend about 3 minutes understanding and planning, 35 coding, 2 testing, 5 on follow-ups","Spend about 15 minutes understanding and planning, 15 coding, 5 testing, 10 on follow-ups","Spend about 25 minutes understanding and planning, 10 coding, 5 testing, 5 on follow-ups"],1,"In the lesson's table, the first four steps (understand, examples, brute force, plan) take 11 to 17 minutes together, the code 10 to 15 and a real test 3 to 5. With an agreed plan the code goes faster, and the rest of the time is for follow-up questions."],
 ["What is comment-first coding?",["Writing the plan as comments, then the code under each one","Writing one comment at the top that lists inputs and outputs","Writing a comment for each hard part and coding the rest first"],0,"The comments are the agreed plan. They keep you on track, let the interviewer follow along, and make it obvious if a step is missing."],
 {k:"out",code:R`from collections import Counter

def first_unique(s):
    counts = Counter(s)
    for i, ch in enumerate(s):
        if counts[ch] == 1:
            return i
    return -1

print(first_unique("swiss"), first_unique("aabb"))`,a:"1 -1",why:"In \"swiss\" the counts are s: 3, w: 1, i: 1, so the first character with count 1 is <code>w</code> at index 1. In \"aabb\" nothing appears once, so it returns the agreed −1 (the answer to a step-1 question)."},
 {k:"out",code:R`nums, target = [3, 2, 4], 6
seen = {}
for j, x in enumerate(nums):
    if target - x in seen:
        print("pair", seen[target - x], j)
        break
    seen[x] = j
    print("saw", x)`,a:"saw 3\nsaw 2\npair 1 2",why:"3 needs 3, which isn't stored yet, so 3 is saved. 2 needs 4: not there, save 2. 4 needs 2, which was saved at index 1, so the pair is (1, 2). Checking <i>before</i> saving stops 3 from pairing with itself."},
 {k:"val",q:"This is the brute force for two-sum. How many times does <code>count += 1</code> run?",code:R`nums = [4, 1, 5, 2, 3]
count = 0
for i in range(len(nums)):
    for j in range(i + 1, len(nums)):
        count += 1`,a:"10",ev:"count",why:"Every pair i &lt; j once: 4 + 3 + 2 + 1 = 10, which is n(n − 1)/2. That grows like n², the number you say in step 3."},
 {k:"pick",q:"<code>two_sum([3, 2, 4], 6)</code> returns <code>[0, 0]</code>. Which line causes it?",code:R`def two_sum(nums, target):
    seen = {}
    for j, x in enumerate(nums):
        seen[x] = j
        if target - x in seen:
            return [seen[target - x], j]
    return []`,o:["line 3","line 4","line 5","line 6"],a:1,why:"Line 4 stores the current number before looking for its partner, so 3 finds itself (3 + 3 = 6). Swap the order: check first, then store. A dry run in step 6 catches this in seconds."}],
sum:`<p>People get stuck when they try to jump from the question straight to perfect code. A routine that you follow every time prevents that: <b>understand</b> (restate, ask about inputs and edge cases), <b>examples</b> (two or three, one tricky), <b>brute force</b> (say it with its Big-O), <b>optimise</b> (name the waste and the tool that removes it, then agree the plan), <b>code</b> (comments first, narrate) and <b>test</b> (trace an example line by line, then the edge cases).</p><p>Each step produces something the next one uses: your questions shape the examples, the examples become the tests, and the brute force shows what to optimise. Because every step has a sentence you can say, you're never silent, and the interviewer can see your thinking even before the code works.</p>`,
gl:[["clarifying question","A question about the input or output (size, empty input, duplicates, what to return) asked before solving."],["brute force","The simplest correct solution, usually trying every possibility. Said first, with its Big-O."],["bottleneck","The part of a solution that dominates its running time, such as an inner loop that searches."],["optimise","Remove the repeated or wasted work of the brute force, often with a better data structure."],["comment-first coding","Writing the agreed plan as comments, then filling in code under each one."],["dry run","Stepping through code by hand on a concrete input, writing down each variable."],["edge case","An input at the boundary of what's allowed (empty, one item, all equal, negative) that often breaks code."]],
exr:"xa1",
vbest:{y:"Q4C3ZRJLnac",t:"How to Solve ANY Coding Interview Question in 6 Steps",c:"Anthony D. Mays",m:"12:33"},
vmore:[["Anthony D. Mays on YouTube","https://www.youtube.com/@AnthonyDMays","more walkthroughs of the same steps on real problems"],["Cracking the Coding Skills (one-page PDF)","https://www.crackingthecodinginterview.com/uploads/6/5/2/8/6528028/cracking_the_coding_skills_-_v6.pdf","Gayle Laakmann McDowell's flowchart of the same method, with her optimisation tricks"]]});

MORE({id:"method.thinkaloud",
hook:{s:`<p>You're asked whether a list holds two numbers that add up to a target. After a minute you see the trick in your head, code it in silence, and it works first time. The feedback a week later: "Correct code, but we couldn't follow how the candidate got there. Leaning no hire."</p>`,
 q:`How can a correct solution still get a weak score?`,
 a:`interviewers score the reasoning they can hear. You'll learn what to say at each step, how to narrate decisions instead of keystrokes, and how to stay audible (and helpable) when you're stuck.`},
mcq:[["Which sentence helps the interviewer most?",["\"I'll write a loop over i, and inside it a second loop over j.\"","\"Searching for the partner is the slow part, so I'll keep a dict.\"","\"I've seen this kind of problem: the answer is a hash map.\""],1,"It names the waste and the fix. That reasoning is what gets written down and scored."],
 ["You've been stuck for a minute. What's the best move?",["Keep thinking in silence until you have a full idea","Say what you've tried and exactly what's blocking you","Say you're stuck and ask which technique to use"],1,"A precise statement of where you're stuck lets the interviewer give a small hint, and stuck-but-communicating still scores well."],
 ["You need half a minute to think. What do you say?",["\"Hmm, okay, so… let me see… wait… maybe if…\"","\"Let me think for 30 seconds, then I'll share what I found.\"","\"Sorry, I really should know this. I'm a bit nervous today.\""],1,"Asking for the time out loud turns silence into a plan. Then share the result, even if it's \"that didn't work, because…\"."],
 ["When is the best moment to check in with \"Does this approach sound good?\"",["Once the code works on the first example","After stating the plan and its Big-O, before coding","Whenever the interviewer has been quiet for a while"],1,"Checking in before you code means a wrong direction costs a sentence, not ten minutes. It's confident, not unsure."],
 {k:"out",code:R`nums, k = [1, 5, 7, -1, 5], 6
seen, pairs = {}, 0
for x in nums:
    pairs += seen.get(k - x, 0)
    seen[x] = seen.get(x, 0) + 1
print(pairs, seen[5])`,a:"3 2",why:"Say it as you trace: 1 has no partner yet; 5 pairs with the 1; 7 needs −1, not seen; −1 pairs with the 7; the second 5 pairs with the 1 again. That's 3 pairs, and 5 was seen twice."},
 {k:"out",code:R`nums = [-2, 1, -3, 4, -1, 2]
best = here = nums[0]
for x in nums[1:]:
    here = max(x, here + x)
    best = max(best, here)
print(best, here)`,a:"5 5",why:"<code>here</code> is the best sum ending at the current number: −2, 1, −2, 4, 3, 5. The sentence to say is \"either extend the run or start again here, whichever is bigger\". The best seen is 5."},
 {k:"val",q:"You say this slow version first. What does it return here?",code:R`def has_dup_slow(nums):
    checks = 0
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            checks += 1
            if nums[i] == nums[j]:
                return True, checks
    return False, checks

answer = has_dup_slow([4, 8, 15, 16, 23, 42])`,a:["(False, 15)","False, 15","False 15"],ev:"answer",why:"No duplicates, so every pair is compared: 6 × 5 / 2 = 15. That count is your cue to say \"this is O(n²), and the waste is re-checking values I've already seen\"."},
 {k:"pick",q:"You narrate: \"for each value I only need to remember one number.\" For this check to be right, what must <code>last[x]</code> hold?",code:R`def dup_within(nums, k):
    last = {}
    for i, x in enumerate(nums):
        if x in last and i - last[x] <= k:
            return True
        last[x] = i
    return False`,o:["The first index where x appeared","The most recent index where x appeared","How many times x has appeared"],a:1,why:"The closest earlier copy is the most recent one, so overwriting <code>last[x] = i</code> every time is exactly right. Saying that out loud also proves to the interviewer why the code is correct."}],
sum:`<p>The interviewer can only give you credit for thinking they can hear. Thinking out loud doesn't mean narrating keystrokes; it means sharing <b>decisions with reasons</b>: "I'll use a dict because I need fast lookups." The most useful pattern is <b>brute force → the waste → the better idea</b>, said before you write code, followed by a quick check-in.</p><p>When you're stuck, say exactly where ("I can't see how to avoid the second loop"), or ask for 30 seconds of quiet and then report what you found. One idea at a time: finish it or drop it out loud, saying why. Done well, talking turns the interviewer into a collaborator who can nudge you, and it earns points even before the code works.</p>`,
gl:[["thinking out loud","Saying your reasoning and decisions as you solve, so the interviewer can follow and help."],["narrating decisions","Saying what you chose and why, rather than describing what you type."],["check-in","A short question to the interviewer (\"Does this sound good?\") before committing to a plan."],["signal","Evidence an interviewer can write down about your skills, such as a clear trade-off you explained."],["targeted question","A specific question about where you're stuck, instead of a general \"any hints?\"."]],
exr:"xa2",
vbest:{y:"XKu_SEDAykw",t:"How to: Work at Google — Example Coding/Engineering Interview",c:"Life at Google",m:"24:02"},
vmore:[["Google's interview tips","https://www.google.com/about/careers/applications/interview-tips/","Google's own advice, including explaining your thought process"],["How to solve a Google coding interview question","https://www.youtube.com/watch?v=Ti5vfu9arXQ","a second worked example from the same channel"]]});

MORE({id:"method.bigo",
hook:{s:`<p>Your solution passes the three examples instantly. Then the interviewer says: "In production this list has a million users." Inside your loop is <code>if user in seen_list</code>, which scans the whole list each time. On a million users that's around 10¹² steps: many hours of running, not seconds.</p>`,
 q:`How could you have known it was too slow before running it on real data?`,
 a:`Big-O: a way of counting how the work grows with the input size. You'll learn to read it off loops, nested loops and halving loops, spot Python's hidden costs, and use the input limits to guess the complexity the interviewer expects.`},
mcq:[["What is the Big-O of a loop over n items with a loop over the same n items inside it?",["O(n)","O(2n)","O(n²)"],2,"Nested loops multiply: n × n."],
 ["Two separate loops over the list, one after the other. What's the Big-O?",["O(n)","O(n²)","O(log n)"],0,"Steps in sequence add: O(n) + O(n) = O(2n), and constants are dropped, so O(n). Only nesting multiplies."],
 ["n can be 100,000. Which complexity is safe in about a second of Python?",["O(n²), as in two nested loops","O(n log n), as in sorting a list","O(2ⁿ), as in trying all subsets"],1,"n log n is about 1.7 million steps. n² is 10¹⁰, far too slow, and 2ⁿ is impossible."],
 ["Which of these is O(1) on average in Python?",["<code>x in some_list</code>","<code>x in some_set</code>","<code>some_list.pop(0)</code>","<code>s[a:b]</code> (slicing)"],1,"Sets and dicts use hashing, so a lookup is constant on average. Searching a list, popping from the front and slicing all touch many elements."],
 {k:"out",code:R`n, steps = 1000, 0
while n > 1:
    n //= 2
    steps += 1
print(steps)`,a:"9",why:"1000 → 500 → 250 → 125 → 62 → 31 → 15 → 7 → 3 → 1: nine halvings. Halving each time is O(log n): log₂ 1000 ≈ 10."},
 {k:"out",code:R`count = 0
for i in range(4):
    for j in range(i, 4):
        count += 1
print(count)`,a:"10",why:"The inner loop runs 4, 3, 2, 1 times: 10 in total, which is n(n + 1)/2. Even though the inner loop shrinks, the total still grows like n², so it's O(n²)."},
 {k:"val",q:"<code>items</code> has n elements. What is the Big-O of <code>dedupe(items)</code>?",code:R`def dedupe(items):
    result = []
    for x in items:
        if x not in result:
            result.append(x)
    return result`,a:["O(n^2)","O(n²)","n^2","n²","quadratic","O(n*n)"],why:"There's one visible loop, but <code>x not in result</code> scans a list, which is O(n). n iterations × O(n) each = O(n²). Using a set for the membership test makes it O(n)."},
 {k:"pick",q:"<code>a</code> and <code>b</code> are lists of n numbers. Which line makes this O(n²)?",code:R`def common(a, b):
    result = []
    for x in a:
        if x in b:
            result.append(x)
    return result`,o:["line 2","line 3","line 4","line 5"],a:2,why:"<code>x in b</code> searches the list b, O(n), and it runs n times. Convert b to a set first (<code>bs = set(b)</code>) and the whole function is O(n)."}],
sum:`<p>Big-O describes how the work (or memory) grows as the input size n grows, ignoring constant factors. You read it off the code: steps in sequence <b>add</b> (keep the biggest term), nested loops <b>multiply</b>, halving each step gives <b>log n</b>, and recursion costs (number of calls) × (work per call). Space counts too: a dict of n items is O(n) extra memory.</p><p>In Python watch for hidden loops: <code>x in list</code>, <code>list.pop(0)</code>, slicing and string concatenation in a loop all cost O(n) each. Use the input limits as a hint: n ≤ 20 allows exponential search, n ≤ 5,000 allows O(n²), and n around 10⁵–10⁶ needs O(n log n) or better. Interviewers ask for time and space after every solution, so practise saying both.</p>`,
gl:[["Big-O","An upper bound on how running time or memory grows with the input size, ignoring constants."],["O(1)","Constant time: the work doesn't depend on n (a dict lookup, indexing a list)."],["O(log n)","Logarithmic: the problem halves each step (binary search)."],["O(n log n)","The cost of good comparison sorting."],["O(n²)","Quadratic: typically two nested loops over the input."],["space complexity","How much extra memory an algorithm needs as n grows."],["amortised","Averaged over many operations: <code>list.append</code> is sometimes slow (resizing) but O(1) on average."]],
exr:"xa3",
vbest:{y:"v4cd1O4zkGw",t:"Big O Notation",c:"HackerRank",m:"8:37"},
vmore:[["Cracking the Coding Interview tutorials on HackerRank","https://www.hackerrank.com/domains/tutorials/cracking-the-coding-interview","the rest of Gayle Laakmann McDowell's series, each with a practice problem"],["Big-O Notation - For Coding Interviews (NeetCode)","https://www.youtube.com/watch?v=BgLTDT03QtU","a longer second take with many code examples"]]});

MORE({id:"method.stuck",
hook:{s:`<p>The problem: count the ways a string of digits such as <code>"226"</code> can be decoded, if A = 1, B = 2, … Z = 26. You stare at it. Two minutes pass, then four. No formula comes, and the silence is getting loud.</p>`,
 q:`What do you actually do, step by step, when no idea comes?`,
 a:`a fixed ladder of moves for being stuck: work tiny cases by hand, say the brute force, solve a simpler version, use the input's properties, and ask a precise question. Each move gives you something to try and something to say.`},
mcq:[["You can't see the pattern. Best first move?",["Write the answers for n = 1, 2, 3, 4 in a table","Code a first guess and change it until the tests pass","Think quietly until you remember a similar problem"],0,"Small cases in a table make the pattern visible, and you can do it out loud."],
 ["The input is sorted. Which tools should come to mind?",["A heap or a monotonic stack","Binary search or two pointers","BFS or a topological sort"],1,"Sorted order is what makes halving (binary search) and moving two ends toward each other (two pointers) work."],
 ["The problem says n ≤ 20. What does that suggest?",["Trying all 2ⁿ subsets is fine","You need O(n) or better","The problem must be dynamic programming"],0,"2²⁰ is about a million, which is quick. Small limits are a hint that exhaustive search or backtracking is expected."],
 ["Which question to the interviewer is best?",["\"I've thought about it for a while. Could you give me a hint?\"","\"I'm choosing between a heap and sorting. Is one of them right?\"","\"Is there a well-known trick for this kind of problem?\""],1,"A specific question shows how far you got and earns a specific hint."],
 {k:"out",code:R`a, b = 1, 1
seen = [a]
for _ in range(5):
    a, b = b, a + b
    seen.append(a)
print(seen)`,a:"[1, 1, 2, 3, 5, 8]",why:"These are the ways to climb 0, 1, 2, 3, 4, 5 stairs. Listing the small cases (1, 1, 2, 3, 5) is how you spot that each is the sum of the previous two."},
 {k:"out",code:R`row = [1] * 4
for _ in range(2):
    for c in range(1, 4):
        row[c] += row[c - 1]
    print(row)`,a:"[1, 2, 3, 4]\n[1, 3, 6, 10]",why:"Each cell's paths = the cell above (the old value) + the cell to the left (just updated). Filling a tiny grid by hand is exactly how you'd discover this rule."},
 {k:"val",q:"How many ways can <code>\"226\"</code> be decoded?",code:R`def decode_ways(s):
    prev2, prev1 = 1, (1 if s[0] != "0" else 0)
    for i in range(2, len(s) + 1):
        cur = 0
        if s[i - 1] != "0":
            cur += prev1
        if 10 <= int(s[i - 2:i]) <= 26:
            cur += prev2
        prev2, prev1 = prev1, cur
    return prev1`,a:"3",ev:"decode_ways('226')",why:"2-2-6, 22-6 and 2-26. Working \"2\", \"22\", \"226\" by hand shows each answer is (the last digit alone) + (the last two digits together, if 10–26)."},
 {k:"pick",q:"<code>seqs(m)</code> lists every way to climb m stairs. Which observation turns it into a fast loop?",code:R`def seqs(m):
    if m == 0:
        return [[]]
    out = [[1] + s for s in seqs(m - 1)]
    if m >= 2:
        out += [[2] + s for s in seqs(m - 2)]
    return out`,o:["ways(m) = ways(m − 1) + ways(m − 2)","ways(m) = 2 × ways(m − 1)","ways(m) = ways(m − 1) + 2 × ways(m − 2)"],a:0,why:"Every list starts with a 1 (then any way for m − 1) or a 2 (then any way for m − 2). Count instead of listing, and you get the recurrence."}],
sum:`<p>Being stuck is normal; interviewers want to see how you get unstuck. Silent and random is what fails. Work through a ladder of moves, out loud: re-read the constraints; solve a <b>tiny example by hand</b> and write down what you did; state the <b>brute force</b>; <b>find its waste</b> (searching → hash map, re-summing → prefix sums, repeated min → heap); <b>solve a simpler version</b> (no blocks, one dimension, no duplicates) and then extend it.</p><p>The input's properties point to tools: sorted → binary search or two pointers, small n → try everything, grid or links → BFS/DFS, top k → heap. When you ask for help, ask a precise question, and when you get a hint, take it and run with it: that scores far better than staying stuck.</p>`,
gl:[["small cases","Working the answer for n = 0, 1, 2, 3 by hand to reveal a pattern."],["simpler version","The same problem with a constraint removed (no obstacles, no duplicates), solved first and then extended."],["recurrence","A rule that builds an answer from answers to smaller inputs, such as ways(n) = ways(n − 1) + ways(n − 2)."],["data structure tour","Asking of each structure (hash map, stack, heap, tree…) whether it would remove the bottleneck."],["hint","A nudge from the interviewer; taking it well is part of the score."]],
exr:"xa4",
vbest:{y:"WLBcmyNaeKc",t:"What To Do If You're Stuck In A Coding Interview",c:"Clément Mihailescu",m:"9:48"},
vmore:[["Cracking the Coding Skills (one-page PDF)","https://www.crackingthecodinginterview.com/uploads/6/5/2/8/6528028/cracking_the_coding_skills_-_v6.pdf","the five unsticking approaches: bottlenecks, do it yourself, simplify and generalise, base case and build, data structure brainstorm"],["Clément Mihailescu on YouTube","https://www.youtube.com/@clem","more mock interviews where you can watch candidates get unstuck"]]});

MORE({id:"method.testing",
hook:{s:`<p>You finish <code>largest(nums)</code>, run the example <code>[3, 9, 2]</code> in your head, get 9, and say "Done!" The interviewer asks: "What about <code>[-5, -2]</code>?" Your code starts with <code>best = 0</code>, so it returns 0, a number that isn't even in the list.</p>`,
 q:`How do you find that bug yourself, before the interviewer does?`,
 a:`how to test your own code like a professional: a literal dry run with a table of variables, an edge-case checklist, and checking a fast version against a slow, obviously correct one.`},
mcq:[["Which input is most likely to break a function that starts with <code>best = 0</code> to find a maximum?",["[1, 2, 3]","[-3, -1]","[0, 5]"],1,"With only negative numbers the true maximum is below the starting value 0."],
 ["What makes a dry run reliable?",["Reading each line and checking that it does what you meant","Writing down each variable's value after every line","Following a long example through the code in your head"],1,"Trace what the code literally does, not what you intended. A small table of variables catches off-by-one errors and wrong update orders."],
 ["Your code fails on <code>[-4, -2]</code>. What's the right fix?",["Add <code>if nums == [-4, -2]: return -2</code>","Fix the cause: start <code>best</code> at <code>nums[0]</code>","Remove that test"],1,"Patching one input hides the bug for every other negative list. Find why it failed, then fix that."],
 ["Why compare a fast solution against a slow, simple one?",["The slow one is easy to get right and can check the fast one","The slow one stays in the code as a backup for hard inputs","If both agree on one input, the fast one is proven correct"],0,"This is a stress test: the brute force from step 3 becomes your reference answer. One matching answer proves little, so compare the two on many small inputs. The first difference points at a bug in the fast one."],
 {k:"out",code:R`def last(xs):
    return xs[len(xs)]

try:
    print(last([1, 2]))
except IndexError:
    print("bug")`,a:"bug",why:"The last index is <code>len(xs) − 1</code>. <code>xs[len(xs)]</code> is one past the end: the classic off-by-one."},
 {k:"out",code:R`def search(a, target):
    lo, hi = 0, len(a) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] == target:
            return mid
        if a[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1

print(search([1, 3, 5], 5), search([1, 3, 5], 3))`,a:"-1 1",why:"Trace 5: lo=0, hi=2, mid=1, a[1]=3 &lt; 5 so lo=2. Now <code>lo &lt; hi</code> is 2 &lt; 2, false, so it stops before checking index 2. The condition should be <code>lo &lt;= hi</code>. Only a literal trace shows this."},
 {k:"val",q:"A stress test tries these inputs in order. Which list is the first where <code>buggy_max</code> disagrees with <code>max</code>?",code:R`def buggy_max(xs):
    best = 0
    for x in xs:
        if x > best:
            best = x
    return best

inputs = [[3, 1], [0, 2], [-1, 5], [-3, -7], [-2]]
first = next(xs for xs in inputs if buggy_max(xs) != max(xs))`,a:["[-3, -7]","[-3,-7]"],ev:"first",why:"Every list up to <code>[-1, 5]</code> contains a number ≥ 0, so starting at 0 does no harm. <code>[-3, -7]</code> is all negative: buggy_max returns 0, max returns −3."},
 {k:"pick",q:"<code>last_two([1, 2, 3])</code> should be <code>[2, 3]</code>. Which line has the bug?",code:R`def last_two(xs):
    # the last two items, in order
    if len(xs) < 2:
        return xs
    return xs[len(xs) - 2:len(xs) - 1]`,o:["line 3","line 4","line 5"],a:2,why:"A slice stops <i>before</i> its end index, so this returns only <code>[2]</code>. Use <code>xs[-2:]</code>. Tracing with a 3-item example finds it immediately."}],
sum:`<p>Never stop at "I think it works". Prove it with a <b>dry run</b>: pick a small, non-trivial example, keep a table of the variables, and update it line by line as the code literally runs. Then go through the <b>edge-case checklist</b>: empty input, one or two items, duplicates and all-equal values, negatives and zero, sorted or reversed input, no valid answer, and the first and last positions.</p><p>When a bug appears, say what's wrong, why, and fix the cause, not the one input. When you can run code, a <b>stress test</b> compares your fast solution with the slow, obviously correct brute force on many inputs, and <b>shrinking</b> a failing input to the smallest one makes the bug easy to see. Finish by stating the final time and space complexity.</p>`,
gl:[["dry run (trace)","Executing code by hand on a concrete input, writing each variable's value as it changes."],["edge case","An input at the edge of what's allowed, such as empty, one item, all equal or negative."],["off-by-one error","A loop or index that goes one step too far or stops one step early."],["test case","An input together with the output you expect."],["stress test","Running a fast solution and a simple trusted one on many inputs and comparing the answers."],["shrinking","Making a failing input smaller while it still fails, so the cause is obvious."]],
exr:"xa5",
vbest:{y:"Ti5vfu9arXQ",t:"How to solve a Google coding interview question",c:"Life at Google",m:"25:49"},
vmore:[["Cracking the Coding Skills (one-page PDF)","https://www.crackingthecodinginterview.com/uploads/6/5/2/8/6528028/cracking_the_coding_skills_-_v6.pdf","Gayle Laakmann McDowell's testing order: conceptual walk-through, unusual code, hot spots, small cases, then edge cases"],["Google's interview tips","https://www.google.com/about/careers/applications/interview-tips/","Google's advice on testing and explaining your code"]]});

MORE({id:"method.process",
hook:{s:`<p>A recruiter emails: "Congratulations, you're through to an online assessment, then a virtual onsite." You spend three weeks grinding the hardest LeetCode problems you can find. The onsite turns out to be one coding round, a system design round, a debugging exercise in a real codebase and a behavioural interview. You prepared for one of the four.</p>`,
 q:`How do you find out what's coming, and prepare for the right things?`,
 a:`the usual stages of a tech hiring process, what each type of round actually tests, and the questions to ask your recruiter so you prepare for the rounds you'll really face.`},
mcq:[["Which round is mostly about how you work with people?",["System design","Behavioural","Online assessment"],1,"Behavioural rounds ask for real past examples of teamwork, conflict, ownership and failure, usually answered in the STAR format."],
 ["What's the best source for which rounds you'll face?",["Guess from forums","Ask your recruiter","Assume it's all coding"],1,"Recruiters will tell you the round types, the language and editor, and often how to prepare. It's their job to help you do well."],
 ["What is an online assessment (OA) usually like?",["One problem solved live, with an interviewer giving hints","A few timed problems, graded automatically by hidden tests","A small project that you build at home over several days"],1,"OAs run hidden tests on your code with a strict clock, and they're often the strictest filter. Treat them as seriously as a live round."],
 ["Which round usually grows in weight as you move from junior to senior roles?",["The online assessment","System design","FizzBuzz"],1,"New grads may get a light version or none; mid-level and senior loops nearly always include one or more design rounds."],
 {k:"out",code:R`def to_min(t):
    h, m = t.split(":")
    return int(h) * 60 + int(m)

def to_clock(m):
    return f"{m // 60:02d}:{m % 60:02d}"

start = to_min("09:30")
for name, mins in [("coding", 45), ("design", 60)]:
    print(to_clock(start), name)
    start += mins + 15`,a:"09:30 coding\n10:30 design",why:"09:30 is 570 minutes. The coding round (45) plus a 15-minute break moves the clock to 630 minutes, which is 10:30."},
 {k:"out",code:R`loop = {"coding": 2, "system design": 1, "behavioural": 1}
weeks = 8
plan = {r: weeks * n // sum(loop.values()) for r, n in loop.items()}
print(plan)`,a:"{'coding': 4, 'system design': 2, 'behavioural': 2}",why:"Four rounds in total: half are coding, so half of the eight weeks go to coding, and a quarter each to design and behavioural. Prepare in proportion to the loop you'll actually face."},
 {k:"val",q:"What is <code>answer</code>?",code:R`def to_min(t):
    h, m = t.split(":")
    return int(h) * 60 + int(m)

def clash(a, b):
    return to_min(a[0]) < to_min(b[1]) and to_min(b[0]) < to_min(a[1])

answer = (clash(("10:00", "11:00"), ("11:00", "12:00")),
          clash(("10:00", "11:00"), ("10:30", "10:45")))`,a:["(False, True)","False, True","False True"],ev:"answer",why:"Two slots clash when each starts before the other ends. Back-to-back rounds (one ends at 11:00, the next starts at 11:00) don't clash; a slot inside another does."},
 {k:"pick",q:"How many interviewers are needed so every slot has someone?",code:R`import heapq

def min_interviewers(slots):
    ends = []
    for s, e in sorted(slots):
        if ends and ends[0] <= s:
            heapq.heapreplace(ends, e)
        else:
            heapq.heappush(ends, e)
    return len(ends)

print(min_interviewers([(9, 10), (9, 11), (10, 12), (11, 12)]))`,o:["1","2","3","4"],a:1,why:"At 9 two slots start, so two people. At 10 the first frees up and takes (10, 12); at 11 the second frees up and takes (11, 12). Never more than two at once."}],
sum:`<p>Most software engineering loops follow the same shape: a <b>recruiter screen</b>, an <b>online assessment</b> or technical phone screen, then an onsite (often virtual) of four to six interviews: two or three <b>coding</b> rounds, <b>system design</b> from mid-level up, sometimes <b>low-level (object-oriented)</b> design, and one or two <b>behavioural</b> rounds. Specialist roles add domain rounds, and a debrief or hiring committee decides.</p><p>Formats vary: plain editors, your own IDE, whiteboards, debugging a real codebase, take-home tasks, and AI-assisted rounds. So ask the recruiter exactly which rounds you'll have, which language and editor, whether code must run and what level you're being considered for, then spend your preparation time in proportion to those rounds.</p>`,
gl:[["recruiter screen","A short first call about your background, expectations and logistics."],["online assessment (OA)","Timed coding problems graded automatically by hidden tests."],["onsite / loop","The main set of four to six interviews, in person or by video."],["system design (HLD)","A round where you design a large system: components, data, scaling and trade-offs."],["behavioural round","Questions about past experiences, answered with concrete stories (STAR)."],["hiring committee","A group that reviews the interviewers' notes and makes or confirms the decision."],["levelling","Deciding which seniority level an offer is for, based on the same interviews."]],
exr:"xa6",
vbest:{y:"lbLZiHvPIKE",t:"Cracking the Coding Interview at Silicon Valley Code Camp 2016",c:"Silicon Valley Code Camp",m:"1:02:10"},
vmore:[["How We Hire at Google (Life at Google)","https://www.youtube.com/watch?v=zhUgaKb0s5A","four minutes on one company's process, from the source"],["Gayle Laakmann McDowell's site","https://www.gayle.com/","her books and articles on how tech companies hire"]]});

MORE({id:"method.rubric",
hook:{s:`<p>Two candidates get the same problem. Ana codes the optimal solution silently in 15 minutes, says "done", and the interviewer finds a failing edge case. Ben explains a brute force, improves it, codes while narrating, traces an example, catches the same edge case himself and fixes it. Ben took longer, yet Ben gets the higher score.</p>`,
 q:`What exactly are interviewers scoring, if not just the right answer?`,
 a:`the rubric most companies use: problem solving, coding quality, verification, communication and complexity, each scored separately. You'll learn what earns points on each one and how to make that evidence visible.`},
mcq:[["Which is NOT usually one of the rubric areas?",["Verification (testing)","Typing speed","Communication"],1,"Speed matters only in so far as you finish. The rubric scores problem solving, coding, verification and communication (plus complexity)."],
 ["You find a bug in your own code during a dry run. How does that look to the interviewer?",["Bad: a bug counts against your coding score","Good: it earns points for verification","Neutral: only the final code is scored"],1,"Finding and fixing your own bug is exactly the evidence the verification score rewards."],
 ["Which change most improves the coding score of a working solution?",["Replacing several lines with one clever expression","Splitting a long function into small, well-named helpers","Adding a comment to every line to explain what it does"],1,"Readability is scored: clear names and small functions with one job each make code easy to check and change."],
 ["You finish with five minutes left. What earns the most extra credit?",["Starting a second solution with a different technique","Stating the complexity and testing edge cases out loud","Polishing the names and the layout until time is up"],1,"Complexity analysis and verification are separate rubric lines; spare minutes spent there add evidence."],
 {k:"out",code:R`def normalize_phone(s):
    digits = "".join(ch for ch in s if ch.isdigit())
    if len(digits) == 11 and digits.startswith("1"):
        digits = digits[1:]
    if len(digits) != 10:
        return None
    return f"({digits[:3]}) {digits[3:6]}-{digits[6:]}"

print(normalize_phone("+1 415.555.2671"))
print(normalize_phone("555-12"))`,a:"(415) 555-2671\nNone",why:"The first input keeps 11 digits starting with 1, drops the 1 and formats the remaining 10. The second has only 5 digits, so it returns None. Each line does one named step: that's what readable means."},
 {k:"out",code:R`scores = {"problem solving": 3, "coding": 4, "verification": 2, "communication": 4}
weakest = min(scores, key=scores.get)
average = sum(scores.values()) / len(scores)
print(weakest, average)`,a:"verification 3.25",why:"Each axis is scored on its own. Here the code was good but testing was weak, which pulls the overall picture down: (3 + 4 + 2 + 4) / 4 = 3.25."},
 {k:"val",q:"What is <code>answer</code>?",code:R`def parse(line):
    time, level, service, msg = line.split(" ", 3)
    return {"time": time, "level": level, "service": service, "msg": msg}

lines = ["10:00 ERROR pay card declined", "10:01 INFO web ok"]
answer = parse(lines[0])["msg"]`,a:["card declined"],ev:"answer",why:"<code>split(\" \", 3)</code> splits at most three times, so everything after the service stays together as the message. Naming the four parts makes the parser read like the log format."},
 {k:"pick",q:"This works, but it would score poorly on readability. What does it compute?",code:R`def f(a):
    b = {}
    for c in a:
        d = c.split(" ")[1]
        b[d] = b.get(d, 0) + 1
    return b`,o:["How often each word comes second in a line","How many words there are in each of the lines","How often each word comes first in a line"],a:0,why:"<code>split(\" \")[1]</code> is the second word of a line, and <code>b</code> counts how often each one occurs. If these are log lines and that word is the level, names like <code>count_levels(lines)</code>, <code>level</code> and <code>counts</code> would make that obvious at a glance."}],
sum:`<p>Coding interviews are evidence collection. Most companies score several axes separately, from strong no hire to strong hire: <b>problem solving</b> (clarify, find an approach, improve it, discuss trade-offs), <b>coding</b> (correct, readable, idiomatic code with good names and small functions), <b>verification</b> (testing, finding and fixing your own bugs, edge cases), <b>communication</b> (could they follow you, did you take hints well) and <b>complexity</b> (correct time and space, with reasons).</p><p>That's why a silent, untested optimal solution can score below a slightly slower one that's explained, traced and fixed. Make every axis visible: say your reasoning, write code someone else can read, test out loud, and finish by stating the complexity.</p>`,
gl:[["rubric","The list of areas an interviewer scores, each on its own scale."],["hire / no hire scale","A score from strong no hire to strong hire, given per area and overall."],["verification","Testing your own code and catching your own bugs."],["readability","How easily someone else can understand your code: names, structure, small functions."],["decomposition","Splitting a problem into small functions, each with one job."],["red flag","Behaviour that counts strongly against you, such as ignoring hints or not testing."]],
exr:"xa7",
vbest:{y:"-btCHmVMHro",t:"Google Coding Interview Grading Rubric",c:"Clément Mihailescu",m:"15:50"},
vmore:[["Clément Mihailescu on YouTube","https://www.youtube.com/@clem","mock interviews where you can score the candidate yourself"],["Coding interview rubrics (Tech Interview Handbook)","https://www.techinterviewhandbook.org/coding-interview-rubrics/","a written breakdown of the same scoring areas"]]});

MORE({id:"method.learn",
hook:{s:`<p>Over a month you solve 200 problems. A friend asks you to redo one you finished three weeks ago, "Longest substring without repeating characters", and you can't even remember which technique it used. You definitely solved it. You definitely understood the solution at the time.</p>`,
 q:`Why did 200 problems leave so little behind, and how should you practise instead?`,
 a:`how memory works for this kind of skill (active recall, spaced repetition, interleaving and a one-line log of the idea you missed) turned into a practice loop, and a small review scheduler you can code yourself.`},
mcq:[["Which review helps memory most?",["Rereading your old solution line by line","Solving it again from a blank editor","Watching a good explanation of it again"],1,"Active recall (producing the answer) builds memory. Recognition feels easy, which is why it fools you, but it fades."],
 ["When is the best time to review a problem?",["Several times on the same day, while it's still fresh","Just as you're starting to forget it, with growing gaps","In one long session just before the interview"],1,"Spaced reviews at growing intervals (a day, a few days, a week, a month) keep the memory for the least total effort."],
 ["You've been stuck for 25 minutes. Best next step?",["Read the full solution, check that it makes sense, and move on","Take one hint, try again, then rebuild the solution from memory","Keep going without help until you solve it, even for hours"],1,"Real struggle first, then the smallest help that unblocks you: one hint and about 10 more minutes. If that isn't enough, study the solution, close it and rebuild it yourself, so it's recall, not recognition."],
 ["What belongs in your one-line note for a problem?",["The trickiest lines of the code, ready to copy","The pattern and the key insight you missed","The title, the difficulty and the time you needed"],1,"\"Sorted input → two pointers\" is what you need to recognise the next problem. Code is easy to find; the signal is what you forget."],
 {k:"out",code:R`GAPS = [1, 2, 4, 8, 16]
box, day = 1, 0
for ok in [True, True, False, True]:
    box = min(box + 1, 5) if ok else 1
    day += GAPS[box - 1]
print(box, day)`,a:"2 9",why:"Leitner boxes: a success moves the card up a box (longer gap), a failure sends it back to box 1. Boxes go 2, 3, 1, 2 and the gaps add 2 + 4 + 1 + 2 = 9 days."},
 {k:"out",code:R`log = [("graphs", False), ("arrays", True), ("graphs", True),
       ("dp", False), ("dp", False), ("arrays", True)]
rate = {}
for topic, ok in log:
    wins, tries = rate.get(topic, (0, 0))
    rate[topic] = (wins + ok, tries + 1)
print(sorted(rate, key=lambda t: rate[t][0] / rate[t][1]))`,a:"['dp', 'graphs', 'arrays']",why:"Solve rates: dp 0/2, graphs 1/2, arrays 2/2. Sorting weakest first tells you where your next practice hour should go, rather than towards the topics you already like."},
 {k:"val",q:"What is <code>answer</code>?",code:R`GAPS = [3, 10, 30]

def schedule(reviews):
    level, nxt = 0, 0
    for day, ok in reviews:
        level = min(level + 1, 3) if ok else 0
        nxt = day + (GAPS[level - 1] if level else 1)
    return (level, nxt)

answer = schedule([(0, True), (3, True), (13, False)])`,a:["(0, 14)","0, 14","0 14"],ev:"answer",why:"Day 0 success → level 1, next review day 3. Day 3 success → level 2, next day 13. Day 13 failure → back to level 0, next review the very next day, 14."},
 {k:"pick",q:"On day 5, which problem is reviewed first?",code:R`cards = {"two-sum": (2, 5), "lru": (1, 3), "tries": (3, 20), "heaps": (0, 3)}
day = 5
ready = sorted((due, name) for name, (level, due) in cards.items() if due <= day)`,o:["two-sum","lru","heaps","tries"],a:2,why:"Due cards are sorted by due day, so the most overdue come first. lru and heaps are both due on day 3, and the tie is broken by name: heaps first. tries isn't due until day 20."}],
sum:`<p>Research on learning is consistent: <b>active recall</b> (producing the answer from memory) and <b>spaced repetition</b> (reviewing after growing gaps) beat rereading and rewatching by a wide margin. <b>Interleaving</b> problem types forces you to recognise the pattern, which is the skill interviews test, and explaining an idea out loud shows whether you really understand it.</p><p>A loop that works: struggle for 20–25 minutes, take one hint if needed, then study the solution until you can explain it, close it and code it from scratch, and write one line on the signal you missed. Re-solve after about two days and a week. Keep a log of attempts, and spend your time on the topics where your solve rate is lowest. Fewer problems, deeply learned and revisited, beat hundreds solved once.</p>`,
gl:[["active recall","Retrieving an answer from memory, such as re-solving from a blank page, instead of rereading it."],["spaced repetition","Reviewing at growing intervals, timed for just before you'd forget."],["Leitner boxes","A spaced-repetition system: success moves a card to a box with a longer gap, failure sends it back to the first box."],["interleaving","Mixing different problem types in one session so you must pick the technique yourself."],["illusion of competence","Feeling you know something because it looks familiar when you reread it."],["practice log","A record of attempts and missed insights, used to find weak topics."]],
exr:"xa8",
vbest:{y:"aHZW7TuY_yo",t:"How I would learn Leetcode if I could start over",c:"NeetCodeIO",m:"18:03"},
vmore:[["The NeetCode roadmap","https://neetcode.io/roadmap","problems grouped by pattern, so you can practise one idea at a time and then mix them"],["How to Study for Exams - Spaced Repetition (Ali Abdaal)","https://www.youtube.com/watch?v=Z-zNHHpXoMM","the evidence behind spaced repetition, from a well-known study-skills educator"]]});

MORE({id:"method.recognise",
hook:{s:`<p>The problem: "Given an array of positive integers, find the length of the longest contiguous subarray whose sum is at most k." You've solved 150 problems, but under pressure every technique feels equally possible: hash map? dynamic programming? sorting? You pick one at random and lose ten minutes.</p>`,
 q:`How do you get from the words of a problem to the right technique in a minute instead of ten?`,
 a:`the signals that point to each pattern (words like contiguous, sorted, top k, ways and prerequisites, plus the input limits) and how to check a guessed pattern on an example before committing to it.`},
mcq:[["\"Find the length of the longest substring without repeating characters.\" Which technique?",["Heap","Sliding window","Backtracking"],1,"Longest contiguous substring with a condition is the sliding-window signature."],
 ["\"Return the k largest elements.\" Which structure comes to mind?",["A heap","Union-find","A trie"],0,"\"Top k\" or \"k-th largest\" means a heap of size k (or a sort when n is small)."],
 ["\"Courses have prerequisites. Find an order to take them all.\" Which technique?",["Sorting the courses by how many direct prerequisites they have","Topological sort of the prerequisite graph","Two pointers that move in from both ends of the list"],1,"Dependencies and ordering are the signature of a topological sort, which also detects impossible (cyclic) requirements. Counting direct prerequisites isn't enough: a course with only one may need a course that has three."],
 ["\"Count subarrays whose sum equals k\", and the numbers can be negative. Why not a sliding window?",["A window finds one subarray but can't count several","The sum can shrink while the window grows","The numbers would have to be sorted first"],1,"A sliding window relies on the sum moving in one direction as it grows: that's how it knows when to move the left end. Negative numbers break that. Prefix sums with a hash map don't need it."],
 {k:"out",code:R`KEYS = {"two pointers": ["sorted", "pair"],
        "sliding window": ["substring", "subarray"],
        "heap": ["top k", "k-th"]}

def suggest(text):
    t = text.lower()
    return sorted(p for p, ws in KEYS.items() if any(w in t for w in ws))

print(suggest("Find the longest SUBSTRING with at most k distinct letters"))
print(suggest("Return the top K closest pairs from a sorted list"))`,a:"['sliding window']\n['heap', 'two pointers']",why:"The text is lowercased first, so SUBSTRING matches. The second sentence contains \"top k\", \"pair\" and \"sorted\". Keywords suggest candidates; you still check them on an example."},
 {k:"out",code:R`LIMITS = [(20, "O(2^n)"), (5000, "O(n^2)"), (10**6, "O(n log n)")]

def budget(n):
    for limit, label in LIMITS:
        if n <= limit:
            return label
    return "O(n)"

print(budget(15), budget(3000), budget(200000), budget(10**7))`,a:"O(2^n) O(n^2) O(n log n) O(n)",why:"The constraints are a clue: n ≤ 20 allows trying every subset, a few thousand allows nested loops, around 10⁵ needs sorting-level speed, and above 10⁶ you need a single pass."},
 {k:"val",q:"Signal: \"the minimum speed such that she finishes in h hours\". What does <code>min_speed([3, 6, 7, 11], 8)</code> return?",code:R`import math

def min_speed(piles, h):
    lo, hi = 1, max(piles)
    while lo < hi:
        mid = (lo + hi) // 2
        if sum(math.ceil(p / mid) for p in piles) <= h:
            hi = mid
        else:
            lo = mid + 1
    return lo`,a:"4",ev:"min_speed([3, 6, 7, 11], 8)",why:"At speed 4 the piles take 1 + 2 + 2 + 3 = 8 hours; at 3 they take 10. If a speed works, every faster one does too, and that monotonic yes/no is the signal for binary search on the answer."},
 {k:"pick",q:"There are n numbers with u distinct values. What is this function's time complexity?",code:R`import heapq

def top_k(nums, k):
    count = {}
    for x in nums:
        count[x] = count.get(x, 0) + 1
    return heapq.nlargest(k, count, key=count.get)`,o:["O(n + u log k)","O(n + u log u)","O(n × u)","O(u log k)"],a:0,why:"Counting is one pass, O(n). <code>nlargest</code> keeps a heap of size k while scanning the u distinct values, O(u log k). That's why \"top k\" points at a heap: better than sorting all u values."}],
sum:`<p>Problems have symptoms. <b>Words</b> point to techniques: pair or seen-before → hash map; sorted → two pointers or binary search; longest/shortest contiguous → sliding window; subarray sum with negatives → prefix sums; next greater → monotonic stack; top k → heap; grid, islands, shortest unweighted path → BFS/DFS; prerequisites → topological sort; all combinations → backtracking; number of ways or min cost with choices → dynamic programming; "smallest x that works" → binary search on the answer.</p><p>The <b>constraints</b> are signals too: they tell you the complexity you can afford. Use the signals to shortlist one or two patterns, say why each might fit, and test the best one on a small example before coding. Recognition comes from practising by pattern and then mixing problem types.</p>`,
gl:[["pattern","A reusable technique (sliding window, two pointers, BFS…) that solves a family of problems."],["signal","A word or constraint in the problem that suggests a pattern."],["sliding window","A range [left, right] moved along a sequence to examine contiguous runs in O(n)."],["prefix sum","The running total up to each position; a range sum is a difference of two prefix sums."],["monotonic","Only ever moving one way; a yes/no that flips once allows binary search on the answer."],["topological sort","An order of tasks in which every task comes after its prerequisites."]],
exr:"xa9",
vbest:{y:"DjYZk8nrXVY",t:"LeetCode was HARD until I Learned these 15 Patterns",c:"Ashish Pratap Singh",m:"13:00"},
vmore:[["LeetCode was HARD until I learned these 15 patterns (article)","https://blog.algomaster.io/p/15-leetcode-patterns","each pattern with its signals and example problems, to read at your own pace"],["AlgoMaster","https://algomaster.io","practice lists organised pattern by pattern"]]});

MORE({id:"method.edgecases",
hook:{s:`<p>Your <code>second_largest(nums)</code> passes the examples. Then the hidden tests run: <code>[]</code> crashes with an IndexError, <code>[5, 5, 3]</code> returns 5 instead of 3, and <code>[-2, -7]</code> returns 0. Three bugs, and none of them showed up in the examples you were given.</p>`,
 q:`How do you find these inputs before the hidden tests do?`,
 a:`a checklist of edge cases for each input type (numbers, lists, strings, linked lists, trees, graphs, intervals) and the habit of deciding, and saying, what each one should return before you write the code.`},
mcq:[["Which is NOT on the usual list edge-case checklist?",["A list with no items at all","A list in which every value is the same","A few different numbers in mixed order"],2,"Empty, single item, all the same, negatives, zero, sorted or reversed and very large are the usual checks. A few different numbers in mixed order are the happy path: the input your code was written around."],
 ["Intervals <code>[1, 2]</code> and <code>[2, 3]</code>. What must you decide?",["Which of the two comes first when you sort the list","Whether touching endpoints count as overlapping","Whether one of the two intervals lies inside the other"],1,"Touching boundaries are the classic interval bug. Ask (or state) the rule, then use &lt; or &lt;= to match."],
 ["Your recursive tree function works on balanced trees. Which input could crash it in Python?",["A balanced tree with a million nodes","A skewed tree: one chain of 5,000 nodes","A tree in which many values are equal"],1,"A chain of n nodes means n nested calls, and Python's default recursion limit is about 1,000. A balanced tree with a million nodes is only about 20 levels deep. Mention the limit, and offer an iterative version."],
 ["<code>second_largest</code> looks for the second largest <i>distinct</i> value. What should it return for <code>[5, 5]</code>?",["The number 5, because it's also second in sorted order","The agreed \"no answer\", because 5 is the only distinct value","The number 0, because it's the usual default for a missing value"],1,"A duplicate doesn't count as a second distinct value, so there's nothing to return. Agree what \"no answer\" looks like in step 1 (here <code>None</code>), then handle it explicitly. If a problem doesn't say \"distinct\", ask."],
 {k:"out",code:R`nums = [5, 5, 3]
print(sorted(set(nums), reverse=True)[1:2])
print(sorted(set([5, 5]), reverse=True)[1:2])`,a:"[3]\n[]",why:"<code>set</code> removes the duplicate 5, leaving 5 and 3; the slice takes the second item. With only one distinct value the slice is empty instead of crashing, which is one way to handle \"no second value\"."},
 {k:"out",code:R`values = [3, None, "7", True, 2.5]
nums = [v for v in values if isinstance(v, (int, float))]
print(nums)
clean = [v for v in nums if not isinstance(v, bool)]
print(clean)`,a:"[3, True, 2.5]\n[3, 2.5]",why:"None and the string \"7\" aren't numbers. But <code>True</code> is an int in Python (bool is a subclass of int), so it slips through the first filter: a real edge case in messy data."},
 {k:"val",q:"What is <code>answer</code>?",code:R`def parse_int(s):
    s = s.lstrip(" ")
    sign = -1 if s[:1] == "-" else 1
    if s[:1] in ("+", "-"):
        s = s[1:]
    digits = ""
    for ch in s:
        if not ch.isdigit():
            break
        digits += ch
    return max(-2 ** 31, min(2 ** 31 - 1, sign * int(digits or "0")))

answer = (parse_int("  -42abc"), parse_int("+"), parse_int("99999999999"))`,a:["(-42, 0, 2147483647)","-42, 0, 2147483647","-42 0 2147483647"],ev:"answer",why:"Spaces are skipped and reading stops at the first non-digit (−42); a sign with no digits gives 0; a huge number is clamped to the 32-bit maximum. Each one is a line on the checklist."},
 {k:"pick",q:"Which input makes this function crash?",code:R`def mean(xs):
    return sum(xs) / len(xs)`,o:["[1, 2, 3]","[]","[-1, 1]","[0]"],a:1,why:"An empty list makes <code>len(xs)</code> 0, so it raises ZeroDivisionError. <code>[-1, 1]</code> and <code>[0]</code> are fine: their mean is 0."}],
sum:`<p>Most failing hidden tests come from a handful of predictable inputs. After coding, run a checklist out loud. <b>Numbers</b>: zero, negative, huge, duplicates, all equal. <b>Lists and strings</b>: empty, one or two items, sorted or reversed, all the same, the answer at the first or last position; for strings also spaces, case and punctuation. <b>Linked lists</b>: empty, one node, the head or tail. <b>Trees</b>: empty, one node, a deep skewed chain. <b>Graphs</b>: disconnected parts, cycles, self-loops. <b>Intervals</b>: touching endpoints, one inside another, unsorted input.</p><p>Also decide what to return when there is no valid answer, or several. Ask early, write the edge cases down as tests before you code, and handle each one explicitly or say why it can't happen. Watch Python's quirks too, such as <code>True</code> counting as an int.</p>`,
gl:[["edge case","An input at the boundary of what's allowed, which often breaks code that works on normal inputs."],["happy path","The ordinary input that code was written around."],["skewed tree","A tree where every node has one child, effectively a linked list; recursion goes n deep."],["clamping","Forcing a value into a range, such as the 32-bit integer limits."],["sentinel value","A special value, such as −1 or None, meaning \"no answer\"."],["recursion limit","Python's cap on nested calls (about 1,000 by default)."]],
exr:"xa10",
vbest:{y:"WYMmbu9r2Ek",t:"Why Your Code Fails on Hidden Test Cases (And How to Fix It!) | Strivers A2Z DSA Sheet",c:"take U forward",m:"21:47"},
vmore:[["Striver's A2Z DSA sheet","https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2","practice problems by topic to drill the checklist on"]]});

MORE({id:"method.mock",
hook:{s:`<p>At home Ben solves a medium problem in about 20 minutes. In the interview a stranger is watching and a clock is running. Everything takes twice as long, and there's no time left for testing. He had the knowledge. The conditions were new.</p>`,
 q:`How do you practise performing under interview conditions, not just solving problems?`,
 a:`how to run a mock interview that feels like the real thing (a timer, an unseen problem, someone watching, no lookups), how to review it with a scorecard, and how to turn each mock's weak spot into next week's practice.`},
mcq:[["What makes a mock interview most useful?",["Doing as many as possible, one straight after the other","An honest review that picks one thing to fix next time","Choosing problems you can solve, to build up confidence"],1,"The review turns a mock into a plan. Without it you mostly rehearse your habits, good and bad."],
 ["You can't remember a library function during a mock. Best move?",["Look it up quickly, so that the mock isn't held up","Say what it should do, then write a small version or ask","Pause the timer until you've remembered how it works"],1,"It mirrors the real interview, where you'd explain and ask. Looking things up trains a habit you can't use on the day."],
 ["What problem should a mock use?",["One you solved last month, at the real difficulty","An unseen one at the real difficulty, mostly medium","An unseen one, clearly harder than the real ones"],1,"You're rehearsing the first contact with a new problem, under the clock, at the level you'll meet."],
 ["Why record your mock?",["To hear the silences and filler words you don't notice live","To learn your best explanations by heart for the real interview","To put the review off until you have several recordings"],0,"Watching yourself once shows habits that are hard to notice while you're concentrating: silences, filler words and unclear explanations."],
 {k:"out",code:R`def merge(meetings):
    out = []
    for s, e in sorted(meetings):
        if out and s <= out[-1][1]:
            out[-1] = (out[-1][0], max(out[-1][1], e))
        else:
            out.append((s, e))
    return out

print(merge([(9, 10), (13, 14), (10, 11), (12, 13)]))`,a:"[(9, 11), (12, 14)]",why:"Sorted: (9, 10), (10, 11), (12, 13), (13, 14). Touching meetings merge (10 ≤ 10), so you get two blocks. A classic mock problem: sort, then sweep."},
 {k:"out",code:R`mock = {"problem solving": 3, "coding": 3, "verification": 1, "communication": 2}
focus = sorted(mock, key=lambda k: (mock[k], k))[:2]
print("next week:", ", ".join(focus))`,a:"next week: verification, communication",why:"Score each rubric area after the mock and practise the lowest ones next. Ties are broken by name here; the point is that the debrief chooses your next week's focus."},
 {k:"val",q:"What is <code>answer</code>?",code:R`from collections import OrderedDict

cache = OrderedDict()
for key in ["a", "b", "a", "c"]:
    cache[key] = True
    cache.move_to_end(key)
    if len(cache) > 2:
        cache.popitem(last=False)
answer = list(cache)`,a:["['a', 'c']","[a, c]","a, c"],ev:"answer",why:"An LRU cache of size 2. Using \"a\" again moves it to the newest end, so when \"c\" arrives the least recently used key, \"b\", is evicted."},
 {k:"pick",q:"Existing meetings are <code>[(9, 10), (11, 12)]</code>. Which new meeting can't be booked?",code:R`def can_book(meetings, new):
    s, e = new
    return all(not (s < e2 and s2 < e) for s2, e2 in meetings)`,o:["(10, 11)","(8, 9)","(9, 11)","(12, 13)"],a:2,why:"(9, 11) overlaps (9, 10): 9 &lt; 10 and 9 &lt; 11. The others only touch existing meetings at an endpoint, which is allowed."}],
sum:`<p>Solving alone and solving while being watched, timed and questioned are different skills. A <b>mock interview</b> trains the second: talking while thinking, managing the clock, recovering from mistakes, and taking hints. Run it like the real thing: an unseen problem at the real difficulty, a 45-minute timer, the editor you'll really use, no lookups, and a partner (a friend, a peer platform or an AI interviewer) who gives hints only when you're stuck and asks follow-ups at the end.</p><p>Then <b>debrief</b>: score yourself on the rubric (problem solving, coding, verification, communication, complexity), note one thing to fix, and practise exactly that before the next mock. Record yourself now and then. Several mocks in the final weeks, including design and behavioural ones, make the real day feel familiar.</p>`,
gl:[["mock interview","A practice interview run under realistic conditions: unseen problem, timer, an interviewer."],["debrief","The review after a mock: what went well, what didn't, and one thing to fix."],["scorecard","Scores per rubric area, used to choose what to practise next."],["peer mock","Two candidates taking turns as interviewer and candidate."],["follow-up question","A harder twist the interviewer adds after you solve the main problem."]],
exr:"xa11",
vbest:{y:"46dZH7LDbf8",t:"Mock Google Coding Interview with a Meta Intern",c:"NeetCode",m:"47:04"},
vmore:[["NeetCode practice lists","https://neetcode.io/practice","a source of unseen medium problems for your own mocks"],["Mock interviews (Tech Interview Handbook)","https://www.techinterviewhandbook.org/mock-interviews/","where to find free and paid mock interview partners"]]});
}
