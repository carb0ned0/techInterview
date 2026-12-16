// Practice for DSA lessons, part 2: practice questions, LeetCode picks, and runnable problems
// for the lessons that had none (segment trees, fast/slow pointers, quickselect, two heaps,
// more shortest paths, MSTs, string matching, knapsack).

PRAC("dsa.heap", {lc:["last-stone-weight","kth-largest-element-in-a-stream","kth-largest-element-in-an-array","k-closest-points-to-origin","top-k-frequent-elements","task-scheduler","reorganize-string","find-median-from-data-stream"], q:[
["Why is a heap better than a sorted list for a priority queue that changes constantly?", "Insert into a sorted list is O(n) (shifting); a heap does insert and pop-min in O(log n). You only ever need the smallest item, not full order, so the heap's partial order is enough."],
["To find the k largest of n numbers, do you use a min-heap or a max-heap? Why?", "A min-heap of size k: its top is the smallest of the current top k, so each new number either replaces it or is ignored. O(n log k) time, O(k) space. A max-heap of all n works too but uses O(n) memory."],
["How is a binary heap stored, and how do you find a node's children?", "In an array: node i has children 2i + 1 and 2i + 2, and its parent is (i − 1) // 2. The tree is complete, so there are no gaps and no pointers."],
["What does <code>heapify</code> cost, and why is it not O(n log n)?", "O(n). Sifting down from the bottom up, most nodes are near the leaves and move only a little; the total work sums to a linear bound."],
["Task scheduler with cooldown n: why does the most frequent task decide the answer?", "The most frequent task needs (count − 1) gaps of length n between its runs; other tasks fill those gaps. The answer is max(len(tasks), (max_count − 1) × (n + 1) + number_of_tasks_with_max_count)."],
]});
PRAC("dsa.graph", {lc:["flood-fill","keys-and-rooms","number-of-islands","max-area-of-island","clone-graph","rotting-oranges","pacific-atlantic-water-flow","surrounded-regions","shortest-path-in-binary-matrix","word-ladder"], q:[
["Adjacency list vs adjacency matrix: memory and when to use each.", "List: O(V + E) memory, great for sparse graphs (most real graphs), fast to iterate neighbours. Matrix: O(V²) memory, O(1) edge lookup, fine for small dense graphs."],
["Why do you mark nodes visited when you add them to the BFS queue, not when you pop them?", "Otherwise the same node can be queued many times by different neighbours before it's processed, wasting time and memory (and sometimes giving wrong counts)."],
["Pacific–Atlantic water flow: why search backwards from the oceans?", "Checking every cell forward is O((mn)²). Instead, BFS/DFS from each ocean's border cells uphill (to neighbours of equal or greater height) marks every cell that can drain there. The answer is the intersection: O(mn)."],
["How do you detect a cycle in an undirected graph vs a directed graph?", "Undirected: DFS and find a visited neighbour that isn't your parent (or union-find). Directed: DFS with three colours (unvisited, on the current path, done): reaching a node on the current path is a cycle. Kahn's algorithm also detects it."],
["Clone a graph: what dict do you keep and why?", "original node → its copy. It prevents creating two copies of the same node and stops infinite loops on cycles: when you meet a node already in the dict, reuse its copy."],
]});
PRAC("dsa.topo", {lc:["course-schedule","course-schedule-ii","find-eventual-safe-states","minimum-height-trees","longest-increasing-path-in-a-matrix","sort-items-by-groups-respecting-dependencies"], q:[
["What is a topological order and when does one exist?", "An ordering of a directed graph's nodes where every edge goes from earlier to later. It exists exactly when the graph has no cycles (it's a DAG)."],
["Explain Kahn's algorithm in four steps.", "1) Count each node's incoming edges. 2) Queue every node with zero. 3) Pop a node, add it to the order, and decrement its neighbours' counts, queuing any that reach zero. 4) If the order has all nodes, done; otherwise there's a cycle."],
["Give three real systems that use topological sorting.", "Build systems (compile dependencies before dependents: Make, Bazel), package managers installing dependencies, spreadsheet recalculation, task schedulers like Airflow DAGs, and course prerequisite planners."],
["DFS-based topological sort: where does a node get added to the result?", "After all its descendants are finished (postorder). Reversing that finishing order gives a valid topological order."],
["Course schedule asks only \"can you finish?\". What's the simplest check?", "Run Kahn's algorithm and compare the number of processed nodes to the number of courses; any shortfall means a cycle."],
]});
PRAC("dsa.dijkstra", {lc:["network-delay-time","path-with-minimum-effort","path-with-maximum-probability","swim-in-rising-water","cheapest-flights-within-k-stops","minimum-cost-to-make-at-least-one-valid-path-in-a-grid"], q:[
["Why does Dijkstra fail with negative edge weights?", "It finalises the closest unvisited node, assuming no later path can be shorter. A negative edge discovered later could make a finalised distance shorter. Use Bellman–Ford for negative weights."],
["What's the complexity of Dijkstra with a binary heap?", "O((V + E) log V): each edge may push into the heap, and each push/pop is O(log V)."],
["Why do you skip a popped node whose distance is larger than the recorded one?", "Python's heapq can't decrease a key, so we push duplicates. A stale entry with a larger distance means the node was already finalised with a shorter path; skipping it keeps the work correct and bounded."],
["When can plain BFS replace Dijkstra?", "When all edges have the same weight (unweighted graphs). With weights 0 and 1 only, a deque-based 0-1 BFS works in O(V + E)."],
["\"Path with minimum effort\" minimises the maximum step, not the sum. How do you adapt Dijkstra?", "Store, for each cell, the smallest possible maximum height difference to reach it; relaxing an edge uses max(current_effort, step) instead of current + step. The heap still pops the smallest effort first."],
]});
PRAC("dsa.unionfind", {lc:["number-of-provinces","redundant-connection","satisfiability-of-equality-equations","accounts-merge","most-stones-removed-with-same-row-or-column","longest-consecutive-sequence"], q:[
["What two optimisations make union-find nearly O(1) per operation?", "Path compression (during find, point nodes directly at the root) and union by rank/size (attach the smaller tree under the larger). Together: O(α(n)) amortised, effectively constant."],
["Union-find vs DFS for counting connected components: when is union-find better?", "When edges arrive one at a time (dynamic connectivity), or you need to answer \"are these connected?\" repeatedly as edges are added. For a static graph, DFS is just as good."],
["How does union-find detect a cycle in an undirected graph?", "Process edges one by one: if both ends already have the same root, adding the edge creates a cycle. That's the redundant connection."],
["Accounts merge: what are the elements you union?", "Email addresses. Union every email in an account with the account's first email; then group emails by root and attach the name."],
["Where does union-find appear in real systems or algorithms?", "Kruskal's minimum spanning tree, image segmentation (connected regions), network connectivity, social-network clustering, and grouping duplicate records."],
]});
PRAC("dsa.trie", {lc:["implement-trie-prefix-tree","design-add-and-search-words-data-structure","search-suggestions-system","replace-words","longest-word-in-dictionary","maximum-xor-of-two-numbers-in-an-array","word-search-ii"], q:[
["What does a trie node store, and what's the cost of insert and search?", "A map from character to child node and an end-of-word flag. Insert and search are O(L) for a word of length L, regardless of how many words are stored."],
["Trie vs hash set for a dictionary of words: when does the trie win?", "Prefix queries: \"all words starting with 'pre'\", autocomplete, longest common prefix, or searching many words at once in a grid. A hash set only answers exact-word membership."],
["Word search II: why is a trie much faster than running word search once per word?", "All words share one DFS: at each step you follow the trie child for the next letter, and stop as soon as no word has that prefix. Shared prefixes are explored once instead of once per word."],
["How would you support wildcard search like \"b.d\"?", "At a '.', recursively try every child; for a letter, follow just that child. Worst case is slower, but normal words stay O(L)."],
["What's a downside of tries?", "Memory: each node holds a map of children, and many nodes exist for long, unique words. Compressed tries (radix trees) merge single-child chains to save space."],
]});
PRAC("dsa.back", {lc:["subsets","permutations","combination-sum","letter-combinations-of-a-phone-number","generate-parentheses","subsets-ii","combination-sum-ii","palindrome-partitioning","word-search","n-queens","sudoku-solver"], q:[
["Write the backtracking template in words.", "A recursive function holds the current partial solution. If it's complete, record a copy. Otherwise, for each valid choice: make it (append/mark), recurse, then undo it (pop/unmark) so the next choice starts clean."],
["Why do you append <code>path[:]</code> instead of <code>path</code> to the results?", "path is one list that keeps changing; appending it stores a reference, so every result ends up as the final (usually empty) state. A copy freezes the current solution."],
["What's pruning, and give an example?", "Cutting branches that can't lead to a valid solution. In combination sum with sorted candidates, stop the loop when a candidate exceeds the remaining target. In N-Queens, skip columns and diagonals already attacked."],
["How do you avoid duplicate results when the input has duplicates?", "Sort, then at each recursion level skip a candidate equal to the previous one at that same level (<code>if i &gt; start and nums[i] == nums[i-1]: continue</code>)."],
["What's the complexity of generating all subsets and all permutations?", "Subsets: 2ⁿ results, O(n·2ⁿ) to copy them. Permutations: n! results, O(n·n!). These are exponential by nature; backtracking just avoids invalid ones."],
]});
PRAC("dsa.greedy", {lc:["assign-cookies","jump-game","jump-game-ii","gas-station","hand-of-straights","partition-labels","valid-parenthesis-string","minimum-number-of-arrows-to-burst-balloons","candy"], q:[
["How do you convince an interviewer a greedy choice is correct?", "Argue an exchange: take any optimal solution that differs from the greedy one at the first choice, and show you can swap in the greedy choice without making it worse. If that works, greedy is optimal. Or give a counterexample to show it fails."],
["Give a problem where greedy fails and DP is needed.", "Coin change with coins [1, 3, 4] and amount 6: greedy takes 4 + 1 + 1 (3 coins), but 3 + 3 (2 coins) is optimal. 0/1 knapsack by value-per-weight also fails."],
["Interval scheduling (most non-overlapping meetings): sort by start or by end?", "By end time. Choosing the meeting that ends first leaves the most room for the rest; sorting by start can pick one long meeting that blocks many short ones."],
["Gas station: why does a negative running tank mean no station up to here can be the start?", "If starting at s you run out at i, then starting at any station between s and i begins with even less fuel at that point (you lose the positive surplus from s), so they'd fail at or before i too."],
["Jump game II: explain the BFS-like greedy.", "Treat each jump as a level: the current range of reachable indexes. While scanning that range, track the furthest index reachable from it; when you reach the range's end, take a jump and set the new range end to that furthest point."],
]});
PRAC("dsa.intervals", {lc:["summary-ranges","merge-intervals","insert-interval","non-overlapping-intervals","minimum-number-of-arrows-to-burst-balloons","interval-list-intersections","my-calendar-i","minimum-interval-to-include-each-query"], q:[
["Two intervals [a, b] and [c, d]: write the overlap condition.", "They overlap if a ≤ d and c ≤ b (use &lt; if touching endpoints don't count). Equivalently, max(a, c) ≤ min(b, d)."],
["Minimum meeting rooms: describe two O(n log n) solutions.", "1) Sort by start; a min-heap of end times; pop when the earliest end ≤ the new start; the heap's max size is the answer. 2) Sort starts and ends separately and sweep with two pointers, counting rooms in use."],
["Interval list intersections of two sorted lists: what's the loop?", "Two pointers. The intersection of A[i] and B[j] is [max(starts), min(ends)] if it's valid. Then advance whichever interval ends first."],
["Why is sorting usually the first step for interval problems?", "After sorting by start, overlapping intervals become neighbours, so a single linear pass can merge or compare them."],
["How would you design \"my calendar\" bookings efficiently for many queries?", "Keep bookings in a sorted structure (sorted list with bisect, or a balanced tree) and check only the neighbours of the new interval: O(log n) to find them. A plain list scan is O(n) per booking."],
]});
PRAC("dsa.dp", {lc:["climbing-stairs","min-cost-climbing-stairs","house-robber","house-robber-ii","coin-change","decode-ways","maximum-product-subarray","word-break","longest-increasing-subsequence","partition-equal-subset-sum","perfect-squares"], q:[
["What are the four questions to answer before coding a DP solution?", "1) What does dp[i] mean, in words? 2) What's the recurrence (how dp[i] comes from smaller states)? 3) What are the base cases? 4) In what order do you fill it, and where's the answer?"],
["Top-down (memoisation) vs bottom-up (tabulation): pros and cons.", "Top-down: write the natural recursion plus a cache; only computes needed states; risks recursion depth. Bottom-up: a loop filling a table; no recursion limit, easy to optimise space; must figure out the fill order."],
["House robber II has houses in a circle. How do you reduce it to the original problem?", "You can't rob both the first and last house, so run the normal solution twice: on houses[1:] and on houses[:-1], and take the max."],
["How can you reduce DP space from O(n) to O(1) in Fibonacci-style problems?", "When dp[i] depends only on the previous one or two states, keep just those variables and roll them forward instead of the whole array."],
["Word break: define dp and the transition.", "dp[i] = True if s[:i] can be split into dictionary words; dp[0] = True. dp[i] is True if some j &lt; i has dp[j] True and s[j:i] in the word set. Answer dp[n]. O(n²) checks (or limit j by the longest word)."],
]});
PRAC("dsa.dp2", {lc:["unique-paths","minimum-path-sum","longest-common-subsequence","coin-change-ii","target-sum","edit-distance","best-time-to-buy-and-sell-stock-with-cooldown","maximal-square","interleaving-string","longest-palindromic-subsequence","distinct-subsequences"], q:[
["Edit distance: what do the three neighbours dp[i−1][j], dp[i][j−1], dp[i−1][j−1] mean?", "Delete a character from the first string, insert a character into it, and replace (or keep, if the letters match). dp[i][j] = 1 + min of those three when letters differ."],
["How do you shrink a 2-D grid DP to one row?", "If each cell depends only on the cell above and the cell to the left, a single array works: before updating row[c], it still holds the value from above; row[c−1] already holds the current row's left value."],
["Coin change II counts combinations, not permutations. Which loop goes outside?", "Loop over coins in the outer loop and amounts in the inner loop. Each coin is then considered in a fixed order, so [1, 2] and [2, 1] are counted once. Swapping the loops counts permutations."],
["What's a state machine DP? Use \"stock with cooldown\" as the example.", "Track several states per day: holding a stock, just sold (cooldown), and resting without stock. Each day's states come from the previous day's states with the allowed transitions (buy, sell, rest). The answer is the best non-holding state at the end."],
["Longest common subsequence: how do you reconstruct the actual subsequence, not just its length?", "Walk back from dp[m][n]: if the letters match, take it and move diagonally; otherwise move to the neighbour (up or left) with the larger value. Reverse the collected letters."],
]});
PRAC("dsa.bits", {lc:["single-number","number-of-1-bits","counting-bits","missing-number","reverse-bits","power-of-two","sum-of-two-integers","single-number-ii"], q:[
["What do <code>x &amp; (x − 1)</code> and <code>x &amp; −x</code> do?", "x &amp; (x − 1) clears the lowest set bit (so x is a power of two if the result is 0, for x &gt; 0). x &amp; −x isolates the lowest set bit (used in Fenwick trees)."],
["Find the missing number in 0..n using XOR. Why does it work?", "XOR all indexes 0..n and all values together. Every number that appears in both cancels (a ^ a = 0), leaving the missing one."],
["How do you test, set and clear bit k of x?", "Test: (x &gt;&gt; k) &amp; 1. Set: x | (1 &lt;&lt; k). Clear: x &amp; ~(1 &lt;&lt; k). Toggle: x ^ (1 &lt;&lt; k)."],
["How are subsets represented with bitmasks?", "Bit i of a number from 0 to 2ⁿ − 1 says whether item i is included. Looping over all masks enumerates all subsets; used in bitmask DP (e.g. travelling salesman on small n)."],
["Why is bit manipulation trickier in Python than in C?", "Python ints have unlimited size and negative numbers act like infinitely many leading 1s, so ~x is −x − 1 and there's no natural 32-bit wraparound. Mask with &amp; 0xFFFFFFFF when a problem expects 32-bit behaviour."],
]});
PRAC("dsa.matrix", {lc:["toeplitz-matrix","rotate-image","spiral-matrix","set-matrix-zeroes","valid-sudoku","game-of-life","search-a-2d-matrix","search-a-2d-matrix-ii","diagonal-traverse"], q:[
["How do you iterate the four neighbours of a grid cell cleanly?", "Loop over direction pairs <code>for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)):</code> and check bounds <code>0 &lt;= r+dr &lt; R and 0 &lt;= c+dc &lt; C</code>. Add the four diagonals for 8-neighbour problems."],
["Rotate a square matrix 90° clockwise in place. What two simple steps do it?", "Transpose (swap m[i][j] with m[j][i] for j &gt; i), then reverse each row. For anticlockwise, reverse each row first, then transpose (or transpose then reverse columns)."],
["Set matrix zeroes in O(1) extra space: what's the trick?", "Use the first row and first column as marker storage for which rows/columns to zero, plus two flags for whether the first row and column themselves contain a zero. Zero the inner cells from the markers, then handle the first row and column."],
["Game of Life in place: how can a cell remember its old state?", "Encode transitions in the same cell: e.g. 2 = was alive, now dead; 3 = was dead, now alive. Count neighbours using the original state (value % 2 or a mapping), then convert codes to final values in a second pass."],
["Search a matrix sorted by rows and columns: why start in the top-right corner?", "From there, moving left decreases and moving down increases: one comparison tells you which way to go and discards a whole row or column. O(rows + cols). The top-left corner has both directions increasing, so it gives no information."],
]});
PRAC("dsa.math", {lc:["palindrome-number","plus-one","happy-number","excel-sheet-column-title","factorial-trailing-zeroes","sqrtx","count-primes","integer-to-roman","multiply-strings","detect-squares"], q:[
["How does the Sieve of Eratosthenes work and what does it cost?", "Start with all numbers marked prime; for each prime p (up to √n), cross out its multiples starting at p². What's left are primes. O(n log log n) time, O(n) space."],
["Why does Euclid's algorithm gcd(a, b) = gcd(b, a mod b) work?", "Any common divisor of a and b also divides a − kb, including a mod b, and vice versa, so the set of common divisors doesn't change. The numbers shrink quickly: O(log min(a, b)) steps."],
["Why do problems say \"return the answer modulo 10⁹ + 7\"?", "Counts can be astronomically large. Reducing modulo a large prime keeps numbers small in fixed-width languages; take the mod after each addition or multiplication. (Python could handle big ints, but the expected answer is the modded one.)"],
["How do you check if a number is a palindrome without converting it to a string?", "Reverse half of it: pop digits from the end (n % 10, n //= 10) into rev until rev ≥ n, then compare n == rev or n == rev // 10 (odd length). Negative numbers and numbers ending in 0 (except 0) aren't palindromes."],
["How do you compute √x without a library?", "Binary search for the largest m with m × m ≤ x (O(log x)), or Newton's method: repeatedly set r = (r + x / r) / 2, which converges very fast."],
]});

