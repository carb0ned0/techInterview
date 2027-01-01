// Ladder problems for the DSA lessons: each lesson gets a Warm-up (Easy), a Core (Medium) and a
// Challenge (Hard). These fill the missing steps.

// ---------- Warm-ups (Easy) ----------
P({id:"lx1",tp:"arrays",c:"dsa.hashing",t:"Jewels and stones",d:"E",pr:1,p:`<code>jewels</code> is a string of distinct letters that are jewels; <code>stones</code> is a string of stones you have. Return how many of your stones are jewels. Letters are case-sensitive. Put the jewels in a set so each check is O(1).`,
sig:"count_jewels(jewels, stones)",st:R`def count_jewels(jewels, stones):
    pass`,
T:[["count_jewels('aA', 'aAAbbbb')","3"],["count_jewels('z', 'ZZ')","0"],["count_jewels('', 'abc')","0"],["count_jewels('abc', '')","0"]],
h:["j = set(jewels); return sum(1 for s in stones if s in j)."],
sol:R`def count_jewels(jewels, stones):
    j = set(jewels)
    return sum(1 for s in stones if s in j)`,
why:`Turning the "is it in there?" check into a set lookup is the first hashing reflex.`,
w:["For each stone, scan the jewels string: O(n·m).","A set makes each check O(1).",["Build a set of jewels","Count stones in the set"],"Lowercasing: 'a' and 'A' are different here."]});

P({id:"lx2",tp:"sort",c:"dsa.sort",t:"Insertion sort, counting the shifts",d:"E",pr:1,p:`Write insertion sort yourself: take items left to right and slide each one left past bigger items until it's in place. Return <code>(sorted_list, shifts)</code>, where shifts counts how many times an item moved one place to the right. Don't modify the input.`,
sig:"insertion_sort(a)",st:R`def insertion_sort(a):
    pass`,
T:[["insertion_sort([3, 1, 2])","([1, 2, 3], 2)"],["insertion_sort([1, 2, 3])","([1, 2, 3], 0)"],["insertion_sort([3, 2, 1])","([1, 2, 3], 3)"],["insertion_sort([])","([], 0)"],["insertion_sort([2, 2, 1])","([1, 2, 2], 2)"]],
h:["For i from 1: key = a[i]; j = i − 1; while j ≥ 0 and a[j] > key: a[j + 1] = a[j]; j −= 1; shifts += 1."],
sol:R`def insertion_sort(a):
    a, shifts = a[:], 0
    for i in range(1, len(a)):
        key, j = a[i], i - 1
        while j >= 0 and a[j] > key:
            a[j + 1] = a[j]
            j -= 1
            shifts += 1
        a[j + 1] = key
    return a, shifts`,
why:`The shift count equals the number of inversions, which shows why insertion sort is fast on nearly sorted data and O(n²) on reversed data.`,
w:["Call sorted().","Slide each item left into place.",["Copy the list","Hold the key","Shift bigger items right","Drop the key in the gap"],"Using >= makes equal items swap (no longer stable)."]});

P({id:"lx3",tp:"graph",c:"dsa.topo",t:"Is this order valid?",d:"E",pr:1,p:`<code>edges</code> is a list of <code>(a, b)</code> meaning "a must come before b". Return whether <code>order</code> (a list containing every task exactly once) respects all of them.`,
sig:"valid_order(edges, order)",st:R`def valid_order(edges, order):
    pass`,
T:[["valid_order([(0, 1), (1, 2)], [0, 1, 2])","True"],["valid_order([(0, 1), (1, 2)], [1, 0, 2])","False"],["valid_order([], [2, 0, 1])","True"],["valid_order([('socks', 'shoes')], ['shoes', 'socks'])","False"]],
h:["pos = {task: index}; check pos[a] < pos[b] for every edge."],
sol:R`def valid_order(edges, order):
    pos = {t: i for i, t in enumerate(order)}
    return all(pos[a] < pos[b] for a, b in edges)`,
why:`Checking an answer is often much easier than finding one, and it's a great way to test your topological sort.`,
w:["For each edge, search the order list twice: O(E·n).","Precompute each task's position.",["Map task → position","Every edge must point forward"],"Using order.index inside the loop (hidden O(n))."]});

P({id:"lx4",tp:"graph",c:"dsa.dijkstra",t:"Distances when every road costs 1",d:"E",pr:1,p:`When every edge has the same cost, you don't need Dijkstra: BFS already finds shortest paths. Return a dict of node → number of edges from <code>src</code>, for every node reachable from it. <code>graph</code> is an adjacency dict. A node without outgoing edges can be missing from the dict.`,
sig:"hops(graph, src)",st:R`def hops(graph, src):
    pass`,
T:[["hops({'a': ['b', 'c'], 'b': ['d'], 'c': ['d'], 'd': []}, 'a')","{'a': 0, 'b': 1, 'c': 1, 'd': 2}"],["hops({'x': []}, 'x')","{'x': 0}"],["hops({1: [2], 2: [3], 3: [1], 4: [1]}, 1)","{1: 0, 2: 1, 3: 2}"]],
h:["BFS with a queue; set dist[neighbour] = dist[node] + 1 the first time you see it."],
sol:R`from collections import deque

def hops(graph, src):
    dist = {src: 0}
    q = deque([src])
    while q:
        u = q.popleft()
        for v in graph.get(u, []):
            if v not in dist:
                dist[v] = dist[u] + 1
                q.append(v)
    return dist`,
why:`Knowing when plain BFS is enough (equal weights) avoids a heap and a log factor.`,
w:["Dijkstra with a heap (works, but heavier).","BFS visits nodes in order of distance.",["dist = {src: 0}","Pop from the queue","Set distance on first sight","Queue it"],"Updating a node's distance a second time."]});

P({id:"lx5",tp:"advanced",c:"dsa.unionfind",t:"How many groups after the unions?",d:"E",pr:1,p:`There are <code>n</code> people, 0 to n − 1. Each pair in <code>pairs</code> means "these two are in the same group" (groups merge). Return the number of groups. Write a small union-find with a <code>find</code> that follows parents to the leader.`,
sig:"count_groups(n, pairs)",st:R`def count_groups(n, pairs):
    pass`,
T:[["count_groups(5, [(0, 1), (1, 2), (3, 4)])","2"],["count_groups(3, [])","3"],["count_groups(4, [(0, 1), (2, 3), (1, 2), (0, 3)])","1"],["count_groups(1, [(0, 0)])","1"]],
h:["Start with groups = n; each union that joins two different leaders reduces it by one."],
sol:R`def count_groups(n, pairs):
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    groups = n
    for a, b in pairs:
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[ra] = rb
            groups -= 1
    return groups`,
why:`Counting successful unions is the simplest use of union-find, and the base of Kruskal's algorithm.`,
w:["Build a graph and count components with DFS.","Union-find: every successful merge removes one group.",["parent[i] = i","find with path halving","Union different leaders, decrement the count"],"Decrementing even when the two are already in the same group."]});

P({id:"lx6",tp:"advanced",c:"dsa.trie",t:"Count words with a prefix using a trie",d:"E",pr:1,p:`Build a trie from <code>words</code> where each node also stores how many words pass through it. Return how many words start with <code>prefix</code>. Nodes can be dicts: <code>{"#": count, "a": child, …}</code>.`,
sig:"prefix_count(words, prefix)",st:R`def prefix_count(words, prefix):
    pass`,
T:[["prefix_count(['apple', 'app', 'apt', 'bat'], 'ap')","3"],["prefix_count(['apple', 'app', 'apt', 'bat'], 'app')","2"],["prefix_count(['a', 'b'], 'c')","0"],["prefix_count(['x', 'xy'], '')","2"]],
h:["When inserting, add 1 to the count of every node you pass through (and the root)."],
sol:R`def prefix_count(words, prefix):
    root = {"#": 0}
    for w in words:
        node = root
        node["#"] += 1
        for ch in w:
            node = node.setdefault(ch, {"#": 0})
            node["#"] += 1
    node = root
    for ch in prefix:
        if ch not in node:
            return 0
        node = node[ch]
    return node["#"]`,
why:`Storing counts on trie nodes answers prefix questions in O(length of the prefix), however many words there are.`,
w:["Check startswith for every word: O(n·m) per query.","Counts on trie nodes make each query O(m).",["Insert, incrementing counts","Walk the prefix","Return that node's count"],"Forgetting the root count for an empty prefix."]});

P({id:"lx7",tp:"dp",c:"dsa.dp2",t:"Collect the most coins on a grid",d:"E",pr:1,p:`A robot starts top-left and moves only right or down to the bottom-right, picking up the coins in every cell it visits. Return the most coins it can collect. Fill a table where each cell holds the best total to reach it.`,
sig:"max_coins(grid)",st:R`def max_coins(grid):
    pass`,
T:[["max_coins([[0, 3, 1], [2, 0, 0], [1, 5, 1]])","9"],["max_coins([[7]])","7"],["max_coins([[1, 2, 3]])","6"],["max_coins([[1], [2], [3]])","6"]],
h:["best[r][c] = grid[r][c] + max(best above, best left) (only the neighbours that exist)."],
sol:R`def max_coins(grid):
    R, C = len(grid), len(grid[0])
    best = [[0] * C for _ in range(R)]
    for r in range(R):
        for c in range(C):
            up = best[r - 1][c] if r else None
            left = best[r][c - 1] if c else None
            prev = max(x for x in (up, left, 0 if r == 0 and c == 0 else None) if x is not None)
            best[r][c] = grid[r][c] + prev
    return best[-1][-1]`,
why:`The grid version of DP: each cell depends only on its top and left neighbours, so you fill row by row.`,
w:["Try every path: exponential.","Each cell's best comes from the better of its two neighbours.",["Make a table","First cell = its own coins","Others add the better neighbour","Answer bottom-right"],"[[0] * C] * R shares one row."]});

