// Data structures and algorithms (continued): exercises and 3-level hints for the later DSA lessons.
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
hz:["<code>heapq</code> keeps the smallest item at index 0; push and pop are O(log n) and <code>heapify</code> is O(n). A min-heap capped at k items keeps the k largest seen so far. Tuples compare item by item, which gives tiebreaks for free.","In <code>k_largest</code>, whenever the heap grows past k, the smallest is popped, so what remains are the k largest. In <code>merge_k</code>, the heap holds the current front of each list; after taking the smallest, the next item of the same list (position j + 1) takes its place. For \"most urgent first\", store −urgency so the biggest urgency is the smallest key; equal keys then compare by name.","Blanks: <code>k</code>; <code>heapify</code>; <code>j + 1</code>; <code>-urgency</code>."],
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
hz:["An adjacency list stores each node's neighbours; an undirected edge appears in both lists. BFS with a queue reaches nodes in order of distance; a dict of distances doubles as the visited set. A grid is a graph whose edges go to the four neighbouring cells.","BFS must take from the front of the queue (FIFO) so nearer nodes come first, and a node is recorded the moment it is discovered. In <code>islands</code>, each new land cell starts a DFS that turns its whole island into water, so every island is counted exactly once; the starting cell must be sunk too.","Blanks: <code>b</code>; <code>popleft</code>; <code>dist</code>; <code>\"0\"</code>."],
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
hz:["Kahn's algorithm: a course's in-degree is its number of unfinished prerequisites; courses with in-degree 0 are ready; taking a course lowers its successors' in-degrees. If the output is shorter than n, a cycle blocked the rest.","The edge (a, b) is a prerequisite of b, so it's b's in-degree that grows. A course is ready only when its in-degree reaches 0, so that's the value to test after decreasing it. Courses stuck in a cycle never become ready, so the order is incomplete and must be rejected.","Use <code>deg[b] += 1</code>; push when <code>deg[v] == 0</code>; return <code>order if len(order) == n else []</code>."],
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
hz:["Dijkstra settles places in order of distance using a min-heap of (distance, place). Python's heap can't update entries, so improved distances are pushed again and old entries are skipped. Parent links let you walk a route backwards.","Pop the smallest entry; if its distance is larger than the recorded one, it's stale and must be ignored entirely. When going through u gives v a shorter distance, record the new distance, remember u as v's parent, and push v with that new distance.","Blanks: <code>heappop</code>; <code>continue</code>; <code>u</code>; <code>nd</code>."],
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
hz:["Union-find links group roots. Union by size attaches the smaller tree under the root of the bigger one, and the bigger root's size grows. A union of two items that already share a root changes nothing and reveals a cycle.","When ra == rb there was no merge, so union must say so (that's what first_cycle_edge relies on). After the swap ra is the bigger root, so rb must be attached under ra, which is also the root whose size is increased. A real merge turns two groups into one, so the counter must go down.","Return <code>False</code> when the roots match; set <code>self.parent[rb] = ra</code>; add <code>self.groups -= 1</code> before returning True."],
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
hz:["A trie stores one letter per level. Keeping a count in each node turns \"how many words start with p?\" into a walk of len(p) steps. The keys \"#\" and \"$\" are bookkeeping, not letters, so the DFS must skip them.","<code>add</code> bumps the count of every node on the word's path. <code>count_prefix</code> walks the prefix and reads the count where it stops. <code>words_with</code> walks to the prefix node and does a DFS below it, visiting children in sorted order so the words come out alphabetically; a node with the end marker is a complete word.","Blanks: <code>1</code>; <code>0</code>; <code>\"$\"</code>; <code>+</code>."],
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
hz:["Backtracking: choose, recurse, undo. A saved path must be a copy, because the same list keeps changing. A start index stops combinations repeating in another order; whether the recursion passes i or i + 1 decides whether an item can be reused. Pruning skips choices that can never become valid.","<code>subsets</code> saves the shared list itself, so every result ends up empty. <code>combo_sum</code> moves on to i + 1 after choosing cands[i], which forbids reuse. <code>parens</code> may close a bracket whenever fewer than n are closed, even if none is open, producing strings like \")(\".","Fixes: <code>out.append(path[:])</code>; <code>go(i, remain - cands[i])</code>; <code>if closed &lt; opened:</code>."],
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
hz:["A greedy scan makes the locally best choice and never revisits it. Jump games track one number, the farthest reachable index. Interval scheduling sorts by end time. Largest-coin-first is optimal for coin systems like 1, 5, 10, 25 (but not for every coin set).","In <code>farthest</code>, once i passes the reach you are stuck, so stop. In <code>pick_talks</code>, sorting by end and taking each talk that starts after the last chosen end leaves the most room for the rest; after choosing, the last end becomes this talk's end. <code>coins_used</code> needs the coins from largest to smallest.","Blanks: <code>far</code>; <code>2</code>; <code>e</code>; <code>True</code>."],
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
hz:["Sort by start, then sweep: an interval joins the last merged one when it starts at or before that one's end (touching counts here). Covered time is the sum of lengths of the merged intervals. Room counting walks sorted starts and sorted ends like two pointers.","<code>merge</code> uses &lt;, so touching intervals stay separate. <code>total_busy</code> adds raw lengths, counting overlaps twice; it should add the lengths of <code>merge(iv)</code>. <code>rooms</code> frees a room only when an end is strictly before the start, so a meeting at 5 can't reuse the room freed at 5.","Fixes: <code>s &lt;= out[-1][1]</code>; <code>for s, e in merge(iv)</code>; <code>ends[j] &lt;= s</code>."],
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
hz:["Dynamic programming: define what one table entry means, write how it's built from smaller entries, set the base case, read off the answer. Here dp[i] = ways to reach step i, dp[a] = fewest coins for amount a, and for houses two running values: best if this house is taken, best if it's skipped.","The ways to reach step i add up over the last move s: dp[i − s] each. The fewest coins for a is one coin c plus the fewest for a − c. If you rob this house, the previous one must have been skipped (skip + x); if you skip it, you keep the better of take and skip.","Blanks: <code>i - s</code>; <code>1</code>; <code>-1</code>; <code>take</code>."],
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
hz:["2-D DP: one table entry per pair of indexes (a grid cell, or prefix lengths of two strings), filled so that the entries it needs are already done. Subset sum is a knapsack with yes/no values, squashed into one array.","Cell (r, c) of the grid is reached from above or from the left; edge cells have only one option. In LCS, a match extends dp[i − 1][j − 1] by one, otherwise you drop a character from one string and keep the larger result. In subset sum, s becomes reachable if s − x was reachable before x was considered, which is why the loop runs from high to low.","Blanks: <code>r - 1</code>; <code>1</code>; <code>max</code>; <code>-1</code>."],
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
hz:["Masks: <code>1 &lt;&lt; k</code> has only bit k set. OR sets a bit, AND with the inverted mask clears it, and shifting right by k then ANDing with 1 reads it as 0 or 1. XOR cancels equal numbers: x ^ x = 0.","<code>get_bit</code> returns the masked value (4 for bit 2), not 0/1. <code>set_bit</code> uses AND, which throws away every other bit. <code>missing</code> should XOR together n and every index and every value: each number present appears twice and cancels, leaving the missing one. AND mixes them up instead.","Fixes: <code>return (x &gt;&gt; k) &amp; 1</code>; <code>return x | (1 &lt;&lt; k)</code>; <code>r ^= i ^ x</code>."],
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
hz:["<code>zip(*m)</code> walks the columns of m, giving the transpose; reversing each of those rows rotates clockwise. A spiral keeps four boundaries and shrinks one after each edge. A grid search treats cells as nodes and checks bounds before looking at a neighbour.","The spiral reads the top row left to right, the right column downwards, the bottom row right to left, and the left column upwards, so that last loop counts down. Islands: start a DFS at every land cell not yet seen, count one island per start, and mark cells as seen when you push them. Row indexes must stay in 0..R − 1.","Blanks: <code>*</code>; <code>-1</code>; <code>seen</code>; <code>R</code>."],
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
hz:["Euclid: gcd(a, b) = gcd(b, a mod b), ending when b is 0. The sieve crosses out multiples of each prime starting at p². <code>n % 10</code> is the last digit and <code>n // 10</code> removes it. Fast power squares the base and halves the exponent, multiplying the result in whenever the current lowest bit of e is 1.","Each of the four blanks is one operator or expression from those rules: the remainder in Euclid's step, the first multiple worth crossing out, the last digit, and the halving of the exponent (a right shift by one).","Blanks: <code>%</code>; <code>p * p</code>; <code>%</code>; <code>&gt;&gt;</code> (so the line reads <code>e &gt;&gt;= 1</code>)."],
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
hz:["Node i of a Fenwick tree holds the sum of the <code>i &amp; −i</code> values ending at i (1-based). Updates climb by adding that amount; prefix sums descend by subtracting it. A range sum is a difference of two prefix sums. Over ranks instead of positions, the tree counts how many values smaller than x have been seen.","<code>add</code> converts to 1-based and climbs with <code>i &amp; -i</code>; <code>prefix</code> walks down with <code>i -= i &amp; -i</code>. Positions l..r are the first r + 1 values minus the first l. Scanning from the right, the tree holds the values to the right of the current one; <code>prefix(rank)</code> counts those strictly smaller (equal values share a rank and aren't counted), then x is recorded by adding 1.","Blanks: <code>-i</code>; <code>-</code> (so the line reads <code>i -= i &amp; -i</code>); <code>l</code>; <code>1</code>."],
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