// ---------- dsa.segtree ----------
P({id:"dx1",tp:"advanced",c:"dsa.segtree",t:"Range minimum with updates",d:"M",pr:3,p:`<code>RangeMin(nums)</code> supports <code>update(i, val)</code> and <code>query(l, r)</code> = the minimum of nums[l..r] inclusive, both in O(log n). Build a segment tree.`,
st:R`class RangeMin:
    def __init__(self, nums):
        pass

    def update(self, i, val):
        pass

    def query(self, l, r):
        pass`,
setup:R`def run(nums, ops):
    t = RangeMin(nums); out = []
    for op in ops:
        if op[0] == "u": t.update(op[1], op[2])
        else: out.append(t.query(op[1], op[2]))
    return out`,
T:[["run([5, 2, 8, 6, 3], [('q', 0, 4), ('q', 2, 3), ('u', 1, 9), ('q', 0, 2)])","[2, 6, 5]"],["run([7], [('q', 0, 0), ('u', 0, 1), ('q', 0, 0)])","[7, 1]"],["run([4, 4, 1, 4], [('q', 0, 1), ('q', 1, 3), ('u', 2, 5), ('q', 0, 3)])","[4, 1, 4]"]],
h:[`An iterative tree: leaves at tree[n + i]; parent i holds min(tree[2i], tree[2i + 1]).`,`Query [l, r]: move l and r up the tree, taking a node when it's a right child (l) or left child (r).`],
sol:R`class RangeMin:
    def __init__(self, nums):
        self.n = n = len(nums)
        self.t = [0] * n + list(nums)
        for i in range(n - 1, 0, -1):
            self.t[i] = min(self.t[2 * i], self.t[2 * i + 1])

    def update(self, i, val):
        i += self.n
        self.t[i] = val
        while i > 1:
            i //= 2
            self.t[i] = min(self.t[2 * i], self.t[2 * i + 1])

    def query(self, l, r):
        res = float("inf")
        l += self.n
        r += self.n + 1
        while l < r:
            if l & 1:
                res = min(res, self.t[l]); l += 1
            if r & 1:
                r -= 1; res = min(res, self.t[r])
            l //= 2; r //= 2
        return res`,why:`A segment tree answers range queries for any associative operation (min, max, sum, gcd) with point updates in O(log n).`,
w:["Scan l..r for each query: O(n) per query.","Store the array as leaves of a binary tree where each parent holds the min of its two children. Any range is covered by O(log n) nodes.",["Build: leaves at t[n + i]; for i from n − 1 down to 1, t[i] = min(children).","Update: set the leaf, then walk up recomputing parents.","Query: half-open [l, r + 1); while l < r, take t[l] if l is odd (then l += 1), take t[r − 1] if r is odd; halve both."],"Mind inclusive vs exclusive ends: convert r to r + 1 once."]});
P({id:"dx2",tp:"advanced",c:"dsa.segtree",t:"Range add, point query",d:"M",pr:3,p:`Start with n zeros. Process operations ("add", l, r, v) adding v to every index in [l, r], and ("get", i) returning the current value at i. Use a Fenwick tree over a difference array so both are O(log n).`,
sig:"process(n, ops)",
T:[["process(5, [('add', 1, 3, 2), ('get', 0), ('get', 2), ('add', 0, 4, 1), ('get', 3), ('get', 4)])","[0, 2, 3, 1]"],["process(1, [('get', 0)])","[0]"],["process(3, [('add', 0, 0, 5), ('add', 2, 2, -1), ('get', 0), ('get', 1), ('get', 2)])","[5, 0, -1]"]],
h:[`Range add on a difference array: d[l] += v, d[r + 1] −= v. The value at i is the prefix sum of d up to i.`,`A Fenwick tree gives O(log n) point update and prefix sum.`],
sol:R`def process(n, ops):
    tree = [0] * (n + 2)
    def add(i, v):
        i += 1
        while i < len(tree):
            tree[i] += v
            i += i & -i
    def prefix(i):
        i += 1; s = 0
        while i > 0:
            s += tree[i]
            i -= i & -i
        return s
    out = []
    for op in ops:
        if op[0] == "add":
            _, l, r, v = op
            add(l, v); add(r + 1, -v)
        else:
            out.append(prefix(op[1]))
    return out`,why:`Combining a difference array with a Fenwick tree turns range updates into two point updates.`,
w:["Loop over l..r for each add: O(n) per update.","Store a difference array in a Fenwick tree: range add = two point updates, and a point value = a prefix sum.",["add(l, v) and add(r + 1, −v) in the Fenwick tree.","get(i) = prefix sum up to i.","Fenwick: i += i & −i to update, i −= i & −i to sum (1-based)."],"Make the tree one longer than needed so r + 1 = n is a valid index."]});
PRAC("dsa.segtree", {lc:["range-sum-query-mutable","count-of-smaller-numbers-after-self","reverse-pairs","count-of-range-sum","falling-squares","the-skyline-problem"], q:[
["When do you need a segment tree instead of prefix sums?", "When the array changes between queries. Prefix sums need O(n) to rebuild after an update; a segment tree or Fenwick tree handles both updates and range queries in O(log n)."],
["Segment tree vs Fenwick tree: what can each do?", "Fenwick: short code, prefix sums with point updates (and range updates with tricks), needs an invertible operation like +. Segment tree: any associative operation (min, max, gcd), range queries, and lazy propagation for range updates; more code."],
["How much memory does a segment tree use?", "O(n): an iterative tree uses 2n slots; a recursive one is usually allocated with 4n to be safe."],
["What is lazy propagation?", "For range updates (add v to [l, r]), store a pending update at the covering nodes instead of pushing it to every leaf, and push it down only when a query or update needs the children. Keeps range updates at O(log n)."],
["Count smaller numbers after self with a Fenwick tree: what does the tree index?", "Value ranks (after coordinate compression). Walk from right to left: query how many values with smaller rank have been added, then add the current rank."],
]});