P({id:"lx8",tp:"advanced",c:"dsa.segtree",t:"Which Fenwick nodes does an update touch?",d:"E",pr:1,p:`In a Fenwick tree of size <code>n</code> (1-based), updating index <code>i</code> touches i, then i + (i &amp; −i), and so on while ≤ n. A prefix query at i visits i, then i − (i &amp; −i), while &gt; 0. Write <code>update_path(i, n)</code> and <code>query_path(i)</code> returning those index lists.`,
sig:"update_path(i, n)",st:R`def update_path(i, n):
    pass

def query_path(i):
    pass`,
T:[["update_path(3, 8)","[3, 4, 8]"],["update_path(5, 8)","[5, 6, 8]"],["query_path(7)","[7, 6, 4]"],["query_path(8)","[8]"],["update_path(8, 8)","[8]"]],
h:["i & -i is the lowest set bit of i."],
sol:R`def update_path(i, n):
    out = []
    while i <= n:
        out.append(i)
        i += i & -i
    return out

def query_path(i):
    out = []
    while i > 0:
        out.append(i)
        i -= i & -i
    return out`,
why:`Seeing which cells change makes the Fenwick tree's O(log n) cost concrete: at most one step per bit.`,
w:["Memorise the tree's shape.","Add or subtract the lowest set bit.",["Update: add i & -i while ≤ n","Query: subtract i & -i while > 0"],"Starting at index 0 loops forever (0 & -0 is 0)."]});

P({id:"lx9",tp:"ll",c:"dsa.fastslow",t:"When do the tortoise and hare meet?",d:"E",pr:1,p:`<code>nxt</code> is a dict: <code>nxt[x]</code> is where x points (a missing key means the path ends). Starting both at <code>start</code>, move slow 1 step and fast 2 steps per round. Return the number of rounds until they first land on the same node, or −1 if fast reaches the end.`,
sig:"meet_round(nxt, start)",st:R`def meet_round(nxt, start):
    pass`,
T:[["meet_round({1: 2, 2: 3, 3: 4, 4: 5, 5: 3}, 1)","3"],["meet_round({1: 2, 2: 3}, 1)","-1"],["meet_round({1: 1}, 1)","1"],["meet_round({}, 1)","-1"]],
h:["Loop: if fast or nxt[fast] has no next, return −1; move both; count the round; compare."],
sol:R`def meet_round(nxt, start):
    slow = fast = start
    rounds = 0
    while fast in nxt and nxt[fast] in nxt:
        slow = nxt[slow]
        fast = nxt[nxt[fast]]
        rounds += 1
        if slow == fast:
            return rounds
    return -1`,
why:`Running Floyd's algorithm by hand on a small map is the best way to believe it always meets inside the loop.`,
w:["Store visited nodes in a set (O(n) memory).","Two speeds; if there's a loop, fast catches slow.",["Check fast can move twice","Move slow once, fast twice","Count and compare"],"Comparing before the first move (they start equal)."]});

P({id:"lx10",tp:"sort",c:"dsa.quickselect",t:"Partition around a pivot",d:"E",pr:1,p:`Write Lomuto partition: given a list and the index of the pivot, swap the pivot with the last item, then sweep left to right, swapping every item <b>smaller</b> than the pivot into the next place at the front, and finally swap the pivot into the place right after them. Always move items by swapping, because the order of the other items is checked too. Return <code>(new_list, pivot_final_index)</code> without changing the input.`,
sig:"partition(a, p)",st:R`def partition(a, p):
    pass`,
T:[["partition([7, 2, 9, 4, 5], 4)","([2, 4, 5, 7, 9], 2)"],["partition([3, 1, 2], 0)","([2, 1, 3], 2)"],["partition([1], 0)","([1], 0)"],["partition([5, 5, 1], 1)","([1, 5, 5], 1)"]],
h:["Swap a[p] with a[-1]; i = 0; for j in range(len − 1): if a[j] < pivot: swap a[i], a[j]; i += 1. Finally swap a[i], a[-1]."],
sol:R`def partition(a, p):
    a = a[:]
    a[p], a[-1] = a[-1], a[p]
    pivot, i = a[-1], 0
    for j in range(len(a) - 1):
        if a[j] < pivot:
            a[i], a[j] = a[j], a[i]
            i += 1
    a[i], a[-1] = a[-1], a[i]
    return a, i`,
why:`Partition is the engine of quick sort and quickselect: after it, the pivot is exactly where it belongs in sorted order.`,
w:["Build two new lists (fine, but not in place).","Lomuto: one sweep with a boundary index.",["Move the pivot to the end","Swap smaller items to the front","Place the pivot at the boundary"],"Forgetting to move the pivot out of the way first."]});

P({id:"lx11",tp:"heap",c:"dsa.twoheaps",t:"Running median, the simple way",d:"E",pr:1,p:`Return the list of medians after each number of the stream arrives. Keep the numbers in a sorted list with <code>bisect.insort</code> (O(n) per insert; the two-heap version comes next). The median of an even count is the average of the two middle numbers; return every median as a float.`,
sig:"running_medians(stream)",st:R`def running_medians(stream):
    pass`,
T:[["running_medians([5, 2, 8, 1])","[5.0, 3.5, 5.0, 3.5]"],["running_medians([1])","[1.0]"],["running_medians([3, 3, 3])","[3.0, 3.0, 3.0]"],["running_medians([])","[]"]],
h:["After insort, n = len(s); median = s[n // 2] if n is odd else (s[n // 2 − 1] + s[n // 2]) / 2."],
sol:R`import bisect

def running_medians(stream):
    s, out = [], []
    for x in stream:
        bisect.insort(s, x)
        n = len(s)
        out.append(float(s[n // 2]) if n % 2 else (s[n // 2 - 1] + s[n // 2]) / 2)
    return out`,
why:`A correct, simple baseline lets you test the faster two-heap version against it.`,
w:["Sort the whole list after every number.","Keep it sorted with insort.",["insort each number","Pick the middle (or average two)"],"Integer division for the even case: use / 2."]});

P({id:"lx12",tp:"graph",c:"dsa.shortest",t:"One round of Bellman–Ford",d:"E",pr:1,p:`<code>dist</code> is a list of current distances (use <code>float('inf')</code> for unknown). Return a new list after relaxing every edge <code>(u, v, w)</code> once, <b>using only the old distances</b> (read from <code>dist</code>, write to a copy). This "one round = one more edge" rule is what powers "at most k stops" problems.`,
sig:"relax_round(dist, edges)",st:R`def relax_round(dist, edges):
    pass`,
T:[["relax_round([0, float('inf'), float('inf')], [(0, 1, 4), (1, 2, 1), (0, 2, 7)])","[0, 4, 7]"],["relax_round([0, 4, 7], [(0, 1, 4), (1, 2, 1), (0, 2, 7)])","[0, 4, 5]"],["relax_round([0, 5], [(0, 1, -2)])","[0, -2]"]],
h:["new = dist[:]; for u, v, w: if dist[u] + w < new[v]: new[v] = dist[u] + w."],
sol:R`def relax_round(dist, edges):
    new = dist[:]
    for u, v, w in edges:
        if dist[u] + w < new[v]:
            new[v] = dist[u] + w
    return new`,
why:`Reading old values and writing new ones makes round i mean exactly "paths with at most i edges".`,
w:["Update in place (rounds bleed into each other).","Read from the old list, write to a copy.",["Copy dist","Relax each edge from old values","Return the copy"],"Relaxing from new values lets one round chain several edges."]});

P({id:"lx13",tp:"graph",c:"dsa.mst",t:"Is it a spanning tree?",d:"E",pr:1,p:`Return whether <code>edges</code> (undirected pairs) form a spanning tree of nodes 0..n − 1: exactly n − 1 edges, and every node connected (which then also means no cycle).`,
sig:"is_spanning_tree(n, edges)",st:R`def is_spanning_tree(n, edges):
    pass`,
T:[["is_spanning_tree(4, [(0, 1), (1, 2), (2, 3)])","True"],["is_spanning_tree(4, [(0, 1), (1, 2), (0, 2)])","False"],["is_spanning_tree(1, [])","True"],["is_spanning_tree(3, [(0, 1)])","False"]],
h:["Check len(edges) == n − 1, then DFS or union-find from node 0 and check everyone is reached."],
sol:R`def is_spanning_tree(n, edges):
    if len(edges) != n - 1:
        return False
    adj = {i: [] for i in range(n)}
    for a, b in edges:
        adj[a].append(b)
        adj[b].append(a)
    seen, stack = {0}, [0]
    while stack:
        for v in adj[stack.pop()]:
            if v not in seen:
                seen.add(v)
                stack.append(v)
    return len(seen) == n`,
why:`"n − 1 edges and connected" is the definition every MST algorithm produces.`,
w:["Look for cycles directly.","Count edges, then check connectivity.",["Edge count must be n − 1","DFS from 0","All nodes reached?"],"Checking only the edge count: a cycle plus an isolated node also has n − 1 edges."]});

P({id:"lx14",tp:"strings",c:"dsa.strmatch",t:"Every place a pattern appears",d:"E",pr:1,p:`Return all start indexes where <code>p</code> appears in <code>text</code>, overlaps included, by checking each start position (the naive method). An empty pattern returns <code>[]</code>.`,
sig:"find_all(text, p)",st:R`def find_all(text, p):
    pass`,
T:[["find_all('abababa', 'aba')","[0, 2, 4]"],["find_all('hello', 'll')","[2]"],["find_all('aaa', 'b')","[]"],["find_all('abc', '')","[]"]],
h:["for i in range(len(text) − len(p) + 1): if text[i:i + len(p)] == p: record i."],
sol:R`def find_all(text, p):
    if not p:
        return []
    m = len(p)
    return [i for i in range(len(text) - m + 1) if text[i:i + m] == p]`,
why:`The naive method is the baseline every faster matcher (KMP, Z, rolling hash) is compared against.`,
w:["str.find in a loop (fine, but hides the idea).","Try every start and compare.",["Loop over starts","Compare the slice","Collect matches"],"Stopping one start too early (len(text) − m + 1)."]});

