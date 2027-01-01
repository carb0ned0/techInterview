// ==== dsa.math ====
HZ("xb40",
"Euclid: gcd(a, b) = gcd(b, a mod b), ending when b is 0. The sieve crosses out multiples of each prime starting at p². <code>n % 10</code> is the last digit and <code>n // 10</code> removes it. Fast power squares the base and halves the exponent, multiplying the result in whenever the current lowest bit of e is 1.",
"Each of the four blanks is one operator or expression from those rules: the remainder in Euclid's step, the first multiple worth crossing out, the last digit, and the halving of the exponent (a right shift by one).",
"Blanks: <code>%</code>; <code>p * p</code>; <code>%</code>; <code>&gt;&gt;</code> (so the line reads <code>e &gt;&gt;= 1</code>).");
HZ("mb5",
"Euclid's algorithm with remainders.",
"Replace (a, b) by (b, a % b) until b is 0; the remaining a is the greatest common divisor. It takes O(log min(a, b)) steps.",
"While b: a, b = b, a % b. Return a.");
HZ("bdsa-math-1",
"Euclid's step: gcd(a, b) = gcd(b, a % b).",
"The remainder keeps shrinking, and any common divisor of a and b also divides a % b. When b reaches 0, a is the answer.",
"While b: a, b = b, a % b. Return a.");
HZ("bdsa-math-2",
"lcm(a, b) = a × b // gcd(a, b), applied across the list.",
"The LCM of a list can be built up one number at a time: lcm(lcm(x1, x2), x3), and so on. Start from 1, which is the answer for an empty list.",
"r = 1; for x in nums: r = r * x // gcd(r, x). Return r.");
HZ("mb7",
"Base 26 with digits 1–26 instead of 0–25, so subtract 1 before each step.",
"Columns go A–Z, then AA. There's no zero digit, so shift n down by one before taking n % 26 to get the letter, then divide by 26. Letters come out from last to first.",
"out = []; while n: n −= 1; out.append(chr(ord(\"A\") + n % 26)); n //= 26. Return the reversed letters joined.");
HZ("mb4",
"Reversing the digits of abs(x), restoring the sign, then checking the 32-bit range.",
"Python integers never overflow, so the range check has to be explicit: the result must lie between −2³¹ and 2³¹ − 1, otherwise return 0.",
"sign = −1 if x &lt; 0 else 1; r = sign * int(str(abs(x))[::-1]); return r if −2**31 ≤ r ≤ 2**31 − 1 else 0.");
HZ("mb11",
"Counting factors of 5 in n!: n // 5 + n // 25 + n // 125 + …",
"Each trailing zero needs a factor 10 = 2 × 5, and factors of 2 are more plentiful, so count the 5s. Multiples of 25 give a second 5, multiples of 125 a third, and so on.",
"count = 0; while n: n //= 5; count += n. Return count.");
HZ("mb10",
"A table of values from large to small, including the subtractive pairs (900 CM, 400 CD, 90 XC, 40 XL, 9 IX, 4 IV).",
"Greedy works for Roman numerals: take as many of the largest symbol as fit, then move to the next. Including the subtractive pairs in the table handles 4s and 9s without special cases.",
"For (value, symbol) in the table: count, num = divmod(num, value); append symbol * count. Return the joined string.");
HZ("mb6",
"The Sieve of Eratosthenes over numbers below n.",
"Mark everything as prime, then for each prime p with p × p &lt; n cross out its multiples starting at p × p. Count what remains. Careful: the question asks for primes strictly less than n.",
"If n &lt; 3: return 0. is_prime = [True] * n; set 0 and 1 False; for p while p * p &lt; n: if prime, cross out range(p * p, n, p). Return sum(is_prime).");
HZ("mb8",
"Repeating the digit-square sum, and a set to detect a loop.",
"The sequence either reaches 1 or falls into a cycle that never contains 1. Remembering every number seen detects the cycle. (Floyd's fast and slow pointers work too, with O(1) memory.)",
"seen = set(); while n != 1 and n not in seen: add n; n = sum of int(d) ** 2 for each digit d. Return n == 1.");
HZ("bdsa-math-3",
"The Sieve of Eratosthenes: a list of booleans and crossing out multiples from p × p.",
"Every composite number has a prime factor ≤ its square root, so crossing out multiples of each prime p with p × p ≤ n finds them all. Smaller multiples were already crossed out by smaller primes.",
"If n &lt; 2: return []. is_p = [True] * (n + 1); mark 0 and 1 False. For p while p * p ≤ n: if is_p[p], cross out p*p, p*p + p, … ≤ n. Return the indexes still True.");
HZ("lx37",
"Counting position by position: for the place value p (1, 10, 100, …), split n into high, current digit and low.",
"At position p, the digit 1 cycles every 10p numbers, appearing p times per cycle. high full cycles give high × p ones. Then the current digit decides the partial cycle: 0 adds nothing, 1 adds low + 1, and 2–9 add a full p.",
"total = 0, p = 1. While p ≤ n: high = n // (10p), cur = (n // p) % 10, low = n % p; add high × p, plus low + 1 if cur == 1, or p if cur ≥ 2; p *= 10.");
// ==== dsa.patterns ====
HZ("xb42",
"Two pointers on a sorted list move inwards depending on whether the sum is too small or too big. A sliding window keeps the last position of each character and jumps its left edge past a repeat. A monotonic stack keeps indexes still waiting for a bigger item.",
"In <code>pair_sorted</code>, a sum that's too small needs a bigger left value, so i moves right. In <code>longest_unique</code>, if ch was seen inside the window, the window must start one past that position (the <code>&gt;= left</code> check ignores copies already outside, as in \"abba\"). In <code>next_greater</code>, the new item answers every waiting item that is strictly smaller, then waits itself.",
"Blanks: <code>+</code> (so it reads <code>i += 1</code>); <code>1</code>; <code>&lt;</code>; <code>i</code>.");
HZ("zm18",
"A variable sliding window with a dict of character counts.",
"Grow the window on the right. While it has more than k distinct characters, shrink it from the left, deleting a character from the dict when its count drops to 0. The window is then valid, so record its length.",
"counts = {}, left = best = 0. For right, ch: counts[ch] += 1; while len(counts) &gt; k: decrement s[left] (delete at 0), left += 1; best = max(best, right − left + 1).");
HZ("bdsa-patterns-1",
"A set of the values seen so far.",
"For each x, the partner it needs is t − x. If that partner was seen earlier, a pair exists. Adding x only after checking stops an item pairing with itself.",
"seen = set(); for x in a: if t − x in seen: return True; seen.add(x). Return False.");
HZ("bdsa-patterns-2",
"A sliding window that may contain at most k zeros.",
"Extend the window to the right, counting zeros. When there are more than k, move the left edge until one zero has left the window. Every valid window is a run of 1s after flipping its zeros.",
"left = zeros = best = 0. For right, x: zeros += x == 0; while zeros &gt; k: zeros −= a[left] == 0; left += 1; best = max(best, right − left + 1).");
HZ("bdsa-patterns-3",
"Prefix products from the left and suffix products from the right.",
"The product of all other items is (product of everything before i) × (product of everything after i). Fill the output with the prefix products in one pass, then multiply in the suffix products in a second pass from the right, with a running variable.",
"out = [1] * n; p = 1; for i: out[i] = p; p *= a[i]. s = 1; for i from n − 1 down: out[i] *= s; s *= a[i]. Return out.");
HZ("lx46",
"An ordered list of (test, answer) rules checked on the lowercased description.",
"Order matters: \"sorted\" with \"pair\" must be checked before plain \"sorted\", and the first matching rule wins. A small helper that tests whether any of several phrases appear keeps each rule short. If nothing matches, the default is \"hash map\".",
"d = desc.lower(); has = lambda *ws: any(w in d for w in ws). Go through the rules in the given order and return the first answer whose test passes; otherwise return \"hash map\".");
HZ("zm19",
"A monotonic stack of indexes whose warmer day hasn't come yet.",
"Temperatures on the stack are decreasing from bottom to top. A new, warmer day answers every waiting day that is colder than it: pop them and record the distance. Then the new day waits too.",
"ans = [0] * n; stack = []. For i, t: while stack and temps[stack[−1]] &lt; t: j = pop; ans[j] = i − j. Push i. Return ans.");
HZ("lx39",
"A sliding window that moves one word at a time, run once for each starting offset 0..L − 1, with a Counter of the words needed.",
"Because all words have length L, cut the string into L-length chunks starting at each offset. Slide a window of whole words: add the chunk on the right; if it isn't a word at all, reset the window; if it appears too often, drop words from the left. When the window holds exactly k words, its start is an answer.",
"need = Counter(words). For off in range(L): left = off, have = Counter(), used = 0; for right in steps of L: w = chunk; if w not in need: reset after it; else add it, shrink while have[w] &gt; need[w]; if used == k: record left, then drop the leftmost word. Return sorted results.");
// ==== dsa.fastslow ====
HZ("xb43",
"Floyd's method: slow moves one step and fast two each round. They meet only if there's a loop. Walking once around from the meeting point measures the loop. When fast runs off the end, slow is in the middle.",
"<code>has_cycle</code> compares the pointers before moving them, so they \"meet\" on the very first check. <code>cycle_length</code> starts counting at 0 although it has already taken one step (nxt[slow]), so a loop of 3 reports 2. <code>middle</code> moves fast only one step per round, so slow and fast move together and slow ends at the last node.",
"Fixes: move <code>if slow == fast: return True</code> after the two moves; <code>length, cur = 1, nxt[slow]</code>; <code>fast = nxt.get(nxt[fast])</code>.");
HZ("bdsa-fastslow-1",
"<code>divmod(n, 10)</code> to peel off the last digit.",
"Repeatedly take the last digit, add its square, and drop it from n until n is 0.",
"s = 0; while n: n, d = divmod(n, 10); s += d * d. Return s.");
HZ("bdsa-fastslow-2",
"Fast and slow pointers over the step function.",
"Following step either reaches 1 (and stays there) or falls into a loop without 1. Moving fast two steps and slow one step, either fast hits 1 or the two meet inside a loop.",
"slow, fast = n, step(n); while fast != 1 and slow != fast: slow = step(slow); fast = step(step(fast)). Return fast == 1.");
HZ("lx9",
"A loop that moves slow 1 step and fast 2 steps per round, counting rounds.",
"Fast can only move if both its next node and the one after exist; otherwise the path ends and there is no meeting. Check for a meeting after moving, not before (they start on the same node).",
"slow = fast = start; rounds = 0. While fast in nxt and nxt[fast] in nxt: move both; rounds += 1; if slow == fast: return rounds. Return −1.");
HZ("dx3",
"Floyd's cycle detection on the functional graph i → nums[i].",
"Values lie in 1..n but there are n + 1 indexes, so following i → nums[i] from 0 must eventually repeat. The repeated value is the node two arrows point to, which is exactly where the cycle starts.",
"Phase 1: slow = nums[slow], fast = nums[nums[fast]] until they meet. Phase 2: slow = 0; move both one step at a time until they meet; return that value.");
HZ("dx4",
"Floyd's algorithm in three phases: meet, find the start (mu), measure the loop (lam).",
"After slow and fast meet inside the loop, a pointer restarted from x0 and one left at the meeting point, both moving one step, meet at the loop's start; count those steps for mu. Then walk around once from there to count lam.",
"slow, fast = f[x0], f[f[x0]]; advance until equal. mu = 0; slow = x0; while slow != fast: step both, mu += 1. lam = 1; fast = f[slow]; while fast != slow: fast = f[fast]; lam += 1. Return (mu, lam).");
HZ("bdsa-fastslow-3",
"A meeting point inside the loop, then one lap around it.",
"Every sequence eventually cycles (1 → 1 has length 1). Once slow and fast meet, they're inside the loop; walking from there until you come back counts its length.",
"slow, fast = step(n), step(step(n)); while slow != fast: advance them. length = 1; cur = step(slow); while cur != slow: cur = step(cur); length += 1. Return length.");
HZ("lx40",
"Fast and slow pointers from every start, stopping as soon as a jump goes the other way.",
"A valid loop must keep one direction and have length greater than 1. From each start, record the direction; move slow one jump and fast two, checking the direction at every landing. If they meet, make sure the loop isn't a single index jumping to itself.",
"nxt(i) = (i + nums[i]) % n. For each start: forward = nums[start] &gt; 0; loop: move slow and fast (two single jumps), breaking if any landing has the other sign; if slow == fast: return True unless nxt(slow) == slow. Return False.");
// ==== dsa.quickselect ====
HZ("xb44",
"After a partition the pivot sits at its sorted position p. If p is k − 1, it's the answer; otherwise only one side can contain position k − 1. \"k largest\" is the same as everything from the (n − k + 1)-th smallest up.",
"In <code>partition</code>, i marks where the next smaller item goes, so it moves one place each time. In <code>kth_smallest</code>, if p is too small the answer is to the right (start at p + 1); if too big, to the left (end at p − 1). <code>top_k</code> takes every value above the cut-off plus as many copies of the cut-off as needed, then sorts those k values in decreasing order.",
"Blanks: <code>1</code>; <code>1</code>; <code>p - 1</code>; <code>True</code>.");
HZ("bdsa-quickselect-1",
"Three list comprehensions, one per comparison.",
"Filtering keeps the original order inside each list. Items equal to the pivot go in the middle list, so duplicates are handled.",
"Return ([x for x in a if x &lt; pivot], [x for x in a if x == pivot], [x for x in a if x &gt; pivot]).");
HZ("lx10",
"Lomuto partition: the pivot at the end, a boundary i, and one sweep.",
"After moving the pivot to the end, i marks where the next smaller item should go. Each item smaller than the pivot is swapped to position i and i moves on. Finally the pivot is swapped into position i, its sorted position.",
"Copy a; swap a[p] with a[−1]; pivot = a[−1]; i = 0. For j in range(len(a) − 1): if a[j] &lt; pivot: swap a[i], a[j]; i += 1. Swap a[i], a[−1]. Return (a, i).");
HZ("dx5",
"Quickselect with a three-way split around a pivot.",
"After splitting into less, equal and greater, the k-th smallest is in less (k ≤ len(less)), is the pivot (k within the equal part), or is in greater with k reduced by len(less) + len(equal). Only one side is searched, so the average cost is O(n).",
"pivot = a random item; less, equal = filtered lists; if k ≤ len(less): recurse on less; elif k ≤ len(less) + len(equal): return pivot; else recurse on greater with k − len(less) − len(equal).");
HZ("dx6",
"A select(nums, k) helper (quickselect), called once or twice.",
"For odd n the median is the (n // 2 + 1)-th smallest. For even n it's the average of the (n // 2)-th and (n // 2 + 1)-th smallest, returned as a float.",
"Write select as quickselect with a three-way split. median: if n is odd return select(nums, n // 2 + 1); else return (select(nums, n // 2) + select(nums, n // 2 + 1)) / 2.");
HZ("bdsa-quickselect-2",
"split3 plus recursion into one part only.",
"With the middle item as the pivot, split the list. If k is within less, recurse there; if it falls within the equal part, the pivot is the answer; otherwise recurse into greater with k minus the sizes of the two parts before it.",
"pivot = a[len(a) // 2]; less, equal, greater = split3(a, pivot); compare k with len(less) and len(less) + len(equal) and recurse or return accordingly.");
HZ("bdsa-quickselect-3",
"kth over the squared distances, then a filter.",
"The k-th smallest squared distance is the cut-off: every point with a smaller distance is in, and points exactly at the cut-off fill the remaining places. Sorting only the chosen k points by (distance, point) gives the required order.",
"d(p) = x² + y². cut = kth([d(p) for p in points], k). Take points with d &lt; cut, then add points with d == cut until you have k. Return them sorted by (d(p), p).");
HZ("lx41",
"The median split: the smaller half goes into the even positions and the larger half into the odd positions, both taken from the back.",
"Every odd position must beat both neighbours. Placing the larger half (in decreasing order) at the odd positions and the smaller half (in decreasing order) at the even positions keeps equal middle values apart. Sorting is the simplest way to get the halves (quickselect gives the median in O(n)).",
"s = sorted(nums); half = (len + 1) // 2; out[::2] = s[:half][::−1]; out[1::2] = s[half:][::−1]. Return out.");
// ==== dsa.dijkstra ====
HZ("xb30",
"Dijkstra settles places in order of distance using a min-heap of (distance, place). Python's heap can't update entries, so improved distances are pushed again and old entries are skipped. Parent links let you walk a route backwards.",
"Pop the smallest entry; if its distance is larger than the recorded one, it's stale and must be ignored entirely. When going through u gives v a shorter distance, record the new distance, remember u as v's parent, and push v with that new distance.",
"Blanks: <code>heappop</code>; <code>continue</code>; <code>u</code>; <code>nd</code>.");
HZ("bdsa-dijkstra-1",
"A weighted adjacency list: a dict of place → list of (neighbour, minutes).",
"One-way roads go only from a to b, so each edge is added once, in input order.",
"adj = {}; for (a, b, w): adj.setdefault(a, []).append((b, w)). Return adj.");
HZ("lx4",
"BFS gives shortest paths when every edge costs the same.",
"The first time BFS discovers a node is along a path with the fewest edges, so its distance is the parent's distance + 1 and never changes.",
"dist = {src: 0}; queue = [src]; pop u; for each neighbour v not in dist: dist[v] = dist[u] + 1, enqueue v. Return dist.");
HZ("bdsa-dijkstra-2",
"Dijkstra with <code>heapq</code>: a min-heap of (distance, place) and lazy deletion.",
"Popping the smallest distance settles a place. Relax each outgoing road: if d + w beats the best known distance, record it and push it. Skip popped entries that are bigger than the recorded distance.",
"dist = {src: 0}; pq = [(0, src)]; pop (d, u); skip if d &gt; dist[u]; for (v, w): if d + w &lt; dist.get(v, inf), set and push. Return dist.");
HZ("g11",
"Dijkstra from k; the answer is the largest shortest distance.",
"Every node gets the signal at its shortest-path time, so the whole network is done when the farthest node gets it. If some node is unreachable, the answer is −1.",
"Heap from (0, k); pop (d, node); skip nodes already settled; settle dist[node] = d and push unsettled neighbours with d + w. Return max(dist) if all n nodes are settled, else −1.");
HZ("g7",
"BFS on a grid with 8 directions; every step costs 1.",
"BFS from the top-left reaches each cell first along a shortest path, counting cells. Blocked start or end means no path. Mark cells visited when you enqueue them.",
"If either corner is 1 return −1; queue (0, 0, 1); mark visited; pop (r, c, d); return d at the bottom-right; push each in-bounds clear unvisited neighbour of the 8 with d + 1. Return −1.");
HZ("bdsa-dijkstra-3",
"Dijkstra plus parent links.",
"Whenever a place's distance improves, the place you came from becomes its parent. Following parents from dst back to src gives the route in reverse.",
"Run Dijkstra recording parent[v] = u on every improvement; if dst wasn't reached return []; walk parents from dst to None, then reverse.");
HZ("g10",
"BFS over words: each word is a node, and an edge joins words differing in one letter.",
"BFS finds the fewest transformations. Generate neighbours by changing each position to each letter and keeping those in the word set; remove or mark words once visited.",
"If end isn't in the set return 0; queue (begin, 1); pop (word, steps); return steps at end; for each position and letter, a new word in the set and unseen is marked and pushed with steps + 1. Return 0.");
// ==== dsa.shortest ====
HZ("xb46",
"Bellman–Ford relaxes every edge in rounds; after r rounds every shortest path with at most r edges is correct, so n − 1 rounds cover every simple path. If anything still improves after that, a negative cycle exists. Relaxing from a frozen copy of the previous round limits each round to one more edge.",
"With n − 2 rounds, a path of n − 1 edges listed in the worst order isn't finished. The cycle test asks whether <i>every</i> edge can still improve, but a single one is enough. The stop-limited version reads the price to extend from <code>new</code>, which may already include a flight taken in this same round, so it chains extra flights.",
"Fixes: <code>range(n - 1)</code>; <code>return any(...)</code>; <code>new[v] = dist[u] + p</code>.");
HZ("lx12",
"A copy of the distances, and relaxing every edge from the old values.",
"One round looks at each edge once and lowers the target's distance if going through the edge is cheaper. Reading from the original list and writing into the copy means one round extends paths by at most one edge.",
"new = dist[:]; for (u, v, w): if dist[u] + w &lt; new[v]: new[v] = dist[u] + w. Return new.");
HZ("bdsa-shortest-1",
"Relaxing every directed edge, n − 1 times.",
"A shortest path without cycles has at most n − 1 edges, and each round makes at least one more edge of it correct, even with negative weights. Unreachable nodes keep infinity.",
"dist = [inf] * n; dist[src] = 0. Repeat n − 1 times: for (u, v, w): if dist[u] + w &lt; dist[v]: dist[v] = dist[u] + w. Return dist.");
HZ("bdsa-shortest-2",
"Bellman–Ford started with every distance at 0, plus one extra check.",
"Starting all nodes at 0 is like adding a source connected to every node, so a negative cycle anywhere is found. After n − 1 rounds no distance can improve unless a negative cycle exists.",
"dist = [0] * n; run n − 1 rounds of relaxation; return any(dist[u] + w &lt; dist[v] for (u, v, w) in edges).");
HZ("bdsa-shortest-3",
"k + 1 rounds of relaxation, each reading from the previous round's prices.",
"k stops means at most k + 1 flights. Round r must only extend paths found in round r − 1, so copy the list at the start of each round and read from the old one.",
"dist = [inf] * n; dist[src] = 0. Repeat k + 1 times: new = dist[:]; relax each flight from dist into new; dist = new. Return dist[dst] if finite else −1.");
HZ("dx9",
"Bellman–Ford limited to k + 1 rounds, each relaxing from a copy.",
"After round r, the distances are the cheapest prices using at most r flights. Reading from the previous round's list and writing into a new one stops a single round from chaining two flights.",
"dist = [inf] * n; dist[src] = 0. Repeat k + 1 times: new = dist[:]; for (u, v, p): if dist[u] + p &lt; new[v]: new[v] = dist[u] + p; dist = new. Return dist[dst] or −1 if infinite.");
HZ("dx10",
"Floyd–Warshall for all-pairs distances, then counting per city.",
"Fill an n × n table with direct road lengths (0 on the diagonal, infinity elsewhere; keep the shorter of parallel roads). Try every city m as a stopover for every pair. Then, for each city, count how many others are within the limit, and pick the smallest count, preferring the larger city number on ties.",
"Initialise d; for m, i, j: d[i][j] = min(d[i][j], d[i][m] + d[m][j]). For i in order: cnt = number of j != i with d[i][j] ≤ limit; if cnt ≤ best: best, ans = cnt, i. Return ans.");
HZ("lx42",
"Dijkstra where a path's cost is the highest cell time along it, not the sum.",
"Extending a path to a neighbour costs max(current time, the neighbour's time); that never makes a path cheaper, so Dijkstra still works. The first time the bottom-right cell is popped, its time is the answer.",
"best = {(0, 0): grid[0][0]}; heap = [(grid[0][0], 0, 0)]. Pop (t, r, c); return t at the goal; skip stale entries; for each neighbour: nt = max(t, grid[nr][nc]); if better, record and push.");
// ==== dsa.unionfind ====
HZ("xb31",
"Union-find links group roots. Union by size attaches the smaller tree under the root of the bigger one, and the bigger root's size grows. A union of two items that already share a root changes nothing and reveals a cycle.",
"When ra == rb there was no merge, so union must say so (that's what first_cycle_edge relies on). After the swap ra is the bigger root, so rb must be attached under ra, which is also the root whose size is increased. A real merge turns two groups into one, so the counter must go down.",
"Return <code>False</code> when the roots match; set <code>self.parent[rb] = ra</code>; add <code>self.groups -= 1</code> before returning True.");
HZ("lx5",
"Union-find with a parent list and a find that follows parents to the root.",
"Start with n groups. Each pair whose roots differ merges two groups into one; a pair already in the same group changes nothing.",
"parent = list(range(n)); groups = n; for (a, b): ra, rb = find(a), find(b); if different, parent[ra] = rb and groups −= 1. Return groups.");
HZ("ad8",
"Union-find over the 26 letters.",
"Equalities are transitive, so first union every \"a==b\" pair. Then every \"a!=b\" is fine only if a and b ended up in different groups.",
"Pass 1: for each equation with \"==\", union(e[0], e[3]). Pass 2: return False if any \"!=\" equation has find(e[0]) == find(e[3]); otherwise True.");
HZ("ad4",
"Union-find as a cycle detector, edges in input order.",
"A tree with one extra edge has exactly one cycle. The edge whose two ends already share a root is the one that closes it; processing in order finds the last edge of the cycle in the input.",
"parent over 1..n; for [a, b]: ra, rb = find(a), find(b); if equal return [a, b]; else parent[ra] = rb.");
HZ("ad3",
"Union-find over an adjacency matrix.",
"Every 1 at (i, j) means cities i and j are in the same province; unions that merge two groups reduce the count.",
"parent = list(range(n)); groups = n; for i &lt; j with is_connected[i][j]: union roots, decrement groups when they differ. Return groups.");
HZ("bdsa-unionfind-1",
"Union-find with path halving, then grouping items by root.",
"After all unions, two people are in the same group exactly when they have the same root. Collect people by root.",
"parent = list(range(n)); union each pair by roots; buckets = {}; for each p, append p to buckets[find(p)]; return the sorted list of groups.");
HZ("bdsa-unionfind-2",
"Union-find as a cycle detector.",
"Adding edges in order, an edge whose ends already share a root connects two people who are already connected, so it's the redundant one.",
"For each (a, b): ra, rb = find(a), find(b); if ra == rb return (a, b); else parent[ra] = rb. Return None.");
HZ("bdsa-unionfind-3",
"Sort the log by time, then union-find with a group counter.",
"Process friendships in time order; each union that merges two groups lowers the count. The moment the count reaches 1, everyone is connected.",
"Sort logs; groups = n; for (t, a, b): if the roots differ, union and groups −= 1; if groups == 1 return t. Return −1.");
HZ("lx31",
"Union-find on cells, keyed by (r, c), with a running island count.",
"A new land cell is a new island (count + 1). Each neighbouring land cell in a different set merges two islands (count − 1). Adding a cell that is already land changes nothing.",
"For each (r, c): if new, add it as its own parent and count += 1; for each of 4 neighbours already land, if their roots differ, union and count −= 1. Record count after each addition.");
// ==== dsa.mst ====
HZ("xb47",
"Kruskal takes edges from lightest to heaviest and keeps each one that connects two different components (union-find). Prim grows one tree: a heap holds edges leaving the tree, and the cheapest one that reaches a new node is added. Both end with n − 1 edges (n nodes reached) exactly when the graph is connected.",
"In <code>kruskal</code>, the weight is the third item of each edge, and an edge is useful only when its ends have different roots. In <code>prim</code>, the heap may contain several entries for the same node; any entry for a node already in the tree is stale and skipped. If fewer than n nodes were reached, the graph is disconnected.",
"Blanks: <code>2</code>; <code>!=</code>; <code>seen</code>; <code>n</code>.");
HZ("dx11",
"Prim's algorithm with an array of the cheapest connection to each point (O(n²), no edge list).",
"Every pair of points could be connected, so the graph is dense. Start with point 0; each round add the outside point with the smallest best[] value and lower the best[] of the remaining points using their distance to the newly added one.",
"best = [inf] * n; best[0] = 0; in_tree = [False] * n. Repeat n times: u = outside point with the smallest best; mark it; total += best[u]; for every outside v: best[v] = min(best[v], Manhattan distance from u to v). Return total.");
HZ("lx13",
"Two checks: exactly n − 1 edges, and everything reachable from node 0.",
"A graph with n − 1 edges is a tree exactly when it's connected (then it can't have a cycle). Count the edges first, then run a DFS or BFS from 0 and see whether every node was reached.",
"If len(edges) != n − 1: return False. Build adjacency lists; DFS from 0 with a seen set. Return len(seen) == n.");
HZ("dx12",
"Kruskal: sort the edges by weight and use union-find.",
"Taking edges from lightest to heaviest and skipping any that would close a cycle builds a minimum spanning tree. If fewer than n − 1 edges get used, some node was never connected.",
"parent = list(range(n)); find with path halving. For (u, v, w) sorted by w: if find(u) != find(v): union, total += w, used += 1. Return total if used == n − 1 else −1.");
HZ("bdsa-mst-1",
"Kruskal's algorithm with union-find.",
"Sort the edges by weight. An edge whose ends are already in the same group would close a cycle; otherwise take it and merge the groups. A connected graph ends with n − 1 edges taken.",
"Sort by weight; for each edge: if find(u) != find(v): union, add the weight, count it. Return the total if the count is n − 1, else −1.");
HZ("bdsa-mst-2",
"Kruskal's loop, recording each edge it takes.",
"Because the weights are distinct, the order in which Kruskal takes edges is fixed, so the list is unique. Append (u, v, w) at the moment an edge joins two groups.",
"Sort the edges by weight and use union-find; when an edge joins two groups, append it to a list. Return the list.");
HZ("bdsa-mst-3",
"Prim's algorithm with an array of best connection costs (dense graph, no edge list).",
"Start from point 0. Each round, add the outside point that is cheapest to connect, then update the other outside points with their distance to it. The sum of the chosen costs is the answer.",
"best = [inf] * n; best[0] = 0; in_tree = set(). Repeat n times: pick the cheapest outside point u; add best[u]; update best[v] for outside v with the Manhattan distance to u. Return the total.");
HZ("lx43",
"The MST weight, then a rerun of Kruskal with each edge left out.",
"An edge is critical if, without it, the best total gets larger or the graph can't be spanned. Sorting the edge indexes once by weight lets every rerun skip one index cheaply.",
"order = indexes sorted by weight. mst(skip) runs Kruskal over order, ignoring skip, and returns the total or infinity if disconnected. base = mst(None). Return [i for i in range(len(edges)) if mst(i) &gt; base].");