// ---------- dsa.patterns ----------
PRAC("dsa.patterns", {lc:["two-sum","valid-parentheses","longest-substring-without-repeating-characters","merge-intervals","number-of-islands","kth-largest-element-in-an-array","coin-change","course-schedule","word-search","lru-cache","trapping-rain-water","median-of-two-sorted-arrays"], q:[
["\"Find a pair with sum k in an unsorted array\" vs \"in a sorted array\": which patterns and costs?", "Unsorted: a hash map of seen values, O(n) time and space. Sorted: two pointers from both ends, O(n) time, O(1) space."],
["\"Shortest\" in a problem: which patterns should you consider first?", "Unweighted graph or grid → BFS. Weighted non-negative → Dijkstra. Shortest subarray with a condition on positives → sliding window. Fewest steps with choices and overlapping states → DP."],
["When is sorting the key first step, and what does it cost?", "Intervals, two pointers on pairs/triplets, greedy scheduling, grouping duplicates, and canonical keys (anagrams). It costs O(n log n), which is fine unless an O(n) hash solution exists."],
["A problem asks for \"all possible\" results. What pattern, and what's the usual complexity?", "Backtracking (generate and prune). Usually exponential: 2ⁿ for subsets, n! for permutations; check constraints (n ≤ 20) to confirm it's acceptable."],
["How do you choose between a heap and sorting for \"top k\"?", "If you need the top k once and n is small, sorting is simplest. If k ≪ n, or data streams in, a size-k heap is O(n log k) with O(k) memory. Quickselect gives O(n) average if order inside the top k doesn't matter."],
], x:[
["Mixed pattern review", "Without coding, write the pattern, data structure and Big-O for each: (1) Longest subarray with sum ≤ k (all positive). (2) First non-repeating character in a string. (3) Minimum cost to connect all cities. (4) Number of ways to decode a digit string. (5) Next greater element for every item. (6) Detect a cycle in a linked list. (7) Find all words from a dictionary in a letter grid. (8) Schedule the most non-overlapping meetings.", "(1) Sliding window, O(n). (2) Counter (hash map) then a second pass, O(n). (3) Minimum spanning tree: Kruskal with union-find, O(E log E). (4) 1-D DP like climbing stairs, O(n). (5) Monotonic stack, O(n). (6) Fast/slow pointers, O(n) time, O(1) space. (7) Trie + DFS backtracking. (8) Greedy, sort by end time, O(n log n)."],
]});

