// DSA lessons, part 2 (tries → knapsack), made easier to learn: objectives (obj), the idea in plain
// words (lead), the simplest case traced step by step (ex0), common mistakes (pit), check-yourself
// questions (chk), and extra interview questions (q).
{
const tr = (head, rows) => `<table class="trace"><tr>${head.map(h => `<th>${h}</th>`).join("")}</tr>${rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join("")}</tr>`).join("")}</table>`;

MORE({id:"dsa.trie",
obj:["Store words in a trie (a tree of characters) and look up words and prefixes in O(length)","Mark where words end with a flag","Use a trie for autocomplete and prefix counting"],
lead:`<p>A trie is how a phone's contact search works: type "an" and it shows Ana, Andy and Anika. Words share their beginnings, so store each word as a path of characters from the root; "ana" and "andy" share the nodes for "a" and "n".</p>
<p>Each node is a dict of children plus an <b>end-of-word</b> flag (without it, you couldn't tell that "an" is a word but "and" isn't). Insert and lookup cost O(length of the word), whatever the number of words.</p>`,
ex0:[{t:"Inserting words, traced",h:`<p>Insert "car", then "cat", then "do":</p>${tr(["Word","New nodes created","Shared with"],[["car","c, a, r (end)","-"],["cat","t (end)","c → a"],["do","d, o (end)","-"]])}<p>Prefix "ca" exists; word "ca" doesn't (no end flag on a).</p>`,code:R`def insert(root, word):
    node = root
    for ch in word:
        node = node.setdefault(ch, {})
    node["$"] = True                   # end of a word

def has_prefix(root, p):
    node = root
    for ch in p:
        if ch not in node:
            return False
        node = node[ch]
    return True

root = {}
for w in ["car", "cat", "do"]:
    insert(root, w)
print(has_prefix(root, "ca"), has_prefix(root, "cu"), "$" in root["c"]["a"])`,run:true}],
pit:["Forgetting the end-of-word flag, so every prefix looks like a word.","Using a trie when a set of words would do (only whole-word lookups).","Memory: a trie of many long, unshared words can be big."],
chk:[{k:"pick",q:"Words: \"tea\", \"ten\". How many nodes below the root?",o:["4","5","6"],a:0,why:"t → e shared, then a and n: t, e, a, n = 4 nodes."},
{k:"pick",q:"What does the end-of-word flag tell you?",o:["The node has no children","A whole word ends at this node","The word is long"],a:1,why:"\"car\" and \"cart\" share nodes; the flag marks where a stored word stops."}],
q:[{q:"How would you return the top 3 autocomplete suggestions for a prefix?",a:`<p>Walk the trie to the prefix's node, then DFS below it in alphabetical order, collecting words until you have 3. To rank by popularity instead, store each word's count at its end node and keep a small heap, or cache the top 3 suggestions in every node (fast to read, more work on insert).</p>`}]});

MORE({id:"dsa.back",
obj:["Write backtracking as choose → explore → un-choose","Prune branches that can't lead to an answer","Avoid duplicate results by sorting and skipping equal choices"],
lead:`<p>Backtracking is solving a maze by trying a path, and stepping back as soon as it's a dead end. For "all subsets", "all permutations" or "place 8 queens", you build an answer one choice at a time; when you've made all choices, record it; then <b>undo</b> the last choice and try the next one.</p>
<p>The template is always the same three lines in a loop: <code>path.append(x)</code>, recurse, <code>path.pop()</code>. Speed comes from <b>pruning</b>: stop early when the partial answer already can't work.</p>`,
ex0:[{t:"All subsets of [1, 2, 3], traced",h:`<p>At each item, choose "skip" or "take":</p>${tr(["Depth","Choice","path"],[["0","take 1","[1]"],["1","take 2","[1, 2]"],["2","take 3 → record","[1, 2, 3]"],["2","undo 3, skip 3 → record","[1, 2]"],["1","undo 2, skip 2 …","[1] …"]])}<p>8 subsets in total (2³).</p>`,code:R`def subsets(nums):
    out, path = [], []
    def go(i):
        if i == len(nums):
            out.append(path[:])      # copy!
            return
        path.append(nums[i]); go(i + 1); path.pop()   # take it
        go(i + 1)                                      # skip it
    go(0)
    return out

print(subsets([1, 2, 3]))`,run:true}],
pit:["Appending <code>path</code> itself instead of a copy, so every result ends up empty.","Forgetting to undo the choice (<code>pop</code>).","Generating duplicates when the input has repeated values: sort, then skip equal siblings."],
chk:[{k:"val",q:"How many permutations does [1, 2, 3, 4] have?",a:"24",why:"4! = 4 × 3 × 2 × 1."},
{k:"out",q:`What does this print?<pre><code>out, path = [], []
for x in [1, 2]:
    path.append(x)
    out.append(path)
print(out)</code></pre>`,a:"[[1, 2], [1, 2]]",why:"Both entries are the same list object, which ends as [1, 2]. That's why you append path[:]."}]});

