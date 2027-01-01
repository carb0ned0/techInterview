// DSA lessons, part 1 (arrays → union-find), made easier to learn: objectives (obj), the idea in
// plain words with a concrete scenario (lead), the simplest case traced step by step (ex0), common
// mistakes (pit), check-yourself questions (chk), and extra interview questions (q).
{
const tr = (head, rows) => `<table class="trace"><tr>${head.map(h => `<th>${h}</th>`).join("")}</tr>${rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join("")}</tr>`).join("")}</table>`;

MORE({id:"dsa.arrays",
obj:["Explain why reading a[i] is O(1) but inserting at the front is O(n)","Solve array problems with one pass and a running value","Mark seen values in place when the values are 1..n"],
lead:`<p>An array is a row of numbered boxes, side by side in memory. Because the boxes are the same size and in a line, the computer can jump straight to box i: <b>reading or writing by index is O(1)</b>. Anything that shifts boxes (inserting or deleting at the front or middle) has to move everything after it: O(n).</p>
<p>Most array interview problems are solved by <b>walking the array once while keeping a small running value</b>: the best so far, a count, the last thing seen. Before reaching for anything clever, ask: "what do I need to remember as I walk left to right?"</p>`,
ex0:[{t:"One pass with a running value: the missing number",h:`<p>The list holds every number from 0 to n except one. Add what should be there, subtract what is there:</p>${tr(["Step","x","expected − seen so far"],[["start","-","0 + 1 + 2 + 3 = 6"],["1","3","3"],["2","0","3"],["3","1","2 → the missing number"]])}`,code:R`def missing(nums):
    n = len(nums)
    return n * (n + 1) // 2 - sum(nums)   # expected total minus actual total

print(missing([3, 0, 1]))       # 2
print(missing([0, 1]))          # 2
print(missing([9, 6, 4, 2, 3, 5, 7, 0, 1]))   # 8`,run:true}],
pit:["Using <code>x in nums</code> inside a loop: that's a hidden second loop (O(n²)). Use a set.","Modifying a list while looping over it with a for loop.","Off-by-one at the ends: the last index is <code>len(a) - 1</code>."],
chk:[{k:"val",q:"The list [0, 1, 2, 4, 5] holds 0..5 with one number missing. Using the sum trick, which number is missing?",a:"3",why:"0+1+2+3+4+5 = 15, the list sums to 12, so 15 − 12 = 3."},
{k:"pick",q:"Which operation on a Python list of n items is O(n)?",o:["<code>a[len(a) // 2] = 7</code>","<code>a.append(7)</code>","<code>a.insert(0, 7)</code>"],a:2,why:"Inserting at the front shifts every other item one place."}]});

MORE({id:"dsa.hashing",
obj:["Use a dict or set to turn a repeated search into an O(1) lookup","Count, group and index things with dicts","Pick a good key (a tuple, a sorted string, a remainder)"],
lead:`<p>A hash map is the interview's most powerful tool: it answers "have I seen this?" or "how many of these?" in O(1) on average. Whenever a brute force has an inner loop that <b>searches</b> for something, a dict can usually replace that loop.</p>
<p>The creative part is choosing the <b>key</b>. Anagrams share a sorted string ("eat" → "aet"). Pairs that sum to k share "k − x". Points on a line share a slope. Find the key and the problem often solves itself.</p>`,
ex0:[{t:"Grouping by a key: anagrams",h:`<p>Each word's key is its letters sorted; words with the same key go in the same group.</p>${tr(["Word","Key","Groups after"],[["eat","aet","{aet: [eat]}"],["tea","aet","{aet: [eat, tea]}"],["tan","ant","…, ant: [tan]"],["nat","ant","…, ant: [tan, nat]"]])}`,code:R`from collections import defaultdict

def group_anagrams(words):
    groups = defaultdict(list)
    for w in words:
        groups["".join(sorted(w))].append(w)
    return list(groups.values())

print(group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"]))`,run:true}],
pit:["Using a list as a key (unhashable): use a tuple or a string.","Assuming dict order means sorted order: it's insertion order.","Forgetting the worst case: hash lookups are O(1) on average, O(n) with many collisions."],
chk:[{k:"out",q:`What does this print?<pre><code>seen = {}
for i, x in enumerate([4, 7, 4, 9, 7]):
    seen.setdefault(x, i)
print(seen)</code></pre>`,a:"{4: 0, 7: 1, 9: 3}",why:"setdefault only stores the first index of each value."},
{k:"pick",q:"Which key groups words that are anagrams of each other?",o:["<code>''.join(reversed(word))</code>","<code>len(set(word))</code>","<code>''.join(sorted(word))</code>"],a:2,why:"Anagrams have exactly the same letters, so their sorted letters are identical."}]});

MORE({id:"dsa.strings",
obj:["Treat a string as an array of characters (index, slice, two pointers)","Count characters with a dict or a 26-slot array","Build strings efficiently with a list and join"],
lead:`<p>A string problem is usually an array problem in disguise: characters have indexes, so two pointers, sliding windows and counting all apply. The differences: strings are <b>immutable</b> in Python (build new ones), and the alphabet is often small (26 lowercase letters), so a fixed-size count array is O(1) space.</p>
<p>Before coding, ask: does case matter? spaces and punctuation? Unicode? Many string bugs are really unasked questions.</p>`,
ex0:[{t:"Two pointers on a string: is it a palindrome?",h:`<p>Compare from both ends and move inwards. For <code>"racecar"</code>:</p>${tr(["left","right","s[left]","s[right]","match?"],[["0","6","r","r","yes"],["1","5","a","a","yes"],["2","4","c","c","yes"],["3","3","-","-","pointers met: palindrome"]])}`,code:R`def is_pal(s):
    i, j = 0, len(s) - 1
    while i < j:
        if s[i] != s[j]:
            return False
        i += 1
        j -= 1
    return True

print(is_pal("racecar"), is_pal("abca"), is_pal(""))`,run:true}],
pit:["Building a result with <code>+=</code> in a loop (can be O(n²)): collect pieces and join.","Forgetting case and non-letters when the problem says \"ignoring punctuation\".","<code>s.split(' ')</code> keeps empty strings for repeated spaces; <code>s.split()</code> doesn't."],
chk:[{k:"out",q:`What does <code>print("Hello World"[::-1].lower())</code> print?`,a:"dlrow olleh",why:"[::-1] reverses, then lower() lowercases."},
{k:"pick",q:"Best way to count letters of a lowercase word in O(1) extra space?",o:["A list with one count for each of the 26 letters","A sorted copy of all the letters in the word","A set of the letters that occur in the word"],a:0,why:"The alphabet size is fixed, so a 26-slot array is constant space. A sorted copy grows with the word, and a set only knows which letters occur, not how often."}]});