P({id:"lx15",tp:"dp",c:"dsa.knapsack",t:"Can you make the amount with unlimited coins?",d:"E",pr:1,p:`Return whether <code>amount</code> can be made exactly using any number of each coin. Fill a list <code>can[a]</code> for a = 0..amount, with <code>can[0] = True</code>.`,
sig:"can_make(coins, amount)",st:R`def can_make(coins, amount):
    pass`,
T:[["can_make([3, 5], 7)","False"],["can_make([3, 5], 8)","True"],["can_make([2], 3)","False"],["can_make([7], 0)","True"],["can_make([5, 3], 11)","True"]],
h:["For a from 1 to amount: can[a] = any(c <= a and can[a − c] for c in coins)."],
sol:R`def can_make(coins, amount):
    can = [True] + [False] * amount
    for a in range(1, amount + 1):
        can[a] = any(c <= a and can[a - c] for c in coins)
    return can[amount]`,
why:`The simplest unbounded knapsack: each amount depends on smaller amounts, and coins can repeat.`,
w:["Try all combinations recursively.","can[a] is true if some coin leaves a reachable remainder.",["can[0] = True","Fill upwards","Check each coin"],"Forgetting amount 0 is always possible."]});

// ---------- Core (Medium) ----------
P({id:"lx16",tp:"math",c:"dsa.bits",t:"Gray code",d:"M",pr:2,p:`Return the n-bit Gray code sequence starting at 0: all 2ⁿ numbers, where each one differs from the previous one in exactly one bit. The standard formula is <code>i ^ (i &gt;&gt; 1)</code>.`,
sig:"gray(n)",st:R`def gray(n):
    pass`,
setup:R`def one_bit_apart(seq):
    return all(bin(a ^ b).count("1") == 1 for a, b in zip(seq, seq[1:]))`,
T:[["gray(2)","[0, 1, 3, 2]"],["gray(3)","[0, 1, 3, 2, 6, 7, 5, 4]"],["gray(0)","[0]"],["one_bit_apart(gray(5)) and sorted(gray(5)) == list(range(32))","True"]],
h:["[i ^ (i >> 1) for i in range(1 << n)]"],
sol:R`def gray(n):
    return [i ^ (i >> 1) for i in range(1 << n)]`,
why:`Gray codes appear in hardware (rotary encoders) and are a neat exercise in reading XOR and shifts.`,
w:["Backtrack over bit flips.","i XOR (i >> 1) changes exactly one bit between neighbours.",["Loop i over 0..2ⁿ − 1","Compute i ^ (i >> 1)"],"Using 2 ** n - 1 as the range end (misses the last code)."]});

P({id:"lx17",tp:"heap",c:"dsa.twoheaps",t:"A single-threaded CPU",d:"M",pr:2,p:`Tasks are <code>(enqueue_time, duration)</code>, indexed in input order. The CPU is idle at time 0. Whenever it's free, it picks the available task (enqueue_time ≤ now) with the shortest duration (ties: smallest index); if none is available, it jumps to the next enqueue time. Return the order of task indexes. Use one heap for tasks waiting to arrive and one for available tasks.`,
sig:"cpu_order(tasks)",st:R`def cpu_order(tasks):
    pass`,
T:[["cpu_order([(1, 2), (2, 4), (3, 2), (4, 1)])","[0, 2, 3, 1]"],["cpu_order([(7, 10), (7, 12), (7, 5), (7, 4), (7, 2)])","[4, 3, 2, 0, 1]"],["cpu_order([(5, 1)])","[0]"],["cpu_order([])","[]"]],
h:["Sort tasks by enqueue time; push (duration, index) into the available heap as their time arrives."],
sol:R`import heapq

def cpu_order(tasks):
    order = sorted(range(len(tasks)), key=lambda i: tasks[i][0])
    avail, out, now, k = [], [], 0, 0
    while len(out) < len(tasks):
        if not avail and k < len(order) and tasks[order[k]][0] > now:
            now = tasks[order[k]][0]
        while k < len(order) and tasks[order[k]][0] <= now:
            i = order[k]
            heapq.heappush(avail, (tasks[i][1], i))
            k += 1
        dur, i = heapq.heappop(avail)
        out.append(i)
        now += dur
    return out`,
why:`"Waiting" versus "ready" pools, each with its own priority, is the two-heap shape behind many schedulers.`,
w:["At each step, scan every task: O(n²).","Sorted arrivals feed a heap of ready tasks by (duration, index).",["Sort by arrival","Jump time when idle","Move arrived tasks into the ready heap","Pop the shortest"],"Forgetting to jump the clock forward when nothing is ready."]});

// ---------- Challenges (Hard) ----------
P({id:"lx18",tp:"arrays",c:"dsa.hashing",t:"Most points on one line",d:"H",pr:2,p:`Given distinct integer points, return the largest number that lie on one straight line. For each point, group the others by the <b>slope</b> to them, stored exactly as a reduced fraction <code>(dy, dx)</code> with a fixed sign (avoid floats).`,
sig:"max_points(points)",st:R`def max_points(points):
    pass`,
T:[["max_points([(1, 1), (2, 2), (3, 3)])","3"],["max_points([(1, 1), (3, 2), (5, 3), (4, 1), (2, 3), (1, 4)])","4"],["max_points([(0, 0)])","1"],["max_points([(0, 0), (0, 5), (0, -2), (1, 1)])","3"],["max_points([])","0"]],
h:["For point i: count slopes to every j > i in a dict; key = (dy // g, dx // g) with g = gcd and dx made positive (or (1, 0) for vertical)."],
sol:R`from math import gcd

def max_points(points):
    n = len(points)
    if n <= 2:
        return n
    best = 0
    for i in range(n):
        slopes = {}
        x1, y1 = points[i]
        for j in range(i + 1, n):
            dx, dy = points[j][0] - x1, points[j][1] - y1
            g = gcd(dx, dy)
            dx, dy = dx // g, dy // g
            if dx < 0 or (dx == 0 and dy < 0):
                dx, dy = -dx, -dy
            slopes[(dy, dx)] = slopes.get((dy, dx), 0) + 1
        if slopes:
            best = max(best, max(slopes.values()) + 1)
    return best`,
why:`Choosing an exact, normalised key (a reduced fraction) instead of a float is the whole difficulty: hashing only works when equal things get equal keys.`,
w:["Check every triple: O(n³).","Fix one point; points on a line through it share a slope.",["For each anchor point","Reduce (dy, dx) by gcd and fix the sign","Count in a dict","Best count + 1"],"Float slopes: 1/3 and 2/6 can differ in the last bit."]});

P({id:"lx19",tp:"strings",c:"dsa.strings",t:"Text justification",d:"H",pr:2,p:`Fit the words into lines of exactly <code>width</code> characters, greedily (as many words per line as fit with single spaces). Spread extra spaces as evenly as possible between words, giving the left gaps more when they don't divide evenly. A line with one word, and the last line, are left-justified and padded with spaces on the right.`,
sig:"justify(words, width)",st:R`def justify(words, width):
    pass`,
T:[["justify(['This', 'is', 'an', 'example', 'of', 'text', 'justification.'], 16)","['This    is    an', 'example  of text', 'justification.  ']"],["justify(['What', 'must', 'be', 'acknowledgment', 'shall', 'be'], 16)","['What   must   be', 'acknowledgment  ', 'shall be        ']"],["justify(['a'], 3)","['a  ']"]],
h:["Group words into lines first. For a middle line: gaps = len(line) − 1; spaces = width − letters; each gap gets spaces // gaps, and the first spaces % gaps gaps get one more."],
sol:R`def justify(words, width):
    lines, cur, length = [], [], 0
    for w in words:
        if cur and length + len(cur) + len(w) > width:
            lines.append(cur)
            cur, length = [], 0
        cur.append(w)
        length += len(w)
    lines.append(cur)
    out = []
    for k, line in enumerate(lines):
        if k == len(lines) - 1 or len(line) == 1:
            out.append(" ".join(line).ljust(width))
            continue
        spaces = width - sum(len(w) for w in line)
        gaps = len(line) - 1
        q, r = divmod(spaces, gaps)
        s = ""
        for i, w in enumerate(line[:-1]):
            s += w + " " * (q + (1 if i < r else 0))
        out.append(s + line[-1])
    return out`,
why:`A classic "many small rules" string problem: splitting it into "break into lines" and "pad one line" keeps it manageable.`,
w:["One loop handling everything.","Two phases: group words into lines, then pad each line.",["Greedy line grouping","Last line and single words: left-justify","Others: divmod the spaces over the gaps"],"Giving the extra spaces to the right-hand gaps instead of the left."]});