// ---------- hints for the existing problems ----------
// dsa.heap
PX("bdsa-heap-1",{hz:["<code>heapq.heapify</code> builds a min-heap in O(n); <code>heappop</code> removes the smallest.","After heapifying a copy, popping k times gives the k smallest in increasing order. Don't pop more than the heap holds.","h = copy of a; heapify(h); return [heappop(h) for _ in range(min(k, len(h)))]."]});
PX("bdsa-heap-2",{hz:["A heap holding one (value, list index, position) entry per non-empty list.","The smallest remaining value overall is always the front of some list, so the heap of fronts gives it in O(log k). After taking it, that list's next item becomes its new front.","Heapify the first entry of each list; while the heap has entries: pop (v, i, j), output v, push (lists[i][j + 1], i, j + 1) if it exists."]});
PX("bdsa-heap-3",{hz:["A simulation with a min-heap of waiting jobs keyed by (priority, arrival, name).","At each time step, first move every job that has arrived by now into the heap, then run (pop) the best one. If nothing is waiting, time still advances. Sorting the jobs by arrival lets you add them with one pointer.","Sort jobs by arrival; t = 0; while jobs remain: push arrivals with arrival ≤ t as (priority, arrival, name); if the heap isn't empty, pop and record the name; t += 1."]});
PX("hp1",{hz:["A min-heap capped at k items keeps the k largest seen so far.","Push every number; whenever the heap holds more than k, pop the smallest. At the end the root is the k-th largest.","For each x: heappush; if len &gt; k: heappop. Return heap[0]. (Quickselect gives O(n) on average.)"]});
PX("hp2",{hz:["Squared distance x² + y² (no square root needed) and a heap (or <code>heapq.nsmallest</code> with a key).","Keep the k closest: a max-heap of size k (push negated distances) evicts the farthest whenever it grows past k.","Return heapq.nsmallest(k, points, key = x² + y²), or push (−dist, x, y) and pop when the heap has more than k entries."]});
PX("hp3",{hz:["A max-heap via negated values.","Each turn takes the two heaviest stones; if they differ, the difference goes back. Repeat until at most one stone is left.","heap = negatives; heapify; while len &gt; 1: pop a and b (negate back); if a != b push −(a − b). Return −heap[0] or 0."]});
PX("hp4",{hz:["A min-heap capped at k items: its root is the k-th largest.","Each new value is pushed; if the heap grows past k, the smallest is popped, so the heap always holds the k largest values seen.","__init__: store k and add each starting number. add(val): heappush; if len &gt; k, heappop; return heap[0]."]});
PX("hp5",{hz:["A heap of (value, list index, position) for the front of each list.","The next smallest overall is the smallest front; after taking it, push the next item from the same list. The index in the tuple also breaks ties between equal values.","Heapify the first item of each non-empty list; repeatedly pop (v, i, j), append v, push the next item of list i if any."]});
PX("hp6",{hz:["Two heaps: a max-heap (negated) for the lower half and a min-heap for the upper half.","Keep every value in low ≤ every value in high, and the sizes equal or low one bigger. Then the median is low's top, or the average of both tops.","add_num: push into low, move low's largest into high, and if high is now bigger move its smallest back to low. find_median: −low[0] if sizes differ, else (−low[0] + high[0]) / 2."]});
PX("hp8",{hz:["Counting task frequencies; the most frequent task decides the frame.","The most frequent task (count top) needs top − 1 gaps of length n between its runs, giving (top − 1) × (n + 1) slots plus one slot for each task tied at the top count. If there are more tasks than that, no idling is needed.","top = max count; tied = tasks with that count; return max(len(tasks), (top − 1) * (n + 1) + tied)."]});
PX("hp9",{hz:["A max-heap of (−count, char) and holding back the character just used.","Always place the most frequent remaining character that isn't the one just placed. Keep it out of the heap for one step, then push it back. If the heap runs dry while a character is held back, it's impossible.","heap of (−count, ch); loop: pop the top, append it, push back the held one, hold this one if it has copies left. If the output is shorter than s, return \"\"."]});
PX("hp10",{hz:["A heap over the rows: each row is sorted, so it works like merging k sorted lists.","Start with the first element of every row. Popping k − 1 times, each time pushing the next element of the same row, leaves the k-th smallest on top.","heap = (row[0], r, 0) for each row; heapify; repeat k − 1 times: pop (v, r, c), push (m[r][c + 1], r, c + 1) if it exists. Return heap[0][0]."]});
PX("hp11",{hz:["A greedy choice with a min-heap (like Huffman coding).","Every join adds the lengths of both sticks, and sticks joined early are paid for again in every later join. So always join the two shortest sticks.","heapify; while more than one stick: pop the two smallest, add their sum to the cost, push the sum. Return the cost."]});
PX("hp12",{hz:["Counting characters and ordering by count (Counter.most_common, or bucket sort by frequency).","Each character should appear as one block of all its copies, blocks ordered by decreasing count.","Return \"\".join(ch * n for ch, n in Counter(s).most_common())."]});
// dsa.graph
PX("lx29",{hz:["Tarjan's bridge-finding: DFS discovery times and low-link values (the earliest discovery time reachable from a subtree using one back edge).","An edge (u, v) to a DFS child v is a bridge if v's subtree has no back edge reaching u or above it, which means low[v] &gt; disc[u]. Skip only the exact edge you came through (track the edge id), so parallel edges count.","Build adjacency with edge ids; dfs(u, via): set disc and low; for each (v, eid) except via: if unvisited, dfs(v), low[u] = min(low[u], low[v]), and record (u, v) if low[v] &gt; disc[u]; else low[u] = min(low[u], disc[v]). Sort the sorted pairs."]});
PX("bdsa-graph-1",{hz:["An adjacency list as a dict of node → neighbours; <code>setdefault</code> creates missing lists.","An undirected road is a neighbour relation in both directions, so each edge is added twice.","For each (a, b): append b to a's list and a to b's list; return the dict with each list sorted."]});
PX("bdsa-graph-2",{hz:["DFS with an explicit stack and a visited set.","Start from start; each popped place adds its unvisited neighbours (marking them as they are pushed). Everything ever marked is reachable.","adj = build_adj(edges); seen = {start}, stack = [start]; pop, push unseen neighbours; return sorted(seen)."]});
PX("bdsa-graph-3",{hz:["Counting connected components: one search per unvisited node.","Every search from an unvisited node marks exactly one whole component, so the number of searches started is the answer. Isolated nodes count as their own group.","Build adjacency for 0..n − 1; seen = set(); for each node not seen: count += 1 and DFS/BFS from it marking nodes. Return count."]});
PX("g2",{hz:["DFS or BFS on a grid starting at (sr, sc), changing cells of the original colour.","Only cells connected to the start that have the start's original colour change. If the new colour equals the old one, return at once or the search never ends.","old = image[sr][sc]; if old == color return; stack = [(sr, sc)]; pop a cell; if it's inside and has colour old, recolour it and push its 4 neighbours."]});
PX("g8",{hz:["Adjacency lists plus a search from every unvisited node.","Each new search discovers one complete component; isolated nodes are components too.","Build the graph; for start in range(n): if unseen, count += 1 and run a stack-based DFS marking everything reachable."]});
PX("g9",{hz:["BFS (or DFS, or union-find) from the source.","If the destination is ever reached while exploring from the source, a path exists; if the search runs out, it doesn't.","Build adjacency; BFS from source with a seen set; return True when destination is popped; return False after the queue empties."]});
// dsa.topo
PX("lx3",{hz:["A dict from task to its position in the proposed order.","The order is valid when, for every rule (a, b), a's position is before b's.","pos = {task: index}; return all(pos[a] &lt; pos[b] for each (a, b))."]});
PX("lx30",{hz:["Memoised DFS on a DAG: moves only go to strictly larger values, so no path can loop.","The longest uphill path starting at a cell is 1 plus the longest path from its best larger neighbour. Each cell's answer is computed once and reused (<code>functools.cache</code>).","best(r, c) = 1 + max(best of neighbours with larger values), or 1 if none; return the max of best over all cells. O(R × C)."]});
PX("bdsa-topo-1",{hz:["In-degree: the number of edges coming into a node.","Each edge (a, b) gives b one more prerequisite.","deg = [0] * n; for each (a, b): deg[b] += 1. Return deg."]});
PX("bdsa-topo-2",{hz:["Kahn's algorithm with a min-heap of ready courses.","Courses with in-degree 0 are ready; taking the smallest ready course and lowering its successors' in-degrees can make new ones ready. If not every course is taken, there's a cycle.","deg from part 1; successor lists; heap of in-degree-0 courses; pop, append, decrement successors and push those reaching 0. Return the order if it has n courses, else []."]});
PX("bdsa-topo-3",{hz:["Kahn's algorithm in levels (rounds).","All courses that are ready together can be taken in the same semester, so the number of rounds is the answer. A cycle leaves courses never taken.","level = in-degree-0 courses; while level: semesters += 1, taken += len(level); build the next level from successors reaching 0. Return semesters if taken == n, else −1."]});
PX("g5",{hz:["Topological sort (Kahn's algorithm) as a cycle check.","[a, b] means b → a. All courses can be finished exactly when Kahn's algorithm manages to take every course.","Build the graph and in-degrees; queue the 0s; pop, count, decrement neighbours, enqueue new 0s. Return taken == n."]});
PX("g6",{hz:["Kahn's algorithm, recording the order.","Same as the can-finish check, but keep the courses in the order they're taken; if fewer than n come out, there's a cycle.","Build graph and in-degrees from [course, pre] as pre → course; BFS from in-degree 0, appending each popped course. Return order if len(order) == n else []."]});
// dsa.dijkstra
PX("lx4",{hz:["BFS gives shortest paths when every edge costs the same.","The first time BFS discovers a node is along a path with the fewest edges, so its distance is the parent's distance + 1 and never changes.","dist = {src: 0}; queue = [src]; pop u; for each neighbour v not in dist: dist[v] = dist[u] + 1, enqueue v. Return dist."]});
PX("bdsa-dijkstra-1",{hz:["A weighted adjacency list: a dict of place → list of (neighbour, minutes).","One-way roads go only from a to b, so each edge is added once, in input order.","adj = {}; for (a, b, w): adj.setdefault(a, []).append((b, w)). Return adj."]});
PX("bdsa-dijkstra-2",{hz:["Dijkstra with <code>heapq</code>: a min-heap of (distance, place) and lazy deletion.","Popping the smallest distance settles a place. Relax each outgoing road: if d + w beats the best known distance, record it and push it. Skip popped entries that are bigger than the recorded distance.","dist = {src: 0}; pq = [(0, src)]; pop (d, u); skip if d &gt; dist[u]; for (v, w): if d + w &lt; dist.get(v, inf), set and push. Return dist."]});
PX("bdsa-dijkstra-3",{hz:["Dijkstra plus parent links.","Whenever a place's distance improves, the place you came from becomes its parent. Following parents from dst back to src gives the route in reverse.","Run Dijkstra recording parent[v] = u on every improvement; if dst wasn't reached return []; walk parents from dst to None, then reverse."]});
PX("g11",{hz:["Dijkstra from k; the answer is the largest shortest distance.","Every node gets the signal at its shortest-path time, so the whole network is done when the farthest node gets it. If some node is unreachable, the answer is −1.","Heap from (0, k); pop (d, node); skip nodes already settled; settle dist[node] = d and push unsettled neighbours with d + w. Return max(dist) if all n nodes are settled, else −1."]});
PX("g7",{hz:["BFS on a grid with 8 directions; every step costs 1.","BFS from the top-left reaches each cell first along a shortest path, counting cells. Blocked start or end means no path. Mark cells visited when you enqueue them.","If either corner is 1 return −1; queue (0, 0, 1); mark visited; pop (r, c, d); return d at the bottom-right; push each in-bounds clear unvisited neighbour of the 8 with d + 1. Return −1."]});
PX("g10",{hz:["BFS over words: each word is a node, and an edge joins words differing in one letter.","BFS finds the fewest transformations. Generate neighbours by changing each position to each letter and keeping those in the word set; remove or mark words once visited.","If end isn't in the set return 0; queue (begin, 1); pop (word, steps); return steps at end; for each position and letter, a new word in the set and unseen is marked and pushed with steps + 1. Return 0."]});
// dsa.unionfind
PX("lx5",{hz:["Union-find with a parent list and a find that follows parents to the root.","Start with n groups. Each pair whose roots differ merges two groups into one; a pair already in the same group changes nothing.","parent = list(range(n)); groups = n; for (a, b): ra, rb = find(a), find(b); if different, parent[ra] = rb and groups −= 1. Return groups."]});
PX("lx31",{hz:["Union-find on cells, keyed by (r, c), with a running island count.","A new land cell is a new island (count + 1). Each neighbouring land cell in a different set merges two islands (count − 1). Adding a cell that is already land changes nothing.","For each (r, c): if new, add it as its own parent and count += 1; for each of 4 neighbours already land, if their roots differ, union and count −= 1. Record count after each addition."]});
PX("bdsa-unionfind-1",{hz:["Union-find with path halving, then grouping items by root.","After all unions, two people are in the same group exactly when they have the same root. Collect people by root.","parent = list(range(n)); union each pair by roots; buckets = {}; for each p, append p to buckets[find(p)]; return the sorted list of groups."]});
PX("bdsa-unionfind-2",{hz:["Union-find as a cycle detector.","Adding edges in order, an edge whose ends already share a root connects two people who are already connected, so it's the redundant one.","For each (a, b): ra, rb = find(a), find(b); if ra == rb return (a, b); else parent[ra] = rb. Return None."]});
PX("bdsa-unionfind-3",{hz:["Sort the log by time, then union-find with a group counter.","Process friendships in time order; each union that merges two groups lowers the count. The moment the count reaches 1, everyone is connected.","Sort logs; groups = n; for (t, a, b): if the roots differ, union and groups −= 1; if groups == 1 return t. Return −1."]});
PX("ad3",{hz:["Union-find over an adjacency matrix.","Every 1 at (i, j) means cities i and j are in the same province; unions that merge two groups reduce the count.","parent = list(range(n)); groups = n; for i &lt; j with is_connected[i][j]: union roots, decrement groups when they differ. Return groups."]});
PX("ad4",{hz:["Union-find as a cycle detector, edges in input order.","A tree with one extra edge has exactly one cycle. The edge whose two ends already share a root is the one that closes it; processing in order finds the last edge of the cycle in the input.","parent over 1..n; for [a, b]: ra, rb = find(a), find(b); if equal return [a, b]; else parent[ra] = rb."]});
// dsa.trie
PX("lx6",{hz:["A trie where every node stores a count of the words passing through it.","Insert each word, adding 1 to the root and to each node on its path. Then the answer is the count at the node where the prefix ends, or 0 if the walk falls off the trie.","For each word: root count += 1; for each letter: node = setdefault(letter, new node with count 0); node count += 1. Walk the prefix; return the count there, or 0 if a letter is missing."]});
PX("bdsa-trie-1",{hz:["Nested dicts, one level per letter, with <code>node.setdefault(ch, {})</code> to create children, and an end marker \"$\".","Building follows each word's letters, creating nodes as needed, and marks the last node. Looking up follows the same path; the word exists only if the walk succeeds <i>and</i> the final node has the marker.","build_trie: for each word walk/create the nodes, then node[\"$\"] = True. has_word: walk the letters, return False if one is missing; finally return whether \"$\" is in the node."]});
PX("bdsa-trie-2",{hz:["Walking to the prefix node, then a DFS below it that visits children in sorted order.","Every word under the prefix node starts with the prefix. Visiting children alphabetically (skipping the \"$\" key) produces the words in alphabetical order, and a word ending at a node comes before longer words through it. Stop once you have 3.","Build the trie; walk the prefix (return [] if it falls off). DFS(node, word): if 3 found, stop; if \"$\" in node, add word; for each letter in sorted children: DFS(child, word + letter)."]});
PX("bdsa-trie-3",{hz:["A trie of the roots, and walking each sentence word through it until the first end marker.","The shortest root that is a prefix of a word is the first \"$\" you meet while walking that word's letters. If the walk falls off the trie before any marker, the word stays as it is.","Build the trie of roots. For each word: walk its letters; if a letter is missing, stop and keep the word; if the node now has \"$\", use word[:i + 1] and stop. Join the results with spaces."]});
PX("ad1",{hz:["A trie of nested dicts with an end marker, and one helper that walks a string.","search and starts_with differ only at the end: both walk the letters; search also requires the end marker, starts_with only that the walk didn't fall off.","insert: walk with setdefault and set \"$\" at the end. _walk(s): follow the letters, returning None if one is missing. search: node is not None and \"$\" in node. starts_with: node is not None."]});
PX("ad2",{hz:["Sorting the products, and <code>bisect.bisect_left</code> to find where a prefix would go.","In a sorted list, all words starting with a prefix sit together, beginning at the position where the prefix itself would be inserted. So the first 3 candidates are the next 3 words, as long as they really start with the prefix. (A trie with a sorted DFS works too.)","Sort products. For each typed letter extend the prefix; i = bisect_left(products, prefix); add [p for p in products[i:i + 3] if p.startswith(prefix)]."]});
PX("bt7",{hz:["DFS with backtracking on a grid: mark a cell as used while it's on the path, then unmark it.","From each cell that matches the first letter, try to match the next letter in the four neighbours. A cell can't be reused within one path, so mark it before recursing and restore it afterwards. Fail fast when out of bounds or the letter doesn't match.","dfs(r, c, i): if i == len(word) return True; if out of bounds or board[r][c] != word[i] return False; save the cell, set it to \"#\", try the 4 neighbours with i + 1, restore the cell, return the result. Return True if dfs succeeds from any cell."]});
PX("ad5",{hz:["A trie, plus a recursive search that branches on \".\".","Normal letters follow one child. A \".\" can be any letter, so the search must try every child at that position (skipping the end-marker key). A match needs the end marker after the last character.","add_word: standard insert with \"$\". search: go(node, i): if i == len(word) return \"$\" in node; if word[i] == \".\": return any(go(child, i + 1) for each letter child); else go into that child if it exists, otherwise False."]});
PX("ad6",{hz:["A Fenwick tree (binary indexed tree): an array where index i covers a block of size i &amp; −i.","update(i, val) adds the difference (val − old) along i, i + (i &amp; −i), …; a prefix sum adds tree values along i, i − (i &amp; −i), … Both take O(log n). sum_range(l, r) is prefix(r) − prefix(l − 1). Keep the current values so you know the difference.","Use 1-based indexes in the tree. _add(i, delta): i += 1; while i ≤ n: tree[i] += delta; i += i &amp; −i. _prefix(i): sum while i &gt; 0 stepping i −= i &amp; −i. update stores the new value and adds the difference; sum_range = prefix up to r minus prefix up to l − 1."]});
PX("ad7",{hz:["A trie of the words, and one DFS from every cell that walks the trie and the board together.","Instead of searching for each word separately, follow the trie while moving across the board: if the current letter isn't a child of the current trie node, stop. Storing the whole word at its end node lets you record it when you reach that node (then remove the marker to avoid duplicates).","Build the trie with node[\"$\"] = word. dfs(r, c, node): letter = board[r][c]; child = node.get(letter); stop if none; if \"$\" in child: record and delete it; mark the cell, recurse into the 4 neighbours with child, unmark. Start from every cell; return the found words sorted."]});
PX("ad8",{hz:["Union-find over the 26 letters.","Equalities are transitive, so first union every \"a==b\" pair. Then every \"a!=b\" is fine only if a and b ended up in different groups.","Pass 1: for each equation with \"==\", union(e[0], e[3]). Pass 2: return False if any \"!=\" equation has find(e[0]) == find(e[3]); otherwise True."]});
PX("ad9",{hz:["A Fenwick tree over value ranks, scanning from the right.","Scanning right to left, the tree holds the values already seen (those to the right of the current index). \"How many are smaller than v?\" is a prefix sum up to rank(v) − 1. Ranks compress the values into 1..m so the tree stays small.","ranks = {v: position in sorted(set(nums)) + 1}. For v in reversed(nums): append query(rank(v) − 1), then add 1 at rank(v). Reverse the collected answers."]});