MORE({id:"dsa.two",
obj:["Use two pointers from both ends on sorted data","Use a reader/writer pair to filter an array in place","Explain why each pointer move is safe (never skips an answer)"],
lead:`<p>Two pointers replace a double loop with a single walk. On a <b>sorted</b> list, start one pointer at each end: if the sum is too small, the only way to grow it is to move the left pointer right; too big, move the right pointer left. Every move throws away a whole row of the brute-force table, which is why it's O(n).</p>
<p>The other shape is <b>reader and writer</b>: one pointer reads every item, the other marks where the next kept item goes. It filters or de-duplicates in place with O(1) extra space.</p>`,
ex0:[{t:"Pair with a target sum on a sorted list",h:`<p><code>[1, 3, 4, 6, 9]</code>, target 10:</p>${tr(["left","right","sum","move"],[["1","9","10","found!"]])}<p>Target 7:</p>${tr(["left","right","sum","move"],[["1","9","10","too big: right ←"],["1","6","7","found!"]])}`,code:R`def pair_sum(a, target):
    i, j = 0, len(a) - 1
    while i < j:
        s = a[i] + a[j]
        if s == target:
            return (a[i], a[j])
        if s < target:
            i += 1
        else:
            j -= 1
    return None

print(pair_sum([1, 3, 4, 6, 9], 7), pair_sum([1, 3, 4, 6, 9], 2))`,run:true}],
pit:["Using end-to-end pointers on unsorted data: the move rule only works when sorted.","<code>while i &lt;= j</code> when a pair needs two different items: use <code>i &lt; j</code>.","In 3Sum, forgetting to skip duplicate values and returning repeated triples."],
chk:[{k:"pick",q:"Sorted list, sum of a[i] + a[j] is too big. Which move?",o:["i += 1","j -= 1","both"],a:1,why:"Only a smaller right value can reduce the sum."},
{k:"out",q:`What does this print?<pre><code>a = [0, 1, 0, 3, 12]
w = 0
for x in a:
    if x != 0:
        a[w] = x
        w += 1
print(a[:w])</code></pre>`,a:"[1, 3, 12]",why:"The writer copies only non-zero values to the front."}]});

MORE({id:"dsa.window",
obj:["Recognise sliding-window problems (contiguous range, longest / shortest / count)","Grow the right edge and shrink the left edge while keeping the window valid","Keep the window's state (sum, counts) up to date in O(1) per step"],
lead:`<p>Picture a window sliding along a row of houses. Instead of re-counting everything inside it each time it moves, you <b>add the house that enters and remove the house that leaves</b>. That turns O(n·k) work into O(n).</p>
<p>Variable windows work the same way: grow the right edge one step at a time; whenever the window breaks the rule (too many distinct letters, sum too big), shrink from the left until it's valid again. Every item enters once and leaves once.</p>`,
ex0:[{t:"Fixed window: best sum of 3 in a row",h:`<p><code>[2, 1, 5, 1, 3, 2]</code>, k = 3. Add the new item, subtract the one that falls out:</p>${tr(["Window","In","Out","Sum","Best"],[["[2,1,5]","-","-","8","8"],["[1,5,1]","1","2","7","8"],["[5,1,3]","3","1","9","9"],["[1,3,2]","2","5","6","9"]])}`,code:R`def best_window(a, k):
    s = sum(a[:k])
    best = s
    for i in range(k, len(a)):
        s += a[i] - a[i - k]      # add the new item, drop the old one
        best = max(best, s)
    return best

print(best_window([2, 1, 5, 1, 3, 2], 3))   # 9`,run:true}],
pit:["Recomputing the window sum from scratch each step (O(n·k)).","Shrinking with <code>if</code> instead of <code>while</code>: one step may not restore the rule.","Using a window on a problem with negative numbers and a sum target: shrinking no longer always helps (use prefix sums)."],
chk:[{k:"val",q:"Best sum of 2 neighbours in [4, -1, 3, 5, -2]?",a:"8",why:"3 + 5 = 8 is the largest adjacent pair."},
{k:"pick",q:"\"Longest substring with at most 2 distinct letters.\" Which pattern?",o:["Variable sliding window","Fixed sliding window","Two pointers from both ends"],a:0,why:"A contiguous range, \"longest\", and a rule you can check as it grows: a sliding window. The length isn't given, so the window has to grow and shrink."}],
q:[{q:"When does a sliding window not work for a subarray-sum problem?",a:`<p>When numbers can be negative. The window relies on "adding makes it bigger, removing makes it smaller"; with negatives, shrinking might increase the sum, so you can't decide which edge to move. Use prefix sums with a hash map instead (count of earlier prefixes equal to running − k).</p>`}]});