MORE({id:"dsa.greedy",
obj:["Recognise when taking the locally best choice is globally best","Sort first, then make one greedy pass","Check a greedy idea against a counterexample before trusting it"],
lead:`<p>Greedy means "take the best-looking option now and never look back". It's fast and simple, and it's right surprisingly often: to fit the most meetings in a room, always pick the meeting that <b>ends first</b>; to make change with normal coins, take the biggest coin that fits.</p>
<p>It's also wrong surprisingly often (coins 1, 3, 4 making 6: greedy takes 4+1+1, but 3+3 is better). In an interview, state the greedy rule, then try to break it with a small example. If you can't, give a one-line reason it works.</p>`,
ex0:[{t:"Most meetings in one room: earliest end first",h:`<p>Meetings (start, end): (1,4) (3,5) (0,6) (5,7) (8,9) (5,9). Sorted by end:</p>${tr(["Meeting","Starts after last end?","Taken"],[["(1,4)","yes (last end −∞)","✓ end 4"],["(3,5)","3 < 4","✗"],["(0,6)","0 < 4","✗"],["(5,7)","5 ≥ 4","✓ end 7"],["(8,9)","8 ≥ 7","✓ end 9"],["(5,9)","5 < 9","✗"]])}<p>3 meetings.</p>`,code:R`def max_meetings(ms):
    count, last_end = 0, float("-inf")
    for s, e in sorted(ms, key=lambda m: m[1]):
        if s >= last_end:
            count += 1
            last_end = e
    return count

print(max_meetings([(1, 4), (3, 5), (0, 6), (5, 7), (8, 9), (5, 9)]))   # 3`,run:true}],
pit:["Sorting by start time for the meetings problem (a long early meeting blocks everything).","Trusting greedy without trying a counterexample.","Using greedy for problems that need DP (coin change with arbitrary coins)."],
chk:[{k:"pick",q:"Coins {1, 3, 4}, amount 6. Does greedy (largest first) give the fewest coins?",o:["Yes","No"],a:1,why:"Greedy gives 4+1+1 (3 coins); 3+3 uses 2."},
{k:"val",q:"Meetings (1,2), (2,3), (1,3). Most that fit in one room?",a:"2",why:"(1,2) then (2,3); touching is fine."}],
q:[{q:"How do you convince an interviewer that a greedy choice is correct?",a:`<p>Use an exchange argument: take any optimal solution that differs from the greedy one at the first choice, and show you can swap in the greedy choice without making it worse. For interval scheduling, replacing the first meeting with the one that ends earliest leaves at least as much room for the rest.</p>`}]});

MORE({id:"dsa.intervals",
obj:["Sort intervals by start and merge overlaps in one pass","Decide whether touching intervals overlap for the problem at hand","Count simultaneous intervals with a sweep or a heap"],
lead:`<p>Intervals are calendar entries. Almost every interval problem starts with <b>sort by start time</b>. Then you walk through once, comparing each interval with the last one you kept: if it starts before the last one ends, they overlap.</p>
<p>For "how many at once?" questions, split each interval into a +1 at its start and a −1 at its end, sort these events, and keep a running total: the maximum is the answer.</p>`,
ex0:[{t:"Merging intervals, traced",h:`<p>(1,3) (2,6) (8,10) (9,12), already sorted by start:</p>${tr(["Next","Last kept","Overlap?","Result"],[["(1,3)","-","-","[(1,3)]"],["(2,6)","(1,3)","2 ≤ 3 yes","[(1,6)]"],["(8,10)","(1,6)","8 > 6 no","[(1,6), (8,10)]"],["(9,12)","(8,10)","yes","[(1,6), (8,12)]"]])}`,code:R`def merge(iv):
    out = []
    for s, e in sorted(iv):
        if out and s <= out[-1][1]:
            out[-1][1] = max(out[-1][1], e)
        else:
            out.append([s, e])
    return out

print(merge([(8, 10), (1, 3), (9, 12), (2, 6)]))`,run:true}],
pit:["Forgetting <code>max</code> when extending: (1,10) then (2,3) must stay (1,10).","Not sorting first.","Not asking whether (1,2) and (2,3) overlap."],
chk:[{k:"out",q:"Merge (1,4) (2,3) (5,6). Result as a list of lists?",a:"[[1, 4], [5, 6]]",why:"(2,3) sits inside (1,4); (5,6) starts after 4."},
{k:"val",q:"Meetings (0,30) (5,10) (15,20). Rooms needed?",a:"2",why:"(0,30) overlaps both others, but those two don't overlap each other."}],
q:[{q:"How would you find free time common to several people's calendars?",a:`<p>Put everyone's busy intervals into one list, sort by start, and merge overlaps. The gaps between consecutive merged intervals (within working hours) are the shared free slots. O(n log n) for n meetings in total. With each calendar already sorted, a heap-based k-way merge avoids the full sort.</p>`}]});

MORE({id:"dsa.dp",
obj:["Spot DP problems: counting ways, best value, overlapping sub-problems","Define the state in one sentence, then the recurrence and the base cases","Go from memoised recursion to a bottom-up table, and shrink it when possible"],
lead:`<p>Dynamic programming is <b>remembering answers to smaller questions</b> so you never solve the same thing twice. Climbing 10 stairs 1 or 2 at a time: the ways to reach step 10 are the ways to reach step 9 plus the ways to reach step 8. Naive recursion recomputes step 5 dozens of times; DP computes it once.</p>
<p>The recipe: (1) state: "dp[i] = the best answer for the first i items"; (2) recurrence: how dp[i] comes from smaller states; (3) base cases; (4) the order to fill the table. Say these out loud before coding.</p>`,
ex0:[{t:"House robber, traced",h:`<p>Houses [2, 7, 9, 3, 1]; you can't rob neighbours. best[i] = max(skip: best[i−1], rob: best[i−2] + house[i]).</p>${tr(["i","house","skip","rob","best"],[["0","2","0","2","2"],["1","7","2","7","7"],["2","9","7","2+9=11","11"],["3","3","11","7+3=10","11"],["4","1","11","11+1=12","12"]])}`,code:R`def rob(houses):
    prev2, prev1 = 0, 0          # best up to i-2 and i-1
    for h in houses:
        prev2, prev1 = prev1, max(prev1, prev2 + h)
    return prev1

print(rob([2, 7, 9, 3, 1]), rob([1, 2, 3, 1]), rob([]))`,run:true}],
pit:["Starting to code before you can state what dp[i] means.","Wrong base cases (an empty input, the first item).","Filling the table in an order where dp[i] needs values not yet computed."],
chk:[{k:"val",q:"Ways to climb 6 stairs taking 1 or 2 steps?",a:"13",why:"1, 2, 3, 5, 8, 13: each is the sum of the previous two."},
{k:"val",q:"House robber on [5, 1, 1, 5]?",a:"10",why:"Rob the first and last houses: 5 + 5."}]});