// dsa.back
PX("bdsa-back-1",{hz:["Backtracking with a path list and a set of used items.","At each position choose any item not yet used, recurse to fill the rest, then undo both the path and the used mark. When the path has every item, save a copy.","go(): if len(path) == len(a): save path[:] and return; for x in a: if x not used: mark it, append it, go(), pop it, unmark it. Return the results sorted."]});
PX("bdsa-back-2",{hz:["Backtracking with a start number so each combination is built in increasing order.","Choosing x and continuing from x + 1 means every combination appears exactly once, already sorted, and the results come out in lexicographic order. Stop when the path has k numbers.","go(start, path): if len(path) == k: save it and return; for x in range(start, n + 1): go(x + 1, path + [x]). Call go(1, [])."]});
PX("bdsa-back-3",{hz:["One queen per row, and three sets: used columns, used r − c diagonals and used r + c diagonals.","Two queens attack along a diagonal exactly when they share r − c (one direction) or r + c (the other). Checking three sets is O(1), so each placement is cheap and the search prunes as soon as a row has no safe column.","go(r): if r == n return 1; total = 0; for c in range(n): skip if c, r − c or r + c is used; add all three, total += go(r + 1), remove all three. Return go(0)."]});
PX("bt2",{hz:["Backtracking where each item is either taken or skipped.","At index i, first take nums[i] and recurse, then undo and recurse without it. When i reaches the end, the path is one subset. That's 2ⁿ subsets.","backtrack(i): if i == len(nums): save path[:] and return; append nums[i]; backtrack(i + 1); pop; backtrack(i + 1). Call backtrack(0)."]});
PX("bt3",{hz:["Backtracking that picks any unused number for the next position.","A set of used numbers lets you skip numbers already in the path. After the recursive call, undo the choice so the next number can be tried in this position. There are n! results.","backtrack(): if the path is full: save path[:]; for x in nums: skip if used; mark, append, recurse, then unmark and pop."]});
PX("bt4",{hz:["Backtracking with a start index and the remaining target.","Passing the same index i to the recursive call lets a candidate be used again, while never looking at earlier candidates avoids the same combination in a different order. Stop a branch when the candidate is bigger than what remains.","backtrack(start, remaining): if remaining == 0: save path[:]; for i from start: c = candidates[i]; if c ≤ remaining: append c, backtrack(i, remaining − c), pop."]});
PX("bt5",{hz:["A digit-to-letters map and backtracking over the digits.","Each digit contributes one of its letters. Recurse digit by digit, adding one letter at a time; when every digit has a letter, the string is a result. An empty input gives an empty list.","If no digits, return []. backtrack(i, path): if i == len(digits): save path; else for each letter of keys[digits[i]]: backtrack(i + 1, path + letter)."]});
PX("bt6",{hz:["Backtracking that only adds a bracket when it can still lead to a valid string.","You may open while fewer than n are open, and close only while there are more opens than closes. With those two rules every completed string of length 2n is valid, and \"(\" before \")\" gives the order expected.","backtrack(path, open, close): if len(path) == 2n: save; if open &lt; n: add \"(\"; if close &lt; open: add \")\"."]});
PX("bt8",{hz:["Recursion on nested lists, with <code>isinstance(x, list)</code> to tell a list from a value.","A plain value goes straight into the output. A list is flattened by the same function, and its result is added to the output in place.","out = []; for x in items: if x is a list: out.extend(flatten(x)) else: out.append(x). Return out."]});
PX("bt9",{hz:["Sorting, then backtracking that skips repeated values at the same level.","Each call saves the current path as a subset, then tries each next item from start. If nums[i] equals nums[i − 1] and i &gt; start, choosing it here would build a subset that was already built with the previous copy, so skip it.","Sort nums. go(start): save path[:]; for i in range(start, n): if i &gt; start and nums[i] == nums[i − 1]: continue; append, go(i + 1), pop."]});
PX("bt10",{hz:["Sorting, a start index, i + 1 (each number used once) and skipping duplicates at the same level.","Like combination sum, but each candidate can be used only once, so recurse with i + 1. Equal values next to each other would create the same combination twice; skip a value equal to the previous one at the same level. Because the list is sorted, stop the loop once a candidate is bigger than what remains.","Sort. go(start, remain): if remain == 0: save path[:]; for i from start: skip duplicates (i &gt; start and same as previous); break if candidates[i] &gt; remain; append, go(i + 1, remain − candidates[i]), pop."]});
PX("bt11",{hz:["Backtracking over cut positions, and a palindrome check with <code>piece == piece[::-1]</code>.","From position start, try every end: if s[start:end] is a palindrome, keep it as the next piece and partition the rest from end. Reaching the end of the string means the path is a full partition.","go(start): if start == len(s): save path[:]; for end in range(start + 1, len(s) + 1): piece = s[start:end]; if it's a palindrome: append, go(end), pop."]});
PX("bt12",{hz:["Placing one queen per row with three sets: columns, r − c diagonals, r + c diagonals.","All squares on one diagonal share r − c; all squares on the other diagonal share r + c. Checking the three sets tells you in O(1) whether a square is attacked, and the search stops in any row with no safe square.","go(r): if r == n: return 1; count = 0; for each column c not attacked: add c, r − c, r + c; count += go(r + 1); remove them. Return go(0)."]});
PX("bt13",{hz:["A Counter of the remaining values, and backtracking over the distinct values.","Looping over distinct values (not positions) means two equal numbers can't produce the same permutation twice. Take one copy of a value whose count is above 0, recurse, then put it back.","left = Counter(nums). go(): if the path is full: save path[:]; for v in list(left): if left[v] == 0: continue; left[v] −= 1; append; go(); pop; left[v] += 1."]});