MORE({id:"dsa.prefix",
obj:["Build a prefix-sum array and answer any range sum in O(1)","Combine prefix sums with a dict to count subarrays with a given sum","Spot prefix-sum problems: many range queries, or sums with negatives"],
lead:`<p>A prefix sum is a running total: <code>pre[i]</code> is the sum of the first i items. Like mile markers on a road, the distance between two markers is just a subtraction: <code>sum(a[l:r]) = pre[r] − pre[l]</code>. Build once in O(n), then every range sum is O(1).</p>
<p>The bigger trick: a subarray ending here sums to k exactly when some <b>earlier</b> prefix equals <code>running − k</code>. Keep a dict of how often each prefix appeared and you count all such subarrays in one pass, negatives included.</p>`,
ex0:[{t:"Range sums from a prefix array",h:`<p><code>a = [3, 1, 4, 1, 5]</code></p>${tr(["i","0","1","2","3","4","5"],[["pre[i]","0","3","4","8","9","14"]])}<p>sum(a[1:4]) = pre[4] − pre[1] = 9 − 3 = 6 (that's 1 + 4 + 1).</p>`,code:R`from itertools import accumulate

a = [3, 1, 4, 1, 5]
pre = [0] + list(accumulate(a))
print(pre)
print(pre[4] - pre[1], sum(a[1:4]))   # both 6`,run:true}],
pit:["Off by one: make <code>pre</code> one longer than the array, with pre[0] = 0.","Forgetting <code>{0: 1}</code> in the counting dict, which misses subarrays starting at index 0.","Updating the dict before looking up, which can count an empty subarray."],
chk:[{k:"val",q:"pre = [0, 2, 5, 6, 10]. What is the sum of the items at indexes 1 to 3 (inclusive)?",a:"8",why:"pre[4] − pre[1] = 10 − 2 = 8."},
{k:"pick",q:"Why start the counts dict with {0: 1}?",o:["So the first lookup doesn't raise a KeyError","So a subarray starting at index 0 is counted","So the empty subarray counts as an answer too"],a:1,why:"If running == k, the matching earlier prefix is the empty one, with sum 0. The empty subarray itself isn't counted, because you look up before you add the new total."}],
q:[{q:"How do you answer many 2-D sub-rectangle sum queries quickly?",a:`<p>Build a 2-D prefix table where <code>P[r][c]</code> is the sum of the rectangle from (0, 0) to (r−1, c−1). Then a rectangle's sum is <code>P[r2][c2] − P[r1][c2] − P[r2][c1] + P[r1][c1]</code>: subtract the two strips and add back the corner you removed twice. Building is O(rows × cols); each query is O(1).</p>`}]});

MORE({id:"dsa.stack",
obj:["Use a stack for last-in, first-out problems (matching, undo, nesting)","Trace a stack by hand through a bracket or expression problem","Recognise when \"the most recent unmatched thing\" is what matters"],
lead:`<p>A stack is a pile of plates: you only touch the top. That's exactly what you need when the <b>most recent unfinished thing</b> decides what happens next: the last opened bracket must close first, the last action is the first to undo, the innermost function call returns first.</p>
<p>In Python, a list is a perfect stack: <code>append</code> to push, <code>pop()</code> to take the top, <code>a[-1]</code> to peek, all O(1).</p>`,
ex0:[{t:"Valid brackets, traced",h:`<p>Check <code>"([]{})"</code>: push openers, and each closer must match the top.</p>${tr(["Char","Action","Stack after"],[["(","push","("],["[","push","( ["],["]","matches [ → pop","("],["{","push","( {"],["}","matches { → pop","("],[")","matches ( → pop","(empty) → valid"]])}`,code:R`def valid(s):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in "([{":
            stack.append(ch)
        elif not stack or stack.pop() != pairs[ch]:
            return False
    return not stack

print(valid("([]{})"), valid("(]"), valid("(("))`,run:true}],
pit:["Popping from an empty stack: check <code>if stack</code> first.","Forgetting the final check that the stack is empty (\"((\" is invalid).","Using <code>list.pop(0)</code>: that's a queue operation and O(n)."],
chk:[{k:"out",q:`What does this print?<pre><code>s = []
for x in [1, 2, 3]:
    s.append(x)
s.pop()
s.append(9)
print(s)</code></pre>`,a:"[1, 2, 9]",why:"3 was on top and popped; 9 goes on top."},
{k:"pick",q:"Which problem is a natural fit for a stack?",o:["Undo in a text editor","Shortest path in a grid","Top 3 largest numbers"],a:0,why:"Undo reverses the most recent action first: last in, first out."}],
q:[{q:"You replace a recursive function by a loop with your own stack, and the results come out in reverse order. Why?",a:R`<p>Because a stack gives back first what you put on it last. Recursion finishes the first part of the input before it starts the second. If your loop puts the parts on the stack from left to right, the last one lies on top and comes off first.</p>
<p>Say you want to flatten the list <code>[1, [2, 3], 4]</code>. Put its items on the stack in this order, and 4 comes off first: you get <code>[4, 3, 2, 1]</code>. The fix is to put them on backwards, at the start and with <code>stack.extend(reversed(item))</code> for every inner list. Then the first part lies on top, and you get <code>[1, 2, 3, 4]</code>.</p>
<p>Both versions visit every item once, so for a sum or a count the order doesn't matter. It matters when it's part of the answer, as in a text, a path or a list of files.</p>`,f:[["The function adds up folder sizes <b>after</b> its calls return. How do you do that with a stack?","Put pairs <code>(folder, done)</code> on it. When a folder comes off for the first time, put it back with <code>done = True</code>, and its subfolders on top. When it comes off again, all of them are finished, and you can add up."],["What do you get with a queue instead of the stack?","The items level by level: first those of the outer list, then those of the inner ones. <code>[1, [2, 3], 4]</code> gives <code>[1, 4, 2, 3]</code>. That's breadth first instead of depth first."]]}]});

