// Data structures and algorithms (continued): exercises and 3-level hints for the later DSA lessons.
{
// ---------- exercises ----------
P({id:"xb42",tp:"window",c:"dsa.patterns",t:"Three patterns, three blanks each (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`One function per pattern. <code>pair_sorted(a, t)</code>: a is sorted; return the first pair <code>(a[i], a[j])</code> with i &lt; j that two pointers moving inwards find with sum t, or None. <code>longest_unique(s)</code>: the length of the longest substring without a repeated character (sliding window). <code>next_greater(a)</code>: for each item, the next item to its right that is larger, or −1 (monotonic stack). Fill the blanks.`,
sig:"pair_sorted(a, t) / longest_unique(s) / next_greater(a)",
st:R`def pair_sorted(a, t):
    i, j = 0, len(a) - 1
    while i < j:
        s = a[i] + a[j]
        if s == t:
            return (a[i], a[j])
        if s < t:
            i ___= 1
        else:
            j -= 1
    return None

def longest_unique(s):
    last, left, best = {}, 0, 0
    for right, ch in enumerate(s):
        if ch in last and last[ch] >= left:
            left = last[ch] + ___
        last[ch] = right
        best = max(best, right - left + 1)
    return best

def next_greater(a):
    out, stack = [-1] * len(a), []
    for i, x in enumerate(a):
        while stack and a[stack[-1]] ___ x:
            out[stack.pop()] = x
        stack.append(___)
    return out`,
T:[["pair_sorted([1, 3, 4, 6, 9], 10)","(1, 9)"],["pair_sorted([1, 2], 5)","None"],["longest_unique('abcabcbb')","3"],["longest_unique('abba')","2"],["longest_unique('')","0"],["next_greater([2, 7, 3, 5, 4, 6, 8])","[7, 8, 5, 6, 6, 8, -1]"],["next_greater([3, 3])","[-1, -1]"]],
h:["The sum is too small: which pointer makes it bigger?","The window must start just after the earlier copy of the letter.","Pop while the waiting item is smaller than the new one; the stack holds indexes."],
hz:["Two pointers on a sorted list move inwards depending on whether the sum is too small or too big. A sliding window keeps the last position of each character and jumps its left edge past a repeat. A monotonic stack keeps indexes still waiting for a bigger item.","In <code>pair_sorted</code>, a sum that's too small needs a bigger left value, so i moves right. In <code>longest_unique</code>, if ch was seen inside the window, the window must start one past that position (the <code>&gt;= left</code> check ignores copies already outside, as in \"abba\"). In <code>next_greater</code>, the new item answers every waiting item that is strictly smaller, then waits itself.","Blanks: <code>+</code> (so it reads <code>i += 1</code>); <code>1</code>; <code>&lt;</code>; <code>i</code>."],
sol:R`def pair_sorted(a, t):
    i, j = 0, len(a) - 1
    while i < j:
        s = a[i] + a[j]
        if s == t:
            return (a[i], a[j])
        if s < t:
            i += 1
        else:
            j -= 1
    return None

def longest_unique(s):
    last, left, best = {}, 0, 0
    for right, ch in enumerate(s):
        if ch in last and last[ch] >= left:
            left = last[ch] + 1
        last[ch] = right
        best = max(best, right - left + 1)
    return best

def next_greater(a):
    out, stack = [-1] * len(a), []
    for i, x in enumerate(a):
        while stack and a[stack[-1]] < x:
            out[stack.pop()] = x
        stack.append(i)
    return out`,
why:`Each function replaces an O(n²) double loop with one pass: two pointers use the sorted order, the window never moves its left edge backwards, and every index enters and leaves the stack once. Recognising "sorted pair", "longest substring" and "next greater" is most of the work.`,
w:["A double loop over all pairs or all substrings.","Spot the signal words and apply the matching one-pass pattern.",["sorted + pair → two pointers","longest substring → window with last positions","next greater → stack of waiting indexes","each pointer or index only moves forward"],"In the window, jumping left back to an old copy outside the window (\"abba\"): always check last[ch] ≥ left."]});

P({id:"xb43",tp:"ll",c:"dsa.fastslow",t:"Fix the cycle check, loop length and middle",d:"E",pr:1,kind:"bug",
p:`A "list" is a dict: <code>nxt[x]</code> is the node after x, and a missing key means the list ends there. <code>has_cycle(nxt, start)</code> says whether following nxt from start ever loops. <code>cycle_length(nxt, start)</code> returns the length of the loop (you may assume there is one). <code>middle(nxt, head)</code> returns the middle node, the second of the two middles when the length is even. All three use slow and fast pointers. The code has three bugs. Find and fix them.`,
sig:"has_cycle(nxt, start) / cycle_length(nxt, start) / middle(nxt, head)",
st:R`def has_cycle(nxt, start):
    slow = fast = start
    while fast in nxt and nxt[fast] in nxt:
        if slow == fast:
            return True
        slow = nxt[slow]
        fast = nxt[nxt[fast]]
    return False

def cycle_length(nxt, start):
    slow, fast = nxt[start], nxt[nxt[start]]
    while slow != fast:
        slow, fast = nxt[slow], nxt[nxt[fast]]
    length, cur = 0, nxt[slow]
    while cur != slow:
        cur = nxt[cur]
        length += 1
    return length

def middle(nxt, head):
    slow = fast = head
    while fast is not None and nxt.get(fast) is not None:
        slow = nxt[slow]
        fast = nxt.get(fast)
    return slow`,
T:[["has_cycle({1: 2, 2: 3, 3: 4, 4: 2}, 1)","True"],["has_cycle({1: 2, 2: 3}, 1)","False"],["has_cycle({}, 1)","False"],["cycle_length({1: 2, 2: 3, 3: 4, 4: 5, 5: 3}, 1)","3"],["cycle_length({7: 7}, 7)","1"],["middle({1: 2, 2: 3, 3: 4}, 1)","3"],["middle({1: 2, 2: 3}, 1)","2"]],
h:["Both pointers start on the same node.","Count the steps of one full lap, including the step back to the start.","How many steps does the fast pointer take each round?"],
hz:["Floyd's method: slow moves one step and fast two each round. They meet only if there's a loop. Walking once around from the meeting point measures the loop. When fast runs off the end, slow is in the middle.","<code>has_cycle</code> compares the pointers before moving them, so they \"meet\" on the very first check. <code>cycle_length</code> starts counting at 0 although it has already taken one step (nxt[slow]), so a loop of 3 reports 2. <code>middle</code> moves fast only one step per round, so slow and fast move together and slow ends at the last node.","Fixes: move <code>if slow == fast: return True</code> after the two moves; <code>length, cur = 1, nxt[slow]</code>; <code>fast = nxt.get(nxt[fast])</code>."],
sol:R`def has_cycle(nxt, start):
    slow = fast = start
    while fast in nxt and nxt[fast] in nxt:
        slow = nxt[slow]
        fast = nxt[nxt[fast]]
        if slow == fast:
            return True
    return False

def cycle_length(nxt, start):
    slow, fast = nxt[start], nxt[nxt[start]]
    while slow != fast:
        slow, fast = nxt[slow], nxt[nxt[fast]]
    length, cur = 1, nxt[slow]
    while cur != slow:
        cur = nxt[cur]
        length += 1
    return length

def middle(nxt, head):
    slow = fast = head
    while fast is not None and nxt.get(fast) is not None:
        slow = nxt[slow]
        fast = nxt.get(nxt[fast])
    return slow`,
why:`The order matters (move, then compare), the counts must include every step, and fast must really move twice as fast. A self-loop like {7: 7} is the smallest test of the counting; a two-node list tests the middle rule.`,
w:["Store every visited node in a set.","Two pointers at different speeds, O(1) memory.",["move both pointers, then compare","count one lap starting from 1","fast takes two steps: nxt.get(nxt[fast])","stop when fast or its next is missing"],"Comparing before the first move: the pointers start equal."]});

P({id:"xb44",tp:"sort",c:"dsa.quickselect",t:"Partition, k-th smallest and top k (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>partition(a, lo, hi)</code>: Lomuto partition of a[lo..hi] in place around the pivot a[hi]; returns the pivot's final index. <code>kth_smallest(nums, k)</code> (1-based) uses it on a copy, narrowing lo and hi until the pivot lands at index k − 1. <code>top_k(nums, k)</code> returns the k largest values, biggest first, using kth_smallest to find the cut-off. Fill the blanks.`,
sig:"partition(a, lo, hi) / kth_smallest(nums, k) / top_k(nums, k)",
st:R`def partition(a, lo, hi):
    pivot = a[hi]
    i = lo
    for j in range(lo, hi):
        if a[j] < pivot:
            a[i], a[j] = a[j], a[i]
            i += ___
    a[i], a[hi] = a[hi], a[i]
    return i

def kth_smallest(nums, k):
    a = nums[:]
    lo, hi = 0, len(a) - 1
    while True:
        p = partition(a, lo, hi)
        if p == k - 1:
            return a[p]
        if p < k - 1:
            lo = p + ___
        else:
            hi = ___

def top_k(nums, k):
    if k == 0:
        return []
    cut = kth_smallest(nums, len(nums) - k + 1)
    bigger = [x for x in nums if x > cut]
    return sorted(bigger + [cut] * (k - len(bigger)), reverse=___)`,
T:[["kth_smallest([7, 10, 4, 3, 20, 15], 3)","7"],["kth_smallest([5], 1)","5"],["kth_smallest([2, 1, 2, 1], 3)","2"],["kth_smallest([9, 8, 7, 6, 5], 5)","9"],["top_k([3, 2, 1, 5, 6, 4], 2)","[6, 5]"],["top_k([4, 4, 4], 2)","[4, 4]"],["top_k([1, 2], 0)","[]"]],
h:["Each smaller item grows the front section by one.","The pivot is in its final place, so exclude it from the next search.","Biggest first."],
hz:["After a partition the pivot sits at its sorted position p. If p is k − 1, it's the answer; otherwise only one side can contain position k − 1. \"k largest\" is the same as everything from the (n − k + 1)-th smallest up.","In <code>partition</code>, i marks where the next smaller item goes, so it moves one place each time. In <code>kth_smallest</code>, if p is too small the answer is to the right (start at p + 1); if too big, to the left (end at p − 1). <code>top_k</code> takes every value above the cut-off plus as many copies of the cut-off as needed, then sorts those k values in decreasing order.","Blanks: <code>1</code>; <code>1</code>; <code>p - 1</code>; <code>True</code>."],
sol:R`def partition(a, lo, hi):
    pivot = a[hi]
    i = lo
    for j in range(lo, hi):
        if a[j] < pivot:
            a[i], a[j] = a[j], a[i]
            i += 1
    a[i], a[hi] = a[hi], a[i]
    return i

def kth_smallest(nums, k):
    a = nums[:]
    lo, hi = 0, len(a) - 1
    while True:
        p = partition(a, lo, hi)
        if p == k - 1:
            return a[p]
        if p < k - 1:
            lo = p + 1
        else:
            hi = p - 1

def top_k(nums, k):
    if k == 0:
        return []
    cut = kth_smallest(nums, len(nums) - k + 1)
    bigger = [x for x in nums if x > cut]
    return sorted(bigger + [cut] * (k - len(bigger)), reverse=True)`,
why:`Each partition is O(length of the range) and only one side is kept, so on average the work is O(n). Using the last item as the pivot is simple but O(n²) on sorted input; a random pivot fixes that in practice. Sorting only the k results costs O(k log k).`,
w:["Sort the whole list and index into it.","Partition, then keep only the side that holds position k − 1.",["partition: grow the smaller-than-pivot section by one","stop when the pivot lands on k − 1","go right with lo = p + 1, left with hi = p − 1","top k: values above the cut-off, padded with the cut-off"],"Forgetting to exclude the pivot (lo = p or hi = p), which can loop forever."]});

P({id:"xb45",tp:"heap",c:"dsa.twoheaps",t:"A median keeper and the best projects (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>MedianKeeper</code> keeps the lower half of the numbers in a max-heap (<code>low</code>, stored negated) and the upper half in a min-heap (<code>high</code>), with low holding the extra number when the count is odd. <code>medians(stream)</code> is given. <code>best_projects(k, w, projects)</code>: you start with capital w; each project is <code>(capital_needed, profit)</code>; finish at most k projects, each time choosing the most profitable one you can afford, and return your final capital. Fill the blanks.`,
sig:"MedianKeeper().add(x) / median(); medians(stream); best_projects(k, w, projects)",
st:R`import heapq

class MedianKeeper:
    def __init__(self):
        self.low = []
        self.high = []

    def add(self, x):
        heapq.heappush(self.low, ___)
        heapq.heappush(self.high, -heapq.heappop(self.low))
        if len(self.high) > len(self.low):
            heapq.heappush(self.low, -heapq.heappop(self.___))

    def median(self):
        if len(self.low) > len(self.high):
            return float(___)
        return (-self.low[0] + self.high[0]) / 2

def medians(stream):
    m = MedianKeeper()
    out = []
    for x in stream:
        m.add(x)
        out.append(m.median())
    return out

def best_projects(k, w, projects):
    projects = sorted(projects)
    ready, i = [], 0
    for _ in range(k):
        while i < len(projects) and projects[i][0] <= ___:
            heapq.heappush(ready, -projects[i][1])
            i += 1
        if not ready:
            break
        w += -heapq.heappop(ready)
    return w`,
T:[["medians([5, 15, 1, 3])","[5.0, 10.0, 5.0, 4.0]"],["medians([2])","[2.0]"],["medians([1, 2, 3, 4, 5])","[1.0, 1.5, 2.0, 2.5, 3.0]"],["medians([-1, -2])","[-1.0, -1.5]"],["best_projects(2, 0, [(0, 1), (1, 2), (1, 3)])","4"],["best_projects(3, 0, [(1, 5)])","0"],["best_projects(1, 10, [(0, 1), (5, 7)])","17"]],
h:["low is a max-heap made from a min-heap.","If the upper half got bigger, move its smallest back.","With an odd count the median is the top of the lower half. A project is affordable when its capital is at most what you have."],
hz:["Two heaps split the numbers at the middle: a max-heap (negated values) for the lower half and a min-heap for the upper half. Each new number passes through the lower half into the upper half, and one moves back if the upper half grew too big. The IPO-style problem pairs a sorted list (not yet affordable) with a max-heap of affordable profits.","<code>add</code> pushes −x into low, moves low's largest to high, and rebalances from high. With an odd count, low has the extra number, so the median is its top, negated back. In <code>best_projects</code>, every project whose required capital is ≤ the current capital w joins the ready heap before each choice.","Blanks: <code>-x</code>; <code>high</code>; <code>-self.low[0]</code>; <code>w</code>."],
sol:R`import heapq

class MedianKeeper:
    def __init__(self):
        self.low = []
        self.high = []

    def add(self, x):
        heapq.heappush(self.low, -x)
        heapq.heappush(self.high, -heapq.heappop(self.low))
        if len(self.high) > len(self.low):
            heapq.heappush(self.low, -heapq.heappop(self.high))

    def median(self):
        if len(self.low) > len(self.high):
            return float(-self.low[0])
        return (-self.low[0] + self.high[0]) / 2

def medians(stream):
    m = MedianKeeper()
    out = []
    for x in stream:
        m.add(x)
        out.append(m.median())
    return out

def best_projects(k, w, projects):
    projects = sorted(projects)
    ready, i = [], 0
    for _ in range(k):
        while i < len(projects) and projects[i][0] <= w:
            heapq.heappush(ready, -projects[i][1])
            i += 1
        if not ready:
            break
        w += -heapq.heappop(ready)
    return w`,
why:`Each add is three heap operations, O(log n), and the median is read from the tops in O(1). Passing every number through the other heap keeps all lower values ≤ all upper values. In best_projects each project enters and leaves the heap at most once: O(n log n).`,
w:["Keep a sorted list and insert into it, or re-sort for every median.","Split at the middle with two heaps and read the tops.",["push −x into low","move low's top into high","move one back if high is bigger","median: low's top (odd) or the average of both tops"],"Forgetting to negate when reading the max-heap's top."]});

P({id:"xb46",tp:"graph",c:"dsa.shortest",t:"Fix Bellman–Ford, the cycle check and the stop limit",d:"E",pr:1,kind:"bug",
p:`Edges are directed <code>(u, v, w)</code>. <code>bellman_ford(n, edges, src)</code> returns the shortest distances from src (weights may be negative; no negative cycles), relaxing every edge n − 1 times. <code>negative_cycle(n, edges)</code> says whether the graph has any cycle with a negative total. <code>within_k_stops(n, flights, src, dst, k)</code> returns the cheapest price using at most k stops (k + 1 flights), or −1, with one round per flight relaxed from the previous round's prices. The code has three bugs. Find and fix them.`,
sig:"bellman_ford(n, edges, src) / negative_cycle(n, edges) / within_k_stops(n, flights, src, dst, k)",
st:R`def bellman_ford(n, edges, src):
    INF = float("inf")
    dist = [INF] * n
    dist[src] = 0
    for _ in range(n - 2):
        for u, v, w in edges:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
    return dist

def negative_cycle(n, edges):
    dist = [0] * n
    for _ in range(n - 1):
        for u, v, w in edges:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
    return all(dist[u] + w < dist[v] for u, v, w in edges)

def within_k_stops(n, flights, src, dst, k):
    INF = float("inf")
    dist = [INF] * n
    dist[src] = 0
    for _ in range(k + 1):
        new = dist[:]
        for u, v, p in flights:
            if dist[u] + p < new[v]:
                new[v] = new[u] + p
        dist = new
    return dist[dst] if dist[dst] < INF else -1`,
T:[["bellman_ford(4, [(0, 1, 4), (0, 2, 5), (1, 2, -3), (2, 3, 4)], 0)","[0, 4, 1, 5]"],["bellman_ford(4, [(2, 3, 1), (1, 2, 1), (0, 1, 1)], 0)","[0, 1, 2, 3]"],["negative_cycle(4, [(0, 1, 1), (1, 2, -1), (2, 0, -1), (3, 0, 5)])","True"],["negative_cycle(2, [(0, 1, 3)])","False"],["within_k_stops(4, [(0, 1, 500), (0, 2, 100), (2, 1, 100), (1, 3, 100)], 0, 3, 1)","600"],["within_k_stops(4, [(0, 1, 500), (0, 2, 100), (2, 1, 100), (1, 3, 100)], 0, 3, 2)","300"],["within_k_stops(3, [(0, 1, 5)], 0, 2, 3)","-1"]],
h:["A shortest path can have up to n − 1 edges.","One edge that can still improve is enough to prove a negative cycle.","Within a round, only last round's prices may be extended."],
hz:["Bellman–Ford relaxes every edge in rounds; after r rounds every shortest path with at most r edges is correct, so n − 1 rounds cover every simple path. If anything still improves after that, a negative cycle exists. Relaxing from a frozen copy of the previous round limits each round to one more edge.","With n − 2 rounds, a path of n − 1 edges listed in the worst order isn't finished. The cycle test asks whether <i>every</i> edge can still improve, but a single one is enough. The stop-limited version reads the price to extend from <code>new</code>, which may already include a flight taken in this same round, so it chains extra flights.","Fixes: <code>range(n - 1)</code>; <code>return any(...)</code>; <code>new[v] = dist[u] + p</code>."],
sol:R`def bellman_ford(n, edges, src):
    INF = float("inf")
    dist = [INF] * n
    dist[src] = 0
    for _ in range(n - 1):
        for u, v, w in edges:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
    return dist

def negative_cycle(n, edges):
    dist = [0] * n
    for _ in range(n - 1):
        for u, v, w in edges:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
    return any(dist[u] + w < dist[v] for u, v, w in edges)

def within_k_stops(n, flights, src, dst, k):
    INF = float("inf")
    dist = [INF] * n
    dist[src] = 0
    for _ in range(k + 1):
        new = dist[:]
        for u, v, p in flights:
            if dist[u] + p < new[v]:
                new[v] = dist[u] + p
        dist = new
    return dist[dst] if dist[dst] < INF else -1`,
why:`All three bugs are about what one round guarantees. n − 1 rounds are needed for the longest simple path; one improvable edge after that proves a negative cycle; and reading only last round's prices is what makes "round r = at most r flights" true. With one stop the answer is 600 (0 → 1 → 3); the bug sneaks in 0 → 2 → 1 → 3 for 300.`,
w:["Run Dijkstra, which breaks on negative edges and ignores stop limits.","Relax every edge in rounds and reason about what each round guarantees.",["n − 1 rounds for Bellman–Ford","one more improvable edge → negative cycle","k + 1 rounds for k stops","read from dist, write to new"],"Updating prices in place during a stop-limited round, which lets one round use several flights."]});

P({id:"xb47",tp:"graph",c:"dsa.mst",t:"Kruskal and Prim (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Edges are undirected <code>(u, v, w)</code> on nodes 0..n − 1. <code>kruskal(n, edges)</code> returns <code>(total, chosen)</code>, where chosen lists the edges in the order Kruskal takes them, or <code>(-1, [])</code> if the graph is disconnected. <code>prim(n, edges)</code> returns the MST's total weight starting from node 0 with a heap, or −1 if the graph is disconnected. Fill the blanks.`,
sig:"kruskal(n, edges) / prim(n, edges)",
st:R`import heapq

def kruskal(n, edges):
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    total, chosen = 0, []
    for u, v, w in sorted(edges, key=lambda e: e[___]):
        ru, rv = find(u), find(v)
        if ru ___ rv:
            parent[ru] = rv
            total += w
            chosen.append((u, v, w))
    return (total, chosen) if len(chosen) == n - 1 else (-1, [])

def prim(n, edges):
    adj = [[] for _ in range(n)]
    for u, v, w in edges:
        adj[u].append((w, v))
        adj[v].append((w, u))
    seen, total, heap = set(), 0, [(0, 0)]
    while heap and len(seen) < n:
        w, u = heapq.heappop(heap)
        if u in ___:
            continue
        seen.add(u)
        total += w
        for item in adj[u]:
            heapq.heappush(heap, item)
    return total if len(seen) == ___ else -1`,
T:[["kruskal(4, [(0, 1, 1), (1, 2, 2), (0, 2, 3), (2, 3, 4)])","(7, [(0, 1, 1), (1, 2, 2), (2, 3, 4)])"],["kruskal(3, [(0, 1, 5)])","(-1, [])"],["kruskal(1, [])","(0, [])"],["prim(4, [(0, 1, 1), (1, 2, 2), (0, 2, 3), (2, 3, 4)])","7"],["prim(5, [(0, 1, 2), (0, 3, 6), (1, 2, 3), (1, 3, 8), (1, 4, 5), (2, 4, 7), (3, 4, 9)])","16"],["prim(2, [])","-1"],["prim(1, [])","0"]],
h:["Sort the edges by weight.","Only join two different components.","A node can be popped more than once; how many nodes must the tree reach?"],
hz:["Kruskal takes edges from lightest to heaviest and keeps each one that connects two different components (union-find). Prim grows one tree: a heap holds edges leaving the tree, and the cheapest one that reaches a new node is added. Both end with n − 1 edges (n nodes reached) exactly when the graph is connected.","In <code>kruskal</code>, the weight is the third item of each edge, and an edge is useful only when its ends have different roots. In <code>prim</code>, the heap may contain several entries for the same node; any entry for a node already in the tree is stale and skipped. If fewer than n nodes were reached, the graph is disconnected.","Blanks: <code>2</code>; <code>!=</code>; <code>seen</code>; <code>n</code>."],
sol:R`import heapq

def kruskal(n, edges):
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    total, chosen = 0, []
    for u, v, w in sorted(edges, key=lambda e: e[2]):
        ru, rv = find(u), find(v)
        if ru != rv:
            parent[ru] = rv
            total += w
            chosen.append((u, v, w))
    return (total, chosen) if len(chosen) == n - 1 else (-1, [])

def prim(n, edges):
    adj = [[] for _ in range(n)]
    for u, v, w in edges:
        adj[u].append((w, v))
        adj[v].append((w, u))
    seen, total, heap = set(), 0, [(0, 0)]
    while heap and len(seen) < n:
        w, u = heapq.heappop(heap)
        if u in seen:
            continue
        seen.add(u)
        total += w
        for item in adj[u]:
            heapq.heappush(heap, item)
    return total if len(seen) == n else -1`,
why:`Kruskal costs O(E log E) for the sort plus nearly O(1) per union-find call; Prim with a heap costs O(E log E) too. Both are greedy and both are correct because of the cut property: the cheapest edge leaving any group of nodes is always safe to take.`,
w:["Try every subset of n − 1 edges.","Greedy: always add the cheapest edge that doesn't close a cycle.",["Kruskal: sort by weight","take an edge only if find(u) != find(v)","Prim: skip heap entries for nodes already in the tree","connected only if n − 1 edges / n nodes"],"Sorting the edge tuples without a key, which sorts by u instead of weight."]});

P({id:"xb48",tp:"strings",c:"dsa.strmatch",t:"Fix KMP, the rolling hash and the repeated block",d:"E",pr:1,kind:"bug",
p:`<code>failure(p)</code> (correct) builds the KMP failure table. <code>kmp_all(text, p)</code> returns every start index of p in text, overlaps included ([] for an empty p). <code>rk_find(text, p)</code> does the same with a Rabin–Karp rolling hash, confirming each hash match by comparing strings. <code>repeated_block(s)</code> says whether s is some shorter string repeated two or more times. The code has three bugs. Find and fix them.`,
sig:"failure(p) / kmp_all(text, p) / rk_find(text, p) / repeated_block(s)",
st:R`def failure(p):
    f, k = [0] * len(p), 0
    for i in range(1, len(p)):
        while k and p[i] != p[k]:
            k = f[k - 1]
        if p[i] == p[k]:
            k += 1
        f[i] = k
    return f

def kmp_all(text, p):
    if not p:
        return []
    f, k, out = failure(p), 0, []
    for i, ch in enumerate(text):
        while k and ch != p[k]:
            k = f[k - 1]
        if ch == p[k]:
            k += 1
        if k == len(p):
            out.append(i - len(p) + 1)
            k = 0
    return out

def rk_find(text, p, base=256, mod=1000003):
    m = len(p)
    if m == 0 or m > len(text):
        return []
    high = pow(base, m - 1, mod)
    hp = ht = 0
    for i in range(m):
        hp = (hp * base + ord(p[i])) % mod
        ht = (ht * base + ord(text[i])) % mod
    out = []
    for i in range(len(text) - m + 1):
        if ht == hp and text[i:i + m] == p:
            out.append(i)
        if i + m < len(text):
            ht = (ht * base + ord(text[i + m])) % mod
    return out

def repeated_block(s):
    L = failure(s)[-1] if s else 0
    return len(s) % (len(s) - L) == 0 if s else False`,
T:[["kmp_all('abababa', 'aba')","[0, 2, 4]"],["kmp_all('aaaa', 'aa')","[0, 1, 2]"],["kmp_all('abc', '')","[]"],["rk_find('abracadabra', 'abra')","[0, 7]"],["rk_find('aaaa', 'aa')","[0, 1, 2]"],["repeated_block('abcabc')","True"],["repeated_block('abc')","False"]],
h:["After a full match, part of the pattern may already match the next occurrence.","Sliding the window must remove the character that leaves it.","A string with no border isn't a repetition."],
hz:["KMP never moves back in the text; after a full match it falls back along the failure table so overlapping matches are found. A rolling hash treats the window as a number in base 256: sliding means subtracting the leaving character times base^(m − 1), multiplying by the base, and adding the new character. A string is a repeated block when its longest border L is positive and len(s) − L divides len(s).","<code>kmp_all</code> resets k to 0 after a match, throwing away the overlap, so \"aaaa\" finds \"aa\" only at 0 and 2. <code>rk_find</code> never removes the old character, so after the first window the hash no longer matches any real window. <code>repeated_block</code> forgets L &gt; 0: with no border, len(s) − L is len(s), which always divides itself.","Fixes: <code>k = f[k - 1]</code>; <code>ht = ((ht - ord(text[i]) * high) * base + ord(text[i + m])) % mod</code>; <code>return L &gt; 0 and len(s) % (len(s) - L) == 0</code>."],
sol:R`def failure(p):
    f, k = [0] * len(p), 0
    for i in range(1, len(p)):
        while k and p[i] != p[k]:
            k = f[k - 1]
        if p[i] == p[k]:
            k += 1
        f[i] = k
    return f

def kmp_all(text, p):
    if not p:
        return []
    f, k, out = failure(p), 0, []
    for i, ch in enumerate(text):
        while k and ch != p[k]:
            k = f[k - 1]
        if ch == p[k]:
            k += 1
        if k == len(p):
            out.append(i - len(p) + 1)
            k = f[k - 1]
    return out

def rk_find(text, p, base=256, mod=1000003):
    m = len(p)
    if m == 0 or m > len(text):
        return []
    high = pow(base, m - 1, mod)
    hp = ht = 0
    for i in range(m):
        hp = (hp * base + ord(p[i])) % mod
        ht = (ht * base + ord(text[i])) % mod
    out = []
    for i in range(len(text) - m + 1):
        if ht == hp and text[i:i + m] == p:
            out.append(i)
        if i + m < len(text):
            ht = ((ht - ord(text[i]) * high) * base + ord(text[i + m])) % mod
    return out

def repeated_block(s):
    L = failure(s)[-1] if s else 0
    return L > 0 and len(s) % (len(s) - L) == 0`,
why:`KMP and Rabin–Karp both run in O(n + m) (Rabin–Karp on average, because collisions force extra comparisons). The fixes keep each idea honest: reuse the border after a match, keep the hash equal to the current window's hash, and require a real border before claiming a repetition.`,
w:["Compare the pattern at every position, restarting after each mismatch or match.","Keep what is already known: the border after a match, and the hash of the window as it slides.",["after a match, k = f[k − 1]","rolling hash: remove the old character times base^(m − 1)","then multiply by the base and add the new character","repetition needs L &gt; 0 and len(s) − L dividing len(s)"],"Resetting the pattern pointer to 0 after a match, which misses overlapping matches."]});

P({id:"xb49",tp:"dp",c:"dsa.knapsack",t:"0/1, unbounded, counting and partition (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Four knapsacks with one array each. <code>best_value(items, cap)</code>: items are <code>(weight, value)</code>, each usable once. <code>best_unbounded(items, cap)</code>: the same, but each item can be used any number of times. <code>count_combos(coins, amount)</code>: the number of coin combinations (order doesn't matter, unlimited coins) that make amount. <code>can_split(nums)</code>: can the numbers be split into two groups with equal sums? Fill the blanks.`,
sig:"best_value(items, cap) / best_unbounded(items, cap) / count_combos(coins, amount) / can_split(nums)",
st:R`def best_value(items, cap):
    dp = [0] * (cap + 1)
    for w, v in items:
        for c in range(cap, w - 1, ___):
            dp[c] = max(dp[c], dp[c - w] + v)
    return dp[cap]

def best_unbounded(items, cap):
    dp = [0] * (cap + 1)
    for w, v in items:
        for c in range(___, cap + 1):
            dp[c] = max(dp[c], dp[c - w] + v)
    return dp[cap]

def count_combos(coins, amount):
    dp = [___] + [0] * amount
    for c in coins:
        for a in range(c, amount + 1):
            dp[a] += dp[a - c]
    return dp[amount]

def can_split(nums):
    total = sum(nums)
    if total % 2:
        return False
    half = total // 2
    can = [True] + [False] * half
    for x in nums:
        for s in range(half, x - 1, -1):
            can[s] = can[s] or can[s - ___]
    return can[half]`,
T:[["best_value([(1, 1), (3, 4), (4, 5), (5, 7)], 7)","9"],["best_unbounded([(2, 3), (3, 5)], 7)","11"],["best_unbounded([(1, 1)], 3)","3"],["count_combos([1, 2, 5], 5)","4"],["count_combos([2], 3)","0"],["can_split([1, 5, 11, 5])","True"],["can_split([1, 2, 5])","False"]],
h:["Each item once: which way does the capacity loop go?","Unlimited copies: start at the item's own weight and go up.","There is exactly one way to make 0. A sum s is reachable with x if s − x was reachable before."],
hz:["The 1-D knapsack array dp[c] holds the best value (or a count, or True/False) for capacity c. The loop direction decides whether an item can be reused: downwards it can't, upwards it can. Counting replaces max with +, and dp[0] = 1 because the empty choice makes 0. Equal partition is subset sum with half the total as the target.","<code>best_value</code> must loop downwards so dp[c − w] is still the value before this item. <code>best_unbounded</code> loops upwards from w, so dp[c − w] may already contain this item. <code>count_combos</code> starts from one way to make 0. In <code>can_split</code>, s becomes reachable if s − x was reachable without x.","Blanks: <code>-1</code>; <code>w</code>; <code>1</code>; <code>x</code>."],
sol:R`def best_value(items, cap):
    dp = [0] * (cap + 1)
    for w, v in items:
        for c in range(cap, w - 1, -1):
            dp[c] = max(dp[c], dp[c - w] + v)
    return dp[cap]

def best_unbounded(items, cap):
    dp = [0] * (cap + 1)
    for w, v in items:
        for c in range(w, cap + 1):
            dp[c] = max(dp[c], dp[c - w] + v)
    return dp[cap]

def count_combos(coins, amount):
    dp = [1] + [0] * amount
    for c in coins:
        for a in range(c, amount + 1):
            dp[a] += dp[a - c]
    return dp[amount]

def can_split(nums):
    total = sum(nums)
    if total % 2:
        return False
    half = total // 2
    can = [True] + [False] * half
    for x in nums:
        for s in range(half, x - 1, -1):
            can[s] = can[s] or can[s - x]
    return can[half]`,
why:`One pattern, four variations: max for best value, + for counting, or for reachability; downwards for each item once, upwards for unlimited copies. All run in O(n · capacity). [1, 5, 11, 5] splits into {11} and {1, 5, 5}.`,
w:["Try every subset of items (2ⁿ).","One array over capacities, updated once per item.",["0/1: capacity loop downwards","unbounded: capacity loop upwards from w","counting: dp[0] = 1 and add","partition: target half the total, each number once"],"Looping upwards in a 0/1 knapsack, which quietly lets an item be used twice."]});

// ---------- hints for the existing problems ----------
// dsa.patterns
PX("zm18",{hz:["A variable sliding window with a dict of character counts.","Grow the window on the right. While it has more than k distinct characters, shrink it from the left, deleting a character from the dict when its count drops to 0. The window is then valid, so record its length.","counts = {}, left = best = 0. For right, ch: counts[ch] += 1; while len(counts) &gt; k: decrement s[left] (delete at 0), left += 1; best = max(best, right − left + 1)."]});
PX("zm19",{hz:["A monotonic stack of indexes whose warmer day hasn't come yet.","Temperatures on the stack are decreasing from bottom to top. A new, warmer day answers every waiting day that is colder than it: pop them and record the distance. Then the new day waits too.","ans = [0] * n; stack = []. For i, t: while stack and temps[stack[−1]] &lt; t: j = pop; ans[j] = i − j. Push i. Return ans."]});
PX("lx39",{hz:["A sliding window that moves one word at a time, run once for each starting offset 0..L − 1, with a Counter of the words needed.","Because all words have length L, cut the string into L-length chunks starting at each offset. Slide a window of whole words: add the chunk on the right; if it isn't a word at all, reset the window; if it appears too often, drop words from the left. When the window holds exactly k words, its start is an answer.","need = Counter(words). For off in range(L): left = off, have = Counter(), used = 0; for right in steps of L: w = chunk; if w not in need: reset after it; else add it, shrink while have[w] &gt; need[w]; if used == k: record left, then drop the leftmost word. Return sorted results."]});
PX("lx46",{hz:["An ordered list of (test, answer) rules checked on the lowercased description.","Order matters: \"sorted\" with \"pair\" must be checked before plain \"sorted\", and the first matching rule wins. A small helper that tests whether any of several phrases appear keeps each rule short. If nothing matches, the default is \"hash map\".","d = desc.lower(); has = lambda *ws: any(w in d for w in ws). Go through the rules in the given order and return the first answer whose test passes; otherwise return \"hash map\"."]});
PX("bdsa-patterns-1",{hz:["A set of the values seen so far.","For each x, the partner it needs is t − x. If that partner was seen earlier, a pair exists. Adding x only after checking stops an item pairing with itself.","seen = set(); for x in a: if t − x in seen: return True; seen.add(x). Return False."]});
PX("bdsa-patterns-2",{hz:["A sliding window that may contain at most k zeros.","Extend the window to the right, counting zeros. When there are more than k, move the left edge until one zero has left the window. Every valid window is a run of 1s after flipping its zeros.","left = zeros = best = 0. For right, x: zeros += x == 0; while zeros &gt; k: zeros −= a[left] == 0; left += 1; best = max(best, right − left + 1)."]});
PX("bdsa-patterns-3",{hz:["Prefix products from the left and suffix products from the right.","The product of all other items is (product of everything before i) × (product of everything after i). Fill the output with the prefix products in one pass, then multiply in the suffix products in a second pass from the right, with a running variable.","out = [1] * n; p = 1; for i: out[i] = p; p *= a[i]. s = 1; for i from n − 1 down: out[i] *= s; s *= a[i]. Return out."]});
PX("j1",{hz:["A JavaScript <code>Map</code> from value to index.","Walk the array once. For each number, its partner is target − nums[i]; if the map already has the partner, you've found the pair. Otherwise store the current number and its index.","const seen = new Map(); for each i: const partner = target − nums[i]; if (seen.has(partner)) return [seen.get(partner), i]; seen.set(nums[i], i). Return []."]});
PX("j2",{hz:["An array used as a stack, and an object mapping each closing bracket to its opening one.","Opening brackets are pushed. A closing bracket must match the most recent unmatched opening bracket, which is the top of the stack. At the end, nothing may be left open.","for (const ch of s): if ch is a closer: if stack.pop() !== pairs[ch] return false; else push ch. Return stack.length === 0."]});
PX("j3",{hz:["Recursion with <code>Array.isArray</code>.","Each element is either a plain value (keep it) or an array (flatten it with the same function and spread its result into the output).","const out = []; for (const x of arr) Array.isArray(x) ? out.push(...flatten(x)) : out.push(x); return out."]});
PX("j4",{hz:["A loop stepping by size, and <code>slice</code>.","<code>arr.slice(i, i + size)</code> takes up to size items starting at i; the last chunk is simply shorter.","const out = []; for (let i = 0; i &lt; arr.length; i += size) out.push(arr.slice(i, i + size)); return out."]});
PX("j5",{hz:["A <code>Set</code>, which keeps insertion order.","Building a Set from the array drops repeats but keeps the first occurrence of each value in its original position. Spreading it back gives an array.","return [...new Set(arr)];"]});
PX("j6",{hz:["An object used as a map from key to array.","Compute each item's key with fn, create an empty array for a key the first time you see it, and push the item.","const out = {}; for (const x of arr) { const key = fn(x); if (!out[key]) out[key] = []; out[key].push(x); } return out."]});
PX("j7",{hz:["Recursion over arrays and plain objects; primitives and null are returned as they are.","A deep copy must create new containers all the way down. Arrays map each element through the same function; objects copy each own key with a recursively cloned value.","If value is null or not an object, return it. If it's an array, return value.map(deepClone). Otherwise build a new object with deepClone(value[key]) for each key of Object.keys(value)."]});
PX("j8",{hz:["<code>fn.length</code> (the number of parameters) and a closure that collects arguments.","Return a function that keeps the arguments gathered so far. Once there are at least fn.length of them, call fn; otherwise return another function that adds more.","return function curried(...args) { if (args.length &gt;= fn.length) return fn(...args); return (...more) =&gt; curried(...args, ...more); };"]});
PX("j9",{hz:["A <code>Map</code> cache keyed by the arguments, turned into a string.","The returned function looks up the key; on a miss it calls fn once and stores the result. JSON.stringify(args) makes a key that works for several primitive arguments.","const cache = new Map(); return (...args) =&gt; { const key = JSON.stringify(args); if (!cache.has(key)) cache.set(key, fn(...args)); return cache.get(key); };"]});
PX("j10",{hz:["An object mapping each event name to an array of listener functions.","on adds a listener, off removes it (filter by identity), and emit calls every listener with the arguments and reports whether there were any. Copying the array before calling protects against listeners that remove themselves.","on: (listeners[event] ||= []).push(fn). off: listeners[event] = (listeners[event] || []).filter(f =&gt; f !== fn). emit: const fns = listeners[event] || []; fns.slice().forEach(f =&gt; f(...args)); return fns.length &gt; 0."]});
PX("j11",{hz:["A <code>for…of</code> loop over the string and an object of counts.","Each character's count starts at 0 the first time it's seen; <code>(out[ch] || 0) + 1</code> handles that in one expression.","const out = {}; for (const ch of str) out[ch] = (out[ch] || 0) + 1; return out."]});
PX("j12",{hz:["<code>Array.prototype</code> and <code>this</code> inside a regular function (not an arrow function).","Methods added to Array.prototype are available on every array; inside them, this is the array. Call the callback with (value, index, array), like the built-in map, and collect the results.","Array.prototype.myMap = function (callback) { const out = []; for (let i = 0; i &lt; this.length; i++) out.push(callback(this[i], i, this)); return out; };"]});

// dsa.fastslow
PX("dx3",{hz:["Floyd's cycle detection on the functional graph i → nums[i].","Values lie in 1..n but there are n + 1 indexes, so following i → nums[i] from 0 must eventually repeat. The repeated value is the node two arrows point to, which is exactly where the cycle starts.","Phase 1: slow = nums[slow], fast = nums[nums[fast]] until they meet. Phase 2: slow = 0; move both one step at a time until they meet; return that value."]});
PX("dx4",{hz:["Floyd's algorithm in three phases: meet, find the start (mu), measure the loop (lam).","After slow and fast meet inside the loop, a pointer restarted from x0 and one left at the meeting point, both moving one step, meet at the loop's start; count those steps for mu. Then walk around once from there to count lam.","slow, fast = f[x0], f[f[x0]]; advance until equal. mu = 0; slow = x0; while slow != fast: step both, mu += 1. lam = 1; fast = f[slow]; while fast != slow: fast = f[fast]; lam += 1. Return (mu, lam)."]});
PX("lx9",{hz:["A loop that moves slow 1 step and fast 2 steps per round, counting rounds.","Fast can only move if both its next node and the one after exist; otherwise the path ends and there is no meeting. Check for a meeting after moving, not before (they start on the same node).","slow = fast = start; rounds = 0. While fast in nxt and nxt[fast] in nxt: move both; rounds += 1; if slow == fast: return rounds. Return −1."]});
PX("lx40",{hz:["Fast and slow pointers from every start, stopping as soon as a jump goes the other way.","A valid loop must keep one direction and have length greater than 1. From each start, record the direction; move slow one jump and fast two, checking the direction at every landing. If they meet, make sure the loop isn't a single index jumping to itself.","nxt(i) = (i + nums[i]) % n. For each start: forward = nums[start] &gt; 0; loop: move slow and fast (two single jumps), breaking if any landing has the other sign; if slow == fast: return True unless nxt(slow) == slow. Return False."]});
PX("bdsa-fastslow-1",{hz:["<code>divmod(n, 10)</code> to peel off the last digit.","Repeatedly take the last digit, add its square, and drop it from n until n is 0.","s = 0; while n: n, d = divmod(n, 10); s += d * d. Return s."]});
PX("bdsa-fastslow-2",{hz:["Fast and slow pointers over the step function.","Following step either reaches 1 (and stays there) or falls into a loop without 1. Moving fast two steps and slow one step, either fast hits 1 or the two meet inside a loop.","slow, fast = n, step(n); while fast != 1 and slow != fast: slow = step(slow); fast = step(step(fast)). Return fast == 1."]});
PX("bdsa-fastslow-3",{hz:["A meeting point inside the loop, then one lap around it.","Every sequence eventually cycles (1 → 1 has length 1). Once slow and fast meet, they're inside the loop; walking from there until you come back counts its length.","slow, fast = step(n), step(step(n)); while slow != fast: advance them. length = 1; cur = step(slow); while cur != slow: cur = step(cur); length += 1. Return length."]});

// dsa.quickselect
PX("dx5",{hz:["Quickselect with a three-way split around a pivot.","After splitting into less, equal and greater, the k-th smallest is in less (k ≤ len(less)), is the pivot (k within the equal part), or is in greater with k reduced by len(less) + len(equal). Only one side is searched, so the average cost is O(n).","pivot = a random item; less, equal = filtered lists; if k ≤ len(less): recurse on less; elif k ≤ len(less) + len(equal): return pivot; else recurse on greater with k − len(less) − len(equal)."]});
PX("dx6",{hz:["A select(nums, k) helper (quickselect), called once or twice.","For odd n the median is the (n // 2 + 1)-th smallest. For even n it's the average of the (n // 2)-th and (n // 2 + 1)-th smallest, returned as a float.","Write select as quickselect with a three-way split. median: if n is odd return select(nums, n // 2 + 1); else return (select(nums, n // 2) + select(nums, n // 2 + 1)) / 2."]});
PX("lx10",{hz:["Lomuto partition: the pivot at the end, a boundary i, and one sweep.","After moving the pivot to the end, i marks where the next smaller item should go. Each item smaller than the pivot is swapped to position i and i moves on. Finally the pivot is swapped into position i, its sorted position.","Copy a; swap a[p] with a[−1]; pivot = a[−1]; i = 0. For j in range(len(a) − 1): if a[j] &lt; pivot: swap a[i], a[j]; i += 1. Swap a[i], a[−1]. Return (a, i)."]});
PX("lx41",{hz:["The median split: the smaller half goes into the even positions and the larger half into the odd positions, both taken from the back.","Every odd position must beat both neighbours. Placing the larger half (in decreasing order) at the odd positions and the smaller half (in decreasing order) at the even positions keeps equal middle values apart. Sorting is the simplest way to get the halves (quickselect gives the median in O(n)).","s = sorted(nums); half = (len + 1) // 2; out[::2] = s[:half][::−1]; out[1::2] = s[half:][::−1]. Return out."]});
PX("bdsa-quickselect-1",{hz:["Three list comprehensions, one per comparison.","Filtering keeps the original order inside each list. Items equal to the pivot go in the middle list, so duplicates are handled.","Return ([x for x in a if x &lt; pivot], [x for x in a if x == pivot], [x for x in a if x &gt; pivot])."]});
PX("bdsa-quickselect-2",{hz:["split3 plus recursion into one part only.","With the middle item as the pivot, split the list. If k is within less, recurse there; if it falls within the equal part, the pivot is the answer; otherwise recurse into greater with k minus the sizes of the two parts before it.","pivot = a[len(a) // 2]; less, equal, greater = split3(a, pivot); compare k with len(less) and len(less) + len(equal) and recurse or return accordingly."]});
PX("bdsa-quickselect-3",{hz:["kth over the squared distances, then a filter.","The k-th smallest squared distance is the cut-off: every point with a smaller distance is in, and points exactly at the cut-off fill the remaining places. Sorting only the chosen k points by (distance, point) gives the required order.","d(p) = x² + y². cut = kth([d(p) for p in points], k). Take points with d &lt; cut, then add points with d == cut until you have k. Return them sorted by (d(p), p)."]});

// dsa.twoheaps
PX("dx7",{hz:["A sorted window kept with <code>bisect</code> (or two heaps with lazy deletion).","When the window slides, remove the item leaving (find it with bisect_left and delete it) and insert the item arriving with insort. The median is the middle item, or the average of the two middle items for even k. Deleting from a list is O(k), so this is O(n · k); two heaps with lazy deletion give O(n log k).","win = sorted(nums[:k]); record the median. For i from k: delete nums[i − k] from win; insort nums[i]; record the median (as a float)."]});
PX("dx8",{hz:["Projects sorted by required capital, and a max-heap of profits you can afford.","Before each choice, move every project whose capital requirement is ≤ your current capital into the heap. Then take the most profitable one. If nothing is affordable, stop early.","Sort zip(capital, profits). For each of k rounds: push −profit of every newly affordable project; if the heap is empty, break; w −= heappop(heap). Return w."]});
PX("lx11",{hz:["<code>bisect.insort</code> to keep a sorted list, and the middle index.","After each insert, the median of n items is s[n // 2] for odd n, or the average of s[n // 2 − 1] and s[n // 2] for even n. Insertion is O(n) because items shift, which is why two heaps are better for long streams.","s = []; for x in stream: insort(s, x); n = len(s); append float(s[n // 2]) if n is odd else (s[n // 2 − 1] + s[n // 2]) / 2."]});
PX("lx17",{hz:["Tasks sorted by enqueue time, and a min-heap of available tasks keyed by (duration, index).","Whenever the CPU is free, add every task that has arrived by now to the heap and run the shortest one; time advances by its duration. If nothing is available, jump time forward to the next arrival.","order = indexes sorted by enqueue time; now = 0. While not all done: if the heap is empty and the next task arrives after now, set now to its arrival; push all arrived tasks as (duration, index); pop one, record its index, now += duration."]});
PX("bdsa-twoheaps-1",{hz:["A max-heap of the lower half (negated) and a min-heap of the upper half.","Push each number into the lower half, move the lower half's largest into the upper half, and move one back if the upper half got bigger. Then the median is the lower top (odd count) or the average of both tops.","For x: heappush(low, −x); heappush(high, −heappop(low)); if len(high) &gt; len(low): heappush(low, −heappop(high)). Append float(−low[0]) or (−low[0] + high[0]) / 2."]});
PX("bdsa-twoheaps-2",{hz:["A max-heap of the lower half and a min-heap of the upper half, plus a running sum for each.","Every time a number enters or leaves a heap, update that heap's sum: add it when pushed, subtract it when popped. After rebalancing, the two sums describe the lower and upper halves.","Keep ls and hs. On each push/pop between low and high, adjust the sums by the value moved. After each insert, append (ls, hs)."]});
PX("bdsa-twoheaps-3",{hz:["the given medians, shifted by one index.","The median of everything before index i is medians(stream)[i − 1]. Compute the medians once, then compare each value with factor times the previous median.","m = medians(stream). Return [i for i in range(1, len(stream)) if stream[i] &gt; factor * m[i − 1]]."]});

// dsa.shortest
PX("dx9",{hz:["Bellman–Ford limited to k + 1 rounds, each relaxing from a copy.","After round r, the distances are the cheapest prices using at most r flights. Reading from the previous round's list and writing into a new one stops a single round from chaining two flights.","dist = [inf] * n; dist[src] = 0. Repeat k + 1 times: new = dist[:]; for (u, v, p): if dist[u] + p &lt; new[v]: new[v] = dist[u] + p; dist = new. Return dist[dst] or −1 if infinite."]});
PX("dx10",{hz:["Floyd–Warshall for all-pairs distances, then counting per city.","Fill an n × n table with direct road lengths (0 on the diagonal, infinity elsewhere; keep the shorter of parallel roads). Try every city m as a stopover for every pair. Then, for each city, count how many others are within the limit, and pick the smallest count, preferring the larger city number on ties.","Initialise d; for m, i, j: d[i][j] = min(d[i][j], d[i][m] + d[m][j]). For i in order: cnt = number of j != i with d[i][j] ≤ limit; if cnt ≤ best: best, ans = cnt, i. Return ans."]});
PX("lx12",{hz:["A copy of the distances, and relaxing every edge from the old values.","One round looks at each edge once and lowers the target's distance if going through the edge is cheaper. Reading from the original list and writing into the copy means one round extends paths by at most one edge.","new = dist[:]; for (u, v, w): if dist[u] + w &lt; new[v]: new[v] = dist[u] + w. Return new."]});
PX("lx42",{hz:["Dijkstra where a path's cost is the highest cell time along it, not the sum.","Extending a path to a neighbour costs max(current time, the neighbour's time); that never makes a path cheaper, so Dijkstra still works. The first time the bottom-right cell is popped, its time is the answer.","best = {(0, 0): grid[0][0]}; heap = [(grid[0][0], 0, 0)]. Pop (t, r, c); return t at the goal; skip stale entries; for each neighbour: nt = max(t, grid[nr][nc]); if better, record and push."]});
PX("bdsa-shortest-1",{hz:["Relaxing every directed edge, n − 1 times.","A shortest path without cycles has at most n − 1 edges, and each round makes at least one more edge of it correct, even with negative weights. Unreachable nodes keep infinity.","dist = [inf] * n; dist[src] = 0. Repeat n − 1 times: for (u, v, w): if dist[u] + w &lt; dist[v]: dist[v] = dist[u] + w. Return dist."]});
PX("bdsa-shortest-2",{hz:["Bellman–Ford started with every distance at 0, plus one extra check.","Starting all nodes at 0 is like adding a source connected to every node, so a negative cycle anywhere is found. After n − 1 rounds no distance can improve unless a negative cycle exists.","dist = [0] * n; run n − 1 rounds of relaxation; return any(dist[u] + w &lt; dist[v] for (u, v, w) in edges)."]});
PX("bdsa-shortest-3",{hz:["k + 1 rounds of relaxation, each reading from the previous round's prices.","k stops means at most k + 1 flights. Round r must only extend paths found in round r − 1, so copy the list at the start of each round and read from the old one.","dist = [inf] * n; dist[src] = 0. Repeat k + 1 times: new = dist[:]; relax each flight from dist into new; dist = new. Return dist[dst] if finite else −1."]});
// dsa.mst
PX("dx11",{hz:["Prim's algorithm with an array of the cheapest connection to each point (O(n²), no edge list).","Every pair of points could be connected, so the graph is dense. Start with point 0; each round add the outside point with the smallest best[] value and lower the best[] of the remaining points using their distance to the newly added one.","best = [inf] * n; best[0] = 0; in_tree = [False] * n. Repeat n times: u = outside point with the smallest best; mark it; total += best[u]; for every outside v: best[v] = min(best[v], Manhattan distance from u to v). Return total."]});
PX("dx12",{hz:["Kruskal: sort the edges by weight and use union-find.","Taking edges from lightest to heaviest and skipping any that would close a cycle builds a minimum spanning tree. If fewer than n − 1 edges get used, some node was never connected.","parent = list(range(n)); find with path halving. For (u, v, w) sorted by w: if find(u) != find(v): union, total += w, used += 1. Return total if used == n − 1 else −1."]});
PX("lx13",{hz:["Two checks: exactly n − 1 edges, and everything reachable from node 0.","A graph with n − 1 edges is a tree exactly when it's connected (then it can't have a cycle). Count the edges first, then run a DFS or BFS from 0 and see whether every node was reached.","If len(edges) != n − 1: return False. Build adjacency lists; DFS from 0 with a seen set. Return len(seen) == n."]});
PX("lx43",{hz:["The MST weight, then a rerun of Kruskal with each edge left out.","An edge is critical if, without it, the best total gets larger or the graph can't be spanned. Sorting the edge indexes once by weight lets every rerun skip one index cheaply.","order = indexes sorted by weight. mst(skip) runs Kruskal over order, ignoring skip, and returns the total or infinity if disconnected. base = mst(None). Return [i for i in range(len(edges)) if mst(i) &gt; base]."]});
PX("bdsa-mst-1",{hz:["Kruskal's algorithm with union-find.","Sort the edges by weight. An edge whose ends are already in the same group would close a cycle; otherwise take it and merge the groups. A connected graph ends with n − 1 edges taken.","Sort by weight; for each edge: if find(u) != find(v): union, add the weight, count it. Return the total if the count is n − 1, else −1."]});
PX("bdsa-mst-2",{hz:["Kruskal's loop, recording each edge it takes.","Because the weights are distinct, the order in which Kruskal takes edges is fixed, so the list is unique. Append (u, v, w) at the moment an edge joins two groups.","Sort the edges by weight and use union-find; when an edge joins two groups, append it to a list. Return the list."]});
PX("bdsa-mst-3",{hz:["Prim's algorithm with an array of best connection costs (dense graph, no edge list).","Start from point 0. Each round, add the outside point that is cheapest to connect, then update the other outside points with their distance to it. The sum of the chosen costs is the answer.","best = [inf] * n; best[0] = 0; in_tree = set(). Repeat n times: pick the cheapest outside point u; add best[u]; update best[v] for outside v with the Manhattan distance to u. Return the total."]});

// dsa.strmatch
PX("dx13",{hz:["The KMP failure table and one left-to-right scan of the text.","Build lps for the pattern. While scanning the text, a mismatch falls back to lps[j − 1] instead of restarting, so the text pointer never moves backwards. When j reaches the pattern length, a match ends at i.","If not pattern: return 0. Build lps. j = 0; for i, ch in text: while j and ch != pattern[j]: j = lps[j − 1]; if ch == pattern[j]: j += 1; if j == m: return i − m + 1. Return −1."]});
PX("dx14",{hz:["A rolling hash of 2 bits per letter, and two sets (seen hashes, repeated strings).","A 10-letter window over A, C, G, T fits in 20 bits. Shift in the new letter's code and mask to 20 bits to drop the letter that left: O(1) per window, and no collisions. The first time a hash repeats, record the substring.","code = {A: 0, C: 1, G: 2, T: 3}; mask = (1 &lt;&lt; 20) − 1. For i, ch: h = ((h &lt;&lt; 2) | code[ch]) &amp; mask; once i ≥ 9: if h in seen: add s[i − 9:i + 1] to found; else add h to seen. Return sorted(found)."]});
PX("lx14",{hz:["Slicing and comparing at every start position.","Positions 0 to len(text) − len(p) are possible starts. Checking each one with a slice finds overlapping matches automatically. An empty pattern returns [] by definition here.","If not p: return []. m = len(p). Return [i for i in range(len(text) − m + 1) if text[i:i + m] == p]."]});
PX("lx44",{hz:["The KMP failure table of s + \"#\" + reversed(s).","The last value of that table is the length of the longest prefix of s that equals a suffix of reversed(s), which is the longest palindromic prefix of s. The \"#\" stops a match from running across the middle. Whatever comes after that prefix must be mirrored in front.","t = s + \"#\" + s[::−1]; build its failure table f. keep = f[−1] (0 for an empty s). Return s[keep:][::−1] + s."]});
PX("bdsa-strmatch-1",{hz:["Matching the pattern against itself with a pointer k (the current border length).","At position i, try to extend the current border: if p[i] == p[k], the border grows by one. On a mismatch, fall back to the next shorter border, f[k − 1], and try again, until k is 0.","f = [0] * len(p); k = 0. For i from 1: while k and p[i] != p[k]: k = f[k − 1]; if p[i] == p[k]: k += 1; f[i] = k. Return f."]});
PX("bdsa-strmatch-2",{hz:["The failure table plus a single scan of the text.","k is how many pattern characters currently match. On a mismatch k falls back along the table; on a match it grows. When k reaches len(p), record a match and fall back to f[k − 1] so overlapping matches are still found.","If not p: return []. f = failure(p); k = 0. For i, ch: while k and ch != p[k]: k = f[k − 1]; if ch == p[k]: k += 1; if k == len(p): append i − len(p) + 1; k = f[k − 1]."]});
PX("bdsa-strmatch-3",{hz:["The last value of the failure table, L = failure(s)[−1].","If s is a block repeated several times, its longest border is everything except one block, so len(s) − L is the block length. The answer is True when L &gt; 0 and that block length divides len(s).","L = failure(s)[−1]. Return L &gt; 0 and len(s) % (len(s) − L) == 0."]});

// dsa.knapsack
PX("dx15",{hz:["Unbounded knapsack counting: dp[a] = number of combinations making a, coins in the outer loop.","Processing one coin at a time means each combination is built in a fixed coin order, so 1 + 2 and 2 + 1 are counted once. Looping the amount upwards lets the same coin be used again.","dp = [1] + [0] * amount. For c in coins: for a from c to amount: dp[a] += dp[a − c]. Return dp[amount]."]});
PX("dx16",{hz:["Turning signs into a subset: the plus group must sum to (total + target) / 2.","If P is the plus group's sum, then P − (total − P) = target, so P = (total + target) / 2. If that isn't a whole number or |target| &gt; total, there are no ways. Otherwise count the subsets with sum P: a 0/1 knapsack with + instead of max.","If abs(target) &gt; total or (total + target) is odd: return 0. want = (total + target) // 2; dp = [1] + [0] * want; for x: for s from want down to x: dp[s] += dp[s − x]. Return dp[want]."]});
PX("lx15",{hz:["A boolean list can[a] for amounts 0..amount, with can[0] = True.","An amount a can be made if, for some coin c ≤ a, the amount a − c can be made. Filling the list from small to large means those smaller answers are ready.","can = [True] + [False] * amount. For a from 1: can[a] = any(c ≤ a and can[a − c] for c in coins). Return can[amount]."]});
PX("lx45",{hz:["A 2-D knapsack count: dp[m][p] = number of crime subsets using m members with profit p (profit capped at min_profit).","Each crime is used at most once, so loop members downwards. Profit above min_profit is all equally good, so cap it at min_profit; then the answer is the sum of dp[m][min_profit] over all m. Take everything modulo 10⁹ + 7.","dp[0][0] = 1. For each crime (g, pr): for m from n down to g: for p from min_profit down to 0: q = min(min_profit, p + pr); dp[m][q] += dp[m − g][p] (mod). Return the sum of dp[m][min_profit] for all m (mod)."]});
PX("bdsa-knapsack-1",{hz:["A 1-D list dp[c] = the best value with capacity c, with the capacity loop going downwards.","For each item, each capacity c ≥ w may skip it (dp[c]) or take it (dp[c − w] + v). Going downwards means dp[c − w] hasn't been updated for this item yet, so it's used at most once.","dp = [0] * (cap + 1). For (w, v): for c from cap down to w: dp[c] = max(dp[c], dp[c − w] + v). Return dp[cap]."]});
PX("bdsa-knapsack-2",{hz:["The full 2-D table t[i][c], and a walk back from t[n][cap].","t[i][c] is the best value using the first i items. Walking back from the last item: if t[i][c] differs from t[i − 1][c], item i − 1 must have been taken, so record it and subtract its weight from c.","Fill t with t[i][c] = max(t[i − 1][c], t[i − 1][c − w] + v when c ≥ w). Then c = cap; for i from n down to 1: if t[i][c] != t[i − 1][c]: record i − 1; c −= its weight. Return the indexes sorted."]});
PX("bdsa-knapsack-3",{hz:["Subset sum with target half of the total.","If the total is odd, equal halves are impossible. Otherwise the question is whether some numbers add up to total // 2; a boolean 0/1 knapsack answers it, with the loop going downwards so each number is used once.","If sum(a) is odd: return False. half = sum(a) // 2; can = [True] + [False] * half; for x: for s from half down to x: can[s] = can[s] or can[s − x]. Return can[half]."]});
}