// dsa.greedy
PX("bdsa-greedy-1",{hz:["Sorting the meetings by end time, and remembering when the last chosen one ends.","The meeting that ends first leaves the most room for the others, so it's always safe to take it. Then skip every meeting that starts before it ends, and repeat. A meeting may start exactly when the previous one ends.","count = 0, last = −infinity. For (s, e) sorted by e: if s ≥ last: count += 1, last = e. Return count."]});
PX("bdsa-greedy-2",{hz:["Sorting the start times and the end times separately, then walking them like two pointers.","At each start, every meeting whose end is ≤ that start has freed its room. The number of rooms in use goes up by one at each start; the answer is the highest it ever gets.","starts, ends = sorted lists; rooms = best = j = 0. For each s: while ends[j] ≤ s: rooms −= 1, j += 1; rooms += 1; best = max(best, rooms). Return best."]});
PX("bdsa-greedy-3",{hz:["A BFS-like idea on an array: each jump covers a range of indexes, and you track the farthest reach of the next jump.","Within the range covered by the current number of jumps, keep the farthest index any of them can reach. When you reach the end of the current range, you must jump again, and the new range ends at that farthest index.","jumps = end = far = 0. For i in range(len(a) − 1): far = max(far, i + a[i]); if i == end: jumps += 1, end = far. Return jumps."]});
PX("gr1",{hz:["One running value: the farthest index reachable so far.","Walk from left to right. If the current index is beyond the farthest reach, you can never get here, so the answer is False. Otherwise update the reach with i + nums[i].","furthest = 0. For i, x: if i &gt; furthest: return False; furthest = max(furthest, i + x). Return True."]});
PX("gr2",{hz:["A single pass that plants wherever the spot and both neighbours are empty.","Planting as early as possible never hurts: a flower at the first free spot blocks at most the next spot, which any other choice would block too. Treat positions beyond the ends as empty.","For each i: left empty (or i == 0) and right empty (or last) and bed[i] == 0: plant (bed[i] = 1), n −= 1. Return n ≤ 0."]});
PX("gr3",{hz:["Sorting both lists and matching with two pointers.","Give each cookie to the least greedy child it can satisfy: try cookies from smallest to largest, and the current child is the least greedy one not yet happy. A cookie that's too small for this child is too small for everyone after.","Sort greed and sizes; child = 0. For each size s: if child &lt; len(greed) and s ≥ greed[child]: child += 1. Return child."]});
PX("gr4",{hz:["Two facts: if total gas &lt; total cost, no start works; and a running tank that drops below 0 rules out every start up to here.","If you start at s and run dry at i, then starting anywhere between s and i is no better (you'd arrive at each with less or equal fuel). So the next candidate start is i + 1, with an empty tank. If the totals allow a loop, the last candidate works.","If sum(gas) &lt; sum(cost): return −1. start = tank = 0; for i: tank += gas[i] − cost[i]; if tank &lt; 0: start = i + 1, tank = 0. Return start."]});
PX("gr5",{hz:["Adding up every price rise between consecutive days.","With unlimited transactions, any rise from one day to the next can be collected, and a long rise equals the sum of its daily rises. Falls are simply skipped.","Return the sum of max(0, prices[i] − prices[i − 1]) for i from 1."]});
PX("gr6",{hz:["Counting the 5 and 10 bills you hold.","A 10 needs one 5 as change. A 20 needs 15: give a 10 and a 5 if you can (keeping 5s, which are more useful), otherwise three 5s. If neither works, return False.","fives = tens = 0. For each bill: 5 → fives += 1; 10 → need a five, then fives −= 1, tens += 1; 20 → prefer ten + five, else three fives, else return False. Return True."]});
PX("gr7",{hz:["Jumps counted level by level: the end of the current jump's range and the farthest reach seen.","All indexes up to end can be reached with the current number of jumps. While scanning them, track the farthest index the next jump could reach. When i reaches end, a jump is needed, and the new end is that farthest reach.","jumps = end = furthest = 0. For i in range(len(nums) − 1): furthest = max(furthest, i + nums[i]); if i == end: jumps += 1; end = furthest. Return jumps."]});
PX("gr8",{hz:["The last index of each letter, and a running end for the current part.","A part that contains a letter must extend at least to that letter's last occurrence. While scanning, push the part's end to the last occurrence of every letter seen; when i reaches the end, the part can close.","last = {ch: i}. start = end = 0. For i, ch: end = max(end, last[ch]); if i == end: append end − start + 1; start = i + 1."]});
PX("gr9",{hz:["Sorting balloons by end, and shooting each arrow at the end of a balloon.","The balloon that ends first must be hit somewhere in its span; shooting at its end also hits every balloon that starts by then. Then move to the next balloon that starts after that shot.","Sort by end; arrows = 0; shot = None. For (s, e): if shot is None or s &gt; shot: arrows += 1, shot = e. Return arrows."]});
PX("gr10",{hz:["Sorting and two pointers: the lightest and the heaviest person left.","The heaviest person needs a boat anyway. If the lightest can share it, pairing them is never worse; otherwise the heaviest goes alone.","Sort. i, j = 0, n − 1; boats = 0. While i ≤ j: if people[i] + people[j] ≤ limit: i += 1; j −= 1; boats += 1. Return boats."]});
PX("gr11",{hz:["A range of possible open-bracket counts: the lowest (lo) and highest (hi) it could be.","\"(\" raises both, \")\" lowers both, and \"*\" could do either, so it lowers lo and raises hi. If hi drops below 0, even the most generous choice has too many \")\". lo can't go below 0 (you'd just pick a different meaning for some \"*\"). At the end the string can be valid if lo is 0.","lo = hi = 0. For each ch: update lo and hi as above; if hi &lt; 0: return False; lo = max(lo, 0). Return lo == 0."]});
PX("gr12",{hz:["Two passes over the ratings: one for left neighbours, one for right neighbours.","Left to right, a child rated higher than the left neighbour needs one more candy than that neighbour. Right to left, a child rated higher than the right neighbour needs one more than that neighbour, but must keep what the first pass gave (take the max). Together both rules hold with the fewest candies.","c = [1] * n. For i from 1: if r[i] &gt; r[i − 1]: c[i] = c[i − 1] + 1. For i from n − 2 down to 0: if r[i] &gt; r[i + 1]: c[i] = max(c[i], c[i + 1] + 1). Return sum(c)."]});