MORE({id:"dsa.monostack",
obj:["Keep a stack in increasing or decreasing order to find the next greater / smaller item","Explain why each index is pushed and popped at most once (O(n))","Apply it to spans, temperatures and histogram areas"],
lead:`<p>People standing in a queue, looking right: who is the first person taller than me? Walk from left to right keeping a stack of people <b>still waiting for an answer</b>. When someone tall arrives, everyone shorter on top of the stack has found their answer: pop them. The stack stays in decreasing order, hence "monotonic".</p>
<p>Each index is pushed once and popped at most once, so even with the inner while loop the total work is O(n).</p>`,
ex0:[{t:"Next greater element, traced",h:`<p><code>[2, 1, 5, 3]</code>; the stack holds indexes still waiting.</p>${tr(["i","x","Pops (answer = x)","Stack after"],[["0","2","-","[0]"],["1","1","-","[0, 1]"],["2","5","1→5, 0→5","[2]"],["3","3","-","[2, 3]"]])}<p>Still waiting at the end: −1. Answer: [5, 5, −1, −1].</p>`,code:R`def next_greater(a):
    ans = [-1] * len(a)
    stack = []                      # indexes waiting for a bigger value
    for i, x in enumerate(a):
        while stack and a[stack[-1]] < x:
            ans[stack.pop()] = x
        stack.append(i)
    return ans

print(next_greater([2, 1, 5, 3]))   # [5, 5, -1, -1]`,run:true}],
pit:["Storing values instead of indexes when you need distances (\"how many days until warmer\").","Using <code>&lt;</code> vs <code>&lt;=</code> carelessly: equal values may or may not count as \"greater\".","Thinking the nested while makes it O(n²)."],
chk:[{k:"out",q:"Next greater element of [4, 3, 2, 6]? (−1 if none)",a:"[6, 6, 6, -1]",why:"6 is the first larger value to the right of 4, 3 and 2."},
{k:"pick",q:"Why is the monotonic stack O(n) despite the inner while loop?",o:["The inner loop stops after a fixed number of steps","Each index is pushed once and popped at most once","The stack stays short, because it is kept sorted"],a:1,why:"Total pops can't exceed total pushes, which is n."}],
q:[{q:"How does a monotonic stack find the largest rectangle in a histogram?",a:`<p>Keep indexes of bars in increasing height. When a shorter bar arrives, pop taller bars: each popped bar's rectangle extends from just after the new stack top to just before the current index, so its width is known at pop time. Area = height × width; track the max. Add a 0-height bar at the end to flush the stack. O(n).</p>`}]});

MORE({id:"dsa.queue",
obj:["Use a queue for first-in, first-out processing (BFS, buffers, scheduling)","Use collections.deque for O(1) operations at both ends","Recognise sliding-window-over-time problems as queues"],
lead:`<p>A queue is a line at a shop: the first to arrive is the first served. Breadth-first search uses one to visit things in order of distance; servers use them to buffer work; rate limiters keep a queue of recent request times and drop old ones from the front.</p>
<p>In Python, use <code>collections.deque</code>: <code>append</code> and <code>popleft</code> are both O(1). A plain list's <code>pop(0)</code> shifts everything and is O(n).</p>`,
ex0:[{t:"Requests in the last 10 seconds",h:`<p>Keep timestamps in a deque; drop those older than <code>t − 10</code> from the front.</p>${tr(["New time t","Drop","Queue after","Count"],[["1","-","[1]","1"],["5","-","[1, 5]","2"],["12","1 (1 < 2)","[5, 12]","2"],["16","5 (5 < 6)","[12, 16]","2"]])}`,code:R`from collections import deque

q = deque()
for t in [1, 5, 12, 16]:
    q.append(t)
    while q[0] < t - 10:
        q.popleft()
    print(t, len(q))`,run:true}],
pit:["<code>list.pop(0)</code> in a loop: O(n) per call.","Forgetting that a deque isn't indexable in O(1) in the middle.","Not removing stale items before reading the size."],
chk:[{k:"out",q:`What does this print?<pre><code>from collections import deque
q = deque([1, 2])
q.append(3)
q.popleft()
q.appendleft(0)
print(list(q))</code></pre>`,a:"[0, 2, 3]",why:"popleft removes 1, appendleft puts 0 at the front."},
{k:"pick",q:"Which structure does BFS use?",o:["Stack","Queue","Heap"],a:1,why:"BFS visits nodes in the order they were discovered: first in, first out."}],
q:[{q:"In a circular buffer, head and tail point to the same slot. Is the queue empty or full?",a:R`<p>It can be either, so the two indexes alone can't tell you. Take an array with 4 slots, where <code>head</code> is the next item to take and <code>tail</code> is the next free slot. At the start both are 0, and the queue is empty. Add four items, and <code>tail</code> has gone round to 0 again. Both are 0, but now the queue is full.</p>
<p>There are two usual ways out:</p>
<ul><li><b>Count the items.</b> 0 is empty, 4 is full. That's easy to read, and you can use every slot.</li>
<li><b>Always leave one slot free.</b> Full means <code>(tail + 1) % 4 == head</code>. So 4 slots hold 3 items, and "equal" always means empty.</li></ul>
<p>In an interview I'd count. The free slot helps when one thread only adds and another only takes. Each changes only its own index, so there's no counter that both have to change.</p>`,f:[["The buffer is full, and a new item arrives. What now?","That depends on the data. A customer's order must not disappear without a word: refuse it and say so, or wait until there's room. For the last 100 log lines, overwrite the oldest one: that's what <code>deque(maxlen=100)</code> does."],["Why use a circular buffer at all, when there is <code>deque</code>?","In Python I'd take the <code>deque</code>. A circular buffer is one block of memory that never grows. That fits small devices, and it fits sound drivers, which have no time to ask for more memory while the music plays."]]}]});

