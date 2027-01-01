// Data structures and algorithms (continued): exercises for the later DSA lessons. The hints are in content/hints/.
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

// ---------- hints for the JavaScript problems in content/dsa-c.js, which the page leaves out ----------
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
}