MORE({id:"dsa.dp2",
obj:["Use a 2-D table when the state needs two indexes (two strings, a grid, items × capacity)","Fill the table row by row and read the answer from the right cell","Reduce a 2-D table to one row when each row only needs the previous one"],
lead:`<p>When the question involves two things at once (two strings, a grid's row and column, items and remaining capacity), the state needs two indexes: <code>dp[i][j]</code>. For the longest common subsequence of two words, dp[i][j] is the answer for the first i letters of one and the first j letters of the other.</p>
<p>Draw the table on paper with one word across the top and one down the side; fill it in for a tiny example. The recurrence usually becomes obvious from looking at neighbouring cells.</p>`,
ex0:[{t:"Longest common subsequence of \"ace\" and \"abcde\"",h:`<p>If the letters match: diagonal + 1. Otherwise: max(up, left). Final row:</p>${tr(["","a","b","c","d","e"],[["a","1","1","1","1","1"],["c","1","1","2","2","2"],["e","1","1","2","2","3"]])}<p>Answer: 3 ("ace").</p>`,code:R`def lcs(a, b):
    dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[-1][-1]

print(lcs("ace", "abcde"), lcs("abc", "def"))`,run:true}],
pit:["<code>[[0] * m] * n</code> shares one row between all rows.","Off-by-one between string indexes and table indexes (table has an extra row and column).","Iterating capacity upwards in 0/1 knapsack with a 1-D array (that allows reusing an item)."],
chk:[{k:"val",q:"LCS length of \"abc\" and \"acb\"?",a:"2",why:"\"ab\" or \"ac\" are both common subsequences of length 2."},
{k:"pick",q:"Edit distance between two words: what does dp[i][j] mean?",o:["Edits to turn the first i letters of A into the first j letters of B","The letter at i, j","The number of equal letters"],a:0,why:"Each cell is the answer for the two prefixes."}],
q:[{q:"How do you reduce the memory of a 2-D DP from O(n·m) to O(m)?",a:`<p>If row i only uses row i−1, keep just two rows (previous and current), or one row updated in place in the right direction. For LCS you also need the old diagonal value, so save it in a variable before overwriting. You lose the full table, so reconstructing the actual answer (not just its length) needs extra work.</p>`}]});

MORE({id:"dsa.bits",
obj:["Use AND, OR, XOR and shifts to test, set and clear bits","Use XOR tricks: x ^ x = 0 cancels pairs","Use x & (x − 1) to drop the lowest set bit"],
lead:`<p>A number is a row of light switches (bits). Bit operations flip and test many switches at once, in one CPU step. <code>x &amp; 1</code> asks "is the last switch on?" (odd?); <code>x &gt;&gt; 1</code> shifts everything right (divide by 2); <code>1 &lt;&lt; k</code> is a number with only switch k on.</p>
<p>Two tricks solve many puzzles: <b>XOR cancels pairs</b> (a ^ a = 0, so XOR-ing a list where everything appears twice except one number leaves that number), and <b>x &amp; (x − 1)</b> turns off the lowest switch that's on.</p>`,
ex0:[{t:"Counting 1 bits with x & (x − 1)",h:`<p>x = 12 (binary 1100):</p>${tr(["x (binary)","x − 1","x & (x − 1)","count"],[["1100","1011","1000","1"],["1000","0111","0000","2"]])}<p>Loop runs once per set bit: 12 has 2.</p>`,code:R`def ones(x):
    count = 0
    while x:
        x &= x - 1        # drop the lowest set bit
        count += 1
    return count

print(ones(12), ones(255), bin(12))
print(4 ^ 7 ^ 4)          # pairs cancel: 7`,run:true}],
pit:["Python ints are unbounded, so negative numbers don't wrap at 32 bits: mask with <code>&amp; 0xFFFFFFFF</code> when needed.","Operator precedence differs by language: <code>x &amp; 1 == 0</code> means <code>(x &amp; 1) == 0</code> in Python, but <code>x &amp; (1 == 0)</code> in C, Java and JavaScript. Write the brackets.","Confusing <code>^</code> (XOR) with power (<code>**</code>)."],
chk:[{k:"val",q:"What is <code>6 ^ 3</code> in Python?",a:"5",why:"110 XOR 011 = 101, which is 5."},
{k:"val",q:"What is <code>1 &lt;&lt; 5</code>?",a:"32",why:"Shifting 1 left 5 places is 2⁵."}],
q:[{q:"How do you check whether a number is a power of two in O(1)?",a:`<p><code>n &gt; 0 and n &amp; (n - 1) == 0</code>. A power of two has exactly one bit set; removing the lowest set bit leaves zero. The <code>n &gt; 0</code> check excludes 0 (and negatives).</p>`}]});