P({id:"lx20",tp:"two",c:"dsa.two",t:"Closest triple from three sorted lists",d:"H",pr:2,p:`Three sorted lists <code>a, b, c</code> (non-empty). Pick one number from each to make <code>max − min</code> as small as possible, and return that smallest difference. Use three pointers: always advance the pointer at the current minimum.`,
sig:"closest_triple(a, b, c)",st:R`def closest_triple(a, b, c):
    pass`,
T:[["closest_triple([1, 4, 10], [2, 15, 20], [10, 12])","5"],["closest_triple([20, 24, 100], [2, 19, 22, 79, 800], [10, 12, 23, 24, 119])","2"],["closest_triple([5], [5], [5])","0"],["closest_triple([1, 2, 3], [100], [200])","197"]],
h:["While all pointers are in range: compute the spread, update the best, then move the pointer that points at the smallest value."],
sol:R`def closest_triple(a, b, c):
    i = j = k = 0
    best = float("inf")
    while i < len(a) and j < len(b) and k < len(c):
        x, y, z = a[i], b[j], c[k]
        best = min(best, max(x, y, z) - min(x, y, z))
        if best == 0:
            return 0
        m = min(x, y, z)
        if m == x:
            i += 1
        elif m == y:
            j += 1
        else:
            k += 1
    return best`,
why:`Only raising the minimum can shrink the spread; the same reasoning extends to k lists with a heap ("smallest range covering k lists").`,
w:["Try all triples: O(n³).","Advance the pointer at the minimum: it's the only move that can help.",["Start all at 0","Record the spread","Move the min pointer","Stop when one list runs out"],"Advancing the maximum pointer (makes the spread bigger)."]});

P({id:"lx21",tp:"arrays",c:"dsa.prefix",t:"Sub-rectangles that sum to a target",d:"H",pr:2,p:`Count the sub-rectangles of a matrix whose values sum to <code>target</code>. Fix a pair of rows (top, bottom), squash the rows between them into one array of column sums, and count subarrays of that array summing to target with prefix sums and a dict.`,
sig:"count_submatrices(m, target)",st:R`def count_submatrices(m, target):
    pass`,
T:[["count_submatrices([[0, 1, 0], [1, 1, 1], [0, 1, 0]], 0)","4"],["count_submatrices([[1, -1], [-1, 1]], 0)","5"],["count_submatrices([[904]], 0)","0"],["count_submatrices([[1, 2], [3, 4]], 3)","2"]],
h:["For top in rows: col = [0] * C; for bottom from top: add row bottom into col, then count subarrays of col with sum target."],
sol:R`def count_submatrices(m, target):
    R, C = len(m), len(m[0])
    total = 0
    for top in range(R):
        col = [0] * C
        for bottom in range(top, R):
            for c in range(C):
                col[c] += m[bottom][c]
            seen, run = {0: 1}, 0
            for x in col:
                run += x
                total += seen.get(run - target, 0)
                seen[run] = seen.get(run, 0) + 1
    return total`,
why:`Reducing a 2-D problem to many 1-D problems (fix two rows, then solve the 1-D version) is a reusable trick.`,
w:["Every rectangle with its own sum: O(R²C²) rectangles × O(RC) to sum.","Fix the row pair; the 1-D \"subarray sum equals k\" solves the columns.",["Loop top row","Extend bottom row, adding to column sums","Prefix-sum count on the columns"],"Forgetting {0: 1} in the 1-D counter."]});

P({id:"lx22",tp:"stack",c:"dsa.stack",t:"Largest rectangle of 1s in a grid",d:"H",pr:2,p:`<code>grid</code> is a list of strings of '0' and '1'. Return the area of the largest rectangle containing only 1s. Treat each row as the floor of a histogram (heights = consecutive 1s above and including this row), and find the largest rectangle in each histogram with a stack.`,
sig:"maximal_rectangle(grid)",st:R`def maximal_rectangle(grid):
    pass`,
T:[["maximal_rectangle(['10100', '10111', '11111', '10010'])","6"],["maximal_rectangle(['0'])","0"],["maximal_rectangle(['1'])","1"],["maximal_rectangle([])","0"],["maximal_rectangle(['111', '111'])","6"]],
h:["Histogram step: keep a stack of increasing heights' indexes; when a lower bar arrives, pop and compute height × width."],
sol:R`def largest_in_histogram(h):
    stack, best = [], 0
    for i, x in enumerate(h + [0]):
        start = i
        while stack and stack[-1][1] >= x:
            j, height = stack.pop()
            best = max(best, height * (i - j))
            start = j
        stack.append((start, x))
    return best

def maximal_rectangle(grid):
    if not grid:
        return 0
    heights = [0] * len(grid[0])
    best = 0
    for row in grid:
        heights = [h + 1 if ch == "1" else 0 for h, ch in zip(heights, row)]
        best = max(best, largest_in_histogram(heights))
    return best`,
why:`It reuses a solved problem (largest rectangle in a histogram) row by row, a great example of building on what you know.`,
w:["Check every rectangle.","Each row turns into a histogram; solve each with a stack.",["Update heights per row","Stack-based histogram area","Track the max"],"Forgetting the sentinel 0 to flush the stack."]});

P({id:"lx23",tp:"stack",c:"dsa.queue",t:"Shortest subarray with sum at least K",d:"H",pr:2,p:`Return the length of the shortest non-empty contiguous subarray with sum ≥ <code>k</code>, or −1. Numbers can be negative, so a sliding window doesn't work. Use prefix sums and a deque of indexes with increasing prefix values.`,
sig:"shortest_at_least(nums, k)",st:R`def shortest_at_least(nums, k):
    pass`,
T:[["shortest_at_least([1], 1)","1"],["shortest_at_least([1, 2], 4)","-1"],["shortest_at_least([2, -1, 2], 3)","3"],["shortest_at_least([84, -37, 32, 40, 95], 167)","3"],["shortest_at_least([-1, -2], 1)","-1"]],
h:["For each prefix p[i]: pop from the front while p[i] − p[front] ≥ k (record the length); pop from the back while p[back] ≥ p[i]; append i."],
sol:R`from collections import deque

def shortest_at_least(nums, k):
    pre = [0]
    for x in nums:
        pre.append(pre[-1] + x)
    best, dq = float("inf"), deque()
    for i, p in enumerate(pre):
        while dq and p - pre[dq[0]] >= k:
            best = min(best, i - dq.popleft())
        while dq and pre[dq[-1]] >= p:
            dq.pop()
        dq.append(i)
    return best if best != float("inf") else -1`,
why:`A monotonic deque over prefix sums handles negatives, where a simple window can't decide which side to move.`,
w:["Every subarray: O(n²).","Keep candidate starts in a deque with increasing prefix sums.",["Build prefix sums","Pop front while it satisfies k (record length)","Pop back while not smaller","Push i"],"Using a two-pointer window, which breaks with negative numbers."]});

P({id:"lx24",tp:"ll",pre:"ll",c:"dsa.ll",t:"Reverse nodes in groups of k",d:"H",pr:2,p:`Reverse the linked list in groups of <code>k</code> nodes; a final group shorter than k stays as it is. Return the new head. (<code>build</code> and <code>to_list</code> helpers are provided.)`,
sig:"reverse_k(head, k)",st:R`def reverse_k(head, k):
    pass`,
T:[["to_list(reverse_k(build([1, 2, 3, 4, 5]), 2))","[2, 1, 4, 3, 5]"],["to_list(reverse_k(build([1, 2, 3, 4, 5]), 3))","[3, 2, 1, 4, 5]"],["to_list(reverse_k(build([1, 2]), 1))","[1, 2]"],["to_list(reverse_k(build([]), 2))","[]"],["to_list(reverse_k(build([1, 2, 3, 4]), 4))","[4, 3, 2, 1]"]],
h:["Use a dummy node. For each group: check k nodes exist, reverse them, and reconnect the previous group's tail to the new group head."],
sol:R`def reverse_k(head, k):
    dummy = ListNode(0, head)
    group_prev = dummy
    while True:
        kth = group_prev
        for _ in range(k):
            kth = kth.next
            if kth is None:
                return dummy.next
        group_next = kth.next
        prev, cur = group_next, group_prev.next
        while cur is not group_next:
            nxt = cur.next
            cur.next = prev
            prev, cur = cur, nxt
        first = group_prev.next
        group_prev.next = kth
        group_prev = first`,
why:`It combines three linked-list skills: a dummy head, checking ahead, and in-place reversal with careful reconnection.`,
w:["Copy values into a list and rebuild.","Reverse each full group in place and stitch it back.",["Find the k-th node ahead","Reverse up to it","Connect previous tail to new head","Move on"],"Reversing a final group that's shorter than k."]});

P({id:"lx25",tp:"back",c:"dsa.recursion",t:"Insert operators to hit a target",d:"H",pr:2,p:`Given a string of digits and a target, return all expressions made by inserting <code>+</code>, <code>-</code> or <code>*</code> between the digits (or nothing, joining digits into longer numbers) that evaluate to the target, sorted. Numbers can't have leading zeros (except "0" itself). Track the last multiplied term so <code>*</code> binds tighter.`,
sig:"add_operators(num, target)",st:R`def add_operators(num, target):
    pass`,
T:[["add_operators('123', 6)","['1*2*3', '1+2+3']"],["add_operators('232', 8)","['2*3+2', '2+3*2']"],["add_operators('105', 5)","['1*0+5', '10-5']"],["add_operators('34562374', 9191)","[]"],["add_operators('00', 0)","['0*0', '0+0', '0-0']"]],
h:["Recurse with (index, expression, value, last). For *, the new value is value − last + last * n, and last becomes last * n."],
sol:R`def add_operators(num, target):
    out = []
    def go(i, expr, value, last):
        if i == len(num):
            if value == target:
                out.append(expr)
            return
        for j in range(i + 1, len(num) + 1):
            s = num[i:j]
            if len(s) > 1 and s[0] == "0":
                break
            n = int(s)
            if i == 0:
                go(j, s, n, n)
            else:
                go(j, expr + "+" + s, value + n, n)
                go(j, expr + "-" + s, value - n, -n)
                go(j, expr + "*" + s, value - last + last * n, last * n)
    if num:
        go(0, "", 0, 0)
    return sorted(out)`,
why:`Carrying "the last term" through the recursion is how you evaluate with precedence without building and parsing every string.`,
w:["Build every expression string and eval it (slow and unsafe).","Recurse with the running value and the last term.",["Choose the next number (no leading zeros)","Try +, − and *","For *, undo last and add last × n","Record matches"],"Allowing numbers like '05'."]});