MORE({id:"dsa.ll",
obj:["Draw and manipulate next pointers without losing the rest of the list","Use a dummy head to avoid special cases at the start","Use slow/fast pointers for the middle, cycles and the n-th from the end"],
lead:`<p>A linked list is a treasure hunt: each node holds a value and a note saying where the next node is. You can't jump to the 5th node; you follow the notes. Inserting or removing is cheap (rewrite one note), but finding is O(n).</p>
<p>Almost every bug is a <b>lost pointer</b>: you overwrite <code>node.next</code> before saving where it pointed. Draw boxes and arrows, and save <code>nxt = node.next</code> before changing anything.</p>`,
ex0:[{t:"Reversing a list, traced",h:`<p>1 → 2 → 3. Three variables: prev, cur, and nxt (saved before rewiring).</p>${tr(["Step","cur","nxt saved","cur.next set to","prev after"],[["1","1","2","None","1"],["2","2","3","1","2"],["3","3","None","2","3 (new head)"]])}`,code:R`class Node:
    def __init__(self, val, next=None):
        self.val, self.next = val, next

def reverse(head):
    prev, cur = None, head
    while cur:
        nxt = cur.next        # save before rewiring
        cur.next = prev
        prev, cur = cur, nxt
    return prev

h = reverse(Node(1, Node(2, Node(3))))
out = []
while h:
    out.append(h.val); h = h.next
print(out)    # [3, 2, 1]`,run:true}],
pit:["Rewiring <code>cur.next</code> before saving it, losing the rest of the list.","Special-casing the head everywhere: a dummy node in front removes those cases.","Checking <code>fast.next</code> without first checking <code>fast</code>."],
chk:[{k:"pick",q:"A list is A → C, and B should go in between. You run <code>a.next = b</code> and then <code>b.next = a.next</code>. What do you have now?",o:["A leads to B, and B leads to C","A leads to B, and B leads to nothing","A leads to B, and B leads to itself"],a:2,why:"The first line overwrites the only arrow to C. When the second line looks up <code>a.next</code>, it finds B, so B points to itself and C is lost. The other order works: first <code>b.next = a.next</code>, then <code>a.next = b</code>."},
{k:"pick",q:"Slow moves 1 step, fast moves 2. When fast reaches the end, where is slow?",o:["At the start","In the middle","At the end"],a:1,why:"Slow has gone half as far as fast."}]});

MORE({id:"dsa.recursion",
obj:["Write recursive functions with a clear base case and a smaller sub-problem","Use divide and conquer: split, solve each half, combine","Estimate recursion cost with a recursion tree"],
lead:`<p>Divide and conquer is how you'd sort a huge pile of exam papers with friends: split the pile in half, give each half to someone, and merge the two sorted piles they hand back. Each friend does the same with their half, until a pile has one paper (already sorted).</p>
<p>Write recursion by <b>trusting the recursive call</b>: assume it correctly solves the smaller problem, and only think about (1) the base case and (2) how to combine the answers.</p>`,
ex0:[{t:"Merge sort's recursion tree",h:`<p>Sorting [5, 2, 4, 1]:</p>${tr(["Level","Calls","Work at this level"],[["0","sort([5,2,4,1])","merge 4 items"],["1","sort([5,2]), sort([4,1])","merge 2 + 2"],["2","[5] [2] [4] [1] (base cases)","0"]])}<p>log n levels × n work per level = O(n log n).</p>`,code:R`def merge_sort(a):
    if len(a) <= 1:                 # base case
        return a
    mid = len(a) // 2
    left, right = merge_sort(a[:mid]), merge_sort(a[mid:])
    out, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i]); i += 1
        else:
            out.append(right[j]); j += 1
    return out + left[i:] + right[j:]

print(merge_sort([5, 2, 4, 1, 3]))`,run:true}],
pit:["A base case that doesn't cover every smallest input (empty and size 1).","Recomputing the same sub-problems (add memoisation).","Python's recursion limit (~1,000 deep): long chains need a loop."],
chk:[{k:"val",q:"How many levels of splitting does merge sort need for 16 items (until size 1)?",a:"4",why:"16 → 8 → 4 → 2 → 1: four halvings, log₂16."},
{k:"pick",q:"What is the time complexity of merge sort?",o:["O(n) on sorted input, O(n²) otherwise","O(n log n) in every case","O(n log n) on average, O(n²) at worst"],a:1,why:"About log n levels, each doing O(n) merging, whatever the order of the input. The other two answers describe insertion sort (fast on sorted input) and quicksort (slow with bad pivots)."}],
q:[{q:"What is the master theorem used for? Give an example.",a:`<p>It gives the running time of recurrences like T(n) = a·T(n/b) + f(n). Merge sort is T(n) = 2T(n/2) + O(n): every level of calls does O(n) work in total, and there are about log₂ n levels, so it's O(n log n). Binary search is T(n) = T(n/2) + O(1): as many levels, but each costs only O(1), so it's O(log n).</p>`}]});

MORE({id:"dsa.sort",
obj:["Explain how merge sort, quick sort and counting sort work and what each costs","Know which sorts are stable and in place","Use sorting as a first step that makes a problem easy"],
lead:`<p>In interviews you'll mostly call <code>sorted()</code> (Timsort, O(n log n), stable). But you're expected to know how the classics work: <b>merge sort</b> splits and merges (always n log n, stable, extra memory); <b>quick sort</b> partitions around a pivot (n log n on average, n² in the worst case, in place); <b>counting sort</b> counts small integer values (O(n + k)).</p>
<p>Often the real insight is "sort first": once data is sorted, duplicates are neighbours, intervals line up and two pointers work.</p>`,
ex0:[{t:"One quick-sort partition, traced",h:`<p>Partition [7, 2, 9, 4, 5] around pivot 5 (the last item): smaller items go to the left.</p>${tr(["j","a[j]","< 5?","Array after","i (boundary)"],[["0","7","no","[7,2,9,4,5]","0"],["1","2","yes → swap a[0], a[1]","[2,7,9,4,5]","1"],["2","9","no","[2,7,9,4,5]","1"],["3","4","yes → swap a[1], a[3]","[2,4,9,7,5]","2"],["end","","put pivot at i","[2,4,5,7,9]","pivot at 2"]])}`,code:R`def partition(a, lo, hi):
    pivot, i = a[hi], lo
    for j in range(lo, hi):
        if a[j] < pivot:
            a[i], a[j] = a[j], a[i]
            i += 1
    a[i], a[hi] = a[hi], a[i]
    return i

a = [7, 2, 9, 4, 5]
p = partition(a, 0, len(a) - 1)
print(a, "pivot index", p)`,run:true}],
pit:["Saying quick sort is always O(n log n): already sorted input with a bad pivot gives O(n²).","Forgetting stability matters when sorting by one key after another.","Sorting when you only need the top k (a heap is O(n log k))."],
chk:[{k:"pick",q:"Values are ages 0–120 for a million people. Fastest sort?",o:["Counting sort","Bubble sort","Quick sort"],a:0,why:"A small range of integers: count each age, O(n + 121)."},
{k:"pick",q:"Which sort is stable and always O(n log n)?",o:["Quick sort","Merge sort","Selection sort"],a:1,why:"Merge sort never degrades and keeps equal items in order."}]});