MORE({id:"dsa.matrix",
obj:["Walk a grid with direction arrays and stay in bounds","Flood-fill or BFS over grid cells as graph nodes","Transform matrices in place (transpose, rotate, mark rows and columns)"],
lead:`<p>A grid is a graph in disguise: every cell is a node, joined to its 4 (or 8) neighbours. "Count the islands" is counting connected components; "rotting oranges" is BFS with many starting points; "shortest path in a maze" is plain BFS.</p>
<p>Keep a list of moves <code>[(1,0), (-1,0), (0,1), (0,-1)]</code> and one bounds check <code>0 &lt;= r &lt; R and 0 &lt;= c &lt; C</code>. That removes most grid bugs.</p>`,
ex0:[{t:"Counting islands, traced",h:`<p>Grid (1 = land):</p><pre>1 1 0
0 1 0
0 0 1</pre>${tr(["Cell","Land and unseen?","Action","Islands"],[["(0,0)","yes","flood (0,0),(0,1),(1,1)","1"],["(0,1), (1,1)","already seen","skip","1"],["(2,2)","yes","flood (2,2)","2"]])}`,code:R`def islands(grid):
    R, C = len(grid), len(grid[0])
    seen = set()
    def flood(r, c):
        stack = [(r, c)]
        while stack:
            r, c = stack.pop()
            if 0 <= r < R and 0 <= c < C and grid[r][c] == 1 and (r, c) not in seen:
                seen.add((r, c))
                stack.extend([(r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)])
    count = 0
    for r in range(R):
        for c in range(C):
            if grid[r][c] == 1 and (r, c) not in seen:
                flood(r, c)
                count += 1
    return count

print(islands([[1, 1, 0], [0, 1, 0], [0, 0, 1]]))   # 2`,run:true}],
pit:["Mixing up rows and columns (<code>grid[c][r]</code>).","Changing cells while scanning in a way that affects later decisions (Game of Life needs a copy or extra states).","Recursive flood fill on a 1000 × 1000 grid hitting the recursion limit."],
chk:[{k:"out",q:`What does <code>print([list(r) for r in zip(*[[1, 2], [3, 4]])])</code> print?`,a:"[[1, 3], [2, 4]]",why:"zip(*m) pairs up columns: it's the transpose."},
{k:"pick",q:"Rotating a square matrix 90° clockwise in place can be done by…",o:["Transpose, then reverse each row","Reverse each row only","Sort each row"],a:0,why:"Transpose swaps rows and columns; reversing each row finishes the clockwise turn."}],
q:[{q:"How does multi-source BFS work, for example in \"rotting oranges\"?",a:`<p>Put every starting cell (all rotten oranges) into the queue at distance 0, then run normal BFS. Each layer of the BFS is one minute; the answer is the number of layers until no fresh orange is reachable. It's equivalent to adding a virtual source joined to all starting cells.</p>`}]});

MORE({id:"dsa.math",
obj:["Use gcd, modular arithmetic and prime sieves","Avoid overflow and float errors with integer arithmetic","Recognise counting formulas (n choose k, arithmetic series)"],
lead:`<p>Interview math is a small toolbox. <b>Euclid's gcd</b>: gcd(a, b) = gcd(b, a % b), finished when b is 0. <b>Modular arithmetic</b>: add and multiply, then take % m each step to keep numbers small (answers "mod 10⁹ + 7"). <b>Sieve of Eratosthenes</b>: cross out multiples of each prime to list all primes up to n.</p>
<p>Prefer integers over floats wherever you can; <code>0.1 + 0.2 != 0.3</code> has failed many otherwise correct solutions.</p>`,
ex0:[{t:"Euclid's gcd, traced",h:`<p>gcd(48, 18):</p>${tr(["a","b","a % b"],[["48","18","12"],["18","12","6"],["12","6","0"],["6","0","answer 6"]])}`,code:R`def gcd(a, b):
    while b:
        a, b = b, a % b
    return a

def primes_upto(n):
    is_p = [True] * (n + 1)
    is_p[0:2] = [False, False]
    for i in range(2, int(n ** 0.5) + 1):
        if is_p[i]:
            for j in range(i * i, n + 1, i):
                is_p[j] = False
    return [i for i, p in enumerate(is_p) if p]

print(gcd(48, 18), primes_upto(30))`,run:true}],
pit:["Trial division up to n instead of √n.","Taking % only at the end, letting numbers grow huge (slow even in Python).","Using floats for money or exact ratios; use integers or fractions.Fraction."],
chk:[{k:"val",q:"gcd(84, 36)?",a:"12",why:"84 % 36 = 12; 36 % 12 = 0, so 12."},
{k:"val",q:"How many primes are there below 20?",a:"8",why:"2, 3, 5, 7, 11, 13, 17, 19."}],
q:[{q:"How do you compute a^b mod m quickly?",a:`<p>Fast exponentiation: square the base and halve the exponent, multiplying the result in when the current bit of b is 1, taking % m each step. It's O(log b). Python's built-in <code>pow(a, b, m)</code> does exactly this.</p>`}]});