// dsa.intervals
PX("lx32",{hz:["Putting every employee's busy intervals into one list, sorting by start, and sweeping with the latest end seen.","Everyone is free only where no one is busy. After sorting all intervals together, a gap exists whenever the next interval starts after the latest end so far. Gaps before the first or after the last interval don't count.","allv = sorted intervals of all employees; end = None. For (s, e): if end is not None and s &gt; end: add (end, s); end = e if end is None else max(end, e). Return the gaps."]});
PX("bdsa-intervals-1",{hz:["Sorting by start and comparing each interval with the last merged one.","After sorting, an interval overlaps or touches the last merged interval when its start is ≤ that interval's end. Then the merged end becomes the larger of the two ends; otherwise the interval starts a new group.","out = []. For (s, e) in sorted(iv): if out and s ≤ out[−1][1]: out[−1] = (out[−1][0], max(out[−1][1], e)); else append (s, e). Return out."]});
PX("bdsa-intervals-2",{hz:["Reusing merge from part 1.","Adding the new interval to the list and merging gives the right answer, because merge sorts and combines everything. (A one-pass O(n) version copies the intervals before it, merges those that overlap it, and copies the rest.)","Return merge(list(iv) + [new])."]});
PX("bdsa-intervals-3",{hz:["Merging the busy intervals first, then walking a cursor through the day.","Once merged and sorted, the free time is the gap between the cursor and the next busy start, clipped to the day. After each busy interval the cursor moves to its end. Busy intervals that stick out of the day must not create gaps outside it.","cur = day_start. For (s, e) in merge(iv): if s &gt; cur and cur &lt; day_end: add (cur, min(s, day_end)); cur = max(cur, e). If cur &lt; day_end: add (cur, day_end)."]});
PX("in1",{hz:["Sorting by start and extending the last merged interval.","After sorting, overlapping intervals are next to each other. If the next interval starts at or before the last merged end, extend that end with max (it may lie completely inside); otherwise start a new merged interval.","Sort by start; merged = []. For [s, e]: if merged and s ≤ merged[−1][1]: merged[−1][1] = max(merged[−1][1], e) else append [s, e]."]});
PX("in2",{hz:["A single pass over the already sorted list, in three phases: before, overlapping, after.","Intervals that end before the new one starts are copied unchanged. Intervals that start at or before the new one's end overlap it, so they grow it: smallest start, largest end. Whatever is left comes after.","i = 0; copy while intervals[i][1] &lt; start. While intervals[i][0] ≤ end: start = min(start, …), end = max(end, …), i += 1. Append [start, end], then the rest."]});
PX("in3",{hz:["Sorting by start and checking neighbours.","Once sorted, if any meeting starts before the previous one ends, the person can't attend both. Meetings that only touch (end == next start) are fine.","Sort; for i from 1: if intervals[i][0] &lt; intervals[i − 1][1]: return False. Return True."]});
PX("in4",{hz:["Sorting by start and a min-heap of end times (one per room in use).","For each meeting in start order, the room that frees up first is the heap's top. If it ends by this meeting's start, reuse it (pop); either way push this meeting's end. The heap's size is the number of rooms ever needed at once.","Sort; ends = []. For (s, e): if ends and ends[0] ≤ s: heappop(ends); heappush(ends, e). Return len(ends)."]});
PX("in5",{hz:["The earliest-end greedy: keep as many intervals as possible, then removed = the rest.","Sorted by end, keeping the interval that ends first leaves the most room. Every interval that starts before the last kept end has to go.","Sort by end; kept_end = −infinity; removed = 0. For (s, e): if s ≥ kept_end: kept_end = e else removed += 1. Return removed."]});