P({id:"lx26",tp:"sort",c:"dsa.sort",t:"Maximum gap with buckets",d:"H",pr:2,p:`Return the largest difference between neighbours in the <b>sorted</b> order of <code>nums</code> (0 if fewer than 2 numbers), in O(n) time without sorting. Use buckets of size <code>max(1, (hi − lo) // (n − 1))</code>: the largest gap can't be inside one bucket, so only compare each bucket's min with the previous non-empty bucket's max.`,
sig:"max_gap(nums)",st:R`def max_gap(nums):
    pass`,
T:[["max_gap([3, 6, 9, 1])","3"],["max_gap([10])","0"],["max_gap([1, 1, 1, 1])","0"],["max_gap([1, 10000000])","9999999"],["max_gap([5, 2, 30, 17, 18, 1])","12"]],
h:["bucket index = (x − lo) // size; keep only (min, max) per bucket."],
sol:R`def max_gap(nums):
    n = len(nums)
    if n < 2:
        return 0
    lo, hi = min(nums), max(nums)
    if lo == hi:
        return 0
    size = max(1, (hi - lo) // (n - 1))
    buckets = {}
    for x in nums:
        b = (x - lo) // size
        mn, mx = buckets.get(b, (x, x))
        buckets[b] = (min(mn, x), max(mx, x))
    best, prev_max = 0, None
    for b in sorted(buckets):
        mn, mx = buckets[b]
        if prev_max is not None:
            best = max(best, mn - prev_max)
        prev_max = mx
    return best`,
why:`The pigeonhole argument (the biggest gap must cross a bucket boundary) is what makes linear-time bucket sorting useful here.`,
w:["Sort and scan: O(n log n).","Buckets of the right size: the answer crosses bucket boundaries.",["Find min and max","Bucket by (x − lo) // size","Keep each bucket's min and max","Compare across neighbouring buckets"],"Comparing inside a bucket, which can never hold the largest gap."]});

P({id:"lx27",tp:"tree",pre:"tree",c:"dsa.tree",t:"Fewest cameras to watch every node",d:"H",pr:2,p:`A camera on a node watches the node, its parent and its children. Return the fewest cameras needed to watch every node of the tree. Use a post-order DFS where each node reports one of three states: needs watching, has a camera, or is watched.`,
sig:"min_cameras(root)",st:R`def min_cameras(root):
    pass`,
T:[["min_cameras(build_tree([0, 0, None, 0, 0]))","1"],["min_cameras(build_tree([0, 0, None, 0, None, 0, None, None, 0]))","2"],["min_cameras(build_tree([0]))","1"],["min_cameras(build_tree([]))","0"],["min_cameras(build_tree([0, 0, 0, 0, 0, 0, 0]))","2"]],
h:["States: 0 = needs a camera above, 1 = has a camera, 2 = watched. A None child counts as watched. If any child needs one, place a camera here."],
sol:R`def min_cameras(root):
    count = 0
    def dfs(node):
        nonlocal count
        if node is None:
            return 2
        l, r = dfs(node.left), dfs(node.right)
        if l == 0 or r == 0:
            count += 1
            return 1
        if l == 1 or r == 1:
            return 2
        return 0
    if root is None:
        return 0
    if dfs(root) == 0:
        count += 1
    return count`,
why:`Greedy from the leaves up (put cameras on leaves' parents) is optimal, and a three-state return value makes it a short DFS.`,
w:["Try every subset of nodes.","Post-order: decide each node from its children's states.",["None children are 'watched'","A child needing coverage forces a camera","A child camera means watched","Otherwise ask the parent"],"Forgetting the root may still need a camera at the end."]});

P({id:"lx28",tp:"tree",pre:"tree",c:"dsa.bst",t:"Find the two swapped values in a BST",d:"H",pr:2,p:`Exactly two values of a binary search tree were swapped by mistake. Return them as a sorted pair <code>(smaller, larger)</code>. An in-order walk of a BST is sorted, so look for the places where the order drops.`,
sig:"swapped_pair(root)",st:R`def swapped_pair(root):
    pass`,
T:[["swapped_pair(build_tree([1, 3, None, None, 2]))","(1, 3)"],["swapped_pair(build_tree([3, 1, 4, None, None, 2]))","(2, 3)"],["swapped_pair(build_tree([2, 3, 1]))","(1, 3)"],["swapped_pair(build_tree([5, 8, 3, 1, 4, 7, 9]))","(3, 8)"]],
h:["In-order values v. First drop: first = v[i]; last drop: second = v[i + 1]."],
sol:R`def swapped_pair(root):
    vals = []
    def walk(n):
        if n:
            walk(n.left); vals.append(n.val); walk(n.right)
    walk(root)
    first = second = None
    for i in range(len(vals) - 1):
        if vals[i] > vals[i + 1]:
            if first is None:
                first = vals[i]
            second = vals[i + 1]
    return (min(first, second), max(first, second))`,
why:`It turns a tree problem into a "nearly sorted list" problem, and handles both the adjacent and the far-apart swap.`,
w:["Try swapping every pair and validating: O(n²).","In-order is sorted except where the swap breaks it.",["In-order walk","Find the drops","First drop's left value, last drop's right value"],"Handling only one drop: adjacent swaps make just one."]});

P({id:"lx29",tp:"graph",c:"dsa.graph",t:"Critical connections (bridges)",d:"H",pr:2,p:`In an undirected connected network of <code>n</code> servers, a connection is critical if removing it disconnects some servers. Return all critical connections as sorted pairs, in sorted order. Use DFS discovery times and "low-link" values: edge (u, v) is a bridge when <code>low[v] &gt; disc[u]</code>.`,
sig:"bridges(n, edges)",st:R`def bridges(n, edges):
    pass`,
T:[["bridges(4, [(0, 1), (1, 2), (2, 0), (1, 3)])","[(1, 3)]"],["bridges(2, [(0, 1)])","[(0, 1)]"],["bridges(5, [(0, 1), (1, 2), (2, 3), (3, 4)])","[(0, 1), (1, 2), (2, 3), (3, 4)]"],["bridges(3, [(0, 1), (1, 2), (2, 0)])","[]"]],
h:["disc[u] = time of first visit; low[u] = smallest disc reachable from u's subtree using one back edge. Skip the edge you came in on."],
sol:R`def bridges(n, edges):
    import sys
    sys.setrecursionlimit(20000)   # a chain of 10,000 servers is 10,000 calls deep
    adj = [[] for _ in range(n)]
    for i, (a, b) in enumerate(edges):
        adj[a].append((b, i))
        adj[b].append((a, i))
    disc, low, out, t = [-1] * n, [0] * n, [], [0]
    def dfs(u, via):
        disc[u] = low[u] = t[0]; t[0] += 1
        for v, eid in adj[u]:
            if eid == via:
                continue
            if disc[v] == -1:
                dfs(v, eid)
                low[u] = min(low[u], low[v])
                if low[v] > disc[u]:
                    out.append(tuple(sorted((u, v))))
            else:
                low[u] = min(low[u], disc[v])
    for s in range(n):
        if disc[s] == -1:
            dfs(s, -1)
    return sorted(out)`,
why:`Tarjan's low-link idea finds every single point of failure in one DFS, which is exactly what network reliability reviews ask.`,
w:["Remove each edge and test connectivity: O(E·(V + E)).","One DFS with discovery and low-link times.",["Record discovery times","Propagate the lowest reachable time","Bridge if the child can't reach above the parent"],"Treating the parent edge as a back edge (skip it by edge id)."]});

P({id:"lx30",tp:"graph",c:"dsa.topo",t:"Longest increasing path in a grid",d:"H",pr:2,p:`From any cell you may move up, down, left or right to a cell with a strictly larger value. Return the length of the longest such path. Moves only go "uphill", so the cells form a DAG: memoise the longest path starting at each cell (or process cells in topological order).`,
sig:"longest_uphill(grid)",st:R`def longest_uphill(grid):
    pass`,
T:[["longest_uphill([[9, 9, 4], [6, 6, 8], [2, 1, 1]])","4"],["longest_uphill([[3, 4, 5], [3, 2, 6], [2, 2, 1]])","4"],["longest_uphill([[1]])","1"],["longest_uphill([[7, 7], [7, 7]])","1"]],
h:["best(r, c) = 1 + max(best of larger neighbours). Work it out from the largest value down, or with a memoised function."],
sol:R`def longest_uphill(grid):
    R, C = len(grid), len(grid[0])
    cells = sorted(((r, c) for r in range(R) for c in range(C)), key=lambda p: grid[p[0]][p[1]], reverse=True)
    best = {}
    for r, c in cells:                 # the largest value first: every larger neighbour is done already
        best[r, c] = 1
        for p in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if p in best and grid[p[0]][p[1]] > grid[r][c]:
                best[r, c] = max(best[r, c], 1 + best[p])
    return max(best.values())`,
why:`Spotting that "strictly increasing moves" means no cycles turns a scary search into a DAG longest-path with memoisation.`,
w:["DFS from every cell without memory: exponential.","Uphill moves form a DAG; memoise each cell's answer.",["best(cell) = 1 + max over larger neighbours","Cache it","Take the max over all cells"],"Allowing equal values (that creates cycles)."]});

