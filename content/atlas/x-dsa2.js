// More for the DSA lessons, part 2 (trees to advanced): deeper notes, runnable worked examples,
// extra questions and follow-ups, and new lessons: two heaps, more shortest paths, minimum spanning
// trees, string matching and knapsack.
{
MORE({id:"dsa.tree",
deep:`<p><b>Two ways to think about tree recursion:</b></p>
<ul><li><b>Bottom-up (return values):</b> each call returns something about its subtree (height, sum, is-balanced, best path) and the parent combines them. Diameter, balanced check, maximum path sum.</li>
<li><b>Top-down (pass state down):</b> each call receives information from its ancestors (current path sum, allowed value range, depth). Path sum, validate BST, right-side view by depth.</li></ul>
<p><b>Traversals:</b> preorder (node, left, right) copies or serialises a tree; inorder (left, node, right) gives sorted order in a BST; postorder (left, right, node) computes from children up; level order (BFS with a queue) processes by depth.</p>`,
ex:[{t:"Max path sum, right side view, and serialise/deserialise",code:R`from collections import deque

class T:
    def __init__(self, v, l=None, r=None): self.v, self.l, self.r = v, l, r

def max_path_sum(root):
    best = float("-inf")
    def gain(n):                       # best downward path starting at n
        nonlocal best
        if not n: return 0
        l, r = max(gain(n.l), 0), max(gain(n.r), 0)   # drop negative branches
        best = max(best, n.v + l + r)                 # path bending at n
        return n.v + max(l, r)
    gain(root)
    return best

def right_view(root):
    out, q = [], deque([root] if root else [])
    while q:
        for i in range(len(q)):
            n = q.popleft()
            if i == 0: out.append(n.v)        # we push right child first
            for c in (n.r, n.l):
                if c: q.append(c)
    return out

def serialise(n):
    return "#" if not n else f"{n.v},{serialise(n.l)},{serialise(n.r)}"
def deserialise(s):
    it = iter(s.split(","))
    def build():
        x = next(it)
        return None if x == "#" else T(int(x), build(), build())
    return build()

root = T(-10, T(9), T(20, T(15), T(7)))
print(max_path_sum(root))           # 42 = 15 + 20 + 7
print(right_view(root))             # [-10, 20, 7]
s = serialise(root); print(s); print(serialise(deserialise(s)) == s)`,run:true}],
q:[{q:"Check whether a binary tree is height-balanced in O(n).",a:`<p>Post-order recursion that returns the height of a subtree, or −1 if it's already unbalanced. At each node, if either child returns −1 or the heights differ by more than 1, return −1; otherwise return 1 + max. Each node is visited once.</p>`,
 f:[["What's the naive approach's cost?","Calling a separate height() at every node is O(n log n) for balanced trees and O(n²) for skewed ones."]]},
 {q:"Serialise and deserialise a binary tree.",a:`<p>Preorder with a marker for empty children ("#") captures the shape uniquely. Deserialise by reading tokens in the same order with a recursive builder. Level-order with markers works too. Both are O(n).</p>`,
 f:[["Why do you need null markers?","Without them, different trees can produce the same preorder sequence; the markers record exactly where subtrees end."]]}],
fx:{1:[["A tree has a million nodes. For which shape does BFS need less memory than DFS?","For a chain: every node has only one child. Then the queue never holds more than one node, while the recursion is a million calls deep, and Python would stop it after about 1,000. In a perfect tree it's the other way round: about 20 calls deep, but half a million nodes in the queue. So take BFS for a deep, narrow tree, and DFS for a wide, shallow one."]]}});

MORE({id:"dsa.bst",
deep:`<p>In a BST, every value in the left subtree is smaller than the node and every value in the right is larger, so search, insert and delete follow one path: O(h), where h is the height. Balanced trees (AVL, red-black) keep h = O(log n); an unbalanced BST built from sorted input degenerates into a list with h = n.</p>
<p><b>Deletion</b> has three cases: a leaf (remove it), one child (replace the node with its child), two children (replace the value with the in-order successor, the minimum of the right subtree, then delete that successor). Python has no built-in balanced BST; <code>sortedcontainers.SortedList</code> or bisect on a list fills the gap in practice.</p>`,
ex:[{t:"Validate with ranges, k-th smallest via inorder, and lowest common ancestor in a BST",code:R`class T:
    def __init__(self, v, l=None, r=None): self.v, self.l, self.r = v, l, r

def valid(n, lo=float("-inf"), hi=float("inf")):
    if not n: return True
    if not lo < n.v < hi: return False
    return valid(n.l, lo, n.v) and valid(n.r, n.v, hi)

def kth_smallest(root, k):
    stack, n = [], root
    while stack or n:
        while n: stack.append(n); n = n.l
        n = stack.pop(); k -= 1
        if k == 0: return n.v
        n = n.r

def lca(root, p, q):
    while root:
        if p < root.v and q < root.v: root = root.l
        elif p > root.v and q > root.v: root = root.r
        else: return root.v            # the split point

root = T(6, T(2, T(0), T(4, T(3), T(5))), T(8, T(7), T(9)))
print(valid(root), valid(T(5, T(1), T(4, T(3), T(6)))))   # True False
print(kth_smallest(root, 3), lca(root, 3, 5), lca(root, 2, 8))`,run:true}],
q:[{q:"Find the in-order successor of a node in a BST.",a:`<p>If the node has a right subtree, the successor is the leftmost node of that subtree. Otherwise, search from the root: whenever you go left, the current node is a candidate successor. O(h).</p>`,
 f:[["What if nodes have parent pointers?","Without a right subtree, walk up until you arrive from a left child; that parent is the successor."]]}],
fx:{1:[["All the data fits into memory. Does a B-tree still make sense there?","Yes, with smaller nodes. Memory is slow too, compared with the cache of the processor: every step to a node somewhere else can cost about 100 nanoseconds. If ten keys lie side by side in one node, they come into the cache nearly together, and the tree has far fewer levels. That's why Rust's <code>BTreeMap</code> is such a tree, although it only lives in memory."]]}});

MORE({id:"dsa.heap",
deep:`<p>A binary heap is a complete binary tree stored in an array: children of i are at 2i+1 and 2i+2, the parent at (i−1)//2. Push appends and "sifts up"; pop swaps the root with the last element, removes it and "sifts down". Both are O(log n); peeking at the minimum is O(1).</p>
<p><b>Heap patterns:</b> top-k (keep a size-k heap of the best so far), k-way merge (heap of the current head of each list), scheduling (always run the most urgent/earliest), Dijkstra and Prim (closest unvisited node), and two heaps for running medians. Python's heapq is a min-heap; negate keys for a max-heap, and use (priority, counter, item) tuples so ties don't compare items.</p>`,
ex:[{t:"Merge k sorted lists and a task scheduler with a heap",code:R`import heapq
from collections import Counter, deque

def merge_k(lists):
    h = [(lst[0], i, 0) for i, lst in enumerate(lists) if lst]
    heapq.heapify(h); out = []
    while h:
        v, i, j = heapq.heappop(h)
        out.append(v)
        if j + 1 < len(lists[i]):
            heapq.heappush(h, (lists[i][j + 1], i, j + 1))
    return out
print(merge_k([[1, 4, 5], [1, 3, 4], [2, 6]]))

def least_interval(tasks, n):
    """CPU tasks with cooldown n between equal tasks: minimum time units."""
    h = [-c for c in Counter(tasks).values()]; heapq.heapify(h)
    cooling = deque()                 # (ready_time, negative count)
    t = 0
    while h or cooling:
        t += 1
        if h:
            c = heapq.heappop(h) + 1  # run the most frequent remaining task
            if c: cooling.append((t + n, c))
        if cooling and cooling[0][0] == t:
            heapq.heappush(h, cooling.popleft()[1])
    return t
print(least_interval(list("AAABBB"), 2))   # 8: A B idle A B idle A B`,run:true}],
q:[{q:"Find the k-th smallest element in a sorted matrix (rows and columns sorted).",a:`<p>Push the first element of each row into a min-heap with its position; pop k times, each time pushing the next element in the popped element's row. O(k log n). An alternative is binary search on the value range, counting elements ≤ mid with a staircase walk in O(n) per step.</p>`,
 f:[["Which is better for large k?","Binary search on values: O(n log(max − min)) regardless of k."]]}],
fx:{2:[["If you push the items one by one, it's O(n log n) in the worst case. Why not O(n) as well?","Because then the items climb up, and most of them have a long way. About half of all nodes lie at the bottom. If each new item is the smallest so far, it goes all the way to the top: with a million items, that's up to 19 levels. With heapify the items sink down. That lower half has nothing below it, so it doesn't move at all."]]}});

CON({id:"dsa.twoheaps",d:"dsa",lv:3,after:"dsa.heap",n:"Two heaps: running medians and balanced halves",
eli5:`Split a class into a short half and a tall half. If you always know the tallest of the short half and the shortest of the tall half, the middle height is right there between them.`,
body:`<p>Keep the smaller half of the numbers in a <b>max-heap</b> and the larger half in a <b>min-heap</b>, with sizes equal or the max-heap one larger. The median is then the top of the max-heap (odd count) or the average of both tops (even count).</p>
<p><b>Adding a number:</b> push it to the max-heap, move the max-heap's top to the min-heap (so every small ≤ every large), and if the min-heap is now bigger, move its top back. Each insertion is O(log n); reading the median is O(1).</p>
<p><b>Where it appears:</b> median of a data stream, sliding window median (add "lazy deletion": remember values to delete and discard them when they surface at a top), and scheduling problems like IPO (maximise capital: a min-heap of projects by cost, a max-heap of affordable projects by profit).</p>`,
keys:["Max-heap for the lower half, min-heap for the upper half.","Keep sizes balanced: lower has the same count or one more.","Median in O(1); insert in O(log n).","Sliding window: lazy deletion with a counter of pending removals."],
q:[{q:"Find the median of a stream of numbers.",a:R`<p>I split the numbers into a lower and an upper half and only watch the border. The lower half goes into a <b>max-heap</b>, the upper half into a <b>min-heap</b>. So the two numbers next to the border are the two tops.</p>
<p>A new number goes into the lower heap first. Then the largest of the lower heap moves to the upper one. If the upper heap now holds more numbers, its smallest moves back. So the sizes differ by at most one. With an odd count, the median is the top of the lower heap, otherwise the average of both tops. After 5, 2 and 8, the lower heap holds 2 and 5, the upper one 8, and the median is 5.</p>
<p>Adding a number costs O(log n), reading the median O(1). Python's <code>heapq</code> normally keeps the smallest item on top, so I store the lower half with a minus sign. The memory is O(n), because any number may still come to the border later.</p>`,
 f:[["What if all numbers are whole, and 99% of them lie between 0 and 100?","Then the median lies in that range too. Keep a counter for each value from 0 to 100, plus how many numbers lie below 0; walking the counters finds the median in about 100 steps. The numbers outside don't need to be sorted, only counted."],["Ten servers each know the median of their own numbers. Can you work out the median of all the numbers from that?","No. Say one server has 10, 20 and 30, and another has 30, 100 and 110. The medians, 20 and 100, have an average of 60. But the median of all six is 30. You can add up counts, but not medians. So let each server count how many numbers fall into each range, such as 0 to 9. Add up the counts and find the middle: the error is smaller than one range."]]},
 {q:"IPO: with initial capital w, pick at most k projects (each has a cost and profit) to maximise final capital.",a:`<p>Sort projects by cost (or a min-heap by cost). Repeat k times: move every project with cost ≤ current capital into a max-heap by profit, then take the most profitable one. If the max-heap is empty, stop. O(n log n).</p>`,
 f:[["Why is greedy correct here?","Profits are never negative and capital only grows, so taking the largest affordable profit now never reduces future options."]]},
 {q:"Why not just keep a sorted list and read the middle element?",a:`<p>Reading the middle is O(1), but inserting into a sorted Python list is O(n) because elements shift. Two heaps make each insertion O(log n). A balanced BST or SortedList also gives O(log n) and supports deletions more directly.</p>`,
 f:[["When would SortedList be the better choice?","When you also need deletions of arbitrary values or other order statistics (the k-th element), as in sliding window median."]]}],
ex:[{t:"Median finder",code:R`import heapq

class MedianFinder:
    def __init__(self):
        self.lo = []   # max-heap via negatives: the smaller half
        self.hi = []   # min-heap: the larger half
    def add(self, x):
        heapq.heappush(self.lo, -x)
        heapq.heappush(self.hi, -heapq.heappop(self.lo))   # keep lo <= hi
        if len(self.hi) > len(self.lo):
            heapq.heappush(self.lo, -heapq.heappop(self.hi))
    def median(self):
        if len(self.lo) > len(self.hi):
            return -self.lo[0]
        return (-self.lo[0] + self.hi[0]) / 2

m = MedianFinder()
for x in [5, 15, 1, 3, 8, 7, 9, 10]:
    m.add(x)
    print(f"added {x:>2}  median {m.median()}")`,run:true}],
rel:{dsa:["heap"],c:["dsa.heap","py.collections"]}});

MORE({id:"dsa.graph",
deep:`<p><b>Representations:</b> adjacency list (dict of lists, O(V + E) space, the default), adjacency matrix (O(V²), fast edge checks for dense graphs), edge list (for Kruskal or Bellman–Ford). Grids are implicit graphs: neighbours are the 4 (or 8) adjacent cells.</p>
<p><b>Traversal templates:</b> BFS with a deque and a visited set marked when <i>enqueuing</i> (not when dequeuing, or nodes get queued many times); DFS recursive or with an explicit stack. Count connected components by starting a traversal from every unvisited node. Detect cycles: undirected (a visited neighbour that isn't the parent), directed (a node currently on the recursion stack, the "grey" colour).</p>
<p><b>Bipartite check:</b> 2-colour with BFS; a conflict means an odd cycle.</p>`,
ex:[{t:"BFS shortest path on a grid, clone a graph, and a bipartite check",code:R`from collections import deque

def shortest_path(grid):          # 0 = open, 1 = wall; from top-left to bottom-right
    R, C = len(grid), len(grid[0])
    if grid[0][0] or grid[R-1][C-1]: return -1
    q = deque([(0, 0, 1)]); seen = {(0, 0)}
    while q:
        r, c, d = q.popleft()
        if (r, c) == (R - 1, C - 1): return d
        for dr in (-1, 0, 1):
            for dc in (-1, 0, 1):              # 8 directions
                nr, nc = r + dr, c + dc
                if 0 <= nr < R and 0 <= nc < C and not grid[nr][nc] and (nr, nc) not in seen:
                    seen.add((nr, nc)); q.append((nr, nc, d + 1))   # mark on enqueue
    return -1
print(shortest_path([[0, 0, 0], [1, 1, 0], [1, 1, 0]]))   # 4

def is_bipartite(adj):
    color = {}
    for s in adj:
        if s in color: continue
        color[s] = 0; q = deque([s])
        while q:
            u = q.popleft()
            for v in adj[u]:
                if v not in color: color[v] = 1 - color[u]; q.append(v)
                elif color[v] == color[u]: return False
    return True
print(is_bipartite({0: [1, 3], 1: [0, 2], 2: [1, 3], 3: [0, 2]}))   # True (square)
print(is_bipartite({0: [1, 2], 1: [0, 2], 2: [0, 1]}))              # False (triangle)

def clone(adj, start):           # deep-copy a graph given as adjacency dict
    copies = {}
    def dfs(u):
        if u in copies: return
        copies[u] = []
        for v in adj[u]:
            dfs(v); copies[u].append(v)
    dfs(start); return copies
print(clone({1: [2, 4], 2: [1, 3], 3: [2, 4], 4: [1, 3]}, 1))`,run:true}],
q:[{q:"Word ladder: the fewest one-letter changes from 'hit' to 'cog' using words from a list.",a:`<p>BFS over words, where neighbours differ by one letter. Generate neighbours efficiently with wildcard patterns: map "h*t", "*it", "hi*" to the words matching them, so each word's neighbours are found in O(L) lookups. The BFS level when 'cog' is reached is the answer. Bidirectional BFS from both ends cuts the explored states dramatically.</p>`,
 f:[["Why is bidirectional BFS faster?","If each level grows by a factor b, one search explores about b^d states; two searches meeting in the middle explore about 2·b^(d/2)."]]}],
fx:{1:[["You need the shortest way, but BFS runs out of memory. What else can you try?","If I know the goal, I search from both ends. Otherwise I use DFS with a limit: first one step deep, then two, then three, until the goal turns up. That's the shortest distance, with only one path in memory. The upper levels are repeated, but most positions lie in the deepest one. It's a bad idea on a grid, where many ways lead to the same cell."]],2:[["And if the weights are 1, 2 or 3?","Cut the long edges into pieces. An edge of weight 3 becomes three edges of weight 1, with two extra nodes in between. Then a plain BFS finds the shortest way. There are at most three times as many edges as before, so it's still O(V + E). With weights of up to a million, the graph would get far too big. Then I'd take Dijkstra's algorithm."]]}});

MORE({id:"dsa.topo",
deep:`<p><b>Kahn's algorithm (BFS):</b> compute in-degrees; queue all nodes with in-degree 0; repeatedly pop a node, append it to the order, and decrement its neighbours' in-degrees, queueing any that reach 0. If the order has fewer than V nodes, there's a cycle. <b>DFS version:</b> append each node to a list after visiting all its descendants (post-order), then reverse the list; a node seen while still "in progress" means a cycle.</p>
<p><b>Uses:</b> build systems and package managers, course schedules, spreadsheet recalculation, task pipelines (Airflow DAGs), "alien dictionary" (derive letter order from sorted words).</p>`,
ex:[{t:"Course order with Kahn's algorithm, and the alien dictionary",code:R`from collections import deque, defaultdict

def course_order(n, prereqs):
    adj = defaultdict(list); indeg = [0] * n
    for course, pre in prereqs:
        adj[pre].append(course); indeg[course] += 1
    q = deque(i for i in range(n) if indeg[i] == 0); order = []
    while q:
        u = q.popleft(); order.append(u)
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0: q.append(v)
    return order if len(order) == n else []      # [] means a cycle

print(course_order(4, [[1, 0], [2, 0], [3, 1], [3, 2]]))
print(course_order(2, [[0, 1], [1, 0]]))

def alien_order(words):
    adj = {c: set() for w in words for c in w}; indeg = {c: 0 for c in adj}
    for a, b in zip(words, words[1:]):
        for x, y in zip(a, b):
            if x != y:
                if y not in adj[x]: adj[x].add(y); indeg[y] += 1
                break
        else:
            if len(a) > len(b): return ""           # "abc" before "ab" is invalid
    q = deque(c for c in adj if indeg[c] == 0); out = []
    while q:
        c = q.popleft(); out.append(c)
        for d in adj[c]:
            indeg[d] -= 1
            if indeg[d] == 0: q.append(d)
    return "".join(out) if len(out) == len(adj) else ""
print(alien_order(["wrt", "wrf", "er", "ett", "rftt"]))   # wertf`,run:true}],
q:[{q:"Find the minimum number of semesters to finish all courses if you can take any number of courses per semester.",a:`<p>Kahn's algorithm level by level: each BFS "layer" of in-degree-0 courses is one semester. The answer is the number of layers (the longest path in the DAG), or −1 if a cycle prevents finishing.</p>`,
 f:[["What if you can take at most k courses per semester?","It becomes much harder (NP-hard in general); for small n, use bitmask DP over the set of completed courses."]]}],
fx:{0:[["Later, somebody adds one more prerequisite. Do you have to check the whole graph again?","No, only what comes after the new pair. Say a must now come before b. That closes a circle only if there's already a way from b to a. So I search from b, and if I meet a, I refuse the new rule. In the worst case that's still O(V + E). But usually only a small part of the graph lies behind b."]]}});

MORE({id:"dsa.dijkstra",
deep:`<p><b>Dijkstra with heapq:</b> push (distance, node); pop the smallest; skip it if it's stale (a shorter distance was already recorded); relax its edges and push improvements. O((V + E) log V). It's correct because, with non-negative weights, the closest unfinished node can't be reached more cheaply through nodes that are farther away.</p>
<p><b>Variants:</b> stop early when the target is popped; state-expanded graphs (node + number of stops used, node + fuel); maximise probability (use −log or a max-heap); "minimise the maximum edge on the path" (pop the smallest bottleneck). A* adds a heuristic estimate of remaining distance to explore toward the goal first.</p>`,
ex:[{t:"Dijkstra with path reconstruction, and a stops-limited variant",code:R`import heapq
from collections import defaultdict

def dijkstra(edges, src):
    adj = defaultdict(list)
    for u, v, w in edges: adj[u].append((v, w))
    dist, prev = {src: 0}, {}
    h = [(0, src)]
    while h:
        d, u = heapq.heappop(h)
        if d > dist[u]: continue                 # stale entry
        for v, w in adj[u]:
            if d + w < dist.get(v, float("inf")):
                dist[v] = d + w; prev[v] = u
                heapq.heappush(h, (d + w, v))
    return dist, prev

def path(prev, src, dst):
    p = [dst]
    while p[-1] != src: p.append(prev[p[-1]])
    return p[::-1]

edges = [("A", "B", 4), ("A", "C", 1), ("C", "B", 2), ("B", "D", 1), ("C", "D", 5)]
dist, prev = dijkstra(edges, "A")
print(dist, path(prev, "A", "D"))      # D at 4 via A C B D

def cheapest_with_stops(n, flights, src, dst, k):
    """Cheapest price using at most k stops: Bellman-Ford limited to k+1 rounds."""
    cost = [float("inf")] * n; cost[src] = 0
    for _ in range(k + 1):
        nxt = cost[:]                      # copy: each round adds at most one edge
        for u, v, w in flights:
            if cost[u] + w < nxt[v]: nxt[v] = cost[u] + w
        cost = nxt
    return cost[dst] if cost[dst] < float("inf") else -1
print(cheapest_with_stops(4, [[0,1,100],[1,2,100],[2,0,100],[1,3,600],[2,3,200]], 0, 3, 1))   # 700`,run:true}],
q:[{q:"Path with minimum effort: in a height grid, minimise the largest height difference along a path.",a:`<p>Dijkstra where a path's cost is the maximum edge (height difference) seen so far instead of the sum: new_cost = max(cost, |h1 − h2|). Pop the smallest cost; the first time the target is popped, that's the answer. Alternatively, binary search on the allowed effort with BFS, or union-find adding edges in increasing order.</p>`,
 f:[["Why does Dijkstra still work with max instead of sum?","The path cost is still monotonic (extending a path never decreases it), which is all the greedy argument needs."]]}],
fx:{1:[["Each node needs some time of its own before it passes the signal on. Does Dijkstra still work?","Yes, if I add the node's time to every edge that leaves it. From a node that needs 3 ms, a connection of 5 ms then counts 8. No time is below zero, so nothing else changes. The last node on a way adds nothing, and that's right: the question is when it gets the signal, not when it passes it on."]]}});

CON({id:"dsa.shortest",d:"dsa",lv:3,after:"dsa.dijkstra",n:"More shortest paths: Bellman–Ford, Floyd–Warshall and DAGs",
eli5:`Dijkstra is the fast route planner that assumes no road pays you to drive it. When some roads have refunds (negative costs), you need a slower planner that keeps re-checking every road until nothing improves.`,
body:`<table><tr><th>Algorithm</th><th>Handles</th><th>Time</th><th>Use when</th></tr>
<tr><td>BFS</td><td>unweighted</td><td>O(V + E)</td><td>every edge costs the same</td></tr>
<tr><td>0-1 BFS</td><td>weights 0 or 1</td><td>O(V + E)</td><td>two edge costs</td></tr>
<tr><td>Dijkstra</td><td>non-negative weights</td><td>O((V + E) log V)</td><td>the default for weighted graphs</td></tr>
<tr><td>DAG relaxation</td><td>any weights, no cycles</td><td>O(V + E)</td><td>topological order is available</td></tr>
<tr><td>Bellman–Ford</td><td>negative weights</td><td>O(V·E)</td><td>negatives, or "at most k edges"; detects negative cycles</td></tr>
<tr><td>Floyd–Warshall</td><td>all pairs, negatives</td><td>O(V³)</td><td>small V (≤ ~400), all-pairs distances</td></tr></table>
<p><b>Bellman–Ford:</b> relax every edge V−1 times; any further improvement means a negative cycle reachable from the source. <b>Floyd–Warshall:</b> for each intermediate node k, for each pair (i, j): dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j]). The k loop must be outermost.</p>`,
keys:["Negative edges → Bellman–Ford; negative cycle if the V-th round still improves.","All pairs on a small graph → Floyd–Warshall, k outermost.","DAG → relax in topological order, O(V + E), even with negatives.","'At most k edges' → k rounds of Bellman–Ford with a copy per round ('at most k stops' → k + 1 rounds)."],
q:[{q:"How do you detect a negative cycle, and why does it make shortest paths undefined?",a:`<p>Run Bellman–Ford's V−1 rounds, then one more: if any edge can still be relaxed, a negative cycle is reachable. Going around a negative cycle lowers the cost every time, so there's no minimum: the "shortest" path is −∞.</p>`,
 f:[["Where do negative cycles matter in practice?","Currency arbitrage: with edge weights −log(rate), a negative cycle is a sequence of exchanges that makes money."],["How would you find which nodes are affected?","Any node reachable from a node relaxed in the V-th round has distance −∞; mark them with a BFS/DFS from those nodes."]]},
 {q:"Why must the intermediate node loop be the outer loop in Floyd–Warshall?","a":`<p>The DP invariant is: after processing k, dist[i][j] is the shortest path using only intermediates from {0..k}. Each stage depends on the completed previous stage for all pairs, so k must be outermost; putting it inside gives wrong answers.</p>`,
 f:[["How do you reconstruct the path?","Keep next[i][j], initialised to j for direct edges and updated to next[i][k] whenever going through k is better."]]},
 {q:"Longest path in a DAG: how, and why is it hard in general graphs?",a:`<p>In a DAG, process nodes in topological order and relax with max instead of min (or negate weights and find the shortest path): O(V + E). In general graphs with cycles, longest simple path is NP-hard (it would solve Hamiltonian path).</p>`,
 f:[["Give a practical use.","Critical path in project scheduling: the longest chain of dependent tasks determines the minimum project duration."]]}],
ex:[{t:"Bellman–Ford with negative-cycle detection, and Floyd–Warshall",code:R`INF = float("inf")

def bellman_ford(n, edges, src):
    dist = [INF] * n; dist[src] = 0
    for _ in range(n - 1):
        changed = False
        for u, v, w in edges:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w; changed = True
        if not changed: break            # early exit
    neg = any(dist[u] + w < dist[v] for u, v, w in edges)
    return dist, neg

print(bellman_ford(4, [(0, 1, 4), (0, 2, 5), (1, 2, -3), (2, 3, 2)], 0))
print(bellman_ford(3, [(0, 1, 1), (1, 2, -2), (2, 1, 1)], 0)[1])   # True: 1->2->1 is -1

def floyd(n, edges):
    d = [[0 if i == j else INF for j in range(n)] for i in range(n)]
    for u, v, w in edges: d[u][v] = min(d[u][v], w)
    for k in range(n):                   # k outermost!
        for i in range(n):
            for j in range(n):
                if d[i][k] + d[k][j] < d[i][j]:
                    d[i][j] = d[i][k] + d[k][j]
    return d

for row in floyd(4, [(0, 1, 3), (1, 2, 1), (2, 3, 2), (0, 3, 10), (3, 0, 1)]):
    print(row)`,run:true}],
rel:{dsa:["graph"],c:["dsa.dijkstra","dsa.topo","dsa.dp"]}});

MORE({id:"dsa.unionfind",
deep:`<p>Union-find stores a parent pointer per element; the root of a tree identifies the set. <code>find</code> follows parents to the root, <code>union</code> links two roots. With <b>path compression</b> (point nodes directly at the root during find) and <b>union by size/rank</b> (attach the smaller tree under the larger), operations take O(α(n)), the inverse Ackermann function, which is under 5 for any realistic n.</p>
<p><b>Uses:</b> connected components that grow over time (online connectivity), Kruskal's MST, detecting a cycle in an undirected graph, accounts merge, number of islands II (cells added one at a time), and grouping equivalent items (similar strings, equations like a == b).</p>`,
ex:[{t:"A reusable DSU, then accounts merge",code:R`class DSU:
    def __init__(self): self.parent, self.size = {}, {}
    def find(self, x):
        self.parent.setdefault(x, x); self.size.setdefault(x, 1)
        root = x
        while self.parent[root] != root: root = self.parent[root]
        while self.parent[x] != root:            # path compression
            self.parent[x], x = root, self.parent[x]
        return root
    def union(self, a, b):
        ra, rb = self.find(a), self.find(b)
        if ra == rb: return False
        if self.size[ra] < self.size[rb]: ra, rb = rb, ra
        self.parent[rb] = ra; self.size[ra] += self.size[rb]   # union by size
        return True

def accounts_merge(accounts):
    d, owner = DSU(), {}
    for name, *emails in accounts:
        for e in emails:
            owner[e] = name; d.union(emails[0], e)
    groups = {}
    for e in owner: groups.setdefault(d.find(e), []).append(e)
    return sorted([owner[r]] + sorted(es) for r, es in groups.items())

print(accounts_merge([["John", "a@x", "b@x"], ["John", "c@x"], ["John", "b@x", "d@x"], ["Mary", "m@x"]]))`,run:true}],
q:[{q:"Number of islands II: land cells are added one at a time; report the island count after each addition.",a:`<p>Start with count 0. When a cell becomes land, count += 1 and make it its own set; for each land neighbour, if union succeeds (different sets), count −= 1. Report count after each addition. O(k·α(n)) for k additions, far better than re-running BFS each time.</p>`,
 f:[["Why can't union-find easily handle removing land?","It only merges sets; splitting is not supported. For deletions, process operations in reverse (deletions become additions) or use other dynamic connectivity structures."]]}],
fx:{1:[["You need an undo: take back the last union. Which of the two tricks do you give up?","Path compression. A union by size changes only two entries: the parent of one root, and the size of the other. I put the old values on a stack, and an undo is one step. A <code>find</code> with path compression can change many parents, and I'd have to note them all. Without it, each walk is still short: at most log₂ n steps."]]}});

CON({id:"dsa.mst",d:"dsa",lv:3,after:"dsa.unionfind",n:"Minimum spanning trees: Kruskal and Prim",
eli5:`You need to connect every village with roads, and each possible road has a building cost. A minimum spanning tree is the cheapest set of roads that still lets anyone travel between any two villages.`,
body:`<p>A <b>spanning tree</b> connects all V nodes of a connected, undirected, weighted graph with exactly V−1 edges and no cycles. The <b>minimum</b> spanning tree has the smallest total weight.</p>
<ul><li><b>Kruskal:</b> sort edges by weight; add each edge if it joins two different components (checked with union-find). O(E log E). Natural when you have an edge list.</li>
<li><b>Prim:</b> grow one tree from any start node, always adding the cheapest edge leaving the tree (a min-heap of candidate edges). O(E log V). Natural for adjacency lists and dense graphs.</li></ul>
<p>Both are greedy and correct because of the <b>cut property</b>: for any split of the nodes into two groups, the lightest edge crossing the split belongs to some MST.</p>
<p><b>Applications:</b> network and cable layout, clustering (remove the k−1 heaviest MST edges to get k clusters), approximation for the travelling salesman problem, and interview problems like "min cost to connect all points".</p>`,
keys:["V−1 edges, no cycles, minimum total weight.","Kruskal = sort edges + union-find.","Prim = grow from a node with a min-heap.","Correct because of the cut property."],
q:[{q:"Minimum cost to connect all points, where the cost is the Manhattan distance.",a:`<p>It's an MST on a complete graph of n points. Prim's algorithm with an O(n²) array version (no heap, since the graph is dense) is simplest: keep the cheapest known connection cost for each point outside the tree, add the cheapest, then update costs from it. O(n²) time, O(n) space.</p>`,
 f:[["Why not Kruskal here?","There are n² edges to generate and sort: O(n² log n) time and O(n²) memory, worse than array-based Prim."],["How would you add an MST for millions of 2-D points?","Use geometry: only edges of the Delaunay triangulation (or, for Manhattan distance, a few nearest neighbours per octant) can be in the MST. That leaves only O(n) candidate edges, and finding them takes O(n log n) time."]]},
 {q:"Is the MST unique?",a:`<p>If all edge weights are distinct, yes. With equal weights, several MSTs can exist, all with the same total weight.</p>`,
 f:[["How can you tell if an edge is in every MST?","It's critical if removing it increases the MST weight (or disconnects the graph); find critical edges by recomputing the MST without each candidate edge."]]},
 {q:"How does a shortest-path tree differ from a minimum spanning tree?",a:`<p>A shortest-path tree (from Dijkstra) minimises the distance from one source to every node; an MST minimises the total edge weight of the whole tree. They can differ: the MST may route a node through a long chain of cheap edges that's far from the source.</p>`,
 f:[["Give a quick example.","Triangle A–B 2, B–C 2, A–C 3. MST takes A–B and B–C (total 4), so C is 4 from A; the shortest-path tree from A uses A–C directly (3)."]]}],
ex:[{t:"Kruskal and Prim on the same graph",code:R`import heapq

def kruskal(n, edges):
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]   # path halving
            x = parent[x]
        return x
    total, used = 0, []
    for w, u, v in sorted(edges):
        ru, rv = find(u), find(v)
        if ru != rv:
            parent[ru] = rv; total += w; used.append((u, v, w))
    return total, used

def prim(n, edges):
    adj = [[] for _ in range(n)]
    for w, u, v in edges: adj[u].append((w, v)); adj[v].append((w, u))
    seen, total, h = set(), 0, [(0, 0)]
    while h and len(seen) < n:
        w, u = heapq.heappop(h)
        if u in seen: continue
        seen.add(u); total += w
        for e in adj[u]:
            if e[1] not in seen: heapq.heappush(h, e)
    return total

edges = [(1, 0, 1), (4, 0, 2), (3, 1, 2), (2, 1, 3), (5, 2, 3), (7, 3, 4), (6, 2, 4)]
print(kruskal(5, edges))
print(prim(5, edges))

def min_cost_points(pts):                    # dense Prim, O(n^2)
    n = len(pts); cost = [float("inf")] * n; cost[0] = 0
    inside = [False] * n; total = 0
    for _ in range(n):
        u = min((c, i) for i, c in enumerate(cost) if not inside[i])[1]
        inside[u] = True; total += cost[u]
        for v in range(n):
            if not inside[v]:
                d = abs(pts[u][0] - pts[v][0]) + abs(pts[u][1] - pts[v][1])
                cost[v] = min(cost[v], d)
    return total
print(min_cost_points([[0, 0], [2, 2], [3, 10], [5, 2], [7, 0]]))   # 20`,run:true}],
rel:{dsa:["graph"],c:["dsa.unionfind","dsa.greedy","dsa.dijkstra"]}});

MORE({id:"dsa.trie",
deep:`<p>Each trie node maps a character to a child and marks whether a word ends there. Insert and search take O(L) for a word of length L, independent of how many words are stored. Store extra data at nodes for richer queries: a count of words passing through (prefix counts), the top suggestions (autocomplete), or the word itself at its end node (Word Search II).</p>
<p><b>Variants:</b> a <b>bitwise trie</b> over the binary digits of numbers finds the maximum XOR pair in O(n · 32); a <b>compressed trie</b> (radix tree) merges single-child chains, used in routers and some databases.</p>`,
ex:[{t:"A trie with prefix counts, wildcard search, and the maximum XOR pair",code:R`class Trie:
    def __init__(self): self.root = {}
    def insert(self, w):
        n = self.root
        for ch in w:
            n = n.setdefault(ch, {"#count": 0}); n["#count"] += 1
        n["$"] = True
    def count_prefix(self, p):
        n = self.root
        for ch in p:
            if ch not in n: return 0
            n = n[ch]
        return n["#count"]
    def search(self, w, n=None):          # '.' matches any letter
        n = self.root if n is None else n
        for i, ch in enumerate(w):
            if ch == ".":
                return any(self.search(w[i + 1:], c) for k, c in n.items() if not k.startswith("#") and k != "$")
            if ch not in n: return False
            n = n[ch]
        return n.get("$", False)

t = Trie()
for w in ["apple", "app", "apply", "ape", "bat"]: t.insert(w)
print(t.count_prefix("ap"), t.count_prefix("app"), t.search("a.p"), t.search("b.t"), t.search("ap"))

def max_xor(nums):
    root, best = {}, 0
    for x in nums:
        n = root
        for b in range(31, -1, -1):
            n = n.setdefault((x >> b) & 1, {})
    for x in nums:
        n, cur = root, 0
        for b in range(31, -1, -1):
            bit = (x >> b) & 1
            if 1 - bit in n: cur |= 1 << b; n = n[1 - bit]   # prefer the opposite bit
            else: n = n[bit]
        best = max(best, cur)
    return best
print(max_xor([3, 10, 5, 25, 2, 8]))   # 28 = 5 ^ 25`,run:true}],
q:[{q:"Word Search II: find all dictionary words in a letter grid.",a:`<p>Build a trie of the words, then DFS from every cell, following trie children as you move. Mark the cell you stand on (put a # in place of its letter) and put the letter back when you return, so no word uses a cell twice. When a node marks a word end, record it (and unmark it to avoid duplicates). Prune by removing trie leaves once their words are found. This shares work across words with common prefixes, far faster than searching each word separately.</p>`,
 f:[["The grid has 12 × 12 letters, and the longest word has 10. How many paths of 10 letters can there be at most?","Fewer than 4 million: 144 cells to start from, 4 directions for the first step, and at most 3 for each of the other 8, because you can't go back. That's 144 × 4 × 3<sup>8</sup>. This limit is the same for 10 words and for 10,000, because one search looks for all of them. And most paths end after a few letters, because no word goes on like that."]]},
 {q:"When would you prefer a hash set of words over a trie?","a":`<p>When you only need exact-word lookups: a set is simpler and uses less memory. A trie wins for prefix queries (autocomplete, "does any word start with…"), wildcard search, and walking a grid or stream character by character.</p>`,
 f:[["How much memory does a trie use?","Up to one node per character of all inserted words, minus shared prefixes; each node's dict has overhead, so it can be several times the raw text size in Python."]]}],
fx:{0:[["A product is deleted. How do you repair the top 3 lists?","I walk its path from the bottom up. If a node had the product in its list, one place is free now. The next best word is in the list of a child, or it ends at this node itself. So I compare only these few words, not everything below the node. That's also why I begin at the bottom: the lists of the children have to be right first."]]}});

CON({id:"dsa.strmatch",d:"dsa",lv:3,after:"dsa.trie",n:"String matching: KMP, Z-function and rolling hashes",
eli5:`Looking for a word in a book, you wouldn't restart from scratch at the next letter every time a match fails halfway. You'd remember what you've already read and jump ahead. That's what these algorithms do.`,
body:`<p>Naive search tries every start position and compares up to m characters: O(n·m). Three linear-time ideas:</p>
<ul><li><b>KMP:</b> precompute for the pattern the <b>failure function</b> (longest proper prefix that's also a suffix, "LPS") for every prefix. On a mismatch, fall back to that length instead of restarting. O(n + m).</li>
<li><b>Z-function:</b> z[i] = the length of the longest substring starting at i that matches a prefix of the string. Search by computing it on pattern + "$" + text and finding z values equal to m.</li>
<li><b>Rabin–Karp (rolling hash):</b> hash each length-m window in O(1) by removing the leftmost character and adding the new one. Compare hashes; verify on a match to rule out collisions. Average O(n + m). Generalises to multiple patterns and 2-D search, and powers "longest duplicate substring" with binary search.</li></ul>
<p>Python's <code>str.find</code> and <code>in</code> are already fast in practice; interviews ask for these algorithms to test understanding, or for problems where you need the LPS/Z arrays themselves (shortest palindrome, repeated substring pattern).</p>`,
keys:["KMP: on a mismatch, jump to the LPS value instead of restarting.","Z-array on pattern + '$' + text finds every match.","Rolling hash: O(1) per window; always verify matches.","LPS also answers 'shortest period' and 'repeated pattern' questions."],
q:[{q:"Explain the KMP failure function with the pattern 'ababaca'.",a:`<p>LPS = [0, 0, 1, 2, 3, 0, 1]. For example, at index 4 ("ababa") the longest proper prefix that is also a suffix is "aba", length 3. During search, if we've matched "ababa" and the next character mismatches, we know the text's last three characters are "aba", so we continue as if we'd matched 3 characters instead of starting over.</p>`,
 f:[["Why is KMP's search O(n) even with the inner fallback loop?","The match length increases by at most 1 per text character and each fallback decreases it, so total fallbacks are bounded by n."]]},
 {q:"Does a string consist of a repeated substring (like 'abcabc')?",a:`<p>Compute LPS for the whole string; let p = n − lps[n−1] be the smallest period. The string is a repetition if lps[n−1] &gt; 0 and n % p == 0. A neat alternative: s is in (s + s)[1:−1].</p>`,
 f:[["Why does the (s + s)[1:-1] trick work?","If s is periodic, a rotated copy of s appears inside s + s at a position other than 0 or n; removing the first and last characters excludes those two trivial positions."]]},
 {q:"Find the longest substring that appears at least twice.",a:R`<p>I search for the <b>length</b>. If a piece of length L appears twice, so does one of length L − 1: leave out its last letter. So binary search works: go up when a length succeeds, down when it doesn't. To test a length, slide a window with a rolling hash over the text, and note in a dict where each hash came up. When one comes back, compare the letters at all those places: different pieces can share a hash.</p>
<p>That's about log n lengths with O(n) work each: O(n log n) on average. In "banana" the answer is "ana". The two copies overlap, so ask if that's allowed.</p>
<p>Without hashing, sort all suffixes (a suffix array). Pieces that begin alike stand side by side, and the answer is the longest common beginning of two neighbours (the LCP array). A special sorting method makes that O(n log n) too.</p>`,f:[["How do you reduce hash collisions?","Use a large prime modulus (or two different moduli: double hashing) and a random base, and verify candidates by comparing substrings."]]}],
ex:[{t:"KMP search, Z-function and Rabin–Karp",code:R`def lps_array(p):
    lps, k = [0] * len(p), 0
    for i in range(1, len(p)):
        while k and p[i] != p[k]: k = lps[k - 1]
        if p[i] == p[k]: k += 1
        lps[i] = k
    return lps

def kmp_find_all(text, p):
    lps, k, out = lps_array(p), 0, []
    for i, ch in enumerate(text):
        while k and ch != p[k]: k = lps[k - 1]
        if ch == p[k]: k += 1
        if k == len(p):
            out.append(i - k + 1); k = lps[k - 1]
    return out

def z_function(s):
    n = len(s); z = [0] * n; l = r = 0
    for i in range(1, n):
        if i < r: z[i] = min(r - i, z[i - l])
        while i + z[i] < n and s[z[i]] == s[i + z[i]]: z[i] += 1
        if i + z[i] > r: l, r = i, i + z[i]
    return z

def rabin_karp(text, p, base=256, mod=1_000_000_007):
    m, n = len(p), len(text)
    if m > n: return []
    hp = ht = 0; power = pow(base, m - 1, mod)
    for i in range(m):
        hp = (hp * base + ord(p[i])) % mod; ht = (ht * base + ord(text[i])) % mod
    out = []
    for i in range(n - m + 1):
        if hp == ht and text[i:i + m] == p: out.append(i)      # verify
        if i + m < n:
            ht = ((ht - ord(text[i]) * power) * base + ord(text[i + m])) % mod
    return out

print(lps_array("ababaca"))
print(kmp_find_all("abababab", "abab"))
z = z_function("aab$baabaa"); print([i - 4 for i, v in enumerate(z) if v == 3])   # matches of 'aab'
print(rabin_karp("the cat sat on the mat", "at"))`,run:true}],
rel:{dsa:["strings"],c:["dsa.strings","dsa.trie","dsa.hashing"]}});

MORE({id:"dsa.back",
deep:`<p><b>The template:</b> <code>def bt(state): if done(state): record; return. for choice in choices(state): if valid: make(choice); bt(next); undo(choice)</code>. The undo step is what makes it backtracking: one shared path is modified and restored instead of copying state at every call.</p>
<p><b>Three shapes:</b> subsets (include/exclude each element, 2ⁿ), permutations (choose any unused element, n!), combinations (choose from index i onward to avoid repeats). <b>Duplicates:</b> sort first, and at each level skip a value equal to the previous one at the same level. <b>Pruning</b> (stop when the remaining sum is negative, or a partial board is invalid) is what makes backtracking practical.</p>`,
ex:[{t:"Permutations, combination sum with pruning, and N-Queens",code:R`def permutations(nums):
    res, path, used = [], [], [False] * len(nums)
    def bt():
        if len(path) == len(nums): res.append(path[:]); return
        for i, x in enumerate(nums):
            if used[i]: continue
            used[i] = True; path.append(x)
            bt()
            path.pop(); used[i] = False        # undo
    bt(); return res

def combination_sum(cands, target):
    cands.sort(); res = []
    def bt(start, remain, path):
        if remain == 0: res.append(path[:]); return
        for i in range(start, len(cands)):
            if cands[i] > remain: break        # prune: sorted, so the rest are bigger too
            path.append(cands[i]); bt(i, remain - cands[i], path); path.pop()
    bt(0, target, []); return res

def n_queens(n):
    cols, d1, d2, count = set(), set(), set(), 0
    def bt(r):
        nonlocal count
        if r == n: count += 1; return
        for c in range(n):
            if c in cols or r - c in d1 or r + c in d2: continue
            cols.add(c); d1.add(r - c); d2.add(r + c)
            bt(r + 1)
            cols.remove(c); d1.remove(r - c); d2.remove(r + c)
    bt(0); return count

print(permutations([1, 2, 3]))
print(combination_sum([2, 3, 6, 7], 7))
print([n_queens(n) for n in range(1, 9)])   # 1 0 0 2 10 4 40 92`,run:true}],
q:[{q:"Generate all valid combinations of n pairs of parentheses.",a:`<p>Backtrack building the string: add '(' if fewer than n opens have been used; add ')' if fewer closes than opens. Record when the length is 2n. Every generated string is valid by construction; the count is the n-th Catalan number.</p>`,
 f:[["What's the complexity?","Proportional to the number of results times their length. There are about 4ⁿ / (n√n) results (the Catalan numbers), each 2n letters long, so O(4ⁿ / √n) in total."]]},
 {q:"Sudoku solver: how would you make backtracking fast?",a:`<p>Keep sets (or bitmasks) of used digits per row, column and box for O(1) validity checks; always fill the empty cell with the fewest candidates next (most constrained first); and propagate forced moves. These turn hopeless searches into fast ones.</p>`,
 f:[["What's the general name for 'most constrained first'?","The minimum remaining values (MRV) heuristic from constraint satisfaction."]]}],
fx:{1:[["You only want to know in how many ways you can pay 200 cents with eight kinds of coins. What do you change?","I forget the path and carry two numbers: what's left to pay, and which coins I may still use. The same pairs come back again and again, so I store the answer for each. With the euro coins there are at most 8 × 201 = 1,608 pairs, but 73,682 ways to pay. Backtracking walks to each of them. That only makes sense if you want the whole list."]]}});

MORE({id:"dsa.greedy",
deep:`<p>A greedy algorithm makes the locally best choice at each step and never reconsiders. It works only when the problem has the <b>greedy-choice property</b> (some optimal solution starts with the greedy choice) and <b>optimal substructure</b>. Prove it with an <b>exchange argument</b>: take any optimal solution that differs from the greedy one, swap in the greedy choice, and show it's no worse.</p>
<p><b>Common greedy problems:</b> interval scheduling (sort by end time), jump game, gas station, assign cookies, partition labels, minimum arrows to burst balloons, Huffman coding, task scheduler, candy distribution (two passes), and "largest number" ordering.</p>`,
ex:[{t:"Gas station, partition labels and candy (two passes)",code:R`def can_complete_circuit(gas, cost):
    if sum(gas) < sum(cost): return -1
    tank = start = 0
    for i in range(len(gas)):
        tank += gas[i] - cost[i]
        if tank < 0:                 # can't reach i+1 from start: none in between works either
            start, tank = i + 1, 0
    return start

def partition_labels(s):
    last = {c: i for i, c in enumerate(s)}
    out, start, end = [], 0, 0
    for i, c in enumerate(s):
        end = max(end, last[c])
        if i == end: out.append(end - start + 1); start = i + 1
    return out

def candy(r):
    c = [1] * len(r)
    for i in range(1, len(r)):
        if r[i] > r[i - 1]: c[i] = c[i - 1] + 1
    for i in range(len(r) - 2, -1, -1):
        if r[i] > r[i + 1]: c[i] = max(c[i], c[i + 1] + 1)
    return sum(c)

print(can_complete_circuit([1, 2, 3, 4, 5], [3, 4, 5, 1, 2]))   # 3
print(partition_labels("ababcbacadefegdehijhklij"))            # [9, 7, 8]
print(candy([1, 0, 2]), candy([1, 2, 2]))                      # 5 4`,run:true}],
q:[{q:"Jump game II: the minimum number of jumps to reach the end.",a:`<p>BFS by levels without a queue: keep the farthest index reachable with the current number of jumps (end of the current level) and the farthest reachable with one more jump. When i reaches the current level's end, increment jumps and extend to the farthest. O(n).</p>`,
 f:[["Why is this greedy correct?","All indices within the current level are reachable with the same number of jumps, and choosing the next level's farthest reach dominates every other choice."]]}],
fx:{1:[["Which coin systems make greedy optimal?","It always works if each coin is a multiple of the next smaller one: 1, 5, 10, 50. But 1, 5, 10, 25 works too, although 25 isn't a multiple of 10. For any other system, compare greedy with DP. If they agree on every amount below the sum of the two biggest coins, they always agree. For 1, 3, 4 that's 1 to 6, and the 6 fails."]]}});

MORE({id:"dsa.intervals",
deep:`<p><b>Sort first</b>, almost always by start (for merging) or by end (for choosing the most non-overlapping intervals). Two intervals [a, b] and [c, d] overlap if a ≤ d and c ≤ b (decide whether touching endpoints count). <b>Sweep line:</b> turn intervals into +1 at start and −1 at end events, sort the events, and track the running count, which gives the maximum overlap (meeting rooms), and works for "employee free time" and skyline-style problems.</p>`,
ex:[{t:"Merge, insert, erase-overlap and a sweep line",code:R`def merge(iv):
    iv.sort(); out = []
    for s, e in iv:
        if out and s <= out[-1][1]: out[-1][1] = max(out[-1][1], e)
        else: out.append([s, e])
    return out

def insert(iv, new):
    out, i, n = [], 0, len(iv)
    while i < n and iv[i][1] < new[0]: out.append(iv[i]); i += 1     # before
    while i < n and iv[i][0] <= new[1]:                                # overlapping
        new = [min(new[0], iv[i][0]), max(new[1], iv[i][1])]; i += 1
    return out + [new] + iv[i:]

def erase_overlap(iv):            # min removals to make the rest non-overlapping
    iv.sort(key=lambda x: x[1]); end, keep = float("-inf"), 0
    for s, e in iv:
        if s >= end: keep += 1; end = e    # earliest end first leaves most room
    return len(iv) - keep

def max_rooms(iv):
    events = sorted([(s, 1) for s, e in iv] + [(e, -1) for s, e in iv])   # ends sort before starts at a tie
    cur = best = 0
    for _, d in events: cur += d; best = max(best, cur)
    return best

print(merge([[1, 3], [2, 6], [8, 10], [15, 18]]))
print(insert([[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], [4, 8]))
print(erase_overlap([[1, 2], [2, 3], [3, 4], [1, 3]]))
print(max_rooms([[0, 30], [5, 10], [15, 20]]))`,run:true}],
q:[{q:"Given two lists of disjoint sorted intervals, return their intersection.",a:`<p>Two pointers. The overlap of A[i] and B[j] is [max(starts), min(ends)] if that's non-empty. Then advance the pointer whose interval ends first, because it can't overlap anything further in the other list. O(m + n).</p>`,
 f:[["What if there are k lists, not two?","I count: +1 at every start, −1 at every end, in order of time. Where the count is k, all k lists have an interval open, so this stretch belongs to the answer. For n intervals in total that takes O(n log n)."]]}],
fx:{1:[["A million meetings, all on one day and in full minutes. Can you merge them without sorting?","Yes. A day has only 1,440 minutes, so I keep one counter for each, and one more for midnight: +1 where a meeting starts, −1 where it ends. Then I walk through the day once and add up. Where the sum is above 0, somebody is meeting. That's two steps for each meeting, while sorting takes about 20. With nanoseconds it wouldn't work: there'd be far too many counters."]]}});

MORE({id:"dsa.dp",
deep:`<p><b>A recipe for any DP problem:</b></p>
<ol><li><b>State:</b> what's the smallest description of a subproblem? (index i; remaining amount; i and j for two strings.)</li>
<li><b>Recurrence:</b> how does the answer for a state follow from smaller states? Write it in words first.</li>
<li><b>Base cases:</b> the smallest states with known answers.</li>
<li><b>Order:</b> top-down with memoisation (<code>@cache</code>), or bottom-up filling a table so dependencies are computed first.</li>
<li><b>Answer:</b> which state (or the best over several) is the final answer?</li>
<li><b>Optimise space:</b> if each row depends only on the previous one, keep two rows (or one).</li></ol>
<p><b>Families:</b> 1-D sequences (climbing stairs, house robber, decode ways), unbounded/0-1 knapsack (coin change, partition), two sequences (LCS, edit distance), grids (unique paths, min path sum), intervals (burst balloons, matrix chain), trees (house robber III), bitmasks (travelling salesman for small n), and state machines (stock buy/sell with cooldown).</p>`,
ex:[{t:"House robber, decode ways and stocks with cooldown (state machine)",code:R`from functools import cache

def rob(nums):
    take = skip = 0
    for x in nums:
        take, skip = skip + x, max(skip, take)   # rob this house, or don't
    return max(take, skip)

def decode_ways(s):
    @cache
    def f(i):
        if i == len(s): return 1
        if s[i] == "0": return 0
        ways = f(i + 1)
        if i + 1 < len(s) and 10 <= int(s[i:i + 2]) <= 26: ways += f(i + 2)
        return ways
    return f(0)

def max_profit_cooldown(prices):
    hold, sold, rest = float("-inf"), 0, 0
    for p in prices:
        hold, sold, rest = max(hold, rest - p), hold + p, max(rest, sold)
    return max(sold, rest)

print(rob([2, 7, 9, 3, 1]))                  # 12
print(decode_ways("226"), decode_ways("06"))  # 3 0
print(max_profit_cooldown([1, 2, 3, 0, 2]))   # 3`,run:true}],
q:[{q:"Word break: can a string be segmented into dictionary words?",a:`<p>dp[i] is True if s[:i] can be segmented. dp[0] = True. For each i, dp[i] is True if some j &lt; i has dp[j] True and s[j:i] in the word set. O(n² · L) with slicing, or restrict j to i − (max word length). Return dp[n].</p>`,
 f:[["How do you return all segmentations?","Memoised backtracking from each index returning the list of sentences for the suffix; the output itself can be exponential."]]},
 {q:"Top-down or bottom-up: which should you write in an interview?",a:`<p>Top-down memoisation is often faster to write correctly because it mirrors the recurrence, and only computes reachable states. Bottom-up avoids recursion limits and makes space optimisation easy. A good approach: write the recurrence, code it top-down with @cache, then offer the bottom-up version if asked about space or recursion depth.</p>`,
 f:[["What's the risk of @cache in Python on deep recursion?","RecursionError past about 1,000 frames; raise the limit carefully or go bottom-up."]]}],
fx:{2:[["After [3, 4, 1], <code>tails</code> holds [1, 4]. Is that the subsequence you're looking for?","No, the 1 comes after the 4 in the list. Only the length is right: 2. Each entry is the smallest last number for its own length, and two entries can come from different subsequences. The 1 is still worth keeping: if 2 and 3 follow, 1, 2, 3 is the longest. To get the numbers, note for each one which came before it, and walk back from the end."]]}});

MORE({id:"dsa.dp2",
deep:`<p><b>Two-sequence DP:</b> dp[i][j] describes prefixes s[:i] and t[:j]. LCS: if s[i−1] == t[j−1] then dp[i−1][j−1] + 1, else max(dp[i−1][j], dp[i][j−1]). Edit distance: equal characters cost nothing; otherwise 1 + min(insert, delete, replace). <b>Interval DP:</b> dp[i][j] over a range, computed by increasing length, choosing a split point k (burst balloons, palindrome partitioning, matrix chain multiplication). <b>Grid DP:</b> each cell from its top and left neighbours.</p>`,
ex:[{t:"LCS with reconstruction, edit distance and longest palindromic subsequence",code:R`def lcs(a, b):
    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            dp[i][j] = dp[i-1][j-1] + 1 if a[i-1] == b[j-1] else max(dp[i-1][j], dp[i][j-1])
    out, i, j = [], m, n                      # walk back to rebuild the sequence
    while i and j:
        if a[i-1] == b[j-1]: out.append(a[i-1]); i -= 1; j -= 1
        elif dp[i-1][j] >= dp[i][j-1]: i -= 1
        else: j -= 1
    return dp[m][n], "".join(reversed(out))

def edit_distance(a, b):
    prev = list(range(len(b) + 1))            # one row of space
    for i in range(1, len(a) + 1):
        cur = [i] + [0] * len(b)
        for j in range(1, len(b) + 1):
            cur[j] = prev[j-1] if a[i-1] == b[j-1] else 1 + min(prev[j], cur[j-1], prev[j-1])
        prev = cur
    return prev[-1]

def lps(s):                                    # interval DP by length
    n = len(s); dp = [[0] * n for _ in range(n)]
    for i in range(n - 1, -1, -1):
        dp[i][i] = 1
        for j in range(i + 1, n):
            dp[i][j] = dp[i+1][j-1] + 2 if s[i] == s[j] else max(dp[i+1][j], dp[i][j-1])
    return dp[0][n-1]

print(lcs("abcde", "ace"), edit_distance("horse", "ros"), lps("bbbab"))`,run:true}],
q:[{q:"Regular expression matching with '.' and '*'.",a:`<p>dp[i][j] = does s[:i] match p[:j]. If p[j−1] is a letter or '.', it must match s[i−1] and dp[i−1][j−1]. If p[j−1] is '*', either use zero copies of the preceding element (dp[i][j−2]) or, if that element matches s[i−1], consume one character (dp[i−1][j]). Base: dp[0][0] = True, and patterns like "a*b*" can match the empty string.</p>`,
 f:[["How does wildcard matching ('?' and '*' that matches any sequence) differ?","'*' stands alone: dp[i][j] = dp[i][j−1] (matches empty) or dp[i−1][j] (matches one more character)."]]}]});

CON({id:"dsa.knapsack",d:"dsa",lv:3,after:"dsa.dp2",n:"Knapsack patterns: 0-1, unbounded and bounded",
eli5:`You're packing a bag that holds 10 kg for a trip, choosing among items with weights and values. Knapsack DP tries every capacity from small to big, remembering the best value for each, so you never recheck the same combination twice.`,
body:`<p><b>0-1 knapsack:</b> each item used at most once. dp[c] = best value with capacity c. For each item (w, v), loop capacity <b>downwards</b> from C to w: dp[c] = max(dp[c], dp[c − w] + v). Going downwards ensures each item is counted once. O(n·C) time, O(C) space.</p>
<p><b>Unbounded knapsack:</b> each item can be used any number of times: loop capacity <b>upwards</b> so dp[c − w] may already include this item. Coin change (fewest coins) and "coin change II" (number of ways) are unbounded knapsacks.</p>
<p><b>Counting combinations vs permutations:</b> for the number of ways to make an amount, items in the outer loop count <i>combinations</i> (1+2 and 2+1 are the same); amounts in the outer loop count <i>permutations</i> (combination sum IV).</p>
<p><b>Recognise it:</b> "choose a subset with a total weight/size limit", "can we reach exactly sum S", "split into two groups with equal/minimum difference", "target sum with + and − signs" (converts to subset sum).</p>
<p>The DP is pseudo-polynomial: O(n·C) is fast only when C is modest. For a huge capacity but few items, use meet-in-the-middle (split items in two halves, enumerate sums of each, combine with sorting).</p>`,
keys:["0-1: capacity loop goes down. Unbounded: up.","Items outer = combinations; amount outer = permutations.","Subset sum / partition / target sum are boolean or counting knapsacks.","O(n·C): fine when C is small."],
q:[{q:"Target sum: assign + or − to each number to reach a target. How many ways?",a:`<p>Let P be the sum of the numbers with +. Then P − (total − P) = target, so P = (total + target) / 2, which must be a non-negative integer. Count the subsets summing to P with a 0-1 counting knapsack: dp[0] = 1; for each x, for s from P down to x: dp[s] += dp[s − x].</p>`,
 f:[["Why loop s downwards?","So each number contributes at most once: dp[s − x] still holds the count from before this number was considered."],["What about zeros in the input?","They double the count each (+0 and −0); the DP handles them naturally because dp[s] += dp[s − 0] runs once per zero."]]},
 {q:"Coin change II: the number of combinations that make an amount.",a:`<p>dp[0] = 1. For each coin (outer loop), for amount a from coin up to the target: dp[a] += dp[a − coin]. Because coins are in the outer loop, each combination is counted once in a fixed coin order.</p>`,
 f:[["What if you swap the loops?","You count ordered sequences (permutations): 1+2 and 2+1 become different, which is the 'combination sum IV' problem."]]},
 {q:"Last stone weight II: smash stones; minimise the final weight.",a:`<p>It's equivalent to splitting the stones into two groups with the minimum difference. Use a boolean subset-sum DP up to total // 2 to find the largest achievable sum S ≤ total / 2; the answer is total − 2S.</p>`,
 f:[["How can a bitset speed this up in Python?","Represent reachable sums as bits of an integer: reach |= reach << x for each stone. Python's big-int shifts are very fast."]]}],
ex:[{t:"0-1 knapsack, coin change and the loop-order difference",code:R`def knapsack01(items, C):
    dp = [0] * (C + 1)
    for w, v in items:
        for c in range(C, w - 1, -1):          # downwards: each item once
            dp[c] = max(dp[c], dp[c - w] + v)
    return dp[C]

def fewest_coins(coins, amount):
    INF = float("inf"); dp = [0] + [INF] * amount
    for a in range(1, amount + 1):             # unbounded
        for c in coins:
            if c <= a: dp[a] = min(dp[a], dp[a - c] + 1)
    return dp[amount] if dp[amount] < INF else -1

def ways(coins, amount, combos=True):
    dp = [1] + [0] * amount
    if combos:
        for c in coins:
            for a in range(c, amount + 1): dp[a] += dp[a - c]
    else:
        for a in range(1, amount + 1):
            for c in coins:
                if c <= a: dp[a] += dp[a - c]
    return dp[amount]

def can_partition(nums):
    total = sum(nums)
    if total % 2: return False
    reach = 1                                   # bitset: bit s set = sum s reachable
    for x in nums: reach |= reach << x
    return bool(reach >> (total // 2) & 1)

print(knapsack01([(1, 1), (3, 4), (4, 5), (5, 7)], 7))   # 9  (3+4)
print(fewest_coins([1, 3, 4], 6), fewest_coins([2], 3))  # 2 -1
print(ways([1, 2, 5], 5), ways([1, 2, 3], 4, combos=False))   # 4 combinations, 7 orderings
print(can_partition([1, 5, 11, 5]), can_partition([1, 2, 3, 5]))`,run:true}],
rel:{dsa:["dp"],c:["dsa.dp","dsa.dp2","dsa.back"]}});

MORE({id:"dsa.bits",
deep:`<p><b>Tricks worth knowing:</b> <code>x &amp; (x − 1)</code> clears the lowest set bit (count bits, check power of two: x &gt; 0 and x &amp; (x − 1) == 0); <code>x &amp; −x</code> isolates the lowest set bit (Fenwick trees); XOR cancels pairs (a ^ a = 0) and is its own inverse; <code>(x &gt;&gt; i) &amp; 1</code> reads bit i; <code>x | (1 &lt;&lt; i)</code> sets it. A bitmask over n ≤ 20 items enumerates all subsets: <code>for mask in range(1 &lt;&lt; n)</code>. Python's <code>int.bit_count()</code> and <code>bin(x).count("1")</code> count set bits.</p>`,
ex:[{t:"Single number III, subsets by bitmask and counting bits for 0..n",code:R`def two_singles(nums):          # every number twice except two
    x = 0
    for n in nums: x ^= n        # x = a ^ b
    low = x & -x                 # a bit where a and b differ
    a = 0
    for n in nums:
        if n & low: a ^= n
    return sorted([a, x ^ a])

def subsets(items):
    n = len(items)
    return [[items[i] for i in range(n) if mask >> i & 1] for mask in range(1 << n)]

def count_bits(n):               # dp: bits(i) = bits(i >> 1) + (i & 1)
    out = [0] * (n + 1)
    for i in range(1, n + 1): out[i] = out[i >> 1] + (i & 1)
    return out

print(two_singles([1, 2, 1, 3, 2, 5]))
print(subsets(["a", "b", "c"]))
print(count_bits(8), (37).bit_count(), 64 & 63 == 0)`,run:true}],
q:[{q:"Add two integers without using + or −.",a:`<p>XOR gives the sum without carries; AND shifted left by one gives the carries. Repeat sum = a ^ b, carry = (a &amp; b) &lt;&lt; 1 until the carry is 0. In Python, mask to 32 bits (and convert back for negatives) because ints are unbounded.</p>`,
 f:[["Why is masking needed in Python?","Negative numbers have infinitely many leading 1 bits in Python's model, so the carry loop wouldn't terminate without limiting to a fixed width."]]},
 {q:"Every number appears three times except one. Find it in O(1) space.",a:`<p>Count, for each of the 32 bit positions, how many numbers have that bit set; the count mod 3 is the single number's bit. Combine the bits (handling the sign bit for negatives). A cleverer version keeps two masks, ones and twos, updated with XOR and AND.</p>`,
 f:[["Generalise it.","For 'every number appears k times except one', take each bit count mod k."]]}],
fx:{0:[["Now the list is sorted. Can you find the single number faster than in O(n)?","Yes, with binary search. Before the single number, each pair starts at an even index. After it, each pair starts at an odd one. So I take an even index i in the middle and compare <code>nums[i]</code> with <code>nums[i + 1]</code>. If they're equal, the single number is further right. If not, it's at i or further left. That's O(log n), and still O(1) space."]]}});

MORE({id:"dsa.matrix",
deep:`<p><b>Grid essentials:</b> a direction list <code>[(0,1),(1,0),(0,−1),(−1,0)]</code>; bounds checks with chained comparisons; marking visited in place (change '1' to '0') or with a set; multi-source BFS (start the queue with every source, as in rotting oranges or walls-and-gates); spiral traversal with four shrinking boundaries; and transpose-then-reverse for rotation. For "search in a sorted matrix", start at the top-right corner and move left or down: O(m + n).</p>`,
ex:[{t:"Spiral order, set matrix zeroes in O(1) space, and staircase search",code:R`def spiral(m):
    out = []; top, bot, left, right = 0, len(m) - 1, 0, len(m[0]) - 1
    while top <= bot and left <= right:
        out += m[top][left:right + 1]; top += 1
        out += [m[r][right] for r in range(top, bot + 1)]; right -= 1
        if top <= bot: out += m[bot][left:right + 1][::-1]; bot -= 1
        if left <= right: out += [m[r][left] for r in range(bot, top - 1, -1)]; left += 1
    return out

def set_zeroes(m):
    R, C = len(m), len(m[0])
    first_row = any(m[0][c] == 0 for c in range(C))
    first_col = any(m[r][0] == 0 for r in range(R))
    for r in range(1, R):
        for c in range(1, C):
            if m[r][c] == 0: m[r][0] = m[0][c] = 0      # use row 0 / col 0 as markers
    for r in range(1, R):
        for c in range(1, C):
            if m[r][0] == 0 or m[0][c] == 0: m[r][c] = 0
    if first_row:
        for c in range(C): m[0][c] = 0
    if first_col:
        for r in range(R): m[r][0] = 0
    return m

def search(m, t):
    r, c = 0, len(m[0]) - 1
    while r < len(m) and c >= 0:
        if m[r][c] == t: return True
        if m[r][c] > t: c -= 1
        else: r += 1
    return False

print(spiral([[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]))
print(set_zeroes([[0, 1, 2, 0], [3, 4, 5, 2], [1, 3, 1, 5]]))
grid = [[1, 4, 7, 11], [2, 5, 8, 12], [3, 6, 9, 16], [10, 13, 14, 17]]
print(search(grid, 5), search(grid, 20))`,run:true}],
q:[{q:"Pacific Atlantic water flow: which cells can flow to both oceans?",a:`<p>Reverse the flow: BFS/DFS from all Pacific border cells moving to neighbours with height ≥ current, marking reachable cells; do the same from the Atlantic border. The answer is the intersection. O(m·n), instead of searching from every cell.</p>`,
 f:[["Why reverse the direction?","Searching outward from each cell repeats work; starting from the oceans visits each cell at most once per ocean."]]}],
fx:{1:[["What changes if an orange only rots when two of its neighbours are rotten?","Each fresh orange gets a counter. When a neighbour rots, I add 1, and at 2 the orange rots and goes into the queue for the next round. One round is still one minute, and each cell still enters the queue at most once, so it's O(R × C) as before. It's the same trick as in topological sorting: something waits until enough has arrived."]]}});

MORE({id:"dsa.math",
deep:`<p><b>Number theory for interviews:</b> gcd by Euclid (gcd(a, b) = gcd(b, a mod b)), lcm = a·b / gcd; the Sieve of Eratosthenes O(n log log n); fast modular exponentiation (<code>pow(a, b, m)</code>); modular inverse via Fermat for prime m (<code>pow(a, m − 2, m)</code>); combinations with factorial tables mod 10⁹+7. <b>Geometry:</b> cross products for orientation, avoiding floats with integer arithmetic. <b>Probability:</b> reservoir sampling, Fisher–Yates shuffle, and rejection sampling (rand7 from rand5).</p>`,
ex:[{t:"Sieve, gcd, nCr mod p, Fisher–Yates and reservoir sampling",code:R`import random

def sieve(n):
    is_p = [True] * (n + 1); is_p[0:2] = [False, False]
    for i in range(2, int(n ** 0.5) + 1):
        if is_p[i]:
            is_p[i*i::i] = [False] * len(range(i*i, n + 1, i))
    return [i for i, p in enumerate(is_p) if p]

def gcd(a, b):
    while b: a, b = b, a % b
    return a

MOD = 10**9 + 7
def ncr_table(n):
    f = [1] * (n + 1)
    for i in range(1, n + 1): f[i] = f[i - 1] * i % MOD
    inv = [pow(x, MOD - 2, MOD) for x in f]          # Fermat inverse
    return lambda a, b: f[a] * inv[b] % MOD * inv[a - b] % MOD

def shuffle(a):
    for i in range(len(a) - 1, 0, -1):
        j = random.randint(0, i)                      # uniform among 0..i
        a[i], a[j] = a[j], a[i]
    return a

def reservoir(stream, k):
    res = []
    for i, x in enumerate(stream):
        if i < k: res.append(x)
        else:
            j = random.randint(0, i)
            if j < k: res[j] = x                      # keep with probability k/(i+1)
    return res

random.seed(7)
print(sieve(50), gcd(84, 36))
C = ncr_table(1000); print(C(5, 2), C(1000, 500))
print(shuffle(list(range(8))), reservoir(range(1000), 3))`,run:true}],
q:[{q:"Implement rand10() using only rand7().",a:`<p>Call rand7 twice to get a uniform number in 1..49: (a − 1)·7 + b. If it's ≤ 40, return (x − 1) % 10 + 1; otherwise reject and retry. Every accepted value is equally likely. The expected number of rand7 calls is about 2.45.</p>`,
 f:[["Why not (rand7() + rand7()) % 10?","Sums of two uniform variables aren't uniform (7 is far more likely than 2 or 14), so the result would be biased."]]}],
fx:{1:[["Prove the reservoir is uniform for k = 1.","Item i is chosen with probability 1/i and survives each later step j with probability (j−1)/j; the product telescopes to 1/n."]]}});

MORE({id:"dsa.segtree",
deep:`<p><b>Fenwick tree (binary indexed tree):</b> prefix sums with point updates, both O(log n), in about 10 lines: update walks <code>i += i &amp; −i</code>, query walks <code>i −= i &amp; −i</code>. <b>Segment tree:</b> any associative operation (sum, min, max, gcd) over ranges with point updates in O(log n); with <b>lazy propagation</b> it also supports range updates. <b>Sparse table:</b> O(1) range-min queries on static data after O(n log n) preprocessing.</p>`,
ex:[{t:"Fenwick tree for counting smaller numbers after self, and an iterative segment tree",code:R`class Fenwick:
    def __init__(self, n): self.t = [0] * (n + 1)
    def add(self, i, v=1):
        i += 1
        while i < len(self.t): self.t[i] += v; i += i & -i
    def prefix(self, i):            # sum of [0, i)
        s = 0
        while i > 0: s += self.t[i]; i -= i & -i
        return s

def count_smaller(nums):
    ranks = {v: i for i, v in enumerate(sorted(set(nums)))}   # coordinate compression
    fw, out = Fenwick(len(ranks)), []
    for x in reversed(nums):
        out.append(fw.prefix(ranks[x])); fw.add(ranks[x])
    return out[::-1]
print(count_smaller([5, 2, 6, 1]))   # [2, 1, 1, 0]

class SegTree:                       # range minimum, point update
    def __init__(self, a):
        self.n = len(a); self.t = [0] * self.n + a
        for i in range(self.n - 1, 0, -1): self.t[i] = min(self.t[2*i], self.t[2*i+1])
    def update(self, i, v):
        i += self.n; self.t[i] = v
        while i > 1: i //= 2; self.t[i] = min(self.t[2*i], self.t[2*i+1])
    def query(self, l, r):           # min of [l, r)
        res = float("inf"); l += self.n; r += self.n
        while l < r:
            if l & 1: res = min(res, self.t[l]); l += 1
            if r & 1: r -= 1; res = min(res, self.t[r])
            l //= 2; r //= 2
        return res

st = SegTree([5, 3, 8, 6, 1, 9])
print(st.query(0, 3), st.query(2, 6)); st.update(4, 7); print(st.query(2, 6))`,run:true}],
q:[{q:"Count the range sums that lie in [lower, upper].",a:`<p>With prefix sums P, count pairs i &lt; j with lower ≤ P[j] − P[i] ≤ upper. Process j left to right, counting earlier prefixes in [P[j] − upper, P[j] − lower] using a Fenwick tree over compressed prefix values (or a merge-sort-based count). O(n log n).</p>`,
 f:[["Why coordinate compression?","Prefix sums can be huge or negative; mapping the distinct values to ranks 0..k−1 lets them index a Fenwick array."]]},
 {q:"What is lazy propagation?","a":`<p>For range updates ("add 5 to every element in [l, r]"), instead of updating every leaf, store a pending update at the highest segment-tree nodes that fully cover the range, and push it down to children only when a later query or update needs them. Range updates and queries both stay O(log n).</p>`,
 f:[["When is a difference array enough instead?","When all updates come before all queries: apply updates in O(1) each, then one prefix-sum pass."]]}],
fx:{0:[["Now values can also be inserted in the middle of the list. What does that do to your tree?","It breaks it: a new value moves all the later ones by one, but the places in the tree are fixed. I'd have to build it again. Blocks of about √n values are easier: each keeps its total, and a new value only moves those in its block. If a block gets too long, I cut it in two. A balanced search tree is faster, but harder to write."]]}});

MORE({id:"dsa.patterns",
deep:`<p><b>A decision guide from constraints:</b> n ≤ 20 → backtracking or bitmask DP; n ≤ 1,000 → O(n²) DP is fine; n ≤ 10⁵–10⁶ → O(n log n): sort, heap, binary search, or O(n): hash map, two pointers, window, stack; values ≤ 10⁶ → counting arrays; queries on ranges → prefix sums, Fenwick or segment tree; "online" stream → heaps, deques, reservoir sampling.</p>`,
ex:[{t:"One problem, three approaches: a duplicate within k positions",code:R`def brute(a, k):                               # O(n*k)
    return any(a[i] == a[j] for i in range(len(a)) for j in range(i + 1, min(i + k + 1, len(a))))

def last_seen(a, k):                           # hash map of last index: O(n)
    seen = {}
    for i, x in enumerate(a):
        if x in seen and i - seen[x] <= k: return True
        seen[x] = i
    return False

def window_set(a, k):                          # sliding window set of size k: O(n)
    win = set()
    for i, x in enumerate(a):
        if x in win: return True
        win.add(x)
        if len(win) > k: win.remove(a[i - k])
    return False

for f in (brute, last_seen, window_set):
    print(f.__name__, f([1, 2, 3, 1], 3), f([1, 2, 3, 1, 2, 3], 2))`,run:true}],
q:[{q:"Design a data structure supporting O(1) increment, decrement, getMaxKey and getMinKey (all O(1)).",a:`<p>A doubly linked list of buckets ordered by count, where each bucket holds the set of keys with that count, plus a dict from key to its bucket. Incrementing moves a key to the next bucket (creating it if needed) and deletes empty buckets. The head and tail buckets give min and max keys.</p>`,
 f:[["Why a linked list of buckets rather than a heap?","Counts change by exactly 1, so a key only moves to an adjacent bucket: O(1) with a linked list, versus O(log n) with a heap."]]}]});
}