MORE({id:"dsa.bsearch",
obj:["Write binary search without off-by-one bugs (pick one loop style and keep to it)","Find the first position where a condition becomes true","Binary search on the answer when checking a guess is easy"],
lead:`<p>Guessing a number between 1 and 100 by asking "higher or lower?" takes at most 7 questions, because each answer halves what's left. That's binary search: O(log n). It works whenever the data (or the answer space) is sorted in a yes/no way: false, false, false, true, true.</p>
<p>The safest mental model: find the <b>first index where a condition is true</b>. Keep <code>lo</code> on the false side and <code>hi</code> on the true side, and shrink until they meet.</p>`,
ex0:[{t:"First position ≥ target, traced",h:`<p><code>a = [1, 3, 5, 7, 9]</code>, target 6. lo = 0, hi = 5 (one past the end).</p>${tr(["lo","hi","mid","a[mid] ≥ 6?","Move"],[["0","5","2","5: no","lo = 3"],["3","5","4","9: yes","hi = 4"],["3","4","3","7: yes","hi = 3"],["3","3","-","-","answer 3"]])}`,code:R`def first_at_least(a, target):
    lo, hi = 0, len(a)
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] >= target:
            hi = mid          # mid might be the answer
        else:
            lo = mid + 1      # mid is too small
    return lo

print(first_at_least([1, 3, 5, 7, 9], 6))    # 3
import bisect
print(bisect.bisect_left([1, 3, 5, 7, 9], 6)) # same thing`,run:true}],
pit:["Mixing loop styles (<code>lo &lt;= hi</code> with <code>hi = mid</code>) causes infinite loops.","Binary searching unsorted data.","Missing that \"minimise the maximum\" problems are binary search on the answer."],
chk:[{k:"out",q:`What does <code>print(bisect.bisect_left([2, 4, 4, 4, 8], 4))</code> print?`,a:"1",why:"bisect_left returns the first index where 4 could go: before the existing 4s."},
{k:"val",q:"At most how many comparisons does binary search need on 1,000 sorted items?",a:"10",why:"2¹⁰ = 1,024 ≥ 1,000, so 10 halvings are enough."}]});

MORE({id:"dsa.tree",
obj:["Traverse a binary tree with DFS (pre, in, post order) and BFS (level order)","Write tree recursion that returns information up from the children","Choose BFS for level-by-level questions and DFS for path and depth questions"],
lead:`<p>A binary tree is a family tree where each person has at most two children. Most tree problems are solved by asking each child for an answer and combining them: "my height is 1 + the taller of my children's heights". That's <b>DFS with return values</b>, and it's usually 4–6 lines.</p>
<p>When the question is about <b>levels</b> (the right side view, the average per level, the minimum depth), use BFS with a queue and process one level at a time.</p>`,
ex0:[{t:"Height of a tree, traced",h:`<p>Tree: 1 with children 2 and 3; 2 has child 4.</p>${tr(["Call","Children's answers","Returns"],[["height(4)","0, 0","1"],["height(2)","1, 0","2"],["height(3)","0, 0","1"],["height(1)","2, 1","3"]])}`,code:R`class T:
    def __init__(self, v, l=None, r=None):
        self.v, self.l, self.r = v, l, r

def height(node):
    if node is None:
        return 0
    return 1 + max(height(node.l), height(node.r))

root = T(1, T(2, T(4)), T(3))
print(height(root))   # 3`,run:true}],
pit:["Forgetting the <code>None</code> base case.","Using a global variable when a return value would be clearer.","BFS without recording the level size, so levels get mixed."],
chk:[{k:"pick",q:"Which traversal of a binary search tree gives sorted order?",o:["Pre-order","In-order","Level order"],a:1,why:"Left subtree, node, right subtree visits values smallest to largest."},
{k:"val",q:"A tree is a single path of 5 nodes (each with one child). What is its height?",a:"5",why:"Height counts nodes on the longest root-to-leaf path."}]});

MORE({id:"dsa.bst",
obj:["Use the BST rule (left < node < right) to search, insert and validate","Explain why a balanced BST is O(log n) and a skewed one O(n)","Pass min/max bounds down when validating"],
lead:`<p>A binary search tree is binary search built into a tree: everything in the left subtree is smaller, everything on the right is larger. To find 7, compare with the root and go left or right, discarding half the tree each time (if it's balanced).</p>
<p>The classic trap: checking only each node against its direct children. The rule applies to the <b>whole</b> subtree, so pass down the allowed range (low, high) as you recurse.</p>`,
ex0:[{t:"Searching a BST, traced",h:`<p>Tree: 8 (left 3 (left 1, right 6), right 10). Search for 6:</p>${tr(["At","Compare","Go"],[["8","6 < 8","left"],["3","6 > 3","right"],["6","equal","found"]])}`,code:R`class N:
    def __init__(self, v, l=None, r=None):
        self.v, self.l, self.r = v, l, r

def search(node, x):
    while node and node.v != x:
        node = node.l if x < node.v else node.r
    return node is not None

root = N(8, N(3, N(1), N(6)), N(10))
print(search(root, 6), search(root, 7))`,run:true}],
pit:["Validating with only parent/child comparisons.","Assuming a BST is balanced: inserting sorted data makes a linked list.","Forgetting duplicates: decide which side equal values go."],
chk:[{k:"pick",q:"Tree: 5 with left child 3 and right child 7; 3 has right child 6. Is it a valid BST?",o:["Yes","No"],a:1,why:"6 is in 5's left subtree but is larger than 5."},
{k:"pick",q:"Inserting 1, 2, 3, 4, 5 in that order into an empty BST gives…",o:["A balanced tree (height 3)","A straight line (height 5)"],a:1,why:"Each value goes to the right of the previous one."}],
q:[{q:"How would you find the k-th smallest value in a BST?",a:`<p>Do an in-order traversal (which visits values in sorted order) and stop at the k-th visit; iteratively with a stack it's O(h + k). If this query is frequent and the tree changes, store subtree sizes in each node so you can walk directly to the k-th item in O(h).</p>`}]});

