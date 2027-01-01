// ==== dsa.graph ====
HZ("xb28",
"An adjacency list stores each node's neighbours; an undirected edge appears in both lists. BFS with a queue reaches nodes in order of distance; a dict of distances doubles as the visited set. A grid is a graph whose edges go to the four neighbouring cells.",
"BFS must take from the front of the queue (FIFO) so nearer nodes come first, and a node is recorded the moment it is discovered. In <code>islands</code>, each new land cell starts a DFS that turns its whole island into water, so every island is counted exactly once; the starting cell must be sunk too.",
"Blanks: <code>b</code>; <code>popleft</code>; <code>dist</code>; <code>\"0\"</code>.");
HZ("g2",
"DFS or BFS on a grid starting at (sr, sc), changing cells of the original colour.",
"Only cells connected to the start that have the start's original colour change. If the new colour equals the old one, return at once or the search never ends.",
"old = image[sr][sc]; if old == color return; stack = [(sr, sc)]; pop a cell; if it's inside and has colour old, recolour it and push its 4 neighbours.");
HZ("bdsa-graph-1",
"An adjacency list as a dict of node → neighbours; <code>setdefault</code> creates missing lists.",
"An undirected road is a neighbour relation in both directions, so each edge is added twice.",
"For each (a, b): append b to a's list and a to b's list; return the dict with each list sorted.");
HZ("g9",
"BFS (or DFS, or union-find) from the source.",
"If the destination is ever reached while exploring from the source, a path exists; if the search runs out, it doesn't.",
"Build adjacency; BFS from source with a seen set; return True when destination is popped; return False after the queue empties.");
HZ("bdsa-graph-2",
"DFS with an explicit stack and a visited set.",
"Start from start; each popped place adds its unvisited neighbours (marking them as they are pushed). Everything ever marked is reachable.",
"adj = build_adj(edges); seen = {start}, stack = [start]; pop, push unseen neighbours; return sorted(seen).");
HZ("bdsa-graph-3",
"Counting connected components: one search per unvisited node.",
"Every search from an unvisited node marks exactly one whole component, so the number of searches started is the answer. Isolated nodes count as their own group.",
"Build adjacency for 0..n − 1; seen = set(); for each node not seen: count += 1 and DFS/BFS from it marking nodes. Return count.");
HZ("g8",
"Adjacency lists plus a search from every unvisited node.",
"Each new search discovers one complete component; isolated nodes are components too.",
"Build the graph; for start in range(n): if unseen, count += 1 and run a stack-based DFS marking everything reachable.");
HZ("lx29",
"Tarjan's bridge-finding: DFS discovery times and low-link values (the earliest discovery time reachable from a subtree using one back edge).",
"An edge (u, v) to a DFS child v is a bridge if v's subtree has no back edge reaching u or above it, which means low[v] &gt; disc[u]. Skip only the exact edge you came through (track the edge id), so parallel edges count.",
"Build adjacency with edge ids; dfs(u, via): set disc and low; for each (v, eid) except via: if unvisited, dfs(v), low[u] = min(low[u], low[v]), and record (u, v) if low[v] &gt; disc[u]; else low[u] = min(low[u], disc[v]). Sort the sorted pairs.");
// ==== dsa.topo ====
HZ("xb29",
"Kahn's algorithm: a course's in-degree is its number of unfinished prerequisites; courses with in-degree 0 are ready; taking a course lowers its successors' in-degrees. If the output is shorter than n, a cycle blocked the rest.",
"The edge (a, b) is a prerequisite of b, so it's b's in-degree that grows. A course is ready only when its in-degree reaches 0, so that's the value to test after decreasing it. Courses stuck in a cycle never become ready, so the order is incomplete and must be rejected.",
"Use <code>deg[b] += 1</code>; push when <code>deg[v] == 0</code>; return <code>order if len(order) == n else []</code>.");
HZ("lx3",
"A dict from task to its position in the proposed order.",
"The order is valid when, for every rule (a, b), a's position is before b's.",
"pos = {task: index}; return all(pos[a] &lt; pos[b] for each (a, b)).");
HZ("bdsa-topo-1",
"In-degree: the number of edges coming into a node.",
"Each edge (a, b) gives b one more prerequisite.",
"deg = [0] * n; for each (a, b): deg[b] += 1. Return deg.");
HZ("g5",
"Topological sort (Kahn's algorithm) as a cycle check.",
"[a, b] means b → a. All courses can be finished exactly when Kahn's algorithm manages to take every course.",
"Build the graph and in-degrees; queue the 0s; pop, count, decrement neighbours, enqueue new 0s. Return taken == n.");
HZ("g6",
"Kahn's algorithm, recording the order.",
"Same as the can-finish check, but keep the courses in the order they're taken; if fewer than n come out, there's a cycle.",
"Build graph and in-degrees from [course, pre] as pre → course; BFS from in-degree 0, appending each popped course. Return order if len(order) == n else [].");
HZ("bdsa-topo-2",
"Kahn's algorithm with a min-heap of ready courses.",
"Courses with in-degree 0 are ready; taking the smallest ready course and lowering its successors' in-degrees can make new ones ready. If not every course is taken, there's a cycle.",
"in-degrees; successor lists; heap of in-degree-0 courses; pop, append, decrement successors and push those reaching 0. Return the order if it has n courses, else [].");
HZ("bdsa-topo-3",
"Kahn's algorithm in levels (rounds).",
"All courses that are ready together can be taken in the same semester, so the number of rounds is the answer. A cycle leaves courses never taken.",
"level = in-degree-0 courses; while level: semesters += 1, taken += len(level); build the next level from successors reaching 0. Return semesters if taken == n, else −1.");
HZ("lx30",
"Memoised DFS on a DAG: moves only go to strictly larger values, so no path can loop.",
"The longest uphill path starting at a cell is 1 plus the longest path from its best larger neighbour. Each cell's answer is computed once and reused (<code>functools.cache</code>). A path of more than about 900 cells is too deep for recursion in Python. If you go through the cells from the largest value to the smallest, every larger neighbour is ready, and you need no recursion.",
"best(r, c) = 1 + max(best of neighbours with larger values), or 1 if none; return the max of best over all cells. O(R × C).");
// ==== dsa.back ====
HZ("xb33",
"Backtracking: choose, recurse, undo. A saved path must be a copy, because the same list keeps changing. A start index stops combinations repeating in another order; whether the recursion passes i or i + 1 decides whether an item can be reused. Pruning skips choices that can never become valid.",
"<code>subsets</code> saves the shared list itself, so every result ends up empty. <code>combo_sum</code> moves on to i + 1 after choosing cands[i], which forbids reuse. <code>parens</code> may close a bracket whenever fewer than n are closed, even if none is open, producing strings like \")(\".",
"Fixes: <code>out.append(path[:])</code>; <code>go(i, remain - cands[i])</code>; <code>if closed &lt; opened:</code>.");
HZ("bt8",
"Recursion on nested lists, with <code>isinstance(x, list)</code> to tell a list from a value.",
"A plain value goes straight into the output. A list is flattened by the same function, and its result is added to the output in place.",
"out = []; for x in items: if x is a list: out.extend(flatten(x)) else: out.append(x). Return out.");
HZ("bt6",
"Backtracking that only adds a bracket when it can still lead to a valid string.",
"You may open while fewer than n are open, and close only while there are more opens than closes. With those two rules every completed string of length 2n is valid, and \"(\" before \")\" gives the order expected.",
"backtrack(path, open, close): if len(path) == 2n: save; if open &lt; n: add \"(\"; if close &lt; open: add \")\".");
HZ("bt2",
"Backtracking where each item is either taken or skipped.",
"At index i, first take nums[i] and recurse, then undo and recurse without it. When i reaches the end, the path is one subset. That's 2ⁿ subsets.",
"backtrack(i): if i == len(nums): save path[:] and return; append nums[i]; backtrack(i + 1); pop; backtrack(i + 1). Call backtrack(0).");
HZ("bt7",
"DFS with backtracking on a grid: mark a cell as used while it's on the path, then unmark it.",
"From each cell that matches the first letter, try to match the next letter in the four neighbours. A cell can't be reused within one path, so mark it before recursing and restore it afterwards. Fail fast when out of bounds or the letter doesn't match.",
"dfs(r, c, i): if i == len(word) return True; if out of bounds or board[r][c] != word[i] return False; save the cell, set it to \"#\", try the 4 neighbours with i + 1, restore the cell, return the result. Return True if dfs succeeds from any cell.");
HZ("bt5",
"A digit-to-letters map and backtracking over the digits.",
"Each digit contributes one of its letters. Recurse digit by digit, adding one letter at a time; when every digit has a letter, the string is a result. An empty input gives an empty list.",
"If no digits, return []. backtrack(i, path): if i == len(digits): save path; else for each letter of keys[digits[i]]: backtrack(i + 1, path + letter).");
HZ("bt4",
"Backtracking with a start index and the remaining target.",
"Passing the same index i to the recursive call lets a candidate be used again, while never looking at earlier candidates avoids the same combination in a different order. Stop a branch when the candidate is bigger than what remains.",
"backtrack(start, remaining): if remaining == 0: save path[:]; for i from start: c = candidates[i]; if c ≤ remaining: append c, backtrack(i, remaining − c), pop.");
HZ("bt11",
"Backtracking over cut positions, and a palindrome check with <code>piece == piece[::-1]</code>.",
"From position start, try every end: if s[start:end] is a palindrome, keep it as the next piece and partition the rest from end. Reaching the end of the string means the path is a full partition.",
"go(start): if start == len(s): save path[:]; for end in range(start + 1, len(s) + 1): piece = s[start:end]; if it's a palindrome: append, go(end), pop.");
HZ("bt13",
"A Counter of the remaining values, and backtracking over the distinct values.",
"Looping over distinct values (not positions) means two equal numbers can't produce the same permutation twice. Take one copy of a value whose count is above 0, recurse, then put it back.",
"left = Counter(nums). go(): if the path is full: save path[:]; for v in list(left): if left[v] == 0: continue; left[v] −= 1; append; go(); pop; left[v] += 1.");
HZ("bdsa-back-1",
"Backtracking with a path list and a set of used items.",
"At each position choose any item not yet used, recurse to fill the rest, then undo both the path and the used mark. When the path has every item, save a copy.",
"go(): if len(path) == len(a): save path[:] and return; for x in a: if x not used: mark it, append it, go(), pop it, unmark it. Return the results sorted.");
HZ("bdsa-back-2",
"Backtracking with a start number so each combination is built in increasing order.",
"Choosing x and continuing from x + 1 means every combination appears exactly once, already sorted, and the results come out in lexicographic order. Stop when the path has k numbers.",
"go(start, path): if len(path) == k: save it and return; for x in range(start, n + 1): go(x + 1, path + [x]). Call go(1, []).");
HZ("bt9",
"Sorting, then backtracking that skips repeated values at the same level.",
"Each call saves the current path as a subset, then tries each next item from start. If nums[i] equals nums[i − 1] and i &gt; start, choosing it here would build a subset that was already built with the previous copy, so skip it.",
"Sort nums. go(start): save path[:]; for i in range(start, n): if i &gt; start and nums[i] == nums[i − 1]: continue; append, go(i + 1), pop.");
HZ("bt3",
"Backtracking that picks any unused number for the next position.",
"A set of used numbers lets you skip numbers already in the path. After the recursive call, undo the choice so the next number can be tried in this position. There are n! results.",
"backtrack(): if the path is full: save path[:]; for x in nums: skip if used; mark, append, recurse, then unmark and pop.");
HZ("bdsa-back-3",
"One queen per row, and three sets: used columns, used r − c diagonals and used r + c diagonals.",
"Two queens attack along a diagonal exactly when they share r − c (one direction) or r + c (the other). Checking three sets is O(1), so each placement is cheap and the search prunes as soon as a row has no safe column.",
"go(r): if r == n return 1; total = 0; for c in range(n): skip if c, r − c or r + c is used; add all three, total += go(r + 1), remove all three. Return go(0).");
HZ("bt10",
"Sorting, a start index, i + 1 (each number used once) and skipping duplicates at the same level.",
"Like combination sum, but each candidate can be used only once, so recurse with i + 1. Equal values next to each other would create the same combination twice; skip a value equal to the previous one at the same level. Because the list is sorted, stop the loop once a candidate is bigger than what remains.",
"Sort. go(start, remain): if remain == 0: save path[:]; for i from start: skip duplicates (i &gt; start and same as previous); break if candidates[i] &gt; remain; append, go(i + 1, remain − candidates[i]), pop.");
HZ("bt12",
"Placing one queen per row with three sets: columns, r − c diagonals, r + c diagonals.",
"All squares on one diagonal share r − c; all squares on the other diagonal share r + c. Checking the three sets tells you in O(1) whether a square is attacked, and the search stops in any row with no safe square.",
"go(r): if r == n: return 1; count = 0; for each column c not attacked: add c, r − c, r + c; count += go(r + 1); remove them. Return go(0).");
// ==== dsa.greedy ====
HZ("xb34",
"A greedy scan makes the locally best choice and never revisits it. Jump games track one number, the farthest reachable index. Interval scheduling sorts by end time. Largest-coin-first is optimal for coin systems like 1, 5, 10, 25 (but not for every coin set).",
"In <code>farthest</code>, once i passes the reach you are stuck, so stop. In <code>pick_talks</code>, sorting by end and taking each talk that starts after the last chosen end leaves the most room for the rest; after choosing, the last end becomes this talk's end. <code>coins_used</code> needs the coins from largest to smallest.",
"Blanks: <code>far</code>; <code>2</code>; <code>e</code>; <code>True</code>.");
HZ("gr2",
"A single pass that plants wherever the spot and both neighbours are empty.",
"Planting as early as possible never hurts: a flower at the first free spot blocks at most the next spot, which any other choice would block too. Treat positions beyond the ends as empty.",
"For each i: left empty (or i == 0) and right empty (or last) and bed[i] == 0: plant (bed[i] = 1), n −= 1. Return n ≤ 0.");
HZ("gr6",
"Counting the 5 and 10 bills you hold.",
"A 10 needs one 5 as change. A 20 needs 15: give a 10 and a 5 if you can (keeping 5s, which are more useful), otherwise three 5s. If neither works, return False.",
"fives = tens = 0. For each bill: 5 → fives += 1; 10 → need a five, then fives −= 1, tens += 1; 20 → prefer ten + five, else three fives, else return False. Return True.");
HZ("gr5",
"Adding up every price rise between consecutive days.",
"With unlimited transactions, any rise from one day to the next can be collected, and a long rise equals the sum of its daily rises. Falls are simply skipped.",
"Return the sum of max(0, prices[i] − prices[i − 1]) for i from 1.");
HZ("gr1",
"One running value: the farthest index reachable so far.",
"Walk from left to right. If the current index is beyond the farthest reach, you can never get here, so the answer is False. Otherwise update the reach with i + nums[i].",
"furthest = 0. For i, x: if i &gt; furthest: return False; furthest = max(furthest, i + x). Return True.");
HZ("gr7",
"Jumps counted level by level: the end of the current jump's range and the farthest reach seen.",
"All indexes up to end can be reached with the current number of jumps. While scanning them, track the farthest index the next jump could reach. When i reaches end, a jump is needed, and the new end is that farthest reach.",
"jumps = end = furthest = 0. For i in range(len(nums) − 1): furthest = max(furthest, i + nums[i]); if i == end: jumps += 1; end = furthest. Return jumps.");
HZ("gr8",
"The last index of each letter, and a running end for the current part.",
"A part that contains a letter must extend at least to that letter's last occurrence. While scanning, push the part's end to the last occurrence of every letter seen; when i reaches the end, the part can close.",
"last = {ch: i}. start = end = 0. For i, ch: end = max(end, last[ch]); if i == end: append end − start + 1; start = i + 1.");
HZ("gr4",
"Two facts: if total gas &lt; total cost, no start works; and a running tank that drops below 0 rules out every start up to here.",
"If you start at s and run dry at i, then starting anywhere between s and i is no better (you'd arrive at each with less or equal fuel). So the next candidate start is i + 1, with an empty tank. If the totals allow a loop, the last candidate works.",
"If sum(gas) &lt; sum(cost): return −1. start = tank = 0; for i: tank += gas[i] − cost[i]; if tank &lt; 0: start = i + 1, tank = 0. Return start.");
HZ("gr11",
"A range of possible open-bracket counts: the lowest (lo) and highest (hi) it could be.",
"\"(\" raises both, \")\" lowers both, and \"*\" could do either, so it lowers lo and raises hi. If hi drops below 0, even the most generous choice has too many \")\". lo can't go below 0 (you'd just pick a different meaning for some \"*\"). At the end the string can be valid if lo is 0.",
"lo = hi = 0. For each ch: update lo and hi as above; if hi &lt; 0: return False; lo = max(lo, 0). Return lo == 0.");
HZ("gr3",
"Sorting both lists and matching with two pointers.",
"Give each cookie to the least greedy child it can satisfy: try cookies from smallest to largest, and the current child is the least greedy one not yet happy. A cookie that's too small for this child is too small for everyone after.",
"Sort greed and sizes; child = 0. For each size s: if child &lt; len(greed) and s ≥ greed[child]: child += 1. Return child.");
HZ("bdsa-greedy-1",
"Sorting the meetings by end time, and remembering when the last chosen one ends.",
"The meeting that ends first leaves the most room for the others, so it's always safe to take it. Then skip every meeting that starts before it ends, and repeat. A meeting may start exactly when the previous one ends.",
"count = 0, last = −infinity. For (s, e) sorted by e: if s ≥ last: count += 1, last = e. Return count.");
HZ("gr9",
"Sorting balloons by end, and shooting each arrow at the end of a balloon.",
"The balloon that ends first must be hit somewhere in its span; shooting at its end also hits every balloon that starts by then. Then move to the next balloon that starts after that shot.",
"Sort by end; arrows = 0; shot = None. For (s, e): if shot is None or s &gt; shot: arrows += 1, shot = e. Return arrows.");
HZ("gr10",
"Sorting and two pointers: the lightest and the heaviest person left.",
"The heaviest person needs a boat anyway. If the lightest can share it, pairing them is never worse; otherwise the heaviest goes alone.",
"Sort. i, j = 0, n − 1; boats = 0. While i ≤ j: if people[i] + people[j] ≤ limit: i += 1; j −= 1; boats += 1. Return boats.");
HZ("bdsa-greedy-2",
"Sorting the start times and the end times separately, then walking them like two pointers.",
"At each start, every meeting whose end is ≤ that start has freed its room. The number of rooms in use goes up by one at each start; the answer is the highest it ever gets.",
"starts, ends = sorted lists; rooms = best = j = 0. For each s: while ends[j] ≤ s: rooms −= 1, j += 1; rooms += 1; best = max(best, rooms). Return best.");
HZ("bdsa-greedy-3",
"A BFS-like idea on an array: each jump covers a range of indexes, and you track the farthest reach of the next jump.",
"Within the range covered by the current number of jumps, keep the farthest index any of them can reach. When you reach the end of the current range, you must jump again, and the new range ends at that farthest index.",
"jumps = end = far = 0. For i in range(len(a) − 1): far = max(far, i + a[i]); if i == end: jumps += 1, end = far. Return jumps.");
HZ("gr12",
"Two passes over the ratings: one for left neighbours, one for right neighbours.",
"Left to right, a child rated higher than the left neighbour needs one more candy than that neighbour. Right to left, a child rated higher than the right neighbour needs one more than that neighbour, but must keep what the first pass gave (take the max). Together both rules hold with the fewest candies.",
"c = [1] * n. For i from 1: if r[i] &gt; r[i − 1]: c[i] = c[i − 1] + 1. For i from n − 2 down to 0: if r[i] &gt; r[i + 1]: c[i] = max(c[i], c[i + 1] + 1). Return sum(c).");
// ==== dsa.intervals ====
HZ("xb35",
"Sort by start, then sweep: an interval joins the last merged one when it starts at or before that one's end (touching counts here). Covered time is the sum of lengths of the merged intervals. Room counting walks sorted starts and sorted ends like two pointers.",
"<code>merge</code> uses &lt;, so touching intervals stay separate. <code>total_busy</code> adds raw lengths, counting overlaps twice; it should add the lengths of <code>merge(iv)</code>. <code>rooms</code> frees a room only when an end is strictly before the start, so a meeting at 5 can't reuse the room freed at 5.",
"Fixes: <code>s &lt;= out[-1][1]</code>; <code>for s, e in merge(iv)</code>; <code>ends[j] &lt;= s</code>.");
HZ("in3",
"Sorting by start and checking neighbours.",
"Once sorted, if any meeting starts before the previous one ends, the person can't attend both. Meetings that only touch (end == next start) are fine.",
"Sort; for i from 1: if intervals[i][0] &lt; intervals[i − 1][1]: return False. Return True.");
HZ("bdsa-intervals-1",
"Sorting by start and comparing each interval with the last merged one.",
"After sorting, an interval overlaps or touches the last merged interval when its start is ≤ that interval's end. Then the merged end becomes the larger of the two ends; otherwise the interval starts a new group.",
"out = []. For (s, e) in sorted(iv): if out and s ≤ out[−1][1]: out[−1] = (out[−1][0], max(out[−1][1], e)); else append (s, e). Return out.");
HZ("bdsa-intervals-2",
"Reusing the given merge.",
"Adding the new interval to the list and merging gives the right answer, because merge sorts and combines everything. (A one-pass O(n) version copies the intervals before it, merges those that overlap it, and copies the rest.)",
"Return merge(list(iv) + [new]).");
HZ("in1",
"Sorting by start and extending the last merged interval.",
"After sorting, overlapping intervals are next to each other. If the next interval starts at or before the last merged end, extend that end with max (it may lie completely inside); otherwise start a new merged interval.",
"Sort by start; merged = []. For [s, e]: if merged and s ≤ merged[−1][1]: merged[−1][1] = max(merged[−1][1], e) else append [s, e].");
HZ("in5",
"The earliest-end greedy: keep as many intervals as possible, then removed = the rest.",
"Sorted by end, keeping the interval that ends first leaves the most room. Every interval that starts before the last kept end has to go.",
"Sort by end; kept_end = −infinity; removed = 0. For (s, e): if s ≥ kept_end: kept_end = e else removed += 1. Return removed.");
HZ("in2",
"A single pass over the already sorted list, in three phases: before, overlapping, after.",
"Intervals that end before the new one starts are copied unchanged. Intervals that start at or before the new one's end overlap it, so they grow it: smallest start, largest end. Whatever is left comes after.",
"i = 0; copy while intervals[i][1] &lt; start. While intervals[i][0] ≤ end: start = min(start, …), end = max(end, …), i += 1. Append [start, end], then the rest.");
HZ("bdsa-intervals-3",
"Merging the busy intervals first, then walking a cursor through the day.",
"Once merged and sorted, the free time is the gap between the cursor and the next busy start, clipped to the day. After each busy interval the cursor moves to its end. Busy intervals that stick out of the day must not create gaps outside it.",
"cur = day_start. For (s, e) in merge(iv): if s &gt; cur and cur &lt; day_end: add (cur, min(s, day_end)); cur = max(cur, e). If cur &lt; day_end: add (cur, day_end).");
HZ("in4",
"Sorting by start and a min-heap of end times (one per room in use).",
"For each meeting in start order, the room that frees up first is the heap's top. If it ends by this meeting's start, reuse it (pop); either way push this meeting's end. The heap's size is the number of rooms ever needed at once.",
"Sort; ends = []. For (s, e): if ends and ends[0] ≤ s: heappop(ends); heappush(ends, e). Return len(ends).");
HZ("lx32",
"Putting every employee's busy intervals into one list, sorting by start, and sweeping with the latest end seen.",
"Everyone is free only where no one is busy. After sorting all intervals together, a gap exists whenever the next interval starts after the latest end so far. Gaps before the first or after the last interval don't count.",
"allv = sorted intervals of all employees; end = None. For (s, e): if end is not None and s &gt; end: add (end, s); end = e if end is None else max(end, e). Return the gaps.");
// ==== dsa.dp ====
HZ("xb36",
"Dynamic programming: define what one table entry means, write how it's built from smaller entries, set the base case, read off the answer. Here dp[i] = ways to reach step i, dp[a] = fewest coins for amount a, and for houses two running values: best if this house is taken, best if it's skipped.",
"The ways to reach step i add up over the last move s: dp[i − s] each. The fewest coins for a is one coin c plus the fewest for a − c. If you rob this house, the previous one must have been skipped (skip + x); if you skip it, you keep the better of take and skip.",
"Blanks: <code>i - s</code>; <code>1</code>; <code>-1</code>; <code>take</code>.");
HZ("dp1",
"The Fibonacci recurrence ways(n) = ways(n − 1) + ways(n − 2).",
"The last move was 1 or 2 steps, so the ways to reach n are the ways to reach n − 1 plus the ways to reach n − 2. Two variables are enough.",
"a, b = 1, 1 (steps 0 and 1). Repeat n − 1 times: a, b = b, a + b. Return b.");
HZ("dp4",
"The cheapest total to stand on each step, from the previous two.",
"Standing on step i costs cost[i] plus the cheaper way to arrive from i − 1 or i − 2. You may start on step 0 or 1, and the top is reached from either of the last two steps.",
"a, b = cost[0], cost[1]. For c in cost[2:]: a, b = b, c + min(a, b). Return min(a, b).");
HZ("bdsa-dp-1",
"The recurrence ways(n) = ways(n − 1) + ways(n − 2), with two variables.",
"The last move was 1 step (from n − 1) or 2 steps (from n − 2), so the counts add up, exactly like Fibonacci. ways(0) = 1 (stand still) and ways(1) = 1. Only the last two values are ever needed.",
"a, b = 1, 1 (ways(0), ways(1)). Repeat n times: a, b = b, a + b. Return a.");
HZ("bdsa-dp-2",
"best(i) = the cheapest cost to stand on step i, using only the previous two values.",
"You can reach step i from i − 1 or i − 2, and standing on step i means paying cost[i] to leave it. The top is just past the last step, reached from either of the last two steps, so the answer is the smaller of the last two values.",
"a = b = 0. For each c in cost: a, b = b, c + min(a, b). Return min(a, b).");
HZ("dp2",
"best(i) = max(best(i − 1), best(i − 2) + nums[i]), kept in two variables.",
"At each house you either skip it (keep the best up to the previous house) or rob it (add it to the best up to two houses back). Only the last two bests matter.",
"prev2 = prev1 = 0. For x: prev2, prev1 = prev1, max(prev1, prev2 + x). Return prev1.");
HZ("bdsa-dp-3",
"Two running values: the best total if this house is taken, and if it's skipped.",
"Taking house i means the previous house was skipped: take = skip + x. Skipping it means the previous one could be either: skip = max(take, skip). Update both at the same time.",
"take = skip = 0. For x in a: take, skip = skip + x, max(take, skip). Return max(take, skip).");
HZ("dp6",
"dp[i] = length of the longest increasing subsequence that ends at index i.",
"An increasing subsequence ending at i continues one ending at some earlier j with nums[j] &lt; nums[i], so dp[i] = 1 + the best such dp[j]. The answer is the largest dp[i]. That's O(n²); patience sorting with bisect gives O(n log n).",
"dp = [1] * n. For i: for j &lt; i: if nums[j] &lt; nums[i]: dp[i] = max(dp[i], dp[j] + 1). Return max(dp, default=0).");
HZ("dp12",
"Tracking both the largest and the smallest product of a run ending here.",
"A negative number turns the smallest (most negative) product into the largest. So at each element the new largest and smallest come from three candidates: the number alone, the old largest times it, and the old smallest times it.",
"best = hi = lo = nums[0]. For x in nums[1:]: candidates = (x, hi * x, lo * x); hi, lo = max, min of them; best = max(best, hi). Return best.");
HZ("dp3",
"dp[a] = fewest coins for amount a, built from dp[a − c] for each coin c.",
"To make amount a, the last coin is some c ≤ a, leaving a − c, which is already solved. Take the best over all coins. dp[0] = 0; amounts that can't be made stay at infinity.",
"dp = [0] + [inf] * amount. For a from 1: for c in coins: if c ≤ a: dp[a] = min(dp[a], dp[a − c] + 1). Return dp[amount], or −1 if it's still infinity.");
HZ("dp11",
"The number of ways to decode each prefix, from the previous two counts.",
"The last letter is either one digit (valid if it isn't \"0\") or two digits (valid if they form 10–26). So ways(i) = ways(i − 1) if the single digit works, plus ways(i − 2) if the pair works. A leading \"0\" means 0 ways.",
"prev2 = 1; prev1 = 1 if s starts with a non-zero digit, else 0. For i from 1: cur = 0; if s[i] != \"0\": cur += prev1; if 10 ≤ int(s[i − 1:i + 1]) ≤ 26: cur += prev2; shift. Return prev1.");
HZ("dp7",
"dp[i] = True if the first i characters can be split into words; a set of the words.",
"The prefix s[:i] splits correctly if some shorter prefix s[:j] does and s[j:i] is a word. dp[0] is True (the empty prefix).",
"words = set(word_dict); dp = [True] + [False] * n. For i from 1 to n: for j &lt; i: if dp[j] and s[j:i] in words: dp[i] = True; break. Return dp[n].");
HZ("lx33",
"dp[i] = length of the longest valid substring that ends exactly at index i.",
"Only a \")\" can end a valid substring. If the character before it is \"(\", they pair up and extend whatever ended two back. If it's \")\", jump back over the valid block ending at i − 1 to j = i − dp[i − 1] − 1; if s[j] is \"(\", it pairs with i and you also add the block ending just before j.",
"For i from 1: skip if s[i] is \"(\". If s[i − 1] == \"(\": dp[i] = dp[i − 2] + 2. Else j = i − dp[i − 1] − 1; if j ≥ 0 and s[j] == \"(\": dp[i] = dp[i − 1] + 2 + dp[j − 1] (if j ≥ 1). Return max(dp, default 0).");
// ==== dsa.bits ====
HZ("xb38",
"Masks: <code>1 &lt;&lt; k</code> has only bit k set. OR sets a bit, AND with the inverted mask clears it, and shifting right by k then ANDing with 1 reads it as 0 or 1. XOR cancels equal numbers: x ^ x = 0.",
"<code>get_bit</code> returns the masked value (4 for bit 2), not 0/1. <code>set_bit</code> uses AND, which throws away every other bit. <code>missing</code> should XOR together n and every index and every value: each number present appears twice and cancels, leaving the missing one. AND mixes them up instead.",
"Fixes: <code>return (x &gt;&gt; k) &amp; 1</code>; <code>return x | (1 &lt;&lt; k)</code>; <code>r ^= i ^ x</code>.");
HZ("mb2",
"The single-set-bit test n &amp; (n − 1) == 0, plus n &gt; 0.",
"Subtracting 1 from a power of two turns its one 1 into 0 and the zeros below into 1s, so the AND is 0. Any other positive number keeps a higher 1. Zero must be excluded separately.",
"Return n &gt; 0 and n &amp; (n − 1) == 0.");
HZ("mb1",
"XOR of all the numbers.",
"Pairs cancel (x ^ x = 0) and XOR with 0 changes nothing, so the single number is what remains. O(n) time, O(1) extra space.",
"result = 0; for x in nums: result ^= x. Return result.");
HZ("mb9",
"DP on bits: bits[i] = bits[i &gt;&gt; 1] + (i &amp; 1).",
"Shifting i right drops its last bit, and that smaller number's count is already known. Add 1 if the dropped bit was set.",
"bits = [0] * (n + 1); for i in 1..n: bits[i] = bits[i &gt;&gt; 1] + (i &amp; 1). Return bits.");
HZ("bdsa-bits-1",
"The trick n &amp;= n − 1, which clears the lowest set bit.",
"Each step removes exactly one 1, so the number of steps until n is 0 is the number of set bits.",
"c = 0; while n: n &amp;= n − 1; c += 1. Return c.");
HZ("bdsa-bits-2",
"A power of two has exactly one set bit, and n &amp; (n − 1) clears it.",
"For a positive n, n &amp; (n − 1) is 0 exactly when n had a single set bit. 0 and negative numbers are not powers of two.",
"Return n &gt; 0 and n &amp; (n − 1) == 0.");
HZ("mb3",
"Looking at the lowest bit with n &amp; 1 and shifting right, or clearing bits with n &amp;= n − 1.",
"Either inspect bits one by one until n becomes 0, or remove one set bit per step and count the steps (faster when few bits are set).",
"count = 0; while n: count += n &amp; 1; n &gt;&gt;= 1. Return count.");
HZ("lx16",
"The formula gray(i) = i ^ (i &gt;&gt; 1), for i from 0 to 2ⁿ − 1.",
"Consecutive values of i ^ (i &gt;&gt; 1) differ in exactly one bit, and the map is one-to-one, so listing it for every i gives a valid Gray code starting at 0.",
"Return [i ^ (i &gt;&gt; 1) for i in range(1 &lt;&lt; n)].");
HZ("bdsa-bits-3",
"XOR: x ^ x = 0, x ^ 0 = x, and the order of XORs doesn't matter.",
"XOR every number together: each pair cancels to 0, leaving only the number that appears once.",
"r = 0; for x in a: r ^= x. Return r.");
HZ("lx35",
"Counting, for each bit position, how many numbers have it set.",
"A pair differs at a bit exactly when one number has it set and the other doesn't. If k of the n numbers have that bit, there are k × (n − k) such pairs. Summing over the 30 bit positions gives the total without looking at pairs.",
"total = 0; for bit in range(30): k = count of x with (x &gt;&gt; bit) &amp; 1; total += k * (n − k). Return total.");
// ==== dsa.matrix ====
HZ("xb39",
"<code>zip(*m)</code> walks the columns of m, giving the transpose; reversing each of those rows rotates clockwise. A spiral keeps four boundaries and shrinks one after each edge. A grid search treats cells as nodes and checks bounds before looking at a neighbour.",
"The spiral reads the top row left to right, the right column downwards, the bottom row right to left, and the left column upwards, so that last loop counts down. Islands: start a DFS at every land cell not yet seen, count one island per start, and mark cells as seen when you push them. Row indexes must stay in 0..R − 1.",
"Blanks: <code>*</code>; <code>-1</code>; <code>seen</code>; <code>R</code>.");
HZ("mx4",
"<code>zip(*matrix)</code>, which yields the columns as tuples.",
"The transpose's rows are the original's columns. zip with the rows unpacked groups the c-th element of every row together.",
"Return [list(row) for row in zip(*matrix)].");
HZ("mx7",
"Comparing each cell with its up-left neighbour.",
"Every top-left to bottom-right diagonal is constant exactly when each cell equals the one diagonally above-left of it (where that exists).",
"For r from 1, c from 1: if m[r][c] != m[r − 1][c − 1]: return False. Return True.");
HZ("mx5",
"Primary diagonal mat[i][i] and secondary diagonal mat[i][n − 1 − i].",
"Add both diagonals in one loop. When n is odd, the centre cell lies on both, so subtract it once.",
"total = sum(mat[i][i] + mat[i][n − 1 − i] for i in range(n)); if n is odd: total −= mat[n // 2][n // 2]. Return total.");
HZ("bdsa-matrix-1",
"The new row c is column c of the old matrix: <code>[row[c] for row in m]</code>.",
"An R × C matrix becomes C × R. Build one new row per old column. An empty matrix stays empty (there's no m[0] to measure).",
"If not m: return []. Return [[row[c] for row in m] for c in range(len(m[0]))].");
HZ("bdsa-matrix-2",
"Rotation = transpose, then reverse every row.",
"After transposing, row i holds the old column i from top to bottom. Rotating clockwise needs it from bottom to top, so reverse each row.",
"Return [row[::-1] for row in transpose(m)].");
HZ("mx6",
"Each row starts and ends with 1; inner entries are the sum of the two above.",
"Build the rows one at a time: row r has r + 1 entries, and entry i (for 0 &lt; i &lt; r) is previous[i − 1] + previous[i].",
"rows = []; for r in range(n): row = [1] * (r + 1); for i in 1..r − 1: row[i] = rows[−1][i − 1] + rows[−1][i]; append row.");
HZ("mx1",
"In place: transpose across the main diagonal, then reverse each row.",
"Swapping m[i][j] with m[j][i] for j &gt; i transposes without extra space. Reversing each row then completes a clockwise turn.",
"For i, for j in range(i + 1, n): swap m[i][j] and m[j][i]. Then row.reverse() for each row. Return the matrix.");
HZ("mx11",
"Grouping cells by r + c, which is constant along each anti-diagonal.",
"Diagonal d holds every cell with r + c = d, collected top to bottom. The zigzag reads even diagonals upwards (reverse the group) and odd diagonals downwards.",
"groups[r + c].append(m[r][c]) for every cell in row order. For d in range(R + C − 1): extend out with reversed(groups[d]) if d is even, else groups[d].");
HZ("mx10",
"Starting at the top-right corner, where one comparison rules out a row or a column.",
"At the top-right, everything to the left is smaller and everything below is larger. If the value is too big, the whole column is too big: move left. If it's too small, the whole row is too small: move down. O(R + C).",
"r, c = 0, last column. While in bounds: equal → True; bigger than target → c −= 1; smaller → r += 1. Return False.");
HZ("mx9",
"Counting the 8 neighbours of each cell on the <i>old</i> board, and writing into a new board.",
"The rules apply to everyone at once, so changes must not affect neighbour counts during the same step. A live cell survives with 2 or 3 live neighbours; a dead cell becomes alive with exactly 3.",
"nxt = zero grid. For each cell: n = live neighbours (bounds-checked, excluding itself); nxt[r][c] = 1 if n == 3 or (board[r][c] and n == 2) else 0. Return nxt.");
HZ("mx2",
"Four boundaries, top, bottom, left and right, that shrink after each edge.",
"Read the top row left to right, the right column down, the bottom row right to left, and the left column up, moving the matching boundary inwards each time. Check the boundaries again before the bottom row and left column, so a single remaining row or column isn't read twice.",
"While top ≤ bottom and left ≤ right: top row; top += 1; right column; right −= 1; if top ≤ bottom: bottom row reversed, bottom −= 1; if left ≤ right: left column upwards, left += 1.");
HZ("g3",
"A DFS that returns the size of the island it sinks.",
"The area of an island starting at a land cell is 1 plus the areas reached from its four neighbours. Sinking cells as you go stops double counting. Keep the largest area found.",
"area(r, c): 0 if out of bounds or not 1; else set to 0 and return 1 + area of the 4 neighbours. Return the max of area(r, c) over all cells (default 0).");
HZ("mx3",
"Recording which rows and which columns contain a zero, before changing anything.",
"If you zero cells while scanning, the new zeros spread further than they should. First collect the row and column indexes of the original zeros, then set every cell in those rows or columns to 0. (O(1) extra space is possible by using the first row and column as markers.)",
"rows, cols = sets of indexes with a 0. Then for every cell: if r in rows or c in cols: set it to 0. Return the matrix.");
HZ("mx8",
"One set of seen keys like (\"row\", r, v), (\"col\", c, v) and (\"box\", r // 3, c // 3, v).",
"Each filled cell belongs to one row, one column and one 3 × 3 box (found with integer division by 3). If any of its three keys has been seen before, a digit repeats.",
"For each cell with a digit v: build the three keys; if any is in seen: return False; add them. Return True.");
HZ("bdsa-matrix-3",
"Flood fill with an explicit stack (or a queue) on a copy of the grid.",
"Remember the old colour at (r, c). If it already equals the new colour, return the copy unchanged (otherwise the fill never ends). Otherwise recolour every connected cell that still has the old colour.",
"m = copy; old = m[r][c]; if old == color: return m. stack = [(r, c)]; pop (i, j): if in bounds and m[i][j] == old: set it to color and push the 4 neighbours. Return m.");
HZ("g1",
"A DFS or BFS that \"sinks\" each island as it's found.",
"Scan every cell. Each time you find land that hasn't been visited, that's a new island: count it, then visit all land connected to it (marking it as water or visited) so it isn't counted again.",
"count = 0; for each cell: if \"1\": count += 1; stack-based DFS from it setting each visited \"1\" to \"0\" and pushing its 4 neighbours. Return count.");
HZ("g4",
"Multi-source BFS from every rotten orange at once, counting fresh oranges.",
"All rotten oranges spread at the same time, so put them all in the queue first. Each BFS round is one minute; a fresh neighbour turns rotten and joins the next round. If fresh oranges remain at the end, some can never rot.",
"Queue all 2s and count the 1s. minutes = 0; while queue and fresh: process one level, rotting fresh neighbours (fresh −= 1, append); minutes += 1. Return minutes if fresh == 0 else −1.");
HZ("lx36",
"BFS over states (row, col, walls you can still break), not just cells.",
"Reaching the same cell with more breaks left is a different, better situation, so the visited set must include the remaining breaks. Stepping into a wall uses one break; BFS still gives the fewest steps because every move costs 1.",
"Queue (0, 0, k, 0) and seen {(0, 0, k)}. Pop (r, c, left, d); if at the goal, return d. For each neighbour in bounds: nl = left − grid[nr][nc]; if nl ≥ 0 and (nr, nc, nl) not seen: add it with d + 1. Return −1.");