// dsa.dp
PX("lx33",{hz:["dp[i] = length of the longest valid substring that ends exactly at index i.","Only a \")\" can end a valid substring. If the character before it is \"(\", they pair up and extend whatever ended two back. If it's \")\", jump back over the valid block ending at i − 1 to j = i − dp[i − 1] − 1; if s[j] is \"(\", it pairs with i and you also add the block ending just before j.","For i from 1: skip if s[i] is \"(\". If s[i − 1] == \"(\": dp[i] = dp[i − 2] + 2. Else j = i − dp[i − 1] − 1; if j ≥ 0 and s[j] == \"(\": dp[i] = dp[i − 1] + 2 + dp[j − 1] (if j ≥ 1). Return max(dp, default 0)."]});
PX("bdsa-dp-1",{hz:["The recurrence ways(n) = ways(n − 1) + ways(n − 2), with two variables.","The last move was 1 step (from n − 1) or 2 steps (from n − 2), so the counts add up, exactly like Fibonacci. ways(0) = 1 (stand still) and ways(1) = 1. Only the last two values are ever needed.","a, b = 1, 1 (ways(0), ways(1)). Repeat n times: a, b = b, a + b. Return a."]});
PX("bdsa-dp-2",{hz:["best(i) = the cheapest cost to stand on step i, using only the previous two values.","You can reach step i from i − 1 or i − 2, and standing on step i means paying cost[i] to leave it. The top is just past the last step, reached from either of the last two steps, so the answer is the smaller of the last two values.","a = b = 0. For each c in cost: a, b = b, c + min(a, b). Return min(a, b)."]});
PX("bdsa-dp-3",{hz:["Two running values: the best total if this house is taken, and if it's skipped.","Taking house i means the previous house was skipped: take = skip + x. Skipping it means the previous one could be either: skip = max(take, skip). Update both at the same time.","take = skip = 0. For x in a: take, skip = skip + x, max(take, skip). Return max(take, skip)."]});
PX("dp1",{hz:["The Fibonacci recurrence ways(n) = ways(n − 1) + ways(n − 2).","The last move was 1 or 2 steps, so the ways to reach n are the ways to reach n − 1 plus the ways to reach n − 2. Two variables are enough.","a, b = 1, 1 (steps 0 and 1). Repeat n − 1 times: a, b = b, a + b. Return b."]});
PX("dp2",{hz:["best(i) = max(best(i − 1), best(i − 2) + nums[i]), kept in two variables.","At each house you either skip it (keep the best up to the previous house) or rob it (add it to the best up to two houses back). Only the last two bests matter.","prev2 = prev1 = 0. For x: prev2, prev1 = prev1, max(prev1, prev2 + x). Return prev1."]});
PX("dp3",{hz:["dp[a] = fewest coins for amount a, built from dp[a − c] for each coin c.","To make amount a, the last coin is some c ≤ a, leaving a − c, which is already solved. Take the best over all coins. dp[0] = 0; amounts that can't be made stay at infinity.","dp = [0] + [inf] * amount. For a from 1: for c in coins: if c ≤ a: dp[a] = min(dp[a], dp[a − c] + 1). Return dp[amount], or −1 if it's still infinity."]});
PX("dp4",{hz:["The cheapest total to stand on each step, from the previous two.","Standing on step i costs cost[i] plus the cheaper way to arrive from i − 1 or i − 2. You may start on step 0 or 1, and the top is reached from either of the last two steps.","a, b = cost[0], cost[1]. For c in cost[2:]: a, b = b, c + min(a, b). Return min(a, b)."]});
PX("dp6",{hz:["dp[i] = length of the longest increasing subsequence that ends at index i.","An increasing subsequence ending at i continues one ending at some earlier j with nums[j] &lt; nums[i], so dp[i] = 1 + the best such dp[j]. The answer is the largest dp[i]. That's O(n²); patience sorting with bisect gives O(n log n).","dp = [1] * n. For i: for j &lt; i: if nums[j] &lt; nums[i]: dp[i] = max(dp[i], dp[j] + 1). Return max(dp, default=0)."]});
PX("dp7",{hz:["dp[i] = True if the first i characters can be split into words; a set of the words.","The prefix s[:i] splits correctly if some shorter prefix s[:j] does and s[j:i] is a word. dp[0] is True (the empty prefix).","words = set(word_dict); dp = [True] + [False] * n. For i from 1 to n: for j &lt; i: if dp[j] and s[j:i] in words: dp[i] = True; break. Return dp[n]."]});
PX("dp11",{hz:["The number of ways to decode each prefix, from the previous two counts.","The last letter is either one digit (valid if it isn't \"0\") or two digits (valid if they form 10–26). So ways(i) = ways(i − 1) if the single digit works, plus ways(i − 2) if the pair works. A leading \"0\" means 0 ways.","prev2 = 1; prev1 = 1 if s starts with a non-zero digit, else 0. For i from 1: cur = 0; if s[i] != \"0\": cur += prev1; if 10 ≤ int(s[i − 1:i + 1]) ≤ 26: cur += prev2; shift. Return prev1."]});
PX("dp12",{hz:["Tracking both the largest and the smallest product of a run ending here.","A negative number turns the smallest (most negative) product into the largest. So at each element the new largest and smallest come from three candidates: the number alone, the old largest times it, and the old smallest times it.","best = hi = lo = nums[0]. For x in nums[1:]: candidates = (x, hi * x, lo * x); hi, lo = max, min of them; best = max(best, hi). Return best."]});
// dsa.dp2
PX("lx7",{hz:["A table best[r][c] = the most coins collected on any path to cell (r, c).","A cell can only be reached from above or from the left, so its best total is its own coins plus the better of those two. The first row and column have only one way in.","best[0][0] = grid[0][0]; for each cell: best = grid + max(best above, best to the left), using only the neighbours that exist. Return best[−1][−1]."]});
PX("lx34",{hz:["dp[i][j] = does s[i:] match p[j:], filled from the end of both strings.","Check whether the current characters match (equal, or the pattern has \".\"). If the next pattern character is \"*\", either skip \"x*\" entirely (dp[i][j + 2]) or, if the current characters match, use it for one character and stay on the same pattern position (dp[i + 1][j]). Otherwise both move on one step.","dp[m][n] = True. For i from m down to 0, j from n − 1 down to 0: first = i &lt; m and p[j] in (s[i], \".\"); if p[j + 1] == \"*\": dp[i][j] = dp[i][j + 2] or (first and dp[i + 1][j]); else dp[i][j] = first and dp[i + 1][j + 1]. Return dp[0][0]."]});
PX("bdsa-dp2-1",{hz:["A (len(a) + 1) × (len(b) + 1) table where dp[i][j] is the LCS of a[:i] and b[:j].","If the last characters match, they extend the LCS of both shorter prefixes by one. If not, one of them isn't used: take the better of dropping a's last character or b's. Row 0 and column 0 are 0 (empty prefix).","For i in 1..len(a), j in 1..len(b): if a[i − 1] == b[j − 1]: dp[i][j] = dp[i − 1][j − 1] + 1 else max(dp[i − 1][j], dp[i][j − 1]). Return dp[−1][−1]."]});
PX("bdsa-dp2-2",{hz:["dp[i][j] = the fewest edits turning a[:i] into b[:j], with base cases dp[i][0] = i and dp[0][j] = j.","If the last characters are equal, no edit is needed: dp[i − 1][j − 1]. Otherwise one edit plus the best of delete (dp[i − 1][j]), insert (dp[i][j − 1]) and replace (dp[i − 1][j − 1]).","Fill row 0 and column 0 with 0..n and 0..m. For each i, j: equal → diagonal; else 1 + min(up, left, diagonal). Return dp[m][n]."]});
PX("bdsa-dp2-3",{hz:["dp[i][j] = can the first i letters of a and the first j of b make the first i + j letters of c.","The last letter of c[:i + j] came either from a (then a[i − 1] must equal it and dp[i − 1][j] must hold) or from b (b[j − 1] equal and dp[i][j − 1]). If the lengths don't add up, the answer is False straight away.","If len(a) + len(b) != len(c): return False. dp[0][0] = True. For i, j (not both 0): dp[i][j] = (i &gt; 0 and dp[i − 1][j] and a[i − 1] == c[i + j − 1]) or (j &gt; 0 and dp[i][j − 1] and b[j − 1] == c[i + j − 1]). Return dp[len(a)][len(b)]."]});
PX("dp5",{hz:["paths(r, c) = paths(r − 1, c) + paths(r, c − 1), with the first row and column equal to 1.","Every path into a cell comes from above or from the left, so the counts add. Each row depends only on the row above, so one row updated left to right is enough.","row = [1] * n. Repeat m − 1 times: for c in 1..n − 1: row[c] += row[c − 1]. Return row[−1]. (Or the formula C(m + n − 2, m − 1).)"]});
PX("dp8",{hz:["The LCS table: dp[i][j] for the prefixes a[:i] and b[:j].","A match extends the diagonal by one; a mismatch takes the better of skipping a character in a or in b.","dp of size (len(a) + 1) × (len(b) + 1), all 0. Fill with: match → dp[i − 1][j − 1] + 1, else max(dp[i − 1][j], dp[i][j − 1]). Return dp[−1][−1]."]});
PX("dp9",{hz:["The edit-distance table with base row 0..n and base column 0..m.","Equal last characters cost nothing (take the diagonal). Otherwise pay 1 for the cheapest of deleting from a (up), inserting into a (left) or replacing (diagonal).","Initialise dp[i][0] = i and dp[0][j] = j. For each i, j: equal → dp[i − 1][j − 1], else 1 + min(dp[i − 1][j], dp[i][j − 1], dp[i − 1][j − 1]). Return dp[m][n]."]});
PX("dp10",{hz:["A 1-D array dp[c] = the best value with capacity c, updated once per item.","For each item, every capacity c ≥ w can either skip it (dp[c]) or take it (dp[c − w] + v). Looping c downwards means dp[c − w] still describes the choices without this item, so each item is used at most once.","dp = [0] * (capacity + 1). For each (w, v): for c from capacity down to w: dp[c] = max(dp[c], dp[c − w] + v). Return dp[capacity]."]});
PX("dp13",{hz:["Subset sum: can some numbers add up to half of the total?","If the total is odd, it's impossible. Otherwise keep the set of sums you can reach (up to half the total) and extend it with each number; equal halves exist exactly when half the total is reachable.","total = sum(nums); if odd return False. target = total // 2; reachable = {0}; for x: reachable |= {s + x for s in reachable if s + x ≤ target}. Return target in reachable."]});

