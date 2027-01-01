// Guided lesson: Two pointers (squeeze from both ends → reader/writer → fix one + squeeze → expert)
LESSON({id:"two",intro:`When a list is <b>sorted</b>, or when you must work <b>in place</b>, two fingers on the list beat any notebook. Each step throws away something that can't be the answer.`,
steps:[
{type:"level",n:0,t:"Like you're 5",short:"Like you're 5",sub:"Two friends at the ends of a line."},
{type:"story",html:`<p>Kids stand in a line from <b>shortest to tallest</b>. You need two kids whose heights add up to exactly 10 blocks.</p>
<p>Put one friend at the <b>short end</b> and one at the <b>tall end</b>. Add their heights.</p>
<ul><li><b>Too tall in total?</b> The tall friend steps in one place (to a shorter kid).</li><li><b>Too short?</b> The short friend steps in (to a taller kid).</li><li><b>Exactly 10?</b> Found them!</li></ul>
<p>Each step, one kid is ruled out for good. With 100 kids you need at most 99 steps, not 4,950 comparisons.</p>`},
{type:"problem",html:`<p>Sorted <code>nums = [1, 3, 4, 6, 8, 11]</code>, <code>target = 10</code>. Find two numbers that add up to 10, using <b>no extra memory</b> (so no dictionary this time).</p>`},
{type:"try",t:"The obvious way: every pair",code:R`def pair_slow(nums, target):
    checks = 0
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            checks += 1
            if nums[i] + nums[j] == target:
                return (nums[i], nums[j], "after", checks, "checks")
    return ("none after", checks, "checks")

print(pair_slow([1, 3, 4, 6, 8, 11], 10))
print(pair_slow(list(range(0, 1000, 2)), 3))   # odd target, impossible`,
after:`<p>It ignores the best clue we have: <b>the list is sorted</b>.</p>`},

{type:"level",n:1,t:"Squeeze from both ends",short:"Both ends",sub:"Use the order to rule things out."},
{type:"ask",q:"1 + 11 = 12, which is too big. Can 11 ever be part of the answer? Think about the smallest partner it could possibly have.",
a:`<p>No! 11's smallest possible partner is 1, and even that is too big. Every other partner is bigger. So 11 is <b>ruled out</b>: move R left. The same logic works the other way: if the sum is too small, the left number can't work even with the biggest partner, so move L right.</p>`},
{type:"idea",t:"Every step rules out one number",html:`<p>Two pointers <b>L</b> (start) and <b>R</b> (end):</p><ul><li>sum &lt; target → <code>L += 1</code></li><li>sum &gt; target → <code>R -= 1</code></li><li>equal → done</li></ul><p>Each step removes one candidate forever, so there are at most n steps: <b>O(n) time, O(1) space</b>. This only works because the list is <b>sorted</b>. That's what makes "move right = bigger" true.</p>`},
{type:"viz",t:"Squeezing [1, 3, 4, 6, 8, 11] for 10",frames:[
{arr:[1,3,4,6,8,11],ptr:{L:0,R:5},hi:[0,5],vars:{sum:12},note:"1 + 11 = 12 > 10 → 11 is ruled out. R moves left."},
{arr:[1,3,4,6,8,11],ptr:{L:0,R:4},hi:[0,4],dim:[5],vars:{sum:9},note:"1 + 8 = 9 < 10 → 1 is ruled out. L moves right."},
{arr:[1,3,4,6,8,11],ptr:{L:1,R:4},hi:[1,4],dim:[0,5],vars:{sum:11},note:"3 + 8 = 11 > 10 → R moves left."},
{arr:[1,3,4,6,8,11],ptr:{L:1,R:3},hi:[1,3],dim:[0,4,5],vars:{sum:9},note:"3 + 6 = 9 < 10 → L moves right."},
{arr:[1,3,4,6,8,11],ptr:{L:2,R:3},ok:[2,3],dim:[0,1,4,5],vars:{sum:10},note:"4 + 6 = <b>10</b>. Found in 5 steps, with no extra memory."}]},
{type:"code",t:"Two Sum on a sorted list",code:R`def two_sum_sorted(nums, target):
    L, R = 0, len(nums) - 1
    while L < R:                      # stop when the fingers meet
        s = nums[L] + nums[R]
        if s == target:
            return [L, R]
        if s < target:
            L += 1                    # need bigger
        else:
            R -= 1                    # need smaller
    return []

print(two_sum_sorted([1, 3, 4, 6, 8, 11], 10))   # [2, 3]`,
notes:[`<code>while L &lt; R</code>, not <code>&lt;=</code>: the two numbers must be at different positions.`,`If the input isn't sorted, sorting first costs O(n log n). Then a hash map (O(n)) may be the better choice.`]},
{type:"check",qs:[
{q:"Sorted list, sum too big. Which move?",o:["L += 1","R -= 1","both","restart"],a:1,w:"The right number is the biggest, so it's ruled out."},
{q:"Two pointers on a sorted list use extra space…",o:["O(n)","O(1)","O(n²)","O(log n)"],a:1,w:"Only two indexes."},
{q:"Why does the squeeze need a sorted list?",o:["It doesn't","So that moving right always means a bigger value","To use less code","Python requires it"],a:1,w:"The order makes each move predictable."}]},
{type:"practice",lv:1,t:"Warm-up set",ids:["lt1","t5","t2","t1","t9","lt2"]},

{type:"level",n:2,t:"Same direction: reader and writer",short:"Reader & writer",sub:"Two pointers that both walk forward."},
{type:"ask",q:"Remove duplicates from the sorted list [1, 1, 2, 3, 3] in place, without building a new list. You need to read every number and also put the keepers at the front. What would each of your two fingers do?",
a:`<p>One finger is the <b>reader</b> (r): it looks at every number. The other is the <b>writer</b> (w): it points to the next empty "keeper" spot. When the reader finds a new value, copy it to <code>nums[w]</code> and move w forward. The reader is never behind the writer, so we never overwrite something we still need.</p>`},
{type:"viz",t:"Removing duplicates from [1, 1, 2, 3, 3]",frames:[
{arr:[1,1,2,3,3],ptr:{w:1,r:1},ok:[0],note:"The first number is always kept, so w = 1. The reader starts at 1."},
{arr:[1,1,2,3,3],ptr:{w:1,r:1},ok:[0],hi:[1],note:"nums[r] = 1 is the same as the last keeper (nums[w−1] = 1) → skip it."},
{arr:[1,2,2,3,3],ptr:{w:2,r:2},ok:[0,1],hi:[2],note:"nums[r] = 2 is new → write it at w (index 1), then w = 2."},
{arr:[1,2,3,3,3],ptr:{w:3,r:3},ok:[0,1,2],hi:[3],note:"3 is new → write it at index 2, w = 3."},
{arr:[1,2,3,3,3],ptr:{w:3,r:4},ok:[0,1,2],dim:[3,4],note:"3 again → skip. Done: the first <b>w = 3</b> items, [1, 2, 3], are the answer. Whatever is after them doesn't matter."}]},
{type:"code",t:"Reader and writer",code:R`def remove_duplicates(nums):
    if not nums:
        return 0
    w = 1
    for r in range(1, len(nums)):
        if nums[r] != nums[w - 1]:     # a new value?
            nums[w] = nums[r]          # write it in the next keeper spot
            w += 1
    return w                           # how many keepers

nums = [1, 1, 2, 3, 3]
k = remove_duplicates(nums)
print(k, nums[:k])   # 3 [1, 2, 3]`,
notes:[`The same skeleton solves "move zeroes", "remove element" and "merge two sorted lists" (one reader per list).`,`In place means O(1) extra space. That's usually why the interviewer asks for it.`]},
{type:"check",qs:[
{q:"In reader/writer, which is true?",o:["w is never ahead of r","r is never ahead of w","they always move together","w moves on every step"],a:0,w:"The writer only moves when the reader finds a keeper, so it can't get ahead."},
{q:"Merging two sorted lists of sizes n and m costs…",o:["O(n·m)","O(n + m)","O(log n)","O(n²)"],a:1,w:"Each step moves one pointer forward."}]},
{type:"practice",lv:2,t:"Core set",ids:["t4","t3","t10","lt3","t6","lt4"]},

{type:"level",n:3,t:"Fix one, squeeze the rest",short:"3Sum",sub:"Bigger problems built from the same squeeze."},
{type:"ask",q:"3Sum: find all triples that add to 0. Three loops is O(n³). You already have an O(n) trick for pairs on a sorted list… how could you reuse it?",
a:`<p><b>Sort</b> the list. Then for each position i, fix <code>nums[i]</code> and look for a <b>pair</b> in the rest that sums to <code>−nums[i]</code>, using the squeeze. That's n squeezes of O(n) each: <b>O(n²)</b>. Skip equal neighbours to avoid duplicate triples.</p>`},
{type:"code",t:"3Sum",code:R`def three_sum(nums):
    nums = sorted(nums)
    out = []
    for i in range(len(nums) - 2):
        if i > 0 and nums[i] == nums[i - 1]:
            continue                        # same first number → same triples
        L, R = i + 1, len(nums) - 1
        while L < R:
            s = nums[i] + nums[L] + nums[R]
            if s < 0:
                L += 1
            elif s > 0:
                R -= 1
            else:
                out.append([nums[i], nums[L], nums[R]])
                L += 1
                while L < R and nums[L] == nums[L - 1]:
                    L += 1                  # skip duplicate second numbers
    return out

print(three_sum([-1, 0, 1, 2, -1, -4]))   # [[-1, -1, 2], [-1, 0, 1]]`,
notes:[`Sorting first makes both the squeeze and the duplicate-skipping possible.`,`"Container with most water" uses the squeeze differently: always move the <b>shorter</b> wall, because the shorter wall limits the area.`]},
{type:"practice",lv:2,t:"Squeeze set",ids:["t7","t8","lt5"]},

{type:"level",n:4,t:"Expert",short:"Expert",sub:"Why it's correct, and where else it shows up."},
{type:"expert",t:"Thinking like an expert",html:`<ul>
<li><b>The proof in one sentence.</b> "If <code>nums[L] + nums[R]</code> is too big, then <code>nums[R]</code> plus anything at L or after is also too big, so R can be discarded without missing an answer." Interviewers love hearing this kind of <b>invariant</b>.</li>
<li><b>Pick the tool.</b> Unsorted and you need indexes → hash map, O(n) time and O(n) space. Sorted, or memory is tight → two pointers, O(1) space. If sorting is allowed, the total is O(n log n).</li>
<li><b>Fast and slow pointers.</b> In a linked list, one pointer moves 2 steps while the other moves 1. If there's a cycle they meet (Floyd's algorithm). When the fast one reaches the end, the slow one is at the middle.</li>
<li><b>Partitioning.</b> Three pointers (low / mid / high) sort 0-1-2 in one pass. That's the heart of quicksort's partition step.</li>
<li><b>Bugs to avoid:</b> <code>L &lt;= R</code> when the positions must differ, forgetting to skip duplicates, and moving both pointers when only one should move.</li></ul>`},
{type:"practice",lv:3,t:"Challenge set",ids:["lt7","lt6"]},
{type:"recap"},
{type:"next",html:`<p>Two pointers can also stay close together and walk the same way, with the space between them forming a <b>window</b>. What if you need the best <i>slice</i> of a list: the longest stretch without repeats, or the best run of k days? Recomputing every slice is slow. A window that <b>slides</b> fixes that.</p>`,to:"t-window"}
]});