MORE({id:"dsa.segtree",
obj:["Answer range queries with updates in O(log n) using a segment tree or Fenwick tree","Explain why prefix sums alone fail when values change","Choose a Fenwick tree for sums and a segment tree for min/max and more"],
lead:`<p>Prefix sums answer range sums instantly, but change one value and you must rebuild everything: O(n). A <b>segment tree</b> stores sums (or minimums) of halves, quarters, eighths… of the array. A query combines O(log n) stored pieces; an update fixes the O(log n) pieces containing that index.</p>
<p>A <b>Fenwick tree</b> (binary indexed tree) does sums and point updates in a few lines using the trick <code>i &amp; -i</code> (the lowest set bit) to jump between responsible ranges.</p>`,
ex0:[{t:"Fenwick tree updates, traced",h:`<p>Indexes 1..8. Adding to index 3 touches the nodes responsible for it:</p>${tr(["i","i & -i","next i = i + (i & -i)"],[["3","1","4"],["4","4","8"],["8","8","16 (stop)"]])}<p>A prefix query at 7 visits 7 → 6 → 4 (subtract the lowest bit each time).</p>`,code:R`class Fenwick:
    def __init__(self, n):
        self.t = [0] * (n + 1)
    def add(self, i, delta):            # i is 1-based
        while i < len(self.t):
            self.t[i] += delta
            i += i & -i
    def prefix(self, i):
        s = 0
        while i > 0:
            s += self.t[i]
            i -= i & -i
        return s

f = Fenwick(8)
for i, v in enumerate([3, 1, 4, 1, 5, 9, 2, 6], 1):
    f.add(i, v)
print(f.prefix(4), f.prefix(8) - f.prefix(4))   # 9 and 22`,run:true}],
pit:["Mixing 0-based and 1-based indexes in a Fenwick tree (updating index 0 loops forever).","Using a segment tree when there are no updates (prefix sums are simpler).","Forgetting a Fenwick tree for min/max can't undo values easily."],
chk:[{k:"val",q:"What is <code>12 &amp; -12</code>?",a:"4",why:"12 is 1100 in binary; its lowest set bit is 100, which is 4."},
{k:"pick",q:"Point updates and range minimum queries, both frequent. Best structure?",o:["Prefix sums","Segment tree","Sorting"],a:1,why:"A segment tree supports both in O(log n); prefix minimums break on updates."}],
q:[{q:"What is lazy propagation in a segment tree?",a:`<p>For range updates (add 5 to every item from l to r), instead of updating every leaf you mark the covering nodes with a pending "+5" and apply it to their children only when a later query or update needs to go deeper. That keeps range updates at O(log n).</p>`}]});

MORE({id:"dsa.patterns",
obj:["Map a new problem to one of the core patterns in under a minute","Combine two patterns when one isn't enough (sort + two pointers, BFS + heap)","Explain the pattern choice from the input size and the question words"],
lead:`<p>Most interview problems are a known pattern wearing a costume. The skill is reading the costume: <b>contiguous range</b> → window or prefix sums; <b>sorted</b> → binary search or two pointers; <b>next greater</b> → monotonic stack; <b>top k</b> → heap; <b>connections</b> → BFS/DFS or union-find; <b>all choices</b> → backtracking; <b>count ways / best value with overlapping sub-problems</b> → DP.</p>
<p>When two patterns seem to fit, check the input size: n ≤ 20 allows exponential search; n up to 10⁵ needs O(n log n).</p>`,
ex0:[{t:"Reading the costume",h:`${tr(["Problem says…","Pattern","Typical cost"],[["longest substring with at most k …","sliding window","O(n)"],["number of subarrays with sum k (negatives allowed)","prefix sum + dict","O(n)"],["days until a warmer temperature","monotonic stack","O(n)"],["k closest points","heap of size k","O(n log k)"],["can all courses be finished?","topological sort","O(V + E)"],["minimum coins for an amount","DP","O(amount × coins)"]])}`}],
pit:["Jumping to a pattern without checking it on an example.","Missing that sorting first unlocks a simpler pattern.","Choosing DP when greedy (or the other way) is the right fit: test with a counterexample."],
chk:[{k:"pick",q:"\"Count subarrays whose sum equals k; numbers may be negative.\"",o:["Sliding window","Prefix sums with a dict","Two pointers"],a:1,why:"Negatives break the window's shrinking logic; prefix sums handle them."},
{k:"pick",q:"\"For each day, how many days until a warmer one?\"",o:["Monotonic stack","Heap","Binary search"],a:0,why:"\"Next greater element\" is the monotonic-stack signature."}],
q:[{q:"You don't recognise the pattern. What do you do?",a:`<p>Write the brute force and its complexity, then look for the repeated work in it: a repeated search (use a dict or set), a repeated range sum (prefix sums or a window), a repeated minimum (a heap or monotonic stack), repeated sub-problems (DP). Work small examples by hand and look at what you'd want to remember as you go.</p>`}]});