// ---------- dsa.fastslow ----------
P({id:"dx3",tp:"ll",c:"dsa.fastslow",t:"Find the duplicate number",d:"M",pr:2,lc:"find-the-duplicate-number",p:`nums has n + 1 integers, each between 1 and n, and exactly one value repeats (possibly many times). Find it in O(n) time and O(1) extra space, without changing nums. (Treat i → nums[i] as a linked list: the duplicate is where the cycle starts.)`,
sig:"find_duplicate(nums)",
T:[["find_duplicate([1, 3, 4, 2, 2])","2"],["find_duplicate([3, 1, 3, 4, 2])","3"],["find_duplicate([2, 2, 2, 2, 2])","2"],["find_duplicate([1, 1])","1"]],
h:[`Phase 1: slow = nums[slow], fast = nums[nums[fast]] until they meet.`,`Phase 2: restart one pointer at index 0; move both one step at a time; they meet at the cycle start.`],
sol:R`def find_duplicate(nums):
    slow = fast = 0
    while True:
        slow = nums[slow]
        fast = nums[nums[fast]]
        if slow == fast:
            break
    slow = 0
    while slow != fast:
        slow = nums[slow]
        fast = nums[fast]
    return slow`,why:`Floyd's cycle detection finds a cycle's start with two pointers and no extra memory.`,
w:["A set of seen numbers: O(n) extra space. Sorting changes the input.","Index 0 is never a value, so following i → nums[i] from 0 enters a cycle, and two indexes point at the duplicate value: that's the cycle's entrance.",["Phase 1: move slow one step and fast two steps until they meet.","Phase 2: reset slow to 0; move both one step until they meet.","The meeting point is the duplicate."],"Start both pointers at index 0, not at nums[0]."]});
P({id:"dx4",tp:"ll",c:"dsa.fastslow",t:"Cycle length in a sequence",d:"M",pr:3,p:`Starting from x0, a sequence repeats x = f(x) where f is given as a dict. Every sequence eventually loops. Return (mu, lam): the index where the loop starts and the loop's length. Use Floyd's algorithm (O(1) extra memory).`,
sig:"cycle_info(f, x0)",
T:[["cycle_info({0: 1, 1: 2, 2: 3, 3: 1}, 0)","(1, 3)"],["cycle_info({5: 5}, 5)","(0, 1)"],["cycle_info({1: 2, 2: 3, 3: 4, 4: 5, 5: 3}, 1)","(2, 3)"]],
h:[`Find a meeting point with slow/fast, then find mu by restarting one pointer at x0.`,`lam: from the cycle start, step until you return to it.`],
sol:R`def cycle_info(f, x0):
    slow, fast = f[x0], f[f[x0]]
    while slow != fast:
        slow, fast = f[slow], f[f[fast]]
    mu, slow = 0, x0
    while slow != fast:
        slow, fast = f[slow], f[fast]
        mu += 1
    lam, fast = 1, f[slow]
    while fast != slow:
        fast = f[fast]
        lam += 1
    return mu, lam`,why:`The same algorithm detects loops in linked lists, random number generators and iterated functions (happy numbers).`,
w:["Store every value seen with its index in a dict: O(n) memory.","Floyd: the hare moves twice as fast as the tortoise, so they meet inside the loop. Restarting one at the beginning and moving both at the same speed makes them meet at the loop's start.",["Phase 1: slow = f(slow), fast = f(f(fast)) until equal.","Phase 2: slow = x0; step both by one until equal, counting mu.","Phase 3: walk around the loop from there counting lam."],"mu counts steps from x0, so a self-loop at the start gives mu = 0."]});
PRAC("dsa.fastslow", {lc:["middle-of-the-linked-list","linked-list-cycle","happy-number","palindrome-linked-list","linked-list-cycle-ii","find-the-duplicate-number","reorder-list"], q:[
["Why must the fast pointer eventually meet the slow one if there's a cycle?", "Once both are in the cycle, the fast pointer gains one step on the slow pointer per move, so the gap shrinks by one each time and must reach zero within one loop length."],
["Explain why restarting one pointer at the head finds the cycle's start.", "If the head-to-start distance is μ and they met k steps into the cycle of length λ, then μ + k is a multiple of λ. Moving μ more steps from the meeting point lands exactly at the start, the same as moving μ steps from the head."],
["How do you find the middle of a linked list in one pass?", "Move slow one step and fast two steps; when fast reaches the end (fast is None or fast.next is None), slow is at the middle (the second middle for even lengths)."],
["Palindrome linked list in O(1) space: list the steps.", "Find the middle with slow/fast, reverse the second half, compare the two halves node by node, and (politely) reverse the second half back."],
["Where else does Floyd's algorithm show up?", "Detecting cycles in iterated functions (happy numbers, pseudo-random generators), finding duplicates in arrays treated as functions, and Pollard's rho factorisation algorithm."],
]});