P({id:"lx31",tp:"advanced",c:"dsa.unionfind",t:"Islands appearing one by one",d:"H",pr:2,p:`An R × C sea starts empty. Each position in <code>adds</code> turns into land. After each addition, report the number of islands (4-directionally connected land). Adding the same cell twice changes nothing. Use union-find so each step is nearly O(1).`,
sig:"islands_over_time(R, C, adds)",st:R`def islands_over_time(R, C, adds):
    pass`,
T:[["islands_over_time(3, 3, [(0, 0), (0, 1), (1, 2), (2, 1)])","[1, 1, 2, 3]"],["islands_over_time(3, 3, [(0, 0), (0, 2), (0, 1)])","[1, 2, 1]"],["islands_over_time(1, 1, [(0, 0), (0, 0)])","[1, 1]"],["islands_over_time(2, 2, [(0, 0), (1, 1), (0, 1), (1, 0)])","[1, 2, 1, 1]"]],
h:["New land: count += 1. For each land neighbour, if union succeeds, count −= 1."],
sol:R`def islands_over_time(R, C, adds):
    parent, out, count = {}, [], 0
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    for r, c in adds:
        if (r, c) not in parent:
            parent[(r, c)] = (r, c)
            count += 1
            for nb in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if nb in parent:
                    a, b = find((r, c)), find(nb)
                    if a != b:
                        parent[a] = b
                        count -= 1
        out.append(count)
    return out`,
why:`Re-running a flood fill after every addition is O(R·C) each time; union-find makes the online version fast.`,
w:["Flood-fill the whole grid after each addition.","Union-find: new land adds one island, each merge removes one.",["Skip repeated cells","New island","Union with land neighbours","Record the count"],"Counting a repeated cell as a new island."]});

P({id:"lx32",tp:"sort",c:"dsa.intervals",t:"Free time shared by every employee",d:"H",pr:2,p:`<code>schedules</code> is a list (one per employee) of sorted, non-overlapping busy intervals <code>(start, end)</code>. Return the finite intervals when <b>everyone</b> is free, sorted. Gaps before the first busy time or after the last don't count.`,
sig:"common_free(schedules)",st:R`def common_free(schedules):
    pass`,
T:[["common_free([[(1, 2), (5, 6)], [(1, 3)], [(4, 10)]])","[(3, 4)]"],["common_free([[(1, 3), (6, 7)], [(2, 4)], [(2, 5), (9, 12)]])","[(5, 6), (7, 9)]"],["common_free([[(1, 5)], [(2, 3)]])","[]"],["common_free([[(1, 2)], [(2, 3)]])","[]"]],
h:["Flatten all intervals, sort by start, merge overlaps, and report the gaps between merged intervals."],
sol:R`def common_free(schedules):
    allv = sorted(iv for s in schedules for iv in s)
    out, end = [], None
    for s, e in allv:
        if end is not None and s > end:
            out.append((end, s))
        end = e if end is None else max(end, e)
    return out`,
why:`"Merge everyone's busy time, then read the gaps" turns a k-calendar problem into the basic merge-intervals pattern.`,
w:["Check every minute.","Merge all busy intervals; free time is the gaps.",["Flatten and sort","Sweep keeping the latest end","A start after the end is a gap"],"Treating touching intervals (end == start) as a gap."]});

P({id:"lx33",tp:"dp",c:"dsa.dp",t:"Longest valid parentheses",d:"H",pr:2,p:`Return the length of the longest substring of <code>s</code> (only '(' and ')') that is a valid, well-formed bracket string. Let <code>dp[i]</code> be the length of the longest valid substring ending at index i.`,
sig:"longest_valid(s)",st:R`def longest_valid(s):
    pass`,
T:[["longest_valid('(()')","2"],["longest_valid(')()())')","4"],["longest_valid('')","0"],["longest_valid('()(())')","6"],["longest_valid('(()))())(')","4"]],
h:["If s[i] == ')': if s[i−1] == '(' then dp[i] = dp[i−2] + 2; else if s[i − dp[i−1] − 1] == '(' then dp[i] = dp[i−1] + 2 + dp[i − dp[i−1] − 2]."],
sol:R`def longest_valid(s):
    dp = [0] * len(s)
    for i in range(1, len(s)):
        if s[i] != ")":
            continue
        if s[i - 1] == "(":
            dp[i] = (dp[i - 2] if i >= 2 else 0) + 2
        else:
            j = i - dp[i - 1] - 1
            if j >= 0 and s[j] == "(":
                dp[i] = dp[i - 1] + 2 + (dp[j - 1] if j >= 1 else 0)
    return max(dp, default=0)`,
why:`The state "longest valid ending exactly here" is the key DP move: answers ending at i can be glued to the valid block just before them.`,
w:["Check every substring with a stack: O(n³) or O(n²).","dp[i] = longest valid ending at i, built from earlier entries.",["Only ')' can end a valid string","Case '()' directly","Case '))': jump over the inner block","Add the block before"],"Forgetting to add the valid block that sits just before the match."]});

P({id:"lx34",tp:"dp",c:"dsa.dp2",t:"Regular expression matching with . and *",d:"H",pr:2,p:`Return whether the whole string <code>s</code> matches pattern <code>p</code>, where <code>.</code> matches any one character and <code>x*</code> matches zero or more of the character before it. Let <code>dp[i][j]</code> mean "s[i:] matches p[j:]" and fill it from the end.`,
sig:"is_match(s, p)",st:R`def is_match(s, p):
    pass`,
T:[["is_match('aa', 'a')","False"],["is_match('aa', 'a*')","True"],["is_match('ab', '.*')","True"],["is_match('aab', 'c*a*b')","True"],["is_match('mississippi', 'mis*is*p*.')","False"],["is_match('', 'a*b*')","True"]],
h:["first = i < len(s) and p[j] in (s[i], '.'). If p[j+1] == '*': dp[i][j] = dp[i][j+2] or (first and dp[i+1][j]). Else: dp[i][j] = first and dp[i+1][j+1]."],
sol:R`def is_match(s, p):
    m, n = len(s), len(p)
    dp = [[False] * (n + 1) for _ in range(m + 1)]
    dp[m][n] = True
    for i in range(m, -1, -1):
        for j in range(n - 1, -1, -1):
            first = i < m and p[j] in (s[i], ".")
            if j + 1 < n and p[j + 1] == "*":
                dp[i][j] = dp[i][j + 2] or (first and dp[i + 1][j])
            else:
                dp[i][j] = first and dp[i + 1][j + 1]
    return dp[0][0]`,
why:`Two-index DP over two strings, with a branch for "use the star again or skip it", is the pattern behind wildcard and regex matching.`,
w:["Recursive backtracking without memory: exponential.","dp over (position in s, position in p).",["Base: both empty match","star: skip it, or consume one char and stay","otherwise: match one char and move both"],"Treating * as matching any string (that's glob, not regex)."]});

P({id:"lx35",tp:"math",c:"dsa.bits",t:"Total Hamming distance",d:"H",pr:2,p:`The Hamming distance of two numbers is how many bit positions differ. Return the sum of Hamming distances over all pairs in <code>nums</code> (non-negative, below 2³⁰), in O(30·n): for each bit, if k numbers have it set, it contributes <code>k × (n − k)</code>.`,
sig:"total_hamming(nums)",st:R`def total_hamming(nums):
    pass`,
T:[["total_hamming([4, 14, 2])","6"],["total_hamming([4, 14, 4])","4"],["total_hamming([0])","0"],["total_hamming([1, 2, 3, 4, 5, 6, 7])","36"]],
h:["for bit in range(30): k = sum((x >> bit) & 1 for x in nums); total += k * (n − k)."],
sol:R`def total_hamming(nums):
    n, total = len(nums), 0
    for bit in range(30):
        k = sum((x >> bit) & 1 for x in nums)
        total += k * (n - k)
    return total`,
why:`Counting per bit instead of per pair is the standard way to make "sum over all pairs" problems linear.`,
w:["XOR every pair and count bits: O(n²).","Each bit contributes (ones) × (zeros) differing pairs.",["Loop over 30 bits","Count numbers with the bit set","Add k × (n − k)"],"Looping over pairs, which times out for large n."]});

P({id:"lx36",tp:"matrix",c:"dsa.matrix",t:"Shortest path, allowed to break k walls",d:"H",pr:2,p:`A grid has 0 (free) and 1 (wall). Move up, down, left or right from the top-left to the bottom-right. You may pass through at most <code>k</code> walls. Return the fewest steps, or −1. BFS over states <code>(row, col, walls_left)</code>. The top-left cell is free. A wall in the bottom-right cell counts as passed through.`,
sig:"shortest_with_breaks(grid, k)",st:R`def shortest_with_breaks(grid, k):
    pass`,
T:[["shortest_with_breaks([[0, 0, 0], [1, 1, 0], [0, 0, 0], [0, 1, 1], [0, 0, 0]], 1)","6"],["shortest_with_breaks([[0, 1, 1], [1, 1, 1], [1, 0, 0]], 1)","-1"],["shortest_with_breaks([[0]], 0)","0"],["shortest_with_breaks([[0, 1], [1, 0]], 0)","-1"],["shortest_with_breaks([[0, 1], [1, 0]], 1)","2"]],
h:["Visited must include walls_left: being somewhere with more breaks left is a different (better) state."],
sol:R`from collections import deque

def shortest_with_breaks(grid, k):
    R, C = len(grid), len(grid[0])
    start = (0, 0, k)
    seen, q = {start}, deque([(0, 0, k, 0)])
    while q:
        r, c, left, d = q.popleft()
        if (r, c) == (R - 1, C - 1):
            return d
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < R and 0 <= nc < C:
                nl = left - grid[nr][nc]
                if nl >= 0 and (nr, nc, nl) not in seen:
                    seen.add((nr, nc, nl))
                    q.append((nr, nc, nl, d + 1))
    return -1`,
why:`Adding a resource to the BFS state (walls left, keys held, fuel) is how grid search problems get harder, and it's the same BFS.`,
w:["BFS on cells only (misses paths that save breaks).","BFS on (cell, breaks left).",["State includes breaks left","Moving into a wall uses one","Stop at the target"],"Marking a cell visited regardless of breaks left."]});