MORE({id:"dsa.fastslow",
obj:["Move two pointers at different speeds to find the middle or a cycle","Find where a cycle starts with Floyd's second phase","Apply it to sequences defined by \"next value = f(value)\""],
lead:`<p>Two runners on a track, one twice as fast: if the track is a loop, the fast one eventually laps the slow one. That's Floyd's cycle detection. If the path has an end, the fast runner reaches it first, and at that moment the slow runner is exactly <b>halfway</b>.</p>
<p>It works on anything where each value points to a next one: linked lists, "happy numbers", or an array where <code>nums[i]</code> says where to go next. It uses O(1) memory, unlike a visited set.</p>`,
ex0:[{t:"Detecting a cycle, traced",h:`<p>Sequence: 1 → 2 → 3 → 4 → 5 → 3 (5 loops back to 3).</p>${tr(["Step","slow","fast"],[["0","1","1"],["1","2","3"],["2","3","5"],["3","4","4 → meet: cycle"]])}`,code:R`def has_cycle(nxt, start):
    slow = fast = start
    while fast in nxt and nxt[fast] in nxt:
        slow = nxt[slow]
        fast = nxt[nxt[fast]]
        if slow == fast:
            return True
    return False

loop = {1: 2, 2: 3, 3: 4, 4: 5, 5: 3}
line = {1: 2, 2: 3, 3: 4}
print(has_cycle(loop, 1), has_cycle(line, 1))`,run:true}],
pit:["Checking <code>fast.next.next</code> without checking <code>fast.next</code> first.","Comparing values instead of nodes when values can repeat.","Forgetting phase 2 when the question asks where the cycle starts."],
chk:[{k:"pick",q:"A list has 7 nodes and no cycle. When fast (2 steps) can't move further, slow is at node…",o:["2","4","7"],a:1,why:"Fast reaches node 7 after 3 moves; slow has moved 3 steps from node 1 to node 4, the middle."},
{k:"pick",q:"Why use fast/slow pointers instead of a visited set?",o:["It finds more cycles","O(1) memory","It's the only correct method"],a:1,why:"A set needs O(n) memory; two pointers need none."}],
q:[{q:"After slow and fast meet, how do you find where the cycle starts?",a:`<p>Move one pointer back to the head and advance both one step at a time; they meet at the cycle's start. The distance from the head to the start equals the distance from the meeting point forward to the start (modulo the cycle length), which is why this works.</p>`}]});

MORE({id:"dsa.quickselect",
obj:["Find the k-th smallest item in O(n) average time with quickselect","Reuse quick sort's partition, recursing into one side only","Know the worst case and how a random pivot avoids it"],
lead:`<p>To find the 5th tallest person, you don't need to sort everyone. Pick someone (the pivot) and split the room into shorter and taller. If exactly 4 people are taller, the pivot is your answer; otherwise you only need to search <b>one</b> side. That's quickselect.</p>
<p>Sorting costs O(n log n); quickselect averages O(n) because it throws away about half the room each time: n + n/2 + n/4 + … ≈ 2n.</p>`,
ex0:[{t:"Quickselect for the 2nd smallest (k = 1, 0-based)",h:`<p>[7, 2, 9, 4, 5], pivot = last item.</p>${tr(["Range","Pivot","After partition","Pivot index","Go"],[["[7,2,9,4,5]","5","[2,4,5,7,9]","2","k=1 < 2: left"],["[2,4]","4","[2,4]","1","k=1 found: 4"]])}`,code:R`import random

def kth_smallest(a, k):
    a = a[:]
    lo, hi = 0, len(a) - 1
    while True:
        r = random.randint(lo, hi)
        a[r], a[hi] = a[hi], a[r]
        pivot, i = a[hi], lo
        for j in range(lo, hi):
            if a[j] < pivot:
                a[i], a[j] = a[j], a[i]
                i += 1
        a[i], a[hi] = a[hi], a[i]
        if i == k:
            return a[i]
        if k < i:
            hi = i - 1
        else:
            lo = i + 1

print(kth_smallest([7, 2, 9, 4, 5], 1), kth_smallest([3, 1, 2], 0))`,run:true}],
pit:["Always picking the first or last item as pivot: sorted input becomes O(n²).","Mixing up 0-based and 1-based k.","Recursing into both sides (that's quick sort)."],
chk:[{k:"pick",q:"Average time of quickselect?",o:["O(log n)","O(n)","O(n log n)"],a:1,why:"Each step keeps about half, so the work is n + n/2 + … ≈ 2n."},
{k:"val",q:"After a partition the pivot lands at index 3. You want index 5. Which index range do you search next? Answer with the start index.",a:"4",why:"The answer is to the right of the pivot: indexes 4 onward."}],
q:[{q:"When would you choose a heap over quickselect for top k?",a:`<p>When data arrives as a stream or doesn't fit in memory (the heap keeps only k items), when you need the k items in order, or when you need a guaranteed O(n log k) rather than quickselect's O(n) average with an O(n²) worst case. Quickselect needs all the data in an array it can rearrange.</p>`}]});

MORE({id:"dsa.twoheaps",
obj:["Keep a running median with a max-heap for the lower half and a min-heap for the upper half","Rebalance so the sizes differ by at most one","Recognise problems about \"the middle\" or two competing priorities"],
lead:`<p>To know the median as numbers stream in, split them into a <b>lower half</b> and an <b>upper half</b>. Keep the lower half in a max-heap (its top is the largest small number) and the upper half in a min-heap (its top is the smallest big number). The median sits at the tops.</p>
<p>Each new number goes into the lower heap first, and that heap's largest then moves to the upper heap, so the halves stay in order. If the upper half is now the bigger one, its smallest moves back. Each step is O(log n); reading the median is O(1).</p>`,
ex0:[{t:"Running median, traced",h:`<p>Stream: 5, 2, 8, 1</p>${tr(["x","lower (max-heap)","upper (min-heap)","median"],[["5","[5]","[]","5"],["2","[2]","[5]","3.5"],["8","[2]","[5, 8] → move 5 down: lower [5, 2]","5"],["1","[5, 2, 1] → move 5 up","[5, 8]","3.5"]])}`,code:R`import heapq

def medians(stream):
    lo, hi, out = [], [], []          # lo is a max-heap (negated values)
    for x in stream:
        heapq.heappush(lo, -x)
        heapq.heappush(hi, -heapq.heappop(lo))   # largest of lo moves up
        if len(hi) > len(lo):
            heapq.heappush(lo, -heapq.heappop(hi))
        out.append(-lo[0] if len(lo) > len(hi) else (-lo[0] + hi[0]) / 2)
    return out

print(medians([5, 2, 8, 1]))   # [5, 3.5, 5, 3.5]`,run:true}],
pit:["Forgetting to negate values for the max-heap (and to negate back).","Letting the heaps drift more than one apart.","Removing an arbitrary item from a heap (sliding-window median needs lazy deletion)."],
chk:[{k:"val",q:"Median of the stream 4, 1, 7 after all three numbers?",a:"4",why:"Sorted: 1, 4, 7; the middle is 4."},
{k:"pick",q:"Which heap holds the smaller half?",o:["A max-heap","A min-heap"],a:0,why:"You need the largest of the small numbers at the top."}],
q:[{q:"How do you make the running median work over a sliding window?",a:`<p>Use the two heaps plus lazy deletion: when an item leaves the window, record it in a "to delete" counter and adjust the size counts; only actually pop it when it reaches a heap's top. Keep balancing by the logical sizes. Each step stays O(log n). A sorted list with bisect is a simpler O(k) per step alternative.</p>`},
{q:"Besides medians, where else are two heaps useful?",a:`<p>Whenever you choose between two pools: IPO (projects you can afford in a min-heap by cost, affordable ones in a max-heap by profit), scheduling with two priorities, or balancing load between "small" and "large" items.</p>`}]});