// ---------- dsa.quickselect ----------
P({id:"dx5",tp:"sort",c:"dsa.quickselect",t:"k-th smallest with quickselect",d:"M",pr:2,p:`Return the k-th smallest element (k is 1-based) in O(n) average time using quickselect: partition around a pivot and recurse into only one side. Don't sort.`,
sig:"kth_smallest(nums, k)",
T:[["kth_smallest([7, 10, 4, 3, 20, 15], 3)","7"],["kth_smallest([1], 1)","1"],["kth_smallest([5, 5, 5, 1], 2)","5"],["kth_smallest(list(range(1000, 0, -1)), 10)","10"]],
h:[`Split into less, equal and greater than the pivot.`,`If k ≤ len(less), recurse left; if k ≤ len(less) + len(equal), it's the pivot; otherwise recurse right with a smaller k.`],
sol:R`import random

def kth_smallest(nums, k):
    pivot = random.choice(nums)
    less = [x for x in nums if x < pivot]
    equal = [x for x in nums if x == pivot]
    if k <= len(less):
        return kth_smallest(less, k)
    if k <= len(less) + len(equal):
        return pivot
    greater = [x for x in nums if x > pivot]
    return kth_smallest(greater, k - len(less) - len(equal))`,why:`Average O(n) because each step keeps about half the data; a random pivot makes the O(n²) worst case very unlikely.`,
w:["Sort and index: O(n log n).","Partition like quicksort, but recurse into only the side that contains the k-th element.",["Pick a random pivot; split into less, equal, greater.","k ≤ |less| → recurse on less.","k ≤ |less| + |equal| → the pivot is the answer.","Otherwise recurse on greater with k reduced by |less| + |equal|."],"Grouping equal values stops endless recursion when many values repeat."]});
P({id:"dx6",tp:"sort",c:"dsa.quickselect",t:"Median of an unsorted list",d:"M",pr:3,p:`Return the median: the middle value for odd length, the average of the two middle values (as a float) for even length. Use selection, not sorting.`,
sig:"median(nums)",
T:[["median([3, 1, 2])","2"],["median([4, 1, 3, 2])","2.5"],["median([7])","7"],["median([5, 5, 1, 9])","5.0"]],
h:[`Write a select(nums, k) helper (quickselect).`,`Even length: average select(n // 2) and select(n // 2 + 1).`],
sol:R`import random

def select(nums, k):
    pivot = random.choice(nums)
    less = [x for x in nums if x < pivot]
    equal = [x for x in nums if x == pivot]
    if k <= len(less):
        return select(less, k)
    if k <= len(less) + len(equal):
        return pivot
    return select([x for x in nums if x > pivot], k - len(less) - len(equal))

def median(nums):
    n = len(nums)
    if n % 2:
        return select(nums, n // 2 + 1)
    return (select(nums, n // 2) + select(nums, n // 2 + 1)) / 2`,why:`Selection algorithms find order statistics (median, percentiles) faster than sorting.`,
w:["sorted(nums)[n // 2]: O(n log n).","Use quickselect for the middle element(s).",["select(nums, k) = k-th smallest via quickselect.","Odd n: select(n // 2 + 1).","Even n: average select(n // 2) and select(n // 2 + 1)."],"k is 1-based in this helper."]});
PRAC("dsa.quickselect", {lc:["kth-largest-element-in-an-array","k-closest-points-to-origin","top-k-frequent-elements","find-k-closest-elements","kth-smallest-element-in-a-sorted-matrix","wiggle-sort-ii"], q:[
["Quickselect's average and worst-case time? How do you avoid the worst case?", "Average O(n), worst O(n²) when pivots are consistently bad (e.g. always the smallest). Choose a random pivot, or median-of-medians for a guaranteed O(n) (rarely used in practice)."],
["Quickselect vs heap for \"k-th largest\": trade-offs.", "Quickselect: O(n) average, but needs all data in memory and reorders it. Heap of size k: O(n log k), works on streams, and doesn't modify the input; better when data arrives over time."],
["After quickselect for the k-th smallest, what do you know about the other elements?", "Everything to the left of position k is ≤ it and everything to the right is ≥ it (in the in-place version). So you also get the k smallest elements, unordered, for free."],
["What's the Lomuto vs Hoare partition difference?", "Lomuto uses one pointer and the last element as pivot; simple but more swaps and poor on many duplicates. Hoare uses two pointers moving inward; fewer swaps. Three-way partitioning (less/equal/greater) handles duplicates best."],
["Where are selection algorithms used in practice?", "Computing medians and percentiles (latency p50/p99 over a batch), nth_element in C++, picking the top results before a final sort in search engines."],
]});