P({id:"lx37",tp:"math",c:"dsa.math",t:"Count the digit 1 from 0 to n",d:"H",pr:2,p:`Return how many times the digit 1 appears when you write every integer from 0 to <code>n</code>. Do it digit position by digit position (ones, tens, hundreds…) instead of looping over every number.`,
sig:"count_ones(n)",st:R`def count_ones(n):
    pass`,
T:[["count_ones(13)","6"],["count_ones(0)","0"],["count_ones(100)","21"],["count_ones(2024)","1613"],["count_ones(10 ** 9)","900000001"]],
h:["For place p (1, 10, 100…): high = n // (p * 10), cur = n // p % 10, low = n % p. If cur == 0: high * p; if cur == 1: high * p + low + 1; else (high + 1) * p."],
sol:R`def count_ones(n):
    total, p = 0, 1
    while p <= n:
        high, cur, low = n // (p * 10), n // p % 10, n % p
        if cur == 0:
            total += high * p
        elif cur == 1:
            total += high * p + low + 1
        else:
            total += (high + 1) * p
        p *= 10
    return total`,
why:`Counting by position (how often each place shows a 1) instead of by number is the standard digit-counting technique.`,
w:["Loop to n and count with str(): O(n log n).","Count, for each place value, how many numbers have a 1 there.",["Split n around the place","Three cases for the current digit","Sum over places"],"Off-by-one when the current digit is exactly 1 (+ low + 1)."]});

P({id:"lx38",tp:"advanced",c:"dsa.segtree",t:"Count reverse pairs",d:"H",pr:2,p:`Count pairs <code>i &lt; j</code> with <code>nums[i] &gt; 2 × nums[j]</code>. Walk right to left and use a Fenwick tree over the sorted distinct values: for each x, count stored values v with <code>v &lt; x / 2</code> (i.e. <code>2v &lt; x</code>), then add x.`,
sig:"reverse_pairs(nums)",st:R`def reverse_pairs(nums):
    pass`,
T:[["reverse_pairs([1, 3, 2, 3, 1])","2"],["reverse_pairs([2, 4, 3, 5, 1])","3"],["reverse_pairs([])","0"],["reverse_pairs([-5, -5])","1"],["reverse_pairs([5, 1, 1, 1])","3"]],
h:["Coordinate-compress the values; for x, find how many stored values satisfy 2v < x with bisect on the sorted values, then query the Fenwick prefix."],
sol:R`import bisect

def reverse_pairs(nums):
    vals = sorted(set(nums))
    tree = [0] * (len(vals) + 1)
    def add(i):
        i += 1
        while i < len(tree):
            tree[i] += 1
            i += i & -i
    def prefix(i):                 # count of stored values with index < i
        s = 0
        while i > 0:
            s += tree[i]
            i -= i & -i
        return s
    count = 0
    for x in reversed(nums):
        k = bisect.bisect_left(vals, x / 2)     # values v with v < x / 2
        count += prefix(k)
        add(bisect.bisect_left(vals, x))
    return count`,
why:`A Fenwick tree over compressed values answers "how many earlier items satisfy a comparison" in O(log n), a pattern behind many counting problems.`,
w:["Check every pair: O(n²).","Scan right to left, storing seen values in a Fenwick tree.",["Compress values","For each x, count stored v < x / 2","Then store x"],"Using integer division x // 2 breaks for odd and negative numbers."]});

P({id:"lx39",tp:"window",c:"dsa.patterns",t:"Substring made of all the words",d:"H",pr:2,p:`<code>words</code> all have the same length. Return the sorted start indexes in <code>s</code> where some concatenation of every word exactly once (in any order) begins. Combine a sliding window (stepping by word length, one pass per offset) with a counter.`,
sig:"concat_starts(s, words)",st:R`def concat_starts(s, words):
    pass`,
T:[["concat_starts('barfoothefoobarman', ['foo', 'bar'])","[0, 9]"],["concat_starts('wordgoodgoodgoodbestword', ['word', 'good', 'best', 'word'])","[]"],["concat_starts('barfoofoobarthefoobarman', ['bar', 'foo', 'the'])","[6, 9, 12]"],["concat_starts('aaa', ['a', 'a'])","[0, 1]"],["concat_starts('', ['a'])","[]"]],
h:["For each offset 0..L−1: slide over words of length L, keep counts in the window, shrink from the left when a word is over-used or unknown."],
sol:R`from collections import Counter

def concat_starts(s, words):
    if not words or not s:
        return []
    L, k, need = len(words[0]), len(words), Counter(words)
    out = []
    for off in range(L):
        left, have, used = off, Counter(), 0
        for right in range(off, len(s) - L + 1, L):
            w = s[right:right + L]
            if w not in need:
                left, have, used = right + L, Counter(), 0
                continue
            have[w] += 1
            used += 1
            while have[w] > need[w]:
                have[s[left:left + L]] -= 1
                left += L
                used -= 1
            if used == k:
                out.append(left)
                have[s[left:left + L]] -= 1
                left += L
                used -= 1
    return sorted(out)`,
why:`It combines two patterns: a sliding window (over words instead of characters) and frequency counting.`,
w:["Check every start with a fresh counter: O(n·k).","L separate windows, each stepping by the word length.",["Loop offsets","Add the next word","Shrink while over-used; reset on unknown words","Record full windows"],"Stepping one character at a time, which mixes word boundaries."]});

P({id:"lx40",tp:"ll",c:"dsa.fastslow",t:"A loop in a circular array",d:"H",pr:2,p:`<code>nums</code> holds non-zero jumps on a circular array: from i you jump to <code>(i + nums[i]) % n</code>. Return whether there is a cycle of length &gt; 1 in which every jump goes in the <b>same</b> direction (all positive or all negative). Use fast/slow pointers from each start, stopping when the direction changes.`,
sig:"circular_loop(nums)",st:R`def circular_loop(nums):
    pass`,
T:[["circular_loop([2, -1, 1, 2, 2])","True"],["circular_loop([-1, -2, -3, -4, -5, 6])","False"],["circular_loop([1, -1, 5, 1, 4])","True"],["circular_loop([1, 1])","True"],["circular_loop([2, 2])","False"]],
h:["nxt(i) = (i + nums[i]) % n. From each start, move while the sign matches; if slow meets fast and the loop isn't a self-loop (nxt(slow) != slow), return True."],
sol:R`def circular_loop(nums):
    n = len(nums)
    nxt = lambda i: (i + nums[i]) % n
    for start in range(n):
        forward = nums[start] > 0
        slow = fast = start
        while True:
            ok = lambda i: (nums[i] > 0) == forward
            slow = nxt(slow)
            if not ok(slow):
                break
            f1 = nxt(fast)
            if not ok(f1):
                break
            fast = nxt(f1)
            if not ok(fast):
                break
            if slow == fast:
                if nxt(slow) != slow:
                    return True
                break
    return False`,
why:`Floyd's algorithm works on any "next" function, here an index jump, with extra rules (direction, length > 1) checked on the way.`,
w:["Simulate from each start with a visited set.","Fast/slow from each start, stopping on a direction change.",["Fix the direction from the start","Advance slow once, fast twice, checking signs","Meeting means a loop","Reject self-loops"],"Accepting a loop of length 1 (a jump onto itself)."]});

P({id:"lx41",tp:"sort",c:"dsa.quickselect",t:"Wiggle sort",d:"H",pr:2,p:`Rearrange <code>nums</code> so that <code>a[0] &lt; a[1] &gt; a[2] &lt; a[3] …</code> and return the new list (an answer always exists for the tests). Find the median, then place the smaller half in the even positions and the larger half in the odd positions, both from the back.`,
sig:"wiggle(nums)",st:R`def wiggle(nums):
    pass`,
setup:R`def is_wiggle(a):
    return all((a[i] < a[i + 1]) if i % 2 == 0 else (a[i] > a[i + 1]) for i in range(len(a) - 1))
def check(nums):
    w = wiggle(nums)
    return is_wiggle(w) and sorted(w) == sorted(nums)`,
T:[["check([1, 5, 1, 1, 6, 4])","True"],["check([1, 3, 2, 2, 3, 1])","True"],["check([4, 5, 5, 6])","True"],["check([1])","True"],["check([2, 1])","True"]],
h:["s = sorted(nums); half = (n + 1) // 2; evens get s[:half] reversed, odds get s[half:] reversed."],
sol:R`def wiggle(nums):
    s = sorted(nums)
    half = (len(s) + 1) // 2
    out = [0] * len(s)
    out[::2] = s[:half][::-1]
    out[1::2] = s[half:][::-1]
    return out`,
why:`Splitting around the median (quickselect gets it in O(n)) and filling from the back keeps equal middle values apart.`,
w:["Try permutations.","Small half on even indexes, large half on odd, both reversed.",["Sort (or quickselect the median)","Split at (n + 1) // 2","Fill evens and odds from the back"],"Filling from the front puts equal median values next to each other."]});