MORE({id:"dsa.shortest",
obj:["Use Bellman–Ford when edges can be negative (and detect negative cycles)","Use Floyd–Warshall for all-pairs distances on small graphs","Find shortest paths in a DAG with a topological order"],
lead:`<p>Dijkstra breaks with negative edges. <b>Bellman–Ford</b> takes a simpler, slower approach: relax every edge, V − 1 times. After round i, every shortest path that uses at most i edges is correct. If a V-th round still improves something, there's a <b>negative cycle</b>.</p>
<p><b>Floyd–Warshall</b> answers every pair at once with three nested loops: "is going through k shorter?" It's O(V³), fine for a few hundred nodes.</p>`,
ex0:[{t:"Bellman–Ford, traced",h:`<p>Edges: S→A 4, S→B 5, B→A −3. Distances after each round:</p>${tr(["Round","S","A","B"],[["start","0","∞","∞"],["1","0","4 then 2 (via B)","5"],["2","0","2","5 (no change: done)"]])}`,code:R`def bellman_ford(n, edges, src):
    INF = float("inf")
    dist = [INF] * n
    dist[src] = 0
    for _ in range(n - 1):
        for u, v, w in edges:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
    has_neg_cycle = any(dist[u] + w < dist[v] for u, v, w in edges)
    return dist, has_neg_cycle

print(bellman_ford(3, [(0, 1, 4), (0, 2, 5), (2, 1, -3)], 0))   # S=0, A=1, B=2`,run:true}],
pit:["Running Dijkstra on negative edges.","Floyd–Warshall with k as the inner loop (k must be the outer loop).","\"At most k stops\" problems: relax from a copy of the previous round's distances."],
chk:[{k:"val",q:"How many rounds of edge relaxation does Bellman–Ford need for 6 nodes (without the cycle check)?",a:"5",why:"V − 1 rounds: a shortest path has at most V − 1 edges."},
{k:"pick",q:"In Floyd–Warshall, which loop must be outermost?",o:["k (the middle node)","i","j"],a:0,why:"After finishing k, all paths using only nodes 0..k as middles are correct."}],
q:[{q:"Cheapest flight from A to B with at most k stops: why doesn't plain Dijkstra work, and what do you use?",a:`<p>Dijkstra settles each city once with its cheapest price, but the cheapest way to reach a city may use too many stops, while a pricier way with fewer stops is the one that leads to a valid answer. Two fixes: run Bellman–Ford for exactly k + 1 rounds, relaxing from a <b>copy</b> of the previous round so each round adds at most one flight (O(k·E)); or run Dijkstra on states (city, stops used) so a city can be visited again with fewer stops.</p>`}]});

MORE({id:"dsa.mst",
obj:["Connect all nodes with the cheapest total edge weight (a minimum spanning tree)","Build it with Kruskal (sort edges + union-find) or Prim (grow with a heap)","Explain the cut rule: the cheapest edge across any split is safe"],
lead:`<p>A town wants to connect all its villages with roads for the least total cost; it doesn't care about the shortest route between any two, just that everyone is connected. That's a minimum spanning tree: V − 1 edges, no cycles, smallest total weight.</p>
<p><b>Kruskal</b>: sort all roads by cost and take each one unless it joins two villages already connected (union-find tells you). <b>Prim</b>: start from one village and repeatedly add the cheapest road leaving the connected group (a heap finds it).</p>`,
ex0:[{t:"Kruskal, traced",h:`<p>Edges: A–B 1, B–C 2, A–C 3, C–D 4.</p>${tr(["Edge","Already connected?","Take","Total"],[["A–B 1","no","✓","1"],["B–C 2","no","✓","3"],["A–C 3","yes (A–B–C)","✗","3"],["C–D 4","no","✓","7"]])}`,code:R`def kruskal(n, edges):
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    total = 0
    for w, u, v in sorted(edges):
        ru, rv = find(u), find(v)
        if ru != rv:
            parent[ru] = rv
            total += w
    return total

print(kruskal(4, [(1, 0, 1), (2, 1, 2), (3, 0, 2), (4, 2, 3)]))   # 7`,run:true}],
pit:["Confusing an MST with shortest paths (different problems).","Forgetting to check the graph is connected (otherwise there's no spanning tree).","Sorting edges by the wrong tuple field."],
chk:[{k:"val",q:"How many edges does a spanning tree of 10 nodes have?",a:"9",why:"A tree on V nodes always has V − 1 edges."},
{k:"pick",q:"Kruskal skips an edge when…",o:["it's expensive","its ends are already connected","it's the last one"],a:1,why:"Adding it would create a cycle."}],
q:[{q:"When would you choose Prim over Kruskal?",a:`<p>Prim with a heap is O(E log V) and works well on dense graphs or when the graph is given as an adjacency list or implicitly (like all pairs of points); you never need to sort every edge up front. Kruskal is simpler when you already have an edge list, especially on sparse graphs, and it naturally handles a forest.</p>`}]});