MORE({id:"dsa.heap",
obj:["Use heapq to always get the smallest (or largest) item fast","Keep a size-k heap for top-k problems","Merge many sorted streams with a heap"],
lead:`<p>A heap is a hospital waiting room: patients arrive in any order, but the most urgent is always seen next. Adding someone or calling the next one is O(log n), and peeking at the most urgent is O(1).</p>
<p>The top-k trick: to keep the k <b>largest</b> numbers from a stream, keep a <b>min</b>-heap of size k. Its smallest member is the "gatekeeper": a new number only gets in if it beats the gatekeeper.</p>`,
ex0:[{t:"Top 3 largest with a size-3 min-heap",h:`<p>Stream: 5, 1, 8, 3, 9, 2</p>${tr(["x","Heap after (smallest first)","Note"],[["5","[5]",""],["1","[1, 5]",""],["8","[1, 5, 8]","full"],["3","[3, 5, 8]","3 beats 1"],["9","[5, 8, 9]","9 beats 3"],["2","[5, 8, 9]","2 doesn't beat 5"]])}`,code:R`import heapq

def top3(stream):
    h = []
    for x in stream:
        if len(h) < 3:
            heapq.heappush(h, x)
        elif x > h[0]:
            heapq.heapreplace(h, x)
    return sorted(h, reverse=True)

print(top3([5, 1, 8, 3, 9, 2]))   # [9, 8, 5]`,run:true}],
pit:["Forgetting heapq is a min-heap: negate values for a max-heap.","Pushing tuples whose second items can't be compared (add a counter as a tie-breaker).","Sorting everything when k is small: O(n log n) instead of O(n log k)."],
chk:[{k:"pick",q:"To keep the k largest items from a stream, which heap?",o:["Max-heap of all items","Min-heap of size k","Max-heap of size k"],a:1,why:"The min-heap's root is the weakest of the current top k, so it's what a newcomer must beat."},
{k:"out",q:`What does this print?<pre><code>import heapq
h = [5, 3, 8]
heapq.heapify(h)
heapq.heappush(h, 1)
print(heapq.heappop(h), h[0])</code></pre>`,a:"1 3",why:"1 is the smallest and popped first; then 3 is the smallest left."}]});

MORE({id:"dsa.graph",
obj:["Represent a graph as an adjacency list (dict of lists)","Run BFS and DFS with a visited set","Count connected components and find whether a path exists"],
lead:`<p>A graph is a map of places (nodes) and roads (edges). Cities and flights, people and friendships, web pages and links: if things connect, it's a graph. Store it as an <b>adjacency list</b>: <code>{city: [neighbours]}</code>.</p>
<p>Exploring is BFS (ripples spreading out from a stone: nearest first) or DFS (walk down one road as far as you can, then back up). Both need a <b>visited</b> set, or cycles make you loop forever.</p>`,
ex0:[{t:"BFS from A, traced",h:`<p>Edges: A–B, A–C, B–D, C–D, D–E.</p>${tr(["Pop","New neighbours queued","Queue after","Visited"],[["A","B, C","[B, C]","A B C"],["B","D","[C, D]","+ D"],["C","- (D seen)","[D]",""],["D","E","[E]","+ E"],["E","-","[]","done"]])}`,code:R`from collections import deque

g = {"A": ["B", "C"], "B": ["A", "D"], "C": ["A", "D"], "D": ["B", "C", "E"], "E": ["D"]}

def bfs(start):
    seen, q, order = {start}, deque([start]), []
    while q:
        node = q.popleft()
        order.append(node)
        for nb in g[node]:
            if nb not in seen:
                seen.add(nb)          # mark when queued, not when popped
                q.append(nb)
    return order

print(bfs("A"))`,run:true}],
pit:["Marking nodes visited when popped instead of when queued: nodes get queued many times.","Forgetting undirected edges go both ways in the adjacency list.","Deep recursive DFS on big graphs hitting the recursion limit."],
chk:[{k:"val",q:"Edges: 1–2, 3–4, 4–5, and node 6 alone. How many connected components?",a:"3",why:"{1, 2}, {3, 4, 5} and {6}."},
{k:"pick",q:"Which search finds the fewest-edges path in an unweighted graph?",o:["DFS","BFS"],a:1,why:"BFS visits nodes in order of distance from the start."}]});

MORE({id:"dsa.topo",
obj:["Order tasks so every prerequisite comes first (topological sort)","Use Kahn's algorithm: repeatedly take tasks with no remaining prerequisites","Detect a cycle when not every task gets ordered"],
lead:`<p>Getting dressed: socks before shoes, shirt before tie. A topological order lists tasks so every arrow "a before b" points forward. It exists only if there's no cycle (if shoes needed socks and socks needed shoes, you'd never start).</p>
<p>Kahn's algorithm: count each task's unmet prerequisites (its <b>in-degree</b>). Start with all tasks at 0. When you do a task, reduce the count of everything that depended on it; anything that reaches 0 is ready. If some tasks never reach 0, there's a cycle.</p>`,
ex0:[{t:"Kahn's algorithm, traced",h:`<p>Edges: a→b, a→c, b→d, c→d.</p>${tr(["Take","In-degrees after","Ready queue"],[["start","a0 b1 c1 d2","[a]"],["a","b0 c0 d2","[b, c]"],["b","d1","[c]"],["c","d0","[d]"],["d","-","[] → order a b c d"]])}`,code:R`from collections import deque

def topo(n, edges):
    nxt = [[] for _ in range(n)]
    indeg = [0] * n
    for a, b in edges:
        nxt[a].append(b)
        indeg[b] += 1
    q = deque(i for i in range(n) if indeg[i] == 0)
    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in nxt[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return order if len(order) == n else None   # None: there is a cycle

print(topo(4, [(0, 1), (0, 2), (1, 3), (2, 3)]), topo(2, [(0, 1), (1, 0)]))`,run:true}],
pit:["Reversing the edge direction (\"b requires a\" is the edge a → b).","Forgetting to check for a cycle at the end.","Assuming the order is unique: many valid orders can exist."],
chk:[{k:"pick",q:"Which is a valid order for edges a→b, a→c, c→b?",o:["a, b, c","a, c, b","c, a, b"],a:1,why:"a first; c must come before b."},
{k:"pick",q:"Kahn's algorithm finishes with 4 of 6 tasks ordered. What does that mean?",o:["The answer is the 4 tasks","There is a cycle","The input is wrong"],a:1,why:"Tasks in a cycle never reach in-degree 0."}],
q:[{q:"How do you detect a cycle in a directed graph with DFS?",a:`<p>Colour nodes: white (unvisited), grey (on the current DFS path), black (finished). If DFS reaches a grey node, you've followed an edge back into the current path: a cycle. Finishing a node turns it black. The reverse of the finishing order is a topological order when there's no cycle.</p>`},
{q:"Where is topological sorting used in real systems?",a:`<p>Build tools (compile a module after its dependencies), package managers (install order), spreadsheets (recalculate cells after the cells they reference), task schedulers and data pipelines (run a job after its inputs are ready), and database migrations.</p>`}]});