P({id:"lx42",tp:"graph",c:"dsa.shortest",t:"Swim in rising water",d:"H",pr:2,p:`<code>grid[r][c]</code> is the time when that cell becomes swimmable. You start top-left and may move to neighbours whose time ≤ the current time; swimming itself takes no time. Return the earliest time you can reach the bottom-right. This is a shortest path where a path's cost is its <b>maximum</b> cell, not its sum: Dijkstra with max instead of +.`,
sig:"swim_time(grid)",st:R`def swim_time(grid):
    pass`,
T:[["swim_time([[0, 2], [1, 3]])","3"],["swim_time([[0, 1, 2, 3, 4], [24, 23, 22, 21, 5], [12, 13, 14, 15, 16], [11, 17, 18, 19, 20], [10, 9, 8, 7, 6]])","16"],["swim_time([[0]])","0"],["swim_time([[3, 2], [0, 1]])","3"]],
h:["Heap of (time so far, r, c); time to enter a neighbour = max(current, grid of neighbour)."],
sol:R`import heapq

def swim_time(grid):
    n = len(grid)
    best = {(0, 0): grid[0][0]}
    pq = [(grid[0][0], 0, 0)]
    while pq:
        t, r, c = heapq.heappop(pq)
        if (r, c) == (n - 1, n - 1):
            return t
        if t > best[(r, c)]:
            continue
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < n and 0 <= nc < n:
                nt = max(t, grid[nr][nc])
                if nt < best.get((nr, nc), float("inf")):
                    best[(nr, nc)] = nt
                    heapq.heappush(pq, (nt, nr, nc))
    return -1`,
why:`Dijkstra works for any path cost that never decreases as the path grows: sums, maximums, products of numbers ≥ 1.`,
w:["Try every path.","Dijkstra where a path's cost is its largest cell.",["Start with grid[0][0]","Enter neighbour at max(t, its value)","Pop the cheapest","Stop at the target"],"Adding times instead of taking the max."]});

P({id:"lx43",tp:"graph",c:"dsa.mst",t:"Critical edges of the minimum spanning tree",d:"H",pr:2,p:`<code>edges[i] = (u, v, w)</code>. An edge is <b>critical</b> if removing it makes the MST weight larger (or the graph disconnected). Return the sorted list of critical edge indexes. Compute the MST weight with Kruskal, then for each edge rerun Kruskal without it.`,
sig:"critical_edges(n, edges)",st:R`def critical_edges(n, edges):
    pass`,
T:[["critical_edges(5, [(0, 1, 1), (1, 2, 1), (2, 3, 2), (0, 3, 2), (0, 4, 3), (3, 4, 3), (1, 4, 6)])","[0, 1]"],["critical_edges(4, [(0, 1, 1), (1, 2, 1), (2, 3, 1), (0, 3, 1)])","[]"],["critical_edges(2, [(0, 1, 5)])","[0]"],["critical_edges(3, [(0, 1, 1), (1, 2, 2), (0, 2, 3)])","[0, 1]"]],
h:["mst(skip) runs Kruskal ignoring edge skip; returns inf if fewer than n − 1 edges were used."],
sol:R`def critical_edges(n, edges):
    order = sorted(range(len(edges)), key=lambda i: edges[i][2])
    def mst(skip):
        parent = list(range(n))
        def find(x):
            while parent[x] != x:
                parent[x] = parent[parent[x]]
                x = parent[x]
            return x
        total = used = 0
        for i in order:
            if i == skip:
                continue
            u, v, w = edges[i]
            ru, rv = find(u), find(v)
            if ru != rv:
                parent[ru] = rv
                total += w
                used += 1
        return total if used == n - 1 else float("inf")
    base = mst(-1)
    return [i for i in range(len(edges)) if mst(i) > base]`,
why:`Rerunning a known algorithm with one change ("what if this edge didn't exist?") is a practical way to reason about importance; with E small it's fast enough.`,
w:["Enumerate all spanning trees.","Kruskal once for the base weight, then once per removed edge.",["Sort edges once","Kruskal skipping one edge","Heavier or disconnected → critical"],"Not treating a disconnected result as infinitely heavy."]});

P({id:"lx44",tp:"strings",c:"dsa.strmatch",t:"Shortest palindrome by adding to the front",d:"H",pr:2,p:`Return the shortest palindrome you can make by adding characters only in front of <code>s</code>. Find the longest prefix of s that is a palindrome using the KMP failure table of <code>s + "#" + reversed(s)</code>, then put the reverse of the rest in front.`,
sig:"shortest_palindrome(s)",st:R`def shortest_palindrome(s):
    pass`,
T:[["shortest_palindrome('aacecaaa')","'aaacecaaa'"],["shortest_palindrome('abcd')","'dcbabcd'"],["shortest_palindrome('')","''"],["shortest_palindrome('racecar')","'racecar'"],["shortest_palindrome('aab')","'baab'"]],
h:["The last value of the failure table of t = s + '#' + s[::-1] is the length of the longest palindromic prefix."],
sol:R`def shortest_palindrome(s):
    t = s + "#" + s[::-1]
    f, k = [0] * len(t), 0
    for i in range(1, len(t)):
        while k and t[i] != t[k]:
            k = f[k - 1]
        if t[i] == t[k]:
            k += 1
        f[i] = k
    keep = f[-1] if t else 0
    return s[keep:][::-1] + s`,
why:`The KMP failure table answers "longest prefix that's also a suffix" in O(n), which here means "longest palindromic prefix".`,
w:["Check each prefix for being a palindrome: O(n²).","KMP on s + '#' + reverse(s).",["Build t","Failure table","Longest palindromic prefix = last value","Prepend the reversed rest"],"Leaving out the '#', so the match can run past the middle."]});

P({id:"lx45",tp:"dp",c:"dsa.knapsack",t:"Profitable schemes",d:"H",pr:2,p:`A gang of <code>n</code> members can commit crimes; crime i needs <code>group[i]</code> members and earns <code>profit[i]</code>. Each crime can be done at most once and members can't be shared. Count the subsets of crimes using at most n members with total profit at least <code>min_profit</code>, modulo 10⁹ + 7. Knapsack with two capacities: members used and profit (capped at min_profit).`,
sig:"schemes(n, min_profit, group, profit)",st:R`def schemes(n, min_profit, group, profit):
    pass`,
T:[["schemes(5, 3, [2, 2], [2, 3])","2"],["schemes(10, 5, [2, 3, 5], [6, 7, 8])","7"],["schemes(1, 1, [2], [5])","0"],["schemes(3, 0, [1, 1], [0, 0])","4"]],
h:["dp[m][p] = ways using m members with profit min(p, min_profit). For each crime, loop m downwards (0/1 knapsack)."],
sol:R`def schemes(n, min_profit, group, profit):
    MOD = 10 ** 9 + 7
    dp = [[0] * (min_profit + 1) for _ in range(n + 1)]
    dp[0][0] = 1
    for g, pr in zip(group, profit):
        for m in range(n, g - 1, -1):
            for p in range(min_profit, -1, -1):
                q = min(min_profit, p + pr)
                dp[m][q] = (dp[m][q] + dp[m - g][p]) % MOD
    return sum(dp[m][min_profit] for m in range(n + 1)) % MOD`,
why:`Capping the profit dimension at the target ("at least" becomes one bucket) is the trick that keeps the table small.`,
w:["Enumerate all subsets: O(2ⁿ).","0/1 knapsack over (members, capped profit).",["dp[0][0] = 1","For each crime loop members downwards","Cap profit at min_profit","Sum the full-profit column"],"Looping members upwards, which lets a crime be counted twice."]});

P({id:"lx46",tp:"window",c:"dsa.patterns",t:"Which pattern does this problem want?",d:"E",pr:1,p:`Turn the "spot the pattern" checklist into code. <code>pattern_for(desc)</code> lowercases the description and returns the first rule that matches, checked <b>in this order</b>:
<ol><li>contains "top k" or "k largest" or "k smallest" → <code>"heap"</code></li>
<li>contains "sorted" and ("pair" or "two numbers") → <code>"two pointers"</code></li>
<li>contains "sorted" → <code>"binary search"</code></li>
<li>contains ("substring" or "subarray") and ("longest" or "shortest") → <code>"sliding window"</code></li>
<li>contains "shortest path" or "fewest steps" → <code>"bfs"</code></li>
<li>contains "all combinations" or "all permutations" → <code>"backtracking"</code></li>
<li>contains "how many ways" → <code>"dp"</code></li>
<li>otherwise → <code>"hash map"</code></li></ol>`,
sig:"pattern_for(desc)",st:R`def pattern_for(desc):
    pass`,
T:[["pattern_for('Return the top K frequent words')","'heap'"],["pattern_for('Given a sorted array, find a pair summing to target')","'two pointers'"],["pattern_for('Longest substring without repeating characters')","'sliding window'"],["pattern_for('Fewest steps for a knight on a board')","'bfs'"],["pattern_for('How many ways can you climb n stairs?')","'dp'"],["pattern_for('Find the first non-repeating character')","'hash map'"],["pattern_for('Search a sorted rotated array')","'binary search'"],["pattern_for('Generate all permutations of a list')","'backtracking'"]],
h:["Keep the rules as a list of (test function, answer) pairs and return the first that passes, so the order is plain to see."],
sol:R`def pattern_for(desc):
    d = desc.lower()
    has = lambda *words: any(w in d for w in words)
    rules = [
        (lambda: has("top k", "k largest", "k smallest"), "heap"),
        (lambda: has("sorted") and has("pair", "two numbers"), "two pointers"),
        (lambda: has("sorted"), "binary search"),
        (lambda: has("substring", "subarray") and has("longest", "shortest"), "sliding window"),
        (lambda: has("shortest path", "fewest steps"), "bfs"),
        (lambda: has("all combinations", "all permutations"), "backtracking"),
        (lambda: has("how many ways"), "dp"),
    ]
    for test, answer in rules:
        if test():
            return answer
    return "hash map"`,
why:`Real problems don't announce their pattern; the words in the statement do. Writing the clues down as ordered rules is exactly the checklist to run in your head in an interview.`,
w:["A long if/elif chain (works, harder to reorder).","An ordered list of (rule, answer) pairs; the first match wins.",["Lowercase","Check rules in order","Default to hash map"],"Checking 'sorted' alone before 'sorted + pair' sends pair problems to binary search."]});
