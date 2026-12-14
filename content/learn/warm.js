// Guided lesson: Warm-ups (loops, counting, "best so far", digits)
{
// ---------- new practice exercises ----------
P({id:"lw1",tp:"warm",t:"Count the even numbers (fill the blanks)",d:"E",pr:2,kind:"fill",
p:`Return how many numbers in <code>nums</code> are even. The loop is written for you: fill in the two blanks.`,
sig:"count_evens(nums)",T:[["count_evens([3, 8, 5, 2, 10])","3"],["count_evens([])","0"],["count_evens([1, 3])","0"],["count_evens([0, -2, 4])","3"]],
st:R`def count_evens(nums):
    count = ___
    for x in nums:
        if x % 2 == ___:
            count += 1
    return count`,
h:[`A counter starts at nothing.`,`An even number leaves no remainder when divided by 2.`],
sol:R`def count_evens(nums):
    count = 0
    for x in nums:
        if x % 2 == 0:
            count += 1
    return count`,why:`Start at 0, add 1 for each match. O(n) time, O(1) space.`});
P({id:"lw2",tp:"warm",t:"Fix the total",d:"E",pr:2,kind:"bug",
p:`<code>total(nums)</code> should return the sum of the list. It's wrong for every test. Find the one-character bug.`,
sig:"total(nums)",T:[["total([1, 2, 3])","6"],["total([])","0"],["total([-4, 4])","0"],["total([10])","10"]],
st:R`def total(nums):
    s = 1
    for x in nums:
        s += x
    return s`,
h:[`What should the running total be before you've looked at anything?`],
sol:R`def total(nums):
    s = 0
    for x in nums:
        s += x
    return s`,why:`A sum starts at 0 (a product would start at 1).`});
P({id:"lw3",tp:"warm",t:"Fix the biggest number",d:"E",pr:1,kind:"bug",
p:`<code>biggest(nums)</code> should return the largest number in a non-empty list. It passes some tests and fails others. Why?`,
sig:"biggest(nums)",T:[["biggest([3, 9, 2])","9"],["biggest([7])","7"],["biggest([-5, -2, -9])","-2"],["biggest([-1])","-1"]],
st:R`def biggest(nums):
    best = 0
    for x in nums:
        if x > best:
            best = x
    return best`,
h:[`Try it with only negative numbers.`,`Start the note with a real value from the list.`],
sol:R`def biggest(nums):
    best = nums[0]
    for x in nums:
        if x > best:
            best = x
    return best`,why:`Starting at 0 invents a number that isn't in the list. Start with nums[0].`});
P({id:"lw4",tp:"warm",t:"Where is the smallest?",d:"E",pr:2,
p:`Return the <b>index</b> of the smallest number. If it appears more than once, return the first index.`,
sig:"index_of_smallest(nums)",T:[["index_of_smallest([4, 2, 7, 2])","1"],["index_of_smallest([5])","0"],["index_of_smallest([-1, -3, 0])","1"],["index_of_smallest([9, 8, 7, 6])","3"]],
h:[`Keep two notes: the best value and where you found it. Or keep only the index.`,`Use <code>&lt;</code>, not <code>&lt;=</code>, so you keep the first one.`],
sol:R`def index_of_smallest(nums):
    best_i = 0
    for i in range(1, len(nums)):
        if nums[i] < nums[best_i]:
            best_i = i
    return best_i`,why:`"Best so far" can be an index. Strict < keeps the first of equal values.`});
P({id:"lw5",tp:"warm",t:"Add up the digits (fill the blanks)",d:"E",pr:2,kind:"fill",
p:`Return the sum of the digits of a non-negative whole number. <code>1005</code> → 1 + 0 + 0 + 5 = 6.`,
sig:"digit_sum(n)",T:[["digit_sum(123)","6"],["digit_sum(0)","0"],["digit_sum(9)","9"],["digit_sum(1005)","6"]],
st:R`def digit_sum(n):
    total = 0
    while n > 0:
        total += n % ___
        n = n // ___
    return total`,
h:[`<code>n % 10</code> is the last digit. <code>n // 10</code> chops it off.`],
sol:R`def digit_sum(n):
    total = 0
    while n > 0:
        total += n % 10
        n = n // 10
    return total`,why:`Peel digits from the right with % 10 and // 10. O(number of digits).`});
P({id:"lw6",tp:"warm",t:"Predict: what does the loop print?",d:"E",pr:2,kind:"trace",
p:`Work this out on paper, one line at a time. Then return the number it prints.<pre>x = 0
for i in range(1, 5):
    if i % 2 == 1:
        x += i
    else:
        x -= 1
print(x)</pre>`,
sig:"answer()",T:[["answer()","2"]],
st:R`def answer():
    # write a table: i, is it odd?, x after
    return ___`,
h:[`range(1, 5) gives 1, 2, 3, 4.`,`x goes 1, 0, 3, 2.`],
sol:R`def answer():
    return 2`,why:`i=1 → x=1, i=2 → x=0, i=3 → x=3, i=4 → x=2. Tracing by hand is a real interview skill.`});
P({id:"lw7",tp:"warm",t:"Collatz steps",d:"M",pr:3,
p:`Start from a positive whole number <code>n</code>. If it's even, halve it. If it's odd, make it <code>3n + 1</code>. Return how many steps it takes to reach 1.`,
sig:"collatz_steps(n)",T:[["collatz_steps(1)","0"],["collatz_steps(6)","8"],["collatz_steps(7)","16"],["collatz_steps(27)","111"]],
h:[`You don't know how many steps in advance, so use <code>while n != 1:</code>.`],
sol:R`def collatz_steps(n):
    steps = 0
    while n != 1:
        n = n // 2 if n % 2 == 0 else 3 * n + 1
        steps += 1
    return steps`,why:`A while loop with a counter. Use // so the number stays a whole number.`});
P({id:"lw8",tp:"warm",t:"Pascal's triangle row",d:"M",pr:3,
p:`Return row <code>k</code> of Pascal's triangle (row 0 is <code>[1]</code>). Each number is the sum of the two numbers above it.`,
sig:"pascal_row(k)",T:[["pascal_row(0)","[1]"],["pascal_row(1)","[1, 1]"],["pascal_row(4)","[1, 4, 6, 4, 1]"],["pascal_row(6)","[1, 6, 15, 20, 15, 6, 1]"]],
h:[`Build row by row. The new row is 1, then the sums of neighbours, then 1.`],
sol:R`def pascal_row(k):
    row = [1]
    for _ in range(k):
        row = [1] + [row[i] + row[i + 1] for i in range(len(row) - 1)] + [1]
    return row`,why:`Each row comes from the one before it. O(k²) time.`});
P({id:"lw9",tp:"warm",t:"Running sum",d:"E",pr:2,
p:`Return a new list where item <code>i</code> is the sum of <code>nums[0]</code> up to <code>nums[i]</code>.`,
sig:"running_sum(nums)",T:[["running_sum([1, 2, 3, 4])","[1, 3, 6, 10]"],["running_sum([])","[]"],["running_sum([5])","[5]"],["running_sum([3, -1, 2])","[3, 2, 4]"]],
h:[`Keep a running total and append it after each step.`],
sol:R`def running_sum(nums):
    out, total = [], 0
    for x in nums:
        total += x
        out.append(total)
    return out`,why:`The running note, saved at every step. This is called a prefix sum and comes back in Arrays & hashing.`});

// ---------- the lesson ----------
LESSON({id:"warm",hrs:2,intro:`Every coding problem, even a hard one, is built from three tiny moves: <b>walk</b> through the items, <b>remember</b> something on a sticky note, and <b>update</b> the note. This lesson makes those moves automatic.`,
steps:[
{type:"level",n:0,t:"Like you're 5",short:"Like you're 5",sub:"No code yet. Just the idea."},
{type:"story",html:`<p>Imagine a jar of sweets. Your mum asks: <i>"How many red ones are there?"</i></p>
<p>You don't stare at the jar and guess. You take the sweets out <b>one at a time</b>. Each time you see a red one, you lift one finger. When the jar is empty, you look at your fingers. That's the answer.</p>
<p>That's all a loop is. The <b>loop</b> is "take the next sweet". Your <b>fingers</b> are a variable: a little note that remembers something while you walk. The <b>rule</b> is "if it's red, lift a finger".</p>
<div class="call tip"><b>The three questions</b> you ask before every loop:<br>1. What does my note start as? (0 fingers)<br>2. What do I do with each item? (red → add 1)<br>3. What do I give back at the end? (the fingers)</div>`},
{type:"problem",t:"A first problem",html:`<p>Given <code>nums = [3, 8, 5, 2, 10]</code>, how many numbers are even?</p><p>You can see the answer is 3 (8, 2 and 10). But a computer can't "see". It has to look at each number in turn, like you with the sweets.</p>`},
{type:"try",t:"First, just walk",html:`<p>Before we count anything, let's only <b>walk</b>. Press <b>Run</b> and watch each number appear.</p>`,
code:R`nums = [3, 8, 5, 2, 10]
for x in nums:
    print("looking at", x, "| even?", x % 2 == 0)`,
after:`<p class="small"><code>x % 2</code> is the remainder after dividing by 2. Even numbers leave 0.</p>`},

{type:"level",n:1,t:"The first idea: a running note",short:"Running note",sub:"Walking is easy. Now we need to remember."},
{type:"ask",q:"The loop shows each number, but forgets it as soon as it moves on. What do we need to keep, so that at the end we know how many were even?",
a:`<p>A <b>counter</b>: one number that starts at <code>0</code> and goes up by 1 every time we meet an even number. It's the finger-count from the sweet jar.</p>`},
{type:"idea",t:"The running-note pattern",html:`<p>Almost every warm-up problem has the same shape:</p>
<ol><li><b>Start</b> the note: <code>count = 0</code> (or <code>total = 0</code>, or <code>best = nums[0]</code>).</li><li><b>Walk</b>: <code>for x in nums:</code></li><li><b>Update</b> the note when the rule says so: <code>if x % 2 == 0: count += 1</code></li><li><b>Return</b> the note.</li></ol>
<p>Programmers call this note an <b>accumulator</b>, because it accumulates (collects) the answer as you go.</p>`},
{type:"viz",t:"Watch the counter grow",html:`<p>Press <b>Next</b> (or Play). The yellow box is the number we're looking at.</p>`,
frames:[
{arr:[3,8,5,2,10],vars:{count:0},note:"Before the loop: the note says <code>count = 0</code>."},
{arr:[3,8,5,2,10],ptr:{x:0},hi:[0],vars:{count:0},note:"3 is odd. The rule doesn't fire. count stays 0."},
{arr:[3,8,5,2,10],ptr:{x:1},hi:[1],ok:[],vars:{count:1},note:"8 is even → <code>count += 1</code>. count is 1."},
{arr:[3,8,5,2,10],ptr:{x:2},hi:[2],ok:[1],vars:{count:1},note:"5 is odd. Nothing changes."},
{arr:[3,8,5,2,10],ptr:{x:3},hi:[3],ok:[1],vars:{count:2},note:"2 is even → count is 2."},
{arr:[3,8,5,2,10],ptr:{x:4},hi:[4],ok:[1,3],vars:{count:3},note:"10 is even → count is 3."},
{arr:[3,8,5,2,10],ok:[1,3,4],vars:{count:3},note:"The loop is finished. Return the note: <b>3</b>. We looked at each number exactly once."}]},
{type:"code",t:"Write it",code:R`def count_evens(nums):
    count = 0                 # 1. start the note
    for x in nums:            # 2. walk
        if x % 2 == 0:        # 3. the rule
            count += 1        #    update the note
    return count              # 4. give back the note

print(count_evens([3, 8, 5, 2, 10]))   # 3`,
notes:[`<code>count = 0</code> goes <b>before</b> the loop. Inside the loop it would reset every time.`,`<code>return</code> goes <b>after</b> the loop (not indented under it), otherwise you'd stop after the first number.`,`Return the answer. Don't print it: the tests check what you return.`]},
{type:"check",qs:[
{q:"What does this print?",c:`total = 0
for x in [4, 1, 3]:
    total += x
print(total)`,o:["0","3","8","[4, 1, 3]"],a:2,w:"total goes 4, 5, 8."},
{q:"Where must count = 0 go?",o:["Inside the loop","Before the loop","After the loop","Anywhere"],a:1,w:"Inside the loop it would reset to 0 for every item."},
{q:"You want the product of a list (multiply everything). What should the note start as?",o:["0","1","nums[0]","None"],a:1,w:"Anything × 0 is 0. Start a product at 1."},
{q:"How many times does the loop body run for a list of 1,000 numbers?",o:["1","500","1,000","1,000,000"],a:2,w:"Once per item. That's called O(n): the work grows with the size of the list."}]},
{type:"practice",lv:1,t:"🟢 Warm-up set",html:"Start with the fill-in and the bug hunt. They use exactly the pattern above.",ids:["lw1","w5","lw2","w1","w6","lw6"]},

{type:"level",n:2,t:"Getting good: the best so far",short:"Best so far",sub:"Counting is one kind of note. Another is “the best one I've seen”."},
{type:"ask",q:"Now find the biggest number in [−5, −2, −9]. Following the pattern, you might start the note at best = 0. What goes wrong?",hint:"Walk through it by hand.",
a:`<p>None of the numbers is bigger than 0, so <code>best</code> never changes and you return <b>0</b>, a number that isn't even in the list. The right answer is −2.</p><p><b>Fix:</b> start the note with a real item: <code>best = nums[0]</code>. Then it can only ever hold numbers from the list.</p>`},
{type:"idea",t:"“Best so far”",html:`<p>The note can hold the <b>best item so far</b> instead of a count. At each step ask: <i>"Is this one better than my note?"</i> If yes, replace the note.</p>
<p>"Better" can mean bigger, smaller, longer, earlier… The pattern stays the same. You can even keep <b>two notes</b>, for example the best value <i>and</i> where you found it, or the best and the second best.</p>`},
{type:"viz",t:"Watch “best so far”",frames:[
{arr:[-5,-2,-9,-1],ptr:{x:0},hi:[0],vars:{best:-5},note:"Start with the first item: <code>best = nums[0] = -5</code>."},
{arr:[-5,-2,-9,-1],ptr:{x:1},hi:[1],vars:{best:-2},note:"−2 > −5 → replace the note. best = −2."},
{arr:[-5,-2,-9,-1],ptr:{x:2},hi:[2],vars:{best:-2},note:"−9 is not bigger. Keep −2."},
{arr:[-5,-2,-9,-1],ptr:{x:3},hi:[3],vars:{best:-1},note:"−1 > −2 → best = −1."},
{arr:[-5,-2,-9,-1],ok:[3],vars:{best:-1},note:"Done: −1. If we had started at 0, we'd wrongly return 0."}]},
{type:"code",t:"Best so far, and its friends",code:R`def find_max(nums):
    best = nums[0]            # a real value, never 0
    for x in nums[1:]:
        if x > best:
            best = x
    return best

def second_largest(nums):      # two notes at once
    first = second = float("-inf")
    for x in nums:
        if x > first:
            first, second = x, first   # old first slides down
        elif first > x > second:
            second = x
    return second

print(find_max([-5, -2, -9, -1]), second_largest([4, 9, 7, 9]))   # -1 7`,
notes:[`<code>float("-inf")</code> is "smaller than every number". It's a safe start when the list might be short.`,`<code>first, second = x, first</code> swaps both notes at once.`,`<code>elif first &gt; x &gt; second</code> skips duplicates of the biggest number.`]},
{type:"ask",q:"Some loops don't have a list to walk. How would you add up the digits of 1005 when there's nothing to put after “for x in”?",
a:`<p>Use the number itself: <code>n % 10</code> gives the <b>last digit</b> (1005 % 10 = 5) and <code>n // 10</code> <b>chops it off</b> (1005 // 10 = 100). Repeat <code>while n &gt; 0</code>. A <code>while</code> loop is for "keep going until something is true" when you don't know the number of steps.</p>`},
{type:"check",qs:[
{q:"What is 1234 % 10 and 1234 // 10?",o:["4 and 123","123 and 4","1 and 234","4 and 123.4"],a:0,w:"% gives the remainder (last digit), // drops the last digit."},
{q:"Which start is right for “smallest number”?",o:["best = 0","best = nums[0]","best = -1","best = None, never set"],a:1,w:"A real value from the list is always safe."},
{q:"You don't know how many steps you'll need. Which loop?",o:["for x in range(10)","while condition:","for x in nums","no loop"],a:1,w:"while keeps going until the condition is false."}]},
{type:"practice",lv:2,t:"🟡 Core set",ids:["w2","lw3","lw4","w10","lw9","lw5","w11","w3","w4"]},

{type:"level",n:3,t:"Expert: thinking like an interviewer",short:"Expert",sub:"Same tiny loops, but now you can explain them, test them and spot traps before they happen."},
{type:"expert",t:"What experts check every time",html:`<ul>
<li><b>Edge cases first.</b> Empty list? One item? All negative? Duplicates? Say them out loud before coding. Interviewers notice.</li>
<li><b>Off-by-one.</b> <code>range(n)</code> is 0…n−1. <code>range(1, n)</code> skips index 0. Ask yourself: "Is the last item included?"</li>
<li><b>Big-O in one breath.</b> One loop over n items is <b>O(n)</b> time. A few notes is <b>O(1)</b> extra space. A loop inside a loop over the same list is O(n²).</li>
<li><b>Return early.</b> "Is it prime?" can stop at the first divisor, and only needs to test up to √n, so it's O(√n), not O(n).</li>
<li><b>Recursion vs loop.</b> Factorial and Fibonacci are often written recursively. Plain recursive Fibonacci repeats work exponentially. A loop with two notes (<code>a, b = b, a + b</code>) is O(n). You'll meet the fix (memoisation) in Dynamic programming.</li>
<li><b>Say it.</b> "I'll keep a running best, start it at the first element so negatives work, and walk once: O(n) time, O(1) space."</li></ul>`},
{type:"practice",lv:3,t:"🔴 Challenge set",ids:["w7","w8","w9","lw7","lw8"]},
{type:"recap"},
{type:"next",html:`<p>A running note can count <b>one</b> thing. But what if you need to count <b>every different</b> word in a book, or ask "have I seen this before?" a million times? One note isn't enough. You need a whole notebook that finds any page instantly…</p>`,to:"t-arrays"}
]});
}
