// Domain: data structures & algorithms. Each concept links to the runnable problems for practice.
{
CON({id:"dsa.arrays",d:"dsa",lv:0,pr:1,n:"Arrays: the first data structure",
eli5:`An array is a row of lockers, all the same size, numbered from 0. Because they're side by side, you can walk straight to locker 57 without opening the others.`,
body:`<p>An array stores items in <b>contiguous</b> memory, so reading or writing index <code>i</code> is O(1): the address is <code>start + i × size</code>. Inserting or deleting in the middle is O(n) because later items shift. A <b>dynamic array</b> (Python's list) keeps references to its items in such a block, and grows by allocating a bigger one and copying, which averages out to O(1) per append.</p>
<p>Array problems usually ask you to avoid the obvious O(n²) double loop. (How O(1), O(n) and O(n²) compare is in the lesson on <a href="#c-method.bigo">Big-O</a>.) The tools: a hash map for “have I seen it?”, two pointers for sorted data, a sliding window for contiguous ranges, prefix sums for range totals, and sorting first.</p>`,
keys:["Index O(1); search O(n); insert/delete middle O(n); append amortised O(1).","Contiguous memory = cache-friendly = fast in practice.","Most array problems: replace a nested loop with a hash map, two pointers, a window or prefix sums."],
q:[{q:"Why is accessing an array element by index O(1)?",a:`<p>Elements are stored contiguously and have a fixed size (in Python, fixed-size pointers), so the address of element i is computed directly as base + i × element_size: one arithmetic step, no scanning.</p>`,
 f:[["Why are arrays often faster than linked lists in practice, even for the same Big-O?","Contiguous memory is cache-friendly: the CPU loads neighbouring elements together, while linked-list nodes are scattered and cause cache misses."],["How does a dynamic array grow?","When full, it allocates a larger block (e.g. 1.125–2× the size), copies the elements over and frees the old block, so appends are amortised O(1)."]]},
 {q:"Find the product of the array except self without division in O(n).",a:`<p>Make one pass left to right storing the product of everything to the left of each index, then a pass right to left multiplying in the product of everything to the right. Each answer is left[i] × right[i]. O(n) time, O(1) extra space if you reuse the output array.</p>`,
 f:[["How do zeros affect a division-based solution?","One zero makes every other product 0 and that position the product of the rest; two or more zeros make everything 0. Division breaks on zero, which is why the prefix/suffix approach is preferred."]]}],
rel:{dsa:["arrays"],c:["dsa.hashing","dsa.two","dsa.prefix"]}});

CON({id:"dsa.hashing",d:"dsa",lv:1,pr:1,n:"Hash maps and sets",
eli5:`A hash map is a magic coat-check. A machine turns your name into a hook number instantly, so finding your coat never means checking every hook.`,
body:`<p>A <b>hash function</b> turns a key into an index in an array of buckets. Lookup, insert and delete are O(1) on average. <b>Collisions</b> (two keys, same bucket) are handled by chaining (a list per bucket) or open addressing (probe the next slots). When the table gets too full (load factor), it moves to a bigger one and places every key again, still amortised O(1).</p>
<p><b>Interview patterns:</b> complement lookup (Two Sum), counting (anagrams, top-k), grouping by a key (group anagrams), “seen before” (duplicates, cycle detection), and mapping value → index.</p>`,
keys:["O(1) average; O(n) worst case with heavy collisions.","Keys must be hashable (immutable).","Trade space for time: O(n) extra memory to drop an O(n) search.","Check-then-store order matters (Two Sum)."],
q:[{q:"How does a hash map work internally, and what happens on a collision?",a:`<p>The key's hash, reduced modulo the table size, picks a bucket. On collision, chaining stores multiple entries in a list at that bucket, while open addressing probes other slots (linear, quadratic or double hashing) until it finds a free one. When the load factor passes a threshold the table grows, typically doubling, and all keys are rehashed.</p>`,
 f:[["What makes a good hash function?","Fast to compute, spreads keys uniformly across buckets, and deterministic: equal keys always hash equally."],["Why might an attacker care about your hash function?","If they can craft many keys that collide, lookups degrade to O(n) (a hash-flooding DoS). Python randomises string hashes per process to prevent this."],["With open addressing, you delete a key. Why can't you just empty its slot?",R`Because another key may have moved past this slot when it was stored. A search stops at the first empty slot, so it would say "not there", although the key is stored further on. So leave a mark in this slot that says "deleted": a search goes on past it, and a new key may take the place. Too many marks make searches slow, and then you build the table again.`]]},
 {q:"Solve Two Sum in O(n) and explain why the order of operations matters.",a:`<p>Walk the array keeping a dict from value to index. For each x, check whether target − x is already in the dict; if so, return both indices; otherwise store x. Checking <b>before</b> storing stops an element from pairing with itself (e.g. [3, …] with target 6).</p>`,
 f:[["What if the array is sorted?","Two pointers from both ends give O(n) time and O(1) space."],["What if you need all pairs, including duplicates?","Count occurrences with a Counter and handle x == target − x specially (choose 2 from the count)."]]},
 {q:"Group a list of words into anagram groups.",a:`<p>Use a <code>defaultdict(list)</code> keyed by a canonical form: the sorted letters (<code>"".join(sorted(w))</code>, O(k log k) per word) or a tuple of 26 letter counts (O(k)). Words with the same key are anagrams.</p>`,f:[["Which key is faster for long words?","The 26-count tuple: O(k) per word instead of O(k log k)."]]}],
rel:{dsa:["arrays"],p:["h1","h3","h4","h6","a1","a3"],c:["py.dicts","dsa.arrays"]}});

CON({id:"dsa.strings",d:"dsa",lv:1,pr:1,n:"String problems",
eli5:`String problems are puzzles about letters in a row: are they the same backwards, do two words use the same letters, what's the longest run without repeats?`,
body:`<p>Most string problems reduce to another pattern: <b>counting</b> (anagrams, first unique character), <b>two pointers</b> (palindromes, reversing), <b>sliding window</b> (longest substring with a property), <b>stack</b> (brackets, decoding), or <b>DP</b> (edit distance, longest common subsequence, palindromic substrings).</p>
<p>Clarify: case-sensitive? spaces and punctuation? Unicode or just a–z? Empty string? Strings are immutable in Python, so build results with a list and <code>join</code>.</p>`,
keys:["Ask about case, characters and empty input.","Counting → Counter or a 26-slot array.","Palindromes → two pointers or expand-around-centre.","Build output with list + join."],
q:[{q:"Find the longest palindromic substring. What approaches exist?",a:`<p>Expand around each centre: for each index (odd length) and each gap (even length), expand outwards while the characters match, tracking the longest. O(n²) time, O(1) space, and simple to code. DP over (i, j) is also O(n²) but uses O(n²) space; Manacher's algorithm is O(n) but rarely expected.</p>`,
 f:[["Why are there 2n − 1 centres?","Odd-length palindromes centre on a character (n centres); even-length ones centre between two characters (n − 1 gaps)."]]},
 {q:"How do you check if a string is a valid palindrome ignoring non-alphanumeric characters?",a:`<p>Two pointers from both ends: skip characters that aren't alphanumeric, compare lower-cased characters, move inward; any mismatch means false. O(n) time, O(1) space, with no new string built.</p>`,
 f:[["What if you may delete at most one character?","On the first mismatch, check whether skipping the left char or skipping the right char leaves a palindrome (two O(n) checks)."]]}],
rel:{dsa:["strings"],c:["py.strings","dsa.two","dsa.window"]}});

CON({id:"dsa.two",d:"dsa",lv:1,pr:1,n:"Two pointers",
eli5:`Two friends walk toward each other from both ends of a line of numbered people. If the sum of the two numbers they point at is too big, the right friend steps left; too small, the left friend steps right. They never need to check every pair.`,
body:`<p>Two indices move through the data so each element is visited a constant number of times, turning O(n²) pair checks into O(n).</p>
<ul><li><b>Opposite ends</b> (sorted array): pair sums, 3Sum, container with most water, palindromes.</li>
<li><b>Same direction, fast/slow</b> (reader and writer): remove duplicates or zeros in place, partitioning.</li>
<li><b>Two arrays</b>: merging sorted lists, intersections.</li></ul>
<p>The key is a rule that tells you which pointer to move, and proof that moving it never skips the answer.</p>`,
keys:["Sorted input is the big hint.","Each step must discard at least one candidate safely.","Reader/writer pointers modify arrays in place with O(1) space.","3Sum = sort + fix one + two pointers, O(n²)."],
q:[{q:"Why does the two-pointer approach work for Two Sum on a sorted array?",a:`<p>If <code>a[l] + a[r]</code> is too small, every pair using <code>a[l]</code> with anything left of r is even smaller, so <code>a[l]</code> can't be in any solution and l moves right. Symmetrically, if the sum is too big, r moves left. Each move eliminates one element, so it's O(n).</p>`,
 f:[["How would you extend this to 3Sum?","Sort, then for each i run two pointers on the rest looking for −a[i], skipping duplicate values for i, l and r. O(n²)."],["And to 4Sum or kSum?","Recursively reduce kSum to (k−1)Sum down to the 2-pointer base case: O(n^(k−1))."]]},
 {q:"Move all zeros to the end of an array in place, keeping the order of the other elements.",a:`<p>Use a writer pointer w = 0. Scan with a reader; for each non-zero element, swap it into position w and increment w. Non-zeros keep their order and zeros end up at the back. O(n) time, O(1) space.</p>`,f:[]},
 {q:"Container with most water: why move the shorter line?",a:`<p>Area = width × min(height). Moving the taller line inward can only shrink the width while the min height is capped by the shorter line, so it can't give a bigger area. Moving the shorter line is the only move that might find a taller boundary.</p>`,f:[]}],
rel:{dsa:["two"],c:["dsa.window","dsa.sort"]}});

CON({id:"dsa.window",d:"dsa",lv:1,pr:1,n:"Sliding window",
eli5:`Look through a train window as the train moves: one new house appears on the right as one disappears on the left. You don't re-count every house; you update the count with what came in and what left.`,
body:`<p>For problems about <b>contiguous</b> subarrays or substrings. Keep a window [left, right] and its state (sum, counts), and update it incrementally.</p>
<ul><li><b>Fixed size k:</b> add the new element, remove the one that left.</li>
<li><b>Variable size:</b> expand right each step; while the window is invalid, shrink from the left; record the best valid window.</li></ul>
<pre><code class="py">best = left = 0
counts = {}
for right, ch in enumerate(s):
    counts[ch] = counts.get(ch, 0) + 1
    while counts[ch] > 1:              # invalid: shrink
        counts[s[left]] -= 1
        left += 1
    best = max(best, right - left + 1)</code></pre>`,
keys:["Signal: longest/shortest/max contiguous subarray or substring.","Each element enters and leaves once → O(n).","Window state: sum, Counter, set, or a deque for the max.","Works for “at most k” conditions; “exactly k” = atMost(k) − atMost(k−1)."],
q:[{q:"Explain the variable-size sliding window template.",a:`<p>Move the right edge one step at a time, adding the new element to the window's state. While the window breaks the constraint, remove elements from the left and update the state. After that the window is valid, so compare its size or value to the best answer. Both pointers only move forward, so the total work is O(n).</p>`,
 f:[["The numbers come in as a stream, and you can't keep them all. Does the window still work?",R`Yes, but you usually need a copy of the items in the window. When the left edge moves, you must know which one leaves, and you can't look it up in the list any more. A queue does it: in at the back, out at the front. If no item ever breaks the rule, the queue holds the whole stream. For "at most 2 different values", it's enough to know where each one came last.`],["Now the items form a ring, like beads on a necklace: after the last comes the first. What changes?","Let the right edge go round twice, and read the item <code>a[right % n]</code>. Then a window can also reach across the place where the list begins. And it may never hold more than n items, or it would count some of them twice. The right edge takes 2n steps instead of n, so it's still O(n)."]]},
 {q:"Longest substring with at most k distinct characters: how?",a:`<p>Sliding window with a Counter of characters in the window. Expand right; while the Counter has more than k keys, decrement the left character (deleting it at zero) and move left. Track the max window length. O(n).</p>`,f:[]}],
rel:{dsa:["window"],c:["dsa.two","dsa.prefix"]}});

CON({id:"dsa.prefix",d:"dsa",lv:1,pr:1,n:"Prefix sums",
eli5:`Write a running total on a receipt after each item. To know how much items 4 through 7 cost, subtract the total after item 3 from the total after item 7. No re-adding.`,
body:`<p><code>prefix[i]</code> = sum of the first i elements, with <code>prefix[0] = 0</code>. Then sum(i..j) = <code>prefix[j+1] − prefix[i]</code> in O(1) after O(n) preparation.</p>
<p><b>Prefix sum + hash map</b> counts subarrays with sum k (even with negatives): as you go, a subarray ending here sums to k iff some earlier prefix equals <code>current − k</code>. Store counts of prefixes seen so far, starting with <code>{0: 1}</code>. Also extends to 2-D grids, XOR, and “balanced” problems (map 0 → −1).</p>`,
keys:["Range sum = prefix[j+1] − prefix[i].","Subarray sum = k → count earlier prefixes equal to current − k; seed {0: 1}.","Works with negatives (unlike sliding window).","2-D prefix sums answer rectangle sums in O(1)."],
code:R`def subarray_sum(nums, k):
    count, cur, seen = 0, 0, {0: 1}
    for x in nums:
        cur += x
        count += seen.get(cur - k, 0)
        seen[cur] = seen.get(cur, 0) + 1
    return count
print(subarray_sum([1, 1, 1], 2), subarray_sum([1, -1, 1], 1))`,
q:[{q:"Count the subarrays whose sum equals k, with negative numbers allowed.",a:`<p>Keep a running prefix sum and a dict counting how many times each prefix value has appeared (seeded with {0: 1}). At each element, add <code>seen[cur − k]</code> to the answer, then record cur. O(n) time and space.</p>`,
 f:[["And if somebody wants to see the subarrays, not only how many there are?","Then the dict keeps the places where each sum came up, and not only how often. At each number, every stored place is the start of one subarray that ends here. But there can be very many: in a list of n zeros with k = 0, every subarray counts, and that's about n²/2. So it takes O(n) plus one step for each answer."],["How would you find the longest such subarray instead?","Store the first index at which each prefix sum appears, and maximise i − first[cur − k]."]]}],
rel:{p:["la4","la5","la7","a2"],c:["dsa.window","dsa.hashing"]}});

CON({id:"dsa.stack",d:"dsa",lv:1,pr:1,n:"Stacks",
eli5:`A stack of plates: you put plates on top and take them from the top. The last plate in is the first plate out.`,
body:`<p>A <b>LIFO</b> structure: push and pop at the top, O(1). In Python, a list with <code>append</code> and <code>pop</code>. Use a stack whenever the most recent unfinished thing must be dealt with first: matching brackets, undo, evaluating expressions, DFS, decoding nested strings, and the function call stack itself.</p>`,
keys:["LIFO: list.append / list.pop.","Brackets: push opens, pop and match on close, stack must end empty.","Recursion uses the call stack; any recursion can be rewritten with an explicit stack.","Min stack: store (value, current_min) pairs."],
q:[{q:"How do you check if a string of brackets is balanced?",a:`<p>Push each opening bracket. On a closing bracket, the stack must be non-empty and its top must be the matching opener, which you pop. At the end the stack must be empty. O(n) time and space.</p>`,
 f:[["What if there's only one bracket type?","A counter is enough: +1 for open, −1 for close, never below zero, ending at zero."],["How would you find the minimum number of brackets to remove to make it valid?","Use a stack of indices of unmatched opens; mark unmatched closes as you go; everything left unmatched gets removed."]]},
 {q:"Design a stack that returns its minimum in O(1).",a:R`<p>I store two things for every item: the value, and the minimum of everything from this item down to the bottom. <code>push(x)</code> compares <code>x</code> with the minimum in the top pair, <code>get_min</code> reads the top pair, and <code>pop</code> removes it. All three are O(1).</p>
<p>Push 5, 3 and 7, and the stack holds <code>(5, 5), (3, 3), (7, 3)</code>. Pop twice, and <code>(5, 5)</code> is on top again: the minimum is 5, without a search. A single variable for the minimum isn't enough: when the 3 goes, nobody knows what the minimum was before.</p>
<p>The price is one extra number per item, so O(n) more memory.</p>`,f:[["Can you use less memory?","Keep a second stack that only pushes when the new value is ≤ the current min, and pops when the popped value equals it."]]}],
rel:{dsa:["stack"],c:["dsa.monostack","dsa.queue"]}});

CON({id:"dsa.monostack",d:"dsa",lv:2,pr:2,n:"Monotonic stack",
eli5:`People waiting in a line can only see taller people ahead. When a tall person arrives, everyone shorter in front of them stops mattering, so they leave the line. What's left is always sorted by height.`,
body:`<p>A stack kept in increasing or decreasing order. When a new element breaks the order, pop elements; at that moment you've found the popped element's “next greater” (or smaller) element. Each element is pushed and popped once, so it's O(n).</p>
<p>Used for: next greater element, daily temperatures, stock span, largest rectangle in a histogram, trapping rain water, removing k digits to make the smallest number.</p>`,
keys:["Signal: “next greater/smaller element”, “how many days until”.","Store indices, not values, when you need distances.","Each element pushed/popped once → O(n)."],
code:R`def next_greater(nums):
    res, stack = [-1] * len(nums), []    # stack of indices, values decreasing
    for i, x in enumerate(nums):
        while stack and nums[stack[-1]] < x:
            res[stack.pop()] = x
        stack.append(i)
    return res
print(next_greater([2, 1, 2, 4, 3]))   # [4, 2, 4, -1, -1]`,
q:[{q:"Daily temperatures: for each day, how many days until a warmer one? Explain the O(n) idea.",a:`<p>Keep a stack of indices whose warmer day hasn't been found, with temperatures decreasing from bottom to top. For each new day, pop every index whose temperature is lower; the answer for each popped index is today minus that index. Then push today. Each index is pushed and popped once: O(n).</p>`,
 f:[["Why does the stack stay decreasing?","Any colder day below a warmer one would already have been popped when the warmer one arrived."]]}],
rel:{p:["sk1","sk3","lk3","lk4","lk8","lt6"],c:["dsa.stack"]},vx:[]});

CON({id:"dsa.queue",d:"dsa",lv:1,pr:2,n:"Queues and deques",
eli5:`A queue is a line at a ticket counter: first come, first served. A deque is a line where people can join or leave from either end.`,
body:`<p><b>FIFO</b>: enqueue at the back, dequeue from the front, both O(1) with <code>collections.deque</code>. Queues drive <b>BFS</b>, task scheduling, buffering, rate limiting (timestamps in a window) and producer–consumer systems. A <b>deque</b> supports O(1) at both ends (sliding-window maximum). A <b>priority queue</b> serves the smallest/largest first and is a heap, not a FIFO.</p>`,
keys:["Use deque: popleft is O(1), list.pop(0) is O(n).","BFS = queue; DFS = stack.","Queue using two stacks: amortised O(1).","Circular buffer = fixed array + head/tail indices mod size."],
q:[{q:"Implement a queue using two stacks. What's the cost?",a:`<p>Push onto an “in” stack. To dequeue, if the “out” stack is empty, pop everything from “in” onto “out” (reversing the order), then pop from “out”. Each element moves at most once between stacks, so operations are amortised O(1).</p>`,f:[["Where do queues show up in system design?","Message queues (Kafka, SQS, RabbitMQ) decouple producers from consumers, absorb traffic spikes and enable async processing."]]},
 {q:"Count the requests in the last 5 minutes for a hit counter.",a:`<p>Keep a deque of timestamps. On each hit, append the time; on each query, pop from the front while the oldest timestamp is 300 seconds old or more, then return the deque length. Amortised O(1) per operation.</p>`,f:[["What if there are millions of hits per second?","Bucket by second: an array of 300 (timestamp, count) slots indexed by time % 300, giving O(1) memory regardless of traffic."]]}],
rel:{p:["sk6","lk6","lk7","oc6"],c:["dsa.graph","hld.queues"]}});

CON({id:"dsa.ll",d:"dsa",lv:1,pr:2,n:"Linked lists",
eli5:`A treasure hunt: each clue tells you where the next clue is. To find the 10th clue you must follow the first nine. But adding a new clue in the middle is easy: just change one note.`,
body:`<p>Each node holds a value and a pointer to the next (and the previous, in a doubly linked list). Inserting after a known node is O(1), and so is deleting the node after it (a singly linked list needs the node <i>before</i>; a doubly linked one finds it itself); finding the i-th node is O(n). Key techniques:</p>
<ul><li><b>Dummy head node</b> to avoid special cases at the front.</li><li><b>Fast and slow pointers:</b> middle of the list, cycle detection (Floyd), k-th from the end.</li><li><b>Reversal</b> with prev / cur / next.</li><li><b>Merging</b> sorted lists node by node.</li></ul>
<p>Real uses: LRU caches (hash map + doubly linked list), OS free lists, undo histories.</p>`,
keys:["Draw the pointers before coding; update in the right order.","Dummy head simplifies insert/delete at the front.","Fast/slow pointers: middle, cycle, n-th from end.","Reverse: prev, cur = None, head; loop: nxt = cur.next; cur.next = prev; prev = cur; cur = nxt."],
code:R`class Node:
    def __init__(self, val, nxt=None): self.val, self.next = val, nxt
def reverse(head):
    prev, cur = None, head
    while cur:
        nxt = cur.next; cur.next = prev; prev = cur; cur = nxt
    return prev
h = Node(1, Node(2, Node(3)))
r = reverse(h); out = []
while r: out.append(r.val); r = r.next
print(out)`,
q:[{q:"How do you detect a cycle in a linked list in O(1) space?",a:`<p>Floyd's tortoise and hare: move slow one step and fast two steps. If there's a cycle they eventually meet inside it; if fast reaches None, there's no cycle. O(n) time, O(1) space.</p>`,
 f:[["How do you find where the cycle starts?","After they meet, move one pointer back to the head and advance both one step at a time; they meet at the cycle start."],["Why must they meet?","Inside the cycle, fast gains one node per step on slow, so the gap shrinks by one each step and must hit zero."]]},
 {q:"Reverse a linked list iteratively and recursively.",a:`<p>Iteratively: keep prev, cur; each step save next, point cur.next to prev, advance prev and cur; return prev. O(n) time, O(1) space. Recursively: reverse the rest, then make head.next.next = head and head.next = None; O(n) stack space.</p>`,f:[]},
 {q:"When would you use a linked list over an array?",a:`<p>When you need O(1) insertion or removal at known positions (with a reference to the node) and don't need random access, e.g. an LRU cache's recency list or a queue. Arrays win on random access and cache locality, which usually makes them faster in practice.</p>`,f:[]}],
rel:{dsa:["ll"],c:["lld.lru"]}});

CON({id:"dsa.recursion",d:"dsa",lv:1,pr:1,n:"Recursion and divide & conquer",
eli5:`To sort a huge pile of exam papers, split it in half and give each half to a friend. They split theirs again… When piles are a single paper, they're sorted. Then everyone merges their piles back together.`,
body:`<p>Recursion solves a problem using solutions to smaller copies of it. <b>Divide and conquer</b> splits the input (often in half), solves each part recursively, and combines: merge sort, quicksort, binary search, fast power, many tree algorithms.</p>
<p>Cost: draw the recursion tree. Halving with linear combining work gives O(n log n) (merge sort). Two branches without halving gives O(2ⁿ) (naive Fibonacci): a sign you need memoisation.</p>
<p><b>The recipe:</b> 1) define exactly what the function returns for an input; 2) handle the base case; 3) assume it works for smaller inputs and build the answer.</p>`,
keys:["Define the function's contract in one sentence before coding.","Recursion tree → complexity.","Repeated subproblems → memoise (DP).","Depth = space; Python limit ~1000."],
q:[{q:"What's the time complexity of merge sort and why?",a:`<p>O(n log n). The array is halved log n times, and at each level of the recursion tree the merging work across all subarrays totals O(n). It needs O(n) extra space for merging.</p>`,
 f:[["What if you cut the list into three parts instead of two?","It's still O(n log n). A million items need 13 levels instead of 20. But to find the smallest of three front items, you compare twice, not once: that makes up to 26 comparisons per item, not 20. So in memory, you gain little or nothing. It's different when every level has to read the data from a disk again: then fewer levels really save time."],["Is merge sort stable? Is quicksort?","Merge sort is stable if merging takes from the left on ties; typical quicksort is not stable."]]},
 {q:"Compute x to the power n in O(log n).",a:R`<p>I halve the exponent again and again. For an even n, x<sup>n</sup> is the square of x<sup>n/2</sup>. For an odd n, it's x times x<sup>n−1</sup>. A negative n turns into 1 / x<sup>−n</sup>. So x<sup>10</sup> takes 4 multiplications, not 9: x<sup>2</sup>, x<sup>4</sup>, x<sup>5</sup>, x<sup>10</sup>. Each halving costs at most two of them, so it's O(log n). For n = 1,000,000, that's 25.</p>
<p>As a loop, I go through the bits of n, from the last one to the first. If the bit is 1, I multiply the current x into the result. Then I square x and go on. That needs no stack.</p>
<p>The numbers themselves soon get huge. If the task wants the result modulo m, I take <code>% m</code> after each multiplication, and they stay small. In Python, <code>pow(x, n, m)</code> does exactly this.</p>`,f:[]}],
rel:{p:["w7","w8","bt1","so2"],c:["py.recursion","dsa.back","dsa.dp","dsa.sort"]}});

CON({id:"dsa.sort",d:"dsa",lv:1,pr:1,n:"Sorting algorithms",
eli5:`There are many ways to tidy a bookshelf: swap neighbours that are out of order (slow), split the books into halves and merge them back in order (fast and steady), or pick one book and put smaller ones left and bigger ones right (fast on average).`,
body:`<table><tr><th>Algorithm</th><th>Time</th><th>Space</th><th>Stable</th><th>Notes</th></tr>
<tr><td>Bubble / insertion</td><td>O(n²)</td><td>O(1)</td><td>Yes</td><td>Insertion sort is great for small or nearly sorted data</td></tr>
<tr><td>Merge sort</td><td>O(n log n)</td><td>O(n)</td><td>Yes</td><td>Predictable; good for linked lists and external sorting</td></tr>
<tr><td>Quicksort</td><td>O(n log n) avg, O(n²) worst</td><td>O(log n)</td><td>No</td><td>Fast in practice; random pivot avoids worst case</td></tr>
<tr><td>Heap sort</td><td>O(n log n)</td><td>O(1)</td><td>No</td><td>In place, guaranteed bound</td></tr>
<tr><td>Counting / radix</td><td>O(n + k)</td><td>O(n + k)</td><td>Yes</td><td>Small integer ranges only</td></tr>
<tr><td>Timsort (Python)</td><td>O(n log n), O(n) best</td><td>O(n)</td><td>Yes</td><td>Merge + insertion sort, exploits existing runs</td></tr></table>
<p>Comparison sorts can't beat O(n log n) in the worst case. In interviews you'll mostly call <code>sorted()</code>, but you may be asked to implement merge sort or quicksort, or quickselect for the k-th element.</p>`,
keys:["Know merge sort and quicksort by heart.","Comparison sort lower bound: Ω(n log n).","Quickselect finds the k-th element in average O(n).","Sorting is often the first step that unlocks two pointers or greedy."],
q:[{q:"Compare quicksort and merge sort. When would you choose each?",a:`<p>Both average O(n log n). Quicksort sorts in place with good cache behaviour and is usually faster in memory, but has an O(n²) worst case (mitigated with random or median-of-three pivots) and isn't stable. Merge sort guarantees O(n log n) and is stable but needs O(n) extra space. It's preferred for linked lists, external sorting of data that doesn't fit in memory, and when stability matters.</p>`,
 f:[["When does quicksort hit O(n²)?","When pivots are consistently the smallest or largest element, e.g. always picking the first element of already-sorted input."],["Why is merge sort the better choice for a linked list?","Because it only ever walks forwards. To merge two sorted lists, you compare the two front nodes and change a pointer, so you don't need a second array any more. Quicksort loses its strengths: to get to a random pivot, it has to walk there first. And the nodes can lie anywhere in memory, so the good cache behaviour is gone."]]},
 {q:"You sort a list of measurements. There's no error, but the result isn't in order. One value is <code>nan</code>. What happened?",a:R`<p>A sort never sees the whole list. It compares two items at a time and draws its conclusions from that, so the comparisons mustn't contradict each other. <code>nan</code>, "not a number", breaks this rule: <code>&lt;</code>, <code>&gt;</code> and <code>==</code> with it are always false.</p>
<p>For <code>[3, nan, 1, 2]</code>, Python asks three questions. Is <code>nan</code> smaller than 3? No. Is 1 smaller than <code>nan</code>? No. Is 2 smaller than 1? No. Each time, no means "these two are in order". So the list comes back as it was, with the 3 in front of the 1.</p>
<p>I take such values out first, with <code>math.isnan(x)</code>. Or I put them at the end, with <code>key=lambda x: (math.isnan(x), x)</code>. And I ask where they come from, because often a missing measurement is behind them.</p>`,f:[["Why can a small test with such a value still pass?","Because it depends on where the value stands, and on how long the list is. In a list of ten random numbers with one <code>nan</code> among them, the others still come out in order more than half of the time. With 1,000 numbers, that hardly ever happens. So a test with a few values says little here."],["In Java, you often write the comparison yourself. What must it never do?",R`Contradict itself. Say it calls two numbers equal if they differ by less than 1: then 1.0 equals 1.8, and 1.8 equals 2.6, but 1.0 is smaller than 2.6. In a long list, Java often notices it and stops with "Comparison method violates its general contract!" In a short one, it says nothing, and the order may be wrong.`]]},
 {q:"Why can't comparison sorting be faster than O(n log n)?",a:`<p>There are n! possible orderings, and each comparison gives one bit of information (a binary decision tree). Distinguishing n! outcomes needs a tree of height at least log₂(n!) = Θ(n log n).</p>`,f:[]}],
rel:{dsa:["sort"],c:["dsa.recursion","dsa.intervals","py.sorting"]},vx:["dsa.quicksort"]});

CON({id:"dsa.bsearch",d:"dsa",lv:1,pr:1,n:"Binary search (and binary search on the answer)",
eli5:`Guess a number between 1 and 100. Say 50: “too high”. Now it's 1–49; say 25… Each guess throws away half, so you need at most 7 guesses.`,
body:`<p>On sorted data, compare with the middle and discard half: O(log n). The bug-free template finds the <b>first position where a condition becomes true</b>:</p>
<pre><code class="py">lo, hi = 0, len(a)          # answer in [lo, hi]
while lo < hi:
    mid = (lo + hi) // 2
    if condition(mid):      # e.g. a[mid] >= target
        hi = mid
    else:
        lo = mid + 1
return lo</code></pre>
<p><b>Binary search on the answer:</b> if “can we do it with value x?” is monotonic (false…false, true…true), search over x: minimum capacity to ship in D days, Koko's eating speed, smallest divisor, square root.</p>`,
keys:["Needs sorted data or a monotonic condition.","Use one template (first true) to avoid off-by-one bugs.","Rotated arrays: one half is always sorted; check which.","<code>bisect_left/right</code> in Python."],
q:[{q:"Search in a rotated sorted array in O(log n).",a:`<p>At each step, one half of [lo, hi] is sorted. Check which half (compare a[lo] with a[mid]); if the target lies within that sorted half's range, search it, otherwise search the other half.</p>`,
 f:[["What changes if duplicates are allowed?","When a[lo] == a[mid] == a[hi] you can't tell which half is sorted, so shrink lo and hi by one; the worst case becomes O(n)."]]},
 {q:"What is “binary search on the answer”? Give an example.",a:`<p>When the answer is a number in a range and feasibility is monotonic, binary search the range using a feasibility check. E.g. Koko eating bananas: for a speed k, compute the hours needed (O(n)); if that fits in h hours, try smaller k, else larger. O(n log(max pile)).</p>`,f:[["How do you recognise these problems?","“Minimise the maximum” or “maximise the minimum”, with a check that's easy for a fixed value."]]},
 {q:"An API only tells you whether a page with a given number exists. How do you find the last page with few requests?",a:R`<p>First I double: I ask for page 1, 2, 4, 8 and so on, until a page doesn't exist. Then I have a lower and an upper limit, and a normal binary search between them finds the last page.</p>
<p>Say there are 40,000 pages. Page 32,768 exists, page 65,536 doesn't: that took 17 requests. The binary search between these two takes 15 more. So 32 requests are enough, instead of 40,000. It's O(log n), although I never knew n.</p>
<p>It works because the answer changes only once: up to the last page it's always yes, after that always no. And there may be no page at all, so I also test what happens if page 1 doesn't exist.</p>`,f:[["Why not a binary search between 1 and a billion right away?","That works too, but it takes about 30 requests every time. With 5 pages, doubling needs only 6. And I'd have to be sure that there are never more than a billion. Doubling needs no upper limit at all."],["Some pages in the middle have been deleted. What goes wrong?",R`A gap looks like the end. If page 64 is missing, I stop doubling there and answer 63, although there are 40,000 pages. So I need a question without gaps, such as "Is there anything from page 64 on?" If the API can't answer that, binary search is the wrong tool.`]]}],
rel:{dsa:["bsearch"],c:["dsa.bst"]}});

CON({id:"dsa.tree",d:"dsa",lv:2,pr:1,n:"Binary trees: DFS and BFS",
eli5:`A family tree upside down: one ancestor at the top, each person has up to two children. To visit everyone you can go deep down one branch first (DFS) or visit generation by generation (BFS).`,
body:`<p>Most tree problems are a recursive function that returns something about a subtree:</p>
<pre><code class="py">def depth(node):
    if not node:
        return 0
    return 1 + max(depth(node.left), depth(node.right))</code></pre>
<p><b>DFS orders:</b> preorder (node, left, right), inorder (left, node, right: gives sorted order in a BST), postorder (left, right, node: children first, for heights and deletions). <b>BFS</b> with a deque processes level by level (level-order traversal, right side view, minimum depth).</p>
<p>Ask: what does my function return for a subtree, and how do I combine the left and right answers? For path problems, often return one value up (best single branch) while updating a global answer (best path through this node), as in diameter and max path sum.</p>`,
keys:["Base case: <code>if not node</code>.","Return a value per subtree; combine children.","BFS level by level: <code>for _ in range(len(q))</code>.","Time O(n); space O(h) for DFS (h = height), O(width) for BFS."],
q:[{q:"Find the diameter of a binary tree.",a:`<p>DFS returning each subtree's height. At each node, the longest path through it is left_height + right_height; keep the maximum in an outer variable. Return 1 + max(left, right) upward. O(n).</p>`,
 f:[["Why can't you just return the diameter from each call?","The best path through a node needs the children's heights, not their diameters, so you return one thing (height) and track the other (diameter) separately."]]},
 {q:"How do you do a level-order traversal, and what's its space complexity?",a:`<p>BFS with a deque: start with the root; for each level, record the queue length, pop that many nodes, collect their values, and push their children. Space is O(w), the maximum width, up to about n/2 for a complete tree.</p>`,f:[["How would you print the right side view?","In each level, take the last node popped (or do DFS visiting right first and record the first node per depth)."]]},
 {q:"Find the lowest common ancestor of two nodes in a binary tree.",a:`<p>Recursive DFS: if the node is None or equals p or q, return it. Recurse left and right. If both sides return non-None, this node is the LCA; otherwise return whichever side is non-None. O(n).</p>`,f:[["How is it simpler in a BST?","Walk from the root: if both values are smaller go left, if both are larger go right, otherwise you're at the split point, which is the LCA. O(h)."]]}],
rel:{dsa:["tree"],c:["dsa.bst","dsa.graph","dsa.recursion"]}});

CON({id:"dsa.bst",d:"dsa",lv:2,pr:2,n:"Binary search trees",
eli5:`A BST is a guessing-game tree: at each person, smaller numbers go left and bigger numbers go right. To find a number you only follow one path down.`,
body:`<p>Invariant: everything in the left subtree &lt; node &lt; everything in the right subtree. Search, insert and delete cost O(h): O(log n) if balanced, O(n) if it degenerates into a line (inserting sorted data). <b>Self-balancing</b> trees (AVL, red-black) keep h = O(log n); databases use the related <b>B-trees</b>.</p>
<p>Inorder traversal visits values in sorted order, which solves k-th smallest, validation and range queries. Python has no built-in balanced BST; <code>sortedcontainers.SortedList</code> or a heap/bisect usually fill the gap.</p>`,
keys:["Validate with (low, high) bounds, not just parent comparisons.","Inorder = sorted.","Balanced → O(log n); skewed → O(n).","Delete with two children: replace with inorder successor."],
q:[{q:"How do you validate a binary search tree?",a:`<p>DFS passing down the allowed range: the root's range is (−∞, +∞); going left, the upper bound becomes the node's value; going right, the lower bound does. Every node must lie strictly within its range. Alternatively check that the inorder traversal is strictly increasing.</p>`,
 f:[["What's the common wrong solution?","Only checking node.left.val < node.val < node.right.val, which misses a grandchild violating an ancestor's bound."]]},
 {q:"Why do databases use B-trees instead of binary search trees?",a:`<p>B-trees have a high branching factor (hundreds of keys per node), so the tree is very shallow and each node matches a disk page. That minimises slow disk reads: finding a row among billions needs only 3–4 page reads.</p>`,f:[]}],
rel:{p:["tr9","tr10","tr11","tr14","tr15"],c:["dsa.tree","db.indexes"]}});

CON({id:"dsa.heap",d:"dsa",lv:2,pr:1,n:"Heaps and priority queues",
eli5:`A hospital emergency room: patients aren't seen in arrival order but by how urgent they are. A heap always knows who is most urgent, and updates quickly when new patients arrive.`,
body:`<p>A binary heap is a complete binary tree stored in an array where every parent ≤ its children (min-heap). The minimum is at index 0: peek O(1), push/pop O(log n), heapify a list O(n). Python's <code>heapq</code> is a min-heap; for a max-heap push <code>-x</code>, and push tuples <code>(priority, tiebreak, item)</code> for objects.</p>
<p>Patterns: <b>top k</b> (min-heap of size k), <b>merge k sorted lists</b> (heap of the current heads), <b>running median</b> (max-heap for the lower half, min-heap for the upper), <b>scheduling</b> (next event time), <b>Dijkstra</b> and A*.</p>`,
keys:["“k largest/smallest”, “k closest”, “merge k” → heap.","Size-k heap → O(n log k).","Two heaps → median of a stream.","heapify is O(n), not O(n log n)."],
q:[{q:"A clinic's program keeps the waiting list in a heap, the most urgent patient on top. Somebody with a small problem has been waiting for hours. What do you change?",a:R`<p>I no longer sort by how urgent somebody is, but by a <b>deadline</b>: the time of arrival plus the longest wait that's still fine. Say 10 minutes for urgent, 60 for normal and 120 for small problems. The earliest deadline is on top.</p>
<p>A small problem at 9:00 gets the deadline 11:00. Somebody urgent who comes at 10:55 gets 11:05, so the one who has waited goes first. Nobody can be overtaken for ever.</p>
<p>The heap itself stays the same: the deadline is worked out once, on arrival, so push and pop still cost O(log n). The price is that somebody urgent sometimes waits behind a small problem. For real emergencies, I'd keep a second heap that always goes first.</p>`,f:[["Why not make everybody a little more urgent for each minute they wait?","That gives the same kind of order with more work. Everybody waits at the same speed, so the differences between them never change. But every number in the heap changes, and that costs O(n) each minute. A deadline I work out only once."],["More patients arrive than can be treated. Does the new order help?","No. The queue grows, whatever the order is, because the heap only decides who's next. But the deadlines show the problem early: I can count how many are missed. Then the answer is more doctors, not a better heap."]]},
 {q:"Merge k sorted lists. What's the complexity?",a:`<p>Push the head of each list into a min-heap as (value, list_index, node). Pop the smallest, append it to the output, push that list's next node. With N total nodes, O(N log k) time and O(k) heap space.</p>`,f:[["What's the alternative?","Divide and conquer: merge lists in pairs, then pairs of results, also O(N log k)."]]},
 {q:"Why is building a heap from n elements O(n)?",a:`<p>Bottom-up heapify sifts down from the last parent to the root. Most nodes are near the bottom and sift down only a short distance; summing the work across levels gives a geometric series bounded by O(n).</p>`,f:[]}],
rel:{dsa:["heap"],c:["py.collections","dsa.dijkstra"]}});

CON({id:"dsa.graph",d:"dsa",lv:2,pr:1,n:"Graphs: BFS and DFS",
eli5:`A graph is a map of cities (nodes) joined by roads (edges). BFS explores like ripples in a pond: all cities one road away, then two roads away. DFS explores like a maze-walker: follow one road as far as it goes, then backtrack.`,
body:`<p>Represent graphs as an <b>adjacency list</b> (<code>defaultdict(list)</code>); grids are implicit graphs where neighbours are up/down/left/right. Always keep a <b>visited</b> set.</p>
<pre><code class="py">from collections import deque
def bfs(start):
    seen, q = {start}, deque([start])
    while q:
        node = q.popleft()
        for nxt in graph[node]:
            if nxt not in seen:
                seen.add(nxt)          # mark when enqueued, not when popped
                q.append(nxt)</code></pre>
<p><b>BFS</b> finds shortest paths in unweighted graphs (fewest steps), and multi-source BFS starts with many nodes in the queue (rotting oranges). <b>DFS</b> explores connected components, detects cycles, finds paths, and underlies topological sort and backtracking. Both are O(V + E).</p>`,
keys:["Unweighted shortest path → BFS.","Count islands/components → DFS or BFS from each unvisited cell.","Mark visited when you enqueue (BFS) to avoid duplicates.","Cycle in a directed graph → DFS with three colours, or topological sort."],
q:[{q:"Count the number of islands in a grid.",a:`<p>Scan every cell; when you find unvisited land, increment the count and flood-fill (DFS or BFS) all connected land, marking it visited (or overwriting it with water). Each cell is processed once: O(rows × cols).</p>`,
 f:[["What if the grid is too big for recursion?","Use iterative BFS/DFS with a deque or explicit stack, or union-find."],["How do you handle a stream of land additions (number of islands II)?","Union-find: each new land cell starts a new island and unions with neighbouring land, decrementing the count on each successful union."]]},
 {q:"When do you use BFS versus DFS?",a:`<p>BFS for shortest paths in unweighted graphs and level-by-level processing; it can use lots of memory on wide graphs. DFS for exhaustive exploration, connectivity, cycle detection, topological order and backtracking; it uses memory proportional to depth and is natural to write recursively.</p>`,f:[]},
 {q:"Shortest path where edges have weights 0 or 1?",a:`<p>0-1 BFS with a deque: push weight-0 neighbours to the front and weight-1 neighbours to the back. O(V + E), faster than Dijkstra.</p>`,f:[]}],
rel:{dsa:["graph"],c:["dsa.topo","dsa.dijkstra","dsa.unionfind","dsa.matrix"]}});

CON({id:"dsa.topo",d:"dsa",lv:2,pr:2,n:"Topological sort",
eli5:`Getting dressed: socks before shoes, shirt before tie. Topological sort finds an order that respects every “before” rule, or tells you the rules are impossible (a loop).`,
body:`<p>For a <b>directed acyclic graph</b> (DAG), a topological order lists each node before everything it points to. <b>Kahn's algorithm</b> (BFS): compute in-degrees, start with all in-degree-0 nodes, repeatedly remove one, append it to the order, and decrement its neighbours' in-degrees. If fewer than V nodes come out, there's a cycle. DFS alternative: postorder, then reverse.</p>
<p>Uses: course prerequisites, build systems and package installs (dependency order), task scheduling, spreadsheet recalculation.</p>`,
keys:["Signal: prerequisites, dependencies, ordering.","Kahn's: in-degree 0 queue; leftover nodes = cycle.","O(V + E)."],
q:[{q:"Can you finish all courses given prerequisite pairs?",a:`<p>Build a directed graph from prerequisite to course and run Kahn's algorithm. If every course is eventually removed (processed count == number of courses) there's no cycle and it's possible; otherwise a cycle makes it impossible. O(V + E).</p>`,
 f:[["How would you return one valid order?","The order in which Kahn's algorithm removes nodes."]]}],
rel:{p:["g5","g6"],c:["dsa.graph"]}});

CON({id:"dsa.dijkstra",d:"dsa",lv:3,pr:2,n:"Shortest paths: Dijkstra and friends",
eli5:`Water poured at the start spreads along pipes; it reaches nearer places first. Dijkstra always expands the closest unfinished place next, so when it reaches somewhere, that's the shortest route.`,
body:`<p><b>Dijkstra</b> (non-negative weights): a min-heap of (distance, node); pop the closest node, skip it if already finalised, relax its edges. O((V + E) log V).</p>
<pre><code class="py">import heapq
def dijkstra(graph, src):
    dist = {src: 0}; pq = [(0, src)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist.get(u, float("inf")): continue   # stale entry
        for v, w in graph[u]:
            if d + w < dist.get(v, float("inf")):
                dist[v] = d + w
                heapq.heappush(pq, (d + w, v))
    return dist</code></pre>
<p>Others: <b>BFS</b> (unweighted), <b>Bellman-Ford</b> (negative edges, detects negative cycles, O(VE)), <b>Floyd-Warshall</b> (all pairs, O(V³)), <b>A*</b> (Dijkstra plus a heuristic, used in maps and games).</p>`,
keys:["Non-negative weights → Dijkstra with a heap.","Skip stale heap entries.","Negative weights → Bellman-Ford.","Maps apps use A* and precomputed hierarchies."],
q:[{q:"Why doesn't Dijkstra work with negative edge weights?",a:`<p>Dijkstra finalises a node when it's popped, assuming no later path can be shorter because all remaining edges add non-negative cost. A negative edge discovered later could make a shorter path to an already finalised node.</p>`,
 f:[["What do you use instead?","Bellman-Ford, which relaxes all edges V−1 times and can detect negative cycles."],["How would Google Maps compute routes on a continental road graph quickly?","Precomputation (contraction hierarchies, landmarks), A* with good heuristics, and partitioning, not plain Dijkstra over the whole graph."]]},
 {q:"Network delay time: how long until a signal reaches all nodes?",a:`<p>Run Dijkstra from the source; the answer is the largest shortest-path distance, or −1 if some node is unreachable. O(E log V).</p>`,f:[]}],
rel:{p:["g11","g7","g10"],c:["dsa.graph","dsa.heap"]}});

CON({id:"dsa.unionfind",d:"dsa",lv:3,pr:2,n:"Union-find (disjoint set union)",
eli5:`Everyone starts in their own club. When two people become friends, their clubs merge. To check if two people are in the same club, ask each “who's your club leader?” and compare.`,
body:`<p>Tracks which elements are in the same group, with two operations: <code>find(x)</code> (the group's root) and <code>union(a, b)</code> (merge groups). With <b>path compression</b> and <b>union by rank/size</b>, each operation is nearly O(1) (inverse Ackermann).</p>
<pre><code class="py">parent = list(range(n))
def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]   # path compression (halving)
        x = parent[x]
    return x
def union(a, b):
    ra, rb = find(a), find(b)
    if ra == rb: return False           # already connected: a cycle edge
    parent[ra] = rb; return True</code></pre>
<p>Uses: number of connected components, redundant connection (cycle detection in undirected graphs), Kruskal's minimum spanning tree, accounts merge, dynamic connectivity.</p>`,
keys:["Connectivity queries with merges → union-find.","Path compression + union by rank ≈ O(1).","union returning False = the edge closes a cycle."],
q:[{q:"Find the edge that, when removed, turns a graph with one extra edge back into a tree.",a:`<p>Process edges in order with union-find; the first edge whose endpoints already share a root would create a cycle: that's the redundant edge. O(E α(V)).</p>`,
 f:[["Any edge of the cycle could go. Which one does your code find?","Of all the edges in the cycle, the one that comes last in the list: the others were there before, and this one closed the cycle. You can use that. If the most expensive edge of the cycle should go, sort the edges by price first, the cheapest at the front. Then the last one of the cycle is also the most expensive."]]},
 {q:"What do path compression and union by rank do?",a:`<p>Path compression makes nodes on a find path point closer to (or directly at) the root, flattening the tree. Union by rank or size attaches the shorter tree under the taller, keeping trees shallow. Together they give amortised near-constant time per operation.</p>`,f:[]}],
rel:{p:["ad3","ad4"],c:["dsa.graph"]}});

CON({id:"dsa.trie",d:"dsa",lv:3,pr:2,n:"Tries (prefix trees)",
eli5:`A trie is a tree of letters, like a phone's predictive text: typing “c-a” takes you to a branch where every word below starts with “ca”: cat, car, cake.`,
body:`<p>Each node has children keyed by character and a flag marking the end of a word. Insert and search are O(L) for a word of length L, independent of how many words are stored. Prefix queries (“all words starting with…”) are natural.</p>
<pre><code class="py">class Trie:
    def __init__(self): self.root = {}
    def insert(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node["$"] = True
    def starts_with(self, prefix):
        node = self.root
        for ch in prefix:
            if ch not in node: return False
            node = node[ch]
        return True</code></pre>
<p>Uses: autocomplete, spell checking, word search on a board (with DFS), IP routing (longest prefix match).</p>`,
keys:["Prefix queries → trie.","O(L) per operation.","Store top suggestions at nodes for fast autocomplete.","Memory-heavy; compressed tries (radix trees) help."],
q:[{q:"How would you build autocomplete returning the top 3 suggestions for a prefix?",a:R`<p>I'd start simple: put the words into a trie, walk to the node of the prefix, and search below it (DFS) in alphabetical order until I have 3 words. For the 3 most <b>popular</b> words that's too slow. I'd have to look at every word below the prefix. With two million words, that can be hundreds of thousands after one letter.</p>
<p>So each node also stores the top 3 words below it. A query only walks the prefix, O(L), and reads that list. The price is memory, and more work for each change: a new or more popular word has to be checked at every node on its path.</p>
<p>With many users, I'd split the trie by prefix over several servers, cache the answers for common prefixes, and update the popularity in batches.</p>`,f:[["Why not just sort and binary search the word list?","That works too for static data: bisect to the first word ≥ prefix and scan forward. Tries win for prefix-heavy, incrementally updated or ranked suggestions."]]}],
rel:{p:["ad1","ad2","bt7"],c:["hld.typeahead"]}});

CON({id:"dsa.back",d:"dsa",lv:2,pr:1,n:"Backtracking",
eli5:`Solving a maze by trying a path, and when you hit a wall, walking back to the last junction and trying the next path. You explore every possibility, but give up on dead ends early.`,
body:`<p>Build a solution step by step; at each step, try each choice, recurse, then <b>undo</b> the choice. The template:</p>
<pre><code class="py">def backtrack(path, choices):
    if is_complete(path):
        result.append(path[:])          # copy!
        return
    for c in choices:
        if not valid(c): continue       # prune
        path.append(c)
        backtrack(path, next_choices)
        path.pop()                      # undo</code></pre>
<p>Problems: subsets (2ⁿ), permutations (n!), combination sum, N-Queens, sudoku, word search, generating parentheses. Exponential by nature, so constraints are small (n ≤ 20). <b>Pruning</b> invalid branches early is what makes it fast enough.</p>`,
keys:["Choose → explore → un-choose.","Append a copy of the path.","Prune early; sort input to skip duplicates.","Complexity = number of nodes in the decision tree."],
q:[{q:"Generate all subsets of a list. What's the complexity?",a:`<p>Backtrack: at each index decide include or exclude (or loop over the remaining start positions, recording the path at every node). There are 2ⁿ subsets and copying each takes up to O(n), so O(n·2ⁿ) time.</p>`,
 f:[["How do you avoid duplicate subsets when the input has duplicates?","Sort first, and in the loop skip a value equal to the previous one at the same recursion level (i > start and nums[i] == nums[i−1])."],["Can you do it without recursion?","Iteratively (start with [[]], for each x add x to every existing subset) or with bitmasks from 0 to 2ⁿ − 1."]]},
 {q:"How does backtracking differ from plain recursion or DP?",a:`<p>Backtracking explores a tree of partial solutions and undoes choices to try alternatives, enumerating all valid solutions with pruning. DP solves overlapping subproblems once and combines them, typically to count or optimise rather than list every solution.</p>`,f:[]}],
rel:{dsa:["back"],c:["dsa.recursion","pydeep.names"]}});

CON({id:"dsa.greedy",d:"dsa",lv:2,pr:2,n:"Greedy algorithms",
eli5:`Giving change with the fewest coins: always hand over the biggest coin that fits. For normal coins this “grab the best right now” approach works. For strange coin systems it doesn't, and you need something smarter.`,
body:`<p>A greedy algorithm makes the locally best choice at each step and never reconsiders. It's correct only when you can argue that the greedy choice is always part of some optimal solution (an <b>exchange argument</b>). It's often paired with sorting.</p>
<p>Classics: interval scheduling (sort by end time, take non-overlapping), jump game (track the farthest reachable index), gas station, assigning cookies, Huffman coding, Kruskal/Prim (minimum spanning tree), Dijkstra.</p>
<p>If you can't justify greedy, or find a counterexample (coin change with coins 1, 3, 4 for amount 6), switch to DP.</p>`,
keys:["Greedy = locally optimal choice + proof it's safe.","Usually sort first.","Test small counterexamples before trusting greedy.","Interval scheduling: sort by end time."],
q:[{q:"Jump game: can you reach the last index?",a:`<p>Track the farthest reachable index. Scan i from 0; if i > farthest, you're stuck: false. Otherwise update farthest = max(farthest, i + nums[i]). If farthest reaches the end, true. O(n), O(1).</p>`,
 f:[["What changes if you may also jump backwards?","Nothing. A jump may be shorter than <code>nums[i]</code>, so every index up to the farthest one can be reached anyway, and going back only leads to places you've had already. It matters if each jump has to be exactly <code>nums[i]</code> long. Then there are gaps, and I'd search with BFS."]]},
 {q:"Why does greedy coin change fail sometimes?",a:`<p>For coins {1, 3, 4} and amount 6, greedy picks 4 + 1 + 1 (3 coins), but 3 + 3 uses 2. The largest coin isn't always part of an optimal solution, so you need DP over amounts.</p>`,f:[]}],
rel:{dsa:["greedy"],c:["dsa.intervals","dsa.dp"]}});

CON({id:"dsa.intervals",d:"dsa",lv:2,pr:1,n:"Intervals",
eli5:`Meetings on a calendar: sort them by start time and walk through the day. If the next meeting starts before the current one ends, they overlap.`,
body:`<p>Almost every interval problem starts with <b>sorting by start</b> (or by end for scheduling), then a single sweep.</p>
<ul><li><b>Merge overlapping:</b> sort by start; if the next start ≤ the current end, extend the end; otherwise begin a new interval.</li>
<li><b>Meeting rooms needed:</b> min-heap of end times, or a sweep over sorted starts and ends.</li>
<li><b>Remove fewest to make non-overlapping:</b> sort by end, greedily keep the earliest-ending.</li>
<li><b>Insert interval:</b> add those before it, merge the overlapping ones, add those after.</li></ul>`,
keys:["Sort first.","Overlap test: a.start ≤ b.end and b.start ≤ a.end.","Rooms needed = max overlapping at any time (heap or sweep).","Clarify: do touching intervals [1,2] and [2,3] overlap?"],
q:[{q:"How many meeting rooms do you need for a list of meetings?",a:`<p>Sort by start time and keep a min-heap of end times of ongoing meetings. For each meeting, if the earliest end ≤ its start, pop (that room frees up); then push its end. The heap's maximum size is the answer. O(n log n).</p>`,
 f:[["Is there a heap-free way?","Sort starts and ends separately and sweep with two pointers, counting +1 for a start and −1 for an end; the max running count is the answer."]]},
 {q:"Merge overlapping intervals.",a:`<p>Sort by start. Keep a result list; for each interval, if it overlaps the last merged one (start ≤ last end), set last end = max(last end, end); otherwise append it. O(n log n).</p>`,f:[]}],
rel:{p:["in1","in2","in3","in4","in5"],c:["dsa.sort","dsa.greedy","dsa.heap"]}});

CON({id:"dsa.dp",d:"dsa",lv:2,pr:1,n:"Dynamic programming",
eli5:`If someone asks you 1+1+1+1+1 you count: 5. If they add “+1”, you don't recount, you say 6, because you remembered the previous answer. DP is remembering answers to smaller problems so you never solve the same one twice.`,
body:`<p>DP applies when a problem has <b>overlapping subproblems</b> and <b>optimal substructure</b>. The reliable process:</p>
<ol><li><b>State:</b> what parameters describe a subproblem? (“best answer using the first i items”)</li>
<li><b>Transition:</b> how does a state depend on smaller ones? (<code>dp[i] = max(dp[i-1], dp[i-2] + nums[i])</code>)</li>
<li><b>Base cases.</b></li>
<li><b>Order:</b> memoised recursion (top-down, <code>@cache</code>) or a table filled from small to large (bottom-up).</li>
<li><b>Optimise space</b> if each state only needs the last few.</li></ol>
<p>Families: 1-D (climbing stairs, house robber, coin change, word break, LIS), 2-D grids (unique paths), two strings (LCS, edit distance), knapsack (subset sum, partition), intervals (burst balloons), and DP on trees.</p>`,
keys:["Start with the recursive brute force, then memoise.","Define the state in words before writing code.","Time = number of states × work per state.","Counting ways → add; min/max cost → min/max over choices."],
code:R`from functools import cache
def coin_change(coins, amount):
    @cache
    def best(a):                      # fewest coins to make a
        if a == 0: return 0
        if a < 0: return float("inf")
        return 1 + min(best(a - c) for c in coins)
    r = best(amount)
    return -1 if r == float("inf") else r
print(coin_change([1, 3, 4], 6), coin_change([2], 3))`,
q:[{q:"Explain dynamic programming with an example.",a:`<p>House robber: you can't rob adjacent houses; maximise the total. State dp[i] = best total from the first i houses. Transition: either skip house i (dp[i−1]) or rob it (dp[i−2] + value). Base cases dp[0] = 0, dp[1] = first value. Each state is computed once: O(n), and only the last two values are needed, so O(1) space.</p>`,
 f:[["How do you recover the actual choices, not just the value?","Store the choice taken at each state (or recompute by comparing neighbouring states) and walk back from the final state."]]},
 {q:"Coin change: fewest coins to make an amount. Why not greedy?",a:`<p>Greedy fails for coin sets like {1, 3, 4}. DP: dp[a] = 1 + min(dp[a − c]) over coins c ≤ a, with dp[0] = 0. O(amount × coins).</p>`,
 f:[["How do you count the number of ways instead?","dp[a] += dp[a − c], looping coins in the outer loop so combinations aren't counted in different orders."]]},
 {q:"Longest increasing subsequence: O(n²) and O(n log n).",a:`<p>O(n²): dp[i] = 1 + max(dp[j]) for j < i with nums[j] < nums[i]. O(n log n): keep an array “tails” where tails[k] is the smallest tail of an increasing subsequence of length k+1; for each number, binary search its position and replace (or append). The length of tails is the answer.</p>`,f:[]}],
rel:{dsa:["dp"],c:["dsa.dp2","dsa.recursion","dsa.greedy"]}});

CON({id:"dsa.dp2",d:"dsa",lv:3,pr:2,n:"2-D dynamic programming: grids, strings, knapsack",
eli5:`Filling a times-table grid: each box is computed from the boxes above and to the left. Many hard problems become “fill in a table” once you know what each box means.`,
body:`<p>Two-parameter states: <code>dp[i][j]</code>.</p>
<ul><li><b>Grids:</b> unique paths, minimum path sum: dp[r][c] from the top and the left.</li>
<li><b>Two strings:</b> LCS (dp[i][j] for prefixes a[:i], b[:j]; match → 1 + dp[i−1][j−1], else max of dropping one); edit distance (insert, delete, replace → 1 + min of three neighbours).</li>
<li><b>Knapsack:</b> dp[i][w] = best value using the first i items with capacity w; take or skip. Subset sum and partition-equal-subset are boolean knapsacks.</li></ul>
<p>Space can often shrink to one row; for 0/1 knapsack iterate capacity <b>downward</b> so each item is used once.</p>`,
keys:["Two sequences → dp over (i, j) prefixes.","Draw the table for a tiny example to find the transition.","Roll the table to O(cols) space.","0/1 knapsack: iterate capacity downward in 1-D."],
q:[{q:"Explain the edit distance recurrence.",a:`<p>dp[i][j] = minimum operations to turn the first i characters of a into the first j of b. If a[i−1] == b[j−1], dp[i][j] = dp[i−1][j−1]; otherwise 1 + min(dp[i−1][j] (delete), dp[i][j−1] (insert), dp[i−1][j−1] (replace)). Base cases: dp[i][0] = i, dp[0][j] = j. O(mn).</p>`,
 f:[["Where is edit distance used in real life?","Spell checkers, DNA sequence alignment, diff tools and fuzzy search."]]},
 {q:"A spell checker only wants words that are at most 2 edits away from the typo. Do you have to fill the whole edit distance table for each word?",a:R`<p>No, only a narrow strip along the diagonal. There, both words have used the same number of letters. In a cell 3 steps away from it, one word has used 3 letters more, and that costs at least 3 inserts or deletes. So I fill only 5 cells in each row: the diagonal, and 2 on each side.</p>
<p>For two texts with a million letters each, that's 5 million cells instead of 1,000 billion. With a limit of k edits, it's O(k · n).</p>
<p>Two short tests save even more. If the lengths differ by more than 2, I don't even start. And if all the numbers in a row are above 2, I stop, because on the way to the end they never get smaller.</p>
<p>The price: I only learn "more than 2", and not how far apart the words really are. For a spell checker, that's enough.</p>`,f:[["Now you compare two long files that are nearly equal, and you need the exact distance. Does the strip still help?","Yes. I guess a small limit and double it: 1, 2, 4, 8 and so on, until the answer fits. The last round costs about as much as all the earlier ones together, so the total is O(n · d), where d is the real distance. That's little if the files are nearly equal."],["The dictionary has 200,000 words. Do you compare the typo with each of them?","No, I'd put the dictionary into a trie first. Words with the same beginning also have the same first rows in their tables, so I work these out only once. I walk down the trie with one row for each letter. When all the numbers in a row are above 2, I skip everything below it."]]}],
rel:{p:["dp5","dp8","dp9","dp10","dp13"],c:["dsa.dp"]}});

CON({id:"dsa.bits",d:"dsa",lv:2,pr:3,n:"Bit manipulation",
eli5:`Numbers inside a computer are rows of light switches (on = 1, off = 0). Bit tricks flip, test and combine those switches directly, which is very fast.`,
body:`<table><tr><th>Trick</th><th>Code</th></tr>
<tr><td>Is bit i set?</td><td><code>(n >> i) & 1</code></td></tr>
<tr><td>Set / clear bit i</td><td><code>n | (1 &lt;&lt; i)</code> / <code>n & ~(1 &lt;&lt; i)</code></td></tr>
<tr><td>Remove the lowest set bit</td><td><code>n & (n - 1)</code></td></tr>
<tr><td>Power of two?</td><td><code>n > 0 and n & (n - 1) == 0</code></td></tr>
<tr><td>XOR cancels pairs</td><td><code>a ^ a = 0</code>, <code>a ^ 0 = a</code></td></tr>
<tr><td>Count set bits</td><td><code>bin(n).count("1")</code> or <code>n.bit_count()</code></td></tr></table>
<p>Bitmasks represent subsets of up to ~20 items as integers (bitmask DP, permissions/flags). Python ints are unbounded, so simulate 32-bit behaviour with <code>&amp; 0xFFFFFFFF</code> when a problem requires it.</p>`,
keys:["XOR finds the single unpaired number.","n & (n−1) drops the lowest set bit.","Bitmask = subset of a small set.","Python ints don't overflow: mask for 32-bit problems."],
q:[{q:"Every number appears twice except one. Find it in O(1) space.",a:`<p>XOR all numbers: pairs cancel (a ^ a = 0) and XOR is commutative, so the result is the single number. O(n) time, O(1) space.</p>`,
 f:[["What if two numbers appear once?","XOR everything to get a ^ b; pick any set bit of it (they differ there), split the numbers by that bit, and XOR each group separately."]]}],
rel:{p:["mb1","mb2","mb3"],c:["hw.binary"]}});

CON({id:"dsa.matrix",d:"dsa",lv:2,pr:2,n:"Matrix and grid problems",
eli5:`A grid is a chessboard of values. You move between squares (up, down, left, right), so it's really a graph in disguise.`,
body:`<p>Grid essentials: bounds check <code>0 &lt;= r &lt; R and 0 &lt;= c &lt; C</code>, direction list <code>[(1,0),(-1,0),(0,1),(0,-1)]</code>, visited set (or mark cells in place). Patterns: flood fill / islands (DFS/BFS), shortest path (BFS), multi-source BFS (rotting oranges, distance to nearest), DP on grids (paths), and in-place transforms (rotate = transpose + reverse rows; spiral order with four boundaries).</p>`,
keys:["Directions list + bounds check helper.","Grid = graph: BFS for shortest steps.","Rotate 90° clockwise = transpose, then reverse each row.","Ask whether you may modify the input grid."],
q:[{q:"Rotate an n×n matrix 90° clockwise in place.",a:`<p>Transpose it (swap m[i][j] with m[j][i] for j > i), then reverse each row. O(n²) time, O(1) extra space.</p>`,f:[["Counter-clockwise?","Transpose, then reverse each column (or reverse each row first, then transpose)."]]},
 {q:"Rotting oranges: minutes until all oranges rot?",a:R`<p>With a breadth-first search that starts from all rotten oranges at once (multi-source BFS). At minute 0, they all go into the queue. Then I work in rounds: everything that's in the queue makes its fresh neighbours rot, and these wait for the next round. One round is one minute. It's like an ordinary BFS from one extra cell joined to all the rotten oranges.</p>
<p>I count the fresh oranges at the start and take one off for each that rots. If the queue is empty and some are still fresh, nothing can reach them: the answer is −1. If there was no fresh one to begin with, it's 0.</p>
<p>One trap: the last oranges to rot go into the queue too, but find nothing fresh. So I only count rounds in which something rots.</p>
<p>Each cell enters the queue at most once: O(R × C) in time and space.</p>`}],
rel:{dsa:["matrix"],p:["g1","g4","g3"],c:["dsa.graph"]}});

CON({id:"dsa.math",d:"dsa",lv:2,pr:3,n:"Math for coding interviews",
eli5:`A handful of maths tricks keep coming back: remainders, primes, greatest common divisors, and big numbers that need trimming with a modulo.`,
body:`<ul><li><b>GCD</b> (Euclid): <code>gcd(a, b) = gcd(b, a % b)</code>; <code>math.gcd</code>. LCM = a·b / gcd.</li>
<li><b>Primes:</b> trial division up to √n; the Sieve of Eratosthenes lists primes up to n in O(n log log n).</li>
<li><b>Modular arithmetic:</b> answers “mod 10⁹+7” keep numbers small; <code>pow(a, b, m)</code> is fast modular power.</li>
<li><b>Digits:</b> <code>n % 10</code>, <code>n //= 10</code>.</li>
<li><b>Combinatorics:</b> <code>math.comb(n, k)</code>; Pascal's triangle.</li>
<li><b>Probability / reservoir sampling</b> for picking random items from a stream.</li></ul>`,
keys:["Check divisors only up to √n.","Sieve for many primes.","Apply mod at every step for big answers.","Watch integer overflow in other languages."],
q:[{q:"Count the primes less than n efficiently.",a:`<p>Sieve of Eratosthenes: a boolean array of size n; for each i from 2 while i² < n, if i is prime, mark multiples from i² upward as composite. Count the remaining trues. O(n log log n) time, O(n) space.</p>`,f:[["Why start crossing out at i²?","Smaller multiples of i have a smaller prime factor and were already crossed out."]]},
 {q:"Pick k random items uniformly from a stream of unknown length.",a:`<p>Reservoir sampling: keep the first k items; for the i-th item (1-indexed, i > k), pick a random integer j in [1, i]; if j ≤ k, replace reservoir[j]. Every item ends up with probability k/n.</p>`,f:[]}],
rel:{dsa:["math"],c:["dsa.bits"]}});

CON({id:"dsa.segtree",d:"dsa",lv:4,pr:4,n:"Segment trees and Fenwick trees",
eli5:`A segment tree is a tournament bracket for sums: each match result summarises two halves. To find the total of any range or update one player, you only touch the few brackets on one path.`,
body:`<p>For many <b>range queries with updates</b> (sum, min, max over [l, r] while values change):</p>
<ul><li><b>Prefix sums:</b> O(1) query, O(n) update: too slow when updates are frequent.</li>
<li><b>Fenwick tree (BIT):</b> O(log n) prefix-sum query and point update, about 10 lines of code.</li>
<li><b>Segment tree:</b> O(log n) query and update for any associative operation; with lazy propagation, range updates too.</li></ul>
<p>Rare in ordinary coding interviews, common in competitive programming and some hard rounds.</p>`,
keys:["Range query + point updates → Fenwick or segment tree.","Both O(log n) per operation.","Segment trees handle min/max and lazy range updates."],
q:[{q:"When would you use a segment tree instead of prefix sums?",a:`<p>When the array changes between queries. Prefix sums need O(n) to rebuild after an update; a segment tree or Fenwick tree supports both updates and range queries in O(log n).</p>`}],
rel:{c:["dsa.prefix"]}});

CON({id:"dsa.patterns",d:"dsa",lv:2,pr:1,n:"The core patterns, all together",
eli5:`Learning patterns is like learning chess openings: once you know 20 of them, most games look familiar.`,
body:`<p>About 20 patterns cover most interview problems: hash map, two pointers, sliding window, prefix sums, stack / monotonic stack, binary search, linked-list pointers, tree DFS/BFS, graph BFS/DFS, topological sort, heap / top-k, intervals, backtracking, greedy, 1-D DP, 2-D DP, union-find, trie, bit manipulation and design (LRU, iterators).</p>
<p>For each pattern: know its signal (see <a href="#c-method.recognise">pattern recognition</a>), its template, and 3–5 problems you can solve from memory. Then practise <b>mixed</b> sets, because in a real interview nobody tells you the pattern.</p>`,
keys:["~20 patterns, 5–10 problems each.","Practise mixed sets to train recognition.","Re-solve from memory after 2 and 7 days."],
q:[{q:"Which data structure would you use for: fast lookups, ordered traversal, FIFO processing, frequent min extraction?",a:`<p>Fast lookups: a hash map or set. Ordered traversal or range queries: a sorted array with binary search, or a balanced BST. FIFO processing: a queue (deque). Frequent min extraction: a min-heap.</p>`,
 f:[["And for prefix lookups on strings?","A trie."],["For connectivity queries as edges are added?","Union-find."]]},
 {q:"Design a data structure with insert, delete and getRandom in average O(1).",a:`<p>A list of values plus a dict from value to its index in the list. Insert: append and record the index. Delete: swap the element with the last one, update the moved element's index, pop the last. getRandom: <code>random.choice(list)</code>.</p>`,f:[["What if duplicates are allowed?","Map each value to a set of indices and apply the same swap-with-last trick."]]}],
rel:{c:["method.recognise","dsa.hashing","dsa.window","dsa.dp"]}});
}