MORE({id:"dsa.dijkstra",
obj:["Find shortest paths with non-negative weights using Dijkstra and a heap","Explain why a node's distance is final when it's popped","Use plain BFS when every edge has the same cost"],
lead:`<p>Dijkstra is BFS for roads of different lengths. Keep a heap of (distance so far, place). Always expand the closest place not yet finished; because all roads are non-negative, nothing found later can be shorter, so its distance is <b>final</b>.</p>
<p>When a pop is out of date (you already found a shorter way to that place), skip it. That "lazy deletion" keeps the code short. Cost: O((V + E) log V).</p>`,
ex0:[{t:"Dijkstra, traced",h:`<p>Roads: A–B 4, A–C 1, C–B 2, B–D 1.</p>${tr(["Pop","Final distance","Updates"],[["A","0","B=4, C=1"],["C","1","B=min(4, 1+2)=3"],["B","3","D=4"],["(B,4) stale","-","skip"],["D","4","done"]])}`,code:R`import heapq

def dijkstra(graph, src):
    dist = {src: 0}
    pq = [(0, src)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]:
            continue                 # stale entry
        for v, w in graph[u]:
            if d + w < dist.get(v, float("inf")):
                dist[v] = d + w
                heapq.heappush(pq, (d + w, v))
    return dist

g = {"A": [("B", 4), ("C", 1)], "B": [("A", 4), ("C", 2), ("D", 1)], "C": [("A", 1), ("B", 2)], "D": [("B", 1)]}
print(dijkstra(g, "A"))`,run:true}],
pit:["Using Dijkstra with negative edges (use Bellman–Ford).","Not skipping stale heap entries, doing extra work.","Using Dijkstra when all weights are equal: BFS is simpler and faster."],
chk:[{k:"val",q:"Roads: S–A 2, S–B 5, A–B 1. Shortest distance from S to B?",a:"3",why:"S→A→B is 2 + 1 = 3, shorter than the direct 5."},
{k:"pick",q:"Why can't Dijkstra handle negative edges?",o:["The heap can't sort distances below zero","A popped distance could still be improved later","There's no shortest path with a negative edge"],a:1,why:"Dijkstra treats the closest popped node as final, and that's only safe when every further edge adds cost. Shortest paths can still exist: Bellman-Ford finds them."}],
q:[{q:"How would you return the actual shortest path, not just its length?",a:`<p>Store a <code>parent[v] = u</code> whenever you improve v's distance through u. After the search, walk back from the target through the parents to the source and reverse the list. The extra cost is O(V) memory.</p>`}]});

MORE({id:"dsa.unionfind",
obj:["Use union-find to merge groups and ask \"same group?\" quickly","Add path compression and union by size for near-O(1) operations","Count components and detect a redundant edge"],
lead:`<p>Union-find keeps track of clubs. Each club has a leader; every member points (directly or through others) to their leader. <code>find(x)</code> follows the pointers to the leader; <code>union(a, b)</code> makes one leader report to the other, merging the clubs.</p>
<p>Two small tricks make it nearly O(1): <b>path compression</b> (after a find, point everyone straight at the leader) and <b>union by size</b> (attach the smaller club under the bigger one).</p>`,
ex0:[{t:"Unions and finds, traced",h:`<p>5 people, 0–4, each their own leader.</p>${tr(["Operation","parent after","Groups"],[["union(0, 1)","[0,0,2,3,4]","{0,1} {2} {3} {4}"],["union(2, 3)","[0,0,2,2,4]","{0,1} {2,3} {4}"],["union(1, 3)","[0,0,0,2,4]","{0,1,2,3} {4}"],["find(3)","3→2→0, compress: parent[3]=0","leader 0"]])}`,code:R`parent = list(range(5))

def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]   # path halving
        x = parent[x]
    return x

def union(a, b):
    ra, rb = find(a), find(b)
    if ra == rb:
        return False                    # already together
    parent[rb] = ra
    return True

union(0, 1); union(2, 3); union(1, 3)
print(find(3) == find(0), find(4) == find(0), len({find(i) for i in range(5)}))`,run:true}],
pit:["Comparing <code>parent[a] == parent[b]</code> instead of <code>find(a) == find(b)</code>.","No path compression: long chains make find O(n).","Using union-find when you need to split groups apart (it only merges)."],
chk:[{k:"val",q:"6 nodes, unions (0,1), (1,2), (3,4). How many groups?",a:"3",why:"{0,1,2}, {3,4}, {5}."},
{k:"pick",q:"Adding edge (a, b) where find(a) == find(b) already. In an undirected graph, this edge…",o:["joins two components","creates a cycle","does nothing special"],a:1,why:"a and b were already connected, so another edge between them closes a loop."}],
q:[{q:"When would you choose union-find over BFS/DFS for connectivity?",a:`<p>When edges arrive over time and you need to answer "are these connected?" after each one (dynamic connectivity, Kruskal's MST, merging accounts). Re-running BFS after every edge is O(V + E) each time; union-find answers in nearly O(1). For a single static question, BFS or DFS is just as good.</p>`}]});
}