// ---------- dsa.twoheaps ----------
P({id:"dx7",tp:"heap",c:"dsa.twoheaps",t:"Sliding window median",d:"H",pr:3,lc:"sliding-window-median",p:`Return the median of every window of size k as floats. (Two heaps work with lazy deletion; for this practice a sorted window maintained with <code>bisect</code> is also accepted: explain why it's O(n·k).)`,
sig:"window_medians(nums, k)",
T:[["window_medians([1, 3, -1, -3, 5, 3, 6, 7], 3)","[1.0, -1.0, -1.0, 3.0, 5.0, 6.0]"],["window_medians([1, 2, 3, 4], 2)","[1.5, 2.5, 3.5]"],["window_medians([5], 1)","[5.0]"]],
h:[`Keep the current window sorted: insort the new value, remove the outgoing value with bisect + del.`,`Median from the middle one or two elements.`],
sol:R`import bisect

def window_medians(nums, k):
    win = sorted(nums[:k])
    out = []
    def med():
        return float(win[k // 2]) if k % 2 else (win[k // 2 - 1] + win[k // 2]) / 2
    out.append(med())
    for i in range(k, len(nums)):
        del win[bisect.bisect_left(win, nums[i - k])]
        bisect.insort(win, nums[i])
        out.append(med())
    return out`,why:`The sorted-window version is simple and O(n·k) because list insert/delete shift elements. Two heaps with lazy deletion achieve O(n log k).`,
w:["Sort every window: O(n·k log k).","Keep one sorted window and update it by one removal and one insertion per step.",["win = sorted(nums[:k]).","Median: middle element (odd k) or average of the two middles.","Each step: delete the outgoing value (bisect_left finds it), insort the incoming value, record the median."],"Return floats, even for odd k."]});
P({id:"dx8",tp:"heap",c:"dsa.twoheaps",t:"IPO: maximise capital",d:"H",pr:3,lc:"ipo",p:`You start with capital w and may finish at most k projects. Project i needs capital[i] to start and adds profits[i] to your capital when done. Return the maximum final capital.`,
sig:"max_capital(k, w, profits, capital)",
T:[["max_capital(2, 0, [1, 2, 3], [0, 1, 1])","4"],["max_capital(3, 0, [1, 2, 3], [0, 1, 2])","6"],["max_capital(1, 0, [5], [1])","0"],["max_capital(10, 2, [1, 1], [0, 0])","4"]],
h:[`Sort projects by required capital. A pointer adds every affordable project's profit to a max-heap.`,`Each round, take the most profitable affordable project.`],
sol:R`import heapq

def max_capital(k, w, profits, capital):
    projects = sorted(zip(capital, profits))
    heap, i = [], 0
    for _ in range(k):
        while i < len(projects) and projects[i][0] <= w:
            heapq.heappush(heap, -projects[i][1])
            i += 1
        if not heap:
            break
        w -= heapq.heappop(heap)
    return w`,why:`Two structures: a sorted list (or min-heap) of locked projects by cost, and a max-heap of unlocked ones by profit.`,
w:["Each round scan every project for the best affordable one: O(k·n).","Unlock projects in order of required capital; always do the most profitable unlocked one.",["Sort projects by capital.","Each round: push the profits of all newly affordable projects onto a max-heap (negated).","Pop the best profit and add it to w; stop if nothing is affordable."],"Stop early when no project is affordable."]});
PRAC("dsa.twoheaps", {lc:["find-median-from-data-stream","ipo","find-right-interval","sliding-window-median"], q:[
["Running median: what goes in each heap, and what invariant do you keep?", "A max-heap holds the smaller half, a min-heap the larger half. Invariants: every element in the low heap ≤ every element in the high heap, and their sizes differ by at most one."],
["After adding a number to the running-median structure, how do you rebalance?", "Push to the low heap, move the low heap's max to the high heap (keeps order), and if the high heap becomes bigger, move its min back. Median = top of the bigger heap, or the average of both tops."],
["Why do two heaps need \"lazy deletion\" for a sliding window median?", "heapq can't remove an arbitrary element efficiently. Record outgoing elements in a dict and only discard them when they reach the top of a heap, adjusting size counters to keep the balance correct."],
["Why does Python need a trick for a max-heap?", "heapq only implements a min-heap. Store negated values in the max-heap (push −x, and negate again when reading)."],
["Give a real use for a streaming median.", "Monitoring latency (median response time over the last N requests), sensor smoothing that ignores outliers better than a mean, and median house prices updated as listings arrive."],
]});

// ---------- dsa.shortest ----------
P({id:"dx9",tp:"graph",c:"dsa.shortest",t:"Cheapest flight with at most k stops",d:"M",pr:2,lc:"cheapest-flights-within-k-stops",p:`Flights are (from, to, price). Return the cheapest price from src to dst using at most k stops (k + 1 flights), or -1. Use Bellman–Ford limited to k + 1 rounds.`,
sig:"cheapest(n, flights, src, dst, k)",
T:[["cheapest(4, [(0, 1, 100), (1, 2, 100), (2, 0, 100), (1, 3, 600), (2, 3, 200)], 0, 3, 1)","700"],["cheapest(3, [(0, 1, 100), (1, 2, 100), (0, 2, 500)], 0, 2, 1)","200"],["cheapest(3, [(0, 1, 100), (1, 2, 100), (0, 2, 500)], 0, 2, 0)","500"],["cheapest(2, [], 0, 1, 3)","-1"]],
h:[`dist[src] = 0. Repeat k + 1 times: copy dist, relax every flight using the OLD distances.`,`Copying makes each round add at most one flight.`],
sol:R`def cheapest(n, flights, src, dst, k):
    INF = float("inf")
    dist = [INF] * n
    dist[src] = 0
    for _ in range(k + 1):
        new = dist[:]
        for u, v, p in flights:
            if dist[u] + p < new[v]:
                new[v] = dist[u] + p
        dist = new
    return -1 if dist[dst] == INF else dist[dst]`,why:`Bellman–Ford's i-th round finds shortest paths using at most i edges, which is exactly the stop limit.`,
w:["Dijkstra by price alone can pick a cheap path with too many stops.","Bellman–Ford in rounds: after round i, dist holds the cheapest prices using at most i flights.",["dist = [inf] × n; dist[src] = 0.","Repeat k + 1 times: new = dist copy; for each flight, relax new[v] using dist[u].","dist = new. Answer dist[dst] or −1."],"Relaxing from the copy you're updating lets one round chain several flights."]});
P({id:"dx10",tp:"graph",c:"dsa.shortest",t:"All-pairs shortest paths",d:"M",pr:3,p:`Given n cities and weighted undirected roads, return the city that can reach the fewest other cities within distance <code>limit</code>; on a tie, the city with the largest number. Use Floyd–Warshall.`,
sig:"fewest_neighbours(n, roads, limit)",
T:[["fewest_neighbours(4, [(0, 1, 3), (1, 2, 1), (1, 3, 4), (2, 3, 1)], 4)","3"],["fewest_neighbours(5, [(0, 1, 2), (0, 4, 8), (1, 2, 3), (1, 4, 2), (2, 3, 1), (3, 4, 1)], 2)","0"],["fewest_neighbours(2, [], 5)","1"]],
h:[`d[i][j] starts as the road weight (inf if none, 0 on the diagonal).`,`For each middle city m, for each i, j: d[i][j] = min(d[i][j], d[i][m] + d[m][j]).`],
sol:R`def fewest_neighbours(n, roads, limit):
    INF = float("inf")
    d = [[0 if i == j else INF for j in range(n)] for i in range(n)]
    for u, v, w in roads:
        d[u][v] = d[v][u] = min(d[u][v], w)
    for m in range(n):
        for i in range(n):
            for j in range(n):
                if d[i][m] + d[m][j] < d[i][j]:
                    d[i][j] = d[i][m] + d[m][j]
    best, ans = INF, -1
    for i in range(n):
        cnt = sum(1 for j in range(n) if j != i and d[i][j] <= limit)
        if cnt <= best:
            best, ans = cnt, i
    return ans`,why:`Floyd–Warshall is O(n³) and finds every pair's shortest distance; great for small dense graphs.`,
w:["Run Dijkstra from every city: also fine, O(n · E log n).","Floyd–Warshall: allow each city in turn as a possible middle stop and improve every pair.",["Build d with road weights, 0 on the diagonal, inf elsewhere.","For m, then i, then j: d[i][j] = min(d[i][j], d[i][m] + d[m][j]).","Count reachable cities within limit; keep the smallest count, preferring the larger city on ties (≤)."],"The middle-city loop must be the outermost."]});
PRAC("dsa.shortest", {lc:["network-delay-time","cheapest-flights-within-k-stops","path-with-maximum-probability","find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance","shortest-path-in-binary-matrix","shortest-path-visiting-all-nodes"], q:[
["Pick the algorithm: (a) unweighted grid, (b) non-negative weights, (c) negative weights, (d) all pairs on 300 nodes, (e) a DAG.", "(a) BFS. (b) Dijkstra. (c) Bellman–Ford (detects negative cycles). (d) Floyd–Warshall, O(n³) ≈ 2.7×10⁷. (e) Relax edges in topological order, O(V + E), works with negative weights."],
["How does Bellman–Ford detect a negative cycle?", "Run V − 1 rounds of relaxing every edge. Then do one more round: if any distance still decreases, a negative cycle is reachable (distances could go down forever)."],
["Why does Floyd–Warshall's loop order matter?", "The middle node m must be the outermost loop: after processing m, d[i][j] is the shortest path using only nodes 0..m as intermediates. Putting m inside breaks that invariant."],
["What is A* and how does it relate to Dijkstra?", "A* is Dijkstra with a heuristic: it orders the queue by distance so far + an estimate of the distance to the goal (e.g. straight-line distance on a map). With an admissible heuristic it's still optimal and explores far fewer nodes."],
["Shortest path in a DAG with negative edges: why is this easy?", "No cycles means a topological order exists; process nodes in that order and relax their outgoing edges once. Every path is considered in order, so one pass suffices."],
]});