MORE({id:"dsa.strmatch",
obj:["Find a pattern in a text in O(n + m) with KMP or the Z-function","Compare substrings in O(1) with a rolling hash","Explain why naive matching can be O(n·m)"],
lead:`<p>Searching "aab" in "aaaaaaab" by trying every start re-reads the same letters again and again: O(n·m). <b>KMP</b> remembers how much of the pattern still matches after a mismatch (the "failure" table: the longest proper prefix of the pattern that is also a suffix), so it never moves backwards in the text.</p>
<p>A <b>rolling hash</b> turns each window of the text into a number that updates in O(1) when the window slides; equal hashes mean "probably equal", so you check those few for real.</p>`,
ex0:[{t:"KMP failure table for \"abab\"",h:`<p>For each prefix, the length of the longest proper prefix that is also a suffix:</p>${tr(["Prefix","Longest border","Value"],[["a","-","0"],["ab","-","0"],["aba","a","1"],["abab","ab","2"]])}<p>After matching "abab" and then failing, KMP continues as if "ab" already matched.</p>`,code:R`def failure(p):
    f, k = [0] * len(p), 0
    for i in range(1, len(p)):
        while k and p[i] != p[k]:
            k = f[k - 1]
        if p[i] == p[k]:
            k += 1
        f[i] = k
    return f

print(failure("abab"), failure("aabaaab"))`,run:true}],
pit:["Treating equal hashes as a guaranteed match (always verify, or use two hashes).","Off-by-one in the failure table (it's for proper prefixes).","Reaching for KMP when <code>str.find</code> is allowed and fast enough."],
chk:[{k:"out",q:"Failure table for \"aaaa\"?",a:"[0, 1, 2, 3]",why:"Each prefix of a's has a border one shorter than itself."},
{k:"pick",q:"Naive matching of a length-m pattern in a length-n text is, in the worst case…",o:["O(n + m)","O(n · m)","O(log n)"],a:1,why:"Each of ~n starts may compare up to m characters."}],
q:[{q:"How would you find the longest substring that appears at least twice?",a:`<p>Binary search on the length L, and for each L use a rolling hash to check whether any length-L window repeats (a set of hashes, verifying collisions). That's O(n log n). A suffix array with the LCP array solves it in O(n log n) or O(n) as well.</p>`}]});

MORE({id:"dsa.knapsack",
obj:["Tell 0/1, unbounded and bounded knapsack apart","Write the 1-D DP and loop capacity in the right direction for each","Map other problems (subset sum, coin change, target sum) onto knapsack"],
lead:`<p>You're packing a bag with a weight limit and want the most value. If each item can be taken <b>once</b> (0/1 knapsack), loop the capacity <b>downwards</b> so an item can't be counted twice in the same pass. If items are <b>unlimited</b> (coins), loop <b>upwards</b>, so the same item can be reused.</p>
<p>Many problems are knapsacks in disguise: "can a subset sum to T?" (0/1, true/false), "fewest coins" (unbounded, min), "ways to make change" (unbounded, count).</p>`,
ex0:[{t:"0/1 knapsack with one row, traced",h:`<p>Capacity 4; items (weight, value): (1, 15), (3, 20), (4, 30).</p>${tr(["After item","best[0..4]"],[["start","0 0 0 0 0"],["(1,15)","0 15 15 15 15"],["(3,20)","0 15 15 20 35"],["(4,30)","0 15 15 20 35"]])}<p>Best value: 35 (items 1 and 2).</p>`,code:R`def knapsack(items, cap):
    best = [0] * (cap + 1)
    for w, v in items:
        for c in range(cap, w - 1, -1):     # downwards: each item once
            best[c] = max(best[c], best[c - w] + v)
    return best[cap]

def coin_ways(coins, amount):
    ways = [1] + [0] * amount
    for coin in coins:
        for a in range(coin, amount + 1):   # upwards: coins reusable
            ways[a] += ways[a - coin]
    return ways[amount]

print(knapsack([(1, 15), (3, 20), (4, 30)], 4), coin_ways([1, 2, 5], 5))`,run:true}],
pit:["Looping upwards in 0/1 knapsack (reuses items).","Swapping the loops in \"count ways\" (counts orderings instead of combinations).","Forgetting <code>ways[0] = 1</code>."],
chk:[{k:"val",q:"Ways to make 4 from coins {1, 2} (order doesn't matter)?",a:"3",why:"1+1+1+1, 1+1+2, 2+2."},
{k:"pick",q:"Each item can be used at most once. Capacity loop direction?",o:["Upwards","Downwards"],a:1,why:"Downwards reads values from before this item was considered."}],
q:[{q:"How does \"partition into two equal-sum subsets\" become a knapsack?",a:`<p>If the total is odd, it's impossible. Otherwise ask: can some subset sum to total / 2? That's 0/1 knapsack with booleans: <code>can[s] = can[s] or can[s − x]</code>, looping s downwards for each number x. O(n × total) time, O(total) space.</p>`}]});
}
