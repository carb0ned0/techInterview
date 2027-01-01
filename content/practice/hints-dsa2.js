// Data structures and algorithms (continued): exercises for the later DSA lessons. The hints are in content/hints/.
{
// ---------- exercises ----------
P({id:"xb27",tp:"heap",c:"dsa.heap",t:"Top k, merge k, most urgent (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Three <code>heapq</code> jobs. <code>k_largest(nums, k)</code>: the k largest numbers, biggest first, using a min-heap that never holds more than k items. <code>merge_k(lists)</code>: merge sorted lists into one sorted list, keeping one <code>(value, list index, position)</code> entry per list in the heap. <code>most_urgent(tasks, n)</code>: tasks are <code>(name, urgency)</code>; return the names of the n most urgent (higher urgency first, ties by name) using a min-heap of negated urgencies. Fill the blanks.`,
sig:"k_largest(nums, k) / merge_k(lists) / most_urgent(tasks, n)",
st:R`import heapq

def k_largest(nums, k):
    h = []
    for x in nums:
        heapq.heappush(h, x)
        if len(h) > ___:
            heapq.heappop(h)
    return sorted(h, reverse=True)

def merge_k(lists):
    h = [(lst[0], i, 0) for i, lst in enumerate(lists) if lst]
    heapq.___(h)
    out = []
    while h:
        v, i, j = heapq.heappop(h)
        out.append(v)
        if j + 1 < len(lists[i]):
            heapq.heappush(h, (lists[i][___], i, j + 1))
    return out

def most_urgent(tasks, n):
    h = [(___, name) for name, urgency in tasks]
    heapq.heapify(h)
    return [heapq.heappop(h)[1] for _ in range(min(n, len(h)))]`,
T:[["k_largest([4, 9, 1, 7, 3, 8], 3)","[9, 8, 7]"],["k_largest([5], 3)","[5]"],["merge_k([[1, 4, 5], [1, 3, 4], [2, 6]])","[1, 1, 2, 3, 4, 4, 5, 6]"],["merge_k([[], [2], []])","[2]"],["most_urgent([('a', 1), ('b', 5), ('c', 3), ('d', 5)], 2)","['b', 'd']"],["most_urgent([], 2)","[]"]],
h:["The heap may hold at most k numbers.","heapq can turn a whole list into a heap at once.","A min-heap pops the smallest first, so make big urgencies small."],
sol:R`import heapq

def k_largest(nums, k):
    h = []
    for x in nums:
        heapq.heappush(h, x)
        if len(h) > k:
            heapq.heappop(h)
    return sorted(h, reverse=True)

def merge_k(lists):
    h = [(lst[0], i, 0) for i, lst in enumerate(lists) if lst]
    heapq.heapify(h)
    out = []
    while h:
        v, i, j = heapq.heappop(h)
        out.append(v)
        if j + 1 < len(lists[i]):
            heapq.heappush(h, (lists[i][j + 1], i, j + 1))
    return out

def most_urgent(tasks, n):
    h = [(-urgency, name) for name, urgency in tasks]
    heapq.heapify(h)
    return [heapq.heappop(h)[1] for _ in range(min(n, len(h)))]`,
why:`The three standard heap moves: a size-k heap for top-k (O(n log k)), one entry per list for merging, and negation (plus tuples) to get max-first order with tiebreaks from a min-heap.`,
w:["Sort everything, or concatenate the lists and sort.","Keep only what you need in a heap and let it give you the next item.",["pop whenever the heap holds more than k","heapify the first item of each list","push the next item of the list you took from","negate urgency so the most urgent pops first"],"Pushing -urgency but forgetting that ties then compare by name, so the tuple order matters."]});

P({id:"xb28",tp:"graph",c:"dsa.graph",t:"Neighbours, hops, islands (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>build_adj(n, edges)</code>: adjacency lists for an undirected graph with nodes 0..n − 1. <code>hops(n, edges, src, dst)</code>: the fewest edges from src to dst with BFS, or −1 if dst can't be reached. <code>islands(grid)</code>: grid is a list of strings of "1" (land) and "0" (water); count the groups of land cells connected up, down, left or right, sinking each island with a DFS (on a copy of the grid). Fill the blanks.`,
sig:"build_adj(n, edges) / hops(n, edges, src, dst) / islands(grid)",
st:R`from collections import deque

def build_adj(n, edges):
    adj = [[] for _ in range(n)]
    for a, b in edges:
        adj[a].append(b)
        adj[___].append(a)
    return adj

def hops(n, edges, src, dst):
    adj = build_adj(n, edges)
    dist = {src: 0}
    q = deque([src])
    while q:
        u = q.___()
        if u == dst:
            return dist[u]
        for v in adj[u]:
            if v not in ___:
                dist[v] = dist[u] + 1
                q.append(v)
    return -1

def islands(grid):
    grid = [list(row) for row in grid]
    R, C = len(grid), len(grid[0])
    count = 0
    for r in range(R):
        for c in range(C):
            if grid[r][c] == "1":
                count += 1
                stack = [(r, c)]
                grid[r][c] = ___
                while stack:
                    i, j = stack.pop()
                    for ni, nj in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
                        if 0 <= ni < R and 0 <= nj < C and grid[ni][nj] == "1":
                            grid[ni][nj] = "0"
                            stack.append((ni, nj))
    return count`,
T:[["build_adj(3, [(0, 1), (1, 2)])","[[1], [0, 2], [1]]"],["hops(5, [(0, 1), (1, 2), (2, 3), (0, 3)], 0, 2)","2"],["hops(4, [(0, 1)], 0, 3)","-1"],["hops(1, [], 0, 0)","0"],["islands(['11000', '11000', '00100', '00011'])","3"],["islands(['000'])","0"]],
h:["An undirected edge goes both ways.","BFS takes the oldest node from the queue.","A sunk cell must never be counted again."],
sol:R`from collections import deque

def build_adj(n, edges):
    adj = [[] for _ in range(n)]
    for a, b in edges:
        adj[a].append(b)
        adj[b].append(a)
    return adj

def hops(n, edges, src, dst):
    adj = build_adj(n, edges)
    dist = {src: 0}
    q = deque([src])
    while q:
        u = q.popleft()
        if u == dst:
            return dist[u]
        for v in adj[u]:
            if v not in dist:
                dist[v] = dist[u] + 1
                q.append(v)
    return -1

def islands(grid):
    grid = [list(row) for row in grid]
    R, C = len(grid), len(grid[0])
    count = 0
    for r in range(R):
        for c in range(C):
            if grid[r][c] == "1":
                count += 1
                stack = [(r, c)]
                grid[r][c] = "0"
                while stack:
                    i, j = stack.pop()
                    for ni, nj in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
                        if 0 <= ni < R and 0 <= nj < C and grid[ni][nj] == "1":
                            grid[ni][nj] = "0"
                            stack.append((ni, nj))
    return count`,
why:`Build the adjacency list once, use BFS (queue, mark on discovery) for fewest edges, and use DFS from every unvisited cell to count connected components. All three are O(V + E).`,
w:["Try every path, or count land cells.","Explore from a node with a queue (distances) or a stack (whole components), never revisiting.",["add each undirected edge both ways","popleft for BFS order","the distance dict is the visited set","sink a cell as soon as it's found"],"Forgetting to sink the starting cell, so it's pushed again by its neighbour and the island is walked twice."]});

P({id:"xb29",tp:"graph",c:"dsa.topo",t:"Fix the course planner",d:"E",pr:1,kind:"bug",
p:`Courses are 0..n − 1 and an edge <code>(a, b)</code> means "a before b". <code>course_order(n, edges)</code> uses Kahn's algorithm, always taking the <b>smallest</b> ready course next (a heap), so the answer is unique; it returns <code>[]</code> if there's a cycle. The code has three bugs. Find and fix them.`,
sig:"course_order(n, edges)",
st:R`import heapq

def course_order(n, edges):
    deg = [0] * n
    nxt = [[] for _ in range(n)]
    for a, b in edges:
        nxt[a].append(b)
        deg[a] += 1
    ready = [i for i in range(n) if deg[i] == 0]
    heapq.heapify(ready)
    order = []
    while ready:
        u = heapq.heappop(ready)
        order.append(u)
        for v in nxt[u]:
            deg[v] -= 1
            if deg[v] == 1:
                heapq.heappush(ready, v)
    return order`,
T:[["course_order(4, [(0, 1), (0, 2), (1, 3), (2, 3)])","[0, 1, 2, 3]"],["course_order(3, [(2, 0), (2, 1)])","[2, 0, 1]"],["course_order(3, [])","[0, 1, 2]"],["course_order(2, [(0, 1), (1, 0)])","[]"],["course_order(3, [(0, 1), (1, 2), (2, 1)])","[]"]],
h:["Which course gains a prerequisite from the edge (a, b)?","When exactly does a course become ready?","What if some courses never became ready?"],
sol:R`import heapq

def course_order(n, edges):
    deg = [0] * n
    nxt = [[] for _ in range(n)]
    for a, b in edges:
        nxt[a].append(b)
        deg[b] += 1
    ready = [i for i in range(n) if deg[i] == 0]
    heapq.heapify(ready)
    order = []
    while ready:
        u = heapq.heappop(ready)
        order.append(u)
        for v in nxt[u]:
            deg[v] -= 1
            if deg[v] == 0:
                heapq.heappush(ready, v)
    return order if len(order) == n else []`,
why:`In-degrees count incoming edges, a node is ready exactly at in-degree 0, and an incomplete order is how Kahn's algorithm reports a cycle.`,
w:["Try orders until one respects every edge.","Repeatedly take a course with no unfinished prerequisites.",["count in-degrees on the target of each edge","start with in-degree 0, smallest first","decrease successors; push at 0","reject the result if it has fewer than n courses"],"Returning the partial order when there's a cycle, which looks like a valid answer."]});

P({id:"xb30",tp:"graph",c:"dsa.dijkstra",t:"Fastest times and the route (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`One-way roads are <code>(a, b, minutes)</code> with minutes ≥ 0. <code>dijkstra(edges, src)</code> returns <code>(dist, parent)</code>: the shortest minutes to every reachable place and, for each, the place it is reached from on a best route (None for src). It uses a heap and skips stale entries. <code>route(edges, src, dst)</code> returns the list of places on a shortest route, or [] if dst can't be reached. Fill the blanks.`,
sig:"dijkstra(edges, src) / route(edges, src, dst)",
st:R`import heapq

def dijkstra(edges, src):
    adj = {}
    for a, b, w in edges:
        adj.setdefault(a, []).append((b, w))
    dist, parent = {src: 0}, {src: None}
    pq = [(0, src)]
    while pq:
        d, u = heapq.___(pq)
        if d > dist[u]:
            ___
        for v, w in adj.get(u, []):
            nd = d + w
            if nd < dist.get(v, float("inf")):
                dist[v] = nd
                parent[v] = ___
                heapq.heappush(pq, (___, v))
    return dist, parent

def route(edges, src, dst):
    dist, parent = dijkstra(edges, src)
    if dst not in dist:
        return []
    path = []
    while dst is not None:
        path.append(dst)
        dst = parent[dst]
    return path[::-1]`,
T:[["dijkstra([('h', 'w', 5), ('h', 's', 2), ('s', 'w', 1)], 'h')[0]","{'h': 0, 'w': 3, 's': 2}"],["dijkstra([('a', 'b', 1)], 'b')[0]","{'b': 0}"],["route([('h', 'w', 5), ('h', 's', 2), ('s', 'w', 1), ('w', 'p', 1), ('s', 'p', 4)], 'h', 'p')","['h', 's', 'w', 'p']"],["route([('a', 'b', 1)], 'b', 'a')","[]"],["route([('a', 'b', 1)], 'a', 'a')","['a']"]],
h:["The heap gives back the closest unsettled entry.","An entry with a bigger distance than the best known is out of date.","The parent of v is the place you came from."],
sol:R`import heapq

def dijkstra(edges, src):
    adj = {}
    for a, b, w in edges:
        adj.setdefault(a, []).append((b, w))
    dist, parent = {src: 0}, {src: None}
    pq = [(0, src)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]:
            continue
        for v, w in adj.get(u, []):
            nd = d + w
            if nd < dist.get(v, float("inf")):
                dist[v] = nd
                parent[v] = u
                heapq.heappush(pq, (nd, v))
    return dist, parent

def route(edges, src, dst):
    dist, parent = dijkstra(edges, src)
    if dst not in dist:
        return []
    path = []
    while dst is not None:
        path.append(dst)
        dst = parent[dst]
    return path[::-1]`,
why:`Pop the closest place, skip stale entries, relax its roads, and remember parents: that's all of Dijkstra, and the parents turn distances into an actual route.`,
w:["BFS by number of roads, or try every path.","Always settle the closest unsettled place; relax its outgoing roads.",["pop (d, u); skip if d > dist[u]","for each road, compute nd = d + w","if better: update dist, set parent to u, push (nd, v)","walk parents back from dst and reverse"],"Processing stale entries, which is wasted work and, with parents, can overwrite a better route."]});

P({id:"xb31",tp:"advanced",c:"dsa.unionfind",t:"Fix the union-find",d:"E",pr:1,kind:"bug",
p:`<code>DSU(n)</code> keeps people 0..n − 1 in groups. <code>find(x)</code> returns x's root (with path halving). <code>union(a, b)</code> merges the two groups, attaching the <b>smaller</b> group's root under the bigger one's, and returns False if a and b were already in the same group (True otherwise). <code>groups</code> is the current number of groups and <code>size_of(x)</code> the size of x's group. <code>first_cycle_edge(n, edges)</code> returns the first edge whose ends are already connected, or None. The code has three bugs. Find and fix them.`,
sig:"class DSU / first_cycle_edge(n, edges)",
st:R`class DSU:
    def __init__(self, n):
        self.parent = list(range(n))
        self.size = [1] * n
        self.groups = n

    def find(self, x):
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]
            x = self.parent[x]
        return x

    def union(self, a, b):
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return True
        if self.size[ra] < self.size[rb]:
            ra, rb = rb, ra
        self.parent[ra] = rb
        self.size[ra] += self.size[rb]
        return True

    def size_of(self, x):
        return self.size[self.find(x)]

def first_cycle_edge(n, edges):
    d = DSU(n)
    for a, b in edges:
        if not d.union(a, b):
            return (a, b)
    return None`,
setup:R`def _run(n, pairs):
    d = DSU(n)
    res = [d.union(a, b) for a, b in pairs]
    return res, d.groups, [d.size_of(x) for x in range(n)]`,
T:[["_run(5, [(0, 1), (1, 2), (0, 2), (3, 4)])","([True, True, False, True], 2, [3, 3, 3, 2, 2])"],["_run(3, [])","([], 3, [1, 1, 1])"],["_run(4, [(0, 1), (2, 3), (1, 3)])","([True, True, True], 1, [4, 4, 4, 4])"],["first_cycle_edge(4, [(0, 1), (1, 2), (2, 0), (2, 3)])","(2, 0)"],["first_cycle_edge(3, [(0, 1), (1, 2)])","None"]],
h:["Is anything merged when both have the same root?","After the swap, ra is the bigger root. Which root should stay on top?","Every successful merge leaves one group fewer."],
sol:R`class DSU:
    def __init__(self, n):
        self.parent = list(range(n))
        self.size = [1] * n
        self.groups = n

    def find(self, x):
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]
            x = self.parent[x]
        return x

    def union(self, a, b):
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False
        if self.size[ra] < self.size[rb]:
            ra, rb = rb, ra
        self.parent[rb] = ra
        self.size[ra] += self.size[rb]
        self.groups -= 1
        return True

    def size_of(self, x):
        return self.size[self.find(x)]

def first_cycle_edge(n, edges):
    d = DSU(n)
    for a, b in edges:
        if not d.union(a, b):
            return (a, b)
    return None`,
why:`Union by size only works if the bigger root stays the root and keeps the size; the return value of union is how callers detect cycles; and the group count is the reason many problems use union-find at all.`,
w:["Re-run a BFS after every new connection.","Keep a root per group; merge roots, smaller under bigger.",["no merge when the roots match: return False","attach rb under the bigger root ra","grow ra's size","decrease the group count"],"Attaching the bigger root under the smaller one while growing the wrong size, so size_of gives stale numbers."]});

P({id:"xb32",tp:"advanced",c:"dsa.trie",t:"Prefix counts and autocomplete (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A trie made of dicts. Every node except the root is created as <code>{"#": 0}</code>, and <code>"#"</code> counts how many words pass through that node; <code>"$"</code> marks the end of a word. <code>build(words)</code> is given. <code>add(root, word)</code> inserts one word; <code>count_prefix(root, prefix)</code> returns how many words start with prefix (0 if none); <code>words_with(root, prefix)</code> returns the stored words starting with prefix, in alphabetical order. Fill the blanks.`,
sig:"add(root, word) / count_prefix(root, prefix) / words_with(root, prefix)",
st:R`def add(root, word):
    node = root
    for ch in word:
        node = node.setdefault(ch, {"#": 0})
        node["#"] += ___
    node["$"] = True

def build(words):
    root = {"#": 0}
    for w in words:
        root["#"] += 1
        add(root, w)
    return root

def count_prefix(root, prefix):
    node = root
    for ch in prefix:
        if ch not in node:
            return ___
        node = node[ch]
    return node["#"]

def words_with(root, prefix):
    node = root
    for ch in prefix:
        if ch not in node:
            return []
        node = node[ch]
    out = []
    def dfs(n, word):
        if ___ in n:
            out.append(word)
        for ch in sorted(k for k in n if k not in ("$", "#")):
            dfs(n[ch], word ___ ch)
    dfs(node, prefix)
    return out`,
T:[["count_prefix(build(['apple', 'app', 'apt', 'bat']), 'ap')","3"],["count_prefix(build(['apple', 'app']), 'b')","0"],["count_prefix(build(['a', 'a']), 'a')","2"],["count_prefix(build(['x', 'yz']), '')","2"],["words_with(build(['car', 'cart', 'care', 'dog']), 'car')","['car', 'care', 'cart']"],["words_with(build(['car']), 'x')","[]"],["words_with(build(['b', 'a', 'ab']), '')","['a', 'ab', 'b']"]],
h:["Each word passing through a node adds one to its count.","If a letter of the prefix is missing, no word starts with it.","Which key marks the end of a word? How do you extend a string by one letter?"],
sol:R`def add(root, word):
    node = root
    for ch in word:
        node = node.setdefault(ch, {"#": 0})
        node["#"] += 1
    node["$"] = True

def build(words):
    root = {"#": 0}
    for w in words:
        root["#"] += 1
        add(root, w)
    return root

def count_prefix(root, prefix):
    node = root
    for ch in prefix:
        if ch not in node:
            return 0
        node = node[ch]
    return node["#"]

def words_with(root, prefix):
    node = root
    for ch in prefix:
        if ch not in node:
            return []
        node = node[ch]
    out = []
    def dfs(n, word):
        if "$" in n:
            out.append(word)
        for ch in sorted(k for k in n if k not in ("$", "#")):
            dfs(n[ch], word + ch)
    dfs(node, prefix)
    return out`,
why:`Counting and listing are both "walk to the prefix node, then look below it". The count costs O(len(prefix)); listing also visits the nodes under the prefix. Sorting the children makes the DFS produce words alphabetically, which is what autocomplete needs.`,
w:["Loop over every stored word and call startswith.","Walk the prefix once; everything below that node shares the prefix.",["add 1 to each node's count on insert","return 0 as soon as a prefix letter is missing","a node with \"$\" is a complete word","DFS children in sorted order, building the word as you go"],"Treating the \"#\" or \"$\" keys as letters and recursing into them."]});

P({id:"xb33",tp:"back",c:"dsa.back",t:"Fix the subsets, combination sum and brackets",d:"E",pr:1,kind:"bug",
p:`<code>subsets(nums)</code> returns every subset, deciding "take" before "skip" for each item (so [1, 2] gives [[1, 2], [1], [2], []]). <code>combo_sum(cands, target)</code>: cands are distinct positive numbers, each usable any number of times; return every combination that sums to target, each listed in the order of cands. <code>parens(n)</code> returns all valid strings of n bracket pairs, trying "(" before ")". The code has three bugs. Find and fix them.`,
sig:"subsets(nums) / combo_sum(cands, target) / parens(n)",
st:R`def subsets(nums):
    out, path = [], []
    def go(i):
        if i == len(nums):
            out.append(path)
            return
        path.append(nums[i])
        go(i + 1)
        path.pop()
        go(i + 1)
    go(0)
    return out

def combo_sum(cands, target):
    out, path = [], []
    def go(start, remain):
        if remain == 0:
            out.append(path[:])
            return
        for i in range(start, len(cands)):
            if cands[i] <= remain:
                path.append(cands[i])
                go(i + 1, remain - cands[i])
                path.pop()
    go(0, target)
    return out

def parens(n):
    out = []
    def go(s, opened, closed):
        if len(s) == 2 * n:
            out.append(s)
            return
        if opened < n:
            go(s + "(", opened + 1, closed)
        if closed < n:
            go(s + ")", opened, closed + 1)
    go("", 0, 0)
    return out`,
T:[["subsets([1, 2])","[[1, 2], [1], [2], []]"],["subsets([])","[[]]"],["combo_sum([2, 3, 6, 7], 7)","[[2, 2, 3], [7]]"],["combo_sum([2], 1)","[]"],["parens(2)","['(())', '()()']"],["parens(1)","['()']"],["len(parens(4))","14"]],
h:["What does a saved result look like once the search has undone every choice?","Each candidate may be used again.","When is it allowed to close a bracket?"],
sol:R`def subsets(nums):
    out, path = [], []
    def go(i):
        if i == len(nums):
            out.append(path[:])
            return
        path.append(nums[i])
        go(i + 1)
        path.pop()
        go(i + 1)
    go(0)
    return out

def combo_sum(cands, target):
    out, path = [], []
    def go(start, remain):
        if remain == 0:
            out.append(path[:])
            return
        for i in range(start, len(cands)):
            if cands[i] <= remain:
                path.append(cands[i])
                go(i, remain - cands[i])
                path.pop()
    go(0, target)
    return out

def parens(n):
    out = []
    def go(s, opened, closed):
        if len(s) == 2 * n:
            out.append(s)
            return
        if opened < n:
            go(s + "(", opened + 1, closed)
        if closed < opened:
            go(s + ")", opened, closed + 1)
    go("", 0, 0)
    return out`,
why:`Three classic backtracking mistakes: saving a reference instead of a copy, getting the start index wrong (i allows reuse, i + 1 doesn't), and pruning with the wrong condition. Closing is only valid while there is an unmatched open bracket.`,
w:["Write nested loops, one per position.","Make one choice per call, recurse, then undo it.",["copy the path when saving it","pass i to allow reusing a candidate","open while opened &lt; n","close only while closed &lt; opened"],"Saving <code>path</code> itself: every saved result is the same list, empty at the end."]});

P({id:"xb34",tp:"greedy",c:"dsa.greedy",t:"Farthest reach, talks and coins (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Three greedy scans. <code>farthest(a)</code>: from index 0 you can jump up to a[i] steps forward; return the farthest index you can reach (at most the last index). <code>pick_talks(talks)</code>: talks are <code>(name, start, end)</code>; return the names of the most talks one person can attend, chosen by earliest end time (a talk may start exactly when the previous one ends). <code>coins_used(coins, amount)</code>: largest coin first, return the list of coins handed out. Fill the blanks.`,
sig:"farthest(a) / pick_talks(talks) / coins_used(coins, amount)",
st:R`def farthest(a):
    far = 0
    for i, x in enumerate(a):
        if i > ___:
            break
        far = max(far, i + x)
    return min(far, len(a) - 1)

def pick_talks(talks):
    chosen, last = [], float("-inf")
    for name, s, e in sorted(talks, key=lambda t: t[___]):
        if s >= last:
            chosen.append(name)
            last = ___
    return chosen

def coins_used(coins, amount):
    used = []
    for c in sorted(coins, reverse=___):
        while amount >= c:
            amount -= c
            used.append(c)
    return used`,
T:[["farthest([2, 3, 1, 1, 4])","4"],["farthest([3, 2, 1, 0, 4])","3"],["farthest([0, 5])","0"],["pick_talks([('a', 1, 4), ('b', 3, 5), ('c', 0, 6), ('d', 5, 7), ('e', 8, 9)])","['a', 'd', 'e']"],["pick_talks([])","[]"],["coins_used([1, 5, 10, 25], 63)","[25, 25, 10, 1, 1, 1]"],["coins_used([1, 2, 5], 0)","[]"]],
h:["You can only stand on an index you can reach.","Which position in the tuple holds the end time?","Largest coin first."],
sol:R`def farthest(a):
    far = 0
    for i, x in enumerate(a):
        if i > far:
            break
        far = max(far, i + x)
    return min(far, len(a) - 1)

def pick_talks(talks):
    chosen, last = [], float("-inf")
    for name, s, e in sorted(talks, key=lambda t: t[2]):
        if s >= last:
            chosen.append(name)
            last = e
    return chosen

def coins_used(coins, amount):
    used = []
    for c in sorted(coins, reverse=True):
        while amount >= c:
            amount -= c
            used.append(c)
    return used`,
why:`Each function is one sort (or none) plus one pass. The greedy choices here are provably safe: reach only grows, earliest end leaves the most room, and largest-first is optimal for these coin systems. For coins like 1, 3, 4 the last one fails, which is where dynamic programming comes in.`,
w:["Try every combination of jumps, talks or coins.","Make the best local choice and keep one running value.",["stop when i is beyond the reach","sort talks by end time","take a talk if it starts at or after the last end","hand out coins from the largest down"],"Sorting talks by start time: an early, very long talk blocks everything else."]});

P({id:"xb35",tp:"sort",c:"dsa.intervals",t:"Fix the merge, busy time and room count",d:"E",pr:1,kind:"bug",
p:`Intervals are <code>[start, end]</code> lists. <code>merge(iv)</code> merges intervals that overlap <b>or touch</b> and returns them sorted. <code>total_busy(iv)</code> returns the total time covered by at least one interval. <code>rooms(iv)</code> returns how many rooms are needed so every meeting gets one; a meeting ending at 10 frees its room for a meeting starting at 10. The code has three bugs. Find and fix them.`,
sig:"merge(iv) / total_busy(iv) / rooms(iv)",
st:R`def merge(iv):
    out = []
    for s, e in sorted(iv):
        if out and s < out[-1][1]:
            out[-1][1] = max(out[-1][1], e)
        else:
            out.append([s, e])
    return out

def total_busy(iv):
    return sum(e - s for s, e in iv)

def rooms(iv):
    starts = sorted(s for s, _ in iv)
    ends = sorted(e for _, e in iv)
    used = best = j = 0
    for s in starts:
        while j < len(ends) and ends[j] < s:
            used -= 1
            j += 1
        used += 1
        best = max(best, used)
    return best`,
T:[["merge([[1, 3], [2, 6], [8, 10], [15, 18]])","[[1, 6], [8, 10], [15, 18]]"],["merge([[1, 4], [4, 5]])","[[1, 5]]"],["merge([])","[]"],["total_busy([[1, 3], [2, 6], [8, 10]])","7"],["total_busy([[1, 5], [1, 5]])","4"],["rooms([[0, 30], [5, 10], [15, 20]])","2"],["rooms([[1, 5], [5, 9]])","1"]],
h:["Should [1, 4] and [4, 5] merge?","Overlapping time must not be counted twice.","Can a room be reused by a meeting that starts exactly when another ends?"],
sol:R`def merge(iv):
    out = []
    for s, e in sorted(iv):
        if out and s <= out[-1][1]:
            out[-1][1] = max(out[-1][1], e)
        else:
            out.append([s, e])
    return out

def total_busy(iv):
    return sum(e - s for s, e in merge(iv))

def rooms(iv):
    starts = sorted(s for s, _ in iv)
    ends = sorted(e for _, e in iv)
    used = best = j = 0
    for s in starts:
        while j < len(ends) and ends[j] <= s:
            used -= 1
            j += 1
        used += 1
        best = max(best, used)
    return best`,
why:`All three bugs are about boundaries and double counting, the most common interval mistakes. Decide once whether touching intervals overlap and use the same rule everywhere: here they merge, and a room freed at time t can be reused at time t.`,
w:["Compare every pair of intervals.","Sort, then sweep once keeping the last merged interval (or a count of rooms in use).",["merge when the start is ≤ the last end","measure covered time on merged intervals","free every room whose meeting ended at or before this start","track the peak number of rooms in use"],"Off-by-one at equal times: &lt; versus &lt;= decides whether touching meetings clash."]});

P({id:"xb36",tp:"dp",c:"dsa.dp",t:"Ways, coins and robbers (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Three 1-D dynamic programming tables. <code>ways(n, steps)</code>: the number of ways to climb n stairs when each move climbs one of the sizes in steps (order matters). <code>fewest_coins(coins, amount)</code>: the fewest coins that add up to amount, or −1 if it can't be done. <code>rob(a)</code>: the most money from houses in a row without taking two neighbours. Fill the blanks.`,
sig:"ways(n, steps) / fewest_coins(coins, amount) / rob(a)",
st:R`def ways(n, steps):
    dp = [1] + [0] * n
    for i in range(1, n + 1):
        for s in steps:
            if s <= i:
                dp[i] += dp[___]
    return dp[n]

def fewest_coins(coins, amount):
    INF = float("inf")
    dp = [0] + [INF] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                dp[a] = min(dp[a], dp[a - c] + ___)
    return dp[amount] if dp[amount] != INF else ___

def rob(a):
    take = skip = 0
    for x in a:
        take, skip = skip + x, max(___, skip)
    return max(take, skip)`,
T:[["ways(4, [1, 2])","5"],["ways(4, [1, 2, 3])","7"],["fewest_coins([1, 3, 4], 6)","2"],["fewest_coins([2], 3)","-1"],["fewest_coins([1], 0)","0"],["rob([2, 7, 9, 3, 1])","12"],["rob([])","0"]],
h:["The last move had size s: where were you before it?","Using coin c costs one coin.","If you skip this house, the best so far is the better of the two previous states."],
sol:R`def ways(n, steps):
    dp = [1] + [0] * n
    for i in range(1, n + 1):
        for s in steps:
            if s <= i:
                dp[i] += dp[i - s]
    return dp[n]

def fewest_coins(coins, amount):
    INF = float("inf")
    dp = [0] + [INF] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                dp[a] = min(dp[a], dp[a - c] + 1)
    return dp[amount] if dp[amount] != INF else -1

def rob(a):
    take = skip = 0
    for x in a:
        take, skip = skip + x, max(take, skip)
    return max(take, skip)`,
why:`Each state is computed once from states that are already done, so the cost is states × choices: O(n · k), O(amount · k) and O(n). Coins 1, 3, 4 for 6 give 2 (3 + 3), where largest-first greedy needs 3.`,
w:["Recurse over every choice without remembering anything.","Store the answer for every smaller state and build up.",["dp[0] = 1 way to stand at the bottom","add dp[i − s] for each step size","one coin plus the best for what's left","rob: take = skip + x, skip = max of the previous pair"],"Returning <code>inf</code> instead of −1 when the amount can't be made."]});

P({id:"xb37",tp:"dp",c:"dsa.dp2",t:"Grid paths, LCS and subset sums (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Three tables. <code>min_path(grid)</code>: moving only right or down from the top-left to the bottom-right, return the smallest possible sum of the cells you pass through. <code>lcs(a, b)</code>: the length of the longest common subsequence of two strings. <code>subset_sum(nums, target)</code>: can some of the numbers (each used at most once) add up to exactly target? Fill the blanks.`,
sig:"min_path(grid) / lcs(a, b) / subset_sum(nums, target)",
st:R`def min_path(grid):
    R, C = len(grid), len(grid[0])
    dp = [[0] * C for _ in range(R)]
    for r in range(R):
        for c in range(C):
            if r == 0 and c == 0:
                dp[r][c] = grid[0][0]
            elif r == 0:
                dp[r][c] = dp[r][c - 1] + grid[r][c]
            elif c == 0:
                dp[r][c] = dp[___][c] + grid[r][c]
            else:
                dp[r][c] = min(dp[r - 1][c], dp[r][c - 1]) + grid[r][c]
    return dp[-1][-1]

def lcs(a, b):
    dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + ___
            else:
                dp[i][j] = ___(dp[i - 1][j], dp[i][j - 1])
    return dp[-1][-1]

def subset_sum(nums, target):
    can = [True] + [False] * target
    for x in nums:
        for s in range(target, x - 1, ___):
            if can[s - x]:
                can[s] = True
    return can[target]`,
T:[["min_path([[1, 3, 1], [1, 5, 1], [4, 2, 1]])","7"],["min_path([[5]])","5"],["lcs('abcde', 'ace')","3"],["lcs('abc', 'def')","0"],["subset_sum([3, 34, 4, 12, 5, 2], 9)","True"],["subset_sum([2, 4], 5)","False"],["subset_sum([5], 10)","False"]],
h:["In the first column you can only arrive from above.","A matching character extends the common subsequence by one; otherwise keep the better option.","Loop the sums downwards so each number is used once."],
sol:R`def min_path(grid):
    R, C = len(grid), len(grid[0])
    dp = [[0] * C for _ in range(R)]
    for r in range(R):
        for c in range(C):
            if r == 0 and c == 0:
                dp[r][c] = grid[0][0]
            elif r == 0:
                dp[r][c] = dp[r][c - 1] + grid[r][c]
            elif c == 0:
                dp[r][c] = dp[r - 1][c] + grid[r][c]
            else:
                dp[r][c] = min(dp[r - 1][c], dp[r][c - 1]) + grid[r][c]
    return dp[-1][-1]

def lcs(a, b):
    dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[-1][-1]

def subset_sum(nums, target):
    can = [True] + [False] * target
    for x in nums:
        for s in range(target, x - 1, -1):
            if can[s - x]:
                can[s] = True
    return can[target]`,
why:`All three fill a table of states in an order where each state's inputs are ready: O(R · C), O(len(a) · len(b)) and O(n · target). The downward loop in subset_sum is what stops a number being used twice; [5] can't make 10.`,
w:["Try every path, every pair of subsequences, every subset.","Store the answer for each smaller state and build up.",["first column: from above only","match: diagonal + 1","no match: max of up and left","sums from target down to x"],"Looping the sums upwards, which lets one number count several times."]});

P({id:"xb38",tp:"math",c:"dsa.bits",t:"Fix the bit helpers and the missing number",d:"E",pr:1,kind:"bug",
p:`<code>get_bit(x, k)</code> returns bit k of x as 0 or 1. <code>set_bit(x, k)</code> returns x with bit k set to 1. <code>clear_bit(x, k)</code> returns x with bit k set to 0. <code>count_ones(x)</code> counts the set bits of x ≥ 0. <code>missing(nums)</code>: nums holds n distinct numbers from 0..n with exactly one missing; return the missing one using XOR. The code has three bugs. Find and fix them.`,
sig:"get_bit(x, k) / set_bit(x, k) / clear_bit(x, k) / count_ones(x) / missing(nums)",
st:R`def get_bit(x, k):
    return x & (1 << k)

def set_bit(x, k):
    return x & (1 << k)

def clear_bit(x, k):
    return x & ~(1 << k)

def count_ones(x):
    c = 0
    while x:
        x &= x - 1
        c += 1
    return c

def missing(nums):
    r = len(nums)
    for i, x in enumerate(nums):
        r ^= i & x
    return r`,
T:[["get_bit(13, 2)","1"],["get_bit(13, 1)","0"],["set_bit(8, 1)","10"],["clear_bit(15, 0)","14"],["count_ones(255)","8"],["missing([3, 0, 1])","2"],["missing([0])","1"]],
h:["get_bit must return 0 or 1, not the bit's value.","Which operator adds a bit without removing others?","XOR every index and every value together."],
sol:R`def get_bit(x, k):
    return (x >> k) & 1

def set_bit(x, k):
    return x | (1 << k)

def clear_bit(x, k):
    return x & ~(1 << k)

def count_ones(x):
    c = 0
    while x:
        x &= x - 1
        c += 1
    return c

def missing(nums):
    r = len(nums)
    for i, x in enumerate(nums):
        r ^= i ^ x
    return r`,
why:`Read with shift-and-AND, set with OR, clear with AND-NOT, and count with <code>x &amp;= x − 1</code>, once per set bit. For the missing number, XOR-ing 0..n with all the values cancels every number that is present, in O(n) time and O(1) memory.`,
w:["Convert to a binary string and edit characters.","Build a mask with 1 &lt;&lt; k and pick the operator for the job.",["read: (x &gt;&gt; k) &amp; 1","set: x | mask","clear: x &amp; ~mask","missing: XOR n, all indexes and all values"],"Using AND where OR or XOR is needed: AND can only remove bits."]});

P({id:"xb39",tp:"matrix",c:"dsa.matrix",t:"Rotate, spiral and count islands (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>rotate(m)</code> returns the matrix rotated 90° clockwise (any rectangle). <code>spiral(m)</code> returns the values in clockwise spiral order, starting top-left. <code>count_islands(grid)</code>: grid holds 1 (land) and 0 (water); count the groups of land connected up, down, left or right, without changing the grid. Fill the blanks.`,
sig:"rotate(m) / spiral(m) / count_islands(grid)",
st:R`def rotate(m):
    return [list(row)[::-1] for row in zip(___m)]

def spiral(m):
    out = []
    top, bottom, left, right = 0, len(m) - 1, 0, len(m[0]) - 1
    while top <= bottom and left <= right:
        for c in range(left, right + 1):
            out.append(m[top][c])
        top += 1
        for r in range(top, bottom + 1):
            out.append(m[r][right])
        right -= 1
        if top <= bottom:
            for c in range(right, left - 1, -1):
                out.append(m[bottom][c])
            bottom -= 1
        if left <= right:
            for r in range(bottom, top - 1, ___):
                out.append(m[r][left])
            left += 1
    return out

def count_islands(grid):
    R, C = len(grid), len(grid[0])
    seen = set()
    count = 0
    for r in range(R):
        for c in range(C):
            if grid[r][c] == 1 and (r, c) not in ___:
                count += 1
                seen.add((r, c))
                stack = [(r, c)]
                while stack:
                    i, j = stack.pop()
                    for ni, nj in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
                        if 0 <= ni < ___ and 0 <= nj < C and grid[ni][nj] == 1 and (ni, nj) not in seen:
                            seen.add((ni, nj))
                            stack.append((ni, nj))
    return count`,
T:[["rotate([[1, 2], [3, 4]])","[[3, 1], [4, 2]]"],["rotate([[1, 2, 3]])","[[1], [2], [3]]"],["spiral([[1, 2, 3], [4, 5, 6], [7, 8, 9]])","[1, 2, 3, 6, 9, 8, 7, 4, 5]"],["spiral([[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]])","[1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7]"],["spiral([[7]])","[7]"],["count_islands([[1, 1, 0], [0, 0, 1], [1, 0, 1]])","3"],["count_islands([[0]])","0"]],
h:["zip needs the rows passed as separate arguments.","The left column is read from bottom to top.","Which set remembers visited cells, and how many rows are there?"],
sol:R`def rotate(m):
    return [list(row)[::-1] for row in zip(*m)]

def spiral(m):
    out = []
    top, bottom, left, right = 0, len(m) - 1, 0, len(m[0]) - 1
    while top <= bottom and left <= right:
        for c in range(left, right + 1):
            out.append(m[top][c])
        top += 1
        for r in range(top, bottom + 1):
            out.append(m[r][right])
        right -= 1
        if top <= bottom:
            for c in range(right, left - 1, -1):
                out.append(m[bottom][c])
            bottom -= 1
        if left <= right:
            for r in range(bottom, top - 1, -1):
                out.append(m[r][left])
            left += 1
    return out

def count_islands(grid):
    R, C = len(grid), len(grid[0])
    seen = set()
    count = 0
    for r in range(R):
        for c in range(C):
            if grid[r][c] == 1 and (r, c) not in seen:
                count += 1
                seen.add((r, c))
                stack = [(r, c)]
                while stack:
                    i, j = stack.pop()
                    for ni, nj in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
                        if 0 <= ni < R and 0 <= nj < C and grid[ni][nj] == 1 and (ni, nj) not in seen:
                            seen.add((ni, nj))
                            stack.append((ni, nj))
    return count`,
why:`Three grid habits: transpose with <code>zip(*m)</code>, keep explicit boundaries for walks (the two <code>if</code> checks stop a single row or column being read twice), and always check <code>0 &lt;= i &lt; R</code> before reading a neighbour, because negative indexes wrap around silently.`,
w:["Index arithmetic for every cell, written out case by case.","Let zip build the columns, shrink boundaries for the spiral, and DFS for islands.",["rotate = transpose, then reverse each row","spiral: top, right, bottom, left, then shrink","count an island each time a new DFS starts","bounds-check before reading a neighbour"],"Reading a one-row or one-column middle twice because the spiral's inner checks are missing."]});

P({id:"xb40",tp:"math",c:"dsa.math",t:"GCD, sieve, digits and fast power (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>gcd(a, b)</code> with Euclid's algorithm and <code>lcm(a, b)</code> from it. <code>primes_below(n)</code>: every prime less than n, with the Sieve of Eratosthenes. <code>digit_sum(n)</code>: the sum of the decimal digits of n ≥ 0. <code>mod_pow(b, e, m)</code>: bᵉ mod m by repeated squaring (without the built-in <code>pow</code>). Fill the blanks.`,
sig:"gcd(a, b) / lcm(a, b) / primes_below(n) / digit_sum(n) / mod_pow(b, e, m)",
st:R`def gcd(a, b):
    while b:
        a, b = b, a ___ b
    return a

def lcm(a, b):
    return a * b // gcd(a, b)

def primes_below(n):
    if n < 3:
        return []
    is_p = [True] * n
    is_p[0] = is_p[1] = False
    p = 2
    while p * p < n:
        if is_p[p]:
            for m in range(___, n, p):
                is_p[m] = False
        p += 1
    return [i for i in range(n) if is_p[i]]

def digit_sum(n):
    s = 0
    while n:
        s += n ___ 10
        n //= 10
    return s

def mod_pow(b, e, m):
    result = 1
    b %= m
    while e:
        if e & 1:
            result = result * b % m
        b = b * b % m
        e ___= 1
    return result`,
T:[["gcd(48, 18)","6"],["lcm(4, 6)","12"],["primes_below(20)","[2, 3, 5, 7, 11, 13, 17, 19]"],["primes_below(2)","[]"],["digit_sum(9045)","18"],["mod_pow(3, 200, 13)","9"],["mod_pow(2, 10, 1000)","24"]],
h:["Euclid replaces (a, b) with (b, the remainder).","Smaller multiples of p were already crossed out.","The last digit is a remainder; the exponent halves each step."],
sol:R`def gcd(a, b):
    while b:
        a, b = b, a % b
    return a

def lcm(a, b):
    return a * b // gcd(a, b)

def primes_below(n):
    if n < 3:
        return []
    is_p = [True] * n
    is_p[0] = is_p[1] = False
    p = 2
    while p * p < n:
        if is_p[p]:
            for m in range(p * p, n, p):
                is_p[m] = False
        p += 1
    return [i for i in range(n) if is_p[i]]

def digit_sum(n):
    s = 0
    while n:
        s += n % 10
        n //= 10
    return s

def mod_pow(b, e, m):
    result = 1
    b %= m
    while e:
        if e & 1:
            result = result * b % m
        b = b * b % m
        e >>= 1
    return result`,
why:`Euclid takes O(log) steps, the sieve O(n log log n), digit loops O(number of digits) and fast power O(log e) multiplications, each reduced mod m so the numbers stay small. These four routines are behind most "maths" interview questions.`,
w:["Try every divisor, test every number for primality, convert to strings, multiply e times.","Use the classic algorithm for each: remainders, crossing out, digit peeling, squaring.",["Euclid: (a, b) → (b, a % b)","sieve: cross out from p × p","digit: n % 10, then n //= 10","power: square b, shift e right"],"Starting the sieve's inner loop at 2 × p is correct but slower; starting at p would cross out the prime itself."]});

P({id:"xb41",tp:"advanced",c:"dsa.segtree",t:"A Fenwick tree for sums and inversions (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A Fenwick tree with 0-based positions on the outside and a 1-based list inside. <code>add(i, delta)</code> adds delta at position i; <code>prefix(i)</code> returns the sum of the first i values; <code>range_sum(l, r)</code> returns the sum of positions l..r inclusive. <code>sums(a, queries)</code> is given. <code>count_inversions(a)</code> counts pairs i &lt; j with a[i] &gt; a[j], scanning from the right and indexing the tree by each value's rank. Fill the blanks.`,
sig:"Fenwick(n).add(i, delta) / prefix(i) / range_sum(l, r); count_inversions(a)",
st:R`class Fenwick:
    def __init__(self, n):
        self.tree = [0] * (n + 1)

    def add(self, i, delta):
        i += 1
        while i < len(self.tree):
            self.tree[i] += delta
            i += i & ___

    def prefix(self, i):
        s = 0
        while i > 0:
            s += self.tree[i]
            i ___= i & -i
        return s

    def range_sum(self, l, r):
        return self.prefix(r + 1) - self.prefix(___)

def sums(a, queries):
    f = Fenwick(len(a))
    for i, x in enumerate(a):
        f.add(i, x)
    return [f.range_sum(l, r) for l, r in queries]

def count_inversions(a):
    ranks = {v: k for k, v in enumerate(sorted(set(a)))}
    f = Fenwick(len(ranks))
    inv = 0
    for x in reversed(a):
        inv += f.prefix(ranks[x])
        f.add(ranks[x], ___)
    return inv`,
T:[["sums([5, 2, 8, 6, 3], [(0, 4), (1, 3), (2, 2)])","[24, 16, 8]"],["sums([1], [(0, 0)])","[1]"],["Fenwick(3).prefix(0)","0"],["count_inversions([2, 4, 1, 3, 5])","3"],["count_inversions([1, 2, 3])","0"],["count_inversions([3, 2, 1])","3"],["count_inversions([2, 2, 1])","2"]],
h:["Climbing up uses the lowest set bit.","Going down removes the lowest set bit.","Positions l..r are the first r + 1 values minus the first l. Each value seen counts once."],
sol:R`class Fenwick:
    def __init__(self, n):
        self.tree = [0] * (n + 1)

    def add(self, i, delta):
        i += 1
        while i < len(self.tree):
            self.tree[i] += delta
            i += i & -i

    def prefix(self, i):
        s = 0
        while i > 0:
            s += self.tree[i]
            i -= i & -i
        return s

    def range_sum(self, l, r):
        return self.prefix(r + 1) - self.prefix(l)

def sums(a, queries):
    f = Fenwick(len(a))
    for i, x in enumerate(a):
        f.add(i, x)
    return [f.range_sum(l, r) for l, r in queries]

def count_inversions(a):
    ranks = {v: k for k, v in enumerate(sorted(set(a)))}
    f = Fenwick(len(ranks))
    inv = 0
    for x in reversed(a):
        inv += f.prefix(ranks[x])
        f.add(ranks[x], 1)
    return inv`,
why:`Both operations touch O(log n) nodes, so building takes O(n log n) and each update or query O(log n). Counting inversions this way is O(n log n), the same as the merge-sort method, and the same pattern answers "how many smaller numbers after me" for every index.`,
w:["Recompute sums from scratch, or compare every pair for inversions.","Store partial sums at powers-of-two boundaries and walk them with i &amp; −i.",["add: i += 1, then climb with i += i &amp; −i","prefix: descend with i −= i &amp; −i","range = prefix(r + 1) − prefix(l)","inversions: count smaller ranks already seen, then add 1"],"Mixing 0-based and 1-based indexes: index 0 has no lowest set bit, so the loop would never move."]});
}