// ---------- dsa.mst ----------
P({id:"dx11",tp:"graph",c:"dsa.mst",t:"Connect all points (Prim)",d:"M",pr:2,lc:"min-cost-to-connect-all-points",p:`Return the minimum total cost to connect all points, where connecting two points costs their Manhattan distance |x1 − x2| + |y1 − y2|.`,
sig:"min_cost_connect(points)",
T:[["min_cost_connect([(0, 0), (2, 2), (3, 10), (5, 2), (7, 0)])","20"],["min_cost_connect([(3, 12), (-2, 5), (-4, 1)])","18"],["min_cost_connect([(0, 0)])","0"]],
h:[`Prim: grow a tree from point 0; keep for every outside point its cheapest distance to the tree.`,`Each step, add the outside point with the smallest distance and update the others. O(n²), good for a complete graph.`],
sol:R`def min_cost_connect(points):
    n = len(points)
    INF = float("inf")
    best = [INF] * n
    best[0] = 0
    in_tree = [False] * n
    total = 0
    for _ in range(n):
        u = min((i for i in range(n) if not in_tree[i]), key=lambda i: best[i])
        in_tree[u] = True
        total += best[u]
        for v in range(n):
            if not in_tree[v]:
                d = abs(points[u][0] - points[v][0]) + abs(points[u][1] - points[v][1])
                if d < best[v]:
                    best[v] = d
    return total`,why:`For a complete graph with n² edges, the array version of Prim (O(n²)) beats sorting all edges for Kruskal (O(n² log n)).`,
w:["Kruskal over all n² edges: O(n² log n), also accepted.","Prim: repeatedly add the outside point that's cheapest to attach to the current tree.",["best[i] = cheapest known cost to attach i; best[0] = 0.","n times: pick the cheapest point not in the tree, add its cost.","Update best[v] for every outside point with its distance to the new point."],"Use Manhattan distance, not Euclidean."]});
P({id:"dx12",tp:"graph",c:"dsa.mst",t:"Kruskal's minimum spanning tree",d:"M",pr:3,p:`Given n nodes and weighted undirected edges (u, v, w), return the total weight of a minimum spanning tree, or -1 if the graph is disconnected. Use Kruskal with union-find.`,
sig:"mst_weight(n, edges)",
T:[["mst_weight(4, [(0, 1, 1), (1, 2, 2), (2, 3, 1), (0, 3, 4), (0, 2, 3)])","4"],["mst_weight(3, [(0, 1, 5)])","-1"],["mst_weight(1, [])","0"],["mst_weight(3, [(0, 1, 2), (1, 2, 2), (0, 2, 2)])","4"]],
h:[`Sort edges by weight. Add an edge if its ends are in different components.`,`Count added edges: a spanning tree needs n − 1.`],
sol:R`def mst_weight(n, edges):
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    total = used = 0
    for u, v, w in sorted(edges, key=lambda e: e[2]):
        ru, rv = find(u), find(v)
        if ru != rv:
            parent[ru] = rv
            total += w
            used += 1
    return total if used == n - 1 else -1`,why:`Kruskal is greedy: the cheapest edge that doesn't form a cycle is always safe to take (the cut property).`,
w:["","Sort edges by weight and take each one that connects two different components.",["parent = list(range(n)); find with path compression.","For each edge in weight order: if find(u) != find(v), union them and add w.","If fewer than n − 1 edges were used, the graph is disconnected: return −1."],"A single node needs 0 edges and has weight 0."]});
PRAC("dsa.mst", {lc:["min-cost-to-connect-all-points","find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree"], q:[
["What is a minimum spanning tree, and how many edges does it have?", "A subset of edges connecting all V nodes with no cycles and the smallest total weight. A tree on V nodes always has exactly V − 1 edges."],
["Kruskal vs Prim: when do you pick each?", "Kruskal (sort edges + union-find, O(E log E)) suits sparse graphs given as an edge list. Prim (grow from a node with a heap, O(E log V), or O(V²) with an array) suits dense graphs or adjacency lists."],
["Why is it always safe to add the cheapest edge crossing a cut?", "The cut property: any spanning tree must cross the cut somewhere; replacing that crossing edge with the cheapest one never increases the total, so some MST contains the cheapest crossing edge."],
["Is the minimum spanning tree unique?", "Only if all edge weights are distinct. With equal weights there can be several MSTs with the same total weight."],
["Give two real uses of MSTs.", "Designing the cheapest network that connects sites (cables, pipes, roads), clustering (remove the most expensive MST edges to split into groups), and approximation algorithms for the travelling salesman problem."],
]});

