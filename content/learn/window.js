// Guided lesson: Sliding window (fixed window → grow/shrink window → counting window → expert)
LESSON({id:"window",intro:`Many problems ask about the best <b>slice</b> of a list or string: best 3 days, longest stretch without repeats, smallest slice that covers everything. The trick is to <b>slide</b> a window and update it instead of starting over.`,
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
{type:"practice",lv:1,t:"Warm-up set",ids:["lsw1","sw1","lsw2","r3","r1","lsw3"]},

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
{type:"practice",lv:2,t:"Core set",ids:["r4","lsw5","sw2","sw6","lsw4"]},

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
{type:"practice",lv:2,t:"Counting-window set",ids:["sw4","sw5","sw3"]},

{type:"level",n:4,t:"Expert",short:"Expert",sub:"When windows work, when they don't, and the harder tricks."},
{type:"expert",t:"Expert notes",html:`<ul>
<li><b>When a window works:</b> the rule must be <b>monotonic</b>. If a window is invalid, every bigger window containing it is also invalid (or valid, for "at least" rules). Positive sums, "at most k distinct" and "no repeats" all qualify. Sums with negative numbers don't → use <b>prefix sums + a dict</b> (Arrays & hashing).</li>
<li><b>Kadane's algorithm</b> (maximum subarray) is a window that <b>restarts</b> whenever the running sum goes negative: <code>cur = max(x, cur + x)</code>.</li>
<li><b>Window max/min</b> needs a <b>monotonic deque</b>: indexes in decreasing value order, O(n) total. This idea comes back in Stacks (next topic).</li>
<li><b>"Exactly k"</b> is often <code>atMost(k) − atMost(k − 1)</code>, because "at most" windows are easy.</li>
<li><b>Say it:</b> "Brute force checks every slice, O(n²). The rule is monotonic, so I'll slide a window: grow the right edge, shrink the left while it's invalid. Each element enters and leaves once: O(n) time, O(k) space for the counts."</li></ul>`},
{type:"practice",lv:3,t:"Challenge set",ids:["r2","lsw6","lsw7"]},
{type:"recap"},
{type:"next",html:`<p>The window-maximum trick kept a pile of candidates and threw away the ones that could never win. That "pile where you only touch the top" is a <b>stack</b>, and it solves a whole family of "most recent unmatched thing" problems: brackets, undo, the next warmer day…</p>`,to:"t-stack"}
]});