// dsa.bits
PX("lx16",{hz:["The formula gray(i) = i ^ (i &gt;&gt; 1), for i from 0 to 2ⁿ − 1.","Consecutive values of i ^ (i &gt;&gt; 1) differ in exactly one bit, and the map is one-to-one, so listing it for every i gives a valid Gray code starting at 0.","Return [i ^ (i &gt;&gt; 1) for i in range(1 &lt;&lt; n)]."]});
PX("lx35",{hz:["Counting, for each bit position, how many numbers have it set.","A pair differs at a bit exactly when one number has it set and the other doesn't. If k of the n numbers have that bit, there are k × (n − k) such pairs. Summing over the 30 bit positions gives the total without looking at pairs.","total = 0; for bit in range(30): k = count of x with (x &gt;&gt; bit) &amp; 1; total += k * (n − k). Return total."]});
PX("bdsa-bits-1",{hz:["The trick n &amp;= n − 1, which clears the lowest set bit.","Each step removes exactly one 1, so the number of steps until n is 0 is the number of set bits.","c = 0; while n: n &amp;= n − 1; c += 1. Return c."]});
PX("bdsa-bits-2",{hz:["A power of two has exactly one set bit, and n &amp; (n − 1) clears it.","For a positive n, n &amp; (n − 1) is 0 exactly when n had a single set bit. 0 and negative numbers are not powers of two.","Return n &gt; 0 and n &amp; (n − 1) == 0."]});
PX("bdsa-bits-3",{hz:["XOR: x ^ x = 0, x ^ 0 = x, and the order of XORs doesn't matter.","XOR every number together: each pair cancels to 0, leaving only the number that appears once.","r = 0; for x in a: r ^= x. Return r."]});
PX("mb1",{hz:["XOR of all the numbers.","Pairs cancel (x ^ x = 0) and XOR with 0 changes nothing, so the single number is what remains. O(n) time, O(1) extra space.","result = 0; for x in nums: result ^= x. Return result."]});
PX("mb2",{hz:["The single-set-bit test n &amp; (n − 1) == 0, plus n &gt; 0.","Subtracting 1 from a power of two turns its one 1 into 0 and the zeros below into 1s, so the AND is 0. Any other positive number keeps a higher 1. Zero must be excluded separately.","Return n &gt; 0 and n &amp; (n − 1) == 0."]});
PX("mb3",{hz:["Looking at the lowest bit with n &amp; 1 and shifting right, or clearing bits with n &amp;= n − 1.","Either inspect bits one by one until n becomes 0, or remove one set bit per step and count the steps (faster when few bits are set).","count = 0; while n: count += n &amp; 1; n &gt;&gt;= 1. Return count."]});

// dsa.matrix
PX("lx36",{hz:["BFS over states (row, col, walls you can still break), not just cells.","Reaching the same cell with more breaks left is a different, better situation, so the visited set must include the remaining breaks. Stepping into a wall uses one break; BFS still gives the fewest steps because every move costs 1.","Queue (0, 0, k, 0) and seen {(0, 0, k)}. Pop (r, c, left, d); if at the goal, return d. For each neighbour in bounds: nl = left − grid[nr][nc]; if nl ≥ 0 and (nr, nc, nl) not seen: add it with d + 1. Return −1."]});
PX("bdsa-matrix-1",{hz:["The new row c is column c of the old matrix: <code>[row[c] for row in m]</code>.","An R × C matrix becomes C × R. Build one new row per old column. An empty matrix stays empty (there's no m[0] to measure).","If not m: return []. Return [[row[c] for row in m] for c in range(len(m[0]))]."]});
PX("bdsa-matrix-2",{hz:["Rotation = transpose, then reverse every row.","After transposing, row i holds the old column i from top to bottom. Rotating clockwise needs it from bottom to top, so reverse each row.","Return [row[::-1] for row in transpose(m)]."]});
PX("bdsa-matrix-3",{hz:["Flood fill with an explicit stack (or a queue) on a copy of the grid.","Remember the old colour at (r, c). If it already equals the new colour, return the copy unchanged (otherwise the fill never ends). Otherwise recolour every connected cell that still has the old colour.","m = copy; old = m[r][c]; if old == color: return m. stack = [(r, c)]; pop (i, j): if in bounds and m[i][j] == old: set it to color and push the 4 neighbours. Return m."]});
PX("g1",{hz:["A DFS or BFS that \"sinks\" each island as it's found.","Scan every cell. Each time you find land that hasn't been visited, that's a new island: count it, then visit all land connected to it (marking it as water or visited) so it isn't counted again.","count = 0; for each cell: if \"1\": count += 1; stack-based DFS from it setting each visited \"1\" to \"0\" and pushing its 4 neighbours. Return count."]});
PX("g4",{hz:["Multi-source BFS from every rotten orange at once, counting fresh oranges.","All rotten oranges spread at the same time, so put them all in the queue first. Each BFS round is one minute; a fresh neighbour turns rotten and joins the next round. If fresh oranges remain at the end, some can never rot.","Queue all 2s and count the 1s. minutes = 0; while queue and fresh: process one level, rotting fresh neighbours (fresh −= 1, append); minutes += 1. Return minutes if fresh == 0 else −1."]});
PX("g3",{hz:["A DFS that returns the size of the island it sinks.","The area of an island starting at a land cell is 1 plus the areas reached from its four neighbours. Sinking cells as you go stops double counting. Keep the largest area found.","area(r, c): 0 if out of bounds or not 1; else set to 0 and return 1 + area of the 4 neighbours. Return the max of area(r, c) over all cells (default 0)."]});
PX("mx1",{hz:["In place: transpose across the main diagonal, then reverse each row.","Swapping m[i][j] with m[j][i] for j &gt; i transposes without extra space. Reversing each row then completes a clockwise turn.","For i, for j in range(i + 1, n): swap m[i][j] and m[j][i]. Then row.reverse() for each row. Return the matrix."]});
PX("mx2",{hz:["Four boundaries, top, bottom, left and right, that shrink after each edge.","Read the top row left to right, the right column down, the bottom row right to left, and the left column up, moving the matching boundary inwards each time. Check the boundaries again before the bottom row and left column, so a single remaining row or column isn't read twice.","While top ≤ bottom and left ≤ right: top row; top += 1; right column; right −= 1; if top ≤ bottom: bottom row reversed, bottom −= 1; if left ≤ right: left column upwards, left += 1."]});
PX("mx3",{hz:["Recording which rows and which columns contain a zero, before changing anything.","If you zero cells while scanning, the new zeros spread further than they should. First collect the row and column indexes of the original zeros, then set every cell in those rows or columns to 0. (O(1) extra space is possible by using the first row and column as markers.)","rows, cols = sets of indexes with a 0. Then for every cell: if r in rows or c in cols: set it to 0. Return the matrix."]});
PX("mx4",{hz:["<code>zip(*matrix)</code>, which yields the columns as tuples.","The transpose's rows are the original's columns. zip with the rows unpacked groups the c-th element of every row together.","Return [list(row) for row in zip(*matrix)]."]});
PX("mx5",{hz:["Primary diagonal mat[i][i] and secondary diagonal mat[i][n − 1 − i].","Add both diagonals in one loop. When n is odd, the centre cell lies on both, so subtract it once.","total = sum(mat[i][i] + mat[i][n − 1 − i] for i in range(n)); if n is odd: total −= mat[n // 2][n // 2]. Return total."]});
PX("mx6",{hz:["Each row starts and ends with 1; inner entries are the sum of the two above.","Build the rows one at a time: row r has r + 1 entries, and entry i (for 0 &lt; i &lt; r) is previous[i − 1] + previous[i].","rows = []; for r in range(n): row = [1] * (r + 1); for i in 1..r − 1: row[i] = rows[−1][i − 1] + rows[−1][i]; append row."]});
PX("mx7",{hz:["Comparing each cell with its up-left neighbour.","Every top-left to bottom-right diagonal is constant exactly when each cell equals the one diagonally above-left of it (where that exists).","For r from 1, c from 1: if m[r][c] != m[r − 1][c − 1]: return False. Return True."]});
PX("mx8",{hz:["One set of seen keys like (\"row\", r, v), (\"col\", c, v) and (\"box\", r // 3, c // 3, v).","Each filled cell belongs to one row, one column and one 3 × 3 box (found with integer division by 3). If any of its three keys has been seen before, a digit repeats.","For each cell with a digit v: build the three keys; if any is in seen: return False; add them. Return True."]});
PX("mx9",{hz:["Counting the 8 neighbours of each cell on the <i>old</i> board, and writing into a new board.","The rules apply to everyone at once, so changes must not affect neighbour counts during the same step. A live cell survives with 2 or 3 live neighbours; a dead cell becomes alive with exactly 3.","nxt = zero grid. For each cell: n = live neighbours (bounds-checked, excluding itself); nxt[r][c] = 1 if n == 3 or (board[r][c] and n == 2) else 0. Return nxt."]});
PX("mx10",{hz:["Starting at the top-right corner, where one comparison rules out a row or a column.","At the top-right, everything to the left is smaller and everything below is larger. If the value is too big, the whole column is too big: move left. If it's too small, the whole row is too small: move down. O(R + C).","r, c = 0, last column. While in bounds: equal → True; bigger than target → c −= 1; smaller → r += 1. Return False."]});
PX("mx11",{hz:["Grouping cells by r + c, which is constant along each anti-diagonal.","Diagonal d holds every cell with r + c = d, collected top to bottom. The zigzag reads even diagonals upwards (reverse the group) and odd diagonals downwards.","groups[r + c].append(m[r][c]) for every cell in row order. For d in range(R + C − 1): extend out with reversed(groups[d]) if d is even, else groups[d]."]});

