// ==== dsa.math ====
MORE({id:"dsa.math",
wk:{t:"36 chairs in equal rows: which ways are there?",
h:`<p>A school hall needs 36 chairs. They must stand in rows of the same length, with no chair left over. 4 rows work, with 9 chairs each. 5 rows don't. Which numbers of rows are possible? In the language of maths: find all the divisors of 36.</p>`,
steps:[
["1. The slow way first", `<p>Try every number of rows from 1 to 36. The sign <code>%</code> tells you what is left over: <code>36 % 4</code> is 0, so 4 rows work. <code>36 % 5</code> is 1, so one chair would be left. This is right and takes 36 checks. But for 1,000,000,000 chairs it would take 1,000,000,000 checks.</p>`],
["2. Look at what repeats", `<p>Write down what works, as rows × chairs in a row:</p>
<p>1 × 36, 2 × 18, 3 × 12, 4 × 9, 6 × 6, 9 × 4, 12 × 3, 18 × 2, 36 × 1</p>
<p>After 6 × 6 the same pairs come back, only turned around. So every hit gives you two answers: if 4 works, its partner 36 // 4 = 9 works too.</p>
<p>And you can stop at 6. In every pair, at least one number is 6 or less. If both were bigger than 6, there would be more than 6 × 6 = 36 chairs. This 6 is the square root of 36.</p>`],
["3. What to carry along, and a trace", `<p>Count <code>d</code> up from 1, as long as <code>d * d</code> is not more than 36. Carry the list of answers along. Each hit adds d and its partner.</p>
<table class="trace"><tr><th>d</th><th>d × d</th><th>36 % d</th><th>new answers</th></tr>
<tr><td>1</td><td>1</td><td>0</td><td>1 and 36</td></tr>
<tr><td>2</td><td>4</td><td>0</td><td>2 and 18</td></tr>
<tr><td>3</td><td>9</td><td>0</td><td>3 and 12</td></tr>
<tr><td>4</td><td>16</td><td>0</td><td>4 and 9</td></tr>
<tr><td>5</td><td>25</td><td>1</td><td>none</td></tr>
<tr><td>6</td><td>36</td><td>0</td><td>only 6</td></tr>
<tr><td>7</td><td>49</td><td>not asked</td><td>stop</td></tr></table>
<p>Six checks instead of 36. The answers are 1, 2, 3, 4, 6, 9, 12, 18 and 36. Look at the row with 6: its partner is 6 itself, so it goes into the list only once.</p>`],
["4. The code", `<pre><code class="py">def divisors(n):
    small, big = [], []
    d = 1
    while d * d &lt;= n:
        if n % d == 0:
            small.append(d)
            if d != n // d:
                big.append(n // d)
        d += 1
    return small + big[::-1]

divisors(36)  # -&gt; [1, 2, 3, 4, 6, 9, 12, 18, 36]</code></pre>
<p>The small numbers come in rising order, and their partners in falling order. Turn the second list around, and the result is in order without a sort. The test <code>d * d &lt;= n</code> needs no square root, so nothing is ever rounded.</p>`],
["5. Cost, and the cases to test", `<p>The loop stops at the square root: O(√n) checks instead of O(n). For 1,000,000,000 chairs that is 31,622 checks. Test 1 (a single answer), a prime such as 7 (only 1 and 7), and a square such as 36 (the middle number must not come twice).</p>
<p>The same loop tells you whether a number n, from 2 upwards, is a prime. This is called trial division: start at d = 2, and answer "no" at the first hit. If there is no hit up to the square root, n is a prime: a bigger divisor would have a small partner, and you would have met that one already.</p>`]]},
faq:[
["Why do so many tasks want the answer modulo 10⁹ + 7?", `<p>The real answer would often have hundreds of digits. The remainder fits into an ordinary 32-bit integer. The number 10⁹ + 7 is small enough that the product of two remainders still fits into 64 bits. And it is a prime, so even dividing is possible, with a modular inverse. Other large primes would do as well: this one has become the habit.</p>`],
["May I take the remainder at any moment?", `<p>When you add, subtract and multiply, yes: the final remainder stays the same. But not before you compare: 8 is more than 5, and modulo 7 they become 1 and 5. And not before you divide: 10 // 2 is 5, but 10 % 7 is 3, and 3 // 2 is 1. To divide by 2 modulo an odd prime m, multiply by the inverse, <code>pow(2, m - 2, m)</code>. For m = 7 it is 4, and 3 × 4 = 12, which is 5 modulo 7.</p>`],
["Why is gcd(a, b) the same as gcd(b, a % b)?", `<p>Take 50 and 15. 50 is three times 15, and 5 is left. A number that divides both 50 and 15 also divides what is left, because it divides everything that you took away. The other way round, a number that divides 15 and 5 also divides 50. So both pairs have the same common divisors, and the same largest one. The second number shrinks each time, until it is 0. Then the first one is the answer.</p>`],
["Why is <code>-123 % 10</code> equal to 7?", `<p>Because Python's <code>//</code> always rounds down. −123 // 10 is −13, and −13 × 10 + 7 is −123. So with a positive divisor the remainder is never negative. In C and Java the result is −3, because they round towards zero. If you want the digits of a negative number, work with <code>abs(n)</code> and put the minus back at the end.</p>`],
["How do I test for a square number without rounding errors?", `<p>With <code>math.isqrt(n) ** 2 == n</code>. <code>isqrt</code> gives the whole part of the root and is always exact. <code>math.sqrt</code> gives a float, and a float has only about 16 digits. For n = 4503599761588224 it says 67108865.0, which looks like a whole root. But 67108865 × 67108865 is one more than n.</p>`]],
myth:[
["1 is a prime number", `A prime has exactly two divisors: 1 and itself. The number 1 has only one. A loop that looks for divisors from 2 upwards finds none for 1 and says "prime". So check <code>n &lt; 2</code> before the loop.`],
["Going up to the square root is fast for every number", `A number with 12 digits needs fewer than a million checks. A number with 20 digits can need almost 10,000,000,000. Programs that need very large primes use other tests, such as Miller-Rabin.`],
["<code>int(a / b)</code> is the same as <code>a // b</code>", `<code>/</code> gives a float with about 16 digits. The end of <code>int(10**17 / 3)</code> is a 2, but the right digit is a 3, and <code>10**17 // 3</code> has it. Below zero they differ too: <code>int(-7 / 2)</code> is −3, and <code>-7 // 2</code> is −4.`],
["For a fair shuffle, swap each card with any random card", `With 3 cards that gives 3 × 3 × 3 = 27 equally likely runs, but there are only 6 orders. 27 can't be shared out evenly among 6, so some orders come more often. Choose only among the cards that have no fixed place yet: 3 × 2 × 1 = 6 runs, one for each order.`]]});
// ==== dsa.patterns ====
MORE({id:"dsa.patterns",
wk:{t:"Two videos for one train ride: which pattern is it?",
h:`<p>Your train ride takes 50 minutes. On your phone are six videos of <code>[22, 40, 8, 29, 15, 20]</code> minutes. You want to watch exactly two of them to the end, and have as little time left over as possible. How many minutes do the two take together?</p>
<p>In an interview nobody names the pattern. You only hear the task, and one more thing: there can be up to 100,000 videos.</p>`,
steps:[
["1. The slow way first", `<p>Try every pair. Six videos make 15 pairs, and n videos make about n²/2. The best pair is 29 + 20 = 49 minutes.</p>
<p>Say this out loud in an interview, because it always gives the right answer. Then look at the limit: 100,000 videos make about 5 billion pairs. That is far too many. You need something like O(n log n).</p>`],
["2. Read the task for clues", `<ul><li><b>Exactly two videos</b>: a question about pairs. Think of a hash map and of two pointers.</li>
<li><b>Any two, not two neighbours</b>: so a sliding window is out.</li>
<li><b>As much as possible, but at most 50</b>: you don't look for one exact total.</li>
<li><b>The order of the list means nothing</b>: so you may sort it.</li></ul>
<p>Two candidates are left. Don't type yet. Try each one on the example first, by hand.</p>`],
["3. The first candidate fails", `<p>With a hash map you ask at each video: have I already seen 50 minus this length? 22 needs a 28, 40 needs a 10, 8 needs a 42, 29 needs a 21, 15 needs a 35, and 20 needs a 30. None of them is in the list, so the map finds nothing. But 49 minutes are possible.</p>
<p>A hash map answers "is <i>exactly</i> this number there?". You need "what is the longest one that <i>still fits</i>?". One minute with the example has saved you from writing the wrong program.</p>
<p>Another quick idea: take the longest video, then the longest one that still fits. That gives 40 + 8 = 48. Close, but wrong as well.</p>`],
["4. The second candidate: sort, then two pointers", `<p>"The longest one that still fits" is a question about order. So sort: <code>[8, 15, 20, 22, 29, 40]</code>. Put one finger on the shortest video and one on the longest, and add the two. Each look crosses out one video for ever:</p>
<ul><li><b>Too long together?</b> Then the long one is too long even with the shortest video that is left. Cross out the long one.</li>
<li><b>It fits?</b> Then the short one has the longest partner that is left, and can't do better. Note the total, and cross out the short one.</li></ul>
<p>Carry three things along: the two fingers, and the best total so far.</p>`],
["5. Trace it", `<table class="trace"><tr><th>short</th><th>long</th><th>sum</th><th>fits?</th><th>best</th><th>out</th></tr>
<tr><td>8</td><td>40</td><td>48</td><td>yes</td><td>48</td><td>8</td></tr>
<tr><td>15</td><td>40</td><td>55</td><td>no</td><td>48</td><td>40</td></tr>
<tr><td>15</td><td>29</td><td>44</td><td>yes</td><td>48</td><td>15</td></tr>
<tr><td>20</td><td>29</td><td>49</td><td>yes</td><td>49</td><td>20</td></tr>
<tr><td>22</td><td>29</td><td>51</td><td>no</td><td>49</td><td>29</td></tr></table>
<p>The last column is the video that you cross out. Look at the third row: 15 + 29 fits, and 40 was too long for the 15 already. So 15 can't get more than 44, and it is done.</p>
<p>At the end only the 22 is left, and one video isn't a pair: stop. The answer is 49, after 5 looks instead of 15 pairs.</p>`],
["6. The code", `<pre><code class="py">def best_two(videos, ride):
    videos = sorted(videos)
    left, right = 0, len(videos) - 1
    best = 0
    while left &lt; right:
        total = videos[left] + videos[right]
        if total &lt;= ride:
            best = max(best, total)
            left += 1
        else:
            right -= 1
    return best

best_two([22, 40, 8, 29, 15, 20], 50)  # -&gt; 49</code></pre>`],
["7. The cost, and what a few other words would change", `<p>Sorting is O(n log n). After that, each look crosses out one video: O(n). Together that is O(n log n). Test a list with one video, a ride that is too short for any pair (the code gives 0), and two videos of the same length.</p>
<p>Now change a few words of the task, and another pattern wins:</p>
<ul><li><b>Exactly 50 minutes</b>: now the hash map is right, in O(n) and without sorting. In this list, there is no such pair.</li>
<li><b>Two videos that are neighbours in the list</b>: one pass over the neighbours. The answer is 40 + 8 = 48, and sorting would be a mistake.</li>
<li><b>As many videos as you like</b>: dynamic programming over the minutes from 0 to 50. The answer is 22 + 8 + 20 = 50.</li></ul>
<p>The six videos never changed. Only a few words did.</p>`]]},
faq:[
["Subarray, subsequence, subset: what is the difference?", `<p>These words decide the pattern, so read them twice. A <b>subarray</b> (in a text: substring) is one piece without gaps. A <b>subsequence</b> may skip items, but it keeps their order. A <b>subset</b> is any choice, without an order. In [3, 1, 2], the piece [3, 1] is a subarray. [3, 2] is only a subsequence, because it skips the 1. As subsets, [3, 2] and [2, 3] are the same. For the first, think of a window or prefix sums. For the second, think of dynamic programming. For the third, think of backtracking or dynamic programming.</p>`],
["I understand every solution I read. Why can't I find one myself?", `<p>Because reading skips the hardest step: from the text to the first idea. So train that step alone. Take ten mixed problems and don't solve them. Give each one two minutes, and write down the clue, the pattern and the cost. Then compare with the solutions. If you had to read a solution, close it, and write it again from an empty page two days later, and once more after a week.</p>`],
["How do I notice that one pattern isn't enough?", `<p>Cut the question into parts. "The 10 most frequent words in a book" asks two things. How often does each word occur? A hash map counts that. Which 10 counts are the largest? A heap finds them. The first pattern makes the input for the second. When steps run one after the other, their costs are added, so the slowest step decides. Other pairs that you will meet: sorting and two pointers, or binary search on the answer and a simple check.</p>`],
["Should I learn the templates by heart?", `<p>Learn what each line is for, not the letters. In a sliding window, one line lets an item in, a loop lets items out while the rule is broken, and one line notes the best result. A new problem changes the rule, and maybe the place where you note the result. If you know the job of each line, you can write the code again even when you are nervous. A text learned by heart doesn't tell you what to change.</p>`],
["What if the task doesn't say how big the input is?", `<p>Ask. "How many items can there be?" is a good question, and the answer often tells you which patterns are too slow. If you hear "you decide", name the simple solution and its cost, and then aim for O(n log n) or O(n). Ask two more things: is the data sorted, and can the numbers be negative? With negative numbers, for example, a sliding window for a target sum no longer works.</p>`]],
myth:[
["If it says <i>longest substring</i>, it is a sliding window", `The words are a hint, not a proof. Look for the longest part of <code>abcba</code> that reads the same backwards. It is the whole word. But a window sees "ab", calls it broken and shrinks, so it never gets there. When you look for the longest piece, a window is safe if every part of a good piece is good too.`],
["Sorting first can't do any harm", `It costs O(n log n), and it destroys the old order. After sorting, "three days in a row" and "the next warmer day" mean nothing any more. Sort when the answer depends only on the values. If you also need the old places, sort pairs of (value, place).`],
["A loop inside a loop is always too slow", `Look at the size of the input. 1,000 items make about 500,000 pairs, and a computer goes through them in a moment. Then the simple solution is a good solution. Say its cost, and say what you would change for 100,000 items.`],
["Every problem hides a pattern", `Some tasks only want careful work: read a grid in a spiral, or add two long numbers digit by digit. All the rules are in the text, and the hard part is the edge cases, not an idea. If you find no clue, try to do exactly what the text says.`]]});
// ==== dsa.fastslow ====
MORE({id:"dsa.fastslow",
wk:{t:"Which digits of 1 ÷ 88 repeat for ever?",
h:`<p>A calculator shows 1 ÷ 88 as 0.0113636364, with the last digit rounded. It looks as if the 36 repeats for ever. How many digits come before the repeating part, and how many digits repeat? Find both numbers without keeping a list.</p>
<p>This is how you divide on paper: put a 0 behind the remainder, see how many times 88 fits into it, write down that digit, and go on with the new remainder. You begin with the remainder 1.</p>`,
steps:[
["1. The obvious way: note every remainder", `<table class="trace"><tr><th>remainder</th><th>with a 0</th><th>digit</th><th>new one</th></tr>
<tr><td>1</td><td>10</td><td>0</td><td>10</td></tr>
<tr><td>10</td><td>100</td><td>1</td><td>12</td></tr>
<tr><td>12</td><td>120</td><td>1</td><td>32</td></tr>
<tr><td>32</td><td>320</td><td>3</td><td>56</td></tr>
<tr><td>56</td><td>560</td><td>6</td><td>32</td></tr></table>
<p>The remainder 32 was there before, so from now on everything repeats. Before the first 32 you wrote 3 digits: 0, 1, 1. After it, 2 digits repeat: 3, 6.</p>
<p>That is right, and with a dict from remainder to position it is quick. But the list of notes can get long. For 1 ÷ 97, you write down 96 remainders before one comes back. If you divide by a number with nine digits, it can be hundreds of millions.</p>`],
["2. Each remainder leads to exactly one next", `<p>The next remainder is <code>remainder * 10 % 88</code>. It depends on nothing else. So the remainders form a chain, like a linked list: 1 → 10 → 12 → 32 → 56 → 32 and so on. Only 88 different remainders are possible, so the chain must come back to an old one. There is always a loop, also called a cycle.</p>
<p>Careful: compare the remainders, not the digits. In 0.0113636 the digit 1 comes twice, and nothing repeats there. The digit is only what you see. The remainder decides how it goes on.</p>`],
["3. Two speeds, until they meet", `<p>Carry two remainders along. Both start at 1. In each round, <code>slow</code> goes one step and <code>fast</code> goes two.</p>
<table class="trace"><tr><th>round</th><th>slow</th><th>fast</th></tr>
<tr><td>1</td><td>10</td><td>12</td></tr>
<tr><td>2</td><td>12</td><td>56</td></tr>
<tr><td>3</td><td>32</td><td>56</td></tr>
<tr><td>4</td><td>56</td><td>56</td></tr></table>
<p>As soon as both are in the loop, fast comes one step closer from behind in each round. So they must meet, here at 56. The loop doesn't begin there. But the meeting tells you something: in 4 rounds, slow went 4 steps and fast went 8, and they stand at the same place. So the 4 extra steps were whole laps.</p>`],
["4. Where does the loop begin, and how long is it?", `<p>Put slow back to 1. Fast stays at 56. From now on, both go one step at a time.</p>
<table class="trace"><tr><th>step</th><th>slow</th><th>fast</th></tr>
<tr><td>1</td><td>10</td><td>32</td></tr>
<tr><td>2</td><td>12</td><td>56</td></tr>
<tr><td>3</td><td>32</td><td>32</td></tr></table>
<p>Fast is always 4 steps ahead of slow, and 4 steps are whole laps. So at the moment when slow enters the loop, both stand on the same number. It can't happen earlier, because fast is in the loop and slow isn't. The number is 32, after 3 steps: <b>3 digits come before the loop</b>.</p>
<p>Now leave slow at 32, and walk on with fast until it is back: 32 → 56 → 32. That took 2 steps: <b>2 digits repeat</b>. So 1 ÷ 88 is 0.011, and then 36 again and again.</p>`],
["5. The code", `<pre><code class="py">def repeating(top, bottom):
    def step(r):
        return r * 10 % bottom

    start = top % bottom  # here: 1
    slow, fast = step(start), step(step(start))
    while slow != fast:
        slow, fast = step(slow), step(step(fast))

    before, slow = 0, start
    while slow != fast:
        slow, fast = step(slow), step(fast)
        before += 1

    length, fast = 1, step(slow)
    while fast != slow:
        fast = step(fast)
        length += 1
    return before, length

repeating(1, 88)  # -&gt; (3, 2)</code></pre>`],
["6. The cost, and the cases to test", `<p>With <code>a</code> digits before the loop and <code>c</code> digits in it, the two meet after at most <code>a + c</code> rounds. The other two walks take <code>a</code> steps and <code>c</code> steps. So it is O(a + c) time and O(1) extra space. The dict needs O(a + c) space, but then you work out each remainder only once.</p>
<p>Test 1 ÷ 3, where nothing comes before the loop: (0, 1). Test 1 ÷ 97: (0, 96). And test 1 ÷ 8 = 0.125, which ends. There the remainder becomes 0, and 0 leads to 0 again. The code gives (3, 1): three digits, and then zeros for ever. In 100 ÷ 88 = 1.13636…, the 1 before the point doesn't count. So the code starts with 100 % 88 = 12 and gives (1, 2).</p>`]]},
faq:[
["Could the fast pointer take three steps?", `<p>To find out if there is a loop, yes: if both start at the same node, they still meet. But the second part, finding the start, can fail. When slow goes back to the head, fast has to be whole laps ahead of it. With three steps, fast can also be half a lap ahead, and then the two walk on for ever and never meet. With two steps, each round closes the gap by exactly one. That always works, and it is easy to explain.</p>`],
["There are two middle nodes. Which one do I get?", `<p>That depends on your <code>while</code>. Let both start at the head. With <code>while fast and fast.next</code>, slow stops at the second one. With <code>while fast.next and fast.next.next</code>, it stops at the first one, but then you must check for an empty list first. To cut a list in two for merge sort, take the first one and cut after it. If you cut after the second one, a list of two nodes stays whole, and the recursion never ends.</p>`],
["Is a set the wrong answer then?", `<p>No. It is correct, short and O(n) in time. It even gives you the start of the loop: the first node that you see for the second time. Its price is one entry for each node. In an interview, name the set first. If they ask for less memory, go on to the two pointers. And put the nodes themselves into the set, not their values, because two nodes can hold the same value.</p>`],
["When do I write <code>is</code>, and when <code>==</code>?", `<p>For nodes, write <code>slow is fast</code>. It asks: is this the very same node? For numbers, such as remainders or positions in a list, write <code>==</code>. It asks: are they equal? Don't use <code>is</code> for numbers. In Python, two equal numbers can be two different objects, and then <code>is</code> says False. With small numbers it often works by luck, and that hides the mistake.</p>`],
["I have found the loop. How do I repair the list?", `<p>First find the node where the loop begins. Then walk round the loop with a new pointer, until you stand on the node whose <code>next</code> is that first node. This is the last node of the list. Set its <code>next</code> to None. It also works when the whole list is one loop: then the loop begins at the head. Afterwards, walk through the list once and check that it ends.</p>`]],
myth:[
["It finds a loop in any graph", `It needs items with one next item at most, as in a linked list. At a crossing in a city there are several roads, so there is no single "next step" that the two pointers could take. For such a graph, use a depth-first search. With one-way roads, it has found a loop when it gets to a place that it has started, but not finished.`],
["Two speeds make it faster than a set", `Both are O(n), and the set often takes fewer steps, because it visits each node once. The two pointers take three steps in every round. What they save is memory: two variables instead of one entry for each node.`],
["The number of rounds until they meet is the length of the loop", `It is a whole number of laps, and that can be more than one. With 1 ÷ 88 the two meet after 4 rounds, but only 2 digits repeat. To get the length, walk round the loop once and count.`],
["This trick finds a repeated number in any list", `Each number has to work as a position, because it says where to go next. That is true for n + 1 numbers from 1 to n. In <code>[500, 7, 500]</code> there is no position 500, and the program stops with an error. For such a list, use a set.`]]});
// ==== dsa.quickselect ====
MORE({id:"dsa.quickselect",
wk:{t:"Where should the bus stop go?",
h:`<p>A long road begins at a bridge, and nine houses stand along it. The list says how many minutes each house is from the bridge, on foot: <code>[25, 16, 10, 3, 6, 2, 21, 9, 61]</code>. A bus stop will be built somewhere on this road. Where should it be, so that the nine walks to the stop add up to as few minutes as possible?</p>`,
steps:[
["1. The obvious ways", `<p><b>Take the average?</b> It is 17. With the stop at minute 17, the nine walks add up to 112 minutes. With the stop at the house at minute 10, they add up to only 103. So the average is wrong: one house far out, at minute 61, pulls it away from all the others.</p>
<p><b>Try every house?</b> That gives the right answer. But for each of n houses you add up n walks: O(n²). With 100,000 houses, that makes 10 billion walks.</p>`],
["2. What are you really looking for?", `<p>Put the stop somewhere, and then move it one minute farther from the bridge. Everybody you leave behind now walks one minute more. Everybody in front of you walks one minute less. So always move towards the side with more houses, until both sides have the same number.</p>
<p>That place is the house in the middle, with four houses on each side. It is called the <b>median</b>. How far out the last house is makes no difference, only on which side it stands.</p>
<p>In a sorted list, the median would be at place 4, counted from 0. Sorting costs O(n log n). But it puts all nine houses in order, and you need only one place.</p>`],
["3. Split, and forget one side", `<p>Pick any house as the <b>pivot</b>, and go through the list once. Who is nearer to the bridge, who is farther away? Now you know the pivot's place in the order: right after all the nearer ones. Compare it with k, the place that you look for:</p>
<ul><li><b>k is smaller than the number of nearer houses.</b> Then it is one of them. Go on with these, and k stays the same.</li>
<li><b>k is the pivot's place.</b> Found.</li>
<li><b>k is bigger.</b> Then it is one of the farther houses. Go on with these. The nearer ones and the pivot drop out, so take their number away from k.</li></ul>
<p>Carry two things along: the houses still in play, and k.</p>`],
["4. Trace it", `<p>As the pivot, take the item that stands halfway through the list, so that you can follow by hand. With an even number of items, it's the first one after the middle. This isn't the median, because the list isn't sorted.</p>
<table class="trace"><tr><th>k</th><th>pivot</th><th>near</th><th>far</th><th>go on in</th></tr>
<tr><td>4</td><td>6</td><td>3 2</td><td>25 16 10 21 9 61</td><td>far</td></tr>
<tr><td>1</td><td>21</td><td>16 10 9</td><td>25 61</td><td>near</td></tr>
<tr><td>1</td><td>10</td><td>9</td><td>16</td><td>found</td></tr></table>
<p>Round 1: only 2 houses are nearer than 6, and you look for place 4. So it is one of the farther ones. The 3, the 2 and the 6 drop out, and k becomes 4 − 3 = 1. Round 2: 3 houses are nearer than 21, so place 1 is one of them, and k stays. Round 3: exactly one house is nearer than 10, so 10 stands at place 1.</p>
<p>The stop goes to minute 10. You looked at 9 + 6 + 3 = 18 houses, and you never put them all in order.</p>`],
["5. The code", `<pre><code class="py">def bus_stop(houses):
    a, k = houses, len(houses) // 2
    while True:
        pivot = a[len(a) // 2]
        near = [x for x in a if x &lt; pivot]
        far = [x for x in a if x &gt; pivot]
        gone = len(a) - len(far)
        if k &lt; len(near):
            a = near
        elif k &lt; gone:
            return pivot
        else:
            a, k = far, k - gone

bus_stop([25, 16, 10, 3, 6, 2, 21, 9, 61])  # -&gt; 10</code></pre>
<p><code>gone</code> counts the nearer houses and the pivot, together with all houses at the same place as the pivot.</p>`],
["6. The cost, and a better pivot", `<p>If each pivot halves the list, you look at n + n/2 + n/4 + … houses. That sum stays below 2n, so it is O(n). The new lists need O(n) extra space.</p>
<p>But if the pivot is always the nearest or the farthest house, only one house drops out in each round. That makes n + (n − 1) + (n − 2) + …, up to about n²/2. For a simple fixed rule, such as "the item halfway", somebody can always build such an unlucky list. So in real code, write <code>random.choice(a)</code>. Then no list is unlucky every time.</p>
<p>Test a single house, several houses at the same place, and an even number of houses. With an even number, every place between the two middle houses is equally good. An empty list has no middle, so check for it first.</p>`]]},
faq:[
["In one version k changes, in another it never does. Why?", `<p>They count from different places. The version with new lists looks for place k <i>in the part that is left</i>. When smaller items drop out, everybody behind them moves up, so you take their number away from k. The in-place version removes nothing. It moves two borders, <code>lo</code> and <code>hi</code>, inside the whole list, and there place k is always place k. Both are right. Mixing them is a typical bug.</p>`],
["How can the pivot be in its final place if nothing is sorted?", `<p>Its place depends on one number only: how many items are smaller. If 3 items are smaller, the pivot belongs at place 3, counted from 0. It makes no difference in which order those 3 stand. So counting is enough, and one pass does it. Sorting does much more: it finds the place of every item.</p>`],
["Is it really faster than <code>sorted(a)[k]</code> in Python?", `<p>For a short list, no. <code>sorted</code> runs in fast built-in code, and your own loop doesn't. With a very long list in random order, such as a million numbers, quickselect can win, because it has less to do. If the list is almost in order already, <code>sorted</code> is very quick and wins again. So measure with your own data. In an interview, name both: one simple line in O(n log n), or O(n) on average if that line is too slow.</p>`],
["I need the median and the 99th percentile. Do I search twice?", `<p>Yes, but the second search is shorter. After an in-place search for the median, no number to the right of it is smaller. The 99th percentile is on that side, so you search only there. If you need many places, such as every single percentile, sort once. After that, each answer takes one step.</p>`],
["What if the numbers don't fit into memory?", `<p>Quickselect needs the whole list. For the 10 largest numbers, read the file once and keep a heap of 10. For the median, such a heap would hold half of the file. So guess instead: take a value, read the file once, and count how many numbers are smaller. Too few? Guess higher. This is a binary search over the possible values. For whole numbers of 32 bits, it takes at most 32 passes and hardly any memory.</p>`]],
myth:[
["It halves the list each time, so it is O(log n)", `The number of <i>rounds</i> is about log n. But each round looks at every item that is still in play: n, then n/2, then n/4. Together that is about 2n, so O(n). Binary search is O(log n) because it looks at only one item in each round. It can do that because its list is sorted.`],
["With a random pivot, the worst case is O(n)", `The worst case is still O(n²). It only becomes very unlikely. And a random pivot doesn't help Lomuto's split when many items are equal: then only a few drop out in each round. A three-way split repairs that. In an interview, say: O(n) on average, O(n²) in the worst case.`],
["<code>a[len(a) // 2]</code> is the median", `Only if the list is sorted and has an odd number of items. With an even number there are two middle items, and the median is usually the average of both. In an unsorted list, it is just the item that happens to stand halfway: fine as a pivot, but usually wrong as an answer.`],
["In <code>[5, 5, 7]</code> the second smallest is 7", `It is 5. The k-th smallest is the item at that place after sorting, and equal items take one place each. Some tasks want the second smallest <i>different</i> value. Then remove the repeats first, for example with <code>set(a)</code>. Ask which one is meant.`]]});
// ==== dsa.dijkstra ====
MORE({id:"dsa.dijkstra",
wk:{t:"The cheapest tickets to the island",
h:`<p>You want to get from Home to the Island for as little money as possible. These one-way tickets exist, with their prices in euros:</p>
<pre><code>Home: Town 5, City 8, Island 40
Town: City 6, Port 14
City: Port 6, Island 20
Port: Island 9</code></pre>
<p>What is the lowest price, and which tickets do you buy?</p>`,
steps:[
["1. Three quick ideas", `<ul><li><b>The fewest tickets.</b> That is what BFS finds: straight to the Island, for 40 euros.</li>
<li><b>Always the cheapest ticket from where you are.</b> Town 5, City 6, Port 6, Island 9. That makes 26 euros. It is better, but not the best.</li>
<li><b>Try all routes.</b> This is right, and here there are only 6. But every new place can double the number of routes. With 22 places, there can be more than a million.</li></ul>`],
["2. Which price is already sure?", `<p>Look at the tickets from Home. Now you know three prices: Town 5, City 8, Island 40. The 8 and the 40 may still fall, because there may be a cheaper way through another place.</p>
<p>But the 5 for Town is sure. Every other way to Town begins with another ticket from Home, and those cost at least 8 already. More tickets never make it cheaper, because no ticket gives you money back.</p>
<p>This is the whole idea: <b>the lowest of all open prices is final</b>. Go on from that place, look at the tickets there, and ask again.</p>`],
["3. What to carry along", `<ul><li><b>The lowest known price</b> of each place, in a dict.</li>
<li><b>A heap of the open prices</b>, so that you get the lowest one quickly.</li>
<li><b>Where you came from</b> at that price. At the end, these notes give you the route.</li></ul>
<p>When a price falls, push the new one. The old one stays in the heap, because a heap can't quickly find an entry in its middle. That does no harm. When the old one comes out later, it is higher than the price in the dict, and you throw it away. It is called a <b>stale</b> entry.</p>`],
["4. Trace it", `<table class="trace"><tr><th>take out</th><th>new prices</th><th>heap after</th></tr>
<tr><td>Home 0</td><td>Town 5, City 8, Island 40</td><td>Town 5, City 8, Island 40</td></tr>
<tr><td>Town 5</td><td>Port 19</td><td>City 8, Port 19, Island 40</td></tr>
<tr><td>City 8</td><td>Port 14, Island 28</td><td>Port 14, Port 19, Island 28, Island 40</td></tr>
<tr><td>Port 14</td><td>Island 23</td><td>Port 19, Island 23, Island 28, Island 40</td></tr>
<tr><td>Port 19</td><td>old: throw away</td><td>Island 23, Island 28, Island 40</td></tr>
<tr><td>Island 23</td><td>goal: stop</td><td>Island 28, Island 40</td></tr></table>
<p>The heap is written in order here. In Python's list, only the first entry is sure to be the lowest.</p>
<p>Row 2: from Town to the City would make 5 + 6 = 11. You know 8 already, so the City keeps its price. Row 3: the price for the Port falls from 19 to 14. Its old entry comes out in row 5. The Island has a price from the first row on, but then it falls twice: 40, 28, 23. It is final only when it comes out.</p>
<p>Now follow your notes back: to the Island from the Port, to the Port from the City, to the City from Home. The route is <b>Home, City, Port, Island</b>, for 23 euros.</p>`],
["5. The code", `<pre><code class="py">import heapq

def cheapest(tickets, start, goal):
    best, came_from = {start: 0}, {start: None}
    heap = [(0, start)]
    while heap:
        price, place = heapq.heappop(heap)
        if price &gt; best[place]:
            continue
        if place == goal:
            route = []
            while place is not None:
                route.append(place)
                place = came_from[place]
            return price, route[::-1]
        for nxt, cost in tickets[place].items():
            new = price + cost
            if nxt not in best or new &lt; best[nxt]:
                best[nxt], came_from[nxt] = new, place
                heapq.heappush(heap, (new, nxt))
    return None

tickets = {"Home": {"Town": 5, "City": 8, "Island": 40},
           "Town": {"City": 6, "Port": 14},
           "City": {"Port": 6, "Island": 20},
           "Port": {"Island": 9}, "Island": {}}
answer = cheapest(tickets, "Home", "Island")
answer  # -&gt; (23, ['Home', 'City', 'Port', 'Island'])</code></pre>`],
["6. The cost, and the cases to test", `<p>Each ticket puts at most one entry into the heap, and each push or pop takes O(log V) steps. With V places and E tickets, that is O((V + E) log V) time. The dicts and the heap need O(V + E) extra space.</p>
<p>Test a start that is also the goal (0 euros, no ticket), a goal that can't be reached (<code>None</code>), and two routes at the same price (both are right). A ticket for 0 euros is fine. A negative price isn't: then the lowest open price is no longer final.</p>`]]},
faq:[
["What changes in the code between BFS and Dijkstra?", `<p>Three things. The queue becomes a heap. An entry holds the distance and the place, not only the place. And a place is finished when it <i>comes out</i>, not when you first see it, because a shorter way can still turn up while it waits. You don't need a visited set: comparing with the best known distance does that job. If all roads are equally long, both find the same distances, and BFS is simpler.</p>`],
["I tried a negative road, and the result was right. Is it allowed then?", `<p>No. This code pushes a place again when it finds a shorter way, so it can sometimes repair the damage. But if you stop when the goal comes out, the answer can be wrong, because a shorter way may still turn up. The same places can also come out again and again: there are maps with only 29 places on which almost 50,000 entries leave the heap. And if a loop costs less than zero, the code may never end. For negative roads, use Bellman-Ford.</p>`],
["What if I may change trains at most twice?", `<p>Then one best price for each place isn't enough. The cheapest way to a place may have used up all your changes, and a more expensive way may have one left. So note the best price for each pair: (place, changes so far). One node is now "in the City, after one change". The algorithm stays the same. This trick works for other limits too, such as the fuel in a tank or the keys in a game.</p>`],
["The heap can hold E entries. Why does everybody write log V?", `<p>Both are right. Each road pushes at most one entry, so a push takes O(log E) steps. But V places have fewer than V² one-way roads between them, if there is at most one from each place to each other place. And log V² is 2 · log V. A factor of 2 doesn't count in big-O. So O(log E) is the same as O(log V), and people write the simpler one.</p>`],
["I need the way from every house to the nearest hospital. Do I run it for each house?", `<p>No, once is enough. Start at the hospitals: put all of them into the heap at the beginning, each with distance 0. When a house comes out of the heap, its distance is the one to the nearest hospital. If there are one-way roads, turn them round first, because this search runs from the hospital to the house. In the same way you find the way from every place to one single goal.</p>`]],
myth:[
["It always takes the shortest road from where it stands", `That is another rule, and it can be wrong: in the example above it pays 26 euros, not 23. Dijkstra compares the <i>whole</i> price from the start. It goes on from the place with the lowest total, even if that place is on another part of the map.`],
["With a max-heap, it finds the longest way", `A place is final because going on never makes a way shorter. But going on can always make a way longer, so for the longest way nothing is final. If the graph has cycles, no fast method is known for the longest way without repeats. If it has none, go through the places in topological order.`],
["It only finds the way to one goal", `Let it run until the heap is empty, and it has the shortest way from the start to <i>every</i> place. Stopping at the goal only saves time. But all these ways begin at the same start. For all pairs of places, run it once for each start, or use Floyd-Warshall if the graph is small.`],
["It is only for roads on a map", `The numbers can be minutes, euros or litres of fuel. The places can be situations, such as the pieces of a puzzle in a certain order, and each move is a road to the next situation. What counts is only this: going on must never make a way cheaper.`]]});
// ==== dsa.shortest ====
MORE({id:"dsa.shortest",
wk:{t:"An electric car in the hills: which way uses the least energy?",
h:`<p>An electric car gets energy back when it rolls downhill. So a road can have a number below zero: with -5, you arrive with 5% more in the battery than before. These are the roads on your map, and the part of the battery that each one uses, in percent:</p>
<pre><code>Lake to Camp: 4
Hill to Lake: -5
Lake to Hill: 9
Mill to Hill: 6
Home to Lake: 7
Home to Mill: 2</code></pre>
<p>You start at Home with a half-full battery. What is the least you can use to get to the Camp?</p>`,
steps:[
["1. The nearest place is no longer safe", `<p>Try it the way Dijkstra does. From Home you get to the Mill for 2 and to the Lake for 7. From the Mill you get to the Hill for 8. The lowest open number is now the 7 for the Lake. Dijkstra calls it final and goes on from there: 7 + 4 = 11 for the Camp.</p>
<p>But look at the way over the Hill: 2 + 6 - 5 = 3. It takes you to the Lake for 3, not for 7. The 7 looked safe, because you had already used 8 to get to the Hill, and going on only costs more. With a road below zero, that is no longer true.</p>
<p>You can also try all routes. That is right, but with more places there are soon far too many.</p>`],
["2. Ask every road the same question", `<p>If no place is safe, don't try to finish them one by one. Note the best number that you know for each place: 0 for Home, and nothing yet for the others. Then take the list of all roads and ask at each one: <b>is it better to come by this road?</b></p>
<p>The road from Lake to Hill, for example, asks: is the number at the Lake, plus 9, lower than the number at the Hill? If it is, write the lower number at the Hill. This step is called <b>relaxing</b> the road.</p>
<p>When you get to the end of the list, that was one round. Some numbers are lower now, so a road that couldn't help before may help now. So start a new round.</p>`],
["3. How many rounds are enough?", `<p>The best route never visits a place twice. If it did, there would be a loop in it, and a loop never gives you energy: what you get back downhill is less than what you spent on the way up. So with 5 places, the best route has at most 4 roads.</p>
<p>Each round makes at least one more road of that route right. After round 1, the first place after Home has its final number, after round 2 the second one, and so on. So 4 rounds are always enough: one less than the number of places.</p>
<p>You can often stop earlier. When a whole round changes nothing, the next one won't change anything either.</p>`],
["4. Round 2, road by road", `<p>After round 1 you know two places: the Mill for 2 and the Lake for 7. Now you read the list again from the top. The last two columns show the number at the end of the road. A question mark means that no way is known yet.</p>
<table class="trace"><tr><th>road</th><th>sum</th><th>before</th><th>after</th></tr>
<tr><td>Lake, Camp</td><td>7 + 4 = 11</td><td>?</td><td>11</td></tr>
<tr><td>Hill, Lake</td><td>?</td><td>7</td><td>7</td></tr>
<tr><td>Lake, Hill</td><td>7 + 9 = 16</td><td>?</td><td>16</td></tr>
<tr><td>Mill, Hill</td><td>2 + 6 = 8</td><td>16</td><td>8</td></tr>
<tr><td>Home, Lake</td><td>0 + 7 = 7</td><td>7</td><td>7</td></tr>
<tr><td>Home, Mill</td><td>0 + 2 = 2</td><td>2</td><td>2</td></tr></table>
<p>The road down from the Hill can't help yet, because nobody knows a way to the Hill when its turn comes. One row later the Hill gets a 16, and then the better 8.</p>`],
["5. All the rounds", `<p>Home always stays at 0. These are the other numbers after each round:</p>
<table class="trace"><tr><th>round</th><th>Mill</th><th>Hill</th><th>Lake</th><th>Camp</th></tr>
<tr><td>start</td><td>?</td><td>?</td><td>?</td><td>?</td></tr>
<tr><td>1</td><td>2</td><td>?</td><td>7</td><td>?</td></tr>
<tr><td>2</td><td>2</td><td>8</td><td>7</td><td>11</td></tr>
<tr><td>3</td><td>2</td><td>8</td><td>3</td><td>11</td></tr>
<tr><td>4</td><td>2</td><td>8</td><td>3</td><td>7</td></tr>
<tr><td>5</td><td>2</td><td>8</td><td>3</td><td>7</td></tr></table>
<p>In round 3, the road down from the Hill brings the Lake from 7 to 3. The road to the Camp is at the top of the list, so it was asked before that. Its turn comes again in round 4: 3 + 4 = 7. Round 5 changes nothing, so you are done. The answer is <b>7%</b>, by way of the Mill, the Hill and the Lake.</p>
<p>This list is in an unlucky order, so you need all 4 rounds. In another order it can be quicker. The result is always the same.</p>`],
["6. The code", `<pre><code class="py">def least_energy(places, roads, start):
    best = {p: float("inf") for p in places}
    best[start] = 0
    # V - 1 rounds, and one more to check
    for _ in places:
        changed = False
        for a, b, energy in roads:
            if best[a] + energy &lt; best[b]:
                best[b] = best[a] + energy
                changed = True
        if not changed:
            return best
    # still changing: some loop gives you energy
    return None

places = ["Home", "Mill", "Hill", "Lake", "Camp"]
roads = [("Lake", "Camp", 4), ("Hill", "Lake", -5),
         ("Lake", "Hill", 9), ("Mill", "Hill", 6),
         ("Home", "Lake", 7), ("Home", "Mill", 2)]
least_energy(places, roads, "Home")["Camp"]  # -&gt; 7</code></pre>`],
["7. The cost, and the cases to test", `<p>Each round asks all E roads, and there are at most V rounds. That makes O(V · E) time. You keep one number for each place, so the extra space is O(V).</p>
<p>Test a place that can't be reached (it stays at infinity), a start without any road, and the same roads in another order. Then test a loop that gives energy. Change the 9 from Lake to Hill into a 4: now each lap ends with 1% more, the numbers fall in every round, and the function returns <code>None</code>. No real car can do that. So here <code>None</code> tells you that a number on your map is wrong.</p>`]]},
faq:[
["Can't I add the same number to every road, so that none is below zero?", `<p>No, because this can change the winner. Say one way is a single road of 1. Another way has two roads, 2 and -2. It costs 0 and wins. Now add 2 to every road. The single road costs 3. The two roads cost 4 and 0, together 4, so they lose. A way with more roads gets more added to it. What does work is a number that depends on the places at both ends: the detailed explanation above shows how.</p>`],
["What do I do with two-way roads?", `<p>Put each one into the list twice, once for each direction. The two numbers can differ, such as 9 up and -5 down. But their sum must not be below zero. If a road costs -5 in both directions, driving there and back is already a loop that gives you 10. You can do that again and again, so there is no lowest number. In an undirected graph, one road below zero is enough for this.</p>`],
["How do I get the route, and not only the number?", `<p>As with Dijkstra: when a number gets better, note the place you came from. At the end, follow the notes back from the goal. But first make sure that no loop pays. With such a loop, the notes can run in a circle, and you never get back to the start. Do you want to print that loop? Take a place that still changed in round V, and follow the notes back V times. Now you are on the loop. Go on until you meet the same place again. The places that you pass are the loop, backwards.</p>`],
["I use <code>10**9</code> for \"not reached yet\". Is that as good as infinity?", `<p>Not with roads below zero. Say two places can't be reached, so both hold 10**9, and a road of -5 leads from one to the other. Then 10**9 - 5 is lower than 10**9, and the second place gets 999,999,995. That looks like a real distance, but no way leads there. <code>float("inf")</code> is safe, because infinity minus 5 is still infinity. If you have to use a big number, skip every road whose start hasn't been reached.</p>`],
["Bellman-Ford can do more than Dijkstra. Why don't I always use it?", `<p>You pay for that with time. With 10,000 places and 40,000 roads, it may have to ask 400 million times. On the same map, Dijkstra needs fewer than a million steps. If no road is below zero, both give the same answer, so take the faster one. Bellman-Ford can stop early when the list is in a lucky order, but you can't count on that.</p>`]],
myth:[
["With one road below zero, there is no shortest way any more", `Only a <i>loop</i> with a total below zero does that, because you can drive it again and again. A single one-way road below zero is no problem. The answer may be below zero, too: in the example above, the way from the Hill to the Lake costs -5. You can't repeat that for free, because the way back up costs 9.`],
["If a loop pays, I just forbid visiting a place twice", `Then a best way does exist, but Bellman-Ford can't find it. It keeps one number for each place, and doesn't know which places a way has already used. For large graphs, no fast method is known. The question is NP-hard, like the longest way without repeats.`],
["Floyd-Warshall only finds ways with one stop in between", `It asks if the way from i to j gets shorter through k. That sounds like one stop. But the two halves, i to k and k to j, can already have stops of their own from the rounds before. So in the end, a way can have any number of stops.`],
["With roads below zero, I always need Bellman-Ford", `Not if no road leads back. Think of ski runs without the lifts: they only go down, so you never come back to a place that you have left. Go through the places from the top to the bottom, and ask each run once. This is called a topological order. With it, O(V + E) steps are enough, also with numbers below zero.`]]});
// ==== dsa.unionfind ====
MORE({id:"dsa.unionfind",
wk:{t:"How many wells do six gardens need?",
h:`<p>Six gardens, A to F, need water. One well is enough for all gardens that are joined by pipes. Without any pipe, that makes six wells. Now these pipes are laid, one after the other:</p>
<pre><code>A to B
C to D
B to D
A to D
E to F
F to D</code></pre>
<p>How many wells do you need after each pipe?</p>`,
steps:[
["1. Two obvious ways, and what they cost", `<ul><li><b>Search after each pipe.</b> Start in a garden, follow the pipes, and tick off every garden you get to. Then start again in a garden without a tick. The number of starts is the number of wells. This is right, but after every new pipe you begin from zero.</li>
<li><b>A colour for each group.</b> Gardens that are joined have the same colour. Now the question is easy, but joining is slow. When a pipe joins a red and a blue group, you have to paint all the blue gardens red. With 1,000 gardens and an unlucky order, it's always the big group that has to change. Then 999 pipes make you paint almost 500,000 times.</li></ul>`],
["2. One garden speaks for its group", `<p>With colours, every garden has to know the answer itself. It's enough if every garden knows <b>whom to ask</b>. So each garden gets a note with one name on it. Each group has one leader, and the leader's note shows its own name.</p>
<p>To find the leader of a garden, follow the notes until a garden names itself. If two gardens lead to the same leader, they are in the same group.</p>
<p>Now joining is easy: change <b>one</b> note. On the note of one leader, write the name of the other leader. Every garden that led to the first one now leads to the second one, although its own note is the same as before.</p>`],
["3. What to carry along", `<ul><li><b>The note of each garden.</b> In the code it is called <code>parent</code>. At the start, each garden names itself.</li>
<li><b>The size of each group</b>, kept at its leader. The smaller group joins the bigger one, so that fewer gardens get a longer way to their leader. This is <b>union by size</b>.</li>
<li><b>The number of wells.</b> It starts at 6. Each time two groups become one, it goes down by 1.</li></ul>
<p>And one trick: shorten the way while you walk it. When you pass a garden, copy the name from the next note onto its own note. The next walk from there skips a step. This is <b>path compression</b>.</p>`],
["4. Trace it", `<p>The columns A to F show the note of each garden after the pipe is laid. Bold means that this note has just changed.</p>
<table class="trace"><tr><th>pipe</th><th>A</th><th>B</th><th>C</th><th>D</th><th>E</th><th>F</th><th>wells</th></tr>
<tr><td>none</td><td>A</td><td>B</td><td>C</td><td>D</td><td>E</td><td>F</td><td>6</td></tr>
<tr><td>A, B</td><td>A</td><td><b>A</b></td><td>C</td><td>D</td><td>E</td><td>F</td><td>5</td></tr>
<tr><td>C, D</td><td>A</td><td>A</td><td>C</td><td><b>C</b></td><td>E</td><td>F</td><td>4</td></tr>
<tr><td>B, D</td><td>A</td><td>A</td><td><b>A</b></td><td>C</td><td>E</td><td>F</td><td>3</td></tr>
<tr><td>A, D</td><td>A</td><td>A</td><td>A</td><td><b>A</b></td><td>E</td><td>F</td><td>3</td></tr>
<tr><td>E, F</td><td>A</td><td>A</td><td>A</td><td>A</td><td>E</td><td><b>E</b></td><td>2</td></tr>
<tr><td>F, D</td><td>A</td><td>A</td><td>A</td><td>A</td><td><b>A</b></td><td>E</td><td>1</td></tr></table>
<p><b>B, D:</b> B leads to A, and D leads to C. Two leaders, so two groups become one. Both have 2 gardens, so it doesn't matter which leader gives way. Here it's C: its note changes, not the note of D. Now D says C, C says A, and all four belong together.</p>
<p><b>A, D:</b> A is a leader itself. From D you get to C, and from there to A, too. It is the same leader, so nothing is joined and you save no well. This pipe closes a loop. But D's way got shorter while you walked it: its note now says A.</p>
<p><b>F, D:</b> F leads to E, and D leads to A. The group of E has 2 gardens, the group of A has 4. So E's note changes. From now on, one well is enough.</p>`],
["5. The code", `<pre><code class="py">def wells_needed(gardens, pipes):
    parent = {g: g for g in gardens}
    size = {g: 1 for g in gardens}

    def find(g):
        while parent[g] != g:
            parent[g] = parent[parent[g]]  # skip a step
            g = parent[g]
        return g

    wells, after = len(parent), []
    for a, b in pipes:
        big, small = find(a), find(b)
        if big != small:
            if size[big] &lt; size[small]:
                big, small = small, big
            parent[small] = big
            size[big] += size[small]
            wells -= 1
        after.append(wells)
    return after

pipes = ["AB", "CD", "BD", "AD", "EF", "FD"]
wells_needed("ABCDEF", pipes)  # -&gt; [5, 4, 3, 3, 2, 1]</code></pre>`],
["6. The cost, and the cases to test", `<p>For each pipe you make two walks, and then you change one note at most. How long can a walk get? A garden's way gets longer only when its group joins one that is at least as big. So its group at least doubles each time. With a million gardens, that can't happen 20 times. The shortened notes make it even better: on average, a walk takes an almost constant number of steps. The two dicts need O(n) space.</p>
<p>Test the same pipe twice (the second one saves nothing), a pipe from a garden to itself, a garden that never gets a pipe (it keeps its own well), and no pipes at all (an empty list).</p>`]]},
faq:[
["The short code in the lesson has no sizes. Is that a mistake?", `<p>No. The groups come out the same, only the walks can be longer. If you only shorten the ways, a call takes O(log n) on average. If you only use the sizes, no walk takes more than log₂ n steps, so fewer than 20 for a million items. With both, it's almost constant. In an interview, the short code is a good start. Say that you know the second trick, and add it if there is time.</p>`],
["How do I get a list of all members of a group?", `<p>The parents only lead upwards, from a member to its leader, so there is no list to read. Go through all the items once, call find for each, and collect them in a dict: the leader is the key, and the value is a list. That is enough if you need the groups once, at the end. If you need them after every join, keep a list at each leader, and always move the shorter list into the longer one.</p>`],
["How do I keep something for each group, such as its smallest member?", `<p>Keep it at the leader, like the size. At the start, each item is its own smallest member. When two groups join, work out the new value from both leaders and store it at the one that stays leader: <code>low[big] = min(low[big], low[small])</code>. To read it, go to the leader first: <code>low[find(x)]</code>. What is stored at the other items may be out of date. Sums and largest members work in the same way.</p>`],
["My items are the squares of a grid. Which numbers do I give them?", `<p>Count them row by row, starting from 0: row × (number of columns) + column. In a grid with 10 columns, the square in row 3 and column 7 gets the number 37. Don't multiply by the number of <i>rows</i>. If there are fewer rows than columns, two squares then get the same number, and their groups get mixed up. In Python you can also do without numbers: use a dict, with the pair (row, column) as the key.</p>`],
["Why is find often written with a loop, and not with recursion?", `<p>A recursive find calls itself once for every step of the walk. Python normally stops with a RecursionError at about 1,000 calls inside each other. Without the sizes, an unlucky order of joins can build a chain of many thousand items, and one find from its far end is then too much. With the sizes, a walk never takes more than log₂ n steps, so recursion is safe, too. A loop is always safe.</p>`]],
myth:[
["Nearly O(1) means that every single call is fast", `It's an average over many calls. A single find can still take a long walk. But it shortens the way for the next time, so long walks can't come up often. With the sizes there is also a limit for the longest walk: log₂ n steps, so fewer than 20 for a million items.`],
["<code>parent[x]</code> is a neighbour of x", `Parents only tell you who belongs together. In the example above, the parent of C is A, but no pipe joins C and A. So the parents can't show you which way the water flows. If you need a route, search the pipes themselves, for example with BFS.`],
["It finds cycles in directed graphs, too", `Union-find treats every link as two-way. Say A comes before B and C, and both of them come before D. The last link joins two items that are already in one group, so union returns False. But there is no cycle: all arrows lead towards D. For directed graphs, use a topological sort.`],
["The number of different parents is the number of groups", `Not every parent is a leader. At the end of the example above, the parents are A and E: two different names, but only one group. Count the items that name themselves. Or start with n, and take away 1 for each join that worked.`]]});
// ==== dsa.mst ====
MORE({id:"dsa.mst",
wk:{t:"Snow at school: which paths do you clear?",
h:`<p>It has snowed all night. There are five places at a school, and seven paths between them that you can clear. Each path takes some minutes:</p>
<pre><code>Hall to Lab: 3
Hall to Gym: 6
Hall to Pool: 12
Hall to Gate: 5
Lab to Gym: 4
Lab to Pool: 7
Gym to Gate: 2</code></pre>
<p>In the end, people must be able to walk from every place to every other one. How do you do that in as few minutes as possible?</p>`,
steps:[
["1. Three plans that sound good", `<ul><li><b>A path from the Hall to every other place.</b> That takes 3 + 6 + 12 + 5 = 26 minutes. It works, but there is a better plan.</li>
<li><b>The four cheapest paths.</b> 2 + 3 + 4 + 5 = 14 minutes. But now Hall, Lab, Gym and Gate are joined in a loop, and nobody gets to the Pool.</li>
<li><b>Each place takes its own cheapest path.</b> Hall and Lab take the path between them. So do Gym and Gate. The Pool takes the path to the Lab. That leaves two parts, with no way from one to the other.</li></ul>
<p>You can also try every choice of four paths. Here there are only 35. But with 20 places and 40 paths you would have to choose 19, and there are more than 130 billion ways to do that.</p>`],
["2. How many paths do you need?", `<p>At the start, there are five separate parts. A path can turn two parts into one, but never more. So you need at least four paths to get from five parts to one.</p>
<p>And you never need a fifth one. If each path joins two parts, everything is one part after four. From then on, you can already walk from one end of any other path to its other end. It would only close a loop.</p>
<p>So the best plan has exactly four paths and no loop. A plan like this is called a <b>spanning tree</b>.</p>`],
["3. Why the cheapest path is safe", `<p>The cheapest path of all is Gym to Gate, with 2 minutes. Could the best plan do without it?</p>
<p>Say somebody shows you a plan without it. In this plan, there is another way from the Gym to the Gate. Add the path with 2 minutes, and you get a loop. Now take any other path out of this loop. Everything is still joined, and you have saved time, because every other path takes longer than 2 minutes. So a plan without the cheapest path is never the best one.</p>
<p>From now on, think of Gym and Gate as one place, and ask again. This gives you the rule: <b>always take the cheapest path that joins two different parts</b>. This is Kruskal's algorithm.</p>`],
["4. What to carry along", `<ul><li><b>The paths, sorted by their minutes.</b> Then you look at each one only once. In the code, the minutes come first in each tuple, because <code>sorted</code> compares the first items first.</li>
<li><b>Which places are joined already.</b> Union-find from the lesson before can tell you. If both ends have the same leader, the path would close a loop.</li>
<li><b>The number of parts.</b> When it is 1, you are done.</li></ul>`],
["5. Trace it", `<table class="trace"><tr><th>path</th><th>time</th><th>clear?</th><th>parts</th><th>total</th></tr>
<tr><td>Gym, Gate</td><td>2</td><td>yes</td><td>4</td><td>2</td></tr>
<tr><td>Hall, Lab</td><td>3</td><td>yes</td><td>3</td><td>5</td></tr>
<tr><td>Lab, Gym</td><td>4</td><td>yes</td><td>2</td><td>9</td></tr>
<tr><td>Hall, Gate</td><td>5</td><td>no</td><td>2</td><td>9</td></tr>
<tr><td>Hall, Gym</td><td>6</td><td>no</td><td>2</td><td>9</td></tr>
<tr><td>Lab, Pool</td><td>7</td><td>yes</td><td>1</td><td>16</td></tr></table>
<p>After row 2 there are two pairs, with no way from one to the other. That is fine, because row 3 joins them.</p>
<p>The next two paths are cheap, but they stay under the snow. From the Hall you can already walk to the Gate and to the Gym, by way of the Lab. The path in row 6 takes longer, but it joins the Pool. Now everything is one part, so you don't even look at the last path, from Hall to Pool.</p>
<p>The best plan takes <b>16 minutes</b>.</p>`],
["6. The code", `<pre><code class="py">def clear_snow(places, paths):
    parent = {p: p for p in places}

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    parts, total, plan = len(parent), 0, []
    for minutes, a, b in sorted(paths):
        if parts == 1:
            break
        one, other = find(a), find(b)
        if one != other:
            parent[one] = other
            parts -= 1
            total += minutes
            plan.append(f"{a}-{b}")
    return (total, plan) if parts == 1 else None

places = ["Hall", "Lab", "Gym", "Pool", "Gate"]
paths = [(3, "Hall", "Lab"), (6, "Hall", "Gym"),
         (12, "Hall", "Pool"), (5, "Hall", "Gate"),
         (4, "Lab", "Gym"), (7, "Lab", "Pool"),
         (2, "Gym", "Gate")]
answer = clear_snow(places, paths)
answer  # -&gt; (16, ['Gym-Gate', 'Hall-Lab', 'Lab-Gym', 'Lab-Pool'])</code></pre>`],
["7. The cost, and the cases to test", `<p>Sorting costs O(E log E). After that, each path needs two calls of find. Even this short version of find takes only O(log V) on average, so the total stays O(E log E). The sorted list needs O(E) space, and the parents need O(V).</p>
<p>Test a place without any path (no plan can work, so you get <code>None</code>), a single place (0 minutes and no path), two paths with the same minutes (either may come first, the total is the same), and two paths between the same two places (only one of them can be in the plan).</p>`]]},
faq:[
["Prim and Dijkstra look almost the same. What is the difference?", `<p>The number that goes into the heap. Dijkstra pushes the whole way from the start: the distance so far plus the new edge. Prim pushes only the new edge, because everything inside the tree is already paid for. So Dijkstra goes on with the place that is nearest to the <i>start</i>, and Prim with the place that is nearest to the <i>tree</i>. If you mix them up, the code still runs, but it answers the other question.</p>`],
["Do negative numbers break it, as they break Dijkstra?", `<p>No. Dijkstra adds up the numbers along a way and relies on the sum never getting smaller. Kruskal and Prim only compare single edges with each other, and -5 is just a very cheap edge. For the same reason, you can also find the <i>most expensive</i> tree. Sort the edges from high to low, and leave the rest of Kruskal's algorithm as it is.</p>`],
["A new path is built later. Do I have to start again?", `<p>No. Add the new path to the tree, and exactly one loop appears. Take the most expensive path out of this loop (it can be the new one), and you have the best plan again. The tree has only V - 1 paths, so this takes O(V). In the example above, say there is a new path from Gate to Pool with 6 minutes. The loop is Gate, Pool, Lab, Gym. Its most expensive path is Lab to Pool with 7. You leave that one out, and the total falls from 16 to 15.</p>`],
["What if I only have to join some of the places?", `<p>Then the task gets much harder, because a detour through another place can be cheaper. Say you have to join A, B and C, and a link between any two of them costs 5. You need two links, so you pay 10. But a place X in the middle has a link to each of them for 3, so by way of X you pay only 9. Which extra places help? For large graphs, no fast method is known that always finds the best answer. This is the Steiner tree problem.</p>`],
["What if a place can also help itself, like a garden with its own well?", `<p>Say each garden can get its water through a pipe from another garden, or dig a well. Add one extra place to the graph: the water in the ground. A well is then an edge between the garden and this place, and its weight is the cost of digging. Now find the minimum spanning tree as usual. This trick works for many tasks: the algorithm stays as it is, and only the graph gets an extra place.</p>`]],
myth:[
["The V - 1 cheapest edges make the cheapest tree", `They can form a loop, and then some place is left out. In the example above, the four cheapest paths take only 14 minutes, but nobody gets to the Pool. It isn't enough that an edge is cheap. It also has to join two parts that aren't joined yet.`],
["The most expensive edge is never in the tree", `It must be in the tree if it is the only way to some place. You can leave an edge out only if it lies on a loop, because then the rest of the loop does its job. So don't look at the price alone. Ask if there is another way round.`],
["It is also the shortest round trip through all places", `A tree can fork. To walk through all places, you would have to turn round and use some paths twice. The shortest round trip is another problem, the travelling salesman problem, and it is much harder. The tree still helps: no round trip can be shorter than the tree, so you know a lower limit.`],
["Prim has to start at a good place", `In the end, every place is in the tree, so every start is as good as any other. The total is always the same, and only the order changes in which the edges come in. If there are several cheapest trees, another start may give you another one of them.`]]});
