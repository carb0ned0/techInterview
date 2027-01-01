// More for the DSA lessons, part 1 (arrays to binary search): deeper notes, runnable worked examples,
// extra questions and follow-ups, and new lessons on fast/slow pointers and quickselect.
{
MORE({id:"dsa.arrays",
deep:`<p><b>Techniques that recur on arrays:</b></p>
<ul><li><b>Kadane's algorithm</b> for maximum subarray: keep the best sum ending here, <code>cur = max(x, cur + x)</code>.</li>
<li><b>In-place tricks:</b> reverse a range, use the sign of a value as a "seen" marker (first missing positive), or a writer index to compact.</li>
<li><b>Rotate by k:</b> reverse all, reverse the first k, reverse the rest: O(n), O(1) space.</li>
<li><b>Prefix/suffix passes:</b> products except self, trapping rain water (max height to the left and right of each bar).</li>
<li><b>Boyer–Moore voting</b> finds a majority element (more than n/2) in O(1) space.</li></ul>`,
ex:[{t:"Kadane, rotate by reversal, and majority vote",code:R`def max_subarray(a):
    best = cur = a[0]
    for x in a[1:]:
        cur = max(x, cur + x)      # extend the run or start fresh at x
        best = max(best, cur)
    return best

def rotate(a, k):
    n = len(a); k %= n
    def rev(i, j):
        while i < j:
            a[i], a[j] = a[j], a[i]; i += 1; j -= 1
    rev(0, n - 1); rev(0, k - 1); rev(k, n - 1)
    return a

def majority(a):
    cand, count = None, 0
    for x in a:
        if count == 0: cand = x
        count += 1 if x == cand else -1
    return cand

print(max_subarray([-2, 1, -3, 4, -1, 2, 1, -5, 4]))   # 6
print(rotate([1, 2, 3, 4, 5, 6, 7], 3))                # [5,6,7,1,2,3,4]
print(majority([2, 2, 1, 1, 1, 2, 2]))                 # 2`,run:true},
{t:"Trapping rain water with two pointers",h:`<p>Water above a bar = min(highest bar to its left, highest bar to its right) − its height. Two pointers let you know the smaller side's max without storing arrays.</p>`,code:R`def trap(h):
    l, r = 0, len(h) - 1
    lmax = rmax = water = 0
    while l < r:
        if h[l] < h[r]:                 # left side is the limiting wall
            lmax = max(lmax, h[l]); water += lmax - h[l]; l += 1
        else:
            rmax = max(rmax, h[r]); water += rmax - h[r]; r -= 1
    return water

print(trap([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]))   # 6
print(trap([4, 2, 0, 3, 2, 5]))                     # 9`,run:true}],
q:[{q:"Find the smallest missing positive integer in O(n) time and O(1) extra space.",a:`<p>The answer is in 1..n+1. Place each value v in 1..n at index v−1 by swapping (cyclic sort), skipping out-of-range values and duplicates. Then scan: the first index i where a[i] ≠ i+1 gives i+1; if all match, return n+1.</p>`,
 f:[["Why is the swapping loop O(n) even though it's a while inside a for?","Each swap puts at least one value in its final position, so there are at most n swaps in total."]]},
 {q:"Maximum subarray: why does Kadane's algorithm work?",a:`<p>The best subarray ending at index i either extends the best one ending at i−1 or starts fresh at i, whichever is larger. If the running sum is negative, it can only hurt what follows, so dropping it is safe. The overall answer is the best of these per-index maximums. This is a tiny DP with O(1) state.</p>`,
 f:[["How do you also return the start and end indices?","Track a candidate start that resets whenever you start fresh, and record start/end whenever best improves."]]}]});

MORE({id:"dsa.hashing",
deep:`<p><b>Python's dict</b> uses open addressing with a compact layout: a sparse index table pointing into a dense array of entries, which is why dicts keep insertion order and are memory-efficient. It resizes when about two-thirds full. <b>Hashing beyond dicts:</b> rolling hashes for substring search, consistent hashing for distributing keys across servers, and Bloom filters for probabilistic membership.</p>`,
ex:[{t:"Longest consecutive sequence in O(n) with a set",h:`<p>Only start counting at numbers that begin a run (x − 1 not in the set), so each number is visited a constant number of times.</p>`,code:R`def longest_consecutive(nums):
    s = set(nums)
    best = 0
    for x in s:
        if x - 1 not in s:            # x starts a run
            y = x
            while y + 1 in s:
                y += 1
            best = max(best, y - x + 1)
    return best

print(longest_consecutive([100, 4, 200, 1, 3, 2]))       # 4  (1,2,3,4)
print(longest_consecutive([0, 3, 7, 2, 5, 8, 4, 6, 0, 1]))  # 9`,run:true}],
q:[{q:"Given a list, return the k most frequent elements in better than O(n log n).",a:`<p>Count with a Counter (O(n)). Then either a heap of size k (O(n log k)), or <b>bucket sort</b> by frequency: an array of lists where index f holds the elements seen f times; walk from the highest frequency down until you have k (O(n)).</p>`,
 f:[["When is the heap approach better than buckets?","When the data is streaming or k is tiny and you don't want an O(n) array of buckets; buckets need the maximum frequency bounded by n."]]}]});

MORE({id:"dsa.strings",
deep:`<p><b>String tools by problem type:</b> anagram/permutation checks → letter counts; "contains a permutation of p" → fixed window of counts; palindromes → expand around centre or two pointers; parsing (calculators, decoding "3[a2[c]]") → stack; comparing/aligning strings → DP (LCS, edit distance); pattern search → KMP or rolling hash; many words → trie.</p>`,
ex:[{t:"Expand around centre and decode string with a stack",code:R`def longest_palindrome(s):
    best = ""
    for c in range(len(s)):
        for l, r in ((c, c), (c, c + 1)):        # odd and even centres
            while l >= 0 and r < len(s) and s[l] == s[r]:
                l -= 1; r += 1
            if r - l - 1 > len(best):
                best = s[l + 1:r]
    return best

def decode(s):                    # "3[a2[c]]" -> "accaccacc"
    stack, cur, num = [], "", 0
    for ch in s:
        if ch.isdigit():
            num = num * 10 + int(ch)
        elif ch == "[":
            stack.append((cur, num)); cur, num = "", 0
        elif ch == "]":
            prev, k = stack.pop(); cur = prev + cur * k
        else:
            cur += ch
    return cur

print(longest_palindrome("babad"), longest_palindrome("cbbd"))
print(decode("3[a2[c]]"), decode("2[ab]3[x]"))`,run:true}],
q:[{q:"Check whether s2 contains a permutation of s1.",a:`<p>Slide a window of length len(s1) over s2, keeping letter counts of the window. Compare with s1's counts (26-slot arrays compare in O(26)), or track how many letters currently match to make each step O(1). Total O(n).</p>`,
 f:[["How does the 'matches' counter work?","Keep the number of letters (out of 26) whose window count equals the target count; update it only for the letter entering and the letter leaving. The window is a permutation when matches == 26."]]},
 {q:"String compression: turn 'aaabcc' into 'a3b1c2'. What are the pitfalls?",a:`<p>Walk with a run counter, appending char + count when the character changes, and remember to flush the final run after the loop. Build with a list and join. Clarify whether to return the original if the compressed version isn't shorter, and how counts ≥ 10 are written.</p>`,
 f:[["Could itertools.groupby help?","Yes: ''.join(f'{k}{len(list(g))}' for k, g in groupby(s)) is a concise version, though interviewers may want the explicit loop."]]}],
fx:{0:[["Which input is the worst for expanding around the centre?","The same letter again and again, such as <code>aaaa</code>. Every centre grows until it meets an end of the string, so n letters cost about n²/2 comparisons: 50 million for 10,000 letters. In normal text, most centres stop after one or two steps, so it's close to O(n). You can also begin in the middle, and stop when the centres that are left can't give a longer one."]],1:[["How would you handle Unicode letters?",R`<code>isalnum()</code> already knows the letters of all alphabets, so <code>é</code> or <code>ж</code> isn't skipped. Compare with <code>casefold()</code> instead of <code>lower()</code>: the Greek s has two small forms, σ and ς, and only <code>casefold()</code> makes them equal. One trap is left: <code>é</code> can be one character, or an <code>e</code> plus an accent. <code>unicodedata.normalize("NFC", s)</code> brings both into the same form, but it builds a new string.`]]}});

MORE({id:"dsa.two",
deep:`<p><b>Three-way partition (Dutch national flag)</b>: sort an array of 0s, 1s and 2s in one pass with three pointers (low, mid, high). <b>Merge from the back</b>: merging sorted array B into A that has empty space at the end: fill from the largest position to avoid overwriting. <b>Remove duplicates</b> from a sorted array with a reader and writer.</p>`,
ex:[{t:"3Sum with duplicate skipping, and the Dutch national flag",code:R`def three_sum(nums):
    nums.sort(); res = []
    for i in range(len(nums) - 2):
        if i and nums[i] == nums[i - 1]:
            continue                          # skip duplicate anchors
        l, r = i + 1, len(nums) - 1
        while l < r:
            s = nums[i] + nums[l] + nums[r]
            if s < 0: l += 1
            elif s > 0: r -= 1
            else:
                res.append([nums[i], nums[l], nums[r]])
                l += 1
                while l < r and nums[l] == nums[l - 1]:
                    l += 1                    # skip duplicate seconds
    return res

def sort_colors(a):
    lo = mid = 0; hi = len(a) - 1
    while mid <= hi:
        if a[mid] == 0: a[lo], a[mid] = a[mid], a[lo]; lo += 1; mid += 1
        elif a[mid] == 1: mid += 1
        else: a[mid], a[hi] = a[hi], a[mid]; hi -= 1   # don't advance mid: recheck
    return a

print(three_sum([-1, 0, 1, 2, -1, -4]))
print(sort_colors([2, 0, 2, 1, 1, 0]))`,run:true}],
q:[{q:"Remove duplicates from a sorted array in place and return the new length.",a:`<p>Keep a writer w = 1. For each reader index i from 1, if a[i] ≠ a[w−1], copy a[i] to a[w] and increment w. Return w. O(n), O(1) space. For "at most two of each", compare with a[w−2] instead.</p>`,
 f:[["Why compare with a[w−1] rather than a[i−1]?","a[w−1] is the last kept value; comparing with the writer side generalises cleanly to 'at most k copies' (compare with a[w−k])."]]}],
fx:{1:[["How many writes does the swap version make, and can you do fewer?","A swap writes two places, so k non-zero numbers cost 2k writes. Or copy them forward, and fill the rest with zeros at the end: that's always n writes. So copying wins when most numbers aren't zero, and swapping wins when most of them are. Either way, do nothing while reader and writer stand on the same place, because nothing would change there."]],2:[["Both lines are equally high. Which one do you move?","It doesn't matter. Every later container is narrower, so it can only win if both of its lines are higher than these two. So neither of them can be part of a better one, and you may even move both at once. It's the same reason as before: a line may go as soon as no better container can use it."]]}});

MORE({id:"dsa.window",
deep:`<p><b>When a sliding window works:</b> the property must be monotonic in the window: if a window is invalid, every bigger window containing it is also invalid (or vice versa), so shrinking from the left is always the right move. Sums of positive numbers and "at most k distinct" have this property; sums with negative numbers don't (use prefix sums instead).</p>
<p><b>"Exactly k" trick:</b> count(exactly k) = count(at most k) − count(at most k − 1). <b>Minimum window</b> problems shrink while valid and record the answer inside the shrink loop; <b>maximum window</b> problems shrink while invalid and record after.</p>`,
ex:[{t:"Minimum window substring",h:`<p>Find the shortest substring of s that contains every character of t (with multiplicity). Expand right until valid, then shrink left while still valid, recording the best.</p>`,code:R`from collections import Counter

def min_window(s, t):
    need = Counter(t); missing = len(t)
    left = 0; best = (float("inf"), 0, 0)
    for right, ch in enumerate(s):
        if need[ch] > 0:
            missing -= 1
        need[ch] -= 1
        while missing == 0:                       # valid: try to shrink
            if right - left + 1 < best[0]:
                best = (right - left + 1, left, right + 1)
            need[s[left]] += 1
            if need[s[left]] > 0:
                missing += 1
            left += 1
    return s[best[1]:best[2]] if best[0] != float("inf") else ""

print(min_window("ADOBECODEBANC", "ABC"))   # BANC
print(min_window("a", "aa"))                # ''`,run:true},
{t:"Subarrays with exactly k distinct integers (at most k minus at most k−1)",code:R`from collections import defaultdict

def at_most(a, k):
    count = defaultdict(int); left = total = 0
    for right, x in enumerate(a):
        if count[x] == 0: k -= 1
        count[x] += 1
        while k < 0:
            count[a[left]] -= 1
            if count[a[left]] == 0: k += 1
            left += 1
        total += right - left + 1        # all windows ending at right
    return total

def exactly(a, k):
    return at_most(a, k) - at_most(a, k - 1)

print(exactly([1, 2, 1, 2, 3], 2))   # 7`,run:true}],
q:[{q:"Maximum of every window of size k in O(n).",a:`<p>Keep a deque of indices whose values are decreasing. For each new index: pop from the back while the back's value ≤ the new value (they can never be the max again), append the new index, pop from the front if it's out of the window, and the front is the window's max.</p>`,
 f:[["Why is it O(n) overall?","Each index is pushed and popped at most once."]]}],
fx:{1:[["And the longest one with exactly k different characters?","The same window, with one more check: compare the length only when the Counter has exactly k keys. For each right end, the window is as long as it can be with at most k. If it has fewer, it already reaches back to the first character, so no window with exactly k ends there. The trick atMost(k) − atMost(k − 1) only counts windows. It doesn't find the longest."]]}});

MORE({id:"dsa.prefix",
deep:`<p><code>prefix[i]</code> = sum of the first i elements, with <code>prefix[0] = 0</code>. Then sum(a[l..r]) = prefix[r+1] − prefix[l] in O(1). <b>Extensions:</b> 2-D prefix sums for rectangle queries (inclusion–exclusion); prefix XOR; prefix counts; difference arrays for many range updates (add v to diff[l], subtract at diff[r+1], prefix-sum at the end); and "prefix sum + hash map" for counting subarrays with a target sum or a sum divisible by k.</p>`,
ex:[{t:"Range sums, 2-D prefix sums and a difference array",code:R`from itertools import accumulate

a = [3, 1, 4, 1, 5, 9]
pre = [0] + list(accumulate(a))
print(pre[4] - pre[1])               # sum a[1..3] = 1+4+1 = 6

grid = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
R_, C_ = len(grid), len(grid[0])
P = [[0] * (C_ + 1) for _ in range(R_ + 1)]
for r in range(R_):
    for c in range(C_):
        P[r + 1][c + 1] = grid[r][c] + P[r][c + 1] + P[r + 1][c] - P[r][c]
def rect(r1, c1, r2, c2):            # inclusive corners
    return P[r2 + 1][c2 + 1] - P[r1][c2 + 1] - P[r2 + 1][c1] + P[r1][c1]
print(rect(1, 1, 2, 2))              # 5+6+8+9 = 28

# Difference array: many "add v to [l, r]" updates, then read once
n = 6; diff = [0] * (n + 1)
for l, r, v in [(0, 2, 5), (1, 4, 2), (3, 5, -1)]:
    diff[l] += v; diff[r + 1] -= v
print(list(accumulate(diff))[:n])    # [5, 7, 7, 1, 1, -1]`,run:true}],
q:[{q:"Count subarrays whose sum is divisible by k.",a:`<p>Two prefix sums with the same remainder mod k bound a subarray whose sum is divisible by k. Count remainders in a dict (starting with {0: 1}); for each prefix, add the count of its remainder seen so far, then increment it. O(n). In Python, % already returns a non-negative remainder for positive k.</p>`,
 f:[["What's the catch in languages like Java or C++?","Their % can return negative values for negative numbers; normalise with ((x % k) + k) % k."]]},
 {q:"Find the pivot index where the sum on the left equals the sum on the right.",a:`<p>Compute the total. Walk left to right keeping leftSum; at index i, rightSum = total − leftSum − a[i]. Return the first i where they're equal. O(n), O(1) space.</p>`,
 f:[["What if there are negative numbers?","The same approach works; nothing relies on positivity."]]}],
fx:{0:[["Now k and all the numbers are positive. Can you do without the dict?","Yes, with a window. The sum only grows on the right and only shrinks on the left, so for each right end at most one start fits. Grow while the sum is too small, shrink while it's too big, and count when it's k. That's still O(n), but with O(1) memory. Zeros already break it: in <code>[0, 0, 3]</code>, three stretches that end at the 3 have the sum 3."]]}});

MORE({id:"dsa.stack",
deep:`<p><b>Stacks appear whenever the most recent unfinished thing matters:</b> matching brackets, undo, evaluating expressions (Reverse Polish notation, or the two-stack shunting-yard method), parsing nested structures, simplifying paths ("/a/./b/../c" → "/a/c"), and iterative DFS. In Python, a list is the stack: <code>append</code> and <code>pop</code> are O(1).</p>`,
ex:[{t:"Evaluate Reverse Polish notation, simplify a path, and a min-stack",code:R`def eval_rpn(tokens):
    st = []
    for t in tokens:
        if t in "+-*/":
            b, a = st.pop(), st.pop()
            st.append(a + b if t == "+" else a - b if t == "-" else a * b if t == "*" else int(a / b))
        else:
            st.append(int(t))
    return st[0]

def simplify(path):
    st = []
    for part in path.split("/"):
        if part == "..":
            if st: st.pop()
        elif part and part != ".":
            st.append(part)
    return "/" + "/".join(st)

class MinStack:
    def __init__(self): self.st = []                 # (value, min so far)
    def push(self, x): self.st.append((x, min(x, self.st[-1][1]) if self.st else x))
    def pop(self): return self.st.pop()[0]
    def get_min(self): return self.st[-1][1]

print(eval_rpn(["2", "1", "+", "3", "*"]), eval_rpn(["4", "13", "5", "/", "+"]))
print(simplify("/a/./b/../../c/"))
m = MinStack(); [m.push(x) for x in (5, 3, 7, 2)]; print(m.get_min()); m.pop(); print(m.get_min())`,run:true}],
q:[{q:"Implement a basic calculator for +, −, and parentheses.",a:`<p>Scan left to right with a running result, a current number and a sign. On '(' push the result and sign, reset them; on ')' finish the current number, pop the sign and previous result, and combine. O(n). For * and / as well, apply them immediately to the last pushed term and sum the stack at the end.</p>`,
 f:[["How do you handle multi-digit numbers?","Accumulate num = num × 10 + digit until a non-digit appears."]]}]});

MORE({id:"dsa.monostack",
deep:`<p>A <b>monotonic stack</b> keeps its elements in increasing or decreasing order. When a new element breaks the order, the popped elements have just found their "next greater" (or smaller) element: the new one. Each element is pushed and popped once, so the whole pass is O(n).</p>
<p><b>Classic uses:</b> next greater element, daily temperatures, stock span, largest rectangle in a histogram (the popped bar's width extends from the new stack top to the current index), maximal rectangle in a binary matrix (histogram per row), remove k digits to make the smallest number, and sum of subarray minimums.</p>`,
ex:[{t:"Largest rectangle in a histogram",code:R`def largest_rectangle(heights):
    stack = []                     # indices of increasing heights
    best = 0
    for i, h in enumerate(heights + [0]):        # sentinel 0 flushes the stack
        while stack and heights[stack[-1]] >= h:
            height = heights[stack.pop()]
            left = stack[-1] + 1 if stack else 0  # left end of the stretch at least as tall as 'height'
            best = max(best, height * (i - left))
        stack.append(i)
    return best

print(largest_rectangle([2, 1, 5, 6, 2, 3]))   # 10
print(largest_rectangle([2, 4]))               # 4

def remove_k_digits(num, k):
    st = []
    for d in num:
        while k and st and st[-1] > d:
            st.pop(); k -= 1
        st.append(d)
    st = st[:len(st) - k] if k else st
    return "".join(st).lstrip("0") or "0"
print(remove_k_digits("1432219", 3))   # 1219`,run:true}],
q:[{q:"Find the next greater element for each element of a circular array.",a:`<p>Iterate over indices 0..2n−1, using i % n, with a decreasing stack of indices. When the current value is greater than the top's value, pop and record the answer for the popped index. Only push indices during the first pass. O(n).</p>`,
 f:[["Why loop twice around?","Elements near the end may find their next greater element at the start of the array; the second pass gives them that chance."]]},
 {q:"Stock span: for each day, how many consecutive days up to today had a price ≤ today's?",a:`<p>Keep a stack of (price, span) with decreasing prices. For a new price, pop while the top's price ≤ new price, adding their spans to today's span (starting at 1). Push (price, span). Amortised O(1) per day.</p>`,
 f:[["Why can popped days be forgotten?","Today's price dominates them; any future day that reaches past today would also reach past them, and today's span already counts them."]]}]});

MORE({id:"dsa.queue",
deep:`<p><b>Queues</b> (FIFO) process things in arrival order: BFS, task scheduling, buffering, rate limiting with timestamps. <b>Deques</b> allow O(1) operations at both ends, enabling sliding-window maximums and 0-1 BFS. A <b>circular buffer</b> is a fixed array with head and tail indices that wrap with modulo, the usual way to implement a bounded queue without shifting.</p>`,
ex:[{t:"A circular queue and a hit counter",code:R`from collections import deque

class CircularQueue:
    def __init__(self, k):
        self.a = [None] * k; self.head = 0; self.size = 0
    def enqueue(self, x):
        if self.size == len(self.a): return False
        self.a[(self.head + self.size) % len(self.a)] = x; self.size += 1; return True
    def dequeue(self):
        if not self.size: return None
        x = self.a[self.head]; self.head = (self.head + 1) % len(self.a); self.size -= 1; return x

q = CircularQueue(3)
print([q.enqueue(x) for x in (1, 2, 3, 4)], q.dequeue(), q.enqueue(5), [q.dequeue() for _ in range(3)])

class HitCounter:                       # hits in the last 300 seconds
    def __init__(self): self.q = deque()
    def hit(self, t): self.q.append(t)
    def count(self, t):
        while self.q and self.q[0] <= t - 300:
            self.q.popleft()
        return len(self.q)

h = HitCounter()
for t in (1, 2, 3, 300): h.hit(t)
print(h.count(300), h.count(301), h.count(302))   # 4 3 2`,run:true}],
q:[{q:"How would you implement a stack using queues?",a:`<p>With one queue: on push, append the new element and then rotate the queue by moving the previous n−1 elements from the front to the back, so the newest element is at the front. Push O(n), pop O(1).</p>`,
 f:[["Which is more natural in practice?","Neither: use a list as a stack and a deque as a queue. The exercise tests whether you understand both orderings."]]}],
fx:{0:[["Now the queue should also tell you its smallest item, in O(1). How?","Give both stacks that skill: next to every item, store the smallest value from there down to the bottom. The smaller of the two values on top is then the smallest of all. When you move items from one stack to the other, you work these values out anew. With a plain queue it's harder: when the smallest item leaves at the front, you don't know the next smallest."]],1:[["For a whole day, nobody asks for the number. What happens to your deque?","It grows all day, because only a query throws old times out. With 100 hits a second, that makes 8.64 million entries, although the answer needs at most 30,000 of them. So tidy up at each hit too: append the new time, then remove what's five minutes old or more. That's still amortised O(1), because every time goes in once and out once."]]}});

MORE({id:"dsa.ll",
deep:`<p><b>Linked-list toolkit:</b> a <b>dummy head</b> to avoid special cases at the front; <b>fast and slow pointers</b> for the middle, cycles and the k-th node from the end; <b>reversal</b> (three pointers: prev, cur, next), whole list or a sublist; <b>merging</b> two sorted lists; and <b>splitting</b> at the middle (used by merge sort on lists). Draw the pointers before coding; most bugs come from losing the next reference.</p>`,
ex:[{t:"Reverse, find the middle, merge, and reorder a list",code:R`class Node:
    def __init__(self, v, nxt=None): self.v, self.next = v, nxt

def build(xs):
    head = None
    for x in reversed(xs): head = Node(x, head)
    return head
def show(h):
    out = []
    while h: out.append(h.v); h = h.next
    return out

def reverse(h):
    prev = None
    while h:
        h.next, prev, h = prev, h, h.next      # careful: tuple assignment order matters
    return prev

def middle(h):
    slow = fast = h
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
    return slow

def merge(a, b):
    dummy = tail = Node(0)
    while a and b:
        if a.v <= b.v: tail.next, a = a, a.next
        else: tail.next, b = b, b.next
        tail = tail.next
    tail.next = a or b
    return dummy.next

def reorder(h):                  # L0 -> Ln -> L1 -> Ln-1 ...
    mid = middle(h); second = reverse(mid.next); mid.next = None
    first = h
    while second:
        n1, n2 = first.next, second.next
        first.next, second.next = second, n1
        first, second = n1, n2
    return h

print(show(reverse(build([1, 2, 3, 4]))))
print(middle(build([1, 2, 3, 4, 5])).v)
print(show(merge(build([1, 3, 5]), build([2, 4, 6]))))
print(show(reorder(build([1, 2, 3, 4, 5]))))`,run:true}],
q:[{q:"Remove the n-th node from the end of a list in one pass.",a:`<p>Use a dummy node and two pointers starting at it. Move the fast pointer n + 1 steps ahead, then move both until fast is None; slow is now just before the node to remove, so set slow.next = slow.next.next. Return dummy.next.</p>`,
 f:[["Why start from a dummy node?","If the node to remove is the head, slow stays at the dummy and the same code works without a special case."]]},
 {q:"Add two numbers stored as linked lists with digits in reverse order.",a:`<p>Walk both lists together with a carry: digit = (a + b + carry) % 10, carry = (a + b + carry) // 10, appending to a dummy-headed result. Continue while either list or the carry remains. O(max(m, n)).</p>`,
 f:[["What if the digits are stored most-significant first?","Reverse both lists first, or push digits onto two stacks and pop to add from the least significant end."]]}],
fx:{1:[["How do you reverse only the nodes from position 3 to 6?","Walk to the node before position 3 and remember it. Reverse the next four nodes as before. Then join the two open ends: the remembered node points to the new first of the four, and the old first, which is now the last, points to the rest. Start with a dummy node. Then it also works if the part begins at position 1."]],2:[["Which Python structure is backed by a linked list?","collections.deque is a doubly linked list of fixed-size blocks, giving O(1) at both ends."]]}});

CON({id:"dsa.fastslow",d:"dsa",lv:2,after:"dsa.ll",n:"Fast and slow pointers (Floyd's tortoise and hare)",
eli5:`Two runners go round a track, one twice as fast. If the track is a loop, the fast one eventually laps the slow one. If it's a straight road, the fast one just reaches the end first.`,
body:`<p>Move one pointer one step and another two steps per iteration. This detects cycles, finds midpoints and locates cycle entrances with O(1) extra space, in linked lists and in anything that behaves like one, such as a function f(x) iterated repeatedly.</p>
<ul><li><b>Cycle detection:</b> if fast ever meets slow, there's a cycle; if fast hits None, there isn't.</li>
<li><b>Cycle start:</b> after they meet, move one pointer back to the head; advance both one step at a time; they meet at the cycle's entrance.</li>
<li><b>Middle:</b> when fast reaches the end, slow is at the middle.</li>
<li><b>Implicit lists:</b> "happy number" (iterate the digit-square sum) and "find the duplicate number" (treat value as a next pointer) are cycle problems in disguise.</li></ul>
<p><b>Why the cycle start trick works:</b> let the distance from head to entrance be a, and they meet b steps into the cycle of length c. Slow walked a + b; fast walked 2(a + b), which is a + b plus whole loops, so a + b is a multiple of c. Therefore walking a more steps from the meeting point lands exactly on the entrance, which is also a steps from the head.</p>`,
keys:["Slow +1, fast +2; meeting means a cycle.","Reset one to head, step both by 1: they meet at the cycle's start.","O(1) space, O(n) time.","Works on any 'next' function, not only linked lists."],
q:[{q:"Find the duplicate number in an array of n + 1 integers in the range 1..n, without modifying it and in O(1) space.",a:`<p>Treat index i → nums[i] as a linked list starting from index 0. Because some value repeats, two indices point to the same node, creating a cycle whose entrance is the duplicate. Run Floyd's algorithm: find the meeting point, then reset one pointer to 0 and step both by one until they meet.</p>`,
 f:[["Why can't the list starting at index 0 avoid the cycle?","No value equals 0, so nothing points back to index 0; the walk must eventually repeat a node, and the first repeated node is reached by two different indices: the duplicate value."],["What other O(1)-space approach exists if modification isn't allowed?","Binary search on the value range: count how many numbers are ≤ mid; if the count exceeds mid, the duplicate is in the lower half. O(n log n)."]]},
 {q:"Is a number happy? (Repeatedly replace it with the sum of the squares of its digits; happy numbers reach 1.)",a:`<p>The sequence either reaches 1 or enters a cycle. Use a set of seen numbers, or Floyd's algorithm with slow = f(x) and fast = f(f(x)) to detect the cycle in O(1) space. It's happy if the meeting value is 1.</p>`,
 f:[["Why can't the sequence grow forever?","For numbers with 4 or more digits, the digit-square sum is smaller than the number itself, so values eventually stay below a fixed bound and must repeat."]]},
 {q:"How do you find the length of a cycle once you've detected it?","a":`<p>Keep one pointer at the meeting point and move the other one step at a time around the loop, counting until it returns to the meeting point.</p>`,
 f:[["How would you check whether a linked list is a palindrome in O(1) space?","Find the middle with fast/slow, reverse the second half, compare the halves node by node, and optionally reverse it back to restore the list."]]}],
ex:[{t:"Cycle start, find the duplicate, and happy numbers",code:R`def find_duplicate(nums):
    slow = fast = 0
    while True:
        slow = nums[slow]; fast = nums[nums[fast]]
        if slow == fast: break
    slow = 0
    while slow != fast:
        slow = nums[slow]; fast = nums[fast]
    return slow

def is_happy(n):
    f = lambda x: sum(int(d) ** 2 for d in str(x))
    slow, fast = n, f(n)
    while fast != 1 and slow != fast:
        slow, fast = f(slow), f(f(fast))
    return fast == 1

print(find_duplicate([1, 3, 4, 2, 2]), find_duplicate([3, 1, 3, 4, 2]))
print([x for x in range(1, 30) if is_happy(x)])`,run:true}],
rel:{dsa:["ll"],c:["dsa.ll","dsa.two"]}});

MORE({id:"dsa.recursion",
deep:`<p><b>Divide and conquer:</b> split the problem into independent subproblems, solve them recursively, and combine. Examples: merge sort, quicksort, binary search, fast power, closest pair of points, counting inversions, building a tree from traversals.</p>
<p><b>The Master theorem</b> gives the cost of T(n) = a·T(n/b) + f(n). Compare f(n) with n^(log_b a): if f is smaller, T = Θ(n^(log_b a)); equal, T = Θ(n^(log_b a) · log n); larger, T = Θ(f(n)). Merge sort: a = 2, b = 2, f = n → Θ(n log n). Binary search: a = 1, b = 2, f = 1 → Θ(log n).</p>`,
ex:[{t:"Fast power, and counting inversions with merge sort",code:R`def power(x, n):
    if n < 0: return 1 / power(x, -n)
    if n == 0: return 1
    half = power(x, n // 2)
    return half * half * (x if n % 2 else 1)

def count_inversions(a):
    """Pairs i < j with a[i] > a[j], counted while merge sorting: O(n log n)."""
    if len(a) <= 1: return a, 0
    mid = len(a) // 2
    left, x = count_inversions(a[:mid])
    right, y = count_inversions(a[mid:])
    merged, inv, i, j = [], x + y, 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            merged.append(left[i]); i += 1
        else:
            merged.append(right[j]); j += 1
            inv += len(left) - i          # every remaining left item is bigger
    merged += left[i:] + right[j:]
    return merged, inv

print(power(2, 10), power(2, -2), power(3, 13))
print(count_inversions([2, 4, 1, 3, 5])[1])   # 3: (2,1) (4,1) (4,3)`,run:true}],
q:[{q:"Build a binary tree from its preorder and inorder traversals.",a:`<p>The first preorder value is the root. Its position in the inorder list splits it into left and right subtrees, whose sizes tell you how to split the rest of the preorder. Recurse on both sides. Use a dict from value to inorder index for O(1) lookups, giving O(n) overall.</p>`,
 f:[["Why do you need two traversals?","Preorder alone doesn't say where the left subtree ends; inorder provides the split. Preorder + postorder is ambiguous unless the tree is full."]]}],
fx:{1:[["In Java, n can be −2,147,483,648. What goes wrong with 1 / x^(−n) then?","An <code>int</code> only goes up to 2,147,483,647, so −n doesn't fit. It overflows, and without any error you get the same negative number again. A function that then calls itself with −n never gets any further and ends in a stack overflow. So copy n into a <code>long</code> first, and turn the sign there. In Python this can't happen, because its whole numbers grow as needed."]]}});

MORE({id:"dsa.sort",
deep:`<p><b>Non-comparison sorts</b> beat O(n log n) by exploiting the key structure: <b>counting sort</b> O(n + k) for small integer ranges, <b>radix sort</b> O(d·(n + base)) for fixed-width keys, <b>bucket sort</b> O(n) on average for uniformly distributed values. <b>Python's Timsort</b> merges natural runs, so it's O(n) on nearly sorted data and stable. <b>External sorting</b> handles data bigger than memory: sort chunks that fit, write them to disk, then k-way merge with a heap.</p>`,
ex:[{t:"Merge sort, quicksort and counting sort side by side",code:R`import random

def merge_sort(a):
    if len(a) <= 1: return a
    m = len(a) // 2
    l, r = merge_sort(a[:m]), merge_sort(a[m:])
    out, i, j = [], 0, 0
    while i < len(l) and j < len(r):
        if l[i] <= r[j]: out.append(l[i]); i += 1      # <= keeps it stable
        else: out.append(r[j]); j += 1
    return out + l[i:] + r[j:]

def quick_sort(a, lo=0, hi=None):
    if hi is None: hi = len(a) - 1
    if lo >= hi: return a
    p = a[random.randint(lo, hi)]                       # random pivot avoids worst case
    i, j = lo, hi
    while i <= j:                                       # Hoare-style partition
        while a[i] < p: i += 1
        while a[j] > p: j -= 1
        if i <= j: a[i], a[j] = a[j], a[i]; i += 1; j -= 1
    quick_sort(a, lo, j); quick_sort(a, i, hi)
    return a

def counting_sort(a, max_val):
    counts = [0] * (max_val + 1)
    for x in a: counts[x] += 1
    return [v for v, c in enumerate(counts) for _ in range(c)]

data = [5, 2, 9, 1, 5, 6, 0, 3]
print(merge_sort(data), quick_sort(data[:]), counting_sort(data, 9))`,run:true}],
q:[{q:"Sort a huge file of integers that doesn't fit in memory.",a:`<p>External merge sort: read chunks that fit in memory, sort each, write each to a temporary file (a "run"). Then merge all runs with a min-heap holding the current smallest element of each run, streaming the output. With R runs, the merge is O(N log R). If there are too many runs for open files, merge in several passes.</p>`,
 f:[["What if the integers are in a small range, say 0–1,000,000?","Counting: one pass to count occurrences in an array of 1,000,001 counters, then write each value count times. O(N) with tiny memory."]]}],
fx:{2:[["Five items: how many comparisons do you need at least in the worst case?","Seven. Five items can stand in 5! = 120 orders, and each comparison has only two answers. So six comparisons can tell at most 2<sup>6</sup> = 64 orders apart, and seven can tell 128. Seven are really enough, but only if you choose the pairs cleverly: merge sort needs up to eight. For a million items, the same count gives roughly 18.5 million."]]}});

CON({id:"dsa.quickselect",d:"dsa",lv:2,after:"dsa.sort",n:"Quickselect: the k-th smallest in linear time",
eli5:`To find the 10th tallest person, you don't need to line everyone up by height. Pick someone, split the crowd into shorter and taller, and only keep searching the group that must contain the 10th.`,
body:`<p>Quickselect is quicksort that recurses into only one side. Choose a pivot, partition the array so smaller values are left and larger are right, and look at where the pivot lands: if it's at index k, done; if k is smaller, continue on the left part only; otherwise the right part.</p>
<ul><li><b>Average</b> O(n): the work is n + n/2 + n/4 + … ≈ 2n with a random pivot.</li>
<li><b>Worst case</b> O(n²) with consistently bad pivots; a random pivot makes this vanishingly unlikely, unless many values are equal (then split into three groups: smaller, equal, bigger). The median-of-medians pivot guarantees O(n) but is rarely coded in interviews.</li>
<li>It modifies the array in place; copy it first if the caller needs the original.</li></ul>
<p><b>Uses:</b> k-th largest element, top-k (everything on one side of the k-th is the answer, unordered), the median, and k closest points to the origin.</p>`,
keys:["Partition, then recurse into one side only.","Average O(n), worst O(n²); randomise the pivot.","k-th largest = (n − k)-th smallest, 0-indexed.","Top-k unordered falls out for free."],
q:[{q:"Find the k-th largest element. Compare sorting, a heap and quickselect.",a:R`<p>For one question about a list in memory, I take quickselect. For a stream or a very small k, a heap. If the list is short, or if I'm asked for many different k, I sort it.</p>
<ul>
<li><b>Sorting</b> is one line of code in O(n log n). After that, each k is just one look, while quickselect has to start again. With a million numbers, log₂ n is about 20, so sorting pays after 20 questions at the latest.</li>
<li><b>A min-heap of size k</b> takes O(n log k), also in the worst case, and O(k) memory. It reads one number at a time, so a stream or a file too big for memory is fine.</li>
<li><b>Quickselect</b> takes O(n) on average, but O(n²) in the worst case, and it needs the whole list. In place, it takes hardly any extra memory, but changes the order: the k largest then stand side by side, not sorted.</li>
</ul>
<p>So I first ask: does it fit into memory, how big is k, is it always the same k, and do I need the k items in order?</p>`,f:[["Why does the partition need care with many duplicates?","Lomuto partitioning degrades to O(n²) when all values are equal. Three-way partitioning (less, equal, greater) handles duplicates: if k falls in the equal block, you're done."],["How would you find the median of an unsorted array?","Quickselect for index n // 2 (and n // 2 − 1 for even n, averaging the two)."]]},
 {q:"K closest points to the origin.",a:`<p>Quickselect on squared distance to put the k closest points in the first k positions: O(n) average. Alternatively a max-heap of size k on distance: O(n log k). Don't take square roots: comparing squared distances gives the same order.</p>`,
 f:[["The points stay the same, but a thousand people a second ask, each from a different place. What changes?","With a million points, that's a billion distances a second: too many. So I'd put the points into a grid of squares once. For each person, I look in their square and then in the rings around it, until I have k points and nothing further out can be closer. With evenly spread points, about 10 to a square, I look at roughly a hundred of them for the 10 closest, however many there are."]]},
 {q:"What is the expected number of comparisons in quickselect, intuitively?","a":`<p>With a random pivot, about every second partition is a good one: the pivot lands in the middle half of the values, and at least a quarter of the elements drop out. So the sizes shrink geometrically on average: n + 3n/4 + 9n/16 + … which sums to a constant times n. Careful analysis gives about 2n–3.4n comparisons.</p>`,
 f:[["What does median-of-medians do?","It picks a pivot guaranteed to be between the 30th and 70th percentile by taking medians of groups of five, ensuring O(n) worst case."]]}],
ex:[{t:"Quickselect with a three-way partition",code:R`import random

def kth_smallest(a, k):          # k is 0-indexed
    a = a[:]                     # don't destroy the caller's list
    lo, hi = 0, len(a) - 1
    while True:
        p = a[random.randint(lo, hi)]
        lt, i, gt = lo, lo, hi   # three-way partition of a[lo..hi]
        while i <= gt:
            if a[i] < p: a[lt], a[i] = a[i], a[lt]; lt += 1; i += 1
            elif a[i] > p: a[i], a[gt] = a[gt], a[i]; gt -= 1
            else: i += 1
        if k < lt: hi = lt - 1
        elif k > gt: lo = gt + 1
        else: return p           # k lands in the block equal to the pivot

def kth_largest(a, k):
    return kth_smallest(a, len(a) - k)

print(kth_largest([3, 2, 1, 5, 6, 4], 2))            # 5
print(kth_largest([3, 2, 3, 1, 2, 4, 5, 5, 6], 4))   # 4
print(kth_smallest([7] * 10, 3))                     # 7 (duplicates are fine)`,run:true}],
rel:{dsa:["sort","heap"],c:["dsa.sort","dsa.heap"]}});

MORE({id:"dsa.bsearch",
deep:`<p><b>One template to rule them all:</b> search for the first index where a monotonic condition becomes true.</p>
<pre><code class="py">lo, hi = 0, n            # answer in [lo, hi]; hi = n means "none"
while lo &lt; hi:
    mid = (lo + hi) // 2
    if condition(mid): hi = mid
    else: lo = mid + 1
return lo</code></pre>
<p>Lower bound (first ≥ x), upper bound (first &gt; x), first bad version, minimum capacity to ship packages in D days, square root, and peak finding are all this template with a different condition. Ask: "what is the search space, and is the condition monotonic over it?"</p>`,
ex:[{t:"Lower/upper bound, rotated array search and the peak element",code:R`def first_true(lo, hi, cond):
    while lo < hi:
        mid = (lo + hi) // 2
        if cond(mid): hi = mid
        else: lo = mid + 1
    return lo

a = [1, 2, 4, 4, 4, 7]
lower = first_true(0, len(a), lambda i: a[i] >= 4)
upper = first_true(0, len(a), lambda i: a[i] > 4)
print(lower, upper, "count of 4:", upper - lower)

def search_rotated(a, t):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == t: return mid
        if a[lo] <= a[mid]:                       # left half sorted
            if a[lo] <= t < a[mid]: hi = mid - 1
            else: lo = mid + 1
        else:                                     # right half sorted
            if a[mid] < t <= a[hi]: lo = mid + 1
            else: hi = mid - 1
    return -1
print(search_rotated([4, 5, 6, 7, 0, 1, 2], 0), search_rotated([4, 5, 6, 7, 0, 1, 2], 3))

def peak(a):                                      # any i with a[i] > neighbours
    return first_true(0, len(a) - 1, lambda i: a[i] > a[i + 1])
print(peak([1, 2, 3, 1]), peak([1, 2, 1, 3, 5, 6, 4]))

def ship_capacity(weights, days):
    def ok(cap):
        d, load = 1, 0
        for w in weights:
            if load + w > cap: d += 1; load = 0
            load += w
        return d <= days
    return first_true(max(weights), sum(weights), ok)
print(ship_capacity([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5))   # 15`,run:true}],
q:[{q:"Find the minimum in a rotated sorted array.",a:`<p>Binary search comparing mid with the right end: if a[mid] &gt; a[hi], the minimum is to the right of mid (lo = mid + 1); otherwise it's at mid or to its left (hi = mid). Stop when lo == hi. O(log n).</p>`,
 f:[["Why do you compare the middle with the right end, and not with the left one?","Because the left end can't tell two cases apart. In [1, 2, 3] and in [2, 3, 1], the middle is bigger than the left end. But the minimum is on the left in the first list, and on the right in the second. With the right end you can tell: 2 is smaller than 3, so go left. 3 is bigger than 1, so go right."]]},
 {q:"Find the median of two sorted arrays in O(log(min(m, n))).",a:`<p>Binary search on how many elements to take from the smaller array, i, so that j = (m + n + 1) / 2 − i come from the other. The partition is correct when A[i−1] ≤ B[j] and B[j−1] ≤ A[i]. Then the median comes from the max of the left parts and the min of the right parts.</p>`,
 f:[["Why search the smaller array?","It bounds the search range by min(m, n) and keeps j within the other array's bounds."]]}]});
}