// dsa.math
PX("lx37",{hz:["Counting position by position: for the place value p (1, 10, 100, …), split n into high, current digit and low.","At position p, the digit 1 cycles every 10p numbers, appearing p times per cycle. high full cycles give high × p ones. Then the current digit decides the partial cycle: 0 adds nothing, 1 adds low + 1, and 2–9 add a full p.","total = 0, p = 1. While p ≤ n: high = n // (10p), cur = (n // p) % 10, low = n % p; add high × p, plus low + 1 if cur == 1, or p if cur ≥ 2; p *= 10."]});
PX("bdsa-math-1",{hz:["Euclid's step: gcd(a, b) = gcd(b, a % b).","The remainder keeps shrinking, and any common divisor of a and b also divides a % b. When b reaches 0, a is the answer.","While b: a, b = b, a % b. Return a."]});
PX("bdsa-math-2",{hz:["lcm(a, b) = a × b // gcd(a, b), applied across the list.","The LCM of a list can be built up one number at a time: lcm(lcm(x1, x2), x3), and so on. Start from 1, which is the answer for an empty list.","r = 1; for x in nums: r = r * x // gcd(r, x). Return r."]});
PX("bdsa-math-3",{hz:["The Sieve of Eratosthenes: a list of booleans and crossing out multiples from p × p.","Every composite number has a prime factor ≤ its square root, so crossing out multiples of each prime p with p × p ≤ n finds them all. Smaller multiples were already crossed out by smaller primes.","If n &lt; 2: return []. is_p = [True] * (n + 1); mark 0 and 1 False. For p while p * p ≤ n: if is_p[p], cross out p*p, p*p + p, … ≤ n. Return the indexes still True."]});
PX("mb4",{hz:["Reversing the digits of abs(x), restoring the sign, then checking the 32-bit range.","Python integers never overflow, so the range check has to be explicit: the result must lie between −2³¹ and 2³¹ − 1, otherwise return 0.","sign = −1 if x &lt; 0 else 1; r = sign * int(str(abs(x))[::-1]); return r if −2**31 ≤ r ≤ 2**31 − 1 else 0."]});
PX("mb5",{hz:["Euclid's algorithm with remainders.","Replace (a, b) by (b, a % b) until b is 0; the remaining a is the greatest common divisor. It takes O(log min(a, b)) steps.","While b: a, b = b, a % b. Return a."]});
PX("mb6",{hz:["The Sieve of Eratosthenes over numbers below n.","Mark everything as prime, then for each prime p with p × p &lt; n cross out its multiples starting at p × p. Count what remains. Careful: the question asks for primes strictly less than n.","If n &lt; 3: return 0. is_prime = [True] * n; set 0 and 1 False; for p while p * p &lt; n: if prime, cross out range(p * p, n, p). Return sum(is_prime)."]});
PX("mb7",{hz:["Base 26 with digits 1–26 instead of 0–25, so subtract 1 before each step.","Columns go A–Z, then AA. There's no zero digit, so shift n down by one before taking n % 26 to get the letter, then divide by 26. Letters come out from last to first.","out = []; while n: n −= 1; out.append(chr(ord(\"A\") + n % 26)); n //= 26. Return the reversed letters joined."]});
PX("mb8",{hz:["Repeating the digit-square sum, and a set to detect a loop.","The sequence either reaches 1 or falls into a cycle that never contains 1. Remembering every number seen detects the cycle. (Floyd's fast and slow pointers work too, with O(1) memory.)","seen = set(); while n != 1 and n not in seen: add n; n = sum of int(d) ** 2 for each digit d. Return n == 1."]});
PX("mb9",{hz:["DP on bits: bits[i] = bits[i &gt;&gt; 1] + (i &amp; 1).","Shifting i right drops its last bit, and that smaller number's count is already known. Add 1 if the dropped bit was set.","bits = [0] * (n + 1); for i in 1..n: bits[i] = bits[i &gt;&gt; 1] + (i &amp; 1). Return bits."]});
PX("mb10",{hz:["A table of values from large to small, including the subtractive pairs (900 CM, 400 CD, 90 XC, 40 XL, 9 IX, 4 IV).","Greedy works for Roman numerals: take as many of the largest symbol as fit, then move to the next. Including the subtractive pairs in the table handles 4s and 9s without special cases.","For (value, symbol) in the table: count, num = divmod(num, value); append symbol * count. Return the joined string."]});
PX("mb11",{hz:["Counting factors of 5 in n!: n // 5 + n // 25 + n // 125 + …","Each trailing zero needs a factor 10 = 2 × 5, and factors of 2 are more plentiful, so count the 5s. Multiples of 25 give a second 5, multiples of 125 a third, and so on.","count = 0; while n: n //= 5; count += n. Return count."]});

// dsa.segtree
PX("dx1",{hz:["An iterative segment tree in a list of size 2n: leaves at n … 2n − 1, node i = min of nodes 2i and 2i + 1.","Build the parents from n − 1 down to 1. An update changes a leaf and recomputes its ancestors (i //= 2). A query moves l and r up from the leaves, taking a node whenever it's a right child on the left side or a left child on the right side, so it covers the range with O(log n) nodes.","t = [0] * n + nums; build parents. update: i += n; set; while i &gt; 1: i //= 2; recompute. query(l, r): l += n, r += n + 1; while l &lt; r: if l odd: take t[l], l += 1; if r odd: r −= 1, take t[r]; halve both. Return the minimum taken."]});
PX("dx2",{hz:["A Fenwick tree over a difference array.","Adding v to [l, r] means +v at l and −v at r + 1 in the difference array; the current value at i is then the prefix sum of the difference array up to i. A Fenwick tree makes both O(log n).","Tree of size n + 2. add(i, v): 1-based climb. prefix(i): sum down to 0. For (\"add\", l, r, v): add(l, v), add(r + 1, −v). For (\"get\", i): append prefix(i)."]});
PX("lx8",{hz:["The lowest set bit i &amp; −i.","An update starts at i and repeatedly adds the lowest set bit, staying ≤ n. A query starts at i and repeatedly subtracts it, stopping at 0. Each path has at most about log₂ n steps.","update_path: while i ≤ n: record i; i += i &amp; −i. query_path: while i &gt; 0: record i; i −= i &amp; −i."]});
PX("lx38",{hz:["A Fenwick tree over the sorted distinct values, scanning from right to left, with <code>bisect</code> to find how many stored values are below x / 2.","When you stand at index i, the tree holds the values to its right. Pairs with nums[i] &gt; 2 × nums[j] are the stored values v with 2v &lt; x, i.e. v &lt; x / 2: their count is a prefix sum up to the position bisect_left gives for x / 2. Then insert x at its own position.","vals = sorted(set(nums)). For x in reversed(nums): k = bisect_left(vals, x / 2); count += prefix(k); add(index of x in vals). Return count."]});
PX("bdsa-segtree-1",{hz:["The Fenwick climb i += i &amp; −i, with a 1-based tree of length len(a) + 1.","Adding delta at position i must update every node whose block covers i: i itself, then i + (i &amp; −i), and so on while inside the list. Building is just adding each value at its 1-based position.","fen_add: while i &lt; len(tree): tree[i] += delta; i += i &amp; −i. fen_build: tree = [0] * (len(a) + 1); for i, x: fen_add(tree, i + 1, x). Return tree."]});
PX("bdsa-segtree-2",{hz:["The Fenwick descent i −= i &amp; −i.","Node i covers the i &amp; −i values ending at i. Adding nodes while stepping down by the lowest set bit covers exactly the first i values with no overlap.","s = 0; while i &gt; 0: s += tree[i]; i −= i &amp; −i. Return s."]});
PX("bdsa-segtree-3",{hz:["fen_add for updates and two fen_sum calls for a range.","Positions are 0-based in the operations but 1-based in the tree. The sum of l..r (inclusive) is the sum of the first r + 1 values minus the sum of the first l.","tree = fen_build(a). For each op: \"add\" → fen_add(tree, i + 1, delta); \"sum\" → append fen_sum(tree, r + 1) − fen_sum(tree, l). Return the answers."]});
}
