// Guided lesson: Sliding window (fixed window → grow/shrink window → counting window → expert)
{
P({id:"lsw1",tp:"window",t:"Best k-day total (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Return the largest sum of any <code>k</code> neighbouring numbers. Slide the window instead of re-adding.`,
sig:"max_window_sum(nums, k)",T:[["max_window_sum([2, 1, 5, 1, 3, 2], 3)","9"],["max_window_sum([5], 1)","5"],["max_window_sum([1, 2, 3], 3)","6"],["max_window_sum([-1, -2, -3, -4], 2)","-3"]],
st:R`def max_window_sum(nums, k):
    total = sum(nums[:k])          # the first window
    best = total
    for R in range(k, len(nums)):
        total += nums[R] - nums[R - ___]   # one in, one out
        best = max(best, ___)
    return best`,
h:[`The number leaving is exactly k places behind the one entering.`],
sol:R`def max_window_sum(nums, k):
    total = sum(nums[:k])
    best = total
    for R in range(k, len(nums)):
        total += nums[R] - nums[R - k]
        best = max(best, total)
    return best`,why:`Each slide is O(1), so the whole thing is O(n) instead of O(n·k).`});
P({id:"lsw2",tp:"window",t:"Fix the moving averages",d:"E",pr:2,kind:"bug",
p:`Return the average of every window of size <code>k</code>, from left to right. The last window is always missing. Fix it.`,
sig:"window_averages(nums, k)",T:[["window_averages([1, 3, 2, 6, -1, 4, 1, 8, 2], 5)","[2.2, 2.8, 2.4, 3.6, 2.8]"],["window_averages([4, 4], 1)","[4.0, 4.0]"],["window_averages([1, 2, 3], 3)","[2.0]"]],
st:R`def window_averages(nums, k):
    out = []
    total = sum(nums[:k])
    out.append(total / k)
    for R in range(k, len(nums) - 1):
        total += nums[R] - nums[R - k]
        out.append(total / k)
    return out`,
h:[`range(a, b) stops <b>before</b> b. Which index should R reach last?`],
sol:R`def window_averages(nums, k):
    out = []
    total = sum(nums[:k])
    out.append(total / k)
    for R in range(k, len(nums)):
        total += nums[R] - nums[R - k]
        out.append(total / k)
    return out`,why:`A classic off-by-one: the window's right edge must reach len(nums) − 1, so the range ends at len(nums).`});
P({id:"lsw3",tp:"window",t:"Predict: best pair of neighbours",d:"E",pr:2,kind:"trace",
p:`What does this print?<pre>nums = [3, -1, 4, -2, 5]
k = 2
best = max(sum(nums[i:i + k]) for i in range(len(nums) - k + 1))
print(best)</pre>`,
sig:"answer()",T:[["answer()","3"]],
st:R`def answer():
    # list every window of 2 and its sum
    return ___`,
h:[`Windows: [3, −1], [−1, 4], [4, −2], [−2, 5].`],
sol:R`def answer():
    return 3`,why:`Sums 2, 3, 2, 3 → the best is 3. range(len − k + 1) is the number of windows.`});
P({id:"lsw4",tp:"window",t:"Longest slice with at most two kinds of letter",d:"M",pr:2,lc:"longest-substring-with-at-most-two-distinct-characters",
p:`Return the length of the longest substring that uses at most 2 different characters.`,
sig:"longest_two_distinct(s)",T:[["longest_two_distinct('eceba')","3"],["longest_two_distinct('ccaabbb')","5"],["longest_two_distinct('')","0"],["longest_two_distinct('a')","1"],["longest_two_distinct('abcabc')","2"]],
h:[`Keep counts of the letters in the window. While there are more than 2 kinds, shrink from the left (and delete a letter when its count hits 0).`],
sol:R`def longest_two_distinct(s):
    counts = {}
    L = best = 0
    for R, ch in enumerate(s):
        counts[ch] = counts.get(ch, 0) + 1
        while len(counts) > 2:
            counts[s[L]] -= 1
            if counts[s[L]] == 0:
                del counts[s[L]]
            L += 1
        best = max(best, R - L + 1)
    return best`,why:`A grow/shrink window with a count dict. Each letter enters and leaves once: O(n).`});
P({id:"lsw5",tp:"window",t:"Longest slice under a limit (fill the blanks)",d:"E",pr:2,kind:"fill",
p:`All numbers are ≥ 0. Return the length of the longest slice whose sum is at most <code>limit</code>.`,
sig:"longest_at_most(nums, limit)",T:[["longest_at_most([1, 2, 1, 0, 1, 1, 0], 4)","5"],["longest_at_most([3, 1, 2, 1], 3)","2"],["longest_at_most([5, 6], 4)","0"],["longest_at_most([], 3)","0"],["longest_at_most([1, 1, 1, 1], 10)","4"]],
st:R`def longest_at_most(nums, limit):
    L = total = best = 0
    for R in range(len(nums)):
        total += nums[R]              # grow on the right
        while total > limit:          # too much? shrink from the left
            total -= nums[___]
            L += 1
        best = max(best, R - L + ___)
    return best`,
h:[`The number leaving is the one at the left edge.`,`A window from L to R (both included) holds R − L + 1 numbers.`],
sol:R`def longest_at_most(nums, limit):
    L = total = best = 0
    for R in range(len(nums)):
        total += nums[R]
        while total > limit:
            total -= nums[L]
            L += 1
        best = max(best, R - L + 1)
    return best`,why:`Grow right, shrink left while invalid, record when valid. O(n).`});
P({id:"lsw6",tp:"window",t:"Sliding window maximum",d:"H",pr:3,lc:"sliding-window-maximum",
p:`Return the largest number in each window of size <code>k</code> as the window slides from left to right.`,
sig:"max_sliding_window(nums, k)",T:[["max_sliding_window([1, 3, -1, -3, 5, 3, 6, 7], 3)","[3, 3, 5, 5, 6, 7]"],["max_sliding_window([1], 1)","[1]"],["max_sliding_window([9, 8, 7, 6], 2)","[9, 8, 7]"],["max_sliding_window([1, 2, 3, 4], 4)","[4]"]],
h:[`Keep a deque of <b>indexes</b> whose values are decreasing. The front is always the max.`,`Before adding i, pop smaller values from the back (they can never be a max again). Pop the front if it has left the window.`],
sol:R`from collections import deque

def max_sliding_window(nums, k):
    dq, out = deque(), []
    for i, x in enumerate(nums):
        while dq and nums[dq[-1]] <= x:
            dq.pop()
        dq.append(i)
        if dq[0] <= i - k:
            dq.popleft()
        if i >= k - 1:
            out.append(nums[dq[0]])
    return out`,why:`A monotonic deque: each index is pushed and popped at most once, so O(n) instead of O(n·k).`});
P({id:"lsw7",tp:"window",t:"Minimum window substring",d:"H",pr:3,lc:"minimum-window-substring",
p:`Return the shortest substring of <code>s</code> that contains every character of <code>t</code> (repeats included). Return <code>""</code> if there's none.`,
sig:"min_window(s, t)",T:[["min_window('ADOBECODEBANC', 'ABC')","'BANC'"],["min_window('a', 'a')","'a'"],["min_window('a', 'aa')","''"],["min_window('ab', 'b')","'b'"]],
h:[`Count what you need. Track how many characters are still "missing".`,`Grow until nothing is missing, then shrink from the left as long as it stays complete, recording the best.`],
sol:R`from collections import Counter

def min_window(s, t):
    need = Counter(t)
    missing = len(t)
    L = 0
    best = (float("inf"), 0, 0)
    for R, ch in enumerate(s):
        if need[ch] > 0:
            missing -= 1
        need[ch] -= 1
        while missing == 0:
            if R - L + 1 < best[0]:
                best = (R - L + 1, L, R + 1)
            need[s[L]] += 1
            if need[s[L]] > 0:
                missing += 1
            L += 1
    return s[best[1]:best[2]] if best[0] != float("inf") else ""`,why:`The hardest standard window: grow to valid, shrink while valid. Still O(n + m).`});

LESSON({id:"window",hrs:3,intro:`Many problems ask about the best <b>slice</b> of a list or string: best 3 days, longest stretch without repeats, smallest slice that covers everything. The trick is to <b>slide</b> a window and update it instead of starting over.`,
steps:[
{type:"level",n:0,t:"Like you're 5",short:"Like you're 5",sub:"A picture frame sliding along a row of photos."},
{type:"story",html:`<p>You have a long row of photos on the floor and a picture frame that shows exactly <b>3 photos</b>. You want the frame position with the most smiling faces.</p>
<p>The slow way: at every position, count all the faces inside the frame from scratch.</p>
<p>The clever way: when you slide the frame one step right, <b>one photo leaves</b> on the left and <b>one photo enters</b> on the right. The other two didn't change! So: <i>faces = faces − leaving + entering</i>. One quick update per step.</p>`},
{type:"problem",html:`<p>Daily sales: <code>[2, 1, 5, 1, 3, 2]</code>. What is the best total over <b>3 days in a row</b>? (Answer: 5 + 1 + 3 = 9.)</p>`},
{type:"try",t:"The obvious way: re-add every window",code:R`def best_k_slow(nums, k):
    additions = 0
    best = float("-inf")
    for i in range(len(nums) - k + 1):
        total = 0
        for x in nums[i:i + k]:      # re-add k numbers every time
            total += x
            additions += 1
        best = max(best, total)
    print("additions:", additions)
    return best

print(best_k_slow([2, 1, 5, 1, 3, 2], 3))
print(best_k_slow(list(range(3000)), 500))   # 2,501 windows × 500 = 1.25 million additions`,
after:`<p>That's <b>O(n·k)</b>. Most of those additions repeat work we already did.</p>`},

{type:"level",n:1,t:"A fixed-size window",short:"Fixed window",sub:"One in, one out."},
{type:"ask",q:"The window [2, 1, 5] sums to 8. When it slides to [1, 5, 1], which numbers actually changed?",
a:`<p>Only two: the <b>2 left</b> and a <b>1 arrived</b>. So the new total is 8 − 2 + 1 = 7. Every slide costs O(1), and the whole scan costs <b>O(n)</b> whatever k is.</p>`},
{type:"viz",t:"Sliding a window of 3",frames:[
{arr:[2,1,5,1,3,2],win:[0,2],vars:{total:8,best:8},note:"First window: add the first 3 normally. total = 8."},
{arr:[2,1,5,1,3,2],win:[1,3],hi:[3],dim:[0],vars:{total:7,best:8},note:"Slide: 2 leaves, 1 enters → 8 − 2 + 1 = 7."},
{arr:[2,1,5,1,3,2],win:[2,4],hi:[4],dim:[0,1],vars:{total:9,best:9},note:"1 leaves, 3 enters → 7 − 1 + 3 = 9. New best!"},
{arr:[2,1,5,1,3,2],win:[3,5],hi:[5],dim:[0,1,2],vars:{total:6,best:9},note:"5 leaves, 2 enters → 6. The best stays <b>9</b>. 3 slides, each O(1)."}]},
{type:"code",t:"Fixed window",code:R`def max_window_sum(nums, k):
    total = sum(nums[:k])
    best = total
    for R in range(k, len(nums)):
        total += nums[R] - nums[R - k]     # enter right, leave left
        best = max(best, total)
    return best

print(max_window_sum([2, 1, 5, 1, 3, 2], 3))   # 9`,
notes:[`The leaving index is always <code>R - k</code>.`,`"Best time to buy and sell" is a cousin: keep the cheapest price so far (a running note) and ask "what if I sold today?"`]},
{type:"check",qs:[
{q:"Window sum is 10. 4 leaves, 7 enters. New sum?",o:["10","13","7","21"],a:1,w:"10 − 4 + 7 = 13."},
{q:"How many windows of size k are in a list of n?",o:["n","n − k","n − k + 1","k"],a:2,w:"The window can start at 0 … n − k."},
{q:"Sliding a fixed window over n numbers costs…",o:["O(n·k)","O(n)","O(k)","O(n²)"],a:1,w:"O(1) per slide."}]},
{type:"practice",lv:1,t:"🟢 Warm-up set",ids:["lsw1","sw1","lsw2","r3","r1","lsw3"]},

{type:"level",n:2,t:"A window that grows and shrinks",short:"Grow & shrink",sub:"When the size isn't fixed."},
{type:"ask",q:"Longest stretch of “pwwkew” with no repeated letter. The window size isn't given. When should the window grow, and when should it shrink?",
a:`<p><b>Always try to grow</b> on the right (take the next letter). If that breaks the rule (a repeat appears), <b>shrink from the left</b> until the rule holds again. After each step the window is valid, so record its length. Both edges only move forward, so it's still O(n).</p>`},
{type:"viz",t:"Longest run without repeats in “pwwkew”",mapName:"letters in window",frames:[
{arr:["p","w","w","k","e","w"],win:[0,0],ptr:{L:0,R:0},map:[["p","✓"]],vars:{best:1},note:"Take 'p'. Valid. best = 1."},
{arr:["p","w","w","k","e","w"],win:[0,1],ptr:{L:0,R:1},map:[["p","✓"],["w","✓"]],vars:{best:2},note:"Take 'w'. Valid. best = 2."},
{arr:["p","w","w","k","e","w"],win:[0,2],ptr:{L:0,R:2},bad:[1,2],map:[["p","✓"],["w","✓"]],vars:{best:2},note:"Take the second 'w': <b>repeat!</b> We must shrink from the left."},
{arr:["p","w","w","k","e","w"],win:[2,2],ptr:{L:2,R:2},dim:[0,1],map:[["w","✓"]],vars:{best:2},note:"Drop 'p', then the first 'w'. Now L = 2 and the window is just 'w'. Valid again."},
{arr:["p","w","w","k","e","w"],win:[2,4],ptr:{L:2,R:4},dim:[0,1],map:[["w","✓"],["k","✓"],["e","✓"]],vars:{best:3},note:"Take 'k', then 'e': 'wke'. best = 3."},
{arr:["p","w","w","k","e","w"],win:[3,5],ptr:{L:3,R:5},dim:[0,1,2],map:[["k","✓"],["e","✓"],["w","✓"]],vars:{best:3},note:"Take 'w': repeat → drop the old 'w'. 'kew' has length 3. Final answer: <b>3</b>."}]},
{type:"code",t:"The grow/shrink template",code:R`def longest_unique(s):
    in_window = set()
    L = best = 0
    for R, ch in enumerate(s):
        while ch in in_window:         # shrink until it's valid to add ch
            in_window.remove(s[L])
            L += 1
        in_window.add(ch)              # grow
        best = max(best, R - L + 1)    # record a valid window
    return best

print(longest_unique("pwwkew"))   # 3`,
notes:[`The template: <b>for R</b> (grow) → <b>while invalid</b> (shrink L) → <b>record</b>.`,`For "shortest slice with sum ≥ target", flip it: <b>while valid</b>, record and then shrink.`,`It looks like two loops, but L only ever moves forward. Each item enters once and leaves once: O(n).`]},
{type:"check",qs:[
{q:"Window from L = 2 to R = 6 (both included) has length…",o:["4","5","6","7"],a:1,w:"R − L + 1."},
{q:"Why is grow/shrink O(n) even with a while inside the for?",o:["Python is fast","L never moves backwards, so each item is removed at most once","The while runs once","It isn't"],a:1,w:"The total work across all iterations is at most 2n moves."},
{q:"Sliding windows on sums need the numbers to be…",o:["sorted","non-negative (so growing never lowers the sum)","unique","small"],a:1,w:"With negatives, shrinking might increase the sum. Use prefix sums + a dict instead."}]},
{type:"practice",lv:2,t:"🟡 Core set",ids:["r4","lsw5","sw2","sw6","lsw4"]},

{type:"level",n:3,t:"Windows that count",short:"Counting window",sub:"Anagrams and character counts inside the window."},
{type:"ask",q:"Find every place where an anagram of “abc” starts inside “cbaebabacd”. Every window has size 3, but comparing letter counts from scratch each time repeats work. What can you update instead?",
a:`<p>Keep a <b>count of the letters in the window</b>. Sliding adds one letter and removes one, so it's two count updates. Then compare the window counts with the target counts (at most 26 letters: O(1)). That's arrays & hashing + sliding window together.</p>`},
{type:"code",t:"Find all anagrams",code:R`from collections import Counter

def find_anagrams(s, p):
    k, need = len(p), Counter(p)
    window = Counter(s[:k])
    out = [0] if window == need else []
    for R in range(k, len(s)):
        window[s[R]] += 1                  # enter
        window[s[R - k]] -= 1              # leave
        if window[s[R - k]] == 0:
            del window[s[R - k]]           # keep it clean so == works
        if window == need:
            out.append(R - k + 1)
    return out

print(find_anagrams("cbaebabacd", "abc"))   # [0, 6]`,
notes:[`Delete zero counts so that two Counters compare equal.`,`"Longest repeating character replacement": a window is valid if <code>length − most_common_count ≤ k</code>.`]},
{type:"practice",lv:2,t:"🟡 Counting-window set",ids:["sw4","sw5","sw3"]},

{type:"level",n:4,t:"Expert",short:"Expert",sub:"When windows work, when they don't, and the harder tricks."},
{type:"expert",t:"Expert notes",html:`<ul>
<li><b>When a window works:</b> the rule must be <b>monotonic</b>. If a window is invalid, every bigger window containing it is also invalid (or valid, for "at least" rules). Positive sums, "at most k distinct" and "no repeats" all qualify. Sums with negative numbers don't → use <b>prefix sums + a dict</b> (Arrays & hashing).</li>
<li><b>Kadane's algorithm</b> (maximum subarray) is a window that <b>restarts</b> whenever the running sum goes negative: <code>cur = max(x, cur + x)</code>.</li>
<li><b>Window max/min</b> needs a <b>monotonic deque</b>: indexes in decreasing value order, O(n) total. This idea comes back in Stacks (next topic).</li>
<li><b>"Exactly k"</b> is often <code>atMost(k) − atMost(k − 1)</code>, because "at most" windows are easy.</li>
<li><b>Say it:</b> "Brute force checks every slice, O(n²). The rule is monotonic, so I'll slide a window: grow the right edge, shrink the left while it's invalid. Each element enters and leaves once: O(n) time, O(k) space for the counts."</li></ul>`},
{type:"practice",lv:3,t:"🔴 Challenge set",ids:["r2","lsw6","lsw7"]},
{type:"recap"},
{type:"next",html:`<p>The window-maximum trick kept a pile of candidates and threw away the ones that could never win. That "pile where you only touch the top" is a <b>stack</b>, and it solves a whole family of "most recent unmatched thing" problems: brackets, undo, the next warmer day…</p>`,to:"t-stack"}
]});
}