// ---------- dsa.strmatch ----------
P({id:"dx13",tp:"strings",c:"dsa.strmatch",t:"KMP: first occurrence",d:"M",pr:2,lc:"find-the-index-of-the-first-occurrence-in-a-string",p:`Return the index of the first occurrence of pattern in text, or -1, in O(n + m) using the KMP prefix function. An empty pattern matches at 0.`,
sig:"kmp_find(text, pattern)",
T:[["kmp_find('sadbutsad', 'sad')","0"],["kmp_find('leetcode', 'leeto')","-1"],["kmp_find('aaaaab', 'aab')","3"],["kmp_find('abc', '')","0"],["kmp_find('abababca', 'ababca')","2"]],
h:[`lps[i] = length of the longest proper prefix of pattern[:i + 1] that is also a suffix.`,`On a mismatch, don't restart: fall back to j = lps[j − 1].`],
sol:R`def kmp_find(text, pattern):
    if not pattern:
        return 0
    m = len(pattern)
    lps = [0] * m
    j = 0
    for i in range(1, m):
        while j and pattern[i] != pattern[j]:
            j = lps[j - 1]
        if pattern[i] == pattern[j]:
            j += 1
        lps[i] = j
    j = 0
    for i, ch in enumerate(text):
        while j and ch != pattern[j]:
            j = lps[j - 1]
        if ch == pattern[j]:
            j += 1
            if j == m:
                return i - m + 1
    return -1`,why:`KMP never moves backwards in the text, so the worst case is linear (naive matching is O(n·m) on inputs like aaaa…ab).`,
w:["Check every start position: O(n·m) worst case.","Precompute, for each prefix of the pattern, how much of it can be reused after a mismatch (the lps array). The text pointer never goes back.",["Build lps with a pointer j: on mismatch j = lps[j − 1]; on match j += 1; lps[i] = j.","Scan the text the same way; when j reaches m, return i − m + 1."],"Use while (not if) for the fallback: several fallbacks may be needed."]});
P({id:"dx14",tp:"strings",c:"dsa.strmatch",t:"Repeated DNA sequences",d:"M",pr:3,lc:"repeated-dna-sequences",p:`Return all 10-letter substrings that occur more than once in a DNA string (letters A, C, G, T), sorted. Use a rolling hash (base 4) so each window is O(1).`,
sig:"repeated_dna(s)",
T:[["repeated_dna('AAAAACCCCCAAAAACCCCCCAAAAAGGGTTT')","['AAAAACCCCC', 'CCCCCAAAAA']"],["repeated_dna('AAAAAAAAAAAAA')","['AAAAAAAAAA']"],["repeated_dna('ACGT')","[]"]],
h:[`Map A, C, G, T to 0..3. h = (h × 4 + code) and drop the oldest digit with a mask or by subtracting code × 4⁹.`,`Track hashes seen once and those already reported.`],
sol:R`def repeated_dna(s):
    code = {"A": 0, "C": 1, "G": 2, "T": 3}
    L, h = 10, 0
    mask = (1 << (2 * L)) - 1
    seen, found = set(), set()
    for i, ch in enumerate(s):
        h = ((h << 2) | code[ch]) & mask
        if i >= L - 1:
            if h in seen:
                found.add(s[i - L + 1:i + 1])
            else:
                seen.add(h)
    return sorted(found)`,why:`A rolling hash updates in O(1) per step; 2 bits per letter fit a 10-letter window exactly in 20 bits, so there are no collisions.`,
w:["Put every 10-letter slice in a set: O(10·n), fine here, but the rolling hash is the technique being practised.","Treat the window as a base-4 number; sliding adds a digit on the right and drops one on the left.",["h = ((h << 2) | code) & mask, with mask = 2²⁰ − 1.","Once the window is full: if h was seen, add the substring to found; else add h to seen.","Return sorted(found)."],"Report each repeated sequence once."]});
PRAC("dsa.strmatch", {lc:["rotate-string","find-the-index-of-the-first-occurrence-in-a-string","repeated-substring-pattern","repeated-dna-sequences","longest-happy-prefix","shortest-palindrome","longest-duplicate-substring"], q:[
["Why is naive string matching O(n·m) in the worst case?", "For each of n start positions it may compare up to m characters before failing, e.g. text \"aaaa…a\" and pattern \"aaa…ab\"."],
["What does the KMP lps (prefix-function) array store, for \"ababca\"?", "For each position, the length of the longest proper prefix that's also a suffix: a=0, ab=0, aba=1, abab=2, ababc=0, ababca=1 → [0, 0, 1, 2, 0, 1]."],
["How does Rabin–Karp use hashing, and what's the catch?", "Compare a rolling hash of each text window with the pattern's hash in O(1); only compare characters when hashes match. Collisions can cause extra comparisons (or false positives if you skip the check); use a large modulus or double hashing."],
["Check if s2 is a rotation of s1 in one line. Why does it work?", "<code>len(s1) == len(s2) and s2 in s1 + s1</code>. Every rotation of s1 appears as a substring of s1 concatenated with itself."],
["Where is string matching used in real software?", "grep and editor search, plagiarism and duplicate detection (rolling hashes, as in rsync and content-defined chunking), DNA sequence analysis, intrusion-detection systems scanning packets for signatures (Aho–Corasick for many patterns)."],
]});

// ---------- dsa.knapsack ----------
P({id:"dx15",tp:"dp",c:"dsa.knapsack",t:"Coin change II (count ways)",d:"M",pr:2,lc:"coin-change-ii",p:`Return the number of combinations of coins (unlimited supply of each) that make up amount. Order doesn't matter: 1+2 and 2+1 are the same.`,
sig:"count_ways(amount, coins)",
T:[["count_ways(5, [1, 2, 5])","4"],["count_ways(3, [2])","0"],["count_ways(0, [7])","1"],["count_ways(10, [10])","1"]],
h:[`dp[a] = ways to make a; dp[0] = 1.`,`Coins in the OUTER loop, amounts ascending inside (unbounded: a coin can be reused).`],
sol:R`def count_ways(amount, coins):
    dp = [1] + [0] * amount
    for c in coins:
        for a in range(c, amount + 1):
            dp[a] += dp[a - c]
    return dp[amount]`,why:`Unbounded knapsack loops capacity upward; coins outside the amount loop count combinations, not permutations.`,
w:["Recursion over coins and amounts: exponential without memoisation.","dp[a] = number of ways to make amount a using the coins processed so far.",["dp = [1] + [0] × amount.","For each coin c: for a from c to amount: dp[a] += dp[a − c].","Return dp[amount]."],"Swapping the loops counts orderings (permutations) instead."]});
P({id:"dx16",tp:"dp",c:"dsa.knapsack",t:"Target sum",d:"M",pr:2,lc:"target-sum",p:`Put + or − in front of each number so the expression equals target. Return the number of ways. (Hint: it reduces to counting subsets with a given sum: 0/1 knapsack.)`,
sig:"target_ways(nums, target)",
T:[["target_ways([1, 1, 1, 1, 1], 3)","5"],["target_ways([1], 1)","1"],["target_ways([1], 2)","0"],["target_ways([0, 0, 1], 1)","4"]],
h:[`If P is the sum of the + numbers, then P − (total − P) = target, so P = (total + target) / 2.`,`Count subsets summing to P; loop capacity DOWNWARD (each number used once).`],
sol:R`def target_ways(nums, target):
    total = sum(nums)
    if abs(target) > total or (total + target) % 2:
        return 0
    want = (total + target) // 2
    dp = [1] + [0] * want
    for x in nums:
        for s in range(want, x - 1, -1):
            dp[s] += dp[s - x]
    return dp[want]`,why:`Rewriting the problem algebraically turns a 2ⁿ search into an O(n · sum) knapsack.`,
w:["Try every +/− assignment: 2ⁿ.","The positive numbers must sum to P = (total + target) / 2, so count subsets with that sum (0/1 knapsack).",["If |target| > total or (total + target) is odd: return 0.","dp[0] = 1; for each x, for s from want down to x: dp[s] += dp[s − x].","Return dp[want]."],"Zeros double the count (+0 and −0 are different signs); the downward loop handles them correctly."]});
PRAC("dsa.knapsack", {lc:["partition-equal-subset-sum","target-sum","coin-change","coin-change-ii","last-stone-weight-ii","ones-and-zeroes","combination-sum-iv","perfect-squares"], q:[
["0/1 vs unbounded knapsack: what single change in the 1-D loop switches between them?", "The direction of the capacity loop. 0/1: loop capacity downward so each item is used at most once. Unbounded: loop upward so dp[c − w] may already include the same item."],
["Partition equal subset sum is a knapsack. What are the items, capacity and value?", "Items are the numbers, capacity is total / 2, and the question is boolean: can a subset fill the capacity exactly? (It's impossible if the total is odd.)"],
["What's the time complexity of knapsack DP, and why is it called \"pseudo-polynomial\"?", "O(n × W), where W is the capacity. It's polynomial in the numeric value of W, not in the number of bits needed to write W, so a huge W makes it slow."],
["Combination sum IV counts sequences (order matters). How does the loop order differ from coin change II?", "Put amounts in the outer loop and items inside: for each amount, try every item as the last one. That counts each ordering separately."],
["Give two real problems that are knapsacks in disguise.", "Choosing features or projects to maximise value within a budget, packing cargo by weight, allocating ad spend, and selecting tests to run within a time limit."],
]});
